/* จดจำ — หน้า วัน / สัปดาห์ / เดือน / ปี
   แต่ละหน้าคืนสองส่วน [ซ้าย, ขวา] มือถือวางต่อกัน จอกว้างวางเป็นสมุดกางสองหน้า */
(function () {
'use strict';
const P = window.P, Dt = P.dt, { html, U, st, F, ic, Raw, Stk, Mood, mvars, Tick, Circ, Seg, Bar, Head, Area, Line, Write, toast, act, go, open, calm, wide } = P.ui;

const ws = () => +U.M.opt('ws');

/* ================= งานหนึ่งแถว ================= */
function party() {
  if (calm()) return; const b = document.createElement('div'); b.setAttribute('aria-hidden', 'true'); b.style.cssText = 'position:fixed;inset:0;z-index:30;pointer-events:none;overflow:hidden'; document.body.append(b);
  const cs = Object.values(P.hues).map(v => v[0]);
  for (let i = 0; i < 34; i++) {
    const s = document.createElement('i'), z = 8 + Math.random() * 9, x = 50 + (Math.random() - .5) * 30; s.style.cssText = `position:absolute;left:${x}%;top:62%;width:${z}px;height:${z * (Math.random() < .5 ? 1 : .5)}px;background:${cs[i % cs.length]};border-radius:${i % 3 ? 2 : 50}px`; b.append(s);
    const dx = (Math.random() - .5) * innerWidth * .9, up = -innerHeight * (.25 + Math.random() * .35); s.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx * .7}px,${up}px) rotate(${200 + i * 30}deg)`, opacity: 1, offset: .45, easing: 'ease-in' }, { transform: `translate(${dx}px,${innerHeight * .3}px) rotate(${600 + i * 40}deg)`, opacity: 0 }], { duration: 1100 + Math.random() * 600, easing: 'cubic-bezier(.1,.7,.4,1)', fill: 'both' });
  }
  setTimeout(() => b.remove(), 1900);
}
function tick(x) {
  let on; if (!x.done) U.hold(x.key || (x.t.rep ? x.t.id + '@' + x.d : x.t.id)); const undo = U.S.tx(() => { on = U.M.toggle(x.t, x.d); }), back = () => { undo(); toast('Undone'); };
  if (!on) return;
  const all = x.d ? U.M.tasksOn(x.d) : []; const full = x.d === st.today && all.length > 2 && all.every(y => y.done);
  if (full) party();
  if (x.t.amt) toast(`${F.thb(x.t.amt)} added to expenses`, 'Undo', back); else if (full) toast('All done for today');
}
const Meta = ({ t, d, ym }) => { const o = [], sub = t.sub || []; if (t.rep) o.push(html`<span>${ic('repeat', 14)}${P.repText(t.rep)}</span>`); if (sub.length) o.push(html`<span>${ic('list-checks', 14)}${sub.filter(s => s.d).length}/${sub.length}</span>`); if (t.amt) o.push(html`<span>${ic('coins*', 14)}${F.thb(t.amt)}</span>`); if (t.pl) o.push(html`<span>${ic('flag-pennant*', 14)}Year plan</span>`); if (t.goal && U.S.get(t.goal[0])) o.push(html`<span>${ic('target*', 14)}${U.S.get(t.goal[0]).name}</span>`); if (t.note) o.push(html`<span>${ic('note-pencil*', 14)}Note</span>`); if (d || ym) o.unshift(html`<span>${ic('calendar-blank', 14)}${d ? F.soon(d) : F.ym(ym)}</span>`); return o.length ? html`<span class="meta">${o}</span>` : null; };
/* ป้ายหมวดท้ายแถว: แตะแล้วดูงานหมวดนั้นทั้งเล่ม */
const Label = ({ id }) => { const c = U.M.cat(id); return c ? html`<button type="button" class="cl" data-h=${c.hue} aria-label=${`${c.name}, view all tasks in this category`} onClick=${() => go({ view: 'tools', tool: 'all', arg: c.id })}>${c.name}</button>` : null; };
/* เวลา: เลยแล้วยังไม่เสร็จเป็นสีแดง */
const Tm = ({ x, end }) => { const { t, d, done } = x; if (!t.time) return null; const lt = !done && d === st.today && t.time < F.hm(); return html`<b class=${'tm' + (lt ? ' lt' : '')}>${end ? F.time(t.time, t.dur) : t.time}${lt ? html`<span class="vh"> late</span>` : ''}</b>`; };
/* แถวที่กดค้างแล้วลากได้ (ดู drag.js) */
const grab = x => ({ 'data-key': x.key, 'data-fix': x.t.time || U.settled(x) ? '1' : null });
/* เรื่องที่เสร็จแล้วลงไปอยู่ล่างสุดเหมือนกันทุกหน้า */
const sink = l => [...l.filter(x => !U.settled(x)), ...l.filter(U.settled)];
function Row({ x, date, still }) {
  const { t, d, done } = x;
  return html`<li ...${still ? {} : grab(x)} class=${'row' + (done ? ' done' : '') + (t.pri ? ' pri' : '')} data-h=${(U.M.cat(t.cat) || {}).hue || 'grey'}>
    <${Tick} on=${done} label=${(done ? 'Mark not done: ' : 'Mark done: ') + t.title} onTap=${() => tick(x)} />
    <button type="button" class="bd" onClick=${() => open('Task', { tid: t.id, d })}><span class="hand"><${Tm} x=${x} end /><span class="tx">${t.title}</span></span>${t.pri ? html`<span class="vh"> important</span>` : ''}<${Meta} t=${t} d=${date ? d : null} ym=${date ? x.ym : null} /></button><${Label} id=${t.cat} /></li>`;
}
/* ย้ายหลายเรื่องไปวันเดียวกัน (งานซ้ำย้ายเฉพาะครั้งนั้น) */
P.bring = (l, to, msg) => act(msg || `Moved ${F.n(l.length, 'task')} to today`, () => l.forEach(x => U.M.move(x.t, to, x.rep ? x.d : null)));
/* จดงานใหม่จากบรรทัดที่เขียน */
function jot(text, p, more = {}) {
  const f = Object.assign({ title: text }, more); if (p) { f.title = p.title; if (p.time) f.time = p.time; if (p.dur) f.dur = p.dur; if (p.cat) f.cat = p.cat; if (p.pri) f.pri = 1; if (p.rep) f.rep = p.rep; if (p.amt) f.amt = p.amt; if (p.date) { f.date = p.date; delete f.ym; } }
  if (f.top && f.date !== more.date) delete f.top;
  const id = act(null, () => U.M.addTask(f)); if (f.date && f.date !== more.date) toast(`Added to ${F.mid(f.date)}`, 'View', () => go({ view: 'day', date: f.date })); return id;
}
P.jot = jot; P.tick = tick;

/* ================= หน้าวัน ================= */
function Hours({ d, list }) {
  const timed = list.filter(x => x.t.time).map(x => { const a = P.mins(x.t.time); return { x, a, b: a + Math.max(x.t.dur || 30, 30) }; }); const from = Math.min(6, ...timed.map(e => Math.floor(e.a / 60))), to = Math.max(22, ...timed.map(e => Math.ceil(Math.min(e.b, 1440) / 60))), H = 52;
  /* วางงานที่เวลาชนกันเป็นคอลัมน์ */
  const cols = []; timed.forEach(e => { let i = cols.findIndex(c => c <= e.a); if (i < 0) { i = cols.length; cols.push(0); } cols[i] = e.b; e.i = i; }); timed.forEach(e => { e.n = Math.max(...timed.filter(o => o.a < e.b && o.b > e.a).map(o => o.i)) + 1; });
  const n = new Date(), nowY = d === st.today ? (n.getHours() * 60 + n.getMinutes() - from * 60) / 60 * H : -1;
  const un = list.filter(x => !x.t.time);
  return html`${un.length ? html`<p class="hint">งานที่ยังไม่ได้ใส่เวลา แตะเพื่อใส่</p><div class="untm">${un.map(x => html`<button type="button" key=${x.key} class=${'qt' + (x.done ? ' done' : '')} data-h=${(U.M.cat(x.t.cat) || {}).hue || 'grey'} onClick=${() => open('Task', { tid: x.t.id, d })}>${x.t.title}</button>`)}</div>` : ''}<div class="hours">${Array.from({ length: to - from }, (_, i) => from + i).map(hh => html`<button type="button" key=${hh} class="hr" aria-label=${`Add task at ${Dt.pad(hh)}:00`} onClick=${() => open('Add', { date: d, time: Dt.pad(hh) + ':00' })}><span>${Dt.pad(hh)}:00</span><i></i></button>`)}
    ${timed.map(e => html`<button type="button" key=${e.x.key} class=${'ev' + (e.b - e.a < 60 ? ' sh' : '') + (e.x.done ? ' done' : '')} data-h=${(U.M.cat(e.x.t.cat) || {}).hue || 'grey'} style=${`top:${(e.a - from * 60) / 60 * H + 1}px;height:${(Math.min(e.b, 1440) - e.a) / 60 * H - 2}px;left:calc(44px + (100% - 44px)*${e.i / e.n});width:calc((100% - 44px)/${e.n} - 2px)`} onClick=${() => open('Task', { tid: e.x.t.id, d })}><span class="hand">${e.x.t.title}</span></button>`)}
    ${nowY > 0 && nowY < (to - from) * H ? html`<div class="hnow" style=${`top:${nowY}px`}></div>` : ''}</div>`;
}
function Strip({ d }) {
  return html`<nav class="strip" aria-label="This week">${Dt.week(d, ws()).map(x => { const l = U.M.tasksOn(x), left = l.filter(t => !t.done).length; return html`<button type="button" key=${x} data-zone=${'d:' + x} data-cell="1" data-h=${P.dayHue(Dt.dow(x))} aria-current=${x === d ? 'date' : null} onClick=${() => go({ date: x })}><span class="w">${Dt.w[Dt.dow(x)]}</span><span class="d">${Dt.day(x)}${x === st.today ? html`<${Circ} />` : ''}</span><span class="vh"> ${F.dl(x)}${l.length ? `, ${F.n(l.length, 'task')}` : ''}</span><span class="p">${l.length ? Array.from({ length: Math.min(3, l.length) }, (_, i) => html`<i class=${i >= Math.min(left, 3) ? 'o' : ''}></i>`) : ''}</span></button>`; })}</nav>`;
}
function Late({ d }) {
  const l = U.M.overdue(st.today); if (d !== st.today || !l.length) return null;
  return html`<div class="stickynote one"><b>${l.length} overdue</b><button type="button" onClick=${() => open('Late')}>View<span class="vh"> overdue</span></button><button type="button" class="p" onClick=${() => P.bring(l, st.today)}>Move to today</button></div>`;
}
function HabitWeek({ d }) {
  const M = U.M, wk = Dt.week(d, ws()), hs = M.habits().filter(h => (!h.from || h.from <= wk[6]) && (!h.to || h.to >= wk[0])), later = M.habits().filter(h => h.from > wk[6]);
  if (!hs.length) return html`<p class="none">${later.length ? `${F.n(later.length, 'habit')} starting ${F.d(later[0].from)}` : 'เลือกนิสัยที่อยากทำ แล้วติ๊กทุกวันได้ที่หน้านี้'}</p><button type="button" class="btn s" onClick=${() => open('Pick')}>${ic('plus', 18)}Choose habits</button>`;
  return html`<table class="hab"><thead><tr><th><span class="vh">Habit</span></th>${wk.map(x => html`<th key=${x} class=${x === d ? 't' : ''}><span aria-hidden="true">${Dt.w[Dt.dow(x)][0]}</span><span class="vh">${Dt.W[Dt.dow(x)]}</span></th>`)}</tr></thead><tbody>${hs.map(h => html`<tr key=${h.id} data-h=${h.hue}><td><button type="button" class="nm" onClick=${() => open('Habit', { hid: h.id })}>${ic(h.icon)}<span class="tx2"><span>${P.hname(h)}</span>${h.cue && !h.bad ? html`<small>หลัง${h.cue}</small>` : h.bad && h.mini ? html`<small>${h.mini}</small>` : ''}</span></button></td>${wk.map(x => { const g = h.goal || 1, v = M.hval(h, x), ok = v >= g, mi = !ok && M.mini(h, x), due = M.due(h, x), fut = x > st.today; return html`<td key=${x} class=${x === d ? 't' : ''}><button type="button" disabled=${fut || !due} class=${'cell' + (ok ? ' ok' : mi ? ' mi' : '') + (due ? '' : ' na')} aria-label=${`${P.hname(h)} ${F.d(x)} ${!due ? 'not scheduled' : mi ? '2-minute version' : `${v} of ${g}${h.unit ? ' ' + h.unit : ''}`}`} onClick=${() => tapHabit(h, x)}>${!due ? '–' : ok || mi ? ic('check', 17) : v ? html`<i class="fl" style=${`height:${v / g * 100}%`}></i><b>${v}</b>` : ''}</button></td>`; })}</tr>`)}</tbody></table>${later.length ? html`<p class="hint">${F.n(later.length, 'more habit')} starting ${F.d(later[0].from)}</p>` : ''}<${Short} d=${d} />`;
}
/* วันที่ไม่ไหว: ทำแบบ 2 นาทีก็ยังนับ และเตือนไม่ให้พลาดสองครั้งติด */
function Short({ d }) {
  const M = U.M; if (d !== st.today) return null; const open1 = M.habits().filter(h => !h.bad && M.due(h, d) && !M.kept(h, d)), miss = open1.filter(h => M.slip(h, d)), l = [...miss, ...open1.filter(h => !miss.includes(h) && P.mini(h))].slice(0, 4); if (!l.length) return null;
  return html`<div class=${'short' + (miss.length ? ' hot' : '')}><p>${miss.length ? html`<b>Missed last time: ${miss[0].name}${miss.length > 1 ? ` +${miss.length - 1}` : ''}</b>วันนี้เริ่มใหม่ได้ ทำแค่นี้ก็นับ` : 'วันไหนไม่มีเวลา ทำแค่นี้ก็ยังนับ'}</p><div class="chips">${l.map(h => html`<button type="button" key=${h.id} class="chip" data-h=${h.hue} aria-label=${`${h.name}, 2-minute version: ${P.mini(h)}`} onClick=${() => act('Counted as 2-minute version', () => M.setMini(h, d, 1))}>${ic(h.icon, 16)}${P.mini(h) || h.name + ' (2 min)'}</button>`)}</div></div>`;
}
function tapHabit(h, x) {
  const M = U.M, was = M.hdone(h, x), full = M.score(x) === 1; let v; const undo = U.S.tx(() => { v = M.tapHabit(h, x); });
  if (was && (h.goal || 1) > 1) return toast(`Cleared ${h.name}`, 'Undo', undo);
  if (v < (h.goal || 1) || x !== st.today) return;
  const n = M.streak(h, x), c = M.count(h);
  if (h.prize && h.pn && c % h.pn === 0) { party(); return toast(`${P.hname(h)}: ${c} days! Reward: ${h.prize}`); }
  if (n > 0 && n % 7 === 0) { party(); return toast(`${P.hname(h)}: ${n}-day streak`); }
  if (!full && M.score(x) === 1 && M.habits().filter(q => M.due(q, x)).length > 1) { party(); toast('All habits done, +1% today'); }
}
P.tapHabit = tapHabit;
/* ช่วงปลายปีถึงมกราคม: ชวนวางแผนปี */
function NewYear({ d }) {
  const M = U.M, y = M.planYear(d), p = M.plan(y), md = d.slice(5); if (d !== st.today || p.sd || (md > '01-31' && md < '12-01') || +M.opt('noplan') === +y || M.overdue(d).length) return null;
  return html`<div class="stickynote"><b>${p.at ? `Your ${F.y(y)} plan is not finished yet` : `Ready to plan ${F.y(y)}?`}</b><button type="button" onClick=${() => { M.set('noplan', +y); toast('Hidden. Open it anytime in Tools'); }}>Later</button><button type="button" class="p" onClick=${() => go({ view: 'tools', tool: 'plan', arg: y + '/' + (p.at || 'start') })}>${p.at ? 'Continue' : `Plan ${F.y(y)}`}</button></div>`;
}
const Moods = ({ d }) => { const v = U.M.day(d).mood || 0; return html`<div class=${'moods' + (v ? ' has' : '')} role="group" aria-label="Mood">${[1, 2, 3, 4, 5].map(n => html`<button type="button" key=${n} aria-pressed=${v === n ? 'true' : 'false'} onClick=${() => U.M.setDay(d, { mood: v === n ? null : n })}><${Mood} n=${n} />${P.moodName[n]}</button>`)}</div>`; };

function Day() {
  const M = U.M, d = st.date, day = M.day(d), all = M.tasksOn(d), top = all.filter(x => x.t.top), rest = all.filter(x => !x.t.top), done = all.filter(x => x.done).length, tags = M.tags(d), past = d < st.today, todo = rest.filter(x => !U.settled(x)), over = rest.filter(U.settled), fold = !!M.opt('fold'), loose = M.inbox().filter(t => !t.done).length;
  const left = html`<div class="field dayhead" data-h=${P.dayHue(Dt.dow(d))}>
      <div class="n" aria-hidden="true">${Dt.day(d)}</div><div><h1>${Dt.W[Dt.dow(d)]}</h1><p class="my"><span class="vh">${Dt.day(d)} </span>${F.ym(Dt.ym(d))} <span class="tag rel">${F.rel(d)}</span></p></div>
      <div class="stks">${(day.stk || []).map(s => html`<button type="button" key=${s} aria-label=${'Sticker: ' + P.stickers[s].n + ', tap to change'} onClick=${() => open('Stick', { d })}><${Stk} id=${s} /></button>`)}${(day.stk || []).length < 3 ? html`<button type="button" class="add" aria-label="Add sticker" onClick=${() => open('Stick', { d })}>${ic('sticker', 21)}</button>` : ''}</div>
      ${tags.length ? html`<div class="tags">${tags.map(t => html`<span class=${'tag' + (t.off ? ' off' : '')}>${t.key ? ic(t.key.type === 'b' ? 'cake*' : 'star*', 15) : ''}${t.n}</span>`)}</div>` : ''}</div>
    <${Strip} d=${d} /><${Late} d=${d} /><${NewYear} d=${d} />
    <section class="sec" data-zone=${'t:' + d}><${Head} t="Top 3" sub="Most important" />
      ${top.map((x, i) => html`<div key=${x.key} data-key=${x.key} data-fix=${x.t.time ? '1' : null} class=${'big' + (x.done ? ' done' : '')}><span class="n" aria-hidden="true">${i + 1}</span><${Tick} on=${x.done} label=${'Mark done: ' + x.t.title} onTap=${() => tick(x)} /><button type="button" class="bd" onClick=${() => open('Task', { tid: x.t.id, d })}><span class="hand"><${Tm} x=${x} end /><span class="tx">${x.t.title}</span></span></button></div>`)}
      ${top.length < 3 ? html`<div class="big" key=${'w' + d}><span class="n" aria-hidden="true">${top.length + 1}</span><${Write} ph=${top.length ? 'Add another' : 'Most important task'} day=${d} max=${3 - top.length} onAdd=${(t, p, over) => jot(t, p, over ? { date: d } : { date: d, top: 1 })} /></div>` : ''}</section>
    <section class="sec" data-zone=${'d:' + d}><${Head} t="To-do" sub=${all.length ? `${done}/${all.length} done` : ''}><${Seg} v=${st.mode} on=${m => U.set({ mode: m })} items=${[['list', 'List'], ['time', 'Time']]} label="View" /></${Head}>
      ${st.mode === 'time' ? html`<${Hours} d=${d} list=${all} />` : html`<ul>${todo.map(x => html`<${Row} key=${x.key} x=${x} />`)}</ul>${!M.opt('tip') && todo.filter(x => !x.t.time).length > 2 ? html`<p class="hint">กดค้างที่งานแล้วลากเพื่อเรียงลำดับ หรือวางบนวันอื่นด้านบน <button type="button" class="lk" onClick=${() => M.set('tip', 1)}>Got it</button></p>` : ''}<${Write} key=${'a' + d} box ph="Add a task" day=${d} onAdd=${(t, p) => jot(t, p, { date: d })} />
        ${over.length ? html`<button type="button" class="fold" aria-expanded=${fold ? 'false' : 'true'} onClick=${() => M.set('fold', fold ? 0 : 1)}>${ic(fold ? 'caret-right' : 'caret-down', 16)}Done ${over.length}</button>${fold ? '' : html`<ul>${over.map(x => html`<${Row} key=${x.key} x=${x} />`)}</ul>`}` : ''}`}
      <div class="more2"><button type="button" class="lk" onClick=${() => go({ view: 'tools', tool: 'all', arg: null })}>All tasks</button>${loose ? html`<button type="button" class="lk" onClick=${() => go({ view: 'tools', tool: 'dump', arg: null })}>${loose} without a date</button>` : ''}</div></section>`;
  const right = html`<section class="sec"><${Head} t="Habits">${M.score(d) === null ? '' : html`<button type="button" class="chip sm up" data-h="teal" aria-label=${`+${F.pc(M.score(d))} today, open 1% better`} onClick=${() => go({ view: 'tools', tool: 'grow' })}>${ic('trend-up', 15)}+${F.pc(M.score(d))}</button>`}${M.habits().length ? html`<button type="button" class="lk" onClick=${() => go({ view: 'tools', tool: 'habit' })}>See month</button>` : ''}</${Head}><${HabitWeek} d=${d} /></section>
    <section class="sec"><${Head} t="Mood" /><${Moods} d=${d} /></section>
    <section class="sec"><${Head} t="Notes" /><${Area} key=${'n' + d} value=${day.note} save=${v => M.setDay(d, { note: v || null })} cls="hand ruled" placeholder="วันนี้เป็นยังไงบ้าง เขียนได้เลย" aria-label="Daily notes" /></section>
    <section class="sec"><${Head} t="Focus" sub=${day.fo ? F.dur(day.fo) : ''}><button type="button" class="btn s" onClick=${() => go({ view: 'tools', tool: 'focus' })}>${ic('timer*', 18)}${st.timer ? 'Running' : 'Start timer'}</button></${Head}>${day.fo ? '' : html`<p class="none">No focus time yet</p>`}</section>`;
  return [left, right];
}

/* ================= หน้าสัปดาห์ ================= */
function WDay({ d }) {
  const l = sink(U.M.tasksOn(d)), tags = U.M.tags(d), stk = (U.M.day(d).stk || [])[0];
  return html`<section data-zone=${'d:' + d} data-mix="1" class=${'wday' + (d === st.today ? ' now' : '')} data-h=${P.dayHue(Dt.dow(d))} aria-label=${F.dl(d)}><button type="button" class="dd" onClick=${() => go({ view: 'day', date: d })}><span>${Dt.w[Dt.dow(d)]}</span><b>${Dt.day(d)}</b><span class="vh"> open ${F.dl(d)}</span>${stk ? html`<${Stk} id=${stk} />` : ''}</button>
    <div>${tags.length ? html`<div class="tags">${tags.map(t => html`<span class=${'tag' + (t.off ? ' off' : '')}>${t.n}</span>`)}</div>` : ''}<ul>${l.map(x => html`<li key=${x.key} ...${grab(x)} class=${(x.done ? 'done' : '') + (x.t.pri || x.t.top ? ' pri' : '')}><${Tick} on=${x.done} label=${'Mark done: ' + x.t.title} onTap=${() => tick(x)} /><button type="button" class="bd" onClick=${() => open('Task', { tid: x.t.id, d })}><span class="hand"><${Tm} x=${x} /><span class="tx">${x.t.title}</span></span></button></li>`)}</ul></div>
    <button type="button" class="ad" aria-label=${'Add to ' + F.dl(d)} onClick=${() => open('Add', { date: d })}>${ic('plus', 20)}</button></section>`;
}
function Week() {
  const M = U.M, wk = Dt.week(st.date, ws()), a = wk[0], z = wk[6], on = wk.flatMap(d => M.tasksOn(d)), done = on.filter(x => x.done).length, same = Dt.ym(a) === Dt.ym(z), nid = 'n:' + a, cut = wide() ? 4 : 7;
  const head = html`<div class="field wkhead" data-h="teal"><div class="n" aria-hidden="true">${Dt.day(a)}–${Dt.day(z)}</div><h1><span class="vh">${Dt.day(a)} to ${Dt.day(z)} </span>${same ? F.ym(Dt.ym(a)) : `${Dt.M[Dt.mi(a)]} – ${F.ym(Dt.ym(z))}`}</h1>${on.length ? html`<div class="meter" role="img" aria-label=${`${done} of ${on.length} done`}><i style=${`width:${done / on.length * 100}%`}></i></div><p style="font-weight:600;font-size:15px;margin-top:5px">${done} of ${on.length} done</p>` : ''}</div>`;
  const note = html`<section class="sec"><${Head} t="Week notes" /><${Area} key=${nid} value=${(U.S.get(nid) || {}).text} save=${v => U.S.put(nid, 'n', { text: v || null })} cls="hand ruled" placeholder="สัปดาห์นี้อยากทำอะไรบ้าง" aria-label="Week notes" /></section>`;
  const days = l => html`<div class="wdays">${l.map(d => html`<${WDay} key=${d} d=${d} />`)}</div>`;
  return [html`${head}${days(wk.slice(0, cut))}`, html`${cut < 7 ? days(wk.slice(cut)) : ''}${note}`];
}

/* ================= หน้าเดือน ================= */
function Cal({ ym, sel, onPick }) {
  const M = U.M, w0 = ws(), rows = Dt.grid(ym, w0);
  return html`<table class="cal"><thead><tr>${[0, 1, 2, 3, 4, 5, 6].map(i => { const w = (i + w0) % 7; return html`<th key=${w} data-h=${P.dayHue(w)}><span><span class="vh">${Dt.W[w]}</span><span aria-hidden="true">${Dt.w[w]}</span></span></th>`; })}</tr></thead><tbody>${rows.map(r => html`<tr key=${r[0]}>${r.map(d => {
    const out = Dt.ym(d) !== ym, l = out ? [] : sink(M.tasksOn(d)), day = M.day(d), tags = M.tags(d), off = Dt.dow(d) === 0 || M.isOff(d), max = 3, stk = !out && (day.stk || [])[0], key = tags.some(t => t.key);
    return html`<td key=${d} class=${(out ? 'out ' : '') + (off && !out ? 'off' : '')}><button type="button" data-d=${d} data-zone=${'d:' + d} data-cell="1" aria-pressed=${d === sel ? 'true' : 'false'} onClick=${() => onPick(d)}><span class="d">${Dt.day(d)}${d === st.today ? html`<${Circ} />` : ''}</span><span class="vh"> ${F.dl(d)}${tags.length ? ' ' + tags.map(t => t.n).join(' ') : ''}${l.length ? `, ${F.n(l.length, 'task')}` : ''}</span><span class="ms">${l.slice(0, max).map(x => html`<i key=${x.key} class=${x.done ? 'x' : ''} data-h=${(M.cat(x.t.cat) || {}).hue || 'grey'}><span class="tt">${x.t.title}</span></i>`)}${l.length > max && !stk ? html`<em>+${l.length - max}</em>` : ''}</span>${stk ? html`<${Stk} id=${stk} />` : key && !out ? html`<span class="ky">${ic('star*', 14)}</span>` : ''}</button></td>`; })}</tr>`)}</tbody></table>`;
}
function DayBox({ d }) {
  const M = U.M, l = sink(M.tasksOn(d)), tags = M.tags(d);
  return html`<section class="daybox" aria-live="polite" data-zone=${'d:' + d} data-mix="1"><header><h2>${F.d(d)}</h2><button type="button" class="lk" onClick=${() => go({ view: 'day', date: d })}>Open day${ic('caret-right', 16)}</button></header>${tags.length ? html`<div class="tags" style="margin-bottom:4px">${tags.map(t => html`<span class=${'tag' + (t.off ? ' off' : '')}>${t.n}</span>`)}</div>` : ''}<ul>${l.map(x => html`<${Row} key=${x.key} x=${x} />`)}</ul><${Write} key=${'b' + d} box ph="Add a task" day=${d} onAdd=${(t, p) => jot(t, p, { date: d })} /></section>`;
}
function HabitMonth({ ym }) {
  const M = U.M, hs = M.habits().filter(h => !h.from || h.from <= Dt.clamp(ym, 31)), n = Dt.dim(ym);
  return html`<div class="hgrid">${hs.map(h => { const r = M.rate(h, ym + '-01', Dt.clamp(ym, 31), st.today); return html`<div key=${h.id} data-h=${h.hue}><span>${P.hname(h)}</span><span class="ds" role="img" aria-label=${`${r.a} of ${r.b} days`}>${Array.from({ length: n }, (_, i) => { const d = ym + '-' + Dt.pad(i + 1), v = M.hval(h, d), g = h.goal || 1; return html`<i key=${i} class=${v >= g ? 'ok' : v || M.mini(h, d) ? 'half' : d > st.today || !M.due(h, d) ? 'na' : ''}></i>`; })}</span><b>${r.b ? Math.round(r.a / r.b * 100) + '%' : '–'}</b></div>`; })}</div>`;
}
function Month() {
  const M = U.M, ym = Dt.ym(st.date), mi = +ym.slice(5) - 1, sel = st.pick && Dt.ym(st.pick) === ym ? st.pick : st.date, mt = sink(M.monthTasks(ym).map(t => ({ t, key: t.id, done: !!t.done }))), nid = 'n:' + ym, s = M.span(ym + '-01', Dt.clamp(ym, 31), st.today), mo = M.money(ym);
  const pick = d => Dt.ym(d) === ym ? U.set({ pick: d, date: d }) : go({ date: d });
  const left = html`<div class="mhead" style=${`color:${P.monthC(mi).i}`}><${Raw} s=${P.monthArt(mi)} /><div class="tt"><h1>${Dt.M[mi]}</h1><p class="y">${F.y(ym.slice(0, 4))}</p></div></div><${Cal} ym=${ym} sel=${sel} onPick=${pick} /><${DayBox} d=${sel} />`;
  const right = html`<section class="sec" data-zone=${'m:' + ym}><${Head} t="Monthly to-do" sub=${mt.length ? `${mt.filter(x => x.done).length}/${mt.length}` : ''} /><ul>${mt.map(x => html`<${Row} key=${x.key} x=${x} />`)}</ul><${Write} key=${'m' + ym} box ph="Add without a date" onAdd=${(t, p) => jot(t, p, { ym })} /></section>
    ${M.habits().length ? html`<section class="sec"><${Head} t="Habits"><button type="button" class="lk" onClick=${() => go({ view: 'tools', tool: 'habit' })}>Details</button></${Head}><${HabitMonth} ym=${ym} /></section>` : ''}
    <section class="sec"><${Head} t="Progress"><button type="button" class="lk" onClick=${() => go({ view: 'tools', tool: 'review' })}>Review</button></${Head}><div class="stat"><div><b>${s.done}</b>Tasks done</div><div><b>${F.dur(s.focus)}</b>Focus time</div><div><b>${F.thb(mo.exp)}</b>Spent</div></div></section>
    <section class="sec"><${Head} t="Month notes" /><${Area} key=${nid} value=${(U.S.get(nid) || {}).text} save=${v => U.S.put(nid, 'n', { text: v || null })} cls="hand ruled" placeholder="เดือนนี้มีอะไรที่อยากบันทึกไว้" aria-label="Month notes" /></section>`;
  return [left, right];
}

/* ================= หน้าปี ================= */
const LAY = [['done', 'Tasks'], ['mood', 'Mood'], ['habit', 'Habits']];
function Mini({ y, m, kind }) {
  const M = U.M, ym = y + '-' + Dt.pad(m + 1), n = Dt.dim(ym), lead = (Dt.dow(ym + '-01') - ws() + 7) % 7; let c = 0;
  const cells = Array.from({ length: n }, (_, i) => { const d = ym + '-' + Dt.pad(i + 1), fut = d > st.today, v = fut ? 0 : M.layer(kind, d); if (v) c++; return html`<i key=${i} class=${(fut ? 'f' : v ? (kind === 'mood' ? 'm' : 'v') + v : '') + (d === st.today ? ' now' : '')} style=${i ? '' : `grid-column:${lead + 1}`}></i>`; });
  return html`<button type="button" class="mini" style=${mvars(m)} onClick=${() => go({ view: 'month', date: ym === Dt.ym(st.today) ? st.today : ym + '-01' })}><span class="mt">${Dt.m[m]}<span class="vh"> ${F.ym(ym)} ${F.n(c, 'day')} with data, open month</span></span><span class="g">${cells}</span></button>`;
}
function Goal1({ g }) { const v = U.M.prog(g); return html`<button type="button" class="item" style="display:block;width:100%;text-align:left" onClick=${() => go({ view: 'tools', tool: 'goal' })}><span class="hd"><span class="hand" style="flex:1">${g.name}</span><b>${Math.round(v * 100)}%</b></span><${Bar} v=${v} h=${g.hue || 'orange'} /></button>`; }
/* แผนทั้งปีแบบย่อ: ไตรมาสละกี่ด้าน */
const PlanStrip = ({ y }) => html`<section class="sec"><${Head} t="Year plan"><button type="button" class="lk" onClick=${() => go({ view: 'tools', tool: 'plan', arg: y })}>Open</button></${Head}><div class="qst">${[1, 2, 3, 4].map(q => html`<button type="button" key=${q} class=${y === st.today.slice(0, 4) && U.M.qOf(st.today) === q ? 'now' : ''} onClick=${() => go({ view: 'tools', tool: 'plan', arg: y })}><small>${Dt.m[q * 3 - 3]}–${Dt.m[q * 3 - 1]}</small><span>${U.M.inQ(y, q).map(i => html`<i key=${i} class="hi" data-h=${P.WHEEL[i][1]}>${ic(P.WHEEL[i][2], 17)}<span class="vh">${P.WHEEL[i][0]} </span></i>`)}</span></button>`)}</div></section>`;
function Year() {
  const M = U.M, y = st.date.slice(0, 4), nid = 'n:' + y, k = st.layer, goals = M.goals(y).slice().sort((a, b) => (M.prog(a) >= 1) - (M.prog(b) >= 1)), hasYear = y <= st.today.slice(0, 4), ty = st.today.slice(0, 4), toNew = y === ty && st.today.slice(5) >= '12-01' ? Dt.diff(st.today, (+ty + 1) + '-01-01') : 0;
  const left = html`<div class="field yhead" data-h="violet"><h1 class="n">${F.y(y)}</h1><div class="yword"><label for="yw">Word of the year</label><${Line} key=${nid} id="yw" value=${(U.S.get(nid) || {}).word} save=${v => U.S.put(nid, 'n', { word: v || null })} cls="hand" placeholder="เช่น Balance" maxlength="60" /></div></div>
    ${toNew ? html`<div class="stickynote"><b>${F.n(toNew, 'day')} until ${F.y(+ty + 1)}</b><button type="button" onClick=${() => go({ view: 'year', date: (+ty + 1) + '-01-01' })}>Open ${F.y(+ty + 1)}</button><button type="button" class="p" onClick=${() => go({ view: 'tools', tool: 'plan', arg: (+ty + 1) + '' })}>${M.plan(+ty + 1).sd ? 'View plan' : 'Make a plan'}</button></div>` : ''}${M.plan(y).sd ? html`<${PlanStrip} y=${y} />` : y === M.planYear(st.today) && !toNew ? html`<div class="stickynote"><b>No plan for ${F.y(y)} yet</b><button type="button" class="p" onClick=${() => go({ view: 'tools', tool: 'plan', arg: y })}>Plan ${F.y(y)}</button></div>` : ''}
    <section class="sec"><${Seg} full v=${k} on=${x => U.set({ layer: x })} items=${LAY} label="Color by" />
      <div class="lg">${k === 'mood' ? [1, 2, 3, 4, 5].map(n => html`<span key=${n}><i class=${'m' + n}></i>${P.moodName[n]}</span>`) : html`<span>Less</span>${[1, 2, 3, 4].map(n => html`<i key=${n} class=${'v' + n}></i>`)}<span>More</span>${hasYear ? '' : html`<span>Not started yet</span>`}`}</div>
      <div class="minis">${Dt.m.map((_, m) => html`<${Mini} key=${y + m} y=${y} m=${m} kind=${k} />`)}</div></section>`;
  const log = Dt.M.map((_, m) => {
    const ym = y + '-' + Dt.pad(m + 1), o = []; M.monthTasks(ym).forEach(t => o.push({ t, key: t.id, done: !!t.done })); for (let i = 1, n = Dt.dim(ym); i <= n; i++) { const d = ym + '-' + Dt.pad(i); M.keysOn(d).forEach(q => o.push({ q, d, key: q.id })); M.tasksOn(d).forEach(x => { if (x.t.pri && !x.rep) o.push(x); }); } const more = o.length - 6; if (more > 0) o.length = 6;
    return html`<div class="flog" key=${ym} style=${mvars(m)}><span class="mm">${Dt.m[m]}</span><ul>${o.map(x => html`<li key=${x.key} class=${x.done ? 'done' : ''}>${x.d ? html`<span class="dt">${Dt.day(x.d)}</span>` : ''}${x.q ? html`<button type="button" class="hand" onClick=${() => open('Key', { kid: x.q.id })}>${x.q.name}</button>` : html`<button type="button" class="hand" onClick=${() => open('Task', { tid: x.t.id, d: x.d })}><span class="tx">${x.t.title}</span></button>`}</li>`)}${more > 0 ? html`<li><button type="button" class="lk" onClick=${() => go({ view: 'month', date: ym + '-01' })}>${more} more</button></li>` : ''}</ul><button type="button" class="ad" aria-label=${'Add to ' + Dt.M[m]} onClick=${() => open('Add', { ym })}>${ic('plus', 19)}</button></div>`;
  });
  const right = html`<section class="sec"><${Head} t=${F.y(y) + ' goals'}><button type="button" class="btn s" onClick=${() => open('Goal', { year: +y })}>${ic('plus', 17)}Add goal</button></${Head}>${goals.length ? goals.map(g => html`<${Goal1} key=${g.id} g=${g} />`) : html`<p class="none">ปีนี้อยากทำอะไรให้สำเร็จ เริ่มจากข้อเดียวก็พอ</p>`}</section>
    <section class="sec"><${Head} t="Year overview" sub="Month by month" />${log}</section>`;
  return [left, right];
}

P.pages = { day: Day, week: Week, month: Month, year: Year };
Object.assign(P.ui, { Row, Label, Meta, Tm, HabitWeek, HabitMonth, party });
})();
