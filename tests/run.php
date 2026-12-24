<?php
declare(strict_types=1);

/*
 * Black-box acceptance tests: real public/router.php, HTTP JSON, independent SQLite files.
 * No Composer or running server required. Never uses the normal application database.
 */
const PERIOD = 'from=2026-12-01&to=2026-12-07';

function eq(mixed $actual, mixed $expected, string $where): void
{
    if ($actual !== $expected) {
        throw new RuntimeException("$where: expected " . json_encode($expected, JSON_UNESCAPED_UNICODE)
            . ', got ' . json_encode($actual, JSON_UNESCAPED_UNICODE));
    }
}
function fields(array $row, array $expected, string $where): void
{
    foreach ($expected as $key => $value) {
        if (!array_key_exists($key, $row)) { throw new RuntimeException("$where: missing $key"); }
        eq($row[$key], $value, "$where.$key");
    }
}
function one(array $rows, string $key, mixed $value): array
{
    $hits = array_values(array_filter($rows, static fn(array $r): bool => ($r[$key] ?? null) === $value));
    eq(count($hits), 1, "unique $key=$value");
    return $hits[0];
}
function http(string $base, string $path, ?array $payload = null, ?string $key = null, array $expect = [200]): array
{
    $headers = ['Accept: application/json','Connection: close'];
    if ($payload !== null) { $headers[] = 'Content-Type: application/json'; }
    if ($key !== null) { $headers[] = 'Idempotency-Key: ' . $key; }
    $ctx = stream_context_create(['http'=>[
        'method'=>$payload === null ? 'GET' : 'POST',
        'content'=>$payload === null ? '' : json_encode($payload, JSON_THROW_ON_ERROR),
        'header'=>implode("\r\n",$headers), 'timeout'=>5, 'ignore_errors'=>true,
    ]]);
    $body = @file_get_contents($base . $path, false, $ctx);
    $headers = function_exists('http_get_last_response_headers') ? http_get_last_response_headers() : ($http_response_header ?? []);
    $headline = $headers[0] ?? '';
    preg_match('~^HTTP/\S+ (\d{3})~', $headline, $m);
    $status = (int)($m[1] ?? 0);
    if ($body === false || !in_array($status, $expect, true)) {
        throw new RuntimeException("$path: actual $headline; expected " . implode('/', $expect) . '; ' . substr((string)$body,0,350));
    }
    return json_decode($body, true, flags: JSON_THROW_ON_ERROR);
}
function report(string $base, string $period = PERIOD): array { return http($base, '/api/report?' . $period); }
function amounts(array $row, array $expected, string $where): void
{
    fields($row, array_combine(['revenue_minor','cogs_minor','expenses_minor','profit_minor','margin_bp','sold_quantity',
        'stock_quantity','stock_value_minor'], $expected), $where);
}
function saleBody(int $product, int $channel, string $date, int $q, int $unit, int $fee = 0): array
{
    return ['occurred_on'=>$date, 'product_id'=>$product, 'channel_id'=>$channel, 'quantity'=>$q, 'unit_price_minor'=>$unit,
        'expenses'=>['commission'=>$fee, 'logistics'=>0, 'advertising'=>0]];
}
function isolated(callable $run): void
{
    $dir = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'expim-qa-' . bin2hex(random_bytes(6));
    if (!mkdir($dir, 0700)) { throw new RuntimeException("Cannot create isolated directory"); }
    $server = null;
    try {
        $socket = stream_socket_server('tcp://127.0.0.1:0', $errno, $errstr);
        if (!$socket) { throw new RuntimeException("Loopback: $errstr"); }
        $address = stream_socket_get_name($socket, false); fclose($socket);
        $root = dirname(__DIR__);
        $env = getenv(); $env['EXPIM_DB'] = $dir . DIRECTORY_SEPARATOR . 'qa.sqlite';
        // Do not inherit a preload or worker count from another local test server.
        unset($env['PHP_CLI_SERVER_WORKERS']);
        $null = PHP_OS_FAMILY === 'Windows' ? 'NUL' : '/dev/null';
        $log = $dir . DIRECTORY_SEPARATOR . 'server.log';
        $server = proc_open([PHP_BINARY, '-S', $address, '-t', 'public', 'public/router.php'],
            [0=>['file',$null,'r'],1=>['file',$log,'a'],2=>['file',$log,'a']], $pipes, $root, $env,
            ['bypass_shell'=>true]);
        if (!is_resource($server)) { throw new RuntimeException("Cannot start test server"); }
        $ready = false;
        for ($i=0;$i<80;$i++) {
            $s = @stream_socket_client('tcp://' . $address, $errno, $errstr, 0.1);
            if ($s) { fclose($s); $ready=true; break; }
            if (!proc_get_status($server)['running']) { break; }
            usleep(30000);
        }
        if (!$ready) { throw new RuntimeException("Test server did not start: " . @file_get_contents($log)); }
        $run('http://' . $address);
    } finally {
        if (is_resource($server)) { proc_terminate($server); proc_close($server); }
        foreach (glob($dir . DIRECTORY_SEPARATOR . '*') ?: [] as $file) { if (is_file($file)) { unlink($file); } }
        rmdir($dir);
    }
}
$tests = [
    '1. FIFO: two batches, expenses charged once per sale' => function(string $base): void {
        $r = report($base);
        $sale = one($r['sales'], 'occurred_on', '2026-12-05');
        $d = http($base, '/api/sales/' . $sale['id']);
        fields($d['sale'], ['quantity'=>2, 'revenue_minor'=>300000,'cogs_minor'=>180000,'expenses_minor'=>55000,
            'profit_minor'=>65000,'margin_bp'=>2167], 'first sale');
        $alloc = $d['allocations']; eq(count($alloc),2,'number of FIFO allocations');
        fields($alloc[0],['occurred_on'=>'2026-12-01','quantity'=>1,'unit_cost_minor'=>80000,'cost_minor'=>80000],'lot1');
        fields($alloc[1],['occurred_on'=>'2026-12-03','quantity'=>1,'unit_cost_minor'=>100000,'cost_minor'=>100000],'lot2');
        eq($alloc[0]['receipt_id'] !== $alloc[1]['receipt_id'],true,'separate source receipts');
        fields($d['expenses'],['commission'=>30000,'logistics'=>10000,'advertising'=>15000],'fees per whole sale');
    },
    '2. Report, inclusive dates, zero revenue, preview and idempotent POST' => function(string $base): void {
        $r = report($base);
        amounts($r['summary'], [690000,400000,129000,161000,2333,5,4,280000], 'seed');
        $check='/api/report?from=2026-12-01&to=2026-12-07&known='.rawurlencode($r['version']);
        eq(http($base,$check),['version'=>$r['version'],'unchanged'=>true],'same report is reused');
        eq(isset(http($base,str_replace('from=2026-12-01','from=2026-12-02',$check))['summary']),true,'new period gets full report');
        $first = one($r['sales'],'occurred_on','2026-12-05');
        $third = one($r['sales'],'occurred_on','2026-12-07');
        $second = one($r['sales'],'occurred_on','2026-12-06');
        foreach ([['by_product',$first['product_id'],85000],['by_product',$third['product_id'],76000],
            ['by_channel',$first['channel_id'],141000],['by_channel',$second['channel_id'],20000]] as [$type,$id,$profit]) {
            eq(one($r[$type], 'id', $id)['profit_minor'], $profit, "$type $id");
        }
        amounts(report($base,'from=2026-12-06&to=2026-12-07')['summary'],[390000,220000,74000,96000,2462,3,4,280000],'two days');
        amounts(report($base,'from=2026-12-04&to=2026-12-04')['summary'],[0,0,0,0,null,0,9,680000],'stock without sales');
        $p = saleBody($first['product_id'],$first['channel_id'],'2026-12-07',1,104000,74);
        $preview = http($base,'/api/preview',$p+['kind'=>'sale','from'=>'2026-12-01','to'=>'2026-12-07']);
        fields($preview['summary'],['profit_minor'=>164926,'stock_value_minor'=>180000],'preview');
        eq(report($base),$r,'preview did not write');
        $p['expected_revision']=$preview['revision'];
        $a = http($base, '/api/sales', $p, 'qa-sale-1040', [201]);
        $b = http($base, '/api/sales', $p, 'qa-sale-1040', [200,201]);
        eq($a['id'], $b['id'], 'retry returns same ID');
        $detail = http($base, '/api/sales/' . $a['id']);
        fields($detail['sale'],['revenue_minor'=>104000,'cogs_minor'=>100000,'expenses_minor'=>74,'profit_minor'=>3926,'margin_bp'=>378],'half-cent percentage');
        $after = report($base);
        eq(http($base,$check),$after,'new version gets full report');
        amounts($after['summary'],[794000,500000,129074,164926,2077,6,3,180000],'confirmed once');
        eq(count($after['sales']),4,'exactly one new sale');
        $stale=http($base,'/api/sales',$p,'qa-stale',[409]);
        eq($stale['fields']['expected_revision'],'stale','stale preview rejected before posting');
        eq(report($base),$after,'outdated confirmation did not write');
        $p['unit_price_minor']++;
        http($base,'/api/sales',$p,'qa-sale-1040',[409]);
        eq(report($base),$after,'conflicting retry did not alter balances');
        $invalidFee = saleBody($first['product_id'],$first['channel_id'],'2026-12-07',1,100000);
        foreach ([null,[],[10]] as $wrongShape) {
            $invalidFee['expenses']=$wrongShape;
            $e=http($base,'/api/sales',$invalidFee,null,[422]);
            eq(isset($e['fields']['expenses']),true,'invalid expense object is not silently treated as zero fees');
        }
        eq(report($base),$after,'invalid expense payload left the ledger unchanged');
        // Pure boundary checks on the loopback validator; no outbound requests or destructive operations.
        require_once dirname(__DIR__).'/src/LocalRequest.php';
        foreach (['localhost','127.0.0.1:8005','[::1]:65535'] as $allowedHost) {
            eq(LocalRequest::local(['REMOTE_ADDR'=>'127.0.0.1','HTTP_HOST'=>$allowedHost]),true,'local host allowed');
        }
        foreach (['','example.invalid','localhost:0','127.0.0.1:65536','localhost/'] as $otherHost) {
            eq(LocalRequest::local(['REMOTE_ADDR'=>'127.0.0.1','HTTP_HOST'=>$otherHost]),false,'nonlocal or malformed host');
        }
        eq(LocalRequest::local(['REMOTE_ADDR'=>'192.0.2.1','HTTP_HOST'=>'localhost']),false,'nonlocal peer');
        eq(LocalRequest::sameOrigin(['HTTP_HOST'=>'localhost:80','HTTP_ORIGIN'=>'http://localhost']),true,'default port');
        eq(LocalRequest::sameOrigin(['HTTP_HOST'=>'localhost:8005','HTTP_ORIGIN'=>'http://localhost:8004']),false,'different local origins');

        // A low nonzero daily revenue can yield basis points larger than both JS and PHP integer limits
        // even though all operations, money and FIFO quantities respect the public input contract.
        foreach ([
            ['2024-02-01','2024-02-02',123456789,7,'-17636684142847143'],
            ['2024-03-01','2024-03-02',9999999900,1,'-9999999899999990000']
        ] as [$received,$sold,$unit,$revenue,$expectedBp]) {
            $pid=$first['product_id']; $cid=$first['channel_id'];
            foreach ([[100000,$unit],[1,0]] as [$quantity,$cost]) {
                http($base,'/api/receipts',['occurred_on'=>$received,'product_id'=>$pid,'quantity'=>$quantity,'unit_cost_minor'=>$cost],null,[201]);
            }
            http($base,'/api/sales',saleBody($pid,$cid,$sold,100000,0),null,[201]);
            http($base,'/api/sales',saleBody($pid,$cid,$sold,1,$revenue),null,[201]);
            $low=report($base,"from=$sold&to=$sold");
            foreach ([$low['summary'],$low['by_product'][0],$low['by_channel'][0]] as $group) {
                fields($group,['revenue_minor'=>$revenue,'cogs_minor'=>100000*$unit,'margin_bp'=>$expectedBp], 'exact low-revenue margin');
            }
        }

    },
    '3. Backdating recalculates later sales; future shortage rolls everything back' => function(string $base): void {
        $r = report($base);
        $sale = one($r['sales'],'occurred_on','2026-12-05');
        $receipt = ['occurred_on'=>'2026-12-02','product_id'=>$sale['product_id'],'quantity'=>1,'unit_cost_minor'=>90000];
        http($base,'/api/receipts',$receipt,'qa-receipt',[201]);
        amounts(report($base)['summary'], [690000,390000,129000,171000,2478,5,5,380000], 'after historical receipt');
        $d = http($base, '/api/sales/' . $sale['id']);
        fields($d['sale'],['cogs_minor'=>170000,'profit_minor'=>75000],'replayed sale');
        fields($d['allocations'][1],['occurred_on'=>'2026-12-02','quantity'=>1,'cost_minor'=>90000],'new source receipt');
        $p = saleBody($sale['product_id'],$sale['channel_id'],'2026-12-08',2,100000);
        http($base,'/api/sales',$p,'qa-last-two',[201]);
        $month = 'from=2026-12-01&to=2026-12-31';
        $before = report($base,$month);
        fields($before['summary'],['cogs_minor'=>590000,'profit_minor'=>171000,'stock_quantity'=>3,'stock_value_minor'=>180000],'before rejected sale');
        // On Dec 2 two A units exist. Selling one then makes the already posted Dec 8 sale impossible.
        $p['occurred_on']='2026-12-02'; $p['quantity']=1;
        $error = http($base,'/api/sales',$p,'qa-future-shortage',[409]);
        $quantityError = $error['fields']['quantity'] ?? '';
        eq(is_string($quantityError) && str_contains($quantityError,'2026-12-08')
            && str_contains($quantityError,'не хватает 1 шт.'),true,'explain the later shortage on its actual date');
        eq($error['error'] ?? null, $quantityError, 'show the same shortage on the quantity field');
        eq(report($base,$month),$before,'rollback: documents, margins, expenses and stock unchanged');
        eq(http($base,'/api/sales/'.$sale['id']),$d,'rollback: original allocation links unchanged');
    },
];
$failed = 0;
foreach ($tests as $name=>$test) {
    try { isolated($test); fwrite(STDOUT,"PASS $name\n"); }
    catch (Throwable $e) { $failed++; fwrite(STDERR,"FAIL $name: {$e->getMessage()}\n"); }
}
printf("%d/%d passed\n",count($tests)-$failed,count($tests));
exit($failed ? 1 : 0);
