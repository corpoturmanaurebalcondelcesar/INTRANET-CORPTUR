// Escena 3D del ecosistema DTI (Three.js + GSAP). Independiente de React: createDtiScene(canvas, opts) → API.
// Cámara orbital sobre un objetivo (tx,ty,tz,r,th,ph) animada con GSAP; terreno de baja poligonía teñido con la paleta ambiental.
import * as THREE from 'three';
import { gsap } from 'gsap';

const W = 18, D = 11; // tamaño del plano de nodos
const GRAY = 0x8c9690;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const rgbVar = (name, fb) => { const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim().split(/\s+/).map(Number); return v.length === 3 && v.every(Number.isFinite) ? v : fb; };
const col = (rgb) => new THREE.Color(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255);

// Relieve suave (suma de senos) con el centro aplanado para que los nodos queden legibles.
const hOf = (x, z) => {
  const edge = clamp((Math.hypot(x / (W * 0.62), z / (D * 0.7)) - 0.55) * 1.6, 0, 1);
  return (Math.sin(x * 0.42) * Math.cos(z * 0.5) * 0.55 + Math.sin(x * 0.9 + z * 0.3) * 0.18 + 0.4) * (0.15 + edge * 1.1) - 0.2;
};

function emojiTexture(emoji, size = 128) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'); g.font = `${size * 0.62}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(emoji, size / 2, size / 2 + size * 0.04);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function labelTexture(text, font) {
  const lines = text.split('\n'), h = 30 * lines.length + 18;
  const c = document.createElement('canvas'); c.width = 300; c.height = h;
  const g = c.getContext('2d'); g.font = `700 26px ${font}`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = 'rgba(4,14,10,.95)'; g.fillStyle = '#ffffff';
  lines.forEach((l, i) => { g.strokeText(l, 150, 30 + i * 30); g.fillText(l, 150, 30 + i * 30); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { t, ratio: 300 / h };
}

export function createDtiScene(canvas, { nodes, edges, reduced = false, onHover, onPick, onCamera, font = 'system-ui, sans-serif' }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x06120f, 24, 52);
  const cam = new THREE.PerspectiveCamera(42, 1, 0.1, 120);
  const V = { tx: 0, ty: 0.2, tz: 0.4, r: 34, th: 0.35, ph: 1.1 };
  const HOME = { tx: 0, ty: 0.2, tz: 0.4, r: 21, th: 0, ph: 1.0 };
  const lights = { amb: new THREE.AmbientLight(0xffffff, 1.15), sun: new THREE.DirectionalLight(0xffffff, 1.9) };
  lights.sun.position.set(-6, 14, 8); scene.add(lights.amb, lights.sun);

  let dirty = true, raf = 0, visible = true, disposed = false;
  const redraw = () => { dirty = true; if (!raf && visible && !document.hidden) raf = requestAnimationFrame(loop); };

  // ── Terreno + malla técnica + serranía de fondo ──
  const tGeo = new THREE.PlaneGeometry(W * 2.4, D * 2.7, 90, 60); tGeo.rotateX(-Math.PI / 2);
  { const p = tGeo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, hOf(p.getX(i), p.getZ(i))); tGeo.computeVertexNormals(); }
  const tMat = new THREE.MeshStandardMaterial({ color: 0x143a2c, flatShading: true, roughness: 1, metalness: 0, transparent: true, opacity: 0.94 });
  const terrain = new THREE.Mesh(tGeo, tMat); scene.add(terrain);
  const wMat = new THREE.MeshBasicMaterial({ color: 0x5eeab4, wireframe: true, transparent: true, opacity: 0.07, depthWrite: false });
  const wire = new THREE.Mesh(tGeo, wMat); wire.position.y = 0.01; scene.add(wire);
  const nPeaks = 260, peakGeo = new THREE.ConeGeometry(0.9, 3, 6), peakMat = new THREE.MeshStandardMaterial({ color: 0x1b4a3a, flatShading: true, roughness: 1 });
  const peaks = new THREE.InstancedMesh(peakGeo, peakMat, nPeaks), dm = new THREE.Object3D();
  for (let i = 0; i < nPeaks; i++) {
    const a = (i / nPeaks) * Math.PI * 2 + Math.sin(i * 12.9898) * 0.2, rr = 24 + ((Math.sin(i * 78.233) * 43758.5453) % 1 + 1) % 1 * 14, s = 0.7 + (((Math.sin(i * 3.1) * 997) % 1 + 1) % 1) * 2.2;
    dm.position.set(Math.cos(a) * rr * 1.25, s * 1.2 - 0.6, Math.sin(a) * rr * 0.9); dm.scale.set(s, s * (0.9 + ((i * 7) % 5) * 0.25), s); dm.updateMatrix(); peaks.setMatrixAt(i, dm.matrix);
  }
  scene.add(peaks);

  // ── Nodos ──
  const texCache = new Map(), hits = [], byId = new Map();
  const nodeY = (n) => hOf(n.x, n.z) + 0.12;
  nodes.forEach((n) => {
    n.x = (n.fx - 0.5) * W; n.z = (n.fy - 0.5) * D; n.a = 1; n.fa = 1; n.lift = 0; n.pulse = 0;
    const dev = n.k === 'tool' && !n.url, color = new THREE.Color(dev ? GRAY : n.c);
    const g = new THREE.Group(); g.position.set(n.x, nodeY(n), n.z);
    const baseM = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: dev ? 0.08 : 0.35, roughness: 0.55, metalness: 0.15, transparent: true });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(n.k === 'actor' ? 0.5 : 0.62, 0.78, 0.2, n.k === 'actor' ? 6 : 28), baseM); g.add(base);
    const ringM = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.035, 8, 64), ringM); ring.rotation.x = Math.PI / 2; ring.position.y = 0.14; g.add(ring);
    const pillarM = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.22 });
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.2, 6), pillarM); pillar.position.y = 0.7; g.add(pillar);
    const key = n.ic; if (!texCache.has(key)) texCache.set(key, emojiTexture(n.ic));
    const iconM = new THREE.SpriteMaterial({ map: texCache.get(key), transparent: true, depthTest: false }); const icon = new THREE.Sprite(iconM); icon.scale.set(0.95, 0.95, 1); icon.position.y = 1.55; icon.renderOrder = 5; g.add(icon);
    const { t, ratio } = labelTexture(n.lb, font); const lblM = new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false }); const lbl = new THREE.Sprite(lblM); lbl.scale.set(1.8 * ratio, 1.8, 1); lbl.scale.set(2.6, 2.6 / ratio, 1); lbl.position.y = 0.55 - 0.2; lbl.position.z = 0.9; lbl.renderOrder = 6; g.add(lbl);
    const hit = new THREE.Mesh(new THREE.SphereGeometry(1.15, 12, 8), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 0.9; hit.userData.id = n.id; g.add(hit); hits.push(hit);
    scene.add(g); n.g = g; n.mats = [baseM, ringM, pillarM, iconM, lblM]; n.baseM = baseM; n.ring = ring; n.dev = dev; byId.set(n.id, n);
  });
  const NB = byId;

  // ── Aristas + partículas de flujo ──
  const ED = [], PTS = [];
  const lineMats = [];
  edges.forEach((e) => {
    const A = NB.get(e.a), B = NB.get(e.b), a = A.g.position.clone().setY(A.g.position.y + 0.5), b = B.g.position.clone().setY(B.g.position.y + 0.5);
    const mid = a.clone().lerp(b, 0.5), len = a.distanceTo(b), side = new THREE.Vector3(-(b.z - a.z), 0, b.x - a.x).normalize().multiplyScalar(e.curve * 0.9);
    mid.y += 0.5 + len * 0.06; mid.add(side);
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b), pts = curve.getPoints(40);
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const colr = new THREE.Color(A.dev || B.dev ? GRAY : A.c);
    const mat = e.as ? new THREE.LineDashedMaterial({ color: colr, dashSize: 0.18, gapSize: 0.14, transparent: true, opacity: 0.45 }) : new THREE.LineBasicMaterial({ color: colr, transparent: true, opacity: 0.55 });
    const line = new THREE.Line(geo, mat); if (e.as) line.computeLineDistances(); scene.add(line); lineMats.push(mat);
    let cone = null;
    if (!e.as) { const cm = new THREE.MeshBasicMaterial({ color: colr, transparent: true, opacity: 0.9 }); cone = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.3, 8), cm); const p = curve.getPoint(0.86); cone.position.copy(p); cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), curve.getTangent(0.86).normalize()); scene.add(cone); lineMats.push(cm); e.cm = cm; }
    Object.assign(e, { pts, line, mat, cone, w: 1, sp: 1, gl: 0 });
    ED.push(e);
    if (!e.as) for (let k = 0; k < 5; k++) PTS.push({ e, ph: (k / 5 + e.o) % 1 });
  });
  const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PTS.length * 3), 3)); pGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(PTS.length * 3), 3));
  const pMat = new THREE.PointsMaterial({ size: 0.16, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false, sizeAttenuation: true, blending: THREE.AdditiveBlending });
  const points = new THREE.Points(pGeo, pMat); points.frustumCulled = false; scene.add(points);
  const tmp = new THREE.Color();

  // ── Tema ambiental (lee --amb-* del documento) ──
  let themeKey = '';
  function syncTheme() {
    const k = ['--amb-bg-rgb', '--amb-bg-2-rgb', '--amb-glow-1-rgb', '--amb-accent-rgb'].map((v) => getComputedStyle(document.documentElement).getPropertyValue(v)).join('|');
    if (k === themeKey) return; themeKey = k;
    const bg = rgbVar('--amb-bg-rgb', [6, 18, 15]), bg2 = rgbVar('--amb-bg-2-rgb', [10, 33, 26]), g1 = rgbVar('--amb-glow-1-rgb', [18, 105, 77]), ac = rgbVar('--amb-accent-rgb', [94, 234, 180]);
    scene.fog.color.copy(col(bg)); tMat.color.copy(col(bg2).lerp(col(g1), 0.45)); peakMat.color.copy(col(bg2).lerp(col(g1), 0.3)); wMat.color.copy(col(ac));
    lights.amb.color.copy(col(g1).lerp(new THREE.Color(1, 1, 1), 0.75)); lights.sun.color.copy(col(ac).lerp(new THREE.Color(1, 1, 1), 0.6));
    redraw();
  }
  const themeIv = setInterval(syncTheme, 500); syncTheme();

  // ── Cámara ──
  const applyCam = () => {
    cam.position.set(V.tx + V.r * Math.sin(V.ph) * Math.sin(V.th), V.ty + V.r * Math.cos(V.ph), V.tz + V.r * Math.sin(V.ph) * Math.cos(V.th));
    cam.lookAt(V.tx, V.ty, V.tz); onCamera?.(V.th); redraw();
  };
  const fly = (o, dur = 1.1) => {
    const t = { ...o }; if (t.ph != null) t.ph = clamp(t.ph, 0.02, 1.45); if (t.r != null) t.r = clamp(t.r, 6, 40);
    if (reduced) { Object.assign(V, t); applyCam(); return; }
    gsap.to(V, { ...t, duration: dur, ease: 'power3.inOut', overwrite: true, onUpdate: applyCam });
  };
  const frameFor = (ids, extra = {}) => {
    const ps = ids.map((i) => NB.get(i)).filter(Boolean); if (!ps.length) return fly(HOME);
    const cx = ps.reduce((s, n) => s + n.x, 0) / ps.length, cz = ps.reduce((s, n) => s + n.z, 0) / ps.length;
    const ext = Math.max(...ps.map((n) => Math.hypot(n.x - cx, (n.z - cz) * 1.4)), 1.2);
    fly({ tx: cx, ty: 0.2, tz: cz, r: clamp(ext * 2.2 + 8, 9, 24), th: 0, ph: 0.95, ...extra });
  };

  // ── Resaltado por filtro / selección ──
  let pass = () => true, sel = null, hover = null;
  const applyFocus = (animate = true) => {
    nodes.forEach((n) => {
      const on = pass(n), target = on ? 1 : 0.14;
      if (animate && !reduced) gsap.to(n, { a: target, duration: 0.6, ease: 'power2.out', onUpdate: redraw }); else n.a = target;
    });
    ED.forEach((e) => {
      const A = NB.get(e.a), B = NB.get(e.b), both = pass(A) && pass(B), one = pass(A) || pass(B);
      const t = both ? { w: 1.2, sp: 1.8, gl: 0.9 } : one ? { w: 0.8, sp: 1.1, gl: 0.35 } : { w: 0.18, sp: 0.4, gl: 0 };
      if (animate && !reduced) gsap.to(e, { ...t, duration: 0.7, ease: 'power2.out', onUpdate: redraw }); else Object.assign(e, t);
    });
    redraw();
  };

  // ── Bucle ──
  let tPrev = 0;
  function frame(t) {
    const dt = Math.min(0.1, Math.max(0, t - (tPrev || t))); tPrev = t;
    const tt = reduced ? 0 : t;
    nodes.forEach((n) => {
      const isSel = sel === n.id, isHover = hover === n.id, lift = isSel ? 0.35 : isHover ? 0.18 : 0;
      n.lift += (lift - n.lift) * (reduced ? 1 : 0.15);
      n.g.position.y = nodeY(n) + n.lift + (reduced ? 0 : Math.sin(tt * 1.4 + n.x) * 0.04);
      n.ring.rotation.z = reduced ? 0 : tt * 0.4; const sc = 1 + (isSel ? 0.12 : 0) + (isHover ? 0.06 : 0); n.g.scale.setScalar(sc);
      n.mats.forEach((m, i) => { m.opacity = (i === 2 ? 0.22 : i === 0 ? 1 : 0.95) * n.a; });
      n.baseM.emissiveIntensity = (n.dev ? 0.08 : 0.35) * (isSel ? 3 : isHover ? 2 : 1);
    });
    ED.forEach((e) => { e.mat.opacity = Math.min(0.9, 0.5 * e.w + 0.1); if (e.cm) e.cm.opacity = Math.min(1, 0.55 * e.w + 0.2) * Math.min(1, e.w + 0.2); });
    const pos = pGeo.attributes.position, clr = pGeo.attributes.color;
    PTS.forEach((p, i) => {
      p.ph = (p.ph + (reduced ? 0 : dt * 0.16 * p.e.sp)) % 1; const idx = Math.floor(p.ph * (p.e.pts.length - 1)), q = p.e.pts[idx];
      pos.setXYZ(i, q.x, q.y, q.z); tmp.copy(p.e.mat.color).lerp(new THREE.Color(1, 1, 1), 0.35 + p.e.gl * 0.3).multiplyScalar(0.25 + 0.75 * Math.min(1, p.e.w)); clr.setXYZ(i, tmp.r, tmp.g, tmp.b);
    });
    pos.needsUpdate = clr.needsUpdate = true;
    return !reduced;
  }
  function loop(ms) {
    raf = 0; if (disposed) return;
    const animating = frame(ms * 0.001); dirty = false;
    renderer.render(scene, cam);
    if (animating && visible && !document.hidden) raf = requestAnimationFrame(loop);
  }

  // ── Tamaño y visibilidad ──
  const resize = () => { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < 0.8 ? 58 : 42; cam.updateProjectionMatrix(); redraw(); };
  const ro = new ResizeObserver(resize); ro.observe(canvas);
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) { tPrev = 0; redraw(); } }, { threshold: 0.01 }); io.observe(canvas);
  const onVis = () => { if (!document.hidden) { tPrev = 0; redraw(); } };
  document.addEventListener('visibilitychange', onVis);

  // ── Punteros: arrastrar rota; clic selecciona; la rueda solo con Ctrl/⌘ (no secuestra el scroll de la página) ──
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const pick = (cx, cy) => { const r = canvas.getBoundingClientRect(); ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, cam); const h = ray.intersectObjects(hits, false).find((i) => NB.get(i.object.userData.id).a > 0.15); return h ? h.object.userData.id : null; };
  let drag = null;
  const down = (e) => { canvas.setPointerCapture?.(e.pointerId); drag = { x: e.clientX, y: e.clientY, th: V.th, ph: V.ph, moved: false, touch: e.pointerType === 'touch' }; gsap.killTweensOf(V); };
  const move = (e) => {
    if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 5) drag.moved = true;
      if (drag.moved) { V.th = drag.th - dx * 0.006; if (!drag.touch) V.ph = clamp(drag.ph - dy * 0.005, 0.1, 1.45); applyCam(); }
      return;
    }
    if (e.pointerType !== 'mouse') return;
    const id = pick(e.clientX, e.clientY);
    if (id !== hover) { hover = id; canvas.style.cursor = id ? 'pointer' : 'grab'; redraw(); }
    const r = canvas.getBoundingClientRect(); onHover?.(id, e.clientX - r.left, e.clientY - r.top);
  };
  const up = (e) => { const d = drag; drag = null; if (d && !d.moved) { const id = pick(e.clientX, e.clientY); if (id) onPick?.(id); } };
  const leave = () => { if (hover) { hover = null; onHover?.(null, 0, 0); redraw(); } };
  const wheel = (e) => { if (!(e.ctrlKey || e.metaKey)) return; e.preventDefault(); V.r = clamp(V.r * (1 + e.deltaY * 0.0012), 6, 40); applyCam(); };
  const key = (e) => {
    const k = e.key; let used = true;
    if (k === 'ArrowLeft') V.th -= 0.12; else if (k === 'ArrowRight') V.th += 0.12; else if (k === 'ArrowUp') V.ph = clamp(V.ph - 0.08, 0.1, 1.45); else if (k === 'ArrowDown') V.ph = clamp(V.ph + 0.08, 0.1, 1.45);
    else if (k === '+' || k === '=') V.r = clamp(V.r * 0.88, 6, 40); else if (k === '-') V.r = clamp(V.r * 1.14, 6, 40); else if (k === '0') fly(HOME); else used = false;
    if (used) { e.preventDefault(); applyCam(); }
  };
  canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', () => { drag = null; });
  canvas.addEventListener('pointerleave', leave); canvas.addEventListener('wheel', wheel, { passive: false }); canvas.addEventListener('keydown', key);
  canvas.style.cursor = 'grab';

  resize(); applyCam(); applyFocus(false);

  return {
    home: () => fly(HOME), aerial: () => fly({ tx: 0, ty: 0, tz: 0, r: 25, th: 0, ph: 0.02 }),
    zoom: (f) => fly({ r: V.r * f }, 0.5),
    intro: () => fly(HOME, 2.2),
    focusNode: (id) => { const n = NB.get(id); if (n) fly({ tx: n.x, ty: 0.3, tz: n.z, r: 9.5, th: 0.15, ph: 0.85 }); },
    frameNodes: (ids) => frameFor(ids),
    setFilter: (fn) => { pass = fn; applyFocus(true); },
    setSelected: (id) => { sel = id; redraw(); },
    setReduced: (v) => { reduced = v; redraw(); },
    getRotation: () => V.th, syncTheme,
    dispose() {
      disposed = true; cancelAnimationFrame(raf); clearInterval(themeIv); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', onVis);
      gsap.killTweensOf(V); nodes.forEach((n) => gsap.killTweensOf(n)); ED.forEach((e) => gsap.killTweensOf(e));
      canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', move); canvas.removeEventListener('pointerup', up); canvas.removeEventListener('pointerleave', leave); canvas.removeEventListener('wheel', wheel); canvas.removeEventListener('keydown', key);
      scene.traverse((o) => { o.geometry?.dispose?.(); const m = o.material; if (m) (Array.isArray(m) ? m : [m]).forEach((x) => { x.map?.dispose?.(); x.dispose(); }); });
      texCache.forEach((t) => t.dispose()); renderer.dispose();
    },
  };
}
