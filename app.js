window.SJFLiveQ=window.SJFLiveQ||function(inp,apply){if(!inp||inp._lq)return;inp._lq=1;const id=inp.id;let c=0;const run=()=>{apply(inp.value);const n=document.getElementById(id);if(n&&n!==inp){n.replaceWith(inp);}if(document.activeElement!==inp)inp.focus();};inp.addEventListener('compositionstart',()=>{c=1;});inp.addEventListener('compositionend',()=>{c=0;run();});inp.addEventListener('input',e=>{if(c||e.isComposing)return;run();});};
(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],U=s=>String(s||'').toUpperCase();
const fmt=n=>n==null||n===''?'—':(n<0?'-':'')+'NT$'+Math.abs(Math.round(n)).toLocaleString(),num=n=>n==null||n===''?'':(+n).toLocaleString();
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const COL={paid:'#7cc68a',unpaid:'#ec8a86',part:'#f6bd72',over:'#86aee8',empty:'#d6d1c9',nodata:'#ffffff'},LBL={paid:'已繳清',unpaid:'未繳',part:'部分繳',over:'溢繳',empty:'空攤／無應收',nodata:'無資料'};
const ZONE={a:['#e6eef7','#7d9cc0','A區攤位'],fe:['#e3f0e6','#7fae8b','F／E區攤位'],out:['#f5e6d3','#c8a57c','外圍／其他攤位'],pub:['#dcd8ea','#8f88b5','公共設施']};
const LKEY='sjf_local_v2';
let KIDS={},P,B,L,D,R,byId,KEY,Y=115,M=4,mapMode='pay';
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),tob64=u=>{let s='';const a=new Uint8Array(u);for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s);};
async function unlock(pw){const E=await (await fetch('data.enc.json',{cache:'no-store'})).json();ENC=E;
 const km=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);
 const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:b64(E.salt),iterations:E.it,hash:'SHA-256'},km,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(E.iv)},key,b64(E.ct));KEY=key;
 return JSON.parse(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).text());}
// 本機異動：以同一把金鑰加密後存 localStorage
let ENC=null,SNAP=null,SE=null,SK=null,LOCALT=0;const SURL='sjf_sync_url',S=window.SJFSync;
const syncUrl=()=>(localStorage.getItem(SURL)||'').trim();
const devId=()=>localStorage.sjf_dev||(localStorage.sjf_dev=(navigator.platform||'dev').slice(0,12)+'-'+Math.random().toString(36).slice(2,8));
const SLBL={off:['⚪','未設定雲端同步'],busy:['🔄','同步中…'],pending:['🕒','等待同步…'],ok:['🟢','已同步'],offline:['🟠','離線，資料先存在這台，連線後自動同步'],err:['🔴','同步失敗']};
function syncStatus(st,msg){const e=$('#sync');if(!e)return;const[i,t]=SLBL[st]||SLBL.err;e.textContent=i+' '+t+(st=='ok'?' '+new Date().toLocaleTimeString('zh-TW',{hour:'2-digit',minute:'2-digit'}):'');e.title=msg||'';e.dataset.st=st;if(st=='ok')setTimeout(flushPhotos,500);}
async function writeLocal(){const iv=crypto.getRandomValues(new Uint8Array(12));const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},KEY,new TextEncoder().encode(JSON.stringify(L)));
 try{localStorage.setItem(LKEY,JSON.stringify({iv:tob64(iv),ct:tob64(ct),t:Date.now()}));}catch(e){alert('瀏覽器儲存空間不足，請先匯出備份');}}
async function initSync(pw){L=S.stamp(L,null,Date.now(),LOCALT||Date.now());SNAP=S.snap(L);SK=await S.keys(pw);
 SE=S.Engine({url:syncUrl,token:SK.token,key:SK.key,device:devId(),getL:()=>L,setL:async M=>{L=M;SNAP=S.snap(L);await writeLocal();await permRefresh();refresh();toast('已從雲端合併其他裝置的異動');},setBase:t=>localStorage.sjf_sync_base=t,status:syncStatus});
 syncStatus(syncUrl()?'pending':'off');SE.run();
 setInterval(()=>{if(!document.hidden)SE.run();},60000);addEventListener('online',()=>SE.run());document.addEventListener('visibilitychange',()=>{if(!document.hidden)SE.run();});}
async function loadLocal(){const s=localStorage.getItem(LKEY);if(!s)return {};try{const o=JSON.parse(s);LOCALT=o.t||0;const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(o.iv)},KEY,b64(o.ct));return JSON.parse(new TextDecoder().decode(pt));}catch(e){if(!localStorage.getItem(OLDK))localStorage.setItem(OLDK,s);toast('本機異動是用舊密碼加密的，登入後可輸入舊密碼搬移');return {};}}
// ── 換密碼後搬移：舊密碼加密的本機異動與照片佇列，輸入舊密碼解開後用新金鑰重新加密（舊密碼不儲存）
const OLDK='sjf_local_old';
async function oldKeyTry(pw){for(const salt of (ENC&&ENC.osalt)||[]){const km=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);
 const k=await crypto.subtle.deriveKey({name:'PBKDF2',salt:b64(salt),iterations:ENC.it,hash:'SHA-256'},km,{name:'AES-GCM',length:256},false,['decrypt']);
 try{const o=JSON.parse(localStorage.getItem(OLDK));const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(o.iv)},k,b64(o.ct));return JSON.parse(new TextDecoder().decode(pt));}catch(e){}}return null;}
async function photoNeedsMig(){try{const all=await PH.qAll()||[];for(const it of all){try{await PH.dec(SK.key,it);}catch(e){return true;}}}catch(e){}return false;}
async function migPrompt(){const hasL=!!localStorage.getItem(OLDK),hasP=PH&&SK&&await photoNeedsMig();if(!hasL&&!hasP)return;
 openM(`<h2>🔑 密碼已更換</h2><p>這台裝置上還有用<b>舊密碼</b>加密、還沒同步的資料（${hasL?'本機異動':''}${hasL&&hasP?'、':''}${hasP?'電錶照片':''}）。輸入舊密碼就能搬過來，舊密碼不會被儲存。</p>
 <form id="mg-f"><input id="mg-pw" type="password" placeholder="舊密碼" autocomplete="off"> <button>搬移</button> <button type="button" class="ghost" id="mg-skip">先不要</button> <button type="button" class="ghost" id="mg-drop">不要了，刪除舊資料</button> <span id="mg-err" class="err"></span></form>`);
 $('#mg-skip').onclick=()=>$('#modal').hidden=true;
 $('#mg-drop').onclick=async()=>{if(!confirm('確定刪除這台裝置上用舊密碼加密的資料？刪除後無法救回。'))return;localStorage.removeItem(OLDK);try{for(const it of await PH.qAll()||[]){try{await PH.dec(SK.key,it);}catch(e){await PH.qDel(it.k);}}await loadPQ();}catch(e){}$('#modal').hidden=true;toast('已刪除舊資料');};
 $('#mg-f').onsubmit=async e=>{e.preventDefault();const pw=$('#mg-pw').value;$('#mg-err').textContent='解密中…';let n=0;
  if(hasL){const O=await oldKeyTry(pw);if(!O){$('#mg-err').textContent='舊密碼不對';return;}
   L=S.merge(O,L);localStorage.removeItem(OLDK);SNAP=S.snap(L);await writeLocal();n++;}
  if(hasP){const ok=await S.keys(pw);let bad=0;for(const it of await PH.qAll()||[]){try{await PH.dec(SK.key,it);continue;}catch(e){}
    try{const b=await PH.dec(ok.key,it);const en=await PH.enc(SK.key,b);await PH.qPut({...it,iv:en.iv,ct:en.ct});n++;}catch(e){bad++;}}
   await loadPQ();if(bad&&!hasL){$('#mg-err').textContent='舊密碼不對';return;}}
  $('#mg-pw').value='';$('#modal').hidden=true;if(SE)SE.soon(500);refresh();toast('已用新密碼重新加密舊資料');};}
addEventListener('unhandledrejection',e=>{if(e.reason&&e.reason.message=='blocked')e.preventDefault();});
const A=window.SJFAudit;let PERM={cfg:{p:A.DEF,t:0},state:'none'};
const opName=()=>localStorage.sjf_op||'';
async function permRefresh(){PERM=await A.current(L);}
function lockedSec(sec){return !A.isOwner()&&PERM.cfg.p[sec]=='view';}
// 所有修改都經過這裡：檢查權限 → 記修改紀錄 → 存檔＋同步
async function saveLocal(opt){const ch=A.diff(SNAP,S.snap(L));
 if(ch.length){const bl=A.blocked(ch,PERM.cfg);
  if(bl.length){const m={};for(const k in SNAP)m[k]=JSON.parse(SNAP[k]);const N=S.fromMap(m,L._ts||{});N._ts=L._ts;N._del=L._del;L=N;$('#modal').hidden=true;refresh();
   alert('這台目前是員工身分，以下項目老闆設定為「只能看」，這次修改沒有存：\n\n'+bl.join('\n')+'\n\n要修改請找老闆，或到「修改紀錄」用老闆密碼解鎖。');throw new Error('blocked');}
  const lg=(L.log||[]).concat(A.mkLog(ch,opName(),opt&&opt.undo));L.log=lg.length>6000?lg.slice(-6000):lg;}
 L=S.stamp(L,SNAP,Date.now());SNAP=S.snap(L);await writeLocal();await permRefresh();refresh();if(SE)SE.soon();}
function cnt(){return (L.pay||[]).length+(L.payDel||[]).length+(L.meter||[]).length+(L.jr||[]).length+(L.jrDel||[]).length+(L.rent||[]).length+Object.keys(L.stall||{}).length+(L.stallNew||[]).length+Object.keys(L.dep||{}).length+Object.keys(L.ct||{}).filter(k=>!(L.ct[k]&&L.ct[k].del)).length;}
function toast(t){const e=$('#toast');e.textContent=t;e.hidden=false;clearTimeout(e._t);e._t=setTimeout(()=>e.hidden=true,2500);}
$('#gf').onsubmit=async e=>{e.preventDefault();const op=$('#opn').value.trim();if(!op){$('#gerr').textContent='請填使用者名稱（修改紀錄會記是誰改的）';return;}localStorage.sjf_op=op;$('#gerr').textContent='解密中…';try{P=await unlock($('#pw').value);sessionStorage.k=$('#pw').value;start();}catch(x){console.error(x);$('#gerr').textContent='密碼錯誤';}};
if(sessionStorage.k){unlock(sessionStorage.k).then(p=>{P=p;start();}).catch(()=>sessionStorage.removeItem('k'));}
if($('#opn'))$('#opn').value=opName();
$('#lock').onclick=()=>{sessionStorage.removeItem('k');location.reload();};
// 子攤位：編號尾端為「-數字」（十甲3-、東光27-、東光4- 結尾沒有數字，視為獨立攤位原樣保留）
function parentOf(id){const m=/^(.+)-\d+$/.exec(id);return m?m[1]:null;}
function status(o){if(!o)return'nodata';if(o.due==null||o.due===0)return o.paid>0?'over':'empty';if(o.paid<=0)return'unpaid';if(o.bal===0)return'paid';return o.bal<0?'over':'part';}
let page='ov';
async function start(){B=P.data;L=await loadLocal();await initSync(sessionStorage.k);await permRefresh();if(!opName()){const n=(prompt('請輸入使用者名稱（例如：小美），修改紀錄會記是誰改的')||'').trim();localStorage.sjf_op=n||'未填';}whoBadge();await loadPQ();setTimeout(migPrompt,800);setInterval(flushPhotos,90000);setTimeout(flushPhotos,3000);[Y,M]=B.ym;
 $('#yy').innerHTML=Array.from({length:20},(_,i)=>`<option>${111+i}</option>`).join('');$('#mm').innerHTML=Array.from({length:12},(_,i)=>`<option>${i+1}</option>`).join('');
 $('#yy').value=Y;$('#mm').value=M;$('#yy').onchange=$('#mm').onchange=()=>{Y=+$('#yy').value;M=+$('#mm').value;refresh();};
 $('#gate').hidden=true;$('#app').hidden=false;$$('nav a').forEach(a=>a.onclick=()=>go(a.dataset.p));$('#menu').onclick=()=>$('#side').classList.toggle('open');refresh();go('ov');}
function refresh(){D=MarketCalc.merge(B,L);R=MarketCalc.compute(D,Y,M);byId={};const c=B.cust;
 R.forEach(o=>{byId[U(o.id)]=o;o.cust=c[U(o.id)+'|'+o.name];if(!o.tel&&o.cust)o.tel=o.cust.tel;});
 KIDS={};R.forEach(o=>{const p=parentOf(o.id);if(p)(KIDS[U(p)]=KIDS[U(p)]||[]).push(o);});
 const n=cnt();if(syncUrl()){$('#localbar').innerHTML=`☁️ 已開啟雲端同步：新增／修改會自動存到 Google 試算表（加密），其他裝置登入後會自動合併。目前共 <b>${n}</b> 筆異動。`;}else $('#localbar').innerHTML=`⚠️ 新增／修改的資料<b>只存在這台裝置的這個瀏覽器</b>（已加密），換手機／電腦或清除瀏覽器資料就看不到。${n?`目前有 <b>${n}</b> 筆本機異動，請到「匯出／匯入」定期備份。`:'目前沒有本機異動。'}`;
 remind();render(page);}
// ── 抄表提醒：每月 28 號抄電錶（全部）；水錶依攤位 wq（預設 4、10 月；每季 1、4、7、10 月）。25 號到月底顯示，28 號加強；1–5 號提醒上月還沒登記的
function today(){const q=/[?&]today=(\d{4})-(\d\d)-(\d\d)/.exec(location.search);return q?new Date(+q[1],q[2]-1,+q[3]):new Date();}
function readStat(ry,rm){const [py,pm]=MarketCalc.prevYM(ry,rm),cur={},prev={};D.meters.forEach(r=>{const k=U(r[0]);if(r[1]==ry&&r[2]==rm)cur[k]=r;if(r[1]==py&&r[2]==pm)prev[k]=r;});
 const lk=new Set((L.meter||[]).filter(r=>r[1]==ry&&r[2]==rm).map(r=>U(r[0])));
 const [by,bm]=rm==12?[ry+1,1]:[ry,rm+1],act=D.stalls.filter(s=>!MarketCalc.isOff(s,by,bm)&&(cur[U(s.id)]||prev[U(s.id)]));
 // 有該月讀數＝已抄（度數沒變＝錶沒動，也算已抄）；沒有任何錶的攤位不算
 const same=(k,ix)=>{const c=cur[k],p=prev[k];if(p&&ix.every(i=>!+p[i])&&(!c||ix.every(i=>!+c[i])))return false;return !c;};
 const st={},sf='|'+ry+'|'+rm,ph=new Set([...Object.keys(L.photo||{}),...Object.keys(L.phOk||{}).filter(k=>L.phOk[k]),...(B.phOk||[])].filter(k=>k.endsWith(sf)).map(k=>U(k.split('|')[0])));
 act.forEach(s=>{const k=U(s.id),w=MarketCalc.waterDue(s,rm);st[k]={s,w,eTodo:same(k,[3,5]),wTodo:w&&same(k,[7,9]),ph:!!s.ph,phTodo:!!s.ph&&!ph.has(k)};});return st;}
