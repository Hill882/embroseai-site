/* Lightweight 2D office desk for mobile. No Three.js, no GSAP, no Lenis.
   Draws only in the lower stage so type/CTAs stay clear. */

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
  const dust = Array.from({ length: 18 }, () => ({
    x: Math.random(),
    y: Math.random(),
    z: Math.random(),
    s: 0.6 + Math.random() * 1.1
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

  function drawTicket(ctx, x, y, dpr, data) {
    const tw = 168 * dpr;
    const th = 88 * dpr;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.06);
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

  function drawPhone(ctx, x, y, dpr, bob) {
    const bw = 58 * dpr;
    const bh = 42 * dpr;
    ctx.save();
    ctx.translate(x, y + bob);
    // base
    roundRect(ctx, -bw / 2, -bh / 2 + 8 * dpr, bw, bh, 6 * dpr);
    ctx.fillStyle = '#151f32';
    ctx.fill();
    // handset
    roundRect(ctx, -bw * 0.32, -bh / 2 - 4 * dpr, bw * 0.64, 14 * dpr, 7 * dpr);
    ctx.fillStyle = '#1c273c';
    ctx.fill();
    // screen
    ctx.fillStyle = '#0a1220';
    roundRect(ctx, -bw / 2 + 6 * dpr, -bh / 2 + 14 * dpr, bw - 12 * dpr, 22 * dpr, 3 * dpr);
    ctx.fill();
    ctx.fillStyle = '#ffb347';
    ctx.font = `800 ${10 * dpr}px Syne, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('Missed call', 0, -bh / 2 + 30 * dpr);
    ctx.textAlign = 'start';
    ctx.restore();
  }

  function drawQuote(ctx, x, y, dpr, bob) {
    const pw = 72 * dpr;
    const ph = 92 * dpr;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.rotate(-0.08);
    ctx.fillStyle = '#edf1f8';
    ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
    ctx.fillStyle = '#0b1424';
    ctx.font = `800 ${13 * dpr}px Syne, system-ui, sans-serif`;
    ctx.fillText('Quote', -pw / 2 + 8 * dpr, -ph / 2 + 20 * dpr);
    ctx.strokeStyle = '#0b5fff';
    ctx.lineWidth = 2 * dpr;
    ctx.beginPath();
    ctx.moveTo(-pw / 2 + 8 * dpr, -ph / 2 + 26 * dpr);
    ctx.lineTo(6 * dpr, -ph / 2 + 26 * dpr);
    ctx.stroke();
    ctx.fillStyle = '#5a6a82';
    ctx.font = `500 ${9 * dpr}px "IBM Plex Sans", system-ui, sans-serif`;
    ctx.fillText('Service visit', -pw / 2 + 8 * dpr, -ph / 2 + 44 * dpr);
    ctx.fillText('Labor + parts', -pw / 2 + 8 * dpr, -ph / 2 + 58 * dpr);
    // Waiting stamp
    ctx.fillStyle = 'rgba(255,179,71,0.22)';
    roundRect(ctx, -pw / 2 + 8 * dpr, ph / 2 - 28 * dpr, 52 * dpr, 18 * dpr, 4 * dpr);
    ctx.fill();
    ctx.strokeStyle = '#ffb347';
    ctx.lineWidth = 1.5 * dpr;
    ctx.stroke();
    ctx.fillStyle = '#ffb347';
    ctx.font = `800 ${10 * dpr}px Syne, system-ui, sans-serif`;
    ctx.fillText('Waiting', -pw / 2 + 12 * dpr, ph / 2 - 15 * dpr);
    ctx.restore();
  }

  function drawSchedule(ctx, x, y, dpr, bob) {
    const cw = 96 * dpr;
    const ch = 88 * dpr;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.rotate(0.04);
    roundRect(ctx, -cw / 2, -ch / 2, cw, ch, 7 * dpr);
    ctx.fillStyle = '#101b30';
    ctx.fill();
    ctx.fillStyle = '#0b5fff';
    ctx.fillRect(-cw / 2, -ch / 2, cw, 20 * dpr);
    ctx.fillStyle = '#fff';
    ctx.font = `800 ${10 * dpr}px Syne, system-ui, sans-serif`;
    ctx.fillText("Today's schedule", -cw / 2 + 7 * dpr, -ch / 2 + 14 * dpr);
    const rows = [['9:00', 'Estimate'], ['11:30', 'Follow-up'], ['2:00', 'Site visit']];
    rows.forEach(([time, job], i) => {
      const yy = -ch / 2 + 28 * dpr + i * 18 * dpr;
      ctx.fillStyle = i === 1 ? 'rgba(255,179,71,0.24)' : 'rgba(11,95,255,0.14)';
      roundRect(ctx, -cw / 2 + 5 * dpr, yy, cw - 10 * dpr, 14 * dpr, 3 * dpr);
      ctx.fill();
      ctx.fillStyle = '#e8eefb';
      ctx.font = `600 ${8 * dpr}px "IBM Plex Sans", system-ui, sans-serif`;
      ctx.fillText(`${time}  ${job}`, -cw / 2 + 9 * dpr, yy + 10 * dpr);
    });
    ctx.restore();
  }

  function drawMessages(ctx, x, y, dpr, bob) {
    const mw = 108 * dpr;
    const mh = 70 * dpr;
    ctx.save();
    ctx.translate(x, y + bob);
    roundRect(ctx, -mw / 2, -mh / 2, mw, mh, 7 * dpr);
    ctx.fillStyle = '#101b30';
    ctx.fill();
    ctx.fillStyle = '#e8eefb';
    ctx.font = `800 ${12 * dpr}px Syne, system-ui, sans-serif`;
    ctx.fillText('Messages', -mw / 2 + 10 * dpr, -mh / 2 + 18 * dpr);
    ctx.fillStyle = '#ffb347';
    ctx.font = `600 ${9 * dpr}px "IBM Plex Sans", system-ui, sans-serif`;
    ctx.fillText('Waiting', -mw / 2 + 10 * dpr, -mh / 2 + 32 * dpr);
    ctx.fillStyle = '#9aa8c0';
    ctx.font = `500 ${9 * dpr}px "IBM Plex Sans", system-ui, sans-serif`;
    ctx.fillText('Can you send the quote?', -mw / 2 + 10 * dpr, -mh / 2 + 50 * dpr);
    ctx.fillText('Missed · call back', -mw / 2 + 10 * dpr, -mh / 2 + 62 * dpr);
    ctx.restore();
  }

  function drawApprove(ctx, x, y, dpr, approved, pulse, bob) {
    const aw = 118 * dpr;
    const ah = 58 * dpr;
    const edge = approved ? '#19a35b' : '#ffb347';
    ctx.save();
    ctx.translate(x, y + bob);
    roundRect(ctx, -aw / 2, -ah / 2, aw, ah, 9 * dpr);
    ctx.fillStyle = '#101b30';
    ctx.fill();
    ctx.strokeStyle = edge;
    ctx.globalAlpha = 0.8 + pulse * 0.2;
    ctx.lineWidth = 2.5 * dpr;
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#e8eefb';
    ctx.font = `800 ${15 * dpr}px Syne, system-ui, sans-serif`;
    ctx.fillText(approved ? 'Approved' : 'Approve', -aw / 2 + 12 * dpr, -4 * dpr);
    ctx.fillStyle = '#9aa8c0';
    ctx.font = `500 ${9 * dpr}px "IBM Plex Sans", system-ui, sans-serif`;
    ctx.fillText(approved ? 'Person signed off' : 'Person decides', -aw / 2 + 12 * dpr, 16 * dpr);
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
    camZ += 0.0025 + st.scrollP * 0.0012;

    const dpr = w / (canvas.clientWidth || 1);
    const t = now / 1000;
    const pulse = 0.55 + Math.sin(t * 2.8) * 0.25;
    const approved = inDemo && ticket && String(ticket.status || '').toUpperCase() === 'APPROVED';

    ctx.fillStyle = INK;
    ctx.fillRect(0, 0, w, h);

    // Soft upper wash only — no objects above the stage line
    const stageTop = h * (deep ? 0.9 : inDemo ? 0.72 : 0.9);
    const wash = ctx.createLinearGradient(0, stageTop - 80 * dpr, 0, stageTop);
    wash.addColorStop(0, 'rgba(7,12,22,0)');
    wash.addColorStop(1, 'rgba(16,30,56,0.35)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, stageTop - 80 * dpr, w, 80 * dpr);

    // Desk band — lower stage only
    const deskGrad = ctx.createLinearGradient(0, stageTop, 0, h);
    deskGrad.addColorStop(0, '#1a2438');
    deskGrad.addColorStop(1, '#0d1524');
    ctx.fillStyle = deskGrad;
    ctx.fillRect(0, stageTop, w, h - stageTop);

    // Soft desk trim
    ctx.strokeStyle = 'rgba(11,95,255,0.45)';
    ctx.lineWidth = 2 * dpr;
    ctx.beginPath();
    ctx.moveTo(w * 0.06, stageTop + 10 * dpr);
    ctx.lineTo(w * 0.94, stageTop + 6 * dpr);
    ctx.stroke();

    // Scroll-moving plank lines (subtle depth)
    const drift = (camZ * 36) % 28;
    ctx.strokeStyle = 'rgba(36,48,68,0.55)';
    ctx.lineWidth = Math.max(1, dpr);
    for (let i = 0; i < 5; i++) {
      const yy = stageTop + 28 * dpr + ((i * 24 + drift) % 90) * dpr;
      if (yy > h - 8 * dpr) continue;
      ctx.globalAlpha = 0.3;
      ctx.beginPath();
      ctx.moveTo(w * 0.05, yy);
      ctx.lineTo(w * 0.95, yy);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Dust confined to stage
    ctx.fillStyle = 'rgba(185,200,230,0.55)';
    dust.forEach((d) => {
      d.z -= 0.0018;
      if (d.z < 0) d.z = 1;
      const dx = w * (0.12 + d.x * 0.76) + px * 10 * dpr;
      const dy = stageTop + 16 * dpr + d.y * (h - stageTop - 24 * dpr);
      ctx.globalAlpha = 0.22 * (1 - d.z);
      ctx.beginPath();
      ctx.arc(dx, dy, d.s * dpr, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // In deep sections, keep the stage quieter — fewer/smaller props
    const sway = px * 12 * dpr + (st.scrollP - 0.5) * 28 * dpr;
    const bob1 = Math.sin(t * 1.8) * 2 * dpr;
    const bob2 = Math.sin(t * 1.2 + 1) * 1.8 * dpr;
    const bob3 = Math.sin(t * 1.5 + 2) * 2 * dpr;
    const row = stageTop + (deep ? 48 : 42) * dpr;
    const scale = deep ? 0.82 : 1;

    ctx.save();
    if (deep) ctx.globalAlpha = 0.4;

    // Hero: quiet desk wash only — no boards under copy/CTAs
    if (st.name !== 'hero') {
      drawPhone(ctx, w * 0.18 + sway * 0.3, row + 8 * dpr, dpr * scale, bob1);
      drawQuote(ctx, w * 0.42 + sway * 0.15, row + 4 * dpr, dpr * scale, bob2);
      drawSchedule(ctx, w * 0.72 + sway * 0.1, row + 6 * dpr, dpr * scale, bob3);

      if (!deep || inDemo) {
        const row2 = stageTop + 120 * dpr;
        if (row2 + 40 * dpr < h) {
          drawMessages(ctx, w * 0.3 - sway * 0.15, row2, dpr * scale, bob2);
          drawApprove(ctx, w * 0.72 + sway * 0.08, row2 + 4 * dpr, dpr * scale, approved, pulse, bob1);
        }
      } else {
        // Deep: one quiet approve hint only, fully inside stage
        drawApprove(ctx, w * 0.5, stageTop + 90 * dpr, dpr * 0.85, approved, pulse, bob1);
      }
    }
    ctx.restore();

    // Ticket only on demo station
    if (ticket && inDemo) {
      const travel = 0.15 + st.ticketTravel * 0.65;
      const kx = w * (0.45 + travel * 0.15);
      const ky = stageTop + 30 * dpr + travel * 70 * dpr;
      if (ky < h - 20 * dpr) {
        ctx.globalAlpha = Math.min(1, 0.4 + st.ticketTravel);
        drawTicket(ctx, kx, ky, dpr, ticket);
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
      // Only keep ticket data; draw path already gates on station === demo
      ticket = data || null;
      if (stationName !== 'demo') {
        // keep data for when user scrolls into demo, but drawing is gated
      }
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
