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

  function drawPhone(ctx, x, y, s, dpr) {
    const bw = 62 * dpr * s;
    const bh = 48 * dpr * s;
    ctx.save();
    ctx.translate(x, y);
    roundRect(ctx, -bw / 2, -bh / 2 + 10 * dpr * s, bw, bh, 7 * dpr * s);
    ctx.fillStyle = '#151f32';
    ctx.fill();
    roundRect(ctx, -bw * 0.34, -bh / 2 - 2 * dpr * s, bw * 0.68, 16 * dpr * s, 8 * dpr * s);
    ctx.fillStyle = '#1c273c';
    ctx.fill();
    ctx.fillStyle = '#0a1220';
    roundRect(ctx, -bw / 2 + 7 * dpr * s, -bh / 2 + 16 * dpr * s, bw - 14 * dpr * s, 24 * dpr * s, 4 * dpr * s);
    ctx.fill();
    ctx.fillStyle = '#ffb347';
    ctx.font = `800 ${11 * dpr * s}px Syne, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('Missed call', 0, -bh / 2 + 34 * dpr * s);
    ctx.textAlign = 'start';
    ctx.restore();
  }

  function drawQuote(ctx, x, y, s, dpr) {
    const pw = 78 * dpr * s;
    const ph = 100 * dpr * s;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.08);
    ctx.fillStyle = '#edf1f8';
    ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
    ctx.fillStyle = '#0b1424';
    ctx.font = `800 ${14 * dpr * s}px Syne, system-ui, sans-serif`;
    ctx.fillText('Quote', -pw / 2 + 8 * dpr * s, -ph / 2 + 22 * dpr * s);
    ctx.strokeStyle = '#0b5fff';
    ctx.lineWidth = 2 * dpr * s;
    ctx.beginPath();
    ctx.moveTo(-pw / 2 + 8 * dpr * s, -ph / 2 + 28 * dpr * s);
    ctx.lineTo(8 * dpr * s, -ph / 2 + 28 * dpr * s);
    ctx.stroke();
    ctx.fillStyle = '#5a6a82';
    ctx.font = `500 ${10 * dpr * s}px "IBM Plex Sans", system-ui, sans-serif`;
    ctx.fillText('Service visit', -pw / 2 + 8 * dpr * s, -ph / 2 + 48 * dpr * s);
    ctx.fillText('Labor + parts', -pw / 2 + 8 * dpr * s, -ph / 2 + 62 * dpr * s);
    ctx.fillStyle = 'rgba(255,179,71,0.22)';
    roundRect(ctx, -pw / 2 + 8 * dpr * s, ph / 2 - 30 * dpr * s, 56 * dpr * s, 18 * dpr * s, 4 * dpr * s);
    ctx.fill();
    ctx.strokeStyle = '#ffb347';
    ctx.lineWidth = 1.5 * dpr * s;
    ctx.stroke();
    ctx.fillStyle = '#ffb347';
    ctx.font = `800 ${11 * dpr * s}px Syne, system-ui, sans-serif`;
    ctx.fillText('Waiting', -pw / 2 + 12 * dpr * s, ph / 2 - 16 * dpr * s);
    ctx.restore();
  }

  function drawSchedule(ctx, x, y, s, dpr) {
    const cw = 108 * dpr * s;
    const ch = 96 * dpr * s;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(0.04);
    roundRect(ctx, -cw / 2, -ch / 2, cw, ch, 8 * dpr * s);
    ctx.fillStyle = '#101b30';
    ctx.fill();
    ctx.fillStyle = '#0b5fff';
    ctx.fillRect(-cw / 2, -ch / 2, cw, 22 * dpr * s);
    ctx.fillStyle = '#fff';
    ctx.font = `800 ${11 * dpr * s}px Syne, system-ui, sans-serif`;
    ctx.fillText("Today's schedule", -cw / 2 + 8 * dpr * s, -ch / 2 + 15 * dpr * s);
    const rows = [['9:00', 'Estimate'], ['11:30', 'Follow-up'], ['2:00', 'Site visit']];
    rows.forEach(([time, job], i) => {
      const yy = -ch / 2 + 30 * dpr * s + i * 20 * dpr * s;
      ctx.fillStyle = i === 1 ? 'rgba(255,179,71,0.24)' : 'rgba(11,95,255,0.14)';
      roundRect(ctx, -cw / 2 + 6 * dpr * s, yy, cw - 12 * dpr * s, 16 * dpr * s, 3 * dpr * s);
      ctx.fill();
      ctx.fillStyle = '#e8eefb';
      ctx.font = `600 ${9 * dpr * s}px "IBM Plex Sans", system-ui, sans-serif`;
      ctx.fillText(`${time}  ${job}`, -cw / 2 + 10 * dpr * s, yy + 11 * dpr * s);
    });
    ctx.restore();
  }

  function drawMessages(ctx, x, y, s, dpr) {
    const mw = 118 * dpr * s;
    const mh = 78 * dpr * s;
    ctx.save();
    ctx.translate(x, y);
    roundRect(ctx, -mw / 2, -mh / 2, mw, mh, 8 * dpr * s);
    ctx.fillStyle = '#101b30';
    ctx.fill();
    ctx.fillStyle = '#e8eefb';
    ctx.font = `800 ${13 * dpr * s}px Syne, system-ui, sans-serif`;
    ctx.fillText('Messages', -mw / 2 + 10 * dpr * s, -mh / 2 + 20 * dpr * s);
    ctx.fillStyle = '#ffb347';
    ctx.font = `600 ${10 * dpr * s}px "IBM Plex Sans", system-ui, sans-serif`;
    ctx.fillText('Waiting', -mw / 2 + 10 * dpr * s, -mh / 2 + 36 * dpr * s);
    ctx.fillStyle = '#9aa8c0';
    ctx.font = `500 ${10 * dpr * s}px "IBM Plex Sans", system-ui, sans-serif`;
    ctx.fillText('Can you send the quote?', -mw / 2 + 10 * dpr * s, -mh / 2 + 54 * dpr * s);
    ctx.fillText('Missed · call back', -mw / 2 + 10 * dpr * s, -mh / 2 + 68 * dpr * s);
    ctx.restore();
  }

  function drawApprove(ctx, x, y, s, dpr, approved, pulse) {
    const aw = 128 * dpr * s;
    const ah = 64 * dpr * s;
    const edge = approved ? '#19a35b' : '#ffb347';
    ctx.save();
    ctx.translate(x, y);
    roundRect(ctx, -aw / 2, -ah / 2, aw, ah, 10 * dpr * s);
    ctx.fillStyle = '#101b30';
    ctx.fill();
    ctx.strokeStyle = edge;
    ctx.globalAlpha = 0.75 + pulse * 0.25;
    ctx.lineWidth = 2.8 * dpr * s;
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#e8eefb';
    ctx.font = `800 ${16 * dpr * s}px Syne, system-ui, sans-serif`;
    ctx.fillText(approved ? 'Approved' : 'Approve', -aw / 2 + 12 * dpr * s, -2 * dpr * s);
    ctx.fillStyle = '#9aa8c0';
    ctx.font = `500 ${10 * dpr * s}px "IBM Plex Sans", system-ui, sans-serif`;
    ctx.fillText(approved ? 'Person signed off' : 'Person decides', -aw / 2 + 12 * dpr * s, 18 * dpr * s);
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
    const onHero = st.name === 'hero';
    // Labeled objects only in clear lower bands — never under hero CTAs, never through
    // Approval Floor intro type, never on automate/services (no card ghosts).
    const showObjects = (onHero && st.t > 0.48) || inDemo;
    const vpX = w * (0.5 + px * 0.03);
    // Desk band sits very low under type
    const vpY = h * (deep ? 0.9 : inDemo ? 0.9 : onHero ? 0.9 : 0.86) + py * 6 * dpr;
    const focal = 200 * dpr;
    const near = 40;
    const far = 780;
    const t = now / 1000;
    const pulse = 0.55 + Math.sin(t * 2.8) * 0.25;
    const approved = inDemo && ticket && String(ticket.status || '').toUpperCase() === 'APPROVED';

    ctx.fillStyle = INK;
    ctx.fillRect(0, 0, w, h);

    // Deep sections (services+): ink only — no desk props or trim through pricing cards
    if (deep) return;

    // Soft stars above the stage
    ctx.fillStyle = 'rgba(200,214,240,0.55)';
    for (let i = 0; i < 22; i++) {
      const sx = ((i * 97) % 1000) / 1000 * w;
      const sy = ((i * 53) % 700) / 700 * (vpY * 0.9);
      ctx.globalAlpha = 0.15 + ((i * 13) % 8) / 22;
      ctx.fillRect(sx, sy, dpr, dpr);
    }
    ctx.globalAlpha = 1;

    // Quiet dark desk wash — soft band, not a vanishing-point Tron floor
    const floor = ctx.createLinearGradient(0, vpY - 10 * dpr, 0, h);
    floor.addColorStop(0, 'rgba(11,20,36,0)');
    floor.addColorStop(0.25, 'rgba(18,28,44,0.7)');
    floor.addColorStop(1, 'rgba(10,16,26,1)');
    ctx.fillStyle = floor;
    ctx.fillRect(0, vpY - 8 * dpr, w, h - (vpY - 8 * dpr));

    // Front desk trim only
    ctx.strokeStyle = 'rgba(11,95,255,0.65)';
    ctx.lineWidth = 2.2 * dpr;
    ctx.beginPath();
    ctx.moveTo(w * 0.08, vpY + 10 * dpr);
    ctx.lineTo(w * 0.92, vpY + 6 * dpr);
    ctx.stroke();

    // Dust in the stage
    ctx.fillStyle = 'rgba(185,200,230,0.65)';
    dust.forEach((d) => {
      d.z -= 0.0022;
      if (d.z < 0) d.z = 1;
      const z = near + d.z * (far - near);
      const [dx, dy, s] = project((d.x - 0.5) * 160 * dpr, (d.y - 0.35) * 80 * dpr, z, vpX, vpY, focal);
      ctx.globalAlpha = 0.22 * (1 - d.z);
      ctx.beginPath();
      ctx.arc(dx, dy, d.s * s * 1.1, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Labeled objects: clear horizontal band, not piled, never through services cards
    if (showObjects) {
      const bob = Math.sin(t * 1.6);
      const sway = px * 8 * dpr;
      // Spaced across the desk — same depth so labels stay complete and uncut
      const items = [
        { draw: (x, y, s) => drawPhone(ctx, x, y, s, dpr), wx: -155, bobP: 0 },
        { draw: (x, y, s) => drawQuote(ctx, x, y, s, dpr), wx: -78, bobP: 1.1 },
        { draw: (x, y, s) => drawSchedule(ctx, x, y, s, dpr), wx: 0, bobP: 2.0 },
        { draw: (x, y, s) => drawMessages(ctx, x, y, s, dpr), wx: 78, bobP: 0.5 },
        { draw: (x, y, s) => drawApprove(ctx, x, y, s, dpr, approved, pulse), wx: 152, bobP: 1.6 }
      ];

      const z = near + (inDemo ? 85 : 100);
      // Early demo: bottom strip under the live-demo card. Late hero: under SCROLL, above demo intro.
      const minY = h * (inDemo && st.t < 0.5 ? 0.86 : inDemo ? 0.78 : onHero ? 0.74 : 0.74);
      items.forEach((item) => {
        const by = bob * 2 * dpr * Math.sin(item.bobP + 1);
        const [bx, byy, s] = project(item.wx * dpr * 0.92 + sway, -2 * dpr + by, z, vpX, vpY, focal);
        const scale = Math.min(Math.max(s * 0.92, 0.7), 1.05);
        if (byy > minY) item.draw(bx, byy, scale);
      });
    }

    // Ticket only on demo station — low in the stage, not through the demo intro copy
    if (ticket && inDemo) {
      const travel = 0.12 + st.ticketTravel * 0.72;
      const z = near + 55 + travel * 180;
      const [kx, ky, s] = project(0, 10 * dpr, z, vpX, vpY, focal);
      if (ky > h * 0.84) {
        ctx.globalAlpha = Math.min(1, 0.35 + st.ticketTravel);
        drawTicket(ctx, kx, ky, s, ticket, dpr);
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
