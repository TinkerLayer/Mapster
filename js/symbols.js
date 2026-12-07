'use strict';
// Hand-drawn map symbols: terrain glyphs, settlements, labels, compass, title and frame.
const Symbols = (() => {
  const FONT = '"Palatino Linotype", "Book Antiqua", Palatino, Georgia, serif';
  const PACK = typeof Packs !== 'undefined' ? Packs : null; // (resource packs, where js/packs.js is loaded)
  const V = {
    mountain: [], hill: [], tree: [], pine: [], dune: [], swamp: [], grass: [],
    // biomes (layered glyphs, see layered() below)
    jungle: [], palm: [], tuft: [], shrub: [], stone: [], spruce: [], snowpatch: [], serac: [], crevasse: [], shroom: [],
    bloom: [], flowers: [], sparkle: [], deadtree: [], thorns: [], grave: [], fissure: [], volcano: [], cinder: [], lava: [],
    fern: [], mangrove: [], inkcap: [], minishroom: [], puffball: [], lotus: [], deadpine: [], barrow: [], bones: [], bog: [], charred: [], lavapool: [],
  };
  const J = (r, a) => (r() - 0.5) * 2 * a;

  function polyAt(pts, u) {
    const f = Math.max(0, Math.min(0.9999, u)) * (pts.length - 1);
    const i = Math.floor(f), t = f - i;
    return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t];
  }

  // ---------- terrain glyph variants (unit size: height 1, base at y = 0) ----------
  function mountain(r) {
    const hw = 0.52 + r() * 0.23, px = J(r, 0.16);
    const left = [[-hw, 0]], right = [[px, -1]];
    const nL = 4 + ((r() * 2) | 0), nR = 4 + ((r() * 2) | 0);
    for (let i = 1; i <= nL; i++) {
      const t = i / (nL + 1);
      left.push([-hw + (px + hw) * t + J(r, 0.025), -Math.pow(t, 1.12) + J(r, 0.032)]);
    }
    left.push([px, -1]);
    for (let i = 1; i <= nR; i++) {
      const t = i / (nR + 1);
      right.push([px + (hw - px) * t + J(r, 0.025), -Math.pow(1 - t, 1.3) + J(r, 0.032)]);
    }
    right.push([hw, 0]);
    if (r() < 0.5) right[1][1] -= 0.1;
    const rb = px * 0.3 + 0.1 + r() * 0.14;
    const ridge = [[px, -1],
      [px + (rb - px) * 0.35 + J(r, 0.05), -0.64 + J(r, 0.05)],
      [px + (rb - px) * 0.7 + J(r, 0.05), -0.3 + J(r, 0.04)],
      [rb, -0.02]];

    const fill = new Path2D();
    fill.moveTo(left[0][0], left[0][1]);
    for (const p of left.slice(1)) fill.lineTo(p[0], p[1]);
    for (const p of right.slice(1)) fill.lineTo(p[0], p[1]);
    fill.quadraticCurveTo(0, 0.06, -hw, 0);
    fill.closePath();

    const shade = new Path2D();
    shade.moveTo(px, -1);
    for (const p of right.slice(1)) shade.lineTo(p[0], p[1]);
    shade.quadraticCurveTo((hw + rb) / 2, 0.04, rb, -0.02);
    for (let i = ridge.length - 2; i >= 1; i--) shade.lineTo(ridge[i][0], ridge[i][1]);
    shade.closePath();

    const ink = new Path2D();
    ink.moveTo(left[0][0], left[0][1]);
    for (const p of left.slice(1)) ink.lineTo(p[0], p[1]);
    for (const p of right.slice(1)) ink.lineTo(p[0], p[1]);
    const spine = new Path2D();
    spine.moveTo(ridge[0][0], ridge[0][1]);
    for (const p of ridge.slice(1)) spine.lineTo(p[0], p[1]);

    const hatch = new Path2D();
    const nh = 6 + ((r() * 4) | 0);
    for (let i = 0; i < nh; i++) {
      const u = 0.16 + (i / nh) * 0.72 + J(r, 0.03);
      const a = polyAt(ridge, u), b = polyAt(right, Math.min(0.97, u + 0.08));
      hatch.moveTo(a[0] + (b[0] - a[0]) * 0.14, a[1] + (b[1] - a[1]) * 0.14);
      hatch.lineTo(a[0] + (b[0] - a[0]) * 0.72, a[1] + (b[1] - a[1]) * 0.72);
    }
    // Broken foothill contours keep the lit face open, like a pen engraving.
    for (let i=0;i<3;i++) {
      const a=polyAt(left,0.22+i*0.17), dx=0.10+i*0.02;
      hatch.moveTo(a[0]+dx,a[1]+0.035);
      hatch.quadraticCurveTo(a[0]+dx+0.05,a[1]+0.1,a[0]+dx+0.08,a[1]+0.18);
    }

    const snow = new Path2D();
    const sL = polyAt(left, 0.74), sR = polyAt(right, 0.26), yb = Math.max(sL[1], sR[1]);
    snow.moveTo(sL[0], sL[1]);
    snow.lineTo(px, -1);
    snow.lineTo(sR[0], sR[1]);
    snow.lineTo(sR[0] + (sL[0] - sR[0]) * 0.3, yb + 0.07);
    snow.lineTo(sR[0] + (sL[0] - sR[0]) * 0.55, yb - 0.02);
    snow.lineTo(sR[0] + (sL[0] - sR[0]) * 0.8, yb + 0.06);
    snow.closePath();
    // Deep snow for snow-covered and icy peaks: the upper half, with a ragged lower edge.
    const snowBig = new Path2D(), sl = [], sr = [];
    for (let i = 0; i <= 5; i++) { sl.push(polyAt(left, 0.45 + 0.55 * i / 5)); sr.push(polyAt(right, 0.55 * i / 5)); }
    snowBig.moveTo(sl[0][0], sl[0][1]);
    for (const p of sl.slice(1).concat(sr.slice(1))) snowBig.lineTo(p[0], p[1]);
    for (let i = 1; i < 6; i++) {
      const t = i / 6, a = sr[5], b = sl[0];
      snowBig.lineTo(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + (i % 2 ? 0.08 : -0.03));
    }
    snowBig.closePath();
    // A golden glint beside the summit (blessed peaks).
    const glint = star(px + 0.14, -1.06, 0.13, 0.02);
    return { fill, shade, ink, spine, hatch, snow, snowBig, glint };
  }
  // A four-pointed star centred on (cx, cy): R = arm length, w = waist.
  function star(cx, cy, R, w) {
    const p = new Path2D();
    p.moveTo(cx, cy - R);
    p.quadraticCurveTo(cx + w, cy - w, cx + R * 0.75, cy); p.quadraticCurveTo(cx + w, cy + w, cx, cy + R);
    p.quadraticCurveTo(cx - w, cy + w, cx - R * 0.75, cy); p.quadraticCurveTo(cx - w, cy - w, cx, cy - R);
    p.closePath();
    return p;
  }

  function hill(r) {
    const hw = 0.58 + r() * 0.16, h = 0.34 + r() * 0.13, pk = J(r, 0.23);
    const c1x = -hw * 0.45 + pk, c2x = hw * 0.35 + pk;
    const fill = new Path2D();
    fill.moveTo(-hw, 0);
    fill.bezierCurveTo(c1x, -h * 1.33, c2x, -h * 1.33, hw, 0);
    fill.quadraticCurveTo(0, 0.05, -hw, 0);
    fill.closePath();
    const ink = new Path2D();
    ink.moveTo(-hw, 0);
    ink.bezierCurveTo(c1x, -h * 1.33, c2x, -h * 1.33, hw, 0);
    const shade = new Path2D();
    shade.moveTo(hw * 0.12 + pk * 0.4, -h * 0.9);
    shade.quadraticCurveTo(hw * 0.78, -h * 0.72, hw, 0);
    shade.lineTo(hw * 0.35, 0.02);
    shade.quadraticCurveTo(hw * 0.5, -h * 0.45, hw * 0.12 + pk * 0.4, -h * 0.9);
    shade.closePath();
    const hatch = new Path2D();
    hatch.moveTo(hw * 0.2 + pk * 0.4, -h * 0.7);
    hatch.quadraticCurveTo(hw * 0.55, -h * 0.6, hw * 0.62, -h * 0.14);
    hatch.moveTo(hw * 0.42 + pk * 0.2, -h * 0.42);
    hatch.quadraticCurveTo(hw * 0.6, -h * 0.3, hw * 0.64 + 0.02, -h * 0.02);
    hatch.moveTo(-hw*0.7,0.045); hatch.quadraticCurveTo(-hw*0.4,0.01,-hw*0.19,0.025);
    return { fill, ink, shade, hatch };
  }

  function tree(r) {
    // An oak crown grows in unequal masses, with a narrow neck above forked roots.
    const cx = J(r, 0.035), w = 0.31 + r() * 0.085, tall = 0.9 + r() * 0.09;
    const fill = new Path2D();
    fill.moveTo(cx - 0.08, -0.22);
    fill.bezierCurveTo(cx-w*1.25,-0.18,cx-w*1.4,-0.42,cx-w,-0.51);
    fill.bezierCurveTo(cx-w*1.34,-0.68,cx-w*0.88,-0.8,cx-w*0.53,-0.77);
    fill.bezierCurveTo(cx-w*0.64,-tall,cx+w*0.06,-tall*1.06,cx+w*0.28,-tall*0.87);
    fill.bezierCurveTo(cx+w*0.84,-tall*1.02,cx+w*1.18,-0.72,cx+w*0.97,-0.6);
    fill.bezierCurveTo(cx+w*1.47,-0.5,cx+w*1.18,-0.24,cx+w*0.77,-0.28);
    fill.quadraticCurveTo(cx+w*0.45,-0.15,cx-0.08,-0.22); fill.closePath();
    const shade = new Path2D();
    shade.moveTo(cx+w*0.7,-0.75);
    shade.bezierCurveTo(cx+w*1.12,-0.69,cx+w*0.97,-0.61,cx+w*0.97,-0.6);
    shade.bezierCurveTo(cx+w*1.47,-0.5,cx+w*1.18,-0.24,cx+w*0.77,-0.28);
    shade.quadraticCurveTo(cx+w*0.4,-0.17,cx-0.13,-0.23);
    shade.quadraticCurveTo(cx+0.03,-0.4,cx+w*0.54,-0.39);
    shade.quadraticCurveTo(cx+w*0.25,-0.57,cx+w*0.7,-0.75); shade.closePath();
    const trunk = new Path2D();
    trunk.moveTo(cx-0.085,0); trunk.quadraticCurveTo(cx-0.018,-0.045,cx-0.022,-0.24);
    trunk.moveTo(cx+0.09,0.008); trunk.quadraticCurveTo(cx+0.023,-0.055,cx+0.035,-0.23);
    const detail = new Path2D();
    detail.moveTo(cx-0.01,-0.23); detail.lineTo(cx-0.095,-0.34);
    detail.moveTo(cx+0.02,-0.25); detail.lineTo(cx+0.13,-0.39);
    detail.moveTo(cx-w*0.82,-0.51); detail.quadraticCurveTo(cx-w*0.4,-0.6,cx-w*0.27,-0.46);
    detail.moveTo(cx-w*0.15,-0.74); detail.quadraticCurveTo(cx+w*0.22,-0.81,cx+w*0.35,-0.67);
    detail.moveTo(cx+w*0.28,-0.43); detail.quadraticCurveTo(cx+w*0.65,-0.51,cx+w*0.82,-0.4);
    return { fill, shade, trunk, detail };
  }

  function pine(r) {
    const w = 0.23 + r()*0.07, lean = J(r,0.035), fill = new Path2D(), detail = new Path2D();
    const side = sign => {
      const p = new Path2D(); p.moveTo(lean,-1);
      for (let i=0;i<5;i++) {
        const t=(i+1)/5, y=-1+t*0.84, x=sign*w*Math.pow(t,0.8)*(0.9+r()*0.15);
        p.quadraticCurveTo(lean+sign*w*t*0.42,y-0.13,x,y);
        p.quadraticCurveTo(x*0.8,y+0.014,x*0.47,y-0.025);
        if(i>0) { detail.moveTo(lean*0.4,y-0.09); detail.quadraticCurveTo(x*0.3,y-0.025,x*0.73,y-0.015); }
      }
      p.quadraticCurveTo(sign*w*0.3,-0.12,0,-0.14); return p;
    };
    // Separate contours meet at tip and base without a rigid centre seam.
    const right=side(1), left=side(-1);
    fill.addPath(right); fill.closePath(); fill.addPath(left); fill.closePath();
    const shade = new Path2D(right); shade.closePath();
    const ink = new Path2D(right); ink.addPath(left);
    const trunk = new Path2D(); trunk.moveTo(-0.018,-0.14); trunk.lineTo(-0.026,0); trunk.moveTo(0.027,-0.14); trunk.lineTo(0.035,0.006);
    return { fill, shade, trunk, detail, ink };
  }

  function dune(r) {
    const a = 0.5 + r() * 0.15, h = 0.28+r()*0.1;
    const ink = new Path2D(), shade = new Path2D(), detail = new Path2D();
    ink.moveTo(-a,0); ink.bezierCurveTo(-a*0.55,-h*0.15,-a*0.28,-h*1.2,a*0.12,-h);
    ink.quadraticCurveTo(a*0.6,-h*0.94,a,-0.02);
    ink.moveTo(-0.16,-h*0.88); ink.bezierCurveTo(0.14,-h*1.8,0.39,-h*1.62,0.69,-h*0.86);
    shade.moveTo(a*0.12,-h); shade.quadraticCurveTo(a*0.6,-h*0.94,a,-0.02);
    shade.quadraticCurveTo(a*0.48,-h*0.25,a*0.12,-h); shade.closePath();
    for(let i=0;i<3;i++) { const y=0.06+i*0.055; detail.moveTo(-a*0.5+i*0.06,y); detail.quadraticCurveTo(-0.04,y-0.022,a*(0.55-i*0.13),y-0.012); }
    const dots = new Path2D();
    for (let i = 0; i < 4; i++) {
      const x = J(r, a * 0.6), y = 0.08 + r() * 0.12;
      dots.moveTo(x + 0.03, y);
      dots.arc(x, y, 0.03, 0, 6.283);
    }
    return { ink, dots, shade, detail };
  }

  function swamp(r) {
    const ink = new Path2D(), heads = new Path2D();
    const n = 3 + ((r() * 3) | 0);
    for (let i = 0; i < n; i++) {
      const a = -1 + (2 * i) / (n - 1), len = 0.5 + r() * 0.4, bx = J(r, 0.06);
      ink.moveTo(bx, 0);
      ink.quadraticCurveTo(bx + a * 0.08, -len * 0.5, bx + a * 0.3 * len, -len);
      if(i%2) { const x=bx+a*0.3*len; heads.moveTo(x+0.026,-len+0.1); heads.ellipse(x,-len+0.045,0.026,0.095,a*0.25,0,Math.PI*2); }
    }
    const water = new Path2D();
    water.moveTo(-0.48,0.08); water.quadraticCurveTo(-0.28,0.02,-0.14,0.07);
    water.moveTo(0.09,0.09); water.quadraticCurveTo(0.31,0.04,0.51,0.1);
    water.moveTo(-0.3,0.22); water.quadraticCurveTo(0,0.27,0.29,0.2);
    return { ink, water, heads };
  }

  function grass(r) {
    const ink = new Path2D();
    ink.moveTo(-0.25, 0); ink.quadraticCurveTo(-0.3, -0.3, -0.45 + J(r, 0.05), -0.5);
    ink.moveTo(0, 0); ink.lineTo(0.02 + J(r, 0.05), -0.65);
    ink.moveTo(0.2, 0); ink.quadraticCurveTo(0.28, -0.3, 0.42 + J(r, 0.05), -0.45);
    return { ink };
  }

  // ---------- biome glyphs ----------
  // A biome glyph variant is a list of layers { p: Path2D, f: fill colour, s: stroke colour, w: line width factor,
  // a: alpha }, drawn in order. Colours are theme keys ('ink' is the pen), so every biome follows the map style.
  const polyP = pts => {
    const p = new Path2D();
    p.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]);
    p.closePath();
    return p;
  };
  const dotsP = (p, pts, rr) => { for (const [x, y] of pts) { p.moveTo(x + rr, y); p.arc(x, y, rr, 0, 6.283); } return p; };

  // Jungle: broad, lumpy crowns with leaf clumps, buttress roots and hanging vines.
  function jungleTree(r) {
    const cx = J(r, 0.04), cy = -0.64, Rx = 0.42 + r() * 0.08, Ry = 0.3 + r() * 0.05, n = 8 + ((r() * 3) | 0), a0 = r() * 6.283;
    const P = [];
    for (let i = 0; i < n; i++) {
      const a = a0 + (i / n) * 6.283 + J(r, 0.12), k = 0.86 + r() * 0.14;
      P.push([cx + Math.cos(a) * Rx * k, cy + Math.sin(a) * Ry * k, a]);
    }
    const crown = new Path2D();
    crown.moveTo(P[0][0], P[0][1]);
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      let qa = q[2]; if (qa < p[2]) qa += 6.283;
      const am = (p[2] + qa) / 2;
      crown.quadraticCurveTo(cx + Math.cos(am) * Rx * 1.3, cy + Math.sin(am) * Ry * 1.3, q[0], q[1]);
    }
    crown.closePath();
    const shade = new Path2D();
    shade.ellipse(cx, cy, Rx * 0.95, Ry * 0.95, 0, -0.5, 2.5);
    shade.ellipse(cx - Rx * 0.24, cy - Ry * 0.3, Rx * 0.95, Ry * 0.95, 0, 2.5, -0.5, true);
    shade.closePath();
    const trunk = new Path2D();
    trunk.moveTo(cx, cy + Ry * 0.7); trunk.lineTo(cx + J(r, 0.02), 0);
    trunk.moveTo(cx - 0.09, 0.015); trunk.quadraticCurveTo(cx - 0.02, -0.02, cx - 0.005, -0.08);
    trunk.moveTo(cx + 0.09, 0.015); trunk.quadraticCurveTo(cx + 0.02, -0.02, cx + 0.005, -0.08);
    const leaf = new Path2D();
    for (let i = 0; i < 3; i++) {
      const lx = cx + J(r, Rx * 0.5), ly = cy - Ry * 0.05 + J(r, Ry * 0.4), lr = 0.07 + r() * 0.04;
      leaf.moveTo(lx - lr, ly); leaf.quadraticCurveTo(lx, ly - lr * 1.4, lx + lr, ly);
    }
    const vines = new Path2D();
    for (let i = 0, nv = 1 + ((r() * 2) | 0); i < nv; i++) {
      const vx = cx + J(r, Rx * 0.55), vy = cy + Ry * 0.8, len = 0.12 + r() * 0.12;
      vines.moveTo(vx, vy); vines.quadraticCurveTo(vx + 0.05, vy + len * 0.5, vx - 0.01, vy + len);
    }
    return [
      { p: crown, f: 'jungleFill' }, { p: shade, f: 'treeShade' }, { p: crown, s: 'ink' }, { p: trunk, s: 'ink' },
      { p: leaf, s: 'ink', w: 0.6 }, { p: vines, s: 'ink', w: 0.55 },
    ];
  }

  // Palm: a leaning ringed trunk under a crown of drooping fronds.
  function palmTree(r) {
    const lean = J(r, 0.16), tx = lean, ty = -0.8 - r() * 0.1, c = [lean * 0.15 + J(r, 0.05), ty * 0.5];
    const at = t => [2 * t * (1 - t) * c[0] + t * t * tx, 2 * t * (1 - t) * c[1] + t * t * ty];
    const trunk = new Path2D();
    trunk.moveTo(0, 0); trunk.quadraticCurveTo(c[0], c[1], tx, ty);
    const rings = new Path2D();
    for (let i = 1; i <= 4; i++) { const [x, y] = at(i / 5.2); rings.moveTo(x - 0.035, y + 0.01); rings.lineTo(x + 0.035, y - 0.01); }
    const fr = new Path2D(), teeth = new Path2D(), n = 6 + ((r() * 2) | 0), w = 0.1;
    for (let i = 0; i < n; i++) {
      const a = -3.0 + (i + 0.5) / n * 3.14 + J(r, 0.12), L = 0.38 + r() * 0.1;
      const ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * 0.7 + 0.14 * Math.abs(Math.cos(a));
      const mx = (tx + ex) / 2, my = (ty + ey) / 2;
      let nx = -(ey - ty), ny = ex - tx;
      const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
      if (ny > 0) { nx = -nx; ny = -ny; }
      fr.moveTo(tx, ty);
      fr.quadraticCurveTo(mx + nx * w * 1.6, my + ny * w * 1.6, ex, ey);
      fr.quadraticCurveTo(mx - nx * w * 0.2, my - ny * w * 0.2, tx, ty);
      fr.closePath();
      for (const t of [0.35, 0.6, 0.82]) {
        const bx = tx + (ex - tx) * t, by = ty + (ey - ty) * t;
        teeth.moveTo(bx, by); teeth.lineTo(bx - nx * w * 0.9 + (ex - tx) * 0.06, by - ny * w * 0.9 + (ey - ty) * 0.06);
      }
    }
    const nuts = dotsP(new Path2D(), [[tx - 0.035, ty + 0.05], [tx + 0.03, ty + 0.05]], 0.022);
    return [
      { p: trunk, s: 'ink', w: 2.6 }, { p: trunk, s: 'wood', w: 1.2 }, { p: rings, s: 'ink', w: 0.6 },
      { p: teeth, s: 'ink', w: 0.45 }, { p: fr, f: 'palmFill', s: 'ink', w: 0.6 }, { p: nuts, f: 'ink' },
    ];
  }

  // Tundra: grass tussocks, low shrubs, boulders and stunted snowy spruces.
  function tuft(r) {
    const p = new Path2D(), n = 4 + ((r() * 2) | 0);
    for (let i = 0; i < n; i++) {
      const bx = -0.2 + 0.4 * i / (n - 1) + J(r, 0.03), lean = bx * 1.2 + J(r, 0.08), h = 0.3 + r() * 0.25;
      p.moveTo(bx, 0); p.quadraticCurveTo(bx + lean * 0.15, -h * 0.6, bx + lean * 0.5, -h);
    }
    const ground = new Path2D();
    ground.moveTo(-0.42, 0.02); ground.lineTo(-0.27, 0.02); ground.moveTo(0.27, 0.02); ground.lineTo(0.44, 0.02);
    const dots = dotsP(new Path2D(), [0, 1, 2].map(() => [J(r, 0.5), 0.1 + r() * 0.12]), 0.025);
    return [{ p, s: 'ink' }, { p: ground, s: 'ink', w: 0.7 }, { p: dots, f: 'ink', a: 0.6 }];
  }
  function shrub(r) {
    const hw = 0.4 + r() * 0.12, nb = 3 + ((r() * 2) | 0), p = new Path2D();
    p.moveTo(-hw, 0);
    for (let i = 0; i < nb; i++) {
      const x0 = -hw + 2 * hw * i / nb, x1 = -hw + 2 * hw * (i + 1) / nb;
      const hh = 0.3 + r() * 0.1 - Math.abs((i + 0.5) / nb - 0.5) * 0.25, y1 = i === nb - 1 ? 0 : -(0.08 + r() * 0.06);
      p.bezierCurveTo(x0 + (x1 - x0) * 0.05, -hh * 1.3, x1 - (x1 - x0) * 0.05, -hh * 1.3, x1, y1);
    }
    p.quadraticCurveTo(0, 0.05, -hw, 0); p.closePath();
    const shade = new Path2D();
    shade.moveTo(hw * 0.25, -0.22); shade.quadraticCurveTo(hw * 0.95, -0.2, hw, 0);
    shade.quadraticCurveTo(hw * 0.5, 0.04, hw * 0.1, 0.02); shade.quadraticCurveTo(hw * 0.35, -0.08, hw * 0.25, -0.22); shade.closePath();
    const twig = new Path2D();
    twig.moveTo(-hw * 0.3, -0.04); twig.lineTo(-hw * 0.38, -0.16); twig.moveTo(hw * 0.05, -0.05); twig.lineTo(hw * 0.12, -0.18);
    return [{ p, f: 'shrubFill' }, { p: shade, f: 'treeShade' }, { p, s: 'ink' }, { p: twig, s: 'ink', w: 0.5 }];
  }
  function stone(r) {
    const w = 0.3 + r() * 0.12, h = 0.24 + r() * 0.1;
    const pts = [[-w, 0], [-w * 0.8 + J(r, 0.04), -h * 0.65], [-w * 0.15 + J(r, 0.05), -h], [w * 0.5 + J(r, 0.05), -h * 0.78], [w, -h * 0.08]];
    const p = new Path2D();
    p.moveTo(pts[0][0], pts[0][1]);
    for (const q of pts.slice(1)) p.lineTo(q[0], q[1]);
    p.quadraticCurveTo(0, 0.05, -w, 0); p.closePath();
    const shade = polyP([pts[2], pts[3], pts[4], [w * 0.15, 0.02], [pts[2][0] + w * 0.15, -h * 0.4]]);
    const crack = new Path2D();
    crack.moveTo(pts[2][0], pts[2][1]); crack.lineTo(pts[2][0] + w * 0.12, -h * 0.45); crack.lineTo(w * 0.12, 0.01);
    return [{ p, f: 'stoneFill' }, { p: shade, f: 'shade' }, { p, s: 'ink' }, { p: crack, s: 'ink', w: 0.5 }];
  }
  function snowPatch(r) {
    const n = 7, w = 0.45 + r() * 0.15, h = 0.13 + r() * 0.05, pts = [];
    for (let i = 0; i < n; i++) { const a = i / n * 6.283; pts.push([Math.cos(a) * w * (0.75 + r() * 0.3), -h + Math.sin(a) * h * (0.7 + r() * 0.4)]); }
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], p = new Path2D(), m0 = mid(pts[n - 1], pts[0]);
    p.moveTo(m0[0], m0[1]);
    for (let i = 0; i < n; i++) { const q = pts[i], m = mid(q, pts[(i + 1) % n]); p.quadraticCurveTo(q[0], q[1], m[0], m[1]); }
    p.closePath();
    return [{ p, f: 'snow' }, { p, s: 'ink', w: 0.5, a: 0.5 }];
  }
  function spruce(r) {
    const t=pine(r), snow=new Path2D();
    for(let i=0;i<4;i++) for(const sign of [-1,1]) {
      const x=sign*(0.045+i*0.043), y=-0.81+i*0.17;
      snow.moveTo(x+0.065,y); snow.ellipse(x,y,0.065,0.027,sign*0.38,0,Math.PI*2);
    }
    return [{p:t.fill,f:'pineFill'},{p:t.shade,f:'treeShade'},{p:snow,f:'snow'},{p:t.ink,s:'ink'},{p:t.trunk,s:'ink'},{p:t.detail,s:'ink',w:0.45,a:0.55}];
  }

  // Glacier: clusters of angular ice blocks (seracs) and crevasse cracks.
  function serac(r) {
    // A jumbled icefall: a back row of taller blocks and a front row of lower ones.
    const L = [], blocks = [];
    for (const [row, xs] of [[0, [-0.26, 0.06, 0.34]], [1, [-0.4, -0.08, 0.2, 0.44]]]) {
      for (const x of xs) {
        if (r() < 0.25) continue;
        blocks.push({ x: x + J(r, 0.05), y: row ? 0.02 + J(r, 0.02) : -0.14 + J(r, 0.03), w: 0.24 + r() * 0.1, h: (row ? 0.34 : 0.55) + r() * 0.2 });
      }
    }
    if (!blocks.length) blocks.push({ x: 0, y: 0, w: 0.3, h: 0.6 });
    blocks.sort((a, b) => a.y - b.y); // back row first
    blocks.forEach(b => {
      const x0 = b.x - b.w / 2, x1 = b.x + b.w / 2, y = b.y;
      const peak = [b.x + J(r, b.w * 0.18), y - b.h], ls = [x0 + J(r, 0.03), y - b.h * (0.7 + r() * 0.2)];
      const rs = [x1 - 0.02 + J(r, 0.02), y - b.h * (0.68 + r() * 0.2)], foot = [b.x + b.w * 0.1, y], knee = [peak[0] + b.w * 0.06, y - b.h * 0.45];
      const outline = polyP([[x0, y], ls, peak, rs, [x1, y]]);
      const shade = polyP([peak, rs, [x1, y], foot, knee]);
      const lines = new Path2D();
      lines.moveTo(peak[0], peak[1]); lines.lineTo(knee[0], knee[1]); lines.lineTo(foot[0], foot[1]);
      const hatch = new Path2D();
      for (const t of [0.4, 0.7]) {
        const ax = peak[0] + (rs[0] - peak[0]) * t, ay = peak[1] + (rs[1] - peak[1]) * t;
        hatch.moveTo(ax - b.w * 0.06, ay + 0.06); hatch.lineTo(ax - b.w * 0.03, ay + b.h * 0.32);
      }
      L.push({ p: outline, f: 'ice' }, { p: shade, f: 'iceShade' }, { p: outline, s: 'ink' }, { p: lines, s: 'ink', w: 0.6 }, { p: hatch, s: 'ink', w: 0.45 });
    });
    return L;
  }
  function crevasse(r) {
    // A few parallel, gently bowed cracks across the ice.
    const p = new Path2D(), n = 2 + ((r() * 2) | 0), bow = (0.05 + r() * 0.06) * (r() < 0.5 ? -1 : 1);
    for (let k = 0; k < n; k++) {
      const y0 = -0.05 - k * 0.12 + J(r, 0.02), len = 0.45 + r() * 0.35, x0 = -len / 2 + J(r, 0.1);
      p.moveTo(x0, y0);
      for (let i = 1; i <= 6; i++) { const t = i / 6; p.lineTo(x0 + len * t, y0 - Math.sin(Math.PI * t) * bow + J(r, 0.007)); }
    }
    return [{ p, s: 'ink', w: 0.8, a: 0.6 }];
  }

  // Mushroom forest: giant spotted toadstools, alone or in small groups.
  function shroom(r) {
    const L = [], q = r(), n = q < 0.55 ? 1 : q < 0.85 ? 2 : 3, items = [];
    for (let i = 0; i < n; i++) {
      const main = i === 0;
      items.push({
        x: main ? J(r, 0.05) : (i === 1 ? 0.3 : -0.32) + J(r, 0.05), y: main ? 0 : 0.05,
        h: main ? 0.82 + r() * 0.18 : 0.38 + r() * 0.2, cw: main ? 0.34 + r() * 0.12 : 0.17 + r() * 0.07, flat: r() < 0.3,
      });
    }
    items.sort((a, b) => b.h - a.h);
    for (const m of items) {
      const sw = m.cw * 0.24, bend = J(r, 0.05), ch = m.cw * (m.flat ? 0.36 : 0.62), cb = m.y - m.h + ch * 0.9, cx = m.x + bend;
      const stem = new Path2D();
      stem.moveTo(m.x - sw * 1.35, m.y);
      stem.quadraticCurveTo(m.x - sw + bend * 0.5, (m.y + cb) / 2, cx - sw * 0.85, cb);
      stem.lineTo(cx + sw * 0.85, cb);
      stem.quadraticCurveTo(m.x + sw + bend * 0.5, (m.y + cb) / 2, m.x + sw * 1.35, m.y);
      stem.quadraticCurveTo(m.x, m.y + 0.03, m.x - sw * 1.35, m.y); stem.closePath();
      const cap = new Path2D(), k = m.flat ? 1.08 : 0.96;
      cap.moveTo(cx - m.cw, cb);
      cap.bezierCurveTo(cx - m.cw * k, cb - ch * 1.33, cx + m.cw * k, cb - ch * 1.33, cx + m.cw, cb);
      cap.quadraticCurveTo(cx, cb + ch * 0.28, cx - m.cw, cb); cap.closePath();
      const shade = new Path2D();
      shade.moveTo(cx + m.cw * 0.25, cb - ch * 0.93);
      shade.quadraticCurveTo(cx + m.cw * 0.9, cb - ch * 0.75, cx + m.cw, cb);
      shade.quadraticCurveTo(cx + m.cw * 0.6, cb + ch * 0.14, cx + m.cw * 0.35, cb + ch * 0.1);
      shade.quadraticCurveTo(cx + m.cw * 0.55, cb - ch * 0.4, cx + m.cw * 0.25, cb - ch * 0.93); shade.closePath();
      const gills = new Path2D();
      for (const u of [-0.5, -0.15, 0.2, 0.5]) { gills.moveTo(cx + u * m.cw * 0.8, cb + ch * 0.02); gills.lineTo(cx + u * m.cw * 0.6, cb + ch * 0.13); }
      const spots = new Path2D(), ns = 2 + ((r() * 3) | 0);
      for (let i = 0; i < ns; i++) {
        const u = -0.6 + 1.2 * (i + 0.5) / ns + J(r, 0.08), t = 0.35 + r() * 0.45, rr = m.cw * (0.08 + r() * 0.05);
        const sx = cx + u * m.cw * 0.8, sy = cb - ch * t * (1 - Math.abs(u) * 0.5);
        spots.moveTo(sx + rr, sy); spots.ellipse(sx, sy, rr, rr * 0.72, 0, 0, 6.283);
      }
      L.push({ p: stem, f: 'shroomStem', s: 'ink' }, { p: cap, f: r() < 0.3 ? 'shroomCap2' : 'shroomCap' }, { p: shade, f: 'shade' },
        { p: gills, s: 'ink', w: 0.4 }, { p: spots, f: 'shroomSpot', s: 'ink', w: 0.4 }, { p: cap, s: 'ink' });
    }
    return L;
  }

  // Blessed lands: blossoming trees, flower clusters and glinting stars.
  function bloom(r) {
    const t = tree(r), n = 5 + ((r() * 3) | 0), pts = [];
    for (let i = 0; i < n; i++) pts.push([J(r, 0.22), -0.66 + J(r, 0.16)]);
    const fl = dotsP(new Path2D(), pts, 0.04);
    return [{ p: t.fill, f: 'bloomFill' }, { p: t.shade, f: 'treeShade' }, { p: t.fill, s: 'ink' }, { p: t.trunk, s: 'ink' }, {p:t.detail,s:'ink',w:0.45,a:0.6}, { p: fl, f: 'blossom', s: 'ink', w: 0.3 }];
  }
  function flowers(r) {
    const stems = new Path2D(), petals = new Path2D(), hearts = new Path2D(), n = 2 + ((r() * 2) | 0);
    for (let i = 0; i < n; i++) {
      const bx = -0.25 + 0.5 * i / (n - 1) + J(r, 0.05), h = 0.35 + r() * 0.25, hx = bx + J(r, 0.08), hy = -h, pr = 0.06 + r() * 0.02;
      stems.moveTo(bx, 0); stems.quadraticCurveTo(bx, -h * 0.5, hx, hy);
      stems.moveTo(bx, -h * 0.3); stems.quadraticCurveTo(bx + 0.1, -h * 0.42, bx + 0.14, -h * 0.3);
      const a0 = r() * 6.283;
      for (let k = 0; k < 5; k++) { const a = a0 + k / 5 * 6.283; dotsP(petals, [[hx + Math.cos(a) * pr * 1.3, hy + Math.sin(a) * pr * 1.3]], pr); }
      dotsP(hearts, [[hx, hy]], pr * 0.7);
    }
    return [{ p: stems, s: 'ink', w: 0.7 }, { p: petals, f: 'blossom', s: 'ink', w: 0.3 }, { p: hearts, f: 'gold', s: 'ink', w: 0.3 }];
  }
  function sparkle(r) {
    return [
      { p: star(0, -0.45, 0.4, 0.05), f: 'gold', s: 'ink', w: 0.6 },
      { p: star(0.3 + J(r, 0.05), -0.78 + J(r, 0.05), 0.15, 0.025), f: 'gold', s: 'ink', w: 0.5 },
    ];
  }

  // Cursed lands: gnarled dead trees, brambles, leaning graves and glowing fissures.
  function deadTree(r) {
    const trunk = new Path2D(), branches = new Path2D(), twigs = new Path2D();
    const h = 0.55 + r() * 0.15, bw = 0.07, lean = J(r, 0.06), mx = lean * 0.5 + J(r, 0.04);
    trunk.moveTo(-bw, 0); trunk.quadraticCurveTo(mx - bw * 0.6, -h * 0.5, lean - bw * 0.35, -h);
    trunk.lineTo(lean + bw * 0.35, -h); trunk.quadraticCurveTo(mx + bw * 0.6, -h * 0.5, bw, 0);
    trunk.quadraticCurveTo(0, 0.03, -bw, 0); trunk.closePath();
    branches.moveTo(-bw, 0); branches.lineTo(-bw - 0.08, 0.03); branches.moveTo(bw, 0); branches.lineTo(bw + 0.09, 0.02);
    const grow = (x, y, a, len, depth) => {
      const ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len, ca = a + J(r, 0.6);
      const P = depth >= 2 ? branches : twigs;
      P.moveTo(x, y); P.quadraticCurveTo(x + Math.cos(ca) * len * 0.5, y + Math.sin(ca) * len * 0.5, ex, ey);
      if (depth > 0) {
        const k = depth >= 2 ? 2 : 1 + (r() < 0.5 ? 1 : 0);
        for (let i = 0; i < k; i++) grow(ex, ey, a + (i === 0 ? -1 : 1) * (0.35 + r() * 0.45), len * (0.55 + r() * 0.15), depth - 1);
      }
    };
    grow(lean, -h, -Math.PI / 2 - 0.5 + J(r, 0.2), 0.22 + r() * 0.06, 2);
    grow(lean, -h, -Math.PI / 2 + 0.45 + J(r, 0.2), 0.2 + r() * 0.06, 2);
    if (r() < 0.7) grow(mx * 0.6, -h * 0.55, (r() < 0.5 ? -Math.PI + 0.5 : -0.5) + J(r, 0.2), 0.16, 1);
    return [{ p: trunk, f: 'deadFill', s: 'ink' }, { p: branches, s: 'ink', w: 1.3 }, { p: twigs, s: 'ink', w: 0.7 }];
  }
  function thorns(r) {
    const p = new Path2D(), t = new Path2D(), loops = 3 + ((r() * 2) | 0), w = 0.9 / loops;
    let x = -0.45;
    p.moveTo(x, 0);
    for (let i = 0; i < loops; i++) {
      const h = 0.18 + r() * 0.16;
      p.bezierCurveTo(x + w * 0.1, -h * 1.5, x + w * 1.2, -h * 1.5, x + w * 0.9, -0.02);
      const tx = x + w * 0.5, ty = -h * 1.1;
      t.moveTo(tx, ty); t.lineTo(tx - 0.03, ty - 0.06);
      t.moveTo(tx + w * 0.3, ty + h * 0.35); t.lineTo(tx + w * 0.3 + 0.05, ty + h * 0.35 - 0.04);
      x += w;
    }
    return [{ p, s: 'ink', w: 0.9 }, { p: t, s: 'ink', w: 0.7 }];
  }
  function grave(r) {
    const p = new Path2D(), cross = new Path2D(), n = 1 + ((r() * 3) | 0);
    for (let i = 0; i < n; i++) {
      const x = (n === 1 ? 0 : -0.3 + 0.6 * i / (n - 1)) + J(r, 0.04), w = 0.1 + r() * 0.04, h = 0.3 + r() * 0.15, tilt = J(r, 0.08), y = (i % 2) * 0.05;
      if (r() < 0.3) {
        cross.moveTo(x, y); cross.lineTo(x + tilt, y - h * 1.1);
        cross.moveTo(x - w + tilt * 0.7, y - h * 0.75); cross.lineTo(x + w + tilt * 0.7, y - h * 0.8);
        continue;
      }
      p.moveTo(x - w, y); p.lineTo(x - w + tilt, y - h + w);
      p.quadraticCurveTo(x + tilt, y - h - w * 0.4, x + w + tilt, y - h + w); p.lineTo(x + w, y); p.closePath();
    }
    const mound = new Path2D();
    mound.moveTo(-0.45, 0.06); mound.quadraticCurveTo(0, -0.02, 0.45, 0.06);
    return [{ p: mound, s: 'ink', w: 0.6 }, { p, f: 'graveFill', s: 'ink', w: 0.9 }, { p: cross, s: 'ink', w: 1.3 }];
  }
  // A jagged crack (a thin closed shape of uneven width) along x, rotated by rot about (ox, oy).
  function crackPath(r, len, width, ox = 0, oy = 0, rot = 0) {
    const top = [], bot = [], mid = [], n = 8, cs = Math.cos(rot), sn = Math.sin(rot), T = (x, y) => [ox + x * cs - y * sn, oy + x * sn + y * cs];
    let y = 0;
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = -len / 2 + len * t, wd = Math.min(1, 3 * t, 3 * (1 - t)) * width * (0.35 + r() * 0.9);
      if (i) y += J(r, 0.07);
      top.push(T(x, y - wd)); bot.push(T(x, y + wd)); mid.push(T(x, y));
    }
    return { p: polyP(top.concat(bot.reverse())), mid };
  }
  function fissure(r) {
    const c = crackPath(r, 0.8 + r() * 0.3, 0.045, 0, 0, J(r, 0.25)), m = c.mid[3], b = new Path2D();
    b.moveTo(m[0], m[1]); b.lineTo(m[0] + 0.08, m[1] - 0.12); b.lineTo(m[0] + 0.04, m[1] - 0.2);
    return [{ p: c.p, f: 'curseGlow', s: 'ink', w: 0.8 }, { p: b, s: 'ink', w: 0.6 }];
  }

  // Volcano: a broad cone with a glowing crater, lava streams and a smoke plume. Cinder cones are small and quiet.
  function volcano(r, big) {
    const hw = big ? 0.85 + r() * 0.15 : 0.7 + r() * 0.12, rw = big ? 0.16 + r() * 0.05 : 0.14 + r() * 0.04, top = -1;
    // gently concave flanks: steeper near the crater, spreading out at the foot
    const lc = [-(rw + (hw - rw) * 0.35) + J(r, 0.03), -0.32 + J(r, 0.04)], rc = [rw + (hw - rw) * 0.35 + J(r, 0.03), -0.32 + J(r, 0.04)];
    const cone = new Path2D();
    cone.moveTo(-hw, 0); cone.quadraticCurveTo(lc[0], lc[1], -rw, top);
    cone.lineTo(rw, top); cone.quadraticCurveTo(rc[0], rc[1], hw, 0);
    cone.quadraticCurveTo(0, 0.07, -hw, 0); cone.closePath();
    const flanks = new Path2D();
    flanks.moveTo(-hw, 0); flanks.quadraticCurveTo(lc[0], lc[1], -rw, top);
    flanks.moveTo(rw, top); flanks.quadraticCurveTo(rc[0], rc[1], hw, 0);
    const shade = new Path2D();
    shade.moveTo(rw, top); shade.quadraticCurveTo(rc[0], rc[1], hw, 0); shade.quadraticCurveTo(hw * 0.6, 0.05, hw * 0.25, 0.03);
    shade.quadraticCurveTo(rw * 0.9, -0.3, rw * 0.35, top + 0.02); shade.closePath();
    const gullies = new Path2D();
    for (const u of [-0.8, -0.45, 0.45, 0.8]) {
      const uu = u + J(r, 0.08);
      gullies.moveTo(uu * rw, top + 0.08); gullies.quadraticCurveTo(uu * rw * 1.8, -0.45, uu * hw * 0.55, -0.12 - r() * 0.1);
    }
    const crater = new Path2D(); crater.ellipse(0, top, rw * 1.02, rw * 0.36, 0, 0, 6.283);
    const L = [{ p: cone, f: 'volcFill' }, { p: shade, f: 'shade' }, { p: gullies, s: 'ink', w: 0.6 }];
    if (big || r() < 0.3) {
      const lava = new Path2D(), nl = big ? 1 + ((r() * 2.2) | 0) : 1;
      for (let i = 0; i < nl; i++) {
        let x = J(r, rw * 0.6), y = top + rw * 0.25;
        const dir = x < 0 ? -1 : 1, len = (big ? 0.45 : 0.3) + r() * 0.4;
        lava.moveTo(x, y);
        for (let k = 1; k <= 6; k++) { y += len / 6; x += dir * (0.02 + r() * 0.05) + J(r, 0.03); lava.lineTo(x, y); }
      }
      L.push({ p: lava, s: 'ink', w: 3.4 }, { p: lava, s: 'lava', w: 2.0 });
    }
    L.push({ p: flanks, s: 'ink' }, { p: crater, f: big ? 'ash' : 'volcFill', s: 'ink', w: 0.9 });
    if (big) {
      const glow = new Path2D(); glow.ellipse(0, top + rw * 0.05, rw * 0.7, rw * 0.2, 0, 0, 6.283);
      // A billowing plume: overlapping puffs, outlined as one cloud (stroke first, then fill over the inner lines).
      const puffs = new Path2D(), curl = new Path2D(), drift = (r() < 0.5 ? -1 : 1) * (0.04 + r() * 0.04);
      let px = 0, py = top - 0.06;
      for (let i = 0; i < 6; i++) {
        const pr = 0.06 + i * 0.022;
        py -= pr * 0.95; px += drift * (1 + i * 0.5);
        for (const [dx, dy, k] of [[0, 0, 1], [pr * 0.7, pr * 0.25, 0.7], [-pr * 0.65, pr * 0.3, 0.65]]) {
          const cx = px + dx + J(r, pr * 0.1), cy = py + dy, rr = pr * k;
          puffs.moveTo(cx + rr, cy); puffs.arc(cx, cy, rr, 0, 6.283);
        }
        if (i === 3) { curl.moveTo(px - pr * 0.4, py + pr * 0.1); curl.quadraticCurveTo(px, py - pr * 0.5, px + pr * 0.45, py); }
      }
      L.push({ p: glow, f: 'lava' }, { p: puffs, s: 'ink', w: 1.3 }, { p: puffs, f: 'smoke' }, { p: curl, s: 'ink', w: 0.5 });
    }
    return L;
  }
  function lavaField(r) {
    // a long glowing crack with one side crack branching off it
    const rot = J(r, 0.2), a = crackPath(r, 0.9 + r() * 0.25, 0.07, 0, 0, rot), L = [{ p: a.p, f: 'lava', s: 'ink', w: 0.6 }];
    for (const [i, dir] of [[3 + ((r() * 3) | 0), r() < 0.5 ? -1 : 1]]) {
      const m = a.mid[i], len = 0.3 + r() * 0.15, ang = rot + dir * (0.5 + r() * 0.4);
      const b = crackPath(r, len, 0.05, m[0] + Math.cos(ang) * len / 2, m[1] + Math.sin(ang) * len / 2, ang);
      L.push({ p: b.p, f: 'lava', s: 'ink', w: 0.5 });
    }
    L.push({ p: dotsP(new Path2D(), [0, 1, 2, 3].map(() => [J(r, 0.45), 0.05 + J(r, 0.15)]), 0.025), f: 'ash', a: 0.7 });
    return L;
  }

  // ---------- terrain as it looks inside a biome ----------
  // A lumpy crown outline and a soft blob outline, shared by several glyphs.
  function crownPath(r, cx, cy, Rx, Ry, n) {
    const P = [], a0 = r() * 6.283, p = new Path2D();
    for (let i = 0; i < n; i++) { const a = a0 + (i / n) * 6.283 + J(r, 0.12), k = 0.86 + r() * 0.14; P.push([cx + Math.cos(a) * Rx * k, cy + Math.sin(a) * Ry * k, a]); }
    p.moveTo(P[0][0], P[0][1]);
    for (let i = 0; i < n; i++) {
      const q0 = P[i], q1 = P[(i + 1) % n];
      let qa = q1[2]; if (qa < q0[2]) qa += 6.283;
      const am = (q0[2] + qa) / 2;
      p.quadraticCurveTo(cx + Math.cos(am) * Rx * 1.3, cy + Math.sin(am) * Ry * 1.3, q1[0], q1[1]);
    }
    p.closePath();
    return p;
  }
  function blobPath(r, cx, cy, w, h, n = 7) {
    const pts = [], p = new Path2D(), mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    for (let i = 0; i < n; i++) { const a = i / n * 6.283; pts.push([cx + Math.cos(a) * w * (0.75 + r() * 0.3), cy + Math.sin(a) * h * (0.7 + r() * 0.4)]); }
    const m0 = mid(pts[n - 1], pts[0]);
    p.moveTo(m0[0], m0[1]);
    for (let i = 0; i < n; i++) { const q = pts[i], m = mid(q, pts[(i + 1) % n]); p.quadraticCurveTo(q[0], q[1], m[0], m[1]); }
    p.closePath();
    return p;
  }
  const ringsP = (p, pts) => { for (const [x, y, rr] of pts) { p.moveTo(x + rr, y); p.arc(x, y, rr, 0, 6.283); } return p; };

  // Jungle clearings: arching fern fronds.
  function fern(r) {
    const fr = new Path2D(), n = 3 + ((r() * 3) | 0);
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.62 + J(r, 0.12), L = 0.55 + r() * 0.25;
      const ex = Math.cos(a) * L, ey = Math.sin(a) * L * 0.8 + 0.18 * Math.abs(Math.cos(a)), cx = ex * 0.35, cy = ey - 0.18;
      fr.moveTo(0, 0); fr.quadraticCurveTo(cx, cy, ex, ey);
      for (let k = 1; k <= 4; k++) { // leaflets
        const t = k / 5, u = 1 - t, bx = 2 * t * u * cx + t * t * ex, by = 2 * t * u * cy + t * t * ey;
        const tx = 2 * u * cx + 2 * t * (ex - cx), ty = 2 * u * cy + 2 * t * (ey - cy), tl = Math.hypot(tx, ty) || 1, len = 0.09 * (1 - t * 0.5);
        for (const s of [-1, 1]) { fr.moveTo(bx, by); fr.lineTo(bx + (s * -ty / tl + tx / tl * 0.5) * len, by + (s * tx / tl + ty / tl * 0.5) * len); }
      }
    }
    return [{ p: fr, s: 'ink', w: 0.9 }];
  }
  // Jungle swamps: mangroves standing on arching roots.
  function mangrove(r) {
    const cx = J(r, 0.03), cy = -0.68, Rx = 0.36 + r() * 0.06, Ry = 0.24 + r() * 0.04, knot = -0.3;
    const crown = crownPath(r, cx, cy, Rx, Ry, 8), trunk = new Path2D(), roots = new Path2D(), water = new Path2D(), shade = new Path2D();
    trunk.moveTo(cx, cy + Ry * 0.7); trunk.lineTo(cx, knot);
    const nr = 4 + ((r() * 2) | 0);
    for (let i = 0; i < nr; i++) {
      const bx = -0.4 + 0.8 * i / (nr - 1) + J(r, 0.04);
      roots.moveTo(cx, knot); roots.quadraticCurveTo((cx + bx) / 2 + J(r, 0.04), knot - 0.08 - Math.abs(bx - cx) * 0.2, bx, 0.02);
    }
    water.moveTo(-0.5, 0.08); water.lineTo(-0.12, 0.08); water.moveTo(0.1, 0.08); water.lineTo(0.48, 0.08); water.moveTo(-0.28, 0.17); water.lineTo(0.22, 0.17);
    shade.ellipse(cx, cy, Rx * 0.95, Ry * 0.95, 0, -0.5, 2.5); shade.ellipse(cx - Rx * 0.24, cy - Ry * 0.3, Rx * 0.95, Ry * 0.95, 0, 2.5, -0.5, true); shade.closePath();
    return [{ p: roots, s: 'ink', w: 0.85 }, { p: trunk, s: 'ink' }, { p: crown, f: 'jungleFill' }, { p: shade, f: 'treeShade' }, { p: crown, s: 'ink' }, { p: water, s: 'ink', w: 0.6, a: 0.7 }];
  }
  // Mushroom pine woods: tall, slender inkcaps with ribbed bell caps.
  function inkcap(r) {
    const L = [], n = r() < 0.5 ? 1 : r() < 0.7 ? 2 : 3, items = [];
    for (let i = 0; i < n; i++) {
      items.push({ x: i === 0 ? J(r, 0.04) : (i === 1 ? 0.22 : -0.22) + J(r, 0.04), y: i === 0 ? 0 : 0.04,
        h: i === 0 ? 0.85 + r() * 0.15 : 0.5 + r() * 0.2, cw: i === 0 ? 0.17 + r() * 0.04 : 0.12 + r() * 0.03 });
    }
    items.sort((a, b) => b.h - a.h);
    for (const m of items) {
      const ch = m.cw * 1.9, cb = m.y - m.h + ch * 0.85, cx = m.x + J(r, 0.03), sw = m.cw * 0.24;
      const stem = new Path2D(), cap = new Path2D(), ribs = new Path2D();
      stem.moveTo(m.x - sw * 1.4, m.y); stem.quadraticCurveTo(m.x - sw, (m.y + cb) / 2, cx - sw, cb);
      stem.lineTo(cx + sw, cb); stem.quadraticCurveTo(m.x + sw, (m.y + cb) / 2, m.x + sw * 1.4, m.y); stem.closePath();
      cap.moveTo(cx - m.cw, cb);
      cap.bezierCurveTo(cx - m.cw * 1.02, cb - ch * 0.75, cx - m.cw * 0.45, cb - ch, cx, cb - ch);
      cap.bezierCurveTo(cx + m.cw * 0.45, cb - ch, cx + m.cw * 1.02, cb - ch * 0.75, cx + m.cw, cb);
      cap.quadraticCurveTo(cx, cb + ch * 0.1, cx - m.cw, cb); cap.closePath();
      for (const u of [-0.45, 0, 0.45]) { ribs.moveTo(cx + u * m.cw * 0.9, cb - 0.01); ribs.lineTo(cx + u * m.cw * 0.5, cb - ch * 0.65); }
      L.push({ p: stem, f: 'shroomStem', s: 'ink' }, { p: cap, f: 'shroomCap2' }, { p: ribs, s: 'ink', w: 0.45 }, { p: cap, s: 'ink' });
    }
    return L;
  }
  // Spore meadows: little clusters of toadstools.
  function minishroom(r) {
    const L = [], n = 2 + ((r() * 3) | 0), items = [];
    for (let i = 0; i < n; i++) items.push({ x: -0.3 + 0.6 * i / (n - 1) + J(r, 0.06), y: J(r, 0.05), h: 0.3 + r() * 0.25, cw: 0.1 + r() * 0.05 });
    items.sort((a, b) => a.y - b.y);
    for (const m of items) {
      const cb = m.y - m.h + m.cw * 0.5, stem = new Path2D(), cap = new Path2D();
      stem.moveTo(m.x - 0.025, m.y); stem.lineTo(m.x - 0.02, cb); stem.lineTo(m.x + 0.02, cb); stem.lineTo(m.x + 0.025, m.y); stem.closePath();
      cap.moveTo(m.x - m.cw, cb); cap.bezierCurveTo(m.x - m.cw, cb - m.cw * 1.2, m.x + m.cw, cb - m.cw * 1.2, m.x + m.cw, cb);
      cap.quadraticCurveTo(m.x, cb + m.cw * 0.2, m.x - m.cw, cb); cap.closePath();
      L.push({ p: stem, f: 'shroomStem', s: 'ink', w: 0.8 }, { p: cap, f: r() < 0.35 ? 'shroomCap2' : 'shroomCap', s: 'ink', w: 0.9 });
    }
    const ground = new Path2D();
    ground.moveTo(-0.45, 0.05); ground.lineTo(-0.3, 0.05); ground.moveTo(0.28, 0.06); ground.lineTo(0.45, 0.06);
    L.push({ p: ground, s: 'ink', w: 0.6 });
    return L;
  }
  // Mushroom deserts: fields of round puffballs.
  function puffball(r) {
    const L = [], n = 1 + ((r() * 3) | 0);
    for (let i = 0; i < n; i++) {
      const x = (n === 1 ? 0 : -0.25 + 0.5 * i / (n - 1)) + J(r, 0.05), rr = 0.14 + r() * 0.1, y = (i % 2) * 0.04;
      const p = new Path2D(), shade = new Path2D();
      p.ellipse(x, y - rr * 0.85, rr, rr * 0.85, 0, 0, 6.283);
      shade.ellipse(x + rr * 0.25, y - rr * 0.7, rr * 0.7, rr * 0.62, 0, -0.3, 2.2); shade.closePath();
      const dots = dotsP(new Path2D(), [0, 1, 2].map(() => [x + J(r, rr * 0.5), y - rr * (0.6 + r() * 0.6)]), rr * 0.08);
      L.push({ p, f: 'shroomStem' }, { p: shade, f: 'shade' }, { p, s: 'ink' }, { p: dots, f: 'ink', a: 0.6 });
    }
    return L;
  }
  // Blessed swamps: lily pads and a lotus flower.
  function lotus(r) {
    const water = new Path2D(), pads = new Path2D(), f = new Path2D(), n = 2 + ((r() * 2) | 0);
    water.moveTo(-0.5, 0.06); water.lineTo(-0.15, 0.06); water.moveTo(0.12, 0.06); water.lineTo(0.5, 0.06); water.moveTo(-0.3, 0.15); water.lineTo(0.25, 0.15);
    for (let i = 0; i < n; i++) {
      const x = -0.3 + 0.6 * i / (n - 1) + J(r, 0.05), y = -0.02 + J(r, 0.03), rx = 0.14 + r() * 0.05, g = r() * 6.283;
      pads.moveTo(x, y); pads.ellipse(x, y, rx, rx * 0.38, 0, g, g + 5.9); pads.closePath();
    }
    const fx = J(r, 0.15), fy = -0.04;
    f.moveTo(fx, fy); f.quadraticCurveTo(fx - 0.075, fy - 0.12, fx, fy - 0.21); f.quadraticCurveTo(fx + 0.075, fy - 0.12, fx, fy); f.closePath();
    for (const s of [-1, 1]) { f.moveTo(fx, fy); f.quadraticCurveTo(fx + s * 0.13, fy - 0.03, fx + s * 0.17, fy - 0.13); f.quadraticCurveTo(fx + s * 0.06, fy - 0.11, fx, fy); f.closePath(); }
    return [{ p: water, s: 'ink', w: 0.6, a: 0.7 }, { p: pads, f: 'padFill', s: 'ink', w: 0.7 }, { p: f, f: 'blossom', s: 'ink', w: 0.6 }];
  }
  // Cursed pine woods: bare conifers with drooping dead branches.
  function deadPine(r) {
    const trunk = new Path2D(), br = new Path2D(), top = -0.95 - r() * 0.05, kink = J(r, 0.05);
    trunk.moveTo(0, 0); trunk.lineTo(kink * 0.5, top * 0.5); trunk.lineTo(kink, top);
    for (let i = 0; i < 6; i++) {
      const y = -0.22 - i * 0.12, tx = kink * (y / top), len = 0.3 * (1 - i / 6 * 0.75);
      for (const s of [-1, 1]) {
        if (r() < 0.3) continue;
        const l = len * (0.7 + r() * 0.5);
        br.moveTo(tx, y); br.quadraticCurveTo(tx + s * l * 0.5, y - 0.03, tx + s * l, y + 0.07 + r() * 0.04);
      }
    }
    return [{ p: trunk, s: 'ink', w: 1.8 }, { p: br, s: 'ink', w: 0.8 }];
  }
  // Cursed hills: barrows, burial mounds with a stone-framed door.
  function barrow(r) {
    const hw = 0.62 + r() * 0.1, h = 0.4 + r() * 0.08, dw = 0.09, dh = 0.2, dx = J(r, 0.08);
    const mound = new Path2D(), shade = new Path2D(), door = new Path2D(), stones = new Path2D(), menhir = new Path2D();
    mound.moveTo(-hw, 0); mound.bezierCurveTo(-hw * 0.55, -h * 1.33, hw * 0.55, -h * 1.33, hw, 0); mound.quadraticCurveTo(0, 0.05, -hw, 0); mound.closePath();
    shade.moveTo(hw * 0.1, -h * 0.98); shade.quadraticCurveTo(hw * 0.75, -h * 0.8, hw, 0); shade.lineTo(hw * 0.35, 0.02);
    shade.quadraticCurveTo(hw * 0.5, -h * 0.5, hw * 0.1, -h * 0.98); shade.closePath();
    door.moveTo(dx - dw, 0.01); door.lineTo(dx - dw, -dh + dw); door.arc(dx, -dh + dw, dw, Math.PI, 0); door.lineTo(dx + dw, 0.01); door.closePath();
    stones.rect(dx - dw - 0.06, -dh - 0.02, 0.05, dh + 0.03); stones.rect(dx + dw + 0.01, -dh - 0.02, 0.05, dh + 0.03); stones.rect(dx - dw - 0.08, -dh - 0.07, 2 * dw + 0.16, 0.05);
    if (r() < 0.5) {
      const mx = J(r, hw * 0.3), my = -h * 0.95;
      menhir.moveTo(mx - 0.035, my + 0.02); menhir.lineTo(mx - 0.03, my - 0.16); menhir.quadraticCurveTo(mx, my - 0.2, mx + 0.03, my - 0.16); menhir.lineTo(mx + 0.035, my + 0.02); menhir.closePath();
    }
    return [{ p: mound, f: 'barrowFill' }, { p: shade, f: 'shade' }, { p: mound, s: 'ink' }, { p: menhir, f: 'graveFill', s: 'ink', w: 0.7 },
      { p: stones, f: 'graveFill', s: 'ink', w: 0.6 }, { p: door, f: 'ink' }];
  }
  // Cursed deserts: bleached skulls and bones.
  function bones(r) {
    const sx = J(r, 0.1), sy = -0.18, sr = 0.13, skull = new Path2D(), b = new Path2D(), knobs = new Path2D();
    skull.moveTo(sx - sr, sy + 0.02); skull.bezierCurveTo(sx - sr * 1.1, sy - sr * 1.5, sx + sr * 1.1, sy - sr * 1.5, sx + sr, sy + 0.02);
    skull.lineTo(sx + sr * 0.6, sy + 0.02); skull.lineTo(sx + sr * 0.55, sy + sr * 0.7); skull.lineTo(sx - sr * 0.55, sy + sr * 0.7); skull.lineTo(sx - sr * 0.6, sy + 0.02); skull.closePath();
    const eyes = dotsP(new Path2D(), [[sx - sr * 0.4, sy - sr * 0.2], [sx + sr * 0.4, sy - sr * 0.2]], sr * 0.22);
    const bx = sx + (r() < 0.5 ? -0.3 : 0.3), by = 0.02, a = J(r, 0.5);
    for (const aa of [a + 0.6, a - 0.6]) {
      const dx = Math.cos(aa) * 0.16, dy = Math.sin(aa) * 0.06;
      b.moveTo(bx - dx, by - dy); b.lineTo(bx + dx, by + dy);
      ringsP(knobs, [[bx - dx, by - dy, 0.025], [bx + dx, by + dy, 0.025]]);
    }
    return [{ p: b, s: 'ink', w: 2.6 }, { p: b, s: 'graveFill', w: 1.3 }, { p: knobs, f: 'graveFill', s: 'ink', w: 0.6 }, { p: skull, f: 'graveFill', s: 'ink', w: 0.8 }, { p: eyes, f: 'ink' }];
  }
  // Cursed swamps: a dark pool with rising bubbles and a dead snag.
  function bog(r) {
    const pool = blobPath(r, 0, -0.03, 0.42 + r() * 0.1, 0.13 + r() * 0.04, 9), snag = new Path2D(), sx = J(r, 0.2);
    const bub = ringsP(new Path2D(), [[J(r, 0.25), -0.05, 0.035], [J(r, 0.25), -0.03, 0.025], [J(r, 0.3), -0.1, 0.02]]);
    snag.moveTo(sx, -0.03); snag.lineTo(sx + 0.02, -0.44); snag.moveTo(sx + 0.01, -0.25); snag.lineTo(sx - 0.1, -0.36); snag.moveTo(sx + 0.015, -0.34); snag.lineTo(sx + 0.1, -0.45);
    return [{ p: pool, f: 'bogFill', s: 'ink', w: 0.7 }, { p: bub, s: 'curseGlow', w: 0.8 }, { p: snag, s: 'ink', w: 1.3 }];
  }
  // Ashland forests: burnt trunks with broken tops, the odd ember still glowing.
  function charred(r) {
    const h = 0.55 + r() * 0.3, bw = 0.06 + r() * 0.02, lean = J(r, 0.05), trunk = new Path2D(), stubs = new Path2D();
    trunk.moveTo(-bw, 0); trunk.lineTo(lean - bw * 0.5, -h); trunk.lineTo(lean - bw * 0.1, -h - 0.06);
    trunk.lineTo(lean + bw * 0.2, -h + 0.01); trunk.lineTo(lean + bw * 0.5, -h - 0.03); trunk.lineTo(bw, 0); trunk.closePath();
    for (let i = 0, n = 2 + ((r() * 2) | 0); i < n; i++) {
      const t = 0.35 + r() * 0.45, y = -h * t, x = lean * t, s = r() < 0.5 ? -1 : 1, l = 0.1 + r() * 0.1;
      stubs.moveTo(x, y); stubs.lineTo(x + s * l, y - l * 0.8);
    }
    const ember = dotsP(new Path2D(), r() < 0.35 ? [[bw * 1.8, -0.02]] : [], 0.03);
    return [{ p: stubs, s: 'ink', w: 1.4 }, { p: trunk, f: 'ash', s: 'ink', w: 0.8 }, { p: ember, f: 'lava' }];
  }
  // Ashland swamps: pools of molten rock under a dark crust, bubbling.
  function lavapool(r) {
    const pool = blobPath(r, 0, -0.03, 0.4 + r() * 0.1, 0.12 + r() * 0.04, 8), crust = new Path2D();
    for (let i = 0; i < 2; i++) crust.addPath(blobPath(r, J(r, 0.22), -0.03 + J(r, 0.04), 0.07 + r() * 0.04, 0.025 + r() * 0.015, 5));
    const bub = ringsP(new Path2D(), [[J(r, 0.25), -0.05, 0.03], [J(r, 0.25), -0.02, 0.022]]);
    return [{ p: pool, f: 'lava', s: 'ink', w: 0.8 }, { p: crust, f: 'ash', a: 0.85 }, { p: bub, s: 'ink', w: 0.5 }];
  }

  function build(seed = 7) {
    // Rebuilding previews or changing the seed must not append stale variants.
    for (const variants of Object.values(V)) variants.length = 0;
    const r = Noise.mulberry32(seed);
    for (let i = 0; i < 16; i++) V.mountain.push(mountain(r));
    for (let i = 0; i < 8; i++) V.hill.push(hill(r));
    for (let i = 0; i < 10; i++) V.tree.push(tree(r));
    for (let i = 0; i < 8; i++) V.pine.push(pine(r));
    for (let i = 0; i < 5; i++) V.dune.push(dune(r));
    for (let i = 0; i < 5; i++) V.swamp.push(swamp(r));
    for (let i = 0; i < 5; i++) V.grass.push(grass(r));
    const make = { jungle: [10, jungleTree], palm: [6, palmTree], tuft: [5, tuft], shrub: [5, shrub], stone: [5, stone], spruce: [6, spruce],
      serac: [8, serac], crevasse: [5, crevasse], shroom: [10, shroom], bloom: [8, bloom], flowers: [6, flowers], sparkle: [4, sparkle],
      deadtree: [10, deadTree], thorns: [5, thorns], grave: [6, grave], fissure: [5, fissure],
      volcano: [6, rr => volcano(rr, true)], cinder: [6, rr => volcano(rr, false)], lava: [5, lavaField], snowpatch: [5, snowPatch],
      fern: [6, fern], mangrove: [6, mangrove], inkcap: [6, inkcap], minishroom: [6, minishroom], puffball: [5, puffball], lotus: [5, lotus],
      deadpine: [8, deadPine], barrow: [6, barrow], bones: [5, bones], bog: [5, bog], charred: [8, charred], lavapool: [5, lavapool] };
    for (const k in make) for (let i = 0; i < make[k][0]; i++) V[k].push(make[k][1](r));
    // Fine details (thin lines, shading, see-through layers) are skipped when a glyph is only a few pixels tall.
    for (const k in make) for (const v of V[k]) for (const L of v) L.d = (L.s && !L.f && (L.w || 1) < 0.75) || /shade/i.test(L.f || '');
    AtlasArt.build(seed, V);
  }
  const LOD_PX = 14; // glyphs smaller than this (on screen) are drawn without their fine details

  const INK_W = {
    mountain: 1.15, hill: 0.95, tree: 0.8, pine: 0.8, dune: 0.8, swamp: 0.7, grass: 0.6,
    jungle: 0.8, palm: 0.8, tuft: 0.6, shrub: 0.7, stone: 0.7, spruce: 0.75, snowpatch: 0.6, serac: 0.9, crevasse: 0.75, shroom: 0.8,
    bloom: 0.8, flowers: 0.6, sparkle: 0.6, deadtree: 0.85, thorns: 0.7, grave: 0.7, fissure: 0.7, volcano: 1.1, cinder: 0.95, lava: 0.7,
    fern: 0.7, mangrove: 0.8, inkcap: 0.75, minishroom: 0.6, puffball: 0.7, lotus: 0.6, deadpine: 0.75, barrow: 0.9, bones: 0.6, bog: 0.7, charred: 0.8, lavapool: 0.7,
  };
  const FALLBACK = { snow: '#ffffff' };
  const colour = (pal, k) => (k === 'ink' ? pal.ink : pal[k] || FALLBACK[k] || pal.land);
  // How peaks, hills and conifers look inside a biome: fill/shade colour keys; snow: snow-covered peaks;
  // glint: a golden star by the summit.
  const MAT = {
    jungle: { mount: 'jungleMount', hill: 'jungleHill' },
    tundra: { snow: true, hill: 'snow', hillShade: 'iceShade', tree: 'snow', treeShade: 'iceShade' },
    glacier: { mount: 'ice', shade: 'iceShade', snow: true, hill: 'ice', hillShade: 'iceShade', tree: 'snow', treeShade: 'iceShade' },
    mushroom: { mount: 'shroomMount', hill: 'shroomHill' },
    blessed: { mount: 'marble', snow: true, glint: true, hill: 'goldHill', pine: 'silverPine' },
    cursed: { mount: 'cursedMount', shade: 'cursedShade', noSnow: true, hill: 'cursedMount', hillShade: 'cursedShade' },
    ash: { hill: 'ashHill', hillShade: 'ashShade', pine: 'ashPine' },
  };
  const NOMAT = {};

  function drawAll(ctx, list, vk, vx, vy, pal, rect) {
    ctx.strokeStyle = pal.ink;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (const s of list) {
      // glyphs rise above their base point (volcano plumes up to about twice their size)
      if (s.x + s.s < rect.x0 || s.x - s.s > rect.x1 || s.y - s.s * 2 > rect.y1 || s.y + 4 < rect.y0) continue;
      const arr = V[s.kind], v = pal.art === 'atlas' ? AtlasArt.get(s.kind, s.v) : arr[s.v % arr.length], sc = s.s * vk;
      ctx.setTransform(sc * s.fl, 0, 0, sc, vx + vk * s.x, vy + vk * s.y);
      if (PACK && PACK.terrain(ctx, s.kind, s.m, s.v)) continue; // (a resource pack's picture in place of the drawing)
      const lw = INK_W[s.kind] * (pal.art === 'atlas' ? 0.76 : 0.82) / s.s;
      switch (s.kind) {
        case 'mountain': {
          const M = MAT[s.m] || NOMAT;
          ctx.fillStyle = colour(pal, M.mount || 'mountFill'); ctx.fill(v.fill);
          ctx.fillStyle = colour(pal, M.shade || 'shade'); ctx.fill(v.shade);
          if (M.snow) { // snow-covered: deep snow, shaded on the far side
            ctx.fillStyle = colour(pal, 'snow'); ctx.fill(v.snowBig);
            ctx.globalAlpha = 0.55; ctx.fillStyle = colour(pal, M.shade || 'shade'); ctx.fill(v.shade); ctx.globalAlpha = 1;
          } else if (pal.snow && s.s > 30 && !M.noSnow) { ctx.fillStyle = pal.snow; ctx.fill(v.snow); }
          ctx.lineWidth = lw; ctx.stroke(v.ink);
          ctx.lineWidth = lw * 0.72; ctx.stroke(v.spine);
          if (sc >= LOD_PX) { ctx.globalAlpha = 0.72; ctx.lineWidth = lw * 0.42; ctx.stroke(v.hatch); ctx.globalAlpha = 1; }
          if (M.glint) { ctx.fillStyle = colour(pal, 'gold'); ctx.fill(v.glint); ctx.lineWidth = lw * 0.5; ctx.stroke(v.glint); }
          break;
        }
        case 'hill': {
          const M = MAT[s.m] || NOMAT;
          ctx.fillStyle = colour(pal, M.hill || 'hillFill'); ctx.fill(v.fill);
          ctx.fillStyle = colour(pal, M.hillShade || 'shade'); ctx.fill(v.shade);
          ctx.lineWidth = lw; ctx.stroke(v.ink);
          if (sc >= LOD_PX) { ctx.lineWidth = lw * 0.6; ctx.stroke(v.hatch); }
          break;
        }
        case 'tree':
        case 'pine': {
          const M = MAT[s.m] || NOMAT;
          ctx.fillStyle = colour(pal, s.kind === 'tree' ? M.tree || 'treeFill' : M.pine || 'pineFill'); ctx.fill(v.fill);
          ctx.fillStyle = colour(pal, M.treeShade || 'treeShade'); ctx.fill(v.shade);
          ctx.lineWidth = lw; ctx.stroke(v.ink || v.fill); ctx.stroke(v.trunk);
          if (sc >= LOD_PX) { ctx.globalAlpha=0.7; ctx.lineWidth=lw*0.5; ctx.stroke(v.detail); ctx.globalAlpha=1; }
          break;
        }
        case 'dune':
          ctx.fillStyle = pal.shade; ctx.globalAlpha=0.5; ctx.fill(v.shade); ctx.globalAlpha=1;
          ctx.lineWidth = lw; ctx.stroke(v.ink);
          if(sc >= LOD_PX) { ctx.lineWidth=lw*0.4; ctx.globalAlpha=0.5; ctx.stroke(v.detail); ctx.fillStyle = pal.ink; ctx.fill(v.dots); ctx.globalAlpha=1; }
          break;
        case 'swamp':
          ctx.lineWidth = lw; ctx.stroke(v.ink);
          ctx.fillStyle=pal.ink; ctx.fill(v.heads);
          ctx.globalAlpha=0.7; ctx.lineWidth = lw * 0.65; ctx.stroke(v.water); ctx.globalAlpha=1;
          break;
        case 'grass':
          ctx.globalAlpha = 0.55; ctx.lineWidth = lw; ctx.stroke(v.ink); ctx.globalAlpha = 1;
          break;
        default: // layered biome glyph
          for (const L of v) {
            if (L.d && sc < LOD_PX) continue;
            if (L.a != null) ctx.globalAlpha = L.a;
            if (L.f) { ctx.fillStyle = colour(pal, L.f); ctx.fill(L.p); }
            if (L.s) { ctx.strokeStyle = colour(pal, L.s); ctx.lineWidth = lw * (L.w || 1); ctx.stroke(L.p); }
            if (L.a != null) ctx.globalAlpha = 1;
          }
          ctx.strokeStyle = pal.ink;
      }
    }
  }

  // ---------- text ----------
  const mctx = document.createElement('canvas').getContext('2d');

  function textWidth(c, text, sp) {
    if (!sp) return c.measureText(text).width;
    let w = 0;
    for (const ch of text) w += c.measureText(ch).width + sp;
    return w - sp;
  }
  function spacedText(ctx, text, cx, y, sp, mode) {
    if (!sp) {
      ctx.textAlign = 'center';
      if (mode === 'fill') ctx.fillText(text, cx, y); else ctx.strokeText(text, cx, y);
      return;
    }
    let x = cx - textWidth(ctx, text, sp) / 2;
    ctx.textAlign = 'left';
    for (const ch of text) {
      if (mode === 'fill') ctx.fillText(ch, x, y); else ctx.strokeText(ch, x, y);
      x += ctx.measureText(ch).width + sp;
    }
  }

  // A soft, fading light glow behind a name, so an important name reads over busy ground. The letters are drawn once
  // into a scratch canvas and blurred together there, so the glow stays even where the letters' glows meet.
  // box: the world-space bounds of what paint(g) draws (g is set up with the map's transform).
  let glowCv = null;
  function softGlow(ctx, box, fs, pal, paint) {
    const T = ctx.getTransform(), k = Math.hypot(T.a, T.b);
    if (!(k > 0)) return;
    const blur = Math.max(0.8, fs * 0.3 * k), m = blur * 2.6 + fs * 0.3 * k + 2;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [x, y] of [[box.x0, box.y0], [box.x1, box.y0], [box.x0, box.y1], [box.x1, box.y1]]) {
      const X = T.a * x + T.c * y + T.e, Y = T.b * x + T.d * y + T.f;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    x0 = Math.max(0, Math.floor(x0 - m)); y0 = Math.max(0, Math.floor(y0 - m));
    x1 = Math.min(ctx.canvas.width, Math.ceil(x1 + m)); y1 = Math.min(ctx.canvas.height, Math.ceil(y1 + m));
    const w = x1 - x0, h = y1 - y0;
    if (w <= 0 || h <= 0 || w * h > 3e7) return;
    // Where the canvas has a blur filter, the glow is blurred as it is drawn onto the map. Where it has none (Safari),
    // the glow is painted at a fraction of its size and drawn back enlarged, which softens it just as much.
    const filter = typeof ctx.filter === 'string', s = filter ? 1 : Math.max(1, blur * GLOW_SHRINK), pad = filter ? 0 : 2;
    const cw = Math.ceil(w / s) + 2 * pad, ch = Math.ceil(h / s) + 2 * pad;
    if (!glowCv) glowCv = document.createElement('canvas');
    if (glowCv.width < cw || glowCv.height < ch) { glowCv.width = Math.max(glowCv.width, cw); glowCv.height = Math.max(glowCv.height, ch); }
    const g = glowCv.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, cw + 1, ch + 1);
    g.setTransform(T.a / s, T.b / s, T.c / s, T.d / s, (T.e - x0) / s + pad, (T.f - y0) / s + pad);
    g.fillStyle = g.strokeStyle = pal.glow || pal.halo; g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = fs * 0.5;
    paint(g);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 0.95;
    if (filter) ctx.filter = `blur(${blur.toFixed(1)}px)`;
    else { ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; }
    ctx.drawImage(glowCv, 0, 0, cw, ch, x0 - pad * s, y0 - pad * s, cw * s, ch * s);
    ctx.restore();
  }
  const GLOW_SHRINK = 1.6; // without a blur filter, the glow is painted this many blur radii smaller than it is drawn

  // halo: how strongly a thin light outline sets the letters off (generic names are quieter).
  const LSTYLE = {
    region: { upper: true, italic: false, weight: '600', spacing: 0.32, color: 'label', halo: 1, alpha: 0.88 },
    sea: { upper: false, italic: true, weight: '400', spacing: 0.12, color: 'seaLabel', halo: 0, alpha: 0.9 },
    feature: { upper: false, italic: true, weight: '400', spacing: 0.04, color: 'label', halo: 1, alpha: 0.86 },
    province: { upper: true, italic: true, weight: '400', spacing: 0.2, color: 'label', halo: 1, alpha: 0.8 },
  };
  // Important names get a soft glow: realms and the big sea names (L.glow overrides: true or false).
  const glows = L => (L.glow != null ? !!L.glow : L.style === 'region' || (L.style === 'sea' && L.size >= 20));

  function labelLayout(L) {
    const st = LSTYLE[L.style] || LSTYLE.region, fs = L.size;
    const font = `${st.italic ? 'italic ' : ''}${st.weight} ${fs}px ${FONT}`;
    const text = st.upper ? L.text.toUpperCase() : L.text, sp = fs * st.spacing;
    mctx.font = font;
    const chars = [...text], ws = chars.map(ch => mctx.measureText(ch).width);
    const total = ws.reduce((a, b) => a + b, 0) + sp * Math.max(0, chars.length - 1);
    const th = (L.curve || 0) / 100 * 1.5, glyphs = [];
    let a = -total / 2;
    for (let i = 0; i < chars.length; i++) {
      const mid = a + ws[i] / 2;
      let gx = mid, gy = 0, rot = 0;
      if (Math.abs(th) > 0.01 && total > 0) {
        const R = total / Math.abs(th), s = Math.sign(th), phi = mid / R;
        gx = R * Math.sin(phi); gy = s * R * (1 - Math.cos(phi)); rot = s * phi;
      }
      glyphs.push({ ch: chars[i], x: gx, y: gy, rot, w: ws[i] });
      a += ws[i] + sp;
    }
    const sag = Math.abs(th) > 0.01 && total > 0 ? (total / Math.abs(th)) * (1 - Math.cos(th / 2)) : 0;
    return { st, font, fs, glyphs, total, sag };
  }

  function drawLabel(ctx, L, pal) {
    const Ly = labelLayout(L), glow = glows(L);
    const setup = g => {
      g.translate(L.x, L.y); g.rotate((L.angle || 0) * Math.PI / 180);
      g.font = Ly.font; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    };
    const letters = (g, mode) => {
      for (const q of Ly.glyphs) {
        g.save(); g.translate(q.x, q.y); g.rotate(q.rot);
        if (mode === 'fill') g.fillText(q.ch, 0, Ly.fs * 0.35); else g.strokeText(q.ch, 0, Ly.fs * 0.35);
        g.restore();
      }
    };
    if (glow) softGlow(ctx, worldBox(L), Ly.fs, pal, g => { setup(g); letters(g, 'stroke'); letters(g, 'fill'); });
    ctx.save();
    setup(ctx);
    const halo = Ly.st.halo || (glow ? 0.6 : 0);
    if (halo) { ctx.strokeStyle = pal.halo; ctx.lineWidth = Ly.fs * 0.24; ctx.lineJoin = 'round'; ctx.globalAlpha = 0.75 * halo; letters(ctx, 'stroke'); }
    ctx.fillStyle = pal[Ly.st.color]; ctx.globalAlpha = Ly.st.alpha;
    letters(ctx, 'fill');
    ctx.restore();
  }
  // The axis-aligned world-space box around a (turned) label.
  function worldBox(L) {
    const b = labelBounds(L), a = (L.angle || 0) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), r = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
    for (const [x, y] of [[b.x0, b.y0], [b.x1, b.y0], [b.x0, b.y1], [b.x1, b.y1]]) {
      const X = L.x + x * ca - y * sa, Y = L.y + x * sa + y * ca;
      r.x0 = Math.min(r.x0, X); r.x1 = Math.max(r.x1, X); r.y0 = Math.min(r.y0, Y); r.y1 = Math.max(r.y1, Y);
    }
    return r;
  }

  // Local-frame bounds of a label (before rotation).
  function labelBounds(L) {
    const Ly = labelLayout(L), s = Math.sign(L.curve || 0);
    return { x0: -Ly.total / 2 - 4, x1: Ly.total / 2 + 4, y0: -Ly.fs * 0.75 - (s < 0 ? Ly.sag : 0), y1: Ly.fs * 0.45 + (s > 0 ? Ly.sag : 0) };
  }
  function hitLabel(L, x, y) {
    const b = labelBounds(L), a = -(L.angle || 0) * Math.PI / 180;
    const dx = x - L.x, dy = y - L.y;
    const lx = dx * Math.cos(a) - dy * Math.sin(a), ly = dx * Math.sin(a) + dy * Math.cos(a);
    return lx >= b.x0 && lx <= b.x1 && ly >= b.y0 && ly <= b.y1;
  }

  // ---------- decorations ----------
  function drawCompass(ctx, cx, cy, R, pal) {
    if (PACK && PACK.compass(ctx, cx, cy, R)) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = pal.ink; ctx.lineJoin = 'round';
    ctx.lineWidth = R * 0.02;
    ctx.beginPath(); ctx.arc(0, 0, R * 0.62, 0, 6.283);
    ctx.globalAlpha = 0.85; ctx.fillStyle = pal.building; ctx.fill(); ctx.globalAlpha = 1; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, R * 0.55, 0, 6.283); ctx.lineWidth = R * 0.012; ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < 64; i++) {
      const a = i / 64 * 6.283, r0 = i % 8 === 0 ? R * 0.5 : R * 0.55;
      ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * R * 0.62, Math.sin(a) * R * 0.62);
    }
    ctx.stroke();
    ctx.lineWidth = R * 0.018;
    for (const pass of [1, 0]) {
      for (let i = pass; i < 8; i += 2) {
        const a = i * Math.PI / 4 - Math.PI / 2, len = i % 2 ? R * 0.58 : R, w = i % 2 ? R * 0.08 : R * 0.12;
        const tx = Math.cos(a) * len, ty = Math.sin(a) * len;
        const lx = Math.cos(a - Math.PI / 2) * w, ly = Math.sin(a - Math.PI / 2) * w;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(tx, ty); ctx.lineTo(lx, ly); ctx.closePath();
        ctx.fillStyle = pal.ink; ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(tx, ty); ctx.lineTo(-lx, -ly); ctx.closePath();
        ctx.fillStyle = pal.building; ctx.fill(); ctx.stroke();
      }
    }
    ctx.beginPath(); ctx.arc(0, 0, R * 0.05, 0, 6.283); ctx.fillStyle = pal.building; ctx.fill(); ctx.stroke();
    ctx.font = `600 ${R * 0.3}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = pal.ink; ctx.fillText('N', 0, -R * 1.06);
    ctx.restore();
  }

  function drawTitle(ctx, text, S, pal) {
    const fs = Math.max(26, Math.min(S.W, S.H) * 0.034);
    ctx.font = `italic 600 ${fs}px ${FONT}`;
    const tw = ctx.measureText(text).width, w = tw + fs * 2.2, h = fs * 1.8;
    const x = S.W / 2 - w / 2, y = (S.settings.border ? 30 : 16);
    ctx.strokeStyle = pal.ink; ctx.lineJoin = 'round'; ctx.lineWidth = 1.4;
    // ribbon tails
    for (const side of [-1, 1]) {
      const ex = side < 0 ? x : x + w, ox = side * fs * 0.9;
      ctx.beginPath();
      ctx.moveTo(ex, y + h * 0.3); ctx.lineTo(ex + ox, y + h * 0.3); ctx.lineTo(ex + ox - side * fs * 0.35, y + h * 0.3 + h * 0.4);
      ctx.lineTo(ex + ox, y + h * 1.1); ctx.lineTo(ex, y + h * 1.1); ctx.closePath();
      ctx.fillStyle = pal.frame; ctx.fill(); ctx.stroke();
    }
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.fillStyle = pal.building; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.rect(x + 5, y + 5, w - 10, h - 10); ctx.lineWidth = 0.6; ctx.stroke();
    ctx.fillStyle = pal.label; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, S.W / 2, y + h / 2 + fs * 0.05);
    ctx.textBaseline = 'alphabetic';
  }

  // The scale bar: a small plate in a corner of the map, with a ruler of alternating blocks and the distances along
  // it. S.settings.kmPerUnit is how many kilometres one map unit covers. Returns where the plate lies and what the
  // ruler shows (names keep clear of the plate, as they do of the title and the compass).
  function scaleBar(S) {
    const st = S.settings, W = S.W, H = S.H, kpu = st.kmPerUnit > 0 ? st.kmPerUnit : 1;
    const fs = Math.max(12, Math.min(W, H) * 0.0105), maxLen = W * 0.15;
    // A round distance per block (1, 2, 2.5 or 5 × 10ⁿ), four or five blocks long.
    const raw = maxLen * kpu / 4, p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p;
    const step = (m >= 5 ? 5 : m >= 2.5 ? 2.5 : m >= 2 ? 2 : 1) * p, seg = step / kpu;
    let n = Math.min(5, Math.floor(maxLen / seg + 1e-6)), every = 1;
    // Short distances are given in metres.
    const metres = step < 1, unit = metres ? ' m' : ' km';
    const text = i => (i * step * (metres ? 1000 : 1)).toLocaleString('en-US', { maximumFractionDigits: 2 });
    mctx.font = `${fs}px ${FONT}`;
    const wOf = t => mctx.measureText(t).width;
    // Numbers too wide for their blocks: four blocks, every other one numbered.
    if (wOf(text(n)) + fs * 0.6 > seg) { n = 4; every = 2; }
    const len = n * seg, barH = fs * 0.5, pad = fs * 0.8, gap = fs * 0.4;
    const lastW = wOf(text(n)), padL = pad + wOf('0') / 2, padR = pad + lastW / 2 + wOf(unit);
    const w = padL + len + padR, h = pad + fs * 0.75 + gap + barH + pad;
    const pos = st.scalePos || 'bl', M = st.border ? 44 : 28;
    let x = pos[1] === 'l' ? M : W - M - w;
    const y = pos[0] === 't' ? M : H - M - h;
    // Sharing a corner with the compass rose, it goes beside it.
    if (st.compass && (st.compassPos || 'br') === pos) { const d = Math.min(W, H) * 0.14 + fs; x += pos[1] === 'l' ? d : -d; }
    return { x, y, w, h, bx: x + padL, by: y + h - pad - barH, len, seg, n, every, barH, fs, gap, lastW, text, unit };
  }

  function drawScaleBar(ctx, S, pal) {
    const B = scaleBar(S), half = B.barH / 2;
    ctx.save();
    ctx.lineJoin = 'miter'; ctx.strokeStyle = pal.ink;
    // plate, framed like the title's
    ctx.beginPath(); ctx.rect(B.x, B.y, B.w, B.h);
    ctx.fillStyle = pal.building; ctx.globalAlpha = 0.92; ctx.fill(); ctx.globalAlpha = 1;
    ctx.lineWidth = 1.2; ctx.stroke();
    ctx.lineWidth = 0.5; ctx.strokeRect(B.x + 3, B.y + 3, B.w - 6, B.h - 6);
    // ruler: two rows of blocks, alternately inked
    ctx.fillStyle = pal.ink;
    for (let i = 0; i < B.n; i++) ctx.fillRect(B.bx + i * B.seg, B.by + (i % 2 ? half : 0), B.seg, half);
    ctx.lineWidth = 0.8; ctx.strokeRect(B.bx, B.by, B.len, B.barH);
    ctx.beginPath();
    for (let i = 0; i <= B.n; i += B.every) { ctx.moveTo(B.bx + i * B.seg, B.by); ctx.lineTo(B.bx + i * B.seg, B.by - B.gap * 0.5); }
    ctx.stroke();
    // distances
    ctx.font = `${B.fs}px ${FONT}`; ctx.fillStyle = pal.label; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'center';
    const ty = B.by - B.gap;
    for (let i = 0; i <= B.n; i += B.every) ctx.fillText(B.text(i), B.bx + i * B.seg, ty);
    ctx.textAlign = 'left'; ctx.fillText(B.unit, B.bx + B.len + B.lastW / 2, ty);
    ctx.restore();
  }

  function drawBorder(ctx, S, pal) {
    const W = S.W, H = S.H, m = 16;
    ctx.fillStyle = pal.frame;
    ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.rect(m, m, W - 2 * m, H - 2 * m); ctx.fill('evenodd');
    ctx.fillStyle = pal.ink; ctx.globalAlpha = 0.75;
    const seg = 40, a = 6, b = 10;
    for (let x = m, i = 0; x < W - m; x += seg, i++) if (i % 2 === 0) {
      const x1 = Math.min(W - m, x + seg);
      ctx.fillRect(x, a, x1 - x, b - a); ctx.fillRect(x, H - b, x1 - x, b - a);
    }
    for (let y = m, i = 0; y < H - m; y += seg, i++) if (i % 2 === 0) {
      const y1 = Math.min(H - m, y + seg);
      ctx.fillRect(a, y, b - a, y1 - y); ctx.fillRect(W - b, y, b - a, y1 - y);
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = pal.ink; ctx.lineJoin = 'miter';
    ctx.lineWidth = 1; ctx.strokeRect(a, a, W - 2 * a, H - 2 * a); ctx.strokeRect(b, b, W - 2 * b, H - 2 * b);
    ctx.lineWidth = 2.2; ctx.strokeRect(m, m, W - 2 * m, H - 2 * m);
    ctx.lineWidth = 0.7; ctx.strokeRect(m + 4, m + 4, W - 2 * m - 8, H - 2 * m - 8);
    ctx.lineWidth = 1.5; ctx.strokeRect(1, 1, W - 2, H - 2);
    ctx.fillStyle = pal.frame;
    for (const [cx, cy] of [[0, 0], [W - m, 0], [0, H - m], [W - m, H - m]]) {
      ctx.fillRect(cx + 1, cy + 1, m - 2, m - 2); ctx.lineWidth = 1; ctx.strokeRect(cx + 3, cy + 3, m - 6, m - 6);
    }
    ctx.lineJoin = 'round';
  }

  return {
    FONT, build, drawAll, drawLabel, hitLabel, labelBounds, labelLayout, glows, softGlow, textWidth, spacedText,
    drawCompass, drawTitle, drawBorder, scaleBar, drawScaleBar,
  };
})();
