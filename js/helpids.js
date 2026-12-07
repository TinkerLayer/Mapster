// The ids of Mapster's controls, by one set of rules for the built-in help (js/help.js) and for its inventory
// (tools/help/inventory.cjs): what a control is (its tag, words, title, field and options), where it stands (a
// dialog, the top bar, the tool bar, a tab of the side panel and its section, the Trade window and its view), and the
// id these give it (tools/help/README.md, "Ids"). H001 wrote the rules in the inventory; H002 moved them here, so that
// the app finds a control's help under the very id the inventory lists it by. Nothing of the help itself (its marks,
// its fields, a tooltip it gave) counts as part of a control: the help never changes the id of what it explains.
(function (root, make) {
  const H = make();
  if (typeof module === 'object' && module.exports) module.exports = H; else root.HelpIds = H;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';
  // ---------- in the page: what a control is, and where ----------
  const NATIVE = ['button', 'input', 'select', 'textarea', 'summary'], ROLES = ['button', 'tab', 'checkbox', 'switch', 'slider', 'link', 'menuitem', 'option', 'radio', 'spinbutton', 'combobox', 'textbox'];
  const SEL = 'button, input, select, textarea, a[href], summary, [role], [tabindex], [contenteditable], canvas';
  // (the help's own marks and fields, which explain a control and are none)
  const HELP_UI = '.hi, .hfield, .hseg-help';
  const isHelp = e => !!(e && e.closest && e.closest(HELP_UI));
  const vis = e => (e.checkVisibility ? e.checkVisibility({ checkVisibilityCSS: true }) : !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length));
  // (an element's words: as shown, or, where the help stands in it, without the help's)
  const bare = e => { const c = e.cloneNode(true); for (const x of c.querySelectorAll(HELP_UI)) x.remove(); return c; };
  const txt = e => (!e ? '' : (e.querySelector && e.querySelector(HELP_UI) ? bare(e).textContent || '' : e.innerText != null ? e.innerText : e.textContent || '')).replace(/\s+/g, ' ').trim();
  // (a control's own words, without those of a control or a figure inside it)
  const own = e => { const c = bare(e); for (const x of c.querySelectorAll('input, select, textarea, .val')) x.remove(); return (c.textContent || '').replace(/\s+/g, ' ').trim(); };
  const head = s => { const h = s && s.querySelector(':scope > h3, :scope > h2'); return h ? txt(h) : ''; };
  // (what the help gave a control, a tooltip or a name, is not the control's own)
  const ownTitle = e => (e.hasAttribute('data-help-tip') ? '' : e.getAttribute('title') || '');
  const ownAria = e => (e.hasAttribute('data-help-name') ? '' : e.getAttribute('aria-label') || '');
  // Every control under root, in the order of the page: shown only (the inventory), or shown or not (the help, which
  // gives a control in a closed foldout its mark before the foldout is opened). A row of choices is one control, at
  // its first button.
  function candidates(root, shownOnly) {
    const out = [];
    for (const e of (root || document).querySelectorAll(SEL)) {
      const tag = e.tagName.toLowerCase(), role = e.getAttribute('role') || '', ti = e.getAttribute('tabindex');
      if (tag === 'canvas' && e.id !== 'overlay') continue;
      if (tag === 'input' && e.type === 'hidden') continue;
      if (isHelp(e)) continue;
      const native = NATIVE.includes(tag) || (tag === 'a' && e.hasAttribute('href')) || tag === 'canvas', roled = ROLES.includes(role), editable = e.isContentEditable && e.getAttribute('contenteditable') != null;
      if (!native && !roled && !editable && ti == null) continue;
      if (shownOnly && !vis(e)) continue;
      const seg = e.parentElement && e.parentElement.classList.contains('seg') ? e.parentElement : null;
      if (seg && seg.children[0] !== e) continue;
      out.push(e);
    }
    return out;
  }
  // What a control is and where it stands. ctx: what is selected ({ selType, selLevel }), which the page cannot say.
  function record(e, ctx, opts) {
    const c = ctx || {}, o = opts || {};
    const tag = e.tagName.toLowerCase(), role = e.getAttribute('role') || '', ti = e.getAttribute('tabindex');
    const native = NATIVE.includes(tag) || (tag === 'a' && e.hasAttribute('href')) || tag === 'canvas', roled = ROLES.includes(role), editable = e.isContentEditable && e.getAttribute('contenteditable') != null;
    const lab = e.closest('label'), row = lab && lab.querySelector(':scope > .row > span'), seg = e.parentElement && e.parentElement.classList.contains('seg') ? e.parentElement : null;
    // (a row of choices: its label its own, the field it stands in, or the line above it. Where the help has put the
    // row in a wrapper of its own beside its mark, the wrapper stands in its place)
    let segLabel = '';
    if (seg) {
      const host = seg.parentElement && seg.parentElement.classList.contains('hseg') ? seg.parentElement : seg;
      segLabel = seg.getAttribute('aria-label') || '';
      const f = !segLabel && host.parentElement && host.parentElement.classList.contains('ctl') ? host.parentElement.querySelector(':scope > .row > span') : null;
      if (f) segLabel = txt(f);
      if (!segLabel) { let p = host.previousElementSibling; while (p && !(p.classList.contains('row') && p.classList.contains('sub'))) { if (p.matches('label, .seg, .hseg, section, .btnrow, .tags')) { p = null; break; } p = p.previousElementSibling; } if (p) segLabel = txt(p); }
    }
    const dlg = e.closest('dialog'), sec = e.closest('section.sec'), pane = e.closest('.tpane'), part = e.closest('[data-part]'), fold = e.closest('details');
    const crumbs = [];
    if (o.crumbs !== false) for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) {
      const h = p.querySelector(':scope > h3, :scope > h4, :scope > .sh, :scope > .ph, :scope > summary, :scope > header');
      if (h && h !== e && !h.contains(e)) crumbs.push(txt(h).slice(0, 80));
    }
    const sub = dlg ? [...dlg.querySelectorAll('.body > [id]')].find(x => x.contains(e)) : null;
    const data = {};
    for (const a of e.attributes) if (a.name.startsWith('data-') && !a.name.startsWith('data-help')) data[a.name.slice(5)] = a.value;
    const tabOn = document.querySelector('#panel .tabs button.on'), toolOn = document.querySelector('#tools .tool.active');
    const secs = [...document.querySelectorAll('#panel > section.sec')], panelSec = e.closest('#panel > section.sec');
    const tradeSecs = [...document.querySelectorAll('#panel .trade > section.sec')], tradeSec = tradeSecs.findIndex(s => s.contains(e));
    return {
      tag, type: tag === 'input' ? e.type : '', role, domId: e.id || '', cls: e.className && typeof e.className === 'string' ? e.className : '',
      data, text: own(e).slice(0, 160), title: ownTitle(e), aria: ownAria(e), placeholder: e.getAttribute('placeholder') || '',
      field: row ? txt(row) : lab && lab.classList.contains('check') ? own(lab) : '', fieldCls: lab ? lab.className : '',
      seg: seg ? { id: seg.id || '', label: segLabel, n: seg.children.length, options: [...seg.children].map(b => [b.dataset.v || '', txt(b)]), on: [...seg.children].findIndex(b => b.classList.contains('on')) } : null,
      min: e.getAttribute('min'), max: e.getAttribute('max'), step: e.getAttribute('step'), value: tag === 'select' || (tag === 'input' && !['checkbox', 'radio', 'button', 'submit'].includes(e.type)) ? e.value : null,
      checked: tag === 'input' && ['checkbox', 'radio'].includes(e.type) ? e.checked : null, options: tag === 'select' ? [...e.options].map(q => [q.value, txt(q)]) : null,
      disabled: !!e.disabled, focusOnly: !native && !roled && !editable && ti === '-1',
      // (the id the app's help gave it, where the help has seen it: the inventory checks that it is its own)
      helpId: e.getAttribute('data-help-id') || '',
      where: { dialog: dlg ? dlg.id : '', sub: sub ? sub.id : '', footer: !!(dlg && e.closest('footer')), primary: e.classList.contains('primary'),
        top: !!e.closest('#topbar'), tools: !!e.closest('#tools'), panel: !!e.closest('#panel'), stage: !!e.closest('#stage'), tabs: !!e.closest('#panel > .tabs'),
        tab: tabOn ? txt(tabOn) : '', tool: toolOn ? toolOn.dataset.tool : '', section: head(sec), secIndex: panelSec ? secs.indexOf(panelSec) : -1, tradeSec,
        selType: c.selType || '', selLevel: c.selLevel || '', sheet: !!e.closest('.sheet'), twin: !!e.closest('.twin'), view: pane ? pane.dataset.view : '', part: part ? part.dataset.part : '',
        fold: fold ? txt(fold.querySelector(':scope > summary')).slice(0, 80) : '', crumbs },
    };
  }

  // ---------- ids, kinds, places ----------
  const slug = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').split('-').filter(Boolean).slice(0, 6).join('-');
  // (a label as the help may name it: the world's names taken out, and, where figures are data, the figures)
  const unname = (s, names) => { let t = String(s || ''); for (const n of names || []) if (n && t.includes(n)) t = t.split(n).join('{name}'); return t.replace(/\s+/g, ' ').trim(); };
  const unfigure = s => String(s || '').replace(/\d[\d,.]*/g, '{n}');
  const headOf = s => String(s || '').split(' — ')[0].trim();
  // The kind of control, in the help's words
  function kindOf(o) {
    if (o.tag === 'canvas') return 'map';
    if (o.focusOnly) return 'focus target';
    if (o.tag === 'summary') return 'foldout';
    if (o.tag === 'a') return 'link';
    if (o.tag === 'select') return o.options && o.options[0] && o.options[0][0] === '' && /^Choose/.test(o.options[0][1]) ? 'menu' : 'list';
    if (o.tag === 'textarea') return 'text';
    if (o.tag === 'input') return { range: 'slider', number: 'number', text: 'text', checkbox: 'tick box', radio: 'option', search: 'text', color: 'colour', file: 'file' }[o.type] || o.type;
    if (o.role === 'tab' || /\bttab\b/.test(o.cls) || o.where.tabs) return 'tab';
    if (o.seg) return 'choice';
    // (a chip that shows or selects another thing; a button drawn as a chip that does something, as a building's card's
    // "pull down", is a button)
    if (/\bchip\b/.test(o.cls)) return o.data['goto-view'] || /^Show\b/.test(o.title) || /^[⚑◇←→≈★]/.test(o.text) ? 'chip' : 'button';
    if (/\bcrumb\b/.test(o.cls)) return 'crumb';
    if (/\btlink\b/.test(o.cls)) return 'link';
    if (/\btool\b/.test(o.cls) && o.data.tool) return 'tool';
    return 'button';
  }
  // What a selection is called in ids and places
  const selName = w => (w.selType === 'city' ? 'settlement' : w.selType === 'region' ? (w.selLevel || 'region') : w.selType || 'none');
  // (the Trade tab has a sheet of its own for a settlement, a nation or province and a road; for anything else selected
  // it shows the map's own, as with nothing selected)
  const tradeSel = w => (['city', 'region', 'road'].includes(w.selType) ? selName(w) : 'none');
  // Where a control is: an area for the counts, a key for its id, and words for a reader
  function placeOf(o) {
    const w = o.where;
    if (w.dialog) {
      const d = w.dialog.replace(/^dlg/, '').toLowerCase(), sub = w.sub ? w.sub.replace(/^exp/, '').toLowerCase() : '';
      const D = { new: 'New map', import: 'Import world', export: 'Export', pack: 'Resource pack' }[d] || d, SUB = { png: 'PNG image', pdf: 'PDF document', tile: 'Print on A4 sheets', world: 'World file', report: 'the report’s picker', fmt: 'formats', presets: 'PNG image' }[sub] || sub;
      return { area: 'dialog: ' + D, key: 'dlg.' + d + (sub ? '.' + sub : ''), words: `${D} dialog${sub ? ' › ' + SUB : ''}${w.footer ? ' › its buttons' : ''}` };
    }
    if (w.top) return { area: 'top bar', key: 'top', words: 'Top bar' };
    if (w.tools) return { area: 'tool bar', key: 'tools', words: 'Tool bar' };
    if (w.stage) return { area: 'map', key: 'map', words: 'The map' };
    if (!w.panel) return { area: 'page', key: 'page', words: 'The page' };
    if (w.tabs) return { area: 'panel: tabs', key: 'panel.tabs', words: 'Side panel › its tabs' };
    if (o.domId === 'panel') return { area: 'panel: tabs', key: 'panel', words: 'Side panel' };
    if (w.tab === 'Sizes') return { area: 'panel: Sizes', key: 'panel.sizes.' + slug(w.section || 'sizes'), words: `Side panel › Sizes › ${w.section || ''}` };
    if (w.tab === 'Trade') {
      // (its first section is what is selected, or the map's own sheet where nothing is; the rest are the map's)
      const s = tradeSel(w);
      if (w.tradeSec === 0) return { area: 'panel: Trade, ' + (s === 'none' ? 'nothing selected' : s), key: 'panel.trade.sel.' + s + (w.view ? '.' + w.view : ''), words: `Side panel › Trade › ${s === 'none' ? 'the map’s own sheet' : 'the selected ' + s}${w.twin ? ' › Trade window' : ''}${w.view ? ' › ' + w.view : ''}` };
      const part = w.section || (w.fold && !(o.tag === 'summary') ? w.fold : '') || 'the trade';
      return { area: 'panel: Trade, the whole map', key: 'panel.trade.all.' + slug(part), words: `Side panel › Trade › ${part}` };
    }
    // (the first tab: the tool's section, the selection's, the map's)
    if (w.section === 'Map') return { area: 'panel: map settings', key: 'panel.map', words: 'Side panel › Tool & map › Map' };
    if (w.secIndex === 0) return { area: 'panel: tools', key: 'panel.tool.' + w.tool, words: `Side panel › Tool & map › the ${w.section || w.tool} tool` };
    const s = selName(w);
    return { area: 'panel: selection, ' + s, key: 'panel.sel.' + s, words: `Side panel › Tool & map › the selected ${s}` };
  }
  // (labels the code writes with parts made at run time, as patterns: 'Make it a {x}', from the inventory's scan of the
  // code; the help is handed them in its data)
  function makePatterns(labels) {
    const out = [];
    for (const l of labels || []) {
      if (!l || !/\{x\}/.test(l) || l.replace(/\{x\}/g, '').replace(/[^A-Za-z]/g, '').length < 6 || /^\{x\}/.test(l)) continue;
      const re = new RegExp('^' + l.split('{x}').map(p => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('[\\s\\S]*') + '$', 'i');
      if (!out.some(p => p.label === l)) out.push({ label: l, re, words: l.replace(/\{x\}/g, ' ').replace(/\s+/g, ' ').trim() });
    }
    return out;
  }
  // (the signs a button may bear instead of a word, by the words its id gives them; any other sign by its code points)
  const SIGNS = { '+': 'more', '−': 'fewer', '-': 'fewer', '▲': 'level-up', '▼': 'level-down', '×': 'remove', '✕': 'remove', '🎲': 'dice', '⌖': 'fit' };
  // The rules for ids, in order: the first that applies gives the id (tools/help/README.md, "Ids")
  function identify(o, names, patterns) {
    const kind = kindOf(o), P = placeOf(o), w = o.where, u = s => unname(s, names);
    const vis = o.aria || o.text || '';
    // (a row of choices: its own label, or its choices where it has none)
    const segWords = o.seg ? o.seg.label || o.seg.options.map(x => x[1]).join(' / ') : '';
    let label = o.seg ? segWords : (o.tag === 'button' && o.field ? o.field + ' › ' + (o.title || o.text) : (o.field && o.tag !== 'button' ? o.field : '') || o.aria || o.text || o.title || o.placeholder || '');
    label = u(label);
    // (what is no control is named for what it is: a pane of the Trade window, a part of its chains, a heading)
    if (kind === 'focus target') label = o.data.view ? `The ${o.data.view} view of the Trade window` : o.data.part ? 'A chain in the chains view' : o.domId === 'panel' ? 'The side panel' : `A heading: ${u(o.text).slice(0, 40)}`;
    if (kind === 'map') label = 'The map';
    const R = (rule, id) => ({ id, rule, kind, label, place: P, visible: u(o.seg ? segWords : vis) });
    if (kind === 'focus target') return R('focus', o.domId ? 'focus.' + o.domId : P.key + '.focus.' + (o.data.part ? 'part' : slug(o.cls || o.tag)));
    if (o.seg) return R('choice', o.seg.id || P.key + '.' + (slug(o.seg.label) || 'choice-' + slug(o.seg.options.map(x => x[0] || x[1]).slice(0, 3).join(' '))));
    if (o.domId) return R('dom', o.domId);
    if (kind === 'tool') return R('tool', 'tool.' + o.data.tool);
    if (w.tabs) return R('tab', 'panel.tab.' + slug(o.text));
    if (w.sub === 'expReport') {
      if (o.data.key) return R('report key', 'dlg.export.report.' + (/^id:/.test(o.data.key) ? 'entry.' + o.data.kind : o.data.key.replace(/:/g, '.')));
      if (kind === 'foldout') return R('report branch', 'dlg.export.report.' + (/^Advanced$/.test(o.text) ? 'advanced' : 'branch'));
    }
    if (kind === 'chip') {
      const t = o.text, sign = { '⚑': 'nation', '◇': 'province', '←': 'from', '→': 'to', '≈': 'river', '★': 'capital' }[t[0]];
      const what = o.data['goto-view'] ? 'goto-' + o.data['goto-view'] : sign || slug(unfigure(u(o.title))) || slug(unfigure(u(t)));
      return R('chip', P.key + '.chip.' + what);
    }
    if (kind === 'crumb') return R('crumb', P.key + '.crumb');
    if (kind === 'foldout' && /^Details\b/.test(o.aria || o.text)) return R('details', P.key + '.details');
    if (kind === 'link') return R('link', P.key + '.link.' + slug(o.data['goto-view'] || o.text));
    // (a button that bears a sign, not a word, as + or ▲ on a building's card, is named by its sign: its title says what
    // it would do as things stand, as 'Pull it down and build one of level 3 in its place', and changes as they do)
    const sign = o.tag === 'button' && !o.field && !o.aria && String(o.text || '').trim();
    if (sign && !/[A-Za-z0-9]/.test(sign)) return R('sign', P.key + '.' + (SIGNS[sign] || 'sign-' + [...sign].map(ch => ch.codePointAt(0).toString(16)).join('-')));
    // (the rest: its place and the head of its label, without the world's names; a label the code writes with a part
    // made at run time, as 'Make it a ' + size, by the words the code writes: patterns, from the code scan)
    let said = o.tag === 'button' && o.field ? o.field + ' ' + (o.title || o.text) : headOf(u(o.field && o.tag !== 'button' ? o.field : o.aria || o.text || o.title || o.placeholder));
    const pat = (patterns || []).find(p => p.re.test(said));
    if (pat) { said = pat.words; return Object.assign(R('pattern', P.key + '.' + slug(said)), { pattern: pat.label }); }
    return R('label', P.key + '.' + (slug(said) || slug(headOf(u(o.title))) || slug(o.tag)));
  }
  return { SEL, HELP_UI, isHelp, candidates, record, slug, unname, unfigure, headOf, kindOf, selName, tradeSel, placeOf, makePatterns, SIGNS, identify };
});
