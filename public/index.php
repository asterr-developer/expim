<?php
declare(strict_types=1);
require_once dirname(__DIR__).'/src/LocalRequest.php';
LocalRequest::enforce($_SERVER);
require_once dirname(__DIR__).'/src/Database.php';
require_once dirname(__DIR__).'/src/Reports.php';
require_once dirname(__DIR__).'/src/Ledger.php';

function jsonReply(array $body,int $status=200):never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($body,JSON_THROW_ON_ERROR|JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES);
    exit;
}
function jsonBody():array
{
    $type=strtolower(trim(explode(';',$_SERVER['CONTENT_TYPE']??'')[0]));
    if($type!=='application/json')throw new ApiProblem(415,'Передайте JSON с типом application/json.');
    if (!LocalRequest::sameOrigin($_SERVER)) throw new ApiProblem(403,'Межсайтовая запись не разрешена.');
    $raw=file_get_contents('php://input',false,null,0,65537);
    if($raw===false||strlen($raw)>65536)throw new ApiProblem(413,'Тело запроса слишком велико.');
    try{$object=json_decode($raw,false,32,JSON_THROW_ON_ERROR);}
    catch(JsonException){throw new ApiProblem(400,'Некорректный JSON.');}
    if(!($object instanceof stdClass))throw new ApiProblem(422,'Ожидается JSON-объект операции.');
    // An absent expenses object means no charges. Null or a list is an invalid financial input.
    if(property_exists($object,'expenses')){
        if(!($object->expenses instanceof stdClass))throw new ApiProblem(422,'Проверьте формат расходов.',['expenses'=>'Ожидается объект со статьями расходов.']);
        $object->expenses=get_object_vars($object->expenses);
    }
    return get_object_vars($object);
}
function snapshot(PDO $db, callable $read):array
{
    $db->beginTransaction();
    try{$result=$read();$db->commit();return $result;}
    catch(Throwable $e){if($db->inTransaction())$db->rollBack();throw $e;}
}

try{
    $path=parse_url($_SERVER['REQUEST_URI']??'/',PHP_URL_PATH);$verb=$_SERVER['REQUEST_METHOD']??'GET';
    if($path==='/'||$path==='/dashboard.html'){
        $page=__DIR__.'/dashboard.html';
        if($verb!=='GET' && $verb!=='HEAD')throw new ApiProblem(405,'Метод не поддерживается.');
        if(!is_file($page))throw new ApiProblem(503,'Интерфейс недоступен.');
        header('Content-Type: text/html; charset=utf-8');header('X-Content-Type-Options: nosniff');
        if($verb!=='HEAD'){
            $html=file_get_contents($page);
            if($html===false)throw new ApiProblem(503,'Интерфейс недоступен.');
            echo getenv('EXPIM_DB') ? str_replace('data-demo-only','hidden',$html) : $html;
        }
        exit;
    }
    $detail=is_string($path)&&preg_match('~^/api/(sales|receipts)/([1-9][0-9]{0,9})$~D',$path,$m)===1;
    if(!$detail && !in_array($path,['/api/report','/api/receipts','/api/sales','/api/preview','/api/reset'],true))throw new ApiProblem(404,'Страница или метод API не найдены.');
    $read=$detail||$path==='/api/report';$allowed=$read?'GET':'POST';
    if($verb!==$allowed){header('Allow: '.$allowed);throw new ApiProblem(405,'Метод не поддерживается.');}
    if($read){
        $db=Database::connect();$reports=new Reports($db);
        if($detail){
            $to=Inputs::date($_GET['to']??'9999-12-31','to');
            jsonReply(snapshot($db,fn()=>$reports->detail($m[1]==='sales'?'sale':'receipt',(int)$m[2],$to)));
        }
        [$from,$to]=Inputs::period($_GET);
        jsonReply(snapshot($db,static function() use ($reports,$from,$to) {
            $version=$from.':'.$to.':'.$reports->revision();
            if (($_GET['known']??null)===$version) return ['version'=>$version,'unchanged'=>true];
            return ['version'=>$version]+$reports->report($from,$to);
        }));
    }
    $body=jsonBody();
    if($path==='/api/reset'){
        if(getenv('EXPIM_DB') || $body!==['confirm'=>'demo'])throw new ApiProblem(403,'Сброс доступен только для стандартной демобазы.');
        $db=Database::connect();
        $db->beginTransaction();
        try {
            $db->exec('UPDATE ledger_epoch SET n=n+1 WHERE id=1');
            foreach(['fifo_allocations','sale_expenses','sales','receipts','channel_skus','channels','products'] as $table){
                $db->exec("DELETE FROM ".$table);
            }
            $db->exec(file_get_contents(dirname(__DIR__).'/database/seed.sql'));
            $db->commit();
        } catch(Throwable $e){$db->rollBack();throw $e;}
        jsonReply(['ok'=>true]);
    }
    $period=null;
    if($path==='/api/preview'){
        $kind=$body['kind']??null;
        if(!is_string($kind)||!in_array($kind,['sale','receipt'],true))throw new ApiProblem(422,'Выберите тип операции.');
        $period=Inputs::period($body);unset($body['kind'],$body['from'],$body['to']);
    }else $kind=$path==='/api/sales'?'sale':'receipt';
    $result=(new Ledger(Database::connect()))->submit($kind,$body,$_SERVER['HTTP_IDEMPOTENCY_KEY']??null,$period);
    jsonReply($result['data'],$result['status']);
}catch(ApiProblem $e){
    jsonReply(['error'=>$e->getMessage()]+($e->fields?['fields'=>$e->fields]:[]),$e->status);
}catch(Throwable $e){
    error_log('[EXPIM] '.get_class($e).': '.$e->getMessage());
    if($e instanceof PDOException && in_array((int)($e->errorInfo[1]??0),[5,6],true)){
        header('Retry-After: 1');jsonReply(['error'=>'База занята. Повторите запрос с тем же ключом.'],503);
    }
    jsonReply(['error'=>'Не удалось обработать запрос. Изменения не подтверждены.'],500);
}