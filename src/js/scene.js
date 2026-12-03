import * as THREE from 'three';

const INK = 0x070c16;
const BRAND = 0x0b5fff;
const WARM = 0xffb347;
const OK = 0x19a35b;
const PAPER = 0xe8eefb;
const DESK = 0x1a2438;

// Camera orbits an office desk. "approve" steers the approval board into empty pockets.
const STATIONS = {
  hero:     { cam: [5.2, 4.8, 7.8], look: [2.4, 0.9, -1.2], approve: [3.4, 0, -1.6], dim: 0 },
  demo:     { cam: [-3.0, 2.6, 5.0], look: [-1.4, 1.0, -0.4], approve: [-1.8, 0, -1.2], dim: 0.02 },
  automate: { cam: [0.4, 6.2, 11.0], look: [0.2, 0.6, -2.0], approve: [0.4, 0, -2.8], dim: 0.24 },
  services: { cam: [0.5, 6.5, 11.5], look: [0.2, 0.65, -2.2], approve: [0.4, 0, -3.0], dim: 0.3 },
  crew:     { cam: [0.6, 6.7, 11.8], look: [0.2, 0.65, -2.4], approve: [0.4, 0, -3.1], dim: 0.32 },
  local:    { cam: [5.6, 4.4, 7.2], look: [2.6, 0.85, -0.8], approve: [3.2, 0, -1.4], dim: 0.22 },
  how:      { cam: [0.4, 6.3, 11.2], look: [0.15, 0.6, -2.1], approve: [0.35, 0, -2.9], dim: 0.28 },
  about:    { cam: [0.5, 6.4, 11.4], look: [0.15, 0.6, -2.2], approve: [0.35, 0, -3.0], dim: 0.3 },
  faq:      { cam: [0.5, 6.8, 12.0], look: [0.1, 0.55, -2.5], approve: [0.3, 0, -3.2], dim: 0.34 },
  contact:  { cam: [0.2, 5.8, 10.4], look: [0, 0.35, -2.6], approve: [0.2, 0, -3.3], dim: 0.26 }
};
const TICKET_POS = [-1.6, 1.35, 1.0];

function v3(a) { return new THREE.Vector3(a[0], a[1], a[2]); }

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, x, y, max, lh) {
  const words = String(text).split(' ');
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > max) {
      ctx.fillText(line, x, y); line = w; y += lh;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, y);
}

