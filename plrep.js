// 損益表（原 Excel「損益」樞紐表樣式的美化版）
// 數字全部取自 MarketCalc.pnl：營業收入＝本月應收攤位的總租金、總清潔費、總停車、總冰庫、總臨租、總電費、總水費（應收制）；
// 營業支出／營業收入（其他）＝流水帳同月（依日期所屬年月）；總計＝三者相加。這裡只改版面，不改計算。
(function(G){
const e=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const N=v=>Math.round(+v||0);
const num=v=>{const n=N(v);return (n<0?'−':'')+Math.abs(n).toLocaleString('en-US');};
const money=v=>{const n=N(v);return (n<0?'−':'')+'$'+Math.abs(n).toLocaleString('en-US');};
const cls=v=>N(v)<0?'neg':'';
const fdate=d=>{d=String(d||'');return /^\d{8}$/.test(d)?d.slice(0,4)+'/'+d.slice(4,6)+'/'+d.slice(6,8):e(d);};
const INC=['總租金','總清潔費','總停車','總冰庫','總臨租','總電費','總水費'];

function build(D,y,m){const p=MarketCalc.pnl(D,y,m);
  const last=new Date(y+1911,m,0).getDate();
  const seq=(a,b)=>(+a.seq||0)-(+b.seq||0)||String(a.date).localeCompare(String(b.date));
  const exp=p.jr.filter(j=>j.pl==='營業支出').sort(seq);
  const oth=p.jr.filter(j=>j.pl==='營業收入').sort(seq);
  const rest=p.jr.filter(j=>j.pl!=='營業支出'&&j.pl!=='營業收入').sort(seq);
  return {y,m,p,inc:INC.map(k=>[k,p.inc[k]]),incTotal:p.inc.合計,exp,oth,rest,
    expTotal:p.exp,othTotal:p.oth,net:p.total,ym:p.ym,
    title:'民國'+y+'年'+m+'月1日至'+y+'年'+m+'月'+last+'日'};}

const CSS=`
.pl-wrap,.pl-sheet{--ink:#000;--mut:#1a1a1a;--line:#b8b1a2;--g:#2f4d2d;--g2:#e8f0e4;--neg:#9e0b0b;--band:#f1ecdf;
  color:var(--ink);font-family:"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif;font-variant-numeric:tabular-nums}
.pl-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px}
.pl-bar .muted{font-size:16px;color:#1a1a1a}
.pl-sheet{background:#fff;border:1px solid var(--line);border-radius:6px;max-width:190mm;margin:0 auto;padding:8mm 8mm 7mm;box-shadow:0 2px 10px #0000000d;font-weight:500}
.pl-hd{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;border-bottom:3px solid var(--g);padding-bottom:3mm;margin-bottom:5mm}
.pl-hd .org{font-size:18px;letter-spacing:.3em;color:var(--g);font-weight:700}
.pl-hd h2{margin:1mm 0 0;font-size:34px;letter-spacing:.4em;padding-left:.4em;font-weight:700;line-height:1.2;color:#000}
.pl-hd .rt{text-align:right;font-size:17px;color:#000;line-height:1.55;font-weight:500}
.pl-hd .rt b{display:block;color:#000;font-size:19px;font-weight:700}
.pl-sum{display:grid;grid-template-columns:1.05fr 1fr;gap:5mm;margin-bottom:5mm}
.pl-box{border:1.5px solid var(--line);border-radius:4px;overflow:hidden;display:flex;flex-direction:column}.pl-box table{flex:1}.pl-box tr.net td,.pl-box tr.tot td{vertical-align:middle}
.pl-box h3{margin:0;padding:2mm 3mm;background:var(--g);color:#fff;font-size:19px;font-weight:700;letter-spacing:.08em;display:flex;justify-content:space-between;align-items:baseline;gap:6px}
.pl-box h3 span{font-weight:700;letter-spacing:0;color:#fff;font-size:16px;white-space:nowrap}
.pl-box table{width:100%;border-collapse:collapse;font-size:18px;color:#000}
.pl-box td{padding:1.6mm 3mm;border-bottom:1px solid #d8d2c4;text-align:left;font-weight:600}
.pl-box td.a{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums;width:42%;font-weight:700}
.pl-box tr.tot td{border-top:2px solid var(--g);border-bottom:0;background:var(--g2);font-weight:700;padding-top:2mm;padding-bottom:2mm}
.pl-box tr.net td{background:var(--g);color:#fff;font-weight:700;font-size:21px;border:0;padding-top:2.4mm;padding-bottom:2.4mm}
.pl-box tr.net td.a.neg{color:#fff}
.pl-box td.neg{color:var(--neg);font-weight:700}
.pl-note{font-size:17px;color:#000;margin:0 0 5mm;line-height:1.55;font-weight:500}.pl-note div{display:block}
.pl-dt{width:100%;border-collapse:collapse;font-size:18px;color:#000}
.pl-dt caption{caption-side:top;text-align:left;font-weight:700;font-size:21px;padding:0 0 2mm;letter-spacing:.06em;color:#000}
.pl-dt caption small{font-weight:600;color:#1a1a1a;letter-spacing:0;margin-left:8px;font-size:16px}
.pl-dt th{background:var(--band);color:#000;font-weight:700;text-align:left;padding:1.8mm 1.6mm;border-top:2px solid var(--g);border-bottom:1.5px solid var(--g);white-space:nowrap}
.pl-dt td{padding:1.3mm 1.6mm;border-bottom:1px solid #cfc9bb;vertical-align:top;text-align:left;font-weight:600}
.pl-dt th.a,.pl-dt td.a{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
.pl-dt td.a{font-weight:700}
.pl-dt th.c,.pl-dt td.c{text-align:center;white-space:nowrap}
.pl-dt td.nw{white-space:nowrap}
.pl-dt td.neg{color:var(--neg);font-weight:700}
.pl-dt tbody tr:nth-child(even) td{background:#f8f6f0}
.pl-dt tr.grp td{background:var(--g2)!important;font-weight:700;color:#1f3a1d;border-top:1.5px solid var(--g);border-bottom:1.5px solid var(--g);padding-top:1.8mm;padding-bottom:1.8mm;letter-spacing:.04em}
.pl-dt tr.grp td.a{color:#000;letter-spacing:0}
.pl-dt tr.sub td{background:#fff!important;font-weight:700;border-top:1.5px solid var(--g);border-bottom:3px double var(--g);padding-top:1.8mm;padding-bottom:1.8mm;color:#000}
.pl-dt tr.sub td.neg{color:var(--neg)}
.pl-dt tr.end td{background:var(--g)!important;color:#fff;font-weight:700;font-size:18px;border:0;padding-top:2.2mm;padding-bottom:2.2mm}
.pl-dt tr.end td.neg{color:#fff}
.pl-dt tr{break-inside:avoid;page-break-inside:avoid}
.pl-dt thead{display:table-header-group}
.pl-ft{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:4mm;padding-top:2mm;border-top:1.5px solid var(--line);font-size:16px;color:#000;font-weight:600}
.pl-tabs{display:inline-flex;gap:6px;flex-wrap:wrap}
.pl-tab{background:#fff;color:#000;border:2px solid #2f4d2d;font-size:18px;font-weight:700;padding:8px 14px}
.pl-tab.on{background:#2f4d2d;color:#fff}
.pl-bar button{font-size:17px;font-weight:700}
.pl-old{margin-top:14px}
.pl-old summary{cursor:pointer;font-weight:700;font-size:17px}
.pl-scroll{overflow-x:auto}
@media screen and (max-width:800px){
  .pl-sheet{padding:14px 10px;border-radius:10px}
  .pl-hd{flex-direction:column;align-items:flex-start;gap:4px}
  .pl-hd h2{font-size:30px}
  .pl-hd .rt{text-align:left}
  .pl-sum{grid-template-columns:1fr;gap:10px}
  .pl-note{margin:-2px 0 12px}
  .pl-scroll{overflow-x:visible}
  .pl-dt,.pl-dt tbody,.pl-dt tr,.pl-dt td{display:block;width:auto}
  .pl-dt thead{display:none}
  .pl-dt caption{display:block}
  .pl-dt caption small{display:block;margin-left:0}
  .pl-dt tbody tr{display:flex;flex-wrap:wrap;align-items:baseline;column-gap:6px;row-gap:2px;padding:8px 4px;border-bottom:1px solid #cfc9bb}
  .pl-dt tbody tr:nth-child(even){background:#f8f6f0}
  .pl-dt td{padding:0;border:0;background:transparent!important;white-space:normal}
  .pl-dt td:nth-child(4){order:1;flex:1 1 55%;min-width:0;font-size:19px;line-height:1.4;word-break:break-word;font-weight:700;color:#000}
  .pl-dt td:nth-child(6){order:2;flex:0 0 auto;margin-left:auto;text-align:right;font-size:19px;white-space:nowrap;font-weight:700}
  .pl-dt td:nth-child(1){order:3}.pl-dt td:nth-child(2){order:4}.pl-dt td:nth-child(3){order:5}.pl-dt td:nth-child(5){order:6}
  .pl-dt td:nth-child(1),.pl-dt td:nth-child(2),.pl-dt td:nth-child(3),.pl-dt td:nth-child(5){font-size:17px;color:#000;white-space:normal;font-weight:600}
  .pl-dt td:nth-child(1)::after,.pl-dt td:nth-child(2)::after,.pl-dt td:nth-child(3)::after{content:' · ';color:#333}
  .pl-dt td:nth-child(2)::before{content:'#'}
  .pl-dt td:nth-child(5)::before{content:'經手人 '}
  .pl-dt tr.grp,.pl-dt tr.sub,.pl-dt tr.end{display:block;padding:8px 6px}
  .pl-dt tr.end td:first-child{font-size:17px;line-height:1.5}
  .pl-dt tr.grp td,.pl-dt tr.sub td,.pl-dt tr.end td{display:block;font-size:18px;color:inherit;white-space:normal}
  .pl-dt tr.grp td::after,.pl-dt tr.sub td::after,.pl-dt tr.end td::after{content:none}
  .pl-dt tr.sub td:last-child,.pl-dt tr.end td:last-child{text-align:right}
  .pl-dt tbody tr.end{background:var(--g)!important;border-radius:4px}
  .pl-dt tr.end td{color:#fff;background:transparent!important;white-space:normal}
  .pl-dt tr.end td.neg{color:#fff}
  .pl-dt tr.grp{background:var(--g2)}
  .pl-dt tr.grp td{color:#1f3a1d}
  .pl-dt tr.sub{border-top:1.5px solid var(--g);border-bottom:3px double var(--g)}
}
@media print{
  @page{size:A4 portrait;margin:10mm}
  .pl-wrap .pl-bar,.pl-wrap .pl-old{display:none!important}
  .pl-sheet{border:0;box-shadow:none;max-width:none;padding:0;margin:0;border-radius:0}
  .pl-hd .org{font-size:14pt}
  .pl-hd h2{font-size:26pt}
  .pl-hd .rt{font-size:12.5pt}
  .pl-hd .rt b{font-size:14pt}
  .pl-box h3{font-size:14pt}
  .pl-box h3 span{font-size:12pt}
  .pl-box table{font-size:13.5pt}
  .pl-box tr.net td{font-size:16pt}
  .pl-note{font-size:12.5pt}
  .pl-dt{font-size:13pt}
  .pl-dt caption{font-size:16pt}
  .pl-dt caption small{font-size:12pt}
  .pl-dt th,.pl-dt td{padding:1.2mm 1.4mm}
  .pl-dt tr.end td{font-size:12.5pt}
  .pl-ft{font-size:12pt}
  *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
}`;


function rows(list){return list.map(j=>`<tr><td class="nw">${e(j.pl)}</td><td class="c">${e(j.seq??'')}</td><td class="c">${fdate(j.date)}</td><td>${e(j.item)}</td><td class="nw">${j.who?e(j.who):'<span style="color:#1a1a1a">（空白）</span>'}</td><td class="a ${cls(j.signed)}">${num(j.signed)}</td></tr>`).join('');}
function group(list,name,total){const sum=list.reduce((a,j)=>a+N(j.signed),0);
  return `<tr class="grp"><td colspan="6">${name}（${list.length} 筆）</td></tr>${rows(list)}<tr class="sub"><td colspan="5">${name} 小計</td><td class="a ${cls(total)}">${num(total)}</td></tr>`;}

function html(D,y,m){const b=build(D,y,m);
  const incRows=b.inc.map(([k,v])=>`<tr><td>${e(k)}</td><td class="a ${cls(v)}">${num(v)}</td></tr>`).join('');
  const body=`<div class="pl-sheet" id="plsheet">
  <header class="pl-hd"><div><div class="org">十甲發市場</div><h2>損益表</h2></div>
    <div class="rt"><b>${e(b.title)}</b>帳務月份：民國${y}年${m}月　流水帳：${e(b.ym)}<br>金額單位：新臺幣元</div></header>
  <div class="pl-sum">
    <div class="pl-box"><h3>營業收入明細<span>應收制</span></h3><table><tbody>${incRows}<tr class="tot"><td>營業收入合計</td><td class="a ${cls(b.incTotal)}">${money(b.incTotal)}</td></tr></tbody></table></div>
    <div class="pl-box"><h3>損益彙總<span>民國${y}年${m}月</span></h3><table><tbody>
      <tr><td>營業收入</td><td class="a ${cls(b.incTotal)}">${money(b.incTotal)}</td></tr>
      <tr><td>營業支出</td><td class="a ${cls(b.expTotal)}">${money(b.expTotal)}</td></tr>
      <tr><td>營業收入（其他）</td><td class="a ${cls(b.othTotal)}">${money(b.othTotal)}</td></tr>
      <tr class="net"><td>總計</td><td class="a ${cls(b.net)}">${money(b.net)}</td></tr></tbody></table></div>
  </div>
  <div class="pl-note"><div>營業收入為本月應收攤位的各項應收合計（不是實收）；營業支出與營業收入（其他）取日帳流水帳 ${e(b.ym)}。</div><div>總計＝營業收入＋營業支出＋營業收入（其他）。</div></div>
  <div class="pl-scroll"><table class="pl-dt"><caption>流水帳明細<small>依損益項目分列，各組內依流水序號排列</small></caption>
    <thead><tr><th>損益項目</th><th class="c">流水序號</th><th class="c">日期</th><th>明細項目</th><th>經手人</th><th class="a">金額</th></tr></thead>
    <tbody>
    ${group(b.exp,'營業支出',b.expTotal)}
    ${group(b.oth,'營業收入（其他）',b.othTotal)}
    ${b.rest.length?group(b.rest,'其他流水帳項目',b.rest.reduce((a,j)=>a+N(j.signed),0)):''}
    <tr class="end"><td colspan="5">總計（營業收入 ${money(b.incTotal)} ＋ 營業支出 ${money(b.expTotal)} ＋ 營業收入（其他） ${money(b.othTotal)}）</td><td class="a ${cls(b.net)}">${money(b.net)}</td></tr>
    </tbody></table></div>
  <div class="pl-ft"><span>十甲發市場　損益表　${e(b.title)}</span><span>支出以負數（紅色）表示</span></div>
  </div>`;
  return {b,body};}

// 舊紙本格式（15日至次月14日）保留，收在下方可展開區塊，不影響原有列印
const OLD_CSS=`.pl-pg{background:#fff;color:#000;font:700 19px/1.35 "PMingLiU","MingLiU","Noto Serif TC","Noto Serif CJK TC",serif;width:180mm;max-width:100%;margin:0 auto;padding:4mm 0}
.pl-pg h2{text-align:center;font-size:30px;margin:0 0 2mm;font-weight:700;letter-spacing:.3em;padding-left:.3em;color:#000}
.pl-pg .per{text-align:center;margin:0 0 1mm;padding-bottom:1.5mm;border-bottom:2px solid #000;font-size:22px;font-weight:700;color:#000}
.pl-t{border-collapse:collapse;width:100%;color:#000;font-size:19px}
.pl-t td{padding:1.2mm 3mm;color:#000;font-weight:700}
.pl-t td.a{text-align:right;white-space:nowrap;width:42mm;font-variant-numeric:tabular-nums}
.pl-t tr.sec td{font-weight:700;padding-left:2mm;border:0;font-size:20px}
.pl-t tr.h td{font-weight:700;padding-left:10mm;border:1px solid #000;border-bottom:0}
.pl-t tr.l td{border:1px solid #000;text-align:center}
.pl-t tr.l td.a{text-align:right}
.pl-t tr.s td{border:1px solid #000;font-weight:700;padding-left:16mm}
.pl-t tr.s td.a{padding-left:3mm}
.pl-t tr.f td{border:0;font-weight:700;padding-left:10mm;font-size:21px}
.pl-t tr.f td.a{padding-left:3mm}
.pl-t tr.gap td{border:0;height:2mm;padding:0}
@media screen and (max-width:800px){.pl-pg{font-size:18px;padding:2mm 0}.pl-t{font-size:18px}.pl-pg h2{font-size:28px}.pl-pg .per{font-size:19px}.pl-t td{padding:1.4mm 2mm}.pl-t td.a{width:34mm}.pl-t tr.h td{padding-left:5mm}.pl-t tr.s td{padding-left:6mm}.pl-t tr.f td{padding-left:4mm;font-size:20px}}
@media print{@page{size:A4 portrait;margin:10mm}.pl-pg{width:auto;padding:0;font-size:14pt}.pl-t{font-size:14pt}.pl-pg h2{font-size:22pt}.pl-pg .per{font-size:16pt}.pl-t tr.sec td{font-size:15pt}.pl-t tr.f td{font-size:16pt}.pl-t td{padding:1mm 3mm}.pl-t tr{break-inside:avoid;page-break-inside:avoid}}
`;
const $f=v=>(v<0?'-':'')+'$'+Math.abs(Math.round(v)).toLocaleString('en-US');
function paperBuild(D,y,m){const R=MarketCalc.compute(D,y,m).filter(o=>o.ar);const tmp=o=>/^臨時/.test(o.id);
  const S=(f,w)=>R.filter(w||(()=>1)).reduce((a,o)=>a+(+f(o)||0),0);const [ny,nm]=m==12?[y+1,1]:[y,m+1];
  const z=n=>String(n).padStart(2,'0');
  const per='('+m+'/15-'+z(nm)+'/14)',o0=R[0]||{mY:[0,0],pY:[0,0]};
  // 紙本水電期間：前一次抄表日次日（上上月 29 日）至本次抄表日（上月 28 日）。電錶每月 28 號抄表。
  const mp='('+o0.pY[1]+'/29-'+o0.mY[1]+'/28)';
  // 加租＝非停車位、非臨時租攤位上的停車位租金（附在攤位租金上的加租）。停車位收入不含這部分，臨時租的停車仍算停車位收入。
  const jiazu=o=>!tmp(o)&&!/停/.test(String(o.id));
  const parkSpace=o=>tmp(o)||/停/.test(String(o.id));
  const inc=[['固定租金收入'+per,S(o=>o.rent.mon,o=>!tmp(o))],['加租租金收入'+per,S(o=>o.rent.park,jiazu)],['固定臨時租金收入'+per,S(o=>o.rent.day,o=>!tmp(o))+S(o=>o.rent.day,tmp)],
    ['臨時租租金收入-'+m+'月份',S(o=>o.rent.mon,tmp)],['停車位收入-'+m+'月份',S(o=>o.rent.park,parkSpace)],['清潔費收入'+per,S(o=>o.rent.clean)],
    ['電費收入'+mp,S(o=>o.elec)],['水費收入'+mp,S(o=>o.water)],['冰庫收入'+per,S(o=>o.rent.ice)]];
  const ym=(y+1911)+'年'+String(m).padStart(2,'0')+'月';const J=MarketCalc.journal(D).filter(j=>j.ym===ym&&(+j.amt||0)!==0).sort((a,b)=>(+a.seq||0)-(+b.seq||0)||String(a.date).localeCompare(String(b.date)));
  const dash=s=>String(s||'').replace(/[－–—]/g,'-');
  const md=d=>{d=String(d||'');return /^\d{8}$/.test(d)?(+d.slice(4,6))+'/'+(+d.slice(6,8)):'';};
  const person=s=>{const mm=String(s).match(/[（(]([^）)]+)[）)]/);return mm?mm[1]:'';};
  const personRank=s=>{const p=person(s);const i=['林晉安','十甲發','劉彥伶'].indexOf(p);return i<0?9:i;};
  const isFixedInt=s=>/定存利息/.test(s);
  const isBankInt=s=>/存款利息/.test(s)&&!/定存利息/.test(s);
  const othName=j=>{let s=dash(j.item);
    if(/^存款利息收入/.test(s))s='銀行'+s;
    if(s==='亂丟垃圾罰款')s='亂丟垃圾罰款收入';
    if(/利息/.test(s)){const t=md(j.date);if(t&&!s.endsWith(t))s+=t;}
    return s;};
  const expName=j=>{let s=dash(j.item);
    s=s.replace(/&/g,'及').replace(/、/g,'.');
    s=s.replace(/租賃補充健保費/g,'租賃補充健保保費');
    if(/東勢子段20-35地號全部租金/.test(s)&&!/支出/.test(s))s=s.replace('全部租金','全部租金支出');
    if(/東勢子段20-35地號全部租金支出/.test(s)&&!/停車場/.test(s))s+='（停車場）';
    if(/^電費-十甲路71號(?!\d|1F|2F)/.test(s))s=s.replace('十甲路71號','十甲路71號1F');
    if(/^電費-十甲路61號(?!\d|1F|2F)/.test(s))s=s.replace('十甲路61號','十甲路61號1F');
    return s;};
  const othRows=J.filter(j=>j.pl==='營業收入').map((j,i)=>({j,i,name:othName(j),amt:j.signed}));
  const othRank=r=>isFixedInt(r.j.item)?0:isBankInt(r.j.item)?1:2;
  const bankRank=s=>{const p=person(s);const i=['十甲發','林晉安','劉彥伶'].indexOf(p);return i<0?9:i;};
  othRows.sort((a,b)=>othRank(a)-othRank(b)||((othRank(a)===0)?(personRank(a.j.item)-personRank(b.j.item)):othRank(a)===1?(bankRank(a.j.item)-bankRank(b.j.item)):0)||String(a.j.date).localeCompare(String(b.j.date))||(+a.j.seq||0)-(+b.j.seq||0)||a.i-b.i);
  const expRank=s=>{s=dash(s);
    if(/租金支出|地號全部租金/.test(s)&&!/^電費|^水費/.test(s)){
      if(/東光路136/.test(s))return 10;
      if(/東勢子段/.test(s))return 11;
      if(/東光路130/.test(s))return 12;
      if(/東光路120/.test(s))return 13;
      return 14;}
    if(/^電費/.test(s)){
      if(/101-7號2[-～~]4F/.test(s))return 20;
      if(/101-9號/.test(s))return 21;
      if(/十甲路71號/.test(s))return 22;
      if(/東光路120號/.test(s))return 23;
      if(/十甲路61號/.test(s))return 24;
      if(/101-7號1F/.test(s))return 25;
      return 26;}
    if(/^薪資費用/.test(s))return 30;
    if(/^勞保保費/.test(s))return 31;
    if(/^健保保費/.test(s))return 32;
    if(/^勞退提繳/.test(s))return 33;
    if(/市場消防申報/.test(s))return 34;
    if(/^網路費/.test(s))return 35;
    if(/^電話費/.test(s))return 36;
    return 50;};
  const expRows=J.filter(j=>j.pl==='營業支出').map((j,i)=>({j,i,name:expName(j),amt:-j.signed,rank:expRank(j.item)}));
  expRows.sort((a,b)=>a.rank-b.rank||String(a.j.date).localeCompare(String(b.j.date))||(+a.j.seq||0)-(+b.j.seq||0)||a.i-b.i);
  const merge=rows=>{const out=[],ix={};for(const r of rows){if(ix[r.name]!=null){out[ix[r.name]][1]+=+r.amt||0;}else{ix[r.name]=out.length;out.push([r.name,+r.amt||0]);}}return out;};
  const oth=othRows.map(r=>[r.name,r.amt]);
  const exp=merge(expRows);
  const sum=a=>a.reduce((s,x)=>s+(+x[1]||0),0);const ti=sum(inc)+sum(oth),te=sum(exp);
  return {title:'民國'+y+'年'+z(m)+'月15日至'+ny+'年'+z(nm)+'月14日',inc,oth,exp,ti,te,net:ti-te,ym};}
function paperHtml(D,y,m){const b=paperBuild(D,y,m);const L=a=>a.map(([k,v])=>`<tr class="l"><td>${e(k)}</td><td class="a">${v==null?'':$f(v)}</td></tr>`).join('');
  const [ny,nm]=m==12?[y+1,1]:[y,m+1];const title=`民國${y}年${String(m).padStart(2,'0')}月15日至${ny}年${String(nm).padStart(2,'0')}月14日`;
  return `<div class="pl-pg"><h2>損益表</h2><div class="per">${title}</div><table class="pl-t"><tr class="sec"><td colspan=2>收益：</td></tr><tr class="h"><td colspan=2>營業收入</td></tr>${L(b.inc)}
  <tr class="h"><td colspan=2>其他收入</td></tr>${L(b.oth)}<tr class="s"><td>收入合計</td><td class="a">${$f(b.ti)}</td></tr><tr class="sec"><td colspan=2>費用：</td></tr>${L(b.exp)}
  <tr class="gap"><td colspan=2></td></tr><tr class="f"><td>費用合計</td><td class="a">${$f(b.te)}</td></tr><tr class="f"><td>營餘</td><td class="a">${$f(b.net)}</td></tr></table></div>`;}

function render(o){const h=html(o.D,o.Y,o.M);const d=document.createElement('div');d.className='pl-wrap';
  d.innerHTML=`<style>${CSS}${OLD_CSS}</style><div class="card pl-bar pl-switch"><b>損益表（民國${o.Y} 年 ${o.M} 月）</b><span class="pl-tabs" role="tablist"><button type="button" id="plv1" class="pl-tab on" aria-selected="true">新版損益表</button><button type="button" id="plv2" class="pl-tab" aria-selected="false">舊版損益表（紙本格式）</button></span><button id="plp">🖨️ 列印新版（A4 直式）</button><button id="plp2">🖨️ 列印舊版（A4 直式）</button><span class="muted">月份用上方「帳務月份」選擇。</span></div><div id="plprint">${h.body}</div>
  <div id="plprint2" hidden>${paperHtml(o.D,o.Y,o.M)}</div>`;
  o.el.appendChild(d);
  const show=v=>{const old=v===2;d.querySelector('#plprint').hidden=old;d.querySelector('#plprint2').hidden=!old;
    d.querySelector('#plv1').classList.toggle('on',!old);d.querySelector('#plv2').classList.toggle('on',old);
    d.querySelector('#plv1').setAttribute('aria-selected',String(!old));d.querySelector('#plv2').setAttribute('aria-selected',String(old));};
  d.querySelector('#plv1').onclick=()=>show(1);d.querySelector('#plv2').onclick=()=>show(2);
  d.querySelector('#plp').onclick=()=>SJFPrint.printArea('#plprint','A4 portrait');
  d.querySelector('#plp2').onclick=()=>SJFPrint.printArea('#plprint2','A4 portrait');}
G.SJFPL={build,html,render,CSS,paperBuild};
})(typeof window!=='undefined'?window:globalThis);
