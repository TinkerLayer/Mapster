'use strict';
// CG018 R1: supplied cultural housing, farm and livestock reference matrices.
const families=['H01','H02','F10'],n=v=>Math.round(v*100)/100;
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
function portal(p,x,b,w,h,arch=false,z=2){const a=n(x-w/2),r=n(x+w/2),t=n(b-h);p.out(arch?`M${a} ${b}V${n(t+1.4)}Q${x} ${n(t-1)} ${r} ${n(t+1.4)}V${b}`:`M${a} ${b}V${t}H${r}V${b}`,z);if(!p.anchor)p.anchor=[x,n(b-1.6)];}
function win(p,x,y,w=1.5,h=1.6,z=2){if(p.s){p.fit(`M${n(x-w/2)} ${y}H${n(x+w/2)}`,z);return;}const d=rect(n(x-w/2),n(y-h/2),w,h),i=p.opt.length;p.fit(d,z);p.opt[i]={group:[p.opt[i],{d,w:p.opt[i].w,depth:z+.5,accent:false,fill:null,stroke:false,hide:true}]};}
function mark(p){if(p.anchor)p.fit(`M${p.anchor[0]} ${p.anchor[1]}V${n(p.anchor[1]+.7)}`,1,'fine',true);}
function leaf(p,x,y,dx,dy,z=2){p.fit(`M${x} ${y}Q${x} ${n(y+dy)} ${n(x+dx)} ${n(y+dy)}Q${n(x+dx)} ${y} ${x} ${y}Z`,z,'hair');}
function cap(p,x,w,e,t,z=5){p.shape(`M${n(x-w/2)} ${e}Q${n(x-w*.36)} ${t} ${x} ${t}Q${n(x+w*.36)} ${t} ${n(x+w/2)} ${e}Z`,z);}
function cross(p,x,y,z=3){if(!p.s)p.out(`M${x} ${y}V${n(y+3)}M${n(x-1.5)} ${n(y+1.5)}H${n(x+1.5)}`,z);}
function chalet(p,c,a,w,b,e,t,opt={}){const r=n(a+w),f=n(a+w*(c==='northern'?.38:.46)),g=n(a+w*(c==='northern'?.19:.23)),ridge=n(r-w*.23),z=opt.z||6;
 const dark=c==='dark',curve=dark?`Q${n(g-.3)} ${n(t+2)} ${g} ${t}`:`L${g} ${t}`;
 if(c==='marsh')p.shape(`M${a} ${b}V${e}Q${n((a+r)/2)} ${n(t-3)} ${r} ${e}V${b}Z`,z);
 else if(c==='tropical')p.shape(`M${a} ${b}V${e}L${n((a+r)/2)} ${t}L${r} ${e}V${b}Z`,z);
 else{p.shape(`M${a} ${b}V${e}${curve}H${ridge}L${r} ${e}V${b}Z`,z);p.out(`M${g} ${t}L${f} ${e}V${b}`,z-1);}
 p.fit(`M${a} ${e}H${r}`,z-1,'ink');
 if(!opt.blank)portal(p,n(a+w*(['tropical','marsh'].includes(c)?.5:.23)),b,Math.min(w*.23,2.7),Math.min(4.7,b-e-1),['holy','dark','mountain'].includes(c),z-2);
 if(opt.wide){p.out(`M${n(a+w*.19)} ${b}V${n(b-5)}H${n(a+w*.8)}V${b}`,z-2);p.fit(`M${n(a+w*.49)} ${n(b-5)}V${b}`,z-2,'ink');}
 if(opt.windows){win(p,n(f+(r-f)*.48),n((e+b)/2));if(!p.s)win(p,g,n(e-1.2),1.2,1.4,z-2);}
 if(c==='heartland'){p.fit(`M${g} ${n(t+1)}V${n(e-.5)}`,z-2);if(!p.s)p.fit(`M${n(f+(r-f)*.45)} ${n(e+1)}V${n(b-1.3)}`,z-2,'hair');}
 if(c==='northern')p.fit(`M${n(a-.5)} ${n(e-.7)}L${g} ${n(t-.7)}L${n(f+.5)} ${n(e-.7)}`,z-2);
 if(c==='northern'&&p.o.method==='homes')p.out(`M${n(a+.8)} ${n(e-.5)}L${g} ${n(t+1.5)}L${n(f-.8)} ${n(e-.5)}`,z-2);
 if(c==='tropical'||c==='marsh')p.fit(`M${a} ${e}Q${n(a+1)} ${n(e+1.1)} ${n(a+2)} ${e}Q${n(a+3)} ${n(e+1.1)} ${n(a+4)} ${e}M${n(r-4)} ${e}Q${n(r-3)} ${n(e+1.1)} ${n(r-2)} ${e}Q${n(r-1)} ${n(e+1.1)} ${r} ${e}`,z-2,'hair');
 if(!p.s&&opt.storey)p.fit(`M${a} ${opt.storey}H${r}`,z-2,'ink');
 return {a,r,g,f,b,e,t};
}
function wing(p,a,r,b,e,t,c='heartland',z=8){if(c==='desert'||c==='infernal'){p.shape(`M${a} ${b}V${e}H${r}V${b}Z`,z);return;}
 if(c==='fungal'){p.out(`M${n(a+1)} ${e}V${b}H${n(r-1)}V${e}`,z);cap(p,n((a+r)/2),r-a,e,t,z-1);return;}
 const d=`M${a} ${b}V${e}L${n((a+r)/2)} ${t}L${r} ${e}V${b}`;p.out(d,z);p.mask(d+'Z',z+.5);if(!p.s)p.fit(`M${a} ${b}H${r}`,z-1);win(p,n((a+r)/2),n(e+2),1.3,1.6,z-1);
}
function deck(p,a,r,f=18,base=22,rails=false){p.out(`M${a} ${f}H${r}M${n(a+1)} ${f}V${base}M${n(r-1)} ${f}V${base}`,5);if(rails)p.fit(`M${a} ${f}V${n(f-2.5)}M${r} ${f}V${n(f-2.5)}M${a} ${n(f-1.5)}H${r}`,4);if(!p.s)p.fit(`M${n((a+r)/2)} ${f}V${base}`,5);}
function tower(p,x,b,w,t,point=false,z=8){const e=point?t+3:t;p.shape(`M${x} ${b}V${e}${point?`L${n(x+w/2)} ${t}L${n(x+w)} ${e}`:`H${n(x+w)}`}V${b}Z`,z);win(p,n(x+w/2),n(e+2.2),1.1,1.5,z-1);if(!p.s)p.fit(`M${x} ${e}H${n(x+w)}`,z-1);}
function chimney(p,x,y,h=4,z=4){p.out(`M${x} ${n(y+h)}V${y}H${n(x+1.7)}V${n(y+h+.6)}`,z);if(!p.s)p.fit(`M${n(x-.3)} ${n(y+.8)}H${n(x+2)}`,z-1);}
function treeHome(p,o){const l=o.level,way=!!o.method,b=way?17:21,a=l===1?7:l===2?6:5,r=24-a,t=l===1?10:l===2?8:l===3?6:4.5;
 p.shape(`M${n(a+1.7)} ${b}Q${n(a+3)} ${n(b-4)} ${n(a+1)} ${n(t+4)}Q12 ${n(t-2)} ${n(r-1)} ${n(t+4)}Q${n(r-3)} ${n(b-4)} ${n(r-1.7)} ${b}Z`,6);
 portal(p,12,b,l>=3?3.2:2.8,l>=3?6:4.5,true,3);
 p.out(`M${a} 22Q${n(a+1.5)} ${n(t+8)} ${n(a-.7)} ${n(t+2)}M${r} 22Q${n(r-1.5)} ${n(t+8)} ${n(r+.7)} ${n(t+2)}`,8);
 if(l>=3)p.out(`M${n(a+1)} ${n(t+4)}Q12 ${n(t-1)} ${n(r-1)} ${n(t+4)}`,4);
 if(l===4)p.out('M3.5 21V18Q5 15.8 6.5 18V21',3);
 if(l===5){p.out('M3.5 21V18Q5 15.8 6.5 18V21M17.5 21V18Q19 15.8 20.5 18V21',3);}
 if(way){p.out(`M${n(a+.5)} ${b}H${n(r-.5)}M${n(a+2)} 22Q12 18 ${n(r-2)} 22`,4);}
 leaf(p,a,n(t+5),-2,-2.5,3);leaf(p,r,n(t+5),2,-2.5,3);leaf(p,n(a-.5),n(t+1),-1.8,-2,3);leaf(p,n(r+.5),n(t+1),1.8,-2,3);
 if(l>=2){win(p,n(a+4),n(b-6),1.2,1.8);win(p,n(r-4),n(b-6),1.2,1.8);}if(l>=4)p.fit('M8.5 17Q12 12 15.5 17',2);
}
function rockHome(p,o){const l=o.level,t=[0,10,8,6,4.8,4][l],a=l<3?5:3.5,r=24-a;
 p.shape(`M${a} 21Q${n(a+.2)} 15 ${n(a+2)} ${n(t+4)}Q${n(a+2.3)} ${t} 10 ${t}Q15 ${n(t-1)} 17 ${n(t+4)}Q${n(r-1)} 14 ${r} 21Z`,7);
 portal(p,12,21,l>=3?3.8:3.2,l>=3?7.6:5.4,true,2);
 if(l>=3){p.out(`M${n(a+1)} 21V${n(t+8)}H${n(a+3)}M${n(r-3)} ${n(t+8)}H${n(r-1)}V21`,5);}
 if(l>=4)p.out(`M8 21V${n(t+3)}Q12 ${t} 16 ${n(t+3)}V21`,4);
 if(o.method==='homes')p.out('M3 21Q6 18 8 18M16 18Q18 18 21 21',1);
 p.fit(`M${n(a+2.5)} ${n(t+4)}L${n(a+1.8)} ${n(t+7)}M${n(r-3)} ${n(t+6)}L${n(r-2)} ${n(t+9)}`,3,'hair');
 if(l>=2){win(p,10,n(t+3),1.2,1.4,3);if(!p.s)win(p,17.5,16,1.2,1.6,3);}if(l===5)p.fit('M9 9H15M8 19H10M14 19H16',2);
}
function adobe(p,o,farm=false){const l=o.level,b=farm?17.5:21,base=farm?12:14,a=l===1?6:l===2?4.5:3.5,r=24-a,way=o.method==='homes',fire=o.culture==='infernal';
 const h=l===1?base:l===2?base-2:l===3?base-3:base-4,t=fire?h-5:h-6,tx=l===1?12:l<4?16:14,tw=l>=4?4:3.5;
 if(way&&!fire)p.shape(`M${a} ${b}V${n(h+1)}Q${a} ${h} ${n(a+1)} ${h}H${n(r-1)}Q${r} ${h} ${r} ${n(h+1)}V${b}Z`,6);else if(fire&&l>=3)p.shape(`M${a} ${b}V${h}L${n(a+3)} ${n(h-2.5)}H${n(r-3)}L${r} ${h}V${b}Z`,6);else p.shape(`M${a} ${b}V${h}H${r}V${b}Z`,6);
 if(fire){const top=Math.max(farm?4:3.5,t);p.shape(`M${tx} ${b}L${n(tx+.6)} ${top}H${n(tx+tw-.6)}L${n(tx+tw)} ${b}Z`,4);p.fit(`M${n(tx+.2)} ${n(top+1)}H${n(tx+tw-.2)}`,3,'ink');}
 else tower(p,tx,b,tw,Math.max(farm?4:3.5,t),false,4);
 portal(p,n(a+4),b,3,Math.min(5,b-h-1),true,2);
 if(l>=3)p.out(`M${n(a+1)} ${h}V${n(h-2)}H${n(a+6)}V${h}`,5);
 if(l===5){p.shape(`M${n(r-3)} ${b}V${n(h+2)}H${n(r+1)}V${b}Z`,3);}
 if(fire){if(p.l)p.fit(`M${n(tx+.6)} ${n(t+2)}H${n(tx+tw-.6)}M${n(tx+.6)} ${n(t+3.5)}H${n(tx+tw-.6)}`,5);if(way){p.out(`M${n(a+2)} ${n(b-5)}H${n(a+6)}L${n(a+6.7)} ${n(b-4)}`,1);p.out(`M${n(a+3)} ${n(b-4)}V${n(b-1)}M${n(a+4.5)} ${n(b-4)}V${n(b-1)}`,1);}}
 else if(way)p.out(`M${n(a+2)} ${n(b-5)}H${n(a+6)}L${n(a+6.7)} ${n(b-4)}`,1);
 win(p,n(r-2),n(h+2),1.2,1.6);if(l>=2)win(p,n(tx+tw/2),n(Math.max(farm?4:3.5,t)+2.2),1,1.3,7);
 if(!p.s)p.fit(`M${n(a+1)} ${n(b-1.5)}H${n(a+2.8)}M${n(r-3)} ${n(b-2)}H${n(r-1)}`,3,'hair');
}
function mushroom(p,o,farm=false){const l=o.level,way=!!o.method,b=farm?17:21,a=l===1?8:l===2?6.5:l===3?5:7,w=l<3?24-2*a:l===3?11:l===4?10:11,e=l===1?15:l===2?13:l===3?12:l===4?11:10,t=l===1?9:l===2?6.5:l===5?3.5:4.5;
 const ear=farm?e-3:e,top=farm?t-1:t;
 p.out(`M${a} ${ear}V${b}H${n(a+w)}V${ear}`,6);cap(p,n(a+w/2),w+(way?6:3),ear,top,4);portal(p,n(a+w/2),b,Math.min(3,w*.3),Math.min(5,b-ear-1),true,2);
 if(l>=3)wing(p,17,21,b,farm?14:16,farm?10:11,'fungal',8);
 if(l>=4)wing(p,3,7,b,farm?14:16,farm?10:11,'fungal',8);
 if(way)p.out(`M${n(a+2)} ${n(ear-.2)}V${n(ear-1.8)}M${n(a+w-2)} ${n(ear-.2)}V${n(ear-1.8)}`,3);
 p.fit(circle(n(a+w*.3),n((ear+top)/2),.6),3,'hair');p.fit(circle(n(a+w*.7),n((ear+top)/2+.8),.7),3,'hair');
}
function housing(p,o){const l=o.level,c=o.culture,way=o.method==='homes';
 if(c==='sylvan'){treeHome(p,o);return;}if(c==='mountain'){rockHome(p,o);return;}if(c==='desert'||c==='infernal'){adobe(p,o);return;}if(c==='fungal'){mushroom(p,o);return;}
 const raised=['tropical','marsh','maritime'].includes(c),b=raised?18:21;
 if(l===1)chalet(p,c,7,10,b,raised?12:14,raised?6.5:8,{windows:false});
 else if(l===2){chalet(p,c,5,14,b,raised?11:13,raised?4.5:6,{windows:true});if(c==='heartland')chimney(p,16,4.5,4);}
 else if(l===3){chalet(p,c,4.5,13,b,raised?10:11,4,{windows:true,storey:raised?14:16});wing(p,17.5,21,b,raised?13:15,raised?9:11,c);}
 else if(l===4){chalet(p,c,4,13,b,raised?9:10,3.8,{windows:true,storey:raised?13.5:15});wing(p,16.5,21,b,raised?11:13,raised?6:8,c);}
 else{chalet(p,c,7,10,b,raised?9:10,3.8,{windows:false,storey:raised?13.5:15});wing(p,3,7,b,raised?12:14,raised?7:9,c);if(!(['holy','dark','northern'].includes(c)||(p.s&&raised)))wing(p,17,21,b,raised?12:14,raised?7:9,c);}
 if(raised){deck(p,l===1?6:3,l===1?18:21,b,22,l>=2);if(way&&c==='tropical')p.out('M3 22L7 18M4.3 20.7L5.1 21.3M5.7 19.3L6.5 19.9',1);if(way&&c==='marsh')p.out('M21 18H22V22',4);}
 if(c==='northern'&&l>=4){p.fit('M7 17H10M16 17H19',3);if(l===5)tower(p,17.5,21,3.5,5,true,5);}
 if(c==='holy'){if(l<3)cross(p,l===1?9.3:8.2,l===1?5:3.2,3);else tower(p,l===3?17.5:18,21,3,3.5,true,5);if(l===5)p.fit('M5 10V7M4 8H6',2,'ink');}
 if(c==='dark'&&l>=2)tower(p,l===2?17:l===3?18:17.5,21,l<4?3:3.5,l===2?7:3.8,true,5);
 if(c==='heartland'&&way){p.out(l===4?'M4 16H17':'M7 16H17',1);p.fit(l===4?'M5 18H8M14 18H16':'M8 18H10M14 18H16',1,'bold');}
 if(c==='maritime')p.fit(l===5?'M3 18V15H7M17 16H21V18':'M3 18H5M19 18H21',3);
}
function crops(p,o){const c=o.culture,l=o.level;
 if(c==='mountain'){p.out('M3 19H21M5 22H19',3);if(!p.s)p.fit('M4 20.5H20',2,'ink');return;}
 else if(c==='tropical'){p.out('M3 19H21M4 22H20',3);if(!p.s)p.fit('M5 20.5Q8 19.8 11 20.5Q14 21.2 19 20.5',2);return;}
 else p.out('M4 19H20',3);
 if(c==='holy'){for(const x of (p.s?[7,17]:[6,12,18])){p.fit(`M${x} 22V20M${n(x-1.2)} 20Q${n(x-2.5)} 19.5 ${n(x-1.3)} 18.4Q${x} 17.1 ${n(x+1.3)} 18.4Q${n(x+2.5)} 19.5 ${n(x+1.2)} 20Z`,2,'fine');}return;}
 if(c==='fungal'){for(const x of (p.s?[7,17]:[6,12,18]))p.fit(`M${x} 22V20M${n(x-1.4)} 20Q${x} 17.2 ${n(x+1.4)} 20Z`,2);return;}
 const rows=p.s?[7,12,17]:[5,8.5,12,15.5,19];for(const x of rows)p.fit(`M${x} 20L${n(x-2)} 22`,2,'ink');
 if(!p.s&&['sylvan','dark','infernal'].includes(c))p.fit('M7 19.5H8M11 19.5H12M15 19.5H16',2,'hair');
}
function mill(p,x,y,k=1){p.shape(affine('M-2 10L-1 0H1L2 10Z',x,y,k),3);p.out(affine('M-3-1L3 5M3-1L-3 5',x,y,k),1);}
function farm(p,o){const c=o.culture,l=o.level,wet=['tropical','marsh','sylvan'].includes(c);
 if(c==='desert'||c==='infernal')adobe(p,o,true);
 else if(c==='fungal')mushroom(p,o,true);
 else{const main=l===1?{a:6,w:11,e:12,t:7}:l===2?{a:5,w:13,e:11,t:5.5}:l===3?{a:5,w:13,e:10,t:4.5}:l===4?{a:4,w:c==='heartland'?10:12,e:9.5,t:4}:{a:7,w:c==='heartland'?9:10,e:9,t:3.8};
 if(l>=3&&['heartland','mountain','holy'].includes(c)&&!p.s&&!(c==='heartland'&&l>=4))tower(p,18,17.5,3,3.5,true,8);
  chalet(p,c,main.a,main.w,wet?15.5:17.5,main.e,main.t,{windows:l>=2,storey:l>=3?13:0});
  if(l===2)p.fit('M3.5 17.5V14H5',3,'ink');
  if(l===3)p.out('M3 17.5V14H5',3);
  if(l===4&&c!=='heartland')wing(p,17,21,17.5,12,9,c);
  if(l===5){wing(p,3,7,17.5,12,9,c);if(c!=='heartland'&&!(p.s&&c==='sylvan'))wing(p,17,21,17.5,12,9,c);}
  if(wet)deck(p,4,20,15.5,18,false);
  if(c==='maritime')p.fit('M3 17.5V9L5 7M3 10L6 16M21 17.5V12',2);
  if(c==='sylvan'){p.out('M3 17Q5 12 3 7M21 17Q19 12 21 7',8);leaf(p,3,10,-1.2,-2);leaf(p,21,10,1.2,-2);}
 }
 const prev=p.opt.splice(0);crops(p,o);p.opt.push(...prev);
 if(c==='heartland'&&l>=4){if(p.l)mill(p,19,7,.8);else p.fit('M19 17V10M16 7L22 13M22 7L16 13',3);}
 if(c==='infernal'&&l===5&&p.l)mill(p,21,8,.5);
 if(c==='desert'&&!p.s)p.fit('M3 17V9M3 9Q.5 8 1 7M3 9Q4 6 6 7M21 17V9M21 9Q18.5 8 19 7M21 9Q22 6 23 7',2);
 if(c==='marsh')p.fit('M3 18V14M2.3 18L2 15M21 18V14',2,'hair');
}
// Animal silhouettes use a continuous closed body. Legs join the belly and
// head, tails and horns attach to that outline rather than floating nearby.
function animal(p,c,x=8,y=16,k=1,z=1){const P=sub(p,x,y,k),bird=c==='maritime',camel=c==='desert',llama=c==='infernal',deer=c==='sylvan'||c==='northern',bear=c==='dark';
 let d=bird?'M0 3Q1 1 3 2L4 1L6 2L4 3Q3 5 0 4Z':camel?'M0 5V3Q1 0 2 3Q3 0 4 3L5 2V0H6V5H5V7H4V5H2V7H1V5Z':llama?'M0 5V2H4V-1L5-2H6V3L5 4V7H4V5H1V7H0Z':bear?'M0 5V2Q2 0 4 2L5 1L6 2V4L5 5V7H4V5H1V7H0Z':['tropical','fungal'].includes(c)?'M0 5V2Q2 0 4 2H6V4H5V6H4V5H1V6H0Z':'M0 5V2Q2 1 4 2L5 1L6 2V4L5 4.5V7H4V5H1V7H0Z';
 // A compact leg contour in s preserves enough room for the shelter/pen.
 if(p.s&&!bird)d=camel?'M0 5V3Q2 0 4 3L5 0H6V5H5V7M5 5H1V7':llama?'M0 5V2H4V-1H5V5H4V7M4 5H1V7':'M0 5V2H4L5 1L6 2V4H5V7M5 5H1V7';
 P.shape(d,z);
 if(bird){P.line('M1 4V6M3 4V6',z);return;}
 if(deer){P.line(p.s?'M5 1L4-2':c==='northern'?'M5 1L4-1M4-1L3.5-2M4-1H3M5 1L6-1':'M5 1L4-1M4-1L3-1M5 1L6-1',z);}
 else if(c==='mountain'||c==='marsh'||c==='holy')P.fine('M4.5 2Q3.5-.5 5 0M5.5 1Q6.5-1 7 1',z);
 if(!p.s){P.detail(circle(5.3,2.5,.17),z);}
 if(c==='fungal'&&!p.s){P.shape('M.8 1.5Q2.5-2 4.2 1.5Z',.2);P.line('M2.5 1.5V2.8',.2);}
}
function penSides(p,y=20,z=2){p.out(`M3 22V${n(y-1)}M7 22V${n(y-1)}M3 ${y}H7${p.s&&p.o.method?'':`M17 22V${n(y-1)}M21 22V${n(y-1)}M17 ${y}H21`}`,z);if(!p.s)p.fit('M3 21H7M17 21H21',z);}
function shade(p,c,l){const a=l===1?6:5,r=24-a,e=l===1?11:9,t=l===1?9:5;
 if(l===1){p.out(`M${a} 20V${t}H${r}V20`,7);p.fit(`M${a} ${t}Q12 ${n(t+4)} ${r} ${t}`,6);}
 else if(['desert','sylvan'].includes(c)){p.out(`M${a} 20V${e}Q12 ${n(e-4)} ${r} ${e}V20`,7);p.fit(`M${a} ${e}Q12 ${n(e+2)} ${r} ${e}`,6);}
 else if(c==='fungal'){cap(p,12,16,11,5,5);p.out('M6 11V20M18 11V20',7);}
 else{p.out(`M${a} 20V${e}L12 ${t}L${r} ${e}V20`,7);p.fit(`M${a} ${e}H${r}`,6,'ink');if(c==='northern')p.fit(`M10 ${n(t-.7)}L14 ${n(t+1.5)}M14 ${n(t-.7)}L10 ${n(t+1.5)}`,5);if(['tropical','marsh'].includes(c))p.fit(`M${a} ${e}Q${n(a+1.5)} ${n(e+1)} ${n(a+3)} ${e}M${n(r-3)} ${e}Q${n(r-1.5)} ${n(e+1)} ${r} ${e}`,5,'hair');}
}
function barnBuilding(p,o){const l=o.level,c=o.culture,a=l===3?6:5,b=19,w=l===3?12:14,e=l===3?11:10,t=l===3?5:3.5;
 if(c==='fungal'){p.out(`M${a} ${e}V${b}H${n(a+w)}V${e}`,6);cap(p,12,w+3,e,t,4);}
 else if(c==='desert'||c==='infernal'){p.shape(`M${a} ${b}V${e}H${n(a+w)}V${b}Z`,6);if(l>=4)tower(p,16,19,4,l===4?6:3.5,false,7);}
 else if(c==='sylvan'){p.shape(`M${a} ${b}V${e}Q12 ${n(t-1)} ${n(a+w)} ${e}V${b}Z`,6);}
 else if(c==='dark')p.shape(`M${a} ${b}V${e}Q10 ${n(t+3)} 12 ${t}Q14 ${n(t+3)} ${n(a+w)} ${e}V${b}Z`,6);
 else{p.shape(`M${a} ${b}V${e}L12 ${t}L${n(a+w)} ${e}V${b}Z`,6);p.fit(`M${a} ${e}H${n(a+w)}`,5,'ink');}
 portal(p,12,b,l===3?6:7,6,['desert','mountain','holy','dark','fungal'].includes(c),2);
 p.fit('M12 13V19',2,'ink');
 if(l===4)p.out('M3 19V14H5',5);
 if(l===5){
  if(c==='sylvan'){p.out('M3 19Q6 13 3 6M21 19Q18 13 21 6',7);leaf(p,3,9,-1,-2);leaf(p,21,9,1,-2);}
  else if(c==='fungal'){wing(p,3,7,19,14,9,'fungal',7);if(!p.s)wing(p,17,21,19,14,9,'fungal',7);}
  else if(['tropical','marsh','northern','dark'].includes(c)){
   p.out('M3 19V14L5 12M19 12L21 14V19',7);
   if(c==='tropical')p.fit('M6 9H18M8 7H16',4,'ink');
   if(c==='dark')p.fit('M3 19V10L4 7L5 10V12M19 12V10L20 7L21 10V19',5);
  }
  else if(c==='desert')p.out('M3 19V12Q5 9 7 12V19M17 19V12Q19 9 21 12V19',7);
  else if(c==='infernal')p.out('M3 19V13H6M18 13H21V19',7);
  else if(p.s)p.out('M3 19V13H5M19 13H21V19',5);
  else{tower(p,3,19,3.5,5,true,8);tower(p,17.5,19,3.5,5,true,8);}
 }
 if(!p.s){win(p,12,n(e-1),2,1.7,3);p.fit(['desert','mountain','holy','dark','fungal'].includes(c)?'M9 15L12 19L15 15':'M9 13L12 19L15 13',2);if(l>=4)p.fit('M6 13V18M18 13V18',3,'hair');}
 if(['tropical','marsh'].includes(c))p.fit('M6 19V21M18 19V21',6,'ink');
 if(c==='northern')p.fit(`M${n(a-.7)} ${n(e-.7)}L12 ${n(t-.8)}L${n(a+w+.7)} ${n(e-.7)}`,4);
 if(c==='mountain'&&!p.s)p.fit('M6.8 15H8M16 15H17.2M6.8 17H8M16 17H17.2',3,'hair');
 if(['tropical','marsh'].includes(c))p.fit(`M${a} ${e}Q${n(a+1)} ${n(e+1)} ${n(a+2)} ${e}M${n(a+w-2)} ${e}Q${n(a+w-1)} ${n(e+1)} ${n(a+w)} ${e}`,4,'hair');
 if(c==='holy'&&l>=3&&!p.s)p.fit(`M12 ${t}V${n(t-2.2)}M10.5 ${n(t-1)}H13.5`,4,'ink');
 if(c==='dark'&&l>=3)p.fit('M10 5Q9 2 10 2M14 5Q15 2 14 2',4,'ink');
}
function barns(p,o,H){const c=o.culture,l=o.level;
 if(l<=2){shade(p,c,l);animal(p,c,p.s?8:8,14,1,1);penSides(p);}
 else{barnBuilding(p,o);penSides(p);if(!p.s){const temp=options(pen({...o,tier:p.l?'l':'s'},H),H);animal(temp,c,4.5,15.8,.85,1);p.group(temp.result().els);}}
 if(o.method==='stores'){p.out(l<=2?'M17 16L21 18V22H17':'M18 13L22 15V19H18',4);p.mask(l<=2?'M17 16L21 18V22H17Z':'M18 13L22 15V19H18Z',4.5);if(!p.s)p.fit(l<=2?'M18 19H20':'M19 17H21',3);}
}
module.exports={families,supports:o=>families.includes(o.family),draw:(o,H)=>{const p=options(pen(o,H),H);if(o.family==='H01')housing(p,o);else if(o.family==='H02')farm(p,o);else barns(p,o,H);mark(p);return p.result();}};
