// 照原樣移植 02攤位建檔資料庫（AJ 本月應收 / AK 本月已收 / AR 本月餘款）與 日帳流水帳、損益
// 含原表錯誤：跳表少 1 度、上月待繳恆 0、租金取「全期最新」一筆、比對不分大小寫
(function(g){
const U=s=>String(s||'').toUpperCase();
function xround(x){var s=x<0?-1:1;return s*Math.floor(Math.abs(x)+0.5+1e-9);}
function base(prev){var L=String(prev).length;return L==5?100000:L==4?10000:L==2?100:L==3?1000:0;}
function isBaseStart(start){return start==='base'||start===true||start==='first';}
function startVal(s,key){if(!s)return 0;const v=s[key];return (s.firstReadBase||isBaseStart(v))?'base':v;}
function delta(prev,cur,start){if(start&&!(+prev)&&+cur)prev=isBaseStart(start)?+cur:+start;var d=cur-prev;return d<0?base(prev)-1-prev+cur:d;}
// 新錶起始讀數（e1Start／e2Start／w1Start／w2Start）：上月為 0 時視為該起始度數，首段用量不含起始本身；之後月份照常
// firstReadBase 或起始欄為 base：第一次記入的讀數（上月 0）整段當基準，該期用量 0（不限起始剛好 1 度）
// 換錶紀錄：攤位 mReset＝[{k:'e1'|'e2'|'w1'|'w2', ym:讀數年月yyyMM, base:新錶起始度數}]
// 讀數月份 ym 該錶換成新錶，該期用量＝本月讀數−新錶起始度數（不看舊錶上月讀數，也不當跳表）；之後月份照常以上月讀數計算
function mReset(s,key,ym){if(!s||!Array.isArray(s.mReset))return null;const h=s.mReset.find(x=>x&&x.k===key&&+x.ym===+ym);return h?(+h.base||0):null;}
function prevYM(y,m){return m==1?[y-1,12]:[y,m-1];}
// 合併 原始資料 B 與本機異動 L
function merge(B,L){L=L||{};const D=Object.assign({},B);
  const se=L.stall||{},have=new Set((B.stalls||[]).map(s=>U(s.id)));D.stalls=B.stalls.concat((L.stallNew||[]).filter(s=>!have.has(U(s.id)))).map(s=>se[U(s.id)]?Object.assign({},s,se[U(s.id)]):s);
  const rk=new Set((L.rent||[]).map(r=>r[0]+'|'+U(r[1])));D.rents=B.rents.filter(r=>!rk.has(r[0]+'|'+U(r[1]))).concat(L.rent||[]);
  const mk=new Set((L.meter||[]).map(r=>U(r[0])+'|'+r[1]+'|'+r[2]));D.meters=B.meters.filter(r=>!mk.has(U(r[0])+'|'+r[1]+'|'+r[2])).concat(L.meter||[]);
  const pd=new Set(L.payDel||[]),pk=new Set((L.pay||[]).map(p=>p.k));D.pays=B.pays.filter(p=>!pd.has(p.k)&&!pk.has(p.k)).concat((L.pay||[]).filter(p=>!pd.has(p.k)));
  const jd=new Set(L.jrDel||[]),jk=new Set((L.jr||[]).map(j=>j.k));const jo={};(L.jr||[]).forEach(j=>jo[j.k]=j);const jb=new Set(B.jr.map(p=>p.k));D.jr=B.jr.filter(p=>!jd.has(p.k)).map(p=>jk.has(p.k)?jo[p.k]:p).concat((L.jr||[]).filter(p=>!jd.has(p.k)&&!jb.has(p.k)));// L.jr 內與原表同 k 的是「編輯原表流水帳」的覆寫，原地取代原表那筆（順序不變），不會重複（2026-12-30）
  return D;}
// 臨時租格子（編號以「臨時」開頭）：只取「帳單年月＝該筆租金年月」的租金紀錄，以前月份的臨時租不帶入之後月份（2026-12-28 使用者指定）。
function isTmpSlot(id){return /^臨時/.test(String(id||''));}
// 租金：取「年月範圍 ≤ 帳單年月」的最新一筆（當期租金）；若該攤在帳單年月（含）之前沒有任何租金紀錄，月租算 0（水電照算）。
// 對最新一期（115/4）結果與原表 02 J–N 相同。
function periodRents(D,ymk){const R={},F={};const mk=r=>({ym:r[0],name:r[2],type:r[3],day:r[4],mon:r[5],ice:r[6],park:r[7],clean:r[8]});
  D.rents.forEach(r=>{const k=U(r[1]);if(!F[k]||r[0]>F[k].ym)F[k]=mk(r);if(isTmpSlot(k)){if(r[0]==ymk&&!R[k])R[k]=mk(r);}else if(r[0]<=ymk&&(!R[k]||r[0]>R[k].ym))R[k]=mk(r);});
  return R;}
function meterMap(D,y,m){const M={};D.meters.forEach(r=>{if(r[1]==y&&r[2]==m){const k=U(r[0]),o=M[k]||(M[k]=[0,0,0,0,0,0,0,0]);for(let i=0;i<8;i++)o[i]+=+r[3+i]||0;}});return M;}
// 已移除攤位：s.off＝自哪個帳單年月(yyyMM)起不再列入；之前月份照舊計算
// 季節電價：攤位 eS(夏)/eW(冬) 每度單價，eFrom＝自哪個帳單年月(yyyMM)起生效；季節依「水電讀數月份」判斷（與費率取水電本月一致），夏季＝讀數 6–9 月
function isSummer(mm){return mm>=6&&mm<=9;}
function seasonRate(s,y,m,mm){if(!s||!(+s.eS||+s.eW))return null;if(s.eFrom&&y*100+m<+s.eFrom)return null;const v=isSummer(mm)?+s.eS:+s.eW;return v>0?v:null;}
// 電費每月折扣：攤位 eDisc 元／月，eDiscFrom＝自帳單年月(yyyMM)起；電費不到折扣額就全額折抵（不會變負數）
function eDisc(s,y,m,elec){if(!s||!(+s.eDisc>0))return 0;if(s.eDiscFrom&&y*100+m<+s.eDiscFrom)return 0;return Math.max(0,Math.min(+s.eDisc,elec));}
// 用電不另計費（臨時租等）：保留度數，電費應收＝0；eFreeFrom＝自帳單年月起
function isEFree(s,y,m){if(!s||!+s.eFree)return false;if(s.eFreeFrom&&y*100+m<+s.eFreeFrom)return false;return true;}
// 用水不另計費（暫時不計水費等）：保留度數，水費應收＝0（含固定加收）；wFreeFrom＝自帳單年月起
function isWFree(s,y,m){if(!s||!+s.wFree)return false;if(s.wFreeFrom&&y*100+m<+s.wFreeFrom)return false;return true;}
// 固定加收水費：wExtra 元，wExtraFrom／wExtraTo＝帳單年月起迄；wExtraFreq：'m'＝每月，'h'＝每年 4、10 月，'h5'＝每年 5、11 月
const WXFQ={m:'每月',h:'每年 4、10 月',h5:'每年 5、11 月'},WXFQM={m:null,h:[4,10],h5:[5,11]};
function wExtra(s,y,m){if(!s||!(+s.wExtra>0))return 0;const ymk=y*100+m;if(s.wExtraFrom&&ymk<+s.wExtraFrom)return 0;if(s.wExtraTo&&ymk>+s.wExtraTo)return 0;
  let fq=s.wExtraFreq||'m';if(s.wExtraFreqFrom&&ymk<+s.wExtraFreqFrom)fq=s.wExtraFreqPrev||'h';
  const months=WXFQM[fq];if(months&&!months.includes(+m))return 0;return +s.wExtra;}
function isTmp(s){return !!(s&&(+s.tmp||/^臨時/.test(String(s.id||''))));}
// 臨時租編號以手寫臨N為準。nextTmpNo 只當「新增」時的建議值（該帳單月已使用的最大臨N＋1），可改，也可在同月結帳後從臨1重新開始。
function tmpNo(id){const m=/^臨時(\d+)$/.exec(String(id||''));return m?+m[1]:0;}
function parseTmpId(s){const t=String(s||'').trim();const m=/^(?:臨時|臨)?\s*0*(\d+)$/.exec(t);return m?('臨時'+(+m[1])):'';}
function isTmpUsed(r){return !!(r&&(r[2]||+r[4]||+r[5]||+r[6]||+r[7]||+r[8]));}
function nextTmpNo(D,y,m){const ymk=y*100+m;let mx=0;(D.rents||[]).forEach(r=>{const n=tmpNo(r[1]);if(n&&+r[0]===ymk&&isTmpUsed(r)&&n>mx)mx=n;});return mx+1;}
function ruleLabels(s){const a=[];if(!s)return a;if(isTmp(s))a.push('臨時租');if(+s.eFree)a.push('用電不另計費');
  if(+s.wFree)a.push('用水不另計費');
  if(+s.eDisc)a.push('電費折 '+(+s.eDisc)+'/月');if(+s.eS||+s.eW)a.push('季節電價');
  if(+s.wExtra)a.push('加收水費 '+(+s.wExtra)+'（'+(WXFQ[s.wExtraFreq||'m']||s.wExtraFreq)+'）');
  if(s.firstReadBase||[s.e1Start,s.e2Start,s.w1Start,s.w2Start].some(isBaseStart))a.push('第一次抄表視為起始讀數，不計費');
  [['e1','電錶1',s.e1Start],['e2','電錶2',s.e2Start],['w1','水錶1',s.w1Start],['w2','水錶2',s.w2Start]].forEach(x=>{if(!isBaseStart(x[2])&&+x[2])a.push(x[1]+'起始 '+x[2]+' 度不計');});
  if(Array.isArray(s.mReset))s.mReset.forEach(x=>{const nm={e1:'電錶1',e2:'電錶2',w1:'水錶1',w2:'水錶2'}[x.k]||x.k;a.push(nm+' '+Math.floor(+x.ym/100)+'/'+(+x.ym%100)+' 換錶，新錶起始 '+(+x.base||0)+' 度');});
  if(s.wq&&s.wq!='h')a.push(WQN[s.wq]||('水錶 '+s.wq));if(s.ph)a.push('電錶要拍照');return a;}
// 抄表排程：電錶每月 28 號全部抄；水錶 wq：'h'＝每年 4、10 月（預設），'q'＝每季 1、4、7、10 月，'m'＝每月
const WQ={h:[4,10],q:[1,4,7,10],m:[1,2,3,4,5,6,7,8,9,10,11,12]},WQN={h:'半年（4、10 月）',q:'每季（1、4、7、10 月）',m:'每月'};
function waterDue(s,mm){return (WQ[(s&&s.wq)||'h']||WQ.h).includes(+mm);}
function isOff(s,y,m){return !!(s&&s.off&&+s.off<=y*100+m);}
// 已收款比對：加總「攤位＋目前承租人」與「攤位＋當月承租人」的繳款；姓名相同（不分大小寫）時只算一次，不重複計算
function paidEither(paid,id,cur,mon){const a=U(cur),b=U(mon||'');let v=paid[id+'|'+a]||0;if(b&&b!==a)v+=paid[id+'|'+b]||0;return v;}
function compute(D,y,m){y=y||D.ym[0];m=m||D.ym[1];
  const [my,mm]=prevYM(y,m),[py,pm]=prevYM(my,mm);// 水電本月=帳單上月，水電上月=帳單上上月；費率取水電本月
  const A=meterMap(D,py,pm),Bm=meterMap(D,my,mm),RT=periodRents(D,y*100+m),Z=[0,0,0,0,0,0,0,0];
  const paid={},paidId={},hist={},pk=y+'|'+m;
  D.pays.forEach(p=>{const st=U(p.st);(hist[st]=hist[st]||[]).push(p);if(String(p.y)+'|'+String(p.m)===pk){const k=st+'|'+U(p.nm),a=+p.amt||0;paid[k]=(paid[k]||0)+a;paidId[st]=(paidId[st]||0)+a;}});
  // 臨時攤位＝每月重複使用的格子：租客名稱取「該帳單年月的租金紀錄」，已收＝該格當月所有繳費（不比對名稱，名稱每月不同）
  return D.stalls.filter(s=>!isOff(s,y,m)).map(s=>{const id=U(s.id),r=RT[id]||{day:0,mon:0,ice:0,park:0,clean:0},a=A[id]||Z,b=Bm[id]||Z,tp=isTmp(s);
    const s0=s;if(tp&&RT[id])s=Object.assign({},s,{name:RT[id].name||''});else if(isTmpSlot(id)&&!RT[id])s=Object.assign({},s,{name:''});// 臨時租格子本月沒有租金紀錄＝本月沒有這筆臨時租，不用建檔名稱（可能是以前月份的）
    const rY=my*100+mm,rs=k=>mReset(s,k,rY);
    let e1=delta(a[0],b[0],startVal(s,'e1Start')),e2=delta(a[2],b[2],startVal(s,'e2Start')),w1=delta(a[4],b[4],startVal(s,'w1Start')),w2=delta(a[6],b[6],startVal(s,'w2Start'));if(rs('e1')!=null)e1=b[0]-rs('e1');if(rs('e2')!=null)e2=b[2]-rs('e2');if(rs('w1')!=null)w1=b[4]-rs('w1');if(rs('w2')!=null)w2=b[6]-rs('w2');const R={e1:b[1],e2:b[3],w1:b[5],w2:b[7]};const sr=seasonRate(s,y,m,mm);if(sr!=null){if(e1||b[1])R.e1=sr;if(e2||b[3])R.e2=sr;}
    const o={st:s0,id:s.id,name:s.name,tel:s.tel,note:s.note,rent:r,read:{e1:[a[0],b[0],e1],e2:[a[2],b[2],e2],w1:[a[4],b[4],w1],w2:[a[6],b[6],w2]},rate:R,
      elecGross:xround(R.e1*e1+R.e2*e2),sr:sr,waterGross:xround(R.w1*w1+R.w2*w2),hist:hist[id]||[],mY:[my,mm],pY:[py,pm],tmp:tp,rules:ruleLabels(s)};
    o.eDisc=eDisc(s,y,m,o.elecGross);o.eFree=isEFree(s,y,m)?1:0;o.elec=o.eFree?0:o.elecGross-o.eDisc;
    o.wExtra=wExtra(s,y,m);o.wFree=isWFree(s,y,m)?1:0;o.water=o.wFree?0:o.waterGross+o.wExtra;o.paid=tp?(paidId[id]||0):paidEither(paid,id,s.name,RT[id]&&RT[id].name);// 固定攤位：目前承租人或當月承租人（當月租金紀錄姓名）的繳款都算已收；兩者相同只算一次（2026-12-28 使用者決定）
    if(!s.name){o.due=null;o.bal=null;o.ar=false;return o;}
    o.due=xround(r.mon+r.ice+r.park+r.clean+r.day)+o.elec+o.water;o.bal=o.due-o.paid;o.ar=o.due!==0;return o;});}
// 日帳流水帳：D 損益項目、I 年月、K 金額計算
function journal(D){const cat=D.lk.cat||{};return D.jr.map(j=>{const pl=j.j==='1'?'收入':j.j==='2'?'支出':(cat[j.cat]||'');const ds=String(j.date||'');const pm=String(j.pym||'');
  // 歸屬年月：預設依日期；月底結帳後的收支可另設 pym（西元 YYYYMM）指定歸屬年月，日期保留原入帳日（2026-12-30 使用者指示）
  const ym=/^\d{6}$/.test(pm)?pm.slice(0,4)+'年'+pm.slice(4,6)+'月':(ds?ds.slice(0,4)+'年'+ds.slice(4,6)+'月':'');
  return Object.assign({},j,{pl:pl,ym:ym,signed:/支出$/.test(pl)?-(+j.amt||0):(+j.amt||0)});});}
// 損益（應收制）：C2:C9 各項加總 + 流水帳當月營業支出/營業收入
function pnl(D,y,m){const R=compute(D,y,m).filter(o=>o.ar);const S=k=>R.reduce((a,o)=>a+(+o.rent[k]||0),0);
  const inc={總租金:S('mon'),總清潔費:S('clean'),總停車:S('park'),總冰庫:S('ice'),總臨租:S('day'),總電費:R.reduce((a,o)=>a+o.elec,0),總水費:R.reduce((a,o)=>a+o.water,0)};
  inc.合計=Object.values(inc).reduce((a,b)=>a+b,0);const ym=(y+1911)+'年'+String(m).padStart(2,'0')+'月';
  const J=journal(D).filter(j=>j.ym===ym);const exp=J.filter(j=>j.pl==='營業支出').reduce((a,j)=>a+j.signed,0),oth=J.filter(j=>j.pl==='營業收入').reduce((a,j)=>a+j.signed,0);
  return {inc:inc,exp:exp,oth:oth,total:inc.合計+exp+oth,jr:J,ym:ym};}
// 水電錶歷史與異常：每個讀數月份一列；上月＝前一個日曆月讀數（缺月時帳單會當 0）
const MK=[['e1','電錶1',0],['e2','電錶2',2],['w1','水錶1',4],['w2','水錶2',6]];
function med(a){a=a.filter(x=>x>0).sort((x,y)=>x-y);if(!a.length)return 0;const h=a.length>>1;return a.length%2?a[h]:(a[h-1]+a[h])/2;}
function allYM(D){const s=new Set();D.meters.forEach(r=>s.add(r[1]*100+ +r[2]));return [...s].sort((a,b)=>a-b);}
function meterHist(D,id,yms){const k=U(id);yms=yms||allYM(D);const by={},cnt={};
  D.meters.forEach(r=>{if(U(r[0])!==k)return;const ym=r[1]*100+ +r[2];cnt[ym]=(cnt[ym]||0)+1;const o=by[ym]||(by[ym]=[0,0,0,0,0,0,0,0,r[11]||'']);for(let i=0;i<8;i++)o[i]+=+r[3+i]||0;});
  const have=yms.filter(y=>by[y]);if(!have.length)return {rows:[],meters:[]};
  const used=MK.filter(m=>have.some(y=>by[y][m[2]]));
  const rentRec=D.rents.filter(r=>U(r[1])===k);
  const billed=ym=>{const [y,m]=[Math.floor(ym/100),ym%100],b=m==12?(y+1)*100+1:ym+1;let best=null;rentRec.forEach(r=>{if(r[0]<=b&&(!best||r[0]>best[0]))best=r;});return !!best&&[4,5,6,7,8].some(i=>+best[i]>0);};
  const first=have[0],last=have[have.length-1],rows=[];let lastRead={};
  yms.filter(y=>y>=first&&y<=last).forEach((ym,i,arr)=>{const cur=by[ym],pv=i?by[arr[i-1]]:null,row={ym,y:Math.floor(ym/100),m:ym%100,miss:!cur,note:cur?cur[8]:'',dup:(cnt[ym]||0)>1,v:{},flags:[]};
    if(!cur){row.flags.push(['缺月','這個月份沒有任何水電讀數']);rows.push(row);return;}
    if(row.dup)row.flags.push(['重複','同一月份有 '+cnt[ym]+' 筆讀數，計算時被加總']);
    used.forEach(([key,nm,ix])=>{const c=cur[ix],rate=cur[ix+1],p=pv?pv[ix]:(i?0:null);const o={cur:c,prev:p,rate};
      if(c<0||rate<0)row.flags.push(['負值',nm+' 讀數或費率為負']);
      const rst=mReset(D.stalls.find(x=>U(x.id)===k),key,ym);
      if(p!=null||rst!=null){o.use=rst!=null?c-rst:delta(p,c);o.fee=xround(o.use*rate);
        if(rst!=null)row.flags.push(['換錶',nm+' 本月換新錶（新錶起始 '+rst+' 度），用量 '+o.use+' 度，不當跳表']);
        else{
        if(!pv&&lastRead[key]!=null)row.flags.push(['上月不符',nm+' 前一月缺讀數，帳單上月以 0 計（最後讀數 '+lastRead[key]+'）']);
        if(c<p){const bs=base(p);if(bs&&p>=bs*0.9&&o.use<bs*0.2)row.flags.push(['跳表',nm+' '+p+' → '+c+'，滿表歸零，系統算 '+o.use+' 度（舊算法少 1 度）']);else row.flags.push(['倒退',nm+' '+p+' → '+c+'，讀數變小，系統當跳表算成 '+o.use+' 度']);}
        if(o.use<0)row.flags.push(['負值',nm+' 算出用量 '+o.use+' 度']);
        if(o.use>0&&!rate)row.flags.push(['費率0',nm+' 有用量但費率為 0']);}}
      if(c)lastRead[key]=c;row.v[key]=o;});
    rows.push(row);});
  used.forEach(([key,nm])=>{const us=rows.filter(r=>!r.miss&&r.v[key]&&r.v[key].use!=null&&r.v[key].prev!=null&&r.v[key].cur>=r.v[key].prev).map(r=>r.v[key].use),md=med(us);
    let z=0;rows.forEach((r,i)=>{const o=r.v[key];if(!o||o.use==null)return;
      if(md>0&&o.use>3*md&&o.use-md>=20&&!r.flags.some(f=>(f[0]=='倒退'||f[0]=='跳表')&&f[1].startsWith(nm)))r.flags.push(['暴增',nm+' 用量 '+o.use+' 度，是中位數 '+md+' 的 '+(o.use/md).toFixed(1)+' 倍']);
      const isW=key[0]=='w';if(o.use===0&&o.cur>0&&us.length&&us.filter(x=>x>0).length>=us.length/2&&billed(r.ym)){z++;if(!isW||z==3)r.flags.push(['零用量',nm+(isW?' 連續 3 個月':'')+' 用量 0 但本攤有計租']);}else z=0;});});
  return {rows,meters:used.map(m=>m[0]),names:used.map(m=>m[1])};}
g.MarketCalc={isOff,eDisc,isEFree,isWFree,wExtra,isTmp,tmpNo,parseTmpId,isTmpUsed,nextTmpNo,ruleLabels,mReset,WXFQ,waterDue,WQ,WQN,isSummer,seasonRate,compute,merge,journal,pnl,xround,delta,startVal,isBaseStart,prevYM,meterHist,allYM};
})(typeof window!=='undefined'?window:globalThis);