function remind(){const el=$('#remind');if(!el)return;const t=today(),d=t.getDate();
 const CT=window.SJFContract,soon=CT?CT.expiring(L,60):[],ctHtml=soon.length?`<div class="rm-b"><span>📝 合約將到期（60 天內）<b>${soon.length} 份</b>：${soon.slice(0,8).map(c=>{const ids=(c.stalls||[]).map(s=>s.id).filter(Boolean).join('、')||c.landNo||c.name;return `${esc(c.name||'')}（${esc(ids)}，剩 ${CT.daysLeft(c.y2,c.m2,c.d2)} 天）`;}).join('、')}${soon.length>8?'…':''}</span></div><button class="sm" id="rm-ct">前往線上合約書</button>`:'';
 let ry=t.getFullYear()-1911,rm=t.getMonth()+1,late=false;let meterOn=true;
 if(d<=5){[ry,rm]=MarketCalc.prevYM(ry,rm);late=true;}else if(d<25){meterOn=false;}
 let meterHtml='';
 if(meterOn){const st=readStat(ry,rm),V=Object.values(st),wAll=[4,10].includes(rm),wq=V.filter(x=>x.w&&x.s.wq&&x.s.wq!='h').map(x=>x.s.id);
  const eT=V.filter(x=>x.eTodo).length,wT=V.filter(x=>x.wTodo).length,pT=V.filter(x=>x.phTodo).map(x=>x.s.id),phs=V.filter(x=>x.ph).map(x=>x.s.id);
  if(!(late&&!eT&&!wT&&!pT.length)){const is28=!late&&d==28,when=late?`上個月（${ry}/${rm}）的抄表還沒登記完`:is28?`今天 ${rm}/28 是抄表日`:d<28?`${rm}/28（再 ${28-d} 天）要抄水電錶`:`${rm}/28 已過，抄表要趕快登記`;
   const water=wAll?'<b>全部攤位</b>都要抄（4、10 月）':wq.length?`<b>每季抄</b>的 ${wq.length} 攤：${wq.map(esc).join('、')}`:'這個月不用抄';
   meterHtml=`<div class="rm-t">📅 ${when}</div><div class="rm-b"><span>⚡ 電錶：全部攤位　<b>還沒登記 ${eT} 攤</b></span><span>💧 水錶：${water}${wAll||wq.length?`　<b>還沒登記 ${wT} 攤</b>`:''}</span>${phs.length?`<span>📷 電錶要拍照：${phs.map(esc).join('、')}${pT.length?`　<b>還沒拍 ${pT.length} 攤</b>`:'　✅ 都拍了'}</span>`:''}</div><button class="sm" id="rm-go">前往水電錶登記（${ry}/${rm} 讀數）</button>`;}}
 if(!meterHtml&&!ctHtml){el.hidden=true;return;}
 el.className='remind'+(meterHtml&&!late&&d==28?' hot':'');el.hidden=false;
 el.innerHTML=(meterHtml||(ctHtml?`<div class="rm-t">📝 合約到期提醒</div>`:''))+ctHtml;
 const g=$('#rm-go');if(g)g.onclick=()=>{[Y,M]=rm==12?[ry+1,1]:[ry,rm+1];$('#yy').value=Y;$('#mm').value=M;mtTodo=true;refresh();go('meter');};
 const c=$('#rm-ct');if(c)c.onclick=()=>go('ct');}
function whoBadge(){const e=$('#who');if(!e)return;e.innerHTML=`👤 ${esc(opName())}${A.isOwner()?' <b class="own">老闆</b>':''}`;e.onclick=()=>{const n=(prompt('更改使用者名稱',opName())||'').trim();if(n){localStorage.sjf_op=n;whoBadge();}};}
const PAGES={log:()=>SJFLog.render({el:$('#p-log'),L:()=>L,setL:x=>{L=x;},save:saveLocal,B,perm:()=>PERM,whoBadge,refresh}),ov,map,stall,pay,meter,jr,pl,ar,data,dep:()=>SJFDep.render({B,L,el:$('#p-dep'),save:saveLocal}),ct:()=>SJFContract.render({B,L,R,el:$('#p-ct'),save:saveLocal,byId:k=>byId[k],toast}),close:()=>SJFClose.render({D,Y,M,el:$('#p-close')}),prt:()=>SJFPrint.render({D,R,Y,M,el:$('#p-prt')})};
function go(p){page=p;$$('nav a').forEach(a=>a.classList.toggle('on',a.dataset.p==p));$$('main section').forEach(s=>s.hidden=s.id!='p-'+p);
 $('#ttl').textContent=$('nav a[data-p='+p+']').textContent.slice(2).trim();$('#side').classList.remove('open');render(p);}
