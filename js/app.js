/* จดจำ — เปิดเล่ม: ปก ตัวเล่ม การซิงก์ และการเริ่มระบบ */
(function () {
'use strict';
const P = window.P, Dt = P.dt, { html, render, useState, useEffect, useRef, U, st, F, ic, Raw, Stk, mvars, toast, go, step, open, close, wide, calm, Sheets } = P.ui;
const root = document.documentElement;

/* ================= หน้าตาตามที่ตั้งค่า ================= */
const PEN = { itim: 'itim.css', mali: 'mali.css', sriracha: 'sriracha.css' }, got = {};
P.loadPen = k => { if (!PEN[k] || got[k]) return; got[k] = 1; const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'fonts/' + PEN[k]; document.head.append(l); };
const night = matchMedia('(prefers-color-scheme: dark)');
let kept = false; try { kept = !!localStorage.getItem('jodjat-look'); } catch (e) { /* เปิดแบบส่วนตัว */ }
function look() {
  if (kept && !st.ready && !st.demo) return; /* ข้อมูลยังไม่มา ใช้สีที่จำไว้จากครั้งก่อนไปพลาง ไม่ให้แวบเป็นสีอื่น */
  const M = U.M, t = root.getAttribute('data-theme'), l = M.opt('look'), dark = l === 'dark' || (l === 'auto' && (t === 'dark' || (t !== 'light' && night.matches))), want = { look: dark ? 'dark' : 'light', cover: P.covers[M.opt('cover')] ? M.opt('cover') : 'own', ink: P.inks[M.opt('ink')] ? M.opt('ink') : 'own', pen: M.opt('pen'), paper: M.opt('paper') };
  for (const k in want) if (root.dataset[k] !== want[k]) root.dataset[k] = want[k]; root.style.colorScheme = want.look; P.loadPen(want.pen);
  /* สีที่เลือกเอง: คำนวณใหม่เมื่อค่าใดค่าหนึ่งเปลี่ยนเท่านั้น */
  const hues = {}, items = []; for (const h in P.hues) hues[h] = M.opt('hc.' + h); for (let i = 0; i < 7; i++) items.push(M.opt('dc' + i)); for (const k of ['c', 'h', 'g', 'l']) for (const x of U.S.all(k)) items.push(x.hue); if (look.tint) items.push(look.tint);
  const o = { cover: M.opt('cover'), paper: M.opt(dark ? 'pn' : 'pc'), ink: M.opt('ink'), dark, hues, items: items.filter(P.color.isHex) }, key = JSON.stringify(o);
  if (key !== look.key) { look.key = key; const s = P.color.skin(o); for (const k in look.vars) if (!(k in s.vars)) root.style.removeProperty(k); for (const k in s.vars) if (s.vars[k] !== look.vars[k]) root.style.setProperty(k, s.vars[k]); look.vars = s.vars; if (!look.el) document.head.append(look.el = document.createElement('style')); if (look.el.textContent !== s.rules) look.el.textContent = s.rules; }
  const j = JSON.stringify(Object.assign({ css: Object.entries(look.vars).map(([k, v]) => k + ':' + v).join(';') }, want)); if (!st.demo && st.ready && j !== look.last) { look.last = j; try { localStorage.setItem('jodjat-look', j); } catch (e) { /* ไม่จำก็ได้ */ } }
}
P.tint = h => { if (look.tint !== h) { look.tint = h; look(); } };
look.vars = {}; root.style.cssText.split(';').forEach(x => { const k = x.split(':')[0].trim(); if (/^--/.test(k) && k !== '--kb') look.vars[k] = ''; });
night.addEventListener('change', () => U.set({})); new MutationObserver(() => U.set({})).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

/* ================= ตัวเล่ม ================= */
const VIEWS = [['day', 'Day', 'sun'], ['week', 'Week', 'rows'], ['month', 'Month', 'calendar-dots'], ['year', 'Year', 'squares-four'], ['tools', 'Tools', 'compass*']];
function Rings() {
  const w = wide(), g = w ? 58 : 50;
  return html`<div class="rings" aria-hidden="true"><svg width="100%" height="100%"><defs><pattern id="rg" x="0" y="0" width=${w ? 48 : 24} height=${g} patternUnits="userSpaceOnUse">${w
    ? html`<circle cx="9" cy=${g / 2} r="5" fill="var(--c)" /><circle cx="39" cy=${g / 2} r="5" fill="var(--c)" /><path d=${`M9 ${g / 2 + 1}C9 ${g / 2 - 13} 39 ${g / 2 - 13} 39 ${g / 2 + 1}`} fill="none" stroke="var(--k)" stroke-width="5" stroke-linecap="round" /><path d=${`M10.500 ${g / 2 - 3}C13 ${g / 2 - 10} 30 ${g / 2 - 11.500} 36 ${g / 2 - 6}`} fill="none" stroke="var(--c)" stroke-width="1.600" stroke-linecap="round" />`
    : html`<circle cx="17" cy=${g / 2} r="4.500" fill="var(--c)" /><path d=${`M-3 ${g / 2 - 5}H11Q17 ${g / 2 - 5} 17 ${g / 2 + 1}`} fill="none" stroke="var(--k)" stroke-width="4.500" stroke-linecap="round" /><path d=${`M-3 ${g / 2 - 6}H10`} fill="none" stroke="var(--c)" stroke-width="1.400" stroke-linecap="round" />`}</pattern></defs><rect width="100%" height="100%" fill="url(#rg)" /></svg></div>`;
}
function Tabs() {
  const y = st.date.slice(0, 4), cur = Dt.mi(st.date), y2 = s => '’' + F.y(s).slice(2), to = (yy, m) => { const ym = yy + '-' + Dt.pad(m + 1); go({ view: 'month', date: ym === Dt.ym(st.today) ? st.today : ym + '-01' }); };
  return html`<nav class="tabs" aria-label="Months"><button type="button" class="yr" onClick=${() => to(+y - 1, 11)}>${y2(+y - 1)}<span class="vh"> December ${F.y(+y - 1)}</span></button>${Dt.m.map((n, m) => html`<button type="button" key=${m} data-zone=${'m:' + y + '-' + Dt.pad(m + 1)} data-cell="1" style=${mvars(m)} aria-current=${m === cur ? 'true' : null} onClick=${() => to(y, m)}>${n}<span class="vh"> ${Dt.M[m]} ${F.y(y)}</span></button>`)}<button type="button" class="yr" onClick=${() => to(+y + 1, 0)}>${y2(+y + 1)}<span class="vh"> January ${F.y(+y + 1)}</span></button></nav>`;
}
function Book() {
  const page = P.pages[st.view](), el = useRef(), tk = st.timer, away = st.view !== 'tools' && (st.view === 'day' ? st.date !== st.today : st.view === 'week' ? !Dt.week(st.date, +U.M.opt('ws')).includes(st.today) : st.view === 'month' ? Dt.ym(st.date) !== Dt.ym(st.today) : st.date.slice(0, 4) !== st.today.slice(0, 4)), nm = { day: 'day', week: 'week', month: 'month', year: 'year' }[st.view];
  /* ปัดซ้ายขวาเพื่อพลิกหน้า */
  useEffect(() => {
    const n = el.current; let s = null;
    const a = e => { const t = e.touches[0]; s = e.touches.length === 1 && t.clientX > 22 && !e.target.closest('input,textarea,select,.wheel,[data-noswipe]') ? { x: t.clientX, y: t.clientY, t: Date.now() } : null; }, b = e => { if (!s || P.drag.on || Date.now() - P.drag.at < 400) { s = null; return; } const t = e.changedTouches[0], dx = t.clientX - s.x, dy = t.clientY - s.y; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 2.200 && Date.now() - s.t < 650 && st.view !== 'tools') step(dx < 0 ? 1 : -1); s = null; };
    n.addEventListener('touchstart', a, { passive: true }); n.addEventListener('touchend', b, { passive: true }); return () => { n.removeEventListener('touchstart', a); n.removeEventListener('touchend', b); };
  }, []);
  const fab = html`<button type="button" class="fab" aria-label="Add" onClick=${() => open('Add', st.view === 'month' ? { date: st.pick || (Dt.ym(st.date) === Dt.ym(st.today) ? st.today : st.date) } : st.view === 'tools' ? ({ money: { kind: 'm' }, dump: { kind: 'i' }, all: st.arg ? { cat: st.arg.replace(/!$/, '') || null, pri: st.arg.endsWith('!') ? 1 : 0 } : {} })[st.tool] || {} : {})}>${ic('pencil-simple', wide() ? 20 : 27)}<span class="lab">Add</span></button>`;
  return html`<div class="desk"><div class="book">
    <header class="bar">${st.view === 'tools' ? html`<span class="own">${U.M.opt('name') || 'จดจำ planner'}</span>` : html`<button type="button" class="ib" aria-label=${'Previous ' + nm} onClick=${() => step(-1)}>${ic('caret-left', 23)}</button><button type="button" class="ib" aria-label=${'Next ' + nm} onClick=${() => step(1)}>${ic('caret-right', 23)}</button>`}${away ? html`<button type="button" class="pill" onClick=${() => go({ date: st.today })}>${st.view === 'day' ? 'Today' : 'This ' + nm}</button>` : ''}<span class="sp"></span>
      ${st.demo ? html`<button type="button" class="pill dm" onClick=${leaveDemo}>${away && !wide() ? '' : html`<span>Sample</span>`}Start mine</button>` : ''}
      ${tk ? html`<button type="button" class="pill run" aria-label="Open timer" onClick=${() => go({ view: 'tools', tool: 'focus' })}>${ic(tk.pause ? 'pause' : 'timer*', 17)}${P.timer.text(P.timer.left())}</button>` : ''}
      <button type="button" class="ib" aria-label="Search" onClick=${() => open('Find')}>${ic('magnifying-glass', 23)}</button><button type="button" class="ib" aria-label="Settings" onClick=${() => open('Settings')}>${ic('gear-six', 24)}</button>${wide() ? fab : ''}</header>
    <div class="frame"><main class="spread" ref=${el}>${page.map((p, i) => html`<div class="page" key=${wide() ? i : i + st.view + (st.tool || '')}><div class="in">${p}</div></div>`)}</main><${Rings} /><${Tabs} /></div>
    <nav class="views" aria-label="Views">${VIEWS.map(([k, n, i]) => html`<button type="button" key=${k} aria-current=${st.view === k ? 'page' : null} onClick=${() => k === 'tools' ? go({ view: k, tool: st.view === 'tools' ? null : st.tool, arg: null }) : go({ view: k })}>${ic(i, 23)}${n}</button>`)}</nav>
    ${wide() || st.sel || (st.view === 'tools' && st.tool === 'plan') ? '' : fab}</div></div>`;
}

/* ================= ปกและการเริ่มครั้งแรก ================= */
function Cover() {
  const file = useRef();
  const [step1, setStep] = useState(0), [name, setName] = useState(U.M.opt('name')), [picks, setPicks] = useState([P.HABITS[0][0], P.HABITS[3][0]]), [op, setOp] = useState(false), cv = U.M.opt('cover'), y = +st.today.slice(0, 4) + (st.today.slice(5) > '11-15' ? 1 : 0);
  const next = () => { U.M.set('name', name.trim()); if (calm()) return setStep(1); setOp(true); setTimeout(() => setStep(1), 480); };
  const done = () => { U.S.tx(() => { P.HABITS.filter(p => picks.includes(p[0])).forEach(P.addHabit); U.M.set('started', Date.now()); }); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); U.set({ view: 'day', date: st.today }); };
  if (step1) return html`<main class="starter"><div><h1>Choose your habits</h1><p style="font-size:17px">เลือกนิสัยที่อยากทำทุกวัน เริ่มจาก 2–3 อย่าง เปลี่ยนทีหลังได้</p><${P.PickList} is=${n => picks.includes(n)} tap=${p => setPicks(picks.includes(p[0]) ? picks.filter(x => x !== p[0]) : [...picks, p[0]])} /><button type="button" class="btn p w" style="min-height:54px;font-size:19px;margin-top:8px" onClick=${done}>${picks.length ? `Start with ${F.n(picks.length, 'habit')}` : 'Start'}</button></div></main>`;
  return html`<main class=${'cover' + (op ? ' open' : '')}><div class="vol"><div class="ix">${P.months.map((m, i) => html`<i key=${i} style=${`background:${P.monthC(i).b}`}></i>`)}</div><h1>จดจำ</h1><p class="yy">planner ${y}</p>
      <${Raw} s=${P.sticker('star')} style="position:absolute;right:52px;top:36%;transform:rotate(10deg)" /><${Raw} s=${P.sticker('boba')} style="position:absolute;left:40px;top:43%;transform:rotate(-9deg)" /><${Raw} s=${P.sticker('tGo')} style="position:absolute;right:66px;top:53%;transform:rotate(5deg)" /><span class="el"></span>
      <div class="nl"><label for="own">This planner belongs to</label><input id="own" value=${name} maxlength="24" autocomplete="off" placeholder="Your name" onInput=${e => setName(e.target.value)} onKeyDown=${e => { if (e.key === 'Enter') next(); }} /></div></div>
    <div class="swt" role="group" aria-label="Cover color">${Object.keys(P.covers).map(k => html`<button type="button" key=${k} style=${`--cv:${P.covers[k].c};color:${P.covers[k].ci}`} aria-label=${P.coverNames[k] + ' cover'} aria-pressed=${cv === k ? 'true' : 'false'} onClick=${() => U.M.set('cover', k)}>${cv === k ? ic('check', 20) : ''}</button>`)}<p>${P.coverNames[cv] || 'Custom'}</p></div>
    <div class="act"><button type="button" class="btn p" onClick=${next}>Get started</button><button type="button" class="btn g" onClick=${enterDemo}>View sample</button><button type="button" class="btn g" onClick=${() => file.current.click()}>Import my data</button><input ref=${file} type="file" accept=".json,application/json" hidden onChange=${e => { const f = e.target.files[0]; e.target.value = ''; if (f) P.importFile(f, () => { if (!U.M.opt('started')) U.M.set('started', Date.now()); U.set({ view: 'day', date: st.today }); }); }} /></div></main>`;
}

