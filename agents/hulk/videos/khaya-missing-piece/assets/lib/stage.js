// "The Missing Piece": a paper diorama of Khaya Residences. Everything is a pure function of t (seconds).
import * as T from "./three.module.min.js";

const DUR = 38;
const C = { sun: "#F5B82E", forest: "#183E35", deep: "#0F2A24", card: "#FBF7EE", coral: "#E4472B", coralD: "#B8331C",
  gold: "#B28B53", sky: "#9CCFC6", grey: "#A9AFAA", greyD: "#7E8783", leaf: "#4E8B5B", leafL: "#8DB35C", peach: "#F58A4B", ink: "#14241F" };

// ---------- helpers ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const inOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const out3 = (k) => 1 - Math.pow(1 - k, 3);
const in2 = (k) => k * k;
const back = (k) => { const s = 1.9; const x = k - 1; return k <= 0 ? 0 : 1 + (s + 1) * x * x * x + s * x * x; };
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let r = Math.imul(a ^ (a >>> 15), 1 | a); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; };

const canvas = document.getElementById("s3d");
const renderer = new T.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(1080, 1920, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene();
const cam = new T.PerspectiveCamera(30, 1080 / 1920, 0.1, 120);
const hemi = new T.HemisphereLight("#FFFFFF", "#E9D7B5", 1.75); scene.add(hemi);
const key = new T.DirectionalLight("#FFF1D6", 2.5);
key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02; key.shadow.radius = 3;
scene.add(key, key.target);

// paper fibre: one shared grain, tinted per material
function grain() {
  const c = document.createElement("canvas"); c.width = c.height = 512; const g = c.getContext("2d"); const r = rng(11);
  g.fillStyle = "#f4f4f4"; g.fillRect(0, 0, 512, 512);
  const d = g.getImageData(0, 0, 512, 512);
  for (let i = 0; i < d.data.length; i += 4) { const n = (r() - 0.5) * 26; d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n; }
  g.putImageData(d, 0, 0);
  for (let i = 0; i < 620; i++) { g.strokeStyle = r() > 0.5 ? "rgba(255,255,255,.55)" : "rgba(120,110,95,.20)"; g.lineWidth = 0.6 + r(); const x = r() * 512, y = r() * 512, a = r() * 6.3, l = 6 + r() * 20;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + r() * 6, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
const G = grain(); const GB = G.clone(); GB.colorSpace = T.NoColorSpace;
const mats = {};
const paper = (color) => (mats[color] ??= new T.MeshStandardMaterial({ color, map: G, bumpMap: GB, bumpScale: 0.6, roughness: 1, metalness: 0 }));

const add = (p, m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); p.add(m); return m; };
const sh = (m, c = true, r = true) => { m.castShadow = c; m.receiveShadow = r; return m; };
const box = (w, h, d, color) => sh(new T.Mesh(new T.BoxGeometry(w, h, d), paper(color)));
// a hand-cut card with a white cut edge
function card(shape, color, depth = 0.04, edge = C.card) {
  const g = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 20 });
  return sh(new T.Mesh(g, [color.isMaterial ? color : paper(color), paper(edge)]));
}
const poly = (pts) => { const s = new T.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
function cutRect(w, h, seed = 1, j = 0.012, n = 5) { // slightly wobbly scissors-cut rectangle, centred
  const r = rng(seed), p = []; const J = () => (r() - 0.5) * 2 * j * Math.max(w, h);
  for (let i = 0; i < n; i++) p.push([-w / 2 + (w * i) / n + (i ? 0 : J()), -h / 2 + J()]);
  for (let i = 0; i < n; i++) p.push([w / 2 + J(), -h / 2 + (h * i) / n]);
  for (let i = 0; i < n; i++) p.push([w / 2 - (w * i) / n, h / 2 + J()]);
  for (let i = 0; i < n; i++) p.push([-w / 2 + J(), h / 2 - (h * i) / n]);
  return poly(p);
}
const disc = (r, n = 26, seed = 3, j = 0.02) => { const q = rng(seed); return poly(Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, k = r * (1 + (q() - 0.5) * 2 * j); return [Math.cos(a) * k, Math.sin(a) * k]; })); };
function torn(w, h, seed, amp = 0.12, step = 0.09) { // strip whose top edge is torn
  const r = rng(seed), p = [[-w / 2, -h], [w / 2, -h]]; let y = 0;
  for (let x = w / 2; x >= -w / 2; x -= step * (0.5 + r())) { y = lerp(y, (r() - 0.5) * 2 * amp, 0.55); p.push([x, y + (r() - 0.5) * amp * 0.35]); }
  return poly(p);
}

// ---------- SET A: Khaya ----------
const A = new T.Group(); scene.add(A);
const FL = 50, FH = 0.1, Y0 = 1.05, WMAX = 1.5, CW = 0.9, DZ = 0.35;
const H0 = 0.23, H1 = 0.61;
const curve = (h) => WMAX * Math.pow(clamp((H1 - h) / (H1 - H0)), 3);      // wing width at height fraction h
const wing = Array.from({ length: FL }, (_, f) => { const w = curve((f + 0.35) / FL); return w < 0.05 ? 0 : w; });
const F0 = wing.findIndex((w) => w < WMAX - 1e-6);
const khaya = new T.Group(); A.add(khaya);