const PSEC={stall:'stall',pay:'pay',meter:'meter',jr:'jr',dep:'dep',ct:'ct'};
function render(p){PAGES[p]();const sec=PSEC[p],el=$('#p-'+p);if(sec&&lockedSec(sec)&&el)el.insertAdjacentHTML('afterbegin','<div class="ro-bar">🔒 老闆設定這一頁員工<b>只能看、不能改</b>，按存檔也不會存。</div>');}
const ymTxt=()=>`${Y} 年 ${M} 月`;
function tbl(head,rows,cls){return `<div class="tbl"><table class="${cls||''}"><thead><tr>${head.map(h=>`<th class="${/^(應收|已收|餘款|金額|實收|月租|冰庫|停車|清潔|日租|電費|水費|度數|金額計算)/.test(h)?'n':''}">${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;}
function stRow(o,extra){return `<tr class="click" data-id="${esc(o.id)}"><td>${esc(o.id)}</td><td>${esc(o.name)}</td><td class="n">${fmt(o.due)}</td><td class="n">${fmt(o.paid)}</td><td class="n">${fmt(o.bal)}</td>${extra||''}</tr>`;}
function bindRows(root){$$(root+' tr.click').forEach(t=>t.onclick=e=>{if(e.target.closest('button'))return;card(t.dataset.id);});}
function sums(){const ar=R.filter(o=>o.ar);return {n:ar.length,due:ar.reduce((a,o)=>a+o.due,0),paid:R.reduce((a,o)=>a+o.paid,0),bal:R.reduce((a,o)=>a+(o.bal||0),0)};}
// ── 總覽
function ov(){const s=sums(),pc=s.due?s.paid/s.due*100:0,un=R.filter(o=>o.bal>0).sort((a,b)=>b.bal-a.bal).slice(0,15);const st={};R.forEach(o=>{if(o.ar||o.paid){const k=status(o);st[k]=(st[k]||0)+1;}});
 $('#p-ov').innerHTML=`<div class="kpis"><div class="card kpi">本月應收<div class="v">${fmt(s.due)}</div><div class="s">${s.n} 筆應收攤位・${ymTxt()}</div></div>
 <div class="card kpi">本月已收<div class="v">${fmt(s.paid)}</div><div class="s">依銷帳年月歸月</div></div><div class="card kpi">本月餘款<div class="v">${fmt(s.bal)}</div><div class="s">負數＝溢繳</div></div>
 <div class="card kpi">收款率<div class="v">${pc.toFixed(1)}%</div><div class="bar"><i style="width:${Math.min(pc,100)}%"></i></div></div></div>
 <div class="card" style="margin-bottom:12px">${Object.keys(LBL).filter(k=>st[k]).map(k=>`<span class="st" style="background:${COL[k]};color:#222;margin-right:6px">${LBL[k]} ${st[k]}</span>`).join('')}</div>
 <div class="card"><h3 style="margin-top:0">餘款最多的 15 攤（完整清單見「未收款」）</h3>${tbl(['攤位','租戶','應收','已收','餘款'],un.map(o=>stRow(o)))}</div>`;bindRows('#p-ov');}
// ── 平面圖（依「攤位整合平面圖」重畫）
function map(){const Lo=P.layout,leg=mapMode=='pay'?Object.keys(COL).map(k=>`<span style="--c:${COL[k]}">${LBL[k]}</span>`).join(''):Object.keys(ZONE).map(k=>`<span style="--c:${ZONE[k][0]}">${ZONE[k][2]}</span>`).join('');
 const tiles=Lo.tiles.map(t=>{const z=ZONE[t.z];if(!t.id){return `<g><rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" fill="${z[0]}" stroke="${z[1]}" stroke-width=".8"/>${t.label?txt(t.label,t,t.label=='中央大道'?0:1):''}</g>`;}
  const o=byId[U(t.id)],s=status(o),fill=mapMode=='pay'?COL[s]:z[0];
  return `<g class="t" data-id="${esc(t.id)}"><rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" fill="${fill}" stroke="${z[1]}" stroke-width=".8"/>${txt(t.id,t)}${(KIDS[U(t.id)]||[]).length?`<circle cx="${t.x+t.w-3.2}" cy="${t.y+3.2}" r="3.4" fill="#2f3a4a"/><text x="${t.x+t.w-3.2}" y="${t.y+4.6}" font-size="4" fill="#fff" text-anchor="middle">${KIDS[U(t.id)].length}</text>`:''}<title>${esc(t.id)} ${esc(o?o.name:'無資料')}｜${LBL[s]}${o&&o.bal?'｜餘款 '+fmt(o.bal):''}${(KIDS[U(t.id)]||[]).length?'｜子攤位 '+KIDS[U(t.id)].map(k=>k.id).join('、'):''}</title></g>`;}).join('');
 const labs=Lo.labels.map(l=>l.v?`<text x="${l.x}" y="${l.y}" font-size="${l.sz}" fill="#5b6470" text-anchor="middle" style="writing-mode:vertical-rl;letter-spacing:${l.sz>9?6:1}px">${esc(l.s)}</text>`:`<text x="${l.x}" y="${l.y}" font-size="${l.sz}" fill="#5b6470" text-anchor="middle" letter-spacing="${l.sz>9?4:0}">${esc(l.s)}</text>`).join('');
 const onmap=new Set(Lo.tiles.filter(t=>t.id).map(t=>U(t.id))),nod=Lo.tiles.filter(t=>t.id&&!byId[U(t.id)]).map(t=>t.id);
 const off=R.filter(o=>!onmap.has(U(o.id))&&!(parentOf(o.id)&&onmap.has(U(parentOf(o.id))))),grp={},ORD=['停車位','臨時攤位','庫','庫A','子攤位（母攤不在圖上）','B／C／D 區','其他（圖上沒有位置）'];
 off.forEach(o=>{const g=/^\d停/.test(o.id)?'停車位':/^庫A/.test(o.id)?'庫A':/^庫/.test(o.id)?'庫':/^臨時/.test(o.id)?'臨時攤位':parentOf(o.id)?'子攤位（母攤不在圖上）':/^[BCD]\d/.test(o.id)?'B／C／D 區':'其他（圖上沒有位置）';(grp[g]=grp[g]||[]).push(o);});
 $('#p-map').innerHTML=`<div class="row"><div class="tabs" style="margin:0"><button data-mm="pay" class="${mapMode=='pay'?'on':''}">繳費狀態</button><button data-mm="zone" class="${mapMode=='zone'?'on':''}">區域配色</button></div>
 <input id="mq" placeholder="搜尋攤號或租戶" style="max-width:240px"><span class="muted" style="font-size:13px">${ymTxt()}</span></div><div class="legend">${leg}</div>
 <div class="mapwrap card" style="padding:6px"><svg class="fp" viewBox="0 0 ${Lo.w} ${Lo.h}" xmlns="http://www.w3.org/2000/svg"><text x="512" y="22" font-size="15" text-anchor="middle" fill="#333">十甲發｜攤位整合平面圖</text><line x1="20" y1="58" x2="1004" y2="58" stroke="#2f3a4a" stroke-width="2"/>${tiles}${labs}</svg></div>
 <div class="card" style="margin-top:12px"><h3 style="margin-top:0">不在平面圖上的攤位（${off.length}）</h3><p class="muted" style="font-size:12px">子攤位（如 L3-1、A101-1）若母攤在圖上，點母攤圖塊即可在資料卡切換；圖塊右上角的數字＝子攤位數。</p>${ORD.filter(g=>grp[g]).map(g=>`<p style="margin:8px 0 4px"><b>${g}</b>（${grp[g].length}）</p><div class="chips">${grp[g].map(o=>`<span class="chip" data-id="${esc(o.id)}" style="background:${COL[status(o)]}">${esc(o.id)}</span>`).join('')}</div>`).join('')}</div>
 <div class="card" style="margin-top:12px"><h3 style="margin-top:0">圖上有、試算表沒有的攤位（${nod.length}，白色）</h3><div class="chips">${nod.map(i=>`<span class="chip" data-id="${esc(i)}">${esc(i)}</span>`).join('')}</div></div>`;
 $$('#p-map [data-mm]').forEach(b=>b.onclick=()=>{mapMode=b.dataset.mm;map();});$$('#p-map .t,#p-map .chip').forEach(c=>c.onclick=()=>card(c.dataset.id));
 $('#mq').addEventListener('compositionend',e=>e.target.dispatchEvent(new Event('input')));$('#mq').oninput=e=>{if(e.isComposing)return;const q=U(e.target.value.trim()).replace(/^A(\d{1,2})$/,(m,n)=>'A'+n.padStart(3,'0'));$$('#p-map .t').forEach(g=>{const o=byId[U(g.dataset.id)],hit=q&&(U(g.dataset.id)==q||(q.length>=2&&o&&U(o.name).includes(q)));g.querySelector('rect').setAttribute('stroke-width',hit?4:.8);g.querySelector('rect').setAttribute('stroke',hit?'#000':ZONE[P.layout.tiles.find(t=>t.id==g.dataset.id).z][1]);if(hit)g.scrollIntoView({block:'center',inline:'center',behavior:'smooth'});});};}
function txt(s,t,big){const fs=Math.min(t.h*0.55,(t.w-2)/Math.max(String(s).length*0.62,1),big?12:9.5);return `<text x="${t.x+t.w/2}" y="${t.y+t.h/2+fs*0.36}" font-size="${fs.toFixed(1)}" text-anchor="middle" fill="#222">${esc(s)}</text>`;}
// ── 繳費紀錄：各銷帳年月的電費／水費（只顯示，不改資料與應收算法）
// 帳單年月 N 的水電＝讀數月份 N-1 對 N-2，直接取 MarketCalc.compute(D,N) 的 elec／water（含多錶合計、新錶起始、折扣、不另計費、加收水費等規則）
let HFC={},HFM=null,HFG=null;
function histFeeMaps(){if(HFM)return HFM;HFM={};HFG=new Set();
 D.meters.forEach(r=>{const k=U(r[0]),ym=r[1]*100+ +r[2];(HFM[k]=HFM[k]||new Set()).add(ym);HFG.add(ym);});return HFM;}
function histFee(id,y,m){y=+y;m=+m;if(!(y>0&&m>=1&&m<=12))return null;const k=U(id),bk=y*100+m;
 const rd=m==1?(y-1)*100+12:bk-1,pv=rd%100==1?rd-89:rd-1;histFeeMaps();
 const has=HFM[k];if(!has||!has.has(rd))return null;// 本攤在該讀數月份沒有讀數 → 無資料
 if(!HFG.has(pv))return null;// 前一個讀數月份全市場都沒有讀數（資料起始之前），帳單會把上月當 0 → 不顯示推算值
 if(!HFC[bk]){const o={};MarketCalc.compute(D,y,m).forEach(x=>o[U(x.id)]=x);HFC[bk]=o;}
 const o=HFC[bk][k];if(o)return o;
 // 已移除攤位在移除月份之後不在 compute 結果內：暫時拿掉 off 只為顯示，算法相同
 const sv=D.stalls;try{D.stalls=sv.map(s=>U(s.id)===k&&s.off?Object.assign({},s,{off:undefined}):s);return MarketCalc.compute(D,y,m).find(x=>U(x.id)===k)||null;}finally{D.stalls=sv;}}
function hfCell(o,kind){if(!o)return '<td class="n hfee" style="color:#8a929c">—</td>';
 const rd=o.read,rt=o.rate,keys=kind=='e'?['e1','e2']:['w1','w2'],fee=kind=='e'?o.elec:o.water;
 const ks=keys.filter(k=>rd[k]&&(rd[k][0]||rd[k][1]||rd[k][2]));
 const use=ks.map(k=>num(rd[k][2])).join('＋'),rates=[...new Set(ks.map(k=>rt[k]).filter(x=>x))];
 let sub=ks.length?use+'度'+(rates.length?'×'+rates.join('/'):''):'';
 if(kind=='e'){if(o.eFree)sub+=(sub?'・':'')+'不另計';else if(o.eDisc)sub+=(sub?'・':'')+'折'+num(o.eDisc);}
 else{if(o.wFree)sub+=(sub?'・':'')+'不另計';else if(o.wExtra)sub+=(sub?'・':'')+'+'+num(o.wExtra);}
 const tip=ks.map(k=>({e1:'電錶1',e2:'電錶2',w1:'水錶1',w2:'水錶2'})[k]+' '+rd[k][0]+'→'+rd[k][1]+'（'+rd[k][2]+'度×'+rt[k]+'）').join('；')+(kind=='e'&&o.eDisc?'；折 '+o.eDisc:'')+(kind=='w'&&o.wExtra?'；加收 '+o.wExtra:'');
 return `<td class="n hfee" title="${esc(tip)}">${fmt(fee)}${sub?`<small style="display:block;font-size:11px;color:#6b7480;font-weight:normal">${esc(sub)}</small>`:''}</td>`;}
// ── 攤位資料卡
function meterHistHtml(id){const H=MarketCalc.meterHist(D,id);if(!H.rows.length)return photoHtml(id)+`<h3>水電錶紀錄</h3><p class="muted">這個攤位沒有水電讀數。</p>`;
 const lab={e1:['電錶1','電費1'],e2:['電錶2','電費2'],w1:['水錶1','水費1'],w2:['水錶2','水費2']},one=k=>H.meters.filter(x=>x[0]==k[0]).length==1;
 const nm=k=>one(k)?lab[k][0].slice(0,2):lab[k][0],fn=k=>one(k)?lab[k][1].slice(0,2):lab[k][1];
 const head=['讀數月份'].concat(...H.meters.map(k=>[nm(k)+' 上月',nm(k)+' 本月',nm(k)+' 用量',fn(k)]),['異常']);
 const c=v=>`<td class="n">${v==null?'—':num(v)}</td>`,nA=H.rows.filter(r=>r.flags.length).length;
 const rows=H.rows.slice().reverse().map(r=>`<tr class="${r.flags.length?'anom':''}"><td>${r.y}/${r.m}</td>${H.meters.map(k=>{const o=r.v[k];return o?c(o.prev)+c(o.cur)+c(o.use)+c(o.fee):c()+c()+c()+c();}).join('')}<td class="fl">${r.flags.map(f=>`<b>${esc(f[0])}</b> ${esc(f[1])}`).join('<br>')}</td></tr>`);
 return photoHtml(id)+`<h3>水電錶紀錄（${H.rows.length} 個月，<span style="color:#c0392b">${nA} 個月有異常</span>）</h3><p class="muted" style="margin-top:0">讀數月份 N 月的費用列在 N+1 月帳單；用量照原表算法（跳表少 1 度）。</p>${tbl(head,rows,'mh')}`;}
function card(id){const o=byId[U(id)];let h;const par=parentOf(id)||id,fam=[par].concat((KIDS[U(par)]||[]).map(k=>k.id)),tabs=fam.length>1?`<div class="tabs" style="margin:0 30px 10px 0">${fam.map(f=>`<button class="sm ${U(f)==U(id)?'on':''}" data-fam="${esc(f)}">${esc(f)}${byId[U(f)]?' '+LBL[status(byId[U(f)])]:''}</button>`).join('')}</div>`:'';
 if(!o){h=`<h2>${esc(id)}</h2><p class="muted">平面圖上有此攤號，但試算表「02攤位建檔資料庫」沒有這個攤位。</p><button id="newst">建立這個攤位</button>`;openM(tabs+h);bindFam();$('#newst').onclick=()=>editStall(null,id);return;}
 const s=status(o),r=o.rent,rd=o.read,q=(k,n)=>rd[k][0]||rd[k][1]?`<div><b>${n}</b>${rd[k][0]} → ${rd[k][1]}（${rd[k][2]} 度 × ${o.rate[k]}）</div>`:'';
 const hs=o.hist.slice().sort((a,b)=>(+b.y-+a.y)||(+b.m-+a.m)||String(b.d).localeCompare(a.d)).slice(0,24);
 h=`<h2 style="margin:0 30px 4px 0">${esc(o.id)} <span class="st" style="background:${COL[s]};color:#222">${LBL[s]}</span></h2><p class="muted" style="margin-top:0">${esc(o.name||'（無租客）')}${o.note?'・'+esc(o.note):''}・${ymTxt()}</p>
 <div class="grid2"><div><b>電話</b>${esc(o.tel||'—')}</div><div><b>車牌</b>${esc(o.cust&&o.cust.plate||'—')}</div><div><b>保證金</b>${o.cust&&o.cust.dep?fmt(o.cust.dep):'—'}</div><div><b>租金生效年月</b>${r.ym||'—'}${r.type?'（'+esc(r.type)+'）':''}</div>
 <div><b>月租</b>${fmt(r.mon)}</div><div><b>日租</b>${fmt(r.day)}</div><div><b>冰庫</b>${fmt(r.ice)}</div><div><b>停車</b>${fmt(r.park)}</div><div><b>清潔費</b>${fmt(r.clean)}</div><div><b>電費／水費</b>${fmt(o.elec)}${o.eFree?`<small class="muted">（用電不另計費，原 ${num(o.elecGross)}）</small>`:o.eDisc?`<small class="muted">（原 ${num(o.elecGross)}，折 ${num(o.eDisc)}）</small>`:''}／${fmt(o.water)}${o.wFree?`<small class="muted">（用水不另計費，原 ${num(o.waterGross)}）</small>`:o.wExtra?`<small class="muted">（度數 ${num(o.waterGross)}＋加收 ${num(o.wExtra)}）</small>`:''}</div>
 <div><b>水電讀數月份</b>${o.pY.join('/')} → ${o.mY.join('/')}</div><div><b>特殊計費</b>${(o.rules&&o.rules.length)?o.rules.map(esc).join('、'):'—'}</div>${q('e1','電錶1')}${q('e2','電錶2')}${q('w1','水錶1')}${q('w2','水錶2')}</div>
 <div class="kpis" style="grid-template-columns:repeat(3,1fr);margin:12px 0"><div class="card kpi">本月應收<div class="v" style="font-size:18px">${fmt(o.due)}</div></div><div class="card kpi">本月已收<div class="v" style="font-size:18px">${fmt(o.paid)}</div></div><div class="card kpi">本月餘款<div class="v" style="font-size:18px">${fmt(o.bal)}</div></div></div>
 <div class="row"><button id="c-pay">登記繳費／銷帳</button><button id="c-ed" class="ghost">編輯攤位</button><button id="c-ct" class="ghost">合約書</button></div>
 <h3>繳費紀錄（最近 ${hs.length} 筆／共 ${o.hist.length} 筆）</h3>${tbl(['銷帳年月','日期','姓名','實收','電費','水費','方式','經手人'],hs.map((p,i)=>{const ym=(+p.y)*100+ +p.m,same=i>0&&((+hs[i-1].y)*100+ +hs[i-1].m)===ym,fo=same?null:histFee(o.id,p.y,p.m);const fc=same?'<td class="n hfee"></td><td class="n hfee"></td>':hfCell(fo,'e')+hfCell(fo,'w');return `<tr class="${p.k[0]=='L'?'loc':''}"><td>${esc(p.y)}/${esc(p.m)}</td><td>${esc(p.d)}</td><td>${esc(p.nm)}</td><td class="n">${fmt(p.amt||0)}</td>${fc}<td>${esc(p.pay||'')}${p.bill?' #'+esc(p.bill):''}</td><td>${esc(p.who||'')}</td></tr>`;}))}<p class="muted" style="font-size:12px;margin:6px 0 0">電費／水費＝該銷帳年月帳單的應收水電費（讀數月份為前一個月，小字為度數×單價）；同一銷帳年月多筆只列一次；「—」＝該月沒有讀數資料。</p>${meterHistHtml(o.id)}`;
 openM(tabs+h);bindFam();$('#c-pay').onclick=()=>payForm(o);$('#c-ed').onclick=()=>editStall(o);if($('#c-ct'))$('#c-ct').onclick=()=>{const ct=stCt(o);go('ct');};}
function bindFam(){$$('#mbody [data-fam]').forEach(b=>b.onclick=()=>card(b.dataset.fam));}
function openM(h){$('#mbody').innerHTML=h;$('#modal').hidden=false;}
$('#mx').onclick=()=>$('#modal').hidden=true;$('#modal').onclick=e=>{if(e.target.id=='modal')$('#modal').hidden=true;};
const F=(id,label,val,type,opts)=>`<label>${label}${opts?`<select id="${id}">${opts.map(x=>`<option ${x==val?'selected':''}>${esc(x)}</option>`).join('')}</select>`:`<input id="${id}" type="${type||'text'}" value="${esc(val??'')}" ${type=='number'?'step="any"':''}>`}</label>`;
const V=id=>{const e=$('#'+id);return e?e.value.trim():'';};
// ── 攤位建檔
let stQ='';
let stOff=false;
const stSel=new Set(),rsSel=new Set();
const stF={zero:false,bal:false,tmp:false,empty:false,noc:false,pre:''};
const preOf=id=>{id=String(id);const m=/^(\d停|庫A|新庫|庫|臨時|十甲|東光|員|[A-Z]+)/i.exec(id);return m?U(m[1]):'其他';};
function stCt(o){const m=window.SJFContract&&SJFContract.byStall(L)[U(o.id)]||[];const act=m.filter(c=>SJFContract.statusOf(c)!='expired'&&SJFContract.statusOf(c)!='none');return {all:m,act,st:SJFContract?SJFContract.bestStatus(act.length?act:m):'none'};}
function stMatch(o){if(stQ&&!U(o.id+o.name+o.tel).includes(U(stQ)))return false;if(stF.zero&&o.due)return false;if(stF.bal&&!(o.bal>0))return false;if(stF.tmp&&!(/^臨時/.test(o.id)||(o.st&&+o.st.tmp)||o.tmp))return false;if(stF.empty&&o.name)return false;if(stF.noc){const c=stCt(o);if(c.st!=='none'&&c.st!=='expired')return false;}if(stF.pre&&preOf(o.id)!=stF.pre)return false;return true;}
function stall(){if(stOff)return stallOff();const vis=R.filter(stMatch);for(const k of [...stSel])if(!R.some(o=>U(o.id)==k))stSel.delete(k);const rows=vis.map(o=>{const ct=stCt(o),lab=SJFContract.SLBL[ct.st]||'未簽約',col=SJFContract.SCOL[ct.st]||'#8a8277';
 const rb=(o.rules&&o.rules.length)?`<div class="muted" style="font-size:11px">${o.rules.map(esc).join('・')}</div>`:'';
 return `<tr class="click" data-id="${esc(o.id)}"><td class="ck"><input type="checkbox" class="stck" data-ck="${esc(o.id)}"${stSel.has(U(o.id))?' checked':''}></td><td>${esc(o.id)}${rb}</td><td>${esc(o.name)}</td><td>${esc(o.tel)}</td><td><span class="ct-badge" style="background:${col}">${lab}</span></td><td class="n">${num(o.rent.mon)}</td><td class="n">${num(o.rent.ice)}</td><td class="n">${num(o.rent.park)}</td><td class="n">${num(o.rent.clean)}</td><td class="n">${num(o.rent.day)}</td><td class="n">${num(o.elec)}</td><td class="n">${num(o.water)}</td><td class="n">${fmt(o.due)}</td><td class="n">${fmt(o.paid)}</td><td class="n">${fmt(o.bal)}</td><td style="white-space:nowrap"><button class="sm ghost" data-ed="${esc(o.id)}">編輯</button> <button class="sm ghost" data-rm="${esc(o.id)}" title="攤位已經沒有了：從這個月起不再出帳">移除</button></td></tr>`;});
 $('#p-stall').innerHTML=`<div class="card"><div class="row"><input id="stq" placeholder="搜尋攤號／姓名／電話" value="${esc(stQ)}"><button id="stnew">＋ 新增攤位</button><button class="ghost" id="sttmp">＋ 本月臨時租（建議臨${MarketCalc.nextTmpNo(D,Y,M)}）</button><button class="ghost" id="stcsv">匯出 CSV</button><button class="ghost" id="stoff">🗃️ 已移除攤位（${offList().length}）</button><button class="ghost" id="stbadd">📥 大量新增／更新</button><button class="danger" id="stbulk"${stSel.size?'':' disabled'}>移除勾選的攤位（${stSel.size}）</button><span class="muted">${rows.length} 攤・${ymTxt()}</span></div>
 <p class="muted" style="font-size:12px;margin:6px 0 0">編號以手寫單為準。建議值可自行改成手寫的臨N；結帳後新的一輪可從臨1開始（不必等到月份切換）。請優先用已有的「臨時N」格子。</p>
 <div class="row stf"><b>篩選：</b><label><input type="checkbox" data-sf="zero"${stF.zero?' checked':''}> 本月應收為 0</label><label><input type="checkbox" data-sf="bal"${stF.bal?' checked':''}> 有欠款</label><label><input type="checkbox" data-sf="tmp"${stF.tmp?' checked':''}> 臨時攤位</label><label><input type="checkbox" data-sf="empty"${stF.empty?' checked':''}> 空攤（沒租客）</label><label><input type="checkbox" data-sf="noc"${stF.noc?' checked':''}> 未簽約／已到期</label>
 <select id="stpre" style="width:auto"><option value="">全部區域／開頭</option>${[...new Set(R.map(o=>preOf(o.id)))].sort().map(p=>`<option ${p==stF.pre?'selected':''}>${esc(p)}</option>`).join('')}</select>${stQ||stF.zero||stF.bal||stF.tmp||stF.empty||stF.noc||stF.pre?'<button class="sm ghost" id="stfclr">清除篩選</button>':''}<span class="muted" style="font-size:12px">表頭的全選框＝勾選目前篩選出來的全部攤位</span></div>
 ${tbl(['<input type="checkbox" id="stall" title="全選（目前篩選）"'+(vis.length&&vis.every(o=>stSel.has(U(o.id)))?' checked':'')+'>','攤位','租客','電話','合約','月租','冰庫','停車','清潔','日租','電費','水費','應收','已收','餘款',''],rows)}</div><p class="muted" style="font-size:12px">租金照原表：取「攤位更新」中該攤年月範圍最大的一筆（不限 ≤ 本月）。編輯租金會新增一筆攤位更新紀錄。合約狀態來自「線上合約書」。</p>`;
 SJFLiveQ($('#stq'),v=>{stQ=v;stall();});
 $('#stnew').onclick=()=>editStall(null,'');
 $('#sttmp').onclick=()=>editStall(null,'臨時'+MarketCalc.nextTmpNo(D,Y,M),{tmpNext:1});$('#stcsv').onclick=()=>csv('攤位建檔_'+Y+'_'+M,stallSheet());$$('#p-stall [data-ed]').forEach(b=>b.onclick=e=>{e.stopPropagation();editStall(byId[U(b.dataset.ed)]);});$$('#p-stall [data-rm]').forEach(b=>b.onclick=e=>{e.stopPropagation();rmStall(b.dataset.rm);});$('#stoff').onclick=()=>{stOff=true;stall();};bindRows('#p-stall');
 $$('#p-stall .ck').forEach(td=>td.onclick=e=>e.stopPropagation());$$('#p-stall [data-ck]').forEach(c=>c.onchange=()=>{const k=U(c.dataset.ck);c.checked?stSel.add(k):stSel.delete(k);stUpd();});
 $('#stall').onclick=e=>e.stopPropagation();$('#stall').onchange=e=>{vis.forEach(o=>e.target.checked?stSel.add(U(o.id)):stSel.delete(U(o.id)));$$('#p-stall [data-ck]').forEach(c=>c.checked=stSel.has(U(c.dataset.ck)));stUpd();};const stUpd=()=>{const b=$('#stbulk');b.textContent='移除勾選的攤位（'+stSel.size+'）';b.disabled=!stSel.size;$('#stall').checked=vis.length>0&&vis.every(o=>stSel.has(U(o.id)));};$('#stbulk').onclick=bulkRm;
 $$('#p-stall [data-sf]').forEach(c=>c.onchange=()=>{stF[c.dataset.sf]=c.checked;stall();});$('#stpre').onchange=e=>{stF.pre=e.target.value;stall();};
 if($('#stfclr'))$('#stfclr').onclick=()=>{stQ='';Object.assign(stF,{zero:false,bal:false,tmp:false,empty:false,noc:false,pre:''});stall();};$('#stbadd').onclick=bulkStallForm;}
// ── 大量新增／更新攤位
const BK=window.SJFBulk;
function rentOf(id){const o=byId[U(id)];if(o)return o.rent;let r=null;const ymk=Y*100+M;D.rents.forEach(x=>{if(U(x[1])==U(id)&&x[0]<=ymk&&(!r||x[0]>r.ym))r={ym:x[0],type:x[3],day:x[4],mon:x[5],ice:x[6],park:x[7],clean:x[8]};});return r||{};}
async function readFileRows(f){if(/\.xlsx$/i.test(f.name))return BK.readXlsx(await f.arrayBuffer());if(/\.xls$/i.test(f.name))throw new Error('請另存成 .xlsx 或 CSV 再上傳');
 const buf=await f.arrayBuffer();let t=new TextDecoder('utf-8').decode(buf);if(t.includes('\ufffd'))try{t=new TextDecoder('big5').decode(buf);}catch(e){}return BK.parseText(t);}
function bulkBox(pre){return `<p class="muted">方法一：在 Excel 選取含<b>表頭</b>的範圍 → 複製 → 貼到下面。方法二：上傳 .xlsx 或 .csv。</p>
 <div class="row"><button class="ghost sm" id="${pre}tpl">⬇️ 下載範本（CSV）</button><label class="ghost sm" style="border:1px solid var(--line);padding:6px 10px;border-radius:8px;cursor:pointer">📂 上傳 xlsx／csv<input type="file" id="${pre}file" accept=".xlsx,.csv,.txt" hidden></label></div>
 <textarea id="${pre}txt" rows="7" style="width:100%;font-family:monospace;font-size:12px" placeholder="貼上這裡（第一列是表頭）"></textarea><div class="row"><button id="${pre}chk">預覽檢查</button><span class="muted" id="${pre}msg"></span></div><div id="${pre}pv"></div>`;}
function bindBulk(pre,head,ex,onRows){$('#'+pre+'tpl').onclick=()=>csv(pre=='bs'?'攤位大量新增範本':'批量繳費範本',[head].concat(ex));
 $('#'+pre+'file').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{onRows(await readFileRows(f));}catch(er){alert('檔案讀不到：'+(er.message||er));}e.target.value='';};
 $('#'+pre+'chk').onclick=()=>onRows(BK.parseText($('#'+pre+'txt').value));}
