import * as THREE from 'three';

const INK = 0x070c16;
const BRAND = 0x0b5fff;
const WARM = 0xffb347;
const OK = 0x19a35b;
const PAPER = 0xe8eefb;
const DESK = 0x1a2438;

// Presence like the old Approval Floor: scene stays visible around type.
// Approve steers into empty pockets. Dim is mild — quieter, never vanished.
const STATIONS = {
  // lookAt is screen-center. Aim above/left of the desk so the set sits in the lower-right
  // pocket under the H1 — resting frame keeps the whole phone (base included) in-viewport.
  hero:     { cam: [1.7, 5.0, 11.8], look: [5.9, 2.2, 0.35], approve: [9.9, 0, 1.0], dim: 0 },
  demo:     { cam: [-4.0, 2.7, 5.4], look: [-2.4, 0.7, -0.6], approve: [-2.6, 0, -1.0], dim: 0.05 },
  automate: { cam: [0.4, 7.2, 15.5], look: [0.6, 0.1, -5.5], approve: [1.0, 0, -4.5], dim: 0.34 },
  services: { cam: [0.5, 7.6, 16.2], look: [0.5, 0.15, -6.0], approve: [0.8, 0, -5.0], dim: 0.42 },
  crew:     { cam: [0.5, 7.8, 16.5], look: [0.5, 0.15, -6.2], approve: [0.8, 0, -5.2], dim: 0.44 },
  local:    { cam: [1.3, 5.1, 10.8], look: [5.6, 2.35, 0.25], approve: [9.5, 0, 1.1], dim: 0.22 },
  how:      { cam: [0.4, 7.4, 15.8], look: [0.5, 0.1, -5.6], approve: [0.9, 0, -4.6], dim: 0.38 },
  about:    { cam: [0.4, 7.5, 16.0], look: [0.5, 0.1, -5.8], approve: [0.8, 0, -4.8], dim: 0.4 },
  faq:      { cam: [0.5, 8.0, 16.8], look: [0.4, 0.1, -6.4], approve: [0.7, 0, -5.4], dim: 0.48 },
  contact:  { cam: [0.3, 6.8, 15.2], look: [0.3, -0.1, -6.0], approve: [0.6, 0, -5.0], dim: 0.36 }
};
const TICKET_POS = [-2.5, 1.25, 0.5];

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
    ctx.beginPath(); ctx.arc(W / 2, H * 0.28, 46, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffb347';
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(W / 2, H * 0.28, 74, -1.0, 1.0); ctx.stroke();
    ctx.fillStyle = '#ffb347';
    ctx.font = '800 48px Syne, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Missed call', W / 2, H * 0.58);
    ctx.fillStyle = '#9aa8c0';
    ctx.font = '500 30px "IBM Plex Sans", system-ui, sans-serif';
    ctx.fillText('Shop phone', W / 2, H * 0.72);
    ctx.fillStyle = '#e8eefb';
    ctx.font = '600 32px "IBM Plex Sans", system-ui, sans-serif';
    ctx.fillText('1 new', W / 2, H * 0.86);
  }, 400, 560);
}

function makeQuoteFace() {
  return canvasTexture((ctx, W, H) => {
    ctx.fillStyle = '#edf1f8';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#d7dee9';
    ctx.fillRect(0, 0, W, 28);
    ctx.fillStyle = '#ffb347';
    roundRect(ctx, 22, 36, W - 44, 72, 16); ctx.fill();
    ctx.fillStyle = '#0b1424';
    ctx.font = '800 48px Syne, system-ui, sans-serif';
    ctx.fillText('Waiting quote', 40, 86);
    ctx.fillStyle = '#0b1424';
    ctx.font = '700 40px Syne, system-ui, sans-serif';
    ctx.fillText('Quote', 36, 160);
    ctx.strokeStyle = '#0b5fff';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(36, 172); ctx.lineTo(220, 172); ctx.stroke();
    ctx.fillStyle = '#5a6a82';
    ctx.font = '500 32px "IBM Plex Sans", system-ui, sans-serif';
    ['Service visit', 'Labor + parts', 'Ready to send'].forEach((line, i) => {
      ctx.fillText(line, 36, 230 + i * 52);
    });
    ctx.strokeStyle = 'rgba(90,106,130,0.28)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const y = 350 + i * 34;
      ctx.beginPath(); ctx.moveTo(36, y); ctx.lineTo(W - 40, y); ctx.stroke();
    }
  }, 520, 680);
}

