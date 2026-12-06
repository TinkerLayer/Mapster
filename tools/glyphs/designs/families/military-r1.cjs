'use strict';
// CG019 R1: supplied barracks, watchhouse/tower and command matrices.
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
 if(!opt.blank)door(p,opt.dx||m,b,opt.dw||3.1,opt.dh||Math.min(5,b-e-.8),['mountain','holy','dark','fungal','desert'].includes(c),z-2);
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
function barracks(p,o){const c=o.culture,l=o.level;
 if(l===1){if(c==='tropical'||c==='marsh'){raisedHall(p,o,7,19,18,12,6,{windows:true});if(c==='tropical')tree(p,4.2,22,5,true);else palisade(p,3,6);}
  else if(c==='fungal'){building(p,c,4,12,21,15,10,{dw:2.4,dh:4});tower(p,c,15,20,21,10,5);}
  else{canvas(p,3.5,11,21,c==='northern'?10:11);canvas(p,11.5,20.5,21,c==='northern'?6.5:8);if(c==='northern'){crest(p,c,7.25,10);crest(p,c,16,6.5);}else flag(p,16,3.5,8);if(c==='sylvan'){leaf(p,4.5,15,-1.5,-3);leaf(p,20,15,1.5,-3);}}
  return;
 }
 if(c==='sylvan'){const a=l===2?6:l===3?4.5:3.5,r=24-a,t=l===2?8:l===3?6:l===4?4.5:3.5;building(p,c,a,r,21,14,t,{windows:l>=3,frame:true});if(l>=4)p.fit(`M${n(a+1)} 21Q12 ${n(t+2)} ${n(r-1)} 21`,4,'ink');if(l===2&&!p.s)floor(p,a,r,21,22);if(l>=3){leaf(p,a,13,-1.6,-2.5);leaf(p,r,13,1.6,-2.5);}if(l<4)flag(p,12,t-3.5,t);}
 else if(c==='tropical'||c==='marsh'){
  if(l<=3)raisedHall(p,o,l===2?5:4,l===2?19:20,18,l===2?12:11,l===2?7:5.5,{windows:true,form:c==='marsh'&&l===3?'hip':undefined});
  else{raisedHall(p,o,6,18,18,11,l===4?5.5:4.5,{windows:true,stone:c==='tropical'});tower(p,c,3,6,22,12,8,{wood:true,compact:true,z:6});tower(p,c,18,21,22,12,8,{wood:true,compact:true,z:6});}
  if(c==='marsh'&&l===4&&!p.s)canvas(p,17,22,21,13);scenery(p,c);
 }
 else if(c==='fungal'){building(p,c,l===2?6:5,l===2?18:19,21,l===2?13:11,l===2?7:l===3?5.5:l===4?4.5:3.5,{windows:true});side(p,c,3,7,21,l>=4?14:16,l>=4?9:12);if(l>=3)side(p,c,17,21,21,l===5?13:15,l===5?7:10);}
 else if(c==='maritime'&&l<=4){
  if(l===2){canvas(p,5,19,21,7,{pavilion:true,e:13});}
  else{p.out(`M4 21V11Q12 ${l===3?14:12} 20 11V21`,7);p.out('M10 11V21',6);if(l===3){fitShape(p,'M6 17H9V20H6Z',3);fitShape(p,'M12 17H18V20H12Z',3);}else{p.fit('M5 18H9M12 18H19',3,'ink');p.fit('M5 21V18M9 18V21M12 21V18M19 18V21',3);}}
  flag(p,l===2?16:20,5,l===2?8:11);p.fit('M3 22H21',4);
 }
 else if(c==='desert'){
  building(p,c,l===2?6:5,l===2?18:19,21,l===2?12:l===3?10:l===4?9:7.5,7,{dw:3.5,dh:5.5,windows:l>=3});
  if(l===2)p.fit('M6 12Q12 7 18 12',5,'ink');
  if(l>=4){side(p,c,3,7,21,15,15);side(p,c,17,21,21,15,15);p.fit('M5 10Q12 13 19 10',3,'ink');}
  flag(p,l<4?18:19,l<4?5:4,l<4?(l===2?12:10):9);p.fit('M7 10V11M10 10V11M14 10V11M17 10V11',4,'hair');
 }
 else if(l===2){building(p,c,5,20,21,14,c==='northern'?7:8,{windows:true,frame:true,form:c==='dark'?'dark':c==='infernal'?'heartland':undefined});flag(p,15.5,4,8);scenery(p,c);}
 else if(l===3){building(p,c,4.5,20.5,21,13,c==='northern'?5.5:7,{windows:true,frame:true,form:c==='infernal'?'heartland':undefined});if(c!=='northern')flag(p,14.5,3.5,7);scenery(p,c);}
 else if(l===4){building(p,c,5,19,21,12,5.5,{windows:true,frame:true,form:c==='infernal'?'heartland':undefined});side(p,c,3,7,21,15,10);side(p,c,17,21,21,15,10);if(c==='northern'){if(!p.s){tower(p,c,3,6,21,13,9);tower(p,c,18,21,21,13,9);}}else flag(p,12,2.5,5.5);scenery(p,c);}
 else{building(p,c,7,17,21,10,4.5,{windows:!p.s,frame:true,form:c==='infernal'?'heartland':undefined});if(!p.s){side(p,c,3,8,21,16,12);side(p,c,16,21,21,16,12);}if(p.s){tower(p,c,3,6,21,10,6.5,{z:4});tower(p,c,18,21,21,10,6.5,{z:4});}else{tower(p,c,3,6.5,21,8.5,5,{z:4});tower(p,c,17.5,21,21,8.5,5,{z:4});}scenery(p,c);}
}
function watch(p,o){const c=o.culture,l=o.level;
 if(c==='fungal'){building(p,c,l<3?5:4,l<3?14:l===3?16:17,21,l<3?14:l===3?12:11.5,l<3?9:l===3?6:l===4?5:4.5,{windows:l>=3});tower(p,c,l<3?16:17,21,21,l===1?10:8,l===1?5:3.5);if(l>=4&&!p.s)side(p,c,3,7,21,16,12);return;}
 if(c==='dark'){building(p,c,l===1?7:6,l===1?17:18,21,l===1?14:l<4?12:10,l===1?7:l===5?3.8:5,{windows:l>=3,frame:true});flag(p,20,4,22);if(l>=4){side(p,c,4,8,21,15,10);side(p,c,16,20,21,15,10);}scenery(p,c,'watch');return;}
 if(c==='sylvan'){raisedHall(p,o,l<3?7:l===3?6:5,l<3?18:l===3?19:20,17,l===1?11:l<4?10:9,l===1?6.5:l===5?3.8:5,{windows:true});flag(p,13,l===1?2.7:2.5,l===1?6.5:l===5?3.8:5);tree(p,4.5,22,7);tree(p,20,22,8);if(l>=4)p.fit('M4 17H21M5 17V14M20 17V14M5 15.5H20',3);return;}
 if(c==='holy'){building(p,c,l===1?6:l<4?8:7,l===1?16:l<4?17:18,21,l===1?15:l===2?10:l===3?12:l===4?11:9.5,l===1?12:l===2?5.5:l===3?7:l===4?5:3.8,{windows:l>=3});flag(p,20,3,22);if(l>=3){side(p,c,4,9,21,16,12);side(p,c,16,19,21,16,12);}scenery(p,c,'watch');return;}
 if(c==='tropical'||c==='marsh'){
  const b=18,a=l===1?6:l===2?5:4,r=l<4?15:16;
  if(c==='marsh'&&l>=3){if(l===5)canvas(p,a,r,b,7,{pavilion:true,e:12});else{p.out(`M${a} ${b}V11Q10 14 ${r} 11V${b}`,7);if(!p.s)building(p,c,8,14,b,14,11,{dw:2,dh:3});}floor(p,a,r,b);}
  else raisedHall(p,o,a,r,b,l===1?12:11,l===1?7:l===5?4.5:6,{windows:l>=2});
  if(c==='marsh'&&l<=2){if(l===2)flag(p,16.5,4,11);}
  else{tower(p,c,17,21,22,11,7,{wood:true,z:5});flag(p,19,2.5,7);}
  if(!p.s&&l>=2)p.fit('M3 22L7 18M4.5 20.5H6M5.5 19.5H7',3);
  scenery(p,c,'watch');return;
 }
 if(c==='maritime'&&l<=4){tower(p,c,15,21,22,11,l===1?6.5:6,{wood:true});flag(p,18,l===1?2.5:2.5,l===1?6.5:6);if(l<=2){p.out('M4 21V13Q9 16 13 13V21',7);}else building(p,c,5,15,21,15,l===3?11:9,{dw:2.6,dh:4});p.fit('M3 22H21M3 22V19M12 22V19',4);return;}
 if(c==='heartland'&&l===1){tower(p,c,9,16,22,12,9,{wood:true,open:true});flag(p,15.5,5,12);p.fit('M4 22V19H8M17 19H21V22',3);return;}
 if(c==='mountain'&&l===1){tower(p,c,10,17,20,11,7.5,{wood:true,open:true});flag(p,16,4,11);p.out('M5 22L9 20H18L21 22',7);return;}
 if(c==='heartland'&&l<=3){tower(p,c,13,20,22,10.5,6,{wood:true});flag(p,16.5,2.5,6);if(l===2)building(p,c,6,12.5,22,17,14,{dw:2.2,dh:3});else p.fit('M3 22V17H11M11 22V17M3 20H11',4);return;}
 if(c==='northern'||c==='desert'||c==='infernal'||c==='mountain'||(c==='heartland'&&l===4)){
  building(p,c,l===1?5:l===2?8:l===3?6:4,16,21,l===1?14:l===2?15:l===3?14:l===4?13:11,l===1?8:l===2?10:l===3?9:l===4?7:5,{windows:l>=2,frame:true,form:c==='infernal'?'flat':undefined});
  tower(p,c,16,21,21,l===1?10:9,l===1?6:5.5,{wood:c==='infernal',z:5});flag(p,18.5,2.5,l===1?6:5.5);
  if(c==='infernal'&&!p.s)p.fit('M8 11V8H9.3V11M8.7 7Q11 5.5 11 4.5',3,'hair');scenery(p,c,'watch');return;
 }
 // The final Heartland/Maritime watch gate has occupied chambers between
 // two towers, matching the supplied residence-and-gate silhouette.
 p.out('M6 21V14H18V21',7);p.mask('M6 21V14H18V21Z',7.5);door(p,12,21,5,6,true,3);tower(p,c,3,8,21,10,6,{z:5});tower(p,c,16,21,21,10,6,{z:5});flag(p,18.5,2.5,6);p.fit('M8 14V12H10V14H12V12H14V14H16',6);scenery(p,c,'watch');
}
function ship(p){p.shape('M8 17Q14 20 21 17L19 21H11Z',5);p.out('M14.5 17V5',6);p.shape('M14.5 6Q14 11 10 16H14.5Z',4);p.shape('M15.5 7Q21 10 20.5 16H15.5Z',4);p.fit('M8 22Q11 21 14 22Q17 23 21 22',3);if(!p.s)p.fit('M14.5 5L8 17M15 6L21 17',6,'hair');}
function command(p,o){const c=o.culture,l=o.level;flag(p,3.5,3.5,22);
 if(c==='maritime'&&l===2){ship(p);return;}
 if(c==='fungal'){building(p,c,l===1?9:l===5?7.5:8,l===1?19:l===5?21:20,21,l===1?14:l===2?13:l===3?12:l===4?10.5:10,l===1?8:l===2?6.5:l===3?5.5:l===4?4.5:3.5,{windows:l>=3});side(p,c,6.5,10,21,l===1?17:15,l===1?13:10);if(l>=2)side(p,c,18,22,21,l===5?13:16,l===5?8:11);return;}
 if(c==='tropical'||c==='marsh'){raisedHall(p,o,l===1?9:8,l===1?19:21,18,l===1?12:l<4?11:10,l===1?7:l===2?5.5:l===3?6:4.5,{windows:l>=2,form:l===3?'hip':undefined});if(l===5){if(p.s)side(p,c,18,21,18,12,8);else tower(p,c,18,21,18,8,4,{z:6});}scenery(p,c,'command');return;}
 if(l===1&&c!=='dark'){canvas(p,8,20,21,c==='infernal'?8:9);scenery(p,c,'command');return;}
 if(c==='sylvan'){building(p,c,l===2?9:8,l===2?20:21,21,l===2?14:l===3?13:l===4?11.5:10.5,l===2?7:l===3?5.5:l===4?4.5:3.5,{windows:true,frame:true});if(l>=4&&!p.s)floor(p,7,22,21);tree(p,7.5,22,7);tree(p,21,22,5);return;}
 if(c==='desert'){
  if(l===2)canvas(p,8,21,21,5.5,{pavilion:true,e:12});
  else{building(p,c,8,21,21,l===3?12:11,7,{windows:l>=4,dw:3.4,dh:5.5});if(l===3)p.fit('M11 12Q14.5 5 18 12',5,'ink');if(l===4)p.fit('M10 11L14.5 6L19 11',5,'ink');if(l===5)tower(p,c,18,21,21,7,4,{z:5,flat:false});}scenery(p,c,'command');return;
 }
 if(c==='dark'){building(p,c,l===1?9:8,l===1?19:21,21,l===1?14:l===2?12:11,l===1?8:l===2?6:l===5?3.8:4.8,{windows:l>=2,frame:true});if(l>=4){side(p,c,7,10,21,16,11);side(p,c,19,22,21,16,11);}scenery(p,c,'command');return;}
 if(c==='mountain'){building(p,c,l===2?9:8,21,21,l===2?13:12,l===2?7:l===3?5.5:4.5,{windows:true,form:'hip'});if(l>=3)tower(p,c,13,17,21,l===3?8:7,l===3?5:3.8,{z:5});if(l===5)side(p,c,7,11,21,16,12);scenery(p,c,'command');return;}
 const withTower=c==='holy'||c==='maritime'||l===5;
 if(c==='heartland'&&l===3){building(p,c,9,20,21,10,10,{windows:true,form:'flat'});p.fit('M9 10V8H11V10H13V8H15V10H17V8H20V10',5,'ink');}
 else if(l===2&&(c==='heartland'||c==='infernal'))canvas(p,8,21,21,c==='infernal'?6:6.5,{pavilion:true,e:12});
 else building(p,c,8,withTower?18.5:21,21,l===3?12:11,l===3?6:l===4?5:4,{windows:true,frame:true,form:c==='infernal'?'hip':c==='holy'&&l===3?'sylvan':undefined});
 if(withTower)tower(p,c==='infernal'?'flat':c,18,21,21,l===5?7.5:9,l===5?4:5.5,{z:5});
 if(l===5&&!p.s)side(p,c,7,10,21,16,12);scenery(p,c,'command');
}
module.exports={families,supports:o=>families.includes(o.family),draw:(o,H)=>{const p=options(pen(o,H),H);if(o.family==='H03')barracks(p,o);else if(o.family==='H04')watch(p,o);else command(p,o);return p.result();}};
