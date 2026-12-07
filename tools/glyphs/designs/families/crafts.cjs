'use strict';
// CG009: hide anatomy, finished craft wares and cloth in an open dye vat.
const families=['M02','M06','M10'],supports=o=>families.includes(o.family),n=x=>Math.round(x*100)/100;
const masonry=['mountain','holy','dark','infernal'],bough=['sylvan','fungal'];
function circle(x,y,r){return `M${n(x-r)} ${y}Q${n(x-r)} ${n(y-r)} ${x} ${n(y-r)}Q${n(x+r)} ${n(y-r)} ${n(x+r)} ${y}Q${n(x+r)} ${n(y+r)} ${x} ${n(y+r)}Q${n(x-r)} ${n(y+r)} ${n(x-r)} ${y}`;}
function affine(d,a,b,c,e,dx,dy){const t=d.match(/[MLHVQZ]|-?\d*\.?\d+/g)||[];let i=0,x=0,y=0,start=[0,0],out='';const xy=(u,v)=>`${n(a*u+c*v+dx)} ${n(b*u+e*v+dy)} `;while(i<t.length){const cmd=t[i++];if(cmd==='Z'){out+='Z';[x,y]=start;continue;}if(cmd==='H'){x=+t[i++];out+='L'+xy(x,y);continue;}if(cmd==='V'){y=+t[i++];out+='L'+xy(x,y);continue;}out+=cmd;if(cmd==='Q')out+=xy(+t[i++],+t[i++]);x=+t[i++];y=+t[i++];if(cmd==='M')start=[x,y];out+=xy(x,y);}return out;}
function rough(d,o,H){if(o.adv!=='primitive')return d;const P=H.pen((x,y)=>{let h=2166136261;for(const c of [o.family,o.culture,o.level,n(x),n(y)].join('|')){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return [((h&65535)/65535-.5)*.12,((h>>>16)/65535-.5)*.12];}),t=d.match(/[MLHVQZ]|-?\d*\.?\d+/g)||[];let i=0;while(i<t.length){const c=t[i++];if(c==='M'||c==='L')P[c](+t[i++],+t[i++]);else if(c==='H'||c==='V')P[c](+t[i++]);else if(c==='Q')P.Q(+t[i++],+t[i++],+t[i++],+t[i++]);else if(c==='Z')P.Z();}return P.d;}
function painter(o,H){const els=[],s=o.tier==='s',l=o.tier==='l',add=(d,w='ink',opt={})=>{if(d)els.push({d:opt.rough?rough(d,o,H):d,w:H.W[w],accent:false,fill:null,stroke:true,depth:0,...opt});};return {els,s,l,out:(d,z=0)=>add(d,'ink',{rough:true,depth:z}),line:(d,z=0)=>add(d,'ink',{depth:z}),fine:(d,z=0)=>add(d,'fine',{depth:z}),key:(d,z=0)=>add(d,'fine',{accent:true,depth:z}),mask:(d,z=0)=>add(d,'ink',{hide:true,stroke:false,depth:z}),detail:(d,z=0)=>{if(l&&o.adv!=='primitive')add(d,'hair',{depth:z});},worked:(d,z=0)=>{if(l&&o.adv==='advanced')add(d,'fine',{depth:z});},result:()=>({els,tier:o.tier,accent:H.DRESS[o.culture].accent})};}
function hide(p,o){
 const l=o.level,c=o.culture,low=l===1?0:l===2?-.6:-.7,scale=l<3?1:.91,T=d=>affine(d,scale,0,0,scale,12*(1-scale),low+2*(1-scale));
 const outline=p.s?'M10 5.5H14L14 7L17.6 6L16 10Q14.6 12.3 17.8 16L15.8 18L12 16.3L8.2 18L6.2 16Q9.4 12.3 8 10L6.4 6L10 7Z':'M10.4 5.1H13.6V6.7Q14.7 7.5 17.1 5.9L18.4 8.1L15.8 10Q14.5 12.5 16 14.2L18 16Q17.6 18.2 16 18.4L13.7 16.7L12.6 18.6Q12 19 11.4 18.6L10.3 16.7L8 18.4Q6.4 18.2 6 16L8 14.2Q9.5 12.5 8.2 10L5.6 8.1L6.9 5.9Q9.3 7.5 10.4 6.7Z';
 const medium='M10.4 5.1H13.6V6.7L17.1 5.9L18.4 8.1L15.8 10Q14.5 12.5 18 16L16 18.4L12 16.7L8 18.4L6 16Q9.5 12.5 8.2 10L5.6 8.1L6.9 5.9L10.4 6.7Z';
 const skin=T(!p.s&&!p.l?medium:outline);p.out(skin,1);p.mask(skin,2);
 const a=4.2,b=19.8,top=l===1?3.4:2.9,bottom=l===1?20.7:18.4;
 if(c==='desert'){
  // Pegged on the ground rather than hung from an invented desert rack.
  const ties=p.s?'M6.4 6L4.5 4.2M17.6 6L19.5 4.2':'M6.9 5.9L4.6 4M17.1 5.9L19.4 4M6 16L4.1 18.4M18 16L19.9 18.4';p.line(T(ties),4);
  if(!p.s)p.out(T('M4.6 3.3V5M19.4 3.3V5M4.1 17.7V19.4M19.9 17.7V19.4'),5);
 }else if(c==='marsh'){
  p.out(`M${a} ${bottom}V${top}H${b}V${bottom}`,5);
  p.line(T('M10.4 5.1')+`L${n(12+(10.4-12)*scale)} ${top}`+T('M13.6 5.1')+`L${n(12+(13.6-12)*scale)} ${top}`,4);
  if(p.l)p.detail(`M3.5 ${n(bottom-1)}H4.9M19.1 ${n(bottom-1)}H20.5`,3);
 }else{
  p.out(bough.includes(c)?`M${a} ${bottom}Q4.8 10 ${a} ${top}Q12 ${n(top-.6)} ${b} ${top}Q19.2 10 ${b} ${bottom}`:`M${a} ${bottom}V${top}H${b}V${bottom}`,5);
  p.line(T(p.s?'M6.4 6':'M6.9 5.9')+`L${a} ${n(top+1.1)}`+T(p.s?'M17.6 6':'M17.1 5.9')+`L${b} ${n(top+1.1)}`+(!p.s?T('M6 16')+`L${a} ${n(bottom-1.4)}`+T('M18 16')+`L${b} ${n(bottom-1.4)}`:''),4);
  if(p.l&&l>=3){p.out(`M4.2 ${n(top+3.2)}L7.2 ${top}M19.8 ${n(top+3.2)}L16.8 ${top}`,5);}
 }
 if(!p.s)p.key(T('M10.2 10.4Q11.2 9.7 12.5 10.4'),0);
 if(l>=2&&!(p.s&&l===4)){
  const vat=l===2?'M7.4 18.5Q12 17.3 16.6 18.5V21Q12 22.1 7.4 21Z':'M5 17.8Q10.1 16.6 15.2 17.8V21Q10.1 22.1 5 21Z';
  p.out(vat,0);p.mask(vat,.5);
  if(p.l)p.fine(l===2?'M7.4 19Q12 20.1 16.6 19':'M5 18.4Q10.1 19.5 15.2 18.4',0);
  if(masonry.includes(c)&&!p.s)p.fine(l===2?'M10 19.8V21.5':'M8 19.2V21.6',0);
  if(!masonry.includes(c)&&p.l)p.detail(l===2?'M9 19.5V21.2M15 19.5V21.2':'M7 18.9V21.2M13.2 18.9V21.2',0);
 }
 if(l===3){if(p.s)p.line('M18.8 17.6L17 21',1);else{p.out('M18.1 17.1L19.5 17.8L17.7 21.5L16.3 20.8Z',0);p.mask('M18.1 17.1L19.5 17.8L17.7 21.5L16.3 20.8Z',1);if(p.l)p.line('M18.6 17.4L19.4 15.9',3);}}
 if(l===4){
  const boot='M17 16.1H19.4V19.1Q21.2 19.1 21.3 20.4V21.4H16.4V20L17 19Z';
  p.out(p.s?'M17 16.1V21.4H21.3V20L19.4 19.1V16.1Z':boot,0);p.mask(boot,.5);
  if(p.l){p.fine('M17 17.1H19.4M16.5 20.6H21.1',0);p.worked('M17.6 18H18.8',0);}
 }
 if(p.l&&o.adv!=='primitive'&&c==='fungal')p.detail('M3.4 14.5Q2.5 13 3.1 11.8',6);
}
function vaseContour(p,o){
 const c=o.culture,l=o.level,top=l===1?5.4:l===2?4.7:3.9,bottom=l>=3?18.8:20.7,neck=c==='sylvan'?1.3:c==='mountain'?2.2:1.7,shoulder=c==='sylvan'?11.2:c==='mountain'?11.5:11.6,wide=l===1?4:4.6,flat=['mountain','dark','infernal'].includes(c),x=11.5;
 const a=n(x-neck),b=n(x+neck),left=n(x-wide),right=n(x+wide);
 let d;
 if(p.s)d=`M${a} ${top}H${b}V${n(shoulder-2)}Q${right} ${n(shoulder-.4)} ${right} ${n(shoulder+2)}Q${right} ${n(bottom-1)} ${n(x+2)} ${bottom}H${n(x-2)}Q${left} ${n(bottom-1)} ${left} ${n(shoulder+2)}Q${left} ${n(shoulder-.4)} ${a} ${n(shoulder-2)}Z`;
 else if(flat)d=`M${n(a-.6)} ${top}H${n(b+.6)}V${n(top+1)}H${b}V${n(shoulder-2)}L${right} ${shoulder}L${n(right-.7)} ${n(bottom-2)}L${n(x+2.1)} ${bottom}H${n(x-2.1)}L${n(left+.7)} ${n(bottom-2)}L${left} ${shoulder}L${a} ${n(shoulder-2)}V${n(top+1)}H${n(a-.6)}Z`;
 else d=`M${n(a-.6)} ${top}H${n(b+.6)}V${n(top+1)}H${b}V${n(shoulder-2)}Q${right} ${n(shoulder-.8)} ${right} ${n(shoulder+2)}Q${right} ${n(bottom-1.7)} ${n(x+2.1)} ${bottom}H${n(x-2.1)}Q${left} ${n(bottom-1.7)} ${left} ${n(shoulder+2)}Q${left} ${n(shoulder-.8)} ${a} ${n(shoulder-2)}V${n(top+1)}H${n(a-.6)}Z`;
 return {d,a,b,x,left,right,top,bottom,shoulder};
}
function craft(p,o){
 const l=o.level,c=o.culture,v=vaseContour(p,o),{x,left,right,top,bottom,shoulder,a,b}=v;
 // Handles sit behind a complete vessel, with actual returns into its shoulders.
 if(l>=2&&!p.s){const y=shoulder-.7,lower=shoulder+4;
  if(['desert','holy','maritime'].includes(c))p.out(`M${a} ${n(y-1.7)}Q${n(left-3)} ${n(y-2)} ${left} ${lower}M${b} ${n(y-1.7)}Q${n(right+3)} ${n(y-2)} ${right} ${lower}`,4);
  else p.out(l===2?`M${b} ${n(y-1)}Q${n(right+2.2)} ${y} ${right} ${n(lower-.7)}`:`M${b} ${n(y-1.2)}Q${n(right+3.4)} ${y} ${right} ${lower}`,4);
 }
 p.out(v.d,1);p.mask(v.d,2);
 if(p.s)p.key(`M${n(left+1.2)} ${n(bottom-3.5)}Q${x} ${n(bottom-2.4)} ${n(right-1.2)} ${n(bottom-3.5)}`,0);
 else{
  if(l>=2)p.fine(`M${n(a-.4)} ${n(top+1.8)}H${n(b+.4)}`,0);
  const y=l===1?15.4:14.1;
  if(c==='sylvan'||c==='fungal')p.key(`M${n(x-1.8)} ${n(y+1)}Q${x} ${n(y-2.4)} ${n(x+1.8)} ${n(y+1)}`,0);
  else if(c==='mountain'||c==='desert')p.key(`M${n(x-2)} ${y}L${x} ${n(y+1.3)}L${n(x+2)} ${y}`,0);
  else if(c==='northern')p.key(`M${n(x-2)} ${y}Q${x} ${n(y-1.9)} ${n(x+2)} ${y}Q${x} ${n(y+1.9)} ${n(x-2)} ${y}`,0);
  else p.key(`M${n(left+1)} ${y}Q${x} ${n(y+1.1)} ${n(right-1)} ${y}`,0);
  if(p.l&&l>=3){p.fine(`M${n(left+1.1)} ${n(y+2.6)}Q${x} ${n(y+3.5)} ${n(right-1.1)} ${n(y+2.6)}`,0);if(c==='marsh')p.detail(`M9.3 ${n(y-.6)}V${n(y+2.9)}M11.5 ${n(y-.3)}V${n(y+3.2)}M13.7 ${n(y-.6)}V${n(y+2.9)}`,0);}
 }
 if(l===1&&!p.s)chisel(p);
 if(l===2){p.out(p.s?'M7.7 21.5H15.3':'M8.2 20.7L7.7 21.5H15.3L14.8 20.7Z',0);}
 if(l>=3){
  const bed='M3.4 19H21V20.2H3.4Z';p.out(p.l?bed:'M3.4 19.6H21',0);p.mask(bed,.5);p.out('M5 20.2V21.8M19.5 20.2V21.8',4);
  if(l===3){if(p.s)p.out('M18.8 18.5L21 14.5',0);else chisel(p);}
  if(l>=4){
   const cup=p.s?'M17.8 13.7H21.5Q21.5 16.9 19.6 17V19':'M17.6 13.6H21.6Q21.6 16.6 19.6 16.9Q17.6 16.6 17.6 13.6Z';
   p.out(cup,0);if(!p.s){p.mask(cup,.5);p.out('M19.6 16.9V19M18.4 19H20.8',0);}
  }
  if(l===5){
   const box='M2.9 15.9H6.5V19H2.9Z';p.out(box,0);p.mask(box,.5);if(!p.s)p.fine('M2.9 17H6.5',0);if(p.l)p.detail('M4.7 17V18',0);
  }
 }
 if(p.l&&o.adv==='advanced')p.worked(`M${n(a+.6)} ${n(top+2.6)}H${n(b-.6)}`,0);
}
function chisel(p){const handle='M20.4 11.8L21.8 12.4L20.1 16.5L18.7 15.9Z';p.out(handle,0);p.mask(handle,1);p.line('M19.4 16.2L18.3 18.8',2);if(p.l)p.fine('M18 18.7L18.6 19',0);}
function vat(p,o,a,b,top,bottom,dyed=true){
 const x=n((a+b)/2),w=b-a,c=o.culture,stone=['mountain','holy','infernal'].includes(c),clay=['tropical','fungal'].includes(c),deep=c==='desert',rim=`M${a} ${top}Q${x} ${n(top-2.5)} ${b} ${top}Q${x} ${n(top+2.5)} ${a} ${top}Z`;
 const body=stone?`M${a} ${top}L${n(a+.7)} ${bottom}H${n(b-.7)}L${b} ${top}`:clay?`M${a} ${top}Q${n(a-1.4)} ${n(bottom-1)} ${n(a+2.1)} ${bottom}H${n(b-2.1)}Q${n(b+1.4)} ${n(bottom-1)} ${b} ${top}`:`M${a} ${top}L${n(a+(deep?.3:1.3))} ${n(bottom-.5)}Q${x} ${n(bottom+1)} ${n(b-(deep?.3:1.3))} ${n(bottom-.5)}L${b} ${top}`;
 p.out(body,3);p.out(rim,2);p.mask(rim,3);
 if(!p.s&&p.l){if(stone)p.detail(`M${n(a+.4)} ${n(bottom-2)}H${n(b-.4)}`,3);else if(!clay)p.detail(`M${n(a+1)} ${n(bottom-1.5)}Q${x} ${bottom} ${n(b-1)} ${n(bottom-1.5)}`,3);}
 if(dyed){const ca=n(a+w*.32),cb=n(a+w*.71),end=n(bottom-1.2),cloth=`M${ca} ${n(top-.1)}Q${x} ${n(top-1.5)} ${cb} ${n(top-.1)}L${n(cb+.3)} ${end}Q${x} ${n(end-1)} ${n(ca+.3)} ${n(end+.4)}Z`;
  p.out(cloth,0);p.mask(cloth,1);p.key(`M${n(ca+1)} ${n(top+2.3)}L${n(ca+1.2)} ${n(end-.5)}`,0);
  if(p.l)p.fine(`M${n(cb-.65)} ${n(top+1.1)}L${n(cb-.4)} ${n(end-1)}`,0);
 }
}
function dye(p,o){
 const l=o.level,c=o.culture;
 if(l<=2){
  const bottom=l===1?19:21,top=l===1?11.5:11;vat(p,o,4.4,19.6,top,bottom);
  if(l===1){p.out('M6.7 21.6L10.3 20.2M13.7 20.2L17.3 21.6',4);if(!p.s)p.key('M11.2 21.2L12 19.9L12.8 21.2',0);}
  else{p.out(p.s?'M6.4 10.7L9.4 4.3':'M6.1 10.9L8.9 4.1L10 4.5L7.2 11.3Z',4);if(p.l)p.fine('M8.1 7.4L9.2 7.8',3);p.out('M16.6 8.9V4.5H21.3',5);if(!p.s)p.out('M18 4.5V8.2L20.1 7.6V4.5',4);}
 }else{
  const a=l===5?3:3.3,b=l===5?13.6:14.6,top=l===5?14.3:14,bottom=21.2;
  const left=l===5?3.4:12.5,right=21,upper=l===3?4.9:3.8;
  // Drying hardware remains behind the dipped cloth and open vat.
  p.out(bough.includes(c)?`M${left} 21.2Q${n(left+.7)} 12 ${left} ${upper}Q${n((left+right)/2)} ${n(upper-.8)} ${right} ${upper}Q${n(right-.4)} 12 ${right} 21.2`:`M${left} 21.2V${upper}H${right}V21.2`,6);
  const ca=l===5?6:14.2,cb=l===5?18.8:19.4,ct=upper+.7,ce=l===3?11.1:l===4?12.4:10.6;
  const hanging=c==='maritime'&&!p.s?`M${ca} ${ct}H${cb}V${ce}L${n((ca+cb)/2)} ${n(ce-1.4)}L${ca} ${ce}Z`:`M${ca} ${ct}H${cb}V${ce}Q${n((ca+cb)/2)} ${n(ce-.5)} ${ca} ${ce}Z`;
  p.out(hanging,2);p.mask(hanging,3);
  if(!p.s)p.key(`M${n(ca+1.1)} ${n(ct+1.3)}V${n(ce-1)}`,1);
  if(l>=4&&!p.s){p.out(`M${left} ${n(ce+.9)}H${right}`,5);if(p.l)p.fine(`M${n(ca+.6)} ${n(ce+.8)}V${n(ce-.1)}M${n(cb-.6)} ${n(ce+.8)}V${n(ce-.1)}`,1);}
  vat(p,o,a,b,top,bottom);
  if(l===5){
   // A second open rinsing bath adds capacity without another little house.
   vat(p,o,16,21.7,17.8,21.2,false);
  }
  if(p.l){if(c==='desert')p.detail('M12.5 3.8H21.6M20.1 4.5V10.8',5);else if(c==='marsh')p.detail('M12.5 20H21M14.2 21.2V22',5);else if(c==='mountain'||c==='holy')p.detail(`M${right} 17.5H${n(right-1)}M${right} 18.8H${n(right-1)}`,5);}
 }
 if(p.l&&o.adv==='advanced'&&l>=3)p.worked(l===5?'M8 7.2H16.7':'M15.1 8.1H18.4',1);
}
function draw(o,H){const p=painter(o,H);if(o.family==='M02')hide(p,o);else if(o.family==='M06')craft(p,o);else dye(p,o);return p.result();}
module.exports={families,supports,draw};
