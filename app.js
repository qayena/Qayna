(function loop(now = 0) {
      const m = activeMedia();
      const t = (mode !== 'none' && isFinite(m.currentTime)) ? m.currentTime : 0.2;
      if (mode !== 'none' && trimEnd > trimStart && t >= trimEnd && !m.paused) {
        if (isExporting) m.pause(); else m.currentTime = trimStart;
      }
      if (mode !== 'none' && !m.paused) {
        $('seek-bar').value = t;
        $('time-current').textContent = fmtTime(t);
      }
      draw(t, (mode !== 'none' && !m.paused) ? t : now / 1000);
      requestAnimationFrame(loop);
    })();

    // UI Tabs
    document.querySelectorAll('.tab-btn').forEach(b => b.onclick = () => {
      document.querySelectorAll('.tab-btn').forEach(x => { x.classList.remove('bg-[#0a84ff]', 'text-white'); x.classList.add('text-[#98989d]'); });
      b.classList.add('bg-[#0a84ff]', 'text-white'); b.classList.remove('text-[#98989d]');
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.add('hidden'));
      $(`tab-${b.dataset.tab}`).classList.remove('hidden');
    });

    // Aspect ratios
    document.querySelectorAll('.aspect-btn').forEach(b => b.onclick = () => {
      document.querySelectorAll('.aspect-btn').forEach(x => { x.classList.remove('bg-[#0a84ff]', 'text-white'); x.classList.add('text-[#98989d]'); });
      b.classList.add('bg-[#0a84ff]', 'text-white'); b.classList.remove('text-[#98989d]');
      const r = b.dataset.aspect, w = $('canvas-wrapper');
      w.classList.remove('aspect-[9/16]', 'aspect-[4/5]', 'aspect-square', 'aspect-video', 'max-w-[340px]', 'max-w-[400px]', 'max-w-[440px]', 'max-w-[640px]');
      if (r === '9:16') { W = 1080; H = 1920; w.classList.add('aspect-[9/16]', 'max-w-[340px]'); }
      else if (r === '4:5') { W = 1080; H = 1350; w.classList.add('aspect-[4/5]', 'max-w-[400px]'); }
      else if (r === '1:1') { W = 1080; H = 1080; w.classList.add('aspect-square', 'max-w-[440px]'); }
      else { W = 1920; H = 1080; w.classList.add('aspect-video', 'max-w-[640px]'); }
      cv.width = W; cv.height = H; toast(`تم تغيير المقاس إلى ${r}`);
    });

    // Template switcher
    document.querySelectorAll('.tpl-btn').forEach(b => b.onclick = () => {
      document.querySelectorAll('.tpl-btn').forEach(x => { x.className = 'tpl-btn btn-pill-outline text-xs py-2.5'; });
      b.className = 'tpl-btn btn-pill-solid text-xs py-2.5';
      tpl = b.dataset.tpl;
      Object.assign(pos, tpl === 'news' ? { x: 0.82, y: 0.135 } : { x: 0.5, y: 0.11 });
      if (tpl === 'news') { st.ly.box = '#000000'; st.ly.fill = '#ffffff'; st.ly.y = 0.82; $('wave-style').value = 'none'; }
      if (tpl === 'fartana') { st.ly.box = '#ffffff'; st.ly.fill = '#1d1d1f'; st.ly.y = 0.74; $('wave-style').value = 'none'; }
      if (tpl === 'glass') { st.ly.box = ''; st.ly.fill = '#ffffff'; st.ly.y = 0.62; $('wave-style').value = 'none'; }
      if (tpl === 'qayna') { st.ly.box = ''; st.ly.fill = '#ffffff'; st.ly.y = 0.88; }
      if (tpl === 'classic') { st.ly.box = ''; st.ly.fill = '#ffffff'; st.ly.y = 0.82; $('wave-style').value = 'ring'; }
      syncStyleUI(); toast(`تم تطبيق قالب: ${b.textContent}`);
    });

    // Media Uploads
    $('video-upload').onchange = e => {
      const f = e.target.files[0]; if (!f) return;
      au.pause(); vid.src = URL.createObjectURL(f); vid.load();
      vid.onloadedmetadata = () => {
        mode = 'video'; $('seek-bar').max = vid.duration; $('time-duration').textContent = fmtTime(vid.duration);
        trimStart = 0; trimEnd = vid.duration; $('trim-start').value = 0; $('trim-end').value = vid.duration.toFixed(1);
        $('status-bar').textContent = `تم تحميل الفيديو: ${f.name}`; toast('تم تحميل الفيديو');
      };
    };

    $('audio-upload').onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      vid.pause(); $('status-bar').textContent = 'جارٍ تحليل الصوت وبناء الموجة…';
      try {
        const b = await new OfflineAudioContext(2, 1, RATE).decodeAudioData(await f.arrayBuffer());
        buf = b; const l = b.getChannelData(0), r = b.getChannelData(b.numberOfChannels > 1 ? 1 : 0);
        mono = l.map((s, i) => (s + r[i]) / 2);
        au.src = URL.createObjectURL(f); au.load(); mode = 'audio';
        $('seek-bar').max = b.duration; $('time-duration').textContent = fmtTime(b.duration);
        trimStart = 0; trimEnd = b.duration; $('trim-start').value = 0; $('trim-end').value = b.duration.toFixed(1);
        $('status-bar').textContent = `جاهز — الصوت: ${f.name}`; toast('تم تحليل الصوت للموجة التفاعلية');
      } catch { toast('تعذر قراءة الملف الصوتي'); }
    };

    $('bg-upload').onchange = e => { const f = e.target.files[0]; if (!f) return; createImageBitmap(f).then(b => { bgImg = b; toast('تم تحديث الخلفية'); }); };
    $('btn-clear-bg').onclick = () => { bgImg = null; toast('تمت إزالة الخلفية'); };
    $('logo-upload').onchange = e => { const f = e.target.files[0]; if (!f) return; createImageBitmap(f).then(b => { logoImg = b; toast('تم تحديث الشعار'); }); };
    $('btn-reset-logo').onclick = () => { logoImg = defaultLogo; Object.assign(pos, tpl === 'news' ? { x: 0.82, y: 0.135 } : { x: 0.5, y: 0.11 }); toast('إعادة ضبط الشعار'); };
    $('toggle-logo').onchange = e => showLogo = e.target.checked;
    $('logo-size').oninput = e => { logoSize = +e.target.value / 100; $('val-logo-size').textContent = e.target.value + '%'; };
    $('bg-dim').oninput = e => $('val-dim').textContent = e.target.value + '%';

    // Playback
    $('btn-play').onclick = () => {
      if (mode === 'none') return toast('ارفع فيديو أو ملف MP3 أولاً');
      const m = activeMedia();
      if (m.paused) { m.play(); $('icon-play').classList.add('hidden'); $('icon-pause').classList.remove('hidden'); }
      else { m.pause(); $('icon-play').classList.remove('hidden'); $('icon-pause').classList.add('hidden'); }
    };
    $('seek-bar').oninput = () => { if (mode === 'none') return; activeMedia().currentTime = +$('seek-bar').value; $('time-current').textContent = fmtTime(activeMedia().currentTime); };

    // Live Tap Sync
    $('btn-tap-sync').onclick = () => {
      const rows = $('ly-input').value.split('\n').filter(s => s.trim());
      if (!rows.length) return toast('اكتب الأسطر أولاً');
      if (tapN >= rows.length) tapN = 0;
      const t = activeMedia().currentTime || 0, mm = String(Math.floor(t / 60)).padStart(2, '0'), ss = (t % 60).toFixed(2).padStart(5, '0');
      rows[tapN] = `[${mm}:${ss}] ${rows[tapN].replace(/^\[[\d:.]+\]\s*/, '')}`;
      $('ly-input').value = rows.join('\n'); tapN++;
      toast(`تم توقيت السطر ${tapN} عند ${mm}:${ss}`);
    };

    // Wave UI labels
    $('wave-y').oninput = e => $('val-wy').textContent = e.target.value + '%';
    $('ring-r').oninput = e => $('val-rr').textContent = e.target.value;
    $('ring-w').oninput = e => $('val-rw').textContent = (+e.target.value).toFixed(2);
    $('ring-t').oninput = e => $('val-rt').textContent = e.target.value + '°';

    // Style Target & Controls
    const curStyle = () => (tpl === 'news' && news[$('target-el').value]) || st[$('target-el').value];
    function syncStyleUI() {
      const o = curStyle(); $('text-style-controls').style.display = o ? 'block' : 'none';
      if (!o) return;
      $('st-font').value = o.font; $('st-fill').value = o.fill; $('st-shc').value = o.shc;
      $('st-box').value = o.box; $('st-size').value = o.size; $('val-st-size').textContent = o.size + 'px';
      $('st-sh').value = o.sh; $('val-st-sh').textContent = o.sh; $('st-lh').value = o.lh; $('val-st-lh').textContent = o.lh;
    }
    $('target-el').onchange = syncStyleUI; syncStyleUI();
    $('st-font').onchange = e => { if (curStyle()) curStyle().font = e.target.value; };
    $('st-fill').oninput = e => { if (curStyle()) curStyle().fill = e.target.value; };
    $('st-shc').oninput = e => { if (curStyle()) curStyle().shc = e.target.value; };
    $('st-box').onchange = e => { if (curStyle()) curStyle().box = e.target.value; };
    $('st-size').oninput = e => { if (curStyle()) { curStyle().size = +e.target.value; $('val-st-size').textContent = e.target.value + 'px'; } };
    $('st-sh').oninput = e => { if (curStyle()) { curStyle().sh = +e.target.value; $('val-st-sh').textContent = e.target.value; } };
    $('st-lh').oninput = e => { if (curStyle()) { curStyle().lh = +e.target.value; $('val-st-lh').textContent = e.target.value; } };

    $('font-upload').onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      try {
        const n = 'Custom_' + f.name.replace(/[^\w]/g, ''), face = new FontFace(n, await f.arrayBuffer());
        await face.load(); document.fonts.add(face);
        $('st-font').add(new Option(f.name, n)); $('st-font').value = n;
        if (curStyle()) curStyle().font = n; toast('تم إضافة الخط المخصص');
      } catch { toast('تعذر قراءة ملف الخط'); }
    };

    // Trim, Speed, Filters
    $('trim-start').oninput = e => trimStart = Math.max(0, +e.target.value || 0);
    $('trim-end').oninput = e => trimEnd = Math.max(0, +e.target.value || 0);
    $('playback-speed').oninput = e => { vid.playbackRate = au.playbackRate = +e.target.value; $('val-speed').textContent = (+e.target.value).toFixed(1) + 'x'; };
    $('media-vol').oninput = e => { vid.volume = au.volume = +e.target.value / 100; $('val-vol').textContent = e.target.value + '%'; };
    $('f-bri').oninput = e => { bri = +e.target.value; $('val-bri').textContent = bri + '%'; };
    $('f-con').oninput = e => { con = +e.target.value; $('val-con').textContent = con + '%'; };
    $('f-sat').oninput = e => { sat = +e.target.value; $('val-sat').textContent = sat + '%'; };
    window.setFilter = p => {
      if (p === 'none') { bri = 100; con = 100; sat = 100; }
      else if (p === 'cinematic') { bri = 96; con = 118; sat = 88; }
      else if (p === 'warm') { bri = 105; con = 106; sat = 122; }
      else if (p === 'cool') { bri = 102; con = 110; sat = 82; }
      else if (p === 'bw') { bri = 102; con = 122; sat = 0; }
      else if (p === 'vivid') { bri = 104; con = 112; sat = 148; }
      $('f-bri').value = bri; $('val-bri').textContent = bri + '%';
      $('f-con').value = con; $('val-con').textContent = con + '%';
      $('f-sat').value = sat; $('val-sat').textContent = sat + '%';
    };

    // Canvas Drag-to-Position
    let dragging = false;
    const moveTarget = e => {
      const r = cv.getBoundingClientRect(), k = $('target-el').value;
      const o = k === 'logo' ? pos : k === 'ring' ? ring : k === 'card' ? card : (tpl === 'news' && news[k]) || st[k];
      if (!o) return;
      o.x = Math.max(0.05, Math.min(0.95, (e.clientX - r.left) / r.width));
      o.y = Math.max(0.05, Math.min(0.95, (e.clientY - r.top) / r.height));
    };
    cv.onpointerdown = e => { dragging = true; cv.setPointerCapture(e.pointerId); moveTarget(e); };
    cv.onpointermove = e => { if (dragging) moveTarget(e); };
    cv.onpointerup = cv.onpointercancel = () => dragging = false;

    // Export WebM
    $('btn-export').onclick = () => {
      if (mode === 'none') return toast('ارفع فيديو أو صوت MP3 أولاً للتصدير');
      if (isExporting) return;
      try {
        const stream = cv.captureStream(30), rec = new MediaRecorder(stream, { mimeType: 'video/webm' }), chunks = [];
        rec.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data); };
        rec.onstop = () => {
          isExporting = false;
          const url = URL.createObjectURL(new Blob(chunks, { type: 'video/webm' }));
          const a = document.createElement('a'); a.href = url; a.download = `qayna-${Date.now()}.webm`; a.click();
          toast('اكتمل التصدير وتم تحميل الفيديو!');
        };
        isExporting = true;
        const m = activeMedia(); m.currentTime = trimStart || 0;
        rec.start(); m.play();
        toast('جارٍ التصدير… انتظر حتى نهاية المقطع');
        m.onended = () => { if (isExporting) rec.stop(); };
        const chk = setInterval(() => {
          if (!isExporting) return clearInterval(chk);
          if (trimEnd > trimStart && m.currentTime >= trimEnd) { clearInterval(chk); m.pause(); rec.stop(); }
        }, 120);
      } catch { toast('المتصفح لا يدعم التسجيل المباشر'); }
    };
  