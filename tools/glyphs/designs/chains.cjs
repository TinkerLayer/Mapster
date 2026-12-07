'use strict';
// CG027 composes complete, unchanged node SVGs. No glyph is redrawn here.
// P008 (production chains): a chain of works is drawn as its rows of steps: the goods won stacked in a column, each work
// with every good it takes stacked before it (the main one lowest) and the fuel it burns small below it, and after each work
// the good it makes; the last good made stands for what the place has at the end where it is that good or a form of it. One
// symbol a good: the forms Codex's library once drew in a good's place are the good's own symbol now, by the engine's aliases.
// Repairs, fuel and the service chains are drawn as before (layoutLine).
const n=v=>Math.round(v*100)/100,esc=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(36);};
function create(G,DATA,catalogue){
 const chains=Object.fromEntries(DATA.chains.map(c=>[c.key,c])),families=Object.fromEntries(catalogue.families.map(f=>[f.id,f])),titles=Object.fromEntries(catalogue.chains.map(c=>[c.key,c.title])),cache=new Map();
 const parts=DATA.goodParts||{},aliases=DATA.goodAliases||{};
 // (a good and what it stands for: itself, the good it is a form of, or the good its alias draws)
 const ofGood=k=>{const seen=[];let g=k;while(g&&!seen.includes(g)){seen.push(g);g=aliases[g]||parts[g];}return seen;};
 const bounds=(s,px)=>{let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;for(const e of s.els){if(e.hide||e.stroke===false&&!e.fill)continue;const r=e.stroke===false?0:G.unitWidth(e.w,s.tier,px)/2;for(const sub of G.flatten(e.d))for(const [x,y]of sub.pts){x0=Math.min(x0,x-r);y0=Math.min(y0,y-r);x1=Math.max(x1,x+r);y1=Math.max(y1,y+r);}}return {x0,y0,x1,y1};};
 function options(o){
  const C=chains[o.chain],D=G.DRESS[o.culture],px=o.px||24,mode=o.mode||'page',paper=o.paper==='dark'?'dark':'light',adv=o.adv||(C&&C.adv)||'civilized';
  if(!C||!D)throw Error('no chain symbol for '+JSON.stringify({chain:o.chain,culture:o.culture}));
  if(!Number.isFinite(px)||px<=0||!['page','mono','share','fill'].includes(mode)||!G.ADV.includes(adv))throw Error('invalid chain display options');
  if(o.maxWidth!=null&&(!Number.isFinite(o.maxWidth)||o.maxWidth<=0))throw Error('invalid chain maximum width');
  if(o.chain==='repair'&&o.good&&!['tools','arms','engines'].includes(o.good))throw Error('invalid repair branch');
  return {C,D,px,mode,paper,adv};
 }
 // (a building's node and a good's node, as the engine draws them; size: the share of a node's box it is drawn in)
 function workNode(o,adv,px,mode,paper,normalizations,key,family,kind='work'){
  const F=families[family];if(!F||!F.advancements.includes(adv))throw Error('unsupported chain advancement for '+family+': '+adv);
  const requested=(o.levels||{})[key]==null?1:Number(o.levels[key]);if(!Number.isFinite(requested))throw Error('invalid chain level for '+key);
  const level=Math.max(1,Math.min(F.maxLevel,Math.floor(requested))),method=(o.methods||{})[key]||null,tier=G.tierOf(px);
  if(level!==requested)normalizations.push({key,family,requested,level,reason:'catalogue level range'});
  if(method){const way=G.WAYS[o.culture+'|'+method];if(!way||!way.families.includes(family)||level<way.from)throw Error('unsupported chain method for '+key+': '+method);}
  return {kind,key,family,input:{family,culture:o.culture,level,adv,method,px,mode,paper},s:G.drawOf({family,culture:o.culture,level,adv,method,tier}),size:1};
 }
 function goodNode(o,px,mode,paper,key,kind,size=1){const gpx=px*size;return {kind,key,input:{good:key,culture:o.culture,px:size===1?px:n(gpx),mode,paper},s:G.drawGood({good:key,culture:o.culture,tier:G.tierOf(gpx)}),size};}
 // The chains as before: one line of nodes, wrapped where it is wider than maxWidth (repairs, fuel, the service chains).
 function layoutLine(o){
  const {C,px,mode,paper,adv}=options(o),tier=G.tierOf(px),nodes=[],service=!!C.serves.length,normalizations=[],resolvedGood=o.chain==='repair'?(o.good||'tools'):null;
  const work=(key,family,kind='work')=>nodes.push(workNode(o,adv,px,mode,paper,normalizations,key,family,kind));
  const good=(key,kind)=>nodes.push(goodNode(o,px,mode,paper,key,kind));
  if(service)for(const sv of C.serves)work(sv.key,sv.family);
  else C.steps.forEach((st,i)=>{if(st.won)good(st.won,'won');else if(st.work){if(i===0)good(st.from,'from');work(st.work,st.family);}else if(st.use)good(resolvedGood&&(st.or||[]).includes(resolvedGood)?resolvedGood:st.use,'use');});
  if(C.store)work(C.store.key,C.store.family,'store');
  const pad=Math.max(1.2,1.5*24/px),gap=service?Math.max(5,6*24/px):Math.max(8,12*24/px),rowGap=service?Math.max(8,8*24/px):Math.max(12,10*24/px),natural=2*pad+nodes.length*24+(nodes.length-1)*gap;
  // The return route needs a straight approach longer than its arrowhead.
  const wrapped=o.maxWidth!=null&&natural*px/24>o.maxWidth+.01,margin=wrapped&&!service?Math.max(7,14*24/px):0;
  const columns=wrapped?Math.min(nodes.length,Math.floor((o.maxWidth*24/px-2*pad-2*margin+gap)/(24+gap))):nodes.length;
  if(columns<1)throw Error('chain column must fit at least one node and its connectors');
  let row=0,col=0;nodes.forEach((node,i)=>{if(col>=columns||node.kind==='use'&&C.store&&columns>=2&&col===columns-1){row++;col=0;}node.row=row;node.col=col++;node.bounds=bounds(node.s,px);});
  const rows=row+1,usedColumns=Math.max(...nodes.map(nd=>nd.col))+1,contentWidth=usedColumns*24+(usedColumns-1)*gap,width=2*(pad+margin)+contentWidth,height=2*pad+rows*24+(rows-1)*rowGap;
  for(const node of nodes){const b=node.bounds;node.slotX=pad+margin+node.col*(24+gap);node.slotY=pad+node.row*(24+rowGap);node.x=node.slotX+12-(b.x0+b.x1)/2;node.y=node.slotY+12-(b.y0+b.y1)/2;node.paintBox={x0:node.x+b.x0,y0:node.y+b.y0,x1:node.x+b.x1,y1:node.y+b.y1};}
  const links=[],clear=1.5*24/px,headLength=Math.max(2.6,3.2*24/px),headHalf=Math.max(1.7,2*24/px);
  if(!service)for(let i=1;i<nodes.length;i++){const a=nodes[i-1],b=nodes[i];if(b.kind==='store')continue;const x0=a.slotX+24+clear,y0=a.slotY+12,x1=b.slotX-clear,y1=b.slotY+12,kind=a.kind==='won'?'extraction':b.kind==='use'?'output':'processing';let points;
   if(a.row===b.row)points=[[x0,y0],[x1,y1]];
   else {const right=pad+margin+contentWidth+margin/2,left=pad+margin/2,middle=a.slotY+24+rowGap/2;points=[[x0,y0],[right,y0],[right,middle],[left,middle],[left,y1],[x1,y1]];}
   links.push({from:i-1,to:i,kind,points,headLength,headHalf,wrapped:a.row!==b.row});
  }
  const separators=[];const store=nodes.find(nd=>nd.kind==='store');if(store){const i=nodes.indexOf(store),prev=nodes[i-1],x=prev.row===store.row?(prev.slotX+24+store.slotX)/2:store.slotX-margin/2;separators.push({kind:'storage',before:i,x,y0:store.slotY+5,y1:store.slotY+19});}
  return {chain:o.chain,culture:o.culture,title:titles[o.chain]||o.chain,adv,px,tier,mode,paper,service,repairGood:resolvedGood,nodes,links,separators,normalizations,pad,gap,rowGap,columns:usedColumns,rows,wrapped,width,height,widthPx:n(width*px/24),heightPx:n(height*px/24),maxWidth:o.maxWidth||null};
 }
 // A chain of works (P008): its rows, each a line of columns. A column is the goods a work takes (the main one lowest, on the
 // row's line, the others above it), a work (its fuel small below it), or a good made. A row too wide for maxWidth goes on in
 // lines below it, the arrow that crosses taking the return route.
 function layoutWorks(o){
  const {C,px,mode,paper,adv}=options(o),tier=G.tierOf(px),normalizations=[],nodes=[],cols=[],fuelSize=Math.max(14,px*2/3)/px;
  const add=node=>{node.index=nodes.length;nodes.push(node);return node;};
  // (columns of each row: {nodes: [main, ...above], work?, fuel: [...]}; an arrow from each input node to its work)
  const rowsOf=C.rows.map((steps,r)=>{
   const col=[],arrows=[];let inputs=null,prev=null;
   const won=steps.filter(s=>s.won);
   if(won.length){inputs={nodes:won.map(s=>add(goodNode(o,px,mode,paper,s.won,'won'))),row:r};col.push(inputs);}
   const works=steps.filter(s=>s.work),use=steps.find(s=>s.use);
   works.forEach((st,i)=>{
    if(!inputs){inputs={nodes:[add(goodNode(o,px,mode,paper,st.from,'from'))],row:r};col.push(inputs);}
    for(const k of st.also||[])inputs.nodes.push(add(goodNode(o,px,mode,paper,k,'also')));
    const w=add(workNode(o,adv,px,mode,paper,normalizations,st.work,st.family)),fuel=(st.fuel||[]).map(k=>add(goodNode(o,px,mode,paper,k,'fuel',fuelSize)));
    col.push({nodes:[w],fuel,row:r,work:true});
    for(const a of inputs.nodes)arrows.push({from:a,to:w,kind:a.kind==='won'?'extraction':'processing'});
    for(const f of fuel)arrows.push({from:f,to:w,kind:'fuel'});
    const last=i===works.length-1,stands=last&&use&&ofGood(st.makes).includes(use.use);
    const made=add(goodNode(o,px,mode,paper,st.makes,stands||(last&&!use)?'use':'made'));
    arrows.push({from:w,to:made,kind:made.kind==='use'?'output':'processing'});
    inputs={nodes:[made],row:r};col.push(inputs);prev=made;
   });
   if(use&&prev&&prev.kind!=='use'){const u=add(goodNode(o,px,mode,paper,use.use,'use'));arrows.push({from:prev,to:u,kind:'output'});col.push({nodes:[u],row:r});}
   return {col,arrows};
  });
  const store=C.store?add(workNode(o,adv,px,mode,paper,normalizations,C.store.key,C.store.family,'store')):null;
  for(const nd of nodes){nd.bounds=bounds(nd.s,nd.size===1?px:px*nd.size);}
  const pad=Math.max(1.2,1.5*24/px),gap=Math.max(8,12*24/px),rowGap=Math.max(12,10*24/px),stackGap=Math.max(3,4*24/px),fuelGap=Math.max(2.5,3*24/px);
  const fuelBox=24*fuelSize;
  // (lines: a row's columns as they are laid, cut where maxWidth would be passed)
  const colW=24,natural=Math.max(...rowsOf.map(R=>2*pad+R.col.length*colW+(R.col.length-1)*gap+(store&&R===rowsOf[0]?gap+colW:0)));
  const wrapped=o.maxWidth!=null&&natural*px/24>o.maxWidth+.01,margin=wrapped?Math.max(7,14*24/px):0;
  const perLine=wrapped?Math.floor((o.maxWidth*24/px-2*pad-2*margin+gap)/(colW+gap)):Infinity;
  if(perLine<1)throw Error('chain column must fit at least one node and its connectors');
  // (the store keeps the column before it on its line, as layoutLine keeps the good had beside it: where a line would end
  // just before the store, it ends a column early, so the store never stands alone at the head of a line)
  const lines=[];
  rowsOf.forEach((R,r)=>{const cs=R.col.slice();if(store&&r===0)cs.push({nodes:[store],row:r,store:true});for(let i=0;i<cs.length;){let k=Math.min(perLine,cs.length-i);if(store&&r===0&&perLine>=2&&i+k===cs.length-1)k--;lines.push({row:r,cols:cs.slice(i,i+k),first:i===0});i+=k;}});
  // (each line's height: the goods stacked above its line and the fuel below its works)
  let y=pad,usedColumns=1;
  for(const L of lines){
   const above=Math.max(0,...L.cols.map(c=>c.nodes.length-1)),below=L.cols.some(c=>c.fuel&&c.fuel.length)?fuelGap+fuelBox:0;
   L.top=y;L.base=y+above*(24+stackGap);L.height=above*(24+stackGap)+24+below;y+=L.height+rowGap;usedColumns=Math.max(usedColumns,L.cols.length);
   L.cols.forEach((c,ci)=>{c.line=L;c.slotX=pad+margin+ci*(colW+gap);
    c.nodes.forEach((nd,k)=>{nd.slotX=c.slotX;nd.slotY=L.base-k*(24+stackGap);});
    (c.fuel||[]).forEach((f,k)=>{f.slotX=c.slotX+(24-fuelBox)/2+k*(fuelBox+stackGap);f.slotY=L.base+24+fuelGap;});
   });
  }
  const contentWidth=usedColumns*colW+(usedColumns-1)*gap,width=2*(pad+margin)+contentWidth,height=y-rowGap+pad;
  for(const nd of nodes){const b=nd.bounds,box=24*nd.size,k=nd.size;nd.box=box;nd.x=nd.slotX+box/2-k*(b.x0+b.x1)/2;nd.y=nd.slotY+box/2-k*(b.y0+b.y1)/2;nd.paintBox={x0:nd.x+k*b.x0,y0:nd.y+k*b.y0,x1:nd.x+k*b.x1,y1:nd.y+k*b.y1};nd.row=nd.slotY;nd.col=nd.slotX;}
  const clear=1.5*24/px,headLength=Math.max(2.6,3.2*24/px),headHalf=Math.max(1.7,2*24/px),fuelHead=Math.max(2,2.4*24/px),links=[];
  for(const R of rowsOf)for(const a of R.arrows){
   const A=a.from,B=a.to,lineOf=nd=>lines.find(L=>L.cols.some(c=>c.nodes.includes(nd)||(c.fuel||[]).includes(nd)));
   let points;
   if(a.kind==='fuel')points=[[A.slotX+A.box/2,A.slotY-clear*.6],[B.slotX+12,B.slotY+24+clear*.6]];
   else {const LA=lineOf(A),LB=lineOf(B),x0=A.slotX+24+clear,y0=A.slotY+12,x1=B.slotX-clear,y1=B.slotY+12;
    if(LA===LB){if(Math.abs(y0-y1)<1e-9)points=[[x0,y0],[x1,y1]];else {const xm=(x0+x1)/2;points=[[x0,y0],[xm,y0],[xm,y1],[x1,y1]];}}
    else {const right=pad+margin+contentWidth+margin/2,left=pad+margin/2,middle=LA.top+LA.height+rowGap/2;points=[[x0,y0],[right,y0],[right,middle],[left,middle],[left,y1],[x1,y1]];}}
   links.push({from:A.index,to:B.index,kind:a.kind,points,headLength:a.kind==='fuel'?fuelHead:headLength,headHalf:a.kind==='fuel'?fuelHead*.65:headHalf,wrapped:points.length>4});
  }
  // (the store's rule, on whichever line the store stands: a wrapped row puts it on a later line)
  const separators=[];
  if(store){const c=lines.flatMap(L=>L.cols).find(cc=>cc.store);if(c){const ci=c.line.cols.indexOf(c),prev=c.line.cols[ci-1],x=prev?(prev.slotX+24+c.slotX)/2:c.slotX-margin/2;separators.push({kind:'storage',before:store.index,x,y0:store.slotY+5,y1:store.slotY+19});}}
  return {chain:o.chain,culture:o.culture,title:titles[o.chain]||o.chain,adv,px,tier,mode,paper,service:false,repairGood:null,nodes,links,separators,normalizations,pad,gap,rowGap,columns:usedColumns,rows:lines.length,wrapped,width,height,widthPx:n(width*px/24),heightPx:n(height*px/24),maxWidth:o.maxWidth||null};
 }
 function layout(o){const C=chains[o.chain];return C&&C.rows&&C.rows.length?layoutWorks(o):layoutLine(o);}
 function render(L){
  const prefix='ch'+hash(JSON.stringify([L.chain,L.culture,L.adv,L.px,L.mode,L.paper,L.maxWidth,L.nodes.map(nd=>nd.input)])),ink=L.mode==='page'?'currentColor':L.mode==='share'?'#0000ff':'#000000';
  const nodes=L.nodes.map((nd,i)=>{let s=nd.s;if(L.paper==='dark'&&G.DRESS[L.culture].accentDark)s={...s,accent:G.DRESS[L.culture].accentDark};const box=nd.box||24;let svg=G.svg(s,nd.size&&nd.size!==1?L.px*nd.size:L.px,L.mode),p=prefix+'n'+i+'-';svg=svg.replace(/id="([^"]+)"/g,(_,id)=>'id="'+p+id+'"').replace(/url\(#([^)]+)\)/g,(_,id)=>'url(#'+p+id+')');svg=svg.replace(/ width="[^"]+" height="[^"]+"/,' width="'+n(box)+'" height="'+n(box)+'"').replace('<svg ','<svg x="'+n(nd.x)+'" y="'+n(nd.y)+'" overflow="visible" data-node-index="'+i+'" data-node-kind="'+nd.kind+'" data-node-key="'+nd.key+'" ');return svg;}).join('');
  let links='';for(const link of L.links){const tip=link.points.at(-1),points=link.points.map(p=>p.slice());
   if(link.kind==='fuel'){const d=points.map((p,i)=>(i?'L':'M')+n(p[0])+' '+n(p[1])).join(''),[x,y]=tip;if(L.mode!=='fill')links+='<path data-link-kind="fuel" d="'+d+'"/><path data-head-kind="fuel" d="M'+n(x-link.headHalf)+' '+n(y+link.headLength)+'L'+n(x)+' '+n(y)+'L'+n(x+link.headHalf)+' '+n(y+link.headLength)+'"/>';continue;}
   if(link.kind==='output')points[points.length-1][0]-=link.headLength;const d=points.map((p,i)=>(i?'L':'M')+n(p[0])+' '+n(p[1])).join(''),dash=link.kind==='extraction'?' stroke-dasharray="'+n(Math.max(1.7,2*24/L.px))+' '+n(Math.max(1.4,1.6*24/L.px))+'"':'';
   if(L.mode!=='fill')links+='<path data-link-kind="'+link.kind+'" d="'+d+'"'+dash+'/>';
   const [x,y]=tip,head='M'+n(x-link.headLength)+' '+n(y-link.headHalf)+'L'+n(x)+' '+n(y)+'L'+n(x-link.headLength)+' '+n(y+link.headHalf);
   if(link.kind==='output')links+='<path data-head-kind="output" d="'+head+'Z" fill="'+ink+'" stroke="none"/>';else if(L.mode!=='fill')links+='<path data-head-kind="'+link.kind+'" d="'+head+'"/>';
  }
  if(L.mode!=='fill')for(const rule of L.separators)links+='<path data-separator="storage" d="M'+n(rule.x)+' '+n(rule.y0)+'V'+n(rule.y1)+'" stroke-width="'+n(G.unitWidth(G.W.hair,L.tier,L.px))+'"/>';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+n(L.width)+' '+n(L.height)+'" width="'+L.widthPx+'" height="'+L.heightPx+'" role="img" aria-label="'+esc(L.title)+'" data-chain="'+L.chain+'" data-rows="'+L.rows+'" fill="none" stroke-linecap="round" stroke-linejoin="round">'+nodes+'<g stroke="'+ink+'" stroke-width="'+n(G.unitWidth(G.W.fine,L.tier,L.px))+'"'+(L.mode==='page'?' opacity=".75"':'')+'>'+links+'</g></svg>';
 }
 function chain(o){const key=JSON.stringify(o);if(cache.has(key))return cache.get(key);const svg=render(layout(o));cache.set(key,svg);if(cache.size>256)cache.delete(cache.keys().next().value);return svg;}
 return {chain,chainLayout:layout,chainRender:render,chainTitles:titles};
}
module.exports={create};
