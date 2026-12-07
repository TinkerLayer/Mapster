'use strict';
// CG011 R1: refined owner reference — cargo wagon, exposed ship and working fishing boat.
const families=['C06','C07','F03'],n=x=>Math.round(x*100)/100;
const circle=(x,y,r)=>`M${n(x-r)} ${y}Q${n(x-r)} ${n(y-r)} ${x} ${n(y-r)}Q${n(x+r)} ${n(y-r)} ${n(x+r)} ${y}Q${n(x+r)} ${n(y+r)} ${x} ${n(y+r)}Q${n(x-r)} ${n(y+r)} ${n(x-r)} ${y}`;
function rough(d,o,H){if(o.adv!=='primitive')return d;const p=H.pen((x,y)=>{let h=2166136261;for(const c of [o.family,o.culture,o.level,x,y].join('|')){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return [((h&65535)/65535-.5)*.1,((h>>>16)/65535-.5)*.1];}),t=d.match(/[MLHVQZ]|-?\d*\.?\d+/g)||[];let i=0;while(i<t.length){const c=t[i++];if(c==='M'||c==='L')p[c](+t[i++],+t[i++]);else if(c==='H'||c==='V')p[c](+t[i++]);else if(c==='Q')p.Q(+t[i++],+t[i++],+t[i++],+t[i++]);else if(c==='Z')p.Z();}return p.d;}
function pen(o,H){const els=[],s=o.tier==='s',large=o.tier==='l',add=(d,w,z,opt={})=>{if(d)els.push({d,w:H.W[w],depth:z,accent:false,fill:null,stroke:true,...opt});};return {els,s,large,out:(d,z=0)=>add(rough(d,o,H),'ink',z),line:(d,z=0)=>add(d,'ink',z),fine:(d,z=0)=>add(d,'fine',z),key:(d,z=0)=>add(d,'fine',z,{accent:true}),mask:(d,z=0)=>add(d,'ink',z,{hide:true,stroke:false}),float:(d,z=0)=>add(d,'fine',z,{fill:'accent'}),solid:(d,z=0)=>add(d,'ink',z,{fill:'ink',stroke:false}),detail:(d,z=0)=>{if(large&&o.adv!=='primitive')add(d,'hair',z);},worked:(d,z=0)=>{if(large&&o.adv==='advanced')add(d,'fine',z);},result:()=>({els,tier:o.tier,accent:H.DRESS[o.culture].accent})};}
function box(p,x,y,w,h,c,z=2){const d=`M${x} ${y}H${n(x+w)}V${n(y+h)}H${x}Z`;p.out(d,z);p.mask(d,z+.5);if(p.large)p.detail(c==='fungal'||c==='marsh'?`M${n(x+.8)} ${n(y+h*.5)}H${n(x+w-.8)}`:`M${n(x+.8)} ${n(y+.8)}L${n(x+w-.8)} ${n(y+h-.8)}`,Math.max(0,z-.2));}

const arc=(x,y,r)=>'M'+n(x-r)+' '+y+'A'+r+' '+r+' 0 1 1 '+n(x+r)+' '+y+'A'+r+' '+r+' 0 1 1 '+n(x-r)+' '+y;
function wheel(p,x,y,r){const d=arc(x,y,r)+'Z';p.line(d,0);p.mask(d,.5);if(!p.s)p.fine('M'+n(x-r+.35)+' '+y+'H'+n(x+r-.35)+'M'+x+' '+n(y-r+.35)+'V'+n(y+r-.35),0);if(p.large)p.detail('M'+n(x-r*.65)+' '+n(y-r*.65)+'L'+n(x+r*.65)+' '+n(y+r*.65)+'M'+n(x-r*.65)+' '+n(y+r*.65)+'L'+n(x+r*.65)+' '+n(y-r*.65),0);}
function barrel(p,x,y,w,h,c){const d='M'+x+' '+y+'Q'+n(x-.8)+' '+n(y+h/2)+' '+x+' '+n(y+h)+'H'+n(x+w)+'Q'+n(x+w+.8)+' '+n(y+h/2)+' '+n(x+w)+' '+y+'Z';p.out(d,3);p.mask(d,3.5);if(!p.s)p.fine('M'+x+' '+n(y+.9)+'H'+n(x+w)+'M'+x+' '+n(y+h-.9)+'H'+n(x+w),2);if(p.large)p.detail('M'+n(x+w*.45)+' '+n(y+.8)+'V'+n(y+h-.8),2);}
function load(p,o){const l=o.level,c=o.culture;if(l===1)return;if(l===2){box(p,11,8,6.8,5.7,c,3);return;}box(p,5.5,9.3,5.8,5.3,c,4);if(!p.s)box(p,8.5,5.3,6,4,c,4);barrel(p,16,8.4,3.5,6.2,c);}
function canopy(p,o){const c=o.culture,angular=c==='mountain'||c==='infernal',d=angular?'M4.5 14V6.2L6.5 3.8H19L21 6.2V14Z':'M4.5 14V7Q4.5 3.5 7 3.5H18.5Q21 3.5 21 7V14Z';p.out(d,4);p.mask(d,5);if(!p.s)p.fine('M10 4Q12 5.2 12 8V13.8',3);if(p.large){p.detail('M7 3.5Q3.8 8.7 7 14Q10.2 8.7 7 3.5M15.5 4Q17.3 5.2 17.3 8V13.8',3);p.out('M17.3 14V10.6H19.4V14',2);p.key('M18.4 11.4V13.3',2);}}
function cart(p,o){const l=o.level,c=o.culture,x=l===1?10.5:l===2?7.4:4.3,y=l===1?13.4:l===2?13.7:14.6,b=l===1?17:l===2?17.8:18;
 if(l===5)canopy(p,o);else load(p,o);
 p.out('M'+n(x+1)+' '+n(b-.2)+'L2.1 '+(l===1?12.9:14.5),6);if(p.large&&l===1)p.out('M11.5 15.9L2.2 12',6);
 const d=c==='sylvan'||c==='fungal'?'M'+x+' '+y+'Q13 '+n(y+.8)+' 21 '+y+'L20 '+b+'Q13 '+n(b-.5)+' '+n(x+1)+' '+b+'Z':'M'+x+' '+y+'H21V'+b+'H'+x+'Z';p.out(d,2);p.mask(d,2.5);
 wheel(p,l===1?18:l===2?8.5:6.4,20,l===1?2.55:l===2?1.8:2.3);if(l>1)wheel(p,18.4,20,2.6);else p.out('M11.4 17V20.4',4);
 if(l===4){p.out('M4.3 11.9H21M4.3 10.9V18M12.4 11.9V18M21 10.9V18',1);if(p.large)p.fine('M4.3 13.2H21',1);}
 if(!p.s)p.key('M'+12.4+' '+n((y+b)/2)+'H15.4',1);if(p.large){p.detail('M'+n(Math.max(x+3,9.4))+' '+n(b-.9)+'H18.4',1);if(['mountain','infernal'].includes(c))p.detail('M'+n(x+1.6)+' '+y+'V'+b+'M19.3 '+y+'V'+b,1);if(c==='fungal')p.detail('M17 '+y+'V'+b,1);}
}
function sledge(p,o){const l=o.level,x=l===1?10:4.3;if(l===5)canopy(p,o);else load(p,o);const d='M'+x+' 14.6H21V18H'+x+'Z';p.out(d,2);p.mask(d,2.5);p.out('M'+n(x+1.8)+' 18V21M18.5 18V21M2.3 19.3Q2.3 22 5.7 22H19.6Q21.8 22 22 20',4);if(l===4)p.out('M4.3 11.9H21M4.3 11V18M12.4 11.9V18M21 11V18',1);if(!p.s)p.key('M'+n(x+1.5)+' 16.3H'+n(x+4.8),1);if(p.large)p.detail('M'+n(x+1.5)+' 17.1H20',1);}
function barge(p,o){const l=o.level,x=l===1?8:2.6;if(l===5)canopy(p,o);else load(p,o);const d='M'+x+' 15H21.4L19.2 19.6Q12 22 '+n(x+2.6)+' 19.6Z';p.out(d,1);p.mask(d,2);p.out('M'+n(x+1)+' 15L'+n(x-.8)+' 8',4);if(l===4)p.out('M3.7 12H20.4M3.7 10.8V15M20.4 10.8V15',0);if(!p.s)p.key('M'+n(x+3)+' 18.7H'+n(x+6),0);p.fine('M4.1 22H19.7',4);if(p.large)p.detail('M'+n(x+2)+' 17Q12 19.8 20.1 17',0);}
function porter(p,o){const l=o.level,x=[0,6.6,5.4,4.1,3.4,2.8][l],y=[0,10.7,9.1,7.8,5.7,3.9][l],r=11.4;
 // Leaning body, a separated head and the load's attached brow strap.
 p.solid('M14.3 9.1L16.2 10.2L14.9 15.5L18.6 18.2L20.3 22H18.6L16.8 19.2L13.4 17L10.3 22H8.4L11.6 15.1L12.7 10.2Z',3);
 p.solid(circle(16.6,6.4,1.7)+'Z',1);p.line('M15.9 10.5L19.3 13.2L21.1 12.1',2);
 const d=l<4?`M${x} ${y}H${r}V16.4H${x}Z`:p.s?`M${x} 16.4Q${n(x-1)} ${y} 7.2 ${y}Q11.4 ${y} 11.4 ${n(y+2.7)}V16.4Z`:`M${x} 16.4V${n(y+2.7)}Q${x} ${y} 7.2 ${y}Q11.4 ${y} 11.4 ${n(y+2.7)}V16.4Z`;
 p.out(d,0);p.mask(d,.5);p.line(`M10.4 ${n(y+1)}L16.4 4.7`,2);
 if(!p.s)p.key(`M${n(x+.6)} 13.2H10.7`,0);if(p.large){p.detail(`M${n(x+1.8)} ${n(y+1.2)}V15.7M9.4 ${n(y+1.2)}V15.7`,0);if(l>=3)p.out(`M${x} 16.4V18H11.7`,1);if(l===5)p.detail('M4.6 10.7H10.5',0);}
}
function camel(p,o){const l=o.level,top=[0,11.5,10.1,8.6,6.9,5.1][l],left=l===1?13.5:11.5;
 const d=p.s?'M2.5 6L5.7 6L7.7 12.3Q9.8 15 13 14.4H19.3Q21.2 14.4 21 17L20.4 21.8H18.6L17.9 17.8H12.6L11.6 21.8H9.8L10.6 16.6Q6.4 16 5.4 12.4L4 8.8H2.5Z':'M2.5 6L4.1 4.9L6.2 5.5Q7.4 6.1 7.5 8.5L8.7 11.7Q9.7 13.4 12.4 13.4H19Q21.5 13.5 21.3 16.8L20.7 18L21.5 21.8H19.4L18.4 17.8H13.6L12.2 21.8H10.3L11.1 16.4Q7.4 16 6 12.6L4.6 8.6H2.5Z';
 p.out(d,3);p.mask(d,4);const load=l<4?`M${left} ${top}H20.2V16.1H${left}Z`:`M${left} 16.1V${n(top+2.5)}Q15.8 ${n(top-1)} 20.2 ${n(top+2.5)}V16.1Z`;p.out(load,0);p.mask(load,1);
 if(!p.s)p.key(`M15.5 ${n(top+1)}V15.3`,0);if(p.large){p.out('M5.1 5.1V3.7L6.2 5.5M21.1 14.9Q22.9 15.8 22 18',2);p.detail('M3.5 6.7H4',1);if(l>=3)box(p,12.2,n(top-(l===3?2.7:1.95)),7.3,2.7,'desert',0);if(l===5)p.detail('M12.4 12.4H19.3',0);}
}
function freight(p,o){if(o.culture==='northern')sledge(p,o);else if(o.culture==='marsh')barge(p,o);else if(o.culture==='tropical')porter(p,o);else if(o.culture==='desert')camel(p,o);else cart(p,o);}

function hull(p,o,x,r,y,b){const c=o.culture,flat=c==='marsh',curled=c==='northern',dug=c==='tropical'||c==='fungal'||c==='sylvan',mid=n((x+r)/2),d=flat?'M'+x+' '+y+'H'+r+'L'+n(r-1.7)+' '+b+'H'+n(x+1.7)+'Z':curled&&!p.s?'M'+x+' '+n(y-1.5)+'L'+n(x+1.3)+' '+y+'Q'+mid+' '+n(y+1.5)+' '+n(r-1.3)+' '+y+'L'+r+' '+n(y-1.5)+'Q'+n(r-1)+' '+n(b+1)+' '+mid+' '+b+'Q'+n(x+1)+' '+n(b+1)+' '+x+' '+n(y-1.5)+'Z':'M'+x+' '+y+'Q'+mid+' '+n(y+(dug?.9:.5))+' '+r+' '+y+'Q'+n(r-1.3)+' '+n(b+.8)+' '+mid+' '+b+'Q'+n(x+1.3)+' '+n(b+.8)+' '+x+' '+y+'Z';
 p.out(d,2);p.mask(d,3);if(!p.s)p.key('M'+n(x+2)+' '+n(y+1.5)+'Q'+mid+' '+n(b+.1)+' '+n(r-2)+' '+n(y+1.5),1);if(p.large){p.detail('M'+n(x+2.7)+' '+n(y+2.3)+'Q'+mid+' '+n(b+.6)+' '+n(r-2.7)+' '+n(y+2.3),1);if(c==='desert')p.detail('M'+n(x+4)+' '+n(y+.6)+'L'+n(x+4.5)+' '+n(y+2)+'M'+n(r-4)+' '+n(y+.6)+'L'+n(r-4.5)+' '+n(y+2),1);}
}
function stands(p,o){for(const x of [6.6,17.4]){p.out('M'+n(x-1.8)+' 22L'+x+' 18.7L'+n(x+1.8)+' 22',5);if(!p.s)p.out('M'+n(x-2.6)+' 22H'+n(x+2.6)+'M'+x+' 18.7V22',5);}if(p.large&&['mountain','holy','dark','infernal'].includes(o.culture))p.detail('M3.5 22.6H20.5',6);}
function sail(p,o,x,top,w,bottom){const c=o.culture,lateen=c==='desert'||c==='tropical',d=lateen?'M'+x+' '+top+'L'+n(x+w)+' '+bottom+'H'+x+'Z':'M'+x+' '+top+'H'+n(x+w-.8)+'Q'+n(x+w-.3)+' '+n((top+bottom)/2)+' '+n(x+w)+' '+bottom+'Q'+n(x+w/2)+' '+n(bottom-.8)+' '+x+' '+bottom+'Z';p.out(d,4);p.mask(d,4.5);if(p.large){p.detail(lateen?'M'+n(x+.8)+' '+n(top+3)+'L'+n(x+w-1)+' '+n(bottom-.8):'M'+n(x+1.2)+' '+n(top+.5)+'Q'+n(x+1.6)+' '+n(top+2.3)+' '+n(x+1.6)+' '+n(top+3.6),3);if(c==='northern')p.detail('M'+n(x+w*.6)+' '+n(top+.4)+'Q'+n(x+w*.65)+' '+n((top+bottom)/2)+' '+n(x+w*.75)+' '+n(bottom-.4),3);}}
function stairs(p){if(p.s){p.out('M20 18.8L22 22H20',6);return;}p.out('M19.7 18.7H20.4V19.8H21.2V20.9H22V22H19.7Z',6);if(p.large)p.detail('M19.7 19.8H20.4M19.7 20.9H21.2',5);}
function shipyard(p,o){const l=o.level;stands(p,o);hull(p,o,l===1?4:2.8,l===1?20:21.2,15.3,19.2);
 if(l===1){if(p.s)p.out('M11 5.2L15 8.5M13 6.85L8.2 12.5',0);else{const d='M12.2 4.2L15.7 7.1L14.5 8.6L11 5.7Z';p.out('M12.2 6.7L7.6 12.1L8.6 13L13.25 7.55Z',1);p.out(d,0);p.mask(d,.5);}}
 if(l===2)p.out('M12 15.3V3.4M7.4 7H16.6',4);
 if(l===3){p.out('M11.7 15.3V3.2M7.5 5.4H16.9',1);sail(p,o,8.2,5.5,7.9,14.9);if(!p.s)p.out('M8.2 5.5L5.3 15.3M16.1 5.5L19.2 15.3',6);}
 if(l===4){p.out('M11.5 15.3V2.8M6.2 4.5H18.4',1);sail(p,o,6.8,4.7,11,14.9);stairs(p);}
 if(l===5){for(const [x,y,w] of [[7.8,4.9,5.7],[15.2,4.2,5.7]]){p.out('M'+x+' 15.3V'+n(y-1.7),3);if(!p.s)p.out('M'+n(x-.7)+' '+n(y-.2)+'H'+n(x+w),5);sail(p,o,x,y,w,14.5);}stairs(p);}
 if(o.method)p.out('M5.8 17.5L3.3 22M18.2 17.5L20.7 22',4);
 if(p.large&&l>=4)p.worked('M10.1 20.5H14.1',4);
}
function fish(p,x,y,k=1,eye=true){const X=v=>n(x+v*k),Y=v=>n(y+v*k),d='M'+X(-3.3)+' '+y+'Q'+x+' '+Y(-2.4)+' '+X(3.3)+' '+y+'Q'+x+' '+Y(2.4)+' '+X(-3.3)+' '+y+'L'+X(-5)+' '+Y(-1.6)+'V'+Y(1.6)+'Z';p.out(d,0);p.mask(d,.5);if(p.large&&eye){p.fine('M'+X(1.1)+' '+Y(-.8)+'Q'+X(.5)+' '+y+' '+X(1.1)+' '+Y(.8),0);p.solid(arc(X(2),Y(-.2),.18)+'Z',0);}}
function waves(p,y=21.1,x=3,r=16){p.fine('M'+x+' '+y+'Q'+n(x+1.5)+' '+n(y+1.1)+' '+n(x+3)+' '+y+'Q'+n(x+4.5)+' '+n(y+1.1)+' '+n(x+6)+' '+y,8);if(p.large&&r>x+10)p.detail('M'+n(x+8)+' '+y+'Q'+n(x+9.5)+' '+n(y+1.1)+' '+n(x+11)+' '+y,8);}
function hook(p,x,top,bottom){p.line('M'+x+' '+top+'V'+bottom,4);p.out('M'+x+' '+bottom+'Q'+x+' '+n(bottom+1.6)+' '+n(x-1.1)+' '+n(bottom+1.6)+'Q'+n(x-2.2)+' '+n(bottom+1.6)+' '+n(x-2.2)+' '+n(bottom+.5),3);}
function oar(p){const d='M4.2 20.7L5.6 22L8.4 18.7L7 17.4Z';p.out('M7.7 18.1L13.5 10.7',4);p.out(d,0);p.mask(d,1);}
function creel(p){const d='M18 17.4H21.5L22 21.5Q19.7 22.4 17.5 21.5Z';p.out(d,0);p.mask(d,1);p.out('M18 17.4Q19.7 15.3 21.5 17.4',0);if(!p.s)p.key('M17.72 19.7H21.78',0);if(p.large)p.detail('M18.7 18.2L18.4 21M20.7 18.2L21 21M17.9 18.5H21.6',0);}
function landing(p){p.out('M2.8 19.9H13.8M4 19.9V22M12.6 19.9V22M4 22L12.6 19.9M12.6 22L4 19.9',7);}
function net(p,o){const l=o.level,d='M13.4 15.8Q18 19.3 22 17.6L21.3 21.7Q15.3 22.7 13.4 15.8Z';p.out(d,4);if(!p.s){p.fine('M15.2 17L16.7 21.4M18.2 18.3L19.4 21.9M21 18.1L21.4 20.2',4);fish(p,18.3,20,.5,false);}if(p.large){p.detail('M14.4 18.6Q18.6 21.8 21.6 19.4M15.1 20Q18.6 22.1 21.4 20.6',4);}
 const floats=p.s?(o.method?[[13.4,15.8]]:[[13.4,15.8],[22,17.6]]):[[13.4,15.8],[17.4,18],[22,17.6],[21.3,21.7]];
 for(const [x,y]of (p.large||p.s?floats:floats.slice(0,3)))p.float(arc(x,y,p.s?.48:.42)+'Z',0);
}
function fishing(p,o){const l=o.level;if(l===1){p.out('M5 10.1L18 4',4);p.key('M3 11L5 10.1',4);hook(p,18,4,15.7);fish(p,17.5,21,.65);if(!o.method)waves(p,17,3,10);}
 else if(l===2){hull(p,o,3,17.3,14.4,18.9);oar(p);p.out('M9 14.8L21 5.3',4);hook(p,21,5.3,17.5);if(!o.method)waves(p,21.8,9,16);}
 else if(l===3){hull(p,o,2.8,17.3,14.8,19.2);oar(p);p.out('M11.7 14.8V5.1M11.7 5.1L6.5 14.8',5);creel(p);if(!o.method)waves(p,21.8,8.5,16);}
 else {hull(p,o,2.8,15.7,14.7,18.8);p.out('M8.8 14.7V3.2',3);if(l===4)p.out('M8.8 4.3L3.8 14.7M8.8 4.3L14.4 14.7',5);else sail(p,o,8.8,4.3,5.5,14.4);net(p,o);if(!o.method)waves(p,21.3,3,11);}
 if(o.method)landing(p);
}
function draw(o,H){const p=pen(o,H);if(o.family==='C06')freight(p,o);else if(o.family==='C07')shipyard(p,o);else fishing(p,o);return p.result();}
module.exports={families,supports:o=>families.includes(o.family),draw};
