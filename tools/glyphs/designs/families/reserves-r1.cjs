'use strict';
// CG017 R1: supplied fuel depot, arsenal and cultural training matrices.
const families=['U03','D06','D05'],n=v=>Math.round(v*100)/100;
const circle=(x,y,r)=>`M${n(x-r)} ${y}A${r} ${r} 0 1 1 ${n(x+r)} ${y}A${r} ${r} 0 1 1 ${n(x-r)} ${y}Z`;
function transform(d,x,y,k=1){const t=d.match(/[MLHVQAZ]|-?\d*\.?\d+/g)||[];let i=0,r='';while(i<t.length){const c=t[i++];r+=c;if(c==='M'||c==='L')r+=n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k);else if(c==='H')r+=n(x+(+t[i++])*k);else if(c==='V')r+=n(y+(+t[i++])*k);else if(c==='Q')r+=n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k)+' '+n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k);else if(c==='A')r+=n(+t[i++]*k)+' '+n(+t[i++]*k)+' '+t[i++]+' '+t[i++]+' '+t[i++]+' '+n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k);}return r;}
const cost=d=>(d.match(/[LHVQAZ]/g)||[]).length;
function rough(d,o,H){if(o.adv!=='primitive'||d.includes('A'))return d;const p=H.pen((x,y)=>{let h=2166136261;for(const c of [o.family,o.culture,o.level,x,y].join('|')){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return [((h&65535)/65535-.5)*.06,((h>>>16)/65535-.5)*.06];}),t=d.match(/[MLHVQZ]|-?\d*\.?\d+/g)||[];let i=0;while(i<t.length){const c=t[i++];if(c==='M'||c==='L')p[c](+t[i++],+t[i++]);else if(c==='H'||c==='V')p[c](+t[i++]);else if(c==='Q')p.Q(+t[i++],+t[i++],+t[i++],+t[i++]);else if(c==='Z')p.Z();}return p.d;}
function pen(o,H){const els=[],queue=[],s=o.tier==='s',l=o.tier==='l',limit={s:24,m:36,l:56}[o.tier],add=(d,w,z,opt={})=>{if(d)els.push({d,w:H.W[w],depth:z,accent:false,fill:null,stroke:true,...opt});};const p={els,s,l,o,out:(d,z=0)=>add(rough(d,o,H),'ink',z),line:(d,z=0)=>add(d,'ink',z),fine:(d,z=0)=>add(d,'fine',z),key:(d,z=0)=>add(d,'fine',z,{accent:true}),mask:(d,z=0)=>add(d,'ink',z,{hide:true,stroke:false}),solid:(d,z=0)=>add(d,'ink',z,{fill:'ink',stroke:false}),detail:(d,z=0)=>{if(l&&o.adv!=='primitive')queue.push({d,w:H.W.hair,depth:z,accent:false,fill:null,stroke:true});},result:()=>{let used=els.filter(e=>!e.hide).reduce((a,e)=>a+cost(e.d),0);for(const e of queue)if(used+cost(e.d)<=limit){els.push(e);used+=cost(e.d);}return {els,tier:o.tier,accent:H.DRESS[o.culture].accent};}};p.shape=(d,z=0)=>{p.out(d,z);const closed=(d.match(/M[^M]*Z/g)||[]).join('');if(closed)p.mask(closed,z+.5);};return p;}
function leaf(p,x,y,dx,dy,z=2,detail=false){const d=`M${x} ${y}Q${n(x+dx*.1)} ${n(y+dy)} ${n(x+dx)} ${n(y+dy)}Q${n(x+dx)} ${n(y+dy*.1)} ${x} ${y}Z`;if(detail)p.detail(d,z);else p.fine(d,z);}
function flame(p,x,y,k=1,z=1){const d=transform(p.s?'M-1.8 0Q-2.4 -2 .7 -4.5Q3 -1.4 1.7 0Z':'M-1.8 0Q-2.4 -2 -1 -3.2L-.3 -1.9L.7 -4.5Q3 -1.4 1.7 0Z',x,y,k);p.shape(d,z);}
function sub(p,x,y,k=1,dz=0){const a={...p};for(const f of ['out','line','fine','key','mask','shape','solid','detail'])a[f]=(d,z=0)=>p[f](transform(d,x,y,k),z+dz);return a;}
function cap(p,x,y,w,h,z=6){p.shape(`M${n(x-w/2)} ${y}Q${n(x-w*.38)} ${n(y-h)} ${x} ${n(y-h)}Q${n(x+w*.38)} ${n(y-h)} ${n(x+w/2)} ${y}Z`,z);p.detail(circle(n(x-w*.23),n(y-h*.42),.45),z-1);p.detail(circle(n(x+w*.23),n(y-h*.42),.45),z-1);}
function roof(p,c,x,w,y,top,z=6,kind='store'){const a=n(x-w/2),b=n(x+w/2);
 if(c==='fungal')cap(p,x,y,w,y-top,z);
 else if(c==='sylvan')p.out(`M${a} ${n(y+1)}Q${n(x-w*.3)} ${n(top-.4)} ${x} ${top}Q${n(x+w*.3)} ${n(top-.4)} ${b} ${n(y+1)}`,z);
 else if(c==='desert'&&kind!=='fuel')p.out(`M${a} ${n(y+1)}Q${n(x-w*.3)} ${n(y+.3)} ${x} ${top}Q${n(x+w*.3)} ${n(y+.3)} ${b} ${n(y+1)}`,z);
 else if(c==='infernal')p.out(kind==='fuel'?`M${a} ${y}H${b}`:`M${a} ${y}Q${x} ${n(top-2)} ${b} ${y}`,z);
 else if(c==='dark')p.out(`M${a} ${y}Q${n(x-w*.2)} ${n(top+1)} ${x} ${top}Q${n(x+w*.2)} ${n(top+1)} ${b} ${y}`,z);
 else if(c==='maritime')p.out(`M${a} ${y}L${x} ${top}L${b} ${y}`,z);
 else p.out(`M${a} ${y}L${x} ${top}L${b} ${y}`,z);
 if(c==='tropical'||c==='marsh')p.detail(`M${n(a+.5)} ${y}L${n(a+1.8)} ${n(y+1)}L${n(a+3.1)} ${y}L${n(a+4.4)} ${n(y+1)}M${n(b-4.4)} ${n(y+1)}L${n(b-3.1)} ${y}L${n(b-1.8)} ${n(y+1)}L${n(b-.5)} ${y}`,z-1);
 else if(c==='heartland'||c==='northern'||c==='mountain'||c==='holy')p.detail(`M${n(a+1)} ${n(y+.5)}L${x} ${n(top+1.2)}L${n(b-1)} ${n(y+.5)}M${x} ${n(top+1.2)}V${n(y+.5)}`,z-1);
 if(c==='maritime')p.detail(`M${a} ${y}Q${x} ${n(y+5)} ${b} ${y}`,z-1);
}
function posts(p,c,a,b,top,base=22,z=7){if(c==='sylvan')p.out(`M${a} ${base}Q${n(a+2)} 15 ${a} ${top}M${b} ${base}Q${n(b-2)} 15 ${b} ${top}`,z);else p.line(`M${a} ${top}V${base}M${b} ${top}V${base}`,z);}
function grain(p,x,y,r,z){if(p.l)p.detail(circle(x,y,r*.47),z);}
function log(p,x,y,len,r,z=2){p.shape(`M${x} ${n(y-r)}H${n(x+len)}Q${n(x+len+r)} ${y} ${n(x+len)} ${n(y+r)}H${x}Z`,z+1);p.shape(circle(x,y,r),z);grain(p,x,y,r,z);}
function pile(p,o,x,y,w,z=1,secondary=false){const wide=o.method==='stores',ww=w*(wide?1.5:1),count=secondary?3:p.s?3:p.l?(wide?8:6):(wide?5:3),bottom=count===8?4:count>=5?3:2,r=w*(count<=3?.21:.153),left=x-ww/2+r,span=(bottom-1)*r*1.85,len=ww-span-r*2;
 const points=[];let remaining=count,row=0;while(remaining){const cols=Math.min(bottom-row,remaining);for(let i=0;i<cols;i++)points.push([left+row*r*.93+i*r*1.85,y-r-row*r*1.85]);remaining-=cols;row++;}
 const top=y-r*(1+(row-1)*1.85)-r;
 if(p.l&&o.level<=2&&!wide&&!secondary){for(const [a,b]of points)log(p,n(a),n(b),n(len),n(r),z);}
 else{
  if(p.l&&!secondary&&!wide&&!(o.level===5&&['desert','fungal'].includes(o.culture))&&!(o.level===4&&o.culture==='dark')){for(let j=0;j<row;j++){const a=left+j*r*.93,b=y-r-j*r*1.85,far=x+ww/2-r*.4;p.shape(`M${n(a)} ${n(b-r)}H${n(far)}Q${n(far+r*.7)} ${n(b)} ${n(far)} ${n(b+r)}H${n(a)}Z`,z+3);}}
  else p.shape(`M${n(left-r)} ${y}H${n(x+ww/2-r*.4)}Q${n(x+ww/2+r*.25)} ${n((y+top)/2)} ${n(x+ww/2-r*.4)} ${n(top)}H${n(left+(row-1)*r*.93)}Z`,z+3);
  for(const [a,b]of points){p.shape(circle(n(a),n(b),n(r)),z);grain(p,n(a),n(b),r,z);}
 }
 if(!p.s)p.key(`M${n(left-r*.3)} ${n(y-r)}H${n(left+r*.3)}`,z);
}
function barrel(p,x,y,w=5,h=8,z=2){p.shape(`M${n(x-w*.4)} ${y}Q${n(x-w*.65)} ${n(y+h/2)} ${n(x-w*.4)} ${n(y+h)}H${n(x+w*.4)}Q${n(x+w*.65)} ${n(y+h/2)} ${n(x+w*.4)} ${y}Z`,z);if(!p.s)p.fine(`M${n(x-w*.46)} ${n(y+h*.25)}H${n(x+w*.46)}M${n(x-w*.46)} ${n(y+h*.76)}H${n(x+w*.46)}`,z);p.detail(`M${n(x-w*.17)} ${y}V${n(y+h)}M${n(x+w*.17)} ${y}V${n(y+h)}`,z);}
function jib(p,x=20,b=22,top=5,z=5){p.out(`M${x} ${b}V${top}L${n(x-6)} ${n(top-2)}M${n(x-5.2)} ${n(top-1.7)}V${n(top+4.5)}`,z);if(!p.s)p.out(`M${n(x-5.7)} ${n(top+4.5)}Q${n(x-5)} ${n(top+6)} ${n(x-4.3)} ${n(top+4.5)}`,z);p.detail(`M${x} ${n(top+4)}L${n(x-3.8)} ${n(top-1.3)}`,z);}
function masonry(p,a,b,top,base,z=6){p.detail(`M${a} ${n(top+3)}H${b}M${a} ${n(base-4)}H${b}M${n(a+2)} ${top}V${n(top+3)}M${n(b-2)} ${n(base-4)}V${base}`,z);}
function depotFrame(p,o,l){const c=o.culture;
 if(c==='infernal'){p.out(l===3?'M4 22V8H17V22':'M3 22V10H16V22',7);if(!p.s)p.out('M15 10V3H19V22',6);masonry(p,4,15,8,22,5);return;}
 if(c==='desert'&&l>=4){p.out(l===4?'M3 22V5H8V22M8 12H21V22':p.s?'M3 22V5H7V8H14V5H18V22':'M3 22V5H6V8H9V5H12V8H15V5H18V22',7);if(!p.s)p.out('M8 12L14 9H21V22',7);return;}
 if(c==='mountain'&&l===5){p.out('M3 22V10L18 4V22M3 15H18',7);masonry(p,3,11,15,22,6);return;}
 roof(p,c,11.5,l===3?17:l===4?19:18,l===3?8:7,l===5?2.8:3.8,6,'fuel');posts(p,c,l===3?4:3.5,l===3?19:19.5,l===3?8:7);
 p.line(l===3?'M12 8V22':l===4?'M12 7V22M3.5 22H19.5':'M12.5 7V22',6);
 if(l===4&&!p.s)p.out('M19.5 7L22 9V22H19.5',7);
 if(c==='tropical'||c==='marsh')p.detail('M3.5 20H19.5M5 20V22M18 20V22',6);
 if(c==='holy')masonry(p,4,8,8,22,6);
}
function fuel(p,o){const c=o.culture,l=o.level;
 if(l===1){if(c==='maritime'){barrel(p,8,13,6,8,2);barrel(p,16.7,10,6,11,3);return;}pile(p,o,12,21,c==='northern'?12:16,1);if(c==='marsh')p.line('M3 21V12M21 21V12',5);if(c==='mountain')p.detail('M2 22L3 18L5 17M19 17L21 18L22 22',6);if(c==='dark')p.detail('M10 12V5L11 3L12 5V12M14 12V5L15 3L16 5V12',6);if(c==='fungal'){cap(p,12,10,18,6,6);p.out('M9.5 10V15M14.5 10V15',7);}return;}
 if(l===2){if(c==='fungal'){cap(p,12,8,19,5,6);posts(p,c,4,20,8);}else if(c==='sylvan'||c==='northern'){posts(p,c,3.5,20.5,7);p.line('M3.5 12H20.5',5);}else{p.out('M3 10L21 6M4 9.7V22M20 6.3V22',7);}pile(p,o,12,21,c==='northern'?10.5:14,1);if(!p.s)p.line('M4 18H20',5);return;}
 depotFrame(p,o,l);pile(p,o,l===5?8.5:8.8,21,c==='northern'?7.2:l===3?9.2:10,1);
 if(p.l){if(c==='maritime')barrel(p,l===5?15:17,13,3.3,8,2);else pile(p,{...o,method:null},l===5?15.1:17.5,21,l===5?5:4.5,2,true);}else if(!p.s)p.out('M15 16H19V21H15Z',3);
 if(l===5){jib(p,21.2,22,6,5);if(c==='fungal'&&!p.s)cap(p,3.7,17,5,4,6);}
 if(c==='dark'&&l===4&&!p.s)jib(p,20.8,22,5,5);
}

function spear(p,x,t,b,z=3){p.line(`M${x} ${n(t+2.5)}V${b}`,z+1);p.shape(`M${n(x-.85)} ${n(t+2.5)}L${x} ${t}L${n(x+.85)} ${n(t+2.5)}Z`,z);}
function trident(p,x,t,b,z=3){p.out(`M${x} ${b}V${t}M${n(x-1.7)} ${t}V${n(t+3)}Q${x} ${n(t+4)} ${n(x+1.7)} ${n(t+3)}V${t}`,z);}
function sword(p,x,t,b,z=3,curved=false){if(curved)p.shape(`M${n(x-.5)} ${n(b-3)}Q${n(x+3)} ${n(t+3)} ${n(x+4)} ${t}Q${n(x+4.5)} ${n(t+5)} ${n(x+.5)} ${n(b-3)}Z`,z);else if(p.s)p.out(`M${x} ${n(b-3)}V${t}`,z);else p.shape(`M${n(x-.7)} ${n(b-3)}V${n(t+2)}L${x} ${t}L${n(x+.7)} ${n(t+2)}V${n(b-3)}Z`,z);
 p.shape(`M${n(x-1.5)} ${n(b-3)}Q${x} ${n(b-3.6)} ${n(x+1.5)} ${n(b-3)}Q${x} ${n(b-2.4)} ${n(x-1.5)} ${n(b-3)}Z`,z);p.line(`M${x} ${n(b-3)}V${b}`,z+1);}
function axe(p,x,t,b,z=3){p.line(`M${x} ${n(t+1.7)}V${b}`,z+1);p.shape(`M${n(x-.6)} ${n(t+1)}Q${n(x+1.7)} ${n(t+1.5)} ${n(x+2.3)} ${t}Q${n(x+3.1)} ${n(t+2)} ${n(x+2.3)} ${n(t+4)}Q${n(x+1.7)} ${n(t+2.7)} ${n(x-.6)} ${n(t+3)}Z`,z);}
function hammer(p,x,t,b,z=3){p.line(`M${x} ${n(t+1)}V${b}`,z+1);p.shape(`M${n(x-1.8)} ${t}H${n(x+1.8)}V${n(t+3)}H${n(x-1.8)}Z`,z);}
function mace(p,x,t,b,z=3){p.line(`M${x} ${n(t+2)}V${b}`,z+1);p.shape(circle(x,t+1.6,1.5),z);p.detail(`M${n(x-2.5)} ${n(t+1.6)}H${n(x+2.5)}M${x} ${n(t-.8)}V${n(t+4)}`,z);}
function bow(p,x,t,b,z=3){p.out(`M${x} ${t}Q${n(x+4.7)} ${n((t+b)/2)} ${x} ${b}Z`,z);}
function arm(p,c,x,t,b,secondary=false){if(c==='sylvan'&&!secondary)bow(p,x,t,b);else if(c==='mountain'||c==='northern'){if(secondary)spear(p,x,t,b);else axe(p,x,t,b);}else if(c==='desert'||c==='maritime'){if(secondary)spear(p,x,t,b);else sword(p,x,t,b,3,true);}else if(c==='marsh'){if(secondary)spear(p,x,t,b);else trident(p,x,t,b);}else if(c==='holy'&&!secondary)mace(p,x,t,b);else if(c==='fungal'&&!secondary)mace(p,x,t,b);else if(c==='dark'&&!secondary)trident(p,x,t,b);else spear(p,x,t,b);}
function shield(p,c,x,y,w=5,h=7,z=1,target=false){const round=['mountain','northern','maritime'].includes(c),a=sub(p,x,y);
 if(round)p.shape(circle(x,y+h/2,w/2),z);else if(p.s)a.shape(`M${n(-w/2)} 0Q0 -1.7 ${n(w/2)} 0L0 ${h}Z`,z);else a.shape(`M${n(-w/2)} 0Q0 -1.7 ${n(w/2)} 0V${n(h*.5)}Q${n(w*.4)} ${n(h*.8)} 0 ${h}Q${n(-w*.4)} ${n(h*.8)} ${n(-w/2)} ${n(h*.5)}Z`,z);
 if(target){if(round)p.fine(circle(x,y+h/2,w*.21),z);else a.fine(`M${n(-w*.22)} 1.2L0 ${n(h-1.5)}L${n(w*.22)} 1.2Z`,z);}else if(!p.s)a.fine(`M0 1.2V${n(h-1.7)}`,z);
 if(!p.s&&c==='dark'){a.detail('M-1 2H-.5M.5 2H1M0 3V4',z);}else if(c==='holy')a.detail(`M-1 2.6H1M0 1.6V4.5`,z);
}
function rack(p,a,b,y=15,base=22,z=4){p.line(`M${a} ${y}H${b}M${a} ${n(y-1.5)}V${base}M${b} ${n(y-1.5)}V${base}`,z);if(!p.s)p.line(`M${a} ${n(y+3)}H${b}`,z);}
function chest(p,x,y,w=7,h=4,z=2){p.shape(`M${x} ${y}H${n(x+w)}V${n(y+h)}H${x}Z`,z);if(!p.s)p.out(`M${x} ${y}L${n(x+1.6)} ${n(y-1.5)}H${n(x+w+1)}V${n(y+h-1.5)}L${n(x+w)} ${n(y+h)}`,z+1);p.detail(`M${n(x+1.4)} ${y}V${n(y+h)}M${n(x+w-1.4)} ${y}V${n(y+h)}`,z);}
function tower(p,x,top=6,base=22,z=7){const w=2.8;p.out(`M${n(x-w/2)} ${base}V${top}H${n(x+w/2)}V${base}`,z);p.detail(`M${n(x-1.8)} ${top}V${n(top-2)}H${n(x-.5)}V${top}M${n(x+.5)} ${top}V${n(top-2)}H${n(x+1.8)}V${top}M${x} ${n(top+3)}V${n(top+5)}`,z-1);}
function hall(p,o,l,kind='arsenal'){const c=o.culture,fort=l===5,edge=fort?5.5:3.5,right=24-edge,eave=8,top=fort?3.2:4;
 roof(p,c,12,fort&&c==='fungal'?20:right-edge+2,eave,top,6,kind);posts(p,c,edge,right,eave,22,7);
 if(fort){if(['heartland','mountain','northern','holy','infernal'].includes(c)){tower(p,3,7,22);tower(p,21,7,22);}else if(c==='sylvan'){p.out('M2 22Q4 14 3 6M22 22Q20 14 21 6',7);leaf(p,3,9,-1,-3,6,true);leaf(p,21,9,1,-3,6,true);}else if(c==='desert'){p.out('M2 22V9H5M22 22V9H19',7);}else if(c==='fungal'){if(p.l){cap(p,3.7,17,4,4,6);cap(p,20.3,17,4,4,6);p.line('M3.7 17V22M20.3 17V22',7);}}else p.out('M2.2 22V13H5.5M21.8 22V13H18.5',7);}
 if(c==='tropical'||c==='marsh'||c==='maritime')p.detail(`M${edge} 20H${right}M${n(edge+1)} 20V22M${n(right-1)} 20V22`,6);
 if(c==='mountain'||c==='infernal'||c==='holy')masonry(p,edge,edge+2,eave,22,6);
}
function armsPair(p,o,top,base,shielded=false){arm(p,o.culture,8,top,base,false);arm(p,o.culture,14.6,top,base,true);if(shielded)shield(p,o.culture,18.5,base-6.4,p.s?4:5,6.2,1);if(p.l&&o.level>=4)spear(p,11.8,top+.7,base,3);}
function arsenal(p,o){const c=o.culture,l=o.level;
 if(l===1){if(['holy','dark','fungal'].includes(c)){arm(p,c,7,5,21,false);arm(p,c,16,5,21,c==='holy');rack(p,5,19,19,22,4);if(c==='fungal'&&!p.s)cap(p,5,15,7,4,6);}else{chest(p,3,17,6.2,4);spear(p,14,5,21);arm(p,c,18.2,5,21,false);rack(p,12.3,20.3,16,22,4);}return;}
 if(l===2){rack(p,3.5,17,15,22);posts(p,c,4,21,5);p.line('M4 6H21',5);armsPair(p,o,7,21,true);return;}
 if(l===3){if(['tropical','marsh','desert','fungal'].includes(c)){hall(p,o,4);armsPair(p,o,10,21,true);rack(p,5,16,16,22);}
  else{roof(p,c,15.7,11,10,5,6,'arsenal');posts(p,c,11,20.4,10);arm(p,c,5,6,21,false);spear(p,8.5,6,21);rack(p,3.2,9.5,16,22);shield(p,c,16,15,5.2,6.7,1);}return;}
 hall(p,o,l);armsPair(p,o,10,21,l===4||!p.s);rack(p,6.5,16.3,16,22,4);
}

function target(p,x,y,r,z=2){p.shape(circle(x,y,r),z);p.fine(circle(x,y,r*.48),z);if(p.l)p.detail(circle(x,y,r*.22),z);p.key(`M${n(x-.4)} ${y}H${n(x+.4)}`,z);}
function targetStand(p,x,y,r,z=5){p.out(`M${n(x-1)} ${n(y+r*.95)}L${n(x-2.6)} 22M${n(x+1)} ${n(y+r*.95)}L${n(x+2.6)} 22`,z);}
function dummy(p,x,t=8,base=22,z=3,horn=false){p.line(`M${x} ${n(t+3)}V${base}M${n(x-2.7)} ${n(t+6)}H${n(x+2.7)}`,z+1);p.shape(circle(x,t+1.5,1.5),z);if(horn)p.out(`M${n(x-1.3)} ${n(t+.7)}L${n(x-2.3)} ${n(t-1.1)}M${n(x+1.3)} ${n(t+.7)}L${n(x+2.3)} ${n(t-1.1)}`,z);if(!p.s)p.shape(`M${n(x-1.3)} ${n(t+4)}H${n(x+1.3)}V${n(t+9)}H${n(x-1.3)}Z`,z);p.detail(`M${x} ${n(base-3)}L${n(x-2)} ${base}M${x} ${n(base-3)}L${n(x+2)} ${base}`,z);}
function practiceRack(p,c,x,w=7,top=5,b=22){const primary=c==='marsh'?'marsh':c==='fungal'?'fungal':c;arm(p,primary,x-w*.3,top,b,false);if(!p.s)spear(p,x,top+1,b);spear(p,x+w*.3,top,b);rack(p,x-w/2,x+w/2,b-4,b,4);}
function livingTarget(p,x=12,y=12,r=4.5,arch=false){p.out(arch?'M3 22Q4 8 12 4Q20 8 21 22':`M3 22Q5 13 4 5L${x} 3.4L${n(x+3)} 4M${x} 3.4V${n(y-r)}`,6);target(p,x,y,r,2);leaf(p,5,7,-1.4,-2.8,5,true);if(arch)leaf(p,19,7,1.4,-2.8,5,true);}
function platform(p,o,z=7){if(['marsh','maritime','tropical'].includes(o.culture)){p.line('M3.5 20H20.5M4 20V22M20 20V22',z);p.detail('M6 20L7 22M18 20L17 22M9 20V21.5M15 20V21.5',z);}else p.line('M3 22H21',z);}
function crossed(p,x,t,b,z=3){const a=sub(p,x,t,(b-t)/13);a.out('M-4 0L4 10M4 0L-4 10M-4 7L-1 10M1 10L4 7',z);if(!p.s)a.detail('M-4 0L-2 .7M4 0L2 .7',z);}
function earlyTraining(p,o){const c=o.culture,l=o.level;
 if(c==='heartland'||c==='sylvan'){if(l===1){if(c==='sylvan')livingTarget(p,12,12,4.8,false);else{target(p,12,10,6);targetStand(p,12,10,6);}return;}if(c==='sylvan')livingTarget(p,7.2,12,4.2,false);else{target(p,7.5,12,4.3);targetStand(p,7.5,12,4.3);if(!p.s)bow(p,3,5,21);}practiceRack(p,'heartland',18,5,5,22);return;}
 if(c==='mountain'){if(l===1){dummy(p,6,7);target(p,17,12,4);targetStand(p,17,12,4);}else{practiceRack(p,'heartland',6.5,6,6);hammer(p,17.5,5,22);if(!p.s)p.out('M15 22V15H20V22',4);}return;}
 if(c==='northern'){practiceRack(p,'heartland',l===1?6:6.5,l===1?6:8,l===1?7:5);target(p,17.3,13,l===1?4:4.4);targetStand(p,17.3,13,4);return;}
 if(c==='desert'){if(l===1){sword(p,5,5,22,3,true);dummy(p,18,7);}else{roof(p,c,15,13,9,4,6,'training');posts(p,c,9,21,9);target(p,15,16,3.4);practiceRack(p,'heartland',4.5,4.5,6);}return;}
 if(c==='tropical'){practiceRack(p,'heartland',l===1?6.5:7,l===1?7:8,6);dummy(p,18,7);return;}
 if(c==='marsh'){practiceRack(p,'marsh',12,l===1?12:16,5);return;}
 if(c==='maritime'){if(l===1){sword(p,5,5,22,3,true);sword(p,15,6,22,3,true);}else{p.line('M5 22V5H19V22M5 8H19',6);chest(p,2.5,17,4.5,4);chest(p,17,17,4.5,4);}return;}
 if(c==='holy'){sword(p,5,5,22);shield(p,c,14,10,7,11,1,l===2);if(l===2&&!p.s)practiceRack(p,'heartland',20,3,5);return;}
 if(c==='dark'){practiceRack(p,'dark',l===1?12:6.5,l===1?14:7,5);if(l===2)dummy(p,18,8,22,2,true);return;}
 if(c==='infernal'){if(l===1){crossed(p,7,7,22);dummy(p,18,7);}else{practiceRack(p,'heartland',6.5,7,5);dummy(p,18,8,22,2,true);}return;}
 if(l===1){mace(p,5.5,5,22);target(p,16,13,4.5);targetStand(p,16,13,4.5);}else{practiceRack(p,'fungal',8,9,6);cap(p,19,12,6,5,6);p.line('M19 12V22',7);}
}
function trainingFocus(p,o,x=12,y=15){const c=o.culture;if(c==='holy'||c==='infernal')shield(p,c,x,y-4,6.5,9,1,true);else if(c==='dark')dummy(p,x,y-6,22,2,true);else{target(p,x,y,4.4);if(!['sylvan','maritime'].includes(c))targetStand(p,x,y,4.4);}}
function training(p,o){const c=o.culture,l=o.level;if(l<=2){earlyTraining(p,o);return;}
 if(l===3){if(c==='heartland'||c==='northern'){p.line('M3 22V7M21 22V7M3 19H21M3 21H21',6);trainingFocus(p,o);if(c==='heartland'){p.shape('M3 7L6 8L3 9Z',5);p.shape('M21 7L18 8L21 9Z',5);}else roof(p,c,12,18,9,5,6,'training');return;}
  if(c==='sylvan')livingTarget(p,12,15,4.5,true);else if(c==='mountain'){p.out('M4 22V12L7 8L12 6L17 8L20 12V22',6);trainingFocus(p,o);}
  else if(c==='marsh'||c==='maritime'){p.line('M3.5 7V22M20.5 7V22M3.5 10H20.5',6);trainingFocus(p,o);platform(p,o);}
  else if(c==='dark'){posts(p,c,4,20,8);roof(p,c,12,18,8,4,6,'training');shield(p,c,12,11,6.5,10,1,true);}
  else{hall(p,o,4,'training');trainingFocus(p,o);}if(!p.s){spear(p,3,10,22);spear(p,21,10,22);}return;}
 hall(p,o,l,'training');trainingFocus(p,o,l===4?11:12,15);if(!p.s){if(c==='tropical'||c==='marsh'||c==='dark')spear(p,19,10,22);else practiceRack(p,'heartland',18.7,3,11,22);}
 if(c==='marsh'||c==='maritime'||c==='tropical')platform(p,o);
 if(c==='northern'&&l===5)p.detail('M9 3L15 6M15 3L9 6',5);
 if(c==='infernal'&&!p.s){p.detail('M3 12V9M21 12V9',5);}
}
module.exports={families,supports:o=>families.includes(o.family),draw:(o,H)=>{const p=pen(o,H);if(o.family==='U03')fuel(p,o);else if(o.family==='D06')arsenal(p,o);else training(p,o);return p.result();}};
