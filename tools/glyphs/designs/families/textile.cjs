'use strict';
// CG008 R1: refined owner mockup, adapted to native tiers and described cultural forms.
const families=['M01','M03','M09'],supports=o=>families.includes(o.family),n=x=>Math.round(x*100)/100;
const spindleCultures=['desert','tropical','fungal'],stone=['mountain','holy','dark','infernal'],root=['sylvan','fungal'];
function circle(x,y,r){return `M${n(x-r)} ${y}Q${n(x-r)} ${n(y-r)} ${x} ${n(y-r)}Q${n(x+r)} ${n(y-r)} ${n(x+r)} ${y}Q${n(x+r)} ${n(y+r)} ${x} ${n(y+r)}Q${n(x-r)} ${n(y+r)} ${n(x-r)} ${y}`;}
function painter(o,H){const els=[],s=o.tier==='s',l=o.tier==='l';const add=(d,w='ink',opt={})=>{if(d)els.push({d,w:H.W[w],accent:false,fill:null,stroke:true,depth:0,...opt});};return {s,l,els,out:(d,z=0)=>add(d,'ink',{depth:z}),fine:(d,z=0)=>add(d,'fine',{depth:z}),key:(d,z=0)=>add(d,'fine',{accent:true,depth:z}),mask:(d,z=0)=>add(d,'ink',{hide:true,stroke:false,depth:z}),detail:(d,z=0)=>{if(l)add(d,'hair',{depth:z});},worked:(d,z=0)=>{if(o.adv==='advanced'&&!s)add(d,'fine',{depth:z});},result:()=>({els,tier:o.tier,accent:H.DRESS[o.culture].accent})};}
function affine(d,a,b,c,e,dx,dy){const t=d.match(/[MLHVQZ]|-?\d*\.?\d+/g)||[];let i=0,x=0,y=0,start=[0,0],out='';const xy=(u,v)=>`${n(a*u+c*v+dx)} ${n(b*u+e*v+dy)} `;while(i<t.length){const cmd=t[i++];if(cmd==='Z'){out+='Z';[x,y]=start;continue;}if(cmd==='H'){x=+t[i++];out+='L'+xy(x,y);continue;}if(cmd==='V'){y=+t[i++];out+='L'+xy(x,y);continue;}out+=cmd;if(cmd==='Q')out+=xy(+t[i++],+t[i++]);x=+t[i++];y=+t[i++];if(cmd==='M')start=[x,y];out+=xy(x,y);}return out;}
function wound(p,x,a,b,w){
 const cy=(a+b)/2,body=`M${x} ${a}Q${n(x+w*1.2)} ${n(a+(b-a)*.3)} ${n(x+w*.7)} ${n(b-.5)}Q${x} ${n(b+.6)} ${n(x-w*.7)} ${n(b-.5)}Q${n(x-w*1.2)} ${n(a+(b-a)*.3)} ${x} ${a}Z`;
 p.out(body,1);p.mask(body,2);
 const ys=p.s?[cy]:p.l?[cy-2,cy-.5,cy+1,cy+2.5]:[cy-.6,cy+1.6];
 for(let i=0;i<ys.length;i++){const yy=ys[i];if(yy<a+1||yy>b-1)continue;const width=w*(yy<cy-.5?.63:.72),d=`M${n(x-width)} ${n(yy+.25)}L${n(x+width)} ${n(yy-.25)}`;if(i===Math.floor(ys.length/2))p.key(d,0);else p.fine(d,0);}
}
function spindle(p,x,top,bottom,w=2.4){
 p.out(`M${x} ${top}V${bottom}`,4);wound(p,x,top+3.7,bottom-3.4,w);
 const y=bottom-2.2,whorl=p.l?affine(circle(0,0,1),w+1,0,0,.7,x,y)+'Z':`M${n(x-w-1)} ${y}Q${x} ${n(y-1.1)} ${n(x+w+1)} ${y}Q${x} ${n(y+1.1)} ${n(x-w-1)} ${y}Z`;
 if(p.s)p.out(`M${n(x-w-.7)} ${y}H${n(x+w+.7)}`,0);else{p.out(whorl,0);p.mask(whorl,.5);}
}
function carder(p){
 const T=d=>affine(d,.9,-.35,.35,.9,3.1,9.2),body=T('M0 0H6V5H0Z'),handle=T('M2.4 5V9.4Q3 10.3 3.6 9.4V5Z');
 p.out(handle,3);p.mask(handle,4);p.out(body,1);p.mask(body,2);
 const count=p.s?2:p.l?7:4;for(let i=0;i<count;i++){const x=.6+4.8*i/(count-1);p.fine(T(`M${n(x)} .5V3.8`),0);}
 if(p.l)p.detail(T('M.5 4.3H5.5'),0);
}
function wheel(p,x,y,r,depth=4,machinery=false){
 p.out(circle(x,y,r),depth);p.out(`M${x} ${n(y-r)}V${n(y+r)}M${n(x-r)} ${y}H${n(x+r)}`,depth);
 if(p.l){if(!machinery){p.out(circle(x,y,r-.8),depth);p.out(`M${n(x-r*.7)} ${n(y-r*.7)}L${n(x+r*.7)} ${n(y+r*.7)}M${n(x-r*.7)} ${n(y+r*.7)}L${n(x+r*.7)} ${n(y-r*.7)}`,depth);}p.out(circle(x,y,.55),depth-2);p.mask(circle(x,y,.55)+'Z',depth-1);}
}
function spinningWheel(p,o){
 wheel(p,8.5,10.5,5.1,4);
 p.out('M8.5 10.5V16.7M19 7.5V16.7',5);
 if(p.s)p.out('M6.5 17.2H19.6M7 17.2L5.2 21M18.9 17.2L20.7 21',5);
 else{const bed='M6.1 16.7H19.8V17.8H6.1Z';p.out(bed,2);p.mask(bed,3);p.out(p.l?'M7 17.8L5.1 21.2H6.3L8.1 17.8ZM17.8 17.8L19.6 21.2H20.8L18.9 17.8Z':'M7 17.8L5.7 21M18.9 17.8L20.2 21',5);}
 const spool='M17.5 8.6Q19 7.9 20.5 8.6V11.4Q19 12.1 17.5 11.4Z';p.out(spool,1);p.mask(spool,2);p.key('M18 10.3L20 10',0);
 if(p.l){p.detail('M18 9.3L20 9M18 11.2L20 10.9',0);p.out('M19.4 8.3Q20.3 7.5 20 6.9Q19.6 6.3 19.4 7.4',3);}
 p.out('M11 6.1L18.6 8.2M12.3 13.9L18.6 11.8',6);
 if(o.level===4){
  p.out(p.s?'M10 20.8H18L16.6 17.8':'M10 20H18L18.4 20.8H9.5Z',5);
  p.out('M20.6 3.4V8.3',5);p.out('M19.5 6.1Q20.6 2 21.7 6.1Z',4);
  if(p.l)p.detail('M9.3 15.4L10.5 20',5);
 }
 if(p.l&&o.adv==='advanced')p.worked(root.includes(o.culture)?'M6.6 17Q7.2 17.4 7.8 17':'M6.6 17.2H8.1',1);
}
function spindleSet(p,o){const xs=o.level===3?[8,16]:[6,12,18];for(const x of xs)spindle(p,x,4.5,19.8,o.level===3?1.7:1.1);if(o.level===4){p.out('M3.5 21.3H20.5M4.5 21.3V18.2M19.5 21.3V18.2',5);if(p.l)p.detail('M4.5 20.1H19.5',5);}}
function spinningMachine(p,o){
 if(p.s)p.out('M3.5 5.7H17.5V20.9H3.5ZM3.5 17.7H17.5',5);
 else{p.out('M3.7 5.7V20.9M17.2 5.7V20.9',5);const top='M3 5.3H17.9V6.3H3Z',base='M3 19.7H17.9V20.9H3Z';p.out(p.l?top:'M3 5.8H17.9',2);p.mask(top,3);p.out(p.l?base:'M3 20.3H17.9',2);p.mask(base,3);p.out('M3.7 21H2.9M17.2 21H18',5);if(p.l)p.out('M5 5.3V4.1H16V5.3M3.7 17.7H17.2',5);}
 const xs=p.s?[7.2,13.4]:[6.2,10.5,14.8];for(const x of xs){p.out(`M${x} 6.3V17.7`,4);wound(p,x,8.4,16.5,1.15);}
 wheel(p,20,16.8,2.5,5,true);p.out('M17.2 16.8H20',7);
 if(p.l)p.worked('M4.3 20.3H6',1);
}
function spin(p,o){const l=o.level;if(l<=2){spindle(p,l===1?12:15,3.1,21.4,l===1?2.4:2.6);if(l===2)carder(p);}else if(l===5)spinningMachine(p,o);else if(spindleCultures.includes(o.culture))spindleSet(p,o);else spinningWheel(p,o);}
function loom(p,o){
 const l=o.level,c=o.culture,weighted=c==='northern',ground=c==='desert',back=c==='tropical',bough=c==='sylvan',a=l===1?7:l===2?5.7:5,b=24-a,top=l===1?6:4.7,bottom=18.1;
 let project=d=>d;if(ground)project=d=>affine(d,.92,-.33,.32,.58,-2,8.5);else if(back)project=d=>affine(d,.64,.05,.38,.7,-.7,3);
 const out=(d,z=0)=>p.out(project(d),z),mask=(d,z=0)=>p.mask(project(d),z),fine=(d,z=0)=>p.fine(project(d),z),key=(d,z=0)=>p.key(project(d),z);
 if(p.l){for(const x of [a,b]){const lean=l===1?(x<12?-1:1):0,post=bough?`M${n(x-.55+lean)} 21Q${n(x-.25)} 12 ${n(x-.55)} ${n(top-.4)}L${n(x+.55)} ${n(top-.4)}Q${n(x+.25)} 12 ${n(x+.55+lean)} 21Z`:`M${n(x-.55+lean)} 21L${n(x-.55)} ${n(top-.4)}H${n(x+.55)}L${n(x+.55+lean)} 21Z`;out(post,5);mask(post,6);}}
 else out(l===1?`M${n(a-1)} 21L${a} ${top}M${b} ${top}L${n(b+1)} 21`:`M${a} ${top}V21M${b} ${top}V21`,5);
 const beam=l===5?`M${n(a-.5)} ${n(top-.1)}H${n(b+.5)}Q${n(b+1.5)} ${n(top+.9)} ${n(b+.5)} ${n(top+1.9)}H${n(a-.5)}Z`:p.l?`M${n(a-.8)} ${top}H${n(b+.8)}V${n(top+.9)}H${n(a-.8)}Z`:bough?`M${a} ${n(top+.5)}Q12 ${n(top-.4)} ${b} ${n(top+.5)}`:`M${a} ${n(top+.5)}H${b}`;
 out(beam,2);if(p.l||l===5)mask(beam,3);
 if(!ground&&!back&&l>=2){if(p.l)out(`M${n(a-1.2)} 21.5V20.7H${n(a+1.2)}V21.5ZM${n(b-1.2)} 21.5V20.7H${n(b+1.2)}V21.5Z`,4);else out(`M${n(a-1)} 21H${n(a+1)}M${n(b-1)} 21H${n(b+1)}`,4);}
 const ca=a+2,cb=b-2,ct=l===1?13.4:l===2?12:12.2,cloth=`M${ca} ${ct}H${cb}V${bottom}Q12 ${n(bottom+.4)} ${ca} ${bottom}Z`;
 out(cloth,1);mask(cloth,2);
 const threads=p.s?2:p.l?4:3;for(let i=1;i<=threads;i++){const x=n(ca+(cb-ca)*i/(threads+1));out(`M${x} ${n(top+(l===5?1.9:1))}V${ct}`,4);}
 if(p.l&&l>=2)out(`M${n(ca-.5)} ${ct}Q${n(ca-.5)} ${n(ct-1)} 12 ${n(ct-1)}Q${n(cb+.5)} ${n(ct-1)} ${n(cb+.5)} ${ct}`,0);
 const roll=`M${n(ca-.6)} 17.8H${n(cb+.6)}Q${n(cb+1.5)} 18.5 ${n(cb+.6)} 19.2H${n(ca-.6)}Z`;
 const takeup=(weighted||ground||back)&&l>=4,plain=(weighted||ground||back)&&l<4;
 if(plain||p.s&&!takeup)out(`M${n(ca-.6)} 18.7H${n(cb+.6)}`,0);else{out(p.s?`M${n(ca-.6)} 17.8V19.2H${n(cb+.6)}V17.8`:roll,0);mask(roll,.5);}
 if(!p.s)out(`M${a} 17.2H${ca}M${cb} 17.2H${b}`,4);
 key(`M${n(ca+.5)} 16.9H${n(cb-.5)}`,0);
 if(l>=3){const shuttle=`M${n(ca-.2)} 9.5Q12 8 ${n(cb+.2)} 9.5Q12 10.7 ${n(ca-.2)} 9.5Z`;if(p.s)fine(`M${ca} 9.5H${cb}`,0);else{out(shuttle,0);mask(shuttle,1);if(p.l)fine('M10.7 9.5H13.3',0);}}
 if(weighted){const xs=p.l?[ca+.5,12,cb-.5]:[ca+.6,cb-.6];for(const x of xs){out(`M${n(x)} 19.2V20.2`,4);if(p.s)out(`M${n(x-.5)} 20.2H${n(x+.5)}`,1);else out(`M${n(x)} 20L${n(x-.55)} 21.3H${n(x+.55)}Z`,1);}}
 else if(ground)out(`M${n(a-1)} ${n(top-.7)}V${n(top+1.4)}M${n(b+1)} ${n(top-.7)}V${n(top+1.4)}`,5);
 else if(back)out(`M${ca} 19.4Q12 24 ${cb} 19.4M${a} ${top}L${n(a-2)} ${n(top-1.7)}M${b} ${top}L${n(b+1.3)} ${n(top-1.7)}`,5);
 else if(l>=4){for(const x of [9.6,14.6]){out(`M${n(x+.7)} 18.5L${x} 20.2`,5);out(p.s?`M${x} 20.2L${n(x-.6)} 21.5H${n(x+1.1)}`:`M${n(x-.3)} 20.2H${n(x+1.1)}L${n(x+.5)} 21.5H${n(x-.9)}Z`,3);}}
 if(p.l){if(bough)fine(`M${a} 8L${n(a-1.6)} 5.6M${b} 8L${n(b+1.6)} 5.6`,4);else if(stone.includes(c))fine(`M${n(a-.5)} 7H${n(a+.5)}M${n(b-.5)} 7H${n(b+.5)}`,3);else if(c==='marsh')fine(`M${n(a-.5)} 19.8H${n(a+.5)}M${n(b-.5)} 19.8H${n(b+.5)}`,3);
  if(c==='mountain'&&l>=2)fine(`M${n(ca+.7)} 14.4L12 15.2L${n(cb-.7)} 14.4`,0);
  if(o.adv==='advanced'&&!weighted)fine(`M${n(ca+.8)} 16H${n(cb-.8)}`,0);
 }
}
function needle(p,k=1,dx=0,dy=0){const T=d=>affine(d,k,0,0,k,dx,dy),body='M17 3.7Q18.2 3 18.8 4.1Q19.3 4.9 18.2 6L7 17.5Z';if(p.s)p.out(T('M18 4.2L7 17.5'),0);else{p.out(T(body),0);p.mask(T(body),1);p.fine(T('M17.8 4.5L17.2 5.4'),0);}p.key(T('M18.3 4.5Q21.3 3.6 20.7 7Q20.3 9.1 22 10'),2);}
function hem(p,a,b,top,bottom){const count=p.s?2:p.l?4:3;for(let i=0;i<count;i++){const y=top+1.8+i*(bottom-top-4)/(count-1),x=a+1.6+i*(b-a-3.5)/(count-1);p.fine(`M${n(a+1.1)} ${n(y)}V${n(y+.8)}M${n(x)} ${n(bottom-1.1)}H${n(x+.8)}`,2);}}
function garment(c){
 if(c==='maritime')return 'M6 7L17.5 17.2Q11 15.5 5 18.2Q7 12 6 7Z';
 if(c==='mountain')return 'M8.5 7Q11.1 3 13.7 7L16 7.7L18.3 13L15.4 14L14 11.5V19H8.2V11.5L6.8 14L3.9 13L6.2 7.7Z';
 if(['sylvan','northern','dark','infernal','fungal'].includes(c))return 'M8.7 7Q11 3.2 13.3 7L17 18Q11 20.2 5 18Z';
 if(c==='desert'||c==='holy')return 'M8.4 6.7L6 8.2L3.8 12.2L6.8 13.5L8.2 11.3L7 19H15L13.8 11.3L15.2 13.5L18.2 12.2L16 8.2L13.6 6.7Q11 9.2 8.4 6.7Z';
 return 'M8.5 7L6.2 7.7L3.9 11.3L6.8 13L8.2 11.5V18.7H14V11.5L15.4 13L18.3 11.3L16 7.7L13.7 7Q11.1 9.1 8.5 7Z';
}
function dressedGarment(p,o,last){
 const k=.85,dx=last?-.1:0,dy=last?.5:1,T=d=>affine(d,k,0,0,k,dx,dy),c=o.culture,d=T(garment(c));p.out(d,3);p.mask(d,4);
 const x=n(11.1*k+dx);p.out(`M${x} ${n(17.9*k+dy)}V20.9`,5);
 p.out(p.l?`M${n(x-2.2)} 21.4V20.8H${n(x+2.2)}V21.4`:`M${n(x-2.2)} 21H${n(x+2.2)}`,5);
 if(!last&&c!=='maritime')p.out(p.s?T('M11.1 4.5V7.6'):T('M10.3 7V4.8Q11.1 3.6 11.9 4.8V7'),5);
 if(!p.s){const hood=['sylvan','mountain','northern','dark','infernal','fungal'].includes(c);p.fine(T(c==='maritime'?'M6 7L10.8 16.3':hood?'M8.7 7Q11 10 13.3 7M11 9V16':'M11.1 9V17.2'),2);}
 if(p.l){const hems=c==='maritime'?['M6 17.7L8.1 17.2','M9 17.5L11 17.3','M12 17.5L14.2 17.7']:['M8.8 17.8H10','M10.6 17.8H11.8','M12.4 17.8H13.6'];for(const d of hems)p.fine(T(d),2);if(last&&c!=='maritime')p.detail(T('M8.7 7.6L9.4 8.3M12.7 8.3L13.4 7.6'),2);}
}
function clothStack(p){
 const layers=p.l?[12.9,15.3]:[15.3];
 for(let i=0;i<layers.length;i++){const y=layers[i],d=p.s?`M15 ${y}H21V${n(y+1.8)}H15Z`:`M15 ${y}H20.4Q21.6 ${n(y+1)} 20.4 ${n(y+2)}H15Q13.8 ${n(y+1)} 15 ${y}Z`;p.out(d,3-i);p.mask(d,3.5-i);if(!p.s)p.key(`M15.3 ${n(y+1.4)}H20`,2-i);}
 const roll='M15 18.7H20Q21.9 18.7 21.9 20Q21.9 21.3 20 21.3H15Q13.5 21.3 13.5 20Q13.5 18.7 15 18.7Z';
 p.out(p.s?'M15 18.7H20.3Q22 20 20.3 21.3H15Q13.5 20 15 18.7Z':roll,0);p.mask(roll,.5);
 if(!p.s){p.out(circle(20,20,1.2),0);if(p.l)p.fine('M20.4 20.3Q19.2 20.9 19.3 19.8Q19.6 19.2 20.3 19.7',0);}
}
function sewingFrame(p){
 if(p.l){for(const x of [4.3,19.7]){const d=`M${n(x-.45)} 4.8H${n(x+.45)}V20.8H${n(x-.45)}Z`;p.out(d,5);p.mask(d,6);}}
 else p.out('M4.3 5V21M19.7 5V21',5);
 const cloth='M6 6.4Q12 7.1 18 6.4V18Q12 17.2 6 18Z';p.out(cloth,3);p.mask(cloth,4);
 if(p.l){for(const x of [4.3,19.7]){const foot=`M${n(x-1)} 20.8H${n(x+1)}V21.6H${n(x-1)}Z`;p.out(foot,4);p.mask(foot,4.5);}}
 else p.out('M3.4 21H5.2M18.8 21H20.6',4);
 for(const y of [6.4,18]){p.fine(`M4.3 ${n(y-.4)}L6 ${n(y+.4)}M18 ${n(y+.4)}L19.7 ${n(y-.4)}`,2);if(p.l)p.detail(`M4 ${n(y+.6)}L5.8 ${n(y-.5)}M18.2 ${n(y-.5)}L20 ${n(y+.6)}`,1);}
 needle(p,.65,3,4.5);
}
function tailor(p,o){
 const l=o.level;
 if(l<=2){const a=l===1?5.2:4.6,b=l===1?16.5:17.3,t=l===1?8:7.3,bot=20.2,d=`M${a} ${t}Q11 ${n(t+.5)} ${b} ${t}V${bot}Q11 ${n(bot-.8)} ${a} ${bot}Z`;p.out(d,3);p.mask(d,4);if(l===2)hem(p,a,b,t,bot);needle(p);}
 else if(l===3)sewingFrame(p);
 else{dressedGarment(p,o,l===5);if(l===4)needle(p,.55,10.5,8.5);else clothStack(p);}
}
function draw(o,H){if(!supports(o))return null;const p=painter(o,H);({M01:spin,M03:loom,M09:tailor}[o.family])(p,o);return p.result();}
module.exports={families,supports,draw};
