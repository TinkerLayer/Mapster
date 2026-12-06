'use strict';
// CG010 M07 R1: owner workshop reference, adapted to five levels and native tiers.
const n=x=>Math.round(x*100)/100;
function circle(x,y,r){return `M${n(x-r)} ${y}A${r} ${r} 0 1 1 ${n(x+r)} ${y}A${r} ${r} 0 1 1 ${n(x-r)} ${y}`;}
function cog(x,y,r,teeth,small=false){const at=(a,k=1)=>`${n(x+Math.cos(a)*r*k)} ${n(y+Math.sin(a)*r*k)}`,step=2*Math.PI/teeth;let d='';for(let i=0;i<teeth;i++){const a=-Math.PI/2+i*step;if(small){if(!i)d='M'+at(a-step*.2);d+='L'+at(a+step*.2)+'Q'+at(a+step*.5,.64)+' '+at(a+step*.8);}else{d+=(i?'L':'M')+at(a-step*.27,.77)+'L'+at(a-step*.27)+'L'+at(a+step*.27)+'L'+at(a+step*.27,.77);}}return d+'Z';}
function draw(o,H){const s=o.tier==='s',large=o.tier==='l',l=o.level,c=o.culture,els=[],add=(d,w='ink',z=0,opt={})=>els.push({d,w:H.W[w],depth:z,accent:false,fill:null,stroke:true,...opt}),out=(d,z=0)=>add(d,'ink',z),fine=(d,z=0)=>add(d,'fine',z),mask=(d,z=0)=>add(d,'ink',z,{hide:true,stroke:false}),key=(d,z=0)=>add(d,'fine',z,{accent:true});
 const gx=l===1?12:l===2?12:l===3?9.8:l===4?8.6:8.2,gy=l===1?12:l===2?13.3:15.3,r=l===1?7.1:l===2?5.5:4.3;
 const teeth=s?4:large?(l===1?10:l===2?8:6):(l>=4?5:l===1?8:6),body=cog(gx,gy,r,teeth,!large),hubR=l===1?1.8:1.15;
 out(body,3);mask(body,4);if(!s||l<4)key(circle(gx,gy,hubR),2);else out(circle(gx,gy,hubR),2);
 if(l===1)return {els,tier:o.tier,accent:H.DRESS[c].accent};
 const flat=c==='desert'||c==='infernal',a=l===2?4.1:3.5,b=l===2?19.9:l===5?20.6:16.2,top=l===2?4.4:s&&flat?5.1:8.4;
 out(`M${a} 21.3V${top}H${b}V21.3`,7);
 if(l<4||!s)out('M2.8 21.3H22',8);
 if(l>=3){
  const roof=c==='desert'||c==='infernal'?`M2.7 8.4V5.1H${n(b+.9)}V8.4`:(c==='sylvan'||c==='fungal')?`M2.7 8.4Q${n((a+b)/2)} 1.9 ${n(b+.9)} 8.4`:`M2.7 8.4L${n((a+b)/2)} 3.2L${n(b+.9)} 8.4`;
  if(!(s&&flat))out(roof,6);
  if(large){if(l<5)out(`M${a} 10.9L${n(a+2.5)} 8.4M${b} 10.9L${n(b-2.5)} 8.4`+(!flat?`M${n((a+b)/2)} 3.2V8.4`:''),7);else out(flat?`M${a} 10.9L${n(a+2.5)} 8.4`:`M${a} 10.9L${n(a+2.5)} 8.4M${b} 10.9L${n(b-2.5)} 8.4`,7);}
  const wx=l===5?15.6:17.7,wy=12.8,wr=l===5?2.5:3;
  const wheel=circle(wx,wy,wr)+'Z';out(wheel,1);mask(wheel,2);
  if(!s)out(`M${n(wx-wr)} ${wy}H${n(wx+wr)}M${wx} ${n(wy-wr)}V${n(wy+wr)}`,1);
  out(`M${n(gx+.2)} ${n(gy-1.1)}L${n(wx-1.1)} ${n(wy-wr+.2)}`+(!(s&&l>=4)?`M${n(gx+.4)} ${n(gy+1.1)}L${n(wx+1)} ${n(wy+wr-.2)}`:''),2.5);
  if(l<4&&!s)out(`M${wx} ${n(wy+wr)}V21.3`,7);
 }
 if(l>=4){
  const belt=!large?'M12.9 18.7H22':l===5?'M12.9 18.7H22V20H12.9':'M12.9 18.7H22V20H12.9Z';
  out(belt,large?0:2);mask('M12.9 18.7H22V20H12.9Z',large?.5:3);
  if(large){const xs=l===5?[15.5,20.4]:[14.6,17.9,20.7];for(const x of xs)fine(circle(x,19.35,.35),0);}
  const crates=s?[[17.5,21.1]]:l===5?[[15.1,17.7],[19.1,21.7]]:[[18.7,21.5]];
  for(const [x1,x2]of crates){const d=s?`M${x1} 18.7V16H${x2}V18.7`:`M${x1} 16H${x2}V18.7H${x1}Z`;out(d,0);mask(`M${x1} 16H${x2}V18.7H${x1}Z`,1);}
 }
 return {els,tier:o.tier,accent:H.DRESS[c].accent};
}
module.exports={draw,supports:o=>o.family==='M07'};
