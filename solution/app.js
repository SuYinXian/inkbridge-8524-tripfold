(() => {
  'use strict';
  const seed=TripSeed, B=TripBook, {icon,avatar,panorama,logo}=Art;
  const {cities,categories,currencies,people}=seed;
  const $=s=>document.querySelector(s);
  const key='tripfold.spring-japan-01.v1';
  const main=$('#main'), dialog=$('dialog');
  const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const num=n=>n.toLocaleString('en-US');
  const decimal=c=>Math.floor(c/100)+'.'+String(c%100).padStart(2,'0');
  const money=c=>'¥'+num(Math.floor(Math.abs(c)/100))+'.'+String(Math.abs(c)%100).padStart(2,'0');
  const signed=c=>(c>0?'+':c<0?'−':'')+money(c);
  const idx=id=>people.findIndex(p=>p.id===id);
  const name=id=>people[idx(id)].name;
  const who=(id,size=26)=>`<span class="who">${avatar(idx(id),size)}${name(id)}</span>`;
  const origin=r=>r.currency+' '+Number(r.amount).toLocaleString('en-US',{minimumFractionDigits:currencies[r.currency].digits});
  const rateText=v=>Number(v).toFixed(6);
  const code=n=>'#'+String(n).padStart(3,'0');
  const entries=obj=>Object.entries(obj);
  const opts=(pairs,sel)=>pairs.map(([value,text])=>`<option value="${value}" ${value===sel?'selected':''}>${text}</option>`).join('');
  const action=(act,label,cls='light',id='')=>`<button type="button" class="${cls}" data-act="${act}" data-id="${id}">${label}</button>`;
  const add=()=>action('add',icon('plus',20)+'记一笔','primary');
  const sections=[['home','行程总览'],['book','账单明细'],['swap','结算中心']];
  let section='home', state=B.initial(), stored=null, volatile=false, blocked=false, storageError='', timer;
  let query='',type='',member='',currency='',city='',category='',page=1;
  const limit=10;
  function resetFilters(){query=type=member=currency=city=category='';page=1;}
  $('.brand').innerHTML=logo+'<strong>途分</strong><span>Tripfold</span>';
  $('#options').innerHTML=icon('more',21);
  function toast(msg){
    $('#toast').textContent=msg;
    $('#toast').classList.add('on');
    clearTimeout(timer);
    timer=setTimeout(()=>$('#toast').classList.remove('on'),2900);
  }
  function read(){
    try{stored=localStorage.getItem(key);}catch{volatile=true;return;}
    blocked=false;
    if(stored===null){state=B.initial();return;}
    try{state=B.load(stored);}catch(e){blocked=true;storageError=e instanceof SyntaxError?'无法解析账簿文件':e.message;}
  }
  function refresh(){
    dialog.close();
    resetFilters();
    read();
    section='home';
    render();
    toast('本机账簿已变化，已重新读取');
  }
  window.addEventListener('storage',e=>{if(!volatile && (e.key===key || e.key===null))refresh();});
  function persist(next){
    const str=B.serialize(next);
    if(!volatile){
      try{
        if(localStorage.getItem(key)!==stored){refresh();return false;}
        localStorage.setItem(key,str);
        stored=str;
      }catch{
        if(stored!==null)throw Error('本机保存失败，请先导出账簿并检查可用空间。本次未写入。');
        volatile=true;
      }
    }
    state=next;
    blocked=false;
    return true;
  }
  function commit(raw,msg){
    const next=B.append(state,raw);
    if(!persist(next))return;
    dialog.close();
    if(section==='book')resetFilters();
    render();
    toast(msg+(volatile?' · 仅本页有效':''));
  }
  function render(){
    $('nav').innerHTML=sections.map(([id,label])=>
      `<button data-act="nav" data-id="${id}" ${id===section?'aria-current="page"':''} ${blocked?'disabled':''}>${icon(id)}${label}</button>`).join('');
    $('#storage').innerHTML='<i></i>'+(blocked?'待恢复':volatile?'仅本页有效':stored?'已保存到本机':'离线模拟');
    $('#storage').classList.toggle('warn',blocked||volatile);
    if(blocked){
      main.innerHTML=`<article class="card info-block"><h1>账簿校验未通过</h1><p>${esc(storageError)}。已暂停写入，原数据仍保留。可先下载原始数据备查。</p><div class="row">${action('exportRaw','下载原始数据')}${action('reset','重置示例','danger')}</div></article>`;
      return;
    }
    const warning=volatile?'<p class="alert">本机存储不可用。当前修改仅本页有效，请在关闭前导出复核单。</p>':'';
    main.innerHTML=warning+(section==='home'?home():section==='book'?ledger():settlement());
    if(section==='book')results();
  }
  const activeBills=()=>state.events.filter(r=>r.kind==='bill'&&!state.voids.has(r.id)).reverse();
  const metric=(title,c,extra='')=>`<div class="metric"><div>${title}${extra}</div><strong class="${c>=100000000?'small-num':''}"><small>¥</small>${money(c).slice(1)}</strong></div>`;
  function home(){
    const recent=activeBills().slice(0,6);
    return `<section class="hero card">
      <div class="land">${panorama()}
        <div class="trip">
          <div class="route">${icon('pin',16)}${cities.join('<i></i>')}</div>
          <h1>${seed.title}</h1>
          <div class="meta">${icon('calendar',17)}2026.04.12 – 04.18 <b></b><span class="stack">${people.map((_,i)=>avatar(i,27)).join('')}</span>4 人同行</div>
        </div>
      </div>
      <div class="summary">
        ${metric('行程总支出',state.total,'<em>CNY</em>')}
        ${metric('人均支出',Math.floor((state.total+2)/4),`<button aria-label="人均算法" data-act="average">${icon('info',15)}</button>`)}
        ${metric('待结清金额',state.due)}
        ${add()}
      </div>
    </section>
    <div class="grid">
      <section class="card recent"><div class="caption"><h2>最近支出</h2>${action('all','全部明细 '+icon('arrow',17),'link')}</div>
      ${recent.length?billHead()+recent.map(billRow).join(''):empty('还没有有效支出',add())}</section>
      <aside>${balance(true)}${rateCard()}</aside>
    </div>`;
  }
  const billHead=()=>'<div class="cols labels"><span>支出项目</span><span>付款人</span><span>分摊</span><span>折合金额 (CNY)</span><i></i></div>';
  const badge=(k)=>`<span class="badge ${k}">${icon(k,21)}</span>`;
  function billRow(r){
    const undone=state.voids.has(r.id);
    return `<button class="bill cols ${undone?'cancelled':''}" data-act="detail" data-id="${r.id}">
      <span class="item">${badge(r.category)}<span class="pair"><strong>${esc(r.label)}</strong><small>${undone?'已冲正 · ':''}${r.date.slice(5).replace('-','.')} · ${r.city}<span class="mobile"> · ${name(r.payer)}付</span></small></span></span>
      ${who(r.payer)}<span class="parts">${icon('group',16)}${r.weights.filter(Boolean).length} 人</span>
      <span class="pair amount"><strong>${money(r.cents)}</strong><small>${origin(r)}</small></span>${icon('next',16)}</button>`;
  }
  function balance(cta){
    const max=Math.max(1,...state.net.map(Math.abs));
    return `<section class="balance card">
      <svg class="lines" aria-hidden="true" viewBox="0 0 360 260" fill="none" stroke="#96dac7" stroke-width=".65">${Array.from({length:18},(_,i)=>`<path d="M${160+i*7} -10C${160+i*8} 110 ${350+i*5} 26 390 ${175-i*6}"/>`).join('')}</svg>
      <div class="caption"><h2>成员余额<button aria-label="余额说明" data-act="explain">${icon('info',16)}</button></h2><div class="legend"><span>应收</span><span>应付</span></div></div>
      <div class="members">${people.map((p,i)=>{
        const c=state.net[i];
        return `<div class="member ${c>0?'pos':c<0?'neg':'flat'}">${who(p.id,32)}<span class="bar"><i style="width:${(50*Math.abs(c)/max).toFixed(4)}%"></i></span><strong>${signed(c)}</strong></div>`;
      }).join('')}</div>
      ${cta?action('settle',state.due?'查看结算方案 <em>'+state.plan.length+' 笔</em>'+icon('arrow'):'已全部结清 · 去复核 '+icon('arrow'),'settle'):''}
    </section>`;
  }
  function rateCard(){
    return `<section class="card rates"><div class="caption"><h2>记账汇率</h2>${action('rates',icon('edit',15)+' 调整','link')}</div>
      ${['JPY','USD','EUR'].map(c=>`<div class="fx"><span>${c} <small>${currencies[c].name}</small></span><span>${rateText(state.rates[c])} CNY</span></div>`).join('')}
      <p>每 1 单位外币 · 逐笔锁定 · 模拟值</p></section>`;
  }
  function empty(title,button){return `<div class="empty">${icon('book',32)}<p>${title}</p>${button}</div>`;}
  function innerHead(title,desc,button){
    return `<div class="inner-head"><div><h1>${title}</h1><p>${seed.title} &nbsp; / &nbsp; ${desc}</p></div>${button}</div>`;
  }
  function ledger(){
    const filter=(id,title,choices,value)=>`<select id="${id}" aria-label="${title}">${opts([['',title],...choices],value)}</select>`;
    return innerHead('账单明细','按登记顺序倒序',add())+
      `<section class="card history">
        <div class="filters">
          <label class="search">${icon('search')}<input id="query" aria-label="搜索明细" placeholder="项目、原因或编号" maxlength="64" value="${esc(query)}"></label>
          ${filter('type','全部类型',[['active','有效支出'],['bill','所有支出'],['pay','转账'],['void','冲正'],['rate','汇率']],type)}
          ${filter('member','全部成员',people.map(p=>[p.id,p.name]),member)}
          ${filter('currency','全部币种',Object.keys(currencies).map(c=>[c,c]),currency)}
          ${filter('city','全部城市',cities.map(c=>[c,c]),city)}
          ${filter('category','全部分类',entries(categories),category)}
          ${action('clear','重置','link')}
        </div>
        <div id="results" aria-live="polite"></div>
      </section>`;
  }
  function underlying(r){return r.kind==='void'?state.events[r.target-1]:r;}
  const payTitle=r=>name(r.from)+' → '+name(r.to);
  function otherRow(r){
    const b=underlying(r);
    const rate=r.kind==='rate',undo=r.kind==='void';
    const k=rate?'rates':undo?'undo':'swap';
    const label=rate?r.currency+' 汇率调整':(undo?'冲正 '+code(r.target)+' · ':'')+(b.kind==='bill'?esc(b.label):payTitle(b));
    return `<button class="bill misc ${state.voids.has(r.id)?'cancelled':''}" data-act="detail" data-id="${r.id}">
      <span class="item">${badge(k)}<span class="pair"><strong>${label}</strong><small>${code(r.id)} · ${undo?esc(r.reason):rate?'后续记账生效':state.voids.has(r.id)?'转账已冲正':'模拟转账'}</small></span></span>
      <span class="pair amount"><strong>${rate?rateText(r.rate):(undo?'−':'')+money(b.cents)}</strong><small>${rate?'原 '+rateText(r.previous):b.kind==='bill'?'冲回支出':'不计支出'}</small></span>${icon('next',16)}</button>`;
  }
  function results(){
    const filtered=[...state.events].reverse().filter(r=>{
      const b=underlying(r);
      if(type==='active'?(r.kind!=='bill'||state.voids.has(r.id)):(type&&r.kind!==type))return false;
      if(member&&!(b.payer===member||b.weights?.[idx(member)]>0||b.from===member||b.to===member))return false;
      if(currency&&(b.currency||'CNY')!==currency||city&&b.city!==city||category&&b.category!==category)return false;
      const tokens=[code(r.id),b.label||'',r.reason||'',b.kind==='pay'?payTitle(b):'',b.currency||'',r.target?code(r.target):''];
      return tokens.join(' ').toLowerCase().includes(query.trim().toLowerCase());
    });
    const sum=B.sum(filtered.filter(r=>r.kind==='bill'&&!state.voids.has(r.id)).map(b=>b.cents));
    const pages=Math.max(1,Math.ceil(filtered.length/limit));
    page=Math.min(pages,Math.max(1,page));
    $('#results').innerHTML=`<div class="found">共 ${filtered.length} 条<span>有效支出合计 <strong>${money(sum)}</strong></span></div>`+
      (filtered.length?'<div class="cols labels"><span>项目 / 事件</span><span>付款人</span><span>分摊</span><span>金额或汇率</span><i></i></div>'+filtered.slice((page-1)*limit,page*limit).map(r=>r.kind==='bill'?billRow(r):otherRow(r)).join('')+
      `<div class="pages"><button data-act="prev" aria-label="上一页" ${page<=1?'disabled':''}>${icon('back')}</button>${page} / ${pages}<button data-act="next" aria-label="下一页" ${page>=pages?'disabled':''}>${icon('next')}</button></div>`:empty('没有匹配的记录',action('clear','清空筛选')));
  }
  function settlement(){
    const pays=state.events.filter(r=>r.kind==='pay'||r.kind==='void'&&underlying(r).kind==='pay').reverse();
    return innerHead('结算中心','模拟登记，无真实转账',action('audit',icon('audit')+'复核账簿','primary'))+
    `<div class="grid settlement"><div>
      <section class="card plan"><div class="caption"><h2>转账方案 <em>${state.plan.length} 笔</em></h2><strong>待结清 ${money(state.due)}</strong></div>
      ${state.plan.length?state.plan.map((leg,i)=>`<div class="leg"><div>${who(leg.from,31)} ${icon('arrow')} ${who(leg.to,31)}</div><strong>${money(leg.cents)}</strong>${action('pay','登记转账','light',i)}</div>`).join(''):'<div class="empty">'+icon('shield',38)+'<h2>全部结清</h2><p>每位成员净额都为零，可以导出复核单。</p>'+action('export','下载复核单')+'</div>'}
      <p class="note">按人民币分计算最少转账笔数。可部分登记，每次变动后重新计算。</p></section>
      <section class="card log"><div class="caption"><h2>转账记录</h2>${action('transfers','查看全部 '+icon('arrow',15),'link')}</div>
        ${pays.length?pays.slice(0,5).map(otherRow).join(''):'<p class="note">暂无模拟转账。登记后可在这里查看或冲正。</p>'}
      </section></div>
      <aside>${balance(false)}<section class="card checks"><h2>守恒复核</h2><p>垫付合计 = 分摊合计</p><strong>${money(state.total)}</strong><p>转出合计 = 转入合计</p><strong>${money(B.sum(state.sent))}</strong><p>全员净额之和 &nbsp; ¥0.00</p>${action('audit','查看逐人明细 '+icon('arrow',16),'link')}</section></aside></div>`;
  }
  let formAction=null, live=null, returnAction=null;
  function modal(title,body,submit='',callback=null,back=null,wide=false){
    formAction=callback;live=null;returnAction=back;
    dialog.className=wide?'wide':'';
    dialog.innerHTML=`<form novalidate>
      <div class="dialog-top"><h2 id="dialog-title">${title}</h2><button type="button" data-act="close" class="square" aria-label="关闭">${icon('close',21)}</button></div>
      <div class="body">${body}<p id="error" role="alert"></p></div>
      ${submit?`<div class="actions">${action('cancel',back?'返回':'取消','light')}<button class="primary" type="submit">${submit}</button></div>`:''}
    </form>`;
    if(!dialog.open)dialog.showModal();
    $('.body').scrollTop=0;
    const first=dialog.querySelector('input:not([type="checkbox"]):not([type="hidden"])');
    (first||dialog.querySelector('button')).focus({preventScroll:true});
  }
  function field(label,control){return `<label class="field"><span>${label}</span>${control}</label>`;}
  const line=(label,value)=>`<div class="line"><span>${label}</span><b>${value}</b></div>`;
  const explain=(title,copy)=>modal(title,'<div class="copy">'+copy+'</div>');
  const amountField=(value='')=>`<input name="amount" autocomplete="off" inputmode="decimal" placeholder="0" maxlength="18" value="${value}">`;
  function addBill(){
    modal('记一笔',`
      ${field('支出名称','<input name="label" placeholder="如：京都车站便当" maxlength="32" autocomplete="off">')}
      <div class="two money-row">${field('原币金额',amountField())}${field('币种','<select name="currency">'+opts(Object.keys(currencies).map(c=>[c,c+' · '+currencies[c].name]),'JPY')+'</select>')}</div>
      <div id="conversion"></div>
      <div class="two">${field('日期','<select name="date">'+opts(Array.from({length:7},(_,i)=>['2026-04-'+(12+i),'04 月 '+(12+i)+' 日']),seed.to)+'</select>')}${field('地点','<select name="city">'+opts(cities.map(x=>[x,x]),cities.at(-1))+'</select>')}</div>
      <div class="two">${field('分类','<select name="category">'+opts(entries(categories))+'</select>')}${field('付款人','<select name="payer">'+opts(people.map(p=>[p.id,p.name]))+'</select>')}</div>
      <div class="split-head"><strong>分摊人</strong><div class="toggle"><button type="button" data-act="equal" aria-pressed="true">均分</button><button type="button" data-act="weighted" aria-pressed="false">按份数</button></div></div>
      <div class="shares">${people.map((p,i)=>`<div><label><input type="checkbox" name="person${i}" checked>${who(p.id,25)}</label><input hidden aria-label="${p.name}份数" name="w${i}" inputmode="numeric" value="1" maxlength="2"><span id="share${i}">—</span></div>`).join('')}</div>
      <small id="remainder" class="note"></small>`,'确认记账',()=>commit(draft(),'已登记支出'));
    const fields=dialog.querySelector('form').elements;
    function draft(){
      const obj=Object.fromEntries(new FormData(dialog.querySelector('form')));
      const weighted=dialog.querySelector('[data-act="weighted"]').ariaPressed==='true';
      const weights=people.map((_,i)=>{
        if(!fields['person'+i].checked)return 0;
        if(!weighted)return 1;
        const w=fields['w'+i].value;
        if(!/^[1-9]\d?$/.test(w))throw Error('已勾选成员的份数须为 1 到 99 的整数');
        return Number(w);
      });
      return {kind:'bill',...obj,weights};
    }
    live=()=>{
      const currency=fields.currency.value, rate=state.rates[currency];
      const weighted=dialog.querySelector('[data-act="weighted"]').ariaPressed==='true';
      const fx='1 '+currency+' = '+rateText(rate)+' CNY';
      $('#conversion').textContent=fx;
      people.forEach((_,i)=>{
        const w=fields['w'+i];w.hidden=!weighted;w.disabled=!fields['person'+i].checked;
        $('#share'+i).textContent='—';
      });
      try{
        const d=draft();
        const q=B.quote(state,{...d,label:'预览'});
        $('#conversion').innerHTML=fx+' <strong>折合 '+money(q.cents)+'</strong>';
        q.shares.forEach((v,i)=>$('#share'+i).innerHTML=d.weights[i]?(q.extras.includes(i)?'<em>尾差 +1 分</em> ':'')+money(v):'不参与');
        $('#remainder').textContent='先折算再分摊，余数相同按名单顺序分配尾差。';
      }catch(e){$('#remainder').textContent=fields.amount.value?e.message:(currency==='JPY'?'日元只接受整数':'最多输入两位小数')+'，输入金额后可预览分摊。';}
    };
    live();
  }
  function detail(id){
    const r=state.events[id-1],v=state.voids.get(id);
    const isBill=r.kind==='bill';
    const bottom=v?`<div class="notice">已冲正 · ${esc(state.events[v-1].reason)} ${action('detail','查看 '+code(v),'link',v)}</div>`:
      ['bill','pay'].includes(r.kind)?action('void',icon('undo',16)+'冲正这笔'+(isBill?'支出':'转账'),'danger full',id):'';
    let content='';
    if(isBill){
      content=`<div class="headline">${badge(r.category)}<strong>${esc(r.label)}</strong><b>${money(r.cents)}</b></div>`+
        line('时间与地点',r.date+' · '+r.city+' · '+categories[r.category])+line('付款人',who(r.payer))+
        line('原币金额',origin(r))+line('冻结汇率','1 '+r.currency+' = '+rateText(r.rate)+' CNY')+
        line('折合金额',money(r.cents))+'<h3>分摊明细</h3>'+
        r.shares.map((v,i)=>line(who(people[i].id),r.weights[i]?r.weights[i]+' 份 &nbsp; '+(r.extras.includes(i)?'<em>尾差 +1 分</em> ':'')+money(v):'未参与')).join('')+
        '<p class="note">先向下取整到分，再按余数从大到小补分，同余按名单顺序。合计 '+money(B.sum(r.shares))+'。</p>';
    }else if(r.kind==='rate'){
      content=line('币种',r.currency)+line('原汇率',rateText(r.previous))+line('新汇率',rateText(r.rate))+'<p class="note">仅影响本次调整后登记的支出，包括补记。历史单据按原汇率冻结。</p>';
    }else if(r.kind==='pay'){
      content=line('转出',who(r.from))+line('转入',who(r.to))+line('模拟转账',money(r.cents))+'<p class="note">只调整成员余额，不改变行程总支出。未发起真实收付。</p>';
    }else{
      const b=underlying(r);
      content=line('原始记录',action('detail',code(r.target)+' '+icon('arrow',15),'link',r.target))+line('类型',b.kind==='bill'?'支出':'转账')+line('冲回金额',money(b.cents))+line('冲正原因',esc(r.reason))+'<p class="note">原记录仍可查询，原金额和相关分摊已从有效合计中扣回。</p>';
    }
    modal(({bill:'支出',rate:'汇率',pay:'转账',void:'冲正'})[r.kind]+'详情 '+code(id),content+bottom);
  }
  function voidEntry(id){
    const r=state.events[id-1];
    modal('冲正 '+code(id),line(r.kind==='bill'?esc(r.label):payTitle(r),money(r.cents))+
      '<p class="notice">将按原始快照撤销该笔影响，保留原记录并重新计算结算方案。已登记的其他记录不变。</p>'+
      field('冲正原因','<input name="reason" maxlength="64" placeholder="如：重复登记" autocomplete="off">'),'确认冲正',
      ({reason})=>commit({kind:'void',target:id,reason},'已冲正 '+code(id)),()=>detail(id));
  }
  function rates(){
    modal('调整记账汇率','<p class="notice">模拟值，非实时行情。调整只影响后续登记的账单，即使补记以前的日期，也按登记时的汇率锁定。</p>'+
      field('外币','<select name="currency">'+opts(['JPY','USD','EUR'].map(c=>[c,c+' · '+currencies[c].name]))+'</select>')+
      '<div id="before"></div>'+field('每 1 单位外币折合人民币','<input name="rate" inputmode="decimal" placeholder="最多 6 位小数" maxlength="10" autocomplete="off">')+
      '<p class="note">允许 0.000001 至 100。基准币种 CNY 固定为 1。</p>','保存新汇率',
      data=>commit({kind:'rate',...data},'新汇率已生效，历史单据未变'));
    const currency=dialog.querySelector('select');
    const update=()=>$('#before').innerHTML=line('当前汇率',rateText(state.rates[currency.value])+' CNY');
    currency.onchange=()=>{dialog.querySelector('input').value='';update();};
    update();
  }
  function pay(i){
    const leg=state.plan[i];
    modal('登记模拟转账',`<div class="pay-title">${who(leg.from,34)} ${icon('arrow',21)} ${who(leg.to,34)}</div>`+
      line('本笔可登记上限',money(leg.cents))+field('登记金额 (CNY)',amountField(decimal(leg.cents)))+
      '<p class="notice">支持部分登记。只在本账簿内冲抵应收应付，无真实资金流动。</p>','确认登记',
      ({amount})=>commit({kind:'pay',from:leg.from,to:leg.to,amount},'已登记模拟转账'));
  }
  function audit(){
    const a=B.audit(state);
    modal('逐人复核 · CNY',`<div class="notice">${a.closed?'已结清 · 四人净额均为零':'未结清 · 仍待登记 '+money(a.due)}。全部 ${state.events.length} 条事件已重新计算，金额与分摊快照一致。</div>
      <div class="audit">${people.map((p,i)=>`<div>${who(p.id)}${line('垫付',money(a.paid[i]))}${line('分摊',money(a.owed[i]))}${line('转出',money(a.sent[i]))}${line('转入',money(a.received[i]))}${line('净额',signed(a.net[i]))}</div>`).join('')}</div>
      <p class="note">净额 = 垫付 − 分摊 + 转出 − 转入。净额之和 ¥0.00，正为应收，负为应付。</p>
      ${action('export',icon('download')+'下载复核单 (JSON)','primary full')}`, '',null,null,true);
  }
  function download(raw){
    const text=raw?stored:JSON.stringify({...JSON.parse(B.serialize(state)),audit:B.audit(state)},null,2);
    const url=URL.createObjectURL(new Blob([text],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download=raw?'tripfold-original.json':'tripfold-audit.json';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  }
  function options(){
    const menu=(k,title,ic)=>action(k,icon(ic)+title+icon('next',16),'menu-item');
    modal('账簿选项',(blocked?menu('exportRaw','下载原始数据','download'):menu('rates','调整记账汇率','rates')+
      menu('audit','逐人复核','audit')+menu('export','下载复核单','download'))+menu('reset','恢复初始示例','undo')+
      '<p class="note">离线模拟 · 数据保存在当前浏览器本机。请用一个标签页操作，切换浏览器或移动文件可能无法读取原记录。下载文件仅供复核。</p>');
  }
  function reset(){
    modal('恢复初始示例','<p class="notice">这将替换当前本机账簿的全部修改，恢复 15 笔模拟支出和 1 次汇率变更。此操作无法撤销。</p>'+
      field('输入“重置”确认','<input name="check" autocomplete="off" placeholder="重置">'),'确认恢复',data=>{
      if(data.check!=='重置')throw Error('请输入“重置”');
      if(!persist(B.initial()))return;
      dialog.close();resetFilters();go('home');toast('已恢复初始示例');
    },options);
  }
  function go(id){section=id;render();window.scrollTo(0,0);}
  const handlers={
    nav:go,all:()=>{resetFilters();go('book');},transfers:()=>{resetFilters();type='pay';go('book');},settle:()=>go('swap'),
    clear:()=>{resetFilters();render();},prev:()=>{page--;results();window.scrollTo(0,0);},next:()=>{page++;results();window.scrollTo(0,0);},
    detail:x=>detail(+x),void:x=>voidEntry(+x),pay:x=>pay(+x),add:addBill,rates,audit,options,reset,
    close:()=>dialog.close(),cancel:()=>returnAction?returnAction():dialog.close(),
    export:()=>download(false),exportRaw:()=>download(true),
    average:()=>explain('人均支出','有效支出总额除以 4，四舍五入到分，仅用于总览。每人实际负担以各笔分摊合计为准。'),
    explain:()=>explain('成员余额','净额 = 垫付 − 分摊 + 模拟转出 − 模拟转入。正数为应收，负数为应付。待结清金额是所有正净额之和。每次登记或冲正都会重新计算。'),
  };
  document.addEventListener('click',e=>{
    const btn=e.target.closest('[data-act]');
    if(!btn||btn.disabled)return;
    const {act,id}=btn.dataset;
    if(act==='equal'||act==='weighted'){
      dialog.querySelectorAll('.toggle button').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
      $('#error').textContent='';live();return;
    }
    if(Object.hasOwn(handlers,act))handlers[act](id);
  });
  main.addEventListener('input',e=>{
    if(!e.target.closest('.filters'))return;
    query=$('#query').value;type=$('#type').value;member=$('#member').value;
    currency=$('#currency').value;city=$('#city').value;category=$('#category').value;
    page=1;results();
  });
  dialog.addEventListener('input',()=>{$('#error').textContent='';if(live)live();});
  dialog.addEventListener('submit',e=>{
    e.preventDefault();
    if(!formAction)return;
    try{formAction(Object.fromEntries(new FormData(e.target)));}
    catch(err){$('#error').textContent=err.message;$('#error').scrollIntoView({block:'nearest'});}
  });
  read();render();
})();
