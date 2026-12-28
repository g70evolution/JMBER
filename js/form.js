// ฟอร์มที่แอดมินปรับเองได้: แสดง อ่านค่า และหน้าตั้งค่า (แบบแท็บฟอร์มของแอปออกบิล)
// ช่อง: {id, label, ty, ic, req, hide, inl:อยู่บรรทัดเดียวกับช่องก่อนหน้า, fw:ความกว้างเป็นส่วน 1-6, opts:[{v,ic}], other} · sys = ช่องหลักของระบบ ลบ/เปลี่ยนชนิดไม่ได้ · lock = ซ่อนไม่ได้
window.JMMForm = function (C) {
  const { $, $$, P, esc, ic, U, X, head, pop, closePop, toast, uid, fld, dig, toN, num, tel, bdOut, bdIn, chips } = C;
  const TY = { text: 'ข้อความ', num: 'ตัวเลข', tel: 'เบอร์โทร', date: 'วันที่', sel: 'เลือก 1', multi: 'เลือกหลายอย่าง', check: 'ติ๊ก' };
  const s = (id, label, ty, icn, x) => Object.assign({ id, label, ty, ic: icn }, x), I = { inl: 1 };
  const DEF = {
    mem: () => [s('t1', 'เบอร์ 1', 'tel', 'phone', { req: 1 }), s('t2', 'เบอร์ 2', 'tel', 'phone', I), s('fn', 'ชื่อจริง', 'text', 'user', { req: 1 }), s('ln', 'นามสกุล', 'text', 'user', I), s('nn', 'ชื่อเล่น', 'text', 'user'), s('bd', 'วันเกิด (พ.ศ.)', 'date', 'cake', { inl: 1, fw: 2 }), s('line', 'ไลน์', 'text', 'chat'), s('fb', 'เฟส', 'text', 'chat', I), s('oth', 'ช่องทางอื่น', 'text', 'chat'), s('addr', 'ที่อยู่ย่อ', 'text', 'pin2', I), s('xfrom', 'รู้จักร้านจาก', 'sel', 'heart', { opts: [{ v: 'เฟส', ic: 'chat' }, { v: 'เพื่อนแนะนำ', ic: 'users' }, { v: 'ผ่านหน้าร้าน', ic: 'store' }] }), s('note', 'หมายเหตุ', 'text', 'edit'), s('cons', 'ลูกค้ายินยอมให้เก็บข้อมูลสมาชิก', 'check', 'check')],
    find: () => [s('t', 'เบอร์ หรือ วันเกิด', 'tel', 'phone'), s('n', 'ชื่อ / ชื่อเล่น', 'text', 'user'), s('l', 'นามสกุล', 'text', 'user', I)],
    earn: () => [s('amt', 'ยอดเงิน (บาท)', 'num', 'money'), s('pts', 'แต้มที่ได้ (แก้ได้)', 'num', 'star', I), s('bill', 'เลขบิล', 'text', 'list'), s('note', 'หมายเหตุ', 'text', 'edit', I)],
    redeem: () => [s('note', 'หมายเหตุ', 'text', 'edit', { hide: 1 })],
    rw: () => [s('name', 'ชื่อของรางวัล', 'text', 'gift', { req: 1 }), s('pts', 'ใช้กี่แต้ม', 'num', 'star', { req: 1 }), s('qty', 'จำนวนที่มี (ชิ้น)', 'num', 'bag', { req: 1, inl: 1 }), s('cost', 'ทุนต่อชิ้น (บาท)', 'num', 'money'), s('note', 'หมายเหตุ', 'text', 'edit')]
  };
  const NAMES = [['mem', 'สมาชิก'], ['find', 'ค้นหาลูกค้า'], ['earn', 'สะสมแต้ม'], ['redeem', 'ใช้แต้ม'], ['rw', 'ของรางวัล']], LOCK = { mem: ['t1', 'fn'], find: ['t'], earn: ['amt', 'pts'], redeem: [], rw: ['name', 'pts', 'qty', 'cost'] }, ALW = { mem: ['t1', 'fn'], find: [], earn: [], redeem: [], rw: ['name', 'pts', 'qty'] };
  const PH = { mem: { fn: 'ไม่ใส่ก็ได้', oth: 'เช่น TikTok', addr: 'เช่น ตำบล' }, find: {}, earn: { bill: 'กันให้แต้มซ้ำ', note: 'เช่น เพื่อนมารับแทน' }, redeem: {}, rw: {} };
  const sys = (k, id) => id !== 'xfrom' && DEF[k]().some(f => f.id === id), copy = o => JSON.parse(JSON.stringify(o));
  function fix(k, L) {   // ค่าที่บันทึกไว้ + ช่องหลักที่ขาด (เผื่อรุ่นใหม่เพิ่มช่อง)
    const d = DEF[k](), o = (Array.isArray(L) ? copy(L) : d).filter(f => f && f.id && TY[f.ty]); d.forEach(f => { if (sys(k, f.id) && !o.some(x => x.id === f.id)) o.push(f); });
    o.forEach(f => { if (sys(k, f.id)) f.ty = d.find(x => x.id === f.id).ty; if (LOCK[k].includes(f.id)) delete f.hide; if (ALW[k].includes(f.id)) f.req = 1; if (k === 'mem' && f.id === 'fn') f.req = 0; });   // ชื่อจริงไม่บังคับ: มีชื่อเล่นแทนได้ (readForm ตรวจว่าต้องมีอย่างใดอย่างหนึ่ง)
    return o;
  }
  const fields = k => fix(k, ((C.D().cfg || {}).forms || {})[k]), shown = L => L.filter(f => !f.hide);
  const rows = L => { const R = []; shown(L).forEach(f => { if (f.inl && R.length) R[R.length - 1].push(f); else R.push([f]); }); return R; };
  const iso = v => /^\d{4}-\d\d-\d\d$/.test(v || '');
  const txt = (f, v) => v == null || v === '' ? '' : Array.isArray(v) ? v.join(', ') : f.ty === 'date' && iso(v) ? bdOut(v) : f.ty === 'tel' ? tel(v) : f.ty === 'num' && !isNaN(v) ? num(v) : String(v);

  // ---------- แสดง ---------- v = ค่าช่องหลัก · v.x = ค่าช่องที่เพิ่มเอง · o.hl(f) = เน้นช่องที่ยังว่าง · o.cls = คลาสเพิ่มของแต่ละช่อง
  function one(k, f, v, o) {
    const val = sys(k, f.id) ? v[f.id] : (v.x || {})[f.id], em = val == null || val === '' || Array.isArray(val) && !val.length, hl = em && o.hl && o.hl(f) ? ' hl' : '', lb = esc(f.label);
    if (f.ty === 'check') return '<label class="ck' + hl + '"><input type="checkbox" data-k="' + f.id + '"' + (val ? ' checked' : '') + '>' + lb + (f.req ? ' <em>*</em>' : '') + '</label>';
    if (f.ty === 'sel' || f.ty === 'multi') {
      const cur = Array.isArray(val) ? val : em ? [] : [String(val)], op = f.opts || [], oth = cur.filter(c => !op.some(q => q.v === c));
      return '<div class="fld' + hl + '" data-k="' + f.id + '" data-pick="' + f.ty + '"><span>' + lb + (f.req ? ' <em>*</em>' : '') + '</span><div class="chips">' + op.concat(f.other ? [] : oth.map(c => ({ v: c }))).map(q => '<button type="button" class="chip' + (cur.includes(q.v) ? ' on' : '') + '" aria-pressed="' + cur.includes(q.v) + '" data-fo="' + esc(q.v) + '">' + (P[q.ic] ? ic(q.ic, 17) : '') + esc(q.v) + '</button>').join('') + (f.other ? '<input type="text" class="foth" aria-label="' + lb + ' อื่นๆ" placeholder="พิมพ์เอง" value="' + esc(oth.join(', ')) + '" autocomplete="off">' : '') + '</div></div>';
    }
    if (f.ty === 'date') {   // แยก 3 ช่อง ครบแล้วเลื่อนไปช่องถัดไปเอง
      const p = String(em ? '' : iso(val) ? bdOut(val) : val).split('/'), n = esc(f.label.replace(/ ?\(.*\)/, '')), i = (q, l, ph) => '<input type="text" inputmode="numeric" autocomplete="off" data-dt="' + q + '" aria-label="' + n + ' ' + l + '" placeholder="' + ph + '" value="' + esc(p[q] || '') + '">';
      return '<div class="fld' + ((o.cls || {})[f.id] ? ' ' + o.cls[f.id] : '') + hl + '" role="group" aria-label="' + n + '" data-k="' + f.id + '" data-date><span>' + lb + (f.req ? ' <em>*</em>' : '') + '</span><div class="dt">' + i(0, 'วัน', 'วัน') + i(1, 'เดือน', 'เดือน') + i(2, 'ปี พ.ศ.', 'ปี พ.ศ.') + '</div></div>';
    }
    return fld(lb, f.id, f.ty === 'tel' ? tel(val) : val, { req: f.req, t: f.ty === 'tel' ? 'tel' : 'text', im: f.ty === 'num' ? 'decimal' : '', ph: PH[k][f.id] || '', c: ((o.cls || {})[f.id] || '') + hl });
  }
  const render = (k, v, o, L) => { o = o || {}; return rows(L || fields(k)).map(r => '<div class="fr" style="grid-template-columns:' + r.map(f => f.ty === 'date' && r.some(g => g.ty !== 'date') ? '142px' : 'minmax(0,' + (r.length > 1 ? f.fw || 1 : 1) + 'fr)').join(' ') + '">' + r.map(f => one(k, f, v, o)).join('') + '</div>' + (k === 'mem' && r.some(f => f.id === 't1') ? '<div class="dw"></div>' : '')).join(''); };

  // ---------- อ่านค่า ---------- raw = ตามที่พิมพ์ ไม่ตรวจ · read = ตรวจแล้ว คืน {ช่องหลัก..., x, xt} หรือ null
  function get(f, box) {
    const e = $('[data-k="' + f.id + '"]', box); if (!e) return undefined; if (f.ty === 'check') return e.checked ? 'ใช่' : '';
    if ('date' in e.dataset) { const v = $$('[data-dt]', e).map(x => x.value.trim()); return v.some(Boolean) ? v.join('/') : ''; }
    if (e.dataset.pick) { const a = $$('.on', e).map(b => b.dataset.fo), t = $('.foth', e); if (t && t.value.trim()) f.ty === 'multi' ? a.push(...t.value.split(',').map(z => z.trim()).filter(Boolean)) : a.splice(0, 9, t.value.trim()); return f.ty === 'multi' ? a : a[0] || ''; }
    return e.value.trim();
  }
  const raw = (k, box) => { const x = {}; shown(fields(k)).forEach(f => { if (!sys(k, f.id)) { const v = get(f, box); if (v !== undefined) x[f.id] = v; } }); return x; };
  function read(k, box, old, o) {   // o.skip(f, v) = ไม่ตรวจช่องนี้ (เช่น ลูกค้าเก่าที่ไม่มีเบอร์) · o.quiet = ไม่ขึ้นข้อความ
    o = o || {}; const er = $('.err', box), out = { x: Object.assign({}, old && old.x) }, all = fields(k);
    for (const f of shown(all)) {
      let v = get(f, box), bad = ''; if (v === undefined) continue; const skip = o.skip && o.skip(f, v);
      if (f.ty === 'tel') { v = dig(v); if (!skip && v && (v.length < 9 || v.length > 10)) bad = f.label + ' ต้องมี 9 หรือ 10 หลัก'; }
      if (f.ty === 'date') { v = bdIn(v, !sys(k, f.id)); if (v === null) bad = f.label.replace(/ ?\(.*\)/, '') + 'ไม่ถูก ใส่วัน เดือน ปี พ.ศ. ให้ครบ เช่น 14 2 2538'; }
      if (f.ty === 'num' && !sys(k, f.id) && v) { if (isNaN(v.replace(/,/g, ''))) bad = f.label + ' ต้องเป็นตัวเลข'; else v = +v.replace(/,/g, ''); }
      if (!bad && !skip && f.req && (v === '' || Array.isArray(v) && !v.length)) bad = (f.ty === 'sel' || f.ty === 'multi' ? 'เลือก' : f.ty === 'check' ? 'ติ๊ก' : 'ใส่') + f.label.replace(/ ?\(.*\)/, '') + 'ก่อนนะคะ';
      if (bad) { if (!o.quiet) { er.textContent = bad; const e = $('[data-k="' + f.id + '"]', box); (e.dataset.pick ? $('button,input', e) : 'date' in e.dataset ? $$('input', e).find(x => !x.value) || $('input', e) : e).focus(); } return null; }
      if (sys(k, f.id)) out[f.id] = v; else if (v === '' || Array.isArray(v) && !v.length) delete out.x[f.id]; else out.x[f.id] = v;
    }
    out.xt = all.filter(f => !sys(k, f.id) && out.x[f.id] != null).map(f => f.label + ': ' + txt(f, out.x[f.id])).join(' · '); if (!o.quiet && er) er.textContent = ''; return out;
  }
  const show = (k, x) => fields(k).filter(f => !sys(k, f.id) && x && x[f.id] != null).map(f => [f.label, txt(f, x[f.id]), f.ic]);
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-fo]'); if (!b) return; const w = b.closest('[data-pick]'), on = !b.classList.contains('on');
    if (w.dataset.pick === 'sel') { $$('.on', w).forEach(y => { y.classList.remove('on'); y.setAttribute('aria-pressed', 'false'); }); const t = $('.foth', w); if (t) t.value = ''; }
    b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.dispatchEvent(new Event('input', { bubbles: true }));
  });
  document.addEventListener('input', e => { if (e.target.matches('.foth')) { const w = e.target.closest('[data-pick=sel]'); if (w && e.target.value.trim()) $$('.on', w).forEach(y => { y.classList.remove('on'); y.setAttribute('aria-pressed', 'false'); }); } }, true);

  // ช่องวันที่ 3 ช่อง: ตัวเลขครบ (หรือกด / . - เว้นวรรค) = ไปช่องถัดไป · ลบจนว่าง = ถอยกลับ · วางวันที่ทั้งก้อนได้
  document.addEventListener('input', e => {
    const t = e.target; if (!t.dataset || !t.dataset.dt) return; const q = +t.dataset.dt, I = $$('[data-dt]', t.closest('[data-date]')), raw = t.value, d = raw.replace(/\D/g, ''), a = raw.split(/\D+/).filter(Boolean);
    const full = a.length >= 3 ? a : !q && /^\d{8}$/.test(d) ? [d.slice(0, 2), d.slice(2, 4), d.slice(4)] : null;
    if (full) { I.forEach((x, i) => x.value = full[i].slice(0, i < 2 ? 2 : 4)); return I[2].focus(); }
    t.value = d.slice(0, q < 2 ? 2 : 4); if (/^delete/.test(e.inputType || '') || q > 1 || !d) return;
    if (d.length >= 2 || +d > (q ? 1 : 3) || /\D$/.test(raw)) { const n = I[q + 1]; if (d.length > 2) n.value = d.slice(2, q ? 6 : 4); n.focus(); if (d.length <= 2) n.select(); }
  }, true);
  document.addEventListener('keydown', e => { const t = e.target; if (e.key !== 'Backspace' || !t.dataset || !+t.dataset.dt || t.value) return; e.preventDefault(); const p = $$('[data-dt]', t.closest('[data-date]'))[+t.dataset.dt - 1]; p.focus(); p.setSelectionRange(p.value.length, p.value.length); });

  // ================= หน้าตั้งค่าฟอร์ม =================
  const E = () => U.fe = U.fe || { k: 'mem', L: {}, ch: {} }, cur = () => { const e = E(); return e.L[e.k] = e.L[e.k] || fields(e.k); }, isCh = () => Object.keys(E().ch).length > 0 || !!tp().r || !!tp().c;
  const tp = () => { const e = E(), A = C.adm(); return e.tp = e.tp || { L: copy(A.R()), t: A.top(), r: 0, c: 0, s: '' }; };   // ร่างส่วนบนของหน้าสะสมแต้ม · r = งานเปลี่ยน · c = ข้อความเปลี่ยน
  const mark = () => { E().ch[E().k] = 1; C.draw(); }, SAMPLE = { find: {}, mem: { t1: '0800000001', fn: 'สมชาย', ln: 'ใจดี', nn: 'ชาย', bd: '1995-02-14' }, earn: { amt: '1,250', pts: '62' }, redeem: {}, rw: { name: 'ฟิล์มกระจก', pts: 50, qty: 24, cost: 25 } };
  function line(k, f, i, multi, first) {
    const t = (a, l, g) => '<button class="sb" data-a="' + a + '" data-k="' + i + '" aria-label="' + l + ' ' + esc(f.label) + '">' + g + '</button>';
    return '<div class="fl" draggable="true" data-i="' + i + '"><span class="grip" aria-hidden="true">⋮⋮</span><span class="ico">' + ic(P[f.ic] ? f.ic : 'form', 18) + '</span><button class="fnm" data-a="ffed" data-k="' + i + '"><b>' + esc(f.label) + (f.req ? ' <em>*</em>' : '') + '</b> <span class="mu">' + TY[f.ty] + (f.opts && /sel|multi/.test(f.ty) ? ' · ' + f.opts.length + ' ตัวเลือก' : '') + '</span></button><span class="tools">'
      + (first ? '' : '<button class="sb inl' + (f.inl ? ' on' : '') + '" aria-pressed="' + !!f.inl + '" data-a="ffin" data-k="' + i + '">' + ic('up', 14) + 'บรรทัดเดียวกัน</button>')
      + (multi && f.ty === 'date' ? '<span class="mu">กว้างพอดีตัวเลข</span>' : multi ? '<span class="fwc">' + t('ffm', 'ลดส่วน', '−') + '<b>' + (f.fw || 1) + '</b>' + t('ffp', 'เพิ่มส่วน', '+') + '<span class="mu">ส่วน</span></span>' : '') + t('ffup', 'เลื่อนขึ้น', ic('up', 16)) + t('ffdn', 'เลื่อนลง', ic('down', 16)) + '</span></div>';
  }
  function topCard() {
    const T = tp(), A = C.adm(), sb = (a, i, l, g, x) => '<button class="sb' + (x || '') + '" data-a="' + a + '" data-k="' + i + '" aria-label="' + l + ' ' + esc(T.L[i].src) + '">' + g + '</button>';
    return '<div class="card col"><div class="row wrap"><h2>ส่วนบน: ปุ่มเลือกงาน</h2><span class="mu">ลากหรือกดลูกศรเพื่อเรียง กดชื่องานเพื่อแก้เกณฑ์ ไอคอน และข้อความเตือน</span></div><div class="fr" style="grid-template-columns:1fr auto">' + fld('หัวข้อเหนือปุ่ม', 'tpt', T.t.title, { ph: 'ไม่แสดงหัวข้อ' }) + '<label class="ck"><input type="checkbox" data-k="tpr"' + (+T.t.rule ? ' checked' : '') + '>แสดงเกณฑ์ใต้ปุ่ม</label></div><div class="flr" id="tl">'
      + T.L.map((r, i) => '<div class="fl' + (+r.on ? '' : ' offj') + '" draggable="true" data-j="' + i + '"><span class="grip" aria-hidden="true">⋮⋮</span><span class="ico">' + ic(A.rule.ic(r), 18) + '</span><button class="fnm" data-a="tped" data-k="' + i + '"><b>' + esc(r.src) + '</b> <span class="mu">' + A.rule.text(r).join(' · ') + '</span></button><span class="tools">' + (A.msgOf(r.src, T.t).w ? '<span class="tag a">มีข้อความเตือน</span>' : '') + sb('tpon', i, +r.on ? 'ซ่อน' : 'แสดง', +r.on ? 'แสดง' : 'ซ่อนอยู่', ' inl' + (+r.on ? ' on' : '')) + sb('tpup', i, 'เลื่อนขึ้น', ic('up', 16)) + sb('tpdn', i, 'เลื่อนลง', ic('down', 16)) + '</span></div>').join('')
      + '</div><button class="btn s sm" data-a="tpadd">' + ic('plus', 18) + 'เพิ่มงาน</button></div>';
  }
  const tmove = (i, j) => { const T = tp(); if (i === j || j < 0 || j >= T.L.length) return; const [r] = T.L.splice(i, 1); T.L.splice(j, 0, r); T.r = 1; C.draw(); };
  const tedit = i => { const T = tp(); C.adm().ruleEdit(i, { L: T.L, t: copy(T.t), done: (L, t) => { T.L = L; T.r = 1; if (t) { T.t = t; T.c = 1; } closePop(); C.draw(); } }); };
  const tsel = () => { const T = tp(), on = T.L.filter(r => +r.on); return (on.find(r => r.src === T.s) || on[0] || {}).src || ''; };
  const of = k => E().L[k] || fields(k), ckb = (k, t, v) => '<label class="ck"><input type="checkbox" data-k="' + k + '"' + (+v ? ' checked' : '') + '>' + t + '</label>';
  function cardCard() {   // การ์ดลูกค้าใต้ช่องค้นหา
    const c = tp().t.card;
    return '<div class="card col"><div class="row wrap"><h2>การ์ดลูกค้า</h2><span class="mu">ขึ้นหลังเลือกลูกค้า ชื่อกับแต้มแสดงเสมอ</span></div><div class="mu">ข้อมูลที่แสดงใต้ชื่อ (กดเพื่อเลือก)</div><div class="chips">' + C.cardX().map(x => '<button class="chip' + (c.show.includes(x[0]) ? ' on' : '') + '" aria-pressed="' + c.show.includes(x[0]) + '" data-a="tpc" data-k="' + esc(x[0]) + '">' + esc(x[1]) + '</button>').join('') + '</div><div class="fr" style="grid-template-columns:1fr auto">' + fld('คำใต้ตัวเลขแต้ม', 'tpl', c.pl) + ckb('tph', 'ลิงก์ดูประวัติลูกค้า', c.hist) + '</div>' + ckb('tpp', 'ยอดเงินที่เคยจ่ายรวม (หน้าเลขแต้ม)', c.paid !== 0) + '</div>';
  }
  const SM = { id: 'M-000001', fn: 'สมชาย', ln: 'ใจดี', nn: 'ชาย', t1: '0800000001', bd: '1995-02-14', line: 'somchai_ex', src: 'จำนำ ซ่อม', last: '2026-12-01', pts: 120, x: {} };
  const topPv = () => '<h1>สะสม / ใช้แต้ม</h1>' + C.findBox(of('find'), tp().t.face, {}) + C.cardView(SM, tp().t.card) + C.seg('', [['earn', 'สะสมแต้ม'], ['redeem', 'ใช้แต้ม']], 'earn') + C.adm().topView(tp().L, tp().t, tsel(), 'tps');
  const pvL = () => { const L = of('earn'), lb = C.adm().msgOf(tsel(), tp().t).lb; return lb ? L.map(f => f.id === 'amt' ? Object.assign({}, f, { label: lb }) : f) : L; };
  document.addEventListener('input', e => { const k = e.target.dataset && e.target.dataset.k; const S = { tpt: 1, tpr: 1, tpf: 1, tph: 1, tpl: 1, tpp: 1 }; if (!S[k]) return; const T = tp(), was = isCh(), v = e.target.value.trim(), on = e.target.checked ? 1 : 0; if (k === 'tpt') T.t.title = v; if (k === 'tpr') T.t.rule = on; if (k === 'tpf') T.t.face = on; if (k === 'tph') T.t.card.hist = on; if (k === 'tpp') T.t.card.paid = on; if (k === 'tpl') T.t.card.pl = v; T.c = 1; if (was) $('#tpv').innerHTML = topPv(); else { const p = e.target.selectionStart; C.draw(); const n = $('[data-k=' + k + ']'); n.focus(); if (k === 'tpt' || k === 'tpl') n.setSelectionRange(p, p); } });
  function view() {
    const e = E(), k = e.k, L = cur(), R = rows(L), hid = L.filter(f => f.hide), pg = k === 'find' || k === 'earn', title = { mem: 'เพิ่มสมาชิก', redeem: 'ใช้แต้ม', rw: 'เพิ่มของรางวัล' }[k];
    return '<div class="row wrap"><button class="ib" data-a="adm" data-k="menu" aria-label="กลับ">' + ic('back') + '</button><h1 class="ht">ฟอร์มกรอกข้อมูล</h1><div class="f1">' + chips('ffk', NAMES, k) + '</div>' + (isCh() ? '<span class="tag a">ยังไม่ได้บันทึก</span><button class="btn sm" data-a="ffx">ทิ้งที่แก้</button>' : '') + '<button class="btn sm" data-a="ffdef">ใช้ค่าเริ่มต้น</button><button class="btn p sm" data-a="ffsave"' + (isCh() ? '' : ' disabled') + '>บันทึก</button></div>'
      + '<div class="fe"><div class="col">' + (k === 'earn' ? topCard() : '') + '<div class="card col"><div class="row wrap"><h2>' + (k === 'find' ? 'ช่องค้นหา' : 'ช่องในฟอร์ม') + '</h2><span class="mu">ลากหรือกดลูกศรเพื่อเรียง กดชื่อช่องเพื่อแก้</span></div><div id="fl" class="col">' + (R.map((r, n) => '<div class="flr' + (r.length > 1 ? ' m' : '') + '"><span class="mu">บรรทัด ' + (n + 1) + (r.length > 1 ? ' · ' + r.length + ' ช่อง' : '') + '</span>' + r.map((f, j) => line(k, f, L.indexOf(f), r.length > 1, !n && !j)).join('') + '</div>').join('') || '<div class="mu">ฟอร์มนี้ยังไม่มีช่องให้กรอก</div>') + '</div>'
      + (hid.length ? '<div class="mu">ช่องที่ซ่อนไว้</div><div class="chips">' + hid.map(f => '<button class="chip" data-a="ffshow" data-k="' + L.indexOf(f) + '">' + ic('plus', 16) + esc(f.label) + '</button>').join('') + '</div>' : '') + '' + (k === 'find' ? ckb('tpf', 'แสดงปุ่มค้นด้วยใบหน้า', tp().t.face) + '<div class="mu">ช่องเบอร์: ขึ้นต้นด้วย 0 ค้นเบอร์ เลขอื่นค้นวันเกิด<br>ช่องชื่อค้นจากชื่อจริงและชื่อเล่น ช่องนามสกุลค้นเฉพาะนามสกุล</div>' : '<button class="btn s sm" data-a="ffadd">' + ic('plus', 18) + 'เพิ่มช่องกรอก</button>') + '</div>' + (k === 'find' ? cardCard() : '') + '</div>'
      + '<div class="pvw col"><div class="row"><h2>ตัวอย่างบนมือถือ</h2><span class="mu">ลองกดได้ ไม่บันทึก</span></div><div class="phone col">' + (pg ? '<div class="col" id="tpv">' + topPv() + '</div>' + render('earn', SAMPLE.earn, {}, pvL()) : '<h1>' + title + '</h1>' + (render(k, SAMPLE[k], {}, L) || '<div class="mu">ไม่มีช่องให้กรอก</div>')) + '</div></div></div>';
  }
  const swap = (i, d) => { const L = cur(), V = shown(L), j = V.indexOf(L[i]) + d; if (j < 0 || j >= V.length) return; move(i, L.indexOf(V[j])); };
  const move = (i, j) => { const L = cur(); if (i === j) return; const [f] = L.splice(i, 1); L.splice(j, 0, f); mark(); };
  function edit(i) {
    const k = E().k, L = cur(), old = i == null ? null : L[+i], f = copy(old || { id: 'x' + uid(), label: '', ty: 'text', ic: 'edit' }), S = !!old && sys(k, f.id), lk = LOCK[k].includes(f.id), al = k === 'find' || ALW[k].includes(f.id), b = pop(''); let pick = null;
    const rd = () => { const g = q => $('[data-k="' + q + '"]', b); if (!g('label')) return; f.label = g('label').value.trim(); if (g('req')) f.req = g('req').checked ? 1 : 0; if (g('show')) f.hide = g('show').checked ? 0 : 1; if (g('other')) f.other = g('other').checked ? 1 : 0; $$('[data-ov]', b).forEach(x => f.opts[+x.dataset.ov].v = x.value.trim()); };
    const paint = () => {
      const op = /sel|multi/.test(f.ty); if (op && !(f.opts || []).length) f.opts = [{ v: '', ic: '' }]; const pk = v => '<div class="ipk">' + C.icPick(v) + '</div>', ck = (q, t, v) => '<label class="ck"><input type="checkbox" data-k="' + q + '"' + (v ? ' checked' : '') + '>' + t + '</label>';
      b.innerHTML = head(old ? 'แก้ช่องกรอก' : 'เพิ่มช่องกรอก', X) + '<div class="row" style="align-items:flex-end"><button class="ico" data-pi="f" aria-label="เลือกไอคอนของช่อง">' + ic(P[f.ic] ? f.ic : 'form', 24) + '</button><div class="f1">' + fld('ชื่อช่อง', 'label', f.label, { req: 1 }) + '</div></div>' + (pick === 'f' ? pk(f.ic) : '')
        + (S ? '<div class="mu">ช่องหลักของระบบ ชนิด: ' + TY[f.ty] + ' ' + (lk ? '(ซ่อนไม่ได้)' : '(ซ่อนได้ แต่ลบไม่ได้)') + '</div>' : '<div class="mu">ชนิด</div><div class="chips">' + Object.keys(TY).map(t => '<button class="chip' + (t === f.ty ? ' on' : '') + '" aria-pressed="' + (t === f.ty) + '" data-ty="' + t + '">' + TY[t] + '</button>').join('') + '</div>')
        + (op ? '<div class="mu">ตัวเลือก (กดไอคอนเพื่อเปลี่ยน)</div>' + f.opts.map((q, j) => '<div class="row"><button class="ico" data-pi="' + j + '" aria-label="เลือกไอคอนของ ' + esc(q.v) + '">' + (P[q.ic] ? ic(q.ic) : ic('plus', 16)) + '</button><input type="text" data-ov="' + j + '" aria-label="ตัวเลือกที่ ' + (j + 1) + '" value="' + esc(q.v) + '"><button class="ib" data-ou="' + j + '" aria-label="เลื่อนขึ้น"' + (j ? '' : ' disabled') + '>' + ic('up') + '</button><button class="ib" data-od="' + j + '" aria-label="ลบตัวเลือก">' + ic('trash') + '</button></div>' + (pick === String(j) ? pk(q.ic) : '')).join('') + '<button class="btn s sm" id="oadd">' + ic('plus', 18) + 'เพิ่มตัวเลือก</button>' : '')
        + '<div class="cks">' + (al ? '' : ck('req', 'บังคับกรอก', f.req)) + (lk ? '' : ck('show', 'แสดงในฟอร์ม', !f.hide)) + (op ? ck('other', 'พิมพ์เองได้', f.other) : '') + '</div><div class="err" role="alert"></div><div class="' + (old && !S ? 'g3' : 'g12') + '">' + (old && !S ? '<button class="btn r" id="fdel">ลบ</button>' : '') + '<button class="btn" data-a="close">ยกเลิก</button><button class="btn p" id="fok">ตกลง</button></div>';
      const re = fn => () => { rd(); fn(); paint(); };
      $$('[data-pi]', b).forEach(x => x.onclick = re(() => pick = pick === x.dataset.pi ? null : x.dataset.pi)); $$('.ipk [data-ic]', b).forEach(x => x.onclick = re(() => { if (pick === 'f') f.ic = x.dataset.ic; else f.opts[+pick].ic = x.dataset.ic; pick = null; }));
      $$('[data-ty]', b).forEach(x => x.onclick = re(() => { f.ty = x.dataset.ty; pick = null; })); $$('[data-od]', b).forEach(x => x.onclick = re(() => { f.opts.splice(+x.dataset.od, 1); pick = null; })); $$('[data-ou]', b).forEach(x => x.onclick = re(() => { const j = +x.dataset.ou, [q] = f.opts.splice(j, 1); f.opts.splice(j - 1, 0, q); pick = null; }));
      if ($('#oadd', b)) $('#oadd', b).onclick = () => { rd(); f.opts.push({ v: '', ic: '' }); paint(); const q = $$('[data-ov]', b); q[q.length - 1].focus(); };
      if ($('#fdel', b)) $('#fdel', b).onclick = e => { const d = e.target; if (!d.dataset.ok) { d.dataset.ok = 1; d.textContent = 'กดอีกครั้ง'; return; } L.splice(L.indexOf(old), 1); closePop(); mark(); };
      $('#fok', b).onclick = () => {
        rd(); const bad = t => { $('.err', b).textContent = t; }; if (!f.label) return bad('ใส่ชื่อช่องก่อนนะคะ'); if (L.some(x => x !== old && x.label === f.label)) return bad('มีช่องชื่อนี้แล้ว');
        if (/sel|multi/.test(f.ty)) { f.opts = f.opts.filter(q => q.v); if (!f.opts.length) { f.opts = [{ v: '', ic: '' }]; return bad('ใส่ตัวเลือกอย่างน้อย 1 อย่าง'); } if (new Set(f.opts.map(q => q.v)).size < f.opts.length) return bad('มีตัวเลือกชื่อซ้ำกัน'); } else { delete f.opts; delete f.other; }
        ['req', 'hide', 'other'].forEach(q => { if (!f[q]) delete f[q]; }); if (old) L[L.indexOf(old)] = f; else L.push(f); closePop(); mark();
      };
    };
    paint(); if (!old) $('[data-k=label]', b).focus();
  }
  let from = -1, fj = false;
  document.addEventListener('dragstart', e => { const r = e.target.closest && e.target.closest('.fl'); if (r) { fj = r.dataset.j != null; from = +(fj ? r.dataset.j : r.dataset.i); r.classList.add('drag'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', ''); } });
  document.addEventListener('dragover', e => { const r = from >= 0 && e.target.closest('.fl'); if (r && (r.dataset.j != null) === fj) e.preventDefault(); });
  document.addEventListener('drop', e => { const r = from >= 0 && e.target.closest('.fl'); if (r && (r.dataset.j != null) === fj) { e.preventDefault(); const i = from; from = -1; if (fj) tmove(i, +r.dataset.j); else move(i, +r.dataset.i); } });
  document.addEventListener('dragend', () => { from = -1; $$('.drag').forEach(x => x.classList.remove('drag')); });
  const F = i => cur()[+i];
  return {
    fields, shown, rows, render, read, raw, show, txt, sys, view,
    A: {
      ffk: k => { E().k = k; C.draw(); }, ffed: k => edit(k), ffadd: () => edit(null), ffup: k => swap(+k, -1), ffdn: k => swap(+k, 1), ffin: k => { const f = F(k); if (f.inl) { delete f.inl; delete f.fw; } else f.inl = 1; mark(); },
      ffm: k => { const f = F(k); f.fw = Math.max(1, (f.fw || 1) - 1); mark(); }, ffp: k => { const f = F(k); f.fw = Math.min(6, (f.fw || 1) + 1); mark(); }, ffshow: k => { delete F(k).hide; mark(); },
      tped: k => tedit(+k), tpadd: () => tedit(null), tpup: k => tmove(+k, +k - 1), tpdn: k => tmove(+k, +k + 1), tpc: k => { const s = tp().t.card.show, i = s.indexOf(k); if (i < 0) s.push(k); else s.splice(i, 1); tp().c = 1; C.draw(); }, tps: k => { tp().s = k; C.draw(); },
      tpon: k => { const T = tp(), r = T.L[+k]; if (+r.on && T.L.filter(x => +x.on).length < 2) return toast('ต้องแสดงอย่างน้อย 1 งาน'); r.on = +r.on ? 0 : 1; T.r = 1; C.draw(); },
      ffx: () => { const k = E().k; U.fe = null; E().k = k; C.draw(); }, ffdef: () => { const e = E(), b = pop(head('ใช้ค่าเริ่มต้น', X) + '<div>ฟอร์ม' + NAMES.find(n => n[0] === e.k)[1] + 'จะกลับไปเป็นแบบที่มากับแอป ช่องที่เพิ่มเองจะหายไปจากฟอร์ม ข้อมูลที่เคยกรอกยังอยู่ในชีท' + (e.k === 'earn' ? '<br>หัวข้อและข้อความเตือนส่วนบนกลับเป็นค่าเริ่มต้นด้วย แต่รายชื่องานและเกณฑ์ไม่เปลี่ยน' : '') + '</div><div class="g2"><button class="btn" data-a="close">ยกเลิก</button><button class="btn p" id="fdf">ใช้ค่าเริ่มต้น</button></div>'); $('#fdf', b).onclick = () => { e.L[e.k] = DEF[e.k](); const T = tp(), d = C.adm().TOP(); if (e.k === 'earn') { Object.assign(T.t, { title: d.title, rule: d.rule, msg: d.msg }); T.c = 1; } if (e.k === 'find') { Object.assign(T.t, { face: d.face, card: d.card }); T.c = 1; } closePop(); mark(); }; },
      ffsave: async () => { const pin = await C.askPin(); if (!pin) return; const e = E(), fm = Object.assign({}, (C.D().cfg || {}).forms); Object.keys(e.ch).forEach(k => fm[k] = e.L[k]); const k = e.k, T = tp(), c = {}; if (Object.keys(e.ch).length) c.forms = fm; if (T.c) c.earnTop = T.t; if (T.r) { T.L.forEach((r, i) => r.ord = i + 1); C.send('rules', { rules: T.L, pin }, { ram: 1 }); } if (Object.keys(c).length) C.send('cfgSave', { cfg: c, pin }, { ram: 1 }); U.fe = null; E().k = k; toast('บันทึกฟอร์มแล้ว'); C.draw(); }
    }
  };
};
