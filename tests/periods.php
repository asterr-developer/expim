<?php
require __DIR__.'/../src/Database.php';
require __DIR__.'/../src/Reports.php';
require __DIR__.'/../src/Ledger.php';
$db=Database::connect(':memory:');$ledger=new Ledger($db);$reports=new Reports($db);$events=[];
// Воспроизводимая выборка. На каждый день поступления идут перед продажами.
mt_srand(82);
function day($i){return sprintf("2027-01-%02d",$i);}
foreach(['receipt','sale'] as $kind){
 for($i=0;$i<60;$i++){
  $prod=$i%2+1;
  $date=$i<2&&$kind==='receipt'?1:mt_rand(1,20);
  $qty=$kind==='receipt'?($i<2?84:mt_rand(1,6)):mt_rand(1,5);
  $price=mt_rand(0,170007);$cost=mt_rand(0,2300);
  $x=['product_id'=>$prod,'occurred_on'=>day($date),'quantity'=>$qty];
  if($kind==='receipt')$x['unit_cost_minor']=$price;
  else $x+=['unit_price_minor'=>$price,'channel_id'=>mt_rand(1,2),'expenses'=>['commission'=>$cost,'advertising'=>35,'logistics'=>73]];
  $ledger->submit($kind,$x);$events[]=[$date,$kind,$i,$prod,$qty,$price,$cost+108];
 }
}
sort($events);$checks=0;
for($end=1;$end<=20;$end++){
 // Остаток исходной недели в копейках, по одной цене на единицу.
 $stock=[1=>[100000],2=>[60000,60000,60000]];$result=[];
 foreach($events as [$date,$kind,$i,$prod,$qty,$price,$fee]){
  if($date>$end)break;
  if($kind==='receipt'){for($j=0;$j<$qty;$j++)$stock[$prod][]=$price;}
  else{$cogs=0;for($j=0;$j<$qty;$j++)$cogs+=array_shift($stock[$prod]);$result[]=[$date,$qty*$price,$cogs,$fee];}
 }
 for($start=1;$start<=$end;$start++){
  $v=$c=$f=0;foreach($result as [$dt,$sum,$cost,$fee])if($dt>=$start){$v+=$sum;$c+=$cost;$f+=$fee;}
  $r=$reports->report(day($start),day($end));
  $expected=[$v,$c,$f,$v-$c-$f,$v?(int)round(10000*($v-$c-$f)/$v):null,count($stock[1])+count($stock[2]),array_sum($stock[1])+array_sum($stock[2])];
  $actual=array_map(fn($k)=>$r['summary'][$k],['revenue_minor','cogs_minor','expenses_minor','profit_minor','margin_bp','stock_quantity','stock_value_minor']);
  if($actual!==$expected)throw new Exception(json_encode([$start,$end,$actual,$expected]));
  foreach(['by_product','by_channel'] as $g)if(array_sum(array_column($r[$g],'profit_minor'))!==$expected[3])throw new Exception($g);
  $checks++;
 }
}
echo "PASS $checks periods, 120 additional operations".PHP_EOL;




