/* จดจำ — อ่านข้อความไทยที่พิมพ์รวดเดียว แล้วแยกวัน เวลา หมวด การทำซ้ำ และจำนวนเงินออกมา
   P.parse("ประชุมทีม พรุ่งนี้ บ่าย 2 ครึ่ง #งาน") */
(function (root) {
'use strict';
const P = root.P, Dt = P.dt;

const NUM = { 'หนึ่ง': 1, 'นึง': 1, 'สอง': 2, 'สาม': 3, 'สี่': 4, 'ห้า': 5, 'หก': 6, 'เจ็ด': 7, 'แปด': 8, 'เก้า': 9, 'สิบ': 10, 'สิบเอ็ด': 11 };
const N = '(\\d{1,2}|สิบเอ็ด|สิบ|หนึ่ง|นึง|สอง|สาม|สี่|ห้า|หก|เจ็ด|แปด|เก้า)';
const num = s => NUM[s] || +s;
const DAY = '(อาทิตย์|จันทร์|อังคาร|พุธ|พฤหัสบดี|พฤหัสฯ|พฤหัส|ศุกร์|เสาร์)';
const dayNo = s => s[0] === 'พ' ? (s.startsWith('พฤ') ? 4 : 3) : { 'อา': 0, 'จั': 1, 'อั': 2, 'ศุ': 5, 'เส': 6 }[s.slice(0, 2)];
const MON = [['มกราคม', 'มกรา', 'ม.ค.', 'ม.ค', 'มค'], ['กุมภาพันธ์', 'กุมภา', 'ก.พ.', 'ก.พ', 'กพ'], ['มีนาคม', 'มีนา', 'มี.ค.', 'มี.ค', 'มีค'], ['เมษายน', 'เมษา', 'เม.ย.', 'เม.ย', 'เมย'], ['พฤษภาคม', 'พฤษภา', 'พ.ค.', 'พ.ค', 'พค'], ['มิถุนายน', 'มิถุนา', 'มิ.ย.', 'มิ.ย', 'มิย'], ['กรกฎาคม', 'กรกฎา', 'ก.ค.', 'ก.ค', 'กค'], ['สิงหาคม', 'สิงหา', 'ส.ค.', 'ส.ค', 'สค'], ['กันยายน', 'กันยา', 'ก.ย.', 'ก.ย', 'กย'], ['ตุลาคม', 'ตุลา', 'ต.ค.', 'ต.ค', 'ตค'], ['พฤศจิกายน', 'พฤศจิกา', 'พ.ย.', 'พ.ย', 'พย'], ['ธันวาคม', 'ธันวา', 'ธ.ค.', 'ธ.ค', 'ธค']];
const MIDX = {}; MON.forEach((a, i) => a.forEach(s => { MIDX[s] = i + 1; }));
const MRE = '(' + Object.keys(MIDX).sort((a, b) => b.length - a.length).map(s => s.replace(/\./g, '\\.')).join('|') + ')';
const E = '(?=$|[\\s,.;:)])', B = '(^|[\\s,(])';

/* อังกฤษ */
const EDAY = '(sunday|monday|tuesday|wednesday|thursday|friday|saturday|sun|mon|tues|tue|wed|thurs|thur|thu|fri|sat)s?', EFULL = '(sunday|monday|tuesday|wednesday|thursday|friday|saturday|mon|tues|tue|wed|thurs|thur|thu|fri)';
const eday = s => ['su', 'mo', 'tu', 'we', 'th', 'fr', 'sa'].indexOf(s.slice(0, 2).toLowerCase());
const EMON = '(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sept|sep|oct|nov|dec)';
const emon = s => ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'].indexOf(s.slice(0, 3).toLowerCase()) + 1;

const hm = (h, m) => h >= 0 && h < 24 && m >= 0 && m < 60 ? Dt.pad(h) + ':' + Dt.pad(m) : null;
const mins = t => +t.slice(0, 2) * 60 + +t.slice(3, 5);
P.mins = mins;
const year = (s, y0) => { if (!s) return 0; let y = +s; if (s.length <= 2) y += y >= 60 ? 2500 : 2000; if (y > 2400) y -= 543; return y > 1900 && y < 2200 ? y : 0; };
const real = (y, m, d) => m >= 1 && m <= 12 && d >= 1 && d <= Dt.dim(y + '-' + Dt.pad(m)) ? y + '-' + Dt.pad(m) + '-' + Dt.pad(d) : null;

/* เวลาแบบไทย: คืน {t, i, n} ตำแหน่งในข้อความ */
const HALF = '(?:\\s*(ครึ่ง|ตรง))?';
const CLOCK = [
  [/\b(?:at\s+)?(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)\b/i, m => +m[1] < 1 || +m[1] > 12 ? null : hm(+m[1] % 12 + (/p/i.test(m[3]) ? 12 : 0), +(m[2] || 0))],
  [/(?:\bat\s+|@\s*)(\d{1,2})[:.](\d{2})(?!\d|\s*[ap]m)/i, m => hm(+m[1], +m[2])],
  [/\b(?:at\s+)?noon\b/i, () => '12:00'], [/\b(?:at\s+)?midnight\b/i, () => '23:59'],
  [new RegExp('(\\d{1,2})[:.](\\d{2})(?!\\d)(?:\\s*(?:น\\.?(?![ก-ฮ])|นาฬิกา))?(?!\\s*(?:บาท|บ\\.|฿|%|กก|กม|เมตร|ลิตร))'), m => hm(+m[1], +m[2])],
  [new RegExp('(\\d{1,2})\\s*(?:น\\.(?![ก-ฮ])|นาฬิกา)'), m => hm(+m[1], 0)],
  [/เที่ยงคืน/, () => '23:59'],
  [/(?:ตอน)?เที่ยง(?:วัน)?(?:\s*(ครึ่ง|ตรง))?(?!ว)/, m => m[1] === 'ครึ่ง' ? '12:30' : '12:00'],
  [new RegExp('บ่ายโมง' + HALF), m => hm(13, m[1] === 'ครึ่ง' ? 30 : 0)],
  [new RegExp('บ่าย\\s*' + N + '(?:\\s*โมง)?' + HALF), m => { const n = num(m[1]); return n >= 1 && n <= 5 ? hm(12 + n, m[2] === 'ครึ่ง' ? 30 : 0) : null; }],
  [new RegExp('ตี\\s*' + N + HALF), m => { const n = num(m[1]); return n >= 1 && n <= 5 ? hm(n, m[2] === 'ครึ่ง' ? 30 : 0) : null; }],
  [new RegExp(N + '\\s*โมง\\s*เย็น' + HALF), m => { const n = num(m[1]); return n >= 3 && n <= 7 ? hm(12 + n, m[2] === 'ครึ่ง' ? 30 : 0) : null; }],
  [new RegExp(N + '\\s*โมง(?:\\s*(เช้า))?' + HALF + '(?:\\s*(เช้า))?'), m => { const n = num(m[1]), am = m[2] || m[4]; if (n < 1 || n > 11) return null; const h = am ? (n <= 5 ? n + 6 : n) : n <= 5 ? n + 12 : n; return hm(h, m[3] === 'ครึ่ง' ? 30 : 0); }],
  [new RegExp('(?:' + N + '\\s*)?ทุ่ม(?:นึง|หนึ่ง)?' + HALF), m => { const n = m[1] ? num(m[1]) : 1; return n >= 1 && n <= 5 ? hm(18 + n, m[2] === 'ครึ่ง' ? 30 : 0) : null; }]
];
function clock(s, from = 0) {
  let best = null;
  for (const [re, f] of CLOCK) {
    const m = re.exec(s.slice(from)); if (!m) continue;
    const t = f(m); if (!t) continue;
    const i = from + m.index;
    if (!best || i < best.i || (i === best.i && m[0].length > best.n)) best = { t, i, n: m[0].length };
  }
  return best;
}

/* ข้อความหลายบรรทัดที่วางมา → ทีละเรื่อง ตัดขีด จุด เลขข้อ และช่องติ๊กข้างหน้าออก */
P.lines = t => String(t || '').split(/\r?\n/).map(s => s.replace(/^[\s\u200b]*(?:\[[ xX]?\]|[-*•◦▪‣–—☐☑✓✔□]|\d{1,2}[.)](?!\d))?\s*/, '').trim()).filter(Boolean);

P.parse = function (text, { base = Dt.today(), cats = [], skip = {}, day } = {}) {
  /* เลขไทยเป็นเลขอารบิก ความยาวข้อความไม่เปลี่ยน */
  let s = String(text || '').replace(/[๐-๙]/g, c => String(c.charCodeAt(0) - 0x0E50)).replace(/\u00a0/g, ' ');
  const out = { title: '', date: null, time: null, dur: 0, cat: null, pri: 0, rep: null, amt: 0, hits: {} };
  const cut = (i, n, key) => { out.hits[key] = (out.hits[key] ? out.hits[key] + ' ' : '') + s.slice(i, i + n).trim(); s = s.slice(0, i) + '\u0001' + s.slice(i + n); };
  const take = (re, key, f) => { if (skip[key]) return false; const m = re.exec(s); if (!m) return false; const v = f(m); if (v === false) return false; const lead = typeof v === 'number' ? v : 0; cut(m.index + lead, m[0].length - lead, key); return true; };
  const near = (y, m, d) => { let r = real(y, m, d); if (r && Dt.diff(r, base) > 30) r = real(y + 1, m, d) || r; return r; };
  const y0 = +base.slice(0, 4), m0 = +base.slice(5, 7), d0 = +base.slice(8);

  /* หมวด */
  if (!skip.cat) {
    const m = /#([^\s#]+)/.exec(s);
    if (m) { const q = m[1].toLowerCase(); const c = cats.find(c => c.name.toLowerCase() === q) || cats.find(c => (c.al || []).includes(q)) || cats.find(c => c.name.toLowerCase().startsWith(q)) || cats.find(c => q.startsWith(c.name.toLowerCase())); if (c) { out.cat = c.id; cut(m.index, m[0].length, 'cat'); } }
  }
  /* สำคัญ */
  if (!skip.pri) {
    if (!take(/!+/, 'pri', () => { out.pri = 1; }))
      take(new RegExp(B + '(ด่วนมาก|ด่วน|สำคัญมาก|สำคัญ|urgent|asap)(?=$|[\\s,])', 'i'), 'pri', m => { out.pri = 1; return m[1].length; });
  }
  /* จำนวนเงิน */
  take(/฿\s*(\d[\d,]*(?:\.\d{1,2})?)|(\d[\d,]*(?:\.\d{1,2})?)\s*(?:บาท|บ\.(?![ก-ฮ])|฿|(?:baht|thb)\b)/i, 'amt', m => { const a = Math.round(parseFloat((m[1] || m[2]).replace(/,/g, '')) * 100); if (!(a > 0)) return false; out.amt = a; });

  /* ทำซ้ำ */
  if (!skip.rep) {
    const weekly = (list, i, n) => { out.rep = { f: 'w', i: 1, wd: [...new Set(list)].sort() }; cut(i, n, 'rep'); };
    let m;
    if ((m = /ทุก\s*(?:วันทำงาน|วันธรรมดา)|ทุก\s*(?:วัน)?\s*จันทร์\s*(?:-|–|ถึง)\s*(?:วัน)?ศุกร์/.exec(s))) weekly([1, 2, 3, 4, 5], m.index, m[0].length);
    else if ((m = /ทุก\s*(?:เสาร์\s*-?\s*อาทิตย์|วันหยุดสุดสัปดาห์|สุดสัปดาห์)/.exec(s))) weekly([0, 6], m.index, m[0].length);
    else if ((m = new RegExp('ทุก\\s*วัน\\s*' + DAY + '(?:\\s*(?:,|และ|กับ|/)?\\s*(?:วัน)?' + DAY + ')*').exec(s)) ||
             (m = new RegExp('ทุก\\s*(?!อาทิตย์)' + DAY + '(?:\\s*(?:,|และ|กับ|/)?\\s*(?:วัน)?' + DAY + ')*').exec(s)))
      weekly((m[0].match(new RegExp(DAY, 'g')) || []).map(dayNo), m.index, m[0].length);
    else if ((m = /ทุก\s*สิ้นเดือน/.exec(s))) { out.rep = { f: 'm', i: 1, md: 31 }; out.date = Dt.clamp(Dt.ym(base), 31); cut(m.index, m[0].length, 'rep'); }
    else if ((m = /ทุก\s*วันที่\s*(\d{1,2})(?:\s*ของ(?:ทุก)?เดือน)?/.exec(s)) && +m[1] >= 1 && +m[1] <= 31) {
      out.rep = { f: 'm', i: 1 }; let ym = Dt.ym(base); if (Dt.clamp(ym, +m[1]) < base) ym = Dt.addM(ym, 1);
      out.date = Dt.clamp(ym, +m[1]); if (+m[1] > Dt.dim(ym)) out.rep.md = +m[1]; cut(m.index, m[0].length, 'rep');
    }
    else if ((m = /ทุก\s*(\d{1,2})\s*(วัน|สัปดาห์|อาทิตย์|เดือน|ปี)/.exec(s)) && +m[1] > 0) { out.rep = { f: { 'วัน': 'd', 'เดือน': 'm', 'ปี': 'y' }[m[2]] || 'w', i: +m[1] }; cut(m.index, m[0].length, 'rep'); }
    else if ((m = /ทุก\s*(วัน|สัปดาห์|อาทิตย์|เดือน|ปี)(?![ก-ฮ]*ที่)/.exec(s))) { out.rep = { f: { 'วัน': 'd', 'เดือน': 'm', 'ปี': 'y' }[m[1]] || 'w', i: 1 }; cut(m.index, m[0].length, 'rep'); }
    else if ((m = /\b(?:every\s+weekday|weekdays|every\s+work(?:ing)?\s*day)\b/i.exec(s))) weekly([1, 2, 3, 4, 5], m.index, m[0].length);
    else if ((m = /\b(?:every\s+weekend|weekends)\b/i.exec(s))) weekly([0, 6], m.index, m[0].length);
    else if ((m = new RegExp('\\bevery\\s+(other\\s+)?' + EDAY + '\\b(?:\\s*(?:,|and|&|/)?\\s*' + EDAY + '\\b)*', 'i').exec(s))) { const two = !!m[1]; weekly((m[0].match(new RegExp('\\b' + EDAY + '\\b', 'gi')) || []).map(eday), m.index, m[0].length); if (two) out.rep.i = 2; }
    else if ((m = /\b(?:every\s+month\s*-?\s*end|every\s+end\s+of\s+(?:the\s+)?month|last\s+day\s+of\s+(?:the|every|each)\s+month)\b/i.exec(s))) { out.rep = { f: 'm', i: 1, md: 31 }; out.date = Dt.clamp(Dt.ym(base), 31); cut(m.index, m[0].length, 'rep'); }
    else if ((m = /\b(?:every\s+(\d{1,2})(?:st|nd|rd|th)|monthly\s+on\s+(?:the\s+)?(\d{1,2})(?:st|nd|rd|th)?)\b(?:\s+of\s+(?:the|every|each)\s+month)?/i.exec(s)) && +(m[1] || m[2]) >= 1 && +(m[1] || m[2]) <= 31) {
      const n = +(m[1] || m[2]); out.rep = { f: 'm', i: 1 }; let ym = Dt.ym(base); if (Dt.clamp(ym, n) < base) ym = Dt.addM(ym, 1); out.date = Dt.clamp(ym, n); if (n > Dt.dim(ym)) out.rep.md = n; cut(m.index, m[0].length, 'rep');
    }
    else if ((m = /\bevery\s+(\d{1,2}|other)\s+(day|week|month|year)s?\b/i.exec(s)) && m[1] !== '0') { out.rep = { f: m[2][0].toLowerCase(), i: +m[1] || 2 }; cut(m.index, m[0].length, 'rep'); }
    else if ((m = /\b(?:every\s*(?:day|week|month|year)|daily|weekly|monthly|yearly|annually)\b/i.exec(s))) { const u = m[0].toLowerCase().replace(/^every\s*/, ''); out.rep = { f: u[0] === 'a' ? 'y' : u[0], i: 1 }; cut(m.index, m[0].length, 'rep'); }
  }

  /* วัน */
  const setD = d => { if (!d) return false; out.date = d; };
  if (!skip.date && !out.date) {
    take(/อีก\s*(\d{1,3})\s*(วัน|สัปดาห์|อาทิตย์|เดือน)/, 'date', m => setD(m[2] === 'เดือน' ? Dt.clamp(Dt.addM(Dt.ym(base), +m[1]), d0) : Dt.add(base, +m[1] * (m[2] === 'วัน' ? 1 : 7)))) ||
    take(/มะรืน(?:นี้)?/, 'date', () => setD(Dt.add(base, 2))) ||
    take(/(?:วัน)?พรุ่งนี้|พน\.?(?=$|\s)/, 'date', () => setD(Dt.add(base, 1))) ||
    take(/เมื่อวาน(?:นี้)?/, 'date', () => setD(Dt.add(base, -1))) ||
    take(/วันนี้/, 'date', () => setD(base)) ||
    take(/คืนนี้|เย็นนี้|เช้านี้|บ่ายนี้/, 'date', () => setD(base)) ||
    take(new RegExp('(?:วันที่\\s*)?(\\d{1,2})\\s*' + MRE + '\\s*(?:พ\\.?ศ\\.?|ค\\.?ศ\\.?|ปี)?\\s*(\\d{4}|\\d{2})(?![\\d:.]|\\s*(?:โมง|ทุ่ม|น\\.|นาฬิกา))'), 'date', m => { const y = year(m[3]); return Math.abs(y - y0) <= 15 ? setD(real(y, MIDX[m[2]], +m[1])) : false; }) ||
    take(new RegExp('(?:วันที่\\s*)?(\\d{1,2})\\s*' + MRE), 'date', m => setD(near(y0, MIDX[m[2]], +m[1]))) ||
    take(/(?:วันที่\s*)?(\d{1,2})\/(\d{1,2})(?:\/(\d{4}|\d{2}))?(?!\d)/, 'date', m => { const y = year(m[3]); return setD(y ? real(y, +m[2], +m[1]) : near(y0, +m[2], +m[1])); }) ||
    take(/วันที่\s*(\d{1,2})(?!\d)/, 'date', m => { let ym = Dt.ym(base); if (+m[1] < d0) ym = Dt.addM(ym, 1); return +m[1] >= 1 && +m[1] <= Dt.dim(ym) ? setD(ym + '-' + Dt.pad(+m[1])) : false; }) ||
    take(/สิ้นเดือนหน้า/, 'date', () => setD(Dt.clamp(Dt.addM(Dt.ym(base), 1), 31))) ||
    take(/สิ้นเดือน(?:นี้)?/, 'date', () => setD(Dt.clamp(Dt.ym(base), 31))) ||
    take(/สิ้นปี(?:นี้)?/, 'date', () => setD(y0 + '-12-31')) ||
    take(/ต้นเดือน(?:หน้า)?/, 'date', () => setD(Dt.addM(Dt.ym(base), 1) + '-01')) ||
    take(/ต้นปีหน้า|ปีใหม่นี้/, 'date', () => setD((y0 + 1) + '-01-01')) ||
    take(new RegExp('วัน' + DAY + '\\s*(นี้|หน้า)?'), 'date', m => setD(weekday(dayNo(m[1]), m[2]))) ||
    take(new RegExp('(?!อาทิตย์)' + DAY + '\\s*(นี้|หน้า)'), 'date', m => setD(weekday(dayNo(m[1]), m[2]))) ||
    take(new RegExp(B + '(?!อาทิตย์)' + DAY + E), 'date', m => { setD(weekday(dayNo(m[2]))); return m[1].length; }) ||
    take(/สุดสัปดาห์นี้|เสาร์-?อาทิตย์นี้/, 'date', () => setD(weekday(6, 'นี้'))) ||
    take(/(?:สัปดาห์|อาทิตย์)หน้า/, 'date', () => setD(Dt.add(base, 7))) ||
    take(/เดือนหน้า/, 'date', () => setD(Dt.clamp(Dt.addM(Dt.ym(base), 1), d0))) ||
    /* อังกฤษ */
    take(/\bin\s+(\d{1,3})\s+(day|week|month)s?\b/i, 'date', m => setD(/m/i.test(m[2]) ? Dt.clamp(Dt.addM(Dt.ym(base), +m[1]), d0) : Dt.add(base, +m[1] * (/d/i.test(m[2]) ? 1 : 7)))) ||
    take(/\b(?:the\s+)?day\s+after\s+tomorrow\b/i, 'date', () => setD(Dt.add(base, 2))) ||
    take(/\b(?:tomorrow|tmrw|tmr)\b/i, 'date', () => setD(Dt.add(base, 1))) ||
    take(/\byesterday\b/i, 'date', () => setD(Dt.add(base, -1))) ||
    take(/\b(?:today|tonight|this\s+(?:morning|afternoon|evening))\b/i, 'date', () => setD(base)) ||
    take(new RegExp('\\b(?:(?:on|by)\\s+)?(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?' + EMON + '\\b\\.?(?:,?\\s+(\\d{4})\\b)?', 'i'), 'date', m => { const y = year(m[3]); return setD(y ? real(y, emon(m[2]), +m[1]) : near(y0, emon(m[2]), +m[1])); }) ||
    take(new RegExp('\\b(?:(?:on|by)\\s+)?' + EMON + '\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b(?!\\s*[:.]\\d|\\s*(?:am|pm)\\b)(?:,?\\s+(\\d{4})\\b)?', 'i'), 'date', m => { const y = year(m[3]); return setD(y ? real(y, emon(m[1]), +m[2]) : near(y0, emon(m[1]), +m[2])); }) ||
    take(/\b(?:(?:on|by)\s+)?the\s+(\d{1,2})(?:st|nd|rd|th)\b/i, 'date', m => { let ym = Dt.ym(base); if (+m[1] < d0) ym = Dt.addM(ym, 1); return +m[1] >= 1 && +m[1] <= Dt.dim(ym) ? setD(ym + '-' + Dt.pad(+m[1])) : false; }) ||
    take(/\bend\s+of\s+next\s+month\b/i, 'date', () => setD(Dt.clamp(Dt.addM(Dt.ym(base), 1), 31))) ||
    take(/\b(?:end\s+of\s+(?:the\s+|this\s+)?month|month\s*-?\s*end)\b/i, 'date', () => setD(Dt.clamp(Dt.ym(base), 31))) ||
    take(/\bend\s+of\s+(?:the\s+|this\s+)?year\b/i, 'date', () => setD(y0 + '-12-31')) ||
    take(new RegExp('\\b(?:(?:on|by)\\s+)?(next|this)\\s+' + EDAY + '\\b', 'i'), 'date', m => setD(weekday(eday(m[2]), /n/i.test(m[1]) ? 'หน้า' : 'นี้'))) ||
    take(new RegExp('\\b(?:on|by)\\s+' + EDAY + '\\b', 'i'), 'date', m => setD(weekday(eday(m[1])))) ||
    take(new RegExp('\\b' + EFULL + '\\b', 'i'), 'date', m => setD(weekday(eday(m[1])))) ||
    take(/\b(?:(?:on|by)\s+)?(?:this|the)\s+weekend\b/i, 'date', () => setD(weekday(6, 'นี้'))) ||
    take(/\bnext\s+week\b/i, 'date', () => setD(Dt.add(base, 7))) ||
    take(/\bnext\s+month\b/i, 'date', () => setD(Dt.clamp(Dt.addM(Dt.ym(base), 1), d0)));
  }
  /* "ศุกร์นี้" = ศุกร์ที่จะถึง (วันนี้นับด้วย), "ศุกร์หน้า" = ศุกร์ของสัปดาห์ถัดไป นับสัปดาห์จากวันจันทร์ */
  function weekday(w, how) {
    if (how === 'หน้า') { const mon = Dt.add(Dt.weekStart(base, 1), 7); return Dt.add(mon, (w + 6) % 7); }
    return Dt.add(base, (w - Dt.dow(base) + 7) % 7);
  }

  /* เวลา และช่วงเวลา */
  if (!skip.time) {
    /* 2-4pm → 2pm-4pm */
    s = s.replace(/\b(\d{1,2})(:\d{2})?(\s*(?:-|–|to)\s*)(\d{1,2})(:\d{2})?\s*(am|pm)\b/i, (_, a, a2 = '', j, b, b2 = '', ap) => a + a2 + (+a % 12 > +b % 12 ? (/p/i.test(ap) ? 'am' : 'pm') : ap) + j + b + b2 + ap);
    const a = clock(s);
    if (a) {
      let n = a.n; const rest = s.slice(a.i + a.n), j = /^\s*(?:-|–|ถึง|จนถึง|(?:to|until|till)\b)\s*/i.exec(rest);
      if (j) { const b = clock(rest, j[0].length); if (b && b.i === j[0].length && mins(b.t) > mins(a.t)) { out.dur = mins(b.t) - mins(a.t); n += b.i + b.n; } }
      out.time = a.t; cut(a.i, n, 'time');
    }
    if (out.time && !out.dur) take(/(?:\bfor\s+)?(\d+(?:\.\d)?)\s*(ชั่วโมง|ชม\.?|นาที|(?:hours?|hrs?|h|minutes?|mins?)\b)(ครึ่ง)?/i, 'time', m => { out.dur = Math.round(+m[1] * (/^(?:นาที|m)/i.test(m[2]) ? 1 : 60)) + (m[3] ? 30 : 0); });
  }

  /* ทำซ้ำแล้วยังไม่มีวันเริ่ม ให้เริ่มครั้งแรกที่ตรงเงื่อนไข */
  if (out.rep && out.rep.f === 'w' && out.rep.wd) { let d = out.date || day || base; while (!out.rep.wd.includes(Dt.dow(d))) d = Dt.add(d, 1); out.date = d; }
  else if (out.rep && !out.date) out.date = day || base;

  out.title = s.replace(/\s*\u0001\s*/g, ' ').replace(/\s+/g, ' ').replace(/\s+(ตอน|เวลา|วัน)$/, '').replace(/^(ตอน|เวลา)\s+/, '').replace(/\s(ตอน|เวลา)\s/g, ' ').replace(out.date || out.time ? /\s+(?:on|at|by)$/i : /$^/, '').replace(/^[\s,;–-]+|[\s,;–-]+$/g, '').trim();
  return out;
};

/* "กาแฟ 65", "เงินเดือน +25,000" → จำนวนกับชื่อรายการ */
P.parseMoney = function (text) {
  const s = String(text || '').replace(/[๐-๙]/g, c => String(c.charCodeAt(0) - 0x0E50));
  const all = [...s.matchAll(/([+-]?)\s*฿?\s*(\d[\d,]*(?:\.\d{1,2})?)\s*(k\b|พัน|หมื่น|แสน|บาท|บ\.|฿|baht\b|thb\b)?/gi)]; if (!all.length) return { amt: 0, title: s.trim(), inc: false };
  const m = all.find(m => /บาท|บ\.|฿|baht|thb/i.test(m[3] || '') || /฿/.test(m[0])) || all[all.length - 1];
  const mul = { k: 1e3, K: 1e3, 'พัน': 1e3, 'หมื่น': 1e4, 'แสน': 1e5 }[m[3]] || 1;
  return { amt: Math.round(parseFloat(m[2].replace(/,/g, '')) * mul * 100), inc: m[1] === '+', title: (s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length)).replace(/\s+/g, ' ').trim() };
};

if (typeof module !== 'undefined' && module.exports) module.exports = P;
})(typeof window !== 'undefined' ? window : globalThis);
