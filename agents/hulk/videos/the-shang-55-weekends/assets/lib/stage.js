// "55 Weekends": The Shang Residence as a cut-open paper building, climbed one facility a weekend. Everything is a pure function of t (seconds).
// The order (14, 17, 24, 27, 39, 41, 53 to 55) and the levels (G, 1, 8, 38) are the developer's own numbering in the public brochure. The building is simplified, not to scale.
import * as T from "./three.module.min.js";
const DUR = 38.8, IMG = "assets/img/";
const INK = "#1d2023", CREAM = "#fbf6ea", RED = "#e4512b", MUST = "#efb136", TEAL = "#3f9c93", WOOD = "#a9713f", LEAF = "#5c8f4a", TERRA = "#b9552f", BLUE = "#2f74c0";
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, seg = (t, a, b) => clamp((t - a) / (b - a));
const inOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2), smooth = (k) => k * k * (3 - 2 * k), out3 = (k) => 1 - Math.pow(1 - k, 3), in3 = (k) => k * k * k;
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
renderer.localClippingEnabled = true;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(36, 1080 / 1920, 0.5, 700);
const hemi = new T.HemisphereLight("#ffffff", "#e8dcc8", 2.1); scene.add(hemi);
const key = new T.DirectionalLight("#fff4de", 1.6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0008; key.shadow.normalBias = 0.03; key.shadow.radius = 3; scene.add(key, key.target);
const loader = new T.TextureLoader(); const tex = {};
const load = async (n, rep) => { const t = await loader.loadAsync(IMG + n + ".webp"); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; tex[n] = t; };
const NAMES = "me_pod me_box me_leash me_pick arm_pad me_sulk me_hot me_lift me_back pal_hot dog_pod dog_box dog_pad dog_float dog_bib dog_lift dog_back dog_run mic car0 car1 car2 cr_mast cr_jib beam fw0 fw1 fw2 cloud steam tw_front tw_side bld0 bld1 bld2 bld3 bld4 bld5".split(" ");
const PAPERS = ["p_cream", "p_kraft", "p_ink", "p_red", "p_mustard", "p_teal", "p_blue", "p_forest", "p_leaf", "p_sky"];

const add = (p, m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); p.add(m); return m; };
const sh = (m, c = true, r = true) => { m.castShadow = c; m.receiveShadow = r; return m; };
const mats = {}, std = (o) => new T.MeshStandardMaterial({ roughness: 1, metalness: 0, ...o });
const paper = (n, u = 1, v = 1) => (mats[n + u + "/" + v] ??= (() => { const t = tex["p_" + n].clone(); t.repeat.set(u, v); t.needsUpdate = true; return std({ map: t }); })());
const flat = (c) => (mats[c] ??= std({ color: c })), M = (m) => (typeof m === "string" ? flat(m) : m);
const box = (w, h, d, m) => sh(new T.Mesh(new T.BoxGeometry(w, h, d), Array.isArray(m) ? m : M(m)));
const cyl = (r, h, m, n = 28) => sh(new T.Mesh(new T.CylinderGeometry(r, r, h, n), M(m)));
const canvasTex = (w, h, f, rep) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d")); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); } return t; };
// a printed cut-out standing in the XY plane. ax, ay: the point (in drawing px) that sits on the origin. pad: the white edge added in print.py
function sprite(n, s, ax, ay, pad = 14) {
  const i = tex[n].image, w = i.width * s, h = i.height * s, g = new T.PlaneGeometry(w, h); g.translate(w / 2 - (ax + pad) * s, -h / 2 + (ay + pad) * s, 0);
  const m = sh(new T.Mesh(g, std({ map: tex[n], alphaTest: 0.5, side: T.DoubleSide })), true, false); m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: tex[n], alphaTest: 0.5 }); return m;
}
// a torn paper label with Anton lettering
function tag(lines, height, { bg = CREAM, ink = INK, px = 130, w = null, seed = 1 } = {}) {
  const c = document.createElement("canvas"), g = c.getContext("2d"); g.font = `${px}px Anton`; const W = Math.ceil(w ?? Math.max(...lines.map((l) => g.measureText(l).width)) + px * 0.62), H = Math.ceil(lines.length * px * 1.16 + px * 0.42); c.width = W; c.height = H;
  const r = rng(seed); g.beginPath(); for (let x = 0; x <= W; x += 22) g.lineTo(x, r() * 7); for (let y = 0; y <= H; y += 40) g.lineTo(W - r() * 4, y); for (let x = W; x >= 0; x -= 22) g.lineTo(x, H - r() * 7); g.closePath(); g.fillStyle = bg; g.fill();
  g.font = `${px}px Anton`; g.fillStyle = ink; g.textAlign = "center"; g.textBaseline = "alphabetic"; lines.forEach((l, i) => g.fillText(l, W / 2, px * 1.12 + i * px * 1.16));
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return sh(new T.Mesh(new T.PlaneGeometry((height * W) / H, height), std({ map: t, alphaTest: 0.4, side: T.DoubleSide })), true, false);
}
// a round sticker with a number, like the ones on the brochure's facilities plan
const sticker = (n, r, c = MUST) => { const t = canvasTex(200, 200, (g) => { g.beginPath(); g.arc(100, 100, 98, 0, 7); g.fillStyle = CREAM; g.fill(); g.beginPath(); g.arc(100, 100, 84, 0, 7); g.fillStyle = c; g.fill(); g.fillStyle = c === MUST || c === CREAM ? INK : CREAM; g.font = "104px Anton"; g.textAlign = "center"; g.fillText(n, 100, 143); }); const m = new T.Mesh(new T.CircleGeometry(r, 32), new T.MeshBasicMaterial({ map: t, transparent: true })); m.renderOrder = 5; return m; };
// a page from the tear-off calendar
const page = (n, w) => { const t = canvasTex(220, 260, (g) => { g.fillStyle = CREAM; g.fillRect(0, 0, 220, 260); g.fillStyle = RED; g.fillRect(0, 0, 220, 58); g.fillStyle = CREAM; g.font = "36px Anton"; g.textAlign = "center"; g.fillText("WEEKEND", 110, 43); g.fillStyle = INK; g.font = "150px Anton"; g.fillText(n, 110, 218); }); return sh(new T.Mesh(new T.PlaneGeometry(w, (w * 260) / 220), std({ map: t, side: T.DoubleSide })), true, false); };