function canvasTexture(draw, w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeLabelTexture(title, { sub = '', tone = 'brand', w = 640, h = 240 } = {}) {
  return canvasTexture((ctx, W, H) => {
    const edge = tone === 'warm' ? '#ffb347' : tone === 'ok' ? '#19a35b' : '#0b5fff';
    roundRect(ctx, 12, 12, W - 24, H - 24, 30);
    ctx.fillStyle = 'rgba(16,27,48,0.96)';
    ctx.fill();
    ctx.strokeStyle = edge;
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.fillStyle = '#e8eefb';
    ctx.font = `800 ${Math.round(H * 0.32)}px Syne, system-ui, sans-serif`;
    ctx.fillText(title, 44, Math.round(H * 0.5));
    if (sub) {
      ctx.fillStyle = '#9aa8c0';
      ctx.font = `500 ${Math.round(H * 0.16)}px "IBM Plex Sans", system-ui, sans-serif`;
      ctx.fillText(sub, 44, Math.round(H * 0.76));
    }
  }, w, h);
}

function makeTicketTexture({ title, meta, amount, status, statusColor }) {
  return canvasTexture((ctx) => {
    ctx.fillStyle = '#f4f7fc';
    roundRect(ctx, 16, 16, 992, 480, 32); ctx.fill();
    ctx.strokeStyle = 'rgba(11,20,36,0.18)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = statusColor || '#8fb4ff';
    roundRect(ctx, 48, 48, 240, 56, 16); ctx.fill();
    ctx.fillStyle = '#0b1424';
    ctx.font = '600 32px "IBM Plex Sans", system-ui, sans-serif';
    ctx.fillText(status || '', 72, 86);
    ctx.font = '800 64px Syne, system-ui, sans-serif';
    ctx.fillText(title || '', 48, 200);
    ctx.fillStyle = '#4a5870';
    ctx.font = '500 32px "IBM Plex Sans", system-ui, sans-serif';
    wrapText(ctx, meta || '', 48, 260, 920, 42);
    ctx.fillStyle = '#0b5fff';
    ctx.font = '700 64px Syne, system-ui, sans-serif';
    ctx.fillText(amount || '', 48, 430);
  }, 1024, 512);
}

function makePhoneCard() {
  return canvasTexture((ctx, W, H) => {
    ctx.fillStyle = '#151f32';
    roundRect(ctx, 0, 0, W, H, 36); ctx.fill();
    ctx.fillStyle = '#0a1220';
    roundRect(ctx, 28, 36, W - 56, H - 100, 22); ctx.fill();
    ctx.fillStyle = '#19a35b';
    ctx.beginPath(); ctx.arc(W / 2, H * 0.32, 48, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffb347';
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(W / 2, H * 0.32, 78, -0.9, 0.9); ctx.stroke();
    ctx.fillStyle = '#ffb347';
    ctx.font = '800 48px Syne, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Missed call', W / 2, H * 0.62);
    ctx.fillStyle = '#9aa8c0';
    ctx.font = '500 30px "IBM Plex Sans", system-ui, sans-serif';
    ctx.fillText('Shop phone', W / 2, H * 0.72);
    ctx.fillStyle = '#e8eefb';
    ctx.font = '600 34px "IBM Plex Sans", system-ui, sans-serif';
    ctx.fillText('1 new', W / 2, H * 0.84);
    // handset bar
    ctx.fillStyle = '#1c273c';
    roundRect(ctx, W * 0.18, 18, W * 0.64, 28, 14); ctx.fill();
  }, 420, 640);
}

function makeQuoteCard() {
  return canvasTexture((ctx, W, H) => {
    ctx.fillStyle = '#edf1f8';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#d7dee9';
    ctx.fillRect(0, 0, W, 28);
    ctx.fillStyle = '#0b1424';
    ctx.font = '800 56px Syne, system-ui, sans-serif';
    ctx.fillText('Quote', 40, 100);
    ctx.strokeStyle = '#0b5fff';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(40, 122); ctx.lineTo(220, 122); ctx.stroke();
    ctx.fillStyle = '#5a6a82';
    ctx.font = '500 34px "IBM Plex Sans", system-ui, sans-serif';
    ['Service visit', 'Labor + parts', 'Waiting on approval', 'Ready to send'].forEach((line, i) => {
      ctx.fillText(line, 40, 190 + i * 52);
    });
    ctx.strokeStyle = 'rgba(90,106,130,0.35)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      const y = 420 + i * 36;
      ctx.beginPath(); ctx.moveTo(40, y); ctx.lineTo(W - 48 - (i % 3) * 30, y); ctx.stroke();
    }
  }, 520, 680);
}

function makeScheduleCard() {
  return canvasTexture((ctx, W, H) => {
    ctx.fillStyle = '#101b30';
    roundRect(ctx, 0, 0, W, H, 28); ctx.fill();
    ctx.fillStyle = '#0b5fff';
    ctx.fillRect(0, 0, W, 96);
    ctx.fillStyle = '#fff';
    ctx.font = '800 42px Syne, system-ui, sans-serif';
    ctx.fillText("Today's schedule", 32, 62);
    const slots = [
      ['9:00  Estimate', false],
      ['11:30  Follow-up', true],
      ['2:00  Site visit', false],
      ['4:30  Call back', false]
    ];
    slots.forEach(([label, hot], i) => {
      const y = 130 + i * 100;
      ctx.fillStyle = hot ? 'rgba(255,179,71,0.28)' : 'rgba(11,95,255,0.18)';
      roundRect(ctx, 28, y, W - 56, 80, 16); ctx.fill();
      ctx.fillStyle = '#e8eefb';
      ctx.font = '600 34px "IBM Plex Sans", system-ui, sans-serif';
      ctx.fillText(label, 48, y + 52);
    });
  }, 560, 580);
}

