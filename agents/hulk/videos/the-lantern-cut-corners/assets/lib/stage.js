// "Cut the corners": a square paper condo loses its four corners and ends up with eight. Everything is a pure function of t (seconds).
// From the developer's plans: a cross-shaped floor, nine homes on level 10 (eight on a corner, one in the middle), 174 corner homes out of 180. Simplified, not to scale.
import * as T from "./three.module.min.js";
const DUR = 32.9, IMG = "assets/img/";
const INK = "#1d2023", CREAM = "#fbf6ea", RED = "#e4512b", MUST = "#efb136", TEAL = "#3f9c93", WOOD = "#a9713f", BLUE = "#2f74c0", SKY = "#5aa79e", NIGHT = "#1b2733";
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, seg = (t, a, b) => clamp((t - a) / (b - a));
const inOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2), smooth = (k) => k * k * (3 - 2 * k), out3 = (k) => 1 - Math.pow(1 - k, 3), in3 = (k) => k * k * k;
const back = (k, s = 1.9) => { const x = k - 1; return k <= 0 ? 0 : 1 + (s + 1) * x * x * x + s * x * x; }, pop = (t, a, d = 0.22) => back(seg(t, a, a + d));
const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let r = Math.imul(a ^ (a >>> 15), 1 | a); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; };
const q12 = (t) => Math.floor(t * 12 + 1e-6) / 12; // cut-outs hold twelve poses a second, like stop-motion
function mono(keys) { // smooth curve through [t, v] that never overshoots
  const n = keys.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((keys[i + 1][1] - keys[i][1]) / (keys[i + 1][0] - keys[i][0]));
  for (let i = 0; i < n; i++) m.push(i === 0 || i === n - 1 ? 0 : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]));
  return (t) => { if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[n - 1][0]) return keys[n - 1][1]; let i = 0; while (t > keys[i + 1][0]) i++; const h = keys[i + 1][0] - keys[i][0], s = (t - keys[i][0]) / h, a = s * s, b = a * s;
    return (2 * b - 3 * a + 1) * keys[i][1] + (b - 2 * a + s) * h * m[i] + (-2 * b + 3 * a) * keys[i + 1][1] + (b - a) * h * m[i + 1]; };
}
// ---------- moments, in seconds (build_cues.py reads these, so sound and picture stay together) ----------
const SNIP = [0.34, 0.76, 1.18, 1.6];                  // the four cuts
const PIN = [2.12, 2.21, 2.3, 2.39, 2.48, 2.57, 2.66, 2.75]; // corner 1 to 8
const LAND = Array.from({ length: 23 }, (_, i) => +(16.98 + 2.0 * Math.pow(i / 22, 0.85)).toFixed(3)); // levels 10 to 32
const FOLD = [22.6, 22.74, 22.88, 23.02], LIGHT = 23.76;
const canvas = document.getElementById("s3d");
const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setSize(1080, 1920, false); renderer.setClearColor(0, 0); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(46, 1080 / 1920, 0.4, 400); scene.fog = new T.Fog(SKY, 40, 120);
const hemi = new T.HemisphereLight("#ffffff", "#e8dcc8", 2.1), key = new T.DirectionalLight("#fff4de", 1.7), glow = new T.PointLight("#ff8f33", 0, 60, 1.4); scene.add(hemi, key, key.target, glow);
key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0008; key.shadow.normalBias = 0.03; key.shadow.radius = 3;
const loader = new T.TextureLoader(), tex = {};
const load = async (n, rep) => { const t = await loader.loadAsync(IMG + n + ".webp"); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; tex[n] = t; };
const NAMES = "me_tea nine nine_arm sc_a sc_b rays bld0 bld1 bld2 bld3 bld4 bld5".split(" "), PAPERS = ["p_cream", "p_kraft", "p_ink", "p_red", "p_mustard", "p_teal", "p_blue", "p_leaf", "p_forest"];

const add = (p, m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); p.add(m); return m; }, grp = (p, x, y, z) => add(p, new T.Group(), x, y, z);
const sh = (m, c = true, r = true) => { m.castShadow = c; m.receiveShadow = r; return m; };
const mats = {}, std = (o) => new T.MeshStandardMaterial({ roughness: 1, metalness: 0, ...o });
const paper = (n, u = 1, v = 1, color = "#ffffff") => (mats[n + u + "/" + v + color] ??= (() => { const t = tex["p_" + n].clone(); t.repeat.set(u, v); t.needsUpdate = true; return std({ map: t, color }); })());
const flat = (c) => (mats[c] ??= std({ color: c })), M = (m) => (typeof m === "string" ? flat(m) : m);
const box = (w, h, d, m) => sh(new T.Mesh(new T.BoxGeometry(w, h, d), Array.isArray(m) ? m : M(m)));
const canvasTex = (w, h, f, rep) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d")); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); } return t; };
// a printed cut-out standing in the XY plane. ax, ay: the point (in drawing px) that sits on the origin. pad: the white edge added in print.py
function sprite(n, s, ax, ay, pad = 14) {
  const i = tex[n].image, w = i.width * s, h = i.height * s, g = new T.PlaneGeometry(w, h); g.translate(w / 2 - (ax + pad) * s, -h / 2 + (ay + pad) * s, 0);
  const m = sh(new T.Mesh(g, std({ map: tex[n], alphaTest: 0.5, side: T.DoubleSide })), true, false); m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: tex[n], alphaTest: 0.5 }); return m;
}
// a torn paper label with Anton lettering
function tag(lines, height, { bg = CREAM, ink = INK, px = 130, seed = 1 } = {}) {
  const c = document.createElement("canvas"), g = c.getContext("2d"); g.font = `${px}px Anton`; const W = Math.ceil(Math.max(...lines.map((l) => g.measureText(l).width)) + px * 0.62), H = Math.ceil(lines.length * px * 1.16 + px * 0.42); c.width = W; c.height = H;
  const r = rng(seed); g.beginPath(); for (let x = 0; x <= W; x += 22) g.lineTo(x, r() * 7); for (let y = 0; y <= H; y += 40) g.lineTo(W - r() * 4, y); for (let x = W; x >= 0; x -= 22) g.lineTo(x, H - r() * 7); g.closePath(); g.fillStyle = bg; g.fill();
  g.font = `${px}px Anton`; g.fillStyle = ink; g.textAlign = "center"; g.textBaseline = "alphabetic"; lines.forEach((l, i) => g.fillText(l, W / 2, px * 1.12 + i * px * 1.16));
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const m = new T.Mesh(new T.PlaneGeometry((height * W) / H, height), new T.MeshBasicMaterial({ map: t, alphaTest: 0.4, side: T.DoubleSide, fog: false, toneMapped: false })); m.renderOrder = 6; return m;
}
const sticker = (n, r, c = MUST) => { const t = canvasTex(200, 200, (g) => { g.beginPath(); g.arc(100, 100, 98, 0, 7); g.fillStyle = CREAM; g.fill(); g.beginPath(); g.arc(100, 100, 84, 0, 7); g.fillStyle = c; g.fill(); g.fillStyle = c === MUST || c === CREAM ? INK : CREAM; g.font = "118px Anton"; g.textAlign = "center"; g.fillText(n, 100, 149); }); const m = new T.Mesh(new T.CircleGeometry(r, 36), new T.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, fog: false })); m.renderOrder = 5; return m; };

