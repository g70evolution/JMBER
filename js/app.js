(function () {
  const VER = '0.2.8', $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)], ls = localStorage;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = n => Number(n || 0).toLocaleString('en-US'), sg = n => (n > 0 ? '+' : n < 0 ? '−' : '') + num(Math.abs(n)), dig = s => String(s || '').replace(/\D/g, ''), toN = s => +String(s || '').replace(/[^\d.]/g, '') || 0;
  const nz = s => String(s || '').toLowerCase().replace(/[\u0E48-\u0E4C\s-]/g, '');   // ตัดวรรณยุกต์และช่องว่างตอนค้นหา
  const tel = t => t && t.length === 10 ? t.slice(0, 3) + '-' + t.slice(3, 6) + '-' + t.slice(6) : t || '';
  const NONAME = '(ไม่ทราบชื่อ)', nm = m => [m.fn, m.ln].filter(Boolean).join(' ') || m.nn || 'ไม่มีชื่อ', full = m => nm(m) + (m.nn && m.nn !== nm(m) ? ' (' + m.nn + ')' : '');
  const pad = n => String(n).padStart(2, '0'), ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const dmy = s => { const p = String(s || '').slice(0, 10).split('-'); return p.length === 3 ? +p[2] + '/' + +p[1] + '/' + String(+p[0] + 543).slice(-2) : ''; };
  const bdOut = s => { const p = String(s || '').split('-'); return p.length === 3 ? +p[2] + '/' + +p[1] + '/' + (+p[0] + 543) : ''; };
  function bdIn(s, any) {   // วันที่ พ.ศ. (รับ ค.ศ. และปี 2 หลักด้วย) → yyyy-mm-dd · ผิด = null · any = เป็นวันในอนาคตได้
    if (!s.trim()) return '';
    const a = s.trim().split(/[\/\-. ]+/), p = a.map(Number); if (a.length !== 3 || a.includes('') || p.some(isNaN)) return null;
    const now = new Date(); let y = p[2]; if (y < 100) y += any || y <= (now.getFullYear() + 543) % 100 ? 2500 : 2400; if (y > 2400) y -= 543;
    const d = new Date(y, p[1] - 1, p[0]); return d.getMonth() === p[1] - 1 && d.getDate() === p[0] && y > 1900 && (any || d < now) ? ymd(d) : null;
  }
  const P = { star: 'M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.600 19.700l1.100-6.100L3.200 9.400l6.100-.8z', users: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-4 3-7 7-7s7 3 7 7M16 3.500a4 4 0 010 7M18 14.500c2.500 1 4 3.300 4 6.500', list: 'M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2zM9 8h6M9 12h6', gift: 'M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8C9 8 7 7 7 5s3-3 5 3c2-6 5-5 5-3s-2 3-5 3', trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6', face: 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M9 10v.5M15 10v.5M9 15c2 1.500 4 1.500 6 0', back: 'M15 5l-7 7 7 7', edit: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4', plus: 'M12 5v14M5 12h14', check: 'M5 12.500l5 5L20 7', phone: 'M5 3h4l2 5-2.500 2a12 12 0 005.500 5.500L16 13l5 2v4c0 1-1 2-2 2C10 21 3 14 3 5c0-1 1-2 2-2z', x: 'M6 6l12 12M18 6L6 18', tool: 'M14 7a4 4 0 015-4l-2 3 2 2 3-2a4 4 0 01-5 5L8 20a2 2 0 01-3-3z', pawn: 'M3 7h18v12H3zM8 7V4h8v3M3 12h18', cam: 'M3 7h4l2-3h6l2 3h4v13H3zM12 17a4 4 0 100-8 4 4 0 000 8z', undo: 'M8 5L3 10l5 5M3 10h11a6 6 0 010 12h-3',
    gear: 'M12 15.5a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM19 12l2-1.5-2-3.5-2.4 1a7 7 0 00-1.7-1L14.5 4.5h-5L9 7a7 7 0 00-1.7 1L5 7 3 10.5 5 12l-2 1.5L5 17l2.3-1a7 7 0 001.7 1l.5 2.5h5l.5-2.5a7 7 0 001.7-1l2.3 1 2-3.5z', chart: 'M4 20V4M4 20h16M8 16v-4M12 16V7M16 16v-6', form: 'M5 3h14v18H5zM8 8h8M8 12h8M8 16h4', up: 'M6 14l6-6 6 6', down: 'M6 10l6 6 6-6', cake: 'M4 12h16v9H4zM12 12V8M12 5v.5M4 16c2 2 4 2 5.3 0 2 2 4 2 5.4 0 1.5 2 3.5 2 5.3 0', chat: 'M4 5h16v11H10l-4 4v-4H4z', pin2: 'M12 21s7-6.5 7-12a7 7 0 10-14 0c0 5.5 7 12 7 12zM12 11.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5', user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-7 8-7s8 3 8 7', phone2: 'M7 2h10v20H7zM11 18.5h2', heart: 'M12 20C5 15 3 12 3 8.5A4.5 4.5 0 0112 6a4.5 4.5 0 019 2.500C21 12 19 15 12 20z', tag: 'M3 12V4h8l10 10-8 8zM7.5 8v.5', bag: 'M5 8h14l1 13H4zM8.5 8a3.5 3.5 0 017 0', store: 'M3 9l2-5h14l2 5M4 9v11h16V9M3 9h18M9 20v-6h6v6', money: 'M3 6h18v12H3zM12 15a3 3 0 100-6 3 3 0 000 6', warn: 'M12 3l10 18H2zM12 10v5M12 18v.5', cal: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4' };
  const ic = (n, s) => '<svg aria-hidden="true" width="' + (s || 20) + '" height="' + (s || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + P[n] + '"/></svg>';
  let tt; const toast = t => { const o = $('#toast'); o.textContent = t; o.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => o.classList.remove('on'), 3200); };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 9);

  // ================= ข้อมูล: B = ที่ชีทยืนยันแล้ว · Q = รายการรอส่ง · D = B + Q (ที่แสดงบนจอ) =================
  const NS = API.DEMO ? 'jmm.t.' : 'jmm.', rd = (k, d) => { try { return JSON.parse(ls.getItem(NS + k)) || d; } catch (e) { return d; } };
  let B = rd('base', null) || { M: [], rules: [], rewards: [], tx: [], today: { in: 0, out: 0 }, dup: 0 }, Q = rd('q', []), D = null, loaded = !!ls.getItem(NS + 'base'), at0 = 0, stuck = '', busy = false, wait = 2000, tmr = 0;
  const keepB = () => { try { ls.setItem(NS + 'base', JSON.stringify(Object.assign({}, B, { tx: B.tx.slice(0, 50) }))); } catch (e) { ls.removeItem(NS + 'base'); } };
  const keepQ = () => ls.setItem(NS + 'q', JSON.stringify(Q.filter(o => !o.ram)));   // คำสั่งแอดมินมีรหัสอยู่ข้างใน จึงไม่เก็บลงเครื่อง
  const isToday = t => ymd(new Date(t.at)) === ymd(new Date());
  const up = (L, id, x) => { const i = L.findIndex(y => y.id === id); if (i < 0) L.push(Object.assign({ id }, x)); else L[i] = Object.assign({}, L[i], x); };
  function draft(o) {   // ผลของรายการที่ยังไม่ได้ส่ง ลงบนจอทันที
    const d = o.d, m = D.M.find(x => x.id === d.id), t = { id: o.d.rid, at: o.at, mid: d.id, name: m ? nm(m) : '', amt: 0, bill: '', rw: '', qty: 0, by: '', note: d.note || '', ref: '', x: d.x || {}, void: 0, wait: 1 };
    if (o.a === 'memSave') up(D.M, d.m.id || o.tmp, Object.assign(d.m.id ? {} : { pts: 0, face: 0, src: 'หน้าร้าน', since: ymd(new Date(o.at)) }, d.m, { id: d.m.id || o.tmp, last: ymd(new Date(o.at)) }));
    if (o.a === 'earn' && m) { up(D.M, d.id, { pts: m.pts + d.pts, got: m.got == null ? undefined : m.got + d.pts, last: ymd(new Date(o.at)) }); D.today.in += d.pts; D.tx.unshift(Object.assign(t, { k: 'earn', src: d.src, amt: d.amt, pts: d.pts, bill: d.bill })); }
    if (o.a === 'redeem' && m) { const w = D.rewards.find(x => x.id === d.rw) || {}, p = o.cost; up(D.M, d.id, { pts: m.pts - p }); D.today.out += p; if (w.id) up(D.rewards, w.id, { qty: w.qty - d.qty }); D.tx.unshift(Object.assign(t, { k: 'redeem', pts: -p, rw: w.name || 'แบบระบุแต้ม', qty: d.qty || 1 })); }
    if (o.a === 'cancel') { const x = D.tx.find(y => y.id === d.tx), mm = x && D.M.find(y => y.id === x.mid); if (!x) return; up(D.tx, x.id, { void: 1 }); if (mm) up(D.M, mm.id, { pts: mm.pts - x.pts, got: mm.got == null || x.k !== 'earn' ? mm.got : mm.got - x.pts }); if (isToday(x)) D.today[x.pts > 0 ? 'in' : 'out'] -= Math.abs(x.pts); const w = x.k === 'redeem' && D.rewards.find(y => y.name === x.rw); if (w) up(D.rewards, w.id, { qty: w.qty + x.qty }); D.tx.unshift(Object.assign(t, { mid: x.mid, name: x.name, k: 'cancel', pts: -x.pts, rw: x.rw, ref: x.id, note: d.why })); }
    if (o.a === 'rwSave') up(D.rewards, d.r.id || o.tmp, d.r.id ? d.r : Object.assign({}, d.r, { id: o.tmp }));
    if (o.a === 'rules') D.rules = d.rules;
    if (o.a === 'cfgSave') D.cfg = Object.assign({}, D.cfg, d.cfg);
  }
  function done(o, r) {   // ชีทตอบแล้ว ย้ายผลลง B
    const d = o.d;
    if (o.a === 'memSave') { up(B.M, r.id, r); if (o.tmp) swap(o.tmp, r.id); }
    if (r.tx) { if (o.a === 'cancel') { const x = B.tx.find(y => y.id === d.tx); if (x) { up(B.tx, x.id, { void: 1 }); if (isToday(x)) B.today[x.pts > 0 ? 'in' : 'out'] -= Math.abs(x.pts); } } else B.today[r.tx.pts > 0 ? 'in' : 'out'] += Math.abs(r.tx.pts); if (!B.tx.some(y => y.id === r.tx.id)) B.tx.unshift(r.tx); { const b = B.M.find(y => y.id === r.tx.mid) || {}; up(B.M, r.tx.mid, { pts: r.pts, last: ymd(new Date()), got: b.got == null ? undefined : b.got + (o.a === 'earn' || o.a === 'cancel' && r.tx.pts < 0 ? r.tx.pts : 0) }); } }
    if (r.left != null) { const w = o.a === 'redeem' ? B.rewards.find(x => x.id === d.rw) : B.rewards.find(x => x.name === r.tx.rw); if (w) up(B.rewards, w.id, { qty: r.left }); }
    if (o.a === 'rwSave') { U.cost = Object.assign({}, U.cost, { [r.id]: r.cost }); delete r.cost; up(B.rewards, r.id, r); }   // ทุนไม่เก็บลงเครื่อง
    if (o.a === 'rules') B.rules = r;
    if (o.a === 'cfgSave') B.cfg = r;
  }
  function swap(a, b) { Q.forEach(o => { if (o.d.id === a) o.d.id = b; if (o.d.m && o.d.m.id === a) o.d.m.id = b; }); if (U.sel === a) U.sel = b; if (U.prof === a) U.prof = b; if (U.ok && U.ok.id === a) U.ok.id = b; }
  function view() { D = Object.assign({}, B, { M: B.M.slice(), rewards: B.rewards.slice(), tx: B.tx.slice(), today: Object.assign({}, B.today) }); Q.forEach(draft); }
  function send(a, d, x) { const o = Object.assign({ a, d: Object.assign({ rid: uid() }, d), at: new Date().toISOString() }, x); Q.push(o); keepQ(); view(); pump(); return o; }
  async function pump() {
    if (busy || !Q.length || stuck) return bar();
    busy = true; clearTimeout(tmr); bar();
    const o = Q[0]; let ok = true;
    try { const r = await API.call(o.a, o.d); Q.shift(); done(o, r); wait = 2000; }
    catch (e) {
      ok = false;
      if (e.net) { tmr = setTimeout(pump, wait); wait = Math.min(wait * 2, 60000); }
      else if (e.message[0] === '!' || /รหัสไม่ถูกต้อง/.test(e.message)) { Q.shift(); if (/รหัส/.test(e.message)) PIN = ''; if (o.tmp) Q = Q.filter(x => x.d.id !== o.tmp); if (U.ok && U.ok.rid === o.d.rid) U.ok = null; ok = true; pop(head('บันทึกไม่ได้') + '<div>' + esc(e.message.replace(/^!/, '')) + '</div><div class="mu">คืนค่าบนจอให้แล้ว ตรวจแล้วทำรายการใหม่ได้เลย</div><button class="btn p" data-a="close">รับทราบ</button>'); }
      else stuck = e.message;
    }
    busy = false; keepQ(); keepB(); view(); soft(); bar();
    if (ok && Q.length) pump(); else if (ok) refresh(true);
  }
  function bar() { const b = $('#qb'), n = Q.length; b.hidden = !(stuck || (n && wait > 2000)); b.className = stuck ? 'bad' : ''; b.innerHTML = stuck ? 'บันทึกไม่สำเร็จ ' + n + ' รายการ <button class="lnk" data-a="stuck">ดูและแก้</button>' : 'ยังไม่ได้บันทึก ' + n + ' รายการ ระบบจะส่งให้เองเมื่อเน็ตมา'; }
  async function refresh(quiet) {   // ดึงของใหม่เฉพาะตอนไม่มีรายการค้าง ป้องกันนับซ้ำ
    if (busy || Q.length || (quiet && Date.now() - at0 < 60000)) return;
    at0 = Date.now();
    try { const r = await API.call('init', {}); if (busy || Q.length) return; B = r; B.tx.sort((a, b) => a.at < b.at ? 1 : -1); loaded = true; keepB(); view(); soft(); stats(!quiet); }
    catch (e) { at0 = 0; if (!loaded) { U.err = e.message; draw(); } else if (!quiet) toast('ยังดึงข้อมูลใหม่ไม่ได้ ใช้ข้อมูลล่าสุดในเครื่องก่อน'); }
  }

  // ================= สถานะหน้าจอ =================
  const U = { v: 'use', q: { t: '', n: '' }, sel: '', tab: 'earn', e: null, rw: '', ok: null, prof: '', ptab: 'info', pf: 'all', h: {}, mq: ['', '', '', ''], ms: ['last', -1], mn: 60, lq: ['', '', ''], ls: ['at', -1], lf: 'all', ln: 60, rq: ['', ''], rs: ['pts', 1], err: '' };
  const M = id => D.M.find(m => m.id === id), wide = () => innerWidth >= 900;
  const rules = () => D.rules.filter(r => +r.on).sort((a, b) => a.ord - b.ord), ruleOf = s => D.rules.find(x => x.src === s), calc = (s, a) => ADM.rule.calc(ruleOf(s), a);
  const chips = (a, L, on) => '<div class="chips">' + L.map(x => '<button class="chip' + (x[0] === on ? ' on' : '') + '" aria-pressed="' + (x[0] === on) + '" data-a="' + a + '" data-k="' + esc(x[0]) + '">' + esc(x[1]) + '</button>').join('') + '</div>';
  const sortChips = (a, L, s) => chips(a, L.map(x => [x[0], x[1] + (x[0] === s[0] ? (s[1] > 0 ? ' ↑' : ' ↓') : '')]), s[0]);
  const seg = (a, L, on) => '<div class="seg">' + L.map(x => '<button class="' + (x[0] === on ? 'on' : '') + '" aria-pressed="' + (x[0] === on) + '" data-a="' + a + '" data-k="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>';
  const head = (t, r) => '<div class="row"><h1>' + t + '</h1>' + (r || '') + '</div>', X = '<button class="ib" data-a="close" aria-label="ปิด">' + ic('x') + '</button>';
  const got = m => m.got == null ? '' : '<i class="got">/' + num(m.got) + '</i>';   // แต้มที่เคยได้ทั้งหมด
  const memRow = (m, a, on, ex) => '<button class="li' + (on ? ' on' : '') + '" data-a="' + a + '" data-id="' + m.id + '">' + '<span class="f1"><span class="b el" style="display:block">' + esc(full(m)) + (a === 'prof' && old1(m) ? ' <span class="tag r" title="มาล่าสุด ' + dmy(lastOf(m)) + '">&gt;1ปี</span>' : '') + '</span><span class="mu">' + esc([ex, tel(m.t1) || 'ไม่มีเบอร์', m.src].filter(Boolean).join(' · ')) + '</span></span><span class="pt m">' + num(m.pts) + (a === 'prof' ? got(m) : '') + '<small>แต้ม</small></span></button>';
  // S = วันใช้บริการล่าสุดและยอดที่เคยจ่ายของแต่ละคน (คำสั่ง stats) จำไว้ในเครื่อง ดึงใหม่เบื้องหลัง
  let S = rd('st', { at: 0, v: {} }), stB = false; const DUPSRC = ['ซ่อม', 'ไถ่', 'ต่อดอก'];
  const lastOf = m => { const a = (S.v[m.id] || [''])[0], b = m.last || ''; return a > b ? a : b; }, old1 = m => { const d = new Date(), l = lastOf(m); d.setFullYear(d.getFullYear() - 1); return !!l && l < ymd(d); };
  const paidOf = m => { if (!S.at) return null; const t0 = new Date(S.at).toISOString(); return ((S.v[m.id] || ['', 0])[1] || 0) + D.tx.reduce((s, t) => s + (t.mid === m.id && t.k === 'earn' && !t.void && !DUPSRC.includes(t.src) && new Date(t.at).toISOString() > t0 ? +t.amt || 0 : 0), 0); };
  async function stats(now) { if (stB || (!now && Date.now() - S.at < 1800000)) return; stB = true; try { const at = Date.now(), v = await API.call('stats', {}); S = { at, v }; try { ls.setItem(NS + 'st', JSON.stringify(S)); } catch (e) { } soft(); } catch (e) { } stB = false; }   // Code.gs รุ่นเก่ายังไม่มีคำสั่งนี้ = ไม่แสดงแท็กและยอดรวม
  const fld = (l, k, v, o) => { o = o || {}; return '<label class="fld ' + (o.c || '') + '"><span>' + l + (o.req ? ' <em>*</em>' : '') + '</span><input type="' + (o.t || 'text') + '" data-k="' + k + '" value="' + esc(v) + '" placeholder="' + esc(o.ph || '') + '"' + (o.im ? ' inputmode="' + o.im + '"' : '') + ' autocomplete="off"></label>'; };
  // ฟอร์มสมาชิก: ช่องตามที่แอดมินตั้ง (js/form.js) · ask = เน้นช่องที่ยังว่างให้ถามลูกค้า
  const memForm = m => '<div class="col">' + FORM.render('mem', Object.assign({}, m, { fn: m.fn === NONAME ? '' : m.fn })) + '</div><div class="err" role="alert"></div>';
  function readForm(box, old, quiet) {   // คืนข้อมูลที่กรอก หรือ null ถ้ายังไม่ถูก
    const r = FORM.read('mem', box, old, { quiet, skip: (f, v) => !!old.id && (f.id === 't1' || f.id === 't2') && dig(v) === (old[f.id] || '') });
    if (!r) return null; if (!r.fn && !r.nn && old.fn === NONAME) r.fn = NONAME;
    if (!r.fn && !(r.nn === undefined ? old.nn : r.nn)) { if (!quiet) { $('.err', box).textContent = 'ใส่ชื่อเล่นหรือชื่อจริงก่อนนะคะ'; ($('input[data-k=nn]', box) || $('input[data-k=fn]', box)).focus(); } return null; } if ('cons' in r) r.cons = r.cons ? old.cons || ymd(new Date()) : ''; return r;
  }
  const flat = x => JSON.stringify(Object.keys(x || {}).sort().map(k => [k, x[k]]));
  function diff(r, m) {   // ส่งเฉพาะช่องที่แก้ ไม่ทับค่าที่ชีทเพิ่งได้มาจากทางอื่น เช่น ใบยินยอมจากแอปออกบิล
    const o = {}; Object.keys(r).forEach(k => { if (k !== 'x' && k !== 'xt' && (r[k] || '') !== (m[k] || '')) o[k] = r[k]; }); if (flat(r.x) !== flat(m.x)) { o.x = r.x; o.xt = r.xt; } return Object.keys(o).length ? o : null;
  }
  const byTel = t => t ? D.M.filter(m => (m.t1 || '').includes(t) || (m.t2 || '').includes(t)) : [];

  // ================= หน้า สะสม/ใช้แต้ม =================
  // ช่องเบอร์: เลขแรกเป็น 0 = เบอร์ · ไม่ใช่ 0 (หรือมี /) = วันเกิด วัน เดือน ปี พ.ศ. หรือ ค.ศ. พิมพ์ติดกันได้ เช่น 53, 5/3, 1402, 14022538
  const isBd = v => { v = String(v || '').trim(); return /^[1-9]/.test(v) || /^\d+\//.test(v); };
  function bdHit(bd, v) {
    if (!/^\d{4}-\d\d-\d\d$/.test(bd || '')) return false; const [y, m, d] = bd.split('-').map(Number), be = y + 543, Y = [be, be % 100, y].map(x => pad(x)), p = String(v).trim().split(/[^\d]+/).filter(Boolean);
    if (p.length > 1) return +p[0] === d && (p.length > 2 || /[^\d]$/.test(String(v).trim()) ? +p[1] === m : String(m).startsWith(String(+p[1]))) && (p.length < 3 || Y.some(x => x.startsWith(p[2])));
    return [d, pad(d)].some(a => [m, pad(m)].some(b => Y.some(c => ('' + a + b + c).startsWith(p[0]))));
  }
  function hits() {
    const B = isBd(U.q.t), t = B ? '' : dig(U.q.t), n = nz(U.q.n), l = nz(U.q.l), bt = B && dig(U.q.t).length > 1; if (t.length < 3 && !bt && !n && !l) return null;   // ชื่อ = ชื่อจริงหรือชื่อเล่น · นามสกุล = นามสกุลเท่านั้น
    return D.M.filter(m => (!bt || bdHit(m.bd, U.q.t)) && (!(t.length >= 3) || (m.t1 || '').includes(t) || (m.t2 || '').includes(t)) && (!n || (m.fn !== NONAME && nz(m.fn).includes(n)) || nz(m.nn).includes(n)) && (!l || nz(m.ln).includes(l))).sort((a, b) => (b.last || '') > (a.last || '') ? 1 : -1);
  }
  function useHits() {
    if (U.sel && !wide()) return ''; const h = hits(), B = isBd(U.q.t), t = B ? '' : dig(U.q.t); if (!h) return U.sel ? '' : '<div class="empty">ถามเบอร์ลูกค้า แล้วพิมพ์ในช่องด้านบน<br>ค้นด้วยวันเกิดได้ เช่น 14/2 หรือ 1402 (ไม่ต้องใส่ 0 นำหน้า)</div>';
    if (h.length) return (B ? '<div class="mu">ค้นด้วยวันเกิด พบ ' + num(h.length) + ' คน' + (h.length > 30 ? ' แสดง 30 คนแรก พิมพ์ปีเกิดเพิ่มได้' : '') + '</div>' : t.length >= 9 && h.length > 1 ? '<div class="mu">เบอร์นี้มี ' + h.length + ' คน เลือกคนที่มาวันนี้</div>' : '') + '<div class="list">' + h.slice(0, 30).map(m => memRow(m, 'pick', m.id === U.sel, B ? 'เกิด ' + bdOut(m.bd) : '')).join('') + '</div>';
    if (B) return '<div class="card empty">ไม่พบลูกค้าที่เกิดวันนี้<br>ลูกค้าเก่าบางคนอาจยังไม่ได้ใส่วันเกิด ลองค้นด้วยเบอร์หรือชื่อ</div>';
    const k = U.lk && U.lk.t === t ? U.lk.L : [];
    return '<div class="card col"><div><b>ยังไม่มีลูกค้านี้</b><div class="mu">' + (k.length ? 'พบเบอร์นี้ในงานจำนำหรือซ่อม กดชื่อเพื่อดึงข้อมูลมาใส่ให้' : 'เพิ่มเป็นสมาชิกใหม่ได้เลย') + '</div></div>' + k.map((x, i) => '<button class="btn s" data-a="uselk" data-k="' + i + '">' + esc(nm(x)) + ' <span class="tag">' + esc(x.src || '') + '</span></button>').join('') + '<button class="btn p" data-a="new">' + ic('plus') + 'เพิ่มสมาชิกใหม่</button></div>';
  }
  function usePanel() {
    const m = M(U.sel); if (!m) return wide() ? '<div class="card empty">ข้อมูลลูกค้าและแต้มจะแสดงตรงนี้</div>' : '';
    if (U.ok) return '<div class="card col" style="text-align:center;align-items:center;padding:24px 14px"><span class="av" style="width:60px;height:60px">' + ic('check', 32) + '</span><h1>' + esc(U.ok.t) + '</h1><div>' + esc(full(m)) + ' มี <b>' + num(m.pts) + '</b> แต้ม</div></div><button class="btn p xl" data-a="next">ลูกค้าคนต่อไป</button><button class="btn" data-a="again">ทำรายการกับคนนี้ต่อ</button>';
    const card = cardView(m, ADM.top().card, true);
    let h = card + seg('tab', [['earn', 'สะสมแต้ม'], ['redeem', 'ใช้แต้ม']], U.tab);
    if (U.tab === 'earn') {
      const r0 = (rules()[0] || {}).src || '', e = U.e = U.e || { src: r0, amt: '', pts: calc(r0, 0) || '', man: false, bill: '', note: '', x: {} }, tp = ADM.top(), lb = ADM.msgOf(e.src, tp).lb;
      h += '<div class="ctn" id="ef"><div class="card col">' + ADM.topView(rules(), tp, e.src, 'src') + FORM.render('earn', e, { cls: { amt: 'big', pts: 'big gr' } }, FORM.fields('earn').map(f => lb && f.id === 'amt' ? Object.assign(f, { label: lb }) : f)) + '</div><div class="sum col"><div class="err" role="alert"></div><button class="btn p xl" data-a="earn">' + earnT(m) + '</button></div></div>';
    } else {
      h += seg('rmode', [['rw', 'เลือกของรางวัล'], ['own', 'ระบุจำนวนแต้ม']], U.rm || 'rw'); if (U.rm === 'own') return h + ownView(m);
      const L = D.rewards.filter(w => +w.on).sort((a, b) => a.pts - b.pts), w = L.find(x => x.id === U.rw);
      h += L.length ? '<div class="g2 rws">' + L.map(x => { const no = x.pts > m.pts || x.qty < 1; return '<button class="rw' + (x.id === U.rw ? ' on' : '') + '" data-a="rwpick" data-id="' + x.id + '" aria-pressed="' + (x.id === U.rw) + '"' + (no ? ' disabled' : '') + '><span class="ico">' + (x.img ? '<img src="' + esc(x.img) + '" alt="">' : ic(P[x.ic] ? x.ic : 'gift', 26)) + '</span><b>' + esc(x.name) + '</b><span class="c">' + num(x.pts) + ' แต้ม</span><span class="mu">' + (x.qty < 1 ? 'ของหมด' : x.pts > m.pts ? 'ขาดอีก ' + num(x.pts - m.pts) + ' แต้ม' : 'เหลือ ' + num(x.qty) + ' ชิ้น') + '</span></button>'; }).join('') + '</div>' : '<div class="card empty">ยังไม่มีของรางวัล ให้แอดมินเพิ่มที่หน้า แอดมิน</div>';
      if (w && w.pts <= m.pts && w.qty > 0) h += '<div class="sum col"><div class="row"><b class="f1">' + esc(w.name) + ' 1 ชิ้น</b><span>' + num(m.pts) + ' − ' + num(w.pts) + ' = เหลือ <b>' + num(m.pts - w.pts) + '</b> แต้ม</span></div><div id="rf" class="col">' + (FORM.shown(FORM.fields('redeem')).length ? FORM.render('redeem', { note: U.rn, x: U.rx }) + '<div class="err" role="alert"></div>' : '') + '</div><button class="btn p xl" data-a="redeem">ยืนยันใช้ ' + num(w.pts) + ' แต้ม</button></div>';
    }
    return h;
  }
  // ใช้แต้มแบบระบุจำนวน (ไม่เลือกของรางวัล) ต้องใช้ Code.gs v0.4.2 ขึ้นไป
  const ownOk = () => { const v = /^v(\d+)\.(\d+)\.(\d+)/.exec(B.sv || ''); return !v || v[1] * 1e6 + v[2] * 1e3 + +v[3] >= 4002; };
  const ownBar = m => { const p = Math.floor(toN(U.rp)), bad = p > m.pts; return '<div class="row"><span class="f1">' + (p > 0 ? 'คิดเป็น <b>' + num(p / ADM.PTB) + '</b> บาท' : num(ADM.PTB) + ' แต้ม = 1 บาท') + '</span><span>' + (bad ? '<b style="color:var(--r)">แต้มไม่พอ ขาด ' + num(p - m.pts) + '</b>' : p > 0 ? num(m.pts) + ' − ' + num(p) + ' = เหลือ <b>' + num(m.pts - p) + '</b> แต้ม' : '') + '</span></div><button class="btn p xl" data-a="redeemOwn"' + (p > 0 && !bad ? '' : ' disabled') + '>' + (p > 0 && !bad ? 'ยืนยันใช้ ' + num(p) + ' แต้ม' : 'ใส่จำนวนแต้มก่อน') + '</button>'; };
  function ownView(m) {
    if (!ownOk()) return '<div class="card empty">ต้องอัปเดต Code.gs ของแอปสมาชิกเป็น v0.4.2 ก่อน จึงจะใช้ส่วนนี้ได้</div>';
    return '<div class="card col" id="of">' + fld('ใช้กี่แต้ม', 'op', U.rp || '', { im: 'numeric', c: 'big' }) + '<div class="chips">' + [100, 500, 1000].filter(x => x < m.pts).map(x => '<button class="chip" data-a="ownp" data-k="' + x + '">' + num(x) + '</button>').join('') + (m.pts > 0 ? '<button class="chip" data-a="ownp" data-k="' + m.pts + '">ทั้งหมด ' + num(m.pts) + '</button>' : '') + '</div>' + fld('ใช้แลกอะไร', 'ow', U.rwh || '', { ph: 'เช่น ส่วนลดค่าซ่อม (ไม่ใส่ก็ได้)' })
      + '</div><div class="card col" id="rf"' + (FORM.shown(FORM.fields('redeem')).length ? '' : ' hidden') + '>' + FORM.render('redeem', { note: U.rn, x: U.rx }) + '<div class="err" role="alert"></div></div><div class="sum col" id="ob">' + ownBar(m) + '</div>';
  }
  const earnT = m => { const p = toN(U.e && U.e.pts); return p > 0 ? 'เพิ่ม ' + num(p) + ' แต้ม รวมเป็น ' + num(m.pts + p) : 'ใส่ยอดเงินหรือแต้มก่อน'; };
  const faceBtn = m => m.face ? '<div class="row"><span class="tag g f1" style="padding:6px 12px">มีข้อมูลใบหน้าแล้ว</span><button class="btn sm" data-a="faceSave" data-id="' + m.id + '">ถ่ายใหม่</button><button class="btn sm r" data-a="faceDel" data-id="' + m.id + '">ลบใบหน้า</button></div>' : '<button class="btn" style="font-size:14px" data-a="faceSave" data-id="' + m.id + '">' + ic('face') + 'ถ่ายใบหน้าไว้ค้นหา (ไม่บังคับ)</button>';
  // ช่องค้นหา + การ์ดลูกค้า ตั้งได้ในหน้าแอดมิน · live = หน้าจริง (ไม่ใช่ตัวอย่างในหน้าตั้งค่า)
  const QID = { t: 'qt', n: 'qn', l: 'ql' };
  const findBox = (L, face, q, live) => { const R = FORM.rows(L); return '<div class="col">' + R.map((r, i) => { const last = i === R.length - 1, b = (a, l, g) => '<button class="ib"' + (live ? ' data-a="' + a + '"' : '') + ' aria-label="' + l + '">' + ic(g) + '</button>'; return '<div class="fr" style="align-items:center;gap:8px;grid-template-columns:' + r.map(f => 'minmax(0,' + (r.length > 1 ? f.fw || 1 : 1) + 'fr)').join(' ') + (last ? ' auto' + (+face ? ' auto' : '') : '') + '">' + r.map(f => '<input type="' + (f.id === 't' ? 'tel" class="tel' : 'text') + '"' + (live ? ' id="' + QID[f.id] + '"' : '') + ' aria-label="' + esc(f.label) + '" placeholder="' + esc(f.label) + '" value="' + esc(q[f.id] || '') + '" autocomplete="off">').join('') + (last ? (+face ? b('faceFind', 'ค้นด้วยใบหน้า', 'face') : '') + b('next', 'ล้างค้นหา', 'trash') : '') + '</div>'; }).join('') + '</div>'; };
  const CARDX = () => FORM.fields('mem').filter(f => !['fn', 'ln', 'nn', 'cons'].includes(f.id)).map(f => [f.id, f.label.replace(/ ?\(.*\)/, ''), m => FORM.txt(f, FORM.sys('mem', f.id) ? m[f.id] : (m.x || {})[f.id])]).concat([['id', 'รหัสสมาชิก', m => /^M/.test(m.id) ? m.id : ''], ['src', 'ที่มา', m => m.src], ['last', 'มาล่าสุด', m => lastOf(m) ? 'มาล่าสุด ' + dmy(lastOf(m)) : '']]);
  const cardView = (m, c, live) => { const paid = live ? paidOf(m) : 12500, t = CARDX().filter(x => (c.show || []).includes(x[0])).map(x => x[2](m)).filter(Boolean).join(' · '); return '<div class="card row" style="gap:12px">' + '<div class="f1"><div class="b el">' + esc(full(m)) + '</div>' + (t ? '<div class="mu">' + esc(t) + '</div>' : '') + '<div class="row clk">' + (+c.hist ? '<button class="lnk"' + (live ? ' data-a="prof" data-id="' + m.id + '"' : '') + '>ดูประวัติลูกค้า</button>' : '') + '<button class="lnk"' + (live ? ' data-a="edit" data-id="' + m.id + '"' : '') + '>แก้ไขข้อมูล</button></div></div><div class="nums">' + (c.paid === 0 || paid === null ? '' : '<div class="pt pdt"><span>฿' + num(paid) + '</span><small>จ่ายรวม</small></div>') + '<div class="pt">' + num(m.pts) + '<small>' + esc(c.pl || 'แต้ม') + '</small></div></div></div>'; };
  const vUse = () => '<div class="lcol">' + head('สะสม / ใช้แต้ม') + findBox(FORM.fields('find'), ADM.top().face, U.q, true) + '<div id="hits" class="col">' + useHits() + '</div></div><div class="rcol" id="panel">' + usePanel() + '</div>';

  // ================= หน้า สมาชิก + ประวัติลูกค้า =================
  const qf = (a, L, V) => '<div class="row' + (L.length > 3 ? ' qn4' : '') + '" style="gap:6px">' + L.map((l, i) => '<input type="text" data-q="' + a + '" data-i="' + i + '" aria-label="' + l + '" placeholder="' + l + '" value="' + esc(V[i]) + '" autocomplete="off">').join('') + '<button class="ib" data-a="clr" data-k="' + a + '" aria-label="ล้างค้นหา">' + ic('trash') + '</button></div>';
  const srt = (L, s, f) => L.sort((a, b) => { const x = f(a), y = f(b); return (typeof x === 'string' ? x.localeCompare(y, 'th') : x - y) * s[1]; });
  function memList() {
    const [k, n, l, t] = U.mq, K = nz(k), N = nz(n), T = dig(t), Ln = nz(l), today = ymd(new Date()).slice(5);
    let L = D.M.filter(m => (!N || nz(m.fn + ' ' + m.id).includes(N)) && (!K || nz(m.nn).includes(K)) && (!T || (m.t1 || '').includes(T) || (m.t2 || '').includes(T)) && (!Ln || nz(m.ln).includes(Ln)));
    if (U.ms[0] === 'bd') L = L.filter(m => m.bd);
    srt(L, U.ms, { pts: m => m.pts, name: nm, last: lastOf, bd: m => { const d = m.bd.slice(5); return (d < today ? '2' : '1') + d; } }[U.ms[0]]);   // วันเกิด: ใกล้ถึงก่อน
    return '<div class="mu">' + num(L.length) + ' คน' + (U.ms[0] === 'bd' ? ' ที่มีวันเกิด เรียงจากใกล้ถึงที่สุด' : '') + '</div>' + (L.length ? '<div class="list">' + L.slice(0, U.mn).map(m => memRow(m, 'prof', m.id === U.prof)).join('') + '</div>' + (L.length > U.mn ? '<button class="btn" data-a="more" data-k="mn">แสดงเพิ่ม</button>' : '') : '<div class="card empty">' + (D.M.length ? 'ไม่พบสมาชิกที่ค้นหา' : 'ยังไม่มีสมาชิก ให้แอดมินกดดึงลูกค้าเก่าที่ปุ่ม ตั้งค่า ด้านบน') + '</div>');
  }
  const inf = (l, v, t) => '<div class="inf"><span class="mu">' + l + '</span><span class="f1">' + (esc(v) || '-') + '</span>' + (t ? '<a class="ib t" href="tel:' + esc(t) + '" aria-label="โทร ' + l + '" style="color:var(--g)">' + ic('phone') + '</a>' : '') + '</div>';
  function vProf(m) {
    const h = U.h[m.id], n = (h && h.n) || {}, c = (v, l) => '<div><b>' + (h ? num(v) : '…') + '</b><span class="mu">' + l + '</span></div>', age = m.bd ? Math.floor((Date.now() - new Date(m.bd)) / 31557600000) : 0;
    let s = '<div class="row">' + (wide() ? '' : '<button class="ib" data-a="back" aria-label="กลับ">' + ic('back') + '</button>') + '<h1>ประวัติลูกค้า</h1><button class="btn sm" data-a="edit" data-id="' + m.id + '">' + ic('edit', 18) + 'แก้ไข</button></div>'
      + '<div class="card"><div class="row" style="gap:12px">' + '<div class="f1"><div class="b" style="font-size:18px">' + esc(full(m)) + '</div><span class="mu">' + (/^M/.test(m.id) ? esc(m.id) : 'กำลังออกรหัส') + (m.since ? ' · ตั้งแต่ ' + dmy(m.since) : '') + '</span></div><div class="pt" style="font-size:32px">' + num(m.pts) + got(m) + '<small>' + (m.got == null ? 'แต้ม' : 'ปัจจุบัน/สะสมรวม') + '</small></div></div><div class="g2" style="margin-top:12px"><button class="btn p" data-a="go" data-k="earn" data-id="' + m.id + '">' + ic('plus', 18) + 'สะสมแต้ม</button><button class="btn s" data-a="go" data-k="redeem" data-id="' + m.id + '">' + ic('gift', 18) + 'ใช้แต้ม</button></div><div class="st">' + c(n.pawn, 'จำนำ (สัญญา)') + c(n.repair, 'ซ่อม (ครั้ง)') + c(n.redeem, 'แลกของ (ครั้ง)') + '</div></div>' + seg('ptab', [['info', 'ข้อมูล'], ['hist', 'ประวัติทั้งหมด']], U.ptab);
    if (U.ptab === 'info') return s + '<div class="list">' + FORM.shown(FORM.fields('mem')).filter(f => f.id !== 'cons').map(f => { const v = FORM.sys('mem', f.id) ? m[f.id] : (m.x || {})[f.id], t = f.ty === 'tel' && v; return inf(f.label.replace(/ ?\(.*\)/, ''), f.id === 'bd' && v ? bdOut(v) + ' (' + age + ' ปี)' : f.id === 'fn' && v === NONAME ? '' : FORM.txt(f, v), t); }).join('') + inf('ที่มา', m.src) + inf('ยินยอมข้อมูล', m.cons ? 'ยินยอม ' + dmy(m.cons) + (m.cbill ? ' ใบ ' + m.cbill : '') : 'ยังไม่ได้ถาม') + (m.news ? inf('รับข่าวสาร', 'ยินยอม ' + dmy(m.news)) : '') + '</div>' + faceBtn(m) + '<button class="lnk" style="color:var(--r);align-self:center" data-a="memDel" data-id="' + m.id + '">ลูกค้าขอลบข้อมูล (แอดมิน)</button>';
    s += chips('pf', [['all', 'ทั้งหมด'], ['point', 'แต้ม'], ['pawn', 'จำนำ'], ['repair', 'ซ่อม']], U.pf);
    if (!h) return s + '<div class="card empty">กำลังดึงประวัติ…</div>'; if (h.err) return s + '<div class="card empty">' + esc(h.err) + '<br><button class="lnk" data-a="rehist" data-id="' + m.id + '">ลองใหม่</button></div>';
    const L = h.L.filter(x => U.pf === 'all' || x.k === U.pf), I = { point: x => x.pts < 0 ? ['gift', 'r'] : ['star', ''], pawn: () => ['pawn', 'a'], repair: () => ['tool', 'b'] };
    return s + (L.length ? '<div class="list">' + L.map(x => { const i = I[x.k](x); return '<div class="li"><span class="ico ' + i[1] + '">' + ic(i[0]) + '</span><span class="f1"><b>' + esc((x.k === 'pawn' && !/^จำนำ/.test(x.t) ? 'จำนำ ' : x.k === 'repair' && !/^ซ่อม/.test(x.t) ? 'ซ่อม ' : '') + x.t) + '</b><br><span class="mu">' + esc([dmy(x.d), x.s, x.k === 'point' && x.amt ? num(x.amt) + ' บาท' : ''].filter(Boolean).join(' · ')) + '</span></span>' + (x.k === 'point' ? '<span class="pt m' + (x.pts < 0 ? ' neg' : '') + '">' + sg(x.pts) + '</span>' : x.amt ? '<b>' + num(x.amt) + ' บาท</b>' : '') + '</div>'; }).join('') + '</div>' : '<div class="card empty">ยังไม่มีประวัติ</div>');
  }
  async function hist(id) { if (!/^M/.test(id)) { U.h[id] = { n: {}, L: [] }; return; } try { U.h[id] = await API.call('hist', { id }); } catch (e) { U.h[id] = { n: {}, L: [], err: 'ดึงประวัติไม่ได้ ' + e.message.replace(/^!/, '') }; } if (U.prof === id && U.v === 'mem') soft(); }
  function vMem() {
    const m = M(U.prof), L = '<div class="lcol">' + head('สมาชิก', '<button class="btn p sm" data-a="new">' + ic('plus', 18) + 'เพิ่มสมาชิก</button>') + '<div class="col">' + qf('mq', ['ชื่อเล่น', 'ชื่อ', 'นามสกุล', 'เบอร์'], U.mq) + '<div id="msc">' + sortChips('ms', [['last', 'มาล่าสุด'], ['pts', 'แต้ม'], ['name', 'ชื่อ'], ['bd', 'วันเกิด']], U.ms) + '</div></div><div id="ml" class="col">' + memList() + '</div></div>';
    return wide() ? L + '<div class="rcol">' + (m ? vProf(m) : '<div class="card empty">เลือกสมาชิกเพื่อดูประวัติ</div>') + '</div>' : m ? vProf(m) : L;
  }

  // ================= หน้า ประวัติแต้ม =================
  const KT = { earn: ['สะสม', 'g'], redeem: ['ใช้แต้ม', 'r'], cancel: ['ยกเลิก', ''], adjust: ['ปรับยอด', 'a'] }, tm = s => { const d = new Date(s); return dmy(ymd(d)) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  const what = t => t.k === 'earn' ? (t.src || '') + (t.amt ? ' ' + num(t.amt) + ' บาท' : '') : t.k === 'redeem' ? 'แลก' + t.rw + (t.rw === 'แบบระบุแต้ม' && t.note ? ' (' + t.note + ')' : '') : t.k === 'cancel' ? 'คืนรายการเดิม' : t.note;
  function logList() {
    const [d, n, b] = U.lq, N = nz(n), T = dig(n);
    const L = srt(D.tx.filter(t => { const m = N && M(t.mid); return (U.lf === 'all' || t.k === U.lf) && (!d.trim() || tm(t.at).includes(d.trim())) && (!N || nz(t.name).includes(N) || (T.length > 2 && m && ((m.t1 || '').includes(T) || (m.t2 || '').includes(T)))) && (!b.trim() || nz(t.bill).includes(nz(b))); }), U.ls, { at: t => new Date(t.at).getTime(), name: t => t.name, pts: t => t.pts }[U.ls[0]]);
    return (L.length ? '<div class="list">' + L.slice(0, U.ln).map(t => '<button class="li' + (t.void ? ' void' : '') + '" data-a="tx" data-id="' + esc(t.id) + '"><span class="f1"><span class="row"><b class="el">' + esc(t.name) + '</b><span class="tag ' + KT[t.k][1] + '">' + (t.void ? 'ยกเลิกแล้ว' : KT[t.k][0]) + '</span></span><span class="mu">' + esc([tm(t.at), what(t), t.bill].filter(Boolean).join(' · ')) + '</span></span><span class="pt m' + (t.pts < 0 ? ' neg' : '') + '">' + sg(t.pts) + '</span></button>').join('') + '</div>' : '<div class="card empty">ไม่พบรายการ</div>') + (U.lend ? '' : '<button class="btn" data-a="older">ดูรายการเก่ากว่านี้</button>');
  }
  const vLog = () => head('ประวัติแต้ม') + '<div class="col">' + qf('lq', ['วันที่', 'ชื่อ/เบอร์', 'เลขบิล'], U.lq) + sortChips('ls', [['at', 'วันที่'], ['name', 'ชื่อ'], ['pts', 'แต้ม']], U.ls) + chips('lf', [['all', 'ทั้งหมด'], ['earn', 'สะสม'], ['redeem', 'ใช้แต้ม'], ['cancel', 'ยกเลิก']], U.lf) + '</div><div class="g2"><div class="card"><span class="mu">สะสมวันนี้</span><div class="pt m" style="text-align:left">' + sg(D.today.in) + '</div></div><div class="card"><span class="mu">ใช้วันนี้</span><div class="pt m neg" style="text-align:left">' + sg(-D.today.out) + '</div></div></div><div id="ll" class="col">' + logList() + '</div>';

  // ================= หน้า ของรางวัล (แอดมิน) =================
  const costOf = w => w.cost != null ? w.cost : U.cost && U.cost[w.id];
  function rwList() {
    const N = nz(U.rq[0]), T = dig(U.rq[1]), L = srt(D.rewards.filter(w => (!N || nz(w.name).includes(N)) && (!T || String(w.pts).includes(T))), U.rs, { pts: w => +w.pts, name: w => w.name, qty: w => +w.qty }[U.rs[0]]);
    return L.length ? '<div class="list">' + L.map(w => '<button class="li" data-a="rwedit" data-id="' + esc(w.id) + '"><span class="ico">' + (w.img ? '<img src="' + esc(w.img) + '" alt="">' : ic(P[w.ic] ? w.ic : 'gift', 24)) + '</span><span class="f1"><b>' + esc(w.name) + '</b><br><span class="mu">' + num(w.pts) + ' แต้ม · เหลือ ' + num(w.qty) + ' ชิ้น' + (costOf(w) == null ? '' : costOf(w) > 0 ? ' · ทุน ' + num(costOf(w)) + ' บาท' : ' · <b style="color:var(--a)">ยังไม่ใส่ทุน</b>') + '</span></span><span class="tag ' + (+w.on ? 'g' : '') + '">' + (+w.on ? 'เปิดแลก' : 'ปิดไว้') + '</span>' + ic('edit') + '</button>').join('') + '</div>' : '<div class="card empty">' + (D.rewards.length ? 'ไม่พบของที่ค้นหา' : 'ยังไม่มีของรางวัล กด เพิ่มของ ได้เลย') + '</div>';
  }
  const vRew = () => ADM.back('ของรางวัล', '<button class="btn p sm" data-a="rwedit">' + ic('plus', 18) + 'เพิ่มของ</button>') + '<div class="col">' + qf('rq', ['ชื่อของ', 'แต้ม'], U.rq) + sortChips('rs', [['pts', 'แต้ม'], ['name', 'ชื่อ'], ['qty', 'คงเหลือ']], U.rs) + '</div><div id="rl">' + rwList() + '</div>';
  const verLine = () => '<button class="ver" data-a="reload">เวอร์ชัน ' + VER + (B.sv ? ' · ชีท ' + esc(B.sv) : '') + ' · แตะเพื่อดึงข้อมูลใหม่</button>';

  // ================= วาดหน้า =================
  const NAV = [['use', 'star', 'สะสม/ใช้แต้ม'], ['mem', 'users', 'สมาชิก'], ['log', 'list', 'ประวัติแต้ม']];
  function draw() {
    $('#tv').textContent = 'v' + VER; const tg = $('#tg'); tg.innerHTML = ic('gear', 22) + 'ตั้งค่า'; tg.className = 'tg' + (U.v === 'adm' ? ' on' : ''); U.v === 'adm' ? tg.setAttribute('aria-current', 'page') : tg.removeAttribute('aria-current');
    $('#nav').innerHTML = NAV.map(n => '<button class="' + (n[0] === U.v ? 'on' : '') + '" data-a="nav" data-k="' + n[0] + '"' + (n[0] === U.v ? ' aria-current="page"' : '') + '>' + ic(n[1], 23) + n[2] + '</button>').join('');
    const mn = $('#main'); mn.className = U.v === 'use' || U.v === 'mem' ? 'two' : U.v === 'adm' && /dash|forms/.test(U.av) ? 'full' : '';
    mn.innerHTML = !loaded ? '<div class="card empty">' + (U.err ? esc(U.err) + '<br><button class="lnk" data-a="reload">ลองใหม่</button>' : 'กำลังดึงข้อมูลสมาชิก…') + '</div>' : { use: vUse, mem: vMem, log: vLog, adm: ADM.view }[U.v]();
  }
  function soft() {   // วาดใหม่โดยไม่ทับช่องที่กำลังพิมพ์
    const f = document.activeElement, typing = f && /INPUT|TEXTAREA/.test(f.tagName) && $('#main').contains(f);
    if (!loaded) return draw();
    if (U.v === 'use' && $('#hits')) { $('#hits').innerHTML = useHits(); if (!(typing && $('#panel').contains(f))) $('#panel').innerHTML = usePanel(); return; }
    if (typing) { const p = { mem: ['#ml', memList], log: ['#ll', logList], adm: ['#rl', rwList] }[U.v]; if (p && $(p[0])) $(p[0]).innerHTML = p[1](); return; }
    const y = scrollY; draw(); scrollTo(0, y);
  }
  const panel = () => { $('#panel').innerHTML = usePanel(); $('#hits').innerHTML = useHits(); };
  function pick(id) { U.sel = id;   // เลือกลูกค้าแล้วเข้าหน้าสะสม/ใช้แต้มทันที แก้ข้อมูลกดปุ่ม แก้ไข บนการ์ด
    U.tab = 'earn'; U.e = null; U.rw = U.rn = U.rp = U.rwh = ''; U.rm = 'rw'; U.rx = {}; U.ok = null; const m = M(id); if (m && !dig(U.q.t) && m.t1) { U.q.t = tel(m.t1); const i = $('#qt'); if (i) i.value = U.q.t; } }
  const clear = () => { U.q = { t: '', n: '', l: '' }; U.sel = U.rw = ''; U.e = U.ok = null; };

  // ================= ป๊อปอัพ =================
  let onClose = null, PIN = '', pinAt = 0, last = null;
  function pop(h, cb) { closePop(); last = document.activeElement; $('#layer').innerHTML = '<div class="dim"><div class="pop" role="dialog" aria-modal="true">' + h + '</div></div>'; onClose = cb || null; const f = $('.pop input:not([type=checkbox]):not([type=file])') || $('.pop button'); if (f && (wide() || f.type === 'password')) f.focus(); return $('.pop'); }
  function closePop() { const c = onClose; onClose = null; $('#layer').innerHTML = ''; if (c) c(); if (last && last.isConnected) last.focus({ preventScroll: true }); last = null; }
  const unlocked = () => !!PIN && Date.now() - pinAt < 6e5;
  function askPin() {   // รหัสแอดมิน จำไว้ในหน้านี้ 10 นาทีหลังใช้ครั้งล่าสุด ไม่เก็บลงเครื่อง
    if (unlocked()) { pinAt = Date.now(); return Promise.resolve(PIN); }
    return new Promise(ok => {
      let r = ''; const b = pop('<form class="col">' + head('ใส่รหัสแอดมิน', X.replace('<button', '<button type="button"')) + '<input type="password" inputmode="numeric" aria-label="รหัสแอดมิน" autocomplete="off">' + (API.DEMO ? '<div class="mu">โหมดทดลองใช้รหัส 1234</div>' : '') + '<div class="err" role="alert"></div><button class="btn p">ยืนยัน</button></form>', () => ok(r));
      $('form', b).onsubmit = async e => { e.preventDefault(); const i = $('input', b), bt = $('.btn', b); if (!i.value) return; bt.disabled = true; try { await API.call('checkPin', { pin: i.value }); if (!b.isConnected) return; PIN = r = i.value; pinAt = Date.now(); closePop(); } catch (x) { $('.err', b).textContent = x.message.replace(/^!/, ''); bt.disabled = false; i.select(); } };
    });
  }
  function editPop(m) {
    const b = pop(head(m.id ? 'แก้ข้อมูลสมาชิก' : 'เพิ่มสมาชิก', X) + memForm(m) + '<div class="g12"><button class="btn" data-a="close">ยกเลิก</button><button class="btn p" id="msv">บันทึก' + (m.id ? '' : 'สมาชิก') + '</button></div>');
    const dw = () => dupWarn(b, m); b.addEventListener('input', dw); dw();
    $('#msv', b).onclick = () => {
      const r = readForm(b, m); if (!r) return; closePop();
      if (m.id) { const c = diff(r, m); if (c) send('memSave', { m: Object.assign({ id: m.id }, c) }); toast('บันทึกแล้ว'); return draw(); }
      const o = send('memSave', { m: r }, { tmp: 'new-' + uid() }); toast('เพิ่มสมาชิกแล้ว');
      if (U.v === 'use') { pick(o.tmp); U.q = { t: tel(r.t1), n: '', l: '' }; } else { U.prof = o.tmp; U.ptab = 'info'; U.h[o.tmp] = { n: {}, L: [] }; } draw();
    };
  }
  function dupWarn(b, m) {
    const L = [...new Set(['t1', 't2'].flatMap(k => { const i = $('[data-k="' + k + '"]', b), t = dig(i && i.value); return t.length >= 9 ? D.M.filter(x => x.id !== m.id && (x.t1 === t || x.t2 === t)) : []; }))];
    if ($('.dw', b)) $('.dw', b).innerHTML = L.slice(0, 3).map(x => '<div class="warn">เบอร์นี้มีอยู่แล้ว: <b>' + esc(full(x)) + '</b>' + (m.id ? '' : ' <button data-a="usedup" data-id="' + x.id + '">ใช้ข้อมูลเดิม</button>') + '</div>').join('');
  }
  async function shrink(file) {   // รูปของรางวัล ย่อให้ไม่เกิน ~30KB
    const u = URL.createObjectURL(file), i = new Image(); i.src = u; await i.decode(); URL.revokeObjectURL(u);
    for (let s = 320, q = .75; ; s *= .8, q = Math.max(.5, q - .08)) { const k = Math.min(1, s / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); const d = c.toDataURL('image/jpeg', q); if (d.length < 40000 || s < 80) return d; }
  }
  async function rwEdit(id) {
    const pin = await askPin(); if (!pin) return;
    if (id && !U.cost) { try { const L = await API.call('rwAll', { pin }); U.cost = {}; L.forEach(x => U.cost[x.id] = x.cost); } catch (e) { return toast('ดึงทุนของรางวัลไม่ได้ ลองใหม่อีกครั้ง'); } }
    const w = D.rewards.find(x => x.id === id) || { name: '', img: '', pts: '', qty: '', on: 1, note: '', cost: '' }; let img = w.img, icn = P[w.ic] ? w.ic : 'gift';
    const b = pop(head(w.id ? 'แก้ของรางวัล' : 'เพิ่มของรางวัล', X) + '<label class="pic"><input type="file" accept="image/*"><span class="pv" style="display:contents"></span></label><button class="lnk" id="rmi" style="align-self:flex-start">ใช้ไอคอนแทนรูป</button><div id="rwi" hidden></div>' + FORM.render('rw', Object.assign({}, w, { cost: costOf(w) || '' })) + '<div class="mu">1 แต้มเท่ากับ <b id="rwv"></b> · ทุนเห็นเฉพาะหน้าแอดมิน</div><button class="btn s sm" id="rws" hidden></button>' + '<label class="ck"><input type="checkbox" data-k="on"' + (+w.on ? ' checked' : '') + '>เปิดให้ลูกค้าแลก</label><div class="err" role="alert"></div><div class="g12"><button class="btn" data-a="close">ยกเลิก</button><button class="btn p" id="rsv">บันทึก</button></div>');
    const pv = () => $('.pv', b).innerHTML = img ? '<img src="' + esc(img) + '" alt="รูปของรางวัล">' : ic(icn, 34) + 'ถ่ายรูปหรือเลือกรูป', g = k => $('[data-k="' + k + '"]', b); pv();
    let auto = !g('pts').value;   // ยังไม่ได้พิมพ์แต้มเอง = ใส่ให้ตามทุน × 10
    const rv = ev => {
      if (ev && ev.target === g('pts')) auto = !g('pts').value; const c = toN(g('cost').value), sug = Math.ceil(c * ADM.PTB); if (auto && ev && ev.target === g('cost')) g('pts').value = sug || '';
      const p = toN(g('pts').value); $('#rwv', b).textContent = c && p ? (c / p).toFixed(2) + ' บาท' : '-'; $('#rws', b).hidden = !sug || p === sug; $('#rws', b).textContent = 'ใช้ ' + num(sug) + ' แต้ม (ทุน × ' + ADM.PTB + ')'; $('#rws', b).dataset.p = sug;
    }; rv(); b.addEventListener('input', rv); $('#rws', b).onclick = () => { g('pts').value = $('#rws', b).dataset.p; rv(); };
    const box = $('#rwi', b); $('#rmi', b).onclick = () => { box.hidden = !box.hidden; box.innerHTML = ADM.icPick(img ? '' : icn); $$('[data-ic]', box).forEach(x => x.onclick = () => { icn = x.dataset.ic; img = ''; box.hidden = true; pv(); }); };
    $('input[type=file]', b).onchange = async e => { try { if (e.target.files[0]) { img = await shrink(e.target.files[0]); pv(); } } catch (x) { $('.err', b).textContent = 'เปิดรูปนี้ไม่ได้ ลองรูปอื่น'; } };
    $('#rsv', b).onclick = () => {
      const f = FORM.read('rw', b, w); if (!f) return; const r = { name: f.name, img, pts: Math.floor(toN(f.pts)), qty: Math.floor(toN(f.qty)), cost: toN(f.cost), ic: icn, on: g('on').checked ? 1 : 0, note: f.note == null ? w.note || '' : f.note, x: f.x, xt: f.xt, ord: w.ord || D.rewards.length + 1 }, er = $('.err', b);
      if (r.pts < 1) return er.textContent = 'ใส่แต้มที่ใช้ อย่างน้อย 1', g('pts').focus();
      closePop(); if (w.id) r.id = w.id; send('rwSave', { r, pin }, { ram: 1, tmp: w.id ? '' : 'new-' + uid() }); toast('บันทึกแล้ว'); draw();
    };
  }
  function txPop(id) {
    const t = D.tx.find(x => x.id === id); if (!t) return; const can = !t.void && (t.k === 'earn' || t.k === 'redeem') && !t.wait;
    const b = pop(head('รายการแต้ม', X) + '<div class="row"><b class="f1" style="font-size:17px">' + esc(t.name) + '</b><span class="pt' + (t.pts < 0 ? ' neg' : '') + '">' + sg(t.pts) + '</span></div><div class="list">' + inf('ประเภท', t.void ? KT[t.k][0] + ' (ยกเลิกแล้ว)' : KT[t.k][0]) + inf('เวลา', tm(t.at)) + inf('รายละเอียด', what(t)) + (t.bill ? inf('เลขบิล', t.bill) : '') + inf('ผู้ทำ', t.by || (t.wait ? 'กำลังบันทึก' : '')) + (t.note ? inf('หมายเหตุ', t.note) : '') + FORM.show(t.k === 'redeem' ? 'redeem' : 'earn', t.x).map(q => inf(q[0], q[1])).join('') + (t.bal != null ? inf('คงเหลือ', num(t.bal) + ' แต้ม') : '') + '</div>' + (can ? fld('เหตุผลที่ยกเลิก', 'why', '', { req: 1, ph: 'เช่น ใส่ยอดผิด' }) + '<div class="err" role="alert"></div><button class="btn r" id="cx">' + ic('undo') + 'ยกเลิกรายการนี้ (แอดมิน)</button>' : ''));
    if (can) $('#cx', b).onclick = async () => { const why = $('[data-k="why"]', b).value.trim(); if (!why) return $('.err', b).textContent = 'ใส่เหตุผลก่อนนะคะ'; const pin = await askPin(); if (!pin) return; closePop(); send('cancel', { tx: t.id, why, pin }, { ram: 1 }); toast('ยกเลิกแล้ว คืนแต้มให้เรียบร้อย'); draw(); };
  }
  async function dupsPop() {
    const pin = await askPin(); if (!pin) return; pop(head('ตรวจคนซ้ำ', X) + '<div class="empty">กำลังดึงรายการ…</div>');
    let L; try { L = await API.call('dups', { pin }); } catch (e) { return pop(head('ตรวจคนซ้ำ', X) + '<div class="empty">' + esc(e.message) + '</div>'); }
    const side = m => '<div class="card f1" style="background:var(--bg)"><b>' + esc(full(m)) + '</b><br>' + (esc(tel(m.t1)) || 'ไม่มีเบอร์') + '<br><span class="mu">' + esc(m.src) + ' · ' + num(m.pts) + ' แต้ม</span></div>';
    const show = () => {
      const x = L[0], b = pop(head('ตรวจคนซ้ำ', X) + (x ? '<div class="mu">เหลือ ' + L.length + ' คู่ · ' + esc(x.why) + '</div><div class="row" style="align-items:stretch">' + side(x.a) + side(x.b) + '</div><div class="err" role="alert"></div><div class="g2"><button class="btn" data-s="0">คนละคน</button><button class="btn p" data-s="1">คนเดียวกัน รวมเลย</button></div>' : '<div class="empty">ตรวจครบแล้ว ไม่มีคนซ้ำค้างอยู่</div>'));
      $$('[data-s]', b).forEach(bt => bt.onclick = async () => { $$('[data-s]', b).forEach(y => y.disabled = true); try { const r = await API.call('dupSet', { rid: uid(), id: x.id, same: bt.dataset.s === '1', pin }); if (r.gone) { B.M = B.M.filter(m => m.id !== r.gone); up(B.M, r.keep.id, r.keep); L = L.filter(y => y.a.id !== r.gone && y.b.id !== r.gone); if (U.sel === r.gone) clear(); if (U.prof === r.gone) U.prof = r.keep.id; } L = L.filter(y => y !== x); B.dup = L.length; keepB(); view(); draw(); if (b.isConnected) show(); } catch (e) { $('.err', b).textContent = e.message.replace(/^!/, ''); $$('[data-s]', b).forEach(y => y.disabled = false); } });
    }; show();
  }
  async function memDel(id) {
    const pin = await askPin(), m = M(id); if (!pin || !m) return;
    const b = pop(head('ลบข้อมูลลูกค้า', X) + '<div>ลบชื่อ เบอร์ ช่องทางติดต่อ และใบหน้าของ <b>' + esc(full(m)) + '</b> ออกจากระบบสมาชิก แต้ม ' + num(m.pts) + ' แต้มจะใช้ไม่ได้อีก</div><div class="warn">ลบแล้วกู้คืนไม่ได้ ข้อมูลในระบบจำนำและซ่อมไม่ถูกลบ</div><div class="err" role="alert"></div><div class="g2"><button class="btn" data-a="close">ไม่ลบ</button><button class="btn r" id="md">ลบถาวร</button></div>');
    $('#md', b).onclick = async e => { e.target.disabled = true; try { await API.call('memDel', { rid: uid(), id, pin }); B.M = B.M.filter(x => x.id !== id); U.prof = ''; if (U.sel === id) clear(); keepB(); view(); closePop(); draw(); toast('ลบข้อมูลแล้ว'); } catch (x) { $('.err', b).textContent = x.message.replace(/^!/, ''); e.target.disabled = false; } };
  }
  async function importPop() {
    const pin = await askPin(); if (!pin) return;
    const b = pop(head('ดึงลูกค้าเก่า', X) + '<div>ดึงลูกค้าจากจำนำและซ่อมมาเป็นสมาชิก เริ่มที่ 0 แต้ม กดซ้ำได้ ข้อมูลที่แก้ไว้จะไม่ถูกทับ</div><div class="err" role="status" style="color:inherit"></div><button class="btn p" id="im">เริ่มดึงข้อมูล</button>');
    $('#im', b).onclick = async e => { const s = $('.err', b); e.target.disabled = true; let a = 0, u = 0, r; try { do { s.textContent = 'กำลังดึง… ได้แล้ว ' + num(a) + ' คน'; r = await API.call('import', { pin }); a += r.add || 0; u += r.upd || 0; } while (r.more); s.textContent = 'เสร็จแล้ว เพิ่มใหม่ ' + num(a) + ' คน อัปเดต ' + num(u) + ' คน' + (r.dup ? ' มี ' + num(r.dup) + ' คู่ที่ต้องตรวจคนซ้ำ' : '') + (r.skip ? ' ข้าม ' + num(r.skip) + ' แถวที่ไม่มีทั้งชื่อและเบอร์' : ''); at0 = 0; await refresh(); } catch (x) { s.textContent = 'หยุดกลางทาง: ' + x.message.replace(/^!/, '') + ' กดดึงต่อได้เลย'; } e.target.disabled = false; e.target.textContent = 'ดึงอีกครั้ง'; };
  }

  // ================= ใบหน้า =================
  const camBox = t => head(t, X) + '<div class="cam"><video playsinline muted></video><i></i><p></p></div><button class="btn" id="flip">สลับกล้องหน้า/หลัง</button>';
  function shoot(t, n) { let c; const b = pop(camBox(t), () => c.stop()); c = FACE.start($('.cam', b), n); $('#flip', b).onclick = c.flip; return c.promise.then(v => b.isConnected ? v : null, e => { if (b.isConnected) { $('.cam', b).remove(); $('#flip', b).remove(); b.insertAdjacentHTML('beforeend', '<div class="warn">' + esc(e.message) + '</div><button class="btn" data-a="close">ปิด</button>'); } return null; }); }
  async function faceFind() {
    const vec = await shoot('ค้นด้วยใบหน้า', 3); if (!vec) return; let b = pop(head('ค้นด้วยใบหน้า', X) + '<div class="empty">กำลังค้นหา…</div>'), L;
    try { L = await API.call('faceFind', { vec }); } catch (e) { if (b.isConnected) pop(head('ค้นด้วยใบหน้า', X) + '<div class="warn">' + esc(e.message.replace(/^!/, '')) + '</div>'); return; } if (!b.isConnected) return;
    L = L.filter(x => x.d < .6 && M(x.id));
    pop(head('คนไหนคะ', X) + (L.length ? '<div class="mu">ระบบเสนอคนที่หน้าคล้าย ถามชื่อหรือเบอร์ก่อนเลือก</div><div class="list">' + L.map(x => { const m = M(x.id); return '<button class="li" data-a="facepick" data-id="' + m.id + '">' + '<span class="f1"><b>' + esc(full(m)) + '</b><br><span class="mu">' + (m.t1 ? 'เบอร์ลงท้าย ' + esc(m.t1.slice(-4)) : 'ไม่มีเบอร์') + '</span></span><span class="tag ' + (x.d < .45 ? 'g' : '') + '">' + (x.d < .45 ? 'ใกล้เคียงมาก' : x.d < .52 ? 'ใกล้เคียง' : 'ใกล้เคียงน้อย') + '</span></button>'; }).join('') + '</div>' : '<div class="empty">ไม่พบใบหน้านี้ ลองค้นด้วยเบอร์แทน</div>') + '<div class="g2"><button class="btn" data-a="faceFind">ถ่ายใหม่</button><button class="btn" data-a="close">ค้นด้วยเบอร์</button></div>');
  }
  function faceSave(id) {
    const m = M(id); if (!m) return;
    const b = pop(head('ถ่ายใบหน้าไว้ค้นหา', X) + '<div>แจ้งลูกค้าก่อนถ่าย: ร้านเก็บใบหน้าเป็นชุดตัวเลขเพื่อค้นชื่อครั้งหน้า ไม่เก็บรูป และขอลบได้ทุกเมื่อ ไม่ยินยอมก็สะสมแต้มได้ตามปกติ</div>' + (m.fcons ? '<div class="tag g" style="padding:8px 12px;white-space:normal">ยินยอมแล้วเมื่อ ' + dmy(m.fcons) + (m.cbill ? ' ตามใบ ' + esc(m.cbill) : '') + '</div>' : '<label class="ck"><input type="checkbox">' + esc(nm(m)) + ' ยินยอมให้เก็บข้อมูลใบหน้า</label>') + '<button class="btn p"' + (m.fcons ? '' : ' disabled') + '>เปิดกล้อง</button>'), ck = $('input', b), bt = $('.btn', b);
    if (ck) ck.onchange = () => bt.disabled = !ck.checked;
    bt.onclick = async () => {
      const vec = await shoot('ถ่ายใบหน้า ' + esc(nm(m)), 5); if (!vec) return; const w = pop(head('ถ่ายใบหน้า', X) + '<div class="empty">กำลังบันทึก…</div>');
      try { let k = id; if (!/^M/.test(k)) { for (let i = 0; i < 40 && Q.some(o => o.tmp === id); i++) await new Promise(r => setTimeout(r, 500)); k = [U.sel, U.prof].find(x => /^M/.test(x) && M(x) && M(x).t1 === m.t1); if (!k) throw new Error('ข้อมูลสมาชิกยังบันทึกไม่เสร็จ ลองถ่ายอีกครั้ง'); } await API.call('faceSave', { rid: uid(), id: k, vec, cons: 1 }); up(B.M, k, { face: 1 }); keepB(); view(); if (w.isConnected) closePop(); toast('บันทึกใบหน้าแล้ว'); soft(k); }
      catch (e) { if (w.isConnected) pop(head('บันทึกใบหน้าไม่ได้', X) + '<div class="warn">' + esc(e.message.replace(/^!/, '')) + '</div><button class="btn" data-a="faceSave" data-id="' + esc(id) + '">ลองใหม่</button>'); }
    };
  }
  function faceDel(id) { const b = pop(head('ลบข้อมูลใบหน้า', X) + '<div>ลบใบหน้าของ ' + esc(nm(M(id))) + ' ออกจากระบบ ข้อมูลอื่นและแต้มยังอยู่ครบ</div><div class="err" role="alert"></div><div class="g2"><button class="btn" data-a="close">ไม่ลบ</button><button class="btn r" id="fd">ลบใบหน้า</button></div>'); $('#fd', b).onclick = async e => { e.target.disabled = true; try { await API.call('faceDel', { rid: uid(), id }); up(B.M, id, { face: 0 }); keepB(); view(); closePop(); toast('ลบใบหน้าแล้ว'); soft(); } catch (x) { $('.err', b).textContent = x.message; e.target.disabled = false; } }; }

  // ================= แอดมิน (js/admin.js) และฟอร์ม (js/form.js) =================
  const FORM = JMMForm({ $, $$, P, esc, ic, U, X, head, pop: (h, c) => pop(h, c), closePop: () => closePop(), toast, uid, fld, dig, toN, num, tel, bdOut, bdIn, chips, send, askPin: () => askPin(), draw: () => draw(), D: () => D, icPick: v => ADM.icPick(v), adm: () => ADM, findBox: (...a) => findBox(...a), cardView: (...a) => cardView(...a), cardX: () => CARDX(), seg: (...a) => seg(...a) });
  const ADM = JMMAdmin({ full: m => full(m), $, $$, P, esc, num, sg, toN, ymd, dmy, ic, fld, head, X, chips, U, uid, pop, closePop, toast, send, askPin, unlocked, draw: () => draw(), soft: () => soft(), D: () => D, vRew: () => vRew(), verLine, vForms: () => FORM.view(), formMenu: mi => mi('adm', 'forms', 'form', 'b', 'ฟอร์มกรอกข้อมูล', 'เพิ่ม ลบ เรียงช่อง ตัวเลือก ไอคอน'), nav: k => A.nav(k), pending: () => Q.length || busy, lock: () => { PIN = ''; }, reload: () => { at0 = 0; return refresh(); } });

  // ================= การกด =================
  const A = {
    nav: k => { U.v = k; if (k === 'mem') U.prof = wide() ? U.prof : ''; if (k === 'adm') U.av = 'menu'; draw(); scrollTo(0, 0); refresh(true); if (k === 'adm') ADM.enter(); }, close: closePop, reload: () => { at0 = 0; U.err = ''; if (!loaded) draw(); refresh().then(() => loaded && toast('ข้อมูลล่าสุดแล้ว')); },
    pick: (k, id) => { pick(id); draw(); scrollTo(0, 0); }, next: () => { clear(); draw(); scrollTo(0, 0); $('#qt').focus(); }, again: () => { U.ok = null; U.e = null; U.rw = ''; panel(); },
    uselk: k => { const x = U.lk.L[+k]; editPop({ fn: x.fn === NONAME ? '' : x.fn, ln: x.ln, nn: x.nn || '', t1: x.t1 || U.lk.t, t2: x.t2 }); }, memDel: (k, id) => memDel(id),
    new: () => editPop({ t1: U.v === 'use' && !isBd(U.q.t) ? dig(U.q.t) : '', fn: U.v === 'use' ? U.q.n.trim() : '', ln: U.v === 'use' ? (U.q.l || '').trim() : '' }), edit: (k, id) => editPop(M(id)), usedup: (k, id) => { closePop(); if (U.v === 'use') pick(id); else { U.prof = id; hist(id); } draw(); },
    tab: k => { U.tab = k; panel(); }, src: k => { U.e.src = k; if (!U.e.man) U.e.pts = calc(k, toN(U.e.amt)) || ''; panel(); }, rwpick: (k, id) => { U.rw = U.rw === id ? '' : id; panel(); },
    earn: () => {
      const m = M(U.sel), e = U.e, p = Math.floor(toN(e.pts)), er = $('#ef .err'); if (p < 1) { const u = ruleOf(e.src); er.textContent = toN(e.amt) > 0 && u && u.kind === 'per' && toN(e.amt) < u.per ? 'ยอดไม่ถึง ' + num(u.per) + ' บาท ยังไม่ได้แต้มค่ะ' : 'ใส่' + (ADM.msgOf(e.src, ADM.top()).lb || 'ยอดเงิน').replace(/ ?\(.*\)/, '') + 'หรือแต้มก่อนนะคะ'; return $('#ef [data-k=amt]').focus(); }
      const f = FORM.read('earn', $('#ef'), null); if (!f) return; const bill = (f.bill || '').trim(); if (bill && D.tx.some(t => t.k === 'earn' && !t.void && nz(t.bill) === nz(bill))) { er.textContent = 'เลขบิลนี้ให้แต้มไปแล้ว'; return $('#ef [data-k=bill]').focus(); }
      const o = send('earn', { id: m.id, src: e.src, amt: toN(e.amt), pts: p, bill, note: f.note || '', x: f.x, xt: f.xt }); U.ok = { t: 'เพิ่ม ' + num(p) + ' แต้มแล้ว', rid: o.d.rid, id: m.id }; U.e = null; delete U.h[m.id]; panel(); scrollTo(0, 0);
    },
    rmode: k => { U.rm = k; panel(); }, ownp: k => { U.rp = k; panel(); },
    redeemOwn: () => { const m = M(U.sel), p = Math.floor(toN(U.rp)); if (p < 1 || p > m.pts) return panel(); const f = FORM.read('redeem', $('#rf'), null); if (!f) return; const note = [(U.rwh || '').trim(), f.note].filter(Boolean).join(' · '); U.rx = {}; U.rn = U.rp = U.rwh = ''; const o = send('redeem', { id: m.id, pts: p, note, x: f.x, xt: f.xt }, { cost: p }); U.ok = { t: 'ใช้ ' + num(p) + ' แต้มแล้ว', rid: o.d.rid, id: m.id }; delete U.h[m.id]; panel(); scrollTo(0, 0); },
    redeem: () => { const m = M(U.sel), w = D.rewards.find(x => x.id === U.rw); if (!w || w.pts > m.pts || w.qty < 1) return panel(); const f = FORM.read('redeem', $('#rf'), null); if (!f) return; U.rx = {}; U.rn = ''; const o = send('redeem', { id: m.id, rw: w.id, qty: 1, note: f.note || '', x: f.x, xt: f.xt }, { cost: w.pts }); U.ok = { t: 'แลก' + w.name + 'แล้ว', rid: o.d.rid, id: m.id }; U.rw = ''; delete U.h[m.id]; panel(); scrollTo(0, 0); },
    prof: (k, id) => { U.v = 'mem'; U.prof = id; U.ptab = 'info'; U.pf = 'all'; if (!U.h[id] || U.h[id].err) delete U.h[id]; draw(); if (!wide()) scrollTo(0, 0); hist(id); }, back: () => { U.prof = ''; draw(); }, ptab: k => { U.ptab = k; draw(); }, pf: k => { U.pf = k; draw(); }, rehist: (k, id) => { delete U.h[id]; draw(); hist(id); },
    go: (k, id) => { clear(); U.v = 'use'; pick(id); U.tab = k; draw(); scrollTo(0, 0); },
    clr: k => { U[k] = U[k].map(() => ''); draw(); }, more: k => { U[k] += 60; $('#ml').innerHTML = memList(); }, lf: k => { U.lf = k; draw(); }, tx: (k, id) => txPop(id),
    older: async (k, id, b) => { b.disabled = true; try { const t = B.tx.length ? B.tx.reduce((a, x) => x.at < a ? x.at : a, B.tx[0].at) : new Date().toISOString(), r = await API.call('log', { before: t, limit: 100 }); r.forEach(x => { if (!B.tx.some(y => y.id === x.id)) B.tx.push(x); }); U.lend = r.length < 100; U.ln += 100; view(); soft(); } catch (e) { toast(e.message); b.disabled = false; } },
    rwedit: (k, id) => rwEdit(id), import: importPop, dups: dupsPop, faceFind, faceSave: (k, id) => faceSave(id), faceDel: (k, id) => faceDel(id), facepick: (k, id) => { closePop(); clear(); pick(id); draw(); scrollTo(0, 0); },
    stuck: () => { const o = Q[0], b = pop(head('บันทึกไม่สำเร็จ', X) + '<div>' + ({ memSave: 'ข้อมูลสมาชิก', earn: 'สะสมแต้ม', redeem: 'ใช้แต้ม', cancel: 'ยกเลิกรายการ', rwSave: 'ของรางวัล', rules: 'เกณฑ์แต้ม', cfgSave: 'การตั้งค่า' }[o.a]) + '</div><div class="warn">' + esc(stuck) + '</div><div class="g2"><button class="btn r" id="dr">ทิ้งรายการนี้</button><button class="btn p" id="rt">ลองส่งใหม่</button></div>'); $('#rt', b).onclick = () => { closePop(); stuck = ''; pump(); }; $('#dr', b).onclick = () => { closePop(); stuck = ''; Q.shift(); if (o.tmp) Q = Q.filter(x => x.d.id !== o.tmp); U.ok = null; keepQ(); view(); draw(); at0 = 0; if (Q.length) pump(); else refresh(); bar(); }; }
  };
  Object.assign(A, ADM.A, FORM.A);
  ['ms', 'ls', 'rs'].forEach(s => A[s] = k => { U[s] = U[s][0] === k ? [k, -U[s][1]] : [k, k === 'name' || k === 'bd' ? 1 : -1]; draw(); });
  document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a](b.dataset.k, b.dataset.id, b); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('.pop')) closePop(); if (e.key === 'Enter' && e.target.matches('#ef input')) A.earn(); });
  document.addEventListener('input', e => {
    const t = e.target; if (ADM.input(t)) return;
    if (t.id === 'qt' || t.id === 'qn' || t.id === 'ql') {
      U.q[t.id.slice(1)] = t.value; U.sel = ''; U.ok = null; const d = dig(U.q.t), x = d.length === 10 && !isBd(U.q.t) ? byTel(d) : [];
      if (t.id === 'qt' && !isBd(t.value) && d.length === 10 && !x.length) API.call('lookup', { t: d }).then(L => { const own = L.filter(q => q.id); if (own.length) { own.forEach(q => up(B.M, q.id, q)); keepB(); view(); if (U.v === 'use' && !U.sel && dig(U.q.t) === d) { if (own.length === 1) pick(own[0].id); panel(); } return; } U.lk = { t: d, L }; if (U.v === 'use' && !U.sel && $('#hits')) $('#hits').innerHTML = useHits(); }, () => 0);   // ลูกค้าจำนำ/ซ่อมรายใหม่ที่ยังไม่ได้ดึงมา
      if (t.id === 'qt' && x.length === 1) { pick(x[0].id); t.blur(); }   // เบอร์ครบและตรงคนเดียว เปิดข้อมูลให้ยืนยันทันที
      return panel();
    }
    if (t.dataset.q) { U[t.dataset.q][+t.dataset.i] = t.value; const p = { mq: ['#ml', memList], lq: ['#ll', logList], rq: ['#rl', rwList] }[t.dataset.q]; $(p[0]).innerHTML = p[1](); return; }
    if (t.closest('#of')) { if (t.dataset.k === 'op') { U.rp = t.value; $('#ob').innerHTML = ownBar(M(U.sel)); } else U.rwh = t.value; return; }
    if (t.closest('#rf')) { U.rx = FORM.raw('redeem', $('#rf')); if (t.dataset.k === 'note') U.rn = t.value; }
    if (t.closest('#ef')) { const k = t.dataset.k, s = U.e; if (k && FORM.sys('earn', k)) s[k] = t.value; s.x = FORM.raw('earn', $('#ef')); if (k === 'pts') s.man = !!t.value; if (k === 'amt' && !s.man) { s.pts = calc(s.src, toN(t.value)) || ''; $('#ef [data-k=pts]').value = s.pts; } $('#ef .err').textContent = ''; $('#ef [data-a=earn]').textContent = earnT(M(U.sel)); }
  });
  let w0 = wide(); addEventListener('resize', () => { if (w0 !== wide()) { w0 = wide(); draw(); } });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { pump(); refresh(true); } }); setInterval(() => { if (!document.hidden && !$('.pop')) refresh(true); }, 180000); addEventListener('online', () => { wait = 2000; pump(); });
  // คีย์บอร์ดมือถือขึ้น: แถบเมนูล่าง (fixed) จะลอยขึ้นมากลางจอเหนือคีย์บอร์ด → ซ่อนไว้ระหว่างพิมพ์ (body.kb)
  (() => {
    if (!matchMedia('(pointer:coarse)').matches) return;   // คอมไม่มีคีย์บอร์ดจอ
    const vv = window.visualViewport, typing = e => !!e && (e.tagName === 'TEXTAREA' || e.tagName === 'INPUT' && !/^(checkbox|radio|button|submit|file|color|range|date)$/.test(e.type));
    let W = 0, H = 0, soon = 0, tm = 0;
    const set = () => {   // H = ความสูงจอตอนไม่มีคีย์บอร์ด · soon = เพิ่งแตะช่องพิมพ์ คีย์บอร์ดกำลังขึ้น ซ่อนไว้ก่อน
      const h = vv ? vv.height * vv.scale : innerHeight; if (innerWidth !== W) { W = innerWidth; H = 0; } H = Math.max(H, h);
      document.body.classList.toggle('kb', H - h > 140 || typing(document.activeElement) && Date.now() < soon);
    };
    document.addEventListener('focusin', e => { if (!typing(e.target)) return; soon = Date.now() + 800; set(); clearTimeout(tm); tm = setTimeout(set, 850); });
    document.addEventListener('focusout', () => setTimeout(set, 60)); addEventListener('resize', set); if (vv) vv.addEventListener('resize', set); set();
  })();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');

  $('#demo').hidden = !API.DEMO; view(); draw(); bar(); if (Q.length) pump(); else refresh();
})();
