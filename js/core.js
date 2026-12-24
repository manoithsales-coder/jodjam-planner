/* จดจำ — แกนระบบ: วันที่, ที่เก็บข้อมูล, การรวมข้อมูลจากหลายเครื่อง
   ไม่มีเรื่องหน้าจอในไฟล์นี้ ทดสอบด้วย Node ได้ (test/core.test.mjs) */
(function (root) {
'use strict';
const P = root.P = root.P || {};

/* ================= วันที่ — ใช้ข้อความ YYYY-MM-DD ตามเวลาเครื่องเสมอ ================= */
const pad = n => String(n).padStart(2, '0');
const Dt = P.dt = {
  pad,
  iso: d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()),
  of: s => { const a = s.split('-'); return new Date(+a[0], a[1] - 1, +a[2] || 1, 12); },
  today: () => Dt.iso(new Date()),
  num: s => Date.UTC(+s.slice(0, 4), s.slice(5, 7) - 1, +s.slice(8, 10)) / 864e5,
  add: (s, n) => new Date((Dt.num(s) + n) * 864e5).toISOString().slice(0, 10),
  addM: (ym, n) => { const [y, m] = ym.split('-').map(Number); const k = y * 12 + m - 1 + n; return Math.floor(k / 12) + '-' + pad(k % 12 + 1); },
  ym: s => s.slice(0, 7),
  dow: s => (Dt.num(s) + 4) % 7,
  day: s => +s.slice(8, 10),
  diff: (a, b) => Dt.num(b) - Dt.num(a),
  dim: ym => { const [y, m] = ym.split('-').map(Number); return new Date(y, m, 0).getDate(); },
  /* วันเดียวกันในเดือนอื่น ถ้าเดือนนั้นสั้นกว่าให้ใช้วันสุดท้าย */
  clamp: (ym, day) => ym + '-' + pad(Math.min(day, Dt.dim(ym))),
  weekStart: (s, ws) => Dt.add(s, -((Dt.dow(s) - ws + 7) % 7)),
  week: (s, ws) => { const a = Dt.weekStart(s, ws); return [0, 1, 2, 3, 4, 5, 6].map(i => Dt.add(a, i)); },
  /* ตารางเดือน 5–6 แถว ช่องนอกเดือนเป็นวันของเดือนข้างเคียง */
  grid: (ym, ws) => {
    const out = []; let s = Dt.weekStart(ym + '-01', ws);
    do { const r = []; for (let i = 0; i < 7; i++) { r.push(s); s = Dt.add(s, 1); } out.push(r); } while (Dt.ym(s) === ym);
    return out;
  },
  M: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  m: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  W: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  w: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  mi: s => +s.slice(5, 7) - 1
};

/* ================= รวมข้อมูล =================
   ข้อมูลทุกชิ้นคือ {id, k ชนิด, c เวลาสร้าง, t:{ช่อง: เวลาแก้}, ...ช่องข้อมูล}
   รวมกันทีละช่อง ใครแก้ทีหลังชนะ จึงแก้คนละช่องจากสองเครื่องได้โดยไม่ทับกัน */
const META = { id: 1, k: 1, c: 1, t: 1 };
const ANCHOR = { t: ['date', 'ym'], m: ['d'] };          // ช่องที่บอกว่าข้อมูลที่ลบแล้วอยู่กล่องไหน
const J = v => JSON.stringify(v);
const stamp = (it, f) => it.t && it.t[f] !== undefined ? it.t[f] : (f in it ? it.c : 0);
const fields = it => { const s = new Set(); for (const f in it) if (!META[f]) s.add(f); if (it.t) for (const f in it.t) s.add(f); return s; };

/* คืน true ถ้า a มีอะไรใหม่กว่า b */
const wins = (a, b, f) => { const x = stamp(a, f), y = stamp(b, f); return x > y || (x === y && (J(a[f]) || '') > (J(b[f]) || '')); };
function ahead(a, b) {
  if (!b) return true;
  for (const f of fields(a)) if (wins(a, b, f)) return true;
  return false;
}
function join(a, b) {
  if (!a) return b; if (!b) return a;
  const c = Math.min(a.c, b.c), o = { id: a.id, k: a.k, c, t: {} };
  for (const f of new Set([...fields(a), ...fields(b)])) {
    const w = wins(b, a, f) ? b : a, ts = stamp(w, f);
    if (w[f] !== undefined) o[f] = w[f];
    if (ts !== c || w[f] === undefined) o.t[f] = ts;
  }
  return o;
}
P.crdt = { join, ahead, stamp };

/* กล่องเก็บ: แยกรายเดือนเพื่อให้แต่ละกล่องไม่โต */
function bucketOf(it) {
  if (it.k === 't') return it.date ? 't-' + it.date.slice(0, 7) : it.ym ? 't-' + it.ym : 't-inbox';
  if (it.k === 'd') return 'd-' + it.id.slice(2, 9);
  if (it.k === 'm') return 'm-' + (it.d || '0000-00').slice(0, 7);
  if (it.k === 'l' || it.k === 'li') return 'lists';
  return 'core';
}
P.bucketOf = bucketOf;

const uid = p => p + Date.now().toString(36).slice(-6) + Math.random().toString(36).slice(2, 8);
P.uid = uid;

/* ================= ที่เก็บข้อมูลในหน่วยความจำ ================= */
P.createStore = function ({ now = Date.now } = {}) {
  const items = new Map(), kinds = new Map(), subs = new Set(), changed = new Set();
  let ver = 0, clock = 0, rec = null, depth = 0;

  const tick = () => (clock = Math.max(clock + 1, now()));
  const seat = it => { items.set(it.id, it); let m = kinds.get(it.k); if (!m) kinds.set(it.k, m = new Map()); if (it.x) m.delete(it.id); else m.set(it.id, it); };
  const note = (id, prev) => { if (rec && !rec.has(id)) rec.set(id, prev || null); };
  const fire = src => { if (depth) return; ver++; const b = new Set(changed); changed.clear(); subs.forEach(f => f(b, src)); };

  const S = {
    get ver() { return ver; },
    get: id => { const it = items.get(id); return it && !it.x ? it : undefined; },
    raw: id => items.get(id),
    all: k => { const m = kinds.get(k); return m ? [...m.values()] : []; },
    size: () => { let n = 0; kinds.forEach((m, k) => { if (k !== 's') n += m.size; }); return n; },
    on: f => { subs.add(f); return () => subs.delete(f); },

    put(id, k, patch) {
      for (const f in patch) if (META[f]) throw new Error('ชื่อช่องสงวน: ' + f);
      const old = items.get(id), ts = tick(); let it;
      if (!old) {
        it = { id, k, c: ts };
        for (const f in patch) if (patch[f] !== undefined && patch[f] !== null) it[f] = patch[f];
      } else {
        if (old.x) patch = Object.assign({}, patch, { x: null });
        it = Object.assign({}, old, { t: Object.assign({}, old.t) }); let n = 0;
        for (const f in patch) {
          const v = patch[f] === null ? undefined : patch[f];
          if (J(it[f]) === J(v)) continue;
          if (v === undefined) delete it[f]; else it[f] = v;
          it.t[f] = ts; n++;
        }
        if (!n) return old;
      }
      note(id, old); if (old) changed.add(bucketOf(old)); seat(it); changed.add(bucketOf(it)); fire('local');
      return it;
    },
    /* ลบ = ล้างเนื้อหาทุกช่องแล้วติดป้ายว่าลบ เครื่องอื่นจึงรู้ว่าลบไม่ใช่ยังไม่ได้รับ */
    del(id) {
      const old = items.get(id); if (!old || old.x) return;
      const keep = ANCHOR[old.k] || [], patch = { x: 1 };
      for (const f of fields(old)) if (!keep.includes(f) && f !== 'x') patch[f] = null;
      S.put(id, old.k, patch);
    },
    /* ทำหลายอย่างเป็นครั้งเดียว คืนฟังก์ชันสำหรับเลิกทำ */
    tx(fn) {
      const outer = rec; const mine = rec || new Map(); rec = mine; depth++;
      try { fn(S); } finally { depth--; rec = outer; }
      if (!depth && changed.size) fire('local');
      return () => S.tx(() => { for (const [id, prev] of mine) S.restore(id, prev); });
    },
    restore(id, prev) {
      const cur = items.get(id);
      if (!prev || prev.x) return S.del(id);
      const patch = {}; if (cur && !cur.x) for (const f of fields(cur)) patch[f] = null;
      for (const f in prev) if (!META[f]) patch[f] = prev[f];
      S.put(id, prev.k, patch);
    },
    /* รับข้อมูลจากที่อื่น คืนจำนวนชิ้นที่เปลี่ยน */
    merge(list, src = 'remote') {
      let n = 0; const dead = now() - 180 * 864e5;
      for (const r of list) {
        if (!r || !r.id || !r.k || !(r.c > 0)) continue;
        if (r.x && stamp(r, 'x') < dead && r.k !== 'c') continue;
        const old = items.get(r.id); clock = Math.max(clock, r.c);
        if (r.t) for (const f in r.t) if (r.t[f] > clock) clock = r.t[f];
        if (old && !ahead(r, old)) continue;
        const it = join(old, r); if (old) changed.add(bucketOf(old)); seat(it); changed.add(bucketOf(it)); n++;
      }
      if (n) fire(src);
      return n;
    },
    /* นำเข้าไฟล์สำรอง: ของที่เคยลบไปแล้วให้กลับมา ของที่ยังอยู่ใช้อันที่แก้ล่าสุด */
    adopt(list) {
      const gone = list.filter(r => r && items.get(r.id) && items.get(r.id).x && !r.x);
      S.merge(list.filter(r => !gone.includes(r)), 'local');
      S.tx(() => { for (const r of gone) { const p = {}; for (const f in r) if (!META[f]) p[f] = r[f]; S.put(r.id, r.k, p); } });
    },
    bucket: b => { const o = []; items.forEach(it => { if (bucketOf(it) === b) o.push(it); }); return o; },
    buckets: () => { const s = new Set(); items.forEach(it => s.add(bucketOf(it))); return s; },
    dump: () => [...items.values()].filter(it => !it.x),
    clear: () => S.tx(() => { for (const it of [...items.values()]) if (!it.x) S.del(it.id); })
  };
  return S;
};

/* ================= เก็บลงเครื่อง: IndexedDB ถ้าไม่มีใช้ localStorage ================= */
P.createDisk = function (name) {
  let db = null, mode = 'none';
  const req = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const LS = name + ':';
  return {
    get mode() { return mode; },
    async load() {
      try {
        const o = indexedDB.open(name, 1);
        o.onupgradeneeded = () => o.result.createObjectStore('b');
        db = await Promise.race([req(o), new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 3000))]);
        const s = db.transaction('b').objectStore('b');
        const v = await req(s.getAll()); mode = 'idb'; return v.flat();
      } catch (e) {
        db = null;
        try {
          const out = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(LS)) out.push(...JSON.parse(localStorage.getItem(k))); }
          localStorage.setItem(name + '?', '1'); mode = 'ls'; return out;
        } catch (e2) { mode = 'none'; return []; }
      }
    },
    /* รวมกับของที่แท็บอื่นอาจเขียนไว้ก่อน แล้วค่อยบันทึก */
    async save(b, list) {
      const mix = old => { const m = new Map((old || []).map(i => [i.id, i])); for (const i of list) m.set(i.id, join(m.get(i.id), i)); return [...m.values()]; };
      if (mode === 'idb') {
        const tr = db.transaction('b', 'readwrite'), s = tr.objectStore('b');
        const old = await req(s.get(b)); s.put(mix(old), b);
        return new Promise((ok, no) => { tr.oncomplete = () => ok(); tr.onerror = tr.onabort = () => no(tr.error); });
      }
      if (mode === 'ls') localStorage.setItem(LS + b, J(mix(JSON.parse(localStorage.getItem(LS + b) || '[]'))));
    },
    async wipe() {
      if (mode === 'idb') { const tr = db.transaction('b', 'readwrite'); tr.objectStore('b').clear(); await new Promise(ok => { tr.oncomplete = ok; tr.onerror = ok; }); }
      if (mode === 'ls') for (const k of Object.keys(localStorage)) if (k.startsWith(LS)) localStorage.removeItem(k);
    }
  };
};

