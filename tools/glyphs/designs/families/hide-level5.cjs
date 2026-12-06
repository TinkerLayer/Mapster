'use strict';
// Requested level-5 design extension: a finishing bench with rolled leather and boots.
const n=x=>Math.round(x*100)/100,bough=['sylvan','fungal'];
function affine(d,a,b,c,e,dx,dy){const t=d.match(/[MLHVQZ]|-?\d*\.?\d+/g)||[];let i=0,x=0,y=0,start=[0,0],out='';const xy=(u,v)=>`${n(a*u+c*v+dx)} ${n(b*u+e*v+dy)} `;while(i<t.length){const cmd=t[i++];if(cmd==='Z'){out+='Z';[x,y]=start;continue;}if(cmd==='H'){x=+t[i++];out+='L'+xy(x,y);continue;}if(cmd==='V'){y=+t[i++];out+='L'+xy(x,y);continue;}out+=cmd;if(cmd==='Q')out+=xy(+t[i++],+t[i++]);x=+t[i++];y=+t[i++];if(cmd==='M')start=[x,y];out+=xy(x,y);}return out;}
function rough(d,o,H){if(o.adv!=='primitive')return d;const P=H.pen((x,y)=>{let h=2166136261;for(const c of [o.family,o.culture,o.level,n(x),n(y)].join('|')){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return [((h&65535)/65535-.5)*.12,((h>>>16)/65535-.5)*.12];}),t=d.match(/[MLHVQZ]|-?\d*\.?\d+/g)||[];let i=0;while(i<t.length){const c=t[i++];if(c==='M'||c==='L')P[c](+t[i++],+t[i++]);else if(c==='H'||c==='V')P[c](+t[i++]);else if(c==='Q')P.Q(+t[i++],+t[i++],+t[i++],+t[i++]);else if(c==='Z')P.Z();}return P.d;}
function draw(o,H){
 const els=[],s=o.tier==='s',large=o.tier==='l',c=o.culture,add=(d,w='ink',opt={})=>{if(d)els.push({d:opt.rough?rough(d,o,H):d,w:H.W[w],accent:false,fill:null,stroke:true,depth:0,...opt});},out=(d,z=0)=>add(d,'ink',{rough:true,depth:z}),line=(d,z=0)=>add(d,'ink',{depth:z}),fine=(d,z=0)=>add(d,'fine',{depth:z}),mask=(d,z=0)=>add(d,'ink',{hide:true,stroke:false,depth:z}),key=(d,z=0)=>add(d,'fine',{accent:true,depth:z});
 const T=d=>affine(d,.91,0,0,.91,1.08,-.52);
 const small='M10 5.5H14L14 7L17.6 6Q14.4 11 17.8 16L15.8 18Q12 15.7 8.2 18L6.2 16Q9.6 11 6.4 6L10 7Z';
 const full='M10.4 5.1H13.6V6.7Q14.7 7.5 17.1 5.9L18.4 8.1L15.8 10Q14.5 12.5 16 14.2L18 16Q17.6 18.2 16 18.4L13.7 16.7L12.6 18.6Q12 19 11.4 18.6L10.3 16.7L8 18.4Q6.4 18.2 6 16L8 14.2Q9.5 12.5 8.2 10L5.6 8.1L6.9 5.9Q9.3 7.5 10.4 6.7Z';
 const skin=T(large?full:small);out(skin,2);mask(skin,3);
 if(c==='desert'){
  line(T(s?'M6.4 6L4.5 4.2M17.6 6L19.5 4.2':'M6.9 5.9L4.6 4M17.1 5.9L19.4 4M6 16L4.1 18.4M18 16L19.9 18.4'),5);
  if(!s)out(T('M4.6 3.3V5M19.4 3.3V5M4.1 17.7V19.4M19.9 17.7V19.4'),6);
 }else{
  out(bough.includes(c)?'M4.2 18.2Q4.8 10 4.2 2.9Q12 2.3 19.8 2.9Q19.2 10 19.8 18.2':'M4.2 18.2V2.9H19.8V18.2',6);
  if(c==='marsh')line(T('M10.4 5.1')+'L10.54 2.9'+T('M13.6 5.1')+'L13.46 2.9',5);
  else line(T(s?'M6.4 6':'M6.9 5.9')+'L4.2 4'+T(s?'M17.6 6':'M17.1 5.9')+'L19.8 4'+(!s?T('M6 16')+'L4.2 17'+T('M18 16')+'L19.8 17':''),5);
  if(large)out('M4.2 6.1L7.4 2.9M19.8 6.1L16.6 2.9',6);
 }
 if(!s)key(T('M10.2 10.4Q11.2 9.7 12.5 10.4'),1);
 // A leather scroll lies on the finishing bench, its visible end curls inward.
 const scroll=!large?'M5.3 17.9H13.6Q17 19.4 13.6 20.9H5.3Q3.8 19.4 5.3 17.9Z':'M5.3 17.9H13.3Q15.3 17.9 15.3 19.4Q15.3 20.9 13.3 20.9H5.3Q3.8 19.4 5.3 17.9Z';
 out(scroll,0);mask(scroll,1);
 line(!large?'M13.6 17.9Q10.8 19.4 13.6 20.9':'M13.3 17.9Q11.3 17.9 11.3 19.4Q11.3 20.9 13.3 20.9',0);
 if(large)fine('M13.3 20Q12.2 20 12.2 19.4Q12.2 18.8 13.2 18.8Q14 18.8 14 19.4',0);
 if(s){out('M3.3 21.2H20.7M4.7 21.2V22M19.3 21.2V22',1);}
 else{
  out('M3.3 21.2H21.7M4.7 21.2V22.4M20.3 21.2V22.4',5);
  const boot='M17 15.4H19.4V18.8Q21.2 18.8 21.3 20.1V21H16.4V19.6L17 18.8Z';out(boot,0);mask(boot,1);
  if(large){fine('M17 16.5H19.4M16.5 20.3H21.1',0);if(o.adv==='advanced')fine('M17.6 17.5H18.8',0);}
 }
 return {els,tier:o.tier,accent:H.DRESS[c].accent};
}
module.exports={draw};
