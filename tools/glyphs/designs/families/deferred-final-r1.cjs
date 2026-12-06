'use strict';
// Supplied final five cultural matrices, R1 under original CG004/CG010 ownership.
const families=['R01','R02','M05','D09','M07'],n=v=>Math.round(v*100)/100;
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
// The large silhouettes carry the supplied construction; optional fittings
// enter in semantic order only when the tier has enough line budget.
function timberTree(p,c,x,b=22,t=5,w=5,optional=false){
 const k=w/5,a=sub(p,n(x-w/2),t,k,(b-t)/17);let crown,stem;
 if(c==='marsh'){crown='M1 17L0 7M2 17V1M3 17L4 5M4 17V9';stem='';}
 else if(c==='desert'||c==='tropical'){crown='M2.5 4Q0 -1 0 4M2.5 4Q5 -1 5 4M2.5 4Q0 2 0 6M2.5 4Q5 2 5 6';stem='M2.5 4Q3 10 2 17';}
 else if(c==='fungal'){crown='M0 6Q0 0 2.5 0Q5 0 5 6Z';stem='M1.7 6V17M3.3 6V17';}
 else if(['mountain','northern','dark'].includes(c)){crown=p.s?'M2.5 0L0 12H5Z':'M2.5 0L.5 5H1.5L0 10H1.3L.3 13H4.7L3.7 10H5L3.5 5H4.5Z';stem='M2.5 13V17';}
 else{crown='M1 11Q-1 9 1 6Q0 3 2.5 1Q5 3 4 6Q6 9 4 11Z';stem='M2.5 11V17';}
 const d=crown+stem;if(optional)a.fit(d,10,'fine');else a.out(d,10);
 if(c==='fungal'&&p.l)a.fit('M1 4H2M3 3H4',9,'hair');
}
function stock(p,x,y,w=6,optional=false){
 const a=sub(p,x,Math.min(y,21.7-2.2*w/6),w/6),d='M1 0H6Q7 1 6 2H1';
 if(optional){a.fit(d,3,'ink');a.fit(ellipse(1,1.1,1,1.1),2,'ink');}
 else{a.out(d,3);a.shape(ellipse(1,1.1,1,1.1),2);}
 if(p.l)a.fit('M2.4 .8H5.7',1,'hair');
}
function stockPile(p,x,y,w=6,optional=false){
 stock(p,x,y,w,optional);if(!p.s){stock(p,x+1,y-2.7,w*.84,true);if(p.l)stock(p,x+2,y-5.1,w*.66,true);}
}
function logFaceRow(p,x=4,y=20){p.fit(ellipse(x,y,1,1)+ellipse(n(x+2.3),y,1,1)+ellipse(n(x+1.15),n(y-2),1,1),3,'fine');}
function reeds(p){p.fit('M2 22L1.5 16M3 22V13M4 22L5 17M20 22L19 17M21 22V13M22 22L22.5 16',11,'hair');}
function rock(p){p.fit('M2 22L3 18L5 19L6 22M18 22L19 18L21 19L22 22',11,'fine');}
function smoke(p,x=5,y=5){p.fit(`M${x} ${y}Q${n(x-1)} ${n(y-1)} ${n(x+.5)} ${n(y-1.7)}Q${n(x+2)} ${n(y-2)} ${n(x+1)} ${n(y-2.7)}`,10,'hair');}
function flue(p,x=18,t=3,b=20,w=2,optional=false){
 const d=`M${x} ${b}V${t}H${n(x+w)}V${b}`;if(optional)p.fit(d,8,'ink');else p.out(d,8);
 p.fit(`M${n(x-.3)} ${n(t+1)}H${n(x+w+.3)}`,7,'fine');
}
function culturalSurround(p,c){
 if(c==='sylvan'){timberTree(p,'heartland',3.5,22,9,4,true);timberTree(p,'heartland',20.5,22,9,4,true);}
 else if(c==='mountain')rock(p);
 else if(c==='northern'){timberTree(p,c,3,22,12,3,true);timberTree(p,c,21,22,12,3,true);}
 else if(c==='desert'||c==='tropical'){timberTree(p,c,3.5,22,7,4,true);timberTree(p,c,20.5,22,9,4,true);}
 else if(c==='marsh')reeds(p);
 else if(c==='dark')p.fit('M2 22L3 10L4 22M20 22L21 10L22 22',10,'fine');
 else if(c==='fungal'){timberTree(p,c,3,22,14,3,true);timberTree(p,c,21,22,14,3,true);}
 else if(c==='maritime')p.fit('M2 22V17M4 22V16M20 22V16M22 22V17M2 20H6M18 20H22',10,'fine');
}
function roofFrame(p,c,a,r,b,e,t,opt={}){
 const m=n((a+r)/2),z=opt.z||8,form=opt.form||(c==='fungal'?'fungal':c==='desert'||c==='maritime'?'canvas':'gable');
 if(form==='fungal'){p.out(`M${a} ${b}V${e}M${r} ${e}V${b}`,z);cap(p,m,r-a+2,e,t,z-1);spots(p,m,n((e+t)/2),z-2);}
 else if(form==='canvas'){p.out(`M${a} ${b}V${t}M${r} ${t}V${b}M${a} ${t}Q${m} ${n(t+4)} ${r} ${t}`,z);p.fit(`M${a} ${n(t+1.3)}Q${m} ${n(t+5)} ${r} ${n(t+1.3)}`,z-1,'hair');}
 else if(form==='lean'){p.out(`M${a} ${b}V${e}L${r} ${t}V${b}`,z);p.fit(`M${n(a-.5)} ${n(e-.7)}L${n(r+.5)} ${n(t-.7)}`,z-1,'fine');}
 else{p.out(`M${a} ${b}V${e}L${m} ${t}L${r} ${e}V${b}`,z);p.fit(`M${n(a-.6)} ${n(e+.2)}L${m} ${n(t-1)}L${n(r+.6)} ${n(e+.2)}M${a} ${e}H${r}`,z-1,'fine');}
 if(opt.wall)p.fit(`M${a} ${b}H${r}`,z-1,'ink');
 if(opt.door)door(p,m,b,opt.dw||3.5,opt.dh||5.5,['mountain','holy','dark','fungal','desert'].includes(c),z-2);
 if(c==='northern'&&form==='gable'&&t>=4)p.fit(`M${n(m-2)} ${Math.max(2.5,n(t-2))}L${n(m+2)} ${n(t+2)}M${n(m+2)} ${Math.max(2.5,n(t-2))}L${n(m-2)} ${n(t+2)}`,z-2,'fine');
 if(c==='holy'&&!p.s&&t>=5)p.fit(`M${m} ${t}V${n(t-3)}M${n(m-1.5)} ${n(t-1.5)}H${n(m+1.5)}`,z-2,'fine');
 if(['tropical','marsh'].includes(c)){
  if(form==='gable')p.fit(`M${a} ${e}L${n(a+1)} ${n(e+1)}L${n(a+2)} ${e}M${n(r-2)} ${e}L${n(r-1)} ${n(e+1)}L${r} ${e}`,z-2,'hair');
  p.fit(`M${n(a-1)} ${n(b-.7)}H${n(r+1)}M${a} ${b}V22M${r} ${b}V22`,z-1,'fine');
 }
 if(opt.truss&&form==='gable')p.fit(`M${m} ${t}V${e}M${n(a+1.2)} ${n(e-.4)}L${n(m-1)} ${n(t+2.8)}M${n(r-1.2)} ${n(e-.4)}L${n(m+1)} ${n(t+2.8)}`,z-2,'fine');
}
function hoist(p,x=4,t=4,b=22,r=12,optional=false){
 const d=`M${x} ${b}V${n(t+3)}L${r} ${t}M${n(r-.4)} ${t}V${n(t+7)}`;
 if(optional)p.fit(d,5,'ink');else p.out(d,5);
 p.fit(`M${n(x+.7)} ${b}V${n(t+3.5)}L${r} ${n(t+.8)}`,4,'fine');
 p.fit(circle(n(r-.4),n(t+7.5),.9),3,'fine');
}
function campHouse(p,c,a=6,r=18,b=22,e=12,t=6,opt={}){
 roofFrame(p,c,a,r,b,e,t,{door:true,wall:true,form:opt.form,truss:true,...opt});
 if(!p.s){p.fit(`M${n(a+1)} ${n(e+1)}V${n(b-1)}M${n(r-1)} ${n(e+1)}V${n(b-1)}`,6,'hair');window(p,n((a+r)/2),n(e-1.6),1.5,1.5,4);}
}
function forestry(p,o){const c=o.culture,l=o.level,b=['tropical','marsh','maritime'].includes(c)?20:22;
 if(l===1){
  timberTree(p,c==='heartland'||c==='tropical'?'northern':c,8,21,4,6);stock(p,14,19,7);
  if(c!=='marsh')timberTree(p,c==='heartland'||c==='tropical'?'northern':c,17,17,8,4,true);
  else p.fit('M6 21L5 9M9 21L11 8',9,'fine');return;
 }
 if(l===2){
  if(c==='northern'){p.out('M6 21L17 5M5 6L20 21M5 6V21H20',7);stockPile(p,2.5,20,5);p.fit('M8 21L18 7',6,'fine');}
  else if(c==='sylvan'){timberTree(p,'heartland',14,22,3,10);roofFrame(p,c,4,17,22,9,7,{form:'lean'});stockPile(p,3,20,7);}
  else if(['holy','dark','infernal','fungal'].includes(c)){campHouse(p,c,6,18,b,12,6,{form:c==='fungal'?'fungal':'gable'});stock(p,2.8,20,5,true);}
  else{roofFrame(p,c,6,19,b,11,6,{form:['desert','marsh','maritime'].includes(c)?'canvas':c==='tropical'?'gable':'gable'});stockPile(p,8,18,7);logFaceRow(p,3,20);}
 }
 else if(l===3){
  campHouse(p,c,6,19,b,11,5,{form:c==='desert'||c==='marsh'||c==='maritime'?'canvas':c==='fungal'?'fungal':'gable'});
  if(c==='heartland'){stock(p,2.5,20,5,true);p.fit(circle(20,19,2.3)+'M17.7 19H22.3M20 16.7V21.3',3,'fine');}
  else stockPile(p,2.8,20,5,true);
  if(c==='infernal')flue(p,20,5,22,1.7,true);
 }
 else if(l===4&&['heartland','northern','marsh'].includes(c)){
  if(c==='heartland'){hoist(p,8,4,22,16);stockPile(p,3,20,7);roofFrame(p,c,17,22,22,17,13,{form:'gable'});}
  else if(c==='northern'){campHouse(p,c,6,19,22,15,10);hoist(p,4,5,22,16);stock(p,8,20,5,true);}
  else{tower(p,c,3,8,22,9,5,{wood:true});roofFrame(p,c,10,21,21,12,11,{form:'canvas'});stockPile(p,12,19,5);reeds(p);}
 }
 else if(l===5&&['heartland','desert'].includes(c)){
  p.out('M3 22V13H17V22M17 22V8L19.5 4L22 8V22',8);stockPile(p,7,19,7);
  p.fit('M3 13V11H5V13H7V11H9V13H11V11H13V13H15V11H17M17 9H22',7,'fine');
  window(p,19.5,12,1.5,2,6);p.fit('M3 22H22',9,'fine');if(c==='desert')flag(p,4,6,12,6);
 }
 else{
  const right=l===5?17:20;
  campHouse(p,c,5,right,b,11,l===5?4:5,{form:c==='desert'||c==='maritime'?'canvas':c==='fungal'?'fungal':'gable'});
  if(l===5){if(c==='fungal'){side(p,c,2.5,7,22,17,13,7);side(p,c,17,21.5,22,17,13,7);}
   else tower(p,c,18,22,22,7.5,4,{wood:['tropical','marsh','maritime'].includes(c)});}
  stock(p,7,19,7,true);if(c==='infernal'){flue(p,2.8,7,22,1.5,true);if(l>=4)hoist(p,17,13,22,22,true);}
 }
 culturalSurround(p,c);p.fit('M2 22H22',12,'hair');
}
function serrated(x,y,r,teeth){let d='';for(let i=0;i<teeth*2;i++){const a=-Math.PI/2+i*Math.PI/teeth,rr=i%2?r*.92:r;d+=(i?'L':'M')+n(x+Math.cos(a)*rr)+' '+n(y+Math.sin(a)*rr);}return d+'Z';}
function blade(p,x=12,y=17,r=4.5){
 const d=serrated(x,y,r,p.s?5:p.l?12:7);p.shape(d,3);
 p.out(circle(x,y,p.s?.9:1.2),2);p.fit(`M${n(x+.7)} ${n(y-.7)}L${n(x+2.5)} ${n(y-2.5)}`,1,'fine',true);
}
function sawmill(p,o){const c=o.culture,l=o.level,raised=['tropical','marsh','maritime'].includes(c),b=raised?20.5:22,right=l===5?17:20;
 const form=c==='fungal'?'fungal':c==='desert'&&l<=2?'canvas':l<=2||c==='marsh'?'lean':'gable';
 roofFrame(p,c,l===4?5:6,right,b,l<=2?9:11,l===1?6:l===2?4.5:l===4?3:4,{form,truss:l>=3});
 const x=l===5?11.5:13,y=17.1,r=p.s?3.7:l===1?4.4:4.8;blade(p,x,y,r);
 if(l===5)tower(p,c,c==='heartland'||c==='infernal'?2.5:17.5,c==='heartland'||c==='infernal'?6:21.5,22,7,3.5,{wood:(c==='tropical'||c==='marsh')&&!p.s});
 // The long feed stock is separate from the toothed cutting disc.
 p.fit('M2.5 19H7.5M2.5 21H7.5',4,'ink');p.fit(ellipse(3,20,1,1),2,'fine');
 if(l===2)p.fit('M7 9V19M18.5 6V18',6,'fine');
 if(l>=3)p.fit(`M6 11H${right}`,5,'fine');
 if(l===4)p.fit('M19 22V14H21',7,'fine');
 if(c==='infernal'){flue(p,l<3?18:3,l<3?4:6,22,1.5,true);smoke(p,l<3?19:4,l<3?4:6);}
 if(c==='maritime')p.fit('M3 22H22M5 20.5V22M18 20.5V22',9,'hair');
 culturalSurround(p,c);
}
function anvil(p,x=11,y=18,w=6){
 const a=sub(p,n(x-w/2),y,w/6);
 a.shape(p.s?'M0 0H6L4 1.5V3H2V1.5Z':'M0 0H6Q5.5 1.5 4 1.5V2.8H5V3.5H1V2.8H2V1.5L.4 1Z',2);
 a.fit('M1 -.7H5',1,'fine');
}
function weaponRack(p,x=3.5,y=21,optional=false){
 const d=`M${x} ${y}V${n(y-9)}L${n(x-.8)} ${n(y-7)}H${n(x+.8)}L${x} ${n(y-9)}`;
 if(optional)p.fit(d,5,'fine');else p.out(d,5);
 if(!p.s){p.fit(`M${n(x+2)} ${y}V${n(y-8)}L${n(x+1.2)} ${n(y-6)}H${n(x+2.8)}L${n(x+2)} ${n(y-8)}`,5,'fine');p.fit(`M${n(x-.8)} ${n(y-2)}H${n(x+3)}`,4,'fine');}
}
function shield(p,x=20,y=17,optional=true){const d=ellipse(Math.min(20,x),y,1.7,2.8);if(optional)p.fit(d,3,'fine');else p.shape(d,3);p.fit(`M${Math.min(20,x)} ${n(y-1.6)}V${n(y+1.6)}`,2,'fine');}
function arms(p,o){const c=o.culture,l=o.level,raised=c==='tropical',b=raised?19:22;
 const form=c==='fungal'?'fungal':c==='desert'||c==='maritime'||c==='holy'&&l<5?'canvas':l===1&&!['sylvan','northern','dark','tropical','marsh'].includes(c)?'lean':'gable';
 const a=l===5?7:l===3?5:6,r=l===5?17:l===3?20:19;
 roofFrame(p,c,a,r,b,l===1?9:l===3?10:11,l===1?6:l===3?4:5,{form,truss:l>=2,wall:l>=4});
 anvil(p,11.8,18,p.s?5.5:6.5);
 if(l>=2&&['heartland','mountain','northern','infernal','desert'].includes(c))flue(p,c==='desert'&&l===3?20:l===4?19:17,3,22,2);
 if(l===5){
  if(['tropical','marsh','maritime','sylvan','fungal'].includes(c)){hoist(p,18.8,5,22,22);p.fit('M7 11H17M8 11V18M16 11V18',6,'fine');}
  else{tower(p,c,2.5,6,22,7,4,{flat:true});hoist(p,18.5,4,22,21.5);}
  door(p,12,b,3.2,5,['mountain','desert','dark','holy'].includes(c),4,true);
 }
 else if(l===3){p.fit('M16 21V15H18V21',4,'ink');weaponRack(p,3.5,22,true);}
 else if(l===4){p.fit('M16 21V14L17 12L18 14V21',4,'fine');shield(p,21,15);}
 else if(l===2){weaponRack(p,3.3,22,true);shield(p,21,18);}
 else{weaponRack(p,19,22,true);}
 if(c==='infernal'&&l===1){flue(p,3,7,22,1.8,true);smoke(p,4,7);}else if(c==='infernal')smoke(p,18,4.5);
 // Manufactured arms need a weapon cue before decorative roof fittings.
 const rack=p.opt.length;weaponRack(p,l===5?6.5:3.5,22,true);p.opt.unshift(...p.opt.splice(rack));
 culturalSurround(p,c);
}
function gear(p,x,y,r,l){
 const teeth=p.s?4:p.l?(l===1?8:6):l===5?4:5,at=(a,rr)=>`${n(x+Math.cos(a)*rr)} ${n(y+Math.sin(a)*rr)}`;let d='';
 if(p.s){for(let i=0;i<teeth;i++){const a=-Math.PI/2+i*2*Math.PI/teeth,da=Math.PI/teeth;if(!i)d='M'+at(a-da*.4,r);d+='L'+at(a+da*.4,r)+'Q'+at(a+da*.9,r*.58)+' '+at(a+da*1.6,r);}p.shape(d+'Z',3);p.out(circle(x,y,l===1?1.7:1),2);return;}
 for(let i=0;i<teeth;i++){const a=-Math.PI/2+i*2*Math.PI/teeth,da=Math.PI/teeth;
  d+=(i?'L':'M')+at(a-da*.58,r*.76)+'L'+at(a-da*.58,r)+'L'+at(a+da*.3,r)+'L'+at(a+da*.3,r*.76);
 }
 p.shape(d+'Z',3);p.out(circle(x,y,l===1?1.7:1),2);p.fit(`M${n(x-.5)} ${n(y+.5)}L${n(x+.5)} ${n(y-.5)}`,1,'fine',true);
}
function engines(p,o){const c=o.culture,l=o.level;
 if(l===1&&c!=='fungal'){gear(p,12,12,7,1);return;}
 if(l===1){cap(p,12,18,12,4,3);p.out('M8 12V21H16V12',4);spots(p,12,8,2);return;}
 const r=l>=4?17:19;
 roofFrame(p,c,6,r,22,11,l===2?6:l===5?4:5,{form:c==='fungal'?'fungal':c==='desert'||c==='marsh'||c==='maritime'?'canvas':'gable',wall:true,truss:l>=3});
 gear(p,l>=4?11.5:12,16.4,p.s?3.5:4.2,l);
 if(l===3&&['heartland','mountain','infernal'].includes(c))flue(p,18,4,22,1.8);
 else if(l===4){
  if(['sylvan','northern','tropical','holy','dark','fungal'].includes(c))stock(p,18.5,20,3,true);
  else flue(p,19,3.5,22,1.8);
 }
 else if(l===5){
  if(c==='marsh'||c==='tropical')tower(p,c,18.5,22,22,7,3.5,{wood:true});
  else if(c==='maritime'){flue(p,2.5,4,22,1.7);hoist(p,19,6,22,22,true);}
  else if(c==='desert'||c==='mountain')tower(p,c,18.5,22,22,7,4,{flat:c==='desert'});
  else if(c==='holy'||c==='dark'){if(p.s)p.out('M2 22V9L3.5 4L5 9V22M19 22V9L20.5 4L22 9V22',5);else{tower(p,c,2,5,22,9,4);tower(p,c,19,22,22,9,4);}}
  else if(c==='fungal'){if(p.s)p.out('M3 22V16Q5 11 7 16V22M17 22V16Q19 11 21 16V22',6);else{side(p,c,2.5,7,22,16,12,6);side(p,c,17,21.5,22,16,12,6);}flue(p,17.5,6,15,1.4,true);}
  else if(c==='sylvan'){timberTree(p,'heartland',3.5,22,8,4,true);timberTree(p,'heartland',20.5,22,8,4,true);}
  else if(c==='northern'){flue(p,2.7,3.5,22,1.2);p.fit('M19 22V18H22V22',7,'ink');}
  else{flue(p,2.7,3.5,22,1.8);p.fit('M19 22V16H22V22',7,'ink');if(c==='infernal')flue(p,20,4,22,1.5,true);}
 }
 if(l===2)p.fit('M7 20H8.8M17.2 20H19',7,'fine');
 if(l===3)p.fit('M3 22V18H5V22M20 22V17H22V22',7,'fine');
 if(l===4)p.fit('M2.5 22V16H5V22M18 22H22M19 20H22',7,'fine');
 if(l===5)p.fit('M3 20H5M19 18H22M20 16H22',7,'hair');
 if(c==='infernal'){if(l===2)flue(p,3.5,6,22,1.5,true);smoke(p,l===3?19:4,l===3?4:6);}
 culturalSurround(p,c);
}
function wheel(p,x,y,r=1.2){p.shape(circle(x,y,r),2);p.fit(circle(x,y,.3),1,'fine');}
function siegeScenery(p,c){
 if(c==='sylvan'){timberTree(p,'northern',3.5,22,12,4,true);timberTree(p,'northern',21,22,12,3,true);}
 else if(c==='desert')p.fit('M3 22V12M3 17H1.5V14M3 19H4.5V15M21 22V14M21 18H22.5V16',10,'fine');
 else if(c==='holy'){p.fit('M3 22V13M2 13H4V17H2Z',10,'fine');if(!p.s)p.fit('M3 14V16',9,'hair');}
 else if(c==='infernal')rock(p);else culturalSurround(p,c);
}
function scaling(p){
 p.out('M6 22L12.5 3M10 22L16.5 3',3);
 for(let i=0;i<(p.s?4:p.l?7:5);i++){const y=5+i*15/(p.s?3:p.l?6:4),x=n(12.5-(y-3)*6.5/19);p.out(`M${x} ${n(y)}H${n(x+4)}`,2);}
}
function mobileTower(p){
 p.out('M8 20V4H16V20M8 19H16',5);
 wheel(p,7.5,21);wheel(p,16.5,21);
 p.out('M8 5L16 19M16 5L8 19',4);
 p.fit('M8 11H16',3,'fine');if(!p.s)p.fit('M9 5V19M15 5V19',3,'fine');
 p.fit('M6.5 20L8 4M17.5 20L16 4',6,'hair');
}
function coveredRam(p,o){const c=o.culture;
 p.out('M5 20V12H18V20M4 20H20',6);
 p.shape(c==='desert'?'M4 12L6 8H17L19 12Z':'M4 12L6 7H17L19 12Z',5);
 p.out('M8 12V16M15 12V16',4);
 // Long ram projects right beyond the roof, with a separate striking shoe.
 p.shape('M7 16H20V18H7Z',3);p.shape('M19.5 15Q22 15 22 17Q22 19 19.5 19Z',2);
 wheel(p,5.5,21);wheel(p,17.5,21);
 p.fit('M7 8L6 11M10 8L9 11M13 8L12 11M16 8L15 11',4,'hair');p.fit('M8 17H18',2,'fine');
}
function thrower(p,o){const last=o.level===5,c=o.culture;
 if(last){
  p.out('M5 22L12 7L17 22M12 7V22M5 22H18',6);
  p.out('M3 21L12 7L21 3M21 3V10',3);
  p.shape(c==='desert'||c==='maritime'?'M19.8 10H22V16H19.8Z':c==='holy'?'M20 10H22V15L21 16L20 15Z':'M19.6 10H22V15H19.6Z',2);
  p.fit('M12.8 9V22M6 22L12 8M16 22L13 9',5,'fine');p.fit('M3 21L4.5 20',2,'fine');
  if(c==='infernal')p.fit(circle(12,7,1.3),1,'fine');
  if(c==='dark')p.fit('M20 12H22M20 14H22',1,'hair');
 }
 else{
  p.out('M5 21L10 13L17 21H5M10 13L15 21',5);
  p.out('M5 20L19 5',3);p.shape(circle(10,14,1.3),2);p.shape(circle(19,5,1.1),2);
  wheel(p,4.8,21);wheel(p,17,21);
  p.fit('M7 18L9 13M12 16L15 20',4,'fine');p.fit('M17.5 7L18.5 8',2,'fine');
 }
}
function siege(p,o){if(o.level===1)scaling(p);else if(o.level===2)mobileTower(p);else if(o.level===3)coveredRam(p,o);else thrower(p,o);siegeScenery(p,o.culture);}
function draw(o,H){const p=options(pen(o,H),H);if(o.family==='R01')forestry(p,o);else if(o.family==='R02')sawmill(p,o);else if(o.family==='M05')arms(p,o);else if(o.family==='M07')engines(p,o);else siege(p,o);return p.result();}
module.exports={families,supports:o=>families.includes(o.family),draw};
