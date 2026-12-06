'use strict';
// CG003 R3: tall reference-proportioned silos; accepted R2 preservation/warehouse retained.
const families=['F09','F05','C05'],n=v=>Math.round(v*100)/100;
const supports=o=>families.includes(o.family);
function hash(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function rough(d,o,H){
 if(o.adv!=='primitive')return d;
 const seed=[o.family,o.culture,o.level].join('|'),P=H.pen((x,y)=>{const h=hash(seed+':'+Math.round(x*20)+','+Math.round(y*20));return [((h&65535)/65535-.5)*.22,((h>>>16)/65535-.5)*.22];});
 const t=d.match(/[MLHVQZ]|-?\d*\.?\d+(?:e-?\d+)?/g)||[];let i=0;
 while(i<t.length){const c=t[i++];if(c==='M'||c==='L')P[c](+t[i++],+t[i++]);else if(c==='H'||c==='V')P[c](+t[i++]);else if(c==='Q')P.Q(+t[i++],+t[i++],+t[i++],+t[i++]);else if(c==='Z')P.Z();else throw Error('Unsupported contour '+c);}
 return P.d;
}
function pens(o,H){
 const els=[],small=o.tier==='s',large=o.tier==='l';
 function add(d,{w='ink',accent=false,fill=null,stroke=true,depth=0,hide=false,irregular=false,cap}={}){if(d)els.push({d:irregular?rough(d,o,H):d,w:H.W[w],accent,fill,stroke,depth,...(hide?{hide:true}:{}),...(cap?{cap}:{})});}
 return {els,small,large,
  out:d=>add(d,{irregular:true}),line:d=>add(d),fine:d=>add(d,{w:'fine'}),key:d=>add(d,{w:'fine',accent:true}),
  solid:(d,accent=false)=>add(d,{fill:accent?'accent':'ink',accent,stroke:false}),
  material(d){if(!small&&o.adv!=='primitive')add(d,{w:'fine'});},detail(d){if(large&&o.adv!=='primitive')add(d,{w:'hair'});},
  worked(d){if(o.adv==='advanced')add(d,{w:'bold',cap:'butt'});},
  result:()=>({els,tier:o.tier,accent:H.DRESS[o.culture].accent})};
}
function hangingFood(p,cx,rail,k,fish){
 const top=rail+2,pt=(x,y)=>`${n(cx+x*k)} ${n(top+y*k)}`;
 let d;
 if(fish)d=`M${pt(-2,0)}L${pt(0,.9)}L${pt(2,0)}L${pt(.7,2.3)}Q${pt(4,5.7)} ${pt(0,8.4)}Q${pt(-4,5.7)} ${pt(-.7,2.3)}Z`;
 else if(!p.large)d=`M${pt(1,0)}H${n(cx+3*k)}L${pt(2,3)}Q${pt(4,7)} ${pt(-.5,8.2)}Q${pt(-4.5,8.2)} ${pt(-3.5,4.5)}Q${pt(-2,2.3)} ${pt(1,2.5)}Z`;
 else d=`M${pt(1,2)}L${pt(1,.7)}Q${pt(-.3,.5)} ${pt(.1,-.4)}Q${pt(.5,-1.1)} ${pt(1.3,-.4)}Q${pt(1.8,-1.4)} ${pt(2.6,-.7)}Q${pt(3.3,.1)} ${pt(2,.8)}L${pt(2,2.9)}Q${pt(3.6,5.9)} ${pt(.5,7.8)}Q${pt(-2.6,9)} ${pt(-3.7,6.2)}Q${pt(-5,3.4)} ${pt(-1.8,2.5)}Q${pt(-.3,2.2)} ${pt(1,2)}Z`;
 if(p.small)p.solid(d);else p.out(d);
 const hanger=`M${n(cx+(fish?0:1.3*k))} ${rail}V${n(top+(fish||p.small?0:-.4*k))}`;
 if(p.small)p.key(hanger);else{p.line(hanger);p.key(fish?`M${pt(-1,5.8)}Q${pt(0,6.5)} ${pt(1,5.8)}`:`M${pt(-2.6,4.5)}Q${pt(-1,3.5)} ${pt(.3,4.6)}`);}
 if(p.large&&fish)p.solid(`M${pt(.4,7)}Q${pt(.8,6.4)} ${pt(1.2,7)}Q${pt(.8,7.6)} ${pt(.4,7)}Z`);
}
function preservation(p,o){
 const c=o.culture,l=o.level,fish=['northern','tropical','marsh','maritime','desert'].includes(c),a=l===1?6:l<=3?5:l===4?4.2:3.8,b=24-a,rail=[0,7,5.8,9,9,8.5][l],base=20.5;
 p.out(`M${n(a-1.2)} ${base}L${a} ${rail}M${b} ${rail}L${n(b+1.2)} ${base}`);
 p.out(`M${n(a-.5)} ${rail}H${n(b+.5)}`);
 if(!p.small)p.fine(`M${a} ${rail}L${n(a+(l===5?.9:1.6))} ${base}M${b} ${rail}L${n(b-(l===5?.9:1.6))} ${base}`);
 if(l<=2){
  const xs=l===1?[10,14]:[8.5,12,15.5];
  for(const [i,x]of xs.entries()){
   const top=rail+1.6,end=l===1?16.5:i===1?17.6:16.5;
   p.solid(`M${n(x-.7)} ${top}Q${n(x-.1)} ${n((top+end)/2)} ${n(x-.7)} ${end}H${n(x+.7)}Q${n(x+1.2)} ${n((top+end)/2)} ${n(x+.7)} ${top}Z`);
   p.line(`M${x} ${rail}V${top}`);
   if(i===0)p.key(`M${x} ${n(top+2)}V${n(end-1)}`);
  }
  if(l===2)p.material(`M${n(a-.8)} 16L${n(a+1.4)} 18M${n(b+.8)} 16L${n(b-1.4)} 18`);
 }else{
  if(l===3||p.small)hangingFood(p,10.4,rail,.7,fish);
  else{hangingFood(p,8.8,rail,.65,fish);hangingFood(p,14.2,rail,.65,fish);}
  if(l===5)p.out('M6.5 17.8V20.5H17.5V17.8');else p.out('M7.5 18.5Q12 21 16.5 18.5');
  p.key(`M10 ${l===5?19.2:18.5}H14`);
  if(p.large)p.solid(`M11.4 18.8Q10.4 17.5 12.2 16.5Q11.8 17.8 13 18.8Z`);
  const left=l===3?3.5:l===4?3.2:2.8,right=24-left,peak=l===3?6:l===4?5.5:5;
  let roofAt;
  if(c==='sylvan'||c==='fungal')p.out(`M${left} ${rail}Q12 ${n(peak-1.5)} ${right} ${rail}`);
  else if(c==='desert'||c==='infernal')p.out(`M${left} ${rail}L${n(left+.7)} ${n(rail-2)}H${n(right-.7)}L${right} ${rail}`);
  else p.out(`M${left} ${rail}L12 ${peak}L${right} ${rail}`);
  roofAt=x=>{if(c==='desert'||c==='infernal')return rail-2;if(c==='sylvan'||c==='fungal'){const t=(x-left)/(right-left);return rail+2*t*(1-t)*(peak-1.5-rail);}return peak+(x-12)/(right-12)*(rail-peak);};
  const ft=l===3?6:l===4?5.2:4.7;
  p.out(`M17.5 ${n(roofAt(17.5))}V${ft}H19V${n(roofAt(19))}`);
  p.fine(`M18.25 ${ft}Q16.8 ${n(ft-1.2)} 18.25 ${n(ft-2.1)}Q19.7 ${n(ft-2.9)} 18.25 ${n(Math.max(1.8,ft-3.2))}`);
 }
 if(l===5)p.worked('M6.5 20.5H17.5');else p.worked(`M${n(a-1.8)} ${base}H${n(a-.6)}M${n(b+.6)} ${base}H${n(b+1.8)}`);
}
function grainEar(p,cx,top,h,compact=false){
 const b=top+h,k=Math.min(1,h/7),y=v=>n(top+v*k);p.line(`M${cx} ${y(1.2)}V${b}`);
 if(p.small){p.solid(`M${cx} ${top}L${n(cx-2.1)} ${y(1.8)}L${cx} ${y(3.6)}L${n(cx+2.1)} ${y(1.8)}Z`);p.key(compact?`M${cx} ${y(3.6)}V${b}`:`M${n(cx-2.2)} ${y(3.2)}L${cx} ${y(4.7)}L${n(cx+2.2)} ${y(3.2)}`);}
 else{p.solid(`M${cx} ${top}Q${n(cx-2.3)} ${y(1.7)} ${cx} ${y(3.3)}Q${n(cx+2.3)} ${y(1.7)} ${cx} ${top}Z`);p.key(`M${n(cx-2.2)} ${y(3)}L${cx} ${y(5)}L${n(cx+2.2)} ${y(3)}`);if(p.large)p.fine(`M${n(cx-2)} ${y(5)}L${cx} ${y(6.8)}L${n(cx+2)} ${y(5)}`);}
}
function granary(p,o){
 const c=o.culture,l=o.level,method=!!o.method,raised=['heartland','sylvan','northern','tropical','marsh','maritime','holy'].includes(c),base=raised?19.5:20.5;
 const width=p.small?[0,10,7,7.4,7.6,8][l]:[0,10,5.4,5.6,5.8,6.2][l],mid=method?(l===1?14:n(12+width*.325)):12,left=l===1?(method?8:7):n(mid-width/2),right=l===1?(method?20:17):n(mid+width/2);
 if(l===1){p.out(`M${left} 14L${n(left+1)} ${base}H${n(right-1)}L${right} 14Z`);grainEar(p,mid,8,10);}
 else{
  const peak=[0,0,8,5.6,3.7,2.6][l],shoulder=n(peak+width*.52),bottom=base-1.2;
  p.out(`M${left} ${bottom}V${shoulder}Q${left} ${peak} ${mid} ${peak}Q${right} ${peak} ${right} ${shoulder}V${bottom}Q${mid} ${n(base+1.2)} ${left} ${bottom}Z`);
  p.line(`M${left} ${shoulder}Q${mid} ${n(shoulder+2)} ${right} ${shoulder}`);
  const hw=l===2?1:1.2,ht=base-(l===2?3.6:4.6);
  p.solid(`M${n(mid-hw)} ${n(base-.2)}V${n(ht+1)}Q${mid} ${n(ht-1)} ${n(mid+hw)} ${n(ht+1)}V${n(base-.2)}Z`);
  p.key(`M${n(mid-1)} ${n(shoulder+1.1)}H${n(mid+1)}`);
  if(l>=3){
   const y=shoulder+2.8;p.line(`M${left} ${n(y)}Q${mid} ${n(y+1)} ${right} ${n(y)}`);
   p.material(`M${n(mid-.8)} ${n(shoulder+.7)}V${n(y+.2)}M${n(mid+.8)} ${n(y+.2)}V${n(y+2.1)}`);
   if(l>=4)p.detail(`M${left} ${n(y+3)}Q${mid} ${n(y+3.7)} ${right} ${n(y+3)}M${n(mid-.5)} ${n(y+3.3)}V${n(y+4.5)}`);
  }
 }
 if(raised){const t=1.4/width,foot=l===1?base:n(base-1.2+4.8*t*(1-t));p.out(`M${n(left+1.4)} ${foot}V21M${n(right-1.4)} ${foot}V21`);}
 if(method){const y=l===1?15:l===2?14:12,bottom=l===1?base:base-1.2,al=l===1?3.2:n(left-width*.65);p.out(`M${left} ${bottom}H${al}V${y}L${left} ${n(y-1.5)}`);if(raised)p.line(`M${n(al+1)} ${bottom}V21`);p.solid('M21.3 2.7Q21.3 1.9 22.1 2.7Q21.3 3.5 21.3 2.7Z');}
 p.worked(`M${left} ${n(l===1?base:base-1.2)}Q${mid} ${n(l===1?base:base+1.2)} ${right} ${n(l===1?base:base-1.2)}`);
}
function cargoCrate(p,left,right,top,base,kind=0){
 p.out(`M${left} ${base}V${top}H${right}V${base}Z`);
 if(kind===0)p.line(`M${left} ${top}L${right} ${base}${p.small?'':`M${right} ${top}L${left} ${base}`}`);
 else if(kind===1)p.line(`M${n((left+right)/2)} ${top}V${base}`);
 else if(!p.small)p.fine(`M${left} ${n((top+base)/2)}H${right}`);
}
function warehouse(p,o){
 const c=o.culture,l=o.level,raised=['sylvan','tropical','marsh'].includes(c),base=raised&&l>=3?18.8:20.5,round=['sylvan','fungal','mountain','dark'].includes(c),flat=['desert','infernal'].includes(c);
 if(l===1){cargoCrate(p,7,17,11.5,base);p.key('M8 12.2H16');p.worked(`M7 ${base}H17`);return;}
 if(l===2){cargoCrate(p,4,11,13,base);cargoCrate(p,12.5,20,15,base,1);cargoCrate(p,13.5,19,8.5,15,2);p.key('M14 9.2H18.5');p.worked(`M4 ${base}H20`);return;}
 const left=l===3?3.5:l===4?5:8,right=l===3?20.5:l===4?19:21,mid=(left+right)/2,eave=l===3?7.5:l===4?10:8,peak=l===3?3.5:l===4?5.5:3.2;
 if(l===5){p.out(`M8 ${base}H3V12L8 10`);if(!p.small)p.fine(`M4.2 ${base}V15H6.8V${base}`);}
 if(l===3){p.out(`M${left} ${base}V${eave}M${right} ${eave}V${base}`);}
 else p.out(`M${left} ${base}V${eave}H${right}V${base}Z`);
 if(flat)p.out(`M${left} ${eave}V${n(eave-2)}H${right}V${eave}`);
 else if(round)p.out(`M${left} ${eave}Q${mid} ${n(peak-2)} ${right} ${eave}`);
 else p.out(`M${left} ${eave}L${mid} ${peak}L${right} ${eave}`);
 p.line(`M${left} ${eave}H${right}`);
 if(l===3){cargoCrate(p,5.5,11.5,13.5,base);cargoCrate(p,12.5,18.5,15,base,1);cargoCrate(p,13,18,10,15,2);p.key(`M${n(left+2)} ${eave}H${n(right-2)}`);}
 else{
  const dl=left+2,dr=right-2,dt=eave+2,dm=(dl+dr)/2;
  p.out(`M${dl} ${base}V${dt}H${dr}V${base}`);p.line(`M${dm} ${dt}V${base}`);if(!p.small)p.fine(`M${dl} ${dt}L${dm} ${base}L${dr} ${dt}`);p.key(`M${n(dl+.4)} ${dt}H${n(dr-.4)}`);
  p.material(`M${n(left+.3)} ${n(base-2)}H${n(dl-.4)}M${n(dr+.4)} ${n(base-2)}H${n(right-.3)}`);
 }
 if(raised)p.out(`M${n(left+1)} ${base}V21M${n(right-1)} ${base}V21`);
 if(l===5&&c==='maritime')p.detail(`M${mid} ${eave}V${n(peak+2)}H${n(mid+2)}`);
 if(l===3)p.worked(`M${left} ${base}H${n(left+1.2)}M${n(right-1.2)} ${base}H${right}`);else p.worked(`M${l===5?3:left} ${base}H${right}`);
}
function draw(o,H){const p=pens(o,H);if(o.family==='F09')preservation(p,o);else if(o.family==='F05')granary(p,o);else warehouse(p,o);return p.result();}
module.exports={families,supports,draw};
