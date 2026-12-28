// 月底結帳統計表（仿 十甲發報表 樞紐表：A4 直式，單一表格連續列印，表頭在新頁重複，列不拆半，最後一列總計）
(function(G){
const COLS=[['租金',o=>o.rent.mon],['清潔費',o=>o.rent.clean],['停車',o=>o.rent.park],['冰庫',o=>o.rent.ice],['臨租',o=>o.rent.day],['電費',o=>o.elec],['水費',o=>o.water],['本月應收',o=>o.due],['本月已收',o=>o.paid],['本月餘款',o=>o.bal]];
const e=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const n=v=>Math.round(+v||0).toLocaleString('en-US');
function rows(D,y,m){const R=MarketCalc.compute(D,y,m).filter(o=>o.ar);// 與報表相同：只列本月應收≠0（含臨時攤）
  R.sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
  const T=COLS.map(c=>R.reduce((s,o)=>s+(+c[1](o)||0),0));return {R,T};}
function html(D,y,m){const {R,T}=rows(D,y,m);const H=`<tr><th>編號</th><th>負責人</th>${COLS.map(c=>`<th>${c[0]}</th>`).join('')}</tr>`;
  const tr=o=>`<tr><td class="id">${e(o.id)}</td><td>${e(o.name)}</td>${COLS.map(c=>`<td>${n(c[1](o))}</td>`).join('')}</tr>`;
  const tot=`<tr class="tot"><td>總計</td><td></td>${T.map(v=>`<td>${n(v)}</td>`).join('')}</tr>`;
  // 單一表格連續排版：不要每 N 列強制換頁（A4 實際列數不足時會留下大片空白）
  const body=`<div class="cl-pg"><div class="report-heading"><span>十甲發市場・月底結帳</span><h2>結帳統計表</h2><p>民國 ${y} 年 ${m} 月｜共 ${R.length} 攤｜金額單位：元</p></div><div class="report-summary"><div>本月應收<b>${n(T[7])}</b></div><div>本月已收<b>${n(T[8])}</b></div><div class="balance">本月餘款<b>${n(T[9])}</b></div></div><p class="report-note">列示本月應收不為 0 的攤位（含臨時攤）。</p><table class="cl-t"><thead>${H}</thead><tbody>${R.length?R.map(tr).join(''):'<tr><td colspan="12" class="report-empty">本月沒有應收資料</td></tr>'}${tot}</tbody></table></div>`;
  return {body,T,count:R.length};}
const CSS=`.cl-pg{background:#fff;color:#000;font:9px "Microsoft JhengHei","PMingLiU",sans-serif;width:190mm;margin:0 auto 10px}
.cl-ttl{width:40mm;margin:0 auto 2mm;text-align:center;font-size:13px;border:1px solid #888;background:#fff2cc}
.cl-flt span{display:inline-block;width:22mm;background:#fff2cc;margin:0 2mm 3mm 0;padding:1px 3px}
.cl-t{border-collapse:collapse;width:100%}.cl-t th{font-weight:bold;border-bottom:1px solid #9bb7d4;background:#dde9f6;text-align:right;padding:0 3px;white-space:nowrap}
.cl-t th:nth-child(-n+2),.cl-t td:nth-child(-n+2){text-align:left}.cl-t td{text-align:right;padding:0 3px;line-height:1.25;white-space:nowrap}
.cl-t td.id{font-weight:bold;background:#dde9f6}.cl-t tr.tot td{font-weight:bold;border-top:1px solid #9bb7d4;background:#dde9f6}
@media print{@page{size:A4 portrait;margin:10mm}body *{visibility:hidden}#clprint,#clprint *{visibility:visible}#clprint{position:absolute;left:0;top:0}body[data-pr=jl] #clprint,body[data-pr=jl] #clprint *,body[data-pr=bl] #clprint,body[data-pr=bl] #clprint *,body[data-pr=ar] #clprint,body[data-pr=ar] #clprint *{display:none}.cl-pg{margin:0;page-break-after:auto;break-after:auto}.cl-t thead{display:table-header-group}.cl-t tr{page-break-inside:avoid;break-inside:avoid}}`;
const THEME=`
.close-controls{position:sticky;top:0;z-index:4;margin-bottom:18px;background:#fffdf8}
.close-toolbar{display:flex;align-items:center;flex-wrap:wrap;gap:12px}.close-toolbar h2{font-size:22px;margin:0 auto 0 0}.close-toolbar label{display:flex;align-items:center;gap:6px;font-weight:600}.close-toolbar select{width:auto}
.close-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:16px}.close-tabs button{background:#eef2ed;color:#344b32;border:1px solid #d9e2d5;font-weight:700;font-size:16px}.close-tabs button[aria-selected=true]{background:#375638;color:white;border-color:#375638;box-shadow:0 3px 8px #37563825}
.close-tabs button:focus-visible{outline:3px solid #bf9138;outline-offset:2px}.close-filters{display:flex;flex-wrap:wrap;gap:12px;margin-top:16px;padding-top:14px;border-top:1px solid #e0e5dd}.close-filters label{display:flex;align-items:center;gap:8px}.close-filters select{width:auto;max-width:100%}
.close-report{overflow-x:auto;background:white;border:1px solid #dce3dc;border-radius:14px;padding:24px;margin-bottom:20px}
.cl-pg,.jl-pg,.bl-pg,.ar-pg{font-family:"Microsoft JhengHei",sans-serif;color:#23352c;background:white;width:100%;min-width:720px;margin:0;font-size:15px}
.cl-pg,.ar-pg{min-width:1180px}.report-heading{border-bottom:3px solid #375638;padding:0 0 16px;margin-bottom:18px}.report-heading>span{font-size:15px;letter-spacing:.08em;color:#52684e;font-weight:700}.report-heading h2{font-size:30px;line-height:1.35;text-align:left;margin:6px 0;color:#23352c}.report-heading p{font-size:16px;color:#536256;margin:4px 0 0}.report-note{font-size:13px;color:#59695d;margin:10px 0 16px}
.report-summary{display:flex;flex-wrap:wrap;gap:12px;margin-bottom:18px}.report-summary>div{flex:1;min-width:150px;border:1px solid #dbe4da;background:#f3f6f1;border-radius:10px;padding:14px 18px;font-size:15px;font-weight:600}.report-summary b{display:block;font-size:28px;line-height:1.5;font-variant-numeric:tabular-nums;color:#2e5435}.report-summary .balance{background:#fff6e7;border-color:#ead5b1}.report-summary .balance b{color:#94521c}
.jl-park{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;padding:16px;margin:16px 0 20px;border:1px solid #d2dfcd;border-radius:12px;background:#f0f5ed;break-inside:avoid}.jl-park .jl-pi{display:flex;flex-direction:column;gap:6px;min-width:0;padding:12px 16px;background:white;border:1px solid #d2dfcd;border-radius:8px}.jl-park span{font-size:20px;color:#385334;white-space:normal}.jl-park b{font-size:36px;line-height:1.3;color:#213d26;letter-spacing:0;font-variant-numeric:tabular-nums}.jl-park small{font-size:14px;font-weight:500;margin-left:6px;color:#59695d}
.cl-t,.jl-t,.bl-t,.ar-t{font-size:15px;border-collapse:separate;border-spacing:0;width:100%;font-variant-numeric:tabular-nums}.cl-t th,.jl-t th,.bl-t th,.ar-t th{position:static;padding:12px 9px;background:#e7eee4;color:#344c34;border-top:1px solid #cbd8c6;border-bottom:2px solid #9fb398;line-height:1.5;white-space:normal;vertical-align:middle}.cl-t td,.jl-t td,.bl-t td,.ar-t td{padding:11px 9px;line-height:1.55;border-bottom:1px solid #e0e6de;vertical-align:middle;white-space:nowrap}.cl-t tbody tr:nth-child(even):not(.tot) td,.jl-t tbody tr:nth-child(even):not(.sub):not(.tot) td,.bl-t tbody tr:nth-child(even):not(.sub):not(.tot) td,.ar-t tbody tr:nth-child(even):not(.tot) td{background:#f7f9f5}
.cl-t td:nth-child(-n+2),.ar-t td:nth-child(-n+2),.bl-t td:nth-child(3),.bl-t td:nth-child(4){font-size:17px;font-weight:700;color:#233d2a}.cl-t td.id{background:transparent}.cl-t td:nth-last-child(-n+3),.ar-t td:nth-last-child(2){font-weight:700}.cl-t td:last-child,.ar-t td:nth-last-child(2){color:#94521c}.jl-t td:nth-child(4){font-size:16px;font-weight:600;white-space:normal;min-width:220px}.jl-t td:last-child,.bl-t td:last-child{font-size:17px;font-weight:700}.bl-t td:nth-child(6){white-space:normal;overflow-wrap:anywhere}
.cl-t tr.tot td,.jl-t tr.tot td,.bl-t tr.tot td,.ar-t tr.tot td{font-size:16px;font-weight:800;background:#e4eddf;color:#233d2a;border-top:2px solid #7e9c73;padding-top:14px;padding-bottom:14px}.jl-t tr.sub td,.bl-t tr.sub td{background:#edf2e9;font-weight:700;border-top:1px solid #c9d6c2}.report-empty{text-align:center!important;padding:32px!important;color:#667360!important;font-weight:400!important}
@media(max-width:700px){.close-controls{position:static;padding:14px}.close-toolbar h2{width:100%;font-size:20px}.close-tabs{grid-template-columns:repeat(2,minmax(0,1fr))}.close-tabs button{font-size:15px;padding:12px 8px}.close-report{padding:16px}.close-controls .jl-park{grid-template-columns:1fr;gap:8px;padding:10px}.close-controls .jl-pi{flex-direction:row;align-items:baseline;justify-content:space-between;flex-wrap:wrap;padding:10px 12px}.close-controls .jl-park span{font-size:18px}.close-controls .jl-park b{font-size:32px}.close-filters label{flex-wrap:wrap}}
.park-fold{margin:14px 0 0}.park-fold>summary{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;cursor:pointer;list-style:none;padding:8px 12px;border:1px solid #d2dfcd;border-radius:10px;background:#f0f5ed}.park-fold>summary::-webkit-details-marker{display:none}.park-fold>summary::marker{content:""}.park-fold>summary:focus-visible{outline:3px solid #bf9138;outline-offset:2px}.park-fold-ttl{font-size:15px;font-weight:700;color:#385334}.park-fold-btn{display:inline-block;padding:6px 14px;border-radius:8px;background:#375638;color:#fff;font-size:15px;font-weight:700;white-space:nowrap}.park-fold[open] .pf-closed,.park-fold:not([open]) .pf-open{display:none}.park-fold .jl-park{margin-top:8px}
@media print{.close-controls{display:none}.close-report{border:0;border-radius:0;padding:0;overflow:visible}.cl-pg,.jl-pg,.bl-pg,.ar-pg{width:190mm;min-width:0;margin:0;color:#000}.report-heading{padding-bottom:3mm;margin-bottom:4mm;break-after:avoid}.report-heading>span{font-size:10px}.report-heading h2{font-size:22px}.report-heading p{font-size:11px}.report-note{font-size:9px;margin:2mm 0}.report-summary{gap:2mm;margin-bottom:4mm;break-inside:avoid}.report-summary>div{min-width:0;padding:2mm 3mm;font-size:11px}.report-summary b{font-size:20px}.cl-t,.ar-t{font-size:8px;table-layout:fixed}.jl-t,.bl-t{font-size:10px}.cl-t th:nth-child(-n+2),.ar-t th:nth-child(-n+2){width:12%}.cl-t th,.jl-t th,.bl-t th,.ar-t th{padding:2mm 1mm;position:static}.cl-t td,.jl-t td,.bl-t td,.ar-t td{padding:1.5mm 1mm;white-space:normal;overflow-wrap:anywhere}.cl-t td:nth-child(-n+2),.ar-t td:nth-child(-n+2),.bl-t td:nth-child(3),.bl-t td:nth-child(4){font-size:10px}.cl-t tr.tot td,.ar-t tr.tot td{font-size:9px;padding:2mm 1mm}.jl-t tr.tot td,.bl-t tr.tot td{font-size:11px;padding:2mm 1mm}.jl-t td:nth-child(4){font-size:11px;min-width:0}.jl-t td:last-child,.bl-t td:last-child{font-size:11px}.jl-park{display:grid;gap:2mm;padding:2mm;margin:3mm 0}.jl-park .jl-pi{padding:2mm;gap:1mm}.jl-park span{font-size:14px}.jl-park b{font-size:24px}.jl-park small{font-size:10px}.cl-t thead,.jl-t thead,.bl-t thead,.ar-t thead{display:table-header-group}.cl-t tr,.jl-t tr,.bl-t tr,.ar-t tr{break-inside:avoid;page-break-inside:avoid}}
`;
function render(o){const {D,el}=o;let y=o.Y,m=o.M,active='cl';
  const yrs=[...new Set(D.meters.map(r=>+r[1]).concat(D.rents.map(r=>Math.floor(r[0]/100))).concat([y]))].filter(x=>x>100).sort();
  let arA='',arS='id',parkOpen=true;// 停車本月已收那一列可收合，預設展開；切換報表或月份時保留收合狀態
  const reports=[['cl','結帳統計表'],['jl','流水帳報表'],['bl','票據報表'],['ar','未收款攤位']];
  const draw=()=>{const ua=active==='ar'?SJFUnpaid.html(D,y,m,{area:arA,sort:arS}):null;
   const report=active==='cl'?html(D,y,m):active==='jl'?SJFLedger.html(D,y,m):active==='bl'?SJFBills.html(D,y,m):ua;
   el.innerHTML=`<style>${CSS}${SJFLedger.CSS}${SJFBills.CSS}${SJFUnpaid.CSS}${THEME}</style><div class="card noprint close-controls"><div class="close-toolbar"><h2>月底結帳報表</h2>
   <label for="cly">民國年 <select id="cly">${yrs.map(v=>`<option ${v==y?'selected':''}>${v}</option>`).join('')}</select></label><label for="clm">月份 <select id="clm">${Array.from({length:12},(_,i)=>`<option ${i+1==m?'selected':''}>${i+1}</option>`).join('')}</select></label><button id="close-print">🖨️ 列印目前報表</button></div>
   <div class="close-tabs" role="tablist" aria-label="月底報表">${reports.map(([id,title])=>`<button id="close-tab-${id}" role="tab" aria-selected="${id===active}" aria-controls="${id}print" tabindex="${id===active?0:-1}" data-report="${id}">${title}</button>`).join('')}</div>
   ${ua?`<div class="close-filters"><label for="ara">未收款區域 <select id="ara"><option value="">全部</option>${ua.areas.map(a=>`<option value="${e(a)}" ${a==arA?'selected':''}>${e(a)}</option>`).join('')}</select></label><label for="ars">排序 <select id="ars"><option value="id">攤位編號</option><option value="bal" ${arS=='bal'?'selected':''}>未收金額大→小</option><option value="od" ${arS=='od'?'selected':''}>連續未繳月數多→少</option></select></label></div>`:''}
   ${active==='jl'?'':`<details class="park-fold"${parkOpen?' open':''}><summary><span class="park-fold-ttl">民國 ${y} 年 ${m} 月・停車本月已收（元）</span><span class="park-fold-btn" aria-hidden="true"><span class="pf-open">▾ 收合</span><span class="pf-closed">▸ 展開停車本月已收</span></span></summary>${SJFLedger.parkBox(SJFLedger.parkPaid(D,y,m))}</details>`}</div>
   <div id="${active}print" class="close-report" role="tabpanel" aria-labelledby="close-tab-${active}" tabindex="0">${report.body}</div>`;
   el.querySelector('#cly').onchange=ev=>{y=+ev.target.value;draw();};el.querySelector('#clm').onchange=ev=>{m=+ev.target.value;draw();};
   el.querySelector('#close-print').onclick=()=>{document.body.dataset.pr=active;SJFPrint.printArea('#'+active+'print','A4 portrait');};
   const select=id=>{active=id;draw();el.querySelector('#close-tab-'+id).focus({preventScroll:true});el.scrollIntoView({block:'start'});};
   el.querySelectorAll('[data-report]').forEach(b=>{b.onclick=()=>select(b.dataset.report);b.onkeydown=ev=>{const i=reports.findIndex(r=>r[0]===active);let j;if(ev.key==='ArrowRight')j=(i+1)%4;else if(ev.key==='ArrowLeft')j=(i+3)%4;else if(ev.key==='Home')j=0;else if(ev.key==='End')j=3;else return;ev.preventDefault();select(reports[j][0]);};});
   const pf=el.querySelector('.park-fold');if(pf)pf.ontoggle=()=>{parkOpen=pf.open;};
   if(ua){el.querySelector('#ara').onchange=ev=>{arA=ev.target.value;draw();};el.querySelector('#ars').onchange=ev=>{arS=ev.target.value;draw();};}
  };
  draw();}
G.SJFClose={render,html,rows,CSS};
})(typeof window!=='undefined'?window:globalThis);
// 流水帳報表（仿樞紐表：年月篩選，依類別分組＋小計＋總計；類別順序依該類最小流水序號）
(function(G){
const e=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const f=v=>(v<0?'-':'')+Math.abs(Math.round(v)).toLocaleString('en-US');
function groups(D,y,m){const ym=(y+1911)+'年'+String(m).padStart(2,'0')+'月';const J=MarketCalc.journal(D).filter(j=>j.ym===ym);const g={};
  J.forEach(j=>(g[j.cat||'(空白)']=g[j.cat||'(空白)']||[]).push(j));const sq=j=>+j.seq||0;
  const C=Object.keys(g).map(k=>({cat:k,rows:g[k].sort((a,b)=>sq(a)-sq(b)),sum:g[k].reduce((a,j)=>a+j.signed,0)})).sort((a,b)=>sq(a.rows[0])-sq(b.rows[0]));
  return {ym,C,total:J.reduce((a,j)=>a+j.signed,0),n:J.length};}
// 當月 1停／2停／3停總已收：與結帳統計表相同，加總該帳單年月 MarketCalc.compute 的 paid（銷帳年月＝選定月、攤位編號 1停／2停／3停 開頭）
function parkPaid(D,y,m){const R=MarketCalc.compute(D,y,m);const sum=pre=>R.reduce((s,o)=>s+(String(o.id||'').indexOf(pre)===0?(+o.paid||0):0),0);
  return {p1:sum('1停'),p2:sum('2停'),p3:sum('3停')};}
const CSS=`.jl-pg{background:#fff;color:#000;font:10px "Microsoft JhengHei","PMingLiU",sans-serif;width:190mm;margin:0 auto}
.jl-h{display:flex;gap:6mm;margin-bottom:3mm}.jl-h span{background:#fff2cc;padding:1px 4px}.jl-h b{margin-left:20mm;font-size:13px}
.jl-park{display:flex;flex-wrap:wrap;gap:4mm;align-items:stretch;margin:3mm 0 4mm;padding:3mm 4mm;border:2px solid #1a365d;background:#fff3bf;
 -webkit-print-color-adjust:exact;print-color-adjust:exact;color-adjust:exact}
.jl-park .jl-pi{display:flex;align-items:baseline;gap:2.5mm;flex:1;min-width:42mm}
.jl-park span{background:transparent;padding:0;font-size:13px;font-weight:bold;color:#1a365d;white-space:nowrap}
.jl-park b{padding:0;font-size:18px;font-weight:bold;color:#000;letter-spacing:.02em}
.jl-t{border-collapse:collapse;width:100%}.jl-t th{background:#dde9f6;border-bottom:1px solid #9bb7d4;text-align:left;padding:1px 3px}
.jl-t td{padding:0 3px;line-height:1.3}.jl-t td:last-child,.jl-t th:last-child{text-align:right}.jl-t tr.sub td{font-weight:bold;background:#dde9f6}.jl-t tr.tot td{font-weight:bold;border-top:1px solid #9bb7d4;background:#dde9f6}
@media print{@page{size:A4 portrait;margin:10mm}body *{visibility:hidden}#jlprint,#jlprint *{visibility:visible}#jlprint{position:absolute;left:0;top:0}body[data-pr=cl] #jlprint,body[data-pr=cl] #jlprint *,body[data-pr=bl] #jlprint,body[data-pr=bl] #jlprint *,body[data-pr=ar] #jlprint,body[data-pr=ar] #jlprint *{display:none}thead{display:table-header-group}
.jl-park{display:flex;-webkit-print-color-adjust:exact;print-color-adjust:exact;color-adjust:exact}}`;
function parkBox(pk){return `<div class="jl-park" aria-label="停車本月已收金額"><div class="jl-pi"><span>1停本月已收</span><b>${f(pk.p1)}<small>元</small></b></div><div class="jl-pi"><span>2停本月已收</span><b>${f(pk.p2)}<small>元</small></b></div><div class="jl-pi"><span>3停本月已收</span><b>${f(pk.p3)}<small>元</small></b></div></div>`;}
function html(D,y,m){const g=groups(D,y,m),pk=parkPaid(D,y,m);const rows=g.C.map(c=>c.rows.map(j=>`<tr><td>${e(c.cat)}</td><td>${e(j.seq)}</td><td>${e(j.date)}</td><td>${e(j.item)}</td><td>${f(j.signed)}</td></tr>`).join('')+`<tr class="sub"><td colspan="4">${e(c.cat)} 合計</td><td>${f(c.sum)}</td></tr>`).join('');
  return {g,park:pk,parkBox:parkBox(pk),body:`<div class="jl-pg"><div class="report-heading"><span>十甲發市場・月底結帳</span><h2>流水帳報表</h2><p>民國 ${y} 年 ${m} 月（${g.ym}）｜共 ${g.n} 筆｜金額單位：元</p></div><div class="report-summary"><div>本月收支淨額<b>${f(g.total)}</b></div><div>收支類別<b>${g.C.length} 類</b></div></div>${parkBox(pk)}<table class="jl-t"><thead><tr><th>類別</th><th>流水序號</th><th>日期</th><th>明細項目</th><th>金額</th></tr></thead><tbody>${rows||'<tr><td colspan="5" class="report-empty">本月沒有流水帳資料</td></tr>'}<tr class="tot"><td colspan="4">總計</td><td>${f(g.total)}</td></tr></tbody></table></div>`};}
G.SJFLedger={html,groups,parkPaid,parkBox,CSS};
})(typeof window!=='undefined'?window:globalThis);
// 票據報表（未到期票據）：付款方式含「票據」、銷帳年月 ≤ 選定月份、票據到期日 > 今天（本地曆日，不含今天到期、已過期仍不列）；依銷帳年月分組小計
(function(G){
const e=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function pd(s){const m=/^(\d{4})\/(\d{1,2})\/(\d{1,2})$/.exec(String(s||'').trim());if(!m)return null;const d=new Date(+m[1],m[2]-1,+m[3]);
  return d.getMonth()==m[2]-1&&d.getDate()==+m[3]?d:null;}// 格式錯或不存在的日期（如 2026/4/31、2026/815）不列入
const ds=d=>d.getFullYear()+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+String(d.getDate()).padStart(2,'0');
function groups(D,y,m,today){today=today||new Date();const t0=new Date(today.getFullYear(),today.getMonth(),today.getDate());const lim=y*100+m,G={},bad=[];// 今天與到期日皆用本地年月日，不用 UTC
  D.pays.forEach(p=>{if(!/票據/.test(p.pay||'')||!p.bill)return;const k=(+p.y)*100+(+p.m);if(!(k<=lim))return;const d=pd(p.bdue);if(!d){if(p.bdue)bad.push(p);return;}if(d<=t0)return;
    (G[k]=G[k]||[]).push(Object.assign({},p,{due:d}));});
  const C=Object.keys(G).sort((a,b)=>a-b).map(k=>({y:Math.floor(k/100),m:k%100,rows:G[k],sum:G[k].reduce((a,p)=>a+(+p.amt||0),0)}));
  return {C,total:C.reduce((a,c)=>a+c.sum,0),today:t0,bad};}
const CSS=`.bl-pg{background:#fff;color:#000;font:10px "Microsoft JhengHei","PMingLiU",sans-serif;width:190mm;margin:0 auto}
.bl-h{display:flex;justify-content:flex-end;gap:6mm}.bl-h span{background:#fff2cc;padding:1px 4px}.bl-f{margin:2mm 0 4mm}.bl-f span{background:#fff2cc;padding:1px 4px;margin-right:6mm}
.bl-t{border-collapse:collapse;width:100%}.bl-t th{background:#dde9f6;border-bottom:1px solid #9bb7d4;text-align:left;padding:1px 3px}.bl-t td{padding:2px 3px}
.bl-t td:nth-child(-n+2),.bl-t td:last-child,.bl-t th:last-child{text-align:right}.bl-t tr.sub td{font-weight:bold;background:#dde9f6}.bl-t tr.tot td{font-weight:bold;border-top:1px solid #9bb7d4;background:#dde9f6}
@media print{@page{size:A4 portrait;margin:10mm}body *{visibility:hidden}#blprint,#blprint *{visibility:visible}#blprint{position:absolute;left:0;top:0}body[data-pr=cl] #blprint,body[data-pr=cl] #blprint *,body[data-pr=jl] #blprint,body[data-pr=jl] #blprint *,body[data-pr=ar] #blprint,body[data-pr=ar] #blprint *{display:none}thead{display:table-header-group}}`;
function html(D,y,m,today){const g=groups(D,y,m,today);const rows=g.C.map(c=>c.rows.map(p=>`<tr><td>${e(p.y)}</td><td>${e(p.m)}</td><td>${e(p.st)}</td><td>${e(p.nm)}</td><td>${ds(p.due)}</td><td>${e(p.bill)}</td><td>${Math.round(+p.amt||0).toLocaleString('en-US')}</td></tr>`).join('')+`<tr class="sub"><td colspan="6" style="text-align:left">${c.y} ${c.m} 合計</td><td>${Math.round(c.sum).toLocaleString('en-US')}</td></tr>`).join('');
  return {g,body:`<div class="bl-pg"><div class="report-heading"><span>十甲發市場・月底結帳</span><h2>票據報表（未到期）</h2><p>銷帳年月截至民國 ${y} 年 ${m} 月｜查詢日 ${ds(g.today)}｜金額單位：元</p></div><div class="report-summary"><div>未到期票據金額<b>${Math.round(g.total).toLocaleString('en-US')}</b></div><div>票據筆數<b>${g.C.reduce((s,c)=>s+c.rows.length,0)} 筆</b></div></div><p class="report-note">僅列到期日晚於查詢日的票據，不含今天到期及已過期票據。</p><table class="bl-t"><thead><tr><th>銷帳年</th><th>銷帳月</th><th>攤位編號</th><th>租客姓名</th><th>票據到期日</th><th>票據編號</th><th>金額</th></tr></thead><tbody>${rows||'<tr><td colspan="7" class="report-empty">目前沒有符合條件的未到期票據</td></tr>'}<tr class="tot"><td colspan="6" style="text-align:left">總計</td><td>${Math.round(g.total).toLocaleString('en-US')}</td></tr></tbody></table></div>`};}
G.SJFBills={html,groups,CSS};
})(typeof window!=='undefined'?window:globalThis);
// 每月未收款攤位：用 MarketCalc.compute 的 due/paid/bal（與結帳統計表相同），bal>0 才列；逾期月數＝往前連續有餘款的月數（最多 24 個月）
(function(G){
const e=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const n=v=>Math.round(+v||0).toLocaleString('en-US');
const area=id=>{const m=/^([^0-9-]*\d?停|[^0-9-]+)/.exec(String(id));return m?m[1].toUpperCase():'其他';};
const COLS=[['租金',o=>o.rent.mon],['日租/臨租',o=>o.rent.day],['清潔費',o=>o.rent.clean],['電費',o=>o.elec],['水費',o=>o.water],['冰庫',o=>o.rent.ice],['停車',o=>o.rent.park],['本月應收',o=>o.due],['本月已收',o=>o.paid],['未收餘款',o=>o.bal]];
function rows(D,y,m){const R=MarketCalc.compute(D,y,m).filter(o=>o.ar&&o.bal>0);const ids=new Set(R.map(o=>o.id));const od={};R.forEach(o=>od[o.id]=1);
  let alive=new Set(ids),yy=y,mm=m;for(let i=0;i<23&&alive.size;i++){mm--;if(!mm){mm=12;yy--;}const P={};MarketCalc.compute(D,yy,mm).forEach(o=>P[o.id]=o);
    alive.forEach(id=>{const o=P[id];if(o&&o.ar&&o.bal>0)od[id]++;else alive.delete(id);});}
  R.forEach(o=>{o.area=area(o.id);o.od=od[o.id];});return R;}
const CSS=`.ar-pg{background:#fff;color:#000;font:9.5px "Microsoft JhengHei","PMingLiU",sans-serif;width:190mm;margin:0 auto}.ar-pg h2{font-size:14px;text-align:center;margin:0 0 1mm}
.ar-pg .sub{text-align:center;margin-bottom:2mm}.ar-t{border-collapse:collapse;width:100%}.ar-t th{background:#dde9f6;border-bottom:1px solid #9bb7d4;padding:1px 2px;white-space:nowrap}
.ar-t td{padding:1px 2px;text-align:right;white-space:nowrap;border-bottom:1px solid #eee}.ar-t td:nth-child(-n+3){text-align:left}.ar-t tr.tot td{font-weight:bold;border-top:1px solid #9bb7d4;background:#dde9f6}
@media print{@page{size:A4 portrait;margin:10mm}body *{visibility:hidden}#arprint,#arprint *{visibility:visible}#arprint{position:absolute;left:0;top:0}body[data-pr=cl] #arprint,body[data-pr=cl] #arprint *,body[data-pr=jl] #arprint,body[data-pr=jl] #arprint *,body[data-pr=bl] #arprint,body[data-pr=bl] #arprint *{display:none}thead{display:table-header-group}}`;
function html(D,y,m,opt){opt=opt||{};let R=rows(D,y,m);const areas=[...new Set(R.map(o=>o.area))].sort();if(opt.area)R=R.filter(o=>o.area===opt.area);
  const s=opt.sort||'id';R.sort(s=='bal'?(a,b)=>b.bal-a.bal:s=='od'?(a,b)=>b.od-a.od||b.bal-a.bal:(a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
  const T=COLS.map(c=>R.reduce((a,o)=>a+(+c[1](o)||0),0));
  const body=`<div class="ar-pg"><div class="report-heading"><span>十甲發市場・月底結帳</span><h2>每月未收款攤位</h2><p>民國 ${y} 年 ${m} 月｜區域：${e(opt.area||'全部')}｜查詢日 ${new Date().toLocaleDateString('zh-TW')}｜金額單位：元</p></div><div class="report-summary"><div class="balance">未收餘款合計<b>${n(T[9])}</b></div><div>未收款攤位<b>${R.length} 攤</b></div><div>本月已收<b>${n(T[8])}</b></div></div>
   <table class="ar-t"><thead><tr><th>攤位編號</th><th>租客姓名</th><th>區域</th>${COLS.map(c=>`<th>${c[0]}</th>`).join('')}<th>連續未繳(月)</th></tr></thead><tbody>
   ${R.map(o=>`<tr><td>${e(o.id)}</td><td>${e(o.name)}</td><td>${e(o.area)}</td>${COLS.map(c=>`<td>${n(c[1](o))}</td>`).join('')}<td>${o.od>=24?'24+':o.od}</td></tr>`).join('')||'<tr><td colspan="14" class="report-empty">此月份／區域沒有未收款攤位</td></tr>'}
   <tr class="tot"><td colspan="3">合計</td>${T.map(v=>`<td>${n(v)}</td>`).join('')}<td></td></tr></tbody></table></div>`;
  return {body,R,T,areas};}
G.SJFUnpaid={html,rows,CSS};
})(typeof window!=='undefined'?window:globalThis);