const ready = (async () => {
  await Promise.all([...NAMES.map((n) => load(n)), ...PAPERS.map((n) => load(n, true)), document.fonts.load("100px Anton")]);
  const down = (m) => { m.rotation.x = -Math.PI / 2; return m; }, W = new T.Group(); scene.add(W);
  const tint = (n, c, u = 1, v = 1) => (mats["t" + n + c + u + v] ??= (() => { const t = tex["p_" + n].clone(); t.repeat.set(u, v); t.needsUpdate = true; return std({ map: t, color: c }); })());
  const terra = tint("kraft", "#e58a5e", 2, 0.5), shell = tint("kraft", "#d9754a", 1, 1), planks = (a, b, c, u, v) => std({ map: canvasTex(512, 512, (g) => { const r = rng(6); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * 64, 0, 64, 512); g.fillStyle = c; g.fillRect(i * 64, 0, 3, 512); g.fillRect(i * 64, r() * 512, 64, 3); } }, [u, v]) });
  const wood = planks("#c58f58", "#b9824c", "#8b5c30", 2, 1);
  const CX = 0.0036, stand = (n, ax, ay, s = CX) => sprite(n, s, ax, ay);
  // ---------- the shell: G and 1, two rows of cars, the big deck on 8, the tower, the sky deck on 38 ----------
  const L0 = 0, L1 = 6, P1 = 12, L8 = 18, TB = 24, TT = 54, XL = -14.6, XR = 17.2, Dp = 5.2;
  const slab = (x0, x1, y, m = terra, th = 0.4, z1 = 0.35) => add(W, box(x1 - x0, th, Dp + z1, m), (x0 + x1) / 2, y - th / 2, (z1 - Dp) / 2);
  const wallV = (x, y0, y1, m = terra, w = 0.36) => add(W, box(w, y1 - y0, Dp + 0.2, m), x, (y0 + y1) / 2, (0.2 - Dp) / 2);
  const backW = (x0, x1, y0, y1, m) => { const b = add(W, box(x1 - x0, y1 - y0, 0.2, m), (x0 + x1) / 2, (y0 + y1) / 2, -Dp); b.castShadow = false; return b; };
  slab(XL, XR, L0); slab(XL, XR, L1); slab(XL, XR, P1); slab(XL, XR, P1 + 3, terra, 0.3); slab(XL, XR, L8, terra, 0.5, 0.5); slab(4.8, XR, TB, terra, 0.5, 0.5);
  for (const x of [XL, -4.8, 4.8, XR]) wallV(x, 0, 5.6); for (const x of [-4.8, XR]) wallV(x, 6, 11.6); for (const x of [XL, XR]) wallV(x, 12, 17.5); wallV(4.8, 18, 23.5); wallV(XR, 18, 23.5);
  // earth under the ground floor, in cut layers
  for (const [y, h, c, z] of [[0, 3.2, "#8a5f3a", 0.3], [-3.2, 5, "#744c2e", 0.25], [-8.2, 40, "#5c3a24", 0.2]]) add(W, box(260, h, 5.4, tint("kraft", c, 12, 0.4)), 0, y - 0.4 - h / 2, z - 2.7);
  { const r = rng(9); for (let i = 0; i < 90; i++) { const s = add(W, cyl(0.12 + r() * 0.4, 0.1, i % 3 ? "#a67a4e" : CREAM, 7), -34 + r() * 68, -1 - r() * 17, 0.5); s.rotation.x = Math.PI / 2; s.castShadow = false; } }
  add(W, down(sh(new T.Mesh(new T.PlaneGeometry(400, 60), paper("leaf", 12, 2.2)), false)), 0, -0.42, -31);
  // trees: paper balls on sticks
  const tree = (p, x, y, z, s, r) => { const g = new T.Group(); add(g, box(0.16, 1.3, 0.16, WOOD), 0, 0.65, 0); const b = add(g, sh(new T.Mesh(new T.IcosahedronGeometry(0.95, 0), paper(r % 2 ? "leaf" : "forest"))), 0, 1.9, 0); b.rotation.set(r, r * 2, 0); if (r % 3 === 0) add(g, sh(new T.Mesh(new T.IcosahedronGeometry(0.6, 0), paper("leaf"))), 0.6, 1.4, 0.2); g.scale.setScalar(s); return add(p, g, x, y, z); };
  for (let i = 0; i < 22; i++) { const k = i % 2 ? 1 : -1; tree(W, k * (18.5 + (i >> 1) * 3.1) + (k > 0 ? 1 : 0), -0.4, -1.5 - (i % 4) * 1.6, 1.3 + (i % 3) * 0.5, i); }
  // the city behind: low blocks, in two washed-out layers
  const city = new T.Group(), cityM = []; W.add(city); { const r = rng(31); for (let L = 0; L < 2; L++) for (let i = 0; i < 15; i++) { const w = 7 + r() * 6, h = 9 + r() * 15 + L * 9, m = std({ map: tex["bld" + Math.floor(r() * 6)], color: "#ffffff", emissive: ["#7fb5b2", "#a3cfcb"][L], emissiveIntensity: 0.62 }); cityM.push(m); const b = add(city, box(w, h, 0.5, m), -84 + i * 12 + r() * 4, h / 2, -26 - L * 26); b.castShadow = false; } }
  const clouds = [[-20, 47, -40, 0.03], [27, 60, -46, 0.036], [-26, 72, -60, 0.04], [18, 30, -44, 0.022], [-8, 36, -20, 0.011], [-13, 28, -18, 0.009]].map(([x, y, z, s]) => { const m = add(W, sprite("cloud", s, 450, 180), x, y, z); m.castShadow = false; m.userData.x = x; return m; });

  // ---------- 14: the podcast studio ----------
  const at = (cx, y0) => { const g = new T.Group(); g.position.set(cx, y0, 0); W.add(g); return g; };
  const A = at(0, L0); backW(-4.8, 4.8, 0, 5.6, tint("forest", "#ffffff", 1.4, 0.8)); add(A, box(9.2, 0.04, Dp, wood), 0, 0.02, -Dp / 2);
  for (let i = 0; i < 15; i++) add(A, box(0.2, 5.2, 0.14, tint("kraft", "#8a5a3c", 0.2, 1)), -4.35 + i * 0.62, 2.6, -4.98).castShadow = false;
  for (const x of [-3.2, 3.2]) for (let k = 0; k < 6; k++) { const q = add(A, sh(new T.Mesh(new T.ConeGeometry(0.62, 0.34, 4), flat(k % 2 ? TEAL : "#357f78"))), x + ((k % 2) - 0.5) * 0.92, 2.6 + (k >> 1) * 0.92, -4.75); q.rotation.set(Math.PI / 2, Math.PI / 4, 0); }
  const onair = canvasTex(520, 200, (g) => { g.fillStyle = INK; g.fillRect(0, 0, 520, 200); g.strokeStyle = CREAM; g.lineWidth = 12; g.strokeRect(12, 12, 496, 176); g.fillStyle = CREAM; g.font = "128px Anton"; g.textAlign = "center"; g.fillText("ON AIR", 260, 150); });
  const airM = new T.MeshBasicMaterial({ map: onair }); add(A, new T.Mesh(new T.PlaneGeometry(2.7, 1.04), airM), 0, 4.55, -4.7);
  add(A, box(7.0, 1.42, 1.3, paper("mustard", 1.2, 0.3)), 0, 0.73, -1.6); add(A, box(7.4, 0.2, 1.7, tint("kraft", "#8a5a3c", 1, 0.3)), 0, 1.5, -1.6); add(A, tag(["THE DOG SHOW"], 0.92, { bg: CREAM, seed: 19 }), 0, 0.74, -0.92).rotation.z = 0.02;
  const mePod = add(A, stand("me_pod", 350, 710), -1.85, 0.75, -2.7), dogPod = add(A, stand("dog_pod", 300, 740), 1.95, 0.6, -2.7); const mics = [-0.62, 0.72].map((x) => add(A, sprite("mic", 0.0031, 150, 590), x, 1.6, -1.2)); mics[0].rotation.z = 0.1; mics[1].rotation.z = -0.1;
  for (const [x, c] of [[-0.05, RED]]) { add(A, cyl(0.2, 0.36, c), x, 1.78, -1.0); }
  const woof = add(A, tag(["WOOF."], 0.86, { bg: CREAM, seed: 71 }), 2.75, 3.95, -1.6);

  // ---------- 17: the parcel room ----------
  const B = at(-9.7, L0); backW(XL, -4.8, 0, 5.6, paper("mustard", 1.4, 0.8)); add(B, box(9.6, 0.04, Dp, paper("teal", 1.4, 0.8)), 0, 0.02, -Dp / 2);
  { const r = rng(17), cs = ["#c79a63", "#d8b078", "#b98553", "#e0bd8a"]; for (let y = 0; y < 4; y++) { add(B, box(9.3, 0.12, 1.5, INK), 0, 0.98 + y * 1.32, -4.3); for (let x = -4.4; x < 4.2; ) { const w = 0.6 + r() * 0.8, h = 0.5 + r() * 0.62, p = add(B, box(w, h, 0.9, tint("kraft", cs[Math.floor(r() * 4)], 0.4, 0.4)), x + w / 2, 1.04 + y * 1.32 + h / 2, -4.1); add(p, box(0.13, h + 0.01, 0.92, "#efd9ab"), 0, 0, 0).castShadow = false; if (r() > 0.45) add(p, box(w * 0.34, 0.2, 0.02, CREAM), w * 0.22, -h * 0.12, 0.46).castShadow = false; x += w + 0.12; } } }
  const crate = (p, x, y, z, w, h, d, c, ry = 0) => { const b = add(p, box(w, h, d, tint("kraft", c, 0.5, 0.5)), x, y + h / 2, z); add(b, box(w * 0.16, h + 0.02, d + 0.02, "#efd9ab"), 0, 0, 0).castShadow = false; add(b, box(w * 0.3, h * 0.24, 0.02, CREAM), w * 0.26, -h * 0.1, d / 2 + 0.01).castShadow = false; b.rotation.y = ry; return b; };
  crate(B, -3.6, 0, -2.4, 1.7, 1.3, 1.3, "#c79a63", 0.2); crate(B, -3.5, 1.3, -2.4, 1.2, 0.9, 1, "#e0bd8a", -0.15); crate(B, 3.9, 0, -2.8, 1.5, 1.7, 1.3, "#b98553", -0.2);
  const meBox = add(B, stand("me_box", 350, 1172), -1.15, 0.02, -1.4), dogBox = add(B, stand("dog_box", 300, 540), 2.05, 0, -1.75);
  crate(B, 2.05, 0, -1.2, 2.5, 1.45, 0.9, "#d8b078"); for (const k of [-1, 1]) { const f = add(B, box(1.25, 0.05, 0.8, tint("kraft", "#e0bd8a", 0.5, 0.5)), 2.05 + k * 1.75, 1.62, -1.2); f.rotation.z = k * 0.55; }
  const conf = (p, n, seed, y0) => { const r = rng(seed); return Array.from({ length: n }, (_, i) => { const m = add(p, box(0.16, 0.24, 0.02, [RED, TEAL, CREAM, BLUE, MUST][i % 5])); m.castShadow = false; const a = r() * 6.28; m.userData = { x: Math.cos(a) * (0.8 + r() * 3), y: y0, v: 5 + r() * 5, z: -0.6 + r() * 1.4, w: 4 + r() * 9, p: r() * 6 }; return m; }); }, confB = conf(B, 34, 5, 1.8);
  const drawConf = (c, t, a, x0) => { const k = t - a; c.forEach((m) => { const u = m.userData, q = clamp(k / 0.35), y = u.y + u.v * k - 7.5 * k * k; m.visible = k > 0 && y > 0; m.position.set(x0 + u.x * out3(q) * (1 + k * 0.2), y, u.z); m.rotation.set(u.w * k, u.w * k * 0.7, u.p + k); }); };

  // ---------- 24: the pet park, open to the sky ----------
  const G = at(-9.7, L1); add(G, box(9.6, 0.08, Dp + 0.3, paper("leaf", 1.6, 0.9)), 0, 0.04, -Dp / 2 + 0.1);
  for (let i = 0; i < 20; i++) add(G, box(0.3, 1.15 + (i % 2) * 0.12, 0.1, CREAM), -4.7 + i * 0.49, 0.6, -4.9); for (const y of [0.45, 0.95]) add(G, box(9.6, 0.12, 0.06, "#e6dcc3"), 0, y, -4.82);
  [[-4, -3.9, 1.35, 2], [-2.3, -4.3, 1.0, 3], [3.9, -4.1, 1.5, 4], [1.9, -4.4, 0.9, 6]].forEach(([x, z, s, r]) => tree(G, x, 0, z, s, r));
  const hoop = new T.Group(); add(G, hoop, -0.6, 0, -1.7); { const seg8 = 16; for (let i = 0; i < seg8; i++) { const m = add(hoop, sh(new T.Mesh(new T.TorusGeometry(1.22, 0.13, 8, 6, (Math.PI * 2) / seg8), flat(i % 2 ? RED : CREAM))), 0, 2.0, 0); m.rotation.z = (i / seg8) * Math.PI * 2; } hoop.rotation.y = 0.95; for (const k of [-1, 1]) add(hoop, box(0.14, 1.9, 0.14, WOOD), k * 1.3, 0.95, 0); }
  add(G, sh(new T.Mesh(new T.SphereGeometry(0.3, 18, 14), flat(RED))), 3.3, 0.36, -0.7); { const b = add(G, box(1.5, 0.5, 0.7, paper("teal", 0.4, 0.3)), -3.7, 0.3, -1.4); add(b, tag(["WATER"], 0.42, { px: 90, seed: 8 }), 0, 0, 0.36); }
  const meLeash = add(G, stand("me_leash", 350, 1012, 0.0034), 1.9, 0.08, -2.5), dogRun = add(G, sprite("dog_run", 0.0036, 430, 300), 0, 0, -1.7);
  // the rest of level 1 and of the ground floor, only ever seen from afar or in passing
  backW(-4.8, XR, 6, 11.6, paper("sky", 3, 0.8)); add(W, box(22, 0.08, Dp, paper("leaf", 3, 0.8)), 6.2, L1 + 0.04, -Dp / 2); [-3, -0.6, 2.2, 5, 8.2, 11, 14.4].forEach((x, i) => tree(W, x, L1, -2.6 - (i % 3), 1.35 + (i % 2) * 0.35, i + 1));
  backW(4.8, XR, 0, 5.6, paper("cream", 2, 0.8)); add(W, box(12, 0.04, Dp, paper("ink", 2, 0.8)), 11, 0.02, -Dp / 2); add(W, box(4.6, 1.3, 1, paper("kraft", 1, 0.4)), 10.6, 0.65, -2.6); for (const x of [6.8, 14.8]) tree(W, x, 0, -3, 1.5, 4);
  // cars
  for (const y of [P1, P1 + 3]) { const b = backW(XL, XR, y, y + 2.6, tint("ink", "#8b8f96", 4, 0.5)); for (let i = 0; i < 7; i++) add(W, box(0.4, 2.7, 0.4, "#d8cdb6"), XL + 2.6 + i * 4.6, y + 1.35, -0.4); } [[-12.6, 0, 0], [-7.8, 0, 1], [-3.2, 0, 2], [6, 0, 0], [10.6, 0, 2], [-10.6, 1, 2], [-5.4, 1, 0], [1.6, 1, 1], [8.4, 1, 1], [13, 1, 0]].forEach(([x, k, c]) => add(W, sprite("car" + c, 0.0052, 385, 320), x, P1 + k * 3 + 0.02, -1.2));

  // ---------- 27: the pickleball court ----------
  const K = at(-9.7, L8); add(K, box(9.7, 0.06, Dp + 0.4, paper("blue", 1.4, 0.8)), 0.05, 0.03, -Dp / 2 + 0.2); for (const [x, w, z, d] of [[0, 9.2, -0.2, 0.12], [0, 9.2, -4.7, 0.12], [-4.5, 0.12, -2.45, 4.6], [4.5, 0.12, -2.45, 4.6], [-1.7, 0.1, -2.45, 4.6], [1.7, 0.1, -2.45, 4.6]]) { const m = add(K, box(w, 0.02, d, CREAM), x, 0.075, z); m.castShadow = false; }
  { const t = canvasTex(256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.strokeStyle = INK; g.lineWidth = 7; for (let i = 0; i <= 256; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } }, [2.4, 0.6]); const n = add(K, sh(new T.Mesh(new T.PlaneGeometry(4.8, 1.25), std({ map: t, alphaTest: 0.4, side: T.DoubleSide }))), 0, 0.85, -2.45); n.rotation.y = Math.PI / 2 - 0.42; const tp = add(K, box(4.8, 0.16, 0.07, CREAM), 0, 1.5, -2.45); tp.rotation.y = n.rotation.y; for (const k of [-1, 1]) add(K, box(0.14, 1.65, 0.14, INK), k * 0.98, 0.82, -2.45 - k * 2.19); }
  for (let i = 0; i < 9; i++) add(K, box(0.1, 3.4, 0.1, "#2f5a4d"), -4.7 + i * 1.17, 1.7, -5.0); for (const y of [0.4, 1.4, 2.4, 3.4]) add(K, box(9.5, 0.08, 0.06, "#2f5a4d"), 0, y, -5.0);
  const mePick = new T.Group(); add(K, mePick, -2.75, 0.06, -1.7); mePick.add(stand("me_pick", 350, 1012, 0.0034)); const armP = add(mePick, sprite("arm_pad", 0.0034, 110, 580), 0.39, 2.0, 0.05), dogPad = add(K, stand("dog_pad", 300, 955, 0.0037), 2.75, 0.06, -1.7); dogPad.scale.x = -1;
  const ball = add(K, sh(new T.Mesh(new T.SphereGeometry(0.2, 18, 14), flat("#f5e04a")))), bonk = add(K, sprite("fw0", 0.0024, 400, 400), -2.75, 3.75, -1.55), score = add(K, tag(["DOG 11", "YOU 2"], 1.7, { bg: CREAM, seed: 33 }), 0.1, 4.05, -1.2);

  // ---------- 39: the pool, as a toy theatre of paper waves ----------
  const Q = at(0, L8); add(Q, box(9.5, 0.3, 0.5, paper("cream", 1, 0.2)), 0, 0.15, -4.9); for (const [x, c] of [[-3.6, RED], [3.5, MUST]]) { add(Q, box(0.12, 3.6, 0.12, CREAM), x, 1.8, -4.8); const u = add(Q, sh(new T.Mesh(new T.ConeGeometry(1.5, 0.8, 8), paper(c === RED ? "red" : "mustard"))), x, 3.7, -4.8); u.rotation.y = 0.4; } [-1.7, 0.4, 1.9].forEach((x, i) => tree(Q, x, 0.2, -5.4, 1.1 + 0.2 * (i % 2), i + 2));
  const edge = [new T.Plane(new T.Vector3(1, 0, 0), 4.7), new T.Plane(new T.Vector3(-1, 0, 0), 4.7)];
  const wave = (h, a, c0, z) => { const c = c0.clone(); c.clippingPlanes = edge; c.clipShadows = true; const s = new T.Shape(), w = 16; s.moveTo(-w / 2, 0); for (let i = 0; i <= 160; i++) { const x = -w / 2 + (i / 160) * w; s.lineTo(x, h + a * (1 - Math.abs(Math.sin((x * Math.PI) / 1.6)) * 1.0)); } s.lineTo(w / 2, 0); s.closePath(); const m = sh(new T.Mesh(new T.ShapeGeometry(s), c)); return add(Q, m, 0, 0, z); };
  const waves = [wave(1.75, 0.34, tint("sky", "#9fd4e8", 0.12, 0.12), -4.0), wave(1.45, 0.34, tint("sky", "#6fbcd8", 0.12, 0.12), -2.9), wave(1.15, 0.34, tint("blue", "#7fc0ee", 0.12, 0.12), -1.6), wave(0.8, 0.34, tint("blue", "#ffffff", 0.12, 0.12), -0.4)];
  const clipX = [add(Q, box(0.36, 2.9, 5.4, terra), -4.8, 1.2, -2.5)]; // the pool's near walls hide where the wave sheets end
  const float = new T.Group(); add(Q, float); const ring = new T.Group(); add(float, ring, 0, 0, 0); for (let i = 0; i < 12; i++) { const m = add(ring, sh(new T.Mesh(new T.TorusGeometry(1.12, 0.36, 12, 5, Math.PI / 6), flat(i % 2 ? RED : CREAM)))); m.rotation.z = (i * Math.PI) / 6; } ring.rotation.x = Math.PI / 2 - 0.22; const meSulk = add(float, stand("me_sulk", 350, 620), 0, -0.55, 0);
  const lilo = new T.Group(); add(Q, lilo); const lb = add(lilo, box(3.1, 0.34, 0.8, paper("mustard", 0.6, 0.2)), 0, 0, 0); for (let i = 0; i < 5; i++) add(lilo, box(0.07, 0.36, 0.82, RED), -1.2 + i * 0.6, 0, 0); add(lilo, stand("dog_float", 300, 600, 0.0033), 0, 0.05, 0.1);
  const len = new T.Group(); add(Q, len, 0, 0.45, 0.62); { add(len, box(8.6, 0.09, 0.05, CREAM)); for (const k of [-1, 1]) { const a = add(len, sh(new T.Mesh(new T.ConeGeometry(0.2, 0.44, 3), flat(CREAM))), k * 4.2, 0, 0); a.rotation.z = -k * Math.PI / 2; } add(len, tag(["30 METRES"], 0.78, { bg: CREAM, seed: 12 }), 0, 0, 0.1); }

  // ---------- 41: hotpot ----------
  const H = at(9.7, L8); backW(4.8, XR, 18, 23.5, paper("red", 1.8, 0.8)); add(H, box(12, 0.05, Dp, wood), 1.2, 0.03, -Dp / 2); for (let i = 0; i < 9; i++) add(H, box(0.14, 5.2, 0.12, tint("kraft", "#7d3a22", 0.2, 1)), -4.4 + i * 1.12, 2.7, -4.95).castShadow = false; for (const y of [1.2, 4.1]) add(H, box(9.4, 0.14, 0.12, tint("kraft", "#7d3a22", 1, 0.1)), 0, y, -4.93).castShadow = false;
  const lant = [-2.9, 0, 2.9].map((x, i) => { const g = new T.Group(); add(H, g, x, 5.4, -2.6); add(g, box(0.05, 0.7, 0.05, INK), 0, -0.3, 0); const b = add(g, sh(new T.Mesh(new T.SphereGeometry(0.62, 12, 10), flat(i === 1 ? MUST : CREAM))), 0, -1.1, 0); b.scale.y = 0.82; for (const y of [-0.6, -1.6]) add(g, cyl(0.26, 0.12, INK), 0, y, 0); return g; });
  const tt = add(H, cyl(3.7, 0.22, paper("kraft", 1, 1), 44), 0, 1.5, -1.5); tt.scale.z = 0.4; const tb = add(H, cyl(3.45, 1.4, paper("forest", 2, 0.4), 44), 0, 0.72, -1.5); tb.scale.z = 0.38;
  const meHot = add(H, stand("me_hot", 350, 710), -2.55, 0.85, -2.35), palHot = add(H, stand("pal_hot", 350, 710), 2.6, 0.85, -2.35), dogBib = add(H, stand("dog_bib", 300, 740), 0, 1.25, -3.1);
  const pot = new T.Group(); add(H, pot, 0, 1.58, -1.0); add(pot, cyl(1.28, 0.62, "#c9ced0", 40), 0, 0.31, 0); { const a = (s, c) => { const m = add(pot, sh(new T.Mesh(new T.CircleGeometry(1.18, 32, s, Math.PI), flat(c)), false)); m.rotation.x = -Math.PI / 2; m.position.y = 0.63; }; a(Math.PI / 2, "#d8412a"); a(-Math.PI / 2, "#f3dfae"); add(pot, box(0.07, 0.1, 2.34, "#9aa2a5"), 0, 0.64, 0); } for (const k of [-1, 1]) add(pot, box(0.42, 0.14, 0.3, INK), k * 1.45, 0.42, 0);
  const bits = [[-0.6, 0.3, CREAM], [-0.75, -0.45, MUST], [0.55, 0.4, "#e8876a"], [0.7, -0.35, LEAF], [-0.3, -0.75, CREAM], [0.3, -0.7, CREAM]].map(([x, z, c]) => add(pot, sh(new T.Mesh(new T.SphereGeometry(0.17, 14, 10), flat(c))), x, 0.68, z)); for (const [x, c] of [[-2.05, "#79a94f"], [2.0, "#e8876a"]]) { add(H, cyl(0.62, 0.09, CREAM), x, 1.63, -0.85); for (let i = 0; i < 5; i++) add(H, box(0.34, 0.14, 0.24, c), x - 0.3 + i * 0.15, 1.73 + (i % 2) * 0.07, -0.85); }
  const steams = [0, 1, 2].map((i) => { const m = add(H, sprite("steam", 0.0026, 210, 600), [-1.25, 1.3, 1.05][i], 2.3, -0.8 + 0.1 * i); m.castShadow = false; return m; });

  // ---------- the tower and its lift ----------
  const tf = std({ map: tex.tw_front }), ts = std({ map: tex.tw_side }); const tower = add(W, sh(new T.Mesh(new T.BoxGeometry(XR - 4.8 + 0.3, TT - TB, Dp + 0.3), [ts, ts, terra, terra, tf, tf])), (4.8 + XR) / 2, (TB + TT) / 2, -Dp / 2);
  const LX = 3.15; const rails = new T.Group(); W.add(rails); for (const k of [-1, 1]) add(rails, box(0.16, TT - TB + 5.2, 0.16, INK), LX + k * 1.42, (TT + TB + 4) / 2, -1.9); for (let y = TB + 1; y < TT + 4; y += 2) add(rails, box(2.9, 0.1, 0.1, INK), LX, y, -1.95); slab(1.6, 4.8, TT, terra, 0.4, -1.85);
  const lift = new T.Group(); add(W, lift, LX, L8, -0.6); add(lift, box(2.7, 0.24, 2.1, paper("mustard", 0.6, 0.2)), 0, 0, 0); add(lift, box(2.7, 0.3, 2.1, paper("mustard", 0.6, 0.2)), 0, 4.55, 0); for (const x of [-1.28, 1.28]) add(lift, box(0.14, 4.5, 0.14, paper("mustard", 0.2, 1)), x, 2.25, 0.95); add(lift, box(2.5, 4.4, 0.08, "#ffe9b0"), 0, 2.25, -1.0); const liftNo = add(lift, tag(["38"], 0.62, { px: 110, bg: INK, ink: MUST, seed: 4 }), 0, 4.55, 1.1); add(lift, stand("me_lift", 350, 1172, 0.0028), -0.35, 0.12, -0.2); add(lift, stand("dog_lift", 300, 1100, 0.0023), 0.62, 0.12, 0.35);
  const works = [[-3.6, 1.2, 0, 24.5], [-7.2, -2.4, 1, 24.76], [-2.4, -4.6, 2, 25.0], [-6.4, 2.6, 0, 25.2], [-4.0, -1.6, 1, 25.42], [5.2, 5.4, 2, 25.72], [16.5, 6.4, 0, 25.98], [7.4, 6.8, 1, 26.22], [13.2, 8.4, 2, 26.5]].map(([x, y, k, a], i) => { const m = add(W, sprite("fw" + k, 0.0105, 400, 400), x, y, -9 - (i % 3)); m.castShadow = false; m.material = new T.MeshBasicMaterial({ map: tex["fw" + k], alphaTest: 0.5 }); return { m, a, r: i, dy: y }; });
  const stars = new T.Group(); W.add(stars); { const r = rng(44); for (let i = 0; i < 130; i++) { const m = add(stars, new T.Mesh(new T.CircleGeometry(0.1 + r() * 0.16, 5), new T.MeshBasicMaterial({ color: i % 4 ? CREAM : MUST })), -34 + r() * 76, 22 + r() * 62, -30); m.rotation.z = r() * 3; } }

  // ---------- 53, 54, 55: the sky deck ----------
  const R = at(11, TT); add(R, box(12.7, 0.12, Dp + 0.5, wood), 0, 0.06, -Dp / 2 + 0.1); for (let i = 0; i < 12; i++) add(R, box(0.09, 1.15, 0.09, INK), -6.2 + i * 1.13, 0.65, -5.0); add(R, box(12.6, 0.12, 0.14, INK), 0, 1.25, -5.0); add(R, box(12.5, 0.9, 0.03, std({ color: "#bfe0ea", transparent: true, opacity: 0.35 })), 0, 0.7, -5.0).castShadow = false;
  tree(R, -5.3, 0.1, -3.4, 1.7, 3); tree(R, 5.2, 0.1, -3.4, 1.9, 4); tree(R, 6.1, 0.1, -1.6, 1.2, 6); for (const x of [-4.4, 4.4]) add(R, box(0.16, 5.2, 0.16, WOOD), x, 2.6, -4.4); const bulbs = []; for (let i = 0; i <= 16; i++) { const k = i / 16, x = -4.4 + 8.8 * k, y = 5.1 - Math.sin(k * Math.PI) * 1.15; if (i < 16) { const k2 = (i + 1) / 16, y2 = 5.1 - Math.sin(k2 * Math.PI) * 1.15, w = add(R, box(Math.hypot(0.55, y2 - y), 0.04, 0.04, INK), x + 0.275, (y + y2) / 2, -4.4); w.rotation.z = Math.atan2(y2 - y, 0.55); } if (i % 2) bulbs.push(add(R, new T.Mesh(new T.SphereGeometry(0.17, 12, 10), new T.MeshBasicMaterial({ color: "#ffe39a" })), x, y - 0.2, -4.4)); }
  const bench = new T.Group(); add(R, bench, -0.1, 0.1, -2.4); add(bench, box(5.0, 0.2, 1.0, paper("teal", 1, 0.2)), 0, 0.95, 0); for (const y of [1.45, 1.95]) add(bench, box(5.0, 0.3, 0.14, paper("teal", 1, 0.1)), 0, y, 0.62); for (const x of [-2.1, 2.1]) add(bench, box(0.18, 2.1, 0.9, INK), x, 1.05, 0.2);
  const meBack = add(bench, stand("me_back", 350, 700, 0.0037), -1.05, 1.02, -0.05), dogBack = add(bench, stand("dog_back", 300, 700, 0.0034), 1.15, 1.02, -0.05);
  const three = [[53, -2.95, 4.5, 26.22], [54, 0, 5.2, 26.34], [55, 2.95, 4.5, 26.46]].map(([n, x, y, a]) => ({ m: add(R, sticker(String(n), 1.12, [TEAL, MUST, RED][n - 53]), x, y, 0.4), a }));
  const far = new T.Group(); W.add(far); { const hill = (seed, y, a, c, z) => { const r = rng(seed), s = new T.Shape(); s.moveTo(-120, -60); let h = 0; for (let i = 0; i <= 24; i++) { h = Math.sin(i * 0.9 + seed) * a + r() * a; s.lineTo(-120 + i * 10, h); } s.lineTo(120, -60); const m = new T.Mesh(new T.ShapeGeometry(s), tint("red", c, 0.02, 0.02)); return add(far, m, 11, y, z); }; hill(3, 56, 4, "#c98f8a", -98); hill(8, 50, 5, "#8a5a62", -80); const r = rng(77); for (let i = 0; i < 20; i++) { const h = 40 + r() * 11, w = 4 + r() * 4, b = add(far, box(w, h, 0.4, std({ map: tex["bld" + Math.floor(r() * 6)], color: "#a8604e" })), -38 + i * 5.2, h / 2 + 4, -52 - r() * 8); b.castShadow = false; } }
  const sun = add(W, new T.Mesh(new T.CircleGeometry(15, 72), new T.MeshBasicMaterial({ map: tex.p_mustard, color: "#fff0c0" })), 10, 76, -130);

  // ---------- the hook: a crane, a storm of calendar pages, then 55 stickers ----------
  const crane = new T.Group(); add(W, crane, -9.6, 0, 1.6); add(crane, sprite("cr_mast", 0.0265, 60, 1490), 0, 0, 0); const jib = new T.Group(); add(crane, jib, 0, 38.6, 0.2); add(jib, sprite("cr_jib", 0.026, 1060, 262)); const beam = add(jib, sprite("beam", 0.021, 210, 0), -14, -0.55, 0.4); jib.scale.x = -1;
  const pages = Array.from({ length: 34 }, (_, i) => { const r = rng(100 + i); return { m: add(W, page(String(1 + ((i * 17) % 52)), 4.4)), a: -2.6 + i * 0.165, x: (r() - 0.62) * 60, z: 34 + r() * 92, up: 6 + r() * 16, w: 2 + r() * 3.4, p: r() * 6, q: r() }; });
  const dots = []; { const put = (n0, n1, x0, x1, y) => { for (let n = n0; n <= n1; n++) dots.push([n, n1 === n0 ? x0 : lerp(x0, x1, (n - n0) / (n1 - n0)), y]); }; put(1, 10, -13, 15.6, 1.5); put(11, 19, 14, -11.4, 5); put(20, 24, -12, 14, 9); put(25, 34, 15.6, -13, 13.4); put(35, 43, -11.4, 14, 17); put(44, 45, 11, 7.6, 21); put(46, 48, 6.8, 15.2, 26.2); put(49, 51, 15.2, 6.8, 30); put(52, 54, 6.8, 15.2, 33.8); put(55, 55, 11, 11, 40); }
  const dotM = dots.map(([n, x, y], i) => ({ m: add(W, sticker(String(n), n === 55 ? 2.7 : 1.72, n === 55 ? RED : n > 45 ? MUST : n > 24 ? TEAL : n > 19 ? "#4d7f3c" : MUST), x, y, 1.4), n, a: n === 55 ? 5.0 : 3.46 + 1.42 * Math.pow(i / 54, 0.82) }));

  // ---------- timing ----------
  // camera: t, target x y z, distance, elevation, azimuth
  const SH = [[-1.5, 2, 23, 0, 182, 3, -9], [0, 2, 23, 0, 176, 3, -8], [3.2, 1.8, 22.6, 0, 166, 3, -5], [5.2, 1.7, 22.2, 0, 158, 3, -3], [6.7, 1.7, 21.8, 0, 149, 3, -1], [7.2, 1.6, 21, 0, 142, 3, 1], [8.55, 0, 3.15, -1.5, 23.2, 4, 7], [10.45, 0, 3.05, -1.5, 21.2, 3, -2], [11.15, -9.7, 3.05, -1.5, 23, 4, -6], [13.3, -9.7, 3.0, -1.5, 21, 3, 3], [14.05, -9.7, 9.1, -1.5, 23.6, 6, 5], [15.4, -9.7, 9.0, -1.5, 22.4, 5, -2], [16.3, -9.7, 21.2, -1.5, 24.6, 7, 4], [18.3, -9.7, 21.1, -1.5, 23, 6, -3], [19.05, 0, 20.9, -1.5, 24, 7, -5], [20.95, 0, 20.8, -1.5, 22.4, 6, 3], [21.65, 9.7, 21.0, -1.5, 23, 5, -4], [22.75, 9.7, 20.9, -1.5, 21.4, 4, 2], [23.45, 2.2, 22.6, 0, 26, 3, -7], [25.45, 1.6, 53.5, 0, 28, 1, -5], [26.25, 10.7, 57.5, -1.5, 27, 3, 0], [27.15, 11, 57.4, -1.5, 25.5, 3, 0], [28.25, 11, 57.0, -1.5, 20.6, 2.5, 0], [30.05, 11, 56.9, -1.5, 19.4, 2.5, 0], [31.35, 1.6, 24.5, 0, 160, 3, 6], [36.2, 1.6, 24.5, 0, 150, 3, 10]];
  const curves = [1, 2, 3, 4, 5, 6].map((i) => mono(SH.map((r) => [r[0], i === 4 ? Math.log(r[i]) : r[i]])));
  const V = new T.Vector3(), rad = Math.PI / 180, col = (a, b, k) => new T.Color(a).lerp(new T.Color(b), k), sky = (n) => document.getElementById("sky-" + n);
  const liftY = mono([[22.7, L8 - 5], [23.2, L8 + 1.5], [25.35, TT - 0.6], [25.7, TT + 0.1]]), popIn = (k, a, d = 0.24) => back(seg(k, a, a + d), 2.4), S1 = (m, b) => { m.visible = b > 0.02; m.scale.setScalar(Math.max(b, 0.02)); };
  const RALLY = [[15.9, 1.35, 2.7], [16.42, -1.0, 2.6], [16.86, 1.35, 2.7], [17.3, -1.0, 3.6], [17.62, -2.75, 3.75], [18.1, -3.9, 0.3], [18.5, -4.6, 0.3]];

  function draw(T0) {
    const t = T0 > 36.9 ? T0 - DUR : T0, k = q12(t); // k: stop-motion clock
    const [tx, ty0, tz, ld, el, az] = curves.map((c) => c(t)), ride = smooth(seg(t, 22.95, 23.4)) * (1 - smooth(seg(t, 25.45, 26.2))), ty = lerp(ty0, liftY(t) + 2.7, ride), d = Math.exp(ld), wide = smooth(seg(d, 40, 120));
    const shake = (a, v) => seg(t, a, a + 0.03) * (1 - seg(t, a + 0.03, a + 0.28)) * v, s = shake(17.62, 0.07) + shake(3.34, 0.9) + shake(12.5, 0.06);
    V.set(tx + Math.sin(t * 91) * s, ty + Math.cos(t * 77) * s, tz); cam.position.set(V.x + d * Math.sin(az * rad) * Math.cos(el * rad), V.y + d * Math.sin(el * rad), V.z + d * Math.cos(az * rad) * Math.cos(el * rad)); cam.lookAt(V);
    // the sky: day, New Year's night, then the last sunset
    const night = smooth(seg(t, 23.0, 23.9)) * (1 - smooth(seg(t, 26.6, 27.35))), dusk = smooth(seg(t, 26.6, 27.35)); sky("day").style.opacity = 1; sky("night").style.opacity = night; sky("dusk").style.opacity = dusk;
    hemi.color.copy(col("#ffffff", "#8ea6d8", night)).lerp(new T.Color("#ffd9b8"), dusk * 0.8); hemi.intensity = 2.1 - night * 0.75 - dusk * 0.25; key.color.copy(col("#fff4de", "#ffdf9a", Math.max(night, dusk))); key.intensity = 1.6 - night * 0.45 + dusk * 0.1;
    const deck = t > 24 && t < 31.35 ? 1 - wide : 0; far.visible = deck > 0.02; far.position.y = -70 * wide; far.children.forEach((m) => m.material.color.copy(m.userData.c ??= m.material.color.clone()).lerp(new T.Color("#3c4258"), 1 - dusk)); cityM.forEach((m) => m.emissive.copy(m.userData.e ??= m.emissive.clone()).lerp(new T.Color("#d2694c"), dusk).multiplyScalar(1 - night * 0.6)); sun.visible = t > 23.4; sun.material.color.set("#fffdf4").lerp(new T.Color("#fff0c0"), dusk); sun.material.map = dusk > 0.02 ? tex.p_mustard : tex.p_cream; sun.position.set(lerp(9.5, -14, wide), lerp(lerp(74, 63, smooth(seg(t, 26.6, 30.6))), 58, wide), -130); stars.visible = night > 0.5;
    const Rs = lerp(8.5, 44, wide); key.target.position.set(tx, ty, -2); key.position.set(tx - lerp(5, 34, wide), ty + lerp(8, 40, wide), lerp(20, 80, wide)); const c = key.shadow.camera; c.left = -Rs; c.right = Rs; c.top = Rs; c.bottom = -Rs; c.near = 1; c.far = lerp(45, 220, wide); c.updateProjectionMatrix();
    clouds.forEach((m, i) => { m.visible = night < 0.5; m.position.x = m.userData.x + Math.sin(t * 0.25 + i) * 1.6 + (i === 1 ? 22 * deck : 0); m.material.color.set(dusk > 0.5 ? "#ffc9a0" : "#ffffff"); });

    // hook
    const hook = t < 8.6; { const y = in3(seg(t, 3.02, 3.44)); crane.visible = hook && y < 1; crane.position.set(-9.6 - y * 46, y * 60, 1.6); crane.rotation.z = y * 0.9; jib.rotation.y = Math.sin(t * 0.9 + 0.4) * 0.35; beam.rotation.z = Math.sin(k * 2.6) * 0.12; beam.position.x = -13 + Math.sin(t * 0.7) * 3; }
    pages.forEach((p) => { const u = (t - p.a) / 2.5; p.m.visible = hook && u > 0 && u < 1; if (!p.m.visible) return; const e = Math.pow(u, 0.8); p.m.position.set(11 + (p.x - 11) * e, 52 + p.up * Math.sin(Math.min(u * 2.2, 1.57)) - 62 * u * u * (0.5 + p.q * 0.5), 1 + p.z * e); p.m.rotation.set(Math.sin(k * p.w + p.p) * 0.9, Math.cos(k * p.w * 0.8 + p.p) * 1.0, p.p * 0.2 + k * p.w * 0.35); });
    dotM.forEach((o) => { const gone = seg(k, 7.25 + (o.n / 55) * 0.35, 7.5 + (o.n / 55) * 0.35), last = o.n === 55 ? 1 + 0.75 * back(seg(k, 6.72, 7.0), 2.4) * (1 - seg(k, 7.6, 7.8)) : 1; S1(o.m, hook ? popIn(k, o.a, 0.2) * (1 - gone) * last : 0); if (o.n === 55) o.m.rotation.z = Math.sin(k * 14) * 0.12 * seg(k, 6.72, 6.9); });

    // rooms: only what the camera is near gets animated
    const bob = (m, f, p, a = 0.05, r = 0.025) => { m.position.y = (m.userData.y ??= m.position.y) + Math.abs(Math.sin(k * f + p)) * a; m.rotation.z = Math.sin(k * f + p) * r; };
    bob(mePod, 6, 0); bob(dogPod, 5, 1.2, 0.04, 0.02); airM.color.set(t > 8.86 && t < 36 ? RED : "#59636a"); S1(woof, popIn(k, 9.3));
    bob(meBox, 6, 0.4, 0.08, 0.03); dogBox.position.y = lerp(-1.1, 0.95, back(seg(k, 12.38, 12.66), 2.2)) + (k > 12.7 ? Math.abs(Math.sin(k * 7)) * 0.06 : 0); drawConf(confB, t, 12.46, 2.05);
    { const u = seg(k, 14.28, 15.2), x = lerp(-5.8, 5.6, u); dogRun.visible = u > 0 && u < 1; dogRun.position.set(x - 0.4, 1.0 + Math.sin(clamp((u - 0.12) / 0.74) * Math.PI) * 1.15, -1.7); dogRun.rotation.z = lerp(0.36, -0.36, clamp((u - 0.12) / 0.74)) * (u > 0.12 && u < 0.86 ? 1 : 0); bob(meLeash, 5, 0.6, 0.02, 0.03); hoop.rotation.z = Math.sin(k * 16) * 0.06 * seg(k, 14.7, 14.75) * (1 - seg(k, 14.75, 15.3)); }
    { let i = 0; while (i < RALLY.length - 2 && k > RALLY[i + 1][0]) i++; const [a, b] = [RALLY[i], RALLY[i + 1]], u = clamp((k - a[0]) / (b[0] - a[0])), lift0 = [1.1, 1.1, 1.3, 0.25, 0.9, 0.3][i]; ball.position.set(lerp(a[1], b[1], u), lerp(a[2], b[2], u) + Math.sin(u * Math.PI) * lift0, -1.3);
      const sw = (a, w = 0.2) => Math.sin(seg(k, a - w * 0.6, a + w) * Math.PI); armP.rotation.z = 0.15 - sw(16.42) * 0.8 - sw(17.42, 0.24) * 1.2; dogPad.rotation.z = sw(15.9) * 0.12 + sw(16.86) * 0.16 + Math.sin(k * 9) * 0.03 * seg(k, 17.7, 17.8); dogPad.position.y = 0.06 + sw(16.86) * 0.25 + (k > 17.75 ? Math.abs(Math.sin(k * 8)) * 0.16 : 0); mePick.rotation.z = -Math.sin(seg(k, 17.6, 17.9) * Math.PI) * -0.12; mePick.scale.y = 1 - Math.sin(seg(k, 17.6, 17.85) * Math.PI) * 0.07; S1(bonk, k > 17.6 && k < 17.95 ? Math.sin(seg(k, 17.58, 17.98) * Math.PI) : 0); S1(score, popIn(k, 17.8)); score.rotation.z = -0.05; }
    waves.forEach((m, i) => { m.position.x = Math.sin(k * 1.5 + i * 1.7) * 0.42 * (i % 2 ? 1 : -1); m.position.y = Math.sin(k * 2.2 + i) * 0.05; });
    float.position.set(-1.55 + Math.sin(k * 0.8) * 0.2, 1.55 + Math.sin(k * 2.2 + 1.5) * 0.08, -2.3); float.rotation.z = Math.sin(k * 1.8) * 0.06; { const u = seg(t, 18.9, 21.2); lilo.position.set(lerp(6.2, 1.0, out3(u)), 1.32 + Math.sin(k * 2.4) * 0.08, -1.0); lilo.rotation.z = Math.sin(k * 2 + 1) * 0.05; } S1(len, popIn(k, 20.1, 0.3));
    bob(meHot, 7, 0, 0.06, 0.03); bob(palHot, 6, 1, 0.06, 0.025); bob(dogBib, 8, 2, 0.08, 0.03); bits.forEach((m, i) => (m.position.y = 0.64 + Math.abs(Math.sin(k * 5 + i * 1.3)) * 0.1)); steams.forEach((m, i) => { const u = (k * 0.55 + i / 3) % 1; m.position.y = 2.25 + u * 2.2; m.scale.set(0.5 + u * 0.6, 0.55 + u * 0.55, 1); m.rotation.z = Math.sin(k * 3 + i * 2) * 0.12; m.visible = u < 0.92; }); lant.forEach((g, i) => (g.rotation.z = Math.sin(k * 2 + i) * 0.05));
    lift.position.y = liftY(t); lift.visible = t > 22.5 && t < 36; rails.visible = t < 8.3 || t > 22.7;   // out of the way while the camera is in the rooms
    works.forEach(({ m, a, r, dy }) => { m.position.y = liftY(a + 0.26) + 2.7 + dy; const u = seg(k, a, a + 0.62); S1(m, u > 0 && u < 1 ? Math.min(out3(clamp(u * 2.2)), 1 - in3(clamp((u - 0.55) / 0.45))) : 0); m.rotation.z = r + u * 0.4; });
    three.forEach(({ m, a }, i) => { const off = i < 2 ? seg(k, 27.2 + i * 0.12, 27.4 + i * 0.12) : seg(k, 28.0, 28.2); S1(m, t > 26 && t < 28.4 ? popIn(k, a, 0.26) * (1 - off) : 0); }); meBack.rotation.z = -0.02 + Math.sin(k * 1.4) * 0.018 - 0.05 * smooth(seg(t, 28.6, 29.4)); dogBack.rotation.z = Math.sin(k * 7) * 0.02 + 0.07 * smooth(seg(t, 28.6, 29.4)); bench.visible = t > 20 && t < 36;
    renderer.render(scene, cam);
  }
  [0, 5, 9, 12, 14, 17, 20, 22, 25, 28].forEach(draw); renderer.compile(scene, cam);
  const tl = gsap.timeline({ paused: true }); const dr = { _t: 0, get t() { return this._t; }, set t(x) { this._t = x; draw(x); } };
  tl.to(dr, { t: DUR, duration: DUR, ease: "none" }, 0); draw(0);
  window.__stageDraw = draw; window.__timelines = window.__timelines || {}; window.__timelines["stage3d"] = tl;
})();
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {}; window.__hf.buildReady["stage3d"] = ready;
