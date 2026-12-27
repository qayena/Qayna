    const $ = id => document.getElementById(id);
    const cv = $('preview-canvas'), g = cv.getContext('2d');
    const vid = $('source-video'), au = $('source-audio');
    let W = 1080, H = 1920; cv.width = W; cv.height = H;

    const RATE = 48000, N = 2048;
    let mode = 'none'; // 'video' | 'audio' | 'none'
    let buf = null, mono = null, bgImg = null, logoImg = null;
    let tpl = 'news', tapN = 0, isExporting = false;
    let trimStart = 0, trimEnd = 0, bri = 100, con = 100, sat = 100;
    let showLogo = true, logoSize = 0.2;
    const defaultLogo = new Image();
    defaultLogo.onload = () => { if (!logoImg) logoImg = defaultLogo; };
    defaultLogo.src = DEFAULT_LOGO;

    const pos = { x: 0.82, y: 0.135 };
    const ring = { x: 0.5, y: 0.45 };
    const card = { x: 0.5, y: 0.80 };

    const T = (x, y, size, font, fill, box = '') => ({
      x, y, size, font, fill, box, align: 'center', lh: 1.5, sh: 16, shc: '#000000'
    });
    const st = {
      head: T(0.5, 0.08, 40, 'Cairo', '#111111', '#ffffff'),
      title: T(0.5, 0.24, 72, 'Cairo', '#ffffff', ''),
      sub: T(0.5, 0.32, 42, 'Aref Ruqaa', '#e3cd4f', ''),
      ly: T(0.5, 0.82, 52, 'Cairo', '#ffffff', '#000000'),
      foot: T(0.5, 0.93, 30, 'Inter', '#dddddd', '')
    };

    const news = {
      head: T(0.095, 0.113, 40, 'Tajawal', '#ffffff'),
      title: T(0.905, 0.245, 62, 'Noto Naskh Arabic', '#111111', '#f7f7f7'),
      foot: T(0.095, 0.965, 28, 'Tajawal', '#ffffff')
    };

    // News card: location and date, stepped headline box, source line
    function drawNews() {
      const u = Math.min(W, H) / 1080;
      const line = (str, o, y, size, weight) => {
        g.font = `${weight} ${size}px "${o.font}", Cairo, sans-serif`;
        g.fillStyle = o.fill; g.shadowColor = o.shc; g.shadowBlur = o.sh;
        g.fillText(str, o.x * W, y);
      };
      g.save();
      g.textBaseline = 'middle'; g.direction = 'rtl'; g.textAlign = 'left';
      const h = news.head, hs = h.size * u;
      line($('txt-head').value, h, h.y * H, hs, 700);
      line($('txt-sub').value, h, h.y * H + hs * 1.5, hs * 0.95, 400);
      line($('txt-foot').value, news.foot, news.foot.y * H, news.foot.size * u, 400);

      const o = news.title, size = o.size * u, pad = size * 0.6, rows = [];
      g.font = `700 ${size}px "${o.font}", serif`; g.textAlign = 'right'; g.shadowColor = 'transparent';
      for (const para of $('txt-title').value.split('\n')) {
        let row = '';
        for (const w of para.split(' ')) {
          const next = row ? row + ' ' + w : w;
          if (row && g.measureText(next).width > W * (W > H ? 0.55 : 0.72)) { rows.push(row); row = w; }
          else row = next;
        }
        if (row) rows.push(row);
      }
      const step = size * o.lh, right = o.x * W, top = o.y * H;
      if (o.box) {
        g.fillStyle = o.box;
        rows.forEach((r, i) => {
          const bw = g.measureText(r).width + pad * 2;
          g.fillRect(right - bw, top + i * step - (i ? 1 : pad * 0.35), bw, step + (i ? 1 : pad * 0.35) + (i === rows.length - 1 ? pad * 0.35 : 0));
        });
      }
      g.fillStyle = o.fill;
      rows.forEach((r, i) => g.fillText(r, right - pad, top + (i + 0.5) * step));
      g.restore();
    }

    const activeMedia = () => (mode === 'video' ? vid : au);
    const toast = msg => {
      const t = $('toast'); t.textContent = msg; t.classList.add('show');
      clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('show'), 2600);
    };
    const fmtTime = s => {
      if (!isFinite(s) || s < 0) return '00:00';
      return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.floor(s % 60)).padStart(2, '0');
    };
    const rnd = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };

    // Parse [mm:ss] timed cues
    function getCues(dur) {
      const rows = $('ly-input').value.split('\n').map(s => s.trim()).filter(Boolean);
      const re = /^\[(\d+):(\d+(?:\.\d+)?)\]\s*(.*)$/;
      if (rows.some(r => re.test(r))) {
        return rows.map(r => r.match(re)).filter(Boolean)
          .map(m => ({ t: +m[1] * 60 + +m[2], s: m[3] }))
          .sort((a, b) => a.t - b.t);
      }
      return rows.map((s, i) => ({ t: i * dur / Math.max(1, rows.length), s }));
    }

    // Radix-2 FFT Spectrum Analyzer (from Qayna)
    function spectrum(t) {
      if (!mono) return Array.from({ length: 48 }, (_, k) => 0.25 + 0.2 * Math.sin(k * 0.55 + t * 2.5));
      const re = new Float32Array(N), im = new Float32Array(N), o = Math.floor(t * RATE) - N / 2;
      for (let i = 0; i < N; i++) {
        let j = 0; for (let b = 0; b < 11; b++) j |= ((i >> b) & 1) << (10 - b);
        re[j] = (mono[o + i] || 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / N));
      }
      for (let s = 2; s <= N; s *= 2) {
        const a = -2 * Math.PI / s;
        for (let k = 0; k < s / 2; k++) {
          const c = Math.cos(a * k), d = Math.sin(a * k);
          for (let i = k; i < N; i += s) {
            const j = i + s / 2, x = re[j] * c - im[j] * d, y = re[j] * d + im[j] * c;
            re[j] = re[i] - x; im[j] = im[i] - y; im[i] += y; re[i] += x;
          }
        }
      }
      const out = [];
      for (let i = 0; i < 48; i++) {
        const lo = Math.floor(2 * Math.pow(200, i / 48));
        const hi = Math.max(lo + 1, Math.floor(2 * Math.pow(200, (i + 1) / 48)));
        let m = 0; for (let k = lo; k < hi; k++) m = Math.max(m, Math.hypot(re[k], im[k]));
        out.push(Math.max(0, Math.min(1, (20 * Math.log10(m / N * 4 + 1e-6) + 55) / 50)));
      }
      return out;
    }

    function rr(x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }

    function drawBlock(str, o, alpha = 1) {
      if (!str || !str.trim()) return;
      g.save();
      g.globalAlpha = alpha;
      g.font = `700 ${o.size}px "${o.font}", Cairo, sans-serif`;
      g.textAlign = o.align; g.textBaseline = 'middle';
      g.direction = /[\u0600-\u06FF]/.test(str) ? 'rtl' : 'ltr';
      const rows = [], max = W * (W > H ? 0.65 : 0.86);
      for (const para of str.split('\n')) {
        let line = '';
        for (const w of para.split(' ')) {
          const n = line ? line + ' ' + w : w;
          if (line && g.measureText(n).width > max) { rows.push(line); line = w; }
          else line = n;
        }
        rows.push(line);
      }
      const step = o.size * o.lh, x = o.x * W;
      if (o.box) {
        const bw = Math.max(...rows.map(r => g.measureText(r).width)) + o.size * 1.1;
        const bh = rows.length * step + o.size * 0.6;
        const by = o.y * H - bh / 2;
        g.save();
        g.shadowColor = 'rgba(0,0,0,0.22)'; g.shadowBlur = 24; g.shadowOffsetY = 8;
        g.fillStyle = o.box === '#000000' ? 'rgba(0,0,0,0.78)' : o.box === '#ffffff' ? 'rgba(255,255,255,0.92)' : o.box;
        rr(x - bw / 2, by, bw, bh, 26); g.fill();
        g.restore();
      }
      rows.forEach((r, i) => {
        const y = o.y * H + (i - (rows.length - 1) / 2) * step;
        g.fillStyle = o.fill;
        g.shadowColor = o.box ? 'transparent' : o.shc;
        g.shadowBlur = o.box ? 0 : o.sh;
        g.fillText(r, x, y);
      });
      g.restore();
    }

    function drawWave(v) {
      const kind = $('wave-style').value;
      if (kind === 'none' || kind === 'ring') return;
      const all = v.slice().reverse().concat(v), span = W * 0.68, x0 = (W - span) / 2;
      const y = H * (+$('wave-y').value / 100), step = span / all.length;
      g.fillStyle = g.strokeStyle = $('wave-color').value;
      if (kind === 'bars') all.forEach((a, k) => { const h = 6 + a * 160; g.fillRect(x0 + k * step + step * 0.2, y - h / 2, step * 0.6, h); });
      if (kind === 'dots') all.forEach((a, k) => { for (let j = 0; j <= a * 7; j++) { g.beginPath(); g.arc(x0 + k * step, y - j * 16, 4, 0, 7); g.fill(); } });
      if (kind === 'line' || kind === 'base') {
        const yy = kind === 'base' ? H - 22 : y, amp = kind === 'base' ? 28 : 100;
        g.lineWidth = 3; g.beginPath(); g.moveTo(0, yy);
        all.forEach((a, k) => g.lineTo((kind === 'base' ? 0 : x0) + k * (kind === 'base' ? W / all.length : step), yy + (k % 2 ? 1 : -1) * a * amp));
        g.lineTo(W, yy); g.stroke();
      }
    }

    function drawCircle(v) {
      const R = +$('ring-r').value, sq = +$('ring-w').value, dir = +$('ring-dir').value;
      const all = v.concat(v.slice().reverse());
      g.save();
      g.translate(ring.x * W, ring.y * H);
      g.rotate(+$('ring-t').value * Math.PI / 180);
      g.scale(sq, 1);
      g.strokeStyle = $('wave-color').value; g.lineWidth = 3;
      g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke();
      for (let k = 0; k < 288; k++) {
        const a = k / 288 * Math.PI * 2;
        const h = 4 + all[Math.floor(k / 3)] * (0.35 + 0.65 * rnd(k)) * R * 0.36 * dir;
        g.beginPath(); g.moveTo(Math.cos(a) * R, Math.sin(a) * R); g.lineTo(Math.cos(a) * (R + h), Math.sin(a) * (R + h)); g.stroke();
      }
      g.restore();
    }

    function drawFX(t) {
      const f = $('fx-select').value; if (!f) return;
      g.save(); g.fillStyle = g.strokeStyle = '#fff';
      if (f === 'stars' || f === 'dust') {
        const dust = f === 'dust';
        for (let i = 0; i < (dust ? 70 : 150); i++) {
          const x = (rnd(i) * W + t * (dust ? 8 + rnd(i + 1) * 14 : 4 + rnd(i + 1) * 8)) % W;
          const y = ((rnd(i + 2) * H - (dust ? t * (10 + rnd(i + 3) * 20) : 0)) % H + H) % H;
          g.globalAlpha = (dust ? 0.38 : 0.8) * (0.5 + 0.5 * Math.sin(t * (1 + rnd(i + 4)) + i));
          g.fillStyle = dust ? '#f1dc8a' : '#fff';
          g.beginPath(); g.arc(x, y, 1 + rnd(i + 5) * (dust ? 3.2 : 1.8), 0, 7); g.fill();
        }
      }
      if (f === 'birds') {
        for (let i = 0; i < 7; i++) {
          const x = (t * (70 + i * 6) + rnd(i) * 600) % (W + 300) - 150;
          const y = 130 + rnd(i + 9) * 260 + Math.sin(t + i) * 20;
          const w = 14 + rnd(i + 3) * 14, flap = Math.sin(t * 7 + i * 2) * w * 0.6;
          g.lineWidth = 3; g.globalAlpha = 0.7;
          g.beginPath(); g.moveTo(x - w, y - flap); g.quadraticCurveTo(x - w / 2, y - w / 2, x, y); g.quadraticCurveTo(x + w / 2, y - w / 2, x + w, y - flap); g.stroke();
        }
      }
      if (f === 'glow') {
        const r = g.createRadialGradient(W * ring.x, H * ring.y, 0, W * ring.x, H * ring.y, 600);
        r.addColorStop(0, `rgba(227,190,70,${0.18 + 0.12 * Math.sin(t * 1.5)})`);
        r.addColorStop(1, 'rgba(227,190,70,0)');
        g.fillStyle = r; g.fillRect(0, 0, W, H);
      }
      g.restore();
    }

    function drawGlassPlayer(t) {
      const w = Math.min(780, W * 0.88), h = 180, x = card.x * W - w / 2, y = card.y * H - h / 2;
      const dur = buf ? buf.duration : (vid.duration || 60);
      g.save(); rr(x, y, w, h, h / 2); g.clip();
      g.fillStyle = 'rgba(35,30,32,0.62)'; g.fillRect(x, y, w, h); g.restore();
      g.save(); g.strokeStyle = 'rgba(255,255,255,0.28)'; g.lineWidth = 2; rr(x, y, w, h, h / 2); g.stroke();
      const cx = x + 90, cy = y + 90, cover = logoImg || bgImg;
      g.save(); g.translate(cx, cy); g.rotate(t * 0.8); g.beginPath(); g.arc(0, 0, 68, 0, 7); g.clip();
      g.fillStyle = '#0a4636'; g.fillRect(-70, -70, 140, 140);
      if (cover) { const k = Math.max(140 / cover.width, 140 / cover.height); g.drawImage(cover, -cover.width * k / 2, -cover.height * k / 2, cover.width * k, cover.height * k); }
      g.fillStyle = '#151010'; g.beginPath(); g.arc(0, 0, 12, 0, 7); g.fill(); g.restore();
      const tx = x + 185, tw = w - 250; g.textAlign = 'left'; g.textBaseline = 'middle'; g.direction = 'rtl';
      g.fillStyle = '#fff'; g.font = '700 28px Cairo'; g.fillText($('txt-title').value.split('\n')[0], tx, y + 52, tw);
      g.fillStyle = '#cfc8c6'; g.font = '600 22px Cairo'; g.fillText($('txt-sub').value, tx, y + 90, tw);
      g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(tx, y + 120, tw, 5);
      g.fillStyle = '#fff'; g.fillRect(tx, y + 120, tw * (dur ? Math.min(1, t / dur) : 0.35), 5);
      g.direction = 'ltr'; g.fillStyle = '#cfc8c6'; g.font = '600 18px Inter'; g.fillText(fmtTime(t) + ' / ' + fmtTime(dur), tx, y + 148);
      g.restore();
    }

    function drawQaynaTpl(t) {
      const bh = Math.min(H, W * 0.5625), by = (H - bh) / 2;
      const grad = (y0, y1, stops) => { const r = g.createLinearGradient(0, y0, 0, y1); stops.forEach(([p, c]) => r.addColorStop(p, c)); g.fillStyle = r; g.fillRect(0, y0, W, y1 - y0); };
      grad(0, H, [[0, '#000'], [0.33, '#06251b'], [0.67, '#06251b'], [1, '#000']]);
      grad(by, by + bh, [[0, '#0a4636'], [1, '#080a09']]);
      const side = bh * 0.505, sx = (W - side) / 2, sy = by + bh * 0.135;
      if (logoImg) {
        const k = Math.min(side / logoImg.width, side / logoImg.height), w = logoImg.width * k, h = logoImg.height * k;
        g.drawImage(logoImg, (W - w) / 2, sy + (side - h) / 2, w, h);
      } else {
        g.save(); g.fillStyle = '#10b491'; g.fillRect(sx, sy, side, side);
        g.fillStyle = '#000'; g.font = `800 ${side * 0.24}px Cairo, sans-serif`;
        g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('قينة', W / 2, sy + side / 2); g.restore();
      }
      const n = Math.round(W / 16), step = W / n, cy = by + bh * 0.8; g.fillStyle = '#fff';
      for (let i = 0; i < n; i++) {
        let a = 0.15 + 0.1 * Math.sin(i * 0.35 + t * 3);
        if (mono && buf) {
          const c = Math.floor((t + (i - n / 2) * 0.025) * RATE);
          let sum = 0; for (let j = c; j < c + 400; j += 4) sum += (mono[j] || 0) ** 2;
          a = Math.sqrt(sum / 100);
        }
        const h = 6 + Math.min(1, a * 3.5) * bh * 0.09;
        rr(i * step + step * 0.2, cy - h / 2, step * 0.55, h, step * 0.3); g.fill();
      }
    }

    function drawLogo() {
      if (!showLogo || tpl === 'qayna') return;
      const cx = pos.x * W, cy = pos.y * H;
      if (logoImg) {
        const w = W * logoSize, h = w * (logoImg.height / logoImg.width);
        g.drawImage(logoImg, cx - w / 2, cy - h / 2, w, h);
      } else {
        const bw = W * logoSize * 1.35, bh = bw * 0.42;
        g.save();
        g.shadowColor = 'rgba(0,0,0,0.25)'; g.shadowBlur = 18;
        g.fillStyle = 'rgba(255,255,255,0.92)';
        rr(cx - bw / 2, cy - bh / 2, bw, bh, bh / 2); g.fill();
        g.restore();
        g.fillStyle = '#1d1d1f'; g.font = `800 ${Math.round(bh * 0.56)}px Cairo, sans-serif`;
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText('راووق', cx, cy + 2);
      }
    }

    function draw(t, at = t) {
      if (tpl === 'qayna') {
        drawQaynaTpl(t);
        drawBlock($('txt-title').value, { ...st.title, y: Math.min(st.title.y, 0.12) });
        const q = getCues(buf ? buf.duration : 60); let i = -1; while (i + 1 < q.length && q[i + 1].t <= t) i++;
        if (i >= 0) drawBlock(q[i].s, st.ly, 1);
        return;
      }
      g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
      const m = $('bg-motion').value, c = (1 - Math.cos(at * Math.PI / 20)) / 2;
      const z = m === 'in' ? 1 + 0.08 * c : m === 'out' ? 1.08 - 0.08 * c : m === 'pan' ? 1.1 : 1;
      const dx = m === 'pan' ? Math.sin(at * Math.PI / 20) * W * 0.04 : 0;

      g.save();
      g.filter = `brightness(${bri}%) contrast(${con}%) saturate(${sat}%)`;
      g.translate(W / 2 + dx, H / 2); g.scale(z, z); g.translate(-W / 2, -H / 2);
      if (mode === 'video' && vid.videoWidth > 0) {
        const k = Math.max(W / vid.videoWidth, H / vid.videoHeight);
        g.drawImage(vid, (W - vid.videoWidth * k) / 2, (H - vid.videoHeight * k) / 2, vid.videoWidth * k, vid.videoHeight * k);
      } else if (bgImg) {
        const k = Math.max(W / bgImg.width, H / bgImg.height);
        g.drawImage(bgImg, (W - bgImg.width * k) / 2, (H - bgImg.height * k) / 2, bgImg.width * k, bgImg.height * k);
      } else {
        const r = g.createRadialGradient(W * 0.5, H * 0.42, 0, W * 0.5, H * 0.42, W * 0.8);
        r.addColorStop(0, '#2c353d'); r.addColorStop(1, '#090b0d');
        g.fillStyle = r; g.fillRect(0, 0, W, H);
      }
      g.restore();

      g.fillStyle = `rgba(0,0,0,${+$('bg-dim').value / 100})`;
      g.fillRect(0, 0, W, H);

      const v = spectrum(t);
      if ($('wave-style').value === 'ring') drawCircle(v);
      drawFX(at);
      drawWave(v);

      if (tpl === 'news') drawNews();
      else for (const k of tpl === 'glass' ? ['title'] : ['head', 'title', 'sub', 'foot']) {
        drawBlock($(`txt-${k}`).value, st[k]);
      }
      if (tpl === 'glass') drawGlassPlayer(t);

      const q = getCues(buf ? buf.duration : (vid.duration || 60));
      let i = -1; while (i + 1 < q.length && q[i + 1].t <= t) i++;
      if (i >= 0) drawBlock(q[i].s, st.ly, 1);

      drawLogo();
    }

    