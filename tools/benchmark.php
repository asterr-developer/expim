<?php
declare(strict_types=1);

/*
 * php tools/benchmark.php            # 1,000 then 10,000 sales
 * php tools/benchmark.php 1000       # one size
 * No network, external fixtures or changes to the application's database.
 */
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require_once dirname(__DIR__).'/src/Database.php';
require_once dirname(__DIR__).'/src/Reports.php';

final class BenchPDO extends PDO
{
    public int $preparedCount = 0;
    public function prepare(string $query, array $options=[]): PDOStatement|false
    {
        $this->preparedCount++;
        return parent::prepare($query,$options);
    }
}

function tickMs(): float { return hrtime(true)/1e6; }
function medianFive(array $v): float { sort($v,SORT_NUMERIC); return round($v[2],2); }

/** Deliberately a fixture loader, not a measurement of production ingestion. */
function fill(BenchPDO $db,int $n): void
{
    $items=intdiv($n,10);
    $db->beginTransaction();
    try {
        $db->exec("INSERT INTO channels(id,code,name) VALUES (1,'ozon','Ozon'),(2,'wb','WB')");
        $pr=$db->prepare('INSERT INTO products(id,sku,name) VALUES (?,?,?)');
        $rc=$db->prepare('INSERT INTO receipts(id,document_no,product_id,occurred_on,quantity,unit_cost_minor) VALUES (?,?,?,?,?,?)');
        $sl=$db->prepare('INSERT INTO sales(id,document_no,product_id,channel_id,occurred_on,quantity,unit_price_minor) VALUES (?,?,?,?,?,?,?)');
        $fe=$db->prepare('INSERT INTO sale_expenses(sale_id,kind,amount_minor) VALUES (?,?,?)');
        $al=$db->prepare('INSERT INTO fifo_allocations(sale_id,receipt_id,quantity,unit_cost_minor) VALUES (?,?,?,?)');
        for($i=0;$i<$items;$i++){
            $id=$i+1; $sku='P'.$i;
            $pr->execute([$id,$sku,$sku]);
            $rc->execute([$id,'R'.$id,$id,'2026-12-01',10,10000+$i]);
        }
        // Ten rounds across both channels. Exactly one homogeneous lot per SKU.
        for($j=0;$j<$n;$j++){
            $i=$j%$items; $p=$i+1; $id=$j+1; $round=intdiv($j,$items);
            $sl->execute([$id,'S'.$id,$p,($round%2)+1,sprintf('2026-12-%02d',2+$round),1,20000]);
            foreach(['commission'=>1000,'logistics'=>500,'advertising'=>200] as $kind=>$amount)
                $fe->execute([$id,$kind,$amount]);
            $al->execute([$id,$p,1,10000+$i]);
        }
        $db->commit();
    } catch(Throwable $e){if($db->inTransaction())$db->rollBack();throw $e;}
}

function benchmark(int $n): array
{
    // Do NOT call Database::connect() with its default or allow EXPIM_DB here.
    $path=tempnam(sys_get_temp_dir(),'expim_bench_');
    if($path===false) throw new RuntimeException('Cannot create a temporary database.');
    $db=null;$reports=null;
    try{
        $db=new BenchPDO('sqlite:'.$path); Database::initialize($db,false);
        $start=tickMs();fill($db,$n);$load=tickMs()-$start;$db=null;
        $db=new BenchPDO('sqlite:'.$path);Database::initialize($db,false);
        $reports=new Reports($db);$times=[];$jsonTimes=[];$peak=0;$bytes=0;$statements=0;
        $expected=match($n){1000=>8250500,10000=>78005000};
        for($run=0;$run<6;$run++){
            gc_collect_cycles();memory_reset_peak_usage();$db->preparedCount=0;$start=tickMs();
            $db->beginTransaction();
            try{$data=$reports->report('2026-12-01','2026-12-31');$db->commit();}
            catch(Throwable $e){if($db->inTransaction())$db->rollBack();throw $e;}
            $times[]=tickMs()-$start;$statements=$db->preparedCount;
            if($data['summary']['profit_minor']!==$expected || $data['summary']['stock_quantity']!==0 || count($data['sales'])!==$n)
                throw new LogicException('Benchmark report failed its control totals.');
            $start=tickMs();$json=json_encode($data,JSON_THROW_ON_ERROR|JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES);
            $jsonTimes[]=tickMs()-$start;$bytes=strlen($json);$peak=max($peak,memory_get_peak_usage(true));unset($data,$json);
        }
        $warm=array_slice($times,1);
        return ['sales'=>$n,'products'=>intdiv($n,10),'profit_minor'=>$expected,
            'sqlite'=>$db->query('SELECT sqlite_version()')->fetchColumn(),
            'load_ms'=>round($load,2),'report_first_ms'=>round($times[0],2),
            'report_warm_5_ms'=>['min'=>round(min($warm),2),'median'=>medianFive($warm),'max'=>round(max($warm),2)],
            'json_warm_median_ms'=>medianFive(array_slice($jsonTimes,1)),'json_bytes'=>$bytes,
            'statements_per_report'=>$statements,'php_peak_mib'=>round($peak/1048576,2)];
    }finally{
        $reports=null;$db=null;gc_collect_cycles();
        // These are the only paths this process can create for its unique file.
        foreach([$path.'-journal',$path.'-wal',$path.'-shm',$path] as $own)
            if(is_file($own) && !unlink($own))fwrite(STDERR,"Cannot clean benchmark temporary file: ".$own.PHP_EOL);
    }
}

$args=array_slice($argv,1);
if(count($args)>1 || ($args && !in_array($args[0],['1000','10000'],true))){
    fwrite(STDERR,"Usage: php tools/benchmark.php [1000|10000]".PHP_EOL); exit(2);
}
$sizes=$args?[(int)$args[0]]:[1000,10000];
echo 'PHP '.PHP_VERSION.' | '.PHP_OS_FAMILY.' | Whole report; first connection after fixture; OS cache retained. No HTTP/browser timings.'.PHP_EOL;
try { foreach($sizes as $n)echo json_encode(benchmark($n),JSON_THROW_ON_ERROR|JSON_UNESCAPED_SLASHES).PHP_EOL; }
catch(Throwable $e){fwrite(STDERR,'Benchmark failed: '.$e->getMessage().PHP_EOL);exit(1);}
