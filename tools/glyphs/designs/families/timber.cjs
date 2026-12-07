'use strict';
// CG004 R6: cylindrical stock, fine workshop walls and a readable slider-crank.
const families=['R01','R02','R03'],supports=o=>families.includes(o.family),n=v=>Math.round(v*100)/100;
function hash(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function rough(d,o,H){
 if(o.adv!=='primitive')return d;
 const seed=[o.family,o.culture,o.level].join('|'),P=H.pen((x,y)=>{const h=hash(seed+':'+Math.round(x*20)+','+Math.round(y*20));return [((h&65535)/65535-.5)*.22,((h>>>16)/65535-.5)*.22];});
 const t=d.match(/[MLHVQZ]|-?\d*\.?\d+(?:e-?\d+)?/g)||[];let i=0;
 while(i<t.length){const c=t[i++];if(c==='M'||c==='L')P[c](+t[i++],+t[i++]);else if(c==='H'||c==='V')P[c](+t[i++]);else if(c==='Q')P.Q(+t[i++],+t[i++],+t[i++],+t[i++]);else if(c==='Z')P.Z();else throw Error('Unsupported contour '+c);}return P.d;
}
function pens(o,H){
 const els=[],small=o.tier==='s',large=o.tier==='l';let depth=0;
 function add(d,{w='ink',accent=false,fill=null,stroke=true,irregular=false,cap,hide=false}={}){if(d)els.push({d:irregular?rough(d,o,H):d,w:H.W[w],accent,fill,stroke,depth,...(cap?{cap}:{}),...(hide?{hide:true}:{})});}
 return {els,small,large,out:d=>add(d,{irregular:true}),line:d=>add(d),fine:d=>add(d,{w:'fine'}),key:d=>add(d,{w:'fine',accent:true}),solid:(d,accent=false)=>add(d,{fill:accent?'accent':'ink',accent,stroke:false}),
 at(d,fn){const old=depth;depth=d;fn();depth=old;},cut:d=>add(d,{hide:true,stroke:false}),roughSolid:d=>add(d,{fill:'ink',stroke:false,irregular:true}),stem:d=>add(d,{w:o.adv==='advanced'?'bold':'ink'}),support:d=>add(d,{w:o.adv==='advanced'?'bold':'ink',irregular:true}),
 material(d){if(!small&&o.adv!=='primitive')add(d,{w:'fine'});},detail(d){if(large&&o.adv!=='primitive')add(d,{w:'hair'});},worked(d){if(o.adv==='advanced')add(d,{w:'bold',cap:'butt'});},result:()=>({els,tier:o.tier,accent:H.DRESS[o.culture].accent})};
}
function oval(p,x,y,rx,ry,fill=false){const d=`M${n(x-rx)} ${y}Q${n(x-rx)} ${n(y-ry)} ${x} ${n(y-ry)}Q${n(x+rx)} ${n(y-ry)} ${n(x+rx)} ${y}Q${n(x+rx)} ${n(y+ry)} ${x} ${n(y+ry)}Q${n(x-rx)} ${n(y+ry)} ${n(x-rx)} ${y}Z`;fill?p.solid(d):p.out(d);}
function axe(p,{x=18,y=14,k=1,compact=false}={}){
 const pt=(a,b)=>`${n(x+a*k)} ${n(y+b*k)}`;
 // One closed contour: a broad wooden haft seats in the head without crossing it.
 const d=`M${pt(-3.5,-3.8)}Q${pt(-4.5,-1.2)} ${pt(-3.5,1.5)}L${pt(-.6,.1)}Q${pt(-1.1,3.8)} ${pt(-3.1,7.1)}L${pt(-2,7.1)}Q${pt(.2,3.8)} ${pt(.8,-.3)}L${pt(2.5,-.3)}L${pt(2.5,-2.3)}${compact&&!p.large?'':`L${pt(0,-2.3)}`}Z`;
 if(p.small)p.solid(d);else p.stem(d);
 if(p.large)p.fine(`M${pt(-.6,.1)}L${pt(.8,-.3)}`);
 if(!compact||p.large)p.key(`M${pt(-3.3,-2.7)}Q${pt(-3.8,-1.2)} ${pt(-3.2,.3)}`);
}
function log(p,{cx=17,cy=16,rx=3.5,ry=3.8,left=4.5,tilt=1.5,key=false,rings=true,grain=true,branch=true}={}){
 const top=n(cy-ry),bottom=n(cy+ry),lx=n(left),lt=n(top-tilt),lb=n(bottom-tilt),rr=n(cx+rx),ll=n(cx-rx);
 const sx=left+(cx-left)*.26,ty=x=>top-tilt*(cx-x)/(cx-left),bark=p.large&&branch&&grain?`L${n(sx+1)} ${n(ty(sx+1))}L${n(sx+.7)} ${n(ty(sx+.7)-1.8)}L${n(sx-.9)} ${n(ty(sx-.9)-1.8)}L${n(sx-.6)} ${n(ty(sx-.6))}`:'';
 const body=`M${cx} ${top}${bark}L${lx} ${lt}Q${n(left-2)} ${n(cy-tilt)} ${lx} ${lb}L${cx} ${bottom}Q${rr} ${bottom} ${rr} ${cy}Q${rr} ${top} ${cx} ${top}`;
 // The front face completes a real circular end; no straight line through it.
 p.cut(body+'Z');p.out(body);p.line(`M${cx} ${top}Q${ll} ${top} ${ll} ${cy}Q${ll} ${bottom} ${cx} ${bottom}`);
 if(rings&&!p.small){const r=rx*.48,h=ry*.48;let d=`M${n(cx+r)} ${cy}Q${n(cx+r)} ${n(cy-h)} ${cx} ${n(cy-h)}Q${n(cx-r)} ${n(cy-h)} ${n(cx-r)} ${cy}`;if(p.large)d+=`Q${n(cx-r)} ${n(cy+h)} ${cx} ${n(cy+h)}Q${n(cx+r)} ${n(cy+h)} ${n(cx+r)} ${cy}`;p.fine(d);}
 if(grain){const d=`M${n(left+.6)} ${n(cy-tilt-.3)}Q${n((left+cx)/2)} ${n(cy-.5)} ${n(cx-rx-1)} ${n(cy+.2)}`;if(key)p.key(d);else p.material(d);}
 if(!branch||!grain)p.detail(`M${n(left+1)} ${n(cy-tilt+1.1)}L${n(cx-rx-1.2)} ${n(cy+1.5)}`);
}
function tree(p,c,x,top,h){
 const k=h/18,pt=(a,b)=>`${n(x+a*k)} ${n(top+b*k)}`;let d;
 if(['northern','mountain'].includes(c))d=p.small?`M${pt(0,0)}L${pt(-5,12)}H${n(x+5*k)}Z`:`M${pt(0,0)}L${pt(-4,6)}H${n(x-2*k)}L${pt(-5,12)}H${n(x+5*k)}L${pt(2,6)}H${n(x+4*k)}Z`;
 else if(c==='desert')d=`M${pt(-5,6)}Q${pt(0,-1)} ${pt(5,6)}Q${pt(0,9)} ${pt(-5,6)}Z`;
 else d=`M${pt(-4,10)}Q${pt(-6,6)} ${pt(-2,5)}Q${pt(0,-1)} ${pt(3,4)}Q${pt(7,6)} ${pt(4,10)}Z`;
 if(p.small)p.roughSolid(d);else p.out(d);
 p.support(`M${pt(0,c==='desert'?7.5:['northern','mountain'].includes(c)?12:10)}V${n(top+h)}`);
 if(c==='desert')p.line(`M${pt(0,12)}L${pt(-3,6.96)}`);
 if(!['desert','northern','mountain'].includes(c))p.material(`M${pt(0,14)}L${pt(-2,10)}M${pt(0,15)}L${pt(2.3,10)}`);
}
function endFace(x,y,rx,ry){return `M${x} ${n(y-ry)}A${rx} ${ry} 0 0 1 ${x} ${n(y+ry)}A${rx} ${ry} 0 0 1 ${x} ${n(y-ry)}`;}
function cylinderSide(x,y,rx,ry,dx,dy){return `M${x} ${n(y-ry)}L${n(x+dx)} ${n(y+dy-ry)}A${rx} ${ry} 0 0 0 ${n(x+dx)} ${n(y+dy+ry)}L${x} ${n(y+ry)}`;}
function felledStock(p){
 const d=p.large?'M8 18.9L6.9 18.78L7.1 17.2H6.1L5.9 18.67L3.5 18.4Q2.4 20 3.5 21L8 21.5':'M8 18.9L3.5 18.4Q2.4 20 3.5 21L8 21.5';
 p.cut(d+'A2 1.3 0 0 0 8 18.9Z');p.out(d);p.line('M8 21.5A2 1.3 0 0 0 8 18.9');p.key('M8 18.9A2 1.3 0 0 0 8 21.5');
 if(p.large)p.fine(endFace(8,20.2,.8,.55));
}
function logPile(p,o){
 const l=o.level,cols=l===3?2:3,rows=l===5?3:2;
 const rx=1.8,ry=1.9,pitch=3.7,rise=3.2,left=cols===2?14.2:12.4,base=17.2,dx=-4,dy=-2;
 const tx=n(left+(rows-1)*pitch/2),ty=n(base-(rows-1)*rise);
 if(p.small){
  // At tiny size retain a rounded outer back; never substitute a flat slab.
  p.at(2,()=>{
   p.key(`M${tx} ${n(ty-ry)}L${n(tx+dx)} ${n(ty-ry+dy)}`);
   p.support(`M${n(tx+dx)} ${n(ty-ry+dy)}Q${n(tx+dx-rx*1.7)} ${n(ty+dy)} ${n(left+dx-.8)} ${n(base+dy-ry)}Q${n(left+dx-rx*1.7)} ${n(base+dy)} ${n(left+dx)} ${n(base+dy+ry)}L${left} ${n(base+ry)}`);
  });
 }else for(let row=0;row<rows;row++){
  const x=n(left+row*pitch/2),y=n(base-row*rise),d=cylinderSide(x,y,rx,ry,dx,dy);
  p.at(4-row,()=>{p.cut(d+`A${rx} ${ry} 0 0 0 ${x} ${n(y-ry)}Z`);p.line(d);});
 }
 for(let row=0;row<rows;row++)for(let i=0;i<cols-row;i++){
  const x=n(left+row*pitch/2+i*pitch),y=n(base-row*rise),d=endFace(x,y,rx,ry);
  p.cut(d+'Z');p.line(d);
  // Every visible cut receives the same ring treatment within its display tier.
  if(p.large)p.fine(endFace(x,y,.76,.8));
 }
 axe(p,{x:5.1,y:12.3,k:.77,compact:true});
 if(!p.small||l===3)felledStock(p);
}
function forestry(p,o){
 const c=o.culture,l=o.level;
 if(l===1){tree(p,c,7.5,3,18);axe(p);return;}
 if(l>=3){logPile(p,o);return;}
 const d=cylinderSide(18.3,16.7,2.7,2,-7.8,-.8);
 p.at(2,()=>{p.cut(d+'A2.7 2 0 0 0 18.3 14.7Z');p.stem(d);});
 const face=endFace(18.3,16.7,2.7,2);p.cut(face+'Z');p.line(face);
 if(p.large)p.fine(endFace(18.3,16.7,1.1,.8));
 axe(p,{x:6.3,y:12.3,k:.77,compact:true});
 felledStock(p);
}
function roof(p,c,left,right,eave,peak,details=true){
 const mid=(left+right)/2;
 if(['desert','infernal'].includes(c))p.out(`M${left} ${eave}L${n(left+.8)} ${n(eave-2)}H${n(right-.8)}L${right} ${eave}`);
 else if(['sylvan','fungal','dark'].includes(c))p.out(`M${left} ${eave}Q${mid} ${n(2*peak-eave)} ${right} ${eave}`);
 else p.out(`M${left} ${eave}L${mid} ${peak}L${right} ${eave}`);
 if(details&&c==='holy')p.detail(`M${n(left+5)} ${n(eave-1.4)}H${n(right-5)}`);
 if(details&&c==='tropical')p.detail(`M${n(left+1)} ${n(eave-.5)}L${n(left+2)} ${n(eave-.2)}M${n(right-2)} ${n(eave-.2)}L${n(right-1)} ${n(eave-.5)}`);
}
function blade(p,a,b,{width=2.2,teeth=4,tooth=1.1,taper=false}={}){
 const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy),u=[dx/len,dy/len],v=[-u[1],u[0]],pt=(x,y)=>`${n(a[0]+u[0]*x+v[0]*y)} ${n(a[1]+u[1]*x+v[1]*y)}`,w=x=>taper?1.3+(width-1.3)*x/len:width;
 let d=`M${pt(0,0)}L${pt(len,0)}L${pt(len,width)}`;
 for(let i=teeth;i>0;i--)d+=`L${pt((i-.5)*len/teeth,w((i-.5)*len/teeth)+tooth)}L${pt((i-1)*len/teeth,w((i-1)*len/teeth))}`;
 d+='Z';if(p.small)p.solid(d);else p.line(d);return {pt,len};
}
function handSaw(p,o){
 const l=o.level,c=o.culture;
 // Both early stages are bare tools and supported timber. Shelter starts at 3.
 if(l===1){
  const s=blade(p,[4.5,11.2],[15.5,8.5],{width:4.1,taper:true,teeth:p.small?3:p.large?5:4,tooth:p.small?1.4:1.1});
  p.support('M15.5 8.5L18.1 7.9Q21 9.8 20.1 12.4L16.5 13.4Z');
  p.key(`M${s.pt(3,.6)}L${s.pt(7,.6)}`);
 }else{
  const s=blade(p,[5,8.5],[18.4,10.5],{width:2.1,teeth:p.small?3:p.large?6:4,tooth:p.small?1.4:1.1});
  p.support(`M${s.pt(0,0)}L${s.pt(0,-2.1)}M${s.pt(s.len,0)}L${s.pt(s.len,-2.1)}`);
  p.key(`M${s.pt(3,.5)}L${s.pt(7,.5)}`);
 }
 log(p,{cx:17,cy:18.5,rx:3,ry:2,left:4.5,tilt:.7,grain:!p.small,branch:false});
 p.support('M6 19.8L4.5 21.5M17.8 20.5L19.2 21.5');
}
function rodMask(a,b,width){
 const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy),nx=-dy/len*width/2,ny=dx/len*width/2;
 return `M${n(a[0]+nx)} ${n(a[1]+ny)}L${n(b[0]+nx)} ${n(b[1]+ny)}L${n(b[0]-nx)} ${n(b[1]-ny)}L${n(a[0]-nx)} ${n(a[1]-ny)}Z`;
}
function sawDrive(p,c){
 const x=18.7,y=17,r=3.7,cy=11.8,k=p.small?2.7:3.2;
 p.at(2,()=>{
  if(c==='marsh'){
   if(!p.small){p.solid(`M${x} ${cy}L${n(x-k)} ${n(cy-k)}V${n(cy-.6)}Z`);p.solid(`M${x} ${cy}L${n(x+k)} ${n(cy+k)}V${n(cy+.6)}Z`);}
   else p.line(`M${n(x-k)} ${n(cy-k)}L${n(x+k)} ${n(cy+k)}`);
   p.line(`M${n(x-k)} ${n(cy+k)}L${n(x+k)} ${n(cy-k)}M${x} ${cy}V21`);
  }else if(c==='desert'){
   p.line(`M${x} 15V21M${x} 17L${n(x+1)} 10.5`);
   p.line(endFace(x,18.5,2.7,1.5));
   if(!p.small)p.line(`M${n(x-1.8)} 10.5H${n(x+2.2)}M${n(x-.8)} 10.5Q${x} 13.5 ${n(x+1)} 10.5`);
  }else{
   p.line(endFace(x,y,r,r));
   p.line(`M${n(x-r)} ${y}H${n(x+r)}M${x} ${n(y-r)}V${n(y+r)}`);
   if(!p.small)p.stem(`M${n(x-r)} ${n(y-1)}V${n(y+1)}M${n(x+r)} ${n(y-1)}V${n(y+1)}M${n(x-1)} ${n(y-r)}H${n(x+1)}M${n(x-1)} ${n(y+r)}H${n(x+1)}`);
  }
 });
 // Exposed hub -> offset crank pin -> connecting rod -> wall bearing.
 const hub=[x,y],pin=[16.5,14.6],bearing=[12.5,14.1],width=p.small?2.8:p.large?1.3:1.8;
 p.at(1,()=>{
  p.cut(rodMask(hub,pin,width));p.cut(rodMask(pin,bearing,width));
  p.stem(`M${x} ${y}L${pin[0]} ${pin[1]}L${bearing[0]} ${bearing[1]}`);
 });
 p.at(0,()=>{
  for(const point of p.small?[hub,pin]:[hub,pin,bearing]){
   const [px,py]=point,radius=p.small?1.4:p.large?.8:1.1;
   p.cut(endFace(px,py,radius,radius)+'Z');
   if(p.large)p.fine(endFace(px,py,.65,.65));else p.stem(`M${px} ${py}L${n(px+.01)} ${py}`);
  }
 });
}
function roofedPullSaw(p,o){
 // Same two-person blade, now in a complete workshop with supported timber.
 p.at(2,()=>{
  roof(p,o.culture,3,22,5.7,2.7,false);
  p.support(`M3 21V5.7${p.small?'':'H22'}M22 5.7V21`);
 });
 const s=blade(p,[5.5,10],[18.5,10.8],{width:2.1,teeth:p.small?2:p.large?6:4,tooth:p.small?1.4:1.1});
 p.support(`M${s.pt(0,0)}L${s.pt(0,-1.9)}M${s.pt(s.len,0)}L${s.pt(s.len,-1.9)}`);
 p.key(`M${s.pt(3,.5)}L${s.pt(7,.5)}`);
 log(p,{cx:16,cy:18.8,rx:3,ry:2,left:4.5,tilt:.7,grain:p.large,branch:false});
 p.support('M6 20.2L4.5 21.5M16 20.8L18 21.5');
}
function sawWorkshop(p,o){
 p.at(3,()=>{
  roof(p,o.culture,3,21,7.3,2.8,false);
  p.out('M3 21V7.3H21V21Z');
  if(!p.small)p.fine('M5 21V9.5H19V21');
 });
 p.at(2,()=>{
  if(p.small)p.stem('M10.4 9.5L12.2 11.7L10.4 13.9L12.2 16.1L10.4 18.3');
  else blade(p,[10.4,18.3],[10.4,9.5],{width:1.9,teeth:p.large?4:3,tooth:1});
  p.key('M10.7 10.3V12.8');
 });
 log(p,{cx:16,cy:18.8,rx:3,ry:2,left:4.5,tilt:.7,grain:p.large,branch:false});
 p.support('M6 20.2L4.5 21.5M16 20.8L18 21.5');
 if(p.large)p.material('M3 12H4.6M19.4 16H21');
}
function millSaw(p,o){
 if(o.level<=2){handSaw(p,o);return;}
 if(o.level===3){roofedPullSaw(p,o);return;}
 if(o.level===4){sawWorkshop(p,o);return;}
 poweredMill(p,o);
}
function poweredMill(p,o){
 const c=o.culture;
 p.at(3,()=>{
  if(p.small&&['desert','infernal'].includes(c))p.out('M3 7H12.5');else roof(p,c,3,12.5,7,2.8,false);
  p.support(`M3 21V7${p.small?'':'H12.5'}M12.5 7V12.9Q14.9 14.1 12.5 15.3V21`);
  if(p.large){p.fine('M5 21V9.2H10.5V21');p.material('M3 21H12.5');}
 });
 p.at(2,()=>{
  if(p.small)p.stem('M7.1 9.2L8.8 11.5L7.1 13.8L8.8 16.1L7.1 18.4');
  else blade(p,[7.1,18.4],[7.1,9.2],{width:1.9,teeth:p.large?4:3,tooth:.9});
  p.key('M7.4 10V12.4');
 });
 const d=cylinderSide(8,18.8,2,2,-3,-.6);
 p.at(1,()=>{p.cut(d+'A2 2 0 0 0 8 16.8Z');p.line(d);});
 const face=endFace(8,18.8,2,2);p.cut(face+'Z');p.line(face);
 if(p.large)p.fine(endFace(8,18.8,.8,.8));
 sawDrive(p,c);
}
function boards(p,left,right,top,{recess=false,h=p.small?1.6:2.2,gap=p.small?1.8:.9}={}){
 // Longitudinal flitches: domed top, full middle, curved bottom share one log end.
 const count=p.small?2:3,r=Math.min(3.1,(right-left)*.32),cx=n(right-r),rr=n(right-.4),ll=n(cx-r*.85);
 if(p.small){h=3.1;gap=2.2;}
 for(let i=0;i<count;i++){
  const y=n(top+i*(h+gap)),b=n(y+h),kind=i===0?'top':i===count-1?'bottom':'middle';let d,face;
  if(kind==='top'){d=`M${left} ${y}H${cx}Q${rr} ${y} ${rr} ${b}H${left}Z`;face=`M${cx} ${y}Q${ll} ${y} ${ll} ${b}`;}
  else if(kind==='bottom'){d=`M${left} ${y}H${rr}Q${rr} ${b} ${cx} ${b}H${left}Z`;face=`M${ll} ${y}Q${ll} ${b} ${cx} ${b}`;}
  else{d=`M${left} ${y}H${rr}Q${n(right+.1)} ${n(y+h/2)} ${rr} ${b}H${left}Z`;face=`M${n(cx-r)} ${y}Q${n(cx-r-.5)} ${n(y+h/2)} ${n(cx-r)} ${b}`;}
  if(recess)p.cut(d);
  if(!p.small)p.out(d);else if(!recess)p.roughSolid(d);
  if(!p.small||recess)p.fine(face);
  if(i===0)p.key(`M${n(left+.7)} ${n(y+h/2)}H${n(Math.min(cx-r-1,left+6))}`);
  if(p.large){
   const gy=kind==='bottom'?n(y+h*.3):n(y+h*.7),control=kind==='bottom'?n(b-.2):n(y+.2);
   p.fine(`M${n(cx-r*.5)} ${gy}Q${cx} ${control} ${n(cx+r*.5)} ${gy}`);
   p.detail(`M${n(left+.6)} ${n(y+h*.65)}H${n(cx-r-1)}`);
  }
 }
}
function seasoning(p,o){
 const c=o.culture,l=o.level,raised=['sylvan','tropical','marsh','fungal'].includes(c),base=20.5;
 if(l===1){
  log(p,{cx:17,cy:15.7,rx:3.5,ry:3.9,left:4.5,tilt:1.1,key:true});p.line('M6 18.6L4.5 21M17 19.6L19 21');p.worked('M4.5 21H7M17 21H19');return;
 }
 if(l<=3){
  boards(p,4.8,19.2,11.5);p.line('M6 19.9L4.5 21M18 19.9L19.5 21');
  if(l===3){p.out('M3 21V7.5M21 7.5V21');roof(p,c,3,21,7.5,3.5);p.material('M3 10L5 7.5M21 10L19 7.5');}
  p.worked('M4.5 21H7M17 21H19.5');return;
 }
 const left=l===4?3:7,right=21,eave=7.5,peak=l===4?3.5:2.8,dl=l===4?4.2:9,dr=l===4?19.8:19,dt=9.7;
 if(l===5){p.out('M7 20.5H3V12L7 10');p.material('M4.5 14V18.5');}
 p.out(`M${left} ${base}V${eave}H${right}V${base}Z`);roof(p,c,left,right,eave,peak);
 // An actual enclosed store with an open loading bay; the planks stay visible.
 p.at(1,()=>p.solid(`M${dl} ${base}V${dt}H${dr}V${base}Z`));
 if(!p.small)p.line(`M${dl} ${base}V${dt}H${dr}V${base}`);
 boards(p,n(dl+.6),n(dr-.6),l===4?11.5:12,{recess:true,h:p.small&&l===4?1.6:2.2,gap:p.small&&l===4?1.8:.9});
 if(raised)p.material(`M${left} ${base}V21.5M${right} ${base}V21.5`);
 if(c==='sylvan')p.material(`M${left} ${n(eave+2)}L${n(left+1.7)} ${eave}`);
 else if(['mountain','holy','dark','infernal'].includes(c))p.material(`M${left} 17H${n(dl-.5)}`);
 else if(!raised)p.material(`M${n(left+.8)} ${n(eave+.8)}V${n(base-1)}`);
 if(l===5)p.detail(`M${n((left+right)/2-1)} ${n(eave-1.3)}H${n((left+right)/2+1)}`);
 p.worked(`M${l===5?3:left} ${base}H${right}`);
}
function draw(o,H){const p=pens(o,H);if(o.family==='R01')forestry(p,o);else if(o.family==='R02')millSaw(p,o);else seasoning(p,o);return p.result();}
module.exports={families,supports,draw};
