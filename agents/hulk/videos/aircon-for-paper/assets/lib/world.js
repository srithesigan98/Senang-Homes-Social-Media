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
  // ==================== Your air-con was invented for paper ====================
  // A sheet of paper lies on your sofa under your air-con -> Brooklyn 1902, a hot printing works -> he drinks damp air, swells, shrinks -> three colours land in three places -> Willis Carrier draws a machine -> the colours line up, people come later -> the drip is water out of your air -> follow the pipe at a viewing -> back to the sofa, loops.
  const PICS = ["sofa", "boy", "car", "sm0", "sm1", "sm2", "suit_b", "suit_l", "suit_r", "pen", "fan", "blade", "rays", "mum", "girl", "wet", "mag", "steam"];
  const PAPERS = ["mustard", "sky", "red", "kraft", "forest", "teal", "ink", "blue", "leaf", "navy"];
  const A = (v, i, d = 0) => at(v, i) + d;

  // the picture on the poster, in three colours and a black
  const plate = { // each plate is one ink
    yel: () => { rect(-250, -330, 500, 660, "#f8e9b4"); circ(130, -210, 74, "#efb136"); rect(-250, 150, 500, 180, "#e9d26a"); rect(-138, -40, 276, 250, "#f5cf6a"); },
    red: () => { poly([[-180, -30], [0, -190], [180, -30]], "#e4512b"); rect(-46, 90, 92, 120, "#e4512b"); circ(130, -210, 74, "rgba(228,81,43,.35)"); },
    blu: () => { rect(-250, 170, 500, 160, "#8fc0c9"); rect(-112, 0, 76, 70, "#3b6fb5"); rect(36, 0, 76, 70, "#3b6fb5"); g.save(); g.globalAlpha = 0.5; rect(-250, -330, 500, 180, "#a9cfe6"); g.restore(); circ(-190, 80, 62, "#5f9ed0"); rect(-200, 110, 20, 110, "#3b6fb5"); },
    blk: () => { const c = "#1d2023", w = 9; line([[-186, -28], [0, -194], [186, -28]], c, w); line([[-138, -40], [-138, 210], [138, 210], [138, -40]], c, w); line([[-46, 210], [-46, 90], [46, 90], [46, 210]], c, w); [[-112, 0], [36, 0]].forEach(([x, y]) => { box(x, y, 76, 70); g.strokeStyle = c; g.lineWidth = w; g.stroke(); line([[x + 38, y], [x + 38, y + 70]], c, 6); }); word("HOME", 0, -236, 86, c, { ls: 6 }); },
  };
  const poster = (x, y, s, r, off, a = [1, 1, 1, 1], base = "post") => at2(x, y, () => { put(base, 0, 0); clip(() => box(-250, -330, 500, 660), () => { g.globalCompositeOperation = "multiply"; ["yel", "red", "blu", "blk"].forEach((k, i) => { if (a[i] > 0) at2(off[i][0], off[i][1], () => put("pl_" + k, 0, 0), { a: a[i] }); }); g.globalCompositeOperation = "source-over"; }); }, { s, r });

  function props() {
    // Mr Paper: a printer's sheet with its corner marks
    const S = "#fdfaf0"; const crop = (x, y, a, b) => { line([[x + a * 16, y], [x + a * 44, y]], "#8d8a82", 3); line([[x, y + b * 16], [x, y + b * 44]], "#8d8a82", 3); };
    cut("man", [-150, -400, 150, 0], () => { poly([[-150, -400], [84, -400], [150, -334], [150, 0], [-150, 0]], S); crop(-140, -390, 1, 1); crop(-140, -10, 1, -1); crop(140, -10, -1, -1); poly([[84, -400], [84, -334], [150, -334]], "#d9d2bf"); ["#e4512b", "#efb136", "#3b6fb5", "#1d2023"].forEach((c, i) => circ(-42 + i * 28, -26, 10, c)); circ(0, -60, 0, S); }, { vol: 0.35, dots: 0.2, edge: 7 });
    cut("shoe", [-20, -24, 52, 12], () => { shape("M-18 10V-22H16C18 -8 50 -12 50 10Z", C.red); rect(-18, 4, 68, 8, C.ink, 3); }, { edge: 5, vol: 0.4 });
    cut("glove", [-24, -24, 24, 26], () => { circ(0, 0, 22, "#fffdf5"); }, { edge: 4, vol: 0.4, dots: 0.3 });
    // the machine on your wall
    cut("ac", [-310, -88, 310, 88], () => { box(-310, -88, 620, 176, 34); fill("#f4f0e4"); rect(-310, 34, 620, 54, "#d8d2c1", 26); rect(-270, 46, 540, 26, C.ink, 13); rect(-300, -74, 600, 8, "#e2dccb", 4); rect(170, -40, 104, 52, C.ink, 10); word("16", 214, -2, 38, "#7fe0b0", { al: "center" }); circ(250, -28, 5, "#7fe0b0"); for (let i = 0; i < 5; i++) rect(-276 + i * 62, -30, 46, 10, "#cfc8b6", 5); });
    cut("flap", [-262, -10, 262, 18], () => rect(-262, -10, 524, 24, "#e9e3d3", 10), { edge: 4, vol: 0.3 });
    // the works
    cut("works", [-440, -560, 440, 0], () => {
      const B = "#c9573a"; rect(-440, -330, 880, 330, B); for (let i = 0; i < 4; i++) poly([[-440 + i * 220, -330], [-440 + i * 220, -470], [-220 + i * 220, -330]], "#a94327"); for (let i = 0; i < 4; i++) poly([[-428 + i * 220, -338], [-428 + i * 220, -440], [-268 + i * 220, -338]], "#bfdcd8");
      for (let j = 0; j < 13; j++) for (let i = 0; i < 23; i++) if (rnd(i * 7 + j * 31) > 0.55) rect(-436 + i * 37 + (j % 2) * 18, -326 + j * 24, 30, 10, "#b54b30", 2);
      [-370, -196, 80, 254].forEach((x) => { rect(x - 8, -236, 132, 160, "#fbf6ea"); rect(x, -228, 116, 144, "#f4c65a"); [39, 78].forEach((q) => rect(x + q - 3, -228, 6, 144, "#fbf6ea")); rect(x, -160, 116, 6, "#fbf6ea"); });
      rect(-62, -190, 124, 190, C.ink); rect(-400, -306, 800, 58, "#fbf6ea"); word("PRINTING WORKS", 0, -258, 50, C.ink, { ls: 8 }); }, { vol: 0.3, dots: 0.25 });
    cut("stack", [-44, -300, 44, 0], () => { poly([[-34, -290], [34, -290], [44, 0], [-44, 0]], "#a94327"); rect(-42, -300, 84, 30, "#8d3520", 4); for (let j = 0; j < 9; j++) rect(-34, -256 + j * 30, 68, 5, "#8d3520"); });
    cut("sun", [-150, -150, 150, 150], () => { for (let i = 0; i < 14; i++) at2(0, 0, () => poly([[100, -20], [150, 0], [100, 20]], C.red), { r: (i / 14) * TAU }); circ(0, 0, 106, C.must); }, { edge: 8 });
    cut("drop", [-40, -64, 40, 44], () => shape("M0 -62C12 -34 40 -14 40 8A40 38 0 0 1 -40 8C-40 -14 -12 -34 0 -62Z", C.blue), { edge: 7, vol: 0.5 });
    cut("dropS", [-20, -32, 20, 22], () => shape("M0 -31C6 -17 20 -7 20 4A20 19 0 0 1 -20 4C-20 -7 -6 -17 0 -31Z", C.blue), { edge: 5, vol: 0.4 });
    cut("post", [-262, -342, 262, 342], () => rect(-262, -342, 524, 684, "#fdfaf0"), { vol: 0.2, dots: 0.12, edge: 6 });
    Object.entries(plate).forEach(([k, f]) => cut("pl_" + k, [-262, -342, 262, 342], f, { edge: 0, sh: 0, vol: 0, dots: 0, tex: 0.35, ss: 1.2 }));
    cut("roller", [-420, -70, 420, 70], () => { rect(-400, -70, 800, 140, "#8b8880", 20); rect(-400, -52, 800, 22, "#cfcac0", 8); rect(-400, 34, 800, 26, "#5f5c56", 8); [-420, 380].forEach((x) => rect(x, -26, 40, 52, C.ink, 6)); });
    cut("ink1", [-420, -46, 420, 46], () => { rect(-380, -46, 760, 92, C.red, 18); rect(-380, -34, 760, 14, "rgba(255,255,255,.35)", 6); [-420, 376].forEach((x) => rect(x, -18, 44, 36, C.ink, 6)); });
    // Willis Carrier, aged 25
    cut("head", [-120, -190, 120, 130], () => { ell(-108, 0, 24, 34, C.skinS); ell(108, 0, 24, 34, "#c78f68"); shape("M-104 -80C-104 -170 104 -170 104 -80V30C104 96 52 128 0 128C-52 128 -104 96 -104 30Z", "#e2ad84"); shape("M-112 -40C-124 -150 -70 -190 -20 -186C50 -196 128 -160 112 -40C104 -80 96 -100 70 -112C20 -96 -10 -110 -34 -132C-60 -112 -96 -96 -112 -40Z", "#4a2f21"); ell(0, 34, 20, 26, "#cf9468"); }, { edge: 9 });
    cut("hand", [-26, -14, 26, 50], () => { rect(-24, -12, 48, 34, "#e2ad84", 14); [-17, -5, 7, 18].forEach((x) => rect(x - 5, 8, 11, 38, "#e2ad84", 5)); }, { edge: 5, vol: 0.5 });
    cut("collar", [-70, -30, 70, 60], () => { poly([[-66, -20], [0, 30], [-40, 52]], "#fffdf5"); poly([[66, -20], [0, 30], [40, 52]], "#fffdf5"); poly([[-14, 20], [14, 20], [10, 44], [0, 58], [-10, 44]], C.red); }, { edge: 0, vol: 0, sh: 0 });
    sheet("plan", "blue", rag(-290, -230, 290, 230, 9, 5, 60), { edge: 6, ss: 1.4, then: () => { g.globalAlpha = 0.28; for (let i = -7; i < 8; i++) { line([[i * 40, -230], [i * 40, 230]], "#fff", 2); line([[-290, i * 40], [290, i * 40]], "#fff", 2); } g.globalAlpha = 1; } });
    // the machine that dries the air
    cut("mach", [-250, -270, 250, 270], () => { rect(-250, -230, 500, 460, "#8fa3a0", 14); rect(-230, -210, 460, 420, "#a9bcb8", 10); [[-216, -196], [216, -196], [-216, 196], [216, 196]].forEach(([x, y]) => circ(x, y, 9, "#5b6a68")); [-200, 130].forEach((x) => rect(x, 226, 70, 44, "#5b6a68", 6)); rect(60, -176, 150, 96, "#fbf6ea", 8); word("DRY", 135, -106, 66, C.ink); for (let i = 0; i < 5; i++) rect(70, -50 + i * 34, 130, 18, "#6f8683", 6); rect(-70, -270, 140, 44, "#5b6a68", 6); });
    cut("horn", [-170, -90, 40, 90], () => { poly([[40, -34], [-150, -88], [-150, 88], [40, 34]], C.must); rect(-170, -90, 26, 180, C.mustS, 6); });
    // outside
    cut("out", [-170, -130, 170, 130], () => { rect(-170, -130, 340, 236, "#f1ecdf", 14); circ(-40, -12, 96, "#cfc8b8"); circ(-40, -12, 88, C.ink); rect(82, -100, 66, 176, "#dcd5c4", 6); for (let i = 0; i < 7; i++) rect(90, -90 + i * 24, 50, 10, "#a9a293", 4); [-130, 90].forEach((x) => rect(x, 104, 40, 24, "#6b675f")); });
    cut("grille", [-94, -94, 94, 94], () => { [90, 64, 38, 14].forEach((r) => { g.beginPath(); g.arc(0, 0, r, 0, TAU); g.strokeStyle = "#d9d3c3"; g.lineWidth = 6; g.stroke(); }); for (let i = 0; i < 6; i++) at2(0, 0, () => rect(-3, 0, 6, 90, "#d9d3c3"), { r: (i / 6) * TAU }); }, { edge: 0, sh: 0.3, vol: 0, dots: 0 });
    cut("win", [-170, -230, 170, 230], () => { rect(-170, -230, 340, 460, "#fffdf5", 4); rect(-150, -210, 300, 420, C.navy); [-1, 1].forEach((q) => poly([[q * 150, -210], [q * 40, -210], [q * 62, -60], [q * 110, 90], [q * 100, 210], [q * 150, 210]], C.red)); rect(-5, -210, 10, 420, "#fffdf5"); rect(-190, 214, 380, 26, "#e4dcc8", 4); });
    cut("pail", [-100, -100, 100, 100], () => { poly([[-96, -80], [96, -80], [72, 100], [-72, 100]], C.red); ell(0, -80, 96, 20, "#8f2f16"); ell(0, -76, 84, 14, C.blue); rect(-80, -20, 160, 14, "rgba(255,255,255,.3)", 4); });
    cut("shirt", [-90, -20, 90, 170], () => shape("M-40 -10L-90 30L-66 74L-46 60V166H46V60L66 74L90 30L40 -10C20 12 -20 12 -40 -10Z", C.must), { edge: 7 });
    cut("shorts", [-70, -20, 70, 120], () => shape("M-62 -14H62L70 116H10L0 40L-10 116H-70Z", C.teal), { edge: 7 });
    // big papers
    sheet("floor1", "ink", rag(-60, 1600, 1140, 2040, 3)); sheet("road", "ink", rag(-60, 1540, 1140, 2040, 4)); sheet("yard", "forest", rag(-60, 1560, 1140, 2040, 8)); sheet("gr7", "leaf", rag(-60, 1600, 1140, 2040, 11));
    sheet("table", "ink", rag(-60, 1500, 1140, 2040, 12)); sheet("wall7", "cream", rag(560, -80, 1180, 2040, 6)); 
    // words
    label("a1", "YOUR AIR-CON WASN’T", 106, "cream"); label("a2", "INVENTED FOR YOU.", 118, "red", C.cream); label("a3", "IT WAS INVENTED", 112, "cream"); label("a4", "FOR HIM.", 176, "red", C.cream);
    label("b1", "BROOKLYN,", 128, "cream"); label("b2", "1902", 210, "red", C.cream);
    label("c1", "PAPER DRINKS", 120, "ink", C.cream); label("c2", "DAMP AIR.", 168, "cream"); label("c3", "HE SWELLED.", 168, "mustard"); label("c4", "HE SHRANK.", 130, "ink", C.cream);
    label("d1", "EVERY COLOUR", 122, "cream"); label("d2", "IN THE WRONG PLACE.", 106, "red", C.cream);
    label("e1", "WILLIS CARRIER, 25", 118, "cream"); label("e2", "DRAWS A MACHINE", 118, "mustard");
    label("f1", "PAPER SAT STILL.", 120, "cream"); label("f2", "COLOURS LINED UP.", 120, "mustard"); label("f3", "COOLING PEOPLE?", 122, "cream"); label("f4", "THAT CAME LATER.", 122, "red", C.cream);
    label("g1", "THAT DRIP?", 150, "ink", C.cream); label("g2", "NOT ALWAYS A LEAK.", 116, "cream"); label("g3", "IT’S WATER,", 140, "blue", C.cream); label("g4", "OUT OF YOUR AIR.", 124, "cream");
    label("h1", "FIND THE PIPE.", 140, "ink", C.cream); label("h2", "WHERE DOES IT GO?", 122, "red", C.cream);
    label("z1", "FOLLOW", 132, "ink", C.cream); label("z2", "SENANGHOMES", 132, "red", C.cream); label("z3", "for more information like this", 66, "cream", C.ink, { f: "CaveatBrush" });
  }

  // Mr Paper, with arms and legs cut from strips. (x, y) is the middle of his bottom edge
  const strip = (p, c, w) => { g.save(); g.shadowColor = "rgba(22,14,8,.3)"; g.shadowBlur = 8; g.shadowOffsetX = 4; g.shadowOffsetY = 7; line(p, "#fbf4e4", w + 10); g.restore(); line(p, c, w); };
  function man(x, y, s, t, o = {}) {
    const T = on2(t), b = { sx: 1, sy: 1, r: 0, look: [0, 0], open: 0, m: 1, lid: 0, L: [-90, 90], R: [90, 90], legs: [[-60, 120], [60, 120]], wave: 0, brow: 0, ...o }, lid = Math.max(b.lid, blink(t, 0.4));
    at2(x, y, () => {
      if (b.legs) b.legs.forEach(([a, c], i) => { const q = i ? 60 : -60; strip([[q, -8], [lerp(q, a, 0.5) + (b.bend || 0), c * 0.5], [a, c]], C.ink, 20); put("shoe", a, c + 4, { r: b.shoe || 0 }); });
      const arm = (q, [a, c]) => { const X = q * 142 * b.sx, Y = -190 * b.sy; strip([[X, Y], [X + a * 0.62, Y + c * 0.35], [X + a, Y + c]], C.ink, 18); put("glove", X + a, Y + c); }; if (!b.front) { arm(-1, b.L); arm(1, b.R); }
      at2(0, 0, () => { if (b.wave) { const q = BOX.man, n = 110, h = q.c.height / n; for (let i = 0; i < n; i++) g.drawImage(q.c, 0, i * h, q.c.width, h, q.x + Math.sin(i * 0.15 + T * 9) * b.wave, q.y + (i * q.h) / n, q.w, q.h / n + 1.2); } else put("man", 0, 0); }, { sx: b.sx, sy: b.sy });
      const fy = -298 * b.sy, ex = 52 * lerp(1, b.sx, 0.6), wv = b.wave * 0.4 * Math.sin(T * 9 + 4);
      [-1, 1].forEach((q) => eye(q * ex + wv, fy, 38, b.look, { lid, sk: "#f3eddc" })); if (b.brow) [-1, 1].forEach((q) => line([[q * (ex - 30) + wv, fy - 56 - b.brow * 10], [q * (ex + 26) + wv, fy - 56 + b.brow * 12]], C.ink, 9)); mouth(wv, fy + 74 * b.sy, 62, b.open, b.m);
      if (b.front) { arm(-1, b.L); arm(1, b.R); }
      if (b.sweat) for (let i = 0; i < 3; i++) { const u = mod(T * 1.1 + i / 3, 1); put("dropS", [-120, 122, 96][i] * b.sx, (-330 + [0, 40, -40][i]) * b.sy + u * 90, { s: 0.8, a: 1 - u * u }); }
    }, { s, r: b.r });
  }
  const wind = (x, y, w, h, t, n = 5, c = "#d9efe9", k = 1) => { const T = on2(t); for (let i = 0; i < n; i++) { const X = x - w / 2 + (w * (i + 0.5)) / n, P = []; for (let j = 0; j <= 12; j++) { const u = j / 12; P.push([X + Math.sin(u * 7 - T * 8 + i) * 14 * (0.3 + u) + (i - (n - 1) / 2) * 16 * u, y + h * u * k]); } line(P, "rgba(22,14,8,.16)", 17); line(P, c, 13); } };

  // 1 and 9: your sofa, his air
  function home(u, t) { // u runs to 0 at the end of the film and on from 0 at the start
    bgd("mustard"); const T = on2(u), z = u < 0 ? 0 : pr(t, A("vo01", 10), 0.3, E.back) * (1 - pr(t, A("vo02", 0) - 0.4, 0.05)), bob = 6 * Math.sin((T / F) * TAU * 22);
    at2(600, 1000, () => { g.translate(-600, -1000);
      wind(600, 700, 420, 230 + bob, (T / F) * TAU * 12 / 8 * 1, 5); put("ac", 600, 632); at2(600, 700, () => put("flap", 0, 0), { r: 0, sy: 0.8 + 0.2 * Math.sin((T / F) * TAU * 18) });
      put("floor1", 0, 0); pic("sofa", 585, 1650, 960);
      const say = u >= 0 ? talk(t, "vo01") : 0;
      man(620, 1408 + bob * 0.4, 1.28, t, { r: -0.05, look: u < 0 ? [-0.2, 0.2] : t < A("vo01", 6) ? [-0.7, 0.2] : [0, 0], lid: z > 0.5 ? 0.35 : 0.42, m: 1.3, L: [-86, 26 + bob], R: [96, -96 + bob], legs: [[-104, 126], [40, 132]], shoe: 0.1 });
      pic("boy", 170, 1720, 330, { r: 0.02 * Math.sin((T / F) * TAU * 24) });
      const hot = u < 0 ? 0 : 1; for (let i = 0; i < 3; i++) { const q = mod(T * 1.2 + i / 3, 1); put("dropS", [84, 244, 214][i], 1290 + [0, 20, -20][i] + q * 70, { s: 0.9, a: (1 - q * q) }); }
    }, { s: 1 + 0.12 * z });
  }
  const SC = [
    { at: 0, draw: (t) => {
      home(t, t); const b = A("vo01", 6);
      heads(t, [["a1", -1, b, -0.018], ["a2", -1, b, 0.012]]); heads(t, [["a3", b, 99, -0.018], ["a4", A("vo01", 10), 99, 0.014]]);
      if (t > A("vo01", 10)) arrow(170, 640, 420, 985, pr(t, A("vo01", 10, 0.05), 0.25), C.ink, 16, 0.3);
    } },
    { at: A("vo02", 0) - 0.32, from: "r", jolt: [A("vo02", 1)], draw: (t) => {
      const T = on2(t), q = t - A("vo02", 0); bgd("sky"); at2(850, 850, () => { put("sun", 0, 0, { r: T * 0.5 }); [-1, 1].forEach((e) => eye(e * 38, -14, 27, [-0.6, 0.7], { lid: 0.3, sk: C.must })); mouth(0, 38, 46, 0.1 + 0.4 * Math.abs(Math.sin(T * 3)), 1); }, { s: 1.0 });
      [[250, 1080], [400, 1050]].forEach(([x, y], i) => { put("stack", x, y + 90); for (let k = 0; k < 3; k++) { const u = mod(T * 0.42 + k / 3 + i * 0.2, 1); pic("sm" + ((Math.floor(T * 6) + k) % 3), x + 30 * Math.sin(u * 4 + i), y - 200 - u * 230, 58 + 60 * u, { ay: 0.5, a: Math.min(1, 3 * (1 - u)) }); } });
      put("works", 540, 1600, { sx: 1.08, sy: 1.14 + 0.012 * Math.sin(T * 7) });
      const pk = pr(T, A("vo02", 7) - 0.05, 0.3, E.back); if (pk > 0) clip(() => { g.beginPath(); g.rect(-20, 700, 1120, 896); }, () => man(540, 1652 + 190 * (1 - pk), 0.56, t, { legs: null, look: [Math.sin(T * 2.2), 0.3], m: -1, sweat: 1, L: [-20, 60], R: [20, 60] }));
      put("road", 0, 0); for (let i = 0; i < 6; i++) rect(mod(i * 260 - T * 40, 1560) - 240, 1836, 140, 14, "#e9e1cc");
      const cx = keys(t, [[A("vo02", 0) - 0.3, 1500], [A("vo02", 0) - 0.25, 300, 1.5], [A("vo02", 5), -500, 1.6]], E.io); pic("car", cx, 1780 + 5 * Math.sin(T * 30), 470, { f: -1 });
      for (let i = 0; i < 2; i++) pic("steam", 190 + i * 700, 1500 - 26 * mod(T * 1.5 + i / 3, 1), 120, { a: 0.55 });
      heads(t, [["b1", A("vo02", 0), 99, -0.02], ["b2", A("vo02", 1), 99, 0.015]]);
    } },
    { at: A("vo03", 0) - 0.3, from: "b", jolt: [A("vo03", 10)], draw: (t) => {
      const T = on2(t), sw = pr(T, A("vo03", 6) - 0.05, 0.5, E.back), sh = pr(T, A("vo03", 10) - 0.05, 0.25, E.back), dr = clamp((T - A("vo03", 0)) / 1.4) * (1 - pr(T, A("vo03", 6), 0.3));
      bgd("red"); g.save(); g.globalAlpha = 0.16; for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU + T * 0.1; poly([[540, 1080], [540 + Math.cos(a) * 1700, 1080 + Math.sin(a) * 1700], [540 + Math.cos(a + 0.17) * 1700, 1080 + Math.sin(a + 0.17) * 1700]], "#7d1f08"); } g.restore();
      put("floor1", 0, 0);
      const k = lerp(lerp(1 + 0.1 * dr, 1.42, sw), 0.56, sh), ky = lerp(lerp(1, 1.12, sw), 0.6, sh), sip = 1 - pr(T, A("vo03", 4), 0.1);
      man(540, lerp(1444, 1640, sh), 1.5, t, { sx: k, sy: ky, wave: 9 * sw * (1 - sh), look: sh > 0.5 ? [0, 0.6] : sw > 0.2 ? [Math.sin(T * 9), -0.4] : [0, -0.7], open: sh > 0.5 ? 0.3 : sw > 0.2 ? 0.7 : 0.55 + 0.4 * Math.sin(T * 14), m: -1, L: sw > 0.2 && sh < 0.5 ? [-70, -60] : [-46, 80], R: sw > 0.2 && sh < 0.5 ? [70, -60] : [46, 80], legs: [[-70, 90], [70, 90]] });
      if (sw < 0.9) for (let i = 0; i < 14; i++) { const u = mod(T * 1.1 + rnd(i + 3), 1), a = rnd(i) * TAU, x0 = 540 + Math.cos(a) * 760, y0 = 980 + Math.sin(a) * 700; put("drop", lerp(x0, 540, E.in(u)), lerp(y0, 1100, E.in(u)), { s: 1.1 - 0.75 * u, r: a - 1.57 }); }
      const w2 = A("vo03", 4) - 0.05, w3 = A("vo03", 8) - 0.05; heads(t, [["c1", A("vo03", 0), w2, -0.02], ["c2", A("vo03", 2), w2, 0.012]]); heads(t, [["c3", w2, w3, -0.02]]); heads(t, [["c4", w3, 99, 0.012]]);
    } },
    { at: A("vo04", 0) - 0.32, from: "t", jolt: [A("vo04", 1), A("vo04", 2), A("vo04", 3)], draw: (t) => {
      const T = on2(t); bgd("kraft"); put("table", 0, 0); const h = ["vo04"].map(() => [A("vo04", 1), A("vo04", 2), A("vo04", 3), A("vo04", 6)])[0], a = h.map((x) => (T >= x - 0.03 ? 1 : 0)), n = a.reduce((p, q) => p + q, 0);
      const wob = a[3] ? 5 * Math.sin(T * 22) * hit(T, h[3], 0.6) : 0;
      poster(500, 1190, 1.26, -0.03 + wob * 0.004, [[0, 0], [54, -34], [-46, 40], [26, 58]], a);
      const press = h.reduce((p, x) => Math.max(p, hit(T, x, 0.35)), 0), y = 716; at2(500, y + 40 * press - 20, () => { put("roller", 0, -80, { sx: 1.05 }); at2(0, 40, () => put("ink1", 0, 0), { sy: 1 - 0.12 * press }); if (n < 4) { g.globalAlpha = 0.9; rect(-399, 8, 798, 60, ["#efb136", "#e4512b", "#3b6fb5", "#1d2023"][Math.min(n, 3)], 16); rect(-399, 18, 798, 12, "rgba(255,255,255,.35)", 6); g.globalAlpha = 1; } });
      man(880, 1740, 0.86, t, { look: [-0.8, -0.7], open: a[3] ? 0.8 : 0.1 + 0.2 * n, m: -1, L: a[3] ? [-40, -110] : [-30, 80], R: a[3] ? [40, -110] : [30, 80], legs: [[-60, 90], [60, 90]] });
      heads(t, [["d1", A("vo04", 1), 99, -0.018], ["d2", A("vo04", 6), 99, 0.012]]);
    } },
    { at: A("vo05", 0) - 0.36, from: "l", draw: (t) => {
      const T = on2(t); bgd("forest"); put("floor1", 0, 0); const up = pr(T, A("vo05", 5) - 0.1, 0.3, E.back), d = pr(t, A("vo05", 5), 1.6, E.lin), nod = 0.03 * Math.sin(T * 5);
      at2(300, 1720, () => { [-70, 70].forEach((x) => { strip([[x, -230], [x * 1.05, -20]], "#28344a", 88); put("shoe", x * 1.05 - 26, 6, { s: 2.1 }); }); }, {});
      pic("suit_l", 158, 1130, 130, { ay: 0.06, r: 0.12 + 0.05 * Math.sin(T * 4) }); pic("suit_b", 300, 1560, 420); put("collar", 300, 1034); put("hand", 128, 1440, { r: 0.1, s: 1.2 });
      at2(300, 1006, () => { put("head", 0, -90); [-1, 1].forEach((q) => { eye(q * 48, -104, 35, up > 0.3 ? [0.9, 0.2] : [0, 0], { lid: blink(t, 0.9), sk: "#e2ad84" }); g.beginPath(); g.arc(q * 48, -104, 45, 0, TAU); g.strokeStyle = C.ink; g.lineWidth = 7; g.stroke(); }); line([[-6, -106], [6, -106]], C.ink, 7); mouth(0, -6, 62, 0, 1.4); }, { s: 1.3, r: nod });
      if (up > 0) at2(752, 890, () => { put("plan", 0, 0); g.save(); const P = [[[-190, -100], [30, -100], [30, 120], [-190, 120], [-190, -100]], [[30, -50], [210, -50], [210, 60], [30, 60]], [[-80, 10, 72]], [[-80, 10], [-80, -62]], [[-80, 10], [-18, 46]], [[-80, 10], [-142, 46]], [[60, -30], [60, 40], [90, 40], [90, -30], [120, -30], [120, 40], [150, 40], [150, -30], [180, -30], [180, 40]], [[-250, 10], [-200, 10]], [[210, 5], [262, 5], [244, -12], [262, 5], [244, 22]]]; const n = d * P.length; let pen = [-190, -100]; P.forEach((p, i) => { const k = clamp(n - i); if (k <= 0) return; if (p.length === 1) { g.beginPath(); g.arc(p[0][0], p[0][1], p[0][2], 0, TAU * k); g.strokeStyle = "#fffdf5"; g.lineWidth = 9; g.stroke(); pen = [p[0][0] + p[0][2] * Math.cos(TAU * k), p[0][1] + p[0][2] * Math.sin(TAU * k)]; return; } const m = k * (p.length - 1), pts = p.slice(0, Math.floor(m) + 1); if (m % 1) { const a = p[Math.floor(m)], b = p[Math.ceil(m)]; pts.push([lerp(a[0], b[0], m % 1), lerp(a[1], b[1], m % 1)]); } if (pts.length > 1) line(pts, "#fffdf5", 9); pen = pts[pts.length - 1]; }); g.restore(); if (d > 0.72) word("DRY AIR", 118, -86, 50, "#f7c04a"); if (d < 1) pic("pen", pen[0], pen[1], 44, { ay: 1, r: 0.5 + 0.05 * Math.sin(T * 30) }); }, { s: up, r: 0.03 });
      if (up > 0) { pic("suit_r", 446, 1150, 130, { ay: 0.06, r: -1.75 }); put("hand", 770, 1092, { r: -1.85, s: 1.2 }); } else pic("suit_r", 446, 1130, 130, { ay: 0.06, r: -0.12 });
      heads(t, [["e1", A("vo05", 1), 99, -0.018], ["e2", A("vo05", 5), 99, 0.012]]);
    } },
    { at: A("vo06", 0) - 0.3, from: "r", draw: (t) => {
      const T = on2(t), al = pr(T, A("vo06", 4), 0.6, E.io), pp = A("vo06", 8), ppl = T >= pp; bgd("teal"); put("yard", 0, 0);
      at2(330, 1130, () => { put("horn", -190, 60); put("mach", 0, 0, { sx: 1 + 0.008 * Math.sin(T * 40) }); at2(-96, 20, () => { pic("fan", 0, 0, 236, { ay: 0.5 }); pic("blade", 0, 0, 190, { ay: 0.5, r: T * 15 }); }); wind(0, -250, 100, 1, t, 0); }, { s: 1.05 });
      for (let i = 0; i < 9; i++) { const u = mod(T * 0.9 + rnd(i + 5), 1); if (u < 0.86) put("dropS", lerp(-60 + rnd(i) * 40, 120, E.in(u)), lerp(700 + rnd(i * 3) * 760, 1190, E.in(u)), { s: 1.2 - 0.7 * u }); }
      for (let i = 0; i < 4; i++) { const P = []; for (let j = 0; j <= 10; j++) P.push([600 + j * 34, 1070 + i * 38 + 9 * Math.sin(j * 0.9 - T * 12 + i)]); line(P, "#d9efe9", 10); }
      const ok = hit(T, A("vo06", 6), 0.5); if (T > A("vo06", 6) - 0.03) pic("rays", 800, 1010, 700, { ay: 0.5, r: T * 0.4, s: 0.9 + 0.2 * ok });
      poster(800, 1010, 0.82 * (1 + 0.08 * ok), 0.02, [[0, 0], [54, -34], [-46, 40], [26, 58]].map(([x, y]) => [x * (1 - al), y * (1 - al)]));
      man(800, 1660, 0.74, t, { look: ppl ? [-0.2, 0.7] : [0, -0.9], m: 1.2, open: T > A("vo06", 6) ? 0.35 : 0, L: [-40, T > A("vo06", 6) ? -120 : 70], R: [40, T > A("vo06", 6) ? -120 : 70], legs: [[-50, 90], [50, 90]] });
      [["mum", 160, 330, 9], ["girl", 440, 300, 10], ["boy", 690, 330, 11]].forEach(([n, x, w], i) => { const q = pr(T, A("vo06", 10) + i * 0.17, 0.3, E.back); if (q > 0) pic(n, x, 1900 + 560 * (1 - q), w, { r: 0.04 * Math.sin(T * 8 + i * 2) }); });
      heads(t, [["f1", A("vo06", 1), pp, -0.018], ["f2", A("vo06", 5), pp, 0.012]]); heads(t, [["f3", pp, 99, 0.012], ["f4", A("vo06", 10), 99, -0.014]]);
    } },
    { at: A("vo07", 0) - 0.34, from: "l", draw: (t) => {
      const T = on2(t), sw = A("vo07", 8) - 0.05; bgd("sky"); put("wall7", 0, 0); put("gr7", 0, 0);
      put("win", 910, 960, { s: 1.0 }); for (let i = 0; i < 12; i++) { const u = mod(T * 0.55 + rnd(i + 9), 1), y0 = 640 + rnd(i * 5) * 420, x0 = 1010 - rnd(i) * 120; if (T > sw - 0.4) put("dropS", lerp(x0, 640, E.io(u)), lerp(y0, 950, u), { s: 0.95 - 0.35 * u, a: Math.min(1, 6 * u, 6 * (1 - u)) }); }
      strip([[560, 1100], [470, 1100]], "#6b675f", 22); strip([[560, 1100], [400, 1100]], "#6b675f", 22);
      const j = 3 * Math.sin(T * 40); at2(430, 960 + j, () => { put("out", 0, 0); pic("blade", -40, -12, 172, { ay: 0.5, r: T * 12 }); put("grille", -40, -12); eye(-74, -74, 25, [-0.2, 0.9]); eye(-10, -74, 25, [-0.2, 0.9]); }, { s: 1.12 });
      strip([[330, 1096], [330, 1170], [250, 1210], [250, 1280]], "#f4f0e4", 24);
      const fall = (k) => { const u = mod((T - A("vo07", 0) + 0.3) / 0.84 + k, 1), y = 1310 + 300 * u * u; at2(250, y, () => { put("drop", 0, 0, { s: 0.9 }); [-1, 1].forEach((q) => eye(q * 14, 6, 12, [0, 0.8])); mouth(0, 24, 14, 0.8); }, { sy: 1 + 0.2 * u }); }; [0, 0.5].forEach(fall);
      put("pail", 250, 1700, { s: 1.15, r: 0.02 * Math.sin(T * 14) });
      man(760, 1700, 1.0, t, { look: T < sw ? [-0.9, 0.2] : [0.2, -0.9], m: T < sw ? -1 : 1.2, open: T < sw ? 0.2 : 0.4, L: T < sw ? [-60, 40] : [-60, -90], R: [50, 80], legs: [[-60, 86], [60, 86]], brow: T < sw ? 0.6 : 0 });
      heads(t, [["g1", A("vo07", 1), sw, -0.02], ["g2", A("vo07", 5), sw, 0.012]]); heads(t, [["g3", sw, 99, 0.015], ["g4", A("vo07", 10), 99, -0.012]]);
    } },
    { at: A("vo08", 0) - 0.3, from: "b", jolt: [A("vo08", 11)], draw: (t) => {
      const T = on2(t); bgd("blue"); put("gr7", 0, 0);
      [[250, 1010], [800, 1010]].forEach(([x, y]) => put("win", x, y, { s: 0.78 }));
      const P = [[720, 736], [720, 850], [540, 850], [540, 1160], [140, 1160], [140, 1330], [560, 1330], [560, 1420]], L = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])), S = L.reduce((a, b) => a + b, 0), k = pr(T, A("vo08", 4), A("vo08", 9) - A("vo08", 4) + 0.3, E.io);
      strip(P, "#e9e3d3", 26); let d = k * S, q = P[0]; for (let i = 0; i < L.length; i++) { if (d <= L[i]) { const u = d / L[i]; q = [lerp(P[i][0], P[i + 1][0], u), lerp(P[i][1], P[i + 1][1], u)]; break; } d -= L[i]; q = P[i + 1]; }
      at2(850, 700, () => { put("out", 0, 0); pic("blade", -40, -12, 172, { ay: 0.5, r: T * 12 }); put("grille", -40, -12); }, { s: 0.82 });
      line([[640, 1420], [1040, 1400]], C.ink, 6); [["shirt", 740], ["shorts", 930]].forEach(([n, x], i) => put(n, x, 1424, { r: 0.06 * Math.sin(T * 4 + i), s: 0.9 }));
      const sp = A("vo08", 11); pic("wet", 540, 1960, 420, { r: T > sp ? 0.03 * Math.sin(T * 30) : 0 }); const u = clamp((T - sp + 0.34) / 0.34); if (u > 0 && u < 1) put("drop", 560, 1440 + 90 * u * u, { s: 1.1 }); if (T >= sp) for (let i = 0; i < 9; i++) { const e = clamp((T - sp) / 0.6), a = -2.8 + i * 0.31; if (e < 1) put("dropS", 560 + Math.cos(a) * 190 * e, 1540 + Math.sin(a) * 190 * e + 220 * e * e, { s: 1.1 * (1 - e * 0.5) }); }
      const aw = pr(T, sp - 0.2, 0.25), mx = q[0] - 300 * aw, my = q[1] - 40 * aw; if (T > A("vo08", 3)) at2(mx, my, () => { pic("mag", 0, 0, 270, { ax: 0.5, ay: 0.31, r: -0.25 }); at2(0, 4, () => { put("drop", 0, 6, { s: 1.15 }); [-1, 1].forEach((e) => eye(e * 17, 10, 15, [0.4 * Math.sin(T * 6), 0.5])); mouth(0, 33, 18, 0, 1); }); }, { s: drop(t, A("vo08", 3)) });
      heads(t, [["h1", A("vo08", 4), 99, -0.018], ["h2", A("vo08", 7), 99, 0.012]]);
    } },
    { at: A("vo09", 0) - 0.3, from: "l", draw: (t) => {
      home(t - F, t); const b = F - 0.36;
      heads(t, [["z1", A("vo09", 0), b, -0.02], ["z2", A("vo09", 1), b, 0.012], ["z3", A("vo09", 2), b, -0.012]]);
      heads(t, [["a1", b, 99, -0.018], ["a2", b + 0.02, 99, 0.012]]);
    } },
  ];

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