const inst = (geo, color, list, cast = true) => { const m = new T.InstancedMesh(geo, paper(color), list.length); const M = new T.Matrix4(); list.forEach(([x, y, z, sx, sy, sz], i) => { M.makeScale(sx, sy, sz); M.setPosition(x, y, z); m.setMatrixAt(i, M); }); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; return m; };
const unit = new T.BoxGeometry(1, 1, 1);
(() => {
  const slab = [], glass = [], cols = [], bronze = [], lit = []; const r = rng(5);
  for (let f = 0; f < FL; f++) {
    const y = Y0 + f * FH, w = wing[f], W = w + CW, cx = (CW - w) / 2;
    slab.push([cx, y + 0.011, 0, W + 0.05, 0.022, DZ * 2 + 0.06]); glass.push([cx, y + 0.06, 0, W - 0.03, 0.078, DZ * 2 - 0.05]);
    slab.push([0.575, y + 0.011, -1.1, 0.7, 0.022, 1.5]); glass.push([0.575, y + 0.06, -1.1, 0.62, 0.078, 1.45]);
    for (let b = 0; b < Math.floor(W / 0.15); b++) if (r() < 0.11) lit.push([CW - 0.075 - b * 0.15, y + 0.06, DZ - 0.018, 0.095, 0.06, 0.01]);
  }
  for (let b = 0; b <= Math.round((WMAX + CW) / 0.15); b++) { // vertical piers, each as tall as the wing is there
    const x = CW - b * 0.15; let top = FL; if (x < 0) top = wing.findIndex((w) => w < -x - 0.01); if (top < 1) continue;
    const L = b % 5 === 3 ? bronze : cols; L.push([x + (x < -1.45 ? 0.02 : 0), Y0 + (top * FH) / 2, DZ, 0.034, top * FH, 0.06]);
  }
  for (let b = 0; b <= 9; b++) (b % 4 === 2 ? bronze : cols).push([CW + 0.0, Y0 + (FL * FH) / 2, -1.8 + b * 0.235, 0.05, FL * FH, 0.034]);
  slab.push([0.45, Y0 + FL * FH + 0.03, 0, CW + 0.06, 0.06, DZ * 2 + 0.08], [0.575, Y0 + FL * FH + 0.03, -1.1, 0.72, 0.06, 1.52]);
  bronze.push([0.45, Y0 + FL * FH + 0.18, 0, CW * 0.8, 0.035, 0.6]); cols.push([0.2, Y0 + FL * FH + 0.1, 0, 0.05, 0.14, 0.05], [0.7, Y0 + FL * FH + 0.1, 0, 0.05, 0.14, 0.05]);
  khaya.add(inst(unit, C.card, slab), inst(unit, "#27564C", glass), inst(unit, C.card, cols), inst(unit, C.gold, bronze), inst(unit, "#FFD466", lit, false));
})();
// podium: bronze fins and planting
(() => {
  khaya.add(add(khaya, box(3.0, 0.86, 2.7, "#6E4A2C"), -0.3, 0.43, -0.6));
  add(khaya, box(3.1, 0.06, 2.8, C.card), -0.3, 0.9, -0.6); add(khaya, box(2.55, 0.13, 0.86, C.card), -0.3, 0.985, 0);
  const fins = [], green = [], r = rng(9);
  for (let i = 0; i < 40; i++) fins.push([-1.78 + i * 0.076, 0.43, 0.77, 0.026, 0.82, 0.05]);
  for (let i = 0; i < 34; i++) fins.push([-1.82, 0.43, -1.9 + i * 0.078, 0.05, 0.82, 0.026]);
  for (let i = 0; i < 46; i++) { const y = 0.24 + Math.floor(r() * 3) * 0.25; green.push([-1.75 + r() * 2.9, y, 0.8, 0.09 + r() * 0.12, 0.05 + r() * 0.03, 0.06]); }
  khaya.add(inst(unit, "#C08A4C", fins), inst(unit, C.leaf, green));
})();
// terraces on the steps
const steps = []; // {x,y,w}
for (let f = F0; f < FL; f++) { const prev = f ? wing[f - 1] : WMAX, w = wing[f]; if (prev - w > 0.012) steps.push({ x: -(prev + w) / 2, y: Y0 + f * FH, w: prev - w }); }
const terr = steps.map((s, i) => {
  const g = new T.Group(); g.position.set(s.x, s.y, 0); khaya.add(g); const w = Math.max(s.w, 0.05);
  add(g, box(w, 0.03, DZ * 2 + 0.05, "#F5B82E"), 0, 0.015, 0);
  add(g, box(w * 0.9 + 0.03, 0.02, 0.5, C.forest), 0.01, 0.13, -0.02); add(g, box(0.018, 0.12, 0.018, C.forest), -w * 0.42, 0.07, 0.22);
  if (w > 0.07) { const p = add(g, sh(new T.Mesh(new T.IcosahedronGeometry(0.05, 0), paper(C.leafL))), -w * 0.1, 0.07, 0.3); p.scale.y = 1.3; }
  return g;
});
const hopSteps = [...steps].reverse(); // top to bottom

// the missing piece: same silhouette, cut out of the same block
const piecePts = [[0, 0]]; // local origin = centre of the piece
const PY0 = Y0 + F0 * FH, PY1 = Y0 + FL * FH, PC = [-WMAX / 2, (PY0 + PY1) / 2], PH = PY1 - PY0;
(() => { piecePts.length = 0; piecePts.push([-WMAX, PY0]); for (let f = F0; f < FL; f++) { const y = Y0 + f * FH; piecePts.push([-wing[f] - 0.02, y], [-wing[f] - 0.02, y + FH]); } piecePts.push([-WMAX, PY1]); piecePts.forEach((p) => { p[0] -= PC[0]; p[1] -= PC[1]; }); })();
const piece = new T.Group(); A.add(piece);
const winTex = (() => { const c = document.createElement("canvas"); c.width = 192; c.height = 128; const g = c.getContext("2d"); g.fillStyle = "#EE5A3C"; g.fillRect(0, 0, 192, 128); g.fillStyle = "#A72E19"; g.fillRect(22, 14, 148, 82); g.fillStyle = "#FFD9C2"; g.fillRect(0, 108, 192, 20); g.fillStyle = "#EE5A3C"; g.fillRect(92, 14, 9, 82); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1 / 0.15, 1 / FH); t.offset.y = 0.85; t.anisotropy = 8; return t; })();
const pieceMat = new T.MeshStandardMaterial({ map: winTex, roughness: 1 });
const loadTex = (u) => new T.TextureLoader().loadAsync(u).then((t) => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; });
const viewMat = new T.MeshStandardMaterial({ roughness: 1 });
const terrMat = new T.MeshStandardMaterial({ roughness: 1 });
const pieceBody = sh(new T.Mesh(new T.ExtrudeGeometry(poly(piecePts), { depth: DZ * 2 + 0.06, bevelEnabled: false }), [pieceMat, paper(C.coralD)]));
pieceBody.position.z = -DZ - 0.03; piece.add(pieceBody);
const rim = card(poly(piecePts.map(([x, y]) => [x + Math.sign(x + 0.05) * 0.045, y + Math.sign(y) * 0.045])), C.card, 0.05); rim.position.z = DZ - 0.04; piece.add(rim);

// scissors (tip at +x, pivot at origin)
const scissors = new T.Group(); A.add(scissors);
const blade = (s) => { const g = new T.Group();
  g.add(card(poly([[-0.35, -0.10 * s], [0.2, -0.13 * s], [1.55, 0.0], [1.5, 0.05 * s], [0.1, 0.12 * s], [-0.35, 0.09 * s]]), "#DCE3E0", 0.05, "#FFFFFF"));
  const ring = new T.Shape(); ring.absellipse(-0.86, -0.3 * s, 0.4, 0.28, 0, Math.PI * 2, false, 0); const hole = new T.Path(); hole.absellipse(-0.86, -0.3 * s, 0.25, 0.14, 0, Math.PI * 2, true, 0); ring.holes.push(hole);
  g.add(card(ring, C.forest, 0.1, "#2C6B5C")); g.add(card(poly([[-0.62, -0.1 * s], [-0.2, 0.09 * s], [-0.1, -0.08 * s], [-0.5, -0.32 * s]]), C.forest, 0.1, "#2C6B5C")); scissors.add(g); return g; };
const bA = blade(1), bB = blade(-1); bB.position.z = 0.055;
const pivot = sh(new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.2, 14), paper(C.sun))); pivot.rotation.x = Math.PI / 2; pivot.position.z = 0.05; scissors.add(pivot);

