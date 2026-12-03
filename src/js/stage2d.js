/* Lightweight 2D office desk for mobile. No Three.js, no GSAP, no Lenis. */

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
  const dust = Array.from({ length: 24 }, () => ({
    x: Math.random() * 2 - 1,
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

  function drawCard(ctx, x, y, tw, th, dpr, { title, sub, tone, rotate = -0.06 }) {
    const edge = tone === 'warm' ? '#ffb347' : tone === 'ok' ? '#19a35b' : '#0b5fff';
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotate);
    roundRect(ctx, -tw / 2, -th / 2, tw, th, 10 * dpr);
    ctx.fillStyle = 'rgba(16,27,48,0.95)';
    ctx.fill();
    ctx.strokeStyle = edge;
    ctx.lineWidth = 2.2 * dpr;
    ctx.stroke();
    ctx.fillStyle = '#e8eefb';
    ctx.font = `800 ${Math.max(12, 14 * dpr)}px Syne, system-ui, sans-serif`;
    ctx.fillText(title, -tw / 2 + 10 * dpr, -2 * dpr);
    if (sub) {
      ctx.fillStyle = '#9aa8c0';
      ctx.font = `500 ${Math.max(10, 11 * dpr)}px "IBM Plex Sans", system-ui, sans-serif`;
      ctx.fillText(sub, -tw / 2 + 10 * dpr, 16 * dpr);
    }
    ctx.restore();
  }

  function drawTicket(ctx, x, y, s, data, dpr) {
    const tw = 190 * dpr * Math.min(s, 1.2);
    const th = 100 * dpr * Math.min(s, 1.2);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.08);
    roundRect(ctx, -tw / 2, -th / 2, tw, th, 10 * dpr);
    ctx.fillStyle = '#f4f7fc';
    ctx.fill();
    ctx.strokeStyle = 'rgba(11,20,36,.2)';
    ctx.lineWidth = 1.5 * dpr;
    ctx.stroke();
    ctx.fillStyle = data.statusColor || '#ffb347';
    roundRect(ctx, -tw / 2 + 8 * dpr, -th / 2 + 8 * dpr, 64 * dpr, 15 * dpr, 5 * dpr);
    ctx.fill();
    ctx.fillStyle = '#0b1424';
    ctx.font = `600 ${10 * dpr}px "IBM Plex Sans", system-ui, sans-serif`;
    ctx.fillText((data.status || '').toString().slice(0, 12), -tw / 2 + 14 * dpr, -th / 2 + 19 * dpr);
    ctx.font = `800 ${13 * dpr}px Syne, system-ui, sans-serif`;
    ctx.fillText((data.title || '').toString().slice(0, 20), -tw / 2 + 8 * dpr, -th / 2 + 44 * dpr);
    ctx.fillStyle = '#0b5fff';
    ctx.font = `700 ${14 * dpr}px Syne, system-ui, sans-serif`;
    ctx.fillText((data.amount || '').toString().slice(0, 14), -tw / 2 + 8 * dpr, th / 2 - 14 * dpr);
    ctx.restore();
  }

  function drawPhone(ctx, x, y, dpr, bob) {
    const pw = 52 * dpr;
    const ph = 88 * dpr;
    ctx.save();
    ctx.translate(x, y + bob);
    roundRect(ctx, -pw / 2, -ph / 2, pw, ph, 10 * dpr);
    ctx.fillStyle = '#151f32';
    ctx.fill();
    ctx.fillStyle = '#0a1220';
    roundRect(ctx, -pw / 2 + 5 * dpr, -ph / 2 + 10 * dpr, pw - 10 * dpr, ph - 26 * dpr, 5 * dpr);
    ctx.fill();
    ctx.fillStyle = '#19a35b';
    ctx.beginPath();
    ctx.arc(0, -ph * 0.12, 9 * dpr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffb347';
    ctx.lineWidth = 2.5 * dpr;
    ctx.beginPath();
    ctx.arc(0, -ph * 0.12, 15 * dpr, -0.9, 0.9);
    ctx.stroke();
    ctx.fillStyle = '#ffb347';
    ctx.font = `700 ${11 * dpr}px Syne, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('Missed', 0, ph * 0.28);
    ctx.textAlign = 'start';
    // handset
    ctx.fillStyle = '#1c273c';
    roundRect(ctx, -pw * 0.38, -ph / 2 - 6 * dpr, pw * 0.76, 12 * dpr, 6 * dpr);
    ctx.fill();
    ctx.restore();
  }

  function drawPaper(ctx, x, y, dpr, bob) {
    const pw = 78 * dpr;
    const ph = 100 * dpr;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.rotate(-0.1);
    ctx.fillStyle = '#edf1f8';
    ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
    ctx.fillStyle = '#0b1424';
    ctx.font = `700 ${14 * dpr}px Syne, system-ui, sans-serif`;
    ctx.fillText('Quote', -pw / 2 + 8 * dpr, -ph / 2 + 22 * dpr);
    ctx.strokeStyle = 'rgba(11,95,255,0.6)';
    ctx.lineWidth = 2 * dpr;
    ctx.beginPath();
    ctx.moveTo(-pw / 2 + 8 * dpr, -ph / 2 + 28 * dpr);
    ctx.lineTo(8 * dpr, -ph / 2 + 28 * dpr);
    ctx.stroke();
    ctx.fillStyle = '#5a6a82';
    ctx.font = `500 ${10 * dpr}px "IBM Plex Sans", system-ui, sans-serif`;
    ['Service visit', 'Labor + parts', 'Waiting'].forEach((line, i) => {
      ctx.fillText(line, -pw / 2 + 8 * dpr, -ph / 2 + 48 * dpr + i * 14 * dpr);
    });
    ctx.strokeStyle = 'rgba(90,106,130,0.35)';
    for (let i = 0; i < 3; i++) {
      const yy = 10 * dpr + i * 12 * dpr;
      ctx.beginPath();
      ctx.moveTo(-pw / 2 + 8 * dpr, yy);
      ctx.lineTo(pw / 2 - 8 * dpr, yy);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawCalendar(ctx, x, y, dpr, bob) {
    const cw = 100 * dpr;
    const ch = 92 * dpr;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.rotate(0.05);
    roundRect(ctx, -cw / 2, -ch / 2, cw, ch, 8 * dpr);
    ctx.fillStyle = '#101b30';
    ctx.fill();
    ctx.fillStyle = '#0b5fff';
    ctx.fillRect(-cw / 2, -ch / 2, cw, 20 * dpr);
    ctx.fillStyle = '#fff';
    ctx.font = `700 ${11 * dpr}px Syne, system-ui, sans-serif`;
    ctx.fillText('Schedule', -cw / 2 + 8 * dpr, -ch / 2 + 14 * dpr);
    const rows = ['9:00  Estimate', '11:30  Follow-up', '2:00  Site visit'];
    rows.forEach((r, i) => {
      const yy = -ch / 2 + 30 * dpr + i * 18 * dpr;
      ctx.fillStyle = i === 1 ? 'rgba(255,179,71,0.24)' : 'rgba(11,95,255,0.16)';
      roundRect(ctx, -cw / 2 + 6 * dpr, yy, cw - 12 * dpr, 14 * dpr, 3 * dpr);
      ctx.fill();
      ctx.fillStyle = '#e8eefb';
      ctx.font = `600 ${9 * dpr}px "IBM Plex Sans", system-ui, sans-serif`;
      ctx.fillText(r, -cw / 2 + 10 * dpr, yy + 10 * dpr);
    });
    ctx.restore();
  }

  function drawMessages(ctx, x, y, dpr, bob) {
    const mw = 118 * dpr;
    const mh = 78 * dpr;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.rotate(-0.04);
    roundRect(ctx, -mw / 2, -mh / 2, mw, mh, 8 * dpr);
    ctx.fillStyle = '#101b30';
    ctx.fill();
    ctx.fillStyle = '#e8eefb';
    ctx.font = `800 ${12 * dpr}px Syne, system-ui, sans-serif`;
    ctx.fillText('Messages', -mw / 2 + 10 * dpr, -mh / 2 + 18 * dpr);
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.arc(-mw / 2 + 16 * dpr, -2 * dpr, 4 * dpr, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9aa8c0';
    ctx.font = `500 ${10 * dpr}px "IBM Plex Sans", system-ui, sans-serif`;
    ctx.fillText('Can you send the quote?', -mw / 2 + 26 * dpr, 2 * dpr);
    ctx.fillStyle = '#0b5fff';
    ctx.beginPath();
    ctx.arc(-mw / 2 + 16 * dpr, 22 * dpr, 4 * dpr, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9aa8c0';
    ctx.fillText('Missed · call back', -mw / 2 + 26 * dpr, 26 * dpr);
    ctx.restore();
  }

  function drawApprovePad(ctx, x, y, dpr, approved, pulse, bob) {
    const aw = 128 * dpr;
    const ah = 72 * dpr;
    const edge = approved ? '#19a35b' : '#ffb347';
    ctx.save();
    ctx.translate(x, y + bob);
    roundRect(ctx, -aw / 2, -ah / 2, aw, ah, 10 * dpr);
    ctx.fillStyle = '#101b30';
    ctx.fill();
    ctx.strokeStyle = edge;
    ctx.globalAlpha = 0.75 + pulse * 0.25;
    ctx.lineWidth = 2.8 * dpr;
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#e8eefb';
    ctx.font = `800 ${16 * dpr}px Syne, system-ui, sans-serif`;
    ctx.fillText(approved ? 'Approved' : 'Approve', -aw / 2 + 12 * dpr, -6 * dpr);
    ctx.fillStyle = '#9aa8c0';
    ctx.font = `500 ${10 * dpr}px "IBM Plex Sans", system-ui, sans-serif`;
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
    const inDemo = st.name === 'demo' || (st.name === 'hero' && st.t > 0.75) || (st.name === 'automate' && st.t < 0.15);
    const deep = ['services', 'crew', 'local', 'how', 'about', 'faq', 'contact'].includes(st.name);
    camZ += 0.003 + st.scrollP * 0.0015;

    const dpr = w / (canvas.clientWidth || 1);
    const t = now / 1000;
    const pulse = 0.55 + Math.sin(t * 3) * 0.25;
    const approved = ticket && String(ticket.status || '').toUpperCase() === 'APPROVED';

    // Desk lives in the lower band (mask reveals ~58–100%)
    const deskY = h * (deep ? 0.72 : inDemo ? 0.68 : 0.7) + py * 6 * dpr;
    const drift = (camZ * 40 + st.scrollP * 80) % 60;
    const sway = px * 18 * dpr;

    ctx.fillStyle = INK;
    ctx.fillRect(0, 0, w, h);

    // Soft upper wash
    const wash = ctx.createLinearGradient(0, 0, 0, deskY);
    wash.addColorStop(0, 'rgba(16,30,56,0.45)');
    wash.addColorStop(1, 'rgba(7,12,22,0)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, w, deskY);

    // Desk surface band
    const deskGrad = ctx.createLinearGradient(0, deskY - 40 * dpr, 0, h);
    deskGrad.addColorStop(0, '#1a2438');
    deskGrad.addColorStop(0.35, '#141c2e');
    deskGrad.addColorStop(1, '#0d1524');
    ctx.fillStyle = deskGrad;
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(w, h);
    ctx.lineTo(w, deskY + 10 * dpr);
    ctx.lineTo(0, deskY + 30 * dpr);
    ctx.closePath();
    ctx.fill();

    // Brand rail
    ctx.strokeStyle = 'rgba(11,95,255,0.9)';
    ctx.lineWidth = 3 * dpr;
    ctx.beginPath();
    ctx.moveTo(w * 0.08, deskY + 18 * dpr);
    ctx.lineTo(w * 0.92, deskY + 8 * dpr);
    ctx.stroke();

    // Scroll-moving desk lines
    ctx.strokeStyle = 'rgba(36,48,68,0.65)';
    ctx.lineWidth = Math.max(1, dpr);
    for (let i = 0; i < 6; i++) {
      const yy = deskY + 35 * dpr + ((i * 22 + drift) % 110) * dpr;
      if (yy > h) continue;
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.moveTo(w * 0.05, yy);
      ctx.lineTo(w * 0.95, yy);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Dust
    ctx.fillStyle = 'rgba(185,200,230,0.6)';
    dust.forEach((d) => {
      d.z -= 0.002;
      if (d.z < 0) d.z = 1;
      const dx = w * (0.5 + d.x * 0.4) + sway * 0.3;
      const dy = deskY - 20 * dpr + d.y * (h - deskY + 40 * dpr);
      ctx.globalAlpha = 0.25 * (1 - d.z);
      ctx.beginPath();
      ctx.arc(dx, dy, d.s * dpr * 1.3, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Layout of desk objects — large, labeled, lower third
    const row = deskY + 55 * dpr;
    const bob1 = Math.sin(t * 2.1) * 2.5 * dpr;
    const bob2 = Math.sin(t * 1.3 + 1) * 2 * dpr;
    const bob3 = Math.sin(t * 1.6 + 2) * 2.2 * dpr;

    // Scroll shifts objects across the desk
    const shift = (st.scrollP - 0.5) * 40 * dpr + sway;

    drawPhone(ctx, w * 0.16 + shift * 0.4, row - 10 * dpr, dpr, bob1);
    drawCard(ctx, w * 0.16 + shift * 0.4, row + 62 * dpr, 102 * dpr, 38 * dpr, dpr, {
      title: 'Missed call', sub: 'Shop phone', tone: 'warm'
    });

    drawPaper(ctx, w * 0.42 + shift * 0.2, row - 6 * dpr, dpr, bob2);
    drawCard(ctx, w * 0.42 + shift * 0.2, row + 68 * dpr, 112 * dpr, 38 * dpr, dpr, {
      title: 'Waiting quote', sub: 'Needs a person', tone: 'brand', rotate: 0.03
    });

    drawCalendar(ctx, w * 0.72 + shift * 0.15, row - 4 * dpr, dpr, bob3);
    drawCard(ctx, w * 0.72 + shift * 0.15, row + 66 * dpr, 120 * dpr, 36 * dpr, dpr, {
      title: "Today's schedule", tone: 'brand', rotate: 0.02
    });

    // Second row: messages + approve (deeper / further along scroll)
    const row2 = deskY + 150 * dpr + st.scrollP * 20 * dpr;
    if (row2 < h - 20 * dpr) {
      drawMessages(ctx, w * 0.28 - shift * 0.2, row2, dpr, bob2);
      drawCard(ctx, w * 0.28 - shift * 0.2, row2 + 55 * dpr, 108 * dpr, 36 * dpr, dpr, {
        title: 'Messages', sub: 'Waiting', tone: 'warm'
      });

      const approveX = w * (inDemo ? 0.62 : 0.7) + shift * 0.1;
      const approveY = row2 + (inDemo ? -st.ticketTravel * 25 * dpr : 0);
      drawApprovePad(ctx, approveX, approveY, dpr, approved, pulse, bob1);
    }

    if (ticket && inDemo) {
      const travel = 0.15 + st.ticketTravel * 0.7;
      const kx = w * (0.35 + travel * 0.25);
      const ky = deskY + 40 * dpr + travel * 90 * dpr;
      ctx.globalAlpha = Math.min(1, 0.35 + st.ticketTravel * 1.1);
      drawTicket(ctx, kx, ky, 1, ticket, dpr);
      ctx.globalAlpha = 1;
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
    setTicket(data) { ticket = data || null; },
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
