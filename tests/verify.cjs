'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
require('../input/trip.js');
require('../solution/book.js');
const B=TripBook;
const same=assert.deepStrictEqual;
const m=['m','t','p','s'];
const base=B.initial();
const fixture={unit:'CNY-cent',count:15,total:1476205,
 paid:[507746,327374,239718,401367],owed:[374046,379816,355558,366785],
 sent:[0,0,0,0],received:[0,0,0,0],net:[133700,-52442,-115840,34582],due:168282,
 plan:[{from:'t',to:'m',cents:52442},{from:'p',to:'m',cents:81258},{from:'p',to:'s',cents:34582}],closed:false};
same(B.audit(base),fixture);
same(base.events[0].shares,[9500,9500,9500,9499]);
same(base.events[7].extras,[0]);
same(base.events[7].shares,[34083,34082,17041,34082]);
same(base.events[9].cents,198245);
same(base.events[11].cents,88000);
same(base.events[12].cents,157755);
same(B.convert('0.01','USD','1.5'),2);
same(B.convert('1','JPY','0.005'),1);
same(B.apportion(1,[0,1,1,1]),{shares:[0,1,0,0],extras:[1]});
same(B.apportion(11,[0,2,1,2]),{shares:[0,5,2,4],extras:[1]});
const bill={...TripSeed.events[0],currency:'JPY',amount:'1',weights:[1,2,1,0]};
let s=B.append(base,{kind:'rate',currency:'JPY',rate:'0.05'});
s=B.append(s,bill);
same(s.events[15].rate,'0.046800');
same(s.events[16].previous,'0.046800');
same(s.events[17].shares,[1,3,1,0]);
same(s.net,[133699,-52445,-115841,34587]);
const reversed=B.append(s,{kind:'void',target:18,reason:'重复'});
same(B.audit(reversed),fixture);
const payment={kind:'pay',from:'t',to:'m',amount:'24.42'};
s=B.append(reversed,payment);
same(s.due,165840);
for(const [from,to,amount] of [['t','m','500'],['p','m','812.58'],['p','s','345.82']])
 s=B.append(s,{kind:'pay',from,to,amount});
same(s.net,[0,0,0,0]);same(s.plan,[]);same(s.total,fixture.total);
same(B.load(B.serialize(s)).due,0);
same(B.append(s,{kind:'void',target:23,reason:'更正'}).net,[0,0,-34582,34582]);
same(B.append(s,{kind:'void',target:1,reason:'更正'}).net,[9500,9500,9500,-28500]);
let rejects=0;
function reject(fn){assert.throws(fn);rejects++;}
for(const amount of ['0','1.2','-1','1e2',' 1','01','100000001','NaN',''])reject(()=>B.append(base,{...bill,amount}));
for(const fields of [{date:'2026-04-19'},{label:' '},{currency:'ZZZ'},{payer:'x'},{weights:[0,0,0,0]},{weights:[1,100,0,0]},{weights:[0,0.5,1,1]}])
 reject(()=>B.append(base,{...bill,...fields}));
for(const rate of ['0','0.0468','100.01','0.1000001'])reject(()=>B.append(base,{kind:'rate',currency:'JPY',rate}));
reject(()=>B.append(base,{kind:'rate',currency:'CNY',rate:'2'}));
reject(()=>B.convert('1','JPY','0.004999'));
reject(()=>B.append(reversed,{kind:'void',target:18,reason:'再次'}));
reject(()=>B.append(base,{kind:'void',target:9,reason:'汇率'}));
reject(()=>B.append(base,{kind:'void',target:2,reason:''}));
reject(()=>B.append(base,{...payment,amount:'524.43'}));
reject(()=>B.append(base,{...payment,to:'s'}));
reject(()=>B.append(s,payment));
reject(()=>B.plan([1,2,3,4]));
function verifyExport(o){
 const st=B.load(JSON.stringify(o));
 same(B.audit(st),o.audit);
 // Independent reconciliation from active rows, not incremental balances.
 const cancelled=new Set(o.events.filter(x=>x.kind==='void').map(x=>x.target));
 const active=o.events.filter(x=>!cancelled.has(x.id));
 const bills=active.filter(x=>x.kind==='bill'),pays=active.filter(x=>x.kind==='pay');
 const sum=values=>values.reduce((x,y)=>x+y,0);
 same(bills.length,o.audit.count);
 same(sum(bills.map(x=>x.cents)),o.audit.total);
 same(m.map((id,i)=>sum(bills.map(x=>(x.payer===id?x.cents:0)-x.shares[i]))+
   sum(pays.map(x=>x.from===id?x.cents:x.to===id?-x.cents:0))),o.audit.net);
}
const mock={...JSON.parse(B.serialize(s)),audit:B.audit(s)};
verifyExport(mock);
for(const edit of [o=>o.schema++,o=>o.events[0].id++,o=>o.events[7].shares[0]++,o=>o.events[1].rate='1',o=>o.audit.net[0]++]) {
 const bad=structuredClone(mock);edit(bad);reject(()=>verifyExport(bad));
}
// A zero-sum group of 2 or 3 nonzero people needs n-1 edges.
// With four, two transfers suffice iff an opposite matching pair exists.
let cases=0;
for(let a=-8;a<=8;a++)for(let b=-8;b<=8;b++)for(let c=-8;c<=8;c++){
 const d=(-a-b-c)||0;if(Math.abs(d)>8)continue;
 const x=[a,b,c,d],nz=x.filter(Boolean);
 const optimum=nz.length===4&&nz.includes(-nz[0])?2:Math.max(0,nz.length-1);
 const path=B.plan(x.slice());same(path.length,optimum);
 for(const leg of path){
   const i=m.indexOf(leg.from),j=m.indexOf(leg.to);
   assert(leg.cents>0&&Number.isInteger(leg.cents)&&x[i]<=-leg.cents&&x[j]>=leg.cents);
   x[i]+=leg.cents;x[j]-=leg.cents;
 }
 same(x,[0,0,0,0]);cases++;
}
console.log('PASS | seed, conversions, rounding, shares, rates, reversal, settlement, journal');
console.log('PASS | minimum plans:',cases,'| rejected counterexamples:',rejects);
for(const file of process.argv.slice(2)){
 const data=JSON.parse(fs.readFileSync(file,'utf8'));verifyExport(data);
 console.log('PASS | exported audit | events:',data.events.length,'| open cents:',data.audit.due);
}