// cut path + dashes
const path = []; for (let i = 0; i <= 200; i++) { const h = lerp(1.03, H0, i / 200); path.push([-curve(h) - 0.02, Y0 + h * FL * FH]); }
const cum = [0]; for (let i = 1; i < path.length; i++) cum.push(cum[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
const at = (s) => { const L = clamp(s) * cum.at(-1); let i = cum.findIndex((c) => c >= L); if (i < 1) i = 1; const k = (L - cum[i - 1]) / (cum[i] - cum[i - 1] || 1); const a = path[i - 1], b = path[i]; return { x: lerp(a[0], b[0], k), y: lerp(a[1], b[1], k), a: Math.atan2(b[1] - a[1], b[0] - a[0]) }; };
const dashes = Array.from({ length: 24 }, (_, i) => { const p = at((i + 0.5) / 24); const m = box(0.13, 0.045, 0.02, "#FFFFFF"); m.castShadow = false; m.position.set(p.x, p.y, DZ + 0.09); m.rotation.z = p.a; A.add(m); return m; });
const slit = Array.from({ length: 60 }, (_, i) => { const p = at((i + 0.5) / 60); const m = box(cum.at(-1) / 60 + 0.02, 0.05, 0.02, C.ink); m.castShadow = false; m.position.set(p.x, p.y, DZ + 0.075); m.rotation.z = p.a; A.add(m); return m; });

// world around the tower
const backA = new T.Mesh(new T.PlaneGeometry(90, 60), paper(C.sun)); backA.receiveShadow = true; add(A, backA, 0, 12, -14);
const groundA = sh(new T.Mesh(new T.PlaneGeometry(90, 40), paper("#7FA65A")), false); groundA.rotation.x = -Math.PI / 2; add(A, groundA, 0, 0, 5);
const sunA = card(disc(2.1, 40, 4, 0.008), "#FFF3D2", 0.08); add(A, sunA, 1.75, 5.35, -13.2); sunA.scale.setScalar(0.72);
[["#EFA23A", 3.6, -12.6, 21], ["#D98B3C", 2.5, -11.4, 22], ["#5E8F56", 1.35, -8.5, 23]].forEach(([c, y, z, s]) => add(A, card(torn(40, 8, s, 0.35, 0.25), c, 0.08), 0, y, z));
(() => { // KL skyline cards
  const r = rng(77);
  for (let i = 0; i < 34; i++) { const h = 1.6 + r() * 2.1, w = 0.45 + r() * 0.5; add(A, card(cutRect(w, h, 100 + i, 0.008), ["#C97F3B", "#B86F38", "#E0A650"][i % 3], 0.06), -11 + i * 0.66, h / 2 + 0.6, -10 - (i % 3) * 0.35); }
  const twin = (x) => { const s = poly([[-0.24, 0], [0.24, 0], [0.24, 3.4], [0.17, 3.4], [0.17, 4.0], [0.09, 4.0], [0.09, 4.4], [0.02, 4.4], [0, 5.1], [-0.02, 4.4], [-0.09, 4.4], [-0.09, 4.0], [-0.17, 4.0], [-0.17, 3.4], [-0.24, 3.4]]); add(A, card(s, "#A9602F", 0.07), x, 0.6, -9.6); };
  twin(3.0); twin(3.75); add(A, card(poly([[0, 0], [0.75, 0], [0.75, 0.09], [0, 0.09]]), "#A9602F", 0.07), 3.0, 2.7, -9.65);
  add(A, card(poly([[-0.42, 0], [0.42, 0], [0.3, 3.2], [0.12, 5.4], [0.02, 7.1], [-0.04, 5.6], [-0.28, 3.4]]), "#A9602F", 0.07), -4.6, 0.6, -9.6);
})();
const clouds = [[-3.6, 9.0, -6, 1.1, 1], [2.9, 8.2, -5, 1.0, 2], [-5.2, 6.2, -7, 0.8, 4]].map(([x, y, z, s, k]) => { const g = new T.Group(); const sp = new T.Shape(); sp.moveTo(-1.1, 0); sp.bezierCurveTo(-1.5, 0.1, -1.3, 0.6, -0.9, 0.45); sp.bezierCurveTo(-0.8, 0.95, -0.1, 0.95, 0, 0.6); sp.bezierCurveTo(0.35, 0.95, 0.9, 0.7, 0.8, 0.35); sp.bezierCurveTo(1.3, 0.45, 1.3, 0, 1.0, 0); sp.closePath(); g.add(card(sp, C.card, 0.07)); add(g, box(0.012, 9, 0.012, C.card), 0, 5, 0); g.scale.setScalar(s); g.position.set(x, y, z); g.userData = { x, k }; A.add(g); return g; });
const tree = (x, z, s, c) => { const g = new T.Group(); add(g, box(0.05, 0.34, 0.05, "#7A5230"), 0, 0.17, 0); const d = disc(0.24, 14, Math.floor(x * 31 + z * 17 + 99), 0.07); const a = card(d, c, 0.03); a.position.set(0, 0.48, -0.015); g.add(a); const b = card(d, c, 0.03); b.rotation.y = Math.PI / 2; b.position.set(-0.015, 0.48, 0); g.add(b); g.scale.setScalar(s); g.position.set(x, 0, z); g.rotation.y = hash(x + z) * 1.2; A.add(g); };
(() => { const r = rng(31); for (let i = 0; i < 46; i++) { const x = -7 + r() * 14, z = 0.95 + r() * 0.55; if (x > 0.9 && x < 4.8) continue; tree(x, z, 0.7 + r() * 0.5, r() > 0.45 ? C.leaf : C.leafL); } for (let i = 0; i < 26; i++) { const x = -6 + r() * 12; tree(x, 3.0 + r() * 1.8, 0.9 + r() * 0.6, r() > 0.5 ? C.leaf : C.leafL); } })();
// LRT viaduct, station, covered walkway
const TZ = 2.15;
add(A, box(40, 0.09, 0.5, C.card), 0, 0.62, TZ); add(A, box(40, 0.1, 0.03, C.greyD), 0, 0.71, TZ + 0.25);
for (let i = -9; i < 10; i++) add(A, box(0.14, 0.6, 0.22, "#D9D2C2"), i * 1.7 + 0.6, 0.3, TZ);
const train = new T.Group(); A.add(train);
for (let c = 0; c < 3; c++) { const g = new T.Group(); g.position.x = -c * 1.52; train.add(g); add(g, box(1.46, 0.4, 0.34, C.card), 0, 0.21, 0); add(g, box(1.47, 0.07, 0.35, C.coral), 0, 0.09, 0); for (let i = 0; i < 5; i++) add(g, box(0.18, 0.16, 0.36, "#27564C"), -0.55 + i * 0.275, 0.27, 0); add(g, box(1.3, 0.04, 0.3, C.greyD), 0, 0.43, 0); }
const station = new T.Group(); A.add(station); station.position.set(3.45, 0, 0);
add(station, box(2.0, 0.1, 1.5, C.card), 0, 0.66, TZ - 0.98);
for (const x of [-0.8, 0, 0.8]) add(station, box(0.05, 0.75, 0.05, C.forest), x, 1.05, TZ - 1.1);
{ const arc = new T.Shape(); arc.moveTo(-0.62, 0); arc.quadraticCurveTo(0, 0.42, 0.62, 0); arc.lineTo(0.62, 0.07); arc.quadraticCurveTo(0, 0.5, -0.62, 0.07); arc.closePath(); const m = sh(new T.Mesh(new T.ExtrudeGeometry(arc, { depth: 2.1, bevelEnabled: false }), paper(C.forest))); m.rotation.y = Math.PI / 2; m.position.set(-1.05, 1.4, TZ - 0.75); station.add(m); }
const walk = Array.from({ length: 10 }, (_, i) => { const g = new T.Group(); g.position.set(1.3 + i * 0.13, 0.64, 0.5); A.add(g); add(g, box(0.14, 0.05, 0.5, C.card), 0, 0, 0); add(g, box(0.14, 0.04, 0.6, C.coral), 0, 0.52, 0); if (i % 3 === 1) { add(g, box(0.03, 0.5, 0.03, C.forest), 0, 0.26, 0.22); add(g, box(0.03, 0.6, 0.03, "#D9D2C2"), 0, -0.32, 0); } return g; });

// little paper resident who takes the stairs
function person(top, skin = "#8A5A3C", hair = C.ink, legs = C.forest) {
  const g = new T.Group(); g.add(card(poly([[-0.2, 0.42], [0.2, 0.42], [0.13, 0.95], [-0.13, 0.95]]), top, 0.05)); add(g, card(disc(0.16, 20, 8, 0.01), skin, 0.05), 0, 1.12, 0.0);
  const h = new T.Shape(); h.absarc(0, 0, 0.185, 0.05, Math.PI - 0.05); h.closePath(); add(g, card(h, hair, 0.05), 0, 1.14, 0.02);
  const L = add(g, card(cutRect(0.11, 0.46, 3), legs, 0.04), -0.08, 0.22, 0), R = add(g, card(cutRect(0.11, 0.46, 4), legs, 0.04), 0.08, 0.22, 0);
  const aL = new T.Group(), aR = new T.Group(); aL.position.set(-0.15, 0.88, 0.05); aR.position.set(0.15, 0.88, 0.05); add(aL, card(cutRect(0.08, 0.42, 5), skin, 0.03), 0, -0.19, 0); add(aR, card(cutRect(0.08, 0.42, 6), skin, 0.03), 0, -0.19, 0); g.add(aL, aR); g.userData = { L, R, aL, aR }; return g;
}
const hopper = person(C.coral); hopper.scale.setScalar(0.3); A.add(hopper);

// ---------- SET B: the neighbour's kitchen ----------
const B = new T.Group(); scene.add(B);
const backB = new T.Mesh(new T.PlaneGeometry(40, 40), paper(C.sky)); backB.receiveShadow = true; add(B, backB, 0, 0, -9);
add(B, card(disc(0.95, 40, 6, 0.01), C.sun, 0.07), 0.9, 2.1, -8.4);
(() => { const r = rng(15); for (let i = 0; i < 16; i++) { const h = 3.4 + r() * 2.4; add(B, card(cutRect(0.8, h, 300 + i, 0.006), ["#5FA398", "#4C8C82", "#78B7AC"][i % 3], 0.06), -5.4 + i * 0.7, -5 + h / 2, -7.6 - (i % 3) * 0.3); } })();
const frameB = new T.Group(); B.add(frameB); // window wall
{ const s = new T.Shape(); s.moveTo(-6, -8); s.lineTo(6, -8); s.lineTo(6, 8); s.lineTo(-6, 8); s.closePath(); const h = new T.Path(); h.moveTo(-1.3, -1.9); h.lineTo(-1.32, 2.25); h.lineTo(1.31, 2.28); h.lineTo(1.3, -1.9); h.closePath(); s.holes.push(h); frameB.add(card(s, C.forest, 0.14));
  add(frameB, box(2.95, 0.16, 0.5, C.card), 0, -1.98, 0.25); add(frameB, box(0.09, 4.2, 0.09, C.card), -1.3, 0.18, 0.1); add(frameB, box(0.09, 4.2, 0.09, C.card), 1.3, 0.18, 0.1); add(frameB, box(2.7, 0.09, 0.09, C.card), 0, 2.27, 0.1);
  const cur = (sx) => { const g = new T.Group(); for (let i = 0; i < 4; i++) add(g, card(cutRect(0.3, 4.7, 60 + i, 0.006), i % 2 ? "#F7D47A" : C.sun, 0.05), sx * (1.42 + i * 0.2), 0.2, 0.22 + (i % 2) * 0.07); frameB.add(g); }; cur(1); cur(-1);
  const pot = add(frameB, card(poly([[-0.2, 0], [0.2, 0], [0.26, 0.4], [-0.26, 0.4]]), C.coral, 0.2), -0.85, -1.9, 0.3); for (let i = 0; i < 5; i++) { const l = new T.Shape(); l.moveTo(0, 0); l.quadraticCurveTo(0.14, 0.35, 0, 0.75); l.quadraticCurveTo(-0.14, 0.35, 0, 0); const m = card(l, i % 2 ? C.leaf : C.leafL, 0.03); m.position.set(0, 0.36, 0.05 + i * 0.03); m.rotation.z = (i - 2) * 0.38; pot.add(m); } }
const block = new T.Group(); B.add(block); // the tower that slams down in front of the view
add(block, box(6.4, 12, 0.6, C.grey), 0, 0, -0.35);
for (let y = -4; y <= 4; y++) for (let x = -2; x <= 2; x++) { if (x === 0 && y === 0) continue; const r = hash(x * 7 + y * 13); add(block, box(1.0, 0.98, 0.08, C.card), x * 1.62, y * 1.62, 0); add(block, box(0.86, 0.84, 0.1, r > 0.6 ? "#F7D47A" : "#4C5C57"), x * 1.62, y * 1.62, 0.02); }
const kit = new T.Group(); block.add(kit); kit.position.z = 0.0;
add(kit, box(2.1, 1.95, 0.08, C.card), 0, 0, 0.02); add(kit, box(1.94, 1.78, 0.05, "#FFE3A0"), 0, 0, 0.06);
for (let x = -3; x <= 3; x++) for (let y = 0; y < 2; y++) { const m = add(kit, box(0.24, 0.24, 0.02, (x + y) % 2 ? "#F9F1DC" : "#F2C66B"), x * 0.265, -0.42 + y * 0.265, 0.09); m.castShadow = false; }
const nb = person("#5E8FB5", "#B07A52", "#3A2A22"); nb.scale.setScalar(1.12); add(kit, nb, 0.28, -1.18, 0.16); nb.userData.L.visible = nb.userData.R.visible = false;
add(nb, card(poly([[-0.13, 0.42], [0.13, 0.42], [0.1, 0.84], [-0.1, 0.84]]), C.card, 0.02), 0, 0, 0.06);
add(nb, card(disc(0.022, 10), C.ink, 0.01), -0.055, 1.12, 0.05); add(nb, card(disc(0.022, 10), C.ink, 0.01), 0.055, 1.12, 0.05); { const s = new T.Shape(); s.absarc(0, 0, 0.065, Math.PI, 0); s.closePath(); add(nb, card(s, "#FFFFFF", 0.01), 0, 1.075, 0.05); }
add(kit, box(1.94, 0.42, 0.3, C.gold), 0, -0.72, 0.36); add(kit, box(2.0, 0.06, 0.36, C.card), 0, -0.5, 0.36);
const potK = new T.Group(); kit.add(potK); potK.position.set(-0.42, -0.47, 0.5); potK.add(card(cutRect(0.46, 0.28, 9), C.coral, 0.05)); potK.children[0].position.y = 0.14; add(potK, box(0.56, 0.04, 0.06, C.coralD), 0, 0.29, 0.03);
const steam = [0, 1, 2].map((i) => { const s = new T.Shape(); s.moveTo(-0.03, 0); s.bezierCurveTo(0.09, 0.12, -0.12, 0.2, 0.0, 0.36); s.bezierCurveTo(-0.06, 0.2, 0.13, 0.12, 0.03, 0); s.closePath(); const m = card(s, "#FFFFFF", 0.02); potK.add(m); return m; });
for (let i = 0; i < 3; i++) { add(kit, box(0.02, 0.18, 0.02, C.ink), -0.75 + i * 0.27, 0.74, 0.14); add(kit, card(disc(0.1, 18, 20 + i), [C.forest, C.coral, C.greyD][i], 0.03), -0.75 + i * 0.27, 0.56, 0.13); }

// ---------- SET C: price per sq ft ----------
const D = new T.Group(); scene.add(D); const BY = -0.66;
const backC = new T.Mesh(new T.PlaneGeometry(40, 40), paper("#2A6A5B")); backC.receiveShadow = true; add(D, backC, 0, 0, -1.2);
const floorC = sh(new T.Mesh(new T.PlaneGeometry(40, 12), paper(C.forest)), false); floorC.rotation.x = -Math.PI / 2; add(D, floorC, 0, BY, 4);
const RATIO = 1021.94 / 1152.84, NB = 20, BH = 2.45; // median asking RM/sq ft, Khaya vs the other launch (0.886)
const bar = (x, col, col2) => { const g = new T.Group(); g.position.set(x, BY, 0); D.add(g); const L = []; for (let i = 0; i < NB; i++) { const m = box(1.0, (BH / NB) * 0.92, 0.8, i % 2 ? col : col2); m.userData.y = (i + 0.5) * (BH / NB); g.add(m); L.push(m); } return { g, L }; };
const barO = bar(-0.9, C.grey, "#BDC3BE");
const barK = new T.Group(); barK.position.set(0.5, BY, 0); D.add(barK);
const kH = BH * RATIO, kLow = [], nL = 18; for (let i = 0; i < nL; i++) { const m = box(1.0, (kH / nL) * 0.92, 0.8, i % 2 ? C.sun : "#F7CB62"); m.userData.y = (i + 0.5) * (kH / nL); barK.add(m); kLow.push(m); }
const cap = new T.Group(); barK.add(cap); const capH = BH - kH; { const m = box(1.0, capH * 0.92, 0.8, C.coral); m.position.y = capH / 2; cap.add(m); }
const cutC = Array.from({ length: 16 }, (_, i) => { const m = box(0.13, 0.035, 0.03, "#FFFFFF"); m.castShadow = false; m.position.set(-1.6 + i * 0.19, BY + kH, 0.46); D.add(m); return m; });
const tag = new T.Group(); D.add(tag); // the "expensive view" price tag
{ const s = poly([[-0.75, -0.95], [0.75, -0.95], [0.78, 0.65], [0.35, 1.1], [-0.35, 1.1], [-0.77, 0.65]]); const h = new T.Path(); h.absarc(0, 0.82, 0.1, 0, Math.PI * 2); s.holes.push(h); tag.add(card(s, C.card, 0.07)); add(tag, box(0.025, 5, 0.025, C.card), 0, 3.3, 0.0); }
const scC = scissors.clone(); D.add(scC);

// ---------- SET K: the kitchen that comes with it ----------
const K = new T.Group(); scene.add(K);
add(K, new T.Mesh(new T.PlaneGeometry(30, 30), paper("#F2C14E")), 0, 0, -1.2).receiveShadow = true;
const floorK = sh(new T.Mesh(new T.PlaneGeometry(30, 10), paper("#C98F4B")), false); floorK.rotation.x = -Math.PI / 2; add(K, floorK, 0, -1.7, 3.5);
const cab = new T.Group(), fri = new T.Group(), ac = new T.Group(); K.add(cab, fri, ac);
{ add(cab, box(1.75, 0.95, 0.75, C.forest), 0, 0.5, 0); add(cab, box(1.83, 0.08, 0.83, C.card), 0, 1.02, 0); for (let i = 0; i < 3; i++) { add(cab, box(0.5, 0.78, 0.04, "#24594D"), -0.57 + i * 0.57, 0.5, 0.38); add(cab, box(0.2, 0.03, 0.05, C.gold), -0.57 + i * 0.57, 0.8, 0.42); }
  add(cab, box(0.72, 0.03, 0.5, C.ink), -0.3, 1.075, 0.02); for (const x of [-0.46, -0.14]) { const r = add(cab, sh(new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 0.03, 20), paper(C.coral))), x, 1.1, 0.06); r.castShadow = false; }
  add(cab, card(poly([[-0.42, 0], [0.42, 0], [0.16, 0.34], [0.14, 0.9], [-0.14, 0.9], [-0.16, 0.34]]), "#DCE3E0", 0.4), -0.3, 1.95, -0.3);
  for (let x = 0; x < 6; x++) for (let y = 0; y < 3; y++) { const m = add(cab, box(0.27, 0.27, 0.02, (x + y) % 2 ? "#FBF7EE" : "#9CCFC6"), -0.73 + x * 0.29, 1.24 + y * 0.29, -0.4); m.castShadow = false; } }
{ add(fri, box(0.86, 2.1, 0.75, "#E9EEEC"), 0, 1.05, 0); add(fri, box(0.8, 1.28, 0.05, C.card), 0, 0.7, 0.38); add(fri, box(0.8, 0.66, 0.05, C.card), 0, 1.72, 0.38); add(fri, box(0.05, 0.5, 0.07, C.greyD), -0.3, 1.0, 0.43); add(fri, box(0.05, 0.3, 0.07, C.greyD), -0.3, 1.66, 0.43); add(fri, box(0.16, 0.16, 0.02, C.coral), 0.15, 1.78, 0.42).rotation.z = 0.15; }
{ add(ac, box(1.5, 0.46, 0.32, C.card), 0, 0, 0); add(ac, box(1.3, 0.06, 0.05, C.greyD), 0, -0.14, 0.16); add(ac, box(0.08, 0.05, 0.02, C.leaf), 0.58, 0.08, 0.17); }
const airs = [0, 1, 2, 3].map((i) => { const s = new T.Shape(); s.moveTo(-0.05, 0); s.bezierCurveTo(0.12, -0.2, -0.16, -0.35, 0.02, -0.62); s.lineTo(0.1, -0.62); s.bezierCurveTo(-0.06, -0.35, 0.2, -0.2, 0.05, 0); s.closePath(); const m = card(s, "#9CCFC6", 0.02); ac.add(m); return m; });

