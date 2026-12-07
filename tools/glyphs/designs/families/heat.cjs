'use strict';
// CG005: the process body is the emblem. No house frame behind a small badge.
const families=['R04','R07','R10'],supports=o=>families.includes(o.family),n=v=>Math.round(v*100)/100;
const styles={
 heartland:{crown:.1,spread:0,stone:'brick'},sylvan:{crown:.5,spread:-.4,stone:'clay'},
 mountain:{crown:-.3,spread:.5,stone:'ashlar'},northern:{crown:.2,spread:.35,stone:'rubble'},
 desert:{crown:1,spread:.7,stone:'clay'},tropical:{crown:-.6,spread:-.3,stone:'clay'},
 marsh:{crown:.4,spread:.15,stone:'brick'},maritime:{crown:0,spread:.3,stone:'rubble'},
 holy:{crown:-.15,spread:-.15,stone:'ashlar'},dark:{crown:1.3,spread:.8,stone:'vault'},
 infernal:{crown:.7,spread:.45,stone:'brick'},fungal:{crown:.8,spread:-.6,stone:'ceramic'},
};
function hash(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function rough(d,o,H){
 if(o.adv!=='primitive')return d;
 const seed=[o.family,o.culture,o.level].join('|'),P=H.pen((x,y)=>{const h=hash(seed+':'+Math.round(x*20)+','+Math.round(y*20));return [((h&65535)/65535-.5)*.18,((h>>>16)/65535-.5)*.18];});
 const t=d.match(/[MLHVQZ]|-?\d*\.?\d+/g)||[];let i=0;
 while(i<t.length){const c=t[i++];if(c==='M'||c==='L')P[c](+t[i++],+t[i++]);else if(c==='H'||c==='V')P[c](+t[i++]);else if(c==='Q')P.Q(+t[i++],+t[i++],+t[i++],+t[i++]);else if(c==='Z')P.Z();else throw Error('Unsupported heat contour '+c);}
 return P.d;
}
function painter(o,H){
 const els=[],s=o.tier==='s',m=o.tier==='m',l=o.tier==='l';
 function add(d,w='ink',opt={}){if(d)els.push({d:opt.rough?rough(d,o,H):d,w:H.W[w],accent:false,fill:null,stroke:true,depth:0,...opt});}
 return {s,m,l,els,out:(d,depth=0)=>add(d,'ink',{rough:true,depth}),line:d=>add(d),fine:d=>add(d,'fine'),
 key:d=>add(d,'fine',{accent:true}),solid:(d,depth=0)=>add(d,'ink',{fill:'ink',stroke:false,depth}),
 glow:d=>add(d,'fine',{fill:'accent',accent:true,stroke:false}),
 dot:(x,y)=>add(`M${x} ${y}L${n(x+.01)} ${y}`,'bold'),
 leather:d=>add(d,'ink',{rough:true,fill:'ink',depth:1}),
 mask:(d,depth=0)=>add(d,'ink',{hide:true,stroke:false,depth}),
 material:d=>{if(!s&&o.adv!=='primitive')add(d,'hair');},detail:d=>{if(l&&o.adv!=='primitive')add(d,'hair');},
 worked:d=>{if(o.adv==='advanced'){const i=els.findIndex(e=>e.d===d&&e.stroke&&e.depth===0);if(i>=0)els.splice(i,1);add(d,'bold',{cap:'butt'});}},
 result:()=>({els,tier:o.tier,accent:H.DRESS[o.culture].accent})};
}
function ellipse(cx,cy,rx,ry){return `M${n(cx-rx)} ${cy}Q${cx} ${n(cy-2*ry)} ${n(cx+rx)} ${cy}Q${cx} ${n(cy+2*ry)} ${n(cx-rx)} ${cy}Z`;}
function smoke(p,x,y){p.fine(`M${x} ${y}Q${n(x-1.1)} ${n(y-1.3)} ${x} ${n(y-2.4)}${p.l?`Q${n(x+1)} ${n(y-3.3)} ${x} ${n(y-4)}`:''}`);}
function masonry(p,o,left,right,top,base){
 const st=styles[o.culture].stone,y=n(top+(base-top)*.42);
 if(st==='clay'||st==='ceramic')p.material(`M${n(left+.9)} ${y}Q${n((left+right)/2)} ${n(y+.8)} ${n(right-.9)} ${y}`);
 else p.material(`M${n(left+.5)} ${y}H${n(right-.5)}M${n((left+right)/2)} ${top}V${y}`);
 if(p.l&&o.adv!=='primitive')p.detail(st==='brick'?`M${n(left+.7)} ${n(y+2.4)}H${n(right-.7)}M${n(left+2)} ${y}V${n(y+2.4)}`:st==='ashlar'?`M${n(left+.5)} ${n(y+2.6)}H${n(right-.5)}M${n(right-2)} ${y}V${n(y+2.6)}`:st==='ceramic'?`M${n(left+.8)} ${n(y+1.5)}Q${n((left+right)/2)} ${n(y+2.5)} ${n(right-.8)} ${n(y+1.5)}`:'');
}
function darkArch(p,x,y,w,h){p.solid(`M${n(x-w)} ${y}V${n(y-h*.55)}Q${x} ${n(y-h*1.5)} ${n(x+w)} ${n(y-h*.55)}V${y}Z`,2);}
function billet(p,x,y,k=1){
 p.out(`M${x} ${y}L${n(x+3*k)} ${n(y-1.1*k)}Q${n(x+4.1*k)} ${n(y-.9*k)} ${n(x+4.2*k)} ${n(y+.1*k)}L${n(x+1.2*k)} ${n(y+1.2*k)}Q${n(x-.2*k)} ${n(y+1.4*k)} ${x} ${y}Z`);
 if(!p.s)p.fine(`M${x} ${y}Q${n(x+1.2*k)} ${n(y-.4*k)} ${n(x+1.2*k)} ${n(y+1.2*k)}`);
}
function clamp(p,o,x,base,width,top,vent=true){
 const a=n(x-width/2),b=n(x+width/2),c=o.culture;
 const body=c==='mountain'||c==='infernal'?`M${a} ${base}L${n(a+1.5)} ${n(top+2)}Q${x} ${n(top-1.7)} ${n(b-1.5)} ${n(top+2)}L${b} ${base}Z`:`M${a} ${base}Q${n(a+.6)} ${top} ${x} ${top}Q${n(b-.6)} ${top} ${b} ${base}Z`;
 p.out(body);
 // Small sealed air ports, never a glowing oven mouth.
 p.solid(`M${n(x-1.9)} ${base}V${n(base-1.7)}H${n(x-.5)}V${base}Z`);
 if(!p.s)p.solid(`M${n(x+1.2)} ${base}V${n(base-1.3)}H${n(x+2.3)}V${base}Z`);
 if(vent){p.line(`M${x} ${top}V${n(top-1)}`);smoke(p,x,n(top-1));}
 p.key(`M${n(a+1.2)} ${n(base-.5)}L${n(a+2)} ${n(base-2)}`);
 if(o.level>=2)p.material(`M${n(x-2)} ${n(top+1.4)}Q${x} ${n(top+2.3)} ${n(x+2)} ${n(top+1.4)}`);
 return body;
}
function charcoal(p,o){
 const l=o.level,c=o.culture,S=styles[c],raised=c==='marsh',base=raised?19.2:20.5;
 if(l<=2){const width=(l===1?11:15)+S.spread,top=(l===1?14:11.4)+S.crown;clamp(p,o,12,base,width,top);if(l===2&&!p.s)billet(p,16.8,19.5,.65);}
 else if(l===3){
  const begin=p.els.length;
  clamp(p,o,17,base-2,7,10.5+S.crown,false);
  for(const e of p.els.slice(begin))e.depth=4;
  const front=clamp(p,o,9,base,11.5+S.spread,10+S.crown);
  p.mask(front,3);
 }else{
  const left=l===4?5:4,right=l===4?17.3:15.8,top=9+S.crown;
  // Charcoal kilns stay low and domed, with sealed loading doors and a tiny vent.
  if(l===5){const rear=`M14 18.5V12Q14 7 17.5 7Q21 7 21 12V18.5Z`;p.out(rear,3);p.line('M17.5 7V5.7');}
  const body=`M${left} ${base}V${n(top+3)}Q${left} ${n(top-.8)} ${n((left+right)/2)} ${n(top-.8)}Q${right} ${n(top-.8)} ${right} ${n(top+3)}V${base}Z`;
  p.out(body);if(l===5)p.mask(body,1);
  const x=n((left+right)/2);p.out(`M${n(x-2.6)} ${base}V${n(base-4.3)}Q${x} ${n(base-7.1)} ${n(x+2.6)} ${n(base-4.3)}V${base}`);
  p.line(`M${n(x-2.5)} ${n(base-2.6)}H${n(x+2.5)}`);p.solid(`M${n(x-.6)} ${n(base-1.5)}V${n(base-2.5)}H${n(x+.6)}V${n(base-1.5)}Z`);
  p.line(`M${x} ${n(top-.8)}V${n(top-1.9)}`);smoke(p,x,n(top-1.9));p.key(`M${left} ${n(base-.1)}H${n(left+2.6)}`);
  p.material(`M${left} ${n(top+3)}H${right}`);
  if(!p.s)billet(p,l===4?17:16.4,20.1,.7);
 }
 if(raised)p.out(p.s?'M3 21H21':'M3 21H21M5 19.2V21M19 19.2V21');
 if(c==='mountain'&&l<=2)p.material('M5 20.5H19');
 if(c==='northern'&&l<=2)p.detail('M8 15.2L9.5 14.6M14.5 13.2L16 14');
 p.worked(l===3?`M${n(9-(11.5+S.spread)/2)} ${base}H${n(9+(11.5+S.spread)/2)}`:`M${l<=2?7:5} ${base}H${l<=2?17:15}`);
}
function basin(p,x,y,w){p.out(`M${x} ${y}L${n(x+.7)} ${n(y+3)}H${n(x+w-.7)}L${n(x+w)} ${y}`);p.key(`M${n(x+.7)} ${n(y+.6)}H${n(x+w-.7)}`);}
function lime(p,o){
 const l=o.level,c=o.culture,S=styles[c],base=c==='marsh'?19.3:20.5;
 if(l===1){
  p.out('M5 16.4L7 20H17L19 16.4');p.line('M5 16.4Q12 18.6 19 16.4');
  p.out(`M7.5 14.9L8.5 ${n(11.6+S.crown)}L11.5 11L13.4 14.6M12 11.8L15.3 ${n(12+S.spread)}L16.5 15`);
  p.solid('M8.7 18L9.8 16.8H14.5L15.6 18.5H8.7Z',2);p.key('M10.6 18.2L12 16.9L13.4 18.2');
  p.material(`M${n(6.5+S.spread)} 18L8 19`);p.worked('M7 20H17');
 }else{
  const x=l===2?12:l===3?10.6:9.5,width=l===2?10.2+S.spread:10.6+S.spread,left=n(x-width/2),right=n(x+width/2),top=n((l===2?11:l===3?8.8:l===4?7.4:6.2)+S.crown),neck=width*.31;
  if(l>=4){const bx=18,bt=l===4?10:7.8;p.out(`M${n(right+.6)} 17.6L${n(bx-2.2)} ${bt}H${n(bx+2.2)}L21 17.6`);if(!p.s)p.line(`M${n(bx-1.8)} ${n(bt+1.8)}H${n(bx+2.4)}`);}
  // Wide taper, open charging rim, bottom draw arch. No baking chamber or chimney.
  p.out(`M${left} ${base}L${n(x-neck)} ${top}M${n(x+neck)} ${top}L${right} ${base}`);
  p.line(ellipse(x,top,n(neck),.65));p.line(`M${left} ${base}H${right}`);
  darkArch(p,x,base,2.1,4.5);p.key(`M${n(x-1.1)} ${n(base-1.2)}H${n(x+1.1)}`);
  masonry(p,o,n(x-neck),n(x+neck),n(top+1.4),n(base-5));
  if(l===3)basin(p,16.8,17.5,4.4);
  if(l===4){p.key('M17.5 19.5L19 18.4L20.5 19.5');}
  if(l===5)basin(p,16,17.5,4.8);
  if(l>=3&&!p.s)p.detail(`M${n(x-neck+.7)} ${n(top-.2)}L${n(x-.5)} ${n(top-2)}L${n(x+1.5)} ${n(top-.2)}`);
  if(c==='mountain')p.material(`M${n(left-.6)} ${base}L${n(left-1)} ${n(base-5)}L${n(left+.1)} ${n(top+2)}`);
  if(c==='holy')p.material(`M${n(x-neck-.4)} ${n(top+1.2)}H${n(x+neck+.4)}`);
  p.worked(`M${left} ${base}H${right}`);
 }
 if(c==='marsh')p.out('M4 21H21');
}
function bellows(p,y,sideAt,curved=false,way=false){
 // A leather bag between two handled boards, narrowing to a real tuyere.
 const back=curved?2.6:2.9;
 const bag=`M6.5 ${n(y-.6)}Q4.5 ${n(y-2.4)} ${back} ${n(y-1.6)}Q1.8 ${y} ${back} ${n(y+1.6)}Q4.5 ${n(y+2.4)} 6.5 ${n(y+.6)}Z`;
 p.leather(bag);
 p.out(`M2.4 ${n(y-2.8)}L6.5 ${n(y-.6)}M2.4 ${n(y+2.8)}L6.5 ${n(y+.6)}`);
 if(p.s)p.line(`M6.5 ${y}H${n(sideAt(y))}`);
 else p.line(`M6.5 ${n(y-.6)}H${n(sideAt(y-.6))}M6.5 ${n(y+.6)}H${n(sideAt(y+.6))}`);
 if(p.l)p.mask(`M3.7 ${n(y-1.2)}Q3.2 ${y} 3.7 ${n(y+1.2)}H4.2Q3.7 ${y} 4.2 ${n(y-1.2)}Z`);
 if(way)p.mask(`M5 ${n(y-.8)}Q4.6 ${y} 5 ${n(y+.8)}H5.5Q5.1 ${y} 5.5 ${n(y-.8)}Z`);
}
function smelterFire(p,base,open=false,tall=false){
 const h=open?3.2:tall?3.2:2.65;
 const pt=(x,y)=>`${n(12.4+(x-12.4)*(open?.88:1))} ${n(base+y)}`;
 const flame=p.s?`M${pt(11.3,-.35)}Q${pt(10.2,-1.15)} ${pt(12.6,-h)}Q${pt(12.1,-1.4)} ${pt(13.7,-1.65)}Q${pt(14.1,-.35)} ${pt(11.3,-.35)}Z`:`M${pt(11.3,-.3)}Q${pt(10.35,-1.15)} ${pt(11.4,-2.15)}Q${pt(11.15,-1.35)} ${pt(11.9,-1.4)}Q${pt(12.75,-1.8)} ${pt(12.6,-h)}Q${pt(14.3,-1.55)} ${pt(13.6,-.7)}Q${pt(13.2,-.15)} ${pt(11.3,-.3)}Z`;
 if(open)p.glow(flame);
 else{p.mask(flame);p.key(`M12.4 ${n(base-.8)}Q12.2 ${n(base-1.2)} 12.6 ${n(base-1.6)}`);}
}
function smelting(p,o){
 const l=o.level,c=o.culture,way=o.method==='iron',S=styles[c],raised=c==='marsh',base=raised?(way?17.8:19):20;
 const x=12.4,left=l<=2?8:8.4,right=l<=2?17:16.5,top=n((l===1?15:l===2?11:l===3?9:l===4?5.8:3.7)+(l===1?S.crown*.4:S.crown*.35));
 const wind=c==='desert',shaft=c==='mountain'||c==='tropical',vault=c==='dark',squat=c==='northern'||c==='holy',ceramic=c==='fungal';
 const sideAt=y=>{
  if(l===1)return left+.6*(y-top)/(base-top);
  if(vault||squat)return left;
  if(wind)return left+(10.7-left)*(base-y)/(base-top-2);
  if(shaft||l>=4)return left+(10.4-left)*(base-y)/(base-top);
  const t=1-Math.sqrt(Math.max(0,(y-top)/(base-top)));return left+(10.8-left)*t*t;
 };
 if(l===1){
  p.out(`M${left} ${top}L${n(left+.6)} ${base}H${n(right-.6)}L${right} ${top}`);
  p.solid(`M${n(left+.3)} ${n(top+.2)}Q${x} ${n(top-1.4)} ${n(right-.3)} ${n(top+.2)}Q${x} ${n(top+2.6)} ${n(left+.3)} ${n(top+.2)}Z`,2);
  smelterFire(p,n(top+.8),true);
 }else{
  if(vault){
   p.out(`M15.3 ${base}V${n(top-1.8)}H18.8V${base}`,4);
   const body=`M${left} ${base}V${n(top+4)}Q${left} ${n(top+1)} ${x} ${n(top+1)}Q${right} ${n(top+1)} ${right} ${n(top+4)}V${base}`;
   p.out(body);p.mask(body+'Z',3);
  }
  else if(wind){p.out(`M${left} ${base}L10.7 ${n(top+2)}M14 ${n(top+2)}L${right} ${base}`);p.out(`M10.7 ${n(top+2)}V${n(top+.2)}Q10.7 ${n(top-1.5)} 14.8 ${n(top-1.5)}V${n(top+.3)}H14V${n(top+2)}`);}
  else if(squat){p.out(`M${left} ${base}V${n(top+1)}H${right}V${base}`);p.line(`M10.8 ${n(top+1)}V${n(top-1)}H13.7V${n(top+1)}`);}
  else if(shaft||l>=4){p.out(`M${left} ${base}L10.4 ${top}H14.4L${right} ${base}`);p.line(`M10.6 ${n(top+1.7)}H14.2`);}
  else{p.out(`M${left} ${base}Q${left} ${top} 10.8 ${top}M14 ${top}Q${right} ${top} ${right} ${base}`);p.line(`M10.8 ${top}H14`);}
  if(p.s)p.solid(`M10.2 ${base}Q${x} ${n(base-(l>=4?7.2:6.15))} 14.6 ${base}Z`,2);else darkArch(p,x,base,2.2,l>=4?4.8:4.1);
  smelterFire(p,base,false,l>=4);
  if(!p.s&&!(c==='infernal'&&way))masonry(p,o,9.2,15.3,n(top+2.3),n(base-5.6));
 }
 if(l!==1)p.line(`M${left} ${base}H${right}`);
 const ay=n(l===1?18:base-3.1);
 if(wind){if(way)p.fine(`M3.1 ${n(top-.8)}Q5.8 ${n(top-2)} 8 ${n(top-.8)}`);}
 else if(shaft){
  if(c==='tropical'){
   const deck=n(l===1?top+1.7:top+2.3);
   p.out(`M3.2 ${base}V${deck}H${n(sideAt(deck))}M6 ${deck}V${base}`);
   if(way)p.line(`M3.2 ${n((deck+base)/2)}H6`);
   if(!p.s&&way)p.fine(`M3.2 ${n(deck+(base-deck)*.25)}H6M3.2 ${n(deck+(base-deck)*.75)}H6`);
  }
  else if(way)p.out(`M3.2 ${base}V${n(top+2.2)}L5.5 ${n(top+.5)}L7 ${n(top+4)}`);
 }else if(!(c==='holy'&&way)&&!(ceramic&&way)&&!(c==='infernal'&&way)&&!(vault&&way)&&!raised)bellows(p,ay,sideAt,c==='sylvan',c==='sylvan'&&way);
 if(raised){p.out(`M6.2 ${base}V21H18V${base}`);if(way)p.line('M6.2 19.5H18');}
 if(c==='northern'&&way&&l!==3)p.out(`M3.1 ${n(top-2)}H6.5V${n(top+.5)}`);
 if(c==='holy'&&way){p.out('M3.2 20V17H6.4V20');if(!p.s)p.out('M4 16.5V14.4H6V16.5');}
 if(vault&&way)p.out(`M8.9 ${n(top+2)}V${n(top-.5)}M8 ${n(top-.5)}H9.8`);
 if(c==='infernal'&&way&&l>=2)p.line(`M10 ${n(base-5.5)}V${n(top+3.5)}H14.2V${n(base-5.5)}`);
 if(ceramic&&way){const y1=n(base-3.7),y2=n(l===1?base-5.2:base-6.6);p.line(`M${n(sideAt(y1))} ${y1}H${n(sideAt(y1)-1.8)}M${n(sideAt(y2))} ${y2}H${n(sideAt(y2)-1.8)}`);}
 // Remove the unreadable cantilever brackets and loose casting-trough outline.
 // The largest furnace has a proper wide masonry plinth instead.
 if(l===5&&!raised)p.out(`M${n(left-1)} ${base}V21.6H${n(right+1)}V${base}Z`);
 p.worked(`M${n(left+(l===1?.6:0))} ${base}H${n(right-(l===1?.6:0))}`);
 if(way){if(p.s)p.dot(21.3,2.7);else p.solid('M20.7 2.7Q21.3 1.5 21.9 2.7Q21.3 3.9 20.7 2.7Z');}
}
function draw(o,H){if(!supports(o))return null;const p=painter(o,H);({R04:charcoal,R07:lime,R10:smelting}[o.family])(p,o);return p.result();}
module.exports={families,supports,draw};
