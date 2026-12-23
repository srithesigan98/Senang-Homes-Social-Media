// "Your keys are late": a paper-collage explainer. Everything is a pure function of t (seconds); cues are spoken words (cues.js).
import * as T from "./three.module.min.js";

const Q = window.CUES, DUR = Q.film;
const at = (v, i) => Q[v][i][1], fin = (v) => Q[v].at(-1)[2];
const C = { sun: "#F5B82E", forest: "#183E35", card: "#FBF7EE", coral: "#E4472B", coralD: "#B8331C", gold: "#B28B53", sky: "#8CC7BD",
  grey: "#A9AFAA", greyD: "#7E8783", leaf: "#4E8B5B", leafL: "#8DB35C", ink: "#14241F", skin: "#8A5A3C", box: "#C98F4B" };

// ---------- the money, checked once on load ----------
const PRICE = 600000, RATE = 0.1, DAY = (PRICE * RATE) / 365, HALF = 31 + 28 + 31 + 30 + 31 + 30;
console.assert(Math.round(DAY) === 164 && Math.round(DAY * HALF) === 29753 && Math.round(DAY * 90) === 14795, "money does not add up");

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

// text printed on paper: canvas labels, drawn once the fonts are in
const labels = [];
function label(p, w, h, fn, x = 0, y = 0, z = 0, px = 256) {
  const c = document.createElement("canvas"); c.width = Math.round(w * px); c.height = Math.round(h * px);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: 1, transparent: true })); m.receiveShadow = true;
  labels.push(() => { fn(c.getContext("2d"), c.width, c.height); t.needsUpdate = true; }); return add(p, m, x, y, z);
}
const txt = (g, s, x, y, size, col = C.ink, font = "ArchivoGL", al = "center") => { g.font = `${size}px ${font}`; g.fillStyle = col; g.textAlign = al; g.textBaseline = "middle"; g.fillText(s, x, y); };
const bars = (g, x, y, w, n, gap, col = "#CFC8B6") => { g.fillStyle = col; for (let i = 0; i < n; i++) g.fillRect(x, y + i * gap, w * (i === n - 1 ? 0.62 : 1), 9); };
const pop = (q, a, d = 0.25) => back(seg(q, a, a + d));
const show = (o, k) => { o.visible = k > 0.01; o.scale.setScalar(Math.max(k, 0.001)); };
const inst = (geo, color, list, cast = true) => { const m = new T.InstancedMesh(geo, paper(color), list.length), M = new T.Matrix4(); list.forEach(([x, y, z, sx, sy, sz], i) => { M.makeScale(sx, sy, sz); M.setPosition(x, y, z); m.setMatrixAt(i, M); }); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; return m; };
const unit = new T.BoxGeometry(1, 1, 1);
const wall = (p, color, z, w = 12) => { const m = new T.Mesh(new T.PlaneGeometry(w, w), paper(color)); m.receiveShadow = true; add(p, m, 0, 0, z); };
const [A, D, B] = [0, 1, 2].map(() => { const g = new T.Group(); scene.add(g); return g; });

