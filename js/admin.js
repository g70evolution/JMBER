// หน้าแอดมิน: เมนู แดชบอร์ดงบแต้ม เกณฑ์ให้แต้ม ของรางวัล รีแต้ม · C = ตัวช่วยที่ app.js ส่งมาให้
window.JMMAdmin = function (C) {
  const { $, $$, esc, num, sg, toN, ymd, dmy, ic, fld, head, X, chips, U, uid, pop, closePop, toast, send, askPin } = C, rule = {};

  // ================= เกณฑ์ให้แต้ม =================
  // kind: tier = ตามช่วงราคา · per = ทุกกี่บาท · fix = คงที่ต่อครั้ง (fix ที่ pt 0 = พนักงานใส่แต้มเอง) · คิดตรงกับ calc_ ใน Code.gs
  const RIC = { 'ซ่อม': 'tool', 'มือ 2': 'phone2', 'มือ 1': 'bag', 'ไถ่': 'pawn', 'ต่อดอก': 'money', 'ซื้อของ': 'gift', 'ซิม': 'tag', 'เติมเงิน': 'phone' };
  const PICK = ['star', 'tool', 'phone2', 'bag', 'pawn', 'money', 'gift', 'tag', 'store', 'heart', 'user', 'users', 'phone', 'chat', 'cake', 'pin2', 'cal', 'cam', 'list', 'edit'];
  // เกณฑ์เดียวทั้งร้าน ทุก 20 บาท ได้ 1 แต้ม (เติมเงินได้ครึ่งเดียว) · 10 แต้ม = ของรางวัล 1 บาท · ไถ่คิดจากดอกเท่านั้น
  const PTB = 10, DEF = () => [['ซ่อม', 20], ['มือ 2', 20], ['มือ 1', 20], ['ไถ่', 20], ['ต่อดอก', 20], ['ซื้อของ', 20], ['ซิม', 20], ['เติมเงิน', 40]].map((r, i) => ({ src: r[0], kind: 'per', per: r[1], pt: 1, tiers: [], cap: 0, ic: '', on: 1, ord: i + 1 }));
  rule.ic = r => C.P[r.ic] ? r.ic : RIC[r.src] || 'star';
  rule.interest = s => /ไถ่/.test(s || '');   // งานที่ต้องใส่เฉพาะดอก ไม่รวมเงินต้น
  rule.manual = r => r.kind === 'fix' && !+r.pt;
  rule.calc = (r, a) => {
    if (!r) return 0; let p = 0;
    if (r.kind === 'fix') p = +r.pt;
    else if (r.kind === 'tier') { const t = (r.tiers || []).find(x => a >= x.lo && (!x.hi || a < x.hi + 1)); p = t ? t.pt : 0; }
    else p = +r.per ? Math.floor(a / r.per) * r.pt : 0;
    return +r.cap ? Math.min(p, r.cap) : p;
  };
  rule.text = r => (r.kind === 'tier' ? (r.tiers || []).map(t => num(t.lo) + (t.hi ? ' ถึง ' + num(t.hi) + ' บาท' : ' บาทขึ้นไป') + ' ได้ ' + num(t.pt) + ' แต้ม') : [rule.manual(r) ? 'พนักงานใส่แต้มเอง' : r.kind === 'fix' ? 'ได้ ' + num(r.pt) + ' แต้มทุกครั้ง' : 'ทุก ' + num(r.per) + ' บาท ได้ ' + num(r.pt) + ' แต้ม']).concat(+r.cap ? ['ไม่เกิน ' + num(r.cap) + ' แต้มต่อครั้ง'] : []);
  const R = () => C.D().rules.slice().sort((a, b) => a.ord - b.ord);
  // ---------- ส่วนบนของหน้าสะสมแต้ม ---------- cfg.earnTop = {title: หัวข้อ, rule: แสดงเกณฑ์, msg: {ชื่องาน: {w: ข้อความเตือน, lb: ชื่อช่องยอดเงิน}}, face: ปุ่มค้นด้วยใบหน้า, card: การ์ดลูกค้า {pl: คำใต้แต้ม, hist: ลิงก์ประวัติ, show: ข้อมูลใต้ชื่อ}} · ช่องค้นหาอยู่ใน cfg.forms.find
  const TOP = () => ({ title: 'ได้แต้มจาก', rule: 1, msg: {}, face: 1, card: { pl: 'แต้มปัจจุบัน', hist: 1, show: [] } }), top = () => JSON.parse(JSON.stringify(Object.assign(TOP(), (C.D().cfg || {}).earnTop)));
  const DOK = { w: 'ใส่เฉพาะยอดดอก ไม่รวมเงินต้น\nเช่น ไถ่ 3,300 เป็นต้น 3,000 ดอก 300 ให้ใส่ 300', lb: 'ยอดดอก (บาท)' }, msgOf = (src, t) => t.msg[src] || (rule.interest(src) ? DOK : { w: '', lb: '' });
  const topView = (L, t, src, act) => { const r = L.find(x => x.src === src), w = r ? msgOf(src, t).w : ''; return (t.title ? '<div class="mu">' + esc(t.title) + '</div>' : '') + '<div class="chips">' + L.filter(x => +x.on).map(x => '<button class="chip' + (x.src === src ? ' on' : '') + '" aria-pressed="' + (x.src === src) + '" data-a="' + act + '" data-k="' + esc(x.src) + '">' + ic(rule.ic(x), 17) + esc(x.src) + '</button>').join('') + '</div>' + (r && +t.rule ? '<div class="mu">' + rule.text(r).join(' · ') + '</div>' : '') + (w ? '<div class="warn msg" id="dok">' + esc(w) + '</div>' : ''); };
  const saveRules = async (L, t) => { const pin = await askPin(); if (!pin) return; L.forEach((r, i) => r.ord = i + 1); closePop(); send('rules', { rules: L, pin }, { ram: 1 }); if (t) send('cfgSave', { cfg: { earnTop: t }, pin }, { ram: 1 }); toast('บันทึกเกณฑ์แล้ว'); C.draw(); };
  const back = (t, r) => '<div class="row"><button class="ib" data-a="adm" data-k="' + (U.av === 'mdel' ? 'mem' : 'menu') + '" aria-label="กลับ">' + ic('back') + '</button><h1>' + t + '</h1>' + (r || '') + '</div>';
  function tryOut() {
    const L = R().filter(r => +r.on), r = L.find(x => x.src === U.ts) || L[0]; if (!r) return ''; const a = toN(U.ta), p = rule.calc(r, a), v = U.dash && U.dash.vpt;
    return chips('trysrc', L.map(x => [x.src, x.src]), r.src) + '<div class="row"><input type="text" id="tryamt" inputmode="decimal" aria-label="ยอดเงิน" class="f1" value="' + esc(U.ta) + '"><span>บาท ได้</span><b class="pt" id="trypt">' + num(p) + '</b><span>แต้ม</span></div><div class="mu" id="tryb">' + tryB(r, p, v) + '</div>';
  }
  const tryB = (r, p, v) => rule.manual(r) ? 'เกณฑ์นี้ให้พนักงานใส่แต้มเอง' : v ? 'คิดเป็นเงินประมาณ ' + (p * v).toFixed(2) + ' บาท จากทุนของรางวัล' : 'ใส่ทุนของรางวัลก่อน จึงจะเทียบเป็นบาทได้';
  const vRules = () => back('เกณฑ์ให้แต้ม', '<button class="btn p sm" data-a="ruleedit">' + ic('plus', 18) + 'เพิ่ม</button>')
    + '<div class="list">' + R().map((r, i) => '<button class="li' + (+r.on ? '' : ' off') + '" data-a="ruleedit" data-k="' + i + '"><span class="ico">' + ic(rule.ic(r)) + '</span><span class="f1"><b>' + esc(r.src) + '</b>' + (+r.on ? '' : ' <span class="tag">ปิดไว้</span>') + rule.text(r).map(t => '<span class="mu" style="display:block">' + t + '</span>').join('') + '</span>' + ic('edit') + '</button>').join('') + '</div>'
    + '<div class="card col"><h2>ลองคิดแต้ม</h2><div id="try" class="col">' + tryOut() + '</div></div><button class="lnk" style="align-self:center" data-a="ruledef">ใช้ค่าเริ่มต้น</button>';
  const icPick = v => '<div class="icp">' + PICK.map(n => '<button type="button" data-ic="' + n + '" aria-label="ไอคอน ' + n + '" aria-pressed="' + (n === v) + '">' + ic(n) + '</button>').join('') + '</div>';
  function ruleEdit(i, cx) {   // cx = แก้ในร่างของหน้าตั้งค่าฟอร์ม {L, t, done} · ไม่มี = บันทึกลงชีททันที
    const all = cx ? cx.L : R(), T0 = cx ? cx.t : top(), done = cx ? cx.done : saveRules, old = i == null ? null : all[+i], r = JSON.parse(JSON.stringify(old || { src: '', kind: 'per', per: 20, pt: 1, tiers: [], cap: 0, ic: '', on: 1 })); r.tiers = r.tiers || [];
    const mg = Object.assign({}, msgOf(r.src, T0)); let kd = rule.manual(r) ? 'man' : r.kind, pos = old ? +i + 1 : all.length + 1, showIc = false; const b = pop('');
    const read = () => { const g = k => $('[data-k="' + k + '"]', b); if (!g('src')) return; r.src = g('src').value.trim(); mg.w = g('mw').value.trim(); mg.lb = g('ml').value.trim(); r.cap = Math.floor(toN(g('cap').value)); pos = Math.floor(toN(g('pos').value)) || pos; r.on = g('on').checked ? 1 : 0; if (g('per')) r.per = Math.floor(toN(g('per').value)); if (g('pt')) r.pt = Math.floor(toN(g('pt').value)); if ($('[data-t]', b)) r.tiers = $$('[data-t]', b).map(x => { const v = $$('input', x).map(y => y.value.trim()); return { lo: Math.floor(toN(v[0])), hi: Math.floor(toN(v[1])), pt: Math.floor(toN(v[2])), e: v.every(y => !y) }; }); };
    const paint = () => {
      if (kd === 'tier' && !r.tiers.length) r.tiers = [{ lo: '', hi: '', pt: '' }];
      b.innerHTML = head(old ? 'แก้เกณฑ์' : 'เพิ่มเกณฑ์', X) + '<div class="row" style="align-items:flex-end"><button class="ico" id="ricb" aria-label="เลือกไอคอน" aria-expanded="' + showIc + '">' + ic(rule.ic(r), 24) + '</button><div class="f1">' + fld('ชื่องาน', 'src', r.src, { req: 1, ph: 'เช่น ซ่อม' }) + '</div></div>' + (showIc ? icPick(rule.ic(r)) : '')
        + '<div class="mu">วิธีคิดแต้ม</div><div class="g2 kd">' + [['tier', 'ช่วงราคา', 'แต่ละช่วงได้ไม่เท่ากัน'], ['per', 'ทุกกี่บาท', 'เช่น ทุก 1,000 ได้ 1'], ['fix', 'คงที่ต่อครั้ง', 'ได้เท่ากันทุกยอด'], ['man', 'พนักงานใส่เอง', 'ไม่คิดให้']].map(k => '<button data-kd="' + k[0] + '" aria-pressed="' + (k[0] === kd) + '"><b>' + k[1] + '</b><span class="mu">' + k[2] + '</span></button>').join('') + '</div>'
        + (kd === 'tier' ? '<div class="tr mu"><span>ตั้งแต่</span><span>ถึง</span><span>ได้แต้ม</span></div>' + r.tiers.map((t, j) => '<div class="tr" data-t="' + j + '">' + [['ตั้งแต่กี่บาท', t.e ? '' : t.lo, ''], ['ถึงกี่บาท', t.hi || '', 'ขึ้นไป'], ['ได้กี่แต้ม', t.e ? '' : t.pt, '']].map(x => '<input type="text" inputmode="numeric" aria-label="' + x[0] + '" value="' + esc(x[1]) + '" placeholder="' + x[2] + '">').join('') + '<button class="ib" data-del="' + j + '" aria-label="ลบช่วงนี้">' + ic('trash') + '</button></div>').join('') + '<button class="btn s sm" id="tadd">' + ic('plus', 18) + 'เพิ่มช่วง</button><div class="mu">ยอดที่ไม่อยู่ในช่วงไหนเลยจะไม่ได้แต้ม</div>'
          : kd === 'per' ? '<div class="g2">' + fld('ทุกกี่บาท', 'per', r.per || '', { im: 'numeric' }) + fld('ได้กี่แต้ม', 'pt', r.pt || '', { im: 'numeric' }) + '</div>' : kd === 'fix' ? fld('ได้กี่แต้มต่อครั้ง', 'pt', r.pt || '', { im: 'numeric' }) : '')
        + '<label class="fld"><span>ข้อความเตือนพนักงานเมื่อเลือกงานนี้ (บรรทัดแรกเป็นตัวหนา)</span><textarea data-k="mw" rows="2" maxlength="300" placeholder="ไม่มีข้อความเตือน">' + esc(mg.w) + '</textarea></label>' + fld('ชื่อช่องยอดเงินของงานนี้', 'ml', mg.lb, { ph: 'ใช้ชื่อเดิมของฟอร์ม' })
        + '<div class="g2">' + fld('แต้มสูงสุดต่อครั้ง', 'cap', r.cap || '', { im: 'numeric', ph: 'ไม่จำกัด' }) + fld('ลำดับที่แสดง', 'pos', pos, { im: 'numeric' }) + '</div><label class="ck"><input type="checkbox" data-k="on"' + (+r.on ? ' checked' : '') + '>เปิดใช้</label><div class="err" role="alert"></div><div class="' + (old ? 'g3' : 'g12') + '">' + (old ? '<button class="btn r" id="rdel">ลบ</button>' : '') + '<button class="btn" data-a="close">ยกเลิก</button><button class="btn p" id="rsave">' + (cx ? 'ตกลง' : 'บันทึก') + '</button></div>';
      const re = f => () => { read(); f(); paint(); };
      $('#ricb', b).onclick = re(() => showIc = !showIc); $$('[data-ic]', b).forEach(x => x.onclick = re(() => { r.ic = x.dataset.ic; showIc = false; })); $$('[data-kd]', b).forEach(x => x.onclick = re(() => kd = x.dataset.kd));
      $$('[data-del]', b).forEach(x => x.onclick = re(() => r.tiers.splice(+x.dataset.del, 1))); if ($('#tadd', b)) $('#tadd', b).onclick = re(() => { const l = r.tiers[r.tiers.length - 1]; r.tiers.push({ lo: l && l.hi ? l.hi + 1 : '', hi: '', pt: l && !l.e && l.pt ? l.pt + 1 : '' }); });
      if (old) $('#rdel', b).onclick = () => { if (all.length < 2) return $('.err', b).textContent = 'ต้องเหลืออย่างน้อย 1 เกณฑ์ ถ้าไม่ใช้ให้ปิดแทน'; const d = $('#rdel', b); if (!d.dataset.ok) { d.dataset.ok = 1; d.textContent = 'กดอีกครั้ง'; return; } closePop(); done(all.filter(x => x !== old)); };
      $('#rsave', b).onclick = () => {
        read(); const bad = t => { $('.err', b).textContent = t; }, o = { src: r.src, kind: kd === 'man' ? 'fix' : kd, per: 0, pt: 0, tiers: [], cap: r.cap, ic: r.ic, on: r.on };
        if (!o.src) return bad('ใส่ชื่องานก่อนนะคะ'); if (all.some(x => x !== old && x.src === o.src)) return bad('มีชื่อนี้อยู่แล้ว');
        if (kd === 'per') { o.per = r.per; o.pt = r.pt; if (o.per < 1 || o.pt < 1) return bad('ใส่จำนวนบาทและแต้ม อย่างน้อย 1'); }
        if (kd === 'fix') { o.pt = r.pt; if (o.pt < 1) return bad('ใส่แต้ม อย่างน้อย 1'); }
        if (kd === 'tier') { const T = o.tiers = r.tiers.filter(t => !t.e).map(t => ({ lo: t.lo || 0, hi: t.hi || 0, pt: t.pt || 0 })).sort((x, y) => x.lo - y.lo); if (!T.length) return bad('ใส่ช่วงราคาอย่างน้อย 1 ช่วง'); for (let j = 0; j < T.length; j++) { if (T[j].hi && T[j].hi < T[j].lo) return bad('ช่วงที่เริ่ม ' + num(T[j].lo) + ' บาท ราคาสิ้นสุดน้อยกว่าราคาเริ่ม'); if (j && (!T[j - 1].hi || T[j - 1].hi >= T[j].lo)) return bad('ช่วงที่เริ่ม ' + num(T[j].lo) + ' บาท ซ้อนกับช่วงก่อนหน้า'); } }
        const L = all.filter(x => x !== old), m0 = msgOf(o.src, T0); L.splice(Math.max(0, Math.min(L.length, pos - 1)), 0, o); if (m0.w === mg.w && m0.lb === mg.lb) return done(L); if (old && old.src !== o.src) delete T0.msg[old.src]; T0.msg[o.src] = { w: mg.w, lb: mg.lb }; done(L, T0);
      };
    };
    paint(); if (!old) $('[data-k=src]', b).focus();
  }

  // ================= แดชบอร์ด =================
  const bud = () => (C.D().cfg || {}).budget || null, today = () => ymd(new Date()), mAdd = n => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth() + n, 1); };
  const range = () => U.dr === 'm' ? [ymd(mAdd(0)), today()] : U.dr === '6' ? [ymd(mAdd(-5)), today()] : U.dr === 'pick' ? U.dp : ['', ''];
  async function loadDash() {   // ช่วงที่เลือก + รอบงบ + ทุนของรางวัล
    if (U.dl) return; const pin = await askPin(); if (!pin) return; U.dl = 1; U.de = ''; const k = range().join(), g = bud();
    try { const [a, b, w] = await Promise.all([API.call('dash', { from: range()[0], to: range()[1], pin }), g ? API.call('dash', { from: g.from, to: '', pin }) : null, API.call('rwAll', { pin })]); U.dash = a; U.db = b; U.cost = {}; w.forEach(x => U.cost[x.id] = x.cost); } catch (e) { U.de = e.message.replace(/^!/, ''); }
    U.dl = 0; if (U.v === 'adm') C.soft(); if (k !== range().join() || g !== bud() && JSON.stringify(g) !== JSON.stringify(bud())) loadDash();
  }
  function budgetCard(mini) {
    const g = bud(), d = U.db;
    if (!g) return mini ? '<div class="mu">ยังไม่ได้ตั้งงบ</div>' : '<div class="card col"><b>ยังไม่ได้ตั้งงบ</b><div class="mu">ตั้งงบเป็นบาท ระบบจะเตือนเมื่อแจกใกล้เกิน</div><button class="btn s" data-a="budget">ตั้งงบ</button></div>';
    if (!d) return mini ? '<div class="mu">' + (U.de ? esc(U.de) : 'กำลังคำนวณ…') + '</div>' : '';
    const a = d.sum.cost, l = d.left.baht, rest = g.baht - a - l, w = x => Math.max(0, Math.min(100, x / g.baht * 100)), w1 = w(a), st = a > g.baht ? ['r', 'เกินงบแล้ว'] : rest < 0 ? ['a', 'ถ้าแลกหมดจะเกินงบ'] : ['g', 'ยังอยู่ในงบ'];
    if (mini) return '<div class="row"><span class="f1">จ่ายไป <b>' + num(a) + '</b> จากงบ ' + num(g.baht) + ' บาท</span><b>' + Math.round(a / g.baht * 100) + '%</b></div><div class="bbar"><i class="' + (a > g.baht ? 'over' : 'okk') + '" style="width:' + w1 + '%"></i></div>';
    const li = (c, t, v) => '<div class="row"><span class="sw ' + c + '"></span><span class="f1">' + t + '</span><b>' + num(v) + ' บาท</b></div>';
    return '<div class="card col"><div class="row"><b class="f1">งบรอบนี้ ' + num(g.baht) + ' บาท</b><span class="tag ' + st[0] + '">' + st[1] + '</span></div><div class="bbar big" role="img" aria-label="จ่ายไป ' + num(a) + ' บาท แต้มค้างอีก ' + num(l) + ' บาท จากงบ ' + num(g.baht) + ' บาท"><i class="paid" style="width:' + w1 + '%"></i><i class="owe" style="width:' + Math.min(100 - w1, w(l)) + '%"></i></div>' + li('paid', 'จ่ายเป็นของรางวัลไปแล้ว', a) + li('owe', 'ถ้าลูกค้าแลกแต้มค้างทั้งหมด', l) + (rest < 0 ? li('neg', 'เกินงบ', -rest) : li('rest', 'งบที่เหลือจริง', rest)) + '<div class="mu">นับตั้งแต่ ' + dmy(g.from) + '</div></div>';
  }
  const wideNow = () => innerWidth >= 900;
  function vDash() {
    const d = U.dash, top = back('งบแต้ม', '<button class="btn sm" data-a="budget">ตั้งงบ</button>') + '<div class="col">' + chips('dr', [['m', 'เดือนนี้'], ['6', '6 เดือนล่าสุด'], ['all', 'ทั้งหมด'], ['pick', 'เลือกวัน']], U.dr) + (U.dr === 'pick' ? '<div class="g2"><label class="fld"><span>ตั้งแต่</span><input type="date" data-dp="0" value="' + esc(U.dp[0]) + '"></label><label class="fld"><span>ถึง</span><input type="date" data-dp="1" value="' + esc(U.dp[1]) + '"></label></div>' : '') + '</div>';
    if (!d) return top + '<div class="card empty">' + (U.de ? esc(U.de) + '<br><button class="lnk" data-a="dashre">ลองใหม่</button>' : 'กำลังคำนวณ…') + '</div>';
    const s = d.sum, by = { used: 'จากทุนของที่แลกไป', list: 'เฉลี่ยจากของที่เปิดแลก' }[d.vptBy], tile = (l, v, u, x) => '<div class="card"><span class="mu">' + l + '</span><div class="big">' + v + ' <small>' + u + '</small></div><span class="mu">' + x + '</span></div>';
    const mon = [...Array(6)].map((_, i) => { const x = mAdd(i - 5), k = ymd(x).slice(0, 7), m = d.months.find(y => y.m === k) || { in: 0, out: 0 }; return { t: x.toLocaleDateString('th-TH', { month: 'short' }), i: m.in, o: m.out }; }), mx = Math.max(1, ...mon.flatMap(m => [m.i, m.o]));
    const bar = (v, c, t) => '<div class="bw" title="' + t + ' ' + num(v) + ' แต้ม"><span>' + num(v) + '</span><i class="' + c + '" style="height:' + Math.round(v / mx * 100) + 'px"></i></div>';
    const sm = Math.max(1, ...d.src.map(x => x.pts)), cost = U.cost || {}, q = id => (d.rw.find(x => x.id === id) || { qty: 0 }).qty, W = C.D().rewards.filter(w => +w.on && cost[w.id] > 0).map(w => ({ n: w.name, p: w.pts, c: cost[w.id], q: q(w.id), v: cost[w.id] / w.pts })).sort((a, b) => b.v - a.v), avg = d.vpt;
    return top + '<div class="dg">'
      + (d.miss.length || s.noCost ? '<div class="warn wfull">' + (d.miss.length ? 'ยังไม่ได้ใส่ทุน: ' + esc(d.miss.slice(0, 5).join(', ')) + (d.miss.length > 5 ? ' และอีก ' + (d.miss.length - 5) + ' อย่าง ' : ' ') : '') + (s.noCost ? 'มี ' + num(s.noCost) + ' ครั้งที่แลกของตอนยังไม่มีทุน ' : '') + 'ตัวเลขบาทจึงต่ำกว่าจริง' + (d.miss.length ? ' <button data-a="adm" data-k="rew">ไปใส่ทุน</button>' : '') + '</div>' : '')
      + (wideNow() ? '' : budgetCard()) + '<div class="tiles wfull">' + tile('ลูกค้าได้แต้มไป', num(s.in), 'แต้ม', 'จากยอด ' + num(s.amt) + ' บาท') + tile('ใช้แล้ว', num(s.out), 'แต้ม', 'ค้างอยู่ ' + num(d.left.pts) + ' แต้ม') + tile('1 แต้มมีค่าจริง', by ? d.vpt.toFixed(2) : '-', 'บาท', by || 'ใส่ทุนของรางวัลก่อน') + tile('คืนให้ลูกค้า', by && s.amt ? num(d.give) : '-', '%', 'ของยอดขายที่ให้แต้ม') + '</div>'
      + '<div class="col gp">' + (wideNow() ? budgetCard() : '') + '<div class="card col"><h2>แต้มไปกับงานไหน</h2>' + (d.src.length ? d.src.map(x => '<div><div class="row"><span class="f1">' + esc(x.src || 'ไม่ระบุ') + '</span><b>' + num(x.pts) + ' แต้ม</b><span class="mu ab">≈ ' + num(x.baht) + ' บาท</span></div><div class="hb"><i style="width:' + x.pts / sm * 100 + '%"></i></div></div>').join('') : '<div class="mu">ยังไม่มีการให้แต้มในช่วงนี้</div>')
      + (s.edited ? '<div class="mu">พนักงานให้แต้มไม่ตรงเกณฑ์ ' + num(s.edited) + ' ครั้ง รวม ' + sg(s.over) + ' แต้ม</div>' : '') + (s.reset ? '<div class="mu">รีแต้มทิ้งไป ' + num(s.reset) + ' แต้ม (ไม่นับเป็นการใช้)</div>' : '') + '</div></div>'
      + '<div class="col gp"><div class="card col"><h2>แต้มที่แจกและใช้ 6 เดือนล่าสุด</h2><div class="row"><span class="sw gin"></span><span class="mu">แจก</span><span class="sw gout"></span><span class="mu">ใช้</span></div><div class="ch" role="img" aria-label="' + mon.map(m => m.t + ' แจก ' + m.i + ' ใช้ ' + m.o).join(', ') + '">' + mon.map(m => '<div>' + bar(m.i, 'gin', m.t + ' แจก') + bar(m.o, 'gout', m.t + ' ใช้') + '</div>').join('') + '</div><div class="chx">' + mon.map(m => '<span>' + m.t + '</span>').join('') + '</div></div>'
      + (W.length ? '<div class="card"><h2>ของรางวัลชิ้นไหนแพงเกินไป</h2><table><thead><tr><th>ของรางวัล</th><th>แต้ม</th><th>ทุน</th><th>แลกไป</th><th>บาทต่อแต้ม</th></tr></thead><tbody>' + W.map(w => '<tr><td><b>' + esc(w.n) + '</b>' + (avg && w.v > avg * 1.1 ? ' <span class="tag a">สูงกว่าเฉลี่ย</span>' : '') + '</td><td>' + num(w.p) + '</td><td>' + num(w.c) + '</td><td>' + num(w.q) + '</td><td><b>' + w.v.toFixed(2) + '</b></td></tr>').join('') + '</tbody></table></div>' : '') + '</div></div>';
  }
  function budgetPop() {
    const g = bud() || { baht: '', from: ymd(new Date(new Date().getFullYear(), new Date().getMonth() < 6 ? 0 : 6, 1)) };
    const b = pop(head('ตั้งงบแต้ม', X) + fld('งบทั้งรอบ (บาท)', 'baht', g.baht ? num(g.baht) : '', { req: 1, im: 'numeric', c: 'big' }) + '<label class="fld"><span>เริ่มนับรอบนี้ตั้งแต่</span><input type="date" data-k="from" value="' + esc(g.from) + '"></label><div class="mu">คิดจากทุนของรางวัลที่แลกไปตั้งแต่วันนี้เป็นต้นไป บวกมูลค่าแต้มที่ลูกค้ายังไม่ได้ใช้</div><div class="err" role="alert"></div><div class="g12"><button class="btn" data-a="close">ยกเลิก</button><button class="btn p" id="bsv">บันทึก</button></div>'.replace('ตั้งแต่วันนี้เป็นต้นไป', 'ตั้งแต่วันเริ่มรอบ'));
    $('#bsv', b).onclick = async () => { const v = Math.floor(toN($('[data-k=baht]', b).value)), f = $('[data-k=from]', b).value; if (v < 1) return $('.err', b).textContent = 'ใส่งบเป็นบาทก่อนนะคะ'; if (!f) return $('.err', b).textContent = 'เลือกวันเริ่มรอบ'; saveBudget(v, f); };
  }
  async function saveBudget(baht, from) { const pin = await askPin(); if (!pin) return; closePop(); send('cfgSave', { cfg: { budget: { baht, from } }, pin }, { ram: 1 }); U.db = null; toast('บันทึกงบแล้ว'); C.draw(); loadDash(); }

  // ================= รีแต้ม / คืนแต้ม =================
  async function resetPop(err) {
    const pin = await askPin(); if (!pin) return;
    if (C.pending()) return pop(head('รีแต้มทั้งหมด', X) + '<div class="warn">ยังมีรายการที่ไม่ได้บันทึกลงชีท รอให้บันทึกครบก่อนแล้วลองใหม่</div><button class="btn" data-a="close">รับทราบ</button>');
    let w = pop(head('รีแต้มทั้งหมด', X) + '<div class="empty">กำลังนับแต้ม…</div>'), f;
    try { f = await API.call('resetInfo', { pin }); } catch (e) { if (w.isConnected) pop(head('รีแต้มทั้งหมด', X) + '<div class="warn">' + esc(e.message.replace(/^!/, '')) + '</div><button class="btn" data-a="reset">ลองใหม่</button>'); return; }
    if (!w.isConnected) return; const l = f.last, un = l && !l.undo;
    const last = l ? '<div class="row"><div class="f1">รีครั้งล่าสุด ' + dmy(ymd(new Date(l.at))) + '<br><span class="mu">' + num(l.n) + ' คน ' + num(l.pts) + ' แต้ม โดย ' + esc(l.by) + (un ? '' : ' (คืนแต้มแล้ว)') + '</span></div>' + (un ? '<button class="btn sm" id="un">คืนแต้ม</button>' : '') + '</div>' : '';
    if (!f.n) { w = pop(head('รีแต้มทั้งหมด', X) + '<div class="empty">ตอนนี้ทุกคนมี 0 แต้มอยู่แล้ว</div>' + last); }
    else {
      w = pop(head('รีแต้มทั้งหมด', X) + '<div class="dang"><b>จะล้างแต้มของลูกค้า ' + num(f.n) + ' คน</b><br>รวม <b>' + num(f.pts) + '</b> แต้ม' + (f.baht ? ' (ประมาณ ' + num(f.baht) + ' บาท)' : '') + '<br>ทุกคนจะเหลือ 0 แต้ม ประวัติเดิมยังดูได้</div>' + last + fld('หมายเหตุ', 'note', '', { ph: 'เช่น รอบ ก.ค. ถึง ธ.ค.' }) + confirmBox(f.text, 'ล้างแต้มทั้งหมด', 'dr'));
      bindConfirm(w, f.text, err, (p, rid) => API.call('resetAll', { rid, pin: p, confirm: f.text, n: f.n, pts: f.pts, note: $('[data-k=note]', w).value.trim() }), async r => {
        await C.reload(); const g = bud(); w = pop(head('รีแต้มแล้ว', X) + '<div>ล้างแต้ม ' + num(r.n) + ' คน รวม ' + num(r.pts) + ' แต้ม ทุกคนเริ่มที่ 0 แล้ว</div>' + (g ? '<button class="btn s" id="nb">เริ่มนับงบรอบใหม่ตั้งแต่วันนี้</button>' : '') + '<button class="btn p" data-a="close">เสร็จ</button>'); if (g) $('#nb', w).onclick = () => saveBudget(g.baht, today());
      }, m => resetPop(m));
    }
    if (un) $('#un', w).onclick = () => undoPop(l, f.undoText);
  }
  const confirmBox = (text, bt, c) => '<label class="fld"><span>รหัสแอดมิน</span><input type="password" data-k="cpin" inputmode="numeric" autocomplete="off"></label><label class="fld"><span>พิมพ์ข้อความนี้เพื่อยืนยัน: <b style="color:var(--tx);font-size:15px">' + esc(text) + '</b></span><input type="text" data-k="ctext" autocomplete="off"></label><div class="err" role="alert"></div><div class="g12"><button class="btn" data-a="close">ยกเลิก</button><button class="btn ' + c + '" id="cgo" disabled>' + bt + '</button></div>';
  function bindConfirm(b, text, err, call, okk, fresh) {   // เน็ตหลุด = ส่ง rid เดิมซ้ำ จึงไม่ล้าง/คืนซ้ำ
    const p = $('[data-k=cpin]', b), t = $('[data-k=ctext]', b), g = $('#cgo', b), er = $('.err', b), rid = uid(), same = () => p.value && t.value.trim() === text; er.textContent = err || '';
    [p, t].forEach(i => i.oninput = () => { g.disabled = !same(); er.textContent = ''; });
    g.onclick = async () => {
      if (!same()) return; const lb = g.textContent; g.disabled = true; g.textContent = 'กำลังทำ…'; er.textContent = '';
      try { const r = await call(p.value, rid); U.h = {}; U.dash = U.db = null; await okk(r); C.draw(); loadDash(); }
      catch (e) { if (!b.isConnected) return toast(e.message.replace(/^!/, '')); g.textContent = lb; if (e.message[0] === '!') return fresh(e.message.slice(1)); er.textContent = e.net ? 'ยังไม่ได้รับคำตอบ กดอีกครั้งได้ ระบบจะไม่ทำซ้ำ' : e.message; g.disabled = false; }
    };
  }
  function undoPop(l, text, err) {
    const b = pop(head('คืนแต้มที่รีไป', X) + '<div class="warn"><b>จะคืนแต้มให้ลูกค้า ' + num(l.n) + ' คน</b><br>รวม ' + num(l.pts) + ' แต้ม ที่รีไปเมื่อ ' + dmy(ymd(new Date(l.at))) + '<br>แต้มที่ได้หลังจากนั้นยังอยู่ครบ</div>' + confirmBox(text, 'คืนแต้ม', 'p'));
    bindConfirm(b, text, err, (pin, rid) => API.call('resetUndo', { rid, pin, id: l.id, confirm: text }), async () => { await C.reload(); closePop(); toast('คืนแต้มแล้ว'); }, m => undoPop(l, text, m));
  }

  // ================= จัดการสมาชิก > ลบสมาชิก ================= ซ่อนจากแอป เรียกคืนได้
  U.md = { idle: 0, zero: 0, less: 0, lt: '', miss: [], all: 0, kn: 1, kf: 1 };
  const IDLE = [[6, '6 เดือน'], [12, '1 ปี'], [24, '2 ปี'], [60, '5 ปี']], MISS = [['fn', 'ชื่อ'], ['ln', 'นามสกุล'], ['t', 'เบอร์'], ['nn', 'ชื่อเล่น']], DELTX = 'ลบสมาชิก';
  const tick = (k, t, on, x) => '<label class="ck"><input type="checkbox" data-md="' + k + '"' + (on ? ' checked' : '') + '>' + t + '</label>' + (x || '');
  const mdC = () => { const c = U.md; return { idle: c.idle, lt: c.zero ? 1 : c.less ? Math.floor(toN(c.lt)) || 0 : 0, miss: c.miss, all: c.all, kn: c.kn, kf: c.kf }; };
  const mdText = c => [c.idle ? 'ไม่ใช้งานเกิน ' + IDLE.find(x => x[0] === c.idle)[1] : '', c.lt ? c.lt === 1 ? 'มีแต้ม 0' : 'มีแต้มน้อยกว่า ' + num(c.lt) : '', c.miss.length ? 'ไม่มี' + MISS.filter(x => c.miss.includes(x[0])).map(x => x[1]).join(c.all ? 'และ' : 'หรือ') : ''].filter(Boolean).join(' + ');
  const mdFoot = () => { const c = mdC(), t = mdText(c), bad = U.md.less && !c.lt; return '<div class="mu">' + (bad ? 'ใส่จำนวนแต้มก่อน' : t ? 'ลบคนที่ <b style="color:var(--tx)">' + t + '</b>' : 'ติ๊กเงื่อนไขอย่างน้อย 1 ข้อ') + '</div><button class="btn dr" data-a="purge"' + (t && !bad ? '' : ' disabled') + '>ลบสมาชิก</button><div class="mu" style="text-align:center">กดแล้วจะแสดงจำนวนและรายชื่อให้ตรวจก่อน ยังไม่ลบทันที</div>'; };
  function vMdel() {
    const c = U.md, out = C.D().out || 0;
    return back('ลบสมาชิก') + (out ? '<div class="card row"><span class="f1">ลบไว้ก่อนหน้านี้ ' + num(out) + ' คน</span><button class="btn sm" data-a="unpurge">เรียกคืน</button></div>' : '')
      + '<div class="card col"><h2>ไม่ใช้งานเกิน</h2><div class="cks">' + IDLE.map(x => tick('idle:' + x[0], x[1], c.idle === x[0])).join('') + '</div></div>'
      + '<div class="card col"><h2>แต้ม</h2><div class="cks">' + tick('zero', 'แต้ม 0', c.zero) + '<span class="row" style="gap:8px">' + tick('less', 'น้อยกว่า', c.less) + '<input type="text" inputmode="numeric" data-md="lt" aria-label="น้อยกว่ากี่แต้ม" value="' + esc(c.lt) + '" style="width:90px"> แต้ม</span></div></div>'
      + '<div class="card col"><h2>ขาดข้อมูล</h2><div class="cks">' + MISS.map(x => tick('miss:' + x[0], x[1], c.miss.includes(x[0]))).join('') + '</div>' + (c.miss.length > 1 ? '<div class="seg">' + [[0, 'ขาดช่องใดช่องหนึ่ง'], [1, 'ขาดทุกช่องที่ติ๊ก']].map(x => '<button class="' + (c.all === x[0] ? 'on' : '') + '" aria-pressed="' + (c.all === x[0]) + '" data-a="mdall" data-k="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>' : '') + '</div>'
      + '<div class="card col"><h2>เก็บไว้เสมอ</h2>' + tick('kn', 'คนที่มีชื่อเล่นและเบอร์', c.kn) + tick('kf', 'คนที่มีใบหน้าหรือเซ็นยินยอมแล้ว', c.kf) + '<div class="mu">ถ้าไม่ได้ติ๊กหมวดแต้ม คนที่มีแต้มจะไม่ถูกลบ</div></div>'
      + '<div class="card col"><div class="mu">ถ้าติ๊กหลายหมวด จะลบเฉพาะคนที่ตรงทุกหมวด</div><div id="mdf" class="col">' + mdFoot() + '</div></div>';
  }
  function mdTick(t) {
    const c = U.md, k = t.dataset.md.split(':'), on = t.checked ? 1 : 0;
    if (k[0] === 'lt') { c.lt = t.value; if (t.value.trim() && !c.less) { c.less = 1; c.zero = 0; $('[data-md=less]').checked = true; $('[data-md=zero]').checked = false; } return $('#mdf').innerHTML = mdFoot(); }
    if (k[0] === 'idle') c.idle = on ? +k[1] : 0; else if (k[0] === 'miss') c.miss = on ? c.miss.concat(k[1]) : c.miss.filter(x => x !== k[1]); else c[k[0]] = on;
    if (k[0] === 'zero' && on) c.less = 0; if (k[0] === 'less' && on) c.zero = 0; C.draw(); if (k[0] === 'less' && on) $('[data-md=lt]').focus();
  }
  async function purgePop(err) {
    const pin = await askPin(); if (!pin) return; const T = 'ตรวจก่อนลบ';
    if (C.pending()) return pop(head(T, X) + '<div class="warn">ยังมีรายการที่ไม่ได้บันทึกลงชีท รอให้บันทึกครบก่อนแล้วลองใหม่</div><button class="btn" data-a="close">รับทราบ</button>');
    const c = mdC(), w = pop(head(T, X) + '<div class="empty">กำลังค้นหาคนที่ตรงเงื่อนไข…</div>'); let f;
    try { f = await API.call('purgeFind', { pin, c }); } catch (e) { if (w.isConnected) pop(head(T, X) + '<div class="warn">' + esc(e.message.replace(/^!/, '')) + '</div><button class="btn" data-a="purge">ลองใหม่</button>'); return; }
    if (!w.isConnected) return; const n = f.L.length, by = {}; C.D().M.forEach(m => by[m.id] = m);
    const keep = [[f.kn, 'ที่มีชื่อเล่นและเบอร์'], [f.kf, 'ที่มีใบหน้าหรือเซ็นยินยอมแล้ว'], [f.kp, 'ที่มีแต้ม']].filter(x => x[0]).map(x => '<br>เก็บไว้ ' + num(x[0]) + ' คน ' + x[1]).join('');
    const row = x => { const m = by[x[0]] || { fn: x[0] }; return '<div class="li" style="min-height:44px;padding:7px 12px"><span class="f1"><b>' + esc(C.full(m)) + '</b><br><span class="mu">' + esc(m.t1 || m.t2 || 'ไม่มีเบอร์') + (x[1] ? ' · ล่าสุด ' + dmy(x[1]) : '') + '</span></span><span class="mu">' + num(x[2]) + ' แต้ม</span></div>'; };
    const b = pop(head(T, X) + '<div class="mu">' + esc(mdText(c)) + '</div>' + (n ? '<div class="dang"><b>พบ ' + num(n) + ' คน</b> จากสมาชิก ' + num(f.all) + ' คน' + (f.pts > 0 ? '<br>รวมแต้มที่จะหายไป ' + num(f.pts) + ' แต้ม' : '') + keep + '</div><div class="list" id="pl" style="max-height:230px;overflow:auto"></div><div class="mu">ประวัติจำนำและซ่อมไม่ถูกลบ และเรียกคืนรายชื่อได้ที่หน้านี้</div>' + confirmBox(DELTX, 'ลบ ' + num(n) + ' คน', 'dr') : '<div class="empty">ไม่มีคนที่ตรงเงื่อนไข' + keep + '</div><button class="btn" data-a="close">ปิด</button>'));
    if (!n) return; let sh = 0; const more = () => { const o = $('#pl', b), q = $('#plm', o); if (q) q.remove(); o.insertAdjacentHTML('beforeend', f.L.slice(sh, sh += 100).map(row).join('') + (sh < n ? '<button class="btn" id="plm" style="width:100%;border-radius:0">แสดงเพิ่ม (เหลือ ' + num(n - sh) + ' คน)</button>' : '')); const z = $('#plm', o); if (z) z.onclick = more; }; more();
    bindConfirm(b, DELTX, err, (p, rid) => API.call('purge', { rid, pin: p, confirm: DELTX, c, n }), async r => { await C.reload(); closePop(); toast('ลบแล้ว ' + num(r.n) + ' คน'); }, m => purgePop(m));
  }
  async function unpurge() {
    const pin = await askPin(); if (!pin) return; const n = C.D().out, b = pop(head('เรียกคืนสมาชิก', X) + '<div>นำรายชื่อที่ลบไว้ ' + num(n) + ' คน กลับมาทั้งหมด พร้อมแต้มเดิม</div><div class="err" role="alert"></div><div class="g12"><button class="btn" data-a="close">ยกเลิก</button><button class="btn p" id="pun">เรียกคืน ' + num(n) + ' คน</button></div>');
    $('#pun', b).onclick = async e => { e.target.disabled = true; try { const r = await API.call('purgeUndo', { pin }); await C.reload(); closePop(); C.draw(); toast('เรียกคืน ' + num(r.n) + ' คนแล้ว'); } catch (x) { e.target.disabled = false; $('.err', b).textContent = x.message.replace(/^!/, ''); } };
  }

  // ================= เมนู =================
  const mi = (a, k, i, c, t, d) => '<button class="li" data-a="' + a + '" data-k="' + k + '"><span class="ico ' + c + '">' + ic(i) + '</span><span class="f1"><b>' + t + '</b><span class="mu" style="display:block">' + d + '</span></span></button>';
  const vMenu = () => '<div class="row"><h1>ตั้งค่า</h1><button class="btn sm" data-a="lock">ออก</button></div><button class="card col bcard" data-a="adm" data-k="dash"><span class="row"><b class="f1">งบแต้มรอบนี้</b><span class="lnk">ดูแดชบอร์ด</span></span>' + budgetCard(1) + '</button><div class="list">'
    + mi('adm', 'dash', 'chart', '', 'แดชบอร์ดงบแต้ม', 'แจกไปเท่าไร คิดเป็นกี่บาท') + mi('adm', 'rules', 'star', '', 'เกณฑ์ให้แต้ม', esc(R().filter(r => +r.on).map(r => r.src).join(' '))) + mi('adm', 'rew', 'gift', '', 'ของรางวัล', 'เพิ่ม แก้ และใส่ทุนต่อชิ้น')
    + C.formMenu(mi) + mi('adm', 'mem', 'users', 'b', 'จัดการสมาชิก', 'ดึงลูกค้าเก่า ตรวจคนซ้ำ ลบสมาชิก' + (C.D().dup ? ' · รอตรวจ ' + num(C.D().dup) + ' คู่' : '')) + mi('reset', '', 'warn', 'r', 'รีแต้มทั้งหมด', 'เริ่มรอบใหม่ ทุกคนเป็น 0 แต้ม') + '</div>' + C.verLine();
  const vMemA = () => back('จัดการสมาชิก') + '<div class="list">' + mi('import', '', 'users', 'b', 'ดึงลูกค้าเก่า', 'จากงานจำนำและซ่อม') + mi('dups', '', 'user', 'b', 'ตรวจคนซ้ำ', C.D().dup ? 'รอตรวจ ' + num(C.D().dup) + ' คู่' : 'ไม่มีคู่ที่รอตรวจ') + mi('adm', 'mdel', 'trash', 'r', 'ลบสมาชิก', 'เลือกเงื่อนไข ตรวจรายชื่อ แล้วค่อยลบ' + (C.D().out ? ' · ลบไว้ ' + num(C.D().out) + ' คน' : '')) + '</div>';
  const vLock = () => '<div class="card col" style="align-items:center;text-align:center;padding:26px 14px"><span class="ico" style="width:56px;height:56px">' + ic('gear', 28) + '</span><h1>ตั้งค่า (แอดมิน)</h1><div class="mu">ต้องใส่รหัสแอดมินก่อนเข้า ไม่ใช้งาน 10 นาทีจะล็อกเอง</div><button class="btn p" data-a="unlock">ใส่รหัส</button></div>' + C.verLine();
  const open = () => { if (U.av === 'dash' || U.av === 'menu' || U.av === 'rew' || U.av === 'rules') loadDash(); };
  U.dr = '6'; U.dp = [ymd(mAdd(0)), today()]; U.av = 'menu'; U.ta = '800'; U.ts = '';
  return {
    rule, icPick, RIC, back, DEF, PTB, R, TOP, top, msgOf, topView, ruleEdit,
    view: () => !C.unlocked() ? vLock() : ({ menu: vMenu, mem: vMemA, mdel: vMdel, dash: vDash, rules: vRules, rew: C.vRew, forms: C.vForms }[U.av] || vMenu)(),
    enter: async () => { U.av = 'menu'; if (await askPin()) { if (U.v !== 'adm') return; C.draw(); open(); } },
    A: {
      adm: k => { U.av = k; C.draw(); scrollTo(0, 0); open(); }, unlock: async () => { if (await askPin()) { C.draw(); open(); } }, lock: () => { C.lock(); U.av = 'menu'; U.dash = U.db = U.cost = null; A_use(); },
      ruleedit: k => ruleEdit(k), trysrc: k => { U.ts = k; $('#try').innerHTML = tryOut(); }, budget: budgetPop, dashre: () => { U.de = ''; C.draw(); loadDash(); }, reset: () => resetPop(), purge: () => purgePop(), unpurge, mdall: k => { U.md.all = +k; C.draw(); },
      ruledef: () => { const b = pop(head('ใช้ค่าเริ่มต้น', X) + '<div>เกณฑ์ที่ตั้งไว้ทั้งหมดจะถูกแทนด้วยค่าเริ่มต้น แต้มที่ลูกค้าได้ไปแล้วไม่เปลี่ยน</div><div class="g2"><button class="btn" data-a="close">ยกเลิก</button><button class="btn p" id="rd">ใช้ค่าเริ่มต้น</button></div>'); $('#rd', b).onclick = () => saveRules(DEF()); },
      dr: k => { U.dr = k; C.draw(); loadDash(); }
    },
    input: t => {
      if (t.dataset.md) { mdTick(t); return true; }
      if (t.id === 'tryamt') { U.ta = t.value; const L = R().filter(r => +r.on), r = L.find(x => x.src === U.ts) || L[0], p = rule.calc(r, toN(U.ta)); $('#trypt').textContent = num(p); $('#tryb').textContent = tryB(r, p, U.dash && U.dash.vpt); return true; }
      if (t.dataset.dp) { U.dp[+t.dataset.dp] = t.value; loadDash(); return true; }
    }
  };
  function A_use() { C.nav('use'); }
};
