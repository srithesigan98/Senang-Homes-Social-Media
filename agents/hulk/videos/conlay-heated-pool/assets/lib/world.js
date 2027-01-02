// Paper kit: cut-outs with a scissor edge, halftone shading, torn Anton labels and torn sheets, on one canvas.
// tools/build.py joins kit.js + scenes.js + kit-end.js into assets/lib/world.js. The camera moves at 30 fps, the paper holds 12 poses a second.
(() => {
  const W = 1080, H = 1920, Q = window.CUES, TAU = Math.PI * 2, F = Q.film;
  const at = (v, i) => Q[v][i][1] - 0.02, fin = (v) => Q[v][Q[v].length - 1][2];
  const cv = document.getElementById("cv"), main = cv.getContext("2d");
  let g = main;

  // ---------- time ----------
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, mod = (a, b) => ((a % b) + b) % b;
  const E = { lin: (x) => x, out: (x) => 1 - (1 - x) ** 3, in: (x) => x ** 3, io: (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2), back: (x) => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2 };
  const on2 = (t) => Math.floor(t * 12 + 1e-6) / 12; // stop-motion: 12 poses a second
  const pr = (t, a, d, e = E.out) => e(clamp((t - a) / d));
  const hit = (t, a, d = 0.35) => (t < a ? 0 : Math.exp(-(t - a) / (d * 0.35)));
  const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const keys = (t, ks, e = E.io) => { let v = ks[0][1]; for (let i = 1; i < ks.length; i++) v = lerp(v, ks[i][1], pr(t, ks[i][0], ks[i][2] || 0.4, e)); return v; };

  // ---------- colour and shapes (g is the canvas being drawn on) ----------
  const C = { ink: "#1d2023", cream: "#fbf6ea", red: "#e4512b", redS: "#b93c1d", must: "#efb136", mustS: "#cc8e1c", teal: "#5fa8a0", tealS: "#3d7f79", blue: "#3b6fb5", blueS: "#28508a", navy: "#23365c", sky: "#bfdcd8", leaf: "#6f9d57", leafS: "#4f7a3b", forest: "#1f4438", kraft: "#c99a62", kraftS: "#a37743", grey: "#a9a59b", greyS: "#78756e", greyD: "#4c4a47", skin: "#c98a5c", skinS: "#a56a40", pink: "#eca58f" };
  const box = (x, y, w, h, r = 0) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const fill = (c) => { g.fillStyle = c; g.fill(); };
  const rect = (x, y, w, h, c, r = 0) => { box(x, y, w, h, r); fill(c); };
  const circ = (x, y, r, c) => { g.beginPath(); g.arc(x, y, Math.max(r, 0), 0, TAU); fill(c); };
  const ell = (x, y, rx, ry, c, rot = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(rx, 0), Math.max(ry, 0), rot, 0, TAU); fill(c); };
  const path = (p, close = true) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath(); };
  const poly = (p, c) => { path(p); fill(c); };
  const line = (p, c, w, cap = "round") => { path(p, false); g.strokeStyle = c; g.lineWidth = w; g.lineCap = cap; g.lineJoin = "round"; g.stroke(); };
  const curve = (d, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = "round"; g.stroke(new Path2D(d)); };
  const shape = (d, c) => { g.fillStyle = c; g.fill(new Path2D(d)); };
  const at2 = (x, y, fn, { s = 1, sx = s, sy = s, r = 0, a = 1 } = {}) => { if (a <= 0 || !sx || !sy) return; g.save(); g.translate(x, y); if (r) g.rotate(r); if (sx !== 1 || sy !== 1) g.scale(sx, sy); g.globalAlpha *= a; fn(); g.restore(); };
  const clip = (p, fn) => { g.save(); p(); g.clip(); fn(); g.restore(); };
  const word = (s, x, y, size, c, { f = "Anton", al = "center", ls = 0, w = "" } = {}) => { g.font = `${w} ${size}px ${f}`; g.letterSpacing = ls + "px"; g.textAlign = al; g.textBaseline = "alphabetic"; g.fillStyle = c; g.fillText(s, x, y); g.letterSpacing = "0px"; };

  // ---------- the print shop: every prop is drawn once, printed as newsprint, cut out and kept ----------
  const mk = (w, h) => { const c = document.createElement("canvas"); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
  const on = (c, fn) => { const o = g; g = c.getContext("2d"); fn(); g = o; };
  const BOX = {}, IMG = {}; let TEX = null;
  // cut(name, [x0, y0, x1, y1], draw, options). (0, 0) in draw is the pin the piece turns on.
  function cut(name, [x0, y0, x1, y1], draw, { ss = 1.4, edge = 9, vol = 0.55, dots = 0.42, sh = 1, tex = 0.42, seed = name.length * 7 + name.charCodeAt(0) } = {}) {
    const P = edge + 34, w = x1 - x0 + 2 * P, h = y1 - y0 + 2 * P, big = () => mk(w * ss, h * ss);
    const art = big(); on(art, () => { g.scale(ss, ss); g.translate(P - x0, P - y0); draw(); });
    const A = art.getContext("2d");
    if (vol || dots) { // a soft dark side at the lower right, turned into halftone dots
      const st = 7.5 * ss, lw = Math.ceil(art.width / st) + 1, lh = Math.ceil(art.height / st) + 1, sm = mk(lw, lh), s2 = sm.getContext("2d", { willReadFrequently: true }); s2.drawImage(art, 0, 0, lw * st, lh * st, 0, 0, lw, lh);
      const im = s2.getImageData(0, 0, lw, lh), px = im.data; let m = new Float32Array(lw * lh); for (let i = 0; i < m.length; i++) m[i] = px[i * 4 + 3] / 255;
      const blur = (dx, dy) => { const o = new Float32Array(lw * lh), R = 3; for (let y = 0; y < lh; y++) for (let x = 0; x < lw; x++) { let q = 0, n = 0; for (let k = -R; k <= R; k++) { const X = x + k * dx, Y = y + k * dy; n++; if (X >= 0 && Y >= 0 && X < lw && Y < lh) q += m[Y * lw + X]; } o[y * lw + x] = q / n; } m = o; }; blur(1, 0); blur(0, 1);
      const dk = (x, y) => { const X = Math.min(lw - 1, x + 3), Y = Math.min(lh - 1, y + 4); return clamp((1 - m[Y * lw + X]) * 1.15); };
      for (let y = 0; y < lh; y++) for (let x = 0; x < lw; x++) { const q = (y * lw + x) * 4; px[q] = 18; px[q + 1] = 12; px[q + 2] = 8; px[q + 3] = 255 * dk(x, y); } s2.putImageData(im, 0, 0);
      A.save(); A.setTransform(1, 0, 0, 1, 0, 0); A.globalCompositeOperation = "source-atop"; A.imageSmoothingQuality = "high"; A.globalAlpha = 0.4 * vol; A.drawImage(sm, 0, 0, lw * st, lh * st); A.globalAlpha = 1;
      A.fillStyle = `rgba(18,12,8,${dots})`; A.beginPath();
      for (let j = 0; j < lh; j++) for (let i = 0; i < lw; i++) { const r = st * 0.5 * Math.sqrt(clamp(dk(i, j) * 0.8 + 0.03)); if (r < 0.6) continue; const X = (i + (j % 2) / 2 + 0.25) * st, Y = (j + 0.5) * st; A.moveTo(X + r, Y); A.arc(X, Y, r, 0, TAU); }
      A.fill(); A.restore();
    }
    if (tex) { A.save(); A.setTransform(1, 0, 0, 1, 0, 0); A.globalCompositeOperation = "source-atop"; A.globalAlpha = tex; A.fillStyle = A.createPattern(TEX, "repeat"); A.fillRect(0, 0, art.width, art.height); A.restore(); }
    const out = big(), o = out.getContext("2d");
    if (edge) { // the white rim a pair of scissors leaves
      const sil = big(), q = sil.getContext("2d"); q.drawImage(art, 0, 0); q.globalCompositeOperation = "source-in"; q.fillStyle = "#fbf4e4"; q.fillRect(0, 0, sil.width, sil.height);
      const rim = big(), z = rim.getContext("2d"); for (let i = 0; i < 30; i++) { const a = (i / 30) * TAU, r = edge * ss * (0.72 + 0.5 * rnd(i * 3 + seed)); z.drawImage(sil, Math.cos(a) * r, Math.sin(a) * r); }
      z.globalCompositeOperation = "source-atop"; z.globalAlpha = 0.5; z.fillStyle = z.createPattern(TEX, "repeat"); z.fillRect(0, 0, rim.width, rim.height); z.globalCompositeOperation = "source-over"; z.globalAlpha = 1; z.drawImage(art, 0, 0);
      if (sh) { o.shadowColor = `rgba(22,14,8,${0.42 * sh})`; o.shadowBlur = 11 * ss; o.shadowOffsetX = 7 * ss; o.shadowOffsetY = 12 * ss; } o.drawImage(rim, 0, 0);
    } else { if (sh) { o.shadowColor = `rgba(22,14,8,${0.42 * sh})`; o.shadowBlur = 11 * ss; o.shadowOffsetX = 7 * ss; o.shadowOffsetY = 12 * ss; } o.drawImage(art, 0, 0); }
    BOX[name] = { c: out, x: x0 - P, y: y0 - P, w: out.width / ss, h: out.height / ss };
  }
  const put = (name, x, y, o) => { const b = BOX[name]; if (!b) throw new Error("no cut-out " + name); at2(x, y, () => g.drawImage(b.c, b.x, b.y, b.w, b.h), o); };
  // a print that is already in assets/img: w wide, pinned at (ax, ay) of its own box
  const pic = (name, x, y, w, { ax = 0.5, ay = 1, f = 1, ...o } = {}) => { const im = IMG[name]; if (!im) throw new Error("no print " + name); const h = (w * im.height) / im.width; at2(x, y, () => { if (f < 0) g.scale(-1, 1); g.drawImage(im, -w * ax, -h * ay, w, h); }, o); };

  // ---------- paper ----------
  const rag = (x0, y0, x1, y1, seed, j = 11, st = 46) => { // a hand-torn outline
    const p = []; let i = seed * 97; const n = (a, b) => Math.max(1, Math.round(Math.abs(b - a) / st));
    [[x0, y0, x1, y0], [x1, y0, x1, y1], [x1, y1, x0, y1], [x0, y1, x0, y0]].forEach(([a, b, c, d]) => { const m = n(a + b, c + d); for (let k = 0; k < m; k++) { const u = (k + (k ? rnd(i++) * 0.5 - 0.25 : 0)) / m, q = (rnd(i++) - 0.5) * 2 * j; p.push([lerp(a, c, u) + (a === c ? q : 0), lerp(b, d, u) + (b === d ? q : 0)]); } }); return p;
  };
  // a piece of paper drawn afresh each frame (it can change shape): shadow, white rim, coloured sheet
  const papr = (p, n, { edge = 5, sh = 0.32, x = 0, y = 0 } = {}) => { g.save(); if (sh) { g.shadowColor = `rgba(22,14,8,${sh})`; g.shadowBlur = 10; g.shadowOffsetX = 5; g.shadowOffsetY = 9; } path(p); g.strokeStyle = g.fillStyle = "#fbf4e4"; g.lineWidth = edge * 2; g.lineJoin = "round"; g.fill(); if (edge) g.stroke(); g.restore(); path(p); if (PAPER[n]) sheetFill(n, x, y); else g.fillStyle = n; g.fill(); };
  // an arm or a leg: a strip of paper through a list of joints
  const strip = (p, c, w, e = 5) => { g.save(); g.shadowColor = "rgba(22,14,8,.3)"; g.shadowBlur = 8; g.shadowOffsetX = 4; g.shadowOffsetY = 7; line(p, "#fbf4e4", w + e * 2); g.restore(); line(p, c, w); };
  const limb = (x0, y0, x1, y1, bend = 0) => { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, d = Math.hypot(x1 - x0, y1 - y0) || 1; return [[x0, y0], [mx - ((y1 - y0) / d) * bend, my + ((x1 - x0) / d) * bend], [x1, y1]]; };
  const PAPER = {};
  const paper = (n) => PAPER[n];
  const sheetFill = (n, x = 0, y = 0) => { const m = new DOMMatrix().translate(x, y); const p = PAPER[n]; p.setTransform(m); g.fillStyle = p; };
  const bgd = (n) => { sheetFill(n, -90, -90); g.fillRect(-300, -300, W + 600, H + 600); };
  // a big torn sheet, drawn once per name: hills, roads, walls, skies
  const sheet = (name, paperName, p, { edge = 9, sh = 0.36, ss = 1, then = null } = {}) => {
    const xs = p.map((a) => a[0]), ys = p.map((a) => a[1]), x0 = Math.min(...xs) - 30, y0 = Math.min(...ys) - 30, x1 = Math.max(...xs) + 40, y1 = Math.max(...ys) + 44, c = mk((x1 - x0) * ss, (y1 - y0) * ss);
    on(c, () => { g.scale(ss, ss); g.translate(-x0, -y0); g.save(); g.shadowColor = `rgba(22,14,8,${sh})`; g.shadowBlur = 14; g.shadowOffsetX = 6; g.shadowOffsetY = 10; path(p); g.fillStyle = "#fbf4e4"; g.fill(); g.restore(); if (edge) { path(p); g.strokeStyle = "#fbf4e4"; g.lineWidth = edge * 2; g.lineJoin = "round"; g.stroke(); } path(p); sheetFill(paperName, x0, y0); g.fill(); if (then) { g.save(); path(p); g.clip(); then(); g.restore(); } });
    BOX[name] = { c, x: x0, y: y0, w: c.width / ss, h: c.height / ss };
  };
  // a strip of torn paper with a word on it: label(name, text, size, paper, ink). Its pin is the left middle (al: 0) or the centre (al: .5)
  const label = (name, s, size, pn = "cream", ink = C.ink, { al = 0, f = "Anton", px = size * 0.2, hh = 1.26, seed = s.length + size, ls = 0, w = "" } = {}) => {
    g.font = `${w} ${size}px ${f}`; g.letterSpacing = ls + "px"; const tw = g.measureText(s).width; g.letterSpacing = "0px"; const lw = tw + px * 2, lh = size * hh, x0 = -lw * al, y0 = -lh / 2;
    sheet(name, pn, rag(x0, y0, x0 + lw, y0 + lh, seed, 5, 40), { edge: 4, sh: 0.42, ss: 1.4, then: () => word(s, x0 + px, y0 + lh / 2 + size * (f === "Anton" ? 0.395 : 0.34), size, ink, { al: "left", f, ls, w }) });
    BOX[name].lw = lw; BOX[name].lh = lh;
  };
  // slapped onto the page: too big, too small, home. Leaves by flying off.
  const slap = (name, x, y, t, a, b = 99, r = 0) => { const T = on2(t); if (T < a - 0.02 || t >= b) return; const i = Math.floor((T - a + 0.03) * 12), s = [1.45, 0.94, 1.03][i] || 1, rr = [r - 0.1, r + 0.035, r - 0.015][i]; put(name, x, y, { s, r: rr === undefined ? r : rr }); };
  // a headline: labels stacked from the top, [name, comes, goes, tilt]
  const heads = (t, ls, x = 60, y = 262) => ls.forEach(([n, a, b = 99, r = 0]) => { const h = BOX[n].lh; slap(n, x, y + h / 2, t, a, b, r); y += h - 5; });
  const drop = (t, a) => { const i = Math.floor((on2(t) - a + 0.03) * 12); return i < 0 ? 0 : [1.3, 0.93, 1.04][i] || 1; }; // the same for any cut-out: s: drop(t, when)

  // ---------- googly eyes, hands drawn straight on the page ----------
  const blink = (t, s = 0) => { const c = mod(on2(t) + s * 1.7, 2.9); return c < 0.17 ? 1 : 0; };
  const eye = (x, y, r, [lx, ly] = [0, 0], { lid = 0, c = C.ink, sk = "#fbf4e4", p = 0.5 } = {}) => {
    g.save(); g.shadowColor = "rgba(22,14,8,.35)"; g.shadowBlur = r * 0.2; g.shadowOffsetX = r * 0.08; g.shadowOffsetY = r * 0.14; circ(x, y, r, "#fffdf5"); g.restore();
    g.beginPath(); g.arc(x, y, r, 0, TAU); g.strokeStyle = c; g.lineWidth = r * 0.13; g.stroke(); const q = r * (1 - p) * 0.8; circ(x + clamp(lx, -1, 1) * q, y + clamp(ly, -1, 1) * q, r * p, C.ink); circ(x + clamp(lx, -1, 1) * q - r * 0.14, y + clamp(ly, -1, 1) * q - r * 0.16, r * 0.13, "#fffdf5");
    if (lid >= 0.95) { circ(x, y, r * 1.06, sk); g.beginPath(); g.arc(x, y - r * 0.35, r * 0.95, 0.35, Math.PI - 0.35); g.strokeStyle = c; g.lineWidth = r * 0.17; g.lineCap = "round"; g.stroke(); } else if (lid > 0) { const h = 1 - 2 * lid, q2 = r * Math.sqrt(Math.max(0, 1 - h * h)); clip(() => { g.beginPath(); g.arc(x, y, r * 1.08, 0, TAU); }, () => rect(x - r * 1.2, y - r * 1.2, r * 2.4, r * (1.2 - h), sk)); line([[x - q2, y - r * h], [x + q2, y - r * h]], c, r * 0.15); }
  };
  const mouth = (x, y, w, o = 0, m = 1, c = C.ink) => { if (o > 0.08) { ell(x, y, w * (0.36 + 0.12 * o), w * 0.52 * o, c); ell(x, y + w * 0.26 * o, w * 0.24, w * 0.18 * o, C.red); } else { g.beginPath(); g.moveTo(x - w / 2, y - m * w * 0.1); g.quadraticCurveTo(x, y + m * w * 0.34, x + w / 2, y - m * w * 0.1); g.strokeStyle = c; g.lineWidth = Math.max(4, w * 0.13); g.lineCap = "round"; g.stroke(); } };
  const talk = (t, v) => { const T = on2(t); return Q[v].some((q) => T >= q[1] - 0.02 && T < q[2]) ? 0.25 + 0.75 * rnd(Math.floor(T * 12)) : 0; };
  const arrow = (x0, y0, x1, y1, k, c = C.red, w = 12, b = 0.2) => { if (k <= 0) return; const mx = (x0 + x1) / 2 - (y1 - y0) * b, my = (y0 + y1) / 2 + (x1 - x0) * b, P = [], q = (u) => [(1 - u) ** 2 * x0 + 2 * u * (1 - u) * mx + u * u * x1, (1 - u) ** 2 * y0 + 2 * u * (1 - u) * my + u * u * y1]; for (let i = 0; i <= 20 * k; i++) P.push(q(i / 20)); if (P.length > 1) line(P, c, w); if (k > 0.9) { const a = Math.atan2(y1 - q(0.85)[1], x1 - q(0.85)[0]); [-0.6, 0.6].forEach((d) => line([[x1, y1], [x1 - Math.cos(a + d) * w * 3.6, y1 - Math.sin(a + d) * w * 3.6]], c, w)); } };
  const shake = (t, a, n = 14) => { const i = Math.floor((t - a) * 15 + 1e-6); return i < 0 || i > 3 ? [0, 0] : [[-n, n * 0.6], [n * 0.7, -n * 0.5], [-n * 0.3, n * 0.2], [0, 0]][i]; };
  // ==================== This pool has a heater. In Kuala Lumpur. ====================
  // A shivering pool on a tower, a sweating sun, a heater drops in -> 33 degrees, the ice kacang is soup -> who is cold at The Conlay? -> the auntie, the concierge, the station with the moustache -> it's the pool -> drops leave with suitcases marked HEAT -> you, every time -> all night, no towel -> somebody brings the towel, which is the scarf of the first picture, loops.
  const PICS = ["h_pinch", "tree0", "tree1", "pot"];
  const PAPERS = ["red", "kraft", "teal", "mustard", "sky", "forest", "blue", "ink", "leaf", "navy"];
  const A = (v, i, d = 0) => at(v, i) + d;
  const WH = "#fbf6ea", WD = "#a9632f", WDS = "#7a4a24", TL = "#7cc4d2", TLS = "#4f9fb6", WA = "#2f86ad", GR = "#3f8f4f", DR = "#9bd8e8";

  function props() {
    // ---- the hero: a pool with a face. Pin: the middle of its floor
    cut("tank", [-330, -292, 330, 6], () => { rect(-312, -262, 624, 264, TL, 10); clip(() => box(-312, -262, 624, 264, 10), () => { rect(-312, -48, 624, 52, TLS); for (let i = -6; i <= 6; i++) rect(i * 52 - 2, -262, 4, 270, "rgba(255,255,255,.5)"); for (let j = 1; j < 6; j++) rect(-312, -262 + j * 52, 624, 4, "rgba(255,255,255,.5)"); }); rect(-330, -292, 660, 46, WH, 12); }, { ss: 1.7, edge: 8 });
    cut("beanie", [-150, -226, 150, 34], () => { shape("M-128 -4C-136 -214 136 -214 128 -4Z", C.red); [-84, -42, 0, 42, 84].forEach((x) => { g.beginPath(); g.moveTo(x * 1.05, -8); g.quadraticCurveTo(x * 1.1, -110, x * 0.3, -158); g.strokeStyle = C.redS; g.lineWidth = 8; g.stroke(); }); rect(-146, -32, 292, 58, WH, 26); for (let i = -4; i <= 4; i++) rect(i * 31 - 3, -26, 6, 46, "rgba(120,110,90,.25)", 3); circ(0, -184, 40, C.must); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; circ(Math.cos(a) * 30, -184 + Math.sin(a) * 30, 13, i % 2 ? C.must : C.mustS); } }, { ss: 1.7, edge: 7 });
    const strips = (x0, y0, x1, y1, n, c = C.teal) => { const w = (x1 - x0) / (n * 2 + 1); for (let i = 0; i < n; i++) rect(x0 + w * (2 * i + 1), y0, w, y1 - y0, c); };
    cut("scarf", [-352, -52, 352, 96], () => { const P = "M-344 -40Q0 24 344 -40L340 36Q0 104 -340 36Z"; shape(P, "#fffdf5"); g.save(); g.clip(new Path2D(P)); strips(-352, -60, 352, 110, 9); g.restore(); }, { ss: 1.6, edge: 7 });
    cut("scend", [-58, -14, 58, 226], () => { rect(-52, -8, 104, 200, "#fffdf5", 6); [24, 76, 128].forEach((y) => rect(-52, y, 104, 26, C.teal)); for (let i = 0; i < 6; i++) rect(-50 + i * 18, 188, 8, 30, "#fffdf5", 3); }, { ss: 1.6, edge: 6 });
    cut("tow", [-150, -10, 150, 330], () => { rect(-142, -4, 284, 300, "#fffdf5", 8); [26, 90, 154, 218].forEach((y) => rect(-142, y, 284, 32, C.teal)); for (let i = 0; i < 14; i++) rect(-140 + i * 20.6, 292, 9, 30, "#fffdf5", 3); }, { ss: 1.5, edge: 7 });
    cut("tfold", [-106, -64, 106, 6], () => { rect(-100, -58, 200, 62, "#fffdf5", 20); strips(-100, -58, 100, 4, 4); rect(-100, -30, 200, 5, "rgba(30,50,50,.28)"); }, { ss: 1.7, edge: 6 });
    // ---- the sun, the heater
    cut("rays", [-232, -232, 232, 232], () => { for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, r = i % 2 ? 196 : 226; poly([[Math.cos(a - 0.16) * 140, Math.sin(a - 0.16) * 140], [Math.cos(a) * r, Math.sin(a) * r], [Math.cos(a + 0.16) * 140, Math.sin(a + 0.16) * 140]], i % 2 ? "#f7c04a" : "#f2843a"); } }, { ss: 1.4, edge: 7 });
    cut("sund", [-152, -152, 152, 152], () => { circ(0, 0, 146, "#ee6a34"); circ(-84, 46, 26, "#f79a78"); circ(84, 46, 26, "#f79a78"); }, { ss: 1.6, edge: 7 });
    cut("heater", [-128, -262, 128, 10], () => { [-82, 82].forEach((x) => rect(x - 26, -30, 52, 36, C.ink, 8)); rect(-122, -250, 244, 228, "#dcd3bf", 26); rect(-98, -226, 196, 180, "#2b2a2b", 12); rect(-98, -226, 196, 180, "rgba(255,255,255,.06)", 12); circ(104, -36, 9, C.red); }, { ss: 1.7, edge: 7 });
    // ---- the tower: its top, seen close; the whole of it, seen from the street. Pin of the top: the middle of the deck
    cut("top", [-470, -14, 470, 860], () => { rect(-430, 20, 860, 850, "#efe4cb"); for (let j = 0; j < 5; j++) { const y = 74 + j * 166; for (let i = 0; i < 4; i++) { const x = -404 + i * 208, lit = (i * 3 + j * 5) % 7 === 0; rect(x, y, 184, 104, lit ? "#f4c65a" : "#35586a", 6); if (!lit) poly([[x + 16, y + 104], [x + 76, y], [x + 112, y], [x + 52, y + 104]], "rgba(255,255,255,.14)"); rect(x + 89, y, 6, 104, "#efe4cb"); } rect(-452, y + 112, 904, 20, WH, 4); if (j % 2) [-380, -60, 210].forEach((x, q) => { circ(x, y + 96, 26, C.leaf); circ(x + 26, y + 100, 20, C.leafS); }); } rect(-464, -8, 928, 40, WH, 8); }, { ss: 1.15, edge: 8, dots: 0.24 });
    cut("ctw", [-190, -1130, 190, 10], () => { rect(-140, -1040, 280, 1046, "#efe4cb"); for (let j = 0; j < 17; j++) { const y = -1016 + j * 58; if (j === 4 || j === 10) { rect(-140, y - 8, 280, 58, "#bfdcd8"); [-96, -30, 40, 100].forEach((x, q) => { rect(x - 3, y + 14, 6, 34, WDS); circ(x, y + 8, 20, q % 2 ? C.leafS : C.leaf); }); [-140, 130].forEach((x) => rect(x, y - 8, 10, 58, "#efe4cb")); } else for (let i = 0; i < 4; i++) rect(-126 + i * 66, y, 52, 36, (i * 3 + j * 5) % 8 ? "#35586a" : "#f4c65a", 3); rect(-152, y + 42, 304, 9, WH, 3); } rect(-164, -1060, 328, 30, WH, 6); rect(-70, -82, 140, 88, C.forest, 6); rect(-54, -66, 108, 72, "#f4c65a", 4); }, { ss: 1.5, edge: 8, dots: 0.24 });
    // ---- 33 degrees
    cut("bowl", [-262, -18, 262, 250], () => { shape("M-250 0C-244 130 -130 196 -66 204H66C130 196 244 130 250 0Z", "#d6e9ee"); rect(-96, 196, 192, 40, "#b7d3db", 14); clip(() => { g.beginPath(); g.moveTo(-250, 0); g.bezierCurveTo(-244, 130, -130, 196, -66, 204); g.lineTo(66, 204); g.bezierCurveTo(130, 196, 244, 130, 250, 0); g.closePath(); }, () => { rect(-260, 62, 520, 160, "#e9b9a6"); for (let i = 0; i < 22; i++) ell(-190 + 380 * rnd(i + 2), 92 + 96 * rnd(i + 40), 15, 10, "#8c3226", rnd(i) * 3); for (let i = 0; i < 12; i++) line([[-180 + 360 * rnd(i + 70), 84 + 90 * rnd(i + 90)], [-160 + 360 * rnd(i + 70), 110 + 90 * rnd(i + 90)]], "#5f9e4b", 12); }); shape("M-214 20C-206 96 -160 140 -124 160L-112 148C-150 124 -184 86 -190 20Z", "rgba(255,255,255,.75)"); rect(-256, -12, 512, 24, "#eef7f8", 12); }, { ss: 1.5, edge: 8 });
    cut("ice", [-216, -474, 216, 10], () => { const P = "M-206 6C-212 -110 -160 -190 -128 -274C-96 -366 -54 -462 0 -466C54 -462 96 -366 128 -274C160 -190 212 -110 206 6Z"; shape(P, "#fbf3ee"); g.save(); g.clip(new Path2D(P)); shape("M-20 -480C-60 -380 -150 -260 -190 -120L-120 -90C-116 -150 -90 -140 -84 -60L-36 -70C-40 -200 0 -330 10 -480Z", "#e2556a"); shape("M10 -480C40 -380 130 -260 190 -140L150 -60C130 -110 110 -90 96 -20L50 -40C56 -180 20 -340 0 -480Z", "#77b04f"); for (let i = 0; i < 16; i++) circ(-150 + 300 * rnd(i + 11), -40 - 250 * rnd(i + 31), 11, "#f4c030"); for (let i = 0; i < 7; i++) ell(-130 + 260 * rnd(i + 51), -20 - 90 * rnd(i + 61), 17, 11, "#8c3226", rnd(i) * 3); g.restore(); }, { ss: 1.6, edge: 8 });
    cut("flag", [-12, -170, 124, 8], () => { rect(-5, -164, 10, 170, WD, 4); poly([[5, -160], [116, -128], [5, -94]], C.blue); }, { ss: 1.7, edge: 5 });
    cut("spoon", [-190, -46, 210, 46], () => { ell(-120, 0, 64, 38, "#c9d3d6"); ell(-124, -4, 46, 25, "#a8b5ba"); rect(-64, -9, 262, 18, "#c9d3d6", 9); }, { ss: 1.6, edge: 6 });
    cut("therm", [-66, -560, 66, 74], () => { circ(0, 0, 60, WH); rect(-36, -548, 72, 548, WH, 36); rect(-15, -520, 30, 500, "#dfd6c2", 15); circ(0, 0, 42, C.red); for (let i = 0; i < 9; i++) rect(18, -500 + i * 50, i % 2 ? 12 : 18, 5, C.ink); }, { ss: 1.6, edge: 7 });
    // ---- suspect 1: a home with curtains, an air-con, an auntie in curlers
    cut("frame", [-290, -330, 290, 330], () => { rect(-280, -320, 560, 40, WH); rect(-280, 260, 560, 44, WH); rect(-280, -320, 40, 620, WH); rect(240, -320, 40, 620, WH); rect(-292, 288, 584, 38, WH, 8); }, { ss: 1.4, edge: 7, dots: 0.2 });
    cut("shut", [-126, -276, 126, 266], () => { rect(-120, -270, 240, 530, C.teal, 6); for (let i = 0; i < 9; i++) rect(-98, -246 + i * 56, 196, 32, C.tealS, 6); circ(96, 0, 9, C.must); }, { ss: 1.4, edge: 5 });
    [["cur0", C.red, C.redS], ["cur1", C.blue, C.blueS], ["cur2", C.leaf, C.leafS], ["cur3", C.must, C.mustS]].forEach(([n, c, d]) => cut(n, [-290, -330, 290, 330], () => { rect(-280, -320, 560, 620, WH); rect(-240, -280, 480, 540, "#35586a"); [-1, 1].forEach((q) => { rect(q < 0 ? -240 : 30, -280, 210, 540, c); for (let i = 0; i < 4; i++) rect((q < 0 ? -222 : 48) + i * 50, -280, 14, 540, d); }); rect(-292, 288, 584, 38, WH, 8); }, { ss: 0.8, edge: 7, dots: 0.24 }));
    cut("auntb", [-190, -30, 190, 300], () => { shape("M-176 300C-186 120 -150 20 -60 0H60C150 20 186 120 176 300Z", C.pink); shape("M-56 0L0 110L56 0Z", C.must); poly([[-66, -4], [0, 120], [-16, 300], [-52, 300]], "#d9806a"); poly([[66, -4], [0, 120], [16, 300], [52, 300]], "#d9806a"); [150, 214, 272].forEach((y) => circ(0, y, 12, WH)); rect(-34, -30, 68, 50, C.skinS, 16); }, { ss: 1.6, edge: 6 });
    cut("aunth", [-150, -250, 150, 20], () => { for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8) * Math.PI; circ(Math.cos(a) * 104, -110 + Math.sin(a) * 96, 38, "#8a8782"); } circ(0, -96, 98, C.skin); shape("M-98 -110C-90 -196 90 -196 98 -110C60 -150 -60 -150 -98 -110Z", "#8a8782"); [[-74, -196, -0.5], [0, -222, 0], [74, -196, 0.5]].forEach(([x, y, r]) => at2(x, y, () => { rect(-34, -20, 68, 40, "#e9798c", 18); [-18, 0, 18].forEach((q) => rect(q - 3, -18, 6, 36, "#c4546a")); }, { r })); circ(-64, -58, 17, "#dd8c70"); circ(64, -58, 17, "#dd8c70"); [-1, 1].forEach((d) => circ(d * 100, -70, 9, C.must)); }, { ss: 1.7, edge: 6 });
    cut("remote", [-32, -84, 32, 84], () => { rect(-28, -80, 56, 160, "#f2efe6", 14); rect(-18, -68, 36, 36, "#a9cdb0", 5); [[-10, -12], [10, -12], [-10, 12], [10, 12], [-10, 36], [10, 36]].forEach(([x, y], i) => circ(x, y, 7, i ? C.greyS : C.red)); }, { ss: 2, edge: 5 });
    cut("ac", [-200, -62, 200, 62], () => { rect(-194, -56, 388, 108, WH, 20); rect(-170, 18, 340, 18, "#c9c3b4", 8); rect(96, -34, 76, 40, C.ink, 7); word("16\u00b0", 134, -2, 34, "#8fe08f"); }, { ss: 1.6, edge: 6 });
    cut("cross", [-90, -90, 90, 90], () => { line([[-64, -60], [60, 64]], C.red, 30); line([[62, -62], [-62, 62]], C.red, 30); }, { ss: 1.5, edge: 6, dots: 0.1 });
    // ---- suspect 2: the concierge
    cut("conb", [-190, -14, 190, 300], () => { shape("M-180 300C-186 130 -160 30 -64 6H64C160 30 186 130 180 300Z", C.navy); poly([[-50, 4], [0, 180], [50, 4]], WH); poly([[-64, 2], [-92, 60], [-52, 74], [-6, 190]], "#182848"); poly([[64, 2], [92, 60], [52, 74], [6, 190]], "#182848"); [214, 262].forEach((y) => circ(0, y, 10, C.must)); rect(74, 112, 66, 24, C.must, 4); }, { ss: 1.6, edge: 6 });
    cut("conh", [-116, -220, 116, 40], () => { rect(-30, -24, 60, 56, C.skinS, 14); circ(0, -92, 92, C.skin); shape("M-92 -96C-96 -186 96 -186 92 -96C66 -134 -66 -134 -92 -96Z", C.ink); [-94, 94].forEach((x) => circ(x, -86, 17, C.skin)); rect(-62, -212, 124, 56, C.red, 10); rect(-66, -170, 132, 16, C.must, 6); [-60, 60].forEach((x) => circ(x, -56, 15, "#dd8c70")); }, { ss: 1.7, edge: 6 });
    cut("bow", [-56, -32, 56, 32], () => { poly([[0, 0], [-50, -28], [-50, 28]], C.red); poly([[0, 0], [50, -28], [50, 28]], C.red); circ(0, 0, 14, C.redS); }, { ss: 1.9, edge: 5 });
    cut("desk", [-470, -30, 470, 620], () => { rect(-430, 20, 860, 600, WD); for (let i = 0; i < 6; i++) { rect(-404 + i * 138, 60, 118, 520, WDS, 8); rect(-394 + i * 138, 70, 98, 500, "#96552a", 6); } rect(-462, -24, 924, 56, WH, 10); rect(-462, 18, 924, 12, "#cfc6b0"); }, { ss: 1.2, edge: 8, dots: 0.24 });
    cut("bell", [-62, -74, 62, 8], () => { shape("M-50 -12C-50 -70 50 -70 50 -12Z", C.must); circ(0, -62, 10, C.mustS); rect(-58, -12, 116, 16, C.ink, 7); }, { ss: 1.9, edge: 5 });
    // ---- suspect 3: the station with the moustache
    cut("stn", [-350, -430, 350, 10], () => { [-240, 240].forEach((x) => rect(x - 26, -20, 52, 26, C.ink, 6)); rect(-290, -350, 580, 340, C.must, 44); rect(-290, -60, 580, 50, C.mustS, 20); shape("M-344 -336C-300 -420 300 -420 344 -336Z", C.teal); rect(-344, -346, 688, 20, C.tealS, 8); [-170, 170].forEach((x) => circ(x, -196, 28, "#f0a04b")); rect(-150, -104, 300, 78, C.navy, 12); word("CONLAY", 0, -42, 56, WH, { ls: 3 }); }, { ss: 1.6, edge: 8 });
    cut("mous", [-140, -56, 140, 56], () => { shape("M0 -22C-30 -54 -84 -48 -98 -8C-106 14 -126 10 -132 -6C-136 40 -60 62 0 14C60 62 136 40 132 -6C126 10 106 14 98 -8C84 -48 30 -54 0 -22Z", "#5b3317"); }, { ss: 1.8, edge: 5 });
    cut("cap", [-190, -150, 190, 34], () => { shape("M-176 -74C-190 -150 190 -150 176 -74L134 -16H-134Z", C.blue); rect(-138, -40, 276, 40, C.blueS, 8); shape("M-146 -4H146C130 40 -130 40 -146 -4Z", C.ink); const P = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i / 10) * TAU, r = i % 2 ? 13 : 31; P.push([Math.cos(a) * r, -76 + Math.sin(a) * r]); } poly(P, C.must); }, { ss: 1.7, edge: 6 });
    cut("lens", [-262, -262, 400, 400], () => { line([[186, 186], [366, 366]], WDS, 54); g.beginPath(); g.arc(0, 0, 238, 0, TAU); g.strokeStyle = C.ink; g.lineWidth = 40; g.stroke(); g.beginPath(); g.arc(0, 0, 222, 0, TAU); g.strokeStyle = C.must; g.lineWidth = 12; g.stroke(); }, { ss: 1.5, edge: 6 });
    // ---- the water that leaves
    cut("dropl", [-52, -132, 52, 8], () => shape("M0 -126C34 -76 48 -52 48 -32C48 -6 26 4 0 4C-26 4 -48 -6 -48 -32C-48 -52 -34 -76 0 -126Z", DR), { ss: 1.9, edge: 5, dots: 0.24 });
    cut("hcase", [-70, -94, 70, 8], () => { rect(-22, -90, 44, 26, WDS, 9); rect(-13, -82, 26, 20, "#f0d9b0", 5); rect(-64, -70, 128, 74, C.red, 12); word("HEAT", 0, -18, 44, WH, { ls: 1 }); }, { ss: 2, edge: 5, dots: 0.24 });
    // ---- you
    cut("swb", [-170, -30, 170, 620], () => { rect(-36, -28, 72, 60, C.skinS, 16); shape("M-132 620C-150 420 -150 180 -126 70C-112 16 -60 6 0 6C60 6 112 16 126 70C150 180 150 420 132 620Z", C.skin); g.save(); g.clip(new Path2D("M-96 0L-92 90C-40 150 40 150 92 90L96 0H140V640H-140V0Z")); shape("M-134 640C-150 420 -150 180 -126 70L-96 30L-60 96C-30 120 30 120 60 96L96 30L126 70C150 180 150 420 134 640Z", WH); for (let i = 0; i < 7; i++) rect(-160, 130 + i * 78, 320, 38, C.red); g.restore(); }, { ss: 1.4, edge: 7 });
    cut("swh", [-126, -230, 126, 22], () => { circ(0, -96, 104, C.skin); shape("M-106 -100C-112 -226 112 -226 106 -100C70 -132 -70 -132 -106 -100Z", C.teal); rect(-9, -204, 18, 84, WH); [-70, 70].forEach((x) => circ(x, -46, 17, "#dd8c70")); }, { ss: 1.7, edge: 6 });
    cut("duck", [-130, -200, 140, 10], () => { shape("M-118 -70C-130 -20 -84 4 0 4C84 4 118 -24 112 -74C106 -106 70 -104 56 -84C40 -72 -60 -60 -84 -96C-94 -110 -112 -100 -118 -70Z", "#f6c431"); circ(34, -130, 60, "#f6c431"); shape("M84 -138C112 -146 136 -132 132 -120C124 -104 98 -104 82 -112Z", "#ef7d2e"); ell(-34, -48, 42, 24, "#dfa61d", -0.2); }, { ss: 1.8, edge: 6 });
    cut("moon", [-112, -112, 112, 112], () => { circ(0, 0, 106, "#f6ecc9"); circ(-44, -54, 15, "#e3d5a6"); circ(56, 52, 20, "#e3d5a6"); circ(-60, 46, 11, "#e3d5a6"); }, { ss: 1.5, edge: 7 });
    cut("chair", [-170, -150, 190, 10], () => { line([[-130, 0], [-100, -66]], WDS, 15); line([[120, 0], [90, -66]], WDS, 15); line([[-150, -66], [110, -66]], WD, 20); line([[110, -66], [176, -142]], WD, 20); rect(-146, -84, 250, 22, C.red, 8); line([[106, -78], [166, -146]], C.red, 20); }, { ss: 1.7, edge: 6 });
    cut("bubl", [-330, -130, 330, 170], () => { shape("M-270 -120H270Q320 -120 320 -70V50Q320 100 270 100H-150L-220 164L-220 100H-270Q-320 100 -320 50V-70Q-320 -120 -270 -120Z", WH); }, { edge: 6, dots: 0.12, vol: 0.14 });
    sheet("wood", "kraft", rag(-60, 1600, 1140, 2040, 4)); sheet("table", "kraft", rag(-60, 1400, 1140, 2040, 7)); sheet("grass", "leaf", rag(-60, 1690, 1140, 2040, 6)); sheet("road", "ink", rag(-60, 1290, 1140, 1560, 8)); sheet("pave", "cream", rag(-60, 1112, 1140, 2040, 12)); sheet("sea", "blue", rag(-60, 1560, 1140, 2040, 15, 16)); sheet("tiles", "teal", rag(-60, 1520, 1140, 2040, 9));
    label("a1", "THIS POOL HAS", 146, "cream"); label("a2", "A HEATER.", 158, "red", C.cream); label("a3", "IN KL.", 190, "ink", C.must);
    label("b1", "33\u00b0C.", 190, "cream"); label("b2", "RIP, ICE KACANG.", 128, "red", C.cream);
    label("c1", "WHO IS COLD", 158, "cream"); label("c2", "AT THE CONLAY?", 132, "red", C.cream);
    label("d0", "491 HOMES.", 178, "cream"); label("d1", "SUSPECT 1:", 130, "cream"); label("d2", "AUNTIE", 168, "red", C.cream);
    label("e1", "SUSPECT 2:", 130, "cream"); label("e2", "THE CONCIERGE", 138, "red", C.cream);
    label("f1", "SUSPECT 3:", 130, "cream"); label("f2", "MRT CONLAY, ABOUT 300 M", 90, "red", C.cream);
    label("g1", "IT\u2019S THE POOL.", 156, "cream");
    label("h1", "THE WATER LEAVES.", 118, "cream"); label("h2", "THE HEAT GOES TOO.", 112, "red", C.cream);
    label("i1", "YOU,", 158, "cream"); label("i2", "EVERY TIME.", 158, "ink", C.must);
    label("j1", "ALL NIGHT.", 158, "cream"); label("j2", "NO TOWEL.", 158, "red", C.cream);
    label("k1", "FINISHED.", 158, "cream"); label("k2", "FREEHOLD.", 158, "red", C.cream); label("l1", "COMMENT", 140, "cream"); label("l2", "\u201cCONLAY\u201d", 158, "red", C.cream); label("z1", "FOLLOW", 138, "ink", C.cream); label("z2", "SENANGHOMES", 138, "red", C.cream);
  }

  // ---------- actors ----------
  const arm = (x0, y0, x1, y1, c, b = 0, w = 30) => { strip(limb(x0, y0, x1, y1, b), c, w); g.save(); g.shadowColor = "rgba(22,14,8,.3)"; g.shadowBlur = 8; g.shadowOffsetY = 6; circ(x1, y1, w * 0.86 + 5, "#fbf4e4"); g.restore(); circ(x1, y1, w * 0.86, c); };
  const brow = (x, y, w, a, c = C.ink) => at2(x, y, () => line([[-w / 2, 0], [w / 2, 0]], c, 13), { r: a });
  const shut = (x, y, r, up = 0, c = C.ink) => { g.beginPath(); if (up) g.arc(x, y + r * 0.3, r * 0.8, Math.PI + 0.3, -0.3); else g.arc(x, y - r * 0.35, r * 0.9, 0.35, Math.PI - 0.35); g.strokeStyle = c; g.lineWidth = r * 0.2; g.lineCap = "round"; g.stroke(); };
  const bead = (x, y, s, c = "#5bb5d6", a = 1) => at2(x, y, () => shape("M0 -30C22 0 22 20 0 22C-22 20 -22 0 0 -30Z", c), { s, a });
  const teeth = (T, x, y, w, on, c0 = "#eaf6f8", c1 = "#a9dbe6") => { const k = on ? (Math.floor(T * 12) % 2 ? 11 : 0) : 4, h = w * 0.15, n = 6, q = (w - 20) / n; rect(x - w / 2, y - h - 9, w, h * 2 + 18 + 6, C.ink, 16); for (let i = 0; i < n; i++) { rect(x - w / 2 + 10 + i * q + 2, y - h - 2 , q - 4, h, i % 2 ? c1 : c0, 4); rect(x - w / 2 + 10 + i * q + 2, y + 1 + k * 0.6, q - 4, h, i % 2 ? c0 : c1, 4); } };
  // the pool. Pin: the middle of its floor
  function pool(T, x, y, s, { hat = 1, towel = 0, look = [0, 0], lid = null, chat = 1, m = null, brows = 0, shiver = 0, back = null, over = null, ...k } = {}) {
    const q = shiver * (Math.floor(T * 12) % 2 ? 1 : -1);
    at2(x + q, y, () => {
      const w = [[-296, -270]]; for (let i = 0; i <= 16; i++) w.push([-296 + i * 37, -300 - 7 * Math.sin(i * 1.1 + T * 7) - (shiver ? 5 * (i % 2) : 0)]); w.push([296, -270]); papr(w, WA, { edge: 4, sh: 0.2 }); if (back) back();
      put("tank", 0, 0); clip(() => { g.beginPath(); g.rect(222, -246, 90, 244); }, () => { rect(222, -246, 90, 246, "rgba(225,246,250,.5)"); for (let i = 0; i < 9; i++) rect(232 + (i % 3) * 28, mod(i * 71 + T * 300, 330) - 300, 8, 54, "rgba(255,255,255,.85)", 4); });
      const l = lid === null ? blink(T, 0.6) : lid; [-96, 96].forEach((e) => { ell(e * 1.75, -128, 30, 20, "#4f9fd0"); if (l >= 0.95 && m !== null) shut(e, -190, 40, 1); else eye(e, -186, 48, look, { lid: l, sk: TL }); }); if (brows) [-1, 1].forEach((d) => brow(d * 96, -252, 82, d * brows));
      if (m === null) teeth(T, 0, -104, 176, chat); else mouth(0, -106, 104, 0, m);
      if (towel) { at2(0, -52 + (towel < 1 ? -240 * (1 - towel) : 0), () => { put("scend", -236, 26, { r: 0.05 * Math.sin(T * 5) + 0.06 }); put("scarf", 0, 0); }); }
      if (hat) put("beanie", 0, -272 + (hat < 1 ? -500 * (1 - hat) : 0), { r: 0.02 * Math.sin(T * 9) }); if (over) over();
    }, { s, ...k });
  }
  function sun(T, x, y, s, { look = [0, 0], o = 0.35, lid = null, sweat = 1, m = 1, ...k } = {}) {
    at2(x, y, () => { put("rays", 0, 0, { r: Math.floor(T * 4) * 0.1 }); put("sund", 0, 0); [-52, 52].forEach((e) => eye(e, -26, 36, look, { lid: lid === null ? blink(T, 2.1) : lid, sk: "#ee6a34" })); mouth(0, 48, 60, o, m); if (o > 0.2) ell(4, 48 + 26 * o + 9, 15, 15, "#f79aa8"); if (sweat) [[-104, -70, 0], [112, -46, 0.45], [-120, 20, 0.7], [96, 74, 0.25]].forEach(([a, b, p]) => { const q = mod(T * 1.1 + p, 1); bead(a, b + 90 * q, 1.05, "#8fd6ee", 1 - q * q); }); }, { s, ...k });
  }
  function heater(T, x, y, s, { on = 1, ...k } = {}) { at2(x, y, () => { if (on) { const q = 0.85 + 0.15 * (Math.floor(T * 6) % 2); [3, 2, 1].forEach((i) => circ(0, -136, 120 + i * 42, `rgba(255,150,60,${0.1 * q})`)); } put("heater", 0, 0); [-196, -144, -92].forEach((yy, i) => { rect(-80, yy, 160, 22, on ? (mod(Math.floor(T * 8) + i, 3) ? "#ff8a34" : "#ffc04f") : "#6a625c", 10); }); for (let i = 0; i < 7; i++) rect(-92 + i * 30, -228, 4, 184, "rgba(220,214,198,.55)"); if (on) [-60, 0, 60].forEach((e, i) => { const w = mod(T * 0.9 + i * 0.33, 1); curve(`M${e} ${-278 - 50 * w}q-16 -18 0 -36q16 -18 0 -36`, `rgba(228,81,43,${1 - w})`, 9); }); }, { s, ...k }); }
  const cloud = (x, y, s, c = WH) => [[-60, 0, 60], [0, -34, 74], [70, 0, 58]].forEach(([a, b, r]) => circ(x + a * s, y + b * s, r * s, c));
  const SKY = [[-20, 830, 130], [96, 700, 96], [180, 800, 120], [296, 740, 90], [376, 860, 130], [500, 760, 110], [604, 640, 70], [668, 820, 130], [790, 720, 104], [884, 850, 120], [994, 760, 130]];
  const city = (c, lit, off = 0) => SKY.forEach(([x, y, w], i) => { rect(x, y, w, 1300, c[i % c.length]); for (let j = 0; j < 8; j++) for (let l = 0; l < 3; l++) { const n = (i * 24 + j * 3 + l) * 37 % 264, yes = (i + j * 2 + l) % 3 && n / 264 >= off; rect(x + 14 + l * (w / 3.2), y + 24 + j * 52, 20, 27, yes ? lit : "rgba(0,0,0,.1)"); } });
  // the tower top with a few neighbours at the window
  function deck(T, { night = 0, y = 1136 } = {}) { put("top", 500, y); if (night) { rect(70, y + 26, 860, 900, "rgba(20,32,64,.5)"); return; } [[604, 1, 0], [188, 2, 1.1], [812, 3, 2.3]].forEach(([x, j, p], i) => { const Y = y + 74 + j * 166 + 62; [-19, 19].forEach((e) => eye(x + e, Y, 17, [-0.2, -0.9], { lid: blink(T, p), sk: "#35586a" })); }); }

  // ---------- the first picture: u = 0 is the first frame and the last ----------
  function hook(u) {
    const T = on2(u), h = A("vo01", 4) - 0.1, d = pr(u, h - 0.14, 0.2, E.in), on = u > h + 0.2, kl = A("vo01", 5), z = u < 0 ? 1 : keys(u, [[0, 1], [h + 0.04, 1.05, 0.3]]), en = u < 0 ? pr(u, -1.2, 0.6, E.back) : 1;
    g.save(); g.translate(460, 1000); g.scale(z, z); g.translate(-460, -1000); bgd("mustard"); city([C.mustS, "#d79d2c"], "rgba(251,246,234,.34)");
    sun(T, lerp(1400, 866, en), 700 + (u > 0 ? 14 * Math.abs(Math.sin(T * 3)) : 14 * Math.abs(Math.sin(T * 3))), 0.94, { look: on ? [-0.1, 0.95] : [-0.9, 0.5], o: on ? 0.7 : 0.38, sweat: 1, m: on ? -1 : 1 });
    deck(T); pool(T, 380, 1140, 0.96, { towel: 1, shiver: 5, look: on ? [0.95, 0.1] : [0.5, -0.85], brows: on ? 0 : 0.24, chat: 1 }); if (d > 0) heater(T, 842, lerp(520, 1140, d), 0.98, { on, r: u < h + 0.25 ? -0.05 : 0 }); g.restore();
    if (u >= kl - 0.02) slap("a3", 96, 1420, u, kl, 99, -0.04);
  }
  const drops = (T, t, t0) => { // they pack, queue along the rim and float off the far end, one at a time
    for (let i = 0; i < 9; i++) { const q = (T - t0 - i * 0.56) / 2.6; if (q < 0 || q > 1.25) continue; const w = clamp(q / 0.62), f = clamp((q - 0.62) / 0.5), x = lerp(96, 742, w) + 250 * f, y = 832 - 620 * f * f + 30 * f, st = f ? 0 : Math.floor(T * 8 + i) % 2, pop = clamp(q / 0.07); at2(x, y, () => { [-16, 16].forEach((l, j) => line([[l, -2], [l + (st === j ? 7 : -5), 26 - (st === j ? 9 : 0)]], C.ink, 8)); put("dropl", 0, 0); [-15, 15].forEach((e) => eye(e, -42, 13, [0.8, 0], { lid: blink(T, i * 0.7), sk: DR })); mouth(0, -18, 20, 0, 1); arm(36, -30, 72, -26 + st * 4, DR, 6, 10); put("hcase", 92, 32 + st * 4, { s: 0.78, r: 0.05 * (st ? 1 : -1) }); }, { s: 0.98 * (0.5 + 0.5 * E.back(pop)), r: f * 0.3, a: 1 - clamp((f - 0.8) * 5) }); }
  };

  const SC = [
    { at: 0, jolt: [A("vo01", 4) + 0.06], draw: (t) => { hook(t); heads(t, [["a1", -1, 99, -0.014], ["a2", -1, 99, 0.012]]); } },
    { at: A("vo02", 0) - 0.34, from: "r", jolt: [A("vo02", 10)], draw: (t) => { // 33 degrees, and what it does to an ice kacang
      const T = on2(t), a = A("vo02", 2), m0 = A("vo02", 1), so = A("vo02", 10), k = clamp((T - m0) / (so - m0)), melt = k < 1 ? E.io(k) * 0.72 : 1, H = 1 - 0.9 * melt, Z = 1.3, B = 1112, top = B - 466 * Z * H, sink = T > so, pud = clamp((T - m0) / 2.6); bgd("red"); sun(T, 912, 742, 0.72, { look: [-0.8, 0.8], o: 0.1, sweat: 0, m: 1 }); put("table", 0, 0);
      at2(150, 1340, () => { put("therm", 0, 0); const q = pr(t, a - 0.5, 0.9, E.io); rect(-15, -20 - 430 * q, 30, 30 + 430 * q, C.red, 12); }, { s: 1.06, r: 0.02 * Math.sin(T * 8) });
      ell(560, 1560, 250 + 190 * pud, 40 + 46 * pud, "#d98b78"); ell(540, 1552, 200 + 170 * pud, 26 + 36 * pud, "#e9b0a0"); ell(420, 1566, 70 * pud, 14 * pud, "#9ac07c"); ell(700, 1590, 50 * pud, 10 * pud, "#9ac07c"); put("spoon", 820, 1720, { r: -0.12, s: 1.2 });
      if (T < so + 0.06) put("ice", 560, B + 4, { sx: Z * (1 + 0.1 * melt), sy: Z * H }); else { ell(560, B, 292, 36, "#d98b78"); ell(560, B - 2, 268, 26, "#e9b0a0"); ell(460, B, 78, 13, "#9ac07c"); }
      put("flag", 560 + (sink ? 130 : 0), sink ? B : top + 26, { s: 1.2, r: sink ? 1.05 + 0.04 * Math.sin(T * 7) : 0.1 + 0.16 * Math.sin(T * 9) * (1 - melt * 0.5) });
      const ey = sink ? B - 34 + 8 * Math.sin(T * 6) : top + (B - top) * 0.42; [-60, 60].forEach((e) => eye(560 + e * (sink ? 1.3 : 1), ey, 50, sink ? [0, -0.9] : [0, lerp(-0.6, 0.9, k)], { lid: sink ? 0.3 : 0, sk: "#fbf3ee" })); if (!sink) mouth(560, ey + 84 * Math.max(0.5, H), 66, 0.25 + 0.3 * k, -1);
      put("bowl", 560, B, { s: Z }); for (let i = 0; i < 5; i++) { const q = mod(T * 0.9 + i * 0.21, 1); if (k > 0.1) bead(320 + i * 120, B + 60 + 390 * q, 0.9, i % 2 ? "#e2556a" : "#77b04f", 1 - q * q); } if (sink) for (let i = 0; i < 9; i++) { const q = clamp((T - so) / 0.5), an = -Math.PI * (0.12 + i * 0.095); bead(560 + Math.cos(an) * 420 * q, B + Math.sin(an) * 380 * q + 420 * q * q, 1.2, i % 3 ? "#e2556a" : "#77b04f", 1 - q); }
      heads(t, [["b1", a - 0.04, 99, -0.014], ["b2", A("vo02", 8), 99, 0.012]]);
    } },
    { at: A("vo03", 0) - 0.34, from: "l", draw: (t) => { // the tower unfolds, the lens goes down it
      const T = on2(t), a = A("vo03", 0) - 0.05, l = A("vo03", 4) - 0.1, X = 300, S = 0.98, Y = 1800; bgd("sky"); cloud(880, 820, 0.9); cloud(120, 1000, 0.7); put("grass", 0, 0); pic("tree1", 70, 1800, 220); pic("tree0", 560, 1810, 200); pic("tree1", 1000, 1800, 260);
      for (let i = 0; i < 4; i++) { const q = pr(t, a + i * 0.12, 0.28, E.back); if (q <= 0) break; const b = BOX.ctw, top = i === 3 ? 300 : 0; at2(X, Y - i * 260 * S, () => clip(() => { g.beginPath(); g.rect(-300, -260 - top, 600, 260 + top + (i ? 1 : 40)); }, () => g.drawImage(b.c, b.x, b.y + i * 260, b.w, b.h)), { sx: S, sy: S * Math.max(0.04, q) }); if (q < 1) break; if (i === 3) put("beanie", X + 60, Y - 1060 * S, { s: 0.3, r: 0.04 * Math.sin(T * 9) }); }
      if (T > l) { const st = [0, A("vo03", 5) + 0.16, A("vo03", 8)], n = T > st[2] ? 2 : T > st[1] ? 1 : 0, yy = [880, 1080, 1420], p = n ? pr(t, st[n], 0.24, E.back) : 1, ly = n ? lerp(yy[n - 1], yy[n], p) : yy[0]; const s = drop(t, l);
        line([[X + 90, ly - 30], [680 - 190, ly - 90]], "rgba(29,32,35,.25)", 5); at2(716, ly, () => { clip(() => { g.beginPath(); g.arc(0, 0, 232, 0, TAU); }, () => { rect(-260, -260, 520, 520, "#efe4cb"); rect(-170, -170, 340, 250, "#35586a", 10); if (n === 0) { rect(-170, -170, 340, 250, "#f4c65a", 10); circ(0, -40, 78, C.skin); shape("M-78 -50C-76 -130 76 -130 78 -50C50 -86 -50 -86 -78 -50Z", C.ink); [-30, 30].forEach((e) => shut(e, -36, 22)); mouth(0, 8, 30, 0.5 + 0.3 * Math.sin(T * 5)); word("Z", 92, -96, 54, C.ink); word("z", 130, -126, 36, C.ink); } else if (n === 1) { pic("pot", 0, 84, 150); [-26, 26].forEach((e) => { circ(e, 30, 24, C.ink); }); line([[-50, 26], [50, 26]], C.ink, 9); mouth(0, 66, 30, 0, 1); } else { [-1, 1].forEach((d) => { rect(d < 0 ? -170 : 20, -170, 150, 250, C.pink); for (let i = 0; i < 3; i++) rect((d < 0 ? -154 : 36) + i * 46, -170, 12, 250, "#d9806a"); }); [-20, 20].forEach((e) => eye(e, -50, 18, [0, 0.2], { lid: 0.3, sk: C.ink })); } rect(-190, 76, 380, 24, WH); rect(-4, -170, 0, 0, WH); }); put("lens", 0, 0); }, { s: 1.08 * s, r: 0.02 * Math.sin(T * 5) }); }
      heads(t, [["c1", A("vo03", 0) + 0.02, 99, -0.014], ["c2", A("vo03", 7), 99, 0.012]]);
    } },
    { at: A("vo04", 0) - 0.34, from: "t", jolt: [A("vo04", 6) + 0.3], draw: (t) => { // 491 homes, and one auntie
      const T = on2(t), zt = A("vo04", 6) - 0.12, z = lerp(0.3, 1, pr(t, zt, 0.42, E.io)), o = pr(t, zt + 0.34, 0.3, E.back), no = T > A("vo04", 8) - 0.05; bgd("kraft"); at2(540, lerp(1180, 930, pr(t, zt, 0.42, E.io)), () => {
        rect(-3000, -4600, 6000, 8200, "#efe4cb"); for (let j = -6; j <= 4; j++) { rect(-3000, j * 760 + 400, 6000, 70, WH); rect(-3000, j * 760 + 466, 6000, 14, "#cbbf9f"); for (let i = -3; i <= 3; i++) { if (!i && !j) continue; if (z > 0.9 && (Math.abs(i) > 1 || Math.abs(j) > 1)) continue; put("cur" + mod(i * 2 + j * 3, 4), i * 680, j * 760); } }
        rect(-240, -280, 480, 540, "#f6dfa6"); clip(() => { g.beginPath(); g.rect(-240, -280, 480, 540); }, () => { put("ac", 0, -232, { s: 0.86 }); for (let i = 0; i < 6; i++) { const q = mod(T * 1.3 + i * 0.17, 1); curve(`M${-130 + i * 52} ${-190 + 110 * q}q14 16 0 32q-14 16 0 32`, `rgba(80,160,200,${0.9 * (1 - q)})`, 7); }
          const r = no ? 0.16 * Math.sin(T * 15) : 0.02 * Math.sin(T * 4), X = no ? 22 * Math.sin(T * 15) : 0; put("auntb", 0, 120); at2(X, 116, () => { put("aunth", 0, 0); [-40, 40].forEach((e) => { eye(e, -96, 33, no ? [-0.2, 0.1] : [0, 0.1], { lid: no ? 0.42 : blink(T, 0.5), sk: C.skin }); g.beginPath(); g.arc(e, -96, 38, 0, TAU); g.strokeStyle = C.red; g.lineWidth = 9; g.stroke(); }); line([[-5, -96], [5, -96]], C.red, 9); mouth(0, -32, 40, 0, no ? -1.4 : 0.7); }, { r }); put("remote", 6, 226, { r: -0.16 }); arm(-160, 250, 22, 210, C.pink, -22, 26); arm(160, 262, -4, 262, C.pink, 26, 26); });
        put("frame", 0, 0); [-1, 1].forEach((d) => put("shut", d * lerp(120, 356, o), 0, { sx: Math.max(0.06, lerp(1, 0.44, o)) }));
      }, { s: z });
      if (no) put("cross", 880, 690, { s: 1.15 * drop(t, A("vo04", 8) + 0.2), r: 0.06 });
      heads(t, T < zt + 0.1 ? [["d0", A("vo04", 0), 99, -0.014]] : [["d1", zt + 0.1, 99, -0.014], ["d2", A("vo04", 7), 99, 0.012]]);
    } },
    { at: A("vo05", 0) - 0.34, from: "r", jolt: [A("vo05", 2)], draw: (t) => { // the concierge, in a suit
      const T = on2(t), no = A("vo05", 2), mm = A("vo05", 6), q = clamp((T - mm) / (fin("vo05") + 0.1 - mm)), k = E.io(q), sh = T > no - 0.03 && T < A("vo05", 3) ? 18 * Math.sin(T * 17) : 0, Y = 1112; bgd("forest"); put("wood", 0, 0); [[140, 850], [940, 850]].forEach(([x, y]) => { rect(x - 90, y - 90, 180, 250, "#2d5c4b", 8); circ(x, y + 20, 62, "#f4c65a"); word(x < 500 ? "KL" : "33\u00b0", x, y + 40, 52, C.ink); });
      put("desk", 540, Y); at2(540 + sh, Y + 2, () => { const B = (1 - k) * 1, sy = lerp(1, 0.2, k), sx = lerp(1, 1.5, k); if (k > 0.05) { const P = [[-180 * sx, 4]]; for (let i = 0; i <= 12; i++) P.push([lerp(-190 * sx, 190 * sx, i / 12), -18 - 46 * k * Math.sin((i / 12) * Math.PI)]); P.push([190 * sx, 4]); papr(P, C.navy, { edge: 5 }); }
        clip(() => { g.beginPath(); g.rect(-460, -700, 920, 702); }, () => put("conb", 0, -290 * sy, { sx, sy })); const hy = lerp(-282, -52, k); put("bow", 0, hy + 22, { s: lerp(1, 1.1, k), r: 0.3 * k }); at2(0, hy, () => { put("conh", 0, 0); [-36, 36].forEach((e, i) => eye(e, -96 + (i ? 14 : -4) * k, 30, [sh / 20, k > 0.3 ? 0.7 : 0], { lid: k > 0.5 ? 0.46 : blink(T, 1.2), sk: C.skin })); g.beginPath(); g.arc(0, -66, 40, 0.25, Math.PI - 0.25); g.closePath(); fill(WH); g.strokeStyle = C.ink; g.lineWidth = 7; g.stroke(); if (T > A("vo05", 3)) [[-80, -120, 0], [84, -100, 0.4], [-60, -60, 0.7]].forEach(([a, b, p]) => { const w = mod(T * 1.5 + p, 1); bead(a, b + 80 * w, 0.8, "#8fd6ee", 1 - w * w); }); }, { sx: lerp(1, 1.18, k), sy: lerp(1, 0.84, k), r: 0.1 * k }); });
      if (k > 0.2) [-250, -130, 40, 190, 268].forEach((x, i) => { const L = clamp((k - 0.2) * 1.5 - i * 0.07) * (150 + 90 * rnd(i + 4)); if (L > 4) { strip([[540 + x, Y - 2], [540 + x, Y + L]], C.navy, 34, 4); circ(540 + x, Y + L + 6, 22, C.navy); } }); put("bell", 866, Y - 18, { s: 1.1 });
      heads(t, [["e1", A("vo05", 0), 99, -0.014], ["e2", A("vo05", 1), 99, 0.012]]); if (T > no) put("cross", 962, 656, { s: 0.95 * drop(t, no + 0.14), r: -0.05 });
    } },
    { at: A("vo06", 0) - 0.34, from: "b", jolt: [A("vo06", 16) + 0.1], draw: (t) => { // the station with the moustache
      const T = on2(t), d = A("vo06", 6), no = T > A("vo06", 11) - 0.05, c = A("vo06", 13), up = keys(t, [[0, 0], [c - 0.05, 1, 0.22], [A("vo06", 16) - 0.02, 0, 0.16]]), wig = T > A("vo06", 4) - 0.05 && T < A("vo06", 5) ? 0.12 * Math.sin(T * 24) : 0; bgd("leaf"); cloud(330, 760, 0.8); cloud(960, 600, 0.55); put("pave", 0, 0); put("road", 0, 0); for (let i = 0; i < 8; i++) rect(-40 + i * 150 - mod(T * 0, 150), 1418, 84, 14, WH, 4);
      put("ctw", 158, 1150, { s: 0.47 }); pic("tree0", 322, 1160, 150); pic("tree1", 60, 1168, 130); at2(690, 1146, () => { put("stn", 0, 0); [-98, 98].forEach((e) => eye(e, -248, 47, no ? [-0.3, 0] : T > d ? [-0.9, 0.1] : [0, 0], { lid: no ? 0.34 : blink(T, 0.9), sk: C.must })); [-1, 1].forEach((q) => brow(q * 98, -312 + (no ? 14 : 0), 88, q * (no ? 0.26 : -0.1), "#5b3317")); put("mous", 0, -152, { s: 1.16, r: wig }); put("cap", 6, -368 - 112 * up, { s: 1.12, r: -0.03 - 0.2 * up }); if (up > 0.02) arm(286, -190, 190, -400 - 112 * up, C.must, 40, 30); }, { s: 0.98 });
      if (T > d - 0.05) { const q = pr(t, d - 0.05, 1.5, E.lin), x1 = lerp(168, 700, q); [168, 700].forEach((x, i) => { if (i === 0 || q >= 1) rect(x - 8, 1716, 16, 88, C.red, 6); }); for (let x = 180; x < x1 - 20; x += 50) rect(x, 1752, 32, 16, C.red, 6); for (let i = 0; i < 9; i++) { const x = 200 + i * 56; if (x > x1) break; at2(x, 1672 + (i % 2 ? 22 : -10), () => { ell(0, 0, 21, 11, "#7a6a4c"); ell(-29, 0, 9, 9, "#7a6a4c"); }); } }
      pic("tree0", 930, 1910, 330); pic("tree1", 60, 1916, 250);
      [0, 1].forEach((i) => { const x = mod(T * (i ? 260 : 330) + i * 700, 1700) - 300; at2(x, 1540 - i * 8, () => { shape("M-130 0V-40C-126 -60 -90 -62 -76 -66L-44 -108H50L86 -64C118 -60 132 -50 132 -34V0Z", [C.red, C.blue][i]); poly([[-54, -66], [-34, -98], [2, -98], [2, -66]], "#dfeeec"); poly([[14, -66], [14, -98], [44, -98], [70, -66]], "#dfeeec"); [-74, 78].forEach((w) => { circ(w, 0, 27, C.ink); circ(w, 0, 11, WH); }); }, { s: 0.86 }); });
      heads(t, [["f1", A("vo06", 0), 99, -0.014], ["f2", A("vo06", 5), 99, 0.01]]); if (no) put("cross", 930, 660, { s: 0.95 * drop(t, A("vo06", 16) + 0.2), r: 0.05, a: T > A("vo06", 16) + 0.15 ? 1 : 0 });
    } },
    { at: A("vo07", 0) - 0.34, from: "r", jolt: [A("vo07", 2)], draw: (t) => { // it's the pool
      const T = on2(t), k = pr(t, A("vo07", 0) - 0.12, A("vo07", 2) - A("vo07", 0) + 0.1, E.out), c = T > A("vo07", 3) - 0.1; bgd(c ? "blue" : "red"); for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU + 0.1; poly([[540, 1010], [540 + Math.cos(a) * 1600, 1010 + Math.sin(a) * 1600], [540 + Math.cos(a + 0.2) * 1600, 1010 + Math.sin(a + 0.2) * 1600]], "rgba(251,246,234,.13)"); }
      const X = lerp(1500, 540, k), R = 2.02; at2(X, 1010, () => { clip(() => { g.beginPath(); g.arc(0, 0, 232 * R, 0, TAU); }, () => { rect(-600, -600, 1200, 1200, "#bfdcd8"); cloud(-250, -250, 1); cloud(300, -140, 0.8); rect(-600, 206, 1200, 400, WH); rect(-600, 246, 1200, 400, "#efe4cb"); for (let i = 0; i < 5; i++) rect(-470 + i * 200, 290, 170, 130, i === 2 ? "#f4c65a" : "#35586a", 6); pool(T, 0, 214, 1.24, { look: c ? [0, -0.95] : [0, 0.1], shiver: c ? 7 : 0, chat: c, lid: T < A("vo07", 2) + 0.1 ? null : 0, brows: c ? 0.24 : 0 }); if (c) for (let i = 0; i < 8; i++) { const q = mod(T * 0.5 + i * 0.13, 1), x = -340 + i * 98, y = -420 + 640 * q; at2(x + 18 * Math.sin(T * 3 + i), y, () => { for (let j = 0; j < 3; j++) { const a = (j / 3) * Math.PI; line([[-Math.cos(a) * 17, -Math.sin(a) * 17], [Math.cos(a) * 17, Math.sin(a) * 17]], WH, 6); } }, { r: T }); } }); put("lens", 0, 0, { s: R }); });
      heads(t, [["g1", A("vo07", 1), 99, -0.014]]);
    } },
    { at: A("vo08", 0) - 0.34, from: "l", draw: (t) => { // the water that leaves takes the heat along
      const T = on2(t), e = A("vo08", 12), cold = pr(t, e, 1.6, E.lin); bgd("sky"); city(["#a9cdca", "#b4d5d1"], "rgba(251,246,234,.7)"); cloud(930, 700, 0.9); deck(T); put("beanie", 846, 1112, { s: 0.74, r: 0.12 }); pool(T, 400, 1140, 1.0, { look: [clamp(-0.9 + (T - A("vo08", 3)) * 0.5, -0.9, 0.95), -0.75], shiver: 3 + 4 * cold, brows: 0.26, chat: T > e, m: T > e ? null : -0.9, hat: 0 }); drops(T, t, A("vo08", 2) - 0.2);
      heads(t, [["h1", A("vo08", 12), 99, -0.012], ["h2", A("vo08", 15), 99, 0.01]]);
    } },
    { at: A("vo09", 0) - 0.34, from: "b", jolt: [A("vo09", 10)], draw: (t) => { // you, every time
      const T = on2(t), c = A("vo09", 4), k = pr(t, c, 0.5, E.back), sh = T > A("vo09", 8) - 0.1, q = sh ? 8 * (Math.floor(T * 12) % 2 ? 1 : -1) : 0; bgd("red"); sun(T, 886, 830, 1.0, { look: [-0.9, 0.3], o: sh ? 0.5 : 0, sweat: 1, m: 1 }); put("tiles", 0, 0);
      [760, 920].forEach((x) => { line([[x, 1900], [x, 1400], [x + 30, 1350], [x + 76, 1350], [x + 100, 1400], [x + 100, 1470]], WH, 24); line([[x, 1900], [x, 1400], [x + 30, 1350], [x + 76, 1350], [x + 100, 1400], [x + 100, 1470]], C.grey, 14); });
      at2(400 + q, lerp(1656, 1050, k), () => { put("swb", 0, 0); arm(-128, 96, 40, 300, C.skin, -60, 42); put("duck", 6, 330, { s: 1.02, r: 0.04 * Math.sin(T * 6) }); eye(50, 196, 19, [0.4, 0], { lid: blink(T, 0.1), sk: "#f6c431" }); arm(128, 96, -46, 262, C.skin, 60, 42); at2(0, 6, () => { put("swh", 0, 0); rect(-112, -130, 224, 20, C.ink, 9); [-48, 48].forEach((e) => { circ(e, -116, 46, C.ink); circ(e, -116, 37, "#bfe6ee"); eye(e, -116, 29, sh ? [0, 0] : [0.6, -0.3], { lid: blink(T, 0.4), sk: "#bfe6ee" }); }); if (sh) teeth(T, 0, -40, 96, 1, WH, "#dfe9ea"); else mouth(0, -40, 48, 0, 1); }, { s: 1.16 }); if (k > 0.5) for (let i = 0; i < 7; i++) { const w = mod(T * 1.4 + i * 0.31, 1); bead(-150 + i * 50, 100 + 60 * rnd(i) + 380 * w, 0.95, "#8fd6ee", 1 - w * w); } });
      put("sea", 0, 0); for (let i = 0; i < 7; i++) { const x = mod(i * 190 + T * 60, 1300) - 100; curve(`M${x} ${1660 + (i % 3) * 64}q30 -22 60 0q30 22 60 0`, "rgba(251,246,234,.6)", 9); } if (T > c - 0.02 && T < c + 0.7) for (let i = 0; i < 9; i++) { const w = clamp((T - c) / 0.6), a = -Math.PI * (0.1 + i * 0.1); bead(400 + Math.cos(a) * 430 * w, 1600 + Math.sin(a) * 460 * w + 360 * w * w, 1.5, "#8fd6ee", 1 - w * w); }
      heads(t, [["i1", A("vo09", 0), 99, -0.014], ["i2", A("vo09", 10), 99, 0.012]]);
    } },
    { at: A("vo10", 0) - 0.34, from: "t", draw: (t) => { // all night, no towel
      const T = on2(t), n = A("vo10", 6), r = pr(t, n + 0.15, 0.9, E.io), off = clamp((T - A("vo10", 1)) / 2.1); bgd("navy"); for (let i = 0; i < 34; i++) { const q = rnd(i) > 0.5 && Math.floor(T * 3 + i) % 4 === 0; circ(1080 * rnd(i + 5), 300 + 640 * rnd(i + 25), q ? 7 : 4, "rgba(251,246,234,.85)"); } at2(930, 556, () => { put("moon", 0, 0); [-34, 34].forEach((e) => shut(e, 0, 22)); mouth(0, 40, 26, 0.3 + 0.2 * Math.sin(T * 3)); }); city(["#1b2b4b", "#21355a"], "#f4c65a", off); deck(T, { night: 1 });
      put("chair", 838, 1140, { s: 0.96 }); put("tfold", 812, 1060, { s: 0.92 }); pool(T, 360, 1140, 0.94, { look: T > n - 0.1 ? [0.95, 0.35] : [0.2, -0.8], lid: T > n - 0.1 ? 0.1 : 0.4, shiver: 4, brows: 0.26, hat: 1, over: r > 0 ? () => arm(300, -150, lerp(300, 388, r) + (r >= 1 ? 6 * Math.sin(T * 14) : 0), lerp(-120, -96, r), TL, -16, 26) : null });
      heads(t, [["j1", A("vo10", 4), 99, -0.014], ["j2", A("vo10", 7), 99, 0.012]]);
    } },
    { at: A("vo11", 0) - 0.34, from: "l", jolt: [], draw: (t) => { // somebody brings the towel
      const T = on2(t), d = A("vo11", 0) - 0.1, q = pr(t, d, 0.62, E.out), on = A("vo11", 3) - 0.05, gone = pr(t, on + 0.1, 0.5, E.in), hug = T > on; bgd("teal"); city(["#4f958d", "#559c94"], "rgba(251,246,234,.45)"); cloud(880, 980, 0.8); deck(T); pool(T, 480, 1140, 1.0, { hat: 1, towel: hug ? 1 : 0, look: hug ? [0, 0] : [0.5, -0.9], lid: hug ? 1 : 0, m: hug ? 1.5 : null, chat: !hug, shiver: hug ? 0 : 4 });
      const hx = lerp(1180, 620, q) + 620 * gone, hy = lerp(340, 640, q) - 300 * gone; if (!hug) put("tow", hx - 6, hy + 60, { r: 0.06 * Math.sin(T * 8), s: 1 }); pic("h_pinch", hx + 50, hy + 96, 250, { ax: 0.72, ay: 0.96, r: -0.1 }); if (hug) [[250, 760, 0], [724, 800, 0.4], [330, 700, 0.7]].forEach(([x, y, p]) => { const w = mod(T * 0.8 + p, 1); at2(x, y - 90 * w, () => shape("M0 14C-34 -12 -22 -40 0 -22C22 -40 34 -12 0 14Z", C.red), { s: 1.3, a: 1 - w * w }); });
      heads(t, [["k1", A("vo11", 1), 99, -0.014], ["k2", A("vo11", 4), 99, 0.012]]);
    } },
    { at: A("vo11", 5) - 0.28, from: "r", draw: (t) => { // comment, then follow
      const T = on2(t), a = A("vo11", 6) - 0.1, c = A("vo11", 11) - 0.12, n = clamp(Math.floor((T - a) / 0.085) + 1, 0, 6); bgd("forest"); put("wood", 0, 0); at2(540, 820, () => { put("bubl", 0, 0, { s: 1.34 }); word("CONLAY".slice(0, n), 0, 62, 190, C.ink, { ls: 6 }); if (n < 6 && Math.floor(T * 6) % 2) rect(330, -96, 12, 160, C.red); }, { s: drop(t, A("vo11", 5) - 0.1), r: -0.02 });
      const b = pr(t, A("vo11", 8) - 0.1, 0.35, E.back); pool(T, lerp(540, 400, b), 1690, lerp(1.14, 1.0, b), { towel: 1, look: T > A("vo11", 8) ? [0.9, -0.4] : [0, -0.95], m: 1.3, chat: 0 }); if (b > 0) put("ctw", 880, 1750, { sx: 0.56, sy: 0.56 * Math.max(0.05, b) });
      if (T > c) [[300, 1390, 0], [520, 1420, 0.35], [150, 1440, 0.65]].forEach(([x, y, p]) => { const w = mod((T - c) * 0.7 + p, 1); if (T - c > p * 0.5) at2(x, y - 210 * w, () => shape("M0 14C-34 -12 -22 -40 0 -22C22 -40 34 -12 0 14Z", C.red), { s: 1.5, a: 1 - w * w }); });
      heads(t, T < c ? [["l1", A("vo11", 5), 99, -0.014], ["l2", a, 99, 0.012]] : [["z1", c, 99, -0.014], ["z2", A("vo11", 12) - 0.05, 99, 0.012]]);
    } },
    { at: F - 1.3, from: "l", draw: (t) => { hook(t - F); heads(t, [["a1", F - 0.75, 99, -0.014], ["a2", F - 0.5, 99, 0.012]]); } },
  ];

  // ---------- the film: each scene is a torn sheet that slides over the last one ----------
  const DUR = 0.34, FROM = { r: [1240, 0], l: [-1240, 0], t: [0, -2080], b: [0, 2080] };
  let EDGE = null;
  function scene(t) {
    let i = SC.length - 1; while (i > 0 && t < SC[i].at) i--;
    const s = SC[i], k = i && s.from !== "none" ? pr(t, s.at, DUR, E.out) : 1;
    const paint = (q) => { g.save(); const [sx, sy] = q.jolt ? q.jolt.reduce((a, j) => { const b = shake(t, j); return [a[0] + b[0], a[1] + b[1]]; }, [0, 0]) : [0, 0]; if (sx || sy) { g.translate(540 + sx, 960 + sy); g.scale(1.035, 1.035); g.translate(-540, -960); } q.draw(t); g.restore(); };
    if (k >= 1) return paint(s);
    paint(SC[i - 1]); const [dx, dy] = FROM[s.from || "r"];
    g.save(); g.translate(dx * (1 - k), dy * (1 - k)); g.save(); g.shadowColor = "rgba(22,14,8,.45)"; g.shadowBlur = 40; path(EDGE); g.fillStyle = "#fbf4e4"; g.fill(); g.restore();
    path(EDGE.map(([x, y]) => [540 + (x - 540) * 0.984, 960 + (y - 960) * 0.99])); g.clip(); paint(s); g.restore();
  }
  function draw(t) {
    g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; scene(t);
    g.globalAlpha = 0.75; g.drawImage(IMG["grain" + mod(Math.floor(t * 8 + 1e-6), 3)], 0, 0, W, H); g.globalAlpha = 1;
  }
  const ready = (async () => {
    await Promise.all([...["Anton", "CaveatBrush", "SpecialElite", "LibreFranklin"].map(async (n) => document.fonts.add(await new FontFace(n, `url(assets/fonts/${n}.woff2)`, n === "LibreFranklin" ? { weight: "100 900" } : {}).load())),
      ...[...PICS, "grain0", "grain1", "grain2"].map((n) => new Promise((ok, no) => { const im = new Image(); im.onload = () => { IMG[n] = im; ok(); }; im.onerror = () => no(new Error("missing " + n)); im.src = `assets/img/${n}.webp`; })),
      ...["cream", ...PAPERS].map((n) => new Promise((ok, no) => { const im = new Image(); im.onload = () => { PAPER[n] = main.createPattern(im, "repeat"); if (n === "cream") { // the grain of the cream sheet, lifted out so it can lie on any colour
          const c = mk(384, 384), x = c.getContext("2d", { willReadFrequently: true }), lo = mk(16, 16); lo.getContext("2d").drawImage(im, 0, 60, 384, 384, 0, 0, 16, 16); x.imageSmoothingQuality = "high"; x.drawImage(lo, 0, 0, 384, 384); const L = x.getImageData(0, 0, 384, 384).data.slice(); x.drawImage(im, 0, -60); const d = x.getImageData(0, 0, 384, 384), p = d.data; for (let i = 0; i < p.length; i += 4) { const v = p[i + 1] - L[i + 1]; p[i] = p[i + 1] = p[i + 2] = v > 0 ? 255 : 20; p[i + 3] = Math.min(150, Math.abs(v) * 8); } x.putImageData(d, 0, 0); TEX = c; } ok(); }; im.onerror = () => no(new Error("missing paper " + n)); im.src = `assets/img/p_${n}.webp`; }))]);
    EDGE = rag(-50, -50, W + 50, H + 50, 5, 14, 52); props();
    const o = { _t: 0, get t() { return this._t; }, set t(x) { this._t = x; draw(x); } }; window.__draw = draw; draw(0);
    if (!window.gsap) return;
    const tl = gsap.timeline({ paused: true }); tl.to(o, { t: F, duration: F, ease: "none" }, 0);
    window.__timelines = window.__timelines || {}; window.__timelines.world = tl;
  })();
  window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {}; window.__hf.buildReady.world = ready; window.__ready = ready;
})();