/* ================= แอป ================= */
class Safe extends window.preact.Component {
  componentDidCatch(e) { console.error(e); this.setState({ e }); }
  render(p, s) { return s.e ? html`<main class="starter"><div><h1>Something went wrong</h1><p>เปิดหน้านี้ไม่ได้ แต่ข้อมูลยังอยู่ครบ ลองกลับไปหน้าวันนี้</p><button class="btn p" onClick=${() => { Object.assign(st, { view: 'day', date: Dt.today(), sheets: [], tool: null }); this.setState({ e: null }); }}>Back to today</button></div></main>` : p.children; }
}
function App() {
  const [, tick] = useState(0); useEffect(() => { const f = () => tick(n => n + 1); U.subs.add(f); f(); return () => U.subs.delete(f); }, []);
  look(); const under = st.sheets.length > 0;
  return html`<${Safe}><div id="shell" style="height:100%" inert=${under}>${!st.ready ? html`<div class="desk"><div class="wait"><p>Loading</p></div></div>` : !st.demo && !U.M.opt('started') ? html`<${Cover} />` : html`<${Book} />`}</div>
    ${st.sheets.map(s => { const C = Sheets[s.name]; return html`<${C} key=${s.id} id=${s.id} ...${s.props} />`; })}
    ${st.toast ? html`<div class="toast" role="status" key=${st.toast.id}><span>${st.toast.msg}</span>${st.toast.action ? html`<button type="button" onClick=${() => { const f = st.toast.fn; U.set({ toast: null }); f(); }}>${st.toast.action}</button>` : ''}</div>` : ''}<//>`;
}

