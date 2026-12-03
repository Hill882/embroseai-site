import * as THREE from 'three';

const INK = 0x070c16;
const BRAND = 0x0b5fff;
const WARM = 0xffb347;
const OK = 0x19a35b;
const PAPER = 0xe8eefb;
const DESK = 0x1a2438;

// Camera steers into empty pockets: hero looks RIGHT at the desk (copy stays left), demo looks LEFT, dense sections pull far + dim hard.
const STATIONS = {
  hero:     { cam: [1.5, 4.8, 9.0], look: [9.8, -0.6, -0.8], approve: [10.6, 0, -1.4], dim: 0 },
  demo:     { cam: [-4.8, 2.8, 5.6], look: [-2.9, 0.55, -0.4], approve: [-3.1, 0, -1.0], dim: 0.04 },
  automate: { cam: [0.5, 9.5, 16.5], look: [0.2, -2.4, -7.0], approve: [0.3, 0, -7.5], dim: 0.78 },
  services: { cam: [0.6, 10.2, 17.5], look: [0.2, -2.8, -7.5], approve: [0.3, 0, -8.0], dim: 0.88 },
  crew:     { cam: [0.7, 10.4, 17.8], look: [0.2, -2.8, -7.6], approve: [0.3, 0, -8.1], dim: 0.9 },
  local:    { cam: [1.8, 4.6, 8.8], look: [9.5, -0.4, -0.6], approve: [10.2, 0, -1.2], dim: 0.16 },
  how:      { cam: [0.5, 9.8, 16.8], look: [0.2, -2.5, -7.2], approve: [0.3, 0, -7.7], dim: 0.82 },
  about:    { cam: [0.5, 10.0, 17.0], look: [0.2, -2.6, -7.3], approve: [0.3, 0, -7.8], dim: 0.84 },
  faq:      { cam: [0.6, 10.6, 18.0], look: [0.1, -3.0, -7.8], approve: [0.2, 0, -8.3], dim: 0.92 },
  contact:  { cam: [0.4, 9.2, 16.0], look: [0.1, -2.2, -7.0], approve: [0.2, 0, -7.6], dim: 0.8 }
};
const TICKET_POS = [-3.0, 1.15, 0.4];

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

function makeTicketTexture({ title, meta, amount, status, statusColor }) {
  return canvasTexture((ctx) => {
    ctx.fillStyle = '#f4f7fc';
    roundRect(ctx, 16, 16, 992, 480, 28); ctx.fill();
    ctx.strokeStyle = 'rgba(11,20,36,0.16)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = statusColor || '#8fb4ff';
    roundRect(ctx, 48, 48, 240, 56, 14); ctx.fill();
    ctx.fillStyle = '#0b1424';
    ctx.font = '600 32px "IBM Plex Sans", system-ui, sans-serif';
    ctx.fillText(status || '', 72, 86);
    ctx.font = '800 60px Syne, system-ui, sans-serif';
    ctx.fillText(title || '', 48, 200);
    ctx.fillStyle = '#4a5870';
    ctx.font = '500 30px "IBM Plex Sans", system-ui, sans-serif';
    wrapText(ctx, meta || '', 48, 260, 920, 40);
    ctx.fillStyle = '#0b5fff';
    ctx.font = '700 58px Syne, system-ui, sans-serif';
    ctx.fillText(amount || '', 48, 430);
  }, 1024, 512);
}

function makePhoneFace() {
  return canvasTexture((ctx, W, H) => {
    ctx.fillStyle = '#0a1220';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#19a35b';
    ctx.beginPath(); ctx.arc(W / 2, H * 0.28, 42, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffb347';
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(W / 2, H * 0.28, 68, -1.0, 1.0); ctx.stroke();
    ctx.fillStyle = '#ffb347';
    ctx.font = '800 44px Syne, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Missed call', W / 2, H * 0.58);
    ctx.fillStyle = '#9aa8c0';
    ctx.font = '500 28px "IBM Plex Sans", system-ui, sans-serif';
    ctx.fillText('Shop phone', W / 2, H * 0.7);
    ctx.fillStyle = '#e8eefb';
    ctx.font = '600 30px "IBM Plex Sans", system-ui, sans-serif';
    ctx.fillText('1 new', W / 2, H * 0.84);
  }, 360, 520);
}

