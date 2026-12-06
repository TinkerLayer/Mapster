'use strict';
// CG022 R1: supplied cultural observation and powered-mill matrices.
const families=['D04','F06'],n=v=>Math.round(v*100)/100;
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
function quern(p,x,y,rx=4,h=2,z=3,crank=true){
 const a=n(x-rx),r=n(x+rx),b=n(y+h);
 const face=`M${a} ${y}V${b}Q${x} ${n(b+2)} ${r} ${b}V${y}`;p.out(face,z+1);p.mask(face+'Z',z+1.5);
 p.shape(ellipse(x,y,rx,n(rx*.34)),z);
 if(crank)p.out(`M${n(x+rx*.55)} ${y}V${n(y-3)}H${n(x+rx*.55+2)}`,z-1);
 if(!p.s){p.fit(ellipse(x,y,n(rx*.18),n(rx*.08)),z-1,'hair');p.fit(`M${n(a+1)} ${n(y+.7)}V${n(b+.2)}M${n(r-1)} ${n(y+.7)}V${n(b+.2)}`,z,'hair');}
}
function waterWheel(p,x,y,r,z=2){p.shape(circle(x,y,r),z);p.out(`M${n(x-r)} ${y}H${n(x+r)}M${x} ${n(y-r)}V${n(y+r)}`,z-1);
 if(!p.s){p.fit(`M${n(x-r*.7)} ${n(y-r*.7)}L${n(x+r*.7)} ${n(y+r*.7)}M${n(x+r*.7)} ${n(y-r*.7)}L${n(x-r*.7)} ${n(y+r*.7)}`,z-1,'fine');p.fit(circle(x,y,n(r*.28)),z-2,'fine');}
 if(p.l)p.fit(`M${n(x-r)} ${n(y-1)}V${n(y+1)}M${n(x+r)} ${n(y-1)}V${n(y+1)}M${n(x-1)} ${n(y-r)}H${n(x+1)}M${n(x-1)} ${n(y+r)}H${n(x+1)}`,z-2,'hair');
}
function rotateQuarter(d,x,y,k){const t=d.match(/[MLHVQAZ]|-?\d*\.?\d+/g)||[];let i=0,out='';while(i<t.length){const c=t[i++];if(!['M','L','Z'].includes(c))throw Error('Only polygon quarter rotation is used');out+=c;if(c==='Z')continue;const a=+t[i++]-x,b=+t[i++]-y,v=k===0?[a,b]:k===1?[-b,a]:k===2?[-a,-b]:[b,-a];out+=n(x+v[0])+' '+n(y+v[1]);}return out;}
function windMill(p,o){const c=o.culture,l=o.level,hy=l===3?10.5:l===4?10:9.5;
 // Four equal paddle frames meet on one axis. Their own masks occlude the
 // tower, neighbouring structures and rear frame lines in the actual overlap.
 p.shape(l===3?'M8.5 21L10 10H14L15.5 21Z':l===4?'M8 21L9.5 9H14.5L16 21Z':'M7.5 21L9 8.5H15L16.5 21Z',7);
 if(l===5)p.shape('M3.5 21V17L8.5 14.5V21Z',6);
 if(l===4)p.out('M8.7 16H15.3',5);
 p.out(`M6.34 ${n(hy-5.66)}L17.66 ${n(hy+5.66)}M6.34 ${n(hy+5.66)}L17.66 ${n(hy-5.66)}`,4);
 const blade=`M14.26 ${n(hy-.56)}L18.51 ${n(hy-4.81)}L16.81 ${n(hy-6.51)}L12.56 ${n(hy-2.26)}`;
 for(let i=0;i<4;i++){const d=rotateQuarter(blade,12,hy,i);p.out(d,3);p.mask(d+'Z',3.5);}
 p.fit(circle(12,hy,.9),1,'fine');
 p.fit('M11 21V18H13V21',4,'fine');
 if(!p.s){for(let i=0;i<4;i++){p.fit(rotateQuarter(`M16.39 ${n(hy-2.69)}L14.69 ${n(hy-4.39)}`,12,hy,i),2,'hair',i===0);}}
 if(p.l){for(let i=0;i<4;i++)p.fit(rotateQuarter(`M17.8 ${n(hy-4.1)}L16.1 ${n(hy-5.8)}`,12,hy,i),2,'hair');}
 if(c==='marsh')p.fit('M3.5 22H20.5',8,'hair');else p.fit('M8.5 19H10M14 19H15.5',5,'hair');
 if(l===5&&!p.s)p.fit('M4.5 18H6.5M5.5 18V21',4,'hair');
}
// The supplied matrices govern the construction and power progression. Detail
// is added after the working silhouette and never replaces it at native size.
function roofWatch(p,c,x,w,e,t,z=4){
 if(c==='fungal'){cap(p,x,w+2,e,t,z);spots(p,x,n((e+t)/2),z-1);}
 else if(c==='dark'){p.shape(`M${n(x-w/2-.3)} ${e}L${x} ${t}L${n(x+w/2+.3)} ${e}Z`,z);p.fit(`M${n(x-w/2)} ${e}Q${n(x-w/2-1.4)} ${n(t-1)} ${n(x-w/2-1)} ${n(t-1.8)}M${n(x+w/2)} ${e}Q${n(x+w/2+1.4)} ${n(t-1)} ${n(x+w/2+1)} ${n(t-1.8)}`,z-1,'ink');}
 else{p.shape(`M${n(x-w/2-.7)} ${e}L${x} ${t}L${n(x+w/2+.7)} ${e}Z`,z);p.fit(`M${n(x-w/2+.4)} ${n(e-.8)}L${x} ${n(t+1.5)}L${n(x+w/2-.4)} ${n(e-.8)}`,z-1,'hair');}
}
function woodWatch(p,c,x,w,b,e,t,l,z=6,lite=false){
 const a=n(x-w/2),r=n(x+w/2),f=n(e+3);
 p.out(c==='sylvan'?`M${n(a-.5)} ${b}Q${n(a+1.8)} ${n(f+3)} ${n(a+.6)} ${f}M${n(r+.5)} ${b}Q${n(r-1.8)} ${n(f+3)} ${n(r-.6)} ${f}`:`M${n(a-.5)} ${b}L${n(a+.6)} ${f}M${n(r+.5)} ${b}L${n(r-.6)} ${f}`,z);
 p.out(c==='tropical'||c==='marsh'?`M${n(x-1)} ${b}V${f}M${n(x+1)} ${b}V${f}`:`M${n(a-.5)} ${b}L${n(r-.6)} ${f}M${n(r+.5)} ${b}L${n(a+.6)} ${f}`,z-1);
 p.shape(rect(a,e,w,3),z-2);
 if(l>=2||['sylvan','tropical','marsh','holy','dark','fungal'].includes(c))roofWatch(p,c,x,w,e,t,z-3);
 if(!lite){p.fit(`M${n(a+.8)} ${n(e+.8)}V${n(f-.5)}M${n(r-.8)} ${n(e+.8)}V${n(f-.5)}`,z-3,'hair');p.fit(`M${x} ${f}V${b}`,z-2,'hair');}
 if(c==='tropical'||c==='marsh')p.fit(`M${n(a+.2)} ${f}V${b}M${n(r-.2)} ${f}V${b}`,z-1,'fine');
 if(c==='tropical'||c==='marsh')p.fit(`M${a} ${n(e-.4)}L${n(a+.4)} ${n(e+.6)}M${n(r-.4)} ${n(e+.6)}L${r} ${n(e-.4)}`,z-4,'hair');
}
function rockBase(p,a,r,b=22,z=10){p.fit(`M${a} ${b}L${n(a+1)} ${n(b-3)}L${n(a+2.5)} ${n(b-2)}M${n(r-2.5)} ${n(b-2)}L${n(r-1)} ${n(b-3)}L${r} ${b}`,z,'fine');}
function reeds(p,a=2,r=22,b=22){p.fit(`M${a} ${b}L${n(a-.5)} ${n(b-4)}M${n(a+1)} ${b}V${n(b-6)}M${n(r-1)} ${b}V${n(b-6)}M${r} ${b}L${n(r+.4)} ${n(b-4)}`,10,'hair');}
function signalFire(p,x,y,z=2){
 p.shape(`M${n(x-2.1)} ${y}L${n(x-1.5)} ${n(y+1.8)}H${n(x+1.5)}L${n(x+2.1)} ${y}Z`,z);
 p.out(`M${x} ${y}Q${n(x-2.3)} ${n(y-2)} ${x} ${n(y-4.5)}Q${n(x+.1)} ${n(y-2)} ${n(x+1.4)} ${n(y-3)}Q${n(x+2.4)} ${n(y-1)} ${x} ${y}`,z-1);
 p.fit(`M${n(x-.8)} ${n(y+.2)}V${n(y+1.4)}M${n(x+.8)} ${n(y+.2)}V${n(y+1.4)}`,z-1,'hair');
}
function beacon(p,x,w,b,t,l,z=6){
 const e=n(t+5),a=n(x-w/2),r=n(x+w/2);
 if(l<=2){p.out(`M${a} ${b}L${x} ${n(e+1.8)}L${r} ${b}`,z);p.out(`M${n(a+.8)} ${n(b-2)}H${n(r-.8)}`,z-1);}
 else p.shape(`M${a} ${b}L${n(x-1.3)} ${n(e+1.8)}H${n(x+1.3)}L${r} ${b}Z`,z);
 signalFire(p,x,e,z-2);
 if(l>=3){for(const [dy,ww]of [[3,2.8],[6,3.8],[9,4.8]])p.fit(`M${n(x-ww/2)} ${n(e+dy)}H${n(x+ww/2)}`,z-1,'hair');p.fit(`M${n(x-.6)} ${n(e+3)}V${n(e+6)}M${n(x+.7)} ${n(e+6)}V${n(e+9)}`,z-1,'hair');}
 if(t>=4)p.fit(`M${n(x+.6)} ${n(t-.7)}Q${n(x+2)} ${n(t-1.5)} ${n(x+1.7)} ${n(t-2.2)}`,z+1,'hair');
}
function masonryWatch(p,c,x,w,b,e,t,l,z=6,lite=false){
 const a=n(x-w/2),r=n(x+w/2),u=n(a+.7),v=n(r-.7),lamp=c==='maritime',fire=c==='infernal';
 p.shape(`M${a} ${b}L${u} ${e}H${v}L${r} ${b}Z`,z);
 if(fire){p.shape(rect(n(x-1.3),n(e-2),2.6,2.3),z-2);p.fit(`M${n(x+.5)} ${n(e-2.5)}Q${n(x+3)} ${n(e-4)} ${n(x+2.5)} ${n(e-5.5)}`,z-3,'fine');}
 else{
  roofWatch(p,c,x,n(w-.4),e,t,z-2);
  if(lamp){p.fit(`M${n(x-1.5)} ${n(e+2)}V${n(e-.2)}H${n(x+1.5)}V${n(e+2)}Z`,z-3,'ink');p.fit(`M${x} ${n(e-.2)}V${n(e+2)}`,z-4,'hair');}
  else p.fit(`M${n(x-1.4)} ${n(e+2.2)}V${n(e+.7)}H${n(x+1.4)}V${n(e+2.2)}`,z-3,'hair');
 }
 if(!lite)door(p,x,b,2,3.8,true,z-2,true);
 p.fit(`M${x} ${n(e+4)}V${n(e+5.4)}M${x} ${n(b-6)}V${n(b-4.8)}`,z-1,'fine');
 if(c==='mountain')p.fit(`M${n(a+.4)} ${n(b-3)}H${n(a+1.7)}M${n(r-1.7)} ${n(b-7)}H${n(r-.4)}`,z-1,'hair');
 if(fire)p.fit(`M${n(a+.4)} ${n(b-2)}H${n(a+1.5)}M${n(r-1.5)} ${n(b-5)}H${n(r-.4)}`,z-1,'hair');
}
function observeTower(p,c,x,w,b,e,t,l,z=6,lite=false){
 if(c==='northern')return beacon(p,x,w,b,t,l,z);
 const wood=['heartland','sylvan','tropical','marsh','dark','fungal'].includes(c)||(c==='mountain'&&l<=2)||(l===1&&c!=='infernal');
 if(wood)woodWatch(p,c,x,w,b,e,t,l,z,lite);else masonryWatch(p,c,x,w,b,e,t,l,z,lite);
}
function observationRef(p,o){const c=o.culture,l=o.level;
 if(l===5){
  const large=p.s?6:6.5;observeTower(p,c,8,large,21,7,3.5,l,5);
  observeTower(p,c,18,4,21,12,8.5,l,7,true);
  if(['sylvan','tropical','marsh','fungal'].includes(c))p.out('M11.3 13Q13.6 16 16 14',8);else p.fit('M11.3 20H16',8,'fine');
  p.fit('M3 22H21',11,'hair');
  if(!p.s)flag(p,18,4.5,8.5,3);
  if(c==='fungal'&&p.l){p.out('M2 21L2.5 16.5M4 21L3.5 16.5',8);cap(p,3,4.5,16.5,13.5,6);}
 }else{
  const e=l===1?10:l===2?8.7:l===3?8:7.5,t=l===1?7.2:l===2?4.8:l===3?3.8:3.4;
  observeTower(p,c,12,l===1?6:6.7,21,e,t,l);
  if(l===4)flag(p,18.5,3.5,17,3);
 }
 // Construction scenery follows the matrix, subordinate to the tower itself.
 if(c==='mountain')rockBase(p,3,21);else if(c==='maritime'||c==='infernal')rockBase(p,3.5,20.5);
 else if(c==='marsh')reeds(p);
 else if(c==='sylvan'){tree(p,4,22,10,false,10);tree(p,20,22,10,false,10);}
 else if(c==='tropical'){tree(p,3.5,22,11,false,10);tree(p,20.5,22,11,false,10);}
 else if(c==='dark'){p.fit('M3 22L3.7 16L4.4 22M19.6 22L20.3 16L21 22',10,'fine');}
 else if(c==='holy')p.fit('M3 22V20H5V22M19 22V20H21V22',10,'hair');
 if(l<5)p.fit('M4 22Q7 21 9 22M15 22Q18 21 20 22',11,'hair');
}
function handQuern(p,c){
 if(c==='fungal'){p.out('M9 13V21H15V13',5);cap(p,12,15,13,7.5,3);p.fit('M10 14H14',2,'fine');spots(p,12,10,2);return;}
 if(c==='northern'||c==='desert'){
  p.out('M5.5 15.5V19Q12 22 18.5 19V15.5',5);p.mask('M5.5 15.5V19Q12 22 18.5 19V15.5Z',5.5);
  p.shape('M5.5 15.5Q12 15 17.5 11.8L18.5 14Q12 18 5.5 15.5Z',3);p.out('M17.5 11.8V9.5H19',2);
 }else{quern(p,12,14.7,6.4,3.5,4,true);p.fit('M15.5 11.7Q15.5 9.8 17.5 10.2',2,'fine');}
 p.fit('M6 18Q12 20 18 18',2,'hair');
}
function millRange(p,c,a,r,b,e,t,l){
 const m=n((a+r)/2),open=l===2,z=7,raised=c==='tropical'||c==='marsh';
 if(c==='maritime'&&l<5){
  p.out(`M${a} ${b}V${t}M${r} ${b}V${t}`,z);p.shape(`M${a} ${t}Q${m} ${n(t+3)} ${r} ${t}V${n(e+2)}Q${m} ${n(e+3)} ${a} ${n(e+2)}Z`,z-2);p.fit(`M${a} ${b}H${r}`,z-1,'ink');
 }else if(c==='fungal'){
  p.out(`M${n(a+1)} ${e}V${b}H${n(r-1)}V${e}`,z);p.mask(rect(n(a+1),e,r-a-2,b-e),z+.5);cap(p,m,r-a+2,e,t,z-1);
  if(!open)door(p,m,b,3,Math.min(5,b-e-1),true,z-2);spots(p,m,n(e-2.5),z-2);
 }else if(raised){
  p.out(`M${a} ${e}V${b}H${r}V${e}`,z);p.mask(rect(a,e,r-a,b-e),z+.5);
  p.shape(`M${n(a-1)} ${e}L${m} ${t}L${n(r+1)} ${e}Z`,z-1);
  p.out(`M${a} ${b}V22M${r} ${b}V22`,z-1);if(!open)door(p,m,b,2.7,4,false,z-2,true);
  p.fit(`M${n(a+1)} ${e}V${b}M${n(r-1)} ${e}V${b}`,z-2,'hair');p.fit(`M${n(a-1)} ${e}L${n(a-.3)} ${n(e+1)}M${n(r+.3)} ${n(e+1)}L${n(r+1)} ${e}`,z-2,'hair');
 }else if(open&&c==='heartland'){
  p.out(`M${a} ${b}V${e}L${m} ${t}L${r} ${e}V${b}`,z);p.fit(`M${n(a-.7)} ${n(e+.5)}L${m} ${n(t-1)}L${n(r+.7)} ${n(e+.5)}`,z-1,'fine');p.fit(`M${m} ${t}V${b}`,z-1,'fine');
  if(p.l){const i=p.opt.length;p.fit(circle(2.5,17.2,.6),8,'hair');p.fit('M2.5 18V21M1.8 22L2.5 20L3.2 22M1.6 19H3.4',7.5,'hair');const group=p.opt.splice(i);p.opt.push({group});}
 }else{
  building(p,c,a,r,b,e,t,{z,form:c==='sylvan'?'gable':c==='dark'?'gable':c==='infernal'?'hip':undefined,dw:2.8,dh:4.5,windows:false});
 }
 if(l>=3&&!raised){p.fit(`M${n(a+.4)} ${n(e+3.5)}H${n(r-.4)}`,z-2,'fine');window(p,n(a+2.3),n(e+1.9),1.1,1.5,z-2);window(p,n(r-2.3),n(e+1.9),1.1,1.5,z-2);}
 if(c==='sylvan'){p.fit(`M${n(a-1)} 22Q${n(a+1)} ${n(e+3)} ${n(a-1)} ${n(e-1)}M${n(r+1)} 22Q${n(r-1)} ${n(e+3)} ${n(r+1)} ${n(e-1)}`,z+1,'ink');leaf(p,n(a-1),n(e+1),-1.4,-2,z-2);leaf(p,n(r+1),n(e+1),1.4,-2,z-2);}
 if(c==='northern')p.fit(`M${n(m-2)} ${n(t-1.5)}L${n(m+2)} ${n(t+1.5)}M${n(m+2)} ${n(t-1.5)}L${n(m-2)} ${n(t+1.5)}`,z-2,'ink');
 if(c==='dark'){p.fit(`M${n(m-2)} ${n(t+1)}Q${n(m-4)} ${n(t-1)} ${n(m-3)} ${n(t-2)}M${n(m+2)} ${n(t+1)}Q${n(m+4)} ${n(t-1)} ${n(m+3)} ${n(t-2)}`,z-2,'ink');p.fit('M2 22L3 14L4 22M20 22L21 14L22 22',10,'fine');}
 if(c==='holy'){p.fit(`M${m} ${t}V${n(t-2)}`,z-2,'fine');p.fit(`M${n(m-.8)} ${n(t-1)}H${n(m+.8)}`,z-2.2,'fine');}
}
function annexTower(p,c,a,r,b=22,e=12,t=9,z=9,optional=false){
 const m=n((a+r)/2);
 if(c==='fungal'){
  const d=`M${n(a+.4)} ${e}V${b}H${n(r-.4)}V${e}`;
  if(optional){p.fit(d,z,'ink');fitShape(p,`M${n(a-.5)} ${e}Q${m} ${n(t-1.5)} ${n(r+.5)} ${e}Z`,z-1,'ink');}
  else{p.out(d,z);cap(p,m,r-a+1,e,t,z-1);}return;
 }
 if(c==='marsh'){p.fit(`M${m} ${b}V${t}H${n(m+1.5)}L${m} ${n(t+1.5)}`,z,'fine');return;}
 if(c==='sylvan'){p.fit(`M${m} ${b}Q${n(m+1)} ${e} ${m} ${t}`,z,'ink');leaf(p,m,n(e+2),-1.2,-2,z-1);leaf(p,m,e,1.2,-2,z-1);return;}
 const d=c==='infernal'?`M${a} ${b}V${t}H${r}V${b}Z`:`M${a} ${b}V${e}L${m} ${t}L${r} ${e}V${b}Z`;
 if(optional)fitShape(p,d,z,'ink');else p.shape(d,z);
 p.fit(`M${m} ${n(e+2)}V${n(e+3.4)}`,z-1,'fine');
}
function wheelMillRef(p,o){const c=o.culture,l=o.level,holy=c==='holy',raised=c==='tropical'||c==='marsh';
 const a=l===2?5:5.5,r=l===2?14.5:l===5?14.5:15,b=raised?19:22,e=l===2?12:l===3?10.5:9,t=l===2?7:l===3?5:3.7;
 millRange(p,c,a,r,b,e,t,l);
 if(!holy||l===5){p.out(`M${n(r-.5)} 18H18`,5);waterWheel(p,18,18,l===2?3:l===3?3.3:l===4?3.6:3.8,2);}
 if(l===5){annexTower(p,c,2,5,22,11,8,9);annexTower(p,c,19.5,22,17,9,6,9,true);}
 else if(holy){annexTower(p,c,2.5,5,22,l===2?11:9,l===2?8:6,9);annexTower(p,c,19,21.5,22,l===2?11:9,l===2?8:6,9);}
 else if(l===4){
  if(['mountain','tropical'].includes(c)){annexTower(p,c,2,4.5,22,13,10,9,true);annexTower(p,c,20,22,15,11,8,9,true);}
  else p.fit('M2.5 22V18H5.5M20.5 22V18H22',9,'fine');
 }
 if(c==='marsh')reeds(p,2,22);
 else if(c==='tropical'){tree(p,3,22,10,true,10);tree(p,21,22,10,true,10);}
 else if(c==='mountain')rockBase(p,2,22);
 if(c==='infernal'){p.fit('M2.5 22V10H4V22',10,'ink');p.fit('M3.2 9Q5 7.5 4.5 6',10,'hair');}
 if(c==='maritime')p.fit('M2 22V18M4 22V18M2 20H4M15 22H22',10,'fine');
 if(l===5&&c==='northern')p.fit('M3.5 7V4H5.5L3.5 5M21 7V4H22.5L21 5',8,'fine');
 p.fit('M2.5 22H21.5',11,'hair');
}
function millingRef(p,o){const c=o.culture,l=o.level;
 if(l===1){handQuern(p,c);return;}
 if(c==='desert'&&l>=3){windMill(p,o);p.fit(l===5?'M2 22V16H5M19 22L21 17L22 22':'M3 22V17H5V22',8,'fine');if(l===5)p.fit('M2 22L4 15L7 22M17 22L20 15L22 22',9,'hair');return;}
 if(c==='desert'){
  p.out('M5 22V7M15 22V7',8);p.shape('M5 8Q10 12 15 8V13Q10 16 5 13Z',7);p.fit('M3 22L5 9M15 9L21 22',9,'hair');waterWheel(p,18,18,3.5,2);p.fit('M8 22V18H12V22',5,'fine');return;
 }
 wheelMillRef(p,o);
}
module.exports={families,supports:o=>families.includes(o.family),draw:(o,H)=>{const p=options(pen(o,H),H);if(o.family==='D04')observationRef(p,o);else millingRef(p,o);return p.result();}};
