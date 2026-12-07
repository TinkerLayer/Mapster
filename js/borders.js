'use strict';
// Political ink follows the actual border polylines, not the coarse territory grid.
// The grid is used only to identify which nation owns each side of each segment.
const NationBorders = (() => {
  const PALETTE = ['#a64838', '#326f99', '#658143', '#875296', '#b38329', '#258782',
    '#b65277', '#5963a1', '#997044', '#44765b', '#a15a29', '#795b75'];
  const validColor = c => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c);

  function assignColors(regions) {
    const nations = regions.filter(r => r.level === 'nation').sort((a, b) => a.id - b.id);
    const used = new Set(), pending = [];
    // Reserve existing colours first: a new nation never steals a surviving nation's colour.
    for (const n of nations) {
      if (validColor(n.borderColor) && !used.has(n.borderColor.toLowerCase())) used.add(n.borderColor.toLowerCase());
      else pending.push(n);
    }
    let extra = 0;
    for (const n of pending) {
      let color = PALETTE.find(c => !used.has(c));
      while (!color || used.has(color)) {
        // Continue with new hues instead of cycling through the finite palette.
        const h = (extra++ * 137.508 + 23) % 360, s = 0.48, l = 0.39 + (extra % 3) * 0.055;
        const channel = offset => {
          const k = (offset + h / 30) % 12, a = s * Math.min(l, 1 - l);
          return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0');
        };
        color = '#' + channel(0) + channel(8) + channel(4);
      }
      n.borderColor = color; used.add(color);
    }
  }

  function build(borders, nationAt, records, cell = 4) {
    const groups = new Map(), realm = new Path2D();
    const group = t => {
      const record = records[t];
      if (!record) return null;
      if (!groups.has(record.id)) groups.set(record.id, {
        id: record.id, color: record.borderColor, wash: new Path2D(), edge: new Path2D(), province: new Path2D(),
      });
      return groups.get(record.id);
    };
    const owner = (x, y, nx, ny, sign) => {
      // Sample beyond the barrier cells, whose ownership is filled from one neighbour.
      for (const d of [cell * 2.25, cell * 1.5, cell * 3.25]) {
        const t = nationAt(x + nx * d * sign, y + ny * d * sign);
        if (t >= 0 && records[t]) return t;
      }
      return -1;
    };
    for (const border of borders) {
      if (border.pts.length < 4) continue;
      const p = Geo.resample(border.pts, 3), n = p.length / 2;
      if (n < 2) continue;
      const closed = Math.hypot(p[0] - p[p.length - 2], p[1] - p[p.length - 1]) < 0.01;
      const normals = [];
      for (let i = 0; i < n - 1; i++) {
        const dx = p[i * 2 + 2] - p[i * 2], dy = p[i * 2 + 3] - p[i * 2 + 1], len = Math.hypot(dx, dy) || 1;
        normals.push([-dy / len, dx / len]);
      }
      // Bounded mitres join curves without spikes, including the seam of an enclave.
      const joins = Array.from({ length: n }, (_, i) => {
        const a = normals[i ? i - 1 : closed ? n - 2 : 0], b = normals[i < n - 1 ? i : closed ? 0 : n - 2];
        const mx = a[0] + b[0], my = a[1] + b[1], len = Math.hypot(mx, my);
        if (len < 0.1) return b;
        const nx = mx / len, ny = my / len, k = Math.min(1.6, 1 / Math.max(0.1, nx * b[0] + ny * b[1]));
        return [nx * k, ny * k];
      });
      const sides = [[], []];
      for (let i = 0; i < n - 1; i++) {
        const x = (p[i * 2] + p[i * 2 + 2]) / 2, y = (p[i * 2 + 1] + p[i * 2 + 3]) / 2;
        const [nx, ny] = normals[i];
        if (border.kind === 'province') {
          const t = nationAt(x, y);
          sides[0].push(t >= 0 ? t : owner(x, y, nx, ny, 1));
        } else {
          sides[0].push(owner(x, y, nx, ny, 1)); sides[1].push(owner(x, y, nx, ny, -1));
        }
      }
      if (border.kind !== 'province') realm.addPath(Geo.polyPath(p));
      for (let side = 0; side < (border.kind === 'province' ? 1 : 2); side++) {
        const owners = sides[side], sign = side ? -1 : 1;
        for (let start = 0; start < n - 1;) {
          let end = start + 1;
          while (end < n - 1 && owners[end] === owners[start]) end++;
          const g = group(owners[start]);
          if (g) {
            if (border.kind === 'province') {
              g.province.moveTo(p[start * 2], p[start * 2 + 1]);
              for (let j = start + 1; j <= end; j++) g.province.lineTo(p[j * 2], p[j * 2 + 1]);
            } else {
              // Fill an exact half-ribbon, with a stronger parallel pen line inside it.
              g.wash.moveTo(p[start * 2], p[start * 2 + 1]);
              for (let j = start + 1; j <= end; j++) g.wash.lineTo(p[j * 2], p[j * 2 + 1]);
              for (let j = end; j >= start; j--) g.wash.lineTo(p[j * 2] + joins[j][0] * sign * 6.5, p[j * 2 + 1] + joins[j][1] * sign * 6.5);
              g.wash.closePath();
              for (let j = start; j <= end; j++) {
                const x = p[j * 2] + joins[j][0] * sign * 2.7, y = p[j * 2 + 1] + joins[j][1] * sign * 2.7;
                if (j === start) g.edge.moveTo(x, y); else g.edge.lineTo(x, y);
              }
            }
          }
          start = end;
        }
      }
    }
    return { groups: Array.from(groups.values()), realm };
  }

  function draw(ctx, geometry, pal, clip) {
    ctx.save();
    if (clip) ctx.clip(clip, 'evenodd');
    ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.setLineDash([]);
    for (const g of geometry.groups) {
      ctx.fillStyle = g.color; ctx.globalAlpha = 0.2; ctx.fill(g.wash);
      ctx.strokeStyle = g.color; ctx.lineWidth = 5; ctx.globalAlpha = 0.1; ctx.stroke(g.province);
    }
    for (const g of geometry.groups) {
      ctx.strokeStyle = pal.halo; ctx.globalAlpha = 0.55; ctx.lineWidth = 3.4; ctx.stroke(g.edge);
      ctx.strokeStyle = g.color; ctx.globalAlpha = 0.94; ctx.lineWidth = 2.15; ctx.stroke(g.edge);
      ctx.setLineDash([0.01, 4.2]); ctx.lineWidth = 1.7; ctx.globalAlpha = 0.85; ctx.stroke(g.province); ctx.setLineDash([]);
    }
    ctx.strokeStyle = pal.ink; ctx.globalAlpha = 0.7; ctx.lineWidth = 0.85;
    ctx.setLineDash([6, 3, 0.01, 3]); ctx.stroke(geometry.realm);
    ctx.restore();
  }
  return { assignColors, build, draw };
})();
