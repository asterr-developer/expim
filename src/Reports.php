<?php
declare(strict_types=1);

final class ApiProblem extends RuntimeException
{
    public function __construct(public readonly int $status, string $message, public readonly array $fields=[])
    {
        parent::__construct($message);
    }
}

final class Reports
{
    public const FEES = ['commission','logistics','advertising'];
    public function __construct(private PDO $db) {}

    /** Integer hundredths of a percent, rounded half away from zero.
     * Common results are JSON numbers. Outside the JS exact range use decimal strings:
     * a valid ledger can have a one-kopeck denominator and very large aggregate costs.
     */
    public static function ratio(int $numerator, int $denominator): int|string|null
    {
        if ($denominator === 0) return null;
        $n = abs($numerator);
        $whole = intdiv($n, $denominator);
        $r = $n % $denominator;
        $part = 0;
        for ($i = 0; $i < 4; $i++) {
            $r *= 10;
            $part = $part * 10 + intdiv($r, $denominator);
            $r %= $denominator;
        }
        if (2 * $r >= $denominator) $part++;
        if ($part === 10000) { $whole++; $part = 0; }
        $digits = ltrim((string)$whole . str_pad((string)$part, 4, '0', STR_PAD_LEFT), '0');
        if ($digits === '') return 0;
        $signed = ($numerator < 0 ? '-' : '') . $digits;
        return strlen($digits) < 16 || (strlen($digits) === 16 && strcmp($digits, '9007199254740991') <= 0)
            ? (int)$signed : $signed;
    }