function bulkStallForm(){const ymk=Y*100+M;
 openM(`<h2>📥 大量新增／更新攤位</h2><p class="muted">攤位編號已存在＝<b>更新</b>（空白的格子保持原樣）；不存在＝<b>新增</b>。租金欄有填才會新增一筆「攤位更新」租金紀錄，生效年月空白＝${ymk}。已移除的攤位要在「復原」欄填「是」。</p>${bulkBox('bs')}`);
 let plan=null;const ctx={stalls:D.stalls,rentOf,ymk};
 bindBulk('bs',BK.STALL_HEAD.concat(['復原']),[['臨時114','王小明','0912345678','','','日租','300','','','','',''],['A003','','','','11511','月租','','8000','','','','']],rows=>{plan=BK.planStalls(rows,ctx);if(plan.err){$('#bsmsg').textContent=plan.err;$('#bspv').innerHTML='';return;}
  const c=a=>plan.rows.filter(o=>o.act==a).length,L1={new:'🆕 新增',upd:'✏️ 更新',same:'＝ 不變',skip:'⚠️ 略過'};
  $('#bsmsg').textContent=`新增 ${c('new')}、更新 ${c('upd')}、不變 ${c('same')}、略過 ${c('skip')}`;
  $('#bspv').innerHTML=tbl(['列','攤位','租客','月租','日租','冰庫','停車','清潔','結果','說明'],plan.rows.map(o=>`<tr class="${o.act=='skip'?'anom':o.act=='new'?'loc':''}"><td>${o.line}</td><td>${esc(o.id)}</td><td>${esc(o.v.name)}</td><td class="n">${esc(o.v.mon)}</td><td class="n">${esc(o.v.day)}</td><td class="n">${esc(o.v.ice)}</td><td class="n">${esc(o.v.park)}</td><td class="n">${esc(o.v.clean)}</td><td>${L1[o.act]}</td><td>${esc(o.msg.join('；'))}</td></tr>`))
   +`<div class="row"><button id="bsgo"${c('new')+c('upd')?'':' disabled'}>確定存入 ${c('new')+c('upd')} 攤</button></div>`;
  $('#bsgo').onclick=async()=>{if(!confirm(`確定新增 ${c('new')} 攤、更新 ${c('upd')} 攤？（修改紀錄可還原）`))return;const n=BK.applyStalls(L,plan,ctx);$('#modal').hidden=true;await saveLocal();toast('已存入 '+n+' 攤');};});}
// ── 批量繳費匯入
function bulkPayForm(){const BP=(B.lk.paym||[]).find(x=>/票據/.test(x))||'票據',RC={};
 const dueOf=(id,y,m)=>{const k=y+'|'+m;if(!RC[k]){const rr=y==Y&&m==M?R:MarketCalc.compute(D,y,m);RC[k]={};rr.forEach(o=>RC[k][U(o.id)]=o);}return RC[k][U(id)]||null;};
 const today=new Date().toISOString().slice(0,10).replace(/-/g,'/'),ctx={Y,M,dueOf,paym:B.lk.paym||[],today,BP};
 openM(`<h2>📥 批量繳費匯入</h2><p class="muted">一列一筆。金額＝付款方式那筆的金額；同一攤同時收現金＋票據：付款方式填現金、另收票據金額填票據那筆（會拆成兩筆）。銷帳年／月空白＝${Y}/${M}，日期空白＝今天。溢收轉下月填「是」＝多繳的轉下個月預收。</p>${bulkBox('bp')}`);
 bindBulk('bp',BK.PAY_HEAD,[['A003','8000','現金','','','','2026/11/05','','','','','',''],['L5','2000','現金','1500','AB123456','2026/12/31','','','','','','現金＋票據',''],['臨時114','5000','現金','','','','','','','','','多繳','是']],rows=>{const plan=BK.planPays(rows,ctx);
  if(plan.err){$('#bpmsg').textContent=plan.err;$('#bppv').innerHTML='';return;}const ok=plan.rows.filter(o=>o.ok),bad=plan.rows.length-ok.length,sum=ok.reduce((a,o)=>a+o.amt+o.camt,0);
  $('#bpmsg').textContent=`可入帳 ${ok.length} 列、合計 ${fmt(sum)}；有錯 ${bad} 列（不會存）`;
  $('#bppv').innerHTML=tbl(['列','攤位','姓名','銷帳年月','應收','匯入前餘款','金額','付款方式','另收票據','日期','狀態'],plan.rows.map(o=>`<tr class="${o.ok?(o.warn.length?'todo':''):'anom'}"><td>${o.line}</td><td>${esc(o.st)}</td><td>${esc(o.nm||'')}</td><td>${o.y}/${o.m}</td><td class="n">${o.ok?fmt(o.due):''}</td><td class="n">${o.ok?fmt(o.bal):''}</td><td class="n">${fmt(o.amt)}</td><td>${esc(o.paym)}</td><td class="n">${o.camt?fmt(o.camt):''}</td><td>${esc(o.d)}</td><td>${o.ok?'✅ ':'❌ '}${esc(o.err.concat(o.warn).join('；'))}</td></tr>`))
   +`<div class="row"><button id="bpgo"${ok.length?'':' disabled'}>確定入帳 ${ok.length} 列（${fmt(sum)}）</button></div>`;
  $('#bpgo').onclick=async()=>{if(!confirm(`確定入帳 ${ok.length} 列，合計 ${fmt(sum)}？`+(bad?`\n有錯的 ${bad} 列不會存。`:'')+'\n（修改紀錄可還原）'))return;
   const P=[];ok.forEach((o,i)=>P.push(...BK.buildPays(o,ctx,i.toString(36))));(L.pay=L.pay||[]).push(...P);$('#modal').hidden=true;await saveLocal();toast(`已入帳 ${ok.length} 列（${P.length} 筆）`);};});}

async function bulkRm(){const L2=[...stSel].map(k=>byId[k]).filter(Boolean);if(!L2.length)return;const ymk=Y*100+M,owe=L2.filter(o=>o.bal>0);
 if(!confirm(`確定移除以下 ${L2.length} 攤？\n\n${L2.map(o=>o.id+(o.name?'（'+o.name+'）':'')).join('、')}\n\n從 ${Y} 年 ${M} 月起不再出帳；以前的紀錄都保留，之後可在「已移除攤位」復原。`+(owe.length?`\n\n⚠️ 本月還有餘款（${owe.length} 攤）：\n${owe.map(o=>o.id+' '+o.bal.toLocaleString()+' 元').join('\n')}`:'')))return;
 const d=new Date().toISOString().slice(0,10);L2.forEach(o=>setStall(o.id,{off:ymk,offAt:d}));stSel.clear();await saveLocal();toast('已移除 '+L2.length+' 攤（自 '+Y+'/'+M+' 起）');}
// ── 移除／復原攤位（軟刪除：只標記 off＝起始帳單年月，歷史資料與過去月份報表不受影響；走 L.stall 同步到其他裝置）
const offList=()=>D.stalls.filter(s=>s.off);
function setStall(id,patch){const k=U(id),s=D.stalls.find(x=>U(x.id)==k)||{};const cur=Object.assign({name:s.name||'',tel:s.tel||'',note:s.note||''},(L.stall||{})[k]||{});(L.stall=L.stall||{})[k]=Object.assign(cur,patch);}
async function rmStall(id){const o=byId[U(id)]||{};const ymk=Y*100+M;
 if(!confirm(`確定移除攤位 ${id}${o.name?'（'+o.name+'）':''}？\n\n從 ${Y} 年 ${M} 月起：不再出現在攤位建檔、繳費單／三聯單、未收款、月底報表與損益。\n${Y} 年 ${M} 月以前的帳、繳費紀錄、水電紀錄都會保留。\n之後可在「已移除攤位」復原。`+(o.bal>0?`\n\n⚠️ 這攤本月還有餘款 ${o.bal.toLocaleString()} 元。`:'')))return;
 setStall(id,{off:ymk,offAt:new Date().toISOString().slice(0,10)});await saveLocal();toast('已移除 '+id+'（自 '+Y+'/'+M+' 起）');}
function stallOff(){const ol=offList();for(const k of [...rsSel])if(!ol.some(x=>U(x.id)==k))rsSel.delete(k);const rows=ol.map(s=>`<tr><td class="ck"><input type="checkbox" data-rk="${esc(s.id)}"${rsSel.has(U(s.id))?' checked':''}></td><td>${esc(s.id)}</td><td>${esc(s.name)}</td><td>${Math.floor(s.off/100)}/${s.off%100}</td><td>${esc(s.offAt||'')}</td><td><button class="sm" data-rs="${esc(s.id)}">復原</button></td></tr>`);
 $('#p-stall').innerHTML=`<div class="card"><div class="row"><button class="ghost" id="stback">← 回攤位建檔</button><button id="rsbulk"${rsSel.size?'':' disabled'}>復原勾選的攤位（${rsSel.size}）</button><span class="muted">已移除 ${rows.length} 攤</span></div>${rows.length?tbl(['<input type="checkbox" id="rsall"'+(ol.length&&ol.every(x=>rsSel.has(U(x.id)))?' checked':'')+'>','攤位','租客','自帳單年月起移除','移除日期',''],rows):'<p class="muted">目前沒有已移除的攤位。</p>'}</div><p class="muted" style="font-size:12px">已移除的攤位在「自帳單年月」之前的月份照常計算與列印；復原後立即恢復出帳。</p>`;
 $('#stback').onclick=()=>{stOff=false;stall();};$$('#p-stall [data-rs]').forEach(b=>b.onclick=async()=>{if(!confirm('復原攤位 '+b.dataset.rs+'？'))return;setStall(b.dataset.rs,{off:0,offAt:''});await saveLocal();toast('已復原 '+b.dataset.rs);});
 $$('#p-stall [data-rk]').forEach(c=>c.onchange=()=>{const k=U(c.dataset.rk);c.checked?rsSel.add(k):rsSel.delete(k);rsUpd();});const ra=$('#rsall');if(ra)ra.onchange=e=>{ol.forEach(x=>e.target.checked?rsSel.add(U(x.id)):rsSel.delete(U(x.id)));$$('#p-stall [data-rk]').forEach(c=>c.checked=rsSel.has(U(c.dataset.rk)));rsUpd();};function rsUpd(){const b=$('#rsbulk');b.textContent='復原勾選的攤位（'+rsSel.size+'）';b.disabled=!rsSel.size;if(ra)ra.checked=ol.length>0&&ol.every(x=>rsSel.has(U(x.id)));}
 $('#rsbulk').onclick=async()=>{const ids=ol.filter(x=>rsSel.has(U(x.id))).map(x=>x.id);if(!ids.length||!confirm(`復原以下 ${ids.length} 攤？\n\n${ids.join('、')}`))return;ids.forEach(id=>setStall(id,{off:0,offAt:''}));rsSel.clear();await saveLocal();toast('已復原 '+ids.length+' 攤');};}