/* ================= เล่มจริง / เล่มตัวอย่าง ================= */
let real = null, disk = null, sync = null, off = null; const dirty = new Set(); let saveT = 0;
function use(S) { if (off) off(); U.S = S; U.M = P.createModel(S); off = S.on(() => U.set({})); }
function enterDemo() { use(P.demo(st.today)); U.set({ demo: true, view: 'day', date: st.today, sheets: [], tool: null, sel: null }); toast('นี่คือตัวอย่าง ลองกดได้เลย ไม่มีอะไรถูกบันทึก'); }
function leaveDemo() { use(real); U.set({ demo: false, view: 'day', date: st.today, sheets: [], tool: null, sel: null, toast: null }); }
P.leaveDemo = leaveDemo;
P.wipe = () => { real.clear(); if (sync) sync.flush(); U.set({ view: 'day', date: st.today, sheets: [], tool: null, arg: null }); toast('Everything erased'); };
async function saveNow() { clearTimeout(saveT); const l = [...dirty]; dirty.clear(); for (const b of l) try { await disk.save(b, real.bucket(b)); } catch (e) { dirty.add(b); if (!st.full) { st.full = true; toast('บันทึกลงเครื่องไม่ได้ พื้นที่อาจเต็ม'); } } }

async function boot() {
  real = P.createStore(); use(real); disk = P.createDisk('jodjat'); render(html`<${App} />`, document.getElementById('app'));
  const hot = window.claude && window.claude.hot, back = d => { if (d && d.view) { st.view = d.view; st.date = d.date || st.date; st.tool = d.tool || null; st.arg = d.arg || null; if (d.demo) enterDemo(); if (d.add) { st.draft = d.add.draft; open('Add', d.add.props || {}); if (st.draft) st.draft.id = st.sheets[st.sheets.length - 1].id; } U.set({}); } };
  real.merge(await disk.load(), 'disk'); real.on((bs, src) => { if (src === 'disk') return; bs.forEach(b => dirty.add(b)); clearTimeout(saveT); saveT = setTimeout(saveNow, 350); }); P.timer.load();
  const started = !!U.M.opt('started');
  if (started) U.set({ ready: true });
  const useCap = n => window.claude && window.claude.use ? Promise.resolve(window.claude.use(n)).catch(() => null) : Promise.resolve(null);
  useCap('downloads').then(d => { U.caps.downloads = d; }); useCap('ui').then(d => { U.caps.ui = d; });
  const link = async () => {
    if (!window.claude) return; U.set({ sync: 'connecting' }); const [db, user] = await Promise.all([useCap('db'), useCap('user')]), id = db && user ? await user.id().catch(() => null) : null;
    if (!db || !id) return U.set({ sync: 'local' });
    sync = P.createSync({ store: real, db, id, onStatus: (s, e) => { if (s === 'error') toast('ซิงก์ไม่สำเร็จ ข้อมูลยังอยู่ในเครื่องนี้'); U.set({ sync: s }); if (e) console.warn('sync', s, e.code || e); } }); await sync.firstRead;
  };
  /* เครื่องใหม่: รอดูก่อนว่าบัญชีนี้มีเล่มอยู่แล้วไหม แต่ไม่รอนานเกินไป */
  const l = link(); if (!started) { await Promise.race([l, new Promise(ok => setTimeout(ok, 7000))]); U.set({ ready: true }); }
  if (hot && hot.snapshot) { hot.snapshot(() => ({ view: st.view, date: st.date, tool: st.tool, arg: st.arg, demo: st.demo, add: (s => s && { props: s.props, draft: st.draft })(st.sheets.find(s => s.name === 'Add')) })); if (hot.ready) hot.ready(back); else back(hot.data); }
}
/* ข้ามเที่ยงคืน กลับมาเปิด และปุ่มลัด */
function day() { const t = Dt.today(); if (t !== st.today) { const was = st.today; U.set(st.date === was ? { today: t, date: t, pick: null } : { today: t }); } }
let hm = F.hm(); setInterval(() => { day(); const n = F.hm(); if (n !== hm) { hm = n; if (!document.hidden && !P.drag.on) U.set({}); } }, 20000); document.addEventListener('visibilitychange', () => { if (document.hidden) { saveNow(); if (sync) sync.flush(); } else { day(); if (disk && !st.demo) disk.load().then(l => real.merge(l, 'disk')).catch(() => {}); } }); addEventListener('pagehide', () => { saveNow(); if (sync) sync.flush(); });
let ww = wide(); addEventListener('resize', () => { const w = wide(); if (w !== ww) { ww = w; U.set({}); } });
addEventListener('keydown', e => { if (e.altKey && /^Arrow(Up|Down)$/.test(e.key) && !st.sheets.length) { const row = e.target.closest && e.target.closest('[data-key]'); if (row && P.drag.nudge(row, e.key === 'ArrowUp' ? -1 : 1)) e.preventDefault(); return; } if (e.metaKey || e.ctrlKey || e.altKey || st.sheets.length || !st.ready || e.target.closest('input,textarea,select')) return; const k = e.key; if (k === 'ArrowRight') step(1); else if (k === 'ArrowLeft') step(-1); else if (k === 'n' || k === 'ื') { e.preventDefault(); open('Add', {}); } else if (k === '/' || k === 'ฝ') { e.preventDefault(); open('Find'); } else if (k === 't' || k === 'ะ') go({ view: 'day', date: st.today }); });
P.debug = { st, get real() { return real; }, get sync() { return sync; }, saveNow };
boot();
})();
