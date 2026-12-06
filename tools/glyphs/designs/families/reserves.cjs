'use strict';
// CG017: split fuel, issued arms and practice apparatus.
const families=['U03','D06','D05'],n=v=>Math.round(v*100)/100;
const circle=(x,y,r)=>`M${n(x-r)} ${y}A${r} ${r} 0 1 1 ${n(x+r)} ${y}A${r} ${r} 0 1 1 ${n(x-r)} ${y}Z`;
function transform(d,x,y,k=1){const t=d.match(/[MLHVQAZ]|-?\d*\.?\d+/g)||[];let i=0,r='';while(i<t.length){const c=t[i++];r+=c;if(c==='M'||c==='L')r+=n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k);else if(c==='H')r+=n(x+(+t[i++])*k);else if(c==='V')r+=n(y+(+t[i++])*k);else if(c==='Q')r+=n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k)+' '+n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k);else if(c==='A')r+=n(+t[i++]*k)+' '+n(+t[i++]*k)+' '+t[i++]+' '+t[i++]+' '+t[i++]+' '+n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k);}return r;}
const cost=d=>(d.match(/[LHVQAZ]/g)||[]).length;
function rough(d,o,H){if(o.adv!=='primitive'||d.includes('A'))return d;const p=H.pen((x,y)=>{let h=2166136261;for(const c of [o.family,o.culture,o.level,x,y].join('|')){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return [((h&65535)/65535-.5)*.06,((h>>>16)/65535-.5)*.06];}),t=d.match(/[MLHVQZ]|-?\d*\.?\d+/g)||[];let i=0;while(i<t.length){const c=t[i++];if(c==='M'||c==='L')p[c](+t[i++],+t[i++]);else if(c==='H'||c==='V')p[c](+t[i++]);else if(c==='Q')p.Q(+t[i++],+t[i++],+t[i++],+t[i++]);else if(c==='Z')p.Z();}return p.d;}
function pen(o,H){const els=[],queue=[],s=o.tier==='s',l=o.tier==='l',limit={s:24,m:36,l:56}[o.tier],add=(d,w,z,opt={})=>{if(d)els.push({d,w:H.W[w],depth:z,accent:false,fill:null,stroke:true,...opt});};const p={els,s,l,o,out:(d,z=0)=>add(rough(d,o,H),'ink',z),line:(d,z=0)=>add(d,'ink',z),fine:(d,z=0)=>add(d,'fine',z),key:(d,z=0)=>add(d,'fine',z,{accent:true}),mask:(d,z=0)=>add(d,'ink',z,{hide:true,stroke:false}),solid:(d,z=0)=>add(d,'ink',z,{fill:'ink',stroke:false}),detail:(d,z=0)=>{if(l&&o.adv!=='primitive')queue.push({d,w:H.W.hair,depth:z,accent:false,fill:null,stroke:true});},result:()=>{let used=els.filter(e=>!e.hide).reduce((a,e)=>a+cost(e.d),0);for(const e of queue)if(used+cost(e.d)<=limit){els.push(e);used+=cost(e.d);}return {els,tier:o.tier,accent:H.DRESS[o.culture].accent};}};p.shape=(d,z=0)=>{p.out(d,z);const closed=(d.match(/M[^M]*Z/g)||[]).join('');if(closed)p.mask(closed,z+.5);};return p;}
function leaf(p,x,y,dx,dy,z=2,detail=false){const d=`M${x} ${y}Q${n(x+dx*.1)} ${n(y+dy)} ${n(x+dx)} ${n(y+dy)}Q${n(x+dx)} ${n(y+dy*.1)} ${x} ${y}Z`;if(detail)p.detail(d,z);else p.fine(d,z);}
function flame(p,x,y,k=1,z=1){const d=transform(p.s?'M-1.8 0Q-2.4 -2 .7 -4.5Q3 -1.4 1.7 0Z':'M-1.8 0Q-2.4 -2 -1 -3.2L-.3 -1.9L.7 -4.5Q3 -1.4 1.7 0Z',x,y,k);p.shape(d,z);}
function sub(p,x,y,k=1,dz=0){const a={...p};for(const f of ['out','line','fine','key','mask','shape','solid','detail'])a[f]=(d,z=0)=>p[f](transform(d,x,y,k),z+dz);return a;}
function cap(p,left,right,y,top,z=6){const x=n((left+right)/2);p.shape(`M${left} ${y}Q${n(left+1)} ${top} ${x} ${top}Q${n(right-1)} ${top} ${right} ${y}Z`,z);}
function roof(p,c,left=3,right=21,y=8,top=3,z=6){const x=n((left+right)/2);
 if(c==='fungal')cap(p,left,right,y,top,z);
 else if(c==='sylvan')p.out(`M${left} ${n(y+1)}Q${n(left+2)} ${n(top+1)} ${x} ${top}Q${n(right-2)} ${n(top+1)} ${right} ${n(y+1)}`,z);
 else if(c==='mountain'||c==='dark')p.out(c==='mountain'?`M${left} ${y}L${n(left+3)} ${top}H${n(right-3)}L${right} ${y}`:`M${left} ${y}Q${x} ${n(top-3)} ${right} ${y}`,z);
 else if(c==='desert'||c==='infernal')p.out(`M${left} ${y}H${right}`,z);
 else if(c==='northern')p.shape(`M${left} ${y}L${n(left+3)} ${top}H${n(right-3)}L${right} ${y}Z`,z);
 else p.out(`M${left} ${y}L${x} ${top}L${right} ${y}`,z);
 if(c==='tropical'||c==='marsh')p.detail(`M${n(left+.3)} ${y}L${n(left+1.6)} ${n(y+1)}L${n(left+2.9)} ${y}L${n(left+4.2)} ${n(y+1)}M${n(right-4.2)} ${n(y+1)}L${n(right-2.9)} ${y}L${n(right-1.6)} ${n(y+1)}L${n(right-.3)} ${y}`,z-1);
 else if(c==='heartland'||c==='holy')p.detail(`M${n(left+1)} ${n(y+.6)}L${x} ${n(top+1.4)}L${n(right-1)} ${n(y+.6)}`,z-1);
}
function posts(p,c,left,right,top,base=22,z=7){if(c==='sylvan')p.out(`M${left} ${base}Q${n(left+2)} 16 ${left} ${top}M${right} ${base}Q${n(right-2)} 16 ${right} ${top}`,z);else p.line(`M${left} ${top}V${base}M${right} ${top}V${base}`,z);}
function split(p,x,y,z=2,compact=false){const a=sub(p,x,y);if(compact)a.out('M2.4 -3L7.8 -4.7L9.6 -1.7',z+1);else a.shape('M2.4 -3L7.8 -4.7Q10.2 -4.7 9.6 -1.7L4.2 0Z',z+1);a.shape('M0 0Q-.6 -3 2.4 -3L4.2 0Z',z);a.detail('M1 -1L2.4 -2.1M2.4 -2.1L2.9 -.7',z-1);}
function fuelPile(p,o,x=12,y=21,w=16,z=1){const c=o.culture,wide=o.method==='stores'?1.5:1,a=sub(p,x-w*wide/2,y,w*wide/15.6,z);
 if(c==='sylvan'){a.out('M0 0L13 -3M6 -1.38L4 -8M0 0L15 -8M8 -4.27L9 -12',3);a.shape('M5 -2L6 -5L8 -6L7 -3Z',2);a.detail('M1 -1L0 -4M12 -6L14 -8',2);return;}
 if(c==='desert'){a.out('M0 0L15 -2M0 0L13 -6M0 0L9 -9',3);a.shape('M5 -1L5.7 -4L8 -5L7.3 -2Z',2);a.detail('M1 0Q0 -3 3 -2M11 -1Q13 -4 15 -1',1);return;}
 if(c==='marsh'){a.shape('M0 0V-3H6V0Z',2);a.shape('M7 0V-3H13V0Z',2);a.shape('M3 -3V-6H10V-3Z',3);a.detail('M.8 -1.4H5M7.8 -1.4H12M4 -4.3H9',1);return;}
 const compact=p.s&&o.level>1;if(compact){a.shape('M0 0L3 -5H13L15.6 0Z',4);a.shape('M0 0Q-.6 -3 2.4 -3L4.2 0Z',2);a.shape('M6 0Q5.4 -3 8.4 -3L10.2 0Z',2);}else{split(a,0,0,2,false);split(a,6,0,2,false);if(p.l||o.level<=2)split(a,3,-4.5,4,false);}
 if(!p.s)a.key('M.9 -.7L2.5 -1.9',1);
}
function coal(p,x,y,k=1,z=3){const a=sub(p,x,y,k);a.shape('M-2 0L-1.3 -2.5L.4 -3.5L2 -2L2.8 0Z',z);a.detail('M-1.3 -2.5L.4 -1L2 -2',z-1);}
function handcart(p,x,y,k=1){const a=sub(p,x,y,k);a.out('M0 -3H8V0H0L-3 -2',4);a.shape(circle(1,1.7,1.7),2);a.shape(circle(7,1.7,1.7),2);a.detail('M0 -1.5H8',2);}
function fuel(p,o){const c=o.culture,l=o.level;
 if(l===1){fuelPile(p,o,12,21,c==='northern'?12:16,1);return;}
 if(l===2){if(c==='mountain'||c==='dark'){p.out(c==='mountain'?'M3 22V10L6 6H18L21 10V22':'M3 22V10Q12 2 21 10V22',7);}else if(c==='fungal'){cap(p,3,21,10,4,6);p.line('M4.2 10V22M20 10V22',7);}else p.out('M3 11L21 6M4.2 10.7V22M20 6.3V22',7);fuelPile(p,o,12,21,c==='northern'?11:14,1);return;}
 if(l===3){roof(p,c,3,21,8,3.4,6);posts(p,c,4,20,8);p.line('M4 22H20M16 9V21',6);fuelPile(p,o,9.4,21,c==='northern'?8:10.5,1);coal(p,18.1,20.8,.85,2);if(c==='tropical'||c==='marsh')p.detail('M3 19.5H21M6 19.5V22M18 19.5V22',6);return;}
 if(l===4){p.out('M3 22V11H21V22',7);p.line('M3 15H21M15.8 11V21',6);roof(p,c,3,15.8,10,5,6);fuelPile(p,o,9.4,21,c==='northern'?8:10.5,1);coal(p,18.4,20.8,1,2);if(!p.s)p.out('M17 16H21M18 12V16M20 12V16',5);return;}
 roof(p,c,2.8,21.2,7,2.7,6);posts(p,c,3.6,20.4,7);p.line(p.s?'M15 7V22':'M15 7V22M3.6 22H15',6);fuelPile(p,o,9.2,21,c==='northern'?7.5:9.5,1);
 if(p.s){p.out('M16 17H21V19H16',3);p.shape(circle(19.4,20.7,1.3),2);p.line('M16 17L14.8 16.2',4);}
 else{handcart(p,17,19,.6);if(p.l)coal(p,19,16.3,.75,2);}
 if(c==='tropical'||c==='marsh')p.detail('M3.6 19.5H15M5 19.5V22M13 19.5V22',5);
 if(c==='mountain'||c==='holy'||c==='dark'||c==='infernal')p.detail('M4 12H6M12 10H15M15 13H18M4 17H6',5);
 if(c==='sylvan'){leaf(p,3.8,10,-1,-2.6,5,true);leaf(p,20.2,10,1,-2.6,5,true);}
}

function spear(p,x,top,base,z=3){p.line(`M${x} ${n(top+3)}V${base}`,z);p.shape(`M${n(x-1.2)} ${n(top+3)}L${x} ${top}L${n(x+1.2)} ${n(top+3)}Z`,z);}
function bow(p,x,top,b,z=3){p.out(`M${x} ${top}Q${n(x+5)} ${n((top+b)/2)} ${x} ${b}Z`,z);if(!p.s)p.fine(`M${x} ${top}L${n(x+1.2)} ${n((top+b)/2)}L${x} ${b}`,z);}
function sword(p,x,top,b,z=3,curved=false){if(curved)p.shape(`M${n(x-.6)} ${n(b-3)}Q${n(x+2)} ${n(top+3)} ${n(x+3)} ${top}Q${n(x+4)} ${n(top+5)} ${n(x+.6)} ${n(b-3)}Z`,z);else p.shape(`M${n(x-.7)} ${n(b-3)}V${n(top+2)}L${x} ${top}L${n(x+.7)} ${n(top+2)}V${n(b-3)}Z`,z);p.shape(`M${n(x-1.8)} ${n(b-3)}Q${x} ${n(b-3.8)} ${n(x+2.2)} ${n(b-3)}Q${x} ${n(b-2.2)} ${n(x-1.8)} ${n(b-3)}Z`,z);p.line(`M${x} ${n(b-3)}V${b}`,z+1);}
function axe(p,x,top,b,z=3){if(p.s)p.line(`M${x} ${n(top+2)}V${b}`,z+1);else p.shape(`M${n(x-.5)} ${n(top+2)}H${n(x+.5)}V${b}H${n(x-.5)}Z`,z+1);p.shape(`M${n(x-.8)} ${n(top+1.5)}L${n(x+2.6)} ${top}L${n(x+3.4)} ${n(top+3.9)}L${n(x-.8)} ${n(top+3.2)}Z`,z);}
function shield(p,c,x,y,w=6,h=7,z=1){const a=sub(p,x,y);if(c==='northern'||c==='maritime'||c==='tropical'||c==='marsh')p.shape(circle(x,y+h/2,w/2),z);else if(c==='mountain'||c==='infernal')a.shape(`M${n(-w/2)} 0H${n(w/2)}V${n(h*.7)}L0 ${h}L${n(-w/2)} ${n(h*.7)}Z`,z);else a.shape(`M${n(-w/2)} 0Q0 -1.7 ${n(w/2)} 0V${n(h*.5)}Q${n(w*.4)} ${n(h*.8)} 0 ${h}Q${n(-w*.4)} ${n(h*.8)} ${n(-w/2)} ${n(h*.5)}Z`,z);if(!p.s)a.fine(`M0 1.2V${n(h-1.5)}`,z);a.detail(`M${n(-w*.25)} 1.4H${n(w*.25)}`,z);}
function chest(p,o,y=16,z=1){const c=o.culture;if(c==='sylvan')p.shape(`M4 ${y}Q12 ${n(y-2)} 20 ${y}V22H4Z`,z);else p.shape(`M4 ${y}H20V22H4Z`,z);p.line(`M4 ${n(y+1.7)}H20`,z);p.detail(`M7 ${y}V22M17 ${y}V22M11 ${n(y+.5)}H13V${n(y+2.5)}H11Z`,z);}
function arms(p,o,l){const c=o.culture,top=l===1?5:l>=4?9:4;
 if(c==='mountain'||c==='northern'){axe(p,7.5,top,18,3);spear(p,15.7,top-.5,19,3);}
 else if(c==='sylvan'){bow(p,6,top,19,3);spear(p,16,top-.5,19,3);}
 else if(c==='desert'||c==='maritime'){sword(p,7,top,19,3,true);spear(p,15.7,top-.5,19,3);}
 else{spear(p,7.5,top,19,3);spear(p,16.5,top,19,3);}
 if(l===1&&!p.s&&c!=='sylvan')bow(p,11.1,7,17,4);
 if(l>=3)shield(p,c,12.1,l>=4?15:14,p.s?5.4:6,6.6,1);
}
function arsenal(p,o){const c=o.culture,l=o.level;
 if(l===1){arms(p,o,1);chest(p,o,16,1);return;}
 if(l===2){p.out('M4 22V9H20V22',6);p.line('M4 15H20M3 22H7M17 22H21',4);arms(p,o,2);p.detail('M5.5 9V12M18.5 9V12',3);return;}
 if(l===3){p.out('M3.5 22V7H20.5V22',6);p.line('M3.5 12H20.5M3.5 19H20.5M3.5 22H20.5',4);arms(p,o,3);if(!p.s)p.out('M3.5 7L5.5 9M20.5 7L18.5 9',5);return;}
 if(c==='mountain'){p.out(l===4?'M2.6 22L4 12V7L7 4H17L20 7V12L21.4 22':'M2.2 22V8L6 3.2H18L21.8 8V22',8);}
 else{roof(p,c,2.5,21.5,8,l===5?2.7:4.2,6);posts(p,c,3.8,20.2,8,22,7);}
 if(l===5)p.out(p.s?'M2.4 22V14M21.6 22V14':'M2.4 22V14H6.5M21.6 22V14H17.5',7);
 p.line('M5 12H19M5 20H19',4);arms(p,o,l);
 if(c==='tropical'||c==='marsh')p.detail('M3.8 19H20.2M5.2 19V22M18.8 19V22',5);
 if(c==='desert'||c==='dark')p.detail('M4.8 10V21M19.2 10V21',5);
 p.detail('M4.5 9.5L6.5 11.5M19.5 9.5L17.5 11.5M5 21.5H19',5);
}

function target(p,x,y,r,z=2){p.shape(circle(x,y,r),z);p.fine(circle(x,y,r*.48),z);if(!p.s)p.solid(circle(x,y,.45),z);p.key(`M${n(x-.4)} ${y}H${n(x+.4)}`,z);}
function stand(p,x,y,r,z=5){p.out(`M${n(x-1.1)} ${n(y+r*.95)}L${n(x-3)} 22M${n(x+1.1)} ${n(y+r*.95)}L${n(x+3)} 22`,z);}
function arrow(p,x,y,z=1){p.out(`M${x} ${y}L${n(x+5)} ${n(y-3)}`,z);if(!p.s)p.shape(`M${n(x+.3)} ${n(y-.2)}L${n(x+2.8)} ${n(y-2.8)}L${n(x+3)} ${n(y-.7)}Z`,z);}
function pell(p,x,base=22,z=3){p.line(`M${x} ${n(base-10)}V${base}M${n(x-2.5)} ${n(base-6)}H${n(x+2.5)}`,z);if(!p.s)p.shape(circle(x,base-11.5,1.4),z);p.detail(`M${n(x-1.1)} ${n(base-7)}H${n(x+1.1)}V${n(base-3.5)}H${n(x-1.1)}Z`,z);}
function platform(p,c,z=7){if(c==='marsh'||c==='maritime'||c==='tropical'){p.line('M3.7 19.5H20.3M4 19.5V22M20 19.5V22',z);p.detail('M6 19.5L7 22M18 19.5L17 22M8 19.5V21M12 19.5V21M16 19.5V21',z);}else p.line('M2.5 22H21.5',z);}
function hanging(p,c,x,y,r){if(c==='sylvan'){p.out(`M3 22Q5 14 4 5L${x} 3.2L${n(x+4)} 3M${x} 3.2V${n(y-r)}`,6);leaf(p,6,4,-1,-2,5,true);}else if(c==='maritime'){p.out(`M3 22V4H${n(x+4)}M${x} 4V${n(y-r)}`,6);}else stand(p,x,y,r,5);}
function training(p,o){const c=o.culture,l=o.level;
 if(l===1){target(p,12,10,6,2);hanging(p,c,12,10,6);if(c==='mountain'||c==='infernal')p.detail('M6 22L8 19H16L18 22',6);return;}
 if(l===2){target(p,8,10.7,4.8,2);hanging(p,c,8,10.7,4.8);arrow(p,7.5,10.9,1);pell(p,18,22,3);if(c==='marsh'||c==='maritime')platform(p,c);return;}
 if(l===3){target(p,8,10,4.6,2);hanging(p,c,8,10,4.6);pell(p,18,22,3);platform(p,c);p.out('M2.5 17V22M21.5 17V22',7);if(!p.s)arrow(p,7.6,10.3,1);return;}
 roof(p,c,2.5,21.5,7.5,l===5?2.6:4,6);posts(p,c,3.7,20.3,7.5,22,7);target(p,l===4?10:12,13,4.5,2);stand(p,l===4?10:12,13,4.5,4);
 if(l===4)pell(p,18,22,3);else{p.out('M2.2 22V13H9M21.8 22V13H15',7);p.line('M5 9.3H19',5);if(!p.s)pell(p,19,22,3);}
 if(c==='marsh'||c==='maritime'||c==='tropical')platform(p,c);
 if(c==='sylvan'){leaf(p,3.8,10,-1.6,-3,5,true);leaf(p,20.2,10,1.6,-3,5,true);}
 if(c==='mountain'||c==='infernal')p.detail('M3.7 10.5H6M18 10.5H20.3M3.7 18H5.5M18.5 18H20.3',5);
 if(c==='dark')p.detail('M20.3 8H22V12H20.3M21.1 9.5V11',4);
 p.detail('M5 22H19',5);
}
module.exports={families,supports:o=>families.includes(o.family),draw:(o,H)=>{const p=pen(o,H);if(o.family==='U03')fuel(p,o);else if(o.family==='D06')arsenal(p,o);else training(p,o);return p.result();}};
