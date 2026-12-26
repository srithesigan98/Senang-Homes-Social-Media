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
  // ==================== Someone just bought your view ====================
  // The view is carried off like a poster, a tower stands behind it -> you paid extra for trees, sky, a field -> the field is only waiting -> KL's plan: every plot has a colour -> yellow: houses, three floors -> blue: eight times the land in floors -> green: a park, but plans can change -> lift the grass, look at the colour -> the view again, loops.
  const PICS = ["me_tea", "me_worry", "me_grump", "me_tada", "me_pick", "me_up", "nb_move", "nb_boy", "nbsing", "mum", "boy", "dog", "dogrun", "tree0", "tree1", "tree2", "tw", "hold", "crane", "watch", "mag", "pin", "ball", "rubber", "sofa", "pot"];
  const PAPERS = ["red", "kraft", "teal", "mustard", "sky", "forest", "blue", "ink", "leaf", "cream", "navy"];
  const A = (v, i, d = 0) => at(v, i) + d;
  const WH = "#fbf6ea", Y = "#f4e67c", BL = "#2f6fc4", GR = "#7fcf74"; // the plan's own colours: Residential 1, Major Commercial, Public Open Space

  function props() {
    const vw = (x0, y0, w, h) => { const G = y0 + h; rect(x0 - 20, y0 - 20, w + 40, h + 40, "#bfe0e4"); for (let i = 0; i < 14; i++) at2(x0 + w * 0.2, y0 + 190, () => poly([[0, 0], [-44, 900], [44, 900]], "rgba(255,255,255,.22)"), { r: (i / 14) * TAU }); circ(x0 + w * 0.2, y0 + 190, 92, WH); circ(x0 + w * 0.2, y0 + 190, 80, C.must); shape(`M${x0 - 20} ${G - 300}C${x0 + w * 0.2} ${G - 460} ${x0 + w * 0.36} ${G - 330} ${x0 + w * 0.5} ${G - 400}C${x0 + w * 0.7} ${G - 520} ${x0 + w * 0.86} ${G - 340} ${x0 + w + 20} ${G - 420}V${G + 20}H${x0 - 20}Z`, C.tealS); pic("tw", x0 + w * 0.66, G - 210, w * 0.27); shape(`M${x0 - 20} ${G - 230}C${x0 + w * 0.3} ${G - 290} ${x0 + w * 0.7} ${G - 190} ${x0 + w + 20} ${G - 240}V${G + 20}H${x0 - 20}Z`, C.leafS); [[0.08, 150], [0.34, 120], [0.47, 140], [0.86, 150], [0.95, 120]].forEach(([k, s], i) => pic("tree" + (i % 3), x0 + w * k, G - 120, s)); shape(`M${x0 - 20} ${G - 130}C${x0 + w * 0.3} ${G - 170} ${x0 + w * 0.7} ${G - 110} ${x0 + w + 20} ${G - 140}V${G + 20}H${x0 - 20}Z`, C.leaf); };
    sheet("view", "sky", rag(-500, -400, 500, 400, 5, 10), { edge: 18, sh: 0.6, then: () => { vw(-500, -400, 1000, 800); g.save(); g.globalAlpha = 0.35; sheetFill("cream", 0, 0); g.globalCompositeOperation = "multiply"; g.fillRect(-520, -420, 1040, 840); g.restore(); } });
    cut("rail", [-600, -250, 600, 20], () => { rect(-600, -240, 1200, 36, "#4c4a47"); for (let i = 0; i < 16; i++) rect(-590 + i * 78, -210, 20, 214, "#6d6a65"); rect(-600, -14, 1200, 26, "#4c4a47"); }, { dots: 0.25, vol: 0.4 });
    // the colours of the plan
    const plots = (w, h, sd) => { const nx = 6, ny = 6, P = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) P.push([-w / 2 + (i / nx) * w + (rnd(i * 5 + j * 11 + sd) - 0.5) * 66, -h / 2 + (j / ny) * h + (rnd(i * 7 + j * 3 + sd) - 0.5) * 60]); const o = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = P[j * 7 + i], b = P[j * 7 + i + 1], c = P[(j + 1) * 7 + i + 1], d = P[(j + 1) * 7 + i], m = [(a[0] + b[0] + c[0] + d[0]) / 4, (a[1] + b[1] + c[1] + d[1]) / 4]; o.push([a, b, c, d].map(([x, y]) => [m[0] + (x - m[0]) * 0.88, m[1] + (y - m[1]) * 0.88])); } return o; };
    MAP = plots(900, 860, 3); MCOL = MAP.map((_, i) => [Y, "#e2b23c", BL, "#b3863a", Y, "#8fb4e6", "#158d88", Y, "#f0776c", GR, "#e2b23c", BL][Math.floor(rnd(i * 13 + 5) * 12)]); MCOL[14] = "#b3863a"; MCOL[15] = BL;
    sheet("mapb", "cream", rag(-480, -470, 480, 470, 9, 9), { edge: 12 });
    // a block of flats with a balcony
    cut("condo", [-190, -1130, 190, 10], () => { rect(-170, -1100, 340, 1106, "#e8745a"); rect(-186, -1120, 372, 36, WH); for (let f = 0; f < 8; f++) { rect(-170, -140 - f * 136, 340, 12, WH); if (f !== 6) [-140, -36, 68].forEach((x, i) => { rect(x, -112 - f * 136, 74, 80, WH); rect(x + 7, -105 - f * 136, 60, 66, (f * 3 + i) % 4 ? "#f4c65a" : "#23365c"); }); else { rect(-150, -118 - f * 136, 300, 104, "#3b2c2a"); } } }, { dots: 0.26, vol: 0.34, ss: 1.2 });
    cut("bal", [-190, -76, 220, 10], () => { rect(-180, -66, 390, 16, WH); for (let i = 0; i < 9; i++) rect(-174 + i * 46, -60, 10, 60, WH); rect(-184, -8, 398, 16, "#b8452d"); }, { edge: 4, dots: 0.2 });
    ["Y", "B", "G"].forEach((n, i) => cut("tile" + n, [-400, -80, 400, 90], () => { poly([[-300, -64], [330, -64], [392, 66], [-392, 66]], [Y, BL, GR][i]); poly([[-392, 66], [392, 66], [392, 84], [-392, 84]], ["#cdb948", C.blueS, "#559a4e"][i]); }, { edge: 9, dots: 0.18, vol: 0.2 }));
    cut("terr", [-116, -330, 116, 8], () => { rect(-104, -258, 208, 264, WH); poly([[-114, -254], [114, -254], [78, -322], [-78, -322]], C.red); [0, 1, 2].forEach((f) => { rect(-104, -84 - f * 84, 208, 8, "#c9a877"); [-52, 52].forEach((x) => { if (f || x > 0) { rect(x - 28, -70 - f * 84, 56, 52, C.teal); rect(x - 3, -70 - f * 84, 6, 52, WH); } else rect(x - 24, -74, 48, 80, C.redS); }); }); }, { dots: 0.26, vol: 0.35 });
    cut("blk", [-150, -122, 150, 6], () => { rect(-140, -116, 280, 122, C.blue); [0, 1].forEach((r) => { [0, 1, 2, 3, 4].forEach((c) => rect(-126 + c * 52, -106 + r * 58, 42, 40, (r * 5 + c * 3) % 4 ? "#f4c65a" : "#cfe2f5")); }); rect(-140, -4, 280, 10, C.blueS); }, { edge: 6, dots: 0.24, vol: 0.34 });
    cut("tag", [-160, -80, 200, 80], () => { shape("M-150 0L-90 -70H170Q190 -70 190 -50V50Q190 70 170 70H-90Z", C.must); circ(-100, 0, 15, WH); word("+ VIEW", 50, 30, 80, C.ink); }, {});
    cut("sign", [-190, -330, 190, 10], () => { rect(-12, -180, 24, 186, "#8a5a2c"); rect(-176, -320, 352, 170, WH, 8); rect(-164, -308, 328, 146, C.red, 6); word("NOT A PARK", 0, -208, 72, WH); }, {});
    sheet("floor", "ink", rag(-60, 1700, 1140, 2040, 8)); sheet("grass", "leaf", rag(-60, 1330, 1140, 2040, 4)); sheet("hill", "forest", rag(-700, -40, 700, 700, 9, 16, 90)); sheet("grey", "ink", rag(-60, 1560, 1140, 2040, 7));
    label("a1", "SOMEONE JUST BOUGHT", 110, "cream"); label("a2", "YOUR VIEW.", 176, "red", C.cream); label("a3", "A MAP COULD HAVE", 126, "cream"); label("a4", "WARNED YOU.", 156, "mustard"); label("sold", "SOLD", 150, "red", C.cream, { al: 0.5 });
    label("b1", "YOU PAID EXTRA", 140, "cream"); label("b2", "FOR THIS.", 160, "red", C.cream);
    label("c1", "EMPTY LAND ISN'T", 126, "cream"); label("c2", "ALWAYS A PARK.", 136, "red", C.cream); label("c3", "IT'S WAITING.", 156, "mustard");
    label("d1", "EVERY PLOT", 152, "cream"); label("d2", "HAS A COLOUR.", 152, "red", C.cream); label("you", "YOUR CONDO", 52, "ink", C.cream, { al: 0.5 }); label("nxt", "THE FIELD?", 52, "red", C.cream, { al: 0.5 });
    label("e1", "THIS ONE: HOUSES.", 122, "cream"); label("e2", "UP TO 3 FLOORS.", 126, "mustard"); label("ok", "YOU KEEP THE VIEW", 62, "teal", C.cream, { al: 0.5 });
    label("f1", "THIS ONE: TOWERS.", 122, "cream"); label("f2", "UP TO 8X THE LAND.", 116, "red", C.cream); for (let i = 1; i < 9; i++) label("n" + i, i + "X", 110, i > 7 ? "red" : "cream", i > 7 ? C.cream : C.ink, { al: 0.5 });
    label("g1", "GREEN = PARK.", 144, "cream"); label("g2", "THE SAFEST VIEW.", 124, "teal", C.cream); label("g3", "PLANS CAN CHANGE.", 118, "red", C.cream); label("g4", "CHECK AGAIN.", 146, "mustard");
    label("h1", "PAYING FOR A VIEW?", 114, "cream"); label("h2", "WHAT COLOUR IS IT", 118, "ink", C.cream); label("h3", "SITTING ON?", 160, "mustard"); label("com", "TOWERS OK HERE", 62, "cream", C.ink, { al: 0.5 });
    label("z1", "FOLLOW", 132, "ink", C.cream); label("z2", "SENANGHOMES", 132, "red", C.cream); label("z3", "for more information like this", 66, "cream", C.ink, { f: "CaveatBrush" });
  }
  let MAP, MCOL;

  // the tower next door: its windows, and who is in them
  function facade(T, up = 0) { bgd("ink"); rect(-20, 0, 1120, 1800, "#a9a59b"); for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) { const x = 34 + i * 346, y = 218 + j * 372; rect(x - 12, y - 12, 344, 304, "#d8d3c6", 6); rect(x, y, 320, 280, (i + j) % 3 ? "#f4c65a" : "#e9a86a"); clip(() => { g.beginPath(); g.rect(x, y, 320, 280); }, () => { const k = `${i}${j}`, sw = 0.04 * Math.sin(T * 7 + i + j); if (k === "01") pic("nb_move", x + 160, y + 290, 262, { r: sw }); else if (k === "11") pic("nbsing", x + 160, y + 330, 220, { r: sw }); else if (k === "21") pic("nb_boy", x + 150, y + 288, 300, { r: sw }); else if (k === "02") pic("mum", x + 170, y + 360, 240, { r: sw }); else if (k === "22") pic("pot", x + 170, y + 280, 150); else rect(x + 100 + 60 * ((i * j) % 2), y, 120, 280, "rgba(255,250,235,.45)"); }); rect(x + 157, y, 8, 280, "#d8d3c6"); rect(x - 20, y + 290, 360, 18, "#78756e"); } }
  function hook(u, t) {
    const T = on2(u); facade(T); const w = on2(u) === u ? u : u, o = 430 * pr(w, -0.85, 0.85, E.io) + 1000 * pr(w, 0.05, 1.5, E.in), sh = w > -1 && w < 1.6 ? 5 * Math.sin(T * 40) : 0;
    if (o < 1350) at2(560 + o, 990 + o * 0.06 + sh, () => { put("view", 0, 0, { sx: 1, sy: 0.96 }); if (w > -0.9) put("sold", -210, 170, { s: drop(w + 5, 4.1 + 0.02), r: -0.16 }); if (w > -1.2) pic("hold", 430, -30 + 500 * (1 - pr(w, -1.15, 0.3)), 250, { ay: 0.5, r: 1.2, f: -1 }); }, { r: 0.13 * (o / 430) * (o < 430 ? 1 : 430 / o) + 0.0001 * o });
    if (o < 40) [[90, 640], [1010, 640]].forEach(([x, y], i) => at2(x, y, () => rect(-60, -20, 120, 40, "rgba(239,177,54,.85)"), { r: i ? 0.7 : -0.7 }));
    put("floor", 0, 60); const g0 = w > 1.05 || w < -9, n = g0 ? (w > 1.05 + 1.1 ? "me_grump" : "me_worry") : "me_tea"; pic(n, 330, 1730 - (g0 ? 12 * hit(w, 1.05, 0.5) : 0), n === "me_tea" ? 440 : 440, { r: g0 ? 0.02 * Math.sin(T * 18) : 0.02 * Math.sin(T * 4) }); put("rail", 540, 1800);
  }
  // the view from the flat over one plot: tile Y, B or G
  function vista(t, col, face, fn, back) { const T = on2(t); bgd("sky"); at2(880, 720, () => { for (let i = 0; i < 12; i++) at2(0, 0, () => poly([[78, -13], [112, 0], [78, 13]], C.red), { r: (i / 12) * TAU + T * 0.4 }); circ(0, 0, 76, WH); circ(0, 0, 68, C.must); }); at2(720, 1330, () => put("hill", 0, 0, { sx: 0.9 })); pic("tw", 900, 1420, 220); if (back) back(T); put("grass", 0, 210); put("tile" + col, 660, 1720, { sx: 0.98 }); put("condo", 150, 1790); pic(face, 196, 963, 150, { r: 0.03 * Math.sin(T * 5) }); put("bal", 150, 976); fn(T); }
  const look = (t, a, x1, y1, c) => { const k = pr(t, a, 0.5, E.io); if (k > 0) { g.save(); g.setLineDash([26, 18]); line([[270, 880], [lerp(270, x1, k), lerp(880, y1, k)]], WH, 20, "butt"); line([[270, 880], [lerp(270, x1, k), lerp(880, y1, k)]], c, 11, "butt"); g.restore(); } };

  const SC = [
    { at: 0, jolt: [A("vo01", 2)], draw: (t) => { const b = A("vo01", 5) - 0.1, m = A("vo01", 8) - 0.05, u = pr(t, m, 0.35, E.back); hook(t, t); if (u > 0) at2(790, 1430 + 800 * (1 - u), () => { put("mapb", 0, 0, { s: 0.5 }); MAP.forEach((q, i) => poly(q.map(([x, y]) => [x * 0.48, y * 0.48]), MCOL[i])); }, { r: 0.07 + 0.02 * Math.sin(on2(t) * 6) }); heads(t, [["a1", -1, b, -0.018], ["a2", -1, b, 0.012]]); heads(t, [["a3", b, 99, -0.018], ["a4", A("vo01", 13) - 0.1, 99, 0.012]]); } },
    { at: A("vo02", 0) - 0.34, from: "r", draw: (t) => {
      const T = on2(t), tr = A("vo02", 5) - 0.02, sk = A("vo02", 6), fd = A("vo02", 9), u = pr(t, fd - 0.1, 0.35, E.back); bgd("sky"); if (T > sk) at2(200, 760, () => { for (let i = 0; i < 12; i++) at2(0, 0, () => poly([[94, -16], [136, 0], [94, 16]], C.red), { r: (i / 12) * TAU + T * 0.4 }); circ(0, 0, 92, WH); circ(0, 0, 84, C.must); [-1, 1].forEach((q) => eye(q * 28, -8, 24, [0.4, 0.8], { lid: blink(t, 1.2), sk: C.mustS })); mouth(0, 38, 34, 0, 1.2); }, { s: drop(t, sk) });
      at2(560, 1110, () => put("hill", 0, 0, { sx: 1.1 })); pic("tw", 760, 1200, 300); put("grass", 0, 1100 * (1 - u) * 0 + 0); [0, 1, 2, 3, 4].forEach((i) => { const c = tr + i * 0.07; if (T > c) pic("tree" + (i % 3), [70, 250, 440, 890, 1010][i], 1400 + (i % 2) * 26, [250, 200, 220, 240, 260][i], { s: drop(t, c), r: 0.015 * Math.sin(T * 4 + i) }); });
      if (T > fd - 0.1) { [-1, 1].forEach((q) => { g.save(); g.beginPath(); g.arc(560 + q * 130, 1560, 52, 0.3, Math.PI - 0.3); g.strokeStyle = C.forest; g.lineWidth = 15; g.lineCap = "round"; g.stroke(); g.restore(); }); mouth(560, 1660, 96, 0, 1.3, C.forest); [0, 1, 2].forEach((i) => { const v = mod(T * 0.5 + i / 3, 1); word("z", 760 + 110 * v, 1520 - 190 * v, 60 + 50 * v, `rgba(31,68,56,${0.9 * (1 - v)})`, { f: "CaveatBrush" }); }); pic("dogrun", mod(T * 300, 1700) - 300, 1850 - 26 * Math.abs(Math.sin(T * 9)), 250); }
      if (T > A("vo02", 2)) put("tag", 850, 660 + 0, { s: drop(t, A("vo02", 2)) * 1.05, r: 0.1 + 0.07 * Math.sin(T * 5) }); heads(t, [["b1", A("vo02", 0), 99, -0.018], ["b2", A("vo02", 3), 99, 0.012]]);
    } },
    { at: A("vo03", 0) - 0.34, from: "l", jolt: [A("vo03", 10)], draw: (t) => {
      const T = on2(t), sg = A("vo03", 3) - 0.05, w = A("vo03", 7) - 0.1, op = T > w, u = pr(t, A("vo03", 10) - 0.35, 0.6, E.back); bgd("mustard"); at2(560, 1110, () => put("hill", 0, 0, { sx: 1.1 })); pic("tw", 190, 1200, 240); if (u > 0) pic("crane", 640, 1420 + 700 * (1 - u), 760, { r: 0.012 * Math.sin(T * 6) }); put("grass", 0, 0); pic("tree0", 60, 1420, 220);
      if (T > sg) put("sign", 880, 1640, { s: drop(t, sg), r: 0.05 + 0.02 * Math.sin(T * 6) }); if (op) { [-1, 1].forEach((q) => eye(440 + q * 130, 1550, 74, T > A("vo03", 10) ? [0.4, -0.9] : [0.5 * Math.sin(T * 5), 0.4], { lid: q > 0 && T < w + 0.35 ? 0.95 : 0, sk: C.leafS })); mouth(440, 1690, 84, 0, T > A("vo03", 10) ? 1.6 : 0); pic("watch", 760, 1890, 250, { r: 0.08 * Math.sin(T * 14) }); at2(760, 1786, () => line([[0, 0], [0, -62]], C.red, 10), { r: T * 5 }); } else { [-1, 1].forEach((q) => { g.beginPath(); g.arc(440 + q * 130, 1530, 52, 0.3, Math.PI - 0.3); g.strokeStyle = C.forest; g.lineWidth = 15; g.lineCap = "round"; g.stroke(); }); mouth(440, 1640, 90, 0, 1.2, C.forest); }
      heads(t, [["c1", A("vo03", 1), w, -0.018], ["c2", A("vo03", 4), w, 0.012]]); heads(t, [["c3", w, 99, -0.018]]);
    } },
    { at: A("vo04", 0) - 0.34, from: "b", draw: (t) => {
      const T = on2(t), a = A("vo04", 3) - 0.35, c = A("vo04", 9); bgd("blue"); put("grey", 0, 260); at2(540, 1130, () => { put("mapb", 0, 0, { s: 1.02 }); MAP.forEach((q, i) => { const m = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2], k = a + (m[0] + m[1] + 900) / 2100 + 0.0, on1 = T > k; path(q); g.fillStyle = on1 ? MCOL[i] : "#ded6c4"; g.fill(); if (on1 && T < k + 0.17) { path(q); g.strokeStyle = WH; g.lineWidth = 16; g.stroke(); } g.save(); path(q); g.clip(); g.globalAlpha = 0.3; g.fillStyle = "rgba(255,255,255,.5)"; g.restore(); });
        line([[-470, 250], [-300, 190], [-160, 270], [20, 214], [170, 290], [330, 240], [470, 300]], "#8fdfe8", 30); const m = (i) => { const q = MAP[i]; return [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2]; }; const p1 = m(14), p2 = m(15); if (T > a + 0.2) { pic("pin", p1[0], p1[1] + 10, 120, { s: drop(t, a + 0.2) }); put("you", p1[0] - 90, p1[1] - 210, { s: drop(t, a + 0.3), r: -0.04 }); } if (T > c) { const q = MAP[15], z = 1 + 0.08 * Math.sin(T * 10); path(q.map(([x, y]) => [p2[0] + (x - p2[0]) * z * 1.1, p2[1] + (y - p2[1]) * z * 1.1])); g.strokeStyle = C.red; g.lineWidth = 14; g.stroke(); put("nxt", p2[0] + 150, p2[1] - 128, { s: drop(t, c), r: 0.04 }); } }, { r: -0.025 });
      const mx = keys(t, [[0, 1150], [A("vo04", 0), 780, 0.5], [c - 0.3, 610, 0.5]]), my = keys(t, [[0, 1900], [A("vo04", 0), 1530, 0.5], [c - 0.3, 1180 + 440, 0.5]]); pic("mag", mx + 14 * Math.sin(T * 3), my + 330, 300, { r: -0.4 });
      heads(t, [["d1", A("vo04", 3), 99, -0.018], ["d2", A("vo04", 7), 99, 0.012]]);
    } },
    { at: A("vo05", 0) - 0.34, from: "r", draw: (t) => {
      const a = A("vo05", 2) - 0.05, k = A("vo05", 6) - 0.1; vista(t, "Y", on2(t) > k ? "me_tada" : "me_tea", (T) => { [430, 650, 870].forEach((x, i) => { const c = a + i * 0.13; if (T > c) { put("terr", x, 1740, { s: drop(t, c) * 1.02 }); } }); const n = A("vo05", 4); [0, 1, 2].forEach((f) => { const c = n + f * 0.14; if (T > c) at2(998, 1690 - f * 88, () => { circ(0, 0, 38, WH); circ(0, 0, 31, C.red); word(String(f + 1), 0, 17, 46, WH); }, { s: drop(t, c) }); }); look(t, k, 1000, 1010, C.tealS); if (T > k + 0.3) put("ok", 640, 1120 - 20, { s: drop(t, k + 0.3), r: 0.03 }); });
      heads(t, [["e1", A("vo05", 0), 99, -0.018], ["e2", A("vo05", 3), 99, 0.012]]);
    } },
    { at: A("vo06", 0) - 0.34, from: "r", jolt: [A("vo06", 7)], draw: (t) => {
      const a = A("vo06", 2) - 0.1, z = A("vo06", 9), st = (z - a) / 8; let n = 0; vista(t, "B", on2(t) > a + st * 4 ? "me_worry" : "me_tea", (T) => { for (let i = 0; i < 8; i++) { const c = a + i * st; if (T < c - 0.12) break; const q = clamp((T - c + 0.12) / 0.12); put("blk", 640, 1722 - i * 121 - 420 * (1 - q), { sx: 1.16, sy: 1 - 0.1 * hit(T, c, 0.2) }); if (T >= c) n = i + 1; } if (n) put("n" + n, 950, 1722 - n * 121 + 70, { s: drop(t, a + (n - 1) * st), r: 0.05 }); if (n === 8) { [-1, 1].forEach((q) => eye(640 + q * 74, 930, 50, [-0.9, 0.1], { lid: blink(t, 0.9), sk: C.blueS })); mouth(640, 1034, 80, 0, 1.4); } else look(t, A("vo06", 0), 460, 940, C.red); });
      heads(t, [["f1", A("vo06", 0), 99, -0.018], ["f2", A("vo06", 4), 99, 0.012]]);
    } },
    { at: A("vo07", 0) - 0.36, from: "l", jolt: [A("vo07", 10)], draw: (t) => {
      const a = A("vo07", 1) - 0.1, b = A("vo07", 7) - 0.1, c = A("vo07", 9), u = pr(t, c - 0.1, 0.7, E.io); vista(t, "G", on2(t) > c ? "me_worry" : "me_tada", (T) => { if (u > 0) clip(() => { g.beginPath(); g.rect(1080 - 790 * u, 1600, 800, 300); }, () => put("tileB", 660, 1720, { sx: 0.98 })); [0, 1, 2, 3].forEach((i) => { const k = a + i * 0.1, x = [400, 560, 770, 940][i]; if (T > k) { const gone = 1080 - 790 * u < x ? pr(t, c - 0.1 + 0.7 * ((1080 - x) / 790), 0.25, E.in) : 0; if (gone < 1) pic("tree" + (i % 3), x, 1700, [300, 230, 260, 290][i], { s: drop(t, k), sy: 1, a: 1 - gone, r: 0.015 * Math.sin(T * 4 + i) + gone }); } }); if (u < 0.6) { pic("boy", 660, 1790 - 10 * Math.abs(Math.sin(T * 8)), 170); pic("ball", 790 + 50 * Math.sin(T * 3), 1800 - 90 * Math.abs(Math.sin(T * 5)), 70); } if (u > 0 && u < 1) { pic("rubber", 1080 - 790 * u, 1770, 250, { r: 0.12 * Math.sin(T * 30) }); } });
      heads(t, [["g1", A("vo07", 0), b, -0.018], ["g2", A("vo07", 3), b, 0.012]]); heads(t, [["g3", b, 99, -0.018], ["g4", A("vo07", 11), 99, 0.012]]);
    } },
    { at: A("vo08", 0) - 0.36, from: "b", draw: (t) => {
      const T = on2(t), a = A("vo08", 6) - 0.1, u = pr(t, a, 1.0, E.io), xf = lerp(1140, 330, u), tilt = 170 * u; bgd("teal"); at2(560, 1010, () => put("hill", 0, 0, { sx: 1.1 })); pic("tw", 800, 1090, 260); rect(-20, 1240, 1120, 760, BL); for (let i = 0; i < 7; i++) line([[xf - 100 + i * 170, 2000], [xf + 40 + i * 170, 1230]], "rgba(255,255,255,.14)", 10, "butt");
      if (u > 0.3) { pic("crane", 760, 1640, 470, { a: 1, r: 0.03 * Math.sin(T * 8) }); if (T > A("vo08", 11)) put("com", 740, 1740, { s: drop(t, A("vo08", 11)), r: -0.03 }); }
      const E0 = [[-60, 1236], [xf + tilt * 0.4, 1230], [xf - tilt * 0.5, 2040], [-60, 2040]]; papr(E0, "leaf", { edge: 8 }); if (u > 0) { const f = 250 * Math.sin(Math.min(1, u * 1.4) * Math.PI * 0.5); papr([[xf + tilt * 0.4, 1230], [xf + tilt * 0.4 - f * 1.0, 1300], [xf - tilt * 0.5 - f * 0.9, 2040], [xf - tilt * 0.5, 2040]], "kraft", { edge: 8 }); } [0, 1, 2].forEach((i) => { const x = [70, 200, 520][i]; if (x < xf - 300 || !u) pic("tree" + i, x, 1330, 210); });
      const gx = Math.min(760, xf - 60); pic(u > 0 && u < 1 ? "me_up" : "me_pick", gx, 1850, 320, { r: 0.04 * Math.sin(T * 9) });
      heads(t, [["h1", A("vo08", 0), a, -0.018]]); heads(t, [["h2", a, 99, -0.018], ["h3", A("vo08", 11), 99, 0.012]]);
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
