'use strict';
// CG015: sacred construction, records and remedies. Existing renderer/pens/masks only.
const families=['C03','C08','C09'],n=v=>Math.round(v*100)/100;
const circle=(x,y,r)=>`M${n(x-r)} ${y}A${r} ${r} 0 1 1 ${n(x+r)} ${y}A${r} ${r} 0 1 1 ${n(x-r)} ${y}Z`;
function transform(d,x,y,k=1){const t=d.match(/[MLHVQAZ]|-?\d*\.?\d+/g)||[];let i=0,r='';while(i<t.length){const c=t[i++];r+=c;if(c==='M'||c==='L')r+=n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k);else if(c==='H')r+=n(x+(+t[i++])*k);else if(c==='V')r+=n(y+(+t[i++])*k);else if(c==='Q')r+=n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k)+' '+n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k);else if(c==='A')r+=n(+t[i++]*k)+' '+n(+t[i++]*k)+' '+t[i++]+' '+t[i++]+' '+t[i++]+' '+n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k);}return r;}
const cost=d=>(d.match(/[LHVQAZ]/g)||[]).length;
function rough(d,o,H){if(o.adv!=='primitive'||d.includes('A'))return d;const p=H.pen((x,y)=>{let h=2166136261;for(const c of [o.family,o.culture,o.level,x,y].join('|')){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return [((h&65535)/65535-.5)*.06,((h>>>16)/65535-.5)*.06];}),t=d.match(/[MLHVQZ]|-?\d*\.?\d+/g)||[];let i=0;while(i<t.length){const c=t[i++];if(c==='M'||c==='L')p[c](+t[i++],+t[i++]);else if(c==='H'||c==='V')p[c](+t[i++]);else if(c==='Q')p.Q(+t[i++],+t[i++],+t[i++],+t[i++]);else if(c==='Z')p.Z();}return p.d;}
function pen(o,H){const els=[],queue=[],s=o.tier==='s',l=o.tier==='l',limit={s:24,m:36,l:56}[o.tier],add=(d,w,z,opt={})=>{if(d)els.push({d,w:H.W[w],depth:z,accent:false,fill:null,stroke:true,...opt});};const p={els,s,l,o,out:(d,z=0)=>add(rough(d,o,H),'ink',z),line:(d,z=0)=>add(d,'ink',z),fine:(d,z=0)=>add(d,'fine',z),key:(d,z=0)=>add(d,'fine',z,{accent:true}),mask:(d,z=0)=>add(d,'ink',z,{hide:true,stroke:false}),solid:(d,z=0)=>add(d,'ink',z,{fill:'ink',stroke:false}),detail:(d,z=0)=>{if(l&&o.adv!=='primitive')queue.push({d,w:H.W.hair,depth:z,accent:false,fill:null,stroke:true});},result:()=>{let used=els.filter(e=>!e.hide).reduce((a,e)=>a+cost(e.d),0);for(const e of queue)if(used+cost(e.d)<=limit){els.push(e);used+=cost(e.d);}return {els,tier:o.tier,accent:H.DRESS[o.culture].accent};}};p.shape=(d,z=0)=>{p.out(d,z);const closed=(d.match(/M[^M]*Z/g)||[]).join('');if(closed)p.mask(closed,z+.5);};return p;}
function leaf(p,x,y,dx,dy,z=2,detail=false){const d=`M${x} ${y}Q${n(x+dx*.1)} ${n(y+dy)} ${n(x+dx)} ${n(y+dy)}Q${n(x+dx)} ${n(y+dy*.1)} ${x} ${y}Z`;if(detail)p.detail(d,z);else p.fine(d,z);}
function flame(p,x,y,k=1,z=1){const d=transform(p.s?'M-1.8 0Q-2.4 -2 .7 -4.5Q3 -1.4 1.7 0Z':'M-1.8 0Q-2.4 -2 -1 -3.2L-.3 -1.9L.7 -4.5Q3 -1.4 1.7 0Z',x,y,k);p.shape(d,z);}
function altar(p,o,x=12,y=20,w=8){const l=o.level,c=o.culture,h=l===1?3:2.5,left=n(x-w/2),right=n(x+w/2);
 p.shape(`M${left} ${n(y-h)}H${right}V${y}H${left}Z`,0);
 if(c==='holy'&&o.method==='rich'){p.shape(circle(x,n(y-h-3.2),p.s?3.3:3.6),3);if(!p.s)p.key(`M${n(x-2.4)} ${n(y-h-4.7)}Q${x} ${n(y-h-6)} ${n(x+2.4)} ${n(y-h-4.7)}`,2);}
 if(['infernal','dark','holy'].includes(c))flame(p,x,n(y-h),p.s?.52:.65,1);
 else{p.line(`M${x} ${n(y-h)}V${n(y-h-4.5)}`,1);if((c==='heartland'||c==='maritime')&&!p.s)p.line(`M${n(x-1.8)} ${n(y-h-2.3)}H${n(x+1.8)}`,1);}
 if(!p.s)p.key(`M${n(x-1.4)} ${n(y-h+1.2)}H${n(x+1.4)}`,0);
}
function stone(p,c){const angular=['mountain','northern','infernal'].includes(c);p.shape(angular?'M7.1 21V6.2L10 3.4H16.9V21Z':'M7.2 21V7Q7.2 3.3 12 3.3Q16.8 3.3 16.8 7V21Z',3);
 if(c==='northern')p.fine('M10.4 8.5V17M10.4 10L14 12.5L10.4 15',1);else if(c==='mountain')p.fine('M10.2 8.7L12 6.8L13.8 8.7M12 6.8V14.7',1);else p.fine('M12 8V16M9.5 11H14.5',1);
 p.line('M5 22H19',5);
}
function chapel(p,o){const l=o.level,c=o.culture,holy=c==='holy',sea=c==='maritime',side=l>=4;
 if(l===1){if(holy){altar(p,o,12,21,10);if(!p.s)p.detail('M4.2 21H19.8',4);}else stone(p,c);return;}
 if(l===2){p.out(holy?'M3.5 21.5V9Q6.5 5 12 2.9Q17.5 5 20.5 9V21.5':'M3.5 21.5V8L12 3L20.5 8V21.5',6);altar(p,o,12,21,8.5);if(!p.s)p.detail('M4 10L6.4 7M20 10L17.6 7',5);return;}
 const right=side?17.4:20.3,left=3.7,peak=n((left+right)/2),top=l===5?6:7.8;
 p.shape(`M${left} 21.5V${top}L${peak} ${n(top-4.2)}L${right} ${top}V21.5Z`,6);
 if(side){const d=holy?`M17.4 21.5V4.8L19.7 1.8L22 4.8V21.5Z`:`M17.4 21.5V4.3H22V21.5Z`;p.shape(d,4);if(!p.s){p.out('M18.6 7.7V5.5Q19.7 3.9 20.8 5.5V7.7Z',3);p.detail('M17.4 9.5H22',3);}}
 if(l===5&&!(holy&&o.method==='rich'&&p.s)){if(p.s)p.line('M2 12.2V21.5M15.8 11.2V21.5',7);else p.out('M1.8 21.5V12.2L3.7 10.5M15.8 21.5V11.2L17.4 10',7);}
 if(holy){p.out(`M${n(peak-3.5)} 21.5V12.8Q${peak} 6.7 ${n(peak+3.5)} 12.8V21.5`,4);altar(p,o,peak,21,7.2);}
 else{p.out(`M${n(peak-2.4)} 21.5V15Q${peak} 11.3 ${n(peak+2.4)} 15V21.5`,3);if(p.l)p.fine(`M${peak} ${n(top+.3)}V${n(top-2.6)}M${n(peak-1.4)} ${n(top-1)}H${n(peak+1.4)}`,3);}
 if(sea){p.fine('M3.2 22.3Q5 21.4 6.8 22.3Q8.6 23.2 10.4 22.3',8);}else if(!p.s)p.detail(`M${left} 10.6H${right}M4.9 13H6.5M13.7 13H15.3`,5);
}
function grove(p,o){const l=o.level;
 if(l===1){p.shape('M3.3 11Q1.5 7 6.5 6Q5.7 1.8 11 3Q15 1.8 16.5 5Q21.5 4.3 21 9Q20 12.1 15.5 11Q12 13.2 8 11Z',5);p.out('M9.8 11V19.5L7.7 22M14.2 11V19.5L16.3 22M9.8 16L7.2 13M14.2 15L17 12',4);return;}
 const y=l===2?5.8:l===3?4.1:2.5;
 p.out(`M3 22Q5 17 3.7 10Q4.7 ${n(y+1)} 12 ${y}Q19.3 ${n(y+1)} 20.3 10Q19 17 21 22`,6);
 if(!p.s)p.out(`M5.1 21.4Q7 16 5.5 10.3Q7 ${n(y+2.4)} 12 ${n(y+1.6)}Q17 ${n(y+2.4)} 18.5 10.3Q17 16 18.9 21.4`,6);
 if(l>=3){p.line('M2.1 15L4.2 12.4M21.9 15L19.8 12.4',6);if(l>=4)p.out('M7.3 21.5Q9.7 19.7 12 19.7Q14.3 19.7 16.7 21.5',5);}
 if(l===5)p.out('M1.9 22V12Q2.2 7.5 5.4 6M22.1 22V12Q21.8 7.5 18.6 6',7);
 altar(p,o,12,l>=4?19.4:21,7.2);
 for(const [x,y,dx,dy]of [[4.4,11,-2,-2.5],[19.6,11,2,-2.5],[7.4,5.2,-1.2,-2.4],[16.6,5.2,1.2,-2.4]])leaf(p,x,y,dx,dy,5,true);
}
function ancestors(p,o){const l=o.level;if(l===1){stone(p,'mountain');return;}
 p.out(l===2?'M2.4 22L2.8 11L6.5 4.8L12 3.7L18.7 6L21.6 14V22':'M1.9 22L3.4 9.3L7 4.2L17.5 3.3L21.1 8.4L22.1 22',8);
 const top=l===2?9.5:l===3?8:l===4?6.5:5.5;
 p.shape(`M5.3 21.5V${top}H18.7V21.5Z`,6);
 if(l>=3)p.line(`M4.2 ${n(top-.8)}H19.8M7 ${top}V21.5M17 ${top}V21.5`,5);
 if(l>=4)p.line('M4 22H20',4);
 altar(p,o,12,21,7.8);
 if(l===5&&!p.s)p.out('M2.9 13.7H5.3M18.7 13.7H21.1M3.7 10.3H5.3M18.7 10.3H20.3',7);
 p.detail(`M5.3 ${n(top+3)}H7M17 ${n(top+3)}H18.7M8.6 ${n(top-1.6)}L10.2 ${n(top-.8)}M13.8 ${n(top-.8)}L15.4 ${n(top-1.6)}`,4);
}
function stave(p,o){const l=o.level;if(l===1){stone(p,'northern');return;}
 if(l===2){p.out('M4 22V9L12 3.2L20 9V22',6);altar(p,o,12,21,8);return;}
 const top=l===5?2.2:l===4?3.5:5.2;
 p.shape(`M5.2 21.5V12.3H18.8V21.5Z`,6);
 p.out(`M3.2 13L12 7.3L20.8 13M5.3 9.4L12 ${top}L18.7 9.4`,4);
 if(l>=4){p.line('M8 7.7V4.8M16 7.7V4.8',5);if(l===5)p.out('M1.9 21.5V16.1L5.2 13.5M22.1 21.5V16.1L18.8 13.5',7);}
 p.out('M9 21.5V16L12 13.6L15 16V21.5',3);
 if(!p.s)p.fine('M6.8 13V21M17.2 13V21M5.3 9.4L4.1 8M18.7 9.4L19.9 8',4);
 p.detail('M10.2 17.6L13.8 20M13.8 17.6L10.2 20',2);
}
function domed(p,o){const l=o.level;if(l===1){p.out('M4 17Q12 12 20 17Q12 22 4 17Z',3);p.shape('M10 15.6V5.4H14V15.6Z',5);p.fine('M7 20.6Q12 22 17 20.6',2);return;}
 const left=l>=4?5.5:3.7,right=24-left,top=l===2?10.2:9.1;
 p.shape(`M${left} ${top}Q${left} 2.8 12 2.8Q${right} 2.8 ${right} ${top}Z`,6);
 p.out(`M${left} ${top}V21.5M${right} ${top}V21.5`,7);
 if(l===2)altar(p,o,12,21,8);else p.out('M8.4 20V14.4Q12 8.5 15.6 14.4V20',5);
 if(l>=4){p.out('M1.9 21.5V13H5.5M22.1 21.5V13H18.5',8);if(l===5){if(p.s)p.line('M2.7 16V21.5M21.3 16V21.5',7);else p.out('M2.8 21.5V16.5Q4.1 14 5.4 16.5M21.2 21.5V16.5Q19.9 14 18.6 16.5',7);}}
 if(l>=3)p.shape('M8.3 21Q12 19.2 15.7 21Q12 23 8.3 21Z',1);
 p.detail('M8.2 8.5Q12 6.4 15.8 8.5M4.1 12H5.4M18.6 12H19.9',5);
}
function pyramid(p,o){const l=o.level;if(l===1){p.shape('M5.5 16H18.5V21.5H5.5Z',2);flame(p,12,16,.9,1);return;}
 const tiers=l===2?1:l===3?2:l===4?3:4,top=9.4,start=8.8,step=p.s?1.45:1.55,height=(21.6-top)/tiers;
 let d=`M${start} ${top}H${24-start}`;for(let i=1;i<=tiers;i++)d+=`V${n(top+height*i)}H${n(24-start+step*i)}`;d+=`H${n(start-step*tiers)}`;for(let i=tiers-1;i>=0;i--)d+=`V${n(top+height*i)}H${n(start-step*i)}`;d+='Z';p.shape(d,6);
 if(l===2){p.out('M7 9.4V6.6L12 3.6L17 6.6V9.4',4);}
 else{p.out('M8.8 9.4V4.8H15.2V9.4',4);if(!p.s)p.line('M7.3 4.8H16.7',3);}
 if(!p.s)flame(p,12,8.7,.47,2);
 p.line(`M10.7 ${top}V21.6M13.3 ${top}V21.6`,2);
 if(p.l)for(let i=1;i<tiers*2;i++)p.detail(`M10.7 ${n(top+(21.6-top)*i/(tiers*2))}H13.3`,1);
}
function fen(p,o){const l=o.level;if(l===1){p.shape('M3.7 17Q12 12.8 20.3 17Q12 21.2 3.7 17Z',4);p.line('M6 16L4.6 6M7 16L8 4M17 16L16 6M18 16L19.4 8',3);p.fine('M8.2 20.6Q12 22 15.8 20.6',3);return;}
 const top=l===2?7.7:l===3?6.5:5.2;
 p.shape(`M3 ${n(top+4)}L6.8 ${top}H17.2L21 ${n(top+4)}Z`,6);
 p.line(`M4.5 ${n(top+4)}V20M19.5 ${n(top+4)}V20`,7);
 if(l>=3){p.out('M1.9 22Q5 18 7.1 19.7H16.9Q19 18 22.1 22',8);p.line('M4 20H20',6);}
 if(l>=4)p.line('M9.2 21.1H14.8M8.3 22.4H15.7',4);
 if(l===5)p.out('M2 20V14.6L4.5 12.7M22 20V14.6L19.5 12.7',6);
 altar(p,o,12,l>=3?19.7:21,7);
 p.detail(`M4.1 ${n(top+4)}L5.2 ${n(top+5)}L6.3 ${n(top+4)}M17.7 ${n(top+4)}L18.8 ${n(top+5)}L19.9 ${n(top+4)}`,5);
}
function vigil(p,o){const c=o.culture,l=o.level;if(l===1){altar(p,o,12,21,11);return;}
 const top=c==='dark'?(l===2?3.7:2.5):(l===2?6.4:5.2),roof=c==='dark'?`M3 10Q6 5.3 12 ${top}Q18 5.3 21 10Z`:`M2.8 9.5L6 ${top}H18L21.2 9.5Z`;
 p.shape(roof,6);p.line('M4 10V21.5M20 10V21.5',7);
 if(l>=3)p.out(c==='dark'?'M6.3 21.5V12.2Q12 5.5 17.7 12.2V21.5':'M6.3 21.5V11.7H17.7V21.5',5);
 if(l>=4){p.line('M2.4 12.2V21.5M21.6 12.2V21.5',7);p.line('M3.1 22H20.9',4);}
 if(l===5){if(p.s)p.line('M2.4 12.2V5.5M21.6 12.2V5.5',7);else p.shape(c==='dark'?'M1.8 12V5L3 2.6L4.2 5V12Z':'M1.8 12V4H4.2V12Z',7);if(!p.s)p.shape(c==='dark'?'M19.8 12V5L21 2.6L22.2 5V12Z':'M19.8 12V4H22.2V12Z',7);}
 altar(p,o,12,21,8.2);
 if(l>=3&&p.l){flame(p,7.1,16.8,.33,3);flame(p,16.9,16.8,.33,3);}
 p.detail('M5 10.8H6.7M17.3 10.8H19M5 18.3H6.3M17.7 18.3H19',5);
}
function hollow(p,o){const l=o.level;if(l===1){p.shape('M5 12Q6.4 3 12 3Q17.6 3 19 12Z',5);p.out('M10 12V20.5H14V12',4);p.shape('M6 21.5H18V22.3H6Z',3);return;}
 const top=l===2?4:l===3?2.8:1.9;
 p.shape(`M2.4 10Q4 ${top} 12 ${top}Q20 ${top} 21.6 10Q12 7.8 2.4 10Z`,6);p.out('M4.3 9.7Q5.5 16 3.3 22M19.7 9.7Q18.5 16 20.7 22',7);
 if(l>=3)p.out('M7.1 21.5V14Q12 7.9 16.9 14V21.5',5);
 if(l===4)p.fine('M2 18.3Q2 14.5 5 17M22 18.3Q22 14.5 19 17',4);
 if(l===5){p.shape('M1.9 16Q2.6 10.8 5.1 10.8Q7.6 10.8 8.3 16Z',4);p.shape('M15.7 16Q16.4 10.8 18.9 10.8Q21.4 10.8 22.1 16Z',4);if(!p.s)p.line('M2.8 16V22M21.2 16V22',5);}
 altar(p,o,12,21,7.8);
 p.detail('M5.6 9L8.2 5.8M9 8.4L10.5 4.4M18.4 9L15.8 5.8M15 8.4L13.5 4.4',5);
}
function sanctuary(p,o){const c=o.culture;if(['heartland','holy','maritime'].includes(c))chapel(p,o);else if(c==='sylvan')grove(p,o);else if(c==='mountain')ancestors(p,o);else if(c==='northern')stave(p,o);else if(c==='desert')domed(p,o);else if(c==='tropical')pyramid(p,o);else if(c==='marsh')fen(p,o);else if(c==='fungal')hollow(p,o);else vigil(p,o);}

function jar(p,x,y,w,h,z=3){const d=`M${n(x+w*.3)} ${n(y+h)}Q${n(x-w*.1)} ${n(y+h*.65)} ${n(x+w*.3)} ${n(y+h*.3)}V${y}H${n(x+w*.7)}V${n(y+h*.3)}Q${n(x+w*1.1)} ${n(y+h*.65)} ${n(x+w*.7)} ${n(y+h)}Z`;p.shape(d,z);if(!p.s)p.detail(`M${n(x+w*.25)} ${n(y+h*.18)}H${n(x+w*.75)}`,z-.5);}
function openBook(p,o,y=7,b=17){const c=o.culture,clay=c==='infernal',fold=c==='tropical',board=c==='northern',scroll=['desert','fungal'].includes(c),unit=Math.min(1,(b-y)/9),dy=v=>n(y+v*unit);let d;
 if(clay)d=`M3.5 ${y}Q12 ${n(y-1.7)} 20.5 ${y}V${b}Q12 ${n(b-1)} 3.5 ${b}Z`;
 else if(fold||board)d=p.s?`M3 ${y}L12 ${n(y+1.2)}L21 ${y}V${b}L12 ${n(b+1.2)}L3 ${b}Z`:`M3 ${y}L8 ${n(y-.8)}L12 ${n(y+1.2)}L16 ${n(y-.8)}L21 ${y}V${b}L16 ${n(b-.8)}L12 ${n(b+1.2)}L8 ${n(b-.8)}L3 ${b}Z`;
 else d=`M3 ${y}Q8 ${n(y-2)} 12 ${n(y+.8)}Q16 ${n(y-2)} 21 ${y}V${b}Q16 ${n(b-2)} 12 ${n(b+.8)}Q8 ${n(b-2)} 3 ${b}Z`;
 p.shape(d,1);p.line(`M12 ${n(y+(clay?0:fold||board?1.2:.8))}V${n(b+(clay?-.4:fold||board?1.2:.8))}`,0);
 if(scroll&&!p.s)p.fine(`M3 ${y}Q1.3 ${n(y+1)} 3 ${n(y+2.2)}M21 ${y}Q22.7 ${n(y+1)} 21 ${n(y+2.2)}`,0);
 if(!p.s)p.key(`M5.4 ${dy(3.2)}H9.4`,0);
 if(p.l){if(board)p.detail(`M6.1 ${dy(2.3)}V${n(b-1.7)}M6.1 ${dy(3.4)}L8.4 ${dy(5)}L6.1 ${dy(6.5)}M15.2 ${dy(3)}H18.1M15.2 ${dy(5)}H18.1`,0);else if(c==='maritime')p.detail(`M5.2 ${dy(4)}Q8 ${dy(1.8)} 10 ${dy(5)}M15.4 ${dy(2.9)}V${dy(6)}M13.9 ${dy(4.4)}H16.9`,0);else p.detail(`M5.4 ${dy(5.1)}H9.4M5.4 ${dy(7)}H9.4M14.6 ${dy(3.2)}H18.6M14.6 ${dy(5.1)}H18.6M14.6 ${dy(7)}H17.8`,0);}
}
function chest(p,o){const c=o.culture;if(c==='fungal'){jar(p,14,6,7.3,15,3);p.shape('M3 11H13.1V21H3Z',0);if(!p.s)p.key('M5.1 14H10.9',0);p.detail('M5.1 17H10M5.1 19H10.9',0);return;}
 p.shape(c==='sylvan'?'M3.4 12.5Q12 10.5 20.6 12.5V21H3.4Z':'M3.4 12.5H20.6V21H3.4Z',2);
 p.out('M3.4 12.5L5.6 7H18.4L20.6 12.5',4);
 p.shape('M6.2 6.1H15.8V14.4H6.2Z',1);p.fine('M9.1 7.7V12.8M12.9 7.7V12.8',0);
 if(!p.s)p.key('M10.2 16.7H13.8V18.6H10.2Z',0);
 p.detail(c==='northern'?'M8.8 9.3L10.5 10.7M14.5 9.3L12.8 10.7':c==='mountain'||c==='infernal'?'M4.6 15.6H8M16 15.6H19.4':'M4.8 19.6H19.2',1);
}
function shelfRecords(p,o,y){const c=o.culture;
 if(c==='fungal'){if(p.s)p.out(`M6 ${n(y-5)}V${n(y-3.5)}Q3.8 ${n(y-1)} 6 ${y}H9Q11.2 ${n(y-1)} 9 ${n(y-3.5)}V${n(y-5)}Z`,6);else{jar(p,5,y-5.8,4.4,5.8,6);jar(p,14.5,y-5.8,4.4,5.8,6);}}
 else if(c==='desert'){p.out(`M5.5 ${n(y-5.3)}V${y}M9.2 ${n(y-4.1)}V${y}M14.8 ${n(y-5.3)}V${y}M18.5 ${n(y-4.1)}V${y}`,6);p.detail(`M5 ${n(y-5.3)}H6M14.3 ${n(y-5.3)}H15.3`,5);}
 else if(c==='infernal'){p.shape(`M5.1 ${n(y-5.2)}H9.4V${y}H5.1Z`,6);if(!p.s)p.shape(`M14.6 ${n(y-5.2)}H18.9V${y}H14.6Z`,6);}
 else if(p.s)p.line(`M5.7 ${n(y-4.8)}V${y}M9.7 ${n(y-3.7)}V${y}M14.3 ${n(y-4.8)}V${y}M18.3 ${n(y-3.7)}V${y}`,6);
 else{p.shape(`M5.2 ${n(y-5.2)}H9.3V${y}H5.2Z`,6);p.shape(`M14.7 ${n(y-5.2)}H18.8V${y}H14.7Z`,6);p.detail(`M6 ${n(y-4.3)}H8.5M15.5 ${n(y-4.3)}H18`,5);}
}
function records(p,o){const l=o.level,c=o.culture;if(l===1){chest(p,o);return;}if(l>=4){const arc=c==='fungal'||c==='sylvan',point=c==='dark';p.out(arc?'M2.4 22V6Q12 -1.2 21.6 6V22':point?'M2.4 22V6L12 2.3L21.6 6V22':'M2.4 22V2.8H21.6V22',8);p.line('M2.4 8.5H21.6',7);shelfRecords(p,o,8.5);if(l===5){p.line('M2.4 12.4H21.6',7);p.line(p.s&&c==='fungal'?'M16.5 9.3V12.4':'M7.7 9.3V12.4M16.3 9.3V12.4',6);if(!p.s)p.detail('M3.7 9.8V12.4M20.3 9.8V12.4M10 9.7V12.4M13.9 9V12.4',6);}}
 if(l===2){openBook(p,o,7.3,19);p.line('M4.4 21.4H19.6',4);return;}
 openBook(p,o,l===3?5.8:l===5?13.2:10.1,l===3?15.6:l===5?20.2:17.8);
 p.shape(l===3?'M3 16.2L20.1 14.8L21 17.1L3.9 18.5Z':l===5?'M3 20.7H21V22H3Z':'M3 18.4H21V20.1H3Z',3);
 if(l===3)p.shape('M10.1 18H13.9V21.8H10.1Z',4);else if(l===4)p.line('M5.2 20.1V22M18.8 20.1V22',4);
 if(l===3)p.line('M7.3 22H16.7',4);
 if(!p.s&&l!==5)p.detail('M5.1 19.1H18.9',2);
}

function herb(p,o,x,y,k=1,z=4){const c=o.culture,T=d=>transform(d,x,y,k);if(c==='fungal'){p.shape(T('M-3.1 -2Q-2.5 -6.4 0 -6.4Q2.5 -6.4 3.1 -2Z'),z);p.line(T('M0 -2V1'),z);return;}p.line(T('M0 1V-6'),z);if(p.s)p.fine(T('M0 -1L-3 -4M0 -3L3 -5'),z);else{leaf(p,n(x),n(y-1*k),-3*k,-3*k,z);leaf(p,n(x),n(y-3*k),3*k,-2.7*k,z);}if(c==='northern'||c==='marsh')p.detail(T('M-1 1L-2 2.2M1 1L2 2.2'),z);}
function medicineBottle(p,x,y,w,h){p.shape(`M${n(x+w*.25)} ${n(y+h)}Q${x} ${n(y+h*.65)} ${n(x+w*.4)} ${n(y+h*.25)}V${y}H${n(x+w*.6)}V${n(y+h*.25)}Q${n(x+w)} ${n(y+h*.65)} ${n(x+w*.75)} ${n(y+h)}Z`,3);p.detail(`M${n(x+w*.25)} ${n(y+h*.65)}H${n(x+w*.75)}`,2);}
function mortar(p,o,x,y,k=1){const c=o.culture,T=d=>transform(d,x,y,k),angular=['mountain','infernal','dark'].includes(c),wood=c==='northern';
 p.fine(T('M4.7 13.4Q11.5 10.6 18.3 13.4'),4);
 p.shape(T('M10.8 15.7L16.9 5Q17.8 3.8 19 4.8Q20.2 5.8 19.2 6.9L13.3 17Z'),2);
 const d=angular?'M4.7 13.4Q11.5 16.2 18.3 13.4L16.2 19L11.5 20.7L6.8 19Z':wood?'M4.7 13.4Q11.5 16.2 18.3 13.4L16.9 20H6.1Z':'M4.7 13.4Q11.5 16.2 18.3 13.4Q17.5 20.7 11.5 20.7Q5.5 20.7 4.7 13.4Z';p.shape(T(d),0);
 if(!p.s)p.key(T('M9.8 17.8Q11.5 18.5 13.2 17.8'),0);
 if(o.level===2)p.line(T('M8 21.8H15'),3);
 if(p.l){if(wood)p.detail(T('M5.8 17.3Q11.5 19.4 17.2 17.3M8.4 15.2V19.4M14.6 15.2V19.4'),0);else if(angular)p.detail(T('M7.7 16.2L9 18.8M15.3 16.2L14 18.8'),0);else p.detail(T('M7.8 16.6Q8.6 18.5 10.1 18.9'),0);}
}
function healing(p,o){const l=o.level,c=o.culture;if(l<=2){mortar(p,o,.2,.4,l===1?.94:1);if(l===2)herb(p,o,5.5,11.5,.85,5);return;}
 const k=.82,yy=n(20-20.7*k);mortar(p,o,.2,yy,k);
 p.line(l===5&&p.s?'M3.2 20H21.5':'M3.2 20H21.5M4.8 20V22.2M20.2 20V22.2',5);
 if(l===3)medicineBottle(p,18,12,3.8,8);
 if(l===4){medicineBottle(p,17.7,3.4,4.5,7.3);p.line('M16.9 10.7H22',7);herb(p,o,5.7,11.3,p.s?.65:.85,5);if(!p.s)medicineBottle(p,18,12,3.8,8);}
 if(l===5){p.out(c==='sylvan'||c==='fungal'?'M2.2 20V6Q12 -1.2 21.8 6V20':'M2.2 20V2.8H21.8V20',8);p.line('M2.2 9.1H21.8',7);if(p.s)p.shape('M5 3.8H8.7V9.1H5Z M15.3 3.8H19V9.1H15.3Z',5);else{medicineBottle(p,4.4,3.5,5,5.6);medicineBottle(p,14.6,3.5,5,5.6);if(p.l)medicineBottle(p,18,12,3.8,8);}p.detail('M3.3 11.8H5.9M3.3 13.2H5.9',4);}
}
module.exports={families,supports:o=>families.includes(o.family),draw:(o,H)=>{const p=pen(o,H);if(o.family==='C03')sanctuary(p,o);else if(o.family==='C08')records(p,o);else healing(p,o);return p.result();}};
