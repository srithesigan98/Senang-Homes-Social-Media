// "The Dotted Line": One Seputeh's dual-key layout (DKC) as a paper model that gets cut in two. Everything is a pure function of t (seconds).
// The flat follows the public DKC plan on senanghomes.com, simplified. Plan pixels become units with u(px, py): 100 px = 1 unit, the front door faces the camera (+z).
import * as T from "./three.module.min.js";
const DUR = 34.9, IMG = "assets/img/";
const INK = "#1d2023", CREAM = "#fbf6ea", RED = "#e4512b", MUST = "#efb136", TEAL = "#3f9c93", KRAFT = "#b98a57", WOOD = "#a9713f", LEAF = "#5c8f4a";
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
const scene = new T.Scene(); scene.fog = new T.Fog(MUST, 60, 200);
const cam = new T.PerspectiveCamera(36, 1080 / 1920, 0.3, 400);
scene.add(new T.HemisphereLight("#ffffff", "#e8dcc8", 2.0));
const key = new T.DirectionalLight("#fff4de", 1.7); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0008; key.shadow.normalBias = 0.02; key.shadow.radius = 3; scene.add(key, key.target);

const loader = new T.TextureLoader(); const tex = {};
const load = async (n, rep) => { const t = await loader.loadAsync(IMG + n + ".webp"); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; tex[n] = t; };
const NAMES = ["mum", "you", "tenant", "noodles", "sc_a", "sc_b", "key_red", "key_teal", "key_must", "tw_front", "tw_side", "bld0", "bld1", "bld2", "bld3", "bld4", "bld5"];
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

