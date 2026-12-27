// "Forty guests, one condo": 40 paper guests at a door, 80 shoes, a lift for 13, a flat of 650 sq ft and one of 2,689. Everything is a pure function of t (seconds).
// Both floors are drawn to scale, 1 unit = 1 foot: 27.1 x 24 and 51.25 x 52.5, cut into 40 equal places. They are areas, not the real floor plans.
import * as T from "./three.module.min.js";
const DUR = 43.2, IMG = "assets/img/";
const INK = "#1d2023", CREAM = "#fbf6ea", RED = "#e4512b", MUST = "#efb136", TEAL = "#3f9c93", WOOD = "#a9713f", LEAF = "#5c8f4a", BLUE = "#2f74c0";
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
const NAMES = "guests shoes host_stool host_joy host_ladle host_oh uncle_tub pot stool ketupat lamp st_knock st_ding st_beep n_aunt n_cat n_bath h_fist".split(" ");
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
// ---------- the cues, all on spoken words (START in tools/build.py) ----------
const Q = { stool: 2.12, wipe1: 3.26, shoes: 4.0, roll: 4.5, lift: 6.3, open: [6.98, 8.36, 8.78, 9.2, 9.6], shut: [8.12, 8.62, 9.04, 9.46], pot: 9.6, wipe2: 10.5, mats: 13.1, mattress: 14.5, wipe3: 15.94, tub: 16.3, wipe4: 18.02, grab: 18.5, pull: 18.84, wide: 19.9, each: 24.3, tables: 25.7, wipe5: 28.66, ding: 29.2, rack: 30.15, sheet: 32.05, cta: 37.04, back: 40.56, knock: [40.9, 41.12, 41.55, 41.75], door: 42.2 };
const COLS = 5, ROWS = 8, SMALL = [27.1, 24], BIG = [51.25, 52.5], TALL = 5.3, KID = new Set([2, 10, 19, 34, 7, 23]);

