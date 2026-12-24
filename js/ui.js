/* จดจำ — ชิ้นส่วนหน้าจอที่ใช้ร่วมกันทุกหน้า */
(function () {
'use strict';
const P = window.P, Dt = P.dt;
const { h, render, Fragment } = window.preact;
const { useState, useEffect, useLayoutEffect, useRef } = window.preactHooks;
const html = window.htm.bind(h);

/* ================= สถานะหน้าจอ ================= */
const U = P.U = {
  st: { ready: false, view: 'day', date: Dt.today(), today: Dt.today(), pick: null, tool: null, arg: null, sheets: [], toast: null, demo: false, sync: 'local', timer: null, layer: 'done', mode: 'list', review: 'm', sel: null },
  subs: new Set(),
  set(p) { Object.assign(U.st, p); U.subs.forEach(f => f()); },
  S: null, M: null, caps: {}
};
const st = U.st;
const now = () => st.today;
/* เพิ่งติ๊กเสร็จ: ค้างไว้ที่เดิมแป๊บหนึ่ง ให้เห็นเครื่องหมายและแตะแก้ได้ แล้วค่อยลงไปอยู่กับเรื่องที่เสร็จ */
U.fresh = new Set();
U.hold = k => { U.fresh.add(k); setTimeout(() => { if (U.fresh.delete(k)) U.set({}); }, 1300); };
U.settled = x => x.done && !U.fresh.has(x.key);

/* ================= รูปแบบข้อความ ================= */
const F = P.F = {
  y: y => String(U.M.year(+y)),
  d: d => `${Dt.w[Dt.dow(d)]} ${Dt.day(d)} ${Dt.m[Dt.mi(d)]}` + (d.slice(0, 4) !== now().slice(0, 4) ? ' ' + F.y(d.slice(0, 4)) : ''),
  dl: d => `${Dt.W[Dt.dow(d)]} ${Dt.day(d)} ${Dt.M[Dt.mi(d)]} ${F.y(d.slice(0, 4))}`,
  dm: d => `${Dt.day(d)} ${Dt.m[Dt.mi(d)]}`,
  rel: d => { const n = Dt.diff(now(), d); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n === -1 ? 'Yesterday' : n > 0 ? `In ${n} days` : `${-n} days ago`; },
  soon: d => { const n = Dt.diff(now(), d); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : F.d(d); },
  /* ใช้กลางประโยค: Moved to tomorrow */
  mid: d => { const n = Dt.diff(now(), d); return n === 0 ? 'today' : n === 1 ? 'tomorrow' : F.d(d); },
  n: (k, one, many) => `${F.num(k)} ${k === 1 ? one : many || one + 's'}`,
  ym: ym => `${Dt.M[+ym.slice(5, 7) - 1]} ${F.y(ym.slice(0, 4))}`,
  baht: a => { const n = Math.abs(a) / 100; return (a < 0 ? '−' : '') + n.toLocaleString('en-US', { minimumFractionDigits: a % 100 ? 2 : 0, maximumFractionDigits: 2 }); },
  thb: a => (a < 0 ? '−' : '') + '฿' + F.baht(Math.abs(a)),
  num: n => (+n || 0).toLocaleString('en-US', { maximumFractionDigits: 2 }),
  x: n => '×' + (n < 9.995 ? n.toFixed(2) : n.toFixed(1)),
  pc: s => (Math.round(s * 10) / 10) + '%',
  hm: () => { const n = new Date(); return Dt.pad(n.getHours()) + ':' + Dt.pad(n.getMinutes()); },
  dur: m => m < 60 ? `${m} min` : `${Math.floor(m / 60)}h` + (m % 60 ? ` ${m % 60}m` : ''),
  time: (t, d) => { if (!d) return t; const e = P.mins(t) + d; return `${t}–${Dt.pad(Math.floor(e / 60) % 24)}:${Dt.pad(e % 60)}`; }
};

/* ================= ชิ้นเล็ก ================= */
const ic = (n, s = 22) => html`<svg class="ic" width=${s} height=${s} viewBox="0 0 256 256" aria-hidden="true"><path d=${P.icons[n] || P.icons['star*']} /></svg>`;
const Raw = ({ s, t = 'span', ...r }) => h(t, Object.assign(r, { dangerouslySetInnerHTML: { __html: s } }));
const Stk = ({ id }) => html`<${Raw} s=${P.sticker(id)} />`;
const Mood = ({ n }) => html`<${Raw} s=${P.mood(n)} />`;
/* สีของวัน เดือน และสีเน้น: ที่ผู้ใช้เลือกเองมาก่อนสีมาตรฐาน */
const HUE7 = P.HUE7 = ['red', 'yellow', 'pink', 'green', 'orange', 'blue', 'violet'], CL = P.color;
P.dayHue = w => U.M.opt('dc' + w) || HUE7[w];
P.monthC = i => { const h = U.M && U.M.opt('mc' + i); return CL.isHex(h) ? { b: h, i: CL.on(h) } : P.months[i]; };
P.hueHex = h => { const k = CL.isHex(h) ? h : U.M.opt('hc.' + h); return CL.isHex(k) ? [k, CL.on(k)] : P.hues[h] || P.hues.pink; };
const mvars = i => { const m = P.monthC(i); return `--tb:${m.b};--ti:${m.i}`; };
const Tick = ({ on, onTap, label }) => html`<button type="button" class=${'tick' + (on ? ' on' : '')} role="checkbox" aria-checked=${on ? 'true' : 'false'} aria-label=${label} onClick=${e => { e.stopPropagation(); onTap(); }}><svg viewBox="0 0 28 28" aria-hidden="true"><path class="bx" d="M6.200 5.100C11 4.300 17.500 4.200 22.300 5c.900 5 .800 11.500.300 17-5.500.900-11.500 1-16.800.200C4.900 16.500 5 10.500 6.200 5.100Z" /><path class="ck" pathLength="1" d="M8.500 14.200c1.900 1.500 3.100 3.200 4.300 5.600C15.500 13.500 19.500 8 25.500 3" /></svg></button>`;
const Circ = () => html`<svg class="circ" viewBox="0 0 40 34" preserveAspectRatio="none" aria-hidden="true"><path d="M27 3.500C14 .500 3.500 7 3 17c-.500 9 8 14.500 18 14.300C31.500 31 38 25 37.500 16 37 6.500 27 2 16.500 4.500" /></svg>`;
const Seg = ({ v, on, items, full, label }) => html`<div class=${'seg' + (full ? ' full' : '')} role="group" aria-label=${label}>${items.map(([k, t]) => html`<button type="button" key=${k} aria-pressed=${v === k ? 'true' : 'false'} onClick=${() => on(k)}>${t}</button>`)}</div>`;
const Sw = ({ on, set, label }) => html`<button type="button" class="sw" role="switch" aria-checked=${on ? 'true' : 'false'} aria-label=${label} onClick=${() => set(!on)}></button>`;
const Bar = ({ v, h: hue, label }) => html`<div class="bar1" data-h=${hue} role="img" aria-label=${label || Math.round(v * 100) + '%'}><i style=${`width:${Math.max(0, Math.min(1, v)) * 100}%`}></i></div>`;
const Head = ({ t, sub, children, id }) => html`<header><h2 id=${id}>${t}${sub ? html`<small>${sub}</small>` : ''}</h2>${children}</header>`;
const Cats = ({ v, on, none }) => html`<div class="chips">${U.M.cats().map(c => html`<button type="button" key=${c.id} class="chip" data-h=${c.hue} aria-pressed=${v === c.id ? 'true' : 'false'} onClick=${() => on(v === c.id ? null : c.id)}>${c.name}</button>`)}${none || ''}<button type="button" class="chip" aria-label="New category" onClick=${() => open('Cat', { on })}>${ic('plus', 16)}</button></div>`;
/* เลือกสีเอง: ตารางสีสำเร็จรูป แถบเลื่อน 3 แถบ และรหัสสี */
function Picker({ v, on, kind = 'fill' }) {
  const [s, setS] = useState(() => CL.toHsl(CL.into(v, kind))), [hx, setHx] = useState(null), last = useRef(v), raf = useRef(0), [a, b] = CL.KIND[kind].l;
  useEffect(() => { if (v !== last.current) { last.current = v; setS(x => CL.toHsl(CL.into(v, kind), x)); } }, [v, kind]);
  /* ลากแถบ: ส่งค่าล่าสุดเฟรมละครั้ง */
  const send = h => { last.current = h; cancelAnimationFrame(raf.current); raf.current = requestAnimationFrame(() => on(h)); }, slide = (i, n) => { const x = s.slice(); x[i] = n; setS(x); setHx(null); send(CL.fromHsl(x, kind)); }, set = h => { h = CL.into(h, kind); setS(CL.toHsl(h, s)); send(h); };
  const g = l => `linear-gradient(90deg,${l.join(',')})`, at = (h, c, l) => CL.fromHsl([h, c, l], kind), lo = Math.round(a * 100), hi = Math.round(b * 100), mid = Math.min(hi, Math.max(lo, kind === 'fill' ? 74 : s[2]));
  const tr = [g(Array.from({ length: 13 }, (_, i) => at(i * 30, kind === 'fill' ? 88 : Math.max(s[1], 60), mid))), g([0, 25, 50, 75, 100].map(c => at(s[0], c, s[2]))), g(Array.from({ length: 7 }, (_, i) => at(s[0], s[1], lo + (hi - lo) * i / 6)))], now1 = CL.isHex(v) ? CL.into(v, kind) : at(...s);
  return html`<div class="cpk" data-noswipe><div class="pkb">${CL.board(kind).map((r, i) => r.map((h, j) => html`<button type="button" key=${i + '.' + j} style=${`background:${h};color:${CL.on(h)}`} aria-label=${h} aria-pressed=${now1 === h ? 'true' : 'false'} onClick=${() => { setHx(null); set(h); }}>${now1 === h ? ic('check', 17) : ''}</button>`))}</div>
    ${[['Color', 0, 360], ['Intensity', 0, 100], ['Brightness', lo, hi]].map(([n, x, y], i) => html`<label class="pks" key=${n}><span>${n}</span><input type="range" min=${x} max=${y} value=${s[i]} style=${`--tr:${tr[i]};--now:${now1}`} onInput=${e => slide(i, +e.target.value)} /></label>`)}
    <label class="pks hx"><span>Hex code</span><i style=${`background:${now1}`}></i><input class="inp" value=${hx === null ? now1 : hx} maxlength="7" spellcheck="false" autocapitalize="characters" autocomplete="off" onInput=${e => { setHx(e.target.value); const h = CL.norm(e.target.value); if (h) set(h); }} onBlur=${() => setHx(null)} onKeyDown=${e => { if (e.key === 'Enter') e.target.blur(); }} /></label></div>`;
}
/* ปุ่มสีที่เลือกเอง: วงรุ้ง ถ้าเลือกแล้วตรงกลางเป็นสีนั้น */
const Own = ({ v, op, on, label }) => { const own = CL.isHex(v); return html`<button type="button" class=${'cus' + (own ? ' got' : '')} style=${own ? `--f:${v};--fi:${CL.on(v)}` : ''} aria-label=${label || 'Custom color'} aria-expanded=${op ? 'true' : 'false'} aria-pressed=${own ? 'true' : 'false'} onClick=${on}>${own ? ic('check', 17) : ''}</button>`; };
const Hues = ({ v, on }) => { const [op, setOp] = useState(false); useLayoutEffect(() => { if (CL.isHex(v)) P.tint(v); }, [v]); return html`<div class="hues">${Object.keys(P.hues).map(k => html`<button type="button" key=${k} data-h=${k} aria-pressed=${v === k ? 'true' : 'false'} aria-label=${k === 'violet' ? 'purple' : k} onClick=${() => { setOp(false); on(k); }}>${v === k ? ic('check', 18) : ''}</button>`)}<${Own} v=${v} op=${op} on=${() => setOp(!op)} /></div>${op ? html`<${Picker} v=${CL.isHex(v) ? v : P.hueHex(v)[0]} on=${on} />` : ''}`; };

/* ช่องข้อความที่จดเองหลังหยุดพิมพ์ และจดทันทีเมื่อออกจากช่อง */
function useText(value, commit, ms = 500) {
  const [v, setV] = useState(value || ''); const r = useRef({ v: value || '', saved: value || '', t: 0, commit }); r.current.commit = commit;
  const flush = () => { const c = r.current; clearTimeout(c.t); if (c.v !== c.saved) { c.saved = c.v; c.commit(c.v); } };
  useEffect(() => { const c = r.current; if ((value || '') !== c.saved && c.v === c.saved) { c.v = c.saved = value || ''; setV(c.v); } }, [value]);
  useEffect(() => { const f = () => flush(); addEventListener('pagehide', f); document.addEventListener('visibilitychange', f); return () => { removeEventListener('pagehide', f); document.removeEventListener('visibilitychange', f); flush(); }; }, []);
  return { value: v, onInput: e => { const c = r.current; c.v = e.target.value; setV(c.v); clearTimeout(c.t); c.t = setTimeout(flush, ms); }, onBlur: flush };
}
const grow = el => { if (el) { el.style.height = 'auto'; el.style.height = el.scrollHeight + 'px'; } };
function Area({ value, save, cls = '', ...r }) {
  const b = useText(value, save), ref = useRef();
  useLayoutEffect(() => grow(ref.current), [b.value]);
  return html`<textarea ref=${ref} class=${cls} rows="1" ...${b} ...${r}></textarea>`;
}
const Line = ({ value, save, cls = '', ...r }) => { const b = useText(value, save); return html`<input class=${cls} ...${b} onKeyDown=${e => { if (e.key === 'Enter') e.target.blur(); }} ...${r} />`; };

/* ป้ายบอกว่าอ่านข้อความแล้วเข้าใจว่าอะไร */
function Read({ p, on }) {
  if (!p) return null; const c = p.cat && U.M.cat(p.cat), out = [];
  const mk = (k, icon, t, hue) => out.push(on ? html`<button type="button" class="chip sm" data-h=${hue} aria-label=${'Remove ' + t} onClick=${() => on(k)}>${ic(icon, 15)}${t}${ic('x', 13)}</button>` : html`<span class="chip sm" data-h=${hue}>${ic(icon, 15)}${t}</span>`);
  if (p.hits.date || (p.rep && p.hits.rep && p.date)) mk('date', 'calendar-blank', F.soon(p.date), 'blue');
  if (p.time) mk('time', 'clock', F.time(p.time, p.dur), 'violet'); if (p.rep) mk('rep', 'repeat', P.repText(p.rep), 'teal'); if (p.pri) mk('pri', 'flag', 'Important', 'yellow'); if (c) mk('cat', 'tag', c.name, c.hue); if (p.amt) mk('amt', 'coins*', F.thb(p.amt), 'green');
  return out.length ? html`<div class="chips" aria-live="polite">${out}</div>` : null;
}
/* บรรทัดว่างให้เขียนต่อ */
function Write({ ph, onAdd, day, box, plain, cls = '', id, max = 1e9 }) {
  const [v, setV] = useState(''); const ref = useRef(), busy = useRef(false);
  const p = v.trim() && !plain ? P.parse(v, { base: now(), day, cats: U.M.cats() }) : null;
  const send = keep => { const t = v.trim(); if (!t || busy.current) return; busy.current = true; onAdd(t, p && p.title ? p : p ? Object.assign(p, { title: t }) : null); setV(''); setTimeout(() => { busy.current = false; }, 0); if (keep && ref.current) ref.current.focus(); };
  /* วางมาหลายบรรทัด = หลายเรื่อง */
  const paste = e => { const l = P.lines(e.clipboardData && e.clipboardData.getData('text')).slice(0, 200); if (l.length < 2) return; e.preventDefault(); if (v.trim()) l[0] = v.trim() + ' ' + l[0]; setV(''); act(`Added ${l.length} items`, () => l.forEach((t, i) => { const q = plain ? null : P.parse(t, { base: now(), day, cats: U.M.cats() }); onAdd(t, q && q.title ? q : q ? Object.assign(q, { title: t }) : null, i >= max); })); };
  return html`<form class=${'write ' + cls} onSubmit=${e => { e.preventDefault(); send(true); }}><div class="ln">${box ? html`<svg class="bxo" viewBox="0 0 28 28" aria-hidden="true"><path d="M14 8v12M8 14h12" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" /></svg>` : ''}<input ref=${ref} id=${id} class="hand" value=${v} onPaste=${paste} onInput=${e => setV(e.target.value)} onBlur=${e => { if (!e.relatedTarget || !e.currentTarget.form.contains(e.relatedTarget)) send(false); }} placeholder=${ph} aria-label=${ph} enterkeyhint="done" autocomplete="off" />${v.trim() ? html`<button class="go" type="submit">Add</button>` : ''}</div><${Read} p=${p} /></form>`;
}

/* ================= ข้อความแจ้ง + เลิกทำ ================= */
let tt = 0;
function toast(msg, action, fn) { clearTimeout(tt); st.toast = { msg, action, fn, id: Date.now() }; U.set({}); tt = setTimeout(() => U.set({ toast: null }), action ? 6000 : 2600); }
/* ทำหนึ่งอย่างแล้วเลิกทำได้ */
function act(msg, fn) { let r; const undo = U.S.tx(() => { r = fn(); }); if (msg) toast(msg, 'Undo', () => { undo(); toast('Undone'); }); return r; }

/* ================= พลิกหน้า ================= */
const wide = () => window.innerWidth >= 760;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function ghost(el, box, scroll) {
  const g = document.createElement('div'); g.className = 'ghost'; g.setAttribute('aria-hidden', 'true'); g.inert = true;
  const c = el.cloneNode(true); c.removeAttribute('id'); c.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
  const a = el.querySelectorAll('textarea,input'), b = c.querySelectorAll('textarea,input'); a.forEach((n, i) => { b[i].value = n.value; });
  c.style.cssText = 'height:auto;overflow:visible;box-shadow:none;border-radius:0;transform:translateY(' + -scroll + 'px)'; if (el.classList.contains('page')) c.style.minHeight = '100%'; g.append(c);
  const f = document.querySelector('.frame').getBoundingClientRect(), r = box.getBoundingClientRect(), s = getComputedStyle(box);
  Object.assign(g.style, { left: r.left - f.left + 'px', top: r.top - f.top + 'px', width: r.width + 'px', height: r.height + 'px', borderRadius: s.borderRadius }); return g;
}
const turn = (el, from, to, ms, ease, origin) => { el.style.transformOrigin = origin; return el.animate([{ transform: `perspective(1600px) rotateY(${from}deg)` }, { transform: `perspective(1600px) rotateY(${to}deg)` }], { duration: ms, easing: ease, fill: 'both' }).finished.catch(() => {}); };
let flipping = 0;
async function flip(dir, update) {
  const sp = document.querySelector('.spread'), fr = document.querySelector('.frame');
  if (!sp || !dir || calm() || !sp.animate) { update(); toTop(); return; }
  const me = ++flipping; fr.querySelectorAll('.ghost').forEach(n => n.remove()); sp.getAnimations({ subtree: true }).forEach(a => { if (a.effect && a.effect.target.closest && !a.effect.target.closest('.tick')) a.cancel(); });
  const pages = [...sp.querySelectorAll(':scope > .page')], done = () => { if (me === flipping) fr.querySelectorAll('.ghost').forEach(n => n.remove()); };
  const settle = () => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok)));
  if (!wide() || pages.length < 2) {
    const g = ghost(sp, sp, sp.scrollTop); fr.append(g); update(); toTop(); await settle(); if (me !== flipping) return;
    if (dir > 0) await turn(g, 0, -92, 380, 'cubic-bezier(.5,.05,.7,.6)', 'left center');
    else { g.style.zIndex = 0; await turn(sp, -92, 0, 380, 'cubic-bezier(.2,.5,.35,1)', 'left center'); sp.getAnimations().forEach(a => a.cancel()); }
    return done();
  }
  const [L, R] = pages.map(p => ghost(p, p, p.scrollTop)); fr.append(L, R); update(); toTop(); await settle(); if (me !== flipping) return;
  const nu = [...sp.querySelectorAll(':scope > .page')], out = dir > 0 ? R : L, back = dir > 0 ? L : R, inn = ghost(nu[dir > 0 ? 0 : 1], nu[dir > 0 ? 0 : 1], 0);
  await turn(out, 0, dir > 0 ? -90 : 90, 210, 'ease-in', dir > 0 ? 'left center' : 'right center'); if (me !== flipping) return;
  out.style.display = 'none'; fr.append(inn); await turn(inn, dir > 0 ? 90 : -90, 0, 230, 'ease-out', dir > 0 ? 'right center' : 'left center'); back.remove(); done();
}
const toTop = () => { document.querySelectorAll('.spread,.page').forEach(n => { n.scrollTop = 0; }); };
/* ไปหน้าอื่น */
function go(p) {
  const v = p.view || st.view, d = p.date || st.date; let dir = 0; const rank = { year: 0, month: 1, week: 2, day: 3, tools: 4 };
  if (v !== st.view) dir = rank[v] > rank[st.view] ? 1 : -1; else if (d !== st.date) dir = d > st.date ? 1 : -1; else if ('tool' in p && p.tool !== st.tool) dir = wide() ? 0 : p.tool ? 1 : -1;
  if (!dir && v === st.view && d === st.date && !('tool' in p && p.tool !== st.tool) && !('arg' in p)) return toTop();
  flip(dir, () => { U.set(Object.assign({ pick: null, sel: null }, p, v !== 'tools' ? { arg: null } : {}, { view: v, date: d })); });
}
function step(n) {
  if (st.view === 'day') go({ date: Dt.add(st.date, n) }); else if (st.view === 'week') go({ date: Dt.add(st.date, 7 * n) });
  else if (st.view === 'month') go({ date: Dt.clamp(Dt.addM(Dt.ym(st.date), n), Dt.day(st.date)) }); else if (st.view === 'year') go({ date: Dt.clamp(Dt.addM(Dt.ym(st.date), 12 * n), Dt.day(st.date)) });
}

