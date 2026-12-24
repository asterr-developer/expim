<?php
declare(strict_types=1);

final class Inputs
{
    /** Strict calendar dates; SQLite is never asked to normalize an invalid date. */
    public static function date(mixed $v,string $name):string
    {
        if(!is_string($v) || !preg_match('/^([0-9]{4})-([0-9]{2})-([0-9]{2})$/D',$v,$m) || !checkdate((int)$m[2],(int)$m[3],(int)$m[1])){
            throw new ApiProblem(422,'Проверьте дату.',[$name=>'Введите существующую дату в формате ГГГГ-ММ-ДД.']);
        }
        return $v;
    }
    public static function period(array $input):array
    {
        $from=self::date($input['from']??'2026-12-01','from');$to=self::date($input['to']??'2026-12-31','to');
        if($to<$from)throw new ApiProblem(422,'Начало периода позже окончания.',['to'=>'Дата окончания раньше начала.']);
        return [$from,$to];
    }
    public static function integer(mixed $v,string $name,int $min,int $max):int
    {
        if(!is_int($v)||$v<$min||$v>$max)throw new ApiProblem(422,'Проверьте поля операции.',[$name=>"Нужно целое число от $min до $max."]);
        return $v;
    }
    public static function operation(string $kind,array $input):array
    {
        $field=$kind==='sale'?'unit_price_minor':'unit_cost_minor';
        $out=['occurred_on'=>self::date($input['occurred_on']??null,'occurred_on'),
            'product_id'=>self::integer($input['product_id']??null,'product_id',1,2147483647),
            'quantity'=>self::integer($input['quantity']??null,'quantity',1,100000),
            $field=>self::integer($input[$field]??null,$field,0,9999999900)];
        if($kind==='sale'){
            $out['channel_id']=self::integer($input['channel_id']??null,'channel_id',1,2147483647);
            $fees=array_key_exists('expenses',$input)?$input['expenses']:[];
            if(!is_array($fees)||array_diff(array_keys($fees),Reports::FEES))throw new ApiProblem(422,'Неизвестный вид или формат расходов.',['expenses'=>'Комиссия, логистика и реклама задаются в копейках.']);
            $out['expenses']=[];
            foreach(Reports::FEES as $f)$out['expenses'][$f]=self::integer(array_key_exists($f,$fees)?$fees[$f]:0,"expenses.$f",0,9999999900);
        }
        $extra=array_diff(array_keys($input),array_keys($out));
        if($extra)throw new ApiProblem(422,'Неизвестное поле операции: '.implode(', ',array_map('strval',$extra)).'.');
        return $out;
    }
}

final class Ledger
{
    // Largest exact positive integer that can be round-tripped by a JavaScript client.
    private const SAFE=9007199254740991;
    public function __construct(private PDO $db) {}

    /** One writer at a time, acquired before reading either stock or the idempotency key.
     * The preview follows the exact same write path but never commits.
     */
    public function submit(string $kind,array $raw,?string $key=null,?array $previewPeriod=null):array
    {
        if(!in_array($kind,['receipt','sale'],true))throw new ApiProblem(422,'Неизвестный тип операции.');
        $expected=null;
        if ($previewPeriod===null && array_key_exists('expected_revision',$raw)) {
            $expected=$raw['expected_revision'];
            if (!is_string($expected) || !preg_match('/^(?:v2:\d+:)?\d+:\d+$/D',$expected)) {
                throw new ApiProblem(422,'Некорректная версия журнала.');
            }
            unset($raw['expected_revision']);
        }
        $in=Inputs::operation($kind,$raw);
        if($key!==null && !preg_match('/^[a-zA-Z0-9._:-]{1,128}$/D',$key))throw new ApiProblem(422,'Некорректный ключ повторной отправки.');
        $fingerprint=hash('sha256',json_encode([$kind,$in],JSON_THROW_ON_ERROR));
        $this->db->exec('BEGIN IMMEDIATE');
        try {
            $report=new Reports($this->db);
            if($key!==null && $previewPeriod===null){
                $st=$this->db->prepare('SELECT * FROM request_keys WHERE key=?'); $st->execute([$key]); $existing=$st->fetch(); $st->closeCursor();
                if($existing){
                    if($existing['kind']!==$kind || $existing['payload_hash']!==$fingerprint)throw new ApiProblem(409,'Этот ключ уже использован для другой операции.');
                    try {
                        $data=$report->detail($kind,(int)$existing['operation_id']);
                    } catch (ApiProblem $e) {
                        if ($e->status !== 404) throw $e;
                        throw new ApiProblem(410,'Эта операция удалена при сбросе демоданных.', ['idempotency_key'=>'reset']);
                    }
                    $this->db->exec('COMMIT');
                    return ['status'=>200,'data'=>$data+['replayed'=>true]];
                }
            }
            // Повтор уже записанного документа обработан выше, даже если версия сменилась.
            if ($previewPeriod!==null || $expected!==null) {
                $revision=$report->revision();
                if ($expected!==null && $expected!==$revision) {
                    if (str_starts_with($expected,'v2:') && explode(':',$expected)[1]!==explode(':',$revision)[1]) {
                        throw new ApiProblem(409,'Демоданные восстановлены. Прежний ввод отменён.', ['expected_revision'=>'reset']);
                    }
                    throw new ApiProblem(409,'Данные изменились. Проверьте новый расчёт.', ['expected_revision'=>'stale']);
                }
            }
            $this->exists('products',$in['product_id'],'product_id');
            if($kind==='sale')$this->exists('channels',$in['channel_id'],'channel_id');
            $this->checkBudget($kind,$in);
            $table=$kind==='sale'?'sales':'receipts';$prefix=$kind==='sale'?'ПР-':'ПТ-';
            $sequence=(int)$this->db->query("SELECT COALESCE(MAX(id),0) FROM $table")->fetchColumn();
            $taken=$this->db->prepare("SELECT 1 FROM $table WHERE document_no=?");
            do { $no=$prefix.str_pad((string)++$sequence,3,'0',STR_PAD_LEFT);$taken->execute([$no]);$used=(bool)$taken->fetchColumn();$taken->closeCursor(); } while($used);
            if($kind==='sale'){
                $st=$this->db->prepare('INSERT INTO sales(document_no,product_id,channel_id,occurred_on,quantity,unit_price_minor) VALUES(?,?,?,?,?,?)');
                $st->execute([$no,$in['product_id'],$in['channel_id'],$in['occurred_on'],$in['quantity'],$in['unit_price_minor']]);
            }else{
                $st=$this->db->prepare('INSERT INTO receipts(document_no,product_id,occurred_on,quantity,unit_cost_minor) VALUES(?,?,?,?,?)');
                $st->execute([$no,$in['product_id'],$in['occurred_on'],$in['quantity'],$in['unit_cost_minor']]);
            }
            $id=(int)$this->db->lastInsertId();
            if($kind==='sale'){
                $st=$this->db->prepare('INSERT INTO sale_expenses(sale_id,kind,amount_minor) VALUES(?,?,?)');
                foreach($in['expenses'] as $fee=>$amount)$st->execute([$id,$fee,$amount]);
            }
            $this->rebuild($in['product_id']);
            $row=$report->detail($kind,$id);
            if($previewPeriod!==null){
                [$from,$to]=$previewPeriod;
                $view=$report->report($from,$to);
                $this->db->exec('ROLLBACK');
                return ['status'=>200,'data'=>['revision'=>$revision,'operation'=>$row,'summary'=>$view['summary'],'period'=>$view['period']]];
            }
            if($key!==null){
                $st=$this->db->prepare('INSERT INTO request_keys(key,kind,payload_hash,operation_id) VALUES(?,?,?,?)');
                $st->execute([$key,$kind,$fingerprint,$id]);
            }
            $this->db->exec('COMMIT');
            return ['status'=>201,'data'=>$row+['replayed'=>false]];
        }catch(Throwable $e){$this->db->exec('ROLLBACK');throw $e;}
    }

