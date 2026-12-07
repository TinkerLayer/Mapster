'use strict';
// CG006 R4: retained early mines/struts; level 5 sends its side-profile cart to the right.
const families=['R05','R06','R08'],supports=o=>families.includes(o.family),n=v=>Math.round(v*100)/100;
const culture={heartland:{rise:0,bevel:1.8},sylvan:{rise:.6,bevel:2.2},mountain:{rise:-.5,bevel:1.6},northern:{rise:-.2,bevel:1.7},desert:{rise:.8,bevel:2},tropical:{rise:.2,bevel:1.9},marsh:{rise:1,bevel:1.5},maritime:{rise:.3,bevel:2.1},holy:{rise:-.1,bevel:1.75},dark:{rise:.5,bevel:2.05},infernal:{rise:-.4,bevel:1.4},fungal:{rise:.7,bevel:2.3}};
function hash(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function rough(d,o,H){
 if(o.adv!=='primitive')return d;
 const seed=[o.family,o.culture,o.level].join('|'),P=H.pen((x,y)=>{const h=hash(seed+':'+Math.round(x*20)+','+Math.round(y*20));return [((h&65535)/65535-.5)*.16,((h>>>16)/65535-.5)*.16];});
 const t=d.match(/[MLHVQZ]|-?\d*\.?\d+/g)||[];let i=0;
 while(i<t.length){const c=t[i++];if(c==='M'||c==='L')P[c](+t[i++],+t[i++]);else if(c==='H'||c==='V')P[c](+t[i++]);else if(c==='Q')P.Q(+t[i++],+t[i++],+t[i++],+t[i++]);else if(c==='Z')P.Z();else throw Error('Unsupported stone contour '+c);}
 return P.d;
}
function painter(o,H){
 const els=[],s=o.tier==='s',l=o.tier==='l';
 function add(d,w='ink',opt={}){if(d)els.push({d:opt.rough?rough(d,o,H):d,w:H.W[w],accent:false,fill:null,stroke:true,depth:0,...opt});}
 return {els,s,l,out:(d,depth=0)=>add(d,'ink',{rough:true,depth}),line:(d,depth=0)=>add(d,'ink',{depth}),fine:(d,depth=0)=>add(d,'fine',{depth}),
 key:d=>add(d,'fine',{accent:true}),solid:(d,depth=0)=>add(d,'ink',{fill:'ink',stroke:false,depth}),mask:(d,depth=0)=>add(d,'ink',{hide:true,stroke:false,depth}),
 material:d=>{if(!s&&o.adv!=='primitive')add(d,'hair');},detail:d=>{if(l&&o.adv!=='primitive')add(d,'hair');},
 worked:(d,depth=0)=>{if(o.adv==='advanced'){const i=els.findIndex(e=>e.d===d&&e.stroke&&e.depth===depth);if(i>=0)els.splice(i,1);add(d,'bold',{cap:'butt',depth});}},
 result:()=>({els,tier:o.tier,accent:H.DRESS[o.culture].accent})};
}
function circle(x,y,r){return `M${n(x-r)} ${y}Q${n(x-r)} ${n(y-r)} ${x} ${n(y-r)}Q${n(x+r)} ${n(y-r)} ${n(x+r)} ${y}Q${n(x+r)} ${n(y+r)} ${x} ${n(y+r)}Q${n(x-r)} ${n(y+r)} ${n(x-r)} ${y}Z`;}
function rock(p,a,b,t,d,r=.5,depth=0){const body=`M${a} ${d}L${n(a-.3)} ${n(t+2)}L${n(a+1.5)} ${n(t+r)}L${n(b-2)} ${t}L${b} ${n(t+2.2)}L${n(b-.4)} ${d}Z`;p.out(body,depth);return body;}
function block(p,a,b,t,d,dx=1.8,depth=0){
 const dy=1.1,body=`M${a} ${d}V${t}L${n(a+dx)} ${n(t-dy)}H${n(b+dx)}V${n(d-dy)}L${b} ${d}Z`;
 p.out(body,depth);p.line(p.s?`M${a} ${t}H${b}`:`M${a} ${t}H${b}V${d}`,depth);if(!p.s)p.fine(`M${b} ${t}L${n(b+dx)} ${n(t-dy)}`,depth);
 if(p.l&&depth===0)p.solid(`M${b} ${t}L${n(b+dx)} ${n(t-dy)}V${n(d-dy)}L${b} ${d}Z`);
 return body;
}
function quarry(p,o){
 const l=o.level,c=o.culture,S=culture[c],wet=c==='marsh'||c==='maritime',base=wet?19.5:21;
 if(l===1){
  p.out(`M4 17.8Q5.4 ${n(base+1)} 11.5 ${base}Q18.5 ${n(base+1)} 20 17.8`);
  rock(p,6,11.7,13.3+S.rise,base-.7,.4);rock(p,14,18,15.8+S.rise*.3,base-.4,.2);
  p.key('M7 16.8L9.4 15.5');
 }else{
  const top=n((l===2?11:l===3?8.6:l===4?6.3:4.2)+S.rise),a=3.5;
  const shelf=n(top+1.6),count=l===2?2:l===3?3:4,rise=(base-shelf)/count;
  const crown=p.s?`Q5 ${n(top-1)} 8 ${top}L10.2 ${shelf}`:c==='sylvan'||c==='fungal'?`Q3.8 ${top} 7.4 ${top}Q9 ${top} 10.2 ${shelf}`:`L4.5 ${n(top+1.4)}L6.3 ${n(top-.5)}L8.2 ${n(top+.3)}L9 ${top}L10.2 ${shelf}`;
  const xs=l===2?[13.2,17]:l===3?[10.2,13.6,16.5]:[10.2,12.4,14.5,16.5];
  let edge=l===2?`H${xs[0]}`:'';
  for(let i=0;i<count;i++)edge+=`V${n(shelf+rise*(i+1))}`+(i<count-1?`H${xs[i+1]}`:'');
  const body=`M${a} ${base}V${n(top+4)}${crown}${edge}Z`;p.out(body);
  if(l===2){if(!p.s)p.line(`M10.2 ${n(shelf+rise)}V${base}`);p.key(`M13.7 ${n(shelf+rise-3)}L12.7 ${n(shelf+rise)}`);}
  else{
   const ledge=n(shelf+rise*(count-1));p.key(`M${n(xs[count-2]+.5)} ${n(ledge-1.5)}V${ledge}`);
   if(l===3)block(p,18.1,21.1,n(base-3),base,1.1);
   if(l>=4){
    // The same outlined cuboid is lifted clear of the evenly cut face.
    const mast=17.7,roof=l===4?5.5:3.6,loadTop=l===4?15.3:13.9,jib=20.8;
    p.out(`M${mast} ${base}V${roof}L${jib} ${n(roof+2.6)}`);
    p.line(`M${jib} ${n(roof+2.6)}V${n(loadTop-1.1)}`);
    block(p,18.6,21.1,loadTop,n(loadTop+(l===4?3:3.7)),1.1);
    if(!p.s)p.fine(`M${mast} ${n(roof+3.5)}L${jib} ${n(roof+2.6)}`);
    if(l===5&&!p.s)p.line(`M7 ${n(shelf+rise)}V${n(shelf+rise*2)}M10.2 ${n(shelf+rise*2)}V${n(shelf+rise*3)}`);
   }
  }
  if(!p.s){
   if(c==='desert')p.material(`M4 ${n(top+4)}H9M4 ${n(top+7)}H9.8`);
   else if(c==='infernal')p.material(`M5 ${n(top+3)}V${n(base-1)}M7 ${n(top+2)}V${n(base-1)}`);
   else if(c==='mountain'||c==='fungal')p.solid(`M4.6 ${n(base-.6)}V${n(base-3)}Q6 ${n(base-5)} 7.4 ${n(base-3)}V${n(base-.6)}Z`);
   else p.material(`M4.7 ${n(top+4)}L6.5 ${n(top+3)}L8.6 ${n(top+5)}`);
   if(l>=3)p.detail(`M7 ${n(base-rise)}V${base}M11.7 ${n(base-rise)}V${base}`);
  }
 }
 if(wet)p.fine(c==='marsh'?'M3 21.5H21':p.s?'M3 21.5Q6 19.8 9 21.5':'M3 21.5Q5 20.3 7 21.5Q9 22.7 11 21.5');
 p.worked(l===1?`M4 17.8Q5.4 ${n(base+1)} 11.5 ${base}Q18.5 ${n(base+1)} 20 17.8`:`M5 ${base}H${l===2?17:16.5}`);
}
function chisel(p,x,y){
 p.solid(`M${x} ${y}L${n(x+1.1)} ${n(y-5)}L${n(x+2.2)} ${n(y-4.7)}L${n(x+.6)} ${n(y+.2)}Z`);
 p.key(`M${n(x+1.1)} ${n(y-5)}L${n(x+2.2)} ${n(y-4.7)}`);
}
function mallet(p,x,y){
 p.solid(`M${x} ${y}H${n(x+4.8)}V${n(y+2)}H${x}Z`);
 p.out(`M${n(x+2.4)} ${n(y+2)}V${n(y+5.3)}`);
}
function carving(p,o,a,b,t,d){
 const c=o.culture,y=n(t+(d-t)*.45),x=n((a+b)/2);
 if(c==='sylvan')p.material(`M${n(x-1.5)} ${n(y+1.5)}Q${n(x-1.5)} ${n(y-1)} ${n(x+1.5)} ${n(y-.8)}Q${n(x+1.5)} ${n(y+1.6)} ${n(x-1.5)} ${n(y+1.5)}`);
 else if(c==='desert')p.material(`M${n(x-1.2)} ${n(t+1)}V${n(d-1)}M${n(x+1.2)} ${n(t+1)}V${n(d-1)}`);
 else if(c==='tropical')p.material(`M${n(a+1)} ${n(y+1)}H${n(x-.6)}V${n(y-.8)}H${n(b-1)}`);
 else if(c==='dark')p.material(`M${n(a+1)} ${n(d-.8)}L${n(x-.7)} ${n(t+1)}M${n(b-1)} ${n(d-.8)}L${n(x+.7)} ${n(t+1)}`);
 else if(c==='holy')p.material(`M${n(x-1.4)} ${n(y+1.2)}Q${x} ${n(y-1.2)} ${n(x+1.4)} ${n(y+1.2)}`);
 else if(c==='fungal')p.material(`M${n(a+1)} ${y}Q${x} ${n(y+2)} ${n(b-1)} ${y}`);
 else p.material(`M${n(a+1)} ${y}H${n(b-1)}M${x} ${y}V${n(d-.7)}`);
}
function masonry(p,o){
 const l=o.level,c=o.culture,S=culture[c],base=19.4,top=l===1?14.3:14,a=l>=4?4.7:6,b=l>=4?14.6:14.3;
 // Stock stands behind the actual worked block; it never draws through its face.
 if(l>=3){if(p.l){const front=block(p,5.2,l===3?11.3:10.2,11.7,15.1,S.bevel,4);p.mask(front,4.5);}else p.out('M5.2 14V11.7H12.8',4);if(l>=4&&p.l)block(p,11.6,16.8,10.8,14.2,1.4,5);}
 let body;
 if(l===1)body=rock(p,a,b,top,base,1.1+S.rise*.4);
 else body=block(p,a,b,top,base,S.bevel);
 p.mask(body,2);
 const bl=n(a-1.7),br=n(b+S.bevel+1.1),bb=20.5;
 p.out(`M${bl} ${bb}V${base}H${br}V${bb}`,3);p.line(`M${bl} ${bb}H${br}`);
 if(c==='sylvan'||c==='fungal')p.out(`M${n(a+.5)} ${bb}Q${a} 21.2 ${n(a-.2)} 21.8M${n(b-.5)} ${bb}Q${b} 21.2 ${n(b+.4)} 21.8`,3);
 else p.out(`M${n(a+.5)} ${bb}V21.8M${n(b-.5)} ${bb}V21.8`,3);
 chisel(p,l>=4?13.4:12.5,top+.3);
 if(l<=2||!p.s&&l===3)mallet(p,l===1?6.5:6.1,6.1+S.rise*.25);
 if(l>=3)carving(p,o,a,b,top,base);
 if(l>=4){
  const left=l===4?3.4:2.9,right=l===4?20.1:20.7,beam=l===4?7.1:4.2;
  p.out(`M${left} 21V${beam}H${right}V21`,4);
  if(l===5){if(!p.s)p.line(`M${left} ${n(beam+3)}L${n(left+3)} ${beam}M${right} ${n(beam+3)}L${n(right-3)} ${beam}`,4);if(p.l){p.line(circle(9.2,6.7,1.3),4);p.fine('M9.2 8V10.6',4);}else p.line(`M9.2 ${beam}V11.7`,4);}
  else p.fine(`M${n(left+2.6)} ${beam}V11.7`,4);
 }
 p.worked(`M${bl} ${bb}H${br}`);
}
function internalProps(p){
 // Haunched inner corners are real knee braces, joined to both posts and header.
 const frame=p.l?'M8.1 18.7V11.9H15.9V18.7H14.5V15.1L12.9 13.3H11.1L9.5 15.1V18.7Z':'M7.9 18.7V11.9H16.1V18.7H14.3V15.1L13.1 13.7H10.9L9.7 15.1V18.7Z';
 p.mask(frame,2);if(p.l)p.out(frame);
 if(p.l)p.fine('M9.5 13.3H11.1M12.9 13.3H14.5');
}
function minePick(p){
 // Solid tapered handle seats in the iron eye; the tool is clear of the rock wall.
 p.solid('M2.9 9.2L3.9 9.5L1.9 17.5L.9 17.2Z');
 p.solid('M.8 10.5Q1.8 8.1 3.4 8.5L5.1 9.4L4.6 10.3L3.1 9.6Q1.7 9.3 .8 10.5Z');
}
function oreBucket(p,a,b,t,d,handle){
 const body=`M${a} ${t}H${b}L${n(b-.7)} ${d}H${n(a+.7)}Z`,mid=(a+b)/2;
 const ore=p.s?`M${a} ${t}L${n(a+1.3)} ${n(t-1.9)}L${n(mid+.5)} ${n(t-.9)}L${b} ${t}`:`M${a} ${t}L${n(a+1)} ${n(t-1.7)}L${n(mid)} ${n(t-.9)}L${n(b-1.1)} ${n(t-2.1)}L${b} ${t}`;
 p.mask(`${body}M${a} ${t}L${n(a+1)} ${n(t-2.2)}H${n(b-1)}L${b} ${t}Z`,1);
 if(handle)p.fine(`M${a} ${t}Q${mid} ${n(t-6)} ${b} ${t}`,1);
 p.out(body);p.out(ore);if(p.l)p.detail(`M${n(a+.7)} ${n(t+1.1)}H${n(b-.7)}`);
}
function shiftedX(d,dx){
 const t=d.match(/[MLHVQZ]|-?\d*\.?\d+/g)||[],shift=i=>{t[i]=Math.round((+t[i]+dx)*1000)/1000;};let i=0;
 while(i<t.length){const c=t[i++];if(c==='M'||c==='L'){shift(i);i+=2;}else if(c==='H'){shift(i);i++;}else if(c==='V')i++;else if(c==='Q'){shift(i);shift(i+2);i+=4;}else if(c!=='Z')throw Error('Unexpected mine layout contour '+c);}
 return t.join(' ');
}
function minecart(p){
 const body='M14 17.4H22.1L21.1 20.4H15Z';
 p.mask('M14 18.2V17.4L15.4 15.9L17 16.4L18.4 14.8L20.2 16.2L22.1 17.4V18.2L21.1 20.4H15Z',1);
 p.solid(body);
 p.out(!p.l?'M14 17.4L16.3 15.1L19.2 15.7L22.1 17.4':'M14 17.4L15.4 15.9L17 16.4L18.4 14.8L20.2 16.2L22.1 17.4');
 if(p.s)p.line('M15.4 21.35H15.8M20.3 21.35H20.7');
 else{p.solid(circle(15.6,21.35,1));p.solid(circle(20.5,21.35,1));}
}
function mining(p,o){
 const l=o.level,c=o.culture,S=culture[c],root=c==='sylvan'||c==='fungal',wet=c==='marsh'||c==='maritime',base=18.7,top=n((l===1?10:l===2?8.9:8)+S.rise*.35);
 let body,haulStart=-1,haulEnd=-1;
 if(l===1)body=root?`M6.5 ${base}Q6.4 ${top} 12 ${top}Q17.7 ${top} 17.6 ${base}Z`:`M6.5 ${base}L6.9 ${n(top+3.4)}L9.7 ${top}L14.1 ${n(top+.7)}L17 ${n(top+4.7)}L17.6 ${base}Z`;
 else body=p.s||root?`M5.5 ${base}V13.5Q7 ${n(top-.6)} 12 ${top}Q17 ${top} 18.5 ${base}`:`M5.5 ${base}V13.5L8.1 ${n(top+.6)}L12.7 ${top}L16.1 ${n(top+2.2)}L18.5 14.1V${base}`;
 p.out(body,5);p.worked(body,5);
 if(l<=3)minePick(p);
 if(l===1){p.line('M10.4 12.7L11.8 14.3L10.9 16.3');p.key('M11.8 14.3L13.5 14.9');}
 else{
  const mouth=l===2?'M8.3 18.7V14.5Q8.5 11.4 11.8 11.7Q15 11.7 15.7 14.8V18.7Z':p.s?'M7.2 18.7V13.2Q12 7.8 16.8 13.2V18.7Z':'M7.2 18.7V13.2Q8 10.2 12 10.2Q16 10.2 16.8 13.2V18.7Z';
  p.solid(mouth,4);
  if(l>=3)internalProps(p);
  p.key(`M10 ${n(top+1.2)}L12.2 ${n(top+1.5)}`);
  if(l===4){
   oreBucket(p,4,8.7,18.2,21.4,true);
   if(p.s){p.out('M14.6 19.1H18.8L18.2 21.5H15.2Z');p.out('M14.6 19.1L16.8 17.3L18.8 19.1');}
   else oreBucket(p,14.6,19.4,18.4,21.6,true);
  }
  if(l===5){
   haulStart=p.els.length;
   // The track turns right from the unobscured mouth and runs beneath a side-on cart.
   p.line('M8.1 18.7Q8.1 22.4 12 22.4H22.3M10.5 18.7Q10.5 19.2 13.6 19.2H22.3',3);
   p.fine(!p.l?'M12.7 19.2V22.4M22.3 19.2V22.4':'M12.7 19.2V22.4M18 19.2V22.4M22.3 19.2V22.4',3);
   minecart(p);
   haulEnd=p.els.length;
  }
 }
 // Smaller level-5 views reserve their detail budget for rails and cart wheels.
 if(l!==5||p.l){
  if(c==='desert')p.material(`M8.4 ${n(top+2.1)}H12.5`);
  else if(c==='infernal')p.material(`M10 ${n(top+1)}V${n(top+2.5)}M12 ${n(top+1)}V${n(top+2.5)}`);
  else if(root)p.material(`M7.1 ${n(top+4.7)}Q7.5 ${n(top+3)} 8.7 ${n(top+2.3)}`);
  else p.material(`M8.7 ${n(top+1.7)}L10.6 ${n(top+2.6)}`);
 }
 if(wet&&l!==5)p.fine('M3 22Q4.5 21 6 22');
 if(l===5)for(let i=0;i<p.els.length;i++)if(i<haulStart||i>=haulEnd)p.els[i].d=shiftedX(p.els[i].d,-3.2);
}
function draw(o,H){if(!supports(o))return null;const p=painter(o,H);({R05:quarry,R06:masonry,R08:mining}[o.family])(p,o);return p.result();}
module.exports={families,supports,draw};