function makeScheduleFace() {
  return canvasTexture((ctx, W, H) => {
    ctx.fillStyle = '#101b30';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#0b5fff';
    ctx.fillRect(0, 0, W, 100);
    ctx.fillStyle = '#fff';
    ctx.font = '800 40px Syne, system-ui, sans-serif';
    ctx.fillText("Today's schedule", 28, 64);
    const slots = [
      ['9:00', 'Estimate', false],
      ['11:30', 'Follow-up', true],
      ['2:00', 'Site visit', false],
      ['4:30', 'Call back', false]
    ];
    slots.forEach(([time, job, hot], i) => {
      const y = 128 + i * 100;
      ctx.fillStyle = hot ? 'rgba(255,179,71,0.28)' : 'rgba(11,95,255,0.16)';
      roundRect(ctx, 22, y, W - 44, 82, 14); ctx.fill();
      ctx.fillStyle = '#e8eefb';
      ctx.font = '700 32px "IBM Plex Sans", system-ui, sans-serif';
      ctx.fillText(time, 40, y + 52);
      ctx.font = '500 30px "IBM Plex Sans", system-ui, sans-serif';
      ctx.fillText(job, 170, y + 52);
    });
  }, 560, 560);
}

function makeMessagesFace() {
  return canvasTexture((ctx, W, H) => {
    ctx.fillStyle = '#101b30';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#e8eefb';
    ctx.font = '800 40px Syne, system-ui, sans-serif';
    ctx.fillText('Messages', 28, 58);
    ctx.fillStyle = '#ffb347';
    ctx.font = '600 26px "IBM Plex Sans", system-ui, sans-serif';
    ctx.fillText('Waiting', 28, 96);
    const rows = [
      ['Customer', 'Can you send the quote?', '#ffb347'],
      ['Shop phone', 'Missed · call back', '#0b5fff'],
      ['Crew note', 'Ready for approval', '#19a35b']
    ];
    rows.forEach(([who, preview, color], i) => {
      const y = 128 + i * 108;
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      roundRect(ctx, 20, y, W - 40, 90, 14); ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(54, y + 45, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e8eefb';
      ctx.font = '700 28px "IBM Plex Sans", system-ui, sans-serif';
      ctx.fillText(who, 82, y + 36);
      ctx.fillStyle = '#9aa8c0';
      ctx.font = '500 26px "IBM Plex Sans", system-ui, sans-serif';
      ctx.fillText(preview, 82, y + 68);
    });
  }, 560, 480);
}

function makeApproveFace(approved) {
  return canvasTexture((ctx, W, H) => {
    const edge = approved ? '#19a35b' : '#ffb347';
    ctx.fillStyle = '#101b30';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = edge;
    ctx.lineWidth = 16;
    ctx.strokeRect(12, 12, W - 24, H - 24);
    ctx.fillStyle = '#e8eefb';
    ctx.font = '800 64px Syne, system-ui, sans-serif';
    ctx.fillText(approved ? 'Approved' : 'Approve', 48, 130);
    ctx.fillStyle = '#9aa8c0';
    ctx.font = '500 30px "IBM Plex Sans", system-ui, sans-serif';
    ctx.fillText(approved ? 'A person signed off' : 'A person decides', 48, 188);
    ctx.fillStyle = edge;
    roundRect(ctx, 48, 250, 260, 100, 22); ctx.fill();
    ctx.fillStyle = '#0b1424';
    ctx.font = '800 40px Syne, system-ui, sans-serif';
    ctx.fillText(approved ? 'Done' : 'Hold', 120, 316);
  }, 680, 420);
}

export function createFloor(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setClearColor(INK, 1);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(INK);
  scene.fog = new THREE.Fog(INK, 14, 28);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);
  camera.position.fromArray(STATIONS.hero.cam);
  camera.lookAt(v3(STATIONS.hero.look));

  scene.add(new THREE.HemisphereLight(0x4a6aaa, 0x1a140c, 0.75));
  const key = new THREE.DirectionalLight(0xffe6c8, 1.25);
  key.position.set(-4, 9, 5); scene.add(key);
  const fill = new THREE.PointLight(BRAND, 2.8, 22, 1.5);
  fill.position.set(6.2, 3.4, 2.8); scene.add(fill);
  const lamp = new THREE.PointLight(WARM, 2.6, 16, 1.5);
  lamp.position.set(4.0, 3.0, 2.0); scene.add(lamp);
  const approveLight = new THREE.PointLight(WARM, 2.2, 12, 1.8);
  approveLight.position.set(8.0, 1.8, 1.2); scene.add(approveLight);

  // Quiet matte ground — no grid, no specular floor lines. Desk + objects are the subject.
  const roomFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(48, 48),
    new THREE.MeshStandardMaterial({ color: 0x080e18, metalness: 0, roughness: 1 })
  );
  roomFloor.rotation.x = -Math.PI / 2;
  scene.add(roomFloor);

  // Desk sits right of lookAt so the standing set fills the lower-right pocket
  const deskGroup = new THREE.Group();
  deskGroup.position.set(6.9, 0.05, 0.3);
  scene.add(deskGroup);

  const deskTop = new THREE.Mesh(
    new THREE.BoxGeometry(9.2, 0.2, 5.2),
    new THREE.MeshStandardMaterial({ color: DESK, metalness: 0.02, roughness: 0.88 })
  );
  deskTop.position.set(0.5, 0.1, -0.2);
  deskGroup.add(deskTop);

  const trim = new THREE.Mesh(
    new THREE.BoxGeometry(8.4, 0.05, 0.1),
    new THREE.MeshStandardMaterial({
      color: 0x2a3a55, metalness: 0.35, roughness: 0.4, emissive: BRAND, emissiveIntensity: 0.35
    })
  );
  trim.position.set(0.5, 0.22, 2.25);
  deskGroup.add(trim);

  const legMat = new THREE.MeshStandardMaterial({ color: 0x121a28, metalness: 0.4, roughness: 0.42 });
  for (const [lx, lz] of [[-3.6, 1.9], [4.4, 1.9], [-3.6, -2.4], [4.4, -2.4]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.15, 0.16), legMat);
    leg.position.set(lx, -0.52, lz);
    deskGroup.add(leg);
  }

  // Soft dust near the desk only — no floor-dot field that reads as a Tron grid
  const dustCount = 70;
  const dustGeo = new THREE.BufferGeometry();
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = 3.5 + (Math.random() - 0.2) * 8;
    dustPos[i * 3 + 1] = 0.3 + Math.random() * 1.6;
    dustPos[i * 3 + 2] = -1.5 + (Math.random() - 0.3) * 5;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
    color: 0xb9c8e6, size: 0.02, transparent: true, opacity: 0.28, depthWrite: false
  }));
  scene.add(dust);

  // --- Shop phone (large landline) ---
  const phone = new THREE.Group();
  phone.add(new THREE.Mesh(
    new THREE.BoxGeometry(1.35, 0.32, 1.7),
    new THREE.MeshStandardMaterial({ color: 0x151f32, metalness: 0.35, roughness: 0.38 })
  ));
  const cradle = new THREE.Mesh(
    new THREE.BoxGeometry(1.05, 0.12, 0.28),
    new THREE.MeshStandardMaterial({ color: 0x1c273c, metalness: 0.3, roughness: 0.42 })
  );
  cradle.position.set(0, 0.22, -0.55);
  phone.add(cradle);
  const handset = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.14, 0.95, 6, 12),
    new THREE.MeshStandardMaterial({ color: 0x1a2438, metalness: 0.3, roughness: 0.4 })
  );
  handset.rotation.z = Math.PI / 2;
  handset.position.set(0, 0.38, -0.5);
  phone.add(handset);
  // keypad dots
  const keyMat = new THREE.MeshStandardMaterial({ color: 0x2a3548, roughness: 0.5 });
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const key = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.16), keyMat);
      key.position.set(-0.28 + c * 0.28, 0.18, 0.15 + r * 0.28);
      phone.add(key);
    }
  }
  const phoneScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 1.3),
    new THREE.MeshBasicMaterial({ map: makePhoneFace() })
  );
  // Tip the screen toward the camera so "Missed call" / "Shop phone" read clearly
  phoneScreen.rotation.x = -Math.PI / 3.1;
  phoneScreen.position.set(0, 0.34, 0.28);
  phone.add(phoneScreen);
  // Phone left-front but pulled back so its base stays inside the resting viewport
  phone.position.set(-2.55, 0.38, 0.15);
  phone.rotation.y = 0.18;
  phone.scale.set(1.12, 1.12, 1.12);
  deskGroup.add(phone);

  // --- Waiting quote (tipped toward camera — "Waiting quote" label must read) ---
  const quoteGroup = new THREE.Group();
  const clipboard = new THREE.Mesh(
    new THREE.BoxGeometry(1.55, 0.06, 2.0),
    new THREE.MeshStandardMaterial({ color: 0x2a3548, metalness: 0.25, roughness: 0.55 })
  );
  quoteGroup.add(clipboard);
  const clip = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.12, 0.28),
    new THREE.MeshStandardMaterial({ color: 0x8a93a5, metalness: 0.6, roughness: 0.35 })
  );
  clip.position.set(0, 0.08, -0.85);
  quoteGroup.add(clip);
  const quoteSheet = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 1.9),
    new THREE.MeshBasicMaterial({ map: makeQuoteFace() })
  );
  // Face sits on the clipboard; group tip makes the label readable
  quoteSheet.rotation.x = -Math.PI / 2;
  quoteSheet.position.set(0, 0.06, 0.02);
  quoteGroup.add(quoteSheet);
  const pen = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.035, 0.85, 4, 8),
    new THREE.MeshStandardMaterial({ color: 0x1a2438, metalness: 0.4, roughness: 0.35 })
  );
  pen.rotation.z = 1.15;
  pen.position.set(0.35, 0.12, 0.15);
  quoteGroup.add(pen);
  quoteGroup.position.set(-0.7, 0.48, 0.2);
  quoteGroup.rotation.x = -0.72;
  quoteGroup.rotation.y = 0.22;
  quoteGroup.scale.set(1.12, 1.12, 1.12);
  deskGroup.add(quoteGroup);

  // --- Desk calendar (center — leave clear space right for Messages + Approve) ---
  const calGroup = new THREE.Group();
  const calBase = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 0.08, 0.5),
    new THREE.MeshStandardMaterial({ color: 0x121a28, roughness: 0.55 })
  );
  calBase.position.set(0, 0, 0.12);
  calGroup.add(calBase);
  const calFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.65, 1.65),
    new THREE.MeshBasicMaterial({ map: makeScheduleFace() })
  );
  calFace.position.set(0, 0.42, 0.2);
  calFace.rotation.x = -0.88;
  calGroup.add(calFace);
  const ringMat = new THREE.MeshStandardMaterial({ color: 0x8a93a5, metalness: 0.7, roughness: 0.3 });
  for (let i = 0; i < 5; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 12), ringMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(-0.6 + i * 0.3, 0.32, -0.4);
    calGroup.add(ring);
  }
  calGroup.position.set(1.05, 0.14, 0.15);
  deskGroup.add(calGroup);

  // --- Messages tablet (right of calendar, tipped so "Messages" is clear) ---
  const msgGroup = new THREE.Group();
  const msgFrame = new THREE.Mesh(
    new THREE.BoxGeometry(2.0, 1.45, 0.1),
    new THREE.MeshStandardMaterial({ color: 0x151f32, metalness: 0.35, roughness: 0.42, emissive: WARM, emissiveIntensity: 0.14 })
  );
  msgGroup.add(msgFrame);
  const msgFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.82, 1.25),
    new THREE.MeshBasicMaterial({ map: makeMessagesFace() })
  );
  msgFace.position.z = 0.06;
  msgGroup.add(msgFace);
  msgGroup.position.set(3.45, 0.55, 0.05);
  msgGroup.rotation.x = -0.7;
  msgGroup.rotation.y = -0.22;
  deskGroup.add(msgGroup);

  // --- Approve pad (far right — clear of the calendar so "Approve" is uncut) ---
  const approvePad = new THREE.Group();
  const padFrameMat = new THREE.MeshStandardMaterial({
    color: 0x121a2a, metalness: 0.35, roughness: 0.38, emissive: WARM, emissiveIntensity: 0.45
  });
  approvePad.add(new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.35, 0.12), padFrameMat));
  let approveTex = makeApproveFace(false);
  const padScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(2.0, 1.15),
    new THREE.MeshBasicMaterial({ map: approveTex })
  );
  padScreen.position.z = 0.07;
  approvePad.add(padScreen);
  approvePad.scale.set(1.0, 1.0, 1.0);
  approvePad.position.set(9.35, 0.55, 1.35);
  scene.add(approvePad);

  // Titles live on the object faces (phone / quote / calendar / messages / approve) — no floating plaques through the H1

  const ticketMat = new THREE.MeshBasicMaterial({
    color: 0xffffff, transparent: true, depthWrite: false, side: THREE.DoubleSide
  });
  const ticket = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.85), ticketMat);
  ticket.position.set(...TICKET_POS);
  ticket.scale.setScalar(0);
  scene.add(ticket);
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
    padFrameMat.emissiveIntensity = approved ? 0.7 : 0.45;
    approveLight.color.setHex(approved ? OK : WARM);
  }

  function syncTicketVisibility() {
    ticket.scale.setScalar(onDemo && ticketTex ? 1 : 0);
  }

  function tick() {
    if (!running || paused) return;
    requestAnimationFrame(tick);
    const t = clock.getElapsedTime();

    dust.rotation.y = t * 0.01;
    const pos = dust.geometry.attributes.position;
    for (let i = 0; i < pos.count; i += 4) {
      let y = pos.getY(i) + 0.0012;
      if (y > 2.2) y = 0.3;
      pos.setY(i, y);
    }
    pos.needsUpdate = true;

    phone.position.y = 0.35 + Math.sin(t * 1.8) * 0.012;
    quoteGroup.rotation.z = Math.sin(t * 0.7) * 0.01;
    calFace.rotation.x = -0.88 + Math.sin(t * 0.85 + 1) * 0.015;
    msgGroup.position.y = 0.55 + Math.sin(t * 1.25 + 0.4) * 0.012;

    camCur.lerp(camT, 0.06);
    lookCur.lerp(lookT, 0.06);
    approveCur.lerp(approveT, 0.08);
    // Keep approve low on desk for hero/local; upright only on the demo station
    approvePad.position.set(approveCur.x, onDemo ? 1.05 : 0.58, approveCur.z);
    approveLight.position.set(approveCur.x, onDemo ? 1.7 : 1.35, approveCur.z);

    dimCur += (dimTgt - dimCur) * 0.06;
    // Mild fade like the old floor — scene stays present through dense sections
    canvas.style.opacity = String(1 - dimCur * 0.28);
    camera.position.set(camCur.x + pointer.x * 0.25, camCur.y + pointer.y * 0.14, camCur.z);
    camera.lookAt(lookCur.x + pointer.x * 0.1, lookCur.y, lookCur.z);

    if (onDemo) {
      approvePad.quaternion.copy(camera.quaternion);
    } else {
      // Reclined, facing out — clear of the calendar so "Approve" reads fully
      approvePad.rotation.set(-0.62, -0.35, 0.04);
    }
    if (ticket.scale.x > 0) ticket.quaternion.copy(camera.quaternion);

    const pulse = 0.35 + Math.sin(t * 2.6) * 0.15;
    if (!approvedGlow) padFrameMat.emissiveIntensity = pulse + 0.3;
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
      syncTicketVisibility();
      approvedGlow = (data.status || '').toUpperCase() === 'APPROVED';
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
}