    // Журнал допускает только добавление документов и восстановление исходного набора.
    public function revision(): string
    {
        return $this->db->query("SELECT 'v2:' || (SELECT n FROM ledger_epoch WHERE id=1) || ':' || COALESCE((SELECT MAX(id) FROM receipts),0)
            || ':' || COALESCE((SELECT MAX(id) FROM sales),0)")->fetchColumn();
    }

    private function rows(string $sql, array $args=[]): array
    {
        $st=$this->db->prepare($sql);
        foreach($args as $k=>$v) $st->bindValue($k,$v,match(true){$v===null=>PDO::PARAM_NULL,is_int($v)=>PDO::PARAM_INT,default=>PDO::PARAM_STR});
        $st->execute();
        return $st->fetchAll(PDO::FETCH_ASSOC);
    }

    private function file(string $name): string
    {
        $sql=file_get_contents(dirname(__DIR__).'/database/queries/'.$name.'.sql');
        if($sql===false) throw new RuntimeException('Missing report query');
        return $sql;
    }

    private function saleRows(string $from,string $to,?int $id=null):array
    {
        $rows=$this->rows($this->file('sales_report'),[':from'=>$from,':to'=>$to,':sale_id'=>$id]);
        foreach($rows as &$s){
            // Refuse to present plausible profits when a projection is incomplete.
            if($s['allocated_quantity']!==$s['quantity']) throw new ApiProblem(503,'Отчёт недоступен: списания FIFO не сходятся с количеством продажи.');
            $s['margin_bp']=self::ratio($s['profit_minor'],$s['revenue_minor']);
            $s['expenses']=array_intersect_key($s,array_flip(self::FEES));
        } unset($s);
        return $rows;
    }

    private function receipts(string $from,string $to):array
    {
        return $this->rows('SELECT r.*,p.name AS product_name,p.sku,r.quantity*r.unit_cost_minor AS value_minor
            FROM receipts r JOIN products p ON p.id=r.product_id
            WHERE r.occurred_on BETWEEN :from AND :to ORDER BY r.occurred_on DESC,r.id DESC',
            [':from'=>$from,':to'=>$to]);
    }

    private function stock(string $to):array
    {
        $groups=[];
        foreach($this->rows($this->file('stock_as_of'),[':to'=>$to]) as $lot){
            if($lot['quantity']<0) throw new ApiProblem(503,'Отчёт недоступен: обнаружен отрицательный остаток партии.');
            $id=$lot['product_id'];
            $groups[$id]??=['product_id'=>$id,'product_name'=>$lot['product_name'],'sku'=>$lot['sku'],'quantity'=>0,'value_minor'=>0,'lots'=>[]];
            $groups[$id]['quantity']+=$lot['quantity'];
            $groups[$id]['value_minor']+=$lot['value_minor'];
            $groups[$id]['lots'][]=$lot;
        }
        return array_values($groups);
    }

    private static function zero():array
    {
        return ['sold_quantity'=>0,'revenue_minor'=>0,'cogs_minor'=>0,'expenses_minor'=>0,'profit_minor'=>0,
            'commission'=>0,'logistics'=>0,'advertising'=>0,'sale_count'=>0];
    }
    private static function add(array &$group,array $s):void
    {
        $group['sold_quantity']+=$s['quantity']; $group['sale_count']++;
        foreach(['revenue_minor','cogs_minor','expenses_minor','profit_minor',...self::FEES] as $k)$group[$k]+=$s[$k];
    }
    private static function rates(array $v):array
    {
        $v['margin_bp']=self::ratio($v['profit_minor'],$v['revenue_minor']);
        $v['share_bp']=self::ratio($v['expenses_minor'],$v['revenue_minor']);
        return $v;
    }

    /** Caller holds a read or a write transaction: all sections refer to one snapshot. */
    public function report(string $from,string $to):array
    {
        $sum=self::zero(); $prods=[]; $chs=[];
        $sales=$this->saleRows($from,$to);
        foreach($sales as $s){
            $p=$s['product_id']; $c=$s['channel_id'];
            $prods[$p]??=self::zero()+['id'=>$p,'product_id'=>$p,'name'=>$s['product_name'],'sku'=>$s['sku']];
            $chs[$c]??=self::zero()+['id'=>$c,'channel_id'=>$c,'name'=>$s['channel_name'],'code'=>$s['channel_code']];
            self::add($sum,$s);self::add($prods[$p],$s);self::add($chs[$c],$s);
        }
        $rank=static function(array $groups):array {
            $groups=array_map([self::class,'rates'],array_values($groups));
            usort($groups,static fn($a,$b)=>$b['profit_minor']<=>$a['profit_minor'] ?: $a['id']<=>$b['id']);
            return $groups;
        };
        // A missing allocation on an earlier sale also changes today's closing inventory.
        $historyGap=$this->rows('SELECT s.id FROM sales s WHERE s.occurred_on<:from AND
            s.quantity<>(SELECT COALESCE(SUM(a.quantity),0) FROM fifo_allocations a WHERE a.sale_id=s.id) LIMIT 1',
            [':from'=>$from]);
        if($historyGap) throw new ApiProblem(503,'Отчёт недоступен: не завершены исторические списания FIFO.');
        $stock=$this->stock($to); $channels=$rank($chs);
        $sum=self::rates($sum)+['stock_quantity'=>array_sum(array_column($stock,'quantity')),'stock_value_minor'=>array_sum(array_column($stock,'value_minor'))];
        $total=array_intersect_key($sum,array_flip([...self::FEES,'expenses_minor','share_bp','revenue_minor']));
        return ['period'=>['from'=>$from,'to'=>$to],'summary'=>$sum,'by_product'=>$rank($prods),'by_channel'=>$channels,
            'stock'=>$stock,'expenses_by_channel'=>$channels,'expenses_total'=>$total,'receipts'=>$this->receipts($from,$to),'sales'=>$sales,
            'products'=>$this->rows('SELECT id,sku,name FROM products ORDER BY id'),
            'channels'=>$this->rows('SELECT id,code,name FROM channels ORDER BY id')];
    }

    public function detail(string $kind,int $id,string $asOf='9999-12-31'):array
    {
        if($kind==='sale'){
            $row=$this->saleRows('0001-01-01',$asOf,$id)[0]??null;
            if(!$row) throw new ApiProblem(404,'Продажа не найдена.');
            $parts=$this->rows('SELECT r.id AS receipt_id,r.document_no,r.occurred_on,a.quantity,a.unit_cost_minor,
                a.quantity*a.unit_cost_minor AS value_minor,a.quantity*a.unit_cost_minor AS cost_minor
                FROM fifo_allocations a JOIN receipts r ON r.id=a.receipt_id WHERE a.sale_id=:id ORDER BY r.occurred_on,r.id',[':id'=>$id]);
            return $row+['sale'=>$row,'allocations'=>$parts];
        }
        $row=$this->rows('SELECT r.*,p.name AS product_name,p.sku,r.quantity*r.unit_cost_minor AS value_minor
            FROM receipts r JOIN products p ON p.id=r.product_id WHERE r.id=:id AND r.occurred_on<=:to',[':id'=>$id,':to'=>$asOf])[0]??null;
        if(!$row) throw new ApiProblem(404,'Поступление не найдено.');
        $parts=$this->rows('SELECT s.id AS sale_id,s.document_no,s.occurred_on,ch.name AS channel_name,a.quantity,a.unit_cost_minor,
            a.quantity*a.unit_cost_minor AS value_minor,a.quantity*a.unit_cost_minor AS cost_minor
            FROM fifo_allocations a JOIN sales s ON s.id=a.sale_id JOIN channels ch ON ch.id=s.channel_id
            WHERE a.receipt_id=:id AND s.occurred_on<=:to ORDER BY s.occurred_on,s.id',[':id'=>$id,':to'=>$asOf]);
        $row['remaining_quantity']=$row['quantity']-array_sum(array_column($parts,'quantity'));
        if($row['remaining_quantity']<0) throw new ApiProblem(503,'Поступление недоступно: обнаружен отрицательный остаток партии.');
        $row['remaining_value_minor']=$row['remaining_quantity']*$row['unit_cost_minor'];
        return $row+['receipt'=>$row,'allocations'=>$parts];
    }
}