function makeQuoteFace() {
  return canvasTexture((ctx, W, H) => {
    ctx.fillStyle = '#edf1f8';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#d7dee9';
    ctx.fillRect(0, 0, W, 22);
    ctx.fillStyle = '#0b1424';
    ctx.font = '800 52px Syne, system-ui, sans-serif';
    ctx.fillText('Quote', 36, 90);
    ctx.strokeStyle = '#0b5fff';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(36, 110); ctx.lineTo(200, 110); ctx.stroke();
    ctx.fillStyle = '#5a6a82';
    ctx.font = '500 30px "IBM Plex Sans", system-ui, sans-serif';
    ['Service visit', 'Labor + parts', 'Ready to send'].forEach((line, i) => {
      ctx.fillText(line, 36, 170 + i * 48);
    });
    // Waiting stamp — short plain word, not a case study
    ctx.fillStyle = 'rgba(255,179,71,0.2)';
    roundRect(ctx, 36, H - 120, 220, 64, 12); ctx.fill();
    ctx.strokeStyle = '#ffb347';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#ffb347';
    ctx.font = '800 34px Syne, system-ui, sans-serif';
    ctx.fillText('Waiting', 60, H - 76);
    ctx.strokeStyle = 'rgba(90,106,130,0.3)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const y = 330 + i * 32;
      ctx.beginPath(); ctx.moveTo(36, y); ctx.lineTo(W - 40, y); ctx.stroke();
    }
  }, 480, 620);
}

function makeScheduleFace() {
  return canvasTexture((ctx, W, H) => {
    ctx.fillStyle = '#101b30';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#0b5fff';
    ctx.fillRect(0, 0, W, 90);
    ctx.fillStyle = '#fff';
    ctx.font = '800 36px Syne, system-ui, sans-serif';
    ctx.fillText("Today's schedule", 28, 58);
    const slots = [
      ['9:00', 'Estimate', false],
      ['11:30', 'Follow-up', true],
      ['2:00', 'Site visit', false],
      ['4:30', 'Call back', false]
    ];
    slots.forEach(([time, job, hot], i) => {
      const y = 118 + i * 95;
      ctx.fillStyle = hot ? 'rgba(255,179,71,0.28)' : 'rgba(11,95,255,0.16)';
      roundRect(ctx, 22, y, W - 44, 78, 14); ctx.fill();
      ctx.fillStyle = '#e8eefb';
      ctx.font = '700 30px "IBM Plex Sans", system-ui, sans-serif';
      ctx.fillText(time, 40, y + 48);
      ctx.font = '500 28px "IBM Plex Sans", system-ui, sans-serif';
      ctx.fillText(job, 160, y + 48);
    });
  }, 520, 540);
}