// ---------- props ----------
function keyShape(o = 0) { // o: outline offset, for the white cut edge
  const s = new T.Shape(); const r = 0.42 + o, w = 0.1 + o;
  s.moveTo(-w, 0.2); s.lineTo(-w, -1.02 - o); s.lineTo(w, -1.02 - o);
  for (const [y, l] of [[-0.94, 0.34], [-0.62, 0.26]]) { s.lineTo(w, y - o); s.lineTo(w + l, y - o); s.lineTo(w + l, y + 0.2 + o); s.lineTo(w, y + 0.2 + o); }
  s.lineTo(w, 0.2); s.absarc(0, 0.5, r, -Math.PI / 2 + 0.24, Math.PI * 1.5 - 0.24, false); s.closePath();
  const h = new T.Path(); h.absarc(0, 0.56, 0.2 - o, 0, Math.PI * 2, true); s.holes.push(h); return s;
}
function makeKey(tag) {
  const g = new T.Group(), rim = card(keyShape(0.05), C.card, 0.05), k = card(keyShape(), C.sun, 0.07, "#C98A12"); k.position.z = 0.04; g.add(rim, k);
  if (tag) { const s = new T.Group(); s.position.set(-0.36, 0.3, 0.12); s.rotation.z = -0.22; add(s, box(0.02, 0.34, 0.02, C.card), 0, -0.13, 0); add(s, card(cutRect(0.74, 0.34, 5, 0.01), C.coral, 0.03), 0, -0.44, 0); label(s, 0.7, 0.3, (c, w, h) => txt(c, "YOURS", w / 2, h / 2 + 3, 46, "#FFF"), 0, -0.44, 0.035); g.add(s); g.userData.tag = s; }
  return g;
}
function buyer() {
  const g = new T.Group(); g.add(card(poly([[-0.21, 0.4], [0.21, 0.4], [0.15, 0.95], [-0.15, 0.95]]), C.coral, 0.06));
  const L = new T.Group(), R = new T.Group(), aL = new T.Group(), aR = new T.Group();
  [[L, -0.1], [R, 0.1]].forEach(([l, x], i) => { l.position.set(x, 0.44, -0.02); add(l, card(cutRect(0.13, 0.42, 3 + i), C.forest, 0.05), 0, -0.2, 0); add(l, card(poly([[-0.08, 0], [0.13, 0], [0.11, 0.09], [-0.08, 0.1]]), C.card, 0.05), 0, -0.46, 0.01); g.add(l); });
  [[aL, -0.16, 5], [aR, 0.16, 6]].forEach(([a, x, s]) => { a.position.set(x, 0.88, 0.07); add(a, card(cutRect(0.095, 0.46, s), C.skin, 0.04), 0, -0.21, 0); add(a, card(disc(0.07, 14, s), C.skin, 0.04), 0, -0.46, 0); g.add(a); });
  const head = new T.Group(); head.position.set(0, 1.14, 0.02); g.add(head); head.add(card(disc(0.19, 24, 8, 0.012), C.skin, 0.06));
  const h = new T.Shape(); h.moveTo(-0.215, -0.02); h.quadraticCurveTo(-0.25, 0.25, 0, 0.25); h.quadraticCurveTo(0.25, 0.25, 0.215, -0.02); h.quadraticCurveTo(0.13, 0.1, -0.02, 0.09); h.quadraticCurveTo(-0.15, 0.09, -0.215, -0.02); h.closePath(); add(head, card(h, C.ink, 0.05), 0, 0, 0.03);
  const eyes = [-0.07, 0.07].map((x) => { add(head, card(disc(0.042, 14, 2, 0), "#FFFFFF", 0.01), x, 0.015, 0.065); return add(head, card(disc(0.02, 10, 2, 0), C.ink, 0.01), x, 0.015, 0.08); });
  const sm = new T.Shape(); sm.absarc(0, 0, 0.075, Math.PI, 0); sm.closePath(); const smile = add(head, card(sm, "#FFFFFF", 0.01), 0, -0.06, 0.066), oh = add(head, card(disc(0.034, 14, 3, 0), "#5A2A20", 0.01), 0, -0.1, 0.066);
  g.userData = { L, R, aL, aR, head, eyes, smile, oh }; return g;
}
const cloud = (p, x, y, z, s) => { const g = new T.Group(), sp = new T.Shape(); sp.moveTo(-1.1, 0); sp.bezierCurveTo(-1.5, 0.1, -1.3, 0.6, -0.9, 0.45); sp.bezierCurveTo(-0.8, 0.95, -0.1, 0.95, 0, 0.6); sp.bezierCurveTo(0.35, 0.95, 0.9, 0.7, 0.8, 0.35); sp.bezierCurveTo(1.3, 0.45, 1.3, 0, 1.0, 0); sp.closePath(); g.add(card(sp, C.card, 0.07)); g.scale.setScalar(s); g.userData.x = x; g.position.set(x, y, z); p.add(g); return g; };
const slipC = document.createElement("canvas"); slipC.width = 320; slipC.height = 160; const slipT = new T.CanvasTexture(slipC); slipT.colorSpace = T.SRGBColorSpace; slipT.anisotropy = 8;
labels.push(() => { const g = slipC.getContext("2d"); g.fillStyle = C.card; g.fillRect(0, 0, 320, 160); g.strokeStyle = C.leaf; g.lineWidth = 8; g.strokeRect(14, 14, 292, 132); txt(g, "RM164", 160, 84, 74, C.forest); slipT.needsUpdate = true; });
const slipM = new T.MeshStandardMaterial({ map: slipT, roughness: 1 }), slipG = new T.BoxGeometry(0.52, 0.26, 0.018);
const slip = (p) => { const m = sh(new T.Mesh(slipG, [paper(C.card), paper(C.card), paper(C.card), paper(C.card), slipM, slipM])); p.add(m); return m; };

// ---------- SET A: the building site ----------
wall(A, C.sky, -14, 36);
const groundA = sh(new T.Mesh(new T.PlaneGeometry(90, 40), paper("#7FA65A")), false); groundA.rotation.x = -Math.PI / 2; add(A, groundA, 0, 0, 5);
add(A, box(90, 0.03, 1.1, C.card), 0, 0.01, 2.9); add(A, box(90, 0.02, 3.2, "#4C5C57"), 0, 0.01, 5.1); A.add(inst(unit, C.card, Array.from({ length: 24 }, (_, i) => [-12 + i, 0.03, 5.1, 0.5, 0.02, 0.12]), false)); // pavement and road
const sunA = add(A, card(disc(1.5, 40, 4, 0.008), "#FFF3D2", 0.08), -1.9, 4.6, -13);
[["#A9D6C9", 3.3, -12.6, 21], ["#79B5A6", 2.2, -11.4, 22], ["#5E8F56", 1.0, -8.5, 23]].forEach(([c, y, z, s]) => add(A, card(torn(40, 8, s, 0.35, 0.25), c, 0.08), 0, y, z));
(() => { const r = rng(77); for (let i = 0; i < 34; i++) { const h = 1.4 + r() * 1.9, w = 0.45 + r() * 0.5; add(A, card(cutRect(w, h, 100 + i, 0.008), ["#5FA398", "#4C8C82", "#78B7AC"][i % 3], 0.06), -11 + i * 0.66, h / 2 + 0.4, -10 - (i % 3) * 0.35); }
  const twin = (x) => add(A, card(poly([[-0.24, 0], [0.24, 0], [0.24, 3.4], [0.17, 3.4], [0.17, 4.0], [0.09, 4.0], [0.09, 4.4], [0.02, 4.4], [0, 5.1], [-0.02, 4.4], [-0.09, 4.4], [-0.09, 4.0], [-0.17, 4.0], [-0.17, 3.4], [-0.24, 3.4]]), "#3F7F76", 0.07), x, 0.2, -9.6); twin(-2.9); twin(-2.15); add(A, card(poly([[0, 0], [0.75, 0], [0.75, 0.09], [0, 0.09]]), "#3F7F76", 0.07), -2.9, 2.3, -9.65); })();
