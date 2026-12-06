'use strict';
// CG025: one universal object per main good; size-tier detail, no cultural forms.
const goods=['food','timber','stone','ore','wool','iron','cloth','tools','arms','wares','engines'],n=v=>Math.round(v*100)/100;
const ellipse=(x,y,rx,ry)=>`M${n(x-rx)} ${y}A${rx} ${ry} 0 1 1 ${n(x+rx)} ${y}A${rx} ${ry} 0 1 1 ${n(x-rx)} ${y}Z`;
function draw(o,H){
 const key=o.good==='parts'?'iron':o.good,tier=o.tier||'m';if(!goods.includes(key)||!['s','m','l'].includes(tier))throw Error('no main product symbol for '+JSON.stringify(o));
 const els=[],s=tier==='s',l=tier==='l',add=(d,w='ink',z=0,opt={})=>{if(d)els.push({d,w:H.W[w],depth:z,accent:false,fill:null,stroke:true,...opt});},out=(d,z=0)=>add(d,'ink',z),fine=(d,z=0)=>add(d,'fine',z),hair=(d,z=0)=>add(d,'hair',z),keyLine=(d,z=0)=>add(d,'fine',z,{accent:true}),shape=(d,z=0)=>{out(d,z);add(d,'ink',z+.5,{hide:true,stroke:false});};
 if(key==='food'){
  out('M4 12Q5 20 12 20Q19 20 20 12',3);
  shape(ellipse(12,12,8,1.8),2);
  keyLine('M11.5 8.5Q9.5 7 11.5 5Q13 3.5 11.5 2.8',1);
  if(!s)fine('M9 21H15',2);if(l)hair('M15 8.5Q13.5 7 15 5.5',1);
 }
 else if(key==='timber'){
  shape('M7 10L17 6.5Q21 5.3 21 10Q21 12.8 18 14L7 18.5Z',4);
  shape(ellipse(7,14.3,3.8,4.3),2);
  keyLine(ellipse(7,14.3,1.3,1.6),1);
  if(!s)fine('M11 11L17.5 8.8M11 16L18 13.2',3);
  if(l){hair(ellipse(7,14.3,2.5,3.1),1);hair('M13 13L18.5 11.2',3);}
 }
 else if(key==='stone'){
  // P008: stone as it is quarried, the broken boulder Codex drew for raw stone (the owner's review of P001: one symbol a good)
  shape('M3 17L5 10L8 6L15 4L20 9L21 17L16 21L8 20Z',3);out('M13 6L10 12L14 15L11 19',2);keyLine('M6 14L8 11',1);if(!s)fine('M16 8L18 10L17 13',2);if(l)hair('M6 17L8 18M16 18L18 16',1);
 }
 else if(key==='ore'){
  shape('M3.5 19.8L4.5 13L8 10L9.2 6.5L14 7.3L17 11L20.5 14L19.5 20Z',3);
  fine(s?'M8 10L11 15L19.5 20':'M8 10L11 15L19.5 20M11 15L4.5 13M11 15L14 7.3',2);
  keyLine('M18.5 4V8M16.5 6H20.5',1);
  if(l)hair('M17 11L16 15.8M7 17L9 18',1);
 }
 else if(key==='wool'){
  shape('M7 6Q3 6 3 12Q3 18 7 18H17Q21 18 21 12Q21 6 17 6Z',3);
  fine('M8 8Q4.5 12 8 16M16 8Q19.5 12 16 16',2);
  shape('M10 5.5H14V18.5H10Z',1);
  keyLine('M12 8V16',0);
  if(l)hair('M8.5 10Q7 12 8.5 14M15.5 10Q17 12 15.5 14',2);
 }
 else if(key==='iron'){
  // The flat top and two tapered side faces meet at the near upper corner.
  // No inner rectangle or lip: this is a solid casting rather than a tray.
  shape('M5 12L16 6L20 9L21.5 14L9 21L3.5 17Z',3);
  out('M9 15L20 9M9 15V21',2);
  keyLine('M5 12L9 15',2);
 }
 else if(key==='cloth'){
  // Three whole folded pieces overlap, each with a soft folded front edge.
  // Their transparent masks preserve the stack on either paper colour.
  shape('M4.5 16.2Q11 15.2 19.5 16.2Q22 17.3 20 20Q12 21.2 4.5 20Q2 18.4 4.5 16.2Z',6);
  shape('M3.8 12Q10 10.8 18.5 12Q21 13.3 18.5 16.2Q11 17.5 3.8 16.2Q1.8 14.2 3.8 12Z',4);
  shape('M6 7.6Q12 6.1 20 7.6Q22 9.1 20 12Q13 13.5 6 12Q3.6 10 6 7.6Z',2);
  keyLine('M7.5 10.7Q12.5 11.8 18.5 10.8',1);
  if(!s){fine('M5 14.8Q10.5 15.8 17.5 14.9',3);fine('M5.5 18.8Q12 19.6 19.3 18.6',5);}
 }
 else if(key==='tools'){
  shape('M13.2 9.8L4 19L6 21L15.2 11.8Z',4);
  shape('M10 7L14 3L21 10L17 14Z',2);
  keyLine('M16.3 5.3L19 8',1);
  if(!s)fine('M12 7L17 12',1);
  if(l)hair('M6 18L7.3 19.3',3);
 }
 else if(key==='arms'){
  shape('M10.2 15V6L12 3L13.8 6V15Z',3);
  add('M7.5 15H16.5','bold',1);add('M12 15V20','bold',2);
  shape(ellipse(12,21,1.1,1),1);
  keyLine('M12 6.8V12.8',2);
  if(!s)fine('M10.5 17.7H13.5',1);if(l)hair('M11 19H13',1);
 }
 else if(key==='wares'){
  // Fine wares, widened on the owner's word (29 October): a vase, a folded fine cloth behind it and a ring before it;
  // the ring's gem is the key. At the smallest size the cloth and the ring's hole are left out.
  if(!s){shape('M12.5 10Q17 9 21.5 10Q22.8 12 21.5 14.5Q17 15.5 12.5 14.5Z',5);fine('M13 12.2Q17 13 21.2 12.2',5);}
  shape('M5.5 6V9Q2 11 3.6 16.2Q4.6 20 8.3 20Q12 20 13 16.2Q14.6 11 11.1 9V6Z',3);shape(ellipse(8.3,6,3.4,1.1),2);
  shape(ellipse(16.8,17.8,3.6,3.4),1);if(!s)out(ellipse(16.8,18,2,1.9),0);keyLine('M16.8 12.4L18.3 14.2L16.8 15.4L15.3 14.2Z',0);
  if(!s)fine('M4.4 15Q8.3 16.2 12.2 15',2);if(l)hair('M6.4 10.6Q4.6 12 5.3 13',2);
 }
 else if(key==='engines'){
  const x=10,y=11,r=6.3,teeth=s?5:l?8:6,at=(a,k=1)=>`${n(x+Math.cos(a)*r*k)} ${n(y+Math.sin(a)*r*k)}`,step=2*Math.PI/teeth;let d='';
  for(let i=0;i<teeth;i++){const a=-Math.PI/2+i*step;if(s){if(!i)d='M'+at(a-step*.2);d+='L'+at(a+step*.2)+'Q'+at(a+step*.5,.63)+' '+at(a+step*.8);}else d+=(i?'L':'M')+at(a-step*.27,.76)+'L'+at(a-step*.27)+'L'+at(a+step*.27)+'L'+at(a+step*.27,.76);}
  shape(d+'Z',3);keyLine(ellipse(x,y,1.8,1.8),1);
  out('M10 11L18 18H21',0);add('M21 16.5V19.5','bold',0);
  if(l)hair('M7.2 8.3L6 7M12.8 13.7L14 15',2);
 }
 const D=o.culture&&H.DRESS[o.culture];
 return {els,tier,accent:o.ink||(D?D.accent:null),accentDark:D?D.accentDark:null};
}
module.exports={goods,supports:o=>goods.includes(o.good)||o.good==='parts',draw};