function makeMessagesFace() {
  return canvasTexture((ctx, W, H) => {
    ctx.fillStyle = '#101b30';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#e8eefb';
    ctx.font = '800 36px Syne, system-ui, sans-serif';
    ctx.fillText('Messages', 28, 54);
    ctx.fillStyle = '#ffb347';
    ctx.font = '600 24px "IBM Plex Sans", system-ui, sans-serif';
    ctx.fillText('Waiting', 28, 90);
    const rows = [
      ['Customer', 'Can you send the quote?', '#ffb347'],
      ['Shop phone', 'Missed · call back', '#0b5fff'],
      ['Crew note', 'Ready for approval', '#19a35b']
    ];
    rows.forEach(([who, preview, color], i) => {
      const y = 120 + i * 100;
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      roundRect(ctx, 20, y, W - 40, 84, 14); ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(52, y + 42, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e8eefb';
      ctx.font = '700 26px "IBM Plex Sans", system-ui, sans-serif';
      ctx.fillText(who, 78, y + 34);
      ctx.fillStyle = '#9aa8c0';
      ctx.font = '500 24px "IBM Plex Sans", system-ui, sans-serif';
      ctx.fillText(preview, 78, y + 64);
    });
  }, 520, 440);
}

function makeApproveFace(approved) {
  return canvasTexture((ctx, W, H) => {
    const edge = approved ? '#19a35b' : '#ffb347';
    ctx.fillStyle = '#101b30';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = edge;
    ctx.lineWidth = 14;
    ctx.strokeRect(10, 10, W - 20, H - 20);
    ctx.fillStyle = '#e8eefb';
    ctx.font = '800 58px Syne, system-ui, sans-serif';
    ctx.fillText(approved ? 'Approved' : 'Approve', 48, 120);
    ctx.fillStyle = '#9aa8c0';
    ctx.font = '500 28px "IBM Plex Sans", system-ui, sans-serif';
    ctx.fillText(approved ? 'A person signed off' : 'A person decides', 48, 175);
    ctx.fillStyle = edge;
    roundRect(ctx, 48, 230, 240, 90, 20); ctx.fill();
    ctx.fillStyle = '#0b1424';
    ctx.font = '800 36px Syne, system-ui, sans-serif';
    ctx.fillText(approved ? 'Done' : 'Hold', 110, 288);
  }, 640, 380);
}

export function createFloor(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setClearColor(INK, 1);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(INK);
  scene.fog = new THREE.Fog(INK, 10, 28);

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 55);
  camera.position.fromArray(STATIONS.hero.cam);
  camera.lookAt(v3(STATIONS.hero.look));

  scene.add(new THREE.HemisphereLight(0x3a5aaa, 0x1a140c, 0.65));
  const key = new THREE.DirectionalLight(0xffe6c8, 1.15);
  key.position.set(-5, 9, 4); scene.add(key);
  const fill = new THREE.PointLight(BRAND, 1.8, 16, 1.7);
  fill.position.set(5.5, 2.8, 2.0); scene.add(fill);
  const lamp = new THREE.PointLight(WARM, 2.0, 12, 1.7);
  lamp.position.set(2.5, 2.6, 1.0); scene.add(lamp);
  const approveLight = new THREE.PointLight(WARM, 1.5, 8, 2);
  approveLight.position.set(5.0, 1.6, -1.4); scene.add(approveLight);

  const roomFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.MeshStandardMaterial({ color: 0x0a1220, metalness: 0.04, roughness: 0.95 })
  );
  roomFloor.rotation.x = -Math.PI / 2;
  scene.add(roomFloor);

  // Desk — far right / slightly back so hero copy stays a quiet left/center pocket
  const deskGroup = new THREE.Group();
  deskGroup.position.set(7.2, 0, -0.6);
  scene.add(deskGroup);

  const deskTop = new THREE.Mesh(
    new THREE.BoxGeometry(7.4, 0.18, 4.4),
    new THREE.MeshStandardMaterial({ color: DESK, metalness: 0.2, roughness: 0.52 })
  );
  deskTop.position.set(0.6, 0.09, -0.3);
  deskGroup.add(deskTop);

  // Subtle front edge — desk trim, not a sci-fi rail
  const trim = new THREE.Mesh(
    new THREE.BoxGeometry(6.6, 0.04, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x2a3a55, metalness: 0.3, roughness: 0.45, emissive: BRAND, emissiveIntensity: 0.18 })
  );
  trim.position.set(0.6, 0.2, 1.85);
  deskGroup.add(trim);

  const legMat = new THREE.MeshStandardMaterial({ color: 0x121a28, metalness: 0.4, roughness: 0.42 });
  for (const [lx, lz] of [[-2.7, 1.5], [3.7, 1.5], [-2.7, -2.1], [3.7, -2.1]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.1, 0.14), legMat);
    leg.position.set(lx, -0.5, lz);
    deskGroup.add(leg);
  }

  const dustCount = 120;
  const dustGeo = new THREE.BufferGeometry();
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = 1 + Math.random() * 8;
    dustPos[i * 3 + 1] = Math.random() * 3.5;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 7;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
    color: 0xb9c8e6, size: 0.018, transparent: true, opacity: 0.28, depthWrite: false
  }));
  scene.add(dust);

  // --- Shop phone (landline shape) ---
  const phone = new THREE.Group();
  const phoneBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.22, 1.15),
    new THREE.MeshStandardMaterial({ color: 0x151f32, metalness: 0.35, roughness: 0.4 })
  );
  phone.add(phoneBase);
  const phoneCradle = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 0.08, 0.2),
    new THREE.MeshStandardMaterial({ color: 0x1c273c, metalness: 0.3, roughness: 0.45 })
  );
  phoneCradle.position.set(0, 0.15, -0.4);
  phone.add(phoneCradle);
  const handset = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.12, 0.85),
    new THREE.MeshStandardMaterial({ color: 0x1a2438, metalness: 0.3, roughness: 0.4 })
  );
  handset.position.set(0, 0.28, -0.35);
  phone.add(handset);
  const phoneScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.55, 0.78),
    new THREE.MeshBasicMaterial({ map: makePhoneFace() })
  );
  phoneScreen.rotation.x = -Math.PI / 2.4;
  phoneScreen.position.set(0, 0.2, 0.22);
  phone.add(phoneScreen);
  phone.position.set(-1.8, 0.28, 0.7);
  phone.rotation.y = 0.4;
  deskGroup.add(phone);

  // --- Waiting quote (paper flat on desk — recognizable sheet) ---
  const quoteGroup = new THREE.Group();
  const paperUnder = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 0.02, 1.5),
    new THREE.MeshStandardMaterial({ color: 0xd5dde9, roughness: 0.9 })
  );
  paperUnder.position.set(0.05, 0, 0.04);
  paperUnder.rotation.y = 0.1;
  quoteGroup.add(paperUnder);
  const quoteSheet = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 1.45),
    new THREE.MeshBasicMaterial({ map: makeQuoteFace() })
  );
  quoteSheet.rotation.x = -Math.PI / 2.08;
  quoteSheet.rotation.z = -0.14;
  quoteSheet.position.y = 0.03;
  quoteGroup.add(quoteSheet);
  quoteGroup.position.set(0.05, 0.2, 0.55);
  deskGroup.add(quoteGroup);

  // --- Desk calendar (low stand — stays under type) ---
  const calGroup = new THREE.Group();
  const calBase = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.08, 0.55),
    new THREE.MeshStandardMaterial({ color: 0x121a28, roughness: 0.5 })
  );
  calBase.position.set(0, 0, 0.18);
  calGroup.add(calBase);
  const calFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.35, 1.15),
    new THREE.MeshBasicMaterial({ map: makeScheduleFace() })
  );
  calFace.position.set(0, 0.55, 0.02);
  calFace.rotation.x = -0.55;
  calGroup.add(calFace);
  calGroup.position.set(1.85, 0.2, 0.4);
  deskGroup.add(calGroup);

  // --- Messages tablet (reclined on desk) ---
  const msgGroup = new THREE.Group();
  const msgFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 1.05, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x151f32, metalness: 0.4, roughness: 0.4 })
  );
  msgGroup.add(msgFrame);
  const msgFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.36, 0.92),
    new THREE.MeshBasicMaterial({ map: makeMessagesFace() })
  );
  msgFace.position.z = 0.045;
  msgGroup.add(msgFace);
  msgGroup.position.set(3.5, 0.55, -0.2);
  msgGroup.rotation.x = -1.05;
  msgGroup.rotation.y = -0.25;
  deskGroup.add(msgGroup);

  // --- Approve tablet (steered by station; reclined so it stays in the pocket) ---
  const approvePad = new THREE.Group();
  const padFrameMat = new THREE.MeshStandardMaterial({
    color: 0x121a2a, metalness: 0.35, roughness: 0.4, emissive: WARM, emissiveIntensity: 0.35
  });
  approvePad.add(new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.05, 0.09), padFrameMat));
  let approveTex = makeApproveFace(false);
  const padScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.55, 0.92),
    new THREE.MeshBasicMaterial({ map: approveTex })
  );
  padScreen.position.z = 0.05;
  approvePad.add(padScreen);
  approvePad.position.set(9.4, 0.55, -2.2);
  approvePad.rotation.x = -1.0;
  scene.add(approvePad);

  const notepad = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 0.03, 0.95),
    new THREE.MeshStandardMaterial({ color: PAPER, roughness: 0.85 })
  );
  notepad.position.set(-2.0, 0.2, -1.15);
  notepad.rotation.y = 0.4;
  deskGroup.add(notepad);

  const billboards = [];

  const ticketMat = new THREE.MeshBasicMaterial({
    color: 0xffffff, transparent: true, depthWrite: false, side: THREE.DoubleSide
  });
  const ticket = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 0.78), ticketMat);
  ticket.position.set(...TICKET_POS);
  ticket.scale.setScalar(0);
  scene.add(ticket);
  billboards.push(ticket);
  let ticketTex = null;
  let onDemo = false;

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

  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(h, 1);
    camera.updateProjectionMatrix();
  }

  function setApproveVisual(approved) {
    if (approveTex) approveTex.dispose();
    approveTex = makeApproveFace(approved);
    padScreen.material.map = approveTex;
    padScreen.material.needsUpdate = true;
    padFrameMat.emissive = new THREE.Color(approved ? OK : WARM);
    padFrameMat.emissiveIntensity = approved ? 0.6 : 0.35;
    approveLight.color.setHex(approved ? OK : WARM);
  }

  function syncTicketVisibility() {
    ticket.scale.setScalar(onDemo && ticketTex ? 1 : 0);
  }

  function tick() {
    if (!running || paused) return;
    requestAnimationFrame(tick);
    const t = clock.getElapsedTime();

    dust.rotation.y = t * 0.008;
    const pos = dust.geometry.attributes.position;
    for (let i = 0; i < pos.count; i += 4) {
      let y = pos.getY(i) + 0.0014;
      if (y > 3.5) y = 0.1;
      pos.setY(i, y);
    }
    pos.needsUpdate = true;

    // Soft desk life
    phone.position.y = 0.28 + Math.sin(t * 2.0) * 0.012;
    quoteGroup.rotation.z = -0.14 + Math.sin(t * 0.8) * 0.01;
    calFace.rotation.x = -0.55 + Math.sin(t * 0.9 + 1) * 0.02;
    msgGroup.position.y = 0.55 + Math.sin(t * 1.3 + 0.5) * 0.012;

    camCur.lerp(camT, 0.06);
    lookCur.lerp(lookT, 0.06);
    approveCur.lerp(approveT, 0.08);
    approvePad.position.set(approveCur.x, 0.55, approveCur.z);
    approveLight.position.set(approveCur.x, 1.2, approveCur.z);

    dimCur += (dimTgt - dimCur) * 0.06;
    canvas.style.opacity = String(1 - dimCur * 0.78);
    // Sink / shrink the desk in dense text sections so boards don't punch through cards
    const sink = dimCur * 2.4;
    deskGroup.position.y = -sink;
    deskGroup.scale.setScalar(Math.max(0.2, 1 - dimCur * 0.75));
    camera.position.set(camCur.x + pointer.x * 0.22, camCur.y + pointer.y * 0.12, camCur.z);
    camera.lookAt(lookCur.x + pointer.x * 0.08, lookCur.y, lookCur.z);

    // Keep approve pad readable without standing it into the hero type
    if (onDemo) {
      approvePad.lookAt(camera.position.x, approvePad.position.y + 0.2, camera.position.z);
    } else {
      approvePad.rotation.x = -1.0;
      approvePad.rotation.y = -0.35;
      approvePad.rotation.z = 0;
    }
    if (ticket.scale.x > 0) {
      ticket.lookAt(camera.position.x, camera.position.y - 0.1, camera.position.z);
    }

    const pulse = 0.3 + Math.sin(t * 2.5) * 0.12;
    if (!approvedGlow) padFrameMat.emissiveIntensity = pulse + 0.25;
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

  const api = {
    setStation(from, to, t) {
      const A = STATIONS[from] || STATIONS.hero;
      const B = STATIONS[to] || A;
      const k = t * t * (3 - 2 * t);
      camT.lerpVectors(v3(A.cam), v3(B.cam), k);
      lookT.lerpVectors(v3(A.look), v3(B.look), k);
      approveT.lerpVectors(v3(A.approve), v3(B.approve), k);
      dimTgt = (A.dim ?? 0) + ((B.dim ?? 0) - (A.dim ?? 0)) * k;
      // Primary station only — do not treat hero→demo scrub as demo (that put the sample ticket on the hero desk).
      onDemo = from === 'demo';
      syncTicketVisibility();
    },
    setTicket(data) {
      if (!data) {
        if (ticketTex) { ticketTex.dispose(); ticketTex = null; }
        ticket.scale.setScalar(0);
        approvedGlow = false;
        setApproveVisual(false);
        return;
      }
      if (ticketTex) ticketTex.dispose();
      ticketTex = makeTicketTexture(data);
      ticketMat.map = ticketTex;
      ticketMat.needsUpdate = true;
      // Never force the sample ticket onto the hero desk — only show on demo station
      syncTicketVisibility();
      approvedGlow = (data.status || '').toUpperCase() === 'APPROVED';
      // Approve pad may react to demo progress globally; the paper ticket stays demo-only
      if (onDemo) setApproveVisual(approvedGlow);
      else setApproveVisual(false);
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
  return api;
}
