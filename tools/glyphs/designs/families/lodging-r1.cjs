'use strict';
// CG020 R1: supplied religious lodging, whole-mount stable and hospitality matrices.
const families=['H05','H06','D07'],n=v=>Math.round(v*100)/100;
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
function flag(p,x=3.5,t=4,b=22,z=1){const w=x>=19?2.5:2.8,short=b-t<3.1;p.out(`M${x} ${b}V${t}`,z);p.shape(p.s||short?`M${x} ${t}H${n(x+w)}L${x} ${n(t+Math.min(3,b-t))}Z`:`M${x} ${t}Q${n(x+1.3)} ${n(t+.6)} ${n(x+w)} ${t}V${n(t+1.8)}Q${n(x+1.3)} ${n(t+2.4)} ${x} ${n(t+1.8)}Z`,z);if(!short)p.fit(`M${n(x+.7)} ${n(t+1)}H${n(x+1.7)}`,z-.4,'fine',true);}
function spots(p,x,y,z=2){if(!p.s)p.fit(circle(n(x-2),y,.45)+circle(n(x+2),n(y+.5),.5),z,'hair');}
function floor(p,a,r,b,end=22,stone=false,z=5){p.out(stone?`M${a} ${end}V${b}H${r}V${end}`:`M${a} ${b}H${r}M${n(a+1.5)} ${b}V${end}M${n(r-1.5)} ${b}V${end}`,z);if(!p.s)p.fit(stone?`M${n(a+2)} ${n(b+1.5)}H${n(r-2)}`:`M${n((a+r)/2)} ${b}V${end}`,z-1,'hair');}
function crest(p,c,x,t,z=3){if(c==='northern'&&!p.s)p.fit(`M${n(x-1.7)} ${n(t-1.5)}L${n(x+1.7)} ${n(t+1.5)}M${n(x+1.7)} ${n(t-1.5)}L${n(x-1.7)} ${n(t+1.5)}`,z+2,'ink');if(c==='dark'&&!p.s)p.fit(`M${n(x-2)} ${n(t+.5)}Q${n(x-3)} ${n(t-2)} ${n(x-2)} ${n(t-2)}M${n(x+2)} ${n(t+.5)}Q${n(x+3)} ${n(t-2)} ${n(x+2)} ${n(t-2)}`,z+2,'ink');}
function building(p,c,a,r,b,e,t,opt={}){const z=opt.z||7,m=n((a+r)/2),form=opt.form||c;
 if(form==='fungal'){p.out(`M${n(a+1)} ${e}V${b}H${n(r-1)}V${e}`,z);p.mask(rect(n(a+1),e,r-a-2,b-e),z+.5);cap(p,m,r-a+1,e,t,z-1);spots(p,m,n((e+t)/2),z-2);}
 else if(form==='sylvan')p.shape(`M${a} ${b}Q${n(a+1)} ${n(e+2)} ${a} ${e}Q${n(m-3)} ${n(t+2)} ${m} ${t}Q${n(m+3)} ${n(t+2)} ${r} ${e}Q${n(r-1)} ${n(e+2)} ${r} ${b}Z`,z);
 else if(form==='dark')p.shape(`M${a} ${b}V${e}Q${n(m-1)} ${n(t+3)} ${m} ${t}Q${n(m+1)} ${n(t+3)} ${r} ${e}V${b}Z`,z);
 else if(form==='desert'||form==='flat')p.shape(`M${a} ${b}V${e}H${r}V${b}Z`,z);
 else if(form==='hip'||form==='marsh'||form==='mountain')p.shape(`M${a} ${b}V${e}L${n(a+2.5)} ${t}H${n(r-2.5)}L${r} ${e}V${b}Z`,z);
 else p.shape(`M${a} ${b}V${e}L${m} ${t}L${r} ${e}V${b}Z`,z);
 if(!['fungal','desert','flat'].includes(form))p.fit(`M${a} ${e}H${r}`,z-1,'ink');
 if(!opt.blank)door(p,opt.dx||m,b,opt.dw||3.1,opt.dh||Math.min(5,b-e-.8),opt.arch||['mountain','holy','dark','fungal','desert'].includes(c),z-2);
 if(form==='sylvan'){p.fit(`M${a} ${n(e+1)}Q${n(a-1)} ${n(e-1)} ${n(a-1)} ${n(e-3)}M${r} ${n(e+1)}Q${n(r+1)} ${n(e-1)} ${n(r+1)} ${n(e-3)}`,z-1);leaf(p,a,n(e-1),-1.5,-2,z-1);leaf(p,r,n(e-1),1.5,-2,z-1);}
 if(['tropical','marsh'].includes(c)&&!p.s)p.fit(`M${a} ${e}Q${n(a+1)} ${n(e+1)} ${n(a+2)} ${e}M${n(r-2)} ${e}Q${n(r-1)} ${n(e+1)} ${r} ${e}`,z-1,'hair');
 if(c==='northern')p.fit(`M${n(a+1)} ${n(e-.7)}L${m} ${n(t+2)}L${n(r-1)} ${n(e-.7)}`,z-1);crest(p,c,m,t,z-1);
 if(!p.s&&['heartland','northern','tropical','marsh'].includes(c))p.fit(`M${n(a+1.2)} ${n(e+.8)}V${n(b-1)}M${n(r-1.2)} ${n(e+.8)}V${n(b-1)}`,z-1,'hair');
 if(['mountain','holy','infernal','desert','maritime'].includes(c))p.fit(`M${n(a+.7)} ${n(b-2)}H${n(a+2)}M${n(r-2)} ${n(b-2)}H${n(r-.7)}`,z-1,'hair');
 if(opt.windows){window(p,n(a+2),n(e+(b-e)*.44),1.4,1.7,z);window(p,n(r-2),n(e+(b-e)*.44),1.4,1.7,z);}
 if(opt.frame&&!p.s){p.fit(form==='sylvan'?`M${n(a+1)} ${n(e-.8)}Q${n(m-2)} ${n(t+3)} ${m} ${n(t+2)}Q${n(m+2)} ${n(t+3)} ${n(r-1)} ${n(e-.8)}`:`M${n(a+1.2)} ${n(e-.8)}L${m} ${n(t+2)}L${n(r-1.2)} ${n(e-.8)}`,z-2);}
 return {a,r,b,e,t,m};
}
function side(p,c,a,r,b,e,t,z=5){const m=n((a+r)/2);if(c==='fungal'){p.out(`M${n(a+.5)} ${e}V${b}M${n(r-.5)} ${e}V${b}`,z);cap(p,m,r-a+.4,e,t,z-1);}
 else if(['desert','mountain','infernal','flat'].includes(c)){p.out(`M${a} ${b}V${e}H${r}V${b}`,z);p.mask(`M${a} ${b}V${e}H${r}V${b}Z`,z+.5);}
 else{const top=c==='sylvan'||c==='dark'?`Q${m} ${n(t-1)} ${r} ${e}`:`L${m} ${t}L${r} ${e}`;p.out(`M${a} ${b}V${e}${top}V${b}`,z);p.mask(`M${a} ${b}V${e}${top}V${b}Z`,z+.5);}
 window(p,m,n(e+(b-e)*.5),1.2,1.8,z-1);
}
function tower(p,c,a,r,b=22,e=10,t=6.5,opt={}){const m=n((a+r)/2),z=opt.z||5;
 if(c==='fungal'){p.out(`M${n(a+1)} ${e}V${b}M${n(r-1)} ${e}V${b}`,z);cap(p,m,r-a+2,e,t,z-1);window(p,m,n(e+3),1.4,2,z-1);return;}
 if(opt.wood&&p.s&&opt.compact)p.shape(`M${a} ${b}V${e}L${m} ${t}L${r} ${e}V${b}Z`,z);
 else if(opt.wood){const f=n(e+3);p.out(`M${a} ${e}H${r}V${f}H${a}Z`,z);p.out(`M${n(a+.4)} ${f}V${b}M${n(r-.4)} ${f}V${b}`,z);if(!opt.open)p.out(`M${n(a-.4)} ${e}L${m} ${t}L${n(r+.4)} ${e}`,z-1);p.fit(`M${n(a+.4)} ${f}L${n(r-.4)} ${b}M${n(r-.4)} ${f}L${n(a+.4)} ${b}`,z-1,'ink');if(!p.s)p.fit(`M${n(a+1)} ${n(e+1)}V${n(f-.5)}M${n(r-1)} ${n(e+1)}V${n(f-.5)}`,z-1,'hair');}
 else{const flat=opt.flat||c==='desert'||c==='infernal';p.shape(`M${a} ${b}V${e}${flat?`H${r}`:`L${m} ${t}L${r} ${e}`}V${b}Z`,z);p.fit(`M${a} ${n(e+1)}H${r}`,z-1);window(p,m,n(e+4),1.3,2,z-1);if(!p.s)p.fit(`M${n(a+.5)} ${n(b-3)}H${n(a+1.8)}M${n(r-1.8)} ${n(b-5)}H${n(r-.5)}`,z,'hair');}
}
function canvas(p,a,r,b,t,opt={}){const m=n((a+r)/2),e=opt.e||n(t+5),z=opt.z||7;
 if(opt.pavilion){p.shape(`M${a} ${b}V${e}Q${n(m-2)} ${n(t+3)} ${m} ${t}Q${n(m+2)} ${n(t+3)} ${r} ${e}V${b}Z`,z);p.fit(`M${a} ${e}Q${m} ${n(e+1.5)} ${r} ${e}`,z-1);door(p,m,b,3,Math.min(5,b-e-.8),false,z-2);if(!p.s){p.fit(`M${n(a+1)} ${n(e+1)}Q${n(a+2)} ${n(e+2.5)} ${n(a+3)} ${n(e+1)}M${n(r-3)} ${n(e+1)}Q${n(r-2)} ${n(e+2.5)} ${n(r-1)} ${n(e+1)}`,z-1,'hair');}}
 else{p.shape(`M${a} ${b}Q${n(m-2)} ${n(b-2)} ${m} ${t}Q${n(m+2)} ${n(b-2)} ${r} ${b}Z`,z);p.out(`M${n(m-1.4)} ${b}L${m} ${n(t+3.8)}L${n(m+1.4)} ${b}`,z-1);if(!p.s)p.fit(`M${m} ${t}L${n(r-1)} ${b}`,z-1,'hair');}
}
function palisade(p,a,r,b=22,t=17,z=8){if(p.s)return;p.fit(`M${a} ${b}V${t}M${r} ${b}V${t}M${a} ${n(b-1.8)}H${r}`,z,'hair');}
function tree(p,x,b=22,t=7,palm=false,z=9){if(p.s)return;const d=palm?`M${x} ${b}Q${n(x+.8)} ${n(t+5)} ${x} ${n(t+2)}M${x} ${n(t+2)}Q${n(x-1.8)} ${n(t-1)} ${n(x-2.3)} ${n(t+2)}M${x} ${n(t+2)}Q${n(x+1.8)} ${n(t-1)} ${n(x+2.3)} ${n(t+2)}M${x} ${n(t+2)}L${x} ${t}`:`M${x} ${b}V${n(t+6)}M${n(x-1.3)} ${n(t+5)}Q${n(x-3.5)} ${n(t+3)} ${n(x-1.5)} ${n(t+2)}Q${x} ${n(t-1)} ${n(x+1.5)} ${n(t+2)}Q${n(x+3.5)} ${n(t+3)} ${n(x+1.3)} ${n(t+5)}Z`;p.fit(d,z,'hair');}
function brazier(p,x,b=22,t=9,z=3){if(p.s){p.fit(`M${x} ${b}V${n(t+3)}M${n(x-1)} ${n(t+3)}H${n(x+1)}`,z);return;}p.fit(`M${n(x-.6)} ${b}V${n(t+4)}H${n(x+.6)}V${b}M${n(x-1.3)} ${n(t+2.5)}Q${x} ${n(t+5)} ${n(x+1.3)} ${n(t+2.5)}Z`,z);p.fit(`M${x} ${n(t+2.5)}Q${n(x-2)} ${n(t+1)} ${x} ${n(t-1)}Q${n(x+.2)} ${n(t+1)} ${n(x+1)} ${t}Q${n(x+2)} ${n(t+2)} ${x} ${n(t+2.5)}Z`,z-1);
}
function scenery(p,c,kind='military'){if(c==='sylvan'){tree(p,3.5);tree(p,20.5);}else if(c==='desert'||c==='tropical')tree(p,3.5,22,8,true);else if(c==='infernal'){if(kind==='military'){brazier(p,3.5);brazier(p,20.5);}else if(!p.s)p.fit('M18 8V4H19.5V8M18.7 3Q21 1.5 22 2',8,'hair');}else if(c!=='fungal'){palisade(p,3,6);palisade(p,18,21);}if(c==='mountain'&&!p.s)p.fit('M2.8 22L3.5 18L5 17M19 17L20.5 18L21.2 22',8,'hair');}
function raisedHall(p,o,a,r,b,e,t,opt={}){building(p,o.culture,a,r,b,e,t,{frame:true,...opt});floor(p,n(a-.7),n(r+.7),b,22,!!opt.stone);if(!p.s)p.fit(`M${n((a+r)/2-2)} ${n(b+1)}H${n((a+r)/2+2)}M${n((a+r)/2-2.5)} ${n(b+2.5)}H${n((a+r)/2+2.5)}`,3);}
function faith(p,c,x,t,z=2){if(['heartland','mountain','maritime','holy'].includes(c)){if(t<5&&p.s)return;p.fit(`M${x} ${n(t-(p.s?3.6:3))}V${t}M${n(x-1.8)} ${n(t-1.8)}H${n(x+1.8)}`,z,'fine');}else if(c==='northern'||c==='sylvan')crest(p,c==='sylvan'?'northern':c,x,t,z);}
function turret(p,c,a,r,b=21,e=9,t=5,z=4){if(c==='desert'){const m=n((a+r)/2);p.shape(`M${a} ${b}V${e}Q${m} ${n(2*t-e)} ${r} ${e}V${b}Z`,z);window(p,m,n(e+4),1.2,1.8,z-1);}else tower(p,c,a,r,b,e,t,{z,wood:['tropical','marsh'].includes(c)});}
function domeHall(p,c,a,r,b,e,t,opt={}){const m=n((a+r)/2),z=opt.z||7;p.shape(`M${a} ${b}V${e}Q${n(a+2)} ${t} ${m} ${t}Q${n(r-2)} ${t} ${r} ${e}V${b}Z`,z);if(!opt.blank)door(p,m,b,opt.dw||3.4,opt.dh||5.8,true,z-2);p.fit(`M${a} ${e}H${r}`,z-1);if(opt.windows){window(p,n(a+2),n(e+3),1.2,1.7,z-1);window(p,n(r-2),n(e+3),1.2,1.7,z-1);}}
function cot(p,a=8,r=16,b=20){p.out(`M${a} ${n(b-4)}V${b}M${a} ${n(b-2)}H${r}V${b}`,3);p.fit(`M${a} ${n(b-3)}H${n(a+3)}`,2);}
function retreat(p,o){const c=o.culture,l=o.level;
 if(c==='fungal'){const a=l===1?8:l===2?7:l===3?6.5:l===4?6:7,r=l===1?16:l===2?17:l===3?17.5:l===4?16:17,e=l===1?13:l===2?12:10,t=l===1?7:l===2?5.5:l===3?4.5:l===4?4:3.5;building(p,c,a,r,21,e,t,{dw:l===1?2.7:3.5,dh:l===1?5:7,windows:l>=3});side(p,c,3.5,7,21,l>=4?15:17,l>=4?10:12);if(l>=4)turret(p,c,17,21,21,l===4?10:9,l===4?5:4);else side(p,c,17,20.5,21,17,12);return;}
 if(c==='sylvan'){
  if(l<=4){const a=l===1?7:l===2?6:l===3?5:4.5,r=24-a;raisedHall(p,o,a,r,17,l===1?12:l===2?11:10,l===1?7:l===2?6:l===3?4.8:4.3,{windows:l>=2,dh:4,form:'sylvan'});if(l>=2&&!p.s)p.fit(`M${a} 17V14M${r} 17V14M${a} 15.5H${r}`,3,'ink');tree(p,3.8,22,9);tree(p,20.2,22,8);}
  else{building(p,c,6,18,21,13,4,{dh:8,dw:4,arch:true,windows:false,frame:true});side(p,c,3,7,21,14,8);side(p,c,17,21,21,14,8);tree(p,3.8,22,9);tree(p,20.2,22,8);}return;
 }
 if(c==='tropical'){
  if(l===3){raisedHall(p,o,3.5,11.5,17,12,8,{dw:2.4,dh:4,windows:false});raisedHall(p,o,12.5,20.5,17,10,4,{dw:2.4,dh:4,windows:false});}
  else if(l===5){raisedHall(p,o,6,18,17,10,4,{dw:3.4,dh:5,windows:true});side(p,c,3,7,17,13,9);side(p,c,17,21,17,13,9);p.fit('M5 19H19M4 21H20',2,'ink');}
  else raisedHall(p,o,l===1?7:l===2?5.5:3.5,l===1?17:l===2?18.5:20.5,17,l===1?12:11,l===1?7:l===2?5.5:6,{windows:l>=2,dh:4.5,form:l===4?'hip':undefined});
  tree(p,3.5,22,8,true);if(l>=2)tree(p,20.5,22,7,true);return;
 }
 if(c==='marsh'){
  if(l===3||l===4){const a=l===3?5:3.5,r=24-a;p.out(`M${a} 18V7Q12 11 ${r} 7V18`,7);p.mask(`M${a} 18V7Q12 11 ${r} 7V18Z`,7.5);building(p,c,l===3?8:6.5,l===3?16:17.5,18,13,l===3?10:9,{dw:3,dh:3.8,form:'hip',z:5});floor(p,a,r,18);if(!p.s)p.fit(`M${a} 18V5M${r} 18V5`,6);}
  else raisedHall(p,o,l===1?7:l===2?6:4,l===1?17:l===2?18:20,18,l===1?13:12,l===1?8:l===2?6.5:5.5,{windows:l>=2,dw:3,dh:4.5,form:'hip'});
  if(!p.s)p.fit('M3 22V16M4 22V14M20 22V15M21 22V17',8,'hair');return;
 }
 if(c==='desert'){
  if(l<=2)domeHall(p,c,l===1?7:5.5,l===1?17:18.5,21,l===1?14:12,l===1?9:6.5,{windows:true});
  else if(l===3){domeHall(p,c,6,18,21,12,5.5,{windows:true});side(p,c,3,7,21,15,15);side(p,c,17,21,21,15,15);}
  else if(l===4){domeHall(p,c,4,17,21,12,5.5,{blank:true});door(p,8,21,3,6,true,4);door(p,13,21,3,6,true,4);turret(p,c,17,21,21,8,5);}
  else{domeHall(p,c,7,17,21,11,4.5,{dw:3.8,dh:7});turret(p,c,3,7,21,8,4.5);turret(p,c,17,21,21,8,4.5);}tree(p,3.5,22,8,true);tree(p,20.5,22,9,true);return;
 }
 if(c==='infernal'){
  if(l===1)building(p,c,6,18,21,13,13,{dh:5,windows:true});
  else{domeHall(p,c,l===2?5.5:l===3?4.5:4,l===5?17:16,21,l===2?13:12,l===2?8:l===3?6.5:5.5,{windows:l>=3});turret(p,'heartland',17,21,21,l===2?9:8,l===2?5:4);}
  fitShape(p,'M3.5 21V8H6V21Z',5,'ink');if(!p.s)p.fit('M4.7 7Q6 5.5 6 4.5',4,'hair');return;
 }
 if(c==='dark'){const a=l===1?7:l===2?6:l===3?5:l===4?4.5:6,r=24-a;building(p,c,a,r,21,l===1?13:12,l===1?6:l===2?5:l===3?4.5:l===4?4:3.5,{dw:l===1?3:4,dh:l===1?6:7.5,windows:false,frame:true});if(l===5){turret(p,c,3,6.5,21,11,6);turret(p,c,17.5,21,21,11,6);}else if(!p.s){side(p,c,3.5,7,21,16,11);side(p,c,17,20.5,21,16,11);}return;}
 const nort=c==='northern',holy=c==='holy';
 if(l===1){if(c==='heartland'){building(p,c,7,17,21,13,7,{blank:true});cot(p,8,16,20);faith(p,c,12,7);}else{building(p,c,nort?5:7,nort?19:17,21,nort?14:13,nort?7.5:7,{windows:!nort,dh:5.5,frame:nort});faith(p,c,12,nort?7.5:7);if(nort&&!p.s)turret(p,c,15,18,21,9,5);}return;}
 if(l===5){building(p,c,7,17,21,11,5,{dw:4,dh:7.5,arch:true,frame:true,form:nort?'dark':undefined});turret(p,c,3,7,21,9,5);turret(p,c,17,21,21,9,5);faith(p,c,12,5);if(!p.s)p.fit(circle(12,10,1),3);}
 else{
  const a=l===2?5.5:l===3?4.5:3,r=16.5,e=l===2?14:l===3?13:14,t=l===2?9:l===3?7:8;
  building(p,c,a,r,21,e,t,{windows:true,dh:l===2?4.5:5.5,frame:true,form:l===4?'hip':nort?'heartland':undefined});turret(p,c,16.5,21,21,l===2?9:8,l===2?5:4);faith(p,c,n((a+r)/2),t);
  if(c==='maritime'&&l===4&&!p.s)p.fit('M4 13V9Q10 13 16 9',4,'hair');
 }
 if(c==='mountain'&&!p.s)p.fit('M3 22L4 18L5 19M19 20L20 17L21 22',8,'hair');if(holy&&!p.s)p.fit('M3 22V16M21 22V16',8,'hair');
}
function vessel(p,c,l,z=2){
 if(c==='northern'){p.shape('M8 5Q12 4 16 6Q15 17 5 21Q10 16 8 5Z',z);p.fit('M8.2 7Q12 6 15.8 8',z-1);if(!p.s)p.fit('M10 10L11 12',z-1,'hair',true);return;}
 if(c==='holy'||c==='dark'){p.shape('M6 6H18Q18 14 12 15Q6 14 6 6Z',z);p.out('M12 15V19M8 21L12 19L16 21H8',z);if(!p.s)p.fit(c==='holy'?'M12 8V12M10 10H14':'M13 8Q9 10 13 12',z-1,'hair',true);return;}
 if(c==='sylvan'){p.shape('M5 8Q10 9 16 8Q15 18 10 19Q5 18 5 8Z',z);p.out('M16 10Q22 6 18 14L15 16',z-1);leaf(p,8,16,4,-4,z-1);return;}
 if(c==='desert'){p.shape('M5 10H16Q16 16 10.5 17Q5 16 5 10Z',z);p.out('M16 11Q22 10 18 15H15M8 17H13',z-1);if(!p.s)p.fit('M6 10Q10.5 12 15 10',z-1,'hair');return;}
 if(c==='fungal'){p.shape('M6 11H17Q17 18 11.5 19Q6 18 6 11Z',z);p.out('M17 12Q21 11 19 15H16M9 21H14M11.5 19V21',z-1);cap(p,11.5,15,11,5,z-1);if(!p.s)p.fit(circle(10,8,.55)+circle(14,9,.45),z-2,'hair');return;}
 if(c==='tropical'){p.shape('M7 5Q11.5 3 16 5V20Q11.5 22 7 20Z',z);p.fit('M7 8Q11.5 10 16 8',z-1);p.fit('M10 10V19M13 10V19',z-1,'hair');return;}
 const lidded=c==='mountain',a=6,r=15;
 p.shape(lidded?'M7 7H15L16 20H6Z':'M6 6Q10.5 4.5 15 6V20Q10.5 22 6 20Z',z);p.out(lidded?'M15 9H18Q21 13 18 16H15.7':'M15 8H18Q21 12 18 16H15',z-1);
 if(lidded){p.out('M7 7Q11 2.5 15 7',z-1);p.fit('M10 4H12',z-2,'hair');}
 else if(!p.s)p.fit('M6 6Q10.5 7.5 15 6',z-1,'hair');
 if(c==='marsh')p.fit('M8 8V19M10.5 8V20M13 8V19',z-1,'hair');
 else if(c==='maritime')p.fit('M6 9H15M6 17H15',z-1,'hair');
 else if(c==='infernal'&&!p.s)p.fit('M10.5 18Q7 16 10.5 11Q11 14 13 13Q15 17 10.5 18Z',z-1,'hair',true);
 else if(!p.s)p.fit('M7 18H14',z-1,'hair',true);
}
function bench(p,a=14,r=21,t=17,z=3){p.out(`M${a} ${t}H${r}M${n(a+1)} ${t}V21M${n(r-1)} ${t}V21`,z);if(!p.s)p.fit(`M${a} ${n(t-1.5)}H${r}`,z-1);}
function barrel(p,a=17,r=21,b=21,t=15,z=1){p.shape(`M${a} ${t}Q${n(a-.6)} ${n((t+b)/2)} ${a} ${b}H${r}Q${n(r+.6)} ${n((t+b)/2)} ${r} ${t}Z`,z);p.fit(`M${a} ${n(t+2)}H${r}M${a} ${n(b-1.5)}H${r}`,z-1,'hair');}
function inn(p,o){const c=o.culture,l=o.level;
 if(l<=2){vessel(sub(p,l===1?0:-1,l===1?0:2,l===1?1:.86),c,l);if(l===2){if(['heartland','mountain','maritime'].includes(c))barrel(p);else if(c==='desert'){p.shape('M18 10H20L19.5 13Q23 18 20.5 20H17.5Q15 18 18.5 13Z',1);p.fit('M17 21H21',1);}else if(c==='fungal'){cap(p,19.5,4,18,15,1);p.out('M19.5 18V21',1);}else bench(p);}return;}
 if(l===3){p.out('M4 21V5H20V21',8);p.shape('M3 4H21V6H3Z',7);p.out('M8 6V8M16 6V8',6);if(['desert','holy','dark','infernal','tropical'].includes(c))p.fit('M4 6Q12 10 20 6',5,'hair');}
 else{
  if(c==='fungal'){p.out('M5 11V21M19 11V21',7);cap(p,12,l===4?19:20,11,l===4?5:3.8,6);}
  else if(c==='desert'||c==='infernal'){building(p,c,6,18,21,11,11,{blank:true});p.out('M6 11L12 6L18 11',6);}
  else building(p,c,l===4?4.5:6,l===4?19.5:18,21,12,l===4?5.5:4,{blank:true,frame:true,form:c==='mountain'?'heartland':c==='dark'?'dark':undefined});
  if(l===5){if(p.s){p.out('M3 21V15H6M18 15H21V21',5);p.mask('M3 21V15H6V21ZM18 21V15H21V21Z',5.5);}else{side(p,c,3,7,21,15,10);side(p,c,17,21,21,15,10);}}
 }
 // The clear vessel remains the dominant sign; no foam or secondary badge.
 if(l>=4)p.out('M8 11V9M16 11V9',4);
 vessel(sub(p,4.8,6.9,.6),c,l,3);
 if(!p.s){p.fit('M6.5 9H17.5V21H6.5Z',4,'fine');if(l===3)p.fit('M3 22H21',7);}
 if(l>=4&&!p.s){if(['heartland','mountain','northern','maritime'].includes(c))p.fit('M18 13V6H19.5V13',8,'hair');if(['tropical','marsh'].includes(c))p.fit('M3 21H21M5 21V23M19 21V23',6,'hair');}
}
const horse='M1 11Q0 6 4 6H9L12 1L13 3Q15 3 16 6H13L11 11Z';
function mount(p,x=4,y=5.5,k=1,z=2){const q=sub(p,x,y,k);q.shape(horse,z);q.out('M2 11V15M10 11V15',z);q.out('M1 7Q-1 8 0 12',z+1);if(!p.s){p.fit(transform('M4 11L3.5 15M11 10L12 15',x,y,k),z+1,'hair');p.fit(transform('M13.4 4H14',x,y,k),z-1,'fine');}}
function stableFrame(p,c,a,r,b,e,t,z=7){const m=n((a+r)/2);let d;
 if(c==='fungal')d=`M${a} ${b}V${e}Q${m} ${n(2*t-e)} ${r} ${e}V${b}`;
 else if(c==='desert'||c==='maritime')d=`M${a} ${b}V${e}Q${m} ${n(e+4)} ${r} ${e}V${b}`;
 else if(c==='sylvan')d=`M${a} ${b}V${e}Q${n(m-3)} ${n(t+1)} ${m} ${t}Q${n(m+3)} ${n(t+1)} ${r} ${e}V${b}`;
 else d=`M${a} ${b}V${e}L${m} ${t}L${r} ${e}V${b}`;
 p.out(d,z);p.mask(d+'Z',z+.5);if(!p.s)p.fit(`M${a} ${e}H${r}`,z-1,'ink');if(c==='northern')crest(p,c,m,t,z-1);if(c==='sylvan'&&!p.s){leaf(p,a,e,-1.5,-3,z-1);leaf(p,r,e,1.5,-3,z-1);}if(c==='fungal'&&!p.s)p.fit(circle(n(m-3),n(e-2),.5)+circle(n(m+3),n(e-2),.5),z-1,'hair');
}
function flank(p,c,a,r,b=21,e=12,t=8,z=5){const m=n((a+r)/2);if(c==='sylvan'){const d=`M${a} ${b}Q${n(a-1)} ${e} ${m} ${t}Q${n(r+1)} ${e} ${r} ${b}`;p.out(d,z);p.mask(d+'Z',z+.5);if(!p.s){leaf(p,a,e,-1,-2,z-1);leaf(p,r,e,1,-2,z-1);}}else if(p.s){const roof=c==='fungal'?`Q${m} ${n(2*t-e)} ${r} ${e}`:`L${m} ${t}L${r} ${e}`,d=`M${a} ${b}V${e}${roof}V${b}`;p.out(d,z);p.mask(d+'Z',z+.5);}else if(c==='fungal')side(p,c,a,r,b,e,t,z);else turret(p,c,a,r,b,e,t,z);}
function stable(p,o){const c=o.culture,l=o.level;
 if(l===1){p.out('M3 21V16M21 21V16M3 18.5H21',5);mount(p);return;}
 const a=l===5?7:l===2?5:l===3?4.5:4,r=24-a,e=l===2?12:l===3?11:l===4?10:12,t=l===2?7:l===3?5.5:l===4?4.5:8;
 stableFrame(p,c,a,r,21,e,t);
 if(l===5){flank(p,c,3,7,21,10,6);flank(p,c,17,21,21,10,6);}
 else if(l===4&&!p.s){flank(p,c,3,5.5,21,12,8);flank(p,c,18.5,21,21,12,8);}
 mount(p,l===5?7.2:l===2?7:l===3?6.6:6,l===5?11:l===2?10:9.5,l===5?.6:l===2?.65:l===3?.68:.7);
 if(l>=3&&!p.s)p.fit(`M${n(a+1)} 21V14H${n(r-1)}V21`,4,'hair');
 if(!p.s){p.fit('M3 22H21',7);if(l<=3){p.fit('M3 21V17M21 21V17M3 19H6M18 19H21',8,'hair');}if(l>=4&&c!=='sylvan'&&c!=='fungal')flag(p,l===5?19:20,3,6);if(c==='tropical')tree(p,3.5,22,8,true);if(c==='marsh')p.fit('M3 22V15M4 22V16M20 22V14M21 22V17',8,'hair');}
}
module.exports={families,supports:o=>families.includes(o.family),draw:(o,H)=>{const p=options(pen(o,H),H);if(o.family==='H05')retreat(p,o);else if(o.family==='H06')inn(p,o);else stable(p,o);return p.result();}};
