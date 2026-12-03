/* Lightweight 2D office desk for mobile. No Three.js, no GSAP, no Lenis.
   Desk + five objects in a clear lower band — never under hero CTAs or through type. */

const INK = '#070c16';

export function initMobileStage(canvas) {
  canvas.hidden = false;
  canvas.classList.add('stage-2d');
  const ctx = canvas.getContext('2d', { alpha: false, desynchronized: true });
  if (!ctx) return { setTicket() {}, dispose() {} };

  const dprCap = window.devicePixelRatio > 2 ? 1.25 : Math.min(window.devicePixelRatio || 1, 1.5);
  let w = 0, h = 0, running = true, paused = false, ticket = null;
  let px = 0, py = 0;
  let tx = 0, ty = 0;
  let camZ = 0;
  let idleTimer = null;
  let stationName = 'hero';
  const dust = Array.from({ length: 28 }, () => ({
    x: Math.random(),
    y: Math.random(),
    z: Math.random(),
    s: 0.6 + Math.random() * 1.2
  }));

  function resize() {
    const cssW = canvas.clientWidth || window.innerWidth;
    const cssH = canvas.clientHeight || window.innerHeight;
    const dpr = dprCap;
    w = Math.max(1, Math.round(cssW * dpr));
    h = Math.max(1, Math.round(cssH * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  }

  window.addEventListener('pointermove', (e) => {
    tx = (e.clientX / window.innerWidth) * 2 - 1;
    ty = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  const stations = document.querySelectorAll('[data-station]');

  function pageState() {
    const mid = window.innerHeight * 0.45;
    let from = 0;
    stations.forEach((s, i) => {
      if (s.getBoundingClientRect().top <= mid) from = i;
    });
    const a = stations[from];
    const name = a?.dataset.station || 'hero';
    stationName = name;
    const ar = a.getBoundingClientRect();
    const t = Math.min(Math.max((-ar.top + mid) / (a.offsetHeight || 1), 0), 1);
    const demo = document.getElementById('demo');
    let ticketTravel = 0;
    if (demo) {
      const r = demo.getBoundingClientRect();
      const span = r.height + window.innerHeight * 0.5;
      ticketTravel = Math.min(Math.max((window.innerHeight * 0.7 - r.top) / span, 0), 1);
    }
    const maxY = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const scrollP = Math.min(Math.max(window.scrollY / maxY, 0), 1);
    return { name, t, ticketTravel, scrollP };
  }

  function project(x, y, z, vpX, vpY, focal) {
    const zz = z + 0.001;
    const s = focal / zz;
    return [vpX + x * s, vpY + y * s, s];
  }

  function roundRect(ctx, x, y, rw, rh, r) {
    const rad = Math.min(r, rw / 2, rh / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + rw, y, x + rw, y + rh, rad);
    ctx.arcTo(x + rw, y + rh, x, y + rh, rad);
    ctx.arcTo(x, y + rh, x, y, rad);
    ctx.arcTo(x, y, x + rw, y, rad);
    ctx.closePath();
  }

  function drawTicket(ctx, x, y, s, data, dpr) {
    const tw = 168 * dpr * Math.min(s, 1.15);
    const th = 88 * dpr * Math.min(s, 1.15);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.08);
    roundRect(ctx, -tw / 2, -th / 2, tw, th, 8 * dpr);
    ctx.fillStyle = '#f4f7fc';
    ctx.fill();
    ctx.fillStyle = data.statusColor || '#ffb347';
    roundRect(ctx, -tw / 2 + 8 * dpr, -th / 2 + 8 * dpr, 58 * dpr, 14 * dpr, 5 * dpr);
    ctx.fill();
    ctx.fillStyle = '#0b1424';
    ctx.font = `600 ${9 * dpr}px "IBM Plex Sans", system-ui, sans-serif`;
    ctx.fillText((data.status || '').toString().slice(0, 10), -tw / 2 + 12 * dpr, -th / 2 + 18 * dpr);
    ctx.font = `800 ${12 * dpr}px Syne, system-ui, sans-serif`;
    ctx.fillText((data.title || '').toString().slice(0, 18), -tw / 2 + 8 * dpr, -th / 2 + 40 * dpr);
    ctx.fillStyle = '#0b5fff';
    ctx.font = `700 ${13 * dpr}px Syne, system-ui, sans-serif`;
    ctx.fillText((data.amount || '').toString().slice(0, 12), -tw / 2 + 8 * dpr, th / 2 - 12 * dpr);
    ctx.restore();
  }

  // Title fonts at scale=1 (CSS px). Widths are measured so the row fits 390 with ≥12px side margin.
  const TITLE_FONT = {
    phone: '800 8px Syne, system-ui, sans-serif',
    quote: '800 7px Syne, system-ui, sans-serif',
    schedule: '800 6.5px Syne, system-ui, sans-serif',
    messages: '800 9px Syne, system-ui, sans-serif',
    approve: '800 11px Syne, system-ui, sans-serif'
  };
  const TITLE_PAD = 12; // CSS px horizontal padding inside each card

  function measureRowWidths(measureCtx, dpr) {
    // Fonts are authored in CSS px; measure in bitmap px then convert back to CSS.
    const wOf = (font, text) => {
      measureCtx.font = font.replace(/(\d+(?:\.\d+)?)px/, (_, n) => `${(+n) * dpr}px`);
      return measureCtx.measureText(text).width / dpr;
    };
    return {
      phone: Math.ceil(Math.max(wOf(TITLE_FONT.phone, 'Missed call'), wOf('500 7.5px "IBM Plex Sans", system-ui, sans-serif', 'Shop phone')) + TITLE_PAD),
      quote: Math.ceil(wOf(TITLE_FONT.quote, 'Waiting quote') + TITLE_PAD),
      schedule: Math.ceil(Math.max(
        wOf(TITLE_FONT.schedule, "Today's schedule"),
        wOf('600 7.5px "IBM Plex Sans", system-ui, sans-serif', '11:30 Follow-up')
      ) + TITLE_PAD),
      messages: Math.ceil(Math.max(
        wOf(TITLE_FONT.messages, 'Messages'),
        wOf('500 7px "IBM Plex Sans", system-ui, sans-serif', 'Send the quote?')
      ) + TITLE_PAD),
      approve: Math.ceil(Math.max(
        wOf(TITLE_FONT.approve, 'Approve'),
        wOf('500 7.5px "IBM Plex Sans", system-ui, sans-serif', 'Person decides')
      ) + TITLE_PAD)
    };
  }

  function drawPhone(ctx, x, y, s, dpr, bwCss) {
    const bw = bwCss * dpr * s;
    const bh = 50 * dpr * s;
    ctx.save();
    ctx.translate(x, y);
    roundRect(ctx, -bw / 2, -bh / 2 + 8 * dpr * s, bw, bh, 7 * dpr * s);
    ctx.fillStyle = '#151f32';
    ctx.fill();
    roundRect(ctx, -bw * 0.32, -bh / 2 - 2 * dpr * s, bw * 0.64, 14 * dpr * s, 7 * dpr * s);
    ctx.fillStyle = '#1c273c';
    ctx.fill();
    ctx.fillStyle = '#0a1220';
    roundRect(ctx, -bw / 2 + 5 * dpr * s, -bh / 2 + 14 * dpr * s, bw - 10 * dpr * s, 24 * dpr * s, 4 * dpr * s);
    ctx.fill();
    ctx.fillStyle = '#19a35b';
    ctx.beginPath();
    ctx.arc(0, -bh / 2 + 20 * dpr * s, 4.5 * dpr * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffb347';
    ctx.font = TITLE_FONT.phone.replace(/(\d+(?:\.\d+)?)px/, (_, n) => `${(+n) * dpr * s}px`);
    ctx.textAlign = 'center';
    ctx.fillText('Missed call', 0, -bh / 2 + 36 * dpr * s);
    ctx.fillStyle = '#9aa8c0';
    ctx.font = `500 ${7.5 * dpr * s}px "IBM Plex Sans", system-ui, sans-serif`;
    ctx.fillText('Shop phone', 0, -bh / 2 + 47 * dpr * s);
    ctx.textAlign = 'start';
    ctx.restore();
  }

  function drawQuote(ctx, x, y, s, dpr, bwCss) {
    const pw = bwCss * dpr * s;
    const ph = 66 * dpr * s;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#edf1f8';
    roundRect(ctx, -pw / 2, -ph / 2, pw, ph, 6 * dpr * s);
    ctx.fill();
    ctx.fillStyle = '#ffb347';
    roundRect(ctx, -pw / 2 + 4 * dpr * s, -ph / 2 + 5 * dpr * s, pw - 8 * dpr * s, 16 * dpr * s, 4 * dpr * s);
    ctx.fill();
    ctx.fillStyle = '#0b1424';
    ctx.font = TITLE_FONT.quote.replace(/(\d+(?:\.\d+)?)px/, (_, n) => `${(+n) * dpr * s}px`);
    ctx.textAlign = 'center';
    ctx.fillText('Waiting quote', 0, -ph / 2 + 17 * dpr * s);
    ctx.font = `700 ${10 * dpr * s}px Syne, system-ui, sans-serif`;
    ctx.fillText('Quote', 0, -ph / 2 + 38 * dpr * s);
    ctx.fillStyle = '#5a6a82';
    ctx.font = `500 ${7.5 * dpr * s}px "IBM Plex Sans", system-ui, sans-serif`;
    ctx.fillText('Ready to send', 0, -ph / 2 + 52 * dpr * s);
    ctx.textAlign = 'start';
    ctx.restore();
  }

  function drawSchedule(ctx, x, y, s, dpr, bwCss) {
    const cw = bwCss * dpr * s;
    const ch = 68 * dpr * s;
    ctx.save();
    ctx.translate(x, y);
    roundRect(ctx, -cw / 2, -ch / 2, cw, ch, 7 * dpr * s);
    ctx.fillStyle = '#101b30';
    ctx.fill();
    ctx.fillStyle = '#0b5fff';
    ctx.fillRect(-cw / 2, -ch / 2, cw, 16 * dpr * s);
    ctx.fillStyle = '#fff';
    ctx.font = TITLE_FONT.schedule.replace(/(\d+(?:\.\d+)?)px/, (_, n) => `${(+n) * dpr * s}px`);
    ctx.textAlign = 'center';
    ctx.fillText("Today's schedule", 0, -ch / 2 + 12 * dpr * s);
    ctx.textAlign = 'start';
    const rows = [['9:00', 'Estimate'], ['11:30', 'Follow-up'], ['2:00', 'Site visit']];
    rows.forEach(([time, job], i) => {
      const yy = -ch / 2 + 22 * dpr * s + i * 14 * dpr * s;
      ctx.fillStyle = i === 1 ? 'rgba(255,179,71,0.24)' : 'rgba(11,95,255,0.14)';
      roundRect(ctx, -cw / 2 + 4 * dpr * s, yy, cw - 8 * dpr * s, 12 * dpr * s, 3 * dpr * s);
      ctx.fill();
      ctx.fillStyle = '#e8eefb';
      ctx.font = `600 ${7.5 * dpr * s}px "IBM Plex Sans", system-ui, sans-serif`;
      ctx.fillText(`${time} ${job}`, -cw / 2 + 7 * dpr * s, yy + 9 * dpr * s);
    });
    ctx.restore();
  }

  function drawMessages(ctx, x, y, s, dpr, bwCss) {
    const mw = bwCss * dpr * s;
    const mh = 60 * dpr * s;
    ctx.save();
    ctx.translate(x, y);
    roundRect(ctx, -mw / 2, -mh / 2, mw, mh, 7 * dpr * s);
    ctx.fillStyle = '#101b30';
    ctx.fill();
    ctx.fillStyle = '#e8eefb';
    ctx.font = TITLE_FONT.messages.replace(/(\d+(?:\.\d+)?)px/, (_, n) => `${(+n) * dpr * s}px`);
    ctx.textAlign = 'center';
    ctx.fillText('Messages', 0, -mh / 2 + 16 * dpr * s);
    ctx.fillStyle = '#ffb347';
    ctx.font = `600 ${7.5 * dpr * s}px "IBM Plex Sans", system-ui, sans-serif`;
    ctx.fillText('Waiting', 0, -mh / 2 + 32 * dpr * s);
    ctx.fillStyle = '#9aa8c0';
    ctx.font = `500 ${7 * dpr * s}px "IBM Plex Sans", system-ui, sans-serif`;
    ctx.fillText('Send the quote?', 0, -mh / 2 + 46 * dpr * s);
    ctx.textAlign = 'start';
    ctx.restore();
  }

  function drawApprove(ctx, x, y, s, dpr, bwCss, approved, pulse) {
    const aw = bwCss * dpr * s;
    const ah = 52 * dpr * s;
    const edge = approved ? '#19a35b' : '#ffb347';
    ctx.save();
    ctx.translate(x, y);
    roundRect(ctx, -aw / 2, -ah / 2, aw, ah, 8 * dpr * s);
    ctx.fillStyle = '#101b30';
    ctx.fill();
    ctx.strokeStyle = edge;
    ctx.globalAlpha = 0.75 + pulse * 0.25;
    ctx.lineWidth = 2.2 * dpr * s;
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#e8eefb';
    ctx.font = TITLE_FONT.approve.replace(/(\d+(?:\.\d+)?)px/, (_, n) => `${(+n) * dpr * s}px`);
    ctx.textAlign = 'center';
    ctx.fillText(approved ? 'Approved' : 'Approve', 0, -2 * dpr * s);
    ctx.fillStyle = '#9aa8c0';
    ctx.font = `500 ${7.5 * dpr * s}px "IBM Plex Sans", system-ui, sans-serif`;
    ctx.fillText(approved ? 'Person signed off' : 'Person decides', 0, 14 * dpr * s);
    ctx.textAlign = 'start';
    ctx.restore();
  }

  let last = performance.now();
  function tick(now) {
    if (!running || paused) return;
    requestAnimationFrame(tick);
    if (now - last < 12) return;
    last = now;

    px += (tx - px) * 0.06;
    py += (ty - py) * 0.06;
    const st = pageState();
    const inDemo = st.name === 'demo';
    const deep = ['services', 'crew', 'local', 'how', 'about', 'faq', 'contact'].includes(st.name);
    camZ += 0.0035 + st.scrollP * 0.0018;

    const dpr = w / (canvas.clientWidth || 1);
    const cssH = canvas.clientHeight || window.innerHeight;
    const t = now / 1000;
    const pulse = 0.55 + Math.sin(t * 2.8) * 0.25;
    const approved = inDemo && ticket && String(ticket.status || '').toUpperCase() === 'APPROVED';

    ctx.fillStyle = INK;
    ctx.fillRect(0, 0, w, h);

    // Deep sections (services+): ink only — no desk props through pricing cards
    if (deep) return;

    // Gap between SCROLL hint and Approval Floor intro — the only place labeled props go.
    const hint = document.querySelector('.scroll-hint');
    const intro = document.querySelector('.demo-intro');
    const live = document.querySelector('#demo .demo, #demo-panel');
    const hintR = hint?.getBoundingClientRect();
    const introR = intro?.getBoundingClientRect();
    const liveR = live?.getBoundingClientRect();
    const gapTop = hintR ? hintR.bottom + 10 : cssH;
    const gapBot = introR ? introR.top - 10 : 0;
    const gapH = gapBot - gapTop;
    const inGap = gapH > 88 && gapTop > 36 && gapBot < cssH - 12;

    // Soft stars
    ctx.fillStyle = 'rgba(200,214,240,0.55)';
    for (let i = 0; i < 18; i++) {
      const sx = ((i * 97) % 1000) / 1000 * w;
      const sy = ((i * 53) % 700) / 700 * h * 0.7;
      ctx.globalAlpha = 0.12 + ((i * 13) % 8) / 24;
      ctx.fillRect(sx, sy, dpr, dpr);
    }
    ctx.globalAlpha = 1;

    // Quiet desk wash only inside the gap (or a soft lower band on demo)
    if (inGap) {
      const gy0 = gapTop * dpr;
      const gy1 = gapBot * dpr;
      const floor = ctx.createLinearGradient(0, gy0, 0, gy1);
      floor.addColorStop(0, 'rgba(11,20,36,0)');
      floor.addColorStop(0.2, 'rgba(18,28,44,0.75)');
      floor.addColorStop(0.8, 'rgba(18,28,44,0.75)');
      floor.addColorStop(1, 'rgba(11,20,36,0)');
      ctx.fillStyle = floor;
      ctx.fillRect(0, gy0, w, gy1 - gy0);
      ctx.strokeStyle = 'rgba(11,95,255,0.55)';
      ctx.lineWidth = 2 * dpr;
      ctx.beginPath();
      ctx.moveTo(14 * dpr, (gy0 + gy1) / 2 + 28 * dpr);
      ctx.lineTo(w - 14 * dpr, (gy0 + gy1) / 2 + 22 * dpr);
      ctx.stroke();
    }

    // Five labeled objects: clear row in the SCROLL→Approval Floor gap only.
    // Size from measured title widths so all five fit inside the screen with ≥12px side margin.
    if (inGap) {
      const bob = Math.sin(t * 1.6);
      const rowY = ((gapTop + gapBot) / 2) * dpr + bob * 1.2 * dpr;
      const cssW = canvas.clientWidth || window.innerWidth;
      const side = 14;
      const gapPx = 4;
      const rowW = measureRowWidths(ctx, dpr);
      const widths = [rowW.phone, rowW.quote, rowW.schedule, rowW.messages, rowW.approve];
      const sum = widths.reduce((a, b) => a + b, 0) + gapPx * (widths.length - 1);
      // Fit inside the screen with side margins; tiny safety so edges never kiss the viewport.
      const scale = Math.min(1, (cssW - side * 2) / sum) * 0.98;
      const slots = [
        (x, y, s, bw) => drawPhone(ctx, x, y, s, dpr, bw),
        (x, y, s, bw) => drawQuote(ctx, x, y, s, dpr, bw),
        (x, y, s, bw) => drawSchedule(ctx, x, y, s, dpr, bw),
        (x, y, s, bw) => drawMessages(ctx, x, y, s, dpr, bw),
        (x, y, s, bw) => drawApprove(ctx, x, y, s, dpr, bw, approved, pulse)
      ];
      let cursor = side * dpr;
      slots.forEach((draw, i) => {
        const iw = widths[i] * dpr * scale;
        const x = cursor + iw / 2;
        draw(x, rowY, scale, widths[i]);
        cursor += iw + gapPx * dpr;
      });
    }

    // Ticket only on demo — below the live card, never through intro type / never as edge slivers
    if (ticket && inDemo && liveR && liveR.bottom > 0 && liveR.top < cssH) {
      const travel = 0.12 + st.ticketTravel * 0.72;
      const ky = Math.min(h * 0.92, (liveR.bottom + 28) * dpr);
      const introBottom = introR ? introR.bottom * dpr : 0;
      if (ky > introBottom + 20 * dpr && ky < h - 8 * dpr) {
        ctx.globalAlpha = Math.min(1, 0.35 + st.ticketTravel);
        drawTicket(ctx, w * 0.5, ky, 0.95 + travel * 0.15, ticket, dpr);
        ctx.globalAlpha = 1;
      }
    }
  }

  function resume() {
    if (!paused) return;
    paused = false;
    last = performance.now();
    requestAnimationFrame(tick);
  }

  function pause() {
    paused = true;
  }

  function resetIdleTimer() {
    clearTimeout(idleTimer);
    if (paused) resume();
    idleTimer = setTimeout(pause, 2000);
  }

  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      resume();
      resetIdleTimer();
    } else {
      pause();
    }
  }, { threshold: 0 });
  observer.observe(canvas);

  function onVis() {
    if (document.hidden) {
      pause();
      clearTimeout(idleTimer);
    } else {
      resume();
      resetIdleTimer();
    }
  }
  document.addEventListener('visibilitychange', onVis);

  ['scroll', 'pointermove', 'touchstart', 'keydown'].forEach(evt => {
    window.addEventListener(evt, resetIdleTimer, { passive: true });
  });

  resize();
  window.addEventListener('resize', resize, { passive: true });
  resetIdleTimer();
  requestAnimationFrame(tick);

  return {
    setTicket(data) {
      ticket = data || null;
    },
    dispose() {
      running = false;
      paused = true;
      clearTimeout(idleTimer);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVis);
    }
  };
}
