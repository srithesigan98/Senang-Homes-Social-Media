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
  // ==================== This house has 300 legs ====================
  // A wooden house out for a walk -> under it, the neighbours -> Perak, 2018, no lorry -> stilts on stones, not stuck -> empty the cupboard, tie on poles, satu dua tiga -> paid in sweet porridge and coffee -> a condo that won't walk, a wall that can -> one wall moves, the other holds up the neighbours -> the house walks on, loops.
  const PICS = ["truck", "mum", "boy", "girl", "hatside", "noodles", "pot", "cook", "clock", "steam", "lamp", "sofa", "tenant", "agent", "agent_oops", "nbdrill", "nbsing", "tree0", "rays", "honk", "sack", "oil"];
  const PAPERS = ["red", "kraft", "teal", "mustard", "sky", "forest", "blue", "ink", "leaf", "cream", "navy"];
  const A = (v, i, d = 0) => at(v, i) + d;
  const WH = "#fbf6ea", WD = "#c68a4c", WDS = "#8a5a2c", SKS = ["#c98a5c", "#8a5a38", "#e2ad84", "#a86e44"];
  const TRO = ["#23365c", C.teal, "#7a3b2a", "#3b3f49", C.leaf, "#8b6239"], TOP = [C.must, C.teal, "#f0a08a", C.blue, C.leaf, "#b8587a"];

  function props() {
    cut("house", [-480, -760, 480, 16], () => {
      rect(-400, -410, 800, 390, WD); for (let i = 0; i < 20; i++) rect(-400 + i * 40, -410, 4, 390, "rgba(90,50,15,.4)"); rect(-440, -34, 880, 44, WDS); for (let i = 0; i < 9; i++) rect(-420 + i * 98, -20, 60, 5, "#6b4420");
      [-1, 1].forEach((q) => { const x = q * 232; rect(x - 82, -346, 164, 196, WH); rect(x - 70, -334, 140, 172, "#4a2f21"); rect(x - 138, -346, 52, 196, C.teal); rect(x + 86, -346, 52, 196, C.teal); for (let k = 0; k < 9; k++) { rect(x - 132, -336 + k * 21, 40, 6, C.tealS); rect(x + 92, -336 + k * 21, 40, 6, C.tealS); } });
      rect(-78, -330, 156, 300, WH); rect(-66, -318, 132, 288, "#a9632f"); rect(-3, -318, 6, 288, "#7a4522");
      poly([[-476, -384], [0, -756], [476, -384], [420, -384], [0, -690], [-420, -384]], "#a9432a"); poly([[-404, -388], [0, -682], [404, -388]], C.must); for (let i = 0; i < 13; i++) { const a = Math.PI * (0.05 + i * 0.075); line([[0, -390], [-Math.cos(a) * 400, -390 - Math.sin(a) * 292 * (1 - 0.0 * Math.abs(Math.cos(a)))]], C.mustS, 7); } circ(0, -392, 62, C.red);
      g.save(); g.globalCompositeOperation = "destination-out"; poly([[-600, -800], [-600, -300], [-476, -396], [0, -768], [476, -396], [600, -300], [600, -800]], "#000"); g.restore();
      rect(-440, -402, 880, 22, WH); for (let i = 0; i < 22; i++) circ(-420 + i * 40, -380, 15, WH); poly([[-22, -760], [0, -724], [22, -760], [12, -700], [-12, -700]], WH);
    }, { dots: 0.28, vol: 0.32, ss: 1.2, edge: 9 });
    for (let k = 0; k < 6; k++) cut("leg" + k, [-30, -8, 62, 310], () => { rect(-24, -6, 48, 196, TRO[k], 8); rect(-16, 184, 32, 96, SKS[k % 4]); shape("M-18 270H20C24 286 54 284 56 304H-20Z", SKS[k % 4]); rect(-22, 296, 80, 11, [C.red, C.ink, C.blue][k % 3], 5); line([[14, 274], [26, 296]], [C.red, C.ink, C.blue][k % 3], 7); }, { edge: 5, dots: 0.3, vol: 0.4 });
    cut("palm", [-250, -900, 250, 10], () => { shape("M-22 6C-6 -260 -30 -500 14 -690L44 -684C16 -480 34 -240 22 6Z", "#7a4a25"); for (let i = 0; i < 12; i++) rect(-24 + i * 1.5, -60 - i * 52, 48, 7, "#5d3518"); for (let i = 0; i < 9; i++) at2(28, -700, () => { shape("M0 -12C90 -76 180 -40 232 46C160 10 80 10 0 14Z", i % 2 ? C.leafS : C.leaf); }, { r: -Math.PI * 1.12 + i * 0.4, sx: 0.98 }); [-14, 18, 46].forEach((x) => circ(x + 6, -676, 22, "#8a5a2c")); }, { dots: 0.3, ss: 0.9 });
    cut("hen", [-90, -120, 100, 10], () => { shape("M-80 -90C-60 -60 -30 -66 0 -70C10 -110 60 -120 66 -78C70 -30 30 -6 -10 -8C-60 -10 -84 -40 -80 -90Z", WH); circ(46, -84, 26, WH); shape("M30 -108C36 -124 44 -112 48 -122C56 -112 62 -116 64 -100Z", C.red); poly([[70, -88], [94, -78], [70, -70]], C.must); shape("M-40 -52C-20 -30 10 -30 20 -54Z", "#e4d6b8"); }, { edge: 5 });
    // the neighbours: a body, a head
    for (let k = 0; k < 6; k++) { cut("vb" + k, [-100, -330, 100, 6], () => { shape("M-58 -316C-92 -306 -96 -250 -92 -190L-84 0H84L92 -190C96 -250 92 -306 58 -316Z", TOP[k]); if (k % 2) { for (let j = 0; j < 7; j++) circ(-54 + (j % 3) * 54, -240 + Math.floor(j / 3) * 74, 11, WH); } else { rect(-5, -300, 10, 150, WH); rect(-84, -70, 168, 74, TRO[(k + 2) % 6]); } }, { edge: 6 });
      cut("vh" + k, [-92, -120, 92, 100], () => { const s = SKS[k % 4]; if (k === 1 || k === 4) { shape("M-86 96C-100 -40 -84 -112 0 -112C84 -112 100 -40 86 96Z", ["", "#f0a08a", "", "", C.must][k]); ell(0, -4, 58, 72, s); } else { ell(-70, 0, 15, 20, s); ell(70, 0, 15, 20, s); shape("M-68 -40C-68 -96 68 -96 68 -40V20C68 66 36 88 0 88C-36 88 -68 66 -68 20Z", s); if (k === 0 || k === 5) shape("M-72 -34L-64 -114H64L72 -34C40 -52 -40 -52 -72 -34Z", "#1d2023"); else shape("M-74 -22C-82 -110 82 -110 74 -22C56 -60 -50 -66 -74 -22Z", "#2b211c"); } }, { edge: 6 }); }
    cut("bam", [-600, -26, 600, 26], () => { rect(-598, -20, 1196, 40, "#d6a33d", 10); for (let i = 0; i < 9; i++) rect(-540 + i * 135, -24, 12, 48, "#a97a1c", 4); rect(-598, -14, 1196, 7, "#edc774"); }, { dots: 0.25, ss: 1.1 });
    cut("knot", [-44, -60, 44, 60], () => { line([[-30, -46], [30, 46]], "#e8cf9c", 20); line([[30, -46], [-30, 46]], "#e8cf9c", 20); circ(0, 0, 17, "#c9a968"); }, { edge: 5, dots: 0.2 });
    cut("stilt", [-30, -8, 30, 330], () => { rect(-24, -6, 48, 330, WDS, 4); rect(-10, 10, 6, 290, "#6b4420"); }, { edge: 6 });
    cut("stone", [-66, -40, 66, 40], () => shape("M-60 34C-66 0 -46 -30 0 -32C46 -34 64 -4 60 34Z", "#b9b2a4"), { edge: 6 });
    // the cupboard
    cut("cupb", [-230, -620, 230, 10], () => { rect(-220, -600, 440, 606, "#a9632f"); rect(-200, -576, 400, 548, "#3b2718"); [-400, -220].forEach((y) => rect(-200, y, 400, 16, "#c68a4c")); rect(-230, -616, 460, 26, WDS); }, { ss: 1.2 });
    cut("cdoor", [-4, -580, 200, 4], () => { rect(0, -576, 196, 576, "#c68a4c"); rect(22, -550, 152, 230, "#a9632f"); rect(22, -290, 152, 260, "#a9632f"); circ(170, -300, 11, C.must); }, { edge: 5 });
    [["shirt", C.teal], ["shirtb", C.red]].forEach(([n, c]) => cut(n, [-90, -90, 90, 90], () => shape("M-34 -80C-20 -62 20 -62 34 -80L84 -50L62 -8L44 -20V82H-44V-20L-62 -8L-84 -50Z", c), { edge: 5 }));
    // the pay
    cut("bowl", [-250, -190, 250, 160], () => { ell(0, -80, 236, 66, WH); ell(0, -80, 208, 50, "#8a5a2c"); [[-110, -88], [-30, -100], [60, -92], [130, -80], [-70, -66], [20, -64], [90, -60]].forEach(([x, y], i) => ell(x, y, 26, 14, i % 2 ? "#5d2f1c" : "#3b1d12")); shape("M-120 -96C-40 -120 60 -50 150 -84C90 -40 -30 -40 -120 -96Z", "rgba(255,248,232,.9)"); shape("M-236 -74C-230 60 -130 130 -70 132H70C130 130 230 60 236 -74C190 0 -190 0 -236 -74Z", WH); shape("M-206 0C-120 46 120 46 206 0L190 40C110 80 -110 80 -190 40Z", C.blue); rect(-80, 126, 160, 26, WH, 8); });
    cut("kopi", [-150, -300, 180, 20], () => { shape("M-110 -280H110L90 0H-90Z", "#e9e1d0"); shape("M-100 -210H100L84 -14H-84Z", "#6b3a1c"); shape("M-102 -230H102L100 -196H-100Z", "#c98f55"); g.strokeStyle = "#e9e1d0"; g.lineWidth = 24; g.beginPath(); g.arc(112, -150, 48, -1.35, 1.5); g.stroke(); ell(0, 6, 140, 14, WH); });
    // the condo, and one of its flats
    cut("condo", [-300, -960, 300, 6], () => { rect(-280, -930, 560, 936, "#7d8fb5"); rect(-300, -950, 600, 34, WH); for (let f = 0; f < 6; f++) { rect(-290, -120 - f * 136, 580, 12, WH); if (f !== 4) [-240, -104, 32, 168].forEach((x, i) => { rect(x, -100 - f * 136, 76, 82, WH); rect(x + 7, -93 - f * 136, 62, 68, (f * 3 + i) % 4 ? "#f4c65a" : "#23365c"); }); } }, { dots: 0.28, vol: 0.35, ss: 1.2 });
    cut("thin", [-54, -640, 54, 6], () => { rect(-44, -636, 88, 640, "#f3e4c0"); for (let i = 0; i < 6; i++) rect(-44, -560 + i * 100, 88, 4, "rgba(120,90,40,.3)"); }, { dots: 0.3 });
    cut("thick", [-124, -640, 124, 6], () => { rect(-114, -636, 228, 640, "#8d8f94"); for (let i = 0; i < 22; i++) circ(-100 + rnd(i) * 200, -610 + rnd(i * 3) * 590, 6 + 9 * rnd(i * 7), "rgba(60,62,68,.35)"); [-80, 80].forEach((x) => rect(x - 5, -636, 10, 640, "rgba(60,62,68,.35)")); }, { dots: 0.35, vol: 0.45 });
    cut("slab", [-640, -40, 640, 40], () => { rect(-630, -34, 1260, 68, "#b9b2a4"); rect(-630, -34, 1260, 12, WH); }, { dots: 0.3, ss: 1.1 });
    cut("shoeB", [-30, -30, 70, 14], () => { shape("M-26 12V-28H22C24 -6 66 -12 66 12Z", C.ink); }, { edge: 5, vol: 0.3 });
    cut("dropS", [-20, -32, 20, 22], () => shape("M0 -31C6 -17 20 -7 20 4A20 19 0 0 1 -20 4C-20 -7 -6 -17 0 -31Z", C.blue), { edge: 5, vol: 0.4 });
    sheet("ground", "kraft", rag(-60, 1690, 1140, 2040, 3)); sheet("grass", "leaf", rag(-60, 1660, 1140, 2040, 4)); sheet("floor", "ink", rag(-60, 1690, 1140, 2040, 8)); sheet("cloth", "red", rag(-60, 1450, 1140, 2040, 6)); sheet("hill", "forest", rag(-700, -40, 700, 700, 9, 16, 90));
    label("a1", "THIS HOUSE HAS", 128, "cream"); label("a2", "300 LEGS.", 190, "mustard");
    label("b1", "LOOK UNDER IT.", 136, "cream"); label("b2", "NEIGHBOURS!", 150, "red", C.cream);
    label("c1", "PERAK, 2018", 146, "mustard"); label("c2", "NO LORRY.", 160, "red", C.cream);
    label("d1", "THE TRICK: STILTS.", 118, "cream"); label("d2", "NOT STUCK DOWN.", 124, "red", C.cream);
    label("e1", "EMPTY IT.", 160, "cream"); label("e2", "TIE ON POLES.", 144, "mustard"); label("n1", "SATU!", 210, "cream"); label("n2", "DUA!", 210, "mustard"); label("n3", "TIGA!", 230, "red", C.cream);
    label("f1", "ANGKAT RUMAH", 134, "cream"); label("f2", "= LIFT HOUSE", 134, "ink", C.cream); label("f3", "THE PAY?", 170, "ink", C.cream); label("f4", "PORRIDGE + COFFEE.", 110, "cream");
    label("g1", "NOW YOUR CONDO.", 126, "cream"); label("g2", "IT WON'T WALK.", 138, "red", C.cream); label("g3", "BUT SOME WALLS CAN.", 108, "mustard");
    label("h1", "WHICH WALLS MOVE?", 116, "cream"); label("h2", "WHICH HOLD UP", 126, "ink", C.cream); label("h3", "THE NEIGHBOURS?", 122, "red", C.cream); label("yes", "CAN MOVE", 58, "teal", C.cream, { al: 0.5 }); label("no", "DON'T TOUCH", 58, "red", C.cream, { al: 0.5 });
    label("z1", "FOLLOW", 132, "ink", C.cream); label("z2", "SENANGHOMES", 132, "red", C.cream); label("z3", "for more information like this", 66, "cream", C.ink, { f: "CaveatBrush" });
  }

  // the house: x, y is its floor
  function house(x, y, t, o = {}) { at2(x, y, () => { put("house", 0, 0); [-232, 232].forEach((q) => eye(q, -248, 62, o.look || [0.5, 0.1], { lid: Math.max(o.lid || 0, blink(t, o.bl ?? 0.6)), sk: WDS })); [-1, 1].forEach((q) => line([[q * 170, -366 + (o.brow || 0) * -8], [q * 292, -366 + (o.brow || 0) * 10]], C.ink, 14)); if ((o.open || 0) > 0.06) mouth(0, -236, 84, o.open); else mouth(0, -240, 84, 0, o.m ?? 1.3); }, { s: o.s || 1, r: o.r || 0 }); }
  // many legs, three deep; a leg swings from the hip
  function legs(t, x0, x1, y, n, { s = 1.2, walk = 1, sp = 8, seed = 0 } = {}) { const T = on2(t); for (let r = 0; r < 3; r++) for (let i = 0; i < n; i++) { const k = i + r * 5 + seed, x = lerp(x0, x1, (i + 0.5 + (r - 1) * 0.33) / n), a = walk * 0.42 * Math.sin(T * sp + k * 1.9); at2(x, y - 22 + r * 14, () => put("leg" + (k % 6), 0, 0), { r: a, s, sy: s * (1 - 0.05 * Math.abs(a)) }); } }
  // a neighbour: feet at y, hands at hy (above the head), or down
  function nb(k, x, y, s, t, o = {}) { const T = on2(t), b = (o.bob ?? 1) * 7 * Math.sin(T * 7 + k * 1.7); at2(x, y, () => { [-36, 36].forEach((q, i) => put("leg" + ((k + 1) % 6), q, -330 + b, { r: (o.walk || 0) * 0.3 * Math.sin(T * 8 + i * 3.1 + k), s: 1.06 })); const hy = o.up ? (o.hy - y) / s : 0; const arm = (q) => { const p = o.up ? limb(q * 78, -560 + b, q * 92, hy, q * 26) : limb(q * 80, -560 + b, q * 130, -330 + b, -q * 26); strip(p, TOP[k], 42); circ(...p[2], 26, WH); circ(...p[2], 21, SKS[k % 4]); }; if (!o.up) { arm(-1); arm(1); } put("vb" + k, 0, -286 + b); at2(0, -690 + b, () => { put("vh" + k, 0, 0); if (k === 2) pic("hatside", 0, -40, 250); [-1, 1].forEach((q) => eye(q * 27, -8, 20, o.look || [0, -0.6], { lid: blink(t, k * 0.9), sk: SKS[k % 4] })); if (o.open) mouth(0, 46, 34, o.open); else mouth(0, 44, 34, 0, o.m ?? 1.2); }, { r: 0.05 * Math.sin(T * 7 + k), s: 1.1 }); if (o.up) { arm(-1); arm(1); } }, { s }); }

  function hook(u, t) {
    const T = on2(u), sc = 190 * u; bgd("red"); circ(860, 820, 118, "#fbf4e4"); circ(860, 820, 106, C.must);
    for (let k = 0; k < 3; k++) put("palm", mod(k * 560 - sc * 0.6, 1680) - 240, 1720, { s: 1.05, r: 0.03 * Math.sin(T * 2 + k) }); put("ground", 0, 0); for (let k = 0; k < 9; k++) { const x = mod(k * 160 - sc * 1.3, 1440) - 160; rect(x, 1826 + (k % 3) * 26, 52, 9, "rgba(60,30,8,.45)", 4); }
    const b = 14 * Math.sin(T * 16), r = 0.022 * Math.sin(T * 8); legs(u, 160, 920, 1330, 9, { sp: 8.5 }); house(540, 1348 + b, u, { r, look: [0.75, 0.05], open: u >= 0 && t > A("vo01", 8) && t < A("vo01", 9) + 0.4 ? 0.8 : 0, m: 1.5 });
    at2(960, 1850 - 26 * Math.abs(Math.sin(T * 11)), () => { [-1, 1].forEach((q) => line([[-6 + q * 12, -8], [-6 + q * 12 + 16 * Math.sin(T * 14 + q), 28]], C.must, 8)); put("hen", 0, 0, { s: 1.1 }); eye(54, -96, 13, [-0.8, 0]); }, { r: 0.06 * Math.sin(T * 11) });
  }
  const pads = [-380, -190, 0, 190, 380];
  const onStilts = (t, x, y, lift, o = {}) => { pads.forEach((q) => put("stone", x + q, y + 14)); at2(x, y - lift, () => { pads.forEach((q) => put("stilt", q, -330, { sy: 1 })); o.mid && o.mid(); }, { r: o.r || 0 }); house(x, y - 322 - lift, t, o); };

  const SC = [
    { at: 0, draw: (t) => { hook(t, t); heads(t, [["a1", -1, 99, -0.018], ["a2", -1, 99, 0.012]]); } },
    { at: A("vo02", 0) - 0.3, from: "b", jolt: [A("vo02", 8)], draw: (t) => {
      const T = on2(t), b = 9 * Math.sin(T * 14), z = pr(t, A("vo02", 0), 0.5, E.io); bgd("teal"); put("ground", 0, 60); for (let k = 0; k < 9; k++) { const x = mod(k * 160 - 240 * t, 1440) - 160; rect(x, 1860 + (k % 3) * 22, 52, 9, "rgba(60,30,8,.45)", 4); }
      nb(3, 330, 1690, 0.94, t, { up: 1, hy: 800 + b, walk: 1 }); nb(5, 740, 1690, 0.94, t, { up: 1, hy: 800 + b, walk: 1 });
      house(540, 812 + b, t, { s: 1.3, look: [0, 1], bl: 2 }); put("bam", 540, 836 + b);
      const F3 = T > A("vo02", 3); [[0, 140], [1, 400], [2, 670], [4, 935]].forEach(([k, x], i) => nb(k, x, 1810, 1.12, t, { up: 1, hy: 842 + b, walk: 1, look: F3 ? [0, 0.1] : [0, -0.8], open: T > A("vo02", 5) + i * 0.12 && T < A("vo02", 5) + i * 0.12 + 0.6 ? 0.8 : 0 }));
      heads(t, [["b1", A("vo02", 0), A("vo02", 5), -0.018]]); heads(t, [["b2", A("vo02", 5) - 0.05, 99, 0.012]]);
    } },
    { at: A("vo03", 0) - 0.32, from: "r", jolt: [A("vo03", 12)], draw: (t) => {
      const T = on2(t), k = A("vo03", 8), n = A("vo03", 12) - 0.02, go = pr(t, k - 0.1, 0.7, E.out), back = pr(t, n + 0.25, 0.6, E.in); bgd("sky"); put("palm", 110, 1700, { s: 1.0 }); put("palm", 1010, 1690, { s: 0.86, r: 0.05 }); put("grass", 0, 0);
      at2(0, 0, () => onStilts(t, 500, 1690, 0, { s: 0.98, look: T > k ? [0.9, 0.5] : [0.2 * Math.sin(T * 2), 0.6], m: T > n ? 1.2 : -1.1, brow: -1, r: 0.006 * Math.sin(T * 9) }));
      const x = 1700 - 900 * go + 1200 * back; if (go > 0) { pic("truck", x, 1870 - 4 * Math.abs(Math.sin(T * 14)), 720, { f: -1 }); if (T > k + 0.4 && T < n) pic("honk", x - 380, 1560, 230, { ay: 0.5, r: 0.1 * Math.sin(T * 16) }); }
      if (T > n) { const q = pr(t, n, 0.14), q2 = pr(t, n + 0.1, 0.14); [[[-300, -230], [300, 40], q], [[300, -230], [-300, 40], q2]].forEach(([a, b, u]) => { if (u > 0) { const e = [x + lerp(a[0], b[0], u), 1860 + lerp(a[1], b[1], u)], s0 = [x + a[0], 1860 + a[1]]; line([s0, e], WH, 58); line([s0, e], C.red, 38); } }); }
      heads(t, [["c1", A("vo03", 0), 99, -0.018], ["c2", A("vo03", 9), 99, 0.012]]);
    } },
    { at: A("vo04", 0) - 0.34, from: "l", jolt: [A("vo04", 14)], draw: (t) => {
      const T = on2(t), a = A("vo04", 9), dn = A("vo04", 14) - 0.02, up = pr(T, a, 0.35, E.back) * (1 - pr(T, dn - 0.14, 0.14, E.in)), hv = T > a + 0.3 && T < dn - 0.14 ? 8 * Math.sin(T * 9) : 0; bgd("mustard"); put("palm", 60, 1720, { s: 1.05 }); put("grass", 0, 0);
      onStilts(t, 540, 1740, 130 * up + hv, { look: T > a - 0.2 ? [0, 0.95] : [0.4, 0.5], open: up > 0.5 ? 0.9 : 0, r: up > 0.5 ? 0.012 * Math.sin(T * 8) : 0 });
      const s = A("vo04", 6); pads.forEach((q, i) => { const c = s + i * 0.07; if (T > c && T < a) at2(540 + q, 1440, () => { circ(0, 0, 40, WH); circ(0, 0, 32, C.red); word(String(i + 1), 0, 17, 48, WH); }, { s: drop(t, c) }); });
      if (up > 0.4) pads.forEach((q, i) => { if (i % 2 === 0) { line([[540 + q - 46, 1690], [540 + q + 46, 1690]], C.red, 10); } });
      heads(t, [["d1", A("vo04", 0), 99, -0.018], ["d2", A("vo04", 9), 99, 0.012]]);
    } },
    { at: A("vo05", 0) - 0.3, from: "r", draw: (t) => {
      const T = on2(t), a = A("vo05", 1) - 0.1, op = pr(t, a - 0.1, 0.25, E.back); bgd("blue"); put("floor", 0, 0);
      at2(330, 1710, () => { put("cupb", 0, 0, { s: 1.5 }); [0, 1, 2].forEach((i) => { const u = T > a + 0.5; if (!u) circ(-150 + i * 130, -700, 36, [C.red, C.must, C.teal][i]); });
        at2(0, 0, () => { put("cdoor", -200 * 1.5, -28 * 1.5, { sx: 1.5 * (1 - 1.35 * op), sy: 1.5 }); at2(200 * 1.5, -28 * 1.5, () => put("cdoor", 0, 0, { sx: -1.5 * (1 - 1.35 * op), sy: 1.5 })); }); [-1, 1].forEach((q) => eye(q * 90, -960, 52, op > 0.5 ? [0.8, 0.2] : [0, 0], { lid: blink(t, 1.7), sk: WDS })); }, { r: op > 0.5 ? 0.015 * Math.sin(T * 24) : 0 });
      [["shirt", 0], ["cook", 1], ["noodles", 2], ["shirtb", 3], ["pot", 4], ["clock", 5], ["shirt", 6], ["oil", 7], ["sack", 8]].forEach(([n, i]) => { const u = (T - a - i * 0.085) / 0.75; if (u <= 0) return; const v = clamp(u), x = lerp(330, 700 + (i % 3) * 140, v), y0 = 1100 + (i % 3) * 120, y1 = 1720 - Math.floor(i / 3) * 105, y = lerp(y0, y1, v * v) - 420 * Math.sin(v * Math.PI) * (0.7 + 0.3 * rnd(i)); const r = (1 - v) * 7 * (i % 2 ? 1 : -1) + 0.2 * (rnd(i) - 0.5); if (n.startsWith("shirt")) put(n, x, y - 60, { r, s: 1.1 }); else pic(n, x, y - 10, { cook: 210, noodles: 180, pot: 130, clock: 130, oil: 130, sack: 160 }[n], { ay: 1, r }); });
      heads(t, [["e1", A("vo05", 0), 99, -0.02]]);
    } },
    { at: A("vo05", 4) - 0.2, from: "b", jolt: [A("vo05", 11)], draw: (t) => {
      const T = on2(t), n1 = A("vo05", 9), n2 = A("vo05", 10), n3 = A("vo05", 11), up = pr(T, n3, 0.3, E.back), sq = hit(T, n1, 0.3) + hit(T, n2, 0.3), L = 170 * up - 14 * sq; bgd("teal"); put("ground", 0, 0);
      onStilts(t, 540, 1700, L, { look: up > 0.3 ? [0, -0.5] : [0, 0.7], open: up > 0.3 ? 1 : 0, bl: 1.5, mid: () => { [-226, -110].forEach((y, j) => { const u = pr(t, A("vo05", 5) + j * 0.22, 0.3, E.out); if (u > 0) { put("bam", (j ? 1 : -1) * 1300 * (1 - u), y); if (u > 0.95) pads.forEach((q, i) => put("knot", q, y, { s: drop(t, A("vo05", 6) + j * 0.12 + i * 0.05) * 0.8 })); } }); } });
      const inn = pr(t, A("vo05", 7), 0.4, E.back); if (inn > 0) [[0, 130], [4, 400], [2, 680], [1, 950]].forEach(([k, x], i) => nb(k, x, 1860 + 700 * (1 - inn) - 20 * sq * -1, 0.66, t, { up: 1, hy: 1700 - 110 - L + 700 * (1 - inn), look: [0, -0.8], open: up > 0.3 || sq > 0.3 ? 0.8 : 0 }));
      heads(t, [["e2", A("vo05", 4), n1, -0.018]]); heads(t, [["n1", n1, n2, -0.03]]); heads(t, [["n2", n2, n3, 0.02]]); heads(t, [["n3", n3, 99, -0.03]]);
    } },
    { at: A("vo06", 0) - 0.36, from: "l", draw: (t) => {
      const T = on2(t), p = A("vo06", 4), u = pr(t, p - 0.12, 0.35, E.out); bgd("mustard"); 
      at2(540, 1420, () => { put("hill", 0, 0, { sx: 1.1 }); }); [[90, 0.6], [990, 0.55]].forEach(([x, s]) => put("palm", x, 1430, { s })); const X = 300 + 95 * (T - A("vo06", 0)); legs(t, X - 190, X + 190, 1236, 8, { s: 0.62 }); house(X, 1246 + 6 * Math.sin(T * 16), t, { s: 0.52, look: [0.8, 0], r: 0.03 * Math.sin(T * 8) });
      if (u > 0) { const D = 1500 * (1 - u); at2(0, D, () => { rect(-20, 560, 1120, 1500, C.must); put("cloth", 0, 0); for (let i = 0; i < 12; i++) rect(i * 92, 1500 + 14 * Math.sin(i * 2), 44, 460, "rgba(251,246,234,.16)");
        const s1 = drop(t, A("vo06", 6)), s2 = drop(t, A("vo06", 9)); if (T > A("vo06", 6)) at2(360, 1590, () => { pic("steam", 0, -250, 210); put("bowl", 0, 0, { s: 1.32 }); [-1, 1].forEach((q) => eye(q * 74, 40, 38, [0.6, -0.4], { lid: blink(t, 0.3), sk: "#e9e1d0" })); mouth(0, 104, 60, 0, 1.2); }, { s: s1, r: 0.02 * Math.sin(T * 5) });
        if (T > A("vo06", 9)) at2(850, 1740, () => { pic("steam", 0, -390, 150); put("kopi", 0, 0, { s: 1.3 }); [-1, 1].forEach((q) => eye(q * 50, -190, 34, [-0.7, -0.1], { lid: blink(t, 1.2), sk: "#6b3a1c" })); mouth(0, -110, 54, 0, 1.2, WH); }, { s: s2, r: -0.02 * Math.sin(T * 5) }); }); }
      heads(t, [["f1", A("vo06", 2), p - 0.05, -0.018], ["f2", A("vo06", 3), p - 0.05, 0.012]]); heads(t, [["f3", p, 99, -0.02], ["f4", A("vo06", 6), 99, 0.012]]);
    } },
    { at: A("vo07", 0) - 0.36, from: "r", jolt: [A("vo07", 8)], draw: (t) => {
      const T = on2(t), a = A("vo07", 1), n = A("vo07", 8) - 0.03, tr = T > a && T < n, h = tr ? 26 * pr(T, a, 0.6) + 5 * Math.sin(T * 40) : 0; bgd("sky"); put("ground", 0, 0);
      [-180, -60, 60, 180].forEach((q, i) => put("leg" + i, 540 + q, 1550, { s: 0.62, r: tr ? 0.12 * Math.sin(T * 30 + i) : 0 })); const y = 1650 - h; at2(540, y, () => { put("condo", 0, 0, { s: 1.0 }); [-1, 1].forEach((q) => { eye(q * 104, -604, 58, T > n ? [0, 0.7] : [0, 0.9], { lid: tr ? 0.45 : blink(t, 0.6), sk: "#7d8fb5" }); line([[q * 50, -688 + (tr ? 18 : 0)], [q * 160, -690 - (tr ? 8 : 0)]], C.ink, 14); }); }, { sy: T > n ? 1 - 0.04 * hit(T, n, 0.4) : 1 });
      [0, 4, 2, 5].forEach((k, i) => nb(k, [90, 300, 790, 1000][i], 1860, 0.6, t, { up: tr, hy: 1610 - h, look: tr ? [0, -0.8] : [0, 0.3], open: tr ? 0.7 : 0, m: T > n ? -1.1 : 1 }));
      if (tr) for (let i = 0; i < 6; i++) { const v = mod(T * 1.6 + i / 6, 1); put("dropS", 540 + (i % 2 ? 1 : -1) * (300 + 90 * v), 1000 + 60 * i - 110 * Math.sin(v * Math.PI), { a: 1 - v }); }
      heads(t, [["g1", A("vo07", 1), 99, -0.018], ["g2", A("vo07", 7), 99, 0.012]]);
    } },
    { at: A("vo07", 9) - 0.24, from: "b", draw: (t) => { flat(t, 0); heads(t, [["g3", A("vo07", 9), 99, -0.018]]); } },
    { at: A("vo08", 0) - 0.36, from: "r", jolt: [A("vo08", 17)], draw: (t) => { flat(t, 1); const m = A("vo08", 12) - 0.05; heads(t, [["h1", A("vo08", 5), m, -0.018]]); heads(t, [["h2", m, 99, -0.016], ["h3", A("vo08", 17), 99, 0.012]]); } },
    { at: A("vo09", 0) - 0.3, from: "l", draw: (t) => {
      hook(t - F, t); const b = F - 0.36; heads(t, [["z1", A("vo09", 0), b, -0.02], ["z2", A("vo09", 1), b, 0.012], ["z3", A("vo09", 2), b, -0.012]]); heads(t, [["a1", b, 99, -0.018], ["a2", b + 0.02, 99, 0.012]]);
    } },
  ];
  // a flat cut open: a thin wall with shoes, a thick wall with a job
  function flat(t, ask) {
    const T = on2(t), w0 = ask ? A("vo08", 9) - 0.1 : A("vo07", 11), w1 = ask ? w0 + 0.7 : fin("vo07") + 0.1, wx = ask ? lerp(250, 440, pr(t, w0, 0.7, E.io)) : lerp(700, 330, pr(t, w0, w1 - w0, E.io)), wk = T > w0 && T < w1; bgd(ask ? "forest" : "teal");
    const tip = ask ? pr(T, A("vo08", 14), 0.3, E.out) * (1 - pr(T, A("vo08", 17), 0.16, E.in)) : 0, up = 980; rect(-20, up, 1120, 760, ask ? "#e9d3a4" : "#f0c987"); rect(-20, up + 560, 1120, 200, ask ? "#d8b67c" : "#dba85c");
    pic("lamp", 560, 1720, 210); pic("sofa", ask ? 640 : 180, 1734, 330, { a: ask ? 1 : 0 }); put("slab", 540, 1770);
    at2(-40, up, () => { g.translate(40, -up); // upstairs, and who lives there
      put("slab", 540, up - 10); pic("sofa", 640, up - 40, 420); pic("nbsing", 330, up - 40, 210, { r: 0.05 * Math.sin(T * 6) }); pic("mum", 660 + 120 * tip, up - 60, 190, { r: 0.03 * Math.sin(T * 5) + 0.2 * tip }); pic("tenant", 900 + 60 * tip, up - 40, 190, { r: 0.04 * Math.sin(T * 6 + 1) + 0.3 * tip }); }, { r: 0.075 * tip });
    const bob = wk ? 9 * Math.abs(Math.sin(T * 14)) : 0; at2(wx, 1716 - bob, () => { put("thin", 0, 0, { sy: 1.09 }); [-1, 1].forEach((q, i) => { eye(q * 24, -330, 25, ask ? [0.5, 0] : [-0.8, 0.1], { lid: blink(t, 0.8), sk: "#e4d6b8" }); put("shoeB", q * 26 - 8, 16 + (wk ? 9 * Math.sin(T * 14 + i * 3.1) : 0), { s: 1.05, sx: ask ? 1.05 : -1.05 }); }); mouth(0, -276, 34, 0, 1.3); }, { r: wk ? 0.03 * Math.sin(T * 14) : 0 });
    if (ask) { const X = 890 + 70 * tip; at2(X, 1736, () => { put("thick", 0, 0, { sy: 1.13 }); const ef = T > A("vo08", 13); [-1, 1].forEach((q) => { eye(q * 52, -390, 42, tip > 0.3 ? [-0.2, -0.9] : [-0.6, 0], { lid: tip > 0.3 ? 0 : 0.3, sk: "#8d8f94" }); line([[q * 14, -452], [q * 96, -466]], C.ink, 13); }); mouth(0, -296, 58, tip > 0.3 ? 0.9 : 0, ef ? -0.6 : -1); }, { r: 0.05 * tip });
      if (T > A("vo08", 9)) put("yes", wx + 6, 1560, { s: drop(t, A("vo08", 9)), r: -0.05 }); if (T > A("vo08", 17)) put("no", 860, 1590, { s: drop(t, A("vo08", 17)) * 1.0, r: 0.05 }); }
  }

  // ---------- the film: each scene is a torn sheet that slides over the last one ----------
  const DUR = 0.34, FROM = { r: [1240, 0], l: [-1240, 0], t: [0, -2080], b: [0, 2080] };
  let EDGE = null;
  function scene(t) {
    let i = SC.length - 1; while (i > 0 && t < SC[i].at) i--;
    const s = SC[i], k = i ? pr(t, s.at, DUR, E.out) : 1;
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
