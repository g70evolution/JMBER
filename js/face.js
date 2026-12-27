// กล้องและใบหน้า: แปลงใบหน้าเป็นตัวเลข 128 ค่าในเครื่องนี้ ไม่ส่งและไม่เก็บรูปถ่าย
(function () {
  let ready = null;
  const load = () => ready = ready || (async () => {
    await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'lib/face/face-api.js'; s.onload = ok; s.onerror = () => { s.remove(); no(new Error('โหลดตัวอ่านใบหน้าไม่ได้ ตรวจเน็ตแล้วลองใหม่')); }; document.head.appendChild(s); });
    const f = window.faceapi; await f.tf.ready();
    await Promise.all([f.nets.tinyFaceDetector, f.nets.faceLandmark68Net, f.nets.faceRecognitionNet].map(n => n.loadFromUri('lib/face')));
    return f;
  })().catch(e => { ready = null; throw e; });
  const camMsg = e => /NotAllowed|Security/.test(e.name) ? 'ยังไม่ได้อนุญาตกล้อง กดอนุญาตในเบราว์เซอร์แล้วลองใหม่' : /NotFound|Overconstrained/.test(e.name) ? 'ไม่พบกล้องในเครื่องนี้' : /NotReadable/.test(e.name) ? 'กล้องถูกแอปอื่นใช้อยู่' : e.message || 'เปิดกล้องไม่ได้';

  // box = กล่องที่มี <video>, <p> · n = จำนวนภาพที่ใช้เฉลี่ย · คืน {promise, stop, flip}
  window.FACE = {
    start(box, n) {
      const v = box.querySelector('video'), p = box.querySelector('p'), say = (t, ok) => { p.textContent = t; box.classList.toggle('ok', !!ok); };
      let off = false, st = null, side = localStorage.getItem('jmm.cam') || 'environment';
      const close = () => { if (st) st.getTracks().forEach(t => t.stop()); st = null; };
      const open = async () => {
        close();
        if (!navigator.mediaDevices) throw new Error('เบราว์เซอร์นี้เปิดกล้องไม่ได้');
        const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: side, width: { ideal: 960 }, height: { ideal: 720 } } });
        if (off) return s.getTracks().forEach(t => t.stop());
        st = s; box.classList.toggle('me', s.getVideoTracks()[0].getSettings().facingMode !== 'environment'); v.srcObject = s; await v.play();
      };
      const run = async () => {
        say('กำลังเปิดกล้อง…');
        try { await open(); } catch (e) { throw new Error(camMsg(e)); }
        say('กำลังเตรียมตัวอ่านใบหน้า ครั้งแรกอาจนานหน่อย');
        const f = await load(), opt = new f.TinyFaceDetectorOptions({ inputSize: 416, scoreThreshold: 0.3 }), got = [], cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
        while (!off) {
          await new Promise(r => setTimeout(r, 120));
          if (off || !st || v.readyState < 2) continue;
          const k = Math.min(1, 640 / v.videoWidth); cv.width = Math.round(v.videoWidth * k); cv.height = Math.round(v.videoHeight * k); cx.drawImage(v, 0, 0, cv.width, cv.height);
          const r = await f.detectAllFaces(cv, opt).withFaceLandmarks().withFaceDescriptors();
          if (off) break;
          if (r.length !== 1) { got.length = 0; say(r.length ? 'มีหลายคนในภาพ ให้เหลือคนเดียว' : 'ให้ลูกค้ามองกล้อง'); continue; }
          if (r[0].detection.box.width < cv.width * 0.16) { got.length = 0; say('ขยับเข้ามาใกล้อีกนิด'); continue; }
          if (got.length && f.euclideanDistance(got[0], r[0].descriptor) > 0.45) got.length = 0;   // เปลี่ยนคนหรือภาพสั่น เริ่มนับใหม่
          got.push(r[0].descriptor); say('อยู่นิ่งๆ ' + got.length + '/' + n, true);
          if (got.length >= n) return Array.from(got[0], (_, i) => +(got.reduce((s, d) => s + d[i], 0) / n).toFixed(5));
        }
        return null;
      };
      const stop = () => { off = true; close(); };
      return { promise: run().finally(stop), stop, flip: async () => { side = side === 'user' ? 'environment' : 'user'; localStorage.setItem('jmm.cam', side); try { await open(); } catch (e) { say(camMsg(e)); } } };
    }
  };
})();
