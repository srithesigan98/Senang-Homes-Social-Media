// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best and the reels after it.
// The towel is a grounded teenager who keeps climbing out: the balcony -> by-law 15 names it -> a line-up -> the line at the edge of your home -> two doors -> the drying area -> the gate -> the question to ask before you buy -> it climbs out again, loops.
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
    const t = o.t || 0, seed = { hornbill: 1.3, goose: 0, king: 2.1 }[kind], c = (((t + seed * 1.7) % 3.1) + 3.1) % 3.1; // t is below zero in the closing scene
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
  const F = Q.film, FL = 1010, GY = FL + 44, EX = 722;  // EX: where your home ends
  const cut = (v, d = 0.42) => [at(v, 0) - d, 0.44];
  const Z = { book: cut("vo02"), line: [at("vo02", 7) - 0.36, 0.34], edge: cut("vo03"), doors: cut("vo05"), roof: [at("vo05", 7) + 0.24, 0.46], gate: cut("vo06"), show: cut("vo07"), home: cut("vo08") };
  // ---------- things ----------
  const DAY = ["#1F8FD0", "#6CCBF2", "#1668A8"], ROSE = ["#A5307A", "#D2559A", "#5C1B55"], SLATE = ["#2A3A86", "#5468C4", "#1B2459"], TEAL = ["#0F7480", "#27A8A8", "#0B4654"], AMBER = ["#C2552C", "#F29A4A", "#6B2430"], PLUM = ["#5B34B0", "#8B63DE", "#2E1B66"], LEAF = ["#1E7A5E", "#3FB58A", "#124A3D"];
  const RED = [C.coral, C.coralS, C.cream, C.yel], BLU = ["#4C8FF2", "#2563D6", C.cream, "#9CC4FF"], WET = "#7FD8FF";
  const blinkAt = (t, sd) => { const c = mod(t + sd, 2.9); return c < 0.14 ? Math.sin((c / 0.14) * Math.PI) : 0; };
  const burst = (x, y, r, t, t0, c = "#FFFBE6", n = 10) => { const k = (t - t0) / 0.32; if (k < 0 || k > 1) return; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 0.2, p = r * (0.75 + 0.6 * E.out(k)), q = r * (0.75 + 1.05 * E.out(k)); line([[x + Math.cos(a) * p, y + Math.sin(a) * p], [x + Math.cos(a) * q, y + Math.sin(a) * q]], c, 13 * (1 - k)); } };
  const drop = (x, y, s, c = WET) => at2(x, y, () => { g.beginPath(); g.moveTo(0, -18); g.quadraticCurveTo(16, 4, 0, 14); g.quadraticCurveTo(-16, 4, 0, -18); fill(c); }, { s });
  const badge = (x, y, r, ok, s = 1) => at2(x, y, () => { circ(0, 5, r, "rgba(16,8,48,.35)"); circ(0, 0, r, ok ? C.mint : C.coral); ok ? line([[-r * 0.42, 0], [-r * 0.1, r * 0.34], [r * 0.46, -r * 0.34]], "#FFF", r * 0.24) : [1, -1].forEach((q) => line([[-r * 0.34, -r * 0.34 * q], [r * 0.34, r * 0.34 * q]], "#FFF", r * 0.24)); }, { s });
  const smile = (x, y, r, m, w = 6) => { g.beginPath(); m > 0 ? g.arc(x, y - r * 0.6, r, 0.3, Math.PI - 0.3) : g.arc(x, y + r * 0.9, r, Math.PI + 0.35, TAU - 0.35); g.lineWidth = w; g.strokeStyle = C.ink; g.lineCap = "round"; g.stroke(); };
  // a face: two eyes and a mouth, the same for everything in the wash
  const face = (dx, y, r, my, t, body, { o = {}, open = 0, mouth = 1, joy = 0, sd = 0 }) => {
    const e = { look: [0, 0], shock: 0, lid: 0.05, ...o }; e.blink = e.shock > 0.3 ? 0 : blinkAt(t, sd);
    [-dx, dx].forEach((x) => { if (joy) { g.beginPath(); g.arc(x, y + r * 0.35, r * 0.72, Math.PI + 0.2, TAU - 0.2); g.lineWidth = r * 0.34; g.strokeStyle = C.ink; g.lineCap = "round"; g.stroke(); } else eye(x, y, r, e, body); });
    if (open > 0.05) { const w = r * (0.5 + 0.5 * open), h = r * (0.2 + 0.75 * open); ell(0, my, w, h, "#6E1B38"); clip(() => { g.beginPath(); g.ellipse(0, my, w, h, 0, 0, TAU); }, () => ell(0, my + h * 0.7, w * 0.8, h * 0.6, "#FF8A7D")); } else smile(0, my, r * 0.62, mouth, r * 0.24);
  };
  const limb = (a, b, bx, by, c, w) => { g.beginPath(); g.moveTo(...a); g.quadraticCurveTo((a[0] + b[0]) / 2 + bx, (a[1] + b[1]) / 2 + by, ...b); g.strokeStyle = c; g.lineWidth = w; g.lineCap = "round"; g.stroke(); };
  const shoe = (x, y, c, f = 1) => at2(x, y, () => { rect(-15, -22, 44, 22, c, 10); rect(-15, -7, 46, 8, "#FFF", 4); }, { sx: f, sy: 1 });

  // ---------- the wash. Every piece has its origin at the bottom, in the middle ----------
  const TH = { towel: 270, shirt: 200, sock: 150, duvet: 180 };
  // the cloth of a towel: 14 strips that follow off(k), k = 0 at the top and 1 at the hem
  const weave = (w, h, off, [a, b, s1, s2]) => {
    const n = 14, P = (k, q) => [q * w * 0.5 + off(k), -h + h * k], band = (k0, k1, c, q0 = -1, q1 = 1) => { const L = [], R = []; for (let i = 0; i <= 4; i++) { const k = lerp(k0, k1, i / 4); L.push(P(k, q0)); R.unshift(P(k, q1)); } poly([...L, ...R], c); };
    for (let i = 0; i < 9; i++) { const q = -0.94 + i * 0.235, [x, y] = P(1, q); line([[x, y], [x + 2, y + 14]], s1, 6); }
    const L = [], R = []; for (let i = 0; i <= n; i++) { L.push(P(i / n, -1)); R.unshift(P(i / n, 1)); }
    g.beginPath(); [...L, ...R].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); fill(a); g.strokeStyle = a; g.lineWidth = 14; g.lineJoin = "round"; g.stroke();
    for (let i = 0; i < 4; i++) band(i / 4, (i + 1) / 4, b, 0.84, 1.07);
    band(0.05, 0.1, s1, -1.07, 1.07); band(0.6, 0.68, s1, -1.07, 1.07); band(0.73, 0.78, s2, -1.07, 1.07); band(0.83, 0.91, s1, -1.07, 1.07);
  };
  const ringHalf = (front) => { for (let i = 0; i < 6; i++) { const a = (front ? 0 : Math.PI) + (i / 6) * Math.PI; g.beginPath(); g.ellipse(0, -62, 116, 32, 0, a, a + Math.PI / 6 + 0.02); g.lineWidth = 40; g.lineCap = "butt"; g.strokeStyle = i % 2 ? "#FFF6E3" : C.mint; g.stroke(); } if (front) { g.beginPath(); g.ellipse(0, -72, 116, 32, 0, 0.5, 1.6); g.lineWidth = 7; g.lineCap = "round"; g.strokeStyle = "rgba(255,255,255,.6)"; g.stroke(); } };
  const shades = (y, up) => { const q = y - 64 * up; line([[-88, q - 6], [88, q - 6]], C.ink, 8); [-1, 1].forEach((k) => { rect(k * 40 - 35, q - 24, 70, 48, C.ink, 20); at2(k * 40 - 8, q - 4, () => rect(-15, -5, 30, 10, "rgba(255,255,255,.55)", 5), { r: -0.6 }); }); };
  const DRAW = {
    towel(t, p) { const { c = RED, lean = 0, hang = 0, wave = 1, sg = null, ring = 0, aL = null, aR = null, sd = 0 } = p, off = hang ? (k) => k * k * 20 * wave * Math.sin(t * 2.6 + sd - k * 1.6) : (k) => lean * (1 - k) + wave * 5 * (1 - k) * Math.sin(t * 3.2 + sd + k * 3);
      if (ring) ringHalf(0); weave(172, 270, off, c); if (ring) ringHalf(1);
      const fx = off(0.3); at2(fx, 0, () => { face(39, -198, 27, -146, t, c[1], p); if (sg !== null) shades(-198, sg); }); [[aL, -1], [aR, 1]].forEach(([h, q]) => { if (h) { const a = [q * 84 + off(0.5), -132]; limb(a, h, q * 16, 22, c[1], 20); circ(h[0], h[1], 17, c[1]); circ(h[0], h[1] - 2, 15, c[0]); } }); },
    shirt(t, p) { const { c = [C.yel, C.yelS, C.yelL], hang = 0, sd = 0, sl = 0 } = p, w = hang ? 5 * Math.sin(t * 2.4 + sd) : 0, [a, b, l] = c, up = 60 * sl;
      g.beginPath(); g.moveTo(-42, -200); g.quadraticCurveTo(0, -166, 42, -200); g.lineTo(80, -188); g.lineTo(130, -112 - up); g.lineTo(94, -86 - up * 0.8); g.lineTo(74, -112); g.lineTo(76 + w, 0); g.lineTo(-76 + w, 0); g.lineTo(-74, -112); g.lineTo(-94, -86 - up * 0.8); g.lineTo(-130, -112 - up); g.lineTo(-80, -188); g.closePath(); fill(a); g.strokeStyle = a; g.lineWidth = 12; g.lineJoin = "round"; g.stroke(); poly([[50, -140], [76, -140], [80 + w, 4], [56 + w, 4]], b); line([[-126, -108 - up], [-95, -84 - up * 0.8]], b, 11); line([[126, -108 - up], [95, -84 - up * 0.8]], b, 11); g.beginPath(); g.moveTo(-42, -202); g.quadraticCurveTo(0, -168, 42, -202); g.strokeStyle = b; g.lineWidth = 12; g.stroke(); rect(-70 + w, -14, 140, 8, l, 4); at2(w * 0.4, 0, () => face(30, -122, 21, -78, t, b, p)); },
    sock(t, p) { const { c = [C.mint, C.mintS, "#FFF6E3"] } = p, [a, b, l] = c; g.beginPath(); g.moveTo(-34, -146); g.lineTo(34, -146); g.lineTo(34, -58); g.quadraticCurveTo(40, -44, 66, -40); g.quadraticCurveTo(94, -30, 86, 0); g.lineTo(-10, 0); g.quadraticCurveTo(-36, -4, -36, -40); g.closePath(); fill(a); g.strokeStyle = a; g.lineWidth = 8; g.lineJoin = "round"; g.stroke(); poly([[62, -42], [90, -26], [90, 2], [58, 2]], b); rect(-39, -152, 78, 26, l, 9); rect(-36, -118, 72, 7, l, 3); face(17, -86, 14, -58, t, b, p); },
    duvet(t, p) { const { c = ["#FFC9E8", "#E39AC8", "#FFF6E3"], hang = 0, sd = 0 } = p, [a, b, l] = c, w = hang ? 4 * Math.sin(t * 2 + sd) : 0; g.save(); g.transform(1, 0, w / 180, 1, 0, 0); rect(-122, -176, 244, 176, b, 44); rect(-122, -182, 244, 174, a, 44); clip(() => box(-122, -182, 244, 174, 44), () => { rect(-122, -34, 244, 14, l); [[-92, -150], [86, -154], [-78, -52], [84, -58], [0, -164]].forEach(([x, y]) => { circ(x, y, 9, l); }); }); face(46, -112, 24, -70, t, b, p); g.restore(); },
  };
  // standing on its own two shoes: y is the ground
  const HALF = { towel: 40, shirt: 34, sock: 0, duvet: 48 };
  function item(kind, x, y, s, t, p = {}) {
    const { r = 0, air = 0, sq = 0, legs = 1, walk = 0, sh = 1, f = 1, fL = null, fR = null, shoes = C.yel } = p, h = legs ? 40 : 0, d = HALF[kind];
    if (sh) ell(x, y + 2, 104 * s * (1 - air / 900), 11 * s, "rgba(16,8,48,.34)");
    at2(x, y - air, () => {
      if (legs) [[-d, fL], [d, fR]].forEach(([q, ft], i) => { const k = walk ? Math.max(0, Math.sin(t * 16 + i * Math.PI)) * 18 : 0, e = ft || [q, -k]; limb([q, -h - 8], [e[0], e[1] - 8], ft ? (q < 0 ? -10 : 10) : 0, 0, C.ink, 11); shoe(e[0], e[1], shoes, ft && q < 0 ? -1 : 1); });
      g.save(); g.translate(0, -h); g.scale(1 + sq * 0.6, 1 - sq); DRAW[kind](t, p); g.restore();
    }, { sx: s * f, sy: s, r });
  }
  const peg = (x, y, s = 1, c = "#E9B872") => at2(x, y, () => { rect(-9, -22, 18, 50, "#B97A35", 6); rect(-9, -22, 14, 48, c, 6); rect(-11, -4, 22, 6, "#8D86BF", 3); }, { s });
  // hanging from two pegs: (x, y) is where the rope is
  const hang = (kind, x, y, s, t, p = {}) => at2(x, y, () => { at2(0, TH[kind], () => DRAW[kind](t, { hang: 1, ...p })); const w = { towel: 66, shirt: 34, sock: 0, duvet: 86 }[kind]; (w ? [-w, w] : [0]).forEach((q) => peg(q, 2, 0.95)); }, { s, r: (p.r || 0) + 0.05 * Math.sin(t * 1.9 + (p.sd || 0)) });
  const basket = (x, y, s, r = 0) => at2(x, y, () => { const b = () => { g.beginPath(); g.moveTo(-128, -128); g.lineTo(128, -128); g.lineTo(104, -8); g.quadraticCurveTo(102, 0, 92, 0); g.lineTo(-92, 0); g.quadraticCurveTo(-102, 0, -104, -8); g.closePath(); }; b(); fill("#E0A254"); clip(b, () => { for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) if ((i + j) % 2) rect(-126 + i * 29, -122 + j * 31, 29, 31, "#C98638", 7); }); rect(-138, -144, 276, 28, "#B97A35", 14); rect(-138, -146, 276, 22, "#F2C078", 11); }, { s, r });
  // a washing machine, the one who stays at home
  const washer = (x, y, s, t, p = {}) => { ell(x, y + 2, 118 * s, 11 * s, "rgba(16,8,48,.34)"); at2(x + (p.jit || 0) * Math.sin(t * 60), y, () => { rect(-104, -250, 208, 250, "#C9BDEB", 20); rect(-104, -256, 208, 248, "#F6F1FF", 20); rect(-104, -256, 208, 50, "#DDD3F6", 20); circ(-68, -231, 13, C.coral); circ(-30, -231, 13, C.yel); rect(12, -242, 74, 22, C.navy, 8); circ(0, -106, 88, "#C9BDEB"); circ(0, -108, 82, C.navy); clip(() => { g.beginPath(); g.arc(0, -108, 68, 0, TAU); }, () => { rect(-80, -190, 160, 170, "#5FB4F0"); for (let i = 0; i < 3; i++) at2(0, -108, () => ell(30, 26, 40, 22, "rgba(255,255,255,.28)"), { r: t * 3 + i * 2.1 }); }); face(26, -118, 20, -82, t, "#3B86C9", { sd: 1.7, ...p }); }, { s }); };

  // ---------- the goose in its cap ----------
  const cap = (x, y, s, f) => at2(x, y, () => { g.beginPath(); g.moveTo(-6, -192); g.quadraticCurveTo(-6, -232, 32, -232); g.quadraticCurveTo(64, -230, 64, -196); g.closePath(); fill(C.navy); rect(-8, -202, 98, 14, C.ink, 7); circ(38, -213, 8, C.yel); }, { sx: s * f, sy: s });
  const guard = (x, y, s, f, o) => { bird("goose", x, y, { s, f, ...o }); if (!o.sq && !o.rot) cap(x, y - (o.air || 0), s, f); };
  const hover = (x, y, s, f, t, o = {}) => guard(x, y + 12 * Math.sin(t * 5), s, f, { t, legs: false, air: 1, w: -0.5 + 0.9 * Math.sin(t * 17), ...o });
  const paddle = (x, y, s, r) => at2(x, y, () => { rect(-8, 0, 16, 150, "#E9B872", 8); circ(0, -46, 74, "#FFF"); circ(0, -46, 64, "#E8364F"); rect(-42, -60, 84, 28, "#FFF", 8); }, { s, r });

  // ---------- places ----------
  const back = ([w, l], y = 760) => { rect(-20, -20, W + 40, FL + 60, w); halo(540, y, [980, 760, 540, 350], [0.12, 0.26, 0.42, 0.58].map((q) => mix(w, l, q))); };
  const floor = (c) => { rect(-20, FL, W + 40, 84, c); rect(-20, FL, W + 40, 9, "rgba(255,255,255,.22)"); for (let i = 0; i < 7; i++) { const x = 60 + i * 160, v = 540 + (x - 540) * 1.1; line([[x, FL + 12], [v, FL + 82]], "rgba(255,255,255,.08)", 4); } };
  // under the floor: washing lines that never stop, everything on them watches the scene above
  const KINDS = ["towel", "sock", "shirt", "duvet", "sock", "shirt"], TINT = [RED, BLU, ["#9B6BFF", "#6B3FD4", C.cream, "#C9B0FF"], [C.mint, C.mintS, C.cream, C.yel], ["#FFB35C", "#E87511", C.cream, C.coral]];
  const under = (c, t, alarm = 0) => { const b = mix(c, C.ink, 0.55); rect(-20, FL + 84, W + 40, H, b); rect(-20, FL + 84, W + 40, 12, mix(c, C.ink, 0.2)); clip(() => box(-20, FL + 96, W + 40, H), () => [980, 700, 420].forEach((r, i) => circ(540, 1620, r, mix(c, C.ink, 0.46 - i * 0.06))));
    g.save(); g.globalAlpha *= 0.62; [1282, 1500, 1718].forEach((y, j) => { const d = j % 2 ? 1 : -1, off = t * 26 * d; line([[-20, y - 4], [1100, y + 8]], mix(c, "#FFFFFF", 0.35), 6); for (let i = -1; i < 7; i++) { const n = i - Math.floor(off / 214), x = 90 + i * 214 + mod(off, 214), q = mod(n * 3 + j * 2, KINDS.length), k = KINDS[q], z = TINT[mod(n * 2 + j, 5)]; hang(k, x, y + (x / 1080) * 12, k === "sock" ? 0.84 : 0.6, t, { c: z, sd: n * 1.3 + j, o: { look: [(540 - x) / 540, -0.9], shock: alarm * 0.8, lid: alarm ? 0 : q % 3 === 1 ? 0.45 : 0.08 }, mouth: q % 3 === 1 ? -1 : 1 }); } }); g.restore(); };
  const cloud = (x, y, s, c = "rgba(255,255,255,.9)") => at2(x, y, () => { circ(0, 0, 56, c); circ(58, 12, 44, c); circ(-56, 14, 40, c); rect(-84, 14, 176, 42, c, 21); }, { s });
  const sun = (x, y, s, t, p = {}) => at2(x, y, () => { for (let i = 0; i < 12; i++) at2(0, 0, () => poly([[-15, -94], [15, -94], [0, -132]], "#FFD868"), { r: (i / 12) * TAU + t * 0.3 }); circ(0, 0, 84, C.yel); circ(-6, -6, 74, "#FFD868"); face(28, -10, 19, 32, t, C.yelS, { sd: 0.8, ...p }); }, { s });
  const town = (c, y0, w, sd) => { for (let i = 0; i < w; i++) { const h = 90 + 170 * rnd(i * 7 + sd), x = -20 + i * (1120 / w), z = mix(c, C.ink, 0.1 + 0.08 * (i % 2)); rect(x, y0 - h, 1120 / w - 8, h + 20, z, 6); for (let j = 0; j < 4; j++) for (let k = 0; k < 3; k++) if (rnd(i * 31 + j * 7 + k + sd) > 0.45) rect(x + 14 + k * ((1120 / w - 36) / 3), y0 - h + 18 + j * 34, 12, 16, mix(z, "#FFFFFF", 0.3), 3); } };

  // the side of the building: your home on the left, the big blue outside on the right
  const FLOORS = [[1010, PLUM], [1540, TEAL], [2070, ROSE]];
  const railing = (yF) => { rect(EX - 18, yF - 186, 12, 190, "#CFC9EE", 5); rect(EX - 32, yF - 198, 40, 20, "#FFFDF6", 9); };
  function sideBack(t, sunP = {}) {
    rect(-20, -20, W + 40, H + 40, DAY[0]); halo(900, 560, [900, 640, 420, 240], [0.14, 0.3, 0.46, 0.62].map((q) => mix(DAY[0], DAY[1], q))); sun(978, 566, 0.8, t, sunP);
    [[800, 940, 0.9, 0], [1010, 1230, 1.1, 1.4], [850, 1440, 0.8, 3]].forEach(([x, y, s, q]) => cloud(x + 16 * Math.sin(t * 0.5 + q), y, s, "rgba(255,255,255,.55)")); g.save(); g.beginPath(); g.rect(EX + 10, 1500, 400, 440); g.clip(); town("#1C78B5", 1960, 11, 5); g.restore();
    rect(-20, -20, EX + 30, 520, mix(PLUM[2], C.ink, 0.15)); for (let i = 0; i < 4; i++) rect(30 + i * 170, 60, 120, 380, mix(PLUM[2], PLUM[0], 0.16), 10);
    FLOORS.forEach(([y, [w, l, d]], i) => { rect(-20, y - 486, EX + 20, 486, w); rect(430, y - 486, EX - 430, 486, mix(w, l, 0.55)); rect(-20, y - 486, 450, 486, w); circ(200, y - 250, 230, mix(w, l, 0.3)); rect(424, y - 486, 14, 486, d); rect(-20, y, EX + 30, 44, "#CFC9EE"); rect(-20, y, EX + 30, 30, "#FFFDF6"); rect(-20, y - 500, EX + 30, 16, "#CFC9EE"); });
    rect(-20, 480, EX + 30, 44, "#CFC9EE"); rect(-20, 480, EX + 30, 30, "#FFFDF6");
  }
  // the neighbours downstairs try the same thing
  const downstairs = (t, bad, k) => { const a = 1540, z = 2070, y = 40 * k; washer(150, a, 0.86, t, { o: { look: [0.8, -0.4] } }); item("shirt", 600 + 60 * k, a, 1.02, t, { c: [C.yel, C.yelS, C.yelL], r: 0.24 * k, air: y * 0.3, sl: k, sd: 1, o: { look: [1, bad ? -1 : 0.2], shock: bad * 0.8 }, open: bad * 0.6 }); railing(a); line([[-20, 1646], [EX - 20, 1660]], "rgba(255,255,255,.5)", 6); [["towel", 118, 0.72, { c: BLU }], ["sock", 282, 1, {}], ["duvet", 470, 0.74, { c: ["#B9A2FF", "#8B63DE", "#FFF6E3"] }], ["shirt", 640, 0.62, { c: [C.mint, C.mintS, "#C8F7E8"] }]].forEach(([n, x, q, p], i) => hang(n, x, 1650 + (x / 700) * 10, q, t, { sd: i * 1.3, r: 0.05 * k * Math.sin(t * 7 + i), o: { look: [0.6, -1], shock: bad * 0.8, lid: bad ? 0 : i % 2 ? 0.45 : 0.1 }, open: bad * 0.5, ...p })); railing(z); };

  // ---------- 1. the towel climbs out ----------
  const NOT1 = at("vo01", 3), OUT1 = at("vo01", 5), RT = FL - 196;
  function out1(t) { // time below zero runs into the first frame
    const run = t < 0, IN = -1.9, HOP = -1.02, stop = run ? 0 : hit(t, NOT1 - 0.02, 1.6), calm = 1, fallK = run ? 0 : clamp((t - OUT1 - 0.02) / 0.3), bad = !run && t > NOT1 - 0.02 ? 1 : 0;
    sideBack(t, { joy: run ? (t > HOP ? 1 : 0) : bad ? 0 : 1, o: { look: [-0.9, 0.3], shock: bad * 0.7 }, open: bad * 0.6 });
    washer(150, FL, 1, t, { o: { look: [0.9, run && t < HOP ? 0 : -0.5], shock: !run && t < NOT1 ? 0.5 : 0, lid: run && t < IN ? 0.4 : 0.05 }, mouth: run && t < HOP ? 1 : -1, joy: fallK >= 1 ? 1 : 0 });
    const s = 1.03, S = 0.06 * Math.sin(t * TAU * 0.75);
    if (run) { // back at home, bored, then up it goes again
      const hop = clamp((t - HOP) / 0.42), up = E.io(hop), dress = pr(t, IN + 0.35, 0.28, E.back), land = hop >= 1 ? hit(t, HOP + 0.42, 0.5) : 0, peek = t > IN - 0.1 && t < HOP ? Math.sin((t - IN) * 9) : 0;
      hoverOff(t); const x = lerp(560, EX - 10, up), y = lerp(FL, RT + 44 * s, up) - 50 * Math.sin(hop * Math.PI);
      item("towel", x, y, s, t, { r: hop < 1 ? -0.16 * Math.sin(hop * Math.PI) : 0.12 + S - 0.12 * land, sq: hop > 0 && hop < 0.15 ? 0.14 : 0.1 * land, walk: 0, sh: hop <= 0 ? 1 : 0, ring: dress > 0.3 ? 1 : 0, sg: dress > 0 ? 1 - pr(t, IN + 0.6, 0.25, E.back) : null, fL: hop > 0.5 ? [-66, 34] : null, fR: hop > 0.5 ? [70, 30] : null, aL: hop > 0.5 ? [-118, -22] : t < IN ? [-108, -20] : [-112, -60], aR: hop >= 1 ? [lerp(126, 148, 0.5 + 0.5 * Math.sin(t * TAU * 1.5)), -262] : t < IN ? [108, -20] : [112, -60], o: { look: t < IN ? [0.2 * Math.sin(t * 1.3), 0.1] : [peek, 0], lid: t < IN ? 0.42 : 0.05 }, mouth: t < IN ? -1 : 1, open: hop >= 1 ? 0.55 : 0 });
    } else {
      const f = E.in(fallK), dn = fallK >= 1 ? hit(t, OUT1 + 0.32, 0.7) : 0, x = lerp(EX - 10, 520, fallK), y = lerp(RT + 44 * s, FL + 30, f) - 60 * Math.sin(fallK * Math.PI);
      item("towel", x, y, s, t, { r: fallK > 0 ? lerp(-0.1, -1.0, fallK) + (fallK >= 1 ? 0.75 : 0) : 0.12 + S * (1 - bad) - 0.24 * pr(t, NOT1, 0.2, E.back) * bad + 0.02 * stop * Math.sin(t * 50), sq: 0.2 * dn, sh: fallK >= 1 ? 1 : 0, ring: fallK < 0.5 ? 1 : 0, sg: bad ? pr(t, NOT1, 0.14, E.back) : 0, fL: fallK >= 1 ? [-80, 14] : [-66, 34], fR: fallK >= 1 ? [96, 6] : [70, 30], aL: fallK > 0 ? [-130, -190] : [-118, -22], aR: bad ? [128, fallK > 0 ? -200 : -150] : [lerp(126, 148, 0.5 + 0.5 * Math.sin(t * TAU * 1.5)), -262], o: { look: bad ? [1, 0.2] : [0, 0], shock: bad ? 0.9 : 0 }, open: bad ? 0.9 : 0.55 });
      if (fallK >= 0.5) { const b = clamp((t - OUT1 - 0.17) / 0.6); at2(lerp(640, 300, b), FL - 10 - 150 * Math.abs(Math.cos(b * 4.6)) * (1 - b), () => { g.translate(0, 62); ringHalf(0); ringHalf(1); }, { s: 1.05, r: -4 * b }); }
      const gk = pr(t, NOT1 - 0.42, 0.36, E.back), push = hit(t, OUT1, 0.5); if (gk > 0) { const gx = 952 - 70 * push, gy = lerp(1560, 1000, gk); hover(gx, gy, 1.36, -1, t, { look: [0.8, -0.1], open: t > NOT1 - 0.04 ? 0.9 : 0.1 }); paddle(gx - 98 - 24 * push, gy - 190, 0.86, -0.25 - 0.35 * push + 0.07 * Math.sin(t * 40) * stop); if (stop > 0.15) [0, 1, 2].forEach((i) => { g.beginPath(); g.arc(gx - 60, gy - 262, 60 + 44 * i + 60 * (1 - stop), Math.PI + 0.5, Math.PI + 1.25); g.lineWidth = 11 * stop; g.strokeStyle = "rgba(255,246,227,.9)"; g.lineCap = "round"; g.stroke(); }); }
    }
    railing(FL); downstairs(t, bad, run ? pr(t, HOP, 0.4) : 1 - pr(t, NOT1 + 0.1, 0.2));
  }
  // the goose keeps watch until the towel looks harmless
  const hoverOff = (t) => { const k = E.in(clamp((t + 2.75) / 0.7)); if (k < 1) { const x = 930 + 420 * k, y = 990 - 260 * k; hover(x, y, 1.3, k > 0 ? 1 : -1, t, { look: [0.7, 0.1], lid: 0.2 }); if (k <= 0) paddle(x - 100, y - 176, 0.7, -0.2); } };

  // ---------- 2. the rule names it ----------
  const NAME = at("vo02", 5);
  function bookS(t) {
    back(AMBER); under(AMBER[2], t); floor(mix(AMBER[2], AMBER[1], 0.25)); const k = pr(t, Z.book[0] + 0.1, 0.4, E.back), hl = pr(t, NAME - 0.05, 0.3, E.io), me = t > NAME + 0.05 ? 1 : 0;
    at2(412, 1032, () => { rect(-330, -520, 672, 520, "rgba(16,8,48,.35)", 26); rect(-338, -528, 672, 520, "#FFFDF6", 26); rect(-338, -528, 672, 104, C.navy, 26); rect(-338, -460, 672, 36, C.navy); text("BY-LAW 15", -2, -452, 62, C.yel); rect(-306, -258, 172 * hl, 66, C.yel, 12); g.save(); [["\u201c\u2026hang any washing,", -300], ["towel, bedding, clothing", -208], ["or other article\u2026\u201d", -116]].forEach(([s, y]) => text(s, -300, y, 52, C.ink, { al: "left" })); g.restore(); rect(-300, -72, 420, 14, "#E4DCF7", 7); rect(-300, -44, 300, 14, "#E4DCF7", 7); }, { s: k, r: -0.03 + 0.01 * Math.sin(t * 2) });
    const j = me * hit(t, NAME + 0.05, 0.5); item("towel", 880, GY, 1.14, t, { f: -1, sq: -0.08 * j, air: 36 * Math.sin(clamp((t - NAME - 0.05) / 0.3) * Math.PI), aL: [-112, -40], aR: me ? [34, -96] : [130, -170], o: me ? { look: [0, 0], shock: 0.9 } : { look: [0.9, 0.1 + 0.3 * Math.sin(t * 5)] }, open: me * 0.8, mouth: -1 });
  }
  const WHO = [["sock", 156, "WASHING", 1.32], ["towel", 400, "TOWEL", 1.08], ["duvet", 672, "BEDDING", 1.08], ["shirt", 934, "CLOTHING", 1]];
  function lineUp(t) {
    const T = WHO.map((_, i) => at("vo02", 7 + i) - 0.03), n = T.filter((x) => t >= x).length - 1; rect(-20, -20, W + 40, FL + 60, SLATE[0]); for (let i = 0; i < 7; i++) { rect(-20, 520 + i * 74, W + 40, 6, mix(SLATE[0], "#FFFFFF", 0.22)); rect(-20, 557 + i * 74, 40, 5, mix(SLATE[0], "#FFFFFF", 0.22)); rect(1060, 557 + i * 74, 40, 5, mix(SLATE[0], "#FFFFFF", 0.22)); }
    under(SLATE[2], t); floor(mix(SLATE[2], SLATE[1], 0.3));
    WHO.forEach(([k, x, w, s], i) => { const lit = t >= T[i], cur = n === i, h = lit ? hit(t, T[i], 0.6) : 0; if (cur) poly([[x - 40, -20], [x + 40, -20], [x + 150, GY + 10], [x - 150, GY + 10]], "rgba(255,246,200,.2)"); const o = { look: cur ? [0, 0] : [clamp((WHO[Math.max(n, 0)][1] - x) / 300, -1, 1), 0], shock: h > 0.2 ? 0.8 : 0, lid: k === "duvet" && !cur ? 0.5 : 0.06 };
      if (k === "sock") item("sock", x + 62, GY, s, t, { c: BLU, o, sd: 0.9, mouth: -1, legs: 1 }); item(k, k === "sock" ? x - 34 : x, GY, s, t, { o, sd: i, mouth: -1, open: h > 0.25 ? 0.5 : 0, air: 26 * Math.sin(clamp((t - T[i] + 0.02) / 0.22) * Math.PI) });
      at2(x, GY - 78, () => { rect(-108, -34, 216, 74, "rgba(16,8,48,.4)", 10); rect(-108, -40, 216, 74, "#FFFDF6", 10); text(w, 0, 11, w.length > 7 ? 38 : 42, C.ink); }, { r: 0.04 * (i % 2 ? 1 : -1), s: 1 + 0.12 * h }); });
    const e = [-20, 282, 538, 800, 1120], x0 = n < 0 ? -20 : lerp(e[n], e[n + 1], pr(t, T[n], 0.1)); g.save(); g.globalAlpha *= 0.62; rect(x0, 500, 1120 - x0, GY - 490, SLATE[2]); g.restore();
    const fl = n >= 0 ? hit(t, T[n], 0.35) : 0; if (fl > 0.03) { g.save(); g.globalAlpha *= 0.55 * fl; rect(-20, -20, W + 40, FL + 40, "#FFFFFF"); g.restore(); }
  }

  // ---------- 3. the line at the edge of your home ----------
  const RAIL = at("vo03", 2), N1 = at("vo03", 3), POLE = at("vo03", 5), N2 = at("vo03", 9), YB = at("vo03", 11), FINE = at("vo03", 17), INS = at("vo04", 0), SAYS = at("vo04", 5), OK4 = at("vo04", 6), BUT4 = at("vo04", 7), ADD = at("vo04", 11), OWN = at("vo04", 13);
  const laser = (t, bad) => { const c = bad ? "#FF4B5C" : "#5BF2B8"; g.save(); g.globalAlpha *= bad ? 0.5 + 0.3 * Math.sin(t * 40) : 0.32; rect(EX - 13, 524, 26, 486, c, 13); g.restore(); for (let i = 0; i < 9; i++) { const y = 532 + mod(i * 54 + t * 60, 478); rect(EX - 4, y, 8, 30, "#FFFFFF", 4); rect(EX - 6, y - 2, 12, 34, c, 6); } tag("YOUR HOME", 566, 562, 34, "#2E1B66", C.cream, {}); tag("OUT", 794, 562, 34, bad ? "#E8364F" : "#1668A8", "#FFF", { s: (1 + (bad ? 0.1 * Math.abs(Math.sin(t * 12)) : 0)) * (1 - pr(t, SAYS - 0.55, 0.15)) }); };
  const sheet = (x, y, s, r, head, ok) => at2(x, y, () => { rect(-112, -96, 232, 214, "rgba(16,8,48,.35)", 14); rect(-118, -104, 232, 214, "#FFFDF6", 14); rect(-118, -104, 232, 56, ok ? C.mintS : C.coral, 14); rect(-118, -66, 232, 18, ok ? C.mintS : C.coral); text(head, -2, -62, 34, "#FFF"); at2(-2, 92, () => weave(66, 100, () => 0, RED), { s: 1 }); if (!ok) { g.beginPath(); g.arc(-2, 38, 62, 0, TAU); g.lineWidth = 14; g.strokeStyle = "#E8364F"; g.stroke(); line([[-46, -6], [42, 82]], "#E8364F", 14); } }, { s, r });
  function edge(t) {
    const a = t > N1 - 0.04 && t < POLE - 0.18, b = t > POLE + 0.26 && t < INS - 0.28, crossed = (t > RAIL - 0.02 && t < POLE - 0.18) || b, bad = crossed && (t > N1 - 0.04 && t < POLE || t > N2 - 0.04) ? 1 : 0, home = pr(t, INS - 0.42, 0.42, E.io), shut = hit(t, ADD, 1.2);
    sideBack(t, { o: { look: [-0.9, 0.4], shock: bad * 0.6 }, joy: home >= 1 && t > OK4 && t < BUT4 ? 1 : 0, mouth: t > ADD ? -1 : 1 }); washer(150, FL, 1, t, { o: { look: [0.9, 0.1], shock: bad * 0.4 }, mouth: bad || t > ADD ? -1 : 1, joy: t > OK4 && t < BUT4 ? 1 : 0 });
    // the pole tips over the railing like a seesaw once the goose sits on it
    const out = pr(t, POLE - 0.12, 0.42, E.io) * (1 - home), sit = pr(t, YB + 0.02, 0.24, E.in) * (1 - pr(t, INS - 0.62, 0.2)), th = 0.2 * sit - 0.02 * Math.sin(t * 30) * hit(t, YB + 0.26, 0.6), tip = lerp(-120, 320, out), py = RT - 28;
    if (home >= 1 || t > INS - 0.2) { const rk = pr(t, INS - 0.4, 0.3, E.back); at2(478, FL, () => { [[-140, 0, -96, -330], [-52, 0, -96, -330], [56, 0, 100, -330], [140, 0, 100, -330]].forEach(([x0, y0, x1, y1]) => line([[x0, y0 - 4], [x1, y1]], "#CFC9EE", 11)); line([[-140, -332], [142, -332]], "#FFFDF6", 13); }, { sy: rk, sx: 1 }); }
    const pole = t > POLE - 0.2 && home < 1; const bar = (fn) => at2(EX - 12, py, fn, { r: th });
    if (pole) bar(() => { line([[-330 + 40 * (1 - out), 0], [tip, 0]], "#B97A35", 20); line([[-330 + 40 * (1 - out), -3], [tip, -3]], "#E9B872", 13); [-240, -120, 60, 200].forEach((q) => { if (q < tip) line([[q, -9], [q, 9]], "#B97A35", 5); }); });
    // the shirt rides on the end
    const rack = [566, FL - 332]; if (pole || home >= 1) { const px = EX - 12 + (tip - 130) * Math.cos(th), pyy = py + (tip - 130) * Math.sin(th), x = lerp(px, rack[0] + 26, home), y = lerp(pyy, rack[1], home) - 70 * Math.sin(home * Math.PI); hang("shirt", x, y, lerp(0.98, 0.84, home), t, { sd: 1, sl: home < 1 && !bad ? 0.7 : 0, r: home < 1 ? 0.1 * Math.sin(t * 6) : 0, o: { look: home < 1 ? [0.7, bad ? -0.6 : 0.3] : t > BUT4 ? [1, -0.3] : [0, 0], shock: Math.max(bad * 0.8, shut) }, open: Math.max(bad * 0.6, shut * 0.6), joy: home >= 1 && t > OK4 - 0.05 && t < BUT4 ? 1 : 0, mouth: t > ADD ? -1 : 1 }); }
    // the towel: stands, lies over the railing, holds the pole, sits on the rack
    const over = pr(t, RAIL - 0.3, 0.3, E.io) * (1 - pr(t, POLE - 0.34, 0.24, E.io)); const fk = clamp((t - FINE + 0.3) / 0.3), slap = t > FINE ? hit(t, FINE, 0.6) : 0;
    if (home < 0.55) { const lift = pole ? 230 * Math.sin(th) : 0, x = lerp(500, EX - 62, over), y = lerp(FL, RT + 46, over) - 90 * Math.sin(over * Math.PI) - lift; item("towel", x, y, 1.1, t, { r: 1.12 * over, sh: over < 0.05 && lift < 8 ? 1 : 0, fL: over > 0.5 ? [-70, 6 + 14 * Math.sin(t * 9)] : lift > 8 ? [-44 + 14 * Math.sin(t * 14), 14] : null, fR: over > 0.5 ? [-10, 34 - 14 * Math.sin(t * 9)] : lift > 8 ? [40 - 14 * Math.sin(t * 14), 14] : null, aL: over > 0.5 ? [-116, -60] : pole ? [-70, -196] : [-108, -40], aR: over > 0.5 ? [150, -250] : pole ? [128, -196] : [110, -40], sq: 0.1 * slap, o: { look: bad ? [over > 0.5 ? 0 : 0.9, -0.3] : [0.9, 0], shock: bad * (t > YB ? 0.3 : 0.9) }, open: bad * 0.7 * (t > YB ? 0.4 : 1), mouth: bad ? -1 : 1 });
      if (t > FINE - 0.02) at2(x + 4, y - 1.1 * 306, () => { rect(-84, -44, 168, 96, "rgba(16,8,48,.3)", 10); rect(-84, -50, 168, 96, "#FFFDF6", 10); text("FINE", 0, 14, 54, "#E8364F"); }, { r: -0.1 + 0.2 * slap, s: 1 + 0.25 * slap }); }
    else { const h2 = pr(t, INS - 0.2, 0.24, E.out); hang("towel", 402, rack[1] - 40 * (1 - h2), 0.96, t, { sd: 0.4, aL: null, o: { look: t > BUT4 ? [1, -0.3] : [0.3, 0], shock: shut }, open: shut * 0.8, joy: t > OK4 - 0.05 && t < BUT4 ? 1 : 0, mouth: t > ADD ? -1 : 1 }); }
    railing(FL); laser(t, bad); if (pole && out > 0.4) bar(() => { line([[-24, 0], [40, 0]], "#B97A35", 20); line([[-24, -3], [40, -3]], "#E9B872", 13); });
    // the goose: lands on the pole, writes a fine, comes back with a rule of its own
    if (t > YB - 0.4 && t < INS + 0.2) { const i = pr(t, YB - 0.4, 0.44, E.out), o2 = pr(t, INS - 0.62, 0.6, E.in), x = lerp(1240, 918, i) + 320 * o2, y = lerp(560, py + 206 * Math.sin(th) - 6, i) - 320 * o2; const fl = i < 1 || o2 > 0; guard(x, y, 1.12, o2 > 0 ? 1 : -1, { t, air: fl ? 1 : 0, w: fl ? -0.5 + 0.9 * Math.sin(t * 17) : 1.7, look: [0.8, 0], open: t > FINE - 0.4 && t < FINE + 0.2 ? 0.7 : 0.1 }); }
    if (fk > 0 && t < FINE) at2(lerp(850, 504, fk), lerp(640, FL - 1.1 * 306 - 46, fk) - 130 * Math.sin(fk * Math.PI), () => rect(-70, -40, 140, 80, "#FFFDF6", 10), { r: fk * 12.6 - 0.1, s: 0.95 });
    const r1 = pr(t, SAYS - 0.5, 0.36, E.back), r2 = pr(t, ADD - 0.2, 0.24, E.in); if (r1 > 0) { const gy = lerp(1500, 1030, r1); sheet(890, gy - 384, 0.98, -0.04 + 0.04 * hit(t, ADD, 0.5), "BY-LAW 15", 1); badge(988, gy - 296, 42, 1, pr(t, OK4 - 0.06, 0.25, E.back) * (1 - pr(t, ADD - 0.16, 0.1))); if (r2 > 0) sheet(lerp(1180, 896, r2), lerp(560, gy - 366, r2), 1.08, lerp(0.6, 0.06, r2), "OUR RULES", 0); hover(900, gy, 1.12, -1, t, { look: [0.6, t > ADD - 0.3 ? -0.9 : 0], open: t > BUT4 && t < OWN + 0.2 ? 0.6 * Math.abs(Math.sin(t * 9)) : 0.1 }); }
    if (a) badge(560, 690, 62, 0, pr(t, N1 - 0.04, 0.22, E.back)); if (b && t > N2 - 0.04 && t < YB - 0.1) badge(806, 684, 58, 0, pr(t, N2 - 0.04, 0.22, E.back)); burst(EX, 760, 110, t, N1, "#FFB3AE"); burst(EX, 760, 110, t, N2, "#FFB3AE"); burst(504, 660, 110, t, FINE, C.yelL); burst(896, 700, 150, t, ADD, "#FFB3AE");
    downstairs(t, bad || (t > ADD ? shut : 0), 0);
  }

  // ---------- 4. two doors ----------
  const GET = at("vo05", 5), ONE = at("vo05", 7), DRY = at("vo05", 9), FORIT = at("vo05", 13), BUT5 = at("vo05", 14), NEV = at("vo05", 16);
  const DX = 246, DW = 236, DH = 412;
  const door = (x, n, k, t, hop = 0) => { rect(x - DW / 2 - 20, FL - DH - 20, DW + 40, DH + 24, "#FFFDF6", 18); rect(x - DW / 2, FL - DH, DW, DH + 4, "#6CCBF2", 8); clip(() => box(x - DW / 2, FL - DH, DW, DH + 4, 8), () => { circ(x, FL - 120, 210, "#9BE0F7"); circ(x, FL - 120, 140, "#C6F0FB"); }); at2(x - DW / 2, FL, () => { rect(0, -DH, DW, DH + 4, "#E0A254", 8); rect(18, -DH + 18, DW - 36, 210, "#C98638", 12); rect(18, -160, DW - 36, 142, "#C98638", 12); circ(DW / 2, -DH + 122, 74, C.navy); text(n, DW / 2, -DH + 160, 108, C.yel); circ(DW - 30, -186, 13, C.yel); }, { sx: 1 - 0.86 * k, sy: 1 + 0.02 * hop }); };
  function doors(t) {
    back(LEAF); under(LEAF[2], t); floor(mix(LEAF[2], LEAF[1], 0.25)); const o1 = pr(t, ONE - 0.04, 0.24, E.out), hp = hit(t, ONE, 0.5); if (o1 > 0) poly([[DX - DW / 2, FL], [DX + DW / 2, FL], [DX + DW / 2 + 110 * o1, FL + 82], [DX - DW / 2 - 60 * o1, FL + 82]], "rgba(198,240,251,.4)"); door(DX, "1", o1, t, hp); door(834, "2", 0, t);
    const lk = t > ONE - 0.1 ? -1 : t > GET - 0.5 ? Math.sin((t - GET) * 7) : Math.sin(t * 3.2), go = pr(t, ONE + 0.1, 0.4, E.in); item("towel", lerp(540, 330, go), GY, 1.12, t, { walk: go > 0 ? 1 : 0, f: 1, aL: t > ONE - 0.1 ? [-134, -200] : [-120, -96], aR: t > ONE - 0.1 ? [120, -190] : [120, -96], lean: 18 * lk, o: { look: [lk, 0] }, joy: t > ONE ? 1 : 0, mouth: t > ONE ? 1 : -1 });
    if (t < ONE - 0.05) [0, 1, 2].forEach((i) => { const k = pr(t, GET - 0.5 + i * 0.16, 0.25, E.back); at2(540 + (i - 1) * 84, 612 - 16 * Math.sin(t * 4 + i), () => text("?", 0, 0, 124, C.yel, { sh: C.ink }), { s: k * 0.9, r: (i - 1) * 0.18 }); });
  }

  // ---------- 5. the drying area ----------
  function roof(t) {
    const d = pr(t, BUT5 - 0.05, 0.75, E.io), cw = mix("#1F8FD0", "#8A3B86", d), cl = mix("#6CCBF2", "#FF9F5A", d); rect(-20, -20, W + 40, FL + 60, cw); halo(lerp(850, 760, d), lerp(620, 960, d), [980, 700, 460, 280], [0.14, 0.3, 0.46, 0.62].map((q) => mix(cw, cl, q))); sun(lerp(985, 830, d), lerp(560, 1090, d), 0.86, t, { joy: d < 0.2 ? 1 : 0, o: { lid: 0.6 * d, look: [-0.5, 0] } });
    [[180, 560, 0.8], [560, 520, 0.6]].forEach(([x, y, s], i) => cloud(x + 14 * Math.sin(t * 0.6 + i * 2), y, s, mix("#EAF8FE", "#F2A08A", d))); g.save(); g.globalAlpha *= 0.55; town(mix("#1C78B5", "#6B2A78", d), FL, 12, 9); g.restore();
    // the building under the roof
    const b = mix("#0F7480", "#3A1F6B", d); rect(-20, FL + 84, W + 40, H, mix(b, C.ink, 0.35)); for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { const x = 40 + i * 212, y = 1274 + j * 176, on = d > 0.25 + 0.1 * ((i * 3 + j) % 5); rect(x, y, 152, 124, on ? "#FFD86B" : mix(b, C.ink, 0.12), 14); }
    [0, 1, 2, 3, 4].forEach((i) => [0, 1, 2, 3].forEach((j) => { if ((i + j) % 2) { const x = 116 + i * 212, y = 1274 + j * 176; at2(x, y, () => face(30, 52, 17, 88, t, d > 0.5 ? C.yelS : b, { sd: i + j, o: { look: [0, -1], lid: 0.4 * d } })); } }));
    rect(-20, FL, W + 40, 84, mix("#3FB58A", "#5B4A9E", d)); rect(-20, FL, W + 40, 9, "rgba(255,255,255,.3)");
    const s = 1 - d, bt = (i) => Math.abs(Math.sin((t - Z.roof[0]) * 6.3 + i)) * s; [90, 990].forEach((x) => { rect(x - 9, 560, 18, FL - 540, "#CFC9EE", 8); rect(x - 60, 556, 120, 16, "#FFFDF6", 8); }); g.beginPath(); g.moveTo(90, 566); g.quadraticCurveTo(540, 616, 990, 566); g.lineWidth = 7; g.strokeStyle = "#FFFDF6"; g.stroke(); const ry = (x) => 566 + 50 * (1 - ((x - 540) / 450) ** 2) * 0.5;
    [["shirt", 214, 0.92, { sl: 0.9 * bt(0) }], ["sock", 366, 1.1, { c: BLU }], ["duvet", 738, 0.86, {}], ["sock", 906, 1.1, {}]].forEach(([k, x, z, p], i) => hang(k, x, ry(x), z, t, { sd: i, r: 0.24 * s * Math.sin((t - Z.roof[0]) * 6.3 + i), joy: d < 0.3 ? 1 : 0, mouth: d > 0.5 ? -1 : 1, o: { look: d > 0.3 ? [0.8, 0.5] : [0, 0], lid: 0.45 * d }, ...p }));
    rect(126, 838, 12, 176, "#B97A35", 5); tag("DRYING AREA", 190, 872, 40, "#1E7A5E", C.cream, { r: -0.04 });
    const hot = d < 0.3, x0 = 540; item("towel", x0, GY, 1.12, t, { air: 60 * bt(0.4), r: 0.13 * s * Math.sin((t - Z.roof[0]) * 6.3), ring: 0, sg: hot ? 0 : pr(t, BUT5 + 0.1, 0.2, E.back), aL: hot ? [-140, -230 + 70 * bt(0.8)] : [-112, -60], aR: hot ? [140, -160 - 70 * bt(0.8)] : [112, -60], o: { look: hot ? [0, 0] : [1, -0.1], shock: hot ? 0 : 0.7 }, open: hot ? 0.7 : 0.3, mouth: hot ? 1 : -1, sd: 0.2 });
    // time to go home
    const k = pr(t, BUT5 - 0.05, 0.4, E.back); if (k > 0) { const gx = lerp(1300, 860, k); guard(gx, GY, 1.34, -1, { t, look: [0.7, 0], open: 0.6 * Math.abs(Math.sin(t * 8)), w: 1.2 }); at2(gx - 138, GY - 148, () => { [-1, 1].forEach((q) => circ(q * 40, -62, 22, C.coralS)); circ(0, 0, 70, C.coral); circ(0, 0, 56, "#FFFDF6"); line([[0, 0], [0, -38]], C.ink, 9); at2(0, 0, () => line([[0, 0], [30, 0]], C.ink, 9), { r: (t - BUT5) * 9 }); circ(0, 0, 7, C.ink); }, { r: 0.22 * Math.sin(t * 38) * hit(t, NEV - 0.1, 1.4), s: 1 }); }
  }

  // ---------- 6. the gate ----------
  const TWO = at("vo06", 0), PERM = at("vo06", 1), WRI = at("vo06", 3), BEF = at("vo06", 5), NOT6 = at("vo06", 6), AFT = at("vo06", 7);
  const letter = (x, y, s, r, ok) => at2(x, y, () => { rect(-62, -78, 130, 164, "rgba(16,8,48,.3)", 10); rect(-66, -84, 130, 164, "#FFFDF6", 10); rect(-48, -64, 62, 13, C.coral, 6); [-36, -14, 8].forEach((q, i) => rect(-48, q, [92, 92, 60][i], 10, "#CFC9EE", 5)); if (ok) at2(4, 40, () => { box(-52, -26, 104, 52, 10); g.lineWidth = 8; g.strokeStyle = C.mintS; g.stroke(); text("YES", 0, 14, 40, C.mintS); }, { r: -0.16, s: ok }); }, { s, r });
  function gate(t) {
    back(ROSE); under(ROSE[2], t); clip(() => box(782, 500, 320, FL - 490), () => { rect(782, 500, 320, FL - 490, DAY[1]); halo(1040, 700, [330, 220], ["#8FDCF7", "#B9ECFB"]); cloud(1010, 690, 0.6); }); rect(770, 500, 24, FL - 490, "#FFFDF6"); floor(mix(ROSE[2], ROSE[1], 0.25)); tag("OUT", 912, 552, 50, LEAF[0], "#FFF", {});
    const st = pr(t, BEF - 0.14, 0.12, E.in), yes = t > BEF ? 1 : 0, hs = hit(t, BEF, 0.4), open = pr(t, BEF + 0.12, 0.3, E.back), give = pr(t, WRI - 0.16, 0.34, E.io), back1 = pr(t, BEF + 0.16, 0.36, E.io), no = t > AFT - 0.06;
    // booth
    rect(352, 560, 270, FL - 550, "#2E1B66", 18); rect(372, 596, 230, 210, "#9BD8F5", 12); clip(() => box(372, 596, 230, 210, 12), () => { guard(530, 850, 1.16, no || t > NOT6 - 0.1 ? 1 : -1, { t, legs: false, look: [no ? 1 : 0.6, no ? 0 : 0.6], open: no ? 0.8 : hs > 0.2 ? 0.4 : 0.1, w: 1.7 }); }); poly([[372, 596], [470, 596], [410, 806], [372, 806]], "rgba(255,255,255,.18)"); rect(336, 806, 302, 34, "#FFFDF6", 12); tag("MANAGEMENT", 487, 578, 32, C.navyL, C.cream); [0, 1].forEach((i) => rect(382 + i * 112, 862, 98, 128, PLUM[0], 12));
    // barrier
    rect(664, 860, 40, FL - 850, "#CFC9EE", 10); at2(684, 884, () => { for (let i = 0; i < 6; i++) rect(-14 + i * 56, -14, 57, 28, i % 2 ? "#FFFDF6" : "#E8364F", i === 5 ? 12 : 0); circ(0, 0, 24, C.navy); circ(0, 0, 10, C.yel); }, { r: -1.25 * open * (1 - pr(t, NOT6 - 0.02, 0.2, E.in)) + 0.03 * Math.sin(t * 40) * hit(t, NOT6 + 0.18, 0.4) });
    // the blue one is already out
    item("towel", 960, GY, 0.98, t, { c: BLU, f: -1, sd: 1.4, legs: 1, shoes: C.coral, sg: no ? pr(t, AFT - 0.06, 0.12) : 0, aL: [-104, -40], aR: t > NOT6 - 0.12 ? [140, -210 + 16 * Math.sin(t * 16)] : [106, -40], o: { look: [1, 0], shock: no ? 0.9 : 0 }, open: no ? 0.7 : 0, mouth: no ? -1 : 1 }); if (t > NOT6 - 0.12) letter(960 - 0.98 * 150, GY - 0.98 * 266 + 16 * Math.sin(t * 16), 0.6, -0.16, 0); if (no) badge(800, 700, 58, 0, pr(t, AFT - 0.06, 0.22, E.back));
    // ours asks first
    const tx = 168, hp = back1 >= 1 ? Math.abs(Math.sin((t - BEF - 0.52) * 7)) * 34 : 0; item("towel", tx, GY, 1.1, t, { air: hp, walk: t < Z.gate[0] + 0.3 ? 1 : 0, aL: back1 > 0.5 ? [-124, -210] : [-112, -46], aR: give < 1 ? [128, -170] : back1 > 0 ? [132, -190] : [112, -60], o: { look: [0.8, -0.4] }, joy: yes && t < NOT6 - 0.05 ? 1 : 0, mouth: 1, open: 0 }); const u = give - back1; letter(lerp(tx + 168, 420, u), lerp(GY - 246 - hp, 792, u) - 60 * Math.sin(u * Math.PI), lerp(1, 0.8, u), 0.08 - 0.1 * u, yes ? 1 + 0.5 * hs : 0);
    if (t > BEF - 0.4 && t < BEF + 0.3) { const q = st * (1 - pr(t, BEF + 0.06, 0.2)); at2(424, lerp(704, 752, q), () => { rect(-44, -6, 88, 42, "#8E2340", 8); rect(-12, -70, 24, 70, "#E9B872", 10); circ(0, -78, 22, "#E9B872"); }, { r: 0.05, s: pr(t, BEF - 0.4, 0.14, E.back) * (1 - pr(t, BEF + 0.1, 0.14, E.in)) }); } burst(424, 812, 90, t, BEF, C.yelL);
  }

  // ---------- 7. the question ----------
  const ASK = at("vo07", 3), QST = at("vo07", 5), WHERE = at("vo07", 7), WASH = at("vo07", 10), GO = at("vo07", 11);
  function show(t) {
    back(PLUM); under(PLUM[2], t); rect(560, 520, 420, 330, "#FFFDF6", 18); clip(() => box(578, 538, 384, 294, 8), () => { rect(560, 520, 420, 330, DAY[1]); circ(900, 590, 40, C.yel); town("#4FA7D8", 834, 13, 3); }); rect(766, 538, 10, 294, "#FFFDF6"); floor(mix(PLUM[2], PLUM[1], 0.3)); ell(540, GY + 6, 430, 26, "rgba(255,201,232,.4)");
    line([[300, 470], [300, 548]], "#CFC9EE", 6); poly([[232, 610], [368, 610], [330, 546], [270, 546]], C.yel); glow(300, 640, 150, "#FFE08A", 0.45); rect(66, FL - 96, 84, 100, C.coral, 14); [-0.5, -0.1, 0.35].forEach((r, i) => at2(108, FL - 90, () => ell(0, -78, 24, 82, i === 1 ? "#3FB58A" : "#22B08C"), { r: r + 0.03 * Math.sin(t * 2 + i) })); tag("SHOW UNIT", 770, 512, 34, C.coral, "#FFF", { r: 0.02 }); [[620, 940], [430, 700], [930, 900]].forEach(([x, y], i) => { const k = Math.max(0, Math.sin(t * 3 + i * 2)); at2(x, y, () => poly([[0, -26], [6, -6], [26, 0], [6, 6], [0, 26], [-6, 6], [-26, 0], [-6, -6]], "rgba(255,255,255,.8)"), { s: k }); });
    const up = pr(t, WHERE - 0.12, 0.3, E.back), inn = pr(t, Z.show[0] + 0.1, 0.7, E.out), hx = lerp(-200, 196, inn), jm = t > ASK ? 22 * Math.sin(clamp((t - ASK) / 0.3) * Math.PI) : 0, bx = hx + 262, by = GY - 6 - 66 * up - jm;
    bird("hornbill", hx, GY, { t, s: 1.72, air: jm, look: [t > WHERE && t < WHERE + 0.7 ? 0 : 0.8, 0], open: (t > ASK - 0.05 && t < ASK + 1.2) || (t > WHERE && t < GO + 0.3) ? 0.7 * Math.abs(Math.sin(t * 10)) : 0.05, w: 0.5 - 0.5 * up, walk: 1 });
    // the basket and everyone in it
    const pop = pr(t, WHERE + 0.02, 0.3, E.back), lk = [Math.sin((t - WHERE) * 5), -0.2]; clip(() => { g.beginPath(); g.rect(-100, 0, W + 200, by - 124); }, () => { [["towel", -66, 0.84, {}], ["shirt", 70, 0.8, {}]].forEach(([k, q, s, p], i) => at2(bx + q, by - 104 * pop + (1 - pop) * 96 - 10 * pop * Math.abs(Math.sin(t * 6 + i)), () => DRAW[k](t, { sd: i, o: { look: pop > 0.5 ? lk : [0, 0], shock: pop > 0.5 ? 0.3 : 0 }, mouth: -1, ...p }), { s: s, r: (i ? 0.14 : -0.1) * pop })); at2(bx + 2, by - 72 * pop + (1 - pop) * 30, () => DRAW.sock(t, { sd: 2, c: BLU, o: { look: lk }, mouth: -1 }), { s: 0.86 }); }); basket(bx, by, 1.05, 0.03 * Math.sin(t * 4));
    [0, 1, 2, 3].forEach((i) => { const k = mod(t * 1.6 + i * 0.27, 1); drop(bx - 80 + i * 52, by + 14 + (GY - by + 6) * k, 0.8 * (1 - 0.5 * k)); }); ell(bx, GY + 14, 150 * pr(t, Z.show[0] + 0.5, 2.5), 13 * pr(t, Z.show[0] + 0.5, 2.5), "rgba(124,200,255,.7)");
    // the agent did not expect that one
    const sw = t > WHERE + 0.1; bird("king", 830, GY, { t, s: 1.95, f: -1, look: sw ? [Math.sin((t - WHERE) * 8), 0.2] : [0.7, -0.1], shock: sw ? 0.7 : 0, open: 0, w: t < ASK ? -0.7 + 0.3 * Math.sin(t * 9) : 1.6 }); at2(812, GY - 104, () => { poly([[-10, 0], [10, 0], [16, 58], [0, 74], [-16, 58]], C.coral); poly([[-12, -12], [12, -12], [8, 4], [-8, 4]], C.coralS); }, { r: 0.06 }); if (sw) [0, 1].forEach((i) => { const k = mod((t - WHERE) * 1.4 + i * 0.5, 1); drop(876 + 30 * k + i * 16, GY - 236 - 40 * Math.sin(k * Math.PI) + 60 * k, 1 - k * 0.6); });
    const q1 = pr(t, QST - 0.1, 0.3, E.back) * (1 - pr(t, WHERE - 0.1, 0.15)); if (q1 > 0) at2(530, 660 - 10 * Math.sin(t * 5), () => { g.beginPath(); g.ellipse(0, 0, 74, 66, 0, 0, TAU); fill("#FFFDF6"); poly([[-50, 36], [-20, 60], [-84, 84]], "#FFFDF6"); text("1 ?", 0, 24, 68, C.coral); }, { s: q1 });
  }

  // ---------- the call to action (senanghomes, as a button) and the titles ----------
  function button(t) {
    const f = at("vo08", 0), n = at("vo08", 1), m = at("vo08", 2), tap = fin("vo08") + 0.04, gone = 1 - pr(t, F - 0.52, 0.2, E.in), k = pr(t, f - 0.05, 0.4, E.back) * gone, p1 = hit(t, tap, 0.35); if (k <= 0) return;
    at2(540, 331, () => { rect(-352, -62, 704, 142, "#8E2340", 44); at2(0, 12 * p1, () => { rect(-352, -74, 704, 138, C.coral, 44); rect(-328, -65, 656, 18, "rgba(255,255,255,.22)", 9); text("Follow senanghomes", 0, 20, 66, "#FFF", { sh: C.coralS }); }); }, { s: 0.88 * k * (1 + 0.04 * hit(t, n, 0.4)) });
    const q = pr(t, m - 0.05, 0.35, E.back) * gone; if (q > 0) at2(540, 426, () => text("for more information like this", 0, 12, 42, C.cream, { sh: C.ink }), { s: q });
  }
  function heads(t) {
    const fit = (s, z) => { g.font = `800 ${z}px Outfit`; return Math.min(z, (z * 800) / g.measureText(s).width); }, one = (a, b, s, size, c, sub, sc, { ss = 50, sa = a } = {}) => { if (b < 90) b -= 0.05; if (t < a - 0.05 || t >= b) return; size = fit(s, size); if (sub) ss = fit(sub, ss); const k = a <= 0 ? 1 : pr(t, a - 0.05, 0.3, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in), u = a <= 0 ? 1 : pr(t, sa - 0.05, 0.3, E.back); at2(512, 322, () => text(s, 0, 28, size, c, { sh: C.ink }), { s: k * o }); if (sub && u > 0) at2(512, 446, () => text(sub, 0, 14, ss, sc, { sh: C.ink }), { s: u * o }); };
    const w = (v, i) => at(v, i) - 0.02, A = C.cream, Y = C.yel, R = "#FFC2BD", M = "#A6F7DC"; const T1 = ["YOUR TOWEL IS", 104, A, "NOT ALLOWED OUT", Y, { ss: 110 }];
    if (t > F - 0.38) return one(F - 0.33, 99, ...T1);
    one(0, w("vo02", 0) - 0.02, ...T1);
    one(w("vo02", 0), Z.line[0] + 0.1, "AND YES, THE RULES", 100, A, "REALLY NAME IT", Y, { ss: 108, sa: w("vo02", 4) }); ["WASHING", "TOWEL", "BEDDING", "CLOTHING"].forEach((s, i) => one(w("vo02", 7 + i), i < 3 ? w("vo02", 8 + i) - 0.02 : Z.edge[0] + 0.12, s, 112, Y));
    one(w("vo03", 0), w("vo03", 5) - 0.02, "OVER THE RAILING?", 100, A, "NOT ALLOWED", R, { ss: 112, sa: w("vo03", 3) }); one(w("vo03", 5), w("vo03", 11) - 0.02, "OUT ON A POLE?", 104, A, "NOT ALLOWED", R, { ss: 112, sa: w("vo03", 9) }); one(w("vo03", 11), w("vo04", 0) - 0.02, "YOUR BUILDING CAN", 100, A, "EVEN SET A FINE", Y, { ss: 106, sa: w("vo03", 14) });
    one(w("vo04", 0), w("vo04", 7) - 0.02, "INSIDE YOUR BALCONY?", 100, A, "THIS RULE SAYS OK", M, { ss: 100, sa: w("vo04", 3) }); one(w("vo04", 7), Z.doors[0] + 0.12, "BUT YOUR BUILDING", 100, A, "CAN ADD ITS OWN", Y, { ss: 106, sa: w("vo04", 10) });
    one(w("vo05", 0), w("vo05", 7) - 0.04, "HOW DOES A TOWEL", 100, A, "GET OUT?", Y, { ss: 116, sa: w("vo05", 5) }); one(w("vo05", 7), w("vo05", 14) - 0.02, "1. A DRYING AREA", 104, Y, "MADE FOR IT", A, { ss: 104, sa: w("vo05", 11) }); one(w("vo05", 14), Z.gate[0] + 0.12, "BUT NOT", 104, A, "FOREVER", Y, { ss: 116, sa: w("vo05", 16) });
    one(w("vo06", 0), w("vo06", 4) - 0.02, "2. PERMISSION", 108, Y, "IN WRITING", A, { ss: 110, sa: w("vo06", 2) }); one(w("vo06", 4), Z.show[0] + 0.12, "BEFORE", 108, M, "NOT AFTER", R, { ss: 110, sa: w("vo06", 6) });
    one(w("vo07", 0), w("vo07", 7) - 0.02, "BUYING A CONDO?", 104, A, "ASK ONE QUESTION", Y, { ss: 104, sa: w("vo07", 3) }); one(w("vo07", 7), Z.home[0] + 0.12, "WHERE DOES", 104, A, "THE WASHING GO?", Y, { ss: 108, sa: w("vo07", 9) });
  }
  const NOTES = [
    [0.25, Z.line[0], ["Strata by-laws 2015, by-law 15.", "Strata homes in Peninsular Malaysia."]],
    [Z.line[0] + 0.4, Z.edge[0], ["By-law 15: anything you hang on your home", "\u201cin such a way as to protrude outside\u201d it."]],
    [Z.edge[0] + 0.45, at("vo04", 0) - 0.15, ["By-law 15. Section 70(2)(i): a building can make", "its own by-law on fines."]],
    [at("vo04", 0) + 0.15, Z.doors[0], ["Section 70(2): a building can make more by-laws.", "Ask the management for a copy."]],
    [Z.roof[0] + 0.45, Z.gate[0], ["By-law 15: \u201careas designated for such purpose\u201d,", "\u201conly for a reasonable period\u201d."]],
    [Z.gate[0] + 0.45, Z.show[0], ["By-law 15: \u201cprior written approval\u201d", "from the management."]],
    [Z.show[0] + 0.45, Z.home[0], ["Look for the drying area, and ask to see", "the building\u2019s own by-laws."]],
  ];
  function note(t) { NOTES.forEach(([a, b, ls]) => { if (t < a || t > b + 0.1) return; g.save(); g.globalAlpha *= pr(t, a, 0.25) * (1 - pr(t, b, 0.1)); rect(180, 1174, 720, 20 + ls.length * 32, "rgba(20,10,56,.72)", 16); ls.forEach((s, i) => text(s, 540, 1207 + i * 32, 27, C.cream, { sh: "rgba(10,2,40,.75)", d: 2 })); g.restore(); }); }

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  // through door 1: the door grows until its opening is the whole screen
  const enter = (a, b, k) => { const z = lerp(1, 5.35, k * k), cx = lerp(DX, 540, k), cy = lerp(FL - DH / 2, 960, k), w = (DW - 10) * z, h = DH * z; at2(cx, cy, () => { g.translate(-DX, -(FL - DH / 2)); a(); }, { s: z }); clip(() => box(cx - w / 2, cy - h / 2, w, h), () => at2(cx, cy, () => { g.translate(-540, -960); b(); }, { s: lerp(0.32, 1, k) })); };
  const SEQ = [["book", [1, 0], bookS], ["line", [0, -1], lineUp], ["edge", [1, 0], edge], ["doors", [-1, 0], doors], ["roof", enter, roof], ["gate", [1, 0], gate], ["show", [1, 0], show], ["home", [-1, 0], (t) => out1(t - F)]];
  function world(t) {
    if (t < Z.book[0]) return out1(t);
    let i = SEQ.length - 1; while (t < Z[SEQ[i][0]][0]) i--;
    const [n, d, fn] = SEQ[i], a = () => (i ? SEQ[i - 1][2](t) : out1(t)), b = () => fn(t), k = pr(t, ...Z[n], E.io); if (!inside(t, Z[n])) b(); else if (d === enter) enter(a, b, k); else push(a, b, k, ...d);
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