const ready = (async () => {
  await Promise.all([...NAMES.map((n) => load(n)), ...PAPERS.map((n) => load(n, true)), document.fonts.load("100px Anton")]);
  const down = (m) => { m.rotation.x = -Math.PI / 2; return m; };

  // ---------- the cutting mat ----------
  const D = new T.Group(); scene.add(D);
  const matTex = canvasTex(1000, 1000, (g) => { g.fillStyle = "#24507f"; g.fillRect(0, 0, 1000, 1000); const r = rng(3); for (let i = 0; i < 5000; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,.035)" : "rgba(0,0,0,.05)"; g.fillRect(r() * 1000, r() * 1000, 3, 3); }
    for (let i = 0; i <= 5; i++) { g.fillStyle = i % 5 ? "rgba(214,232,244,.30)" : "rgba(214,232,244,.62)"; const w = i % 5 ? 4 : 8; g.fillRect(i * 200 - w / 2, 0, w, 1000); g.fillRect(0, i * 200 - w / 2, 1000, w); } }, [16, 16]);
  add(D, down(sh(new T.Mesh(new T.PlaneGeometry(80, 80), std({ map: matTex })), false)), 0, -0.02, 0);
  { const g = new T.Group(); add(g, box(1.1, 0.06, 12, paper("mustard", 0.3, 2)), 0, 0.03, 0); for (let i = 0; i <= 48; i++) add(g, box(i % 4 ? 0.28 : 0.5, 0.02, 0.035, INK), 0.55 - (i % 4 ? 0.14 : 0.25), 0.065, -5.8 + i * 0.24).castShadow = false; g.rotation.y = 0.07; add(D, g, -7.0, 0, -1.0); } // ruler
  { const g = new T.Group(), b = add(g, cyl(0.16, 6, paper("red", 0.3, 1), 6), 0, 0.17, 0); b.rotation.x = Math.PI / 2; const c = add(g, sh(new T.Mesh(new T.ConeGeometry(0.16, 0.55, 6), flat("#e8c79a"))), 0, 0.17, -3.27); c.rotation.x = -Math.PI / 2; const l = add(g, sh(new T.Mesh(new T.ConeGeometry(0.06, 0.2, 6), flat(INK))), 0, 0.17, -3.45); l.rotation.x = -Math.PI / 2; g.rotation.y = -0.5; add(D, g, 6.4, 0, -3.6); } // pencil
  { const r = rng(12); for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = 6.6 + r() * 5, s = new T.Shape(); for (let k = 0; k < 4; k++) { const q = (k / 4) * 6.28 + r() * 0.9, w = 0.16 + r() * 0.3; k ? s.lineTo(Math.cos(q) * w, Math.sin(q) * w) : s.moveTo(Math.cos(q) * w, Math.sin(q) * w); } const m = down(sh(new T.Mesh(new T.ShapeGeometry(s), flat([CREAM, MUST, TEAL, RED, "#8fc0ee"][i % 5])))); add(D, m, Math.cos(a) * d, 0.012 + r() * 0.02, Math.sin(a) * d * 1.05); } } // offcuts

  // ---------- the flat, from the plan ----------
  const X = (p) => (600 - p) / 100, Z = (p) => (870 - p) / 100, FY = 0.12, H0 = 0.95, HOME = new T.Group(); scene.add(HOME);
  const side = (cx, cz) => { const pivot = new T.Group(), g = new T.Group(), walls = new T.Group(); pivot.position.set(cx, 0, cz); g.position.set(-cx, 0, -cz); walls.position.y = FY; pivot.add(g); g.add(walls); HOME.add(pivot); return { pivot, g, walls, cx, cz }; };
  const A = side(0.41, 0.06), B = side(-0.3, 0.06); // A: the studio with its own bath and sink. B: everything else
  const planks = (a, b, c) => canvasTex(512, 512, (g) => { const r = rng(6); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * 64, 0, 64, 512); g.fillStyle = c; g.fillRect(i * 64, 0, 3, 512); const y = r() * 512; g.fillRect(i * 64, y, 64, 3); } }, [0.42, 0.42]);
  const tiles = (a, b) => canvasTex(256, 256, (g) => { g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.strokeStyle = b; g.lineWidth = 6; for (let i = 0; i <= 256; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } }, [0.9, 0.9]);
  const shape = (pts, grow = 0) => { const s = new T.Shape(); pts.forEach(([a, b], i) => (i ? s.lineTo(X(a), -Z(b)) : s.moveTo(X(a), -Z(b)))); s.closePath(); return s; };
  const ground = (S, pts, m, y, h) => { const e = sh(new T.Mesh(new T.ExtrudeGeometry(shape(pts), { depth: h, bevelEnabled: false }), [m, flat(CREAM)])); e.rotation.x = -Math.PI / 2; return add(S.g, e, 0, y, 0); };
  const PA = [[181, 401], [671, 401], [671, 728], [559, 728], [559, 864], [181, 864]], PB = [[671, 401], [1021, 401], [1021, 1340], [305, 1340], [305, 864], [559, 864], [559, 728], [671, 728]];
  const woodA = std({ map: planks("#79c2b8", "#6bb6ac", "#4d978d") }), woodB = std({ map: planks("#f3c866", "#ecbc50", "#c8942c") }), tileA = std({ map: tiles("#d8efe9", "#a9d3ca") }), tileB = std({ map: tiles("#fbefd0", "#e3cb95") });
  ground(A, PA, woodA, 0, FY); ground(B, PB, woodB, 0, FY);
  const rect = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
  ground(A, rect(323, 738, 550, 853), tileA, FY, 0.012); ground(A, rect(203, 738, 303, 864), tileA, FY, 0.012); ground(B, rect(325, 875, 555, 1007), tileB, FY, 0.012); ground(B, rect(828, 418, 1002, 727), tileB, FY, 0.012); ground(B, rect(690, 1243, 1002, 1340), tileB, FY, 0.012); ground(B, rect(687, 418, 812, 590), tileB, FY, 0.012);
  // walls are one unit high here and stretched to H; plan edges are ink on top, paper on the sides
  const wm = (() => { const s = flat("#f4ead4"), t = flat(INK); return [s, s, t, s, s, s]; })();
  const wall = (S, a, b, c, d, h = 1, m = wm) => add(S.walls, box((c - a) / 100, h, (d - b) / 100, m), X((a + c) / 2), h / 2, Z((b + d) / 2));
  const glass = std({ color: "#a9d8ea" }), gm = [glass, glass, flat(INK), glass, glass, glass];
  // A: studio
  wall(A, 181, 401, 671, 419); wall(A, 181, 419, 203, 720); wall(A, 181, 720, 203, 864, 0.5); wall(A, 655, 419, 671, 435); wall(A, 655, 506, 671, 728); wall(A, 203, 718, 303, 730, 0.9, gm); wall(A, 303, 718, 478, 736); wall(A, 550, 712, 671, 728); wall(A, 303, 736, 323, 864); wall(A, 545, 728, 559, 864); wall(A, 323, 850, 545, 864); wall(A, 203, 852, 303, 864, 0.5);
  // B: the rest
  wall(B, 671, 401, 716, 419); wall(B, 814, 401, 1021, 419); wall(B, 1002, 419, 1021, 1240); wall(B, 671, 419, 687, 435); wall(B, 671, 506, 687, 744); wall(B, 812, 419, 828, 597); wall(B, 780, 582, 812, 597); wall(B, 828, 727, 1002, 744); wall(B, 559, 728, 671, 744); wall(B, 559, 744, 573, 930); wall(B, 305, 864, 559, 880); wall(B, 305, 880, 325, 1340); wall(B, 325, 1005, 573, 1023); wall(B, 664, 862, 680, 1244);
  wall(B, 325, 1326, 690, 1340, 0.62, gm); wall(B, 690, 1230, 1002, 1243, 0.9, gm); wall(B, 690, 1330, 1021, 1340, 0.42, gm); wall(B, 1009, 1240, 1021, 1330, 0.42, gm); wall(B, 680, 1244, 692, 1340, 0.62, gm);
  // a door: one leaf hung on its edge. w along +x from the hinge
  const doorLeaf = (w, h, c, dk, two = true) => { const g = new T.Group(), th = Math.min(0.09, w * 0.06); add(g, box(w, h, th, paper(c, 0.4, 0.8)), w / 2, h / 2, 0); for (const s of [1, -1]) { for (const [y, k] of [[0.3, 0.38], [0.74, 0.36]]) add(g, box(w * 0.62, h * k, 0.012, dk), w / 2, h * y, s * (th / 2 + 0.004)); add(g, sh(new T.Mesh(new T.SphereGeometry(w * 0.055, 16, 12), flat(CREAM))), w * 0.88, h * 0.5, s * (th / 2 + w * 0.05)); } return g; };
  const front = doorLeaf(0.98, 1, "red", "#c23f1d"); add(B.walls, front, X(814), 0, Z(410)); // the one front door: hinge on the left as you face it
  const inA = doorLeaf(0.71, 1, "teal", "#2d7b73"); add(A.walls, inA, X(663), 0, Z(435)); inA.rotation.y = Math.PI / 2; // into the studio
  const inB = doorLeaf(0.93, 1, "mustard", "#cf9420"); add(B.walls, inB, X(780), 0, Z(590)); // into the main home

  // furniture
  const f = (S, a, b, c, d, h, m, y = 0) => add(S.g, box(Math.abs(c - a) / 100, h, Math.abs(d - b) / 100, M(m)), X((a + c) / 2), FY + y + h / 2, Z((b + d) / 2));
  const round = (S, x, y, r, h, m, y0 = 0) => add(S.g, cyl(r, h, m), X(x), FY + y0 + h / 2, Z(y));
  const plant = (S, x, y, s = 1) => { round(S, x, y, 0.1 * s, 0.18 * s, "#c96f43"); const r = rng(x); for (let i = 0; i < 7; i++) { const l = sh(new T.Mesh(new T.ConeGeometry(0.075 * s, 0.42 * s, 4), flat(i % 2 ? LEAF : "#447a3c"))); l.rotation.set((r() - 0.5) * 1.5, r() * 6, (r() - 0.5) * 1.5); add(S.g, l, X(x), FY + 0.32 * s, Z(y)); } };
  const bedV = (S, a, b, c, d, bl, up = 1) => { f(S, a - 4, up > 0 ? b - 8 : d, c + 4, up > 0 ? b + 4 : d + 10, 0.62, paper("kraft")); f(S, a, b, c, d, 0.3, paper("cream")); f(S, a - 3, up > 0 ? b + 78 : b - 2, c + 3, up > 0 ? d + 3 : d - 78, 0.35, paper(bl, 0.5, 0.5)); f(S, a - 3, up > 0 ? b + 78 : d - 92, c + 3, up > 0 ? b + 92 : d - 78, 0.37, CREAM); for (const k of [0.27, 0.73]) { const x = a + (c - a) * k, y = up > 0 ? b + 36 : d - 36; f(S, x - 30, y - 20, x + 30, y + 20, 0.12, CREAM, 0.3); } };
  const lamp = (S, x, y) => { f(S, x - 17, y - 17, x + 17, y + 17, 0.3, paper("kraft")); round(S, x, y, 0.1, 0.2, "#ffe9b0", 0.3); };
  const wc = (S, x, y, dir) => { f(S, x - 24, y + (dir > 0 ? 28 : -46), x + 24, y + (dir > 0 ? 46 : -28), 0.42, CREAM); const m = round(S, x, y, 0.19, 0.26, CREAM); m.scale.z = 1.35; const s = round(S, x, y, 0.13, 0.02, "#b9d4d6", 0.26); s.scale.z = 1.35; };
  const sink = (S, x, y, w, d) => { f(S, x - w, y - d, x + w, y + d, 0.03, "#93b7bd", 0.5); add(S.g, box(0.03, 0.2, 0.03, "#7d8a8e"), X(x - w * 0.9), FY + 0.62, Z(y)); };
  bedV(A, 322, 428, 472, 612, "red"); lamp(A, 304, 446); lamp(A, 490, 446); f(A, 205, 421, 258, 596, 0.8, paper("kraft")); for (let i = 0; i < 8; i++) f(A, 212, 432 + i * 20, 250, 440 + i * 20, 0.02, [RED, CREAM, MUST, TEAL][i % 4], 0.8); f(A, 205, 604, 258, 715, 0.45, paper("cream")); f(A, 268, 640, 304, 690, 0.3, paper("mustard", 0.3, 0.3)); f(A, 300, 640, 306, 690, 0.6, paper("mustard", 0.3, 0.3));
  f(A, 604, 512, 654, 708, 0.5, paper("cream")); sink(A, 629, 620, 18, 26); f(A, 632, 520, 654, 590, 0.32, paper("red", 0.3, 0.3), 0.5); wc(A, 438, 806, 1); f(A, 482, 822, 544, 848, 0.5, paper("cream")); sink(A, 514, 835, 16, 9); add(A.g, box(0.02, 0.7, 1.1, glass), X(402), FY + 0.35, Z(795)); f(A, 214, 760, 290, 830, 0.4, CREAM); round(A, 252, 795, 0.24, 0.02, "#8d9a9c", 0.4);
  { const g = new T.Group(), q = { g }; f(q, 330, 1160, 522, 1308, 0.3, paper("cream")); f(q, 408, 1157, 525, 1311, 0.35, paper("blue", 0.5, 0.5)); f(q, 396, 1157, 410, 1311, 0.37, CREAM); f(q, 322, 1156, 334, 1312, 0.62, paper("kraft")); for (const y of [1196, 1272]) f(q, 346, y - 30, 386, y + 30, 0.12, CREAM, 0.3); B.g.add(g); }
  lamp(B, 346, 1126); f(B, 328, 1026, 566, 1082, 0.8, paper("kraft")); for (let i = 0; i < 9; i++) f(B, 340 + i * 24, 1034, 350 + i * 24, 1074, 0.02, [CREAM, RED, TEAL, MUST][i % 4], 0.8); f(B, 616, 1168, 662, 1310, 0.45, paper("cream")); f(B, 572, 1216, 604, 1262, 0.32, paper("red", 0.3, 0.3));
  wc(B, 438, 926, -1); f(B, 482, 884, 554, 912, 0.5, paper("cream")); sink(B, 516, 898, 16, 9); add(B.g, box(0.02, 0.7, 1.2, glass), X(402), FY + 0.35, Z(942));
  f(B, 940, 420, 1000, 725, 0.5, paper("cream")); f(B, 832, 672, 940, 725, 0.5, paper("cream")); f(B, 894, 420, 940, 474, 0.5, paper("cream")); f(B, 830, 421, 892, 486, 0.92, paper("sky", 0.4, 0.4)); f(B, 829.5, 669.5, 890, 726, 0.9, paper("red", 0.4, 0.4)); sink(B, 970, 508, 18, 24); f(B, 946, 588, 996, 642, 0.02, INK, 0.5); for (const [x, y] of [[958, 602], [984, 602], [958, 628], [984, 628]]) round(B, x, y, 0.09, 0.02, RED, 0.52);
  f(B, 846, 806, 996, 882, 0.06, paper("kraft"), 0.42); for (const x of [862, 980]) f(B, x - 5, 830, x + 5, 858, 0.42, WOOD); for (const x of [888, 958]) for (const [y, k] of [[782, -1], [906, 1]]) { f(B, x - 21, y - 18, x + 21, y + 18, 0.26, paper("teal", 0.3, 0.3)); f(B, x - 21, y + k * 16 - 4, x + 21, y + k * 16 + 4, 0.56, paper("teal", 0.3, 0.3)); }
  ground(B, rect(756, 958, 902, 1192), std({ map: tiles("#f6e7c9", "#e4512b") }), FY + 0.012, 0.015); f(B, 902, 950, 998, 1198, 0.26, paper("red", 0.5, 0.8)); f(B, 966, 949, 999, 1199, 0.56, paper("red", 0.3, 0.8)); for (const y of [958, 1190]) f(B, 900.5, y - 8.5, 1000, y + 8.5, 0.42, paper("red", 0.5, 0.3)); for (const [y, c] of [[994, CREAM], [1070, MUST], [1146, TEAL]]) f(B, 936, y - 22, 962, y + 22, 0.3, c, 0.26);
  round(B, 832, 1056, 0.36, 0.3, paper("cream")); round(B, 832, 1056, 0.1, 0.12, LEAF, 0.3); f(B, 682, 900, 718, 1206, 0.3, paper("kraft")); f(B, 684, 990, 692, 1128, 0.52, INK, 0.3);
  { const t = canvasTex(256, 128, (g) => { g.fillStyle = "#4f9a45"; g.fillRect(0, 0, 256, 128); g.strokeStyle = CREAM; g.lineWidth = 5; g.strokeRect(10, 10, 236, 108); g.beginPath(); g.moveTo(128, 10); g.lineTo(128, 118); g.stroke(); g.beginPath(); g.arc(128, 64, 24, 0, 7); g.stroke(); }); const m = new T.Mesh(new T.PlaneGeometry(1.3, 0.48), std({ map: t })); m.rotation.y = -Math.PI / 2; add(B.g, m, X(694), FY + 0.56, Z(1059)); }
  plant(B, 700, 886); plant(B, 700, 1190); plant(B, 962, 1284, 1.3); plant(B, 978, 440, 0.8); f(B, 705, 1262, 752, 1312, 0.26, paper("leaf", 0.3, 0.3)); plant(A, 566, 436, 1.1);

  // the dotted line, on top of the shared wall
  const PATH = [[-0.71, 12], [-0.71, 1.34], [0.41, 1.34], [0.41, 0.06], [18, 0.06]], cum = [0]; for (let i = 1; i < PATH.length; i++) cum.push(cum[i - 1] + Math.hypot(PATH[i][0] - PATH[i - 1][0], PATH[i][1] - PATH[i - 1][1]));
  const at = (s) => { let i = 0; while (i < PATH.length - 2 && s > cum[i + 1]) i++; const k = (s - cum[i]) / (cum[i + 1] - cum[i]), [a, b] = [PATH[i], PATH[i + 1]]; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), Math.atan2(b[0] - a[0], -(b[1] - a[1]))]; };
  const S0 = 12 - 4.69, S1 = cum[3] + 3.8, dashes = []; for (let s = S0 + 0.1; s < S1; s += 0.36) { const [x, z, a] = at(s + 0.1); const m = box(0.13, 0.03, 0.22, CREAM); m.castShadow = false; m.rotation.y = -a; m.userData.s = s; HOME.add(m); m.position.set(x, 0, z); dashes.push(m); }

  // the scissors
  const SC = 0.0033, sc = new T.Group(); scene.add(sc); const scIn = new T.Group(); scIn.rotation.x = -Math.PI / 2; sc.add(scIn); const blades = [sprite("sc_a", SC, 350, 730), sprite("sc_b", SC, 350, 730)]; blades.forEach((b, i) => { b.position.z = i * 0.05; scIn.add(b); });

  // labels on the furniture
  const T1 = [["BED", 2.04, 1.25, 3.4, "teal", 5.5], ["BATH", 1.55, 1.35, 0.75, "teal", 6.08], ["SINK", -0.12, 1.75, 1.9, "teal", 6.88]].map(([n, x, y, z, c, t], i) => { const m = tag([n], 0.72, { bg: CREAM, seed: 40 + i }); A.g.add(m); m.position.set(x, y, z); return { m, t, S: A, off: 8.35 }; });
  const T2 = [["KITCHEN", -3.3, 0.7, 5.1, 9.42], ["SOFA", -1.95, 1.0, -1.7, 10.08], ["BED", 1.35, 1.0, -2.5, 11.26], ["BATH", 3.55, 1.2, -1.1, 11.63]].map(([n, x, y, z, t], i) => { const m = tag([n], 1.0, { bg: CREAM, seed: 50 + i }); B.g.add(m); m.position.set(x, y, z); return { m, t, S: B, off: 12.25 }; });
  const bowl = sprite("noodles", 0.0026, 260, 500); A.g.add(bowl);
  // footprints through both open doors, and the tape that joins the halves
  const steps = [[2.6, 3.0], [1.9, 2.55], [1.1, 2.9], [0.5, 3.5], [-0.2, 4.0], [-0.95, 4.0], [-1.35, 3.45], [-1.4, 2.7], [-1.45, 1.9], [-1.75, 1.15], [-2.0, 0.35], [-2.1, -0.5], [-2.15, -1.3]].map(([x, z], i, a) => { const g = new T.Group(), q = a[Math.min(i + 1, a.length - 1)], p = a[Math.max(i - 1, 0)], an = Math.atan2(q[0] - p[0], -(q[1] - p[1])), k = i % 2 ? 0.11 : -0.11; const s = down(sh(new T.Mesh(new T.CircleGeometry(0.115, 18), flat(RED)), false)); s.scale.y = 1.5; const h = down(sh(new T.Mesh(new T.CircleGeometry(0.08, 16), flat(RED)), false)); add(g, s, 0, 0, 0); add(g, h, 0, 0, 0.27); g.rotation.y = -an; add(HOME, g, x + k * Math.cos(an), FY + 0.03, z + k * Math.sin(an)); return g; });
  const tapes = [[-0.71, 1.75, 0.0, 22.75], [2.35, 0.06, Math.PI / 2, 22.92]].map(([x, z, ry, t], i) => { const g = new T.Group(), m = box(1.9, 0.02, 0.4, flat("#f0dca4")); add(g, m); for (let k = 0; k < 6; k++) { const s = add(g, box(0.09, 0.024, 0.4, RED), -0.78 + k * 0.312, 0, 0); s.castShadow = false; } g.rotation.y = ry + (i ? 0.06 : -0.08); HOME.add(g); g.position.set(x, 0, z); return { g, t, ry }; });

  // Mum and you, fighting over one key outside the front door
  const PS = 0.00165, mumP = sprite("mum", PS, 400, 1012), youP = sprite("you", PS, 300, 1012), keyP = sprite("key_red", 0.0017, 360, 160); scene.add(mumP, youP, keyP); const kT = sprite("key_teal", 0.0012, 360, 160), kM = sprite("key_must", 0.0012, 360, 160); scene.add(kT, kM);

  // ---------- behind the front door: the foyer, seen into its corner ----------
  const F = new T.Group(); F.position.z = 400; scene.add(F); const DW = 1.6, DH = 3.6, DX = 2.35, WH = 5.6, FZ = 17;
  add(F, down(sh(new T.Mesh(new T.PlaneGeometry(26, 26), std({ map: planks("#d2a368", "#c89759", "#9a6d38") })), false)), 0, 0, 10); F.children[0].material.map.repeat.set(3, 3);
  const inner = (sg, c, dk, seed) => { const g = new T.Group(); g.rotation.y = -sg * Math.PI / 4; F.add(g); const p = [paper("cream", 1.4, 1), flat(INK)], wb = (x0, x1, y0, y1) => add(g, box(Math.abs(x1 - x0), y1 - y0, 0.3, [p[0], p[0], p[1], p[0], p[0], p[0]]), sg * (x0 + x1) / 2, (y0 + y1) / 2, -0.15);
    wb(-0.3, DX - DW / 2, 0, WH); wb(DX + DW / 2, 9, 0, WH); wb(DX - DW / 2, DX + DW / 2, DH, WH); for (const [x0, x1] of [[0, DX - DW / 2 - 0.12], [DX + DW / 2 + 0.12, 9]]) add(g, box(x1 - x0, 0.34, 0.06, paper(c, 1, 0.1)), sg * (x0 + x1) / 2, 0.17, 0.03);
    for (const s of [-1, 1]) add(g, box(0.12, DH + 0.12, 0.1, INK), sg * DX + s * (DW / 2 + 0.06), DH / 2 + 0.06, 0.04); add(g, box(DW + 0.24, 0.12, 0.1, INK), sg * DX, DH + 0.06, 0.04);
    const room = add(g, box(5.4, DH + 1.4, 0.1, paper(c, 0.8, 0.8)), sg * 1.5, DH / 2, -2.0); room.castShadow = false; const fl = add(g, box(4.6, 0.04, 1.7, flat(dk)), sg * 1.5, 0, -1.15); fl.castShadow = false; const glow = add(g, new T.Mesh(new T.CircleGeometry(0.62, 40), new T.MeshBasicMaterial({ color: "#fff0c4" })), sg * 0.75, 2.5, -1.9);
    const leaf = doorLeaf(DW, DH, c, dk); add(g, leaf, sg * DX - DW / 2, 0, -0.1); if (sg > 0) { leaf.position.x = sg * DX + DW / 2; leaf.scale.x = -1; }
    const mat = add(g, box(1.3, 0.05, 0.7, paper(c, 0.4, 0.3)), sg * DX, 0.03, 0.75); mat.castShadow = false; const num = tag([seed === 1 ? "1" : "2"], 1.15, { px: 150, bg: CREAM, w: 170, seed }); g.add(num); num.position.set(sg * DX, 2.35, 0.25); return { g, leaf, num, sg }; };
  const dM = inner(-1, "mustard", "#cf9420", 1), dT = inner(1, "teal", "#2d7b73", 2);
  const fw = new T.Group(); F.add(fw); fw.position.z = FZ; for (const s of [-1, 1]) add(fw, box(6, 8, 0.2, paper("cream", 1, 1)), s * (3 + DW / 2), 4, 0); add(fw, box(DW, 4.2, 0.2, paper("cream", 0.4, 1)), 0, DH + 2.1, 0); const fd = doorLeaf(DW, DH, "red", "#c23f1d"); add(fw, fd, -DW / 2, 0, 0);
  const CS = 0.0029, actor = (n, ax) => sprite(n, CS, ax, 1012), mumF = new T.Group(), youF = actor("you", 300); const mumS = actor("mum", 400), tenS = actor("tenant", 400); tenS.rotation.y = Math.PI; mumF.add(mumS, tenS); F.add(mumF, youF);
  const kt = sprite("key_teal", 0.0019, 150, 160), km = sprite("key_must", 0.0019, 150, 160); F.add(kt, km);
  const tg = (n, bg, ink, s) => { const m = tag([n], 0.66, { bg, ink, seed: s }); F.add(m); return m; }, tMum = tg("MUM", TEAL, CREAM, 61), tYou = tg("YOU", MUST, INK, 62), tTen = tg("TENANT", "#7a5aa8", CREAM, 63);

  // ---------- the tower ----------
  const C = new T.Group(); C.position.z = 800; scene.add(C); const tf = std({ map: tex.tw_front }), ts = std({ map: tex.tw_side }), rf = paper("kraft");
  const tw = add(C, sh(new T.Mesh(new T.BoxGeometry(7, 26, 4.2), [tf, ts, rf, rf, tf, ts])), 0, 13, 0); tw.rotation.y = 0.62; add(tw, box(5, 0.9, 2.6, paper("cream")), 0, 13.4, 0); add(tw, box(9.4, 1.9, 6.4, [paper("kraft", 2, 0.5), paper("kraft", 1, 0.5), paper("leaf"), rf, paper("kraft", 2, 0.5), rf]), 0, -12.05, 0);
  { const r = rng(31); for (let L = 0; L < 3; L++) for (let i = 0; i < 13; i++) { const k = Math.floor(r() * 6), w = 4 + r() * 3.4, h = 6 + r() * 7 + L * 3.2, m = std({ map: tex["bld" + k], color: ["#ffffff", "#f3e6c8", "#ecd49c"][L] }); const b = add(C, sh(new T.Mesh(new T.BoxGeometry(w, h, 0.5), [m, m, flat("#d9d4c8"), m, m, m])), -36 + i * 6 + r() * 2, h / 2, -10 - L * 9 + r() * 3); b.userData.x = b.position.x; }
    for (let i = 0; i < 16; i++) { const g = new T.Group(), c = i % 2 ? paper("leaf") : paper("forest"); add(g, box(0.18, 1.2, 0.18, WOOD), 0, 0.6, 0); add(g, sh(new T.Mesh(new T.IcosahedronGeometry(0.95 + r() * 0.5, 0), c)), 0, 1.9, 0); add(C, g, -15 + i * 2 + r(), 0, 5.6 + r() * 2.5); } }
  add(C, down(sh(new T.Mesh(new T.PlaneGeometry(160, 90), paper("leaf", 8, 5)), false)), 0, 0, 0); add(C, box(160, 0.06, 3.6, paper("ink", 6, 0.3)), 0, 0.03, 11); for (let i = -20; i < 20; i++) add(C, box(1.4, 0.02, 0.16, CREAM), i * 2.8, 0.08, 11).castShadow = false;
  const sun = add(C, new T.Mesh(new T.CircleGeometry(9, 60), new T.MeshBasicMaterial({ map: tex.p_cream, fog: false, color: "#fff3d6" })), -9, 27, -60);

  // ---------- timing ----------
  // how far along the dotted line the cut has come. t runs below 0 so the last second of the film flows into the first
  const cut = mono([[-1.6, S0 - 4.6], [0, S0 + 0.55], [1.9, S0 + 2.05], [2.35, S0 + 2.25], [3.1, cum[2] + 0.2], [3.98, S1 + 0.9], [4.5, S1 + 9]]);
  const SNIP = [-1.75, -1.05, -0.45, 0.3, 0.9, 1.5, 2.1, 2.6, 2.95, 3.3, 3.65, 3.95, 4.3, 4.65]; // the moments the blades meet: tools/build_cues.py puts a snip on each
  // camera: t, target x y z, distance, elevation, azimuth (degrees), lens
  const SH = {
    plan: [[-1.6, -0.6, 0, 0.2, 29, 47, 8, 36], [0, -0.45, 0, 0.45, 23.5, 45, 7, 36], [1.95, -0.4, 0, 0.35, 21.8, 47, 4, 36], [2.7, 0.0, 0, -0.75, 28, 58, 0, 36], [4.0, 0.0, 0, -0.75, 29, 60, -2, 36], [4.45, 0.1, 0, -0.75, 33, 59, -2, 36], [5.3, 2.7, 0.1, 1.95, 17.4, 50, 12, 36], [8.0, 2.55, 0.1, 1.85, 16.2, 47, 16, 36], [9.0, -1.0, 0, 0.6, 29, 55, -5, 36], [12.0, -0.9, 0, 0.5, 28, 53, -10, 36], [12.75, -2.45, 1.45, 5.0, 11.8, 2.6, 0, 36], [14.45, -2.45, 1.45, 5.0, 11.0, 2.4, 0, 36], [14.98, -2.45, 1.17, 4.74, 2.45, 0, 0, 36]],
    foyer: [[14.98, 0, 1.9, 0, 21.1, 0, 0, 36], [15.2, 0, 1.9, 0, 20.7, 0, 0, 36], [15.95, 0, 1.85, 0, 18.6, 2, 0, 36], [18.5, 0, 1.8, 0, 18.2, 3, 0, 36], [22.1, 0, 1.8, 0, 17.6, 3, 0, 36]],
    whole: [[21.9, 0.1, 0, -0.6, 33, 60, 14, 36], [22.7, 0, 0, -0.7, 29, 59, 8, 36], [23.4, 0, 0, -0.6, 27.5, 58, 4, 36], [24.3, -0.3, 0, 0.1, 24, 55, -3, 36], [25.1, -0.4, 0, 0.1, 23.3, 54, -6, 36]],
    tower: [[24.8, -5.4, 13.8, 0, 63, 4, 6, 36], [26.4, -5.2, 14.6, 0, 61, 4, 3, 36], [31.8, -5.0, 14.8, 0, 57.5, 4, -5, 36]] };
  const shotAt = (t) => (t < 15.0 ? "plan" : t < 21.95 ? "foyer" : t < 24.9 ? "whole" : t < 31.75 ? "tower" : "plan");
  const curves = Object.fromEntries(Object.entries(SH).map(([k, v]) => [k, [1, 2, 3, 4, 5, 6, 7].map((i) => mono(v.map((r) => [r[0], r[i]])))]));
  const skies = ["mustard", "red", "teal"].map((n) => [n, document.getElementById("sky-" + n)]), FOG = { mustard: new T.Color("#edb23c"), red: new T.Color(RED), teal: new T.Color("#5fa8a0") }, V = new T.Vector3(), rad = Math.PI / 180;

  function draw(T0) {
    const s = shotAt(T0), t = s === "plan" && T0 > 30 ? T0 - DUR : T0, k = q12(t); // k: stop-motion clock
    const [tx, ty, tz, d, el, az, fov] = curves[s].map((c) => c(t)); cam.fov = fov; cam.updateProjectionMatrix(); const o = s === "foyer" ? 400 : s === "tower" ? 800 : 0;
    const hit = (a, v) => seg(t, a, a + 0.03) * (1 - seg(t, a + 0.03, a + 0.3)) * v, shake = s === "plan" ? hit(4.06, 0.09) + hit(14.6, 0.03) : s === "whole" ? hit(22.55, 0.08) : 0;
    V.set(tx + Math.sin(t * 91) * shake, ty + Math.cos(t * 77) * shake, tz + o); cam.position.set(V.x + d * Math.sin(az * rad) * Math.cos(el * rad), V.y + d * Math.sin(el * rad), V.z + d * Math.cos(az * rad) * Math.cos(el * rad)); cam.lookAt(V);
    const home = s === "plan" || s === "whole"; D.visible = HOME.visible = home; F.visible = s === "foyer"; C.visible = s === "tower";
    const sky = s === "foyer" ? "red" : s === "tower" ? "mustard" : "mustard"; scene.fog.color.copy(FOG[sky]); scene.fog.near = home ? 46 : 60; scene.fog.far = home ? 100 : 230; skies.forEach(([n, e]) => { if (e) e.style.opacity = n === sky ? 1 : 0; });
    const [lx, lz, R] = s === "foyer" ? [0, 402, 9] : s === "tower" ? [0, 800, 34] : [tx, tz, lerp(7, 10, seg(d, 16, 28))];
    key.target.position.set(lx, s === "tower" ? 8 : 0, lz); key.position.set(lx + (s === "foyer" ? -5 : -10), (s === "tower" ? 34 : 24), lz + (s === "foyer" ? 20 : s === "tower" ? 26 : 9)); const c = key.shadow.camera; c.left = -R; c.right = R; c.top = R; c.bottom = -R; c.near = 1; c.far = 80; c.updateProjectionMatrix();

    if (home) {
      const P = s === "plan", grow = P ? inOut(seg(t, 12.1, 12.75)) : 0, H = lerp(H0, 2.15, grow); A.walls.scale.y = B.walls.scale.y = H;
      // the cut opens like paper, the halves come apart, and later they slide home again
      const cs = cut(P ? t : 9), bite = P ? seg(cs, S0, S1) : 0, apart = P ? back(seg(k, 4.0, 4.42), 1.4) : 1 - inOut(seg(k, 22.15, 22.58)); const gone = P ? (t < 4 ? 0 : 1) : 0;
      A.pivot.position.set(A.cx + 0.95 * apart, Math.sin(clamp(apart) * Math.PI) * 0.25 * (P ? 1 : 0.5), A.cz + 0.12 * apart); A.pivot.rotation.y = P ? lerp(0.07 * Math.pow(bite, 0.7), 0.05, gone) * (1 - grow) : 0.05 * apart; B.pivot.position.set(B.cx - 0.8 * apart, 0, B.cz); B.pivot.rotation.y = (P ? lerp(-0.02 * Math.pow(bite, 0.7), -0.035, gone) * (1 - grow) : -0.035 * apart);
      // dotted line, scissors
      dashes.forEach((m, i) => { const a = 1.98 + i * 0.012, b = P ? back(seg(k, a, a + 0.12)) : 0; m.visible = P && t < 4.0 && b > 0.01 && m.userData.s > cs - 0.1; m.scale.setScalar(Math.max(b, 0.01)); m.position.y = FY + H + 0.02; });
      sc.visible = P && t < 4.6; if (sc.visible) { const q = cut(k), g = 0.34, [x, z] = at(q); let a = 0; for (let i = -3; i <= 3; i++) a += at(q + i * g / 3)[2] / 7; let j = 0; while (j < SNIP.length - 2 && k > SNIP[j + 1]) j++; const w = Math.sin(Math.PI * clamp((k - SNIP[j]) / (SNIP[j + 1] - SNIP[j]))), th = lerp(0.06, 0.34, w); const lead = 1.15; sc.position.set(x - Math.sin(a) * lead, FY + H + 0.22 + 0.05 * w, z + Math.cos(a) * lead); sc.rotation.y = -a; blades[0].rotation.z = -th; blades[1].rotation.z = th; }
      // labels
      [...T1, ...T2].forEach(({ m, t: a, off }) => { const b = P ? back(seg(k, a, a + 0.25), 2.4) * (1 - seg(k, off, off + 0.12)) : 0; m.visible = b > 0.02; m.scale.setScalar(Math.max(b, 0.02)); m.parent.updateWorldMatrix(true, false); m.quaternion.copy(m.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(cam.quaternion)); m.rotateZ(-0.05); });
      { const b = P ? back(seg(k, 7.3, 7.6), 2.4) * (1 - seg(k, 8.35, 8.47)) : 0; bowl.visible = b > 0.02; bowl.scale.setScalar(Math.max(b, 0.02)); bowl.position.set(0.62, 1.0, 3.55); bowl.quaternion.copy(cam.quaternion); bowl.rotateZ(Math.sin(k * 7) * 0.07); }
      // doors: the red one stays shut until someone opens it; the inner two swing at 23.7
      const op = P ? 0 : back(seg(k, 23.35, 23.75), 1.2); front.rotation.y = 0; inA.rotation.y = Math.PI / 2 - 1.9 * op; inB.rotation.y = 1.75 * op;
      steps.forEach((m, i) => { const a = 23.5 + i * 0.06, b = P ? 0 : back(seg(k, a, a + 0.14)); m.visible = b > 0.01; m.scale.setScalar(Math.max(b, 0.01)); });
      tapes.forEach(({ g, t: a }) => { const b = P ? 0 : seg(t, a, a + 0.1); g.visible = b > 0; g.position.y = FY + H + 0.03 + (1 - b) * 3; });
      // the tug of war
      const on = P && t > 12.3; [mumP, youP].forEach((m) => (m.visible = on)); if (on) { const inn = back(seg(k, 12.42, 12.8), 1.6), yk = back(seg(k, 12.55, 12.9), 1.6), split = seg(k, 14.58, 14.92), pull = k > 13.0 && k < 14.58 ? Math.sin(k * 8.5) * 0.17 : 0, zc = 5.35, cx = -2.45 + pull; const gap = out3(split) * 2.6, hop = Math.sin(split * Math.PI) * 0.45;
        mumP.position.set(cx + 0.98 + gap + (1 - inn) * 3, 0.02 + hop, zc); youP.position.set(cx - 0.98 - gap - (1 - yk) * 3, 0.02 + hop, zc); mumP.rotation.z = -0.1 - pull * 0.5 - split * 0.3; youP.rotation.z = 0.1 - pull * 0.5 + split * 0.3;
        keyP.visible = split === 0 && inn > 0.9; keyP.position.set(cx, 0.97, zc + 0.05); keyP.rotation.z = Math.sin(k * 17) * 0.05; kT.visible = kM.visible = split > 0; kT.position.set(cx + 0.45 + gap, 1.0 + hop, zc + 0.05); kM.position.set(cx - 0.45 - gap, 1.0 + hop, zc + 0.05); kM.rotation.z = Math.PI + 0.2; kT.rotation.z = -0.2; } else keyP.visible = kT.visible = kM.visible = false;
    } else sc.visible = mumP.visible = youP.visible = keyP.visible = kT.visible = kM.visible = false;

    if (s === "foyer") {
      fd.rotation.y = 1.85 * smooth(seg(t, 15.02, 15.42)); fw.visible = t < 15.75;
      [[dM, 15.95], [dT, 16.17]].forEach(([q, a]) => { const b = back(seg(k, a, a + 0.25), 2.6) * (1 - seg(k, 17.2, 17.32)); q.num.visible = b > 0.02; q.num.scale.setScalar(Math.max(b, 0.02)); });
      const oT = back(seg(k, 18.72, 19.05), 1.2), oM = back(seg(k, 19.55, 19.88), 1.2); dT.leaf.rotation.y = -1.75 * oT; dM.leaf.rotation.y = 1.75 * oM;
      const pop = (m, a, x, sg) => { const b = seg(k, a, a + 0.36), e = back(b, 1.8); m.visible = b > 0; m.position.set(sg * lerp(1.9, x, out3(b)), Math.sin(b * Math.PI) * 0.75 + (b >= 1 ? Math.abs(Math.sin(k * 5 + sg)) * 0.05 : 0), lerp(-0.6, 3.1, out3(b))); m.scale.setScalar(lerp(0.4, 1, e)); m.rotation.z = Math.sin(k * 5 + sg) * 0.025; };
      pop(mumF, 18.86, 1.62, 1); pop(youF, 19.7, 1.62, -1); const fl = seg(k, 20.45, 20.95); mumF.rotation.y = Math.PI * inOut(fl); mumS.visible = fl < 0.5; tenS.visible = fl >= 0.5; if (fl > 0 && fl < 1) mumF.position.y += Math.sin(fl * Math.PI) * 0.5;
      // each key drops in, then goes to its owner's hand
      const hang = (m, a, b, sg, h) => { const c0 = seg(k, a, a + 0.3), g = seg(k, b, b + 0.3), e = smooth(g); m.visible = c0 > 0; m.position.set(sg * lerp(1.66, 0.62, e), lerp(3.0, 1.66, e) + (1 - out3(c0)) * 5 + (g > 0 ? h.position.y * e : 0), 3.2); m.rotation.z = -Math.PI / 2 + Math.sin(k * 6 + sg) * 0.16 * (1 - e * 0.4); };
      hang(kt, 17.32, 18.86, 1, mumF); hang(km, 17.46, 19.7, -1, youF);
      const lab = (m, a, off, x) => { const b = back(seg(k, a, a + 0.24), 2.4) * (1 - seg(k, off, off + 0.1)); m.visible = b > 0.02; m.scale.setScalar(Math.max(b, 0.02)); m.position.set(x, 3.62, 3.3); m.rotation.z = -0.04 * Math.sign(x); }; lab(tMum, 18.98, 20.45, 1.62); lab(tYou, 19.82, 99, -1.62); lab(tTen, 20.86, 99, 1.62);
    }
    if (s === "tower") sun.position.y = 27;
    renderer.render(scene, cam);
  }
  [0, 6, 13, 16, 19, 23, 27].forEach(draw); renderer.compile(scene, cam);
  const tl = gsap.timeline({ paused: true }); const dr = { _t: 0, get t() { return this._t; }, set t(x) { this._t = x; draw(x); } };
  tl.to(dr, { t: DUR, duration: DUR, ease: "none" }, 0); draw(0);
  window.__stageDraw = draw; window.__timelines = window.__timelines || {}; window.__timelines["stage3d"] = tl;
})();
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {}; window.__hf.buildReady["stage3d"] = ready;
