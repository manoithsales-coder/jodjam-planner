/* จดจำ — เล่มตัวอย่าง: ข้อมูลสมมติทั้งหมด สร้างเทียบกับวันนี้ อยู่ในหน่วยความจำเท่านั้น ไม่ถูกบันทึก */
(function (root) {
'use strict';
const P = root.P, Dt = P.dt;
P.demo = function (T) {
  const S = P.createStore(), M = P.createModel(S); let r = 20270101; const R = () => (r = (r * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, D = n => Dt.add(T, n), ym = Dt.ym(T), nx = Dt.addM(ym, 1), y = +T.slice(0, 4), yn = T.slice(5) > '11-15' ? y + 1 : y;
  let n = 0; const id = p => p + 'demo' + (++n), task = (title, date, o = {}) => S.put(id('t'), 't', Object.assign({ title, date }, o)), done = 1;
  S.tx(() => {
    M.set('name', 'ฟ้าใส'); M.set('cover', 'pink'); M.set('budget', 1500000);
    /* วันนี้ */
    task('ส่งสรุปงบไตรมาสให้พี่แนน', T, { top: 1, pri: 1, cat: 'c:work' }); task('จองตั๋วรถไฟไปเชียงใหม่', T, { top: 1, cat: 'c:me', done, sub: [{ i: 'a', t: 'เช็กรอบเช้า', d: 1 }, { i: 'b', t: 'เลือกที่นั่งติดหน้าต่าง', d: 1 }] });
    task('ประชุมทีมประจำสัปดาห์', T, { time: '10:00', dur: 60, cat: 'c:work', done }); task('กินข้าวกับมิ้นท์', T, { time: '12:30', cat: 'c:me' }); task('รับพัสดุที่ตู้หน้าหมู่บ้าน', T, { cat: 'c:home' }); task('คลาสพิลาทิส', T, { time: '18:30', dur: 60, cat: 'c:health' });
    task('โทรนัดช่างล้างแอร์', D(-2), { cat: 'c:home' }); task('ตอบเมลลูกค้าโครงการบี', D(-1), { cat: 'c:work' });
    /* งานซ้ำ */
    task('รดน้ำต้นไม้', D(-40), { rep: { f: 'd', i: 3 }, cat: 'c:home' }); task('โทรหาแม่', Dt.weekStart(D(-42), 0), { rep: { f: 'w', i: 1, wd: [0] }, time: '19:00', cat: 'c:me' }); task('ค่าเน็ต', Dt.addM(ym, -2) + '-25', { rep: { f: 'm', i: 1 }, amt: 59900, exp: 'home', cat: 'c:cash' }); task('ค่าห้อง', Dt.addM(ym, -2) + '-28', { rep: { f: 'm', i: 1 }, amt: 850000, exp: 'home', cat: 'c:cash' });
    M.idx().rep.forEach((t, i) => { for (let d = t.date; d < T; d = Dt.add(d, 1)) if (P.occurs(t, d) && !(i === 0 && Dt.diff(d, T) < 4)) M.setDay(d, { ['r.' + t.id]: 1 }); });
    /* รอบ ๆ วันนี้ */
    [['ซื้อของขวัญจับฉลาก ไม่เกิน 500', 1, 'c:me'], ['พรีเซนต์แผนปีหน้า', 1, 'c:work', '14:00', 1], ['ส่งใบลาพักร้อน', 2, 'c:work'], ['ตัดผม', 3, 'c:me', '11:00'], ['ทำความสะอาดห้องครั้งใหญ่', 4, 'c:home'], ['หมอฟัน', 6, 'c:health', '10:30', 1], ['Countdown ที่บ้านปอนด์', 8, 'c:me', '20:00', 1], ['เริ่มคอร์สภาษาญี่ปุ่น', 12, 'c:learn', '19:30', 1], ['ต่อประกันรถ', 15, 'c:cash', null, 1], ['เที่ยวเชียงใหม่กับเพื่อน', 24, 'c:me', '08:00', 1], ['ส่งงานออกแบบรอบแรก', 20, 'c:work', '17:00'], ['ตรวจสุขภาพประจำปี', 34, 'c:health', '08:30', 1]].forEach(([t, d, cat, time, pri]) => task(t, D(d), { cat, time, pri }));
    const past = ['ส่งรายงาน', 'ซักผ้า', 'ไปตลาด', 'อ่านบทที่ 4', 'ประชุมลูกค้า', 'จ่ายบิล', 'จัดโต๊ะทำงาน', 'แก้สไลด์', 'ออกกำลังกายที่สวน', 'เขียนบันทึกประชุม', 'ซื้อของเข้าบ้าน', 'นัดเพื่อน'], cs = ['c:work', 'c:home', 'c:me', 'c:health', 'c:learn'];
    for (let i = 1; i < 130; i++) { const k = Math.floor(R() * 5) + (i % 7 < 5 ? 1 : 0); for (let j = 0; j < k; j++) task(past[Math.floor(R() * past.length)], D(-i), { cat: cs[Math.floor(R() * 5)], done: R() < .84 || i > 2 ? done : null }); }
    [['กลับบ้านหาพ่อแม่ 1 ครั้ง', done], ['ลบรูปที่ไม่ใช้ในมือถือ', 0], ['คัดเสื้อผ้าไปบริจาค', 0]].forEach(([t, d]) => S.put(id('t'), 't', { title: t, ym, done: d || null })); [['สมัครฟิตเนสใกล้บ้าน', nx], ['เริ่มออมแบบตัดอัตโนมัติ', nx], ['พาแม่เที่ยวทะเล', yn + '-04'], ['ต่อพาสปอร์ต', yn + '-05'], ['ลาพักร้อนยาว', yn + '-07'], ['งานแต่งพี่เบียร์', yn + '-11']].forEach(([t, m]) => S.put(id('t'), 't', { title: t, ym: m }));
    /* เทสมอง */
    [['ทำ portfolio ใหม่', 2], ['หาหมอนใบใหม่', 4], ['โอนเงินค่าอาหารให้มิ้นท์', 1], ['ชวนทีมไปกินชาบู', 0], ['ลองเรียนเซรามิก', 0], ['ถามพี่แนนเรื่องงบถ่ายรูป', 3]].forEach(([t, q]) => S.put(id('t'), 't', { title: t, q: q || null }));
    /* แผนทั้งปี: ไตรมาสนี้พักผ่อนกับครอบครัว ไตรมาสอื่นเรียงตามลำดับ */
    const Y = String(y), cq = M.qOf(T), other = [[1, 6], [2, 7], [0, 4]], at = q => q === cq ? [3, 5] : other[q < cq ? q - 1 : q - 2], ini = Y + '-01-02' < T ? Y + '-01-02' : T, pf = { from: ini, 'z.n': P.QUITS[0][0], 'z.s': P.QUITS[0][1], 'z.w': P.QUITS[0][2], sg: '62 82 66 54 75 43 82 55 77 79 86 70 97 49 106 61 101 83 113 74 125 57 134 69 129 85 143 76 157 59 171 65 167 83 183 78 201 61 223 57 247 51' }, cue = { 3: 'อาบน้ำ', 5: 'กินข้าวเย็น', 6: 'ขึ้นเตียง', 2: 'ถึงบ้าน' };
    [1, 2, 3, 4].forEach(q => at(q).forEach((i, n) => { const B = P.BANK[i], g = B.goal[i === 5 ? 1 : 0]; pf['q.' + i] = q; pf['i.' + i] = B.who[0]; if (q > cq) return; pf['g.' + i] = g[0]; g[1].forEach((t, k) => { pf['b.' + i + '.' + k] = t; }); if (cue[i]) { pf['h.' + i] = B.hab[0][0]; pf['m.' + i] = B.hab[0][1]; pf['e.' + i] = B.hab[0][2]; pf['a.' + i] = cue[i]; } }));
    M.setPlan(Y, pf); M.signPlan(Y, {}, T); M.setPlan(Y, Object.assign({ sd: ini, nm: 'ฟ้าใส' }, Object.fromEntries([6, 4, 4, 5, 6, 6, 3, 5].map((v, i) => ['s.' + i, v])), Object.fromEntries([1, 2, 3].filter(q => q < cq).map(q => ['ck.' + q, M.qz(Y, q)]))));
    [1, 2, 3, 4].forEach(q => { const c = S.get('t:' + Y + ':c' + q); if (c && c.date < T) S.put(c.id, 't', { done }); at(q).forEach(i => { const g = S.get('g:' + Y + ':' + i); if (g) { const past = k => Y + '-' + Dt.pad(q * 3 - 2 + k) < ym; S.put(g.id, 'g', { steps: g.steps.map((x, k) => Object.assign({}, x, { d: past(k) ? 1 : 0 })) }); [0, 1, 2].forEach(k => { if (past(k)) S.put('t:' + Y + ':' + i + ':' + k, 't', { done }); }); } }); });
    /* นิสัยตั้งแต่ต้นปี (อย่างน้อย 130 วัน) */
    const long = Math.max(130, Dt.diff(ini, T)), qf = i => { const q = [1, 2, 3, 4].find(k => at(k).includes(i)), a = M.qa(Y, q); return a < ini ? ini : a; };
    S.put('hdemo0', 'h', { name: 'ดื่มน้ำ', icon: 'drop*', hue: 'blue', goal: 8, unit: 'แก้ว', from: D(-long), ord: 1 });
    const hs = [['hdemo0', .8, 8]]; [[6, .74, 2], [2, .66, 3], [3, .6, 4], [5, .7, 5]].forEach(([i, p, o]) => { const h = 'h:' + Y + ':' + i; if (S.get(h)) { S.put(h, 'h', Object.assign({ ord: o, from: qf(i) }, i === 5 ? { days: [0, 3, 5] } : {})); hs.push([h, p, 1]); } });
    S.put('h:' + Y + ':z', 'h', { ord: 6, from: D(-40) > ini ? D(-40) : ini }); hs.push(['h:' + Y + ':z', .78, 1]);
    const notes = ['ฝนตกตอนเย็น กลับบ้านช้า แต่ได้คุยกับทีมนานเลย', 'ลองร้านกาแฟใหม่แถวออฟฟิศ ลาเต้ดีมาก', 'เหนื่อย แต่งานเดินหน้าไปเยอะ', 'เมื่อคืนได้นอนเต็มที่'], sk = Object.keys(P.stickers);
    for (let i = 0; i < long; i++) {
      const p = {}, d = D(-i); hs.forEach(([h, q, g]) => { if (!M.due(S.get(h), d)) return; const ok = R() < q || (i > 0 && i < 12 && h === 'h:' + Y + ':6'); if (i === 0) { if (h === 'hdemo0') p['h.' + h] = 5; if (h === 'h:' + Y + ':6') p['h.' + h] = 1; } else if (i === 1 && h === 'h:' + Y + ':2') return; else if (ok) p['h.' + h] = g; else if (g > 1) p['h.' + h] = 1 + Math.floor(R() * (g - 1)); else if (R() < .3 && !h.endsWith('z')) p['v.' + h] = 1; });
      if (i < 130) { if (i && R() < .88) p.mood = [3, 4, 4, 5, 2, 4, 3, 5, 4, 1][Math.floor(R() * 10)]; if (R() < .6) p.fo = 25 * (1 + Math.floor(R() * 4)); if (i && R() < .16) p.note = notes[Math.floor(R() * notes.length)]; if (i && R() < .16) p.stk = [sk[Math.floor(R() * 18)]]; if (i === 0) { p.fo = 50; p.stk = ['star', 'tGo']; } } M.setDay(d, p);
    }
    [[1, ['cake']], [2, ['tDate']], [6, ['heart']], [8, ['tOff', 'star']], [12, ['book']], [24, ['plane', 'tChill']], [3, ['flower']]].forEach(([d, s]) => M.setDay(D(d), { stk: s }));
    /* เงิน */
    for (let k = 0; k < 4; k++) { const m = Dt.addM(ym, -k), last = k ? Dt.dim(m) : Dt.day(T); S.put(id('m'), 'm', { d: m + '-01', a: 3200000, y: 'i', g: 'pay', n: 'เงินเดือน' }); if (last > 14) S.put(id('m'), 'm', { d: m + '-15', a: 450000, y: 'i', g: 'side', n: 'งานวาดภาพประกอบ' });
      [['food', 'กาแฟ', 65, 9], ['food', 'ข้าวกลางวัน', 85, 13], ['go', 'BTS', 47, 9], ['shop', 'เสื้อเชิ้ต', 590, 1], ['fun', 'ตั๋วหนัง', 240, 2], ['well', 'วิตามิน', 420, 1], ['food', 'หมูกระทะ', 399, 2], ['fam', 'ของฝากแม่', 350, 1], ['go', 'แท็กซี่', 132, 3]].forEach(([c, nm, a, q]) => { for (let i = 0; i < Math.ceil(q * last / 31); i++) S.put(id('m'), 'm', { d: Dt.clamp(m, 1 + Math.floor(R() * last)), a: Math.round(a * (.85 + R() * .4)) * 100, y: 'e', g: c, n: nm }); }); }
    /* เป้าหมาย */
    const st = (...a) => a.map(([t, d], i) => ({ i: 's' + i, t, d: d ? 1 : 0 }));
    [y, yn].filter((v, i, a) => a.indexOf(v) === i).forEach(v => { if (v === y && yn !== y) { S.put(id('g'), 'g', { name: 'อ่านหนังสือ 12 เล่ม', year: y, kind: 'n', target: 12, now: 11, unit: 'เล่ม', hue: 'violet' }); S.put(id('g'), 'g', { name: 'วิ่งมินิมาราธอนครั้งแรก', year: y, hue: 'green', steps: st(['ซื้อรองเท้าวิ่ง', 1], ['วิ่ง 5 กม. ไม่หยุด', 1], ['ซ้อมครบ 8 สัปดาห์', 1], ['ลงแข่งจริง', 1]) }); return; }
      S.put(id('g'), 'g', { name: 'ไปเที่ยวญี่ปุ่น 7 วัน', why: 'อยากไปดูซากุระ', year: v, hue: 'pink', steps: st(['ทำพาสปอร์ต', 1], ['เก็บเงินให้ครบ', 0], ['จองตั๋วเครื่องบิน', 0], ['วางแผนเที่ยว', 0]) }); S.put(id('g'), 'g', { name: 'เงินเก็บฉุกเฉิน', year: v, kind: 'n', target: 60000, now: 21500, unit: 'บาท', hue: 'green' }); S.put(id('g'), 'g', { name: 'สอบวัดระดับภาษาญี่ปุ่น N5', year: v, hue: 'violet', steps: st(['ลงคอร์ส', 1], ['จำศัพท์ 800 คำ', 0], ['สมัครสอบ', 0]) }); });
    S.put('n:' + yn, 'n', { word: 'ใจดีกับตัวเอง' }); S.put('n:' + y, 'n', { word: 'เริ่มก่อน ค่อยเก่ง' }); S.put('n:' + ym, 'n', { text: 'ทำงานให้เสร็จก่อนวันที่ 28 แล้วหยุดยาว' }); S.put('n:' + Dt.weekStart(T, 0), 'n', { text: 'นอนให้พอ ดื่มน้ำให้ครบ' });
    /* ลิสต์ */
    [['Shopping', 0, ['น้ำยาล้างจาน', 'ไข่ไก่', 'กระดาษทิชชู่', 'แปรงสีฟัน'], 1], ['To watch', 1, ['หนังที่มิ้นท์แนะนำ', 'สารคดีมหาสมุทร', 'ซีรีส์เกี่ยวกับอาหาร'], 1], ['Places to go', 3, ['ดอยหลวงเชียงดาว', 'เกาะล้าน', 'คาเฟ่ริมน้ำนครปฐม'], 0], ['Gift ideas', 5, ['ผ้าพันคอให้แม่', 'แก้วมัคให้พี่แนน'], 0]].forEach(([nm, k, it, d]) => { const l = id('l'); S.put(l, 'l', { name: nm, icon: P.LISTS[k][1], hue: P.LISTS[k][2] }); it.forEach((t, i) => S.put(id('i'), 'li', { l, n: t, d: i < d ? 1 : null })); });
    /* วันสำคัญ วงล้อ ทบทวน */
    const kd = (nm, d, type, yy) => S.put(id('y'), 'y', { name: nm, md: D(d).slice(5), y: yy || null, type }); kd('วันเกิดมิ้นท์', 9, 'b', 1999); kd('วันเกิดแม่', 47, 'b', 1970); kd('ครบรอบทำงานที่นี่', 71, 'a', y - 2);
    const w = (m, a) => S.put('w:' + m, 'w', Object.fromEntries(a.map((v, i) => ['s' + i, v]))); w(ym, [7, 5, 6, 4, 8, 7, 6, 7]); w(Dt.addM(ym, -1), [6, 4, 5, 6, 7, 7, 4, 6]); S.put('r:' + ym, 'r', { good: 'ได้ไปทะเลกับเพื่อนครบทุกคน' }); M.set('started', 1);
  });
  return S;
};
if (typeof module !== 'undefined' && module.exports) module.exports = P;
})(typeof window !== 'undefined' ? window : globalThis);