function makeMessagesCard() {
  return canvasTexture((ctx, W, H) => {
    ctx.fillStyle = '#101b30';
    roundRect(ctx, 0, 0, W, H, 28); ctx.fill();
    ctx.fillStyle = '#e8eefb';
    ctx.font = '800 40px Syne, system-ui, sans-serif';
    ctx.fillText('Messages waiting', 32, 64);
    const rows = [
      ['Customer', 'Can you send the quote?', '#ffb347'],
      ['Shop phone', 'Missed · call back', '#0b5fff'],
      ['Crew note', 'Ready for approval', '#19a35b']
    ];
    rows.forEach(([who, preview, color], i) => {
      const y = 100 + i * 100;
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      roundRect(ctx, 24, y, W - 48, 84, 16); ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(56, y + 42, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e8eefb';
      ctx.font = '700 28px "IBM Plex Sans", system-ui, sans-serif';
      ctx.fillText(who, 84, y + 34);
      ctx.fillStyle = '#9aa8c0';
      ctx.font = '500 26px "IBM Plex Sans", system-ui, sans-serif';
      ctx.fillText(preview, 84, y + 64);
    });
  }, 560, 440);
}

function makeApproveCard(approved) {
  return canvasTexture((ctx, W, H) => {
    const edge = approved ? '#19a35b' : '#ffb347';
    ctx.fillStyle = '#101b30';
    roundRect(ctx, 10, 10, W - 20, H - 20, 32); ctx.fill();
    ctx.strokeStyle = edge;
    ctx.lineWidth = 12;
    ctx.stroke();
    ctx.fillStyle = '#e8eefb';
    ctx.font = '800 64px Syne, system-ui, sans-serif';
    ctx.fillText(approved ? 'Approved' : 'Approve', 52, 140);
    ctx.fillStyle = '#9aa8c0';
    ctx.font = '500 32px "IBM Plex Sans", system-ui, sans-serif';
    ctx.fillText(approved ? 'A person signed off' : 'A person on your team decides', 52, 200);
    ctx.fillStyle = edge;
    roundRect(ctx, 52, 250, 220, 76, 20); ctx.fill();
    ctx.fillStyle = '#0b1424';
    ctx.font = '700 34px Syne, system-ui, sans-serif';
    ctx.fillText(approved ? 'Done' : 'Hold', 110, 300);
  }, 680, 400);
}

function board(map, w, h) {
  return new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, side: THREE.DoubleSide })
  );
}

