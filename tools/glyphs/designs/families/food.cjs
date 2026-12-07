'use strict';
// CG002: native 24-unit production drawings. Names/caps/method eligibility stay canonical.
const calibration=require('../samples.cjs');
const families=['F07','F08','F11'];
const supports=o=>families.includes(o.family);
const n=v=>Math.round(v*100)/100;
function hash(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function roughPath(d,o,H){
 if(o.adv!=='primitive')return d;
 const seed=[o.family,o.culture,o.level].join('|'),wander=(x,y)=>{const h=hash(seed+':'+Math.round(x*20)+','+Math.round(y*20));return [((h&65535)/65535-.5)*.22,((h>>>16)/65535-.5)*.22];};
 const P=H.pen(wander),t=d.match(/[MLHVQZ]|-?\d*\.?\d+(?:e-?\d+)?/g)||[];let i=0;
 while(i<t.length){const cmd=t[i++];if(cmd==='M'||cmd==='L')P[cmd](+t[i++],+t[i++]);else if(cmd==='H'||cmd==='V')P[cmd](+t[i++]);else if(cmd==='Q')P.Q(+t[i++],+t[i++],+t[i++],+t[i++]);else if(cmd==='Z')P.Z();else throw Error('Unsupported rough contour '+cmd);}
 return P.d;
}
function shiftY(d,dy){
 const t=d.match(/[MLHVQZ]|-?\d*\.?\d+(?:e-?\d+)?/g)||[];let i=0,out='';
 while(i<t.length){const c=t[i++];out+=c;if(c==='M'||c==='L')out+=t[i++]+' '+n(+t[i++]+dy);else if(c==='H')out+=t[i++];else if(c==='V')out+=n(+t[i++]+dy);else if(c==='Q')out+=t[i++]+' '+n(+t[i++]+dy)+' '+t[i++]+' '+n(+t[i++]+dy);else if(c!=='Z')throw Error('Unsupported shifted contour '+c);}
 return out;
}
function pen(o,H){
 const els=[],tier=o.tier||'m',small=tier==='s',large=tier==='l';
 function add(d,{kind='ink',accent=false,fill=null,stroke=true,rough=false,cap,depth=0,hide=false}={}){if(d)els.push({d:rough?roughPath(d,o,H):d,w:H.W[kind],accent,fill,stroke,depth,...(hide?{hide:true}:{}),...(cap?{cap}:{})});}
 return {els,small,large,tier,
  out:d=>add(d,{rough:true}),line:d=>add(d),key:d=>add(d,{kind:'fine',accent:true}),
  solid:(d,accent=false,depth=0)=>add(d,{fill:accent?'accent':'ink',stroke:false,accent,depth}),
  shade:d=>add(d,{fill:'ink',stroke:false,depth:2}),
  cut:d=>add(d,{hide:true,stroke:false,depth:1}),
  frontCut:d=>add(d,{hide:true,stroke:false,depth:0}),
  rearRim:d=>add(d,{depth:1}),
  rearOutline:d=>add(d,{rough:true,depth:1}),
  fine:d=>add(d,{kind:'fine'}),
  behind:d=>add(d,{rough:true,depth:2}),
  backLine:d=>add(d,{depth:2}),
  backMaterial(d){if(o.adv!=='primitive'&&!small)add(d,{kind:'fine',depth:2});},
  backWorked(d){if(o.adv==='advanced')add(d,{kind:'bold',cap:'butt',depth:2});},
  material(d){if(o.adv!=='primitive'&&!small)add(d,{kind:'fine'});},
  detail(d){if(o.adv!=='primitive'&&large)add(d,{kind:'hair'});},
  finished(x0=4,x1=20,y=21){if(o.adv==='advanced')add(`M${x0} ${y}H${x1}`,{kind:'bold',cap:'butt'});},
  worked(d){if(o.adv==='advanced')add(d,{kind:'bold',cap:'butt'});},
  result(){return {els,accent:H.DRESS[o.culture].accent,tier};},
 };
}
function mouth(p,x,y,w,h,{fire=false}={}){
 const bottom=y+h,c=x+w/2;
 p.shade(`M${x} ${n(bottom)}V${n(y+h*.5)}Q${x} ${y} ${n(c)} ${y}Q${n(x+w)} ${y} ${n(x+w)} ${n(y+h*.5)}V${n(bottom)}Z`);
 // Native transparent masks cut the object out of the recess on either paper colour.
 if(fire){
  const logY=bottom-1.2,logX=x+w*.18,logW=w*.64;
  p.cut(`M${n(logX)} ${n(logY-.65)}H${n(logX+logW)}V${n(logY+.65)}H${n(logX)}Z`);
  if(!p.small&&h>=4.5){const fy=logY-1.8;p.cut(`M${n(c-1.1)} ${n(fy+.7)}Q${n(c-1.5)} ${n(fy-.7)} ${n(c)} ${n(fy-2.1)}Q${n(c+.1)} ${n(fy-.7)} ${n(c+1)} ${n(fy-.1)}Q${n(c+1.5)} ${n(fy+1)} ${n(c-1.1)} ${n(fy+.7)}Z`);}
  p.key(`M${n(logX+.5)} ${n(logY)}H${n(logX+logW-.5)}`);
 }else{
  const a=x+w*.15,b=x+w*.85,base=bottom-.7,top=base-Math.min(h*.4,2.8);
  p.cut(`M${n(a)} ${n(base-.5)}Q${n(a)} ${n(top)} ${n(a+(b-a)*.28)} ${n(top)}Q${n(c)} ${n(top-.35)} ${n(b-(b-a)*.28)} ${n(top)}Q${n(b)} ${n(top)} ${n(b)} ${n(base-.5)}Q${n(c)} ${n(base+.2)} ${n(a)} ${n(base-.5)}Z`);
  if(!p.small)p.key(`M${n(c-w*.16)} ${n(top+.7)}L${n(c-w*.03)} ${n(base-.8)}`);
  if(p.large)p.fine(`M${n(c+w*.09)} ${n(top+.65)}L${n(c+w*.22)} ${n(base-.85)}`);
 }
 if(p.large)p.fine(`M${n(x-1)} ${n(bottom)}V${n(y+h*.5)}Q${n(x-1)} ${n(y-1)} ${n(c)} ${n(y-1)}Q${n(x+w+1)} ${n(y-1)} ${n(x+w+1)} ${n(y+h*.5)}V${n(bottom)}`);
}
function shell(p,c,l,left,right,top,floor,flue){
 const bevel=c==='mountain'?2:c==='infernal'?1.6:1;
 if(['heartland','mountain','holy','maritime','infernal'].includes(c)){
  p.out(flue?`M${left} ${floor}V${n(top+bevel)}L${n(left+bevel)} ${top}H${n(right-4)}V${n(top-2.8)}H${n(right-2)}V${top}L${right} ${n(top+bevel)}V${floor}Z`:`M${left} ${floor}V${n(top+bevel)}L${n(left+bevel)} ${top}H${n(right-bevel)}L${right} ${n(top+bevel)}V${floor}Z`);
 }else if(c==='tropical'&&!p.small){p.out(`M${left} ${floor}V${n(top+4)}H${n(left+2)}V${n(top+2)}H${n(left+4)}V${top}H${n(right-4)}V${n(top+2)}H${n(right-2)}V${n(top+4)}H${right}V${floor}Z`);}
 else{p.out(`M${left} ${floor}V${n(top+5)}Q${left} ${top} 12 ${top}Q${right} ${top} ${right} ${n(top+5)}V${floor}Z`);}
}
function baking(p,o){
 const c=o.culture,l=o.level,method=!!o.method;
 if((c==='tropical'&&l<=2)||(c==='northern'&&l===1)){
  const y=l===1?16:14;
  p.out(`M4 ${y}Q12 ${n(y-1.7)} 20 ${y}L18 ${n(y+2)}H6Z`);
  p.solid(`M7 ${n(y-.6)}Q8 ${n(y-4)} 12 ${n(y-4)}Q16 ${n(y-4)} 17 ${n(y-.6)}Z`);p.key(`M10 ${n(y-2.5)}L9.5 ${n(y-1.2)}`);
  p.out(`M7 ${n(y+2)}L5 21M17 ${n(y+2)}L19 21`);
  if(l===2)p.out('M4 21V19H20V21');
  p.material(`M9 ${n(y-2.8)}L8.5 ${n(y-1.7)}M14 ${n(y-2.8)}L13.5 ${n(y-1.7)}`);
  p.finished();return;
 }
 const raised=c==='marsh',floor=raised?18.5:20.5;
 const top=[0,10,8.5,6.5,5,3][l]-(raised&&l<4?1:0);
 const left=l===1?4.5:3,right=24-left;
 const flue=l===3||l===4;
 shell(p,c,l,left,right,top,floor,flue&&!(method&&p.small));
 if(raised)p.out(`M${n(left+1.5)} ${floor}V21M${n(right-1.5)} ${floor}V21`);
 if(method&&l<=4){
  const h=[0,6.5,8,9,10][l];mouth(p,5,n(floor-h),5.5,h);mouth(p,13.5,n(floor-h),5.5,h);
 }else if(l<=3){const h=[0,6.7,8,9.2][l],w=l===1?9:l===2?10:11;mouth(p,n(12-w/2),n(floor-h),w,h);}
 else if(l===4){mouth(p,5,n(floor-10),8,10);mouth(p,15,n(floor-8),4,8,{fire:!method});}
 else{const roof=top+3.8,breadH=5.8,fireTop=roof+breadH+2.5;mouth(p,6.5,roof,11,breadH);mouth(p,6.5,n(fireTop),11,n(floor-fireTop),{fire:!method});}
 if(p.small)p.key(`M${n(left+2)} ${floor}H${n(right-2)}`);
 // Seams stay beside the mouth, never through its upper arch.
 if(l!==4&&!method){
 if(['heartland','mountain','holy','infernal'].includes(c))p.material(`M${n(left+.5)} ${n(floor-2.5)}H${n(left+2)}M${n(right-2)} ${n(floor-2.5)}H${n(right-.5)}`);
 else if(c==='sylvan')p.material(`M${n(left+.4)} ${n(floor-1)}Q${n(left-1)} ${n(floor-.5)} ${n(left-1.5)} 21`);
 else if(c==='maritime'||c==='northern')p.material(`M${n(left+.5)} ${n(floor-1.8)}H${n(left+2)}M${n(right-2)} ${n(floor-1.8)}H${n(right-.5)}`);
 else if(c==='fungal')p.material(`M${n(left+1.3)} ${n(top+4.5)}Q${n(left+1.5)} ${n(top+2)} ${n(left+3)} ${n(top+1)}`);
 else p.material(`M${n(left+1)} ${n(floor-2)}V${n(floor-4)}`);
 }
 if(c==='infernal')p.detail(`M${n(left+.8)} ${n(top+4)}V${n(top+6)}M${n(right-.8)} ${n(top+4)}V${n(top+6)}`);
 p.finished(raised?5:4,raised?19:20,21);
 if(method){if(p.small)p.line('M21.3 2.7H21.31');else p.solid('M20.3 2.7Q20.3 1.7 21.3 1.7Q22.3 1.7 22.3 2.7Q22.3 3.7 21.3 3.7Q20.3 3.7 20.3 2.7Z');}
}
function cooking(p,o,H){
 const c=o.culture,l=o.level;
 if(l===3){
  // The four accepted civilized samples are byte-identical; other finishes build from them.
  let s=calibration.building({...o,culture:['heartland','mountain','desert','tropical'].includes(c)?c:'heartland',adv:'civilized'},H);
  if(o.adv==='civilized'&&['heartland','mountain','desert','tropical'].includes(c))return s;
  for(const e of s.els){if(o.adv==='primitive'&&!e.accent&&e.w!==H.W.ink)continue;if(c==='marsh'&&['M8 20V21M16 20V21','M5 21H19'].includes(e.d))continue;let d=c==='marsh'?shiftY(e.d,-2):e.d;p.els.push({...e,d:o.adv==='primitive'&&e.stroke&&!e.accent?roughPath(d,o,H):d});}
  if(c==='northern')p.material('M3.5 21H20.5');
  if(c==='marsh'){p.out('M3.5 18H20.5M5 18V21.5M19 18V21.5');p.finished(4,20,21.5);return p.result();}
  if(c==='fungal')p.detail('M8 14Q12 16 16 14');
  p.finished();return p.result();
 }
 const lft=l===1?8:l===2?7:6,rgt=24-lft,rim=l===1?13:l===2?12:10,base=l<=2?21:17;
 const knob=l===1?9:l===2?8:4,crown=knob+2;
 p.out(`M${lft} ${rim}V${base}H${rgt}V${rim}`);
 p.out(`M${n(lft-1)} ${rim}Q${n(lft+1)} ${crown} 10.5 ${crown}V${knob}H13.5V${crown}Q${n(rgt-1)} ${crown} ${n(rgt+1)} ${rim}Z`);
 if(p.small)p.out(`M${lft} ${n(rim+2)}H${n(lft-2)}M${rgt} ${n(rim+2)}H${n(rgt+2)}`);
 else p.out(`M${lft} ${n(rim+1.5)}H${n(lft-2)}V${n(rim+3)}H${lft}M${rgt} ${n(rim+1.5)}H${n(rgt+2)}V${n(rim+3)}H${rgt}`);
 p.key(`M${n(lft+2)} ${rim}H${n(rgt-2)}`);
 if(l>=4){const x=l===4?6:3.5;p.out(`M${x} 17V21H${24-x}V17`);if(l===5)p.out('M3.5 17H6M18 17H20.5');p.material('M10 19H14');}
 if(c==='northern'||c==='marsh')p.material(`M${n(lft+1)} ${n(base-1.8)}H${n(rgt-1)}`);
 else if(c==='mountain')p.material(`M${n(lft+2)} ${n(rim+2)}V${n(base-1)}M${n(rgt-2)} ${n(rim+2)}V${n(base-1)}`);
 else if(['desert','tropical','fungal'].includes(c))p.detail(`M${n(lft+2)} ${n(rim+2)}Q12 ${n(rim+4)} ${n(rgt-2)} ${n(rim+2)}`);
 else p.material(`M${n(lft+2)} ${n(base-2)}H${n(rgt-2)}`);
 p.finished();return p.result();
}
function dairy(p,o){
 const c=o.culture,l=o.level;
 function pore(x,y,r){p.solid(`M${n(x-r)} ${n(y)}Q${x} ${n(y-r*1.5)} ${n(x+r)} ${y}Q${x} ${n(y+r*1.5)} ${n(x-r)} ${y}Z`);}
 function wedge(k,cx){
  const cy=21-5*k,pt=(x,y)=>`${n(cx+(x-12)*k)} ${n(cy+(y-14)*k)}`;
  const d=`M${pt(4,11)}L${pt(16,6)}Q${pt(20,7)} ${pt(20,12)}L${pt(20,18)}Q${pt(13,21)} ${pt(4,17)}Z`;
  if(l>1)p.cut(d);p.out(d);p.line(`M${pt(4,11)}Q${pt(12,14)} ${pt(20,12)}`);
  if(l===1||!p.small)pore(n(cx+3.5*k),n(cy+1.8*k),n(.9*k));
  if(p.large&&l===1)pore(n(cx+1.4*k),n(cy-4.3*k),n(.8*k));
  p.key(`M${pt(18.3,13.7)}L${pt(18.3,17.8)}`);
  p.worked(`M${pt(4,17)}Q${pt(13,21)} ${pt(20,18)}`);
 }
 if(l===1){wedge(.7,12);return;}
 // Milk can remains present and grows through every later level; cheese sits in front.
 const [left,right,neckL,neckR,top,shoulder]=[
  null,null,[5.8,11.8,7.3,10.3,9,12],[5,12.5,6.8,10.7,6.7,10.5],
  [4.5,13,6.5,11,4.5,8.5],[4,13.5,6.2,11.3,3,7.5]
 ][l],cx=(left+right)/2;
 p.behind(`M${neckL} ${top}Q${cx} ${n(top-1.3)} ${neckR} ${top}V${n(top+2.4)}L${right} ${shoulder}V20Q${cx} 22 ${left} 20V${shoulder}L${neckL} ${n(top+2.4)}Z`);
 if(!p.small)p.backLine(`M${neckL} ${top}H${neckR}`);
 if(p.small)p.behind(`M${left} ${n(shoulder+1)}H${n(left-2)}V${n(shoulder+4)}H${left}`);
 else p.behind(`M${left} ${shoulder}H${n(left-2)}Q${n(left-3)} ${n(shoulder+2)} ${n(left-2)} ${n(shoulder+4)}H${left}M${right} ${shoulder}H${n(right+2)}Q${n(right+3)} ${n(shoulder+2)} ${n(right+2)} ${n(shoulder+4)}H${right}`);
 if(['desert','tropical','fungal','holy'].includes(c))p.backMaterial(`M${n(left+1)} ${n(shoulder+1.5)}Q${cx} ${n(shoulder+3)} ${n(right-1)} ${n(shoulder+1.5)}`);
 else if(['mountain','dark','infernal'].includes(c))p.backMaterial(`M${n(left+1)} ${n(shoulder+1.5)}H${n(right-1)}`);
 else p.backMaterial(`M${n(left+1.4)} ${n(shoulder+1.5)}V17`);
 p.backWorked(`M${left} 20Q${cx} 22 ${right} 20`);
 if(l<=3){wedge(l===2?.4:.5,l===2?15:16);return;}
 const a=l===4?12:10.5,b=21.5,m=(a+b)/2,y=l===4?16:15,t=l===4?14.5:12.5;
 function hole(x,yy,r,depth=0){p.solid(`M${n(x-r)} ${n(yy)}A${r} ${r} 0 1 0 ${n(x+r)} ${yy}A${r} ${r} 0 1 0 ${n(x-r)} ${yy}Z`,false,depth);}
 if(p.small){
  // At inline size the removed wedge is a strong silhouette, with one broad round hole.
  const wheel=`M${b} ${y}L${n(m-1)} ${n(y+1.3)}L${b} 20Q${m} 23 ${a} 20Q${a} ${t} ${m} ${t}Q${b} ${t} ${b} ${y}Z`;
  p.cut(wheel);p.out(wheel);hole(n(m-1.2),19,1.05);
  p.key(`M${n(a+1)} ${n(y+1.7)}Q${n(a+1)} 19.8 ${n(m-2)} 20.3`);
  p.worked(`M${b} 20Q${m} 23 ${a} 20`);return;
 }
 const q=n(m-1),r=n(m+1);
 const wheel=`M${a} ${y}Q${a} ${t} ${m} ${t}Q${b} ${t} ${b} ${y}V20L${q} 19L${r} 21Q${a} 22 ${a} 20Z`;
 p.cut(wheel);
 // The curved front rind is nearer the viewer than the cut wall, and hides its lower edges.
 // Do not draw the back-facing near cut plane as if the viewer could see through the rind.
 const front=`M${a} ${y}Q${n(a+1)} ${n(y+3)} ${r} ${n(y+2.1)}V21Q${a} 22 ${a} 20Z`;
 p.frontCut(front);p.out(front);
 p.rearOutline(`M${a} ${y}Q${a} ${t} ${m} ${t}Q${b} ${t} ${b} ${y}V20L${q} 19`);
 // The centre's descending edge is hidden from this angle; drawing it creates a see-through wall.
 p.rearRim(`M${r} ${n(y+2.1)}L${q} ${y}H${b}`);
 hole(n((q+b)/2),n(y+2.1),.95,1);
 hole(n(a+1.9),19.1,.75);
 if(p.large)hole(n(m-.9),n(t+1),.65,1);
 p.key(`M${r} ${n(y+2.1)}V21`);
 p.worked(`M${r} 21Q${a} 22 ${a} 20`);
}
function draw(o,H){
 const p=pen(o,H);
 if(o.family==='F07')baking(p,o);
 else if(o.family==='F08')return cooking(p,o,H);
 else dairy(p,o);
 return p.result();
}
module.exports={families,supports,draw};
