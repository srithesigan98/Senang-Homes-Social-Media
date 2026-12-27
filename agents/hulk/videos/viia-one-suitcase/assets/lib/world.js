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

  // ==================== The removal truck came. It carried one suitcase. ====================
  // A huge truck, one suitcase, all the neighbours watching -> no sofa, no fridge, no uncle in the lift -> an echo in the empty truck -> up the tower -> the home opens like a pop-up card, furnished -> 636 sq ft and a phone -> finished: cupboards, toilet -> the station next door -> comment VIIA -> the suitcase has the bed -> the truck again, loops.
  const PICS = ["me_sulk", "me_tada", "me_up", "me_worry", "me_calm", "me_pick", "sofa", "pot", "phone", "mum", "boy", "nbsing"];
  const PAPERS = ["red", "kraft", "teal", "mustard", "sky", "forest", "blue", "ink", "leaf", "navy"];
  const A = (v, i, d = 0) => at(v, i) + d;
  const WH = "#fbf6ea", WD = "#a9632f", WDS = "#7a4a24";

  function props() {
    // the truck, seen from the side with its long side open; pin: middle of the road under it
    cut("van", [-500, -650, 500, 10], () => { rect(-486, -640, 730, 560, WH, 10); rect(-486, -640, 730, 74, C.red); word("REMOVALS", -121, -584, 58, WH, { ls: 14 }); rect(-456, -546, 670, 420, "#3a2c22"); rect(-456, -150, 670, 24, "#7d6249"); [-330, -200, -70, 60].forEach((x) => rect(x, -546, 5, 396, "#4c3a2d")); rect(256, -436, 226, 356, C.red, 26); rect(320, -396, 146, 140, "#bfdcd8", 14); rect(276, -230, 60, 14, C.redS, 6); rect(420, -160, 66, 40, C.must, 10); rect(-486, -96, 972, 34, C.greyD, 8); }, { dots: 0.2, vol: 0.28, ss: 1.3 });
    cut("wheel", [-70, -70, 70, 70], () => { circ(0, 0, 66, C.ink); circ(0, 0, 30, C.grey); [0, 1, 2, 3].forEach((i) => { const a = (i / 4) * TAU; circ(Math.cos(a) * 17, Math.sin(a) * 17, 5, C.greyD); }); }, { edge: 5, dots: 0.2 });
    // the hero: a suitcase
    cut("case", [-112, -330, 112, 10], () => { rect(-52, -326, 14, 90, C.greyD, 5); rect(38, -326, 14, 90, C.greyD, 5); rect(-60, -330, 120, 24, C.ink, 11); rect(-104, -250, 208, 236, C.must, 28); [[-104, -250], [48, -250], [-104, -70], [48, -70]].forEach(([x, y], i) => clip(() => { g.beginPath(); g.roundRect(-104, -250, 208, 236, 28); }, () => rect(x, y, 56, 56, "#8a5427", 14))); [-70, 70].forEach((x) => circ(x, -8, 17, C.ink)); }, { ss: 1.7, edge: 7, dots: 0.34 });
    cut("fridge", [-150, -560, 150, 10], () => { rect(-140, -550, 280, 550, "#d9e6e4", 26); rect(-140, -360, 280, 10, "#9fb6b3"); rect(-112, -510, 18, 110, C.greyD, 8); rect(-112, -330, 18, 150, C.greyD, 8); rect(20, -300, 84, 64, C.must); rect(36, -286, 52, 8, C.ink); rect(36, -268, 36, 8, C.ink); }, { dots: 0.26 });
    cut("cross", [-190, -190, 190, 190], () => { line([[-160, -160], [160, 160]], C.red, 54); line([[160, -160], [-160, 160]], C.red, 54); }, { edge: 8, dots: 0.12 });
    cut("lift", [-240, -960, 240, 10], () => { rect(-230, -950, 460, 956, "#8d8f94"); rect(-190, -800, 380, 806, "#4c4a47"); }, { dots: 0.2, vol: 0.3, ss: 1.3 }); cut("ldoor", [-98, -800, 98, 8], () => { rect(-93, -796, 186, 802, "#c9c3b4"); [-50, 0, 50].forEach((x) => rect(x - 3, -770, 6, 750, "rgba(90,88,84,.28)")); }, { dots: 0.18, vol: 0.3, ss: 1.3 });
    cut("stood", [-130, -760, 130, 10], () => { rect(-120, -750, 60, 750, WD, 20); rect(-64, -720, 150, 700, WH, 46); rect(6, -640, 92, 560, C.blue, 40); for (let i = 0; i < 5; i++) circ(52, -580 + i * 108, 14, "#8fb4e6"); rect(-60, -700, 60, 130, "#e8e0cd", 20); }, {}); // a bed on its end
    cut("uncle", [-150, -640, 150, 10], () => { rect(-62, -170, 50, 170, C.navy, 10); rect(12, -170, 50, 170, C.navy, 10); rect(-78, -16, 74, 24, C.ink, 10); rect(4, -16, 74, 24, C.ink, 10); shape("M-96 -160C-110 -330 -92 -392 -50 -404H50C92 -392 110 -330 96 -160Z", WH); line([[-84, -370], [-128, -270], [-92, -190]], C.skin, 42); line([[84, -370], [128, -270], [92, -190]], C.skin, 42); rect(-34, -430, 68, 50, C.skinS, 14); ell(0, -500, 88, 94, C.skin); shape("M-92 -520C-92 -640 92 -640 92 -520Z", C.red); rect(-20, -536, 140, 24, C.redS, 12); shape("M-50 -462C-30 -490 -8 -482 0 -470C8 -482 30 -490 50 -462C28 -450 12 -452 0 -458C-12 -452 -28 -450 -50 -462Z", C.ink); }, {});
    cut("ding", [-190, -150, 190, 150], () => { const P = []; for (let i = 0; i < 26; i++) { const r = i % 2 ? 0.74 : 1, a = (i / 26) * TAU; P.push([Math.cos(a) * 182 * r, Math.sin(a) * 142 * r]); } poly(P, C.must); word("DING!", 0, 36, 104, C.ink); }, {});
    cut("moth", [-60, -46, 60, 46], () => { shape("M0 0C-60 -60 -70 20 0 14C70 20 60 -60 0 0Z", "#cdbf9d"); ell(0, 6, 9, 26, C.greyD); }, { ss: 2, edge: 5 });
    // upstairs
    cut("tower", [-230, -2700, 230, 10], () => { rect(-220, -2690, 440, 2700, "#5fa8a0"); for (let j = 0; j < 30; j++) for (let i = 0; i < 3; i++) rect(-196 + i * 92, -2650 + j * 88, 70, 56, (i * 7 + j * 3) % 5 ? "#e6efe9" : "#f4c65a", 4); rect(100, -2690, 100, 2700, "#3d7f79"); }, { ss: 0.8, dots: 0.18, vol: 0.2 });
    cut("cabin", [-150, -270, 150, 20], () => { rect(-140, -260, 280, 270, C.red, 14); rect(-116, -236, 232, 206, "#f4e2b0", 8); }, {});
    sheet("wall", "teal", rag(70, 600, 1010, 1140, 3, 7), { edge: 10 }); sheet("flr", "kraft", [[70, 1130], [1010, 1130], [1120, 1790], [-40, 1790]], { edge: 10, then: () => { for (let i = 0; i < 7; i++) line([[70, 1200 + i * 86], [1100, 1200 + i * 86]], "rgba(120,74,36,.28)", 5); } });
    cut("bed", [-330, -300, 330, 20], () => { rect(-326, -290, 60, 300, WD, 18); rect(-290, -150, 610, 130, WH, 34); rect(-120, -160, 446, 128, C.blue, 34); for (let i = 0; i < 4; i++) circ(-40 + i * 100, -90, 15, "#8fb4e6"); rect(-268, -196, 150, 74, "#fffdf5", 30); [-290, 296].forEach((x) => rect(x - 14, -20, 28, 36, "#6b3d1e")); }, {});
    cut("quilt", [-40, -390, 330, -20], () => { shape("M-30 -40C-30 -330 20 -380 90 -380H200C290 -380 322 -300 322 -40Z", C.blue); for (let i = 0; i < 9; i++) circ(40 + (i % 3) * 100 + (i > 2 && i < 6 ? 40 : 0), -310 + Math.floor(i / 3) * 95, 15, "#8fb4e6"); shape("M-30 -40C-30 -330 20 -380 90 -380H130C70 -370 20 -320 20 -40Z", WH); }, {});
    cut("lampf", [-90, -520, 90, 10], () => { rect(-7, -400, 14, 396, C.ink); rect(-60, -14, 120, 20, C.ink, 9); shape("M-46 -510H46L82 -380H-82Z", C.must); }, {});
    cut("tv", [-170, -110, 170, 110], () => { rect(-160, -100, 320, 200, C.ink, 14); rect(-146, -86, 292, 172, "#3b6fb5", 8); shape("M-26 -40L46 0L-26 40Z", WH); }, {});
    cut("frame", [-90, -110, 90, 110], () => { rect(-80, -100, 160, 200, WD, 6); rect(-62, -82, 124, 164, WH, 4); }, {});
    cut("table", [-190, -170, 190, 10], () => { [-140, 140].forEach((x) => rect(x - 11, -140, 22, 146, WDS)); rect(-180, -164, 360, 38, WD, 14); }, {});
    cut("mug", [-46, -80, 60, 8], () => { circ(34, -36, 24, C.red); circ(34, -36, 12, WD); rect(-36, -72, 70, 76, C.red, 12); }, { ss: 2, edge: 5 });
    // rooms to open
    cut("broch", [-300, -400, 300, 400], () => { rect(-290, -390, 580, 780, "#fffdf5", 8); word("COMING SOON", 0, -262, 104, C.red); word("(just imagine it)", 0, -196, 56, C.greyS, { f: "CaveatBrush" }); rect(-262, -166, 524, 526, "#bfdcd8"); rect(-90, -120, 180, 480, "#d8cfb8"); for (let j = 0; j < 8; j++) for (let i = 0; i < 3; i++) rect(-72 + i * 52, -96 + j * 54, 38, 34, "#fbf6ea"); }, { dots: 0.14, vol: 0.2 });
    cut("cup", [-300, -800, 300, 10], () => { rect(-290, -790, 580, 796, WDS, 10); rect(-266, -766, 532, 740, "#3a2c22"); rect(-266, -330, 532, 20, WDS); }, { dots: 0.2 }); cut("cdoor", [0, -770, 270, -20], () => { rect(0, -766, 266, 740, WD, 6); rect(26, -736, 214, 320, "#bb763d", 6); rect(26, -386, 214, 330, "#bb763d", 6); circ(236, -396, 13, C.must); }, { dots: 0.24, vol: 0.3 });
    cut("loo", [-230, -560, 230, 10], () => { rect(-130, -550, 260, 230, "#fffdf5", 26); rect(-146, -566, 292, 40, "#e8e0cd", 16); shape("M-190 -330H190C190 -190 110 -160 86 -110L104 0H-104L-86 -110C-110 -160 -190 -190 -190 -330Z", "#fffdf5"); ell(0, -326, 194, 44, "#e8e0cd"); ell(0, -326, 156, 28, "#7fd0e0"); }, {}); cut("lever", [-14, -14, 110, 22], () => { rect(-6, -10, 104, 24, C.greyS, 12); }, { edge: 5 });
    // the station next door
    cut("stat", [-330, -380, 330, 260], () => { rect(-250, -200, 500, 290, "#5fa8a0", 40); shape("M-320 -178C-180 -262 180 -262 320 -178C180 -214 -180 -214 -320 -178Z", C.red); shape("M-96 -240L-82 -366H82L96 -240Z", C.ink); ell(0, -366, 82, 15, "#3b4046"); rect(-300, 84, 600, 46, WH, 8); [-190, 190].forEach((x) => rect(x - 24, 130, 48, 126, C.blue)); }, { ss: 1.4 }); label("ah", "ABDULLAH HUKUM", 58, "ink", C.must, { al: 0.5 });
    cut("play", [-70, -70, 70, 70], () => { circ(0, 0, 64, C.red); shape("M-20 -32L36 0L-20 32Z", WH); }, { ss: 1.8 });
    cut("train", [-420, -170, 420, 20], () => { rect(-410, -160, 820, 150, WH, 40); rect(-410, -56, 820, 22, C.red); for (let i = 0; i < 6; i++) rect(-370 + i * 124, -134, 92, 62, "#23365c", 10); }, {});
    // comment
    cut("bubl", [-330, -130, 330, 170], () => { shape("M-270 -120H270Q320 -120 320 -70V50Q320 100 270 100H-150L-220 164L-220 100H-270Q-320 100 -320 50V-70Q-320 -120 -270 -120Z", WH); }, { edge: 6, dots: 0.12, vol: 0.14 });
    sheet("plan", "cream", rag(-280, -190, 280, 190, 5, 7), { edge: 9, ss: 1.3, then: () => { word("FLOOR PLAN", 0, -20, 110, C.ink); word("Type A, 636 sq ft", 0, 62, 62, C.red, { f: "CaveatBrush" }); [-93, 93].forEach((x) => line([[x, -190], [x, 190]], "rgba(120,90,50,.25)", 4)); } });
    sheet("road", "ink", rag(-60, 1716, 1140, 2040, 8)); sheet("wood", "kraft", rag(-60, 1716, 1140, 2040, 4)); sheet("tiles", "sky", rag(-60, 1716, 1140, 2040, 9));
    label("a1", "THE REMOVAL TRUCK CAME.", 92, "cream"); label("a2", "IT CARRIED ONE SUITCASE.", 98, "red", C.cream);
    label("b1", "NO SOFA.", 172, "cream"); label("b2", "NO FRIDGE.", 172, "ink", C.cream); label("b3", "NO UNCLE", 150, "cream"); label("b4", "STUCK IN THE LIFT.", 118, "red", C.cream);
    label("c1", "SO WHERE IS", 150, "cream"); label("c2", "EVERYTHING ELSE?", 124, "mustard");
    label("d1", "ALREADY", 156, "cream"); label("d2", "UPSTAIRS.", 168, "red", C.cream); label("d3", "VIIA RESIDENCE", 138, "cream"); label("d4", "KL Eco City, Jalan Bangsar", 60, "ink", C.cream, { f: "CaveatBrush" }); label("d5", "COMES FURNISHED.", 122, "red", C.cream);
    label("e1", "636 SQ FT", 200, "cream"); label("e2", "ENOUGH FOR A LIFE.", 112, "mustard"); label("e3", "NOT FOR LOSING PHONES.", 98, "ink", C.cream); label("bz", "BZZZ", 84, "mustard", C.ink, { al: 0.5 });
    label("f1", "FINISHED IN 2021.", 124, "cream"); label("f2", "NO BROCHURE.", 146, "ink", C.cream); label("f3", "OPEN THE CUPBOARDS.", 108, "red", C.cream); label("f4", "FLUSH THE TOILET.", 122, "red", C.cream);
    label("g1", "THE STATION NEXT DOOR", 104, "cream"); label("g2", "IS A PERSON.", 164, "red", C.cream); label("g3", "that's another video", 72, "ink", C.cream, { f: "CaveatBrush", al: 0.5 });
    label("h1", "COMMENT VIIA", 160, "cream"); label("h2", "FOR THE FLOOR PLAN.", 112, "red", C.cream); label("z1", "FOLLOW", 132, "ink", C.cream); label("z2", "SENANGHOMES", 132, "red", C.cream);
    label("i1", "ONE PROBLEM.", 160, "cream"); label("i2", "IT TOOK THE BED.", 134, "red", C.cream);
  }

  // the suitcase: pin at its wheels. look, lid, open mouth, smile
  const bag = (x, y, s, T, { look = [0, 0], lid = null, o = 0, m = 1, mask = 0, ...k } = {}) => at2(x, y, () => { put("case", 0, 0); if (mask) { rect(-84, -196, 168, 50, C.navy, 24); [-38, 38].forEach((q) => { g.beginPath(); g.arc(q, -178, 15, 0.2, Math.PI - 0.2); g.strokeStyle = WH; g.lineWidth = 6; g.lineCap = "round"; g.stroke(); }); } else [-38, 38].forEach((q) => eye(q, -166, 28, look, { lid: lid === null ? blink(T, 0.8) : lid, sk: C.mustS })); mouth(0, -100, 52, o, m); }, { s, ...k });
  const win = (x, y, w, h, who, T, i, look) => { rect(x - 14, y - 14, w + 28, h + 28, WH, 6); clip(() => { g.beginPath(); g.rect(x, y, w, h); }, () => { rect(x, y, w, h, ["#f4c65a", "#8fb4e6", "#eca58f", "#a9c26a"][i % 4]); pic(who, x + w / 2, y + 16 + 8 * Math.sin(T * 3 + i * 1.8), 250, { ay: 0, r: 0.05 * Math.sin(T * 2.4 + i) }); }); rect(x - 26, y + h + 10, w + 52, 22, "#cdbf9d", 4); };
  function truck(T, x, y, s, z = {}) { const b = 5 * Math.abs(Math.sin(T * 13)); at2(x, y - b, () => { put("van", 0, 0); }, { s }); [-330, -190, 340].forEach((q) => put("wheel", x + q * s, y - 62 * s, { s, r: z.roll || 0 })); at2(x - 121 * s, y - b - 148 * s, () => bag(0, 0, 1.12, T, { look: z.look || [0, -0.5], o: z.o || 0, m: z.m || 1 }), { s }); const Y = y - b; [-1, 1].forEach((d) => line([[x + (-121 + d * 330) * s, Y - 520 * s], [x + (-121 + d * 96) * s, Y - 300 * s]], C.kraft, 9)); [-1, 1].forEach((d) => line([[x + (-121 + d * 330) * s, Y - 160 * s], [x + (-121 + d * 110) * s, Y - 210 * s]], C.kraft, 9)); }
  function hook(u, t) { // u = 0 is the first frame and the last
    const T = on2(u), z = u < 0 ? 1 : keys(u, [[0, 1], [A("vo01", 4) - 0.12, 1.3, 0.4]]); g.save(); g.translate(400, 1480); g.scale(z, z); g.translate(-400, -1480 - 40 * (z - 1)); bgd("sky"); rect(-300, 520, 1700, 1210, "#d9b98a"); for (let i = 0; i < 12; i++) rect(-300, 560 + i * 100, 1700, 4, "rgba(120,80,40,.18)"); [["mum", 90], ["nbsing", 420], ["boy", 750]].forEach(([w, x], i) => win(x, 640, 240, 300, w, T, i)); put("road", 0, 0); for (let i = 0; i < 6; i++) rect(-60 + i * 230, 1838, 130, 16, C.must, 4); truck(T, 540, 1766, 1.04, { look: [0.5 * Math.sin(T * 2.2), -0.7], o: u > A("vo01", 7) && u < A("vo01", 7) + 0.5 ? 0.6 : 0 }); g.restore();
  }
  const note = (s, x, y, size, c, o) => word(s, x, y, size, c, { f: "CaveatBrush", ...o });

  const SC = [
    { at: 0, jolt: [A("vo01", 4)], draw: (t) => { hook(t, t); heads(t, [["a1", -1, 99, -0.012], ["a2", -1, 99, 0.012]]); } },
    { at: A("vo02", 0) - 0.34, from: "r", jolt: [A("vo02", 1), A("vo02", 3)], draw: (t) => {
      const T = on2(t), a = A("vo02", 1) - 0.1, b = A("vo02", 3) - 0.1; bgd("mustard"); put("wood", 0, 0); if (T > A("vo02", 0) - 0.3) { pic("sofa", 300, 1770, 560, { s: drop(t, A("vo02", 0) - 0.28) || 1 }); } if (T > A("vo02", 2) - 0.2) put("fridge", 800, 1770, { s: drop(t, A("vo02", 2) - 0.2) }); if (T > a) put("cross", 300, 1610, { s: 1.2 * drop(t, a) }); if (T > b) put("cross", 800, 1500, { s: 1.2 * drop(t, b), r: 0.08 });
      bag(560, 1130, 1.25, T, { look: T > b - 0.2 ? [0.7, 0.8] : [-0.6, 0.8], o: T > a ? 0.35 : 0, r: 0.05 * Math.sin(T * 8) }); rect(420, 1126, 280, 20, WDS, 6);
      heads(t, [["b1", A("vo02", 0), 99, -0.018], ["b2", A("vo02", 2), 99, 0.012]]);
    } },
    { at: A("vo02", 4) - 0.3, from: "t", jolt: [A("vo02", 9), A("vo02", 12)], draw: (t) => {
      const T = on2(t), k = A("vo02", 5) - 0.1, q = mod(T - k, 0.62) / 0.62, op = 0.62 + 0.38 * Math.abs(Math.cos(q * Math.PI)); bgd("sky"); rect(-20, 620, 1120, 960, "#e6dfd0"); at2(0, -170, () => put("wood", 0, 0)); rect(-20, 1800, 1120, 160, "#c99a62"); at2(540, 1572, () => { put("lift", 0, 0); rect(-184, -794, 368, 794, "#f4e2b0"); put("stood", 62, -4, { r: 0.13 + 0.02 * Math.sin(T * 20), s: 0.98 }); put("uncle", -76, -2, { sx: 0.88, sy: 1.04, r: -0.07 + 0.03 * Math.sin(T * 16) }); [-34, 34].forEach((e) => eye(-108 + e * 0.8, -534, 22, [0.9, 0.2 * Math.sin(T * 9)], { sk: C.skinS })); mouth(-104, -452, 44, 0.6 + 0.3 * Math.sin(T * 14), 1); clip(() => { g.beginPath(); g.rect(-188, -800, 376, 802); }, () => { put("ldoor", -94 - 150 * op, 0); put("ldoor", 94 + 150 * op, 0); }); }, { s: 0.96 });
      if (T > A("vo02", 9)) put("ding", 190, 900, { s: (mod(T, 0.62) < 0.12 ? 1.16 : 1) * (drop(t, A("vo02", 9)) || 1), r: -0.14 }); bag(870, 1800, 1.3, T, { look: [-0.8, -0.7], m: 1 }); pic("nbsing", 210, 1900, 330, { r: 0.03 * Math.sin(T * 7) });
      heads(t, [["b3", A("vo02", 4), 99, -0.018], ["b4", A("vo02", 6), 99, 0.012]]);
    } },
    { at: A("vo03", 0) - 0.32, from: "b", draw: (t) => { // from inside the empty truck
      const T = on2(t); bgd("ink"); const X0 = 210, X1 = 870, Y0 = 640, Y1 = 1140; poly([[-20, 200], [X0, Y0], [X0, Y1], [-20, 1960]], "#4c3a2d"); poly([[1100, 200], [X1, Y0], [X1, Y1], [1100, 1960]], "#4c3a2d"); poly([[-20, 200], [1100, 200], [X1, Y0], [X0, Y0]], "#3a2c22"); poly([[-20, 1960], [1100, 1960], [X1, Y1], [X0, Y1]], "#7d6249"); for (let i = 1; i < 5; i++) line([[lerp(X0, X1, i / 5), Y1], [lerp(-20, 1100, i / 5), 1960]], "#5e4836", 6);
      clip(() => { g.beginPath(); g.rect(X0, Y0, X1 - X0, Y1 - Y0); }, () => { bgd("sky"); rect(X0, 1060, 800, 200, "#a9a59b"); pic("me_worry", 420, 1150, 400, { r: 0.03 * Math.sin(T * 6) }); bag(730, 1134, 1.12, T, { look: [-0.4, -0.2], m: -0.6, r: 0.03 * Math.sin(T * 5 + 1) }); }); g.beginPath(); g.rect(X0, Y0, X1 - X0, Y1 - Y0); g.strokeStyle = WH; g.lineWidth = 10; g.stroke();
      const e = A("vo03", 4) + 0.05; [[540, 1345, 70, 0], [500, 1470, 116, 0.2], [570, 1640, 176, 0.4], [520, 1860, 250, 0.6]].forEach(([x, y, s, d], i) => { if (T > e + d) note("else?", x, y, s, ["#8a725c", "#a98d72", "#cdb395", WH][i]); }); put("moth", 540 + 330 * Math.sin(T * 2.6), 1440 + 90 * Math.sin(T * 5.2), { sx: 0.4 + 0.6 * Math.abs(Math.sin(T * 26)), sy: 1 });
      heads(t, [["c1", A("vo03", 0), 99, -0.018], ["c2", A("vo03", 3), 99, 0.012]]);
    } },
    { at: A("vo04", 0) - 0.34, from: "t", draw: (t) => { // up the tower
      const T = on2(t), k = pr(t, A("vo04", 0) - 0.15, 1.35, E.io); bgd("sky"); [[140, 700, 1], [900, 1000, 0.8], [160, 1500, 0.9]].forEach(([x, y, s], i) => { const Y = mod(y + 1500 * k, 1900); [[-60, 0, 60], [0, -34, 74], [70, 0, 58]].forEach(([a, b, r]) => circ(x + a * s, Y + b * s, r * s, WH)); }); at2(540, 1980 + 760 * k, () => put("tower", 0, 0));
      const cy = lerp(1840, 1130, k); at2(690, cy, () => { line([[0, -270], [0, -1600]], C.ink, 8); put("cabin", 0, 0); clip(() => { g.beginPath(); g.rect(-116, -236, 232, 206); }, () => { pic("me_up", -40, 150, 230); bag(64, -32, 0.6, T, { look: [0, -0.9], o: 0.4 }); }); }, { s: 1.35 }); for (let i = 0; i < 5; i++) { const y = mod(i * 420 + 2600 * k, 2000); line([[250, y], [250, y + 120]], WH, 9); line([[930, y + 180], [930, y + 300]], WH, 9); }
      heads(t, [["d1", A("vo04", 0), 99, -0.018], ["d2", A("vo04", 1), 99, 0.012]]);
    } },
    { at: A("vo04", 2) - 0.18, from: "b", jolt: [A("vo04", 13)], draw: (t) => { // the home opens like a pop-up card
      const T = on2(t), a = A("vo04", 2) + 0.05, k = pr(t, a, 0.6, E.back), n = A("vo04", 4) - 0.1, I = (i) => n + i * 0.44, S = (i) => drop(t, I(i)); bgd("mustard"); at2(0, 1130, () => put("flr", 0, -1130), { sy: 1 }); at2(540, 1140, () => put("wall", -540, -1140), { sy: Math.max(0.03, k) });
      if (k > 0.8) { rect(420, 740, 250, 250, WH, 6); rect(436, 756, 218, 218, "#bfdcd8"); [[400, 1], [690, -1]].forEach(([x, d]) => shape(`M${x} 724h${d * 96}q${-d * 14} 150 ${d * 6} 300h${-d * 102}Z`, C.red)); rect(380, 712, 330, 18, C.ink, 8); }
      if (T > I(1)) put("tv", 230, 860, { s: 0.92 * S(1) }); if (T > I(3)) { put("frame", 860, 840, { s: S(3), r: 0.03 }); bag(860, 918, 0.42 * S(3), T, { look: [0, 0] }); } if (T > I(0)) pic("sofa", 300, 1600, 500, { s: S(0) }); if (T > I(2)) put("lampf", 590, 1480, { s: S(2) * 0.92 }); if (T > I(4)) put("bed", 770, 1730, { s: 0.84 * S(4) }); if (T > I(5)) { put("table", 270, 1780, { s: S(5) }); put("mug", 320, 1618, { s: S(5) }); } if (T > I(6)) pic("pot", 680, 1420, 130, { s: S(6) });
      if (T > A("vo04", 12)) pic("me_up", 480, 1900 - 20 * Math.abs(Math.sin(T * 9)), 300, { s: drop(t, A("vo04", 12)) }); bag(T < I(4) ? 760 : 850, T < I(4) ? 1700 : 1610, 0.95, T, { look: [-0.7, -0.2], o: T > I(4) ? 0.6 : 0, r: T > I(4) ? 0.1 * Math.sin(T * 12) : 0 });
      heads(t, [["d3", A("vo04", 4), 99, -0.018]]); heads(t, [["d4", A("vo04", 7), A("vo04", 12) - 0.04, 0.01], ["d5", A("vo04", 12), 99, 0.012]].filter((x) => T >= x[1] - 0.02 && T < x[2]), 60, 446);
    } },
    { at: A("vo05", 0) - 0.34, from: "l", jolt: [A("vo05", 12)], draw: (t) => { // 636 sq ft and one phone
      const T = on2(t), k = pr(t, A("vo05", 0), 1.2, E.io), n = A("vo05", 7) - 0.1, p = A("vo05", 11), f = T > p; bgd("teal"); put("wood", 0, 0); rect(-20, 1000, 1120, 16, "rgba(20,60,56,.25)");
      { const x1 = lerp(-40, 1010, k * (1 - pr(t, n, 0.4, E.io))); rect(-40, 832, x1 + 40, 76, C.must, 6); for (let i = 0; i * 34 < x1; i++) rect(i * 34, 832, 5, i % 5 ? 24 : 46, C.ink); rect(x1 - 6, 812, 26, 116, C.greyD, 6); if (k > 0.98) { rect(-40, 832, 0, 0, C.must); } }
      const jig = f ? 10 * Math.sin(T * 60) : 0; if (T > n) { const up = pr(t, p - 0.05, 0.3, E.back), y = 1500 - 390 * up; pic("phone", 760 + jig, y + 130, 170, { r: 0.16 + 0.05 * Math.sin(T * 40) * (f ? 1 : 0) }); if (f) { rect(706 + jig, y - 130, 116, 200, "#8fb4e6", 8); at2(760 + jig, y - 30, () => { circ(0, 0, 38, C.leaf); note("me", 0, 14, 42, WH); }); [-1, 1].forEach((d) => [0, 1].forEach((i) => { g.beginPath(); g.arc(760, y - 20, 150 + i * 40, d < 0 ? Math.PI - 0.4 : -0.4, d < 0 ? Math.PI + 0.4 : 0.4); g.strokeStyle = C.must; g.lineWidth = 14; g.lineCap = "round"; g.stroke(); })); put("bz", 540, y - 90, { s: drop(t, p), r: 0.1 }); } }
      pic("sofa", 640, 1760, 860); if (T < n) { pic("me_calm", 560, 1640, 400, { r: 0.03 * Math.sin(T * 5) }); bag(860, 1620, 1.0, T, { look: [-0.6, 0], r: 0.03 * Math.sin(T * 5 + 1) }); } else { pic(f ? "me_up" : "me_worry", 260, f ? 1860 : 1840, f ? 360 : 450, { r: 0.04 * Math.sin(T * (f ? 9 : 16)) }); bag(560, 1620, 1.0, T, { look: f ? [0.8, -0.6] : [-0.7, 0], o: f ? 0.5 : 0, m: f ? 1 : 1.6 }); }
      heads(t, [["e1", A("vo05", 0) - 0.05, 99, -0.018], [T >= n ? "e3" : "e2", T >= n ? n + 0.1 : A("vo05", 3), 99, 0.012]]);
    } },
    { at: A("vo06", 0) - 0.34, from: "r", draw: (t) => { // no brochure
      const T = on2(t), a = A("vo06", 7), u = pr(t, A("vo06", 9) + 0.1, 0.45, E.in); bgd("red"); put("wood", 0, 0); { const y = A("vo06", 5) - 0.1; put("tower", 610, 1770, { s: 0.4 }); [-46, 14].forEach((q) => { eye(610 + q, 850, 26, T > a ? [-0.2, 0.5] : [-0.5, 0.8], { lid: blink(T, 0.2), sk: C.tealS }); }); mouth(594, 912, 50, T > y && T < y + 0.5 ? 0.7 : 0, 1.2); if (T > y) { rect(500, 1000, 226, 40, C.must); at2(612, 1020, () => { [-1, 1].forEach((d) => shape(`M0 0L${d * 104} -58V58Z`, C.must)); circ(0, 0, 26, C.mustS); }, { s: drop(t, y) }); at2(850, 760, () => { circ(0, 0, 122, WH); circ(0, 0, 108, C.forest); word("2021", 0, 34, 92, WH); }, { s: drop(t, y), r: 0.14 }); } } if (T > a) at2(600 + 900 * u, 1070 - 500 * u, () => { put("broch", 0, 0); if (T > a + 0.28) put("cross", 0, 20, { s: 1.7 * drop(t, a + 0.28) }); }, { r: 0.05 + 2.2 * u + 0.02 * Math.sin(T * 4), s: 1.08 * drop(t, a) });
      pic(T > a ? "me_sulk" : "me_calm", 250, 1900, 470, { r: 0.02 * Math.sin(T * 6) }); bag(860, 1800, 1.15, T, { look: [-0.5, -0.8], o: T > a ? 0.3 : 0 });
      heads(t, [["f1", A("vo06", 1), 99, -0.018], ["f2", a, 99, 0.012]]);
    } },
    { at: A("vo06", 11) - 0.3, from: "l", jolt: [A("vo06", 13)], draw: (t) => { // open everything
      const T = on2(t), a = A("vo06", 13) - 0.12, k = pr(t, a, 0.32, E.back), b = A("vo06", 14) - 0.12, c = A("vo06", 16) - 0.1, v = pr(t, c, 0.25, E.back), w = T > c; bgd("cream"); rect(-20, 1240, 1120, 500, "#dfe9e4"); for (let i = 0; i < 9; i++) line([[i * 135, 1240], [i * 135, 1730]], "#c4d6cf", 5); [1400, 1560].forEach((y) => line([[-20, y], [1100, y]], "#c4d6cf", 5)); put("wood", 0, 0);
      const cx = 330; put("cup", cx, 1760, { sx: 1.04, sy: 1.3 }); if (k > 0.1) { bag(cx, 1726, 1.62, T, { look: [0.6, -0.1], o: 0.7, r: 0.03 * Math.sin(T * 14) }); word("BOO!", cx, 960, 190, C.must); } [-1, 1].forEach((d) => at2(cx + d * 277, 1760, () => put("cdoor", 0, 0), { sx: -d * Math.max(0.12, Math.abs(1 - 1.12 * k)) * (k > 0.89 ? -1 : 1) * 1.04, sy: 1.3 }));
      if (T > b - 0.1) { at2(820, 1770, () => { put("loo", 0, 0); put("lever", 96, -470, { r: 0.1 + 0.9 * v }); [-44, 44].forEach((q) => eye(q, -446, 27, w ? [0, -0.8] : [0.5, -0.6], { lid: blink(T, 0.3), sk: "#e8e0cd" })); mouth(0, -386, 50, w ? 0.8 : 0, 1); if (w) { for (let i = 0; i < 9; i++) { const p = mod(T * 1.5 + i / 9, 1), d = (i - 4) * 46; at2(d * (0.4 + p), -330 - 330 * Math.sin(p * Math.PI) * (1 - Math.abs(i - 4) * 0.1), () => shape("M0 -30C22 0 22 20 0 22C-22 20 -22 0 0 -30Z", i % 2 ? "#5bb5d6" : "#8fdfe8"), { s: 1.2 }); } } }, { s: 1.12 * drop(t, b - 0.08) }); if (w) at2(850, 920, () => { word("WHOOSH", 0, 0, 96, C.blue); }, { r: -0.08, s: drop(t, c) }); }
      heads(t, [[T >= b ? "f4" : "f3", T >= b ? b : A("vo06", 11), 99, -0.012]]);
    } },
    { at: A("vo07", 0) - 0.34, from: "b", draw: (t) => { // the station next door
      const T = on2(t), h = A("vo07", 8) - 0.08, m = A("vo07", 9) - 0.05, tr = pr(t, A("vo07", 0), 1.6, E.out); bgd("blue"); [[90, 900, 150, 900], [900, 980, 170, 800], [300, 1010, 120, 760]].forEach(([x, y, w, q], i) => { rect(x, y, w, q, ["#4c84cc", "#4c84cc", "#5a90d4"][i]); for (let j = 0; j < 8; j++) for (let l = 0; l < 3; l++) rect(x + 18 + l * 42, y + 24 + j * 62, 26, 34, (j + l + i) % 3 ? "#7fa9de" : C.must); });
      put("road", 0, 0); const hop = T > h ? 26 * Math.abs(Math.sin((T - h) * 9)) * Math.exp(-(T - h) * 1.4) : 0; at2(520, 1390 - hop, () => { put("stat", 0, 0); [-80, 80].forEach((q) => eye(q, -100, 42, T > h ? [0, 0.2] : [0.7, 0.3], { lid: blink(T, 0.4), sk: "#3d7f79" })); mouth(0, -16, 84, T > h && T < h + 0.6 ? 0.8 : 0, 1.4); put("ah", 0, 66, { s: 0.98 }); }, { s: 1.22 }); put("train", lerp(-500, 250, tr), 1812, { s: 0.98 }); [-300, -60, 180].forEach((q) => { const x = lerp(-500, 250, tr) + q; circ(x, 1812, 26, C.greyD); });
      pic("me_pick", 940, 1880, 270, { f: -1, r: 0.03 * Math.sin(T * 7) }); bag(760, 1850, 0.95, T, { look: [-0.7, -0.8], o: T > h ? 0.6 : 0 }); if (T > m) { put("g3", 520, 860, { s: drop(t, m), r: -0.03 }); put("play", 866, 850, { s: 0.95 * drop(t, m + 0.1) * (1 + 0.06 * Math.sin(T * 12)) }); }
      heads(t, [["g1", A("vo07", 0), 99, -0.012], ["g2", A("vo07", 5), 99, 0.012]]);
    } },
    { at: A("vo08", 0) - 0.34, from: "r", draw: (t) => { // comment, then follow
      const T = on2(t), a = A("vo08", 1) - 0.1, b = A("vo08", 4) - 0.12, c = A("vo08", 7) - 0.12, n = clamp(Math.floor((T - a) / 0.09) + 1, 0, 4); bgd("leaf"); put("wood", 0, 0); if (T > A("vo08", 0) - 0.2) at2(560, 810, () => { put("bubl", 0, 0, { s: 1.25 }); word("VIIA".slice(0, n), -14, 74, 220, C.ink, { ls: 10 }); if (n < 4 && Math.floor(T * 6) % 2) rect(190, -110, 12, 190, C.red); }, { s: drop(t, A("vo08", 0) - 0.2), r: -0.02 });
      if (T > b) { const w = pr(t, b, 0.4, E.back); at2(710, 1440, () => put("plan", 0, 0), { sx: Math.max(0.08, w) * 1.12, sy: 1.12, r: 0.04 + 0.02 * Math.sin(T * 5) }); } pic(T > b ? "me_tada" : "me_calm", 230, T > b ? 1880 : 1900, T > b ? 380 : 450, { r: 0.03 * Math.sin(T * 8) }); bag(930, 1890, 0.88, T, { look: [-0.6, -0.7], o: T > b ? 0.4 : 0 });
      heads(t, T < c ? [["h1", A("vo08", 0), 99, -0.018], ["h2", A("vo08", 2), 99, 0.012]] : [["z1", c, 99, -0.018], ["z2", A("vo08", 8) - 0.05, 99, 0.012]]);
    } },
    { at: A("vo09", 0) - 0.34, from: "t", draw: (t) => { // whose bed?
      const T = on2(t), k = A("vo09", 3) - 0.1; bgd("navy"); shape("M900 640A92 92 0 1 0 970 780A76 76 0 1 1 900 640Z", C.must); [[160, 700], [380, 620], [640, 700], [540, 900], [120, 960]].forEach(([x, y], i) => circ(x, y, 7 + 2 * Math.sin(T * 4 + i), WH)); put("wood", 0, 0); put("lampf", 130, 1740, { s: 1.1 }); at2(660, 1770, () => { put("bed", 0, 0); at2(110, -232, () => bag(0, 0, 1.12, T, { mask: 1, m: 1, o: 0.18 + 0.18 * Math.sin(T * 4) }), { r: -1.36 }); put("quilt", 0, 0, { sy: 1 + 0.035 * Math.sin(T * 4) }); }, { s: 1.24 }); [0, 1, 2].forEach((i) => { const p = mod(T * 0.7 + i / 3, 1); word("Z", 640 + 130 * p + 20 * Math.sin(p * 9), 1330 - 330 * p, 60 + 60 * p, `rgba(251,246,234,${Math.sin(p * Math.PI)})`); }); pic("me_sulk", 230, 1900, 430, { r: 0.02 * Math.sin(T * 14) });
      heads(t, [["i1", A("vo09", 0), 99, -0.018], ["i2", k, 99, 0.012]]);
    } },
    { at: F - 0.5, from: "l", draw: (t) => { hook(t - F, t); heads(t, [["a1", -1, 99, -0.012], ["a2", -1, 99, 0.012]]); } },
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
