'use strict';
// CG014 R1: supplied full culture matrices. Native tiers omit subordinate texture.
const families=['C01','C02','C04'],n=v=>Math.round(v*100)/100;
const circle=(x,y,r)=>`M${n(x-r)} ${y}A${r} ${r} 0 1 1 ${n(x+r)} ${y}A${r} ${r} 0 1 1 ${n(x-r)} ${y}Z`;
function transform(d,x,y,w=10,h=w){const t=d.match(/[MLHVQAZ]|-?\d*\.?\d+/g)||[];let i=0,r='';while(i<t.length){const c=t[i++];r+=c;if(c==='M'||c==='L')r+=n(x+(+t[i++])*w/10)+' '+n(y+(+t[i++])*h/10);else if(c==='H')r+=n(x+(+t[i++])*w/10);else if(c==='V')r+=n(y+(+t[i++])*h/10);else if(c==='Q')r+=n(x+(+t[i++])*w/10)+' '+n(y+(+t[i++])*h/10)+' '+n(x+(+t[i++])*w/10)+' '+n(y+(+t[i++])*h/10);else if(c==='A')r+=n(+t[i++]*w/10)+' '+n(+t[i++]*h/10)+' '+t[i++]+' '+t[i++]+' '+t[i++]+' '+n(x+(+t[i++])*w/10)+' '+n(y+(+t[i++])*h/10);}return r;}
function rough(d,o,H){if(o.adv!=='primitive'||d.includes('A'))return d;const p=H.pen((x,y)=>{let h=2166136261;for(const c of [o.family,o.culture,o.level,x,y].join('|')){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return [((h&65535)/65535-.5)*.06,((h>>>16)/65535-.5)*.06];}),t=d.match(/[MLHVQZ]|-?\d*\.?\d+/g)||[];let i=0;while(i<t.length){const c=t[i++];if(c==='M'||c==='L')p[c](+t[i++],+t[i++]);else if(c==='H'||c==='V')p[c](+t[i++]);else if(c==='Q')p.Q(+t[i++],+t[i++],+t[i++],+t[i++]);else if(c==='Z')p.Z();}return p.d;}
const cost=d=>(d.match(/[LHVQAZ]/g)||[]).length;
function pen(o,H){const els=[],queue=[],s=o.tier==='s',l=o.tier==='l',limit={s:24,m:36,l:56}[o.tier],add=(d,w,z,opt={})=>{if(d)els.push({d,w:H.W[w],depth:z,accent:false,fill:null,stroke:true,...opt});};const p={els,s,l,o,out:(d,z=0)=>add(rough(d,o,H),'ink',z),line:(d,z=0)=>add(d,'ink',z),fine:(d,z=0)=>add(d,'fine',z),key:(d,z=0)=>add(d,'fine',z,{accent:true}),mask:(d,z=0)=>add(d,'ink',z,{hide:true,stroke:false}),solid:(d,z=0)=>add(d,'ink',z,{fill:'ink',stroke:false}),detail:(d,z=0)=>{if(l&&o.adv!=='primitive')queue.push({d,w:H.W.hair,depth:z,accent:false,fill:null,stroke:true});},dotDetail:(d,z=0)=>{if(l)queue.push({d,w:H.W.ink,depth:z,accent:false,fill:'ink',stroke:false});},result:()=>{let used=els.filter(e=>!e.hide).reduce((a,e)=>a+cost(e.d),0);for(const e of queue)if(used+cost(e.d)<=limit){els.push(e);used+=cost(e.d);}return {els,tier:o.tier,accent:H.DRESS[o.culture].accent};}};p.shape=(d,z=0)=>{p.out(d,z);const closed=(d.match(/M[^M]*Z/g)||[]).join('');if(closed)p.mask(closed,z+.5);};return p;}
function stamp(p,d,x,y,w,h,z=1){p.shape(transform(d,x,y,w,h),z);}
function lineAt(p,d,x,y,w,h,z=0){p.fine(transform(d,x,y,w,h),z);}
const goods={sack:'M2 10Q-1 8 1 4L3.6 2L3 0H7L6.4 2L9 4Q11 8 8 10Z',jar:'M3 10Q-.5 6 3.3 3V0H6.7V3Q10.5 6 7 10Z',loaf:'M0 9Q0 2 5 2Q10 2 10 9Z',crate:'M0 0H10V10H0Z',basket:'M0 4H10L8.5 10H1.5ZM1 4Q5 -3 9 4',pot:'M1 5H9L8 10H2Z',ore:'M0 10Q-.5 6 2.4 6Q1.8 2.5 4.7 3Q6 -1 7.4 3Q10 3 8.6 6Q11 6 10 10Z',ingots:'M0 10L2 6H8L10 10ZM2 6L3.4 2H6.6L8 6',barrel:'M2 0H8Q11 5 8 10H2Q-1 5 2 0Z',hfish:'M5 1.8Q-1 6 5 10Q11 6 5 1.8L2 0H8Z',fish:'M1.8 5Q6 -1 10 5Q6 11 1.8 5L0 2V8Z',cloth:'M0 1H9Q11 2.5 9 4H0ZM0 6H9Q11 7.5 9 9H0Z',spice:'M0 6L5 0L10 6L9 10H1Z',fruit:'M0 5Q1 2 3.1 4Q5 0 7 4Q9 1 10 5L8.8 10H1.2Z',trap:'M0 10L4.2 0H5.8L10 10Z',rope:'M1 2Q5 -1 9 2Q11 4 1 4Q-1 6 9 6Q11 8 1 8Q0 10 9 10',relic:'M1 10V2L5 0L9 2V10Z',skull:'M3 10V8Q0 7 1 3Q1 0 5 0Q9 0 9 3Q10 7 7 8V10Z',flask:'M3 10Q-1 8 1 4L3.5 2V0H6.5V2L9 4Q11 8 7 10Z',books:'M1 0H10Q7 1.5 10 3H1ZM1 5H10Q7 6.5 10 8H1Z',anvil:'M0 2H10V3Q6 4 6 7L8 10H2L4 7Q4 4 1 3Z',cap:'M0 5Q1.5 -1 5 -1Q8.5 -1 10 5ZM4 5V10H6V5',forge:'M0 10V4L3 1H7L10 4V10Z'};
function ware(p,type,x,y,w,h){stamp(p,goods[type],x,y,w,h,1);
 if(type==='sack'&&!p.s)lineAt(p,'M3.5 3H6.5',x,y,w,h);
 if(type==='crate')p.detail(transform('M1 1L9 9M1 9L9 1',x,y,w,h));
 if(type==='loaf')p.detail(transform('M3 3L4 5M6 3L7 5',x,y,w,h));
 if(type==='basket')p.detail(transform('M2 6H8M2.5 8H7.5M3.5 6V8M6.5 6V8',x,y,w,h));
 if(type==='ore')p.detail(transform('M2.4 6Q5 5 5.5 10M2.4 6Q4.7 3 6 6Q8 5 8.6 6',x,y,w,h));
 if(type==='ingots')p.detail(transform('M5 6L6 10',x,y,w,h));
 if(type==='barrel'){if(!p.s)lineAt(p,'M1.2 2H8.8M1.2 8H8.8',x,y,w,h);p.detail(transform('M4 2V8M6 2V8',x,y,w,h));}
 if(type==='fish'){p.dotDetail(transform(circle(7.7,4.4,.32),x,y,w,h));p.detail(transform('M6 2.6Q4 5 6 7.4',x,y,w,h));}
 if(type==='cloth')p.detail(transform('M2 1Q4 2.5 2 4M2 6Q4 7.5 2 9',x,y,w,h));
 if(type==='spice')p.detail(transform('M1.1 5.5H8.9',x,y,w,h));
 if(type==='fruit')p.detail(transform('M2 6H8M3 5V9M6 5V9',x,y,w,h));
 if(type==='trap')p.detail(transform('M4 3H6M3 6H7M2 8H8',x,y,w,h));
 if(type==='relic'&&!p.s)lineAt(p,'M5 3V8M3 5H7',x,y,w,h);
 if(type==='skull'){lineAt(p,'M2.5 4.5H3.7M6.3 4.5H7.5',x,y,w,h);p.detail(transform('M4.2 7L5 5.8L5.8 7M4.2 8.6V9.6M5.8 8.6V9.6',x,y,w,h));}
 if(type==='cap')p.detail(transform('M3 2V3M7 2V3',x,y,w,h));
 if(type==='forge'){stamp(p,'M2.5 10V6.8Q5 3.5 7.5 6.8V10Z',x,y,w,h,0);lineAt(p,'M4 9L5 6.5L6 9',x,y,w,h);}
}
function herbs(p,x,y,w,h){ware(p,'pot',x,y,w,h);lineAt(p,p.s?'M5 5V0M5 3L1 0M5 3L9 0':'M5 5V-2M5 3L1 0M5 2L9 -1',x,y,w,h);p.detail(transform('M1 0Q-1 -2 1 -2Q3 -2 1 0M9 -1Q7 -3 9 -3Q11 -3 9 -1',x,y,w,h));}
function pick(p,x,y,w,h){lineAt(p,'M6 2L3 10M1 2Q5 -1 9 2',x,y,w,h);}
function reeds(p,x,y,w,h){lineAt(p,p.s?'M2 10L1 0M5 10V-1M8 10L9 0M2 6H8':'M2 10L1 0M4 10L3 -1M6 10L6 -1M8 10L9 0M2 6H8',x,y,w,h);}
function candles(p,x,y,w,h){lineAt(p,p.s?'M2 10V3M7 10V0M0 10H9':'M1 10V3H3V10M6 10V0H8V10M0 10H9',x,y,w,h);p.detail(transform('M2 1.5V1M7 -1.5V-2',x,y,w,h));}
function hammer(p,x,y,w,h){if(p.s)lineAt(p,'M5 2L2 10M1 0L9 3',x,y,w,h);else{stamp(p,'M1 0L9 3L8 5L0 2Z',x,y,w,h);lineAt(p,'M4.5 3.5L2 10',x,y,w,h);}}
function marketWares(p,o){const c=o.culture,l=o.level,first=l===1,table=l>=3&&['heartland','mountain','northern','tropical','maritime'].includes(c)||c==='fungal'&&l>=2&&l<=3,base=first?21:table?18.2:21,top=first?7.5:table?11.2:12.2,h=base-top,w=p.s?8:6.1,secondary=p.s?14.8:14.3;
 if(c==='heartland'){if(first){ware(p,'sack',3,12,6.1,9);ware(p,'loaf',p.s?12:10,16.2,p.s?8:5.8,4.8);if(p.l)ware(p,'crate',17.2,15,4.2,6);}else if(l===2){ware(p,'sack',5,12.2,5.6,8.8);ware(p,'crate',14.2,15,4.5,6);}else{if(l>=4){ware(p,'sack',5,11.7,4.2,6.5);ware(p,'loaf',11,14.4,p.s?8:4,3.8);if(!p.s)ware(p,'loaf',15.5,14.4,4,3.8);}else{ware(p,'loaf',5.5,14.4,p.s?12:6,3.8);if(!p.s)ware(p,'loaf',12.3,14.4,5.8,3.8);};}}
 else if(c==='sylvan'){if(l===2||l===4){p.line('M8 8.4V12M8 12L5.8 17.5M8 12V18.6M8 12L10.2 17.5',2);p.detail('M5.8 15.5Q3.9 18.8 5.8 18.4Q7.7 18.8 5.8 15.5ZM10.2 15.5Q8.3 18.8 10.2 18.4Q12.1 18.8 10.2 15.5Z',1);}else herbs(p,first?3:5,first?11.5:top+2,w,first?9.5:h-2);if(!p.s&&first)herbs(p,10,9,4.5,12);ware(p,'basket',secondary,base-5.9,5.7,5.9);if(l===2&&!p.s)lineAt(p,'M2 0L0 7M2 0L4 7',7,8,2.3,4.2);}
 else if(c==='mountain'){if(l<=3){ware(p,'ore',first?2.5:5,first?12:top,8,first?9:h);if(l!==2)pick(p,14,first?7.5:11,6,first?13.5:10);if(first&&p.l)ware(p,'ingots',18.2,15,3.6,6);}else if(l===5){ware(p,'ore',5,12.5,p.s?8:6,5.7);pick(p,13,10.5,5,10.5);if(!p.s)ware(p,'ingots',17,12.4,4,5.8);}else{ware(p,'ingots',5,base-5.8,p.s?8:7,5.8);if(!p.s)ware(p,'barrel',15,base-6,4.4,6);}}
 else if(c==='northern'){if(first){ware(p,'fish',2.6,12,9,6);ware(p,'barrel',15,9,5.5,12);p.detail('M3 19.4H10M3 21H10',1);}else if(l===2){p.line('M8.2 8.3V11.8',3);ware(p,'hfish',6.1,11.8,3.5,8.8);if(!p.s)ware(p,'hfish',10.3,11.8,3,8.8);ware(p,'barrel',15.4,14.8,3.8,6.2);}else{ware(p,'fish',5.3,top+2,8,h-2);if(!p.s)ware(p,'barrel',15.1,base-6.4,4.2,6.4);}}
 else if(c==='desert'){ware(p,'jar',first?9.6:5,first?7.8:top,p.s?6:4.8,first?13.2:h);if(first){ware(p,'cloth',2.4,15,5.5,6);if(!p.s)ware(p,'jar',17.3,12,4.6,9);}else{ware(p,l===2?'cloth':'spice',secondary,base-5.7,5.2,5.7);if(!p.s&&l>=4)ware(p,'jar',11.4,base-6.4,3.7,6.4);}}
 else if(c==='tropical'){ware(p,'fruit',first?9:5,first?10:top,first?8:7,first?11:h);if(first){lineAt(p,'M0 0Q0 10 8 8Q2 7 2 0',2.5,13,5,8);p.detail('M12 10L10.8 7M13 10L14 6.8M14 10L16 8',0);}else if(!p.s)ware(p,l===4?'jar':'basket',14.8,base-6.1,5,6.1);}
 else if(c==='marsh'){if(first||l===2)reeds(p,first?3:5,first?8.5:12,p.s?5:4,first?12.5:9);else{p.line('M8 8.3V11.3',3);ware(p,'trap',5.2,11.3,5,base-11.3);}ware(p,'basket',first?10.4:14.5,base-7,p.s?6.1:5.7,7);if(first&&p.l)ware(p,'trap',18.3,10,3.6,11);}
 else if(c==='maritime'){if(l===2||l===4){p.line('M8 8.3V11.8',3);ware(p,'hfish',5.3,11.8,3.6,9.2);if(!p.s)ware(p,'rope',14.5,base-5.6,5,5.6);}else{ware(p,'fish',first?2.8:5,first?12:top+1,8,first?7:h-1);ware(p,first?'rope':l===5?'basket':'trap',first?14.1:14.8,base-6.8,5.6,6.8);}}
 else if(c==='holy'){if(l===3){p.line('M17.6 8.3V11.6',3);p.shape('M16.3 12.3L17.6 11.6L18.9 12.3V15.2H16.3Z',2);}ware(p,'relic',first?9.5:9,first?8.5:top,6,h);candles(p,first?2.9:5,first?12:base-6,p.s?4:3.3,first?9:6);if(!p.s)ware(p,'cloth',16.2,base-4.6,4.2,4.6);}
 else if(c==='dark'){ware(p,'skull',first?10.8:10.3,base-7.2,5.4,7.2);if(!(p.s&&l>=3))ware(p,'flask',first?2.8:4.5,first?10.2:base-7.7,4.1,first?10.8:7.7);if(p.l)ware(p,'books',17,base-5.7,3.8,5.7);}
 else if(c==='infernal'){if(l<3){ware(p,'anvil',first?2.7:5,first?11:14,8,first?10:7);hammer(p,first?11.2:13.7,first?7.4:10.4,6,first?13.6:10.6);if(first&&p.l)ware(p,'ingots',18.2,15,3.6,6);}else if(l===3){ware(p,'pot',5,15,7,6);ware(p,'ingots',14.2,15,5.8,6);}else{ware(p,'forge',p.s?8:12,10.2,p.s?10:8,10.8);if(p.l)ware(p,'ingots',4.3,15.4,5.6,5.6);}}
 else if(c==='fungal'){if(first){ware(p,'cap',2.8,10.5,p.s?7:6,10.5);ware(p,'jar',14.5,7.8,6.2,13.2);}else{ware(p,'jar',14,base-8,5.5,8);if(l<=3){ware(p,'loaf',5,base-4.9,7,4.9);if(l===3){p.line('M7.2 8.4V11',3);p.shape('M7.2 11Q4.6 14.4 7.2 14.4Q9.8 14.4 7.2 11Z',1);}}else{p.line('M7.2 8.4V12.1',3);ware(p,'cap',5,12.1,4.4,8.9);}}}
}
function marketRoof(p,o){const c=o.culture,l=o.level,last=l===5;
 if(c==='fungal'){p.shape('M2.7 8.4Q4 2 12 2Q20 2 21.3 8.4Q12 7.7 2.7 8.4Z',6);if(last&&!p.s){p.shape('M1.9 11Q2.5 6.6 5.1 6.6Q7.7 6.6 8.3 11Z',3);p.shape('M15.7 11Q16.3 6.6 18.9 6.6Q21.5 6.6 22.1 11Z',3);}return;}
 if(last&&c==='desert'){p.out(p.s?'M2.5 21.5V7.8H21.5V21.5':'M2.5 21.5V7.8H6V5.7H18V7.8H21.5V21.5',6);p.shape('M7.8 5.7Q8.5 1.2 12 1.9Q15.5 1.2 16.2 5.7Z',6);if(!p.s)p.fine('M3.6 10.4Q5 8.3 6.4 10.4V20.5M17.6 20.5V10.4Q19 8.3 20.4 10.4',5);return;}
 if(l>=4&&c==='holy'){p.out('M2.8 21.4V8M21.2 21.4V8M2.8 12Q7.4 4 12 12Q16.6 4 21.2 12M12 12V21.4',5);p.shape('M2.2 7.6L4.4 4.2H19.6L21.8 7.6Z',4);return;}
 if(last&&c==='dark'){p.out('M3 21.4V7.6M21 21.4V7.6M5 21.4V13Q12 3 19 13V21.4',5);p.shape('M2.3 7.6L6 3.8H18L21.7 7.6Z',4);return;}
 if(c==='sylvan'){p.shape(last?'M2.5 7.8L12 2.7L21.5 7.8L20.6 8.7L12 4.3L3.4 8.7Z':'M2.5 8.4Q7 1.1 12 4.2Q17 1.1 21.5 8.4Q16 6.9 12 8Q8 6.9 2.5 8.4Z',6);return;}
 if(c==='tropical'||c==='marsh'){p.shape('M2.4 8.3L5.4 4H18.6L21.6 8.3Z',6);if(!p.s)p.fine('M3 8.3L4 9.2L5 8.3L6 9.2L7 8.3L8 9.2L9 8.3',5);p.detail('M11 8.3L12 9.2L13 8.3L14 9.2L15 8.3L16 9.2L17 8.3L18 9.2L19 8.3L20 9.2L21 8.3',5);return;}
 if(last||c==='northern'&&l>=3){p.shape(p.s?'M2.5 7.9L12 2.8L21.5 7.9Z':'M2.5 7.9L12 2.8L21.5 7.9L20.7 8.8L12 4.3L3.3 8.8Z',6);if(!p.s)p.fine('M12 4.3V7.9M7.5 6.6L10.2 7.9M16.5 6.6L13.8 7.9',5);return;}
 if(c==='desert'){p.shape('M2.7 7.9Q8 7.2 12 3.1Q16 7.2 21.3 7.9Q12 10 2.7 7.9Z',6);return;}
 p.shape(p.s?'M2.7 8.3L5 4.7H21L19.2 8.3Z':'M2.7 8.3L6 4.7H21L19.2 8.3Q11 9 2.7 8.3Z',6);
}
function market(p,o){const c=o.culture,l=o.level;if(l===1){marketWares(p,o);p.fine('M2.5 21.5H21.5',5);return;}marketRoof(p,o);const uniqueLast=l===5&&['desert','dark'].includes(c)||l>=4&&c==='holy',postEnd=c==='marsh'?22:21.4;if(!uniqueLast)p.line('M3.8 8.3V'+postEnd+'M20.2 8.3V'+postEnd,7);
 if(l>=3&&['heartland','mountain','northern','tropical','maritime'].includes(c)||c==='fungal'&&l>=2&&l<=3){p.line('M5.1 18.2H18.9M5.8 18.2V21.3M18.2 18.2V21.3',3);p.detail('M5.1 19H18.9',2);}
 if(l>=4){if(c==='marsh')p.line('M2.5 20.6H21.5',8);else p.fine('M3 21.5H21',8);}marketWares(p,o);
 if(l===4&&p.l&&!['tropical','marsh','fungal'].includes(c)){p.out('M20.2 7.5H22V10.2',5);p.shape('M20.6 10.2H22.6V15.4L21.6 14.8L20.6 15.4Z',2);p.detail('M21.2 11.5L22 12.4M22 11.5L21.2 12.4',1);}
 if(l===5){if(!uniqueLast||c==='holy')p.line('M2.1 12V21.5M21.9 12V21.5',7);if(c==='infernal'){p.out('M20.2 5.5V2H22V21.4',8);p.detail('M20.2 5.5H22M20.2 8.5H22M20.2 11.5H22',7);}else if(!p.s&&!uniqueLast)p.fine('M3.8 12L6.4 8.1M20.2 12L17.6 8.1',7);}
 if(!p.s)p.key(l===3||l===5?'M10.9 19.4H13.1':'M10.9 21.5H13.1',2);
}
function scales(p,o){const bare=o.level===1,beam=bare?8.3:10.1,top=bare?4.4:7.8,span=bare?7.1:4.7,pan=bare?16:15.6,w=bare?2.65:2.1;p.line(`M12 ${top}V${beam}M${12-span} ${beam}H${12+span}`,1);for(const x of [12-span,12+span]){p.fine(`M${x} ${beam}L${n(x-w)} ${pan}M${x} ${beam}L${n(x+w)} ${pan}`,3);p.shape(`M${n(x-w)} ${pan}H${n(x+w)}Q${x} ${pan+(bare?4.4:3.2)} ${n(x-w)} ${pan}Z`,1);}if(o.level>=4)p.line('M12 10.1V18M10.3 18H13.7',2);if(!p.s){p.shape(circle(12,beam,.5),0);p.key(`M12 ${top+.3}V${beam-.6}`,0);}}
function courtFrame(p,o){const c=o.culture,l=o.level;
 if(c==='sylvan'){p.out('M2.7 22Q5 16 3.6 10Q4 5.5 12 2.6Q20 5.5 20.4 10Q19 16 21.3 22',6);if(!p.s)p.fine('M4.5 21.6Q6.3 16 5.4 10Q6 6.4 12 4.3Q18 6.4 18.6 10Q17.7 16 19.5 21.6',6);p.detail('M3.5 9L2.3 6.9M20.5 9L21.7 6.9M7.2 5.7L6.5 3.8M16.8 5.7L17.5 3.8',5);return;}
 if(c==='desert'&&l===5){p.out(p.s?'M3 21.4V8H21V21.4':'M2.2 21.4V13H5.2V8H7.2V5.7H16.8V8H18.8V13H21.8V21.4',6);p.out('M7.2 5.7Q8 1.9 12 1.9Q16 1.9 16.8 5.7',6);p.detail('M3.8 15V17M20.2 15V17M6.3 9.5V11.3M17.7 9.5V11.3',5);return;}
 if(c==='desert'||c==='maritime'&&l<5){p.line('M3 7.9V22M21 7.9V22',7);p.out(c==='desert'?'M2.5 7.9Q8 7.1 12 2.7Q16 7.1 21.5 7.9Q12 10.2 2.5 7.9':'M3 6.3Q12 10 21 6.3',6);if(!p.s)p.fine(c==='desert'?'M4 8.2Q8 8 12 4.4Q16 8 20 8.2':'M3 7.7Q12 11 21 7.7',6);p.detail('M3 7.9L1.9 21.8M21 7.9L22.1 21.8',7);return;}
 if(c==='fungal'){p.shape('M2.4 8.4Q4 2 12 2Q20 2 21.6 8.4Q12 6.2 2.4 8.4Z',6);p.out('M4 8.1Q5.2 15 3 22M20 8.1Q18.8 15 21 22',7);p.detail('M5.1 8.1L8 5.3M8.4 7.2L10.3 4.5M18.9 8.1L16 5.3M15.6 7.2L13.7 4.5',5);return;}
 if(c==='tropical'||c==='marsh'){p.shape(c==='tropical'||l>=4?'M2.4 8.3L12 2.4L21.6 8.3Z':'M2.8 8.3L12 4.3L21.2 8.3Z',6);p.line('M3.5 8.3V22M20.5 8.3V22',7);if(p.l)p.fine('M3.5 8.3L4.8 9.4L6.1 8.3L7.4 9.4L8.7 8.3M15.3 8.3L16.6 9.4L17.9 8.3L19.2 9.4L20.5 8.3',5);p.detail('M3 16L4 17M3 17L4 16M20 16L21 17M20 17L21 16',6);return;}
 if(c==='holy'||c==='dark'){if(c==='holy'&&p.l){p.shape(circle(12,2.3,1.05),5);p.detail('M9.9 2.3H9M14.1 2.3H15M12 .8V1.1',5);}const pointed=c==='dark'||l===5;p.out(pointed?'M3.2 22V9Q5.5 4.9 12 2Q18.5 4.9 20.8 9V22':'M3.2 22V9Q12 -.1 20.8 9V22',6);if(!p.s)p.fine(pointed?'M4.7 21V9.4Q7 6 12 3.7Q17 6 19.3 9.4V21':'M4.7 21V9.4Q12 2.5 19.3 9.4V21',6);p.detail('M1.9 21V10L2.7 7L3.5 10M22.1 21V10L21.3 7L20.5 10',7);return;}
 if(c==='mountain'){if(!p.l)p.out('M3 22V7L12 3.2L21 7V22',6);else{p.shape('M2.7 7H4.8V21.7H2.7Z',6);p.shape('M19.2 7H21.3V21.7H19.2Z',6);p.shape('M2.2 5.3L12 2.8L21.8 5.3V7.5H2.2Z',5);p.detail('M3 12H4.5M3 17H4.5M19.5 12H21M19.5 17H21',5);}return;}
 p.out(p.s?'M3 22V7M21 22V7M2.5 7L12 2.7L21.5 7':'M3 22V7M21 22V7M2.5 7L12 2.7L21.5 7L20.6 8.2L12 4.2L3.4 8.2Z',6);p.detail('M3 11L6.3 6.7M21 11L17.7 6.7',6);
 if(c==='northern'){p.fine(l===2?'M3 6Q.9 5.5 2 3.8M21 6Q23.1 5.5 22 3.8':'M10.6 2.8L13.4 4.3M13.4 2.8L10.6 4.3',5);if(l>=4)p.detail('M2.1 10V20M21.9 10V20M2.1 11L3 12M21.9 11L21 12',7);}
 if(c==='infernal'&&p.l){p.shape('M10 5.5Q8.8 3.8 10.8 2.1L11.7 3.4L12.6 1.6Q15.8 4.5 14 5.5Z',5);p.detail('M11.7 5Q11 3.7 12.4 3.5Q13.7 4.6 12.9 5',4);}else if(c==='infernal')p.out(p.s?'M10.1 3.5L12 1.8L13.9 3.5':'M10.1 3.5Q10.1 2.3 11.1 1.8Q11.8 3.3 12 2.1Q12.7 .4 13.9 3.5',5);
}
function court(p,o){if(o.level===1){scales(p,o);return;}courtFrame(p,o);const c=o.culture,l=o.level;if(l===5&&!['desert','fungal'].includes(c))p.line('M1.9 9V22M22.1 9V22',7);if(l===3){p.line('M6.7 18.8H17.3M7.6 18.8V22M16.4 18.8V22',1);p.detail('M6.2 19.7H17.8',1);}if(l>=4){p.line(p.s&&l===5?'M6.5 19.4H17.5M4.3 22H19.7':'M6.5 19.4H17.5M5.4 20.7H18.6M4.3 22H19.7',1);if(p.l)p.out('M6.5 19.4V20.7H5.4V22M17.5 19.4V20.7H18.6V22',1);}
 if(c==='marsh'||c==='maritime'&&l>=4){if(l===2)p.fine('M3 22H21',8);else if(p.s)p.line('M2.6 22H21.4',8);else p.out('M2.4 20.2H5.1M18.9 20.2H21.6M2.4 20.2V22.2M21.6 20.2V22.2',8);}scales(p,o);
 if(!p.s&&c==='sylvan'){for(const [x,y,flip]of [[3.3,10,-1],[20.7,10,1],[6.8,5.2,-1],[17.2,5.2,1]])p.detail(`M${x} ${y}Q${n(x+flip*2.1)} ${n(y-3)} ${n(x+flip*2.2)} ${n(y-.8)}Q${n(x+flip*1.2)} ${n(y+.6)} ${x} ${y}Z`,5);}
 if(l===5&&c==='fungal'&&!p.l)p.fine('M1.9 19Q2.5 16 4.7 18M22.1 19Q21.5 16 19.3 18',4);if(l===5&&p.l){if(c==='fungal'){stamp(p,goods.cap,1.8,16.5,3.2,5,4);stamp(p,goods.cap,19,16.5,3.2,5,4);}else if(c==='heartland'||c==='mountain')p.detail('M2.8 9H1.6V16L2.4 15.3L3.2 16M21.2 9H22.4V16L21.6 15.3L20.8 16',5);else if(c==='maritime')p.detail('M12 4.5V7.1M10.3 5.9Q12 8.4 13.7 5.9M11.2 5.1H12.8',5);else if(c==='holy')p.detail('M12 2.4V.9M10.5 2.4L9.7 1.6M13.5 2.4L14.3 1.6',5);}
 if(l>=4&&['tropical','marsh'].includes(c))p.detail('M2.3 17.3V21M21.7 17.3V21M2.3 19.2H5M19 19.2H21.7',4);
}
const hex='M12 2.6L20 7.1V16.3L12 20.8L4 16.3V7.1Z',oct='M7 3.4H17L20.5 7V16L17 19.6H7L3.5 16V7Z',step='M8 3H16V5H19V8H21V16H19V19H16V21H8V19H5V16H3V8H5V5H8Z';
function compass(p,o,k=1){const T=d=>transform(d,12-5*k,11.5-5*k,10*k,10*k);p.line(T('M4.5 1.4L.5 10M5.5 1.4L9.5 10'),1);p.shape(T(circle(5,.5,.8)),0);p.line(T('M2.8 5.5H7.2'),0);if(!p.s)p.fine(T('M5 4.2V6.8'),.2);if(p.l){p.solid(T(circle(2.8,5.5,.4)),0);p.solid(T(circle(7.2,5.5,.4)),0);}p.detail(T('M.5 10L1.5 9.2M9.5 10L8.5 9.2'));}
function ribbon(p){p.shape('M4.9 18.6Q12 20.7 19.1 18.6V21Q12 23.1 4.9 21Z',0);p.detail('M4.9 19.4L2.8 18.8L3.8 20.4L2.8 22H6.4M19.1 19.4L21.2 18.8L20.2 20.4L21.2 22H17.6',2);}
function leaf(p,x,y,dx,dy,detail=false){const d=`M${x} ${y}Q${n(x+dx*.05)} ${n(y+dy)} ${n(x+dx)} ${n(y+dy)}Q${n(x+dx*1.05)} ${y} ${x} ${y}Z`;if(detail)p.detail(d,4);else p.fine(d,4);}
function wreath(p,c,l){const s=p.s;
 if(c==='heartland'||c==='sylvan'||c==='tropical'){p.fine('M5.2 19Q1.4 14 2.3 8M18.8 19Q22.6 14 21.7 8',5);if(!s){leaf(p,3.1,13.4,-1.3,-3);leaf(p,20.9,13.4,1.3,-3);}for(const [x,y,dx,dy]of [[3.5,16,-1.6,-2.1],[2.9,10,-1,-2.4],[20.5,16,1.6,-2.1],[21.1,10,1,-2.4]])leaf(p,x,y,dx,dy,true);}
 else if(c==='northern'){p.fine('M5 18Q1.7 13 2.8 7M19 18Q22.3 13 21.2 7M2.7 12L1.6 9.8M21.3 12L22.4 9.8',4);p.detail('M2.5 9L4.2 6.8M21.5 9L19.8 6.8M3.3 15L1.9 13.7M20.7 15L22.1 13.7',4);}
 else if(c==='marsh'){p.fine('M4.7 19L2.8 7M19.3 19L21.2 7M3.2 18Q.9 14 1.9 10M20.8 18Q23.1 14 22.1 10',4);p.detail('M2.3 7V4.5H3.2V7ZM20.8 7V4.5H21.7V7Z',4);}
 else if(c==='maritime'){p.fine(circle(12,11.8,l>=4?8.1:8.7),4);p.detail('M4.5 8L5.5 6.6M3.5 11L4.6 9.6M3.7 14L4.8 12.6M19.5 8L18.5 6.6M20.5 11L19.4 9.6M20.3 14L19.2 12.6',3);}
 else if(c==='holy'){const at=s?[[3.3,6.4,1.7,5.5],[20.7,6.4,22.3,5.5],[2.8,14,1.5,14.2],[21.2,14,22.5,14.2]]:[[3.3,6.4,1.7,5.5],[20.7,6.4,22.3,5.5],[2.8,10,1.2,9.8],[21.2,10,22.8,9.8],[2.8,14,1.5,14.2],[21.2,14,22.5,14.2],[5,18,3.7,19],[19,18,20.3,19]];for(const [a,b,x,y]of at)p.fine(`M${a} ${b}L${x} ${y}`,4);}
 else if(c==='dark'){p.fine('M4.4 18.2L2.4 14.7L3.3 11.7L2.4 8L5 5.4M19.6 18.2L21.6 14.7L20.7 11.7L21.6 8L19 5.4',4);p.detail('M3.3 11.7L1.7 10.1M3.1 16L1.7 16.7M20.7 11.7L22.3 10.1M20.9 16L22.1 16.7',4);}
 else if(c==='infernal')p.out('M5 19Q1.1 15 2.2 10.3Q3.6 12 3.6 9Q3.6 6 5 5M19 19Q22.9 15 21.8 10.3Q20.4 12 20.4 9Q20.4 6 19 5',4);
 else if(c==='mountain')p.out('M4.2 6.4L2 10V18L4.2 16.7M19.8 6.4L22 10V18L19.8 16.7',4);
 else if(c==='desert')p.fine('M3 7L1.7 11.5L3 16M21 7L22.3 11.5L21 16',4);
}
function guild(p,o){const c=o.culture,l=o.level;if(l===1){compass(p,o,1.65);return;}const late=l>=4,r=late?7.1:8.7;
 if(c==='desert')p.shape(l===2?'M4.8 20V9Q5 4.7 12 2.4Q19 4.7 19.2 9V20Z':(l===5?'M12 1.9Q15 3 16.1 4.8':'M12 3Q15 1.5 16.1 4.8')+'Q20.8 4.3 20 9Q23 12 19.7 15Q20 19.6 15.8 19.3Q12 22.4 8.2 19.3Q4 19.6 4.3 15Q1 12 4 9Q3.2 4.3 7.9 4.8Q9 1.5 12 3Z',5);
 else if(c==='infernal'&&l===2)p.shape('M4.2 18Q.7 13.3 5 7.3Q4.7 10.3 7 7Q9 4.5 12 2.1Q15 4.5 17 7Q19.3 10.3 19 7.3Q23.3 13.3 19.8 18Q12 23 4.2 18Z',5);
 else if(c==='dark'&&l===2)p.out('M8 3.5Q-1 12 8 20Q3.2 12 8 3.5M16 3.5Q25 12 16 20Q20.8 12 16 3.5',5);
 else if(c==='holy'&&l===3)p.shape('M12 2.4L15 6.4L20.6 7L18.5 12L20.6 17L15 17.6L12 21.6L9 17.6L3.4 17L5.5 12L3.4 7L9 6.4Z',5);else if(c==='tropical'&&l>=3)p.shape(p.s?oct:p.l?step:'M7 3H17V5H20V18H17V20H7V18H4V5H7Z',5);
 else if(c==='mountain')p.shape(l===2?oct:hex,5);
 else if(l===3&&['heartland','sylvan','northern','dark','infernal','fungal'].includes(c))p.shape(hex,5);
 else p.shape(circle(12,11.8,r),5);
 if(c==='fungal'){p.shape(l===5?'M1.9 8Q3.7 1.4 12 1.4Q20.3 1.4 22.1 8Q12 5.3 1.9 8Z':'M2.7 8Q4 1.8 12 1.8Q20 1.8 21.3 8Q12 5.3 2.7 8Z',6);if(l>=3&&(!p.s||l===5)){p.fine('M1.7 15.5Q2 11.2 4.5 13.7M22.3 15.5Q22 11.2 19.5 13.7',4);p.detail('M1.7 15.5H4.5V18M22.3 15.5H19.5V18',4);}}
 if(l>=4||l>=2&&['sylvan','northern','tropical','marsh','holy','maritime'].includes(c))wreath(p,c,l);
 if(l===3&&['mountain','desert','dark','infernal'].includes(c))wreath(p,c,l);
 if(c==='maritime'&&l===3)for(const [x,y]of [[12,2.2],[2.2,11.8],[21.8,11.8],[12,21.4]])p.solid(circle(x,y,.45),4);
 if(l===3&&c==='marsh')p.fine('M6 18.7Q9 17.2 12 18.7Q15 20.2 18 18.7',4);if(l>=4)ribbon(p);compass(p,o,l>=4?1.05:1.15);if(l>=3&&!p.s)p.key('M11 17.7H13',1);
 if(l===5){if(c==='desert'&&!p.s)p.fine('M6.1 8Q6.5 5.6 8.5 6Q12 2.9 15.5 6Q17.5 5.6 17.9 8',4);if(c==='maritime'&&!p.l)p.fine('M12 1.9V4.3M10.5 3.3Q12 5.5 13.5 3.3',3);if(c==='heartland')p.out('M10.4 3.8V1.8H11.4V2.8H12.6V1.8H13.6V3.8',4);else if(c==='sylvan')p.fine('M5 4.7Q4 .8 8 2.3M19 4.7Q20 .8 16 2.3',4);else if(c==='mountain'||c==='northern')p.fine('M6.8 5.4L12 2.5L17.2 5.4',4);else if(c==='tropical')p.fine('M7.7 5.7H16.3M7.7 5.7V7.5M16.3 5.7V7.5',4);else if(c==='holy')p.fine('M2.6 10L1.5 11.8L2.6 13.6M21.4 10L22.5 11.8L21.4 13.6',4);else if(c==='infernal')p.fine('M10.4 4.8L12 2L13.6 4.8',4);else if(c==='marsh')p.fine('M6.7 21Q12 19.1 17.3 21',0);else if(c==='maritime')p.detail('M12 2V4.7M10.7 3.4Q12 6 13.3 3.4M11.3 2.7H12.7',3);else if(c==='dark')p.fine(p.s?'M5 7Q2.5 3 4.3 2.8M19 7Q21.5 3 19.7 2.8':'M6.2 6.2L4.3 2.8L4.5 7.9M17.8 6.2L19.7 2.8L19.5 7.9',3);else if(c==='infernal')p.detail('M4.3 14.5Q1.5 13 1.7 7.7M19.7 14.5Q22.5 13 22.3 7.7',3);}
}
module.exports={families,supports:o=>families.includes(o.family),draw:(o,H)=>{const p=pen(o,H);if(o.family==='C01')market(p,o);else if(o.family==='C02')court(p,o);else guild(p,o);return p.result();}};
