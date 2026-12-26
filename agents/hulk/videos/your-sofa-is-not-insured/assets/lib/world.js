// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best and the reels after it.
// The insurance is a raincoat: the condo wears one, the sofa stands in the rain -> the law puts it on the building -> ceiling and walls covered, your things are not -> turn the home upside down -> the new kitchen -> ask for a copy -> a raincoat for everything that fell out, loops.
// Every cue is a spoken word (cues.js, written by tools/build.py).
(() => {
  const W = 1080, H = 1920, Q = window.CUES, TAU = Math.PI * 2;
  const at = (v, i) => Q[v][i][1], fin = (v) => Q[v][Q[v].length - 1][2];
  const cv = document.getElementById("cv"), main = cv.getContext("2d");
  let g = main;

  // ---------- time ----------
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
  const E = {
    lin: (x) => x, out: (x) => 1 - (1 - x) ** 3, in: (x) => x ** 3, io: (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2),
    expo: (x) => (x >= 1 ? 1 : 1 - 2 ** (-10 * x)), back: (x) => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2,
    spring: (x) => (x >= 1 ? 1 : 1 - Math.exp(-6 * x) * Math.cos(11 * x)),
  };
  const pr = (t, a, d, e = E.out) => e(clamp((t - a) / d));
  const hit = (t, a, d = 0.35) => (t < a ? 0 : Math.exp(-(t - a) / (d * 0.35))); // 1 at the hit, fading
  const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  // ---------- colour ----------
  const C = {
    ink: "#1B1147", violet: "#24135A", cream: "#FFF6E3", creamS: "#EFD9BD", yel: "#FFC93C", yelS: "#F2A01E", yelL: "#FFE08A",
    coral: "#FF5E5B", coralS: "#D93A55", coralL: "#FF8A7D", mint: "#4CE0B3", mintS: "#22B08C", navy: "#2B2F73", navyS: "#1E2157", navyL: "#474DA3",
    goose: "#FFFDF6", gooseS: "#CFC9EE", bill: "#FF9F1C", billS: "#E87511",
  };

  // ---------- shapes ----------
  const box = (x, y, w, h, r = 0) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const fill = (c) => { g.fillStyle = c; g.fill(); };
  const rect = (x, y, w, h, c, r = 0) => { box(x, y, w, h, r); fill(c); };
  const circ = (x, y, r, c) => { g.beginPath(); g.arc(x, y, Math.max(r, 0), 0, TAU); fill(c); };
  const ell = (x, y, rx, ry, c, rot = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(rx, 0), Math.max(ry, 0), rot, 0, TAU); fill(c); };
  const poly = (p, c) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); fill(c); };
  const line = (p, c, w) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = "round"; g.stroke(); };
  const at2 = (x, y, fn, { s = 1, sx = s, sy = s, r = 0, a = 1 } = {}) => { if (a <= 0 || !sx || !sy) return; g.save(); g.translate(x, y); g.rotate(r); g.scale(sx, sy); g.globalAlpha *= a; fn(); g.restore(); };
  const clip = (path, fn) => { g.save(); path(); g.clip(); fn(); g.restore(); };
  const halo = (x, y, rs, cs) => rs.forEach((r, i) => circ(x, y, r, cs[i]));
  const glow = (x, y, r, c, a = 0.5) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, c + "00"); g.save(); g.globalAlpha *= a; g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); };
  const text = (s, x, y, size, c, { al = "center", sh = null, d = size * 0.055, max = 0 } = {}) => {
    g.font = `800 ${size}px Outfit`; g.textAlign = al; g.textBaseline = "alphabetic";
    if (sh) { g.fillStyle = sh; g.fillText(s, x, y + d); }
    g.fillStyle = c; g.fillText(s, x, y);
  };
  const tag = (s, x, y, size, bg, fg, { s: sc = 1, r = 0, px = size * 0.5, h = size * 1.5 } = {}) => at2(x, y, () => {
    g.font = `800 ${size}px Outfit`; const w = g.measureText(s).width + px * 2;
    rect(-w / 2, -h / 2 + 7, w, h, "rgba(27,17,71,.35)", h * 0.32); rect(-w / 2, -h / 2, w, h, bg, h * 0.32); text(s, 0, size * 0.35, size, fg);
  }, { s: sc, r });
  // ---------- cast (own designs: a hornbill, a travelling goose, a kingfisher) ----------
  const wing = (x, y, ang, len, c, cs, tip) => at2(x, y, () => { ell(len * 0.46, 0, len * 0.54, len * 0.27, cs); ell(len * 0.44, -len * 0.05, len * 0.5, len * 0.21, c); if (tip) ell(len * 0.86, 0, len * 0.16, len * 0.13, tip); }, { r: ang });
  const eye = (x, y, r, b, body) => {
    const k = 1 + 0.35 * b.shock; circ(x, y, r * k, "#FFFFFF"); const px = clamp(b.look[0], -1, 1) * r * 0.36, py = clamp(b.look[1], -1, 1) * r * 0.36;
    circ(x + px, y + py, r * (0.56 - 0.14 * b.shock), C.ink); circ(x + px + r * 0.16, y + py - r * 0.2, r * 0.17, "#FFF");
    const bl = Math.max(b.lid, b.blink); if (bl > 0) clip(() => { g.beginPath(); g.arc(x, y, r * k + 1, 0, TAU); }, () => rect(x - r * 2, y - r * k - 2, r * 4, (r * k * 2 + 4) * bl, body));
  };
  const legs = (c, x1 = -14, x2 = 16) => [x1, x2].forEach((x) => { line([[x, -24], [x, -4]], c, 7); line([[x - 5, -2], [x + 15, -2]], c, 7); });
  function bird(kind, x, y, o = {}) {
    const t = o.t || 0, seed = { hornbill: 1.3, goose: 0, king: 2.1 }[kind], c = (t * 1 + seed * 1.7) % 3.1;
    const b = { look: [0.6, 0], shock: 0, lid: 0, open: 0, sq: 0, rot: 0, w: 1.9, s: 1, f: 1, air: 0, legs: true, blink: c < 0.14 ? Math.sin((c / 0.14) * Math.PI) : 0, ...o };
    if (b.shock > 0.3) b.blink = 0;
    const br = Math.sin(t * 2.6 + seed * 5) * 0.012, sq = b.sq + br;
    if (!b.air && b.legs) ell(x, y + 2, 58 * b.s, 9 * b.s, "rgba(20,10,60,.28)");
    at2(x, y - b.air, () => {
      if (kind === "hornbill") {
        if (b.legs) legs(C.billS);
        poly([[-34, -62], [-98, -34], [-86, -12], [-20, -30]], "#FFFDF6"); poly([[-72, -46], [-98, -34], [-92, -23], [-66, -34]], C.navyS);
        const body = () => { g.beginPath(); g.moveTo(-50, -62); g.bezierCurveTo(-52, -120, -28, -174, 14, -174); g.bezierCurveTo(52, -174, 58, -130, 54, -86); g.bezierCurveTo(50, -34, 26, -14, 0, -14); g.bezierCurveTo(-30, -14, -48, -32, -50, -62); };
        body(); fill(C.navy); clip(body, () => { ell(-46, -60, 44, 90, C.navyS, 0.2); ell(30, -52, 36, 50, "#FFFDF6"); ell(26, -168, 40, 14, C.navyL, -0.1); });
        const op = b.open * 0.28;
        at2(44, -126, () => { g.beginPath(); g.moveTo(-6, 2); g.quadraticCurveTo(46, 12, 74, 32); g.quadraticCurveTo(38, 26, -4, 22); g.closePath(); fill(C.billS); }, { r: op });
        at2(44, -130, () => { g.beginPath(); g.moveTo(-8, -20); g.quadraticCurveTo(56, -22, 84, 38); g.quadraticCurveTo(44, 8, -6, 8); g.closePath(); fill(C.yel); g.beginPath(); g.moveTo(-20, -18); g.quadraticCurveTo(0, -56, 62, -52); g.quadraticCurveTo(50, -38, 44, -10); g.quadraticCurveTo(14, -24, -20, -18); g.closePath(); fill(C.coral); g.beginPath(); g.moveTo(-6, -24); g.quadraticCurveTo(12, -46, 48, -47); g.lineWidth = 6; g.strokeStyle = C.yel; g.lineCap = "round"; g.stroke(); }, { r: -op * 0.6 });
        eye(26, -136, 16, b, C.navyL); wing(-14, -98, b.w, 74, C.navyL, C.navyS);
      } else if (kind === "goose") {
        if (b.legs) legs(C.bill);
        poly([[-40, -58], [-88, -70], [-84, -40], [-30, -26]], C.gooseS); poly([[-68, -66], [-88, -70], [-84, -40], [-66, -44]], C.ink);
        const body = () => { g.beginPath(); g.ellipse(0, -62, 56, 49, -0.12, 0, TAU); }; body(); fill(C.goose); clip(body, () => ell(-30, -34, 62, 44, C.gooseS, 0.3));
        const nx = 26 + b.look[0] * 3, ny = -178;
        g.beginPath(); g.moveTo(18, -74); g.quadraticCurveTo(30, -120, nx, ny); g.lineWidth = 40; g.lineCap = "round"; g.strokeStyle = C.gooseS; g.stroke();
        g.beginPath(); g.moveTo(23, -74); g.quadraticCurveTo(35, -120, nx + 5, ny); g.lineWidth = 31; g.strokeStyle = C.goose; g.stroke();
        const op = b.open * 0.4;
        at2(nx + 18, ny + 2, () => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(34, 6, 50, 10); g.quadraticCurveTo(28, 20, 0, 16); g.closePath(); fill(C.billS); }, { r: op });
        circ(nx + 2, ny - 4, 31, C.goose);
        at2(nx + 18, ny, () => { g.beginPath(); g.moveTo(2, -17); g.quadraticCurveTo(34, -10, 56, 6); g.quadraticCurveTo(30, 12, 2, 8); g.closePath(); fill(C.bill); }, { r: -op * 0.6 });
        eye(nx + 9, ny - 12, 13.5, b, C.gooseS);
        const f = Math.sin(t * 5) * 5; at2(27, -112, () => { g.beginPath(); g.moveTo(-14, 2); g.quadraticCurveTo(-44, 4 + f, -72, -8 - f); g.lineTo(-68, 18 - f); g.quadraticCurveTo(-38, 26 + f, -10, 16); g.closePath(); fill(C.coralS); rect(-25, -11, 52, 25, C.coral, 12); }, { r: -0.1 });
        wing(-16, -78, b.w, 78, C.goose, C.gooseS, C.ink);
      } else {
        if (b.legs) legs(C.billS, -8, 12);
        poly([[-30, -40], [-80, -26], [-70, -8], [-18, -20]], "#1B7FB5"); const body = () => { g.beginPath(); g.moveTo(-42, -48); g.bezierCurveTo(-42, -104, -16, -128, 12, -128); g.bezierCurveTo(44, -128, 48, -96, 46, -64); g.bezierCurveTo(42, -26, 20, -12, 0, -12); g.bezierCurveTo(-26, -12, -42, -26, -42, -48); };
        body(); fill("#35B7E8"); clip(body, () => { ell(-40, -44, 36, 64, "#1B8CC4", 0.2); ell(26, -40, 32, 40, "#FFB35C"); });
        g.beginPath(); g.moveTo(38, -108); g.quadraticCurveTo(78, -104, 104, -86); g.quadraticCurveTo(70, -84, 38, -88); g.closePath(); fill(C.ink); circ(40, -80, 9, "#FFF6E3"); eye(20, -100, 13, b, "#1B8CC4"); wing(-12, -72, b.w, 60, "#1B8CC4", "#146E9E");
      }
    }, { sx: b.s * b.f * (1 + sq * 0.7), sy: b.s * (1 - sq), r: b.rot });
  }

  // ---------- transitions ----------
  const mix = (a, b, k) => "#" + [1, 3, 5].map((i) => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), clamp(k))).toString(16).padStart(2, "0")).join("");
  const inside = (t, [a, d]) => t >= a && t < a + d;
  const mod = (a, n) => ((a % n) + n) % n;


  // ---------- the cut list ----------
  const F = Q.film, FL = 1010, GY = FL + 44;
  const Z = { law: [at("vo02", 0) - 0.42, 0.44], room: [at("vo03", 0) - 0.42, 0.44], test: [at("vo04", 0) - 0.42, 0.44], kitchen: [at("vo06", 0) - 0.42, 0.44], copy: [at("vo07", 0) - 0.42, 0.44], cover: [at("vo08", 0) - 0.42, 0.44], home: [at("vo09", 0) - 0.42, 0.44] };
  // ---------- things ----------
  const STORM = ["#22407F", "#3C69B8", "#16244F"], PLUM = ["#4A2A8C", "#7347C2", "#2E1B66"], ROSE = ["#A5307A", "#D2559A", "#5C1B55"], TEAL = ["#0F7480", "#27A8A8", "#0B4654"], AMBER = ["#B8472F", "#EE8547", "#6B2430"], SKY = ["#2563D6", "#4C8FF2", "#1B3F9A"], LEAF = ["#1E7A5E", "#3FB58A", "#124A3D"];
  const MINT = [C.mint, C.mintS, "#A6F5DC"], SOFAS = [[C.coral, C.coralS, C.coralL], ["#4C8FF2", "#2563D6", "#9CC4FF"], ["#9B6BFF", "#6B3FD4", "#C9B0FF"], ["#FF9CD6", "#D95FA8", "#FFC9E8"], ["#FFB35C", "#E87511", "#FFD49B"]], WET = "#7FD8FF";
  const blinkAt = (t, sd) => { const c = mod(t + sd, 2.9); return c < 0.14 ? Math.sin((c / 0.14) * Math.PI) : 0; };
  const burst = (x, y, r, t, t0, c = "#FFFBE6", n = 10) => { const k = (t - t0) / 0.32; if (k < 0 || k > 1) return; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 0.2, p = r * (0.75 + 0.6 * E.out(k)), q = r * (0.75 + 1.05 * E.out(k)); line([[x + Math.cos(a) * p, y + Math.sin(a) * p], [x + Math.cos(a) * q, y + Math.sin(a) * q]], c, 13 * (1 - k)); } };
  const drop = (x, y, s, c = WET) => at2(x, y, () => { g.beginPath(); g.moveTo(0, -18); g.quadraticCurveTo(16, 4, 0, 14); g.quadraticCurveTo(-16, 4, 0, -18); fill(c); }, { s });
  const splash = (x, y, t, t0, r = 130, n = 14) => { const k = (t - t0) / 0.6; if (k < 0 || k > 1) return; for (let i = 0; i < n; i++) { const a = -Math.PI * (0.06 + (0.88 * i) / (n - 1)), v = r * (0.7 + 0.7 * rnd(i + 3)); drop(x + Math.cos(a) * v * k * 1.7, y + Math.sin(a) * v * 1.9 * k + 330 * k * k, 1.5 * (1 - k * 0.6)); } };
  const gush = (p0, p1, p2, k0, k1, w) => { if (k1 <= k0) return; const at3 = (k) => [0, 1].map((i) => (1 - k) ** 2 * p0[i] + 2 * k * (1 - k) * p1[i] + k * k * p2[i]), P = []; for (let i = 0; i <= 14; i++) P.push(at3(lerp(k0, k1, i / 14))); line(P, "#4CB8FF", w); line(P, WET, w * 0.6); line(P.map(([x, y]) => [x - w * 0.12, y - w * 0.1]), "#E3F8FF", w * 0.14); };
  const badge = (x, y, r, ok, s = 1) => at2(x, y, () => { circ(0, 5, r, "rgba(16,8,48,.35)"); circ(0, 0, r, ok ? C.mint : C.coral); ok ? line([[-r * 0.42, 0], [-r * 0.1, r * 0.34], [r * 0.46, -r * 0.34]], "#FFF", r * 0.24) : [1, -1].forEach((q) => line([[-r * 0.34, -r * 0.34 * q], [r * 0.34, r * 0.34 * q]], "#FFF", r * 0.24)); }, { s });
  const smile = (x, y, r, m, w = 6) => { g.beginPath(); m > 0 ? g.arc(x, y - r * 0.6, r, 0.3, Math.PI - 0.3) : g.arc(x, y + r * 0.9, r, Math.PI + 0.35, TAU - 0.35); g.lineWidth = w; g.strokeStyle = C.ink; g.lineCap = "round"; g.stroke(); };
  // a face: two eyes and a mouth, the same for every thing in the home
  const face = (dx, y, r, my, t, body, { o = {}, open = 0, mouth = 1, joy = 0, sd = 0 }) => {
    const e = { look: [0, 0], shock: 0, lid: 0.05, ...o }; e.blink = e.shock > 0.3 ? 0 : blinkAt(t, sd);
    [-dx, dx].forEach((x) => { if (joy) { g.beginPath(); g.arc(x, y + r * 0.35, r * 0.72, Math.PI + 0.2, TAU - 0.2); g.lineWidth = r * 0.34; g.strokeStyle = C.ink; g.lineCap = "round"; g.stroke(); } else eye(x, y, r, e, body); });
    if (open > 0.05) { const w = r * (0.5 + 0.5 * open), h = r * (0.2 + 0.75 * open); ell(0, my, w, h, "#6E1B38"); clip(() => { g.beginPath(); g.ellipse(0, my, w, h, 0, 0, TAU); }, () => ell(0, my + h * 0.7, w * 0.8, h * 0.6, "#FF8A7D")); } else smile(0, my, r * 0.62, mouth, r * 0.24);
  };
  // the raincoat for anything with a face: a hooded poncho with a hole for the face
  const poncho = (w, h, ey, rx, ry, k = 1, hem = -10) => { if (k <= 0) return; g.save(); g.translate(0, -(1 - k) * 230); const q = w / 2; g.beginPath(); g.moveTo(-q - 34, hem); g.quadraticCurveTo(-q - 26, ey, -q * 0.86, ey - ry * 0.9); g.quadraticCurveTo(-q * 0.6, -h - 30, 0, -h - 34); g.quadraticCurveTo(q * 0.6, -h - 30, q * 0.86, ey - ry * 0.9); g.quadraticCurveTo(q + 26, ey, q + 34, hem); g.closePath(); g.moveTo(rx, ey); g.ellipse(0, ey, rx, ry, 0, 0, TAU, true); g.fillStyle = C.yel; g.fill("evenodd");
    g.beginPath(); g.ellipse(0, ey, rx, ry, 0, 0, TAU); g.lineWidth = 11; g.strokeStyle = C.yelS; g.stroke(); line([[0, ey + ry + 4], [0, hem - 6]], C.yelS, 6); line([[-q - 28, hem - 5], [q + 28, hem - 5]], C.yelS, 9); const b = hem - (ey + ry); (b > 50 ? [0.32, 0.72] : [0.5]).forEach((v) => circ(0, lerp(ey + ry, hem, v), 8, C.navy)); g.restore(); };

  // ---------- the sofa ----------
  function sofa(x, y, s, t, p = {}) {
    const { c = MINT, coat = 0, al = 0, ar = 0, air = 0, r = 0, sq = 0, wet = 0, walk = 0, sd = 0, sh = 1, f = 1 } = p, [a, b, l] = wet ? c.map((q) => mix(q, "#1E6FA8", 0.3 * wet)) : c;
    if (sh) ell(x, y + 2, 168 * s * (1 - air / 900), 12 * s, "rgba(16,8,48,.34)");
    at2(x, y - air, () => {
      [-112, 112].forEach((q, i) => { const k = walk ? Math.max(0, Math.sin(t * 17 + i * Math.PI)) * 12 : 0; poly([[q - 13, -34], [q + 13, -34], [q + 7, -k], [q - 7, -k]], "#7A3B12"); });
      g.save(); g.scale(1 + sq * 0.6, 1 - sq); g.translate(0, -1.6 * Math.sin(t * 2.7 + sd));
      rect(-134, -206, 268, 160, b, 52); rect(-134, -212, 268, 158, a, 52); rect(-96, -204, 192, 13, l, 7); [-1, 1].forEach((q) => at2(q * 150, -74, () => { rect(-31, -62, 62, 116, b, 28); rect(-31, -66, 62, 110, a, 28); rect(-19, -58, 38, 12, l, 6); }, { r: q > 0 ? ar : -al }));
      rect(-120, -92, 240, 46, l, 18); rect(-128, -62, 256, 40, b, 14); line([[0, -86], [0, -64]], b, 5);
      if (!coat) at2(-98, -112, () => { rect(-30, -28, 60, 56, C.yelS, 15); rect(-30, -31, 60, 54, C.yel, 15); }, { r: -0.22 });
      if (wet && !coat) [[-60, -190], [84, -176], [20, -196], [108, -128], [-118, -160]].forEach(([u, v], i) => drop(u, v + 26 * mod(t * 0.8 + i * 0.37, 1), 0.8));
      poncho(338, 212, -142, 112, 58, coat, -12); if (coat < 1 || !coat || coat === 1) face(48, -156, 28, -108, t, a, { sd, ...p });
      g.restore(); if (wet) [-150, -70, 40, 150].forEach((q, i) => { const k = mod(t * 1.7 + i * 0.31, 1); drop(q, -20 + 20 * k, 0.75 * (1 - k)); });
    }, { sx: s * f, sy: s, r });
  }
  // ---------- the other things ----------
  const tv = (x, y, s, t, p = {}) => { const { coat = 0, air = 0, r = 0, sq = 0, sh = 1 } = p; if (sh) ell(x, y + 2, 92 * s, 10 * s, "rgba(16,8,48,.34)"); at2(x, y - air, () => { g.scale(1 + sq * 0.6, 1 - sq); poly([[-46, 0], [46, 0], [22, -34], [-22, -34]], C.ink); rect(-112, -172, 224, 146, C.ink, 18); rect(-99, -160, 198, 118, "#3E7BFF", 10); poly([[-99, -110], [-40, -160], [-8, -160], [-99, -80]], "rgba(255,255,255,.16)"); poncho(270, 184, -106, 84, 50, coat, -4); face(36, -114, 22, -74, t, "#2F62D9", { sd: 1.1, ...p }); }, { s, r }); };
  const fan = (x, y, s, t, p = {}) => { const { coat = 0, air = 0, r = 0, sq = 0, sh = 1, on = 1 } = p; if (sh) ell(x, y + 2, 66 * s, 10 * s, "rgba(16,8,48,.34)"); at2(x, y - air, () => { g.scale(1 + sq * 0.6, 1 - sq); ell(0, -10, 62, 14, "#D93A55"); ell(0, -14, 62, 13, C.coral); line([[0, -16], [0, -170]], "#E4DCF7", 13); circ(0, -226, 78, "rgba(255,255,255,.28)"); for (let i = 0; i < 3; i++) at2(0, -226, () => ell(0, -40, 24, 36, C.coralL), { r: t * 9 * on + (i * TAU) / 3 }); g.beginPath(); g.arc(0, -226, 78, 0, TAU); g.lineWidth = 9; g.strokeStyle = "#E4DCF7"; g.stroke(); circ(0, -226, 45, C.coral); poncho(150, 306, -226, 62, 60, coat); if (coat) circ(0, -226, 45, C.coral); face(19, -234, 15, -206, t, C.coralS, { sd: 0.3, ...p }); }, { s, r }); };
  const cooker = (x, y, s, t, p = {}) => { const { coat = 0, air = 0, r = 0, sq = 0, sh = 1 } = p; if (sh) ell(x, y + 2, 74 * s, 10 * s, "rgba(16,8,48,.34)"); at2(x, y - air, () => { g.scale(1 + sq * 0.6, 1 - sq); rect(-70, -100, 140, 100, "#D9C6EA", 34); rect(-70, -106, 140, 98, "#FFF3E0", 34); ell(0, -106, 62, 20, "#D9C6EA"); ell(0, -111, 58, 18, "#FFFFFF"); rect(-15, -140, 30, 16, C.ink, 8); rect(-26, -24, 52, 14, C.coral, 7); poncho(150, 142, -68, 56, 38, coat, -4); if (coat) ell(0, -68, 52, 34, "#FFF3E0"); face(25, -74, 16, -44, t, "#D9C6EA", { sd: 2.2, ...p }); }, { s, r }); };

  // ---------- the condo, and its raincoat ----------
  function tower(x, y, s, t, p = {}) {
    const { coat = 1, hl = [-176, -196], hr = [176, -196], r = 0, sq = 0, ok = 0, jit = 0 } = p, bare = coat < 0.98;
    ell(x, y + 2, 172 * s, 14 * s, "rgba(16,8,48,.34)");
    at2(x + jit, y, () => {
      [-1, 1].forEach((q) => { rect(q * 48 - 32, -74, 64, 66, C.coralS, 14); rect(q * 48 - 32, -74, 64, 56, C.coral, 14); rect(q * 48 - 36 + q * 5, -20, 76, 20, "#8E2340", 9); });
      g.save(); g.scale(1 + sq * 0.6, 1 - sq); g.translate(0, -2 * Math.sin(t * 2.2));
      rect(-98, -512, 196, 462, "#CDBFE6", 14); rect(-98, -512, 178, 462, "#EEE4FB", 14); for (let j = 0; j < 9; j++) for (let i = 0; i < 4; i++) rect(-80 + i * 42, -496 + j * 50, 28, 34, (i * 5 + j * 3) % 4 ? "#7C8FD9" : "#FFD86B", 4);
      rect(-88, -466, 176, 132, "#F9F3FF", 20);
      const arm = (h, q) => { const a = [q * 96, -292], m = [q * 150 + (h[0] - q * 176) * 0.4, (a[1] + h[1]) / 2 + 34]; line([a, m, h], bare ? "#CDBFE6" : C.yelS, bare ? 34 : 58); line([a, m, h], bare ? "#EEE4FB" : C.yel, bare ? 26 : 47); circ(h[0], h[1], 27, "#CDBFE6"); circ(h[0], h[1] - 2, 25, "#F9F3FF"); };
      if (bare) [[hl, -1], [hr, 1]].forEach(([h, q]) => arm(h, q));
      if (coat > 0) { g.save(); g.translate(0, -572); g.scale(1, coat); g.translate(0, 572);
        const skirt = () => { g.beginPath(); g.moveTo(-100, -330); g.quadraticCurveTo(-134, -190, -156, -44); g.lineTo(156, -44); g.quadraticCurveTo(134, -190, 100, -330); g.closePath(); }; g.save(); g.globalAlpha *= 0.88; skirt(); fill(C.yel); g.restore(); clip(skirt, () => { poly([[70, -340], [170, -340], [170, -30], [104, -30]], "rgba(226,140,20,.4)"); rect(-170, -62, 340, 22, C.yelS); }); line([[0, -322], [0, -64]], C.yelS, 8); [-272, -204, -136].forEach((q) => { circ(0, q + 3, 13, C.yelS); circ(0, q, 12, C.navy); }); [-1, 1].forEach((q) => rect(q * 74 - 28, -168, 56, 12, C.yelS, 6));
        g.beginPath(); g.moveTo(-120, -314); g.bezierCurveTo(-158, -462, -96, -560, 0, -572); g.bezierCurveTo(96, -560, 158, -462, 120, -314); g.closePath(); g.moveTo(84, -334); g.bezierCurveTo(104, -430, 72, -494, 0, -498); g.bezierCurveTo(-72, -494, -104, -430, -84, -334); g.closePath(); g.fillStyle = C.yel; g.fill("evenodd"); g.beginPath(); g.moveTo(84, -334); g.bezierCurveTo(104, -430, 72, -494, 0, -498); g.bezierCurveTo(-72, -494, -104, -430, -84, -334); g.closePath(); g.lineWidth = 13; g.strokeStyle = C.yelS; g.lineJoin = "round"; g.stroke(); g.restore(); }
      face(37, -416, 27, -360, t, "#CDBFE6", { sd: 0.9, ...p }); if (!bare) [[hl, -1], [hr, 1]].forEach(([h, q]) => arm(h, q)); if (ok > 0) badge(78, -262, 37, 1, ok);
      g.restore();
    }, { s, r });
  }
  const cap = (x, y, s, f) => at2(x, y, () => { g.beginPath(); g.moveTo(-6, -192); g.quadraticCurveTo(-6, -232, 32, -232); g.quadraticCurveTo(64, -230, 64, -196); g.closePath(); fill(C.navy); rect(-8, -202, 98, 14, C.ink, 7); circ(38, -213, 8, C.yel); }, { sx: s * f, sy: s });
  const guard = (x, y, s, f, o) => { bird("goose", x, y, { s, f, ...o }); if (!o.sq) cap(x, y - (o.air || 0), s, f); };
  const book = (x, y, s, label, r = 0) => at2(x, y, () => { rect(-190, -104, 396, 112, "rgba(16,8,48,.3)", 16); rect(-198, -112, 396, 112, C.navyS, 16); rect(-184, -36, 384, 26, "#FFFDF6", 6); rect(-198, -112, 396, 76, C.navyL, 16); text(label, 0, -54, 56, "#FFF6E3"); }, { s, r });

  // ---------- places ----------
  const back = ([w, l], y = 760) => { rect(-20, -20, W + 40, FL + 60, w); halo(540, y, [980, 760, 540, 350], [0.12, 0.26, 0.42, 0.58].map((q) => mix(w, l, q))); };
  const below = (c, t, up = 0) => { g.save(); g.globalAlpha *= 0.72; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const x = 180 + i * 360, y = 1520 + j * 214, q = j * 3 + i, w = mix(["#A5307A", "#2563D6", "#1E7A5E", "#B8472F", "#6B3FD4"][(q * 2 + j) % 5], c, 0.5); rect(x - 172, y - 192, 344, 192, w, 10); rect(x - 172, y - 14, 344, 14, mix(w, C.ink, 0.3)); rect(x + 62, y - 164, 84, 80, mix("#BDEBFF", w, 0.35), 8); rect(x + 101, y - 164, 6, 80, w); const o = { look: [Math.sin(t * 0.7 + q) * 0.8, up ? -1 : -0.2], shock: up * 0.7, lid: up ? 0 : q % 3 === 1 ? 0.55 : 0.1 }; sofa(x - 36, y - 13, 0.62, t, { c: SOFAS[(q * 3 + 1) % 5], o, sd: q * 0.7, mouth: q % 3 === 1 ? -1 : 1 }); if (q % 3 === 0) cooker(x + 122, y - 13, 0.5, t, { o }); else if (q % 3 === 1) fan(x + 122, y - 13, 0.45, t, { o }); else tv(x + 118, y - 13, 0.42, t, { o }); } g.restore(); };
  const under = (c, t, up) => { const b = mix(c, C.ink, 0.6); rect(-20, FL + 84, W + 40, H, b); rect(-20, FL + 84, W + 40, 12, mix(c, C.ink, 0.2)); [[1142, 9, 0.46], [1168, 9, 0.46], [1250, 20, 0.4], [1290, 12, 0.46]].forEach(([y, h, k]) => { rect(-20, y, W + 40, h, mix(c, C.ink, k)); for (let i = 0; i < 6; i++) rect(70 + i * 188 + (y % 3) * 24, y - 5, 16, h + 10, mix(c, C.ink, k - 0.14), 4); }); below(c, t, up); };
  const floor = (c) => { rect(-20, FL, W + 40, 84, c); rect(-20, FL, W + 40, 9, "rgba(255,255,255,.22)"); for (let i = 0; i < 7; i++) { const x = 60 + i * 160, v = 540 + (x - 540) * 1.1; line([[x, FL + 12], [v, FL + 82]], "rgba(255,255,255,.08)", 4); } };
  const cloud = (x, y, s, c) => at2(x, y, () => { circ(0, 0, 56, c); circ(58, 12, 44, c); circ(-56, 14, 40, c); rect(-84, 14, 176, 42, c, 21); }, { s });
  const town = ([w, l, f], t) => { back([w, l]); [[-10, 330], [120, 420], [235, 300], [700, 380], [820, 470], [950, 340], [1040, 430]].forEach(([x, h], i) => { const c = mix(w, C.ink, 0.22 + 0.06 * (i % 2)); rect(x, FL - h, 118, h, c, 6); for (let j = 0; j < 7; j++) for (let k = 0; k < 3; k++) if (rnd(i * 31 + j * 7 + k) > 0.5) rect(x + 18 + k * 32, FL - h + 22 + j * 44, 17, 22, mix(c, C.yel, 0.42), 3); }); };
  const street = (f, t, wet) => { rect(-20, FL - 4, W + 40, 90, mix(f, "#8D86D0", 0.42)); rect(-20, FL - 4, W + 40, 9, "rgba(255,255,255,.22)"); for (let i = 0; i < 9; i++) { const x = -20 + i * 140; line([[x, FL + 8], [540 + (x - 540) * 1.1, FL + 84]], "rgba(20,10,60,.16)", 4); } rect(-20, FL + 84, W + 40, 26, mix(f, C.ink, 0.15)); rect(-20, FL + 108, W + 40, H, mix(f, C.ink, 0.52)); [0, 1, 2, 3].forEach((i) => rect(-60 + i * 330, 1500, 190, 22, "rgba(255,246,227,.3)", 6)); [[300, 1390, 250, 34], [820, 1620, 240, 44], [240, 1770, 210, 38]].forEach(([x, y, a, b]) => { ell(x, y, a, b, "rgba(124,190,255,.2)"); ell(x - a * 0.25, y - b * 0.25, a * 0.45, b * 0.3, "rgba(255,255,255,.1)"); });
    if (wet) for (let i = 0; i < 26; i++) { const k = mod(t * 1.5 + rnd(i), 1), x = rnd(i + 40) * W, y = 1130 + rnd(i + 80) * 760, z = 0.5 + (y - 1130) / 760; g.beginPath(); g.ellipse(x, y, 34 * k * z, 9 * k * z, 0, 0, TAU); g.lineWidth = 4; g.strokeStyle = `rgba(190,230,255,${0.5 * (1 - k)})`; g.stroke(); } };
  const rain = (t, n, y1, a = 0.55) => { for (let i = 0; i < n; i++) { const k = mod(t * (1.7 + 0.5 * rnd(i)) + rnd(i + 11), 1), x = rnd(i + 23) * 1200 - 20 - 60 * k, y = -60 + k * (y1 + 60); line([[x, y], [x - 5, y + 40]], `rgba(170,220,255,${a})`, 5); } };

  const wet = document.createElement("canvas"); wet.width = W; wet.height = H; const wg = wet.getContext("2d");
  const mirror = (fn, a = 0.24) => { const y = FL + 108, keep = g; wg.setTransform(1, 0, 0, 1, 0, 0); wg.clearRect(0, 0, W, H); g = wg; fn(); g = keep; g.save(); g.beginPath(); g.rect(-20, y, W + 40, H); g.clip(); g.translate(0, 2 * y); g.scale(1, -1); g.globalAlpha *= a; g.drawImage(wet, 0, 0); g.restore(); };  // drawn aside first, so see-through parts do not add up

  // ---------- 1. the building has a raincoat, the sofa does not ----------
  const INS = at("vo01", 3), SOFA = at("vo01", 5), NOTT = at("vo01", 7);
  function rain1(t) { // time below zero runs into the first frame
    const run = t < 0, calm = pr(t, -0.5, 0.35, E.io), GU = -1.45, fly = run ? clamp((t - GU) / 0.75) : 1, wind = run ? hit(t, GU, 1.4) : 0;
    town(STORM, t); [[170, 540, 1], [560, 520, 0.8], [900, 560, 1.05]].forEach(([x, y, s], i) => cloud(x + 14 * Math.sin(t * 0.7 + i), y, s, mix(STORM[0], STORM[1], 0.55))); street(STORM[2], t, 1);
    const ln = run ? 0 : pr(t, NOTT - 0.62, 0.3, E.io) * (1 - pr(t, NOTT + 0.3, 0.4, E.io)), hug = run ? 0 : pr(t, INS - 0.1, 0.25, E.back), dump = NOTT - 0.02, sX = 772, sS = 1.3;
    const wall1 = () => tower(306, GY, 0.95, t, { r: 0.13 * ln, hr: [lerp(176, 150, hug), lerp(-196, -330, hug * (1 - ln))], ok: run ? 0 : pr(t, INS - 0.04, 0.25, E.back), joy: !run && t > INS && t < NOTT - 0.6 ? 1 : 0, o: { look: run ? (t < GU ? [0.7, 0.5] : [0.9, lerp(0.4, 0.7, calm)]) : [0.9, 0.7], shock: run ? 0.5 * hit(t, GU, 1.2) : hit(t, dump + 0.1, 0.9) * 0.6, lid: run ? lerp(0.05, 0.3, calm) : 0.3 }, open: hit(t, dump + 0.1, 0.8) * 0.5, mouth: 1 });
    mirror(wall1); wall1();
    // the water that slid off its hood lands on the sofa
    const k = (t - dump + 0.32) / 0.3; if (!run && k > 0 && t < dump + 0.5) gush([452, 560], [690, 470], [sX - 10, GY - 270], clamp((t - dump - 0.12) / 0.34), clamp(k), 88);
    const b = run ? 0 : hit(t, dump, 0.6), soak = run ? (t < GU + 0.4 ? 0 : 1) : 1;
    const sofa1 = () => sofa(sX, GY, sS, t, { coat: run && fly <= 0 ? 1 : 0, wet: soak, sq: 0.16 * b, al: 0.12 * wind + 0.35 * b, ar: 0.12 * wind + 0.35 * b, joy: (run && t < GU - 0.1) || (!run && t > dump + 0.02 && t < dump + 0.22) ? 1 : 0, mouth: run && t < GU ? 1 : -1, open: run ? 0.8 * hit(t, GU, 1.6) * (1 - calm) : t > dump ? 0.7 * hit(t, dump + 0.2, 1) : 0, o: { look: run ? [0.6 * fly * (1 - calm), lerp(-0.9, -0.2, calm)] : t < SOFA - 0.1 ? [-0.7 * pr(t, 0.05, 0.25), -0.2] : t < dump ? [-0.8, -0.8] : [0, 0], shock: run ? 0.9 * hit(t, GU, 1.8) : 0.9 * pr(t, SOFA + 0.1, 0.15) * (t < dump ? 1 : 0), lid: run ? 0.34 * pr(t, -0.35, 0.25) : t < SOFA ? 0.34 : t > dump + 0.3 ? 0.4 : 0.05 } }); mirror(sofa1); sofa1();
    if (run && fly > 0 && fly < 1) at2(sX + 60 + 420 * E.in(fly), GY - 30 - 250 * E.out(fly), () => poncho(338, 212, -142, 112, 58, 1, -12), { s: sS * (1 - 0.3 * fly), r: 2.4 * fly });
    if (!run) splash(sX, GY - 190, t, dump, 190, 18); rain(t, 60, FL + 60); if (wind > 0.05) [0, 1, 2, 3].forEach((i) => { const q = clamp((t - GU + 0.15 - i * 0.05) / 0.45); if (q > 0 && q < 1) line([[-100 + 1250 * q, 640 + i * 90], [120 + 1250 * q, 630 + i * 90]], "rgba(255,255,255,.5)", 9 * Math.sin(q * Math.PI)); });
  }

  // ---------- 2. the law puts the raincoat on ----------
  const MUST = at("vo02", 4), PUT = at("vo02", 5), FIRE = at("vo02", 8), BOLT = at("vo02", 9), BURST = at("vo02", 12);
  const flame = (x, y, s, t, p) => at2(x, y, () => { const w = (q) => 8 * Math.sin(t * 17 + q); g.beginPath(); g.moveTo(-62, -30); g.bezierCurveTo(-92, -110, -40 + w(0), -130, -34 + w(1), -200); g.bezierCurveTo(0, -176, 8 + w(2), -160, 14 + w(2), -238); g.bezierCurveTo(60, -180, 92, -110, 62, -34); g.quadraticCurveTo(0, 26, -62, -30); fill(C.coral); g.beginPath(); g.moveTo(-40, -28); g.bezierCurveTo(-56, -90, -10 + w(3), -100, 6 + w(1), -150); g.bezierCurveTo(40, -110, 56, -80, 40, -28); g.quadraticCurveTo(0, 10, -40, -28); fill("#FF9F1C"); face(22, -74, 17, -38, t, "#FF9F1C", p); }, { s });
  function law(t) {
    town(PLUM, t); street(PLUM[2], t, 0); const k = pr(t, PUT - 0.28, 0.3, E.in), on = k >= 1, b = hit(t, PUT + 0.02, 0.5), cold = 1 - pr(t, PUT - 0.1, 0.1), hF = hit(t, FIRE + 0.34, 0.5), hB = hit(t, BOLT + 0.06, 0.5), jet = t > BURST - 0.02;
    burst(556, 870, 205, t, PUT, C.yelL, 12); mirror(() => tower(556, GY, 0.95, t, { coat: k })); book(214, GY + 6, 0.8, "THE LAW"); guard(214, GY - 82, 1.35, 1, { t, look: [0.7, on ? 0 : -0.4], air: 60 * Math.sin(pr(t, MUST - 0.12, 0.42, E.lin) * Math.PI), w: t > MUST - 0.15 && t < PUT + 0.25 ? -0.9 : t > FIRE ? 0.6 + 0.5 * Math.sin(t * 13) * hF : 1.7, open: t > MUST - 0.1 && t < PUT + 0.2 ? 0.8 : 0.1 });
    tower(556, GY, 0.95, t, { coat: k, jit: 5 * cold * Math.sin(t * 58), sq: 0.07 * b + 0.03 * hF, hl: on ? [-168, -190] : [-40, -250], hr: on ? (t > FIRE ? [lerp(168, 210, hF + hB), -230] : [168, -190]) : [46, -226], mouth: on ? 1 : -1, joy: (on && t < FIRE - 0.35) || (jet && t > BURST + 0.45) ? 1 : 0, o: { look: !on ? [-0.7, 0.3] : t < BOLT - 0.1 ? [0.8, 0.5] : t < BURST - 0.25 ? [0.7, -0.8] : [0.9, 0.2], lid: on ? 0.28 : 0, shock: 0.6 * cold }, open: 0.4 * hB });
    // fire: jumps on the coat, goes out
    const f = clamp((t - FIRE + 0.08) / 0.4), q = pr(t, FIRE + 0.36, 0.3); if (t > FIRE - 0.1 && t < BOLT + 0.35) { const s = lerp(1.35, 0.42, q) * pr(t, FIRE - 0.1, 0.2, E.back); flame(t < FIRE + 0.34 ? lerp(960, 760, E.io(f)) : lerp(760, 1180, pr(t, FIRE + 0.6, 0.5, E.in)), GY + 4 - 70 * Math.sin(f * Math.PI), s, t, { o: { look: [q ? 0.6 : -0.9, 0], shock: q * 0.7 }, mouth: q ? -1 : 1, open: q ? 0 : 0.7 }); [0, 1, 2].forEach((i) => { const u = clamp((t - FIRE - 0.34 - i * 0.05) / 0.55); if (u > 0 && u < 1) circ(716 + i * 34, 900 - 150 * u - i * 22, 44 * Math.sin(u * Math.PI), "rgba(240,232,255,.75)"); }); }
    // lightning: bounces off the hood
    if (t > BOLT - 0.3 && t < BURST) { const c = pr(t, BOLT - 0.3, 0.25, E.back) * (1 - pr(t, BURST - 0.25, 0.2, E.in)); cloud(892, 556, 1.05 * c, "#2A1A66"); const h = t > BOLT && t < BOLT + 0.3; if (h) { const w = mod(t * 30, 2) > 1 ? 24 : 15; line([[872, 604], [800, 640], [830, 676], [694, 648]], C.yelL, w); line([[694, 648], [786, 742], [768, 780], [920, 868]], "#FFFBE6", w * 0.7); } burst(694, 648, 70, t, BOLT + 0.02); g.save(); g.globalAlpha *= 0.4 * hB; g.fillStyle = "#FFFBE6"; g.fillRect(-20, -20, W + 40, FL + 20); g.restore(); }
    // a pipe bursts: the water runs off
    const pi = pr(t, BURST - 0.42, 0.3, E.back); if (pi > 0) { const px = lerp(1240, 960, pi), sh = jet ? 5 * Math.sin(t * 60) : 0; if (jet) { gush([px - 10, 770], [830, 740 + 8 * Math.sin(t * 30)], [694, 800], 0, pr(t, BURST, 0.16, E.lin), 74); for (let i = 0; i < 12; i++) { const u = mod(t * 2.2 + i / 12, 1), a = -2 + 4 * rnd(i); drop(700 + 130 * Math.sin(a) * u + 20, 800 - 90 * Math.cos(a) * u + 250 * u * u, 1.6 * (1 - u)); } ell(730, GY + 14, 170 * pr(t, BURST + 0.2, 0.9), 17 * pr(t, BURST + 0.2, 0.9), "rgba(124,200,255,.6)"); } rect(px, 712 + sh, 300, 116, "#8D86BF", 14); rect(px, 712 + sh, 300, 34, "#CFC9EE", 14); rect(px - 26, 694 + sh, 58, 152, "#6E67A6", 14); rect(px - 26, 694 + sh, 58, 46, "#A7A0D6", 14); const cp = clamp((t - BURST) / 0.5); if (cp < 1) at2(px - 40 - 300 * cp, 770 - 260 * cp + 420 * cp * cp, () => { rect(-22, -70, 40, 140, C.coralS, 12); rect(-22, -70, 40, 50, C.coral, 12); }, { r: -5 * cp }); }
  }

  // ---------- 3. only the building ----------
  const ONLY = at("vo03", 1), CEIL = at("vo03", 5), WALL = at("vo03", 7), NOT3 = at("vo03", 8), THI = at("vo03", 10);
  const cloth = (x, y, w, h, vert) => { rect(x, y, w, h, C.yel); vert ? rect(x + w - 12, y, 12, h, C.yelS) : rect(x, y + h - 12, w, 12, C.yelS); const n = Math.floor((vert ? h : w) / 110); for (let i = 0; i < n; i++) { const p = 55 + i * 110; vert ? circ(x + w / 2 - 6, y + p, 9, C.navy) : Math.abs(x + p - 540) > 90 && circ(x + p, y + h / 2 - 5, 9, C.navy); } };
  function room(t) {
    const [w, l, f] = ROSE; back(ROSE); rect(-20, -20, W + 40, 530, mix(w, C.ink, 0.42)); rect(150, 640, 190, 190, "#FFE3F1", 12); rect(162, 652, 166, 166, "#6FC3FF", 8); rect(240, 652, 10, 166, "#FFE3F1"); rect(162, 730, 166, 10, "#FFE3F1");
    const cr = pr(t, WALL - 0.05, 0.25, E.back); line([[700, 600], [742, 648], [716, 690], [768, 742], [748, 776]], mix(w, C.ink, 0.4), 9); if (cr > 0) at2(735, 690, () => { rect(-34, -104, 68, 208, C.yelS, 20); rect(-34, -108, 68, 206, C.yel, 20); [-70, 0, 70].forEach((q) => circ(0, q - 5, 8, C.navy)); }, { s: cr, r: -0.25 });
    under(f, t); floor(mix(f, l, 0.15)); [[-20, 76], [1024, 90]].forEach(([x, q]) => rect(x, 540, q, FL - 540, mix(l, "#FFF", 0.25)));
    // the hole, then the ceiling's raincoat
    rect(-20, 506, W + 40, 52, mix(l, "#FFF", 0.25)); rect(-20, 506, W + 40, 10, "rgba(255,255,255,.4)"); poly([[470, 506], [640, 506], [622, 530], [634, 558], [488, 558], [498, 534]], mix(w, C.ink, 0.55)); [[-20, 484], [600, 500]].forEach(([x, q]) => { rect(x, 484, q, 30, "#8D86BF", 6); rect(x, 484, q, 10, "#CFC9EE", 6); });
    const fx = pr(t, CEIL - 0.06, 0.28, E.io), up = 1 - pr(t, CEIL - 0.06, 0.2), lev = lerp(FL + 34, FL - 40, pr(t, Z.room[0], 1.7, E.lin)), look3 = t < CEIL ? [0.1, -1] : t < WALL ? [0, -0.9] : t < NOT3 ? [0.9, -0.3] : [0, 0], o = { look: look3, shock: t < CEIL ? 0.5 : t > NOT3 && t < THI ? 0.9 : 0, lid: t > THI ? 0.42 : 0.04 }, m = t > CEIL && t < NOT3 ? 1 : -1, op = t < CEIL ? 0.5 : t > NOT3 && t < THI ? 0.7 : 0;
    fan(172, GY + 4, 1.02, t, { o, mouth: m, open: op, on: t < NOT3 ? 1 : 0 }); tv(770, GY + 2, 1.14, t, { o, mouth: m, open: op });
    if (up > 0) { gush([556, 540], [556, 660], [500 + 4 * Math.sin(t * 40), 840], 0, 1, 76 * up); splash(500, 855, t, Z.room[0] + 0.3 + 0.5 * Math.floor(Math.max(0, t - Z.room[0] - 0.3) / 0.5), 120, 12); }
    sofa(460, GY + 8, 1.2, t, { wet: 1, o, mouth: m, open: op, al: 0.3 * up, ar: 0.3 * up, sq: 0.05 * up * (1 + Math.sin(t * 40)) });
    cooker(908, lev + 52 + 7 * Math.sin(t * 3), 1.05, t, { o, mouth: m, open: op, r: 0.09 * Math.sin(t * 2.3), sh: 0 });
    g.save(); g.globalAlpha *= 0.5; g.beginPath(); g.moveTo(-20, H); for (let x = -20; x <= W + 20; x += 20) g.lineTo(x, lev + 6 * Math.sin(x * 0.021 + t * 4)); g.lineTo(W + 20, FL + 84); g.lineTo(-20, FL + 84); g.closePath(); clip(() => { g.beginPath(); g.rect(-20, 0, W + 40, FL + 84); }, () => { g.beginPath(); g.moveTo(-20, FL + 84); for (let x = -20; x <= W + 20; x += 20) g.lineTo(x, lev + 6 * Math.sin(x * 0.021 + t * 4)); g.lineTo(W + 20, FL + 84); g.closePath(); fill("#4CB8FF"); }); g.restore();
    if (fx > 0) { cloth(540 - 560 * fx, 500, 1120 * fx, 62); face1(540, 530, 15, t, t > NOT3 ? 0 : 1); burst(540, 530, 80, t, CEIL + 0.1, C.yelL); } const wl = pr(t, WALL - 0.08, 0.3, E.io); if (wl > 0) { cloth(-20, 552, 116, (FL - 552) * wl, 1); cloth(984, 552, 116, (FL - 552) * wl, 1); if (wl > 0.6) [47, 1032].forEach((x) => face1(x, 740, 13, t, t > NOT3 ? 0 : 1, 21)); }
  }
  const face1 = (x, y, r, t, joy, dx = 30) => at2(x, y, () => { rect(-dx - r - 10, -r - 9, 2 * (dx + r + 10), 2 * r + 24, "#FFF6E3", 16); face(dx * 0.75, -2, r, r + 1, t, C.yelS, { joy, o: { look: [0, 0.9] } }); });

  // ---------- 4. turn it upside down ----------
  const TURN = at("vo04", 4), SHAKE = at("vo04", 10), FALL = at("vo05", 2), ONY = at("vo05", 5);
  const BW = 560, BH = 300, THINGS = [["bird", -40, 540, 0], ["fan", -225, 170, 0.16], ["tv", 118, 926, 0.3], ["cooker", 30, 330, 0.42], ["sofa", -130, 540, null]];
  const thing = (k, x, y, s, t, p) => (k === "sofa" ? sofa(x, y, s, t, p) : k === "tv" ? tv(x, y, s, t, p) : k === "fan" ? fan(x, y, s * 0.86, t, p) : k === "cooker" ? cooker(x, y, s, t, p) : at2(x, y - (p.air || 0), () => bird("hornbill", 0, 0, { t, s: s * 1.05, look: p.o.look, shock: p.o.shock, open: p.open || 0, w: p.fly ? -0.6 + 0.5 * Math.sin(t * 30) : 1.8, legs: true, air: 0.01 }), { r: p.r || 0 }));
  function test(t) {
    const heap = t > FALL ? hit(t, ONY, 0.7) : 0; g.save(); g.translate(0, 9 * heap * Math.sin(t * 70)); back(TEAL); under(TEAL[2], t, t > FALL + 0.1 ? 1 : 0); floor(mix(TEAL[2], TEAL[1], 0.22));
    const grab = pr(t, TURN - 0.75, 0.4), th0 = Math.PI * pr(t, TURN - 0.05, 1.05, E.io), sk = t > SHAKE - 0.12 ? pr(t, SHAKE - 0.12, 0.12) * (1 - pr(t, SHAKE + 0.55, 0.15)) : 0, rel = [...THINGS.keys()].reduce((a, i) => a + hit(t, relAt(i), 0.3) * (t > relAt(i) ? 1 : 0), 0) * 0.35, th = th0 + 0.06 * sk * Math.sin(t * 41), up = pr(t, SHAKE + 0.5, 0.4, E.io), cx = 540 + (26 * sk + 10 * Math.min(rel, 1)) * Math.sin(t * 47), cy = lerp(lerp(GY - BH / 2 - 4, 786, grab), 672, up) + 12 * sk * Math.sin(t * 38);
    const ex = Math.abs(Math.cos(th)) * (BW / 2) + Math.abs(Math.sin(th)) * (BH / 2) + 16, hatch = pr(t, FALL - 0.22, 0.2, E.io), ins = (fn) => { g.save(); g.translate(cx, cy); g.rotate(th); fn(); g.restore(); };
    // the condo's own hands hold the box
    const arm = (q) => { const hx = lerp(q < 0 ? -190 : W + 190, cx + q * ex, grab), sy = cy + 190; line([[q < 0 ? -90 : W + 90, sy], [hx + q * 90, cy + 70], [hx + q * 16, cy + 4]], C.yelS, 104); line([[q < 0 ? -90 : W + 90, sy - 4], [hx + q * 90, cy + 66], [hx + q * 20, cy + 2]], C.yel, 88); circ(hx + q * 8, cy, 47, "#CDBFE6"); circ(hx + q * 8, cy - 3, 44, "#F9F3FF"); };
    ins(() => { rect(-BW / 2, -BH / 2, BW, BH, "#FFE3C2", 10); rect(-BW / 2, BH / 2 - 62, BW, 62, "#FFD0A0"); rect(-238, -92, 118, 104, "#FFFDF6", 8); rect(-230, -84, 102, 88, "#8FD6FF", 6); rect(-183, -84, 8, 88, "#FFFDF6"); rect(-92, -78, 92, 214, C.coralS, 8); rect(-84, -70, 76, 206, C.coral, 6); circ(-22, 36, 6, C.yelL);
      at2(196, 138, () => { const fear = th0 > 1.4 ? 1 : 0; rect(-76, -96, 152, 96, "#6B3FD4", 8); rect(-82, -108, 164, 16, "#FFF6E3", 5); [-1, 1].forEach((q) => rect(q * 37 - 33, -86, 66, 78, "#9B6BFF", 6)); rect(-76, -262, 152, 78, "#6B3FD4", 8); [-1, 1].forEach((q) => rect(q * 37 - 33, -256, 66, 66, "#9B6BFF", 6)); at2(0, fear ? -46 : -46, () => face(26, -8, 14, 22, t, "#6B3FD4", { o: { shock: fear, look: [0, 0] }, open: fear * 0.6 }), { r: fear ? Math.PI : 0 }); }); });
    const item = (i, layer) => { const [k, lx, X, ] = THINGS[i], s0 = k === "bird" ? 0.72 : 0.7, ts = TURN + 0.5 + i * 0.045, sl = pr(t, ts, 0.36, E.in), r0 = relAt(i), bo = Math.abs(Math.sin((t - ts) * 9)) * Math.exp(-Math.max(0, t - ts - 0.36) * 6) * 24, o = { look: [0, 0], shock: t > TURN + 0.2 ? 0.9 : 0, lid: 0 };
      if (t < r0) { if (layer) return; ins(() => at2(lx, lerp(BH / 2 - 12, -BH / 2 + 12, sl) + (sl >= 1 ? bo + 34 * sk * Math.abs(Math.sin(t * 26 + i)) : 0), () => thing(k, 0, 0, s0, t, { o, open: t > TURN + 0.2 ? 0.7 : 0, sh: 0, r: 0, fly: t > TURN }), { r: Math.PI * sl * (i % 2 ? -1 : 1) })); return; }
      if (!layer) return; const d = k === "sofa" ? ONY - r0 : 0.36, q = clamp((t - r0) / d), y0 = cy + BH / 2 - 12, Y = k === "sofa" ? GY - 92 : GY + (i % 2) * 6, sc = lerp(s0, k === "bird" ? 1.5 : k === "sofa" ? 1.3 : 1.22, E.out(q)), h = t > r0 + d ? hit(t, r0 + d, 0.6) : 0, flat = k === "bird" && t > ONY ? 1 : 0;
      if (flat) { at2(X - 22, GY + 6, () => bird("hornbill", 0, 0, { t, s: 1.5, look: [0.4, -1], lid: 0.2, open: 0.4, legs: false, air: 0.01, w: 0.4 }), { sx: 1.35, sy: 0.4 }); return; }
      thing(k, lerp(cx - lx, X, q), lerp(y0, Y, E.in(q)), sc, t, { sq: 0.22 * h * Math.cos((t - r0 - d) * 24), r: q < 1 ? 0.5 * Math.sin(q * Math.PI) * (i % 2 ? 1 : -1) : 0, o: { look: q < 1 ? [0, 0.6] : k === "bird" ? [0.2, -1] : t > ONY ? [clamp((540 - X) / 200, -1, 1), 0] : [0, -1], shock: q < 1 || k === "bird" ? 0.9 : 0.6 * h, lid: q >= 1 && k !== "bird" ? 0.18 : 0 }, open: q < 1 || k === "bird" ? 0.8 : 0, mouth: k === "sofa" ? 1 : -1, sh: q >= 1 && k !== "sofa" ? 1 : 0, fly: q < 1 }); if (k !== "bird") [0, 1].forEach((v) => { const u = clamp((t - r0 - d) / 0.4); if (u > 0 && u < 1) circ(X + (v ? 1 : -1) * (120 + 70 * u), GY - 8 - 16 * u, 26 * (1 - u), "rgba(255,255,255,.4)"); }); };
    THINGS.forEach((_, i) => item(i, 0));
    ins(() => { const c = C.yel, d = C.yelS; rect(-BW / 2 - 20, BH / 2 - 8, BW + 40, 30, c, 8); [-1, 1].forEach((q) => { rect(q * (BW / 2 + 6) - 14, -BH / 2 - 8, 28, BH + 30, c, 8); [-0.3, 0.1, 0.5].forEach((v) => circ(q * (BW / 2 + 6), v * BH, 6, C.navy)); at2(q * (BW / 2 + 4), -BH / 2 - 4, () => { rect(q > 0 ? -BW / 2 - 4 : 0, -18, BW / 2 + 4, 26, c, 8); rect(q > 0 ? -BW / 2 - 4 : 0, -18, BW / 2 + 4, 8, d, 4); }, { r: q * 2.5 * hatch }); }); });
    if (grab > 0) [-1, 1].forEach(arm); burst(540, GY - 210, 190, t, ONY, "#FFFBE6", 12); [1, 2, 3, 0, 4].forEach((i) => item(i, 1)); g.restore();
  }
  const relAt = (i) => (THINGS[i][3] === null ? ONY - 0.34 : FALL + THINGS[i][3]);

  // ---------- 5. the new kitchen ----------
  const BUILT = at("vo06", 5), CHECK = at("vo06", 6), POL = at("vo06", 8), LEFT = at("vo06", 11), PAY = at("vo06", 14), FIX = at("vo06", 16);
  function kitchen(t) {
    back(AMBER); under(AMBER[2], t); floor(mix(AMBER[2], AMBER[1], 0.25)); for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) rect(38 + i * 62, 694 + j * 36, 56, 30, (i + j) % 2 ? "rgba(255,246,227,.16)" : "rgba(255,246,227,.24)", 4);
    const b = hit(t, LEFT, 0.6), pd = pr(t, PAY - 0.04, 0.45, E.in), fx = pr(t, FIX - 0.02, 0.25, E.back), sad = t > LEFT ? 1 : 0, wob = pd >= 1 ? hit(t, PAY + 0.41, 0.6) : 0; g.save(); g.translate(5 * b * Math.sin(t * 70), 0);
    // cupboards, counter, hob: one character
    const P = "#6B3FD4", L = "#9B6BFF", LL = "#C9B0FF"; rect(36, 540, 540, 150, P, 12); [0, 1, 2].forEach((i) => { const x = 48 + i * 176; rect(x, 552, 166, 126, i === 2 && pd > 0 ? mix(P, C.ink, 0.45) : L, 9); if (i !== 2 || pd <= 0) { rect(x + 12, 562, 142, 10, LL, 5); rect(x + 70, 654, 28, 9, C.yel, 4); } }); if (pd > 0 && fx < 0.5) at2(400 + 90 * pd, 615 + 385 * pd - 60 * wob, () => { rect(-83, -63, 166, 126, L, 9); rect(-71, -53, 142, 10, LL, 5); }, { r: 1.45 * pd });
    rect(36, GY - 206, 540, 200, P, 12); rect(24, GY - 224, 564, 30, "#FFF6E3", 9); rect(24, GY - 202, 564, 8, "#E4C9B0", 4); [0, 1, 2].forEach((i) => rect(48 + i * 176, GY - 182, 166, 164, L, 9)); at2(306, GY - 118, () => face(62, -8, 36, 46, t, L, { sd: 0.6, o: { look: t < CHECK - 0.1 ? [0.2, -0.1] : t < LEFT ? [0.95, -0.2] : t < PAY ? [0.8, -0.3] : [0.7, -0.4], shock: sad ? 0.8 * hit(t, LEFT, 1.6) : 0, lid: sad && t > LEFT + 0.5 ? 0.35 : 0.04 }, joy: t < CHECK - 0.15 || fx > 0.5 ? 1 : 0, mouth: sad && fx < 0.5 ? -1 : 1, open: 0.7 * b }));
    ell(150, GY - 226, 62, 9, C.ink); at2(150, GY - 230 - 2 * Math.abs(Math.sin(t * 14)), () => { rect(-54, -62, 108, 62, C.coral, 12); rect(-70, -52, 140, 13, C.coralS, 6); rect(-60, -74, 120, 14, "#E4DCF7", 7); circ(0, -80, 9, C.ink); }); [0, 1].forEach((i) => { const q = mod(t * 0.7 + i / 2, 1); circ(140 + i * 26 + 10 * Math.sin(q * 6), GY - 318 - 60 * q, 17 * Math.sin(q * Math.PI), "rgba(255,255,255,.4)"); });
    const nw = pr(t, Z.kitchen[0] + 0.3, 0.3, E.back) * (1 - pr(t, LEFT - 0.1, 0.12)); tag("NEW!", 470, GY - 270, 54, C.mint, C.ink, { s: nw * (1 + 0.04 * Math.sin(t * 9)), r: 0.1 }); g.restore();
    // the policy
    const inn = pr(t, CHECK - 0.12, 0.4, E.back); if (inn > 0) at2(lerp(1420, 784, inn) + 700 * E.in(clamp((t - PAY + 0.5) / 0.35)), 760, () => { rect(-172, -232, 370, 500, "rgba(16,8,48,.3)", 16); rect(-184, -244, 370, 500, "#FFFDF6", 16); rect(-184, -244, 370, 84, C.yel, 16); rect(-184, -180, 370, 20, C.yel); text("POLICY", 0, -184, 60, C.ink); [["WALLS", 1], ["CEILING", 1], ["LIFTS", 1], ["KITCHEN", 0]].forEach(([w, ok], i) => { const y = -112 + i * 78, k = pr(t, POL - 0.3 + i * 0.13, 0.2, E.back); rect(-160, y - 34, 322, 68, i === 3 && t > LEFT - 0.1 ? "#FFD9D6" : i % 2 ? "#F4EEFF" : "#FFFFFF", 10); text(w, -108, y + 17, 45, C.ink, { al: "left" }); if (ok) badge(-142, y, 25, 1, k); else if (t < LEFT - 0.04) at2(-142, y, () => { circ(0, 0, 25, "#CFC6EA"); text("?", 0, 14, 40, C.ink); }, { s: k }); else badge(-142, y, 25, 0); });
      const st = pr(t, LEFT - 0.12, 0.14, E.in); if (st > 0) at2(-10, 206, () => { rect(-150, -42, 300, 84, "rgba(255,253,246,.92)", 14); g.beginPath(); g.roundRect(-150, -42, 300, 84, 14); g.lineWidth = 11; g.strokeStyle = C.coral; g.stroke(); text("LEFT OUT", 0, 19, 54, C.coral); }, { s: lerp(2.2, 1, st), r: -0.09, a: st }); }, { r: 0.03 * Math.sin(t * 2.4) });
    const my = lerp(650, 884, pr(t, POL - 0.25, 0.75, E.io)), mg = pr(t, POL - 0.45, 0.25, E.back) * (1 - pr(t, LEFT - 0.2, 0.15)); if (mg > 0) at2(700, my, () => { line([[52, 52], [116, 118]], "#7A3B12", 24); circ(0, 0, 72, "rgba(190,235,255,.35)"); g.beginPath(); g.arc(0, 0, 72, 0, TAU); g.lineWidth = 17; g.strokeStyle = C.navy; g.stroke(); g.beginPath(); g.arc(0, 0, 52, 3.6, 4.5); g.lineWidth = 9; g.strokeStyle = "rgba(255,255,255,.8)"; g.stroke(); }, { s: mg });
    // the owner pays
    const hb = pr(t, PAY - 0.35, 0.35, E.back); if (hb > 0) { const x = lerp(1260, 850, hb); bird("hornbill", x, GY + 6, { t, s: 1.8, f: -1, look: [0.8, -0.3], shock: hit(t, PAY + 0.41, 1), open: 0.4, w: t > PAY ? -0.3 + 0.4 * Math.sin(t * 22) : 1.8 }); [0, 1, 2, 3].forEach((i) => { const q = clamp((t - PAY - i * 0.09) / 0.45); if (q > 0 && q < 1) at2(lerp(x - 90, 480, q), lerp(850, 640, q) - 170 * Math.sin(q * Math.PI), () => { circ(0, 3, 25, C.yelS); circ(0, 0, 24, C.yel); circ(0, 0, 14, C.yelL); }, { sx: Math.cos(t * 16 + i), sy: 1 }); }); }
    if (fx > 0) at2(484, 615, () => { rect(-83, -63, 166, 126, L, 9); rect(-71, -53, 142, 10, LL, 5); [0.7, -0.7].forEach((q) => at2(0, 8, () => { rect(-46, -14, 92, 28, "#FFD9A8", 14); rect(-15, -14, 30, 28, "#F2B777"); }, { r: q })); }, { s: fx });
  }

  // ---------- 6. ask for a copy ----------
  const ASK = at("vo07", 1), COPY = at("vo07", 4), WRI = at("vo07", 6), THEY = at("vo07", 7), GIVE = at("vo07", 10), YOU7 = at("vo07", 13);
  const doc = (x, y, s, r) => at2(x, y, () => { rect(-82, -104, 176, 226, "rgba(16,8,48,.3)", 12); rect(-90, -112, 176, 226, "#FFFDF6", 12); rect(-90, -112, 176, 58, C.yel, 12); text("POLICY", -2, -70, 38, C.ink); [0, 1, 2, 3].forEach((i) => { circ(-62, -26 + i * 32, 8, C.mint); rect(-44, -32 + i * 32, 104 - (i % 2) * 24, 12, "#DCD6F0", 6); }); }, { s, r });
  function copy(t) {
    back(SKY); under(SKY[2], t); floor(mix(SKY[2], SKY[1], 0.2)); rect(536, 540, 420, 74, "rgba(16,8,48,.25)", 14); rect(530, 532, 420, 74, C.navyL, 14); text("MANAGEMENT", 740, 585, 47, "#FFF6E3");
    const wr = pr(t, COPY - 0.35, WRI - COPY + 0.55, E.lin), post = pr(t, WRI + 0.28, 0.3, E.io), tug = t > THEY - 0.18 && t < GIVE - 0.02 ? 1 : 0, got = pr(t, GIVE - 0.04, 0.32, E.out), pull = tug * Math.sin((t - THEY) * 21), g0 = pr(t, THEY - 0.3, 0.2);
    guard(846 + 16 * pull, GY - 74, 1.72, -1, { t, look: [t < THEY - 0.2 ? -0.9 : 0.9, t < THEY - 0.2 ? -0.7 : 0], shock: tug ? 0.7 : got ? 0.3 : 0, lid: t < THEY - 0.2 ? 0.4 : got > 0.9 ? 0.4 : 0, open: tug ? 0.7 : 0.1, w: g0 && got < 0.5 ? 0.35 : 1.8 }); rect(560, GY - 214, 560, 210, C.navyS, 14); rect(540, GY - 236, 600, 34, "#FFF6E3", 10); rect(540, GY - 210, 600, 9, "#CFC6EA", 4); [0, 1, 2].forEach((i) => rect(590 + i * 172, GY - 176, 148, 146, C.navy, 10));
    bird("hornbill", 178 - 14 * pull * (1 - got), GY + 6, { t, s: 1.86, look: [0.8, t < WRI + 0.3 ? 0.5 : 0], w: t < WRI + 0.3 ? 0.15 + 0.12 * Math.sin(t * 34) * (wr > 0 && wr < 1 ? 1 : 0) : g0 ? 0 : 1.6, open: tug ? 0.6 : got > 0.5 ? 0.8 : 0.1, air: got >= 1 ? 40 * Math.abs(Math.sin((t - GIVE - 0.3) * 9)) : 0, shock: tug * 0.5 });
    // the letter, written line by line
    const li = pr(t, ASK - 0.15, 0.3, E.back); at2(lerp(536, 640, post), lerp(772, GY - 300, post) - 90 * Math.sin(post * Math.PI), () => { rect(-110, -132, 236, 278, "rgba(16,8,48,.3)", 12); rect(-118, -140, 236, 278, "#FFFDF6", 12); text("Dear", -92, -84, 44, C.ink, { al: "left" }); ["A COPY", "PLEASE!"].forEach((w, i) => clip(() => { g.beginPath(); g.rect(-100, -70 + i * 66, 210 * clamp(wr * 2 - i), 66); }, () => text(w, -92, -18 + i * 66, 50, "#2563D6", { al: "left" }))); [0, 1].forEach((i) => rect(-92, 76 + i * 26, 150 - i * 50, 10, "#DCD6F0", 5)); if (wr > 0 && wr < 1) at2(-92 + 200 * mod(wr * 2, 1), -24 + 66 * Math.floor(wr * 2), () => { poly([[0, 0], [12, -26], [74, -104], [92, -90], [28, -16]], C.coral); poly([[0, 0], [12, -26], [28, -16]], C.ink); }, { r: 0.08 * Math.sin(t * 40) }); }, { s: li * lerp(1.12, 0.62, post) * (1 - pr(t, THEY - 0.42, 0.14, E.in)), r: -0.05 + 0.05 * post });
    // tug of war over the policy
    if (g0 > 0) { const X = lerp(lerp(700, 520, g0) + 26 * pull, 430, got); doc(X, lerp(792, 836, got) - 60 * Math.sin(got * Math.PI), lerp(0.9, 1.2, got) * Math.min(1, g0 * 1.2), 0.07 * pull + 0.05 * got); if (got >= 1) burst(430, 836, 150, t, GIVE + 0.28, C.yelL); }
    const bl = pr(t, THEY - 0.02, 0.25, E.back); if (bl > 0) tag("BY-LAW 3(6)", 300, 636, 48, C.coral, "#FFF", { s: bl, r: -0.05 });
  }

  // ---------- 7. a raincoat for everything that fell out ----------
  const FELL = at("vo08", 3), COVER = at("vo08", 7), HOU = at("vo08", 9), INS8 = at("vo08", 10);
  function cover(t) {
    back(LEAF); const show = pr(t, HOU - 0.1, 0.3); if (show > 0) [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].forEach((i) => at2(540, 800, () => poly([[0, 0], [-70, -900], [70, -900]], "rgba(255,240,170,.09)"), { r: (i / 10) * TAU + t * 0.25, a: show })); under(LEAF[2], t); floor(mix(LEAF[2], LEAF[1], 0.25));
    const L = [["fan", 128, 1.08, 0.22], ["sofa", 424, 1.16, 0], ["tv", 764, 1.06, 0.12], ["cooker", 968, 1, 0.32]];
    L.forEach(([k, x, s, d], i) => { const a = Z.cover[0] - 0.05 + (3 - i) * 0.08, inn = pr(t, a, 0.7, E.out), c = pr(t, COVER - 0.22 + d, 0.22, E.in), h = t > COVER + d ? hit(t, COVER + d, 0.5) : 0, j = t > HOU ? Math.abs(Math.sin((t - HOU) * 6.5 - i * 0.5)) * 46 * (1 - pr(t, HOU + 1.2, 0.4)) : inn < 1 ? Math.abs(Math.sin(t * 13 + i)) * 26 : 0; thing(k, x - 900 * (1 - inn), GY + (i % 2) * 6, s, t, { coat: c, air: j, sq: 0.13 * h * Math.cos((t - COVER - d) * 24), walk: inn < 1 ? 1 : 0, o: { look: t < COVER - 0.25 ? (t < FELL ? [0.7, 0] : [0, -0.9]) : [0, 0], shock: t > COVER - 0.25 && c < 1 ? 0.7 : 0, lid: t < COVER - 0.3 ? 0.3 : 0 }, joy: t > HOU - 0.05 ? 1 : 0, mouth: c >= 1 ? 1 : -1, al: t > HOU ? 0.5 * Math.abs(Math.sin((t - HOU) * 6.5)) : 0, ar: t > HOU ? 0.5 * Math.abs(Math.sin((t - HOU) * 6.5)) : 0 }); });
    if (t > INS8 - 0.1) for (let i = 0; i < 34; i++) { const k = mod((t - INS8) * 1.9 + rnd(i), 1), x = rnd(i + 5) * W, top = [[128, 90, 710], [424, 220, 770], [764, 150, 820], [968, 90, 890]].find(([c, w]) => Math.abs(x - c) < w), yb = top ? top[2] : FL, y = 480 + 620 * k; if (y < yb) line([[x, y], [x - 5, y + 34]], "rgba(190,235,255,.65)", 5); else if (top && y < yb + 110) { const u = (y - yb) / 110; [-1, 1].forEach((q) => drop(x + q * 46 * u, yb - 50 * Math.sin(u * Math.PI), 0.8 * (1 - u))); } }
  }

  // ---------- fixed on screen: titles, small print, the ask ----------
  function button(t) {
    const f = at("vo09", 0), n = at("vo09", 1), m = at("vo09", 2), tap = fin("vo09") + 0.04, gone = 1 - pr(t, F - 0.52, 0.2, E.in), k = pr(t, f - 0.05, 0.4, E.back) * gone, p1 = hit(t, tap, 0.35); if (k <= 0) return;
    at2(540, 331, () => { rect(-352, -62, 704, 142, "#8E2340", 44); at2(0, 12 * p1, () => { rect(-352, -74, 704, 138, C.coral, 44); rect(-328, -65, 656, 18, "rgba(255,255,255,.22)", 9); text("Follow senanghomes", 0, 20, 66, "#FFF", { sh: C.coralS }); }); }, { s: 0.88 * k * (1 + 0.04 * hit(t, n, 0.4)) });
    const q = pr(t, m - 0.05, 0.35, E.back) * gone; if (q > 0) at2(540, 426, () => text("for more information like this", 0, 12, 42, C.cream, { sh: C.ink }), { s: q });
  }
  function heads(t) {
    const fit = (s, z) => { g.font = `800 ${z}px Outfit`; return Math.min(z, (z * 800) / g.measureText(s).width); }, one = (a, b, s, size, c, sub, sc, { ss = 50, sa = a } = {}) => { if (b < 90) b -= 0.05; if (t < a - 0.05 || t >= b) return; size = fit(s, size); if (sub) ss = fit(sub, ss); const k = a <= 0 ? 1 : pr(t, a - 0.05, 0.3, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in), u = a <= 0 ? 1 : pr(t, sa - 0.05, 0.3, E.back); at2(512, 322, () => text(s, 0, 28, size, c, { sh: C.ink }), { s: k * o }); if (sub && u > 0) at2(512, 446, () => text(sub, 0, 14, ss, sc, { sh: C.ink }), { s: u * o }); };
    const w = (v, i) => at(v, i) - 0.02, A = C.cream, Y = C.yel, R = "#FFB3AE", M = "#8CF2D0"; const T1 = ["YOUR CONDO IS INSURED", 100, A, "YOUR SOFA IS NOT", Y, { ss: 108 }];
    if (t > F - 0.38) return one(F - 0.33, 99, ...T1);
    one(0, w("vo02", 0) - 0.02, ...T1);
    one(w("vo02", 0), w("vo02", 8) - 0.02, "BY LAW, THEY MUST", 100, A, "INSURE THE BUILDING", Y, { ss: 100, sa: w("vo02", 5) }); one(w("vo02", 8), w("vo02", 9) - 0.02, "FIRE", 104, R); one(w("vo02", 9), w("vo02", 10) - 0.02, "LIGHTNING", 104, Y); one(w("vo02", 10), Z.room[0] + 0.12, "EVEN A", 100, A, "BURST PIPE", M, { ss: 116, sa: w("vo02", 12) });
    one(w("vo03", 0), w("vo03", 4) - 0.02, "BUT ONLY", 104, A, "THE BUILDING", Y, { ss: 110, sa: w("vo03", 3) }); one(w("vo03", 4), w("vo03", 8) - 0.02, "THE CEILING", 104, Y, "THE WALLS", Y, { ss: 104, sa: w("vo03", 7) }); one(w("vo03", 8), Z.test[0] + 0.12, "NOT", 104, A, "YOUR THINGS", R, { ss: 114, sa: w("vo03", 9) });
    one(w("vo04", 0), w("vo04", 4) - 0.02, "HERE'S AN", 100, A, "EASY TEST", Y, { ss: 118, sa: w("vo04", 2) }); one(w("vo04", 4), w("vo04", 9) - 0.02, "TURN YOUR HOME", 100, A, "UPSIDE DOWN", Y, { ss: 112, sa: w("vo04", 7) }); one(w("vo04", 9), w("vo05", 0) - 0.02, "AND SHAKE IT", 104, Y);
    one(w("vo05", 0), w("vo05", 4) - 0.02, "EVERYTHING THAT", 100, A, "FALLS OUT", Y, { ss: 118, sa: w("vo05", 2) }); one(w("vo05", 4), Z.kitchen[0] + 0.12, "IS ON YOU", 104, R);
    one(w("vo06", 1), w("vo06", 6) - 0.02, "THE NEW KITCHEN", 100, A, "YOU BUILT?", Y, { ss: 116, sa: w("vo06", 4) }); one(w("vo06", 6), w("vo06", 9) - 0.02, "CHECK", 104, A, "THEIR POLICY", Y, { ss: 112, sa: w("vo06", 7) }); one(w("vo06", 9), Z.copy[0] + 0.12, "IF IT'S LEFT OUT", 100, A, "YOU PAY TO FIX IT", Y, { ss: 104, sa: w("vo06", 13) });
    one(w("vo07", 1), w("vo07", 7) - 0.02, "ASK FOR A COPY", 100, A, "IN WRITING", Y, { ss: 116, sa: w("vo07", 5) }); one(w("vo07", 7), Z.cover[0] + 0.12, "THEY HAVE TO", 102, A, "GIVE IT TO YOU", M, { ss: 110, sa: w("vo07", 10) });
    one(w("vo08", 0), w("vo08", 5) - 0.02, "FOR EVERYTHING", 100, A, "THAT FELL OUT", Y, { ss: 108, sa: w("vo08", 2) }); one(w("vo08", 5), w("vo08", 9) - 0.02, "THERE'S A COVER", 100, A, "CALLED", A, { ss: 100, sa: w("vo08", 8) }); one(w("vo08", 9), Z.home[0] + 0.12, "HOUSEHOLDER", 104, Y, "INSURANCE", Y, { ss: 116, sa: w("vo08", 10) });
  }
  const NOTES = [
    [0.25, Z.room[0], ["Strata Management Act 2013, section 93.", "Strata homes in Peninsular Malaysia."]],
    [Z.room[0] + 0.45, Z.test[0], ["Section 93(2) covers \u201cthe building\u201d.", "Your things need a policy of your own."]],
    [Z.test[0] + 0.45, Z.kitchen[0], ["A rule of thumb. Insurers call it \u201ccontents\u201d:", "your household goods and personal effects."]],
    [Z.kitchen[0] + 0.45, Z.copy[0], ["By-law 8(7): what their policy leaves out,", "you repair at your \u201cown cost and expense\u201d."]],
    [Z.copy[0] + 0.45, Z.cover[0], ["By-law 3(6): a written request and a small fee", "get you copies of all the policies."]],
    [Z.cover[0] + 0.45, Z.home[0], ["Every policy has its own limits. Read it first.", "General information, not insurance advice."]],
  ];
  function note(t) { NOTES.forEach(([a, b, ls]) => { if (t < a || t > b + 0.1) return; g.save(); g.globalAlpha *= pr(t, a, 0.25) * (1 - pr(t, b, 0.1)); rect(180, 1174, 720, 20 + ls.length * 32, "rgba(20,10,56,.72)", 16); ls.forEach((s, i) => text(s, 540, 1207 + i * 32, 27, C.cream, { sh: "rgba(10,2,40,.75)", d: 2 })); g.restore(); }); }

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  const SEQ = [["law", [1, 0], law], ["room", [0, -1], room], ["test", [1, 0], test], ["kitchen", [1, 0], kitchen], ["copy", [1, 0], copy], ["cover", [0, 1], cover], ["home", [-1, 0], (t) => rain1(t - F)]];
  function world(t) {
    if (t < Z.law[0]) return rain1(t);
    let i = SEQ.length - 1; while (t < Z[SEQ[i][0]][0]) i--;
    const [n, d, fn] = SEQ[i]; if (inside(t, Z[n])) push(() => (i ? SEQ[i - 1][2](t) : rain1(t)), () => fn(t), pr(t, ...Z[n], E.io), ...d); else fn(t);
  }
  const scene = (t) => { world(t); heads(t); note(t); button(t); };
  // motion blur only while the camera travels: 16 sub-frames over a 180-degree shutter
  const FAST = Object.values(Z);
  const buf = document.createElement("canvas"); buf.width = W; buf.height = H; const bg = buf.getContext("2d");
  function draw(t) {
    const n = FAST.some((z) => inside(t, z)) ? 16 : 1;
    for (let i = 0; i < n; i++) { g = n > 1 ? bg : main; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; scene(t + (i / n) * (1 / 60)); if (n > 1) { main.setTransform(1, 0, 0, 1, 0, 0); main.globalAlpha = 1 / (i + 1); main.drawImage(buf, 0, 0); main.globalAlpha = 1; } }
  }
  const ready = (async () => {
    document.fonts.add(await new FontFace("Outfit", "url(assets/fonts/Outfit-ExtraBold.ttf)", { weight: "800" }).load());
    const o = { _t: 0, get t() { return this._t; }, set t(x) { this._t = x; draw(x); } }; window.__draw = draw; draw(0);
    if (!window.gsap) return;
    const tl = gsap.timeline({ paused: true }); tl.to(o, { t: Q.film, duration: Q.film, ease: "none" }, 0);
    window.__timelines = window.__timelines || {}; window.__timelines.world = tl;
  })();
  window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {}; window.__hf.buildReady.world = ready; window.__ready = ready;
})();