const ready = (async () => {
  await Promise.all([...NAMES.map((n) => load(n)), ...PAPERS.map((n) => load(n, true)), document.fonts.load("100px Anton")]);
  const down = (m) => { m.rotation.x = -Math.PI / 2; return m; }, S1 = (m, s) => { m.visible = s > 0.004; m.scale.setScalar(Math.max(s, 0.004)); };
  const B0 = 9, FH = 1.2, NF = 23, R = B0 + FH * NF, W = new T.Group(); scene.add(W);
  // the cross, as a cut card
  const cross = (h, m, g = 0) => { const a = 2 + g, b = 6 + g, s = new T.Shape(); [[-a, -b], [a, -b], [a, -a], [b, -a], [b, a], [a, a], [a, b], [-a, b], [-a, a], [-b, a], [-b, -a], [-a, -a]].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); const e = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }); e.rotateX(-Math.PI / 2); return sh(new T.Mesh(e, m)); };
  // ---------- street, park, low houses, the city further out ----------
  add(W, down(sh(new T.Mesh(new T.PlaneGeometry(500, 500), paper("cream", 26, 26, "#f6e6c6")), false)));
  const road = canvasTex(64, 256, (g) => { g.fillStyle = "#4b5359"; g.fillRect(0, 0, 64, 256); g.fillStyle = CREAM; g.fillRect(0, 0, 3, 256); g.fillRect(61, 0, 3, 256); g.fillRect(29, 30, 6, 110); }, [1, 60]), roadM = std({ map: road });
  for (const [x, z, a] of [[14.5, 0, 0], [0, 15, Math.PI / 2], [-27, 0, 0], [0, -24, Math.PI / 2]]) { const m = add(W, down(sh(new T.Mesh(new T.PlaneGeometry(4.4, 400), roadM), false)), x, 0.03 + (a ? 0.02 : 0), z); m.rotation.z = a; }
  const tree = (p, x, y, z, s, r) => { const g = new T.Group(); add(g, box(0.18, 1.3, 0.18, WOOD), 0, 0.65, 0); const b = add(g, sh(new T.Mesh(new T.IcosahedronGeometry(1, 0), paper(r % 2 ? "leaf" : "forest"))), 0, 1.9, 0); b.rotation.set(r, r * 2, 0); g.scale.setScalar(s); return add(p, g, x, y, z); };
  { const r = rng(31); let n = 0; for (let i = 0; i < 260 && n < 70; i++) { const x = -40 + r() * 80, z = -40 + r() * 80; if (Math.max(Math.abs(x), Math.abs(z)) < 10 || Math.abs(x - 14.5) < 3.4 || Math.abs(z - 15) < 3.4 || Math.abs(x + 27) < 3.4 || Math.abs(z + 24) < 3.4) continue;
    if (n++ % 3 === 0) { const w = 3 + r() * 2.4, h = 2.2 + r() * 2.6, c = ["cream", "kraft", "mustard", "blue"][n % 4], g = grp(W, x, 0, z); add(g, box(w, h, w * 0.9, paper(c)), 0, h / 2, 0); const o = add(g, sh(new T.Mesh(new T.ConeGeometry(w * 0.8, 1.7, 4), paper("red", 1, 1, "#d9775a"))), 0, h + 0.85, 0); o.rotation.y = Math.PI / 4; } else tree(W, x, 0, z, 1 + r() * 0.9, i); } }
  { const r = rng(8); for (let i = 0; i < 34; i++) { const a = (i / 34) * Math.PI * 2 + r() * 0.1, d = 56 + r() * 26, h = 9 + r() * 17, w = 6 + r() * 5, m = std({ map: tex["bld" + (i % 6)], color: "#e9ddca" }); const b = add(W, box(w, h, w, m), Math.sin(a) * d, h / 2, Math.cos(a) * d); b.rotation.y = a; b.receiveShadow = false; } }
  const cars = [[14.5 + 1.1, 0, 1, RED, 0], [14.5 - 1.1, 0, -1, CREAM, 19], [15 + 1.1, 1, 1, BLUE, 8], [15 - 1.1, 1, -1, MUST, 30], [15 + 1.1, 1, 1, TEAL, 41]].map(([l, ax, dir, c, o]) => { const g = grp(W, 0, 0, 0); add(g, box(ax ? 2.1 : 1, 0.6, ax ? 1 : 2.1, c), 0, 0.5, 0); add(g, box(ax ? 1.1 : 0.85, 0.45, ax ? 0.85 : 1.1, "#dfe9ea"), 0, 1, 0); return { g, l, ax, dir, o }; });
  // ---------- podium: eight car park levels and the pool deck on nine ----------
  const pod = add(W, new T.Group()), slot = canvasTex(256, 256, (g) => { g.fillStyle = "#cfa670"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 4; i++) { g.fillStyle = "#6b4c2c"; g.fillRect(0, i * 64 + 14, 256, 34); g.fillStyle = "#e2bd88"; for (let x = 6; x < 256; x += 16) g.fillRect(x, i * 64 + 14, 6, 34); } }, [4, 2]), slotM = std({ map: slot });
  add(pod, box(16, 8, 16, [slotM, slotM, paper("leaf", 1, 1), slotM, slotM, slotM]), 0, 4, 0); add(pod, box(16.6, 0.3, 16.6, paper("cream")), 0, 8.05, 0); add(pod, box(16.2, 0.06, 16.2, paper("leaf")), 0, 8.24, 0); add(pod, box(3.2, 0.1, 9, paper("blue", 0.6, 1, "#9fd8f2")), 5.4, 8.3, -3.4).castShadow = false; { const c = add(pod, cross(0.72, paper("cream")), 0, 8.26, 0); c.castShadow = false; } for (const [x, z] of [[-6, -6], [-6.4, 5], [5, 6.2], [-4.4, 6.4], [-6.6, -3.4]]) tree(pod, x, 8.25, z, 0.8, Math.round(x * z));
  // ---------- the levels ----------
  const facade = [0, 1, 2, 3].map((v) => { const r = rng(50 + v), L = [], w = 512, h = 154; for (let i = 0; i < 9; i++) L.push(r()); const cell = (g, f) => { for (let i = 0; i < 9; i++) f(i, 10 + i * 56.2, 34); };
    const map = canvasTex(w * 1, h, (g) => { g.fillStyle = "#f4ead6"; g.fillRect(0, 0, w, h); g.fillStyle = "#d9c9a9"; g.fillRect(0, 0, w, 14); cell(g, (i, x, y) => { g.fillStyle = i % 3 === 2 ? "#3a4a52" : "#26323a"; g.fillRect(x, y, 44, 92); g.fillStyle = "rgba(190,225,228,.34)"; g.beginPath(); g.moveTo(x, y + 60); g.lineTo(x + 40, y); g.lineTo(x + 44, y); g.lineTo(x + 44, y + 22); g.lineTo(x, y + 90); g.fill(); if (i % 3 !== 2) { g.fillStyle = "#a9713f"; g.fillRect(x - 3, y + 66, 50, 6); for (let k = 0; k < 7; k++) g.fillRect(x + k * 7.2, y + 66, 2.4, 28); } }); });
    const lit = canvasTex(w, h, (g) => { g.fillStyle = "#000"; g.fillRect(0, 0, w, h); cell(g, (i, x, y) => { if (L[i] < 0.6) { g.fillStyle = L[i] < 0.24 ? "#ffd789" : "#f2a94a"; g.fillRect(x, y, 44, 92); g.fillStyle = "#4a2d10"; g.fillRect(x + 20, y, 3, 92); } }); });
    return [1, 3].map((n) => { const a = map.clone(), b = lit.clone(); for (const t of [a, b]) { t.wrapS = T.RepeatWrapping; t.repeat.set(n, 1); t.offset.x = v * 0.23; t.needsUpdate = true; } return std({ map: a, emissiveMap: b, emissive: "#ffffff", emissiveIntensity: 0 }); }); });
  const barA = new T.BoxGeometry(4, FH - 0.14, 12), barB = new T.BoxGeometry(12, FH - 0.14, 4), lip = cross(0.14, paper("cream"), 0.05).geometry, lipM = paper("cream", 0.08, 0.08), floors = [];
  for (let i = 0; i < NF; i++) { const g = grp(W, 0, B0 + i * FH, 0), [a, b] = facade[i % 4]; add(g, sh(new T.Mesh(barA, [b, b, lipM, lipM, a, a])), 0, FH / 2, 0); add(g, sh(new T.Mesh(barB, [a, a, lipM, lipM, b, b])), 0, FH / 2, 0); add(g, sh(new T.Mesh(lip, lipM)), 0, FH - 0.14, 0); floors.push(g); }
  // six middle homes, on the north tip of levels 10 to 12 and 15 to 17
  const six = tag(["THE OTHER 6"], 2.5, { bg: TEAL, ink: CREAM, seed: 12 }), mids = [0, 1, 2, 5, 6, 7].map((i) => add(W, box(1.7, 0.86, 0.12, paper("teal", 0.3, 0.2, "#7ff0e2")), 0, B0 + i * FH + 0.54, -6.12));
  const lid = add(W, cross(0.26, [paper("red", 0.08, 0.08), paper("cream", 0.08, 0.08)], 0.02), 0, R, 0), lidRed = lid.material, lidCream = [paper("cream", 0.08, 0.08, "#efe3c9"), lidRed[1]];
  // ---------- the four corners: a column that falls and a square card that stays ----------
  const C4 = [[-1, 1], [1, 1], [1, -1], [-1, -1]], colH = R - B0, dash = (sx, sz) => canvasTex(512, 512, (g) => { g.drawImage(tex.p_red.image, 0, 0, 512, 512); g.strokeStyle = CREAM; g.lineWidth = 15; g.setLineDash([46, 32]); g.beginPath(); const x = sx > 0 ? 12 : 500, y = sz > 0 ? 12 : 500; g.moveTo(x, 0); g.lineTo(x, 512); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); });
  const colMat = (() => { const m = facade[1][0].map.clone(); m.wrapT = T.RepeatWrapping; m.repeat.set(1, NF); m.needsUpdate = true; return std({ map: m }); })();
  const lattice = canvasTex(512, 512, (g) => { g.drawImage(tex.p_red.image, 0, 0, 512, 512); g.globalCompositeOperation = "destination-out"; for (let j = 0; j < 2; j++) for (let i = 0; i < 9; i++) g.fillRect(34 + i * 50.5, 40 + j * 226, 27, 204); });
  const corners = C4.map(([sx, sz]) => {
    const L = Math.SQRT1_2, fall = grp(W, sx * 6, B0, sz * 6), c = add(fall, box(4, colH, 4, colMat), -sx * 2, colH / 2, -sz * 2), ax = new T.Vector3(sz * L, 0, -sx * L);
    const card = grp(W, 0, 0, 0), solid = add(card, box(4, 0.26, 4, [paper("cream"), paper("cream"), std({ map: dash(sx, sz) }), paper("kraft"), paper("cream"), paper("cream")])), lat = add(card, down(sh(new T.Mesh(new T.PlaneGeometry(4, 4), std({ map: lattice, alphaTest: 0.5, side: T.DoubleSide, emissive: "#ff7a2a", emissiveIntensity: 0 })), true, false)));
    lat.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: lattice, alphaTest: 0.5 }); return { sx, sz, fall, ax, card, solid, lat };
  });
  W.add(six); const later = tag(["FOR LATER"], 1.35, { bg: MUST, seed: 3 }); W.add(later);
  // scissors, lying just above the roof. The pivot is the origin, the blades point along +x
  const sc = grp(W, 0, 0, 0), scF = add(sc, down(new T.Group())), SCS = 0.0072, scA = add(scF, sprite("sc_a", SCS, 560, 200), 0, 0, 0.05), scB = add(scF, sprite("sc_b", SCS, 560, 200)); { const n = add(scF, sh(new T.Mesh(new T.CircleGeometry(0.2, 20), flat("#5d686d"))), 0, 0, 0.08); n.castShadow = false; }
  const CUT = [[-2, 6.5, Math.PI / 2], [2, 6.5, Math.PI / 2], [6.5, -2, Math.PI], [-6.5, -2, Math.PI * 2]];
  const scraps = SNIP.map((t, i) => { const r = rng(70 + i), [sx, sz] = C4[i]; return Array.from({ length: 14 }, () => { const m = add(W, sh(new T.Mesh(new T.CircleGeometry(0.1 + r() * 0.16, 3), std({ color: [RED, CREAM, MUST][Math.floor(r() * 3)], side: T.DoubleSide })), true, false)); return { m, t, x: sx * (2 + r() * 3), z: sz * (2 + r() * 3), vx: (r() - 0.5) * 9 + sx * 3, vz: (r() - 0.5) * 9 + sz * 3, vy: 5 + r() * 6, w: 4 + r() * 9 }; }); }).flat();
  const pins4 = C4.map(([x, z], i) => { const m = sticker(i + 1, 0.98, CREAM); W.add(m); return { m, x: x * 5.9, z: z * 5.9 }; });
  const pins8 = [[-2, -6], [2, -6], [6, -2], [6, 2], [2, 6], [-2, 6], [-6, 2], [-6, -2]].map(([x, z], i) => { const m = sticker(i + 1, 0.95); W.add(m); return { m, x: x * 1.03, z: z * 1.03 }; });

  // ---------- level 10 with the lid off ----------
  const FY = R - 1.36, F = grp(W, 0, FY, 0), WH = 1.3, wallM = paper("cream", 0.5, 0.2), frameM = flat("#8a5a30"); add(F, cross(0.24, paper("kraft", 0.1, 0.1), 0.1), 0, -0.24, 0);
  // a wall along x or z. holes: [from, to] measured along it, for windows (sill and header stay) or doors
  const wall = (x0, z0, x1, z1, holes = [], { door = false, m = wallM, th = 0.13 } = {}) => { const g = grp(F, 0, 0, 0), alongX = z0 === z1, a = alongX ? x0 : z0, b = alongX ? x1 : z1, c = alongX ? z0 : x0, put = (p, q, y0, y1, mm = m, t = th) => q - p > 0.01 && add(g, alongX ? box(q - p, y1 - y0, t, mm) : box(t, y1 - y0, q - p, mm), alongX ? (p + q) / 2 : c, (y0 + y1) / 2, alongX ? c : (p + q) / 2);
    let at = a; for (const [p, q] of holes) { put(at, p, 0, WH); if (!door) { put(p, q, 0, 0.36); put(p, q, 1.14, WH); put(p, q, 0.36, 0.41, frameM, th + 0.06); put(p, q, 1.1, 1.15, frameM, th + 0.06); put((p + q) / 2 - 0.02, (p + q) / 2 + 0.02, 0.4, 1.12, frameM, 0.05); } at = q; } put(at, b, 0, WH); return g; };
  const H = [[-1.4, -4, 1.2, 4], [1.4, -4, 1.2, 4], [4, -1, 4, 2], [4, 1, 4, 2], [1, 4, 2, 4], [-1, 4, 2, 4], [-4, 1, 4, 2], [-4, -1, 4, 2], [0, -4, 1.6, 4]].map(([x, z, w, d], i) => { const nine = i === 8; add(F, box(w - 0.1, 0.03, d - 0.1, paper(nine ? "teal" : "cream", w / 6, d / 6)), x, 0.015, z).castShadow = false; const up = nine ? null : add(F, box(w - 0.1, 0.03, d - 0.1, paper("mustard", w / 6, d / 6)), x, 0.03, z); if (up) up.castShadow = false; const s = sticker(i + 1, nine ? 0.72 : 0.78, nine ? TEAL : MUST); W.add(s); return { x, z, up, s, k: i === 0 || i === 1 ? 1.25 : 1 }; });
  add(F, box(3.96, 0.03, 3.96, paper("cream", 0.5, 0.5, "#d8cdb8")), 0, 0.012, 0).castShadow = false;
  // outside walls, windows on both open sides of every corner home
  wall(-2, -6, -0.8, -6, [[-1.75, -1.05]]); wall(-0.8, -6, 0.8, -6, [[-0.5, 0.5]]); wall(0.8, -6, 2, -6, [[1.05, 1.75]]); for (const x of [-2, 2]) wall(x, -6, x, -2, [[-5.5, -4.5], [-3.7, -2.7]]);
  for (const z of [-2, 2]) for (const [a, b, h] of [[2, 6, [[2.7, 3.7], [4.4, 5.5]]], [-6, -2, [[-5.5, -4.4], [-3.7, -2.7]]]]) wall(a, z, b, z, h); for (const x of [-6, 6]) { wall(x, -2, x, 0, [[-1.6, -0.5]]); wall(x, 0, x, 2, [[0.5, 1.6]]); }
  wall(-2, 2, -2, 6, [[2.7, 3.7], [4.4, 5.5]]); wall(2, 2, 2, 6, [[2.55, 3.85], [4.55, 5.55]]); wall(-2, 6, 0, 6, [[-1.6, -0.5]]); wall(0, 6, 2, 6, [[0.45, 1.65]]);
  // walls between homes, and doors to the middle
  wall(-0.8, -6, -0.8, -2); wall(0.8, -6, 0.8, -2); wall(2, 0, 6, 0); wall(-6, 0, -2, 0); wall(0, 2, 0, 6);
  wall(-2, -2, -0.8, -2, [[-1.7, -1.1]], { door: true }); wall(0.8, -2, 2, -2, [[1.1, 1.7]], { door: true }); wall(-2, 2, 2, 2, [[-1.3, -0.7], [0.7, 1.3]], { door: true }); for (const x of [-2, 2]) wall(x, -2, x, 2, [[-1.3, -0.7], [0.7, 1.3]], { door: true });
  const slat = (x, z, ax) => { for (let i = 0; i < 4; i++) add(F, box(ax ? 0.05 : 0.04, 1.0, 0.05, INK), x + (ax ? i * 0.15 : 0), 0.5, z + (ax ? 0 : i * 0.15)); }; slat(-1.62, -2, 1); slat(1.18, -2, 1); slat(-1.22, 2, 1); slat(0.78, 2, 1);
  for (const x of [-1.5, 1.5]) { add(F, box(0.62, 1.0, 1.0, "#56636a"), x, 0.5, 0); add(F, box(0.02, 0.78, 0.03, CREAM), x - Math.sign(x) * 0.32, 0.42, 0); }
  // a few paper pieces of furniture
  const bed = (x, z, r, c) => { const g = grp(F, x, 0.04, z); add(g, box(0.62, 0.2, 0.9, CREAM), 0, 0.1, 0); add(g, box(0.64, 0.06, 0.6, c), 0, 0.23, 0.16); add(g, box(0.46, 0.1, 0.18, "#ffffff"), 0, 0.24, -0.32); g.rotation.y = r; }, sofa = (x, z, r, c) => { const g = grp(F, x, 0.04, z); add(g, box(0.9, 0.2, 0.4, c), 0, 0.12, 0); add(g, box(0.9, 0.42, 0.12, c), 0, 0.22, -0.2); g.rotation.y = r; }, table = (x, z) => { const g = grp(F, x, 0.04, z); add(g, box(0.4, 0.05, 0.4, WOOD), 0, 0.32, 0); add(g, box(0.08, 0.3, 0.08, WOOD), 0, 0.16, 0); }, pot = (x, z, s = 0.24) => { const g = grp(F, x, 0.04, z); add(g, box(0.16, 0.16, 0.16, RED), 0, 0.08, 0); add(g, sh(new T.Mesh(new T.IcosahedronGeometry(s, 0), paper("leaf"))), 0, 0.34, 0); };
  bed(-1.4, -5.2, 0, BLUE); sofa(-1.4, -3.3, 0, RED); bed(1.4, -5.2, 0, RED); sofa(1.4, -3.3, 0, BLUE); bed(5.2, -1.1, Math.PI / 2, BLUE); sofa(3.4, -1.4, 0, RED); table(3.4, -0.6); bed(5.2, 1.1, Math.PI / 2, RED); sofa(3.4, 1.4, Math.PI, BLUE); table(3.4, 0.7); bed(-1.3, 5.2, Math.PI, BLUE); sofa(-1.5, 3.4, Math.PI / 2, RED); table(-0.7, 3.4); bed(-5.2, 1.1, -Math.PI / 2, BLUE); sofa(-3.4, 1.4, Math.PI, RED); bed(-5.2, -1.1, -Math.PI / 2, RED); sofa(-3.4, -1.4, 0, BLUE);
  sofa(0.36, 4.5, Math.PI / 2, BLUE); pot(0.3, 5.7); pot(1.72, 2.3, 0.2); table(0.5, 3.6); pot(-0.55, -5.7); bed(0.3, -5.2, 0, MUST);
  // home 5: tea, curtains, and the breeze
  const meTea = add(F, sprite("me_tea", 0.0021, 350, 720), 0.78, 0.03, 2.95);
  const curtain = (x, z, along, c) => { const g = grp(F, x, 1.12, z), m = new T.Mesh(new T.PlaneGeometry(0.3, 0.74, 1, 6), std({ color: c, side: T.DoubleSide })); m.geometry.translate(0, -0.37, 0); sh(m); if (along) m.rotation.y = Math.PI / 2; g.add(m); return { g, m, along, p: m.geometry.attributes.position, b: m.geometry.attributes.position.array.slice() }; };
  const curt = [curtain(0.58, 5.92, 0, CREAM), curtain(1.52, 5.92, 0, CREAM), curtain(2.09, 2.7, 1, CREAM), curtain(2.09, 3.7, 1, CREAM)];
  const redF = [[1.05, 6.09, 1.2, 0], [2.09, 3.2, 1.3, 1]].map(([x, z, w, ax]) => { const g = grp(F, x, 0.75, z); for (const [px, py, pw, ph] of [[0, 0.4, w + 0.18, 0.1], [0, -0.4, w + 0.18, 0.1], [-w / 2 - 0.04, 0, 0.1, 0.8], [w / 2 + 0.04, 0, 0.1, 0.8]]) add(g, ax ? box(0.08, ph, pw, RED) : box(pw, ph, 0.08, RED), ax ? 0 : px, py, ax ? px : 0); return g; });
  const V = (x, y, z) => new T.Vector3(x, y, z), wind = (o) => new T.CatmullRomCurve3([V(-3.2, 1.9 + o, 11.5), V(-0.2 + o * 0.6, 1.15, 8), V(1.05 + o, 0.78 + o * 0.3, 6), V(1.12 + o, 0.76, 4.7), V(1.45, 0.76 + o * 0.2, 3.6 + o * 0.8), V(2.1, 0.78 + o * 0.3, 3.2 + o), V(4.4, 1.1 + o, 3.1), V(8.5, 2.3 + o, 1.4)], false, "centripetal");
  const airPath = wind(0), RN = 90, ribbons = [[0.24, "#bfe9e4", 0.03], [-0.22, CREAM, 0.05], [0.08, MUST, 0.09]].map(([o, c, lag]) => { const cu = wind(o), P = [], I = []; for (let i = 0; i <= RN; i++) { const p = cu.getPointAt(i / RN), y = 0.035 + 0.02 * Math.sin(i * 0.4); P.push(p.x, p.y - y, p.z, p.x, p.y + y, p.z); if (i < RN) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); F.add(m); return { m, lag }; });
  const plane = (() => { const g = new T.BufferGeometry(), n = [0, 0, 0.62], l = [-0.34, 0.1, -0.42], r = [0.34, 0.1, -0.42], k = [0, -0.17, -0.42], c = [0, 0.03, -0.42]; g.setAttribute("position", new T.Float32BufferAttribute([n, l, c, n, c, r, n, c, k].flat(), 3)); g.computeVertexNormals(); const m = sh(new T.Mesh(g, std({ color: "#ffffff", side: T.DoubleSide, flatShading: true }))); m.scale.setScalar(0.95); F.add(m); return m; })();
  const tIn = tag(["IN"], 0.62, { bg: TEAL, ink: CREAM, seed: 5 }), tOut = tag(["OUT"], 0.62, { bg: RED, ink: CREAM, seed: 6 }); W.add(tIn, tOut);
  // home 9: its gate, its number, its owner
  for (const x of [-0.8, 0.8]) add(F, box(0.2, 1.42, 0.24, paper("cream", 0.1, 0.4)), x, 0.71, -1.98); for (const x of [-0.8, 0.8]) add(F, box(0.3, 0.1, 0.34, paper("teal", 0.1, 0.1)), x, 1.46, -1.98);
  const leaf = (s) => { const g = grp(F, s * 0.7, 0, -1.94), w = 0.68, p = grp(g, (-s * w) / 2, 0, 0); for (const y of [0.1, 0.72, 1.22]) add(p, box(w, 0.05, 0.05, INK), 0, y, 0); for (let i = 0; i < 6; i++) add(p, box(0.036, 1.14, 0.036, INK), -w / 2 + 0.03 + (i * (w - 0.06)) / 5, 0.66, 0); return g; }, gate = [leaf(-1), leaf(1)];
  const nine = add(F, sprite("nine", 0.0018, 350, 720), 0.02, 0.05, -2.6), nineArm = add(F, sprite("nine_arm", 0.0018, 80, 380), 0.27, 0.5, -2.55), plate = sticker(9, 0.27, TEAL); plate.material.depthTest = true; plate.renderOrder = 0; add(gate[0], plate, 0.66, 0.66, 0.06); plate.material.side = T.DoubleSide; add(F, box(1.0, 0.03, 0.46, paper("red", 0.3, 0.2)), 0, 0.045, -1.45).castShadow = false; { const m = add(F, down(tag(["HOME"], 0.3, { bg: RED, ink: CREAM, seed: 9 })), 0, 0.07, -1.45); m.renderOrder = 0; }

  // ---------- the lantern: frame, light, rays ----------
  const LT = grp(W, 0, R + 0.26, 0), fr = grp(LT, 0, 0, 0); for (const y of [0.06, 2, 3.94]) for (const s of [-1, 1]) { add(fr, box(4.2, 0.14, 0.14, "#7c4a22"), 0, y, s * 2.03); add(fr, box(0.14, 0.14, 4.2, "#7c4a22"), s * 2.03, y, 0); } for (const x of [-1, 1]) for (const z of [-1, 1]) add(fr, box(0.18, 4, 0.18, "#7c4a22"), x * 2.03, 2, z * 2.03);
  const core = add(LT, new T.Mesh(new T.BoxGeometry(3.3, 3.5, 3.3), new T.MeshBasicMaterial({ map: canvasTex(128, 256, (g) => { const q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, "#ffb53d"); q.addColorStop(0.5, "#fff3c4"); q.addColorStop(1, "#ffa52e"); g.fillStyle = q; g.fillRect(0, 0, 128, 256); }), fog: false })), 0, 1.95, 0);
  const rays = new T.Mesh(new T.PlaneGeometry(15, 15), new T.MeshBasicMaterial({ map: tex.rays, transparent: true, alphaTest: 0.3, depthWrite: false, fog: false })); W.add(rays);
  const halo = new T.Mesh(new T.PlaneGeometry(30, 30), new T.MeshBasicMaterial({ map: canvasTex(256, 256, (g) => { const q = g.createRadialGradient(128, 128, 10, 128, 128, 128); q.addColorStop(0, "rgba(255,190,90,.85)"); q.addColorStop(0.35, "rgba(255,150,60,.32)"); q.addColorStop(1, "rgba(255,140,50,0)"); g.fillStyle = q; g.fillRect(0, 0, 256, 256); }), transparent: true, depthWrite: false, fog: false })); W.add(halo);
  const stars = (() => { const r = rng(4), P = []; for (let i = 0; i < 90; i++) { const a = r() * Math.PI * 2, e = 0.02 + r() * 0.7; P.push(Math.sin(a) * Math.cos(e) * 150, 20 + Math.sin(e) * 150, Math.cos(a) * Math.cos(e) * 150); } const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); const m = new T.Points(g, new T.PointsMaterial({ color: CREAM, size: 5, sizeAttenuation: false, fog: false, transparent: true })); W.add(m); return m; })();

  // ---------- camera: target x y z, angle round, angle up, distance, lens, shift on screen x y (px), shadow size ----------
  const K = [
    [0, 0, R, 0, 0.2, 1.0, 26.5, 60, 0, 70, 13], [1.7, 0, R, 0, 0.1, 1.03, 26.4, 60, 0, 66, 13], [2.5, 0, R, 0, 0.03, 1.04, 28.4, 60, 0, 42, 13], [4.75, 0, R, 0, -0.12, 1.07, 28.2, 60, 0, 42, 13],
    [5.75, 0, R - 1, 0, -0.16, 1.14, 35, 46, 0, 62, 9], [8.35, 0, R - 1, 0, 0.06, 1.1, 34.4, 46, 0, 62, 9],
    [9.35, 1.35, R - 0.8, 4.2, 0.72, 0.84, 12.6, 46, -10, 60, 5], [12.3, 1.45, R - 0.8, 4.1, 0.82, 0.76, 11.8, 46, -10, 60, 5],
    [13.2, 0, R - 0.65, -2.2, 0.05, 0.66, 8.4, 46, 0, 120, 4], [16.2, 0, R - 0.65, -2.2, -0.05, 0.52, 7.6, 46, 0, 120, 4],
    [17.25, 0, 11, 0, -1.5, 0.52, 46, 46, 0, 0, 22], [19.0, 0, 25, 0, -2.62, 0.3, 76, 46, 0, -60, 30], [21.2, 0, 26, 0, -2.76, 0.24, 75, 46, 0, -70, 30],
    [22.1, 0, R + 0.6, 0, -2.6, 0.62, 28, 46, 0, 60, 10], [23.1, 0, R + 1.6, 0, -2.52, 0.4, 25, 46, 0, 70, 10], [24.5, 0, R + 1.8, 0, -2.42, 0.2, 25, 46, 0, 70, 10],
    [25.6, 0, 25, 0, -2.3, 0.13, 72, 46, 230, 290, 30], [30.9, 0, 26, 0, -2.0, 0.11, 70, 46, 230, 310, 30],
  ], kf = K[0].slice(1).map((_, j) => mono(K.map((r) => [r[0], r[j + 1]])));
  const $ = (i) => document.getElementById(i), sky = { night: $("sky-night") }, tmp = new T.Vector3(), lookP = new T.Vector3(), cDay = new T.Color(SKY), cNight = new T.Color(NIGHT), hDay = new T.Color("#ffffff"), hNight = new T.Color("#7f97c4");
  function draw(T0) {
    const t = T0 > 31.35 ? T0 - DUR : T0, k = t < 0 ? -q12(-t) : q12(t), hook = t < 5.05, floorS = t >= 4.95 && t < 17.3, stack = t >= 16.4;
    const [tx, ty, tz, az, el, di, fov, vx, vy, ss] = kf.map((f) => f(t)), night = smooth(seg(t, 23.3, 23.95));
    cam.fov = fov; cam.setViewOffset(1080, 1920, -vx, -vy, 1080, 1920); cam.position.set(tx + di * Math.sin(az) * Math.cos(el), ty + di * Math.sin(el), tz + di * Math.cos(az) * Math.cos(el)); cam.lookAt(tx, ty, tz); cam.updateMatrixWorld();
    const face = (m, r = 0) => { m.quaternion.copy(cam.quaternion); if (r) m.rotateZ(r); };
    // light walks round with the camera so the side we look at is never the dark one
    const la = az - 0.75; key.target.position.set(tx, ty, tz); key.position.set(tx + Math.sin(la) * 34, ty + 46, tz + Math.cos(la) * 34); const sc0 = key.shadow.camera; sc0.left = sc0.bottom = -ss; sc0.right = sc0.top = ss; sc0.near = 1; sc0.far = 130; sc0.updateProjectionMatrix();
    hemi.intensity = lerp(2.1, 0.85, night); hemi.color.lerpColors(hDay, hNight, night); key.intensity = lerp(1.7, 0.3, night); scene.fog.color.lerpColors(cDay, cNight, night); scene.fog.near = di + 18; scene.fog.far = di + (stack ? 78 : 62); sky.night.style.opacity = night; stars.visible = night > 0.05 && stack; stars.material.opacity = night;
    cars.forEach(({ g, l, ax, dir, o }) => { const p = ((o + (k + 40) * 7) % 90) - 45, q = p * dir; g.position.set(ax ? q : l, 0, ax ? l : q); });
    // the tower: whole in the hook, sinks away, then comes back a level at a time
    const sink = in3(seg(t, 4.98, 5.55)) * 60; pod.position.y = hook || stack ? 0 : -sink;
    floors.forEach((g, i) => { const y = B0 + i * FH; if (!stack) { g.visible = t < 5.6; g.position.y = y - sink; g.rotation.y = 0; } else { const u = seg(t, LAND[i] - 0.3, LAND[i]), v = seg(t, LAND[i], LAND[i] + 0.14); g.visible = u > 0; g.position.y = y + (1 - in3(u)) * 0 + (1 - u * u) * 26; g.rotation.y = (1 - u) * 0.5 * (i % 2 ? 1 : -1); g.scale.y = 1 - Math.sin(v * Math.PI) * 0.12; } if (!stack) g.scale.y = 1; });
    facade.flat().forEach((m) => (m.emissiveIntensity = night * 0.95)); mids.forEach((m, i) => { const s = t > 19.5 && t < 31 ? pop(k, 20.28 + i * 0.07) * (1 - seg(t, 22.6, 22.9)) : 0; m.visible = s > 0.01; m.scale.set(s || 0.01, s || 0.01, 1); });
    S1(six, t > 19.5 && t < 23 ? pop(k, 20.42) * (1 - seg(k, 21.3, 21.5)) : 0); six.position.set(8.0, 13.6, -9.2); face(six, 0.05);
    { const off = seg(t, 5.3, 5.85), on = seg(t, 19.02, 19.32); lid.material = stack ? lidCream : lidRed; if (stack) { lid.visible = on > 0; lid.position.set(0, R + (1 - in3(on)) * 24, 0); lid.rotation.set(0, (1 - on) * 0.7, 0); } else { lid.visible = off < 1; lid.position.set(-in3(off) * 16, R + out3(off) * 7, -off * 5); lid.rotation.set(0, off * 0.8, off * 1.5); } }
    // four snips
    corners.forEach((c, i) => {
      const a = SNIP[i], u = (t - a) / 1.05, f = u <= 0 ? 0 : Math.pow(u, 2.1) * 1.75; c.fall.visible = hook && u < 1.02; c.fall.setRotationFromAxisAngle(c.ax, f); c.fall.position.y = B0 - Math.max(0, u) * 3;
      const p = c.card.position, q = c.card.rotation, e = out3(clamp((k - a) / 0.5)), g = smooth(seg(k, 3.3 + i * 0.09, 3.75 + i * 0.09)), away = in3(seg(k, 4.55, 5.0)); q.set(0, 0, 0); c.card.scale.setScalar(1); c.solid.visible = true; c.lat.visible = false; c.card.visible = t < 5.05 || t > 21.3;
      if (t < 5.05) {
        if (t < a) p.set(c.sx * 4, R + 0.13, c.sz * 4); else { const w = k * 3 + i, out = smooth(seg(k, 1.75, 2.2)); p.set(c.sx * (lerp(4, 5.4, e) + out * 3.4), R + 0.13 + e * 2.2 + Math.sin(w) * 0.15, c.sz * lerp(4, 4.9, e) + out * (c.sz > 0 ? 1.4 : -3.2)); q.set(c.sz * e * 0.34 + Math.sin(w) * 0.05, c.sx * e * 0.16 * (i % 2 ? 1 : -1), -c.sx * e * 0.3 + Math.cos(w) * 0.05); }
        if (g > 0) { p.lerp(tmp.set((i - 1.5) * 0.14 - away * 15, R + 5.2 + i * 0.34 + away * 3, 0.9 + away * 5), g); p.y += Math.sin(g * Math.PI) * 2; q.set(lerp(q.x, 0.42, g), lerp(q.y, (i - 1.5) * 0.1, g), lerp(q.z, 0, g)); }
      } else if (stack) { // in from the left as one stack, dealt out flat on the four arms, folded up
        const inn = out3(seg(k, 21.38, 21.72)), dl = smooth(seg(k, 21.98 + i * 0.07, 22.3 + i * 0.07)), fo = back(seg(k, FOLD[i], FOLD[i] + 0.3), 1.1), o = [[0, 1], [1, 0], [0, -1], [-1, 0]][i], st = tmp.copy(cam.position).addScaledVector(lookP.set(0, 0, -1).applyQuaternion(cam.quaternion), 17).addScaledVector(lookP.set(1, 0, 0).applyQuaternion(cam.quaternion), lerp(-9, 0, inn) + (i - 1.5) * 0.12).addScaledVector(lookP.set(0, 1, 0).applyQuaternion(cam.quaternion), 0.5 + i * 0.12);
        const an = fo * Math.PI / 2, ry = Math.atan2(o[0], o[1]); p.copy(st); c.card.quaternion.copy(cam.quaternion); c.card.rotateX(Math.PI / 2); c.card.rotateY((i - 1.5) * 0.08); c.card.scale.setScalar(0.92);
        if (dl > 0) { const h = 2 * Math.cos(an), v = 2 * Math.sin(an), tq = new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)).multiply(new T.Quaternion().setFromEuler(new T.Euler(-an, 0, 0))); lookP.set(o[0] * (2 + h), R + 0.42 + v, o[1] * (2 + h)); p.lerp(lookP, dl); p.y += Math.sin(dl * Math.PI) * 2.5; c.card.quaternion.slerp(tq, dl); c.card.scale.setScalar(lerp(0.92, 1, dl)); }
        c.solid.visible = k < FOLD[i] + 0.12; c.lat.visible = !c.solid.visible; c.lat.material.emissiveIntensity = night * 0.42;
      }
    });
    { const a = pop(k, 3.98, 0.2), b = seg(k, 4.55, 5.0), c = seg(k, 21.38, 21.72), d = in3(seg(k, 21.92, 22.2)); later.visible = (t > 3.9 && t < 5.02) || (t > 21.38 && t < 22.25); if (t < 6) { const s = corners[3].card.position; later.position.set(s.x - 0.1, s.y + 0.75, s.z + 0.55); face(later, -0.12); later.scale.setScalar(Math.max(0.01, a)); } else { const s = corners[3].card.position; later.quaternion.copy(cam.quaternion); lookP.set(0, 0, -1).applyQuaternion(cam.quaternion); later.position.copy(cam.position).addScaledVector(lookP, 16).addScaledVector(lookP.set(1, 0, 0).applyQuaternion(cam.quaternion), lerp(-9, 0, out3(c)) + d * 3).addScaledVector(lookP.set(0, 1, 0).applyQuaternion(cam.quaternion), 0.6 - d * 14); later.rotateZ(-0.12 - d * 1.6); later.scale.setScalar(0.95); } }
    // scissors: a quick hop from cut to cut, blades open on the way, shut on the snip
    { let i = 0; while (i < 3 && k > SNIP[i] + 0.12) i++; const [x1, z1, r1] = CUT[i], [x0, z0, r0] = i ? CUT[i - 1] : [x1 - 1.5, z1 + 11, r1 - 0.5], u = i ? smooth(seg(k, SNIP[i - 1] + 0.12, SNIP[i] - 0.14)) : smooth(seg(k, -0.5, -0.08)), out = in3(seg(k, 1.72, 2.15)), cl = seg(k, SNIP[i] - 0.18, SNIP[i]);
      sc.visible = k > -0.5 && t < 2.2; const adv = cl * 1.1, dx = Math.cos(r1), dz = -Math.sin(r1); sc.position.set(lerp(x0, x1, u) + dx * adv - out * 14, R + 1.0 + Math.sin(u * Math.PI) * (i ? 1.6 : 0) + out * 3, lerp(z0, z1, u) + dz * adv + out * 4); sc.rotation.y = lerp(r0, r1, u) + out * 0.7; const op = lerp(0.36, 0.015, in3(cl)) + (k > 1.68 ? 0.15 : 0); scA.rotation.z = op; scB.rotation.z = -op; }
    scraps.forEach((o) => { const u = k - o.t; o.m.visible = u > 0 && u < 1.3 && t < 4; if (o.m.visible) { o.m.position.set(o.x + o.vx * u, R + 0.5 + o.vy * u - 11 * u * u, o.z + o.vz * u); o.m.rotation.set(u * o.w, u * o.w * 0.7, o.w); } });
    pins4.forEach(({ m, x, z }, i) => { S1(m, t < 3 ? 1 - seg(k, SNIP[i], SNIP[i] + 0.12) : 0); m.position.set(x, R + 0.7, z); face(m, Math.sin(i * 2) * 0.1); });
    pins8.forEach(({ m, x, z }, i) => { S1(m, hook ? pop(k, PIN[i], 0.24) * (1 + 0.28 * Math.sin(seg(k, 2.8 + i * 0.02, 3.1 + i * 0.02) * Math.PI)) * (1 - seg(k, 4.8, 5.0)) : 0); m.position.set(x, R + 0.8, z); face(m, Math.sin(k * 7 + i) * 0.06); });
    // level 10
    F.visible = floorS; { const d = in3(seg(t, 16.36, LAND[0])); F.position.y = lerp(FY, B0 + 0.24, d); F.scale.set(1, lerp(1, 0.74, d), 1); if (t > LAND[0] + 0.05) F.visible = false; }
    if (F.visible) {
      const zoom = seg(t, 8.5, 9.0); H.forEach(({ x, z, up, s, k: q }, i) => { const n9 = i === 8, lit = up ? seg(k, 7.1 + i * 0.1, 7.22 + i * 0.1) : 0; if (up) { up.visible = lit > 0; up.position.y = 0.03 + Math.sin(lit * Math.PI) * 0.3; } S1(s, t < 9 ? pop(k, 6.24 + i * 0.075) * (1 - zoom) * (1 + 0.45 * Math.sin(seg(k, 7.1 + i * 0.1, 7.4 + i * 0.1) * Math.PI) * (n9 ? 0 : 1)) : 0); s.position.set(x, FY + 1.5, z); face(s, Math.sin(k * 5 + i) * 0.05); });
      redF.forEach((g, i) => { const s = pop(k, 9.46 + i * 0.26, 0.24); g.visible = s > 0.01 && t < 12.7; g.scale.setScalar(Math.max(0.01, s) * (1 + 0.05 * Math.sin(k * 8))); });
      meTea.rotation.y = az * 0.9; meTea.position.y = 0.03 + Math.abs(Math.sin(k * 4)) * 0.025; meTea.rotation.z = Math.sin(k * 4) * 0.02;
      const w = seg(k, 9.8, 11.0); curt.forEach(({ m, p, b, along }, i) => { const dir = i < 2 ? -1 : 1; for (let j = 0; j < p.count; j++) { const y = b[j * 3 + 1], q = -y / 0.74; p.array[j * 3 + 2] = dir * (q * q * (0.12 + 0.42 * w) + Math.sin(k * 11 + y * 7 + i) * 0.07 * q * (0.3 + w)); p.array[j * 3 + 1] = y + q * q * 0.13 * w; } p.needsUpdate = true; m.geometry.computeVertexNormals(); });
      const u = airU(t); plane.visible = t > 10.0 && t < 12.8; if (plane.visible) { const a = clamp(u, 0, 0.999); airPath.getPointAt(a, plane.position); airPath.getTangentAt(a, tmp); lookP.copy(plane.position); lookP.y += FY; plane.up.set(0, 1, 0); plane.lookAt(lookP.add(tmp)); plane.rotateZ(Math.sin(k * 6) * 0.16); }
      ribbons.forEach(({ m, lag }) => { const h = clamp(u - lag * 0.5) * RN, l = clamp(u - lag * 0.5 - 0.46) * RN, a = Math.floor(l), n = Math.max(0, Math.floor(h) - a); m.visible = n > 0 && t < 13; m.geometry.setDrawRange(a * 6, n * 6); });
      S1(tIn, t < 12.75 ? pop(k, 11.12, 0.2) : 0); tIn.position.set(1.15, FY + 1.9, 5.75); face(tIn, 0.08); S1(tOut, t < 12.75 ? pop(k, 11.8, 0.2) : 0); tOut.position.set(2.75, FY + 1.85, 3.1); face(tOut, -0.08);
      const op = back(seg(k, 15.34, 15.86), 1.2) * 1.75; gate[0].rotation.y = -op; gate[1].rotation.y = op; const hi = seg(k, 14.2, 14.5), wv = Math.sin(k * 12) * 0.3 * hi; S1(nine, pop(k, 12.62, 0.24)); nine.position.y = 0.05 + Math.abs(Math.sin(k * 5)) * 0.02; nine.rotation.z = Math.sin(k * 5) * 0.02; nineArm.visible = hi > 0; nineArm.rotation.z = lerp(-2.4, -0.3, hi) + wv; nineArm.position.y = 0.5 + nine.position.y; S1(plate, 1 + 0.6 * Math.sin(seg(k, 12.95, 13.35) * Math.PI));
    } else { H.forEach(({ s }) => (s.visible = false)); tIn.visible = tOut.visible = false; }
    // the light
    const L = t < 31.35 ? seg(k, LIGHT, LIGHT + 0.12) : 0, fl = L * (k < LIGHT + 0.34 && Math.floor(k * 12) % 2 ? 0.55 : 1), fin = stack ? pop(k, 23.3, 0.2) : 0; fr.visible = fin > 0.02; fr.scale.set(1, Math.max(0.02, fin), 1); core.visible = fl > 0; core.material.color.setScalar(0.55 + 0.45 * fl); glow.position.set(0, R + 5.2, 0); glow.intensity = fl * 95; glow.visible = fl > 0;
    const bh = lookP.copy(cam.position).sub(tmp.set(0, R + 2.2, 0)).normalize(); halo.visible = rays.visible = fl > 0; rays.position.set(0, R + 2.2, 0).addScaledVector(bh, -4.2); halo.position.set(0, R + 2.2, 0).addScaledVector(bh, -3.6); face(halo); face(rays, Math.floor(k * 4) * 0.09); const rs = pop(k, LIGHT + 0.04, 0.3); rays.scale.setScalar(Math.max(0.01, rs * (1 + 0.04 * (Math.floor(k * 4) % 2)))); halo.material.opacity = fl;
    renderer.render(scene, cam);
  }
  const airU = mono([[10.05, 0], [11.2, 0.42], [11.86, 0.62], [12.8, 1]]);
  const tl = gsap.timeline({ paused: true }); let last = 0; const dr = { _t: 0, get t() { return this._t; }, set t(x) { this._t = x; const n = Math.round(x * 120); if (n !== last) { last = n; draw(n / 120); window.__draws = (window.__draws || 0) + 1; } } }; // the renderer seeks each frame more than once; draw it once
  tl.to(dr, { t: DUR, duration: DUR, ease: "none" }, 0); draw(0);
  window.__stageDraw = draw; window.__stageInfo = renderer.info; window.__timelines = window.__timelines || {}; window.__timelines["stage3d"] = tl;
})();
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {}; window.__hf.buildReady["stage3d"] = ready;
