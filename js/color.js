/* จดจำ — สีที่ผู้ใช้เลือกเอง
   เลือกสีอะไรก็ได้ ไฟล์นี้คำนวณสีตัวหนังสือ พื้นอ่อน และเส้น จากสีนั้น ให้อ่านออกเสมอทั้งแบบสว่างและมืด (คิดใน OKLCH) */
(function (root) {
'use strict';
const P = root.P = root.P || {};
const isHex = h => typeof h === 'string' && /^#[0-9A-Fa-f]{6}$/.test(h);
/* รับ #abc, abc, AABBCC แล้วคืน #AABBCC หรือ null */
const norm = s => { s = String(s || '').trim().replace(/^#/, ''); if (/^[0-9a-f]{3}$/i.test(s)) s = [...s].map(c => c + c).join(''); return /^[0-9a-f]{6}$/i.test(s) ? '#' + s.toUpperCase() : null; };
const lin = c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4, rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const lum = h => { const [r, g, b] = rgb(h).map(lin); return .2126 * r + .7152 * g + .0722 * b; };
const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const toOk = h => { const [r, g, b] = rgb(h).map(lin), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), q = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b), A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * q, B = .0259040371 * l + .7827717662 * m - .808675766 * q; return [.2104542553 * l + .793617785 * m - .0040720468 * q, Math.hypot(A, B), Math.atan2(B, A)]; };
const raw = (L, C, H) => { const a = C * Math.cos(H), b = C * Math.sin(H), l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3; return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s]; };
const fits = (L, C, H) => raw(L, C, H).every(x => x > -.0005 && x < 1.0005);
/* สีสดที่สุดที่จอแสดงได้ ที่ความสว่างและเฉดนั้น */
const maxC = (L, H) => { if (L <= 0 || L >= 1) return 0; let a = 0, b = .4; for (let i = 0; i < 14; i++) { const c = (a + b) / 2; if (fits(L, c, H)) a = c; else b = c; } return a; };
const ok = (L, C, H) => { L = Math.max(0, Math.min(1, L)); if (!fits(L, C, H)) C = Math.min(C, maxC(L, H)); return '#' + raw(L, C, H).map(x => Math.max(0, Math.min(1, x))).map(x => x <= .0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - .055).map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('').toUpperCase(); };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* ขยับความสว่างทีละนิดจนอ่านออกบนทุกพื้นที่ให้มา */
const until = (L, C, H, dir, tests) => { for (let i = 0; i < 100; i++, L += dir * .01) { const h = ok(L, C, H); if (tests.every(([bg, min]) => cr(h, bg) >= min) || L <= 0 || L >= 1) return h; } return dir < 0 ? '#000000' : '#FFFFFF'; };
/* ตัวหนังสือบนพื้นสี: เข้มก่อน ถ้าไม่พอค่อยใช้สีอ่อน */
const on = (bg, min = 4.6) => { const [, C, H] = toOk(bg), a = ok(.25, Math.min(C * .6, .08), H); if (cr(a, bg) >= min) return a; const b = ok(.975, Math.min(C * .2, .018), H); if (cr(b, bg) >= min) return b; return cr('#FFFFFF', bg) >= 4.5 ? '#FFFFFF' : '#000000'; };
const dim = (h, a = .3, k = .16) => { const [L, C, H] = toOk(h); return ok(clamp(a + L * k, .3, .46), Math.min(C, .135), H); };
const ramp = (h, dark) => { const [, C, H] = toOk(h), k = Math.max(C, C < .02 ? 0 : .11); return (dark ? [[.37, .5], [.5, .8], [.65, .95], [.82, .7]] : [[.88, .45], [.76, .85], [.62, 1], [.43, .85]]).map(([l, m]) => ok(l, k * m, H)); };

/* สีเน้น 1 สี: f พื้น, i ตัวหนังสือบนพื้น, s พื้นอ่อน, d ตัวหนังสือบนพื้นอ่อนหรือกระดาษ, p พื้นที่วางหมึกพิมพ์ทับได้ */
const hue = (h, dark, k, paper) => {
  const [L, C, H] = toOk(h);
  if (dark) { const f = dim(h), s = ok(.255, Math.min(C * .25, .035), H); return { f, i: on(f, 5), s, d: until(.88, Math.min(C * .35, .05), H, 1, [[s, 7], [paper || '#1A181C', 5.5]]), p: f }; }
  const s = ok(Math.max(.955, Math.min(.975, L)), Math.min(C * .3, .045), H), ink = k || '#1D1B1E', d = until(.36, Math.min(C * .75, .11), H, -1, [[s, 7], [paper || '#FFFFFF', 5.5]]);
  return { f: h, i: on(h), s, d, p: cr(ink, h) >= 4.5 && cr(d, h) >= 4.5 ? h : until(.74, Math.min(C, .12), H, 1, [[ink, 4.7], [d, 4.6]]) };
};
/* กระดาษต้องสว่างหรือมืดพอให้ตัวหนังสืออ่านออก */
const PL = { light: [.8, 1], dark: [0, .36] };
const paper = (h, dark) => { const [L, C, H] = toOk(h), [a, b] = PL[dark ? 'dark' : 'light']; return L >= a - .002 && L <= b + .002 ? h : ok(clamp(L, a, b), C, H); };
/* ปก + กระดาษ → สีของทั้งเล่ม */
const book = ({ cover, paper: pp, dark }) => {
  const pre = !isHex(cover) && P.covers[cover], base = pre ? pre.c : cover, white = dark ? '#1A181C' : '#FFFFFF', pa = pp ? paper(pp, dark) : white, [, C, H] = toOk(base), [pL, pC, pH] = toOk(pa), h2 = pC > .012 ? pH : H, o = { paper: pa };
  o.c = pre ? (dark ? pre.n.c : pre.c) : dark ? dim(base, .26, .2) : base; o.ci = pre ? (dark ? pre.n.ci : pre.ci) : on(o.c);
  o.t = dark ? ok(Math.max(pL, .13) + .045, pC + Math.min(.014, C * .1), h2) : ok(pL - .034, pC + Math.min(.02, .003 + C * .13), h2);
  o.l = dark ? ok(Math.max(pL, .13) + .135, pC + Math.min(.02, C * .13), h2) : ok(pL - .105, pC + Math.min(.035, .004 + C * .22), h2);
  const k0 = pre && (dark ? pre.n.k : pre.k), read = [[pa, 8], [o.t, 7]];
  o.k = k0 && read.every(([b, m]) => cr(k0, b) >= m) ? k0 : dark ? until(.91, Math.min(C * .35, .05), H, 1, read) : until(.3, Math.min(C * .6, .12), H, -1, read);
  o.m = dark ? until(.7, Math.min(C * .28, .045), H, 1, [[pa, 4.7], [o.t, 4.6]]) : until(.54, Math.min(C * .42, .07), H, -1, [[pa, 4.7], [o.t, 4.6]]);
  o.desk = pre ? (dark ? pre.n.d : pre.d) : dark ? ok(.17, Math.min(C * .3, .04), H) : C < .03 ? ok(.905, .008, H) : ok(.925, .07, H + 2.5);
  ramp(base, dark).forEach((x, i) => { o['v' + (i + 1)] = x; });
  const red = dark ? '#FF6B7E' : '#C91A33', [rL, rC, rH] = toOk(red); o.redpen = until(rL, rC, rH, dark ? 1 : -1, [[pa, 4.6], [o.t, 4.5]]);
  return o;
};
/* หมึกปากกา: ชื่อสีหรือสีที่เลือกเอง ปรับความเข้มเท่าที่จำเป็น */
const pen = (ink, dark, pa, t) => { const h = isHex(ink) ? ink : (P.inks[ink] || P.inks.blue)[dark ? 1 : 0]; let [L, C, H] = toOk(h); if (dark && isHex(ink)) L = Math.max(L, .8); return until(L, C, H, dark ? 1 : -1, [[pa, dark ? 7 : 5.4], [t, dark ? 6 : 4.6]]); };

/* ค่าทั้งหมดที่ต้องทับบน :root และกฎของสีที่เลือกเอง — ว่างเปล่าเมื่อใช้สีมาตรฐานล้วน */
const skin = ({ cover, paper: pp, ink, dark, hues = {}, items = [] }) => {
  const v = {}, own = isHex(cover) || !!pp, b = book({ cover: cover && (isHex(cover) || P.covers[cover]) ? cover : 'pink', paper: pp, dark });
  if (own) for (const k in b) v['--' + k] = b[k];
  if (own || isHex(ink)) v['--pen'] = pen(ink, dark, b.paper, b.t);
  for (const n in hues) if (isHex(hues[n]) && P.hues[n]) { const o = hue(hues[n], dark, b.k, b.paper); v['--' + n] = o.f; for (const k of ['i', 's', 'd', 'p']) v[`--${n}-${k}`] = o[k]; }
  const rules = [...new Set(items)].filter(isHex).sort().map(h => { const o = hue(h, dark, b.k, b.paper); return `[data-h="${h}"]{--f:${o.f};--fi:${o.i};--fs:${o.s};--fd:${o.d};--fp:${o.p}}`; }).join('');
  return { vars: v, rules, book: b };
};

/* ================= ตัวเลือกสี ================= */
/* ไล่สีระหว่างหลายจุด ใช้กับแท็บ 12 เดือน */
const scale = (stops, n) => { const s = stops.map(h => { const [L, C, H] = toOk(h); return [L, C * Math.cos(H), C * Math.sin(H)]; }); return Array.from({ length: n }, (_, i) => { const x = i / (n - 1) * (s.length - 1), k = Math.min(s.length - 2, Math.floor(x)), t = x - k, [L, a, b] = [0, 1, 2].map(j => s[k][j] + (s[k + 1][j] - s[k][j]) * t); return ok(L, Math.hypot(a, b), Math.atan2(b, a)); }); };
const DEG = Math.PI / 180, HS = [22, 55, 92, 142, 185, 240, 295, 352];
/* ช่วงความสว่างที่เลือกได้ของแต่ละส่วน และตารางสีสำเร็จรูป */
const KIND = {
  fill: { l: [.15, .98], rows: [[.9, .06], [.77, .15], [.6, .17], [.42, .12]] },
  light: { l: PL.light, rows: [[.985, .01], [.965, .022], [.93, .045]] },
  dark: { l: PL.dark, rows: [[.16, .014], [.21, .026], [.28, .04]] },
  pen: { l: [.15, .52], rows: [[.3, .09], [.4, .15], [.49, .18]] },
  penn: { l: [.8, .98], rows: [[.95, .03], [.89, .075], [.82, .13]] }
};
const GREY = { fill: ['#FFFFFF', '#E6E3E8', '#BDB9C2', '#8E8994', '#5B5661', '#29272C', '#C8A78C', '#7B5440'] };
const board = kind => { const o = KIND[kind]; return [...o.rows.map(([L, C]) => HS.map(h => ok(L, C, h * DEG))), ...(GREY[kind] ? [GREY[kind]] : [])]; };
/* สี ⇄ แถบเลื่อน [เฉด 0–360, ความสด 0–100, ความสว่าง 0–100] */
const toHsl = (h, was) => { const [L, C, H] = toOk(h), g = C < .004, d = g ? (was ? was[0] : 20) : (H / DEG + 360) % 360, m = maxC(L, d * DEG); return [Math.round(d), g ? 0 : m ? Math.round(clamp(C / m, 0, 1) * 100) : 0, Math.round(L * 100)]; };
const fromHsl = ([h, s, l], kind = 'fill') => { const [a, b] = KIND[kind].l, L = clamp(l / 100, a, b); return ok(L, maxC(L, h * DEG) * s / 100, h * DEG); };
const into = (h, kind = 'fill') => { const [L, C, H] = toOk(h), [a, b] = KIND[kind].l; return L >= a - .004 && L <= b + .004 ? h : ok(clamp(L, a, b), C, H); };

/* ชุดสีพร้อมใช้: hues เรียงตาม P.hues (red yellow pink green orange blue violet teal grey) */
/* สีกลาง ๆ ที่ตัวหนังสือสีเข้มและอ่อนอ่านยากทั้งคู่ ขยับให้เข้มลงนิดเดียว */
const ease = h => { let [L, C, H] = toOk(h); for (let i = 0; i < 12 && /^#(0{6}|F{6})$/.test(on(h)); i++) h = ok(L -= .01, C, H); return h; };
const SET = (n, cover, pc, pn, ink, hues, months) => ({ n, cover, pc, pn, ink, hues: hues.map(ease), months: scale(months, 12).map(ease) });
P.SETS = [
  { n: 'Original', cover: 'pink', pc: '', pn: '', ink: 'blue', hues: [], months: [] },
  SET('Pastel', '#CBB6F2', '', '#1D1A24', '#6B45A8', ['#F9BDB6', '#FBE4A0', '#F8C5DC', '#C2E5B6', '#FBD2A9', '#BADFF6', '#D5C8F7', '#B5E6DD', '#E3DFE8'], ['#F9C0B8', '#FBE2A2', '#C4E6B8', '#B6E3EA', '#CFC4F8', '#F6C1DC']),
  SET('Mono', '#2B292E', '', '#171619', 'black', ['#8F8B95', '#E3E0E6', '#C9C5CE', '#B3AFB9', '#D6D3DA', '#A19DA8', '#77737D', '#BEBAC4', '#EAE8EC'], ['#E8E6EA', '#8E8A94', '#36343A']),
  SET('Ocean', '#1E6FA3', '#F5FBFE', '#101A24', '#0E4A80', ['#F79C8A', '#F6E3A3', '#A9C4F2', '#93D9C4', '#9FD8EC', '#6DB4E3', '#8CA0E6', '#63C5CC', '#C9D8E3'], ['#BFEAF0', '#62BFD8', '#2B7DB8', '#1D3F7A']),
  SET('Forest', '#3E6E4C', '#FBFBF2', '#161B16', '#1F5136', ['#D98A6A', '#E8D48A', '#D9B7A0', '#9CCB8E', '#DDB074', '#93BFB4', '#B3AF8A', '#74AE8C', '#D3D3C4'], ['#DDE6AE', '#93BD79', '#4F8A5B', '#8A6A45']),
  SET('Sunset', '#F0764A', '#FFF9F3', '#21171A', '#9A2C50', ['#F2695C', '#FFD37C', '#F792B2', '#D9CF86', '#FFB169', '#F7B7A3', '#C290DA', '#F2A08C', '#EBD8CF'], ['#FFDF8E', '#FFAE66', '#F2706B', '#C75A92', '#7A4A9E']),
  SET('Coffee', '#7A523D', '#FBF6EE', '#1D1815', '#5B3417', ['#D98B70', '#EBD5A6', '#E3BBA8', '#BFC79B', '#E0B07B', '#B4C2C4', '#C9B3C4', '#A9BFAC', '#DED3C6'], ['#F0DFC4', '#D4AE86', '#A57452', '#5E3D2C']),
  SET('Berry', '#A9336A', '#FFF8FB', '#20151C', '#7C1F5E', ['#EF7F97', '#F8CFA0', '#F5A3C9', '#C9D49A', '#F7B0A0', '#A9B4EE', '#C49BE8', '#B9C9DE', '#E8D9E3'], ['#F9C3D3', '#EE86AE', '#B94A8E', '#5D3A8C'])
];
/* ย้อมภาพประจำเดือนตามสีพื้นใหม่: ส่วนที่เฉดใกล้พื้นเดิม (พื้น น้ำ เมฆ) เปลี่ยนตาม ส่วนอื่นคงเดิม */
const tint = (svg, was, to, [lo, hi] = [-.36, .36]) => { const [L0, C0, H0] = toOk(was), [L1, C1, H1] = toOk(to), near = {}; return svg.replace(/#[0-9A-Fa-f]{6}/g, h => { if (near[h]) return near[h]; const [L, C, H] = toOk(h), d = Math.atan2(Math.sin(H - H0), Math.cos(H - H0)); return near[h] = C < .035 || d < lo || d > hi ? h : ok(clamp(L1 + (L - L0) * .9, .1, .98), C * Math.min(1.4, C1 / Math.max(C0, .04)), H1 + d); }); };
P.color = { tint, isHex, norm, lum, cr, toOk, ok, maxC, on, dim, ramp, hue, book, pen, paper, skin, scale, board, toHsl, fromHsl, into, KIND };
if (typeof module !== 'undefined' && module.exports) module.exports = P;
})(typeof window !== 'undefined' ? window : globalThis);
