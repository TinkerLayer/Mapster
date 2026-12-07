'use strict';
// CG022: cultural observation/signals and grain milling.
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
function pairedFoot(p,a,r,b=21,z=4){p.shape(`M${n(a-.8)} ${n(b+1)}V${n(b-.5)}H${n(r+.8)}V${n(b+1)}Z`,z);p.detail(`M${n(a+2)} ${n(b-.5)}V${n(b+1)}M${n(r-2)} ${n(b-.5)}V${n(b+1)}`,z-1);}
function woodLookout(p,c,a,r,b=21,f=13,t=8,l=1,z=6){
 const m=n((a+r)/2),top=n(f-3);
 p.out(`M${n(a+.6)} ${b}L${n(a+1.3)} ${f}M${n(r-.6)} ${b}L${n(r-1.3)} ${f}`,z);
 p.shape(`M${a} ${f}V${top}H${r}V${f}Z`,z-1);
 if(l===1)p.out(`M${n(a+.6)} ${b}L${n(r-1.3)} ${f}`,z-1);
 else{p.out(`M${n(a+.6)} ${b}L${n(r-1.3)} ${f}M${n(r-.6)} ${b}L${n(a+1.3)} ${f}`,z-1);pairedFoot(p,a,r,b,z-2);}
 if(l>=2){
  if(c==='fungal')cap(p,m,r-a+2,top,t,z-2);
  else if(c==='sylvan')p.out(`M${a} ${top}Q${m} ${n(t-2)} ${r} ${top}`,z-2);
  else if(c==='desert'||c==='infernal')p.out(`M${a} ${top}V${n(top-1.5)}H${r}V${top}`,z-2);
  else p.out(`M${n(a-.4)} ${top}L${m} ${t}L${n(r+.4)} ${top}`,z-2);
 }
 if(!p.s){p.fit(`M${n(a+1)} ${n(top+1.5)}H${n(r-1)}`,z-2,'hair');p.fit(`M${n(m-1)} ${b}L${n(m-.2)} ${f}`,z,'hair');}
 if(c==='sylvan'){p.fit(`M${a} ${n(top+1)}L${n(a-1.5)} ${n(top-1)}M${r} ${n(top+1)}L${n(r+1.5)} ${n(top-1)}`,z-2,'fine');}
 if(c==='mountain')p.fit(`M${n(a-2)} ${n(b+1)}L${n(a-.5)} ${n(b-2)}M${n(r+.5)} ${n(b-2)}L${n(r+2)} ${n(b+1)}`,z,'hair');
 if(c==='northern'&&l>=2)crest(p,c,m,t,z-2);
 if(l===2&&!p.s)p.fit(`M${n(r+.2)} ${n(f-1)}Q${n(r+2.3)} ${n(f-1)} ${n(r+2.8)} ${n(f-3)}L${n(r+3.2)} ${n(f-.5)}Q${n(r+1.5)} ${f} ${n(r+.2)} ${f}Z`,z-2,'hair');
}
function warning(p,c,m,e,z=2){
 if(c==='sylvan'){fitShape(p,circle(m,n(e+1.5),1.3),z);p.fit(`M${m} ${n(e+2.8)}V${n(e+4)}M${n(m-.6)} ${n(e+1)}L${n(m+.6)} ${n(e+2)}`,z-1,'hair');}
 else if(c==='holy'){fitShape(p,`M${n(m-1.3)} ${n(e+4)}V${n(e+2.5)}Q${m} ${e} ${n(m+1.3)} ${n(e+2.5)}V${n(e+4)}Z`,z);p.fit(`M${m} ${n(e+4)}V${n(e+5)}`,z-1,'fine');}
 else if(c==='dark'||c==='fungal'||c==='maritime'){
  fitShape(p,`M${n(m-1.4)} ${n(e+1.5)}H${n(m+1.4)}V${n(e+5)}H${n(m-1.4)}Z`,z);
  p.fit(`M${n(m-1.4)} ${n(e+1.5)}L${n(m+1.4)} ${n(e+5)}M${n(m+1.4)} ${n(e+1.5)}L${n(m-1.4)} ${n(e+5)}`,z-1,'hair');
 }else{
  fitShape(p,`M${m} ${n(e+5)}Q${n(m-2.5)} ${n(e+3)} ${m} ${n(e+.5)}Q${n(m+.4)} ${n(e+3)} ${n(m+1.5)} ${n(e+2)}Q${n(m+2.5)} ${n(e+4.5)} ${m} ${n(e+5)}Z`,z);
  p.fit(`M${n(m-2)} ${n(e+5.5)}H${n(m+2)}`,z-1,'fine');
 }
}
function stoneLookout(p,c,a,r,b=21,e=9,t=5,l=3,z=6,secondary=false){
 const m=n((a+r)/2),flat=c==='desert'||c==='infernal',terrace=!secondary&&l>=4&&!['sylvan','fungal','dark','holy','maritime'].includes(c),deck=n(e+2.5);
 if(c==='sylvan'){
  p.out(`M${a} ${b}Q${n(a+2)} ${n(e+5)} ${a} ${e}M${r} ${b}Q${n(r-2)} ${n(e+5)} ${r} ${e}`,z);
  p.shape(`M${n(a-.5)} ${n(e+3)}V${e}H${n(r+.5)}V${n(e+3)}Z`,z-1);p.out(`M${n(a-.5)} ${e}Q${m} ${n(t-2)} ${n(r+.5)} ${e}`,z-2);
  if(!secondary){pairedFoot(p,a,r,b,z-1);if(!p.s){leaf(p,a,n(e+2),-1.7,-2,z-2);leaf(p,r,n(e+2),1.7,-2,z-2);}}
 }else if(c==='fungal'){
  p.shape(`M${a} ${b}Q${n(a+1.3)} ${n(e+5)} ${n(a+.5)} ${e}H${n(r-.5)}Q${n(r-1.3)} ${n(e+5)} ${r} ${b}Z`,z);cap(p,m,r-a+2,e,t,z-1);
  if(!secondary)p.fit(`M${a} ${n(e+4)}H${r}`,z-2,'fine');
 }else{
  const tapered=c==='maritime'||c==='marsh';
  p.shape(terrace?`M${a} ${b}V${deck}H${r}V${b}Z`:tapered?`M${a} ${b}L${n(a+.8)} ${e}L${m} ${t}L${n(r-.8)} ${e}L${r} ${b}Z`:`M${a} ${b}V${e}${flat?`H${r}`:`L${m} ${t}L${r} ${e}`}V${b}Z`,z);
  if(!secondary)door(p,m,b,2.6,4,false,z-2);
  if(!secondary&&!p.s)p.fit(`M${n(a+.4)} ${n(b-2)}H${n(a+1.5)}M${n(r-1.5)} ${n(b-5)}H${n(r-.4)}`,z-1,'hair');
  p.fit(`M${a} ${n(terrace?deck+2:e+4)}H${r}`,z-1,'fine');
  if((flat||terrace)&&!secondary)p.fit(`M${a} ${terrace?deck:e}V${n((terrace?deck:e)-1.7)}H${n(a+1.8)}V${terrace?deck:e}M${n(r-1.8)} ${terrace?deck:e}V${n((terrace?deck:e)-1.7)}H${r}V${terrace?deck:e}`,z-2,'fine');
  if(c==='northern'&&!terrace)crest(p,c,m,t,z-1);
 }
 if(!secondary){
  if(l>=4)warning(p,c,m,terrace?n(deck-5.5):e,z-3);else if(c==='holy'||c==='dark'||c==='maritime')warning(p,c,m,e,z-3);else window(p,m,n(e+2),2,1.8,z-2);
  if(c==='mountain')p.out(`M${n(a-2)} ${n(b+1)}L${a} ${n(b-2)}H${r}L${n(r+2)} ${n(b+1)}`,z+1);
  if(c==='marsh'||c==='tropical')pairedFoot(p,a,r,b,z-1);
  if(l===4)flag(p,n(r+.8),3,n(e+2),z-2);
 }else window(p,m,n(e+2),1.3,1.8,z-2);
 if(c==='infernal'&&!p.s&&t>=6)p.fit(`M${m} ${n(t-1)}Q${n(m+2)} ${n(t-3)} ${n(m+1)} ${n(t-4)}`,z+1,'hair');
}
function observation(p,o){const c=o.culture,l=o.level;
 if(l<=2){woodLookout(p,c,l===1?8:7.5,l===1?16:16.5,21,l===1?13:12,l===1?9:5.5,l);return;}
 if(l===3)stoneLookout(p,c,8.5,15.5,c==='mountain'?19.5:21,8.5,4.8,l);
 else if(l===4)stoneLookout(p,c,8,16,c==='mountain'?19.5:21,7,3.8,l);
 else{
  stoneLookout(p,c,11,18.5,c==='mountain'?19.5:21,7,3.8,l,5);
  stoneLookout(p,c,4,8,21,12,8.5,l,8,true);
  p.out('M3.5 22H20.5',9);
 }
}
function quern(p,x,y,rx=4,h=2,z=3,crank=true){
 const a=n(x-rx),r=n(x+rx),b=n(y+h);
 const face=`M${a} ${y}V${b}Q${x} ${n(b+2)} ${r} ${b}V${y}`;p.out(face,z+1);p.mask(face+'Z',z+1.5);
 p.shape(ellipse(x,y,rx,n(rx*.34)),z);
 if(crank)p.out(`M${n(x+rx*.55)} ${y}V${n(y-3)}H${n(x+rx*.55+2)}`,z-1);
 if(!p.s){p.fit(ellipse(x,y,n(rx*.18),n(rx*.08)),z-1,'hair');p.fit(`M${n(a+1)} ${n(y+.7)}V${n(b+.2)}M${n(r-1)} ${n(y+.7)}V${n(b+.2)}`,z,'hair');}
}
function saddle(p){p.shape('M5 20L6 14Q12 17 18 14L19 20Z',5);p.shape('M8 12L16 10L17 12L9 14Z',3);p.fit('M6 20V22M18 20V22',4,'fine');}
function cover(p,c,a,r,b,e,t,z=8){
 const m=n((a+r)/2);
 if(c==='fungal'){p.out(`M${n(a+1)} ${b}V${e}M${n(r-1)} ${b}V${e}`,z);cap(p,m,r-a+2,e,t,z-1);spots(p,m,n(e-2),z-2);}
 else if(c==='dark'||c==='sylvan')p.out(`M${a} ${b}V${e}Q${m} ${n(2*t-e)} ${r} ${e}V${b}`,z);
 else if(c==='infernal'||c==='desert')p.out(`M${a} ${b}V${e}H${r}V${b}`,z);
 else p.out(`M${a} ${b}V${e}L${m} ${t}L${r} ${e}V${b}`,z);
 if(c==='sylvan'&&!p.s){leaf(p,a,n(e+1),-1.5,-2,z-1);leaf(p,r,n(e+1),1.5,-2,z-1);}
 if(c==='northern')crest(p,c,m,t,z-1);
 if(!p.s&&['tropical','marsh'].includes(c))p.fit(`M${a} ${e}Q${n(a+1)} ${n(e+1)} ${n(a+2)} ${e}M${n(r-2)} ${e}Q${n(r-1)} ${n(e+1)} ${r} ${e}`,z-1,'hair');
}
const workhorse='M1 11Q0 6 4 6H9L12 1L13 3Q15 3 16 6H13L11 11Z';
function gin(p,o){
 cover(p,o.culture,3.5,20.5,21,10,5.5,8);quern(p,7.5,17,3.2,2,3,false);
 const q=sub(p,13,13,.45);q.shape(workhorse,3);q.out('M2 11V15M10 11V15',3);q.out('M1 7Q-1 8 0 12',4);
 p.out('M7.5 17V13.5L16 16',2);p.fit('M5 21Q12 23 20 21',7,'hair');
}
function hopper(p,x,t=12,b=16,z=2){p.shape(`M${n(x-2)} ${t}H${n(x+2)}L${n(x+.7)} ${b}H${n(x-.7)}Z`,z);p.out(`M${x} ${b}V${n(b+1.5)}`,z-1);}
function millHouse(p,c,a,r,b,e,t,l,z=7){
 building(p,c,a,r,b,e,t,{z,form:c==='infernal'?'flat':c==='mountain'?'hip':undefined,dw:2.7,dh:4,windows:false});
 if(l>=4){p.out(`M${a} ${n(e+4)}H${r}`,z-1);window(p,n(a+2.5),n(e+2),2,1.8,z-2);}
 if(c==='mountain'&&!p.s)p.fit(`M${n(a-1.5)} ${b}L${a} ${n(b-3)}M${r} ${n(b-3)}L${n(r+1.5)} ${b}`,z+1,'hair');
}
function waterWheel(p,x,y,r,z=2){p.shape(circle(x,y,r),z);p.out(`M${n(x-r)} ${y}H${n(x+r)}M${x} ${n(y-r)}V${n(y+r)}`,z-1);
 if(!p.s){p.fit(`M${n(x-r*.7)} ${n(y-r*.7)}L${n(x+r*.7)} ${n(y+r*.7)}M${n(x+r*.7)} ${n(y-r*.7)}L${n(x-r*.7)} ${n(y+r*.7)}`,z-1,'fine');p.fit(circle(x,y,n(r*.28)),z-2,'fine');}
 if(p.l)p.fit(`M${n(x-r)} ${n(y-1)}V${n(y+1)}M${n(x+r)} ${n(y-1)}V${n(y+1)}M${n(x-1)} ${n(y-r)}H${n(x+1)}M${n(x-1)} ${n(y+r)}H${n(x+1)}`,z-2,'hair');
}
function waterMill(p,o){const c=o.culture,l=o.level;
 const a=l===3?4.5:4,r=l===3?14:l===4?14.5:15,b=21,e=l===3?13:l===4?10:8,t=l===3?7:l===4?4.5:3.5;
 millHouse(p,c,a,r,b,e,t,l,7);
 if(l===5){p.shape('M3.5 21V16L7 13V21Z',5);p.fit('M4.5 18H6',4,'hair');}
 p.out(`M${n(r-1)} 16.5H18`,4);waterWheel(p,17.5,17,3.5,2);
 p.fit('M3.5 22Q7 21 10 22M15 22Q18 21 21 22',8,'hair');
 if(c==='maritime')p.fit('M3.5 19H7M3.5 19V22',8,'fine');
 if(l>=4&&!p.s){p.fit('M11 14H13V16H11Z',4,'fine');p.fit('M11 16V18',4,'fine');}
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
function quernHouse(p,o){const c=o.culture,l=o.level;
 if(l===3){cover(p,c,4.5,19.5,21,11,5.5);quern(p,12,18,4,1.8,3,false);hopper(p,12,12,15,2);p.out('M7 18H9M15 18H17',2);}
 else{
  cover(p,c,l===4?4:3.5,l===4?20:20.5,21,l===4?10.5:9.5,l===4?5:3.5);
  if(p.s){quern(p,12,18,l===4?4.2:4.8,1.7,3,false);hopper(p,12,l===4?11:12,15,2);p.out('M12 16.5V18',2);}
  else{quern(p,8,18,2.6,1.7,3,false);quern(p,16,18,2.6,1.7,3,false);hopper(p,12,l===4?11:12,15,2);p.out('M8 18V16H16V18',2);}
  if(l===5)p.out('M3.5 11H20.5M3.5 21H20.5',6);
  if(c==='dark'&&!p.s)fitShape(p,'M5 12H6.5V15H5Z',2,'fine');
 }
 if(c==='fungal')spots(p,12,7,2);
 if(c==='infernal')p.fit('M4 18H5.5M18.5 18H20M4 15H5.5M18.5 15H20',6,'hair');
}
function milling(p,o){const c=o.culture,l=o.level;
 if(l===1){if(c==='desert'||c==='tropical')saddle(p);else quern(p,12,15,5.5,3,4,true);return;}
 if(l===2){gin(p,o);return;}
 if(c==='desert'||c==='marsh')windMill(p,o);
 else if(['sylvan','dark','infernal','fungal'].includes(c))quernHouse(p,o);
 else waterMill(p,o);
}
module.exports={families,supports:o=>families.includes(o.family),draw:(o,H)=>{const p=options(pen(o,H),H);if(o.family==='D04')observation(p,o);else milling(p,o);return p.result();}};