const clouds = [cloud(A, -2.6, 6.5, -6, 0.8), cloud(A, 3.4, 7.2, -7, 0.9)];
(() => { const r = rng(31); for (let i = 0; i < 40; i++) { const f = i < 16, x = f ? -2.6 + r() * 5.2 : -6 + r() * 5, z = f ? 9.2 + r() * 1.6 : -4 + r() * 2.2, s = f ? 0.6 + r() * 0.35 : 1.3 + r() * 0.9, g = new T.Group(), d = disc(0.24, 14, i + 50, 0.07), c = r() > 0.5 ? C.leaf : C.leafL; add(g, box(0.05, 0.34, 0.05, "#7A5230"), 0, 0.17, 0); add(g, card(d, c, 0.03), 0, 0.48, 0); const b = add(g, card(d, c, 0.03), 0, 0.48, 0); b.rotation.y = Math.PI / 2; g.scale.setScalar(s); g.rotation.y = r(); add(A, g, x, 0, z); } })();
const NF = 11, FH = 0.42, TW = new T.Group(); TW.position.set(1.55, 0, -2.2); A.add(TW);
const floors = Array.from({ length: NF }, (_, f) => { // bare frame, then walls and windows once finished
  const g = new T.Group(); g.position.y = f * FH; TW.add(g); add(g, box(2.1, 0.06, 1.4, C.card), 0, 0.03, 0);
  g.add(inst(unit, C.grey, [-0.95, -0.32, 0.32, 0.95].flatMap((x) => [[x, 0.23, 0.6, 0.08, 0.36, 0.08], [x, 0.23, -0.6, 0.08, 0.36, 0.08]])));
  const w = new T.Group(); g.add(w); add(w, box(2.0, 0.36, 1.28, C.forest), 0, 0.23, 0); w.add(inst(unit, C.card, [-0.98, -0.33, 0.33, 0.98].map((x) => [x, 0.23, 0.66, 0.09, 0.38, 0.05])));
  const r = rng(f + 3), lit = [], off = []; [-0.79, -0.53, -0.13, 0.13, 0.53, 0.79].forEach((x) => (r() < 0.55 ? lit : off).push([x, 0.24, 0.645, 0.2, 0.24, 0.02])); if (lit.length) w.add(inst(unit, "#FFD466", lit, false)); if (off.length) w.add(inst(unit, "#3F7F76", off, false));
  return { g, w }; });
const roof = add(TW, box(2.2, 0.1, 1.5, C.coral), 0, NF * FH + 0.05, 0);
const crane = new T.Group(); A.add(crane); // mast behind the tower, arm over the buyer
{ const m = []; for (let i = 0; i < 19; i++) m.push([2.85, 0.16 + i * 0.3, -3.4, 0.34, 0.035, 0.05]); m.push([2.7, 2.8, -3.4, 0.06, 5.6, 0.06], [3.0, 2.8, -3.4, 0.06, 5.6, 0.06]); for (let i = 0; i < 17; i++) m.push([-1.55 + i * 0.3, 5.45, -0.2, 0.035, 0.3, 0.05]); m.push([1.0, 5.3, -0.2, 5.4, 0.06, 0.08], [1.0, 5.6, -0.2, 5.4, 0.05, 0.08], [3.3, 5.3, -0.2, 0.7, 0.5, 0.5]); crane.add(inst(unit, C.coral, m)); }
const cable = add(A, box(0.03, 1, 0.03, C.ink), 0, 0, 0.05), hook = add(A, box(0.16, 0.12, 0.1, C.ink), 0, 0, 0.05);
const keyA = makeKey(true); A.add(keyA);
const me = buyer(); me.scale.setScalar(1.12); A.add(me);
const boxes = new T.Group(); A.add(boxes); // the buyer has already packed
{ const b = (x, y, z, w, h, r) => { const g = new T.Group(); add(g, box(w, h, 0.5, C.box), 0, h / 2, 0); add(g, box(0.12, h + 0.01, 0.51, "#E9C48C"), 0, h / 2, 0); g.position.set(x, y, z); g.rotation.y = r; boxes.add(g); }; b(-2.15, 0, 0.2, 0.8, 0.55, 0.12); b(-2.1, 0.55, 0.2, 0.6, 0.42, -0.15);
  const pot = add(boxes, card(poly([[-0.14, 0], [0.14, 0], [0.18, 0.26], [-0.18, 0.26]]), C.coral, 0.14), -1.45, 0, 0.5); for (let i = 0; i < 5; i++) { const l = new T.Shape(); l.moveTo(0, 0); l.quadraticCurveTo(0.12, 0.3, 0, 0.62); l.quadraticCurveTo(-0.12, 0.3, 0, 0); const m = card(l, i % 2 ? C.leaf : C.leafL, 0.03); m.position.set(0, 0.24, 0.02 + i * 0.03); m.rotation.z = (i - 2) * 0.4; pot.add(m); } }
const office = new T.Group(); office.position.set(1.62, 0, 0.7); A.add(office); // the developer's site office, with a pay-out slot
{ add(office, box(1.5, 1.05, 0.8, C.card), 0, 0.53, 0); add(office, box(1.66, 0.09, 0.96, C.forest), 0, 1.1, 0); add(office, box(1.36, 0.27, 0.05, C.forest), 0.02, 0.87, 0.41); label(office, 1.34, 0.26, (c, w, h) => txt(c, "DEVELOPER", w / 2, h / 2 + 3, 47, C.card), 0.02, 0.87, 0.445); add(office, box(0.4, 0.5, 0.04, "#5FA398"), 0.42, 0.42, 0.41); add(office, box(0.62, 0.12, 0.06, C.ink), -0.36, 0.42, 0.42); add(office, box(0.72, 0.05, 0.12, C.coral), -0.36, 0.52, 0.44); }
const slips = Array.from({ length: 16 }, () => slip(A)), confetti = Array.from({ length: 12 }, () => slip(A));
const receipt = (p, s) => { const g = new T.Group(); p.add(g); const pts = [[-0.6, 0.82], [-0.6, -0.78]]; for (let i = 0; i <= 12; i++) pts.push([-0.6 + i * 0.1, i % 2 ? -0.88 : -0.78]); pts.push([0.6, 0.82]); g.add(card(poly(pts), "#FFFFFF", 0.03));
  label(g, 1.14, 1.58, (c, w) => { txt(c, "BOOKING", w / 2, 44, 50); txt(c, "RECEIPT", w / 2, 96, 50); c.fillStyle = C.ink; c.fillRect(20, 134, w - 40, 5); txt(c, "Booking fee", w / 2, 172, 36, C.ink, "OutfitGL"); bars(c, 24, 208, w - 48, 3, 26); c.fillStyle = "#FFE9AE"; c.fillRect(18, 292, w - 36, 60); txt(c, "Date: keep this!", w / 2, 324, 37, C.ink, "OutfitGL"); }, 0, 0.02, 0.036);
  const st = new T.Group(); st.position.set(0.36, -0.1, 0.045); st.rotation.z = 0.2; add(st, card(disc(0.2, 22, 9, 0.03), C.coral, 0.012), 0, 0, 0); label(st, 0.4, 0.2, (c, w, h) => txt(c, "PAID", w / 2, h / 2 + 2, 34, "#FFF"), 0, 0, 0.018); g.add(st); g.scale.setScalar(s); return g; };