function editStall(o,newId,opt){opt=opt||{};const r=o?o.rent:{};const ymd=Y*100+M;const SS=(o&&D.stalls.find(x=>U(x.id)==U(o.id)))||{};const tmpN=opt.tmpNext;const r0=tmpN?{ym:ymd,type:'月租',day:0,mon:0,ice:0,park:0,clean:0}:r;
 openM(`<h2>${tmpN?'新增臨時租':(o?'編輯攤位 '+esc(o.id):'新增攤位')}</h2><div class="form">${F('e-id',tmpN?('臨時租編號（臨N，以手寫為準；建議臨'+(MarketCalc.tmpNo(newId)||MarketCalc.nextTmpNo(D,Y,M))+'）'):'攤位編號',o&&!tmpN?o.id:newId)}${F('e-nm','租客姓名（空白＝空攤）',tmpN?'':(o?o.name:''))}${F('e-tel','電話',o?o.tel:'')}${F('e-note','備註',o?o.note:'')}</div>${tmpN?'<p class="muted" style="font-size:12px;margin-top:0">編號以手寫單為準，可改建議的臨N（填臨1、臨時1 或 1 均可）。同一輪已用過的號碼會提醒；上一輪已結帳的同號不阻擋。結帳後新的一輪若從臨1開始，請核對租金年月，以免覆蓋本月已登記資料。</p>':''}
 <h3>季節電價（選填，空白＝照水電錶那筆費率）</h3><div class="form">${F('e-es','夏季電費每度（讀數 6–9 月）',SS.eS||'','number')}${F('e-ew','冬季電費每度（讀數 10–5 月）',SS.eW||'','number')}${F('e-ef','自帳單年月起 yyyMM',SS.eFrom||ymd,'number')}</div>
 <h3>抄表與電費折扣</h3><div class="form">${F('e-wq','水錶多久抄一次',MarketCalc.WQN[SS.wq||'h'],null,Object.values(MarketCalc.WQN))}${F('e-ph','電錶要拍照',SS.ph?'要':'不用',null,['不用','要'])}${F('e-ed','電費每月折扣（元，不到就全額折）',SS.eDisc||'','number')}${F('e-edf','折扣自帳單年月起 yyyMM',SS.eDiscFrom||ymd,'number')}${F('e-frb','第一次抄表視為起始讀數（不計費）',SS.firstReadBase?'是':'否',null,['否','是'])}</div>
 <h3>特殊計費（可維護規則）</h3><div class="form">${F('e-tmp','臨時租標記',SS.tmp?'是':'否',null,['否','是'])}${F('e-efree','用電不另計費（保留度數，電費＝0）',SS.eFree?'是':'否',null,['否','是'])}${F('e-eff','用電不計自帳單年月 yyyMM',SS.eFreeFrom||ymd,'number')}
 ${F('e-wfree','用水不另計費（保留度數，水費＝0）',SS.wFree?'是':'否',null,['否','是'])}${F('e-wff','用水不計自帳單年月 yyyMM',SS.wFreeFrom||ymd,'number')}
 ${F('e-wx','固定加收水費（元）',SS.wExtra||'','number')}${F('e-wxfq','加收頻率',MarketCalc.WXFQ[SS.wExtraFreq||'m']||'每月',null,Object.values(MarketCalc.WXFQ))}${F('e-wxf','加收自帳單年月 yyyMM',SS.wExtraFrom||ymd,'number')}${F('e-wxt','加收迄帳單年月（空白＝不限）',SS.wExtraTo||'','number')}</div>
 <p class="muted" style="font-size:12px;margin-top:0">「每年 4、10 月」與預設水錶抄表月相同；每月＝每張帳單都加。用電／用水不另計費會保留度數但應收為 0。</p>
 <h3>租金（新增一筆攤位更新）</h3><div class="form">${F('e-ym','年月範圍 yyyMM',r0.ym&&r0.ym>=ymd?r0.ym:ymd,'number')}${F('e-type','日租/月租',r0.type||'月租',null,['月租','日租'])}${F('e-day','攤位(日租)',r0.day||0,'number')}${F('e-mon','攤位(月租)',r0.mon||0,'number')}${F('e-ice','冰庫(月租)',r0.ice||0,'number')}${F('e-park','停車位租金',r0.park||0,'number')}${F('e-cl','清潔費',r0.clean||0,'number')}</div>
 <label class="muted" style="font-size:13px"><input type="checkbox" id="e-rent" style="width:auto"> 同時儲存租金變更</label><div class="row" style="margin-top:10px"><button id="e-save">儲存到這台裝置</button></div>`);
 if(tmpN){const er=$('#e-rent');if(er)er.checked=true;}
 $('#e-save').onclick=async()=>{let id=V('e-id');
  if(tmpN){const parsed=MarketCalc.parseTmpId(id);if(!parsed)return alert('請填臨時租編號（例如臨1、臨時1 或 1），編號以手寫單為準');id=parsed;}
  else if(!id)return alert('請填攤位編號');
  const X={wq:Object.keys(MarketCalc.WQN).find(k=>MarketCalc.WQN[k]==V('e-wq'))||'h',ph:V('e-ph')=='要'?1:0,eDisc:+V('e-ed')||0,eDiscFrom:+V('e-edf')||0,firstReadBase:V('e-frb')=='是'?1:0,
   tmp:V('e-tmp')=='是'?1:0,eFree:V('e-efree')=='是'?1:0,eFreeFrom:+V('e-eff')||0,
   wFree:V('e-wfree')=='是'?1:0,wFreeFrom:+V('e-wff')||0,
   wExtra:+V('e-wx')||0,wExtraFreq:Object.keys(MarketCalc.WXFQ).find(k=>MarketCalc.WXFQ[k]==V('e-wxfq'))||'m',wExtraFrom:+V('e-wxf')||0,wExtraTo:+V('e-wxt')||0};
  const ymk=+V('e-ym')||ymd,ex=D.stalls.find(x=>U(x.id)===U(id));
  const patch=Object.assign({name:V('e-nm'),tel:V('e-tel'),note:V('e-note'),eS:+V('e-es')||0,eW:+V('e-ew')||0,eFrom:+V('e-ef')||0},X);
  if(tmpN){
    const rows=(L.rent||[]).concat(D.rents||[]).filter(r=>+r[0]===ymk&&U(r[1])===U(id));
    const used=rows.reverse().find(r=>MarketCalc.isTmpUsed(r));
    if(used){const n=MarketCalc.tmpNo(id),amt=(+used[4]||0)+(+used[5]||0)+(+used[6]||0)+(+used[7]||0)+(+used[8]||0);
      if(!confirm('臨'+n+'（'+id+'）在租金年月 '+ymk+' 已有「'+(used[2]||'（未寫姓名）')+'」'+(amt?('，金額 '+amt):'')+'。\n\n若是同一輪重複輸入，請核對手寫單。\n若已結帳、這是新的一輪臨'+n+'，請確認編號，或把租金年月改到下一期，以免覆蓋已登記資料。\n\n仍要儲存？'))return;}
    if(ex){if(MarketCalc.isOff(ex,Math.floor(ymk/100),ymk%100)){patch.off=0;patch.offAt='';patch.offWhy='';}setStall(id,patch);}
    else (L.stallNew=L.stallNew||[]).push(Object.assign({id},patch));
  }else if(o&&U(id)==U(o.id)){setStall(id,patch);}
  else{if(byId[U(id)]||ex)return alert('攤位編號已存在');(L.stallNew=L.stallNew||[]).push(Object.assign({id},patch));}
  if($('#e-rent').checked||!o){(L.rent=(L.rent||[]).filter(x=>!(x[0]==+V('e-ym')&&U(x[1])==U(id)))).push([+V('e-ym'),id,V('e-nm'),V('e-type'),+V('e-day'),+V('e-mon'),+V('e-ice'),+V('e-park'),+V('e-cl')]);}
  $('#modal').hidden=true;await saveLocal();toast('已儲存（只存在這台裝置）');};}
// ── 繳費登記
let pyQ='',pyAll=false,pyPg=0;
function isoD(s){const m=/^(\d{4})[/\-](\d{1,2})[/\-](\d{1,2})$/.exec(String(s||'').trim());return m?m[1]+'-'+String(+m[2]).padStart(2,'0')+'-'+String(+m[3]).padStart(2,'0'):'';}
function payForm(o,amt,edit){const today=new Date().toISOString().slice(0,10);const BP=(B.lk.paym||[]).find(x=>/票據/.test(x))||'票據';
 const ed=edit||null,d0=ed?(isoD(ed.d)||today):today;
 openM(`<h2>${ed?'編輯繳費':'登記繳費／銷帳'}</h2><p class="muted">${ed?'修改這筆已登記的繳費（日期、金額、付款方式、票據編號／到期日、備註等都可改）。儲存後會寫入修改紀錄，可在「修改紀錄」還原。':'銷帳年月＝這筆錢沖哪個月的帳（本月已收依此歸月）。同一次同時收現金＋票據：兩個金額都填，會存成兩筆（報表分開計）。'}</p><div class="form">${F('p-st','攤位編號',ed?ed.st:(o?o.id:''))}${F('p-nm','租客姓名',ed?ed.nm:(o?o.name:''))}${F('p-y','銷帳(年)',ed?ed.y:Y,'number')}${F('p-m','銷帳(月)',ed?ed.m:M,'number')}
 ${F('p-d','繳費日期',d0,'date')}${F('p-item','繳款項目',ed?(ed.item||'不分項目 月結款'):'不分項目 月結款',null,B.lk.items)}${F('p-amt','實收/退金額（退款填負數）',ed!=null?ed.amt:(amt!=null?amt:(o&&o.bal>0?o.bal:'')),'number')}${F('p-paym','付款方式',ed?(ed.pay||'現金'):'現金',null,B.lk.paym)}
 ${ed?'':F('p-camt','另收票據金額（同時現金＋票據才填）','','number')}${F('p-bill','票據編號',ed?ed.bill||'':'')}${F('p-bdue','票據到期日',ed?isoD(ed.bdue):'','date')}${F('p-inv','發票',ed?ed.inv||'':'',null,['','開發票'])}${F('p-who','經手人',ed?ed.who||'':'')}${F('p-memo','備註',ed?ed.memo||'':'')}</div><datalist id="stl">${R.map(x=>`<option value="${esc(x.id)}">`).join('')}</datalist>
 <div id="p-crw" class="warn" style="display:none;margin:8px 0"><label style="font-size:14px"><input type="checkbox" id="p-cr" style="width:auto"> <span id="p-crt"></span></label></div>
 <div class="row"><button id="p-save">儲存到這台裝置</button><span class="muted" id="p-hint"></span></div>`);
 const ymOk=()=>+V('p-y')==Y&&+V('p-m')==M,tot=()=>(+V('p-amt')||0)+(+V('p-camt')||0);
 const over=()=>{const x=byId[U(V('p-st'))];if(!x||!ymOk())return 0;const ex=tot()-Math.max(+x.bal||0,0);return ex>0?ex:0;};
 const nym=()=>{const y=+V('p-y'),m=+V('p-m');return m==12?[y+1,1]:[y,m+1];};
 $('#p-st').setAttribute('list','stl');const hint=()=>{const x=byId[U(V('p-st'))];if(x){if(!V('p-nm')||document.activeElement.id=='p-st')$('#p-nm').value=x.name;$('#p-hint').textContent=`${ymTxt()} 應收 ${fmt(x.due)}，已收 ${fmt(x.paid)}，餘款 ${fmt(x.bal)}，這次合計 ${fmt(tot())}`;}else $('#p-hint').textContent='查無此攤位';
  const box=$('#p-crw');if(ed||!box)return;const ex=over(),[ny,nm]=nym();box.style.display=ex>0?'':'none';$('#p-crt').textContent=`溢收 ${fmt(ex)} 元：勾選＝轉成 ${ny}/${nm} 的預收款，扣下個月帳單；不勾＝全部算本月`;};
 ['p-st','p-amt','p-camt','p-y','p-m'].forEach(i=>{const el=$('#'+i);if(el)el.oninput=hint;});hint();
 $('#p-save').onclick=async()=>{if(!byId[U(V('p-st'))])return alert('查無此攤位');
  if(ed){if(V('p-amt')==='')return alert('請填金額');
   const nxt=Object.assign({},ed,{st:V('p-st'),nm:V('p-nm'),y:String(+V('p-y')),m:String(+V('p-m')),d:V('p-d').replace(/-/g,'/'),item:V('p-item'),amt:+V('p-amt')||0,pay:V('p-paym'),bill:V('p-bill'),bdue:V('p-bdue').replace(/-/g,'/'),inv:V('p-inv'),who:V('p-who'),memo:V('p-memo')});
   L.pay=L.pay||[];const i=L.pay.findIndex(p=>p.k===ed.k);if(i>=0)L.pay[i]=nxt;else L.pay.push(nxt);
   $('#modal').hidden=true;await saveLocal();toast((syncUrl()?'已更新這筆繳費':'已更新（只存在這台裝置）'));return;}
  if(V('p-amt')===''&&V('p-camt')==='')return alert('請填金額');
  const camt=+V('p-camt')||0,grp=camt||($('#p-cr').checked&&over()>0)?'G'+Date.now().toString(36):'';
  const mk=(amt,pay,ck)=>({k:'L'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),st:V('p-st'),nm:V('p-nm'),y:String(+V('p-y')),m:String(+V('p-m')),d:V('p-d').replace(/-/g,'/'),item:V('p-item'),amt,pay,bill:ck?V('p-bill'):'',bdue:ck?V('p-bdue').replace(/-/g,'/'):'',inv:V('p-inv'),who:V('p-who'),memo:V('p-memo'),local:1,...(grp?{grp}:{})});
  const main=+V('p-amt')||0,mainCk=/票據/.test(V('p-paym'));let P=[];
  if(V('p-amt')!==''&&(main||!camt))P.push(mk(main,V('p-paym'),mainCk||!camt));
  if(camt)P.push(mk(camt,BP,true));
  if($('#p-cr').checked){let ex=over();const [ny,nm]=nym(),add=[];
   P.sort((a,b)=>(/票據/.test(a.pay)?1:0)-(/票據/.test(b.pay)?1:0));// 先從現金那筆拆，票據盡量留在原月
   for(const p of P){if(ex<=0)break;const t=Math.min(ex,p.amt);if(t<=0)continue;p.amt-=t;ex-=t;add.push({...p,k:p.k+'c',amt:t,y:String(ny),m:String(nm),memo:(p.memo?p.memo+'；':'')+`溢收款轉下月（${V('p-y')}/${V('p-m')} 溢收）`});}
   P=P.filter(p=>p.amt).concat(add);}
  (L.pay=L.pay||[]).push(...P);$('#modal').hidden=true;await saveLocal();toast((syncUrl()?'已登記':'已登記（只存在這台裝置）')+(P.length>1?`，共 ${P.length} 筆`:''));};}
