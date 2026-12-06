'use strict';
// CG015 R1: supplied sanctuary, manuscript-library and healer-shelter matrices.
const families=['C03','C08','C09'],n=v=>Math.round(v*100)/100;
const circle=(x,y,r)=>`M${n(x-r)} ${y}A${r} ${r} 0 1 1 ${n(x+r)} ${y}A${r} ${r} 0 1 1 ${n(x-r)} ${y}Z`;
function transform(d,x,y,k=1){const t=d.match(/[MLHVQAZ]|-?\d*\.?\d+/g)||[];let i=0,r='';while(i<t.length){const c=t[i++];r+=c;if(c==='M'||c==='L')r+=n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k);else if(c==='H')r+=n(x+(+t[i++])*k);else if(c==='V')r+=n(y+(+t[i++])*k);else if(c==='Q')r+=n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k)+' '+n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k);else if(c==='A')r+=n(+t[i++]*k)+' '+n(+t[i++]*k)+' '+t[i++]+' '+t[i++]+' '+t[i++]+' '+n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k);}return r;}
const cost=d=>(d.match(/[LHVQAZ]/g)||[]).length;
function rough(d,o,H){if(o.adv!=='primitive'||d.includes('A'))return d;const p=H.pen((x,y)=>{let h=2166136261;for(const c of [o.family,o.culture,o.level,x,y].join('|')){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return [((h&65535)/65535-.5)*.06,((h>>>16)/65535-.5)*.06];}),t=d.match(/[MLHVQZ]|-?\d*\.?\d+/g)||[];let i=0;while(i<t.length){const c=t[i++];if(c==='M'||c==='L')p[c](+t[i++],+t[i++]);else if(c==='H'||c==='V')p[c](+t[i++]);else if(c==='Q')p.Q(+t[i++],+t[i++],+t[i++],+t[i++]);else if(c==='Z')p.Z();}return p.d;}
function pen(o,H){const els=[],queue=[],s=o.tier==='s',l=o.tier==='l',limit={s:24,m:36,l:56}[o.tier],add=(d,w,z,opt={})=>{if(d)els.push({d,w:H.W[w],depth:z,accent:false,fill:null,stroke:true,...opt});};const p={els,s,l,o,out:(d,z=0)=>add(rough(d,o,H),'ink',z),line:(d,z=0)=>add(d,'ink',z),fine:(d,z=0)=>add(d,'fine',z),key:(d,z=0)=>add(d,'fine',z,{accent:true}),mask:(d,z=0)=>add(d,'ink',z,{hide:true,stroke:false}),solid:(d,z=0)=>add(d,'ink',z,{fill:'ink',stroke:false}),detail:(d,z=0)=>{if(l&&o.adv!=='primitive')queue.push({d,w:H.W.hair,depth:z,accent:false,fill:null,stroke:true});},result:()=>{let used=els.filter(e=>!e.hide).reduce((a,e)=>a+cost(e.d),0);for(const e of queue)if(used+cost(e.d)<=limit){els.push(e);used+=cost(e.d);}return {els,tier:o.tier,accent:H.DRESS[o.culture].accent};}};p.shape=(d,z=0)=>{p.out(d,z);const closed=(d.match(/M[^M]*Z/g)||[]).join('');if(closed)p.mask(closed,z+.5);};return p;}
function leaf(p,x,y,dx,dy,z=2,detail=false){const d=`M${x} ${y}Q${n(x+dx*.1)} ${n(y+dy)} ${n(x+dx)} ${n(y+dy)}Q${n(x+dx)} ${n(y+dy*.1)} ${x} ${y}Z`;if(detail)p.detail(d,z);else p.fine(d,z);}
function flame(p,x,y,k=1,z=1){const d=transform(p.s?'M-1.8 0Q-2.4 -2 .7 -4.5Q3 -1.4 1.7 0Z':'M-1.8 0Q-2.4 -2 -1 -3.2L-.3 -1.9L.7 -4.5Q3 -1.4 1.7 0Z',x,y,k);p.shape(d,z);}
function cross(p,x,y,k=1,z=2){p.fine(transform('M0 -2V2M-1.8 0H1.8',x,y,k),z);}
function moon(p,x,y,r=2,z=2){p.shape(`M${n(x+r*.3)} ${n(y-r)}Q${n(x-r*1.6)} ${y} ${n(x+r*.3)} ${n(y+r)}Q${n(x-r*.3)} ${y} ${n(x+r*.3)} ${n(y-r)}Z`,z);}
function sun(p,x,y,r=1.4,z=2,rays=true){p.shape(circle(x,y,r),z);if(rays&&!p.s)p.fine(`M${x} ${n(y-r-1)}V${n(y-r-2.1)}M${x} ${n(y+r+1)}V${n(y+r+2.1)}M${n(x-r-1)} ${y}H${n(x-r-2.1)}M${n(x+r+1)} ${y}H${n(x+r+2.1)}`,z);}
function doorway(p,x=12,b=22,t=15,w=4,z=2,point=false){p.out(`M${n(x-w/2)} ${b}V${t}${point?`L${x} ${n(t-2)}L${n(x+w/2)} ${t}`:`Q${x} ${n(t-3)} ${n(x+w/2)} ${t}`}V${b}`,z);}
function spire(p,x,top=3,base=22,w=2.4,z=5){p.out(`M${n(x-w/2)} ${base}V${n(top+2.5)}L${x} ${top}L${n(x+w/2)} ${n(top+2.5)}V${base}`,z);}
function steps(p,y=22,w=8,count=2,z=2){for(let i=0;i<count;i++)p.line(`M${n(12-w/2-i*.8)} ${n(y-i*1.3)}H${n(12+w/2+i*.8)}`,z);}
function cap(p,x,y,w,h,z=5){p.shape(`M${n(x-w/2)} ${y}Q${n(x-w*.35)} ${n(y-h)} ${x} ${n(y-h)}Q${n(x+w*.35)} ${n(y-h)} ${n(x+w/2)} ${y}Z`,z);}
function stemCap(p,x,b,w,h,z=6){cap(p,x,b-h*.5,w,h*.5,z);p.out(`M${n(x-w*.13)} ${n(b-h*.5)}Q${n(x-w*.2)} ${n(b-h*.23)} ${n(x-w*.1)} ${b}M${n(x+w*.13)} ${n(b-h*.5)}Q${n(x+w*.2)} ${n(b-h*.23)} ${n(x+w*.1)} ${b}`,z+1);}
function grass(p,x,y,side=1){p.detail(`M${x} ${y}L${n(x-.5*side)} ${n(y-1.2)}M${n(x+.3*side)} ${y}L${n(x+.9*side)} ${n(y-.8)}`,5);}
function sacredDish(p,o,x=12,y=20){p.shape(circle(x,y-4.6,p.s?3.2:3.5),3);p.shape(`M${n(x-4)} ${n(y-1.6)}H${n(x+4)}V${y}H${n(x-4)}Z`,0);flame(p,x,y-1.6,.55,1);}
function gable(p,left=4,right=20,top=5,eave=10,base=22,z=6){p.shape(`M${left} ${base}V${eave}L${n((left+right)/2)} ${top}L${right} ${eave}V${base}Z`,z);}
function wings(p,y=17,z=8){p.out(`M2 22V${y}L5 ${n(y-2)}M22 22V${y}L19 ${n(y-2)}`,z);}
function tower(p,x,top=2.4,z=5){p.shape(`M${n(x-1.7)} 22V${n(top+3)}L${x} ${top}L${n(x+1.7)} ${n(top+3)}V22Z`,z);if(!p.s)p.out(`M${n(x-.6)} ${n(top+8)}V${n(top+5.3)}Q${x} ${n(top+4.4)} ${n(x+.6)} ${n(top+5.3)}V${n(top+8)}`,z-1);}
function parish(p,o){const l=o.level,c=o.culture,sea=c==='maritime';
 if(l===1){if(sea){p.out('M3 21Q5 17 8 18L10 15H14L16 18Q19 17 21 21',7);cross(p,12,9.5,1.7,2);p.line('M3 22H21',7);}else{p.shape('M8 21V6L12 3L16 6V21Z',4);cross(p,12,11,1.35);p.line('M6 22H18',6);}return;}
 const side=l>=4||sea&&l>=3,mainRight=side?16.8:19.4,center=n((4.6+mainRight)/2),peak=l===2?7:l===3?6:7;
 gable(p,4.6,mainRight,peak,11,22);doorway(p,center,22,l===5?15:17,l===5?4.2:3.3);
 if(side)tower(p,19.7,l===5?2:2.4,4);
 if(l===5){spire(p,4.1,6,22,2.6,4);if(!p.s)wings(p,18);}
 if(l>=3&&!side)wings(p,18);
 if(!p.s){cross(p,center,peak-1.7,.7,3);if(l===2)cross(p,center,12.4,.8,3);else if(l===3)p.shape(circle(center,11,1.6),2);else cross(p,center,12.2,.8,3);}
 if(sea)p.fine('M2 22Q5 20.5 8 22Q11 23.5 14 22Q17 20.5 22 22',9);
 p.detail(`M4.6 12.5V20M${mainRight} 12.5V20M7 18V19M15.1 18V19`,5);grass(p,3,22);grass(p,21,22,-1);
}
function sylvan(p,o){const l=o.level;
 if(l===1){p.shape('M3.2 11Q1.8 7 6.3 6.6Q5.9 3.3 10 4.3Q12 1.8 14.5 4.4Q19 3.4 18.1 7Q22.7 7 20.8 11Q18 13 15.3 11.8Q12 14 8.4 11.8Q5.6 13.2 3.2 11Z',6);p.out('M10.2 12V18Q9.2 21 7 22M13.8 12V18Q14.8 21 17 22',4);p.detail('M10.2 16L7.2 13M13.8 16L16.8 13',3);return;}
 const top=l===2?5.2:3.4;
 p.out(`M2.4 22Q5 18 3.5 11Q4.4 ${n(top+2)} 9.7 ${top}M21.6 22Q19 18 20.5 11Q19.6 ${n(top+2)} 14.3 ${top}`,6);
 p.out(`M5.7 22Q7.3 18 5.9 12Q6.4 ${n(top+4)} 12 ${n(top+1.8)}Q17.6 ${n(top+4)} 18.1 12Q16.7 18 18.3 22`,6);
 if(l>=3)p.shape('M10.2 21V16L12 14.3L13.8 16V21Z',2);
 if(l>=4)p.line('M8.3 22H15.7',3);
 if(l===5){p.out('M2 19V11Q3 7 5 6M22 19V11Q21 7 19 6',7);p.detail('M2.5 8Q2 4.7 5.2 5.5Q6.4 2.6 9.1 4M14.9 4Q17.6 2.6 18.8 5.5Q22 4.7 21.5 8',5);}
 for(const [x,y,dx,dy]of [[3.4,13,-1.3,-2.8],[20.6,13,1.3,-2.8],[6,7,-1.5,-2.5],[18,7,1.5,-2.5],[9.4,4,-.5,-2.1],[14.6,4,.5,-2.1]])leaf(p,x,y,dx,dy,5,true);
}
function mountain(p,o){const l=o.level;
 if(l===1){p.shape('M9.4 21L10 5L12 2.8L14 5L14.6 21Z',4);p.line('M5 22H19',8);p.detail('M11.6 6.4V15M5 22L6.4 19.3L8.2 22M16 22L17.4 19.3L19.2 22',4);return;}
 if(l===2){p.shape('M5 8L5.8 5.7L18.3 5.2L19 7.8Z',4);p.out('M6.3 8L5.3 22H8.5L9.3 8M14.7 8L15.5 22H18.7L17.7 8',5);p.line('M3.7 22H20.3',7);return;}
 p.out(l===3?'M2 22L4 12L8 5H14.5L18.5 8L22 22':'M1.8 22L4 13.5L7.2 11V7.4L10.3 3.8H15.9L18.1 7.4V11L20 13.5L22.2 22',8);
 if(l===3)doorway(p,12,22,16,3.4,3,true);else{p.out(`M7.3 22V${l===4?11:9.5}H16.7V22`,5);doorway(p,12,22,15.2,l===5?3.7:4.7,3,true);p.line('M5.4 22H18.6',4);}
 if(l===5&&!p.s)p.out('M3.7 22L5.2 18.7H7.3M16.7 18.7H18.8L20.3 22',7);
 p.line('M2 22H22',9);
 p.detail('M7.3 9.4H9.1M14.6 7.2H16.5M4 17.3L5.4 15.6M18.7 15.5L20 17.4M8.4 12.6V17.1',7);
}
function northern(p,o){const l=o.level;if(l===1){p.shape('M10 22V5.5L12 2.8L14 5.5V22Z',5);p.fine('M12 8V17M12 10L14 12.6L12 15.2',3);p.detail('M10 6.8H14M10 18.5H14',4);return;}
 const y=l===2?5.2:l===3?5:3.5;
 if(l===2)p.out(`M3.3 22L12 ${y}L20.7 22`,4);else{gable(p,l===3?5.7:4.7,l===3?18.3:19.3,y,12,22);p.out(`M2.7 13L12 ${n(y-.6)}L21.3 13`,4);}
 p.line('M2 22H22',6);doorway(p,12,22,l>=4?15:17,l>=4?4.6:3.7,3,true);
 if(l===2&&!p.s)p.out('M4.5 22L12 7L19.5 22',5);
 if(l>=4&&!p.s)p.out('M6.3 21V14M17.7 21V14',5);
 if(l===5){spire(p,3.2,5.8,22,2.5,3);spire(p,20.8,5.8,22,2.5,3);}
 p.detail(`M10.3 ${n(y-2)}L13.7 ${n(y+1.5)}M13.7 ${n(y-2)}L10.3 ${n(y+1.5)}M10.8 9.5H13.2V13.5H10.8Z`,2);
}
function desert(p,o){const l=o.level;if(l===1){p.shape('M10 18V3.7H14V18Z',4);p.out('M5.7 22L7.2 18.5H16.8L18.3 22',6);p.detail('M8 18.5L9.5 15.8H14.5L16 18.5',5);return;}
 if(l===2){p.out('M3.4 22V10Q8 8.4 12 5Q16 8.4 20.6 10V22',6);p.line('M5 10V22M19 10V22',5);p.detail('M4 11Q12 14 20 11',4);return;}
 const left=l===3?5.4:6,right=24-left;
 cap(p,12,9,12,6,5);p.shape(`M${left} 22V9H${right}V22Z`,6);doorway(p,12,22,15.5,l===5?4.5:3.4,3,l>=4);
 if(l===3)wings(p,18.5);else if(l===4){p.out('M2 22V15.5L6 13.8M22 22V15.5L18 13.8',8);if(!p.s){doorway(p,3.8,22,18,1.9,5);doorway(p,20.2,22,18,1.9,5);}}
 else{spire(p,3,4.3,22,2.3,5);spire(p,21,4.3,22,2.3,5);}
 p.detail('M6.8 11H8.4M15.6 11H17.2M9 21.8H15',4);
}
function raised(p,o){const l=o.level,c=o.culture,fen=c==='marsh';
 if(l===1){if(fen){p.shape('M10 20V15L12 12.7L14 15V20Z',3);p.line('M5 22H19M5.5 20L3.9 8M18.5 20L20.1 8',6);}else{steps(p,22,10,3,5);p.out('M9.5 18.7Q7 15 7.1 10Q11.2 12.2 12 17M12 17Q12 12 15.8 8Q17.3 14 14.5 18.7',3);}return;}
 if(!fen&&l===5){p.shape('M3 22V18H6V14H9V10H15V14H18V18H21V22Z',7);p.out('M8.5 10V5.9L12 2.8L15.5 5.9V10',5);p.line('M10.6 10V22M13.4 10V22',3);p.detail('M10.6 16.2H13.4M10.6 18.8H13.4M4.4 20H6M18 20H19.6M6.9 16H8.6M15.4 16H17.1',4);return;}
 const peak=l===2?4.2:l===3?3.8:3.1,eave=l===2?11:10,platform=l===2?18:18.6;
 p.out(`M3.4 ${eave}L12 ${peak}L20.6 ${eave}`,4);p.line(`M5 ${eave}V22M19 ${eave}V22M5 ${platform}H19`,6);
 if(l>=3){doorway(p,12,platform,13.1,3.3,3);p.line('M8.8 20.4H15.2M8.2 22H15.8',3);if(!p.s)p.line('M2.5 17.3H7.5M16.5 17.3H21.5M2.5 15V22M21.5 15V22',6);}
 if(l>=4)p.out('M1.9 22V14.3M22.1 22V14.3',7);
 if(l===5&&fen){p.line('M2 14.3L4.2 8M22 14.3L19.8 8',7);if(!p.s)p.detail('M3.7 13V17.3M20.3 13V17.3',6);}
 if(!p.s)p.detail(`M4 ${eave}L5.3 ${n(eave+1)}L6.7 ${eave}L8 ${n(eave+1)}L9.4 ${eave}M14.6 ${eave}L16 ${n(eave+1)}L17.3 ${eave}L18.7 ${n(eave+1)}L20 ${eave}`,3);
 grass(p,2.7,22);grass(p,21.3,22,-1);
}
function holy(p,o){const l=o.level,rich=o.method==='rich';
 if(l===1){if(rich){sacredDish(p,o,12,21);return;}steps(p,22,11,3,4);sun(p,12,9,2.1,2,true);return;}
 gable(p,l===2?6:5,l===2?18:19,l===5?3.5:5.5,l===2?10:11,22);
 if(l>=4){spire(p,3.6,l===5?3:5.2,22,2.6,4);spire(p,20.4,l===5?3:5.2,22,2.6,4);}else if(l===3)wings(p,19);
 if(rich)sacredDish(p,o,12,21);else{doorway(p,12,22,17,l===5?4.5:3.4,2,true);sun(p,12,11,1.5,2,l<4||p.l);}
 if(l===5&&!p.s)cross(p,12,2.7,.45,3);
 p.detail('M5.6 18V21M18.4 18V21M10 20.8H14',4);
}
function dark(p,o){const l=o.level;if(l===1){p.shape('M7 21L8.3 16H15.7L17 21Z',4);moon(p,12,10.7,3.7,2);p.line('M5 22H19',6);return;}
 const top=l===2?9:l===3?7.7:6.3;
 gable(p,l<4?6:5,l<4?18:19,top,l>=4?12.3:13,22);doorway(p,12,22,l>=4?16:18,l>=4?4.4:3.3,2,true);
 moon(p,12,top-2.5,l>=4?2.1:2.8,3);
 if(l===3)wings(p,19);
 if(l>=4){spire(p,3.1,l===5?7:8.6,22,2.1,4);spire(p,20.9,l===5?7:8.6,22,2.1,4);}
 if(l===5&&!p.s){spire(p,7.3,4.5,22,2.1,5);spire(p,16.7,4.5,22,2.1,5);}
 p.detail('M10.7 12L12 10.8L13.3 12L12 13.4Z',2);
}
function fire(p,o){const l=o.level;if(l===1){p.shape('M6.5 16H17.5Q16 20 12 20Q8 20 6.5 16Z',3);flame(p,12,15.4,1.6,1);p.line('M8.7 22H15.3',4);return;}
 gable(p,5.5,18.5,l===2?4.1:l===5?2.4:3.8,10,22);flame(p,12,l===2?19:l>=4?15.8:16.4,l===2?.9:1.4,1);steps(p,22,l===2?7:9,l>=3?3:1,2);
 if(l>=3){spire(p,3.1,l>=4?6:12,22,2.2,4);spire(p,20.9,l>=4?6:12,22,2.2,4);}
 if(l===5&&!p.s)p.out('M1.9 22V15M22.1 22V15',7);
 p.detail('M6.8 11V18M17.2 11V18',4);
}
function fungal(p,o){const l=o.level;if(l===1){stemCap(p,12,22,15,18,5);return;}
 const w=l===2?15.6:l===3?17.6:l===4?18:20,capY=l===2?9.4:8.2;
 cap(p,12,capY,w,l===2?6.6:6,5);p.out(`M${l===2?7:6.4} ${capY}Q8 15 ${l===2?6:5.4} 22M${l===2?17:17.6} ${capY}Q16 15 ${l===2?18:18.6} 22`,7);doorway(p,12,22,l===2?17:15.8,l>=4?4.8:3.7,2,l>=3);
 if(l>=3){if(p.s){cap(p,3.7,16,4,3.8,5);cap(p,20.3,16,4,3.8,5);}else{stemCap(p,3.8,22,l===3?4.3:5.3,10,5);stemCap(p,20.2,22,l===3?4.3:5.3,10,5);}if(l>=4)steps(p,22,7,2,2);}
 p.detail('M6 8.1L8.6 5.3M18 8.1L15.4 5.3',4);
}
function sanctuary(p,o){const c=o.culture;if(c==='heartland'||c==='maritime')parish(p,o);else if(c==='sylvan')sylvan(p,o);else if(c==='mountain')mountain(p,o);else if(c==='northern')northern(p,o);else if(c==='desert')desert(p,o);else if(c==='tropical'||c==='marsh')raised(p,o);else if(c==='holy')holy(p,o);else if(c==='dark')dark(p,o);else if(c==='infernal')fire(p,o);else fungal(p,o);}

function book(p,x,y,w,h,z=1){const mid=n(x+w/2),right=n(x+w),bottom=n(y+h);p.shape(`M${x} ${y}Q${n(x+w*.25)} ${n(y-1.3)} ${mid} ${n(y+.7)}Q${n(x+w*.75)} ${n(y-1.3)} ${right} ${y}V${bottom}Q${n(x+w*.75)} ${n(bottom-1.3)} ${mid} ${n(bottom+.7)}Q${n(x+w*.25)} ${n(bottom-1.3)} ${x} ${bottom}Z`,z);p.line(`M${mid} ${n(y+.7)}V${n(bottom+.7)}`,z-1);
 if(!p.s){p.out(`M${n(x-.9)} ${n(y+.4)}V${n(bottom+1.1)}Q${n(x+w*.25)} ${n(bottom-.3)} ${mid} ${n(bottom+1.4)}Q${n(x+w*.75)} ${n(bottom-.3)} ${n(right+.9)} ${n(bottom+1.1)}V${n(y+.4)}`,z+1);p.key(`M${n(x+w*.12)} ${n(y+h*.3)}H${n(x+w*.38)}`,z-1);}
 if(p.l)for(const v of [.32,.55,.77]){p.detail(`M${n(x+w*.61)} ${n(y+h*v)}Q${n(x+w*.75)} ${n(y+h*v-.5)} ${n(x+w*.88)} ${n(y+h*v)}`,z-1);if(v!==.32)p.detail(`M${n(x+w*.12)} ${n(y+h*v)}Q${n(x+w*.25)} ${n(y+h*v-.5)} ${n(x+w*.38)} ${n(y+h*v)}`,z-1);}
}
function recordMark(p,c,x,y,k=1,z=1){if(c==='holy')sun(p,x,y,1.6*k,z,false);else if(c==='dark')moon(p,x,y,2.3*k,z);else if(c==='infernal')flame(p,x,y+2*k,1.1*k,z);else if(c==='fungal'){cap(p,x,y,4.7*k,2.8*k,z);p.line(`M${x} ${y}V${n(y+2.6*k)}`,z);}else if(c==='maritime'){p.fine(transform('M0 -3V3M-3 0Q-2 4 0 3Q2 4 3 0M-1.5 -1.5H1.5',x,y,k),z);}else if(c==='sylvan'||c==='mountain')p.fine(transform('M0 -4V4M-2.5 -1L0 -3L2.5 -1M-2.5 2L0 0L2.5 2',x,y,k),z);else if(c==='northern')p.fine(transform('M0 -4V4M-2.5 -2L2.5 2M2.5 -2L-2.5 2',x,y,k),z);else p.key(transform('M-2 -1H2M-2 2H1',x,y,k),z);}
function scroll(p,o){const c=o.culture;
 if(c==='tropical'||c==='marsh'){p.shape(c==='tropical'?'M3 10L17 5L21 8L7 13Z':'M7 5L13 4L17 20L11 22Z',4);if(!p.s)p.out(c==='tropical'?'M3 12L7 16L21 11M3 15L7 19L21 14':'M9 5L13 21M12 5L16 20',3);p.fine(c==='tropical'?'M10 7L14 16':'M8.7 12L14.8 10.5',2);return;}
 if(['mountain','northern','infernal','fungal'].includes(c)){p.shape(c==='mountain'||c==='fungal'?'M5.4 22V10L7.7 4H16.3L18.6 10V22Z':'M6.3 3.8H17.7V21.8H6.3Z',4);recordMark(p,c,12,12.5,.9,2);p.detail('M7.4 5V20M16.6 5V20',3);return;}
 p.shape(c==='dark'?'M6 4Q12 5.4 18 4L17 10L18 15L17 21L14.5 20L12 21.5L9.5 20L6 21L7 15L6 10Z':'M6 4Q12 5.6 18 4V20Q12 18.4 6 20Z',4);
 if(!p.s)p.out('M6 4Q2.5 3 4.2 6M6 20Q2.2 21 4.2 17.7M18 4Q20.8 4 19 7',3);
 recordMark(p,c,12,12,.9,2);if(['heartland','holy'].includes(c)&&!p.s){p.shape(circle(17.2,18.5,1.3),1);p.detail('M16.5 19.8L16.1 22L17.2 21L18.3 22L17.9 19.8',1);}
}
function sideLeaves(p,c,x,y){if(c==='marsh'){p.line(`M${x} ${y}L${n(x-1.5)} ${n(y-6)}M${n(24-x)} ${y}L${n(25.5-x)} ${n(y-6)}`,4);}else{leaf(p,x,y,-1.9,-3,4);leaf(p,n(24-x),y,1.9,-3,4);}}
function libraryFrame(p,o){const c=o.culture,l=o.level;
 if(c==='sylvan'){p.out('M2.2 22Q5 17 3.6 11Q4.8 7.4 12 4.2Q19.2 7.4 20.4 11Q19 17 21.8 22',6);if(l===5)p.out('M2 16V11Q4 5 8.2 5.7M22 16V11Q20 5 15.8 5.7',7);p.detail('M7.4 5.5Q8.5 1.8 12 3Q15.5 1.8 16.6 5.5',5);}
 else if(c==='mountain'){p.out(l===4?'M2 22L3.8 13L7 10V7.8L12 3L17 7.8V10L20.2 13L22 22':'M1.9 22L3.1 11L6.5 13L6.9 8L12 2.7L17.1 8L17.5 13L20.9 11L22.1 22',7);p.out('M5.8 21V10.3L12 5.3L18.2 10.3V21',5);}
 else if(c==='desert'){cap(p,12,8.7,12.4,5.5,5);p.out('M5.8 22V8.7H18.2V22',6);if(l===5){spire(p,2.9,6,22,2.3,4);spire(p,21.1,6,22,2.3,4);}}
 else if(c==='tropical'||c==='marsh'){p.out('M2.9 10L12 3.5L21.1 10',4);p.line('M4.5 10V22M19.5 10V22M3 20H21',6);if(l===5)p.out(c==='tropical'?'M2 22V18H4.5M22 22V18H19.5':'M2 22V13M22 22V13',7);p.detail('M4 10L6 11L8 10L10 11M14 11L16 10L18 11L20 10M8.5 22H15.5',4);}
 else if(c==='fungal'){cap(p,12,9.3,l===5?19:17,6.5,5);p.line('M5.5 9.3V22M18.5 9.3V22',6);if(l===5){cap(p,3.7,17,4,4,4);cap(p,20.3,17,4,4,4);}p.detail('M8 6.5Q7.1 4.5 9 4.8Q10.4 6.1 8 6.5ZM15.8 6.5Q14.7 4.8 16.8 4.8Q18 6.2 15.8 6.5Z',4);}
 else if(c==='infernal'){p.out('M3.2 22V10.4Q6.2 9 7.2 6.5Q9 8 10.1 4L12 2L13.9 4Q15 8 16.8 6.5Q17.8 9 20.8 10.4V22',6);if(l===5){p.line('M2 22V13M22 22V13',7);if(!p.s){flame(p,3.2,12,.7,4);flame(p,20.8,12,.7,4);}}}
 else{const north=c==='northern',holy=c==='holy',dark=c==='dark';p.out(`M3.5 22V10.2L12 ${north?3.8:dark?4.2:5}L20.5 10.2V22`,6);if(l===5){spire(p,2.9,holy||dark?6:9,22,2.2,4);spire(p,21.1,holy||dark?6:9,22,2.2,4);}if(holy)sun(p,12,4.9,1.8,3,false);if(dark)moon(p,12,7.7,1.9,3);p.detail(north?'M2.9 11L12 2.7L21.1 11M5 11V20M19 11V20':'M2.6 10L12 3.3L21.4 10M4.7 11V21M19.3 11V21',5);}
 p.line('M2 22H22',8);
}
function records(p,o){const c=o.culture,l=o.level;if(l===1){scroll(p,o);return;}
 if(l>=4){libraryFrame(p,o);book(p,6.4,13,11.2,7.4);return;}
 const b=l===2?19.9:15.7;book(p,4.2,l===2?7.7:5.2,15.6,l===2?12.2:10.5);
 if(l===3){if(c==='marsh')p.line('M3.5 17.4H20.5M5.4 17.4V22M18.6 17.4V22',5);else if(c==='maritime'){p.shape(circle(12,18.5,3),4);p.line('M12 21.5V22',5);if(!p.s)p.fine('M9 18.5H15M12 15.5V21.5M9.9 16.4L14.1 20.6M14.1 16.4L9.9 20.6',3);}else if(c==='fungal'){cap(p,12,17.2,20,9,5);p.out('M10 17.2Q11 20 9.2 22H14.8Q13 20 14 17.2',5);}else{p.out('M10.4 17V20.1L7.5 22H16.5L13.6 20.1V17',5);if(c==='mountain')p.detail('M9.4 18H14.6M10 20H14',4);}}
 if(!p.s&&['sylvan','tropical','marsh'].includes(c)){sideLeaves(p,c,3.9,b);if(c!=='marsh')p.out(`M3.6 ${n(b+.8)}Q1.5 ${n(b-3)} 2.4 ${n(b-8)}M20.4 ${n(b+.8)}Q22.5 ${n(b-3)} 21.6 ${n(b-8)}`,4);}
 if(l===2){if(c==='holy')sun(p,12,3.5,1.1,3,false);else if(c==='dark')p.out('M2.7 17Q.8 12.5 3 6M21.3 17Q23.2 12.5 21 6',4);else if(c==='infernal'){p.detail('M2.3 19Q.8 14 3.4 8M21.7 19Q23.2 14 20.6 8',3);}else if(c==='maritime')p.fine('M3.2 21.3Q7 23 12 21.3Q17 19.6 20.8 21.3',4);else if(c==='mountain')p.out('M2 22L2.6 15L4.2 13M22 22L21.4 15L19.8 13',5);}
 if(l===3&&c==='northern')p.detail('M4 15L2.7 10L1.9 7M3.1 11L5.1 8M20 15L21.3 10L22.1 7M20.9 11L18.9 8',3);
 if(l===3&&c==='dark')moon(p,12,3.5,1.5,2);if(l===3&&c==='infernal')flame(p,12,6,.85,3);
 if(c==='northern'&&p.l)p.detail('M7.2 9L9.1 11L7.2 13M9.1 9L7.2 11L9.1 13',0);
}

function ingredient(p,o,x=4,y=17,k=1,z=4){const c=o.culture,T=d=>transform(d,c==='tropical'?x+.5:x,y,k);
 if(c==='tropical'){p.shape(T('M0 1Q-5 -3 -2 -7Q2 -8 3 -4Q4 -1 0 1Z'),z);if(!p.s)p.fine(T('M0 0L0 -5'),z);}else if(c==='marsh'){p.line(T('M0 1V-7M0 1Q-3 -2 -2.8 -5M0 1Q3 -3 2.8 -6'),z);}else if(c==='fungal'){cap(p,x,y-2,5*k,4*k,z);p.line(T('M0 -2V2'),z);}else if(c==='holy')sun(p,n(x+.7),y-3,1.2*k,z,p.l&&k>.75);else if(c==='dark')p.out(T('M1 -7Q-5 -4 -1 1M-1 1L2 2'),z);else if(c==='infernal')flame(p,x,y,1.2*k,z);else if(c==='mountain')p.out(T('M-2.5 1L-.4 -6L2.2 1'),z);else if(c==='maritime')p.out(T('M-2 -1Q-3 -5 -1.4 -4.8Q0 -7 1.4 -4.8Q3 -5 2 -1Z'),z);else if(c==='northern'||c==='marsh')p.line(T('M0 1V-7M0 -1L-2 -3V-6M0 -1L2 -3V-6'),z);else{p.line(T('M0 1V-7'),z);if(p.s)p.fine(T('M0 -1L-2.5 -3.5M0 -3L2.5 -5'),z);else{leaf(p,x,n(y-k),-2.3*k,-2.5*k,z);leaf(p,x,n(y-3*k),2.3*k,-2.5*k,z);}}
}
function mortar(p,x=0,y=0,k=1){const T=d=>transform(d,x,y,k);p.fine(T('M4.7 13.4Q11.5 10.6 18.3 13.4'),4);p.shape(T('M10.8 15.7L16.9 5Q17.8 3.8 19 4.8Q20.2 5.8 19.2 6.9L13.3 17Z'),2);p.shape(T('M4.7 13.4Q11.5 16.2 18.3 13.4Q17.5 20.7 11.5 20.7Q5.5 20.7 4.7 13.4Z'),0);if(!p.s)p.key(T('M9.4 18.4Q11.5 19.1 13.6 18.4'),0);}
function bottle(p,x,y,w=3,h=6,z=3){p.shape(`M${n(x+w*.2)} ${n(y+h)}Q${n(x-w*.1)} ${n(y+h*.5)} ${n(x+w*.35)} ${n(y+h*.28)}V${y}H${n(x+w*.65)}V${n(y+h*.28)}Q${n(x+w*1.1)} ${n(y+h*.5)} ${n(x+w*.8)} ${n(y+h)}Z`,z);}
function hanging(p,x,y){p.detail(`M${x} ${y}V${n(y+2)}M${x} ${n(y+2)}Q${n(x-2)} ${n(y+3)} ${n(x-1)} ${n(y+4)}Q${x} ${n(y+4)} ${x} ${n(y+2)}M${x} ${n(y+2)}Q${n(x+2)} ${n(y+3)} ${n(x+1)} ${n(y+4)}Q${x} ${n(y+4)} ${x} ${n(y+2)}`,4);}
function healerFrame(p,o){const c=o.culture,l=o.level;
 if(c==='sylvan'){p.out('M2.3 22Q4.3 17 3.5 11Q4.4 4.5 12 4.5Q19.6 4.5 20.5 11Q19.7 17 21.7 22',6);if(l===5)p.out('M2 16Q1.8 7 6.5 5.6M22 16Q22.2 7 17.5 5.6',7);p.detail('M3.7 10Q8 6.5 12 6.3Q16 6.5 20.3 10',5);}
 else if(c==='fungal'){cap(p,12,9.2,l===5?20:18,6.3,5);p.out('M4.7 9.2Q6.3 15 4 22M19.3 9.2Q17.7 15 20 22',6);if(l===5&&p.l){stemCap(p,3.3,22,3.8,8,5);stemCap(p,20.7,22,3.8,8,5);}}
 else if(c==='desert'||c==='dark'||c==='maritime'){p.out(`M2.6 22V10Q7 9 12 ${c==='dark'?4:5}Q17 9 21.4 10V22`,6);if(l===5){if(c==='desert')p.out('M6 22V12L12 7L18 12V22',5);else if(c==='maritime')p.out('M1.9 10L12 3.2L22.1 10',5);else moon(p,12,8,1.7,3);}p.detail(c==='maritime'?'M3.6 10Q12 14.3 20.4 10M3.6 11Q12 15.3 20.4 11':'M3.7 11Q12 14 20.3 11',5);}
 else if(c==='tropical'||c==='marsh'){p.out(c==='marsh'&&l===4?'M2.4 9.4H21.6':'M2.2 10.5L12 4L21.8 10.5',4);p.line('M4 10.5V22M20 10.5V22',6);if(l===5)p.line(p.s?'M2.5 18.5V22M21.5 18.5V22':'M2.5 18.5V22M21.5 18.5V22M2.5 18.5H8M16 18.5H21.5',6);p.detail('M3 10.5L4.5 11.5L6 10.5L7.5 11.5M16.5 11.5L18 10.5L19.5 11.5L21 10.5',4);}
 else if(c==='holy'){p.out(l===5?'M4.5 11L12 3.3L19.5 11':'M4.5 11L12 5L19.5 11',5);spire(p,3.2,l===5?5:7.5,22,2.2,6);spire(p,20.8,l===5?5:7.5,22,2.2,6);if(!p.s)sun(p,12,9.2,1.2,3,false);}
 else if(c==='mountain'||c==='infernal'){p.out('M2.3 10.5L6.4 6.7L10 7.5L12 5.2L17.6 6.7L21.7 10.5',5);p.line(l===4?'M3.8 10.5V22M20.2 10.5V22':'M2.4 22L3.8 10.5M21.6 22L20.2 10.5',7);p.detail('M2.9 19H6M18 19H21.1M3.4 15.5H5.6M18.4 15.5H20.6',6);if(c==='infernal')flame(p,12,6.1,.72,3);}
 else{p.out(c==='northern'?(l===5?'M2.3 10.5L12 3L21.7 10.5':'M2.3 10.5L12 4.4L21.7 10.5'):l===4?'M2.4 6.7H21.6V9H2.4Z':'M2.2 10.5L12 3.5L21.8 10.5',5);p.line('M3.8 9.8V22M20.2 9.8V22',6);if(l===5){p.detail('M4.8 10L12 5.2L19.2 10',5);if(c==='heartland')p.detail('M17.9 7.7V2.8H20.3V9.4',6);}if(c==='northern')p.detail('M9 3L12 5L15 3',3);}
 p.line('M2.2 22H21.8',7);
}
function healing(p,o){const l=o.level,c=o.culture;if(l===1){mortar(p,.2,.3,.98);return;}if(l===2){mortar(p,5,4.2,.78);ingredient(p,o,4.2,17,.9,5);return;}
 if(l===3){p.line('M2.3 20.7H21.7M4 20.7V22M20 20.7V22',6);mortar(p,3.2,6.1,.68);bottle(p,17.8,14,3.1,6.7);if(!p.s)ingredient(p,o,3.5,16.8,.57,5);p.detail('M3 19.6H21',5);return;}
 healerFrame(p,o);mortar(p,4.5,7.2,.65);
 const budgetHeavy=['mountain','holy','infernal'].includes(c)||l===5&&['desert','marsh','dark'].includes(c);
 if(!p.s||!budgetHeavy)bottle(p,17.3,15.2,3.2,6.7);
 if(!p.s){ingredient(p,o,4.9,19.5,.45,4);if(l===5&&p.l)bottle(p,3.5,16,2.5,5.9);}
 if(p.l){hanging(p,7.4,9.2);hanging(p,18,9.4);if(l===5)p.detail('M17 13.2H21M18.2 12V13.2M20 12V13.2',4);}
}
module.exports={families,supports:o=>families.includes(o.family),draw:(o,H)=>{const p=pen(o,H);if(o.family==='C03')sanctuary(p,o);else if(o.family==='C08')records(p,o);else healing(p,o);return p.result();}};