// ---------- SET E: the view ----------
const V = new T.Group(); scene.add(V);
add(V, new T.Mesh(new T.PlaneGeometry(30, 30), paper("#4E9BB5")), 0, 0, -3).receiveShadow = true;
[["#86BFC9", 1.75, -2.5, 41], ["#F2C9A0", 1.2, -2.1, 42], ["#F7B267", 0.78, -1.7, 43]].forEach(([c, y, z, s]) => add(V, card(torn(14, 6, s, 0.13, 0.12), c, 0.05), 0, y, z));
const sunV = card(disc(0.62, 40, 14, 0.008), "#FFE27A", 0.05); add(V, sunV, 0.85, 1.2, -1.9);
const photoG = new T.Group(); V.add(photoG);
const deckV = new T.Group(); V.add(deckV);
add(deckV, box(9, 0.09, 0.12, C.forest), 0, -0.93, 0.62); for (let i = -9; i <= 9; i++) add(deckV, box(0.045, 1.5, 0.045, C.forest), i * 0.42, -1.65, 0.62); add(deckV, box(9, 5, 0.05, "#CFE4DF"), 0, -3.45, 0.55);
const duo = [person(C.coral, "#8A5A3C", C.ink), person(C.sun, "#B07A52", "#3A2A22")]; duo.forEach((p, i) => { p.scale.setScalar(1.05); p.position.set(-0.75 + i * 0.52, -2.2 + (i ? -0.06 : 0), 0.95); deckV.add(p); const h = p.children[2]; h.geometry = new T.ExtrudeGeometry(disc(0.18, 20, 8, 0.015), { depth: 0.05, bevelEnabled: false }); h.position.set(0, 1.14, 0.05); });
const fern = (x, y, z, s, c) => { const g = new T.Group(); for (let i = 0; i < 7; i++) { const l = new T.Shape(); l.moveTo(0, 0); l.quadraticCurveTo(0.17, 0.5, 0, 1.15); l.quadraticCurveTo(-0.17, 0.5, 0, 0); const m = card(l, i % 2 ? c : C.leafL, 0.02); m.rotation.z = (i - 3) * 0.36; m.position.z = i * 0.02; g.add(m); } g.scale.setScalar(s); g.position.set(x, y, z); V.add(g); return g; };
const ferns = [fern(1.25, -1.75, 1.3, 0.95, C.leaf), fern(-1.55, -1.95, 1.4, 1.0, C.leaf)];

