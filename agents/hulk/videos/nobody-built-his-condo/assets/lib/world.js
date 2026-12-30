// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best and the reels after it.
// This bird paid for a condo. Nobody built it: an empty plot -> why is he smiling -> rewind -> a permit and an option -> one coin in twenty, a frozen price -> past the pockets into a glass safe -> the crane goes home -> all of it and 4% -> what if he changes his mind -> an empty page -> two questions -> the tower folds down -> loops.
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
  // ---------- things of this film ----------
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
  // a coin that is somebody. legs = it walks
  const coin = (x, y, r, t, o = {}) => { if (r <= 0) return; const p = { look: [0.4, 0], joy: 0, open: 0, shock: 0, mouth: 1, sd: 0, walk: 0, legs: 0, air: 0, r: 0, k: 1, ...o }; at2(x, y - p.air, () => { if (p.legs) [-1, 1].forEach((q) => { const u = p.walk ? Math.sin(t * p.walk + (q > 0 ? Math.PI : 0)) : 0; line([[q * r * 0.32, r * 0.8], [q * r * 0.32 + u * r * 0.32, r * 1.38 - Math.max(0, -u) * r * 0.22]], "#8A4A12", r * 0.15); line([[q * r * 0.32 + u * r * 0.32 - 2, r * 1.4 - Math.max(0, -u) * r * 0.22], [q * r * 0.32 + u * r * 0.32 + r * 0.26, r * 1.4 - Math.max(0, -u) * r * 0.22]], "#8A4A12", r * 0.17); });
      circ(0, r * 0.09, r, "#B86F12"); circ(0, 0, r, C.yelS); circ(0, -r * 0.03, r * 0.83, C.yel); g.beginPath(); g.arc(0, -r * 0.03, r * 0.83, Math.PI + 0.35, Math.PI + 1.2); g.strokeStyle = C.yelL; g.lineWidth = r * 0.12; g.lineCap = "round"; g.stroke();
      face(r * 0.32, -r * 0.17, r * 0.22, r * 0.3, t, C.yelS, { sd: p.sd, joy: p.joy, open: p.open, mouth: p.mouth, o: { look: p.look, shock: p.shock } }); }, { sx: p.k, sy: 1, r: p.r }); };
  // a brick with a face
  const brick = (x, y, s, t, o = {}) => { const p = { look: [0, 0], shock: 0, joy: 0, open: 0, mouth: 1, r: 0, air: 0, sd: 0.4, ...o }; ell(x, y + 2, 78 * s, 8 * s, "rgba(20,10,60,.3)"); at2(x, y - p.air, () => { poly([[-70, -78], [-52, -94], [88, -94], [72, -78]], "#FF9B7A"); poly([[72, -78], [88, -94], [88, -14], [72, 0]], "#A8372E"); rect(-70, -78, 142, 78, "#E0553F", 6); [[-58, -8, 40], [10, -10, 48]].forEach(([a, b, w]) => rect(a, b, w, 5, "rgba(120,30,30,.35)", 2)); at2(0, 0, () => face(26, -46, 15, -22, t, "#A8372E", { sd: p.sd, joy: p.joy, open: p.open, mouth: p.mouth, o: { look: p.look, shock: p.shock } })); }, { s, r: p.r }); };
  // the condo: k = 1 stands, k = 0 lies flat like a pop-up card
  const condo = (x, y, s, t, o = {}) => { const p = { k: 1, look: [-0.4, 0.4], joy: 0, shock: 0, open: 0, face: 1, sk: 0, ...o }; if (p.k <= 0.01) return; g.save(); g.translate(x, y); g.transform(s, 0, -s * 0.5 * (1 - Math.min(1, p.k)) + p.sk * s, s * p.k, 0, 0); const c = "#FF8A7D", d = "#C9475F"; rect(108, -452, 46, 452, "#8E2F55"); rect(-150, -470, 270, 470, d, [16, 16, 0, 0]); rect(-150, -470, 256, 470, c, [16, 16, 0, 0]); rect(-112, -506, 110, 40, d, [10, 10, 0, 0]); rect(20, -492, 52, 26, d, [6, 6, 0, 0]); line([[-60, -506], [-60, -556]], d, 6); poly([[-58, -556], [-14, -542], [-58, -528]], C.mint);
      for (let j = 0; j < 7; j++) for (let i = 0; i < 4; i++) { if (j > 0 && j < 4) continue; const X = -132 + i * 58, Y = -444 + j * 62; rect(X, Y, 44, 34, (i + j) % 3 ? "#FFF3C4" : "#BFF0FF", 5); rect(X - 4, Y + 28, 52, 13, C.cream, 4); } rect(-52, -62, 62, 62, "#8E2F55", [30, 30, 0, 0]); [-1, 1].forEach((q) => circ(-21 + q * 62, -26, 24, C.mintS)); if (p.face) at2(-20, 0, () => face(54, -330, 31, -270, t, d, { sd: 1.9, joy: p.joy, open: p.open, o: { look: p.look, shock: p.shock } })); g.restore(); };
  // the sign at the plot: fade 0 = fresh paint, 1 = many summers later. tw = how much of the drawn tower is left
  const sign = (x, y, s, t, o = {}) => { const p = { fade: 0, tw: 1, r: 0, tape: 0, ...o }, f = (c) => mix(c, "#D9C9B4", p.fade * 0.68); at2(x, y, () => { [-112, 100].forEach((q) => { rect(q, -300, 20, 306, "#6B3A24"); rect(q, -300, 13, 306, "#8A4A26"); }); at2(-102, -470, () => at2(102, 470, () => { rect(-176, -468, 356, 300, "rgba(30,10,40,.3)", 14); rect(-176, -476, 352, 298, "#8A4A26", 14); rect(-164, -464, 328, 274, f("#2AA7C9"), 8); clip(() => box(-164, -464, 328, 274, 8), () => { circ(96, -404, 34, f(C.yelL)); rect(-164, -262, 328, 80, f("#3CC48F")); g.save(); g.globalAlpha *= p.tw; rect(-58, -434, 100, 180, f(C.cream), [8, 8, 0, 0]); rect(24, -434, 20, 180, f("#D9B98F"), [0, 8, 0, 0]); for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) rect(-46 + i * 24, -420 + j * 32, 14, 18, f("#FF8A7D"), 2); g.restore(); if (p.tw < 0.9) { g.save(); g.globalAlpha *= (1 - p.tw) * 0.8; g.setLineDash([12, 10]); box(-58, -434, 102, 180, 8); g.strokeStyle = f(C.cream); g.lineWidth = 5; g.stroke(); g.setLineDash([]); g.restore(); } }); text("COMING SOON", 0, -208, 39, f("#FFFDF6")); if (p.fade > 0.5) [[-150, -452, 0.5], [120, -300, -0.6]].forEach(([a, b, q]) => line([[a, b], [a + 26, b + 34 * q], [a + 48, b + 30]], "rgba(110,80,60,.55)", 4));
      if (p.tape > 0) at2(0, -340, () => { rect(-190, -34, 380, 74, "rgba(60,10,30,.35)", 8); rect(-190, -40, 380, 74, C.coral, 8); text("CANCELLED", 0, 16, 56, "#FFF"); }, { s: p.tape, r: -0.13 }); }), { r: p.r }); [-102, 110].forEach((q) => circ(q, -462, 7, "#FFE08A")); }, { s }); };
  // deckchair with the hornbill in it, and a paper under his wing
  const lounge = (x, y, s, t, o = {}) => { const p = { joy: 1, look: [0.3, 0.2], open: 0.35, shock: 0, paper: 1, up: 0, ...o }; ell(x, y + 3, 150 * s, 12 * s, "rgba(40,14,40,.32)"); at2(x, y, () => { const W2 = "#8A4A26", W1 = "#B8703C"; line([[104, -92], [-84, 0]], W2, 13); line([[-114, -232], [66, 0]], W2, 13);
      const sl = () => { g.beginPath(); g.moveTo(-112, -228); g.quadraticCurveTo(-58, -62, 100, -90); }; sl(); g.lineCap = "round"; g.lineWidth = 27; g.strokeStyle = "#C9355A"; g.stroke(); sl(); g.lineWidth = 20; g.strokeStyle = C.coral; g.stroke(); g.save(); sl(); g.setLineDash([17, 21]); g.lineCap = "butt"; g.lineWidth = 20; g.strokeStyle = C.cream; g.stroke(); g.restore();
      const kick = 5 * Math.sin(t * TAU); [[-2, 8], [9, -4]].forEach(([a, b], i) => { line([[34, -104], [92, -112 + b], [140 + a, -96 + b + (i ? kick : 0)]], C.billS, 9); line([[140 + a, -96 + b + (i ? kick : 0)], [146 + a, -122 + b + (i ? kick : 0)]], C.billS, 9); });
      horn(4, -70, 1.04, 1, t, { rot: -0.3 + 0.012 * Math.sin(t * TAU / 2), legs: false, joy: p.joy, cheek: p.joy, look: p.look, open: p.open, shock: p.shock, w: 2.5, sq: 0.008 * Math.sin(t * TAU) });
      if (p.paper) at2(30, -122, () => { rect(-28, -36, 62, 76, "rgba(20,10,50,.35)", 5); rect(-30, -40, 62, 76, "#FFFDF6", 5); [[-22, -30, 44], [-22, -18, 34], [-22, -6, 42]].forEach(([a, b, w]) => rect(a, b, w, 6, "#CFC9EE", 3)); badge(12, 18, 13, 1); }, { r: 0.12, s: 0.95 }); wing(-20, -140, 0.35 + p.up, 66, C.navyL, C.navyS); line([[-114, -232], [-104, -219]], W1, 13); line([[104, -92], [92, -86]], W1, 13); }, { s }); };
  // under the plot: burrows, and worms on holiday
  const worm = (x, y, c, t, sd, o = {}) => { const p = { look: [0, -0.9], joy: 0, open: 0, shock: 0, mouth: 1, zz: 0, u: 0, ...o }, w = 7 * Math.sin(t * 3 + sd); const q = [[-58, 62], [-34, 70], [-12, 58], [2 + w * 0.5, 34], [6 + w, -4 - p.u]]; at2(x, y, () => { const cs = mix(c, C.ink, 0.26), cur = () => { g.beginPath(); g.moveTo(...q[0]); g.bezierCurveTo(-10, 82, 2, 60, ...q[4]); }; cur(); g.lineCap = "round"; g.lineWidth = 62; g.strokeStyle = cs; g.stroke(); at2(-4, -3, () => { cur(); g.lineWidth = 52; g.strokeStyle = c; g.stroke(); }); [0.3, 0.55].forEach((k) => { const X = lerp(-40, 0, k), Y = lerp(72, 42, k); line([[X - 14, Y - 22], [X - 4, Y + 4]], cs, 5); }); at2(q[4][0] - 4, q[4][1] - 4, () => mood(13, -4, 11, 14, t, cs, { sd, zz: p.zz, joy: p.joy, open: p.open, mouth: p.mouth, o: { look: p.look, shock: p.shock } })); }); };
  const SOIL = [["#8A4030", "#6E2F2E", "#A85A3A"], ["#7A2F4A", "#5E2242", "#9E4A5E"]];
  const burrows = (t, o = {}) => { const p = { mood: 0, look: [0, -0.9], n: 0, pal: 0, ...o }, [a, b, h] = SOIL[p.pal]; lower(a); for (let i = 0; i < 9; i++) ell(60 + i * 128, 1262 + 26 * rnd(i), 34 + 30 * rnd(i + 3), 9, h); rect(-20, 1500, W + 40, 500, mix(a, b, 0.55)); rect(-20, 1706, W + 40, 300, b); for (let i = 0; i < 26; i++) circ(W * rnd(i + 11), 1250 + 640 * rnd(i + 60), 5 + 7 * rnd(i), i % 3 ? h : mix(b, C.ink, 0.35));
    rows((x, y, q, i, j) => { const c = ["#FF9CC8", "#FFC93C", "#7FD8FF", "#B8F2A0", "#FFB07A"][(q * 2 + j) % 5]; ell(x, y + 92, 95, 84, mix(b, C.ink, 0.62)); clip(() => { g.beginPath(); g.ellipse(x, y + 92, 95, 84, 0, 0, TAU); g.rect(x - 110, y - 60, 228, 152); }, () => { ell(x, y + 172, 92, 26, mix(b, C.ink, 0.3)); const u = hopAt(t, q, p.n, p.mood === 1 ? 1 : 0, 0.5);
      if (p.mood === 0 && q % 3 === 1) { at2(x + 46, y + 84, () => { line([[0, 60], [0, -30]], C.cream, 6); g.beginPath(); g.arc(0, -26, 46, Math.PI, 0); g.closePath(); fill(PAX[q % 6]); [-1, 1].forEach((v) => poly([[v * 10, -72], [v * 28, -62], [v * 24, -26], [v * 8, -26]], C.cream)); }, { r: 0.16 }); }
      worm(x - 4, y + 88 - u, c, t, q * 0.9, { look: [clamp(p.look[0] + (2 - i) * 0.22, -1, 1), p.look[1]], joy: p.mood === 0 && q % 2 ? 1 : 0, zz: p.mood === 0 && q % 5 === 2 ? 1 : 0, open: p.mood === 3 ? 0.6 : p.n * 0.7, shock: p.mood === 3 ? 0.6 : 0, mouth: p.mood === 2 ? -1 : 1 });
      if (p.mood === 2 && (q + j) % 2 === 0) { const a2 = Math.sin(t * 8 + q) * 0.5; at2(x + 40, y + 96, () => { line([[-10, 20], [0, -34]], mix(c, C.ink, 0.26), 13); poly([[0, -34], [42, -62], [52, -30], [26, -12]], "#FFFDF6"); }, { r: a2 }); } }); }); };
  // the empty plot
  const PLOT = ["#0E8DBB", "#D2F7EA"], FRESH = ["#2F7FE0", "#D6F7FF"], DUSK = ["#B83A66", "#FFC46E"];
  const weed = (x, y, s, r) => at2(x, y, () => { for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(0, 0, 44, 18 + 4 * (i % 3), i * 0.46, 0, TAU); g.strokeStyle = i % 2 ? "#A8703C" : "#D9A05E"; g.lineWidth = 6; g.stroke(); } }, { s, r });
  const plotBack = (t, pal, { sun = [226, 640], gc = "#D9893C", grass = 1 } = {}) => { back(pal, sun[1], sun[0]); circ(sun[0], sun[1], 74, "#FFF3C4"); circ(sun[0], sun[1], 62, C.yelL); [[180, 560, 0.8, 1], [560, 520, 1, 2], [900, 560, 0.7, 3]].forEach(([x, y, s, i]) => cloud(x + 22 * Math.sin(t * TAU / 42 * i), y, s, "rgba(255,255,255,.42)")); for (let i = 0; i < 12; i++) { const h = 60 + 120 * rnd(i + 7); rect(-20 + i * 96, FL - h, 88, h, mix(pal[0], C.ink, 0.12) + "66", [8, 8, 0, 0]); } ell(260, FL + 26, 420, 66, mix(gc, "#FFF3C4", 0.2)); ell(860, FL + 30, 420, 58, mix(gc, "#FFF3C4", 0.12)); rect(-20, FL + 10, W + 40, 90, gc); rect(-20, FL + 10, W + 40, 8, "rgba(255,255,255,.28)"); if (grass) [[60, 5], [330, 3], [690, 4], [1010, 5]].forEach(([x, n]) => { for (let i = 0; i < n; i++) { const w = 6 * Math.sin(t * TAU / 3 + i + x); line([[x + i * 11, FL + 18], [x + i * 13 + w, FL - 14 - 12 * rnd(i + x)]], "#3E8E4E", 8); } }); };
  // paper things
  const lines = (x, y, w, n, c = "#CFC9EE", d = 24, h = 11) => { for (let i = 0; i < n; i++) rect(x, y + i * d, w * [1, 0.82, 0.94, 0.6][i % 4], h, c, h / 2); };
  const contract = (x, y, s, t, o = {}) => { const p = { look: [0, 0.4], shock: 0, open: 0, mouth: 1, tapf: 0, r: 0, sd: 0.8, ...o }; ell(x, y + 4, 190 * s, 15 * s, "rgba(20,10,60,.35)"); [-1, 1].forEach((q) => { const u = q > 0 ? 12 * Math.abs(Math.sin(t * 9)) * p.tapf : 0; line([[x + q * 70 * s, y - 60 * s], [x + q * 70 * s, y - 10]], C.ink, 17 * s); ell(x + q * 70 * s + 14 * s, y - 6 - u, 36 * s, 15 * s, C.ink); }); at2(x, y - 44 * s, () => { for (let i = 5; i > 0; i--) rect(-164 + i * 6, -500 + i * 5, 328, 488, i % 2 ? "#CFC9EE" : "#A9A0DC", 12); rect(-164, -500, 328, 488, "#FFFDF6", 12); rect(-164, -500, 328, 78, C.navyL, [12, 12, 0, 0]); text("CONTRACT", 0, -444, 52, "#FFF"); [-54, 54].forEach((q) => circ(q, -330, 39 * (1 + 0.3 * p.shock), "#CFC9EE")); at2(0, 0, () => face(54, -330, 32, -262, t, "#CFC9EE", { sd: p.sd, open: p.open, mouth: p.mouth, o: { look: p.look, shock: p.shock } })); lines(-128, -206, 256, 6, "#CFC9EE", 30, 13); }, { s, r: p.r }); };
  const ticket = (x, y, s, t, o = {}) => { const p = { c: C.yel, w: 330, h: 150, look: [0, 0], joy: 0, open: 0, shock: 0, r: 0, txt: "OPTION", sd: 0, sh: 1, ...o }, d = mix(p.c, C.ink, 0.26), w = p.w / 2, h = p.h / 2; const sh = (o2) => { g.beginPath(); g.moveTo(-w, -h + o2); g.lineTo(w, -h + o2); g.lineTo(w, -20 + o2); g.arc(w, o2, 20, -Math.PI / 2, Math.PI / 2, true); g.lineTo(w, h + o2); g.lineTo(-w, h + o2); g.lineTo(-w, 20 + o2); g.arc(-w, o2, 20, Math.PI / 2, -Math.PI / 2, true); g.closePath(); }; at2(x, y, () => { if (p.sh) { sh(12); fill(d); } sh(0); fill(p.c); if (p.txt) { for (let i = 0; i < 6; i++) rect(-w + 104, -h + 12 + i * 23, 6, 13, d, 3); at2(-w + 58, 0, () => face(18, -10, 14, 20, t, d, { sd: p.sd, joy: p.joy, open: p.open, o: { look: p.look, shock: p.shock } })); text(p.txt, -w + 220, 18, 50, C.ink); } else face(24, -8, 17, 26, t, d, { sd: p.sd, joy: p.joy, open: p.open, o: { look: p.look, shock: p.shock } }); }, { s, r: p.r }); };
  const permit = (x, y, s, r = 0) => at2(x, y, () => { rect(-96, -116, 196, 244, "rgba(16,8,48,.35)", 12); rect(-98, -122, 196, 240, C.cream, 12); g.strokeStyle = C.mintS; g.lineWidth = 7; box(-86, -110, 172, 216, 8); g.stroke(); text("PERMIT", 0, -62, 40, C.ink); lines(-62, -40, 124, 2, "#D9C9B4", 20, 9); [[-24, 0.25], [24, -0.25]].forEach(([a, q]) => at2(a, 72, () => rect(-13, -10, 26, 56, C.coralS, 4), { r: q })); circ(0, 50, 46, C.coral); star(0, 52, 26, C.yel); }, { s, r });
  // the price: a tag with no number on it, and ice
  const priceTag = (x, y, s, t, o = {}) => { const p = { c: C.coral, look: [0, 0], shock: 0, open: 0, joy: 0, mouth: 1, r: 0, txt: 1, sd: 0, ...o }, d = mix(p.c, C.ink, 0.28); at2(x, y, () => { const sh = (q) => { g.beginPath(); g.moveTo(0, -132 + q); g.lineTo(92, -70 + q); g.lineTo(92, 118 + q); g.quadraticCurveTo(92, 132 + q, 78, 132 + q); g.lineTo(-78, 132 + q); g.quadraticCurveTo(-92, 132 + q, -92, 118 + q); g.lineTo(-92, -70 + q); g.closePath(); }; g.beginPath(); g.moveTo(0, -96); g.bezierCurveTo(-30, -160, 40, -170, 8, -210); g.strokeStyle = C.cream; g.lineWidth = 7; g.lineCap = "round"; g.stroke(); sh(10); fill(d); sh(0); fill(p.c); circ(0, -92, 15, C.cream); circ(0, -92, 8, d); face(32, -22, 23, 26, t, d, { sd: p.sd, joy: p.joy, open: p.open, mouth: p.mouth, o: { look: p.look, shock: p.shock } }); if (p.txt) { rect(-72, 60, 144, 52, C.cream, 10); text("PRICE", 0, 100, 42, C.ink); } }, { s, r: p.r }); };
  const ice = (x, y, w, h, k, s = 1) => { if (k <= 0) return; at2(x, y, () => { const b = () => box(-w / 2, -h, w, h, 26); clip(() => { g.beginPath(); g.rect(-w, -h * k - 2, w * 2, h * k + 30); }, () => { rect(-w / 2, -h + 10, w, h, "rgba(30,90,170,.4)", 26); b(); fill("rgba(170,230,255,.3)"); clip(b, () => { poly([[-w / 2, -h], [-w * 0.1, -h], [-w / 2, -h * 0.35]], "rgba(255,255,255,.3)"); poly([[w * 0.3, -h], [w * 0.4, -h], [-w * 0.05, 0], [-w * 0.15, 0]], "rgba(255,255,255,.2)"); poly([[w / 2, -h * 0.5], [w / 2, 0], [w * 0.12, 0]], "rgba(60,150,230,.28)"); }); b(); g.strokeStyle = "rgba(240,252,255,.95)"; g.lineWidth = 8; g.stroke(); }); if (k > 0.95) { [[-0.36, 0.13], [-0.1, 0.17], [0.16, 0.14], [0.38, 0.1]].forEach(([a, r]) => circ(a * w, -h + 2, r * w, "#FFFFFF")); rect(-w / 2 - 4, -h - 4, w + 8, 22, "#FFFFFF", 11); } }, { s }); };
  const flakes = (t, n = 22, k = 1) => { for (let i = 0; i < n; i++) { const q = mod(t * (0.22 + 0.16 * rnd(i)) + rnd(i + 9), 1), x = W * rnd(i + 30) + 26 * Math.sin(t * 1.6 + i); g.save(); g.globalAlpha *= k * Math.min(1, q * 8, (1 - q) * 5); circ(x, 500 + 520 * q, 4 + 6 * rnd(i + 2), "#FFFFFF"); g.restore(); } };
  // pockets that would like the money
  const pocket = (x, y, s, c, t, o = {}) => { const p = { open: 0.5, look: [-0.6, 0.4], sd: 0, ...o }, d = mix(c, C.ink, 0.3), w = 122; at2(x, y, () => { const sh = () => { g.beginPath(); g.moveTo(-w, -150); g.lineTo(w, -150); g.lineTo(w, 60); g.quadraticCurveTo(0, 150, -w, 60); g.closePath(); }; at2(6, 10, () => { sh(); fill(d); }); sh(); fill(c); g.save(); g.setLineDash([15, 11]); at2(0, -34, () => { sh(); g.strokeStyle = "#FFE08A"; g.lineWidth = 6; g.stroke(); }, { sx: 0.86, sy: 0.8 }); g.restore(); const m = 34 + 46 * p.open; ell(0, -150, w, m * 0.62, d); ell(0, -148, w - 16, m * 0.42, "#2A0F3A"); eyes(42, -58, 27, t, d, { sd: p.sd, o: { look: p.look, shock: p.open * 0.5 } }); smile(0, 14, 24, 1, 8); }, { s }); };
  // the glass safe: the project's own account
  const safe = (x, y, s, t, o = {}) => { const p = { open: 0, inside: null, lab: 1, lx: 0, sq: 0, tr: 0, ...o }; ell(x, y + 4, 170 * s, 14 * s, "rgba(10,6,40,.4)"); at2(x, y, () => { [-104, 104].forEach((q) => rect(q - 24, -18, 48, 20, C.ink, 6)); rect(-150, -312, 306, 300, "#163A6E", 26); rect(-150, -312, 296, 292, "#3F7FC8", 26); rect(-122, -286, 240, 240, "#0F2F5E", 14); rect(-122, -286, 240, 240, "rgba(170,235,255,.3)", 14); if (p.inside) p.inside(); clip(() => box(-122, -286, 240, 240, 14), () => { poly([[-122, -286], [-40, -286], [-122, -150]], "rgba(255,255,255,.3)"); poly([[10, -286], [44, -286], [-76, -46], [-110, -46]], "rgba(255,255,255,.16)"); });
      if (p.open < 0.98) { const k = 1 - p.open; at2(-122, -166, () => { g.strokeStyle = "rgba(235,250,255,.95)"; g.lineWidth = 9 / Math.max(k, 0.3); box(4, -116, 232, 232, 12); g.stroke(); at2(206, 0, () => { circ(0, 0, 30, C.yelS); circ(0, 0, 20, "#163A6E"); for (let i = 0; i < 3; i++) at2(0, 0, () => rect(-40, -5, 80, 10, C.yel, 5), { r: i * TAU / 6 + t * p.tr }); circ(0, 0, 11, C.yelL); }); }, { sx: Math.max(k, 0.02), sy: 1 }); } if (p.open > 0.4) { poly([[-122, -286], [-176, -318], [-176, -28], [-122, -46]], "rgba(190,240,255,.6)"); line([[-122, -286], [-176, -318], [-176, -28], [-122, -46]], "rgba(235,250,255,.95)", 8); }
      if (p.lab) tag("PROJECT ACCOUNT", p.lx, -346, 33, C.yel, C.ink, { s: p.lab }); }, { sx: s * (1 + p.sq), sy: s * (1 - p.sq) }); };
  // an abacus with faces
  const abacus = (t, n = 0) => { lower("#0B3A44"); rect(20, 1250, 1040, 640, "#6B3A24", 30); rect(44, 1274, 992, 592, "#0F4E58", 18); for (let j = 0; j < 3; j++) { const y = 1366 + j * 212; rect(30, y - 7, 1020, 14, "#D9A05E", 7); const m = Math.floor(mod(t * 1.6 + j * 1.3, 7)), f = E.io(clamp(mod(t * 1.6 + j * 1.3, 1) * 1.6)); for (let i = 0; i < 6; i++) { const L = 122 + i * 116, R = 122 + i * 116 + 234, k = i > 5 - m ? 1 : i === 5 - m ? f : 0, x = lerp(L, R, clamp(k)), c = PAX[(i + j * 2) % 6]; ell(x + 5, y + 8, 55, 72, "rgba(6,20,40,.4)"); ell(x, y, 54, 72, mix(c, C.ink, 0.28)); ell(x - 3, y - 5, 48, 65, c); at2(x, y, () => face(17, -14, 13, 18, t, mix(c, C.ink, 0.28), { sd: i + j * 2.2, joy: n > 0.3 ? 1 : 0, o: { look: [0.3, -0.8] } })); } } rect(20, 1250, 24, 640, "#8A4A26", 12); rect(1036, 1250, 24, 640, "#8A4A26", 12); };
  // the crane: f = folded, w = it walks
  const crane = (x, y, s, t, o = {}) => { const p = { f: 0, walk: 0, case: 0, look: [-0.5, 0.4], sad: 0, ...o }, h = lerp(470, 250, p.f), c = C.yel, d = C.yelS; ell(x, y + 3, 80 * s, 10 * s, "rgba(20,10,60,.3)"); at2(x, y, () => { const u = (q) => (p.walk ? Math.sin(t * 15 + q) : 0); if (p.f > 0.3) [0, Math.PI].forEach((q, i) => { line([[-16 + i * 32, -40], [-16 + i * 32 + 22 * u(q), -4 - 12 * Math.max(0, -u(q))]], d, 15); ell(-16 + i * 32 + 22 * u(q) + 8, -4 - 12 * Math.max(0, -u(q)), 26, 11, C.ink); }); else rect(-62, -24, 124, 26, C.ink, 6); const y0 = p.f > 0.3 ? -34 : -20; [-1, 1].forEach((q) => rect(q * 26 - 6, y0 - h, 12, h, d, 4)); const n = Math.round(h / 52); for (let i = 0; i < n; i++) { const a = y0 - (i * h) / n, b = y0 - ((i + 1) * h) / n; line([[i % 2 ? 26 : -26, a], [i % 2 ? -26 : 26, b]], c, 9); } at2(0, y0 - h, () => {
        at2(0, -30, () => { for (let i = 0; i < 5; i++) line([[-50 - i * 54, i % 2 ? 16 : -16], [-50 - (i + 1) * 54, i % 2 ? -16 : 16]], c, 7); rect(-330, -22, 300, 11, d, 5); rect(-330, 11, 300, 11, d, 5); if (p.f < 0.35) { line([[-262, 14], [-262, 120 + 10 * Math.sin(t * 3)]], C.ink, 5); at2(-262, 134 + 10 * Math.sin(t * 3), () => { g.beginPath(); g.arc(0, 6, 15, -1.2, Math.PI); g.strokeStyle = C.ink; g.lineWidth = 9; g.stroke(); }); } }, { r: -1.42 * p.f, sx: 1 - 0.34 * p.f, sy: 1 }); rect(26, -48, 116 * (1 - 0.6 * p.f), 32, d, 6); if (p.f < 0.6) rect(100, -40, 46, 52, "#8C86C9", 6);
        rect(-52, -78, 108, 90, d, 16); rect(-52, -82, 104, 86, c, 16); face(24, -46, 17, -16, t, d, { sd: 0.5, mouth: p.sad ? -1 : 1, o: { look: p.look } }); }); if (p.case > 0) at2(78, -86, () => { line([[-40, -40], [-6, -48]], d, 14); rect(-26, -58, 40, 26, C.ink, 8); rect(-17, -50, 22, 14, "#B83A66"); rect(-50, -40, 100, 72, "#6E2F5E", 10); rect(-50, -40, 94, 66, "#9E4A8E", 10); rect(-32, -40, 10, 66, C.cream); rect(18, -40, 10, 66, C.cream); }, { s: p.case, r: 0.06 * u(0) }); }, { s }); };
  // calendar, cards, book, cricket
  const calendar = (x, y, s, a, b, r = 0) => at2(x, y, () => { rect(-126, -130, 262, 290, "rgba(20,10,56,.35)", 22); rect(-130, -140, 260, 288, "#FFFDF6", 22); rect(-130, -140, 260, 92, C.coral, [22, 22, 0, 0]); [-66, 66].forEach((q) => { circ(q, -138, 13, C.ink); rect(q - 6, -172, 12, 44, "#C9C3EE", 6); }); text(a, 0, -72, 66, "#FFF"); text(b, 0, 72, 96, C.ink); }, { s, r });
  const cricket = (x, y, s, t, on = 1) => at2(x, y, () => { const v = on ? Math.sin(t * 46) : 0; [[-30, -20, -56, 0], [-12, -14, -20, 4], [10, -14, 14, 4]].forEach(([a, b, c2, d]) => line([[a, b], [(a + c2) / 2 - 10, b - 16], [c2, d]], "#1C7F4E", 6)); ell(-6, -24, 46, 19, "#22B08C", -0.08); at2(-14, -30, () => ell(-14, -8, 38, 11, "#BFF5E2", 0.1), { r: -0.18 - 0.09 * v }); at2(-10, -30, () => ell(-14, -10, 38, 11, "#8FE8C6", 0.1), { r: 0.02 + 0.09 * v }); circ(38, -34, 23, C.mint); eye(44, -40, 11, { look: [0.4, 0], shock: 0, lid: 0.35, blink: 0 }, "#22B08C"); line([[44, -56], [62, -86], [86, -92 + 5 * Math.sin(t * 5)]], "#1C7F4E", 4); line([[36, -56], [44, -92], [62, -108 + 5 * Math.sin(t * 5 + 1)]], "#1C7F4E", 4); g.beginPath(); g.arc(46, -30, 9, 0.3, 1.8); g.strokeStyle = C.ink; g.lineWidth = 4; g.stroke(); }, { s });
  const qcard = (x, y, s, n, c, r, draw2) => at2(x, y, () => { rect(-98, -118, 200, 250, "rgba(16,8,48,.35)", 18); rect(-100, -126, 200, 250, "#FFFDF6", 18); rect(-100, -126, 200, 14, c, [18, 18, 0, 0]); circ(-54, -70, 34, c); text(n, -54, -52, 50, "#FFF"); draw2(); }, { s, r });
  const think = (x, y, s, fn, tx = 1) => at2(x, y, () => { [[tx * 58, 112, 16], [tx * 84, 146, 10]].forEach(([a, b, r]) => circ(a, b, r, "#FFFFFF")); [[-70, 10, 62], [0, -36, 82], [74, 8, 64], [0, 40, 76]].forEach(([a, b, r]) => circ(a, b + 8, r, "rgba(27,17,71,.22)")); [[-70, 10, 62], [0, -36, 82], [74, 8, 64], [0, 40, 76]].forEach(([a, b, r]) => circ(a, b, r, "#FFFFFF")); fn(); }, { s });
  // ---------- 1. the empty plot: he paid, nobody built, he is delighted ----------
  function plot(t, o = {}) {
    const p = { fade: 1, tilt: 1, tw: 1, tape: 0, lx: 330, pal: PLOT, sun: [226, 640], worms: {}, bl: null, bh: {}, weed: 1, gc: "#D9893C", lounge: 1, sg: 1, ...o }, N = w1("vo01", 7), B = w1("vo01", 8), M = w1("vo01", 3), f = clamp((t - B) / 0.5);
    plotBack(t, p.pal, { sun: p.sun, gc: p.gc }); const til = p.tilt && t > B ? 0.13 * E.spring(f) : 0; if (p.sg) sign(820, FL + 20, 1.14, t, { fade: p.fade, tw: p.tw, r: til, tape: p.tape });
    if (p.weed) { const q = (t - N + 0.35) / 1.9; if (q > 0 && q < 1) weed(lerp(1200, -120, q), FL + 26 - 76 * Math.abs(Math.sin(q * 13)), 1, -q * 16); }
    brick(860, FL + 76, 0.98, t, { look: p.bl || (t > N && t < 3.4 ? [0, -0.8] : [-0.5, -0.2]), mouth: t > N && t < 3.6 ? -1 : 1, ...(p.bk || {}) }); if (p.lounge) { lounge(p.lx, FL + 78, 1.98, t, { open: 0.3 + 0.12 * Math.sin(t * TAU), ...p.bh }); }
    if (p.lounge && t > M && t < M + 1.5) { const q = (t - M) / 1.5; coin(500 + 210 * q, 690 - 150 * Math.sin(Math.PI * q * 0.8) - 60 * q, 46 * Math.min(1, q * 8, (1 - q) * 6), t, { look: [-0.8, 0.5], r: 0.2 * Math.sin(t * 5) }); [-1, 1].forEach((v) => at2(500 + 210 * q + v * 40, 690 - 150 * Math.sin(Math.PI * q * 0.8) - 60 * q - 8, () => ell(v * 22, 0, 26 * Math.min(1, q * 8, (1 - q) * 6), 12, "#FFFDF6", 0), { r: v * (-0.5 + 0.6 * Math.sin(t * 26)) })); }
    burrows(t, p.worms);
  }

  // ---------- 2. so why is he smiling? ----------
  function why(t) {
    const a = w1("vo02", 0), W1 = w1("vo02", 1), H = w1("vo02", 3), SM = w1("vo02", 4), k = pr(t, a - 0.1, 0.5, E.back);
    plotBack(t, PLOT, { sun: [930, 590] }); burrows(t, { mood: 3, look: [0, -0.95] });
    lounge(292, FL + 82, 2.12, t, { open: 0.35 + 0.2 * Math.sin(t * TAU * 1.5), up: 0.1 * Math.sin(t * 9) }); if (t > SM) [[430, 706, 40], [476, 640, 26], [392, 628, 20]].forEach(([x, y, r], i) => spark(x, y, r * hit(t, SM + i * 0.09, 1.3), "#FFFBE6"));
    const sc = t > W1 ? Math.sin(t * 22) : 0; goose(lerp(1240, 892, k), FL + 72, 1.76, -1, t, { hh: C.yel, look: t > H ? [0.8, 0.1] : [0.6, 0.5], shock: 0.25, w: -2.15 + 0.16 * sc, rot: 0.02 * sc }); if (t > W1) say("?", 700, 620, 108, pr(t, W1 - 0.03, 0.3, E.back), { tx: 1, fg: "#7A3FD0" });
    brick(622, FL + 82, 1.36, t, { look: [lerp(0.7, -0.95, pr(t, a - 0.05, 0.35)), -0.5], air: 26 * hit(t, a - 0.05, 0.5), shock: 0.4 * hit(t, a, 0.9), mouth: -1 });
  }

  // ---------- 3. rewind ----------
  const RW = () => w1("vo03", 0) - 0.3;
  function rewind(t) {
    const a = RW(), J = w1("vo03", 2), u = t - a, k = pr(t, a + 0.1, 1.0, E.io), an = lerp(0.35, -2.5, pr(t, a, 1.2, E.io)), sun = [540 + 430 * Math.cos(an - 2.2), 860 - 330 * Math.max(-0.1, -Math.sin(an - 2.2) * -1)], jp = pr(t, J - 0.12, 0.4, E.back);
    plot(t, { fade: 1 - k, tilt: 0, lx: 330 - 760 * E.in(clamp((u - 0.05) / 0.75)), pal: [mix(PLOT[0], FRESH[0], k), mix(PLOT[1], FRESH[1], k)], sun: [lerp(226, 200, k), 640 - 70 * Math.sin(Math.PI * k)], weed: 0, bl: [-0.6, -0.3], bk: { mouth: 1, joy: k > 0.95 ? 1 : 0 }, worms: { mood: 1, pal: 0 }, bh: { joy: 0, shock: 0.8, open: 0.6 }, gc: mix("#D9893C", "#57B870", k) });
    if (k > 0.9) [[650, 560, 30], [1010, 600, 26], [690, 760, 20]].forEach(([x, y, r], i) => spark(x, y, r * Math.abs(Math.sin((t + i * 0.3) * 4)), "#FFFBE6"));
    if (u < 1.15) { const s = 1 - pr(t, a + 0.95, 0.2); g.save(); g.globalAlpha *= s; for (let i = 0; i < 9; i++) { const y = 500 + i * 58, q = mod(-t * 2.4 + i * 0.37, 1); rect(-300 + 1500 * q, y, 260, 7, "rgba(255,255,255,.55)", 4); } g.restore(); const b = 1 + 0.08 * Math.sin(t * TAU * 3); at2(540, 372, () => [0, 1].forEach((i) => { poly([[-10 + i * 104 - 40, 0], [64 + i * 104 - 40, -66], [64 + i * 104 - 40, 66]], C.ink); poly([[-10 + i * 104 - 40, -8], [64 + i * 104 - 40, -74], [64 + i * 104 - 40, 58]], C.yel); }), { s: b * Math.min(1, u * 8) * s }); }
    for (let i = 0; i < 6; i++) { const q = clamp((t - J + 0.62 - i * 0.07) / 0.5); if (q > 0 && q < 1) at2(lerp(-80, 330, q), lerp(620 + i * 60, 740, q) - 90 * Math.sin(Math.PI * q), () => { rect(-60, -66, 120, 130, "#FFFDF6", 8); rect(-60, -66, 120, 36, C.coral, [8, 8, 0, 0]); lines(-40, -14, 80, 3); }, { r: 3 * (1 - q) }); }
    calendar(330, 760, 1.34 * jp, "JAN", "2027", -0.05 + 0.02 * Math.sin(t * 3)); burst(330, 760, 220, t, J, C.yelL, 14);
  }

  // ---------- 3b. a permit, and a small ticket in front of a huge contract ----------
  const queue = (t, n, joy) => { shelf("#3B1F86", "#43258F", "#B79CFF"); rows((x, y, q, i, j) => { const u = hopAt(t, q, n, joy, 0.8); ell(x, y + 176, 74, 8, "rgba(10,4,40,.4)"); [-1, 1].forEach((v) => line([[x + v * 26, y + 130 - u], [x + v * 26, y + 172]], C.ink, 9)); ticket(x, y + 92 - u, 1, t, { c: ["#FFC93C", "#FF9CC8", "#7FD8FF", "#4CE0B3", "#FF9F6B"][(q * 2 + j) % 5], w: 150, h: 112, txt: null, sd: q * 0.7, joy: joy && q % 2, open: n * 0.7, look: [(2 - i) * 0.25, -0.9], r: 0.05 * Math.sin(t * 3 + q) }); }); };
  function option(t) {
    const DV = w1("vo03", 4), PM = w1("vo03", 7), OF = w1("vo03", 10), OP = w1("vo03", 13), BF = w1("vo03", 14), BG = w1("vo03", 16), CT = w1("vo03", 17), pm = pr(t, PM - 0.08, 0.36, E.back), tk = pr(t, OF - 0.05, 0.5, E.out), n = hit(t, CT, 0.6), stomp = hit(t, BG, 0.5);
    back(["#4A1F96", "#FF9CC0"], 720); for (let i = 0; i < 7; i++) rect(-30 + i * 180, 470, 10, FL - 470, "rgba(255,255,255,.05)"); rect(-20, FL - 90, W + 40, 90, "rgba(30,8,80,.25)"); ground("#5B2A9E"); queue(t, hit(t, OP, 0.6), 1);
    const cs = lerp(0.86, 1, pr(t, BG - 0.1, 0.25, E.back)); contract(512, FL + 24 - 26 * stomp * Math.abs(Math.sin((t - BG) * 16)), 1.0 * cs, t, { tapf: t > OP ? 1 : 0, look: t < PM ? [0.5, 0.3] : t < OF ? [0.9, -0.1] : [0.1, 0.95], mouth: t > OF ? -1 : 1, shock: 0.4 * hit(t, OP, 0.8), open: 0.5 * n, r: 0.012 * Math.sin(t * 9) * (t > OP ? 1 : 0) });
    king(lerp(1240, 900, pr(t, DV - 0.25, 0.5, E.back)), FL + 72, 1.95, -1, t, { look: t < OF ? [0.7, -0.4] : [0.8, 0.2], w: t > PM - 0.15 ? -2.35 : 1.8, open: t < OF ? 0.4 + 0.3 * Math.sin(t * 13) : 0.1, sq: 0.04 * hit(t, PM, 0.4) });
    if (pm > 0) { permit(856, 622 - 6 * Math.sin(t * 4), 1.14 * pm, 0.05 * Math.sin(t * 3)); burst(856, 622, 180, t, PM, C.yelL, 14); }
    const j = Math.abs(Math.sin((t - OF) * 9)) * (1 - tk); if (tk > 0) { const x = lerp(1250, 512, tk), y = FL - 40 - 60 * j; [-1, 1].forEach((v) => line([[x + v * 70, y + 60], [x + v * 70 + (tk < 1 ? 16 * Math.sin(t * 26 + v) : 0), FL + 72]], C.ink, 13)); ticket(x, y, 1.12 + 0.12 * hit(t, OP, 0.5), t, { joy: t > OP && t < BF ? 1 : 0, look: t < OP ? [-0.8, 0] : t > BF ? [0.1, -0.95] : [-0.8, 0], open: 0.4 * hit(t, OP, 0.7), r: -0.03 }); burst(512, FL - 40, 230, t, OP, C.yelL, 14); }
    [[BF, 352, FL - 134, "1", C.mint], [CT, 694, 690, "2", C.coral]].forEach(([T, x, y, s, c]) => { const k = pr(t, T - 0.05, 0.3, E.back); if (k > 0) at2(x, y, () => { circ(0, 6, 46, "rgba(20,8,60,.4)"); circ(0, 0, 46, c); circ(0, 0, 38, "#FFFDF6"); text(s, 0, 21, 60, C.ink); }, { s: k }); });
    horn(142, FL + 72, 1.36, 1, t, { look: t < OF ? [0.9, -0.4] : [0.9, 0.1], open: 0.3 * hit(t, OP, 0.8), shock: 0.5 * hit(t, PM, 0.8), w: 1.8, joy: t > OP + 0.15 && t < BG ? 1 : 0 });
  }

  // ---------- 4. one coin in twenty, and the price freezes ----------
  function frozen(t) {
    const a = w1("vo04", 0), PA = w1("vo04", 1), UP = w1("vo04", 2), FV = w1("vo04", 4), PR = w1("vo04", 6), FZ = w1("vo04", 7), cold = pr(t, PR, 0.5), ik = pr(t, FZ - 0.12, 0.34, E.out), out = pr(t, PR - 0.32, 0.3, E.in), tp = pr(t, PR - 0.22, 0.36, E.back);
    back([mix("#1E6B9E", "#1B4FB0", cold), mix("#BFF5E2", "#E2F6FF", cold)], 740); ground(mix("#1E8C8C", "#CFEBFF", cold)); shelf("#174E96", "#1C5AA8", "#9FDCFF");
    rows((x, y, q, i, j) => { const T = FZ + 0.03 + (i + j) * 0.045, k = pr(t, T, 0.26), sh = t > PR && k < 0.5 ? 4 * Math.sin(t * 50 + q) : 0; priceTag(x + sh, y + 96, 0.62, t, { c: PAX[(q * 5 + 1) % 6], txt: 0, sd: q * 0.7, look: [(2 - i) * 0.25, -0.8], shock: t > PR ? 0.5 : 0, open: t > PR ? 0.35 : 0, mouth: t > PR ? -1 : 1 }); ice(x, y + 186, 142, 190, k); });
    if (out < 1) { const y0 = 566 - 260 * out; rect(92, y0 - 74, 896, 204, "rgba(10,30,80,.35)", 30); rect(92, y0 - 84, 896, 204, "#24508F", 30); const lift = pr(t, UP - 0.1, 0.5, E.io), jump = clamp((t - FV + 0.18) / 0.42); for (let q = 0; q < 20; q++) { const x = 140 + (q % 10) * 88.8, y = y0 - 32 + (q >= 10 ? 92 : 0); if (q === 14 && lift > 0) { circ(x, y, 34, "rgba(10,20,60,.4)"); continue; } coin(x, y, 36, t, { sd: q * 0.4, look: [q < 14 ? 0.6 : -0.6, t > UP ? 0.7 : -0.2], shock: 0.5 * hit(t, UP, 0.8) }); }
      const sx = 140 + 4 * 88.8, sy = y0 + 60; if (lift > 0) { const x = lerp(sx, 540, jump), y = lerp(sy - 10, 822, E.io(jump)) - 90 * Math.sin(Math.PI * jump); coin(x, y, lerp(36, 86, lift * 0.3 + 0.7 * jump), t, { look: [0.6, 0.1], joy: jump >= 1 ? 1 : 0, open: 0.5 * (1 - jump), legs: jump > 0.9 ? 1 : 0, k: jump < 1 ? Math.cos(jump * TAU) || 0.1 : 1 }); burst(540, 822, 130, t, FV + 0.24, C.yelL); const ck = pr(t, FV + 0.2, 0.25, E.back); if (ck > 0) tag("1 OF 20", 540, 962, 50, C.cream, C.ink, { s: ck }); } }
    if (tp > 0) { const sh = ik < 0.4 && t > PR ? 7 * Math.sin(t * 55) : 0; ell(540, FL + 40, 190 * tp, 17, "rgba(20,40,90,.3)"); priceTag(540 + sh, lerp(300, 846, tp), 1.24, t, { look: t < FZ ? [0, 0.4] : [0, -0.1], shock: 0.75, open: 0.55, mouth: -1, r: 0.03 * Math.sin(t * 30) * (1 - ik) }); ice(540, FL + 38, 318, 408, ik); burst(540, 830, 260, t, FZ, "#FFFFFF", 14); }
    flakes(t, 24, cold); const gv = t < FV ? pr(t, PA - 0.1, 0.3) : 1 - pr(t, FV + 0.3, 0.3); horn(160, FL + 72, 1.5, 1, t, { look: t < PR ? [0.8, -0.5] : [0.95, -0.1], w: lerp(1.8, 0.3, gv), open: t < FV ? 0.3 : 0.45 * hit(t, FZ, 1), joy: t > FZ + 0.2 ? 1 : 0, sq: 0.04 * hit(t, FZ, 0.4) });
    king(902, FL + 72, 1.8, -1, t, { look: t < PR ? [0.8, 0] : [0.8, -0.1], w: lerp(1.8, 0.2, gv), open: 0.3 * hit(t, FV + 0.2, 0.7), shock: 0.6 * hit(t, FZ, 1), rot: t > PR ? 0.012 * Math.sin(t * 40) : 0 });
  }

  // ---------- 5. past the open pockets, into the glass safe ----------
  function account(t) {
    const a = w1("vo05", 0) - 0.34, IT = w1("vo05", 3), IN = w1("vo05", 5), AU = w1("vo05", 9), AC = w1("vo05", 10), X0 = 1520 * pr(t, a, AU - a, (x) => 0.35 * x + 0.65 * E.io(x)), sx = (X) => X - X0, hop = clamp((t - AU - 0.02) / 0.4), shut = pr(t, AC + 0.08, 0.22, E.in), n = hit(t, AC + 0.28, 0.6), c1 = AC + 0.36, c2 = AC + 0.62;
    back(["#0F4660", "#45B0A8"], 720); for (let i = 0; i < 9; i++) { const x = mod(i * 190 - X0 * 0.5, 1710) - 200; rect(x, 474, 30, FL - 474, "rgba(8,40,60,.28)"); } rect(-20, 520, W + 40, 22, "rgba(8,40,60,.3)"); ground("#0C3A52"); for (let i = 0; i < 10; i++) rect(mod(i * 140 - X0, 1400) - 160, FL + 40, 70, 10, "rgba(255,255,255,.16)", 5); abacus(t, t > c1 ? 1 : 0);
    const SX = 2130, cx = t < AU ? 330 : lerp(330, sx(SX) - 4, E.io(hop)), look = t < AU ? 0.3 : 0.6;
    [[760, "#7FA8FF", 0.2], [1130, "#FF9CC8", 1.1], [1500, "#FF9F6B", 2]].forEach(([X, c, sd], i) => { const x = sx(X); if (x < -260 || x > 1340) return; const near = clamp(1 - Math.abs(x - 330) / 420); pocket(x, 770 + 16 * Math.sin(t * 5 + i), 1.1 + 0.12 * near, c, t, { sd, open: 0.35 + 0.65 * near, look: [clamp((330 - x) / 220, -1, 1), 0.7] }); });
    const inn = hop >= 1; safe(sx(SX), FL + 40, 1.34, t, { open: 1 - shut, sq: 0.03 * n, tr: t > AC + 0.05 && t < AC + 0.9 ? 14 : 0, inside: () => { rect(-122, -72, 240, 26, "#22508F"); if (inn) coin(-4, -128, 62, t, { joy: t > c1 ? 1 : 0, look: [0.7, 0.2], open: 0.3 * n }); } }); burst(sx(SX) - 4, FL - 190, 260, t, AC + 0.3, C.yelL, 14);
    if (!inn) coin(cx, FL - 46 - (t < AU ? 7 * Math.abs(Math.sin(t * 16)) : 0) + (t > AU ? lerp(0, -86, E.io(hop)) - 130 * Math.sin(Math.PI * hop) : 0), lerp(80, 83, hop), t, { legs: 1, walk: t < AU ? 16 : 0, look: [look, t < AU ? -0.1 : -0.4], open: 0.35, shock: t < AU ? 0.25 : 0.5, r: t < AU ? 0.05 * Math.sin(t * 16) : 0 });
    const gx = sx(SX) + 330 - 0; goose(gx, FL + 74, 1.5, -1, t, { gl: 1, look: [0.9, t > c1 ? -0.1 : 0.2], w: t > c1 - 0.1 ? -0.5 + 0.5 * Math.max(hit(t, c1, 0.4), hit(t, c2, 0.4)) : 1.7, open: 0.4 * Math.max(hit(t, c1, 0.4), hit(t, c2, 0.4)) }); [[c1, 560, 0], [c2, 648, 1]].forEach(([T, y], i) => badge(gx - 8 + i * 96 - 40, 556, 40, 1, pr(t, T - 0.03, 0.24, E.back)));
    if (t > a && t < IT + 0.1) { const k = pr(t, w1("vo05", 1) - 0.05, 0.3, E.back) * (1 - pr(t, IT - 0.05, 0.15)); if (k > 0) say("?", 190, 760, 96, k, { tx: 1, fg: "#0F6B7A" }); }
  }

  // ---------- 6. the crane goes home ----------
  function cancelled(t) {
    const a = w1("vo06", 0), CR = w1("vo06", 2), GO = w1("vo06", 3), HM = w1("vo06", 4), PJ = w1("vo06", 5), CA = w1("vo06", 6), f = pr(t, GO - 0.32, 0.5, E.io), wk = clamp((t - HM + 0.06) / 1.0), k = pr(t, CA + 0.02, 0.24, E.back);
    plot(t, { pal: DUSK, sun: [226, 690], fade: 0.25 + 0.75 * pr(t, CA, 0.8), tw: 1 - pr(t, CA, 0.7, E.io), tilt: 0, tape: k, weed: 0, lounge: 0, sg: 1, gc: "#A8603C", bl: wk > 0 ? [clamp((lerp(470, -300, wk) - 860) / 500, -1, 1), -0.4] : [-0.6, -0.6], bk: { mouth: -1, shock: 0.5 * hit(t, CA, 0.9) }, worms: { mood: 2, pal: 1, look: [wk > 0 ? -0.6 : 0, -0.9] } });
    burst(820, 660, 230, t, CA + 0.04, "#FFF6E3", 14); const x = lerp(392, -330, E.in(wk) * 0.35 + wk * 0.65); crane(x, FL + 56, 1.06, t, { f, walk: wk > 0 && wk < 1 ? 1 : 0, case: pr(t, HM - 0.2, 0.28, E.back), look: wk > 0 ? [-0.9, 0.1] : t > CR ? [0.3, 0.7] : [-0.5, 0.6], sad: t > CR ? 1 : 0 });
    horn(lerp(668, 600, pr(t, HM, 0.6)), FL + 74, 1.32, -1, t, { look: t > CA ? [-0.2, -0.6] : [0.7, wk > 0 ? -0.1 : -0.7], shock: t > PJ ? 0.5 : 0.2, open: 0.4 * hit(t, CA, 0.9), w: wk > 0 && t < PJ + 0.1 ? -1.3 + 0.35 * Math.sin(t * 13) : 1.7 });
  }

  // ---------- 7. all of it, plus four percent a year ----------
  function refund(t) {
    const a = w1("vo07", 0), MO = w1("vo07", 2), BK = w1("vo07", 4), AL = w1("vo07", 6), PL = w1("vo07", 9), F4 = w1("vo07", 10), YR = w1("vo07", 12), op = pr(t, MO - 0.1, 0.3, E.out), run = clamp((t - BK + 0.12) / 0.75), rx = lerp(846, 492, E.io(run)), n = Math.max(hit(t, AL, 0.5), hit(t, F4, 0.5)), k4 = pr(t, F4 - 0.08, 0.34, E.back);
    back(["#0F6B5C", "#C8F59A"], 740); for (let i = 0; i < 12; i++) { const an = (i / 12) * TAU + t * 0.3; if (t > AL - 0.1) poly([[492, 780], [492 + Math.cos(an - 0.1) * 1300, 780 + Math.sin(an - 0.1) * 1300], [492 + Math.cos(an + 0.1) * 1300, 780 + Math.sin(an + 0.1) * 1300]], `rgba(255,251,214,${0.26 * pr(t, AL - 0.1, 0.3)})`); } rect(-20, FL, W + 40, 900, "#0D5548"); ground("#128068"); shelf("#0E5F50", "#127060", "#9BE8B8");
    rows((x, y, q, i, j) => { const u = hopAt(t, q, n, 1, 0.8), kk = pr(t, F4 + 0.02 + q * 0.02, 0.28, E.back); ell(x, y + 180, 66, 8, "rgba(4,30,40,.4)"); coin(x - 22 * kk, y + 92 - u, 62, t, { sd: q * 0.7, joy: q % 2 && t > BK ? 1 : 0, open: 0.6 * n, look: [(2 - i) * 0.25, -0.85] }); if (kk > 0) coin(x + 62, y + 136 - u * 0.8, 29 * kk, t, { sd: q, joy: 1 }); });
    safe(872, FL + 40, 1.12, t, { open: op, lab: 1, lx: -56, sq: 0.03 * hit(t, MO, 0.4), inside: () => { rect(-122, -72, 240, 26, "#22508F"); if (run <= 0) coin(-4, -126, 62, t, { look: [-0.8, 0.1], joy: 0, open: 0.4 * op, shock: 0.4 * op }); } });
    const hy = FL - 34; if (run > 0) { const y = lerp(FL - 106, hy, Math.min(1, run * 3)) - (run < 1 ? 40 * Math.abs(Math.sin(run * 10)) : hopAt(t, 0, n, 1, 0.9)); if (k4 > 0) { line([[rx + 62, y + 18], [rx + 120, y + 36]], "#8A4A12", 13); } coin(rx, y, lerp(72, 96, run), t, { legs: 1, walk: run < 1 ? 24 : 0, look: run < 1 ? [-0.8, 0] : t > F4 ? [0.8, 0.3] : [-0.6, -0.2], joy: t > AL && t < PL ? 1 : 0, open: 0.4 + 0.3 * n }); if (k4 > 0) { coin(rx + 156, y + 40, 50 * k4, t, { legs: 1, joy: t > YR ? 1 : 0, look: [-0.7, -0.5], open: 0.3 }); } }
    burst(492, 900, 200, t, AL, C.yelL, 14); burst(648, 940, 120, t, F4, "#FFFFFF");
    const jy = t > AL ? 30 * Math.abs(Math.sin(t * 9)) * (1 - pr(t, YR + 0.2, 0.3)) : 0; horn(166, FL + 74, 1.62, 1, t, { look: [0.9, 0.1], shock: t < AL ? 0.4 * op : 0, joy: t > AL ? 1 : 0, cheek: t > AL ? 1 : 0, open: 0.35 + 0.3 * n, w: t > BK ? -2.35 + 0.3 * Math.sin(t * 12) : 1.7, air: jy });
  }

  // ---------- 8. but what if he changes his mind? ----------
  function mind(t) {
    const a = w1("vo08", 0), CO = w1("vo08", 4), FN = w1("vo08", 6), HE = w1("vo08", 8), CH = w1("vo08", 9), MI = w1("vo08", 11), up = pr(t, CO - 0.22, 0.6, E.spring), sad = pr(t, CH, 0.3), dim = pr(t, CH, 0.5);
    plotBack(t, [mix("#2F7FE0", "#3A4FA8", dim), mix("#D6F7FF", "#C9C8F0", dim)], { sun: [540, 700], gc: "#4DAE68" }); burrows(t, { mood: t > CH ? 3 : 1, look: [0, -0.95], pal: 0 });
    condo(584, FL + 24, 0.95, t, { k: Math.max(0.0, up), joy: t > FN && t < HE ? 1 : 0, look: t < FN ? [0, 0.3] : [-0.7, 0.8], open: t > FN && t < HE ? 0.3 : 0, shock: 0.4 * hit(t, CH, 1) }); if (t > FN && t < CH) [[392, 560, 30], [776, 540, 34], [770, 700, 24]].forEach(([x, y, r], i) => spark(x, y, r * Math.abs(Math.sin((t - FN + i * 0.2) * 5)), "#FFFBE6"));
    safe(904, FL + 56, 0.84, t, { open: 0, lab: 0, inside: () => { rect(-122, -72, 240, 26, "#22508F"); coin(-4, -134, 72, t, { look: t > HE ? [-0.95, -0.1] : [-0.3, -0.7], shock: 0.6 * dim, mouth: t > CH ? -1 : 1, joy: t > FN && t < HE ? 1 : 0 }); } });
    horn(166, FL + 74, 1.6, 1, t, { look: t < HE ? [0.8, -0.7] : [-0.3 + 0.5 * Math.sin(t * 3), -0.75], joy: t > FN - 0.1 && t < HE ? 1 : 0, open: t < HE ? 0.4 : 0.04, w: t > CH ? -1.35 + 0.06 * Math.sin(t * 9) : 1.7, rot: -0.03 * sad, sq: 0.03 * hit(t, CH, 0.5) });
    const tk = pr(t, HE - 0.05, 0.35, E.back); if (tk > 0) { const fl = clamp((t - CH - 0.05) / 0.36), kx = Math.abs(Math.cos(fl * Math.PI)); think(236, 628, 0.98 * tk, () => at2(0, 0, () => { if (fl < 0.5) at2(4, 76, () => { rect(-34, -132, 68, 132, "#C9475F", 8); rect(-34, -132, 58, 132, "#FF8A7D", 8); for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) rect(-24 + i * 24, -118 + j * 26, 15, 16, "#FFF3C4", 2); }); else { ell(0, 66, 78, 16, "#FFD98A"); line([[-44, 64], [-36, 10], [-22, -44]], "#8A4A26", 11); [[-0.3, 1], [0.35, 1], [-2.7, 1], [-2.0, 1]].forEach(([r]) => at2(-22, -46, () => ell(26, 0, 30, 10, C.mintS), { r })); at2(28, 58, () => { line([[-26, 0], [18, -34]], "#B8703C", 6); line([[-18, -34], [26, 0]], "#B8703C", 6); line([[-20, -38], [2, -12], [30, -16]], C.coral, 9); }); circ(50, -40, 16, C.yel); } }, { sx: Math.max(kx, 0.05), sy: 1 }), -1); }
    if (t > MI - 0.05) say("?", 812, 640, 92, pr(t, MI - 0.03, 0.28, E.back), { tx: 1, fg: "#3A4FA8" });
  }

  // ---------- 9. the last page is empty ----------
  function theatre(t) {
    const N0 = w1("vo09", 0), AN = w1("vo09", 2), PT = w1("vo09", 4), YT = w1("vo09", 5), CK = fin("vo09") + 0.08, F = [N0 + 0.08, AN - 0.02, PT - 0.02], P = [["PERMIT", "NEEDED", 1], ["UP TO 5%", "INTO THE ACCOUNT", 1], ["CANCELLED?", "MONEY BACK", 1], ["HE WALKS", "AWAY?", 0]];
    back(["#4A0F3A", "#B8325A"], 720); rect(-20, 470, W + 40, FL - 470, "rgba(40,4,40,.35)"); poly([[430, 440], [650, 440], [900, FL + 40], [180, FL + 40]], "rgba(255,243,200,.2)"); ell(540, FL + 34, 400, 34, "rgba(255,243,200,.3)"); ground("#6E3A26"); [0, 1, 2, 3, 4, 5].forEach((i) => rect(i * 200 - 40, FL + 9, 6, 80, "rgba(40,10,20,.3)"));
    [-1, 1].forEach((q) => { for (let i = 0; i < 3; i++) { const x = 540 + q * (560 - i * 50) + 4 * Math.sin(t * 1.4 + i); rect(x - 34, 470, 68, FL - 462, ["#D93A55", "#B82846", "#8E1E3C"][i], [0, 0, 30, 30]); } }); for (let i = 0; i < 7; i++) { ell(30 + i * 172, 486, 98, 48, i % 2 ? "#D93A55" : "#C22E4C"); } rect(-20, 462, W + 40, 26, "#8E1E3C");
    lower("#3A0F2E"); for (let j = 0; j < 3; j++) { const y = 1282 + j * 212; for (let i = 0; i < 6; i++) { const x = (j % 2 ? -50 : 0) + 90 + i * 205, q = j * 6 + i, c = PAX[(q * 5 + 1) % 6]; rect(x - 84, y + 4, 168, 210, "#6E1638", 30); rect(x - 76, y - 4, 152, 200, "#A8234A", 28); blob(x, y + 82 - hopAt(t, q, hit(t, YT, 0.7), 0, 0.5), 54, c, t, q * 0.7, { mouth: t > PT ? -1 : 1, open: 0.5 * hit(t, YT, 1), o: { look: [clamp((540 - x) / 500, -1, 1) * 0.7 + (t > CK + 0.35 && q % 5 === 2 ? 0.4 : 0), -0.85], shock: 0.5 * hit(t, YT, 1.2), lid: 0 } }); rect(x - 88, y + 150, 176, 62, "#8E1E3C", 20); } }
    // the rule book on its stand
    at2(540, 760, () => { rect(-16, 150, 32, 150, "#5B2A3E"); rect(-110, 286, 220, 22, "#5B2A3E", 10); rect(-268, -196, 536, 372, "#2B4FBF", 18); const pg = (x0, i, side) => { rect(x0, -184, 250, 344, "#FFFDF6", side > 0 ? [0, 12, 12, 0] : [12, 0, 0, 12]); const c = x0 + 125; if (i === null || i < 0) { lines(x0 + 40, -120, 170, 4, "#E4DFF5", 46, 14); return; } const [A1, A2, ok] = P[i]; const f = (s, z) => { g.font = `800 ${z}px Outfit`; return Math.min(z, (z * 222) / g.measureText(s).width); }; text(A1, c, -112, f(A1, 46), C.ink); text(A2, c, -66, f(A2, 46), C.ink); if (ok) { lines(x0 + 44, -36, 162, 3, "#CFC9EE", 26, 11); badge(c, 98, 40, 1); } else { g.save(); g.setLineDash([16, 13]); box(x0 + 26, -30, 198, 168, 14); g.strokeStyle = "#CFC9EE"; g.lineWidth = 6; g.stroke(); g.restore(); } };
      let i = 0; F.forEach((T, k) => { if (t > T + 0.3) i = k + 1; }); const fl = F.findIndex((T) => t > T && t <= T + 0.3); pg(-250, i - 1, -1); pg(0, fl >= 0 ? fl + 1 : i, 1); if (fl >= 0) { const q = E.io(clamp((t - F[fl]) / 0.3)), c = Math.cos(q * Math.PI); if (c > 0) at2(0, 0, () => pg(0, fl, 1), { sx: Math.max(c, 0.02), sy: 1 + 0.06 * Math.sin(Math.PI * q) }); else at2(0, 0, () => pg(-250, fl, -1), { sx: Math.max(-c, 0.02), sy: 1 + 0.06 * Math.sin(Math.PI * q) }); } rect(-5, -190, 10, 356, "#CFC9EE"); });
    const ci = pr(t, YT + 0.12, 0.3, E.back); if (ci > 0) { cricket(664, 890, 1.12 * ci, t, t > CK); if (t > CK) [0, 1, 2].forEach((i) => { const q = mod((t - CK) * 1.5 + i / 3, 1); g.beginPath(); g.arc(650, 862, 36 + 74 * q, -2.3, -0.9); g.strokeStyle = `rgba(34,176,140,${0.9 * (1 - q)})`; g.lineWidth = 8; g.lineCap = "round"; g.stroke(); }); }
    const tn = Math.max(...F.map((T) => hit(t, T - 0.1, 0.8))); goose(118, FL + 72, 1.5, 1, t, { gl: 1, look: t > CK + 0.5 ? [-0.2, 0.2] : [0.9, 0], w: -0.7 + 0.9 * tn, shock: t > YT ? 0.5 : 0, open: 0.3 * hit(t, YT, 1) }); horn(984, FL + 72, 1.34, -1, t, { look: t > CK + 0.5 ? [-0.2, 0.2] : [0.9, -0.1], shock: t > YT ? 0.55 : 0.1, open: 0.5 * hit(t, YT, 1), w: 1.8 });
  }

  // ---------- 10. two questions, in writing ----------
  function ask(t) {
    const AS = w1("vo10", 3), WH = w1("vo10", 4), PE = w1("vo10", 7), GB = w1("vo10", 12), WA = w1("vo10", 16), AW = w1("vo10", 17), ST = fin("vo10") + 0.02, g1 = pr(t, AS - 0.08, 0.35, E.back), k1 = pr(t, WH - 0.05, 0.34, E.back), k2 = pr(t, GB - 0.05, 0.34, E.back), n = hit(t, ST, 0.6), dn = clamp((t - ST + 0.2) / 0.2), up = pr(t, ST + 0.12, 0.3);
    back(["#C24A2E", "#FFE08A"], 720); for (let i = 0; i < 8; i++) rect(-30 + i * 160, 470, 8, FL - 470, "rgba(120,20,20,.08)"); ground("#8E2F2A"); shelf("#9E3A2E", "#A84434", "#FFC79A");
    rows((x, y, q, i, j) => { const T = ST + 0.04 + (i + j) * 0.04, k = clamp((t - T) / 0.24), sx = Math.abs(Math.cos(k * Math.PI)), u = hopAt(t, q, n, t > ST ? 1 : 0, 0.8); at2(x, y + 92 - u, () => { rect(-70, -78, 144, 168, "rgba(60,10,20,.35)", 24); rect(-72, -84, 144, 166, k > 0.5 ? C.mint : ["#FFF6E3", "#FFE08A", "#FFD0C2"][(q * 2 + j) % 3], 24); if (k > 0.5) line([[-32, 0], [-8, 28], [36, -30]], "#FFF", 20); else { text("?", 0, 58, 118, C.coralS); eyes(24, -44, 15, t, "#D9B98F", { sd: q * 0.7, o: { look: [(2 - i) * 0.25, -0.8] } }); } }, { sx: Math.max(sx, 0.05), sy: 1, r: 0.04 * Math.sin(t * 3 + q) }); });
    const cy = 616; if (k1 > 0) { qcard(404, cy + 5 * Math.sin(t * 3), 1.06 * k1 * (1 + 0.08 * hit(t, PE, 0.5)), "1", C.mintS, -0.06, () => { circ(24, 26, 56, C.coral); star(24, 28, 32, C.yel); rect(-60, 92, 120, 12, "#CFC9EE", 6); }); burst(404, cy, 170, t, WH, "#FFFFFF"); }
    if (k2 > 0) { qcard(640, cy - 5 * Math.sin(t * 3), 1.06 * k2 * (1 + 0.08 * hit(t, AW, 0.5)), "2", C.coralS, 0.05, () => { rect(-2, -30, 74, 128, "#6E3A26", [8, 8, 0, 0]); poly([[6, -22], [46, -8], [46, 98], [6, 98]], "#FFB07A"); circ(38, 44, 5, C.ink); [[-32, 84, 0.2], [-54, 60, -0.1], [-78, 88, 0.2]].forEach(([a, b, r], i) => { const on = mod(t * 3, 4) > i; if (on) { ell(a, b, 13, 7, C.navyL, r); } }); }); burst(640, cy, 170, t, GB, "#FFFFFF"); }
    horn(176, FL + 74, 1.62, 1, t, { gl: g1, look: t < AS ? [0.8, 0.1] : t < GB ? [0.8, -0.5] : [0.95, -0.4], open: t > WH && t < AW + 0.3 ? 0.35 + 0.3 * Math.sin(t * 14) : 0.05, w: t < WH ? 1.7 : 0.3 + 0.08 * Math.sin(t * 6), joy: t > ST + 0.1 ? 1 : 0, cheek: t > ST + 0.1 ? 1 : 0 });
    if (t < WH) { const q = pr(t, w1("vo10", 0) - 0.1, 0.35, E.back) * (1 - pr(t, WH - 0.16, 0.14)); if (q > 0) { coin(486, 850, 70 * q, t, { legs: 1, look: [-0.8, -0.3], shock: 0.4 }); } }
    goose(902, FL + 10, 1.56, -1, t, { hh: C.yel, look: [0.8, 0.55], w: -0.35 + (t > WH && t < ST - 0.2 ? 0.12 * Math.sin(t * 22) : 0), open: 0.2 * n }); rect(520, FL - 40, 620, 150, "rgba(60,10,20,.3)", 14); rect(520, FL - 48, 620, 150, "#8A4A26", 14); rect(520, FL - 48, 620, 24, "#B8703C", 12);
    at2(676, FL - 118, () => { rect(-104, -116, 212, 232, "rgba(60,10,20,.35)", 10); rect(-108, -122, 212, 230, "#FFFDF6", 10); text("ANSWERS", -2, -78, 38, C.ink); [["1", WH + 0.35, -46, C.mintS], ["2", GB + 0.35, 18, C.coralS]].forEach(([s, T, y, c]) => { circ(-76, y + 14, 17, c); text(s, -76, y + 23, 25, "#FFF"); [0, 1].forEach((i) => { const k = pr(t, T + i * 0.3, 0.32, E.lin); if (k > 0) rect(-48, y + i * 24, 134 * k * (i ? 0.7 : 1), 11, "#8C86C9", 5); }); }); if (t > ST) at2(34, 48, () => { circ(0, 0, 50, "rgba(34,176,140,.18)"); g.beginPath(); g.arc(0, 0, 48, 0, TAU); g.strokeStyle = C.mintS; g.lineWidth = 9; g.stroke(); line([[-20, 0], [-4, 18], [24, -18]], C.mintS, 13); }, { r: -0.2 }); }, { r: -0.02, s: 1 + 0.03 * n });
    if (t > WH + 0.3 && t < ST - 0.3) { const y = t < GB + 0.3 ? -40 : 24, q = mod((t - WH) * 2.2, 1); at2(676 - 48 + 92 * q, FL - 118 + y + 6 * Math.sin(t * 40), () => { poly([[0, 0], [-7, -20], [7, -20]], C.ink); rect(-7, -104, 14, 84, C.yel, 5); }, { r: 0.45 }); }
    if (dn > 0 && up < 1) at2(710, lerp(660, FL - 122, E.in(dn)) - 330 * up, () => { rect(-58, -34, 116, 38, "#5B2A3E", 8); poly([[-34, -34], [34, -34], [17, -92], [-17, -92]], "#B8703C"); circ(0, -112, 33, "#8A4A26"); circ(-6, -118, 25, "#B8703C"); }); burst(710, FL - 70, 190, t, ST, C.yelL, 14);
  }

  // ---------- 11. the tower folds down, and there he is again ----------
  // the tower stands where the sign will be; it folds, and the sign comes up again
  function bye(t) {
    const a = w1("vo11", 0), D = fin("vo11") + 0.1, u = t - Q.film, k = pr(t, a - 0.36, 0.55, E.back) * (1 - pr(t, D, 0.42, E.in)), up = pr(t, D + 0.36, 0.36, E.back), n = hit(t, D + 0.4, 0.5);
    plotBack(u, PLOT, {}); if (k > 0.01) condo(806, FL + 20, 0.95, t, { k, joy: t > a + 0.5 && t < D - 0.12 ? 1 : 0, shock: t > D - 0.12 ? 0.7 : 0, look: [-0.7, 0.5], open: t > D - 0.12 ? 0.6 : 0 });
    if (t > D + 0.3) { const q = pr(t, D + 0.36, 0.5); if (q < 1) [-1, 1].forEach((v) => [0, 1, 2].forEach((i) => circ(806 + v * (90 + 170 * q + i * 40), FL + 20 - 24 * q * (i + 1), 34 * (1 - q), "rgba(255,246,227,.8)"))); }
    if (up > 0) clip(() => { g.beginPath(); g.rect(560, 400, 520, FL - 374); }, () => sign(820, FL + 20 + 560 * (1 - up), 1.14, u, { fade: 1 }));
    brick(860, FL + 76, 0.98, u, { look: t < D + 0.3 ? [-0.1, -0.9] : [-0.5, -0.2], air: 34 * n, shock: t < D + 0.9 ? 0.5 * n : 0 }); lounge(330, FL + 78, 1.98, u, { open: 0.3 + 0.12 * Math.sin(u * TAU) }); burrows(u, {});
  }

  // ---------- the cut list: every scene opens on a spoken word ----------
  const F = Q.film;
  const S = [ // start, iris centre, scene
    [-9, 540, 760, plot], [w1("vo02", 0) - 0.34, 622, 900, why], [w1("vo03", 0) - 0.3, 540, 380, rewind], [w1("vo03", 3) - 0.14, 860, 760, option], [w1("vo04", 0) - 0.36, 540, 600, frozen],
    [w1("vo05", 0) - 0.36, 330, 900, account], [w1("vo06", 0) - 0.34, 470, 640, cancelled], [w1("vo07", 0) - 0.36, 872, 840, refund], [w1("vo08", 0) - 0.34, 540, 760, mind], [w1("vo09", 0) - 0.34, 540, 740, theatre],
    [w1("vo10", 0) - 0.34, 176, 830, ask], [w1("vo11", 0) - 0.38, 676, 900, bye],
  ];
  const IRIS = 0.42;

  // ---------- the call to action (senanghomes, as a button) and the titles ----------
  function button(t) {
    const f = at("vo11", 0), n = at("vo11", 1), m = at("vo11", 2), tap = fin("vo11") + 0.02, gone = 1 - pr(t, fin("vo11") + 0.42, 0.2, E.in), k = pr(t, f - 0.05, 0.4, E.back) * gone, p1 = hit(t, tap, 0.35); if (k <= 0) return;
    at2(540, 341, () => { rect(-352, -62, 704, 142, "#8E2340", 44); at2(0, 12 * p1, () => { rect(-352, -74, 704, 138, C.coral, 44); rect(-328, -65, 656, 18, "rgba(255,255,255,.22)", 9); text("Follow senanghomes", 0, 20, 66, "#FFF", { sh: C.coralS }); }); }, { s: 0.88 * k * (1 + 0.04 * hit(t, n, 0.4)) });
    const q = pr(t, m - 0.05, 0.35, E.back) * gone; if (q > 0) at2(540, 440, () => text("for more information like this", 0, 12, 42, C.cream, { sh: C.ink }), { s: q });
  }
  function heads(t) {
    const fit = (s, z) => { g.font = `800 ${z}px Outfit`; return Math.min(z, (z * 860) / g.measureText(s).width); }, one = (a, b, s, size, c, sub, sc, { ss = 50, sa = a } = {}) => { if (b < 90) b -= 0.05; if (t < a - 0.05 || t >= b) return; size = fit(s, size); if (sub) ss = fit(sub, ss); const k = a <= 0 ? 1 : pr(t, a - 0.05, 0.3, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in), u = a <= 0 ? 1 : pr(t, sa - 0.05, 0.3, E.back); at2(520, 330, () => text(s, 0, 28, size, c, { sh: C.ink }), { s: k * o }); if (sub && u > 0) at2(520, 446, () => text(sub, 0, 14, ss, sc, { sh: C.ink }), { s: u * o }); };
    const w = (v, i) => at(v, i) - 0.02, A = C.cream, Y = C.yel, T1 = ["PAID.", 128, A, "NEVER BUILT.", Y, { ss: 122 }];
    if (t > F - 0.6) return one(F - 0.55, 99, ...T1);
    one(0, w("vo02", 0) - 0.2, ...T1);
    one(w("vo02", 0), w("vo03", 0) - 0.2, "WHY IS HE", 116, A, "SMILING?", Y, { ss: 128, sa: w("vo02", 3) });
    one(w("vo03", 3), w("vo04", 0) - 0.2, "NEW:", 116, A, "AN OPTION", Y, { ss: 126, sa: w("vo03", 12) });
    one(w("vo04", 0), w("vo05", 0) - 0.2, "UP TO 5%.", 118, A, "PRICE FROZEN.", "#BFF0FF", { ss: 116, sa: w("vo04", 6) });
    one(w("vo05", 0), w("vo06", 0) - 0.2, "INTO AN", 112, A, "AUDITED ACCOUNT", Y, { ss: 108, sa: w("vo05", 5) });
    one(w("vo06", 0), w("vo07", 0) - 0.2, "PROJECT", 116, A, "CANCELLED", "#FFE08A", { ss: 124, sa: w("vo06", 6) });
    one(w("vo07", 0), w("vo08", 0) - 0.2, "ALL OF IT", 118, A, "+ 4% A YEAR", Y, { ss: 122, sa: w("vo07", 9) });
    one(w("vo08", 0), w("vo09", 0) - 0.2, "WHAT IF HE", 112, A, "CHANGES HIS MIND?", Y, { ss: 104, sa: w("vo08", 8) });
    one(w("vo09", 0), w("vo10", 0) - 0.2, "NOT ANNOUNCED", 108, A, "YET", Y, { ss: 114, sa: w("vo09", 5) });
    one(w("vo10", 0), w("vo11", 0) - 0.3, "1. YOUR PERMIT?", 104, A, "2. IF I WALK AWAY?", "#FFE08A", { ss: 98, sa: w("vo10", 11) });
  }
  const NOTES = [
    [0.25, w1("vo03", 0) - 0.4, ["The bird is made up. The rule was announced by", "the housing ministry on 2 December 2026."]],
    [w1("vo03", 1), w1("vo04", 0) - 0.4, ["From 1 January 2027. Only a developer with", "the option permit (AP OTP) can offer it."]],
    [w1("vo04", 0) + 0.1, w1("vo05", 0) - 0.4, ["The price stays fixed during the option.", "How long that is, is not announced yet."]],
    [w1("vo05", 0) + 0.1, w1("vo06", 0) - 0.4, ["HDA: the project's own Housing Development Account."]],
    [w1("vo06", 0) + 0.1, w1("vo07", 0) - 0.4, ["An example, not a real project."]],
    [w1("vo07", 0) + 0.1, w1("vo08", 0) - 0.4, ["Only if the project is cancelled."]],
    [w1("vo08", 0) + 0.1, w1("vo10", 0) - 0.4, ["As at 30 December 2026. Details may change.", "General info, not legal advice."]],
    [w1("vo10", 0) + 0.1, w1("vo11", 0) - 0.5, ["Ask for both answers in writing."]],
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
