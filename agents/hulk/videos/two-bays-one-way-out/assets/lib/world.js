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
  // ==================== Two parking bays, one way out ====================
  // A car stuck behind a sleeping car -> 8 am, she's late, his car is in the way -> the advert said two bays, not how -> tandem, from above: the front car must move first -> side by side: both leave -> same family, same keys; try it with a tenant -> ask: side by side? on the title? -> take the lift down and look -> stuck again, loops.
  const PICS = ["me_grump", "me_sulk", "me_pick", "me_tada", "me_up", "me_worry", "nine", "tenant", "mum", "boy", "agent", "agent_oops", "st_honk", "brief", "phone", "mag", "key_must", "key_red", "pen", "sofa", "lamp", "u_ha", "tree0"];
  const PAPERS = ["red", "kraft", "teal", "mustard", "sky", "forest", "blue", "ink", "leaf", "cream", "navy"];
  const A = (v, i, d = 0) => at(v, i) + d;
  const WH = "#fbf6ea", CARS = [["R", "#e4512b", "#b93c1d"], ["B", "#3b6fb5", "#28508a"], ["G", "#a9a59b", "#78756e"], ["K", "#c99a62", "#a37743"], ["T", "#5fa8a0", "#3d7f79"]];

  function props() {
    CARS.forEach(([n, c, d]) => {
      if ("RB".includes(n)) cut("car" + n, [-262, -270, 262, 34], () => { shape("M-250 -10V-110C-250 -140 -226 -148 -200 -152L-150 -236C-140 -254 -126 -262 -104 -262H84C108 -262 122 -254 136 -236L182 -156C222 -150 250 -138 252 -104V-10Z", c); shape("M-250 -60H252V-10H-250Z", d); shape("M-168 -156L-128 -222C-122 -232 -114 -236 -102 -236H-12V-156Z", "#cfe2e6"); shape("M10 -156V-236H78C92 -236 102 -232 110 -220L148 -156Z", "#cfe2e6"); rect(-6, -240, 12, 200, d); rect(-262, -44, 60, 24, "#4c4a47", 10); rect(204, -44, 60, 24, "#4c4a47", 10); rect(226, -112, 26, 30, "#ffe9a8", 6); rect(-250, -112, 20, 30, "#f7b0a0", 6); [-152, 154].forEach((x) => { circ(x, -8, 52, "#1d2023"); circ(x, -8, 26, "#d8d3c6"); circ(x, -8, 10, "#4c4a47"); }); }, { dots: 0.3, vol: 0.42 });
      cut("top" + n, [-196, -98, 196, 98], () => { rect(-188, -88, 376, 176, c, 52); rect(-120, -70, 236, 140, d, 26); shape("M64 -66C108 -56 124 -30 124 0C124 30 108 56 64 66L44 50V-50Z", "#cfe2e6"); shape("M-104 -60C-126 -40 -130 -20 -130 0C-130 20 -126 40 -104 60L-90 48V-48Z", "#cfe2e6"); rect(-70, -62, 100, 124, c, 16); [-1, 1].forEach((q) => { rect(166, q * 62 - 14, 20, 28, "#ffe9a8", 6); rect(70, q * 92 - 8, 26, 16, d, 5); }); }, { dots: 0.26, vol: 0.4 });
    });
    cut("bell", [-190, -230, 190, 200], () => { [-1, 1].forEach((q) => at2(q * 96, -140, () => { shape("M-66 20C-66 -60 66 -60 66 20Z", C.must); }, { r: q * 0.55 })); [-1, 1].forEach((q) => line([[q * 90, 130], [q * 130, 186]], C.ink, 26)); circ(0, 0, 166, C.red); circ(0, 0, 136, WH); for (let i = 0; i < 12; i++) at2(0, 0, () => rect(-5, -126, 10, i % 3 ? 16 : 28, C.ink), { r: (i / 12) * TAU }); line([[0, 0], [-52, 30]], C.ink, 18); line([[0, 0], [0, -96]], C.ink, 12); }, {});
    cut("bub", [-330, -250, 330, 250], () => { [[-190, -60, 130, 120], [0, -120, 180, 120], [190, -60, 130, 120], [-150, 80, 170, 130], [140, 80, 180, 130], [0, 20, 220, 150]].forEach(([x, y, a, b]) => ell(x, y, a, b, WH)); }, { dots: 0.14, vol: 0.3 });
    cut("star", [-190, -190, 190, 190], () => { const P = []; for (let i = 0; i < 32; i++) { const r = i % 2 ? 142 : 184, a = (i / 32) * TAU; P.push([Math.cos(a) * r, Math.sin(a) * r]); } poly(P, C.red); word("2", 0, 6, 190, WH); word("PARKING BAYS", 0, 70, 54, WH); }, {});
    sheet("ad", "cream", rag(-400, -500, 400, 500, 7, 8), { then: () => { rect(-330, -430, 660, 520, "#bfdcd8"); circ(200, -330, 60, C.must); pic("tree0", -240, 96, 190); pic("u_ha", 20, 92, 250); rect(-330, 60, 660, 34, C.leaf); word("CONDO FOR SALE", 0, 214, 116, C.ink); for (let i = 0; i < 3; i++) rect(-250, 262 + i * 44, 500 - 130 * (i === 2), 14, "rgba(30,34,38,.2)", 7); } });
    sheet("tiny", "mustard", rag(-300, -70, 300, 70, 4, 6), { then: () => word("one behind the other", 0, 24, 78, C.ink, { f: "CaveatBrush" }) });
    sheet("ask", "cream", rag(-400, -470, 400, 470, 8, 8), { then: () => { [-190, 190].forEach((x) => { rect(x - 160, -330, 320, 360, "#4c4a47", 10); }); [[-270, 1], [-110, 1]].forEach(([x]) => rect(x - 66, -316, 132, 332, "#6d6a65")); rect(124, -316, 132, 160, "#6d6a65"); rect(124, -146, 132, 160, "#6d6a65"); word("SIDE BY SIDE", -190, 186, 62, C.ink); word("TANDEM", 190, 186, 62, C.ink); [-190, 190].forEach((x) => { box(x - 38, 214, 76, 76, 8); g.strokeStyle = C.ink; g.lineWidth = 9; g.stroke(); }); word("which one?", 0, 410, 100, C.red, { f: "CaveatBrush" }); } });
    sheet("title", "sky", rag(-350, -300, 350, 300, 3, 8), { then: () => { word("STRATA TITLE", 0, -150, 112, C.ink); rect(-270, -118, 540, 7, C.ink); word("your home", -120, -34, 68, C.ink, { f: "CaveatBrush" }); word("bay 23", -164, 66, 68, C.ink, { f: "CaveatBrush" }); word("bay 24", -164, 166, 68, C.ink, { f: "CaveatBrush" }); } });
    cut("cover", [-560, -700, 6, 1100], () => { rect(-556, -696, 560, 1790, "#b9b2a4"); rect(-30, -696, 34, 1790, "#8d8f94"); rect(-556, -696, 560, 30, "#8d8f94"); for (let i = 0; i < 5; i++) rect(-500 + i * 96, -640, 6, 1700, "rgba(255,255,255,.22)"); }, { ss: 1, dots: 0.12, vol: 0.2 });
    cut("board", [-230, -120, 230, 120], () => { rect(-220, -110, 440, 220, "#a9632f", 16); word("KEYS", 0, -36, 70, WH); [-90, 90].forEach((x) => { circ(x, 12, 15, C.must); }); }, {});
    sheet("floor", "ink", rag(-60, 1716, 1140, 2040, 8)); sheet("lane", "ink", rag(-60, 1640, 1140, 2040, 6));
    label("a1", "TWO BAYS.", 172, "cream"); label("a2", "ONE WAY OUT.", 158, "red", C.cream); label("b1", "8 AM. SHE'S LATE.", 126, "cream"); label("b2", "HIS CAR IS", 142, "ink", C.cream); label("b3", "IN THE WAY.", 150, "red", C.cream);
    label("c1", "THE ADVERT:", 140, "cream"); label("c2", "2 PARKING BAYS!", 122, "mustard"); label("c3", "IT DIDN'T SAY", 134, "cream"); label("c4", "HOW.", 180, "red", C.cream);
    label("d1", "THAT'S TANDEM.", 140, "mustard"); label("d2", "FRONT CAR OUT,", 126, "cream"); label("d3", "THEN THE BACK CAR.", 112, "red", C.cream); label("bk", "BACK", 50, "cream", C.ink, { al: 0.5 }); label("fr", "FRONT", 50, "cream", C.ink, { al: 0.5 });
    label("e1", "SIDE BY SIDE?", 150, "cream"); label("e2", "BOTH CAN LEAVE.", 124, "teal", C.cream);
    label("f1", "SAME FAMILY?", 144, "cream"); label("f2", "FINE.", 170, "teal", C.cream); label("f3", "WITH A TENANT?", 134, "cream"); label("f4", "GOOD LUCK.", 160, "red", C.cream); label("ms", "MOVE YOUR CAR!", 58, "red", C.cream, { al: 0.5 });
    label("g1", "BEFORE YOU SIGN:", 126, "cream"); label("g2", "WHICH KIND?", 144, "red", C.cream); label("g3", "ON THE TITLE?", 144, "mustard");
    label("h1", "TAKE THE LIFT DOWN.", 108, "cream"); label("h2", "LOOK AT THE BAYS.", 116, "red", C.cream); label("lv", "B2", 110, "ink", "#ff8a5c", { al: 0.5 });
    label("z1", "FOLLOW", 132, "ink", C.cream); label("z2", "SENANGHOMES", 132, "red", C.cream); label("z3", "for more information like this", 66, "cream", C.ink, { f: "CaveatBrush" });
  }

  // a car from the side, nose to the right, with a face in the windows
  function car(n, x, y, t, o = {}) { const T = on2(t); at2(x, y, () => { put("car" + n, 0, 0); const sk = n === "R" ? "#e98f78" : "#8fb0dd"; [-1, 1].forEach((q, i) => { eye(-2 + [-62, 66][i], -196, 38, o.look || [0.6, 0], { lid: Math.max(o.lid || 0, blink(t, o.bl ?? 0.7)), sk }); if (o.brow) line([[-2 + q * 28, -252 + 14 * o.brow], [-2 + q * 112, -252 - 12 * o.brow]], C.ink, 12); }); if (o.open) mouth(0, -92, 66, o.open, 1, WH); else mouth(0, -96, 66, 0, o.m ?? 1, WH); }, { s: o.s || 1, r: o.r || 0, sx: (o.s || 1) * (o.f || 1), sy: (o.s || 1) * (o.sq || 1) }); }
  const zz = (T, x, y, c) => [0, 1, 2].forEach((i) => { const v = mod(T * 0.55 + i / 3, 1); at2(x + 90 * v, y - 210 * v, () => word("z", 0, 0, 70 + 60 * v, c, { f: "CaveatBrush" }), { a: Math.min(1, 3 * (1 - v)) }); });
  // the car park, from the side
  function park(T, col = "#e9c98a") { bgd("mustard"); rect(-20, 0, 1120, 1800, col); rect(-20, 620, 1120, 44, "#b98d4a"); [240, 820].forEach((x) => { line([[x, 664], [x, 706]], C.ink, 8); rect(x - 120, 700, 240, 30, WH, 8); g.save(); g.globalAlpha = 0.3; poly([[x - 116, 730], [x + 116, 730], [x + 260, 1716], [x - 260, 1716]], "#fff6d8"); g.restore(); }); rect(470, 664, 150, 1060, "#d8d3c6"); rect(470, 664, 22, 1060, "#c2bcae"); rect(470, 1500, 150, 224, C.must); clip(() => { g.beginPath(); g.rect(470, 1500, 150, 224); }, () => { for (let i = -1; i < 5; i++) poly([[470, 1560 + i * 80], [620, 1480 + i * 80], [620, 1520 + i * 80], [470, 1600 + i * 80]], C.ink); }); word("B2", 546, 1080, 130, C.red); rect(640, 770, 380, 130, WH, 14); rect(648, 778, 364, 114, "#2c8a5b", 10); word("KELUAR", 782, 862, 78, WH); arrow(910, 835, 990, 835, 1, WH, 14, 0); [700, 960].forEach((x) => line([[x, 734], [x, 772]], C.ink, 7)); put("floor", 0, 0); [40, 556, 1066].forEach((x) => poly([[x - 6, 1770], [x + 14, 1770], [x + 34, 1920], [x - 40, 1920]], "#fbf6ea")); rect(-20, 700, 50, 1050, "#8d8f94"); }
  const PER = 1.25;
  function hook(u, t) {
    const T = on2(u), q = mod(u, PER) / PER, h = Math.exp(-q * 8), p = q < 0.72 ? 0 : E.in((q - 0.72) / 0.28), dx = 22 * (h * Math.cos(q * 26) * 0.5 + p) - 10; park(T);
    pic("me_grump", 262 + dx, 1566 - 26 * h, 300, { r: 0.05 * h * Math.sin(T * 30) }); car("R", 284 + dx, 1762, u, { look: [0.95, 0.1], brow: -1, open: q < 0.4 ? 0.9 : 0.25, bl: 0.35, r: -0.02 * h }); car("B", 806 + 8 * h, 1762, u, { lid: 1, m: 1.2, sq: 1 - 0.014 * (1 + Math.sin(T * 2.6)) }); zz(T, 850, 1470, C.blueS);
    if (q < 0.5) pic("st_honk", 640, 1360, 300, { ay: 0.5, s: 0.85 + 0.3 * h, r: 0.1 + 0.05 * Math.sin(T * 34) });
  }
  // the car park, from above: a wall on the left, the lane on the right
  function above(col, row) { bgd(col); rect(330, 600, 1100, 1400, "#4c4a47"); }
  function lot(T, rows, x0, x1, bays) { rect(-20, 590, 1120, 1400, "#5d5b57"); rect(x1, 590, 1120 - x1, 1400, "#3f3e3b"); for (let i = 0; i < 9; i++) rect(x1 + (1080 - x1) / 2 - 7, 600 + mod(i * 170 + 0, 1530), 14, 90, "#efb136"); rect(-20, 590, x0 + 8, 1400, "#8d8f94"); for (let i = 0; i < 9; i++) rect(-20, 640 + i * 160, x0 + 8, 8, "rgba(60,62,68,.35)"); rows.forEach((y) => { rect(x0, y - 5, x1 - x0, 10, WH); }); bays.forEach((x) => { for (let y = rows[0]; y < rows[rows.length - 1]; y += 44) rect(x - 4, y, 8, 26, "rgba(251,246,234,.8)"); }); }
  const top = (n, x, y, t, o = {}) => { at2(x, y, () => { put("top" + n, 0, 0); if (o.face !== 0) { [-1, 1].forEach((q) => eye(92, q * 34, 25, o.look || [0.7, 0], { lid: Math.max(o.lid || 0, blink(t, o.bl ?? 0.6)), sk: n === "R" ? "#b93c1d" : "#28508a" })); } }, { s: o.s || 1, r: o.r || 0 }); };
  const num = (s, x, y, t, a) => { if (on2(t) > a) at2(x, y, () => { circ(0, 0, 62, WH); circ(0, 0, 52, C.red); word(String(s), 0, 28, 74, WH); }, { s: drop(t, a) }); };

  const SC = [
    { at: 0, draw: (t) => { hook(t, t); heads(t, [["a1", -1, 99, -0.018], ["a2", -1, 99, 0.012]]); } },
    { at: A("vo02", 0) - 0.34, from: "r", draw: (t) => {
      const T = on2(t), l = A("vo02", 5) - 0.1, h = A("vo02", 7) - 0.1, z = pr(t, h, 0.4, E.io), rg = T < l + 0.3 ? 1 : 0; bgd("teal"); 
      at2(300 - 700 * z, 880, () => { put("bell", 0, 0, { s: 1.35, r: rg * 0.09 * Math.sin(T * 46) }); [-1, 1].forEach((q) => eye(q * 70, -56, 40, [0.5 * Math.sin(T * 9), 0.4], { lid: 0 })); mouth(0, 96, 66, rg ? 0.8 : 0); }); 
      const x = lerp(-240, 470, pr(t, l, 0.7, E.out)) - 900 * z; if (T > l) { pic("me_worry", x + 10, 1790 - 16 * Math.abs(Math.sin(T * 12)), 430, { r: 0.05 * Math.sin(T * 12) }); pic("brief", x + 250, 1760 - 20 * Math.abs(Math.sin(T * 12)), 190, { r: 0.25 * Math.sin(T * 12) }); }
      put("floor", 0, 0); car("R", lerp(770, 100, z), 1795, t, { s: 0.9 + 0.1 * z, look: z > 0.5 ? [0.95, 0] : [-0.9, -0.2], brow: z > 0.5 ? -1 : 0, m: z > 0.5 ? -1 : 1, bl: 1.4 });
      if (z > 0) { const X = 1200 * (1 - z); car("B", 660 + X, 1790, t, { s: 1.12, lid: 1, m: 1.3 }); const b = pr(t, h + 0.2, 0.3, E.back); if (b > 0) at2(640 + X, 1030, () => { put("bub", 0, 0, { s: 1.25 }); clip(() => { g.beginPath(); g.ellipse(-20, 20, 300, 215, 0, 0, TAU); }, () => { rect(-400, -300, 800, 700, "#23365c"); pic("sofa", -10, 270, 560); pic("nine", -20, 244 + 6 * Math.sin(T * 3), 330, { r: 0.12 }); }); zz(T, 120, -60, WH); }, { s: b }); [[600, 1330, 26], [620, 1400, 18]].forEach(([x1, y1, r]) => { if (b > 0.5) circ(x1 + X, y1, r, WH); }); }
      heads(t, [["b1", A("vo02", 0), h, -0.018]]); heads(t, [["b2", h, 99, -0.018], ["b3", A("vo02", 10), 99, 0.012]]);
    } },
    { at: A("vo03", 0) - 0.34, from: "l", jolt: [A("vo03", 3)], draw: (t) => {
      const T = on2(t), b = A("vo03", 3) - 0.05, n = A("vo03", 6) - 0.1, k = A("vo03", 9) - 0.15, u = pr(t, n, 0.5, E.io); bgd("blue"); put("floor", 0, 0); at2(500, 1190 - 60 * u, () => { put("ad", 0, 0); if (T > b) put("star", 236, -236, { s: drop(t, b) * 1.05, r: 0.12 + 0.04 * Math.sin(T * 8) }); if (T > k) put("tiny", 0, 372, { s: drop(t, k) * 1.12, r: -0.03 }); }, { r: -0.03 });
      pic(T > n ? "agent_oops" : "agent", 900, 1860, 390, { f: -1, r: T > n ? 0.03 * Math.sin(T * 24) : 0.03 * Math.sin(T * 7) }); if (u > 0 && T < k + 0.15) pic("mag", lerp(200, 480, u), lerp(2300, 1830, u), 360, { r: -0.5 + 0.1 * Math.sin(T * 7) });
      heads(t, [["c1", A("vo03", 0), n, -0.018], ["c2", b, n, 0.012]]); heads(t, [["c3", n, 99, -0.018], ["c4", A("vo03", 8), 99, 0.012]]);
    } },
    { at: A("vo04", 0) - 0.34, from: "r", draw: (t) => {
      const T = on2(t), f = A("vo04", 9) - 0.05, bk = f + 0.75, u = pr(t, f, 0.6, E.io), v = pr(t, f + 0.6, 0.8, E.in), w = pr(t, bk + 0.15, 0.7, E.in), wg = T > A("vo04", 3) && T < f ? 10 * Math.sin(T * 26) : 0; bgd("ink"); lot(T, [640, 880, 1120, 1600, 1840], 60, 830, [444]);
      [[760, "G", "K"], [1000, "T", "G"], [1720, "K", "T"]].forEach(([y, a, b]) => { top(a, 250, y, t, { face: 0 }); top(b, 640, y, t, { face: 0 }); }); rect(64, 1262, 762, 330, "#6f6b62"); for (let y = 1262; y < 1590; y += 44) rect(440, y, 8, 26, WH);
      top("R", 250 + Math.max(0, wg) * 0.6 + 1050 * w, 1430, t, { s: 1.12, look: [0.9, 0] }); const bx = lerp(656, 960, u), by = 1430 + 900 * v; top("B", bx, by, t, { s: 1.12, r: (Math.PI / 2) * pr(t, f + 0.35, 0.35, E.io), look: [0.3, -0.6], lid: T < A("vo04", 4) ? 0.95 : 0 });
      if (T > A("vo04", 6) && T < f + 0.5) { put("bk", 220, 1560, { s: drop(t, A("vo04", 6)), r: -0.04 }); } if (T > A("vo04", 10) && T < f + 0.6) put("fr", 660, 1560, { s: drop(t, A("vo04", 10)), r: 0.04 }); num(1, bx, by - 0, t, f + 0.1); if (T > bk) num(2, 250 + 1050 * w, 1430, t, bk);
      heads(t, [["d1", A("vo04", 0), A("vo04", 3), -0.018]]); heads(t, [["d2", A("vo04", 3), 99, -0.018], ["d3", f + 0.5, 99, 0.012]]);
    } },
    { at: A("vo05", 0) - 0.34, from: "b", draw: (t) => {
      const T = on2(t), b = A("vo05", 3) - 0.05, f = A("vo05", 5) - 0.1; bgd("ink"); lot(T, [640, 880, 1300, 1560, 1820], 300, 780, []); [[760, "K"], [1010, "G"]].forEach(([y, a]) => top(a, 540, y, t, { face: 0 })); rect(304, 1306, 472, 508, "#4f8d86"); rect(300, 1555, 480, 10, WH);
      [["R", 1430, 0, -1], ["B", 1690, 0.18, 1]].forEach(([n, y, d, q]) => { const u = pr(t, f + d, 0.5, E.io), v = pr(t, f + d + 0.4, 0.7, E.in), r = q * (Math.PI / 2) * pr(t, f + d + 0.25, 0.3, E.io); top(n, lerp(530, 950, u) , y + q * 1000 * v, t, { s: 1.12, r, look: [0.8, -0.2 * q] }); }); [0, 1].forEach((i) => arrow(730, 1430 + i * 260, 900, 1430 + i * 260, pr(t, b + i * 0.12, 0.25) * (T < f + 0.3 ? 1 : 0), WH, 18, 0)); pic("me_up", 150, 1840, 250, { r: 0.05 * Math.sin(T * 9) });
      heads(t, [["e1", A("vo05", 0), 99, -0.018], ["e2", b, 99, 0.012]]);
    } },
    { at: A("vo06", 0) - 0.34, from: "l", draw: (t) => {
      const T = on2(t), n = A("vo06", 8) - 0.12, z = pr(t, n, 0.4, E.io); bgd(z < 1 ? "sky" : "navy"); if (z < 1) { put("floor", 0, 0); at2(540, 880, () => { put("board", 0, 0, { s: 1.5 }); [[-135, "key_must"], [135, "key_red"]].forEach(([x, k], i) => at2(x, 30, () => pic(k, 0, 0, 230, { ax: 0.14, ay: 0.5, r: Math.PI / 2 + 0.12 * Math.sin(T * 6 + i) }))); }); [["mum", 230, 330, 0], ["me_tada", 560, 380, 1], ["boy", 870, 330, 2]].forEach(([m, x, w, k]) => pic(m, x, 1850 - 12 * Math.abs(Math.sin(T * 7 + k)), w, { r: 0.03 * Math.sin(T * 7 + k) })); }
      if (z > 0) at2(1200 * (1 - z), 0, () => { rect(-20, 0, 1120, 1960, "#23365c"); put("floor", 0, 0); const P = [[-40, 620], [1120, 620], [1120, 1120], [-40, 1240]]; rect(-20, 600, 1120, 560, "#3a5486"); pic("sofa", 660, 1130, 520); pic("tenant", 660, 1096, 270, { r: 0.05 * Math.sin(T * 2) }); rect(626, 774, 82, 26, C.blue, 12); zz(T, 800, 860, WH); pic("me_sulk", 320, 1950, 520, { r: 0.02 * Math.sin(T * 16) }); at2(800, 1520, () => { pic("phone", 0, 250, 250); circ(0, 0, 60, C.leaf); word("CALL 12", 0, 160, 62, WH); [0, 1, 2].forEach((i) => { const v = mod(T * 1.4 + i / 3, 1); g.beginPath(); g.arc(0, 0, 60 + 80 * v, 0, TAU); g.strokeStyle = `rgba(251,246,234,${0.8 * (1 - v)})`; g.lineWidth = 9; g.stroke(); }); }, { r: 0.1 * Math.sin(T * 40) }); if (T > A("vo06", 12)) put("ms", 760, 1330, { s: drop(t, A("vo06", 12)) * 1.05, r: -0.05 }); });
      heads(t, [["f1", A("vo06", 0), n, -0.018], ["f2", A("vo06", 2), n, 0.012]]); heads(t, [["f3", n, 99, -0.018], ["f4", A("vo06", 14) - 0.2, 99, 0.012]]);
    } },
    { at: A("vo07", 0) - 0.36, from: "r", jolt: [A("vo07", 10)], draw: (t) => {
      const T = on2(t), a = A("vo07", 5) - 0.1, s = A("vo07", 8), b = A("vo07", 10) - 0.05, u = pr(t, b, 0.4, E.back); bgd("red"); put("floor", 0, 0); at2(500, 1130, () => { put("ask", 0, 0, { s: 1.06 }); const q = [[-1, a], [1, s]]; if (T > a) { [["R", -286], ["B", -117]].forEach(([n, x], i) => at2(x, -166, () => put("top" + n, 0, 0), { r: Math.PI / 2, s: 0.72 * drop(t, a + i * 0.1) })); } if (T > s) [["R", -245], ["B", -68]].forEach(([n, y], i) => at2(202, y, () => put("top" + n, 0, 0), { r: Math.PI / 2, s: 0.42 * drop(t, s + i * 0.1) })); }, { r: -0.025 });
      if (u > 0) at2(620, 1530 + 800 * (1 - u), () => { put("title", 0, 0, { s: 1.12 }); [[0, 60], [1, 160]].forEach(([i, y]) => { const c = b + 0.4 + i * 0.22; box(30, y - 62, 72, 72, 8); g.strokeStyle = C.ink; g.lineWidth = 9; g.stroke(); word("?", 66, y + 6, 74, C.red); }); }, { r: 0.04 }); pic(u > 0 ? "me_tada" : "me_pick", 150, 1870, 300, { r: 0.03 * Math.sin(T * 7) });
      heads(t, [["g1", A("vo07", 0), a, -0.018]]); heads(t, [["g2", a, 99, -0.018], ["g3", b, 99, 0.012]]);
    } },
    { at: A("vo08", 0) - 0.36, from: "b", draw: (t) => {
      const T = on2(t), a = A("vo08", 3), o = pr(t, a + 0.1, 0.55, E.io), z = 0.86 + 0.14 * pr(t, a, 0.9); at2(540, 1300, () => { g.translate(-540, -1300); park(T, "#e9c98a"); car("R", 300, 1740, t, { look: [0.1, 0.4], m: -1 }); car("B", 820, 1740, t, { look: [-0.2, 0.4], bl: 1.4, m: 0.4 }); }, { s: z });
      const D = 545 * o; clip(() => { g.beginPath(); g.rect(-20, 0, 1120, 1960); }, () => { at2(545 - D, 700, () => put("cover", 0, 0)); at2(535 + D, 700, () => put("cover", 0, 0), { sx: -1 }); }); rect(-20, 0, 1120, 610, "#6d7076"); rect(-20, 590, 1120, 24, "#4c4a47"); if (T > A("vo08", 0)) put("lv", 900, 500, { s: 1 });
      pic("agent", 190, 1900, 330, { r: 0.02 * Math.sin(T * 6) }); pic(o > 0.5 ? "me_pick" : "me_tada", 900, 1900, 330, { r: 0.02 * Math.sin(T * 7) });
      heads(t, [["h1", A("vo08", 0), A("vo08", 5) - 0.1, -0.018]]); heads(t, [["h2", A("vo08", 5) - 0.1, 99, -0.018]]);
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
