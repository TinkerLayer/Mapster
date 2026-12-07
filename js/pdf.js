'use strict';
// Minimal dependency-free PDF writer: pages with one embedded JPEG each, plus optional vector marks and text.
const PDF = (() => {
  const f = n => (+n).toFixed(2);
  const clean = t => String(t).replace(/[()\\]/g, '').replace(/[^\x20-\x7e]/g, '');

  // pages: [{ w, h (points), jpeg: Uint8Array, imgW, imgH, box: {x, y, w, h} (points, origin bottom-left), extra: content ops }]
  function makePages(pages, title) {
    const enc = new TextEncoder(), parts = [], offsets = [];
    let offset = 0;
    const add = x => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); offset += b.length; };
    const obj = (id, body) => { offsets[id] = offset; add(`${id} 0 obj\n${body}\nendobj\n`); };
    const ids = pages.map((_, i) => 4 + i * 3);
    const infoId = 4 + pages.length * 3;

    add('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    obj(2, `<< /Type /Pages /Kids [${ids.map(i => i + ' 0 R').join(' ')}] /Count ${pages.length} >>`);
    obj(3, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    pages.forEach((pg, i) => {
      const id = ids[i];
      obj(id, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${f(pg.w)} ${f(pg.h)}] /Resources << /XObject << /Im0 ${id + 1} 0 R >> /Font << /F1 3 0 R >> >> /Contents ${id + 2} 0 R >>`);
      offsets[id + 1] = offset;
      add(`${id + 1} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${pg.imgW} /Height ${pg.imgH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${pg.jpeg.length} >>\nstream\n`);
      add(pg.jpeg);
      add('\nendstream\nendobj\n');
      const content = `q ${f(pg.box.w)} 0 0 ${f(pg.box.h)} ${f(pg.box.x)} ${f(pg.box.y)} cm /Im0 Do Q\n${pg.extra || ''}`;
      obj(id + 2, `<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
    });
    obj(infoId, `<< /Title (${clean(title || 'Fantasy map')}) /Producer (Mapster) >>`);
    const xref = offset;
    let x = `xref\n0 ${infoId + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i <= infoId; i++) x += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
    add(x);
    add(`trailer\n<< /Size ${infoId + 1} /Root 1 0 R /Info ${infoId} 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
    return new Blob(parts, { type: 'application/pdf' });
  }

  function make(jpeg, imgW, imgH, pageW, pageH, box, title) {
    return makePages([{ w: pageW, h: pageH, jpeg, imgW, imgH, box }], title);
  }

  // Content-stream helpers (points, origin bottom-left).
  const ops = {
    text: (x, y, size, t, gray = 0.35) => `BT ${gray} g /F1 ${size} Tf ${f(x)} ${f(y)} Td (${clean(t)}) Tj ET\n`,
    line: (x1, y1, x2, y2, { gray = 0.4, width = 0.6, dash = null } = {}) =>
      `q ${gray} G ${width} w ${dash ? `[${dash.join(' ')}] 0 d` : '[] 0 d'} ${f(x1)} ${f(y1)} m ${f(x2)} ${f(y2)} l S Q\n`,
  };

  return { make, makePages, ops };
})();
