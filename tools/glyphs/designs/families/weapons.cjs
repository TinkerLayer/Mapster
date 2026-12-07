'use strict';
// CG010: culturally recognisable arms, meshing cogs and complete field engines.
const calibration=require('../samples.cjs'),families=['M05','M07','D09'],supports=o=>families.includes(o.family),n=x=>Math.round(x*100)/100;
const bough=['sylvan','fungal'],stone=['mountain','holy','dark','infernal'];
function affine(d,a,b,c,e,dx,dy){const t=d.match(/[MLHVQZ]|-?\d*\.?\d+/g)||[];let i=0,x=0,y=0,start=[0,0],out='';const xy=(u,v)=>`${n(a*u+c*v+dx)} ${n(b*u+e*v+dy)} `;while(i<t.length){const cmd=t[i++];if(cmd==='Z'){out+='Z';[x,y]=start;continue;}if(cmd==='H'){x=+t[i++];out+='L'+xy(x,y);continue;}if(cmd==='V'){y=+t[i++];out+='L'+xy(x,y);continue;}out+=cmd;if(cmd==='Q')out+=xy(+t[i++],+t[i++]);x=+t[i++];y=+t[i++];if(cmd==='M')start=[x,y];out+=xy(x,y);}return out;}
const circle=(x,y,r)=>`M${n(x-r)} ${y}Q${n(x-r)} ${n(y-r)} ${x} ${n(y-r)}Q${n(x+r)} ${n(y-r)} ${n(x+r)} ${y}Q${n(x+r)} ${n(y+r)} ${x} ${n(y+r)}Q${n(x-r)} ${n(y+r)} ${n(x-r)} ${y}`;
function rough(d,o,H){if(o.adv!=='primitive')return d;const P=H.pen((x,y)=>{let h=2166136261;for(const c of [o.family,o.culture,o.level,n(x),n(y)].join('|')){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return [((h&65535)/65535-.5)*.12,((h>>>16)/65535-.5)*.12];}),t=d.match(/[MLHVQZ]|-?\d*\.?\d+/g)||[];let i=0;while(i<t.length){const c=t[i++];if(c==='M'||c==='L')P[c](+t[i++],+t[i++]);else if(c==='H'||c==='V')P[c](+t[i++]);else if(c==='Q')P.Q(+t[i++],+t[i++],+t[i++],+t[i++]);else if(c==='Z')P.Z();}return P.d;}
function painter(o,H){const els=[],s=o.tier==='s',l=o.tier==='l',add=(d,w='ink',opt={})=>{if(d)els.push({d:opt.rough?rough(d,o,H):d,w:H.W[w],accent:false,fill:null,stroke:true,depth:0,...opt});};return {els,s,l,out:(d,z=0)=>add(d,'ink',{rough:true,depth:z}),line:(d,z=0)=>add(d,'ink',{depth:z}),fine:(d,z=0)=>add(d,'fine',{depth:z}),key:(d,z=0)=>add(d,'fine',{accent:true,depth:z}),solid:(d,z=0)=>add(d,'ink',{fill:'ink',stroke:false,depth:z}),mask:(d,z=0)=>add(d,'ink',{hide:true,stroke:false,depth:z}),detail:(d,z=0)=>{if(l&&o.adv!=='primitive')add(d,'hair',{depth:z});},worked:(d,z=0)=>{if(l&&o.adv==='advanced')add(d,'fine',{depth:z});},result:()=>({els,tier:o.tier,accent:H.DRESS[o.culture].accent})};}
function bench(p,o){const l=o.level,y=l<3?20.3:21.2;
 if(p.l&&l>=3){const slab=`M3.1 ${n(y-.9)}H21.5V${y}H3.1Z`;p.out(slab,1);p.mask(slab,2);p.out(`M4.8 ${y}V22M19.8 ${y}V22`,4);}
 else p.out(`M3.1 ${y}H21.5M4.8 ${y}V22M19.8 ${y}V22`,4);
 if(p.l&&l>=4){p.out('M8.4 21.2V22H15.6V21.2',5);p.key('M10.5 21.6H13.5',4);}
}
function blade(p,o,x=12){
 const l=o.level,c=o.culture,curved=['desert','maritime','sylvan'].includes(c),top=l===2?4.1:3.1,guard=l===2?14.9:15.5;
 const body=curved?`M${n(x-.7)} ${guard}Q${n(x-2)} 7 ${n(x+4)} ${top}Q${n(x+.2)} 9 ${n(x+1)} ${guard}Z`:`M${n(x-.9)} ${guard}L${n(x-1.7)} 7.3L${x} ${top}L${n(x+1.7)} 7.3L${n(x+.9)} ${guard}Z`;
 p.out(body,1);p.mask(body,2);
 if(p.s)p.out(`M${n(x-3)} ${n(guard+.2)}H${n(x+3)}M${x} ${n(guard+.2)}V20.1`,0);
 else{const cross=curved?`M${n(x-3)} ${n(guard+.2)}Q${x} ${n(guard-1)} ${n(x+3)} ${n(guard+.2)}V${n(guard+1)}Q${x} ${guard} ${n(x-3)} ${n(guard+1)}Z`:`M${n(x-3)} ${guard}H${n(x+3)}V${n(guard+1)}H${n(x-3)}Z`,grip=`M${n(x-.6)} ${n(guard+1)}V19.8H${n(x+.6)}V${n(guard+1)}Z`;
  p.out(cross,0);p.mask(cross,.5);p.out(grip,1);p.mask(grip,2);p.out(`M${n(x-1.1)} 19.8Q${x} 21.2 ${n(x+1.1)} 19.8`,0);
 }
 if(!p.s)p.key(curved?`M${x} 13.4Q${n(x-.6)} 9.2 ${n(x+1.3)} 6.9`:`M${x} 7V13.6`,0);
 if(p.l&&l>=3)p.detail(curved?`M${n(x+.4)} 17.1V19.1`:`M${n(x-.5)} 17.2H${n(x+.5)}M${n(x-.5)} 18.3H${n(x+.5)}`,0);
}
function axe(p,o,x=8){
 const l=o.level,head=l===2?'M7.5 7.2Q12.3 7 13.8 4.5L14.3 11.3Q11.1 9.2 7.5 10.3Z':'M6.8 6.4Q11.9 6.4 13.7 3.5L14.4 11.4Q10.9 9 6.8 10.1Z',T=d=>affine(d,1,0,0,1,x-8,0),handle=T(p.s?'M7.5 8.3V20.3':'M6.8 8.3H8.2L8.5 20.3H7.1Z');
 p.out(handle,3);if(!p.s)p.mask(handle,4);p.out(T(head),1);p.mask(T(head),2);if(!p.s)p.key(T('M12.8 6.4L13.2 9.4'),0);
 if(p.l)p.detail(T('M7 17.5H8.4M7 18.6H8.4'),2);
}
function spear(p,o,x=8){
 const l=o.level,c=o.culture,top=l===1?4.5:3.1,base=l===1?13.8:10.1,wide=l===1?3.9:c==='marsh'?2.5:2;
 const head=c==='marsh'&&l>1?`M${n(x-.7)} ${base}V5.8L${n(x+2.8)} ${top}Q${n(x+4)} 6.4 ${n(x+.8)} 7.2V${base}Z`:`M${x} ${top}L${n(x+wide)} ${n(base-2)}L${n(x+.8)} ${base}H${n(x-.8)}L${n(x-wide)} ${n(base-2)}Z`;
 p.out(p.s?`M${x} ${base}V20.3`:`M${n(x-.55)} ${base}V20.3H${n(x+.55)}V${base}Z`,3);p.out(head,1);p.mask(head,2);if(!p.s)p.key(`M${x} ${n(top+3)}V${n(base-1)}`,0);
 if(p.l&&l>=2)p.detail(`M${n(x-.7)} ${n(base+.8)}H${n(x+.7)}M${n(x-.7)} ${n(base+1.6)}H${n(x+.7)}`,2);
}
function bow(p,o){
 const shape=p.s?'M7 3.6Q17.8 12 7 20.4':'M7 3.6Q18.8 12 7 20.4L7.9 18.7Q15.7 12 7.9 5.3Z';p.out(shape,1);if(!p.s)p.mask(shape,2);p.line('M7 3.6L9.5 12L7 20.4',3);p.out('M4.5 12H19.6M17.1 10.5L19.6 12L17.1 13.5',0);if(p.l)p.key('M12.1 11V13',0);
}
function shield(p,o){const c=o.culture,x=o.level===5?18:16.3,top=o.level===3?11.7:10.8,bottom=20.2,w=o.level===5?3:3.8,round=['northern','desert','marsh'].includes(c);
 const d=round?affine(circle(0,0,1),w,0,0,(bottom-top)/2,x,(top+bottom)/2)+'Z':`M${n(x-w)} ${n(top+1)}Q${x} ${n(top-.4)} ${n(x+w)} ${n(top+1)}V${n(bottom-3.3)}Q${n(x+w-1)} ${n(bottom-.7)} ${x} ${bottom}Q${n(x-w+1)} ${n(bottom-.7)} ${n(x-w)} ${n(bottom-3.3)}Z`;
 const small=p.s&&!round?`M${n(x-w)} ${top}H${n(x+w)}V${n(bottom-3.4)}L${x} ${bottom}L${n(x-w)} ${n(bottom-3.4)}Z`:d;
 p.out(small,3);p.mask(small,4);if(!p.s){p.key(`M${x} ${n(top+2)}V${n(bottom-1.7)}`,2);if(p.l&&round)p.out(circle(x,(top+bottom)/2,.7),2);}
}
function helmet(p,x=18,y=17){const d=p.s?`M${n(x-2.7)} ${n(y+3.2)}V${y}Q${x} ${n(y-3.4)} ${n(x+2.7)} ${y}V${n(y+3.2)}Z`:`M${n(x-2.7)} ${n(y+3.2)}V${y}Q${x} ${n(y-3.4)} ${n(x+2.7)} ${y}V${n(y+3.2)}L${n(x+.7)} ${n(y+2.4)}V${n(y+.6)}H${n(x-.7)}V${n(y+2.4)}Z`;p.out(d,0);p.mask(d,1);if(p.l)p.fine(`M${n(x-1.7)} ${n(y-.2)}H${n(x+1.7)}`,0);}
function plate(p,o){const d=p.s?'M10.7 7L13.3 8L16 7L19 9L17.5 12L18 19.5H11L11.5 12L9 9Z':'M10.7 7L13.3 8Q14.6 8.6 16 7L19 9L17.5 12L18 19.5Q14.4 20.6 11 19.5L11.5 12L9 9Z';p.out(d,6);p.mask(d,7);if(p.l)p.detail('M14.6 9.2V17.7M12 17.3Q14.5 18.1 17 17.3',5);}
function arms(p,o){
 const l=o.level,c=o.culture;bench(p,o);
 if(l===5)plate(p,o);if(l>=3)shield(p,o);
 if(l===1)spear(p,o,12);
 else if(c==='sylvan')bow(p,o);
 else if(c==='mountain'||c==='northern')axe(p,o,l>=3?5.8:9.6);
 else if(c==='tropical'||c==='marsh')spear(p,o,l>=3?7:12);
 else blade(p,o,l>=3?7.8:12);
 if(l===4&&!p.s)helmet(p,18.4,17);
 if(l===4&&p.s)p.out('M16.1 20.3V17.2Q18.4 14.4 20.7 17.2V20.3Z',0);
 if(p.l&&l===5)helmet(p,19.8,18.1);
}
function cogPath(x,y,r,teeth,phase){const at=(a,k=1)=>[n(x+Math.cos(a)*r*k),n(y+Math.sin(a)*r*k)].join(' '),step=2*Math.PI/teeth,half=step*.2;let d='M'+at(phase-half);for(let i=0;i<teeth;i++){const a=phase+i*step;d+='L'+at(a+half)+'Q'+at(a+step/2,.6)+' '+at(a+step-half);}return d;}
function hub(x,y,r,reverse=false){return `M${x-r} ${y}A${r} ${r} 0 1 ${reverse?0:1} ${x+r} ${y}A${r} ${r} 0 1 ${reverse?0:1} ${x-r} ${y}`;}
function gear(p,x,y,r,teeth,phase,accent=false,z=2,hole=true){const d=cogPath(x,y,r,teeth,phase),h=r*.3;if(p.s){p.solid(d+(hole?hub(x,y,h,true):''),z);if(accent)p.key(`M${x-h} ${y}A${h} ${h} 0 0 1 ${x+h} ${y}`,z-1);}else{p.line(d+'Z',z);p.mask(d+'Z',z+1);p.fine(hub(x,y,h),z-1);if(accent)p.key(`M${n(x-h)} ${y}A${h} ${h} 0 0 1 ${n(x+h)} ${y}`,z-2);}}
function engine(p,o){
 const l=o.level,c=o.culture;if(l===1){gear(p,12,11.3,7.3,p.s?6:10,0,true,3);p.line('M12 11.3V20.5H16',5);if(p.l)p.out(circle(16,20.5,.65),4);return;}
 const k=l===2?.82:l===3?1:l===4?.89:.76,dx=l===2?2.2:l===3?0:l===4?.8:0,dy=l===2?1.5:l===3?0:l===4?-.3:.1,big={x:n(8.7*k+dx),y:n(15*k+dy),r:n(5.5*k)},small={x:n(16.1*k+dx),y:n(8.9*k+dy),r:n(4.7*k)},phi=Math.atan2(small.y-big.y,small.x-big.x),a=p.s?(l>=4?4:5):!p.l&&l>=4?(l===5?5:7):8,b=p.s?4:!p.l&&l===5?4:6;
 gear(p,big.x,big.y,big.r,a,phi,l<5,3);gear(p,small.x,small.y,small.r,b,phi+Math.PI-Math.PI/b,false,3,!(p.s&&l===5));
 if(l===2){if(!p.s)p.line(`M${big.x} ${big.y}H${small.x}`,6);if(p.l)p.detail(`M${big.x} ${n(big.y+2)}V${n(big.y+3.2)}`,2);}
 if(l===3){if(p.l&&c==='mountain')p.detail('M7.2 15H10.2M16.1 7.8V10',2);if(p.l&&(c==='heartland'||c==='tropical'))p.detail('M8.7 11.5V13M8.7 17V18.5',2);}
 if(l===4){p.line(`M${big.x} ${big.y}V21M${small.x} ${small.y}V21M3.2 21H20.8`,6);if(p.l){p.out('M5.3 19.7H19.7V21H5.3Z',5);if(bough.includes(c))p.detail('M6.2 20.4Q12 19.9 18.8 20.4',4);else if(stone.includes(c))p.detail('M7.3 19.7V21M17.7 19.7V21',4);}}
 if(l===5){
  const pump=bough.includes(c)?'M17 12.2Q19 10 21 12.2V20.5H17Z':'M17 11.3H21V20.5H17Z';
  p.out(p.s?'M17 11.3H21V20.5H17Z':pump,0);p.mask(pump,1);
  p.line(`M${big.x} ${big.y}V21.4M${big.x} ${big.y}L19 16.5`,5);
  if(!p.s){p.line(`M${small.x} ${small.y}V21.4M3.2 21.4H21.8`,5);p.line('M19 13.2V18.3',0);p.key('M17.7 18.3H20.3',0);}
  if(p.l){if(c==='marsh'||c==='desert'||c==='heartland'||c==='fungal')p.out('M19 11.3V8.3H22V10',1);else if(c==='maritime'||c==='mountain'||c==='northern')p.out('M19 11.3V8.3Q21 7.3 21 9.5Q20.8 10.9 19.9 10.4',1);else if(c==='holy')p.detail(`M${small.x} ${small.y}V${n(small.y-1.1)}M${small.x} ${small.y}H${n(small.x+.9)}`,1);else if(c==='sylvan')p.detail('M17.9 13.5Q20.4 14.6 18 15.5Q20.4 16.3 18.1 17.2',0);else if(c==='infernal')p.detail('M18.2 13.3V15.5M19.8 13.3V15.5',0);}
 }
}
function wheels(p,x1,x2,y=20.1,r=1.5){for(const x of [x1,x2]){p.out(circle(x,y,r),0);p.mask(circle(x,y,r)+'Z',1);if(p.l)p.fine(`M${n(x-r)} ${y}H${n(x+r)}M${x} ${n(y-r)}V${n(y+r)}`,0);}}
function ladder(p,o){p.out('M5 21L9.8 3.7M9.5 21L14.3 3.7',3);const count=p.s?4:6;for(let i=0;i<count;i++){const y=6+i*2.6,x=n(9.8-(y-3.7)*4.8/17.3);p.line(`M${x} ${n(y)}H${n(x+4.5)}`,2);}p.out('M17.5 20V7M14 8Q14 12 17.5 12Q21 12 21 8',1);if(!p.s)p.key('M16.7 17.5H18.3',0);}
function ram(p,o){
 const l=o.level,c=o.culture,covered=l>=3,top=covered?5.4:6.7,logTop=13.2,logBottom=16.5;
 p.out('M5.6 19.4H19.8M6.3 19.4V8.5M18.8 19.4V8.5',5);
 p.out(covered?(c==='desert'?'M3.7 9V5H21.3V9Z':bough.includes(c)?'M3.7 8.7Q12 2.6 21.3 8.7Z':'M3.7 8.7L12.5 3.7L21.3 8.7Z'):'M5.4 7.4H19.7',3);
 const log='M4.4 13.2H20.4V16.5H4.4Q2.5 14.9 4.4 13.2Z';p.out(log,1);p.mask(log,2);
 if(!p.s){p.out('M4.4 13.2V16.5M7.7 13.2V16.5',0);p.key('M5.3 14.9H6.8',0);}
 p.line(`M8.8 ${covered?8.7:7.4}V13.2M16.2 ${covered?8.7:7.4}V13.2`,4);
 wheels(p,7,18.2);
 if(p.l&&covered){p.out('M6.3 11.6L9.2 8.7M18.8 11.6L15.9 8.7',5);p.detail(c==='tropical'?'M6 10H7M18.1 10H19.5':c==='desert'?'M8.7 7H16.3':'M10.2 5.1L8 8.7',2);}
}
function thrower(p,o){
 const l=o.level,c=o.culture,last=l===5;
 p.out('M3.8 19.9H20.4',5);wheels(p,6.2,18.1,20.3,last?1.6:1.4);
 const frame=last?'M6.5 19.9L11.8 11.1L17 19.9Z':'M7 19.9L11.8 14.6L16.4 19.9Z';p.out(frame,5);
 const arm=last?'M5.3 6.2L18.5 14.7L17.8 15.8L4.6 7.3Z':'M9.2 16.7L17.8 6L18.9 6.9L10.3 17.6Z';
 p.out(p.s?(last?'M5 6.8L18.2 15.3':'M9.8 17.1L18.3 6.5'):arm,2);if(!p.s)p.mask(arm,3);
 if(last){
  const weight='M3.2 8.6H7.7V12.4H3.2Z';p.out(weight,1);p.mask(weight,2);p.line('M5.4 8.6V7.1',3);
  p.line('M18.2 15.3L20.4 17.7',3);p.out('M18.6 17.4Q20.2 20 21.7 17.8',2);
  if(!p.s){p.out(circle(20.3,17.8,.8),1);p.mask(circle(20.3,17.8,.8)+'Z',1.5);}
 }else{
  p.out('M16.6 5.3Q19.4 8.6 21.3 5.8',1);if(!p.s){p.out(circle(19.3,5.5,1.05),0);p.mask(circle(19.3,5.5,1.05)+'Z',.5);}
 }
 if(!p.s){p.out(circle(11.8,last?11.1:14.6,.65),1);p.line(last?'M11.8 11.1V19.9':'M11.8 14.6V19.9',5);p.key(last?'M9 19.9H13.7':'M8.7 19.9H13.3',4);}
 if(p.l){p.out(last?'M8.7 19.9L14.03 14.8M14.8 19.9L9.57 14.8':'M8.7 19.9L13.88 17',5);if(c==='tropical'||c==='sylvan')p.detail(last?'M8.5 9.65L9.1 8.81M9.4 10.23L10 9.39':'M12.65 12.73L13.45 13.37M13.3 11.93L14.1 12.57',1);else if(stone.includes(c))p.detail(last?'M8.95 9.95L9.45 9.05':'M12.65 12.73L13.45 13.37',1);}
}
function siegeTower(p,o){const last=o.level===5,top=last?3.5:5.7,a=last?5.8:6.5,b=last?18.2:17.5,north=o.culture==='northern';
 p.out(`M${a} 19.7V${top}H${b}V19.7Z`,4);p.out(`M${a} ${n(top+4.3)}H${b}M${a} ${n(top+8.6)}H${b}`,3);p.out(north?`M${n(a-1)} ${top}L12 ${n(top-1.4)}L${n(b+1)} ${top}`:`M${n(a-1)} ${top}V${n(top-1)}H${n(b+1)}V${top}`,3);wheels(p,7.3,16.7,20.4,1.6);
 p.out(`M${n(a+.8)} ${n(top+1.3)}L${n(b-.8)} ${n(top+3)}M${n(a+.8)} ${n(top+3)}L${n(b-.8)} ${n(top+1.3)}`,3);
 if(!p.s){p.key(`M${n(a+2)} ${n(top+6.3)}H${n(b-2)}`,2);p.out(last?'M18.2 7.5L21.8 8.7V9.8L18.2 8.6Z':'M9.7 19.7V16.5H14.3V19.7',2);}
 if(p.l)p.detail(`M${a} ${n(top+9.6)}L${b} 19.7M${b} ${n(top+9.6)}L${a} 19.7`,3);
}
function bridge(p,o){const last=o.level===5,deck='M3.1 13H20.9V14.3H3.1Z',boats=['M3.1 14.3H10.1L8.8 18.2H4.4Z','M13.9 14.3H20.9L19.6 18.2H15.2Z'];
 for(const d of boats){p.out(d,0);p.mask(d,1);}p.out(deck,1);p.mask(deck,2);
 p.out(last?'M3.7 13V7.6H20.3V13':'M3.7 13V9.6Q12 11.2 20.3 9.6V13',3);
 if(last)p.out('M3.7 7.6L9.2 13L14.8 7.6L20.3 13',3);
 if(!p.s)p.key('M8.5 13.6H15.5',0);
 p.out('M3.3 19.3Q6.2 20.3 9.1 19.3M14.9 19.3Q17.8 20.3 20.7 19.3',4);
 if(p.l)p.detail('M7 13V14.3M12 13V14.3M17 13V14.3',1);
}
function siege(p,o){if(o.level===1)ladder(p,o);else if(o.level<=3)ram(p,o);else if(['desert','northern'].includes(o.culture))siegeTower(p,o);else if(o.culture==='marsh')bridge(p,o);else thrower(p,o);}
function draw(o,H){
 if(o.family==='M07'&&o.level===3&&calibration.route(o)==='calibration')return calibration.building(o,H);
 const p=painter(o,H);if(o.family==='M05')arms(p,o);else if(o.family==='M07')engine(p,o);else siege(p,o);return p.result();
}
module.exports={families,supports,draw};