export function createFloor(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setClearColor(INK, 1);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(INK);
  scene.fog = new THREE.Fog(INK, 9, 26);

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
  camera.position.fromArray(STATIONS.hero.cam);
  camera.lookAt(v3(STATIONS.hero.look));

  scene.add(new THREE.HemisphereLight(0x3a5aaa, 0x1a140c, 0.7));
  const key = new THREE.DirectionalLight(0xffe6c8, 1.2);
  key.position.set(-4, 8, 5); scene.add(key);
  const fill = new THREE.PointLight(BRAND, 2.2, 18, 1.6);
  fill.position.set(3.2, 2.8, 2.2); scene.add(fill);
  const lamp = new THREE.PointLight(WARM, 2.6, 14, 1.6);
  lamp.position.set(-1.5, 2.8, 0.4); scene.add(lamp);
  const approveLight = new THREE.PointLight(WARM, 1.6, 8, 2);
  approveLight.position.set(3.4, 1.6, -1.6); scene.add(approveLight);

  const roomFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.MeshStandardMaterial({ color: 0x0a1220, metalness: 0.04, roughness: 0.94 })
  );
  roomFloor.rotation.x = -Math.PI / 2;
  scene.add(roomFloor);

  const deskGroup = new THREE.Group();
  scene.add(deskGroup);

  const deskTop = new THREE.Mesh(
    new THREE.BoxGeometry(8.2, 0.2, 5.0),
    new THREE.MeshStandardMaterial({ color: DESK, metalness: 0.22, roughness: 0.48 })
  );
  deskTop.position.set(0.4, 0.1, -0.4);
  deskGroup.add(deskTop);

  const accent = new THREE.Mesh(
    new THREE.BoxGeometry(6.2, 0.03, 0.06),
    new THREE.MeshStandardMaterial({ color: BRAND, emissive: BRAND, emissiveIntensity: 0.65, roughness: 0.3 })
  );
  accent.position.set(0.4, 0.22, 2.0);
  deskGroup.add(accent);

  const legMat = new THREE.MeshStandardMaterial({ color: 0x121a28, metalness: 0.45, roughness: 0.4 });
  for (const [lx, lz] of [[-3.4, 1.6], [4.0, 1.6], [-3.4, -2.4], [4.0, -2.4]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.2, 0.16), legMat);
    leg.position.set(lx, -0.55, lz);
    deskGroup.add(leg);
  }

  const dustCount = 150;
  const dustGeo = new THREE.BufferGeometry();
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 10;
    dustPos[i * 3 + 1] = Math.random() * 4;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 9;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  scene.add(new THREE.Points(dustGeo, new THREE.PointsMaterial({
    color: 0xb9c8e6, size: 0.02, transparent: true, opacity: 0.3, depthWrite: false
  })));
  const dust = scene.children[scene.children.length - 1];

  // Office boards — always billboarded so labels stay readable
  const phone = board(makePhoneCard(), 1.05, 1.6);
  phone.position.set(-2.6, 1.15, 0.7);
  deskGroup.add(phone);

  const quote = board(makeQuoteCard(), 1.25, 1.65);
  quote.position.set(-0.85, 1.2, 0.35);
  deskGroup.add(quote);

  const schedule = board(makeScheduleCard(), 1.55, 1.6);
  schedule.position.set(1.35, 1.2, 0.2);
  deskGroup.add(schedule);

  const messages = board(makeMessagesCard(), 1.55, 1.2);
  messages.position.set(3.15, 1.05, -0.7);
  deskGroup.add(messages);

  const approvePad = new THREE.Group();
  const padFrameMat = new THREE.MeshStandardMaterial({
    color: 0x121a2a, metalness: 0.35, roughness: 0.4, emissive: WARM, emissiveIntensity: 0.4
  });
  approvePad.add(new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.25, 0.1), padFrameMat));
  let approveTex = makeApproveCard(false);
  const padScreen = board(approveTex, 1.85, 1.1);
  padScreen.position.z = 0.06;
  approvePad.add(padScreen);
  approvePad.position.set(3.4, 1.15, -1.6);
  scene.add(approvePad);

  const mug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.14, 0.3, 18),
    new THREE.MeshStandardMaterial({ color: 0x2a3548, roughness: 0.55 })
  );
  mug.position.set(3.5, 0.35, 1.1);
  deskGroup.add(mug);

  const notepad = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 0.04, 1.05),
    new THREE.MeshStandardMaterial({ color: PAPER, roughness: 0.85 })
  );
  notepad.position.set(-2.4, 0.22, -1.3);
  notepad.rotation.y = 0.35;
  deskGroup.add(notepad);

  const labelMeshes = [
    { mesh: board(makeLabelTexture('Missed call', { sub: 'Shop phone', tone: 'warm' }), 1.55, 0.58), pos: [-2.6, 2.2, 0.7], home: phone },
    { mesh: board(makeLabelTexture('Waiting quote', { sub: 'Needs a person', tone: 'brand' }), 1.7, 0.58), pos: [-0.85, 2.25, 0.35], home: quote },
    { mesh: board(makeLabelTexture("Today's schedule", { tone: 'brand', w: 680, h: 220 }), 1.75, 0.55), pos: [1.35, 2.25, 0.2], home: schedule },
    { mesh: board(makeLabelTexture('Messages', { sub: 'Waiting', tone: 'warm', w: 520, h: 220 }), 1.5, 0.55), pos: [3.15, 1.95, -0.7], home: messages }
  ];
  for (const item of labelMeshes) {
    item.mesh.position.set(...item.pos);
    deskGroup.add(item.mesh);
  }
  const approveLabel = board(makeLabelTexture('Approve', { sub: 'Person decides', tone: 'warm', w: 480, h: 200 }), 1.35, 0.52);
  approveLabel.position.set(3.4, 2.15, -1.05);
  scene.add(approveLabel);

  const billboards = [phone, quote, schedule, messages, ...labelMeshes.map((l) => l.mesh), approveLabel];

  const ticketMat = new THREE.MeshBasicMaterial({
    color: 0xffffff, transparent: true, depthWrite: false, side: THREE.DoubleSide
  });
  const ticket = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.85), ticketMat);
  ticket.position.set(...TICKET_POS);
  ticket.scale.setScalar(0);
  scene.add(ticket);
  billboards.push(ticket);
  let ticketTex = null;

  const camCur = v3(STATIONS.hero.cam);
  const lookCur = v3(STATIONS.hero.look);
  const camT = v3(STATIONS.hero.cam);
  const lookT = v3(STATIONS.hero.look);
  const approveCur = v3(STATIONS.hero.approve);
  const approveT = v3(STATIONS.hero.approve);
  let dimCur = 0;
  let dimTgt = 0;
  const pointer = { x: 0, y: 0 };
  window.addEventListener('pointermove', (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  }, { passive: true });

  const clock = new THREE.Clock();
  let running = true;
  let paused = false;
  let idleTimer = null;
  let approvedGlow = false;
  const bobItems = [
    { obj: phone, base: 1.15, phase: 0, amp: 0.03 },
    { obj: quote, base: 1.2, phase: 1.1, amp: 0.025 },
    { obj: schedule, base: 1.2, phase: 2.0, amp: 0.02 },
    { obj: messages, base: 1.05, phase: 0.6, amp: 0.025 }
  ];

  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(h, 1);
    camera.updateProjectionMatrix();
  }

  function setApproveVisual(approved) {
    if (approveTex) approveTex.dispose();
    approveTex = makeApproveCard(approved);
    padScreen.material.map = approveTex;
    padScreen.material.needsUpdate = true;
    padFrameMat.emissive = new THREE.Color(approved ? OK : WARM);
    padFrameMat.emissiveIntensity = approved ? 0.65 : 0.4;
    approveLight.color.setHex(approved ? OK : WARM);
  }

  function tick() {
    if (!running || paused) return;
    requestAnimationFrame(tick);
    const t = clock.getElapsedTime();

    dust.rotation.y = t * 0.008;
    const pos = dust.geometry.attributes.position;
    for (let i = 0; i < pos.count; i += 4) {
      let y = pos.getY(i) + 0.0015;
      if (y > 4) y = 0.1;
      pos.setY(i, y);
    }
    pos.needsUpdate = true;

    for (const b of bobItems) {
      b.obj.position.y = b.base + Math.sin(t * 1.5 + b.phase) * b.amp;
    }

    camCur.lerp(camT, 0.06);
    lookCur.lerp(lookT, 0.06);
    approveCur.lerp(approveT, 0.08);
    approvePad.position.set(approveCur.x, 1.15, approveCur.z);
    approveLabel.position.set(approveCur.x, 2.15, approveCur.z + 0.55);
    approveLight.position.set(approveCur.x, 1.7, approveCur.z);

    dimCur += (dimTgt - dimCur) * 0.06;
    canvas.style.opacity = String(1 - dimCur * 0.2);
    camera.position.set(camCur.x + pointer.x * 0.28, camCur.y + pointer.y * 0.16, camCur.z);
    camera.lookAt(lookCur.x + pointer.x * 0.1, lookCur.y, lookCur.z);

    for (const b of billboards) {
      if (b.visible && (b === ticket ? b.scale.x > 0 : true)) {
        b.quaternion.copy(camera.quaternion);
      }
    }
    // Keep approve frame facing camera too
    approvePad.quaternion.copy(camera.quaternion);

    const pulse = 0.35 + Math.sin(t * 2.6) * 0.15;
    if (!approvedGlow) padFrameMat.emissiveIntensity = pulse + 0.28;
    renderer.render(scene, camera);
  }

  function resume() {
    if (!paused) return;
    paused = false;
    clock.start();
    tick();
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

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      pause();
      clearTimeout(idleTimer);
    } else {
      resume();
      resetIdleTimer();
    }
  });

  ['scroll', 'pointermove', 'touchstart', 'keydown'].forEach(evt => {
    window.addEventListener(evt, resetIdleTimer, { passive: true });
  });

  resize();
  resetIdleTimer();
  tick();

  return {
    setStation(from, to, t) {
      const A = STATIONS[from] || STATIONS.hero;
      const B = STATIONS[to] || A;
      const k = t * t * (3 - 2 * t);
      camT.lerpVectors(v3(A.cam), v3(B.cam), k);
      lookT.lerpVectors(v3(A.look), v3(B.look), k);
      approveT.lerpVectors(v3(A.approve), v3(B.approve), k);
      dimTgt = (A.dim ?? 0) + ((B.dim ?? 0) - (A.dim ?? 0)) * k;
      const onDemo = from === 'demo' || to === 'demo';
      if (!onDemo && ticket.scale.x > 0) ticket.scale.setScalar(0);
      else if (onDemo && ticketTex && ticket.scale.x === 0) ticket.scale.setScalar(1);
    },
    setTicket(data) {
      if (!data) {
        ticket.scale.setScalar(0);
        approvedGlow = false;
        setApproveVisual(false);
        return;
      }
      if (ticketTex) ticketTex.dispose();
      ticketTex = makeTicketTexture(data);
      ticketMat.map = ticketTex;
      ticketMat.needsUpdate = true;
      ticket.scale.setScalar(1);
      approvedGlow = (data.status || '').toUpperCase() === 'APPROVED';
      setApproveVisual(approvedGlow);
    },
    resize,
    dispose() {
      running = false;
      paused = true;
      clearTimeout(idleTimer);
      observer.disconnect();
      renderer.dispose();
    }
  };
}