// ---------- timing (voice anchors) ----------
const v = { cutEnd: 2.3, land: 3.15, meet: 3.95, floors: 5.7, casc: 7.55, who: 10.35, well: 12.5, slam: 14.12, kitchen: 14.95, cost: 15.5, per: 17.55, eleven: 19.42, walk: 22.4, kit: 24.35, fridge: 24.96, air: 25.48, inn: 26.45, miss: 26.9, never: 28.55, its: 29.45, view: 29.92, find: 33.0, loop: 37.1 };
// camera shots: [t, target xyz, dist, yaw, pitch]
const HERO = [-0.32, 3.75, 0, 19.8, -0.2, 0.1];
const shots = {
  A1: [[0, ...HERO], [1.9, -0.45, 3.75, 0, 18.4, -0.24, 0.1], [3.3, -0.75, 3.3, 0, 22.4, -0.12, 0.08], [3.95, -0.75, 3.3, 0, 22.2, -0.1, 0.08], [5.5, -0.35, 3.6, 0, 17.5, 0.16, 0.05], [6.4, 0.0, 5.0, 0, 9.5, -0.35, 0.1], [7.3, -0.05, 5.0, 0, 9.0, -0.42, 0.22], [9.2, -0.85, 2.55, 0, 7.6, -0.5, 0.3], [9.9, -0.9, 2.5, 0, 8.0, -0.46, 0.3]],
  A2: [[10.2, -1.3, 3.1, 0, 21, 0.0, 0.09], [12.5, -1.7, 3.2, 0, 17.5, 0.1, 0.07]],
  A3: [[22.3, 2.6, 1.75, 0.6, 9.4, 0.4, 0.32], [24.35, 2.2, 1.7, 0.6, 8.2, 0.2, 0.28]],
  A4: [[26.8, -0.9, 3.3, 0, 21, -0.05, 0.08], [28.7, -0.6, 3.6, 0, 18.5, -0.1, 0.06], [29.35, -0.75, 3.8, 0, 14, 0, 0.03], [29.98, -0.72, 3.55, 0, 1.7, 0, 0.0]],
  A5: [[33.0, -0.4, 3.5, 0, 17.0, -0.34, 0.16], [35.2, ...HERO], [38, ...HERO]],
};
function shoot(list, t) {
  let i = 0; while (i < list.length - 2 && t > list[i + 1][0]) i++;
  const a = list[i], b = list[i + 1], k = inOut(seg(t, a[0], b[0])); const p = a.map((x, j) => lerp(x, b[j], k));
  const [, x, y, z, d, yaw, pit] = p; cam.position.set(x + d * Math.sin(yaw) * Math.cos(pit), y + d * Math.sin(pit), z + d * Math.cos(yaw) * Math.cos(pit)); cam.lookAt(x, y, z);
}
const PIECE_HOME = [PC[0], PC[1], 0];
const LAND = [-2.75, PH / 2 + 0.02, 0.75];