const bigReceipt = receipt(A, 1.12);

// ---------- SET D: the 36-month tape, drawn to scale ----------
wall(D, C.sun, -0.8);
[["#EFA23A", 0.55, -0.76, 61], ["#E8962F", -0.35, -0.7, 62], ["#D9772B", -1.05, -0.5, 63], [C.coralD, -1.75, -0.3, 64]].forEach(([c, y, z, s]) => add(D, card(torn(14, 6, s, 0.1, 0.1), c, 0.05), 0, y, z));
{ const pen = new T.Group(); add(pen, box(1.5, 0.13, 0.13, C.forest), 0, 0, 0); add(pen, box(0.16, 0.135, 0.135, C.card), 0.78, 0, 0); add(pen, box(0.13, 0.13, 0.13, C.coral), 0.92, 0, 0); add(pen, card(poly([[-0.75, -0.065], [-0.75, 0.065], [-1.0, 0]]), "#F2D9A8", 0.1), 0, 0, -0.05); add(pen, card(poly([[-0.92, -0.021], [-0.92, 0.021], [-1.0, 0]]), C.ink, 0.12), 0, 0, -0.06); pen.position.set(0.25, -1.42, 0.1); pen.rotation.z = 0.12; D.add(pen); }
const U = 0.0627, X = (m) => -1.222 + m * U, TY = -0.17;                       // one month = U; signed at 0, keys at 42 (six months late)
add(D, card(cutRect(2.98, 0.4, 7, 0.002, 12), C.forest, 0.05), X(19.5), TY, -0.06);
const late = Array.from({ length: 9 }, (_, i) => add(D, box(U * 0.9, 0.27, 0.05, C.coral), X(33.5 + i), TY, 0.03));
const tape = new T.Group(); D.add(tape);
const months = Array.from({ length: 36 }, (_, i) => add(tape, box(U * 0.98, 0.3, 0.05, (Math.floor(i / 12) + (i % 2 ? 0.5 : 0)) % 1 ? "#F1E8D2" : C.card), X(i + 0.5), TY, 0.1));
const years = [0, 1, 2].map((y) => { const g = new T.Group(); label(g, 0.7, 0.24, (c, w, h) => txt(c, `YEAR ${y + 1}`, w / 2, h / 2 + 3, 40), 0, 0, 0); if (y) add(g, box(0.012, 0.3, 0.01, C.forest), -6 * U, 0, 0); g.position.set(X(y * 12 + 6), TY, 0.135); tape.add(g); return g; });
function flag(p, m, s, w, h, col, dir) { const g = new T.Group(); g.position.set(X(m), TY, 0.17); add(g, box(0.026, h + 0.3, 0.026, C.ink), 0, h / 2, 0); add(g, card(cutRect(w, 0.23, w * 90, 0.006), col, 0.03), (dir * w) / 2, h + 0.06, 0); label(g, w, 0.23, (c, W, H) => txt(c, s, W / 2, H / 2 + 2, 33, "#FFF"), (dir * w) / 2, h + 0.06, 0.036); p.add(g); return g; }
const fSigned = flag(D, 0, "SIGNED", 0.62, 0.3, C.ink, 1), fBooked = flag(D, -3, "BOOKED", 0.66, 0.6, C.forest, 1), fDue = flag(tape, 36, "KEYS DUE", 0.76, 0.3, C.forest, -1), fKeys = flag(D, 42, "KEYS", 0.46, 0.6, C.coral, -1);
const plan = new T.Group(); plan.position.set(0.44, 0.95, -0.4); D.add(plan); // the plan, and the tower that stands up from it
plan.add(card(cutRect(1.36, 1.28, 33, 0.006), "#2F6F86", 0.03));
label(plan, 1.3, 1.22, (c, w, h) => { c.strokeStyle = "rgba(255,255,255,.28)"; c.lineWidth = 2; for (let i = 0; i <= 12; i++) { c.beginPath(); c.moveTo((i * w) / 12, 0); c.lineTo((i * w) / 12, h); c.moveTo(0, (i * h) / 12); c.lineTo(w, (i * h) / 12); c.stroke(); } c.strokeStyle = "#FFF"; c.lineWidth = 5; c.setLineDash([12, 8]); c.strokeRect(w * 0.27, h * 0.1, w * 0.46, h * 0.84); for (let i = 1; i < 12; i++) { c.beginPath(); c.moveTo(w * 0.27, h * (0.1 + i * 0.07)); c.lineTo(w * 0.73, h * (0.1 + i * 0.07)); c.stroke(); } }, 0, 0, 0.036);
const mini = Array.from({ length: 12 }, (_, i) => { const g = new T.Group(); g.position.set(0, -0.525 + i * 0.0855, 0.22); add(g, box(0.62, 0.078, 0.3, i % 2 ? C.card : "#F1E8D2"), 0, 0, 0); g.add(inst(unit, C.forest, [-0.22, -0.075, 0.075, 0.22].map((x) => [x, 0, 0.152, 0.1, 0.046, 0.01]), false)); plan.add(g); return g; });
const paperDoc = new T.Group(); D.add(paperDoc); // the standard contract
paperDoc.add(card(cutRect(0.98, 1.26, 44, 0.005), C.card, 0.03));
label(paperDoc, 0.94, 1.22, (c, w, h) => { txt(c, "STANDARD", w / 2, 36, 38); txt(c, "CONTRACT", w / 2, 76, 38); bars(c, 22, 112, w - 44, 3, 21); txt(c, "Hand over keys in", w / 2, 190, 27, C.ink, "OutfitGL"); txt(c, "36 months", w / 2, 222, 36, C.ink, "OutfitGL"); bars(c, 22, 256, w - 90, 1, 1); c.strokeStyle = "#2F6F86"; c.lineWidth = 4; c.beginPath(); c.moveTo(120, 296); c.bezierCurveTo(140, 250, 150, 320, 165, 286); c.bezierCurveTo(175, 262, 182, 316, 216, 282); c.stroke(); }, 0, 0, 0.036);
const hl = add(paperDoc, new T.Mesh(new T.PlaneGeometry(1, 0.27), new T.MeshBasicMaterial({ color: "#FFD21F", transparent: true, opacity: 0.45 })), 0, -0.2, 0.042);
const court = new T.Group(); court.position.set(0.1, 0.3, -0.35); D.add(court);
{ [[2.0, 0], [1.86, 0.1]].forEach(([w, y]) => add(court, box(w, 0.1, 0.5, C.card), 0, y, 0)); for (let i = 0; i < 6; i++) add(court, box(0.15, 0.66, 0.15, i % 2 ? "#F1E8D2" : C.card), -0.72 + i * 0.288, 0.48, 0.08); add(court, box(1.66, 0.66, 0.06, C.forest), 0, 0.48, -0.1); add(court, box(1.86, 0.2, 0.42, C.card), 0, 0.9, 0); label(court, 1.8, 0.2, (c, w, h) => txt(c, "FEDERAL COURT", w / 2, h / 2 + 3, 41), 0, 0.9, 0.216); add(court, card(poly([[-0.98, 0], [0.98, 0], [0, 0.4]]), C.gold, 0.4, C.card), 0, 1.0, -0.2); }
const gavel = new T.Group(); gavel.position.set(1.0, 0.18, 0.5); D.add(gavel); // pivots at the end of the handle
{ add(gavel, box(0.9, 0.08, 0.08, "#8A5A2B"), -0.45, 0, 0); const h = sh(new T.Mesh(new T.CylinderGeometry(0.15, 0.15, 0.46, 24), paper("#7A4A22"))); add(gavel, h, -0.95, 0, 0); for (const y of [-0.16, 0.16]) add(gavel, sh(new T.Mesh(new T.CylinderGeometry(0.162, 0.162, 0.05, 24), paper(C.sun))), -0.95, y, 0); }
const receiptD = receipt(D, 0.66);
const gapBar = add(D, box(3 * U, 0.05, 0.03, C.ink), X(-1.5), TY + 0.24, 0.2);

