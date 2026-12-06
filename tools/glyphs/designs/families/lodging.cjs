'use strict';
// CG020: religious lodging, hospitality and stables.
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
function skin(p,c,a,r,b,e,t,opt={}){const m=n((a+r)/2),z=opt.z||7,open=opt.open;
 if(c==='fungal'){p.out(open?`M${n(a+1)} ${e}V${b}M${n(r-1)} ${e}V${b}`:`M${n(a+1)} ${e}V${b}H${n(r-1)}V${e}`,z);p.mask(rect(n(a+1),e,r-a-2,b-e),z+.5);cap(p,m,r-a+1,e,t,z-1);if(!p.s)p.fit(circle(n(m-2),n(e-2),.45)+circle(n(m+2),n(e-2.8),.55),z-2,'hair');return;}
 let d;
 if(c==='sylvan')d=`M${a} ${b}Q${n(a+1)} ${n(e+2)} ${a} ${e}Q${n(m-3)} ${n(t+2)} ${m} ${t}Q${n(m+3)} ${n(t+2)} ${r} ${e}Q${n(r-1)} ${n(e+2)} ${r} ${b}`;
 else if(c==='mountain')d=`M${a} ${b}L${n(a-.5)} ${n(e+2)}L${n(a+1.8)} ${t}H${n(r-2)}L${r} ${n(e+1)}V${b}`;
 else if(c==='desert')d=`M${a} ${b}V${e}Q${n(a+2)} ${t} ${m} ${t}Q${n(r-2)} ${t} ${r} ${e}V${b}`;
 else if(c==='dark')d=`M${a} ${b}V${e}Q${m} ${n(t-2)} ${r} ${e}V${b}`;
 else if(c==='infernal')d=`M${a} ${b}V${e}H${r}V${b}`;
 else if(c==='northern'||c==='marsh')d=`M${a} ${b}V${e}L${n(a+2.5)} ${t}H${n(r-2.5)}L${r} ${e}V${b}`;
 else d=`M${a} ${b}V${e}L${m} ${t}L${r} ${e}V${b}`;
 p.out(d+(open?'':'Z'),z);p.mask(d+'Z',z+.5);
 if(!p.s)p.fit(`M${a} ${e}H${r}`,z-1,'ink');
 if(c==='sylvan'){leaf(p,a,e,-1.4,-2,z-1);leaf(p,r,e,1.4,-2,z-1);}
 if(c==='northern'&&!p.s)p.fit(`M${n(m-1.5)} ${n(t-1)}L${n(m+1.5)} ${n(t+1)}M${n(m+1.5)} ${n(t-1)}L${n(m-1.5)} ${n(t+1)}`,z+1,'hair');
 if(c==='tropical'&&!p.s)p.fit(`M${n(a+1)} ${e}L${n(a+2)} ${n(e-2)}M${n(r-2)} ${n(e-2)}L${n(r-1)} ${e}`,z-1,'hair');
 if(c==='marsh'&&!p.s)p.fit(`M${n(a+1)} ${n(e+1)}V${n(b-1)}M${n(r-1)} ${n(e+1)}V${n(b-1)}`,z-1,'hair');
 if(['holy','maritime','infernal','desert','mountain'].includes(c))p.fit(`M${n(a+.8)} ${n(b-2)}H${n(a+2)}M${n(r-2)} ${n(b-2)}H${n(r-.8)}`,z,'hair');
}
function supports(p,a,r,b,z=6){p.out(`M${a} ${b}H${r}M${n(a+1)} ${b}V22M${n(r-1)} ${b}V22`,z);if(!p.s)p.fit(`M${n((a+r)/2)} ${b}V22`,z-1);}
function smallWindow(p,x,y,z=3){window(p,x,y,1.6,2,z);}
function wing(p,c,a,r,b,e,t,z=5){if(p.s){p.out(`M${a} ${b}V${e}H${r}V${b}`,z);p.mask(`M${a} ${b}V${e}H${r}V${b}Z`,z+.5);}else skin(p,c,a,r,b,e,t,{z});smallWindow(p,n((a+r)/2),n((e+b)/2),z-1);}
function cot(p,a=8,r=16,b=20,z=3){p.out(`M${a} ${n(b-4)}V${b}M${a} ${n(b-2)}H${r}V${b}`,z);p.fit(`M${a} ${n(b-3)}H${n(a+3)}`,z-1);}
function lodging(p,o){const c=o.culture,l=o.level,raised=['tropical','marsh','sylvan'].includes(c),b=raised?18:21;
 if(l===1){skin(p,c,5,19,b,13,8,{open:true});cot(p,8,16,b-1);if(raised)supports(p,5,19,b);return;}
 const a=l===2?6:l===3?4.5:l===4?3.5:6,r=24-a,e=l===2?12:l===3?12:l===4?11:12,t=l===2?7.5:l===3?6:l===4?5:8;
 skin(p,c,a,r,b,e,t);
 if(l===2){door(p,12,b,3.4,5,['mountain','desert','dark','holy','fungal'].includes(c),3);smallWindow(p,8.5,15.5);smallWindow(p,15.5,15.5);}
 else{const xs=l===5?(p.s?[9,15]:[9,12,15]):p.s?[8.5,15.5]:l===3?[8,16]:[8,12,16];for(const x of xs)door(p,x,b,p.s?3.4:l===5?2.4:2.7,5.7,true,3);if(!p.s){p.fit(`M${n(a+1)} ${n(b-6.7)}H${n(r-1)}`,4);if(!raised&&l<5)for(const x of xs)smallWindow(p,x,n(b-7.6),4);}}
 if(l===5){wing(p,c,3,7,b,12,6,2);wing(p,c,17,21,b,12,6,2);if(!p.s)p.fit('M4 21V19H20V21',1,'hair');}
 if(raised)supports(p,l===5?3:a,l===5?21:r,b);
 if(l>=4&&!p.s){if(c==='tropical')p.fit('M5 20H19M4 22H20',1,'ink');else if(c==='desert')p.fit('M12 9V7M12 7Q10 5 9 7M12 7Q14 5 15 7',2,'hair');else if(c==='maritime')p.fit('M3 22Q6 21 9 22M15 22Q18 21 21 22',8,'hair');}
}
function mug(p,c,l,z=3){let d;
 if(c==='desert')d='M6 10H15L14 17Q10.5 19 7 17Z';
 else if(c==='mountain')d='M6 8H15V18L13 20H8L6 18Z';
 else if(c==='fungal')d='M6 9Q10.5 7.5 15 9V17Q10.5 22 6 17Z';
 else d='M6 8H15V18Q10.5 21 6 18Z';
 p.shape(d,z);p.out(c==='desert'?'M15 11H18Q20 13 18 15H14.5':'M15 10H18Q21 13 18 16H15',z-1);
 if(!p.s){if(c==='desert')p.fit('M7 10Q10.5 11.5 14 10',z-1);else if(l<=2)p.fit('M6 8Q7 5 9 6Q11 3 13 6Q15 5 15 8',z-1,'hair');p.fit('M7 16H14',z-1,'hair',true);}
 if(['heartland','northern','maritime'].includes(c))p.fit('M8.5 10V16M12.5 10V16',z-1,'hair');
 else if(c==='sylvan')leaf(p,9,15,3,-3,z-1);
 else if(c==='holy'&&!p.s)p.fit('M9 13H12M10.5 11.5V14.5',z-1,'hair');
 else if(c==='dark')p.fit('M11 11Q8 13 11 15',z-1,'hair');
 else if(c==='tropical'||c==='marsh')p.fit('M7 11H14M7 16H14',z-1,'hair');
}
function hospitality(p,o){const c=o.culture,l=o.level;
 if(l<=2){const z=sub(p,l===1?0:-1,l===1?0:c==='desert'?3.9:c==='mountain'?2:2.475,l===1?1:.95);mug(z,c,l);if(l===2){p.out('M3 21H21',1);p.shape('M14 21Q17.5 15 21 21Z',0);if(!p.s)p.fit('M16 20L17 18M18.5 20L19 18.5',0,'hair');}return;}
 // The large hanging sign carries the emblem; lodging sits behind it.
 if(l===3){p.out('M4 22V5H17',7);p.out('M8 5V8M14 5V8',6);}
 else{skin(p,c,l===4?3.5:3,l===4?20.5:21,21,l===4?10:9,l===4?5:3.8,{open:true});if(l===5&&!p.s){wing(p,c,17,21,21,15,11,5);door(p,19,21,2.3,4,false,3);}}
 p.shape('M5.5 8H17V20H5.5Z',4);mug(sub(p,2.7,c==='desert'?6.5:5.3,.66),c,l,2);
 if(l>=4){p.out('M8 8V6.5M14.5 8V6.5',3);if(!p.s){smallWindow(p,19,13,3);p.fit('M3 22H21',6);}}
 if(l===5&&p.s)p.fit('M19.5 21V16',4);
}
const head='M0 15Q1 11 3 9Q1 8 2 5L4 2L3.5 0L6.5 1.5Q10 2 10.5 6L12 8L11.2 9.5H8L6.7 15Z';
function mount(p,c,x,y,k=1,z=2){const a=sub(p,x,y,k);a.shape(head,z);
 p.fit(transform('M7.3 4.2H8.1',x,y,k),z-1,'fine');
 if(!p.s){if(['mountain','maritime'].includes(c))p.fit(transform('M4 2L5 0',x,y,k),z-1,'hair');p.fit(transform('M2.5 5Q5 5 4.5 8',x,y,k),z-1,'hair');}
}
function tether(p,a=3,r=21,b=22,t=16,z=8){p.out(`M${a} ${b}V${t}M${r} ${b}V${t}M${a} ${n(t+1.5)}Q12 ${n(t+4)} ${r} ${n(t+1.5)}`,z);}
function stable(p,o){const c=o.culture,l=o.level,raised=c==='marsh',b=raised?19:21;
 if(l===1){tether(p);mount(p,c,6,5.5,.86);if(!p.s)p.fit('M17 21H21',2);return;}
 if(l===2){skin(p,c,4,20,b,11,6,{open:true});mount(p,c,7.5,9,.68);if(raised)supports(p,4,20,b);if(!p.s){p.fit('M5 20H19',3);p.fit('M5 20V18M19 18V20',3);}return;}
 if(l===3){skin(p,c,3.5,20.5,b,10.5,5);door(p,12,b,10,9,false,4);mount(p,c,8.2,9.5,.62);p.fit(`M7 ${n(b-2)}H17`,1,'ink');if(raised)supports(p,3.5,20.5,b);}
 else{skin(p,c,3.5,20.5,b,l===4?10:9,l===4?5:3.5);mount(p,c,l===4?6.5:5.5,10,.58);door(p,l===4?16:17,b,l===4?4:5,7,false,4);p.fit(`M5 ${n(b-1.5)}H12M12 14V${b}`,3,'ink');if(l===5&&!p.s)mount(p,c,14,10,.45,1);if(raised)supports(p,3.5,20.5,b);if(!p.s){p.fit('M3 22V18M21 22V18M3 20H21',1,'hair');smallWindow(p,12,9,3);}}
 if(l>=3&&!p.s){if(c==='northern')p.fit('M6 11H18',4);else if(c==='sylvan'){leaf(p,4.5,12,-1,-3,2);leaf(p,19.5,12,1,-3,2);}else if(c==='infernal'){const e=l===3?10.5:l===4?10:9;p.fit(`M4 ${e}V${n(e-3)}H5.5V${e}`,5,'hair');}}
}
module.exports={families,supports:o=>families.includes(o.family),draw:(o,H)=>{const p=options(pen(o,H),H);if(o.family==='H05')lodging(p,o);else if(o.family==='H06')hospitality(p,o);else stable(p,o);return p.result();}};
