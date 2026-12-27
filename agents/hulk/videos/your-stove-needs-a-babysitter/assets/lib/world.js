// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best and the reels after it.
// A stove is a toddler with fire: home alone -> a rattle and a hiccup -> the by-law on the fridge and a sitter who stays -> the day-care outing -> the red team: no doorstop, no car wash, no hat -> meet them at the viewing -> somebody is only gone for five minutes, loops.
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
  const F = Q.film, FL = 1010, GY = FL + 44;
  const cut = (v, i = 0, d = 0.42, l = 0.44) => [at(v, i) - d, l];
  const Z = { toddler: cut("vo02"), rule: cut("vo03"), walk: cut("vo04"), team: cut("vo05"), stop: cut("vo05", 7, 0.34, 0.38), car: cut("vo05", 13, 0.3, 0.36), hat: cut("vo05", 20, 0.3, 0.36), view: cut("vo06"), home: cut("vo07") };
  // ---------- things ----------
  const WET = "#7FD8FF";
  const blinkAt = (t, sd) => { const c = mod(t + sd, 2.9); return c < 0.14 ? Math.sin((c / 0.14) * Math.PI) : 0; };
  const burst = (x, y, r, t, t0, c = "#FFFBE6", n = 10) => { const k = (t - t0) / 0.32; if (k < 0 || k > 1) return; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 0.2, p = r * (0.75 + 0.6 * E.out(k)), q = r * (0.75 + 1.05 * E.out(k)); line([[x + Math.cos(a) * p, y + Math.sin(a) * p], [x + Math.cos(a) * q, y + Math.sin(a) * q]], c, 13 * (1 - k)); } };
  const drop = (x, y, s, c = WET) => at2(x, y, () => { g.beginPath(); g.moveTo(0, -18); g.quadraticCurveTo(16, 4, 0, 14); g.quadraticCurveTo(-16, 4, 0, -18); fill(c); }, { s });
  const badge = (x, y, r, ok, s = 1) => at2(x, y, () => { circ(0, 5, r, "rgba(16,8,48,.35)"); circ(0, 0, r, ok ? C.mint : C.coral); ok ? line([[-r * 0.42, 0], [-r * 0.1, r * 0.34], [r * 0.46, -r * 0.34]], "#FFF", r * 0.24) : [1, -1].forEach((q) => line([[-r * 0.34, -r * 0.34 * q], [r * 0.34, r * 0.34 * q]], "#FFF", r * 0.24)); }, { s });
  const smile = (x, y, r, m, w = 6) => { g.beginPath(); m > 0 ? g.arc(x, y - r * 0.6, r, 0.3, Math.PI - 0.3) : g.arc(x, y + r * 0.9, r, Math.PI + 0.35, TAU - 0.35); g.lineWidth = w; g.strokeStyle = C.ink; g.lineCap = "round"; g.stroke(); };
  const face = (dx, y, r, my, t, body, { o = {}, open = 0, mouth = 1, joy = 0, sd = 0 }) => {
    const e = { look: [0, 0], shock: 0, lid: 0.05, ...o }; e.blink = e.shock > 0.3 ? 0 : blinkAt(t, sd);
    [-dx, dx].forEach((x) => { if (joy) { g.beginPath(); g.arc(x, y + r * 0.35, r * 0.72, Math.PI + 0.2, TAU - 0.2); g.lineWidth = r * 0.34; g.strokeStyle = C.ink; g.lineCap = "round"; g.stroke(); } else eye(x, y, r, e, body); });
    if (open > 0.05) { const w = r * (0.5 + 0.5 * open), h = r * (0.2 + 0.75 * open); ell(0, my, w, h, "#6E1B38"); clip(() => { g.beginPath(); g.ellipse(0, my, w, h, 0, 0, TAU); }, () => ell(0, my + h * 0.7, w * 0.8, h * 0.6, "#FF8A7D")); } else smile(0, my, r * 0.62, mouth, r * 0.24);
  };
  const limb = (a, b, bx, by, c, w) => { g.beginPath(); g.moveTo(...a); g.quadraticCurveTo((a[0] + b[0]) / 2 + bx, (a[1] + b[1]) / 2 + by, ...b); g.strokeStyle = c; g.lineWidth = w; g.lineCap = "round"; g.stroke(); };
  const beat = (t, d = 0.5) => Math.exp(-mod(t, d) / 0.12);
  const star = (x, y, R, c, r = 0, q = 0.48) => at2(x, y, () => { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, k = i % 2 ? R * q : R; p.push([Math.cos(a) * k, Math.sin(a) * k]); } poly(p, c); g.strokeStyle = c; g.lineWidth = R * 0.16; g.lineJoin = "round"; g.stroke(); }, { r });
  const spark = (x, y, r, c = "#FFFBE6") => { if (r <= 0) return; g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, q = i % 2 ? r * 0.26 : r; i ? g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) : g.moveTo(x + q, y); } g.closePath(); fill(c); };
  const NC = [C.yel, C.mint, "#FFF6E3", "#7FD8FF", "#FF9CC8"];
  const poof = (x, y, r, t, t0) => { const k = (t - t0) / 0.5; if (k < 0 || k > 1) return; circ(x, y, r * 0.95 * (1 - k * k), "#FFF6E3"); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU, q = r * E.out(k) * 0.85; circ(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.8, r * 0.5 * (1 - k), "#FFF6E3"); } for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.4; spark(x + Math.cos(a) * r * 1.5 * E.out(k), y + Math.sin(a) * r * 1.3 * E.out(k), 26 * (1 - k), C.yelL); } };
  const shutEyes = (dx, y, r) => [-dx, dx].forEach((x) => { g.beginPath(); g.arc(x, y - r * 0.2, r * 0.8, 0.25, Math.PI - 0.25); g.lineWidth = r * 0.34; g.strokeStyle = C.ink; g.lineCap = "round"; g.stroke(); });
  const mood = (dx, y, r, my, t, body, p) => { if (p.zz) { shutEyes(dx, y, r); ell(0, my, r * 0.26, r * (0.24 + 0.1 * Math.sin(t * 3 + (p.sd || 0))), "#6E1B38"); } else face(dx, y, r, my, t, body, p); };
  const heart = (x, y, s, c, r = 0) => at2(x, y, () => { g.beginPath(); g.moveTo(0, 32); g.bezierCurveTo(-54, -4, -32, -44, 0, -16); g.bezierCurveTo(32, -44, 54, -4, 0, 32); fill(c); }, { s, r });
  const FIRE = ["#FF7A1A", "#FFC93C", "#FFF3B0"], BLUE = ["#3F8CFF", "#7FD8FF", "#E6FAFF"], DEEP = "#3A1028", RED = "#F0384B", REDS = "#B81F3C";
  const flame = (x, y, h, t, { w = h * 0.42, sd = 0, c = FIRE } = {}) => { if (h < 3) return; c.forEach((col, i) => { const k = [1, 0.66, 0.36][i], hh = h * k * (1 + 0.1 * Math.sin(t * 17 + sd * 3 + i)), ww = w * k, sx = Math.sin(t * 11 + sd + i * 0.6) * h * 0.09; g.beginPath(); g.moveTo(x - ww, y); g.bezierCurveTo(x - ww * 1.3, y - hh * 0.5, x + sx - ww * 0.1, y - hh * 0.55, x + sx, y - hh); g.bezierCurveTo(x + sx + ww * 0.25, y - hh * 0.6, x + ww * 1.3, y - hh * 0.5, x + ww, y); g.quadraticCurveTo(x, y + ww * 0.5, x - ww, y); fill(col); }); };
  const eyes = (dx, y, r, t, body, { o = {}, joy = 0, zz = 0, sd = 0 }) => { if (zz) return shutEyes(dx, y, r); const e = { look: [0, 0], shock: 0, lid: 0, ...o }; e.blink = e.shock > 0.3 ? 0 : blinkAt(t, sd); [-dx, dx].forEach((x) => { if (joy) { g.beginPath(); g.arc(x, y + r * 0.35, r * 0.72, Math.PI + 0.2, TAU - 0.2); g.lineWidth = r * 0.34; g.strokeStyle = C.ink; g.lineCap = "round"; g.stroke(); } else eye(x, y, r, e, body); }); };
  const steps = (t, sp, x, c, w = 20, h = 46) => [-1, 1].forEach((q) => { const u = sp ? Math.max(0, Math.sin(t * sp + (q > 0 ? Math.PI : 0))) * 20 : 0; line([[q * x, -h], [q * x, -14 - u]], c, w); ell(q * x + 7, -8 - u, 31, 14, C.cream); });
  const smoke = (x, y, t, n = 4, h = 200, c = "rgba(230,226,255,.75)", s = 1) => { for (let i = 0; i < n; i++) { const q = mod(t * 0.7 + i / n, 1); circ(x + Math.sin(q * 7 + i * 2) * 22 * s, y - q * h, (12 + 26 * q) * s * Math.min(1, (1 - q) * 3), c); } };
  const note = (x, y, s, c) => at2(x, y, () => { ell(-14, 24, 17, 12, c, -0.3); line([[1, 20], [1, -34], [26, -24]], c, 9); }, { s });

  // ---------- the stove: a toddler with fire for hair, an oven for a mouth and oven mitts for hands ----------
  function stove(x, y, t, o = {}) {
    const p = { s: 1, hair: 90, hot: 0, open: 0, mouth: 1, joy: 0, zz: 0, o: {}, l: [-168, -92], a: [168, -92], halo: 0, bonnet: 0, dummy: 0, r: 0, sx: 1, sy: 1, walk: 0, air: 0, red: 0, knob: 0, top: null, ...o };
    const M = mix("#43D3B9", "#FF7A55", p.red), MS = mix("#1F9E8D", "#C93A3A", p.red), c = p.hot > 0.5 ? FIRE : BLUE;
    ell(x, y + 2, 132 * p.s * (1 - p.air / 500), 13 * p.s, "rgba(20,10,60,.3)");
    at2(x, y - p.air * p.s, () => {
      steps(t, p.walk, 56, MS);
      flame(-62, -284, p.hair, t, { sd: 1, c }); flame(62, -284, p.hair * 0.94, t, { sd: 4, c }); if (p.hot > 0.5) flame(0, -284, p.hair * 1.25, t, { sd: 7, c });
      rect(-118, -258, 236, 222, MS, 30); rect(-118, -258, 212, 222, M, 30); rect(-132, -276, 264, 32, C.creamS, 12); rect(-132, -276, 264, 23, C.cream, 11); [-62, 62].forEach((q) => rect(q - 45, -288, 90, 13, C.ink, 6));
      if (p.top) p.top();
      [-1, 1].forEach((q) => at2(q * 94, -150, () => { circ(0, 0, 15, "#FF9CC8"); line([[0, -3], [0, -11]], C.ink, 5); }, { r: p.knob * q }));
      eyes(45, -196, 31, t, MS, { ...p, sd: 0.4 });
      if (p.open > 0.05) { const h = 14 + 92 * p.open; clip(() => box(-80, -152, 160, h, 20), () => { rect(-90, -160, 180, 130, DEEP); flame(-30, -152 + h + 16, h * 0.75, t, { sd: 2, w: 34 }); flame(28, -152 + h + 16, h * 0.62, t, { sd: 5, w: 32 }); [-54, -18, 18, 54].forEach((q) => rect(q - 13, -154, 26, 15, C.cream, 5)); }); }
      else { rect(-78, -106, 156, 54, MS, 16); rect(-68, -98, 136, 38, DEEP, 12); glow(0, -78, 60, "#FF9F1C", 0.5 + 0.2 * Math.sin(t * 5)); line([[-52, -116], [52, -116]], C.cream, 9); if (!p.dummy) smile(0, -140, 23, p.mouth, 8); }
      if (p.dummy > 0) at2(0, -138, () => { circ(0, 0, 34, C.yel); circ(0, 0, 21, "#FF9CC8"); g.beginPath(); g.arc(0, 20, 18, 0, TAU); g.lineWidth = 7; g.strokeStyle = C.yelS; g.stroke(); }, { s: p.dummy });
      if (p.bonnet > 0) at2(0, -262, () => { g.beginPath(); g.ellipse(0, 0, 126, 84, 0, Math.PI, TAU); g.closePath(); fill("#FF9CC8"); [-70, 0, 70].forEach((q) => circ(q, -36 + Math.abs(q) * 0.25, 9, C.cream)); for (let i = 0; i <= 8; i++) { const a = Math.PI + (i / 8) * Math.PI; circ(Math.cos(a) * 134, Math.sin(a) * 26 + 6, 21, C.cream); } }, { s: p.bonnet });
      [[p.l, -1], [p.a, 1]].forEach(([h, q]) => { limb([q * 112, -160], h, q * 26, 22, MS, 19); at2(h[0], h[1], () => { ell(0, 0, 27, 31, C.coral); ell(-q * 24, 6, 11, 16, C.coral, q * 0.5); rect(-22, 17, 44, 13, C.cream, 6); }, { r: h[1] < -200 ? Math.PI : 0 }); });
      if (p.halo > 0) at2(0, -350 + 7 * Math.sin(t * 4), () => { g.beginPath(); g.ellipse(0, 0, 84, 21, 0, 0, TAU); g.lineWidth = 15; g.strokeStyle = C.yelS; g.stroke(); g.lineWidth = 8; g.strokeStyle = "#FFF3B0"; g.stroke(); }, { s: p.halo });
    }, { sx: p.s * p.sx, sy: p.s * p.sy, r: p.r });
  }
  const pot = (t, { r = 0, lid = 0, open = 0, c = "#FF9F1C" } = {}) => at2(0, -290, () => { rect(-66, -78, 132, 78, mix(c, C.ink, 0.25), [6, 6, 24, 24]); rect(-66, -78, 116, 78, c, [6, 6, 24, 24]); [-1, 1].forEach((q) => rect(q > 0 ? 62 : -86, -58, 24, 14, C.ink, 7)); if (open) { ell(0, -78, 66, 10, mix(c, C.ink, 0.45)); ell(0, -76, 56, 7, "#FFE08A"); } else at2(0, -80 - lid, () => { rect(-74, -13, 148, 17, C.cream, 8); circ(0, -20, 11, C.ink); }, { r: lid * 0.006 }); }, { r });

  // ---------- fifteen pieces of kitchenware under every scene: they watch, sleep, jump ----------
  const WARE = [
    (c) => { g.beginPath(); g.arc(52, -50, 24, -1.5, 1.6); g.lineWidth = 13; g.strokeStyle = mix(c, C.ink, 0.3); g.stroke(); rect(-46, -100, 98, 100, mix(c, C.ink, 0.25), 16); rect(-46, -100, 86, 100, c, 16); },
    (c) => { rect(-44, -104, 90, 104, mix(c, C.ink, 0.25), 20); rect(-44, -104, 78, 104, c, 20); rect(-50, -122, 100, 26, C.cream, 9); },
    (c) => { poly([[-34, -112], [34, -112], [50, 0], [-50, 0]], mix(c, C.ink, 0.25)); poly([[-34, -112], [24, -112], [38, 0], [-50, 0]], c); g.beginPath(); g.arc(0, -110, 34, Math.PI, 0); fill("#CFC9EE"); [-14, 0, 14].forEach((q) => circ(q, -126, 4, C.ink)); },
    (c) => { rect(-60, -84, 120, 84, mix(c, C.ink, 0.25), [8, 8, 32, 32]); rect(-60, -84, 104, 84, c, [8, 8, 32, 32]); rect(-68, -98, 136, 18, C.cream, 9); circ(0, -106, 11, C.ink); [-1, 1].forEach((q) => rect(q > 0 ? 56 : -78, -66, 22, 13, C.ink, 6)); },
    (c) => { ell(0, -68, 42, 54, C.creamS); ell(-4, -70, 37, 50, C.cream); poly([[-48, -36], [48, -36], [30, 0], [-30, 0]], mix(c, C.ink, 0.15)); rect(-52, -44, 104, 14, c, 7); },
  ], WC = ["#FF8A7D", "#4CE0B3", "#FFC93C", "#7FA8FF", "#FF9CC8"];
  const below = (c, t, { n = 0, hop = 0, joy = 0, zz = 0, look = [0, -1] } = {}) => {
    const b = mix(c, C.ink, 0.62); rect(-20, FL + 84, W + 40, H, b); rect(-20, FL + 84, W + 40, 12, mix(c, C.ink, 0.2));
    for (let j = 0; j < 3; j++) { const y = 1282 + j * 212; rect(27, y, 1026, 194, mix(b, c, 0.5), 22); rect(27, y + 176, 1026, 18, mix(b, C.ink, 0.35), [0, 0, 22, 22]);
      for (let i = 0; i < 5; i++) { const q = j * 5 + i, kind = (i + j * 2) % 5, u = hop * 24 * Math.abs(Math.sin((t * 2 + q * 0.17) * Math.PI)) + n * 11 * Math.abs(Math.sin(t * 15 + q)); ell(130 + i * 205, y + 177, 46, 6, "rgba(20,10,60,.3)"); at2(130 + i * 205, y + 177 - u, () => { WARE[kind](WC[(q * 2 + j) % 5]); mood(18, -60, 14, -31, t, "#6E5AA8", { zz, joy, open: Math.max(n * 0.7, joy ? 0.5 : 0), mouth: n > 0.3 ? -1 : 1, sd: q * 0.7, o: { look: [look[0] + (2 - i) * 0.25, look[1]], shock: n * 0.8 } }); }, { s: 1.08, r: hop * 0.12 * Math.sin(t * TAU + q) }); } }
    if (zz) for (let i = 0; i < 3; i++) { const q = mod(t * 0.45 + i / 3, 1); g.save(); g.globalAlpha *= Math.min(1, 4 * q * (1 - q)); text("z", 300 + i * 260 + 26 * q, 1330 + (i % 3) * 212 - 60 * q, 34 + 20 * q, C.cream); g.restore(); }
  };
  const cap = (x, y, s, f) => at2(x, y, () => { g.beginPath(); g.moveTo(-6, -192); g.quadraticCurveTo(-6, -232, 32, -232); g.quadraticCurveTo(64, -230, 64, -196); g.closePath(); fill(C.navy); rect(-8, -202, 98, 14, C.ink, 7); circ(38, -213, 8, C.yel); }, { sx: s * f, sy: s });
  const guard = (x, y, s, f, o) => { bird("goose", x, y, { s, f, ...o }); if (!o.sq && !o.rot) cap(x, y - (o.air || 0), s, f); };
  const say = (s, x, y, size, k, { tx = 1, bg = "#FFFFFF", fg = "#E8364F" } = {}) => { if (k > 0) at2(x, y, () => { g.font = `800 ${size}px Outfit`; const w = g.measureText(s).width + size * 0.9, h = size * 1.5; poly([[tx * w * 0.24, h * 0.3], [tx * w * 0.44, h * 0.3], [tx * (w * 0.5 + 34), h * 0.5 + 36]], bg); rect(-w / 2, -h / 2 + 8, w, h, "rgba(27,17,71,.3)", h * 0.4); rect(-w / 2, -h / 2, w, h, bg, h * 0.4); text(s, 0, size * 0.35, size, fg); }, { s: k }); };
  const back = ([w, l], y = 760) => { rect(-20, -20, W + 40, FL + 60, w); halo(540, y, [980, 760, 540, 350], [0.12, 0.26, 0.42, 0.58].map((q) => mix(w, l, q))); };
  const floor = (c) => { rect(-20, FL, W + 40, 84, c); rect(-20, FL, W + 40, 9, "rgba(255,255,255,.22)"); for (let i = 0; i < 7; i++) { const x = 60 + i * 160; line([[x, FL + 12], [540 + (x - 540) * 1.1, FL + 82]], "rgba(255,255,255,.08)", 4); } };

  // ---------- 1. home alone: the door shuts, the fire comes out ----------
  const INDI = ["#38268A", "#7D5FE6", "#22155E"], WILD0 = 0.4, ALN = at("vo01", 8) - 0.04;
  const wall = (t, pal, party = 0) => {
    const k = Math.floor(t * 2 + 0.02), p = party ? [["#8E1F6B", "#FF5FA8"], ["#A6400F", "#FFA63D"], ["#14698A", "#3FD0D8"], ["#5B1F9E", "#B56BFF"]][mod(k, 4)] : pal; back(p, 740);
    g.save(); g.globalAlpha *= 0.12; for (let i = 0; i < 9; i++) line([[60 + i * 120, 486], [60 + i * 120, FL]], "#FFF", 3); for (let j = 0; j < 5; j++) line([[-10, 500 + j * 106], [W + 10, 500 + j * 106]], "#FFF", 3); g.restore();
    if (party) for (let i = 0; i < 8; i++) { const a = t * 1.7 + (i * TAU) / 8; g.save(); g.globalAlpha *= 0.13; poly([[440, 640], [440 + Math.cos(a - 0.13) * 1500, 640 + Math.sin(a - 0.13) * 1500], [440 + Math.cos(a + 0.13) * 1500, 640 + Math.sin(a + 0.13) * 1500]], "#FFF"); g.restore(); }
    floor(party ? mix(p[0], C.ink, 0.4) : INDI[2]);
  };
  const splats = [[150, 660, 40, 0.92], [300, 560, 30, 1.42], [690, 600, 36, 1.92], [90, 830, 26, 1.42], [610, 760, 24, 0.92]];
  function alone(t) {
    const wild = t >= WILD0 && t < ALN ? pr(t, WILD0, 0.12, E.back) : 0, got = t >= ALN, b = beat(t), side = Math.floor(t * 2) % 2 ? 1 : -1, rel = t - ALN;
    const d = t < -1.95 ? 0 : t < 0 ? pr(t, -1.95, 0.3) : t < ALN - 0.1 ? 1 - pr(t, 0.02, 0.24, E.in) : pr(t, ALN - 0.08, 0.12);
    const bang = hit(t, 0.26, 0.3), jx = 9 * bang * Math.sin(t * 90);
    g.save(); g.translate(jx, 0); wall(t, INDI, wild);
    // the counter, with a toaster that throws toast on the beat
    rect(-20, 812, 250, 202, "#5B45B8"); rect(-20, 796, 262, 26, C.cream, 8); [0, 1].forEach((i) => { rect(6 + i * 108, 846, 96, 140, "#6E56CC", 12); circ(i ? 128 : 88, 900, 8, C.yel); });
    const tk = t > WILD0 && t < ALN + 0.2 ? mod(t, 0.5) / 0.5 : -1; if (tk >= 0) [0, 1].forEach((i) => at2(86 + i * 44 + (i ? 60 : -30) * tk, 720 - 760 * tk * (1 - tk), () => { rect(-26, -28, 52, 54, "#B8651F", 14); rect(-19, -21, 38, 40, "#FFD08A", 10); }, { r: tk * 7 * (i ? 1 : -1) }));
    rect(48, 722, 130, 78, "#CFC9EE", 24); rect(48, 722, 112, 78, "#EDEAFF", 24); line([[78, 726], [148, 726]], C.ink, 8);
    splats.forEach(([x, y, r, a], i) => { const k = pr(t, a, 0.16, E.back) * (t > 0 ? 1 : 0); if (k <= 0) return; for (let q = 0; q < 7; q++) circ(x + Math.cos(q * 0.9 + i) * r * 0.9 * k, y + Math.sin(q * 0.9 + i) * r * 0.8 * k, r * (0.36 + 0.2 * rnd(q + i * 7)) * k, "#FF7A1A"); circ(x, y, r * k, "#FF7A1A"); circ(x - r * 0.3, y - r * 0.3, r * 0.22 * k, "#FFD08A"); const dl = clamp((t - a - 0.2) * 60, 0, 90); if (dl > 0) { line([[x, y], [x, y + r + dl]], "#FF7A1A", 13); circ(x, y + r + dl, 9, "#FF7A1A"); } });
    // the front door
    rect(774, 540, 250, FL - 540, C.creamS, 10); rect(792, 558, 214, FL - 558, "#170E3E"); if (d > 0) { glow(900, 800, 230, "#FFE08A", 0.5 * d); }
    const walk = t > -1.9 && t < -0.95, hx = t < -2.1 ? 800 : lerp(800, 902, pr(t, -1.95, 0.95, E.io)), away = t > -2.2 && t < -0.85, inn = t > -0.98;
    const horn = () => bird("hornbill", hx, GY - (inn ? 30 : 0) - (walk ? 10 * Math.abs(Math.sin(t * 14)) : 0), { t, s: 1.42, f: away ? 1 : -1, look: got ? [0.9, 0.1] : [0.7, t < -2.4 ? -0.3 : 0.1], shock: got ? 1 : 0, open: got ? 0.8 : t < 0.2 && t > -0.9 ? 0.5 * Math.abs(Math.sin(t * 13)) : 0, w: got ? 1.7 : t > -0.85 ? -1 + 0.5 * Math.sin(t * 13) : t < -2.3 ? 0.1 + 0.12 * Math.sin(t * 7) : 1.7 });
    if (inn) clip(() => { g.beginPath(); g.rect(-20, 558, 1026, FL - 558); }, () => { if (d > 0.02) horn(); });
    const lw = 214 * (1 - d) + 18; rect(1006 - lw, 558, lw, FL - 558, "#FF9F6B", 4); rect(1006 - lw, 558, 10 * (1 - d) + 4, FL - 558, "#FFC29A"); if (d < 0.7) { [580, 800].forEach((y) => rect(1006 - lw * 0.84, y, lw * 0.66, 170, "#F28246", 8)); circ(1006 - lw * 0.88, 792, 11, C.yel); }
    burst(890, 790, 200, t, 0.24, "#FFFBE6", 12);
    if (!inn) horn(); if (t < -2.42) limb([hx - 74, GY - 158], [446 + 20 * Math.cos(t * 6), GY - 402], -20, -70, "#E0A56A", 12);
    say("BACK IN 5!", 676, 556, 54, pr(t, -0.8, 0.25, E.back) * (1 - pr(t, 0.3, 0.12, E.in)), { tx: 1, fg: "#5B34B0" });
    // the star of the evening
    const bob = Math.abs(Math.sin(t * TAU)), ph = t * 5.2, P = wild > 0.2;
    const orb = [[(s) => { ell(0, 0, 50, 17, C.ink); line([[46, 0], [122, -6]], C.ink, 15); ell(0, -4, 38, 10, "#3E2F8F"); }, 0], [() => { ell(0, 0, 46, 32, "#FFFDF6"); circ(6, -4, 17, C.yel); }, 2.1], [() => { line([[0, 60], [0, -20]], C.coral, 12); rect(-24, -78, 48, 62, "#EDEAFF", 10); [-10, 0, 10].forEach((q) => line([[q, -66], [q, -34]], C.ink, 4)); }, 4.2]];
    const orbit = (front) => orb.forEach(([fn, a]) => { const an = ph + a; if (Math.sin(an) > 0 !== front) return; at2(440 + Math.cos(an) * 300, 760 + Math.sin(an) * 70 - 40 * b, fn, { r: an * 1.5, s: (1 + 0.25 * Math.sin(an)) * wild }); });
    if (P) orbit(false);
    const hop = P ? 30 * bob : 0, calm = !P && !got, sly = pr(t, 0.27, 0.1);
    if (P) glow(440, 640, 360, "#FF9F1C", 0.55);
    stove(440, GY, t, { s: 1.1, hair: P ? 118 + 60 * b : got ? 34 : 42, hot: P ? 1 : 0, air: hop, open: P ? 0.55 + 0.45 * b : 0, joy: P ? 1 : 0, sx: 1 + 0.06 * b * wild, sy: 1 - 0.06 * b * wild + (got ? 0.1 * hit(t, ALN, 0.5) * Math.sin(rel * 40) : 0), r: P ? 0.09 * side * E.out(clamp(mod(t, 0.5) * 4)) : 0, knob: P ? t * 14 : 0, halo: got ? pr(t, ALN + 0.06, 0.25, E.back) : t < 0.27 && t > -1.6 ? pr(t, -1.6, 0.3, E.back) : 0, mouth: 1, o: { look: got ? [Math.sin(t * 9) > 0 ? 0.9 : 0.4, -0.5] : t < -0.9 ? [0.5, -0.4] : [lerp(0.95, -0.1, sly), lerp(0, 0.5, sly)], lid: calm && t > 0.27 ? 0.42 : 0, shock: got ? hit(t, ALN, 0.4) : 0 },
      l: P ? [-170 - 20 * b, -330 + 60 * (side > 0 ? b : 0)] : got ? [-30, -76] : [-168, -92], a: P ? [170 + 20 * b, -330 + 60 * (side < 0 ? b : 0)] : got ? [30, -76] : t > -0.9 && t < 0.24 ? [176, -290 + 26 * Math.sin(t * 13)] : [168, -92],
      top: () => at2(0, P ? -44 * bob - 14 : 0, () => { pot(t, { r: P ? 0.14 * Math.sin(t * 12) : got ? 0.1 : 0, open: t < -2.42 ? 1 : 0, lid: P ? 22 + 22 * b : t < -2.1 ? 46 * (1 - pr(t, -2.42, 0.3, E.in)) : t < -1 ? 4 * Math.abs(Math.sin(t * 9)) : got ? 10 : 0 }); if (got) [[-52, 1], [-8, 0.6], [40, 0.85]].forEach(([x, k]) => { const l = clamp((rel - 0.05) * 160 * k, 0, 88 * k); line([[x, -372], [x, -366 + l]], "#FFD95E", 15); circ(x, -366 + l, 9, "#FFD95E"); }); }) });
    if (P) { orbit(true); for (let i = 0; i < 9; i++) { const q = mod(t * 1.6 + i / 9, 1), a = -Math.PI / 2 + (rnd(i) - 0.5) * 1.5; drop(440 + Math.cos(a) * 260 * q, 610 - 190 * bob * 0.4 + Math.sin(a) * 230 * q + 330 * q * q, 1.5 * (1 - q), "#FF9F1C"); } [[210, 560, 0], [660, 540, 0.25], [720, 690, 0.12]].forEach(([x, y, o], i) => note(x, y - 40 * mod(t + o, 0.5) * 2, 1 + 0.3 * b, NC[i])); }
    if (got) { at2(660, GY + 12, () => { ell(0, 0, 58, 12 + 14 * Math.abs(Math.sin(t * 21)), C.ink); ell(0, -3, 44, 8 + 11 * Math.abs(Math.sin(t * 21)), "#3E2F8F"); }, { r: 0.35 * Math.sin(t * 17) }); }
    if (t < -2.42) smoke(440, 610, t, 3, 100, "rgba(255,246,227,.55)", 0.7);
    if (t > -1.75 && t < -0.95) at2(hx - 86, GY - 74, () => { rect(-30, -34, 60, 68, C.coral, 8); g.beginPath(); g.arc(0, -34, 17, Math.PI, 0); g.lineWidth = 7; g.strokeStyle = C.cream; g.stroke(); }, { r: 0.2 * Math.sin(t * 14) });
    g.restore();
    below("#6A4FD0", t, { hop: wild, joy: P ? 1 : 0, n: got ? hit(t, ALN, 1.6) : 0, zz: t < -2.8 ? 1 : 0, look: got ? [0.5, -0.8] : [0, -1] });
  }

  // ---------- 2. a toddler. With fire ----------
  const RASP = ["#A02B5E", "#F07AA0", "#6B1744"], TOD = at("vo02", 5) - 0.04, WTH = at("vo02", 6), FIR = at("vo02", 7) - 0.03;
  const block = (x, y, s, ch, c, r = 0) => at2(x, y, () => { rect(-44, -88, 88, 88, mix(c, C.ink, 0.25), 14); rect(-44, -88, 80, 80, c, 14); text(ch, -4, -26, 60, C.cream); }, { s, r });
  function toddler(t) {
    back(RASP, 740); [[90, 560], [300, 620], [520, 540], [980, 590], [760, 620]].forEach(([x, y], i) => star(x, y, 22 + 5 * Math.sin(t * 3 + i), "rgba(255,246,227,.35)", t * 0.4 + i)); floor(RASP[2]); ell(500, GY + 12, 440, 34, "rgba(255,255,255,.16)");
    const inh = pr(t, WTH, FIR - WTH, E.in) * (t < FIR ? 1 : 0), f = t >= FIR ? 1 - pr(t, FIR + 0.42, 0.14, E.in) : 0, after = t > FIR + 0.5, soot = t > FIR + 0.12, burnt = soot ? 1 : 0, sh = f > 0.1 ? 7 * Math.sin(t * 80) : 0;
    g.save(); g.translate(sh, 0);
    const wob = 5 * Math.sin(t * 5); block(126, GY + 8, 1.12, "A", "#4C9BFF"); block(224, GY + 8, 1.12, "B", C.yelS); block(172 + wob * 0.5, GY - 91, 1.12, "C", "#22B08C", 0.03 * Math.sin(t * 5));
    const cute = pr(t, TOD, 0.24, E.back);
    // whoever leans in with a rattle gets the answer
    const hs = 1.72, hx = 850, lean = f > 0 ? 0.24 : 0.05 * Math.sin(t * 6); const o = { t, s: hs, f: -1, rot: lean, look: [0.8, after ? 0 : 0.2], shock: f > 0 || after ? 0.9 : 0, open: after ? 0 : 0.35 * Math.abs(Math.sin(t * 9)), w: soot ? 1.7 : -0.15 + 0.35 * Math.sin(t * 16) };
    if (burnt) { g.save(); g.filter = "brightness(0.16) saturate(0.3)"; bird("hornbill", hx, GY, o); g.restore(); at2(hx, GY, () => eye(26, -136, 18, { look: [0.4, 0.1], shock: 0.7, lid: 0, blink: blinkAt(t * 2.1, 1.2) }, "#222"), { sx: -hs, sy: hs, r: lean }); smoke(hx - 20, GY - 330, t, 4, 150); }
    else { bird("hornbill", hx, GY, o); }
    const rx = 700, ry = GY - 262 + (soot ? 130 : 0); at2(rx, ry, () => { line([[0, 0], [30, 84]], soot ? "#2A2238" : C.cream, 13); circ(0, -16, 38, soot ? "#1E1830" : C.yel); if (!soot) { circ(-12, -28, 9, "#FFF3B0"); rect(-38, -22, 76, 13, C.coral, 6); } }, { r: soot ? 1.9 : 0.5 * Math.sin(t * 16) });
    const giggle = after ? Math.abs(Math.sin(t * 16)) : 0;
    stove(410, GY, t, { s: 1.24, hair: f > 0 ? 150 : 44 + 60 * inh, hot: f > 0 || inh > 0.5 ? 1 : 0, bonnet: cute, dummy: t < FIR ? cute : 0, open: f, mouth: 1, joy: after ? 1 : 0, sx: 1 + 0.16 * inh - 0.1 * f, sy: 1 + 0.08 * inh + 0.03 * giggle, r: -0.1 * inh + 0.07 * f, air: giggle * 10, walk: t < TOD ? 9 : 0, o: { look: [0.8, inh > 0 ? -0.6 : -0.1], shock: inh * 0.9 }, l: [-160 - 20 * cute, -120 - 60 * cute * Math.abs(Math.sin(t * 6)) - 70 * giggle], a: [166, -130 - 60 * Math.abs(Math.sin(t * 6 + 1)) - 60 * giggle] });
    if (f > 0) { const L = 470 * pr(t, FIR, 0.1), y = GY - 150; FIRE.forEach((c, i) => { const k = [1, 0.7, 0.42][i], w = 128 * k * f; g.beginPath(); g.moveTo(480, y); for (let q = 0; q <= 6; q++) g.quadraticCurveTo(480 + (L * k * (q + 0.5)) / 7, y - w * ((q + 1) / 7) - 26 * k * Math.sin(t * 50 + q * 2 + i), 480 + (L * k * (q + 1)) / 7, y - w * ((q + 0.6) / 7)); g.quadraticCurveTo(480 + L * k * 1.18, y, 480 + L * k, y + w * 0.9); for (let q = 6; q >= 0; q--) g.quadraticCurveTo(480 + (L * k * (q + 0.5)) / 7, y + w * ((q + 1) / 7) + 26 * k * Math.sin(t * 47 + q * 2 + i), 480 + (L * k * q) / 7, y + w * (q / 7)); fill(c); }); glow(700, y, 420, "#FFB347", 0.6 * f); }
    const dk = t - FIR; if (dk > 0 && dk < 0.7) at2(560 - 700 * dk, GY - 180 - 900 * dk + 1500 * dk * dk, () => { circ(0, 0, 40, C.yel); circ(0, 0, 25, "#FF9CC8"); }, { r: dk * 14 });
    say("HIC!", 210, 560, 70, pr(t, FIR, 0.14, E.back) * (1 - pr(t, FIR + 0.75, 0.12, E.in)), { tx: 1 }); if (t > TOD && t < WTH) [0, 1].forEach((i) => heart(330 + i * 190, 600 - 50 * mod(t * 1.2 + i * 0.5, 1), 0.7, "#FFC2DA", 0.2 * (i ? 1 : -1)));
    g.restore(); below("#C84C7E", t, { n: t > FIR ? hit(t, FIR, 2.2) : 0, joy: t > TOD && t < WTH ? 1 : 0, look: [0, -1] });
  }

  // ---------- 3. the rule, on the fridge ----------
  const SEA = ["#1B4A94", "#4B96E8", "#10306B"], BYL = at("vo03", 2), OVR = at("vo03", 6), SOM = at("vo03", 7), STY = at("vo03", 10);
  function rule(t) {
    back(SEA, 740); floor(SEA[2]);
    const heat = pr(t, OVR - 0.3, 0.5) * (1 - pr(t, STY - 0.02, 0.35)), q0 = heat * 5 * Math.sin(t * 60);
    // a fridge that keeps the house rules
    rect(66, 500, 592, 536, "#A9BFE8", 34); rect(66, 500, 566, 536, "#D9E6FF", 34); rect(66, 588, 592, 9, "#8FA8D8"); [100, 560].forEach((x) => rect(x, 1030, 60, 22, C.ink, 6)); at2(338, 548, () => eyes(58, 0, 21, t, "#A9BFE8", { sd: 1.1, o: { look: heat > 0.2 ? [1, 0.2] : [0.2, 1], shock: heat * 0.8 } })); rect(612, 526, 14, 40, "#6F8CC8", 7); rect(612, 620, 14, 150, "#6F8CC8", 7);
    const nk = pr(t, Z.rule[0] + 0.32, 0.3, E.back); at2(338, 616, () => {
      rect(-246, 8, 492, 386, "rgba(27,17,71,.25)", 10); rect(-246, 0, 492, 386, "#FFF6D6", 10); [[-190, "#FF5E5B"], [190, "#4CE0B3"]].forEach(([x, c]) => { circ(x, 8, 21, mix(c, C.ink, 0.3)); circ(x, 3, 20, c); });
      const L = [["BY-LAW 18(3): DON\u2019T", 48, "#C9283F"], ["\u201cleave unattended any", 40, C.ink], ["stove, fire or heating", 40, C.ink], ["appliance\u201d that may", 40, C.ink], ["cause a fire by", 40, C.ink], ["\u201coverheating\u201d", 56, "#C9283F"]];
      const hh = pr(t, OVR - 0.02, 0.2, E.back); if (hh > 0) rect(-190 * hh, 312, 380 * hh, 60, "#FFD95E", 12);
      L.forEach(([s, z, c], i) => { const k = pr(t, BYL - 0.3 + i * 0.13, 0.22, E.back); if (k > 0) at2(0, [74, 134, 184, 234, 284, 358][i], () => text(s, 0, 0, z, c), { s: k }); });
    }, { s: nk, r: -0.012 });
    // the hot-head, and the sitter who stays
    const cool = pr(t, STY, 0.35), gx = lerp(1360, 716, pr(t, SOM - 0.12, 0.42, E.out)), sit = pr(t, STY - 0.02, 0.2, E.back);
    if (gx < 1340) guard(gx, GY, 1.86, gx > 730 ? -1 : 1, { t, look: [0.7, 0.8], w: sit > 0.5 ? 0.25 : 1.8, open: 0, air: t < SOM + 0.3 ? 12 * Math.abs(Math.sin(t * 16)) : 0 });
    stove(910 + q0, GY, t, { s: 0.94, hair: lerp(40, 180, heat), hot: heat > 0.3 ? 1 : 0, red: heat, open: 0, mouth: heat > 0.2 ? -1 : 1, zz: cool > 0.9 && t > STY + 0.6 ? 1 : 0, o: { look: cool ? [-0.6, -0.8] : [-0.5, -0.5], shock: heat * 0.9 }, l: heat > 0.2 ? [-150, -270 + 12 * Math.sin(t * 40)] : [-128, -92], a: heat > 0.2 ? [150, -270 - 12 * Math.sin(t * 40)] : [146, -92], sx: 1 + 0.05 * heat });
    if (sit > 0) at2(738, 912, () => { ell(44, 6, 74, 30, C.creamS, 0.12); ell(40, 0, 72, 27, "#FFFDF6", 0.12); [0, 1, 2].forEach((i) => ell(88 + 6 * i, -8 + 16 * i, 24, 9, C.navy, 0.2)); }, { s: sit, r: 0.05 * Math.sin(t * 7) });
    if (heat > 0.3) { [[790, 720], [1012, 700]].forEach(([x, y], i) => drop(x, y + 60 * mod(t * 2 + i * 0.5, 1), 1.3)); smoke(910, 600, t, 4, 110); }
    if (cool > 0.4) heart(966, 690 - 40 * mod(t, 1), 0.9 * cool, "#FF9CC8", 0.15 * Math.sin(t * 4));
    below("#3F7FD0", t, { n: heat * 0.8, zz: t > STY + 0.6 ? 1 : 0, look: [0.6, -1] });
  }

  // ---------- 4. the day-care outing: who else needs a sitter ----------
  const SKY = ["#0E6A7C", "#36BDB4", "#0A4552"], IRO = at("vo04", 6) - 0.03, CAN = at("vo04", 8) - 0.03, FRY = at("vo04", 11) - 0.03, EVN = at("vo04", 12), STR = at("vo04", 15) - 0.03;
  const LX = [0, -330, -960, -1480, -2010, -2600];
  const irn = (t, act) => {
    steps(t, 11, 62, "#7A45D8"); const st = act > 0 && act < 1;
    limb([-118, -130], [-196, -84 + 10 * Math.sin(t * 8)], -10, 60, C.ink, 10); g.beginPath(); g.moveTo(-96, -190); g.bezierCurveTo(-92, -262, 40, -262, 62, -186); g.lineWidth = 34; g.strokeStyle = "#5B34B0"; g.stroke();
    g.beginPath(); g.moveTo(-126, -62); g.lineTo(-126, -160); g.quadraticCurveTo(-120, -200, -70, -200); g.lineTo(10, -200); g.quadraticCurveTo(130, -180, 172, -62); g.closePath(); fill("#A06BFF"); g.beginPath(); g.moveTo(-126, -62); g.lineTo(-126, -92); g.lineTo(158, -92); g.lineTo(172, -62); g.closePath(); fill("#7A45D8");
    poly([[-134, -62], [178, -62], [190, -40], [-134, -40]], "#EDEAFF"); poly([[-134, -50], [184, -50], [190, -40], [-134, -40]], "#A79FDB");
    at2(26, 0, () => { eyes(34, -142, 25, t, "#7A45D8", { joy: st ? 1 : 0, sd: 0.6, o: { look: [0.6, 0.1] } }); if (st) ell(0, -104, 13, 15, "#6E1B38"); else smile(0, -106, 17, 1, 7); });
    if (st) for (let i = 0; i < 9; i++) { const q = clamp(act * 1.4 - i * 0.05), a = -0.5 + rnd(i) * 1.0; if (q > 0) circ(186 + Math.cos(a) * 250 * E.out(q), -66 + Math.sin(a) * 150 * E.out(q) - 50 * q, (20 + 50 * q) * (1 - q * q), "rgba(255,255,255,.9)"); }
  };
  const cnd = (t, act) => {
    const m = pr(act, 0.12, 0.3), h = lerp(236, 128, m), top = -44 - h; steps(t, 11, 40, "#D9A441", 18); ell(0, -40, 132, 22, "#D9A441"); ell(0, -46, 118, 17, "#FFC93C"); if (m > 0) ell(0, -48, 118 * m, 17 * m, C.creamS);
    rect(-64, top, 128, h, C.creamS, [22, 22, 6, 6]); rect(-64, top, 108, h, C.cream, [22, 22, 6, 6]); [[-52, 50], [-18, 28], [40, 62]].forEach(([x, l]) => rect(x - 10, top - 4, 21, l, "#FFFDF6", 10)); line([[0, top], [0, top - 20]], C.ink, 7);
    flame(0, top - 14, act > 0 && act < 0.55 ? 90 + 210 * Math.sin(Math.PI * clamp(act / 0.55)) : 74, t, { sd: 3, w: act > 0 && act < 0.55 ? 64 : 34 }); glow(0, top - 70, 190, "#FFE08A", 0.55);
    eyes(26, top + 58, 22, t, C.creamS, { sd: 1.4, joy: act > 0 && act < 0.4 ? 1 : 0, o: { look: [0.5, m > 0.5 ? -0.8 : 0], shock: m > 0.9 ? 0.6 : 0 } }); act > 0 && act < 0.4 ? ell(0, top + 94, 15, 18, "#6E1B38") : smile(0, top + 90, 14, m > 0.9 ? -1 : 1, 7);
  };
  const fry = (t, act) => {
    const op = act > 0 ? Math.sin(Math.PI * clamp(act * 1.1)) : 0; steps(t, 11, 58, "#22265C"); rect(-122, -272, 244, 236, "#22265C", 84); rect(-122, -272, 222, 236, "#434A96", 84); rect(-66, -262, 100, 14, "rgba(255,255,255,.3)", 7);
    eyes(40, -196, 28, t, "#22265C", { joy: op > 0.2 ? 1 : 0, sd: 2.2, o: { look: [0.6, 0] } });
    if (op > 0) for (let i = 0; i < 16; i++) { const a = -0.25 - rnd(i) * 1.1, v = 300 + 340 * rnd(i * 3 + 2), q = clamp(act * 1.15 - 0.05 - rnd(i + 9) * 0.12) * 0.9; if (q > 0) at2(20 + Math.cos(a) * v * q, -110 + Math.sin(a) * v * q + 620 * q * q, () => { rect(-9, -36, 18, 72, "#F2A01E", 5); rect(-9, -36, 11, 72, "#FFD95E", 5); }, { r: q * 9 + i }); }
    rect(-92, -146, 184, 96 , DEEP, 22); glow(0, -100, 90, "#FF9F1C", 0.7 * op); at2(0, 46 * op, () => { rect(-92, -146 + 30 * op, 184, 92 - 26 * op, "#5E68C8", 22); rect(-34, -112 + 20 * op, 68, 22, C.cream, 11); });
  };
  const croc = (t, open) => {
    [-1, 1].forEach((q) => { const u = Math.max(0, Math.sin(t * 11 + (q > 0 ? Math.PI : 0))) * 18; line([[q * 92, -70], [q * 92, -14 - u]], "#C92E78", 20); ell(q * 92 + 8, -8 - u, 31, 14, C.cream); });
    limb([-176, -104], [-300, -60 + 14 * Math.sin(t * 9)], 0, 60, C.ink, 13); at2(-306, -60 + 14 * Math.sin(t * 9), () => { rect(-34, -18, 36, 36, C.ink, 8); [-9, 9].forEach((q) => line([[-34, q], [-52, q]], "#CFC9EE", 6)); });
    const teeth = (y, d) => { for (let i = 0; i < 9; i++) poly([[-60 + i * 30, y], [-34 + i * 30, y], [-47 + i * 30, y + d]], "#FFFDF6"); };
    teeth(-114, -24); rect(-180, -118, 400, 56, "#C92E78", 28); rect(-180, -118, 400, 40, "#FF4F9A", 22); rect(-70, -120, 272, 13, "#FFB347", 6);
    at2(-168, -118, () => { at2(168, 118, () => { teeth(-126, 24); rect(-180, -186, 400, 62, "#C92E78", 28); rect(-180, -186, 400, 48, "#FF6FB0", 24); rect(-70, -132, 272, 13, "#FFB347", 6); circ(196, -172, 7, C.ink); [-44, 24].forEach((x) => { circ(x, -192, 36, "#FF6FB0"); eye(x, -196, 27, { look: [0.7, 0.3], shock: 0, lid: open > 0.2 ? 0.25 : 0.1, blink: 0 }, "#C92E78"); }); at2(-112, -196, () => { poly([[0, 0], [-44, -30], [-44, 30]], C.mint); poly([[0, 0], [44, -30], [44, 30]], C.mint); circ(0, 0, 13, C.cream); }); }); }, { r: -0.62 * open });
  };
  function walk(t) {
    back(SKY, 740); circ(170, 590, 62, "#FFE08A"); glow(170, 590, 190, "#FFE08A", 0.5);
    const cam = -190 + [[IRO, -960], [CAN, -1480], [FRY - 0.35, -2010], [EVN + 0.1, -2570]].reduce((a, [q, x], i, L) => a + (x - (i ? L[i - 1][1] : -190)) * pr(t, q - 0.26, 0.4, E.io), 0), X = (i) => LX[i] - cam + 540, roll = -cam - 150 * t;
    for (let i = 0; i < 7; i++) { const x = mod(i * 260 + roll * 0.25, 1820) - 300, h = 190 + 90 * rnd(i + 3); rect(x, FL - h, 150, h, "#1E8E92", 8); for (let k = 0; k < 6; k++) rect(x + 24 + (k % 3) * 40, FL - h + 28 + Math.floor(k / 3) * 60, 22, 32, "#5ED0C6", 5); }
    for (let i = 0; i < 6; i++) { const x = mod(i * 330 + roll * 0.6, 1980) - 330; line([[x, FL], [x + 12, FL - 170]], "#7A4B2A", 20); for (let k = 0; k < 6; k++) { const a = -Math.PI + (k / 5) * Math.PI; limb([x + 12, FL - 170], [x + 12 + Math.cos(a) * 110, FL - 170 + Math.sin(a) * 60 + 40], 0, -44, k % 2 ? "#1FA36E" : "#2CC58A", 22); } }
    rect(-20, FL - 34, W + 40, 60, "#2CA36A"); for (let i = 0; i < 16; i++) circ(mod(i * 82 + roll, 1312) - 100, FL - 30, 34, "#2CA36A"); floor("#E8B27A"); for (let i = 0; i < 9; i++) rect(mod(i * 170 + roll, 1530) - 200, FL + 38, 90, 12, "rgba(255,255,255,.5)", 6);
    const act = (t0, d) => clamp((t - t0) / d), sn = t > STR - 0.06 ? Math.abs(Math.cos((t - STR) * 9)) * (t < STR + 0.9 ? 1 : 0.25) : t > EVN + 0.2 ? pr(t, EVN + 0.3, 0.35) : 0, brk = t > STR + 0.02;
    // one rope for the whole class, until somebody bites it
    const hold = [[78, 210], [150, 160], [170, 128], [92, 150], [118, 160], [230, 130]], back1 = [[-60, 150], [-150, 160], [-150, 130], [-80, 150], [-118, 160]];
    for (let i = 0; i < 5; i++) { const a = X(i) + back1[i][0], b = X(i + 1) + hold[i + 1][0]; if (a < -300 && b < -300) continue; if (b > W + 300) continue; if (i === 4 && brk) { const fl = pr(t, STR, 0.3); limb([a, GY - 150], [a - 110, GY - 30 - 40 * Math.sin(t * 14) * (1 - fl)], 0, 40, C.cream, 11); continue; } limb([a, GY - back1[i][1]], [b, GY - hold[i + 1][1]], 0, 60 + 8 * Math.sin(t * 9 + i), C.cream, 11); }
    const bo = (i) => 10 * Math.abs(Math.sin(t * 11 + i)), sh = (x) => ell(x, GY + 4, 130, 12, "rgba(20,10,60,.28)"), on = (i) => X(i) > -420 && X(i) < W + 420;
    if (on(0)) { const y = GY - bo(0); guard(X(0), y, 1.62, 1, { t, look: [-0.6, 0.1], w: -0.6 + 0.2 * Math.sin(t * 6), open: 0 }); line([[X(0) + 34, y - 150], [X(0) + 52, y - 380]], C.cream, 11); poly([[X(0) + 52, y - 380], [X(0) + 190, y - 344 + 8 * Math.sin(t * 9)], [X(0) + 48, y - 300]], C.coral); text("1, 2, 3", X(0) + 104, y - 334, 32, "#FFF"); }
    if (on(1)) stove(X(1), GY, t, { s: 1.0, hair: 40, walk: 11, air: bo(1), bonnet: 1, o: { look: [0.6, -0.2] }, a: [150, -160], l: [-150, -160] });
    [[2, irn, act(IRO + 0.02, 0.62)], [3, cnd, act(CAN + 0.02, 0.9)], [4, fry, act(FRY - 0.02, 0.75)], [5, croc, sn]].forEach(([i, fn, a]) => { if (!on(i)) return; sh(X(i)); at2(X(i), GY - bo(i), () => fn(t, a), { s: i === 5 ? 1.22 : 1.3 }); });
    if (on(5)) { burst(X(5) + 250, GY - 170, 90, t, STR + 0.02, "#FFFBE6", 11); burst(X(5) + 250, GY - 170, 90, t, STR + 0.36, "#FFFBE6", 11); say("SNAP!", X(5) + 236, 560, 74, pr(t, STR, 0.14, E.back), { tx: -1 }); }
    if (on(3)) say("ACHOO!", X(3) - 230, 620, 56, pr(t, CAN + 0.1, 0.14, E.back) * (1 - pr(t, CAN + 0.52, 0.1)), { tx: 1 });
    if (on(4)) say("BURP!", X(4) - 270, 610, 58, pr(t, FRY + 0.04, 0.14, E.back) * (1 - pr(t, FRY + 0.66, 0.1)), { tx: 1 });
    below("#2A9C9A", t, { hop: 0.5, n: hit(t, STR, 1.4), joy: 0, look: [0.2, -1] });
  }

  // ---------- 5. the red team ----------
  const NAVY = ["#1C2260", "#4C58C4", "#10143F"], ALONE = at("vo05", 4), DST = at("vo05", 12) - 0.02, NO1 = at("vo05", 10), NO2 = at("vo05", 16), CARW = at("vo05", 19) - 0.02, NO3 = at("vo05", 25), HAT = at("vo05", 28) - 0.02;
  const shades = (dx, y, r, k) => { if (k > 0) at2(0, y, () => { [-dx, dx].forEach((x) => rect(x - r * 1.15, -r * 0.85, r * 2.3, r * 1.7, C.ink, r * 0.5)); rect(-dx, -r * 0.75, dx * 2, r * 0.4, C.ink); [-dx, dx].forEach((x) => line([[x - r * 0.5, r * 0.3], [x + r * 0.2, -r * 0.4]], "rgba(255,255,255,.65)", r * 0.24)); }, { s: k }); };
  const cape = (t, x, y, w, h, c) => { g.beginPath(); g.moveTo(-x, y); g.lineTo(x, y); for (let i = 0; i <= 4; i++) g.lineTo(x + w - ((2 * (x + w)) * i) / 4, y + h + (i % 2 ? -22 : 6) + 9 * Math.sin(t * 7 + i)); g.closePath(); fill(c); };
  const ext = (x, y, t, o = {}) => { const p = { s: 1, sx: 1, sy: 1, r: 0, cape: 0, cool: 0, o: {}, mouth: 1, joy: 0, open: 0, arms: "hip", air: 0, ...o }; if (!p.r) ell(x, y + 2, 78 * p.s, 11 * p.s, "rgba(20,10,60,.3)");
    at2(x, y - p.air, () => { if (p.cape) at2(0, 0, () => cape(t, 48, -206, 62, 170, C.yel), { sx: p.cape }); steps(t, 0, 28, REDS, 17, 36); limb([22, -238], [92, -150], 62, -26, C.ink, 13); poly([[78, -156], [106, -156], [118, -110], [66, -110]], C.ink);
      rect(-20, -240, 40, 40, "#8F9AD8", 8); line([[-8, -246], [66, -268]], C.ink, 13); line([[-8, -238], [58, -240]], C.ink, 11); circ(-22, -226, 13, C.cream); rect(-62, -216, 124, 188, REDS, 44); rect(-62, -216, 106, 188, RED, 42); rect(-46, -196, 13, 74, "rgba(255,255,255,.4)", 6); rect(-62, -84, 124, 34, C.cream); flame(0, -53, 27, 0, { sd: 0, w: 12 });
      eyes(25, -158, 20, t, REDS, { ...p, sd: 0.3 }); shades(25, -158, 21, p.cool); p.open ? ell(0, -112, 15, 12, "#6E1B38") : smile(0, -114, 14, p.mouth, 7);
      const A = { hip: [[-96, -120], [-50, -92]], fold: [[-86, -100], [30, -92]], wave: [[-96, -120], [-50, -92]] }[p.arms]; limb([-58, -150], A[1], -56, 6, REDS, 14); if (p.arms === "wave") { limb([58, -150], [104, -236 + 16 * Math.sin(t * 12)], 30, 10, REDS, 14); circ(104, -242 + 16 * Math.sin(t * 12), 16, C.cream); } else limb([58, -150], [p.arms === "fold" ? -30 : 50, -92], 56, 6, REDS, 14); circ(...A[1], 15, C.cream); if (p.arms !== "wave") circ(p.arms === "fold" ? -30 : 50, -92, 15, C.cream);
    }, { sx: p.s * p.sx, sy: p.s * p.sy, r: p.r }); };
  const reel = (x, y, t, o = {}) => { const p = { s: 1, spin: 0, cool: 0, cape: 0, legs: 1, o: {}, mouth: 1, joy: 0, open: 0, ...o }; at2(x, y, () => { if (p.legs) { ell(0, 134, 96, 11, "rgba(20,10,60,.3)"); if (p.cape) at2(0, 0, () => cape(t, 62, -70, 60, 180, C.yel), { sx: p.cape }); at2(0, 132, () => steps(t, 0, 34, REDS, 17, 50)); } else rect(-126, -126, 252, 252, "rgba(10,8,40,.35)", 24); circ(0, 5, 112, REDS); circ(0, 0, 110, RED); at2(0, 0, () => { [92, 78, 64].forEach((r) => { g.beginPath(); g.arc(0, 0, r, 0, TAU); g.lineWidth = 9; g.strokeStyle = "#2A2F6E"; g.stroke(); }); [0, 1, 2].forEach((i) => circ(Math.cos(i * 2.1) * 78, Math.sin(i * 2.1) * 78, 6, "#8F9AD8")); }, { r: p.spin }); circ(0, 0, 57, C.creamS); circ(-2, -3, 53, C.cream); eyes(21, -10, 17, t, C.creamS, { ...p, sd: 1.9 }); shades(21, -10, 18, p.cool); p.open ? ell(0, 27, 12, 11, "#6E1B38") : smile(0, 25, 13, p.mouth, 6); }, { s: p.s }); };
  const alarm = (x, y, t, o = {}) => { const p = { s: 1, cool: 0, o: {}, mouth: 1, open: 0, puff: 0, red: 0, on: 0, joy: 0, r: 0, ...o }; at2(x, y, () => { rect(-128, -6, 256, 30, C.creamS, 10); rect(-128, -6, 256, 20, C.cream, 10); g.beginPath(); g.ellipse(0, 22, 112 + 14 * p.puff, 118, 0, 0, Math.PI); g.closePath(); fill(REDS); g.beginPath(); g.ellipse(-6, 22, 104 + 14 * p.puff, 110, 0, 0, Math.PI); g.closePath(); fill(mix(RED, "#FF8A3D", p.red)); eyes(38, 58, 23, t, REDS, { ...p, sd: 0.9 }); shades(38, 58, 24, p.cool); p.open > 0.05 ? ell(0, 100, 20 * p.open + 6, 18 * p.open + 3, "#6E1B38") : smile(0, 98, 15, p.mouth, 7); circ(0, 136, 13, p.on ? (Math.sin(t * 12) > 0 ? "#FFF3B0" : C.coral) : C.mint); }, { s: p.s, r: p.r }); };
  const hall = (t) => { back(NAVY, 740); rect(-20, 470, W + 40, 22, "#10143F"); floor(NAVY[2]); };
  const fall = (t, a) => ({ k: pr(t, a, 0.2, E.in), sq: hit(t, a + 0.2, 0.35) });
  function team(t) {
    hall(t); for (let i = 0; i < 9; i++) { const a = t * 0.5 + (i * TAU) / 9; g.save(); g.globalAlpha *= 0.16; poly([[540, 820], [540 + Math.cos(a - 0.16) * 1500, 820 + Math.sin(a - 0.16) * 1500], [540 + Math.cos(a + 0.16) * 1500, 820 + Math.sin(a + 0.16) * 1500]], RED); g.restore(); } floor(NAVY[2]);
    const z0 = Z.team[0], A = fall(t, z0 + 0.12), B = fall(t, at("vo05", 2) - 0.2), D = fall(t, at("vo05", 3) - 0.2), cool = pr(t, ALONE - 0.06, 0.2, E.back), j = 6 * (A.sq + B.sq + D.sq) * Math.sin(t * 80);
    g.save(); g.translate(0, j); if (B.k > 0) reel(206, lerp(-300, GY - 170, B.k), t, { s: 1.24, cape: 1, cool, mouth: cool > 0.5 ? 0.5 : 1, o: { look: [0.3, 0] } }); if (D.k > 0) alarm(lerp(1300, 866, D.k), 494, t, { s: 1.16, cool, r: 0.05 * D.sq * Math.sin(t * 50) }); if (A.k > 0) ext(520, lerp(-200, GY, A.k), t, { s: 1.62, sy: 1 - 0.2 * A.sq, sx: 1 + 0.16 * A.sq, cape: 1, cool, arms: "fold", o: { look: [0, 0] } });
    [[A, 520], [B, 206]].forEach(([q, x]) => { if (q.sq > 0.02) [-1, 1].forEach((s) => circ(x + s * (110 + 90 * (1 - q.sq)), GY - 6, 34 * q.sq, "rgba(255,246,227,.7)")); });
    at2(866, 868, () => { line([[0, 40], [0, 176]], C.cream, 13); rect(-124, -58, 248, 104, "#10143F", 20); rect(-116, -50, 232, 88, C.yel, 16); text("ON DUTY", 0, 13, 50, C.ink); }, { s: pr(t, at("vo05", 6) - 0.05, 0.25, E.back) });
    g.restore(); below("#4450B0", t, { joy: cool > 0.5 ? 1 : 0, hop: 0, look: [0, -1] });
  }
  function stop(t) {
    hall(t); const sh = pr(t, DST + 0.06, 0.16, E.in), an = lerp(0.82, Math.PI, sh), bang = hit(t, DST + 0.22, 0.4), jx = 8 * bang * Math.sin(t * 85), free = pr(t, DST - 0.08, 0.5, E.lin);
    g.save(); g.translate(jx - 74, 0); rect(520, 542, 300, FL - 542, C.creamS, 10); rect(540, 560, 260, FL - 560, "#FFE9B0"); glow(670, 800, 200, "#FFFFFF", 0.6);
    // the door, and who has to hold it
    const fx = 800 + 260 * Math.cos(an), py = 46 * Math.sin(an); poly([[800, 560], [fx, 560 - py * 0.6], [fx, FL + py], [800, FL]], "#6C7BC8"); poly([[lerp(800, fx, 0.16), 590 - py * 0.1], [lerp(800, fx, 0.84), 590 - py * 0.5], [lerp(800, fx, 0.84), FL - 30 + py * 0.8], [lerp(800, fx, 0.16), FL - 30 + py * 0.16]], "#8494E0"); circ(lerp(800, fx, 0.86), 800, 12, C.yel);
    const hx = lerp(110, 384, pr(t, Z.stop[0] + 0.1, DST - Z.stop[0] + 0.1, E.lin)), bump = t > DST + 0.2 ? 1 : 0, fy = -10 * Math.abs(Math.sin(t * 12)) * (1 - bump);
    bird("hornbill", hx - 26 * bump * pr(t, DST + 0.2, 0.2), GY + fy, { t, s: 1.5, look: [0.7, 0], shock: bump, open: bump ? 0.3 : 0.4 * Math.abs(Math.sin(t * 8)), w: bump ? 1.8 : -0.25, rot: bump ? -0.13 : 0.03 * Math.sin(t * 12) });
    [0, 1, 2].forEach((i) => { const k = t - DST - 0.22, u = k > 0 ? [hx + 60 + (i - 1) * 90 * E.out(clamp(k * 2)), lerp(GY - 172 - i * 32, GY - 6 - (i === 1 ? 12 : 0), E.in(clamp(k * 2.2))) - 330 * clamp(k * 2.2) * (1 - clamp(k * 2.2)), k * 5 * (i - 1)] : [hx + 92, GY - 150 - i * 32 + fy, 0.05 * Math.sin(t * 12 + i)]; at2(u[0], u[1], () => { rect(-66, -15, 132, 30, "#C98A4B", 5); rect(-66, -15, 132, 9, "#E8B27A", 5); }, { r: k > 0.45 ? 0 : u[2] }); });
    burst(540, 780, 150, t, DST + 0.2, "#FFFBE6", 12); if (bump) [0, 1, 2].forEach((i) => star(330 + Math.cos(t * 6 + i * 2.1) * 90, GY - 300 + Math.sin(t * 6 + i * 2.1) * 24, 16, C.yel, t * 3));
    if (free <= 0) { const st = pr(t, NO1, 0.2) * 5 * Math.sin(t * 70); ext(930 + st, GY + 12, t, { s: 1.12, sy: 0.7, sx: 1.2, r: 0.16, mouth: -1, o: { look: [-0.9, -0.3], lid: 0.45 } }); if (t > NO1) [-1, 1].forEach((q) => smoke(930 + q * 70, GY - 170, t + (q + 1) * 0.2, 2, 70, "rgba(255,255,255,.8)", 0.7)); }
    else ext(930, GY, t, { s: 1.12 + 0.2 * free, sy: 1 + 0.12 * Math.sin(free * 9) * (1 - free), air: 190 * Math.sin(Math.PI * free), cape: pr(free, 0.4, 0.4, E.back), arms: "hip", mouth: 1, o: { look: [-0.7, 0] } });
    g.restore(); below("#4450B0", t, { n: hit(t, DST + 0.2, 1.2), look: [0.2, -1] });
  }
  function car(t) {
    hall(t); const mad = pr(t, NO2 - 0.04, 0.3, E.back), jet = t > CARW ? 1 : 0, k = clamp((t - CARW) / 0.5), kx = 500 + 760 * E.in(k), cx = 840 + 420 * E.in(clamp((t - CARW - 0.12) / 0.5));
    reel(196, 690, t, { legs: 0, s: 1.14, spin: jet ? -t * 9 : -t * 2, mouth: mad > 0.5 ? -1 : 0.5, o: { look: [0.9, 0.5], lid: mad > 0.5 ? 0.35 : 0.5 } });
    // a car in need of nothing, and a bird with somebody else's hose
    at2(cx, GY + 4, () => { ell(0, 4, 190, 14, "rgba(20,10,60,.3)"); g.beginPath(); g.moveTo(-96, -120); g.quadraticCurveTo(-76, -206, 0, -206); g.quadraticCurveTo(80, -206, 104, -120); g.closePath(); fill(C.yelS); g.beginPath(); g.moveTo(-76, -122); g.quadraticCurveTo(-62, -188, -6, -188); g.lineTo(-6, -122); g.closePath(); fill("#BFE8FF"); g.beginPath(); g.moveTo(10, -188); g.quadraticCurveTo(66, -184, 82, -122); g.lineTo(10, -122); g.closePath(); fill("#BFE8FF"); rect(-170, -134, 340, 98, C.yelS, 40); rect(-170, -134, 340, 78, C.yel, 38); [-96, 96].forEach((x) => { circ(x, -34, 40, C.ink); circ(x, -34, 17, "#CFC9EE"); }); at2(-120, -94, () => { eye(0, 0, 23, { look: [jet ? 0.8 : -0.4, -0.4], shock: jet, lid: jet ? 0 : 0.4, blink: 0 }, C.yelS); }); smile(-66, -78, 13, jet ? -1 : 1, 6);
      if (!jet) for (let i = 0; i < 11; i++) { const r = 16 + 14 * rnd(i) + 3 * Math.sin(t * 5 + i); circ(-130 + i * 27, -150 - 44 * Math.sin((i / 10) * Math.PI) - 10 * rnd(i + 5), r, "#E6F8FF"); circ(-134 + i * 27, -155 - 44 * Math.sin((i / 10) * Math.PI) - 10 * rnd(i + 5), r * 0.3, "#FFF"); } }, { s: 1.0 });
    const nz = [lerp(604, 430, mad), lerp(GY - 176, 612 + 10 * Math.sin(t * 9), mad)], ang = mad > 0.4 ? 0.62 : -0.3; if (!jet) for (let i = 0; i < 12; i++) { const q = mod(t * 2.2 + i / 12, 1); if (mad < 0.2) drop(lerp(650, 800, q), GY - 200 - 130 * q * (1 - q) * 2.2 + 26 * q, 1.0); }
    if (k < 1) bird("king", kx, GY - 210 * Math.sin(Math.PI * 0.6 * k), { t, s: 1.75, f: jet ? -1 : 1, look: mad > 0.3 ? [-0.6, -0.8] : [0.8, 0.1], shock: mad > 0.3 ? 1 : 0, rot: k * 3.2, w: jet ? -2 : mad > 0.3 ? -0.4 : -0.35 + 0.1 * Math.sin(t * 9), open: 0, legs: k < 0.05 });
    [["#10143F", 34], ["#3B438F", 23]].forEach(([c, w]) => { g.beginPath(); g.moveTo(300, 740); g.bezierCurveTo(lerp(360, 560, mad), lerp(1090, 1000, mad), lerp(520, 260, mad), lerp(1080, 820, mad), nz[0], nz[1]); g.lineWidth = w; g.lineCap = "round"; g.strokeStyle = c; g.stroke(); });
    if (jet && k < 1.2) { [[70, "#4FB8F0"], [46, "#9BE2FF"], [20, "#FFFFFF"]].forEach(([w, c]) => { g.beginPath(); g.moveTo(nz[0] + 40, nz[1] + 30); g.quadraticCurveTo(620, 740, Math.min(kx + 60, W + 60), GY - 120); g.lineWidth = w * (1 + 0.08 * Math.sin(t * 60)); g.lineCap = "round"; g.strokeStyle = c; g.stroke(); }); for (let i = 0; i < 12; i++) { const q = mod(t * 3 + i / 12, 1), a = rnd(i) * TAU; drop(Math.min(kx, 980) + Math.cos(a) * 190 * q, GY - 130 + Math.sin(a) * 150 * q, 1.5 * (1 - q)); } }
    at2(nz[0], nz[1], () => { rect(-26, -30, 84, 60, C.yelS, 18); rect(-26, -30, 84, 46, C.yel, 18); rect(52, -22, 26, 44, C.ink, 8); if (mad > 0.2) { eye(4, -34, 20, { look: [0.8, 0.3], shock: 0, lid: 0.35, blink: 0 }, C.yelS); eye(40, -34, 20, { look: [0.8, 0.3], shock: 0, lid: 0.35, blink: 0 }, C.yelS); } }, { r: ang, s: 1.15 });
    if (jet) ell(560, GY + 14, 380 * pr(t, CARW, 0.5), 22, "rgba(127,216,255,.55)"); below("#4450B0", t, { n: hit(t, CARW, 1.2), look: [0.3, -1] });
  }
  function hat(t) {
    hall(t); const pop = pr(t, HAT + 0.02, 0.1), on = t > HAT + 0.04, str = pr(t, NO3, HAT - NO3, E.in) * (on ? 0 : 1), q = on ? 6 * Math.sin(t * 95) : 0, sh = str * 6 * Math.sin(t * 60);
    if (on) { for (let i = 0; i < 3; i++) { const k = mod((t - HAT) * 1.8 + i / 3, 1); g.save(); g.globalAlpha *= 0.75 * (1 - k); g.beginPath(); g.arc(520, 590, 130 + 560 * k, 0, TAU); g.lineWidth = 18; g.strokeStyle = "#FF8A7D"; g.stroke(); g.restore(); } g.save(); g.globalAlpha *= 0.13 * (0.6 + 0.4 * Math.sin(t * 12)); rect(-20, 492, W + 40, FL - 492, C.coral); g.restore(); }
    g.save(); g.translate(q, 0);
    // toast that has been in a little too long
    rect(150, 878, 220, 136, "#5B45B8"); rect(136, 862, 248, 26, C.cream, 8); rect(188, 784, 146, 82, "#EDEAFF", 26); line([[222, 788], [300, 788]], C.ink, 9); rect(228, 742, 66, 48, "#2A1A1E", 12); smoke(262, 742, t, 6, 230, "rgba(190,184,220,.75)", 1.25);
    alarm(520 + sh, 492, t, { s: 1.42, puff: str, red: str, on, open: on ? 0.8 + 0.4 * Math.sin(t * 40) : 0, mouth: 0.5, o: { look: on ? [0, 0] : [-0.8, 0.8], shock: on ? 0.7 : str * 0.6, lid: 0 } });
    const kk = t - HAT - 0.02, cp = (x, y, r, s) => at2(x, y, () => { g.beginPath(); g.ellipse(0, 0, 176, 112, 0, 0, Math.PI); g.closePath(); fill("#FF9CC8"); [[-96, 28], [-34, 62], [40, 54], [98, 26], [2, 20]].forEach(([a, b]) => circ(a, b, 13, C.cream)); for (let i = 0; i < 12; i++) circ(-176 + i * 32, 0 + 4 * Math.sin(t * 6 + i), 21, i % 2 ? "#FFC2DA" : "#FFE3EF"); }, { r, s });
    const gy = GY; guard(842, gy, 1.5, -1, { t, look: on ? [0.6, -0.8] : [0.6, -0.9], shock: on ? 1 : 0, w: on ? -2.3 + 0.2 * Math.sin(t * 20) : 1.8 });
    if (kk < 0) { if (kk < -0.02 || true) cp(520 + sh, 622 + 10 * str, 0.02 * Math.sin(t * 5), 1.02 + 0.12 * str); } else { const k = clamp(kk / 0.36); cp(lerp(520, 808, k), lerp(622, gy - 296, k) + 420 * k * (1 - k), Math.PI * E.io(k), lerp(1.02, 0.5, k)); }
    if (!on) say("mmmf!", 800, 640, 50, pr(t, at("vo05", 22), 0.2, E.back) * (1 + 0.08 * Math.sin(t * 20)), { tx: -1, fg: "#5B34B0" });
    burst(520, 600, 230, t, HAT + 0.02, "#FFFBE6", 14); g.restore();
    say("BEEP!", 176, 610, 76, on ? pr(t, HAT + 0.04, 0.1, E.back) * (1 + 0.12 * Math.sin(t * 30)) : 0, { tx: 1 });
    below("#4450B0", t, { n: on ? 1 : 0, zz: t < HAT ? 1 : 0 });
  }

  // ---------- 6. the viewing: meet them first ----------
  const LEAF = ["#1E6B4C", "#4CC08A", "#0F4230"], MT = at("vo06", 3), RDT = at("vo06", 5), TMT = at("vo06", 6), FST = at("vo06", 7), ONE = at("vo06", 8), MIS = at("vo06", 9), WHY = at("vo06", 11);
  function view(t) {
    back(LEAF, 740); rect(-20, 470, W + 40, 22, LEAF[2]); floor(LEAF[2]);
    const gone = t > MIS - 0.04, dk = pr(t, WHY - 0.05, 0.3, E.back), hop1 = (a) => 26 * hit(t, a, 0.3);
    // a door at the far end hides somebody
    rect(806, 560, 180, FL - 560, C.creamS, 8); rect(820, 574, 152, FL - 574, "#0F2E22"); if (dk > 0) glow(896, 800, 150, "#FFE08A", 0.6 * dk);
    rect(430, 610, 200, 344, "#17523A", 20); rect(470, 566, 120, 40, RED, 8); text("FIRE", 530, 597, 32, "#FFF"); if (gone) { g.save(); g.setLineDash([20, 15]); g.lineWidth = 8; g.strokeStyle = "rgba(255,246,227,.85)"; box(470, 700, 120, 210, 46); g.stroke(); rect(506, 664, 48, 34, "rgba(255,246,227,.35)", 8); g.restore(); const qk = pr(t, MIS, 0.24, E.back); text("?", 530, 850 + 6 * Math.sin(t * 6), 130 * qk, C.yel, { sh: LEAF[2] }); } else ext(530, 936 - hop1(TMT), t, { s: 1.14, arms: "wave", joy: t > FST ? 1 : 0, o: { look: [-0.7, 0] } }); poof(530, 800, 130, t, MIS - 0.05);
    reel(190, 640 - hop1(MT), t, { legs: 0, s: 0.98, joy: t > FST && !gone ? 1 : 0, mouth: gone ? -1 : 1, o: { look: gone ? [1, 0.6] : [0.4, 0.8], shock: gone ? 0.6 : 0 } }); alarm(740, 492, t, { s: 0.86, joy: t > FST && !gone ? 1 : 0, mouth: gone ? -1 : 1, o: { look: gone ? [-0.7, 0.9] : [-0.6, 0.8], shock: gone ? 0.6 : 0 } });
    if (dk > 0) at2(0, 0, () => clip(() => { g.beginPath(); g.rect(740, 560, 232, FL - 540); }, () => ext(lerp(1000, 892, dk), FL + 20, t, { s: 1.0, sy: 0.86, sx: 1.08, r: -0.08, mouth: -1, o: { look: [-0.9, -0.2], lid: 0.3 } }))); { const o = pr(t, WHY - 0.12, 0.22), lw = 152 * (1 - o) + 16; rect(972 - lw, 574, lw, FL - 574, "#E07A4B", 4); if (o < 0.6) circ(972 - lw * 0.85, 800, 10, C.yel); }
    [[276, 560, MT], [846, 566, RDT], [636, 700, TMT]].forEach(([x, y, a], i) => { if (i === 2 && gone) return; badge(x, y, 36, true, pr(t, a - 0.02, 0.25, E.back)); });
    const up = gone ? 1 : 0; bird("hornbill", 236, GY + 8, { t, s: 1.46, look: up ? [0.9, 0.1] : [0.5, -0.8], shock: hit(t, MIS, 0.6), open: t > at("vo06", 10) && t < WHY + 0.4 ? 0.6 * Math.abs(Math.sin(t * 13)) : 0, w: 0.15 });
    at2(374, GY - 116, () => { line([[-4, 44], [-22, 96]], C.ink, 15); circ(0, 0, 46, C.ink); circ(0, 0, 36, "#CDEBFF"); ell(-12, -13, 12, 8, "#FFF", -0.6); }, { r: 0.14 * Math.sin(t * 4) });
    const swe = pr(t, MIS + 0.05, 0.3); bird("king", 716 + swe * 3 * Math.sin(t * 60), GY + 14, { t, s: 1.6, f: -1, look: swe ? [0.2, -0.6] : [0.8, 0.1], shock: swe * 0.7, w: gone ? 1.7 : -2.3 + 0.25 * Math.sin(t * 8), open: 0 }); poly([[696, GY - 126], [712, GY - 126], [720, GY - 66], [704, GY - 50], [688, GY - 66]], C.coral);
    if (swe) for (let i = 0; i < 3; i++) { const q = mod(t * 1.5 + i / 3, 1); drop(740 + 30 * i, GY - 214 - 46 * Math.sin(q * Math.PI) + 56 * q, 1.0 * (1 - q)); }
    below("#3AA876", t, { joy: t > FST && !gone ? 1 : 0, n: hit(t, MIS, 1.4), look: [0.2, -1] });
  }
  // ---------- the call to action (senanghomes, as a button) and the titles ----------
  function button(t) {
    const f = at("vo07", 0), n = at("vo07", 1), m = at("vo07", 2), tap = fin("vo07") + 0.04, gone = 1 - pr(t, F - 0.52, 0.2, E.in), k = pr(t, f - 0.05, 0.4, E.back) * gone, p1 = hit(t, tap, 0.35); if (k <= 0) return;
    at2(540, 331, () => { rect(-352, -62, 704, 142, "#8E2340", 44); at2(0, 12 * p1, () => { rect(-352, -74, 704, 138, C.coral, 44); rect(-328, -65, 656, 18, "rgba(255,255,255,.22)", 9); text("Follow senanghomes", 0, 20, 66, "#FFF", { sh: C.coralS }); }); }, { s: 0.88 * k * (1 + 0.04 * hit(t, n, 0.4)) });
    const q = pr(t, m - 0.05, 0.35, E.back) * gone; if (q > 0) at2(540, 426, () => text("for more information like this", 0, 12, 42, C.cream, { sh: C.ink }), { s: q });
  }
  function heads(t) {
    const fit = (s, z) => { g.font = `800 ${z}px Outfit`; return Math.min(z, (z * 800) / g.measureText(s).width); }, one = (a, b, s, size, c, sub, sc, { ss = 50, sa = a } = {}) => { if (b < 90) b -= 0.05; if (t < a - 0.05 || t >= b) return; size = fit(s, size); if (sub) ss = fit(sub, ss); const k = a <= 0 ? 1 : pr(t, a - 0.05, 0.3, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in), u = a <= 0 ? 1 : pr(t, sa - 0.05, 0.3, E.back); at2(512, 322, () => text(s, 0, 28, size, c, { sh: C.ink }), { s: k * o }); if (sub && u > 0) at2(512, 446, () => text(sub, 0, 14, ss, sc, { sh: C.ink }), { s: u * o }); };
    const w = (v, i) => at(v, i) - 0.02, A = C.cream, Y = C.yel, R = "#FFC2BD", M = "#A6F7DC"; const T1 = ["YOUR STOVE CAN\u2019T", 112, A, "BE HOME ALONE", Y, { ss: 108 }];
    if (t > F - 0.38) return one(F - 0.33, 99, ...T1);
    one(0, w("vo02", 0) - 0.02, ...T1);
    one(w("vo02", 0), Z.rule[0] + 0.12, "IT\u2019S A TODDLER", 112, A, "WITH FIRE", Y, { ss: 124, sa: w("vo02", 6) });
    one(w("vo03", 0), w("vo03", 3) - 0.02, "IT\u2019S A BY-LAW", 108, Y); one(w("vo03", 3), w("vo03", 7) - 0.04, "IF IT CAN", 108, A, "OVERHEAT", Y, { ss: 120, sa: w("vo03", 6) }); one(w("vo03", 7), Z.walk[0] + 0.12, "SOMEBODY", 112, A, "HAS TO STAY", Y, { ss: 112, sa: w("vo03", 8) });
    one(w("vo04", 0), w("vo04", 5) - 0.02, "WHO ELSE NEEDS", 104, A, "A BABYSITTER?", Y, { ss: 108, sa: w("vo04", 3) }); [["THE IRON", 5, 7], ["THE CANDLE", 7, 9], ["THE AIR FRYER", 9, 12]].forEach(([s, a, b]) => one(w("vo04", a), w("vo04", b) - 0.02, s, 116, Y)); one(w("vo04", 12), Z.team[0] + 0.12, "EVEN YOUR", 108, A, "HAIR STRAIGHTENER", Y, { ss: 104, sa: w("vo04", 14) });
    one(w("vo05", 0), Z.stop[0] + 0.1, "THE RED TEAM?", 112, R, "LEAVE THEM ALONE", A, { ss: 104, sa: w("vo05", 4) });
    one(w("vo05", 7), Z.car[0] + 0.1, "THE EXTINGUISHER", 104, A, "IS NOT A DOORSTOP", Y, { ss: 104, sa: w("vo05", 9) }); one(w("vo05", 13), Z.hat[0] + 0.1, "THE HOSE IS NOT", 104, A, "FOR YOUR CAR", Y, { ss: 112, sa: w("vo05", 17) }); one(w("vo05", 21), Z.view[0] + 0.12, "THE SMOKE ALARM", 104, A, "NEEDS NO HAT", Y, { ss: 112, sa: w("vo05", 25) });
    one(w("vo06", 0), w("vo06", 3) - 0.02, "VIEWING A CONDO?", 104, A); one(w("vo06", 3), w("vo06", 8) - 0.04, "MEET THE", 108, A, "RED TEAM FIRST", Y, { ss: 108, sa: w("vo06", 5) }); one(w("vo06", 8), Z.home[0] + 0.12, "ONE MISSING?", 112, A, "ASK WHY", Y, { ss: 124, sa: w("vo06", 10) });
  }
  const NOTES = [
    [0.25, Z.rule[0], ["Strata by-laws 2015, by-law 18(3).", "Strata homes in Peninsular Malaysia."]],
    [Z.rule[0] + 0.45, Z.walk[0], ["It covers anything that \u201cmay cause a fire to the", "building\u201d by overheating."]],
    [Z.walk[0] + 0.45, Z.team[0], ["Our own examples of a \u201cfire or heating", "appliance\u201d that can overheat."]],
    [Z.team[0] + 0.45, Z.view[0], ["By-law 18: don\u2019t \u201cremove or tamper with\u201d fire", "equipment. It is there for a real fire."]],
    [Z.view[0] + 0.45, Z.home[0], ["Our own tip, not a rule. Not every corridor", "has all three, so ask."]],
  ];
  function small(t) { NOTES.forEach(([a, b, ls]) => { if (t < a || t > b + 0.1) return; g.save(); g.globalAlpha *= pr(t, a, 0.25) * (1 - pr(t, b, 0.1)); rect(180, 1174, 720, 20 + ls.length * 32, "rgba(20,10,56,.72)", 16); ls.forEach((s, i) => text(s, 540, 1207 + i * 32, 27, C.cream, { sh: "rgba(10,2,40,.75)", d: 2 })); g.restore(); }); }

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  const irisBy = (path) => (a, b, k) => { a(); if (k > 0) clip(() => path(k), b); };
  const round = irisBy((k) => { g.beginPath(); g.arc(560, 760, 1700 * k * k, 0, TAU); }), starry = irisBy((k) => { const R = 3300 * k * k, r0 = 2 * k; g.beginPath(); for (let i = 0; i < 10; i++) { const a = r0 - Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? R * 0.5 : R; g.lineTo(560 + Math.cos(a) * q, 760 + Math.sin(a) * q); } g.closePath(); });
  // a flame licks up over the old scene
  const lick = (a, b, k) => { a(); if (k <= 0) return; [["#FF7A1A", 0.16], ["#FFC93C", 0.08], [null, 0]].forEach(([c, d]) => { const y = H + 260 - (H + 760) * clamp(k + d * (1 - k) * 2), path = () => { g.beginPath(); g.moveTo(-60, H + 60); for (let i = 0; i <= 6; i++) { const x = -60 + i * 200; g.lineTo(x, y + 190); if (i < 6) g.quadraticCurveTo(x + 60, y + 60, x + 100 + 30 * Math.sin(k * 9 + i), y - 90 * (1 + (i % 2) * 0.6)), g.quadraticCurveTo(x + 150, y + 80, x + 200, y + 190); } g.lineTo(W + 100, H + 60); g.closePath(); }; if (c) { path(); fill(c); } else clip(path, b); }); };
  const SEQ = [["toddler", lick, toddler], ["rule", [0, -1], rule], ["walk", [1, 0], walk], ["team", starry, team], ["stop", [1, 0], stop], ["car", [0, 1], car], ["hat", [0, -1], hat], ["view", [1, 0], view], ["home", round, (t) => alone(t - F)]];
  function world(t) {
    if (t < Z.toddler[0]) return alone(t);
    let i = SEQ.length - 1; while (t < Z[SEQ[i][0]][0]) i--;
    const [n, d, fn] = SEQ[i], a = () => (i ? SEQ[i - 1][2](t) : alone(t)), b = () => fn(t), k = pr(t, ...Z[n], E.io); if (!inside(t, Z[n])) b(); else if (typeof d === "function") d(a, b, k); else push(a, b, k, ...d);
  }
  const scene = (t) => { world(t); heads(t); small(t); button(t); };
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
