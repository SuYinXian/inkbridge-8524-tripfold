/* One append-only journal. Recompute and check every snapshot on load. */
(() => {
  'use strict';
  const {people, currencies, categories, from, to, cities, id:trip} = globalThis.TripSeed;
  const ids = people.map(x => x.id);
  const index = id => ids.indexOf(id);
  const has = (o,k) => typeof k === 'string' && Object.hasOwn(o,k);
  const schema = 1;
  const zero = () => people.map(() => 0);
  const sum = a => a.reduce((x,y) => x+y,0);
  function check(test, msg) {
    if (!test) throw Error(msg);
  }
  function scaled(raw,digits,caption) {
    check(typeof raw === 'string' && /^(0|[1-9]\d*)(\.\d+)?$/.test(raw) && raw.length<=18,
      caption+'请用普通十进制正数，不含前导零、空格或符号');
    const [whole,frac=''] = raw.split('.');
    check(frac.length<=digits, caption+(digits?'最多保留 '+digits+' 位小数':'只接受整数'));
    const n = BigInt(whole+frac.padEnd(digits,'0'));
    check(n>0n,caption+'须大于零');
    return n;
  }
  function rateUnits(rate) {
    const n = scaled(rate,6,'汇率');
    check(n<=100000000n,'汇率最高为 100');
    return n;
  }
  function convert(amount,currency,rate) {
    check(has(currencies,currency),'未知币种');
    const digits = currencies[currency].digits;
    const minor = scaled(amount,digits,currency+' 金额');
    const base = 10n**BigInt(digits);
    check(minor<=100000000n*base,'原币金额不能超过一亿');
    const denominator = base*1000000n;
    const cents = (minor*rateUnits(rate)*100n+denominator/2n)/denominator;
    check(cents>=1n && cents<=10000000000n,'折算后须在 ¥0.01 到 ¥100,000,000 之间');
    return Number(cents);
  }
  function apportion(cents,weights) {
    check(Number.isSafeInteger(cents) && cents>0 && cents<=1e10,'无效金额');
    check(Array.isArray(weights) && weights.length===ids.length &&
      weights.every(w=>Number.isInteger(w) && w>=0 && w<=99),'每人份数须为 0 到 99 的整数');
    const total = sum(weights);
    check(total>0,'请至少选择一位分摊人');
    const shares = weights.map(w=>Math.floor(cents*w/total));
    const rank = weights.map((w,i)=>({i,r:(cents*w)%total})).sort((a,b)=>b.r-a.r || a.i-b.i);
    const extra = cents-sum(shares);
    for (let k=0;k<extra;k++) shares[rank[k].i]++;
    return {shares,extras:rank.slice(0,extra).map(x=>x.i)};
  }
  // Any minimum support is a forest. A leaf clears in one transfer.
  // Try every debtor/creditor pair, clearing at least one endpoint.
  function plan(balances) {
    check(balances.length===ids.length && balances.every(Number.isSafeInteger) && sum(balances)===0,'净额不守恒');
    let best = null;
    balances.forEach((d,i)=>{
      if (d>=0) return;
      balances.forEach((c,j)=>{
        if (c<=0) return;
        const next = balances.slice();
        const cents = Math.min(-d,c);
        next[i]+=cents;
        next[j]-=cents;
        const path = [{from:ids[i],to:ids[j],cents},...plan(next)];
        if (!best || path.length<best.length) best=path;
      });
    });
    return best || [];
  }
  function start() {
    return {events:[],voids:new Map(),rates:Object.fromEntries(Object.entries(currencies).map(([k,v])=>[k,v.initial])),
      paid:zero(),owed:zero(),sent:zero(),received:zero(),net:zero(),total:0,count:0};
  }
  function quote(state,raw) {
    const {date,city,label,category,payer,currency,amount,weights} = raw;
    check(typeof date==='string' && /^\d{4}-\d\d-\d\d$/.test(date) && date>=from && date<=to,'日期须在本次行程内');
    check(cities.includes(city) && has(categories,category),'请选择行程地点及分类');
    check(index(payer)>=0,'请选择付款人');
    check(typeof label==='string' && label.trim().length && label.length<=32 && !/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/.test(label),'请填写 1–32 字的有效账单名称');
    const rate = state.rates[currency];
    const cents = convert(amount,currency,rate);
    return {kind:'bill',date,city,label:label.trim(),category,payer,currency,amount,weights:[...validatedWeights(weights)],
      rate,cents,...apportion(cents,weights)};
  }
  function validatedWeights(w) {
    check(Array.isArray(w),'缺少分摊数据');
    return w;
  }
  function post(st,e,sign) {
    if(e.kind==='bill'){
      st.total+=sign*e.cents;
      st.count+=sign;
      st.paid[index(e.payer)]+=sign*e.cents;
      st.owed.forEach((_,i)=>st.owed[i]+=sign*e.shares[i]);
    }else{
      st.sent[index(e.from)]+=sign*e.cents;
      st.received[index(e.to)]+=sign*e.cents;
    }
    st.net=ids.map((_,i)=>st.paid[i]-st.owed[i]+st.sent[i]-st.received[i]);
  }
  function step(st,raw,verify) {
    check(st.events.length<2000,'本地示例最多记录 2,000 条事件');
    check(raw && typeof raw==='object','损坏的记录');
    const {kind,currency,rate,target,reason,amount,from,to} = raw;
    let row;
    if(kind==='rate'){
      check(has(currencies,currency) && currency!=='CNY','只能更新外币汇率');
      check(rateUnits(rate)!==rateUnits(st.rates[currency]),'新汇率与当前相同');
      row={kind,currency,rate,previous:st.rates[currency]};
      st.rates[currency]=rate;
    }else if(kind==='bill'){
      row=quote(st,raw);
      post(st,row,1);
    }else if(kind==='pay'){
      const units=scaled(amount,2,'转账金额');
      check(units<=20000000000000n,'超出账簿容量');
      const cents=Number(units);
      const leg=plan(st.net).find(p=>p.from===from && p.to===to);
      check(leg && cents<=leg.cents,'仅能登记当前方案内的转账，金额不得超过本笔剩余');
      row={kind,from,to,amount,cents};
      post(st,row,1);
    }else if(kind==='void'){
      const original=st.events[target-1];
      check(Number.isInteger(target) && original && ['bill','pay'].includes(original.kind),'仅可冲正已有支出或转账');
      check(!st.voids.has(target),'这笔记录已冲正');
      check(typeof reason==='string' && reason.trim().length && reason.length<=64 && !/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/.test(reason),'请输入 1–64 字的有效冲正原因');
      row={kind,target,reason:reason.trim()};
      st.voids.set(target,st.events.length+1);
      post(st,original,-1);
    }else throw Error('未知事件类型');
    row.id=st.events.length+1;
    if(verify) check(Object.keys(raw).length===Object.keys(row).length &&
      Object.keys(row).every(k=>JSON.stringify(row[k])===JSON.stringify(raw[k])),'事件 #'+row.id+' 与复算快照不一致');
    st.events.push(row);
  }
  function build(records,verify=true,addition) {
    check(Array.isArray(records) && records.length<=2000,'账簿格式或容量异常');
    const st=start();
    for (const e of records) step(st,e,verify);
    if(addition!==undefined) step(st,addition,false);
    check(sum(st.paid)===st.total && sum(st.owed)===st.total && sum(st.sent)===sum(st.received) && sum(st.net)===0,'复核失败');
    st.plan=plan(st.net);
    st.due=sum(st.net.filter(n=>n>0));
    check(sum(st.plan.map(x=>x.cents))===st.due,'结算方案总额异常');
    return st;
  }
  const serialize=st=>JSON.stringify({schema,trip,events:st.events});
  function load(str) {
    const obj=JSON.parse(str);
    check(obj && obj.schema===schema && obj.trip===trip,'账簿版本或行程不匹配');
    return build(obj.events);
  }
  function audit(st) {
    const {paid,owed,sent,received,net,total,due,count,plan}=load(serialize(st));
    return {unit:'CNY-cent',count,total,paid,owed,sent,received,net,due,plan,closed:due===0};
  }
  globalThis.TripBook={build,load,serialize,audit,quote,convert,apportion,plan,rateUnits,sum,
    append:(st,raw)=>build(st.events,true,raw),initial:()=>build(globalThis.TripSeed.events,false)};
})();
