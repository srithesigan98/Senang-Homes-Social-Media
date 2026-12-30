// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best and the reels after it.
// This phone is being charged by 300 people: a phone in a corridor -> 300 flats -> nobody knows -> a free socket -> no wallet -> along the cable -> the jar -> every owner -> two padlocks -> a written yes -> a whistle -> a paper plane -> one of them is you -> the coin turns into the green light -> loops.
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
  const blob = (x, y, r, c, t, sd, o = {}) => { ell(x, y + r * 0.9, r * 1.12, r * 0.9, mix(c, C.ink, 0.25)); circ(x, y, r, c); at2(x, y, () => mood(r * 0.42, -r * 0.12, r * 0.3, r * 0.42, t, mix(c, C.ink, 0.3), { sd, joy: 0, mouth: 1, open: 0, o: { look: [0.2, -0.6] }, ...o })); };
  const rows = (fn) => { for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) fn(130 + i * 205, 1282 + j * 212, j * 5 + i, i, j); };
  const back = ([w, l], y = 760) => { rect(-20, -20, W + 40, FL + 130, w); halo(540, y, [980, 760, 540, 350], [0.12, 0.26, 0.42, 0.58].map((q) => mix(w, l, q))); };
  const ground = (c, l = "rgba(255,255,255,.22)") => { rect(-20, FL, W + 40, 86, c); rect(-20, FL, W + 40, 9, l); };
  const cloud = (x, y, s, c = "rgba(255,255,255,.5)") => [[-46, 8, 30], [0, -8, 42], [46, 10, 28], [84, 16, 18]].forEach(([u, v, r]) => circ(x + u * s, y + v * s, r * s, c));
  const clouds = (t, c, n = 5, y0 = 520, dy = 74) => { for (let i = 0; i < n; i++) cloud(mod(120 + i * 290 + t * 16, 1300) - 120, y0 + dy * (i % 3), 0.8 + 0.4 * rnd(i), c); };
  const skyline = (c, y = FL, k = 1) => { for (let i = 0; i < 13; i++) { const h = (150 + 260 * rnd(i + 40)) * k; rect(-20 + i * 88, y - h, 78, h, c, [8, 8, 0, 0]); } };
  const lower = (c) => rect(-20, FL + 84, W + 40, H, c), hopAt = (t, q, n, joy, a = 1) => a * (n * 24 * Math.abs(Math.sin(t * 12 + q)) + joy * 18 * Math.abs(Math.sin(t * TAU + q)));
  const shelf = (c, d, l) => { lower(c); for (let j = 0; j < 3; j++) { const y = 1282 + j * 212; rect(-20, y - 16, W + 40, 214, j % 2 ? d : c); rect(-20, y + 180, W + 40, 14, l); } };
  // a cable: a smooth curve with a length, and light that runs along it
  const spl = (p, n = 16) => { const q = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(i - 1, 0)], b = p[i], c = p[i + 1], d = p[Math.min(i + 2, p.length - 1)]; for (let k = 0; k < n; k++) { const u = k / n, f = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u * u * u); q.push([f(0), f(1)]); } } q.push(p[p.length - 1]);
    const L = [0]; for (let i = 1; i < q.length; i++) L.push(L[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); return { q, L, len: L[L.length - 1] }; };
  const onp = (s, d) => { d = clamp(d, 0, s.len); let i = 1; while (i < s.L.length - 1 && s.L[i] < d) i++; const k = (d - s.L[i - 1]) / (s.L[i] - s.L[i - 1] || 1); return [lerp(s.q[i - 1][0], s.q[i][0], k), lerp(s.q[i - 1][1], s.q[i][1], k)]; };
  const cable = (s, t, { w = 18, c = C.ink, hi = "#6A63B8", v = 425, gap = 170, r = 13, on = 1, pc = C.yel } = {}) => { line(s.q, "rgba(10,4,40,.3)", w + 8); line(s.q, c, w); line(s.q.map(([x, y]) => [x - 2, y - w * 0.18]), hi, w * 0.28); if (on) for (let d = mod(t * v, gap); d < s.len; d += gap) { const [x, y] = onp(s, d); glow(x, y, r * 4.4, pc, 0.75); circ(x, y, r, pc); circ(x - r * 0.25, y - r * 0.25, r * 0.45, "#FFFBE6"); } };
  const bolt = (x, y, s, c, r = 0) => at2(x, y, () => poly([[8, -34], [-22, 6], [-3, 6], [-9, 34], [22, -8], [3, -8]], c), { s, r });
  // the phone: a face, a battery that fills, a small green light
  const phone = (x, y, s, t, o = {}) => { const p = { look: [0.3, 0], shock: 0, joy: 0, open: 0, mouth: 1, led: 1, zz: 0, r: 0, air: 0, sq: 0, sh: 1, scr: ["#2AA7C9", "#5FD8E6"], fill: 1, ...o }; if (p.sh) ell(x, y + 3, 118 * s, 12 * s, "rgba(20,10,60,.35)");
    at2(x, y - p.air, () => { rect(-98, -340, 208, 340, "#100A36", 36); rect(-98, -340, 194, 340, "#4A50B8", 36); rect(-88, -328, 174, 312, C.ink, 26);
      const scr = () => box(-80, -318, 158, 274, 20); scr(); fill(p.scr[0]); clip(scr, () => { circ(-1, -230, 118, mix(p.scr[0], p.scr[1], 0.45)); circ(-1, -230, 82, p.scr[1]); }); rect(-28, -318, 54, 14, C.ink, [0, 0, 8, 8]);
      at2(-1, 0, () => mood(33, -238, 25, -186, t, p.scr[0], { sd: 0.6, zz: p.zz, joy: p.joy, open: p.open, mouth: p.mouth, o: { look: p.look, shock: p.shock } }));
      [-1, 1].forEach((q) => ell(q * 58 - 1, -196, 13, 8, "rgba(255,94,91,.45)"));
      rect(-50, -122, 92, 48, C.ink, 13); rect(42, -108, 9, 20, C.ink, 4); rect(-44, -116, 80, 36, "#FFFDF6", 9); const lv = p.led ? 1 + Math.floor(mod(t * 2, 4)) : p.fill; for (let i = 0; i < 4; i++) if (i < lv) rect(-39 + i * 18, -111, 15, 26, p.led ? C.mint : C.coral, 4);
      if (p.led) { glow(-1, -30, 46 + 10 * Math.sin(t * TAU), C.mint, 0.95); circ(-1, -30, 9, "#D9FFF1"); } else circ(-1, -30, 8, "#3A3F7A");
    }, { sx: s * (1 + p.sq), sy: s * (1 - p.sq), r: p.r }); };
  // a wall socket. Its three slots are a sleeping face already
  const sock = (x, y, s, t, o = {}) => { const p = { awake: 1, look: [0, 0], shock: 0, joy: 0, open: 0, c: C.cream, plug: 0, r: 0, on: 1, sd: 0, ...o }; at2(x, y, () => { const cs = mix(p.c, "#3A2A6E", 0.28); rect(-84, -76, 172, 168, "rgba(20,10,56,.3)", 26); rect(-84, -82, 168, 168, cs, 26); rect(-84, -84, 168, 160, p.c, 26); rect(-7, -64, 14, 32, C.ink, 5);
      if (!p.awake) [-1, 1].forEach((q) => rect(q * 36 - 16, -10, 32, 11, C.ink, 5)); else at2(0, 0, () => eyes(36, -6, 21, t, cs, { sd: p.sd, joy: p.joy, o: { look: p.look, shock: p.shock } }));
      if (p.open > 0.05) ell(0, 40, 13 + 7 * p.open, 6 + 12 * p.open, "#6E1B38"); else smile(0, 38, 14, 1, 6); rect(56, -70, 18, 30, p.on ? C.coral : "#B9B2D8", 6); }, { s, r: p.r }); };
  const plug = (x, y, s, r = 0, c = "#FFFDF6") => at2(x, y, () => { [-1, 1].forEach((q) => rect(q * 13 - 5, -40, 10, 20, C.yelS, 3)); rect(-34, -24, 68, 50, mix(c, C.ink, 0.3), 14); rect(-34, -26, 68, 44, c, 14); rect(-11, 18, 22, 22, mix(c, C.ink, 0.3), 6); }, { s, r });
  // coins: a wing of the house on each, never a number
  const coin = (x, y, r, k = 1) => { if (r <= 0) return; at2(x, y, () => { circ(0, r * 0.1, r, "#B86F12"); circ(0, 0, r, C.yelS); circ(0, -r * 0.03, r * 0.82, C.yel); poly([[-r * 0.42, 0], [0, -r * 0.44], [r * 0.42, 0]], C.yelS); rect(-r * 0.28, -r * 0.04, r * 0.56, r * 0.4, C.yelS, r * 0.06); }, { sx: k, sy: 1 }); };
  const PILE = []; for (let j = 0; j < 12; j++) for (let i = 0; i < 9; i++) PILE.push([-212 + i * 53 + (j % 2 ? 26 : 0) + 9 * (rnd(i + j * 9) - 0.5), -30 - j * 36 + 8 * (rnd(i * 3 + j) - 0.5)]);
  // the jar: maintenance fee
  const jarP = () => { g.beginPath(); g.moveTo(-168, -470); g.lineTo(168, -470); g.quadraticCurveTo(178, -440, 206, -414); g.quadraticCurveTo(236, -388, 236, -340); g.lineTo(236, -58); g.quadraticCurveTo(236, 0, 178, 0); g.lineTo(-178, 0); g.quadraticCurveTo(-236, 0, -236, -58); g.lineTo(-236, -340); g.quadraticCurveTo(-236, -388, -206, -414); g.quadraticCurveTo(-178, -440, -168, -470); g.closePath(); };
  const jar = (x, y, s, t, o = {}) => { const p = { lvl: 0.55, lab: 1, k: 1, r: 0, look: [0, 0], shock: 0, joy: 0, open: 0, face: 1, sq: 0, ...o }; ell(x, y + 4, 250 * s, 20 * s, "rgba(10,6,40,.4)"); at2(x, y, () => {
      jarP(); fill("rgba(205,240,255,.26)"); clip(jarP, () => { const top = -20 - 400 * p.lvl; PILE.forEach(([a, b]) => { if (b > top) coin(a, b, 33); }); rect(-240, -480, 40, 490, "rgba(255,255,255,.14)"); });
      jarP(); g.strokeStyle = "rgba(235,250,255,.9)"; g.lineWidth = 11; g.lineJoin = "round"; g.stroke(); rect(-190, -492, 380, 34, "rgba(235,250,255,.95)", 17); rect(-190, -474, 380, 12, "rgba(150,190,225,.8)", 6); line([[-196, -340], [-196, -130]], "rgba(255,255,255,.75)", 15); circ(-196, -92, 8, "rgba(255,255,255,.75)");
      if (p.lab > 0) at2(0, -196, () => { rect(-166, -92, 332, 188, "rgba(20,10,56,.35)", 20); rect(-166, -100, 332, 188, C.cream, 20); rect(-154, -88, 308, 164, C.coral, 13); text("MAINTENANCE", 0, -22, 37, "#FFF"); text("FEE", 0, 46, 66, C.yelL); }, { s: p.lab, r: -0.03 });
      if (p.face) at2(0, -352, () => eyes(52, 0, 27, t, "#7FC4DC", { sd: 1.1, joy: p.joy, o: { look: p.look, shock: p.shock } }));
    }, { sx: s * p.k * (1 + p.sq), sy: s * p.k * (1 - p.sq), r: p.r }); };
  // the guard: our goose with a cap and a whistle
  const guard = (x, y, s, f, t, o = {}) => { const { whistle = 0, sal = 0, capy = 0, held = null, ...b } = o, lk = b.look || [0.6, 0]; bird("goose", x, y, { s, f, t, ...b }); at2(x, y - (b.air || 0), () => {
      at2(28 + lk[0] * 3, -201 - capy, () => { g.beginPath(); g.moveTo(-58, -20); g.bezierCurveTo(-112, -54, -84, -96, 0, -98); g.bezierCurveTo(84, -96, 112, -54, 58, -20); g.closePath(); fill("#D93A55"); ell(-34, -72, 46, 17, "#FF8A7D", -0.2); g.beginPath(); g.moveTo(-36, -6); g.quadraticCurveTo(40, 10, 110, 2); g.quadraticCurveTo(70, 34, -36, -6); fill(C.ink); rect(-62, -34, 124, 30, "#8E2340", 8); star(16, -52, 17, C.yel); }, { s: 0.52, r: -0.06 });
      if (whistle) { rect(74, -178, 34, 20, C.yel, 7); circ(80, -160, 14, C.yel); circ(80, -160, 6, C.yelS); }
      if (sal > 0) wing(4, -92, lerp(1.9, -1.12, sal), 86, C.goose, C.gooseS, C.ink); if (held) held();
    }, { sx: s * f, sy: s, r: b.rot || 0 }); };
  const horn = (x, y, s, f, t, o = {}) => bird("hornbill", x, y, { s, f, t, ...o });
  const lockP = (x, y, s, t, o = {}) => { const p = { open: 0, k: 1, r: 0, c: C.yel, face: 0, look: [0, 0], joy: 0, n: 0, sd: 0, ...o }, cs = mix(p.c, C.ink, 0.28); at2(x, y, () => { at2(-34, -34, () => { g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -30); g.arc(34, -30, 34, Math.PI, 0); g.lineTo(68, p.open > 0.3 ? -18 : 6); g.strokeStyle = "#5A5F9E"; g.lineWidth = 25; g.lineCap = "round"; g.stroke(); g.strokeStyle = "#C9C3EE"; g.lineWidth = 17; g.stroke(); }, { r: -0.5 * p.open }); rect(-62, -36, 124, 108, cs, 22); rect(-62, -38, 124, 98, p.c, 22); if (p.face) at2(0, 0, () => mood(26, -2, 16, 30, t, cs, { sd: p.sd, joy: p.joy, open: p.n * 0.7, o: { look: p.look, shock: p.n * 0.7 } })); else { circ(0, 2, 14, C.ink); poly([[-7, 6], [7, 6], [11, 38], [-11, 38]], C.ink); } }, { s: s * p.k, r: p.r }); };
  const chain = (x, y, w, h, k) => { if (k <= 0) return; [[1, 1], [1, -1]].forEach(([a, b]) => { for (let i = 0; i < 9; i++) { const u = i / 8 - 0.5; if (Math.abs(u) > 0.5 * k) continue; at2(x + u * w * a, y + u * h * b, () => { box(-15, -8, 30, 16, 8); g.strokeStyle = i % 2 ? "#8C86C9" : "#C9C3EE"; g.lineWidth = 7; g.stroke(); }, { r: Math.atan2(h * b, w * a) }); } }); };
  // the garden tap
  const gtap = (x, y, s, t, o = {}) => { const p = { look: [0, 0], shock: 0, joy: 0, drip: 1, ...o }; at2(x, y, () => { rect(66, -46, 74, 64, "#B86F12", 10); rect(112, -72, 26, 116, C.creamS, 8); rect(-44, -52, 124, 72, "#B86F12", 26); rect(-44, -54, 124, 64, C.yelS, 26); rect(-60, -30, 56, 98, "#B86F12", [26, 0, 10, 10]); rect(-60, -30, 46, 98, C.yelS, [26, 0, 10, 10]); rect(-66, 56, 62, 18, "#8A4A26", 6); rect(18, -86, 20, 40, "#B86F12"); at2(28, -92, () => { rect(-60, -13, 120, 26, C.coralS, 13); rect(-60, -15, 120, 20, C.coral, 13); }, { r: 0.05 * Math.sin(t * 3) }); at2(26, -20, () => eyes(26, 0, 18, t, "#B86F12", { sd: 2.2, joy: p.joy, o: { look: p.look, shock: p.shock } })); if (p.drip) { const q = mod(t * 0.9, 1); drop(-34, 84 + 130 * q * q, 0.9 * Math.min(1, q * 5)); } }, { s }); };
  // the fine: a slip of paper, no amount on it
  const slip = (x, y, s, r = 0) => at2(x, y, () => { rect(-78, -96, 156, 206, "rgba(16,8,48,.3)", 10); rect(-78, -100, 156, 204, "#FFFDF6", 10); rect(-78, -100, 156, 62, C.coral, [10, 10, 0, 0]); text("FINE", 0, -53, 46, "#FFF"); [[-10, 100], [16, 84], [42, 100]].forEach(([v, w]) => rect(-54, v, w, 10, "#CFC9EE", 5)); circ(40, 74, 17, C.coralL); }, { s, r });
  const plane = (x, y, s, r) => at2(x, y, () => { poly([[90, 0], [-70, -46], [-40, 4]], "#FFFDF6"); poly([[90, 0], [-40, 4], [-64, 44]], "#CFC9EE"); poly([[90, 0], [-40, 4], [-46, 30], [-22, 14]], "#A9A0DC"); poly([[-8, -28], [-70, -46], [-55, -20]], C.coral); }, { s, r });
  const fan = (x, y, s, t, o = {}) => { ell(x, y + 2, 70 * s, 9 * s, "rgba(20,10,60,.35)"); at2(x, y, () => { rect(-10, -150, 20, 140, "#22B08C"); rect(-62, -18, 124, 20, "#22B08C", 10); circ(0, -206, 92, "#1C7F6E"); circ(0, -206, 82, "#BFF5E2"); for (let i = 0; i < 4; i++) at2(0, -206, () => ell(40, 8, 40, 25, "rgba(34,176,140,.75)", 0.3), { r: t * 17 + (i * TAU) / 4 }); g.beginPath(); g.arc(0, -206, 86, 0, TAU); g.strokeStyle = C.mint; g.lineWidth = 11; g.stroke(); circ(0, -206, 44, C.mint); at2(0, -206, () => face(17, -5, 12, 15, t, "#22B08C", { sd: 1.4, joy: o.joy || 0, o: { look: [-0.6, -0.4] } })); }, { s }); };
  const scoot = (x, y, s, t, o = {}) => { ell(x, y + 2, 150 * s, 10 * s, "rgba(20,10,60,.35)"); at2(x, y, () => { [-104, 104].forEach((q) => { circ(q, -32, 34, C.ink); circ(q, -32, 15, "#C9C3EE"); }); rect(-104, -64, 200, 24, C.coralS, 12); rect(-104, -66, 200, 18, C.coral, 12); line([[104, -36], [66, -258]], C.coralS, 20); line([[102, -36], [64, -258]], C.coral, 14); line([[34, -262], [98, -272]], C.ink, 17); at2(72, -210, () => { circ(0, 0, 42, C.coralS); circ(0, -3, 39, C.coralL); face(15, -8, 12, 13, t, C.coralS, { sd: 2.3, joy: o.joy || 0, o: { look: [-0.6, -0.4] } }); }); }, { s }); };
  // a condo tower with pockets
  const tow = (x, y, s, c, t, o = {}) => { const p = { pock: 0, look: [0, -0.5], shock: 0, open: 0, mouth: 1, joy: 0, zz: 0, sd: 0, w: 150, h: 196, r: 0, ...o }, cs = mix(c, C.ink, 0.28), w = p.w, h = p.h; ell(x, y + 2, w * 0.6 * s, 9 * s, "rgba(20,10,60,.3)");
    at2(x, y, () => { rect(-w / 2, -h, w, h, cs, [16, 16, 0, 0]); rect(-w / 2, -h, w - 14, h, c, [16, 16, 0, 0]); rect(-w / 2 + 14, -h - 14, 36, 16, cs, [5, 5, 0, 0]); [0, 1, 2, 3].forEach((i) => rect(-w / 2 + 13 + i * 32, -h + 14, 20, 17, "#FFF3C4", 4)); [0, 3].forEach((i) => [0, 1].forEach((j) => rect(-w / 2 + (i ? w - 44 : 10), -72 + j * 28 + (p.pock ? 40 * 0 : 0), 20, 17, "#FFF3C4", 4))); rect(-17, -40, 34, 40, cs, [10, 10, 0, 0]);
      at2(-5, 0, () => mood(31, -h + 70, 19, -h + 110, t, cs, { sd: p.sd, zz: p.zz, joy: p.joy, open: p.open, mouth: p.mouth, o: { look: p.look, shock: p.shock } }));
      if (p.pock > 0) [-1, 1].forEach((q) => at2(q * (w / 2 - 4), -62, () => { g.beginPath(); g.moveTo(0, -20); g.quadraticCurveTo(46, -22, 50, 16); g.quadraticCurveTo(44, 40, 20, 30); g.quadraticCurveTo(4, 26, 0, 18); g.closePath(); fill("#D8D2F5"); g.beginPath(); g.moveTo(0, -20); g.quadraticCurveTo(42, -20, 45, 12); g.quadraticCurveTo(38, 30, 18, 22); g.quadraticCurveTo(4, 18, 0, 12); g.closePath(); fill("#FFFDF6"); line([[14, -4], [30, 6]], "#CFC9EE", 5); }, { sx: q * p.pock, sy: p.pock })); }, { s, r: p.r }); };
  const moth = (x, y, s, t) => at2(x, y, () => { const f = 0.35 + 0.65 * Math.abs(Math.sin(t * 16)); [-1, 1].forEach((q) => at2(0, 0, () => { ell(34, -18, 36, 24, "#C9A27A", -0.5); ell(26, 18, 25, 18, "#A97F56", 0.5); circ(38, -20, 8, "#6E4A2C"); }, { sx: q * f, sy: 1 })); ell(0, 0, 12, 26, "#7A5236"); [-1, 1].forEach((q) => { line([[q * 3, -22], [q * 13, -44]], "#7A5236", 4); eye(q * 8, -14, 9, { look: [0.3, 0.2], shock: 0.3, lid: 0, blink: 0 }, "#7A5236"); }); }, { s, r: 0.2 * Math.sin(t * 5) });
  // a small spark that works for a living
  const zap = (x, y, s, t, sd, f = 1, o = {}) => at2(x, y, () => { const u = Math.sin(t * 16 + sd); glow(0, -44, 92, C.yel, 0.5); [-1, 1].forEach((q) => line([[q * 13, -14], [q * 13 + 9 * q * u, 0]], C.yelS, 8)); g.beginPath(); for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU + 0.1, r = i % 2 ? 34 : 49 + 4 * Math.sin(t * 20 + i + sd); i ? g.lineTo(Math.cos(a) * r, -44 + Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, -44 + Math.sin(a) * r); } g.closePath(); fill(C.yelS); circ(0, -44, 33, C.yel); at2(5, -44, () => face(13, -4, 11, 13, t, C.yelS, { sd, open: 0, mouth: 1, o: { look: [0.8, 0] }, ...o })); }, { sx: s * f, sy: s });
  // ---------- the neighbours: three floors of flats under the action ----------
  const WALLP = ["#6C5BD0", "#3C7FC8", "#A055B8", "#2F9C94", "#C45F86"];
  const rooms = (t, o = {}) => { const p = { zz: 1, n: 0, joy: 0, angry: 0, lit: 0, look: [0, -0.9], coin: 0, you: 0, ...o }; lower("#1B1450"); for (let j = 0; j < 3; j++) { const y = 1282 + j * 212; line([[-20, y + 187], [W + 20, y + 187]], "#0D0830", 20); line([[-20, y + 185], [W + 20, y + 185]], "#5B54A8", 6); }
    const beam = (j) => mod(t * 510 + j * 340, 1275) - 90; for (let j = 0; j < 3; j++) { const px = beam(j), y = 1282 + j * 212 + 186; glow(px, y, 60, C.yel, 0.8); circ(px, y, 12, C.yel); }
    rows((x, y, q, i, j) => { const L = Math.max(p.lit, clamp(1.25 - Math.abs(beam(j) - x) / 105)), c = WALLP[(q * 2 + j) % 5], own = PAX[(q * 5 + 1) % 6], empty = p.you && q === 12; rect(x - 94, y - 8, 188, 178, "#0D0830", 18);
      clip(() => box(x - 88, y - 2, 176, 166, 14), () => { rect(x - 90, y - 4, 180, 172, mix(mix(c, "#1B1450", 0.62), c, L)); if (L > 0.05) glow(x + 46, y + 28, 150, C.yelL, 0.65 * L); if (!empty) { line([[x + 46, y - 6], [x + 46, y + 16]], C.ink, 5); poly([[x + 28, y + 34], [x + 64, y + 34], [x + 54, y + 12], [x + 38, y + 12]], mix("#6A63B8", C.yel, L)); circ(x + 46, y + 37, 9, mix("#8C86C9", "#FFFBE6", L)); }
        if (empty) { rect(x - 70, y + 122, 140, 50, mix(own, C.ink, 0.35), 14); at2(x, y + 86, () => { rect(-62, -38, 124, 76, "rgba(16,8,48,.4)", 14); rect(-62, -44, 124, 76, C.yel, 14); text("YOU", 0, 12, 48, C.ink); }, { s: 1 + 0.12 * p.you * Math.abs(Math.sin(t * TAU * 1.5)), r: -0.05 }); return; }
        if (p.zz) { rect(x - 78, y + 82, 22, 90, "#FFFDF6", 8); blob(x - 34, y + 108 + 2 * Math.sin(t * 2.4 + q), 36, own, t, q * 0.7, { zz: 1 }); rect(x - 76, y + 128, 156, 50, mix(own, "#FFFFFF", 0.55), 16); rect(x - 76, y + 128, 156, 13, "#FFFDF6", 7); if (q % 2 === 0) { const z = mod(t * 0.5 + q * 0.21, 1); g.save(); g.globalAlpha *= 0.9 * Math.min(1, (1 - z) * 3, z * 6); text("z", x + 6 + 22 * z, y + 78 - 56 * z, 26 + 16 * z, C.cream); g.restore(); } }
        else { const u = hopAt(t, q, p.n, p.joy); blob(x, y + 112 - u, 47, own, t, q * 0.7, { joy: p.joy && q % 2, mouth: p.angry ? -1 : 1, open: p.n * 0.8, o: { look: [p.look[0] + (2 - i) * 0.22, p.look[1]], shock: p.n * 0.8, lid: p.angry ? 0.25 : 0 } }); if (p.angry) [-1, 1].forEach((v) => line([[x + v * 34, y + 78 - u], [x + v * 9, y + 88 - u]], C.ink, 8)); if (p.coin) coin(x + 56, y + 120 - u - 34 * Math.abs(Math.sin(t * 3 + q * 1.3)), 21, Math.cos(t * 5 + q)); } }); }); };
  const cable15 = (t, fn, c, d, l) => { shelf(c, d, l); rows((x, y, q, i, j) => fn(x, y, q, i, j)); };
  // three belts of coins on their way
  const purse = (t, { n = 0, joy = 0 } = {}) => { shelf("#124A66", "#17597A", "#7FD0E0"); for (let j = 0; j < 3; j++) for (let k = 0; k < 9; k++) circ(mod(k * 150 + (j % 2 ? -1 : 1) * t * 70, 1350) - 130, 1282 + j * 212 + 190, 9, "#0C3348"); for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const y = 1282 + j * 212, q = j * 6 + i, d = j % 2 ? -1 : 1, X = mod(i * 205 + d * t * 70 + 100, 1230) - 100, u = hopAt(t, q, n, joy); ell(X, y + 181, 62, 8, "rgba(6,20,50,.4)"); at2(X, y + 104 - u, () => { circ(3, 7, 74, "#B86F12"); circ(0, 0, 74, C.yelS); circ(0, -3, 62, C.yel); g.beginPath(); g.arc(0, -3, 62, Math.PI + 0.35, Math.PI + 1.2); g.strokeStyle = C.yelL; g.lineWidth = 9; g.lineCap = "round"; g.stroke(); face(24, -14, 17, 22, t, C.yelS, { sd: q * 0.6, joy: joy && q % 2, open: n * 0.7, o: { look: [d * 0.3, -0.8], shock: n * 0.7 } }); }, { r: 0.08 * Math.sin(t * 3 + q) }); } };
  // ---------- 1. the corridor: a phone, a cable, a whistle ----------
  const LINE = spl([[716, 740], [724, 820], [694, 910], [600, 1002], [470, 1030], [360, 1022], [309, 1004], [302, 968]]);   // from the socket to the phone
  const DOORS = ["#E8705E", "#3F9FD6", "#F2A93B"];
  const door = (x, y, s, t, c, o = {}) => { const p = { zz: 0, lid: 0, look: [0, 0.4], open: 0, L: 0, ...o }, cs = mix(c, C.ink, 0.3); at2(x, y, () => { rect(-122, -452, 244, 456, mix("#3A2A8A", C.ink, 0.35), [18, 18, 0, 0]); rect(-106, -436, 212, 440, cs, [12, 12, 0, 0]); rect(-106, -436, 200, 432, c, [12, 12, 0, 0]); [-1, 1].forEach((q) => rect(q * 47 - 36, -196, 72, 150, mix(c, C.ink, 0.12), 10)); circ(76, -222, 12, C.yel); at2(-4, 0, () => mood(43, -338, 28, -270, t, cs, { sd: x * 0.01, zz: p.zz, open: p.open, o: { look: p.look, lid: p.lid } })); if (p.L > 0) { glow(0, 6, 150, C.yelL, 0.9 * p.L); rect(-104, -3, 208, 8, mix("#5B3FA8", "#FFF3B0", p.L), 4); } }, { s }); };
  const hallway = (t, doors) => { back(["#33208A", "#8A66E8"], 720); for (let i = 0; i < 8; i++) rect(-30 + i * 160, 470, 8, FL - 470, "rgba(255,255,255,.05)"); rect(-20, FL - 116, W + 40, 116, "rgba(20,10,80,.28)"); rect(-20, FL - 124, W + 40, 10, "rgba(255,255,255,.16)"); doors(); ground("#4B2F9E"); };
  const pulseD = (t, i) => clamp(1.2 - Math.abs(mod(t * 1.25 + i * 0.4, 1) - 0.5) * 4);
  function corridor(t, o = {}) {
    const p = { led: 1, joy: t > 0.6 && t < 2.2 ? 1 : 0, on: 1, bird: 1, look: [0.5, -0.4], zz: 0, ...o };
    hallway(t, () => [[78, 0], [960, 2]].forEach(([x, i], k) => door(x, FL, 1, t, DOORS[i], { zz: 1, L: p.on ? pulseD(t, k) : 0 })));
    rooms(t, { zz: 1 });
    const kick = mod(t * 2.5, 1); cable(LINE, t, { on: p.on }); sock(716, 640, 0.9, t, { awake: 1, look: [-0.7, 0.8], on: p.on, sd: 1.5 }); plug(716, 730, 0.86);
    phone(302, FL + 44, 1.34, t, { led: p.led, joy: p.joy, zz: p.zz, look: p.look, open: p.joy || p.zz ? 0 : 0.25 + 0.2 * Math.sin(t * TAU), sq: p.on ? 0.012 * Math.sin(kick * TAU) : 0, r: -0.035, fill: 1, scr: p.led ? ["#2AA7C9", "#5FD8E6"] : ["#4A5590", "#6A78B8"] });
    if (p.bird) { const w = 0.5 + 0.5 * Math.sin(t * TAU * 0.5); horn(880, FL + 66, 1.56, -1, t, { look: [0.4, -0.95], open: 0.35 + 0.2 * w, w: 1.9, sq: 0.02 * Math.sin(t * TAU) }); [0, 1, 2].forEach((i) => { const q = mod(t * 0.5 + i / 3, 1); if (q < 0.02) return; note(622 - 70 * q + 16 * Math.sin(q * 9 + i), 880 - 330 * q, 1.15 * Math.min(1, q * 6, (1 - q) * 4), NC[(i + 2) % 5]); }); }
  }

  // ---------- 1b. and the camera pulls back: 300 flats, all on the same cable ----------
  function tower(t) {
    const a = w1("vo01", 5) - 0.28, z = lerp(2.9, 1, pr(t, a, 0.95, E.io)), PX = 540, PY = 772; back(["#1A1560", "#4A57D6"], 760); g.save(); g.translate(PX, PY); g.scale(z, z); g.translate(-PX, -PY);
    rect(26, 478, 1028, 1500, "#120C40", 26); rect(34, 486, 1012, 1500, "#3D3AA0", 22);
    for (let j = 0; j < 20; j++) for (let i = 0; i < 15; i++) { const x = 76 + i * 66.3, y = 494 + j * 71.4, d = Math.hypot(x + 0 - PX, y + 28 - PY), wv = mod(d + t * 620, 330), L = clamp(1 - Math.abs(wv - 165) / 85), c = WALLP[(i * 2 + j * 3) % 5]; rect(x - 27, y, 54, 56, mix(mix(c, "#1B1450", 0.55), C.yelL, 0.85 * L), 9); const bc = PAX[(i * 5 + j * 7 + 1) % 6]; circ(x, y + 38, 18, bc); rect(x - 20, y + 44, 40, 12, mix(bc, "#FFFFFF", 0.55)); [-7, 7].forEach((q) => { g.beginPath(); g.arc(x + q, y + 32, 4.6, 0.2, Math.PI - 0.2); g.lineWidth = 3; g.strokeStyle = C.ink; g.stroke(); }); }
    clip(() => box(34, 486, 1012, 1500, 22), () => { for (let k = 0; k < 12; k++) { const an = (k / 12) * TAU + 0.13, R1 = 214, R2 = 1250, q = [[PX + Math.cos(an) * R2, PY + Math.sin(an) * R2], [PX + Math.cos(an + 0.05) * 640, PY + Math.sin(an + 0.05) * 640], [PX + Math.cos(an) * R1, PY + Math.sin(an) * R1]]; cable(spl(q, 8), t, { w: 13, v: 620, gap: 330, r: 12 }); } });
    circ(PX, PY + 10, 238, "rgba(12,6,48,.5)"); circ(PX, PY, 232, C.yel); circ(PX, PY, 216, "#33208A"); clip(() => { g.beginPath(); g.arc(PX, PY, 216, 0, TAU); }, () => { circ(PX, PY - 10, 190, "#5B43BE"); circ(PX, PY - 10, 140, "#7E5FE0"); rect(PX - 230, PY + 158, 460, 90, "#4B2F9E"); });
    phone(PX - 62, PY + 172, 0.98, t, { joy: 1, r: -0.03, sq: 0.02 * Math.sin(t * 15) }); horn(PX + 106, PY + 176, 0.98, -1, t, { look: [0.3, -0.9], open: 0.4 + 0.3 * Math.sin(t * 9) }); g.restore();
  }

  // ---------- 2. nobody knows ----------
  function nobody(t) {
    const a = w1("vo02", 0), T = w1("vo02", 2), K = w1("vo02", 4), f = t < T ? -1 : 1, zz = t > K + 0.32, peep = pr(t, a - 0.1, 0.3) * (1 - pr(t, K + 0.1, 0.25));
    hallway(t, () => [[176, 0], [540, 1], [904, 2]].forEach(([x, i]) => door(x, FL, 1.06, t, DOORS[i], { zz: zz ? 1 : 0, lid: 0.5 - 0.12 * peep, look: [clamp((540 - x) / 320, -1, 1), 0.7], L: 0.35 })));
    rooms(t, { zz: 1 }); const cb = spl([[1120, 1010], [960, 1042], [850, 1050], [770, 1042], [742, 1004]]); cable(cb, t); phone(736, FL + 50, 0.66, t, { shock: 0.2, look: [0.2 * f, -0.7] });
    horn(456, FL + 66, 1.62, f, t, { look: t > K ? [0.2, -0.95] : [0.95, -0.1], shock: 0.45 * peep, open: t > K ? 0.45 : 0.05, w: t > K ? 1.9 : 1.5, sq: 0.05 * hit(t, T, 0.4) + 0.05 * hit(t, K, 0.4) });
    if (t > K) [0, 1].forEach((i) => { const q = clamp((t - K - i * 0.2) / 0.9); if (q > 0 && q < 1) note(700 + 40 * q + i * 46, 830 - 260 * q, Math.min(1, q * 6, (1 - q) * 4), NC[i]); });
  }

  // ---------- 3. a free socket! ----------
  function treasure(t) {
    const a = w1("vo03", 0), F0 = w1("vo03", 4), P1 = w1("vo03", 5), P2 = w1("vo03", 6), P3 = w1("vo03", 8), SX = 610, SY = 636, run = pr(t, a - 0.1, 0.75, E.out), n = Math.max(hit(t, P1, 0.4), hit(t, P2, 0.4), hit(t, P3, 0.4));
    back(["#A8327A", "#FFC45E"], SY); for (let i = 0; i < 12; i++) { const an = (i / 12) * TAU + t * 0.35, w = 0.11; poly([[SX, SY], [SX + Math.cos(an - w) * 1400, SY + Math.sin(an - w) * 1400], [SX + Math.cos(an + w) * 1400, SY + Math.sin(an + w) * 1400]], "rgba(255,243,196,.28)"); } rect(-20, FL, W + 40, 900, "#7A2468"); ground("#7A2468");
    shelf("#8E2C78", "#9C3384", "#FFB3D1"); rows((x, y, q, i, j) => { const u = hopAt(t, q, n, 1, 0.6); sock(x, y + 88 - u, 0.92, t, { c: ["#FFF6E3", "#FFD9E8", "#FFE08A", "#CDEBFF", "#D9F7E8"][(q * 2 + j) % 5], sd: q * 0.7, joy: q % 2 && t > P1 ? 1 : 0, look: [(2 - i) * 0.3, -0.9], shock: 0.6 * n, open: 0.7 * n }); });
    glow(SX, SY, 330, "#FFF3B0", 0.95); const gears = [[P1, 446, () => phone(446, FL + 44, 0.62, t, { joy: 1 }), [446, FL + 20]], [P2, 648, () => fan(648, FL + 52, 0.92, t, { joy: 1 }), [648, FL - 20]], [P3, 884, () => scoot(884, FL + 58, 0.98, t, { joy: 1 }), [806, FL + 2]]];
    gears.forEach(([T, x, fn, e], i) => { const k = pr(t, T - 0.12, 0.34, E.back); if (k <= 0) return; if (t > T + 0.12) cable(spl([[SX - 34 + i * 34, SY + 70], [SX - 60 + i * 60, SY + 150], [lerp(SX, e[0], 0.8), SY + 230], e]), t, { w: 13, r: 10 }); g.save(); g.translate(560 * (1 - k), 0); fn(); g.restore(); });
    sock(SX, SY, 1.16 * (1 + 0.1 * hit(t, F0, 0.5) + 0.07 * n), t, { shock: 0.6 * n, look: [t < P1 ? -0.8 : 0, 0.6], joy: t > P3 + 0.25 ? 1 : 0, open: 0.3 + 0.6 * n }); [P1, P2, P3].forEach((T, i) => { if (t > T) plug(SX - 38 + i * 38, SY + 86, 0.52); });
    [0, 1, 2, 3, 4].forEach((i) => { const q = mod(t * 0.9 + i * 0.2, 1), an = i * 1.35 + 0.4; spark(SX + Math.cos(an) * (130 + 90 * q), SY + Math.sin(an) * (120 + 60 * q), 24 * Math.sin(Math.PI * q)); }); burst(SX, SY, 130, t, P1); burst(SX, SY, 130, t, P2); burst(SX, SY, 130, t, P3);
    horn(lerp(-160, 200, run), FL + 66, 1.52, 1, t, { look: [0.8, -0.8], shock: t < P1 ? 0.8 : 0.2, open: 0.5 + 0.3 * Math.sin(t * 12), w: 1.9 - 1.5 * n + 0.2 * Math.sin(t * 9), air: run < 1 ? 26 * Math.abs(Math.sin(t * 15)) : 30 * n, rot: 0.12 * (1 - run) });
  }

  // ---------- 4. who pays? the building has no wallet ----------
  function wallet(t) {
    const WH = w1("vo04", 1), IT = w1("vo04", 4), B = w1("vo04", 6), HAS = w1("vo04", 9), NO = w1("vo04", 10), pk = pr(t, HAS - 0.05, 0.35, E.back), up = pr(t, w1("vo04", 0) - 0.2, 0.45, E.back);
    back(["#1F6FB0", "#BDEBFF"], 740); clouds(t, "rgba(255,255,255,.55)"); skyline("rgba(20,70,140,.3)"); ground("#2C8C6A"); lower("#1D6A54"); shelf("#1D6A54", "#237A62", "#7FE0B8");
    rows((x, y, q, i, j) => { const k = pr(t, HAS + 0.05 + q * 0.035, 0.3, E.back); tow(x, y + 180 - hopAt(t, q, 0, 1, 0.3), 0.84, ["#FF8A7D", "#FFC93C", "#B79CFF", "#7FA8FF", "#FF9CC8"][(q * 3 + j) % 5], t, { sd: q * 0.7, pock: k, mouth: t > HAS ? -1 : 1, look: [(2 - i) * 0.25, -0.8] }); });
    const sh = hit(t, B, 0.7); tow(660, FL + 26, 2.35 * (0.6 + 0.4 * up), "#FF7F6E", t, { pock: pk, shock: Math.max(0.6 * sh, 0.5 * hit(t, NO, 0.9)), look: t < B - 0.1 ? [-0.7, 0.2] : t < HAS ? [-0.8, 0.3] : [0.5, 0.8], open: 0.6 * sh, mouth: t > HAS ? -1 : 1, r: 0.02 * Math.sin(t * 9) * (t > HAS ? 1 : 0) });
    const m = clamp((t - NO + 0.02) / 1.1); if (m > 0) moth(918 - 90 * m + 44 * Math.sin(m * 7), 870 - 290 * E.out(m), 1.75 * pr(t, NO - 0.02, 0.25, E.back), t);
    const pt = t > IT + 0.2 && t < HAS; horn(208, FL + 66, 1.5, 1, t, { look: t > HAS ? [0.9, -0.2] : [0.7, -0.8], open: t < B ? 0.5 + 0.35 * Math.sin(t * 13) : 0.1, shock: 0.6 * hit(t, HAS, 0.9), w: pt ? -0.35 + 0.08 * Math.sin(t * 8) : 1.6 });
    const q = pr(t, WH - 0.05, 0.3, E.back) * (1 - pr(t, B - 0.2, 0.15)); if (q > 0) say("?", 330, 566, 104, q, { tx: -1, fg: "#7A3FD0" });
  }

  // ---------- 5. into the wall, along the cable ----------
  const RAIL = (X) => 936 + 34 * Math.sin(X * 0.0046) + 16 * Math.sin(X * 0.011 + 1);
  function ride(t) {
    const a = w1("vo05", 0) - 0.34, X0 = 2350 * pr(t, a, 2.75, (x) => x * (0.55 + 0.45 * x)), sx = (X) => X - X0, HX = X0 + 236, tilt = Math.atan((RAIL(HX + 30) - RAIL(HX - 30)) / 60);
    rect(-20, -20, W + 40, H + 40, "#2E1B4E"); for (let j = 0; j < 30; j++) { const y = -10 + j * 66, off = (j % 2) * 75; for (let i = -1; i < 9; i++) { const x = mod(i * 150 + off - X0 * 0.6, 1350) - 160; rect(x, y, 140, 56, rnd(j * 7 + i * 3) > 0.6 ? "#3D2566" : "#38215E", 8); } }
    [[560, "#5A3F8C", 34], [668, "#4A3378", 24]].forEach(([y, c, w], i) => { rect(-20, y, W + 40, w, mix(c, C.ink, 0.3), w / 2); rect(-20, y, W + 40, w * 0.6, c, w / 2); for (let k = 0; k < 5; k++) rect(mod(k * 300 - X0 * 0.8 + i * 90, 1500) - 200, y - 6, 26, w + 12, mix(c, "#FFFFFF", 0.15), 6); });
    // three who drink from it
    const drink = (X, c, name, top, fy, dx, body, sd) => { const x = sx(X); if (x < -340 || x > 1420) return; const cs = mix(c, C.ink, 0.3), my = 806 - fy, e = [x + 14, RAIL(X + 14) - 6], q = mod(t * 2.2 + sd, 1); body(x, 806, c, cs); at2(x, my, () => { eyes(dx, -46, 25, t, cs, { sd, o: { look: [-0.5, 0.8], shock: 0.15 } }); [-1, 1].forEach((v) => ell(v * dx * 1.55, 0, 14 + 7 * Math.sin(t * 14 + sd), 11, "rgba(255,94,91,.55)")); }); const st = [[x, my + 4], [x + 5, 838], e]; line(st, C.cream, 20); line(st, "#FFB3C6", 9); circ(lerp(e[0], x, q), lerp(e[1], my + 4, q), 10, C.yel); tag(name, x, 806 - top - 40, 40, C.cream, C.ink); };
    const tr = []; for (let x = -40; x <= 1120; x += 20) tr.push([x, RAIL(x + X0)]); line(tr, "rgba(10,4,40,.45)", 46); line(tr, C.ink, 34); line(tr.map(([x, y]) => [x, y - 7]), "#6A63B8", 9); for (let k = 0; k < 9; k++) { const X = X0 - 60 + mod(k * 170 - t * 340 - X0, 1530), x = sx(X); glow(x, RAIL(X), 60, C.yel, 0.8); circ(x, RAIL(X), 16, C.yel); }
    drink(1000, "#7FA8FF", "LIFT", 270, 110, 44, (x, y, c, cs) => { [-34, 26].forEach((q) => line([[x + q, 440], [x + q, y - 260]], "#120C40", 8)); rect(x - 116, y - 270, 236, 270, cs, 16); rect(x - 116, y - 270, 224, 262, c, 16); rect(x - 92, y - 214, 176, 206, mix(c, "#FFFFFF", 0.35), 6); rect(x - 6, y - 214, 5, 206, cs); rect(x - 44, y - 258, 80, 32, C.ink, 8); poly([[x - 22, y - 234], [x - 4, y - 234], [x - 13, y - 250]], C.mint); poly([[x + 2, y - 250], [x + 20, y - 250], [x + 11, y - 234]], C.coral); }, 0.3);
    drink(1740, "#FFC93C", "LOBBY LAMP", 250, 104, 44, (x, y, c, cs) => { glow(x, y - 100, 330, "#FFF3B0", 0.9); rect(x - 7, y - 260, 14, 60, cs); poly([[x - 70, y - 206], [x + 70, y - 206], [x + 138, y - 34], [x - 138, y - 34]], cs); poly([[x - 70, y - 210], [x + 62, y - 210], [x + 126, y - 44], [x - 138, y - 44]], c); ell(x - 4, y - 40, 128, 18, "#FFFBE6"); }, 1.2);
    drink(2480, "#4CE0B3", "POOL PUMP", 226, 96, 44, (x, y, c, cs) => { rect(x + 90, y - 150, 110, 50, cs, 12); rect(x + 176, y - 160, 26, 70, c, 8); rect(x - 96, y - 26, 192, 28, cs, 8); circ(x + 5, y - 112, 114, cs); circ(x, y - 116, 110, c); for (let i = 0; i < 8; i++) circ(x + Math.cos(i * 0.785 + t * 2) * 96, y - 116 + Math.sin(i * 0.785 + t * 2) * 96, 7, cs); [0, 1, 2].forEach((i) => { const q = mod(t * 1.4 + i / 3, 1); circ(x + 214 + 36 * q, y - 128 - 70 * q, 15 * (1 - q), "#BFF0FF"); }); }, 2.1);
    const hy = RAIL(HX); glow(236, hy - 10, 170, C.yel, 0.9); at2(236, hy, () => { bolt(-6, -8, 2.0, C.yelS, 1.2); bolt(-10, -14, 1.9, C.yel, 1.2); horn(0, -26, 1.36, 1, t, { look: [0.9, 0.1], open: 0.75 + 0.2 * Math.sin(t * 14), shock: 0.4, w: -2.7 + 0.25 * Math.sin(t * 17), legs: true, rot: 0.1 }); }, { r: tilt }); [0, 1, 2, 3].forEach((i) => { const q = mod(t * 3 + i / 4, 1); line([[150 - 160 * q, hy - 60 - i * 52], [80 - 190 * q, hy - 60 - i * 52]], `rgba(255,246,227,${0.6 * (1 - q)})`, 8); });
    for (let j = 0; j < 3; j++) { const y = 1282 + j * 212 + 176, d = j % 2 ? 1.25 : 1, p = []; for (let x = -40; x <= 1120; x += 40) p.push([x, y + 12 * Math.sin((x + X0 * d) * 0.012 + j)]); line(p, "#150A30", 34); line(p, "#0F0828", 24); line(p.map(([x, v]) => [x, v - 6]), "#6A4FA8", 7); for (let i = 0; i < 6; i++) { const x = mod(i * 215 + j * 90 + t * (120 + 40 * j) - X0 * 0.35, 1290) - 100; zap(x, y - 12 + 12 * Math.sin((x + X0 * d) * 0.012 + j), 1.2, t, i + j * 2.3, 1); } }
  }

  // ---------- 6. one big jar ----------
  const cellar = (t) => { back(["#0F4660", "#45B0A8"], 720); for (let i = 0; i < 4; i++) { rect(60 + i * 300, 474, 34, FL - 474, "rgba(8,40,60,.3)"); } rect(-20, 520, W + 40, 26, "rgba(8,40,60,.35)"); ground("#0C3A52"); };
  const FEED = spl([[300, 912], [250, 930], [214, 980], [150, 1024], [60, 1034], [-60, 1030]]);
  function jarS(t) {
    const a = w1("vo06", 0), BIG = w1("vo06", 4), J = w1("vo06", 5), MF = w1("vo06", 7), up = pr(t, BIG - 0.25, 0.5, E.back), ar = pr(t, a - 0.12, 0.7, E.out);
    cellar(t); purse(t, { joy: 0, n: hit(t, J, 0.6) }); cable(FEED, t, { v: 510, r: 14 });
    jar(570, FL + 44, 0.62 + 0.4 * up, t, { lvl: 0.62, lab: pr(t, MF - 0.08, 0.35, E.back), look: [-0.7, 0.5], shock: 0.5 * hit(t, J, 0.6), face: 1, sq: 0.05 * hit(t, J, 0.4) });
    at2(318, 912, () => { rect(-20, -20, 70, 40, "#B86F12", 10); rect(-32, -26, 34, 60, C.yelS, 10); rect(-2, -60, 14, 40, "#B86F12"); rect(-28, -72, 66, 18, C.coral, 9); });
    burst(570, 560, 260, t, MF, C.yelL, 14); guard(948, FL + 64, 1.3, -1, t, { look: [0.7, -0.1], sal: pr(t, MF - 0.05, 0.3, E.back), open: 0.2 * hit(t, J, 0.5) });
    horn(lerp(-160, 112, ar), FL + 70, 1.12, 1, t, { look: [0.8, -0.9], shock: t > BIG - 0.1 ? 0.8 : 0.2, open: t > BIG - 0.1 ? 0.6 : 0.2, w: t > BIG ? 0.6 : -2.6, rot: 0.2 * (1 - ar) });
  }

  // ---------- 7. every owner fills it ----------
  const WG = [["#FF9CC8", "#D9689E"], ["#FFC93C", "#F2A01E"], ["#7FA8FF", "#5478D8"], ["#4CE0B3", "#22B08C"], ["#FF8A7D", "#D9574E"], ["#B79CFF", "#8A6BE0"], ["#FFFDF6", "#CFC9EE"], ["#35B7E8", "#1B8CC4"]];
  const feather = (c) => { [[0.42, 70, 26], [0.2, 92, 24], [-0.02, 108, 24]].forEach(([a, l, w], i) => at2(-30, 0, () => { ell(l * 0.62, 0, l * 0.62, w, i === 2 ? c[0] : c[1]); if (i < 2) ell(l * 0.6, -4, l * 0.58, w * 0.72, mix(c[0], c[1], 0.45)); }, { r: a })); ell(-16, 6, 44, 34, c[0]); };
  const shower = (t, k, x0, y0) => { for (let i = 0; i < 16; i++) { const L = i % 2 === 0, j = i >> 1, y = 512 + j * 60, x = L ? 44 + 26 * (j % 2) : 1036 - 26 * (j % 2), q = mod(t * 0.95 + i * 0.29, 1), c = WG[(i * 3) % 8], hx = L ? x + 96 : x - 96; if (k < 1 && i / 16 > k) continue; at2(x, y, () => feather(c), { sx: L ? 1 : -1, sy: 1, r: (L ? 1 : -1) * (0.1 + 0.28 * Math.max(0, Math.sin(q * TAU))) }); if (q > 0.12) { const u = (q - 0.12) / 0.88, cx = lerp(hx, x0 + (L ? -60 : 60), E.out(u)), cy = lerp(y, y0, u * u) - 90 * Math.sin(Math.PI * u) * (1 - j * 0.06); coin(cx, cy, 29, Math.cos(t * 11 + i)); if (u < 0.5) coin(lerp(hx, x0 + (L ? -60 : 60), E.out(u + 0.5)), lerp(y, y0, (u + 0.5) ** 2) - 90 * Math.sin(Math.PI * (u + 0.5)) * (1 - j * 0.06), 29, Math.cos(t * 9 + i)); } else coin(hx, y - 4, 29, 1); } };
  function fills(t) {
    const a = w1("vo07", 0) - 0.3, F1 = w1("vo07", 5), z = 1 + 0.03 * hit(t, F1, 0.6); back(["#5A2A9E", "#FF9CC0"], 760); ground("#3E1E7A"); rooms(t, { zz: 0, lit: 1, joy: 1, coin: 1, look: [0, -0.9] });
    jar(540, FL + 50, 0.96 * z, t, { lvl: lerp(0.4, 0.98, pr(t, a, 2.2, E.io)), look: [0.5 * Math.sin(t * 3), -0.8], joy: t > F1 + 0.1 ? 1 : 0, lab: 1 }); shower(t, clamp((t - a) / 0.35), 540, 640); burst(540, 620, 210, t, F1, C.yelL, 12);
  }

  // ---------- 8. the law: no power, no water ----------
  function locked(t) {
    const L = w1("vo08", 3), P = w1("vo08", 7), AR = w1("vo08", 10), NO = w1("vo08", 11), WT = w1("vo08", 12), l1 = pr(t, P - 0.12, 0.2, E.in), l2 = pr(t, WT - 0.12, 0.2, E.in), book = pr(t, L - 0.12, 0.3, E.back) * (1 - pr(t, P - 0.35, 0.2));
    back(["#8E2A4E", "#FFB07A"], 740); rect(-20, 700, W + 40, FL - 700, "rgba(110,20,60,.18)"); ground("#6B1F47"); shelf("#7A2450", "#87295A", "#FFB39A"); const n = Math.max(hit(t, P, 0.5), hit(t, WT, 0.5));
    rows((x, y, q, i, j) => lockP(x, y + 116 - hopAt(t, q, n, 0), 0.98, t, { face: 1, sd: q * 0.7, n, c: ["#FFC93C", "#FF9CC8", "#7FA8FF", "#4CE0B3", "#FF9F6B"][(q * 2 + j) % 5], look: [(2 - i) * 0.25, -0.9] }));
    sock(216, 640, 1.16, t, { look: [0.7, 0.5], shock: 0.7 * hit(t, P, 0.8), open: 0.6 * hit(t, P, 0.8), on: l1 < 1 }); gtap(850, 640, 1.2, t, { look: [-0.7, 0.4], shock: 0.7 * hit(t, WT, 0.8), drip: l2 < 1 });
    chain(216, 640, 250, 210, l1); chain(866, 634, 270, 210, l2); if (l1 > 0) lockP(216, lerp(300, 664, l1), 1.02, t, { r: 0.12 * Math.sin((t - P) * 22) * hit(t, P, 0.9) }); if (l2 > 0) lockP(862, lerp(300, 664, l2), 1.02, t, { r: 0.12 * Math.sin((t - WT) * 22) * hit(t, WT, 0.9) }); burst(216, 650, 150, t, P); burst(862, 650, 150, t, WT);
    const side = t > NO - 0.15 ? 1 : -1; guard(548, FL + 64, 1.52, side, t, { look: [0.8, 0], w: t > P - 0.2 && t < P + 0.25 ? -0.5 : t > WT - 0.2 && t < WT + 0.3 ? -0.5 : 1.7, open: 0.5 * n, capy: 14 * n, held: book > 0 ? () => at2(74, -96, () => { rect(-62, -76, 124, 152, "#5A1236", 10); rect(-62, -80, 116, 148, "#2B4FBF", 10); rect(-50, -66, 8, 120, "#7FA8FF", 4); at2(4, -6, () => text("LAW", 0, 12, 42, C.yel), { sx: side }); }, { s: book, r: 0.08 }) : null });
    const run = pr(t, P + 0.05, 0.4, E.out), run2 = pr(t, WT + 0.02, 0.45, E.out), xh = t < NO - 0.2 ? lerp(212, 130, run) : lerp(1180, 900, pr(t, NO - 0.3, 0.45, E.out)) + 90 * run2; if (t < NO - 0.2) { const pu = pr(t, w1("vo08", 5) - 0.1, 0.5, E.io) * (1 - run); horn(xh, FL + 70, 1.12, 1, t, { look: [0.2, -0.9], shock: 0.8 * run, open: 0.6 * run, w: lerp(1.8, -0.9, pu), air: 40 * hit(t, P + 0.05, 0.4) }); if (pu > 0.1) plug(xh + 62 * pu, FL - 92 - 88 * pu, 0.7, 0.2); }
    else { horn(xh, FL + 70, 1.12, -1, t, { look: [0.1, -0.9], shock: 0.8 * run2, open: 0.6 * run2, w: 0.2, air: 40 * hit(t, WT + 0.03, 0.4) }); at2(xh - 78, FL + 58, () => { poly([[-44, -76], [44, -76], [34, 0], [-34, 0]], "#1B8CC4"); poly([[-44, -76], [32, -76], [24, 0], [-34, 0]], "#35B7E8"); ell(0, -76, 44, 11, "#1B6FA0"); }); }
  }

  // ---------- 8b. not without a written yes ----------
  function yes(t) {
    const N0 = w1("vo08", 14), WR = w1("vo08", 17), Y = w1("vo08", 18), op = pr(t, Y + 0.05, 0.3, E.back), pop = pr(t, N0 - 0.05, 0.4, E.back), n = hit(t, Y, 0.6);
    back(["#0F6B5C", "#B8F2A0"], 720); ground("#0D5548"); shelf("#0E5F50", "#127060", "#9BE8B8");
    rows((x, y, q, i) => { const u = hopAt(t, q, n, t > Y ? 1 : 0), tk = pr(t, Y + 0.05 + q * 0.03, 0.25, E.back); at2(x, y + 90 - u, () => { rect(-62, -80, 124, 164, "rgba(6,40,40,.4)", 12); rect(-62, -84, 124, 164, "#FFFDF6", 12); mood(24, -38, 15, -6, t, "#CFC9EE", { sd: q * 0.7, joy: t > Y && q % 2, o: { look: [(2 - i) * 0.25, -0.8] } }); rect(-40, 26, 80, 9, "#CFC9EE", 4); rect(-40, 44, 44, 9, "#CFC9EE", 4); if (tk > 0) badge(40, 58, 25, 1, tk); }, { r: 0.05 * Math.sin(t * 2.4 + q) }); });
    sock(158, 640, 0.96, t, { look: [0.8, 0.3], joy: t > Y + 0.1 ? 1 : 0 }); gtap(918, 640, 0.98, t, { look: [-0.8, 0.3], joy: t > Y + 0.1 ? 1 : 0, drip: t > Y }); const fall = pr(t, Y + 0.28, 0.5, E.in);
    [[158, 660], [926, 660]].forEach(([x, y]) => { chain(x, y - 20, 210, 180, 1 - op); if (fall < 1) lockP(x, y + 700 * fall, 0.86, t, { open: op, r: fall * 1.2 }); });
    at2(540, 724, () => { rect(-168, -206, 336, 430, "rgba(6,40,40,.35)", 22); rect(-168, -214, 336, 430, "#FFFDF6", 22); rect(-168, -214, 336, 66, C.mintS, [22, 22, 0, 0]); text("MANAGEMENT", 0, -168, 38, "#FFF"); [[-112, 240], [-76, 200], [-40, 230]].forEach(([v, w], i) => { const k = pr(t, N0 + 0.1 + i * 0.18, 0.3, E.io); if (k > 0) rect(-120, v, w * k, 14, "#CFC9EE", 7); }); const ky = pr(t, WR + 0.02, 0.24, E.back); if (ky > 0) at2(-28, 106, () => text("YES", 0, 0, 120, C.mintS), { s: ky, r: -0.09 }); badge(112, 150, 74, 1, pr(t, Y - 0.04, 0.26, E.back)); const wr = clamp((t - WR + 0.3) / 0.4); if (wr > 0 && t < WR + 0.2) at2(lerp(-90, 70, wr), 70 + 18 * Math.sin(t * 40), () => { rect(-9, -120, 18, 104, C.coral, 5); poly([[-9, -18], [9, -18], [0, 6]], C.ink); }, { r: 0.5 }); }, { s: pop * (1 + 0.04 * n), r: 0.02 * Math.sin(t * 3) }); burst(540, 720, 270, t, Y + 0.05, C.yelL, 14);
    horn(232, FL + 70, 1.16, 1, t, { look: [0.7, -0.8], open: 0.6 * n, w: t > Y ? -1.1 + 0.4 * Math.sin(t * 14) : 1.8, air: t > Y ? 26 * Math.abs(Math.sin(t * 9)) : 0 }); guard(888, FL + 66, 1.12, -1, t, { look: [0.7, -0.3], sal: pr(t, Y, 0.3, E.back) });
  }

  // ---------- 9. caught ----------
  function caught(t) {
    const G = w1("vo09", 0), CA = w1("vo09", 1), FI = w1("vo09", 6), n = hit(t, G, 0.7), hide = pr(t, CA, 0.35, E.back), sl = pr(t, FI - 0.12, 0.32, E.back), wh = t < CA + 0.55;
    back(["#141A5A", "#3E57C8"], 720); for (let i = 0; i < 16; i++) spark(60 + 66 * i, 490 + 90 * rnd(i + 5), 5 + 5 * rnd(i), "rgba(255,251,230,.7)"); rect(-20, 700, W + 40, FL - 700, "rgba(10,12,60,.35)"); ground("#1B2068"); rooms(t, { zz: 0, lit: 1, n: hit(t, G + 0.1, 0.9), angry: t > CA + 0.4 ? 1 : 0, look: [0, -0.95] });
    poly([[812, 846], [70, 470], [40, FL + 74], [560, FL + 74]], "rgba(255,243,176,.24)"); ell(300, FL + 60, 290, 24, "rgba(255,243,176,.4)");
    guard(890, FL + 66, 1.62, -1, t, { look: [0.8, 0], whistle: 1, w: -0.15, rot: -0.05 * n, capy: 16 * n, sq: 0.05 * n, held: () => { rect(58, -104, 62, 30, C.ink, 8); poly([[118, -114], [148, -124], [148, -58], [118, -66]], C.yel); } });
    if (wh) [0, 1, 2].forEach((i) => { const q = mod((t - G) * 2.6 + i / 3, 1); g.beginPath(); g.arc(742, 750, 26 + 96 * q, Math.PI - 0.7, Math.PI + 0.7); g.strokeStyle = `rgba(255,246,227,${1 - q})`; g.lineWidth = 12; g.lineCap = "round"; g.stroke(); });
    const sh = 5 * Math.sin(t * 40) * (0.4 + n); horn(280 + sh, FL + 70, 1.94 - 0.2 * hide, 1, t, { look: [0.7, 0.2], shock: 0.9, open: 0.6 * n, w: lerp(1.6, 0.35, hide), sq: 0.12 * hide, air: 50 * hit(t, G, 0.3) }); phone(lerp(150, 372, hide) + sh * 0.6, FL + 74, 0.56, t, { shock: 0.8, look: [0.8, -0.4], air: 60 * Math.sin(Math.PI * hide), open: 0.6 });
    if (sl > 0) { slip(566, 676 - 10 * Math.sin(t * 5), 1.12 * sl, 0.08 * Math.sin(t * 4)); burst(566, 676, 170, t, FI, C.yelL); }
  }

  // ---------- 10. the fine flies home ----------
  function flies(t) {
    const a = w1("vo10", 0), FO = w1("vo10", 2), IT = w1("vo10", 3), LN = w1("vo10", 7), f = pr(t, FO + 0.05, 0.3, E.io), u = clamp((t - IT + 0.05) / (LN + 0.05 - IT + 0.05)), x = lerp(250, 738, u), y = lerp(690, 610, u) - 170 * Math.sin(Math.PI * Math.min(u * 1.06, 1)) + (u > 0.94 ? 0 : 0), x2 = lerp(250, 738, Math.min(u + 0.02, 1.02)), y2 = lerp(690, 610, Math.min(u + 0.02, 1.02)) - 170 * Math.sin(Math.PI * Math.min((u + 0.02) * 1.06, 1)), land = pr(t, LN + 0.05, 0.22, E.in), n = hit(t, LN + 0.2, 0.7);
    cellar(t); purse(t, { joy: t > LN + 0.15 ? 1 : 0, n }); if (land > 0 && land < 1) plane(738, lerp(596, 730, land), 0.95, 1.3);
    jar(738, FL + 50, 0.94, t, { lvl: 0.8, look: t > LN ? [0, -0.6] : [clamp((x - 738) / 260, -1, 1), -0.7], joy: t > LN + 0.2 ? 1 : 0, shock: 0.4 * u * (1 - land), sq: 0.07 * n }); burst(738, 560, 200, t, LN + 0.22, C.yelL, 14); if (t > LN + 0.2) for (let i = 0; i < 6; i++) { const k = pr(t, LN + 0.2, 0.9); spark(738 + Math.cos(i * 1.05 + 0.5) * 280 * k, 640 + Math.sin(i * 1.05 + 0.5) * 190 * k, 30 * (1 - k), C.yelL); }
    if (u > 0.02) [1, 2, 3, 4, 5].forEach((i) => { const v = u - i * 0.055; if (v > 0 && land <= 0) circ(lerp(250, 738, v), lerp(690, 610, v) - 170 * Math.sin(Math.PI * Math.min(v * 1.06, 1)), 9 - i, "rgba(255,255,255,.8)"); });
    if (f < 1) at2(250, 690, () => slip(0, 0, 1.28), { sx: 1 - f, sy: 1 - 0.55 * f, r: 0.1 * Math.sin(t * 4) * (1 - f) }); if (f > 0 && land <= 0) plane(x, y, 1.12 * f, u > 0 ? Math.atan2(y2 - y, x2 - x) : -0.35);
    horn(236, FL + 70, 1.36, 1, t, { look: u > 0 ? [0.95, -0.7] : [0.3, -0.95], shock: 0.35, open: 0.25 + 0.3 * u, lid: u > 0 ? 0 : 0.15, w: 1.8 });
  }

  // ---------- 11. one of them is you ----------
  function you(t) {
    const a = w1("vo11", 0) - 0.3, ONE = w1("vo11", 5), Y = w1("vo11", 9), k = pr(t, a, ONE - a + 0.1, E.io), N = 13, SX = 200, SY = 26, cx = k * SX * (N - 1), cy = k * SY * (N - 1), sp = pr(t, ONE - 0.05, 0.35);
    back(["#C2456B", "#FFD07A"], 740); clouds(t, "rgba(255,246,227,.45)"); skyline("rgba(150,40,90,.3)");
    for (let i = N + 3; i >= -2; i--) { const x = 540 + i * SX - cx, y = FL - 10 - i * SY + cy; if (x < -200 || x > 1280) continue; const last = i === N - 1, c = PAX[mod(i * 5 + 1, 6)]; rect(x - 101, y, 202, 900, i % 2 ? "#7A2A66" : "#8A3274", [14, 14, 0, 0]); rect(x - 101, y, 202, 12, "#FFB3A0", 6); rect(x + 34, y - 14, 62, 18, C.ink, 9); if (last || i >= N || i === N - 2) continue; const q = mod(t * 1.5 + i * 0.37, 1); at2(x - 24, y, () => { blob(0, -52, 54, c, t, i, { joy: i % 2, o: { look: [0.6, 0.1] } }); limb([34, -30], [82, lerp(-66, -40, Math.min(1, q * 2.4))], 4, 16, mix(c, C.ink, 0.28), 17); }); if (q < 0.4) coin(x + 64, lerp(y - 92, y - 68, q * 2.4), 25, 1); else if (q < 0.8) coin(x + 65, lerp(y - 68, y + 2, ((q - 0.4) / 0.4) ** 2), 25, Math.cos(q * 20)); }
    rooms(t, { zz: 0, lit: 1, joy: t > ONE ? 0 : 1, coin: t < ONE ? 1 : 0, you: t > ONE - 0.1 ? 1 : 0, look: t > ONE ? [0, -0.9] : [0.4, -0.7], n: 0.6 * hit(t, Y, 0.8) });
    const x = 540 + (N - 1) * SX - cx, y = FL - 10 - (N - 1) * SY + cy; if (x < 1400) { if (sp > 0) { poly([[x - 60, 470], [x + 60, 470], [x + 230, y + 6], [x - 230, y + 6]], `rgba(255,251,214,${0.42 * sp})`); ell(x, y + 4, 230, 18, `rgba(255,251,214,${0.6 * sp})`); }
      const P1 = ONE + 0.12, look = t < P1 ? [-0.9, 0.3] : t < Y - 0.12 ? [0.6, 0.95] : [0.35, 0.1], n = hit(t, Y, 0.7); horn(x + 10, y + 2, 1.72, 1, t, { look, shock: t > Y - 0.05 ? 0.95 : 0.25, open: t > Y - 0.05 ? 0.55 : 0, w: 0.75, sq: 0.06 * n, air: 0 }); phone(x - 196, y + SY + 2, 0.72, t, { look: [0.8, -0.4], shock: 0.4 * n }); coin(x + 98, y - 74 - 6 * Math.sin(t * 5), 46, 1); if (t > Y - 0.05) burst(x + 10, y - 210, 230, t, Y, C.yelL, 14); }
  }

  // ---------- 12. the coin becomes the green light ----------
  const ROLL = spl([[826, 700], [790, 742], [752, 720], [704, 690]]);
  function bye(t) {
    const a = w1("vo12", 0), D = w1("vo12", 1) + 0.1, S1 = w1("vo12", 2), Z = fin("vo12") - 0.02, on = t > Z ? 1 : 0; corridor(t, { led: on, on: 0, zz: on ? 0 : 1, bird: 0, joy: on });
    const u = clamp((t - S1) / (Z - S1)), d = LINE.len * E.io(u); const fly = clamp((t - D) / (S1 - D)); horn(880, FL + 66, 1.56, -1, t, { look: t < D ? [0.4, 0.3] : [0.9, 0.3], w: t < D ? 0.2 : 1.6, open: on ? 0.6 : 0.1, shock: 0.4 * on });
    if (t < S1) { const [x, y] = t < D ? [738, 868] : [lerp(738, 704, fly), lerp(868, 690, fly) - 130 * Math.sin(Math.PI * fly)]; coin(x, y, 40 - 8 * fly, t < D ? 1 : Math.cos(fly * 12)); }
    else if (u < 1) { const [x, y] = onp(LINE, d), q = mix(C.yel, C.mint, u); glow(x, y, 120, q, 0.95); at2(x, y, () => coin(0, 0, 30), { r: -u * 18 }); circ(x, y, 32 * E.in(u), C.mint); } burst(704, 676, 100, t, S1, C.yelL); burst(302, 1012, 110, t, Z, C.mint, 12); if (on) glow(302, 1012, 220 * pr(t, Z, 0.3), C.mint, 0.8);
  }

  // ---------- the cut list: every scene opens on a spoken word ----------
  const F = Q.film;
  const S = [ // start, iris centre, scene
    [-9, 540, 760, corridor], [w1("vo01", 5) - 0.28, 302, 780, tower], [w1("vo02", 0) - 0.34, 540, 800, nobody], [w1("vo03", 0) - 0.34, 610, 640, treasure], [w1("vo04", 0) - 0.34, 660, 700, wallet],
    [w1("vo05", 0) - 0.34, 236, 900, ride], [w1("vo06", 0) - 0.36, 570, 760, jarS], [w1("vo07", 0) - 0.32, 540, 640, fills], [w1("vo08", 0) - 0.32, 548, 760, locked], [w1("vo08", 14) - 0.3, 540, 720, yes],
    [w1("vo09", 0) - 0.36, 890, 780, caught], [w1("vo10", 0) - 0.34, 250, 690, flies], [w1("vo11", 0) - 0.36, 540, 760, you], [w1("vo12", 0) - 0.4, 302, 780, bye], [F - 1.2, 302, 1012, (t) => corridor(t - F)],
  ];
  const IRIS = 0.42;

  // ---------- the call to action (senanghomes, as a button) and the titles ----------
  function button(t) {
    const f = at("vo12", 0), n = at("vo12", 1), m = at("vo12", 2), tap = fin("vo12") + 0.04, gone = 1 - pr(t, fin("vo12") + 0.36, 0.2, E.in), k = pr(t, f - 0.05, 0.4, E.back) * gone, p1 = hit(t, tap, 0.35); if (k <= 0) return;
    at2(540, 341, () => { rect(-352, -62, 704, 142, "#8E2340", 44); at2(0, 12 * p1, () => { rect(-352, -74, 704, 138, C.coral, 44); rect(-328, -65, 656, 18, "rgba(255,255,255,.22)", 9); text("Follow senanghomes", 0, 20, 66, "#FFF", { sh: C.coralS }); }); }, { s: 0.88 * k * (1 + 0.04 * hit(t, n, 0.4)) });
    const q = pr(t, m - 0.05, 0.35, E.back) * gone; if (q > 0) at2(540, 440, () => text("for more information like this", 0, 12, 42, C.cream, { sh: C.ink }), { s: q });
  }
  function heads(t) {
    const fit = (s, z) => { g.font = `800 ${z}px Outfit`; return Math.min(z, (z * 860) / g.measureText(s).width); }, one = (a, b, s, size, c, sub, sc, { ss = 50, sa = a } = {}) => { if (b < 90) b -= 0.05; if (t < a - 0.05 || t >= b) return; size = fit(s, size); if (sub) ss = fit(sub, ss); const k = a <= 0 ? 1 : pr(t, a - 0.05, 0.3, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in), u = a <= 0 ? 1 : pr(t, sa - 0.05, 0.3, E.back); at2(520, 330, () => text(s, 0, 28, size, c, { sh: C.ink }), { s: k * o }); if (sub && u > 0) at2(520, 446, () => text(sub, 0, 14, ss, sc, { sh: C.ink }), { s: u * o }); };
    const w = (v, i) => at(v, i) - 0.02, A = C.cream, Y = C.yel, T1 = ["CHARGED BY", 112, A, "300 PEOPLE", Y, { ss: 128 }];
    if (t > F - 0.78) return one(F - 0.7, 99, ...T1);
    one(0, w("vo02", 0) - 0.2, ...T1);
    one(w("vo02", 0), w("vo03", 0) - 0.2, "NOBODY", 116, A, "KNOWS", Y, { ss: 124, sa: w("vo02", 4) });
    one(w("vo03", 0), w("vo04", 0) - 0.2, "A FREE", 116, A, "SOCKET!", Y, { ss: 128, sa: w("vo03", 5) });
    one(w("vo04", 0), w("vo04", 7) - 0.06, "WHO", 116, A, "PAYS?", Y, { ss: 128, sa: w("vo04", 2) }); one(w("vo04", 7), w("vo05", 0) - 0.2, "A BUILDING HAS", 104, A, "NO WALLET", Y, { ss: 122, sa: w("vo04", 10) });
    one(w("vo05", 0), w("vo06", 0) - 0.2, "FOLLOW", 116, A, "THE CABLE", Y, { ss: 124, sa: w("vo05", 3) });
    one(w("vo06", 0), w("vo06", 6) - 0.04, "ONE BIG", 116, A, "JAR", Y, { ss: 128, sa: w("vo06", 5) }); one(w("vo06", 6), w("vo07", 0) - 0.2, "THE", 104, A, "MAINTENANCE FEE", Y, { ss: 112, sa: w("vo06", 7) });
    one(w("vo07", 0), w("vo08", 0) - 0.2, "EVERY OWNER", 112, A, "PAYS IN", Y, { ss: 126, sa: w("vo07", 5) });
    one(w("vo08", 0), w("vo08", 11) - 0.06, "THE LAW:", 112, A, "NO POWER", "#FFE08A", { ss: 122, sa: w("vo08", 5) }); one(w("vo08", 11), w("vo08", 14) - 0.1, "NO WATER,", 112, A, "EITHER", "#FFE08A", { ss: 122, sa: w("vo08", 13) }); one(w("vo08", 14), w("vo09", 0) - 0.2, "NOT WITHOUT", 108, A, "A WRITTEN YES", Y, { ss: 112, sa: w("vo08", 17) });
    one(w("vo09", 0), w("vo10", 0) - 0.2, "THEY CAN", 112, A, "FINE YOU", "#FF8A7D", { ss: 126, sa: w("vo09", 6) });
    one(w("vo10", 0), w("vo11", 0) - 0.2, "AND THE FINE?", 108, A, "BACK IN THE JAR", Y, { ss: 108, sa: w("vo10", 7) });
    one(w("vo11", 0), w("vo11", 5) - 0.06, "THOSE", 112, A, "300 PEOPLE?", Y, { ss: 122, sa: w("vo11", 3) }); one(w("vo11", 5), w("vo12", 0) - 0.3, "ONE OF THEM", 112, A, "IS YOU", Y, { ss: 118, sa: w("vo11", 9) });
  }
  const NOTES = [
    [0.25, w1("vo02", 0) - 0.4, ["300 is an example, not a count."]],
    [w1("vo03", 0) + 0.1, w1("vo04", 0) - 0.4, ["A corridor outside the flats is common property.", "Act 757, section 2."]],
    [w1("vo06", 0) + 0.1, w1("vo07", 0) - 0.4, ["The maintenance account pays for looking after", "the common property. Act 757, section 50."]],
    [w1("vo07", 0) + 0.1, w1("vo08", 0) - 0.4, ["Each owner's part goes by share units.", "Act 757, section 60."]],
    [w1("vo08", 0) + 0.1, w1("vo09", 0) - 0.4, ["Strata by-law 28(3): no tapping of water or electricity.", "Peninsular Malaysia. Not legal advice."]],
    [w1("vo09", 0) + 0.1, w1("vo10", 0) - 0.4, ["Only if the owners' general meeting", "decided on fines. By-law 7(1)."]],
    [w1("vo10", 0) + 0.1, w1("vo11", 0) - 0.4, ["Fines go into the maintenance account. By-law 7(2)."]],
    [w1("vo11", 0) + 0.1, w1("vo12", 0) - 0.5, ["If you own a home in the building."]],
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
