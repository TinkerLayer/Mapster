'use strict';
// Settlements: 12 classes x 5 stages of development, drawn from hand-drawn building primitives.
// Look adapts to the surroundings (architectural style, harbors, mills) and varies per settlement seed.
const Settlements = (() => {
  const FONT = Symbols.FONT;
  const TAU = Math.PI * 2;
  const PACK = typeof Packs !== 'undefined' ? Packs : null; // (resource packs, where js/packs.js is loaded)

  const CLASSES = [
    ['village', 'Village'], ['town', 'Town'], ['city', 'City'], ['fortress', 'Fortress'], ['farm', 'Farm'],
    ['harbor', 'Fishing harbour'], ['temple', 'Temple'], ['mine', 'Mine'], ['quarry', 'Quarry'], ['forester', 'Foresters'], ['tower', 'Tower'], ['ruins', 'Ruins'],
  ];
  const STAGES = {
    village: ['Huts', 'Hamlet', 'Village', 'Large village', 'Walled village'],
    town: ['Market hamlet', 'Market town', 'Town', 'Walled town', 'Fortified town'],
    city: ['Small city', 'City', 'Large city', 'Great city', 'Capital'],
    fortress: ['Military camp', 'Wooden fort', 'Motte & keep', 'Castle', 'Great fortress'],
    farm: ['Homestead', 'Farmstead', 'Farm', 'Estate', 'Manor'],
    harbor: ['Fishing huts', 'Fishing village', 'Harbour', 'Port', 'Great port'],
    temple: ['Shrine', 'Chapel', 'Temple', 'Monastery', 'Cathedral'],
    mine: ['Prospect', 'Mine', 'Mining camp', 'Mining town', 'Dwarven hold'],
    quarry: ['Stone pit', 'Quarry', 'Quarrymen’s camp', 'Great quarry', 'Stone works'],
    forester: ['Woodcutter’s hut', 'Logging camp', 'Foresters’ hamlet', 'Sawmill', 'Timber works'],
    tower: ['Watch post', 'Watchtower', 'Stone tower', 'Mage tower', 'Great spire'],
    ruins: ['Standing stones', 'Ruined walls', 'Ruined tower', 'Ruined castle', 'Ruined city'],
  };
  const STYLES = [['temperate', 'Temperate'], ['desert', 'Desert'], ['northern', 'Northern'], ['mountain', 'Mountain stone'], ['woodland', 'Woodland'], ['marsh', 'Marsh (stilts)'],
    ['jungle', 'Jungle (stilts & pyramids)'], ['polar', 'Polar (igloos & snow)'], ['fungal', 'Fungal (mushroom houses)'], ['blessed', 'Blessed (white & gold)'], ['cursed', 'Cursed (dark & crooked)']];
  const RADIUS = {
    village: [6, 8, 10, 12, 14], town: [10, 12, 14, 16, 18], city: [15, 17, 19, 22, 26], fortress: [11, 14, 13, 15, 19],
    farm: [9, 11, 13, 15, 17], harbor: [7, 9, 11, 13, 16], temple: [6, 8, 9, 12, 15], mine: [7, 8, 10, 12, 14],
    quarry: [7, 8, 10, 12, 14], forester: [6, 8, 10, 12, 14], tower: [5, 7, 7, 8, 12], ruins: [6, 8, 10, 13, 17],
  };
  const HARBOR_CLASSES = ['village', 'town', 'city', 'harbor'];
  const LEGACY = { capital: ['city', 5], city: ['city', 3], town: ['town', 3], village: ['village', 2], castle: ['fortress', 4], tower: ['tower', 3], ruins: ['ruins', 2] };

  const clampStage = s => Math.max(1, Math.min(5, Math.round(s) || 3));
  let K = 1.4; // global settlement size (map setting)
  const setScale = k => { K = Math.max(0.6, Math.min(2.5, +k || 1.4)); };
  // How much bigger or smaller than usual a map's symbols are, for its scale (settings.symScale: 'auto', a number
  // chosen by hand, or nothing on a map from before symbols followed the scale: 1). The usual size is that of a map
  // at one kilometre to the map unit. A map of a smaller area shows the land from closer by: its mountains, trees
  // and hills are bigger and fewer, so a duchy holds a few great peaks where a continent holds whole ranges; a map
  // of a whole world shows them smaller. Kept within what still reads.
  const SYM = { power: 0.75, min: 0.55, max: 3.5 };
  function symbolScale(S) {
    const st = (S && S.settings) || {}, v = st.symScale;
    if (typeof v === 'number') return Math.max(0.5, Math.min(4, v));
    if (v !== 'auto') return 1;
    return Math.max(SYM.min, Math.min(SYM.max, Math.pow(st.kmPerUnit > 0 ? st.kmPerUnit : 1, -SYM.power)));
  }
  // The size settlements (and landmarks) are drawn at on a map: the size set for them, and with it something of the
  // map's symbol scale (its square root, between 0.75 and 1.6: they grow and shrink less than the land's symbols).
  // (Reading it also takes note of the size set for the map's landmarks, which are drawn at the settlements' size.)
  const scaleFor = S => { MK = sizeOf(S, 'marks'); return (S.settings.cityScale || 1.4) * Math.max(0.75, Math.min(1.6, Math.sqrt(symbolScale(S)))); };
  // The size set by hand for one sort of thing on a map (settings.sizes: env, the land's symbols; marks, the
  // landmarks; rivers; roads), on top of the size all of them share: 1 is that size itself.
  const SIZES = { min: 0.4, max: 2.5 };
  let MK = 1;
  function sizeOf(S, sort) {
    const z = S && S.settings && S.settings.sizes, v = z ? +z[sort] : 1;
    return v > 0 ? Math.max(SIZES.min, Math.min(SIZES.max, v)) : 1;
  }
  const envScale = S => symbolScale(S) * sizeOf(S, 'env');
  // How much wider or narrower than usual a map's rivers or roads (sort) are drawn: they follow the symbols' size as
  // the settlements do, by its square root (between 0.7 and 2), so that a road stays a line and a river is no lake.
  const lineScale = (S, sort) => Math.max(0.7, Math.min(2, Math.sqrt(symbolScale(S)))) * (sort ? sizeOf(S, sort) : 1);
  const baseRadius = c => (RADIUS[c.cls] || RADIUS.village)[clampStage(c.stage) - 1];
  const radius = c => baseRadius(c) * K;
  const stageName = c => (STAGES[c.cls] || STAGES.village)[clampStage(c.stage) - 1];

  // Upgrade older saves ({type: 'castle'}) and fill in missing fields.
  function migrate(c) {
    if (!c.cls) { const m = LEGACY[c.type] || ['village', 2]; c.cls = m[0]; c.stage = m[1]; }
    delete c.type;
    c.stage = clampStage(c.stage);
    if (!c.seed) c.seed = (Noise.hash2(c.id | 0, Math.round(c.x), 77) * 4294967295) >>> 0 || 1;
    if (!c.style) c.style = 'auto';
    if (!c.harbor) c.harbor = 'auto';
    return c;
  }

  // Building colours per style: every primitive picks them up through the palette it is given.
  const PAL_CACHE = new WeakMap();
  function stylePal(style, pal) {
    const snow = pal.snow || '#ffffff';
    const over = {
      blessed: { building: pal.marble, stone: pal.marble, canvas: pal.marble, roof: pal.gold, roofAlt: pal.gold, slate: pal.gold, dome: pal.gold, thatch: pal.gold },
      cursed: { building: pal.cursedWall, stone: pal.cursedWall, wood: pal.cursedWall, roof: pal.cursedRoof, roofAlt: pal.cursedRoof, slate: pal.cursedRoof, thatch: pal.cursedRoof, dome: pal.cursedRoof },
      polar: { roof: snow, roofAlt: snow, slate: snow, thatch: snow },
      fungal: { building: pal.shroomStem, roof: pal.shroomCap, roofAlt: pal.shroomCap, slate: pal.shroomCap },
    }[style];
    if (!over) return pal;
    let m = PAL_CACHE.get(pal);
    if (!m) PAL_CACHE.set(pal, (m = {}));
    if (!m[style]) {
      m[style] = Object.assign({}, pal);
      for (const k in over) if (over[k]) m[style][k] = over[k];
    }
    return m[style];
  }

  // ---------- drawing helpers ----------
  const engravedContexts = new WeakSet();
  function shape(ctx, p, fill) {
    ctx.beginPath(); ctx.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) {
      const dx=p[i]-p[i-2], dy=p[i+1]-p[i-1], len=Math.hypot(dx,dy);
      // A slight bow in long pen strokes; short masonry edges stay crisp.
      const bend=Math.min(0.1,len*0.012);
      ctx.quadraticCurveTo((p[i]+p[i-2])/2-dy/(len||1)*bend,(p[i+1]+p[i-1])/2+dx/(len||1)*bend,p[i],p[i+1]);
    }
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    ctx.stroke();
    if (fill && engravedContexts.has(ctx) && Math.abs(ctx.getTransform().a) >= 1.1) {
      const xs=p.filter((_,i)=>i%2===0), ys=p.filter((_,i)=>i%2===1);
      const x0=Math.min(...xs), x1=Math.max(...xs), y0=Math.min(...ys), y1=Math.max(...ys);
      if ((x1-x0)*(y1-y0)>5) {
        ctx.save(); ctx.clip(); const hatch=new Path2D(); ctx.lineWidth=0.19; ctx.globalAlpha*=0.5;
        // Cut short pen strokes into the shaded half, leaving the light face open.
        for(let y=y0+0.25;y<y1+1;y+=0.82) {
          hatch.moveTo(x0+(x1-x0)*0.58,y);hatch.lineTo(x1+0.2,y-(x1-x0)*0.28);
        }
        ctx.stroke(hatch);ctx.restore();
      }
    }
  }
  function line(ctx, ...p) {
    ctx.beginPath(); ctx.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
    ctx.stroke();
  }
  function dot(ctx, x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = fill; ctx.fill(); }
  function withLW(ctx, lw, fn) { const o = ctx.lineWidth; ctx.lineWidth = lw; fn(); ctx.lineWidth = o; }

  function wash(ctx, pts, alpha = 0.14) {
    ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle=ctx.strokeStyle;
    ctx.beginPath(); ctx.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2) ctx.lineTo(pts[i],pts[i+1]);
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  function arch(ctx,x,y,w,h,fill) {
    ctx.beginPath(); ctx.moveTo(x-w/2,y); ctx.lineTo(x-w/2,y-h+w/2);
    ctx.quadraticCurveTo(x,y-h-w*0.12,x+w/2,y-h+w/2); ctx.lineTo(x+w/2,y);
    ctx.closePath(); ctx.fillStyle=fill; ctx.fill();
  }
  function masonry(ctx,x,y,w,h) {
    ctx.save(); ctx.globalAlpha*=0.42; ctx.lineWidth=0.25;
    for(let row=1;row<5;row++) {
      const yy=y-h*row/5, xx=x-w*0.35+(row%2)*w*0.26;
      line(ctx,xx,yy,xx+w*0.25,yy); line(ctx,xx+w*0.15,yy,xx+w*0.15,yy-h*0.09);
    }
    ctx.restore();
  }
  function cottage(ctx,x,y,s,style,pal,v) {
    const wood=style==='woodland'||style==='northern', stone=style==='mountain';
    const atlas=pal.art==='atlas';
    const w=s*(style==='northern'?1.22:v<0.22?1.16:atlas?0.85:0.95), h=s*(style==='northern'?0.4:atlas?0.68:0.56);
    const depth=s*(atlas?0.24:0.18), split=x+w*0.12, peak=x-w*0.2, roofH=s*(style==='woodland'?0.55:style==='blessed'?0.67:atlas?0.66:0.5);
    const body=wood?pal.wood:stone?pal.stone:pal.building, roof=style==='woodland'?pal.thatch:stone||style==='northern'?pal.slate:v<0.35?pal.roofAlt:pal.roof;
    const lean=style==='cursed'?(v-0.5)*s*0.24:0, eave=y-h;
    // Front gable and receding wall share the same ground line and ridge.
    shape(ctx,[x-w/2,y,x-w/2+lean,eave,split+lean,eave,split,y],body);
    shape(ctx,[split,y,split+lean,eave,x+w/2+lean,eave-depth,x+w/2,y-depth],body);
    wash(ctx,[split,y,split+lean,eave,x+w/2+lean,eave-depth,x+w/2,y-depth],0.16);
    if(v>0.55 && !wood) shape(ctx,[x+w*0.23,eave-roofH*0.2,x+w*0.23,eave-roofH*0.75,x+w*0.37,eave-roofH*0.78,x+w*0.37,eave-roofH*0.2],body);
    shape(ctx,[peak+lean,eave-roofH,peak+w*0.4+lean,eave-roofH-depth,x+w/2+lean+s*0.08,eave-depth+0.2,split+lean+s*0.08,eave+0.2],roof);
    shape(ctx,[x-w/2+lean-s*0.09,eave+0.2,peak+lean,eave-roofH,split+lean+s*0.08,eave+0.2],roof);
    wash(ctx,[peak+lean,eave-roofH,split+lean+s*0.08,eave+0.2,x-w/2+lean-s*0.09,eave+0.2],0.1);
    arch(ctx,x-w*0.12,y,s*0.17,h*0.62,pal.ink);
    arch(ctx,x+w*0.31,y-depth*0.8-h*0.35,s*0.11,h*0.26,pal.ink);
    ctx.save(); ctx.globalAlpha*=0.52; ctx.lineWidth=0.26;
    for(let i=1;i<=3;i++) {
      const t=i/4;
      line(ctx,peak+lean+(split-peak)*t,eave-roofH*(1-t),peak+w*0.4+lean+(x+w/2-peak-w*0.4)*t,eave-roofH*(1-t)-depth);
    }
    if(wood) { line(ctx,x-w*0.39,y-0.2,x-w*0.39+lean,eave+0.4); line(ctx,split-w*0.08,y-0.1,split-w*0.08+lean,eave+0.4); }
    ctx.restore();
    if(stone) masonry(ctx,x-w*0.18,y,w*0.55,h);
    if(atlas) {
      ctx.save();ctx.lineWidth=0.23;ctx.globalAlpha=0.65;
      line(ctx,x-w*0.46,y-h*0.52,split-w*0.045,y-h*0.52);
      line(ctx,x-w*0.37,y-h*0.53,x-w*0.37,y-h*0.92);
      if(!stone) line(ctx,split-w*0.07,y-h*0.55,x-w*0.37,y-h*0.9);
      ctx.restore();
    }
    if(style==='blessed') { withLW(ctx,0.35,()=>line(ctx,peak+lean,eave-roofH,peak+lean,eave-roofH-s*0.18)); dot(ctx,peak+lean,eave-roofH-s*0.2,s*0.04,pal.gold); }
  }

  function gable(ctx, x, y, w, h, fill, over = 0.14) {
    shape(ctx, [x - w / 2 - w * over, y + 0.3, x, y - h, x + w / 2 + w * over, y + 0.3], fill);
    wash(ctx,[x,y-h,x+w/2+w*over,y+0.3,x+w*0.06,y+0.3],0.14);
  }

  // ---------- building primitives (base centre at x, y) ----------
  function house(ctx, x, y, s, style, pal, v) {
    const wide = v < 0.22, w = s * (wide ? 1.25 : 0.85), h = s * 0.58;
    switch (style) {
      case 'desert': {
        shape(ctx, [x - w / 2, y, x - w / 2, y - h, x + w / 2, y - h, x + w / 2, y], pal.sand);
        line(ctx, x - w / 2 - 0.5, y - h, x + w / 2 + 0.5, y - h);
        wash(ctx,[x+w*0.16,y,x+w*0.16,y-h,x+w/2,y-h,x+w/2,y],0.16);
        withLW(ctx,0.28,()=>line(ctx,x-w/2+0.4,y-h+0.6,x+w/2-0.4,y-h+0.6));
        if (v > 0.6) { const w2 = w * 0.55; shape(ctx, [x - w / 2 + 0.4, y - h, x - w / 2 + 0.4, y - h * 1.6, x - w / 2 + 0.4 + w2, y - h * 1.6, x - w / 2 + 0.4 + w2, y - h], pal.sand); }
        else if (v < 0.3) dome(ctx, x, y - h, w * 0.3, pal);
        ctx.beginPath(); ctx.moveTo(x - 0.7, y); ctx.lineTo(x - 0.7, y - h * 0.4); ctx.arc(x, y - h * 0.4, 0.7, Math.PI, 0); ctx.lineTo(x + 0.7, y);
        ctx.fillStyle = pal.ink; ctx.fill();
        arch(ctx,x+w*0.28,y-h*0.44,s*0.1,h*0.27,pal.ink);
        break;
      }
      case 'northern': return cottage(ctx, x, y, s, style, pal, v);
      case 'woodland': return cottage(ctx, x, y, s, style, pal, v);
      case 'mountain': return cottage(ctx, x, y, s, style, pal, v);
      case 'marsh': {
        const b = y - s * 0.32;
        withLW(ctx, 0.7, () => { line(ctx, x - w * 0.35, y, x - w * 0.35, b); line(ctx, x + w * 0.35, y, x + w * 0.35, b); line(ctx, x, y, x, b); });
        shape(ctx, [x - w / 2, b, x - w / 2, b - h * 0.8, x + w / 2, b - h * 0.8, x + w / 2, b], pal.wood);
        wash(ctx,[x+w*0.08,b,x+w*0.08,b-h*0.8,x+w/2,b-h*0.8,x+w/2,b]);
        arch(ctx,x-w*0.05,b,s*0.16,h*0.58,pal.ink);
        gable(ctx, x, b - h * 0.8, w, s * 0.5, pal.thatch, 0.18);
        break;
      }
      case 'jungle': { // stilt house under a tall, steep palm-leaf roof
        const b = y - s * 0.32, rb = b - h * 0.45, peak = b - h * 0.55 - s * 0.8;
        withLW(ctx, 0.7, () => { line(ctx, x - w * 0.38, y, x - w * 0.38, b); line(ctx, x + w * 0.38, y, x + w * 0.38, b); line(ctx, x, y, x, b); });
        shape(ctx, [x - w / 2, b, x - w / 2, b - h * 0.55, x + w / 2, b - h * 0.55, x + w / 2, b], pal.wood);
        arch(ctx,x,b,s*0.16,h*0.45,pal.ink);
        shape(ctx, [x - w / 2 - w * 0.28, rb, x, peak, x + w / 2 + w * 0.28, rb], pal.thatch);
        wash(ctx,[x,peak,x+w*0.78,rb,x+w*0.08,rb],0.15);
        withLW(ctx, 0.4, () => {
          line(ctx, x - w * 0.34, rb - 0.4, x - w * 0.08, peak + s * 0.25); line(ctx, x + w * 0.34, rb - 0.4, x + w * 0.08, peak + s * 0.25);
          line(ctx, x, peak, x - 0.8, peak - 1.2); line(ctx, x, peak, x + 0.9, peak - 1.1);
        });
        break;
      }
      case 'polar': { // igloos and snow-roofed turf houses
        if (v < 0.5) { igloo(ctx, x, y, s, pal); break; }
        const W = s * 1.15, H = s * 0.3;
        shape(ctx, [x - W / 2, y, x - W / 2, y - H, x + W / 2, y - H, x + W / 2, y], pal.wood);
        ctx.beginPath(); ctx.moveTo(x - W / 2 - 0.8, y - H + 0.4); ctx.quadraticCurveTo(x, y - H - s * 0.8, x + W / 2 + 0.8, y - H + 0.4); ctx.closePath();
        ctx.fillStyle = pal.snow || '#ffffff'; ctx.fill(); ctx.stroke();
        withLW(ctx, 0.35, () => { for (let i = -2; i <= 2; i++) line(ctx, x + i * W * 0.18, y - H + 0.5, x + i * W * 0.18, y - H + 1.4); });
        dot(ctx, x + W * 0.22, y - H * 0.45, 0.5, pal.ink);
        break;
      }
      case 'fungal': mushHouse(ctx, x, y, s, pal, v); break;
      case 'blessed': return cottage(ctx, x, y, s, style, pal, v);
      case 'cursed': return cottage(ctx, x, y, s, style, pal, v);
      default: return cottage(ctx, x, y, s, style, pal, v);
    }
  }

  function hut(ctx, x, y, s, style, pal) {
    if (style === 'desert') {
      shape(ctx, [x - s * 0.7, y, x - s * 0.45, y - s * 0.5, x + s * 0.45, y - s * 0.5, x + s * 0.7, y], pal.canvas);
      withLW(ctx, 0.4, () => { line(ctx, x - s * 0.15, y - s * 0.5, x - s * 0.22, y); line(ctx, x + s * 0.15, y - s * 0.5, x + s * 0.22, y); });
      return;
    }
    if (style === 'marsh') { house(ctx, x, y, s * 0.8, 'marsh', pal, 0.5); return; }
    if (style === 'polar') { igloo(ctx, x, y, s * 0.85, pal); return; }
    if (style === 'jungle') { house(ctx, x, y, s * 0.85, 'jungle', pal, 0.5); return; }
    if (style === 'fungal') { mushHouse(ctx, x, y, s * 0.8, pal, 0.2); return; }
    shape(ctx, [x - s * 0.32, y, x - s * 0.32, y - s * 0.28, x + s * 0.32, y - s * 0.28, x + s * 0.32, y], pal.wood);
    arch(ctx,x,y,s*0.16,s*0.24,pal.ink);
    ctx.beginPath();ctx.moveTo(x-s*0.53,y-s*0.24);
    ctx.quadraticCurveTo(x-s*0.25,y-s*0.44,x-s*0.03,y-s*0.95);
    ctx.quadraticCurveTo(x+s*0.21,y-s*0.43,x+s*0.53,y-s*0.24);
    ctx.quadraticCurveTo(x,y-s*0.13,x-s*0.53,y-s*0.24);ctx.closePath();
    ctx.fillStyle=style==='northern'?pal.slate:pal.thatch;ctx.fill();ctx.stroke();
    withLW(ctx,0.25,()=>{ for(const t of [-0.3,-0.12,0.14,0.32]) line(ctx,x+s*t,y-s*0.27,x+s*t*0.4,y-s*0.65); });
  }

  function igloo(ctx, x, y, s, pal) {
    const r = s * 0.5, snow = pal.snow || '#ffffff', ex = x + r * 0.55;
    ctx.beginPath(); ctx.moveTo(x - r, y); ctx.bezierCurveTo(x - r, y - r * 1.36, x + r, y - r * 1.36, x + r, y); ctx.closePath();
    ctx.fillStyle = snow; ctx.fill(); ctx.stroke();
    withLW(ctx, 0.35, () => { // snow-block courses
      ctx.beginPath();
      ctx.moveTo(x - r * 0.92, y - r * 0.35); ctx.quadraticCurveTo(x, y - r * 0.5, x + r * 0.92, y - r * 0.35);
      ctx.moveTo(x - r * 0.68, y - r * 0.72); ctx.quadraticCurveTo(x, y - r * 0.86, x + r * 0.68, y - r * 0.72);
      ctx.moveTo(x - r * 0.35, y); ctx.lineTo(x - r * 0.37, y - r * 0.4);
      ctx.moveTo(x + r * 0.1, y - r * 0.42); ctx.lineTo(x + r * 0.08, y - r * 0.78);
      ctx.stroke();
    });
    ctx.beginPath(); ctx.moveTo(ex - r * 0.3, y); ctx.lineTo(ex - r * 0.3, y - r * 0.3); ctx.quadraticCurveTo(ex, y - r * 0.55, ex + r * 0.3, y - r * 0.3); ctx.lineTo(ex + r * 0.3, y); ctx.closePath();
    ctx.fillStyle = snow; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ex - r * 0.13, y); ctx.lineTo(ex - r * 0.13, y - r * 0.15); ctx.arc(ex, y - r * 0.15, r * 0.13, Math.PI, 0); ctx.lineTo(ex + r * 0.13, y); ctx.closePath();
    ctx.fillStyle = pal.ink; ctx.fill();
  }

  // A house grown inside a giant toadstool: door and window in the stalk, a spotted cap for a roof.
  function mushHouse(ctx, x, y, s, pal, v) {
    const sw = s * (0.24 + v * 0.08), hh = s * (0.5 + v * 0.22), cw = s * (0.6 + v * 0.18), cb = y - hh;
    ctx.beginPath(); ctx.moveTo(x - sw * 1.15, y); ctx.quadraticCurveTo(x - sw * 0.85, y - hh * 0.5, x - sw, cb); ctx.lineTo(x + sw, cb);
    ctx.quadraticCurveTo(x + sw * 0.85, y - hh * 0.5, x + sw * 1.15, y); ctx.closePath();
    ctx.fillStyle = pal.shroomStem || pal.building; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 0.7, y); ctx.lineTo(x - 0.7, y - s * 0.2); ctx.arc(x, y - s * 0.2, 0.7, Math.PI, 0); ctx.lineTo(x + 0.7, y); ctx.closePath();
    ctx.fillStyle = pal.ink; ctx.fill();
    dot(ctx, x + sw * 0.5, cb + hh * 0.3, 0.45, pal.ink);
    mushCap(ctx, x, cb + s * 0.04, cw, s * 0.5, pal);
  }
  function mushCap(ctx, x, y, cw, ch, pal) {
    ctx.beginPath(); ctx.moveTo(x - cw, y); ctx.bezierCurveTo(x - cw, y - ch * 1.33, x + cw, y - ch * 1.33, x + cw, y);
    ctx.quadraticCurveTo(x, y + ch * 0.24, x - cw, y); ctx.closePath();
    ctx.fillStyle = pal.shroomCap || pal.roof; ctx.fill(); ctx.stroke();
    for (const [u, t, rr] of [[-0.5, 0.45, 0.09], [0.12, 0.72, 0.11], [0.55, 0.38, 0.08]]) {
      ctx.beginPath(); ctx.ellipse(x + u * cw, y - ch * t, cw * rr, cw * rr * 0.7, 0, 0, TAU);
      ctx.fillStyle = pal.shroomSpot || pal.building; ctx.fill(); withLW(ctx, 0.35, () => ctx.stroke());
    }
  }
  function mushTower(ctx, x, y, w, h, pal) {
    const sw = w * 0.32, cb = y - h;
    ctx.beginPath(); ctx.moveTo(x - sw * 1.3, y); ctx.quadraticCurveTo(x - sw * 0.8, y - h * 0.5, x - sw, cb); ctx.lineTo(x + sw, cb);
    ctx.quadraticCurveTo(x + sw * 0.8, y - h * 0.5, x + sw * 1.3, y); ctx.closePath();
    ctx.fillStyle = pal.shroomStem || pal.building; ctx.fill(); ctx.stroke();
    for (const t of [0.3, 0.6]) dot(ctx, x + (t - 0.45) * sw, y - h * t, 0.5, pal.ink);
    mushCap(ctx, x, cb + w * 0.08, w * 0.95, w * 0.8, pal);
  }

  // Stepped temple pyramid with a stair up the front and a shrine on top (jungle temples and keeps).
  function stepPyramid(ctx, x, y, w, h, n, pal) {
    const sh = h / (n + 0.9), k = 0.6 / n;
    for (let i = 0; i < n; i++) {
      const w0 = w / 2 * (1 - i * k), w1 = w0 - w * 0.05, y0 = y - i * sh;
      shape(ctx, [x - w0, y0, x - w1, y0 - sh, x + w1, y0 - sh, x + w0, y0], pal.stone);
    }
    const ty = y - n * sh, tw = w / 2 * 0.4 * 0.8;
    withLW(ctx, 0.45, () => {
      line(ctx, x - w * 0.07, y, x - w * 0.045, ty); line(ctx, x + w * 0.07, y, x + w * 0.045, ty);
      for (let q = 1; q < n * 2; q++) { const yy = y - q * sh / 2; line(ctx, x - w * 0.06, yy, x + w * 0.06, yy); }
    });
    shape(ctx, [x - tw, ty, x - tw, ty - sh * 0.9, x + tw, ty - sh * 0.9, x + tw, ty], pal.stone);
    shape(ctx, [x - tw - 0.6, ty - sh * 0.85, x, ty - sh * 1.9, x + tw + 0.6, ty - sh * 0.85], pal.thatch);
    ctx.fillStyle = pal.ink; ctx.fillRect(x - tw * 0.3, ty - sh * 0.6, tw * 0.6, sh * 0.6);
  }

  function tent(ctx, x, y, s, pal) {
    shape(ctx, [x - s * 0.55, y, x, y - s * 0.8, x + s * 0.55, y], pal.canvas);
    withLW(ctx, 0.5, () => { line(ctx, x, y - s * 0.8, x, y); line(ctx, x, y - s * 0.8, x, y - s * 1.05); });
    shape(ctx, [x, y - s * 1.05, x + s * 0.3, y - s * 0.97, x, y - s * 0.88], pal.roof);
  }

  function stake(ctx, x, y, pal) {
    withLW(ctx, 0.45, () => shape(ctx, [x - 0.8, y + 0.3, x - 0.8, y - 3.1, x, y - 4.2, x + 0.8, y - 3.1, x + 0.8, y + 0.3], pal.wood));
  }

  function crenTower(ctx, x, y, w, h, fill) {
    const x0 = x - w / 2, top = y - h, m = w / 5;
    shape(ctx, [x0, y, x0, top, x0 + m, top, x0 + m, top + m, x0 + 2 * m, top + m, x0 + 2 * m, top, x0 + 3 * m, top, x0 + 3 * m, top + m,
      x0 + 4 * m, top + m, x0 + 4 * m, top, x0 + w, top, x0 + w, y], fill);
    wash(ctx,[x+w*0.18,y,x+w*0.18,top+m,x+w/2,top+m,x+w/2,y],0.17);
    withLW(ctx,0.3,()=>line(ctx,x0,top+m*1.7,x+w/2,top+m*1.7));
    masonry(ctx,x,y,w,h*0.8);
  }
  function slit(ctx, x, y, h) { withLW(ctx, 0.9, () => line(ctx, x, y, x, y - h)); }

  function roundTower(ctx, x, y, w, h, fill, roof) {
    ctx.beginPath(); ctx.moveTo(x-w/2,y); ctx.lineTo(x-w*0.43,y-h);
    ctx.lineTo(x+w*0.43,y-h); ctx.lineTo(x+w/2,y); ctx.quadraticCurveTo(x,y+w*0.2,x-w/2,y); ctx.closePath();
    ctx.fillStyle=fill;ctx.fill();ctx.stroke();
    wash(ctx,[x+w*0.12,y+0.05,x+w*0.08,y-h,x+w*0.43,y-h,x+w/2,y],0.17);
    masonry(ctx,x,y,w,h);
    arch(ctx,x-w*0.06,y-h*0.34,w*0.15,h*0.15,ctx.strokeStyle);
    arch(ctx,x+w*0.02,y-h*0.71,w*0.13,h*0.11,ctx.strokeStyle);
    ctx.beginPath(); ctx.moveTo(x-w/2-0.7,y-h+0.3);
    ctx.quadraticCurveTo(x-w*0.13,y-h-w*0.5,x,y-h-w*1.25);
    ctx.quadraticCurveTo(x+w*0.19,y-h-w*0.4,x+w/2+0.7,y-h+0.3);
    ctx.quadraticCurveTo(x,y-h+w*0.27,x-w/2-0.7,y-h+0.3);ctx.closePath();ctx.fillStyle=roof;ctx.fill();ctx.stroke();
    withLW(ctx,0.3,()=>line(ctx,x,y-h-w*1.12,x+w*0.2,y-h+0.2));
  }

  function woodTower(ctx, x, y, w, h, pal) {
    const pt = y - h * 0.68;
    withLW(ctx, 0.7, () => {
      line(ctx, x - w / 2, y, x - w / 3, pt); line(ctx, x + w / 2, y, x + w / 3, pt);
      line(ctx, x - w * 0.42, y - h * 0.15, x + w * 0.37, pt + h * 0.12); line(ctx, x + w * 0.42, y - h * 0.15, x - w * 0.37, pt + h * 0.12);
    });
    shape(ctx, [x - w / 2, pt, x - w / 2, pt - h * 0.18, x + w / 2, pt - h * 0.18, x + w / 2, pt], pal.wood);
    shape(ctx, [x - w / 2 - 0.8, pt - h * 0.18, x, pt - h * 0.42, x + w / 2 + 0.8, pt - h * 0.18], pal.thatch);
  }

  function flag(ctx, x, y, h, pal) {
    withLW(ctx, 0.45, () => line(ctx, x, y, x, y - h));
    ctx.beginPath();ctx.moveTo(x,y-h);ctx.bezierCurveTo(x+h*0.24,y-h*1.12,x+h*0.4,y-h*0.68,x+h*0.68,y-h*0.91);
    ctx.lineTo(x+h*0.58,y-h*0.58);ctx.bezierCurveTo(x+h*0.38,y-h*0.43,x+h*0.22,y-h*0.81,x,y-h*0.66);ctx.closePath();
    ctx.fillStyle=pal.roof;ctx.fill();withLW(ctx,0.4,()=>ctx.stroke());
  }

  function keep(ctx, x, y, w, h, style, pal) {
    if (style === 'jungle') { stepPyramid(ctx, x, y, w * 1.6, h * 0.95, 3, pal); return; }
    if (style === 'fungal') { mushTower(ctx, x, y, w, h * 0.85, pal); return; }
    if (style === 'desert') {
      shape(ctx, [x - w / 2, y, x - w / 2, y - h, x + w / 2, y - h, x + w / 2, y], pal.sand);
      line(ctx, x - w / 2 - 0.6, y - h, x + w / 2 + 0.6, y - h);
      dome(ctx, x, y - h, w * 0.34, pal);
    } else if (style === 'northern' || style === 'woodland' || style === 'polar') {
      shape(ctx, [x - w / 2, y, x - w / 2, y - h, x + w / 2, y - h, x + w / 2, y], pal.wood);
      shape(ctx, [x - w / 2 - 1, y - h + 0.3, x, y - h - w * 0.95, x + w / 2 + 1, y - h + 0.3], pal.slate);
    } else crenTower(ctx, x, y, w, h, style === 'mountain' ? pal.stone : pal.building);
    if (style === 'blessed') shape(ctx, [x - w * 0.42, y - h, x, y - h - w * 1.1, x + w * 0.42, y - h], pal.roof);
    if (style === 'cursed') withLW(ctx, 0.5, () => line(ctx, x + w * 0.1, y - h, x - w * 0.06, y - h * 0.72, x + w * 0.12, y - h * 0.5));
    slit(ctx, x - w * 0.18, y - h * 0.45, h * 0.14);
    slit(ctx, x + w * 0.18, y - h * 0.45, h * 0.14);
  }

  function dome(ctx, x, y, r, pal) {
    ctx.beginPath(); ctx.moveTo(x - r, y); ctx.bezierCurveTo(x - r, y - r * 1.3, x + r, y - r * 1.3, x + r, y); ctx.closePath();
    ctx.fillStyle = pal.dome; ctx.fill(); ctx.stroke();
    ctx.save();ctx.globalAlpha*=0.18;ctx.fillStyle=pal.ink;ctx.beginPath();ctx.moveTo(x+r*0.15,y-r*0.95);
    ctx.bezierCurveTo(x+r*0.8,y-r*0.8,x+r,y-r*0.3,x+r,y);ctx.lineTo(x+r*0.3,y);
    ctx.quadraticCurveTo(x+r*0.65,y-r*0.4,x+r*0.15,y-r*0.95);ctx.fill();ctx.restore();
    withLW(ctx, 0.5, () => line(ctx, x, y - r * 0.98, x, y - r * 1.4));
  }
  function minaret(ctx, x, y, h, pal) {
    shape(ctx, [x - 1.1, y, x - 1.1, y - h, x + 1.1, y - h, x + 1.1, y], pal.sand);
    line(ctx, x - 1.8, y - h * 0.7, x + 1.8, y - h * 0.7);
    shape(ctx, [x - 1.4, y - h, x, y - h - 3, x + 1.4, y - h], pal.dome);
  }

  function church(ctx, x, y, s, style, pal) {
    if (style === 'jungle') { stepPyramid(ctx, x, y, s * 1.5, s * 1.25, 3, pal); return; }
    if (style === 'fungal') {
      mushTower(ctx, x, y, s * 0.9, s * 0.9, pal);
      withLW(ctx, 0.5, () => line(ctx, x, y - s * 1.6, x, y - s * 2.0));
      dot(ctx, x, y - s * 2.02, 0.6, pal.gold || pal.ink);
      return;
    }
    if (style === 'desert') {
      shape(ctx, [x - s * 0.6, y, x - s * 0.6, y - s * 0.55, x + s * 0.6, y - s * 0.55, x + s * 0.6, y], pal.sand);
      dome(ctx, x - s * 0.05, y - s * 0.55, s * 0.4, pal);
      minaret(ctx, x + s * 0.72, y, s * 1.35, pal);
      return;
    }
    if (style === 'northern' || style === 'polar') {
      shape(ctx, [x - s * 0.55, y, x - s * 0.55, y - s * 0.45, x + s * 0.55, y - s * 0.45, x + s * 0.55, y], pal.wood);
      shape(ctx, [x - s * 0.72, y - s * 0.42, x - s * 0.3, y - s * 0.8, x + s * 0.3, y - s * 0.8, x + s * 0.72, y - s * 0.42], pal.slate);
      shape(ctx, [x - s * 0.42, y - s * 0.78, x - s * 0.12, y - s * 1.1, x + s * 0.12, y - s * 1.1, x + s * 0.42, y - s * 0.78], pal.slate);
      shape(ctx, [x - s * 0.18, y - s * 1.08, x, y - s * 1.55, x + s * 0.18, y - s * 1.08], pal.slate);
      return;
    }
    const body = style === 'mountain' ? pal.stone : style === 'woodland' || style === 'marsh' ? pal.wood : pal.building;
    shape(ctx, [x - s * 0.35, y, x - s * 0.35, y - s * 0.5, x + s * 0.7, y - s * 0.5, x + s * 0.7, y], body);
    for(const u of [0,0.25,0.5]) arch(ctx,x+s*u,y-s*0.12,s*0.1,s*0.24,pal.ink);
    shape(ctx, [x - s * 0.4, y - s * 0.48, x - s * 0.25, y - s * 0.82, x + s * 0.6, y - s * 0.82, x + s * 0.75, y - s * 0.48], pal.roof);
    shape(ctx, [x - s * 0.72, y, x - s * 0.72, y - s * 0.95, x - s * 0.32, y - s * 0.95, x - s * 0.32, y], body);
    wash(ctx,[x-s*0.44,y,x-s*0.44,y-s*0.95,x-s*0.32,y-s*0.95,x-s*0.32,y]);
    arch(ctx,x-s*0.52,y,s*0.17,s*0.34,pal.ink);
    arch(ctx,x-s*0.52,y-s*0.56,s*0.11,s*0.22,pal.ink);
    shape(ctx, [x - s * 0.78, y - s * 0.93, x - s * 0.52, y - s * 1.7, x - s * 0.26, y - s * 0.93], pal.slate);
    withLW(ctx, 0.5, () => { line(ctx, x - s * 0.52, y - s * 1.7, x - s * 0.52, y - s * 1.95); line(ctx, x - s * 0.6, y - s * 1.86, x - s * 0.44, y - s * 1.86); });
  }

  function cathedral(ctx, x, y, s, style, pal) {
    if (style === 'jungle') { stepPyramid(ctx, x, y, s * 2.4, s * 1.9, 4, pal); return; }
    if (style === 'fungal') {
      mushTower(ctx, x - s * 0.8, y + 0.5, s * 0.7, s * 0.8, pal);
      mushTower(ctx, x + s * 0.85, y + 0.8, s * 0.65, s * 0.7, pal);
      mushTower(ctx, x, y + 1.2, s, s * 1.35, pal);
      return;
    }
    if (style === 'desert') {
      shape(ctx, [x - s, y, x - s, y - s * 0.6, x + s, y - s * 0.6, x + s, y], pal.sand);
      dome(ctx, x, y - s * 0.6, s * 0.62, pal);
      dome(ctx, x - s * 0.62, y - s * 0.6, s * 0.25, pal); dome(ctx, x + s * 0.62, y - s * 0.6, s * 0.25, pal);
      minaret(ctx, x - s * 1.15, y, s * 1.9, pal); minaret(ctx, x + s * 1.15, y, s * 1.9, pal);
      return;
    }
    const body = style === 'mountain' ? pal.stone : style === 'northern' || style === 'woodland' || style === 'polar' ? pal.wood : pal.building;
    shape(ctx, [x - s * 0.5, y, x - s * 0.5, y - s * 0.62, x + s * 0.95, y - s * 0.62, x + s * 0.95, y], body);
    shape(ctx, [x - s * 0.55, y - s * 0.6, x - s * 0.35, y - s * 1.0, x + s * 0.85, y - s * 1.0, x + s, y - s * 0.6], pal.roof);
    for (const tx of [-0.95, -0.48]) {
      shape(ctx, [x + s * tx - s * 0.22, y, x + s * tx - s * 0.22, y - s * 1.2, x + s * tx + s * 0.22, y - s * 1.2, x + s * tx + s * 0.22, y], body);
      shape(ctx, [x + s * tx - s * 0.27, y - s * 1.18, x + s * tx, y - s * 2.05, x + s * tx + s * 0.27, y - s * 1.18], pal.slate);
    }
    ctx.beginPath(); ctx.arc(x - s * 0.72, y - s * 0.72, s * 0.12, 0, TAU); ctx.fillStyle = pal.roofAlt; ctx.fill(); ctx.stroke();
    withLW(ctx, 0.5, () => { for (let i = 0; i < 4; i++) line(ctx, x + s * (0.05 + i * 0.22), y - s * 0.15, x + s * (0.05 + i * 0.22), y - s * 0.42); });
  }

  function columnTemple(ctx, x, y, s, style, pal) {
    if (style === 'jungle') { stepPyramid(ctx, x, y, s * 1.5, s * 1.15, 3, pal); return; }
    const fill = style === 'desert' ? pal.sand : pal.stone, w = s;
    shape(ctx, [x - w * 0.62, y, x - w * 0.62, y - s * 0.12, x + w * 0.62, y - s * 0.12, x + w * 0.62, y], fill);
    for (let i = 0; i < 5; i++) {
      const cx = x - w * 0.48 + i * w * 0.24;
      shape(ctx, [cx - s * 0.05, y - s * 0.12, cx - s * 0.05, y - s * 0.62, cx + s * 0.05, y - s * 0.62, cx + s * 0.05, y - s * 0.12], fill);
    }
    shape(ctx, [x - w * 0.6, y - s * 0.62, x - w * 0.6, y - s * 0.72, x + w * 0.6, y - s * 0.72, x + w * 0.6, y - s * 0.62], fill);
    shape(ctx, [x - w * 0.64, y - s * 0.72, x, y - s * 1.02, x + w * 0.64, y - s * 0.72], style === 'desert' ? pal.dome : pal.roof);
  }

  function palm(ctx, x, y, s, pal) {
    const tx = x + s * 0.15, ty = y - s;
    withLW(ctx, 0.9, () => { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - s * 0.05, y - s * 0.5, tx, ty); ctx.stroke(); });
    ctx.fillStyle = pal.treeFill;
    for (const [dx, dy] of [[-0.55, 0.15], [-0.35, -0.2], [0.05, -0.3], [0.45, -0.18], [0.6, 0.18]]) {
      const ex = tx + dx * s, ey = ty + dy * s;
      ctx.beginPath(); ctx.moveTo(tx, ty);
      ctx.quadraticCurveTo((tx + ex) / 2 + 0.6, (ty + ey) / 2 - s * 0.18, ex, ey);
      ctx.quadraticCurveTo((tx + ex) / 2 - 0.6, (ty + ey) / 2 - s * 0.05, tx, ty);
      ctx.fill(); withLW(ctx, 0.5, () => ctx.stroke());
    }
  }
  function smallTree(ctx, x, y, s, pal) {
    if (pal.art==='atlas') { atlasTree(ctx,x,y,s,pal,'tree');return; }
    withLW(ctx, 0.6, () => line(ctx, x, y, x, y - s * 0.4));
    ctx.beginPath(); ctx.ellipse(x, y - s * 0.62, s * 0.3, s * 0.3, 0, 0, TAU); ctx.fillStyle = pal.treeFill; ctx.fill(); ctx.stroke();
  }
  function smallPine(ctx, x, y, s, pal) {
    if (pal.art==='atlas') { atlasTree(ctx,x,y,s,pal,'pine');return; }
    withLW(ctx, 0.6, () => line(ctx, x, y, x, y - s * 0.2));
    shape(ctx, [x - s * 0.25, y - s * 0.2, x, y - s, x + s * 0.25, y - s * 0.2], pal.pineFill);
  }
  function atlasTree(ctx,x,y,s,pal,kind) {
    const v=AtlasArt.get(kind,Math.abs(Math.round(x*3+y*7)));
    ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.lineWidth=0.45/s;
    ctx.fillStyle=kind==='pine'?pal.pineFill:pal.treeFill;ctx.fill(v.fill);
    ctx.stroke(v.ink||v.fill);ctx.stroke(v.trunk);ctx.lineWidth=0.22/s;ctx.stroke(v.detail);ctx.restore();
  }
  function rock(ctx, x, y, s, pal) { shape(ctx, [x - s * 0.5, y, x - s * 0.35, y - s * 0.45, x + s * 0.05, y - s * 0.6, x + s * 0.45, y - s * 0.3, x + s * 0.5, y], pal.stone); }
  function reeds(ctx, x, y, s) { withLW(ctx, 0.5, () => { line(ctx, x - s * 0.2, y, x - s * 0.3, y - s * 0.7); line(ctx, x, y, x, y - s * 0.9); line(ctx, x + s * 0.2, y, x + s * 0.32, y - s * 0.65); }); }
  function jungleDecor(ctx, x, y, s, pal) {
    if (Math.round(x * 10) & 1) { palm(ctx, x, y, s, pal); return; }
    withLW(ctx, 0.6, () => line(ctx, x, y, x, y - s * 0.4));
    ctx.beginPath(); ctx.ellipse(x, y - s * 0.6, s * 0.4, s * 0.27, 0, 0, TAU); ctx.fillStyle = pal.jungleFill || pal.treeFill; ctx.fill(); ctx.stroke();
  }
  function snowPine(ctx, x, y, s, pal) {
    smallPine(ctx, x, y, s, pal);
    shape(ctx, [x - s * 0.11, y - s * 0.64, x, y - s, x + s * 0.11, y - s * 0.64], pal.snow || '#ffffff');
  }
  function smallShroom(ctx, x, y, s, pal) {
    withLW(ctx, 0.9, () => line(ctx, x, y, x + s * 0.03, y - s * 0.45));
    ctx.beginPath(); ctx.moveTo(x - s * 0.32, y - s * 0.42); ctx.bezierCurveTo(x - s * 0.3, y - s * 0.9, x + s * 0.36, y - s * 0.9, x + s * 0.38, y - s * 0.42); ctx.closePath();
    ctx.fillStyle = pal.shroomCap || pal.roof; ctx.fill(); ctx.stroke();
    dot(ctx, x - s * 0.08, y - s * 0.62, s * 0.06, pal.shroomSpot || pal.building);
  }
  function blossomTree(ctx, x, y, s, pal) {
    smallTree(ctx, x, y, s, pal);
    for (const [dx, dy] of [[-0.12, -0.7], [0.1, -0.78], [0.14, -0.55], [-0.05, -0.52]]) dot(ctx, x + dx * s, y + dy * s, s * 0.055, pal.blossom || pal.building);
  }
  function deadSapling(ctx, x, y, s) {
    withLW(ctx, 0.8, () => {
      line(ctx, x, y, x + s * 0.04, y - s * 0.8); line(ctx, x + s * 0.02, y - s * 0.45, x - s * 0.25, y - s * 0.72);
      line(ctx, x + s * 0.03, y - s * 0.6, x + s * 0.28, y - s * 0.85); line(ctx, x - s * 0.15, y - s * 0.6, x - s * 0.2, y - s * 0.9);
    });
  }

  function well(ctx, x, y, s, pal) {
    ctx.beginPath(); ctx.ellipse(x, y - s * 0.2, s * 0.45, s * 0.2, 0, 0, TAU); ctx.fillStyle = pal.stone; ctx.fill(); ctx.stroke();
    withLW(ctx, 0.6, () => { line(ctx, x - s * 0.4, y - s * 0.2, x - s * 0.4, y - s * 0.9); line(ctx, x + s * 0.4, y - s * 0.2, x + s * 0.4, y - s * 0.9); });
    shape(ctx, [x - s * 0.6, y - s * 0.85, x, y - s * 1.2, x + s * 0.6, y - s * 0.85], pal.roof);
  }

  function windmill(ctx, x, y, s, pal, v) {
    shape(ctx, [x - s * 0.28, y, x - s * 0.18, y - s * 0.85, x + s * 0.18, y - s * 0.85, x + s * 0.28, y], pal.building);
    shape(ctx, [x - s * 0.24, y - s * 0.83, x, y - s * 1.08, x + s * 0.24, y - s * 0.83], pal.roof);
    const hx = x, hy = y - s * 0.82, a0 = v * Math.PI / 2 + 0.3;
    for (let k = 0; k < 4; k++) {
      const a = a0 + k * Math.PI / 2, ex = hx + Math.cos(a) * s * 0.8, ey = hy + Math.sin(a) * s * 0.8;
      const px = -Math.sin(a) * s * 0.13, py = Math.cos(a) * s * 0.13;
      withLW(ctx, 0.6, () => line(ctx, hx, hy, ex, ey));
      withLW(ctx, 0.45, () => shape(ctx, [hx + Math.cos(a) * s * 0.25, hy + Math.sin(a) * s * 0.25, ex, ey, ex + px, ey + py, hx + Math.cos(a) * s * 0.25 + px, hy + Math.sin(a) * s * 0.25 + py], pal.canvas));
    }
    dot(ctx, hx, hy, 0.7, pal.ink);
  }

  function barn(ctx, x, y, s, pal) {
    const w = s * 1.3, h = s * 0.55;
    shape(ctx, [x - w / 2, y, x - w / 2, y - h, x + w / 2, y - h, x + w / 2, y], pal.wood);
    shape(ctx, [x - w / 2 - 0.6, y - h, x - w / 2 + s * 0.12, y - h - s * 0.32, x, y - h - s * 0.5, x + w / 2 - s * 0.12, y - h - s * 0.32, x + w / 2 + 0.6, y - h], pal.roof);
    withLW(ctx, 0.5, () => { shape(ctx, [x - s * 0.2, y, x - s * 0.2, y - h * 0.75, x + s * 0.2, y - h * 0.75, x + s * 0.2, y]); line(ctx, x - s * 0.2, y, x + s * 0.2, y - h * 0.75); line(ctx, x + s * 0.2, y, x - s * 0.2, y - h * 0.75); });
  }
  function haystack(ctx, x, y, s, pal) {
    ctx.beginPath(); ctx.moveTo(x - s * 0.4, y); ctx.quadraticCurveTo(x - s * 0.45, y - s * 0.8, x, y - s * 0.8); ctx.quadraticCurveTo(x + s * 0.45, y - s * 0.8, x + s * 0.4, y); ctx.closePath();
    ctx.fillStyle = pal.thatch; ctx.fill(); ctx.stroke();
    withLW(ctx, 0.4, () => { line(ctx, x - s * 0.25, y - s * 0.3, x + s * 0.25, y - s * 0.35); line(ctx, x - s * 0.2, y - s * 0.55, x + s * 0.2, y - s * 0.58); });
  }
  function fieldPlot(ctx, f, pal) {
    const p = [f.x - f.w / 2 + f.sk, f.y - f.h / 2, f.x + f.w / 2 + f.sk, f.y - f.h / 2, f.x + f.w / 2 - f.sk, f.y + f.h / 2, f.x - f.w / 2 - f.sk, f.y + f.h / 2];
    ctx.save();
    withLW(ctx, 0.5, () => shape(ctx, p, pal[f.c]));
    ctx.clip();
    ctx.globalAlpha = 0.5;
    withLW(ctx, 0.3, () => {
      ctx.beginPath();
      if (f.dir) for (let yy = f.y - f.h / 2 + 1.2; yy < f.y + f.h / 2; yy += 1.3) { ctx.moveTo(f.x - f.w, yy); ctx.lineTo(f.x + f.w, yy); }
      else for (let xx = f.x - f.w; xx < f.x + f.w; xx += 1.4) { ctx.moveTo(xx, f.y - f.h); ctx.lineTo(xx - f.sk * 1.5, f.y + f.h); }
      ctx.stroke();
    });
    ctx.restore();
  }
  function fence(ctx, x0, y0, x1, y1) {
    withLW(ctx, 0.45, () => {
      line(ctx, x0, y0 - 1.2, x1, y1 - 1.2);
      const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 2.2));
      for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; line(ctx, x, y, x, y - 1.8); }
    });
  }

  function mound(ctx, x, y, w, h, pal) {
    ctx.beginPath(); ctx.moveTo(x - w, y); ctx.bezierCurveTo(x - w * 0.6, y - h * 1.3, x + w * 0.6, y - h * 1.3, x + w, y); ctx.closePath();
    ctx.fillStyle = pal.hillFill; ctx.fill(); ctx.stroke();
  }
  function mineEntrance(ctx, x, y, s, pal) {
    mound(ctx, x, y, s, s * 0.75, pal);
    const r = s * 0.24;
    ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x - r, y - s * 0.28); ctx.arc(x, y - s * 0.28, r, Math.PI, 0); ctx.lineTo(x + r, y); ctx.closePath();
    ctx.fillStyle = pal.ink; ctx.fill();
    ctx.strokeStyle = pal.wood;
    withLW(ctx, 1.1, () => { line(ctx, x - r - 0.5, y, x - r - 0.5, y - s * 0.5); line(ctx, x + r + 0.5, y, x + r + 0.5, y - s * 0.5); line(ctx, x - r - 1.2, y - s * 0.5, x + r + 1.2, y - s * 0.5); });
    ctx.strokeStyle = pal.ink;
  }
  function track(ctx, x, y, len, dir) {
    withLW(ctx, 0.4, () => {
      line(ctx, x - 1, y, x - 1 + dir * len * 0.4, y + len); line(ctx, x + 1, y, x + 1 + dir * len * 0.4, y + len);
      for (let t = 0.2; t < 1; t += 0.25) line(ctx, x - 1.6 + dir * len * 0.4 * t, y + len * t, x + 1.6 + dir * len * 0.4 * t, y + len * t);
    });
  }
  function spoil(ctx, x, y, s, pal) {
    ctx.beginPath(); ctx.moveTo(x - s, y); ctx.quadraticCurveTo(x, y - s * 1.1, x + s, y); ctx.closePath(); ctx.fillStyle = pal.stone; ctx.fill(); ctx.stroke();
    for (let i = 0; i < 4; i++) dot(ctx, x - s * 0.5 + i * s * 0.33, y - s * 0.2 - (i % 2) * s * 0.2, 0.35, pal.ink);
  }
  function cart(ctx, x, y, pal) {
    withLW(ctx, 0.5, () => shape(ctx, [x - 2, y - 1, x - 1.6, y - 3, x + 1.6, y - 3, x + 2, y - 1], pal.wood));
    ctx.beginPath(); ctx.arc(x - 1.1, y - 0.5, 0.7, 0, TAU); ctx.arc(x + 1.1, y - 0.5, 0.7, 0, TAU); ctx.fillStyle = pal.ink; ctx.fill();
  }
  function headframe(ctx, x, y, s, pal) {
    ctx.strokeStyle = pal.ink;
    withLW(ctx, 0.8, () => { line(ctx, x - s * 0.35, y, x, y - s * 1.2, x + s * 0.35, y); line(ctx, x - s * 0.2, y - s * 0.55, x + s * 0.2, y - s * 0.55); });
    ctx.beginPath(); ctx.arc(x, y - s * 1.15, s * 0.16, 0, TAU); ctx.fillStyle = pal.wood; ctx.fill(); ctx.stroke();
  }
  function smoke(ctx, x, y) {
    ctx.save(); ctx.globalAlpha = 0.55;
    withLW(ctx, 0.5, () => { ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x + 2, y - 2, x - 2, y - 4, x + 1, y - 6.5); ctx.stroke(); });
    ctx.restore();
  }
  function dwarfGate(ctx, x, y, s, pal) {
    shape(ctx, [x - s * 1.3, y, x - s * 1.2, y - s * 0.9, x - s * 0.8, y - s * 1.35, x - s * 0.2, y - s * 1.2, x + s * 0.3, y - s * 1.5, x + s * 0.9, y - s * 1.2, x + s * 1.3, y - s * 0.7, x + s * 1.35, y], pal.stone);
    withLW(ctx, 0.35, () => { for (let i = 0; i < 5; i++) line(ctx, x + s * (0.55 + i * 0.12), y - s * (1.1 - i * 0.12), x + s * (0.75 + i * 0.12), y - s * (0.95 - i * 0.12)); });
    for (const px of [-0.52, 0.52]) shape(ctx, [x + s * px - s * 0.1, y - s * 0.15, x + s * px - s * 0.1, y - s * 1.0, x + s * px + s * 0.1, y - s * 1.0, x + s * px + s * 0.1, y - s * 0.15], pal.building);
    shape(ctx, [x - s * 0.66, y - s * 1.0, x - s * 0.66, y - s * 1.12, x + s * 0.66, y - s * 1.12, x + s * 0.66, y - s * 1.0], pal.building);
    shape(ctx, [x - s * 0.35, y - s * 0.15, x - s * 0.35, y - s * 0.95, x + s * 0.35, y - s * 0.95, x + s * 0.35, y - s * 0.15], pal.slate);
    withLW(ctx, 0.5, () => { line(ctx, x, y - s * 0.15, x, y - s * 0.95); line(ctx, x - s * 0.2, y - s * 0.6, x - s * 0.1, y - s * 0.7); line(ctx, x + s * 0.2, y - s * 0.6, x + s * 0.1, y - s * 0.7); });
    withLW(ctx, 0.6, () => { for (let i = 0; i < 3; i++) line(ctx, x - s * (0.4 + i * 0.12), y - s * 0.15 + i * s * 0.12, x + s * (0.4 + i * 0.12), y - s * 0.15 + i * s * 0.12); });
  }
  // A rock face cut in benches: the hill it is cut from behind, the pale cut stone stepping down in front of it.
  function quarryFace(ctx, x, y, s, pal, benches) {
    mound(ctx, x, y, s * 1.35, s * 1.0, pal);
    // The cut: a sheer wall at the back and on the right, and on the left the benches it was worked down in, each a
    // step lower and further out.
    const n = benches + 1, h = s * 0.86, each = h / n, x1 = x + s * 0.8, step = s * 0.3, x0 = x - s * 0.82;
    const p = [x0, y];
    for (let i = 0; i < n; i++) { p.push(x0 + step * i, y - each * (i + 1)); if (i < n - 1) p.push(x0 + step * (i + 1), y - each * (i + 1)); }
    p.push(x1 - s * 0.1, y - h, x1, y);
    shape(ctx, p, pal.stone);
    // (each bench's floor, running back to the wall; and a few of the clefts the blocks are split along)
    withLW(ctx, 0.35, () => { for (let i = 1; i < n; i++) line(ctx, x0 + step * i, y - each * i, x1 - s * 0.1 * i / n, y - each * i); });
    ctx.save(); ctx.globalAlpha *= 0.55;
    withLW(ctx, 0.28, () => {
      for (let i = 0; i < n; i++) {
        const lo = x0 + step * i, yy = y - each * i, w = x1 - lo;
        for (const t of i % 2 ? [0.3, 0.72] : [0.18, 0.5, 0.85]) line(ctx, lo + w * t, yy - each * 0.12, lo + w * t + each * 0.08, yy - each * 0.88);
      }
    });
    ctx.restore();
  }
  // Squared blocks of stone, waiting for the cart (n: one, two side by side, or a third on top).
  function stoneBlocks(ctx, x, y, s, pal, n = 2) {
    withLW(ctx, 0.45, () => {
      shape(ctx, [x - s * 0.55, y, x - s * 0.55, y - s * 0.42, x + s * 0.05, y - s * 0.42, x + s * 0.05, y], pal.stone);
      if (n > 1) shape(ctx, [x + s * 0.05, y + s * 0.06, x + s * 0.05, y - s * 0.34, x + s * 0.6, y - s * 0.34, x + s * 0.6, y + s * 0.06], pal.stone);
      if (n > 2) shape(ctx, [x - s * 0.3, y - s * 0.42, x - s * 0.3, y - s * 0.8, x + s * 0.3, y - s * 0.8, x + s * 0.3, y - s * 0.42], pal.stone);
    });
  }
  // A timber crane: two legs, a jib, and a block on its rope.
  function derrick(ctx, x, y, s, pal) {
    ctx.strokeStyle = pal.ink;
    withLW(ctx, 0.75, () => { line(ctx, x - s * 0.3, y, x, y - s * 1.15, x + s * 0.3, y); line(ctx, x, y - s * 1.15, x + s * 0.8, y - s * 0.85); });
    withLW(ctx, 0.35, () => { line(ctx, x - s * 0.16, y - s * 0.55, x + s * 0.16, y - s * 0.55); line(ctx, x + s * 0.8, y - s * 0.85, x + s * 0.8, y - s * 0.36); });
    withLW(ctx, 0.4, () => shape(ctx, [x + s * 0.64, y - s * 0.36, x + s * 0.64, y - s * 0.1, x + s * 0.96, y - s * 0.1, x + s * 0.96, y - s * 0.36], pal.stone));
  }
  // A pile of logs seen from their ends (n in the bottom row), a felled trunk, a stump.
  function logPile(ctx, x, y, s, pal, n = 3) {
    const r = s * 0.17;
    withLW(ctx, 0.4, () => {
      for (let row = 0; row < n; row++) for (let i = 0; i < n - row; i++) {
        const cx = x + (i - (n - row - 1) / 2) * r * 2, cy = y - r - row * r * 1.72;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fillStyle = pal.wood; ctx.fill(); ctx.stroke();
      }
    });
    withLW(ctx, 0.5, () => { line(ctx, x - r * n - 0.3, y, x - r * n - 0.3, y - r * 2.4); line(ctx, x + r * n + 0.3, y, x + r * n + 0.3, y - r * 2.4); });
  }
  function felledTrunk(ctx, x, y, len, pal, dir = 1) {
    withLW(ctx, 0.45, () => {
      shape(ctx, [x - len / 2, y, x - len / 2, y - 1.3, x + len / 2, y - 1.3 - dir * 0.5, x + len / 2, y - dir * 0.5], pal.wood);
      ctx.beginPath(); ctx.ellipse(x + len / 2, y - 0.65 - dir * 0.5, 0.42, 0.66, 0, 0, TAU); ctx.fillStyle = pal.building; ctx.fill(); ctx.stroke();
      line(ctx, x - len * 0.18, y - 1.3, x - len * 0.3, y - 2.3); line(ctx, x + len * 0.12, y - 1.35, x + len * 0.2, y - 2.1);
    });
  }
  function stump(ctx, x, y, pal) {
    withLW(ctx, 0.4, () => {
      shape(ctx, [x - 0.85, y, x - 0.7, y - 0.95, x + 0.7, y - 0.95, x + 0.85, y], pal.wood);
      ctx.beginPath(); ctx.ellipse(x, y - 0.95, 0.7, 0.3, 0, 0, TAU); ctx.fillStyle = pal.building; ctx.fill(); ctx.stroke();
    });
  }
  // An open shed with a trunk on the saw-bench under it, and the long saw standing in the cut.
  function sawShed(ctx, x, y, s, pal) {
    const w = s * 1.5, h = s * 0.52;
    withLW(ctx, 0.6, () => { for (const t of [-0.5, -0.17, 0.17, 0.5]) line(ctx, x + w * t, y, x + w * t, y - h); });
    withLW(ctx, 0.45, () => {
      shape(ctx, [x - w * 0.44, y - h * 0.28, x - w * 0.44, y - h * 0.56, x + w * 0.44, y - h * 0.56, x + w * 0.44, y - h * 0.28], pal.wood);
      line(ctx, x - w * 0.3, y, x - w * 0.3, y - h * 0.28); line(ctx, x + w * 0.3, y, x + w * 0.3, y - h * 0.28);
      line(ctx, x + w * 0.06, y - h * 0.05, x + w * 0.06, y - h * 0.95);
    });
    shape(ctx, [x - w / 2 - 0.7, y - h, x - w * 0.3, y - h - s * 0.42, x + w * 0.3, y - h - s * 0.42, x + w / 2 + 0.7, y - h], pal.roof);
    wash(ctx, [x, y - h - s * 0.42, x + w * 0.3, y - h - s * 0.42, x + w / 2 + 0.7, y - h, x + w * 0.05, y - h], 0.14);
  }
  function plankStack(ctx, x, y, s, pal) {
    withLW(ctx, 0.4, () => {
      shape(ctx, [x - s * 0.5, y, x - s * 0.5, y - s * 0.42, x + s * 0.5, y - s * 0.42, x + s * 0.5, y], pal.building);
      for (let i = 1; i < 4; i++) line(ctx, x - s * 0.5, y - s * 0.105 * i, x + s * 0.5, y - s * 0.105 * i);
    });
  }

  function lighthouse(ctx, x, y, s, pal) {
    shape(ctx, [x - s * 0.22, y, x - s * 0.13, y - s * 1.25, x + s * 0.13, y - s * 1.25, x + s * 0.22, y], pal.building);
    shape(ctx, [x - s * 0.2, y - s * 0.35, x - s * 0.17, y - s * 0.6, x + s * 0.17, y - s * 0.6, x + s * 0.2, y - s * 0.35], pal.roof);
    shape(ctx, [x - s * 0.16, y - s * 0.85, x - s * 0.14, y - s * 1.05, x + s * 0.14, y - s * 1.05, x + s * 0.16, y - s * 0.85], pal.roof);
    shape(ctx, [x - s * 0.17, y - s * 1.25, x - s * 0.17, y - s * 1.45, x + s * 0.17, y - s * 1.45, x + s * 0.17, y - s * 1.25], pal.canvas);
    shape(ctx, [x - s * 0.22, y - s * 1.45, x, y - s * 1.65, x + s * 0.22, y - s * 1.45], pal.slate);
    withLW(ctx, 0.4, () => { for (const a of [-2.8, -2.4, -0.7, -0.3]) line(ctx, x + Math.cos(a) * s * 0.3, y - s * 1.35 + Math.sin(a) * s * 0.3, x + Math.cos(a) * s * 0.55, y - s * 1.35 + Math.sin(a) * s * 0.55); });
  }
  function boat(ctx, b, pal) {
    const { x, y } = b, s = b.kind === 'ship' ? 9 : b.kind === 'sail' ? 6.5 : 4.5;
    ctx.save(); ctx.translate(x, y); ctx.scale(b.fl, 1);
    if (b.kind === 'row') {
      ctx.beginPath(); ctx.moveTo(-s * 0.5, -s * 0.12); ctx.quadraticCurveTo(0, s * 0.25, s * 0.5, -s * 0.12); ctx.closePath();
      ctx.fillStyle = pal.wood; ctx.fill(); ctx.stroke();
    } else if (b.kind === 'sail') {
      ctx.beginPath(); ctx.moveTo(-s * 0.5, -s * 0.1); ctx.quadraticCurveTo(0, s * 0.22, s * 0.55, -s * 0.12); ctx.closePath();
      ctx.fillStyle = pal.wood; ctx.fill(); ctx.stroke();
      withLW(ctx, 0.5, () => line(ctx, 0, -s * 0.05, 0, -s));
      shape(ctx, [0.3, -s * 0.95, 0.3, -s * 0.18, s * 0.48, -s * 0.18], pal.canvas);
    } else {
      shape(ctx, [-s * 0.6, -s * 0.22, s * 0.62, -s * 0.22, s * 0.45, s * 0.06, -s * 0.5, s * 0.06], pal.wood);
      for (const mx of [-0.2, 0.22]) {
        withLW(ctx, 0.5, () => line(ctx, s * mx, -s * 0.22, s * mx, -s * 1.15));
        ctx.beginPath(); ctx.moveTo(s * mx - s * 0.2, -s * 1.0); ctx.quadraticCurveTo(s * mx, -s * 0.9, s * mx + s * 0.2, -s * 1.0);
        ctx.lineTo(s * mx + s * 0.2, -s * 0.5); ctx.quadraticCurveTo(s * mx, -s * 0.4, s * mx - s * 0.2, -s * 0.5); ctx.closePath();
        ctx.fillStyle = pal.canvas; ctx.fill(); ctx.stroke();
      }
      shape(ctx, [s * 0.22, -s * 1.15, s * 0.45, -s * 1.1, s * 0.22, -s * 1.05], pal.roof);
    }
    ctx.restore();
  }
  function dryingRack(ctx, x, y, pal) {
    withLW(ctx, 0.5, () => { line(ctx, x - 2.5, y, x - 2.5, y - 3.5); line(ctx, x + 2.5, y, x + 2.5, y - 3.5); line(ctx, x - 2.8, y - 3.3, x + 2.8, y - 3.3); });
    for (let i = -1.5; i <= 1.5; i += 1) dot(ctx, x + i, y - 2.4, 0.45, pal.ink);
  }
  function campfire(ctx, x, y, pal) {
    withLW(ctx, 0.5, () => { line(ctx, x - 1.5, y, x + 1.5, y - 0.6); line(ctx, x + 1.5, y, x - 1.5, y - 0.6); });
    shape(ctx, [x - 0.9, y - 0.4, x, y - 2.6, x + 0.9, y - 0.4], pal.roof);
  }
  function market(ctx, x, y, pal) {
    withLW(ctx, 0.5, () => shape(ctx, [x - 4, y - 2.2, x + 4, y - 2.2, x + 4, y + 1.6, x - 4, y + 1.6], pal.ground));
    for (const dx of [-2, 2]) withLW(ctx, 0.45, () => shape(ctx, [x + dx - 1.4, y, x + dx, y - 1.8, x + dx + 1.4, y], dx < 0 ? pal.roof : pal.canvas));
  }
  function crosses(ctx, x, y, n) {
    withLW(ctx, 0.5, () => { for (let i = 0; i < n; i++) { const cx = x + i * 2.4, cy = y + (i % 2) * 1.2; line(ctx, cx, cy, cx, cy - 2.4); line(ctx, cx - 0.8, cy - 1.7, cx + 0.8, cy - 1.7); } });
  }
  function standingStone(ctx, x, y, h, pal) {
    ctx.beginPath(); ctx.moveTo(x - h * 0.22, y); ctx.lineTo(x - h * 0.2, y - h * 0.8); ctx.quadraticCurveTo(x, y - h * 1.1, x + h * 0.2, y - h * 0.8); ctx.lineTo(x + h * 0.22, y); ctx.closePath();
    ctx.fillStyle = pal.stone; ctx.fill(); ctx.stroke();
  }
  function brokenTower(ctx, x, y, w, h, pal) {
    shape(ctx, [x - w / 2, y, x - w / 2, y - h, x - w / 4, y - h * 0.82, x, y - h * 0.95, x + w / 5, y - h * 0.6, x + w / 2, y - h * 0.72, x + w / 2, y], pal.stone);
    slit(ctx, x - w * 0.15, y - h * 0.4, h * 0.15);
    wash(ctx,[x+w*0.14,y,x+w*0.14,y-h*0.62,x+w/2,y-h*0.72,x+w/2,y],0.18);
    masonry(ctx,x,y,w,h*0.7);
  }
  function brokenWall(ctx, x, y, w, h, pal) {
    shape(ctx, [x - w / 2, y, x - w / 2, y - h, x - w / 4, y - h * 0.7, x, y - h * 0.85, x + w / 4, y - h * 0.4, x + w / 2, y - h * 0.5, x + w / 2, y], pal.stone);
    masonry(ctx,x,y,w,h*0.5);
  }
  function roofless(ctx, x, y, s, pal) {
    shape(ctx, [x - s * 0.42, y, x - s * 0.42, y - s * 0.6, x - s * 0.1, y - s * 0.72, x + s * 0.15, y - s * 0.45, x + s * 0.42, y - s * 0.55, x + s * 0.42, y], pal.stone);
    ctx.fillStyle = pal.ink; ctx.fillRect(x - s * 0.1, y - s * 0.3, s * 0.18, s * 0.3);
  }
  function rubble(ctx, x, y, pal) { for (const [dx, dy] of [[-1.5, 0], [0.4, 0.6], [1.8, -0.2], [0.9, -0.8]]) dot(ctx, x + dx, y + dy, 0.6, pal.ink); }
  function fallenColumn(ctx, x, y, pal) { withLW(ctx, 0.6, () => shape(ctx, [x - 3, y, x - 3, y - 1.2, x + 3, y - 1.2, x + 3, y], pal.stone)); }
  function gatehouse(ctx, x, y, pal, fill) {
    crenTower(ctx, x - 3.4, y, 3.6, 8.5, fill);
    crenTower(ctx, x + 3.4, y, 3.6, 8.5, fill);
    shape(ctx, [x - 1.6, y, x - 1.6, y - 5.5, x + 1.6, y - 5.5, x + 1.6, y], fill);
    ctx.beginPath(); ctx.moveTo(x - 1, y); ctx.lineTo(x - 1, y - 2.5); ctx.arc(x, y - 2.5, 1, Math.PI, 0); ctx.lineTo(x + 1, y); ctx.fillStyle = pal.ink; ctx.fill();
  }
  function wallSeg(ctx, x1, y1, x2, y2, h, fill) {
    shape(ctx, [x1, y1, x2, y2, x2, y2 - h, x1, y1 - h], fill);
    withLW(ctx, 0.5, () => {
      const n = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / 1.6));
      for (let i = 0; i <= n; i += 2) { const x = x1 + (x2 - x1) * i / n, y = y1 + (y2 - y1) * i / n; line(ctx, x, y - h, x, y - h - 0.9); }
    });
  }

  // ---------- layout helpers ----------
  // Scatter n points in a ring, keeping them apart and out of reserved (landmark) boxes.
  function cluster(rng, n, rIn, rOut, flat = 0.72, minD = 6, reserved = []) {
    const pts = [];
    for (let tries = 0; pts.length < n && tries < n * 30; tries++) {
      const a = rng() * TAU, d = rIn + (rOut - rIn) * Math.sqrt(rng());
      const x = Math.cos(a) * d, y = Math.sin(a) * d * flat;
      if (pts.some(([px, py]) => (px - x) ** 2 + ((py - y) * 1.5) ** 2 < minD * minD)) continue;
      if (reserved.some(b => x > b[0] && x < b[2] && y > b[1] && y < b[3])) continue;
      pts.push([x, y]);
    }
    return pts.sort((p, q) => p[1] - q[1]);
  }
  function ringPts(cx, cy, rx, ry, n) {
    const p = [];
    for (let i = 0; i <= n; i++) { const a = i / n * TAU; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return p;
  }
  function rectPts(cx, cy, w, h) {
    const p = [], corners = [[cx - w, cy - h], [cx + w, cy - h], [cx + w, cy + h], [cx - w, cy + h], [cx - w, cy - h]];
    for (let i = 0; i < 4; i++) {
      const [ax, ay] = corners[i], [bx, by] = corners[i + 1], n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 4));
      for (let k = 0; k < n; k++) p.push([ax + (bx - ax) * k / n, ay + (by - ay) * k / n]);
    }
    p.push(corners[0]);
    return p;
  }

  // Composition context used by the class layouts.
  function makeOut(c, style, pal, rng, info) {
    const L = [];
    const o = {
      x: 0, y: 2, st: clampStage(c.stage), style, pal, rng, info, R: baseRadius(c), L,
      add: (y, f) => L.push({ y, f }),
      ground: f => L.push({ y: -1e9 + L.length, f }),
    };
    if (info && info.shift) { o.x += info.shift[0] / K; o.y += info.shift[1] / K; }
    // Local-frame test against water and rivers (provided by the map build).
    o.blocked = (x, y, r) => !!(info && info.blocked && info.blocked(c.x + x * K, c.y + y * K, r * K));
    const fillFor = () => style === 'desert' ? pal.sand : style === 'mountain' ? pal.stone : ['northern', 'woodland', 'jungle', 'polar'].includes(style) ? pal.wood : pal.building;
    o.wallFill = style === 'desert' ? pal.sand : style === 'polar' ? (pal.ice || pal.stone) : pal.stone;
    o.bodyFill = fillFor();
    o.barren = ['desert', 'polar', 'cursed'].includes(style); // no ploughed fields around the houses
    o.house = (x, y, s = 6.2) => { const v = rng(); o.add(y, ctx => house(ctx, x, y, s, style, pal, v)); };
    o.hut = (x, y, s = 6.5) => o.add(y, ctx => hut(ctx, x, y, s, style, pal));
    o.reserved = [];
    // Keep houses off a landmark's footprint (dx, dy relative to the centre, base of the landmark).
    o.landmark = (dx, dy, halfW) => o.reserved.push([dx - halfW, dy - 3, dx + halfW, dy + 4]);
    o.houses = (n, rIn, rOut, s = 6.2, oy = 0) => { for (const [dx, dy] of cluster(rng, n, rIn, rOut, 0.72, s * 1.15, o.reserved)) o.house(o.x + dx, o.y + dy + oy, s * (0.92 + rng() * 0.16)); };
    o.fields = (n, r0, r1) => {
      const a0 = rng() * TAU;
      for (let i = 0; i < n; i++) {
        const a = a0 + i * TAU / n + (rng() - 0.5) * 0.5, d = r0 + rng() * (r1 - r0);
        const f = { x: o.x + Math.cos(a) * d, y: o.y + Math.sin(a) * d * 0.72, w: 6 + rng() * 4, h: 3.8 + rng() * 2.4, sk: (rng() - 0.5) * 2.5, c: rng() < 0.5 ? 'fieldA' : 'fieldB', dir: rng() < 0.5 };
        if (o.blocked(f.x, f.y, f.w * 0.55)) continue;
        o.ground(ctx => fieldPlot(ctx, f, pal));
      }
    };
    o.decor = (n, r0, r1) => {
      const fn = { desert: palm, woodland: smallTree, northern: smallPine, marsh: reeds, mountain: rock,
        jungle: jungleDecor, polar: snowPine, fungal: smallShroom, blessed: blossomTree, cursed: deadSapling }[style];
      if (!fn) return;
      const a0 = rng() * TAU;
      for (let i = 0; i < n; i++) {
        const a = a0 + i * TAU / n + rng() * 0.6, d = r0 + rng() * (r1 - r0), x = o.x + Math.cos(a) * d, y = o.y + Math.sin(a) * d * 0.72;
        const s = style === 'desert' || style === 'jungle' ? 7 : 5.5;
        if (o.blocked(x, y, 2)) continue;
        o.add(y, ctx => fn(ctx, x, y, s, pal));
      }
    };
    // Closed wall along pts (last === first). kind 'wood' = palisade, 'stone' = curtain wall.
    o.wall = (pts, kind, towers = [], gate = null, h = 3.2) => {
      if (kind === 'wood' && style === 'desert') { kind = 'stone'; h = 2.6; towers = []; }
      const nearGate = (x, y) => gate && Math.hypot(x - gate[0], y - gate[1]) < 4.2;
      if (kind === 'wood') {
        const flat = []; for (const p of pts) flat.push(p[0], p[1]);
        const rs = Geo.resample(flat, 2.2);
        for (let i = 0; i < rs.length - 2; i += 2) { const x = rs[i], y = rs[i + 1]; if (!nearGate(x, y)) o.add(y, ctx => stake(ctx, x, y, pal)); }
        for (const [x, y] of towers) o.add(y + 0.1, ctx => woodTower(ctx, x, y + 0.5, 4.6, 10, pal));
        if (gate) o.add(gate[1] + 0.2, ctx => { withLW(ctx, 0.9, () => { line(ctx, gate[0] - 2.4, gate[1], gate[0] - 2.4, gate[1] - 5.5); line(ctx, gate[0] + 2.4, gate[1], gate[0] + 2.4, gate[1] - 5.5); line(ctx, gate[0] - 3, gate[1] - 5, gate[0] + 3, gate[1] - 5); }); });
      } else {
        for (let i = 0; i < pts.length - 1; i++) {
          const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
          if (nearGate((x1 + x2) / 2, (y1 + y2) / 2)) continue;
          o.add((y1 + y2) / 2 - 0.3, ctx => wallSeg(ctx, x1, y1, x2, y2, h, o.wallFill));
        }
        for (const [x, y] of towers) o.add(y + 0.2, ctx => crenTower(ctx, x, y + 1.5, 4.4, h + 5, o.wallFill));
        if (gate) o.add(gate[1] + 0.3, ctx => gatehouse(ctx, gate[0], gate[1] + 1, pal, o.wallFill));
      }
    };
    o.ring = (rx, kind, nTowers = 0, gate = true, h) => {
      const ry = rx * 0.72, cx = o.x, cy = o.y;
      const towers = [];
      for (let k = 0; k < nTowers; k++) { const a = Math.PI / 2 + (k + 0.5) * TAU / nTowers; towers.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      o.wall(ringPts(cx, cy, rx, ry, Math.max(16, Math.round(rx * 1.6))), kind, towers, gate ? [cx, cy + ry] : null, h);
    };
    o.rect = (w, h, kind, towers = true, gate = true, wh) => {
      const cx = o.x, cy = o.y;
      const t = towers ? [[cx - w, cy - h], [cx + w, cy - h], [cx - w, cy + h], [cx + w, cy + h]] : [];
      o.wall(rectPts(cx, cy, w, h), kind, t, gate ? [cx, cy + h] : null, wh);
    };
    return o;
  }

  // ---------- class layouts ----------
  const LAYOUT = {
    village(o) {
      const { st, R } = o;
      if (!o.barren && st >= 2) o.fields([1, 2, 2, 3, 4][st - 1], R * 0.95, R * 1.35);
      if (st === 1) { o.hut(o.x - 3, o.y); o.hut(o.x + 3, o.y + 1.5, 6); o.add(o.y + 4, ctx => campfire(ctx, o.x + 0.5, o.y + 4, o.pal)); }
      else {
        const centre = st >= 4 ? 'chapel' : st === 3 ? 'well' : null;
        if (centre === 'chapel') { o.add(o.y, ctx => church(ctx, o.x, o.y, 6.5, o.style, o.pal)); o.landmark(0, 0, 6); }
        if (centre === 'well') { o.add(o.y, ctx => well(ctx, o.x, o.y, 3.5, o.pal)); o.landmark(0, 0, 3); }
        if (st >= 4) { o.add(o.y + 6, ctx => well(ctx, o.x + 7, o.y + 6, 3, o.pal)); o.landmark(7, 6, 3); }
        o.houses([0, 3, 4, 5, 6][st - 1], centre ? 5 : 0, R * 0.9);
      }
      if (st === 5) o.ring(R + 1, 'wood');
      if (st >= 3 && ['temperate', 'northern', 'blessed'].includes(o.style)) { const a = o.rng() * TAU; const x = o.x + Math.cos(a) * (R + 5), y = o.y + Math.sin(a) * (R + 5) * 0.7; o.add(y, ctx => windmill(ctx, x, y, 8, o.pal, o.rng())); }
      o.decor(Math.ceil(st / 2), R * 0.7, R * 1.2);
    },
    town(o) {
      const { st, R } = o;
      if (!o.barren) o.fields(st >= 3 ? 3 : 2, R + 3, R * 1.35);
      o.ground(ctx => market(ctx, o.x + (st >= 2 ? -5 : 0), o.y + 3, o.pal)); o.landmark(st >= 2 ? -5 : 0, 3, 5);
      if (st >= 2) { const cx = st === 2 ? 5 : 4; o.add(o.y - 3, ctx => church(ctx, o.x + cx, o.y - 3, st >= 3 ? 7.5 : 6.5, o.style, o.pal)); o.landmark(cx, -3, 7); }
      if (st === 5) { o.add(o.y - 4, ctx => { keep(ctx, o.x - 6, o.y - 4, 6.5, 13, o.style, o.pal); flag(ctx, o.x - 6, o.y - 17 - (o.style === 'desert' ? 2.2 : 0), 6, o.pal); }); o.landmark(-6, -4, 5); }
      o.houses([4, 5, 6, 7, 8][st - 1], 4, R * 0.85, 6);
      if (st === 3) o.ring(R, 'wood');
      if (st >= 4) o.ring(R, 'stone', st === 4 ? 4 : 6);
      o.decor(2, R * 0.9, R * 1.3);
    },
    city(o) {
      const { st, R, pal, style } = o;
      const outer = R - 1;
      o.ring(outer, 'stone', [4, 5, 6, 7, 8][st - 1], true, st >= 4 ? 3.8 : 3.2);
      if (st >= 4) o.ring(outer * 0.5, 'stone', st === 4 ? 4 : 5, false, 3.4);
      if (st >= 3) { o.add(o.y - 4, ctx => cathedral(ctx, o.x + 6, o.y - 4, st >= 4 ? 7 : 6.5, style, pal)); o.landmark(6, -4, 10); }
      else { o.add(o.y - 2, ctx => church(ctx, o.x + 4, o.y - 2, 6.5, style, pal)); o.landmark(4, -2, 6); }
      if (st >= 2) {
        const kw = [0, 6, 7, 8, 9][st - 1], kh = [0, 11, 13, 16, 20][st - 1];
        o.add(o.y + 1, ctx => { keep(ctx, o.x - 3, o.y + 1, kw, kh, style, pal); flag(ctx, o.x - 3, o.y + 1 - kh - (style === 'desert' ? kw * 0.4 : 0), 7, pal); });
        o.landmark(-3, 1, kw / 2 + 2);
        if (st === 5) { o.add(o.y + 2, ctx => { crenTower(ctx, o.x - 10, o.y + 2, 4.5, 12, o.wallFill); flag(ctx, o.x - 10, o.y - 10, 5, pal); }); o.add(o.y + 2.1, ctx => { crenTower(ctx, o.x + 4, o.y + 2.1, 4.5, 12, o.wallFill); flag(ctx, o.x + 4, o.y - 9.9, 5, pal); }); o.landmark(-3, 2, 10); }
      }
      const inner = st >= 4 ? outer * 0.55 : 6;
      o.houses([6, 7, 8, 9, 10][st - 1], inner, outer * 0.9, 5.6);
      if (st >= 3) {
        const n = [0, 0, 2, 3, 3][st - 1];
        for (const [dx, dy] of cluster(o.rng, n, outer + 5, outer + 10, 0.72, 8)) o.house(o.x + dx, o.y + dy + 2, 5.4);
        if (!o.barren) o.fields(st, outer + 8, outer + 14);
      }
      o.decor(st, outer * 0.9, outer * 1.3);
    },
    fortress(o) {
      const { st, pal, style, rng } = o;
      if (st === 1) {
        o.ring(10, 'wood');
        for (const [dx, dy] of cluster(rng, 5, 3, 7.5)) o.add(o.y + dy, ctx => tent(ctx, o.x + dx, o.y + dy, 5.5, pal));
        o.add(o.y + 0.5, ctx => flag(ctx, o.x, o.y + 0.5, 11, pal));
        o.add(o.y + 3, ctx => campfire(ctx, o.x + 3, o.y + 3, pal));
      } else if (st === 2) {
        o.rect(13, 8, 'wood', false);
        for (const [x, y] of [[o.x - 13, o.y - 8], [o.x + 13, o.y - 8], [o.x - 13, o.y + 8], [o.x + 13, o.y + 8]]) o.add(y + 0.1, ctx => woodTower(ctx, x, y + 0.5, 4.2, 10, pal));
        o.add(o.y - 1, ctx => { house(ctx, o.x - 1, o.y - 1, 7, 'woodland', pal, 0.1); flag(ctx, o.x + 4, o.y - 7, 7, pal); });
        o.add(o.y + 3, ctx => tent(ctx, o.x + 6, o.y + 3, 4.5, pal));
        o.add(o.y + 3.5, ctx => tent(ctx, o.x - 7, o.y + 3.5, 4.5, pal));
      } else if (st === 3) {
        o.ring(12, 'wood');
        o.add(o.y - 2, ctx => { mound(ctx, o.x + 2, o.y - 2, 7, 4, pal); keep(ctx, o.x + 2, o.y - 5.5, 6, 11, style, pal); flag(ctx, o.x + 2, o.y - 16.5 - (style === 'desert' ? 2.4 : 0), 6, pal); });
        o.hut(o.x - 6, o.y + 3, 6); o.house(o.x - 2, o.y + 5, 5.5);
      } else if (st === 4) {
        o.rect(12, 8, 'stone', true, true, 4);
        o.add(o.y, ctx => { keep(ctx, o.x, o.y, 9, 16, style, pal); flag(ctx, o.x, o.y - 16 - (style === 'desert' ? 3 : 0), 8, pal); });
        o.house(o.x - 7, o.y + 2, 5); o.house(o.x + 7, o.y + 3, 5);
      } else {
        o.ring(17, 'stone', 8, true, 4);
        o.rect(8, 5.5, 'stone', true, false, 4.5);
        o.add(o.y + 0.5, ctx => { keep(ctx, o.x, o.y + 0.5, 10, 20, style, pal); flag(ctx, o.x, o.y - 19.5 - (style === 'desert' ? 3.4 : 0), 9, pal); flag(ctx, o.x - 8, o.y - 12, 6, pal); });
        o.houses(2, 11, 15, 5.5);
      }
    },
    farm(o) {
      const { st, pal, style, rng } = o;
      o.fields([1, 2, 4, 5, 7][st - 1], 7, o.R + 1);
      const dry = style === 'desert';
      if (st === 1) { o.hut(o.x, o.y, 6.5); }
      else {
        o.house(o.x - 3, o.y, st >= 5 ? 7 : 6.5);
        if (st >= 5) { o.house(o.x - 9, o.y + 0.5, 6.5); o.house(o.x + 3, o.y + 0.3, 7); }
        o.add(o.y + 2, ctx => dry ? house(ctx, o.x + 5, o.y + 2, 6, 'desert', pal, 0.4) : barn(ctx, o.x + 5, o.y + 2, st >= 3 ? 7 : 6, pal));
        if (st >= 5) o.add(o.y - 3, ctx => barn(ctx, o.x + 10, o.y - 3, 6, pal));
      }
      if (st >= 3 && !dry) { o.add(o.y + 4, ctx => haystack(ctx, o.x - 7, o.y + 4, 4, pal)); if (st >= 3) o.add(o.y + 5, ctx => haystack(ctx, o.x - 4, o.y + 5.5, 3.5, pal)); }
      if (st >= 3) o.add(o.y + 7, ctx => fence(ctx, o.x - 10, o.y + 7, o.x + 9, o.y + 8));
      if (st >= 4) { const x = o.x + 9, y = o.y - 6; o.add(y, ctx => dry ? well(ctx, x, y, 4, pal) : windmill(ctx, x, y, 9, pal, rng())); }
      if (st >= 5) for (let i = 0; i < 6; i++) { const x = o.x - 12 + (i % 3) * 3.5, y = o.y - 6 + Math.floor(i / 3) * 3; o.add(y, ctx => dry ? palm(ctx, x, y, 6, pal) : smallTree(ctx, x, y, 4.5, pal)); }
      o.decor(st >= 3 ? 2 : 1, o.R * 0.8, o.R * 1.1);
    },
    harbor(o) {
      const { st } = o;
      o.landmark(6, 5, 3.5);
      if (st <= 2) { o.hut(o.x - 3, o.y); o.hut(o.x + 3, o.y + 1.5, 6); if (st === 2) { o.house(o.x - 5, o.y + 4, 5.5); o.house(o.x + 1, o.y - 3, 5.5); } }
      else { if (st >= 3) o.landmark(-6, -4, 6); if (st >= 5) o.landmark(6, -6, 6); o.houses([0, 0, 4, 5, 6][st - 1], 0, o.R * 0.85, 6); }
      o.add(o.y + 5, ctx => dryingRack(ctx, o.x + 6, o.y + 5, o.pal));
      if (st >= 3) o.add(o.y - 4, ctx => barn(ctx, o.x - 6, o.y - 4, 6, o.pal));
      if (st >= 5) { o.add(o.y - 6, ctx => barn(ctx, o.x + 6, o.y - 6, 6, o.pal)); o.ring(o.R, 'wood'); }
      o.decor(1, o.R * 0.8, o.R);
    },
    temple(o) {
      const { st, pal, style, rng } = o;
      if (st === 1) {
        if (rng() < 0.5) { for (let i = 0; i < 5; i++) { const a = Math.PI + i / 4 * Math.PI, x = o.x + Math.cos(a) * 5, y = o.y + Math.sin(a) * 3; o.add(y, ctx => standingStone(ctx, x, y, 4.5, pal)); } o.add(o.y + 2, ctx => standingStone(ctx, o.x, o.y + 2, 3, pal)); }
        else o.add(o.y, ctx => { shape(ctx, [o.x - 2.2, o.y, o.x - 2.2, o.y - 3, o.x + 2.2, o.y - 3, o.x + 2.2, o.y], pal.stone); gable(ctx, o.x, o.y - 3, 4.4, 2.6, pal.roof); });
      } else if (st === 2) {
        o.add(o.y, ctx => church(ctx, o.x, o.y, 6.5, style, pal));
        o.add(o.y + 4, ctx => crosses(ctx, o.x + 4, o.y + 4, 3));
      } else if (st === 3) {
        o.add(o.y, ctx => columnTemple(ctx, o.x, o.y, 10, style, pal));
        o.house(o.x + 8, o.y + 3, 5.5);
      } else {
        o.add(o.y - 2, ctx => (st === 5 ? cathedral : church)(ctx, o.x - 1, o.y - 2, st === 5 ? 8 : 8, style, pal));
        o.ground(ctx => withLW(ctx, 0.5, () => shape(ctx, [o.x + 3, o.y + 1, o.x + 11, o.y + 1, o.x + 11, o.y + 6, o.x + 3, o.y + 6], pal.ground)));
        o.landmark(7, 3, 5); o.landmark(-1, -2, st === 5 ? 9 : 6);
        o.houses(st === 5 ? 2 : 1, o.R * 0.6, o.R * 0.85, 5.5, 2);
        o.ring(o.R, 'stone', st === 5 ? 4 : 0, true, st === 5 ? 3 : 2);
        if (!o.barren) o.fields(2, o.R + 3, o.R + 7);
      }
      o.decor(st >= 3 ? 3 : 1, o.R * 0.7, o.R * 1.2);
    },
    mine(o) {
      const { st, pal } = o;
      if (st === 5) {
        o.add(o.y, ctx => dwarfGate(ctx, o.x, o.y, 10, pal));
        o.house(o.x - 12, o.y + 4, 5.5); o.house(o.x + 12, o.y + 5, 5.5);
        o.add(o.y + 6, ctx => cart(ctx, o.x + 6, o.y + 6, pal));
        return;
      }
      const s = [7, 8, 9, 10][st - 1];
      o.add(o.y - 2, ctx => { mineEntrance(ctx, o.x, o.y - 2, s, pal); if (st >= 2) track(ctx, o.x, o.y - 2, 7, 0.6); });
      if (st >= 2) { o.add(o.y + 1, ctx => spoil(ctx, o.x - s - 1.5, o.y + 1, 2.8, pal)); o.hut(o.x + s * 0.9, o.y + 2, 6); }
      if (st >= 3) { o.add(o.y + 3, ctx => headframe(ctx, o.x - s * 0.6, o.y + 3, 8, pal)); o.add(o.y + 5, ctx => cart(ctx, o.x + 3, o.y + 5, pal)); }
      if (st === 3) o.hut(o.x + s * 0.3, o.y + 6, 6);
      if (st >= 4) {
        o.houses(2, s * 0.9, s * 1.4, 5.5, 3);
        o.add(o.y + 7, ctx => { house(ctx, o.x - 3, o.y + 7, 6, o.style === 'desert' ? 'desert' : 'mountain', pal, 0.6); smoke(ctx, o.x - 1.5, o.y + 1); });
      }
      o.decor(2, o.R * 0.8, o.R * 1.1);
    },
    // A quarry: the cut face of the hill, the blocks split from it, the crane that lifts them, the masons' houses.
    quarry(o) {
      const { st, pal } = o, s = [6, 7.5, 8.5, 10, 11][st - 1], stone = o.style === 'desert' ? 'desert' : 'mountain';
      o.add(o.y - 2, ctx => quarryFace(ctx, o.x - (st >= 3 ? 2 : 0), o.y - 2, s, pal, st >= 4 ? 3 : st >= 2 ? 2 : 1));
      o.add(o.y + 2, ctx => stoneBlocks(ctx, o.x + 1.5, o.y + 2, 4.2, pal, Math.min(3, st)));
      if (st === 1) { o.hut(o.x - s - 1, o.y + 2.5, 5.5); return; }
      o.add(o.y + 1, ctx => spoil(ctx, o.x - s - 2.5, o.y + 1, 2.6, pal));
      if (st === 2) { o.hut(o.x + s + 1, o.y + 2, 6); o.decor(1, o.R * 0.9, o.R * 1.1); return; }
      o.add(o.y + 0.5, ctx => derrick(ctx, o.x + s * 0.72, o.y + 0.5, 7 + st * 0.6, pal));
      o.add(o.y + 5.5, ctx => cart(ctx, o.x - 3.5, o.y + 5.5, pal));
      if (st === 3) { o.hut(o.x + s + 4, o.y + 4, 6); o.hut(o.x - s + 1, o.y + 6.5, 5.5); }
      else {
        o.add(o.y + 6, ctx => house(ctx, o.x + s + 3, o.y + 6, 6, stone, pal, 0.6));
        o.add(o.y + 8, ctx => house(ctx, o.x - s + 1, o.y + 8, 5.6, stone, pal, 0.3));
        o.add(o.y + 6.5, ctx => stoneBlocks(ctx, o.x + 6, o.y + 6.5 + (st === 5 ? 3 : 0), 3.6, pal, 2));
      }
      if (st === 5) {
        o.add(o.y + 3, ctx => derrick(ctx, o.x - s * 0.95, o.y + 3, 8.5, pal));
        o.add(o.y + 9.5, ctx => house(ctx, o.x + 3, o.y + 9.5, 6.8, stone, pal, 0.1));
        o.add(o.y + 10, ctx => house(ctx, o.x + s + 6, o.y + 10, 5.6, stone, pal, 0.8));
      }
      o.decor(2, o.R * 0.9, o.R * 1.15);
    },
    // Foresters: the wood they cut at their back, stumps where it stood, the logs piled for the cart; from a
    // hamlet on, a saw-shed.
    forester(o) {
      const { st, pal, style, rng, R } = o;
      const tree = { desert: palm, jungle: jungleDecor, polar: snowPine, northern: smallPine, mountain: smallPine, fungal: smallShroom, cursed: deadSapling }[style] || smallTree;
      const big = style === 'desert' || style === 'jungle' ? 8 : 6.5;
      // (the edge of the wood: behind the houses, thinning toward the cleared ground)
      const nT = [3, 4, 5, 6, 7][st - 1];
      for (let i = 0; i < nT; i++) {
        const t = nT > 1 ? i / (nT - 1) : 0.5, x = o.x - R * 0.95 + t * R * 1.9 + (rng() - 0.5) * 1.6, y = o.y - R * 0.42 - Math.sin(t * Math.PI) * R * 0.3 + (rng() - 0.5) * 1.4;
        if (!o.blocked(x, y, 2)) o.add(y, ctx => tree(ctx, x, y, big * (0.9 + rng() * 0.25), pal));
      }
      const stumps = [[-R * 0.75, 3.5], [R * 0.7, 5], [-R * 0.2, 6.5], [R * 0.25, 2], [-R * 0.5, 7.5]].slice(0, Math.min(5, st + 1));
      for (const [dx, dy] of stumps) o.add(o.y + dy, ctx => stump(ctx, o.x + dx, o.y + dy, pal));
      if (st === 1) {
        o.hut(o.x - 2, o.y, 6);
        o.add(o.y + 2.5, ctx => logPile(ctx, o.x + 4.5, o.y + 2.5, 5, pal, 2));
        return;
      }
      if (st === 2) {
        o.hut(o.x - 4, o.y - 0.5, 6); o.hut(o.x + 2.5, o.y + 0.5, 6);
        o.add(o.y + 4, ctx => logPile(ctx, o.x + 5.5, o.y + 4, 5.5, pal, 3));
        o.add(o.y + 4.5, ctx => felledTrunk(ctx, o.x - 3.5, o.y + 4.5, 7, pal));
        o.add(o.y + 6.5, ctx => campfire(ctx, o.x + 0.5, o.y + 6.5, pal));
        return;
      }
      const shed = st === 3 ? 6 : st === 4 ? 7.5 : 8.5;
      o.add(o.y + 1, ctx => sawShed(ctx, o.x + 1, o.y + 1, shed, pal)); o.landmark(1, 1, shed * 0.9);
      o.add(o.y + 4.5, ctx => logPile(ctx, o.x - shed - 0.5, o.y + 4.5, 5.5, pal, 3));
      o.add(o.y + 6.5, ctx => felledTrunk(ctx, o.x + 2, o.y + 6.5, 7.5, pal, -1));
      if (st === 3) { o.hut(o.x - 6.5, o.y - 1, 6); o.house(o.x + 8.5, o.y + 0.5, 5.6); return; }
      o.add(o.y + 3.5, ctx => plankStack(ctx, o.x + shed + 2.5, o.y + 3.5, 4.4, pal));
      o.add(o.y + 8, ctx => cart(ctx, o.x - 4.5, o.y + 8, pal));
      o.house(o.x - 8.5, o.y - 0.5, 5.8); o.house(o.x + 10.5, o.y - 1.5, 5.6); o.house(o.x - 9, o.y + 5.5, 5.4);
      if (st === 5) {
        o.add(o.y + 8.5, ctx => logPile(ctx, o.x + 8, o.y + 8.5, 5.5, pal, 3));
        o.add(o.y + 7, ctx => plankStack(ctx, o.x + 13, o.y + 7, 4, pal));
        o.add(o.y - 3.5, ctx => barn(ctx, o.x + 3, o.y - 3.5, 6.5, pal));
        o.house(o.x - 3, o.y - 4.5, 5.6); o.house(o.x + 14, o.y + 2, 5.4);
      }
    },
    tower(o) {
      const { st, pal, style } = o;
      if (st === 1) { o.add(o.y, ctx => woodTower(ctx, o.x, o.y, 5, 10, pal)); o.add(o.y + 3, ctx => campfire(ctx, o.x + 4, o.y + 3, pal)); }
      else if (st === 2) { o.ring(6.5, 'wood'); o.add(o.y, ctx => woodTower(ctx, o.x, o.y, 6, 15, pal)); }
      else if (st === 3) { o.add(o.y, ctx => { keep(ctx, o.x, o.y, 7, 16, style, pal); }); o.hut(o.x + 6, o.y + 3, 5.5); }
      else if (st === 4) {
        o.add(o.y, ctx => { roundTower(ctx, o.x, o.y, 5, 22, o.bodyFill, pal.roofAlt); withLW(ctx, 0.7, () => line(ctx, o.x - 4, o.y - 14, o.x + 4, o.y - 14)); dot(ctx, o.x, o.y - 18, 0.8, pal.ink); });
        o.house(o.x + 6, o.y + 3, 5.5);
      } else {
        o.ring(11, 'stone', 0, true, 2.6);
        o.add(o.y, ctx => { roundTower(ctx, o.x - 7, o.y + 1, 4, 11, o.bodyFill, pal.roofAlt); roundTower(ctx, o.x + 7, o.y + 1, 4, 11, o.bodyFill, pal.roofAlt); roundTower(ctx, o.x, o.y, 7, 32, o.bodyFill, pal.roofAlt); withLW(ctx, 0.7, () => line(ctx, o.x - 5, o.y - 22, o.x + 5, o.y - 22)); });
      }
    },
    ruins(o) {
      const { st, pal, rng } = o;
      if (st === 1) { for (let i = 0; i < 3; i++) { const x = o.x - 4 + i * 4, y = o.y + (i % 2) * 1.5; o.add(y, ctx => standingStone(ctx, x, y, 4 + rng() * 2, pal)); } return; }
      if (st === 2) { o.add(o.y, ctx => brokenWall(ctx, o.x - 4, o.y, 6, 7, pal)); o.add(o.y + 1, ctx => brokenWall(ctx, o.x + 4, o.y + 1, 5, 5, pal)); o.add(o.y + 4, ctx => rubble(ctx, o.x, o.y + 4, pal)); return; }
      if (st === 3) { o.add(o.y, ctx => brokenTower(ctx, o.x, o.y, 7, 14, pal)); o.add(o.y + 2, ctx => brokenWall(ctx, o.x + 7, o.y + 2, 6, 5, pal)); o.add(o.y + 4, ctx => rubble(ctx, o.x - 5, o.y + 4, pal)); return; }
      const pts = st === 4 ? rectPts(o.x, o.y, 11, 7) : ringPts(o.x, o.y, 15, 11, 26);
      for (let i = 0; i < pts.length - 1; i++) {
        if (rng() < 0.4) continue;
        const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], h = 1.5 + rng() * 2.5;
        o.add((y1 + y2) / 2, ctx => wallSeg(ctx, x1, y1, x2, y2, h, pal.stone));
      }
      o.add(o.y, ctx => brokenTower(ctx, o.x, o.y, 8, 15, pal));
      const tw = st === 4 ? [[o.x - 11, o.y - 7], [o.x + 11, o.y + 7]] : [[o.x - 15, o.y], [o.x + 10, o.y - 8], [o.x + 8, o.y + 9]];
      for (const [x, y] of tw) o.add(y, ctx => brokenTower(ctx, x, y + 1, 5, 9, pal));
      if (st === 5) for (const [dx, dy] of cluster(rng, 3, 7, 12, 0.72, 7, [[-6, -3, 6, 4]])) o.add(o.y + dy, ctx => roofless(ctx, o.x + dx, o.y + dy, 5.5, pal));
      o.add(o.y + 5, ctx => fallenColumn(ctx, o.x + 4, o.y + 5, pal));
      o.add(o.y + 6, ctx => rubble(ctx, o.x - 4, o.y + 6, pal));
    },
  };

  // Harbor layout in world coordinates (computed once per rebuild, with water tests).
  function harborLayout(c, h, isWater) {
    const rng = Noise.mulberry32(((c.seed >>> 0) + 101) >>> 0), st = clampStage(c.stage), port = c.cls === 'harbor';
    const ux = Math.cos(h.ang), uy = Math.sin(h.ang), px = -uy, py = ux;
    const at = (a, b) => [c.x + ux * a + px * b, c.y + uy * a + py * b];
    const r = h.r, W = (8 + st * 2) * K;
    const L = { piers: [], quay: null, breakwater: null, boats: [], lighthouse: null };
    const nP = port ? [1, 1, 2, 2, 3][st - 1] : [1, 1, 1, 2, 2][st - 1];
    for (let i = 0; i < nP; i++) {
      const b = ((i - (nP - 1) / 2) * 9 + (rng() - 0.5) * 2) * K;
      L.piers.push([...at(r - 6, b), ...at(r + 7 + st * 2, b)]);
    }
    if ((port && st >= 4) || (c.cls === 'city' && st >= 3)) L.quay = [...at(r - 1.5, -W), ...at(r - 1.5, W)];
    if ((port && st === 5) || (c.cls === 'city' && st === 5)) {
      const pts = [];
      for (let t = 0; t <= 1.0001; t += 0.1) { const [x, y] = at(r + 16 + 9 * Math.sin(Math.PI * t), -W * 1.3 + 2.6 * W * t); if (isWater(x, y)) pts.push(x, y); }
      if (pts.length >= 6) L.breakwater = pts;
    }
    const nB = port ? st : [1, 1, 2, 2, 3][st - 1];
    for (let i = 0, tries = 0; i < nB && tries < 30; tries++) {
      const kind = port && st === 5 && i < 2 ? 'ship' : c.cls === 'city' && st >= 4 && i === 0 ? 'ship' : st >= 3 && i % 2 === 0 ? 'sail' : 'row';
      const [x, y] = at(r + (9 + rng() * 14) * K, (rng() - 0.5) * 2 * W);
      if (!isWater(x, y) || !isWater(x, y + 3) || L.boats.some(bb => Math.hypot(bb.x - x, bb.y - y) < 8)) continue;
      L.boats.push({ x, y, kind, fl: rng() < 0.5 ? -1 : 1 });
      i++;
    }
    if ((port && st >= 4) || (c.cls === 'city' && st === 5)) {
      for (const b of [W + 5, -W - 5, W + 10, -W - 10]) { const [x, y] = at(r - 3, b); if (!isWater(x, y)) { L.lighthouse = { x, y }; break; } }
    }
    return L;
  }

  function drawHarborGround(ctx, L, pal) {
    for (const [x0, y0, x1, y1] of L.piers) {
      const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, nx = -dy / len * 1.4, ny = dx / len * 1.4;
      withLW(ctx, 0.7, () => shape(ctx, [x0 + nx, y0 + ny, x1 + nx, y1 + ny, x1 - nx, y1 - ny, x0 - nx, y0 - ny], pal.wood));
      withLW(ctx, 0.3, () => { for (let t = 0.12; t < 1; t += 0.12) line(ctx, x0 + dx * t + nx, y0 + dy * t + ny, x0 + dx * t - nx, y0 + dy * t - ny); });
    }
    if (L.quay) { ctx.strokeStyle = pal.ink; withLW(ctx, 3.4, () => line(ctx, ...L.quay)); ctx.strokeStyle = pal.stone; withLW(ctx, 2.2, () => line(ctx, ...L.quay)); ctx.strokeStyle = pal.ink; }
    if (L.breakwater) { withLW(ctx, 4, () => line(ctx, ...L.breakwater)); ctx.strokeStyle = pal.stone; withLW(ctx, 2.8, () => line(ctx, ...L.breakwater)); ctx.strokeStyle = pal.ink; }
  }

  function watermill(ctx, m, pal) {
    const x = m.x, y = m.y;
    house(ctx, x - 4, y + 1, 6, 'temperate', pal, 0.6);
    ctx.beginPath(); ctx.arc(x + 1, y - 1.5, 2.6, 0, TAU); ctx.fillStyle = pal.wood; ctx.fill(); ctx.stroke();
    withLW(ctx, 0.4, () => { for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4; line(ctx, x + 1 - Math.cos(a) * 2.6, y - 1.5 - Math.sin(a) * 2.6, x + 1 + Math.cos(a) * 2.6, y - 1.5 + Math.sin(a) * 2.6); } });
  }

  // ---------- public drawing ----------
  function draw(ctx, c, info, pal) {
    const wasEngraved=engravedContexts.has(ctx);
    if(pal.art==='atlas')engravedContexts.add(ctx);
    try { drawSettlement(ctx,c,info,pal); }
    finally { if(!wasEngraved)engravedContexts.delete(ctx); }
  }
  function drawSettlement(ctx, c, info, pal) {
    const rng = Noise.mulberry32((c.seed >>> 0) || 1);
    const style = info ? info.style : 'temperate';
    pal = stylePal(style, pal);
    const o = makeOut(c, style, pal, rng, info);
    ctx.save();
    ctx.strokeStyle = pal.ink; ctx.lineWidth = pal.art==='atlas'?0.43:0.55; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const H = info && info.harbor;
    if (H) drawHarborGround(ctx, H, pal);
    ctx.save();
    ctx.translate(c.x, c.y); ctx.scale(K, K);
    // Harbor extras and mills live in world space; bring them into the scaled local frame for depth sorting.
    const loc = (x, y) => [(x - c.x) / K, (y - c.y) / K];
    if (H) {
      for (const b of H.boats) { const [x, y] = loc(b.x, b.y), bb = { x, y, kind: b.kind, fl: b.fl }; o.add(y, cx => boat(cx, bb, pal)); }
      if (H.lighthouse) { const [x, y] = loc(H.lighthouse.x, H.lighthouse.y); o.add(y, cx => lighthouse(cx, x, y, 11, pal)); }
    }
    if (info && info.mill) { const [x, y] = loc(info.mill.x, info.mill.y); o.add(y, cx => watermill(cx, { x, y }, pal)); }
    // A resource pack's picture of the settlement stands in place of its buildings (its harbor and mill stay).
    if (PACK && PACK.hasSettlement(c.cls, o.st, style)) o.add(o.y, cx => { cx.save(); cx.translate(o.x, o.y - 2); PACK.settlement(cx, c.cls, o.st, style); cx.restore(); });
    else (LAYOUT[c.cls] || LAYOUT.village)(o);
    o.L.sort((a, b) => a.y - b.y);
    for (const it of o.L) it.f(ctx);
    ctx.restore();
    ctx.restore();
  }

  function labelStyle(c) {
    const st = clampStage(c.stage);
    switch (c.cls) {
      case 'city': return { fs: 12.5 + st * 1.1, bold: st >= 5, upper: st >= 5, sp: st >= 5 ? 2 : 0 };
      case 'town': return { fs: 11 + st * 0.6 };
      case 'village': case 'harbor': return { fs: 9.5 + st * 0.5 };
      default: return { fs: 9.5 + st * 0.45, italic: true };
    }
  }
  const TALL = { city: 10, fortress: 10, tower: 16, temple: 8, mine: 4, quarry: 5, forester: 3 };

  // A nation's capital (c.capital) is named in bold, after a star.
  function label(c) {
    if (c.labelPos === 'none' || !c.name) return null;
    const ls = labelStyle(c), R = radius(c), fs = ls.fs * (0.55 + 0.45 * K);
    const font = `${ls.italic ? 'italic ' : ''}${ls.bold || c.capital ? '600 ' : ''}${fs}px ${FONT}`;
    const text = ls.upper ? c.name.toUpperCase() : c.name, sp = ls.sp || 0;
    const mc = label.mctx || (label.mctx = document.createElement('canvas').getContext('2d'));
    mc.font = font;
    const tw = Symbols.textWidth(mc, text, sp), star = c.capital ? fs * 1.1 : 0, w = tw + star;
    let x = c.x, y;
    const pos = c.labelPos || 'below';
    if (pos === 'above') y = c.y - R - fs * 0.35 - (TALL[c.cls] || 0) * K * (clampStage(c.stage) / 5);
    else if (pos === 'left') { x = c.x - R - 5 - w / 2; y = c.y + fs * 0.35; }
    else if (pos === 'right') { x = c.x + R + 5 + w / 2; y = c.y + fs * 0.35; }
    else y = c.y + R + fs * 0.95;
    // the text sits right of the star; x is the centre of both together
    return { text, font, fs, sp, x, y, w, tx: x + star / 2, star, box: { x0: x - w / 2, y0: y - fs * 0.8, x1: x + w / 2, y1: y + fs * 0.25 } };
  }

  // How much a name stands out: 2 = with a soft glow (capitals and cities), 1 = plain, 0 = quiet (farms, ruins, towers,
  // mines and the smallest hamlets).
  const QUIET = { farm: 1, ruins: 1, tower: 1, mine: 1, quarry: 1, forester: 1 };
  const prominence = c => (c.capital || c.cls === 'city' ? 2 : QUIET[c.cls] || (c.stage <= 1 && c.cls !== 'town') ? 0 : 1);

  function drawLabel(ctx, c, pal) {
    const L = label(c);
    if (!L) return;
    const p = prominence(c);
    let star = null;
    if (L.star) {
      const r = L.fs * 0.46, cx = L.x - L.w / 2 + r, cy = L.y - L.fs * 0.3;
      star = new Path2D();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
        if (i) star.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); else star.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
      }
      star.closePath();
    }
    if (p === 2) Symbols.softGlow(ctx, L.box, L.fs, pal, g => {
      g.font = L.font; g.textBaseline = 'alphabetic';
      Symbols.spacedText(g, L.text, L.tx, L.y, L.sp, 'stroke'); Symbols.spacedText(g, L.text, L.tx, L.y, L.sp, 'fill');
      if (star) { g.stroke(star); g.fill(star); }
    });
    ctx.font = L.font; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
    ctx.strokeStyle = pal.halo; ctx.globalAlpha = p ? 0.8 : 0.55; ctx.lineWidth = L.fs * (p ? 0.3 : 0.24);
    Symbols.spacedText(ctx, L.text, L.tx, L.y, L.sp, 'stroke');
    ctx.globalAlpha = p ? 1 : 0.82; ctx.fillStyle = pal.label;
    Symbols.spacedText(ctx, L.text, L.tx, L.y, L.sp, 'fill');
    ctx.globalAlpha = 1;
    if (star) {
      ctx.strokeStyle = pal.halo; ctx.lineWidth = L.fs * 0.28; ctx.globalAlpha = 0.8; ctx.stroke(star); ctx.globalAlpha = 1;
      ctx.fillStyle = pal.roof; ctx.fill(star);
      ctx.strokeStyle = pal.ink; ctx.lineWidth = Math.max(0.5, L.fs * 0.06); ctx.stroke(star);
    }
  }

  function drawBridge(ctx, b, pal) {
    ctx.save();
    ctx.translate(b.x, b.y); ctx.rotate(b.ang);
    ctx.strokeStyle = pal.ink; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const L = b.w + 7;
    if (b.kind === 'ford') {
      for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.ellipse(i * (b.w * 0.45 + 1), (i % 2) * 0.6, 1.2, 0.85, 0, 0, TAU); ctx.fillStyle = pal.stone; ctx.fill(); ctx.lineWidth = 0.5; ctx.stroke(); }
    } else {
      const W = b.kind === 'stone' ? 3.8 : 3;
      ctx.fillStyle = b.kind === 'stone' ? pal.stone : pal.wood;
      ctx.fillRect(-L / 2, -W / 2, L, W);
      ctx.lineWidth = 0.9;
      for (const s of [-1, 1]) {
        line(ctx, -L / 2 - 1.8, s * (W / 2 + 1.5), -L / 2, s * W / 2, L / 2, s * W / 2, L / 2 + 1.8, s * (W / 2 + 1.5));
      }
      ctx.lineWidth = 0.35;
      if (b.kind === 'wood') for (let x = -L / 2 + 1; x < L / 2; x += 1.3) line(ctx, x, -W / 2, x, W / 2);
      else for (let x = -L / 2 + 1.6; x < L / 2; x += 2.6) { line(ctx, x, -W / 2, x, -W / 2 + 0.8); line(ctx, x, W / 2, x, W / 2 - 0.8); }
    }
    ctx.restore();
  }

  // Canyon: shaded floor between two cliff edges with hachures, pinching at both ends.
  function drawCanyon(ctx, cy, pal) {
    const p = cy.pts, n = p.length / 2;
    if (n < 3) return;
    const edges = [[], []], nrm = [];
    for (let i = 0; i < n; i++) {
      const a = Math.max(0, i - 2), b = Math.min(n - 1, i + 2);
      let tx = p[2 * b] - p[2 * a], ty = p[2 * b + 1] - p[2 * a + 1];
      const L = Math.hypot(tx, ty) || 1;
      const nx = -ty / L, ny = tx / L;
      const pinch = Math.min(1, i / 4, (n - 1 - i) / 4);
      const half = (cy.w / 2 + 1.8 + 1.4 * Noise.hash2(i, n, 5)) * (0.35 + 0.65 * pinch);
      nrm.push([nx, ny]);
      edges[0].push(p[2 * i] + nx * half, p[2 * i + 1] + ny * half);
      edges[1].push(p[2 * i] - nx * half, p[2 * i + 1] - ny * half);
    }
    ctx.save();
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(edges[0][0], edges[0][1]);
    for (let i = 2; i < edges[0].length; i += 2) ctx.lineTo(edges[0][i], edges[0][i + 1]);
    for (let i = edges[1].length - 2; i >= 0; i -= 2) ctx.lineTo(edges[1][i], edges[1][i + 1]);
    ctx.closePath();
    ctx.globalAlpha = 0.4; ctx.fillStyle = pal.shade; ctx.fill();
    ctx.globalAlpha = 0.75; ctx.strokeStyle = pal.ink;
    for (let s = 0; s < 2; s++) {
      const e = edges[s], sg = s ? -1 : 1;
      ctx.lineWidth = 0.6;
      ctx.beginPath(); ctx.moveTo(e[0], e[1]);
      for (let i = 2; i < e.length; i += 2) ctx.lineTo(e[i], e[i + 1]);
      ctx.stroke();
      ctx.lineWidth = 0.4;
      ctx.beginPath();
      for (let i = 2; i < n - 2; i += 2) {
        const len = 1.3 + 1.4 * Noise.hash2(i, s, 9), [nx, ny] = nrm[i];
        ctx.moveTo(e[2 * i], e[2 * i + 1]);
        ctx.lineTo(e[2 * i] + nx * sg * len, e[2 * i + 1] + ny * sg * len);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // Crossroads: a small trodden clearing with a signpost.
  function drawCrossroads(ctx, j, pal) {
    const x = j.x, y = j.y;
    ctx.save();
    ctx.strokeStyle = pal.ink; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.ellipse(x, y, 3.2, 2.4, 0, 0, TAU); ctx.fillStyle = pal.ground; ctx.fill();
    ctx.lineWidth = 0.5; ctx.stroke();
    const px = x + 4, py = y + 1;
    ctx.lineWidth = 0.8; line(ctx, px, py, px, py - 7.5);
    ctx.lineWidth = 0.5;
    shape(ctx, [px, py - 7, px + 3.4, py - 7, px + 4.2, py - 6.4, px + 3.4, py - 5.8, px, py - 5.8], pal.wood);
    shape(ctx, [px, py - 5, px - 3.4, py - 5, px - 4.2, py - 4.4, px - 3.4, py - 3.8, px, py - 3.8], pal.wood);
    ctx.restore();
  }

  // Tunnel portal: a stone arch with a dark opening where a road enters a mountain.
  function drawPortal(ctx, t, pal) {
    const x = t.x, y = t.y;
    ctx.save();
    ctx.strokeStyle = pal.ink; ctx.lineWidth = 0.7; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x - 4.4, y + 1.2); ctx.lineTo(x - 4.4, y - 2.4); ctx.arc(x, y - 2.4, 4.4, Math.PI, 0); ctx.lineTo(x + 4.4, y + 1.2); ctx.closePath();
    ctx.fillStyle = pal.stone; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 2.5, y + 1.2); ctx.lineTo(x - 2.5, y - 2.2); ctx.arc(x, y - 2.2, 2.5, Math.PI, 0); ctx.lineTo(x + 2.5, y + 1.2); ctx.closePath();
    ctx.fillStyle = pal.ink; ctx.fill();
    ctx.lineWidth = 0.4;
    for (const a of [-2.7, -2.1, -1.57, -1.05, -0.45]) line(ctx, x + Math.cos(a) * 2.6, y - 2.4 + Math.sin(a) * 2.6, x + Math.cos(a) * 4.3, y - 2.4 + Math.sin(a) * 4.3);
    ctx.restore();
  }

  // Long bridge on piers across open water, or what carries a road over a ravine (pts.kind, by the road's size:
  // 'log' a fallen tree for a footpath, 'rope' a bridge of rope and planks for a trail, 'wood' a timber bridge,
  // 'stone' a bridge on piers as over water, 'great' a broader one for a paved merchant route).
  // k: how much wider than usual the map's roads are drawn (lineScale).
  function drawSpan(ctx, pts, pal, k = 1) {
    const P = Geo.polyPath(pts), kind = pts.kind, n = pts.length;
    ctx.save();
    ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
    if (kind === 'log' || kind === 'rope' || kind === 'wood') {
      // (drawn straight from rim to rim, a little way onto either, in a frame of its own along the crossing)
      const ax = pts[0], ay = pts[1], dx = pts[n - 2] - ax, dy = pts[n - 1] - ay, L = Math.hypot(dx, dy) || 1, wood = pal.wood || pal.stone;
      ctx.translate(ax, ay); ctx.rotate(Math.atan2(dy, dx));
      ctx.strokeStyle = pal.ink; ctx.fillStyle = wood; ctx.lineCap = 'round';
      if (kind === 'log') {
        // A fallen tree: its trunk, thinner toward the top, the roots it tore up at its foot, stubs of its boughs.
        const x0 = -2.2, x1 = L + 1.6, trunk = new Path2D();
        trunk.moveTo(x0, -1.25); trunk.lineTo(x1, -0.7); trunk.lineTo(x1 + 0.5, 0); trunk.lineTo(x1, 0.7); trunk.lineTo(x0, 1.25); trunk.closePath();
        ctx.lineWidth = 0.55;
        for (const [bx, s, len] of [[0.42, -1, 2.3], [0.6, 1, 2.6], [0.78, -1, 1.8], [0.9, 1, 1.4]]) line(ctx, x0 + (x1 - x0) * bx, s * 0.8, x0 + (x1 - x0) * bx + len * 0.75, s * (0.8 + len * 0.7));
        for (const [ry, rx] of [[-2.5, -1.5], [-1.2, -2.3], [0, -2.6], [1.3, -2.2], [2.5, -1.4]]) line(ctx, x0, ry * 0.45, x0 + rx, ry);
        ctx.fill(trunk); ctx.lineWidth = 0.6; ctx.stroke(trunk);
        ctx.lineWidth = 0.3; ctx.globalAlpha = 0.7;
        for (let x = x0 + 2; x < x1 - 1.5; x += 3.1) line(ctx, x, -0.35, x + 1.5, -0.3);
        for (let x = x0 + 3.4; x < x1 - 1.5; x += 3.7) line(ctx, x, 0.4, x + 1.2, 0.35);
      } else {
        const W = kind === 'rope' ? 2.2 : 3.2, x0 = -1, x1 = L + 1;
        ctx.fillRect(x0, -W / 2, x1 - x0, W);
        ctx.lineWidth = kind === 'rope' ? 0.3 : 0.35;
        for (let x = x0 + 0.8; x < x1; x += kind === 'rope' ? 1.1 : 1.4) line(ctx, x, -W / 2, x, W / 2);
        if (kind === 'rope') {
          // (ropes for rails, sagging between the posts they are tied to)
          ctx.lineWidth = 0.45;
          for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x0 - 0.8, s * (W / 2 + 0.7)); ctx.quadraticCurveTo(L / 2, s * (W / 2 - 0.15), x1 + 0.8, s * (W / 2 + 0.7)); ctx.stroke(); }
          ctx.fillStyle = pal.ink;
          for (const x of [x0 - 0.8, x1 + 0.8]) for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(x, s * (W / 2 + 0.7), 0.55, 0, TAU); ctx.fill(); }
        } else {
          ctx.lineWidth = 0.9;
          for (const s of [-1, 1]) line(ctx, x0 - 1.8, s * (W / 2 + 1.5), x0, s * W / 2, x1, s * W / 2, x1 + 1.8, s * (W / 2 + 1.5));
          // (trestles under it)
          ctx.lineWidth = 0.7;
          for (let x = 6; x < L - 3; x += 7) for (const s of [-1, 1]) line(ctx, x, s * W / 2, x, s * (W / 2 + 1.5));
        }
      }
      ctx.restore();
      return;
    }
    // A paved road runs on over its bridge as it is: the deck is as wide as its paving, with the same line down
    // its middle, and only the parapets (a heavier outline) and the piers say that it is a bridge.
    // (A highway's is as slim as the highway: a little broader than its line, no more.)
    const paved = kind === 'great' || pts.paved, deck = paved ? 2.5 * k : pts.high ? 2 * k : 3.6, rim = paved ? deck + 1.9 : pts.high ? deck + 1.2 : 5;
    ctx.strokeStyle = pal.ink; ctx.lineWidth = rim; ctx.stroke(P);
    ctx.strokeStyle = pal.stone; ctx.lineWidth = deck; ctx.stroke(P);
    ctx.strokeStyle = pal.road;
    if (paved) { ctx.lineWidth = 0.45 * k; ctx.setLineDash([1.4 * k, 1.6 * k]); } else { ctx.lineWidth = 0.4; ctx.setLineDash([1.2, 1.4]); }
    ctx.stroke(P); ctx.setLineDash([]);
    const q = Geo.resample(pts, paved ? 6 : 7), a = rim / 2, b = a + (paved || pts.high ? 1.5 : 1.8);
    ctx.strokeStyle = pal.ink; ctx.lineWidth = 0.8;
    for (let i = 2; i < q.length - 2; i += 2) {
      const tx = q[i + 2] - q[i - 2], ty = q[i + 3] - q[i - 1], L = Math.hypot(tx, ty) || 1, nx = -ty / L, ny = tx / L;
      for (const sg of [-1, 1]) line(ctx, q[i] + nx * sg * a, q[i + 1] + ny * sg * a, q[i] + nx * sg * b, q[i + 1] + ny * sg * b);
    }
    ctx.restore();
  }

  return {
    drawPortal, drawSpan,
    drawCanyon, drawCrossroads,
    CLASSES, STAGES, STYLES, HARBOR_CLASSES, radius, setScale, symbolScale, scaleFor, lineScale, envScale, sizeOf, SIZES, markScale: () => MK, scale: () => K, stageName, migrate, draw, label, drawLabel, drawBridge, harborLayout,
  };
})();
