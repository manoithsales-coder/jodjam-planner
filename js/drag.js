/* จดจำ — กดค้างแล้วลาก: เรียงลำดับ ย้ายวัน ทำเป็นเรื่องใหญ่ หรือส่งไปแผนของเดือน
   แถวที่ลากได้มี data-key  (data-fix = มีเวลาหรือเสร็จแล้ว จัดลำดับเองไม่ได้ แต่ย้ายวันได้)
   ที่วางได้มี data-zone    "d:วัน" รายการของวัน · "t:วัน" เรื่องใหญ่ · "m:เดือน" แผนเดือน · "i:" ยังไม่ระบุวัน
                       data-cell = วางแล้วไม่เลือกตำแหน่ง (ช่องปฏิทิน แท็บเดือน) · data-mix = เรื่องใหญ่ปนอยู่ในรายการเดียวกัน */
(function () {
'use strict';
const P = window.P, Dt = P.dt, { U, st, F, toast, act, wide } = P.ui;
const HOLD = 350, SLOP = 9, D = P.drag = { on: false, at: 0 };
let g = null, wait = 0, s0 = null, ms = null;
const box = n => n.getBoundingClientRect(), inside = (r, x, y) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
const pages = () => wide() ? [...document.querySelectorAll('.spread>.page')] : [document.querySelector('.spread')];
const rowsOf = z => [...z.querySelectorAll('[data-key]:not([data-fix])')];

/* ================= ผลของการวาง ================= */
function put(key, zone, i, mix) {
  const M = U.M, [id, od] = key.split('@'), t = U.S.get(id), k = zone[0], to = zone.slice(2); if (!t) return;
  if (k === 'm' || k === 'i') {
    if (t.rep) return toast('งานซ้ำต้องมีวันที่ วางบนวันอื่นได้');
    if (!t.date && (k === 'm' ? t.ym === to : !t.ym)) { if (k === 'm' && i !== null) U.S.tx(() => M.place(id, M.monthTasks(to).filter(x => x.id !== id && !U.settled({ key: x.id, done: !!x.done })), i)); return; }
    return act(k === 'm' ? `Moved to ${F.ym(to)}` : 'Moved to Inbox', () => U.S.put(id, 't', { date: null, ym: k === 'm' ? to : null, top: null }));
  }
  const same = (od || t.date || null) === to, top = k === 't', all = M.tasksOn(to).filter(x => x.key !== key), sib = all.filter(x => (mix || !!x.t.top === top) && !x.t.time && (top || !U.settled(x))).map(x => x.t);
  if (top && !(same && t.top) && all.filter(x => x.t.top).length >= 3) return toast('Top 3 is full. เอาออกก่อน 1 งาน');
  if (same && (i === null || (t.time && (mix || !!t.top === top)))) return;
  const run = () => { const n = same ? id : M.move(t, to, od); if (top) U.S.put(n, 't', { top: 1 }); else if (same && !mix && t.top) U.S.put(n, 't', { top: null }); if (i !== null && !t.time) M.place(n, sib, i); };
  same ? U.S.tx(run) : act(`Moved${t.rep ? ' this one' : ''} to ${F.mid(to)}`, run);
}
D.put = put;
/* แป้นพิมพ์: Alt + ลูกศรขึ้นลง เลื่อนทีละแถว */
D.nudge = (row, n) => { const z = row.closest('[data-zone]'); if (!z) return false; const l = rowsOf(z), i = l.indexOf(row); if (i < 0 || !l[i + n]) return false; put(row.dataset.key, z.dataset.zone, i + n, 'mix' in z.dataset); return true; };

/* ================= ระหว่างลาก ================= */
function lift(row, x, y) {
  const r = box(row), c = row.cloneNode(true), bar = document.createElement('i'), tag = document.createElement('b');
  c.classList.add('lift'); c.removeAttribute('data-key'); c.setAttribute('aria-hidden', 'true'); c.inert = true; Object.assign(c.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', transformOrigin: `${x - r.left}px ${y - r.top}px` });
  bar.className = 'dropbar'; tag.className = 'dropto'; tag.setAttribute('role', 'status'); row.parentNode.append(c); document.querySelector('.spread').append(bar); document.body.append(tag); row.classList.add('held'); document.documentElement.classList.add('dragging');
  g = { row, key: row.dataset.key, fix: 'fix' in row.dataset, home: row.closest('[data-zone]'), ghost: c, bar, tag, x0: x, y0: y, x, y, zone: null, i: null, raf: 0 }; D.on = true;
  try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) { /* เครื่องนี้สั่นไม่ได้ */ }
  aim(); g.raf = requestAnimationFrame(roll);
}
/* ป้ายเหนือนิ้ว บอกว่าถ้าปล่อยตรงนี้จะไปไหน */
const where = z => { if (!z) return ''; const k = z.dataset.zone[0], to = z.dataset.zone.slice(2), [id, od] = g.key.split('@'), t = U.S.get(id) || {}; return k === 'm' ? (t.ym === to && !t.date ? '' : F.ym(to)) : k === 'i' ? (t.date || t.ym ? 'No date' : '') : (od || t.date) !== to ? F.soon(to) + (Dt.diff(st.today, to) < 0 ? ' (past)' : '') : k === 't' && !t.top ? 'Top 3' : k === 'd' && t.top && !('mix' in z.dataset) && !('cell' in z.dataset) ? 'Remove from Top 3' : ''; };
/* นิ้วอยู่เหนือที่วางไหน และแทรกตรงไหน */
function aim() {
  const { x, y } = g; g.ghost.style.translate = `${x - g.x0}px ${y - g.y0}px`; let z = null;
  for (const n of document.querySelectorAll('[data-zone]')) {
    if (n.closest('.ghost') || !inside(box(n), x, y)) continue; const sp = n.closest('.spread'), pg = sp && (wide() ? n.closest('.page') : sp); if (pg && !inside(box(pg), x, y)) continue;
    if (!z || 'cell' in n.dataset) z = n;
  }
  if (z !== g.zone) { if (g.zone) g.zone.classList.remove('over'); if (z && z !== g.home) z.classList.add('over'); g.zone = z; g.ghost.classList.toggle('far', !!z && 'cell' in z.dataset); g.tag.textContent = where(z); }
  if (g.tag.textContent) { const w = g.tag.offsetWidth; Object.assign(g.tag.style, { left: Math.max(8, Math.min(innerWidth - w - 8, x - w / 2)) + 'px', top: (y > 150 ? y - 92 : y + 46) + 'px' }); }
  g.i = null; let at = null;
  if (z && !('cell' in z.dataset) && !g.fix) {
    const l = rowsOf(z).filter(n => n !== g.row); g.i = l.filter(n => { const r = box(n); return y > r.top + r.height / 2; }).length;
    const a = l[g.i], b = l[g.i - 1], r = a ? box(a) : b ? box(b) : null; if (r) at = [r.left, a ? r.top : r.bottom, r.width];
  }
  g.bar.style.display = at ? 'block' : 'none'; if (at) Object.assign(g.bar.style, { left: at[0] + 'px', top: at[1] - 2 + 'px', width: at[2] + 'px' });
}
/* ใกล้ขอบบนหรือล่าง: เลื่อนหน้าให้ */
function roll() {
  if (!g) return; const e = 56;
  for (const s of pages()) { const r = box(s); if (g.x < r.left || g.x > r.right) continue; const v = g.y < r.top + e ? g.y - r.top - e : g.y > r.bottom - e ? g.y - r.bottom + e : 0; if (v) { const was = s.scrollTop; s.scrollTop += v / 5; if (s.scrollTop !== was) aim(); } }
  g.raf = requestAnimationFrame(roll);
}
function end(ok) {
  const q = g; if (!q) return; g = null; D.on = false; D.at = Date.now(); cancelAnimationFrame(q.raf); q.ghost.remove(); q.bar.remove(); q.tag.remove(); q.row.classList.remove('held'); if (q.zone) q.zone.classList.remove('over'); document.documentElement.classList.remove('dragging');
  if (!ok || !q.zone) return; put(q.key, q.zone.dataset.zone, 'cell' in q.zone.dataset ? null : q.i, 'mix' in q.zone.dataset); if (!U.M.opt('tip')) U.M.set('tip', 1);
}

/* ================= นิ้ว และเมาส์ ================= */
const rowAt = e => st.sheets.length || st.sel || !e.target.closest || e.target.closest('input,textarea') ? null : e.target.closest('[data-key]');
const off = () => { clearTimeout(wait); wait = 0; };
document.addEventListener('touchstart', e => { off(); if (g) return end(false); const row = e.touches.length === 1 && rowAt(e); if (!row) return; const t = e.touches[0]; s0 = { x: t.clientX, y: t.clientY }; wait = setTimeout(() => { wait = 0; if (row.isConnected) lift(row, s0.x, s0.y); }, HOLD); }, { passive: true });
document.addEventListener('touchmove', e => { const t = e.touches[0]; if (g) { if (e.cancelable) e.preventDefault(); g.x = t.clientX; g.y = t.clientY; aim(); } else if (wait && Math.hypot(t.clientX - s0.x, t.clientY - s0.y) > SLOP) off(); }, { passive: false });
document.addEventListener('touchend', e => { off(); if (g) { if (e.cancelable) e.preventDefault(); end(true); } }, { passive: false });
document.addEventListener('touchcancel', () => { off(); end(false); });
document.addEventListener('contextmenu', e => { if (g || wait) e.preventDefault(); });
document.addEventListener('mousedown', e => { ms = null; const row = !e.button && rowAt(e); if (row) ms = { row, x: e.clientX, y: e.clientY }; });
document.addEventListener('mousemove', e => { if (!g && ms && e.buttons && Math.hypot(e.clientX - ms.x, e.clientY - ms.y) > 6) lift(ms.row, ms.x, ms.y); if (g && ms) { g.x = e.clientX; g.y = e.clientY; aim(); } });
document.addEventListener('mouseup', () => { const was = g && ms; ms = null; if (!was) return; end(true); const stop = c => { c.stopPropagation(); c.preventDefault(); }; document.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => document.removeEventListener('click', stop, true), 0); });
document.addEventListener('keydown', e => { if (g && e.key === 'Escape') { e.stopPropagation(); ms = null; end(false); } }, true);
addEventListener('blur', () => { off(); ms = null; end(false); });
})();