    private function exists(string $table,int $id,string $field):void
    {
        $s=$this->db->prepare("SELECT 1 FROM $table WHERE id=?");$s->execute([$id]);
        if(!$s->fetchColumn())throw new ApiProblem(422,'Запись справочника не найдена.',[$field=>'Выберите значение из списка.']);
    }
    private function checkBudget(string $kind,array $in):void
    {
        $receipts=(int)$this->db->query('SELECT COALESCE(SUM(quantity*unit_cost_minor),0) FROM receipts')->fetchColumn();
        $expenses=(int)$this->db->query('SELECT COALESCE(SUM(amount_minor),0) FROM sale_expenses')->fetchColumn();
        $sales=(int)$this->db->query('SELECT COALESCE(SUM(quantity*unit_price_minor),0) FROM sales')->fetchColumn();
        $added=$in['quantity']*($in['unit_cost_minor']??$in['unit_price_minor']);
        $debits=$receipts+$expenses+($kind==='sale'?array_sum($in['expenses']):$added);
        if($debits>self::SAFE || ($kind==='sale' && $sales+$added>self::SAFE))
            throw new ApiProblem(422,'Суммарные обороты превысили допустимый диапазон точных сумм. Уменьшите операцию.');
    }

    private function rebuild(int $product):void
    {
        $del=$this->db->prepare('DELETE FROM fifo_allocations WHERE sale_id IN (SELECT id FROM sales WHERE product_id=?)');$del->execute([$product]);
        $events=$this->db->prepare('SELECT id,occurred_on,quantity,unit_cost_minor AS unit,0 AS priority FROM receipts WHERE product_id=?
            UNION ALL SELECT id,occurred_on,quantity,0,1 FROM sales WHERE product_id=?
            ORDER BY occurred_on,priority,id');
        $events->execute([$product,$product]);
        $lots=[];$head=0;
        $write=$this->db->prepare('INSERT INTO fifo_allocations(sale_id,receipt_id,quantity,unit_cost_minor) VALUES(?,?,?,?)');
        while($ev=$events->fetch(PDO::FETCH_ASSOC)){
            if((int)$ev['priority']===0){$lots[]=[(int)$ev['id'],(int)$ev['quantity'],(int)$ev['unit']];continue;}
            $need=(int)$ev['quantity'];
            while($need>0 && isset($lots[$head])){
                $take=min($need,$lots[$head][1]);
                $write->execute([$ev['id'],$lots[$head][0],$take,$lots[$head][2]]);
                $need-=$take;$lots[$head][1]-=$take;
                if($lots[$head][1]===0)$head++;
            }
            if($need>0){
                $msg="На ".$ev['occurred_on']." доступно ".($ev['quantity']-$need)." шт. Для продажи не хватает ".$need." шт.";
                throw new ApiProblem(409,$msg,['quantity'=>$msg]);
            }
        }
    }
}