// ---------- SET B: a tenth of the price, cut into 365 days ----------
wall(B, "#2A6A5B", -1.4);
const floorB = sh(new T.Mesh(new T.PlaneGeometry(14, 12), paper(C.forest)), false); floorB.rotation.x = -Math.PI / 2; add(B, floorB, 0, -0.62, 4);
{ const g = new T.CylinderGeometry(0.2, 0.2, 0.062, 28), r = rng(8), a = [], b = []; [[-1.25, 4.3, 5], [-0.78, 4.7, 3], [-1.42, 3.6, 6], [1.15, 4.5, 6], [0.72, 4.9, 2], [1.5, 3.7, 6]].forEach(([x, z, n]) => { for (let i = 0; i < n; i++) (i % 2 ? a : b).push([x + (r() - 0.5) * 0.03, -0.585 + i * 0.066, z, 1, 1, 1]); }); B.add(inst(g, C.sun, a), inst(g, "#E0982A", b)); }
const stack = Array.from({ length: 10 }, (_, i) => { const m = box(1.9, 0.135, 1.1, i === 9 ? C.coral : i % 2 ? C.sun : "#F7CB62"); m.userData.y = -0.62 + 0.075 + i * 0.148; B.add(m); return m; });
label(stack[4], 1.7, 0.6, (c, w, h) => txt(c, "RM600,000", w / 2, h / 2, 66, C.ink), 0, 0.0, 0.556);
const board = new T.Group(); B.add(board); board.add(card(cutRect(2.56, 2.14, 91, 0.003), C.coral, 0.05)); add(board, card(cutRect(2.46, 2.04, 92, 0.003), C.card, 0.02), 0, 0, 0.05);
const LEN = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], NAME = "JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC".split(" "), cells = [];
LEN.forEach((n, m) => { const ox = -0.82 + (m % 3) * 0.82, oy = 0.76 - Math.floor(m / 3) * 0.5; label(board, 0.4, 0.13, (c, w, h) => txt(c, NAME[m], 4, h / 2 + 2, 28, C.forest, "ArchivoGL", "left"), ox - 0.155, oy + 0.17, 0.08); for (let d = 0; d < n; d++) cells.push([ox - 0.31 + (d % 7) * 0.103, oy + 0.075 - Math.floor(d / 7) * 0.068]); });
console.assert(cells.length === 365, "a year has 365 days");
const cellM = new T.InstancedMesh(unit, paper("#FFFFFF"), 365); cellM.castShadow = true; cellM.receiveShadow = true; cellM.frustumCulled = false; board.add(cellM);
const cBase = new T.Color("#9CCFC6"), cLate = new T.Color(C.coral), M4 = new T.Matrix4(); cells.forEach((_, i) => cellM.setColorAt(i, cBase));
const daySlips = [0, 1, 2].map(() => slip(B));

