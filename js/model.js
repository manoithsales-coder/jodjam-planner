/* จดจำ — กติกาของสมุด: งาน งานซ้ำ นิสัย เป้าหมาย เงิน วันสำคัญ และตัวเลขสรุป
   ไม่มีเรื่องหน้าจอในไฟล์นี้ */
(function (root) {
'use strict';
const P = root.P, Dt = P.dt;

/* ================= วันหยุด =================
   ปี 2026–2027 ตามประกาศวันหยุดสถาบันการเงินของธนาคารแห่งประเทศไทย (ตรวจ 23 ธ.ค. 2026)
   h:1 = วันหยุด, h:0 = วันสำคัญที่ไม่ใช่วันหยุด */
const HOL = {};
const add = (y, list, h) => list.split('|').forEach(s => { const i = s.indexOf(' '); (HOL[y + '-' + s.slice(0, i)] = HOL[y + '-' + s.slice(0, i)] || []).push({ n: s.slice(i + 1), h }); });
add(2026, "01-01 New Year's Day|01-02 Special holiday|03-03 Makha Bucha Day|04-06 Chakri Day|04-13 Songkran|04-14 Songkran|04-15 Songkran|05-01 Labour Day|05-04 Coronation Day|06-01 Visakha Bucha (substitute)|06-03 Queen's Birthday|07-28 King's Birthday|07-29 Asalha Bucha Day|08-12 Mother's Day|10-13 Navamindra Maharaj Day|10-23 Chulalongkorn Day|12-07 Father's Day (substitute)|12-10 Constitution Day|12-16 Special holiday|12-31 New Year's Eve", 1);
add(2026, "01-10 Children's Day|02-14 Valentine's Day|02-17 Chinese New Year|05-31 Visakha Bucha Day|11-24 Loy Krathong|12-05 Father's Day|12-25 Christmas", 0);
add(2027, "01-01 New Year's Day|02-22 Makha Bucha (substitute)|04-06 Chakri Day|04-13 Songkran|04-14 Songkran|04-15 Songkran|05-03 Labour Day (substitute)|05-04 Coronation Day|05-20 Visakha Bucha Day|06-03 Queen's Birthday|07-19 Asalha Bucha (substitute)|07-28 King's Birthday|08-12 Mother's Day|10-13 Navamindra Maharaj Day|10-25 Chulalongkorn Day (substitute)|12-06 Father's Day (substitute)|12-10 Constitution Day|12-31 New Year's Eve", 1);
add(2027, "01-09 Children's Day|02-06 Chinese New Year|02-14 Valentine's Day|02-21 Makha Bucha Day|05-01 Labour Day|07-18 Asalha Bucha Day|10-23 Chulalongkorn Day|12-05 Father's Day|12-25 Christmas", 0);
P.holidays = HOL;

/* ================= ค่าตั้งต้น ================= */
const DEF = { name: '', cover: 'pink', paper: 'dot', pen: 'playpen', ink: 'blue', look: 'auto', ws: 0, era: 'ce', hol: 1, budget: 0, started: 0, noplan: 0, focus: 25, rest: 5, fold: 0, tip: 0, pc: '', pn: '' };
/* [รหัส, ชื่อ, สี, ชื่ออื่นที่พิมพ์เป็นแท็กได้] */
const CATS = [['c:work', 'Work', 'blue', ['งาน', 'job']], ['c:me', 'Personal', 'pink', ['ส่วนตัว', 'me']], ['c:home', 'Home', 'orange', ['บ้าน', 'house']], ['c:health', 'Health', 'green', ['สุขภาพ']], ['c:learn', 'Learning', 'violet', ['เรียนรู้', 'เรียน', 'study']], ['c:cash', 'Money', 'yellow', ['เงิน', 'finance']]];
P.HABITS = [['ดื่มน้ำ', 'drop*', 'blue', 8, 'แก้ว'], ['ออกกำลังกาย 30 นาที', 'person-simple-run*', 'green', 1], ['นอนก่อนเที่ยงคืน', 'bed*', 'violet', 1], ['อ่านหนังสือ 10 หน้า', 'book-open*', 'orange', 1], ['ไม่เล่นมือถือก่อนนอน', 'device-mobile-slash*', 'pink', 1], ['จดรายจ่าย', 'wallet*', 'yellow', 1], ['ฝึกภาษา', 'translate*', 'teal', 1], ['เก็บที่นอน', 'house*', 'red', 1]];
/* นิสัยสำเร็จรูปแต่ละอันอยู่ด้านไหนของชีวิต (ลำดับตาม P.WHEEL) */
const HAREA = { 'ดื่มน้ำ': 2, 'ออกกำลังกาย 30 นาที': 2, 'ขยับตัว 30 นาที': 2, 'นอนก่อนเที่ยงคืน': 3, 'อ่านหนังสือ 10 หน้า': 6, 'ไม่เล่นมือถือก่อนนอน': 3, 'ไม่ไถมือถือก่อนนอน': 3, 'จดรายจ่าย': 1, 'ฝึกภาษา': 6, 'เก็บที่นอน': 7 };
const HMINI = { 'ออกกำลังกาย 30 นาที': 'ยืดเส้น 2 นาที', 'ขยับตัว 30 นาที': 'ยืดเส้น 2 นาที', 'นอนก่อนเที่ยงคืน': 'ปิดไฟเร็วขึ้น 10 นาที', 'อ่านหนังสือ 10 หน้า': 'อ่าน 1 หน้า', 'ไม่เล่นมือถือก่อนนอน': 'วางมือถือให้ไกลเตียง', 'ไม่ไถมือถือก่อนนอน': 'วางมือถือให้ไกลเตียง', 'จดรายจ่าย': 'จดรายการเดียว', 'ฝึกภาษา': 'จำ 1 คำ', 'เก็บที่นอน': 'จัดหมอนให้เรียบร้อย' };
P.mini = h => h.bad ? '' : h.mini || HMINI[h.name] || '';
P.HICONS = 'drop* person-simple-run* bed* book-open* device-mobile-slash* wallet* translate* house* barbell* heart* leaf* plant* tooth* pill* coffee* fork-knife* music-notes* guitar* camera* paw-print* flower-lotus* note-pencil* brain* bicycle* sun-horizon* moon* star* phone* timer* piggy-bank* briefcase* smiley* hand-heart* shopping-cart* prohibit'.split(' ');
P.EXP = [['food', 'Food', 'fork-knife*', 'orange'], ['go', 'Transport', 'car*', 'blue'], ['shop', 'Shopping', 't-shirt*', 'pink'], ['home', 'Home & bills', 'receipt*', 'yellow'], ['fun', 'Fun', 'game-controller*', 'violet'], ['well', 'Health', 'first-aid*', 'green'], ['fam', 'Family', 'hand-heart*', 'red'], ['etc', 'Other', 'dots-three', 'grey']];
P.INC = [['pay', 'Salary', 'briefcase*', 'green'], ['side', 'Side income', 'storefront*', 'teal'], ['inc', 'Other income', 'coins*', 'blue']];
P.WHEEL = [['Work', 'blue', 'briefcase*'], ['Money', 'yellow', 'coins*'], ['Health', 'green', 'heart*'], ['Rest', 'teal', 'sun-horizon*'], ['Social', 'pink', 'users-three*'], ['Family', 'red', 'hand-heart*'], ['Learning', 'violet', 'book-open*'], ['Home', 'orange', 'house*']];
P.IDEAS = [['อ่านหนังสือ 12 เล่ม', 'violet', 12, 'เล่ม'], ['มีเงินเก็บฉุกเฉิน', 'green', 30000, 'บาท'], ['ไปเที่ยวที่ใหม่ 1 ที่', 'blue'], ['ออกกำลังกาย 100 วัน', 'orange', 100, 'วัน'], ['เรียนทักษะใหม่ 1 อย่าง', 'pink'], ['ตรวจสุขภาพประจำปี', 'teal']];
P.QUAD = [null, ['Do first', 'Urgent, important', 'red'], ['Schedule', 'Important, not urgent', 'green'], ['Delegate', 'Urgent, not important', 'yellow'], ['Later', 'Not urgent, not important', 'grey']];
P.LISTS = [['Shopping', 'shopping-cart*', 'orange', []], ['To watch', 'film-slate*', 'red', []], ['To read', 'book-open*', 'green', []], ['Places to go', 'map-pin*', 'blue', []], ['Packing', 'airplane-tilt*', 'teal', ['บัตรประชาชน / พาสปอร์ต', 'ที่ชาร์จ พาวเวอร์แบงก์', 'ยาประจำตัว', 'แปรงสีฟัน ยาสีฟัน', 'ชุดนอน ชุดชั้นใน', 'ร่ม', 'หูฟัง']], ['Gift ideas', 'gift*', 'pink', []]];

/* งานซ้ำตรงกับวันนี้ไหม */
function occurs(t, d) {
  const r = t.rep; if (!r) return t.date === d;
  if (d < t.date || (r.end && d > r.end)) return false;
  const i = r.i || 1;
  if (r.f === 'd') return Dt.diff(t.date, d) % i === 0;
  if (r.f === 'w') {
    const wd = r.wd && r.wd.length ? r.wd : [Dt.dow(t.date)]; if (!wd.includes(Dt.dow(d))) return false;
    return i === 1 || Math.round(Dt.diff(Dt.weekStart(t.date, 1), Dt.weekStart(d, 1)) / 7) % i === 0;
  }
  if (Dt.day(d) !== Math.min(r.md || Dt.day(t.date), Dt.dim(Dt.ym(d)))) return false;
  const n = (+d.slice(0, 4) - +t.date.slice(0, 4)) * 12 + +d.slice(5, 7) - +t.date.slice(5, 7);
  return n % (r.f === 'm' ? i : 12 * i) === 0;
}
P.occurs = occurs;
/* ชื่อนิสัยที่อยากเลิก: ขึ้นต้นด้วย "งด" ถ้าชื่อเป็นไทย และ "No" ถ้าเป็นอังกฤษ */
P.no = n => (/[ก-ฮ]/.test(n || '') ? 'งด' : 'No ') + (n || '');
P.hname = h => h.bad ? P.no(h.name) : h.name;
P.short = P.WHEEL.map(a => a[0]);
P.repText = r => {
  if (!r) return ''; const i = r.i || 1, u = { d: 'day', w: 'week', m: 'month', y: 'year' }[r.f], every = i > 1 ? `Every ${i} ${u}s` : `Every ${u}`;
  if (r.f === 'w' && r.wd && r.wd.length) { const w = r.wd.join(), n = r.wd.map(x => (r.wd.length > 1 ? Dt.w : Dt.W)[x]).join(', '); if (i === 1) return w === '1,2,3,4,5' ? 'Weekdays' : w === '0,6' ? 'Weekends' : 'Every ' + n; return every + ' on ' + n; }
  return every;
};

P.createModel = function (S) {
  let mv = -1, mc = new Map();
  const memo = (k, f) => { if (mv !== S.ver) { mv = S.ver; mc = new Map(); } if (!mc.has(k)) mc.set(k, f()); return mc.get(k); };
  const push = (m, k, v) => { const a = m.get(k); a ? a.push(v) : m.set(k, [v]); };
  const byOrd = (a, b) => (a.ord || a.c) - (b.ord || b.c);
  const M = {
    S,
    opt: k => { const it = S.get('s:' + k); return it && it.v !== undefined ? it.v : DEF[k]; },
    set: (k, v) => S.put('s:' + k, 's', { v }),
    year: y => M.opt('era') === 'be' ? +y + 543 : +y,

    /* ---------- หมวด ---------- */
    cats: () => memo('cats', () => {
      const out = []; const seen = new Set();
      CATS.forEach(([id, name, hue, al], i) => { seen.add(id); const it = S.raw(id); if (it && it.x) return; out.push({ id, name: it && it.name || name, hue: it && it.hue || hue, ord: i, al: it && it.name && it.name !== name && !al.includes(it.name) ? [] : [name.toLowerCase(), ...al] }); });
      S.all('c').filter(c => !seen.has(c.id) && c.name).sort(byOrd).forEach(c => out.push(c)); return out;
    }),
    cat: id => M.cats().find(c => c.id === id),
    delCat(id) { if (!S.raw(id)) S.put(id, 'c', { name: '-' }); S.del(id); },

    /* ---------- งาน ---------- */
    idx: () => memo('idx', () => {
      const by = new Map(), mon = new Map(), rep = [], inbox = [];
      for (const t of S.all('t')) t.rep && t.date ? rep.push(t) : t.date ? push(by, t.date, t) : t.ym ? push(mon, t.ym, t) : inbox.push(t);
      inbox.sort((a, b) => b.c - a.c); mon.forEach(a => a.sort(byOrd)); return { by, mon, rep, inbox };
    }),
    day: d => S.get('d:' + d) || {},
    setDay: (d, patch) => S.put('d:' + d, 'd', patch),
    tasksOn: d => memo('on' + d, () => {
      const { by, rep } = M.idx(), out = (by.get(d) || []).map(t => ({ t, d, key: t.id, done: !!t.done })), day = M.day(d);
      for (const t of rep) if (occurs(t, d) && !day['z.' + t.id]) out.push({ t, d, key: t.id + '@' + d, done: !!day['r.' + t.id], rep: true });
      return out.sort((a, b) => (a.t.time ? 0 : 1) - (b.t.time ? 0 : 1) || (a.t.time || '').localeCompare(b.t.time || '') || byOrd(a.t, b.t));
    }),
    monthTasks: ym => M.idx().mon.get(ym) || [],
    inbox: () => M.idx().inbox,
    /* งานซ้ำ: ครั้งล่าสุดก่อนวันนี้ที่ยังไม่ได้ทำ ถ้าวันนี้ถึงรอบใหม่หรือหยุดทำซ้ำไปแล้วไม่ทวงของเก่า */
    missed(t, today, keep) {
      if (t.rep.end && t.rep.end < today || occurs(t, today) && !M.day(today)['z.' + t.id]) return null;
      for (let d = Dt.add(today, -1), i = 0; d >= t.date && i < 1500; d = Dt.add(d, -1), i++) if (occurs(t, d)) { const day = M.day(d); return day['z.' + t.id] || day['r.' + t.id] && !(keep && keep.has(t.id + '@' + d)) ? null : d; }
      return null;
    },
    /* ครั้งถัดไปที่ยังไม่ได้ทำ นับจากวันที่ให้มา */
    nextOn(t, from, keep) { for (let d = from > t.date ? from : t.date, i = 0; i < 1500 && !(t.rep.end && d > t.rep.end); d = Dt.add(d, 1), i++) if (occurs(t, d)) { const day = M.day(d); if (!day['z.' + t.id] && (!day['r.' + t.id] || keep && keep.has(t.id + '@' + d))) return d; } return null; },
    /* งานค้าง: เลยวันแล้วยังไม่เสร็จ รวมงานซ้ำครั้งล่าสุดที่พลาด (คืนเป็นแถวแบบเดียวกับ tasksOn) */
    overdue: today => memo('late' + today, () => {
      const o = []; M.idx().by.forEach((a, d) => { if (d < today) a.forEach(t => { if (!t.done) o.push({ t, d, key: t.id, done: false }); }); });
      for (const t of M.idx().rep) { const d = M.missed(t, today); if (d) o.push({ t, d, key: t.id + '@' + d, done: false, rep: true }); }
      return o.sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : byOrd(a.t, b.t));
    }),
    /* งานที่ยังไม่เสร็จทั้งเล่ม แบ่งตามเวลา งานซ้ำโผล่แถวเดียว คือครั้งที่ค้างหรือครั้งถัดไป
       keep = เพิ่งติ๊กเมื่อกี้ ให้ค้างบนจอก่อน */
    agenda(today, keep) {
      const { by, mon, rep, inbox } = M.idx(), g = { late: [], now: [], next: [], week: [], later: [], month: [], none: [] }, a = Dt.add(today, 1), z = Dt.add(today, 7), has = k => !!keep && keep.has(k);
      const put = x => g[!x.d ? (x.ym ? 'month' : 'none') : x.d < today ? 'late' : x.d === today ? 'now' : x.d === a ? 'next' : x.d <= z ? 'week' : 'later'].push(x), one = (t, d, ym) => { if (!t.done || has(t.id)) put({ t, d, ym, key: t.id, done: !!t.done }); };
      by.forEach((l, d) => l.forEach(t => one(t, d))); mon.forEach((l, ym) => l.forEach(t => one(t, null, ym))); inbox.forEach(t => one(t, null));
      for (const t of rep) { const d = M.missed(t, today, keep) || M.nextOn(t, today, keep); if (d) put({ t, d, key: t.id + '@' + d, done: !!M.day(d)['r.' + t.id], rep: true }); }
      const by2 = (p, q) => (p.d || p.ym || '') < (q.d || q.ym || '') ? -1 : (p.d || p.ym || '') > (q.d || q.ym || '') ? 1 : (p.t.time ? 0 : 1) - (q.t.time ? 0 : 1) || (p.t.time || '').localeCompare(q.t.time || '') || byOrd(p.t, q.t);
      for (const k in g) if (k !== 'none') g[k].sort(by2); g.late.reverse(); return g;
    },
    /* สมุดงานที่เสร็จแล้ว ใหม่สุดก่อน w = วันที่ติ๊กเสร็จ */
    log: () => memo('log', () => {
      const o = []; for (const t of S.all('t')) if (t.done && !t.rep) o.push({ t, d: t.date || null, key: t.id, done: true, w: t.done > 1e11 ? Dt.iso(new Date(t.done)) : t.date || (t.ym ? t.ym + '-01' : '') });
      for (const x of S.all('d')) for (const f in x) if (f.slice(0, 2) === 'r.') { const t = S.get(f.slice(2)), d = x.id.slice(2); if (t) o.push({ t, d, key: t.id + '@' + d, done: true, rep: true, w: d }); }
      return o.sort((a, b) => a.w < b.w ? 1 : a.w > b.w ? -1 : (b.t.done || 0) - (a.t.done || 0));
    }),
    /* วางงานระหว่างสองเรื่องในรายการ (list ไม่รวมตัวมันเอง) ถ้าเลขชิดกันเกินไปเรียงใหม่ทั้งแถว */
    place(id, list, i) {
      const v = t => t.ord || t.c, a = list[i - 1], b = list[i]; if (!a && !b) return;
      const n = !a ? v(b) - 1000 : !b ? v(a) + 1 : (v(a) + v(b)) / 2;
      if (a && b && !(n - v(a) > .01 && v(b) - n > .01)) { const o = list.map(t => t.id); o.splice(i, 0, id); const z = v(list[0]); o.forEach((k, j) => S.put(k, 't', { ord: z + j })); } else S.put(id, 't', { ord: n });
    },
    addTask(f) { const id = P.uid('t'); S.put(id, 't', f); return id; },
    /* ติ๊กเสร็จ/ยังไม่เสร็จ: ถ้างานมีจำนวนเงินให้ลงรายจ่ายให้ ถ้ามาจากขั้นของเป้าหมายให้ติ๊กขั้นนั้นด้วย */
    toggle(t, d) {
      t = S.get(t.id) || t; const day = d || t.date, was = t.rep ? !!M.day(day)['r.' + t.id] : !!t.done, on = !was;
      if (t.rep) M.setDay(day, { ['r.' + t.id]: on ? 1 : null }); else S.put(t.id, 't', { done: on ? Date.now() : null });
      if (t.amt) { const id = 'mb:' + t.id + ':' + (t.rep ? day : ''); on ? S.put(id, 'm', { d: t.rep ? day : (t.date && t.date <= Dt.today() ? t.date : Dt.today()), a: t.amt, y: 'e', g: t.exp || 'home', n: t.title }) : S.del(id); }
      if (t.goal) { const g = S.get(t.goal[0]); if (g && g.steps) S.put(g.id, 'g', { steps: g.steps.map(s => s.i === t.goal[1] ? Object.assign({}, s, { d: on ? 1 : 0 }) : s) }); }
      return on;
    },
    /* ย้ายวัน: งานซ้ำย้ายเฉพาะครั้งนั้น src บอกว่ามาจากครั้งไหน บิลจะได้รู้ว่าจ่ายแล้ว */
    move(t, to, from) {
      if (t.rep && from) { M.setDay(from, { ['z.' + t.id]: 1 }); const f = { src: t.id + '@' + from }; ['title', 'time', 'dur', 'cat', 'pri', 'note', 'amt', 'exp', 'sub'].forEach(k => { if (t[k]) f[k] = t[k]; }); return M.addTask(Object.assign(f, { date: to })); }
      S.put(t.id, 't', { date: to || null, ym: null, top: null }); return t.id;
    },
    skip: (t, d) => M.setDay(d, { ['z.' + t.id]: 1 }),
    /* ครั้งนี้ของงานซ้ำเป็นยังไงแล้ว: 1 ทำแล้ว 0 ยัง null ข้ามไป */
    paid(t, d) { const day = M.day(d); if (day['r.' + t.id]) return 1; if (!day['z.' + t.id]) return 0; const c = S.all('t').find(x => x.src === t.id + '@' + d); return c ? (c.done ? 1 : 0) : null; },
    skipped: t => t.rep ? S.all('d').filter(x => x['z.' + t.id]).map(x => x.id.slice(2)).sort() : [],
    endRep: (t, d) => { const end = Dt.add(d, -1); end < t.date ? S.del(t.id) : S.put(t.id, 't', { rep: Object.assign({}, t.rep, { end }) }); },

    /* ---------- นิสัย ----------
       วันหนึ่งทำได้สามแบบ: เต็ม (h.) แบบ 2 นาที (v.) หรือไม่ได้ทำ แบบ 2 นาทีนับว่าไม่พลาด แต่ได้ครึ่งเดียวตอนคิด 1% */
    habits: () => memo('hab', () => S.all('h').filter(h => !h.off).sort(byOrd)),
    past: () => memo('hpast', () => S.all('h').filter(h => !h.off || h.to).sort(byOrd)),
    resting: () => memo('hrest', () => S.all('h').filter(h => h.off && h.to && !h.woke).sort(byOrd)),
    due: (h, d) => (!h.from || d >= h.from) && (!h.to || d <= h.to) && (!h.days || h.days.includes(Dt.dow(d))),
    hval: (h, d) => M.day(d)['h.' + h.id] || 0,
    hdone: (h, d) => M.hval(h, d) >= (h.goal || 1),
    mini: (h, d) => !!M.day(d)['v.' + h.id],
    kept: (h, d) => M.hdone(h, d) || M.mini(h, d),
    worth: (h, d) => Math.max(M.mini(h, d) ? .5 : 0, Math.min(1, M.hval(h, d) / (h.goal || 1))),
    tapHabit(h, d) { const g = h.goal || 1, v = M.hval(h, d), n = v >= g ? 0 : v + 1, f = { ['h.' + h.id]: n || null }; if (!n || n >= g) f['v.' + h.id] = null; M.setDay(d, f); return n; },
    setMini: (h, d, on) => M.setDay(d, { ['v.' + h.id]: on ? 1 : null }),
    streak: (h, today) => memo('sk' + h.id + today, () => { let n = 0, d = today; for (let i = 0; i < 1500; i++, d = Dt.add(d, -1)) { if (h.from && d < h.from) break; if (!M.due(h, d)) continue; if (M.kept(h, d)) n++; else if (d !== today) break; } return n; }),
    rate(h, from, to, today) { let a = 0, b = 0; for (let d = from; d <= to && d <= today; d = Dt.add(d, 1)) if (M.due(h, d)) { const ok = M.kept(h, d); if (d === today && !ok) continue; b++; if (ok) a++; } return { a, b }; },
    count: h => memo('ct' + h.id, () => S.all('d').reduce((n, x) => n + (M.kept(h, x.id.slice(2)) ? 1 : 0), 0)),
    /* ครั้งล่าสุดที่ควรทำก่อนวันนี้ พลาดไปไหม (ไว้เตือนไม่ให้พลาดสองครั้งติด) */
    slip(h, today) { for (let i = 1; i < 15; i++) { const d = Dt.add(today, -i); if (h.from && d < h.from) return false; if (M.due(h, d)) return !M.kept(h, d); } return false; },
    /* พักไว้: ประวัติยังอยู่ กลับมาทำใหม่ = เริ่มเป็นตัวใหม่ ของเดิมไม่เปลี่ยน */
    rest: (h, today) => S.put(h.id, 'h', { off: 1, to: M.kept(h, today) ? today : Dt.add(today, -1) }),
    wake(h, today) { const f = {}; for (const k of ['name', 'icon', 'hue', 'goal', 'unit', 'days', 'ar', 'cue', 'at', 'mini', 'joy', 'prize', 'pn', 'bad', 'gid']) if (h[k] !== undefined) f[k] = h[k]; const id = P.uid('h'); S.put(id, 'h', Object.assign(f, { from: today })); S.put(h.id, 'h', { woke: 1 }); return id; },
    area: h => h.ar === undefined ? (h.name in HAREA ? HAREA[h.name] : null) : h.ar,

    /* ---------- วันละ 1% ----------
       คะแนนของวัน = นิสัยที่ทำได้หารด้วยนิสัยที่ต้องทำ (0–1) แล้วทบต้นวันละไม่เกิน 1% วันที่พลาดไม่ลด แค่ไม่โต */
    score: d => memo('sc' + d, () => { const l = M.past().filter(h => M.due(h, d)); return l.length ? l.reduce((n, h) => n + M.worth(h, d), 0) / l.length : null; }),
    grow: (y, today) => memo('gr' + y + today, () => {
      const out = [], z = y + '-12-31', end = today < z ? today : z; let x = 1;
      for (let d = y + '-01-01'; d <= end; d = Dt.add(d, 1)) { const s = M.score(d); if (s === null && !out.length) continue; x *= 1 + .01 * (s || 0); out.push({ d, s, x }); }
      const seen = out.filter(o => o.s !== null && !(o.d === today && o.s < 1)).slice(-14), avg = seen.length ? seen.reduce((n, o) => n + o.s, 0) / seen.length : 0, left = end < z ? Dt.diff(end, z) : 0;
      return { out, x, avg, n: out.length, left, seen: seen.length, best: Math.pow(1.01, out.length), next: x * Math.pow(1 + .01 * avg, left), full: Math.pow(1.01, out.length + left) };
    }),
    /* 7 วันล่าสุด แต่ละด้านของชีวิตได้ดูแลวันไหนบ้าง */
    care: today => memo('care' + today, () => P.WHEEL.map((_, i) => { const mine = M.past().filter(h => M.area(h) === i), days = [6, 5, 4, 3, 2, 1, 0].map(k => { const d = Dt.add(today, -k); return mine.some(h => M.due(h, d) && M.kept(h, d)); }); return { i, hs: mine.filter(h => !h.off), days, n: days.filter(Boolean).length }; })),
    votes: (i, y) => memo('vo' + i + y, () => { const l = M.past().filter(h => M.area(h) === i); return l.length ? S.all('d').reduce((n, x) => { const d = x.id.slice(2); return d.slice(0, 4) === String(y) ? n + l.filter(h => M.kept(h, d)).length : n; }, 0) : 0; }),

    /* ---------- แผนทั้งปี ----------
       หนึ่งปีหนึ่งใบ (p:ปี) ช่องลงท้ายด้วยเลขด้าน 0–7: q ไตรมาส, i ตัวตน, g เป้า, b รายเดือน, h นิสัย, a ทำต่อจาก, m แบบ 2 นาที, e ไอคอน, s คะแนนตอนเริ่ม, H รหัสนิสัยเดิมที่ใช้ต่อ
       z.n/z.s/z.w สิ่งที่จะเลิก · sd วันที่เซ็น · from วันเริ่ม · ck.ไตรมาส วันที่เช็กอิน */
    plan: y => S.get('p:' + y) || {},
    setPlan: (y, f) => S.put('p:' + y, 'p', f),
    planYear: today => String(+today.slice(0, 4) + (today.slice(5) >= '10-01' ? 1 : 0)),
    qOf: d => Math.floor(Dt.mi(d) / 3) + 1,
    qa: (y, q) => y + '-' + Dt.pad(q * 3 - 2) + '-01',
    qz: (y, q) => Dt.clamp(y + '-' + Dt.pad(q * 3), 31),
    qs: (y, today) => { const a = +y > +today.slice(0, 4) ? 1 : M.qOf(today); return [1, 2, 3, 4].filter(q => q >= a); },
    inQ: (y, q) => { const p = M.plan(y); return P.WHEEL.map((_, i) => i).filter(i => p['q.' + i] === q); },
    q0: y => { const p = M.plan(y); return Math.min(9, ...P.WHEEL.map((_, i) => p['q.' + i] || 9)); },
    /* ด้านที่คะแนนน้อยได้ทำก่อน แบ่งเท่า ๆ กันลงไตรมาสที่เหลือ */
    arrange: (val, qs) => { const o = P.WHEEL.map((_, i) => i).sort((a, b) => (val(a) || 5.5) - (val(b) || 5.5) || a - b), n = Math.ceil(o.length / qs.length), r = {}; o.forEach((i, k) => { r['q.' + i] = qs[Math.floor(k / n)]; }); return r; },
    lastWheel(today) { for (let k = 0; k < 12; k++) { const w = S.get('w:' + Dt.addM(Dt.ym(today), -k)); if (w && P.WHEEL.some((_, i) => w['s' + i])) return w; } return null; },
    areaPlan(y, i) { const p = M.plan(y), g = f => p[f + '.' + i] || ''; return { i, q: p['q.' + i] || 0, who: g('i'), goal: g('g'), by: [0, 1, 2].map(n => p['b.' + i + '.' + n] || ''), hab: g('h'), cue: g('a'), mini: g('m'), icon: g('e') || P.WHEEL[i][2], score: p['s.' + i] || 0, g: S.get('g:' + y + ':' + i), h: S.get(p['H.' + i] || 'h:' + y + ':' + i) }; },
    /* ก่อนแก้แผนที่ลงสมุดแล้ว: ดึงของจริงในสมุดกลับมาเป็นร่าง */
    loadArea(y, i) {
      const a = M.areaPlan(y, i), f = {}; if (a.g) { f['g.' + i] = a.g.name; [0, 1, 2].forEach(n => { f['b.' + i + '.' + n] = ((a.g.steps || []).find(s => s.i === 'm' + n) || {}).t || null; }); }
      if (a.h) { f['h.' + i] = a.h.name; f['a.' + i] = a.h.cue || null; f['m.' + i] = a.h.mini || null; f['e.' + i] = a.h.icon || null; } if (Object.keys(f).length) M.setPlan(y, f);
    },
    startOf: (y, q) => { const p = M.plan(y); return p.from && q === M.q0(y) ? p.from : M.qa(y, q); },
    /* ร่างของหนึ่งด้าน → เป้าหมาย งานรายเดือน และนิสัยจริงในสมุด ทำซ้ำได้ ไม่เกิดของซ้ำ */
    commitArea(y, i, today) {
      const a = M.areaPlan(y, i), q = a.q || 1, hue = P.WHEEL[i][1], gid = 'g:' + y + ':' + i, hid = 'h:' + y + ':' + i, old = (a.g && a.g.steps) || [], made = { g: 0, h: 0 };
      if (a.goal) {
        const ms = a.by.map((t, n) => t && { i: 'm' + n, t, d: (old.find(s => s.i === 'm' + n) || {}).d || 0 }).filter(Boolean), steps = [...ms, ...old.filter(s => !/^m[0-2]$/.test(s.i))];
        S.put(gid, 'g', { name: a.goal, year: +y, hue, ar: i, qt: q, steps: steps.length ? steps : null }); made.g = 1;
      } else if (a.g) S.del(gid);
      a.by.forEach((t, n) => { const id = 't:' + y + ':' + i + ':' + n, o = S.get(id); if (t && a.goal) S.put(id, 't', Object.assign({ title: t, goal: [gid, 'm' + n] }, o && o.date ? {} : { ym: y + '-' + Dt.pad(q * 3 - 2 + n) })); else if (o && !o.done) S.del(id); });
      const own = !!M.plan(y)['H.' + i], same = a.hab && !a.h && M.habits().find(h => !h.bad && h.name === a.hab);
      if (a.hab && (own || same)) { const h = same || a.h; if (h) { S.put(h.id, 'h', { name: a.hab, ar: i, cue: a.cue || null, mini: a.mini || null, gid: a.goal ? gid : null }); M.setPlan(y, { ['H.' + i]: h.id }); made.h = 1; } else M.setPlan(y, { ['H.' + i]: null }); }
      else if (own) { if (a.h) S.put(a.h.id, 'h', { gid: null }); M.setPlan(y, { ['H.' + i]: null }); }
      else if (a.hab) { const s = M.startOf(y, q), from = a.h && a.h.from <= today ? a.h.from : s < today ? today : s; S.put(hid, 'h', { name: a.hab, icon: a.icon, hue, ar: i, from, cue: a.cue || null, mini: a.mini || null, gid: a.goal ? gid : null }); made.h = 1; } else if (a.h) S.del(hid);
      return made;
    },
    signPlan(y, f, today) {
      const w = M.lastWheel(today) || {}, keep = { sd: today, at: null }; P.WHEEL.forEach((_, i) => { if (w['s' + i]) keep['s.' + i] = w['s' + i]; }); M.setPlan(y, Object.assign(keep, f));
      const p = M.plan(y), n = { g: 0, h: 0 }; P.WHEEL.forEach((_, i) => { if (!p['q.' + i]) return; const r = M.commitArea(y, i, today); n.g += r.g; n.h += r.h; });
      const from = p.from && p.from > today ? p.from : today; if (p['z.n']) { const f = { mini: p['z.s'] || null, cue: p['z.w'] || null }, was = M.habits().find(h => h.bad && h.name === p['z.n']); if (was) { S.put(was.id, 'h', f); M.setPlan(y, { 'z.h': was.id }); } else S.put('h:' + y + ':z', 'h', Object.assign({ name: p['z.n'], bad: 1, icon: 'prohibit', hue: 'grey', from }, f)); n.h++; }
      [1, 2, 3, 4].forEach(q => { let d = M.qz(y, q); if (d <= from) return; while (Dt.dow(d)) d = Dt.add(d, -1); S.put('t:' + y + ':c' + q, 't', { title: q < 4 ? `Q${q} check-in, then plan Q${q + 1}` : 'Year review, then plan next year', date: d, pri: 1, pl: y + '/c' + q }); });
      return n;
    },

    /* ---------- เงิน (สตางค์) ---------- */
    money: ym => memo('mo' + ym, () => {
      const list = S.all('m').filter(m => m.d && m.d.slice(0, 7) === ym).sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : b.c - a.c); let inc = 0, exp = 0; const by = {};
      for (const m of list) if (m.y === 'i') inc += m.a; else { exp += m.a; by[m.g] = (by[m.g] || 0) + m.a; }
      return { list, inc, exp, net: inc - exp, by: P.EXP.map(e => ({ id: e[0], name: e[1], icon: e[2], hue: e[3], a: by[e[0]] || 0 })).filter(x => x.a).sort((a, b) => b.a - a.a) };
    }),

    /* ---------- เป้าหมาย ---------- */
    goals: y => memo('go' + y, () => S.all('g').filter(g => !y || +g.year === +y).sort(byOrd)),
    prog(g) { if (g.done) return 1; if (g.kind === 'n') return g.target ? Math.min(1, (g.now || 0) / g.target) : 0; const s = g.steps || []; return s.length ? s.filter(x => x.d).length / s.length : 0; },

    /* ---------- วันสำคัญของฉัน ---------- */
    keys: () => S.all('y'),
    keysOn: d => memo('ky' + d, () => S.all('y').filter(k => k.md && Dt.clamp(d.slice(0, 4) + '-' + k.md.slice(0, 2), +k.md.slice(3)) === d && (!k.once || +k.y === +d.slice(0, 4)))),
    nextKey(k, today) { if (k.once) return k.y + '-' + k.md; const at = y => Dt.clamp(y + '-' + k.md.slice(0, 2), +k.md.slice(3)); const y = +today.slice(0, 4); return at(y) >= today ? at(y) : at(y + 1); },
    hol: d => M.opt('hol') ? (HOL[d] || []) : [],
    isOff: d => M.hol(d).some(h => h.h),
    /* ป้ายของวันนั้น: วันหยุด + วันสำคัญของผู้ใช้ */
    tags: d => [...M.hol(d).map(h => ({ n: h.n, off: h.h })), ...M.keysOn(d).map(k => ({ n: k.name + (k.type === 'b' && k.y ? ` (${+d.slice(0, 4) - k.y})` : ''), key: k }))],

    /* ---------- รายการ ---------- */
    lists: () => memo('li', () => S.all('l').sort(byOrd)),
    listItems: id => memo('li' + id, () => S.all('li').filter(i => i.l === id).sort(byOrd)),

    /* ---------- สรุป ---------- */
    span: (from, to, today) => memo('sp' + from + to + today, () => {
      let done = 0, all = 0, focus = 0, notes = 0, mood = [0, 0, 0, 0, 0, 0], best = null;
      for (let d = from; d <= to; d = Dt.add(d, 1)) {
        if (d > today) break; const on = M.tasksOn(d), k = on.filter(x => x.done).length, day = M.day(d);
        all += on.length; done += k; focus += day.fo || 0; if (day.mood) mood[day.mood]++; if (day.note) notes++; if (k && (!best || k > best.n)) best = { d, n: k };
      }
      const hb = M.habits().map(h => Object.assign({ h }, M.rate(h, from, to, today))).filter(x => x.b);
      const ha = hb.reduce((s, x) => s + x.a, 0), hall = hb.reduce((s, x) => s + x.b, 0);
      return { done, all, focus, mood, moods: mood.reduce((a, b) => a + b, 0), notes, best, habits: hb.sort((a, b) => b.a / b.b - a.a / a.b), hrate: hall ? ha / hall : null };
    }),
    /* ค่าของแต่ละวันสำหรับหน้าปี */
    layer(kind, d) {
      if (kind === 'mood') return M.day(d).mood || 0;
      if (kind === 'habit') { const r = M.score(d); if (r === null) return 0; return r === 0 ? 0 : r < .34 ? 1 : r < .67 ? 2 : r < 1 ? 3 : 4; }
      const n = M.tasksOn(d).filter(x => x.done).length; return n === 0 ? 0 : n < 2 ? 1 : n < 4 ? 2 : n < 6 ? 3 : 4;
    },
    find(q) {
      q = q.trim().toLowerCase(); if (!q) return []; const has = s => s && String(s).toLowerCase().includes(q), out = [];
      for (const t of S.all('t')) if (has(t.title) || has(t.note)) out.push({ k: 't', t, d: t.date || '', text: t.title, sub: has(t.title) ? '' : t.note });
      for (const c of M.cats()) if (has(c.name) || (c.al || []).some(has)) out.push({ k: 'c', id: c.id, text: c.name, d: '9' });
      for (const x of S.all('d')) if (has(x.note)) out.push({ k: 'd', d: x.id.slice(2), text: x.note });
      for (const x of S.all('li')) if (has(x.n)) out.push({ k: 'li', id: x.l, text: x.n, sub: (S.get(x.l) || {}).name, d: '' });
      for (const x of S.all('g')) if (has(x.name)) out.push({ k: 'g', text: x.name, d: '' });
      for (const x of M.habits()) if (has(x.name) || has(x.cue) || has(x.mini)) out.push({ k: 'h', text: P.hname(x), sub: has(x.name) ? '' : has(x.cue) ? x.cue : x.mini, d: '' });
      for (const x of S.all('m')) if (has(x.n)) out.push({ k: 'm', text: x.n, d: x.d, a: x.a });
      for (const x of S.all('y')) if (has(x.name)) out.push({ k: 'y', text: x.name, d: '' });
      return out.sort((a, b) => a.d < b.d ? 1 : -1).slice(0, 60);
    }
  };
  return M;
};

