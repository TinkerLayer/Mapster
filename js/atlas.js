'use strict';
// A separate pen-and-engraving vocabulary. All marks are seeded vector paths,
// so the atlas style stays sharp at export scale and never changes map contents.
const AtlasArt = (() => {
  let variants = {};
  const TAU = Math.PI * 2, J = (r, n) => (r() - 0.5) * n * 2;
  const path = (points, close = false) => {
    const p = new Path2D(); p.moveTo(...points[0]);
    for (const pt of points.slice(1)) p.lineTo(...pt);
    if (close) p.closePath(); return p;
  };
  const measure = document.createElement('canvas').getContext('2d');
  function etch(shape, step = 0.052) {
    const p = new Path2D();
    // Clip hatch segments once, during variant construction; no per-frame masks.
    for (let y = -1.95; y < 0.25; y += step) {
      let start = null, last = null;
      for (let x = -1.05; x <= 1.06; x += 0.019) {
        const yy = y + x * 0.52, inside = measure.isPointInPath(shape, x, yy);
        if (inside) { if (!start) start = [x, yy]; last = [x, yy]; }
        else if (start) { if (last[0] - start[0] > 0.025) { p.moveTo(...start); p.lineTo(...last); } start = null; }
      }
    }
    return p;
  }
  function mountain(r) {
    const w = 0.55 + r() * 0.16, top = J(r, 0.18), left = [[-w, 0]], right = [[top, -1]];
    for (let i = 1; i < 7; i++) {
      const t = i / 7;
      left.push([-w + (w + top) * t + J(r, 0.038), -(t ** 1.05) + J(r, 0.026)]);
      right.push([top + (w - top) * t + J(r, 0.032), -((1 - t) ** 1.37) + J(r, 0.028)]);
    }
    left.push([top, -1]); right.push([w, 0]);
    const spinePts = [[top,-1],[top+0.02,-0.79],[top-0.055,-0.59],[top+0.09,-0.4],[0.1,-0.22],[0.22,0.015]];
    const fill = path(left.concat(right.slice(1)), true), ink = path(left.concat(right.slice(1)));
    const shade = path(right.concat(spinePts.slice(1).reverse()), true), hatch = etch(shade, 0.032);
    // Smaller broken ridges descend into the foreground, rather than uniform stripes.
    for (let i = 1; i < 6; i++) {
      const a = left[i], f = 0.1 + r() * 0.08;
      hatch.moveTo(a[0]+0.025,a[1]+0.035); hatch.lineTo(a[0]+f*0.6,a[1]+0.09); hatch.lineTo(a[0]+f,a[1]+0.2);
      hatch.moveTo(a[0]+f-0.025,a[1]+0.16); hatch.lineTo(a[0]+f-0.045,a[1]+0.19);
    }
    const snow = path([left[5],left[6],[top,-1],right[1],right[2],[top+0.08,-0.72],[top+0.035,-0.8],[top-0.025,-0.7],[top-0.06,-0.77]],true);
    const snowBig = path([left[3],...left.slice(4),...right.slice(1,5),[0.2,-0.41],[0.12,-0.52],[0.02,-0.42],[-0.12,-0.5]],true);
    const glint = path([[top+0.12,-1.12],[top+0.14,-1.04],[top+0.21,-1.02],[top+0.14,-1],[top+0.12,-0.93],[top+0.1,-1],[top+0.04,-1.02],[top+0.1,-1.04]],true);
    return {fill,ink,shade,hatch,spine:path(spinePts),snow,snowBig,glint};
  }
  function hill(r) {
    const w=0.61+r()*0.14, h=0.31+r()*0.12, peak=J(r,0.2), ink=new Path2D();
    ink.moveTo(-w,0);ink.bezierCurveTo(-w*0.55,-h*0.2,peak-w*0.44,-h*1.27,peak,-h);
    ink.bezierCurveTo(peak+w*0.45,-h*0.96,w*0.54,-h*0.14,w,0);
    const fill=new Path2D(ink);fill.closePath();
    const shade=new Path2D();shade.moveTo(peak,-h);shade.bezierCurveTo(peak+w*0.45,-h*0.96,w*0.54,-h*0.14,w,0);
    shade.lineTo(w*0.24,0.015);shade.quadraticCurveTo(w*0.3,-h*0.6,peak,-h);shade.closePath();
    const hatch=etch(shade,0.038);
    hatch.moveTo(-w*0.75,0.045);hatch.quadraticCurveTo(-0.12,-0.015,w*0.14,0.055);
    hatch.moveTo(-w*0.48,0.09);hatch.lineTo(w*0.1,0.09);
    return {fill,ink,shade,hatch};
  }
  function tree(r, tropical = false) {
    const w=(tropical?0.43:0.29)+r()*0.07, cx=J(r,0.04), cy=tropical?-0.72:-0.62, ry=tropical?0.27:0.36;
    const pts=[], count=48;
    for(let i=0;i<count;i++) {
      const a=i/count*TAU, k=0.87+r()*0.18+0.08*Math.sin(a*5+0.7);
      pts.push([cx+Math.cos(a)*w*k,cy+Math.sin(a)*ry*k]);
    }
    const fill=path(pts,true), trunk=new Path2D(), detail=new Path2D();
    trunk.moveTo(-0.08,0.015);trunk.quadraticCurveTo(cx-0.018,-0.07,cx-0.025,-0.4);
    trunk.moveTo(0.09,0.012);trunk.quadraticCurveTo(cx+0.025,-0.1,cx+0.025,-0.4);
    for(const sign of [-1,1]) { trunk.moveTo(cx,-0.28);trunk.quadraticCurveTo(cx+sign*0.055,-0.39,cx+sign*0.13,-0.49); }
    const shade=path([[cx+w*0.13,cy-ry*0.8],...pts.slice(0,16),[cx-w*0.2,cy+ry*0.4],[cx+w*0.12,cy+ry*0.12]],true);
    for(let i=0;i<65;i++) {
      const x=cx+J(r,w*0.95), y=cy+J(r,ry*0.94);
      if(!measure.isPointInPath(fill,x,y))continue;
      const len=0.018+r()*0.045;
      detail.moveTo(x-len*0.5,y+0.006);detail.lineTo(x,y-0.016);detail.lineTo(x+len*0.55,y-0.005);
      if(x>cx || y>cy) { detail.moveTo(x+0.013,y+0.025);detail.lineTo(x+len,y+0.003); }
    }
    detail.moveTo(-0.16,0.024);detail.lineTo(-0.07,0.008);detail.moveTo(0.075,0.035);detail.lineTo(0.19,0.028);
    return {fill,shade,trunk,detail};
  }
  function pine(r) {
    const w=0.22+r()*0.06, lean=J(r,0.035), sides=[[],[]], detail=new Path2D();
    for(let sign=-1;sign<=1;sign+=2) for(let i=0;i<9;i++) {
      const t=(i+1)/9, y=-1+t*0.85, x=sign*w*t*(0.83+r()*0.2)+lean*(1-t);
      sides[sign===-1?0:1].push([x*0.55,y-0.063],[x,y+J(r,0.018)],[x*0.77,y+0.022],[x*0.35,y+0.006]);
      detail.moveTo(lean*(1-t),y-0.065);detail.quadraticCurveTo(x*0.5,y+0.018,x,y);
      for(let k=1;k<=3;k++) { const q=k/4;detail.moveTo(x*q,y-0.045*(1-q));detail.lineTo(x*q-sign*0.03,y-0.065*(1-q)-0.038); }
    }
    const outline=[[lean,-1],...sides[1],[0,-0.12],...sides[0].reverse()];
    const fill=path(outline,true), shade=path([[lean,-1],...sides[1],[0,-0.12]],true);
    const trunk=path([[-0.015,-0.2],[-0.023,0],[0.03,0.008],[0.025,-0.19]]);
    return {fill,shade,trunk,detail,ink:path(outline,true)};
  }
  const treeLayers=(t,fill,shade='treeShade')=>[
    {p:t.trunk,s:'ink',w:0.8},{p:t.fill,f:fill},{p:t.shade,f:shade},{p:t.ink||t.fill,s:'ink',w:0.8},
    {p:t.detail,s:'ink',w:0.42,d:true},
  ];
  function palm(r) {
    const x=J(r,0.13), y=-0.85, trunk=new Path2D(), fronds=new Path2D(), leaflets=new Path2D();
    trunk.moveTo(-0.035,0);trunk.quadraticCurveTo(-0.04,-0.4,x-0.018,y);trunk.lineTo(x+0.018,y);trunk.quadraticCurveTo(0.035,-0.4,0.035,0);trunk.closePath();
    for(let i=0;i<7;i++) {
      const a=-Math.PI+0.1+i*Math.PI/6, len=0.36+r()*0.11, ex=x+Math.cos(a)*len, ey=y+Math.sin(a)*len*0.36+0.12;
      const mx=(x+ex)/2, my=Math.min(y,ey)-0.22;
      fronds.moveTo(x,y);fronds.quadraticCurveTo(mx,my,ex,ey);
      for(let j=1;j<9;j++) {
        const t=j/9, bx=(1-t)*(1-t)*x+2*t*(1-t)*mx+t*t*ex, by=(1-t)*(1-t)*y+2*t*(1-t)*my+t*t*ey;
        const sign=ex<x?-1:1, size=Math.sin(t*Math.PI)*0.09;
        leaflets.moveTo(bx,by);leaflets.lineTo(bx-sign*size*0.45,by+size);
        leaflets.moveTo(bx,by);leaflets.lineTo(bx+sign*size*0.35,by-size*0.32);
      }
    }
    const rings=new Path2D();for(let i=1;i<7;i++){const t=i/8;rings.moveTo(x*t*t-0.03,-0.85*t);rings.lineTo(x*t*t+0.03,-0.85*t-0.014);}
    return [{p:trunk,f:'wood',s:'ink',w:0.8},{p:rings,s:'ink',w:0.4,d:true},{p:fronds,s:'ink',w:0.8},{p:leaflets,s:'ink',w:0.45,d:true}];
  }
  function mushroom(r, slender=false) {
    const w=slender?0.19+r()*0.04:0.32+r()*0.08, x=J(r,0.1), brim=-0.62-r()*0.12, top=brim-(slender?0.28:0.18);
    const stem=new Path2D();stem.moveTo(-0.06,0);stem.quadraticCurveTo(0.035,-0.28,x-0.024,brim);stem.lineTo(x+0.025,brim);
    stem.quadraticCurveTo(0.065,-0.25,0.075,0);stem.quadraticCurveTo(0.005,0.03,-0.06,0);stem.closePath();
    const cap=new Path2D();cap.moveTo(x-w,brim);cap.bezierCurveTo(x-w*0.85,top-0.025,x+w*0.28,top-0.12,x+w,brim-0.025);
    cap.quadraticCurveTo(x+w*0.4,brim+0.095,x-w,brim);cap.closePath();
    const gills=new Path2D(), detail=new Path2D();
    for(let i=0;i<11;i++){const t=(i+1)/12, xx=x-w+2*w*t;gills.moveTo(xx,brim+0.02);gills.lineTo(x+(xx-x)*0.55,brim+0.04);}
    for(let i=0;i<9;i++){const t=(i+1)/10, xx=x-w+2*w*t;detail.moveTo(xx,brim-0.024);detail.quadraticCurveTo(xx*0.7+x*0.3,top+0.06,x+(xx-x)*0.34,top+0.025);}
    detail.moveTo(0.038,-0.05);detail.quadraticCurveTo(0.04,-0.3,x+0.012,brim+0.04);
    return [{p:stem,f:'shroomStem',s:'ink',w:0.75},{p:cap,f:'shroomCap2',s:'ink',w:0.85},{p:gills,s:'ink',w:0.4,d:true},{p:detail,s:'ink',w:0.35,d:true}];
  }
  function mangrove(r) {
    const t=tree(r,true), roots=new Path2D();
    for(let i=0;i<7;i++) {
      const x=(i-3)*0.09+J(r,0.02);
      roots.moveTo(J(r,0.018),-0.36);
      roots.bezierCurveTo(x*0.7,-0.33,x*0.85,-0.14,x,0.025+J(r,0.025));
    }
    return [{p:roots,s:'ink',w:0.65},...treeLayers(t,'jungleFill').slice(1)];
  }
  function minishroom(r) {
    const layers=[];
    for(const [x,k] of [[-0.17,0.32],[0.06,0.5],[0.28,0.26]]) {
      for(const L of mushroom(r)) {
        const p=new Path2D();p.addPath(L.p,new DOMMatrix([k,0,0,k,x,0]));
        layers.push({...L,p,w:L.w*0.85});
      }
    }
    return layers;
  }
  function volcano(r,big=true) {
    const w=0.68+r()*0.17, lip=0.12+r()*0.045, top=-0.94, left=[[-w,0]], right=[[lip,top]];
    for(let i=1;i<8;i++) {
      const t=i/8;
      left.push([-lip-(w-lip)*(1-t)**1.6+J(r,0.025),top*t+J(r,0.018)]);
      right.push([lip+(w-lip)*t**1.6+J(r,0.025),top*(1-t)+J(r,0.018)]);
    }
    left.push([-lip,top]);right.push([w,0]);
    const cone=path([...left,...right],true), shade=path([...right,[w*0.28,0],[lip*0.3,top]],true);
    const contours=path(left);contours.addPath(path(right));
    const ridges=etch(shade,0.04), crater=new Path2D();crater.ellipse(0,top,lip,0.038,0,0,TAU);
    for(let i=0;i<5;i++) {
      const x=-lip+2*lip*(i+1)/6;
      ridges.moveTo(x,top+0.065);ridges.lineTo(x*1.6+J(r,0.035),-0.56);ridges.lineTo(x*3.8+J(r,0.025),-0.17);
    }
    const layers=[{p:cone,f:'volcFill'},{p:shade,f:'shade'},{p:contours,s:'ink',w:0.85},
      {p:ridges,s:'ink',w:0.37,d:true},{p:crater,f:'ash',s:'ink',w:0.7}];
    if(big) {
      // Thin, wind-drawn smoke trails, with open ends and no cloud outline.
      const smoke=new Path2D(), drift=(r()<0.5?-1:1)*(0.3+r()*0.16);
      for(let i=0;i<5;i++) {
        const x=(i-2)*0.026, h=0.35+r()*0.27;
        smoke.moveTo(x,top-0.025);smoke.bezierCurveTo(x-drift*0.3,top-h*0.5,x+drift*0.2,top-h*0.95,x+drift,top-h);
      }
      layers.push({p:smoke,s:'ink',w:0.43,a:0.6});
      const lava=path([[0,top+0.06],[0.035,-0.7],[0.015,-0.5],[0.13,-0.29],[0.18,-0.11]]);
      layers.push({p:lava,s:'lava',w:1.25});
    }
    return layers;
  }
  function build(seed, base) {
    variants = {};
    const r=Noise.mulberry32((seed^0x61746c61)>>>0);
    const makers={mountain,hill,tree,pine,jungle:rr=>treeLayers(tree(rr,true),'jungleFill'),palm,
      bloom:rr=>treeLayers(tree(rr),'bloomFill'),shroom:mushroom,inkcap:rr=>mushroom(rr,true),
      mangrove,minishroom,volcano,cinder:rr=>volcano(rr,false),
      spruce:rr=>treeLayers(pine(rr),'snow','iceShade')};
    for(const [kind,arr] of Object.entries(base)) variants[kind]=arr.map(v=>{
      if(makers[kind])return makers[kind](r);
      if(!Array.isArray(v))return v;
      const layers=[];
      for(const L of v) {
        layers.push({...L,w:(L.w||1)*0.8});
        if(/shade/i.test(L.f||''))layers.push({p:etch(L.p),s:'ink',w:0.36,a:0.68,d:true});
      }
      return layers;
    });
  }
  const get=(kind,index)=>{const a=variants[kind];return a&&a[index%a.length];};
  return {build,get};
})();