const ready = (async () => {
  await Promise.all([...NAMES.map((n) => load(n)), ...PAPERS.map((n) => load(n, true)), document.fonts.load("100px Anton")]);
  const grp = (p, x = 0, y = 0, z = 0) => add(p, new T.Group(), x, y, z), S1 = (m, b) => { m.visible = b > 0.02; m.scale.setScalar(Math.max(b, 0.02)); }, popIn = (k, a, d = 0.24) => back(seg(k, a, a + d), 2.4), noise = (m) => { m.castShadow = false; return m; };
  const tint = (n, c, u = 1, v = 1) => (mats["t" + n + c + u + v] ??= (() => { const t = tex["p_" + n].clone(); t.repeat.set(u, v); t.needsUpdate = true; return std({ map: t, color: c }); })());
  const o3 = new T.Object3D(), C3 = new T.Color(), inst = (g, m, n, sc = true) => { const q = new T.InstancedMesh(g, m, n); q.castShadow = sc; q.receiveShadow = true; q.frustumCulled = false; return q; };
  const sheetM = (n) => [std({ map: tex[n], alphaTest: 0.5, side: T.DoubleSide }), new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: tex[n], alphaTest: 0.5 })], [gM, gD] = sheetM("guests"), [sM, sD] = sheetM("shoes");
  const cut = (n, m, d, x0, y0, w, h, s, ax, ay) => { const im = tex[n].image, g = new T.PlaneGeometry(w * s, h * s); g.translate((w / 2 - ax) * s, (ay - h / 2) * s, 0); const uv = g.attributes.uv; for (let k = 0; k < 4; k++) uv.setXY(k, (x0 + uv.getX(k) * w) / im.width, 1 - (y0 + (1 - uv.getY(k)) * h) / im.height); const q = sh(new T.Mesh(g, m), true, false); q.customDepthMaterial = d; return q; };
  // one of the forty; the origin is between the feet
  const guest = (i, h = KID.has(i) ? TALL * 0.7 : TALL * (0.94 + ((i * 7) % 5) * 0.03)) => { const m = cut("guests", gM, gD, 14 + (i % 8) * 350, 14 + Math.floor(i / 8) * 580, 350, 580, h / 505, 175, 565); m.userData.h = h; return m; };
  const shoe = (i, s) => cut("shoes", sM, sD, 14 + (i % 4) * 360, 14 + Math.floor((i % 12) / 4) * 250, 360, 250, s / 300, 150, 222);
  const beat = (k, i, a = 1) => Math.abs(Math.sin(k * 4.6 + i * 1.7)) * 0.16 * a, sway = (k, i, a = 1) => Math.sin(k * 4.6 + i * 1.3) * 0.045 * a;
  const garland = (p, x0, x1, y, z, n, s) => [...Array(n)].map((_, i) => { const u = i / (n - 1), m = add(p, sprite("ketupat", s, 100, 30), lerp(x0, x1, u), y - Math.sin(u * Math.PI) * 0.7, z); return m; });

  // ========== A: the front door, from the inside ==========
  const A = grp(scene), DW = 7.0, DH = 8.3; { const m = tint("mustard", "#f2d79a", 1.4, 2.2); add(A, box(16, 44, 0.6, m), -DW / 2 - 8, 14, -0.3); add(A, box(16, 44, 0.6, m), DW / 2 + 8, 14, -0.3); add(A, box(DW, 26, 0.6, m), 0, DH + 13, -0.3);
    for (const k of [-1, 1]) add(A, box(0.42, DH + 0.2, 0.9, CREAM), k * (DW / 2 + 0.2), DH / 2, 0); add(A, box(DW + 1.25, 0.46, 0.9, CREAM), 0, DH + 0.2, 0); add(A, box(60, 0.4, 40, tint("kraft", "#dcb27d", 5, 3)), 0, -0.2, 14); add(A, box(6.6, 0.16, 3.2, paper("red", 0.7, 0.4)), 0, 0.08, 2.3);
    add(A, box(60, 0.4, 14, tint("teal", "#bfe3dc", 5, 1)), 0, -0.2, -7.6); add(A, box(40, 24, 0.4, tint("teal", "#d5ece6", 3, 2)), 0, 11, -13); }
  const hinge = grp(A, -DW / 2, 0, 0.1); { add(hinge, box(DW, DH, 0.24, paper("red", 0.7, 0.9)), DW / 2, DH / 2, 0); for (const [y, h] of [[2.0, 2.9], [6.0, 3.6]]) for (const k of [0.27, 0.73]) { add(hinge, noise(box(2.3, h, 0.06, "#c23f1d")), DW * k, y, 0.13); add(hinge, noise(box(2.0, h - 0.3, 0.06, "#ee7a55")), DW * k, y, 0.16); } add(hinge, sh(new T.Mesh(new T.SphereGeometry(0.24, 14, 10), flat(MUST))), DW - 0.55, 4.0, 0.36); }
  const crowd = []; { const rows = [7, 7, 7, 7, 6, 6]; let i = 0; const order = [6, 1, 14, 3, 10, 15, 23, 0, 5, 22, 11, 2, 9, 19, 8, 13, 4, 17, 26, 7, 21, 12, 29, 16, 25, 30, 18, 33, 20, 37, 24, 31, 28, 35, 27, 32, 36, 39, 38, 34]; rows.forEach((n, r) => { for (let c = 0; c < n; c++) { const id = order[i++], m = add(A, guest(id, r === 0 && KID.has(id) ? 4.0 : TALL), (c - (n - 1) / 2) * 1.2 + (r % 2 ? 0.3 : 0), 0.02 + r * 0.56, -1.0 - r * 1.05 + ((c * 3) % 7) * 0.11); m.userData = { x: m.position.x, y: m.position.y, r, id }; crowd.push(m); } }); }
  const hostA = [add(A, sprite("host_stool", 0.0052, 350, 1010), -1.75, 0.02, 4.6), add(A, sprite("host_oh", 0.0052, 350, 1010), -1.75, 0.02, 4.6)], stoolA = add(A, sprite("stool", 0.0088, 140, 284), 1.25, 0.02, 5.2), knocks = [0, 1].map(() => add(A, sprite("st_knock", 0.0052, 260, 260), 0, 0, 1.2));
  const garA = garland(A, -5.6, 5.6, 10.6, 0.5, 9, 0.0052), lampA = [-4.1, 4.1].map((x) => add(A, sprite("lamp", 0.0062, 100, 412), x, 0.02, 1.4));

  // ========== B: eighty shoes, all the way to the lift ==========
  const BX = 200, B = grp(scene, BX), LX = 50, LW = 7.4, LH = 8.0; { const m = tint("sky", "#d8ecee", 1.2, 1.2), W = (a, b) => add(B, box(b - a, 16, 0.4, m), (a + b) / 2, 8, -0.2); add(B, box(170, 0.4, 22, tint("kraft", "#e2c08f", 12, 2)), 30, -0.2, 9); W(-30, LX - LW / 2); W(LX + LW / 2, LX + 30); add(B, box(LW, 8.4, 0.4, m), LX, LH + 4.2, -0.2); add(B, box(130, 0.5, 0.14, CREAM), 30, 0.25, 0.08);
    const cols = ["#e4512b", "#3f9c93", "#efb136", "#b8477c", "#2f74c0"]; for (let i = 0; i < 5; i++) { if (i === 4) continue; const x = -8 + i * 11.6, open = i === 2; add(B, box(4.6, 7.6, 0.3, CREAM), x, 3.8, 0.02); if (open) add(B, noise(box(3.8, 7.1, 0.1, "#4a3a34")), x, 3.55, 0.16); else { add(B, box(3.9, 7.1, 0.2, cols[i]), x, 3.55, 0.14); add(B, noise(box(2.9, 2.6, 0.05, "#ffffff")), x, 5.2, 0.26).material = std({ color: "#ffffff", transparent: true, opacity: 0.22 }); add(B, sh(new T.Mesh(new T.SphereGeometry(0.16, 10, 8), flat(MUST))), x + 1.5, 3.5, 0.34); } add(B, noise(tag([String(12 + i)], 0.95, { bg: INK, ink: CREAM, seed: 40 + i })), x + 3.1, 5.6, 0.1); } }
  // the lift, used here and in the lobby
  const liftG = (p, x, col, inner) => { const g = grp(p, x), q = {}; for (const k of [-1, 1]) add(g, box(0.5, LH + 0.3, 0.7, col), k * (LW / 2 + 0.2), LH / 2, 0.1); add(g, box(LW + 1.4, 0.6, 0.7, col), 0, LH + 0.3, 0.1); add(g, box(LW, LH, 0.2, inner), 0, LH / 2, -7.2); add(g, box(0.2, LH, 7, inner), -LW / 2, LH / 2, -3.6); add(g, box(0.2, LH, 7, inner), LW / 2, LH / 2, -3.6); add(g, box(LW, 0.2, 7, "#8d8478"), 0, 0.02, -3.6); q.d = [-1, 1].map((k) => { const d = add(g, box(LW / 2, LH, 0.16, tint("sky", "#b9c6ca", 0.4, 1)), (k * LW) / 4, LH / 2, -0.35); add(d, noise(box(0.06, LH, 0.04, "#7f8a8f")), (-k * LW) / 4 + k * 0.06, 0, 0.1); return d; }); q.set = (u) => q.d.forEach((d, i) => { const k = i ? 1 : -1; d.position.x = k * (LW / 4 + (u * LW) / 2 * 0.97); d.visible = u < 0.98; }); return Object.assign(q, { g }); };
  const lift = liftG(B, LX, "#59636a", tint("mustard", "#f3dba6", 1, 1)); const maxT = add(B, tag(["MAX 13"], 1.35, { bg: INK, ink: MUST, seed: 7 }), LX, LH + 1.6, 0.6); add(B, box(0.7, 1.5, 0.16, "#59636a"), LX + LW / 2 + 1.3, 4.2, 0.1); const btn = add(B, sh(new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.14, 18), new T.MeshStandardMaterial({ color: MUST, emissive: "#7a5200" }))), LX + LW / 2 + 1.3, 4.45, 0.24); btn.rotation.x = Math.PI / 2;
  const pack = (p, ids, x, z0) => ids.map((id, i) => { const r = i < 5 ? 0 : i < 9 ? 1 : 2, c = i < 5 ? i : i < 9 ? i - 5 : i - 9, n = r ? 4 : 5, one = ids.length === 1, m = add(p, guest(id, one ? 3.6 : TALL), one ? x : x + (c - (n - 1) / 2) * 1.35, 0.14 + r * 0.72, z0 - r * 1.3 + ((c * 2) % 5) * 0.12); m.userData = { x: m.position.x, y: m.position.y, id }; return m; });
  const trips = [[1, 0, 14, 3, 13, 5, 22, 11, 9, 8, 4, 17, 26], [6, 10, 15, 7, 21, 12, 29, 16, 25, 30, 18, 33, 20], [23, 37, 24, 31, 28, 35, 27, 32, 36, 39, 38, 2, 19], [34]].map((ids) => pack(B, ids, LX, -1.6)); const potB = add(B, sprite("pot", 0.0098, 380, 670), LX, 0.12, -1.8), beep = add(B, sprite("st_ding", 0.0048, 260, 260), LX + 2.3, 7.9, 1.6);
  const pairs = []; { const r = rng(80); for (let i = 0; i < 40; i++) { const ln = i % 3, x = -6.6 + i * 1.31 + (r() - 0.5) * 0.3, m = add(B, shoe((i * 5 + Math.floor(i / 12)) % 12, 2.5 + (i % 12 === 8 ? 0.3 : 0)), x, 0.02, [1.3, 3.0, 4.9][ln] + (r() - 0.5) * 0.3); m.userData = { a: Q.shoes - 0.6 + i * 0.05, rz: (r() - 0.5) * 0.24, y: m.position.y }; pairs.push(m); } }
  const auntB = add(B, sprite("n_aunt", 0.0052, 350, 1050), 15.2, 0.05, 0.5), catB = add(B, sprite("n_cat", 0.0046, 340, 672), 33.2, 0.04, 2.2), slipB = add(B, sprite("n_bath", 0.0052, 350, 1030), 26.8, 0.05, 0.9), hostB = add(B, sprite("host_oh", 0.0052, 350, 1010), -8.4, 0.02, 5.4);

  // ========== C: the flat, to scale ==========
  const CX = 420, Cg = grp(scene, CX), flatS = [], floorC = add(Cg, box(1, 0.8, 1, tint("kraft", "#e7c795", 3, 3)), 0, -0.42, 0), wallM = [tint("sky", "#c6d8dc", 2, 0.6), tint("mustard", "#ffe7b0", 2, 0.6)];
  const wB = [0, 1].map((k) => add(Cg, box(1, 9, 0.6, wallM[k]), 0, 4.5, 0)), wL = [0, 1].map((k) => add(Cg, box(0.6, 9, 1, wallM[k]), 0, 4.5, 0)), wR = [0, 1].map((k) => add(Cg, box(0.6, 9, 1, wallM[k]), 0, 4.5, 0)); const ground = [tint("teal", "#a9bcbc", 20, 20), tint("cream", "#ffe9bd", 20, 20)].map((m) => add(Cg, box(500, 0.5, 500, m), 0, -1.2, 0));
  const MATC = ["#e4512b", "#efb136", "#3f9c93", "#2f74c0", "#b8477c"], matsC = add(Cg, inst(new T.BoxGeometry(1, 0.1, 1), std({ map: tex.p_cream }), 40, false)); for (let i = 0; i < 40; i++) matsC.setColorAt(i, C3.set(MATC[(i + Math.floor(i / 5) * 2) % 5]));
  const folk = [...Array(40)].map((_, i) => { const m = add(Cg, guest(i)); m.userData = { i, h: m.userData.h, c: i % COLS, r: Math.floor(i / COLS) }; return m; });
  const bed = grp(Cg); { const w = 6.23, d = 3.0; add(bed, box(w, 0.8, d, "#fbf6ea"), 0, 0.4, 0); for (let i = 0; i < 7; i++) add(bed, noise(box(0.28, 0.82, d + 0.03, "#8fb8d8")), -w / 2 + 0.5 + i * 0.87, 0.4, 0); add(bed, box(1.2, 0.5, 2.3, "#ffffff"), -w / 2 + 0.9, 1.0, 0); }
  const fridge = grp(Cg); { add(fridge, box(2.6, 5.6, 2.4, "#dfe6e6"), 0, 2.8, 0); add(fridge, noise(box(2.62, 0.08, 2.42, "#8b979c")), 0, 3.7, 0); add(fridge, box(0.14, 1.2, 0.2, "#59636a"), 0.95, 4.6, 1.25); add(fridge, box(0.14, 1.6, 0.2, "#59636a"), 0.95, 2.6, 1.25); }
  const win = grp(Cg); { add(win, box(9, 5, 0.3, CREAM), 0, 5.4, 0); add(win, noise(box(8.2, 4.2, 0.1, "#24355c")), 0, 5.4, 0.16); add(win, noise(box(0.24, 4.2, 0.14, CREAM)), 0, 5.4, 0.2); const mo = add(win, new T.Mesh(new T.CircleGeometry(0.9, 24), new T.MeshBasicMaterial({ color: "#f3ead2" })), 2.2, 6.2, 0.24), cv = add(win, new T.Mesh(new T.CircleGeometry(0.78, 24), new T.MeshBasicMaterial({ color: "#24355c" })), 2.55, 6.4, 0.25); }
  const garC = garland(Cg, -12, 12, 9.4, 0, 9, 0.0075), rug = add(Cg, noise(tag(["ASA"], 5.2, { px: 190, bg: "#8a5a1a", ink: CREAM, seed: 12 })), 0, 0, 0);
  const fistC = [-1, 1].map((k) => { const f = grp(Cg); add(f, sprite("h_fist", 0.052, 111, 278, 0)); add(f, noise(box(10.4, 120, 0.8, tint("red", "#ffffff", 0.4, 5))), 0.2, 73, -0.4); add(f, noise(box(11.4, 2.8, 1.2, CREAM)), 0.2, 14.4, 0); return f; });
  // ping-pong tables: 9 x 5 feet
  const topT = canvasTex(360, 200, (g) => { g.fillStyle = "#1f6f8f"; g.fillRect(0, 0, 360, 200); g.strokeStyle = "#fff"; g.lineWidth = 8; g.strokeRect(4, 4, 352, 192); g.lineWidth = 4; g.beginPath(); g.moveTo(0, 100); g.lineTo(360, 100); g.stroke(); }), tbl = add(Cg, inst(new T.BoxGeometry(9, 0.24, 5), std({ map: topT }), 40)), net = add(Cg, inst(new T.BoxGeometry(0.14, 0.62, 5.6), std({ color: "#ffffff" }), 40, false)), legs = add(Cg, inst(new T.BoxGeometry(6.4, 2.3, 0.24), std({ color: "#2b3a45" }), 40)), balls = add(Cg, inst(new T.SphereGeometry(0.24, 10, 8), std({ color: "#ff8a3c", emissive: "#7a3000" }), 40, false));

  // ========== D: uncle gets the bathtub ==========
  const DX = 640, D = grp(scene, DX); { const t = canvasTex(256, 256, (g) => { g.fillStyle = "#e6f1ee"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#6fb7ae"; for (const [x, y] of [[4, 4], [132, 4], [4, 132], [132, 132]]) g.fillRect(x, y, 120, 120); g.fillStyle = "rgba(255,255,255,.16)"; for (const [x, y] of [[4, 4], [132, 132]]) g.fillRect(x, y, 120, 120); }, [10, 10]); add(D, box(40, 40, 0.4, std({ map: t })), 0, 14, -3); add(D, box(40, 0.4, 20, tint("cream", "#e6ddc8", 3, 2)), 0, -0.2, 5); add(D, box(0.36, 9, 0.36, "#9aa2a5"), 3.9, 9, -2.4); add(D, box(3.4, 0.36, 0.36, "#9aa2a5"), 2.4, 13.4, -2.4); add(D, cyl(1.0, 0.5, "#9aa2a5"), 0.9, 13.0, -2.0); add(D, box(4.6, 5.2, 0.2, CREAM), -3.4, 10.4, -2.7); add(D, noise(box(3.9, 4.5, 0.1, "#bfe0ea")), -3.4, 10.4, -2.56); add(D, box(6.6, 0.16, 2.6, paper("red", 0.6, 0.3)), 0, 0.08, 3.4); }
  const tubD = add(D, sprite("uncle_tub", 0.0098, 430, 846), 0, 0.06, 0.4), queue = [12, 5, 34].map((i, k) => add(D, guest(i, k === 2 ? 3.6 : TALL), [-3.7, 3.9, 2.3][k], 0.02, [3.4, 3.2, 4.4][k])), dropsD = add(D, inst(new T.SphereGeometry(0.1, 6, 5), new T.MeshBasicMaterial({ color: "#bfe6f2" }), 40, false));

  // ========== E: the private lobby ==========
  const EX = 860, Eg = grp(scene, EX); { const m = tint("kraft", "#f0d6ab", 1.2, 1.4), W = (a, b) => add(Eg, box(b - a, 24, 0.4, m), (a + b) / 2, 10, -0.2); W(-30, -LW / 2); W(LW / 2, 30); add(Eg, box(LW, 18, 0.4, m), 0, LH + 9, -0.2); add(Eg, box(80, 0.4, 30, tint("cream", "#efe3cc", 5, 2)), 0, -0.2, 13); add(Eg, box(9, 0.14, 4, paper("teal", 0.8, 0.4)), 0, 0.07, 4.2); add(Eg, noise(box(LW + 3, 0.3, 0.3, "#8a5a1a")), 0, LH + 1.0, 0.2); }
  const liftE = liftG(Eg, 0, "#8a5a1a", tint("mustard", "#ffe2a0", 1, 1)), inE = pack(Eg, trips[0].map((m) => m.userData.id), 0, -1.6), hostE = add(Eg, sprite("host_joy", 0.0052, 350, 1010), 3.0, 0.02, 5.6), dingE = add(Eg, sprite("st_ding", 0.0052, 260, 260), 2.9, 9.6, 1.4);
  const rack = grp(Eg, -6.6, 0, 3.0); { const w = 7.2; for (let i = 0; i < 6; i++) add(rack, box(w, 0.2, 1.8, WOOD), 0, 0.2 + i * 1.62, 0); for (const k of [-1, 1]) add(rack, box(0.22, 8.4, 1.8, WOOD), (k * w) / 2, 4.2, 0); add(rack, noise(box(w, 8.3, 0.1, "#7c4f2a")), 0, 4.2, -0.86); } rack.scale.setScalar(0.92);
  const rackS = [...Array(40)].map((_, i) => { const m = add(rack, shoe((i * 5 + Math.floor(i / 12)) % 12, i % 12 === 5 ? 0.98 : 1.0), -3.0 + (i % 8) * 0.86, 0.31 + Math.floor(i / 8) * 1.62, 0.2); m.userData = { x: m.position.x, y: m.position.y, a: Q.rack + ((i * 7) % 40) * 0.022 }; return m; });
  { const g = grp(Eg, 6.6, 0, 1.6); add(g, cyl(0.9, 1.7, RED, 14), 0, 0.85, 0); for (let i = 0; i < 7; i++) { const b = add(g, sh(new T.Mesh(new T.ConeGeometry(0.5, 4.2, 4), paper(i % 2 ? "leaf" : "forest"))), Math.sin(i * 0.9) * 0.4, 3.2, Math.cos(i * 0.9) * 0.3); b.rotation.z = -Math.sin(i * 0.9) * 0.5; } } const garE = garland(Eg, -5.5, 5.5, 13.4, 0.6, 9, 0.0052);

  // ---------- cameras: t, target x y z, distance, elevation, azimuth ----------
  const rad = Math.PI / 180, cams = {
    A: [[-2.7, 0, 5.7, 0, 25.5, 1, 0], [-1.3, 0, 5.6, 0, 24.4, 1, 0], [0, 0, 5.6, 0, 23.6, 1, 0], [1.9, 0, 5.5, 0, 22.6, 1, 0], [2.3, 0.3, 5.0, 1, 21.2, 2, 2], [3.5, 0.4, 4.9, 1, 20.6, 2, 3]],
    B: [[3.1, -6.2, 5.2, 0, 22.5, 9, -8], [4.1, -3, 5.2, 0, 23, 10, -7], [4.9, 13, 5.2, 0, 24.5, 11, -4], [5.6, 31, 5.2, 0, 24.5, 9, 2], [6.35, 50, 5.7, 0, 24, 3, 0], [7.4, 50, 5.7, 0, 23.2, 2, 0], [9.5, 50, 5.7, 0, 22.6, 2, 0], [10.7, 50, 5.6, 0, 21.4, 2, 0]],
    C: [[10.4, 0, 6.2, 0, 86, 33, 13], [11.6, 0, 6.2, 0, 81, 36, 9], [13.0, 0, 6.6, 0, 79, 45, 6], [14.1, 0, 6.6, 0, 78, 46, 5], [14.6, 0, 4.6, 9, 46, 32, 3], [16.1, 0, 4.6, 9, 42, 31, 2], [17.9, 0, 7, 0, 101, 38, 0], [18.8, 0, 7, 0, 102, 38, 0], [19.7, 0, 11, 0, 162, 44, 0], [22, 0, 11, 0, 154, 44, -8], [24.2, 0, 12, 0, 148, 48, -10], [25.2, 0, 13, 0, 148, 53, -6], [25.8, 0, 10, 2, 136, 48, -4], [27.0, -1, 4.4, 17, 60, 31, -3], [28.8, 1, 4.4, 17, 54, 30, 3]],
    D: [[15.8, 0, 5.0, 0, 27, 3, -6], [16.4, 0, 5.0, 0, 24, 3, -3], [18.2, 0, 5.1, 0, 21.8, 2, 2]],
    E: [[28.5, 0, 5.9, 0, 27, 3, 0], [29.6, 0, 5.8, 0, 25.4, 3, 0], [30.2, -1.2, 5.2, 0, 24.6, 3, -3], [30.9, -3.6, 5.0, 0, 21.6, 3, -8], [32.4, -3.7, 5.0, 0, 20.4, 3, -9]] };
  const cur = Object.fromEntries(Object.entries(cams).map(([n, K]) => [n, [1, 2, 3, 4, 5, 6].map((i) => mono(K.map((r) => [r[0], i === 4 ? Math.log(r[i]) : r[i]])))])), OFF = { A: 0, B: BX, C: CX, D: DX, E: EX };
  const V = new T.Vector3(), col = (a, b, k) => new T.Color(a).lerp(new T.Color(b), k), sky = (n) => document.getElementById("sky-" + n), bump = (t, a, d) => (t < a ? 0 : Math.exp(-(t - a) / d));
  const look = (n, t, s = 0) => { const [x, y, z, ld, el, az] = cur[n].map((c) => c(t)), d = Math.exp(ld); V.set(x + OFF[n] + Math.sin(t * 91) * s, y + Math.cos(t * 77) * s, z); cam.position.set(V.x + d * Math.sin(az * rad) * Math.cos(el * rad), V.y + d * Math.sin(el * rad), V.z + d * Math.cos(az * rad) * Math.cos(el * rad)); cam.lookAt(V); return d; };
  const light = (x, y, z, R, ox = -0.55, oy = 1.0, oz = 1.0) => { key.target.position.set(x, y, z); key.position.set(x + ox * R * 1.6, y + oy * R * 1.6, z + oz * R * 1.6); const c = key.shadow.camera; c.left = -R; c.right = R; c.top = R; c.bottom = -R; c.near = 1; c.far = R * 5; c.updateProjectionMatrix(); key.shadow.normalBias = 0.02 + R * 0.002; };
  const put = (m, i, x, y, z, sx = 1, sy = 1, sz = 1, ry = 0) => { o3.position.set(x, y, z); o3.rotation.set(0, ry, 0); o3.scale.set(sx, sy, sz); o3.updateMatrix(); m.setMatrixAt(i, o3.matrix); };

  function draw(T0) {
    const late = T0 >= Q.back - 0.1, t = late ? T0 - DUR : T0, k = q12(t), inA = late || t < Q.wipe1 + 0.14, inB = !inA && t < Q.wipe2 + 0.14, inD = t >= Q.wipe3 + 0.14 && t < Q.wipe4 + 0.14, inE = t >= Q.wipe5 + 0.14 && t < Q.sheet + 0.4, off = !late && t >= Q.sheet + 0.4, inC = !inA && !inB && !inD && !inE && !off;
    A.visible = inA; B.visible = inB; Cg.visible = inC; D.visible = inD; Eg.visible = inE; hemi.color.set("#ffffff"); hemi.intensity = 2.1; key.color.set("#fff4de"); key.intensity = 1.6; let warm = 0;
    if (inA) { // ---------- forty faces at the door ----------
      look("A", t, late ? 0 : bump(t, Q.stool + 0.1, 0.1) * 0.08); light(0, 4, 0, 15);
      const kn = late ? Q.knock.reduce((a, q) => a + bump(T0, q, 0.05), 0) : 0, op = late ? back(seg(T0, Q.door, Q.door + 0.46), 1.2) : 1; hinge.rotation.y = -1.92 * op + kn * 0.012 * Math.sin(T0 * 120); hinge.position.x = -DW / 2 + kn * 0.03;
      const st = late ? 0 : popIn(k, Q.stool, 0.2); crowd.forEach((m) => { const u = m.userData, w = (2 * Math.PI * k) / 1.0800; m.position.y = u.y + Math.abs(Math.sin(w / 2 + u.id)) * 0.14 * (1 - st * 0.8); m.rotation.z = Math.sin(w + u.id * 1.3) * 0.05 + st * (0.06 * -Math.sign(u.x - 1)); m.position.x = u.x; m.visible = op > 0.05; });
      hostA.forEach((m, i) => { m.visible = i === (st > 0 ? 1 : 0); m.position.y = 0.02 + Math.abs(Math.sin((2 * Math.PI * k) / 2.16)) * 0.05; }); const f = in3(seg(t, Q.stool - 0.16, Q.stool + 0.06)); stoolA.visible = !late && t > Q.stool - 0.16; stoolA.position.y = 0.02 + (1 - f) * 9; stoolA.rotation.z = (1 - f) * 0.5; stoolA.scale.set(1 + bump(t, Q.stool + 0.06, 0.07) * 0.2, 1 - bump(t, Q.stool + 0.06, 0.07) * 0.24, 1);
      knocks.forEach((m, i) => { const a = Q.knock[i * 2], p = late ? popIn(k + DUR, a, 0.12) * (1 - seg(T0, a + 0.5, a + 0.58)) : 0; S1(m, p); m.position.set([1.5, -0.4][i], [6.0, 7.6][i], 1.4); m.rotation.z = [0.12, -0.14][i] + (Math.floor(k * 12) % 2) * 0.05; });
      garA.forEach((m, i) => (m.rotation.z = Math.sin((2 * Math.PI * k) / 2.16 + i) * 0.1)); lampA.forEach((m, i) => (m.scale.y = 1 + 0.015 * Math.sin((2 * Math.PI * k) / 0.54 + i)));
    }
    if (inB) { // ---------- the shoes, then the lift ----------
      look("B", t, bump(t, Q.pot + 0.06, 0.12) * 0.12); light(clamp(V.x, BX - 10, BX + LX), 4, 0, 17); const fl = seg(t, Q.shoes, Q.lift);
      pairs.forEach((m) => { const u = m.userData, a = popIn(k, u.a, 0.16); S1(m, a); m.position.y = u.y + (1 - Math.min(1, seg(k, u.a, u.a + 0.16))) * 2.4; m.rotation.z = u.rz; });
      hostB.position.y = 0.02 + beat(k, 1, 0.5); auntB.position.y = 0.05 + beat(k, 2, 0.8); auntB.rotation.z = sway(k, 3); catB.scale.y = 1 + 0.02 * Math.sin(k * 6); slipB.rotation.z = Math.sin(k * 8) * 0.16; slipB.position.y = 0.05 + Math.abs(Math.sin(k * 8)) * 0.5;
      let u = 0; Q.open.forEach((a, i) => { const s = Q.shut[i] ?? 99; u = Math.max(u, inOut(seg(t, a, a + (i ? 0.12 : 0.26))) * (1 - inOut(seg(t, s, s + (i ? 0.1 : 0.16))))); }); lift.set(u); const n = Q.shut.filter((s) => t > s + 0.14).length;
      trips.forEach((g, i) => g.forEach((m, j) => { m.visible = B.visible && i === n; const v = m.userData; m.position.y = v.y + beat(k, j, 0.6); m.rotation.z = sway(k, j); })); potB.visible = n === 4; potB.position.y = 0.12; potB.rotation.z = Math.sin(k * 9) * 0.02; potB.scale.y = 1 + 0.03 * Math.sin(k * 9);
      S1(beep, popIn(k, Q.pot + 0.12, 0.16)); beep.rotation.z = -0.14 + (Math.floor(k * 12) % 2) * 0.05; maxT.visible = false; maxT.rotation.z = bump(t, 7.56, 0.3) * 0.16 * Math.sin((t - 7.5) * 30); btn.material.emissiveIntensity = Math.floor(t * 4) % 2;
    }
    if (inC) { // ---------- the same forty people, two floors ----------
      const g0 = seg(t, Q.pull, Q.pull + 0.95), u = t < Q.pull ? 0 : 1 - Math.pow(1 - g0, 4) * Math.cos(g0 * 5.5), strain = seg(t, Q.grab, Q.pull) * (t < Q.pull ? 1 : 0); warm = smooth(seg(t, Q.pull, Q.pull + 0.6));
      const W = lerp(SMALL[0], BIG[0], u) + strain * 0.5 * Math.sin(t * 60), H = lerp(SMALL[1], BIG[1], u), cw = W / COLS, ch = H / ROWS, d = look("C", t, bump(t, Q.mattress + 0.02, 0.1) * 0.35 + strain * 0.12); light(CX, 0, 0, lerp(24, 46, Math.max(0, Math.min(1, u))) , -0.6, 1.3, 0.8);
      floorC.scale.set(W + 1.2, 1, H + 1.2); for (let i = 0; i < 2; i++) { const v = (warm > 0.5 ? 1 : 0) === i; wB[i].visible = wL[i].visible = wR[i].visible = ground[i].visible = v; wB[i].scale.x = W + 1.2; wB[i].position.z = -H / 2 - 0.3; for (const [w, q] of [[wL[i], -1], [wR[i], 1]]) { w.scale.z = H + 0.6; w.position.x = q * (W / 2 + 0.3); } }
      const m1 = seg(k, Q.mats, Q.mats + 0.5), m2 = bump(t, Q.each, 0.5), cell = (c, r) => [(c + 0.5) * cw - W / 2, (r + 0.5) * ch - H / 2];
      for (let i = 0; i < 40; i++) { const [x, z] = cell(i % COLS, Math.floor(i / COLS)), a = clamp(m1 * 2.4 - (i % COLS + Math.floor(i / COLS)) * 0.13), b = a <= 0 ? 0.001 : back(a, 1.6); put(matsC, i, x, 0.06 + m2 * 0.25 * Math.abs(Math.sin(i + t * 9)), z, (cw - 0.36) * b, 1, (ch - 0.36) * b); } matsC.instanceMatrix.needsUpdate = true; matsC.visible = t > Q.mats;
      const tb = t > Q.tables - 0.1, onBed = 37; folk.forEach((m) => { const { i, c, r, h } = m.userData, [x, z] = cell(c, r), tight = 1 - Math.max(0, Math.min(1, u)); let y = 0.1, dx = 0, dz = 0; if (i === 0) y = 5.6; const bd = i === onBed ? seg(t, Q.mattress - 0.1, Q.mattress + 0.3) : 0; if (i === onBed && t > Q.mattress - 0.1 && t < Q.pull) y = 0.9 + Math.sin(Math.PI * bd) * 3.2;
        const cheer = seg(t, Q.pull + 0.3, Q.pull + 0.8) * (t < 21.4 ? 1 : 0.35), j = Math.abs(Math.sin(k * 6 + i * 2.1)); y += beat(k, i, 0.7 * tight) + cheer * j * 1.3; if (tb) { const p = seg(k, Q.tables + (i % 13) * 0.02, Q.tables + 0.3 + (i % 13) * 0.02); dx = -cw * 0.0; dz = lerp(0, -ch * 0.36, p); y += Math.sin(Math.PI * p) * 2.6; if (i === 0) y = lerp(5.6, 0.1, p) + Math.sin(Math.PI * p) * 2.6; }
        m.position.set(x + dx + tight * Math.sin(k * 5 + i) * 0.06, y, z + dz); m.rotation.z = sway(k, i, 0.6 + tight * 0.8) + (i === onBed && t > Q.mattress && t < Q.pull ? 0.02 : 0); m.rotation.y = cur.C[5](t) * rad; });
      { const [x, z] = cell(0, 0), p = seg(t, Q.tables, Q.tables + 0.2); fridge.position.set(x, -p * 7, z); fridge.visible = p < 1; }
      { const f = in3(seg(t, Q.mattress - 0.26, Q.mattress)), [x, z] = cell(onBed % COLS, 7); bed.visible = t > Q.mattress - 0.26 && t < Q.pull; bed.position.set(x, 0.12 + (1 - f) * 26, z); bed.rotation.z = (1 - f) * 0.4; bed.scale.y = 1 - bump(t, Q.mattress, 0.08) * 0.5; }
      win.position.set(lerp(3, 8, u), 0, -H / 2 + 0.1); win.scale.setScalar(lerp(1, 1.25, u)); garC.forEach((m, i) => { const s = i / 8; m.position.set(lerp(-W / 2 + 1, W / 2 - 1, s), 10.6 - Math.sin(s * Math.PI) * 1.2, -H / 2 + 0.6); m.rotation.z = Math.sin(k * 3 + i) * 0.1; m.scale.setScalar(lerp(1, 1.5, u)); }); rug.visible = false;
      fistC.forEach((f, i) => { const s = i ? 1 : -1, a = out3(seg(t, Q.grab - 0.32, Q.grab)), b = in3(seg(t, Q.pull + 1.0, Q.pull + 1.45)); f.visible = t > Q.grab - 0.32 && b < 1; f.position.set(s * (W / 2 + 0.6), 8.4 + (1 - a) * 70 + b * 90, 3); f.rotation.z = s * -0.3; f.scale.setScalar(0.62); });
      for (const m of [tbl, net, legs, balls]) m.visible = tb; if (tb) for (let i = 0; i < 40; i++) { const [x, z] = cell(i % COLS, Math.floor(i / COLS)), a = Q.tables + (i % 13) * 0.02, f = in3(seg(k, a - 0.06, a + 0.2)), y = (1 - f) * 34, sq = 1 - bump(t, a + 0.2, 0.06) * 0.3, zz = z + ch * 0.12; put(tbl, i, x, y + 2.5 * sq, zz); put(net, i, x, y + 2.92 * sq, zz); put(legs, i, x, y + 1.15 * sq, zz, 1, sq, 1); const p = t * 2.1 + i * 0.37, w = Math.abs((p % 2) - 1) * 2 - 1; put(balls, i, x + w * 3.6, y + 2.8 + Math.abs(Math.sin(p * Math.PI)) * 1.9, zz, f >= 1 ? 1 : 0.001, f >= 1 ? 1 : 0.001, f >= 1 ? 1 : 0.001); } if (tb) for (const m of [tbl, net, legs, balls]) m.instanceMatrix.needsUpdate = true;
    }
    if (inD) { // ---------- somebody has to ----------
      look("D", t, bump(t, Q.tub + 0.02, 0.1) * 0.12); light(DX, 4, 0, 13); tubD.position.y = 0.06 + bump(t, Q.tub, 0.12) * 0.6; tubD.rotation.z = Math.sin(k * 5) * 0.018; queue.forEach((m, i) => { m.position.y = 0.02 + beat(k, i, 0.7); m.rotation.z = sway(k, i); });
      for (let i = 0; i < 40; i++) { const p = (t * 1.6 + i * 0.137) % 1; put(dropsD, i, 0.9 + Math.sin(i * 2.4) * (0.4 + p * 0.9), 12.7 - p * 6.6, -1.2 + Math.cos(i * 1.9) * 0.5, 1, 2.4, 1); } dropsD.instanceMatrix.needsUpdate = true;
    }
    if (inE) { // ---------- a lobby of your own ----------
      look("E", t); light(EX + V.x - EX, 4, 0, 16); liftE.set(inOut(seg(t, Q.ding + 0.1, Q.ding + 0.5))); inE_(k, t); hostE.position.y = 0.02 + beat(k, 1, 0.8); hostE.rotation.z = sway(k, 1); S1(dingE, popIn(k, Q.ding, 0.16) * (1 - seg(k, Q.ding + 0.75, Q.ding + 0.85))); dingE.rotation.z = 0.12 + (Math.floor(k * 12) % 2) * 0.05;
      rackS.forEach((m, i) => { const u = m.userData, f = seg(k, u.a, u.a + 0.3), e = out3(f); m.visible = f > 0; m.position.set(lerp(6 + (i % 5), u.x, e), lerp(0.4, u.y, e) + Math.sin(Math.PI * f) * 3.4, lerp(3.5, 0.2, e)); m.rotation.z = (1 - e) * 5; }); garE.forEach((m, i) => (m.rotation.z = Math.sin(k * 3 + i) * 0.1));
    }
    sky("day").style.opacity = 1; sky("out").style.opacity = inC ? warm : 0; sky("night").style.opacity = 0; if (off) renderer.clear(); else renderer.render(scene, cam);
  }
  const inE_ = (k) => inE.forEach((m, j) => { m.position.y = m.userData.y + beat(k, j, 0.6); m.rotation.z = sway(k, j); });
  [0, 2.5, 3.5, 5, 6.5, 7.5, 9.8, 11, 14, 15, 17, 19, 22, 26.5, 29.5, 31, 41, 43].forEach(draw); renderer.compile(scene, cam);
  const tl = gsap.timeline({ paused: true }); const dr = { _t: 0, get t() { return this._t; }, set t(x) { this._t = x; draw(x); } };
  tl.to(dr, { t: DUR, duration: DUR, ease: "none" }, 0); draw(0);
  window.__stageDraw = draw; window.__timelines = window.__timelines || {}; window.__timelines["stage3d"] = tl;
})();
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {}; window.__hf.buildReady["stage3d"] = ready;
