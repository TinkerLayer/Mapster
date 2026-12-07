'use strict';
// CG016: water collection, drainage and manual fire response.
const families=['U01','U02','U04'],n=v=>Math.round(v*100)/100;
const circle=(x,y,r)=>`M${n(x-r)} ${y}A${r} ${r} 0 1 1 ${n(x+r)} ${y}A${r} ${r} 0 1 1 ${n(x-r)} ${y}Z`;
function transform(d,x,y,k=1){const t=d.match(/[MLHVQAZ]|-?\d*\.?\d+/g)||[];let i=0,r='';while(i<t.length){const c=t[i++];r+=c;if(c==='M'||c==='L')r+=n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k);else if(c==='H')r+=n(x+(+t[i++])*k);else if(c==='V')r+=n(y+(+t[i++])*k);else if(c==='Q')r+=n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k)+' '+n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k);else if(c==='A')r+=n(+t[i++]*k)+' '+n(+t[i++]*k)+' '+t[i++]+' '+t[i++]+' '+t[i++]+' '+n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k);}return r;}
const cost=d=>(d.match(/[LHVQAZ]/g)||[]).length;
function rough(d,o,H){if(o.adv!=='primitive'||d.includes('A'))return d;const p=H.pen((x,y)=>{let h=2166136261;for(const c of [o.family,o.culture,o.level,x,y].join('|')){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return [((h&65535)/65535-.5)*.06,((h>>>16)/65535-.5)*.06];}),t=d.match(/[MLHVQZ]|-?\d*\.?\d+/g)||[];let i=0;while(i<t.length){const c=t[i++];if(c==='M'||c==='L')p[c](+t[i++],+t[i++]);else if(c==='H'||c==='V')p[c](+t[i++]);else if(c==='Q')p.Q(+t[i++],+t[i++],+t[i++],+t[i++]);else if(c==='Z')p.Z();}return p.d;}
function pen(o,H){const els=[],queue=[],s=o.tier==='s',l=o.tier==='l',limit={s:24,m:36,l:56}[o.tier],add=(d,w,z,opt={})=>{if(d)els.push({d,w:H.W[w],depth:z,accent:false,fill:null,stroke:true,...opt});};const p={els,s,l,o,out:(d,z=0)=>add(rough(d,o,H),'ink',z),line:(d,z=0)=>add(d,'ink',z),fine:(d,z=0)=>add(d,'fine',z),key:(d,z=0)=>add(d,'fine',z,{accent:true}),mask:(d,z=0)=>add(d,'ink',z,{hide:true,stroke:false}),solid:(d,z=0)=>add(d,'ink',z,{fill:'ink',stroke:false}),detail:(d,z=0)=>{if(l&&o.adv!=='primitive')queue.push({d,w:H.W.hair,depth:z,accent:false,fill:null,stroke:true});},result:()=>{let used=els.filter(e=>!e.hide).reduce((a,e)=>a+cost(e.d),0);for(const e of queue)if(used+cost(e.d)<=limit){els.push(e);used+=cost(e.d);}return {els,tier:o.tier,accent:H.DRESS[o.culture].accent};}};p.shape=(d,z=0)=>{p.out(d,z);const closed=(d.match(/M[^M]*Z/g)||[]).join('');if(closed)p.mask(closed,z+.5);};return p;}
function leaf(p,x,y,dx,dy,z=2,detail=false){const d=`M${x} ${y}Q${n(x+dx*.1)} ${n(y+dy)} ${n(x+dx)} ${n(y+dy)}Q${n(x+dx)} ${n(y+dy*.1)} ${x} ${y}Z`;if(detail)p.detail(d,z);else p.fine(d,z);}
function flame(p,x,y,k=1,z=1){const d=transform(p.s?'M-1.8 0Q-2.4 -2 .7 -4.5Q3 -1.4 1.7 0Z':'M-1.8 0Q-2.4 -2 -1 -3.2L-.3 -1.9L.7 -4.5Q3 -1.4 1.7 0Z',x,y,k);p.shape(d,z);}
function oval(p,x,y,rx,ry,z=3){p.shape(`M${n(x-rx)} ${y}Q${x} ${n(y-ry*2)} ${n(x+rx)} ${y}Q${x} ${n(y+ry*2)} ${n(x-rx)} ${y}Z`,z);}
function cap(p,x,y,w,h,z=5){p.shape(`M${n(x-w/2)} ${y}Q${n(x-w*.35)} ${n(y-h)} ${x} ${n(y-h)}Q${n(x+w*.35)} ${n(y-h)} ${n(x+w/2)} ${y}Z`,z);}
function roof(p,o,y=7,peak=3.2,z=6){const c=o.culture;
 if(c==='sylvan')p.out(`M2.7 ${n(y+1)}Q7 ${n(peak-1)} 12 ${peak}Q17 ${n(peak-1)} 21.3 ${n(y+1)}`,z);
 else if(c==='fungal')cap(p,12,y,19,y-peak,z);
 else if(c==='mountain')p.out(`M2.7 ${n(y+1)}L6.5 ${n(peak+.9)}L10 ${n(peak+1.8)}L13.5 ${peak}L21.3 ${n(y+1)}`,z);
 else if(['desert','infernal','dark'].includes(c))p.out(c==='dark'?`M3 ${y}Q12 ${n(peak-3)} 21 ${y}`:`M2.7 ${y}H21.3`,z);
 else if(c==='northern')p.shape(`M2.7 ${y}L6.4 ${peak}H17.6L21.3 ${y}Z`,z);
 else p.out(`M2.7 ${y}L12 ${peak}L21.3 ${y}`,z);
 if(c==='tropical'||c==='marsh')p.detail(`M3.5 ${y}L5 ${n(y+1)}L6.5 ${y}L8 ${n(y+1)}L9.5 ${y}M14.5 ${y}L16 ${n(y+1)}L17.5 ${y}L19 ${n(y+1)}L20.5 ${y}`,z-1);
 else if(c==='heartland'||c==='holy')p.detail(`M4.1 ${n(y+.6)}L12 ${n(peak+1.4)}L19.9 ${n(y+.6)}`,z-1);
}
function reeds(p,x,y,h=6,z=5,detail=false){const d=`M${x} ${y}V${n(y-h)}M${x} ${y}Q${n(x-2)} ${n(y-h*.45)} ${n(x-1.8)} ${n(y-h*.8)}M${x} ${y}Q${n(x+2)} ${n(y-h*.55)} ${n(x+1.8)} ${n(y-h)}`;if(detail)p.detail(d,z);else p.fine(d,z);}
function basin(p,o,x=12,y=15.7,w=14,h=6,z=1){const c=o.culture,left=n(x-w/2),right=n(x+w/2),base=n(y+h),angular=['mountain','tropical','infernal'].includes(c),wood=['northern','marsh','maritime'].includes(c);
 if(angular){p.shape(`M${left} ${y}L${n(left+1.1)} ${base}H${n(right-1.1)}L${right} ${y}Z`,z);p.fine(`M${left} ${y}L${n(left+2)} ${n(y-1.9)}H${n(right-2)}L${right} ${y}`,z+2);}
 else{oval(p,x,y,w/2,1.9,z+2);p.shape(`M${left} ${y}Q${x} ${n(y+3.8)} ${right} ${y}V${n(base-.9)}Q${x} ${n(base+1.1)} ${left} ${n(base-.9)}Z`,z);}
 if(h<4.5)return;
 if(wood)p.detail(`M${n(left+.4)} ${n(y+3.9)}Q${x} ${n(y+5.1)} ${n(right-.4)} ${n(y+3.9)}M${n(x-w*.2)} ${n(y+2)}V${n(base-.4)}M${n(x+w*.2)} ${n(y+2)}V${n(base-.4)}`,z);
 else p.detail(`M${n(left+.5)} ${n(y+3.2)}H${n(right-.5)}M${n(x-2.7)} ${n(y+1.6)}V${n(y+3.2)}M${n(x+2.8)} ${n(y+3.2)}V${n(base-.7)}`,z);
}
function bucket(p,o,x,y,w=5.4,h=5,z=1,bail=true){const c=o.culture,jar=c==='tropical'||c==='fungal';
 if(jar){p.shape(`M${n(x+w*.25)} ${n(y+h)}Q${n(x-w*.1)} ${n(y+h*.5)} ${n(x+w*.35)} ${n(y+h*.23)}V${y}H${n(x+w*.65)}V${n(y+h*.23)}Q${n(x+w*1.1)} ${n(y+h*.5)} ${n(x+w*.75)} ${n(y+h)}Z`,z);}
 else{p.shape(`M${x} ${y}H${n(x+w)}L${n(x+w*.85)} ${n(y+h)}H${n(x+w*.15)}Z`,z);if(bail)p.out(`M${x} ${y}Q${n(x+w/2)} ${n(y-h*1.2)} ${n(x+w)} ${y}`,z+1);}
 if(!p.s)p.key(`M${n(x+w*.2)} ${n(y+h*.35)}H${n(x+w*.8)}`,z);
 p.detail(`M${n(x+w*.2)} ${n(y+h*.75)}H${n(x+w*.8)}`,z);
}
function spring(p,o){const c=o.culture;
 p.shape('M3.2 16Q12 11.2 20.8 16L19.2 21.7H4.8Z',2);p.key('M7 16Q10 14.6 13 16',1);
 if(c==='mountain'||c==='infernal')p.out('M3.3 12.6L4.2 6.7L7.2 4.4L10.1 7.8V11.7',6);
 else p.out('M3.8 12.6V9.3Q4.2 5.8 7 6Q9.8 5.8 10.2 9.3V11.7',6);
 p.out('M8.2 10.7Q12 11.4 12 14.3',3);
 if(c==='marsh'||c==='sylvan')reeds(p,19.4,14.9,5.7,5,true);
 p.detail('M4.4 18.3H6.8M16.7 19H19.9',1);
}
function well(p,o){const c=o.culture,l=o.level,covered=l===3;
 const top=covered?8.1:5.5;
 if(c==='sylvan')p.out(`M4.2 22Q5.4 16 4.7 ${top}M19.8 22Q18.6 16 19.3 ${top}`,6);else p.line(`M4.5 ${top}V22M19.5 ${top}V22`,6);
 p.line(`M4.5 ${n(top+2)}H19.5`,4);
 p.line(`M12 ${n(top+2)}V13`,5);
 bucket(p,{...o,culture:'heartland'},9.7,13,4.6,4.4,2,false);
 basin(p,o,12,16.4,15,5.4,0);
 if(covered){roof(p,o,8.1,3.2,5);if(!p.s)p.out('M19.5 18H22V21H19.5',4);}
 else p.out(`M19.5 ${n(top+2)}H21.6V${n(top+4.8)}`,4);
 if(['dark','infernal'].includes(c))p.detail('M5 15.6H8.5M15.5 15.6H19',1);
 p.detail(`M7.2 ${n(top+2)}V${n(top+3.7)}M16.8 ${n(top+2)}V${n(top+3.7)}`,3);
}
function distribution(p,o){const c=o.culture,l=o.level;
 if(l===4){const vault=c==='dark'||c==='fungal';p.shape(c==='mountain'?'M4 21.7V8L5.5 4.5H10.8L12 7.5V21.7Z':c==='sylvan'?'M4 21.7Q5.2 14 4.7 5.3Q8 3 11.3 5.3Q10.8 14 12 21.7Z':vault?'M4 21.7V6Q8 1 12 6V21.7Z':'M4 21.7V4.5H12V21.7Z',6);p.out('M12 8.8H16V11.5',4);p.key('M16 11.5Q19 12.8 18 19.3',1);basin(p,o,12,17.5,18,4.2,0);p.line('M1.9 20.5H3M21 20.5H22.1',5);p.detail('M4 7H12M7.8 4.5V7',4);return;}
 const underground=c==='desert',top=underground?11:7.8;
 p.out(`M2.2 21.7V${top}H14.8`,7);
 p.out(c==='sylvan'?`M6.7 21.7V12.8L4.4 9.8M6.7 12.8L9 9.8M12.9 21.7V12.8L10.6 9.8M12.9 12.8L15.2 9.8`:`M4.6 21.7V${n(top+5.7)}Q6.7 ${n(top+1.3)} 8.8 ${n(top+5.7)}V21.7M10.8 21.7V${n(top+5.7)}Q12.9 ${n(top+1.3)} 15 ${n(top+5.7)}V21.7`,6);
 p.shape(c==='mountain'?'M14.8 21.7V8L16.2 3.5H20.5L21.8 7V21.7Z':c==='dark'||c==='fungal'?'M14.8 21.7V5.5Q18.3 1 21.8 5.5V21.7Z':'M14.8 21.7V3.5H21.8V21.7Z',5);
 p.out('M18.3 14V16',5);p.key('M18.3 16V20.6',1);
 basin(p,o,16.3,18.4,11.8,3.3,0);
 if(!p.s||c==='sylvan')p.line(`M2.2 ${n(top+2)}H14.8`,6);
 p.detail(underground?'M3.5 9H11.4M4.2 7.2H8.4':'M4.3 6H13.8M6 7.8V9.8M11.6 7.8V9.8',6);
 if(c==='marsh'||c==='sylvan')reeds(p,3.7,21.7,6,7,true);
}
function water(p,o){if(o.level===1)spring(p,o);else if(o.level<=3)well(p,o);else distribution(p,o);}

function trench(p,o){const c=o.culture;
 p.out('M2.6 11.8H6.7L8.2 21.5H15.8L17.3 11.8H21.4',5);
 oval(p,12,12,4.6,1.3,2);
 p.shape('M4.5 4.3L5.3 3.9L10.3 12L9.5 12.4Z',1);p.shape('M8.5 12L12 10.5L13 13.7Q12 16.5 10.1 16.1Z',0);
 if(c==='sylvan'||c==='marsh')reeds(p,20.4,20.9,6.5,5,true);
 p.detail('M4.2 14.5H6M18 14.5H19.8M7.7 18.6H9.1M14.9 18.6H16.3',4);
}
function latrine(p,o){roof(p,o,8,3.7,6);p.line('M4.2 8V22M19.8 8V22',7);p.shape('M6.3 14H17.7V17H6.3Z',3);oval(p,12,14,2.8,.9,1);p.out('M8.1 17V22M15.9 17V22',5);p.detail('M5.5 9.5V13M18.5 9.5V13M8 19.5H9.5M14.5 19.5H16',5);}
function channel(p,o){const c=o.culture;
 p.shape('M2.8 10.4L6 13.6V20L2.8 16.8Z',4);p.shape('M15.2 10.4L18.4 13.6V20L15.2 16.8Z',4);p.line('M2.8 16.8H15.2L18.4 20H6',5);
 p.key('M6.7 15.8Q9.2 14.6 11.5 15.8L16.7 19.1',2);p.fine('M16.7 19.1Q19.2 21.4 22 20.3',2);
 if(c==='marsh')p.line('M6 9.1H18.4M8 9.1V14M16.4 9.1V14',3);
 if(c==='sylvan')reeds(p,20,15,6,5,true);
 p.detail('M3.8 11.4L3.8 17.8M16.2 11.4L16.2 17.8M9 17V18.3M12.7 17V18.3',3);
}
function culvert(p,o){const c=o.culture,l=o.level,right=l===5?21.5:16.9,archX=l===5?7.2:9.5,w=l===5?6.9:7.3;
 p.out(`M2.4 22V10H${right}V22`,7);
 p.shape(`M2.4 10L5.7 6.5H${n(right+1)}L${right} 10Z`,8);
 const left=n(archX-w/2),ar=n(archX+w/2);
 if(c==='mountain'||c==='infernal')p.out(`M${left} 22V16.4L${archX} 13L${ar} 16.4V22`,4);
 else p.out(`M${left} 22V16.4Q${archX} 10.2 ${ar} 16.4V22`,4);
 if(l===5){p.out('M14.8 20V15.7Q17 11.8 19.2 15.7V20',5);if(!p.s)p.line('M5.4 17V21M8.9 17V21',3);}
 p.fine(`M${n(archX-.5)} 20.5Q12.7 18.7 17.3 20.5Q19.7 22 22.1 20.5`,2);
 if(!p.s)p.key('M15.7 22Q18.2 20.7 20.3 22',2);
 if(c==='marsh')p.line(`M${left} 12.1H${ar}M${left} 12.1V19M${ar} 12.1V19`,3);
 if(c==='sylvan')reeds(p,20.6,17.2,6.4,6,true);
 p.detail(`M2.4 13H${left}M${ar} 13H${right}M3.2 17H${left}M${ar} 18.5H${right}`,6);
 p.detail(l===5?'M12 10V12M18.9 10V12M4.5 8.3H16.7':'M4.2 8.3H16M12.8 10V12',6);
}
function reedWorks(p,o){const l=o.level;p.out('M2.4 19V10H8V19',7);p.out('M3.7 19V14.3Q5.2 11 6.7 14.3V19',4);p.shape('M6.2 18H21.5V22H6.2Z',3);reeds(p,12,18,6.7,2);if(l===5){reeds(p,18,18,8.6,2);p.line('M15 18V22',3);}p.key('M7.8 20Q10.3 18.8 12.7 20',1);p.fine('M17.4 20.4Q20 22 22 20.4',1);p.detail('M2.4 12.4H3.7M6.7 12.4H8M6.2 21H21.5',5);}
function drainage(p,o){if(o.level===1)trench(p,o);else if(o.level===2)latrine(p,o);else if(o.level===3)channel(p,o);else if(o.culture==='sylvan')reedWorks(p,o);else culvert(p,o);}

function ladder(p,x,top,base,z=4){p.line(`M${x} ${top}V${base}M${n(x+3)} ${top}V${base}`,z);const count=p.s?3:4;for(let i=1;i<=count;i++)p.line(`M${x} ${n(top+(base-top)*i/(count+1))}H${n(x+3)}`,z);}
function bell(p){p.shape('M10 12.3Q10 9 12 9Q14 9 14 12.3L15 14H9Z',2);if(!p.s)p.line('M12 14V15.7',3);}
function fireStore(p,o){const l=o.level,c=o.culture;if(l===1){bucket(p,o,3.7,12.8,10.6,8.8,1,true);flame(p,18.7,20.5,1.05,2);if(c==='mountain'||c==='infernal')p.detail('M5.3 12L8.4 10.3L12.6 12',2);return;}
 roof(p,o,l===2?8.1:7.5,l===2?3.9:2.7,6);p.line(`M3.7 ${l===2?8.1:7.5}V22M20.3 ${l===2?8.1:7.5}V22`,7);
 bucket(p,o,5.7,16.4,5.5,5.6,1,true);ladder(p,15.4,l===2?10.2:10.6,22,4);
 if(l===3){p.line('M3.7 8.6H20.3',5);bell(p);}
 if(p.l)p.detail('M21.3 20V11.4Q21.3 9.5 19.6 10.2',4);
 if(c==='marsh')p.detail('M2 20.9H22M4.7 20.9V22M19.3 20.9V22',6);
 p.detail('M5.4 22H11.5',5);
}
function pumpCart(p,o){const l=o.level,c=o.culture;
 if(l===5){roof(p,o,7.1,2.7,8);p.line('M2.2 7.1V22M21.8 7.1V22',9);}
 p.shape('M4.2 12.9H16.7V18.5H4.2Z',2);
 p.shape(circle(7.1,20.2,1.7),1);p.shape(circle(14.4,20.2,1.7),1);
 if(p.s)p.line('M6 6.7L18.7 10',3);else p.shape('M6 6.3L18.9 9.6L18.5 10.5L5.8 7.2Z',3);
 p.line('M11.2 8.6V12.9',4);
 if(!p.s)p.shape('M9.6 9.2H12.8V12.9H9.6Z',2);
 p.out('M16.7 14.5Q21.3 12.7 21.3 16.5Q21.3 18.3 18.9 18.3',3);
 flame(p,19.7,21.5,.65,1);
 if(l===5&&p.l)ladder(p,2.8,9.8,19.5,6);
 if(p.l)p.detail('M4.2 15.6H16.7M7.1 19.2V21.2M14.4 19.2V21.2M18.7 10V11.5',1);
}
function firewatch(p,o){if(o.level<=3)fireStore(p,o);else pumpCart(p,o);}
module.exports={families,supports:o=>families.includes(o.family),draw:(o,H)=>{const p=pen(o,H);if(o.family==='U01')water(p,o);else if(o.family==='U02')drainage(p,o);else firewatch(p,o);return p.result();}};
