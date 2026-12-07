'use strict';
// CG021: retained perimeter, gates and projecting defensive works.
const families=['D01','D02','D03'],n=v=>Math.round(v*100)/100;
const circle=(x,y,r)=>`M${n(x-r)} ${y}A${r} ${r} 0 1 1 ${n(x+r)} ${y}A${r} ${r} 0 1 1 ${n(x-r)} ${y}Z`;
function transform(d,x,y,k=1){const t=d.match(/[MLHVQAZ]|-?\d*\.?\d+/g)||[];let i=0,r='';while(i<t.length){const c=t[i++];r+=c;if(c==='M'||c==='L')r+=n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k);else if(c==='H')r+=n(x+(+t[i++])*k);else if(c==='V')r+=n(y+(+t[i++])*k);else if(c==='Q')r+=n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k)+' '+n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k);else if(c==='A')r+=n(+t[i++]*k)+' '+n(+t[i++]*k)+' '+t[i++]+' '+t[i++]+' '+t[i++]+' '+n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k);}return r;}
const cost=d=>(d.match(/[LHVQAZ]/g)||[]).length;
function rough(d,o,H){if(o.adv!=='primitive'||d.includes('A'))return d;const p=H.pen((x,y)=>{let h=2166136261;for(const c of [o.family,o.culture,o.level,x,y].join('|')){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return [((h&65535)/65535-.5)*.06,((h>>>16)/65535-.5)*.06];}),t=d.match(/[MLHVQZ]|-?\d*\.?\d+/g)||[];let i=0;while(i<t.length){const c=t[i++];if(c==='M'||c==='L')p[c](+t[i++],+t[i++]);else if(c==='H'||c==='V')p[c](+t[i++]);else if(c==='Q')p.Q(+t[i++],+t[i++],+t[i++],+t[i++]);else if(c==='Z')p.Z();}return p.d;}
function pen(o,H){const els=[],queue=[],s=o.tier==='s',l=o.tier==='l',limit={s:24,m:36,l:56}[o.tier],add=(d,w,z,opt={})=>{if(d)els.push({d,w:H.W[w],depth:z,accent:false,fill:null,stroke:true,...opt});};const p={els,s,l,o,out:(d,z=0)=>add(rough(d,o,H),'ink',z),line:(d,z=0)=>add(d,'ink',z),fine:(d,z=0)=>add(d,'fine',z),key:(d,z=0)=>add(d,'fine',z,{accent:true}),mask:(d,z=0)=>add(d,'ink',z,{hide:true,stroke:false}),solid:(d,z=0)=>add(d,'ink',z,{fill:'ink',stroke:false}),detail:(d,z=0)=>{if(l&&o.adv!=='primitive')queue.push({d,w:H.W.hair,depth:z,accent:false,fill:null,stroke:true});},result:()=>{let used=els.filter(e=>!e.hide).reduce((a,e)=>a+cost(e.d),0);for(const e of queue)if(used+cost(e.d)<=limit){els.push(e);used+=cost(e.d);}return {els,tier:o.tier,accent:H.DRESS[o.culture].accent};}};p.shape=(d,z=0)=>{p.out(d,z);const closed=(d.match(/M[^M]*Z/g)||[]).join('');if(closed)p.mask(closed,z+.5);};return p;}
function affine(d,x,y,kx=1,ky=kx){const t=d.match(/[MLHVQAZ]|-?\d*\.?\d+/g)||[];let i=0,r='';while(i<t.length){const c=t[i++];r+=c;if(c==='M'||c==='L')r+=n(x+(+t[i++])*kx)+' '+n(y+(+t[i++])*ky);else if(c==='H')r+=n(x+(+t[i++])*kx);else if(c==='V')r+=n(y+(+t[i++])*ky);else if(c==='Q')r+=n(x+(+t[i++])*kx)+' '+n(y+(+t[i++])*ky)+' '+n(x+(+t[i++])*kx)+' '+n(y+(+t[i++])*ky);else if(c==='A')r+=n(+t[i++]*kx)+' '+n(+t[i++]*ky)+' '+t[i++]+' '+t[i++]+' '+t[i++]+' '+n(x+(+t[i++])*kx)+' '+n(y+(+t[i++])*ky);}return r;}
function sub(p,x=0,y=0,kx=1,ky=kx){const a={...p};for(const f of ['out','line','fine','key','mask','shape','solid','detail'])a[f]=(d,z=0)=>p[f](affine(d,x,y,kx,ky),z);if(p.fit)a.fit=(d,z=2,w='fine',accent=false)=>p.fit(affine(d,x,y,kx,ky),z,w,accent);return a;}
const rect=(x,y,w,h)=>`M${x} ${y}H${n(x+w)}V${n(y+h)}H${x}Z`;
// Optional fittings are offered in semantic order after the silhouette. Their
// named pen stays fixed on screen; geometry is never shrunk to fit a budget.
function options(p,H){p.opt=[];p.fit=(d,z=2,w='fine',accent=false)=>{if(d)p.opt.push({d,w:H.W[w],depth:z,accent,fill:null,stroke:true});};p.group=els=>p.opt.unshift({group:els});const result=p.result;p.result=()=>{let used=p.els.filter(e=>!e.hide).reduce((v,e)=>v+cost(e.d),0),limit={s:24,m:36,l:56}[p.o.tier];for(const e of p.opt){const es=e.group||[e],c=es.filter(x=>!x.hide).reduce((v,x)=>v+cost(x.d),0);if(used+c<=limit){p.els.push(...es);used+=c;}}return result();};return p;}
function fitShape(p,d,z=2,w='fine'){const i=p.opt.length;p.fit(d,z,w);p.opt[i]={group:[p.opt[i],{d,w:p.opt[i].w,depth:z+.5,accent:false,fill:null,stroke:false,hide:true}]};}
function door(p,x,b,w=3,h=5,arch=false,z=2,optional=false){const a=n(x-w/2),r=n(x+w/2),t=n(b-h),d=arch?`M${a} ${b}V${n(t+1.5)}Q${x} ${n(t-1)} ${r} ${n(t+1.5)}V${b}`:`M${a} ${b}V${t}H${r}V${b}`;if(optional)p.fit(d,z,'ink');else p.out(d,z);}
function window(p,x,y,w=2,h=1.8,z=2){if(p.s)p.fit(`M${n(x-w/2)} ${y}H${n(x+w/2)}`,z);else fitShape(p,rect(n(x-w/2),n(y-h/2),w,h),z);}
function leaf(p,x,y,dx,dy,z=2){p.fit(`M${x} ${y}Q${x} ${n(y+dy)} ${n(x+dx)} ${n(y+dy)}Q${n(x+dx)} ${y} ${x} ${y}Z`,z,'hair');}
function cap(p,x,w,e,t,z=5){p.shape(`M${n(x-w/2)} ${e}Q${n(x-w*.35)} ${t} ${x} ${t}Q${n(x+w*.35)} ${t} ${n(x+w/2)} ${e}Z`,z);}
// The original D01 stays in the immutable renderer. These helpers draw only
// the new gates and fighting works; no preferred wall path is reconstructed.
function coursing(p,a,r,t,b,z=6){
 for(const y of [n(t+3),n(b-2.4)])p.fit(`M${a} ${y}H${r}`,z,'hair');
 p.detail(`M${n(a+2)} ${n(t+3)}V${n(b-2.4)}M${n(r-2)} ${n(b-2.4)}V${b}`,z);
}
function archPath(a,r,b,t,point=false){const m=n((a+r)/2);return point?`M${a} ${b}V${n(t+2.5)}Q${a} ${n(t+1)} ${m} ${t}Q${r} ${n(t+1)} ${r} ${n(t+2.5)}V${b}`:`M${a} ${b}V${n(t+2.5)}Q${a} ${t} ${m} ${t}Q${r} ${t} ${r} ${n(t+2.5)}V${b}`;}
function branches(p,a,r,t,b,z=3){
 if(!p.s){leaf(p,a,n(t+4),-1.7,-2,z);leaf(p,r,n(t+4),1.7,-2,z);}
}
function posts(p,c,a,r,b,t,z=4){
 if(c==='sylvan'||c==='fungal')p.out(`M${a} ${b}Q${n(a+1)} ${n(t+3)} ${a} ${t}M${r} ${b}Q${n(r-1)} ${n(t+3)} ${r} ${t}`,z);
 else p.out(`M${a} ${b}V${t}M${r} ${b}V${t}`,z);
}
function gap(p,o){const c=o.culture,b=20.5,t=12.5;
 posts(p,c,8,16,b,t);
 p.out('M3.5 17H8M16 17H20.5',5);
 if(['mountain','desert','holy','dark','infernal'].includes(c)){
  p.out(c==='mountain'?'M3.5 20.5L4 13L8 12.5M16 12.5L20 13L20.5 20.5':'M3.5 20.5V12.5H8M16 12.5H20.5V20.5',5);
  if(c==='infernal')p.fit('M4.5 14H6.5M17.5 14H19.5',4);
 }else if(c==='sylvan'||c==='fungal')branches(p,5,19,12.5,20.5);
 else p.fit('M5.5 20.5V14.5M18.5 20.5V14.5',4);
 p.fit('M10 21H14',3,'hair');
}
function timberGate(p,o){const c=o.culture;
 const living=c==='sylvan'||c==='fungal',roof=c==='northern'||c==='dark',rock=c==='mountain';
 if(living){p.shape('M5 21Q7 16 5 10Q12 3 19 10Q17 16 19 21H16V13Q12 7 8 13V21Z',6);branches(p,5,19,11,21,4);}
 else if(roof){p.shape(c==='dark'?'M5 21V12L12 5L19 12V21H16V13H8V21Z':'M5 21V11L12 6L19 11V21H16V12H8V21Z',6);p.fit('M5 11H19',5);}
 else if(rock)p.shape('M4 21L5 11L8 7H16L20 12L21 21H16V12H8V21Z',6);
 else p.shape('M5 21V8H19V21H16V11H8V21Z',6);
 if(c==='fungal')cap(p,12,18,9,4,3);
 p.out('M8 21V15L10 14V21M16 21V15L14 14V21',3);
 if(c==='marsh')p.fit('M6 22H18M7 19H17',2,'fine');
 if(!p.s)p.fit('M8 17H10M14 17H16',2,'fine',true);
 if(!living&&['heartland','northern','tropical','marsh'].includes(c))p.fit('M6 12L6 19M18 12V19',4,'hair');
 if(rock)coursing(p,4.8,7,14,21);else if(['desert','infernal','holy'].includes(c))p.fit('M6 13H7M17 13H18',4,'hair');
}
function seaGate(p,o){const l=o.level,b=20.5,t=l===1?13:l===2?10:l===3?8:6;
 if(l<=2){posts(p,'maritime',5,19,b,t);p.out(l===1?'M5 16Q12 21 19 16':'M5 13Q12 18 19 13',4);if(l===2)p.shape('M6 18H18V20H6Z',2);}
 else{
  p.shape(`M3.5 ${b}V${t}H7.5V${b}Z`,5);p.shape(`M16.5 ${b}V${t}H20.5V${b}Z`,5);
  p.out(`M7.5 ${n(t+5)}Q12 ${n(t+10)} 16.5 ${n(t+5)}`,3);p.shape('M8 18H16V20H8Z',2);
  if(l>=4)p.fit(`M3.5 ${t}L5.5 ${n(t-3)}L7.5 ${t}M16.5 ${t}L18.5 ${n(t-3)}L20.5 ${t}`,4,'ink');
  if(l===5)p.out('M3.5 15H7.5M16.5 15H20.5',3);
  p.fit('M5.5 12V14M18.5 12V14',3,'fine',true);
  if(!p.s){coursing(p,3.5,7.5,t,b);coursing(p,16.5,20.5,t,b);}
 }
 p.fit('M4 22Q6 21 8 22Q10 23 12 22M14 22Q16 21 18 22Q20 23 22 22',6,'hair');
 if(p.l&&l>=3)p.fit('M8 12L9 13M10 13L11 14M13 14L14 13M15 13L16 12',2,'hair');
}
function gatehouse(p,o){const c=o.culture,l=o.level,b=l===4?19:21,front=l===5,a=front?3.5:4,r=24-a;
 const x=8.5,y=15.5,t=l===3?8:l===4?6.5:11,e=l===3?11:l===4?10:13;
 if(l===5){
  if(c==='fungal'){p.out('M6 13V7M18 13V7',9);cap(p,12,17,7,3,8);}
  else if(c==='sylvan')p.out('M6 13Q6 6 12 3.5Q18 6 18 13',9);
  else if(c==='northern'||c==='dark')p.out('M6 13V8L12 3.5L18 8V13',9);
  else p.out('M6 13V4H9V7H15V4H18V13',9);
 }
 let top,opening;
 if(c==='sylvan'){
  top=`M${a} ${b}Q${n(a+1.5)} 15 ${a} ${e}Q7 ${n(t-3)} 12 ${n(t-3)}Q17 ${n(t-3)} ${r} ${e}Q${n(r-1.5)} 15 ${r} ${b}`;
  opening=`H${y}V${n(e+3)}Q15.5 ${e} 12 ${e}Q8.5 ${e} ${x} ${n(e+3)}V${b}Z`;
 }else if(c==='mountain'){
  top=`M${a} ${b}L${n(a+.3)} ${e}L7 ${n(t-1)}H17L${n(r-.3)} ${e}L${r} ${b}`;
  opening=`H${y}V${n(e+4)}Q15.5 ${n(e+1)} 12 ${n(e+1)}Q8.5 ${n(e+1)} ${x} ${n(e+4)}V${b}Z`;
 }else if(c==='northern'||c==='dark'){
  top=`M${a} ${b}V${e}L12 ${n(t-3)}L${r} ${e}V${b}`;
  opening=c==='dark'?`H${y}V${n(e+3)}L12 ${n(e-.5)}L${x} ${n(e+3)}V${b}Z`:`H${y}V${n(e+1)}H${x}V${b}Z`;
 }else if(c==='fungal'){
  top=`M${a} ${b}Q${n(a+1.5)} ${n(e+3)} ${n(a+1)} ${e}H${n(r-1)}Q${n(r-1.5)} ${n(e+3)} ${r} ${b}`;
  opening=`H${y}V${n(e+4)}Q15.5 ${n(e+1)} 12 ${n(e+1)}Q8.5 ${n(e+1)} ${x} ${n(e+4)}V${b}Z`;
 }else{
  top=`M${a} ${b}V${t}H${x}V${e}H${y}V${t}H${r}V${b}`;
  opening=c==='infernal'||c==='tropical'||c==='marsh'?`H${y}V${n(e+3)}H${x}V${b}Z`:`H${y}V${n(e+4)}Q15.5 ${n(e+1)} 12 ${n(e+1)}Q8.5 ${n(e+1)} ${x} ${n(e+4)}V${b}Z`;
 }
 p.shape(top+opening,6);
 if(c==='fungal')cap(p,12,r-a+2,e,n(t-3),4);
 if(c==='marsh'){
  p.out(`M${x} ${b}L7 22H17L${y} ${b}`,2);
  p.fit(`M${a} ${t}L6.3 ${n(t-2.5)}L${x} ${t}M${y} ${t}L17.7 ${n(t-2.5)}L${r} ${t}`,5,'ink');
  p.fit('M9 20H15M9 21H15',1,'hair');
 }else if(l===4){p.out(`M${x} ${b}L7 21.5H17L${y} ${b}`,2);p.fit('M8.5 17L7 21.5M15.5 17L17 21.5',3,'fine');}
 if(l>=4&&c!=='marsh')p.fit(`M10 ${n(e+3)}V${n(e+4.8)}M14 ${n(e+3)}V${n(e+4.8)}`,3,'fine');
 if(['sylvan','fungal'].includes(c))branches(p,a,r,e,b,4);
 else if(c==='northern')p.fit(`M${a} ${e}H${r}`,4,'ink');
 else if(c==='tropical')p.fit(`M${a} ${n(t+2)}H${x}M${y} ${n(t+2)}H${r}`,4,'fine');
 else if(c==='infernal')p.fit(`M${a} ${n(t+2)}H${x}M${y} ${n(t+2)}H${r}`,4,'ink');
 if(c==='desert'&&!p.s&&l!==4)p.fit(`M${y} ${b}H18V${n(e+4)}`,3,'fine');
 if(!p.s){
  p.fit(`M6.2 ${n(e+2)}V${n(e+4)}M17.8 ${n(e+2)}V${n(e+4)}`,3,'fine',true);
  if(['heartland','mountain','desert','holy','dark','infernal'].includes(c)){coursing(p,a,7,n(e+3),b,5);coursing(p,17,r,n(e+3),b,5);}
  if(['heartland','holy','desert'].includes(c))p.fit(`M${a} ${t}V${n(t-1.8)}H${n(a+1.7)}V${t}M${n(r-1.7)} ${t}V${n(t-1.8)}H${r}V${t}`,4,'fine');
 }
}
function gate(p,o){if(o.culture==='maritime')return seaGate(p,o);if(o.level===1)return gap(p,o);if(o.level===2)return timberGate(p,o);gatehouse(p,o);}
function deck(p,a,r,back,front,z=5){const m=n((a+r)/2),d=`M${a} ${back}L${m} ${n(back-3)}L${r} ${back}V${front}L${m} ${n(front+3)}L${a} ${front}Z`;p.shape(d,z);p.out(`M${a} ${back}L${m} ${n(back+3)}L${r} ${back}M${m} ${n(back+3)}V${n(front+3)}`,z-1);}
function platform(p,o){const c=o.culture,l=o.level,a=l===1?6:4.5,r=24-a,b=18,t=l===1?12:10;
 if(c==='fungal'){
  posts(p,c,a+2,r-2,21,t+1,6);cap(p,12,r-a+1,t+2,t-3,3);p.out(`M${a} ${b}H${r}`,4);p.fit(`M${n(a+2)} ${n(t+3)}V${b}M${n(r-2)} ${n(t+3)}V${b}`,4);
 }else if(c==='sylvan'){
  p.out(`M6 21Q9 16 7 8M18 21Q15 16 17 8`,6);p.shape(`M${a} 12Q12 15 ${r} 12V15Q12 18 ${a} 15Z`,4);p.fit('M7 8Q9 5 9 4M17 8Q15 5 15 4',5);branches(p,7,17,7,21,5);
 }else{
  deck(p,a,r,t,b-2,5);p.out(`M${a} ${n(b-2)}V21M${r} ${n(b-2)}V21`,6);
  if(l===2)p.out(`M${a} ${t}V${n(t-3)}L12 ${n(t-6)}L${r} ${n(t-3)}V${t}`,4);
  else p.out(`M${a} ${t}V${n(t-2.5)}L12 ${n(t-5.5)}L${r} ${n(t-2.5)}V${t}`,4);
  p.fit(`M${a} ${n(b-2)}L${r} 21M${r} ${n(b-2)}L${a} 21`,5,'fine');
 }
 if(c==='mountain')p.fit('M8 15V17M16 15V17',2,'fine',true);
 else if(c==='northern')p.fit('M9 11Q7 15 9 16Q11 15 9 11ZM15 11Q13 15 15 16Q17 15 15 11Z',2,'fine');
 else if(c==='marsh')p.fit('M3 22Q5 21 7 22M17 22Q19 21 21 22',7,'hair');
 else if(c==='tropical')p.fit('M8 20H16M9 18H15',2,'hair');
 if(l===2&&!p.s)p.fit('M11 18H13V21H11Z',2,'fine');
}
function fightingWalk(p,o){const c=o.culture;
 p.out('M3.5 21V13H7M17 13H20.5V21',8);
 if(c==='sylvan'){p.out('M6 21Q8 15 6 6M18 21Q16 15 18 6',7);p.shape('M4 12Q12 14 20 12V15Q12 17 4 15Z',5);p.out('M7 10Q12 12 17 10',4);branches(p,6,18,6,21);}
 else if(c==='fungal'){p.out('M6 21Q8 17 7 11M18 21Q16 17 17 11',7);cap(p,12,19,11,5,4);p.shape('M6 14H18V17H6Z',3);}
 else{
  p.shape(c==='marsh'?'M5 18L7 10H17L19 18L17 21H7Z':'M6 19V9H18V19L12 21Z',6);
  p.out(c==='marsh'?'M5 18H19':'M6 12H18',4);
  p.fit('M6 9V5H18V9',5,'ink');
  if(c==='northern')p.fit('M9 12Q7 16 9 17Q11 16 9 12ZM15 12Q13 16 15 17Q17 16 15 12Z',2,'fine');
  else p.fit('M9 14V16M15 14V16',3,'fine',true);
  if(c==='mountain'||c==='holy'||c==='desert'||c==='infernal')coursing(p,6.5,17.5,14,19,5);
  else p.fit('M7 13V18M17 13V18',4,'hair');
 }
 p.fit('M3.5 17H6M18 17H20.5',5,'fine');
 if(c==='tropical')p.fit('M7 22H17M8 20H16',3,'hair');
 if(c==='maritime'||c==='marsh')p.fit('M3.5 22Q6 21 8.5 22M15.5 22Q18 21 20.5 22',8,'hair');
}
function projection(p,o){const c=o.culture,l=o.level;
 // The curtains disappear behind the projecting body, rather than traversing it.
 p.out('M3.5 20V13H8M16 13H20.5V20',9);
 if(c==='sylvan'){
  if(l===4){p.out('M7 21Q10 15 7 5M17 21Q14 15 17 5',7);p.shape('M5 10Q12 12 19 10V15L12 18L5 15Z',4);}
  else{p.out('M6 21Q9 15 6 4M18 21Q15 15 18 4',7);p.shape('M3.5 11L8 9L12 6L16 9L20.5 11V15L12 20L3.5 15Z',4);}
  p.fit('M7 7Q12 10 17 7',3);branches(p,6,18,6,21,5);
 }else if(c==='fungal'){
  p.shape(l===4?'M7 21Q9 17 8 11H16Q15 17 17 21Z':'M4 17Q7 13 6 10H18Q17 13 20 17L12 21Z',6);
  cap(p,12,l===4?17:20,l===4?10:9,l===4?4:3,4);
  p.out(l===4?'M7 16H17':'M5 15L12 18L19 15',3);
 }else if(l===4&&c==='tropical'){
  p.shape('M6 18V12H8V8H10V5H15V8H17V12H19V18L12 21Z',6);
  p.out('M6 15H19M8 18H17',4);
  p.fit('M10.5 11V13M14.5 11V13',3,'fine',true);
 }else if(l===4){
  p.shape(c==='marsh'?'M6 19L8 9H16L18 19L12 21Z':'M7 9H15L18 12V20H10L7 17Z',6);
  if(c!=='marsh')p.out('M7 9L10 12H18M10 12V20',4);
  else p.out('M8 12H16',4);
  if(c==='dark'||c==='northern')p.out('M7 9L12.5 5L18 9',4);
  else p.fit('M8 9V7H10V9M12 9V7H14V9',4,'fine');
  p.fit('M13.5 14V16.5',3,'fine',true);
 }else{
  p.shape('M3.5 12H7.5L12 8L16.5 12H20.5V16H17L12 21L7 16H3.5Z',6);
  p.out('M3.5 12L7 14L12 10L17 14L20.5 12M12 17V21',4);
  if(c==='dark'||c==='northern')p.out('M6 13V8L12 4L18 8V13',7);
  else if(c==='mountain')p.out('M6 13V8L8 5H16L18 8V13',7);
  else if(c==='tropical')p.out('M7 13V5H17V13',7);
  else p.out('M6 13V5H18V13',7);
  p.fit('M8.5 16L10 17.5M14 17.5L15.5 16',3,'fine',true);
 }
 if(!['sylvan','fungal'].includes(c)){
  if(c==='northern')p.fit('M11.5 13Q10 16 11.5 17Q13 16 11.5 13Z',2,'fine');
  else if(c==='mountain'||c==='dark')p.fit(l===4?'M8.5 12V14M15.5 13V15':'M7 6H17',3,'fine');
  if(c==='infernal')p.fit(l===4?'M7 15L10 18H18':'M4.5 16H7L12 19L17 16H19.5',3,'hair');
  else if(c==='tropical')p.fit('M5 22H19M7 20H17',3,'hair');
  else if(c==='marsh'||c==='maritime')p.fit('M3 22Q5 21 7 22M17 22Q19 21 21 22',8,'hair');
  if(p.l)p.fit(l===4?'M10 18H18M12 18V20M7 15L10 18':'M7 16L12 19L17 16',5,'hair');
 }
}
function bastion(p,o){if(o.level<=2)platform(p,o);else if(o.level===3)fightingWalk(p,o);else projection(p,o);}
function draw(o,H){const p=options(pen(o,H),H);if(o.family==='D02')gate(p,o);else bastion(p,o);return p.result();}
module.exports={families,supports:o=>['D02','D03'].includes(o.family),draw};
