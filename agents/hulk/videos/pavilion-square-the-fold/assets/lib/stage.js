// "The Fold": Pavilion Square's 118 m pool as a strip of paper. Everything is a pure function of t (seconds).
// 1 unit = 10 m. The pool strip starts at z = 0 (0 m) and runs towards -z. Lengths are to scale: 50, 105 and 118 m.
import * as T from "./three.module.min.js";
const DUR = 33.2, IMG = "assets/img/";
const INK = "#1d2023", CREAM = "#fbf6ea", RED = "#e4512b", MUST = "#efb136", TEAL = "#5fa8a0", KRAFT = "#b98a57", BRONZE = "#a9713f", CORAL = "#e4512b";
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, seg = (t, a, b) => clamp((t - a) / (b - a));
const inOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2), smooth = (k) => k * k * (3 - 2 * k), out3 = (k) => 1 - Math.pow(1 - k, 3), in2 = (k) => k * k, in3 = (k) => k * k * k;
const back = (k, s = 1.9) => { const x = k - 1; return k <= 0 ? 0 : 1 + (s + 1) * x * x * x + s * x * x; };
const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let r = Math.imul(a ^ (a >>> 15), 1 | a); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; };
const q12 = (t) => Math.floor(t * 12 + 1e-6) / 12; // cut-outs hold twelve poses a second, like stop-motion
function mono(keys) { // smooth curve through [t, v] that never overshoots
  const n = keys.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((keys[i + 1][1] - keys[i][1]) / (keys[i + 1][0] - keys[i][0]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]));
  return (t) => { if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[n - 1][0]) return keys[n - 1][1]; let i = 0; while (t > keys[i + 1][0]) i++; const h = keys[i + 1][0] - keys[i][0], s = (t - keys[i][0]) / h, a = s * s, b = a * s;
    return (2 * b - 3 * a + 1) * keys[i][1] + (b - 2 * a + s) * h * m[i] + (-2 * b + 3 * a) * keys[i + 1][1] + (b - a) * h * m[i + 1]; };
}
const canvas = document.getElementById("s3d");
const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setSize(1080, 1920, false); renderer.setClearColor(0, 0); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(); scene.fog = new T.Fog("#e06a45", 40, 150);
const cam = new T.PerspectiveCamera(36, 1080 / 1920, 0.4, 400);
scene.add(new T.HemisphereLight("#ffffff", "#e8dcc8", 2.0));
const key = new T.DirectionalLight("#fff4de", 1.75); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0008; key.shadow.normalBias = 0.02; key.shadow.radius = 3; scene.add(key, key.target);

const loader = new T.TextureLoader(); const tex = {};
const load = async (n, rep) => { const t = await loader.loadAsync(IMG + n + ".webp"); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; tex[n] = t; };
const NAMES = ["sw_body", "sw_arm", "sw_leg", "keeper", "ball", "walker", "walk_leg", "mall", "podium", "bridge", "car_a", "car_b", "car_c", "tw_long", "tw_short", "bld0", "bld1", "bld2", "bld3", "bld4", "bld5", "olympic", "pitch", "water", "water_back"];
const PAPERS = ["p_cream", "p_kraft", "p_ink", "p_red", "p_mustard", "p_teal", "p_blue", "p_forest", "p_leaf", "p_sky"];

const add = (p, m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); p.add(m); return m; };
const sh = (m, c = true, r = true) => { m.castShadow = c; m.receiveShadow = r; return m; };
const mats = {}; // craft paper: one print per colour, repeated by world size
const std = (o) => new T.MeshStandardMaterial({ roughness: 1, metalness: 0, ...o });
const paper = (n, u = 1, v = 1) => (mats[n + u + "/" + v] ??= (() => { const t = tex["p_" + n].clone(); t.repeat.set(u, v); t.needsUpdate = true; return std({ map: t }); })());
const flat = (c) => (mats[c] ??= std({ color: c }));
const box = (w, h, d, m) => sh(new T.Mesh(new T.BoxGeometry(w, h, d), typeof m === "string" ? flat(m) : m));
const poly = (pts) => { const s = new T.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
const card = (shape, m, depth = 0.02) => sh(new T.Mesh(new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 20 }), [typeof m === "string" ? flat(m) : m, flat(CREAM)]));
const disc = (r, n = 26, seed = 3, j = 0.02) => { const q = rng(seed); return poly(Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, k = r * (1 + (q() - 0.5) * 2 * j); return [Math.cos(a) * k, Math.sin(a) * k]; })); };
// a printed cut-out standing in the XY plane. ax, ay: the point (in drawing px) that sits on the origin. pad: the white edge added in print.py
function sprite(n, s, ax, ay, pad = 14) {
  const i = tex[n].image, w = i.width * s, h = i.height * s, g = new T.PlaneGeometry(w, h); g.translate(w / 2 - (ax + pad) * s, -h / 2 + (ay + pad) * s, 0);
  const m = sh(new T.Mesh(g, std({ map: tex[n], alphaTest: 0.5, side: T.DoubleSide })), true, false); m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: tex[n], alphaTest: 0.5 }); return m;
}
// a torn paper label with Anton lettering
function label(lines, { bg = CREAM, ink = INK, px = 120, w = null, seed = 1 } = {}) {
  const c = document.createElement("canvas"), g = c.getContext("2d"); g.font = `${px}px Anton`; const W = Math.ceil(w ?? Math.max(...lines.map((l) => g.measureText(l).width)) + px * 0.7), H = Math.ceil(lines.length * px * 1.16 + px * 0.42); c.width = W; c.height = H;
  const r = rng(seed); g.beginPath(); for (let x = 0; x <= W; x += 22) g.lineTo(x, r() * 7); for (let y = 0; y <= H; y += 40) g.lineTo(W - r() * 4, y); for (let x = W; x >= 0; x -= 22) g.lineTo(x, H - r() * 7); g.closePath(); g.fillStyle = bg; g.fill();
  g.font = `${px}px Anton`; g.fillStyle = ink; g.textAlign = "center"; g.textBaseline = "alphabetic"; lines.forEach((l, i) => g.fillText(l, W / 2, px * 1.12 + i * px * 1.16));
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return { t, W, H };
}
const tag = (lines, height, o) => { const { t, W, H } = label(lines, o); const m = sh(new T.Mesh(new T.PlaneGeometry((height * W) / H, height), std({ map: t, alphaTest: 0.4 }))); m.userData.w = (height * W) / H; return m; };

