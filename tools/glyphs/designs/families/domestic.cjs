'use strict';
// CG018: culture-specific domestic and agricultural architecture.
const families=['H01','H02','F10'],n=v=>Math.round(v*100)/100;
const circle=(x,y,r)=>`M${n(x-r)} ${y}A${r} ${r} 0 1 1 ${n(x+r)} ${y}A${r} ${r} 0 1 1 ${n(x-r)} ${y}Z`;
function transform(d,x,y,k=1){const t=d.match(/[MLHVQAZ]|-?\d*\.?\d+/g)||[];let i=0,r='';while(i<t.length){const c=t[i++];r+=c;if(c==='M'||c==='L')r+=n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k);else if(c==='H')r+=n(x+(+t[i++])*k);else if(c==='V')r+=n(y+(+t[i++])*k);else if(c==='Q')r+=n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k)+' '+n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k);else if(c==='A')r+=n(+t[i++]*k)+' '+n(+t[i++]*k)+' '+t[i++]+' '+t[i++]+' '+t[i++]+' '+n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k);}return r;}
const cost=d=>(d.match(/[LHVQAZ]/g)||[]).length;
function rough(d,o,H){if(o.adv!=='primitive'||d.includes('A'))return d;const p=H.pen((x,y)=>{let h=2166136261;for(const c of [o.family,o.culture,o.level,x,y].join('|')){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return [((h&65535)/65535-.5)*.06,((h>>>16)/65535-.5)*.06];}),t=d.match(/[MLHVQZ]|-?\d*\.?\d+/g)||[];let i=0;while(i<t.length){const c=t[i++];if(c==='M'||c==='L')p[c](+t[i++],+t[i++]);else if(c==='H'||c==='V')p[c](+t[i++]);else if(c==='Q')p.Q(+t[i++],+t[i++],+t[i++],+t[i++]);else if(c==='Z')p.Z();}return p.d;}
function pen(o,H){const els=[],queue=[],s=o.tier==='s',l=o.tier==='l',limit={s:24,m:36,l:56}[o.tier],add=(d,w,z,opt={})=>{if(d)els.push({d,w:H.W[w],depth:z,accent:false,fill:null,stroke:true,...opt});};const p={els,s,l,o,out:(d,z=0)=>add(rough(d,o,H),'ink',z),line:(d,z=0)=>add(d,'ink',z),fine:(d,z=0)=>add(d,'fine',z),key:(d,z=0)=>add(d,'fine',z,{accent:true}),mask:(d,z=0)=>add(d,'ink',z,{hide:true,stroke:false}),solid:(d,z=0)=>add(d,'ink',z,{fill:'ink',stroke:false}),detail:(d,z=0)=>{if(l&&o.adv!=='primitive')queue.push({d,w:H.W.hair,depth:z,accent:false,fill:null,stroke:true});},result:()=>{let used=els.filter(e=>!e.hide).reduce((a,e)=>a+cost(e.d),0);for(const e of queue)if(used+cost(e.d)<=limit){els.push(e);used+=cost(e.d);}return {els,tier:o.tier,accent:H.DRESS[o.culture].accent};}};p.shape=(d,z=0)=>{p.out(d,z);const closed=(d.match(/M[^M]*Z/g)||[]).join('');if(closed)p.mask(closed,z+.5);};return p;}
function affine(d,x,y,kx=1,ky=kx){const t=d.match(/[MLHVQAZ]|-?\d*\.?\d+/g)||[];let i=0,r='';while(i<t.length){const c=t[i++];r+=c;if(c==='M'||c==='L')r+=n(x+(+t[i++])*kx)+' '+n(y+(+t[i++])*ky);else if(c==='H')r+=n(x+(+t[i++])*kx);else if(c==='V')r+=n(y+(+t[i++])*ky);else if(c==='Q')r+=n(x+(+t[i++])*kx)+' '+n(y+(+t[i++])*ky)+' '+n(x+(+t[i++])*kx)+' '+n(y+(+t[i++])*ky);else if(c==='A')r+=n(+t[i++]*kx)+' '+n(+t[i++]*ky)+' '+t[i++]+' '+t[i++]+' '+t[i++]+' '+n(x+(+t[i++])*kx)+' '+n(y+(+t[i++])*ky);}return r;}
function sub(p,x=0,y=0,kx=1,ky=kx){const a={...p};for(const f of ['out','line','fine','key','mask','shape','solid','detail'])a[f]=(d,z=0)=>p[f](affine(d,x,y,kx,ky),z);return a;}
function rect(x,y,w,h){return `M${x} ${y}H${n(x+w)}V${n(y+h)}H${x}Z`;}
function door(p,x,b,w=3.2,h=6,arched=false,z=2){const a=n(x-w/2),r=n(x+w/2),t=n(b-h);p.out(arched?`M${a} ${b}V${n(t+w/2)}Q${a} ${t} ${x} ${t}Q${r} ${t} ${r} ${n(t+w/2)}V${b}`:`M${a} ${b}V${t}H${r}V${b}`,z);}
function window(p,x,y,w=2.2,h=2,z=2){if(p.s)p.fine(`M${n(x-w/2)} ${y}H${n(x+w/2)}`,z);else{p.fine(rect(n(x-w/2),n(y-h/2),w,h),z);p.detail(`M${x} ${n(y-h/2)}V${n(y+h/2)}`,z);}}
function leaf(p,x,y,dx,dy,z=2){p.detail(`M${x} ${y}Q${n(x+dx*.15)} ${n(y+dy)} ${n(x+dx)} ${n(y+dy)}Q${n(x+dx)} ${n(y+dy*.15)} ${x} ${y}Z`,z);}
function courses(p,a,b,y,z=4){p.detail(`M${a} ${y}H${b}M${n(a+1)} ${n(y-2.5)}H${n(b-1)}M${n(a+2)} ${y}V${n(y+2)}M${n(b-2)} ${n(y-2.5)}V${y}`,z);}
function cap(p,x,w,e,t,z=5){p.shape(`M${n(x-w/2)} ${e}Q${n(x-w*.38)} ${t} ${x} ${t}Q${n(x+w*.38)} ${t} ${n(x+w/2)} ${e}Z`,z);p.detail(circle(n(x-w*.22),n((e+t)/2),.45),z-1);p.detail(circle(n(x+w*.2),n((e+t)/2),.45),z-1);}
function roof(p,c,a,b,e,t,z=5,turf=false){const m=n((a+b)/2);
 if(c==='sylvan'){p.out(`M${a} ${e}Q${m} ${n(t-2)} ${b} ${e}`,z);leaf(p,n(a+1),n(e-1),-1.4,-2.3,z-1);leaf(p,n(b-1),n(e-1),1.4,-2.3,z-1);}
 else if(c==='fungal')cap(p,m,b-a,e,t,z);
 else if(c==='desert'||c==='infernal')p.out(`M${a} ${e}H${b}`,z);
 else if(c==='dark')p.out(`M${a} ${e}Q${m} ${n(t-1)} ${b} ${e}`,z);
 else if(c==='northern'||c==='mountain'){p.shape(`M${a} ${e}L${n(a+2)} ${t}H${n(b-2)}L${b} ${e}Z`,z);if(turf)p.line(`M${n(a+.7)} ${n(e-1.7)}L${n(a+2.5)} ${n(t+1.3)}H${n(b-2.5)}L${n(b-.7)} ${n(e-1.7)}`,z-1);}
 else{p.out(`M${a} ${e}L${m} ${t}L${b} ${e}`,z);if(c==='tropical'||c==='marsh')p.detail(`M${n(a+1)} ${e}L${n(a+2)} ${n(e+1)}L${n(a+3)} ${e}M${n(b-3)} ${e}L${n(b-2)} ${n(e+1)}L${n(b-1)} ${e}`,z-1);else p.detail(`M${n(a+1)} ${n(e+.5)}L${m} ${n(t+1.2)}L${n(b-1)} ${n(e+.5)}`,z-1);}
}
function house(p,o,a,w,b,e,t,opt={}){const c=o.culture,r=n(a+w),m=n(a+w/2),z=opt.z||6,arched=['sylvan','mountain','holy','dark','fungal'].includes(c),round=c==='desert'&&o.method==='homes';
 if(c==='sylvan'){p.shape(`M${a} ${b}Q${n(a+1)} ${n((e+b)/2)} ${a} ${e}Q${m} ${n(t-2)} ${r} ${e}Q${n(r-1)} ${n((e+b)/2)} ${r} ${b}Z`,z);leaf(p,a,n(e+1),-1.4,-2.3,z-1);leaf(p,r,n(e+1),1.4,-2.3,z-1);}
 else if(c==='fungal'){p.out(`M${a} ${e}V${b}H${r}V${e}`,z);p.mask(rect(a,e,w,b-e),z+.5);cap(p,m,w+(o.method==='homes'&&!opt.blank?5:2.5),e,t,z-1);}
 else if(round)p.shape(`M${a} ${b}V${n(e+1.3)}Q${a} ${e} ${n(a+1.3)} ${e}H${n(r-1.3)}Q${r} ${e} ${r} ${n(e+1.3)}V${b}Z`,z);
 else if(c==='desert'||c==='infernal'||c==='dark'){p.shape(rect(a,e,w,b-e),z);if(c==='dark'&&!opt.flat)roof(p,c,a,r,e,t,z-1);}
 else{if(p.s&&opt.blank&&o.family==='H02'&&o.level===5){p.out(a<8?`M${a} ${b}V${e}L${m} ${t}L${r} ${e}`:`M${a} ${e}L${m} ${t}L${r} ${e}V${b}`,z);p.mask(rect(a,e,w,b-e),z+.5);}
  else if(c==='northern'||c==='mountain'){p.shape(`M${a} ${b}V${e}L${n(a+2)} ${t}H${n(r-2)}L${r} ${e}V${b}Z`,z);if(o.method==='homes'&&c==='northern')p.line(`M${n(a+.7)} ${n(e-1.4)}L${n(a+2.5)} ${n(t+1.2)}H${n(r-2.5)}L${n(r-.7)} ${n(e-1.4)}`,z-1);}
  else p.shape(`M${a} ${b}V${e}L${m} ${t}L${r} ${e}V${b}Z`,z);if(!(p.s&&((c==='northern'&&o.method)||(opt.blank&&o.family==='H02'&&o.level===5))))p.line(`M${a} ${e}H${r}`,z-1);}
 if(!opt.blank){door(p,m,b,opt.wide?Math.min(w-2,7):Math.min(w*.33,3.3),Math.min(opt.dh||6,b-e-1),arched,2);if(!p.anchor.value)p.anchor.value=[m,n(b-2.4)];}
 if(opt.upper){p.line(`M${a} ${opt.upper}H${r}`,3);if(!p.s)window(p,m,n((e+opt.upper)/2),Math.min(w*.28,2.5),2);}
 if(opt.windows){if(p.s)window(p,n(a+w*.23),n(e+(b-e)*.45),1.4);else{window(p,n(a+w*.2),n(e+(b-e)*.43),1.7,2);if(w>=11)window(p,n(a+w*.8),n(e+(b-e)*.43),1.7,2);}}
 if(c==='heartland'&&!p.s)p.detail(`M${n(a+1)} ${n(e+1)}L${n(a+w*.25)} ${n(b-1)}M${n(r-1)} ${n(e+1)}L${n(r-w*.25)} ${n(b-1)}`,z-1);
 if(['mountain','holy','maritime','dark','infernal'].includes(c))courses(p,n(a+.6),n(a+w*.22),n(b-2),z-1);
 if(c==='fungal'&&o.method==='homes'&&!opt.blank)p.fine(`M${n(m-w*.22)} ${n(e-.7)}V${n(e-2)}M${n(m+w*.22)} ${n(e-.7)}V${n(e-2)}`,2);
 return {a,r,m,b,e,t};
}
function lean(p,c,a,b,top,base=21,z=8){p.shape(`M${a} ${base}V${top}L${b} ${n(top+2.5)}V${base}Z`,z);if(!p.s)p.detail(`M${n(a+1)} ${n(base-2)}H${n(b-1)}`,z-1);}
function support(p,a,b,f,base=22,z=7){p.line(`M${a} ${f}H${b}M${n(a+1)} ${f}V${base}M${n(b-1)} ${f}V${base}`,z);p.detail(`M${n(a+1)} ${n(f+.7)}L${n(b-1)} ${base}`,z-1);}
function chimney(p,x,y,h=3,z=4){if(!p.s)p.out(`M${x} ${n(y+h)}V${y}H${n(x+1.8)}V${n(y+h+1)}`,z);}
function key(p,o,d,z=2){if(!(p.s&&o.method==='stores')&&!(p.s&&o.culture==='fungal'&&o.method)&&!(p.s&&o.family==='F10'&&o.level===5)){const a=p.anchor.value;p.key(a?`M${a[0]} ${a[1]}V${n(a[1]+.8)}`:d,z);}}
function ordinaryHomes(p,o){const l=o.level,c=o.culture;
 if(l<=2){house(p,o,l===1?6:5,l===1?12:14,21,l===1?14:12,l===1?8:6,{windows:l===2});if(l===2)chimney(p,16,5,5);key(p,o,l===1?'M10.8 20H13.2':'M10.8 20H13.2');}
 else if(l<=4){house(p,o,l===3?4:3.5,l===3?11:13,21,l===3?10:8,l===3?4.5:3.2,{upper:l===3?15:14,windows:false});house(p,o,l===3?15:16.5,l===3?6:4.5,21,14,l===3?10:11,{blank:p.s,z:8});key(p,o,'M7 19H9');}
 else{house(p,o,3,8,21,9,4,{upper:15});house(p,o,13,8,21,9,4,{upper:15});key(p,o,'M6 19H8');p.detail('M11 19H13M11 21H13',7);}
 if(c==='maritime'&&l>=3){p.detail('M4 21H10M14 21H20M5 19H8M16 19H19',7);}if(c==='heartland'&&o.method==='homes'){p.bold(l===4?'M3.5 16H16.5':'M3 16H11M13 16H21',1);p.detail('M4.5 18H8M16 18H20M6 18V21M18 18V21',1);}
}
function underhalls(p,o){const l=o.level,way=o.method==='homes',top=l===1?10:l===2?8:l===3?6:l===4?5:3.8;
 p.out(`M3 21L4.5 ${n(top+5)}L8 ${top}H16L19.5 ${n(top+5)}L21 21`,8);
 const w=l<=2?7:l===3?8:9,archTop=l===1?14:l===2?12:l===3?10:8.5,x=n(12-w/2),r=n(12+w/2);
 p.shape(`M${x} 21V${n(archTop+3)}Q${x} ${archTop} 12 ${archTop}Q${r} ${archTop} ${r} ${n(archTop+3)}V21Z`,3);
 if(!p.s){p.solid('M10.4 21V16.5Q12 14 13.6 16.5V21Z',2);p.detail(`M12 ${archTop}V${n(archTop+1.5)}`,2);}
 if(l>=3){p.out(l===3?'M5 21V18H7':'M4.5 21V16H7M17 16H19.5V21',6);if(l===5){window(p,6.1,13,1.7,2);window(p,17.9,13,1.7,2);}}
 if(way){p.out('M3 21Q7 17 8.5 15M15.5 15Q18 17 21 21',1);p.detail('M4 20L6 18M18 18L20 20',1);}key(p,o,'M11 19.5H13');
}
function boughHomes(p,o){const l=o.level,way=!!o.method,f=l===1?(way?17:21):l===2?(way?16:19):(way?15:18);
 if(l<=2)house(p,o,l===1?7:5,l===1?10:14,f,l===1?12:10,l===1?7:4,{windows:l===2});
 else if(l===3){house(p,o,4,10,f,9,4,{upper:13});house(p,o,15,5,f,12,8,{blank:p.s,z:8});}
 else if(l===4){house(p,o,4,16,f,9,3.5,{upper:13});if(!p.s)window(p,7.2,11,1.8,1.6);}
 else{house(p,o,3.5,8,f,9,4,{blank:false});house(p,o,13,7.5,f,9,4,{blank:p.s,z:8});p.line(`M11.5 ${n(f-1)}H13`,5);}
 if(f<21){p.out(`M7 22Q9 ${n(f+1)} 6 ${f}M17 22Q15 ${n(f+1)} 18 ${f}`,7);p.line(`M4 ${f}H20`,5);}if(way)p.line(`M7 ${n(f+3)}Q12 ${n(f+1)} 17 ${n(f+3)}`,6);key(p,o,`M10.8 ${n(f-1)}H13.2`);
}
function longHomes(p,o){const l=o.level,way=!!o.method;
 if(l<=2){house(p,o,l===1?6:4,l===1?12:16,21,l===1?15:13,l===1?10:7,{windows:l===2});}
 else if(l===3){house(p,o,3.5,17,21,13,6,{blank:true});house(p,o,8,8,21,15,10,{z:3});}
 else if(l===4){house(p,o,3.5,11,21,13,6,{windows:false});house(p,o,14.5,6.5,21,15,10,{blank:p.s,z:8});}
 else{house(p,o,3.5,8,21,12,5,{blank:false});house(p,o,13,8,21,12,5,{blank:p.s,z:8});p.line('M11.5 18H13M11.5 21H13',5);}
 key(p,o,'M9 20H11');
}
function courtHomes(p,o){const l=o.level,c=o.culture;
 if(l===1)house(p,o,6,12,21,13,11,{windows:false});
 else if(l===2){house(p,o,4,13,21,11,9,{windows:true});lean(p,c,17,21,15,21,8);}
 else{const y=l===3?9:l===4?7:5.5;house(p,o,3.5,6,21,y,y-2,{blank:p.s});house(p,o,14.5,6.5,21,c==='desert'?y-3:y,c==='desert'?y-4:y-2,{blank:p.s,z:8});
  p.shape('M9.5 21V15H14.5V21Z',4);door(p,12,21,2.6,4,c==='dark',2);if(l>=4&&p.l){window(p,6.5,12,1.8,2);window(p,17.7,11,1.8,2);}if(l===5)p.out('M9.5 10H14.5M9.5 12H14.5',7);
 }
 if(c==='desert'&&o.method==='homes')p.out(l<=2?'M9.5 15H14.5L15.2 16':'M10 16H14L14.8 17',1);
 if(c==='infernal'&&o.method==='homes'){p.out(l<=2?'M9.4 15H14.6L15.2 16':'M9.5 16H14.5L15 17',1);p.line(l<=2?'M10.8 16V20M12.1 16V20M13.4 16V20':'M11 17V20M12.8 17V20',1);}
 if(c==='dark'&&!p.s)p.detail('M5.2 14V16M4.6 16H5.8V18H4.6Z',1);key(p,o,l<=2?'M11 20H13':'M11.2 20H12.8');
}
function raisedHomes(p,o){const l=o.level,c=o.culture,way=!!o.method,f=18;
 if(l<=2)house(p,o,l===1?7:5,l===1?10:14,f,l===1?13:11,l===1?7:4,{windows:l===2});
 else if(l===3)house(p,o,5,14,f,9,3.8,{upper:14});
 else if(l===4){house(p,o,4,11,f,9,3.5,{upper:14});house(p,o,15,5,f,13,9,{blank:p.s,z:8});}
 else{house(p,o,3.5,8,f,9,3.5,{blank:false});house(p,o,13,7.5,f,9,3.5,{blank:p.s,z:8});}
 support(p,l===1?7:4,l===1?17:20,f);
 if(way&&c==='tropical'){p.out('M3.2 22L7 18',1);p.fine('M4.34 20.8L5.1 21.4M5.77 19.3L6.55 19.9',1);}
 if(way&&c==='marsh')p.out(`M${l===1?17:20} 18H22V22`,5);
 key(p,o,'M10.5 17H12.8');
}
function capHomes(p,o){const l=o.level;
 if(l<=2)house(p,o,l===1?8:6,l===1?8:12,21,l===1?15:13,l===1?9:6,{windows:l===2});
 else if(l===3){house(p,o,4.5,9,21,12,6,{blank:false});house(p,o,15.5,4,21,15,11,{blank:true,z:8});}
 else if(l===4){house(p,o,5,14,21,11,4,{windows:!p.s});if(!p.s)house(p,o,3.5,4,21,17,13,{blank:true,z:8});}
 else{house(p,o,8,8,21,11,4,{blank:false});house(p,o,3.5,4.5,21,16,11,{blank:true,z:8});house(p,o,16,4.5,21,16,11,{blank:true,z:8});}
 key(p,o,'M11 20H13');
}
function housing(p,o){switch(o.culture){case'mountain':underhalls(p,o);break;case'sylvan':boughHomes(p,o);break;case'northern':longHomes(p,o);break;case'desert':case'dark':case'infernal':courtHomes(p,o);break;case'tropical':case'marsh':raisedHomes(p,o);break;case'fungal':capHomes(p,o);break;default:ordinaryHomes(p,o);}}
function ruralCourt(p,o){const l=o.level,c=o.culture,y=l===3?12:l===4?10:8.5;
 house(p,o,6,12,18,y,c==='dark'?y-3:y,{blank:true,z:9});
 house(p,o,3.5,5.5,21,l===3?14:l===4?12:11,l===3?12:l===4?10:9,{blank:true,z:6,flat:p.s});house(p,o,15,5.5,21,l===3?14:l===4?12:11,l===3?12:l===4?10:9,{blank:true,z:6,flat:p.s});
 p.shape('M9 21V16H15V21Z',3);door(p,12,21,3.4,4,c==='dark',1);p.anchor.value=[12,19.2];
 if(l>=4)p.line('M3.5 18H9M15 18H20.5',2);if(l===5){if(!(p.s&&c==='dark'))p.line('M6 12H18',5);if(p.l){window(p,8.1,10.5,1.6,1.5);window(p,15.9,10.5,1.6,1.5);}}
 if(!p.s){window(p,6,16,1.8,2);window(p,18,16,1.8,2);}if(c==='infernal')p.detail('M10 16L12 15L14 16M10.8 17V20M13.2 17V20',1);if(c==='dark')p.detail('M16 20V18Q18 15 20 18V20',1);key(p,o,'M11 20H13');
}
function ruralLonghouse(p,o){const l=o.level,c=o.culture;
 if(l===3){house(p,o,4,16,21,13,7,{windows:!p.s});p.out('M3 21V18H4',3);}
 else if(l===4){house(p,o,4,16,21,12,6,{blank:false});lean(p,c,16,21,16,21,3);if(!p.s)window(p,7,16,2,2);}
 else{house(p,o,4,16,21,11,5,{blank:false});lean(p,c,3,7,16,21,3);lean(p,c,17,21,16,21,3);if(!p.s)p.line('M7 18H10M14 18H17',2);}
 if(c==='mountain'){p.out('M3 22V20H21V22',7);p.detail('M4 18H8M16 18H20M6 9L8 10M16 10L18 9',3);}else if(!p.s)p.line(l===3?'M15.5 15V21':'M16 14V21',2);key(p,o,'M11 20H13');
}
function farms(p,o){const l=o.level,c=o.culture,wet=c==='tropical',bank=c==='marsh'||c==='fungal',f=wet?(l<=2?18:17):21,top=c==='mountain'||c==='maritime'?7:5;
 if(l>=3&&['desert','dark','infernal'].includes(c)){ruralCourt(p,o);return;}if(l>=3&&['mountain','northern'].includes(c)){ruralLonghouse(p,o);return;}
 if(l===1){house(p,o,5.5,10,f,wet?12:14,wet?7:9,{windows:false});lean(p,c,15.5,20,wet?14:16,f,8);}
 else if(l===2){house(p,o,4.5,12,f,wet?10:12,wet?4:6,{windows:true});lean(p,c,16.5,21,wet?13:15,f,8);}
 else if(l===3){house(p,o,7,13,f,wet?9:11,top,{windows:!p.s});p.out(`M3.5 ${f}V${n(f-4)}H7`,3);}
 else if(l===4){house(p,o,6,12,f,wet?8:10,wet?3.5:top,{upper:wet?13:15});lean(p,c,3,6,wet?12:14,f,8);lean(p,c,18,21,wet?12:14,f,8);}
 else{house(p,o,8,8,f,wet?8:9,3.5,{upper:wet?13:15});house(p,o,3.5,4.5,f,wet?12:14,wet?8:10,{blank:true,z:8});house(p,o,16,4.5,f,wet?12:14,wet?8:10,{blank:true,z:8});if(!(wet&&!p.l)&&!(p.s&&c==='fungal'))p.out(`M8 ${n(f-.6)}V${n(f-3)}H16V${n(f-.6)}`,1);}
 if(wet){if(l<=2)support(p,4.5,21,f);else{p.out(p.s?'M3 22V19H21V22':'M3 22V20H5V18H19V20H21V22',7);p.detail('M5 20H19M7 18V20M17 18V20',6);}}
 if(bank&&!(p.s&&l===5)){p.out('M3 22Q12 18.5 21 22',1);if(c==='marsh')p.detail('M4 23H9M15 23H20',1);}
 if((c==='desert'||c==='dark'||c==='infernal')&&l>=3&&!p.s)p.out('M3 21V17H7M17 17H21V21',2);
 if(c==='holy'&&l>=3&&!p.s)p.detail('M10.8 10V9Q12 7 13.2 9V10Z',2);
 if(c==='mountain'&&l>=2)p.detail('M5 21H8M17 21H20M6 8L8 9M16 9L18 8',3);
 key(p,o,wet?'M10.5 16H12.5':'M10.5 20H12.5');
}
function fence(p,c,a=3.5,b=20.5,y=14,base=21,z=2){p.out(`M${a} ${base}V${y}M${b} ${base}V${y}M${a} ${n(y+2)}H${b}M${a} ${n(base-1)}H${b}`,z);p.line(`M${n(a+(b-a)/3)} ${n(y-1)}V${n(base-1)}M${n(a+(b-a)*2/3)} ${n(y-1)}V${n(base-1)}`,z);p.detail(`M${a} ${n(y+3)}L${b} ${n(base-2)}M${a} ${n(base-2)}L${b} ${n(y+3)}`,z);if(c==='sylvan'){leaf(p,a,n(y+1),-1,-2,z);leaf(p,b,n(y+1),1,-2,z);}}
function barnFace(p,o,a,w,b,e,t,open=false,z=6){const c=o.culture,r=n(a+w),m=n(a+w/2),dw=Math.min(w-3,8),dy=n(b-Math.min(7,b-e-1));
 if(open){roof(p,c,n(a-.8),n(r+.8),e,t,z-1);p.out(`M${a} ${e}V${b}H${r}V${e}`,z);fence(p,c,n(a+1),n(r-1),n(e+3),b,3);}
 else{house(p,o,a,w,b,e,t,{blank:true,z});door(p,m,b,dw,b-dy,false,2);p.line(`M${m} ${dy}V${b}`,2);if(!p.anchor.value)p.anchor.value=[n(m-dw/4),n(b-2.5)];if(!p.s){p.fine(`M${n(m-dw/2)} ${dy}L${m} ${b}M${m} ${b}L${n(m+dw/2)} ${dy}`,2);if(o.level!==5||p.l)window(p,m,n(e+1.6),3,1.5);}p.detail(`M${n(a+.7)} ${n(b-1)}V${n(e+2)}M${n(r-.7)} ${n(b-1)}V${n(e+2)}`,3);}
}
function sylvanFold(p,o){const l=o.level;if(l===1){fence(p,'sylvan',3.5,20.5,13,21);key(p,o,'M10 19H14');return;}if(l===2){barnFace(p,o,4,16,21,11,6,true);key(p,o,'M10 19H14');return;}
 const fold=(a,w,z=6)=>{const r=n(a+w);roof(p,'sylvan',a,r,9,4,z-1);p.out(`M${a} 9V21M${r} 9V21`,z);p.out(`M${n(a+1)} 10V14H${n(r-1)}V10`,z-1);fence(p,'sylvan',a,r,16,21,2);if(!p.s)window(p,n(a+w/2),12,Math.min(3,w-3),1.5);};
 if(l===3)fold(4,16);else if(l===4){fold(4,12);lean(p,'sylvan',16,21,14,21,8);}else{fold(3.5,7.5);fold(13,7.5,8);}key(p,o,'M10 19H14');
}
function barns(p,o){const c=o.culture,l=o.level,method=o.method==='stores',P=method?sub(p,.6,0,.8,1):p,wet=c==='tropical'||c==='marsh',base=wet&&l>=2?18:21;
 if(c==='sylvan'){sylvanFold(p,o);return;}
 if(l===1){fence(P,c,3.5,20.5,13,21);if(c==='mountain'||c==='maritime')courses(P,4,20,19,4);}
 else if(l===2){barnFace(P,o,4,16,base,11,c==='desert'||c==='infernal'?11:6,true);if(wet)support(P,4,20,base);}
 else if(l===3){barnFace(P,o,3.5,17,base,10,c==='desert'||c==='infernal'?10:4.5,false);if(wet)support(P,3.5,20.5,base);}
 else if(l===4){barnFace(P,o,4,12,base,10,4.5,false);lean(P,c,16,21,14,base,8);if(wet)support(P,4,21,base);}
 else{barnFace(P,o,3.5,7.5,base,12,6,false);barnFace(P,o,13,7.5,base,12,6,false);if(p.l)P.line(`M3.5 ${n(base+1)}H20.5`,7);if(wet&&!p.s)support(P,3.5,20.5,base);}
 if(c==='mountain'&&l>=2){P.out(l===5?'M2.8 21L3.5 13':'M2.8 21L3.5 13L5 11',8);P.detail('M20.5 12L21.4 16L22 21',8);}
 if(c==='dark'&&l>=2&&!p.s)P.line(`M10 ${n(base-6)}V${base}M14 ${n(base-6)}V${base}`,2);
 if(method){p.out('M17.4 15L21.4 17V21H17.4',5);p.mask('M17.4 15L21.4 17V21H17.4Z',5.5);if(!p.s)p.detail('M18.4 19H20.4M19.4 17V21',4);}
 key(P,o,l===1?'M10 19H14':`M10.5 ${n(base-1)}H12.5`);
}
module.exports={families,supports:o=>families.includes(o.family),draw:(o,H)=>{const p=pen(o,H);p.anchor={};p.bold=(d,z=0)=>p.els.push({d,w:H.W.bold,depth:z,accent:false,fill:null,stroke:true});if(o.family==='H01')housing(p,o);else if(o.family==='H02')farms(p,o);else barns(p,o);return p.result();}};