function scissorsAt(o, x, y, z, ang, open, s) { o.position.set(x, y, z); o.rotation.set(0, 0, ang); o.scale.setScalar(s); o.children[0].rotation.z = open; o.children[1].rotation.z = -open; }

function draw(t) {
  const q = Math.floor(t * 12 + 1e-4) / 12;             // paper moves on twos (12 fps), the camera stays smooth
  const b6 = Math.floor(t * 6 + 1e-4); const boil = (n, a) => (hash(b6 * 3.7 + n * 9.1) - 0.5) * 2 * a;
  const inA = t < v.well || (t >= v.walk && t < v.kit) || (t >= v.miss && t < v.view) || t >= v.find;
  A.visible = inA; B.visible = t >= v.well && t < v.cost; D.visible = t >= v.cost && t < v.walk; K.visible = t >= v.kit && t < v.miss; V.visible = t >= v.view && t < v.find;
  cam.fov = 30; let L = [-7, 13, 11, 0, 3, 0, 9];

  if (inA) {
    clouds.forEach((c, i) => { c.position.x = c.userData.x + Math.sin((t / DUR) * Math.PI * 2 + i) * 0.18; c.rotation.z = boil(i, 0.01); });
    if (t < 10.2) shoot(shots.A1, t); else if (t < v.well) shoot(shots.A2, t); else if (t < v.kit) shoot(shots.A3, t); else if (t < v.view) shoot(shots.A4, t); else shoot(shots.A5, t);
    // --- cut / scissors ---
    const looping = t >= v.loop; const cs = t < v.find ? lerp(0.5, 1, seg(q, 0.15, v.cutEnd - 0.1)) : 0.5;
    const showCut = t < v.land || looping;
    const p = at(cs), snip = 0.1 + 0.2 * Math.abs(Math.sin((t < v.cutEnd ? q : 0) * 9.5 + 1.1));
    scissors.visible = t < 3.3 || looping;
    let ox = 0, oy = 0; if (t >= v.cutEnd && t < 4) { const k = in2(seg(q, v.cutEnd + 0.1, 3.2)); ox = -5 * k; oy = 2.5 * k; } if (looping) { const k = out3(seg(q, v.loop + 0.25, 37.85)); ox = lerp(2.2, 0, k); oy = lerp(6, 0, k); }
    const ang = lerp(p.a, -2.2, 0.2);
    scissorsAt(scissors, p.x - Math.cos(ang) * 0.6 + ox, p.y - Math.sin(ang) * 0.6 + oy, DZ + 0.16, ang, snip, 1.12);
    const dashOn = t < v.cutEnd || (looping && t > 37.45);
    dashes.forEach((d, i) => { d.visible = dashOn && (i + 0.5) / 24 > cs + 0.02; });
    slit.forEach((d, i) => { d.visible = dashOn && (i + 0.5) / 60 < cs; });
    // --- the piece ---
    let px, py, pz, rz = 0, ry = 0, sc = 1; piece.visible = true; let view = false;
    if (t < v.cutEnd + 0.05) [px, py, pz] = PIECE_HOME;
    else if (t < v.well) { const k = seg(q, v.cutEnd + 0.05, v.land); px = lerp(PIECE_HOME[0], LAND[0], inOut(k)); pz = lerp(0, LAND[2], out3(k)); py = lerp(PIECE_HOME[1], LAND[1], in2(k)) + 0.9 * Math.sin(Math.PI * k); rz = Math.PI * inOut(k);
      if (t >= v.land) { const w = seg(q, v.land, v.land + 0.45); rz += Math.sin(w * Math.PI * 3) * 0.05 * (1 - w); py += Math.abs(Math.sin(w * Math.PI * 2)) * 0.08 * (1 - w); }
      if (t > v.who) { const w = seg(q, 11.4, 12.1); rz += Math.sin(w * Math.PI * 4) * 0.04 * (1 - w); } }
    else if (t < v.kit) { [px, py, pz] = LAND; rz = Math.PI; }
    else if (t < v.view) { const k = inOut(seg(q, 27.15, v.never - 0.02)); px = lerp(LAND[0], PIECE_HOME[0], k); pz = lerp(LAND[2], 0, Math.pow(k, 2)) + 1.9 * Math.sin(Math.PI * k); py = lerp(LAND[1], PIECE_HOME[1], k) + 0.5 * Math.sin(Math.PI * k); rz = Math.PI * (1 - inOut(seg(q, 27.15, 28.1))); ry = Math.PI * 2 * inOut(seg(q, 27.5, 28.45)); view = ry > Math.PI * 0.5; }
    else { piece.visible = looping; const k = back(seg(q, v.loop, 37.55)); px = PIECE_HOME[0]; pz = 0; py = PIECE_HOME[1] + 6.5 * (1 - k); }
    if (piece.visible) { piece.position.set(px, py, pz); piece.rotation.set(0, ry, rz); piece.scale.setScalar(sc); pieceBody.material[0] = view ? viewMat : pieceMat; pieceBody.material[1] = paper(view ? C.card : C.coralD); rim.visible = view; }
    // --- terraces and the resident ---
    terr.forEach((g, i) => { const n = terr.length - 1 - i; let k = 1; if (t < 7.2) k = showCut ? 0.001 : 0.35; else if (t < v.well) k = 0.35 + 0.65 * back(seg(q, v.casc + n * 0.085, v.casc + n * 0.085 + 0.3)); if (looping) k = 0.001; if (t < v.cutEnd) k = 0.001; g.scale.set(1, Math.max(k, 0.001), 1); g.visible = k > 0.01; });
    hopper.visible = t >= 7.0 && t < v.who; if (hopper.visible) { const N = hopSteps.length, u = clamp((q - v.casc) / 0.115, 0, N - 1), i = Math.floor(u), f = u - i, a = hopSteps[i], c = hopSteps[Math.min(i + 1, N - 1)]; hopper.position.set(lerp(a.x, c.x, f) - 0.02, lerp(a.y, c.y, f) + 0.04 + Math.sin(f * Math.PI) * 0.12, DZ + 0.02); hopper.rotation.z = (i % 2 ? 1 : -1) * 0.1; const w = Math.sin(q * 20) * 0.5; const d = hopper.userData; d.L.rotation.z = w * 0.6; d.R.rotation.z = -w * 0.6; d.aL.rotation.z = -1.9 + w; d.aR.rotation.z = 1.9 + w; }
    // --- train ---
    let tx = -9 + ((t * 3.1) % 24); if (t >= v.walk && t < v.kit) tx = lerp(-6.5, 3.4, out3(seg(q, v.walk, 23.9))); if (t >= v.find) tx = -9 + (((t - DUR) * 3.1 + 240) % 24); train.position.set(tx, 0.67, TZ);
    walk.forEach((g, i) => { const k = t >= v.walk && t < v.kit ? back(seg(q, 22.55 + i * 0.09, 22.85 + i * 0.09)) : 1; g.scale.set(1, Math.max(k, 0.001), 1); });
    if (t >= 6 && t < v.who) L = [-8, 11, 9, -0.4, 4, 0, 5.5]; if (t >= v.walk && t < v.kit) L = [-5, 9, 9, 1.5, 1.5, 1, 5];
  } else if (B.visible) {
    const s = seg(t, v.well, v.cost); const kz = inOut(seg(t, v.slam + 0.15, v.cost)); cam.position.set(boil(1, 0) + lerp(0.12, 0.05, s), lerp(0.25, 0.1, s), lerp(10.2, 6.6, kz)); cam.lookAt(0, lerp(0.2, -0.05, kz), 0);
    const k = seg(q, v.slam - 0.18, v.slam + 0.1); block.visible = k > 0; block.position.set(0, lerp(9.5, 0.12, in2(k)), -1.9); if (t > v.slam + 0.1) { const w = seg(q, v.slam + 0.1, v.slam + 0.5); block.position.y += Math.abs(Math.sin(w * 6.28)) * 0.1 * (1 - w); cam.position.y += Math.sin(w * 18) * 0.05 * (1 - w); }
    const wv = t > v.kitchen - 0.25 ? Math.sin(q * 14) * 0.45 : 0; nb.userData.aR.rotation.z = t > v.kitchen - 0.25 ? 2.6 + wv : 0.3; nb.userData.aL.rotation.z = -0.9 + Math.sin(q * 9) * 0.2; nb.rotation.z = boil(4, 0.02);
    steam.forEach((m, i) => { const u = (q * 0.9 + i / 3) % 1; m.position.set(-0.13 + i * 0.13, 0.32 + u * 0.3, 0.03); m.scale.setScalar(0.5 + u * 0.6); }); L = [-4, 7, 9, 0, 0, -1, 5];
  } else if (D.visible) {
    const e = seg(t, v.cost, v.walk); cam.position.set(0, lerp(0.3, 0.12, e), lerp(12.6, 12.0, e)); cam.lookAt(0, 0, 0);
    const kt = back(seg(q, v.cost + 0.02, v.cost + 0.4)), away = in2(seg(q, v.per - 0.35, v.per)); tag.visible = away < 1; tag.position.set(0, lerp(5.5, 0.72, kt) + away * 6, 0.6); tag.rotation.z = Math.sin(q * 4.2) * 0.1; tag.scale.setScalar(0.92 + 0.16 * back(seg(q, 16.6, 16.85)));
    const up = (L0, i, d) => { L0.forEach((m, j) => { const a = v.per + d + j * 0.035; const k = seg(q, a, a + 0.22); m.visible = k > 0; m.position.y = m.userData.y + (1 - out3(k)) * 1.6; m.rotation.y = boil(j + i, 0.012); }); }; up(barO.L, 0, 0); up(kLow, 40, 0.45);
    const kc = seg(q, v.per + 1.08, v.per + 1.3), cutT = v.eleven - 0.1; cap.visible = kc > 0; let fx = 0, fy = 0, fr = 0; if (t > cutT) { const w = seg(q, cutT, cutT + 0.75); fx = 1.7 * w; fy = 0.9 * Math.sin(Math.PI * Math.min(w * 1.1, 1)) - 5.2 * in2(w); fr = -2.4 * w; } cap.position.set(fx, kH + (1 - out3(kc)) * 1.6 + fy, 0.05 * fx); cap.rotation.z = fr;
    const ks = seg(q, cutT - 0.75, cutT), gone = in2(seg(q, cutT + 0.15, cutT + 0.6)); scC.visible = ks > 0 && gone < 1; scissorsAt(scC, lerp(4.6, 1.75, out3(ks)) + gone * 4, BY + kH + 0.02 + gone, 0.6, Math.PI, 0.1 + 0.24 * Math.abs(Math.cos(q * 10)) * (ks < 1 ? 1 : 0.1), 0.95);
    cutC.forEach((m, i) => { m.visible = t > cutT + 0.25 + i * 0.03; }); L = [-5, 8, 10, 0, -0.5, 0, 6];
  } else if (K.visible) {
    const e = seg(t, v.kit, v.miss); cam.position.set(lerp(-0.5, 0.5, e), lerp(0.9, 0.55, e), lerp(11.2, 10.5, e)); cam.lookAt(0.0, -0.1, 0);
    const drop = (g, x, y, z, a, h) => { const k = seg(q, a - 0.16, a + 0.08); g.visible = k > 0; g.position.set(x, y + h * (1 - in2(k)), z); const w = seg(q, a + 0.08, a + 0.4); g.scale.set(1 + 0.07 * Math.sin(w * 6.28) * (1 - w), 1 - 0.07 * Math.sin(w * 6.28) * (1 - w), 1); g.rotation.z = Math.sin(w * 9) * 0.02 * (1 - w); };
    drop(cab, -0.5, -1.7, 0, v.kit + 0.14, 4.5); drop(fri, 0.92, -1.7, 0.05, v.fridge, 5); drop(ac, 0.3, 1.75, -0.85, v.air, 3);
    airs.forEach((m, i) => { const u = (q * 1.1 + i / 4) % 1; m.visible = t > v.air + 0.25; m.position.set(-0.5 + i * 0.33, -0.22 - u * 0.25, 0.2); m.scale.set(1, 0.6 + u * 0.4, 1); }); L = [-5, 8, 9, 0, 0, 0, 5];
  } else if (V.visible) {
    const e = seg(t, v.view, v.find), z = out3(seg(t, v.view, v.view + 0.9)); cam.position.set(lerp(-0.12, 0.14, e), lerp(0.05, 0.02, e), lerp(5.6, 9.6, z) - 0.55 * e); cam.lookAt(0.03, 0.02, 0);
    sunV.position.y = lerp(0.75, 1.32, out3(seg(q, v.view + 0.1, v.view + 1.4))); photoG.rotation.z = boil(3, 0.0015); duo.forEach((p, i) => { p.rotation.z = boil(i + 5, 0.012); }); duo[0].userData.aL.rotation.z = -0.25; duo[1].userData.aR.rotation.z = t > 30.9 ? 2.35 + Math.sin(q * 7) * 0.08 : 0.25; duo[0].userData.aR.rotation.z = 0.2; duo[1].userData.aL.rotation.z = -0.2;
    ferns.forEach((f, i) => { f.rotation.z = Math.sin(q * 1.8 + i) * 0.03; }); L = [-4, 6, 8, 0, 0, -0.5, 5];
  }
  key.position.set(L[0] + L[3], L[1] + L[4], L[2] + L[5]); key.target.position.set(L[3], L[4], L[5]); const sc = key.shadow.camera; sc.left = sc.bottom = -L[6]; sc.right = sc.top = L[6]; sc.near = 0.5; sc.far = 45; sc.updateProjectionMatrix(); key.target.updateMatrixWorld();
  cam.updateProjectionMatrix(); renderer.render(scene, cam);
}

