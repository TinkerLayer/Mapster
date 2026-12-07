'use strict';
// CG001 R1: 36 reviewed architecture samples (12 retained walls) + 8 emblems.
// Other combinations deliberately use the immutable baseline, with route labels.
const cultures=['heartland','mountain','desert','tropical'];
const architecture=['H01','D01','D04'];
const sampleInputs=architecture.flatMap(family=>cultures.flatMap(culture=>[1,3,5].map(level=>({family,culture,level,adv:'civilized'}))))
 .concat(['F08','M07'].flatMap(family=>cultures.map(culture=>({family,culture,level:3,adv:family==='M07'?'advanced':'civilized'}))));
const keys=new Set(sampleInputs.map(o=>[o.family,o.culture,o.level,o.adv].join('|')));
const route=o=>!o.method&&keys.has([o.family,o.culture,o.level,o.adv].join('|'))?(o.family==='D01'?'retained-baseline':'calibration'):'baseline';
function builder(o,H){
 const tier=o.tier||'m',els=[];
const add=(d,kind='ink',accent=false,fill=null)=>d&&els.push({d,w:H.W[kind],accent,fill,stroke:true,depth:0});
 return {tier,small:tier==='s',large:tier==='l',path:add,
  fine(d){if(tier!=='s')add(d,'fine');},detail(d){if(tier==='l')add(d,'hair');},
  key(d){add(d,'fine',true);},solid(d,accent=false){els.push({d,w:H.W.ink,accent,fill:accent?'accent':'ink',stroke:false,depth:0});},
  result(){return {els,accent:H.DRESS[o.culture].accent,tier};}};
}
const circle=(x,y,r)=>`M${x-r} ${y}A${r} ${r} 0 1 1 ${x+r} ${y}A${r} ${r} 0 1 1 ${x-r} ${y}Z`;
function arch(x,y,w,h){return `M${x} ${y+h}V${y+w/2}Q${x} ${y} ${x+w/2} ${y}Q${x+w} ${y} ${x+w} ${y+w/2}V${y+h}`;}
function home(p,c,l){
 if(c==='heartland'){
  const x=l===1?5:4,y=l===1?13:l===3?10:8,top=l===1?7:l===3?4.5:3;
  p.path(`M${x} 21V${y}L12 ${top}L${24-x} ${y}V21Z`);
  p.path(`M${x} ${y}H${24-x}`);p.solid('M10 21V16H14V21Z');
  if(l>=3){p.path('M4 14H20');p.key(l===3?'M10 12H14':'M9 11H15');}
  else p.key('M8 11L12 7L16 11');
  p.fine(l===1?'M7 14V20M17 14V20':'M7 17V20M17 17V20');
  if(l===5){p.path('M17 5.9V3.5H19V7.15');p.detail('M8 7H16M6 17H8M16 19H20');}
  if(l===3)p.detail('M6 15L9 20M18 15L15 20');
 }else if(c==='mountain'){
  const top=l===1?8:l===3?5:3;
  p.path(l===5?'M3 21L3.8 11L7 4H17L20.2 11L21 21':`M3 21L4.5 ${top+7}L9 ${top}H16L20 ${top+5}L21 21`);
  const y=l===1?13:l===3?10:9,w=l===1?8:10,x=(24-w)/2;
  p.path(arch(x,y,w,21-y));p.path(`M${x} 21H${x+w}`);
  p.solid(l===1?'M10 21V17Q12 14 14 17V21Z':'M10 21V16Q12 13 14 16V21Z');
  p.key('M11 18H13');
  p.fine(`M${x-1} ${y+5}H${x}M${x+w} ${y+5}H${x+w+1}`);
  if(l===3)p.detail('M5.5 17H6.5M17.5 17H18.5');
  if(l===5)p.detail('M4.4 17H6M18 17H19.6');
 }else if(c==='desert'){
  if(l===1){p.path('M4 21V13Q4 12 5 12H19Q20 12 20 13V21Z');p.solid('M9 21V16H13V21Z');p.key('M7 12H17');}
  else{
   p.path(l===3?'M3 21V11H9V15H16V11H21V21Z':'M3 21V8H8V14H16V8H21V21Z');
   p.path(l===3?'M16 11V5H21V11':'M16 8V3H21V8');
   p.solid('M10.5 21V17H13.5V21Z');p.key(l===3?'M17.5 7H19.5':'M17.5 5H19.5');
   p.fine(l===3?'M5 15H7M17.5 15H19.5':'M4.5 11H6.5M17.5 11H19.5');
   p.detail('M8 15H16M5 19H7M17.5 19H20');
  }
 }else{
  const x=l===1?7:5,y=l===1?13:11,top=l===1?7:3.8;
  p.path(`M${x-2} ${y}L12 ${top}L${24-x+2} ${y}`);
  p.path(`M${x} ${y}V18H${24-x}V${y}`);
  p.path(`M${x+1} 18V21M${23-x} 18V21`);p.solid('M10.5 18V14H13.5V18Z');
  p.key(`M${x+1} ${y}H${23-x}`);
  if(l>=3)p.fine('M6 19L17 21M7 9L12 5L17 9');
  if(l===5){p.path('M19 21H21V15L19 12');p.fine('M21 18V21');}
  p.detail(`M${x+1} ${y+1}V17M${23-x} ${y+1}V17`);
 }
}
function tower(p,c,l){
 if(l<5){
  // Owner correction: open timber first, braced timber/low masonry next.
  const f=l===1?13:11,e=l===1?9:7;
  if(l===1)p.path('M8 21L9.5 13M16 21L14.5 13');
  else{p.path('M7.3 19.5L9 11M16.7 19.5L15 11');p.path('M5.5 21V19.5H9V21ZM15 21V19.5H18.5V21Z');p.path('M8.4 14L16.4 18M15.6 14L7.6 18');}
  const postTop=c==='mountain'?e-1:c==='desert'?e-.5:e;
  p.path(`M7 ${f}H17M8 ${f}V${postTop}M16 ${f}V${postTop}`);
  if(c==='heartland')p.path(`M6.5 ${e}L12 ${e-3.5}L17.5 ${e}Z`);
  else if(c==='mountain')p.path(`M6.5 ${e-1}H17.5`);
  else if(c==='desert')p.path(`M6 ${e-.5}H18`);
  else p.path(`M6 ${e}L12 ${e-3.5}L18 ${e}Z`);
  p.key(`M9 ${f}H15`);
  p.fine(c==='mountain'?`M8 ${e}H16`:c==='desert'?`M7 ${e-.5}V${e+1}M17 ${e-.5}V${e+1}`:c==='tropical'?`M8 ${e}L12 ${e-2.5}L16 ${e}`:'');
  return;
 }
 if(c==='heartland'){
  const y=l===1?11:l===3?7:5,x=l===1?8:7;
  p.path(`M${x} 21V${y}H${x-1}V${y-2}H${x+2}V${y}H${22-x}V${y-2}H${25-x}V${y}H${24-x}V21Z`);
  p.solid(`M11 ${y+3}H13V${y+6}H11Z`);p.key(`M${x+1} 19H${23-x}`);
  p.fine(`M${x} ${y+8}H${24-x}`);p.detail(`M9 ${y+1}V${y+3}M14 18V21`);
  if(l===5){p.path('M7 21L5 21L7 16M17 21H19L17 16');p.solid('M10 4Q10 3 12 2.5Q11 3.5 14 4Z',true);}
 }else if(c==='mountain'){
  const y=l===1?11:l===3?7:4.5;
  p.path(`M7 16.9L8 ${y}H16L17 17.55`);p.path('M3 21L7 17L9 19L12 16L15 19L18 17L21 21');
  p.path(`M7 ${y}V${y-1.5}H17V${y}`);p.solid(`M11 ${y+3}H13V${y+6}H11Z`);p.key(`M9 ${y+1.2}H15`);
  if(l>=3)p.fine(`M8 ${y+8}H16`);p.detail('M8 20L11 18M15 20L17 19');
  if(l===5)p.path('M7 6H5.5V9H7M17 6H18.5V9H17');
 }else if(c==='desert'){
  const y=l===1?14:l===3?8:5,x=l===1?5:7;
  p.path(`M${x-1} 21L${x} ${y}H${24-x}L${25-x} 21Z`);
  p.path(`M${x-.5} ${y}V${y-2}H${24.5-x}V${y}`);p.key(`M${x+1.5} ${y+2.2}H${22.5-x}`);
  if(l>=3){p.solid(`M10.5 ${y+5}H13.5V${y+7}H10.5Z`);p.fine(`M${x-.5} 18H${24.5-x}`);}
  p.detail(`M${x+1} ${y+9}V20`);
  if(l===5)p.solid('M10.5 3.5Q12 1.5 13.5 3.5Z',true);
 }else if(l===1){
  p.path('M11 21V9L8 5M13 21V9L16 4.5');p.path('M6 11H18V13H6Z');p.key('M8 11H16');p.fine('M7 14V20M7 17H10');
 }else if(l===3){
  p.path('M5 21L8 10M19 21L16 10');p.path('M6 7H18V10H6Z');p.path('M7 19L16 11M17 19L8 11');p.key('M8 7H16');p.fine('M7 16H17');p.detail('M7.5 7V10M16.5 7V10');
 }else{
  p.path('M5 21V18H7V13H9V8H15V13H17V18H19V21Z');p.path('M7 5H17V8H7Z');p.key('M9 5H15');p.solid('M11 14H13V17H11Z');p.fine('M7 19H17M9 14H10M14 14H15');p.detail('M12 8V11M9 20H15');
 }
}
function cooking(p,c){
 // A deep stockpot, short tab handles, and a single seated lid/knob contour.
 p.path('M6 11V18Q6 20 8 20H16Q18 20 18 18V11');
 p.path('M5 11Q7 7 10.5 7V5H13.5V7Q17 7 19 11Z');
 p.path('M6 13H3.5V15H6M18 13H20.5V15H18');
 p.path('M8 20V21M16 20V21');p.key('M9 11H15');
 if(c==='heartland')p.fine('M5 21H19');
 if(c==='mountain')p.fine('M8 14V17M16 14V17');
 if(c==='desert')p.detail('M8 14V17Q8 18 9 18');
 if(c==='tropical')p.detail('M8 14Q12 16 16 14');
}
function cogPath(x,y,r,teeth,phase){
 const n=v=>Math.round(v*100)/100,at=(a,k=1)=>[n(x+Math.cos(a)*r*k),n(y+Math.sin(a)*r*k)].join(' ');
 const step=2*Math.PI/teeth,half=step*.2;
 let d='M'+at(phase-half);
 for(let i=0;i<teeth;i++){const a=phase+i*step;d+='L'+at(a+half)+'Q'+at(a+step/2,.6)+' '+at(a+step-half);}
 return d;
}
function hub(x,y,r,reverse=false){return `M${x-r} ${y}A${r} ${r} 0 1 ${reverse?0:1} ${x+r} ${y}A${r} ${r} 0 1 ${reverse?0:1} ${x-r} ${y}`;}
function cog(p,x,y,r,teeth,phase,accent=false){
 const d=cogPath(x,y,r,teeth,phase),h=r*.3;
 if(p.small)p.solid(d+hub(x,y,h,true));
 else{p.path(d+'Z');p.path(hub(x,y,h),'fine',accent);}
 if(p.small&&accent)p.key(`M${x-h} ${y}A${h} ${h} 0 0 1 ${x+h} ${y}`);
}
function engine(p,c){
 // Two directly meshing cogs are the mechanism. No abstract pipes or landscape.
 const big={x:8.7,y:15,r:5.5},small={x:16.1,y:8.9,r:4.7};
 const phi=Math.atan2(small.y-big.y,small.x-big.x),a=p.small?5:8,b=p.small?4:6;
 cog(p,big.x,big.y,big.r,a,phi,true);
 cog(p,small.x,small.y,small.r,b,phi+Math.PI-Math.PI/b);
 if(p.large&&c==='mountain')p.detail('M7.2 15H10.2M16.1 7.8V10');
 if(p.large&&(c==='heartland'||c==='tropical'))p.detail('M8.7 11.5V13M8.7 17V18.5');
}
function building(o,H){
 if(route(o)!=='calibration')return null;
 const p=builder(o,H),c=o.culture,l=o.level;
 if(o.family==='H01')home(p,c,l);else if(o.family==='D04')tower(p,c,l);else if(o.family==='F08')cooking(p,c);else engine(p,c);
 return p.result();
}
module.exports={building,product:()=>null,route,info:{ticket:'CG001',revision:'R1',state:'revised calibration; D01 retains preferred prior designs',retainedFamilies:['D01'],sampleInputs,cultures,architecture,methodsPorted:false,finishesPorted:false}};
