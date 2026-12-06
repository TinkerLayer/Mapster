'use strict';
// Universal CG026 product objects. Repair outputs retain the approved parent.
const main=require('./main.cjs'),goods=['grain','flour','catch','milk','bread','provisions','cheese','boards','blocks','prepared','hides','yarn','clothing','leather','woodwork','manuscripts','mended','refitted','serviced','meat','gems','dyestuff'],parents={mended:'tools',refitted:'arms',serviced:'engines'},n=v=>Math.round(v*100)/100;
const ellipse=(x,y,rx,ry)=>`M${n(x-rx)} ${y}A${rx} ${ry} 0 1 1 ${n(x+rx)} ${y}A${rx} ${ry} 0 1 1 ${n(x-rx)} ${y}Z`;
function draw(o,H){
 const key=o.good,tier=o.tier||'m';if(!goods.includes(key)||!['s','m','l'].includes(tier))throw Error('no part product symbol for '+JSON.stringify(o));
 const s=tier==='s',l=tier==='l',els=parents[key]?main.draw({...o,good:parents[key]},H).els.map(e=>({...e,depth:e.depth+2,accent:false})):[],add=(d,w='ink',z=0,opt={})=>{if(d)els.push({d,w:H.W[w],depth:z,accent:false,fill:null,stroke:true,...opt});},out=(d,z=0)=>add(d,'ink',z),fine=(d,z=0)=>add(d,'fine',z),hair=(d,z=0)=>add(d,'hair',z),cue=(d,z=0)=>add(d,'fine',z,{accent:true}),shape=(d,z=0)=>{out(d,z);add(d,'ink',z+.5,{hide:true,stroke:false});};
 if(key==='grain'){
  out('M12 21V6',3);out('M12 7Q7 7 7 3Q11 3 12 7M12 11Q7 11 6.5 7Q11 7 12 11M12 15Q7 15 6.5 11Q11 11 12 15',2);
  out('M12 9Q17 9 17.5 5Q13 5 12 9M12 13Q17 13 17.5 9Q13 9 12 13',2);cue('M12 19Q16 19 18 15',1);if(!s)fine('M12 3V5M12 17Q17 17 17.5 13',2);if(l)hair('M7 20L10 18',1);
 }else if(key==='flour'){
  // Rectangular paper grocery bag: folded top, gusset and small grain mark.
  shape('M6 3H17L19 6V21H5V6Z',3);out('M5 6H19',2);fine('M16 6V20',2);
  cue('M10.5 15V10M10.5 12L8.5 10.5M10.5 13.5L12.5 11.5',1);
  if(!s)fine('M7.3 8.5H14V17H7.3ZM6 3L8 6',2);if(l)hair('M5 18L8 21M16 18L19 21',2);
 }else if(key==='catch'){
  shape('M3 12Q9 3 17 10L21 7V17L17 14Q9 21 3 12Z',3);shape(ellipse(7,11,0.6,0.6),1);cue('M11 8Q9 12 11 16',2);if(!s)fine('M12 7L14 4L16 8M12 17L15 19L16 16',4);if(l)hair('M13 10L15 12L13 14',2);
 }else if(key==='milk'){
  shape('M5.5 10L7 21H17L18.5 10Z',3);out('M6.5 9V7Q6.5 3 12 3Q17.5 3 17.5 7V9',4);shape(ellipse(12,10,6.5,1.7),2);cue('M8 14H16',1);if(!s)fine('M8 17L8.5 19M16 17L15.5 19',1);if(l)hair('M8 5Q12 3.5 16 5',3);
 }else if(key==='bread'){
  shape('M3.5 15Q3.5 7 12 6.5Q20.5 7 20.5 15Q20 19 12 19Q4 19 3.5 15Z',3);cue('M10.5 9L8 13',1);fine('M15.5 9.5L13 13.5',1);if(!s)fine('M5 15.5Q12 18 19 15.5',2);if(l)hair('M6.5 11.5L5.5 13.5M18 12L17 14',1);
 }else if(key==='provisions'){
  shape('M7 8Q3.5 13 5 19Q6 21 12 21Q18 21 19 19Q20.5 13 17 8Z',4);shape('M5.5 6.5Q12 3 18.5 6.5L18 10L15 9L12 10.5L9 9L6 10Z',2);cue('M6.5 8H17.5',1);if(!s)fine('M8 13V17M16 13V17',3);if(l)hair('M8 19Q12 20 16 19',3);
 }else if(key==='cheese'){
  // A quarter removed from the front-right: curved rind stops at the cut.
  out('M4 10V16Q4 21 12 21V15',4);
  out('M12 10V21M12 16H20V10',3);
  shape('M12 10H20A8 5 0 1 0 12 15Z',2);
  cue(ellipse(8,9,1.1,.7),1);if(!s){fine(ellipse(7,17,.7,.8),3);fine(ellipse(16,13,1,.7),1);}if(l)hair(ellipse(11,6.5,.7,.5),1);
 }else if(key==='boards'){
  shape('M3 17L17 13L21 15V18L7 22L3 20Z',6);shape('M3 12L17 8L21 10V13L7 17L3 15Z',4);shape('M3 7L17 3L21 5V8L7 12L3 10Z',2);out('M3 7L7 9L21 5M7 9V12',1);cue('M9 7L16 5',1);if(!s)fine('M3 12L7 14L21 10M3 17L7 19L21 15',3);if(l)hair('M9 12L16 10M9 17L16 15',3);
 }else if(key==='blocks'){
  shape('M4 10L9 5H20V16L15 21H4Z',3);out('M4 10H15L20 5M15 10V21',2);cue('M7 13H10',1);if(!s)fine('M6 18H12M17 12V16',1);if(l)hair('M10 7H16',2);
 }else if(key==='prepared'){
  shape('M3 14L3.5 10L6.5 9L8.5 12L7.5 16H4Z',3);shape('M9.5 14L10 10L13 9L15 12L14 16H10.5Z',3);shape('M16 14L16.5 10L19.5 9L21.5 12L20.5 16H17Z',3);cue('M11 12L13 11',2);if(!s)fine('M4.5 12L6.5 14M17.5 12L19.5 14',2);if(l)hair('M11.5 14H13M5 15H6M18 15H19',2);
 }else if(key==='hides'){
  shape('M8 3Q12 6 16 3L20 7L17 10Q15 14 20 18L17 21Q12 17 7 21L4 18Q9 14 7 10L4 7Z',3);cue('M12 8V15',1);if(!s)fine('M10 7Q12 8 14 7M9 17Q12 16 15 17',1);if(l)hair('M9 10Q10 13 9 15M15 10Q14 13 15 15',1);
 }else if(key==='yarn'){
  shape(ellipse(10.5,11,7.3,7.3),3);fine('M4 8Q11 7 15 16M6 5Q14 6 17.5 12',2);cue('M4 13Q10 10 15 7',1);out('M16 16Q13 21 19 21Q22 21 21 18',4);if(!s)fine('M5 16Q9 15 12 18M8 4Q10 5 12 7',2);if(l)hair('M7 8Q9 9 10 11M12 13L13.5 15',1);
 }else if(key==='clothing'){
  // A broad, short body under short sleeves; the neckline is part of the edge.
  shape('M7.5 5L3 8L4.8 11.8L6.5 10.6V20H17.5V10.6L19.2 11.8L21 8L16.5 5H14.5Q12 8.2 9.5 5Z',3);
  cue('M9.5 6.8Q12 9 14.5 6.8',1);if(!s)fine('M8 18H16M4.5 7.8L6 10M18 10L19.5 7.8',1);if(l)hair('M9 11V15.5M15 11V15.5',1);
 }else if(key==='leather'){
  out('M8 9V7Q8 3 12 3Q16 3 16 7V9',5);shape('M4 8H20V21H4Z',3);shape('M4 8H20V13Q12 18 4 13Z',2);shape('M10.5 13H13.5V17H10.5Z',0);cue('M12 14.5V15.5',0);if(!s)fine('M6 17V19H9M15 19H18V17',2);if(l)hair('M7 10H17',1);
 }else if(key==='woodwork'){
  // Finished cabinet: molded cornice, paired paneled doors and short feet.
  shape('M5 6.5H19V19.5H5Z',4);shape('M3.5 4.5H20.5V6.5H3.5Z',2);
  out('M12 7V19M6 19.5L5 21.5M18 19.5L19 21.5',2);cue('M10.7 12V14M13.3 12V14',1);
  if(!s)fine('M6.8 8.5H9.5V17.5H6.8ZM14.5 8.5H17.2V17.5H14.5Z',2);
  if(l)hair('M5 18.5H19M7.8 10.5Q9 12 7.8 14.5M15.5 10.5Q16.8 12 15.5 14.5',1);
 }else if(key==='manuscripts'){
  shape('M3 8Q8 6 12 9Q16 6 21 8V20Q16 18 12 21Q8 18 3 20Z',4);out('M12 9V21',2);out('M13 15L20 3',1);shape('M15 11Q13 4 21 3Q23 8 15 11Z',0);cue('M16 9L19 5',0);if(!s)fine('M5 11Q7 10 9 12M5 15Q7 14 9 16',2);if(l)hair('M15 16Q17 15 19 16',2);
 }else if(key==='meat'){
  // A T-bone steak after the owner's reference picture (29 October): kidney-shaped, broad above, bulging on the left,
  // notched low on the left and sweeping down to a lobe; the fat in a band all round (its upper left run is the key, the
  // rest where there is room); the bone a curved bar rising to the right and a long stem tapering to a point.
  shape('M7.75 3.79Q10.26 2.3 13.36 2.42Q16.45 2.53 18.19 3.9Q19.93 5.27 20.47 8.25Q21 11.22 20.47 14.35Q19.93 17.48 18.19 19.28Q16.45 21.08 14.52 21.36Q12.58 21.63 11.52 20.73Q10.45 19.83 9.78 18.11Q9.1 16.39 7.17 14.75Q5.23 13.1 4.17 11.22Q3.1 9.34 4.17 7.31Q5.23 5.27 7.75 3.79Z',2);
  shape('M7.4 10.2Q10.6 7.3 14.9 6.4Q15.6 6.3 15.4 6.9Q13.9 7.7 12.9 8.6Q13.9 13.2 14 18Q12.6 13.3 11.7 9.5Q9.7 10.1 7.7 10.8Q7.2 10.7 7.4 10.2Z',0);
  cue('M5.6 11.34Q4.72 9.74 5.6 8.01Q6.47 6.28 8.53 5.02Q10.59 3.76 13.13 3.86',1);
  if(!s)fine('M13.13 3.86Q15.67 3.95 17.1 5.12Q18.52 6.28 18.96 8.81Q19.4 11.34 18.96 14Q18.52 16.66 17.1 18.19Q15.67 19.72 14.08 19.96Q12.49 20.19 11.62 19.43Q10.75 18.66 10.2 17.2Q9.64 15.73 8.06 14.34Q6.47 12.94 5.6 11.34',1);
  if(l)hair('M8.4 12.6Q9.4 13 9.8 14M16.3 10.8Q17.1 11.8 17 13',1);
 }else if(key==='gems'){
  // Two cut stones: a brilliant seen from the side, a smaller one behind it; a pavilion facet is the key.
  shape('M15.5 13H19.5L21.5 15.5L17.5 20.5L13.5 15.5Z',3);shape('M6.5 4.5H14.5L18 8.5L10.5 19.5L3 8.5Z',1);out('M3 8.5H18',0);
  cue('M8.5 8.5L10.5 15.5',0);if(!s){fine('M6.5 4.5L8.5 8.5M14.5 4.5L12.5 8.5L10.5 19.5',0);fine('M13.5 15.5H21.5',2);}if(l)hair('M10.5 4.5L8.5 8.5M10.5 4.5L12.5 8.5',0);
 }else if(key==='dyestuff'){
  // A tied pouch of dye and a heap of it poured out in front; the heap's crest is the key, in the people's colour.
  shape('M8.5 8Q4 11.5 4.8 16.5Q5.6 20 10.5 20Q14.5 20 15.5 17Q16.6 12 12.5 8Z',3);shape('M8.5 8L7.2 5Q10.5 3.6 13.8 5L12.5 8Z',2);out('M8.2 8.1Q10.5 9.2 12.8 8.1',1);
  shape('M12 20.5Q13.6 15.6 16.8 15.4Q20 15.6 21.5 20.5Z',1);cue('M14 18.6Q16.8 16.8 19.6 18.6',0);if(!s)fine('M10.5 9L9.6 11.6M10.5 9L11.4 11.6',0);if(l)hair('M19.6 13.2L19.8 13.4M21 14.6L21.2 14.8',0);
 }else if(key==='mended'){
  // Short binding around the hammer handle, across the real break location.
  shape('M6.3 15.7L8.7 18.1L10.5 16.3L8.1 13.9Z',1);cue('M7.1 16.5L9.5 15.3',0);if(!s)fine('M8 17.3L10.1 16.1',0);
 }else if(key==='refitted'){
  // New wrapped grip beneath the retained blade and guard.
  shape('M10.1 16.3H13.9V19.6H10.1Z',.5);cue('M10.4 18.8L13.6 17.1',0);if(!s)fine('M10.5 17.1L13.5 18.8',0);
 }else if(key==='serviced'){
  // A coupling sleeve at the gear/crank joint, not a detached status dot.
  shape('M13.6 11.8L16.8 14.6L15 16.5L11.8 13.7Z',0);cue('M13.5 14.9L15.2 13.1',0);if(!s)fine('M14.5 15.6L16.2 13.8',0);
 }
 const D=o.culture&&H.DRESS[o.culture];return {els,tier,accent:o.ink||(D?D.accent:null),accentDark:D?D.accentDark:null};
}
module.exports={goods,parents,supports:o=>goods.includes(o.good),draw};
