/* Forethought engine — shared by the LINE bot (Google Apps Script) and the LIFF web app.
   Plain JavaScript, no browser or Google APIs. Edit here, then paste the same file into Apps Script as Engine.gs. */
const uid=()=>Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-5);
const DAY=864e5;
const keyOf=l=>String(l||'').toLowerCase().replace(/ล็อค/g,'ล็อก').replace(/[()\/,.\-–—'’]/g,' ').replace(/\b(the|a|an|your|my|and|of|to|for|with)\b/g,' ').replace(/[^a-z0-9\u0E00-\u0E7F ]+/g,'').replace(/\s+/g,' ').trim();
const cap=s=>s?s.charAt(0).toUpperCase()+s.slice(1):s;
const pl=(n,w,p)=>n+' '+(n===1?w:(p||w+'s'));
const str=(x,n)=>String(x==null?'':x).replace(/\s+/g,' ').trim().slice(0,n);
const clean=o=>JSON.parse(JSON.stringify(o));

/* ===== clock (supports a labelled simulated date for the demo) ===== */
let S=null;
const off=()=>0;
const nowTs=()=>Date.now()+off()*DAY;
const now=()=>new Date(nowTs());
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const pYmd=s=>{const a=String(s).split('-').map(Number);return new Date(a[0],a[1]-1,a[2]);};
const todayY=()=>ymd(now());
const addD=(s,n)=>{const d=pYmd(s);d.setDate(d.getDate()+n);return ymd(d);};
const dd=(a,b)=>Math.round((pYmd(b)-pYmd(a))/DAY);
const WD=['อาทิตย์','จันทร์','อังคาร','พุธ','พฤหัสบดี','ศุกร์','เสาร์'];
const WDS=['อา.','จ.','อ.','พ.','พฤ.','ศ.','ส.'];
const MO=['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];
const MOS=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
const shortD=s=>{const d=pYmd(s);return WDS[d.getDay()]+' '+d.getDate()+' '+MOS[d.getMonth()];};
const relD=s=>{if(!s)return 'เมื่อไหร่ก็ได้';const k=dd(todayY(),s);return k===0?'วันนี้':k===1?'พรุ่งนี้':k===-1?'เมื่อวาน':shortD(s);};
const longD=d=>'วัน'+WD[d.getDay()]+'ที่ '+d.getDate()+' '+MO[d.getMonth()];
const hm=t=>{const d=new Date(t);return pad(d.getHours())+':'+pad(d.getMinutes());};
const dOf=t=>ymd(new Date(t));
const whenTs=t=>relD(dOf(t))+' '+hm(t)+' น.';
const tsAt=(day,h,m)=>{const d=pYmd(day);d.setHours(h,m,0,0);return d.getTime();};
const dateOnly=t=>{const d=new Date(t);return d.getDate()+' '+MOS[d.getMonth()];};
const absD=t=>dateOnly(t)+' เวลา '+hm(t)+' น.';

/* ===== reading dates and activities from plain text (Thai + English) ===== */
const MON={jan:0,feb:1,mar:2,apr:3,may:4,jun:5,jul:6,aug:7,sep:8,sept:8,oct:9,nov:10,dec:11};
const WDN={sunday:0,sun:0,monday:1,mon:1,tuesday:2,tue:2,tues:2,wednesday:3,wed:3,thursday:4,thu:4,thur:4,thurs:4,friday:5,fri:5,saturday:6,sat:6};
const THW=[['จันทร์',1],['อังคาร',2],['พุธ',3],['พฤหัส',4],['ศุกร์',5],['เสาร์',6],['วันอาทิตย์',0]];
const THN=[['สิบเอ็ด',11],['สิบสอง',12],['สิบ',10],['หนึ่ง',1],['สอง',2],['สาม',3],['สี่',4],['ห้า',5],['หก',6],['เจ็ด',7],['แปด',8],['เก้า',9]];
function thNum(t){t=String(t).replace(/บ่ายโมง/g,'บ่าย 1 โมง').replace(/เที่ยงครึ่ง/g,'12.30');
  for(const [w,n] of THN){t=t.replace(new RegExp('(บ่าย|ตี)\\s*'+w,'g'),'$1 '+n).replace(new RegExp(w+'\\s*(โมง|ทุ่ม)','g'),n+' $1');}return t;}
const TNUM='(?:หนึ่ง|สอง|สาม|สี่|ห้า|หก|เจ็ด|แปด|เก้า|ยี่)?สิบ(?:เอ็ด|หนึ่ง|สอง|สาม|สี่|ห้า|หก|เจ็ด|แปด|เก้า)?|หนึ่ง|สอง|สาม|สี่|ห้า|หก|เจ็ด|แปด|เก้า';
function thWordNum(w){if(/^\d+$/.test(w))return +w;const U={'หนึ่ง':1,'เอ็ด':1,'สอง':2,'ยี่':2,'สาม':3,'สี่':4,'ห้า':5,'หก':6,'เจ็ด':7,'แปด':8,'เก้า':9};
  const m=w.match(/^(หนึ่ง|สอง|ยี่|สาม|สี่|ห้า|หก|เจ็ด|แปด|เก้า)?สิบ(.*)$/);if(m)return (m[1]?U[m[1]]:1)*10+(m[2]?U[m[2]]||0:0);return U[w]||0;}
const REL_RE=new RegExp('(?:อีก\\s*(?:สัก)?\\s*(\\d{1,3}|'+TNUM+')?\\s*(นาที|ชั่วโมง|ชม\\.?|วัน)\\s*(ครึ่ง)?|อีก\\s*ครึ่ง\\s*ชั่วโมง|\\bin\\s+(\\d{1,3}|an?|half an?)\\s*(min(?:ute)?s?|hours?|hrs?|days?)\\b)','i');
function relTime(t){const m=String(t).match(REL_RE);if(!m)return null;
  if(/ครึ่ง\s*ชั่วโมง/.test(m[0])&&!m[2])return {at:nowTs()+30*6e4};
  let n,u;if(m[2]){n=m[1]?thWordNum(m[1]):1;u=m[2];}else{n=/half/i.test(m[4])?0.5:/^an?$/i.test(m[4])?1:+m[4];u=m[5];}
  if(!n)return null;if(m[3])n+=0.5;
  if(/วัน|day/i.test(u))return {days:Math.round(n)};
  const min=/นาที|min/i.test(u)?n:n*60;if(min>24*60)return null;return {at:nowTs()+Math.round(min*6e4)};}
/* repeating: {k:'d'} every day · {k:'w',days:[1..]} on weekdays listed · {k:'m',dom:5} every month on the 5th */
function parseRepeat(text){const t=' '+thNum(String(text).toLowerCase())+' ';let m;
  if(/ทุกวันธรรมดา|ทุก\s*วันทำงาน|จันทร์\s*(ถึง|-|–)\s*ศุกร์|\bweekdays\b|every weekday/.test(t))return {k:'w',days:[1,2,3,4,5]};
  if(/ทุก\s*(วัน)?\s*เสาร์\s*(-|–|ถึง|กับ|และ)?\s*(วัน)?อาทิตย์|ทุก\s*(วัน)?หยุด|ทุกสุดสัปดาห์|\bweekends\b|every weekend/.test(t))return {k:'w',days:[6,0]};
  if((m=t.match(/ทุก\s*(?:เดือน)?\s*วันที่\s*(\d{1,2})/))||(m=t.match(/every month on the (\d{1,2})/)))return {k:'m',dom:Math.min(31,+m[1])};
  const i=t.search(/ทุก\s*(วัน)?\s*(จันทร์|อังคาร|พุธ|พฤหัส|ศุกร์|เสาร์)|ทุกวันอาทิตย์/);
  if(i>=0){const r=t.slice(i),days=[];[['จันทร์',1],['อังคาร',2],['พุธ',3],['พฤหัส',4],['ศุกร์',5],['เสาร์',6],['อาทิตย์',0]].forEach(([w,n])=>{if(r.includes(w)&&!days.includes(n))days.push(n);});return {k:'w',days};}
  if((m=t.match(/every ((?:(?:mon|tues|tue|wednes|wed|thurs|thu|fri|satur|sat|sun)(?:day)?s?(?:,|\s|and)*)+)/))){const days=[];m[1].replace(/(mon|tue|wed|thu|fri|sat|sun)/g,(x,d)=>{const n=['sun','mon','tue','wed','thu','fri','sat'].indexOf(d);if(!days.includes(n))days.push(n);});if(days.length)return {k:'w',days};}
  if(/ทุกวัน|ทุกเช้า|ทุกเที่ยง|ทุกเย็น|ทุกคืน|ทุกค่ำ|\bevery ?day\b|\bdaily\b|every (morning|evening|night)/.test(t))return {k:'d'};
  if(/ทุกสัปดาห์|ทุกอาทิตย์|\bweekly\b|every week/.test(t))return {k:'w',days:[pYmd(todayY()).getDay()]};
  if(/ทุกเดือน|\bmonthly\b|every month/.test(t))return {k:'m',dom:pYmd(todayY()).getDate()};
  return null;}
const REP_RE=/ทุกวันธรรมดา|ทุก\s*วันทำงาน|ทุก\s*(?:วัน)?\s*เสาร์\s*(?:-|–|ถึง|กับ|และ)?\s*(?:วัน)?อาทิตย์|ทุก\s*(?:วัน)?หยุด|ทุกสุดสัปดาห์|ทุก\s*(?:เดือน)?\s*วันที่\s*\d{1,2}|ทุก\s*(?:วัน)?\s*(?:(?:จันทร์|อังคาร|พุธ|พฤหัสบดี|พฤหัส|ศุกร์|เสาร์|อาทิตย์)\s*(?:,|กับ|และ|-)?\s*)+|ทุกวัน|ทุกเช้า|ทุกเที่ยง|ทุกเย็น|ทุกคืน|ทุกค่ำ|ทุกสัปดาห์|ทุกอาทิตย์|ทุกเดือน|\bevery ?day\b|\bdaily\b|\bweekly\b|\bmonthly\b|every (?:weekday|weekend|week|month|morning|evening|night)|every (?:(?:mon|tues|tue|wednes|wed|thurs|thu|fri|satur|sat|sun)(?:day)?s?(?:,|\s|and)*)+/gi;
function repDefaultTime(text){const t=String(text);return /ทุกเช้า|every morning|ตอนเช้า/.test(t)?'07:00':/ทุกเที่ยง|ตอนเที่ยง/.test(t)?'12:00':/ทุกเย็น|every evening|ตอนเย็น/.test(t)?'18:00':/ทุกคืน|ทุกค่ำ|ก่อนนอน|every night/.test(t)?'21:00':'08:00';}
function repMatch(r,d){const x=pYmd(d);if(r.k==='d')return true;if(r.k==='w')return (r.days||[]).includes(x.getDay());
  if(r.k==='m'){const last=new Date(x.getFullYear(),x.getMonth()+1,0).getDate();return x.getDate()===Math.min(r.dom,last);}return false;}
function nextOcc(r,time,after){let d=ymd(new Date(after));for(let i=0;i<400;i++,d=addD(d,1))if(repMatch(r,d)&&evTime({date:d,time})>after)return d;return null;}
function repLabel(r,time){if(!r)return '';const tm=time?' '+time+' น.':'';
  if(r.k==='d')return 'ทุกวัน'+tm;if(r.k==='m')return 'ทุกเดือนวันที่ '+r.dom+tm;
  const ds=(r.days||[]).slice().sort((a,b)=>((a+6)%7)-((b+6)%7));
  if(ds.join()==='1,2,3,4,5')return 'ทุกวันธรรมดา (จ.–ศ.)'+tm;if(ds.join()==='6,0')return 'ทุกเสาร์–อาทิตย์'+tm;
  return 'ทุกวัน'+ds.map(d=>WD[d]).join(', ')+tm;}
const repPerMonth=r=>!r?0:r.k==='d'?30:r.k==='m'?1:Math.round((r.days||[]).length*4.3);
function syncRepeats(st,t){const out=[];(st.notes||[]).forEach(n=>{if(!n.rep||n.done||!n.date)return;const occ=evTime(n);
  if(!(n.remSent||occ+GRACE<t))return;const d=nextOcc(n.rep,n.time,Math.max(occ,t));if(!d)return;
  n.date=d;n.remSent=false;delete n.remSeen;delete n.remAt;(n.items||[]).forEach(i=>{i.packed=false;});out.push(n);});return out;}
const snzDue=(n,t)=>!n.done&&!!n.snz&&t>=n.snz;
function logDone(n,t){n.log=(n.log||[]).concat(t).slice(-60);}
function repFind(notes,q){const w=didWords(q);if(!w.length)return null;
  return (notes||[]).filter(n=>n.rep&&!n.done).find(n=>{const k=keyOf(n.title);return w.every(x=>k.includes(x));})||null;}
function parseWhen(text){
  const t=' '+thNum(String(text).toLowerCase())+' ',base=todayY();let date=null,time='',part='',m;
  const nextW=w=>{const c=pYmd(base).getDay();let k=(w-c+7)%7;if(k===0)k=7;return addD(base,k);};
  const rel=relTime(t);if(rel&&rel.at){const d=new Date(rel.at);return {date:ymd(d),time:pad(d.getHours())+':'+pad(d.getMinutes()),part:'',at:rel.at};}
  if(rel&&rel.days)date=addD(base,rel.days);
  if(date);else if(/day after tomorrow|มะรืน/.test(t))date=addD(base,2);
  else if(/\b(tomorrow|tmr|tmrw)\b|พรุ่งนี้/.test(t))date=addD(base,1);
  else if(/\b(today|tonight)\b|this (morning|afternoon|evening)|วันนี้|คืนนี้|เย็นนี้|เช้านี้/.test(t))date=base;
  if(!date&&/เสาร์อาทิตย์|สุดสัปดาห์|\bweekend\b/.test(t)){const c=pYmd(base).getDay();date=(c===6||c===0)?base:addD(base,6-c);}
  if(!date&&(m=t.match(/\b(sunday|monday|tuesday|wednesday|thursday|friday|saturday|sun|mon|tues|tue|wed|thurs|thur|thu|fri|sat)\b/)))date=nextW(WDN[m[1]]);
  if(!date)for(const [w,n] of THW)if(t.includes(w)){date=nextW(n);break;}
  if(!date){let day=null,mon=null;
    if((m=t.match(/\b(\d{1,2})(?:st|nd|rd|th)?\s+(jan|feb|mar|apr|may|jun|jul|aug|sept|sep|oct|nov|dec)[a-z]*\b/))){day=+m[1];mon=MON[m[2]];}
    else if((m=t.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sept|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?\b/))){day=+m[2];mon=MON[m[1]];}
    else{for(let i=0;i<12;i++){const r=new RegExp('(\\d{1,2})\\s*(?:'+MO[i]+'|'+MOS[i].replace(/\./g,'\\.')+')');if((m=t.match(r))){day=+m[1];mon=i;break;}}}
    if(day&&day<=31){const b=pYmd(base);let d=new Date(b.getFullYear(),mon,day);if(d.getTime()<b.getTime()-7*DAY)d=new Date(b.getFullYear()+1,mon,day);date=ymd(d);}}
  const H=h=>pad(h)+':00';
  if((m=t.match(/\b(\d{1,2})[:.](\d{2})\s*(am|pm|a\.m\.|p\.m\.)?/))){let h=+m[1];const mi=+m[2];if(m[3]){if(/p/.test(m[3])&&h<12)h+=12;if(/a/.test(m[3])&&h===12)h=0;}if(h<24&&mi<60)time=pad(h)+':'+pad(mi);}
  if(!time&&(m=t.match(/บ่าย\s*(\d{1,2})/))){const h=+m[1];if(h<=6)time=H(h+12);}
  if(!time&&(m=t.match(/ตี\s*(\d{1,2})/))){const h=+m[1];if(h<=6)time=H(h);}
  if(!time&&(m=t.match(/(\d{1,2})\s*ทุ่ม/))){const h=+m[1];if(h<=5)time=H(h+18);}
  if(!time&&(m=t.match(/(\d{1,2})\s*โมงเย็น/))){const h=+m[1];if(h<12)time=H(h+12);}
  if(!time&&(m=t.match(/(\d{1,2})\s*โมง(เช้า)?/))){let h=+m[1];if(!m[2]&&h>=1&&h<=6)h+=12;if(h<24)time=H(h);}
  if(time&&time.endsWith(':00')&&/(โมง(เช้า|เย็น)?|ทุ่ม|บ่าย\s*\d{1,2}|ตี\s*\d{1,2})\s*ครึ่ง/.test(t))time=time.slice(0,3)+'30';
  if(!time&&/เที่ยงวัน|ตอนเที่ยง|\bnoon\b/.test(t))time='12:00';
  if(!time&&(m=t.match(/\b(\d{1,2})\s*(am|pm|a\.m\.|p\.m\.)/))){let h=+m[1];if(/p/.test(m[2])&&h<12)h+=12;if(/a/.test(m[2])&&h===12)h=0;if(h<24)time=H(h);}
  if(!time&&(m=t.match(/\bat (\d{1,2})\b(?![:.\d])(?!\s*(st|nd|rd|th|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec))/))){let h=+m[1];if(h>=1&&h<=6)h+=12;if(h<24)time=H(h);}
  if(/morning|เช้า/.test(t))part='ช่วงเช้า';else if(/afternoon|บ่าย/.test(t))part='ช่วงบ่าย';else if(/evening|tonight|เย็น|ค่ำ|คืนนี้/.test(t))part='ช่วงเย็น';
  return {date,time,part};
}
const ACTS={
  presentation:{label:'พรีเซนต์',kw:/present|pitch|slides|พรีเซน|นำเสนอ|สไลด์/},
  exam:{label:'สอบ',kw:/\b(exam|exams|midterm|quiz|test)\b|final exam|สอบ|มิดเทอม|ไฟนอล/},
  interview:{label:'สัมภาษณ์งาน',kw:/interview|สัมภาษณ์/},
  bank:{label:'ไปธนาคาร',kw:/\bbank|passbook|ธนาคาร|แบงก์|แบงค์|สมุดบัญชี/},
  trip:{label:'เดินทาง',kw:/\btrip\b|travel|flight|airport|vacation|holiday|overnight|hotel|เที่ยว|ทริป|เดินทาง|ต่างจังหวัด|ค้างคืน|สนามบิน|ขึ้นเครื่อง/},
  return:{label:'คืนของ',kw:/\breturn|give back|hand back|ไปคืน|เอาคืน|คืนของ|คืนหนังสือ|คืนเงิน|คืนให้|^คืน(?!นี้)/},
  appointment:{label:'นัดหมาย',kw:/doctor|dentist|clinic|hospital|appointment|check-?up|หมอ|ทำฟัน|โรงพยาบาล|คลินิก|ตรวจสุขภาพ/},
  sport:{label:'ออกกำลังกาย',kw:/\bgym\b|workout|yoga|swim|running|badminton|ยิม|ฟิตเนส|ออกกำลัง|ว่ายน้ำ|วิ่ง|โยคะ|แบด/},
  work:{label:'งานและประชุม',kw:/meeting|office|client|\bshift\b|ประชุม|ทำงาน|ออฟฟิศ|ลูกค้า/},
  social:{label:'นัดสังสรรค์',kw:/party|birthday|dinner|wedding|concert|งานเลี้ยง|วันเกิด|งานแต่ง|ปาร์ตี้|คอนเสิร์ต|กินข้าวกับ/},
  class:{label:'วันไปเรียน',kw:/university|\buni\b|class|lecture|campus|\blab\b|มหาลัย|มหาวิทยาลัย|เรียน|คลาส|เลคเชอร์/},
  other:{label:'อื่น ๆ',kw:null}
};
const ACT_ORDER=['presentation','exam','interview','bank','trip','return','appointment','sport','work','social','class'];
const customActs=()=>(S&&S.customActs)||[];
const actLabel=k=>{if(ACTS[k])return ACTS[k].label;const c=customActs().find(x=>'c_'+x.id===k);return c?c.name:'อื่น ๆ';};
const actList=()=>Object.keys(ACTS).filter(k=>k!=='other').map(k=>[k,ACTS[k].label]).concat(customActs().map(c=>['c_'+c.id,c.name]),[['other','อื่น ๆ']]);
const detectAct=text=>{const t=String(text).toLowerCase().trim();
  for(const c of customActs())if((c.words||[]).some(w=>w&&t.includes(String(w).toLowerCase())))return 'c_'+c.id;
  for(const k of ACT_ORDER)if(ACTS[k].kw.test(t))return k;return 'other';};
const TH_WHEN=/(วันนี้|คืนนี้|พรุ่งนี้|มะรืนนี้|มะรืน|เสาร์อาทิตย์นี้|เสาร์อาทิตย์|สุดสัปดาห์นี้|สุดสัปดาห์|(วัน)?(จันทร์|อังคาร|พุธ|พฤหัสบดี|พฤหัส|ศุกร์|เสาร์|อาทิตย์)(นี้|หน้า)?|(ตอน)?(เช้า|บ่าย|เย็น)(นี้)?|(บ่าย\s*)?\d{1,2}\s*(โมง(เช้า|เย็น)?|ทุ่ม)|\d{1,2}[:.]\d{2}\s*(น\.)?|(ตอน)?เที่ยง(วัน)?)/g;
function titleFrom(text){
  let s=thNum(String(text).trim()).replace(/[.!?]+$/,'');
  s=s.replace(REP_RE,' ').replace(/ก่อนนอน/g,' ').replace(/(\d{1,2}\s*(โมง(เช้า|เย็น)?|ทุ่ม)|(บ่าย|ตี)\s*\d{1,2}(\s*โมง)?)\s*ครึ่ง/g,' ').replace(new RegExp(REL_RE.source,'gi'),' ').replace(/(ช่วย)?เตือน(ฉัน|ชั้น|เรา|หน่อย|ด้วย|ที|นะ)*\s*(ว่า|ให้)?|อย่าลืม|remind me( to)?/gi,' ');
  s=s.replace(/(บ่าย|ตี)\s*\d{1,2}(\s*โมง)?/g,' ').replace(TH_WHEN,' ').replace(/^\s*(ตอน|เวลา)\s*/,'');
  s=s.replace(/\b(day after tomorrow|tomorrow|today|tonight|this weekend|this (morning|afternoon|evening)|(on |this |next )?(sunday|monday|tuesday|wednesday|thursday|friday|saturday)|morning|afternoon|evening)\b/gi,'');
  s=s.replace(/\bat \d{1,2}([:.]\d{2})?\s*(am|pm)?/gi,'').replace(/\d{1,2}[:.]\d{2}\s*(am|pm)?/gi,'');
  s=s.replace(/^\s*(i('m| am)\s+(going|having)\s+|i\s+(have|need to|must|will|got|'ve got)\s+(a |an )?|i\s+)/i,'');
  s=s.replace(/^\s*(ฉัน|เรา|ชั้น|เค้า)?\s*(มี|ต้อง|จะ)\s*/,'');
  s=s.replace(/^(a|an)\s+/i,'').replace(/\s{2,}/g,' ').replace(/\s+(on|at|in|this|next)\s*$/i,'').trim();
  return cap((s||String(text).trim()).slice(0,60));
}
function explicitItems(text){
  const out=[],seen=new Set(),t=String(text);let m;
  const add=(label,kind)=>{label=cap(str(label,80).replace(/[.,;!?]+$/,''));const k=keyOf(label);if(label.length>1&&!seen.has(k)){seen.add(k);out.push({label,kind});}};
  const stop='(?=\\s+(?:on|at|by|before|this|next|tomorrow|today|tonight)\\b|[.,;!?]|$)';
  if((m=t.match(/เอา(.+?)ไปคืน(?:ให้)?\s*([^\s,.]*)/)))add(m[1].trim()+(m[2]?' (คืน'+m[2]+')':''),'bring');
  else if((m=t.match(new RegExp("\\breturn(?:ing)?\\s+(?:a |an |the |my |his |her |their |our )?([^.,;!?]+?)\\s+(?:to|for)\\s+(?:my |our |the )?([^.,;!?]+?)"+stop,'i'))))add(m[1]+' for '+m[2],'bring');
  else if((m=t.match(new RegExp("\\breturn(?:ing)?\\s+(?:a |an |the |my )?([^.,;!?]+?)"+stop,'i'))))add(m[1],'bring');
  const rx=new RegExp("\\b(?:need to|have to|must|remember to|don'?t forget to|got to)\\s+(print|buy|submit|pick up|collect|send|charge)\\s+([^.,;!?]+?)"+stop,'gi');
  while((m=rx.exec(t)))add(m[1]+' '+m[2],'do');
  const rb=new RegExp("\\b(?:bring|pack)(?:ing)?\\s+(?:my |the |a |an )?([^.,;!?]+?)"+stop,'gi');
  while((m=rb.exec(t)))add(m[1],'bring');
  const th1=/(?:ต้อง|อย่าลืม)(?:เอา|พก|หยิบ)(?!.{0,20}ไปคืน)(.+?)(?=ไป|มา|ด้วย|[\s,.]|$)/g;
  while((m=th1.exec(t)))add(m[1],'bring');
  const th2=/ต้อง(ปริ้น|ปริ้นท์|พิมพ์|ซื้อ|ส่ง|ชาร์จ)(.+?)(?=[\s,.]|$)/g;
  while((m=th2.exec(t)))add(m[1]+m[2],'do');
  return out;
}
const SAFE=[[/straighten|flat ?iron|หนีบผม|เครื่องหนีบ/i,'ถอดปลั๊กที่หนีบผม'],[/curl(ing|er)|ม้วนผม|แกนม้วน/i,'ถอดปลั๊กเครื่องม้วนผม'],[/hair ?dryer|hairdryer|blow ?dry|ไดร์|ไดร์เป่าผม/i,'ถอดปลั๊กไดร์เป่าผม'],[/\biron(ing)?\b|เตารีด|รีดผ้า/i,'ถอดปลั๊กเตารีด'],[/heater|ฮีตเตอร์/i,'ปิดฮีตเตอร์'],[/kettle|กาต้มน้ำ/i,'ถอดปลั๊กกาต้มน้ำ'],[/glue gun|ปืนกาว/i,'ถอดปลั๊กปืนกาว'],[/candle|เทียน/i,'ดับเทียน'],[/\bstove\b|\bhob\b|เตาแก๊ส|ทำกับข้าว/i,'ปิดเตาแก๊ส'],[/\boven\b|เตาอบ/i,'ปิดเตาอบ']];
const safetyFor=l=>{for(const [rx,s] of SAFE)if(rx.test(l))return s;return null;};

/* ===== on-device preparation rules (used when Claude is unavailable or switched off) ===== */
const KB={
presentation:[['เซฟสไลด์ไว้แบบออฟไลน์ (แฟลชไดรฟ์หรือในเครื่อง)','bring','Wi-Fi ในห้องอาจล่มตอนที่ต้องเปิดพอดี'],['โน้ตบุ๊กและสายชาร์จ','bring','ใช้พรีเซนต์ และซ้อมแต่ละรอบก็กินแบตอยู่นะ'],['หัวแปลงต่อจอ (HDMI / USB-C)','bring','โปรเจกเตอร์ในห้องอาจไม่ตรงกับพอร์ตเครื่องเรา'],['โน้ตหรือการ์ดคิวสำหรับพูด','bring','เผื่อจอมีปัญหานาทีสุดท้าย'],['ซ้อมพูดจับเวลาหนึ่งรอบ','do','ซ้อมจับเวลาแล้วจะรู้ว่าควรตัดตรงไหน',c=>c.days>=1],['เตรียมชุดสุภาพไว้ตั้งแต่คืนก่อน','wear','ตอนเช้าจะได้ไม่ต้องคิดเพิ่มอีกเรื่อง',c=>c.days>=1]],
exam:[['บัตรนักศึกษา','bring','ห้องสอบมักตรวจบัตรก่อนเข้า'],['ปากกา ดินสอ และยางลบ','bring','ระหว่างสอบมักยืมกันไม่ได้'],['เครื่องคิดเลข (ถ้าอนุญาต)','bring','วิชานี้น่าจะมีการคำนวณ',c=>/calc|math|financ|account|stat|econ|physic|chem|คำนวณ|การเงิน|บัญชี|สถิติ|เศรษฐ|ฟิสิกส์|เคมี|เลข/.test(c.t)],['นาฬิกาธรรมดา (ไม่ใช่สมาร์ตวอทช์)','bring','ส่วนใหญ่ต้องเก็บโทรศัพท์ไว้ในกระเป๋าตอนสอบ'],['ออกจากบ้านเร็วกว่าปกติ 20 นาที','do','เผื่อรถติด หรือเผื่อหาห้องสอบ']],
interview:[['เรซูเม่ที่ปริ้นไว้','bring','ผู้สัมภาษณ์อาจไม่ได้เปิดดูไว้ล่วงหน้า'],['บัตรประชาชน','bring','หลายที่ให้แลกบัตรที่ล็อบบี้'],['ชุดสัมภาษณ์ เตรียมไว้ตั้งแต่คืนก่อน','wear','ตอนเช้าจะได้ไม่รีบ',c=>c.days>=1],['เช็กเส้นทางและเวลาเดินทาง','do','ไปถึงก่อน 10 นาทีกำลังดี'],['เตรียมคำถามไว้ถามเขาสัก 2 ข้อ','do','ท้ายสัมภาษณ์มักถามว่ามีอะไรอยากถามไหม']],
bank:[['บัตรประชาชนหรือพาสปอร์ต','bring','ทำธุรกรรมที่เคาน์เตอร์ส่วนใหญ่ต้องใช้'],['สมุดบัญชีหรือบัตรของบัญชีนั้น','bring','ใช้กับการแก้ไขข้อมูลบัญชีเกือบทุกอย่าง'],['สำเนาเอกสารที่ธนาคารขอ','bring','สาขามักเก็บสำเนาไว้เป็นหลักฐาน'],['เช็กเวลาเปิด-ปิดของสาขา','do','สาขาในห้างกับนอกห้างเปิดไม่เหมือนกัน โดยเฉพาะวันหยุด']],
trip:[['เสื้อผ้าตามจำนวนคืน บวกสำรองอีกชุด','bring','นับเป็นคืน ไม่ใช่นับเป็นวัน'],['ของใช้ส่วนตัวและยาที่ใช้ประจำ','bring','ของที่หาซื้อแทนยากที่สุดตอนอยู่ข้างนอก'],['ที่ชาร์จโทรศัพท์และพาวเวอร์แบงก์','bring','วันเดินทางแบตหมดไวกว่าปกติ'],['บัตรประชาชนและหลักฐานการจอง','bring','เช็กอินมักขอทั้งสองอย่าง'],['ถอดปลั๊กเครื่องใช้ไฟฟ้าที่ไม่ใช้','safety','ไม่มีใครอยู่บ้านคอยดู'],['ทิ้งขยะก่อนออกจากบ้าน','do','ทิ้งไว้หลายวันกลิ่นจะมา']],
return:[['วางของไว้ข้างประตูตั้งแต่คืนนี้','do','เห็นตอนเดินออกจากบ้าน ของก็จะติดมือไปด้วย',c=>c.days>=1]],
appointment:[['บัตรประชาชน','bring','คลินิกมักขอตอนลงทะเบียน'],['จดคำถามที่อยากถามหมอ','do','เข้าไปในห้องแล้วมักลืม'],['ผลตรวจหรือยาที่ได้รับครั้งก่อน','bring','ช่วยได้มากถ้าเจอหมอคนใหม่']],
sport:[['ชุดออกกำลังกายและรองเท้า','bring','ของที่ชอบถูกลืมไว้บนเตียง'],['ผ้าขนหนูและขวดน้ำ','bring','บางที่ไม่มีให้'],['บัตรสมาชิก','bring','บางยิมต้องใช้ตอนเข้า']],
work:[['โน้ตบุ๊กและสายชาร์จ','bring','ประชุมยาวแบตไม่พอ'],['โน้ตสำหรับประชุม','bring','เรื่องที่ต้องตัดสินใจจะได้อยู่ตรงหน้า'],['เช็กเวลาและห้องประชุมอีกรอบ','do','ห้องและเวลาเปลี่ยนบ่อยกว่าที่คิด']],
social:[['ของขวัญและการ์ด','bring','มีวันเกิดในโน้ต',c=>/birthday|วันเกิด/.test(c.t)],['เช็กเวลาที่จองร้าน','do','ไปช้าร้านอาจให้โต๊ะคนอื่น',c=>/dinner|restaurant|ร้าน|กินข้าว/.test(c.t)]],
class:[['ชาร์จโน้ตบุ๊กหรือแท็บเล็ตตั้งแต่คืนนี้','do','วันเรียนยาว แบตมักไม่พอ',c=>c.days>=1]],
other:[]
};
function rulesAnalyze(note){
  const act=note.catSet?note.cat:detectAct(note.text);
  const days=note.date?dd(todayY(),note.date):1;
  const ctx={t:note.text.toLowerCase(),days};
  let ai=(KB[act]||[]).filter(r=>!r[3]||r[3](ctx)).map(r=>({label:r[0],kind:r[1],reason:r[2]}));
  const c=customActs().find(x=>'c_'+x.id===act);
  if(c)ai=(c.items||[]).map(it=>({label:it.label,kind:it.kind||'bring',reason:'จากกิจกรรม “'+c.name+'” ที่คุณสอนไว้',taught:true}));
  return {by:'rules',act,explicit:explicitItems(note.text),ai,title:titleFrom(note.text)};
}

/* ===== learning: predict → observe → compare → learn ===== */
const actL=act=>{S.learn.acts[act]=S.learn.acts[act]||{n:0,items:{}};return S.learn.acts[act];};
function habitList(act){
  const L=S.learn.acts[act];if(!L)return [];const nm=actLabel(act);
  return Object.entries(L.items).filter(([,s])=>(s.acc>=2&&s.acc>s.rej)||(s.add>=1&&!s.rej)).sort((a,b)=>b[1].acc-a[1].acc).slice(0,4)
   .map(([k,s])=>({label:s.label,kind:s.kind||'bring',src:'habit',safety:s.safety||null,reason:'คุณเลือกรายการนี้ '+Math.min(s.acc,L.n)+' จาก '+L.n+' ครั้งที่ผ่านมาที่มี'+nm+' — เรียนรู้จากคุณ ไม่ได้เดาเอา'}));
}
const stopped=act=>{const L=S.learn.acts[act];return L?Object.values(L.items).filter(s=>s.rej>=2&&!s.acc):[];};
function learnDecision(note,item,from,to){
  const act=(note.analysis&&note.analysis.act)||note.cat;if(!act||item.src==='explicit')return;
  const L=actL(act);const s=L.items[item.key]||(L.items[item.key]={label:item.label,kind:item.kind,acc:0,rej:0,add:0});
  if(from==='accepted')s.acc=Math.max(0,s.acc-1);if(from==='rejected')s.rej=Math.max(0,s.rej-1);
  if(to==='accepted')s.acc++;if(to==='rejected')s.rej++;
  s.label=item.label;s.kind=item.kind;s.last=Date.now();if(item.safety)s.safety=item.safety;
}
function finalize(note,res){
  const act=res.act;const L=actL(act);
  const belong=new Set(S.belongings.map(b=>keyOf(b.label)));
  const prev=new Map(note.items.map(i=>[i.key,i]));const out=[];const suppressed=[];
  const push=it=>{const key=keyOf(it.label);if(!key||out.some(o=>o.key===key))return;const p=prev.get(key);
    if(p&&(p.state!=='pending'||p.src==='user')){out.push(p);return;}
    out.push({id:uid(),key,label:it.label,kind:it.kind||'bring',src:it.src,reason:it.reason||'',state:it.src==='explicit'?'accepted':'pending',packed:false,packedAt:null,safety:it.safety||safetyFor(it.label)});};
  res.explicit.forEach(e=>push({...e,src:'explicit',reason:'จากโน้ตของคุณ'}));
  const habits=habitList(act);const hk=new Set(habits.map(h=>keyOf(h.label)));
  let n=0;for(const it of res.ai){const k=keyOf(it.label);const s=L.items[k];
    if(s&&s.rej>=2&&!s.acc){suppressed.push({label:it.label,rej:s.rej});continue;}
    if(belong.has(k)||hk.has(k))continue;if(it.taught){push({...it,src:'habit'});continue;}if(n>=5)break;push({...it,src:'ai'});n++;}
  for(const s of stopped(act))if(!suppressed.some(x=>keyOf(x.label)===keyOf(s.label))&&res.by==='claude')suppressed.push({label:s.label,rej:s.rej});
  habits.forEach(push);
  const w=note.date&&S.settings.weather[note.date];
  if(w==='rain')push({label:'ร่ม',kind:'bring',src:'ai',reason:'คุณบอกไว้ว่าวันนั้นฝนน่าจะตก'});
  for(const i of note.items)if(!out.some(o=>o.key===i.key)&&(i.src==='user'||i.state!=='pending'))out.push(i);
  note.items=out;
  note.analysis={by:res.by,at:Date.now(),act,suppressed,habits:habits.length};
  if(!note.catSet)note.cat=act;
  if(res.title)note.title=res.title;
  if(!note.counted){L.n=(L.n||0)+1;note.counted=true;}
}

function blank(){return {v:2,profile:{name:''},settings:{weather:{},nick:'',share:false,remDefault:'auto',rem2:1},customActs:[],
  bags:[{id:'bag1',name:'กระเป๋าประจำวัน'}],belongings:[{id:uid(),label:'โทรศัพท์',bagId:null},{id:uid(),label:'กระเป๋าสตางค์',bagId:'bag1'},{id:uid(),label:'กุญแจบ้าน',bagId:'bag1'}],
  templates:defaultTemplates(),notes:[],sessions:[],learn:{acts:{},forgot:{},drops:{},lastBag:'bag1'}};}
function defaultTemplates(){const T=(label,cat,ev)=>({id:uid(),label,cat,ev:!!ev});return [
  {id:'tpl-week',name:'วันธรรมดา',days:[1,2,3,4,5],items:[T('ปิดเตาแก๊ส','safety'),T('ปิดแอร์','safety'),T('ปิดหน้าต่าง','safety'),T('ปิดก๊อกน้ำ','safety'),T('ล็อกประตูหน้าบ้าน','safety',true),T('โทรศัพท์','essentials'),T('กระเป๋าสตางค์','essentials'),T('กุญแจบ้าน','essentials')]},
  {id:'tpl-wknd',name:'วันหยุด',days:[0,6],items:[T('ปิดเตาแก๊ส','safety'),T('ปิดหน้าต่าง','safety'),T('ล็อกประตูหน้าบ้าน','safety',true),T('โทรศัพท์','essentials'),T('กระเป๋าสตางค์','essentials'),T('กุญแจบ้าน','essentials')]},
  {id:'tpl-trip',name:'ไปค้างคืน',days:[],items:[T('ถอดปลั๊กเครื่องใช้ไฟฟ้าที่ไม่ใช้','safety',true),T('ปิดเตาแก๊ส','safety'),T('ปิดและล็อกหน้าต่าง','safety'),T('ปิดก๊อกน้ำ','safety'),T('ทิ้งขยะแล้ว','safety'),T('ล็อกประตูหน้าบ้าน','safety',true),T('โทรศัพท์','essentials'),T('กระเป๋าสตางค์','essentials'),T('กุญแจบ้าน','essentials'),T('บัตรประชาชนหรือพาสปอร์ต','essentials'),T('สายชาร์จ','essentials')]}];}
function migrate(s){const b=blank();const had=s.settings||{};s.settings={...b.settings,...had};if(!had.rem2){if(!had.remDefault||had.remDefault==='eve')s.settings.remDefault='auto';s.settings.rem2=1;}s.settings.weather=s.settings.weather||{};
  s.profile=s.profile||b.profile;s.bags=s.bags||[];s.belongings=s.belongings||[];s.templates=s.templates||b.templates;s.notes=s.notes||[];s.sessions=s.sessions||[];
  s.learn=s.learn||b.learn;s.customActs=s.customActs||[];s.learn.acts=s.learn.acts||{};s.learn.forgot=s.learn.forgot||{};s.learn.drops=s.learn.drops||{};
  s.notes.forEach(n=>{n.items=n.items||[];});s.sessions.forEach(x=>{x.items=x.items||[];x.forgot=x.forgot||[];x.removed=x.removed||[];x.items.forEach(i=>{i.evidence=i.evidence||[];});});return s;}
const sess=id=>S.sessions.find(s=>s.id===id);
const noteById=id=>S.notes.find(n=>n.id===id);
const activeNotes=()=>S.notes.filter(n=>!n.done);
const tplFor=day=>{const w=pYmd(day).getDay();return S.templates.find(t=>t.days.includes(w))||S.templates[0]||null;};
const draftFor=day=>S.sessions.find(s=>s.day===day&&s.status==='draft');
const lastLeft=day=>S.sessions.filter(s=>s.status==='left'&&(!day||s.day===day)).sort((a,b)=>b.leftAt-a.leftAt)[0]||null;
const progress=s=>({done:s.items.filter(i=>i.done).length,total:s.items.length});
const bagName=id=>{const b=S.bags.find(x=>x.id===id);return b?b.name:'กระเป๋าอีกใบ';};
const STL={none:'ยังไม่ได้เช็ก',self:'ยืนยันเอง',photo:'มีรูปยืนยัน',video:'มีวิดีโอยืนยัน',ai:'AI ตรวจรูปแล้ว',sensor:'เซนเซอร์ยืนยัน'};
function status(it){if(!it.done)return 'none';if(it.evidence.some(e=>e.ai&&e.ai.verdict==='consistent'))return 'ai';if(it.evidence.some(e=>e.kind==='photo'))return 'photo';if(it.evidence.some(e=>e.kind==='video'))return 'video';return 'self';}
function addExit(s,o){
  const key=keyOf(o.label);
  if(s.removed&&s.removed.includes(key)){if(!o.force)return null;s.removed=s.removed.filter(k=>k!==key);}
  const ex=s.items.find(i=>i.key===key);
  if(ex){if(o.ev)ex.ev=true;
    if(o.src!=='template'&&ex.src==='template'){ex.src0=ex.src0||'template';ex.why0=ex.why;ex.src=o.src;ex.why=o.why;}
    if(o.done&&!ex.done){ex.done=true;ex.doneAt=o.doneAt;ex.prep=true;}return ex;}
  const it={id:uid(),key,label:o.label,cat:o.cat,src:o.src,why:o.why||'',ev:!!o.ev,done:false,doneAt:null,evidence:[],ref:o.ref||null};
  if(o.done){it.done=true;it.doneAt=o.doneAt||nowTs();it.prep=true;}
  s.items.push(it);return it;
}
function syncSession(s){
  if(s.status!=='draft')return;
  for(const n of S.notes){if(n.done||n.date!==s.day)continue;const title=n.title||titleFrom(n.text);
    for(const p of n.items){if(p.state!=='accepted')continue;
      if(p.kind==='bring')addExit(s,{label:p.label,cat:'activity',src:'prep',why:'สำหรับ'+title,ref:p.id,done:p.packed,doneAt:p.packedAt});
      if(p.kind==='safety')addExit(s,{label:p.label,cat:'safety',src:'prep',why:'สำหรับ'+title,ref:p.id});
      if(p.safety)addExit(s,{label:p.safety,cat:'safety',src:'prep',why:'ใช้ก่อนออกไป'+title,ev:true,ref:p.id});}}
  for(const f of Object.values(S.learn.forgot||{}))addExit(s,{label:f.label,cat:'essentials',src:'forgot',why:'คุณเคยลืมไว้เมื่อ '+dateOnly(f.last)});
  applyBag(s);
}
function applyBag(s){
  const prev=S.learn.lastBag;if(!s.bagId||!prev||s.bagId===prev||!S.bags.some(b=>b.id===prev))return;
  S.belongings.filter(b=>b.bagId===prev).forEach(b=>addExit(s,{label:b.label,cat:'essentials',src:'bag',why:'ปกติอยู่ใน'+bagName(prev)+' — อย่าลืมย้ายมาด้วยนะ'}));
}
function undoBag(s){s.items=s.items.filter(i=>!(i.src==='bag'&&!i.src0&&!i.done&&!i.evidence.length));
  s.items.forEach(i=>{if(i.src==='bag'&&i.src0){i.src=i.src0;i.why=i.why0||'';delete i.src0;}});}
/* removing an item from today's check: it stays out of this check, and after the same
   item is removed in 2 different checks the app offers to drop it for good */
function removeExit(s,it){
  const i=s.items.indexOf(it);if(i<0)return -1;s.items.splice(i,1);
  s.removed=s.removed||[];if(!s.removed.includes(it.key))s.removed.push(it.key);
  const D=S.learn.drops||(S.learn.drops={}),d=D[it.key]||(D[it.key]={label:it.label,n:0,last:0,sess:[]});
  d.sess=d.sess||[];if(!d.sess.includes(s.id)){d.sess.push(s.id);d.sess=d.sess.slice(-6);d.n++;}d.last=nowTs();d.label=it.label;
  return i;
}
function restoreExit(s,it,i){
  s.items.splice(Math.max(0,Math.min(i,s.items.length)),0,it);s.removed=(s.removed||[]).filter(k=>k!==it.key);
  const d=(S.learn.drops||{})[it.key];if(d&&d.sess&&d.sess.includes(s.id)){d.sess=d.sess.filter(x=>x!==s.id);d.n=Math.max(0,d.n-1);}
}
function dropOffers(s){
  const out=[],tpl=S.templates.find(t=>t.id===s.tplId);
  for(const k of s.removed||[]){const d=(S.learn.drops||{})[k];if(!d||d.n<2||d.keep)continue;
    if(tpl&&tpl.items.some(x=>keyOf(x.label)===k))out.push({key:k,label:d.label,n:d.n,kind:'tpl',tpl:tpl.name});
    else if((S.learn.forgot||{})[k])out.push({key:k,label:d.label,n:d.n,kind:'forgot'});}
  return out;
}
function newSession(day){
  const tpl=tplFor(day);
  const s={id:uid(),day,startedAt:nowTs(),leftAt:null,status:'draft',tplId:tpl?tpl.id:null,bagId:S.learn.lastBag||(S.bags[0]&&S.bags[0].id)||null,items:[],forgot:[]};
  if(tpl)tpl.items.forEach(ti=>addExit(s,{label:ti.label,cat:ti.cat,src:'template',ev:ti.ev}));
  syncSession(s);S.sessions.push(s);return s;
}


/* ----- shared helpers used by both the chat bot and the app ----- */
const SRCL={ai:'แอปแนะนำ',habit:'นิสัยของคุณ',user:'เพิ่มเอง',explicit:'จากโน้ต'};
const REM={at:'ตรงเวลา',hour:'ก่อนเริ่ม 1 ชั่วโมง',morning:'เช้าวันนั้น 07:00 น.',eve:'คืนก่อนหน้า 20:00 น.',none:'ไม่ต้องเตือน'};
const REMD={auto:'อัตโนมัติ: มีเวลาเตือนก่อน 1 ชม. ไม่มีเวลาเตือนเช้าวันนั้น',morning:'เช้าวันนั้น 07:00 น.',eve:'คืนก่อนหน้า 20:00 น.',none:'ไม่ต้องเตือน'};
const GRACE=2*36e5;
function remTime(n){if(n.remAt)return n.remAt;const d=pYmd(n.date);if(n.reminder==='at'){if(n.time){const a=n.time.split(':').map(Number);d.setHours(a[0],a[1],0,0);}else d.setHours(7,0,0,0);}else if(n.reminder==='eve'){d.setDate(d.getDate()-1);d.setHours(20,0,0,0);}else if(n.reminder==='morning'){d.setHours(7,0,0,0);}else{if(n.time){const a=n.time.split(':').map(Number);d.setHours(a[0]-1,a[1],0,0);}else d.setHours(7,0,0,0);}return d.getTime();}
function evTime(n){const d=pYmd(n.date);if(n.time){const a=n.time.split(':').map(Number);d.setHours(a[0],a[1],0,0);}else d.setHours(23,59,0,0);return d.getTime();}
const remOn=n=>!n.done&&!!n.date&&!!n.reminder&&n.reminder!=='none';
function remDue(n,t){if(!remOn(n)||n.remSent)return false;const r=remTime(n);return t>=r&&t<=Math.max(evTime(n),r)+GRACE;}
function remNext(st){const t=nowTs();let m=0;const take=r=>{if(r&&(!m||r<m))m=r;};(st.notes||[]).forEach(n=>{if(n.done)return;if(n.snz)take(n.snz);
  if(!remOn(n))return;if(n.rep&&n.remSent){take(t+6e4);return;}if(n.remSent)return;const r=remTime(n);if(r+GRACE<t)return;take(r);});return m;}
function remWhen(n){const r=remTime(n),d=new Date(r);return relD(ymd(d))+' '+hm(r)+' น.';}
function autoRem(date,time,def){const t=nowTs();if(!date)return 'none';def=def||'auto';if(def==='none')return 'none';
  const ev=time?evTime({date,time}):null;
  if(def==='auto'){if(time)return ev-36e5>t?'hour':ev>t?'at':'none';return dd(todayY(),date)>=1?'morning':'none';}
  if(remTime({date,time,reminder:def})>t)return def;return time&&ev>t?'at':'none';}
const byWhen=(a,b)=>(a.date||'9999').localeCompare(b.date||'9999')||(a.time||'99').localeCompare(b.time||'99');
function makeNote(text,o){o=o||{};const p=parseWhen(text);let date=o.date!==undefined?o.date:(p.date||null);const time=o.time!==undefined?o.time:(p.time||'');
  const rp=o.rep!==undefined?o.rep:(p.at?null:parseRepeat(text));let tm=time;
  if(rp){tm=tm||repDefaultTime(text);const nd=nextOcc(rp,tm,nowTs());const n={id:uid(),text,title:titleFrom(text),date:nd,time:tm,part:'',cat:o.cat||detectAct(text),catSet:!!o.cat,reminder:o.rem||'at',rep:rp,done:false,createdAt:nowTs(),items:[],analysis:null};return n;}
  if(!date&&time&&o.date===undefined)date=evTime({date:todayY(),time})>nowTs()?todayY():addD(todayY(),1);
  const relAt=p.at&&o.date===undefined&&o.time===undefined?p.at:null;
  const askAt=!relAt&&time&&/เตือน|remind/i.test(text)&&evTime({date,time})>nowTs();
  const rem=o.rem||(relAt||askAt?'at':autoRem(date,time,S.settings.remDefault));
  const n={id:uid(),text,title:titleFrom(text),date,time,part:p.part||'',cat:o.cat||detectAct(text),catSet:!!o.cat,reminder:rem,done:false,createdAt:nowTs(),items:[],analysis:null};
  if(relAt&&rem==='at')n.remAt=relAt;return n;}
function analyzeNote(n){finalize(n,rulesAnalyze(n));return n;}
const DID_STOP=new Set(['did','i','the','my','a','we','have','has','is','it','leave','left','turn','really','actually','forget','forgot','to','off','on','and','or']);
const TH_Q=/(ฉัน|เรา|ชั้น|หรือยัง|รึยัง|หรือเปล่า|รึเปล่า|หรือไม่|ไหม|มั้ย|แล้ว|จริง ?ๆ|นะ|ยัง|ได้|ไปยัง|ทำไป|ทำ)/g;
const didWords=q=>keyOf(String(q||'').replace(TH_Q,' ')).split(' ').filter(w=>w.length>1&&!DID_STOP.has(w));
function didFind(sessions,q){const words=didWords(q);if(!words.length)return {words,recs:[]};const recs=[];
  for(const s of sessions.slice().sort((a,b)=>(b.leftAt||b.startedAt)-(a.leftAt||a.startedAt)))for(const it of s.items)if(words.every(w=>it.key.includes(w)))recs.push({s,it});
  return {words,recs};}
function leaveSession(s){s.status='left';s.leftAt=nowTs();if(s.bagId)S.learn.lastBag=s.bagId;return s;}
function addForgot(label,s){const v=cap(str(label,80));const k=keyOf(v);if(!k)return null;const f=S.learn.forgot[k]||(S.learn.forgot[k]={label:v,count:0,last:0});f.count++;f.last=nowTs();if(s){s.forgot=s.forgot||[];s.forgot.push({label:v,at:nowTs()});}return f;}
function todayDraft(){const t=todayY();let s=draftFor(t);if(!s)s=newSession(t);else syncSession(s);return s;}
if(typeof module!=='undefined')module.exports={};
