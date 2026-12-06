'use strict';
// CG014: a trading surface/awning, an open balance, and a craft credential.
const families=['C01','C02','C04'],n=v=>Math.round(v*100)/100;
const disc=(x,y,r)=>`M${n(x-r)} ${y}A${r} ${r} 0 1 1 ${n(x+r)} ${y}A${r} ${r} 0 1 1 ${n(x-r)} ${y}Z`;
function rough(d,o,H){if(o.adv!=='primitive'||d.includes('A'))return d;const p=H.pen((x,y)=>{let h=2166136261;for(const c of [o.family,o.culture,o.level,x,y].join('|')){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return [((h&65535)/65535-.5)*.07,((h>>>16)/65535-.5)*.07];}),t=d.match(/[MLHVQZ]|-?\d*\.?\d+/g)||[];let i=0;while(i<t.length){const c=t[i++];if(c==='M'||c==='L')p[c](+t[i++],+t[i++]);else if(c==='H'||c==='V')p[c](+t[i++]);else if(c==='Q')p.Q(+t[i++],+t[i++],+t[i++],+t[i++]);else if(c==='Z')p.Z();}return p.d;}
function pen(o,H){const els=[],s=o.tier==='s',l=o.tier==='l',add=(d,w,z,opt={})=>{if(d)els.push({d,w:H.W[w],depth:z,accent:false,fill:null,stroke:true,...opt});};const p={els,s,l,out:(d,z=0)=>add(rough(d,o,H),'ink',z),line:(d,z=0)=>add(d,'ink',z),fine:(d,z=0)=>add(d,'fine',z),key:(d,z=0)=>add(d,'fine',z,{accent:true}),mask:(d,z=0)=>add(d,'ink',z,{hide:true,stroke:false}),detail:(d,z=0)=>{if(l&&o.adv!=='primitive')add(d,'hair',z);},result:()=>({els,tier:o.tier,accent:H.DRESS[o.culture].accent})};p.shape=(d,z=0)=>{p.out(d,z);p.mask(d,z+.5);};return p;}
const wood=['heartland','northern','sylvan','marsh'],stone=['mountain','dark','infernal','holy'];
function roof(c,l){const y=l<4?5.5:3.7,b=l<4?10:8.5;
 if(c==='fungal')return `M3 ${b}Q4 ${y-2.1} 12 ${y-2.1}Q20 ${y-2.1} 21 ${b}Q12 ${b+1.4} 3 ${b}Z`;
 if(c==='sylvan')return `M3 ${b}Q6 ${y-1.5} 12 ${y}Q18 ${y-1.5} 21 ${b}Q12 ${b-1.5} 3 ${b}Z`;
 if(c==='desert')return l<4?`M3 ${b}L5 ${y}Q12 ${y+2.4} 19 ${y}L21 ${b}Z`:`M3 ${b}Q3 ${y-1} 12 ${y-1}Q21 ${y-1} 21 ${b}Z`;
 if(c==='dark')return `M3 ${b}Q7 ${y-.2} 12 ${y-1.5}Q17 ${y-.2} 21 ${b}Z`;
 if(c==='mountain'||c==='infernal')return `M3 ${b}L5 ${y}H19L21 ${b}Z`;
 if(c==='tropical')return `M3 ${b}L12 ${y-2}L21 ${b}Z`;
 if(l>=4||c==='maritime'||c==='holy')return `M3 ${b}L12 ${y-1.2}L21 ${b}Z`;
 return `M3 ${b}L5 ${y}H19L21 ${b}Z`;
}
function wares(p,o,y,wide=false){if(p.s){p.shape(`M8 ${y}Q8 ${y-3.5} 10.5 ${y-3.5}Q13 ${y-3.5} 13 ${y}Z`,1);return;}
 p.shape(`M6.6 ${y}L7 ${y-3}H10.8L11.2 ${y}Z`,1);
 p.shape(`M14 ${y}V${y-2.5}H17.6V${y}Z`,1);
 if(p.l){p.fine(`M7.2 ${y-1.7}H10.6`,0);p.detail(`M14.6 ${y-2}L17 ${y-.5}`,0);if(wide)p.detail(`M18.6 ${y}V${y-1.4}`,0);}
}
function market(p,o){const c=o.culture,l=o.level,raised=c==='marsh',counter=l===1?19:l<4?16.6:16.8;
 if(l===1){p.shape('M3.7 18L5.7 15H19L21 18L19 21H3.7Z',5);
  p.shape(p.s?'M6.2 17.6Q4.2 12.5 8 9.5L7.5 6.5H11.7L11.2 9.5Q15 12.5 13 17.6Z':'M6.2 17.6Q4 12.5 8 9.2L7.5 6.2Q9.6 5.4 11.7 6.2L11.2 9.2Q15.2 12.5 13 17.6Z',1);
  p.shape('M15 17.6V11.8H20V17.6Z',1);
  if(!p.s){p.fine('M8 9.2H11.2',0);p.key('M8.8 13.6V15.6',0);}
  if(p.l){p.detail('M15.5 12.5L19.5 16.9',0);p.detail(c==='sylvan'||c==='marsh'?'M5.5 19.4H18.7M7 19.4V20.4M10 19.4V20.4M13 19.4V20.4M16 19.4V20.4':'M5.5 19.5H18.5',4);}return;}
 if(l===5){
  p.line('M3.8 8.5V21.2M12 10V21.2M20.2 8.5V21.2',5);
  p.out('M3.8 12Q7.9 5 12 12Q16.1 5 20.2 12',4);
  p.shape(roof(c,l),3);
  if(p.s){p.shape('M4.5 17H19.5V19.8H4.5Z',1);p.fine('M12 17V19.8',0);}
  for(const [x,r]of [[4.5,11.5],[12.5,19.5]]){if(!p.s)p.shape(`M${x} 17H${r}V19.8H${x}Z`,1);const a=n(x+1.7),b=n(r-1.2);p.shape(`M${a} 17V13.8H${b}V17Z`,2);}
  p.line(raised?'M3 21.2H21M5 21.2V22.2M19 21.2V22.2':'M3 21.2H21M2.7 22.4H21.3',6);
  if(!p.s){p.key('M6.9 18.5H9.1M14.9 18.5H17.1',0);p.fine('M3.8 12H20.2',4);}
  if(p.l){p.detail(c==='tropical'?'M6 7L7.2 8.2M9 5.1L10 8.2M13 3.6L13.6 8.2M16.7 5.5L16.8 8.2':c==='fungal'?'M7 7.2Q12 5.9 17 7.2':c==='sylvan'?'M6 7L8 5M18 7L16 5':'M6 14.4L9.5 16.2M14 14.4L17.5 16.2',2);if(o.adv==='advanced')p.detail('M3.8 20.5H20.2',4);}
  return;
 }
 const bottom=raised?20.3:21.3,roofbottom=l<4?10:8.5;
 p.line(`M4.5 ${roofbottom}V${bottom}M19.5 ${roofbottom}V${bottom}`,5);
 if(l>=4&&!p.s){p.shape(`M3.5 ${roofbottom}H5.3V${bottom}H3.5Z`,4);p.shape(`M18.7 ${roofbottom}H20.5V${bottom}H18.7Z`,4);}
 p.shape(roof(c,l),3);
 if(l<4&&c!=='fungal'&&c!=='sylvan'){p.fine(p.s?'M3 10Q7.5 12 12 10Q16.5 12 21 10':'M3 10Q6 12.4 9 10Q12 12.4 15 10Q18 12.4 21 10',2);}
 wares(p,o,counter,l>=4);
 p.shape(`M4.5 ${counter}H19.5V19.7H4.5Z`,1);
 if(l===2)p.line('M7 19.7V21.4M17 19.7V21.4',3);
 if(l>=3){if(p.s)p.line('M12 16.6V19.7',0);else p.fine('M10 16.8V19.7M15 16.8V19.7',0);}
 if(l===3)p.line('M4.5 21.4H19.5',6);
 if(l>=4)p.line(raised?'M3 20.3H21M5 20.3V22M19 20.3V22':'M3 21.3H21',6);
 if(l===5){p.line('M2.7 22.2H21.3',7);if(!p.s){p.fine('M6.1 9.6V13.1M17.9 9.6V13.1',5);p.out('M6.1 10Q12 7.1 17.9 10',5);}}
 if(p.l){if(c==='holy')p.detail(l<4?'M7 6.3L5.5 9.4M12 6.7V9.4M17 6.3L18.5 9.4':'M7 5.4L6 7.8M12 3.4V7.8M17 5.4L18 7.8',2);else if(c==='tropical')p.detail(l<4?'M6 8.4L7.2 9.7M9 6.4L10 9.7M13 5.2L13.6 9.7M16.7 7.1L16.8 9.7':'M6 7L7.2 8.2M9 5.1L10 8.2M13 3.6L13.6 8.2M16.7 5.5L16.8 8.2',2);else if(c==='fungal')p.detail(`M7 ${roofbottom-1.3}Q12 ${roofbottom-2.6} 17 ${roofbottom-1.3}`,2);
  if(l>=4&&wood.includes(c))p.detail('M5.3 11L7.3 8.5M18.7 11L16.7 8.5',5);else if(l>=4&&stone.includes(c))p.detail('M3.5 13.4H5.3M18.7 13.4H20.5',3);
  if(l>=3&&o.adv==='advanced')p.detail('M6 18.2H8.5M16 18.2H18.5',0);
 }
 if(!p.s)p.key('M11 18.4H13',0);
}
function balance(p,o,top,bottom){const l=o.level,span=l===5?5.5:l===1?6.8:7.3,beam=top+3,x1=12-span,x2=12+span,pan=beam+(l===5?6.4:7.1);
 if(l===1)p.line(`M12 ${top}V${beam}`,2);else p.line(`M12 ${top}V${bottom}`,2);
 p.line(`M${x1} ${beam}H${x2}`,1);
 for(const x of [x1,x2]){const w=l===5?2.2:p.s?2.6:2.7;p.fine(`M${x} ${beam}L${n(x-w)} ${pan}M${x} ${beam}L${n(x+w)} ${pan}`,3);p.shape(`M${n(x-w)} ${pan}H${n(x+w)}Q${x} ${pan+5} ${n(x-w)} ${pan}Z`,1);}
 if(l===1)p.fine(`M10.5 ${top}H13.5`,1);else p.out(`M9 ${bottom}H15`,1);
 if(!p.s){p.shape(disc(12,beam,.7),0);p.key(`M12 ${top+.8}V${beam-.9}`,0);}
}
function court(p,o){const l=o.level,c=o.culture;
 if(l<=2){balance(p,o,l===1?4.5:3.2,l===1?21:21.2);return;}
 const b=l===3?19.1:18.6;balance(p,o,l===5?4.4:3.4,b);
 const left=l===3?7:5.7,right=24-left,low=l===3?21.4:20.7;
 const dais=c==='sylvan'?`M${left} ${low}Q9 ${b} 12 ${b}Q15 ${b} ${right} ${low}Z`:c==='desert'?`M${left} ${b}Q12 ${b-1.1} ${right} ${b}L${right-.6} ${low}Q12 ${low+.9} ${left+.6} ${low}Z`:c==='fungal'?`M${left} ${b}Q12 ${b-1.4} ${right} ${b}L${right-1.4} ${low}H${left+1.4}Z`:c==='tropical'&&!(p.s&&l===5)?`M${left+1} ${b}H${right-1}V${low-.9}H${right}V${low}H${left}V${low-.9}H${left+1}Z`:c==='infernal'?`M${left+1} ${b}H${right-1}L${right} ${low}H${left}Z`:`M${left} ${b}H${right}V${low}H${left}Z`;
 if(c==='marsh'){p.line(`M${left} ${b}H${right}M${left+1} ${b}V${low}M${right-1} ${b}V${low}`,0);}else p.shape(dais,0);
 if(l>=4)p.line('M3.8 22H20.2',4);
 if(l===5){p.line('M1.9 5V21M22.1 5V21',6);if(c==='fungal')p.out('M1.9 5.2Q5.3 1.8 12 1.8Q18.7 1.8 22.1 5.2',6);else if(c==='sylvan')p.out('M1.9 5.3Q5.6 1.5 12 3.7Q18.4 1.5 22.1 5.3',6);else if(['desert','dark','holy'].includes(c))p.out(c==='dark'?'M1.9 5Q6 2.1 12 1.7Q18 2.1 22.1 5':'M1.9 5Q12 -1 22.1 5',6);else p.out(c==='mountain'||c==='infernal'||c==='tropical'?'M1.9 5V2.5H22.1V5':'M1.9 5L12 1.7L22.1 5',6);}
 if(p.l){if(l===3&&c!=='sylvan'&&c!=='marsh')p.detail(wood.includes(c)?'M8.4 19.7V20.8M15.6 19.7V20.8':'M8.1 20.2H15.9',0);if(l>=4)p.detail(c==='desert'?'M7 20Q12 18.8 17 20':c==='fungal'?'M7 20Q9 19 11 20M13 20Q15 19 17 20':'M8 19.5H16',0);if(l===5&&wood.includes(c))p.detail('M1.9 7.7L5.7 3.9M22.1 7.7L18.3 3.9',6);if(l===4&&o.adv==='advanced')p.detail('M5 21.2H19',4);}
}
const rims={heartland:'M6 4H18L21 8V16L18 19H6L3 16V8Z',sylvan:'M12 2.5Q22 4 21 12Q20 19 12 20Q4 19 3 12Q2 4 12 2.5Z',mountain:'M7 3H17L21 7V16L17 20H7L3 16V7Z',northern:'M4 3.5H20V12Q20 17 12 21Q4 17 4 12Z',desert:'M12 2.5Q16 1.8 17.3 5.3Q22 5.5 21 10Q23 14 19 16Q17 21 12 20Q7 21 5 16Q1 14 3 10Q2 5.5 6.7 5.3Q8 1.8 12 2.5Z',tropical:'M8 3H16V5H19V8H21V16H19V19H16V21H8V19H5V16H3V8H5V5H8Z',marsh:'M12 2.5Q21 2.5 21 11.5Q21 20.5 12 20.5Q3 20.5 3 11.5Q3 2.5 12 2.5Z',maritime:disc(12,11.5,9),holy:'M4 4H20V12Q19 18 12 21Q5 18 4 12Z',dark:'M4 8Q6 4 12 2.4Q18 4 20 8V16L12 21L4 16Z',infernal:'M7 3H17L21 7V16L17 20H7L3 16V7Z',fungal:'M3 10Q4 2.4 12 2.4Q20 2.4 21 10Q21 18 12 20.7Q3 18 3 10Z'};
function compass(p,o,cy=11.2,k=1){const X=v=>n(12+v*k),Y=v=>n(cy+v*k);if(p.l){p.shape(`M${X(-.5)} ${Y(-4.5)}L${X(-4.5)} ${Y(5.8)}L${X(-2.9)} ${Y(4.5)}L${X(.4)} ${Y(-3.7)}Z`,1);p.shape(`M${X(.5)} ${Y(-4.5)}L${X(4.5)} ${Y(5.8)}L${X(2.9)} ${Y(4.5)}L${X(-.4)} ${Y(-3.7)}Z`,1);}else p.line(`M${X(0)} ${Y(-4.8)}L${X(-4.5)} ${Y(5.8)}M${X(0)} ${Y(-4.8)}L${X(4.5)} ${Y(5.8)}`,1);p.fine(`M${X(-3)} ${Y(1.8)}Q12 ${Y(4.2)} ${X(3)} ${Y(1.8)}`,0);if(!p.s)p.shape(disc(12,Y(-4.8),n(.85*k)),0);}
function guild(p,o){const l=o.level,c=o.culture;
 if(l===1){compass(p,o,11,1.35);p.line('M7 21.2H17',3);return;}
 if(l===2){p.shape(disc(12,12,8.7),3);compass(p,o,11.2,.95);if(!p.s)p.key('M10.5 18.5H13.5',1);return;}
 const d=!p.l&&c==='tropical'?'M7 3H17L21 7V16L17 20H7L3 16V7Z':p.s&&c==='desert'?disc(12,11.5,9):rims[c];p.shape(d,3);compass(p,o,10.9,.9);
 if(l>=4){p.shape('M6.5 18.7L5.4 22L8.5 21L10.1 22L11 19.8Z',5);p.shape('M13 19.8L13.9 22L15.5 21L18.6 22L17.5 18.7Z',5);}
 if(l===5){if(p.s)p.fine('M7 5.6H17',1);else p.fine('M6.3 6.5Q12 3.3 17.7 6.5M6.3 16.7Q12 20 17.7 16.7',1);}
 if(!p.s)p.key('M10.5 17.9H13.5',1);
 if(p.l){if(l>=3&&o.adv!=='primitive'){p.detail(c==='sylvan'?'M5 8Q7 6 7 4.5M19 8Q17 6 17 4.5':c==='maritime'||c==='marsh'?'M4.3 9L5.7 7.4M4 12L5.2 10.6M18.3 15.5L19.7 14M18.6 18L20 16.5':c==='fungal'?'M6 7.7Q12 5.4 18 7.7':c==='mountain'||c==='infernal'?'M5.2 8V14M18.8 8V14':'M5.7 8V13M18.3 8V13',2);}if(l===5&&o.adv==='advanced')p.detail('M7 20L8 20.6M16 20.6L17 20',4);}
}
module.exports={families,supports:o=>families.includes(o.family),draw:(o,H)=>{const p=pen(o,H);if(o.family==='C01')market(p,o);else if(o.family==='C02')court(p,o);else guild(p,o);return p.result();}};