// ---------- draw ----------
const view = (x, y, z, tx, ty, tz) => { cam.position.set(x, y, z); cam.lookAt(tx, ty, tz); };
const T0 = { pay: at("vo02", 0) - 0.12, plan: at("vo03", 0) - 0.3, price: at("vo04", 0) - 0.25, tape: at("vo06", 0) - 0.2, end: at("vo09", 0) - 0.2 };
function pose(p, o) { const d = p.userData; d.aL.rotation.z = o.aL; d.aR.rotation.z = o.aR; d.L.rotation.z = o.L || 0; d.R.rotation.z = o.R || 0; d.head.rotation.z = o.head || 0; d.eyes.forEach((e, i) => e.position.set((i ? 0.07 : -0.07) + (o.ex || 0) * 0.018, 0.015 + (o.ey || 0) * 0.018, 0.08)); d.smile.visible = !!o.happy; d.oh.visible = !o.happy; }

function draw(t) {
  const q = Math.floor(t * 12 + 1e-4) / 12, b6 = Math.floor(t * 6 + 1e-4), boil = (n, a) => (hash(b6 * 3.7 + n * 9.1) - 0.5) * 2 * a; // paper on twos, camera smooth
  A.visible = t < T0.plan || t >= T0.end; B.visible = t >= T0.price && t < T0.tape; D.visible = !A.visible && !B.visible;
  let L = [-6, 11, 11, 0, 2, 0, 6];

  if (A.visible) {
    const end = t >= T0.end, pay = t >= T0.pay && !end, shake = (a) => { const w = seg(t, a, a + 0.35); return w > 0 && w < 1 ? Math.sin(w * 22) * 0.06 * (1 - w) : 0; };
    clouds.forEach((c, i) => { c.position.x = c.userData.x + Math.sin(t * 0.15 + i) * 0.2; c.rotation.z = boil(i, 0.01); });
    floors.forEach(({ g, w }, f) => { w.visible = end || f < 6; g.visible = end || f < 9; }); roof.visible = end;
    // the key drops within reach, the buyer jumps, the crane snatches it back
    const J = 0.98, u = (q + 0.42) % J / J, jump = Math.sin(Math.PI * clamp(u / 0.62)), up = Math.pow(clamp(1 - Math.abs(u - 0.42) / 0.26), 0.6);
    let kx = 0.12 + Math.sin(q * 2.1) * 0.07, ky = 2.36 + up * 0.32, rz = Math.sin(q * 3.1) * 0.1, mx = 0.02, my = jump * 0.34;
    if (pay) { const k = out3(seg(q, T0.pay, T0.pay + 0.4)); ky = lerp(ky, 7, k); my = 0; mx = -0.62; }
    if (end) { const k = inOut(seg(q, T0.end + 0.3, at("vo09", 5) + 0.12)); mx = -0.72; my = 0; kx = -0.42; ky = lerp(5.4, 2.24, k); rz = Math.sin(q * 3) * 0.07 * (1 - k); const h = seg(q, at("vo09", 5) + 0.12, at("vo09", 5) + 0.62); my = Math.sin(Math.PI * h) * 0.3; ky += my; }
    keyA.position.set(kx, ky, 0.4); keyA.rotation.z = rz; keyA.scale.setScalar(0.76); keyA.userData.tag.rotation.z = -0.22 + Math.sin(q * 4) * 0.16;
    const held = end && t > at("vo09", 5) + 0.12; cable.visible = hook.visible = !held; const top = ky + 0.72; hook.position.set(kx, top, 0.42); cable.position.set(kx, (top + 5.3) / 2, 0.42); cable.scale.y = Math.max(5.3 - top, 0.01);
    me.position.set(mx, my + 0.05, 0.75); me.rotation.z = boil(5, 0.012);
    if (end) pose(me, { aL: -0.5 + Math.sin(q * 6) * 0.1, aR: held ? 2.86 : 2.5 + Math.sin(q * 8) * 0.12, ex: held ? 0.6 : 0.8, ey: 1, happy: held || t > at("vo09", 3), L: -my * 0.9, R: my * 0.9 });
    else if (pay) { const g = seg(q, at("vo02", 5), at("vo02", 6)); pose(me, { aL: g ? -1.9 + Math.sin(q * 11) * 0.3 : -0.3, aR: g ? 1.9 - Math.sin(q * 11) * 0.3 : 0.5, ex: 1, ey: g ? 0.2 : -0.2, happy: g > 0 }); }
    else pose(me, { aL: -2.65 - jump * 0.2, aR: 2.75 + jump * 0.2, L: -0.5 * jump, R: 0.4 * jump, ex: 0.3, ey: 1 });
    office.visible = !end; const t0 = at("vo02", 5) - 0.1;
    slips.forEach((s, i) => { const a = t0 + i * 0.085, k = seg(q, a, a + 0.6); s.visible = pay && k > 0; const lx = -0.55 + (hash(i) - 0.5) * 1.15, lz = 1.35 + hash(i + 9) * 0.6, ly = 0.05 + i * 0.022; s.position.set(lerp(1.26, lx, k), lerp(0.45, ly, k) + Math.sin(Math.PI * k) * (1.0 + hash(i + 4) * 0.7), lerp(1.2, lz, k)); s.rotation.set(k < 1 ? 0 : -1.0, k < 1 ? k * 4 : 0, k < 1 ? k * 7 : (hash(i + 2) - 0.5) * 0.9); });
    confetti.forEach((s, i) => { const a = at("vo09", 5) + 0.15 + hash(i) * 0.5, k = (q - a) / 2.4; s.visible = end && k > 0 && k < 1; s.position.set(-2.1 + hash(i + 3) * 4.2, 5.4 - k * 6, -0.9 + hash(i + 5) * 1.2); s.rotation.set(Math.sin(q * 5 + i) * 0.5, Math.sin(q * 4 + i * 2) * 0.6, i + q * 1.4); });
    bigReceipt.visible = end; if (end) { const k = pop(q, T0.end + 0.05, 0.35); bigReceipt.position.set(1.12, 1.03 - (1 - k) * 2.2, 0.9); bigReceipt.rotation.z = -0.05 + boil(8, 0.008) + 0.08 * Math.sin(seg(q, at("vo09", 3), at("vo09", 4)) * Math.PI * 2); }
    if (end) { const k = inOut(seg(t, T0.end, DUR)); view(0, 1.75, lerp(18.6, 17.4, k), 0, 1.02, 0); }
    else if (pay) { const k = inOut(seg(t, T0.pay, at("vo02", 6))); view(lerp(0, 0.1, k), lerp(1.7, 1.9, k), lerp(19.4, 16.2, k), lerp(0, 0.1, k), lerp(0.95, 0.72, k), 0); }
    else { const k = seg(t, 0, T0.pay); view(lerp(-0.5, 0.3, k), 1.7 + shake(at("vo01", 5)), lerp(20, 18.9, k), 0, 0.98, 0); }
  } else if (B.visible) {
    const c10 = at("vo04", 5), flip = at("vo04", 11) - 0.05, day = at("vo04", 14) - 0.42, six = at("vo05", 0), big = at("vo05", 5);
    const out = in2(seg(q, flip - 0.1, flip + 0.25));
    stack.forEach((m, i) => { const a = T0.price + i * 0.035, k = seg(q, a, a + 0.18), lift = i === 9 ? out3(seg(q, c10, c10 + 0.3)) : 0; m.visible = k > 0 && !(i === 9 ? out >= 1 : out >= 1); m.position.set(i === 9 ? 0 : 0, m.userData.y + (1 - in2(k)) * 3 + lift * 0.34 + (i === 9 ? out * 0.4 : -out * 2.6), i === 9 ? lift * 0.1 : 0); m.rotation.y = 0.32 + boil(i, 0.006); m.rotation.x = i === 9 ? out * 1.2 : 0; });
    const bk = out3(seg(q, flip + 0.12, flip + 0.55)); board.visible = bk > 0; board.position.set(0, 0.56, 0.2); board.rotation.x = -1.45 * (1 - bk); board.scale.setScalar(lerp(0.7, 0.9, bk)); board.rotation.z = boil(2, 0.003);
    const fillN = t < six ? Math.min(3, Math.floor((q - day) / 0.14) + 1) * (q >= day) : Math.round(lerp(3, HALF, inOut(seg(q, six + 0.05, big + 0.1))));
    cells.forEach(([x, y], i) => { const on = i < fillN, z = on ? 0.026 : 0.012; M4.makeScale(0.088, 0.056, z * 2); M4.setPosition(x, y, 0.07 + z); cellM.setMatrixAt(i, M4); cellM.setColorAt(i, on ? cLate : cBase); }); cellM.instanceMatrix.needsUpdate = cellM.instanceColor.needsUpdate = true;
    daySlips.forEach((s, i) => { const a = day + i * 0.14, k = out3(seg(q, a, a + 0.3)), gone = in2(seg(q, six - 0.1 + i * 0.05, six + 0.2 + i * 0.05)); s.visible = k > 0 && gone < 1; const [cx, cy] = cells[i]; s.position.set(lerp(cx, (i - 1) * 0.76, k) + gone * 3, lerp(cy + 0.5, 0.4 - i * 0.2, k) - gone * 0.5, 0.45 + k * 0.5 + i * 0.05); s.scale.setScalar(lerp(0.2, 1.4, k)); s.rotation.z = (i - 1) * -0.12 + gone; });
    const e = seg(t, T0.price, T0.tape); view(lerp(-0.25, 0.2, e), lerp(0.75, 0.5, e), lerp(12.4, 11.9, e), 0, 0.02, 0); L = [-5, 8, 10, 0, 0, 0, 5];
  } else {
    const two = t >= T0.tape, no = at("vo07", 0), bookQ = at("vo07", 13), slide = at("vo08", 6), hand = at("vo03", 20);
    const n = two ? 36 : seg(q, at("vo03", 14) - 0.35, at("vo03", 14) + 1.15) * 36;
    months.forEach((m, i) => { m.visible = i < n; }); years.forEach((g, i) => { g.visible = n >= i * 12 + 11; });
    tape.position.x = two ? -3 * U * inOut(seg(q, slide, slide + 1.15)) : 0; late.forEach((m, i) => { m.visible = two; const w = seg(q, at("vo08", 7) + 0.25 + i * 0.06, at("vo08", 7) + 0.65 + i * 0.06); m.position.y = TY + (i < 3 ? Math.sin(Math.PI * w) * 0.12 : 0); });
    // first visit: plan, tower, contract
    plan.visible = !two; if (!two) { const k = pop(q, T0.plan, 0.3), nf = lerp(0, 12, seg(q, at("vo03", 14) - 0.35, at("vo03", 14) + 1.15)); show(plan, k * lerp(1.12, 0.86, inOut(seg(q, at("vo03", 8) - 0.1, at("vo03", 9) + 0.2)))); plan.rotation.z = -0.03 + boil(1, 0.004); plan.position.x = lerp(-0.15, 0.44, inOut(seg(q, at("vo03", 8) - 0.1, at("vo03", 9) + 0.2))); mini.forEach((g, i) => { const w = seg(nf, i, i + 1); g.visible = w > 0; g.position.y = -0.525 + i * 0.0855 + (1 - w) * 0.3; }); }
    const dc = at("vo03", 9), dk = out3(seg(q, two ? T0.tape : dc - 0.1, two ? T0.tape + 0.3 : dc + 0.25)), hit = seg(q, no + 0.04, no + 0.6);
    paperDoc.visible = dk > 0 && hit < 1; paperDoc.position.set(lerp(-3, two ? -0.18 : -0.82, dk) - in2(hit) * 3.2, 0.96 + Math.sin(Math.PI * hit) * 0.7, 0.1); paperDoc.rotation.z = (two ? 0.03 : 0.05) + boil(3, 0.005) + hit * 3.4; paperDoc.scale.setScalar(two ? 0.96 : 0.86);
    const hk = two ? 1 : seg(q, at("vo03", 13), at("vo03", 14) + 0.3); hl.visible = hk > 0; hl.scale.x = Math.max(hk, 0.01) * 0.86; hl.position.x = -0.43 * (1 - hk);
    show(fDue, two ? 1 : pop(q, hand - 0.05)); show(fKeys, two ? pop(q, T0.tape + 0.1) : 0); show(fSigned, two ? pop(q, at("vo06", 8) - 0.05) : pop(q, at("vo03", 14) - 0.4)); show(fBooked, two ? pop(q, at("vo07", 11) - 0.05) : 0); fSigned.rotation.z = two ? Math.sin(seg(q, at("vo06", 8), at("vo06", 8) + 0.5) * 12) * 0.08 * (1 - seg(q, at("vo06", 8), at("vo06", 8) + 0.5)) : 0;
    // the ruling
    const cu = back(seg(q, no + 0.12, no + 0.5)), cd = in2(seg(q, slide - 0.35, slide)); court.visible = two && cu > 0 && cd < 1; court.scale.set(0.92, Math.max(0.92 * (cu - cd), 0.001), 0.92);
    const sw = seg(q, no - 0.3, no + 0.06), back2 = in2(seg(q, at("vo07", 3), at("vo07", 3) + 0.4)); gavel.visible = two && sw > 0 && back2 < 1; gavel.rotation.z = lerp(-1.5, 0.06, in2(sw)) - Math.abs(Math.sin(seg(q, no + 0.06, no + 0.5) * Math.PI)) * 0.28 - back2 * 1.8; gavel.position.set(1.0 + back2 * 1.8, 0.2, 0.7);
    const rk = pop(q, at("vo07", 9), 0.3), ru = in2(seg(q, slide - 0.25, slide + 0.1)); receiptD.visible = two && rk > 0 && ru < 1; receiptD.position.set(-0.1, 0.65 + (1 - rk) * 2.4 + ru * 3, 0.45); receiptD.rotation.z = -0.07 + boil(6, 0.006); receiptD.scale.setScalar(0.68);
    const gk = two ? pop(q, at("vo08", 1) - 0.05) * (1 - seg(q, slide, slide + 0.2)) : 0; gapBar.visible = gk > 0.01; gapBar.scale.x = Math.max(gk, 0.01); gapBar.position.y = TY + 0.235;
    // camera: wide, in on the start of the tape, then along it to the uncovered days
    if (!two) { const e = seg(t, T0.plan, T0.price); view(lerp(0.12, -0.1, e), 0.25, lerp(12.3, 11.9, e), 0, 0, 0); }
    else { const a = inOut(seg(t, at("vo08", 0) - 0.15, at("vo08", 2))), b = inOut(seg(t, slide + 0.1, slide + 1.0)), c = inOut(seg(t, at("vo08", 10), at("vo08", 11) + 0.6)); const cx = lerp(lerp(0, -0.45, a), 0.62, b) * (1 - c), z = lerp(lerp(12, 8.6, a), lerp(8.6, 12, c), b); const w = seg(t, no + 0.06, no + 0.45), sk = w > 0 && w < 1 ? Math.sin(w * 26) * 0.05 * (1 - w) : 0; view(cx, 0.12 + sk, z, cx, lerp(0, -0.02, a) + sk, 0); }
    L = [-3.5, 6, 9, 0, 0, 0, 3.4];
  }
  key.position.set(L[0] + L[3], L[1] + L[4], L[2] + L[5]); key.target.position.set(L[3], L[4], L[5]); const sc = key.shadow.camera; sc.left = sc.bottom = -L[6]; sc.right = sc.top = L[6]; sc.near = 0.5; sc.far = 45; sc.updateProjectionMatrix(); key.target.updateMatrixWorld();
  renderer.render(scene, cam);
}

const ready = (async () => {
  for (const [n, f] of [["ArchivoGL", "ArchivoBlack.woff2"], ["OutfitGL", "Outfit-SemiBold.ttf"]]) document.fonts.add(await new FontFace(n, `url(assets/fonts/${f})`).load());
  labels.forEach((f) => f()); [A, B, D].forEach((g) => (g.visible = true)); renderer.compile(scene, cam);
  const tl = gsap.timeline({ paused: true }), dr = { _t: 0, get t() { return this._t; }, set t(x) { this._t = x; draw(x); } };
  tl.to(dr, { t: DUR, duration: DUR, ease: "none" }, 0); draw(0);
  window.__stageDraw = draw; window.__timelines = window.__timelines || {}; window.__timelines["stage3d"] = tl;
})();
window.__stageReady = ready; window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {}; window.__hf.buildReady["stage3d"] = ready;
