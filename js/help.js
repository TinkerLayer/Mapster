// The built-in help (H002). Every control takes its help through one helper, Help.attach, which the app calls on what
// it has drawn (the side panel each time it is drawn, the top bar, the tool bar, the dialogs, the report's picker). It
// names each control by the rules of js/helpids.js, the very ids of the inventory (tools/help/controls.json), and
// finds its entry in js/helpdata.js (made from tools/help/*.json):
// - an important control (P1) gets a small round i mark beside it. Pressed, the mark opens a field under the control,
//   in the flow of the panel and never over the map: what it does, what changes and what does not, and good to know,
//   with the glossary's words that need one opening their meaning inside the field. A second press, Esc or another
//   mark closes it; the focus stays where it was. The field stays open as the panel is drawn anew, while its control
//   is there;
// - every control with an entry and no tooltip of its own takes the entry's tip as its tooltip, and its name for a
//   screen reader where its label is a sign;
// - a tool's mark stands on the heading of its section in the panel, as the tool bar has no room beside its buttons.
// The Help marks switch of the top bar hides the marks (and closes a field) for those who know the program; the
// browser keeps it, where it can (the page works the same where it cannot). Nothing of the help is a control of its
// own to the inventory, and nothing it adds changes a control's id, label or place.
const Help = (() => {
  'use strict';
  const D = (typeof window !== 'undefined' && window.HelpData) || { entries: {}, alias: {}, labels: {}, glossary: {}, patterns: [] };
  const patterns = HelpIds.makePatterns(D.patterns || []);
  // (the first parts of every id that has an entry: a control whose place is none of them has no entry, and is passed
  // over without naming it, so that the panel is drawn as fast as before)
  const prefixes = new Set();
  for (const id of Object.keys(D.entries).concat(Object.keys(D.alias || {}))) { const p = id.split('.'); for (let i = 1; i <= p.length; i++) prefixes.add(p.slice(0, i).join('.')); }
  const mainId = id => (D.entries[id] ? id : (D.alias && D.alias[id]) || null);
  const entryOf = id => { const m = mainId(id); return m ? D.entries[m] : null; };
  let cfg = { context: () => ({}), names: () => [], checks: false }, marks = true, open = null, uid = 0;
  const KEY = () => 'mapster.help.marks' + (cfg.checks ? '.checks' : '');
  const remembered = () => { try { const v = localStorage.getItem(KEY()); return v == null ? true : v !== '0'; } catch (e) { return true; } };
  const remember = v => { try { localStorage.setItem(KEY(), v ? '1' : '0'); } catch (e) { /* it works the same without */ } };
  const $id = id => document.getElementById(id);

  // ---------- the switch ----------
  function setMarks(v) {
    marks = !!v; remember(marks);
    document.body.classList.toggle('help-off', !marks);
    const b = $id('btnHelpMarks'); if (b) b.setAttribute('aria-pressed', marks ? 'true' : 'false');
    if (!marks) close(false);
  }

  // ---------- words: tokens, the glossary's links ----------
  const fmt = v => (/^-?\d+(\.\d+)?$/.test(String(v)) ? Number(v).toLocaleString('en-US') : String(v));
  const listed = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
  // (V016: a figure the program's code holds, {code:<name>}, read from the code itself as the field is drawn)
  const CODE = { 'cards-page': () => (typeof Report !== 'undefined' ? Report.CARDS_PAGE : null), 'reduced-at': () => (typeof Report !== 'undefined' ? Report.REDUCED_AT : null) };
  // (a token from the control as it stands where it has the figure, as its range; else from the inventory's)
  function token(name, rest, E, ctl) {
    const d = E.d || {};
    if (name === 'see') return { see: rest, label: (D.labels && D.labels[rest]) || rest };
    if (name === 'code') { const v = CODE[rest] ? CODE[rest]() : null; return v != null ? fmt(v) : '?'; }
    if (['min', 'max', 'step'].includes(name)) { const v = ctl && ctl.getAttribute && ctl.getAttribute(name); return fmt(v != null && v !== '' ? v : d[name] != null ? d[name] : '?'); }
    if (name === 'default') return d.default != null ? fmt(d.default) : '?';
    if (name === 'options') return listed(d.options || []);
    if (name === 'label') return d.label || '';
    return '{' + name + '}';
  }
  // A text of an entry as nodes: tokens filled, the first use of each of its terms a link to its meaning
  function words(text, E, ctl, terms, defs) {
    const out = document.createDocumentFragment();
    const parts = String(text).split(/(\{[a-z]+(?::[^}]*)?\})/g);
    for (const p of parts) {
      const m = /^\{([a-z]+)(?::([^}]*))?\}$/.exec(p);
      if (m) {
        const t = token(m[1], m[2], E, ctl);
        if (t && t.see) out.append(seeLink(t.see, t.label)); else out.append(document.createTextNode(t));
        continue;
      }
      let rest = p;
      while (rest) {
        // (the earliest term still to link, in any of its forms)
        let best = null;
        for (const [t, T] of terms) {
          if (T.done) continue;
          for (const f of [t].concat(T.forms || [])) {
            const r = new RegExp('(^|[^A-Za-z])(' + f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?![A-Za-z])', 'i').exec(rest);
            if (r && (!best || r.index + r[1].length < best.at)) best = { at: r.index + r[1].length, len: r[2].length, t, T };
          }
        }
        if (!best) { out.append(document.createTextNode(rest)); break; }
        out.append(document.createTextNode(rest.slice(0, best.at)));
        best.T.done = true;
        const id = 'hd-' + (++uid), b = document.createElement('button');
        b.type = 'button'; b.className = 'hterm'; b.textContent = rest.substr(best.at, best.len);
        b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', id);
        b.title = 'What “' + best.t + '” means';
        const def = document.createElement('p');
        def.className = 'hdef'; def.id = id; def.hidden = true;
        const k = document.createElement('b'); k.textContent = best.t.charAt(0).toUpperCase() + best.t.slice(1) + ': ';
        def.append(k, document.createTextNode(best.T.say));
        b.addEventListener('click', () => { def.hidden = !def.hidden; b.setAttribute('aria-expanded', def.hidden ? 'false' : 'true'); });
        defs.push(def);
        out.append(b);
        rest = rest.slice(best.at + best.len);
      }
    }
    return out;
  }
  // (a control in a See also line by its label; one whose label is a sign, as ▼ on a building's card, by its entry's name
  // with the sign after it: the review of B30, D2)
  const seeName = s => { const l = (D.labels && D.labels[s]) || s, E = entryOf(s); return !/[A-Za-z0-9]/.test(l) && E && E.name ? E.name + ' (' + l + ')' : l; };
  // (another control, by its label: pressed, it goes to that control and opens its help, where it is shown)
  function seeLink(id, label) {
    const at = document.querySelector('[data-help-id="' + CSS.escape(id) + '"]');
    if (!at) { const i = document.createElement('i'); i.textContent = label; return i; }
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'hsee'; b.textContent = label;
    b.addEventListener('click', () => {
      const c = document.querySelector('[data-help-id="' + CSS.escape(id) + '"]');
      if (!c) return;
      c.scrollIntoView({ block: 'nearest' });
      const mk = markOf(c);
      if (mk && marks) openField(mk, false);
      c.focus({ preventScroll: true });
    });
    return b;
  }

  // ---------- marks and fields ----------
  // Where a control's mark stands and where its field opens: a field, a list, a slider or a tick box in a label is
  // wrapped, with its mark at the end of its first line; a row of choices too; a button's mark stands beside it in its
  // row; a heading's after it, drawn at the end of its line (inside it, the mark's name would be read as part of the
  // heading's). The field opens after all of these.
  // (the review of B30: the map's own mark stands in the top bar after Fit, off the map, and its field opens under the bar
  // as the top bar's do (A1); a button in a text box's row, as a dice beside it, has its field under the box's label, not
  // in the row, where it would squeeze the box (V-F4-X1))
  function host(ctl, kind) {
    if (kind === 'heading') return { at: ctl, mode: 'heading', after: null };
    if (kind === 'map') { const fit = $id('zoomFit'); if (fit) return { at: fit, mode: 'beside', after: null }; }
    const lab = ctl.closest('label.ctl, label.check');
    if (lab && ['slider', 'number', 'text', 'list', 'menu', 'tick box', 'colour', 'file'].includes(kind)) return { at: lab, mode: 'wrap', after: null };
    if (kind === 'choice' && ctl.parentElement && ctl.parentElement.classList.contains('seg')) return { at: ctl.parentElement, mode: 'wrapseg', after: null };
    const row = ctl.closest('.btnrow, .tags');
    if (row && ['button', 'chip'].includes(kind)) return { at: ctl, mode: 'beside', after: row };
    // (a button in a text box's row, as a dice: its mark stands outside the box's label, at the end of the row, drawn there;
    // inside the label its name would be read as part of the box's, and the row's rule for buttons would widen it to 18 px:
    // H002's check at the close of B30, V-close-1 and V-close-2)
    const tr = ctl.closest('.textrow'), tl = tr && tr.closest('label.ctl');
    if (tr && kind === 'button' && tl) return { at: tl, mode: 'tail', after: tl };
    if (tr && kind === 'button') return { at: ctl, mode: 'beside', after: tr };
    return { at: ctl, mode: 'beside', after: ctl };
  }
  function markOf(ctl) { const k = ctl.getAttribute('data-help-mark'); return k ? document.querySelector('.hi[data-for="' + k + '"]') : null; }
  function place(ctl, I, E, kind) {
    if (ctl.getAttribute('data-help-mark')) return markOf(ctl);
    const h = host(ctl, kind), key = 'hm-' + (++uid), m = document.createElement('button');
    m.type = 'button'; m.className = 'hi'; m.dataset.for = key; m.dataset.id = I.id;
    // (its name the control's label; where the inventory's label stands for the world's names ({name}, as an entry's box in the
    // report's picker has it), the words shown, so that a screen reader hears "Help: Kingdom of Blackhurst (4 entries)", not the
    // placeholder; its field takes the same name: the review of B29, help-F4)
    // (an entry that gives its control a name, as "A level up" for ▲, names its mark so too: the review of B30, F4-10)
    const shown = I.label && I.label.includes('{') ? ((ctl.closest('label') || ctl).textContent || '').replace(/\s+/g, ' ').trim() : '';
    m.setAttribute('aria-label', 'Help: ' + (shown || (E && E.name) || I.label || I.id));
    m.setAttribute('aria-expanded', 'false');
    m.title = 'What this does';
    ctl.setAttribute('data-help-mark', key);
    let after = h.after;
    const p = h.at.parentElement;
    if (h.mode === 'wrap' && p && p.classList.contains('hwrap') && p.firstElementChild === h.at) {
      // (a label already wrapped for the mark of a button in its row: its own mark joins that wrapper, last)
      p.append(m); after = p;
    } else if (h.mode === 'wrap' || h.mode === 'wrapseg') {
      const w = document.createElement('div');
      w.className = h.mode === 'wrap' ? 'hwrap' + (h.at.classList.contains('check') ? ' hcheck' : '') : 'hseg';
      h.at.replaceWith(w); w.append(h.at, m);
      after = w;
    } else if (h.mode === 'tail') {
      let w = p;
      if (!w || !w.classList.contains('hwrap') || w.firstElementChild !== h.at) { w = document.createElement('div'); w.className = 'hwrap'; h.at.replaceWith(w); w.append(h.at); }
      w.classList.add('htailed'); m.classList.add('htail'); h.at.after(m);
    } else if (h.mode === 'heading') {
      // (no class on the heading itself: a focus target is named by its class, so one would change its id: the review of
      // B30, F3-6)
      if (h.at.parentElement) h.at.parentElement.classList.add('hsec');
      m.classList.add('hhead'); h.at.after(m); after = m;
    } else h.at.after(m);
    // (B29: a control in a foldout's own line, as a nation's box in the report's picker is, has its mark in that line but its
    // field outside it: inside the line a click on the field's words would open or close the foldout, and a screen reader
    // would read the field as part of the line's name. The field stands right under the line while the foldout is open, above
    // what it holds, and under the foldout while it is closed; it moves when the foldout is opened or closed)
    const sum = m.closest('summary');
    if (sum && sum.parentElement && sum.parentElement.tagName === 'DETAILS') {
      // (the line's own name its words, as before B29: reckoned from what it holds, it would be the box's tip, its words and its
      // mark's name together: the review of B29, help-F6)
      // (a name the help gives, marked so, as an entry's name is: not the control's own to the inventory)
      if (!sum.hasAttribute('aria-label')) { const sl = sum.querySelector('label'); sum.setAttribute('aria-label', ((sl || sum).textContent || '').replace(/\s+/g, ' ').trim()); sum.setAttribute('data-help-name', ''); }
      after = sum.parentElement;
      after.addEventListener('toggle', () => { if (open && open.mark === m) put(m, open.field); });
    }
    m._after = after;
    m.addEventListener('click', () => (m.getAttribute('aria-expanded') === 'true' ? close(true) : openField(m, false)));
    return m;
  }
  // (where a mark's field stands: after the mark's host; for a mark in a foldout's own line, under that line while the foldout
  // is open, under the foldout while it is closed)
  function put(mark, f) {
    // (a label that the help has since wrapped beside its own mark stands for its wrapper: V-F4-X1)
    const a0 = mark._after || mark, a = a0.tagName === 'LABEL' && a0.parentElement && a0.parentElement.classList.contains('hwrap') ? a0.parentElement : a0, s = a.tagName === 'DETAILS' && a.open ? a.querySelector(':scope > summary') : null;
    (s || a).after(f);
  }
  function close(focusMark) {
    if (!open) return;
    const { mark, field } = open, had = field.contains(document.activeElement);
    field.remove(); mark.setAttribute('aria-expanded', 'false'); mark.classList.remove('on');
    open = null;
    if ((focusMark || had) && mark.isConnected) mark.focus({ preventScroll: true });
  }
  function openField(mark, quiet) {
    close(false);
    const id = mark.dataset.id, E = entryOf(id); if (!E) return;
    const ctl = document.querySelector('[data-help-mark="' + mark.dataset.for + '"]');
    const f = document.createElement('div'), fid = 'hf-' + (++uid);
    f.className = 'hfield'; f.id = fid; f.setAttribute('role', 'region');
    f.setAttribute('aria-label', mark.getAttribute('aria-label'));
    const terms = new Map(Object.entries(D.glossary || {}).filter(([t]) => (E.terms || []).map(x => x.toLowerCase()).includes(t)).map(([t, T]) => [t, Object.assign({}, T)]));
    const defs = [];
    for (const [k, head] of [['what', 'What it does'], ['changes', 'What changes'], ['good', 'Good to know']]) {
      if (!E[k]) continue;
      const p = document.createElement('p'), b = document.createElement('b');
      b.className = 'hk'; b.textContent = head;
      p.append(b, document.createTextNode(' '), words(E[k], E, ctl, terms, defs));
      f.append(p);
      while (defs.length) f.append(defs.shift());
    }
    const see = (E.see || []).filter(x => x !== id);
    if (see.length) {
      const p = document.createElement('p'); p.className = 'hseeline';
      p.append(document.createTextNode('See also: '));
      see.forEach((s, i) => { if (i) p.append(document.createTextNode(', ')); p.append(seeLink(s, seeName(s))); });
      f.append(p);
    }
    f.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); } });
    put(mark, f);
    mark.setAttribute('aria-expanded', 'true'); mark.setAttribute('aria-controls', fid); mark.classList.add('on');
    // (key: the control's own data-key, so that a field opened from one of many alike, as a place's box in the report's
    // picker, opens again at that one when it is drawn anew: B29)
    open = { id, mark, field: f, key: (ctl && ctl.dataset && ctl.dataset.key) || null };
    if (!quiet) f.scrollIntoView({ block: 'nearest' });
  }

  // ---------- naming and decorating what was drawn ----------
  // (outside the checks, a part of the page that no entry's id can begin with is passed over at once: the Trade tab, as
  // long as no entry is written for it, is drawn as fast as before. A control known by an id of its own is looked for)
  const domEntries = Object.keys(D.entries).concat(Object.keys(D.alias || {})).filter(id => !id.includes('.'));
  function nothingFor(root) {
    if (cfg.checks || domEntries.some(id => root.querySelector('#' + CSS.escape(id)))) return false;
    if (root.id === 'panel') { const on = root.querySelector(':scope > .tabs button.on'), t = on ? on.textContent.trim() : ''; return (t === 'Trade' ? !prefixes.has('panel.trade') : t === 'Sizes' ? !prefixes.has('panel.sizes') : false) && !prefixes.has('panel.tab'); }
    if (root.tagName === 'DIALOG') return !prefixes.has('dlg.' + root.id.replace(/^dlg/, '').toLowerCase());
    if (root.id === 'expReport') return !prefixes.has('dlg.export');
    return false;
  }
  function attach(root) {
    if (!root || typeof HelpIds === 'undefined') return;
    const ctx = (cfg.context && cfg.context()) || {};
    let names = null;
    const was = open && open.id, wasKey = open && open.key;
    if (open && !open.mark.isConnected) open = null;
    if (nothingFor(root)) return;
    for (const e of HelpIds.candidates(root, false)) {
      const rec = HelpIds.record(e, ctx, { crumbs: false });
      if (!cfg.checks) {
        const P = HelpIds.placeOf(rec);
        // (a row of choices takes its id from the row, as the New map dialog's Starting point: the review of B30, A2)
        if (!prefixes.has(P.key) && !(rec.domId && entryOf(rec.domId)) && !(rec.seg && rec.seg.id && entryOf(rec.seg.id)) && !(rec.data.tool && entryOf('tool.' + rec.data.tool)) && !rec.where.tabs) continue;
      }
      if (!names) names = (cfg.names && cfg.names()) || [];
      const I = HelpIds.identify(rec, names, patterns);
      e.setAttribute('data-help-id', I.id);
      const E = entryOf(I.id);
      if (!E) continue;
      if (E.tip && !e.hasAttribute('title')) { e.setAttribute('title', E.tip); e.setAttribute('data-help-tip', ''); }
      // (B29: a tick box whose words stand in a foldout's line, as a nation's box in the report's picker: its words take its tip
      // too, or the pointer resting on them would be told the foldout's, while a press on them ticks the box)
      const lab = E.tip && e.tagName === 'INPUT' ? e.closest('label') : null;
      if (lab && lab.closest('summary') && !lab.hasAttribute('title')) { lab.setAttribute('title', E.tip); lab.setAttribute('data-help-tip', ''); }
      if (E.name && !e.hasAttribute('aria-label')) { e.setAttribute('aria-label', E.name); e.setAttribute('data-help-name', ''); }
      if (E.what && I.kind !== 'tool') place(e, I, E, I.kind);
    }
    // (a tool's mark, on the heading of its section, while it is in hand and the tab of tools is shown)
    const panel = root.id === 'panel' ? root : null, on = panel && panel.querySelector(':scope > .tabs button.on');
    if (on && /^Tool/.test(on.textContent.trim())) {
      const t = document.querySelector('#tools .tool.active'), h = panel.querySelector(':scope > section.sec > h3');
      const E = t && entryOf('tool.' + t.dataset.tool);
      if (h && E && E.what) place(h, { id: 'tool.' + t.dataset.tool, label: t.textContent.trim() || t.dataset.tool }, E, 'heading');
    }
    // (the field that was open, open again where its control is drawn anew)
    if (was && marks) {
      const ms = [...root.querySelectorAll('.hi')].filter(x => x.dataset.id === was), ctlOf = x => document.querySelector('[data-help-mark="' + x.dataset.for + '"]');
      const m = (wasKey && ms.find(x => { const c = ctlOf(x); return !!c && c.dataset.key === wasKey; })) || ms[0];
      if (m) openField(m, true);
    }
  }

  function init(o) {
    cfg = Object.assign(cfg, o || {});
    marks = remembered();
    document.body.classList.toggle('help-off', !marks);
    // (a control known by an id of its own that stands in no part the app hands to attach: the skip link, and the map
    // itself, whose mark stands in the top bar after Fit, off the map (host): the review of B30, A1)
    for (const id of domEntries) {
      const e = $id(id), E = e && entryOf(id);
      if (!e || !E || (e.closest('#topbar, #tools, #panel, #stage, dialog, #expReport') && id !== 'overlay')) continue;
      e.setAttribute('data-help-id', id);
      if (E.tip && !e.hasAttribute('title')) { e.setAttribute('title', E.tip); e.setAttribute('data-help-tip', ''); }
      if (E.name && !e.hasAttribute('aria-label')) { e.setAttribute('aria-label', E.name); e.setAttribute('data-help-name', ''); }
      if (E.what && id === 'overlay' && $id('zoomFit')) place(e, { id, label: (D.labels && D.labels[id]) || 'The map' }, E, 'map');
    }
    const b = $id('btnHelpMarks');
    if (b) { b.setAttribute('aria-pressed', marks ? 'true' : 'false'); b.addEventListener('click', () => setMarks(!marks)); }
    // (Esc on a mark whose field is open closes it, and nothing else: not the selection, not a dialog)
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && open && e.target === open.mark) { e.preventDefault(); e.stopPropagation(); close(true); } }, true);
  }
  return { init, attach, setMarks, marks: () => marks, open: () => (open ? open.id : null), close: () => close(false), entryOf, data: D };
})();