/* ================= แผ่นเลื่อนขึ้น ================= */
let sid = 0;
const open = (name, props = {}) => U.set({ sheets: [...st.sheets, { name, props, id: ++sid }], toast: null });
const close = id => { const s = id ? st.sheets.filter(x => x.id !== id) : st.sheets.slice(0, -1); U.set({ sheets: s }); };
const Sheets = P.Sheets = {};
function Sheet({ id, title, children, foot, onClose, read }) {
  const ref = useRef(), drag = useRef(null); const shut = () => { if (onClose) onClose(); close(id); };
  useEffect(() => {
    const el = ref.current, prev = document.activeElement, f = el.querySelector('[data-first]') || el; f.focus({ preventScroll: true });
    const key = e => {
      if (st.sheets[st.sheets.length - 1].id !== id) return;
      if (e.key === 'Escape') { e.preventDefault(); shut(); }
      if (e.key === 'Tab') { const a = [...el.querySelectorAll('button,input,textarea,select,a[href],[tabindex="0"]')].filter(n => !n.disabled && n.offsetParent); if (!a.length) return; const i = a[0], z = a[a.length - 1]; if (e.shiftKey && (document.activeElement === i || document.activeElement === el)) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); i.focus(); } }
    };
    document.addEventListener('keydown', key); return () => { document.removeEventListener('keydown', key); if (prev && prev.isConnected) prev.focus({ preventScroll: true }); };
  }, []);
  const down = e => { if (wide() || e.target.closest('button')) return; drag.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId); };
  const move = e => { if (drag.current === null) return; ref.current.style.transform = `translateY(${Math.max(0, e.clientY - drag.current)}px)`; };
  const up = e => { if (drag.current === null) return; const dy = e.clientY - drag.current; drag.current = null; if (dy > 90) shut(); else ref.current.style.transform = ''; };
  const top = st.sheets[st.sheets.length - 1]; const under = top && top.id !== id;
  return html`<div class="scrim" onClick=${shut}></div><section class="sheet" ref=${ref} role="dialog" aria-modal="true" aria-label=${title} tabindex="-1" inert=${under}><header onPointerDown=${down} onPointerMove=${move} onPointerUp=${up} onPointerCancel=${up}><h2>${title}</h2><button type="button" class="ib" aria-label="Close" onClick=${shut}>${ic('x', 20)}</button></header><div class="bdy" tabindex=${read ? 0 : null}>${children}</div>${foot ? html`<div class="ft">${foot}</div>` : ''}</section>`;
}
/* แป้นพิมพ์มือถือบังแผ่น: ยกแผ่นขึ้นเท่าความสูงแป้นพิมพ์ */
const vv = window.visualViewport;
if (vv) { const f = () => { const k = vv.scale > 1.02 ? 0 : Math.round(innerHeight - vv.height - vv.offsetTop); document.documentElement.style.setProperty('--kb', (k > 80 ? k : 0) + 'px'); }; vv.addEventListener('resize', f); vv.addEventListener('scroll', f); }
/* ถามยืนยันก่อนทำสิ่งที่ย้อนไม่ได้ */
Sheets.Ask = ({ id, title, text, yes, bad, run }) => html`<${Sheet} id=${id} title=${title} foot=${html`<button class="btn" onClick=${() => close(id)}>Cancel</button><button class=${'btn ' + (bad ? 'bad' : 'p')} data-first onClick=${() => { close(id); run(); }}>${yes}</button>`}><p style="font-size:17px;padding:4px 0 10px">${text}</p><//>`;

/* ================= บันทึกไฟล์ ================= */
async function saveFile(filename, data, type, tip) {
  if (U.caps.downloads) {
    try { await U.caps.downloads.save({ filename, data }); toast(tip || 'File saved'); return true; }
    catch (e) { const c = e && e.code; if (c === 'declined') return false; toast(c === 'host_unavailable' ? 'บันทึกไฟล์ในแอปนี้ไม่ได้ ลองเปิดในเบราว์เซอร์' : c === 'rate_limited' ? 'รอสักครู่ แล้วลองใหม่' : 'บันทึกไฟล์ไม่สำเร็จ ลองอีกครั้ง'); return false; }
  }
  if (window.claude) { toast('ตอนนี้ยังบันทึกไฟล์ไม่ได้'); return false; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type })); a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); if (tip) toast(tip); return true;
}

Object.assign(P, { ui: { html, h, render, Fragment, useState, useEffect, useLayoutEffect, useRef, U, st, now, F, ic, Raw, Stk, Mood, mvars, Tick, Circ, Seg, Sw, Bar, Head, Cats, Hues, Picker, Own, useText, Area, Line, Read, Write, toast, act, go, step, flip, open, close, Sheet, Sheets, saveFile, wide, calm, grow } });
})();