function pay(){const key=Y+'|'+M;let rows=D.pays.filter(p=>(pyAll||String(p.y)+'|'+String(p.m)==key)&&(!pyQ||U(p.st+p.nm).includes(U(pyQ))));rows=rows.slice().reverse();
 const tot=rows.reduce((a,p)=>a+(+p.amt||0),0),PG=200,pages=Math.ceil(rows.length/PG)||1;if(pyPg>=pages)pyPg=0;
 const loc=p=>p.local||(L.pay||[]).some(x=>x.k===p.k);
 $('#p-pay').innerHTML=`<div class="card"><div class="row"><button id="py-new">＋ 新增繳費</button><button class="ghost" id="py-bulk">📥 批量繳費匯入</button><input id="pyq" placeholder="攤位／姓名" value="${esc(pyQ)}"><label class="muted"><input type="checkbox" id="pyall" style="width:auto" ${pyAll?'checked':''}> 顯示全部月份</label><button class="ghost" id="pycsv">匯出 CSV</button></div>
 <p class="muted">${pyAll?'全部月份':'銷帳年月 '+ymTxt()}：${rows.length} 筆，合計 ${fmt(tot)}。黃底＝本機新增或已修改。</p>
 ${tbl(['銷帳年月','日期','攤位','姓名','繳款項目','實收','付款方式','票據','經手人','備註',''],rows.slice(pyPg*PG,pyPg*PG+PG).map(p=>`<tr class="${loc(p)?'loc':''}"><td>${esc(p.y)}/${esc(p.m)}</td><td>${esc(p.d)}</td><td>${esc(p.st)}</td><td>${esc(p.nm)}</td><td>${esc(p.item)}</td><td class="n">${fmt(p.amt||0)}</td><td>${esc(p.pay)}</td><td>${esc(p.bill||'')} ${esc(p.bdue||'')}</td><td>${esc(p.who)}</td><td>${esc(p.memo)}</td><td style="white-space:nowrap"><button class="sm ghost" data-ed="${esc(p.k)}">編輯</button> <button class="sm ghost" data-del="${esc(p.k)}">刪除</button></td></tr>`))}
 <div class="pager">${pages>1?`<button class="sm ghost" id="pg-">‹</button> 第 ${pyPg+1}/${pages} 頁 <button class="sm ghost" id="pg+">›</button>`:''}</div></div>`;
 $('#py-new').onclick=()=>payForm(null);$('#py-bulk').onclick=bulkPayForm;$('#pyq').onchange=e=>{pyQ=e.target.value;pyPg=0;pay();};$('#pyall').onchange=e=>{pyAll=e.target.checked;pyPg=0;pay();};
 if($('#pg-')){$('#pg-').onclick=()=>{pyPg=Math.max(0,pyPg-1);pay();};$('#pg+').onclick=()=>{pyPg=Math.min(pages-1,pyPg+1);pay();};}
 $('#pycsv').onclick=()=>csv('繳費登記',paySheet(rows));
 $$('#p-pay [data-ed]').forEach(b=>b.onclick=()=>{const p=D.pays.find(x=>x.k===b.dataset.ed);if(p)payForm(null,null,p);});
 $$('#p-pay [data-del]').forEach(b=>b.onclick=async()=>{const k=b.dataset.del;if(!confirm(k[0]=='L'?'刪除這筆本機新增的繳費？':'這是原試算表的紀錄，刪除只會在這台裝置隱藏它（可在匯出／匯入頁還原）。確定？'))return;
  if(k[0]=='L'||(L.pay||[]).some(p=>p.k==k))L.pay=(L.pay||[]).filter(p=>p.k!=k);if(k[0]!='L'){L.payDel=L.payDel||[];if(!L.payDel.includes(k))L.payDel.push(k);}await saveLocal();});}
// ── 水電錶登記
let mtQ='',mtOnly=true,mtTodo=false;
// 抄表頁排序：A 區 → 其他英文字母區（B、C…L）→ 十甲 → 新庫 → 東光 → 庫A；各區內依數字自然排序，再依 -1、-2 等子號；其他攤位（停車位、臨時等）放最後並保持原順序
const MT_ZH=['十甲','新庫','東光','庫A'];
function meterKey(id){const t=U(id).trim();let m=/^([A-Z]+)(\d+)(.*)$/.exec(t);
 if(m)return [m[1]==='A'?0:1,m[1],+m[2],m[3]];
 for(let g=0;g<MT_ZH.length;g++){const z=MT_ZH[g];if(t.startsWith(z)){m=/^(\d+)(.*)$/.exec(t.slice(z.length));return [2+g,'',m?+m[1]:0,m?m[2]:t.slice(z.length)];}}
 return [9,'',0,''];}
function meterSort(list){return list.map((s,i)=>[s,i,meterKey(s.id)]).sort((a,b)=>{const x=a[2],y=b[2];
 if(x[0]!==y[0])return x[0]-y[0];if(x[0]===9)return a[1]-b[1];
 if(x[1]!==y[1])return x[1]<y[1]?-1:1;if(x[2]!==y[2])return x[2]-y[2];
 if(x[3]!==y[3]){if(!x[3])return -1;if(!y[3])return 1;return x[3].localeCompare(y[3],'zh-Hant',{numeric:true});}
 return a[1]-b[1];}).map(a=>a[0]);}
function meter(){const [my,mm]=MarketCalc.prevYM(Y,M),[py,pm]=MarketCalc.prevYM(my,mm);
 const cur={},prev={};D.meters.forEach(r=>{const k=U(r[0]);if(r[1]==my&&r[2]==mm)cur[k]=r;if(r[1]==py&&r[2]==pm)prev[k]=r;});const lk=new Set((L.meter||[]).map(r=>U(r[0])+'|'+r[1]+'|'+r[2]));
 const ever=new Set(D.meters.map(r=>U(r[0])));
 const hasRead=s=>{const k=U(s.id);return !!(cur[k]||prev[k]||ever.has(k));};
 const RS=readStat(my,mm),todo=k=>{if(RS[k])return RS[k].eTodo||RS[k].wTodo||RS[k].phTodo;const s=D.stalls.find(x=>U(x.id)===k);return !!(s&&!hasRead(s));},VS=Object.values(RS);
 const q=s=>!mtQ||U(s.id+s.name).includes(U(mtQ));
 const list=meterSort(D.stalls.filter(s=>!MarketCalc.isOff(s,Y,M)&&q(s)&&(!mtOnly||hasRead(s)||mtQ)&&(!mtTodo||todo(U(s.id)))));
 const rows=list.map(s=>{const k=U(s.id),p=prev[k]||[0,0,0,0,0,0,0,0,0,0,0,0],pf=!cur[k]&&!!prev[k],c=cur[k]||(pf?[s.id,my,mm,p[3],8,p[5],8,p[7],8,p[9],8,'']:[s.id,my,mm,0,8,0,8,0,8,0,8,'']),fresh=!cur[k]&&!prev[k]&&!ever.has(k);
  const sv=k=>MarketCalc.startVal(s,k),dl=(i)=>MarketCalc.delta(+p[i]||0,+c[i]||0,i==3?sv('e1Start'):i==5?sv('e2Start'):i==7?sv('w1Start'):sv('w2Start'));const x=RS[k]||{eTodo:fresh,wTodo:fresh&&MarketCalc.waterDue(s,mm),ph:!!s.ph,phTodo:!!s.ph};const pk=k+'|'+my+'|'+mm,hp=(L.photo||{})[pk]||PQ.has(pk);const tg=(x.eTodo?'<i class="tg e">待抄電</i>':'')+(x.wTodo?'<i class="tg w">待抄水</i>':x.w?'<i class="tg w0">本月抄水</i>':'')+(fresh?'<i class="tg" style="background:#eef;color:#246">尚無上月讀數，可輸入起始讀數</i>':'')+(x.ph?(hp?`<button type="button" class="tg p0 pv" data-pv="${esc(pk)}" title="點一下看 ${my}/${mm} 的電錶照片">📷已拍・看照片</button>`:'<i class="tg p">📷要拍照</i>'):'');
  const rl=MarketCalc.ruleLabels(s);const rg=rl.length?`<br><i class="tg" style="background:#eef;color:#246">${esc(rl.join('・'))}</i>`:'';
  return `<tr class="${lk.has(pk)?'loc':''}${x.eTodo||x.wTodo||x.phTodo?' todo':''}" data-id="${esc(s.id)}"><td>${esc(s.id)}${tg?'<br>'+tg:''}${rg}</td><td>${esc(s.name)}</td>
  <td class="n">${num(p[3])}</td><td><input data-i="3" value="${c[3]}"${pf?' class="pf" data-pf="1" title="已先帶入上月讀數，尚未儲存；沒變就不用改"':''}></td><td class="n d3">${dl(3)}</td><td><input data-i="4" value="${c[4]}"></td>
  <td class="n">${num(p[5])}</td><td><input data-i="5" value="${c[5]}"${pf?' class="pf" data-pf="1" title="已先帶入上月讀數，尚未儲存；沒變就不用改"':''}></td><td class="n d5">${dl(5)}</td><td><input data-i="6" value="${c[6]}"></td>
  <td class="n">${num(p[7])}</td><td><input data-i="7" value="${c[7]}"${pf?' class="pf" data-pf="1" title="已先帶入上月讀數，尚未儲存；沒變就不用改"':''}></td><td class="n d7">${dl(7)}</td><td><input data-i="8" value="${c[8]}"></td>
  <td class="n">${num(p[9])}</td><td><input data-i="9" value="${c[9]}"${pf?' class="pf" data-pf="1" title="已先帶入上月讀數，尚未儲存；沒變就不用改"':''}></td><td class="n d9">${dl(9)}</td><td><input data-i="10" value="${c[10]}"></td><td style="white-space:nowrap"><button class="sm" data-sv>存</button>${x.ph||s.ph?` <label class="sm btn ph" title="拍電錶照片（自動加拍照日期）">📷<input type="file" accept="image/*" capture="environment" data-ph hidden></label> <label class="sm" title="照片已在外面拍好（不用上傳）" style="white-space:nowrap"><input type="checkbox" data-phok style="width:auto"${x.ph&&!x.phTodo?' checked':''}${(B.phOk||[]).includes(pk)?' disabled':''}> 本月已拍照</label>`:''}</td></tr>`;});
 $('#p-meter').innerHTML=`<div class="card"><p>帳單 ${ymTxt()} 用的是 <b>${py}/${pm} → ${my}/${mm}</b> 的讀數差（水電晚一個月），費率取 ${my}/${mm} 那筆。這頁輸入的是 <b>${my} 年 ${mm} 月</b> 的讀數（${mm}/28 抄表）。</p>
 <p class="mtsum">⚡ 電錶全部抄，還沒登記 <b>${VS.filter(v=>v.eTodo).length}</b> 攤　💧 水錶 ${[4,10].includes(mm)?'全部抄':VS.some(v=>v.w)?'每季攤位抄':'本月不用抄'}，還沒登記 <b>${VS.filter(v=>v.wTodo).length}</b> 攤　📷 還沒拍照 <b>${VS.filter(v=>v.phTodo).length}</b> 攤　<span class="muted">（黃底＝還沒抄；「還沒登記」＝本月讀數跟上月一模一樣或沒有讀數）</span></p>
 <div class="row"><input id="mtq" placeholder="攤位／姓名" value="${esc(mtQ)}"><label class="muted"><input type="checkbox" id="mtonly" style="width:auto" ${mtOnly?'checked':''}> 只顯示有抄表的攤位</label><label class="muted"><input type="checkbox" id="mttodo" style="width:auto" ${mtTodo?'checked':''}> 只顯示還沒抄／還沒拍照的</label><button id="mtall">整批存入</button><button class="ghost" id="mtcsv">匯出 CSV</button><span class="muted">${rows.length} 攤</span></div>
 <p class="mtnote">本月<b>還沒登記</b>的讀數，已先帶入<b>上月讀數</b>（藍框）。沒變的不用改；按該列「存」或「整批存入」就會把畫面上的讀數存成本月讀數（沒變＝用量 0）。已經登記過的讀數照原樣顯示，不會被上月讀數蓋掉。有「📷已拍・看照片」的可以點開看照片。</p>
 <p class="muted" style="font-size:12px">新攤若已在「攤位建檔」但還沒抄過表：搜尋攤位編號就會出現，可輸入起始讀數（上月空白視為 0）；或取消勾選「只顯示有抄表的攤位」。已設「第一次抄表視為起始讀數」的攤位，第一筆讀數當基準、該期用量為 0。尚未建檔的攤位這裡不會出現，請先到攤位建檔新增。</p>
 ${tbl(['攤位','租客','電1上月','電1本月','度數','電1費率','電2上月','電2本月','度數','電2費率','水1上月','水1本月','度數','水1費率','水2上月','水2本月','度數','水2費率',''],rows)}
 <p class="muted" style="font-size:12px">度數照原表：本月−上月；若為負（跳表）＝基數−1−上月＋本月（基數依上月讀數位數 100/1000/10000/100000，少算 1 度照抄）。儲存會取代該攤該月的讀數（原表同攤同月多列會相加）。</p></div>`;
 $('#mtq').onchange=e=>{if(e.target.value===mtQ)return;mtQ=e.target.value;meter();};$('#mtonly').onchange=e=>{mtOnly=e.target.checked;meter();};$('#mttodo').onchange=e=>{mtTodo=e.target.checked;meter();};
 $$('#p-meter [data-phok]').forEach(c=>c.onchange=async()=>{const pk=U(c.closest('tr').dataset.id)+'|'+my+'|'+mm;L.phOk=L.phOk||{};if(c.checked)L.phOk[pk]={t:Date.now(),by:opName()};else delete L.phOk[pk];await saveLocal();toast(c.checked?'已標記本月已拍照':'已取消已拍照');meter();});
 $$('#p-meter [data-ph]').forEach(inp=>inp.onchange=()=>{const tr=inp.closest('tr');if(inp.files[0])preparePhoto(tr.dataset.id,my,mm,inp.files[0],tr);inp.value='';});$('#mtcsv').onclick=()=>csv('水電錶登記',meterSheet());
 $('#mtall').onclick=async()=>{const ch=[],warn=[],nm=['電1','電2','水1','水2'];let npf=0;
  $$('#p-meter tr[data-id]').forEach(tr=>{const id=tr.dataset.id,k=U(id),c=cur[k],p=prev[k]||[];const row=[id,my,mm];for(let i=3;i<=10;i++)row.push(+tr.querySelector(`[data-i="${i}"]`).value||0);row.push(c?c[11]:'');
   if(!c){// 本月還沒登記：畫面上是先帶入的上月讀數（或 0），整批存入時一併存成本月讀數
    if(!(tr.querySelector('input[data-pf]')||[3,4,5,6,7,8,9,10].some(i=>+([0,8,0,8,0,8,0,8][i-3])!=row[i])))return;ch.push(row);npf++;}else{
   if(![3,4,5,6,7,8,9,10].some(i=>+c[i]!=row[i]))return;ch.push(row);}
   [3,5,7,9].forEach((i,j)=>{const pv=+p[i]||0,cv=row[i];if(cv&&cv<pv)warn.push(`${id} ${nm[j]} 倒退 ${pv}→${cv}（會當跳表算 ${MarketCalc.delta(pv,cv)} 度）`);else if(!cv&&pv)warn.push(`${id} ${nm[j]} 本月 0（上月 ${pv}）`);});});
  if(!ch.length)return toast('沒有修改的讀數');
  if(!confirm(`整批存入 ${my}/${mm} 讀數：共 ${ch.length} 攤`+(npf?`（其中 ${npf} 攤本月還沒登記，會照畫面上先帶入的上月讀數或你改過的讀數存入）`:'有修改')+'。'+(warn.length?`\n\n⚠️ 注意 ${warn.length} 項：\n`+warn.slice(0,20).join('\n')+(warn.length>20?`\n…另 ${warn.length-20} 項`:''):'\n\n沒有發現倒退或歸零。')+'\n\n確定存入？'))return;
  const ks=new Set(ch.map(r=>U(r[0])));L.meter=(L.meter||[]).filter(r=>!(ks.has(U(r[0]))&&r[1]==my&&r[2]==mm)).concat(ch);await saveLocal();toast(`已整批存入 ${ch.length} 攤讀數`);meter();};
 $$('#p-meter tr[data-id]').forEach(tr=>{const id=tr.dataset.id,p=prev[U(id)]||[];tr.oninput=()=>{const s=D.stalls.find(x=>U(x.id)==U(id))||{},sv=k=>MarketCalc.startVal(s,k);[3,5,7,9].forEach(i=>tr.querySelector('.d'+i).textContent=MarketCalc.delta(+p[i]||0,+tr.querySelector(`[data-i="${i}"]`).value||0,i==3?sv('e1Start'):i==5?sv('e2Start'):i==7?sv('w1Start'):sv('w2Start')));};
  tr.querySelector('[data-sv]').onclick=async()=>{const c=cur[U(id)];const row=[id,my,mm];for(let i=3;i<=10;i++)row.push(+tr.querySelector(`[data-i="${i}"]`).value||0);row.push(c?c[11]:'');
   const bw=[3,5,7,9].filter(i=>(+p[i]||0)>0&&row[i]<(+p[i]||0)).map(i=>['電1','電2','水1','水2'][(i-3)/2]+` ${p[i]}→${row[i]}`);if(bw.length&&!confirm(`${id} 度數比上月小（會當跳表算）：\n${bw.join('\n')}\n\n確定存入？`))return;
   L.meter=(L.meter||[]).filter(r=>!(U(r[0])==U(id)&&r[1]==my&&r[2]==mm));L.meter.push(row);await saveLocal();toast(id+(syncUrl()?' 讀數已存':' 讀數已存（只存在這台裝置）'));};});}
