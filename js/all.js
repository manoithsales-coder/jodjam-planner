/* จดจำ — งานทั้งหมด: งานทั้งเล่มในหน้าเดียว กรองตามหมวดกับความสำคัญ และจัดทีละหลายเรื่อง
   ตัวกรองอยู่ใน st.arg เป็น "รหัสหมวด" ต่อท้าย "!" ถ้าเอาเฉพาะเรื่องสำคัญ */
(function () {
'use strict';
const P = window.P, Dt = P.dt, { html, useState, useEffect, U, st, F, ic, Seg, Head, Write, Tick, Meta, Tm, Row, Top, toast, act, go, open } = P.ui;
const LIM = 10, DONE = 40;
const flt = () => { const a = st.arg || ''; return { cat: a.replace(/!$/, '') || null, pri: a.endsWith('!') }; };
const sift = f => x => (!f.cat || x.t.cat === f.cat) && (!f.pri || x.t.pri || x.t.top);

/* แถวตอนกำลังเลือกหลายเรื่อง: แตะตรงไหนก็เลือก */
const PickRow = ({ x }) => { const on = st.sel.has(x.key), c = U.M.cat(x.t.cat); return html`<li class=${'row pk' + (on ? ' on' : '')} data-h=${c ? c.hue : 'grey'}><button type="button" role="checkbox" aria-checked=${on ? 'true' : 'false'} onClick=${() => { const s = new Set(st.sel); on ? s.delete(x.key) : s.add(x.key); U.set({ sel: s }); }}><i class="dot">${on ? ic('check', 16) : ''}</i><span class="bd"><span class="hand"><${Tm} x=${x} /><span class="tx">${x.t.title}</span></span><${Meta} t=${x.t} d=${x.d} ym=${x.ym} /></span>${c ? html`<span class="cl" data-h=${c.hue}>${c.name}</span>` : ''}</button></li>`; };

/* แถบล่างตอนเลือก: ทำทีเดียวกับทุกเรื่องที่เลือก */
function Bulk({ list }) {
  const M = U.M, l = list.filter(x => st.sel.has(x.key)), n = l.length, rep = l.some(x => x.rep), full = n === list.length;
  const each = (msg, f) => { U.set({ sel: null }); act(msg, () => l.forEach(f)); }, T = F.n(n, 'task'), day = d => each(`Moved ${T} to ${F.mid(d)}`, x => M.move(x.t, d, x.rep ? x.d : null));
  const B = (t, run, icon, cls = '') => html`<button type="button" class=${'chip ' + cls} disabled=${!n} onClick=${run}>${icon ? ic(icon, 17) : ''}${t}</button>`;
  return html`<div class="wzf bulk"><div class="bh"><b aria-live="polite">${n} selected</b><button type="button" class="lk" onClick=${() => U.set({ sel: new Set(full ? [] : list.map(x => x.key)) })}>${full ? 'Clear' : 'Select all'}</button><button type="button" class="lk" onClick=${() => U.set({ sel: null })}>Cancel</button></div>
    <div class="chips">${B('Today', () => day(st.today))}${B('Tomorrow', () => day(Dt.add(st.today, 1)))}${B('Pick date', () => open('Date', { title: `Move ${T} to`, on: d => d && day(d) }), 'calendar-blank')}${B('Category', () => open('PickCat', { on: c => each(`${T} updated`, x => U.S.put(x.t.id, 't', { cat: c })) }), 'tag')}${B('Mark done', () => each(`${T} done`, x => { if (!x.done) M.toggle(x.t, x.d || undefined); }), 'check')}${B('Delete', () => each(rep ? `Deleted ${T}. งานซ้ำข้ามเฉพาะครั้งนี้` : `Deleted ${T}`, x => x.rep ? M.skip(x.t, x.d) : U.S.del(x.t.id)), 'trash', 'bad')}</div></div>`;
}

function All() {
  const M = U.M, f = flt(), [tab, setTab] = useState('open'), [wide1, setWide] = useState({}), [n, setN] = useState(DONE), T = st.today, tm = Dt.add(T, 1), z = Dt.add(T, 7), cat = f.cat && M.cat(f.cat);
  useEffect(() => () => { if (st.sel) U.set({ sel: null }); }, []);
  const set = (c, p) => { U.set({ arg: (c || '') + (p ? '!' : '') || null, sel: null }); setN(DONE); }, g = M.agenda(T, U.fresh), ok = sift(f), cnt = {}; let pri = 0;
  for (const k in g) { g[k].forEach(x => { if (x.done) return; if (x.t.cat) cnt[x.t.cat] = (cnt[x.t.cat] || 0) + 1; if (x.t.pri || x.t.top) pri++; }); g[k] = g[k].filter(ok); }
  const list = Object.values(g).flat(), left = list.filter(x => !x.done).length;
  const lk = (t, run) => html`<button type="button" class="lk" onClick=${run}>${t}</button>`;
  const G = [
    ['late', 'Overdue', null, 1, l => lk('Move to today', () => P.bring(l, T))],
    ['now', 'Today', 'd:' + T, 0, l => { const q = l.filter(x => !x.done && !(x.rep && P.occurs(x.t, tm))); return q.length ? lk('Move to tomorrow', () => P.bring(q, tm, `Moved ${F.n(q.length, 'task')} to tomorrow`)) : ''; }],
    ['next', 'Tomorrow', 'd:' + tm, 0],
    ['week', 'Next 7 days', null, 1],
    ['later', 'Later', null, 1],
    ['month', 'Monthly to-do', null, 1],
    ['none', 'No date', 'i:', 0, () => lk('Open Inbox', () => go({ view: 'tools', tool: 'dump', arg: null }))]
  ];
  const Grp = ([k, t, zone, date, a]) => { const l = g[k], more = !wide1[k] && !st.sel && l.length > LIM + 2 ? l.length - LIM : 0; return l.length ? html`<section class="sec" key=${k} data-zone=${zone} data-cell=${zone ? '1' : null}><${Head} t=${t} sub=${l.filter(x => !x.done).length}>${a && !st.sel ? a(l.filter(x => !x.done)) : ''}</${Head}><ul>${(more ? l.slice(0, LIM) : l).map(x => st.sel ? html`<${PickRow} key=${x.key} x=${x} />` : html`<${Row} key=${x.key} x=${x} date=${date} />`)}</ul>${more ? html`<button type="button" class="fold" onClick=${() => setWide(Object.assign({}, wide1, { [k]: 1 }))}>${ic('caret-down', 16)}Show ${more} more</button>` : ''}</section>` : null; };
  const log = tab === 'done' ? M.log().filter(ok) : [], shown = log.slice(0, n), hd = d => d ? (Dt.diff(d, T) < 2 && d <= T ? F.rel(d) : F.d(d)) : 'No date';
  return html`<${Top} id="all" sub=${`${cat ? cat.name + ': ' : ''}${left ? `${left} to do` : 'All clear'}`} />
    <section class="sec"><div class="more2 top"><${Seg} v=${tab} on=${v => { setTab(v); U.set({ sel: null }); }} items=${[['open', 'To do'], ['done', 'Done']]} label="Status" />${tab === 'open' && left > 1 && !st.sel ? lk('Select', () => U.set({ sel: new Set() })) : ''}</div>
      <div class="chips flt" role="group" aria-label="Filter"><button type="button" class="chip sm" data-h="yellow" aria-pressed=${f.pri ? 'true' : 'false'} onClick=${() => set(f.cat, !f.pri)}>${ic('flag', 16)}Important${pri && tab === 'open' ? html`<small>${pri}</small>` : ''}</button>${M.cats().map(c => html`<button type="button" key=${c.id} class="chip sm" data-h=${c.hue} aria-pressed=${f.cat === c.id ? 'true' : 'false'} onClick=${() => set(f.cat === c.id ? null : c.id, f.pri)}>${c.name}${cnt[c.id] && tab === 'open' ? html`<small>${cnt[c.id]}</small>` : ''}</button>`)}<button type="button" class="chip sm" aria-label="New category" onClick=${() => open('Cat', { on: c => c && set(c, f.pri) })}>${ic('plus', 16)}</button></div>
      ${tab === 'open' && !st.sel ? html`<${Write} key=${'all' + (f.cat || '')} box ph=${cat ? `Add a task to ${cat.name}` : 'Add a task'} onAdd=${(t, p) => { const more = {}; if (f.cat) more.cat = f.cat; if (f.pri) more.pri = 1; const id = P.jot(t, p, more), x = U.S.get(id); if (x && !x.date) toast('Added without a date', 'Undo', () => U.S.del(id)); }} />` : ''}
      ${cat && !st.sel ? html`<div class="more2">${lk('Edit category', () => open('Cat', { cid: cat.id, on: c => { if (!c) set(null, f.pri); } }))}</div>` : ''}</section>
    ${tab === 'open' ? html`${G.map(Grp)}${list.length ? '' : html`<p class="none">${f.cat || f.pri ? 'Nothing here' : 'All clear'}</p>`}${st.sel ? html`<${Bulk} list=${list.filter(x => !x.done)} />` : ''}`
      : html`${shown.length ? '' : html`<p class="none">No completed tasks yet</p>`}${[...new Set(shown.map(x => x.w))].map(w => html`<section class="sec" key=${w}><${Head} t=${hd(w)} sub=${log.filter(x => x.w === w).length} /><ul>${shown.filter(x => x.w === w).map(x => html`<${Row} key=${x.key} x=${x} still date=${x.d !== w} />`)}</ul></section>`)}${log.length > n ? html`<button type="button" class="btn w" style="margin-top:14px" onClick=${() => setN(n + 80)}>Load more (${log.length - n})</button>` : ''}`}`;
}
P.TOOLMAP.all = All;
})();
