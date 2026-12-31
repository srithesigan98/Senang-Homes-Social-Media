// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best and the reels after it.
// 18 floors. So who built number 19? A goose counts the lights -> the lift disagrees -> up through a very tall room -> plank by plank -> a law rolls down the stairs -> two empty frames -> a floor that lifts weights -> a buyer who asks -> knock, knock -> out of the window -> counts again -> loops.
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
    const t = o.t || 0, seed = { hornbill: 1.3, goose: 0, king: 2.1 }[kind], c = mod(t + seed * 1.7, 3.1);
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

  const mix = (a, b, k) => "#" + [1, 3, 5].map((i) => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), clamp(k))).toString(16).padStart(2, "0")).join("");
  const inside = (t, [a, d]) => t >= a && t < a + d;
  const mod = (a, n) => ((a % n) + n) % n;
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
  const say = (s, x, y, size, k, { tx = 1, bg = "#FFFFFF", fg = "#E8364F" } = {}) => { if (k > 0) at2(x, y, () => { g.font = `800 ${size}px Outfit`; const w = g.measureText(s).width + size * 0.9, h = size * 1.5; poly([[tx * w * 0.24, h * 0.3], [tx * w * 0.44, h * 0.3], [tx * (w * 0.5 + 34), h * 0.5 + 36]], bg); rect(-w / 2, -h / 2 + 8, w, h, "rgba(27,17,71,.3)", h * 0.4); rect(-w / 2, -h / 2, w, h, bg, h * 0.4); text(s, 0, size * 0.35, size, fg); }, { s: k }); };
  const FL = 1010, w1 = (v, i) => at(v, i), WOODD = "#8A4A26";
  const PAX = ["#FF8A7D", "#FFC93C", "#7FA8FF", "#FF9CC8", "#B79CFF", "#4CE0B3"];
  const rows = (fn) => { for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) fn(130 + i * 205, 1282 + j * 212, j * 5 + i, i, j); };
  const back = ([w, l], y = 760, x = 540) => { rect(-20, -20, W + 40, FL + 130, w); halo(x, y, [980, 760, 540, 350], [0.12, 0.26, 0.42, 0.58].map((q) => mix(w, l, q))); };
  const ground = (c, l = "rgba(255,255,255,.22)") => { rect(-20, FL, W + 40, 86, c); rect(-20, FL, W + 40, 9, l); };
  const cloud = (x, y, s, c = "rgba(255,255,255,.5)") => [[-46, 8, 30], [0, -8, 42], [46, 10, 28], [84, 16, 18]].forEach(([u, v, r]) => circ(x + u * s, y + v * s, r * s, c));
  const lower = (c) => rect(-20, FL + 84, W + 40, H, c), hopAt = (t, q, n, joy, a = 1) => a * (n * 24 * Math.abs(Math.sin(t * 12 + q)) + joy * 18 * Math.abs(Math.sin(t * TAU + q)));
  const shelf = (c, d, l) => { lower(c); for (let j = 0; j < 3; j++) { const y = 1282 + j * 212; rect(-20, y - 16, W + 40, 214, j % 2 ? d : c); rect(-20, y + 180, W + 40, 14, l); } };
  const blob = (x, y, r, c, t, sd, o = {}) => { ell(x, y + r * 0.9, r * 1.12, r * 0.9, mix(c, C.ink, 0.25)); circ(x, y, r, c); at2(x, y, () => mood(r * 0.42, -r * 0.12, r * 0.3, r * 0.42, t, mix(c, C.ink, 0.3), { sd, joy: 0, mouth: 1, open: 0, o: { look: [0.2, -0.6] }, ...o })); };
  // hats and glasses
  const hat = (x, y, s, c = C.yel, r = -0.06) => at2(x, y, () => { const d = mix(c, C.ink, 0.28); g.beginPath(); g.moveTo(-62, 0); g.bezierCurveTo(-62, -86, 62, -86, 62, 0); g.closePath(); fill(c); rect(-11, -74, 22, 74, d, 9); rect(-72, -8, 158, 18, d, 9); ell(-34, -40, 9, 18, "rgba(255,255,255,.5)", 0.4); }, { s, r });
  const spec = (x, y, r, w = 6) => { circ(x, y, r, "rgba(190,240,255,.12)"); g.beginPath(); g.arc(x, y, r, 0, TAU); g.strokeStyle = C.cream; g.lineWidth = w + 5; g.stroke(); g.strokeStyle = C.coralS; g.lineWidth = w; g.stroke(); line([[x - r, y - 2], [x - r - 24, y - 6]], C.coralS, w); line([[x - r * 0.45, y - r * 0.4], [x - r * 0.1, y - r * 0.65]], "#FFF", w * 0.7); };
  // the hornbill: joy = the pleased eye, gl = small glasses
  const horn = (x, y, s, f, t, o = {}) => { const { joy = 0, gl = 0, held = null, cheek = 0, ...b } = o; bird("hornbill", x, y, { s, f, t, ...b }); at2(x, y - (b.air || 0), () => { if (joy) { circ(26, -136, 24, C.navy); g.beginPath(); g.arc(26, -130, 13, Math.PI + 0.15, TAU - 0.15); g.lineWidth = 7; g.lineCap = "round"; g.strokeStyle = C.cream; g.stroke(); } if (cheek) { ell(14, -112, 13, 9, "rgba(255,94,91,.6)"); } if (gl) at2(0, -60 * (1 - gl), () => spec(27, -136, 25)); if (held) held(); }, { sx: s * f, sy: s, r: b.rot || 0 }); };
  const goose = (x, y, s, f, t, o = {}) => { const { hh = 0, gl = 0, held = null, ...b } = o, lk = b.look || [0.6, 0]; bird("goose", x, y, { s, f, t, ...b }); at2(x, y - (b.air || 0), () => { if (gl) { spec(38 + lk[0] * 3, -190, 27, 7); } if (hh) hat(29 + lk[0] * 3, -199, 0.56, hh); if (held) held(); }, { sx: s * f, sy: s, r: b.rot || 0 }); };
  const king = (x, y, s, f, t, o = {}) => { const { held = null, ...b } = o; bird("king", x, y, { s, f, t, ...b }); at2(x, y - (b.air || 0), () => { hat(10, -114, 0.66, C.coral, -0.08); if (held) held(); }, { sx: s * f, sy: s, r: b.rot || 0 }); };
  // ---------- things of this film ----------
  const cricket = (x, y, s, t, on = 1) => at2(x, y, () => { const v = on ? Math.sin(t * 46) : 0; [[-30, -20, -56, 0], [-12, -14, -20, 4], [10, -14, 14, 4]].forEach(([a, b, c2, d]) => line([[a, b], [(a + c2) / 2 - 10, b - 16], [c2, d]], "#1C7F4E", 6)); ell(-6, -24, 46, 19, "#22B08C", -0.08); at2(-14, -30, () => ell(-14, -8, 38, 11, "#BFF5E2", 0.1), { r: -0.18 - 0.09 * v }); at2(-10, -30, () => ell(-14, -10, 38, 11, "#8FE8C6", 0.1), { r: 0.02 + 0.09 * v }); circ(38, -34, 23, C.mint); eye(44, -40, 11, { look: [0.4, 0], shock: 0, lid: 0.35, blink: 0 }, "#22B08C"); line([[44, -56], [62, -86], [86, -92 + 5 * Math.sin(t * 5)]], "#1C7F4E", 4); line([[36, -56], [44, -92], [62, -108 + 5 * Math.sin(t * 5 + 1)]], "#1C7F4E", 4); g.beginPath(); g.arc(46, -30, 9, 0.3, 1.8); g.strokeStyle = C.ink; g.lineWidth = 4; g.stroke(); }, { s });
  const lines = (x, y, w, n, c = "#CFC9EE", d = 24, h = 11) => { for (let i = 0; i < n; i++) rect(x, y + i * d, w * [1, 0.82, 0.94, 0.6][i % 4], h, c, h / 2); };
  // the guard: our goose with a cap and a whistle
  const guard = (x, y, s, f, t, o = {}) => { const { whistle = 0, sal = 0, capy = 0, held = null, ...b } = o, lk = b.look || [0.6, 0]; bird("goose", x, y, { s, f, t, ...b }); at2(x, y - (b.air || 0), () => {
      at2(28 + lk[0] * 3, -201 - capy, () => { g.beginPath(); g.moveTo(-58, -20); g.bezierCurveTo(-112, -54, -84, -96, 0, -98); g.bezierCurveTo(84, -96, 112, -54, 58, -20); g.closePath(); fill("#D93A55"); ell(-34, -72, 46, 17, "#FF8A7D", -0.2); g.beginPath(); g.moveTo(-36, -6); g.quadraticCurveTo(40, 10, 110, 2); g.quadraticCurveTo(70, 34, -36, -6); fill(C.ink); rect(-62, -34, 124, 30, "#8E2340", 8); star(16, -52, 17, C.yel); }, { s: 0.52, r: -0.06 });
      if (whistle) { rect(74, -178, 34, 20, C.yel, 7); circ(80, -160, 14, C.yel); circ(80, -160, 6, C.yelS); }
      if (sal > 0) wing(4, -92, lerp(1.9, -1.12, sal), 86, C.goose, C.gooseS, C.ink); if (held) held();
    }, { sx: s * f, sy: s, r: b.rot || 0 }); };

  const BASE = FL + 72, WOOD = "#C98A4B", WOODS = "#8E5528", WOODL = "#E8B877", WARM = "#FFE08A", LOW = 1282;
  // a torch at the end of a wing: where the wing points, and where the light starts
  const aim = (x, y, s, tx, ty) => { const rx = x - 16 * s, ry = y - 78 * s, w = Math.atan2(ty - ry, tx - rx); return { w, px: rx + Math.cos(w) * 92 * s, py: ry + Math.sin(w) * 92 * s }; };
  const torch = (x, y, s, r, on = 1) => at2(x, y, () => { rect(-34, -11, 50, 22, C.ink, 8); rect(-20, -11, 8, 22, C.coral); poly([[14, -11], [38, -21], [38, 21], [14, 11]], "#5A5F9E"); rect(36, -22, 9, 44, on ? "#FFF3B0" : "#8C86C9", 4); }, { s, r });
  const beam = (x, y, tx, ty, w, a = 0.3) => { const q = Math.atan2(ty - y, tx - x) + Math.PI / 2, dx = Math.cos(q), dy = Math.sin(q); poly([[x - dx * 9, y - dy * 9], [x + dx * 9, y + dy * 9], [tx + dx * w, ty + dy * w], [tx - dx * w, ty - dy * w]], `rgba(255,243,176,${a})`); };
  const sweat = (x, y, t, s = 1) => { const q = mod(t * 1.3, 1); drop(x, y + 70 * q * q * s, s * Math.min(1, q * 5) * Math.min(1, (1 - q) * 4)); };

  // ---------- the tower: 18 floors, two of them tall; an extra little row of lights can go on in a tall one ----------
  const PF = 25, LOB = 38, EXH = 21, HF = 10, OF = 5, TW = 152, TX = 604, TY = FL + 62, TS = 0.94;
  const ROW = []; let yy = -LOB; const TALL = {}; for (let f = 0; f < 18; f++) { ROW.push([yy - PF + 5, f, 0]); if (f === HF || f === OF) { TALL[f] = yy; ROW.push([yy - PF - EXH + 7, f, 1]); yy -= EXH; } yy -= PF; }
  const TOP = yy, onRows = (of, hf) => ROW.filter(([, f, ex]) => !ex || (f === OF ? of : hf)), TC = "#6254CC", TD = "#3B2F92";
  const tower = (x, y, s, t, o = {}) => { const p = { n: 0, look: [-0.7, 0.4], shock: 0, zz: 0, lid: 0.42, open: 0, mouth: 1, joy: 0, shrug: 0, of: 1, hf: 0, r: 0, det: null, ...o }; ell(x, y + 3, 196 * s, 13 * s, "rgba(6,3,30,.45)"); at2(x, y, () => {
      [-1, 1].forEach((q) => { const a = [q * (TW - 6), -318], b = [q * (TW + lerp(30, 86, p.shrug)), lerp(-214, -372, p.shrug)]; limb(a, b, q * 26, lerp(0, 44, p.shrug), TD, 25); circ(b[0], b[1], 18, TC); });
      rect(-TW, TOP - 94, TW * 2, 94 - TOP, TD, [36, 36, 4, 4]); rect(-TW, TOP - 94, TW * 2 - 16, 94 - TOP, TC, [36, 24, 0, 4]); rect(-34, TOP - 112, 68, 22, TD, [8, 8, 0, 0]); line([[52, TOP - 92], [52, TOP - 136]], TD, 6); circ(52, TOP - 138, 7, Math.sin(t * TAU) > 0 ? C.coral : "#8E2340");
      let k = 0; ROW.forEach(([ry, f, ex]) => { const on = !ex || (f === OF ? p.of : p.hf) > 0; if (ex) { if (on) { if (!p.det) glow(66, ry + 7, 70, "#FFB35C", 0.5); [0, 1, 2].forEach((i) => rect(-28 + i * 50, ry, 40, 12, k < p.n ? "#FFF6C9" : "#FFB35C", 3)); } } else for (let i = 0; i < 5; i++) rect(-128 + i * 50, ry, 40, 15, k < p.n ? "#FFF6C9" : "#E3AE45", 3); if (on) k++; });
      rect(-40, -34, 70, 34, "#1B1450", [10, 10, 0, 0]); rect(-34, -29, 28, 29, WARM, [5, 0, 0, 0]); rect(-4, -29, 28, 29, WARM, [0, 5, 0, 0]);
      at2(-8, 0, () => mood(44, TOP - 50, 24, TOP - 14, t, TD, { sd: 0.4, zz: p.zz, joy: p.joy, open: p.open, mouth: p.mouth, o: { look: p.look, shock: p.shock, lid: p.lid } })); if (p.det) p.det();
    }, { s, r: p.r }); };
  // night over a sleeping town
  const STARS = []; for (let i = 0; i < 46; i++) STARS.push([W * rnd(i + 1), 40 + 780 * rnd(i + 60), 2 + 4 * rnd(i + 120), 1 + (i % 4)]);
  const sky = (t) => { back(["#0E0A36", "#43309F"], 720, TX); STARS.forEach(([x, y, r, k]) => spark(x, y, r * 2.4 * (0.62 + 0.38 * Math.sin((t * TAU * k * 5) / Q.film + x)), "#FFF6E3")); for (let i = 0; i < 9; i++) { const h = 110 + 170 * rnd(i + 21); rect(-30 + i * 126, FL - h, 112, h + 10, i % 2 ? "#251A6B" : "#2B1F78", [10, 10, 0, 0]); for (let j = 0; j < 4; j++) if (rnd(i * 7 + j) > 0.45) rect(-6 + i * 126 + (j % 2) * 44, FL - h + 26 + (j >> 1) * 40, 18, 16, "#7A62C9", 3); }
    at2(968, 690, () => { glow(0, 0, 150, "#FFF3C4", 0.35); circ(0, 0, 58, "#FFF3C4"); circ(-20, -22, 10, "#EBD9A0"); circ(26, 24, 7, "#EBD9A0"); shutEyes(19, 2, 11); smile(0, 24, 8, 1, 4); g.beginPath(); g.moveTo(-50, -30); g.quadraticCurveTo(-6, -118, 78, -66); g.quadraticCurveTo(48, -56, 44, -38); g.quadraticCurveTo(-6, -64, -50, -30); fill(C.coral); circ(80, -62, 12, C.cream); }, { r: 0.05 * Math.sin((t * TAU * 9) / Q.film) }); };
  const street = () => { ground("#2A1F70", "rgba(255,255,255,.16)"); for (let i = 0; i < 7; i++) rect(30 + i * 160, FL + 48, 84, 8, "rgba(255,255,255,.12)", 4); };
  // three decks of parked cars, asleep
  const CARC = ["#FF8A7D", "#FFC93C", "#7FA8FF", "#FF9CC8", "#4CE0B3"];
  const cars = (t, o = {}) => { const p = { zz: 1, look: [0, -0.9], n: 0, no: 0, joy: 0, ...o }; lower("#150F40"); for (let j = 0; j < 3; j++) { const y = LOW + j * 212; rect(-20, y + 166, W + 40, 24, "#0A0626"); rect(-20, y + 166, W + 40, 6, "#4A3F9C"); [27, 232, 437, 642, 847, 1052].forEach((x) => rect(x - 4, y + 34, 8, 132, "#221A5C")); }
    rows((x, y, q, i, j) => { const c = CARC[(q * 2 + j) % 5], d = mix(c, C.ink, 0.32), u = hopAt(t, q, p.n, p.joy, 0.7); ell(x, y + 167, 78, 7, "rgba(4,2,20,.6)"); at2(x, y + 166 - u, () => { [-54, 54].forEach((v) => rect(v - 14, -22, 28, 24, "#0A0626", 6)); poly([[-56, -66], [-38, -116], [38, -116], [56, -66]], d); poly([[-44, -68], [-31, -106], [31, -106], [44, -68]], "#BFE6FF"); poly([[-44, -68], [-31, -106], [-8, -106], [-20, -68]], "rgba(255,255,255,.4)"); rect(-78, -72, 156, 56, d, 20); rect(-78, -76, 156, 52, c, 20);
        if (p.zz) { [-46, 46].forEach((v) => { circ(v, -50, 18, mix(c, "#FFFFFF", 0.35)); g.beginPath(); g.arc(v, -54, 12, 0.3, Math.PI - 0.3); g.lineWidth = 5; g.lineCap = "round"; g.strokeStyle = C.ink; g.stroke(); }); smile(0, -40, 9, 1, 4); } else { [-46, 46].forEach((v) => eye(v, -50, 19, { look: [clamp(p.look[0] + (2 - i) * 0.2, -1, 1), p.look[1]], shock: p.n * 0.7, lid: 0, blink: blinkAt(t, q * 0.7) }, d)); if (p.n > 0.1) ell(0, -40, 9 + 5 * p.n, 5 + 8 * p.n, "#6E1B38"); else smile(0, -40, 9, p.no ? -1 : 1, 4); } rect(-20, -27, 40, 11, C.cream, 3); }, { r: p.no * 0.07 * Math.sin(t * 15 + q) });
      if (p.zz && q % 2 === 0) { const z = mod((t * 13) / Q.film * 1.6 + q * 0.21, 1); g.save(); g.globalAlpha *= 0.9 * Math.min(1, (1 - z) * 3, z * 6); text("z", x + 34 + 20 * z, y + 40 - 46 * z, 24 + 14 * z, "#B7AEF0"); g.restore(); } }); };
  // the goose in front of the tower, counting. q = how many rows so far (can be between two)
  function outside(t, o = {}) {
    const p = { u: t, q: 1, of: 1, hf: 0, tw: {}, cars: {}, gx: 186, gf: 1, walk: 0, g: {}, beam: 1, tagc: C.cream, tag: null, tags: 1, jit: 0, ...o }, rs = onRows(p.of, p.hf), k = clamp(p.q - 1, 0, rs.length - 1), a = Math.floor(k), ry = TY + TS * (lerp(rs[a][0], rs[Math.min(a + 1, rs.length - 1)][0], k - a) + 7) + p.jit, n = Math.round(p.q);
    sky(p.u); street(); tower(TX, TY, TS, p.u, { n: p.beam ? n : 0, of: p.of, hf: p.hf, ...p.tw }); const gy = BASE, gs = 1.78, A = aim(p.gx, gy, gs, TX - TS * TW + 60, ry); if (p.beam && p.gf > 0) beam(A.px, A.py, TX + TS * 118, ry, 26, 0.34);
    guard(p.gx, gy, gs, p.gf, p.u, { look: [0.8, clamp((ry - 760) / 260, -1, 0.6)], whistle: 1, ...(p.beam && p.gf > 0 ? { w: A.w } : { w: 1.5 }), air: p.walk ? 12 * Math.abs(Math.sin(p.u * 13)) : 0, rot: p.walk ? 0.05 * Math.sin(p.u * 13) : 0, ...p.g }); if (p.beam && p.gf > 0) torch(A.px - Math.cos(A.w) * 10, A.py - Math.sin(A.w) * 10, 1.1, A.w);
    if (p.beam && p.tags > 0) { tag(p.tag || String(n), TX + TS * TW + 96, clamp(ry, 560, 1036), 62, p.tagc, C.ink, { s: p.tags }); } cars(p.u, p.cars);
  }

  // ---------- 1. one, two, three ... nineteen ----------
  function count(t) {
    const F0 = at("vo01", 4) + 0.08, N = at("vo01", 9) - 0.02, q = t < F0 ? lerp(1, 18, clamp((t - 0.12) / (F0 - 0.12))) : lerp(18, 19, pr(t, N - 0.16, 0.16)), up = t >= N, n = hit(t, N, 0.8);
    outside(t, { q, tags: 1 + 0.35 * Math.max(hit(t, F0, 0.3), n), tagc: up ? C.coral : t > F0 ? C.mint : C.cream, tag: up ? "19?" : null, tw: { shrug: pr(t, N + 0.12, 0.34, E.back), shock: 0, lid: up ? 0.12 : 0.42, look: up ? [-0.8, 0.5] : [-0.7, 0.4], open: 0.3 * n, mouth: up ? -1 : 1, r: 0.006 * Math.sin(t * 40) * n }, cars: { zz: up ? 0 : 1, n: 0.9 * n, look: [0, -0.95] }, g: { shock: up ? 0.75 : 0, open: up ? 0.7 * hit(t, N, 1.4) : 0.25 * Math.abs(Math.sin(t * 20)) * (t < F0 ? 1 : 0), capy: 46 * hit(t, N + 0.02, 0.5) } });
    burst(TX + TS * TW + 96, 566, 110, t, N, C.yelL, 12); badge(TX + TS * TW + 182, 560, 34, 1, pr(t, F0 + 0.3, 0.28, E.back) * (1 - pr(t, N - 0.12, 0.1)));
  }

  // ---------- 2. the lift says eighteen ----------
  function lobby(t) {
    const a = w1("vo02", 0), L = w1("vo02", 1), E8 = w1("vo02", 3), G = w1("vo02", 5), N9 = w1("vo02", 7), D = N9 + 0.42, dir = t < G - 0.1 ? -1 : 1, nl = hit(t, E8, 0.6), nr = hit(t, N9, 0.6);
    back(["#0F5E70", "#8CEBDD"], 760); for (let i = 0; i < 7; i++) rect(i * 170 - 20, 470, 6, FL - 470, "rgba(6,50,60,.12)"); ground("#0B4452");
    // the lift
    ell(222, BASE + 2, 190, 12, "rgba(4,30,40,.4)"); rect(52, 560, 340, BASE - 560, "#5A6A8E", [26, 26, 0, 0]); rect(52, 560, 326, BASE - 560, "#8CA0C8", [26, 26, 0, 0]); rect(86, 700, 258, BASE - 700, "#3A4568"); [0, 1].forEach((i) => { rect(90 + i * 126, 704, 124, BASE - 704, "#C9D5EE"); rect(90 + i * 126, 704, 18, BASE - 704, "rgba(255,255,255,.45)"); });
    rect(112, 584, 206, 96, C.ink, 16); at2(215, 632, () => text("18", 0, 27, 78, "#FF6B5E"), { s: 1 + 0.22 * nl }); [[-26, 0], [26, 0]].forEach(([d]) => eye(215 + d * 1.6, 758, 22, { look: [dir < 0 ? 0.8 : 0.9, 0.2], shock: 0, lid: 0.3, blink: blinkAt(t, 1) }, "#C9D5EE")); smile(215, 796, 14, 1, 6);
    // the window on the night
    rect(706, 548, 330, 446, "#0B4452", 22); clip(() => box(720, 562, 302, 418, 14), () => { rect(700, 540, 340, 460, "#1A1258"); halo(871, 800, [260, 180], ["#2A1F78", "#3B2C98"]); STARS.slice(0, 22).forEach(([x, y, r], i) => circ(716 + mod(x, 310), 560 + mod(y, 400), r * 0.6, "rgba(255,246,227,.8)")); tower(871, 976, 0.62, t, { n: t > N9 - 0.05 ? 19 : 0, look: [-0.9, 0.3], lid: 0.2, shrug: pr(t, N9 + 0.1, 0.3, E.back) }); }); line([[871, 562], [871, 980]], "rgba(11,68,82,.0)", 1); rect(690, 984, 362, 26, "#0E5464", 8);
    const k = pr(t, N9 - 0.06, 0.3, E.back); if (k > 0) at2(950, 600, () => { circ(0, 5, 62, "rgba(4,30,40,.4)"); circ(0, 0, 62, C.yel); text("19", 0, 24, 70, C.ink); }, { s: k * (1 + 0.15 * nr), r: 0.1 }); burst(950, 600, 90, t, N9, C.yelL);
    const c2 = pr(t, D, 0.3, E.back); guard(546, BASE, 1.95, dir, t, { look: [0.85, t > D ? -0.6 : -0.35], shock: 0.5 * Math.max(nl, nr) + (t > D ? 0.2 : 0), capy: 70 * c2 + 14 * Math.sin(t * 9) * c2, w: t > D ? -1.2 + 0.12 * Math.sin(t * 16) : 1.7, open: 0.3 * Math.max(nl, nr), whistle: 1 }); if (t > D) [0, 1, 2].forEach((i) => { const q = pr(t, D + 0.08 + i * 0.1, 0.2, E.back); at2([418, 452, 672][i], [640, 540, 560][i], () => text("?", 0, 20, 74, [C.yel, C.cream, C.coralL][i], { sh: C.ink }), { s: q, r: (i - 1) * 0.2 }); });
    // the buttons: 4 to 18, and no other
    lower("#5E6F96"); rect(24, 1252, 1032, 640, "#46557A", 36); rect(36, 1258, 1008, 622, "#7E92BC", 30); const NUM = [14, 15, 16, 17, 18, 9, 10, 11, 12, 13, 4, 5, 6, 7, 8]; rows((x, y, q, i) => { const m = NUM[q], hot = m === 18 && t > E8 - 0.05, u = hopAt(t, q, Math.max(nr, 0), 0, 0.6); circ(x, y + 94, 90, "#5A6A8E"); circ(x, y + 88 - u * 0.4, 84, hot ? C.yel : "#EAF0FF"); circ(x, y + 82 - u * 0.4, 76, hot ? C.yelL : "#FFFFFF"); at2(x, y + 82 - u * 0.4, () => { eyes(24, -30, 15, t, hot ? C.yelS : "#C9D5EE", { sd: q * 0.7, o: { look: [clamp((2 - i) * 0.3 + (t > N9 ? 0.5 * Math.sin(t * 9 + q) : 0), -1, 1), -0.8], shock: 0.6 * nr } }); text(String(m), 0, 48, 58, C.ink); }); if (t > N9 + 0.1 && q % 4 === 1) { const z = pr(t, N9 + 0.1 + (q % 3) * 0.08, 0.2, E.back); text("?", x + 74, y + 26, 54 * z, C.coral, { sh: C.ink }); } });
  }

  // ---------- things in the room ----------
  const sofa = (x, y, s, c = C.coral) => { const d = mix(c, C.ink, 0.3), l = mix(c, "#FFFFFF", 0.2); ell(x, y + 2, 205 * s, 12 * s, "rgba(20,10,60,.35)"); at2(x, y, () => { [-140, 140].forEach((q) => rect(q - 9, -26, 18, 27, C.ink, 5)); rect(-168, -184, 336, 130, d, 36); rect(-168, -190, 336, 120, c, 36); rect(-150, -116, 300, 66, d, 18); [0, 1].forEach((i) => rect(-148 + i * 150, -124, 146, 62, l, 20)); rect(-172, -58, 344, 34, d, 12); [-1, 1].forEach((q) => { rect(q * 176 - 32, -138, 64, 114, d, 26); rect(q * 176 - 32, -144, 64, 104, c, 26); }); }, { s }); };
  const lampo = (x, y, s, t, on, o = {}) => { if (s <= 0) return; if (on > 0) glow(x, y - 86 * s, 230 * s, WARM, 0.75 * on); at2(x, y, () => { rect(-26, -10, 52, 12, WOODS, 6); rect(-5, -66, 10, 60, WOOD); poly([[-50, -54], [50, -54], [30, -122], [-30, -122]], mix("#B86F12", C.yel, on)); poly([[-50, -54], [50, -54], [48, -62], [-48, -62]], mix("#8A4A12", WARM, on)); face(15, -92, 10, -73, t, C.yelS, { sd: 0.9, joy: o.joy || 0, open: o.open || 0, o: { look: o.look || [-0.6, 0.3], shock: o.shock || 0, lid: on ? 0 : 0.5 } }); }, { s }); };
  const plant = (x, y, s, t) => at2(x, y, () => { [-0.5, 0, 0.5].forEach((r) => at2(0, -30, () => ell(0, -26, 9, 26, r ? C.mintS : C.mint), { r: r + 0.06 * Math.sin(t * 3) })); poly([[-22, -34], [22, -34], [16, 0], [-16, 0]], C.coral); rect(-25, -40, 50, 11, C.coralS, 4); }, { s });
  const bed = (x, y, s, o = {}) => at2(x, y, () => { const c = o.c || "#7FA8FF"; rect(-150, -30, 300, 24, WOODS, 6); [-134, 128].forEach((q) => rect(q, -10, 12, 12, C.ink, 3)); rect(134, -112, 20, 100, WOODS, 8); rect(-146, -58, 284, 34, "#FFFDF6", 12); rect(66, -84, 72, 36, "#FFFDF6", 14); rect(66, -56, 72, 8, "#CFC9EE", 4); if (o.who) o.who(); rect(-150, -74, 214, 50, mix(c, C.ink, 0.25), 14); rect(-150, -78, 214, 46, c, 14); [0, 1, 2].forEach((i) => circ(-110 + i * 64, -56, 9, "rgba(255,255,255,.5)")); }, { s });
  const book = (x, y, w, h, c, r = 0) => at2(x, y, () => { rect(-w / 2, -h, w, h, mix(c, C.ink, 0.25), 5); rect(-w / 2, -h, w - 7, h, c, 5); rect(-w / 2 + 6, -h + 12, w - 19, 7, C.cream, 3); }, { r });
  // the living room from the side, with a second level that can be built. pk(i) = plank i, st(i) = step i, 0 to 1
  const PY = 746, SX = 262, SW = 42, SH = (BASE - PY) / 6;
  const den = (t, o = {}) => { const one = () => 1, p = { pal: ["#2B6F9C", "#C6EEF2"], gc: "#7A4A30", pk: one, st: one, rail: 1, plant: 1, bed: 1, lamp: 1, on: 1, sofa: 1, who: null, lamo: {}, win: "#FFF3C4", ...o };
    back(p.pal, 700, 700); for (let i = 0; i < 9; i++) rect(-20 + i * 130, 470, 5, FL - 470, "rgba(255,255,255,.10)"); rect(-20, FL - 26, W + 40, 28, "rgba(255,255,255,.35)"); ground(p.gc);
    at2(134, 0, () => { rect(-84, 506, 168, 336, "#FFFDF6", 16); rect(-70, 520, 140, 308, p.win, 8); rect(-5, 520, 10, 308, "#FFFDF6"); rect(-70, 668, 140, 10, "#FFFDF6"); });
    if (p.sofa) { sofa(770, BASE, 0.94, C.coral); at2(560, BASE, () => plant(0, 0, 1.5, t)); }
    for (let i = 0; i < 6; i++) { const k = p.st(i); if (k <= 0) continue; at2(SX + (i + 0.5) * SW, BASE, () => { const h = (i + 1) * SH; rect(-SW / 2, -h, SW + 1, h, i % 2 ? "#A76A38" : "#B4763F"); rect(-SW / 2 - 6, -h, SW + 10, 15, WOODL, 5); }, { sx: 1, sy: k }); }
    if (p.pk(5) > 0) { rect(986, PY + 20, 26, BASE - PY - 20, WOODS); rect(986, PY + 20, 9, BASE - PY - 20, WOOD); }
    for (let i = 0; i < 6; i++) { const k = p.pk(i); if (k <= 0) continue; const x = SX + 6 * SW + i * 100; at2(x + 50, PY - 210 * (1 - k), () => { rect(-50, 8, 101, 28, WOODS); rect(-50, 0, 101, 26, i % 2 ? WOOD : "#D69A5B", 2); rect(-50, 0, 101, 8, WOODL); circ(-34, 18, 4, WOODS); circ(34, 18, 4, WOODS); }, { r: 0.16 * (1 - k) * (i % 2 ? 1 : -1) }); }
    if (p.plant > 0) plant(556, PY, 0.95 * p.plant, t); if (p.bed > 0) bed(772, PY - 190 * (1 - Math.min(p.bed, 1)), 0.98, { who: p.who }); if (p.lamp > 0) { rect(958, PY - 44, 62, 44, WOODS, 6); rect(958, PY - 48, 62, 12, WOOD, 5); lampo(989, PY - 48, 0.92 * p.lamp, t, p.on, p.lamo); }
    if (p.rail > 0) at2(0, PY, () => { for (let i = 0; i < 10; i++) rect(520 + i * 60, -46, 9, 46, WOODL, 3); rect(512, -54, 580, 12, WOODL, 6); rect(512, -46, 580, 4, WOODS); }, { sx: 1, sy: p.rail }); };

  // ---------- 3. a very tall room, a very small bird, an idea ----------
  function hall(t) {
    const UP = w1("vo03", 7), HI = w1("vo03", 8), LO = w1("vo03", 10), ID = w1("vo03", 14), cy = 1016 * E.io(clamp((t - HI + 0.12) / (ID - HI - 0.14))), on = pr(t, ID, 0.1), n = hit(t, ID, 0.7);
    rect(-20, -20, W + 40, H + 40, "#167A8C"); g.save(); g.translate(0, cy);
    for (let j = 0; j < 9; j++) rect(-20, -560 + j * 190, W + 40, 191, mix("#0F5F78", "#7FE0D2", j / 8)); for (let i = 0; i < 8; i++) rect(20 + i * 146, -520, 62, FL + 520, "rgba(255,255,255,.07)");
    rect(-20, -1200, W + 40, 676, "#0A3F52"); rect(-20, -540, W + 40, 26, "#E9FFF8"); rect(-20, -514, W + 40, 12, "rgba(6,40,60,.3)");
    // the long window, the long giraffe
    rect(806, -90, 226, 770, "#FFFDF6", 24); clip(() => box(824, -72, 190, 734, 14), () => { rect(820, -80, 200, 750, "#FFE08A"); halo(918, 560, [320, 210, 100], ["#FFD06A", "#FFC93C", "#FFF3C4"]); cloud(880 + 12 * Math.sin(t), 120, 1); cloud(930 - 12 * Math.sin(t), 330, 0.8); }); rect(914, -72, 10, 734, "#FFFDF6"); [110, 300, 490].forEach((y) => rect(824, y, 190, 10, "#FFFDF6"));
    rect(66, -60, 232, 780, WOODS, 14); rect(84, -42, 196, 744, "#FFD9A8", 6); clip(() => box(84, -42, 196, 744, 6), () => { ell(150, 720, 120, 120, C.yel); poly([[150, 640], [206, 640], [196, 70], [160, 70]], C.yel); [[176, 600, 20], [168, 500, 16], [186, 420, 18], [170, 330, 14], [184, 250, 15], [172, 170, 12]].forEach(([x, y, r]) => circ(x, y, r, C.yelS)); at2(184, 52, () => { [-16, 14].forEach((q) => { line([[q, -36], [q, -66]], C.yelS, 7); circ(q, -70, 9, WOODS); }); ell(6, 0, 50, 42, C.yel); ell(38, 18, 32, 24, "#FFE9B8"); [-18, 16].forEach((q) => eye(q, -8, 12, { look: [0.7, cy > 500 ? -0.8 : 0.8], shock: 0, lid: 0.2, blink: blinkAt(t, 2) }, C.yelS)); smile(36, 22, 10, 1, 4); }); });
    // air, lots of it
    cloud(500, 250, 1.3, "rgba(255,255,255,.8)"); cloud(640 + 26 * Math.sin(t * 0.9), -40, 1.1, "rgba(255,255,255,.7)"); cloud(420, -210, 0.9, "rgba(255,255,255,.65)");
    const pk = clamp((t - LO + 0.55) / 1.3), bob = (1 - pk) * pr(t, UP - 1.4, 0.5), px = lerp(lerp(120, 340, pr(t, UP - 1.75, 0.7)), 860, pk) + 26 * bob * Math.sin(t * 1.7), py = lerp(-60, 90, pr(t, UP - 1.75, 0.7)) - 150 * pk + 20 * bob * Math.sin(t * 3.4); g.save(); g.setLineDash([16, 18]); line([[320, 110], [px - 60, py + 18]], "rgba(255,255,255,.7)", 7); g.restore(); at2(px, py, () => { poly([[92, 0], [-70, -46], [-40, 4]], "#FFFDF6"); poly([[92, 0], [-40, 4], [-64, 44]], "#CFC9EE"); poly([[92, 0], [-40, 4], [-46, 30], [-22, 14]], "#A9A0DC"); }, { r: -0.28, s: 1.1 });
    // far, far up: the bulb
    line([[540, -514], [540, -372]], C.ink, 9); if (on) { glow(540, -246, 520, "#FFF3B0", 0.8); for (let i = 0; i < 14; i++) { const an = (i / 14) * TAU + t * 0.5; line([[540 + Math.cos(an) * 158, -246 + Math.sin(an) * 158], [540 + Math.cos(an) * (196 + 16 * Math.sin(t * 9 + i)), -246 + Math.sin(an) * (196 + 16 * Math.sin(t * 9 + i))]], C.yelL, 13); } } at2(540, -372, () => { rect(-36, -8, 72, 62, "#5A5F9E", 12); [8, 26].forEach((y) => rect(-40, y, 80, 9, "#8C86C9", 4)); circ(0, 126, 96, on ? C.yelS : "#5E8E9E"); circ(0, 122, 90, on ? C.yel : "#8FBCC6"); ell(-34, 88, 16, 26, "rgba(255,255,255,.6)", 0.5); at2(0, 126, () => mood(32, -4, 21, 36, t, on ? C.yelS : "#5E8E9E", { zz: !on, joy: on && t > ID + 0.25 ? 1 : 0, open: on ? 0.5 + 0.4 * n : 0, o: { look: [0, 0.8], shock: 0.6 * n } })); }, { r: 0.05 * Math.sin(t * 2.4), s: 1 + 0.12 * n });
    // the floor, the sofa, the bird
    rect(-20, FL - 34, W + 40, 34, "rgba(255,255,255,.5)"); ground("#8A5230"); sofa(560, BASE, 1.5, C.coral); const lk = t > w1("vo03", 6) - 0.05; rect(352, BASE - 252, 118, 40, "#FFF6E3", 16); [0, 1].forEach((i) => { const f = 7 * Math.sin(t * 2.6 + i * 1.4); line([[664, BASE - 236], [742, BASE - 246 + i * 12], [772 + f, BASE - 282 + i * 10]], C.billS, 12); line([[772 + f, BASE - 282 + i * 10], [790 + f, BASE - 296 + i * 10]], C.billS, 12); }); horn(676, BASE - 236, 1.56, 1, t, { rot: -1.36, legs: false, look: lk ? [0.95, 0.1] : [0.2, 0.6], joy: 0, open: lk && t > UP ? 0.28 : 0, w: 2.0 + 0.1 * Math.sin(t * 2.2), shock: 0, lid: lk ? 0 : 0.55 }); at2(560, BASE, () => { const l = mix(C.coral, "#FFFFFF", 0.2), d = mix(C.coral, C.ink, 0.3); rect(-150, -112, 300, 62, d, 16); [0, 1].forEach((i) => rect(-150 + i * 150, -118, 150, 58, l, 16)); line([[0, -112], [0, -66]], d, 4); rect(-172, -58, 344, 34, d, 12); [-1, 1].forEach((q) => { rect(q * 176 - 32, -138, 64, 114, d, 26); rect(q * 176 - 32, -144, 64, 104, C.coral, 26); }); }, { s: 1.5 });
    // the family below
    lower("#4B2A66"); for (let j = 0; j < 3; j++) rect(-20, LOW + j * 212 + 178, W + 40, 16, "#2E1744"); rows((x, y, q, i, j) => { const c = PAX[(q * 5 + 2) % 6]; rect(x - 86, y + 74, 172, 104, mix(c, C.ink, 0.45), 26); blob(x, y + 92, 54, c, t, q * 0.7, { o: { look: [0.1, -0.9] } }); rect(x - 92, y + 136, 184, 46, mix(c, C.ink, 0.35), 18); });
    g.restore();
  }

  // ---------- 4. plank by plank ----------
  const TOOLS = [ // small faces with a trade
    (t, q) => { rect(-9, -20, 18, 104, WOOD, 6); rect(-54, -66, 92, 50, "#8C97BC", 10); poly([[38, -66], [66, -48], [66, -34], [38, -16]], "#6A7499"); eyes(17, -44, 12, t, "#6A7499", { sd: q, o: { look: [0, -0.7] } }); },
    (t, q) => { poly([[-30, -70], [30, -70], [14, 86], [-14, 86]], "#C9D5EE"); for (let i = 0; i < 7; i++) poly([[30 - i * 2.3, -60 + i * 20], [42 - i * 2.3, -50 + i * 20], [28 - i * 2.3, -40 + i * 20]], "#C9D5EE"); rect(-40, -96, 80, 44, C.coral, 14); eyes(16, -30, 11, t, "#9FB0D4", { sd: q, o: { look: [0, -0.7] } }); },
    (t, q) => { circ(0, 0, 66, C.yelS); circ(0, -4, 62, C.yel); rect(44, 34, 46, 18, C.cream, 4); rect(84, 34, 10, 28, C.ink, 3); face(20, -14, 14, 18, t, C.yelS, { sd: q, o: { look: [0, -0.7] } }); },
    (t, q) => { rect(-10, 0, 20, 84, C.mintS, 8); rect(-46, -84, 92, 62, "#8A4A26", [6, 6, 0, 0]); for (let i = 0; i < 6; i++) rect(-44 + i * 15, -88 - (i % 2) * 8, 12, 26, C.cream, 3); rect(-50, -40, 100, 42, C.mint, 10); eyes(18, -20, 12, t, C.mintS, { sd: q, o: { look: [0, -0.7] } }); },
    (t, q) => { rect(-22, -90, 44, 84, C.coral, 16); rect(-6, -10, 12, 84, "#C9D5EE"); poly([[-10, 70], [10, 70], [6, 92], [-6, 92]], "#8C97BC"); eyes(11, -56, 10, t, C.coralS, { sd: q, o: { look: [0, -0.7] } }); }];
  function build(t) {
    const a = w1("vo04", 0) - 0.34, PL = w1("vo04", 1), BD = w1("vo04", 4), ST = w1("vo04", 6), LA = w1("vo04", 9), pk = (i) => pr(t, a + 0.24 + i * 0.13, 0.17, E.in), T = (i) => a + 0.41 + i * 0.13, busy = t < T(5) + 0.05, tea = t > ST + 0.5, any = Math.max(...[0, 1, 2, 3, 4, 5].map((i) => hit(t, T(i), 0.16)));
    den(t, { pal: ["#C25A2E", "#FFE39A"], gc: "#6E3322", win: "#BFEFFF", pk, st: (i) => pr(t, ST - 0.1 + i * 0.07, 0.2, E.back), rail: pr(t, ST + 0.3, 0.3, E.back), plant: pr(t, ST + 0.52, 0.3, E.back), bed: t < BD - 0.2 ? 0 : pr(t, BD - 0.2, 0.2, E.in), lamp: pr(t, LA - 0.1, 0.32, E.back), on: pr(t, LA + 0.18, 0.08), lamo: { joy: t > LA + 0.5 ? 1 : 0, look: [-0.8, 0.4], shock: 0.4 * hit(t, LA + 0.18, 0.5) } });
    for (let i = 0; i < 6; i++) burst(SX + 6 * SW + 50 + i * 100, PY + 12, 62, t, T(i), "#FFF6E3", 7); poof(772, PY - 10, 120, t, BD + 0.02); burst(989, PY - 130, 74, t, LA + 0.18, C.yelL, 12);
    const saw = t < PL + 0.05, sx = 20 * Math.sin(t * 30); if (saw) { rect(236, BASE - 96, 190, 20, WOODL, 4); [262, 392].forEach((x) => line([[x, BASE - 78], [x, BASE - 2]], WOODS, 13)); }
    horn(150, BASE, 1.62, 1, t, { look: tea ? [0.7, -0.6] : [0.9, busy ? -0.1 : -0.5], w: tea ? -0.42 : saw ? 0.35 + 0.012 * sx : lerp(-1.25, 0.05, any), joy: t > LA + 0.25 ? 1 : 0, cheek: t > LA + 0.25 ? 1 : 0, open: 0.22 * any, held: () => { hat(10, -166, 0.62, C.yel, -0.12);
      if (saw) at2(66 + sx * 0.5, -72, () => { rect(-26, -12, 34, 30, C.coral, 8); poly([[8, -10], [96, -2], [96, 10], [8, 16]], "#C9D5EE"); }, { r: 0.12 }); else if (!tea) { const w = lerp(-1.25, 0.05, any); at2(-14 + Math.cos(w) * 72, -98 + Math.sin(w) * 72, () => { rect(-6, -62, 12, 72, WOOD, 4); rect(-30, -84, 58, 28, "#8C97BC", 7); }, { r: w + 1.1 }); } else at2(56, -128, () => { rect(-22, -20, 44, 40, C.cream, [4, 4, 14, 14]); rect(-22, -20, 44, 9, "#B8703C", 4); g.beginPath(); g.arc(24, -1, 11, -1.4, 1.4); g.strokeStyle = C.cream; g.lineWidth = 6; g.stroke(); smoke(0, -26, t, 3, 54, "rgba(255,255,255,.75)", 0.42); }); } });
    if (saw) for (let i = 0; i < 6; i++) { const q = mod(t * 3 + i / 6, 1); circ(330 + 40 * q * Math.cos(i), BASE - 70 + 60 * q, 5 * (1 - q), "#FFE9B8"); }
    lower("#7A2F2A"); rect(-20, FL + 84, W + 40, 900, "#8E3B30"); for (let j = 0; j < 9; j++) for (let i = 0; i < 12; i++) circ(40 + i * 91, 1262 + j * 76, 5, "rgba(40,8,20,.35)"); rows((x, y, q, i, j) => { line([[x, y - 16], [x, y + 10]], C.ink, 7); at2(x, y + 92 - 16 * any * (q % 2) - 12 * hit(t, LA + 0.18, 0.4), () => TOOLS[(q + j * 2) % 5](t, q * 0.7), { r: 0.07 * Math.sin(t * 4 + q) + 0.05 * any, s: 0.96 }); });
  }

  // ---------- 5. a law comes down the stairs ----------
  function law(t) {
    const a = w1("vo05", 0), BU = w1("vo05", 1), LW = w1("vo05", 3), AN = w1("vo05", 6), LV = w1("vo05", 8), r0 = BU + 0.02, kk = clamp((t - r0) / 1.0), path = [[1120, PY], [SX + 6 * SW + 6, PY]]; for (let i = 5; i >= 0; i--) { path.push([SX + i * SW - 4, BASE - (i + 1) * SH]); path.push([SX + i * SW - 4, BASE - i * SH]); } path.push([238, BASE]);
    den(t, { pal: ["#3B2A8C", "#C59BF0"], gc: "#4A2A5E", win: "#2B1F78", lamo: { look: [-0.9, 0.3], shock: 0.5 * hit(t, r0, 1.2), joy: t < r0 ? 1 : 0 } });
    // how far the paper has come, along the path
    const seg = path.slice(1).map((q, i) => Math.hypot(q[0] - path[i][0], q[1] - path[i][1])), tot = seg.reduce((x, y) => x + y, 0), L = tot * (0.35 * kk + 0.65 * E.io(kk)); let d = 0, tip = path[0]; const pts = [path[0]]; for (let i = 0; i < seg.length; i++) { if (d + seg[i] <= L) { pts.push(path[i + 1]); tip = path[i + 1]; d += seg[i]; } else { const k = (L - d) / seg[i]; tip = [lerp(path[i][0], path[i + 1][0], k), lerp(path[i][1], path[i + 1][1], k)]; pts.push(tip); break; } }
    if (kk > 0) { g.lineJoin = "round"; line(pts.map(([x, y]) => [x, y - 5]), "#CFC9EE", 26); line(pts.map(([x, y]) => [x, y - 9]), "#FFFDF6", 20); let m = 0; for (let i = 0; i < pts.length - 1; i++) { const A = pts[i], B = pts[i + 1], l = Math.hypot(B[0] - A[0], B[1] - A[1]); for (let z = 14; z < l - 10; z += 30) { const x = lerp(A[0], B[0], z / l), y = lerp(A[1], B[1], z / l); if (m++ % 5 < 4) at2(x, y - 9, () => rect(-10, -3, 20, 6, "#8C86C9", 3), { r: Math.atan2(B[1] - A[1], B[0] - A[0]) }); } }
      if (kk < 1) { const hop = 18 * Math.abs(Math.sin(L / 40)); circ(tip[0] - 14, tip[1] - 34 - hop, 34, "#CFC9EE"); circ(tip[0] - 14, tip[1] - 37 - hop, 32, "#FFFDF6"); g.beginPath(); for (let i = 0; i < 40; i++) { const an = i * 0.42 - L / 34, rr = 27 * (1 - i / 44); i ? g.lineTo(tip[0] - 14 + Math.cos(an) * rr, tip[1] - 37 - hop + Math.sin(an) * rr) : g.moveTo(tip[0] - 14 + Math.cos(an) * rr, tip[1] - 37 - hop + Math.sin(an) * rr); } g.strokeStyle = "#8C86C9"; g.lineWidth = 4; g.stroke(); } }
    // floor one, floor two
    [[LV - 0.36, "LEVEL 2", 800, 660, C.coral, "#FFF"], [LW, "LEVEL 1", 800, 960, C.cream, C.ink]].forEach(([T, s, x, y, b, f]) => tag(s, x, y, 50, b, f, { s: pr(t, T - 0.05, 0.3, E.back) * (1 + 0.12 * (b === C.coral ? hit(t, LV, 0.5) : 0)) })); burst(800, 660, 160, t, LV - 0.32, C.yelL, 12);
    horn(112, BASE, 1.45, 1, t, { look: t < r0 ? [0.4, 0] : kk < 1 ? [0.9, clamp((tip[1] - 900) / 200, -0.8, 0.7)] : [0.9, 0.2], joy: t < r0 ? 1 : 0, cheek: t < r0 ? 1 : 0, shock: t > r0 ? 0.35 + 0.4 * hit(t, r0 + 1, 1) : 0, open: t > r0 ? 0.3 : 0.05, w: t < r0 ? -0.42 : 1.8, held: () => { if (t < r0 + 0.1) at2(56, -128, () => { rect(-22, -20, 44, 40, C.cream, [4, 4, 14, 14]); rect(-22, -20, 44, 9, "#B8703C", 4); }); } });
    const up = pr(t, r0 + 0.98, 0.3, E.back); if (up > 0) at2(352, BASE - 6, () => { rect(-92, -232, 190, 232, "rgba(20,10,60,.35)", 10); rect(-96, -238, 190, 236, "#FFFDF6", 10); rect(-96, -238, 190, 58, C.coral, [10, 10, 0, 0]); text("BY-LAW 28", 0, -198, 34, "#FFF"); lines(-74, -160, 148, 5, "#CFC9EE", 27, 11); }, { sx: 1, sy: up });
    if (t < r0 + 0.1) [0, 1].forEach((i) => { const q = mod(t * 0.9 + i * 0.5, 1); heart(210 + 30 * i + 14 * Math.sin(q * 6), 760 - 130 * q, 0.55 * Math.min(1, q * 5) * (1 - q), "#FF9CC8"); });
    lower("#2E1F6B"); for (let j = 0; j < 3; j++) { const y = LOW + j * 212; rect(-20, y + 180, W + 40, 16, "#8A5BC9"); rect(-20, y - 18, W + 40, 198, j % 2 ? "#33237A" : "#3A2986"); } rows((x, y, q, i, j) => { const c = ["#D93A55", "#22B08C", "#F2A01E", "#5B8CFF", "#C45FD0"][(q * 2 + j) % 5], u = hopAt(t, q, hit(t, LV, 0.6), 0, 0.5); book(x - 70, y + 180, 34, 130 + 24 * rnd(q), mix(c, "#FFFFFF", 0.25), -0.06); at2(x + 16, y + 180 - u, () => { rect(-58, -168, 122, 168, mix(c, C.ink, 0.35), 8); rect(-58, -168, 112, 168, c, 8); rect(54, -160, 9, 152, C.cream); face(24, -96, 16, -50, t, mix(c, C.ink, 0.3), { sd: q * 0.7, o: { look: [clamp((1.5 - i) * 0.3, -1, 1), -0.8], lid: 0.15 } }); spec(-24, -96, 23, 5); spec(24, -96, 23, 5); text("LAW", -2, -134, 26, C.cream); }); });
  }

  // ---------- 6. two frames, nothing in them ----------
  const tickPath = (s) => [[-60 * s, 4 * s], [-16 * s, 52 * s], [70 * s, -54 * s]];
  const frame = (x, y, w, h, t, o = {}) => at2(x, y, () => { line([[-w * 0.3, -h / 2 + 6], [0, -h / 2 - 44], [w * 0.3, -h / 2 + 6]], "#5B2A3E", 5); circ(0, -h / 2 - 46, 8, C.ink); rect(-w / 2 + 6, -h / 2 + 10, w, h, "rgba(40,10,40,.35)", 10); rect(-w / 2, -h / 2, w, h, o.c || C.yelS, 10); rect(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16, C.yel, 7); rect(-w / 2 + 24, -h / 2 + 24, w - 48, h - 48, "#FFF6E3", 4); if (o.dr) o.dr(); }, { s: o.s === undefined ? 1 : o.s, r: o.r || 0 });
  function yeses(t) {
    const TWO = w1("vo06", 3), YE = w1("vo06", 5), A = w1("vo06", 6), AU = w1("vo06", 9), B = w1("vo06", 10), MA = w1("vo06", 13), CK = fin("vo06") + 0.06, tilt = t > CK + 0.3 ? 0.13 * pr(t, CK + 0.3, 0.6, E.spring) : 0;
    back(["#0C6B5A", "#A6EFC2"], 720); for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) at2(60 + i * 122 + (j % 2) * 60, 520 + j * 108, () => heart(0, 0, 0.26, "rgba(255,255,255,.14)")); rect(-20, FL - 26, W + 40, 28, "rgba(255,255,255,.4)"); ground("#5A3A2A");
    [[474, TWO], [800, YE]].forEach(([x, T], i) => { const k = 1 - pr(t, T, 0.12); if (k <= 0) return; g.save(); g.globalAlpha *= k; rect(x - 119, 558, 238, 284, "rgba(255,255,255,.2)", 10); g.setLineDash([22, 17]); g.lineDashOffset = -t * 40; box(x - 119, 558, 238, 284, 10); g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 7; g.stroke(); g.restore(); circ(x, 500, 10, C.ink); circ(x - 2, 497, 5, C.cream); at2(x, 700, () => text("?", 0, 42, 120, "rgba(255,255,255,.85)"), { r: 0.1 * Math.sin(t * 5 + i * 2), s: k }); });
    const dash = (T, big) => () => { g.save(); g.setLineDash([26, 22]); g.lineDashOffset = -t * 40; const q = tickPath(big); g.beginPath(); g.moveTo(...q[0]); g.lineTo(...q[1]); g.lineTo(...q[2]); g.strokeStyle = "#B9AFA0"; g.lineWidth = 13; g.lineCap = "round"; g.lineJoin = "round"; g.stroke(); g.restore(); };
    [[474, TWO, A, AU, "THE AUTHORITY", 1], [800, YE, B, MA, "THE MANAGEMENT", 2]].forEach(([x, T, T2, T3, s, n]) => { const k = pr(t, T - 0.05, 0.36, E.back), foc = t > T2 - 0.1 && t < T3 + 0.9 ? 1 : 0; if (k <= 0) return; if (foc) { glow(x, 704, 300, "#FFF3B0", 0.7); } frame(x, 700, 262, 308, t, { s: k * (1 + 0.06 * hit(t, T2, 0.5)), r: (n === 2 ? tilt : 0) + 0.05 * Math.sin(t * 7) * hit(t, T, 1.2), dr: dash(T, 1.05) }); const p = pr(t, T3 - 0.12, 0.3, E.back); tag(s, x, 896, 32, C.ink, C.yelL, { s: p, h: 58, px: 18 }); if (k > 0.5) at2(x - 122, 562, () => { circ(0, 4, 37, "rgba(20,8,60,.4)"); circ(0, 0, 37, n === 1 ? C.mintS : C.coral); text(String(n), 0, 18, 50, "#FFF"); }, { s: pr(t, T2 - 0.05, 0.3, E.back) }); });
    // a spider moves in
    const sp = pr(t, MA + 0.28, 0.7, E.io); if (sp > 0) { const sy = 574 + 116 * sp + 6 * Math.sin(t * 5); line([[838, 572], [838, sy]], "rgba(255,255,255,.9)", 3); at2(838, sy + 16, () => { [-1, 1].forEach((q) => [0, 1, 2].forEach((i) => line([[q * 10, -4 + i * 6], [q * 30, -16 + i * 13 + 4 * Math.sin(t * 10 + i)], [q * 34, 4 + i * 13]], C.ink, 4))); circ(0, 0, 19, C.ink); [-7, 7].forEach((q) => eye(q, -2, 7, { look: [-0.4, 0.4], shock: 0, lid: 0, blink: blinkAt(t, 0.3) }, C.ink)); }); }
    const ci = pr(t, CK - 0.3, 0.3, E.back); if (ci > 0) { cricket(610, BASE - 2 - 60 * Math.sin(Math.PI * clamp((t - CK + 0.3) / 0.3)), 1.25 * ci, t, t > CK && t < CK + 1); if (t > CK) [0, 1, 2].forEach((i) => { const q = mod((t - CK) * 1.6 + i / 3, 1); g.beginPath(); g.arc(570, BASE - 50, 34 + 80 * q, -2.5, -0.9); g.strokeStyle = `rgba(12,90,70,${0.85 * (1 - q)})`; g.lineWidth = 9; g.lineCap = "round"; g.stroke(); }); }
    horn(118, BASE, 1.45, 1, t, { look: t > CK ? [0.8, 0.5] : t < B - 0.1 ? [0.7, -0.5] : [0.95, -0.4], shock: t > YE ? 0.35 : 0, open: 0.3 * Math.max(hit(t, TWO, 0.6), hit(t, YE, 0.6)), w: t > CK ? 1.9 : t > TWO ? -0.5 + 0.06 * Math.sin(t * 8) : 1.8 }); if (t > MA) sweat(206, 850, t);
    lower("#0E5A4C"); for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) heart(60 + i * 122, 1290 + j * 212, 0.3, "rgba(255,255,255,.07)"); rows((x, y, q, i, j) => { const c = PAX[(q * 5 + 1) % 6], w = q % 2 ? 150 : 176; frame(x, y + 84, w, 184, t, { c: ["#8A4A26", "#22436E", "#7A2F4A"][(q + j) % 3], r: 0.03 * Math.sin(t * 1.7 + q) + 0.04 * hit(t, CK, 0.8) * (q % 2 ? 1 : -1), dr: () => { clip(() => box(-w / 2 + 24, -68, w - 48, 136, 4), () => { rect(-w / 2, -80, w, 170, mix(c, "#FFFFFF", 0.7)); blob(0, 34, 46, c, t, q * 0.7, { mouth: t > CK ? -1 : 1, o: { look: [clamp((2 - i) * 0.35, -1, 1), t > CK - 0.2 ? -0.5 : -0.85], shock: 0.4 * hit(t, CK, 1) } }); if (q % 3 === 0) at2(0, -16, () => { rect(-26, -30, 52, 30, C.ink, [8, 8, 0, 0]); rect(-40, -4, 80, 9, C.ink, 4); }); if (q % 3 === 1) at2(0, -10, () => star(0, -6, 15, C.yel)); }); } }); });
  }

  // ---------- 7. the floor lifts weights ----------
  const carton = (x, y, s, t, r = 0) => at2(x, y, () => { rect(-74, -112, 152, 114, "rgba(60,10,20,.3)", 8); book(-40, -100, 26, 46, C.mint, -0.1); book(-10, -100, 30, 58, "#7FA8FF"); book(24, -100, 26, 50, C.coral, 0.1); rect(-78, -114, 152, 114, WOODS, 8); rect(-78, -114, 144, 108, WOOD, 8); rect(-16, -114, 26, 40, WOODL); text("BOOKS", -5, -30, 36, C.ink); }, { s, r });
  function lifter(t) {
    const a = w1("vo07", 0) - 0.36, SO = w1("vo07", 5), TOO = w1("vo07", 7), CR = w1("vo07", 4), T1 = SO + 0.02, T2 = TOO + 0.02, red = clamp(0.25 + 0.3 * pr(t, CR, 0.4) + 0.22 * pr(t, T1, 0.2) + 0.23 * pr(t, T2, 0.2)), sink = 16 * pr(t, T1, 0.4, E.spring) + 26 * pr(t, T2, 0.5, E.spring), sh = (3 + 5 * red) * Math.sin(t * 46) * (t > CR ? 1 : 0.4), n = Math.max(hit(t, T1, 0.4), hit(t, T2, 0.5));
    back(["#8E1F3E", "#FFC08A"], 760); for (let i = 0; i < 16; i++) { const an = (i / 16) * TAU + t * 0.25; poly([[540, 860], [540 + Math.cos(an - 0.09) * 1300, 860 + Math.sin(an - 0.09) * 1300], [540 + Math.cos(an + 0.09) * 1300, 860 + Math.sin(an + 0.09) * 1300]], "rgba(255,240,200,.13)"); } ground("#5E1A34");
    const PL = 700 + sink, SY = BASE - 62 + sink * 0.35, col = mix("#A9A3CC", "#F0384B", red * 0.85), cd = mix(col, C.ink, 0.3), w = 330;
    // legs and arms
    [-1, 1].forEach((q) => { line([[540 + q * 150, SY], [540 + q * (178 + sink * 0.4), BASE - 26], [540 + q * 172, BASE - 8]], cd, 40); ell(540 + q * 184, BASE - 8, 54, 19, C.ink); const X = 540 + q * 376; limb([540 + q * (w - 20), SY - 96], [X + sh * 0.4, PL + 40], q * (74 + sink * 0.7), 46, cd, 46); limb([540 + q * (w - 20), SY - 98], [X + sh * 0.4, PL + 38], q * (74 + sink * 0.7), 44, col, 36); circ(X + sh * 0.4, PL + 36, 34, cd); circ(X + sh * 0.4, PL + 32, 31, col); });
    // the slab with a face
    at2(540 + sh * 0.5, SY, () => { rect(-w, -156, w * 2, 160, cd, 30); rect(-w, -162, w * 2, 152, col, 30); [[-270, -40], [-214, -122], [220, -44], [274, -118], [-290, -100], [180, -130]].forEach(([x, y], i) => circ(x, y, 6 + (i % 3) * 3, mix(col, C.ink, 0.16))); rect(-150, -164, 300, 30, C.cream, 6); rect(-150, -154, 300, 9, C.coral); face(66, -92, 28, -34, t, cd, { sd: 0.3, open: t > T1 ? 0.75 : 0.25 + 0.25 * red, mouth: -1, o: { look: [0.1, -0.95], shock: t > T1 ? 0.55 : 0.2, lid: 0 } }); [-1, 1].forEach((q) => line([[q * 104, -134 + 6 * red], [q * 40, -122 - 8 * red]], C.ink, 12)); if (red > 0.4) [-1, 1].forEach((q) => ell(q * 132, -54, 26, 16, "rgba(255,255,255,.28)")); }, { sx: 1 + 0.02 * n, sy: 1 - 0.05 * n });
    [[-1, 0], [1, 0.5]].forEach(([q, o]) => { sweat(540 + q * 300, SY - 200, t + o, 1.3); if (red > 0.6) smoke(540 + q * (w + 18), SY - 120, t + o, 3, 130, "rgba(255,246,227,.85)", 0.7); });
    // what he holds up
    at2(540 + sh, PL, () => { rect(-430, 8, 860, 30, WOODS, 8); rect(-430, 0, 860, 28, WOOD, 8); rect(-430, 0, 860, 9, WOODL, 5); lampo(-374, 0, 0.98, t, 1, { shock: 0.4 * n, look: [0.7, 0.2] }); bed(-170, 0, 0.86); const n1 = E.in(clamp((t - T1 + 0.24) / 0.24)), n2 = E.in(clamp((t - T2 + 0.24) / 0.24)); if (n2 > 0) carton(182 + 560 * (1 - n2), 0, 0.9, t, -0.03 + 0.12 * (1 - n2)); carton(338, 0, 0.94, t); if (n1 > 0) carton(346 + 400 * (1 - n1), -108 - 30 * Math.sin(Math.PI * n1), 0.88, t, 0.04 - 0.2 * (1 - n1)); horn(26, 0, 1.08, 1, t, { look: t > T1 ? [0.9, -0.4] : [0.3, 0.9], w: t > T1 - 0.2 ? -0.7 + 0.2 * Math.sin(t * 14) : 1.8, joy: t > T2 + 0.15 ? 1 : 0, open: 0.35 * n }); }, { r: 0.004 * Math.sin(t * 30) * red + 0.012 * n });
    burst(886, PL - 160, 90, t, T1, C.yelL); burst(720, PL - 40, 90, t, T2, C.yelL);
    // the neighbours downstairs
    lower("#4A1230"); rect(-20, FL + 84, W + 40, 34, "#C98A8A"); for (let j = 0; j < 3; j++) { const y = LOW + j * 212; rect(-20, y + 180, W + 40, 15, "#7A2A48"); } rows((x, y, q, i, j) => { const c = PAX[(q * 5 + 1) % 6], u = hopAt(t, q, n, 0, 0.9); blob(x, y + 116 - u, 60, c, t, q * 0.7, { open: 0.5 * n, mouth: -1, o: { look: [(2 - i) * 0.3, -0.95], shock: 0.3 + 0.5 * n } }); hat(x - 2, y + 80 - u - 10 * n, 0.86, q % 2 ? C.yel : C.cream, 0.04); }); for (let i = 0; i < 16; i++) { const q = mod(t * (0.8 + 0.5 * rnd(i)) + rnd(i + 5), 1); g.save(); g.globalAlpha *= Math.min(1, (1 - q) * 3) * (0.4 + 0.6 * n); circ(W * rnd(i + 40), FL + 116 + 620 * q, 5 + 5 * rnd(i), "#E8C9C0"); g.restore(); }
  }

  // ---------- 8. a buyer looks up ----------
  function viewing(t) {
    const VI = w1("vo08", 1), EX = w1("vo08", 6), LV = w1("vo08", 7), ASK = w1("vo08", 8), BO = w1("vo08", 11), inn = pr(t, w1("vo08", 0) - 0.2, 0.6), up = t > EX - 0.1, wg = pr(t, ASK - 0.05, 0.3, E.back);
    den(t, { pal: ["#1C7FC4", "#DDF7C8"], gc: "#7A5230", lamo: { look: [-0.9, 0.5], shock: 0.5 * hit(t, LV, 1), joy: t < EX ? 1 : 0 } });
    const kx = lerp(-140, 214, inn), hop = inn < 1 ? 18 * Math.abs(Math.sin(t * 16)) : 0; bird("king", kx, BASE - hop, { s: 2.15, f: 1, t, look: up ? [0.7, -0.95] : [0.8, 0], shock: 0.6 * hit(t, LV, 1.2), open: 0, w: t > ASK - 0.05 ? lerp(1.9, -0.28, wg) + 0.07 * Math.sin(t * 10) : 1.9 }); at2(kx - 128, BASE - 4 - hop, () => { line([[-18, -112], [-14, -146], [16, -146], [20, -112]], C.ink, 6); poly([[-44, -114], [44, -114], [38, 0], [-38, 0]], C.coralS); poly([[-44, -114], [36, -114], [31, 0], [-38, 0]], C.coral); rect(-24, -78, 42, 38, C.cream, 6); at2(-3, -58, () => { poly([[-15, 2], [0, -14], [15, 2]], C.coral); rect(-10, 2, 20, 13, C.coral); }); });
    // the owner upstairs would like to be a plant
    const duck = t > ASK ? pr(t, ASK, 0.3) : 0; horn(650, PY + 26 * duck, 1.02, -1, t, { look: t > ASK ? [0.2 + 0.7 * Math.sin(t * 5), -0.2] : [0.8, 0.6], joy: t < EX ? 1 : 0, shock: t > ASK ? 0.65 : 0.2 * hit(t, LV, 1), open: t > ASK ? 0.25 : 0.15, w: t < EX ? -0.9 + 0.35 * Math.sin(t * 13) : 1.8, legs: duck < 0.5 }); if (t > ASK + 0.1) { sweat(690, PY - 190, t, 0.9); sweat(600, PY - 170, t + 0.5, 0.8); }
    // both, please
    const b = pr(t, ASK - 0.02, 0.32, E.back); if (b > 0) at2(300, 612, () => { poly([[-90, 60], [-40, 60], [-96, 128]], "#FFFFFF"); rect(-188, -98, 380, 180, "rgba(20,30,70,.28)", 34); rect(-190, -106, 380, 178, "#FFFFFF", 34); [[-92, 1, C.mintS, ASK + 0.04], [92, 2, C.coral, BO - 0.04]].forEach(([x, m, c, T]) => { const k = pr(t, T, 0.28, E.back); g.save(); g.setLineDash([14, 11]); box(x - 58, -88, 116, 146, 8); g.strokeStyle = "#CFC9EE"; g.lineWidth = 6; g.stroke(); g.restore(); at2(x, -14, () => { rect(-60, -76, 124, 156, "#CFC9EE", 8); rect(-64, -80, 124, 156, "#FFFDF6", 8); g.strokeStyle = c; g.lineWidth = 6; box(-56, -72, 108, 140, 6); g.stroke(); circ(-32, -48, 21, c); text(String(m), -32, -37, 30, "#FFF"); lines(0, -54, 44, 1, "#CFC9EE"); line(tickPath(0.5).map(([a, e]) => [a, e + 14]), c, 15); }, { s: k, r: m === 1 ? -0.05 : 0.05 }); }); }, { s: b });
    lower("#15568C"); for (let j = 0; j < 3; j++) { const y = LOW + j * 212; rect(-20, y - 14, W + 40, 18, "#0F3F6A"); } rows((x, y, q, i, j) => { const c = ["#FFC93C", "#FF9CC8", "#4CE0B3", "#FFF6E3", "#FF8A7D"][(q * 2 + j) % 5], d = mix(c, C.ink, 0.28), n = hit(t, BO, 0.7); line([[x, y], [x, y + 26]], C.cream, 6); at2(x, y + 18, () => { circ(0, 46, 48, d); circ(0, 43, 46, c); circ(0, 12, 9, "#15568C"); rect(-10, 84, 22, 86, d, 5); rect(-10, 84, 17, 86, c, 5); rect(6, 118, 26, 14, c, 3); rect(6, 144, 20, 14, c, 3); face(17, 44, 12, 66, t, d, { sd: q * 0.7, open: 0.6 * n, o: { look: [clamp((1.4 - i) * 0.3, -1, 1), -0.8] } }); [0, 1].forEach((m) => badge(m ? 48 : -48, 98, 21, 1, pr(t, (m ? BO : ASK) + q * 0.015, 0.25, E.back))); }, { r: 0.12 * Math.sin(t * 3.4 + q * 0.8) }); });
  }

  // ---------- 9. knock, knock ----------
  const crayon = (x, y, s, r, c, t, sd) => at2(x, y, () => { rect(-104, -122, 214, 252, "rgba(20,8,60,.35)", 6); rect(-108, -128, 214, 250, "#FFFDF6", 6); const wob = (p) => p.map(([a, b], i) => [a + 3 * Math.sin(i * 2 + sd), b + 3 * Math.cos(i * 3 + sd)]); [0, 1, 2].forEach((i) => line(wob([[-66 + i * 4, 10 + i * 5], [-22 + i * 2, 58 - i * 3], [72 - i * 4, -56 + i * 7]]), c, 13)); circ(-72, -92, 17, C.yel); for (let i = 0; i < 8; i++) line([[-72 + Math.cos(i * 0.785) * 23, -92 + Math.sin(i * 0.785) * 23], [-72 + Math.cos(i * 0.785) * 34, -92 + Math.sin(i * 0.785) * 34]], C.yel, 5); if (sd > 1) heart(70, 88, 0.42, C.coralL); else star(72, 90, 15, "#7FA8FF"); }, { s, r });
  function knock(t) {
    const a = w1("vo09", 0), HA = w1("vo09", 3), TH = w1("vo09", 4), K1 = w1("vo09", 5), K2 = w1("vo09", 6), OP = fin("vo09") + 0.1, op = pr(t, OP, 0.3, E.io), n = Math.max(hit(t, K1, 0.3), hit(t, K2, 0.3)), pap = [pr(t, OP + 0.3, 0.3, E.back), pr(t, OP + 0.42, 0.3, E.back)];
    back(["#1B1F63", "#7C6BE0"], 760); for (let i = 0; i < 9; i++) rect(-20 + i * 130, 470, 5, FL - 470, "rgba(255,255,255,.06)"); rect(-20, FL - 26, W + 40, 28, "rgba(255,255,255,.22)"); ground("#3A2466");
    // the door, and who is behind it
    const X = 812, Y = BASE - 8; rect(X - 158, Y - 520, 316, 524, "#120B3E", [20, 20, 0, 0]); clip(() => box(X - 138, Y - 500, 276, 500, [12, 12, 0, 0]), () => { rect(X - 140, Y - 500, 280, 500, "#F2C94C"); halo(X, Y - 300, [260, 170], ["#FFD968", "#FFE89A"]); });
    if (op > 0) { const A = aim(0, 0, 1.62, 200, -60); beam(X - 12 - A.px, Y + A.py, 250, 760, 190, 0.34 * op); guard(X + 40, Y, 1.66, -1, t, { look: [0.8, pap[0] > 0.5 ? -0.15 : 0], lid: pap[1] > 0.5 ? 0.5 : 0, w: A.w, sal: 0, whistle: 1 }); torch(X + 40 - A.px, Y + A.py, 1.1, Math.PI - A.w); }
    at2(X - 138 + 6 * Math.sin(t * 60) * n, Y, () => { const c = "#E8705E", cs = mix(c, C.ink, 0.3); rect(0, -500, 276, 500, cs, [12, 12, 0, 0]); rect(0, -500, 262, 494, c, [12, 12, 0, 0]); [0, 1].forEach((i) => rect(24 + i * 114, -216, 100, 176, mix(c, C.ink, 0.12), 12)); circ(236, -250, 15, C.yel); at2(130, 0, () => mood(56, -388, 34, -302, t, cs, { sd: 0.2, zz: t < K1 ? 1 : 0, open: 0.5 * n, o: { look: [-0.7, 0.2], shock: 0.7 * n } })); }, { sx: Math.max(1 - op, 0.05), sy: 1, r: 0.012 * Math.sin(t * 50) * n });
    [[K1, 660, 574, -0.1], [K2, 812, 846, 0.08]].forEach(([T, x, y, r]) => { const k = pr(t, T - 0.04, 0.2, E.back) * (1 - pr(t, OP - 0.12, 0.1)); if (k > 0) { burst(x, y, 130, t, T, C.yelL, 12); tag("KNOCK", x, y, 66, C.yel, C.ink, { s: k * (1 + 0.15 * hit(t, T, 0.3)), r }); } });
    // the hornbill, who has an answer ready
    const wonder = t < K1, sw = Math.sin(t * 6.5); horn(274, BASE, 2.05, 1, t, { look: wonder ? [t < HA ? 0.4 : 0.9 * Math.sign(sw), t < HA ? 0.1 : -0.1] : op > 0.5 ? [0.8, -0.2] : [0.95, 0], shock: wonder ? 0.2 : op < 0.5 ? 0.8 : 0, joy: pap[1] > 0.6 ? 1 : 0, cheek: pap[1] > 0.6 ? 1 : 0, open: 0.5 * n, w: op > 0.6 ? -1.45 : 2.2, air: 26 * n }); if (t > TH - 0.1 && t < OP + 0.5) sweat(410, 740, t, 1.2);
    [[168, 610, HA, 0], [410, 622, TH, 1]].forEach(([x, y, T, i]) => { const k = pr(t, T - 0.05, 0.3, E.back) * (1 - clamp(pap[i] * 2)); if (k > 0) at2(x, y, () => { g.save(); g.setLineDash([20, 15]); box(-100, -118, 200, 236, 12); g.strokeStyle = "rgba(255,246,227,.85)"; g.lineWidth = 7; g.stroke(); g.restore(); text("?", 0, 44, 128, i ? C.coralL : C.mint, { sh: C.ink }); }, { s: k, r: (i ? 0.06 : -0.06) + 0.03 * Math.sin(t * 5 + i * 2) }); });
    if (pap[0] > 0) crayon(168, 610, 0.98 * pap[0], -0.08 + 0.02 * Math.sin(t * 6), C.mint, t, 0.4); if (pap[1] > 0) crayon(410, 622, 0.98 * pap[1], 0.07 + 0.02 * Math.sin(t * 6 + 1), C.coral, t, 2);
    lower("#241A5E"); for (let j = 0; j < 3; j++) { const y = LOW + j * 212; rect(-20, y + 176, W + 40, 18, "#6A55C4"); } rows((x, y, q, i, j) => { const c = ["#FF8A7D", "#4CE0B3", "#FFC93C", "#7FA8FF", "#FF9CC8"][(q * 2 + j) % 5], d = mix(c, C.ink, 0.3); [-1, 1].forEach((v) => { const u = 34 * n * Math.abs(Math.sin(t * 20 + q + v)); at2(x + v * 45, y + 176 - u, () => { g.beginPath(); g.moveTo(-38, -4); g.lineTo(-38, -96); g.quadraticCurveTo(-30, -112, -6, -104); g.quadraticCurveTo(4, -58, 34, -48); g.quadraticCurveTo(44, -30, 38, -4); g.closePath(); fill(c); rect(-42, -14, 84, 15, d, 6); rect(-38, -100, 32, 12, C.cream, 5); line([[2, -56], [14, -66]], C.cream, 6); line([[-6, -44], [8, -54]], C.cream, 6); eye(-14, -66, 13, { look: [clamp((2 - i) * 0.3, -1, 1), -0.8], shock: 0.6 * n, lid: 0, blink: blinkAt(t, q * 0.7 + v) }, d); }, { sx: v, sy: 1, s: 0.98 }); }); });
  }

  // ---------- 10. out of the window: two rows of lights, one home ----------
  const inHome = (t) => { const y0 = TALL[HF], win = () => { g.beginPath(); [0, 1, 2].forEach((i) => { g.roundRect(-28 + i * 50, y0 - 20, 40, 15.5, 2); g.roundRect(-28 + i * 50, y0 - 40, 40, 13.5, 2); }); }; rect(-36, y0 - 46, 156, 46, TC); win(); fill("#FFB35C"); clip(win, () => { rect(-40, y0 - 48, 170, 50, "#FFD98A"); rect(-40, y0 - 27.5, 170, 6, WOODS); glow(96, y0 - 34, 30, "#FFFBE6", 0.9); at2(8, y0 - 26.6, () => bed(0, 0, 0.1)); at2(94, y0 - 26.6, () => lampo(0, 0, 0.1, t, 1, { shock: 0.6, look: [-0.5, 0.6] })); at2(46, y0 - 26.6, () => plant(0, 0, 0.16, t)); at2(94, y0 - 4.6, () => sofa(0, 0, 0.066)); horn(-8, y0 - 4, 0.073, 1, t, { look: [0.8, 0.2], shock: 0.3, lid: 0.2, w: 1.8 }); guard(46, y0 - 4, 0.073, -1, t, { look: [0.8, 0.1], lid: 0.35, w: -0.4 + 0.2 * Math.sin(t * 9) }); }); };
  function reveal(t) {
    const a = w1("vo10", 0), N9 = w1("vo10", 3), NO = w1("vo10", 6), YE = w1("vo10", 8), k = E.io(clamp((t - a - 0.05) / (N9 - a + 0.02))), s = TS * Math.exp(Math.log(7.4) * (1 - k)), fx = 46, fy = TALL[HF] - 23, X = lerp(540, TX + TS * fx, k) - s * fx, Y = lerp(760, TY + TS * fy, k) - s * fy, n = hit(t, N9, 0.7), nn = hit(t, NO, 0.8);
    sky(t); at2(0, Y - TY, () => { street(); cars(t, { zz: t < N9 ? 1 : 0, n: 0.6 * n, no: t > NO - 0.05 ? 1 : 0, look: [0, -0.95] }); });
    tower(X, Y, s, t, { n: 0, of: 0, hf: 1, look: t > N9 ? [0.1, 0.95] : [0.4, 0.6], lid: t > N9 ? 0 : 0.3, shock: 0.55 * n + (t > NO ? 0.2 : 0), mouth: t > N9 ? -1 : 1, open: 0.5 * n, det: () => inHome(t) });
    // the same home, cut open: one owner, two levels, and a goose
    if (t > N9 - 0.2) { const yb = TY + TS * (TALL[HF] - 47), kk = pr(t, N9 - 0.14, 0.34, E.back), bx = TX - TS * 38, x0 = 36, x1 = 420, y0 = 534, ym = 748, y1 = 984; g.save(); g.globalAlpha *= clamp(kk); poly([[bx, yb], [x1, y0 + 20], [x1, y1 - 20], [bx, yb + TS * 48]], "rgba(255,224,138,.26)"); box(bx, yb, TS * 162, TS * 48, 8); g.strokeStyle = C.yel; g.lineWidth = 6; g.stroke(); g.restore();
      at2(x1, (y0 + y1) / 2, () => at2(-x1, -(y0 + y1) / 2, () => { rect(x0 - 12, y0 - 4, x1 - x0 + 24, y1 - y0 + 24, "rgba(8,4,40,.5)", 30); rect(x0 - 12, y0 - 12, x1 - x0 + 24, y1 - y0 + 24, C.yel, 30); clip(() => box(x0, y0, x1 - x0, y1 - y0, 20), () => {
          rect(x0, y0, 400, ym - y0, "#FFB35C"); halo(330, 640, [230, 140], ["#FFC878", "#FFDD9E"]); rect(x0, ym, 400, 260, "#4FA7A0"); halo(228, 880, [230, 140], ["#6CC0B4", "#8FD6C6"]); rect(x0, y1 - 26, 400, 30, "#7A4A30");
          bed(166, ym, 0.74); lampo(342, ym, 1.05, t, 1, { shock: 0.5, look: [-0.7, 0.5] }); rect(x0, ym, 400, 24, WOOD); rect(x0, ym, 400, 8, WOODL); rect(x0, ym + 20, 400, 6, WOODS);
          horn(122, y1 - 16, 0.98, 1, t, { look: t > NO ? [0.2, 0.7] : [0.9, -0.1], lid: t > NO ? 0.3 : 0, shock: t > NO ? 0 : 0.4, w: 1.9, rot: t > NO ? 0.05 : 0 }); guard(318, y1 - 16, 0.86, -1, t, { look: t > N9 && t < NO ? [0.2, -0.95] : [0.9, 0.1], lid: 0.2, w: t < NO ? -1.1 : 1.6 }); }); }), { s: kk });
      tag("19", 92, 566, 84, C.coral, "#FFF", { s: pr(t, N9 - 0.02, 0.3, E.back) * (1 + 0.18 * n), r: -0.05 }); burst(92, 566, 110, t, N9 + 0.02, C.yelL, 12); [0, 1].forEach((i) => badge(286 + i * 92, 548, 40, 0, pr(t, (i ? YE : NO) - 0.03, 0.26, E.back))); }
  }

  // ---------- 11. down again, and once more from one ----------
  function bye(t) {
    const a = w1("vo11", 0), F = Q.film, u = t - F, OFF = a - 0.12, wk = clamp((t - a + 0.1) / 0.95), c0 = a + 1.05, c1 = c0 + 1.15, D = fin("vo11") + 0.06, dn = pr(t, D + 0.52, 0.36, E.io), cnt = t > c0 - 0.05, q = t < D + 0.5 ? lerp(1, 18, clamp((t - c0) / (c1 - c0))) : lerp(18, 1, dn), up = hit(t, D, 0.8);
    outside(t, { u, q, of: t > D ? 1 : 0, hf: t < OFF ? 1 : 0, gx: lerp(500, 186, E.io(wk)), gf: wk < 0.97 ? -1 : 1, walk: wk > 0 && wk < 0.97 ? 1 : 0, beam: cnt ? 1 : 0, tags: cnt ? pr(t, c0 - 0.05, 0.25, E.back) * (1 + 0.3 * hit(t, c1, 0.3)) : 0, tagc: t > c1 && t < D + 0.5 ? C.mint : C.cream,
      tw: { lid: lerp(0.42, 0.42, 1), look: t < c1 ? [-0.7, 0.4] : [-0.7, 0.4], joy: 0, shrug: 0, open: 0, mouth: 1 }, cars: { zz: 1 }, g: { shock: 0.8 * up * (1 - dn), open: 0.6 * up * (1 - dn), ...(wk < 1 ? { look: [0.8, 0.1] } : {}), ...(t > D && t < D + 0.55 ? { look: [0.9, 0.1] } : {}) } });
    if (t > D) { const [ry] = ROW.find(([, f, ex]) => ex && f === OF), k = hit(t, D, 1.1); glow(TX + TS * 66, TY + TS * (ry + 7), 150, "#FFB35C", 0.9 * k); burst(TX + TS * 66, TY + TS * (ry + 7), 84, t, D, C.yelL, 12); }
    badge(TX + TS * TW + 182, 560, 34, 1, pr(t, c1 + 0.12, 0.28, E.back) * (1 - pr(t, D - 0.1, 0.1)));
    if (t > OFF && t < OFF + 0.6) poof(TX + TS * 66, TY + TS * (TALL[HF] - 34), 46, t, OFF);
  }

  // ---------- the cut list: every scene opens on a spoken word ----------
  const F = Q.film;
  const S = [ // start, iris centre, scene
    [-9, 540, 760, count], [w1("vo02", 0) - 0.32, 230, 700, lobby], [w1("vo03", 0) - 0.34, 560, 900, hall], [w1("vo04", 0) - 0.34, 540, 770, build], [w1("vo05", 0) - 0.34, 989, 640, law],
    [w1("vo06", 0) - 0.34, 470, 730, yeses], [w1("vo07", 0) - 0.36, 540, 940, lifter], [w1("vo08", 0) - 0.34, 180, 900, viewing], [w1("vo09", 0) - 0.34, 280, 820, knock], [w1("vo10", 0) - 0.34, 540, 760, reveal], [w1("vo11", 0) - 0.3, 604, 700, bye],
  ];
  const IRIS = 0.42;

  // ---------- the call to action (senanghomes, as a button) and the titles ----------
  function button(t) {
    const f = at("vo11", 0), n = at("vo11", 1), m = at("vo11", 2), tap = fin("vo11") - 0.1, gone = 1 - pr(t, fin("vo11") + 0.2, 0.18, E.in), k = pr(t, f - 0.05, 0.4, E.back) * gone, p1 = hit(t, tap, 0.35); if (k <= 0) return;
    at2(540, 341, () => { rect(-352, -62, 704, 142, "#8E2340", 44); at2(0, 12 * p1, () => { rect(-352, -74, 704, 138, C.coral, 44); rect(-328, -65, 656, 18, "rgba(255,255,255,.22)", 9); text("Follow senanghomes", 0, 20, 66, "#FFF", { sh: C.coralS }); }); }, { s: 0.88 * k * (1 + 0.04 * hit(t, n, 0.4)) });
    const q = pr(t, m - 0.05, 0.35, E.back) * gone; if (q > 0) at2(540, 440, () => text("for more information like this", 0, 12, 42, C.cream, { sh: C.ink }), { s: q });
  }
  function heads(t) {
    const fit = (s, z) => { g.font = `800 ${z}px Outfit`; return Math.min(z, (z * 860) / g.measureText(s).width); }, one = (a, b, s, size, c, sub, sc, { ss = 50, sa = a, strip = 0 } = {}) => { if (b < 90) b -= 0.05; if (t < a - 0.05 || t >= b) return; size = fit(s, size); if (sub) ss = fit(sub, ss); const k = a <= 0 ? 1 : pr(t, a - 0.05, 0.3, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in), u = a <= 0 ? 1 : pr(t, sa - 0.05, 0.3, E.back); if (strip) { g.font = `800 ${size}px Outfit`; const wd = g.measureText(s).width + 70; at2(520, 326, () => rect(-wd / 2, -62, wd, 124, "#0A3F52", 30), { s: k * o }); } at2(520, 330, () => text(s, 0, 28, size, c, { sh: C.ink }), { s: k * o }); if (sub && u > 0) at2(520, 446, () => text(sub, 0, 14, ss, sc, { sh: C.ink }), { s: u * o }); };
    const w = (v, i) => at(v, i) - 0.02, A = C.cream, Y = C.yel, T1 = ["18 FLOORS.", 126, A, "WHO BUILT NUMBER 19?", Y, { ss: 100 }];
    if (t > F - 0.55) return one(F - 0.5, 99, ...T1);
    one(0, w("vo02", 0) - 0.2, ...T1);
    one(w("vo02", 1), w("vo03", 0) - 0.2, "LIFT: 18", 118, A, "LIGHTS: 19", Y, { ss: 122, sa: w("vo02", 5) });
    one(w("vo03", 8), w("vo04", 0) - 0.2, "HIGH CEILING.", 112, A, "BIG IDEA", Y, { ss: 122, sa: w("vo03", 14), strip: 1 });
    one(w("vo04", 1), w("vo05", 0) - 0.2, "A PLATFORM. STAIRS.", 104, A, "A LAMP", Y, { ss: 118, sa: w("vo04", 9) });
    one(w("vo05", 1), w("vo06", 0) - 0.2, "THE LAW:", 112, A, "\u201CANOTHER FLOOR LEVEL\u201D", Y, { ss: 100, sa: w("vo05", 6) });
    one(w("vo06", 3), w("vo07", 0) - 0.2, "TWO WRITTEN", 112, A, "YESES", Y, { ss: 122, sa: w("vo06", 5) });
    one(w("vo07", 0), w("vo08", 0) - 0.2, "A FLOOR", 116, A, "HAS A LIMIT", C.yelL, { ss: 118, sa: w("vo07", 4) });
    one(w("vo08", 1), w("vo09", 0) - 0.2, "VIEWING ONE?", 112, A, "ASK TO SEE BOTH", Y, { ss: 110, sa: w("vo08", 8) });
    one(w("vo09", 5), w("vo10", 0) - 0.2, "KNOCK,", 116, A, "KNOCK", Y, { ss: 124, sa: w("vo09", 6) });
    one(w("vo10", 3), w("vo11", 0) - 0.3, "FLOOR 19.", 122, A, "NOBODY SAID YES", Y, { ss: 108, sa: w("vo10", 6) });
  }
  const NOTES = [
    [0.25, w1("vo03", 0) - 0.4, ["A made-up condo. The rule is real: strata", "by-law 28, Peninsular Malaysia."]],
    [w1("vo05", 1), w1("vo06", 0) - 0.4, ["By-law 28(1)(a), P.U.(A) 107/2015: \u201Ce.g. to split", "the level ... by adding platforms\u201D."]],
    [w1("vo06", 0) + 0.1, w1("vo07", 0) - 0.4, ["Before you build: the appropriate authority", "and the management corporation."]],
    [w1("vo07", 0) + 0.1, w1("vo08", 0) - 0.4, ["By-law 28(2)(b): renovation works may not go", "over the maximum permissible floor loading."]],
    [w1("vo08", 0) + 0.1, w1("vo09", 0) - 0.4, ["Our own tip. General info, not legal advice."]],
  ];
  function small(t) { NOTES.forEach(([a, b, ls]) => { if (t < a || t > b + 0.1) return; g.save(); g.globalAlpha *= pr(t, a, 0.25) * (1 - pr(t, b, 0.1)); rect(180, 1174, 720, 20 + ls.length * 32, "rgba(20,10,56,.95)", 16); ls.forEach((s, i) => text(s, 540, 1207 + i * 32, 27, C.cream, { sh: "rgba(10,2,40,.75)", d: 2 })); g.restore(); }); }

  // ---------- order: every new scene opens as a growing circle ----------
  function draw(t) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; let i = S.length - 1; while (i > 0 && t < S[i][0]) i--;
    const [a, x, y, fn] = S[i], k = i ? (t - a) / IRIS : 1;
    if (k < 1) { g.save(); S[i - 1][3](t); g.restore(); const r = 1500 * E.in(clamp(k)) + 30 * Math.min(1, k * 8); circ(x, y, r + 34 * (1 - k), C.yel); g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); fn(t); g.restore(); } else { g.save(); fn(t); g.restore(); }
    heads(t); small(t); button(t);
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