// ── 電錶照片：拍照→加日期浮水印→加密→排隊（IndexedDB）→有設定雲端同步就上傳到 Google 雲端硬碟，參照存在 L.photo["攤位|年|月"]
const PQ=new Map();const PH=window.SJFPhoto;
async function loadPQ(){try{PQ.clear();(await PH.qAll()||[]).forEach(it=>PQ.set(it.pk,it));}catch(e){}}
async function preparePhoto(id,my,mm,file,tr){
 const d=PH.exifDate(await file.arrayBuffer())||new Date(),date=PH.fmtDT(d).slice(0,10).replaceAll('/','-');
 openM(`<h2>${esc(id)} 上傳電錶照片</h2><p>讀數月份：民國 ${my} 年 ${mm} 月。照片會加上您指定的拍攝日期，並加密存到雲端。</p><label for="phdate">拍攝日期</label><input id="phdate" type="date" value="${date}" required><p class="muted">同月份可新增多張照片，原有照片會保留。</p><button id="phupload">加日期並上傳</button>`);
 $('#phupload').onclick=()=>{const input=$('#phdate');if(!input.reportValidity())return;const date=input.value;$('#phupload').disabled=true;takePhoto(id,my,mm,file,tr,{date});};
}
async function takePhoto(id,my,mm,file,tr,opt){if(!PH||!SK)return;toast('照片處理中…');
 try{const g=i=>tr?+tr.querySelector(`[data-i="${i}"]`).value||0:0,lines=[`${id}　${my}/${mm} 讀數`];const e1=g(3),e2=g(5);lines.push('電錶1：'+e1+(e2?'　電錶2：'+e2:''));
  const r=await PH.stamp(file,lines,opt);const en=await PH.enc(SK.key,r.blob);const pk=U(id)+'|'+my+'|'+mm,ts=PH.fmtDT(r.taken).replace(/\D/g,'');
  const it={k:pk+'|'+Date.now(),pk,id,y:my,m:mm,name:`${id}_${my}${String(mm).padStart(2,'0')}_${ts}`,iv:en.iv,ct:en.ct,t:r.taken.toISOString(),ex:r.exif,manual:r.manual,r:[e1,e2]};
  await PH.qPut(it);PQ.set(pk,it);const u=URL.createObjectURL(r.blob);
  openM(`<h2>${esc(id)} 電錶照片</h2><p class="muted">拍照時間 ${PH.fmtDT(r.taken)}${r.manual?'（指定拍攝日期）':r.exif?'（照片內建時間）':'（照片沒有拍攝時間，用上傳時間）'}・${r.w}×${r.h}・${Math.round(r.blob.size/1024)} KB</p><img src="${u}" style="max-width:100%">
  <p id="phst" class="muted">${syncUrl()?'上傳到雲端中…':'⚠️ 還沒設定雲端同步：照片先加密存在這台裝置，設定好同步後會自動上傳。'}</p>`);
  setTimeout(()=>{if(!syncUrl()&&page=='meter')meter();flushPhotos();},300);}catch(e){console.error(e);alert('照片處理失敗：'+(e.message||e));}}
let phBusy=false;
async function flushPhotos(){if(!PH||!SE||!syncUrl()||phBusy||!PQ.size)return;if(await photoNeedsMig())return;phBusy=true;
 try{const n=await PH.flush(SE.call,async(it,fid)=>{const photos=L.photo=L.photo||{},old=photos[it.pk],ref={f:fid,t:it.t,r:it.r,ex:it.ex?1:0,manual:it.manual?1:0,n:it.name};const album=old?(old.photos||[old]).slice():[];if(!album.some(p=>p.f===fid))album.push(ref);photos[it.pk]={...ref,photos:album};if(PQ.get(it.pk)?.k===it.k)PQ.delete(it.pk);});
  if(n){const e=$('#phst');if(e)e.textContent='✅ 已上傳到雲端';await saveLocal();toast(`已上傳 ${n} 張電錶照片到雲端`);}}
 catch(e){const m=String(e.message||e);const el=$('#phst');if(el)el.textContent='⚠️ 上傳失敗，稍後自動重試：'+(m=='unknown action'?'Apps Script 還是舊版，請照設定說明更新部署（新版本）':m);}
 finally{phBusy=false;}}
async function showPhoto(pk){const it=PQ.get(pk),ref=(L.photo||{})[pk],refs=ref?(ref.photos||[ref]):[];const [id,y,m]=pk.split('|');
 if(!it&&!refs.length)return;
 openM(`<h2>${esc(id)} ${y}/${m} 電錶照片（${refs.length+(it?1:0)} 張）</h2><div id="phgallery"><p>照片讀取中…</p></div><p><button class="sm ghost" id="phback">← 回 ${esc(id)} 資料卡</button></p>`);$('#phback').onclick=()=>card(id);const gallery=$('#phgallery');gallery.innerHTML='';if(page==='meter'){const bk=$('#phback');bk.textContent='← 回到抄表頁';bk.onclick=()=>{$('#modal').hidden=true;};}
 for(const [i,r] of [...refs,...(it?[it]:[])].entries()){
  const block=document.createElement('div');block.style.marginBottom='20px';gallery.appendChild(block);
  try{let blob;if(r===it)blob=await PH.dec(SK.key,it);else {if(!syncUrl())throw new Error('要先設定雲端同步才看得到雲端上的照片');const result=await SE.call({a:'photoGet',id:r.f});if(!result.ok)throw new Error(result.error);blob=await PH.dec(SK.key,result);}
   block.innerHTML=`<p class="muted">第 ${i+1} 張・拍攝日期 ${PH.fmtDT(new Date(r.t)).slice(0,r.manual?10:16)}${r===it?'・待上傳':''}</p><img alt="${esc(id)} 電錶照片 ${i+1}" src="${URL.createObjectURL(blob)}" style="max-width:100%">`;
  }catch(e){block.textContent='第 '+(i+1)+' 張照片打不開：'+(e.message||e);}
 }
}
function photoHtml(id){const k=U(id)+'|',ks=new Set([...Object.keys(L.photo||{}),...PQ.keys()].filter(x=>x.startsWith(k)));if(!ks.size)return '';
 const rows=[...ks].sort((a,b)=>{const [,ay,am]=a.split('|'),[,by,bm]=b.split('|');return (by*100+ +bm)-(ay*100+ +am);}).map(pk=>{const [,y,m]=pk.split('|'),it=PQ.get(pk),r=it||(L.photo||{})[pk];
  return `<tr><td>${y}/${m}</td><td>${PH.fmtDT(new Date(r.t))}</td><td class="n">${(r.r||[]).filter(Boolean).join(' / ')}</td><td>${it?'🕒 待上傳（存在這台）':'☁️ 雲端'}</td><td><button class="sm" data-pv="${esc(pk)}">看照片（${((L.photo||{})[pk]?.photos?.length||((L.photo||{})[pk]?1:0))+(it?1:0)} 張）</button></td></tr>`;});
 return `<h3>電錶照片（${rows.length}）</h3>${tbl(['讀數月份','拍照時間','電錶讀數','存放',''],rows)}`;}
$('#mbody').addEventListener('click',e=>{const b=e.target.closest('[data-pv]');if(b)showPhoto(b.dataset.pv);});
$('#p-meter').addEventListener('click',e=>{const b=e.target.closest('[data-pv]');if(b)showPhoto(b.dataset.pv);});// 抄表頁「📷已拍・看照片」
// ── 日帳流水帳
function jrYM(){return (Y+1911)+'年'+String(M).padStart(2,'0')+'月';}
// 歸屬年月 pym（西元 YYYYMM）↔ 畫面民國年月（例 116/01）
const pymRoc=p=>/^\d{6}$/.test(String(p||''))?(+String(p).slice(0,4)-1911)+'/'+String(p).slice(4,6):'';
function pymParse(s){s=String(s||'').trim().replace(/[年月.]/g,'/').replace(/\/$/,'');if(!s)return '';
 let m=/^(\d{2,4})\/(\d{1,2})$/.exec(s)||/^(\d{3})(\d{2})$/.exec(s)||/^(\d{4})(\d{2})$/.exec(s);if(!m)return null;let y=+m[1];const mo=+m[2];if(mo<1||mo>12)return null;if(y<1000)y+=1911;return String(y)+String(mo).padStart(2,'0');}
const jrBase=k=>(B.jr||[]).some(j=>j.k===k);
const jrEdited=j=>(L.jr||[]).some(x=>x.k===j.k);
function jrEditForm(k){const ed=D.jr.find(x=>x.k===k);if(!ed)return alert('找不到這筆流水帳');
 const cats=Object.keys(B.lk.cat).filter(c=>c!='流水帳類別');if(ed.cat&&!cats.includes(ed.cat))cats.push(ed.cat);
 const ds=String(ed.date||''),d0=/^\d{8}$/.test(ds)?`${ds.slice(0,4)}-${ds.slice(4,6)}-${ds.slice(6,8)}`:'';
 const jv=ed.j==null?'':String(ed.j),jl={'':'（依類別）','1':'1 收入','2':'2 支出'};if(!(jv in jl))jl[jv]=jv;
 const byDate=ds?`${+ds.slice(0,4)-1911}/${ds.slice(4,6)}`:'';
 openM(`<h2>編輯流水帳（序號 ${esc(ed.seq??'')}）</h2><p class="jrhint">流水序號不變。金額填正數。歸屬年月空白＝依日期所屬月份；要算到別的月份才填，例如 116/01。儲存後會寫入修改紀錄，可在「修改紀錄」還原。</p>
 <div class="form jrform">${F('je-date','日期',d0,'date')}${F('je-cat','類別',ed.cat||'',null,cats)}${F('je-item','明細項目',ed.item||'')}${F('je-amt','金額（正數）',ed.amt??'','number')}${F('je-who','經手人',ed.who||'')}${F('je-memo','備註',ed.memo||'')}
 <label>損益項目<select id="je-j">${Object.keys(jl).map(x=>`<option value="${esc(x)}" ${x===jv?'selected':''}>${esc(jl[x])}</option>`).join('')}</select></label>
 <label>歸屬年月（民國，例 116/01）<input id="je-pym" value="${esc(pymRoc(ed.pym))}" placeholder="空白＝依日期${byDate?'（'+byDate+'）':''}"></label></div>
 <div class="row jrbtns"><button id="je-save">儲存</button><button class="ghost" id="je-cancel">取消</button><button class="danger" id="je-del">刪除這筆</button><span id="je-err" class="err"></span></div>`);
 $('#je-cancel').onclick=()=>$('#modal').hidden=true;
 $('#je-save').onclick=async()=>{const err=t=>{$('#je-err').textContent=t;};
  const date=V('je-date').replace(/-/g,'');if(!/^\d{8}$/.test(date))return err('請填日期');
  if(!V('je-item'))return err('請填明細項目');
  if(V('je-amt')===''||isNaN(+V('je-amt')))return err('請填金額');
  const pym=pymParse(V('je-pym'));if(pym===null)return err('歸屬年月格式不對，請填民國年月，例如 116/01（空白＝依日期）');
  const nxt=Object.assign({},ed,{date,cat:V('je-cat'),item:V('je-item'),amt:Math.abs(+V('je-amt')),who:V('je-who'),memo:V('je-memo')});
  const jsel=$('#je-j').value;if(!(jsel===''&&(ed.j==null||ed.j==='')))nxt.j=jsel;// 原本沒填損益項目且仍選「依類別」時，不另外寫入空值
  delete nxt.pl;delete nxt.ym;delete nxt.signed;
  ['cat','item','who','memo'].forEach(f=>{if(ed[f]==null&&nxt[f]==='')delete nxt[f];});
  if(pym)nxt.pym=pym;else delete nxt.pym;
  const ks=['date','cat','item','amt','who','memo','j','pym'];if(ks.every(f=>String(nxt[f]??'')===String(ed[f]??''))){$('#modal').hidden=true;toast('沒有變更');return;}
  L.jr=L.jr||[];const i=L.jr.findIndex(x=>x.k===k);if(i>=0)L.jr[i]=nxt;else L.jr.push(nxt);
  $('#modal').hidden=true;try{await saveLocal();}catch(e){return;}
  const J=MarketCalc.journal({jr:[nxt],lk:B.lk})[0];toast((syncUrl()?'已更新這筆流水帳':'已更新（只存在這台裝置）')+`，歸屬 ${J.ym}`);};
 $('#je-del').onclick=()=>jrDelete(k);}
