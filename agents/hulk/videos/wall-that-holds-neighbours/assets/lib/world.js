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
  // ==================== Don't knock down this wall ====================
  // A hammer hits a wall and the neighbours upstairs jump -> a new condo, a dream of one big room -> two walls, same-same -> one is a divider and walks off -> the other goes down to the ground with every floor on it -> don't guess -> ask for the plans, a yes in writing -> ask before you sign -> the hammer again, loops.
  const PICS = ["mum", "boy", "girl", "tenant", "agent", "agent_oops", "nbsing", "noodles", "steam", "lamp", "sofa", "me_up", "me_tada", "me_pick", "me_worry", "me_tea", "me_slide", "dog", "pot", "mag", "key", "rubber", "pen", "hold", "st_tok"];
  const PAPERS = ["red", "kraft", "teal", "mustard", "sky", "forest", "blue", "ink", "leaf", "cream", "navy"];
  const A = (v, i, d = 0) => at(v, i) + d;
  const WH = "#fbf6ea", CR = "#f3e4c0";

  function props() {
    cut("wallp", [-96, -800, 96, 6], () => { rect(-84, -796, 168, 800, CR); rect(-84, -36, 168, 40, "#c9a877"); rect(-84, -796, 168, 18, "#d9c396"); }, { dots: 0.26, vol: 0.38 });
    cut("wallb", [-96, -800, 96, 6], () => { rect(-84, -796, 168, 800, "#e9a07c"); for (let r = 0; r < 16; r++) for (let c = -1; c < 2; c++) { const x = -84 + c * 84 + (r % 2) * 42, y = -790 + r * 50; rect(x + 4, y, 76, 42, "#d9825a", 4); [16, 38, 60].forEach((d) => ell(x + 4 + d, y + 21, 8, 12, "#8a4326")); } }, { dots: 0.22, vol: 0.34 });
    const conc = (x, y, w, h, n) => { rect(x, y, w, h, "#8d8f94"); for (let i = 0; i < n; i++) circ(x + rnd(i) * w, y + rnd(i * 3 + 1) * h, 4 + 8 * rnd(i * 7), "rgba(60,62,68,.35)"); [0.2, 0.5, 0.8].forEach((q) => rect(x + w * q - 4, y, 8, h, "#5a3a2c")); };
    cut("wallc", [-96, -800, 96, 6], () => conc(-84, -796, 168, 800, 60), { dots: 0.3, vol: 0.4 });
    cut("spine", [-66, -1190, 66, 6], () => conc(-54, -1186, 108, 1190, 70), { dots: 0.3, vol: 0.4 });
    cut("foot", [-330, -10, 330, 130], () => { shape("M-150 0H150L310 118H-310Z", "#8d8f94"); for (let i = 0; i < 26; i++) circ(-230 + rnd(i) * 460, 30 + rnd(i * 5) * 80, 5 + 7 * rnd(i * 3), "rgba(60,62,68,.35)"); }, { dots: 0.35 });
    cut("fl", [-470, -16, 470, 16], () => { rect(-460, -13, 920, 26, "#b9b2a4"); rect(-460, -13, 920, 7, WH); }, { edge: 6, dots: 0.25 });
    cut("slab", [-640, -40, 640, 40], () => { rect(-630, -34, 1260, 68, "#b9b2a4"); rect(-630, -34, 1260, 12, WH); }, { dots: 0.3, ss: 1.1 });
    cut("shoeB", [-30, -30, 70, 14], () => { shape("M-26 12V-28H22C24 -6 66 -12 66 12Z", C.ink); }, { edge: 5, vol: 0.3 });
    cut("hammer", [-90, -300, 110, 20], () => { rect(-13, -250, 26, 262, "#a9632f", 8); rect(-13, -40, 26, 52, C.ink, 8); rect(-78, -292, 176, 92, "#6d7076", 10); rect(-78, -292, 34, 92, "#4c4e54", 8); rect(66, -292, 34, 92, "#4c4e54", 8); }, { dots: 0.35, vol: 0.5 });
    cut("helm", [-120, -110, 120, 20], () => { shape("M-92 0C-92 -120 92 -120 92 0Z", C.must); rect(-116, -10, 232, 24, C.mustS, 12); rect(-14, -96, 28, 92, C.mustS, 10); }, { edge: 6 });
    cut("cloud", [-470, -210, 470, 190], () => { [[-330, 40, 130, 96], [-240, -70, 150, 110], [-40, -110, 190, 92], [190, -84, 170, 106], [330, 30, 130, 104], [150, 100, 200, 84], [-130, 104, 210, 80]].forEach(([x, y, a, b]) => ell(x, y, a, b, WH)); rect(-330, -90, 660, 200, WH, 60); }, { dots: 0.16, vol: 0.3 });
    cut("win", [-160, -130, 160, 130], () => { rect(-150, -120, 300, 240, WH); rect(-136, -106, 272, 212, "#8fc7c0"); shape("M-136 106V40C-70 0 -20 60 40 20C80 0 110 20 136 10V106Z", C.leaf); circ(70, -50, 34, C.must); rect(-5, -120, 10, 240, WH); }, { edge: 5, dots: 0.2 });
    cut("desk", [-520, -330, 520, 10], () => { rect(-500, -300, 1000, 306, "#a9632f"); rect(-516, -326, 1032, 46, "#8a5a2c", 8); rect(-420, -230, 840, 150, "#c68a4c", 8); word("MANAGEMENT", 0, -122, 108, WH); }, { dots: 0.28 });
    const plan = () => { const L = (p, c, w) => line(p, c, w, "butt"); L([[-300, -190], [300, -190], [300, 190], [-300, 190], [-300, -204]], C.ink, 26); L([[-90, -190], [-90, 100]], "rgba(29,32,35,.75)", 7); L([[-104, -190], [-104, 100]], "rgba(29,32,35,.75)", 7); L([[110, -190], [110, 190]], C.red, 30); L([[-300, 40], [-220, 40]], "rgba(29,32,35,.75)", 7); g.strokeStyle = "rgba(29,32,35,.6)"; g.lineWidth = 5; [[-240, -110, 90, 120], [190, -110, 90, 120], [0, 60, 130, 60]].forEach(([x, y, a, b]) => { box(x - a / 2, y - b / 2, a, b, 8); g.stroke(); }); };
    sheet("plan", "cream", rag(-370, -260, 370, 260, 12, 7), { then: plan });
    sheet("yes", "cream", rag(-250, -330, 250, 330, 5, 7), { then: () => { word("YES", 0, -110, 190, C.tealS); word("you may take out wall 1", 0, -36, 44, C.ink, { f: "CaveatBrush" }); [0, 1].forEach((i) => rect(-180, 6 + i * 40, 360 - 90 * i, 12, "rgba(30,34,38,.25)", 6)); rect(-180, 236, 230, 6, C.ink); } });
    sheet("spa", "cream", rag(-330, -440, 330, 440, 7, 8), { then: () => { word("AGREEMENT", 0, -300, 116, C.ink); for (let i = 0; i < 8; i++) rect(-250, -240 + i * 52, 500 - 120 * (i % 3 === 2), 15, "rgba(30,34,38,.22)", 7); rect(-250, 330, 320, 7, C.ink); word("sign here", -90, 384, 48, C.red, { f: "CaveatBrush" }); } });
    sheet("floor", "ink", rag(-60, 1764, 1140, 2040, 8)); sheet("ground", "kraft", rag(-60, 1776, 1140, 2040, 3));
    label("a1", "DON'T KNOCK DOWN", 126, "cream"); label("a2", "THIS WALL.", 164, "red", C.cream); label("a3", "IT'S HOLDING UP", 140, "cream"); label("a4", "YOUR NEIGHBOURS.", 130, "mustard"); label("k1", "NEW CONDO!", 160, "cream"); label("k2", "ONE BIG ROOM?", 142, "mustard");
    label("c1", "TWO WALLS.", 164, "cream"); label("c2", "SAME-SAME?", 164, "red", C.cream); label("w1", "WALL 1", 60, "ink", C.cream, { al: 0.5 }); label("w2", "WALL 2", 60, "ink", C.cream, { al: 0.5 });
    label("d1", "JUST A DIVIDER.", 142, "cream"); label("d2", "NOTHING MOVES.", 142, "teal", C.cream);
    label("e1", "THIS ONE GOES", 134, "cream"); label("e2", "TO THE GROUND.", 134, "red", C.cream); label("e3", "EVERY FLOOR", 142, "cream"); label("e4", "SITS ON IT.", 142, "mustard");
    label("f1", "CAN'T TELL.", 170, "cream"); label("f2", "DON'T GUESS.", 158, "ink", C.cream); label("q", "?", 170, "red", C.cream, { al: 0.5 });
    label("g1", "ASK FOR", 150, "cream"); label("g2", "THE BUILDING PLANS.", 108, "red", C.cream); label("g3", "GET A YES,", 150, "cream"); label("g4", "IN WRITING.", 158, "mustard"); label("ok", "CAN GO", 46, "teal", C.cream, { al: 0.5 }); label("no", "STAYS", 46, "red", C.cream, { al: 0.5 });
    label("h1", "BUYING TO RENOVATE?", 106, "cream"); label("h2", "WHICH WALLS CAN GO?", 106, "red", C.cream); label("h3", "ASK BEFORE", 146, "cream"); label("h4", "YOU SIGN.", 170, "mustard");
    label("z1", "FOLLOW", 132, "ink", C.cream); label("z2", "SENANGHOMES", 132, "red", C.cream); label("z3", "for more information like this", 66, "cream", C.ink, { f: "CaveatBrush" });
  }

  const UP = 1012, DN = 1772; // the floor upstairs, the floor down here
  function room(col, wall) { bgd(col); rect(-20, UP + 20, 1120, 800, wall); rect(-20, UP + 600, 1120, 220, "rgba(120,70,20,.14)"); put("floor", 0, 0); }
  // a wall with a face; kind: p painted, b bricks, c concrete; peel 0..1 shows the inside
  function wall(x, y, t, o = {}) { const T = on2(t); at2(x, y, () => { put("wallp", 0, 0); if (o.peel) clip(() => { g.beginPath(); g.rect(-140, -840, 280, 860 * o.peel); }, () => put(o.kind, 0, 0)); if (o.face !== 0) { const k = o.pop ?? 1; [-1, 1].forEach((q) => { at2(q * 40, -404, () => eye(0, 0, 37, o.look || [0, 0], { lid: Math.max(o.lid || 0, blink(t, o.bl ?? 0.7)), sk: "#d9c396" }), { s: k }); if (o.brow) line([[q * 12, -458 - 8 * o.brow], [q * 70, -458 + 12 * o.brow]], C.ink, 11); }); if (o.open) mouth(0, -320, 56, o.open); else mouth(0, -322, 56, 0, o.m ?? 1); } if (o.feet) [-1, 1].forEach((q, i) => put("shoeB", q * 42 - 8, 18 + (o.walk ? 12 * Math.sin(T * 14 + i * 3.1) : 0), { s: 1.35, sx: o.feet * 1.35 })); }, { r: o.r || 0, sx: o.sx || 1 }); }
  // who lives upstairs; j 0..1 how high they jump
  function upstairs(t, j = 0, o = {}) { const T = on2(t), tl = o.tilt || 0; at2(540, UP, () => { put("slab", 0, 0); const h = (k) => -34 - 105 * j * k; pic("sofa", 250, -30 - 26 * j, 400, { r: 0.05 * j }); pic("nbsing", -380, h(1), 176, { r: 0.05 * Math.sin(T * 6) - 0.14 * j }); pic("mum", 180, h(0.9) - 34, 178, { r: 0.03 * Math.sin(T * 5) + 0.12 * j }); pic("boy", 330, h(1.15) - 30, 180, { r: 0.04 * Math.sin(T * 6 + 1) - 0.1 * j }); at2(-130, -34 - 60 * j, () => { pic("lamp", 0, 0, 190); }, { r: -0.16 * j }); }, { r: tl }); }

  const PER = 1.5;
  function hook(u, t) {
    const T = on2(u), q = mod(u, PER) / PER, h = Math.exp(-q * 9), j = q < 0.34 ? Math.sin((q / 0.34) * Math.PI) * 0.9 + 0.12 * (1 - q / 0.34) : 0, bk = q < 0.12 ? 0 : q < 0.5 ? E.io((q - 0.12) / 0.38) : q < 0.88 ? 1 : 1 - E.in((q - 0.88) / 0.12); room("blue", "#f0c987");
    upstairs(u, on2(j * 12) / 1 ? j : 0, { tilt: 0.022 * h }); const sq = 1 - 0.05 * h;
    wall(700 + 10 * h, DN, u, { look: q < 0.5 ? [-0.9, -0.1] : [-0.8, -0.5], open: 0.45 + 0.5 * h, brow: -1, r: 0.02 * h, bl: 0.35 });
    [[[620, 1532], [678, 1552], [666, 1600], [724, 1640]], [[620, 1540], [650, 1590], [640, 1640]], [[622, 1532], [664, 1530], [700, 1546]]].forEach((p) => line(p, C.ink, 7));
    const gx = 262, gy = DN + 26; pic("me_up", gx, gy, 330, { r: 0.05 * (1 - 2 * bk), f: 1 }); put("helm", gx + 2, gy - 486, { s: 0.92, r: 0.05 * (1 - 2 * bk) });
    at2(gx + 142, gy - 390, () => put("hammer", 0, 0, { s: 1.12 }), { r: lerp(1.16, -0.35, bk) + (bk === 1 ? 0.035 * Math.sin(T * 22) : 0) });
    if (q < 0.3) { pic("st_tok", 520, 1668, 230, { ay: 0.5, s: 0.8 + 0.4 * h, r: -0.1 }); for (let i = 0; i < 6; i++) { const a = -2.6 + i * 0.5, d = 90 + 620 * q; rect(618 + Math.cos(a) * d - 13, 1520 + Math.sin(a) * d + 700 * q * q - 10, 26, 20, i % 2 ? CR : "#c9b48a", 3); } }
  }
  const nbs = (t, x, y, n, w, f = 1, k = 0) => pic(n, x, y, w, { f, r: 0.03 * Math.sin(on2(t) * 5 + k) });

  const SC = [
    { at: 0, draw: (t) => { const b = A("vo01", 5) - 0.12; hook(t, t); heads(t, [["a1", -1, b, -0.018], ["a2", -1, b, 0.012]]); heads(t, [["a3", b, 99, -0.018], ["a4", A("vo01", 8), 99, 0.012]]); } },
    { at: A("vo02", 0) - 0.34, from: "r", draw: (t) => {
      const T = on2(t), d = A("vo02", 7) - 0.15, u = pr(t, d, 0.35, E.back); bgd("teal"); rect(-20, UP + 20, 1120, 800, "#f0c987"); put("floor", 0, 0); put("slab", 540, UP); pic("sofa", 540, 1782, 400); wall(214, DN, t, { face: 0 }); wall(866, DN, t, { face: 0 });
      pic("me_tada", 520, 1810 - 10 * Math.abs(Math.sin(T * 9)), 330, { r: 0.03 * Math.sin(T * 7) }); pic("key", 694, 1566 - 10 * Math.abs(Math.sin(T * 9)), 190, { ax: 0.14, ay: 0.5, r: 1.2 + 0.3 * Math.sin(T * 9) });
      if (u > 0) { [[620, 1310, 24], [640, 1130, 34]].forEach(([x, y, r], i) => { if (T > d - 0.1 + i * 0.06) { circ(x, y, r + 6, WH); } }); at2(540, 770, () => { put("cloud", 0, 0, { s: 1.08 }); put("win", -30, -86, { s: 0.92 }); pic("sofa", -30, 166, 290); pic("lamp", -260, 158, 120); pic("pot", 250, 158, 110); pic("dog", 180, 170, 110, { r: 0.05 * Math.sin(T * 9) }); }, { s: u }); }
      heads(t, [["k1", A("vo02", 0), d, -0.018]]); heads(t, [["k2", d, 99, 0.012]]);
    } },
    { at: A("vo03", 0) - 0.32, from: "l", jolt: [A("vo03", 9)], draw: (t) => {
      const T = on2(t), a = A("vo03", 0), s = A("vo03", 6) - 0.1, k = Math.sin(T * 3.2) > 0 ? 1 : -1; bgd("mustard"); rect(-20, UP + 20, 1120, 800, "#bfdcd8"); put("floor", 0, 0); put("slab", 540, UP); [[220, 0], [860, 1]].forEach(([x, i]) => { wall(x, DN, t, { pop: drop(t, a + 0.1 + i * 0.12), look: T > s ? [0, 0] : [i ? -0.9 : 0.9, 0.2], m: 1.3, bl: 0.9 }); if (T > s) put("w" + (i + 1), x, 1704, { s: drop(t, s + i * 0.14), r: i ? 0.04 : -0.04 }); });
      const L = T < s ? 1 : k; pic("me_pick", 540, 1816, 330, { f: L, r: 0.02 * Math.sin(T * 7) }); pic("mag", 540 + 170 * L, 1600 + 10 * Math.sin(T * 6), 150, { ay: 0.4, r: -0.5 * L });
      heads(t, [["c1", A("vo03", 0), 99, -0.018], ["c2", s, 99, 0.012]]);
    } },
    { at: A("vo04", 0) - 0.34, from: "r", draw: (t) => {
      const T = on2(t), p = pr(t, A("vo04", 2), 0.5, E.io), go = A("vo04", 6) - 0.1, end = A("vo04", 9), x = lerp(330, -190, pr(t, go, end - go + 0.1, E.io)), wk = T > go && T < end; room("sky", "#f0c987"); upstairs(t, 0); put("slab", 540, UP);
      wall(860, DN, t, { look: [-0.9, 0.1], bl: 1.6, m: 0.4 }); wall(x, DN - (wk ? 12 * Math.abs(Math.sin(T * 14)) : 0), t, { kind: "wallb", peel: p, feet: T > go - 0.15 ? -1 : 0, walk: wk, look: wk ? [-0.8, 0] : [0.6, 0.1], m: 1.3, r: wk ? 0.04 * Math.sin(T * 14) : 0 });
      pic(T > go ? "me_slide" : "me_pick", 590, 1816, T > go ? 330 : 300, { r: 0.03 * Math.sin(T * 7) });
      heads(t, [["d1", A("vo04", 2), 99, -0.018], ["d2", A("vo04", 9), 99, 0.012]]);
    } },
    { at: A("vo05", 0) - 0.34, from: "b", jolt: [A("vo05", 9)], draw: (t) => {
      const T = on2(t), dn = pr(t, A("vo05", 2), A("vo05", 9) - A("vo05", 2), E.io), s = A("vo05", 10) - 0.15; bgd("forest"); put("ground", 0, 0); const Y0 = 632, HH = 190, n = 6; rect(80, Y0, 920, HH * n, "#24364f"); for (let f = 0; f < n; f++) { rect(86, Y0 + f * HH + 12, 908, HH - 22, ["#f0c987", "#bfdcd8", "#eca58f"][f % 3]); }
      if (dn >= 1) put("foot", 540, Y0 + HH * n - 2); clip(() => { g.beginPath(); g.rect(300, Y0 - 60, 480, 60 + (HH * n + 30) * dn); }, () => put("spine", 540, Y0 + HH * n + 10, { sx: 1.1 }));
      const who = [["nbsing", "sofa"], ["mum", "boy"], ["noodles", "me_tea"], ["lamp", "tenant"], ["agent", "girl"], ["dog", "pot"]], wd = { nbsing: 104, sofa: 210, mum: 104, boy: 118, noodles: 120, me_tea: 122, lamp: 120, tenant: 104, agent: 116, girl: 112, dog: 130, pot: 100 };
      for (let f = 0; f < n; f++) { const c = s + (n - 1 - f) * 0.13, b = 12 * hit(T, c, 0.3); put("fl", 540, Y0 + (f + 1) * HH - 6 + b); who[f].forEach((m, i) => nbs(t, i ? 790 : 250, Y0 + (f + 1) * HH - 18 - 26 * hit(T, c + 0.05, 0.4) + b, m, wd[m], 1, f + i)); } put("fl", 540, Y0);
      const pu = T > s ? 1 : 0; [-1, 1].forEach((q) => { eye(540 + q * 27, 760, 27, [0, pu ? -0.8 : 0.9], { lid: pu ? 0.35 : blink(t, 0.5), sk: "#8d8f94" }); line([[540 + q * 8, 722 + 8 * pu], [540 + q * 50, 718 - 6 * pu]], C.ink, 9); }); mouth(540, 828, 46, 0, pu ? -1 : 1);
      if (pu) for (let i = 0; i < 4; i++) { const v = mod(T * 1.5 + i / 4, 1), q = i % 2 ? 1 : -1; at2(540 + q * (66 + 44 * v), 730 + 26 * i - 50 * Math.sin(v * Math.PI), () => shape("M0 -18C4 -9 12 -4 12 3A12 11 0 0 1 -12 3C-12 -4 -4 -9 0 -18Z", "#2c62b8"), { a: 1 - v }); }
      heads(t, [["e1", A("vo05", 0), s, -0.018], ["e2", A("vo05", 5), s, 0.012]]); heads(t, [["e3", s, 99, -0.018], ["e4", A("vo05", 13), 99, 0.012]]);
    } },
    { at: A("vo06", 0) - 0.32, from: "l", jolt: [A("vo06", 6)], draw: (t) => {
      const T = on2(t), k = A("vo06", 6) - 0.05; bgd("red"); put("floor", 0, 0); [[230, 0], [850, 1]].forEach(([x, i]) => { wall(x, DN, t, { sx: 1.35, look: [0.8 * Math.sin(T * 4), 0], bl: 1.2, m: 1.4 }); if (T > A("vo06", 1) + i * 0.15) put("q", x, 1130, { s: drop(t, A("vo06", 1) + i * 0.15), r: (i ? 0.1 : -0.1) + 0.04 * Math.sin(T * 6) }); });
      pic("me_pick", 540, 1826, 420, { r: T > k ? 0.03 * Math.sin(T * 20) : 0.04 * Math.sin(T * 5) });
      heads(t, [["f1", A("vo06", 0), 99, -0.018], ["f2", k, 99, 0.012]]);
    } },
    { at: A("vo07", 0) - 0.36, from: "r", jolt: [A("vo07", 10)], draw: (t) => {
      const T = on2(t), a = A("vo07", 4) - 0.1, y = A("vo07", 7) - 0.12, k = A("vo07", 10), u = pr(t, a, 0.4, E.out) * (1 - pr(t, y, 0.3, E.in)), v = pr(t, y + 0.05, 0.4, E.back); bgd("teal"); put("floor", 0, 0); pic("agent", 190, 1768, 420, { r: 0.02 * Math.sin(T * 6) }); pic("me_pick", 930, 1742, 320, { r: 0.02 * Math.sin(T * 6 + 2) }); put("desk", 540, 1800);
      if (u > 0) at2(540, 862 - 900 * (1 - u), () => { put("plan", 0, 0, { s: 1.06 }); const b = A("vo07", 5); if (T > b) { put("ok", -110, 170, { s: drop(t, b), r: -0.05 }); put("no", 126, 60, { s: drop(t, b + 0.25), r: 0.05 }); } }, { r: 0.02 * Math.sin(T * 4) });
      if (v > 0) at2(570, 1066 - 1300 * (1 - v), () => { put("yes", 0, 0, { s: 1.2 }); const w = pr(t, A("vo07", 12), 0.45, E.lin); if (w > 0) { const P = []; for (let i = 0; i <= 26 * w; i++) P.push([-200 + i * 9.4, 240 - 34 * Math.sin(i * 1.15) * (1 - i / 40)]); if (P.length > 1) line(P, C.blue, 9); const e = P[P.length - 1]; pic("pen", e[0], e[1], 46, { r: 0.45 }); } }, { r: -0.04 });
      heads(t, [["g1", A("vo07", 0), y, -0.018], ["g2", A("vo07", 5), y, 0.012]]); heads(t, [["g3", y, 99, -0.018], ["g4", A("vo07", 11), 99, 0.012]]);
    } },
    { at: A("vo08", 0) - 0.36, from: "b", jolt: [A("vo08", 10)], draw: (t) => {
      const T = on2(t), a = A("vo08", 5) - 0.1, b = A("vo08", 10) - 0.08; bgd("mustard"); put("floor", 0, 0); [[-10, 0], [1090, 1]].forEach(([x, i]) => { const q = pr(t, a + i * 0.1, 0.3, E.back); if (q > 0) wall(x + (i ? 1 : -1) * 190 * (1 - q), DN, t, { sx: 1.3, look: [i ? -0.9 : 0.9, 0.5], bl: 0.4 + i }); });
      put("spa", 520, 1330, { s: 1.12, r: -0.03 }); const w = T < a ? 0.5 + 0.5 * Math.sin(T * 7) : T < b ? 0.5 : pr(t, b, 0.3); const px = T < a ? 330 + 60 * w : 470, py = T < a ? 1690 - 26 * w : 1560; at2(px + 20, py + 8, () => { pic("pen", 0, 0, 74, { r: 0.55 }); pic("hold", 142, -150, 200, { ay: 0.5, r: 0.3 }); });
      pic(T > a ? "agent_oops" : "agent", 900, 1850, 330, { f: -1, r: T > a ? 0.03 * Math.sin(T * 22) : 0.02 * Math.sin(T * 6) }); pic(T > a ? "me_tada" : "me_pick", 170, 1850, 270);
      heads(t, [["h1", A("vo08", 0), a, -0.018]]); heads(t, [["h2", a, b, -0.018]]); heads(t, [["h3", b, 99, -0.018], ["h4", b + 0.3, 99, 0.012]]);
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