/* ================= ปฏิทินมือถือ (.ics) ================= */
P.ics = function (list, skip = () => []) {
  const esc = s => String(s || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');
  const fold = s => { const out = []; let cur = '', n = 0; for (const ch of s) { const z = ch.codePointAt(0) < 128 ? 1 : ch.codePointAt(0) < 2048 ? 2 : ch.codePointAt(0) < 65536 ? 3 : 4; if (n + z > 73) { out.push(cur); cur = ' '; n = 1; } cur += ch; n += z; } out.push(cur); return out.join('\r\n'); };
  const d8 = d => d.replace(/-/g, ''), t6 = t => t.replace(':', '') + '00', now = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//jodjat//planner//TH', 'CALSCALE:GREGORIAN'];
  for (const t of list) {
    L.push('BEGIN:VEVENT', 'UID:' + t.id + '@jodjat', 'DTSTAMP:' + now, 'SUMMARY:' + esc(t.title)); if (t.note) L.push('DESCRIPTION:' + esc(t.note));
    if (t.time) { const e = P.mins(t.time) + (t.dur || 30), d2 = e >= 1440 ? Dt.add(t.date, 1) : t.date; L.push('DTSTART:' + d8(t.date) + 'T' + t6(t.time), 'DTEND:' + d8(d2) + 'T' + t6(Dt.pad(Math.floor(e / 60) % 24) + ':' + Dt.pad(e % 60))); }
    else L.push('DTSTART;VALUE=DATE:' + d8(t.date), 'DTEND;VALUE=DATE:' + d8(Dt.add(t.date, 1)));
    if (t.rep) {
      const r = t.rep, wd = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'], md = r.md || Dt.day(t.date); let s = 'RRULE:FREQ=' + { d: 'DAILY', w: 'WEEKLY', m: 'MONTHLY', y: 'YEARLY' }[r.f] + ';INTERVAL=' + (r.i || 1);
      if (r.f === 'w') s += ';BYDAY=' + (r.wd && r.wd.length ? r.wd : [Dt.dow(t.date)]).map(x => wd[x]).join(',') + ';WKST=MO';
      if (r.f === 'm' && md > 28) s += ';BYMONTHDAY=' + Array.from({ length: md - 27 }, (_, i) => 28 + i).join(',') + ';BYSETPOS=-1';
      if (r.end) s += ';UNTIL=' + d8(r.end) + (t.time ? 'T235959' : ''); L.push(s);
      for (const d of skip(t)) L.push(t.time ? 'EXDATE:' + d8(d) + 'T' + t6(t.time) : 'EXDATE;VALUE=DATE:' + d8(d));
    }
    L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(t.title), 'TRIGGER:' + (t.time ? (t.al === 0 ? 'PT0M' : '-PT15M') : 'PT9H'), 'END:VALARM', 'END:VEVENT');
  }
  L.push('END:VCALENDAR'); return L.map(fold).join('\r\n') + '\r\n';
};

if (typeof module !== 'undefined' && module.exports) module.exports = P;
})(typeof window !== 'undefined' ? window : globalThis);
