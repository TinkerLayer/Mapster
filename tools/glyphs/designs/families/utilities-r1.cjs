'use strict';
// CG016 R1: supplied waterworks, sanitation and pump-wagon matrices.
const families=['U01','U02','U04'],n=v=>Math.round(v*100)/100;
const circle=(x,y,r)=>`M${n(x-r)} ${y}A${r} ${r} 0 1 1 ${n(x+r)} ${y}A${r} ${r} 0 1 1 ${n(x-r)} ${y}Z`;
function transform(d,x,y,k=1){const t=d.match(/[MLHVQAZ]|-?\d*\.?\d+/g)||[];let i=0,r='';while(i<t.length){const c=t[i++];r+=c;if(c==='M'||c==='L')r+=n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k);else if(c==='H')r+=n(x+(+t[i++])*k);else if(c==='V')r+=n(y+(+t[i++])*k);else if(c==='Q')r+=n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k)+' '+n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k);else if(c==='A')r+=n(+t[i++]*k)+' '+n(+t[i++]*k)+' '+t[i++]+' '+t[i++]+' '+t[i++]+' '+n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k);}return r;}
const cost=d=>(d.match(/[LHVQAZ]/g)||[]).length;
function rough(d,o,H){if(o.adv!=='primitive'||d.includes('A'))return d;const p=H.pen((x,y)=>{let h=2166136261;for(const c of [o.family,o.culture,o.level,x,y].join('|')){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return [((h&65535)/65535-.5)*.06,((h>>>16)/65535-.5)*.06];}),t=d.match(/[MLHVQZ]|-?\d*\.?\d+/g)||[];let i=0;while(i<t.length){const c=t[i++];if(c==='M'||c==='L')p[c](+t[i++],+t[i++]);else if(c==='H'||c==='V')p[c](+t[i++]);else if(c==='Q')p.Q(+t[i++],+t[i++],+t[i++],+t[i++]);else if(c==='Z')p.Z();}return p.d;}
function pen(o,H){const els=[],queue=[],s=o.tier==='s',l=o.tier==='l',limit={s:24,m:36,l:56}[o.tier],add=(d,w,z,opt={})=>{if(d)els.push({d,w:H.W[w],depth:z,accent:false,fill:null,stroke:true,...opt});};const p={els,s,l,o,out:(d,z=0)=>add(rough(d,o,H),'ink',z),line:(d,z=0)=>add(d,'ink',z),fine:(d,z=0)=>add(d,'fine',z),key:(d,z=0)=>add(d,'fine',z,{accent:true}),mask:(d,z=0)=>add(d,'ink',z,{hide:true,stroke:false}),solid:(d,z=0)=>add(d,'ink',z,{fill:'ink',stroke:false}),detail:(d,z=0)=>{if(l&&o.adv!=='primitive')queue.push({d,w:H.W.hair,depth:z,accent:false,fill:null,stroke:true});},result:()=>{let used=els.filter(e=>!e.hide).reduce((a,e)=>a+cost(e.d),0);for(const e of queue)if(used+cost(e.d)<=limit){els.push(e);used+=cost(e.d);}return {els,tier:o.tier,accent:H.DRESS[o.culture].accent};}};p.shape=(d,z=0)=>{p.out(d,z);const closed=(d.match(/M[^M]*Z/g)||[]).join('');if(closed)p.mask(closed,z+.5);};return p;}
function leaf(p,x,y,dx,dy,z=2,detail=false){const d=`M${x} ${y}Q${n(x+dx*.1)} ${n(y+dy)} ${n(x+dx)} ${n(y+dy)}Q${n(x+dx)} ${n(y+dy*.1)} ${x} ${y}Z`;if(detail)p.detail(d,z);else p.fine(d,z);}
function flame(p,x,y,k=1,z=1){const d=transform(p.s?'M-1.8 0Q-2.4 -2 .7 -4.5Q3 -1.4 1.7 0Z':'M-1.8 0Q-2.4 -2 -1 -3.2L-.3 -1.9L.7 -4.5Q3 -1.4 1.7 0Z',x,y,k);p.shape(d,z);}
function sub(p,x,y,k=1,dz=0){const a={...p};for(const f of ['out','line','fine','key','mask','shape','solid','detail'])a[f]=(d,z=0)=>p[f](transform(d,x,y,k),z+dz);return a;}
function oval(p,x,y,w,h,z=2){p.shape(`M${n(x-w/2)} ${y}Q${x} ${n(y-h)} ${n(x+w/2)} ${y}Q${x} ${n(y+h)} ${n(x-w/2)} ${y}Z`,z);}
function cap(p,x,y,w,h,z=6){p.shape(`M${n(x-w/2)} ${y}Q${n(x-w*.35)} ${n(y-h)} ${x} ${n(y-h)}Q${n(x+w*.35)} ${n(y-h)} ${n(x+w/2)} ${y}Z`,z);}
function bowl(p,x,y,w,h,z=2){const a=n(x-w/2),b=n(x+w/2);p.shape(`M${a} ${y}Q${x} ${n(y+2.6)} ${b} ${y}L${n(b-.7)} ${n(y+h)}Q${x} ${n(y+h+1.1)} ${n(a+.7)} ${n(y+h)}Z`,z);p.fine(`M${a} ${y}Q${x} ${n(y-2.6)} ${b} ${y}`,z);p.key(`M${n(x-w*.23)} ${n(y-.2)}H${n(x+w*.23)}`,z-1);}
function ring(p,x,y,w,h,z=1,wood=false){bowl(p,x,y,w,h,z);p.detail(`M${n(x-w/2+.8)} ${n(y+h*.55)}Q${x} ${n(y+h*.55+1.5)} ${n(x+w/2-.8)} ${n(y+h*.55)}`,z);if(wood)p.detail(`M${n(x-w*.23)} ${n(y+1)}V${n(y+h)}M${n(x+w*.23)} ${n(y+1)}V${n(y+h)}`,z);else p.detail(`M${n(x-w*.15)} ${n(y+.8)}V${n(y+h*.55)}M${n(x+w*.25)} ${n(y+h*.55+.6)}V${n(y+h)}`,z);}
function bucket(p,x,y,w=5,h=4,z=2,bail=true){p.shape(`M${x} ${y}H${n(x+w)}L${n(x+w*.82)} ${n(y+h)}H${n(x+w*.18)}Z`,z);if(bail)p.out(`M${x} ${y}Q${n(x+w/2)} ${n(y-h*1.05)} ${n(x+w)} ${y}`,z+1);if(!p.s)p.fine(`M${n(x+w*.12)} ${n(y+h*.35)}H${n(x+w*.88)}`,z);p.detail(`M${n(x+w*.17)} ${n(y+h*.8)}H${n(x+w*.83)}`,z);}
function jar(p,x,y,w=5,h=6,z=2){p.shape(`M${n(x-w*.22)} ${y}H${n(x+w*.22)}V${n(y+h*.15)}Q${n(x+w*.65)} ${n(y+h*.3)} ${n(x+w*.43)} ${n(y+h*.73)}L${n(x+w*.28)} ${n(y+h)}H${n(x-w*.28)}L${n(x-w*.43)} ${n(y+h*.73)}Q${n(x-w*.65)} ${n(y+h*.3)} ${n(x-w*.22)} ${n(y+h*.15)}Z`,z);p.detail(`M${n(x-w*.22)} ${n(y+.8)}H${n(x+w*.22)}`,z);}
function barrel(p,x,y,w,h,z=3){p.shape(`M${n(x-w*.42)} ${y}Q${n(x-w*.65)} ${n(y+h/2)} ${n(x-w*.42)} ${n(y+h)}H${n(x+w*.42)}Q${n(x+w*.65)} ${n(y+h/2)} ${n(x+w*.42)} ${y}Z`,z);if(!p.s)p.fine(`M${n(x-w*.48)} ${n(y+h*.25)}H${n(x+w*.48)}M${n(x-w*.48)} ${n(y+h*.77)}H${n(x+w*.48)}`,z);p.detail(`M${n(x-w*.18)} ${y}V${n(y+h)}M${n(x+w*.18)} ${y}V${n(y+h)}`,z);}
function reed(p,x,b,h=7,z=6,extra=false){const d=`M${x} ${b}V${n(b-h)}M${x} ${b}Q${n(x-2)} ${n(b-h*.5)} ${n(x-2)} ${n(b-h*.8)}M${x} ${b}Q${n(x+2)} ${n(b-h*.6)} ${n(x+2)} ${n(b-h)}`;(extra?p.detail:p.fine)(d,z);}
function tree(p,x,b,h=17,z=7,canopy=false){const trunkH=canopy?h-4:h;p.out(`M${n(x-1)} ${b}Q${n(x+1)} ${n(b-h*.28)} ${n(x-.4)} ${n(b-trunkH)}M${n(x+1.5)} ${b}Q${n(x+2)} ${n(b-h*.35)} ${n(x+1)} ${n(b-trunkH)}`+(!canopy?`M${x} ${n(b-h*.6)}L${n(x-3)} ${n(b-h*.8)}M${n(x+1.64)} ${n(b-h*.5)}L${n(x+4)} ${n(b-h*.7)}`:''),z);if(canopy){p.shape(`M${n(x-2.7)} ${n(b-h+4)}Q${n(x-3.4)} ${n(b-h)} ${n(x-1.7)} ${n(b-h+.4)}Q${x} ${n(b-h-2)} ${n(x+1.2)} ${n(b-h+.3)}Q${n(x+4)} ${n(b-h-.7)} ${n(x+3.5)} ${n(b-h+4)}Z`,z+1);}else{leaf(p,x-3,b-h*.8,-1.7,-2.5,z,true);leaf(p,x+4,b-h*.7,1.8,-2.6,z,true);}}
function sun(p,x,y,r=1.7,z=4){p.shape(circle(x,y,r),z);if(!p.s)p.fine(`M${x} ${n(y-r-1)}V${n(y-r-2)}M${n(x-r-1)} ${y}H${n(x-r-2)}M${n(x+r+1)} ${y}H${n(x+r+2)}`,z);}
function skull(p,x,y,k=.7,z=3){const a=sub(p,x,y,k);a.shape('M-2 0Q-3 -4 0 -4Q3 -4 2 0L1 1.5H-1Z',z);if(!p.s)a.fine('M-1.1 -1.6H-.5M.5 -1.6H1.1',z-1);}
function arch(p,x,b,t,w,z=4,point=false){p.out(`M${n(x-w/2)} ${b}V${t}${point?`L${x} ${n(t-w*.38)}L${n(x+w/2)} ${t}`:`Q${x} ${n(t-w*.85)} ${n(x+w/2)} ${t}`}V${b}`,z);}
function roof(p,c,left,right,y,top,z=7){const x=n((left+right)/2),w=right-left;
 if(c==='fungal')cap(p,x,y,w,y-top,z);
 else if(c==='desert'||c==='maritime')p.out(`M${left} ${n(y+1)}Q${x} ${n(top+1)} ${right} ${n(y+1)}`,z);
 else if(c==='sylvan')p.out(`M${left} ${n(y+1)}Q${n(x-w*.25)} ${n(top-1)} ${x} ${top}Q${n(x+w*.25)} ${n(top-1)} ${right} ${n(y+1)}`,z);
 else if(c==='dark')p.out(`M${left} ${n(y+1)}Q${n(x-w*.22)} ${n(top+2)} ${x} ${top}Q${n(x+w*.22)} ${n(top+2)} ${right} ${n(y+1)}`,z);
 else if(c==='northern')p.shape(`M${left} ${y}L${n(left+w*.22)} ${top}H${n(right-w*.22)}L${right} ${y}Z`,z);
 else p.out(`M${left} ${y}L${x} ${top}L${right} ${y}`,z);
 if(c==='tropical'||c==='marsh')p.detail(`M${n(left+.4)} ${y}L${n(left+1.6)} ${n(y+1)}L${n(left+2.8)} ${y}L${n(left+4)} ${n(y+1)}M${n(right-4)} ${n(y+1)}L${n(right-2.8)} ${y}L${n(right-1.6)} ${n(y+1)}L${n(right-.4)} ${y}`,z-1);
 else if(c==='heartland'||c==='mountain')p.detail(`M${n(left+1)} ${n(y+.5)}L${x} ${n(top+1.3)}L${n(right-1)} ${n(y+.5)}M${x} ${n(top+1.3)}V${n(y+.5)}`,z-1);
}
function wheel(p,x,y,r,z=1){p.shape(circle(x,y,r),z);if(!p.s){p.fine(`M${n(x-r)} ${y}H${n(x+r)}M${x} ${n(y-r)}V${n(y+r)}M${n(x-r*.7)} ${n(y-r*.7)}L${n(x+r*.7)} ${n(y+r*.7)}M${n(x-r*.7)} ${n(y+r*.7)}L${n(x+r*.7)} ${n(y-r*.7)}`,z);p.detail(circle(x,y,r*.75),z);}}
function rocks(p){p.out(p.s?'M2 22L4 13L7 16M17 16L20 13L22 22':'M2 22L3 16L5 13L7 15M17 16L19 12L21 15L22 22',7);p.detail('M3 21L4 18L6 19M18 19L20 17',6);}
function wellBody(p,o,y=18){ring(p,12,y,12,3.7,1,['northern','marsh','maritime'].includes(o.culture));}
function wellFrame(p,o,{covered=true,gear=false}={}){const c=o.culture;
 if(c==='sylvan')p.out('M5 21Q6 15 5 6M19 21Q18 15 19 6',6);else p.line('M5 7V21M19 7V21',6);
 p.line('M5 8H19M12 8V11.8',5);bucket(p,10,13.1,4,3.6,2);wellBody(p,o);
 if(covered)roof(p,c,3.2,20.8,7,3.1,5);else p.out('M19 8H21V10.8',4);
 if(gear){if(!p.s){wheel(p,21,10.4,1.6,3);p.line('M19 8L21 10.4',4);}else p.out('M19 16H22V20',4);}
 if(c==='sylvan'){leaf(p,5,11,-2,-3,4,true);leaf(p,19,11,2,-3,4,true);}
 if(c==='mountain')rocks(p);
 if(c==='marsh')reed(p,3,22,9,8,true);
 if(c==='dark')p.detail('M6 10L7 12L6 14M18 10L17 12L18 14',4);
 if(c==='infernal')p.detail('M7 11Q5.5 9 7 7M17 11Q18.5 9 17 7',3);
}
function spring(p,o){const c=o.culture;
 if(c==='heartland'){wellFrame(p,o,{covered:false});return;}
 if(c==='northern'||c==='desert'){p.out('M3 21L11 4H13L21 21M12 4V12.3',6);bucket(p,9,14,6,5,2);if(c==='desert'&&!p.s)jar(p,3,12,3,7,4);return;}
 if(c==='sylvan'||c==='tropical'){tree(p,6,22,18,6);bowl(p,15,18,12,3.5,1);if(!p.s)p.out('M6 11Q12 9 14 14',5);return;}
 if(c==='marsh'){p.out('M6 22V6L14 4V7M14 7V15',6);bowl(p,14,19,12,2.4,1);reed(p,3,22,12,7,true);reed(p,21,22,10,7,true);return;}
 if(c==='maritime'){barrel(p,9,12,9,9,2);p.out('M9 12V8H15Q18 8 18 12V18H21',4);p.key('M21 18V21',3);return;}
 if(c==='holy'){bowl(p,10,19,12,3,1);sun(p,10,10,2.2,3);p.out('M18 22V6L20 3L22 6V22',6);return;}
 if(c==='dark'){bowl(p,12,19,13,3,1);p.out('M4 21V8M20 21V8',6);if(!p.s){skull(p,4,8);skull(p,20,8);}else p.line('M3 7H5M19 7H21',5);return;}
 if(c==='fungal'){cap(p,12,9,20,6,6);p.out('M10 9V17M14 9V17',5);bowl(p,12,19,12,3,1);p.detail('M5 8L8 5M16 5L19 8',5);return;}
 rocks(p);bowl(p,12,18,14,3.7,1);p.out(c==='mountain'?'M9 16V10Q12 4 15 10V16':'M9 16Q7 11 11 8Q13 6 12 4',4);if(c==='infernal')p.detail('M15 15Q17 11 15 8',4);
}
function waterMid(p,o){const c=o.culture,l=o.level;
 if(c==='desert'&&l===3){cap(p,12,8,13,5,6);p.line('M5.5 8H18.5M5.5 8V22M18.5 8V22',7);arch(p,12,22,13,7,4,true);bowl(p,12,20,6,2,1);return;}
 if(c==='sylvan'&&l===3){p.shape('M2.5 9Q1.5 5 5.5 5Q8 2 12 4Q16 2 18.5 5Q22.5 5 21.5 9Z',6);p.out('M5 22Q7 16 5.5 9M19 22Q17 16 18.5 9',7);p.line('M7 9H17M12 9V13',5);bucket(p,10,14,4,3,2,!p.s);if(!p.s)wellBody(p,o);else bowl(p,12,18,12,3.7,1);return;}
 wellFrame(p,o,{covered:true,gear:l===3});
 if(c==='maritime'&&l===3&&!p.s){p.out('M8 12V9Q8 5 11 5Q14 5 14 9',4);}
 if((c==='holy'||c==='dark')&&!p.s){if(c==='holy')sun(p,12,5,1.1,3);else p.detail('M10.8 5.5Q12 7.4 13.2 5.5',3);}
}
function towerWater(p,o){const c=o.culture;
 if(c==='sylvan'||c==='marsh'){p.out(c==='sylvan'?'M4 22Q6 14 4 6M20 22Q18 14 20 6':'M4 22V5M20 22V5',7);roof(p,c,3,21,7,3,5);p.line('M5 9H19M12 9V12',4);bucket(p,10,13.5,4,3.5,2);wellBody(p,o);if(!p.s){reed(p,3.7,22,8,8,true);reed(p,20.3,22,8,8,true);}return;}
 if(c==='desert'){cap(p,12,8,11,5,6);p.out('M6.5 22V8H17.5V22M2 22V15H6.5M17.5 15H22V22',7);arch(p,12,22,13,5,3,true);if(!p.s){cap(p,3.8,15,4,3,6);cap(p,20.2,15,4,3,6);}bowl(p,12,20,7,2,1);return;}
 if(c==='tropical'){p.line('M6 21V6H18V21M6 8H18M12 8V12',6);bucket(p,10,13.3,4,3.5,2);wellBody(p,o);if(!p.s){barrel(p,3,13,3.8,8,4);barrel(p,21,13,3.8,8,4);}return;}
 if(c==='northern'||c==='fungal'){waterHall(p,o,false);return;}
 const pointed=c==='holy'||c==='dark';
 p.shape(c==='mountain'?'M3 22L4 8L7 3H11L13 7V22Z':'M4 22V6H12V22Z',7);roof(p,c,3,13,6,3,6);arch(p,8,22,12.5,3.8,5,pointed);
 p.out('M12 10H18V14H21V18',4);bowl(p,18,19,8,3,1);p.key('M21 18V19',2);
 if(c==='infernal'){p.detail('M6 5V2.7M10 5V2.7M15 8Q18 5 19 7',5);}
 p.detail('M4 8H12M4 17H6M10 17H12M16 10V12',5);
}
function waterHall(p,o,final=true){const c=o.culture,wings=final&&!p.s;
 if(c==='sylvan'){p.shape('M2.5 9Q1.5 5 5.5 5Q8 2 12 4Q16 2 18.5 5Q22.5 5 21.5 9Z',6);p.out('M2.5 22Q5 16 4 9M21.5 22Q19 16 20 9',7);if(!p.s)p.out('M5.8 22V12Q12 3 18.2 12V22',6);leaf(p,5.5,10,-2,-3,5,true);leaf(p,18.5,10,2,-3,5,true);}
 else if(c==='fungal'){cap(p,12,8,21,6,6);p.out('M5.5 8Q7 16 5 22M18.5 8Q17 16 19 22',7);if(wings){cap(p,3.4,16,4.5,4,6);cap(p,20.6,16,4.5,4,6);p.line('M2.8 16V22M21.2 16V22',7);}}
 else if(c==='desert'){cap(p,12,8,11,5,6);p.out('M6.5 22V8H17.5V22',7);if(final&&!p.s){p.out('M2 22V14H6.5M17.5 14H22V22',8);arch(p,3.8,22,17,2.6,5);arch(p,20.2,22,17,2.6,5);}}
 else if(c==='mountain'){p.out(p.s?'M2 22L4 13V7L8 3H16L20 7V13L22 22':'M2 22L3 14L5 12V7L8 3H16L19 7V12L21 14L22 22',7);}
 else{roof(p,c,2.8,21.2,8,3.2,6);p.out('M4 8V22M20 8V22',7);if(wings)p.out('M2 22V15L4 13M22 22V15L20 13',8);}
 if(final||!p.s)arch(p,12,22,12.4,11,4,c==='holy'||c==='dark');p.line('M8 12H16M12 12V15.2',4);bucket(p,10.5,16,3,2.7,2);ring(p,12,20,10,2,1);
 if(c==='maritime')p.detail('M2.5 22Q6 20.5 9 22M15 22Q18 20.5 21.5 22',8);
 if(c==='holy'&&!p.s)sun(p,12,6,1.3,3);
 if(c==='dark')p.detail('M12 5L10.8 7L12 8L13.2 7Z',3);
 if(c==='tropical'||c==='marsh')p.detail('M4 19H7M17 19H20M6 19V22M18 19V22',5);
 if(c==='mountain')p.detail('M3 21L2 16L3.5 12M20.5 12L22 16L21 21',8);
 if(c==='northern')p.detail('M3 6L5 3M21 6L19 3M6 13V19M18 13V19',5);
}
function water(p,o){if(o.level===1)spring(p,o);else if(o.level<=3)waterMid(p,o);else if(o.level===4)towerWater(p,o);else waterHall(p,o,true);}

function pit(p,o){p={...p,key:()=>{}};const c=o.culture;
 if(c==='sylvan'||c==='fungal'){if(c==='sylvan')tree(p,6,22,16,7,true);else cap(p,5,14,6,5,7);p.out('M10 22L11 19H20L21 22M12 19L14 16H17L19 19M14 16L15.5 13L17 16',4);return;}
 if(c==='maritime'){barrel(p,9,13,8,9,2);p.out('M14 5H22M18 5V12',5);bucket(p,16.5,14,3,4,2);return;}
 if(c==='tropical'||c==='marsh'||c==='dark'||c==='infernal'){ring(p,12,18,11,3.7,2,true);if(c==='marsh')reed(p,3,22,12,7,true);if(c==='tropical')reed(p,4,22,10,7,true);if(c==='dark')p.out('M4 20V9L5 7L6 9V20M18 20V9L19 7L20 9V20',6);if(c==='infernal')p.out('M9 15Q7 11 9 8M14 15Q16 11 14 8',5);return;}
 p.out('M2.5 12H6L8 22H15L17 12H21.5',6);p.fine('M6 12Q11.5 10 17 12',4);
 if(c==='desert')p.fine('M8 17Q11.5 18.5 15.5 17',4);
 else if(c==='mountain')p.detail('M7 16H16M8 19H15M11 12V16M13 16V19',4);
 else{p.out('M15.5 16V6L18.5 3.5L21.5 6V16',7);if(!p.s)p.line('M17.2 7V15H20V7',6);}
}
function latrine(p,o){p={...p,key:()=>{}};const c=o.culture;
 if(c==='sylvan'||c==='marsh'||c==='dark'||c==='infernal'){ring(p,12,15.6,13,6,1,true);p.line('M4 22V8M20 22V8',6);if(c==='dark')p.out('M4 8L6 4L8 8M16 8L18 4L20 8',5);else if(c==='infernal')p.out('M4 8H20',5);else if(c==='marsh')reed(p,3.8,22,10,7,true);return;}
 roof(p,c,3,21,8,3.6,6);p.out('M4.5 8V22M19.5 8V22',7);ring(p,12,16,11,5.5,2,c==='northern'||c==='maritime');
 if(c==='desert'&&!p.s)jar(p,2.9,14,3.1,7,4);
 p.detail('M6 10.3V14M18 10.3V14M7 20H9M15 20H17',5);
}
function flow(p,x=10,y=17,z=2){p.fine(`M${x} ${y}Q${n(x+2)} ${n(y-1)} ${n(x+4)} ${y}L${n(x+8)} ${n(y+1)}Q${n(x+10)} ${n(y+2)} ${n(x+12)} ${n(y+1)}`,z);if(!p.s)p.key(`M${n(x+4)} ${n(y+.9)}Q${n(x+6)} ${n(y+1.8)} ${n(x+8)} ${n(y+1.9)}L${n(x+10)} ${n(y+2)}`,z);}
function drain(p,o,extra=false){const c=o.culture,wood=c==='tropical'||c==='marsh'||c==='sylvan';
 p.shape('M4 10L18.4 17.3V20L4 12.7Z',4);p.out('M4 15L18.4 22M4 12.7V15M18.4 20V22',5);p.fine('M5.6 13.4L19 20',2);flow(sub(p,2.7,4.7,.85),10,16,2);
 if(wood){p.line('M3 7V18M8 10V20M18 14V22',6);if(extra)p.line('M3 8H18M13 12V22',5);}
 else{p.shape('M2 7H6V16H2Z',3);p.detail('M2 10H6M2 13H6',3);}
 if(c==='fungal')cap(p,4.8,7,6,4.5,5);
 if(c==='sylvan')tree(p,4.9,22,17,7,true);
 if(c==='marsh')reed(p,20.5,22,8,8,true);
 if(c==='desert')p.detail('M19 13V9H22',5);
}
function sewer(p,o){const c=o.culture,l=o.level;
 if(c==='tropical'||c==='marsh'){
  p.out('M3 22V5M17 22V5M3 8H17',6);p.shape('M4 11H16V15H4Z',4);
  p.out('M6 15L20 22M16 15L22 18',5);flow(p,9,17,2);
  if(l===5)p.out('M21 22V5M3 5H21',6);
  if(!p.s)p.out(l===5?'M3 9L8 15M17 9L12 15M21 9L17 15':'M3 9L8 15M17 9L12 15',5);
  if(c==='marsh')reed(p,3.6,22,11,7,true);return;
 }
 if(c==='sylvan'){tree(p,4.9,22,16,7,true);p.line('M8 7V22M20.5 7V22M8 10H20.5M8 18H20.5',5);flow(p,9,17,2);if(l===5)reed(p,15,17,5.5,5);return;}
 const many=l===5;
 if(!many){p.out('M4 22V12L10 7L16 12V22',6);arch(p,10,22,16,5,3,c==='dark');p.out('M16 16H19V19',4);}
 else{p.out('M2 22V9H22V22',7);for(const x of [6,12,18])arch(p,x,22,17,3.6,4,c==='dark');if(!p.s)p.line('M2 12H22',6);}
 if(c==='desert'&&!many){cap(p,10,10.5,12,5,5);}
 if(c==='fungal')cap(p,many?12:10,many?9:12,many?20:17,many?6:7,5);
 if(c==='holy'||c==='maritime'||c==='mountain'){if(!p.s){p.out(many?'M2 22V6H5V9M19 9V6H22V22':'M19 22V11H22V22',5);}}
 if(c==='dark'&&!p.s)skull(p,12,many?8:6,.65,4);
 if(c==='infernal')p.detail(many?'M3 9V4H6V9M18 9V4H21V9':'M7 9V4H9V8M13 9V4H15V11',5);
 flow(p,10,19.8,2);
 p.detail(many?'M2 15H4M8 14H10M14 14H16M20 15H22M8 9V12M16 9V12':'M5 14H7M13 14H15M4 20H6',5);
}
function drainage(p,o){if(o.level===1)pit(p,o);else if(o.level===2)latrine(p,o);else if(o.level===3)drain(p,o);else sewer(p,o);}

function fireBucket(p,o){const c=o.culture;
 if(c==='desert')jar(p,12,7,11,15,2);
 else{bucket(p,6.5,11,11,11,2);if(c==='fungal')cap(p,12,11,15,7,3);}
 if(c==='sylvan'){leaf(p,7,14,-2,-3,1,true);leaf(p,17,14,2,-3,1,true);}
 if(c==='holy'&&!p.s)sun(p,12,17.5,1.5,1);
 if(c==='dark')p.detail('M8 15L10 17L12 15L14 17L16 15',1);
 if(c==='infernal')p.detail('M8 9L9 5L11 7L12 3L15 7L16 9',3);
 if(c==='tropical'||c==='marsh')p.detail('M8 12V21M12 12V21M16 12V21',1);
}
function cartBed(p,c,y=17,z=4){if(c==='marsh'||c==='maritime')p.shape(`M3 ${n(y-1)}Q12 ${n(y+1.5)} 21 ${n(y-1)}L19 ${n(y+2)}H5Z`,z);else if(p.s)p.line(`M5 ${y}H21M5 ${n(y+1.6)}H21`,z);else p.shape(`M5 ${y}H21V${n(y+1.6)}H5Z`,z);}
function carrier(p,o){const c=o.culture;
 cartBed(p,c,17,4);p.out('M5 17L1.9 15.8M7 18.6V22M19 18.6V22',5);
 if(c==='desert'||c==='tropical'){jar(p,13,7.8,7,9.2,3);if(!p.s)jar(p,6.5,11,3.7,6,2);}
 else barrel(p,13,8.5,9,8.5,3);
 if(!p.s&&c!=='northern')wheel(p,20.2,20.3,1.5,1);
 if(c==='fungal')cap(p,13,8.5,11,4,4);
 if(c==='sylvan')p.detail('M5 15L4 12M20 15L22 12',4);
 if(c==='holy'&&!p.s)sun(p,13,12.5,1.2,2);
 if(c==='dark')p.detail('M8 8.5L9 5.5L10 8.5M17 8.5L18 5.5L19 8.5',4);
 if(c==='infernal')p.detail('M9 8.5L10 6L12 8.5L13 5L16 8.5',4);
}
function barrelCart(p,o){const c=o.culture;if(c==='northern'){p.out('M9 16L2 19.5M9 17.8L2 21',6);cartBed(p,c,16,4);p.shape('M7 9L20 6L21 11L8 14Z',3);p.line('M9 13.8V16M19.5 11.4V16',4);if(!p.s)p.fine('M10 8.3L11 13.3M14 7.4L15 12.4M18 6.5L19 11.5',2);wheel(p,13.5,19,3,1);return;}
 p.out('M9 16L2 19.5M9 17.8L2 21',6);cartBed(p,c,16,4);
 if(c==='desert'||c==='tropical')barrel(p,13.5,7,9,9,3);else p.shape('M8 16V8.5Q13.5 5.5 19 8.5V16Z',3);
 wheel(p,13.5,19,3,1);
 if(c==='fungal')cap(p,13.5,8.5,13,5,4);
 if(c==='northern')p.detail('M7 8H20M8 9H19M9 12H18M9 15H18',2);
 else p.detail('M10.5 8V16M16.5 8V16M8 11H19',2);
 if(c==='maritime')p.detail('M21 12V17M19 15Q21 19 23 15',3);
 if(c==='sylvan')p.detail('M8 9Q6 7 8 5M19 9Q21 7 19 5',4);
 if(c==='holy'&&!p.s)sun(p,13.5,11.5,1.2,2);
 if(c==='dark')p.detail('M8 9L6.7 6L7 14M19 9L20.3 6L20 14',4);
 if(c==='infernal')p.detail('M8 9L7 5L9 7M19 9L20 5L18 7',4);
}
function pump(p,x=12,y=15,z=2){const a=sub(p,x,y);if(p.s){a.out('M-1.7 0V-4H1.7V0M0 -4V-7L6 -8.3',z);a.out('M1.7 -2L6 1.5',z+1);}else{a.shape('M-1.7 0V-4H1.7V0Z',z);a.out('M0 -4V-7L-6 -5.7M0 -7L6 -8.3',z+1);a.out('M1.7 -2H4Q6 -2 6 1.5',z+1);}}
function wagon(p,o){const c=o.culture,final=o.level===5;if(final&&c==='maritime'){p.out('M3 12L4.5 18Q13 22 21 16L22 12M3 12L7 14H18L22 12',4);pump(p,11,16,2);p.out('M16 16V5L7 9',5);wheel(p,7,20,2,1);wheel(p,19,20,2,1);return;}
 cartBed(p,c,16.6,4);p.out('M5 16.6L2 18.5',5);
 if(final){p.shape(c==='dark'?'M6 16.6V10L9 7.5H17L20 10V16.6Z':c==='mountain'?'M6 16.6V8H20V16.6Z':c==='marsh'||c==='maritime'?'M6 16.6V10Q13 7 20 10V16.6Z':'M6 16.6V9Q13 6.5 20 9V16.6Z',3);if(p.l)p.fine('M9 8V16.6M17 8V16.6',2);if(p.s&&['desert','tropical','fungal','holy'].includes(c))p.out('M18 7V4H21V11',4);else p.out(p.s?'M11 7V4H18V8M18 4H21V11':'M11 7V5Q11 3 13 3H18Q21 3 21 6V11H22',4);}
 else{p.out('M6 16.6V10H20V16.6',5);pump(p,12,16.6,2);}
 wheel(p,7,20,2,1);wheel(p,19,20,2,1);
 if(c==='desert'){if(final)p.out('M5 16.6V8Q5 2 9 3H18Q22 4 22 8V16.6',6);else{cap(p,13,7.7,16,5,6);p.line('M5 7.7V16.6M21 7.7V16.6',6);}}
 else if(c==='tropical'||c==='fungal'||c==='holy'){if(c==='fungal')cap(p,13,6.5,15,4.2,6);else roof(p,c,5,21,6.5,c==='holy'?2.3:3,6);p.line('M6 6.5V16.6M20 6.5V16.6',6);}
 else if(c==='sylvan')p.detail('M5 15Q2 13 2 10M21 15Q23 13 22 10M7 9Q5 6 8 5M19 9Q21 6 18 5',5);
 else if(c==='northern')p.detail('M4 14Q2 11 4 9M21 14Q23 11 21 9M5 16H21',4);
 else if(c==='infernal')p.detail('M8 8L10 4L12 6L14 3L17 8',5);
 else if(c==='dark')p.detail('M6 10L4 6L5 15M20 10L22 6L21 15',5);
 if(c==='holy'&&final&&p.l)sun(p,13,12,1.5,2);
 if(c==='dark'&&final&&p.l)skull(p,13,13.5,.8,2);
 p.detail('M6 14H20M9.5 18.2H16.5M20.8 11H22V15',2);
}
function firewatch(p,o){if(o.level===1)fireBucket(p,o);else if(o.level===2)carrier(p,o);else if(o.level===3)barrelCart(p,o);else wagon(p,o);}
module.exports={families,supports:o=>families.includes(o.family),draw:(o,H)=>{const p=pen(o,H);if(o.family==='U01')water(p,o);else if(o.family==='U02')drainage(p,o);else firewatch(p,o);return p.result();}};
