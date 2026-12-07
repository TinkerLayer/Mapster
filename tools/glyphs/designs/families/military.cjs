'use strict';
// CG019: cultural troop quarters, low watch accommodation and command posts.
const families=['H03','H04','D08'],n=v=>Math.round(v*100)/100;
const circle=(x,y,r)=>`M${n(x-r)} ${y}A${r} ${r} 0 1 1 ${n(x+r)} ${y}A${r} ${r} 0 1 1 ${n(x-r)} ${y}Z`;
function transform(d,x,y,k=1){const t=d.match(/[MLHVQAZ]|-?\d*\.?\d+/g)||[];let i=0,r='';while(i<t.length){const c=t[i++];r+=c;if(c==='M'||c==='L')r+=n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k);else if(c==='H')r+=n(x+(+t[i++])*k);else if(c==='V')r+=n(y+(+t[i++])*k);else if(c==='Q')r+=n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k)+' '+n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k);else if(c==='A')r+=n(+t[i++]*k)+' '+n(+t[i++]*k)+' '+t[i++]+' '+t[i++]+' '+t[i++]+' '+n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k);}return r;}
const cost=d=>(d.match(/[LHVQAZ]/g)||[]).length;
function rough(d,o,H){if(o.adv!=='primitive'||d.includes('A'))return d;const p=H.pen((x,y)=>{let h=2166136261;for(const c of [o.family,o.culture,o.level,x,y].join('|')){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return [((h&65535)/65535-.5)*.06,((h>>>16)/65535-.5)*.06];}),t=d.match(/[MLHVQZ]|-?\d*\.?\d+/g)||[];let i=0;while(i<t.length){const c=t[i++];if(c==='M'||c==='L')p[c](+t[i++],+t[i++]);else if(c==='H'||c==='V')p[c](+t[i++]);else if(c==='Q')p.Q(+t[i++],+t[i++],+t[i++],+t[i++]);else if(c==='Z')p.Z();}return p.d;}
function pen(o,H){const els=[],queue=[],s=o.tier==='s',l=o.tier==='l',limit={s:24,m:36,l:56}[o.tier],add=(d,w,z,opt={})=>{if(d)els.push({d,w:H.W[w],depth:z,accent:false,fill:null,stroke:true,...opt});};const p={els,s,l,o,out:(d,z=0)=>add(rough(d,o,H),'ink',z),line:(d,z=0)=>add(d,'ink',z),fine:(d,z=0)=>add(d,'fine',z),key:(d,z=0)=>add(d,'fine',z,{accent:true}),mask:(d,z=0)=>add(d,'ink',z,{hide:true,stroke:false}),solid:(d,z=0)=>add(d,'ink',z,{fill:'ink',stroke:false}),detail:(d,z=0)=>{if(l&&o.adv!=='primitive')queue.push({d,w:H.W.hair,depth:z,accent:false,fill:null,stroke:true});},result:()=>{let used=els.filter(e=>!e.hide).reduce((a,e)=>a+cost(e.d),0);for(const e of queue)if(used+cost(e.d)<=limit){els.push(e);used+=cost(e.d);}return {els,tier:o.tier,accent:H.DRESS[o.culture].accent};}};p.shape=(d,z=0)=>{p.out(d,z);const closed=(d.match(/M[^M]*Z/g)||[]).join('');if(closed)p.mask(closed,z+.5);};return p;}
function affine(d,x,y,kx=1,ky=kx){const t=d.match(/[MLHVQAZ]|-?\d*\.?\d+/g)||[];let i=0,r='';while(i<t.length){const c=t[i++];r+=c;if(c==='M'||c==='L')r+=n(x+(+t[i++])*kx)+' '+n(y+(+t[i++])*ky);else if(c==='H')r+=n(x+(+t[i++])*kx);else if(c==='V')r+=n(y+(+t[i++])*ky);else if(c==='Q')r+=n(x+(+t[i++])*kx)+' '+n(y+(+t[i++])*ky)+' '+n(x+(+t[i++])*kx)+' '+n(y+(+t[i++])*ky);else if(c==='A')r+=n(+t[i++]*kx)+' '+n(+t[i++]*ky)+' '+t[i++]+' '+t[i++]+' '+t[i++]+' '+n(x+(+t[i++])*kx)+' '+n(y+(+t[i++])*ky);}return r;}
function sub(p,x=0,y=0,kx=1,ky=kx){const a={...p};for(const f of ['out','line','fine','key','mask','shape','solid','detail'])a[f]=(d,z=0)=>p[f](affine(d,x,y,kx,ky),z);return a;}
const rect=(x,y,w,h)=>`M${x} ${y}H${n(x+w)}V${n(y+h)}H${x}Z`;
// Optional fittings are offered in semantic order after the silhouette. Their
// named pen stays fixed on screen; geometry is never shrunk to fit a budget.
function options(p,H){p.opt=[];p.fit=(d,z=2,w='fine',accent=false)=>{if(d)p.opt.push({d,w:H.W[w],depth:z,accent,fill:null,stroke:true});};p.group=els=>p.opt.unshift({group:els});const result=p.result;p.result=()=>{let used=p.els.filter(e=>!e.hide).reduce((v,e)=>v+cost(e.d),0),limit={s:24,m:36,l:56}[p.o.tier];for(const e of p.opt){const es=e.group||[e],c=es.filter(x=>!x.hide).reduce((v,x)=>v+cost(x.d),0);if(used+c<=limit){p.els.push(...es);used+=c;}}return result();};return p;}
function fitShape(p,d,z=2,w='fine'){const i=p.opt.length;p.fit(d,z,w);p.opt[i]={group:[p.opt[i],{d,w:p.opt[i].w,depth:z+.5,accent:false,fill:null,stroke:false,hide:true}]};}
function door(p,x,b,w=3,h=5,arch=false,z=2,optional=false){const a=n(x-w/2),r=n(x+w/2),t=n(b-h),d=arch?`M${a} ${b}V${n(t+1.5)}Q${x} ${n(t-1)} ${r} ${n(t+1.5)}V${b}`:`M${a} ${b}V${t}H${r}V${b}`;if(optional)p.fit(d,z,'ink');else p.out(d,z);}
function window(p,x,y,w=2,h=1.8,z=2){if(p.s)p.fit(`M${n(x-w/2)} ${y}H${n(x+w/2)}`,z);else fitShape(p,rect(n(x-w/2),n(y-h/2),w,h),z);}
function leaf(p,x,y,dx,dy,z=2){p.fit(`M${x} ${y}Q${x} ${n(y+dy)} ${n(x+dx)} ${n(y+dy)}Q${n(x+dx)} ${y} ${x} ${y}Z`,z,'hair');}
function cap(p,x,w,e,t,z=5){p.shape(`M${n(x-w/2)} ${e}Q${n(x-w*.35)} ${t} ${x} ${t}Q${n(x+w*.35)} ${t} ${n(x+w/2)} ${e}Z`,z);}
function mass(p,o,a,r,b,e,t,opt={}){const c=o.culture,m=n((a+r)/2),z=opt.z||7,wide=r-a;
 if(c==='sylvan'){
  p.shape(`M${a} ${b}Q${n(a+1)} ${n(e+3)} ${a} ${e}Q${m} ${n(t-3)} ${r} ${e}Q${n(r-1)} ${n(e+3)} ${r} ${b}Z`,z);
  p.fit(`M${a} ${n(e+1)}L${n(a-1)} ${n(e-2)}M${r} ${n(e+1)}L${n(r+1)} ${n(e-2)}`,z-1);leaf(p,a,n(e-1),-1.3,-2.5,z-1);leaf(p,r,n(e-1),1.3,-2.5,z-1);
 }
 else if(c==='mountain'){
  p.shape(p.s?`M${a} ${b}L${n(a+1)} ${e}L${n(a+3)} ${t}H${n(r-3)}L${n(r-1)} ${e}L${r} ${b}Z`:`M${a} ${b}L${n(a+.5)} ${n(e+3)}L${n(a+2)} ${n(t+1)}L${n(a+4)} ${t}H${n(r-4)}L${n(r-2)} ${n(t+1)}L${n(r-.5)} ${n(e+3)}L${r} ${b}Z`,z);
  p.fit(`M${n(a+2)} ${b}V${e}H${n(r-2)}V${b}`,z-1,'ink');p.fit(`M${n(a+1.5)} ${n(b-3)}L${n(a+2)} ${n(b-5)}M${n(r-2)} ${n(b-4)}L${n(r-1)} ${n(b-2)}`,z-1,'hair');
 }
 else if(c==='desert')p.shape(`M${a} ${b}V${n(e+1)}Q${a} ${e} ${n(a+1)} ${e}H${n(r-1)}Q${r} ${e} ${r} ${n(e+1)}V${b}Z`,z);
 else if(c==='infernal'){
  p.shape(`M${a} ${b}V${e}L${n(a+1.5)} ${n(e-1.3)}H${n(r-1.5)}L${r} ${e}V${b}Z`,z);
  p.fit(`M${n(a+1)} ${n(e+1)}H${n(r-1)}`,z-1,'ink');p.fit(`M${n(a+1)} ${n(b-2)}H${n(a+3)}M${n(r-3)} ${n(b-2)}H${n(r-1)}`,z-1,'hair');
 }
 else if(c==='fungal'){
  p.out(`M${n(a+1)} ${e}V${b}H${n(r-1)}V${e}`,z);p.mask(rect(n(a+1),e,wide-2,b-e),z+.5);cap(p,m,wide+1,e,t,z-1);
  if(!p.s)p.fit(`M${n(m-wide*.2)} ${n(e-1.5)}Q${n(m-wide*.15)} ${n(e-3)} ${n(m-wide*.1)} ${n(e-1.5)}M${n(m+wide*.12)} ${n(e-2)}Q${n(m+wide*.17)} ${n(e-3.5)} ${n(m+wide*.22)} ${n(e-2)}`,z-2,'hair');
 }
 else if(c==='dark'||c==='marsh')p.shape(`M${a} ${b}V${e}Q${m} ${n(t-3)} ${r} ${e}V${b}Z`,z);
 else if(c==='northern'){
  p.shape(`M${a} ${b}L${n(a+1)} ${e}L${n(a+3)} ${t}H${n(r-3)}L${n(r-1)} ${e}L${r} ${b}Z`,z);
  p.fit(`M${n(a+1.8)} ${n(e+.1)}L${n(a+3.5)} ${n(t+1.3)}H${n(r-3.5)}L${n(r-1.8)} ${n(e+.1)}`,z-1,'fine');
 }
 else if(c==='tropical')p.shape(`M${a} ${b}V${e}L${m} ${t}L${r} ${e}V${b}Z`,z);
 else p.shape(`M${a} ${b}V${e}L${n(a+3)} ${t}H${n(r-3)}L${r} ${e}V${b}Z`,z);
 if(!['mountain','fungal','desert','infernal'].includes(c))p.fit(`M${a} ${e}H${r}`,z-1,'ink');
 if(c==='heartland'&&!p.s)p.fit(`M${n(a+1)} ${n(e+1)}V${n(b-1)}M${n(r-1)} ${n(e+1)}V${n(b-1)}`,z-1,'hair');
 if(['tropical','marsh'].includes(c)&&!p.s)p.fit(`M${a} ${e}Q${n(a+1)} ${n(e+1)} ${n(a+2)} ${e}M${n(r-2)} ${e}Q${n(r-1)} ${n(e+1)} ${r} ${e}`,z-1,'hair');
 if(['holy','maritime'].includes(c))p.fit(`M${n(a+.7)} ${n(b-2)}H${n(a+2.5)}M${n(r-2.5)} ${n(b-2)}H${n(r-.7)}`,z-1,'hair');
 if(opt.door)door(p,opt.dx||m,b,opt.dw||3,opt.dh||Math.min(5,b-e-1),['mountain','holy','dark','desert','fungal'].includes(c),z-2,p.s&&opt.optionalDoor);
 return {a,r,b,e,t,m};
}
function wing(p,o,a,r,b,e,t,z=4){const c=o.culture,m=n((a+r)/2);
 if(c==='fungal'){p.out(`M${n(a+.4)} ${e}V${b}M${n(r-.4)} ${e}V${b}`,z);cap(p,m,r-a+.4,e,t,z-1);}
 else if(['desert','infernal','mountain'].includes(c)){p.out(`M${a} ${b}V${e}H${r}V${b}`,z);p.mask(`M${a} ${b}V${e}H${r}V${b}Z`,z+.5);}
 else if(['sylvan','dark','marsh'].includes(c)){p.out(`M${a} ${b}V${e}Q${m} ${n(t-1)} ${r} ${e}V${b}`,z);p.mask(`M${a} ${b}V${e}Q${m} ${n(t-1)} ${r} ${e}V${b}Z`,z+.5);}
 else{p.out(`M${a} ${b}V${e}L${m} ${t}L${r} ${e}V${b}`,z);p.mask(`M${a} ${b}V${e}L${m} ${t}L${r} ${e}V${b}Z`,z+.5);}
 window(p,m,n((b+e)/2),1.3,1.8,z-1);if(!p.s)p.fit(`M${a} ${b}H${r}`,z-1);
}
function base(p,o,a,r,b=19,end=22){const c=o.culture;if(c==='marsh'||(c==='tropical'&&o.level<4)){p.out(`M${a} ${b}H${r}M${n(a+1.5)} ${b}V${end}M${n(r-1.5)} ${b}V${end}`,5);if(!p.s)p.fit(`M${n(a+2)} ${n(b+1)}L${n(r-2)} ${end}`,6,'hair');}
 else if(c==='sylvan'){p.out(`M${a} ${b}H${r}M${n(a+1)} ${end}Q${n(a+3)} ${n(b+1)} ${n(a+1)} ${b}M${n(r-1)} ${end}Q${n(r-3)} ${n(b+1)} ${n(r-1)} ${b}`,6);}
 else if(c==='tropical')p.out(`M${n(a-1)} ${end}V${b}H${n(r+1)}V${end}`,6);
}
function tent(p,c,a,r,b,t,z=6){const m=n((a+r)/2);
 if(c==='fungal'){cap(p,m,r-a,t+4,t,z);p.out(`M${n(a+1)} ${n(t+4)}V${b}H${n(r-1)}V${n(t+4)}`,z+1);door(p,m,b,2.5,4,true,z-2);}
 else if(c==='mountain'){p.shape(`M${a} ${b}L${n(a+1)} ${n(t+3)}L${m} ${t}L${n(r-1)} ${n(t+3)}L${r} ${b}Z`,z);door(p,m,b,2.5,4,true,z-2);}
 else if(c==='sylvan'){p.out(`M${a} ${b}Q${n(a+2)} ${n(t+3)} ${m} ${t}Q${n(r-2)} ${n(t+3)} ${r} ${b}`,z);p.out(`M${n(a+1)} ${n(b-3)}Q${m} ${b} ${n(r-1)} ${n(b-3)}`,z-1);}
 else{p.shape(`M${a} ${b}L${m} ${t}L${r} ${b}Z`,z);p.out(`M${n(m-1.5)} ${b}L${m} ${n(t+4)}L${n(m+1.5)} ${b}`,z-1);p.fit(`M${m} ${t}L${n(r-1.5)} ${b}`,z-1,'hair');}
}
function barracks(p,o){const l=o.level,c=o.culture,raised=['tropical','marsh','sylvan'].includes(c),b=raised?18:21;
 if(l===1){tent(p,c,3.5,11,21,11,6);tent(p,c,12,20.5,21,8.5,8);p.fit('M3.5 22H20.5',3);p.fit('M6 19H8M15.5 19H17.5',3,'fine');return;}
 if(l===2){mass(p,o,5,20,b,13,8,{door:true,dx:9,dw:3,dh:4.5});base(p,o,5,20,b);window(p,15,16,3,2);if(!p.s)p.fit('M13.5 16H16.5M15 15V17',2,'hair');}
 else if(l===3){mass(p,o,3.5,20.5,b,12,6.5,{door:true,dx:7,dw:2.8,dh:5});base(p,o,3.5,20.5,b);for(const x of [11,15,18])window(p,x,raised?15:16,1.8,2);if(c==='sylvan'&&!p.s)p.fit('M9 15Q12 18 15 15',2);}
 else{const floor=raised?17:17.5;mass(p,o,4.5,19.5,floor,l===4?10:8.8,l===4?5.5:3.8,{door:true,dh:4.5,optionalDoor:true});
  if(l===4){wing(p,o,16,21,b,raised?12:13,raised?8:9);if(!p.s)wing(p,o,3,7,b,raised?12:13,raised?8:9);}
  else{wing(p,o,3,7.5,b,raised?11:12,raised?7:8);wing(p,o,16.5,21,b,raised?11:12,raised?7:8);}
  p.out(`M7.5 ${b}H16.5`,4);base(p,o,3,21,b);for(const x of [8,16])window(p,x,l===4?13:12,1.8,1.8,6);if(!p.s)p.fit(`M9 ${n(b-1)}H15`,3,'hair');
 }
 p.fit(l<4?`M${l===2?9:7} ${n(b-1.6)}V${n(b-.9)}`:`M12 ${n((raised?17:17.5)-1.7)}V${n((raised?17:17.5)-1)}`,1,'fine',true);
 if(c==='infernal'&&l>=3)for(const x of [10,14,18])p.fit(`M${x} 12V13.5`,3,'hair');
 if(c==='mountain'&&l>=4)p.fit('M9 9H15M6 15H8M16 15H18',3,'hair');
}
function spear(p){p.line('M4 21V12',1);p.shape('M4 7.5L2.6 12H5.4Z',1);p.fit('M3.2 17H4.8',.5,'fine',true);}
function lamp(p,x,y){if(p.s)return;fitShape(p,`M${n(x-1)} ${n(y+3)}V${n(y+1)}Q${x} ${n(y-1)} ${n(x+1)} ${n(y+1)}V${n(y+3)}Z`,1);p.fit(`M${x} ${n(y+1)}V${n(y+2.2)}`,.5,'hair');}
function guardhouse(p,o){const l=o.level,c=o.culture,raised=['sylvan','marsh','tropical'].includes(c),b=c==='sylvan'?16:raised?18:21;spear(p);
 if(l===1){const a=8,r=20,t=11;p.out(`M${a} ${b}V${n(t+2)}L${r} ${t}V${b}`,7);p.out(`M10 ${n(b-2)}H17M11 ${n(b-2)}V${b}`,3);if(raised)base(p,o,a,r,b);lamp(p,18,n(b-5));return;}
 const a=l===2?9:8,r=l<=3?21:18.5,e=l===2?(raised?10:14):l===3?(raised?9:12):l===4?(raised?9:12):(raised?8:10),t=l===2?7:l===3?5.5:l===4?5.5:3.8;
 mass(p,o,a,r,b,e,t,{door:true,dx:l<=3?13:12.5,dh:Math.min(5,b-e-1)});
 if(l>=4)wing(p,o,18,21,b,raised?12:15,raised?9:12,4);
 base(p,o,a,l>=4?21:r,b);
 const lit=c==='holy'||c==='dark';
 if(l===2&&!lit)window(p,18,n(e+3),1.8,1.6);
 if(l>=3&&!lit){window(p,l<=3?18:16,n(e+3),1.8,2);if(!p.s)p.fit(`M${l<=3?18:16} ${n(e+2)}V${n(e+4)}`,1,'hair');}
 if(l===5){p.out(c==='fungal'?`M9 ${n(e+5)}H17.5`:`M${a} ${n(e+5)}H18.5`,5);if(!p.s)window(p,12.5,n(e+2),2,1.5);}
 if(c==='sylvan'){p.fit('M9 14Q12 16 15 14',2);leaf(p,8,9,-1.7,-2,2);leaf(p,21,9,1.7,-2,2);}
 if(lit)lamp(p,l<=3?18:16,n(b-7));
 if(c==='desert')p.fit(`M10.5 ${n(b-6)}H15.5L16 ${n(b-5)}`,1,'ink');
 if(c==='infernal'&&!p.s)p.fit(`M10 ${n(b-5)}H15M10 ${n(b-3)}H11M14 ${n(b-3)}H15`,1,'hair');
}
function standard(p,o){p.out('M3.5 22V5',1);p.shape(p.s?'M3.5 5H7L3.5 9Z':'M3.5 5H7L6 7.5L7 10H3.5Z',1);p.fit('M4.5 6.5H5.7',.5,'fine',true);}
function table(p,a,r,top=15,b=21){if(p.s)p.out(`M${a} ${top}H${r}M${n(a+1)} ${top}V${b}M${n(r-1)} ${top}V${b}`,1);else{p.shape(`M${a} ${top}H${r}V${n(top+1.4)}H${a}Z`,1);p.out(`M${n(a+1)} ${n(top+1.4)}V${b}M${n(r-1)} ${n(top+1.4)}V${b}`,1);fitShape(p,`M${n(a+1.4)} ${top}V${n(top-2.8)}H${n(r-1.4)}V${top}Z`,.5);p.fit(`M${n(a+2.1)} ${n(top-1)}L${n(a+3)} ${n(top-1.9)}L${n(a+4)} ${n(top-1)}`,0,'hair');}}
function canopy(p,o,a,r,b,e,t){const c=o.culture,m=n((a+r)/2);
 if(['desert','maritime'].includes(c))p.out(`M${a} ${b}V${e}Q${m} ${n(e+1)} ${m} ${t}Q${m} ${n(e+1)} ${r} ${e}V${b}`,7);
 else if(c==='sylvan')p.out(`M${a} ${b}Q${n(a+1)} ${n(e+3)} ${a} ${e}Q${m} ${n(t-2)} ${r} ${e}Q${n(r-1)} ${n(e+3)} ${r} ${b}`,7);
 else if(c==='mountain'||c==='infernal')p.out(`M${a} ${b}V${e}H${r}V${b}`,7);
 else if(c==='fungal'){p.out(`M${n(a+1)} ${e}V${b}M${n(r-1)} ${e}V${b}`,7);cap(p,m,r-a,e,t,6);}
 else if(c==='marsh'||c==='dark')p.out(`M${a} ${b}V${e}Q${m} ${n(t-3)} ${r} ${e}V${b}`,7);
 else p.out(`M${a} ${b}V${e}L${m} ${t}L${r} ${e}V${b}`,7);
 if(!['desert','maritime','fungal','mountain','infernal'].includes(c))p.fit(`M${a} ${e}H${r}`,6,'ink');
 if(c==='sylvan'){leaf(p,a,e,-1.4,-2,4);leaf(p,r,e,1.4,-2,4);}
}
function command(p,o){const l=o.level,c=o.culture,raised=['sylvan','marsh','tropical'].includes(c),b=raised?18:21;standard(p,o);
 if(l===1){p.shape('M12 20Q8 18 12 13Q11.5 16.5 14.5 15Q17 19 12 20Z',3);p.out('M9 21H16M8 20L7 18H9M17 18H19L18 20',3);p.fit('M11 18L12 16L13 18',2,'fine',true);return;}
 if(l===2){canopy(p,o,8,21,b,11,6);table(p,10,19,raised?14:15,b);base(p,o,8,21,b);}
 else if(l===3){mass(p,o,8,21,b,raised?10:12,5,{door:false});table(p,10,19,raised?14:15,b);base(p,o,8,21,b);if(!p.s){window(p,9.5,raised?12:14,1.2,1.6,3);window(p,19.5,raised?12:14,1.2,1.6,3);}}
 else if(l===4){mass(p,o,8.5,21,b,raised?8.5:10,3.8);wing(p,o,7,10,b,raised?12:15,raised?9:12,4);table(p,11,19,raised?14:15,b);base(p,o,7,21,b);if(!p.s){window(p,12,raised?11:12,1.5,1.5,3);window(p,17,raised?11:12,1.5,1.5,3);}}
 else{mass(p,o,9,20,raised?15.5:17,8,3.8);wing(p,o,7,10,b,raised?12:14,raised?8:10,4);wing(p,o,18,21,b,raised?12:14,raised?8:10,4);table(p,11,18,raised?14:16,b);base(p,o,7,21,b);p.fit(`M10 ${b}H18`,3);if(!p.s){window(p,11.5,10.5,1.5,1.5,3);window(p,17,10.5,1.5,1.5,3);}}
 if(c==='desert'&&l>=3)p.fit(`M10 ${n(b-6)}H19M10 ${n(b-6)}V${b}M19 ${n(b-6)}V${b}`,3,'ink');
 if(c==='tropical'&&l>=4)p.fit(`M11 ${n(b+1)}H17`,3);
}
module.exports={families,supports:o=>families.includes(o.family),draw:(o,H)=>{const p=options(pen(o,H),H);if(o.family==='H03')barracks(p,o);else if(o.family==='H04')guardhouse(p,o);else command(p,o);return p.result();}};
