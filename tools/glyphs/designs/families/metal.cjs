'use strict';
// CG007 R2: open ore box, helve hammer, developing forge and light outlined repair tools.
const families=['R09','M04','M08'],supports=o=>families.includes(o.family),n=v=>Math.round(v*100)/100;
const dress={heartland:0,sylvan:.4,mountain:-.3,northern:-.2,desert:.6,tropical:.2,marsh:.7,maritime:.25,holy:-.15,dark:.3,infernal:-.4,fungal:.5};
function hash(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function rough(d,o,H){
 if(o.adv!=='primitive')return d;
 const seed=[o.family,o.culture,o.level].join('|'),P=H.pen((x,y)=>{const h=hash(seed+':'+Math.round(x*20)+','+Math.round(y*20));return [((h&65535)/65535-.5)*.16,((h>>>16)/65535-.5)*.16];}),t=d.match(/[MLHVQZ]|-?\d*\.?\d+/g)||[];let i=0;
 while(i<t.length){const c=t[i++];if(c==='M'||c==='L')P[c](+t[i++],+t[i++]);else if(c==='H'||c==='V')P[c](+t[i++]);else if(c==='Q')P.Q(+t[i++],+t[i++],+t[i++],+t[i++]);else if(c==='Z')P.Z();else throw Error('Unsupported metal contour '+c);}return P.d;
}
function painter(o,H){
 const els=[],s=o.tier==='s',l=o.tier==='l';
 function add(d,w='ink',opt={}){if(d)els.push({d:opt.rough?rough(d,o,H):d,w:H.W[w],accent:false,fill:null,stroke:true,depth:0,...opt});}
 return {els,s,l,out:(d,depth=0)=>add(d,'ink',{rough:true,depth}),line:(d,depth=0)=>add(d,'ink',{depth}),fine:(d,depth=0)=>add(d,'fine',{depth}),key:(d,depth=0)=>add(d,'fine',{accent:true,depth}),solid:(d,depth=0)=>add(d,'ink',{fill:'ink',stroke:false,depth}),cast:(d,depth=1)=>add(d,'ink',{fill:'ink',stroke:false,rough:true,depth}),mask:(d,depth=0)=>add(d,'ink',{hide:true,stroke:false,depth}),material:(d,depth=0)=>{if(!s&&o.adv!=='primitive')add(d,'hair',{depth});},detail:(d,depth=0)=>{if(l&&o.adv!=='primitive')add(d,'hair',{depth});},worked:(d,depth=0)=>{if(o.adv==='advanced')add(d,'bold',{cap:'butt',depth});},result:()=>({els,tier:o.tier,accent:H.DRESS[o.culture].accent})};
}
function circle(x,y,r){return `M${n(x-r)} ${y}Q${n(x-r)} ${n(y-r)} ${x} ${n(y-r)}Q${n(x+r)} ${n(y-r)} ${n(x+r)} ${y}Q${n(x+r)} ${n(y+r)} ${x} ${n(y+r)}Q${n(x-r)} ${n(y+r)} ${n(x-r)} ${y}`;}
function mapped(d,kx,ky,dx,dy){const t=d.match(/[MLQZ]|-?\d*\.?\d+/g)||[];let xy=0;return t.map(v=>/[MLQZ]/.test(v)?v:n(+v*(xy%2?ky:kx)+(xy++%2?dy:dx))).join(' ');}
function oreTrough(p,o,a,b,y,bottom,peaks=3){
 const w=b-a,X=f=>n(a+w*f),Y=d=>n(y+d),height=o.level===1?3.3:1.8;
 let rocks;
 if(p.s)rocks=`M${X(.08)} ${y}L${X(.28)} ${Y(-height)}L${X(.5)} ${Y(-.4)}L${X(.73)} ${Y(-height)}L${X(.93)} ${y}`;
 else rocks=`M${X(.08)} ${y}${p.l?`L${X(.19)} ${Y(-height)}`:''}L${X(.35)} ${Y(-height-.4)}L${X(.48)} ${Y(-.5)}L${X(.6)} ${Y(-height)}L${X(.79)} ${Y(-height-.1)}L${X(.93)} ${y}`;
 p.out(rocks,3);
 if(p.l&&o.level<=2)p.line(`M${X(.35)} ${Y(-height-.4)}L${X(.31)} ${Y(-.2)}M${X(.6)} ${Y(-height)}L${X(.7)} ${Y(-.2)}`,3);
 const front=`M${a} ${y}H${b}V${bottom}H${a}Z`;
 p.out(front,0);p.mask(front,1);
 if(!p.s)p.key(`M${X(.45)} ${Y(-.65)}L${X(.56)} ${Y(-1.15)}`,2);
 if(p.l){const stone=['mountain','desert','holy','dark','infernal'].includes(o.culture),root=['sylvan','fungal'].includes(o.culture);
  p.material(stone?`M${a} ${n(y+(bottom-y)*.6)}H${b}`:root?`M${X(.1)} ${y}Q${X(.16)} ${n((y+bottom)/2)} ${X(.1)} ${bottom}`:`M${X(.1)} ${y}V${bottom}`,0);
  if(o.level<3)p.material(stone?`M${X(.34)} ${n(y+(bottom-y)*.6)}V${bottom}`:`M${X(.9)} ${y}V${bottom}`,0);
 }
}
function oreWorker(p,o,k=1,dx=0,mirror=false){
 const transform=d=>mapped(d,mirror?-k:k,1,mirror?24-dx:dx,0);
 if(p.l){
  const body=transform('M3 21L4.1 12Q4.6 10.2 5.9 10.5L8.3 12.5L10.8 10.2L11.8 11.2L8.4 14.7L6.4 13.3L5.8 17.5L6.8 21Z');
  p.out(body,3);p.mask(body,4);p.out(transform(circle(6,8.1,1.1)),3);p.line(transform('M4.4 21L5 18.5'),3);
 }else{
  p.line(transform('M6 8.1L6 8.15'),3);
  p.out(transform(p.s?'M3.2 21L4.7 11.4L6.2 11.1M6.2 11.1L8.5 13L10.7 10.8M5.3 17.1L6.4 21':'M3.2 21L4.6 12Q5.1 10.3 6.4 11.4L8.5 13L10.7 10.8M5.8 13.8L5.2 17.6L6.4 21'),3);
 }
 p.line(transform('M10.7 10.8L12.4 7.7'),2);
 if(p.s)p.line(transform('M11.1 5.7L13.4 7.6'),1);
 else {const head=transform('M10.4 6.2L11.4 4.9L14.2 7.3L13.2 8.5Z');p.out(head,1);p.mask(head,2.5);}
}
function oreMill(p,o){
 const last=o.level===5,cy=last?16.2:17.1,cx=19,rx=last?3:2.65,ry=last?4.8:3.6;
 const wheel=(x,y)=>mapped(circle(0,0,1),x,y,cx,cy);
 // Rear wheel and a visible connecting rod, never loose circles beside a box.
 p.out(wheel(rx,ry),8);
 if(p.s||!p.l)p.line(`M${n(cx-rx*.74)} ${n(cy-ry*.67)}L${n(cx+rx*.74)} ${n(cy+ry*.67)}M${n(cx-rx*.67)} ${n(cy+ry*.74)}L${n(cx+rx*.67)} ${n(cy-ry*.74)}`,8);
 else {if(last)p.out(wheel(rx-.9,ry-.9),8);p.out(circle(cx,cy,.65),6);p.mask(circle(cx,cy,.65)+'Z',7);const x=last?rx-.9:rx,y=last?ry-.9:ry;p.line(`M${n(cx-x*.87)} ${n(cy-y*.5)}L${n(cx+x*.87)} ${n(cy+y*.5)}M${n(cx-x*.87)} ${n(cy+y*.5)}L${n(cx+x*.87)} ${n(cy-y*.5)}M${cx} ${n(cy-y)}V${n(cy+y)}`,8);}
 p.out('M16.7 21.4H22',9);
 const left=last?4:4.1,right=last?15.5:15.8,top=last?6.1:9.1;
 if(p.l){for(const x of [left,right]){const post=`M${x} ${x===left?top:10.2}V21.4H${n(x+1.15)}V${x===left?top:10.2}Z`;p.out(post,5);p.mask(post,6);}}
 else p.out(`M${left} ${top}V21.4M${right} 11V21.4`,5);
 const roof=last?'M3.1 4.8H10V6.2H3.1Z':'M2.9 8.6L12.5 4.6L13.1 5.9L3.5 9.9Z';
 p.out(p.s?(last?'M3.1 5.5H10':'M3.2 9.2L12.8 5.2'):roof,4);
 if(p.l)p.out(last?'M5.2 10.6L8.7 6.2':'M4.1 13L7.8 8.1',5);
 const beam=last?'M10 5.4L17.1 8.5L16.6 9.9L9.5 6.8Z':'M9.4 8.6L17.2 10.7L16.8 12.1L9 10Z';
 p.out(p.s?(last?'M10 6.1L16.9 9.2':'M9.2 9.3L17 11.4'):beam,3);p.mask(beam,4);
 p.line(last?'M16.9 9.2L19 16.2':'M17 11.4L19 17.1',7);
 const shaft=last?'M9.2 4.5H10.6V12.6H9.2Z':'M8.6 8.1H9.8V14.1H8.6Z',head=last?'M7.5 12.6H12.2V15.2H7.5Z':'M7.2 14.1H11.2V16.2H7.2Z';
 if(p.s){p.line(last?'M9.9 4.5V12.6':'M9.2 8.1V14.1',1);p.out(last?'M7.5 12.6V15.2H12.2V12.6':'M7.2 14.1V16.2H11.2V14.1',0);}
 else {p.out(shaft,1);p.mask(shaft,2);p.out(head,0);p.mask(head,1);}
 if(p.l){p.out(last?'M16.6 13L13.7 8.6':'M16.9 14.3L14.3 11.6',5);if(!last)p.fine('M7.8 17.5L7.6 17.7',2);}
 oreTrough(p,o,last?5.1:5.7,last?13.6:13.3,19,21.4);
}
function ore(p,o){
 const l=o.level;
 if(l===1)oreTrough(p,o,3.2,20.8,16.8,21.4);
 else if(l===2){oreWorker(p,o);oreTrough(p,o,7.4,21,17.5,21.4);}
 else if(l===3){oreWorker(p,o,.68,.8);oreWorker(p,o,.68,.8,true);oreTrough(p,o,6.5,17.5,18,21.4);}
 else oreMill(p,o);
}
function localPath(d,a,b,top,h){return mapped(d,(b-a)/16,h/8,a,top);}
function anvil(p,o,a,b,top,h){
 const l=o.level;let d;
 if(l===1)d='M.3 1.1L15.5 .6L16 5.9L13.8 7.9L2 7.4L0 5.6Z';
 else if(l===2)d='M0 1L16 1L16 3L11 4L10.5 6L13 8L4.8 8L6.3 5L3.6 4Z';
 else if(p.s||!p.l)d='M0 .5L16 .5L16 2Q10.5 3 13.5 8L5.2 8Q8 6.5 6.4 4Q1.1 3 0 .5Z';
 else if(l===3)d='M0 .5L16 .5L16 2Q11.7 3 12 5.4L13.7 8L5.2 8L6.9 5.3Q6.4 3 3.3 2.6Q.7 2.1 0 .5Z';
 else d='M0 .5L5 .5L5 0L16 0L16 1.8Q12.2 2.2 12 4.3Q11.7 6 13.8 7L13.8 8L5.2 8L5.2 7Q7.7 6.4 6.7 4.4Q6.4 3 3.3 2.6Q.7 2.1 0 .5Z';
 const body=localPath(d,a,b,top,h);p.cast(body,1);p.mask(body,2);
 if(l>=4)p.mask(localPath('M7.6 8Q8 6.4 9.6 6.4Q11.1 6.4 11.4 8L11.4 9L7.6 9Z',a,b,top,h),.5);
 p.key(`M${n(a+(b-a)*.37)} ${n(top+(l<=2?h/8:.0))}H${n(a+(b-a)*.62)}`);
 if(l===1&&p.l)p.material(`M${n(a+2.3)} ${n(top+h*.4)}L${n(a+4.7)} ${n(top+h*.29)}`);
}
function hammerMap(d,shift=0){const t=d.match(/[MLQZ]|-?\d*\.?\d+/g)||[];let i=0,out='';while(i<t.length){const c=t[i++];out+=c;if(c==='Z')continue;const pairs=c==='Q'?2:1;for(let j=0;j<pairs;j++){const u=+t[i++],v=+t[i++];out+=`${n(11.1+shift+u*.894-v*.447)} ${n(6+u*.447+v*.894)} `;}}return out;}
function hammer(p,o,shift=0){
 const l=o.level;
 if(p.s)p.line(hammerMap('M0 0L9.6 0',shift),3);
 else p.cast(hammerMap(p.l?'M0 -.7L9.4 -.7Q10.2 -.7 10.2 0Q10.2 .7 9.4 .7L0 .7Z':'M0 -.7L10 -.7L10 .7L0 .7Z',shift),2);
 let head;
 if(l===1)head='M-1.8 -3.8L1.8 -3.8L1.8 3.8L-1.8 3.8Z';
 else if(l===2||p.s)head='M-1.5 -3.8L1.5 -3.8L1.9 3.5L-1.9 3.5Z';
 else if(!p.l)head='M-1.3 -3.8L1.3 -3.8L1.9 -.8L1.9 3.5L-1.9 3.5L-1.7 -.8Z';
 else head='M-1.3 -3.8L1.3 -3.8L1.7 -1.6L1.9 -1.2L1.9 2.7Q1.9 3.5 1.2 3.5L-1.6 3.5Q-2.1 3.5 -2.1 2.8L-1.7 -.5L-1.4 -1.5Z';
 const body=hammerMap(head,shift);p.cast(body,1);p.mask(body,2.5);
 if(p.l&&l>=4)p.material(hammerMap('M-1.8 2.6L1.8 2.6',shift),0);
}
function forge(p,o){
 const l=o.level,c=o.culture;let body;
 if(l===2)body='M2.8 17.3H8.5V21H2.8Z';
 else if(l===3)body=p.s?'M2.7 21V15Q5.8 8.8 8.9 15V21':'M2.7 21V15Q2.7 10.5 5.8 10.5Q8.9 10.5 8.9 15V21Z';
 else if(l===4)body=p.s?'M2.7 21V14.5L5.8 8.5L8.9 14.5V21':'M2.7 21V14.5L4.5 11V7.2H7.1V11L8.9 14.5V21Z';
 else body=p.s?'M2.7 21V14L4.6 11V6.8H7.1V11L8.9 14V21':'M2.4 21V19.8H3V14.3L4.6 11.4V6.8H7.2V11.4L9 14.3V19.8H9.7V21';
 p.out(body,5);
 if(!p.s){const opening=l===2?'M3.6 17.3L4.2 15.8H7.1L7.7 17.3Z':'M3.7 20V17Q5.8 14.4 7.9 17V20Z';p.solid(opening,4);p.mask(l===2?'M4.4 17.1Q4.5 15.8 5.6 14.8Q5.4 16.3 6.7 16.2L6.5 17.1Z':'M4.5 19.4Q4.1 18.3 5.8 16.6Q5.5 18 6.8 17.8Q7.2 19.4 4.5 19.4Z',3);
  if(p.l){p.material(l===2?'M2.8 19H8.5':`M2.7 20.3H8.9M2.7 14.6H4.1`,5);if(l>=4)p.material(c==='sylvan'||c==='fungal'?'M4.6 10.1Q5.8 9.3 7.1 10.1':'M4.6 9.6H7.1',5);}
 }
}
function smith(p,o){
 const l=o.level,c=o.culture,a=l===1?3.1:8,b=21,top=l===1?12.3:12.2,h=l===1?6.2:6.2,base=top+h;
 if(l>=2)forge(p,o);
 const left=n(a+(b-a)*.29),right=n(a+(b-a)*.88),bottom=l===5?21.7:21.1;
 p.out(l===5?`M${left} ${n(base-.3)}L${n(left-.7)} ${bottom}H${n(right+.8)}L${right} ${n(base-.3)}`:`M${left} ${n(base-.3)}V${bottom}H${right}V${n(base-.3)}`,3);
 if(p.l){const root=c==='sylvan'||c==='fungal',stone=l>=4||['mountain','holy','dark','infernal'].includes(c);
  p.material(root?`M${n(left+1)} ${n(base+.1)}Q${n(left+2)} ${n(base+.8)} ${n(left+1.3)} ${n(bottom-.3)}`:stone?`M${left} ${n(base+1.2)}H${right}M${n(right-1.8)} ${n(base+1.2)}V${bottom}`:`M${n(left+1.5)} ${n(base+.1)}V${n(bottom-.3)}M${n(right-1.5)} ${n(base+.1)}V${n(bottom-.3)}`,3);
 }
 anvil(p,o,a,b,top,h);hammer(p,o,l===1?-1:0);
 if(l<5||p.s||p.l)p.worked(`M${left} ${bottom}H${right}`,3);
}
function repairTransform(d,l){return l===5?mapped(d,.84,.84,1.92,1.92):d;}
function repairWrench(p,o){
 const raw=p.s?'M18 3Q10.2 1.8 12.2 9.2L3.7 18.6Q2.1 20.5 4.1 21.8Q6.1 22.8 7.5 20.8L15.7 12Q22.3 13 21.5 6L18.2 8.7L15.8 6.5Z':'M18 3Q14.4 2.2 12.8 5Q11.4 7.1 12.2 9.2L3.7 18.6Q2.1 20.5 4.1 21.8Q6.1 22.8 7.5 20.8L15.7 12Q18.7 12.7 20.8 10.3Q22.1 8.3 21.5 6L18.2 8.7L15.8 6.5L18 3Z';
 const d=repairTransform(raw,o.level);p.out(d,0);p.mask(d,1);
 if(p.l||(!p.s&&o.level<=3))p.fine(repairTransform(circle(5.0,20.1,.6),o.level),0);
 p.key(repairTransform('M9.1 15L10.6 13.4',o.level),-.5);
}
function repairHammer(p,o){
 const l=o.level,head=p.l?'M3.5 7.2L7.3 3.8Q7.4 3.5 7.8 3.4L8.6 2.7L10.7 5.1L9.7 6Q9.3 6 9.1 6.4L5.6 9.6Z':'M3.5 7.2L8.6 2.7L10.7 5.1L5.6 9.6Z';
 // The shaft starts at the midpoint of the head's lower face (5.6,9.6)–(10.7,5.1).
 // Its axis is the exact normal of that face; the hidden insertion sits inside the head.
 const length=Math.hypot(5.1,-4.5),ux=5.1/length,uy=-4.5/length,vx=-uy,vy=ux;
 const shaft=d=>{const t=d.match(/[MLQZ]|-?\d*\.?\d+/g)||[];let i=0,out='';while(i<t.length){const c=t[i++];out+=c;if(c==='Z')continue;for(let j=0;j<(c==='Q'?2:1);j++){const u=+t[i++],v=+t[i++];out+=`${n(8.15+u*ux+v*vx)} ${n(7.35+u*uy+v*vy)} `;}}return out;};
 const handle=shaft(p.l?'M-1.1 -1L-1.1 16.8Q-1.1 17.6 -.4 17.6L.4 17.6Q1.1 17.6 1.1 16.8L1.1 -1Z':'M-1.1 -1L-1.1 17.3L1.1 17.3L1.1 -1Z');
 if(p.s)p.line(repairTransform(shaft('M0 -1L0 17.3'),l),3);else p.out(repairTransform(handle,l),3);
 p.mask(repairTransform(handle,l),3.5);p.out(repairTransform(head,l),2);p.mask(repairTransform(head,l),2.5);
}
function repairGear(p,o){
 const l=o.level,base={left:'M5.3 9.3L3.2 9.8L3.2 13.8L5.6 14.6',right:'M18.7 9.3L20.8 9.8L20.8 13.8L18.4 14.6',bottom:'M9.3 18.7L9.8 20.8L13.8 20.8L14.6 18.4',top:'M9.3 5.3L9.8 3.2L13.8 3.2L14.6 5.6'};
 let keys=l===3?['left','right','bottom']:['left','right','bottom','top'];
 if(p.s)keys=l===3?['left','bottom']:l===4?['left','right','bottom']:['left','right'];
 else if(!p.l&&l===5)keys=['left','right','bottom'];
 for(const key of keys){let d=base[key];if(l===3)d=mapped(d,.82,.82,2.16,3.1);p.out(repairTransform(d,l),5);}
 if(l>=4&&!p.s){const arcs=['M7.2 9.2Q5.9 12 7.2 14.8','M16.8 9.2Q18.1 12 16.8 14.8','M9.2 16.8Q12 18.1 14.8 16.8'];for(const d of arcs.slice(0,p.l?3:2))p.line(repairTransform(d,l),5);}
 if(l===5){const rays=['M12 2.1L12 3.1','M3.9 3.9L4.8 4.8','M20.1 3.9L19.2 4.8'];if(p.l)rays.push('M2 12L3.1 12','M22 12L20.9 12','M3.9 20.1L4.8 19.2','M20.1 20.1L19.2 19.2','M12 22L12 20.9');for(const d of rays)p.fine(d,5);}
}
function repairs(p,o){
 if(o.level>=3)repairGear(p,o);
 if(o.level>=2)repairHammer(p,o);
 repairWrench(p,o);
 if(p.l&&o.adv!=='primitive')p.material(repairTransform(o.culture==='sylvan'||o.culture==='fungal'?'M9.9 12.6Q10.7 12.4 11.5 13.1':'M9.9 12.6L11.5 13.1',o.level),-.5);
 if(o.adv==='advanced'&&!p.s)p.worked(repairTransform('M7.5 17.9L8.5 16.8',o.level),-.5);
}
function draw(o,H){if(!supports(o))return null;const p=painter(o,H);({R09:ore,M04:smith,M08:repairs}[o.family])(p,o);return p.result();}
module.exports={families,supports,draw};


