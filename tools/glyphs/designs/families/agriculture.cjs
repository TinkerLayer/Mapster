'use strict';
// CG013 R1: the owner's three full reference matrices supersede R0.
const families=['F01','F02','F04'],n=v=>Math.round(v*100)/100;
const disc=(x,y,r)=>`M${n(x-r)} ${y}A${r} ${r} 0 1 1 ${n(x+r)} ${y}A${r} ${r} 0 1 1 ${n(x-r)} ${y}Z`;
function rough(d,o,H){if(o.adv!=='primitive'||d.includes('A'))return d;const p=H.pen((x,y)=>{let h=2166136261;for(const c of [o.family,o.culture,o.level,x,y].join('|')){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return [((h&65535)/65535-.5)*.07,((h>>>16)/65535-.5)*.07];}),t=d.match(/[MLHVQZ]|-?\d*\.?\d+/g)||[];let i=0;while(i<t.length){const c=t[i++];if(c==='M'||c==='L')p[c](+t[i++],+t[i++]);else if(c==='H'||c==='V')p[c](+t[i++]);else if(c==='Q')p.Q(+t[i++],+t[i++],+t[i++],+t[i++]);else if(c==='Z')p.Z();}return p.d;}
function pen(o,H){const els=[],s=o.tier==='s',l=o.tier==='l',add=(d,w,z,opt={})=>{if(d)els.push({d,w:H.W[w],depth:z,accent:false,fill:null,stroke:true,...opt});};const p={els,s,l,out:(d,z=0)=>add(rough(d,o,H),'ink',z),line:(d,z=0)=>add(d,'ink',z),fine:(d,z=0)=>add(d,'fine',z),key:(d,z=0)=>add(d,'fine',z,{accent:true}),mask:(d,z=0)=>add(d,'ink',z,{hide:true,stroke:false}),solid:(d,z=0)=>add(d,'ink',z,{fill:'ink',stroke:false}),detail:(d,z=0)=>{if(l&&o.adv!=='primitive')add(d,'hair',z);},result:()=>({els,tier:o.tier,accent:H.DRESS[o.culture].accent})};p.shape=(d,z=0)=>{p.out(d,z);p.mask(d,z+.5);};return p;}
function transform(d,x,y,k=1){const t=d.match(/[MLHVQAZ]|-?\d*\.?\d+/g)||[];let i=0,r='';while(i<t.length){const c=t[i++];r+=c;if(c==='M'||c==='L')r+=n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k);else if(c==='H')r+=n(x+(+t[i++])*k);else if(c==='V')r+=n(y+(+t[i++])*k);else if(c==='Q')r+=n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k)+' '+n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k);else if(c==='A'){r+=n(+t[i++]*k)+' '+n(+t[i++]*k)+' '+t[i++]+' '+t[i++]+' '+t[i++]+' '+n(x+(+t[i++])*k)+' '+n(y+(+t[i++])*k);}}return r;}
function lens(a,b,c,d,w){const h=Math.hypot(c-a,d-b),dx=-(d-b)/h*w,dy=(c-a)/h*w;return `M${a} ${b}Q${n((a+c)/2+dx)} ${n((b+d)/2+dy)} ${c} ${d}Q${n((a+c)/2-dx)} ${n((b+d)/2-dy)} ${a} ${b}Z`;}
const crops={heartland:'grain',sylvan:'berries',mountain:'barley',northern:'root',desert:'palm',tropical:'leaves',marsh:'reeds',maritime:'greens',holy:'flower',dark:'darkroot',infernal:'fruit',fungal:'caps'};
function crop(p,c,x,y,k,secondary=false){const T=d=>transform(d,x,y,k),L=d=>p.fine(T(d),2),O=d=>p.line(T(d),1),S=d=>p.shape(T(d),1),kind=crops[c],few=p.s||secondary&&!p.l;
 if(kind==='grain'||kind==='barley'){
  L('M0 0V-12');
  if(few){S('M0 -7Q-3 -10 0 -14Q3 -10 0 -7Z');if(!secondary)L('M0 -3Q-3 -4 -3 -6M0 -3Q3 -4 3 -6');}
  else{for(const [a,b,xx,yy]of [[0,-7,-2.4,-9.5],[0,-7,2.4,-9.5],[0,-10,0,-14.8],...(p.l&&!secondary?[[0,-9.8,-2.3,-12],[0,-9.8,2.3,-12]]:[])])S(lens(a,b,xx,yy,1.1));L('M0 -2Q-3 -3.7 -3.2 -6M0 -2Q3 -3.7 3.2 -6');if(kind==='barley'&&p.l&&!secondary)p.detail(T('M-2.3 -12L-2.6 -14.5M2.3 -12L2.6 -14.5'),0);}
 }else if(kind==='berries'){
  if(few&&secondary){L('M0 0Q-1 -5 1 -10');S(disc(1,-11,1.4));}
  else{L('M0 0Q-1 -7 1 -12M-.3 -5.5L-3 -9M.3 -8L3 -10');for(const [xx,yy]of [[1,-13],[-3.7,-10],[3.9,-10.8]].slice(0,p.s?2:3))S(disc(xx,yy,1.4));if(!p.s)S(lens(-.2,-2.5,-3.8,-4.5,1.4));}
 }else if(kind==='root'||kind==='darkroot'){
  S('M0 -.5Q-4.5 -1.5 -4 -5.3Q0 -9 4 -5.3Q4.5 -1.5 0 -.5Z');if(!secondary)L('M0 -.5V1');
  if(few)L(kind==='root'?'M0 -7L-3 -11M0 -7L3 -11':'M0 -7Q3 -10 1 -13');
  else{S(lens(0,-7,-3.7,-11.2,1.5));S(lens(0,-7,3.5,-11.4,1.5));if(kind==='root')S(lens(0,-7,0,-15.5,1.5));else L('M0 -7Q-3 -10 -.8 -14');}
 }else if(kind==='palm'){
  L('M-.6 0Q1.5 -6 0 -12M.8 0Q3 -6 1 -12');
  const fronds=few?[[-5,-9,-3,-15],[5,-9,3,-15],[0,-16,-2,-16]]:[[-5.5,-9,-3.7,-16],[5.5,-9,3.7,-16],[-5.5,-13,-3,-17],[5.5,-13,3,-17],[.5,-17,-1,-17]];
  for(const [xx,yy,cx,cy]of fronds)L(`M.3 -12Q${cx} ${cy} ${xx} ${yy}`);
 }else if(kind==='leaves'||kind==='greens'){
  L('M0 0Q-1 -7 1 -13');
  if(few){L('M0 -4L-3.8 -8M0 -7L3.5 -11');}
  else{S(lens(-.2,-5,-4.5,-8.7,1.8));S(lens(.3,-8,4.6,-13.4,1.8));if(p.l&&!secondary)S(lens(-.2,-1.8,3.6,-4.5,1.1));}
  if(kind==='greens'&&!secondary){S('M3.6 -.2Q2.8 -6 6.1 -5.8Q9 -5.5 8.1 -.2Z');if(!p.s)p.fine(T('M5.2 -.8Q4.7 -3.3 6 -4.5M6.5 -.6Q7.7 -2.2 6.8 -4.2'),0);}
 }else if(kind==='reeds'){
  L('M0 0V-11M0 -1Q-1 -7 -3.6 -10');if(!secondary)L('M0 -1Q1 -7 3.6 -10');
  S('M-.7 -11V-16Q0 -17 .7 -16V-11Z');
 }else if(kind==='flower'){
  L('M0 0V-10');
  S(few?'M0 -9Q-5 -14 0 -12Q5 -14 0 -9Z':'M0 -9Q-6 -13 -3.1 -13.5Q-1.5 -14.3 0 -11Q-1 -17 1 -16Q4 -15 1 -11Q6 -15 6 -12Q5 -10 0 -9Z');
  L('M0 -3L-3.8 -6M0 -3L3.8 -6');
 }else if(kind==='fruit'){
  L('M0 0Q-1 -8 2 -14M.6 -7L-3 -10');S(disc(3,-7,2.5));if(!few)L('M1.5 -12L4 -13.5');
 }else if(kind==='caps'){
  S('M-4.5 -7Q-3 -14 0 -14Q3 -14 4.5 -7Z');if(few)L('M0 -7V0');else L('M-.6 -7Q.2 -3 -.6 0H.8Q1.7 -3 .8 -7');
 }
}
function bed(p,c,l){
 if(l<3){p.fine(l===1?'M8 20.6H16':'M4.6 20.6H10M14 20.6H19.4',7);return;}
 if(c==='mountain'){p.out(l===3?'M3.1 21.4L3.7 17.9Q5.6 16.8 6.4 20Q11.5 17.3 17.1 20Q18.8 16.8 20.5 18.4L21 21.4Z':'M3 21.4L3.8 17.6L5.8 20Q11.8 17.4 18 20L20.2 17.6L21 21.4Z',5);if(p.l)p.detail('M6.4 20Q8.5 19 10.3 20.3M14.7 19.9L15.3 21.2',4);return;}
 if(c==='desert'&&l===3){p.out('M3 21.4L3.6 17.6H4.8L5.4 21.4M18.6 21.4L19.2 17.6H20.4L21 21.4M5.4 20.9Q12 19 18.6 20.9',5);return;}
 const top=l===5?16.6:17.7;
 if(p.s){p.out(`M3.2 ${top}V21.4M20.8 ${top}V21.4M3.2 19.6H20.8M3.2 21.4H20.8`,5);}
 else if(p.l){p.shape(`M3 ${top}H4.2V21.5H3Z`,3);p.shape(`M19.8 ${top}H21V21.5H19.8Z`,3);p.out('M4.2 19.6H19.8M4.2 21.2H19.8',4);}
 else{p.line(`M3.2 ${top}V21.4M20.8 ${top}V21.4`,3);p.shape('M3.2 19.6H20.8V21.2H3.2Z',4);}
}
function fields(p,o){const c=o.culture,l=o.level;bed(p,c,l);
 const placements=c==='desert'?(l===1?[[12,20.6,1]]:l===2?[[7.6,20.6,.65],[16.3,20.6,.65]]:l===3?[[12,19.5,.9]]:l===4?[[8,19.4,.66],[16.5,19.4,.58]]:[[6,19.4,.42],[12,19.4,.58],[18,19.4,.42]]):l===1?[[12,20.6,1]]:l===2?[[7.6,20.6,.84],[16.3,20.6,.84]]:l===3?[[8.2,19.5,.8],[16.3,19.5,.67]]:l===4?[[5.9,19.4,.58],[12,19.4,.91],[18.1,19.4,.66]]:[[6,19.4,.77],[12,19.4,.9],[18,19.4,.77]];
 if(c==='fungal'&&l>=3){const caps=l===3?[[5.4,.28],[10.3,.72],[14.9,.3],[18.8,.48]]:l===4?[[5.4,.38],[10.3,.85],[14.9,.36],[18.8,.58]]:[[5.4,.65],[10.9,.42],[15.6,.85],[20,.3]];for(const [i,[x,k]]of caps.entries())crop(p,c,x,19.5,k,i!==(l===5?2:1));}
 else for(let i=0;i<placements.length;i++){const [x,y,k]=placements[i];crop(p,c,x,y,k,i!==(l>=4?1:0));}
 if(c==='desert'&&l===5){p.out('M4.3 18.7V3.8M19.7 18.7V3.8M4.3 4.7Q12 7.1 19.7 4.7',6);if(p.l)p.detail('M5 5.7Q12 8 19 5.7',6);}
 if(!p.s&&l>=3)p.key('M10.2 20.5H13.4',2);
}
const stock={heartland:'sheep',sylvan:'goat',mountain:'ibex',northern:'ram',desert:'goat',tropical:'cattle',marsh:'cattle',maritime:'sheep',holy:'smooth',dark:'ram',infernal:'ibex',fungal:'wool'};
function livestock(p,c,x,y,k,young=false){const type=stock[c],T=d=>transform(d,x,y,k),horned=['goat','ibex','ram','cattle'].includes(type),fluffy=['sheep','ram','wool','smooth'].includes(type);
 if(p.s||young&&!p.l){const d=fluffy?'M4 12Q2.6 8.1 6.8 8Q11.5 5.9 16.2 9L19 8.5L21 11L19.5 13H17.2Q10.5 16 4 13.8Z':'M4 12Q3 9.1 6 9.1H13L15.8 6L18.7 7L21 10.8L18.6 12.5H17Q10.5 16 4 13.8Z';p.shape(T(d),2);p.line(T('M6 13V18M15.3 13V18'),3);
  if(horned)p.line(T(type==='ram'?'M17 8Q13 9 14 5Q16 3 18 6':type==='ibex'?'M17.4 7Q12.5 1.6 11.3 4.2':'M17.4 7Q15 3 14 4.8'),1);
  if(!young&&!(horned&&p.herd))p.key(T('M17.2 10.9L16.9 12.4'),1);return;
 }
 const body=fluffy?'M3.6 12Q1.9 9.9 4.1 8.9Q3.7 6.8 6.3 7.4Q7.9 5.2 10.3 6.8Q12.6 5.2 14.8 7.3Q17.7 6.6 18.2 9Q20.4 8.8 20.9 10.3Q22 11.7 20 12.9L18.3 13L17.1 18H15.3L14.7 14.7Q11.2 15.9 8 14.7L7.2 18H5.3L4.8 14.4Q2.6 14.3 3.6 12Z':type==='cattle'?'M3.6 11.8Q2.8 9 6.2 8.8H13.3L15.1 6.7L18.2 7.5L20.6 9.8L21.1 12H18L17 18H15.2L14.5 14.6Q11.2 15.8 8 14.6L7.2 18H5.3V14.6L3.6 13.7Z':'M3.6 11.9Q2.9 9.1 6.1 9Q10.5 9.2 13.1 8L15.1 4.7L17.1 5.8Q17.9 7.9 20.5 9.1L21.1 10.8L18.5 12L17.1 18H15.3L14.7 14.7Q11.2 15.9 8 14.7L7.2 18H5.3V14.5L3.6 13.5Z';
 p.shape(T(body),2);
 if(type==='ram')p.line(T('M17.5 8Q12.3 9.7 13 5.3Q14 2.6 17 4.3Q19.4 6 17 7Q15 8 15 6'),1);
 else if(type==='ibex')p.line(T('M16.2 5.9Q12.1 .5 10.5 4.3M17 5.8Q13.7 1.9 12.4 4.7'),1);
 else if(type==='goat')p.line(T('M16.2 5.2Q13.5 1.6 12.4 4M17.2 6.1Q15.4 2.6 14.7 4.3'),1);
 else if(type==='cattle')p.line(T('M16.1 7Q13.2 5.3 14 3.7M17.6 7.5Q19.3 5.7 18.2 4.2'),1);
 if(p.l){p.solid(T(disc(type==='cattle'?18.7:19,10,.23)),0);if(!young){p.fine(T('M6.5 15.2L6.3 17.5M16.5 15.2L16.2 17.5'),1);p.detail(T(type==='wool'?'M3.7 11Q5.5 12.5 4.8 14M8 7.7Q9 9 10.5 8.2':'M3.9 10.9Q2.1 11 2.9 14.9'),type==='wool'?1:3);if(horned)p.detail(T('M18.5 12.1L18 13.6'),1);}}
 if(!young)p.key(T('M17.3 10.9L16.8 12.5'),1);
}
function pastureFence(p,c,l){
 p.line('M3 14.7V21.4M21 14.7V21.4M3 17.7H21M3 20.5H21',0);p.mask('M3 17.3H21V18.1H3ZM3 20.1H21V20.9H3Z',.5);
 if(!p.s)p.line('M12 17.7V20.5',0);
 if(p.l)p.detail(c==='sylvan'?'M3.7 18.6L5.6 20.4M19.4 18.6L17.5 20.4':c==='marsh'||c==='tropical'?'M4.2 16.8V17.7M19.8 16.8V17.7':'M3.7 15.5H4.4M19.6 15.5H20.3',0);
 if(l===4||l>=4&&!p.s){p.shape('M8.4 19H15.6L14.8 22H9.2Z',0);if(p.l)p.key('M9.5 20H14.4',0);}
 if(l===5){const lean=['desert','mountain','infernal'].includes(c),cap=c==='fungal';p.out(cap?'M12.8 9.7Q13.8 3.9 17.4 3.9Q21 4.3 21.5 9.7Z':lean?'M13.2 5.5H17.3L21.5 9.5H13.2Z':'M12.8 9.5L17.1 5.1L21.5 9.5Z',6);p.out('M14 9.5V20M21 9.5V20',6);if(p.l)p.detail(cap?'M14.2 8.8Q17.3 7.8 20.2 8.8':'M14 10.7H20.4M16.5 6.5L19.5 9.3',5);}
}
function grazing(p,o){const l=o.level,c=o.culture;p.herd=l===2;if(l>=3)pastureFence(p,c,l);
 if(l===1)livestock(p,c,0,.9,1);
 else if(l===2){livestock(p,c,-.1,1,.78);livestock(p,c,12.2,10.4,.43,true);}
 else livestock(p,c,l===5?-.2:1.8,l===5?3.1:2.4,l===5?.79:.84);
}
function head(p,c){const T=d=>transform(d,p.l?.65:p.s?1.45:1.65,p.l?4:5,p.l?.5:p.s?.4:.46),ibex=c==='mountain',bird=['desert','marsh','maritime'].includes(c),boar=c==='tropical',fungal=c==='fungal';
 if(bird){p.out(T('M3 21L7 15Q8.2 12.4 8 8.4Q8 3.7 12.5 4Q15.4 4 16.8 6.5L21.4 8H15.8Q17 10 13.4 12L11.2 18.4'),0);if(p.l){p.solid(T(disc(14,6.8,.38)),0);p.detail(T(c==='desert'?'M14.3 11.9Q12.2 9.5 12 11':'M10 16L6.6 18.3'),0);}p.key(T('M11.2 18.4L10.4 20.4'),0);return;}
 if(boar){p.out(T(p.s?'M3 21L6 15L4.1 10H7L7 4L11 7L15 6L19 11L22 12.3V16L16.5 17.2L12 20H6':'M3 21L5 16L3.5 14L5.8 12L4.5 9H7.5L7 3.6L11 7L15 5.7L19 10.6L22 12.1V16L18.7 16.8L16 19H8'),0);if(p.l){p.solid(T(disc(17,11,.34)),0);p.detail(T('M4.8 10.8L2.7 12.2M6.5 8L4.3 9.1M18.5 16.7L17.8 14.4'),0);}p.key(T('M18.3 17L16.6 18.5'),0);return;}
 const face=p.s?'M7 10Q12 7 17 10L14 18Q12 21 10 18Z':'M7 10.5L3.9 9.6L7.8 8.8Q12 7 16.2 8.8L20.1 9.6L17 10.5L14.2 18Q12 21 9.8 18Z';p.shape(T(face),0);
 if(fungal){p.shape(T('M2.2 7.4Q4.2 1 12 -.1Q19.8 1 21.8 7.4L19.2 8.5L16 7.2L12 8.5L8 7.2L4.8 8.5Z'),1);}
 else if(ibex){p.line(T('M8.5 10Q2 12 2.5 5Q4 -1.5 9.5 2Q12 4.8 8 7.4M15.5 10Q22 12 21.5 5Q20 -1.5 14.5 2Q12 4.8 16 7.4'),1);if(p.l)p.detail(T('M5 5Q5 2.8 7.5 4M19 5Q19 2.8 16.5 4'),1);}
 else{const wide=c==='northern',dark=c==='dark';p.line(T(dark?'M8.5 10Q2 7 3 1.7Q4.5 4.1 5.2 4.2M15.5 10Q22 7 21 1.7Q19.5 4.1 18.8 4.2':wide?'M8.5 10Q1.3 7.4 .6 2M15.5 10Q22.7 7.4 23.4 2':'M8.5 10Q3.2 6 3.4 .7M15.5 10Q20.8 6 20.6 .7'),1);
  if(!dark){if(!p.s)p.line(T(wide?'M5.5 8L4.1 3.2M18.5 8L19.9 3.2':'M5.5 6.7L1.5 5M18.5 6.7L22.5 5'),1);if(!p.s)p.line(T('M7 8.4L7.8 3.9M17 8.4L16.2 3.9'),1);if(p.l&&wide)p.detail(T('M2.9 6.5L2.8 2.2M21.1 6.5L21.2 2.2'),1);}
  if(c==='sylvan'&&p.l){p.shape(T(lens(4,3.3,1.3,.7,1.2)),0);p.shape(T(lens(20,3.3,22.7,.7,1.2)),0);}
  if(c==='holy'&&p.l)p.detail(T('M10 2.7L9.2 .6M12 2V-.4M14 2.7L14.8 .6'),1);
 }
 p.key(T(p.s?'M11.3 17.5H12.7':'M11.1 17L12 18L12.9 17'),0);if(p.l){p.solid(T(disc(9.3,11.8,.3)),0);p.solid(T(disc(14.7,11.8,.3)),0);}
}
function arrow(p){p.line('M14.2 19L20.1 7.6',2);p.shape('M18.3 7.9L21.1 5.5L20.9 9.1Z',0);if(p.l)p.detail('M14.1 16.6L15.2 17.3L15.1 19.4',1);}
function bow(p){p.out('M18.4 4.8Q22 8.3 21.6 12.4Q22 16.9 18.4 20.8',0);p.fine('M18.4 4.8L14.1 12.8L18.4 20.8',1);if(p.l)p.key('M14.1 11.8V13.6',0);}
function quiver(p,c){const d='M14 12H19.5L18 21.2H14.7Z';p.shape(d,0);const xs=p.s?[15.2,18.4]:[14.9,17.2,19.5];for(const x of xs){p.line(`M${n(x-.4)} 12L${n(x+1)} 5.8`,2);p.shape(`M${n(x+.1)} 6.5L${n(x+1.3)} 3.8L${n(x+1.7)} 6.7Z`,1);}if(!p.s)p.fine('M14.4 13.7H19.1',0);if(p.l)p.detail(c==='sylvan'?'M15.3 15.6Q17.3 16 17.3 18.4':'M15.4 15.3V19',0);}
function snare(p,c,l=3){p.out(l===5?'M13.6 5V21M21.2 5V21M13.6 6.1H21.2':'M13.7 6V21M21.2 5V21M13.7 6.7Q17.4 7.2 21.2 5.8',3);const woven=['dark','fungal'].includes(c);
 for(const [x,y,k]of(l===5?[[15.7,15,.63],[19.3,15,.63]]:[[17.5,15.1,1]])){p.line(`M${x} ${l===5?6.1:6.6}V${n(y-3*k)}`,2);const d=woven?disc(x,y,2.9*k):`M${x} ${n(y-3*k)}Q${n(x-4*k)} ${n(y+2.7*k)} ${x} ${n(y+4*k)}Q${n(x+4*k)} ${n(y+2.7*k)} ${x} ${n(y-3*k)}Z`;p.shape(d,0);if(!p.s&&woven)p.fine(`M${n(x-2*k)} ${n(y-1.4*k)}L${n(x+1.4*k)} ${n(y+2*k)}M${n(x+2*k)} ${n(y-1.4*k)}L${n(x-1.4*k)} ${n(y+2*k)}`,0);}
}
function net(p){p.out('M13.5 5.9V21M21.5 5.9V21M13.5 7Q17.5 9 21.5 7Q21.4 19 17.5 21Q13.6 19 13.5 7Z',2);if(!p.s)p.fine('M14.5 9.3L19.6 17.6M20.5 9.3L15.4 17.6',1);if(p.l)p.detail('M14 13.5H21M15 17.3H20',1);}
function creel(p){p.shape('M15.7 5.1H19.3L18.5 8.2L20.7 12V21H14.3V12L16.5 8.2Z',0);if(!p.s)p.fine('M14.3 13H20.7M14.3 17H20.7',0);if(p.l)p.detail('M15.2 11.7L19.8 19.7M19.8 11.7L15.2 19.7M16 5.5H19',0);}
function blind(p,c,l){const big=l===5,cap=c==='fungal',syl=c==='sylvan';
 if(c==='mountain'&&p.s&&!big){p.out('M14.5 4.7H21M15 6.5H20V11.5H15ZM13.2 21Q14.8 13 17.5 16.8Q20 14 21.6 21',0);return;}
 if(c==='desert'){p.out(big?'M13.4 4V21M21.5 4V21M13.4 5.1Q17.5 7.4 21.5 5.1M13.4 17Q17.5 15.1 21.5 17':'M13.7 6V21M21.1 6V21M13.7 7Q17.5 9.1 21.1 7M13.7 18Q17.5 16.2 21.1 18',1);if(p.l&&big)p.detail('M14.5 4.7V20M20.4 4.7V20',1);return;}
 if(c==='dark'){p.out('M13.5 5V21M21.4 5V21M13.5 6H21.4',2);p.shape(big?(p.s?'M14.4 9L16 10H19L20.5 9L19.3 12L20.5 18L18.3 17L17.6 20L16.7 17L14.3 18L15.5 12Z':'M14.4 9L15.5 7L16.4 9L18.7 9L19.6 7L20.5 9L19.3 12L20.5 18L18.3 17L17.6 20L16.7 17L14.3 18L15.5 12Z'):'M14.3 6.8H20.6L19 12L20 16L18 14L17.1 19L16 15L14.3 17L15.1 11Z',0);return;}
 if(c==='holy'&&!big){p.out('M13.5 5V21M21.4 5V21M13.5 6H21.4M14 6.5V18.5L17.5 17L20.9 18.5V6.5',1);p.key('M17.5 10V14M15.5 12H19.5',0);if(p.l)p.detail('M16 10.4L19 13.6M16 13.6L19 10.4',0);return;}
 if(c==='holy'&&big){p.out('M13.5 5V21M21.5 5V21M13.5 6H21.5',3);p.line('M17.5 6V10',2);p.shape('M14.8 11L16.1 10.4L17.5 12L18.9 10.4L20.2 11L18.6 18Q17.5 20 16.4 18Z',0);p.line('M16 11L14.1 8.8M19 11L20.9 8.8',1);return;}
 if(c==='mountain'&&big||c==='fungal'&&big){snare(p,c,l);return;}
 if(c==='marsh'||c==='tropical'&&big){
  const count=p.s?4:p.l?7:5;for(let i=0;i<count;i++){const x=n(13.8+i*7.1/(count-1)),top=i%2?6.5:4.9;p.line(`M${n(x-.6)} 21L${x} ${top}L${n(x+.6)} 21`,1);}if(big&&c==='marsh'){p.out('M13.4 5H21.6M13.4 20.2H21.6',0);if(p.l)p.detail('M14.2 7H20.8',0);}return;
 }
 const y=c==='mountain'?3:0,T=d=>transform(d,0,-y,1),roof=cap?'M13.2 7.2Q14.8 2 17.6 2Q20.4 2 22 7.2Z':big?'M14 4.8H21.8V6.3H14Z':'M14 5.2H21.4V6.8H14Z';
 p.shape(T(roof),0);p.shape(T(big?'M14 7H21V14H14Z':'M14.4 7.6H20.4V13.8H14.4Z'),1);p.out(T('M14.8 13.8L13.6 21M20 13.8L21.2 21'),2);
 if(!p.s)p.fine(T(c==='infernal'&&!p.l?'M15.5 9.3H19.4V12H15.5':'M15.5 9.3H19.4V12H15.5Z'),0);
 if(!p.s&&(p.l||big))p.fine(T('M14.1 18.4L20.2 14.2M20.7 19.4L14.5 15'),2);if(big)p.out('M12.6 15.2H22.4',2);
 if(syl&&p.l)p.detail(T('M14 11L12.7 9.4M21 10L22 8.7'),1);
 if(c==='tropical'&&p.l)p.detail('M13.4 6.8L12.5 8M21.4 6.8L22 8M15.5 4.8L16 3.7',0);
 if(c==='mountain')p.out('M12.8 21Q13.2 16.3 16.4 17.5Q17.6 14.7 20 18.5L21.8 21',0);
 if(c==='maritime'){p.fine('M13.2 22Q14.5 21.1 15.8 22Q17.1 22.9 18.4 22Q19.7 21.1 21 22',3);if(big&&p.l)p.detail('M14.3 19H20.4',2);}
 if(c==='infernal'&&big)p.shape(p.l?'M15.5 4.7Q14.4 2.6 16.2 1.8L16.7 3Q17.7 1.4 18.2 1.7Q20.7 3.6 19.1 4.7Z':'M15.5 4.7Q15.1 2.4 17 2.9Q17.8 1.4 18.5 1.7Q21 3.8 19.2 4.7Z',0);
}
function hunting(p,o){head(p,o.culture);if(o.level===1)arrow(p);else if(o.level===2)bow(p);else if(o.level===3){if(['mountain','desert','tropical','dark','fungal'].includes(o.culture))snare(p,o.culture);else if(o.culture==='marsh')net(p);else if(o.culture==='maritime')creel(p);else quiver(p,o.culture);}else blind(p,o.culture,o.level);}
function draw(o,H){const p=pen(o,H);if(o.family==='F01')fields(p,o);else if(o.family==='F02')grazing(p,o);else hunting(p,o);return p.result();}
module.exports={families,supports:o=>families.includes(o.family),draw};