const label = (w, h, draw2, px = 256) => { const c = document.createElement("canvas"); c.width = w * px; c.height = h * px; draw2(c.getContext("2d"), c.width, c.height); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: 1, transparent: true })); m.receiveShadow = true; return m; };
const ready = (async () => {
  const ff = new FontFace("ArchivoBlackGL", "url(assets/fonts/ArchivoBlack.woff2)"); document.fonts.add(await ff.load());
  const txt = (g, s, x, y, size, col) => { g.font = `${size}px ArchivoBlackGL`; g.fillStyle = col; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, x, y); };
  add(tag, label(1.4, 1.35, (g, w, h) => { txt(g, "BETTER", w / 2, h * 0.17, 62, C.ink); txt(g, "VIEW", w / 2, h * 0.36, 62, C.ink); txt(g, "RM???", w / 2, h * 0.73, 98, C.coral); }), 0, -0.2, 0.075);
  add(station, label(0.95, 0.42, (g, w, h) => { g.fillStyle = C.coral; g.fillRect(0, 0, w, h); txt(g, "LRT", w / 2, h / 2 + 4, 84, C.card); }, 256), -0.62, 2.0, TZ - 0.72);
  add(station, box(1.03, 0.5, 0.03, C.card), -0.62, 2.0, TZ - 0.75); for (const x of [-0.95, -0.3]) add(station, box(0.03, 0.4, 0.03, C.forest), x, 1.65, TZ - 0.76);
  const [vt, tt] = await Promise.all([loadTex("assets/img/view-print.jpg"), loadTex("assets/img/terrace-print.jpg")]);
  vt.repeat.set(1 / WMAX, 1 / PH); vt.offset.set(0.5, 0.5); viewMat.map = vt; terrMat.map = tt;
  const pw = 3.55, ph = (pw * 1168) / 2078; const pm = sh(new T.Mesh(new T.PlaneGeometry(pw, ph), terrMat)); add(photoG, card(cutRect(pw + 0.09, ph + 0.09, 71, 0.004, 14), C.card, 0.03), 0, 0, -0.04); photoG.add(pm); photoG.position.set(0.02, -0.02, 0);
  viewMat.needsUpdate = terrMat.needsUpdate = true;
  [A, B, D, K, V].forEach((g) => (g.visible = true)); renderer.compile(scene, cam);
  const tl = gsap.timeline({ paused: true }); const dr = { _t: 0, get t() { return this._t; }, set t(x) { this._t = x; draw(x); } };
  tl.to(dr, { t: DUR, duration: DUR, ease: "none" }, 0); draw(0);
  window.__stageDraw = draw; window.__timelines = window.__timelines || {}; window.__timelines["stage3d"] = tl;
})();
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {}; window.__hf.buildReady["stage3d"] = ready;
