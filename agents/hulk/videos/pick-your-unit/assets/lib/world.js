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
  // ==================== Same floor, same size, same price: which home would you pick? ====================
  // Four doors wave at a buyer -> A, by the lift: quick mornings, ding all night -> B, opposite the bin room -> C, the corner: windows, air, sun on more walls -> D, west: the sun comes to tea -> the floor plan knew all of it -> find the lift, the bin room, north -> A, B, C or D? -> the doors again, loops.
  const PICS = ["me_back", "me_sulk", "me_tada", "me_up", "me_worry", "me_calm", "me_grump", "me_pick", "nine", "mum", "boy", "nbsing", "agent", "mag", "tape", "sofa", "pot", "dogrun", "tw", "phone", "tree0", "tree1"];
  const PAPERS = ["red", "kraft", "teal", "mustard", "sky", "forest", "blue", "ink", "leaf", "cream", "navy"];
  const A = (v, i, d = 0) => at(v, i) + d;
  const WH = "#fbf6ea", DO = [["A", "#3b6fb5", "#28508a"], ["B", "#6b9a4c", "#4c7434"], ["C", "#efb136", "#c98d1d"], ["D", "#e4512b", "#b93c1d"]];

  function props() {
    DO.forEach(([n, c, d], i) => { cut("door" + n, [-124, -900, 124, 10], () => { rect(-116, -890, 232, 896, WH); rect(-98, -872, 196, 878, c); rect(-74, -520, 148, 200, d, 6); rect(-74, -270, 148, 230, d, 6); circ(72, -430, 15, C.must); }, { dots: 0.26, vol: 0.34, ss: 1.4 }); label("L" + n, n, 128, "cream", C.ink, { al: 0.5 }); label("T" + n, "HOME " + n, 176, ["blue", "leaf", "mustard", "red"][i], i === 2 ? C.ink : C.cream); });
    cut("lift", [-240, -960, 240, 10], () => { rect(-230, -950, 460, 956, "#8d8f94"); rect(-190, -800, 380, 806, "#4c4a47"); }, { dots: 0.2, vol: 0.3, ss: 1.3 }); cut("ldoor", [-98, -800, 98, 8], () => { rect(-93, -796, 186, 802, "#c9c3b4"); [-50, 0, 50].forEach((x) => rect(x - 3, -770, 6, 750, "rgba(90,88,84,.28)")); }, { dots: 0.18, vol: 0.3, ss: 1.3 });
    cut("ding", [-190, -150, 190, 150], () => { const P = []; for (let i = 0; i < 26; i++) { const r = i % 2 ? 0.74 : 1, a = (i / 26) * TAU; P.push([Math.cos(a) * 182 * r, Math.sin(a) * 142 * r]); } poly(P, C.must); word("DING!", 0, 36, 104, C.ink); }, {});
    cut("bed", [-330, -250, 330, 20], () => { rect(-320, -150, 640, 150, C.blue, 40); rect(-320, -150, 640, 50, WH, 25); for (let i = 0; i < 6; i++) circ(-250 + i * 100, -50, 14, "#8fb4e6"); [-290, 290].forEach((x) => rect(x - 14, -10, 28, 26, "#6b3d1e")); }, {}); cut("head", [-340, -420, 340, 10], () => rect(-330, -410, 660, 416, "#a9632f", 60), { dots: 0.26 });
    cut("bin", [-170, -450, 170, 20], () => { shape("M-140 -360H140L112 0H-112Z", C.leaf); rect(-156, -410, 312, 60, C.leafS, 22); rect(-60, -438, 120, 34, C.leafS, 12); [-90, 90].forEach((x) => circ(x, 0, 26, C.ink)); [-60, 0, 60].forEach((x) => rect(x - 6, -300, 12, 200, C.leafS, 6)); }, {});
    cut("bag", [-70, -130, 70, 10], () => { shape("M-26 -92C-80 -70 -78 4 -40 4H40C78 4 80 -70 26 -92Z", C.ink); shape("M-26 -92L-44 -124L0 -106L44 -124L26 -92Z", C.ink); }, { edge: 6 });
    cut("cloud", [-150, -120, 150, 120], () => { [[-70, 0, 74, 64], [0, -40, 86, 72], [72, 0, 72, 62], [0, 40, 100, 62]].forEach(([x, y, a, b]) => ell(x, y, a, b, "#a9c26a")); }, { edge: 6, dots: 0.2, vol: 0.2 });
    cut("teh", [-90, -250, 90, 10], () => { shape("M-78 -240H78L58 6H-58Z", "#d8ecec"); shape("M-70 -196H70L54 0H-54Z", "#c98a4b"); [[-34, -160, 0.2], [26, -170, -0.3], [-4, -110, 0.5]].forEach(([x, y, r]) => at2(x, y, () => rect(-24, -24, 48, 48, "rgba(255,255,255,.75)", 8), { r })); line([[20, -100], [54, -246]], C.red, 12); }, { ss: 2 });
    cut("table", [-330, -60, 330, 330], () => { [-240, 240].forEach((x) => rect(x - 15, 0, 30, 326, "#7a4a24")); rect(-320, -44, 640, 50, "#a9632f", 16); }, {});
    cut("tower", [-110, -760, 110, 10], () => { rect(-100, -740, 200, 746, "#5fa8a0"); for (let j = 0; j < 9; j++) for (let i = 0; i < 3; i++) rect(-78 + i * 56, -716 + j * 80, 42, 50, (i + j) % 3 ? "#f4c65a" : "#cfe2e6"); }, {});
    // the floor plan: D fills the west end; lift beside A; bin room opposite B; C on the north-east corner
    const PL = () => { const IK = C.ink, wall = (x, y, w, h, c) => { rect(x, y, w, h, IK); rect(x + 9, y + 9, w - 18, h - 18, c); }; wall(-440, -340, 230, 680, "#f0b39f"); wall(-219, -340, 190, 280, "#b9cde8"); wall(-38, -340, 130, 280, "#c9c3b4"); wall(83, -340, 170, 280, "#c6d9ae"); wall(244, -340, 196, 280, "#f6dc9c"); rect(-219, -69, 659, 138, IK); rect(-210, -60, 641, 120, WH); wall(-219, 60, 311, 280, "#e6dfd0"); wall(83, 60, 170, 280, "#a9c26a"); wall(244, 60, 196, 280, "#e6dfd0");
      const win = (x, y, w, h) => { rect(x, y, w, h, "#7fd0e0"); }; win(-446, -250, 22, 140); win(-446, 90, 22, 140); win(280, -346, 120, 22); win(424, -290, 22, 170); win(-180, -346, 110, 22); win(110, -346, 110, 22); [[-150, -64], [150, -64], [320, -64], [-214, -20]].forEach(([x, y]) => (x === -214 ? rect(x - 8, y, 22, 60, WH) : rect(x - 30, y - 8, 60, 22, WH)));
      word("D", -325, 40, 130, IK); word("A", -124, -160, 120, IK); word("B", 168, -160, 120, IK); word("C", 342, -160, 120, IK); word("LIFT", 27, -178, 50, IK); word("BIN", 168, 190, 54, IK); word("ROOM", 168, 246, 54, IK); word("corridor", 100, 18, 54, "#8a7a60", { f: "CaveatBrush" }); };
    sheet("plan", "cream", rag(-500, -470, 500, 480, 5, 9), { edge: 12, then: () => { word("FLOOR PLAN, LEVEL 12", -440, -385, 60, C.ink, { al: "left" }); at2(0, 14, PL); at2(410, -404, () => { circ(0, 0, 46, WH); poly([[0, -58], [20, 8], [0, -4], [-20, 8]], C.red); word("N", 0, 44, 42, C.ink); }); } });
    cut("bubl", [-250, -100, 250, 130], () => { shape("M-200 -90H200Q240 -90 240 -50V40Q240 80 200 80H-110L-160 124L-160 80H-200Q-240 80 -240 40V-50Q-240 -90 -200 -90Z", WH); }, { edge: 6, dots: 0.12, vol: 0.14 }); cut("bubr", [-250, -100, 250, 130], () => { shape("M-200 -90H200Q240 -90 240 -50V40Q240 80 200 80H160L160 124L110 80H-200Q-240 80 -240 40V-50Q-240 -90 -200 -90Z", "#d6ecc8"); }, { edge: 6, dots: 0.12, vol: 0.14 });
    sheet("floor", "ink", rag(-60, 1716, 1140, 2040, 8)); sheet("wood", "kraft", rag(-60, 1716, 1140, 2040, 4));
    label("a1", "WHICH HOME", 162, "cream"); label("a2", "WOULD YOU PICK?", 128, "red", C.cream); label("s1", "SAME FLOOR", 66, "mustard", C.ink, { al: 0.5 }); label("s2", "SAME SIZE", 66, "teal", C.cream, { al: 0.5 }); label("s3", "SAME PRICE", 66, "red", C.cream, { al: 0.5 });
    label("b1", "BY THE LIFT.", 126, "cream"); label("b2", "DING. ALL NIGHT.", 120, "mustard"); label("lf", "LIFT", 90, "ink", C.cream, { al: 0.5 });
    label("c1", "BY THE BIN ROOM.", 112, "cream"); label("c2", "A LONG SMELL.", 130, "ink", C.cream); label("br", "BIN ROOM", 66, "ink", C.cream, { al: 0.5 });
    label("d1", "ON THE CORNER.", 118, "cream"); label("d2", "MORE SUN, TOO.", 126, "ink", C.cream);
    label("e1", "FACES WEST.", 126, "cream"); label("e2", "VERY HOT TEATIME.", 110, "ink", C.cream);
    label("f1", "THE SECRET?", 152, "cream"); label("f2", "THE FLOOR PLAN KNEW.", 104, "red", C.cream);
    label("g1", "FIND THE LIFT.", 150, "cream"); label("g2", "FIND THE BIN ROOM.", 122, "leaf", C.cream); label("g3", "FIND NORTH.", 156, "red", C.cream);
    label("h1", "A, B, C OR D?", 160, "cream"); label("h2", "TELL US BELOW.", 140, "red", C.cream);
    label("z1", "FOLLOW", 132, "ink", C.cream); label("z2", "SENANGHOMES", 132, "red", C.cream); label("z3", "for more information like this", 66, "cream", C.ink, { f: "CaveatBrush" });
  }

  const PER = 1.6; // the doors hop A, B, C, D, then again
  const face = (x, y, r, look, o = {}) => { [-1, 1].forEach((q) => eye(x + q * r * 1.28, y, r, look, o)); };
  function doors(T, t, y, hop = 1) { DO.forEach(([n, , d], i) => { const q = mod(T / PER - i * 0.25, 1), h = hop * (q < 0.25 ? Math.sin((q / 0.25) * Math.PI) : 0), x = 138 + i * 268; at2(x, y - 74 * h, () => { put("door" + n, 0, 0); face(0, -740, 37, [clamp((540 - x) / 420, -0.7, 0.7), 0.55], { lid: blink(t, 0.55 + i * 0.2), sk: d }); mouth(0, -650, 60, h > 0.2 ? 0.75 : 0, 1.3); }, { r: 0.03 * h * (i % 2 ? 1 : -1), sy: 1 + 0.03 * h }); put("L" + n, x, y - 962 - 74 * h, { r: (i % 2 ? 0.05 : -0.05) + 0.06 * h, s: 1 + 0.12 * h }); }); }
  function hook(u, t) { const T = on2(u); bgd("sky"); rect(-20, 700, 1120, 30, "#8fbdb6"); put("wood", 0, 0); doors(T, u, 1740); const k = Math.floor(mod(T / PER, 1) * 4), X = [-0.5, -0.17, 0.17, 0.5][k]; pic("me_back", 520 + 60 * X, 1960, 560, { r: 0.07 * X, f: X < 0 ? -1 : 1 }); }
  const sun = (x, y, r, T, o = {}) => at2(x, y, () => { for (let i = 0; i < 12; i++) at2(0, 0, () => poly([[r + 10, -r * 0.18], [r * 1.52, 0], [r + 10, r * 0.18]], C.red), { r: (i / 12) * TAU + T * 0.4 }); circ(0, 0, r + 8, WH); circ(0, 0, r, C.must); face(0, -r * 0.12, r * 0.25, o.look || [0, 0.3], { lid: o.lid || 0, sk: C.mustS }); mouth(0, r * 0.4, r * 0.5, o.open || 0, 1.4); });

  const SC = [
    { at: 0, draw: (t) => { hook(t, t); heads(t, [["a1", -1, 99, -0.018], ["a2", -1, 99, 0.012]]); [["s1", 1, 170, 0], ["s2", 3, 560, 1], ["s3", 5, 890, 2]].forEach(([n, i, x], k) => { const a = A("vo01", i); if (on2(t) > a - 0.02) put(n, [180, 535, 890][k], [1376, 1316, 1376][k], { s: drop(t, a), r: [-0.07, 0.03, 0.07][k] }); }); } },
    { at: A("vo02", 0) - 0.34, from: "r", jolt: [A("vo02", 11)], draw: (t) => {
      const T = on2(t), n = A("vo02", 11) - 0.22, nt = T > n, L0 = A("vo02", 2); bgd(nt ? "navy" : "sky"); if (!nt) sun(600, 780, 80, T); else { shape("M880 690A92 92 0 1 0 950 830A76 76 0 1 1 880 690Z", C.must); [[640, 720], [760, 860], [1000, 940], [600, 940]].forEach(([x, y], i) => circ(x, y, 7 + 2 * Math.sin(T * 4 + i), WH)); } put("wood", 0, 0);
      const q = nt ? mod(T - n, 0.95) : 0, op = nt ? Math.sin(clamp(q / 0.8) * Math.PI) : pr(t, A("vo02", 7) - 0.1, 0.35, E.io) * (1 - pr(t, A("vo02", 10) + 0.05, 0.3, E.io)); put("lift", 260, 1730); rect(76, 936, 368, 794, "#f4e2b0"); if (!nt && T > A("vo02", 7) + 0.1) pic("me_tada", 260, 1716, 300, { r: 0.03 * Math.sin(T * 9) }); clip(() => { g.beginPath(); g.rect(72, 930, 376, 802); }, () => { put("ldoor", 166 - 170 * op, 1730); put("ldoor", 354 + 170 * op, 1730); }); put("lf", 260, 850, { s: drop(t, L0) || 1 });
      if (!nt) { const u = pr(t, A("vo02", 7) - 0.25, 0.4, E.io); put("doorA", 800, 1736); put("LA", 800, 770 + 0, { r: 0.04 }); face(800, 996, 37, [-0.8, 0.3], { lid: blink(t, 0.6), sk: C.blueS }); mouth(800, 1086, 60, 0, 1.2); if (u < 1) pic("me_tada", lerp(860, 330, u), 1780 - 30 * Math.abs(Math.sin(u * 9)), 330, { f: -1 }); arrow(640, 1560, 500, 1560, pr(t, L0, 0.3) * (u > 0 ? 0 : 1), C.red, 18, 0); }
      else { put("head", 790, 1640, { s: 0.92 }); pic("me_sulk", 790, 1700 - 10 * hit(q, 0.02, 0.4), 470, { r: 0.04 * hit(q, 0.02, 0.5) * Math.sin(T * 40) }); put("bed", 790, 1760, { s: 0.92 }); if (q < 0.62) { put("ding", 330, 1330, { s: (q < 0.07 ? 1.35 : 1.08) * (1 + 0.04 * Math.sin(T * 40)), r: -0.12 }); } }
      heads(t, [["TA", A("vo02", 0) - 0.1, 99, -0.02]]); heads(t, [["b1", A("vo02", 3), n, 0.012], ["b2", n + 0.05, 99, 0.012]].filter((x) => (nt ? x[0] === "b2" : x[0] === "b1")), 60, 478);
    } },
    { at: A("vo03", 0) - 0.34, from: "l", draw: (t) => {
      const T = on2(t), w = A("vo03", 7) - 0.15, s = A("vo03", 11) - 0.05, u = pr(t, w, 0.75, E.io), v = pr(t, w + 0.95, 0.5, E.io), k = pr(t, s, 1.5, E.io); bgd("cream"); rect(-20, 700, 1120, 26, "#cdbf9d"); put("wood", 0, 0); put("doorB", 180, 1736); put("LB", 180, 770, { r: -0.05 }); face(180, 996, 37, [0.9, 0.1], { lid: k > 0.8 ? 0.6 : blink(t, 0.6), sk: "#4c7434" }); mouth(180, 1088, 60, 0, k > 0.7 ? -1.6 : 1);
      rect(690, 830, 420, 906, WH); rect(708, 848, 402, 888, "#4c4a47"); put("br", 890, 776, { r: 0.03 }); at2(890, 1740, () => { put("bin", 0, 0, { s: 0.98 }); face(0, -220, 40, [-0.8, 0.1], { lid: blink(t, 0.8), sk: C.leafS }); mouth(0, -130, 66, k > 0 ? 0.6 : 0, 1.2, C.ink); }, { r: 0.02 * Math.sin(T * 9) * (k > 0 ? 1 : 0) }); [0, 1, 2].forEach((i) => { const a = T * 5 + i * 2.1; circ(890 + 130 * Math.cos(a), 1250 + 40 * Math.sin(a * 1.7), 8, C.ink); });
      if (k > 0) { const P = []; for (let i = 0; i <= 40; i++) { const f = i / 40; if (f > k) break; P.push([lerp(890, 330, f), lerp(1300, 1440, f) + 60 * Math.sin(f * 13 - T * 6)]); } if (P.length > 1) { strip(P, "#a9c26a", 92, 8); const [x, y] = P[P.length - 1]; put("cloud", x, y, { s: 0.92 }); face(x, y - 14, 26, [-0.8, 0], { sk: "#8aa04e" }); mouth(x, y + 34, 50, 0, 1.5); } }
      const x = lerp(330, 640, u) - 330 * v; pic(k > 0.55 ? "me_worry" : "me_tada", x, k > 0.55 ? 1960 : 1870 - 18 * Math.abs(Math.sin((u + v) * 12)), k > 0.55 ? 470 : 330, { f: v > 0 ? -1 : 1, r: k > 0.55 ? 0.03 * Math.sin(T * 20) : 0 }); const f = pr(t, w + 0.75, 0.35); if (f < 1) put("bag", lerp(x + 130, 890, f), lerp(1840, 1380, f) - 220 * Math.sin(f * Math.PI), { r: f * 5 });
      heads(t, [["TB", A("vo03", 0) - 0.1, 99, -0.02]]); heads(t, [k > 0 ? ["c2", s, 99, 0.012] : ["c1", A("vo03", 3), 99, 0.012]], 60, 478);
    } },
    { at: A("vo04", 0) - 0.34, from: "b", draw: (t) => {
      const T = on2(t), w = A("vo04", 6) - 0.08, a = A("vo04", 9) - 0.08, s = A("vo04", 11) - 0.1, h = pr(t, s, 0.8); bgd("cream"); const wl = [[-20, 560], [540, 720], [540, 1500], [-20, 1760]], wr = [[1100, 560], [540, 720], [540, 1500], [1100, 1760]]; poly(wl, "#f3dfae"); poly(wr, "#ead09a"); poly([[-20, 1760], [540, 1500], [1100, 1760], [1100, 1960], [-20, 1960]], "#b98d5a"); line([[540, 716], [540, 1504]], "#c9ae78", 6);
      const LX = (f) => lerp(-20, 540, f), RX = (f) => lerp(1100, 540, f), yT = (f) => lerp(560, 720, f), yB = (f) => lerp(1760, 1500, f), Q = (X, f0, f1) => [[X(f0), lerp(yT(f0), yB(f0), 0.2)], [X(f1), lerp(yT(f1), yB(f1), 0.2)], [X(f1), lerp(yT(f1), yB(f1), 0.72)], [X(f0), lerp(yT(f0), yB(f0), 0.72)]];
      [[LX, 0.12, 0.42, 0], [RX, 0.12, 0.42, 1], [LX, 0.56, 0.86, 2], [RX, 0.56, 0.86, 3]].forEach(([X, f0, f1, i]) => { const c = w + (i - 1) * 0.16; if (i > 0 && T < c) return; const q = Q(X, f0, f1); papr(q, "sky", { edge: 13 }); clip(() => path(q), () => { poly([[q[0][0], 1300], [q[1][0], 1230], [q[1][0], 1500], [q[0][0], 1700]], C.leaf); if (h > 0) { g.globalAlpha = h; poly(q, "#f6a54a"); g.globalAlpha = 1; sun((q[0][0] + q[1][0]) / 2 + 0, lerp(1400, 1060, h) - 60, 62, T, {}); } }); const m = (k) => [[lerp(q[0][0], q[1][0], k), lerp(q[0][1], q[1][1], k)], [lerp(q[3][0], q[2][0], k), lerp(q[3][1], q[2][1], k)]]; line(m(0.5), WH, 9, "butt"); if (T > a && h < 0.5) { const d = X === LX ? 1 : -1, e = m(X === LX ? 0.02 : 0.02); at2(e[0][0], e[0][1], () => shape(`M0 0C${d * (60 + 24 * Math.sin(T * 7 + i))} 60 ${d * (110 + 40 * Math.sin(T * 6 + i))} 190 ${d * (70 + 50 * Math.sin(T * 7 + i))} 330L0 ${e[1][1] - e[0][1]}Z`, "rgba(251,246,234,.92)")); } });
      if (T > a && h < 0.6) [0, 1, 2].forEach((i) => { const p = mod(T * 0.8 + i / 3, 1); curve(`M${-200 + 1300 * p} ${1300 + i * 90}q60 -50 120 0t120 0`, `rgba(251,246,234,${0.95 * Math.sin(p * Math.PI)})`, 13); });
      if (h > 0) { g.save(); g.globalAlpha = 0.42 * h; poly(wl, "#e4512b"); poly(wr, "#e4512b"); g.restore(); [[120, 1560], [960, 1560], [330, 1470], [760, 1470]].forEach(([x, y], i) => { const p = mod(T * 0.9 + i * 0.27, 1); curve(`M${x} ${y - 120 * p}q24 -34 0 -68t0 -68`, `rgba(228,81,43,${h * Math.sin(p * Math.PI)})`, 15); }); }
      pic(h > 0.4 ? "me_worry" : T > w ? "me_up" : "me_tada", 540, h > 0.4 ? 1960 : 1850, h > 0.4 ? 500 : 380, { r: 0.03 * Math.sin(T * (h > 0.4 ? 16 : 8)) }); if (h > 0.4) [0, 1, 2].forEach((i) => { const p = mod(T * 1.2 + i / 3, 1); at2(540 + (i - 1) * 190, 1560 + 170 * p, () => shape("M0 -30C22 0 22 20 0 22C-22 20 -22 0 0 -30Z", "#8fdfe8"), { a: 1 - p }); });
      heads(t, [["TC", A("vo04", 0) - 0.1, 99, -0.02]]); heads(t, [h > 0 ? ["d2", s, 99, 0.012] : ["d1", A("vo04", 3), 99, 0.012]], 60, 478);
    } },
    { at: A("vo05", 0) - 0.34, from: "r", draw: (t) => {
      const T = on2(t), b = A("vo05", 4) - 0.1, c = A("vo05", 6) - 0.4, u = pr(t, c, 0.75, E.io), m = pr(t, A("vo05", 8) - 0.1, 1.2), ht = u >= 1; bgd("mustard"); rect(80, 690, 920, 830, WH, 8); clip(() => { g.beginPath(); g.rect(104, 714, 872, 782); }, () => { const G = g.createLinearGradient(0, 714, 0, 1496); G.addColorStop(0, "#5f4a86"); G.addColorStop(0.45, "#e4512b"); G.addColorStop(1, "#f6c14a"); g.fillStyle = G; g.fillRect(104, 714, 872, 782); pic("tw", 260, 1510, 250); put("tower", 800, 1510, { s: 0.75 }); shape("M104 1440C300 1390 620 1470 976 1410V1500H104Z", C.forest); if (u < 0.3) sun(540, lerp(980, 1080, pr(t, b, 1)), 104, T, { look: [0, 0.4] }); }); rect(532, 714, 16, 782, WH);
      put("wood", 0, 0); const X = lerp(540, 790, u), Y = u > 0 ? lerp(1080, 1430, u) - 220 * Math.sin(u * Math.PI) : 0; if (u >= 0.3 || (u > 0 && u >= 0.3)) { if (ht) { strip(limb(730, 1560, 700, 1800, 30), C.must, 30, 6); strip(limb(850, 1560, 890, 1800, -30), C.must, 30, 6); } sun(X, Y, 150, T, { look: ht ? [-0.9, 0.2] : [0, 0.5], open: ht && mod(T, 0.8) < 0.4 ? 0.7 : 0 }); }
      const hot = m > 0.2; pic(hot ? "me_worry" : "me_calm", 260, 1720, 440, { r: hot ? 0.03 * Math.sin(T * 18) : 0.015 * Math.sin(T * 4) }); put("table", 480, 1700, { sx: 1.25 }); if (m > 0) ell(430, 1668, 40 + 120 * m, 14 + 14 * m, "#c98a4b"); put("teh", 430, 1664, { sx: 1 + 0.3 * m, sy: 1 - 0.42 * m, r: 0.05 * m }); if (hot) [0, 1, 2].forEach((i) => { const p = mod(T * 1.1 + i / 3, 1); at2(130 + i * 130, 1330 + 180 * p, () => shape("M0 -30C22 0 22 20 0 22C-22 20 -22 0 0 -30Z", "#8fdfe8"), { a: 1 - p }); });
      heads(t, [["TD", A("vo05", 0) - 0.1, 99, -0.02]]); heads(t, [u > 0 ? ["e2", A("vo05", 7), 99, 0.012] : ["e1", A("vo05", 2), 99, 0.012]], 60, 478);
    } },
    { at: A("vo06", 0) - 0.36, from: "l", jolt: [A("vo06", 4)], draw: (t) => {
      const T = on2(t), a = A("vo06", 3) - 0.15, u = pr(t, a, 0.6, E.out), p = A("vo06", 9) - 0.05; bgd("red"); put("floor", 0, 0); { const h = 980 * u; if (u > 0) clip(() => { g.beginPath(); g.rect(-20, 560, 1120, h + 40); }, () => put("plan", 540, 1060)); if (u < 1) { rect(30, 590 + h, 1020, 60, WH, 30); rect(30, 624 + h, 1020, 14, "#cdbf9d", 7); } }
      if (T > A("vo06", 6)) [["#3b6fb5", -124, -200], ["#4c7434", 168, -200], ["#c98d1d", 342, -200], ["#b93c1d", -325, 0]].forEach(([c, x, y], i) => { const k = A("vo06", 6) + i * 0.13; if (T > k) at2(540 + x, 1074 + y, () => { g.beginPath(); g.arc(0, 0, 92, 0, TAU); g.strokeStyle = c; g.lineWidth = 15; g.stroke(); }, { s: drop(t, k) }); });
      pic("me_up", 200, 1890, 300, { r: 0.04 * Math.sin(T * 8) }); pic("agent", 890, 1890, 330, { f: -1, r: 0.02 * Math.sin(T * 6) }); if (T > p) { at2(545, 1740, () => { rect(-160, -84, 320, 168, WH, 16); rect(-148, -72, 296, 144, C.teal, 10); word("BEFORE", 0, -8, 66, WH); word("YOU PAY", 0, 54, 62, WH); }, { s: drop(t, p), r: -0.05 }); }
      heads(t, [["f1", A("vo06", 0), 99, -0.018], ["f2", A("vo06", 4), 99, 0.012]]);
    } },
    { at: A("vo07", 0) - 0.34, from: "b", draw: (t) => {
      const T = on2(t), b = A("vo07", 3), c = A("vo07", 7), x = keys(t, [[0, 567], [b - 0.15, 708, 0.45], [c - 0.15, 950, 0.45]]), y = keys(t, [[0, 890], [b - 0.15, 1282, 0.45], [c - 0.15, 668, 0.45]]); bgd("blue"); put("floor", 0, 0); put("plan", 540, 1060); [[567, 888, 96, A("vo07", 2)], [708, 1276, 118, A("vo07", 5)]].forEach(([X, Y, r, k]) => { if (T > k) at2(X, Y, () => { g.beginPath(); g.ellipse(0, 0, r * 1.05, r * 0.95, 0, 0, TAU); g.strokeStyle = C.red; g.lineWidth = 16; g.stroke(); }, { s: drop(t, k), r: -0.1 }); });
      const mx = x + 10 * Math.sin(T * 5), my = y + 6 * Math.cos(T * 4), z = T > c - 0.1 ? 2 : T > b - 0.1 ? 1 : 0, zk = [A("vo07", 2) - 0.12, A("vo07", 5) - 0.12, A("vo07", 9) - 0.12][z]; pic("mag", mx + 150, my + 245, 330, { r: -0.5, ay: 0.78 }); clip(() => { g.beginPath(); g.arc(mx, my, 104, 0, TAU); }, () => { rect(mx - 120, my - 120, 240, 240, ["#c9c3b4", "#a9c26a", WH][z]); if (T > zk) at2(mx, my, () => { if (z === 0) word("LIFT", 0, 44, 122, C.ink); else if (z === 1) { word("BIN", 0, -4, 92, C.ink); word("ROOM", 0, 78, 84, C.ink); } else { poly([[0, -92], [44, 26], [0, 4], [-44, 26]], C.red); word("N", 0, 92, 74, C.ink); } }, { s: drop(t, zk) }); });
      pic("me_pick", 170, 1890, 320, { r: 0.03 * Math.sin(T * 7) }); pic("dogrun", 640 + 40 * Math.sin(T * 2), 1880 - 14 * Math.abs(Math.sin(T * 9)), 240);
      heads(t, [["g1", A("vo07", 0), b - 0.1, -0.018], ["g2", b, c - 0.1, 0.012], ["g3", c, 99, -0.018]].filter(([, p, q]) => T >= p - 0.05 && T < q));
    } },
    { at: A("vo08", 0) - 0.34, from: "r", draw: (t) => {
      const T = on2(t), k = A("vo08", 6) - 0.1; bgd("teal"); put("floor", 0, 0); [["bubl", 440, 780, "A!", "mum", 1], ["bubr", 640, 1000, "D? NO WAY.", "boy", 2], ["bubl", 440, 1360, "C!", "nbsing", 3], ["bubr", 640, 1580, "B. I LIKE BINS.", "dogrun", 5]].forEach(([b, x, y, s, who, i]) => { const a = A("vo08", i); if (T > a) { const lf = b === "bubl"; at2(x, y, () => { put(b, 0, 0, { sx: 1.05 }); word(s, 0, 30, s.length > 6 ? 76 : 112, C.ink); at2(lf ? -345 : 345, 30, () => { circ(0, 0, 84, WH); circ(0, 0, 76, [C.must, C.red, C.blue, C.leaf][[1, 2, 3, 5].indexOf(i)]); clip(() => { g.beginPath(); g.arc(0, 0, 76, 0, TAU); }, () => (who === "dogrun" ? pic(who, 0, 56, 150, { f: -1 }) : pic(who, 0, -66, who === "nbsing" ? 230 : 210, { ay: 0 }))); }, { r: 0.08 * Math.sin(T * 7 + i) }); }, { s: drop(t, a), r: (lf ? -1 : 1) * 0.02 }); } });
      if (T > k) pic("me_tada", 210, 1890, 330, { r: 0.04 * Math.sin(T * 9) }); if (T > k) arrow(540, 1720, 540, 1860, pr(t, k + 0.2, 0.3), WH, 26, 0);
      heads(t, [["h1", A("vo08", 0), 99, -0.018], ["h2", k, 99, 0.012]]);
    } },
    { at: A("vo09", 0) - 0.3, from: "l", draw: (t) => {
      hook(t - F, t); const b = F - 0.36; heads(t, [["z1", A("vo09", 0), b, -0.02], ["z2", A("vo09", 1), b, 0.012], ["z3", A("vo09", 2), b, -0.012]]); heads(t, [["a1", b, 99, -0.018], ["a2", b + 0.02, 99, 0.012]]);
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