const ready = (async () => {
  await Promise.all([...NAMES.map((n) => load(n)), ...PAPERS.map((n) => load(n, true)), document.fonts.load("100px Anton")]);

  // ---------- the pitch, everything that gets pulled away ----------
  const P = new T.Group(); scene.add(P); const flatUp = (m) => { m.rotation.x = -Math.PI / 2; return m; };
  add(P, flatUp(sh(new T.Mesh(new T.PlaneGeometry(17, 26), paper("forest", 3, 2.6)), true, true)), 0, -0.012, -6);
  const PW = 6.8 + 380 / 140, PH = 10.5 + 380 / 140; add(P, flatUp(sh(new T.Mesh(new T.PlaneGeometry(PW, PH), std({ map: tex.pitch })), false)), 0, 0, -5.25);
  const stand = (x, z, ry, len, s) => { // a paper stand full of paper people
    const c = document.createElement("canvas"); c.width = 2048; c.height = 512; const g = c.getContext("2d"), r = rng(s); g.fillStyle = "#23262a"; g.fillRect(0, 0, 2048, 512);
    for (let y = 0; y < 7; y++) { g.fillStyle = y % 2 ? "#3a3d40" : "#2c2f33"; g.fillRect(0, y * 73, 2048, 73); for (let i = 0; i < 40; i++) { if (r() < 0.07) continue; const X = i * 52 + (y % 2) * 26 + r() * 8, Y = y * 73 + 30; g.fillStyle = [RED, MUST, CREAM, TEAL, "#3b6fb5", "#8d8a83"][Math.floor(r() * 6)]; g.beginPath(); g.ellipse(X, Y + 30, 21, 20, 0, Math.PI, 0); g.fill(); g.fillStyle = ["#b5764a", "#8a5a3c", "#d9a071", "#efe5cf"][Math.floor(r() * 4)]; g.beginPath(); g.arc(X, Y, 13, 0, 7); g.fill(); } }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const g3 = new T.Group(); g3.position.set(x, 0, z); g3.rotation.y = ry; P.add(g3);
    const m = sh(new T.Mesh(new T.PlaneGeometry(len, 2.4), std({ map: t }))); m.rotation.x = -0.95; add(g3, m, 0, 0.75, -0.9); const f = add(g3, box(len, 0.34, 0.06, paper("mustard", 2, 0.1)), 0, 0.12, 0.12); f.castShadow = true; return g3; };
  stand(0, -13.3, 0, 13, 3); stand(-5.35, -5.6, Math.PI / 2, 13, 4); stand(5.35, -5.6, -Math.PI / 2, 13, 5);
  const crowd = []; // goals: drawn 1.7 times too big so they read
  const goal = (z, s) => { const g = new T.Group(); g.position.z = z; P.add(g); const p = (w, h, d, x, y, Z) => add(g, box(w, h, d, CREAM), x, y, Z * s); p(0.045, 0.54, 0.045, -0.64, 0.27, 0); p(0.045, 0.54, 0.045, 0.64, 0.27, 0); p(1.33, 0.045, 0.045, 0, 0.54, 0); p(0.03, 0.4, 0.03, -0.64, 0.2, -0.42); p(0.03, 0.4, 0.03, 0.64, 0.2, -0.42);
    const c = document.createElement("canvas"); c.width = c.height = 256; const k = c.getContext("2d"); k.strokeStyle = "#ffffff"; k.lineWidth = 5; for (let i = 0; i <= 256; i += 28) { k.beginPath(); k.moveTo(i, 0); k.lineTo(i, 256); k.moveTo(0, i); k.lineTo(256, i); k.stroke(); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8;
    const net = std({ map: t, alphaTest: 0.35, side: T.DoubleSide }); const hinge = [-1, 1].map((q) => { const h = new T.Group(); h.position.set(0.64 * q, 0, -0.42 * s); g.add(h); const m = new T.Mesh(new T.PlaneGeometry(0.64, 0.46), net); m.position.set(-0.32 * q, 0.23, 0); m.castShadow = true; h.add(m); return h; });
    const top = add(g, new T.Mesh(new T.PlaneGeometry(1.28, 0.44), net), 0, 0.5, -0.21 * s); top.rotation.x = -Math.PI / 2 + 0.2 * s; return { g, hinge }; };
  const nearGoal = goal(0.06, -1).g, net = goal(-10.5, 1).hinge;
  const olympic = new T.Group(); P.add(olympic); const oly = flatUp(sh(new T.Mesh(new T.PlaneGeometry(2.5 + 6 / 14, 5 + 6 / 14), std({ map: tex.olympic })))); oly.position.y = 0.03; olympic.add(oly); olympic.position.set(-1.9, 0, -2.5);
  const lay = (m, x, y, z, ry = 0) => { const g = new T.Group(); m.rotation.x = -Math.PI / 2; g.add(m); g.rotation.y = ry; return add(P, g, x, y, z); };
  const tag50 = lay(tag(["50 M", "OLYMPIC POOL"], 0.82, { px: 110, bg: CREAM, seed: 4 }), -1.6, 0.06, -5.62, 0.03), tag105 = lay(tag(["105 M", "FOOTBALL PITCH"], 0.95, { px: 110, bg: CREAM, seed: 6 }), 2.25, 0.06, -11.1, -0.04);
  const line105 = add(P, box(3.4, 0.012, 0.07, RED), 1.95, 0.03, -10.5), line50 = add(P, box(2.5 + 0.5, 0.012, 0.07, RED), -1.9, 0.07, -5.0);
  const keeper = sprite("keeper", 0.00072, 380, 1000); P.add(keeper);
  const football = sprite("ball", 0.0006, 200, 200); P.add(football);

  // ---------- the pool strip ----------
  const LEN = 11.8, HW = 0.3, ZC = -LEN / 2, ZA = -1.97, ZB = -LEN + 1.97, pool = new T.Group(); scene.add(pool);
  const wm = { f: std({ map: tex.water }), b: std({ map: tex.water_back }) };
  const sheet = (pts, up, dy) => { const g = new T.BufferGeometry(), v = [], u = [], ix = []; pts.forEach(([x, z]) => { v.push(x, dy, z); u.push((x + HW) / (2 * HW), -z / LEN); }); for (let i = 1; i < pts.length - 1; i++) ix.push(...(up ? [0, i, i + 1] : [0, i + 1, i])); g.setAttribute("position", new T.Float32BufferAttribute(v, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals(); return g; };
  const two = (pts) => { const a = new T.Vector2(...pts[0]), b = new T.Vector2(...pts[1]), c = new T.Vector2(...pts[2]); const ccw = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x) < 0; const p = ccw ? pts : [...pts].reverse(); const g = new T.Group(); g.add(sh(new T.Mesh(sheet(p, true, 0.004), wm.f)), sh(new T.Mesh(sheet(p, false, -0.004), wm.b))); return g; };
  const unroll = sh(new T.Mesh((() => { const n = 236, g = new T.BufferGeometry(), v = [], u = [], ix = []; for (let i = 0; i <= n; i++) { const z = (-LEN * i) / n; v.push(-HW, 0, z, HW, 0, z); u.push(0, i / n, 1, i / n); if (i < n) { const a = i * 2; ix.push(a, a + 1, a + 3, a, a + 3, a + 2); } } g.setAttribute("position", new T.Float32BufferAttribute(v, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals(); return g; })(), wm.f)); unroll.frustumCulled = false; pool.add(unroll);
  const pieces = new T.Group(); pool.add(pieces); pieces.add(two([[HW, ZA - HW], [-HW, ZA + HW], [-HW, ZB - HW], [HW, ZB + HW]]));
  const hingeAt = (z0, pts, axis) => { const h = new T.Group(); h.position.set(0, 0, z0); const g = two(pts); g.position.z = -z0; h.add(g); h.userData.axis = new T.Vector3(...axis).normalize(); pieces.add(h); return h; };
  const endA = hingeAt(ZA, [[HW, ZA - HW], [-HW, ZA + HW], [-HW, 0], [HW, 0]], [-1, 0, 1]), endB = hingeAt(ZB, [[HW, ZB + HW], [-HW, ZB - HW], [-HW, -LEN], [HW, -LEN]], [1, 0, 1]);
  const spiral = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); g.fillStyle = "#2f86cf"; g.fillRect(0, 0, 256, 256); g.strokeStyle = CREAM; g.lineWidth = 7; g.beginPath(); for (let a = 0; a < 38; a += 0.1) g.lineTo(128 + Math.cos(a) * a * 3.3, 128 + Math.sin(a) * a * 3.3); g.stroke(); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return std({ map: t }); })();
  const rollTex = tex.water_back.clone(); rollTex.wrapS = rollTex.wrapT = T.RepeatWrapping; rollTex.rotation = Math.PI / 2; rollTex.repeat.set(1, 0.16); rollTex.needsUpdate = true;
  const roll = sh(new T.Mesh(new T.CylinderGeometry(1, 1, 0.62, 40, 1), [std({ map: rollTex }), spiral, spiral])); const rollG = new T.Group(); roll.rotation.z = Math.PI / 2; rollG.add(roll); pool.add(rollG);

  // ---------- the swimmer ----------
  const SS = 0.00094; const swimmer = new T.Group(); scene.add(swimmer);
  const swBody = sprite("sw_body", SS, 300, 640); const swim = new T.Group(); swimmer.add(swim); // lies on its front, head towards -z
  swim.add(swBody); const px = (x, y) => [(x - 300) * SS, (640 - y) * SS];
  const arms = [184, 416].map((x) => { const g = new T.Group(), [X, Y] = px(x, 262); g.position.set(X, Y, 0.012); g.add(sprite("sw_arm", SS * 0.94, 80, 425)); swim.add(g); return g; });
  const legs = [250, 350].map((x) => { const g = new T.Group(), [X, Y] = px(x, 622); g.position.set(X, Y, -0.012); g.add(sprite("sw_leg", SS * 0.92, 82, 22)); swim.add(g); return g; });
  const splash = Array.from({ length: 22 }, (_, i) => { const r = rng(50 + i), m = card(disc(0.04 + r() * 0.075, 9, i, 0.22), ["#8fd0f2", CREAM, "#58a9e2"][i % 3], 0.01); scene.add(m); m.userData = { a: r() * 6.28, v: 0.5 + r() * 1.0, u: 1.2 + r() * 1.5, s: r() * 6 }; return m; });
  const wake = Array.from({ length: 8 }, (_, i) => { const s = new T.Shape(); s.absarc(0, 0, 0.17, 0.35, 1.3, false); s.absarc(0, 0, 0.14, 1.3, 0.35, true); s.closePath(); const m = flatUp(sh(new T.Mesh(new T.ShapeGeometry(s), std({ color: CREAM, side: T.DoubleSide })), false, false)); scene.add(m); return m; });

  // ---------- the tower and the city, 67 floors below ----------
  const C = new T.Group(); scene.add(C); const X0 = -0.875, G = -24; // tower centre in x; street level
  const facade = (n) => std({ map: tex[n] });
  { const [l, s, r] = [facade("tw_long"), facade("tw_short"), paper("kraft")]; add(C, sh(new T.Mesh(new T.BoxGeometry(2.1, 23.6, 8.3), [l, l, r, r, s, s])), X0, -0.4 - 11.8, ZC); }
  { const pm = std({ map: tex.podium.clone() }); pm.map.wrapS = pm.map.wrapT = T.RepeatWrapping; pm.map.repeat.set(3, 0.72); pm.map.needsUpdate = true; add(C, sh(new T.Mesh(new T.BoxGeometry(3.6, 4.3, 10.4), pm)), X0 - 0.3, G + 2.15, ZC); } add(C, box(3.7, 0.12, 10.5, paper("leaf")), X0 - 0.3, G + 4.36, ZC);
  const rr = (w, h, r) => { const s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
  const slab = (w, d, r, h, m, x, y, z) => { const e = sh(new T.Mesh(new T.ExtrudeGeometry(rr(w, d, r), { depth: h, bevelEnabled: false }), m)); e.rotation.x = -Math.PI / 2; return add(C, e, x, y, z); };
  slab(2.5, 8.66, 0.22, 0.34, [paper("cream"), flat("#d3a36c")], X0, -0.4, ZC); const deck = std({ map: (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 256; const g = c.getContext("2d"); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? "#a5713f" : "#b67f4a"; g.fillRect(0, i * 16, 256, 16); g.fillStyle = "#7d5129"; g.fillRect(0, i * 16, 256, 2); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1, 1.4); t.anisotropy = 8; return t; })() });
  slab(2.36, 8.5, 0.18, 0.02, [deck, deck], X0, -0.06, ZC);
  const finTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); g.fillStyle = "#7b4f2a"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#d0a06a"; for (let i = 0; i < 9; i++) g.fillRect(i * 29, 0, 15, 256); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return std({ map: t }); })();
  const F = new T.Group(); C.add(F); for (const s of [-1, 1]) { add(F, sh(new T.Mesh(new T.BoxGeometry(0.72, 1.25, 1.0), [finTex, finTex, paper("cream"), finTex, finTex, finTex])), X0 - 0.66, 0.585, ZC + s * 2.35); }
  const roofBits = [add(F, box(0.3, 0.42, 3.7, paper("cream")), X0 - 0.85, 0.75, ZC), add(F, box(0.62, 0.05, 3.7, "#d3a36c"), X0 - 0.7, 0.98, ZC)];
  const lounger = (x, z, c) => { const g = new T.Group(); add(g, box(0.3, 0.025, 0.11, CREAM), 0, 0.06, 0); const b = add(g, box(0.13, 0.025, 0.11, c), -0.19, 0.1, 0); b.rotation.z = -0.8; add(F, g, x, -0.04, z); };
  for (let i = 0; i < 8; i++) lounger(X0 + 0.2, ZC - 1.5 + i * 0.42, i % 2 ? RED : MUST);
  const parasol = (x, z, c) => { const g = new T.Group(); add(g, box(0.02, 0.36, 0.02, CREAM), 0, 0.18, 0); const k = add(g, sh(new T.Mesh(new T.ConeGeometry(0.27, 0.12, 8), flat(c))), 0, 0.4, 0); add(F, g, x, -0.04, z); return k; };
  parasol(X0 - 0.1, ZC + 3.2, RED); parasol(X0 - 0.55, ZC + 3.3, MUST); parasol(X0 - 0.1, ZC - 3.2, MUST); parasol(X0 - 0.55, ZC - 3.3, RED);
  const edge = new T.Group(); C.add(edge); const glass = std({ color: "#9fd6ea" }); add(edge, box(0.03, 0.14, 8.3, glass), 0.34, 0.02, ZC); add(edge, box(2.1, 0.14, 0.03, glass), X0 + 0.1, 0.02, ZC + 4.28); add(edge, box(2.1, 0.14, 0.03, glass), X0 + 0.1, 0.02, ZC - 4.28);
  const sides = [["1", 0.02, ZC + 3.6 + 0.35, -0.9], ["2", 0.02, ZC, 0.0], ["3", 0.02, ZC - 3.95, -0.9]].map(([n, y, z, x], i) => { const m = tag([n], 0.8, { px: 150, bg: MUST, w: 160, seed: 20 + i }); C.add(m); m.position.set(x, 0.55, z); return m; });
  const city = [];
  { // the ground: kraft blocks, ink roads
    const c = document.createElement("canvas"); c.width = c.height = 2048; const g = c.getContext("2d"), r = rng(8); g.fillStyle = "#34373b"; g.fillRect(0, 0, 2048, 2048); for (let x = 0; x < 16; x++) for (let y = 0; y < 16; y++) { g.fillStyle = ["#c79a66", "#b98a57", "#d5ad7c", "#8fae5e", "#c79a66"][Math.floor(r() * 5)]; g.fillRect(x * 128 + 12, y * 128 + 12, 104, 104); }
    g.strokeStyle = CREAM; g.lineWidth = 3; g.setLineDash([14, 12]); for (let i = 0; i <= 16; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 2048); g.moveTo(0, i * 128); g.lineTo(2048, i * 128); g.stroke(); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(2, 2); add(C, flatUp(sh(new T.Mesh(new T.PlaneGeometry(220, 220), std({ map: t })), false)), X0, G, ZC); }
  { const r = rng(21), roofs = [paper("cream"), flat("#cfc9bb"), flat("#a7a298"), paper("kraft")];
    const tower = (x, z, w, d, h) => { const k = Math.floor(r() * 6), m = std({ map: tex["bld" + k].clone() }); m.map.wrapS = m.map.wrapT = T.RepeatWrapping; m.map.repeat.set(Math.max(1, Math.round(w / 2.6)), Math.max(0.35, h / 13)); m.map.needsUpdate = true; m.emissive.set("#fff2dc"); m.emissiveMap = m.map; m.emissiveIntensity = 0.22; const f = roofs[Math.floor(r() * 4)]; const b = new T.Group(); b.position.set(x, G, z); C.add(b); add(b, sh(new T.Mesh(new T.BoxGeometry(w, h, d), [m, m, f, f, m, m])), 0, h / 2, 0); if (r() > 0.45) add(b, box(w * 0.35, 0.5, d * 0.35, f), 0, h + 0.25, 0); b.userData = { u: (x - X0) * 0.76 + (z - ZC) * 0.65 }; city.push(b); return b; };
    const cell = 6.9; for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) { if (Math.abs(i) < 1 && Math.abs(j) < 1) continue; const n = Math.abs(i) + Math.abs(j) < 4 ? 1 : 1 + Math.floor(r() * 1.7); for (let k = 0; k < n; k++) { const x = X0 + i * cell + (r() - 0.5) * 3, z = ZC + j * cell + (r() - 0.5) * 3, dist = Math.hypot(i, j); if (Math.abs(x - X0) < 4.2 && Math.abs(z - ZC) < 7.4) continue; const near = dist < 2.6; tower(x, z, 1.6 + r() * 1.6, 1.6 + r() * 1.8, near ? 2.5 + r() * 6 : 4 + r() * r() * 15); } }
    [[27, -15.2, 27.5, 2.4], [36, -20.5, 30, 2.6], [30, 1.9, 25.5, 2.6], [27, 5.4, 29, 2.4], [44, -13, 23, 3], [46, 1, 22, 3]].forEach(([x, z, h, w]) => tower(x, z, w, w, h)); for (let i = 0; i < 30; i++) tower(13 + (i % 6) * 6.2 + r() * 3, -24 + Math.floor(i / 6) * 7.4 + r() * 4, 1.8 + r() * 1.4, 1.8 + r() * 1.4, 7 + r() * 9); }
  const sun = sh(new T.Mesh(new T.CircleGeometry(15, 64), new T.MeshBasicMaterial({ map: tex.p_cream, fog: false, color: "#fff3d6" })), false, false); scene.add(sun);

  // ---------- the street: podium, bridge, mall ----------
  const B = new T.Group(); scene.add(B); B.position.set(0, 0, 400);
  { const r = rng(4); for (let i = 0; i < 9; i++) { const k = i % 6, h = 3.6 + r() * 4, m = new T.Mesh(new T.PlaneGeometry(1.0, h), std({ map: tex["bld" + k] })); add(B, m, -3.4 + i * 0.85, h / 2 - 0.9, -4 - (i % 3) * 0.3); }
    for (let i = 0; i < 9; i++) { const g = new T.Group(); add(g, box(0.05, 0.5, 0.04, "#7a5230"), 0, 0.25, 0); add(g, card(disc(0.34, 15, i + 3, 0.07), i % 2 ? paper("leaf") : paper("forest"), 0.03), 0, 0.72, 0); add(B, g, -2.6 + i * 0.62, 0, -2.4 + (i % 2) * 0.2); } }
  add(B, flatUp(sh(new T.Mesh(new T.PlaneGeometry(14, 5.2), paper("ink", 2, 1)), false)), 0, 0, 0.2); for (let i = -6; i <= 6; i++) add(B, box(0.42, 0.012, 0.05, CREAM), i * 0.9, 0.008, 0.25).castShadow = false;
  add(B, box(14, 0.09, 0.8, paper("cream", 2, 0.1)), 0, 0.03, -1.75); add(B, box(14, 0.09, 1.6, paper("kraft", 2, 0.2)), 0, 0.03, 2.35);
  const slabM = (n, w, h, d, x, y, z, side) => add(B, sh(new T.Mesh(new T.BoxGeometry(w, h, d), [side, side, side, side, std({ map: tex[n] }), side])), x, y, z);
  slabM("podium", 2.9, 4.83, 0.5, -2.72, 2.42, -0.84, flat("#cfe0e0")); slabM("podium", 2.9, 4.83, 0.5, -2.72, 7.25, -0.84, flat("#cfe0e0")); slabM("mall", 3.3, 4.95, 0.5, 2.9, 2.48, -0.84, flat("#6b4526"));
  const sign = add(B, tag(["PAVILION KL"], 0.42, { px: 130, bg: MUST, seed: 33 }), 2.0, 3.38, -0.56);
  const span = new T.Group(); B.add(span); add(span, new T.Mesh(new T.PlaneGeometry(4.4, 0.95), std({ color: "#f7d98d" })), 0, 0.62, -0.2).receiveShadow = true; add(span, sprite("bridge", 0.0031, 750, 400, 14), 0, 0, -0.14); add(span, box(4.62, 0.17, 0.42, paper("cream", 1, 0.06)), 0, 0.1, 0.1); add(span, box(4.62, 0.06, 0.02, BRONZE), 0, 0.09, 0.32); add(span, box(4.62, 0.12, 0.42, paper("cream", 1, 0.06)), 0, 1.2, 0.1);
  const walker = new T.Group(); B.add(walker); const WS = 0.00106; const wl = [272, 368].map((x) => { const g = new T.Group(); g.position.set((x - 320) * WS, 0.235, -0.006); g.add(sprite("walk_leg", WS * 0.95, 66, 16)); walker.add(g); return g; }); const wb = sprite("walker", WS, 320, 780); wb.position.y = 0.2; walker.add(wb);
  const cars = ["car_a", "car_b", "car_c"].map((n, i) => { const m = sprite(n, 0.0021, 223, 198); B.add(m); return m; });

  // ---------- timing ----------
  // how much pool is unrolled, in metres. t runs below 0 so the last second of the film flows into the first
  const metres = mono([[-1.3, 6], [0, 17], [2.2, 34], [3.8, 50], [5.6, 76], [7.02, 105], [7.45, 107.5], [8.05, 109.5], [9.05, 118]]);
  const swimAt = mono([[-0.6, -13], [0, -1.5], [0.42, 4], [2.2, 17], [3.8, 36], [5.6, 60], [7.0, 84], [8.6, 101], [9.6, 104], [12.2, 88], [15, 66], [18.2, 56], [21, 50]]);
  // camera: t, target x y z, distance, elevation, azimuth (degrees), lens
  const SH = {
    hook: [[-1.4, 0.06, 0.5, -0.7, 5.6, 27, 13, 36], [0, 0.04, 0.56, -1.05, 4.9, 25, 13, 36], [2.3, 0, 0.34, -2.8, 5.3, 27, 14, 36], [3.8, -1.2, 0.0, -4.5, 8.5, 42, 4, 36], [4.9, -0.6, 0.0, -6.0, 7.8, 38, 0, 36], [6.1, -0.15, 0.12, -9.6, 5.6, 22, -9, 36], [7.0, -0.3, 0.12, -10.35, 5.3, 19, -9, 36], [8.0, -0.15, 0.1, -10.8, 5.4, 22, -7, 36], [9.05, 0.05, 0, -7.8, 31, 89.9, 0, 36], [11.1, 0.05, 0, -7.7, 30.4, 89.9, 0, 36], [12.3, 0, 0, -6.4, 29, 89.9, 0, 36], [13.9, -0.7, -2.6, ZC, 39, 27, 40, 36], [14.9, -0.7, -2.2, ZC, 38, 27, 38, 36], [15.9, -0.8, 0.6, ZC, 25, 38, 36, 36], [17.3, -0.85, 0.7, ZC, 22, 41, 34, 36], [18.5, -0.85, 0.6, ZC, 20, 40, 38, 36]],
    edge: [[18.5, 0.6, 0.1, -6.1, 2.5, 19, -86, 46], [21.0, 0.6, 0.16, -5.9, 2.15, 15.5, -93, 46]],
    fall: [[20.72, 0.4, -0.6, -5.4, 11, 12, 62, 40], [21.24, 0.2, -23, -5.4, 11, 4, 66, 40]],
    street: [[21.24, -0.9, 6.6, 0, 9.4, 2, 0, 36], [21.85, -0.85, 2.7, 0, 9.2, 3, 0, 36], [22.6, -0.6, 2.62, 0, 8.4, 3, 0, 36], [24.35, 1.66, 2.66, 0, 8.0, 3, 0, 36]],
    tower: [[24.4, 3.6, -7.4, -8.4, 62, 9, 58, 36], [26.0, 3.7, -6.8, -8.5, 62, 10, 53, 36], [30.0, 3.8, -6.2, -8.6, 59, 12, 46, 36]] };
  const shotAt = (t) => (t < 18.5 ? "hook" : t < 20.78 ? "edge" : t < 21.24 ? "fall" : t < 24.52 ? "street" : t < 30.3 ? "tower" : "hook");
  const curves = Object.fromEntries(Object.entries(SH).map(([k, v]) => [k, [1, 2, 3, 4, 5, 6, 7].map((i) => mono(v.map((r) => [r[0], r[i]])))]));
  const skies = ["mustard", "red", "teal"].map((n) => [n, document.getElementById("sky-" + n)]), FOG = { mustard: new T.Color(MUST), red: new T.Color(CORAL), teal: new T.Color(TEAL) }; const V = new T.Vector3(), rad = Math.PI / 180;

  function draw(T0) {
    const s = shotAt(T0), t = s === "hook" && T0 > 30 ? T0 - DUR : T0, k = q12(t); // k: stop-motion clock
    const [tx, ty, tz, d, el, az, fov] = curves[s].map((f) => f(t)); cam.fov = fov; cam.updateProjectionMatrix();
    const o = s === "street" ? 400 : 0; const shake = seg(t, 7.02, 7.06) * (1 - seg(t, 7.06, 7.4)) * 0.05 + seg(t, 9.03, 9.06) * (1 - seg(t, 9.06, 9.35)) * 0.12;
    V.set(tx + Math.sin(t * 91) * shake, ty + Math.cos(t * 77) * shake, tz + o); cam.position.set(V.x + d * Math.sin(az * rad) * Math.cos(el * rad), V.y + d * Math.sin(el * rad), V.z + d * Math.cos(az * rad) * Math.cos(el * rad)); cam.lookAt(V);
    const early = s === "hook" && t < 12.35; P.visible = early; nearGoal.visible = t > 8.3; B.visible = s === "street"; C.visible = s !== "street" && !(s === "hook" && t < 11.2); pool.visible = swimmer.visible = s !== "street"; sun.visible = s === "edge" || s === "tower";
    const sky = s === "street" ? "teal" : s === "hook" && t > 8.6 ? "red" : "mustard"; scene.fog.color.copy(FOG[sky]); skies.forEach(([n, e]) => { if (e) e.style.opacity = n === sky ? 1 : 0; }); roofBits.forEach((m) => (m.visible = s !== "edge")); city.forEach((b) => { const u = b.userData.u; b.scale.y = s === "tower" && u > 5 ? 0.42 : 1; b.visible = !(s === "tower" && u > 36); });
    // light follows the set
    const [lx, lz, R] = s === "street" ? [0, 400, 7] : early && t < 11.2 && t > -2 ? (t < 8.4 ? [0, tz, 6] : [0, -6, 13]) : s === "tower" || s === "fall" ? [0, -6, 26] : [-0.8, -5.9, t > 11.2 && t < 15 ? 14 : 9];
    key.target.position.set(lx, s === "tower" ? -12 : 0, lz); key.position.set(lx + (s === "street" ? -5 : 9), (s === "tower" ? -12 : 0) + 22, lz + (s === "street" ? 14 : 9)); const sc = key.shadow.camera; sc.left = -R; sc.right = R; sc.top = R; sc.bottom = -R; sc.near = 1; sc.far = 70; sc.updateProjectionMatrix();
    if (s === "edge") sun.position.set(104, -13, -8.5), sun.rotation.set(0, -Math.PI / 2, 0), sun.scale.setScalar(1); else sun.position.set(-96, 6, -110), sun.rotation.set(0, 0.78, 0), sun.scale.setScalar(1.15);

    // the pitch is whipped away like a tablecloth
    const pull = in3(seg(t, 11.4, 12.2)); P.position.set(-40 * pull, 2.2 * pull, 3 * pull); P.rotation.set(0, 0.25 * pull, -0.16 * pull);
    F.scale.y = s === "hook" ? Math.max(0.001, back(seg(k, 12.05, 12.5), 1.6)) : 1; F.visible = F.scale.y > 0.002;
    // the strip and its roll
    const L = metres(s === "hook" ? t : 99), Z = -L / 10, done = L >= 117.95; unroll.visible = !done; pieces.visible = done; unroll.geometry.setDrawRange(0, Math.max(0, Math.floor(L * 2)) * 6);
    const rr0 = Math.sqrt(0.0105 + 0.0011 * Math.max(0, 118 - L)); rollG.visible = !done; rollG.position.set(0, rr0 + 0.01, Z); roll.scale.set(rr0, 1, rr0); rollG.rotation.x = Z / rr0 * 0.9;
    pool.position.set(0, 0.022, 0); const wob = s === "hook" && t > 12.2 && t < 16.3 ? Math.sin(k * 5) * 0.05 : 0;
    const fold = (a) => { const f = seg(k, a, a + 0.6); return s === "hook" ? (t < 0 ? 0 : inOut(f)) : 1; }, fA = fold(16.2), fB = fold(16.8);
    endA.setRotationFromAxisAngle(endA.userData.axis, fA * Math.PI + wob * (1 - fA)); endA.position.y = 0.012 * fA; endB.setRotationFromAxisAngle(endB.userData.axis, fB * Math.PI - wob * (1 - fB)); endB.position.y = 0.012 * fB;
    edge.visible = s !== "hook" || t > 17.45; const pop = s === "hook" ? back(seg(k, 17.45, 17.8)) : 1; edge.scale.set(1, Math.max(0.01, pop), 1);
    sides.forEach((m, i) => { const a = 17.18 + i * 0.24, b = s === "hook" ? back(seg(k, a, a + 0.25)) : 0; m.visible = b > 0.01; m.scale.setScalar(Math.max(b, 0.01)); m.quaternion.copy(cam.quaternion); });

    // olympic pool, tags, net, keeper, ball
    const drop = (g, a, h = 1.6) => { const b = s === "hook" && t > -0.5 ? seg(k, a, a + 0.3) : 0; g.visible = b > 0; return (1 - out3(b)) * h; };
    olympic.position.y = drop(olympic, 2.5, 2.2); olympic.rotation.z = (1 - seg(k, 2.5, 2.85)) * 0.35; tag50.position.y = 0.06 + drop(tag50, k > 6 ? 9.15 : 3.72, 1.2); if (k > 5.0 && k < 9.15) tag50.visible = false; line50.visible = k > 3.7; tag105.position.y = 0.06 + drop(tag105, 8.45, 1.5); line105.visible = k > 8.3;
    const burst = k < 7.04 ? 0 : back(seg(k, 7.04, 7.3), 3) * 1.9; net[0].rotation.y = burst; net[1].rotation.y = -burst;
    const j = seg(k, 6.62, 7.12), jump = Math.sin(j * Math.PI); keeper.position.set(-0.02 - 0.72 * smooth(j), 0.02 + 0.34 * jump, -10.36); keeper.rotation.set(0, 0, 1.45 * smooth(j) + (j === 0 ? Math.sin(k * 7) * 0.05 : 0));
    const bk = seg(k, 7.0, 8.2); football.visible = s === "hook" && t > 5.4; football.position.set(0.32 + 1.5 * bk, 0.12 + Math.abs(Math.sin(bk * 8)) * 0.6 * (1 - bk), -10.2 - 0.9 * bk); football.rotation.z = -bk * 9;

    // the swimmer: dives in, chases the roll, then does a lazy length on the roof
    const SW = s === "hook" ? swimAt : null; let m = SW ? SW(k) : s === "edge" ? 59 : 56 - ((t - 24) * 3) % 20; const dv = seg(k, -0.6, 0.42), diving = s === "hook" && k < 0.42; swim.rotation.set(-Math.PI / 2, 0, 0); swimmer.scale.setScalar(s === "hook" && t > 8.6 ? lerp(1, 1.7, seg(t, 8.6, 9.2)) : s === "edge" ? 0.66 : 1.7);
    if (diving) { swimmer.position.set(0, 0.06 + 0.62 * Math.sin(Math.min(1, dv * 1.0) * Math.PI) + 0.1 * (1 - dv), -m / 10); swim.rotation.x = -Math.PI / 2 + lerp(0.95, -0.12, dv); arms.forEach((a, i) => a.rotation.set(-0.08, 0, (i ? 1 : -1) * 0.13)); legs.forEach((l, i) => (l.rotation.x = 0.1 * Math.sin(k * 9 + i * 3))); }
    else if (s === "edge") { swimmer.position.set(0.12, -0.2, -m / 10); swim.rotation.set(0, 0, 0); swim.rotation.y = -Math.PI / 2; const w = Math.sin(k * 5) * 0.12; swimmer.position.y += Math.sin(k * 3) * 0.012; arms.forEach((a, i) => a.rotation.set(0, 0, (i ? -1 : 1) * (0.62 + (i ? w : -w)))); legs.forEach((l) => (l.rotation.x = 0)); }
    else { const dir = s === "hook" && t < 9.3 ? 1 : -1; swimmer.position.set(0, 0.052 + Math.sin(k * 6) * 0.008, -m / 10); swim.rotation.x = -Math.PI / 2; swim.rotation.z = dir > 0 ? 0 : Math.PI * (s === "hook" ? smooth(seg(k, 9.3, 9.8)) : 1); const w = s === "hook" && t < 9 ? 9.5 : 5; arms.forEach((a, i) => a.rotation.set(-(k * w + i * Math.PI), 0, 0)); legs.forEach((l, i) => (l.rotation.x = 0.28 * Math.sin(k * 16 + i * Math.PI))); }
    splash.forEach((c) => { const u = c.userData, q = k - 0.4; c.visible = s === "hook" && q >= 0 && q < 0.95; c.position.set(Math.cos(u.a) * u.v * q, 0.05 + u.u * q - 2.4 * q * q, -0.78 + Math.sin(u.a) * u.v * q * 0.8); c.rotation.set(u.s + q * 5, u.a, q * 4); if (c.position.y < 0) c.visible = false; });
    wake.forEach((c, i) => { const on = s !== "edge" && s !== "street" && !diving; c.visible = on; const f = ((k * 1.7 + i / 8) % 1), side = i % 2 ? 1 : -1; c.position.set(side * (0.06 + f * 0.05), 0.034, swimmer.position.z + (s === "hook" && t < 9.3 ? 1 : -1) * (0.15 + f * 0.75)); c.scale.setScalar(0.5 + f * 0.6); if (c.position.z > -0.12 || c.position.z < -11.6) c.visible = false; c.rotation.z = side > 0 ? -0.9 : 0.9 + Math.PI / 2; });

    // the street
    if (s === "street") { const b = seg(k, 22.0, 22.5); span.position.set(-4.4 * (1 - out3(b)), 2.05 + Math.sin(seg(k, 22.5, 22.8) * Math.PI) * -0.03, -1.0); span.visible = k > 21.95; const w = seg(k, 22.5, 24.25); walker.position.set(lerp(-1.6, 1.95, w), 2.2 + Math.abs(Math.sin(k * 11)) * 0.022, -0.86); walker.rotation.z = Math.sin(k * 11) * 0.045; walker.visible = k > 22.5; wl.forEach((l, i) => (l.rotation.z = Math.sin(k * 11 + i * Math.PI) * 0.3));
      cars.forEach((c, i) => { const v = [1.5, -1.2, 1.1][i], x = ((((t - 21) * v + i * 2.7 + 40) % 8) + 8) % 8 - 4; c.position.set(x, 0.06 + (Math.floor(k * 12) % 2) * 0.008, [0.85, -0.45, 1.25][i]); c.scale.x = v > 0 ? 1 : -1; }); sign.rotation.z = -0.03; }
    const cn = document.getElementById("cnt-n"), fl = document.getElementById("flr-n"); if (cn) cn.textContent = Math.floor(metres(s === "hook" ? Math.max(t, 0) : 99)); if (fl) fl.textContent = Math.round(lerp(1, 67, out3(seg(T0, 13.0, 14.0))));
    renderer.render(scene, cam);
  }
  window.__proj = (t, x, y, z) => { draw(t); const v = new T.Vector3(x, y, z).project(cam); return [Math.round((v.x + 1) * 540), Math.round((1 - v.y) * 960)]; };
  [0, 13, 19, 22, 26].forEach(draw); renderer.compile(scene, cam);
  const tl = gsap.timeline({ paused: true }); const dr = { _t: 0, get t() { return this._t; }, set t(x) { this._t = x; draw(x); } };
  tl.to(dr, { t: DUR, duration: DUR, ease: "none" }, 0); draw(0);
  window.__stageDraw = draw; window.__timelines = window.__timelines || {}; window.__timelines["stage3d"] = tl;
})();
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {}; window.__hf.buildReady["stage3d"] = ready;
