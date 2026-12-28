// ติดต่อ Apps Script · ถ้ายังไม่ได้ใส่ API_URL ใน config.js จะทำงานแบบ "ทดลอง" ด้วยข้อมูลสมมติในเครื่องนี้
(function () {
  const cfg = window.JMM_CONFIG || {}, DEMO = !cfg.API_URL, ls = localStorage;

  // ข้อผิดพลาดมี 2 แบบ: e.net = เน็ต/เซิร์ฟเวอร์ไม่ตอบ (ส่งซ้ำได้) · ไม่มี e.net = เซิร์ฟเวอร์ตอบว่าทำไม่ได้
  const netErr = m => Object.assign(new Error(m), { net: true });
  async function post(a, d) {
    let r, j;
    try { r = await fetch(cfg.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({}, d, { a, key: cfg.API_KEY || '', tok: ls.getItem('jmm.tok') || '', ses: ls.getItem('jmm.ses') || '' })) }); }
    catch (e) { throw netErr('ต่อเน็ตไม่ได้'); }
    try { j = await r.json(); } catch (e) { throw netErr('ระบบยังไม่ตอบ'); }
    if (!j.ok) throw new Error(j.error || 'ผิดพลาด');
    return j.r;
  }
  async function remote(a, d) {
    for (let i = 0; ; i++) {
      try { return await post(a, d); }
      catch (e) { if (i > 2 || !/^NEED_(ADMIN|MEMBER)$/.test(e.message)) throw e; await login(e.message === 'NEED_ADMIN' ? 'admin' : 'member'); }
    }
  }

  // รหัส 2 ชั้น: แอดมินอนุญาตเครื่องครั้งเดียว · พนักงานใส่ชื่อและรหัสวันละครั้ง · ตรวจที่ Apps Script เท่านั้น
  let LOGIN = null;
  function login(step) {
    return LOGIN = LOGIN || new Promise(done => {
      const o = document.createElement('div'); o.id = 'login';
      o.style.cssText = 'position:fixed;inset:0;z-index:50;background:var(--bg);display:flex;align-items:center;justify-content:center;padding:20px';
      document.body.appendChild(o);
      const draw = () => {
        const ad = step === 'admin';
        o.innerHTML = '<form class="card col" style="width:100%;max-width:340px"><h1>' + (ad ? 'ให้แอดมินอนุญาตเครื่องนี้' : 'เข้าใช้งาน') + '</h1><div class="mu">' + (ad ? 'ใส่รหัสแอดมินครั้งเดียวต่อเครื่อง' : 'ใส่ชื่อและรหัสวันละครั้ง ชื่อนี้จะเป็นผู้ทำรายการ') + '</div>'
          + (ad ? '' : '<label class="fld"><span>ชื่อผู้ใช้</span><input type="text" name="n" autocomplete="username"></label>')
          + '<label class="fld"><span>' + (ad ? 'รหัสแอดมิน' : 'รหัส') + '</span><input type="password" name="p" inputmode="numeric" autocomplete="off"></label><div class="err" role="alert"></div><button class="btn p">' + (ad ? 'อนุญาตเครื่องนี้' : 'เข้าใช้') + '</button></form>';
        const f = o.firstChild, er = f.querySelector('.err'), bt = f.querySelector('button');
        if (f.n) f.n.value = ls.getItem('jmm.user') || '';
        (f.n && !f.n.value ? f.n : f.p).focus();
        f.onsubmit = async e => {
          e.preventDefault(); if (f.n && !f.n.value.trim()) return f.n.focus(); if (!f.p.value.trim()) return f.p.focus();
          bt.disabled = true; er.textContent = '';
          try {
            const r = await post('login', { step, pin: f.p.value.trim(), name: f.n ? f.n.value.trim() : '' });
            if (step === 'admin') { ls.setItem('jmm.tok', r.tok); ls.removeItem('jmm.ses'); step = 'member'; return draw(); }
            ls.setItem('jmm.ses', r.ses); ls.setItem('jmm.user', r.name); o.remove(); LOGIN = null; done();
          } catch (x) {
            if (x.message === 'NEED_ADMIN') { ls.removeItem('jmm.tok'); step = 'admin'; return draw(); }
            er.textContent = x.message.replace(/^!/, ''); bt.disabled = false; f.p.select();
          }
        };
      };
      draw();
    });
  }

  // ---------- โหมดทดลอง: เลียนแบบ Code.gs ตามสัญญาใน API.md · รหัสแอดมินทดลอง 1234 ----------
  const K = 'jmm.demo3', iso = n => { const d = new Date(Date.now() - (n || 0) * 864e5); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  function seed() {
    const m = (i, fn, ln, nn, t1, pts, src, x) => Object.assign({ id: 'M-' + String(i).padStart(6, '0'), fn, ln, nn, bd: '', t1, t2: '', line: '', fb: '', oth: '', addr: '', note: '', pts, since: iso(300 - i), cons: '', src, face: 0, last: iso(i) }, x);
    const M = [m(1, 'มานี', 'มีนา', 'นี', '0800000002', 1850, 'จำนำ ซ่อม', { bd: '1995-02-14', line: 'manee_example' }), m(2, 'สมชาย', 'ใจดี', 'ชาย', '0800000001', 1200, 'จำนำ'), m(3, 'วีณา', 'ดีงาม', 'วี', '0800000003', 640, 'ซ่อม'), m(4, 'ปิติ', 'ชูใจ', '', '0800000004', 0, 'จำนำ'), m(5, 'ก้อง', '', '', '', 0, 'ซ่อม'), m(6, 'ชูใจ', 'ชูใจ', 'จุ๋ม', '0800000004', 0, 'ซ่อม')];
    const T = M.filter(x => x.pts).map((x, i) => ({ id: 'T' + i, at: new Date(Date.now() - (i + 1) * 864e5).toISOString(), mid: x.id, name: x.fn + ' ' + x.ln, k: 'earn', src: 'ซื้อของ', amt: x.pts * 20, pts: x.pts, bal: x.pts, bill: '', rw: '', qty: 0, by: 'ทดลอง', note: '', ref: '', void: 0 }));
    const w = (i, name, pts, qty, on, cost, ic) => ({ id: 'R' + i, name, img: '', pts, qty, on, ord: i, note: '', cost, ic, x: {} });
    return { M, T, F: {}, R: {}, W: [w(1, 'ฟิล์มกระจก', 250, 24, 1, 25, 'phone2'), w(2, 'สายชาร์จ', 700, 12, 1, 70, 'gift'), w(3, 'หูฟัง', 1800, 5, 1, 180, 'gift'), w(4, 'พาวเวอร์แบงก์', 3200, 3, 1, 320, 'gift')], cfg: { budget: { baht: 5000, from: iso(170) } }, Z: [], rules: [['ซ่อม', 20], ['มือ 2', 20], ['มือ 1', 20], ['ไถ่', 20], ['ต่อดอก', 20], ['ซื้อของ', 20], ['ซิม', 20], ['เติมเงิน', 40]].map((q, i) => ({ src: q[0], kind: 'per', per: q[1], pt: 1, tiers: [], cap: 0, ic: '', on: 1, ord: i + 1 })), D: [{ id: 'D1', why: 'เบอร์เดียวกัน แต่ชื่อไม่ตรง', a: 'M-000004', b: 'M-000006' }] };
  }
  let DB = null;
  const load = () => DB = JSON.parse(ls.getItem(K) || 'null') || seed(), put = () => ls.setItem(K, JSON.stringify(DB));
  const mem = id => { const m = DB.M.find(x => x.id === id); if (!m) throw new Error('!ไม่พบสมาชิก'); return m; };
  const pin = d => { if (d.pin !== '1234') throw new Error('รหัสไม่ถูกต้อง'); };
  const isToday = t => new Date(t.at).toDateString() === new Date().toDateString();
  const addTx = (m, o) => { m.pts += o.pts; m.last = iso(); const t = Object.assign({ id: 'T' + Date.now() + DB.T.length, at: new Date().toISOString(), mid: m.id, name: (m.fn + ' ' + m.ln).trim(), src: '', amt: 0, bal: m.pts, bill: '', rw: '', qty: 0, by: 'ทดลอง', note: '', ref: '', void: 0 }, o); DB.T.unshift(t); return t; };
  const srv = {
    init: () => ({ sv: 'ทดลอง', M: DB.M.map(m => Object.assign({ got: DB.T.reduce((s, t) => s + (t.mid === m.id && t.k === 'earn' && !t.void ? t.pts : 0), 0) }, m)), out: (DB.O || []).length, rules: DB.rules, cfg: DB.cfg, rewards: DB.W.map(w => { const o = Object.assign({}, w); delete o.cost; return o; }), dup: DB.D.length, tx: DB.T.slice(0, 50), today: DB.T.reduce((s, t) => { if (isToday(t) && !t.void && t.k !== 'cancel') s[t.pts > 0 ? 'in' : 'out'] += Math.abs(t.pts); return s; }, { in: 0, out: 0 }) }),
    memSave: d => { let m = d.m.id && mem(d.m.id); if (!m) DB.M.push(m = { id: 'M-' + String(DB.M.length + 1).padStart(6, '0'), pts: 0, face: 0, src: 'หน้าร้าน', since: iso() }); const c = Object.assign({}, d.m); ['id', 'pts', 'face', 'src', 'since'].forEach(k => delete c[k]); return Object.assign(m, c, { last: iso() }); },
    hist: d => { const m = mem(d.id), L = DB.T.filter(t => t.mid === d.id).map(t => ({ k: 'point', d: t.at.slice(0, 10), t: t.k === 'redeem' ? 'แลก ' + t.rw : t.k === 'cancel' ? 'ยกเลิกรายการ' : 'สะสมแต้ม ' + t.src, s: t.void ? 'ยกเลิกแล้ว' : '', amt: t.amt, pts: t.pts })); const n = { pawn: 0, repair: 0, redeem: DB.T.filter(t => t.mid === d.id && t.k === 'redeem' && !t.void).length }; if (/ซ่อม/.test(m.src)) { n.repair = 1; L.push({ k: 'repair', d: iso(8), t: 'OPPO A15 เปลี่ยนจอ', s: 'รับเครื่องแล้ว', amt: 1200, pts: 0 }); } if (/จำนำ/.test(m.src)) { n.pawn = 1; L.push({ k: 'pawn', d: iso(38), t: 'vivo Y21', s: 'ยังไม่ไถ่', amt: 2000, pts: 0 }); } return { n, L: L.sort((a, b) => a.d < b.d ? 1 : -1) }; },
    stats: () => { const o = {}; DB.M.forEach((m, i) => o[m.id] = [i === 2 ? iso(430) : iso(20 + i * 9), [12500, 3400, 900, 0, 6150][i % 5]]); return o; },
    purgeFind: d => {
      pin(d); const c = d.c, S = srv.stats(), x = new Date(); x.setMonth(x.getMonth() - c.idle); const cut = x.toISOString().slice(0, 10), t = m => !m.t1 && !m.t2, F = { fn: m => !m.fn, ln: m => !m.ln, t, nn: m => !m.nn }, r = { all: DB.M.length, kn: 0, kf: 0, kp: 0, pts: 0, L: [] };
      DB.M.forEach(m => { const l = (S[m.id] || [''])[0]; if (c.idle && !(l < cut) || c.lt && !(m.pts < c.lt) || c.miss.length && !c.miss[c.all ? 'every' : 'some'](k => F[k](m))) return; if (c.kn && m.nn && !t(m)) return r.kn++; if (c.kf && (m.face || m.cons)) return r.kf++; if (!c.lt && m.pts) return r.kp++; r.pts += m.pts; r.L.push([m.id, l, m.pts]); });
      return r;
    },
    purge: d => { const L = srv.purgeFind(d).L.map(x => x[0]); DB.O = (DB.O || []).concat(DB.M.filter(m => L.includes(m.id))); DB.M = DB.M.filter(m => !L.includes(m.id)); return { n: L.length }; },
    purgeUndo: d => { pin(d); const n = (DB.O || []).length; DB.M = DB.M.concat(DB.O || []); DB.O = []; return { n }; },
    log: d => DB.T.filter(t => t.at < d.before).slice(0, d.limit || 50),
    earn: d => { const m = mem(d.id); if (d.bill && DB.T.some(t => t.bill === d.bill && !t.void && t.k === 'earn')) throw new Error('!เลขบิลนี้ให้แต้มไปแล้ว'); return { tx: addTx(m, { k: 'earn', src: d.src, amt: d.amt, pts: d.pts, bill: d.bill, note: d.note, x: d.x }), pts: m.pts }; },
    redeem: d => { const m = mem(d.id); if (!d.rw) { if (!(d.pts > 0) || m.pts < d.pts) throw new Error('!แต้มไม่พอ'); return { tx: addTx(m, { k: 'redeem', pts: -d.pts, rw: 'แบบระบุแต้ม', qty: 1, note: d.note, x: d.x, cost: d.pts / 10 }), pts: m.pts }; } const w = DB.W.find(x => x.id === d.rw); if (!w || !w.on) throw new Error('!ของรางวัลนี้ปิดแลกแล้ว'); if (w.qty < d.qty) throw new Error('!ของหมดแล้ว'); if (m.pts < w.pts * d.qty) throw new Error('!แต้มไม่พอ'); w.qty -= d.qty; return { tx: addTx(m, { k: 'redeem', pts: -w.pts * d.qty, rw: w.name, qty: d.qty, note: d.note, x: d.x, rwid: w.id, cost: w.cost * d.qty }), pts: m.pts, left: w.qty }; },
    cancel: d => { pin(d); const t = DB.T.find(x => x.id === d.tx); if (!t || t.void || t.k === 'cancel') throw new Error('!รายการนี้ยกเลิกไปแล้ว'); const m = mem(t.mid); if (m.pts - t.pts < 0) throw new Error('!ลูกค้าใช้แต้มนี้ไปแล้ว ยกเลิกไม่ได้'); t.void = 1; const w = t.k === 'redeem' && DB.W.find(x => x.name === t.rw); if (w) w.qty += t.qty; return { tx: addTx(m, { k: 'cancel', pts: -t.pts, note: d.why, ref: t.id, rw: t.rw }), pts: m.pts, left: w ? w.qty : undefined }; },
    rwSave: d => { pin(d); let w = DB.W.find(x => x.id === d.r.id); if (!w) DB.W.push(w = { id: 'R' + Date.now(), ord: DB.W.length + 1 }); return Object.assign(w, d.r, { id: w.id }); },
    rules: d => { pin(d); return DB.rules = d.rules; },
    dups: d => { pin(d); return DB.D.map(x => ({ id: x.id, why: x.why, a: mem(x.a), b: mem(x.b) })); },
    dupSet: d => { pin(d); const x = DB.D.find(y => y.id === d.id); if (!x) return {}; DB.D = DB.D.filter(y => y !== x); if (!d.same) return {}; const a = mem(x.a), b = mem(x.b); Object.keys(b).forEach(k => { if (!a[k]) a[k] = b[k]; }); a.src = 'จำนำ ซ่อม'; DB.M = DB.M.filter(y => y !== b); return { keep: a, gone: b.id }; },
    import: d => { pin(d); return { add: 0, upd: DB.M.length, dup: DB.D.length, more: false }; },
    lookup: d => d.t === '0800000009' ? [{ fn: 'เพชร', ln: 'ตัวอย่าง', t1: d.t, t2: '', src: 'ซ่อม' }] : [],
    memDel: d => { pin(d); mem(d.id); DB.M = DB.M.filter(x => x.id !== d.id); delete DB.F[d.id]; return { ok: 1 }; },
    faceSave: d => { if (!d.cons) throw new Error('!ต้องได้รับความยินยอมก่อน'); mem(d.id).face = 1; DB.F[d.id] = d.vec; return { ok: 1 }; },
    faceDel: d => { mem(d.id).face = 0; delete DB.F[d.id]; return { ok: 1 }; },
    faceFind: d => Object.keys(DB.F).map(id => ({ id, d: Math.sqrt(DB.F[id].reduce((s, v, i) => s + (v - d.vec[i]) ** 2, 0)) })).sort((a, b) => a.d - b.d).slice(0, 3),
    cfgSave: d => { pin(d); Object.keys(d.cfg).forEach(k => { if (d.cfg[k] === null) delete DB.cfg[k]; else DB.cfg[k] = d.cfg[k]; }); return DB.cfg; },
    rwAll: d => { pin(d); return DB.W; },
    dash: d => {
      pin(d); const o = { in: 0, out: 0, cost: 0, amt: 0, nIn: 0, nOut: 0, noCost: 0, edited: 0, over: 0, reset: 0 }, S = {}, G = {}, Mo = {}; let c = 0, u = 0;
      DB.T.forEach(t => {
        const day = t.at.slice(0, 10), a = Math.abs(t.pts), inn = t.k === 'earn', on = (!d.from || day >= d.from) && (!d.to || day <= d.to); if (t.k === 'adjust' && on) o.reset -= t.pts; if (t.void || !inn && t.k !== 'redeem') return;
        const m = Mo[day.slice(0, 7)] = Mo[day.slice(0, 7)] || { m: day.slice(0, 7), in: 0, out: 0 }; m[inn ? 'in' : 'out'] += a; if (t.cost) { c += t.cost; u += a; } if (!on) return;
        if (inn) { o.in += a; o.amt += t.amt; o.nIn++; const s = S[t.src] = S[t.src] || { src: t.src, pts: 0 }; s.pts += a; } else { o.out += a; o.nOut++; o.cost += t.cost || 0; if (!t.cost) o.noCost++; const g = G[t.rwid] = G[t.rwid] || { id: t.rwid, name: t.rw, qty: 0 }; g.qty += t.qty; }
      });
      const L = DB.W.filter(w => +w.on && w.cost > 0), av = L.length ? L.reduce((s, w) => s + w.cost / w.pts, 0) / L.length : 0, v = u ? c / u : av, left = DB.M.filter(m => m.pts > 0), p = left.reduce((s, m) => s + m.pts, 0), r2 = n => Math.round(n * 100) / 100;
      return { sum: o, left: { pts: p, n: left.length, baht: r2(p * v) }, vpt: v, vptBy: u ? 'used' : L.length ? 'list' : '', give: o.amt ? r2(o.in * v / o.amt * 100) : 0, src: Object.values(S).map(s => Object.assign(s, { baht: r2(s.pts * v) })).sort((a, b) => b.pts - a.pts), rw: Object.values(G), months: Object.values(Mo), miss: DB.W.filter(w => +w.on && !(w.cost > 0)).map(w => w.name) };
    },
    resetInfo: d => { pin(d); const L = DB.M.filter(m => m.pts), p = L.reduce((s, m) => s + m.pts, 0); return { n: L.length, pts: p, baht: Math.round(p * srv.dash(d).vpt * 100) / 100, text: 'ลบคะแนนทั้งหมด', undoText: 'คืนคะแนนทั้งหมด', last: DB.Z[DB.Z.length - 1] || null }; },
    resetAll: d => { pin(d); const f = srv.resetInfo(d); if (d.confirm !== f.text) throw new Error('!พิมพ์ข้อความยืนยันไม่ตรง'); if (f.n !== d.n || f.pts !== d.pts) throw new Error('!แต้มรวมเปลี่ยนไปจากที่แสดง ตรวจตัวเลขใหม่แล้วยืนยันอีกครั้ง'); const z = { id: 'Z' + (DB.Z.length + 1), at: new Date().toISOString(), by: 'ทดลอง', n: f.n, pts: f.pts, undo: 0, L: DB.M.filter(m => m.pts).map(m => [m.id, m.pts]) }; z.L.forEach(q => addTx(mem(q[0]), { k: 'adjust', src: 'รีแต้ม', pts: -q[1], note: d.note || 'รีแต้มทั้งหมด' })); DB.Z.push(z); return z; },
    resetUndo: d => { pin(d); const z = DB.Z[DB.Z.length - 1]; if (!z || z.id !== d.id || z.undo) throw new Error('!คืนแต้มครั้งนี้ไปแล้ว'); z.undo = 1; z.L.forEach(q => { const m = DB.M.find(x => x.id === q[0]); if (m) addTx(m, { k: 'adjust', src: 'คืนรีแต้ม', pts: q[1], note: 'คืนแต้มจากการรีแต้ม' }); }); return z; },
    checkPin: d => { pin(d); return true; }
  };
  const demo = (a, d) => new Promise((ok, no) => setTimeout(() => {
    try {
      if (ls.getItem('jmm.demoFail')) throw netErr('ต่อเน็ตไม่ได้');
      load(); d = JSON.parse(JSON.stringify(d || {}));
      if (d.rid && DB.R[d.rid]) return ok(DB.R[d.rid]);
      const r = JSON.parse(JSON.stringify(srv[a](d))); if (d.rid) DB.R[d.rid] = r; put(); ok(r);
    } catch (e) { no(e); }
  }, +(ls.getItem('jmm.demoDelay') || 200)));

  window.API = { DEMO, call: DEMO ? demo : remote };
})();
