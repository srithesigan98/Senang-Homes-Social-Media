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
  // ==================== This semi-D needs a lift. ====================
  // A semi-D in front of a lift -> two homes, one wall, somebody's laundry -> too heavy, rude -> the gate, the roof, the garden stay behind -> the neighbour does not -> a corridor with 24 eyes -> AOSIS, two homes to a wing, the lift says yes -> the cat was already there -> comment AOSIS -> the next semi-D in the lobby, loops.
  const PICS = ["me_pick", "tree0", "tree1", "pot"];
  const PAPERS = ["red", "kraft", "teal", "mustard", "sky", "forest", "blue", "ink", "leaf", "navy"];
  const A = (v, i, d = 0) => at(v, i) + d;
  const WH = "#fbf6ea", WD = "#a9632f", WDS = "#7a4a24", CAT = "#3f434a", GR = "#3f8f4f";
  const note = (s, x, y, size, c, o) => word(s, x, y, size, c, { f: "CaveatBrush", ...o });
  const LIST = ["THE GATE", "THE ROOF", "THE GARDEN", "THE NEIGHBOUR"];

  function props() {
    // ---- the hero: two homes, one wall. Pin: the ground between them
    const half = (d, c, cs, dr, num) => { const X = (a, w) => (d < 0 ? a : -a - w); rect(X(-300, 301), -476, 301, 430, c); rect(X(-300, 301), -96, 301, 50, cs); [-262, -144].forEach((x) => { rect(X(x, 104), -414, 104, 118, WH, 10); rect(X(x - 8, 120), -300, 120, 18, cs, 6); }); rect(X(-196, 92), -190, 92, 144, dr, 8); rect(X(-180, 60), -172, 60, 46, "rgba(255,255,255,.35)", 6); circ(d < 0 ? -120 : 120, -108, 7, C.ink); rect(X(-206, 112), -54, 112, 16, WH, 5); rect(X(-74, 46), -176, 46, 40, WH, 6); word(num, d < 0 ? -51 : 51, -143, 34, C.ink); };
    cut("hl", [-302, -480, 2, -40], () => half(-1, C.must, C.mustS, C.red, "7"), { ss: 1.7, edge: 7 }); cut("hr", [-2, -480, 302, -40], () => half(1, C.teal, C.tealS, WH, "9"), { ss: 1.7, edge: 7 });
    cut("roof", [-364, -196, 364, 24], () => { shape("M-356 6L-262 -180H262L356 6Z", C.red); clip(() => { g.beginPath(); g.moveTo(-356, 6); g.lineTo(-262, -180); g.lineTo(262, -180); g.lineTo(356, 6); g.closePath(); }, () => { for (let j = 0; j < 5; j++) for (let i = -12; i < 13; i++) { g.beginPath(); g.arc(i * 34 + (j % 2) * 17, -170 + j * 38, 17, 0.1, Math.PI - 0.1); g.strokeStyle = C.redS; g.lineWidth = 5; g.stroke(); } rect(-6, -180, 12, 190, C.redS); }); rect(-360, -8, 720, 24, WH, 8); }, { ss: 1.6, edge: 7 });
    cut("shoe", [-42, -34, 42, 8], () => { shape("M-36 4C-42 -30 -8 -34 4 -28C24 -26 40 -14 38 4Z", C.ink); rect(-38, -2, 78, 9, WH, 4); }, { ss: 1.8, edge: 4 });
    cut("case", [-90, -210, 90, 10], () => { rect(-34, -206, 68, 44, "#5f3c20", 16); rect(-20, -192, 40, 34, "#d9b98a", 8); rect(-82, -166, 164, 160, "#a9632f", 16); [-44, 30].forEach((x) => rect(x, -166, 16, 160, "#7a4a24")); rect(-14, -104, 40, 30, C.must, 4); circ(52, -118, 16, C.blue); poly([[-72, -40], [-44, -60], [-40, -28]], C.red); }, { ss: 1.7, edge: 6 });
    // ---- the cat
    const face = (x, y) => { circ(x, y, 46, CAT); poly([[x - 44, y - 12], [x - 40, y - 72], [x - 6, y - 40]], CAT); poly([[x + 44, y - 12], [x + 40, y - 72], [x + 6, y - 40]], CAT); poly([[x - 35, y - 28], [x - 33, y - 56], [x - 15, y - 40]], C.pink); poly([[x + 35, y - 28], [x + 33, y - 56], [x + 15, y - 40]], C.pink); ell(x, y + 20, 24, 17, WH); ell(x, y + 11, 8, 6, C.pink); };
    cut("cat", [-66, -220, 66, 8], () => { shape("M-52 2C-66 -78 -34 -122 0 -124C36 -122 66 -78 52 2Z", CAT); ell(0, -36, 27, 38, WH); face(0, -142); [-22, 22].forEach((x) => ell(x, -4, 20, 11, WH)); }, { ss: 2, edge: 5 });
    [0, 1].forEach((k) => cut("catw" + k, [-120, -190, 140, 8], () => { const L = k ? [[-70, -30], [-52, 26], [44, -34], [62, 30]] : [[-70, 8], [-52, -8], [44, 8], [62, -8]]; L.forEach(([x, d], i) => { line([[x, -56], [x + d, -8]], i % 2 ? "#2c2f34" : CAT, 24); }); shape("M-104 -52C-112 -110 -60 -112 0 -108C60 -112 96 -104 92 -58C90 -32 -96 -30 -104 -52Z", CAT); face(92, -122); }, { ss: 2, edge: 5 }));
    cut("catb", [-170, -130, 190, 10], () => { ell(10, -46, 118, 46, CAT); ell(16, -54, 86, 28, WH); [[-60, -100, -14], [-20, -112, -8], [58, -110, 10], [96, -94, 18]].forEach(([x, y, d]) => { line([[x, -64], [x + d, y]], CAT, 26); circ(x + d, y - 4, 13, WH); }); circ(-122, -48, 46, CAT); poly([[-160, -30], [-168, 6], [-128, -6]], CAT); poly([[-92, -10], [-74, 6], [-76, -34]], CAT); ell(-122, -66, 24, 16, WH); ell(-122, -57, 8, 6, C.pink); }, { ss: 2, edge: 5 });
    // ---- the lift. Pin: the ground in front of its door
    cut("lift", [-250, -1010, 250, 10], () => { rect(-244, -1004, 488, 1010, "#8d8f94", 14); rect(-244, -1004, 488, 200, "#74777d", 14); rect(-116, -960, 232, 112, C.ink, 12); rect(-182, -770, 364, 776, "#4c4a47"); }, { dots: 0.2, vol: 0.3, ss: 1.5 });
    cut("ldl", [-96, -770, 96, 8], () => { rect(-91, -766, 182, 772, "#c9c3b4"); [-50, 0, 50].forEach((x) => rect(x - 3, -740, 6, 720, "rgba(90,88,84,.28)")); }, { dots: 0.18, vol: 0.3, ss: 1.4 });
    cut("post", [-50, -330, 50, 10], () => { rect(-13, -230, 26, 236, C.greyD); rect(-42, -6, 84, 14, C.ink, 6); rect(-46, -326, 92, 116, "#74777d", 14); }, { ss: 1.7, edge: 6 });
    // ---- somebody's laundry
    cut("undies", [-210, -12, 210, 320], () => { shape("M-196 0H196L204 150C130 160 84 214 62 306H-62C-84 214 -130 160 -204 150Z", WH); rect(-198, 0, 396, 44, C.blue); for (let i = 0; i < 13; i++) { const x = -150 + (i % 5) * 76 + (i > 4 ? 34 : 0) - (i > 9 ? 20 : 0), y = 88 + Math.floor(i / 5) * 58; if (y > 150 && Math.abs(x) > 84) continue; shape(`M${x} ${y + 14}c-34 -22 -16 -42 0 -26c16 -16 34 4 0 26Z`, C.red); } }, { ss: 1.5, edge: 9 });
    cut("sock", [-46, -8, 80, 190], () => { shape("M-34 0H34V110C76 116 80 172 40 176H4C-26 176 -34 150 -34 130Z", C.red); [30, 64].forEach((y) => rect(-34, y, 68, 16, WH)); }, { ss: 1.5, edge: 7 });
    cut("shirt", [-130, -8, 130, 230], () => { shape("M-60 0H60L124 56L92 104L66 84V220H-66V84L-92 104L-124 56Z", C.pink); shape("M-30 0H30C22 26 -22 26 -30 0Z", WD); }, { ss: 1.5, edge: 7 });
    cut("peg", [-12, -28, 12, 26], () => rect(-9, -26, 18, 50, C.kraft, 5), { ss: 1.6, edge: 4 });
    // ---- what stays behind
    sheet("list", "cream", rag(-300, 0, 300, 640, 9, 7), { edge: 8, ss: 1.4, then: () => { note("STAYS BEHIND:", 0, 92, 84, C.red); LIST.forEach((s, i) => { const y = 196 + i * 122; g.strokeStyle = C.ink; g.lineWidth = 9; g.strokeRect(-250, y - 62, 74, 74); word(s, -140, y + 4, 74, C.ink, { al: "left" }); line([[-262, y + 34], [262, y + 34]], "rgba(120,90,50,.22)", 4); }); } });
    sheet("list2", "cream", rag(-330, 0, 330, 540, 5, 7), { edge: 8, ss: 1.5, then: () => { LIST.forEach((s, i) => { const y = 104 + i * 122; g.strokeStyle = C.ink; g.lineWidth = 10; g.strokeRect(-280, y - 66, 80, 80); word(s, -160, y + 6, 80, i === 3 ? C.red : C.ink, { al: "left" }); line([[-292, y + 32], [292, y + 32]], "rgba(120,90,50,.22)", 4); }); } });
    const pen = (a, b) => { clip(() => { g.beginPath(); g.moveTo(-60, a[0]); g.lineTo(-20, a[1]); g.lineTo(10, a[0]); g.lineTo(60, a[1]); g.lineTo(60, b); g.lineTo(-60, b); }, () => { poly([[0, 0], [-30, -76], [30, -76]], "#e9c79a"); poly([[0, 0], [-11, -28], [11, -28]], C.ink); rect(-30, -340, 60, 266, C.must); rect(-10, -340, 20, 266, C.mustS); rect(-30, -372, 60, 34, C.grey); rect(-30, -420, 60, 50, C.pink, 12); }); };
    cut("pencil", [-34, -424, 34, 4], () => pen([-430, -430], 10), { ss: 1.7, edge: 6 }); cut("pena", [-34, -230, 34, 4], () => pen([-200, -226], 10), { ss: 1.7, edge: 6 }); cut("penb", [-34, -424, 34, -190], () => { clip(() => { g.beginPath(); g.moveTo(-60, -204); g.lineTo(-20, -230); g.lineTo(10, -204); g.lineTo(60, -230); g.lineTo(60, -430); g.lineTo(-60, -430); }, () => { rect(-30, -340, 60, 266, C.must); rect(-10, -340, 20, 266, C.mustS); rect(-30, -372, 60, 34, C.grey); rect(-30, -420, 60, 50, C.pink, 12); }); }, { ss: 1.7, edge: 6 });
    cut("gate", [-330, -880, 330, 10], () => { for (let i = 0; i < 8; i++) { const x = -294 + i * 84; rect(x - 12, -790, 24, 780, C.ink, 6); poly([[x, -872], [x - 24, -790], [x + 24, -790]], C.must); } rect(-324, -760, 648, 30, C.ink, 8); rect(-324, -60, 648, 30, C.ink, 8); rect(-200, -756, 400, 232, WH, 26); }, { ss: 1.4, edge: 7, dots: 0.24 });
    cut("pillar", [-90, -1010, 90, 10], () => { rect(-76, -930, 152, 936, "#c97a55"); for (let j = 0; j < 13; j++) { rect(-76, -930 + j * 72, 152, 6, "#a65d3c"); rect(-6 + (j % 2 ? 36 : -36), -930 + j * 72, 6, 72, "#a65d3c"); } rect(-88, -950, 176, 34, WH, 6); circ(0, -976, 32, "#f4c65a"); }, { ss: 1.2, edge: 7 });
    cut("tick", [-70, -70, 90, 60], () => line([[-54, -4], [-14, 42], [74, -54]], C.red, 27), { ss: 1.6, edge: 5, dots: 0.1 });
    cut("floor", [-720, -40, 720, 60], () => { rect(-714, -34, 1428, 60, WD, 6); rect(-714, 12, 1428, 40, "#cdbf9d", 4); for (let i = -6; i < 7; i++) rect(i * 110, -34, 6, 46, WDS); }, { ss: 1.2, edge: 7 });
    cut("slip", [-120, -80, 90, 10], () => { shape("M-112 2C-122 -30 -96 -48 -60 -46C-20 -84 40 -84 76 -46C88 -26 84 2 76 2Z", C.blue); shape("M-60 -46C-20 -84 40 -84 76 -46C40 -58 -14 -56 -46 -30Z", "#8fb4e6"); rect(-114, -4, 192, 13, WH, 6); circ(-52, -52, 24, WH); }, { ss: 1.6, edge: 6 });
    cut("turf", [-20, -70, 1200, 70], () => { rect(0, -10, 1180, 60, "#7d5a38"); shape("M0 4V-24" + Array.from({ length: 59 }, (_, i) => `L${i * 20 + 6} ${-46 - 16 * rnd(i)}L${i * 20 + 20} -24`).join("") + "V4Z", GR); for (let i = 0; i < 26; i++) circ(20 + i * 46, 24 + 12 * rnd(i + 3), 5, "#5c4128"); }, { ss: 1.2, edge: 7 });
    [["flo0", C.red], ["flo1", "#fffdf5"], ["flo2", C.pink]].forEach(([n, c]) => cut(n, [-34, -120, 34, 6], () => { line([[0, 0], [0, -76]], GR, 10); ell(14, -34, 16, 7, GR, -0.5); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; circ(Math.cos(a) * 17, -88 + Math.sin(a) * 17, 13, c); } circ(0, -88, 11, C.must); }, { ss: 1.6, edge: 5 }));
    cut("roll", [-170, -170, 170, 170], () => { circ(0, 0, 164, GR); circ(0, 0, 148, "#7d5a38"); const P = []; for (let i = 0; i < 110; i++) { const a = i * 0.21, r = 144 - i * 1.28; P.push([Math.cos(a) * r, Math.sin(a) * r]); } line(P, GR, 15); for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU; poly([[Math.cos(a - 0.08) * 158, Math.sin(a - 0.08) * 158], [Math.cos(a) * 172, Math.sin(a) * 172], [Math.cos(a + 0.08) * 158, Math.sin(a + 0.08) * 158]], GR); } }, { ss: 1.4, edge: 7 });
    const snail = (n, shell, tie) => cut(n, [-110, -150, 110, 8], () => { shape("M-104 0C-100 -34 -50 -36 6 -36C22 -96 34 -142 68 -142C104 -142 104 -92 94 -52C90 -14 82 0 60 0Z", "#ecd2a0"); circ(-26, -74, 60, shell); const P = []; for (let i = 0; i < 40; i++) { const a = i * 0.36, r = 50 - i * 1.2; P.push([-26 + Math.cos(a) * r, -74 + Math.sin(a) * r]); } line(P, "rgba(29,32,35,.42)", 8); shape("M20 -78C40 -88 84 -88 100 -76L94 -10C80 2 40 2 14 0Z", C.navy); poly([[48, -84], [76, -84], [70, -40]], WH); poly([[62, -80], [72, -60], [64, -28], [56, -60]], tie); }, { ss: 1.9, edge: 5 });
    snail("sn0", C.red, C.must); snail("sn1", C.blue, C.red);
    cut("office", [-180, -330, 180, 10], () => { shape("M-168 0L-132 -300H132L168 0Z", "#cf7347"); rect(-176, -62, 352, 66, "#b85f36", 10); shape("M-104 0V-96C-104 -150 -20 -150 -20 -96V0Z", C.ink); rect(24, -190, 88, 80, WH, 8); rect(32, -182, 72, 64, "#f4c65a", 5); }, { ss: 1.5, edge: 7 }); label("ofs", "HEAD OFFICE", 46, "ink", C.must, { al: 0.5 });
    cut("brf", [-34, -50, 34, 6], () => { rect(-14, -48, 28, 16, C.ink, 6); rect(-30, -38, 60, 40, WDS, 7); rect(-5, -24, 10, 10, C.must); }, { ss: 2, edge: 4 });
    cut("heartl", [-250, -190, 2, 240], () => shape("M0 232C-300 40 -262 -184 -120 -184C-56 -184 -16 -146 0 -96Z", C.must), { ss: 1.4, edge: 9 }); cut("heartr", [-2, -190, 250, 240], () => shape("M0 232C300 40 262 -184 120 -184C56 -184 16 -146 0 -96Z", C.teal), { ss: 1.4, edge: 9 });
    // ---- the corridor, the tower, the top
    cut("food", [-80, -150, 80, 10], () => { g.beginPath(); g.arc(0, -108, 34, Math.PI, 0); g.strokeStyle = WDS; g.lineWidth = 12; g.stroke(); shape("M-66 -104H66L74 4H-74Z", "#fffdf5"); word("NASI", 0, -44, 50, C.red); note("lemak", 0, -10, 36, C.ink); }, { ss: 1.8, edge: 5 });
    cut("tw", [-240, -1000, 240, 10], () => { rect(-190, -960, 380, 966, "#efe4cb"); rect(-60, -960, 120, 966, "#cfe0dc"); rect(-206, -984, 412, 34, C.forest, 5); for (let j = 0; j < 12; j++) { const y = -930 + j * 74; [-1, 1].forEach((d) => { rect(d < 0 ? -180 : 72, y, 108, 46, (j * 3 + d) % 4 ? "#35586a" : "#f4c65a", 4); rect(d < 0 ? -222 : 64, y + 42, 158, 16, WH, 4); if ((j + (d > 0 ? 1 : 0)) % 3 === 0) { circ(d * 206, y + 34, 15, C.leaf); circ(d * 188, y + 36, 11, C.leafS); } }); for (let i = 0; i < 2; i++) rect(-40 + i * 46, y + 8, 34, 30, "#8fb9c4", 3); } rect(-60, -78, 120, 82, C.forest, 6); }, { ss: 1.3, edge: 8, dots: 0.24 });
    cut("lens", [-262, -262, 400, 400], () => { line([[186, 186], [366, 366]], WDS, 54); g.beginPath(); g.arc(0, 0, 238, 0, TAU); g.strokeStyle = C.ink; g.lineWidth = 40; g.stroke(); g.beginPath(); g.arc(0, 0, 222, 0, TAU); g.strokeStyle = C.must; g.lineWidth = 12; g.stroke(); }, { ss: 1.3, edge: 6 });
    cut("build", [-240, -760, 240, 10], () => { rect(-190, -560, 380, 566, "#efe4cb"); for (let j = 0; j < 7; j++) { const y = -536 + j * 74; [-172, -52, 68].forEach((x) => rect(x, y, 104, 46, "#6d8b93", 4)); } for (let i = 0; i < 5; i++) rect(-190 + i * 91, -700, 14, 150, C.greyS); [-690, -620].forEach((y) => rect(-200, y, 400, 12, C.greyS)); for (let i = 0; i < 5; i++) line([[-232, -20 - i * 112], [-196, -132 - i * 112]], C.must, 9); rect(-236, -600, 10, 606, C.must); }, { ss: 1.3, edge: 7 });
    cut("crane", [-420, -1110, 260, 10], () => { for (let i = 0; i < 12; i++) { line([[-22, -i * 80], [22, -(i + 1) * 80]], C.redS, 8); line([[22, -i * 80], [-22, -(i + 1) * 80]], C.redS, 8); } [-26, 14].forEach((x) => rect(x, -970, 12, 976, C.red)); rect(-410, -986, 640, 14, C.red); rect(-330, -1036, 480, 10, C.red); for (let i = 0; i < 8; i++) line([[-400 + i * 78, -980], [-361 + i * 78, -1032]], C.redS, 7); rect(-40, -1080, 80, 104, C.red, 10); rect(-26, -1062, 52, 40, "#bfdcd8", 5); rect(170, -970, 70, 64, C.greyD, 6); }, { ss: 1.2, edge: 6, dots: 0.2 });
    cut("hat", [-110, -90, 110, 12], () => { shape("M-84 -4C-84 -96 84 -96 84 -4Z", C.red); rect(-18, -84, 36, 78, C.redS, 14); rect(-104, -12, 208, 20, C.red, 10); }, { ss: 1.7, edge: 6 });
    cut("bubl", [-330, -130, 330, 170], () => { shape("M-270 -120H270Q320 -120 320 -70V50Q320 100 270 100H-150L-220 164L-220 100H-270Q-320 100 -320 50V-70Q-320 -120 -270 -120Z", WH); }, { edge: 6, dots: 0.12, vol: 0.14 });
    [0, 1, 2].forEach((k) => sheet("lay" + k, "cream", rag(-190, -250, 190, 250, 5 + k, 6), { edge: 8, ss: 1.4, then: () => { const c = [C.must, C.teal, C.blue][k]; word("LAYOUT " + "ABC"[k], 0, -178, 60, C.ink); g.strokeStyle = C.ink; g.lineWidth = 11; g.strokeRect(-150, -140, 300, 340); rect(-144, -134, 130 + k * 20, 150, c); line([[-14 + k * 20, -140], [-14 + k * 20, 20]], C.ink, 9); line([[-150, 20], [60, 20]], C.ink, 9); line([[60 - k * 40, 100], [60 - k * 40, 200]], C.ink, 9); rect(-120, -96, 60, 80, WH, 8); circ(60, -60, 28, WH); rect(-110, 90, 96, 60, WH, 8); } }));
    sheet("wood", "kraft", rag(-60, 1716, 1140, 2040, 4)); sheet("tiles", "teal", rag(-60, 1716, 1140, 2040, 9)); sheet("grass", "leaf", rag(-60, 1690, 1140, 2040, 6)); sheet("road", "ink", rag(-60, 1740, 1140, 2040, 8));
    label("a1", "THIS SEMI-D", 178, "cream"); label("a2", "NEEDS A LIFT.", 160, "red", C.cream);
    label("b1", "TWO HOMES.", 128, "cream"); label("b2", "ONE WALL.", 128, "red", C.cream); label("b3", "ONE VIEW: LAUNDRY.", 116, "ink", C.cream);
    label("c1", "TOO HEAVY.", 176, "red", C.cream); label("c2", "RUDE.", 150, "cream");
    label("d1", "THE GATE:", 160, "cream"); label("e1", "THE ROOF:", 160, "cream"); label("f1", "THE GARDEN:", 160, "cream"); label("bye", "BYE.", 150, "red", C.cream);
    label("g1", "THE NEIGHBOUR:", 142, "cream"); label("g2", "STAYS.", 160, "red", C.cream);
    label("h1", "12 DOORS.", 170, "cream"); label("h2", "24 EYES.", 170, "red", C.cream);
    label("i1", "AOSIS MONT' KIARA:", 116, "cream"); label("i2", "TWO HOMES TO A WING", 102, "red", C.cream); label("wg", "ONE WING", 62, "ink", C.must, { al: 0.5 });
    label("j1", "DING.", 220, "mustard");
    label("k1", "FREEHOLD.", 176, "cream"); label("k2", "STILL BEING BUILT.", 116, "ink", C.cream); label("l1", "COMMENT", 140, "cream"); label("l2", "\u201cAOSIS\u201d", 168, "red", C.cream); label("z1", "FOLLOW", 138, "ink", C.cream); label("z2", "SENANGHOMES", 138, "red", C.cream);
  }

  // ---------- actors ----------
  const arm = (x0, y0, x1, y1, c, b = 0, w = 30) => { strip(limb(x0, y0, x1, y1, b), c, w); g.save(); g.shadowColor = "rgba(22,14,8,.3)"; g.shadowBlur = 8; g.shadowOffsetY = 6; circ(x1, y1, w * 0.86 + 5, "#fbf4e4"); g.restore(); circ(x1, y1, w * 0.86, c); };
  const brow = (x, y, w, a, c = C.ink) => at2(x, y, () => line([[-w / 2, 0], [w / 2, 0]], c, 13), { r: a });
  function kitty(T, x, y, s, { look = [0, 0], lid = 0.46, o = 0, ...k } = {}) { at2(x, y, () => { const a = 0.5 * Math.sin(T * 3.1); line([[44, -14], [92, -26], [112, -66], [104 + 22 * a, -108]], "#fbf4e4", 28); line([[44, -14], [92, -26], [112, -66], [104 + 22 * a, -108]], CAT, 18); put("cat", 0, 0); [-19, 19].forEach((q) => eye(q, -150, 15, look, { lid: Math.max(lid, blink(T, 0.35)), sk: CAT })); mouth(0, -114, 18, o, 1); }, { s, ...k }); }
  // the semi-D: pin on the ground under the shared wall
  function semi(T, x, y, s, { look = [0, 0], lookR = look, lid = null, o = 0, oR = o, m = 1, mR = m, roof = 1, cat = 0, catLook = [0, 0], step = null, arms = null, hat = 0, brows = null, legs = 1, over = null, ...k } = {}) {
    at2(x, y, () => {
      if (legs) [-222, -92, 92, 222].forEach((lx, i) => { const up = step === null ? 0 : Math.max(0, Math.sin(step * TAU + i * Math.PI)) * 30; line([[lx, -64], [lx, -20 - up]], C.ink, 22); put("shoe", lx, -4 - up, { sx: i < 2 ? -1 : 1 }); });
      put("hl", 0, 0); put("hr", 0, 0);
      const l = lid === null ? [blink(T, 0.8), blink(T, 1.5)] : [lid, lid]; [[-210, look, 0], [-92, look, 0], [92, lookR, 1], [210, lookR, 1]].forEach(([q, k2, i]) => eye(q, -354, 43, k2, { lid: l[i], sk: i ? C.teal : C.must })); mouth(-151, -238, 72, o, m); mouth(151, -238, 72, oR, mR);
      if (brows) [[-210, 1], [-92, -1], [92, 1], [210, -1]].forEach(([q, d]) => brow(q, -424, 78, d * brows));
      if (!roof) [-1, 1].forEach((d) => { line([[d * 236, -462], [d * 176, -462]], "rgba(255,253,245,.85)", 9); line([[d * 156, -462], [d * 146, -462]], "rgba(255,253,245,.85)", 9); const w = 8 * Math.sin(T * 5 + d); curve(`M${d * 150} -478q${-14 + w} -34 ${10 + w} -50q24 -8 14 16`, C.ink, 8); if (hat) put("hat", d * 150, -470, { s: 1.12 }); });
      if (roof) { const q = typeof roof === "object" ? roof : {}; at2(q.x || 0, -468 + (q.y || 0), () => { line([[190, -170], [190, -262]], C.ink, 8); [[150, -252, 230], [160, -230, 220]].forEach(([a, b, c]) => line([[a, b], [c, b]], C.ink, 7)); put("roof", 0, 0); if (cat) kitty(T, -120, -166, 1, { look: catLook }); }, { r: q.r || 0 }); }
      if (arms) arms(); if (over) over();
    }, { s, ...k });
  }
  // the lift: op 0 shut, 1 open. say: what its display shows
  function lift(T, x, y, s, { op = 0, say = "up", look = [0, 0.4], lid = null, inside = null, m = 0, ...k } = {}) {
    at2(x, y, () => {
      put("lift", 0, 0); [-176, 176].forEach((q) => eye(q, -904, 41, look, { lid: lid === null ? blink(T, 1.9) : lid, sk: "#74777d" }));
      const c = say === "no" ? C.red : say === "yes" ? GR : "#2b3036"; rect(-108, -952, 216, 96, c, 9); if (say === "no") word("TOO HEAVY", 0, -886, 47, WH, { ls: 1 }); else if (say === "yes") { word("YES", 26, -880, 66, WH, { ls: 3 }); poly([[-70, -932], [-96, -886], [-44, -886]], WH); } else { const q = Math.floor(T * 2.5) % 2; poly([[0, -936 - q * 4], [-34, -878 - q * 4], [34, -878 - q * 4]], C.must); } if (m) mouth(0, -822, 80, 0, m);
      clip(() => { g.beginPath(); g.rect(-182, -770, 364, 776); }, () => { rect(-182, -770, 364, 776, "#f4e2b0"); rect(-150, -640, 300, 330, "#dfeeec", 8); line([[-60, -340], [70, -610]], "rgba(255,255,255,.8)", 18); line([[0, -340], [110, -560]], "rgba(255,255,255,.7)", 9); rect(-182, -270, 364, 16, C.kraftS); rect(-182, -40, 364, 50, "#a9632f"); if (inside) inside(); [-1, 1].forEach((d) => put("ldl", d * (91 + 184 * op), 0)); });
    }, { s, ...k });
  }
  const cloud = (x, y, s) => [[-60, 0, 60], [0, -34, 74], [70, 0, 58]].forEach(([a, b, r]) => circ(x + a * s, y + b * s, r * s, WH));

  // ---------- the lobby: u = 0 is the first frame and the last ----------
  function hook(u) {
    const T = on2(u), z = u < 0 ? 1 : keys(u, [[0, 1], [A("vo01", 4) - 0.05, 1.07, 0.4]]), en = u < 0 ? pr(u, -1.35, 0.85, E.out) : 1, X = lerp(-820, 372, en), pt = mod(T, 0.5) < 0.17 && en >= 1 ? 1 : 0; g.save(); g.translate(500, 1480); g.scale(z, z); g.translate(-500, -1480);
    bgd("sky"); rect(-300, 700, 1700, 1050, "#e6dfd0"); for (let i = 0; i < 9; i++) line([[-60 + i * 150, 700], [-60 + i * 150, 1740]], "rgba(120,90,50,.13)", 5); rect(-300, 690, 1700, 20, WH); put("wood", 0, 0);
    lift(T, 832, 1766, 1, { op: u < 0 ? 0.9 * (1 - pr(u, -1.1, 0.5, E.io)) : 0, look: [-0.75, 0.75] }); at2(730, 1800, () => { put("post", 0, 0); circ(0, -268, 34, pt ? C.must : WH); poly([[0, -288], [-20, -254], [20, -254]], C.ink); });
    semi(T, X, 1800, 0.92, { look: [0.75, -0.55], lookR: [0.8, -0.7], cat: 1, catLook: [0, 0.1], m: 1, step: en < 1 ? T * 2.4 : null, r: en < 1 ? 0.025 * Math.sin(T * 14) : 0, arms: () => { arm(298, -230, 378 - (pt ? 0 : 26), -276 - (pt ? -6 : 26), C.teal, -26); put("case", -262, 4, { s: 0.98, r: 0.03 * Math.sin(T * 5) }); arm(-292, -250, -274, -192, C.must, 22); } });
    g.restore();
  }
  // ---------- the corridor: a vanishing point, six doors on each side, two eyes behind each ----------
  const VX = 540, VY = 930, CZ = (z) => 1 / (1 + z), DZ = [0.06, 0.36, 0.72, 1.18, 1.8, 2.7];
  function corridor(t, a, dt) {
    const T = on2(t), X = (d, z) => VX + d * 620 * CZ(z), Y = (h, z) => VY + h * CZ(z); bgd("navy"); poly([[X(-1, 0), Y(1050, 0)], [X(1, 0), Y(1050, 0)], [X(1, 7), Y(1050, 7)], [X(-1, 7), Y(1050, 7)]], "#8a3b2c"); poly([[X(-0.5, 0), Y(1050, 0)], [X(0.5, 0), Y(1050, 0)], [X(0.5, 7), Y(1050, 7)], [X(-0.5, 7), Y(1050, 7)]], C.red); [-1, 1].forEach((d) => poly([[X(d, 0), Y(-760, 0)], [X(d, 0), Y(1050, 0)], [X(d, 7), Y(1050, 7)], [X(d, 7), Y(-760, 7)]], d < 0 ? "#d8cfb8" : "#c9bfa6")); poly([[X(-1, 0), Y(-760, 0)], [X(1, 0), Y(-760, 0)], [X(1, 7), Y(-760, 7)], [X(-1, 7), Y(-760, 7)]], "#23365c"); rect(X(-1, 7), Y(-760, 7), X(1, 7) - X(-1, 7), 1810 * CZ(7), "#2b3036");
    [0.3, 0.9, 1.7, 3].forEach((z) => poly([[X(-0.22, z), Y(-756, z)], [X(0.22, z), Y(-756, z)], [X(0.22, z * 1.22), Y(-756, z * 1.22)], [X(-0.22, z * 1.22), Y(-756, z * 1.22)]], "#f4e2b0"));
    for (let i = 5; i >= 0; i--) [-1, 1].forEach((d, j) => { const n = i * 2 + j, z0 = DZ[i], z1 = z0 + (i < 1 ? 0.24 : 0.27 + 0.11 * i), o = pr(T, a + n * dt, 0.16, E.back), Q = (z, h) => [X(d, z), Y(h, z)]; poly([Q(z0 * 0.96, 300 - 780), Q(z0 * 0.96, 1050), Q(z1 * 1.03, 1050), Q(z1 * 1.03, 300 - 780)], WH); poly([Q(z0, -440), Q(z0, 1050), Q(z1, 1050), Q(z1, -440)], C.ink); const c = [C.teal, C.must, C.blue, C.red, C.leaf, C.pink][(i + j * 2) % 6], zz = lerp(z0, z1, 0.62 * o); poly([Q(zz, -440), Q(zz, 1050), Q(z1, 1050), Q(z1, -440)], c); const k = CZ(lerp(zz, z1, 0.2)); circ(X(d, lerp(zz, z1, 0.16)), Y(330, z1), 15 * k, WH);
      if (o > 0.2) { const zc = lerp(z0, zz, 0.5), r = 47 * CZ(zc) + 3, x = X(d, zc), y = Y(30 + 60 * ((n * 7) % 3), zc); [-1, 1].forEach((e) => eye(x + e * r * 0.98 - d * r * 0.5, y, r, [-d * 0.7, 0.75], { lid: mod(T + n * 0.37, 2.6) < 0.09 ? 1 : 0, sk: C.ink, p: 0.52 })); } });
  }
  const tiptoe = (T, y) => { const st = Math.floor(T * 3.2) % 2; put("food", 700, y - 160 - st * 14, { r: 0.12 * Math.sin(T * 6), s: 1.15 }); pic("me_pick", 545, y - st * 22, 330, { r: st ? 0.05 : -0.05 }); };
  let CORR = null;

  const SC = [
    { at: 0, jolt: [A("vo01", 4)], draw: (t) => { hook(t); heads(t, [["a1", -1, 99, -0.014], ["a2", -1, 99, 0.012]]); } },
    { at: A("vo02", 0) - 0.34, from: "r", jolt: [A("vo02", 2)], draw: (t) => { // somebody's laundry
      const T = on2(t), w = A("vo02", 2) - 0.1, L = A("vo02", 6), sw = 0.34 * Math.sin((T - L) * 3.4), dx = lerp(720, 0, pr(t, A("vo02", 4) - 0.1, 0.9, E.out)); bgd("leaf"); circ(150, 860, 86, "#f4c65a"); cloud(900, 1010, 0.8); put("grass", 0, 0);
      line([[-30, 772], [540, 812], [1110, 772]], WH, 9); at2(dx, 0, () => { [["shirt", 120, 780, 0.9, -110, 110, 0], ["sock", 930, 786, 1, -20, 20, 1.2]].forEach(([n, x, y, s, a, b, p]) => at2(x, y, () => { put(n, 0, 0); }, { s, r: 0.12 * Math.sin(T * 3 + p) })); });
      semi(T, 540, 1850, 1.16, { look: [clamp(sw * 2.2, -1, 1), -0.8], lookR: [clamp(sw * 2.2, -1, 1), -0.8], o: T > L ? 0.35 : 0, m: T > L ? -0.7 : 1 }); at2(540 + dx, 806, () => { put("undies", 0, 0, { s: 1.12 }); [-150, 150].forEach((x) => put("peg", x, -2, {})); }, { r: sw });
      if (T > w && T < A("vo02", 6) - 0.1) { const h = pr(t, w, 0.3, E.out); for (let i = 0; i < 9 * h; i++) rect(531, 1322 + i * 50, 18, 32, C.red, 6); arrow(330, 1290, 505, 1330, h, C.red, 13, -0.2); arrow(750, 1290, 575, 1330, h, C.red, 13, 0.2); }
      heads(t, [["b1", A("vo02", 0), 99, -0.014], ["b2", w, 99, 0.012], ["b3", A("vo02", 4) + 0.1, 99, -0.01]]);
    } },
    { at: A("vo03", 0) - 0.34, from: "l", jolt: [A("vo03", 9), A("vo03", 10) + 0.3], draw: (t) => { // too heavy
      const T = on2(t), i0 = A("vo03", 0), h = A("vo03", 9), p = A("vo03", 10) + 0.28, k = pr(t, i0 + 0.05, 0.6, E.io), q = pr(t, p, 0.34, E.back), S = 1.1; bgd("navy"); put("tiles", 0, 0); const shut = pr(t, A("vo03", 4) - 0.05, 0.35, E.back), sh = T > A("vo03", 4) + 0.2 && T < p ? 5 * Math.sin(T * 44) : 0, no = T > h - 0.05;
      const H = (sx, sy, y, o) => semi(T, sh, y, 1, { sx, sy, ...o }); lift(T, 540, 1790, S, { op: T < p ? lerp(1, 0.7, shut) : 0.7 * (1 - pr(t, p + 0.02, 0.2)), say: no ? "no" : "up", look: no ? [0, 0.9] : [0, 0.5], lid: no ? 0.42 : null, inside: k > 0.6 && T < p ? () => H(0.62, 1.04, -14, { look: [0.7, 0], lookR: [-0.7, 0], o: 0.5, brows: 0.3 }) : null });
      if (k <= 0.6) semi(T, 540, lerp(2000, 1780, k), 1, { sx: lerp(1.1, 0.68, k), sy: lerp(1.1, 1.14, k), look: [0, -0.8], step: T * 3, cat: 0 });
      if (T >= p) { const d = hit(t, p + 0.02, 0.9); semi(T, 540, lerp(1780, 1850, q), 1, { sx: lerp(0.62, 1.2, q), sy: lerp(1.1, 1.06, q), look: [-0.4, -0.9], lookR: [0.4, -0.9], o: 0.3, m: -1, brows: -0.28 }); for (let i = 0; i < 8; i++) at2(540 + (i - 3.5) * 150 * (1.2 - d * 0.5), 1850 - 30 * rnd(i), () => cloud(0, 0, 0.62), { s: d * 1.3, a: 0.9 }); }
      heads(t, [["c1", h - 0.02, 99, -0.016], ["c2", p + 0.3, 99, 0.014]]);
    } },
    { at: A("vo04", 0) - 0.34, from: "t", draw: (t) => { // the packing list
      const T = on2(t), k = pr(t, A("vo04", 0) - 0.05, 0.45, E.back); bgd("teal"); put("wood", 0, 0); line([[540, -20], [540, 340]], WH, 7); at2(540, lerp(-760, 330, k), () => { put("list", 0, 0, { s: 1.22 }); put("peg", 0, 0, { s: 1.6 }); }, { r: 0.03 * Math.sin(T * 4) });
      semi(T, 540, 1870, 1.02, { look: [0, -0.9], lookR: [0, -0.9], o: 0, m: 0.5, lid: null, roof: 1, brows: T > A("vo04", 3) ? 0.16 : null });
    } },
    { at: A("vo04", 5) - 0.24, from: "r", jolt: [A("vo04", 13)], draw: (t) => { // the gate, and the cat
      const T = on2(t), k = clamp((T - A("vo04", 5) + 0.1) / 1.45), x = lerp(120, 800, k), sit = k >= 1, sad = T > A("vo04", 9) - 0.1; bgd("mustard"); circ(880, 720, 74, WH); put("road", 0, 0); [96, 984].forEach((q) => put("pillar", q, 1770, { s: 1.1 })); [40, 1040].forEach((q) => { ell(q, 1772, 100, 40, GR); });
      const walk = (fr) => clip(() => { g.beginPath(); g.rect(fr ? 498 : -100, 1200, fr ? 700 : 598, 700); }, () => { const f = Math.floor(T * 7) % 2; line([[x - 96 * 1.5, 1790 - 130], [x - 150 * 1.5, 1790 - 210], [x - 130 * 1.5 + 12 * Math.sin(T * 9), 1790 - 300]], "#fbf4e4", 38); line([[x - 96 * 1.5, 1790 - 130], [x - 150 * 1.5, 1790 - 210], [x - 130 * 1.5 + 12 * Math.sin(T * 9), 1790 - 300]], CAT, 26); at2(x, 1790 - f * 6, () => { put("catw" + f, 0, 0); [74, 110].forEach((q) => eye(q, -130, 15, [0.5, 0], { lid: 0.46, sk: CAT })); mouth(92, -94, 18, 0, 1); }, { s: 1.5 }); });
      if (!sit) walk(0); put("gate", 540, 1770, { s: 1.12, r: sad ? 0.012 * Math.sin(T * 22) : 0 }); [-92, 92].forEach((q) => eye(540 + q, 992, 54, sit ? [0.7, 0.9] : [lerp(-0.9, 0.9, k), 0.9], { lid: sad ? 0.3 : blink(T, 0.2), sk: WH })); if (sad) [-1, 1].forEach((d) => brow(540 + d * 92, 912, 88, d * 0.34)); mouth(540, 1088, 74, 0, sad ? -1.3 : 0.4); if (sad) { const q = mod(T * 1.4, 1); at2(676, 1050 + 150 * q, () => shape("M0 -30C22 0 22 20 0 22C-22 20 -22 0 0 -30Z", "#5bb5d6"), { a: 1 - q * q }); }
      if (!sit) walk(1); else kitty(T, 800, 1800, 1.6, { look: [-0.2, 0.2] }); if (sad) put("tick", 850, 900, { s: 1.35 * drop(t, A("vo04", 9) - 0.1), r: -0.05 });
      heads(t, [["d1", A("vo04", 5), 99, -0.014], ["bye", A("vo04", 9), 99, 0.012]]);
    } },
    { at: A("vo05", 0) - 0.34, from: "l", jolt: [A("vo05", 6)], draw: (t) => { // the roof
      const T = on2(t), a = A("vo05", 1) - 0.05, u = pr(t, a, 0.3, E.out), f = pr(t, A("vo05", 2) + 0.16, 0.5, E.in), s = pr(t, A("vo05", 4) - 0.1, 0.42, E.out), off = f >= 1; bgd("blue"); cloud(200, 760, 0.9); cloud(860, 900, 0.7); put("grass", 0, 0); const up = T > A("vo05", 4);
      semi(T, 540, 1850, 1.12, { roof: off ? 0 : { x: -1150 * f, y: -120 * u - 320 * f, r: -0.9 * f }, cat: !off, catLook: [0, 0.3], look: up ? [0, -0.95] : u > 0.5 ? [0.95, -0.2] : [0, -0.8], lookR: up ? [0, -0.95] : u > 0.5 ? [-0.95, -0.2] : [0, -0.8], o: up ? 0.25 : u > 0.5 ? 0.4 : 0, arms: f < 0.12 ? () => [-1, 1].forEach((d) => arm(d * 296, -260, d * 312, -480 - 118 * u, d < 0 ? C.must : C.teal, d * -40)) : null });
      if (s > 0) at2(1500 * (1 - s), 0, () => { [-1, 1].forEach((d, i) => { const st = 26 * Math.max(0, Math.sin(T * 7 + i * Math.PI)), x = 506 + d * 88; shape(`M${x - 58} 350H${x + 62}V${950 - st}H${x - 58}Z`, "#fbf4e4"); for (let j = 0; j < 4; j++) rect(x - 48 + j * 28, 350, 13, 594 - st, C.red); put("slip", x + 6, 1040 - st, { s: 1.12 }); }); put("floor", 540, 1076); });
      heads(t, [["e1", A("vo05", 0), 99, -0.014], ["bye", A("vo05", 3), 99, 0.012]]);
    } },
    { at: A("vo06", 0) - 0.34, from: "b", draw: (t) => { // the garden, and its management
      const T = on2(t), k = pr(t, A("vo06", 0) - 0.1, 2.5, E.lin), x = lerp(120, 330, k), R0 = lerp(0.62, 0.98, k), wv = T > A("vo06", 3) - 0.1; bgd("sky"); circ(900, 740, 84, "#f4c65a"); cloud(250, 860, 0.8); pic("tree0", 480, 1736, 420); pic("tree1", 950, 1730, 500); put("wood", 0, 0);
      clip(() => { g.beginPath(); g.rect(x, 1500, 1200, 500); }, () => { put("turf", x - 40, 1752); }); [430, 560, 905, 1040].forEach((q, i) => { if (q > x + 60) put("flo" + (i % 3), q, 1730, { s: 1.1, r: 0.07 * Math.sin(T * 3 + i) }); });
      put("office", 830, 1734, { s: 1.32 }); put("ofs", 830, 1366, { r: -0.02 }); at2(916, 1552, () => { const h = wv ? 10 * Math.sin(T * 9) : 0; [-13, 15].forEach((e) => { line([[e * 0.6, 24], [e, -12 + h * 0.3 * (e < 0 ? 1 : -1)]], "#ecd2a0", 9); eye(e, -14 + h * 0.3 * (e < 0 ? 1 : -1), 12, [-0.4, 0]); }); });
      const sn = (n, X, Y, s, p, bc) => at2(X, Y, () => { const h = 9 * Math.sin(T * 6 + p); if (wv) arm(88, -60, 130, -112 - 26 * Math.sin(T * 13 + p), C.navy, 14, 15); [[52, h], [92, -h]].forEach(([e, q]) => { line([[e < 60 ? 58 : 82, -132], [e, -178 + q]], "#ecd2a0", 12); eye(e, -186 + q, 20, [-0.5, 0], { sk: "#ecd2a0", lid: blink(T, p) }); }); put(n, 0, 0); mouth(78, -108, 24, 0, 1.4); if (bc) put("brf", 22, -2, { s: 1.1 }); }, { s }); sn("sn0", 632, 1790, 1.24, 0.2, 1); sn("sn1", 876, 1836, 1.2, 1.4, 1);
      put("roll", x, 1748 - 164 * R0 + 10, { s: R0, r: k * 5 }); semi(T, x - 330, 1810, 0.72, { roof: 0, look: [0.7, 0.2], step: T * 2, r: 0.05, brows: 0.2, m: 0.3, arms: () => arm(296, -230, 400, -210, C.teal, 20) }); { const f = Math.floor(T * 8) % 2; at2(x, 1762 - 328 * R0 - f * 5, () => { line([[-92, -80], [-140, -130], [-120 + 10 * Math.sin(T * 9), -190]], "#fbf4e4", 28); line([[-92, -80], [-140, -130], [-120 + 10 * Math.sin(T * 9), -190]], CAT, 18); put("catw" + f, 0, 0); [74, 110].forEach((q) => eye(q, -130, 15, [0.3, 0], { lid: 0.46, sk: CAT })); mouth(92, -94, 18, 0, 1); }, { sx: -1.05, sy: 1.05, r: 0.05 * Math.sin(T * 7) }); }
      heads(t, [["f1", A("vo06", 0), 99, -0.014], ["bye", A("vo06", 5), 99, 0.012]]);
    } },
    { at: A("vo07", 0) - 0.34, from: "r", jolt: [A("vo07", 3)], draw: (t) => { // the last box
      const T = on2(t), n = A("vo07", 3) - 0.04, b = T > n, k = pr(t, A("vo07", 1), 0.6, E.io), f = pr(t, n, 0.55, E.lin), sh = b && T < n + 0.85 ? 16 * Math.sin(T * 38) : 0; bgd("teal"); put("wood", 0, 0); at2(560, 662, () => { put("list2", 0, 0); for (let i = 0; i < 3; i++) put("tick", -236, 82 + i * 122, { s: 0.86 }); }, { r: 0.012, s: 0.88 });
      semi(T, 540 + sh, 1870, 1.06, { roof: 0, look: b ? [0.9, 0.1] : [0, -0.95], lookR: b ? [-0.9, 0.1] : [0, -0.95], o: b ? 0.6 : 0.2, brows: b ? -0.3 : null, arms: b ? () => { arm(-40, -196, 280, -206, C.must, 16, 34); arm(40, -128, -280, -150, C.teal, 16, 34); } : null });
      if (!b) put("pencil", lerp(900, 362, k), lerp(760, 1056, k) - 10 * Math.abs(Math.sin(T * 9)), { r: 0.6, s: 1.05 }); else { put("pena", 362 - 330 * f, 1056 - 500 * f + 1300 * f * f, { r: 0.6 - 5 * f, s: 1.05 }); put("penb", 470 + 520 * f, 900 - 700 * f + 1500 * f * f, { r: 0.6 + 6 * f, s: 1.05 }); }
      heads(t, [["g1", A("vo07", 1), 99, -0.012], ["g2", A("vo07", 6), 99, 0.014]]);
    } },
    { at: A("vo07", 8) - 0.3, from: "l", jolt: [A("vo07", 16)], draw: (t) => { // one heart, two halves
      const T = on2(t), k = pr(t, A("vo07", 8) - 0.1, 0.5, E.back), b = 1 + 0.05 * Math.abs(Math.sin(T * 6)); bgd("red"); at2(540, 850, () => { put("heartl", -300 * (1 - k), 0); put("heartr", 300 * (1 - k), 0); if (k > 0.98) for (let i = 0; i < 7; i++) rect(-5, -88 + i * 45, 10, 28, WH, 4); }, { s: 1.12 * b });
      semi(T, 540, 2010, 1.52, { roof: 0, lid: T > A("vo07", 12) ? 1 : 0, look: [0.8, 0.1], lookR: [-0.8, 0.1], m: 1.6, r: 0.02 * Math.sin(T * 4), arms: () => { arm(-40, -196, 280, -206, C.must, 16, 34); arm(40, -128, -280, -150, C.teal, 16, 34); } });
      heads(t, [["g1", -1, 99, -0.012], ["g2", -1, 99, 0.014]]);
    } },
    { at: A("vo08", 0) - 0.34, from: "t", draw: (t) => { // the other way
      const T = on2(t), d = A("vo08", 7) - 0.1; const z = 1 + 0.035 * (t - A("vo08", 0)); at2(540, 930, () => { g.translate(-540, -930); corridor(t, A("vo08", 5), 0.2); }, { s: Math.max(1, z) }); tiptoe(T, lerp(2160, 1880, pr(t, A("vo08", 0) - 0.1, 1.2, E.out)));
      heads(t, [["h1", A("vo08", 9), 99, -0.014], ["h2", A("vo08", 12), 99, 0.012]]);
    } },
    { at: A("vo09", 0) - 0.3, from: "none", jolt: [A("vo09", 6)], draw: (t) => { // folded up; the tower unfolds; one wing under the lens
      const T = on2(t), k = pr(t, A("vo09", 0) - 0.3, 0.42, E.io), f = pr(t, A("vo09", 0) + 0.12, 0.42, E.in), a = A("vo09", 1) - 0.1, l = A("vo09", 6) - 0.15; bgd("sky"); cloud(160, 1010, 0.8); cloud(930, 800, 0.9); put("grass", 0, 0); pic("tree1", 90, 1790, 230); pic("tree0", 520, 1800, 200);
      for (let i = 0; i < 4; i++) { const q = pr(t, a + i * 0.13, 0.3, E.back); if (q <= 0) break; const b = BOX.tw, sy = Math.max(0.04, q), y1 = 1770 - i * 250 * 1.06; at2(290, y1, () => clip(() => { g.beginPath(); g.rect(-300, -250 - (i === 3 ? 60 : 0), 600, 250 + (i ? 1 : 40) + (i === 3 ? 60 : 0)); }, () => g.drawImage(b.c, b.x, b.y + i * 250, b.w, b.h)), { sx: 1.06, sy: 1.06 * sy }); if (q < 1) break; }
      if (T <= l) semi(T, 790, 1870, 0.74, { roof: 0, look: [-0.8, -0.8], lookR: [-0.9, -0.7], o: T > a ? 0.35 : 0 }); if (T > l) { at2(700, 1450, () => { clip(() => { g.beginPath(); g.arc(0, 0, 232, 0, TAU); }, () => { rect(-260, -260, 520, 520, "#efe4cb"); rect(-260, 150, 520, 200, "#cdbf9d"); semi(T, 0, 158, 0.66, { roof: 0, legs: 0, look: [0.5, 0], lookR: [-0.5, 0], m: 1.5, o: 0 }); rect(-260, -196, 520, 26, WH); }); put("lens", 0, 0); }, { s: 1.16 * drop(t, l), r: 0 }); put("wg", 700, 1790, { s: drop(t, A("vo09", 10) - 0.1), r: -0.02 }); arrow(380, 1010, 520, 1200, pr(t, l, 0.3), C.red, 13, -0.25); }
      if (f < 1) { if (!CORR) { CORR = mk(W, H); on(CORR, () => { const s = 1 + 0.035 * (A("vo09", 0) - A("vo08", 0)); at2(540, 930, () => { g.translate(-540, -930); corridor(A("vo08", 16) + 0.3, 0, 0); }, { s }); tiptoe(A("vo09", 0) - 0.31, 1880); }); } const n = 10, w = W / n, c = Math.max(0.2, Math.cos(k * 1.5)), x0 = 540 - (W * c) / 2; at2(540 + 1300 * f, 960 - 900 * f, () => { for (let i = 0; i < n; i++) { const X = x0 - 540 + i * w * c, y = (i % 2 ? 1 : -1) * 54 * k; g.drawImage(CORR, i * w, 0, w, H, X, -960 + y, w * c + 1, H); rect(X, -960 + y, w * c + 1, H, i % 2 ? `rgba(20,12,8,${0.42 * k})` : `rgba(255,250,235,${0.16 * k})`); } }, { s: 1 - 0.55 * f, r: 2.4 * f }); }
      heads(t, [["i1", A("vo09", 0) + 0.2, 99, -0.01], ["i2", A("vo09", 6) - 0.05, 99, 0.01]]);
    } },
    { at: A("vo09", 11) - 0.24, from: "r", jolt: [A("vo09", 17)], draw: (t) => { // the lift says yes
      const T = on2(t), y = A("vo09", 16) - 0.1, yes = T > y, k = pr(t, A("vo09", 11), 0.7, E.io); bgd("leaf"); if (yes) for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + T * 0.3; poly([[540, 830], [540 + Math.cos(a) * 1500, 830 + Math.sin(a) * 1500], [540 + Math.cos(a + 0.24) * 1500, 830 + Math.sin(a + 0.24) * 1500]], "rgba(251,246,234,.2)"); } put("wood", 0, 0);
      lift(T, 540, 1800, 1.22, { op: 1, say: yes ? "yes" : "up", look: yes ? [0, 0.3] : [0, 0.8], lid: yes && T < y + 0.5 ? 1 : null, inside: k >= 1 ? () => semi(T, 0, -6 - (yes ? 14 * Math.abs(Math.sin(T * 9)) : 0), 0.58, { roof: 0, look: [0, -0.9], lookR: [0, -0.9], m: 1.5, o: yes ? 0.6 : 0, arms: yes ? () => { arm(-296, -250, -290, -470, C.must, 30); arm(296, -250, 290, -470, C.teal, -30); } : () => put("case", -240, 0, {}) }) : null });
      if (k < 1) semi(T, 540, lerp(1960, 1793, k), lerp(1.15, 0.71, k), { roof: 0, look: [0, -0.9], lookR: [0, -0.9], step: T * 3, arms: () => put("case", -250, 4) });
      heads(t, [["i1", -1, 99, -0.01], ["i2", -1, 99, 0.01]]);
    } },
    { at: A("vo10", 0) - 0.3, from: "none", jolt: [], draw: (t) => { // ding
      const T = on2(t), o = pr(t, A("vo10", 0) + 0.02, 0.55, E.io), c = A("vo10", 2) - 0.1; bgd("sky"); circ(800, 900, 150, "#f4c65a"); cloud(210, 800, 1); cloud(960, 1120, 0.6);
      [[0, 1330, 150], [130, 1220, 130], [250, 1380, 140], [380, 1270, 120], [490, 1410, 130], [610, 1240, 150], [750, 1360, 130], [870, 1290, 140], [1000, 1390, 140]].forEach(([x, y, w], i) => { rect(x, y, w, 700, ["#4c84cc", "#5fa8a0", "#7fa9de"][i % 3]); for (let j = 0; j < 7; j++) for (let l = 0; l < 3; l++) rect(x + 16 + l * (w / 3.2), y + 22 + j * 46, 22, 26, (i + j * 2 + l) % 4 ? "rgba(251,246,234,.5)" : "#f4c65a"); });
      poly([[-20, 1610], [1100, 1610], [1100, 1960], [-20, 1960]], "#c99a62"); for (let i = 0; i < 9; i++) line([[540 + (i - 4) * 150, 1610], [540 + (i - 4) * 250, 1960]], "rgba(120,74,36,.35)", 6); rect(-20, 1586, 1120, 30, WH, 4); ell(560, 1770, 330, 76, C.red); ell(560, 1766, 290, 60, "#f0a08c"); pic("pot", 960, 1740, 210);
      at2(560, 1786, () => { line([[118, -40], [190, -30], [236, -64 + 16 * Math.sin(T * 3)]], "#fbf4e4", 28); line([[118, -40], [190, -30], [236, -64 + 16 * Math.sin(T * 3)]], CAT, 18); put("catb", 0, 0); [-140, -104].forEach((q) => { g.beginPath(); g.arc(q, -38, 10, Math.PI + 0.2, -0.2); g.strokeStyle = WH; g.lineWidth = 6; g.lineCap = "round"; g.stroke(); }); g.beginPath(); g.arc(-122, -72, 11, Math.PI + 0.2, -0.2); g.strokeStyle = C.ink; g.lineWidth = 5; g.stroke(); }, { s: 1.75, sy: 1.75 * (1 + 0.02 * Math.sin(T * 4)) });
      if (T > c + 0.3) semi(T, lerp(-420, 60, pr(t, c + 0.3, 0.35, E.back)), 1960, 0.86, { roof: 0, look: [0.9, 0.3], lookR: [0.9, 0.3], o: 0.5, r: 0.07 });
      [-1, 1].forEach((d) => at2(540 + d * (270 + 560 * o), 0, () => { rect(-270, -20, 540, 1960, "#c9c3b4"); for (let i = 0; i < 4; i++) rect(-200 + i * 130, 0, 9, 1920, "rgba(90,88,84,.26)"); rect(d < 0 ? 256 : -270, -20, 14, 1960, "#8d8f94"); }));
      heads(t, [["j1", A("vo10", 0) - 0.02, 99, -0.03]]);
    } },
    { at: A("vo11", 0) - 0.34, from: "b", draw: (t) => { // still being built
      const T = on2(t); bgd("mustard"); cloud(180, 900, 0.8); put("road", 0, 0); const sw = 0.05 * Math.sin(T * 2.4); put("crane", 800, 1780, { s: 1.03 }); at2(530, 770, () => { line([[0, 0], [0, 120]], C.ink, 7); rect(-60, 120, 120, 46, C.red, 5); }, { r: sw }); put("build", 560, 1780, { s: 1.12 });
      semi(T, 250, 1880, 0.66, { roof: 0, hat: 1, look: [0.6, -0.9], lookR: [0.4, -0.9], m: 1.3, r: 0.02 * Math.sin(T * 6), arms: () => { arm(296, -230, 360, -330 - 20 * Math.sin(T * 8), C.teal, -20); } }); kitty(T, 900, 1880, 1.15, { look: [-0.4, 0] });
      heads(t, [["k1", A("vo11", 1), 99, -0.014], ["k2", A("vo11", 3), 99, 0.012]]);
    } },
    { at: A("vo11", 6) - 0.28, from: "r", draw: (t) => { // comment, then follow
      const T = on2(t), a = A("vo11", 7) - 0.12, b = A("vo11", 9) - 0.1, c = A("vo11", 12) - 0.12, n = clamp(Math.floor((T - a) / 0.09) + 1, 0, 5); bgd("forest"); put("wood", 0, 0); at2(550, 850, () => { put("bubl", 0, 0, { s: 1.22 }); word("AOSIS".slice(0, n), -6, 66, 200, C.ink, { ls: 8 }); if (n < 5 && Math.floor(T * 6) % 2) rect(290, -100, 12, 170, C.red); }, { s: drop(t, A("vo11", 6) - 0.1), r: -0.02 });
      if (T > b) [0, 1, 2].forEach((i) => { const q = pr(t, b + i * 0.1, 0.35, E.back); if (q > 0) at2(575 + (i - 1) * 290 * q, 1520 + 26 * Math.abs(i - 1), () => put("lay" + i, 0, 0), { r: (i - 1) * 0.12 * q, s: 0.84 }); });
      { const q = pr(t, b, 0.35, E.io); semi(T, lerp(470, 230, q), 1900, lerp(1, 0.52, q), { roof: 0, look: [0.8, -0.5], lookR: [0.8, -0.5], m: 1.3 }); } if (T > b + 0.4) at2(720, 1846, () => { put("catb", 0, 0); [-140, -104].forEach((q) => { g.beginPath(); g.arc(q, -38, 10, Math.PI + 0.2, -0.2); g.strokeStyle = WH; g.lineWidth = 6; g.lineCap = "round"; g.stroke(); }); }, { s: 1.15 * drop(t, b + 0.4) });
      heads(t, T < c ? [["l1", A("vo11", 6), 99, -0.014], ["l2", a, 99, 0.012]] : [["z1", c, 99, -0.014], ["z2", A("vo11", 14) - 0.05, 99, 0.012]]);
    } },
    { at: F - 1.55, from: "l", draw: (t) => { hook(t - F); heads(t, [["a1", F - 0.75, 99, -0.014], ["a2", F - 0.5, 99, 0.012]]); } },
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
