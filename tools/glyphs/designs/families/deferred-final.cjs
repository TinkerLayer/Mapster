'use strict';
// Final owner-reopened CG004/CG010 deferred families.
const families=['R01','R02','M05','D09'],n=v=>Math.round(v*100)/100;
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
function ellipse(x,y,rx,ry){return `M${n(x-rx)} ${y}A${rx} ${ry} 0 1 1 ${n(x+rx)} ${y}A${rx} ${ry} 0 1 1 ${n(x-rx)} ${y}Z`;}
const oldTimber=require('./timber.cjs'),oldWeapons=require('./weapons.cjs');
function roundFace(p,x,y,rx,ry,z=3,ring=false){const d=ellipse(x,y,rx,ry);p.line(d.slice(0,-1),z);p.mask(d,z+.5);if(ring)p.fine(ellipse(x,y,n(rx*.43),n(ry*.43)).slice(0,-1),z-1);}
function campTree(p,c){
 if(c==='desert'){p.out('M18 14L19 8M19 8Q16 4 15 8M19 8Q21 4 22 8M19 8V5',8);}
 else if(c==='fungal'){cap(p,18.5,7,10,5,7);p.out('M18.5 10V14',8);}
 else if(c==='northern'||c==='mountain'){p.shape('M18.5 3.5L15 11H22Z',7);p.out('M18.5 11V14',8);}
 else{p.shape('M16 11Q13.8 8 16.5 7Q18.5 3.5 20 7Q23 9 21 11Z',7);p.out('M18.5 11V14',8);}
}
function camp(p,o){const l=o.level,c=o.culture;
 // Camp occupies the upper clearing; cut ends and rounded cylinder backs stay
 // below it. Every large near face has the same growth-ring treatment.
 if(c==='fungal'){p.out('M4 9V13H11V9',8);cap(p,7.5,11,9,4,7);}
 else if(c==='desert'||c==='infernal')p.shape('M3 13V5H11V13Z',8);
 else if(c==='sylvan')p.shape('M3 13V8Q7 1.5 11 8V13Z',8);
 else p.shape('M3 13V8L7 4L11 8V13Z',8);
 if(l===5){p.out('M11 11H14V7',9);p.fit('M14 7L11 5',9,'fine');}
 campTree(p,c);
 const points=p.s?[[12,20],[16,20],[14,16.5]]:l===4?[[10,20],[14,20],[18,20],[12,16.5],[16,16.5]]:[[10,20],[14,20],[18,20],[12,16.5],[16,16.5],[14,13]];
 const leftRows=p.s?[[12,20],[14,16.5]]:l===4?[[10,20],[12,16.5]]:[[10,20],[12,16.5],[14,13]];
 for(const [x,y]of leftRows){const dx=-4,dy=-1,rx=1.65,ry=1.5,d=`M${x} ${n(y-ry)}L${n(x+dx)} ${n(y+dy-ry)}Q${n(x+dx-1.6)} ${n(y+dy)} ${n(x+dx)} ${n(y+dy+ry)}L${x} ${n(y+ry)}`;p.out(d,6);p.mask(d+'Z',6.5);}
 for(const [x,y]of points)roundFace(p,x,y,1.65,1.5,3,p.l);
 door(p,7,13,2,3.2,false,5,true);
 // A seated axe is optional at tiny size; the living tree and cutting camp
 // remain the core distinction from the accepted seasoning and fuel stores.
 p.fit('M3.5 21L5 15',2,'ink');fitShape(p,'M4.3 15.7L4.6 13.8Q7 13.1 7.3 14.5L6.6 16.3Z',1,'ink');
 p.fit('M3 22H21',10,'hair');
 if(c==='tropical'||c==='marsh')p.fit('M3 13V15M11 13V15',8,'fine');
 if(l===5)p.fit('M7 13Q6 15 4 16',9,'hair');
}
function sawTeeth(p,x,t,b,z=3){
 if(p.s){p.out(`M${x} ${t}V${b}M${x} ${n(t+2.4)}H${n(x+1.2)}M${x} ${n(t+5)}H${n(x+1.2)}`,z);return;}
 let d=`M${x} ${t}H${n(x+1.2)}V${b}H${x}`;for(let i=3;i>=0;i--)d+=`L${n(x-.8)} ${n(t+(i+.5)*(b-t)/4)}L${x} ${n(t+i*(b-t)/4)}`;p.shape(d+'Z',z);p.fit(`M${n(x+.7)} ${n(t+.6)}V${n(b-.6)}`,z-1,'fine',true);
}
function sawnLog(p,x=11,y=18.3,left=3.5,z=2){
 const d=`M${x} ${n(y-1.5)}L${left} ${n(y-2.1)}Q${n(left-1)} ${n(y-.5)} ${left} ${n(y+.9)}L${x} ${n(y+1.5)}`;p.out(d,z+1);p.mask(d+'Z',z+1.5);roundFace(p,x,y,1.8,1.5,z,p.l);p.fit(`M${n(left+.7)} ${n(y-.4)}L${n(x-2.3)} ${y}`,z-1,'hair');
}
function oxDrive(p){
 p.shape('M15 17Q14 13 17 13H19L20 10L21 11L22 13H20.5L20 17Z',4);p.out('M15.5 17V20M19.5 17V20',4);p.out('M13 13L17 15M13 13V17',5);p.fit('M20 10L19 9M21 11L22 10',3,'hair');
}
function sawmill(p,o){const c=o.culture,l=o.level,last=l===5,a=3,r=last?13:21;
 if(l<4)return;
 // Open frame, blade and supported feed log. No thick filled workshop walls.
 if(c==='fungal'){p.out(`M${a} 21V8M${r} 8V21`,8);cap(p,n((a+r)/2),r-a+1,8,3.8,7);}
 else if(c==='desert'||c==='infernal')p.out(`M${a} 21V7H${r}V21`,8);
 else{p.out(`M${a} 21V7L${n((a+r)/2)} 3.5L${r} 7V21`,8);p.fit(`M${a} 7H${r}`,7,'fine');}
 const sx=last?8.2:11.5;sawTeeth(p,sx,9,17,4);
 sawnLog(p,last?10.8:17,18.4,4,2);
 if(!last){p.fit('M4 21V9H20V21',7,'fine');p.fit('M6 20.2L5 22M17 20.2L18 22',5,'fine');return;}
 if(c==='desert'){oxDrive(p);p.out('M9.4 12.8H13',5);}
 else if(c==='marsh'){
  const x=18.4,y=11;p.out(`M15.2 7.8L21.6 14.2M15.2 14.2L21.6 7.8M${x} ${y}V20`,4);
  p.fit('M15.2 7.8L16.4 7M21.6 14.2L20.4 15M15.2 14.2L14.4 13M21.6 7.8L22.4 9',3,'ink');p.out('M9.4 12.8H13.8L18.4 17.8',5);
 }else{
  roundFace(p,18.4,16.5,3.6,3.6,5,false);p.out('M14.8 16.5H22M18.4 12.9V20.1',4);
  // The crank pin and rod actually meet the frame-saw bearing.
  p.out('M18.4 16.5L16.5 13.2L12.8 12.8',2);p.fit('M9.4 12.8H12.8',2,'fine');
  p.fit(circle(16.5,13.2,.6),1,'fine');p.fit(circle(12.8,12.8,.65),1,'fine');p.fit(circle(18.4,16.5,.8),1,'fine');
  if(!p.s)p.fit('M15.9 14L20.9 19M20.9 14L15.9 19',4,'hair');
 }
 p.fit('M3 22H21.5',9,'hair');if(c==='tropical'||c==='marsh')p.fit('M3 21V22M13 21V22',8,'fine');
}
function spearHead(p,x=12,t=4,b=15,z=2){p.shape(`M${x} ${t}L${n(x+3)} ${n(b-2)}L${n(x+1)} ${b}H${n(x-1)}L${n(x-3)} ${n(b-2)}Z`,z);p.out(`M${x} ${b}V${n(b+3)}`,z+1);p.fit(`M${x} ${n(t+3)}V${n(b-1)}`,z-1,'fine',true);}
function sword(p,c,x=8,t=3.5,b=21,z=3){const g=n(b-5),curved=c==='desert'||c==='maritime';
 p.shape(curved?`M${n(x-.8)} ${g}Q${n(x-1.8)} ${n(t+4)} ${n(x+3.5)} ${t}Q${n(x+.3)} ${n(t+6)} ${n(x+.8)} ${g}Z`:`M${n(x-1.2)} ${g}V${n(t+3)}L${x} ${t}L${n(x+1.2)} ${n(t+3)}V${g}Z`,z);
 p.out(`M${n(x-3)} ${g}H${n(x+3)}`,z-1);p.out(`M${x} ${g}V${b}`,z);p.fit(`M${n(x-1)} ${b}H${n(x+1)}`,z-1,'ink');p.fit(`M${x} ${n(t+4)}V${n(g-1)}`,z-1,'fine',true);
}
function warAxe(p,x=7,b=21,z=3){p.out(`M${x} 5V${b}`,z+1);p.shape(`M${x} 6Q${n(x+3)} 6 ${n(x+5)} 4Q${n(x+6)} 8 ${n(x+5)} 11Q${n(x+3)} 9 ${x} 9Z`,z);p.fit(`M${n(x+4.7)} 5.6Q${n(x+5.2)} 8 ${n(x+4.7)} 9.5`,z-1,'fine',true);}
function longbow(p,x=6,t=3.5,b=21,z=3){p.out(`M${x} ${t}Q${n(x+9)} 12 ${x} ${b}`,z);p.out(`M${x} ${t}L${n(x+1.6)} 12L${x} ${b}`,z+1);p.out(`M${n(x-2)} 12H${n(x+10)}`,z-1);p.shape(`M${n(x+7)} 10.2L${n(x+10)} 12L${n(x+7)} 13.8Z`,z-2);}
function kitShield(p,c,x=17,y=14,w=4,z=5){
 if(c==='northern'||c==='desert'||c==='marsh'){roundFace(p,x,y,w,w,z,false);p.fit(circle(x,y,.85),z-1,'fine');}
 else p.shape(`M${n(x-w)} ${n(y-4)}H${n(x+w)}V${n(y+1)}L${x} ${n(y+5)}L${n(x-w)} ${n(y+1)}Z`,z);
 p.fit(`M${x} ${n(y-2.5)}V${n(y+2.5)}`,z-1,'fine',true);
}
function helm(p,x,y,z=2){p.shape(`M${n(x-2.6)} ${n(y+2)}V${y}Q${x} ${n(y-5)} ${n(x+2.6)} ${y}V${n(y+2)}Z`,z);p.fit(`M${n(x-1.7)} ${y}H${n(x+1.7)}`,z-1,'fine');}
function arms(p,o){const c=o.culture,l=o.level;
 if(l===1){spearHead(p,10,4,15);p.fit('M16 15L19 8L22 15H20V19H18V15Z',5,'fine');return;}
 const x=l===2?10:l===5?5.5:6.5;
 if(l===5){p.shape('M11 8L13 9H16L18 8V11Q16 12 17 15L18 20Q14.5 22 11 20L12 15Q13 12 11 11Z',6);p.fit('M14.5 11V18M12 18Q14.5 19.5 17 18',5,'fine');}
 if(l===3||l===4)kitShield(p,c,17,l===4?15.5:13.5,l===4?4:4.5,4);
 if(c==='sylvan')longbow(p,l===2?8:4,3.5,21,2);
 else if(c==='mountain'||c==='northern')warAxe(p,x,21,2);
 else if(c==='tropical'||c==='marsh'){spearHead(p,x,3,9,2);p.out(`M${x} 12V21`,3);}
 else sword(p,c,x,3.5,21,2);
 if(l===4)helm(p,17,7,1);if(l===5)helm(p,19.4,16,1);
 if(l===2)p.fit('M4 22H19',8,'hair');
}
function smallWheel(p,x,y,r=1.5,z=2){roundFace(p,x,y,r,r,z,false);if(!p.s){p.fit(`M${n(x-r)} ${y}H${n(x+r)}`,z-1,'hair');p.fit(`M${x} ${n(y-r)}V${n(y+r)}`,z-1.1,'hair');}}
function ram(p,o){const covered=o.level===3,c=o.culture;
 p.out('M6 20V8H19V20',7);p.out('M5 20H21',7);p.out('M9 8V12.7M17 8V12.7',5);
 if(covered){
  if(c==='fungal')cap(p,12.5,18,8,3.7,4);
  else if(c==='desert'||c==='infernal')p.shape('M4 8V5H21V8Z',4);
  else if(c==='sylvan')p.shape('M4 8Q12.5 1 21 8Z',4);
  else p.shape('M4 8L12.5 3.8L21 8Z',4);
 }
 // A long suspended beam protrudes beyond the front uprights. Its separate
 // tapered iron shoe reads as the striking head rather than a cart's box.
 p.shape('M4 13H22V16H4Z',3);p.shape('M3 12.7H6V16.3H3L2.2 14.5Z',2);
 smallWheel(p,7,21,1.2,2);smallWheel(p,19,21,1.2,2);
 p.fit('M6 10L8 8M19 10L17 8',6,'hair');p.fit('M6 14.5H20',2,'fine');
}
function fieldThrower(p,o){const last=o.level===5;
 p.out('M3.5 20H21',8);smallWheel(p,6,21,1.2,3);smallWheel(p,18.5,21,1.2,3);
 p.out(last?'M7 20L12 10L17 20':'M7 20L12 14L17 20',7);
 if(last){
  p.out('M4 6L20 15.5',3);p.shape('M2.5 7.5H7V12H2.5Z',2);p.out('M4.8 7.5V6.5',3);p.out('M20 15.5L22 18',4);p.out('M19 18Q20.5 21 22.5 18',2);
 }else{p.out('M9 18L18.5 5',3);p.out('M16.8 4.5Q18.5 8 21 5',2);p.fit(circle(19,5,1),1,'fine');}
 p.fit(last?'M12 10V20M7 20L15 15':'M12 14V20M8 20L15 17',6,'fine');p.fit(circle(12,last?10:14,.75),1,'fine');
 if(p.l)p.fit(last?'M4 5.5L20 15M5 7L19.5 16':'M8.5 17.5L18 4.5',3,'hair');
}
function siegeTower(p,o){const last=o.level===5,c=o.culture,a=last?6:7,r=last?18:17,t=last?3.5:6;
 p.shape(`M${a} 20V${t}H${r}V20Z`,7);p.out(`M${a} ${n(t+5)}H${r}M${a} ${n(t+10)}H${r}`,5);
 p.out(c==='northern'?`M${n(a-.5)} ${t}L12 ${n(t-2)}L${n(r+.5)} ${t}`:`M${a} ${t}V${n(t-1.5)}H${r}V${t}`,4);
 smallWheel(p,n(a+1),21,1.2,2);smallWheel(p,n(r-1),21,1.2,2);
 if(last)p.out(`M${r} 8L22 9V10L${r} 9Z`,3);
 p.fit(`M${n(a+1)} ${n(t+1)}L${n(r-1)} ${n(t+4)}M${n(r-1)} ${n(t+1)}L${n(a+1)} ${n(t+4)}`,4,'fine');
 p.fit(c==='desert'?`M${n(a+1)} ${n(t+6)}H${n(r-1)}`:`M${n(a+1)} ${n(t+6)}L${n(r-1)} ${n(t+9)}`,4,'fine',true);
}
function bridgeGear(p,o){const last=o.level===5;
 p.shape('M2.5 15H10.5L9 19H4Z',4);p.shape('M13.5 15H21.5L20 19H15Z',4);p.out('M2.5 14H21.5M3 14V9H21V14',6);
 if(last)p.out('M3 9L9 14L15 9L21 14',5);else p.out('M3 9Q12 12 21 9',5);
 p.fit('M3 21Q6 22 9 21M15 21Q18 22 21 21',8,'hair');
}
function draw(o,H){
 if(o.family==='R01'&&o.level<=3)return oldTimber.draw(o,H);
 if(o.family==='R02'&&o.level<=3)return oldTimber.draw(o,H);
 if(o.family==='D09'&&o.level===1)return oldWeapons.draw(o,H);
 const p=options(pen(o,H),H);
 if(o.family==='R01')camp(p,o);else if(o.family==='R02')sawmill(p,o);else if(o.family==='M05')arms(p,o);else if(o.level<=3)ram(p,o);else if(o.culture==='northern'||o.culture==='desert')siegeTower(p,o);else if(o.culture==='marsh')bridgeGear(p,o);else fieldThrower(p,o);
 return p.result();
}
module.exports={families,supports:o=>families.includes(o.family),draw};
