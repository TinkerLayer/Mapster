'use strict';
// CG021 R1: supplied full perimeter, gate and fighting-work matrices.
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
// A gate has a real unpainted passage, including in its occlusion mask. Its
// outside outline returns along the opening instead of closing across the road.
function portal(p,c,a,r,b,e,t,aw=4,at=15,opt={}){
 const m=n((a+r)/2),u=n(m-aw/2),v=n(m+aw/2),z=opt.z??6,kind=opt.kind||c;
 let top;
 if(kind==='flat'||kind==='desert'||kind==='infernal')top=`M${a} ${b}V${e}H${r}V${b}`;
 else if(kind==='sylvan'||kind==='dome')top=`M${a} ${b}V${e}Q${n(a+2)} ${t} ${m} ${t}Q${n(r-2)} ${t} ${r} ${e}V${b}`;
 else if(kind==='rock')top=`M${a} ${b}L${n(a+.4)} ${e}L${n(a+2)} ${t}H${n(r-2)}L${n(r-.4)} ${e}L${r} ${b}`;
 else if(kind==='hip')top=`M${a} ${b}V${e}L${n(a+2)} ${t}H${n(r-2)}L${r} ${e}V${b}`;
 else top=`M${a} ${b}V${e}L${m} ${t}L${r} ${e}V${b}`;
 const open=opt.square?`H${v}V${at}H${u}V${b}Z`:`H${v}V${n(at+2)}Q${m} ${n(at-2)} ${u} ${n(at+2)}V${b}Z`;
 p.shape(top+open,z);
 if(!['flat','desert','infernal','rock','dome','sylvan'].includes(kind))p.fit(`M${a} ${e}H${r}`,z-1,'fine');
 if(opt.rim&&!p.s)p.fit(opt.square?`M${n(u-.9)} ${b}V${n(at-.9)}H${n(v+.9)}V${b}`:`M${n(u-1)} ${b}V${n(at+2)}Q${m} ${n(at-4)} ${n(v+1)} ${n(at+2)}V${b}`,z-2,'fine');
 return {a,r,b,e,t,m,u,v,at,z};
}
function pier(p,c,a,r,b=21,e=10,t=6,opt={}){
 const m=n((a+r)/2),z=opt.z??4,flat=opt.flat||c==='desert'||c==='infernal',grown=c==='fungal';
 if(grown){p.shape(`M${a} ${b}Q${n(a+1)} ${n(e+4)} ${n(a+.6)} ${e}H${n(r-.6)}Q${n(r-1)} ${n(e+4)} ${r} ${b}Z`,z);cap(p,m,r-a+2,e,t,z-1);}
 else p.shape(`M${a} ${b}V${e}${flat?`H${r}`:`L${m} ${t}L${r} ${e}`}V${b}Z`,z);
 if(!p.s){window(p,m,n(e+3),1.2,2,z-1);p.fit(`M${a} ${e}H${r}`,z-1,'fine');}
 if(opt.wood)p.fit(`M${a} ${n(e+3)}L${r} ${b}M${r} ${n(e+3)}L${a} ${b}`,z-1,'hair');
 else p.detail(`M${a} ${n(b-3)}H${r}`,z-1);
}
function masonry(p,a,r,t,b,z=3){
 for(const y of [n(t+2.7),n(b-2)])p.fit(`M${a} ${y}H${r}`,z,'hair');
 if(p.l)p.detail(`M${n(a+(r-a)*.45)} ${n(t+2.7)}V${n(b-2)}M${n(a+(r-a)*.7)} ${n(b-2)}V${b}`,z);
}
function stakes(p,a,r,t=15,b=21,z=7,wood=true){
 if(r-a<1)return;
 const xs=p.s?[n((a+r)/2)]:p.l?[n(a+.7),n((a+r)/2),n(r-.7)]:[n(a+1),n(r-1)];
 for(const x of xs)p.fit(wood?`M${x} ${b}V${n(t+.8)}L${n(x+.5)} ${t}L${n(x+1)} ${n(t+.8)}V${b}`:`M${x} ${b}V${t}`,z,'hair');
}
function wings(p,a=3.5,r=20.5,t=15,b=21,z=8,bank=false){p.shape(bank?`M${a} ${b}L${n(a+2)} ${t}H${n(r-2)}L${r} ${b}Z`:`M${a} ${b}V${t}H${r}V${b}Z`,z);}
function vegetation(p,c,a=4,r=20,b=21){if(p.s)return;if(c==='sylvan'){tree(p,a,b,9);tree(p,r,b,9);}else if(c==='tropical'||c==='desert'){tree(p,a,b,10,true);tree(p,r,b,10,true);}else if(c==='marsh')p.fit(`M${a} ${b}V15M${n(a+1.5)} ${b}V13M${n(r-1.5)} ${b}V13M${r} ${b}V15`,9,'hair');}
function horns(p,x,t,z=2){p.fit(`M${n(x-1.5)} ${n(t+1)}Q${n(x-4.5)} ${n(t-1)} ${n(x-3)} ${n(t-3)}M${n(x+1.5)} ${n(t+1)}Q${n(x+4.5)} ${n(t-1)} ${n(x+3)} ${n(t-3)}`,z,'ink');}
function skull(p,x,t,z=2){const d=`M${n(x-2)} ${t}Q${x} ${n(t-2)} ${n(x+2)} ${t}V${n(t+1.5)}L${n(x+1)} ${n(t+3)}H${n(x-1)}L${n(x-2)} ${n(t+1.5)}Z`;fitShape(p,d,z,'fine');if(!p.s)p.fit(`M${n(x-1)} ${n(t+.5)}H${n(x-.5)}M${n(x+.5)} ${n(t+.5)}H${n(x+1)}`,z-1,'hair');horns(p,x,t,z+1);}
function fireMark(p,x,t,z=2){p.fit(`M${x} ${n(t+4)}Q${n(x-3)} ${n(t+2)} ${x} ${n(t-1)}Q${n(x+.2)} ${n(t+1.5)} ${n(x+1.5)} ${t}Q${n(x+3)} ${n(t+3)} ${x} ${n(t+4)}Z`,z,'fine');}
function cross(p,x,t,z=2){if(p.s||t<6)return;p.fit(`M${x} ${n(t-3.6)}V${t}M${n(x-1.8)} ${n(t-1.8)}H${n(x+1.8)}`,z,'fine');}
function pennants(p,a,r,t,b,z=3){p.fit(`M${a} ${b}V${t}H${n(a+2)}L${a} ${n(t+1.8)}M${r} ${b}V${t}H${n(r+2)}L${r} ${n(t+1.8)}`,z,'fine');}
function boughFrame(p,a,r,b,t,roof=false,z=5){
 const m=n((a+r)/2);p.out(`M${a} ${b}Q${n(a+1)} ${n(t+6)} ${a} ${t}M${r} ${b}Q${n(r-1)} ${n(t+6)} ${r} ${t}`,z);
 if(roof)p.out(`M${a} ${n(t+3)}L${m} ${n(t-2)}L${r} ${n(t+3)}`,z-1);else p.out(`M${a} ${n(t+3)}Q${m} ${n(t+4)} ${r} ${n(t+3)}`,z-1);
 p.fit(`M${a} ${n(t+1)}L${n(a-1.7)} ${n(t-1.5)}M${r} ${n(t+1)}L${n(r+1.7)} ${n(t-1.5)}`,z-1,'fine');
 if(!p.s){leaf(p,a,n(t+5),-2,-2,z-1);leaf(p,r,n(t+5),2,-2,z-1);}
}
function method(p,o){if(o.method!=='perimeter')return;const c=o.culture;
 if(c==='sylvan')p.out('M4 16L7.5 20M7.5 16L4 20M16.5 16L20 20M20 16L16.5 20',1);
 else if(c==='mountain')p.out('M3.8 17H7.5M3.8 19.5H7.5M16.5 17H20.2M16.5 19.5H20.2',1);
 else if(c==='desert')p.fine('M5 16H6.2M5 19H6.2M17.8 16H19M17.8 19H19',1);
 else if(c==='fungal')p.out('M4 21Q7 18 5 15M20 21Q17 18 19 15M5.8 18L7 17M18.2 18L17 17',1);
}
function wallDetails(p,c,l,a=3.5,r=20.5){
 const wood=['heartland','sylvan','northern','tropical','maritime','fungal'].includes(c)&&l<4;
 if(wood){stakes(p,a,8,14,21);stakes(p,16,r,14,21);}
 else if(c==='marsh')p.fit('M4.5 19H7.5M16.5 19H19.5M5 17H7.5M16.5 17H19',7,'hair');
 else if(c==='desert')p.fit('M5 15H6M18 15H19',3,'hair');
 else{masonry(p,a,8,15,21,7);masonry(p,16,r,15,21,7);}
 if(!p.s&&l>=3)p.fit('M11 18V21M13 18V21',2,'hair');
}
function perimeter(p,o){const c=o.culture,l=o.level;
 method(p,o);
 if(c==='marsh'){
  if(l<=3){wings(p,3.5,20.5,15,21,8,true);portal(p,'flat',l===1?8:l===2?7:8,l===1?16:l===2?17:16,21,l===1?12:l===2?11:9,9,3.4,16,{kind:'flat',z:5});if(l>=2)p.fit(l===2?'M9 11V9H15V11':'M8 9L12 5L16 9',4,'ink');}
  else{wings(p,3.5,20.5,14,21,8,true);portal(p,'flat',7,17,21,13,13,3.5,16,{kind:'flat',z:6});pier(p,c,l===4?14:5,l===4?18:8,21,10,6,{z:4});if(l===5)pier(p,c,16,19,21,10,6,{z:4});}
  wallDetails(p,c,l);return;
 }
 if(c==='fungal'){
  const a=l===1?8:l===2?7:l===3?6.5:l===4?6:5.5,r=24-a,e=l===1?13:l===2?12:l===3?11:l===4?10:9.5;
  wings(p,3.5,20.5,16,21,8);portal(p,'flat',a,r,21,e,e,3.8,l<=2?16:14.5,{kind:'flat',z:5});cap(p,12,r-a+2,e,l===1?7:l===2?5.5:l===3?4.5:l===4?4:3.5,3);
  // Side guardcaps are secondary; the continuous root/stem barrier survives s.
  p.fit('M4.5 21V15M19.5 21V15',6,'ink');
  if(!p.s){fitShape(p,'M2.8 15Q5 10 7.2 15Z',4);fitShape(p,'M16.8 15Q19 10 21.2 15Z',4);}
  wallDetails(p,c,l);spots(p,12,n(e-2.5),2);return;
 }
 if(c==='dark'){
  wings(p,3.5,20.5,l<3?16:l===3?15:14,21,8);
  portal(p,'flat',l===1?8:l===2?7:l===3?6.5:l===4?6:5.5,l===1?16:l===2?17:l===3?17.5:l===4?18:18.5,21,l===1?12:l===2?11:l===3?10:l===4?9.5:9,9,3.8,15,{kind:'flat',z:5});skull(p,12,l<3?10:8,2);
  p.fit('M4 21L5 9L6 21M18 21L19 9L20 21',4,'fine');wallDetails(p,c,l);return;
 }
 if(l<=3){
  const a=l===1?8:l===2?8:l===3?7.5:7,r=24-a,e=l===1?12:l===2?10:8.5,t=l===1?10:l===2?6.5:4.8;
  wings(p,3.5,20.5,c==='desert'?16:15,21,8);
  const kind=c==='mountain'?(l===1?'flat':'hip'):c==='desert'||c==='infernal'||c==='heartland'&&l===1?'flat':'heartland';
  portal(p,c,a,r,21,e,t,3.6,l===1?16:l===2?15:14,{kind,z:5});
  if(c==='northern')crest(p,c,12,t,4);
  if(c==='sylvan'||c==='tropical')vegetation(p,c,4,20,21);
  if(c==='infernal'){if(l===3)p.fit('M7.5 8.5L12 5L16.5 8.5',4,'ink');flag(p,12,l===1?6:4,l===1?12:l===2?10:8.5,3);}
  if(c==='holy')cross(p,12,t);
  if(c==='maritime'){fitShape(p,'M5 21V8L7 5L9 8V21Z',6);if(l>=2)fitShape(p,'M15 21V8L17 5L19 8V21Z',6);}
  if(l>=2)window(p,12,n(e+2),2,1.4,3);
 }else{
  const e=l===4?13:11.5,base=portal(p,'flat',3.5,20.5,21,e,e,3.8,l===4?16:15,{kind:'flat',z:7});
  const left=l===4?5:4.5,right=l===4?16:16.5,w=l===4?3:3.5,te=l===4?9:7.5,tt=l===4?5.5:3.8;
  pier(p,c,left,n(left+w),21,te,tt,{z:4,wood:c==='sylvan'||c==='tropical'||c==='northern'});pier(p,c,right,n(right+w),21,te,tt,{z:4,wood:c==='sylvan'||c==='tropical'||c==='northern'});
  if(c==='desert'){p.fit(`M8 ${e}V${n(e-1.5)}H10V${e}M14 ${e}V${n(e-1.5)}H16V${e}`,5,'hair');}
  if(c==='northern'||c==='maritime'||c==='tropical')p.fit(`M8 ${e}L12 ${n(e-4)}L16 ${e}`,5,'ink');
  if(c==='sylvan')vegetation(p,c,3.5,20.5,21);
  if(c==='infernal'){pennants(p,left,n(right+w),3,te,3);if(l===5)p.fit(`M12 ${e}V5H14L12 7`,3,'fine');}
  if(c==='holy')cross(p,12,e);
 }
 wallDetails(p,c,l);
}
function gatePosts(p,o){const c=o.culture,b=21,t=9;
 if(c==='sylvan')boughFrame(p,7,17,b,6,false,5);
 else if(c==='fungal'){p.out('M7 21V13M17 21V13',6);cap(p,12,14,13,6,4);}
 else{p.out('M7 21V8M17 21V8',5);p.out(c==='maritime'||c==='infernal'||c==='desert'||c==='marsh'?'M7 12Q12 15 17 12':'M7 12H17',4);p.fit('M7 8L6 6L5 8V21M17 8L18 6L19 8V21',5,'fine');}
 if(c==='northern')p.fit('M7 10L5 7M17 10L19 7',3,'fine');
 if(c==='mountain')p.fit('M6 15H7M17 15H18M6 18H7M17 18H18',3,'hair');
 if(c==='dark')p.fit('M5 21L6 5L7 10M17 10L18 5L19 21',3,'fine');
 vegetation(p,c,3.5,20.5,21);
}
function framedGate(p,o){const c=o.culture,l=o.level;
 const a=l===2?6:l===3?5:l===4?4.5:4,r=24-a,t=l===2?8:l===3?7:l===4?6:5,e=l===2?12:l===3?11:l===4?10:9;
 if(c==='sylvan'&&l===3){portal(p,c,4.5,19.5,21,11,4.5,10,11.5,{kind:'sylvan',rim:true});vegetation(p,c,3.5,20.5);return;}
 if(c==='dark'){
  portal(p,'flat',a,r,21,e,e,8,l===2?13.5:l===3?12.5:l===4?11.5:10.5,{kind:'flat',z:5});skull(p,12,l===2?9:l===3?8:l===4?7:6,2);p.fit('M3.5 21L4.5 10L5.5 21M18.5 21L19.5 10L20.5 21',4,'fine');return;
 }
 if(c==='fungal'){
  portal(p,'flat',a,r,21,e,e,l===2?7:8,l===2?14:12,{kind:'flat',z:5});cap(p,12,r-a+2,e,l===2?6:l===3?4.5:l===4?3.8:3.2,3);spots(p,12,n(e-2),2);if(!p.s){pier(p,c,3,6,21,16,12,{z:7});pier(p,c,18,21,21,16,12,{z:7});}return;
 }
 if(c==='desert'){
  portal(p,c,l===2?6:l===3?5:4.5,l===2?18:l===3?19:19.5,21,12,l===2?6:l===3?4.8:l===4?4.2:3.5,7.5,l===2?14:l===3?13:l===4?12.5:12,{kind:'dome',rim:true,z:6});
  if(l>=4){pier(p,c,4.5,7.5,21,10,6,{z:4});pier(p,c,16.5,19.5,21,10,6,{z:4});cap(p,6,3,10,6,3);cap(p,18,3,10,6,3);}
  vegetation(p,c,3.5,20.5);return;
 }
 if(c==='sylvan'||c==='northern'||c==='tropical'||c==='marsh'||(c==='maritime'&&l<5)){
  const ta=l>=4?5:6,rb=24-ta,lintel=l===2?10:l===3?8.5:l===4?7.5:6.5;
  if(c==='sylvan'){boughFrame(p,ta,rb,21,lintel-2,l>=4,5);if(l===2){p.shape(`M${ta} 10H${rb}V12H${ta}Z`,3);p.fit(`M${ta} 15L${n(ta+3)} 12M${n(rb-3)} 12L${rb} 15`,2,'fine');}}
  else{
   p.out(`M${ta} 21V${lintel}H${rb}V21`,6);
   p.mask(`M${ta} 21V${lintel}H${rb}V21H${n(rb-1.3)}V${n(lintel+1.3)}H${n(ta+1.3)}V21Z`,6.5);
   if(c==='maritime')p.out(`M${ta} ${n(lintel+2)}Q12 ${n(lintel+7)} ${rb} ${n(lintel+2)}`,4);
   else p.out(`M${ta} ${lintel}L12 ${n(lintel-4)}L${rb} ${lintel}`,5);
   if(c!=='maritime')p.fit(`M${ta} ${n(lintel+4)}L${n(ta+3)} ${lintel}M${n(rb-3)} ${lintel}L${rb} ${n(lintel+4)}`,4,'fine');
  }
  if(l>=3||c==='northern'){pier(p,c,n(ta-1.5),n(ta+1.5),21,n(lintel+1),n(lintel-2.5),{z:3,wood:['tropical','marsh'].includes(c)});pier(p,c,n(rb-1.5),n(rb+1.5),21,n(lintel+1),n(lintel-2.5),{z:3,wood:['tropical','marsh'].includes(c)});}
  if(c==='northern')crest(p,c,12,lintel-4,4);
  if(c==='marsh'&&!p.s)p.fit(`M${ta} ${lintel}Q${n(ta+1)} ${n(lintel+1)} ${n(ta+2)} ${lintel}M${n(rb-2)} ${lintel}Q${n(rb-1)} ${n(lintel+1)} ${rb} ${lintel}`,4,'hair');
  vegetation(p,c,3.5,20.5);return;
 }
 // Stone, dressed precinct and basalt gateways have a broad opening and
 // distinct flanking piers. The small tier keeps the entire arch span.
 portal(p,'flat',a,r,21,l===2?10:l===3?9:l===4?8:7,l===2?10:8,l===2?7:8,l===2?13:l===3?12:l===4?11:10,{kind:'flat',rim:true,z:6});
 const pe=l===2?9:l===3?8:l===4?7:6,pt=l===2?6:l===3?5:l===4?4:3;
 pier(p,c,a,n(a+2.8),21,pe,pt,{z:4,flat:c==='mountain'||c==='infernal'});pier(p,c,n(r-2.8),r,21,pe,pt,{z:4,flat:c==='mountain'||c==='infernal'});
 if(c==='heartland'&&l>=3)pennants(p,a,r,n(pe-4),pe,3);
 if(c==='holy'){cross(p,12,l===2?10:8);if(l>=4)p.fit('M3.5 21V15L4.5 12L5.5 15V21M18.5 21V15L19.5 12L20.5 15V21',7,'fine');}
 if(c==='infernal'){fireMark(p,n(a+1.4),n(pe-2),2);fireMark(p,n(r-1.4),n(pe-2),2);}
 if(c==='mountain'){masonry(p,a,n(a+2.8),pe,21,4);masonry(p,n(r-2.8),r,pe,21,4);}
 if(c==='maritime')pennants(p,a,r,3,pe,3);
 if(!p.s){p.fit(`M${a} 21H3.5V18M${r} 21H20.5V18`,7,'hair');p.fit(`M${n(a+3)} 10V8H${n(a+4.5)}V10M${n(r-4.5)} 10V8H${n(r-3)}V10`,5,'hair');}
}
function gates(p,o){if(o.level===1)gatePosts(p,o);else framedGate(p,o);}
function firstStand(p,o){const c=o.culture;
 if(c==='heartland'){
  p.out('M8 21V10H16V21M8 13H16M8 13L16 21M16 13L8 21',5);p.out('M7 10L12 6L17 10',4);p.fit('M3.5 21V18H7M17 18H20.5V21',7,'hair');
 }else if(c==='sylvan'){boughFrame(p,7,17,21,7,false,5);p.out('M7 16Q12 18 17 16',4);}
 else if(c==='northern'){p.out('M5 21L12 9L19 21M7 21L12 12L17 21',5);crest(p,c,12,9,4);}
 else if(c==='fungal'){
  p.out('M11 21V11M13 21V11',6);cap(p,12,9,11,5,4);if(!p.s){pier(p,c,3.5,7,21,16,12,{z:6});pier(p,c,17,20.5,21,16,12,{z:6});}
 }else{
  const cloth=c==='desert'||c==='maritime';p.out(cloth?'M6 21V9Q12 13 18 9V21M6 18Q12 21 18 18':'M6 21V13H18V21',5);
  if(c==='mountain')p.out('M4 21V10L5 7L6 10M18 10L19 7L20 10V21',6);
  else if(c==='tropical'||c==='marsh'||c==='dark'||c==='infernal')p.fit('M4 21V10L5 7L6 10M18 10L19 7L20 10V21',6,'ink');
  if(c==='holy'){p.fit('M5 21V7M5 9H8V15L6.5 14L5 15M19 21V7M16 9H19V15L17.5 14L16 15V9',6,'fine');cross(p,6.5,7);}
  stakes(p,7,17,14,21,6,false);if(c==='mountain')scenery(p,c);
 }
}
function fightingHall(p,o){const c=o.culture,l=o.level;
 if(l===1){firstStand(p,o);return;}
 if(c==='fungal'){
  const a=l===2?7:l===3?6:l===4?5.5:5,r=24-a,e=l===2?13:l===3?11.5:l===4?10.5:9.5;
  portal(p,'flat',a,r,21,e,e,3.8,l===2?16:14.5,{kind:'flat',z:6});cap(p,12,r-a+2,e,l===2?7:l===3?5.5:l===4?4.2:3.4,4);spots(p,12,n(e-2),3);if(!p.s){pier(p,c,3.5,6.5,21,l>=4?15:16,l>=4?10:12,{z:9});pier(p,c,17.5,20.5,21,l>=4?15:16,l>=4?10:12,{z:9});}return;
 }
 if(c==='desert'){
  const a=l===2?6:l===3?5.5:l===4?5:4.5,r=24-a,t=l===2?8:l===3?6.5:l===4?5.5:4.5;
  p.out(`M${a} 21V${t}Q12 ${n(t+5)} ${r} ${t}V21`,6);p.fit(`M${a} ${n(t+3)}Q12 ${n(t+7)} ${r} ${n(t+3)}`,5,'fine');portal(p,'flat',8,16,21,17,17,3.8,17,{kind:'flat',z:5});
  if(l>=3||!p.s){pier(p,c,3.5,6.5,21,l===2?15:l===3?13:l===4?11:9.5,8,{z:4});pier(p,c,17.5,20.5,21,l===2?15:l===3?13:l===4?11:9.5,8,{z:4});}return;
 }
 if(c==='sylvan'){
  const a=l===2?6:l===3?5:l===4?5:4.5,r=24-a,t=l===2?10:l===3?7:l===4?8:6;
  if(l<4)boughFrame(p,a,r,21,t,l!==3,6);
  if(l>=4){portal(p,'sylvan',a,r,21,13,l===4?7:5.5,3.8,15,{kind:'heartland',z:5});p.out(`M${n(a-1)} 21Q${n(a+.5)} 15 ${n(a-1)} 8M${n(r+1)} 21Q${n(r-.5)} 15 ${n(r+1)} 8`,7);p.fit(`M${n(a-1)} 10L${n(a-2.3)} 6M${n(r+1)} 10L${n(r+2.3)} 6`,6,'fine');if(!p.s){leaf(p,n(a-1),14,-1.6,-2,6);leaf(p,n(r+1),14,1.6,-2,6);}}
  else if(l===2)p.out(`M${a} 21V14H${r}V21`,5);else p.out(`M${a} 15H${r}M${a} 18H${r}`,5);
  if(l>=4&&!p.s)p.fit('M3.5 21V16H6M18 16H20.5V21',7,'hair');return;
 }
 if(c==='maritime'&&l<5){
  const a=6,r=18,t=l===2?10:l===3?9:8;p.out(`M${a} 21V${t}Q12 ${n(t+5)} ${r} ${t}V21M${a} 18Q12 20 ${r} 18`,6);
  if(l===2)pier(p,c,16,20,21,10,6,{z:4,wood:true});
  else{pier(p,c,4,8,21,10,l===3?6:4.5,{z:4,wood:true});if(l===4)pier(p,c,16,20,21,10,4.5,{z:4,wood:true});}
  p.fit('M4 22H20',7,'hair');return;
 }
 if(c==='tropical'||c==='marsh'){
  const a=l===2?6:l===3?5:l===4?6:5.5,r=24-a,b=18,e=l===2?12:l===3?11:l===4?10.5:9.5,t=l===2?7:l===3?5.5:l===4?5:3.8;
  if(c==='marsh'&&l===3){p.out('M5 18V7Q12 12 19 7V18M5 13H19',6);floor(p,5,19,18,21);}
  else{
   if(l===5)portal(p,'heartland',a,r,b,e,t,3.5,14,{kind:'heartland',square:true,z:6});
   else p.out(`M${a} ${b}V${e}L12 ${t}L${r} ${e}V${b}M${a} ${e}H${r}`,6);
   floor(p,a,r,b,21);if(!p.s)p.fit(`M${a} ${e}Q${n(a+1)} ${n(e+1)} ${n(a+2)} ${e}M${n(r-2)} ${e}Q${n(r-1)} ${n(e+1)} ${r} ${e}`,5,'hair');
  }
  if(l>=4&&(c==='tropical'||l===5)){pier(p,c,3.5,6.5,21,12,8,{z:4,wood:true});pier(p,c,17.5,20.5,21,12,8,{z:4,wood:true});}
  else if(c==='marsh'&&l===4)p.fit('M3.5 21V16H6M18 16H20.5V21',7,'fine');
  vegetation(p,c,3.5,20.5);return;
 }
 if(c==='dark'){
  portal(p,'dark',l===2?7:l===3?6:l===4?5.5:5,l===2?17:l===3?18:l===4?18.5:19,21,l===2?12:l===3?11:l===4?10:9,l===2?7:l===3?6:l===4?5:4,3.8,l===2?16:14.5,{kind:l>=4?'dark':'flat',z:6});skull(p,12,l<=3?9:l===4?6.5:5.5,2);p.fit('M3.5 21L5 10L6 21M18 21L19 10L20.5 21',4,'fine');return;
 }
 const a=l===2?6:l===3?6:l===4?6.5:7,r=24-a,e=l===2?12:l===3?9:l===4?10:8,t=c==='infernal'?7:l===2?7:l===3?5.5:l===4?5:3.5;
 const flat=c==='heartland'&&l>=3||c==='mountain'&&l===3,kind=flat?'flat':c==='mountain'?'hip':c==='northern'&&l===3?'hip':'heartland';
 portal(p,c,a,r,21,e,t,3.6,l===2?16:l===3?14:l===4?14.5:13.5,{kind,z:6});
 if(l>=4){pier(p,c,3.5,7,21,l===4?14:10,l===4?11:6,{z:4});pier(p,c,17,20.5,21,l===4?14:10,l===4?11:6,{z:4});}
 else{p.fit('M3.5 21V16H6M18 16H20.5V21',7,'ink');}
 if(c==='northern')crest(p,c,12,t,4);
 if(c==='mountain'){scenery(p,c);if(l>=3)p.fit(`M${a} ${e}V${n(e-1.7)}H${n(a+2)}V${e}M${n(r-2)} ${e}V${n(e-1.7)}H${r}V${e}`,4,'fine');}
 if(c==='heartland'&&l>=3){flag(p,13,l===5?3:l===4?4:5,e,3);window(p,10,n(e+3),1.5,1.5,3);window(p,14,n(e+3),1.5,1.5,3);}
 if(c==='holy'){cross(p,12,t);if(l<=3){p.fit('M4 21V8H6V14L5 12L4 14M18 14V8H20V21',7,'fine');}else pennants(p,4,20,5,11,2);}
 if(c==='infernal'){fireMark(p,12,n(t-4),2);if(l>=4){fireMark(p,5.2,9,2);fireMark(p,18.8,9,2);}}
 if(!p.s){masonry(p,a,n(a+2),e,21,5);masonry(p,n(r-2),r,e,21,5);}else if(l>=3)p.fit(`M${n(a+1)} ${n(e+3)}V${n(e+5)}M${n(r-1)} ${n(e+3)}V${n(e+5)}`,3,'fine',true);
}
module.exports={families,supports:o=>families.includes(o.family),draw:(o,H)=>{const p=options(pen(o,H),H);if(o.family==='D01')perimeter(p,o);else if(o.family==='D02')gates(p,o);else fightingHall(p,o);return p.result();}};