/* ================= ซิงก์กับที่เก็บของบัญชี Claude =================
   หนึ่งกล่องต่อหนึ่งเอกสาร ใต้ data/users/<id>/ ซึ่งเห็นได้เฉพาะเจ้าของ
   ห้ามเขียนก่อนได้รับข้อมูลจริงรอบแรก ไม่งั้นอาจทับของที่เครื่องอื่นบันทึกไว้ */
const MAX = 200000;                                         // ไบต์ต่อเอกสาร (ที่เก็บรับได้ 256 KiB)
const bytes = s => { let n = 0; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); n += c < 128 ? 1 : c < 2048 ? 2 : c >= 0xD800 && c < 0xE000 ? 2 : 3; } return n; };
P.createSync = function ({ store, db, id, onStatus = () => {}, wait = 900, limit = 10000, timer = setTimeout }) {
  const col = db.collection('data/users/' + id);
  const remote = new Map(), dirty = new Set(), busy = new Set();
  let ready = false, dead = false, h = 0, back = 0, status = 'connecting', first = null;
  const firstRead = new Promise(ok => { first = ok; });
  const say = (s, e) => { if (s !== status || e) { status = s; onStatus(s, e); } };
  const base = d => d.split('~')[0];

  const late = timer(() => { if (!ready && !dead) { say('offline'); first(false); } }, limit);
  const stop = col.onSnapshot(snap => {
    const seen = new Map(), all = [];
    for (const d of snap.docs) {
      const body = d.data(); if (!body || !Array.isArray(body.items)) continue;
      const b = base(d.id); let m = seen.get(b); if (!m) seen.set(b, m = new Map());
      for (const it of body.items) { m.set(it.id, m.has(it.id) ? join(m.get(it.id), it) : it); all.push(it); }
    }
    seen.forEach((m, b) => { if (!busy.has(b)) remote.set(b, m); });
    if (all.length) store.merge(all, 'remote');
    if (snap.metadata.fromCache) { if (all.length) first(true); return; }
    clearTimeout(late); ready = true; first(true);
    for (const b of store.buckets()) if (lag(b)) dirty.add(b);
    if (dirty.size) soon(); else if (!busy.size) say('synced');
  }, e => { dead = true; clearTimeout(late); first(false); say('offline', e); });

  const lag = b => { const r = remote.get(b); return store.bucket(b).some(it => ahead(it, r && r.get(it.id))); };
  function soon(ms = wait) { if (dead) return; clearTimeout(h); h = timer(flush, ms); }
  function chunks(list) {
    const out = [[]]; let n = 0;
    for (const it of list) { const z = bytes(J(it)) + 1; if (n + z > MAX && out[out.length - 1].length) { out.push([]); n = 0; } out[out.length - 1].push(it); n += z; }
    return out;
  }
  async function flush() {
    if (!ready || dead) return;
    const todo = [...dirty].filter(b => !busy.has(b)); if (!todo.length) return;
    say('saving');
    await Promise.all(todo.map(async b => {
      dirty.delete(b); busy.add(b);
      const list = store.bucket(b);
      try {
        const parts = chunks(list);
        for (let i = 0; i < parts.length; i++) await col.doc(b + (i ? '~' + i : '')).set({ v: 1, items: parts[i] });
        remote.set(b, new Map(list.map(it => [it.id, it]))); back = 0;
      } catch (e) {
        const code = e && e.code;
        if (code === 'revoked' || code === 'not_granted' || code === 'capability_disabled' || code === 'capability_removed') { dead = true; say('offline', e); }
        else if (code === 'quota_exceeded' || code === 'invalid_argument') say('error', e);
        else { dirty.add(b); back = Math.min(back ? back * 2 : 2000, 60000); say('offline', e); soon(back); }
      } finally { busy.delete(b); }
    }));
    if (dead || status === 'error') return;
    if (dirty.size) { if (!back) soon(); } else if (!busy.size) say('synced');
  }
  const off = store.on((bs, src) => { if (src === 'remote') return; bs.forEach(b => dirty.add(b)); if (ready) { if (status !== 'offline') say('saving'); soon(); } });

  return { firstRead, flush, get status() { return status; }, get ready() { return ready; }, close() { dead = true; clearTimeout(h); clearTimeout(late); off(); stop(); } };
};

if (typeof module !== 'undefined' && module.exports) module.exports = P;
})(typeof window !== 'undefined' ? window : globalThis);