async function jrDelete(k){const j=D.jr.find(x=>x.k===k);const base=jrBase(k);
 if(!confirm(`刪除這筆流水帳？\n\n${j?`${j.date}　序號 ${j.seq??''}　${j.item||''}　${num(j.amt)}`:''}\n\n`+(base?'這是原表的紀錄，刪除後會隱藏（修改紀錄可還原）。':'')+'確定刪除？'))return;
 if(!base||jrEdited({k}))L.jr=(L.jr||[]).filter(x=>x.k!=k);
 if(base){L.jrDel=L.jrDel||[];if(!L.jrDel.includes(k))L.jrDel.push(k);}
 $('#modal').hidden=true;try{await saveLocal();}catch(e){return;}toast('已刪除');}
function jr(){const J=MarketCalc.journal(D).filter(j=>j.ym==jrYM());const sum=k=>J.filter(j=>j.pl==k).reduce((a,j)=>a+j.signed,0);const cats=Object.keys(B.lk.cat).filter(c=>c!='流水帳類別');
 const pymTxt=j=>{const p=pymRoc(j.pym);return p?`<b>${esc(p)}</b>`:`<span class="muted">依日期</span>`;};
 $('#p-jr').innerHTML=`<div class="card"><h3 style="margin-top:0">新增一筆（${jrYM()}）</h3><div class="form">${F('j-date','日期',`${Y+1911}-${String(M).padStart(2,'0')}-01`,'date')}${F('j-cat','類別','現金支出',null,cats)}${F('j-item','明細項目','')}${F('j-amt','金額（正數）','','number')}${F('j-who','經手人','')}${F('j-memo','備註','')}${F('j-j','(1收入/2支出)','',null,['','1','2'])}<label>歸屬年月（民國，例 116/01）<input id="j-pym" placeholder="空白＝依日期"></label></div><button id="j-add">新增到這台裝置</button></div>
 <div class="card" style="margin-top:12px"><div class="row"><b>${jrYM()}</b><span>營業收入 ${fmt(sum('營業收入')+sum('收入'))}</span><span>營業支出 ${fmt(sum('營業支出')+sum('支出'))}</span><span>淨額 ${fmt(J.reduce((a,j)=>a+j.signed,0))}</span><button class="ghost" id="jcsv">匯出 CSV</button></div>
 <p class="jrhint">依「歸屬年月」列出；歸屬年月空白的依日期所屬月份。黃底＝本機新增或已修改。按「編輯」可修改內容或歸屬年月。</p>
 ${tbl(['日期','流水序號','類別','損益項目','明細項目','金額','經手人','備註','金額計算','歸屬年月',''],J.map(j=>`<tr class="${j.local||jrEdited(j)?'loc':''}" data-jk="${esc(j.k)}"><td>${esc(j.date)}</td><td>${esc(j.seq??'')}</td><td>${esc(j.cat)}</td><td>${esc(j.pl)}</td><td>${esc(j.item)}</td><td class="n">${num(j.amt)}</td><td>${esc(j.who)}</td><td>${esc(j.memo)}</td><td class="n">${num(j.signed)}</td><td>${pymTxt(j)}</td><td style="white-space:nowrap"><button class="jrb jred" data-je="${esc(j.k)}">編輯</button> <button class="jrb jrdel" data-jd="${esc(j.k)}">刪除</button></td></tr>`))}</div>`;
 $('#jcsv').onclick=()=>csv('日帳流水帳_'+jrYM(),jrSheet(J));
 $('#j-add').onclick=async()=>{if(!V('j-amt')||!V('j-item'))return alert('請填明細與金額');const pym=pymParse(V('j-pym'));if(pym===null)return alert('歸屬年月格式不對，請填民國年月，例如 116/01（空白＝依日期）');const seq=Math.max(0,...D.jr.map(j=>+j.seq||0))+1;
  const rec={k:'L'+Date.now().toString(36),date:V('j-date').replace(/-/g,''),seq,cat:V('j-cat'),item:V('j-item'),amt:Math.abs(+V('j-amt')),who:V('j-who'),memo:V('j-memo'),j:V('j-j'),local:1};if(pym)rec.pym=pym;
  (L.jr=L.jr||[]).push(rec);await saveLocal();toast(syncUrl()?'已新增':'已新增（只存在這台裝置）');};
 $$('#p-jr [data-je]').forEach(b=>b.onclick=()=>jrEditForm(b.dataset.je));
 $$('#p-jr [data-jd]').forEach(b=>b.onclick=()=>jrDelete(b.dataset.jd));}
// ── 損益
function pl(){const el=$('#p-pl');el.innerHTML='';if(window.SJFPL)SJFPL.render({D,Y,M,el});}// 損益表改為原 Excel「損益」樣式的美化版（plrep.js），數字仍取 MarketCalc.pnl
// ── 未收款
let arQ='';
function ar(){const un=R.filter(o=>o.bal&&(!arQ||U(o.id+o.name).includes(U(arQ)))).sort((a,b)=>b.bal-a.bal),pos=un.filter(o=>o.bal>0),neg=un.filter(o=>o.bal<0);
 $('#p-ar').innerHTML=`<div class="card"><div class="row"><input id="arq" placeholder="攤位／姓名" value="${esc(arQ)}"><span>欠款 ${pos.length} 攤，合計 ${fmt(pos.reduce((a,o)=>a+o.bal,0))}</span><span>溢繳 ${neg.length} 攤，合計 ${fmt(neg.reduce((a,o)=>a+o.bal,0))}</span><button class="ghost" id="arcsv">匯出 CSV</button></div>
 ${tbl(['攤位','租戶','應收','已收','餘款','電話',''],un.map(o=>stRow(o,`<td>${esc(o.tel||'')}</td><td>${o.bal>0?`<button class="sm" data-ar="${esc(o.id)}">銷帳</button>`:''}</td>`)))}
 <p class="muted" style="font-size:12px">照原「年月應收報表餘款」：列出本月餘款 ≠ 0 的攤位（負數＝溢繳，原表不自動結轉）。按「銷帳」會帶入餘款金額新增一筆繳費。</p></div>`;
 $('#arq').onchange=e=>{arQ=e.target.value;ar();};$('#arcsv').onclick=()=>csv('未收款_'+Y+'_'+M,[['攤位編號','租客姓名','本月應收','本月已收','本月餘款','電話']].concat(un.map(o=>[o.id,o.name,o.due,o.paid,o.bal,o.tel])));
 $$('#p-ar [data-ar]').forEach(b=>b.onclick=()=>{const o=byId[U(b.dataset.ar)];payForm(o,o.bal);});bindRows('#p-ar');}
// ── 匯出／匯入
const stallSheet=()=>[['攤位編號','租客姓名','電話','備註','攤位(日租)','攤位(月租)','冰庫(月租)','停車位租金','清潔費','電錶1度數','電錶2度數','水錶1度數','水錶2度數','電費','水費','本月應收','本月已收','本月餘款']].concat(R.map(o=>[o.id,o.name,o.tel,o.note,o.rent.day,o.rent.mon,o.rent.ice,o.rent.park,o.rent.clean,o.read.e1[2],o.read.e2[2],o.read.w1[2],o.read.w2[2],o.elec,o.water,o.due??'',o.paid,o.bal??'']));
const paySheet=rows=>[['攤位編號','租客姓名','銷帳(年)','銷帳(月)','日期','繳款項目','實收/退金額','票據編號','票據到期日','發票','付款方式','備註','經手人','來源']].concat(rows.map(p=>[p.st,p.nm,p.y,p.m,p.d,p.item,p.amt,p.bill,p.bdue,p.inv,p.pay,p.memo,p.who,p.local?'本機新增':'原試算表']));
const meterSheet=()=>[['攤位編號','年','月','電錶','電錶/1度費用','電錶/2','電錶/2度費用','水錶','水錶/1度費用','水錶/2','水錶/2度費用','備註']].concat(D.meters);
const jrSheet=J=>[['日期','流水序號','類別','損益項目','明細項目','金額','經手人','備註','年月','(1收入/2支出)','金額計算']].concat(J.map(j=>[j.date,j.seq,j.cat,j.pl,j.item,j.amt,j.who,j.memo,j.ym,j.j,j.signed]));
function dl(name,blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);}
function csv(name,rows){dl(name+'.csv',new Blob(['\ufeff'+rows.map(r=>r.map(v=>{v=v??'';v=String(v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;}).join(',')).join('\r\n')],{type:'text/csv'}));}
function xls(){const sh=[['攤位建檔_'+Y+'年'+M+'月',stallSheet()],['繳費登記',paySheet(D.pays)],['水電錶登記',meterSheet()],['日帳流水帳',jrSheet(MarketCalc.journal(D))],
  ['未收款_'+Y+'年'+M+'月',[['攤位編號','租客姓名','本月應收','本月已收','本月餘款']].concat(R.filter(o=>o.bal).map(o=>[o.id,o.name,o.due,o.paid,o.bal]))]];
 const x=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const body=sh.map(([n,rows])=>`<Worksheet ss:Name="${x(n.slice(0,31))}"><Table>${rows.map((r,i)=>`<Row>${r.map(v=>typeof v=='number'?`<Cell><Data ss:Type="Number">${v}</Data></Cell>`:`<Cell${i==0?' ss:StyleID="h"':''}><Data ss:Type="String">${x(v)}</Data></Cell>`).join('')}</Row>`).join('')}</Table><WorksheetOptions xmlns="urn:schemas-microsoft-com:office:excel"><FreezePanes/><SplitHorizontal>1</SplitHorizontal><TopRowBottomPane>1</TopRowBottomPane></WorksheetOptions></Worksheet>`).join('');
 dl(`十甲發市場_${Y}年${M}月_匯出.xls`,new Blob([`<?xml version="1.0" encoding="UTF-8"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Styles><Style ss:ID="h"><Font ss:Bold="1"/><Interior ss:Color="#E7EFE3" ss:Pattern="Solid"/></Style></Styles>${body}</Workbook>`],{type:'application/vnd.ms-excel'}));}
function data(){const n=cnt();
 $('#p-data').innerHTML=`<div class="card"><h3 style="margin-top:0">匯出</h3><div class="row"><button id="x-xls">匯出 Excel（全部工作表）</button><button class="ghost" id="x-st">攤位建檔 CSV</button><button class="ghost" id="x-py">繳費登記 CSV</button><button class="ghost" id="x-mt">水電錶 CSV</button><button class="ghost" id="x-jr">流水帳 CSV</button></div>
 <p class="muted" style="font-size:12px">Excel 檔為 XML 試算表格式（.xls），Excel 開啟時若跳出格式提醒按「是」即可。內容含原試算表資料＋本機異動，<b>含租戶個資，請妥善保管</b>。</p></div>
 <div class="card" style="margin-top:12px"><h3 style="margin-top:0">☁️ 雲端同步（Google 試算表）</h3><div class="row"><input id="s-url" style="flex:1;min-width:260px" placeholder="貼上 Apps Script 網址 https://script.google.com/macros/s/…/exec" value="${esc(syncUrl())}"><button id="s-save">儲存並同步</button><button class="ghost" id="s-now">立即同步</button></div>
 <p class="muted" style="font-size:12px">每台裝置都要貼一次同一個網址。資料先在瀏覽器用登入密碼加密才上傳，試算表裡只看得到亂碼。沒網路時照常使用，連上網後會自動同步；同一筆在兩台都改過時，以<b>最後修改</b>的為準。設定方法見《設定說明》。</p></div>
 <div class="card" style="margin-top:12px"><h3 style="margin-top:0">本機異動備份（${n} 筆）</h3><div class="row"><button id="b-exp">匯出備份檔 (.json)</button><label class="ghost" style="border:1px solid var(--line);padding:9px 14px;border-radius:10px;cursor:pointer">匯入備份檔<input type="file" id="b-imp" accept=".json" hidden></label><button class="red" id="b-clr">清除這台裝置的本機異動</button></div>
 <p class="muted" style="font-size:12px">新增／修改只存在這台裝置的瀏覽器（localStorage，已用登入密碼加密）。要換裝置或備份，請匯出備份檔，到另一台登入後匯入。匯入會<b>取代</b>目前裝置上的本機異動。備份檔本身未加密，含個資，請勿外流。</p>
 ${tbl(['類別','筆數'],[['繳費新增',(L.pay||[]).length],['繳費隱藏',(L.payDel||[]).length],['水電讀數',(L.meter||[]).length],['流水帳新增',(L.jr||[]).length],['流水帳隱藏',(L.jrDel||[]).length],['攤位修改',Object.keys(L.stall||{}).length],['攤位新增',(L.stallNew||[]).length],['租金變更',(L.rent||[]).length],['合約書',Object.keys(L.ct||{}).filter(k=>!(L.ct[k]&&L.ct[k].del)).length]].map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`))}</div>`;
 $('#x-xls').onclick=xls;$('#x-st').onclick=()=>csv('攤位建檔_'+Y+'_'+M,stallSheet());$('#x-py').onclick=()=>csv('繳費登記',paySheet(D.pays));$('#x-mt').onclick=()=>csv('水電錶登記',meterSheet());$('#x-jr').onclick=()=>csv('日帳流水帳',jrSheet(MarketCalc.journal(D)));
 $('#b-exp').onclick=()=>dl('十甲發_本機異動備份_'+new Date().toISOString().slice(0,10)+'.json',new Blob([JSON.stringify({app:'sjf',v:2,at:new Date().toISOString(),L},null,1)],{type:'application/json'}));
 $('#b-imp').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const o=JSON.parse(await f.text());if(o.app!='sjf'||!o.L)throw 0;if(!confirm('匯入會取代這台裝置目前的本機異動，確定？'))return;L=o.L;await saveLocal();toast('已匯入');}catch(x){alert('不是有效的備份檔');}};
 $('#b-clr').onclick=async()=>{if(!confirm(syncUrl()?'確定清除所有異動？已開啟雲端同步，其他裝置的這些異動也會一起被刪除。（建議先匯出備份）':'確定清除這台裝置所有本機異動？（建議先匯出備份）'))return;L={};await saveLocal();toast('已清除');};
 $('#s-save').onclick=()=>{const u=$('#s-url').value.trim();if(u&&!/^https:\/\/script\.google(usercontent)?\.com\//.test(u))return alert('網址要是 https://script.google.com/macros/s/…/exec');if(u)localStorage.setItem(SURL,u);else localStorage.removeItem(SURL);syncStatus(u?'pending':'off');refresh();if(u)SE.run().then(()=>toast($('#sync').dataset.st=='ok'?'雲端同步成功':'同步失敗：'+$('#sync').title));};
 $('#s-now').onclick=()=>SE.run();}
})();
