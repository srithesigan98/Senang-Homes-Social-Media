// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best and the reels after it.
// One shot: a cat pushes a pot off floor 20 and the camera falls with it. Jury, speed camera -> slow motion past the by-law, three things that may not fall, the wind, the watering, the mosquitoes, two tips -> somebody's car -> back up to the cat, loops.
// cam(t) is the number of floors below floor 20; every floor is a stage of its own, P pixels high.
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
        body(); fill(C.navy); clip(body, () => { ell(-46, -60, 44, 90, C.navyS, 0.2); ell(30, -52, 36, 50, "#FFFDF6"); ell(26, -168, 40, 14, C.navyL, -0.1); if (b.suit) b.suit(); });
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
  // ---------- the cut list: one shot, falling. The camera is a number of floors below floor 20 ----------
  const F = Q.film, FL = 1010, P = 1000, BX = 300, RT = FL - 214, w1 = (v, i) => at(v, i);
  const PUSH = w1("vo01", 3) - 0.02, FLASH = w1("vo02", 11) + 0.1, UP = fin("vo07") + 0.62, LAND = w1("vo07", 7) + 0.06;
  const stop = (k, a, b, d = 0.05) => [[a, k - d], [b, k + d]];
  const KEYS = [[0, 0], [3.0, 0], [3.55, 1.35], [5.5, 4.0], [7.4, 6.95], [w1("vo03", 0) - 0.2, 8.95], [w1("vo03", 13) - 0.34, 9.06], ...stop(10, w1("vo03", 13) + 0.06, w1("vo03", 15) - 0.27, 0.02), ...stop(11, w1("vo03", 15) + 0.08, w1("vo03", 17) - 0.27, 0.02), ...stop(12, w1("vo03", 17) + 0.1, w1("vo04", 0) - 0.42, 0.03), ...stop(13, w1("vo04", 0) - 0.02, w1("vo05", 0) - 0.42), ...stop(14, w1("vo05", 0) - 0.02, w1("vo05", 3) - 0.34, 0.03), ...stop(15, w1("vo05", 3) + 0.06, w1("vo05", 8) - 0.3, 0.03), ...stop(16, w1("vo05", 8) + 0.12, w1("vo06", 0) - 0.4, 0.04), ...stop(17, w1("vo06", 0) - 0.02, w1("vo06", 7) - 0.32, 0.03), ...stop(18, w1("vo06", 7) + 0.08, w1("vo07", 0) - 0.5, 0.03), [w1("vo07", 0) + 0.02, 20], [99, 20]];
  const SL = KEYS.map((_, i) => { if (!i || i === KEYS.length - 1) return 0; const a = (KEYS[i][1] - KEYS[i - 1][1]) / (KEYS[i][0] - KEYS[i - 1][0]), b = (KEYS[i + 1][1] - KEYS[i][1]) / (KEYS[i + 1][0] - KEYS[i][0]); return a > 0 && b > 0 ? (2 * a * b) / (a + b) : 0; });
  const cam = (t) => { if (t > UP) return 20 * (1 - pr(t, UP, 0.95, E.io)); let i = 0; while (t >= KEYS[i + 1][0]) i++; const h = KEYS[i + 1][0] - KEYS[i][0], u = (t - KEYS[i][0]) / h, v = 1 - u; return KEYS[i][1] * (1 + 2 * u) * v * v + SL[i] * h * u * v * v + KEYS[i + 1][1] * u * u * (3 - 2 * u) + SL[i + 1] * h * u * u * (u - 1); };
  // the sum behind the clock: a 3 kg pot, 3 m a floor, air drag included (terminal speed 51 m/s)
  const VT = 51, sum = (n) => { const h = Math.max(0, n) * 3 + 1.1, q = Math.exp((9.81 * h) / VT ** 2); return [(VT / 9.81) * Math.acosh(q), VT * Math.sqrt(1 - 1 / q ** 2) * 3.6]; };
  // ---------- things ----------
  const WET = "#7FD8FF";
  const blinkAt = (t, sd) => { const c = mod(t + sd, 2.9); return c < 0.14 ? Math.sin((c / 0.14) * Math.PI) : 0; };
  const burst = (x, y, r, t, t0, c = "#FFFBE6", n = 10) => { const k = (t - t0) / 0.32; if (k < 0 || k > 1) return; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 0.2, p = r * (0.75 + 0.6 * E.out(k)), q = r * (0.75 + 1.05 * E.out(k)); line([[x + Math.cos(a) * p, y + Math.sin(a) * p], [x + Math.cos(a) * q, y + Math.sin(a) * q]], c, 13 * (1 - k)); } };
  const drop = (x, y, s, c = WET) => at2(x, y, () => { g.beginPath(); g.moveTo(0, -18); g.quadraticCurveTo(16, 4, 0, 14); g.quadraticCurveTo(-16, 4, 0, -18); fill(c); }, { s });
  const badge = (x, y, r, ok, s = 1) => at2(x, y, () => { circ(0, 5, r, "rgba(16,8,48,.35)"); circ(0, 0, r, ok ? C.mint : C.coral); ok ? line([[-r * 0.42, 0], [-r * 0.1, r * 0.34], [r * 0.46, -r * 0.34]], "#FFF", r * 0.24) : [1, -1].forEach((q) => line([[-r * 0.34, -r * 0.34 * q], [r * 0.34, r * 0.34 * q]], "#FFF", r * 0.24)); }, { s });
  const smile = (x, y, r, m, w = 6) => { g.beginPath(); m > 0 ? g.arc(x, y - r * 0.6, r, 0.3, Math.PI - 0.3) : g.arc(x, y + r * 0.9, r, Math.PI + 0.35, TAU - 0.35); g.lineWidth = w; g.strokeStyle = C.ink; g.lineCap = "round"; g.stroke(); };
  const limb = (a, b, bx, by, c, w) => { g.beginPath(); g.moveTo(...a); g.quadraticCurveTo((a[0] + b[0]) / 2 + bx, (a[1] + b[1]) / 2 + by, ...b); g.strokeStyle = c; g.lineWidth = w; g.lineCap = "round"; g.stroke(); };
  const NC = [C.yel, C.mint, "#FFF6E3", "#7FD8FF", "#FF9CC8"];
  const shutEyes = (dx, y, r) => [-dx, dx].forEach((x) => { g.beginPath(); g.arc(x, y - r * 0.2, r * 0.8, 0.25, Math.PI - 0.25); g.lineWidth = r * 0.34; g.strokeStyle = C.ink; g.lineCap = "round"; g.stroke(); });
  const heart = (x, y, s, c, r = 0) => at2(x, y, () => { g.beginPath(); g.moveTo(0, 32); g.bezierCurveTo(-54, -4, -32, -44, 0, -16); g.bezierCurveTo(32, -44, 54, -4, 0, 32); fill(c); }, { s, r });
  const eyes = (dx, y, r, t, body, { o = {}, joy = 0, zz = 0, sd = 0 }) => { if (zz) return shutEyes(dx, y, r); const e = { look: [0, 0], shock: 0, lid: 0, ...o }; e.blink = e.shock > 0.3 ? 0 : blinkAt(t, sd); [-dx, dx].forEach((x) => { if (joy) { g.beginPath(); g.arc(x, y + r * 0.35, r * 0.72, Math.PI + 0.2, TAU - 0.2); g.lineWidth = r * 0.34; g.strokeStyle = C.ink; g.lineCap = "round"; g.stroke(); } else eye(x, y, r, e, body); }); };
  const note = (x, y, s, c) => at2(x, y, () => { ell(-14, 24, 17, 12, c, -0.3); line([[1, 20], [1, -34], [26, -24]], c, 9); }, { s });
  const say = (s, x, y, size, k, { tx = 1, bg = "#FFFFFF", fg = "#E8364F" } = {}) => { if (k > 0) at2(x, y, () => { g.font = `800 ${size}px Outfit`; const w = g.measureText(s).width + size * 0.9, h = size * 1.5; poly([[tx * w * 0.24, h * 0.3], [tx * w * 0.44, h * 0.3], [tx * (w * 0.5 + 34), h * 0.5 + 36]], bg); rect(-w / 2, -h / 2 + 8, w, h, "rgba(27,17,71,.3)", h * 0.4); rect(-w / 2, -h / 2, w, h, bg, h * 0.4); text(s, 0, size * 0.35, size, fg); }, { s: k }); };
  const tent = (a, c1, c2, b, w0, w1, c, dots) => {
    const P = (u) => { const v = 1 - u; return [0, 1].map((k) => v * v * v * a[k] + 3 * v * v * u * c1[k] + 3 * v * u * u * c2[k] + u * u * u * b[k]); }, L = [], R = [], D = [];
    for (let i = 0; i <= 16; i++) { const u = i / 16, p = P(u), q = P(Math.min(1, u + 0.02)), r = P(Math.max(0, u - 0.02)), d = Math.hypot(q[0] - r[0], q[1] - r[1]) || 1, nx = -(q[1] - r[1]) / d, ny = (q[0] - r[0]) / d, w = lerp(w0, w1, u) / 2; L.push([p[0] + nx * w, p[1] + ny * w]); R.unshift([p[0] - nx * w, p[1] - ny * w]); if (dots && i > 4 && i % 2) D.push([p[0] + nx * w * 0.42, p[1] + ny * w * 0.42, w * 0.34]); }
    poly([...L, ...R], c); circ(a[0], a[1], w0 / 2, c); circ(b[0], b[1], w1 / 2, c); D.forEach(([x, y, r]) => circ(x, y, r, OL));
  };
  // ---------- the cat: seen it all, regrets nothing ----------
  const CA = "#8D97C4", CS = "#6A73A3", CLT = "#D9DEF2", PINK = "#FF9CB8";
  function cat(x, y, t, o = {}) {
    const p = { s: 1, f: 1, r: 0, sq: 0, look: [0, 0], lid: 0.42, shock: 0, joy: 0, zz: 0, mouth: -1, open: 0, paw: null, paw2: null, ears: 0, body: 1, sh: 1, tail: 1, sd: 0.4, ...o }, w = Math.sin(t * 2.3) * p.tail;
    if (p.sh) ell(x, y + 3, 104 * p.s, 10 * p.s, "rgba(20,10,60,.28)");
    const reach = ([px, py, bend = -40], q) => { tent([q * 40, -104], [q * 76, -128 + bend * 0.4], [px - q * 60, py + bend], [px, py], 42, 34, CA, 0); circ(px, py, 21, CLT); [-9, 0, 9].forEach((k) => circ(px + (Math.abs(px) > 60 ? Math.sign(px) * 13 : k), py + (Math.abs(px) > 60 ? k : 13), 4, PINK)); };
    at2(x, y, () => {
      if (p.body) {
        tent([58, -24], [126, -6], [158 + 8 * w, -58], [128 + 34 * w, -128], 36, 22, CS, 0); circ(128 + 34 * w, -128, 13, CLT);
        const body = () => { g.beginPath(); g.moveTo(-80, 0); g.bezierCurveTo(-104, -92, -62, -156, 0, -156); g.bezierCurveTo(62, -156, 104, -92, 80, 0); g.quadraticCurveTo(0, 12, -80, 0); }; body(); fill(CA); clip(body, () => { ell(72, -56, 44, 92, CS, 0.1); ell(-4, -40, 46, 66, CLT); [-62, -36].forEach((q) => line([[-96, q], [-62, q + 6]], CS, 10)); });
        [-26, 26].forEach((q) => { if (!(q < 0 ? p.paw : p.paw2)) { ell(q, -6, 25, 14, CLT); [-8, 0, 8].forEach((k) => line([[q + k, -6], [q + k, 1]], CS, 3)); } });
      }
      const hx = p.look[0] * 7, hy = -206 + p.look[1] * 5 + 2 * Math.sin(t * 2.6);
      at2(0, hy, () => {
        [-1, 1].forEach((q) => at2(q * 62, -44, () => { poly([[-34, 14], [q * 12, -66], [34, 14]], q < 0 ? CA : CS); poly([[-18, 10], [q * 9, -42], [18, 10]], PINK); }, { r: q * (0.12 + 0.75 * p.ears) }));
        const head = () => { g.beginPath(); g.moveTo(-104, 8); g.bezierCurveTo(-104, -52, -58, -74, 0, -74); g.bezierCurveTo(58, -74, 104, -52, 104, 8); g.bezierCurveTo(104, 56, 52, 72, 0, 72); g.bezierCurveTo(-52, 72, -104, 56, -104, 8); }; head(); fill(CS); clip(head, () => { at2(-8, -3, () => { head(); fill(CA); }); [-20, 0, 20].forEach((q) => line([[q, -78], [q * 0.8, -50]], CS, 9)); [-1, 1].forEach((q) => [6, 26].forEach((k) => line([[q * 104, k], [q * 82, k + 4]], CS, 8))); });
        at2(hx, 0, () => {
          [-19, 19].forEach((q) => ell(q, 34, 25, 19, CLT)); poly([[-11, 14], [11, 14], [0, 26]], "#FF7E9E");
          if (p.open > 0.05) ell(0, 46, 14, 5 + 13 * p.open, "#6E1B38"); else if (p.mouth > 0) [-1, 1].forEach((q) => { g.beginPath(); g.arc(q * 11, 32, 11, 0.2, Math.PI - 0.2); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke(); }); else line([[-15, 48], [0, 43], [15, 48]], C.ink, 6);
          [-1, 1].forEach((q) => [28, 38].forEach((k) => line([[q * 44, k], [q * 92, k + (k - 33) * 1.6]], "rgba(255,255,255,.75)", 3.5)));
          const bl = Math.max(p.lid, p.shock > 0.3 ? 0 : blinkAt(t, p.sd));
          [-1, 1].forEach((q) => { const ex = q * 43, ey = -12, r = 27 * (1 + 0.22 * p.shock);
            if (p.zz || p.joy) { g.beginPath(); p.joy ? g.arc(ex, ey + 9, 19, Math.PI + 0.2, TAU - 0.2) : g.arc(ex, ey - 4, 19, 0.2, Math.PI - 0.2); g.lineWidth = 8; g.strokeStyle = C.ink; g.lineCap = "round"; g.stroke(); return; }
            circ(ex, ey, r, "#FFC23D"); const ax = ex + clamp(p.look[0], -1, 1) * 10, ay = ey + clamp(p.look[1], -1, 1) * 10; ell(ax, ay, 8 + 8 * p.shock, 18 + 3 * p.shock, C.ink); circ(ax + 5, ay - 8, 5, "#FFF");
            if (bl > 0.02) clip(() => { g.beginPath(); g.arc(ex, ey, r + 1, 0, TAU); }, () => at2(ex, ey - r, () => rect(-r * 2, -r, r * 4, r + 2 * r * bl, CS), { r: q * -0.1 })); });
        });
      }, { r: 0.04 * p.look[0] });
      if (p.body) { if (p.paw) reach(p.paw, -1); if (p.paw2) reach(p.paw2, 1); }
    }, { sx: p.s * p.f * (1 + p.sq * 0.6), sy: p.s * (1 - p.sq), r: p.r });
  }
  // ---------- the pot, and its friends ----------
  const LG = ["#2FB573", "#1F8F5C", "#7BE0A0"];
  const plantTop = (kind, up, t) => {
    if (kind === 1) { rect(-30, -210, 60, 118, LG[0], 30); limb([24, -140], [58, -178], 18, 14, LG[0], 24); limb([-24, -124], [-56, -156], -16, 12, LG[1], 22); [[-10, -190], [10, -168], [-8, -142], [12, -120]].forEach(([a, b]) => line([[a, b], [a + 7, b - 7]], C.cream, 4)); circ(8, -214, 13, PINK); return; }
    if (kind === 2) { [[-22, -1], [22, 1], [0, 0]].forEach(([x, q], i) => { const h = [128, 134, 168][i]; line([[x * 0.5, -98], [x + q * 14, -h]], LG[1], 8); at2(x + q * 14, -h - 8, () => { for (let a = 0; a < 6; a++) circ(18 * Math.cos((a / 6) * TAU + t * 0.4), 18 * Math.sin((a / 6) * TAU + t * 0.4), 12, ["#FF9CC8", "#FFF6E3", "#FF7A6B"][i]); circ(0, 0, 11, C.yel); }); }); return; }
    if (kind === 3) { [-2, -1, 0, 1, 2].forEach((q) => { g.beginPath(); g.moveTo(q * 13 - 9, -96); g.quadraticCurveTo(q * 24 - 12, -160, q * 21, -206 + Math.abs(q) * 24); g.quadraticCurveTo(q * 24 + 13, -150, q * 13 + 9, -96); g.closePath(); fill(LG[(q + 2) % 2]); }); return; }
    [[-1.15, 78], [-0.6, 98], [0.62, 96], [1.12, 80], [0.05, 92]].forEach(([a, l], i) => at2(0, -98, () => { g.beginPath(); g.moveTo(0, 6); g.bezierCurveTo(-l * 0.36, -l * 0.4, -l * 0.24, -l * 0.9, 0, -l); g.bezierCurveTo(l * 0.24, -l * 0.9, l * 0.36, -l * 0.4, 0, 6); fill(LG[i % 2]); line([[0, 0], [0, -l * 0.78]], LG[2], 4); }, { r: lerp(a, a * 0.28, up) + 0.07 * Math.sin(t * (4 + 16 * up) + i), sy: 1 + 0.35 * up }));
    line([[0, -100], [0, -196 - 24 * up]], LG[1], 7); at2(0, -204 - 26 * up, () => { for (let a = 0; a < 6; a++) circ(19 * Math.cos((a / 6) * TAU), 19 * Math.sin((a / 6) * TAU), 13, C.cream); circ(0, 0, 13, C.yel); }, { r: t * (0.4 + 2 * up) });
  };
  const pot = (x, y, t, { s = 1, r = 0, k = 0, up = 0, face = 0, o = {}, open = 0, m = 1, joy = 0, c = ["#E8713C", "#C4552A", "#FF9A63"], mid = 0 } = {}) => at2(x, y, () => at2(0, mid ? 62 : 0, () => {
    plantTop(k, up, t); poly([[-50, -80], [50, -80], [37, 0], [-37, 0]], c[1]); poly([[-50, -80], [36, -80], [25, 0], [-37, 0]], c[0]); rect(-60, -108, 120, 34, c[1], 9); rect(-60, -108, 104, 30, c[0], 9); rect(-52, -103, 60, 8, c[2], 4);
    if (face) { eyes(18, -48, 13.5, t, c[1], { sd: x * 0.01 + k, joy, o }); if (open > 0.05) ell(0, -20, 10, 3 + 13 * open, "#6E1B38"); else smile(0, -22, 9, m, 5); }
  }), { s, r });
  const gnome = (x, y, t, { s = 1, r = 0, shock = 1 } = {}) => at2(x, y, () => { rect(-40, -96, 80, 92, "#3F6FE0", 26); rect(-40, -40, 80, 16, C.ink, 4); rect(-12, -44, 24, 24, C.yel, 4); [-1, 1].forEach((q) => { ell(q * 20, -4, 24, 12, C.ink); limb([q * 36, -78], [q * 42, -4], q * 26, 0, "#3F6FE0", 20); circ(q * 42, -2, 12, "#FFD2B0"); }); ell(0, -112, 42, 34, "#FFD2B0"); g.beginPath(); g.moveTo(-42, -110); g.quadraticCurveTo(-46, -40, 0, -30); g.quadraticCurveTo(46, -40, 42, -110); g.quadraticCurveTo(0, -84, -42, -110); fill("#FFF"); eyes(16, -118, 13, t, "#E8B48E", { o: { shock, look: [0, 0] } }); circ(0, -100, 10, "#FF9A8A"); shock > 0.4 ? ell(0, -78, 11, 9, "#6E1B38") : smile(0, -80, 9, 1, 5); poly([[-50, -132], [50, -132], [8, -244]], "#D93A55"); poly([[-50, -132], [22, -132], [8, -244]], "#F0384B"); }, { s, r });
  const lantern = (t, lit = 1) => { if (lit) glow(0, 70, 190, "#FFD879", 0.55); line([[0, 0], [0, 26]], C.ink, 8); rect(-26, 18, 52, 18, "#8E2340", 6); ell(0, 78, 62, 52, "#F0384B"); [-30, 0, 30].forEach((q) => { g.beginPath(); g.ellipse(0, 78, Math.abs(q) || 4, 50, 0, 0, TAU); g.lineWidth = 5; g.strokeStyle = "#C9283F"; g.stroke(); }); rect(-26, 122, 52, 16, "#8E2340", 6); [-12, 0, 12].forEach((q) => line([[q, 138], [q + 4 * Math.sin(t * 6), 172]], C.yel, 6)); };
  const mozz = (x, y, t, { s = 1, f = 1, cool = 0, ring = 0, r = 0 } = {}) => at2(x, y, () => { const w = Math.sin(t * 70) * 0.35; if (!ring) [-1, 1].forEach((q) => at2(-6, -14, () => ell(0, -26, 12, 30, "rgba(214,241,255,.75)"), { r: q * 0.7 + w })); [-14, 0, 14].forEach((q) => line([[q, 6], [q - 10, 26]], "#3A2A6E", 4)); ell(-14, 4, 30, 13, "#5B4796", -0.25); [-26, -12].forEach((q) => line([[q, -4], [q - 2, 14]], "#8F7BD0", 5)); circ(22, -8, 19, "#5B4796"); line([[38, -2], [66, 12]], "#3A2A6E", 5); eye(26, -12, 9, { look: [0.6, 0.2], shock: 0, lid: 0.15, blink: blinkAt(t, x) }, "#5B4796"); if (cool) at2(26, -12, () => { rect(-15, -9, 32, 16, C.ink, 6); }); if (ring) { ell(-2, 14, 46, 15, "#FF5E5B"); [-30, 0, 30].forEach((q) => rect(q - 7, 2, 12, 24, "#FFF", 4)); } }, { sx: s * f, sy: s, r });
  const crate = (w = 190, h = 130, open = 1) => { poly([[-w / 2, -h], [w / 2, -h], [w / 2 - 6, 0], [-w / 2 + 6, 0]], "#C98A4B"); poly([[-w / 2, -h], [w * 0.28, -h], [w * 0.26, 0], [-w / 2 + 6, 0]], "#E0A565"); if (open) { poly([[-w / 2, -h], [-w * 0.14, -h], [-w * 0.3, -h + 40], [-w * 0.66, -h + 34]], "#EFC08A"); poly([[w / 2, -h], [w * 0.14, -h], [w * 0.3, -h + 40], [w * 0.66, -h + 34]], "#B57A3C"); } line([[-20, -30], [-20, -62], [-32, -50]], "#8A5526", 6); line([[-20, -62], [-8, -50]], "#8A5526", 6); line([[14, -30], [14, -62], [2, -50]], "#8A5526", 6); line([[14, -62], [26, -50]], "#8A5526", 6); };
  const stool = (x) => { [-46, 46].forEach((q) => line([[x + q * 0.7, FL - 110], [x + q, FL - 4]], "#8A5526", 13)); rect(x - 76, FL - 130, 152, 24, "#C98A4B", 11); rect(x - 76, FL - 130, 152, 9, "#EFC08A", 6); };
  const cushion = (x) => { ell(x, FL - 16, 116, 24, "#D93A55"); ell(x, FL - 24, 106, 18, "#FF7A6B"); };
  const can = () => { poly([[-52, -60], [40, -60], [52, 34], [-60, 34]], "#22B08C"); poly([[-52, -60], [16, -60], [24, 34], [-60, 34]], "#4CE0B3"); limb([-52, 10], [-128, -66], -4, 22, "#22B08C", 20); poly([[-146, -92], [-104, -72], [-132, -46]], "#4CE0B3"); g.beginPath(); g.arc(44, -20, 40, -1.5, 1.4); g.lineWidth = 14; g.strokeStyle = "#22B08C"; g.stroke(); };
  // ---------- the building ----------
  const WALL = [["#175E86", "#2C96BE"], ["#5B3AA0", "#8462D2"], ["#1C7A66", "#37B391"], ["#9A3D6E", "#D2649A"], ["#2B4FA6", "#4D7DDB"], ["#A2502A", "#DC8047"], ["#6A3192", "#A05CCB"], ["#1F6E8F", "#3BA6C8"], ["#8E3350", "#C95C7A"], ["#1D7558", "#35AC82"], ["#A33E62", "#DD6C92"], ["#473AA8", "#7567DE"], ["#A9562A", "#E48A4C"], ["#2F5D9E", "#558FD6"], ["#7A2F86", "#B25BC0"], ["#B07A1E", "#E5B040"], ["#157A86", "#2FB6BF"], ["#A8443C", "#E2766A"], ["#55369C", "#8765D6"], ["#24688E", "#3E9CC6"]];
  const rail = () => { rect(BX - 12, RT + 10, 28, FL - RT - 10, "#E4D2C0"); rect(BX - 12, RT + 10, 12, FL - RT - 10, C.cream); rect(BX - 28, RT, 60, 18, C.cream, 8); rect(BX - 28, RT + 11, 60, 7, "#D9C3AE", 4); };
  const frame = (k) => {
    const [w, l] = WALL[k]; clip(() => { g.beginPath(); g.rect(BX, FL - 917, W - BX + 20, 918); }, () => { rect(BX, FL - 917, W, 918, w); halo(740, 730, [600, 430, 280], [0.2, 0.4, 0.62].map((q) => mix(w, l, q))); rect(BX, FL - 917, 258, 918, "rgba(16,8,56,.2)"); });
    rect(552, FL - 917, 12, 917, "rgba(255,246,227,.4)"); rect(BX - 20, FL, W, 85, "#2A1A5E"); rect(BX - 20, FL, W, 10, "#5C48A6"); for (let i = 0; i < 6; i++) ell(BX + 90 + i * 140, FL + 48 + 14 * rnd(k + i), 16 + 10 * rnd(i * 3 + k), 7, "#3A2878"); if (k < 20) { rect(BX - 34, FL + 14, 78, 56, C.cream, 12); text(String(20 - k), BX + 5, FL + 57, 42, C.ink); }
    rail();
  };
  const picture = (x, y, w, h, fn) => { rect(x - w / 2 - 10, y - h / 2 - 10, w + 20, h + 20, C.yelS, 8); rect(x - w / 2, y - h / 2, w, h, C.cream, 4); if (fn) at2(x, y, fn); };
  const spot = (x, a = 0.3) => { g.save(); g.globalAlpha *= a; poly([[x - 40, FL - 540], [x + 40, FL - 540], [x + 170, FL], [x - 170, FL]], "#FFF3B0"); g.restore(); ell(x, FL + 2, 170, 14, "rgba(255,243,176,.6)"); };
  const seen = (t, k) => clamp((k - cam(t)) * -2 + 0.2, -1, 1); // neighbours follow the pot with their eyes

  // ---------- floor 20: somebody pushed it ----------
  function top(t, u) { // u: seconds after the first frame, negative at the end of the film
    const ME = w1("vo01", 5) - 0.06, RU = w1("vo01", 9) - 0.1, HOP = -3.15, nap = u < -3.9, hop = pr(u, HOP, 0.42, E.io);
    picture(700, 640, 130, 100, () => { at2(0, 40, () => cat(0, 0, 1, { s: 0.34, sh: 0 })); }); cushion(690); stool(452);
    const wx = u < -5.6 ? 420 : u < 0 ? lerp(420, 846, pr(u, -5.55, 0.95, E.io)) : lerp(846, 800, pr(u, PUSH + 0.1, 0.3)), walk = u > -5.55 && u < -4.6, sad = u > PUSH + 0.05;
    if (sad && u > RU - 0.3) spot(wx, 0.34 * pr(u, RU - 0.3, 0.15));
    const put = pr(u, -6.15, 0.3, E.io);
    const cx = lerp(690, 452, hop), cy = lerp(FL - 26, FL - 130, hop) - 150 * Math.sin(Math.PI * hop), ext = u < 0 ? pr(u, -2.1, 1.7, E.io) : 1, look = u < -2.35 ? [-0.9, u < -3.3 ? 0.1 : 0.3] : u < PUSH ? [0, 0.05] : u < ME ? [-0.6, 0.95] : u < ME + 0.45 ? [0.95, 0] : [0, 0.05];
    const px = potAt(u)[0], paw = u < HOP + 0.4 ? null : u < PUSH + 0.18 ? [lerp(-60, px + 58 - 452, ext), lerp(-60, -150, ext) + 5 * Math.sin(u * 9), -30] : [lerp(px + 58 - 452, -70, pr(u, PUSH + 0.18, 0.25)), lerp(-150, -20, pr(u, PUSH + 0.18, 0.25)), -20], pt = pr(u, ME, 0.22, E.back) * (u > 0 ? 1 : 0);
    const kitty = () => cat(cx, cy, t, { s: 0.96, sh: hop <= 0, zz: nap, lid: u < HOP ? 0.62 : u > PUSH && u < ME ? 0.2 : 0.42, look, sq: nap ? 0.1 : 0.12 * hit(u, HOP + 0.42, 0.3), paw: u > PUSH + 0.43 ? null : paw, paw2: pt > 0 ? [lerp(30, 176, pt), lerp(-20, -150, pt), -20] : null, ears: nap ? 0.2 : 0, tail: nap ? 0.3 : 1 });
    if (nap) [0, 1, 2].forEach((i) => { const q = mod(t * 0.6 + i / 3, 1); at2(780 + q * 50, 800 - q * 130, () => text("z", 0, 0, 58, C.cream, { sh: C.ink }), { s: Math.sin(q * Math.PI) }); });
    if (u < 0 && u > -4.6) [0, 1].forEach((i) => { const q = mod(t * 0.7 + i / 2, 1); note(930 - q * 30, 700 - 110 * q, 0.8 * Math.sin(Math.PI * q) * Math.min(1, -u * 2.5), NC[i]); });
    if (u < 0) kitty();
    bird("hornbill", wx, FL + 4, { t, s: 1.6, f: u < -5.5 ? -1 : u < 0.35 ? 1 : -1, look: sad ? (u < ME ? [0.9, 0.7] : u < ME + 0.5 ? [0.8, -0.1] : [0, -0.3]) : [0.7, 0], shock: sad ? 1 : 0, open: sad ? (u < ME ? 0.9 : 0.3 + 0.4 * hit(u, RU, 1)) : u > -4.6 && u < 0 ? 0.25 * Math.min(1, -u * 2.5) : 0, lid: sad ? 0 : 0.12, air: walk ? 16 * Math.abs(Math.sin(t * 13)) : sad && u < ME ? 40 * Math.sin(Math.PI * clamp((u - PUSH - 0.05) / 0.32)) : 0, w: u < -5.55 ? lerp(0.1, 1.2, put) : sad ? (u < ME ? -0.5 + 0.3 * Math.sin(t * 30) : 0.5) : 1.9 });
    if (u >= 0) kitty();
    say("ME?!", 700, 560, 78, pr(u, RU - 0.05, 0.25, E.back) * (u > 0 && u < 3.3 ? 1 : 0), { tx: 1 });
  }
  // where the pot is on floor 20, in that floor's own space: [x, y of its foot, tilt]
  const potAt = (u) => { const a = pr(u, -1.5, 1.5, E.io), b = u > 0 ? pr(u, 0, PUSH, E.in) : 0; if (u > PUSH) { const d = u - PUSH; return [lerp(238, 196, pr(d, 0, 0.35)), RT + 60 * d + 1640 * d * d, -0.62 - 5.2 * d]; } return [lerp(300, 262, a) - 24 * b, RT + 2 - 5 * a, -0.2 * a - 0.42 * b + 0.025 * a * (1 - b) * Math.sin(u * 14)]; };
  // ---------- floors 19 to 12: the jury ----------
  const card = (x, y, s, k, r = 0) => at2(x, y, () => { line([[0, 60], [0, 150]], "#C98A4B", 14); rect(-74, -92, 148, 160, "rgba(16,8,48,.3)", 16); rect(-74, -100, 148, 160, C.cream, 16); text(s, 0, 16, s.length > 1 ? 96 : 118, "#E8364F"); }, { s: k, r });
  function jury(k, t) {
    const lk = seen(t, k), up = pr(t, KT[k] - 0.42, 0.25, E.back), wow = Math.abs(cam(t) - k) < 0.35 ? 1 : 0.2, L = [-0.95, lk];
    if (k === 1) { rect(560, FL - 150, 230, 22, "#C98A4B", 10); line([[600, FL - 130], [600, FL]], "#8A5526", 14); line([[750, FL - 130], [750, FL]], "#8A5526", 14); at2(640, FL - 162, () => { rect(-36, -40, 72, 54, C.cream, [6, 6, 28, 28]); ell(0, -40, 36, 8, "#B8651F"); }); bird("goose", 880, FL + 4, { t, s: 1.75, f: -1, look: [0.9, lk], shock: up, open: up, w: up > 0 ? 0.2 : 1.9 }); [0, 1, 2, 3].forEach((i) => { const q = pr(t, KT[1] - 0.4, 0.5); if (q > 0 && q < 1) drop(760 - 150 * q - i * 22, 690 + 90 * q * q + i * 16, 1.2 * (1 - q), "#B8651F"); }); }
    else if (k === 2) { rect(610, FL - 14, 330, 14, "#FF9CC8", 7); at2(780, FL - 345, () => bird("hornbill", 0, 0, { t, s: 1.6, f: -1, look: [0.6, -lk], shock: wow, legs: true, w: 1.2, air: 0 }), { r: Math.PI, s: 1 }); }
    else if (k === 3) { stool(700); bird("goose", 700, FL - 128, { t, s: 1.6, f: -1, look: L.map((q) => -q * (q === L[0] ? 1 : -1)), w: 0.2 }); card(480, 720, "9", up, -0.08); }
    else if (k === 4) { stool(700); bird("king", 700, FL - 128, { t, s: 2, f: -1, look: [0.9, lk], open: 0.4, w: 0.2 }); card(480, 720, "10", up, 0.07); }
    else if (k === 5) { stool(700); cat(700, FL - 130, t, { s: 1.05, look: L, lid: 0.5, paw: [-150, -96, -10] }); card(500, 730, "1", up, -0.05); }
    else if (k === 6) { rect(600, FL - 210, 400, 150, "#7D5FE6", 40); rect(570, FL - 130, 450, 90, "#9A80F2", 34); bird("goose", 760, FL - 70, { t, s: 1.55, f: -1, look: [0.9, lk], shock: wow, legs: false, open: wow * 0.6 }); at2(890, FL - 160, () => { poly([[-40, -60], [40, -60], [30, 30], [-30, 30]], "#F0384B"); [-20, 0, 20].forEach((q) => rect(q - 5, -60, 10, 90, C.cream)); [-26, -6, 16, 30].forEach((q, i) => circ(q, -66 - (i % 2) * 10, 16, "#FFE9A8")); }); }
    else if (k === 7) { [-60, 0, 60].forEach((q) => line([[440, FL - 260], [440 + q, FL]], C.ink, 11)); rect(372, FL - 372, 136, 116, C.ink, 18); circ(372, FL - 314, 38, "#8F9AD8"); circ(366, FL - 314, 26, "#2B2F73"); circ(360, FL - 322, 8, "#FFF"); rect(440, FL - 402, 54, 34, C.yel, 8); bird("king", 660, FL + 4, { t, s: 2.25, f: -1, look: [0.9, lk * 0.5], lid: 0.25, w: 0.5 }); at2(660, FL + 4, () => { rect(-6, -140, 62, 22, C.ink, 8); poly([[-14, -138], [54, -138], [48, -172], [-6, -172]], "#2B4FA6"); circ(28, -152, 9, C.yel); }, { sx: -2.25, sy: 2.25 }); }
    else { picture(690, 650, 130, 170, () => pot(0, 70, 1, { s: 0.8 })); picture(870, 640, 120, 120, () => { circ(0, 0, 40, "#7FD8FF"); }); rect(600, FL - 120, 360, 120, "#C98A4B", 14); [630, 750, 870].forEach((x) => rect(x, FL - 100, 90, 80, "#E0A565", 8)); }
  }
  // ---------- floor 11: the by-law ----------
  function law(t) {
    const N = w1("vo03", 4), T = w1("vo03", 11), sw = pr(t, N + 0.55, 0.3, E.io), fall = clamp((t - N - 0.85) / 0.4);
    at2(716, 662, () => { rect(-184, -142, 368, 290, "rgba(16,8,48,.3)", 14); rect(-184, -150, 368, 290, "#8A5526", 14); rect(-170, -136, 340, 262, "#1F6B52", 8); text("BY-LAW 21(5)", 0, -80, 44, C.yel); ["\u201c\u2026any other solid", "objects\u2026 shall not", "fall from the parcel\u2026\u201d"].forEach((s, i) => { const q = pr(t, w1("vo03", 3) + i * 0.16, 0.25, E.back); if (q > 0) at2(0, -22 + i * 48, () => text(s, -4, 0, 30, C.cream), { s: q }); }); if (t > T) { const q = pr(t, T, 0.25); line([[-146, 88], [-146 + 292 * q, 88]], C.coral, 9); } });
    bird("goose", 1052, FL + 4, { t, s: 1.72, f: -1, look: [0.6, t > N + 0.8 && t < T ? 0.6 : -0.2], open: 0.35 + 0.35 * Math.sin(t * 14), w: 0.1, shock: hit(t, N + 1.25, 0.8) }); line([[1010, 880], [lerp(910, 880, pr(t, T, 0.2)), lerp(730, 776, pr(t, T, 0.2))]], C.cream, 9);
    rect(530, FL - 130, 96, 18, "#C98A4B", 8); line([[578, FL - 116], [578, FL - 4]], "#8A5526", 13); line([[548, FL - 3], [608, FL - 3]], "#8A5526", 13);
    stool(420); cat(420, FL - 130, t, { s: 0.92, look: t < N + 0.25 ? [0.7, -0.3] : t < N + 1.25 ? [0, 0.05] : [0.7, 0.9], lid: 0.42, paw2: [lerp(40, 118, sw), lerp(-20, -34, sw), -26] });
    const mx = lerp(566, 606, sw) + 50 * fall; if (fall < 1) at2(mx, FL - 142 + 142 * fall * fall, () => { rect(-24, -30, 48, 42, C.coral, 6); g.beginPath(); g.arc(24, -10, 12, -1.6, 1.6); g.lineWidth = 7; g.strokeStyle = C.coral; g.stroke(); }, { r: 0.3 * sw + 1.6 * fall }); else { [-26, -4, 18, 34].forEach((q, i) => poly([[mx + q, FL], [mx + q + 16, FL], [mx + q + 6 + 6 * (i % 2), FL - 18]], C.coral)); burst(mx, FL - 10, 40, t, N + 1.25, C.cream, 8); }
  }
  // ---------- floors 10, 9 and 8: no plant, no lamp, no gnome ----------
  function noPlant(t) { const a = w1("vo03", 14), q = Math.sin(t * 9) * 0.09; stool(640); cat(640, FL - 130, t, { s: 1, look: [-0.8, 0.1], lid: 0.42, paw: [-292 + 10 * Math.sin(t * 9), -154, -150] }); pot(302, RT + 2, t, { k: 2, s: 1.12, r: -0.1 + q, o: { shock: 0.7, look: [-0.6, 0.6] }, m: -1 }); bird("hornbill", 440, FL + 4, { t, s: 1.78, f: -1, look: [0.9, 0.2], shock: 0.5 + 0.5 * hit(t, a, 0.6), w: 0.35 + q, rot: -0.05, open: 0.4 }); }
  function noLamp(t) { const r = 0.2 * Math.sin((t - w1("vo03", 16)) * 5.2 + 1.2); stool(740); at2(430, FL - 917, () => { line([[0, 0], [0, 420]], C.ink, 7); at2(0, 420, () => { lantern(t); at2(6, 318, () => bird("king", 0, 0, { t, s: 1.55, f: -1, look: [0.2, 0.9], shock: 1, legs: false, air: 0.001, w: -1.35, open: 0.8 })); }, { r: r * 0.3 }); }, { r }); cat(740, FL - 130, t, { s: 1, look: [-0.8, -0.35], paw: [lerp(-150, -212, 0.5 + 0.5 * Math.sin((t - w1("vo03", 16)) * 5.2)), -232, -60] }); }
  function noGnome(t) { const q = 0.16 * Math.sin(t * 8); stool(470); gnome(300, RT + 2, 1, { s: 1.15, r: -0.2 + q * 0.7, shock: 0 }); cat(470, FL - 130, t, { s: 1, look: t < w1("vo03", 19) ? [-0.8, 0.1] : [0, 0.05], paw: [-122 + 40 * q, -170, -30] }); say("NO NO NO!", 690, 570, 58, pr(t, w1("vo03", 18), 0.25, E.back), { tx: 1 }); bird("goose", 850, FL + 4, { t, s: 1.6, f: -1, look: [0.9, 0], shock: 1, open: 0.7, w: 0.2 }); }
  // ---------- floor 7: it was the wind ----------
  function windy(t) {
    const N = w1("vo04", 3), J = w1("vo04", 5), M = w1("vo04", 9), S = w1("vo04", 10), run = pr(t, J + 0.1, 0.4, E.io), tie = pr(t, M - 0.15, 0.4, E.io), b = t < N ? 1 : 0;
    if (t > J - 0.05) spot(lerp(850, 800, run), 0.34 * pr(t, J - 0.05, 0.15)); stool(470);
    const wob = (1 - tie) * (0.1 + 0.16 * b) * Math.sin(t * 13) + 0.1 * b; pot(300, RT + 2, t, { k: 3, s: 1.12, r: wob, o: { shock: 1 - tie, look: [t < J ? -0.8 : 0.6, 0] }, m: tie > 0.9 ? 1 : -1, joy: t > S ? 1 : 0 });
    if (tie > 0) { [-84, -52, -20].forEach((y, i) => { const q = clamp(tie * 3 - i); if (q > 0) line([[244, RT + y], [244 + 118 * q, RT + y + 8]], "#F2D59A", 11); }); [[262, 0], [300, 0], [338, 0]].forEach(([x]) => { if (tie > 0.6) line([[x, RT - 20], [x + 4, RT + 46]], "#F2D59A", 9); }); if (tie >= 1) { heart(300, RT + 40, 0.5, C.coral, Math.PI / 2 * 0); burst(300, RT - 50, 110, t, S, "#FFFBE6", 12); badge(400, RT - 170, 38, true, pr(t, S, 0.25, E.back)); } }
    cat(470, FL - 130, t, { s: 0.96, look: t < J ? [-0.5, -0.9] : [0.7, 0], open: t < J ? 0.5 : 0, lid: 0.3, paw2: t > J ? [lerp(40, 150, pr(t, J, 0.2, E.back)) - 60 * run, -150, -20] : null });
    if (t < J) [0, 1].forEach((i) => { const q = mod(t * 0.9 + i / 2, 1); note(520 + 36 * q, 640 - 100 * q, 0.85 * Math.sin(Math.PI * q), NC[i + 1]); });
    bird("hornbill", lerp(850, 800, run), FL + 4, { t, s: 1.75, f: -1, look: [0.9, 0], shock: hit(t, N, 0.8) + (t > J && t < M ? 0.5 : 0), open: t < N ? 0.6 : 0.1, w: t < N ? 0.05 + 0.12 * Math.sin(t * 14) : tie > 0 && tie < 1 ? 0.2 + 0.3 * Math.sin(t * 30) : 0.6, air: run > 0 && run < 1 ? 14 * Math.abs(Math.sin(t * 15)) : 0 });
    if (tie > 0 && tie < 1) { g.beginPath(); g.moveTo(560, 800); g.quadraticCurveTo(470, 380, 300, RT - 60); g.lineWidth = 11; g.strokeStyle = "#F2D59A"; g.setLineDash([700 * tie * 1.6, 2000]); g.stroke(); g.setLineDash([]); }
    say("IT WAS THE WIND!", 690, 560, 50, pr(t, w1("vo04", 1), 0.25, E.back) * (1 - pr(t, J - 0.1, 0.12)), { tx: 1 });
  }
  const cloud = (t) => { // outside, beside floor 7
    const y = yOf(13, t) + 962, N = w1("vo04", 3), J = w1("vo04", 5), b = t < N ? 1 : 0, x = lerp(-190, 128, pr(t, w1("vo04", 0) - 0.35, 0.4)) - 420 * pr(t, J + 0.2, 0.7, E.in); if (y < 400 || y > 2200 || x < -180) return;
    at2(x, y, () => { [[-70, 14, 52], [-20, -26, 66], [44, -8, 58], [80, 24, 40], [0, 30, 62]].forEach(([a, c, r]) => circ(a, c + 7, r, "#B9C6EE")); [[-70, 14, 52], [-20, -26, 66], [44, -8, 58], [80, 24, 40], [0, 30, 62]].forEach(([a, c, r]) => circ(a, c, r, "#F4F7FF")); eyes(24, -12, 15, t, "#D4DCF6", { o: { look: b ? [0.7, -0.3] : [0.8, -0.8], shock: b ? 0 : 1 } }); b ? (circ(50, 24, 16, "#C9D4F8"), circ(66, 24, 9, C.ink)) : ell(14, 32, 12, 10, "#6E1B38"); }, { s: 0.94, sx: 0.94 * (1 + 0.05 * b * Math.sin(t * 20)) });
    if (b) [0, 1, 2, 3].forEach((i) => { const q = mod(t * 2.4 + i / 4, 1), yy = y - 30 + i * 10 - (70 + i * 44) * q; g.save(); g.globalAlpha *= Math.sin(q * Math.PI); g.beginPath(); g.moveTo(x + 90 + 150 * q, yy); g.quadraticCurveTo(x + 130 + 150 * q, yy - 16, x + 180 + 150 * q, yy); g.lineWidth = 9; g.lineCap = "round"; g.strokeStyle = "#FFFFFF"; g.stroke(); g.restore(); });
  };
  // ---------- floors 6 and 5: watering ----------
  function watering(t) {
    const over = pr(t, w1("vo05", 1) - 0.1, 0.4); cushion(930); cat(930, FL - 26, t, { s: 0.9, look: [-0.8, 0], lid: 0.5, ears: 0.6 }); pot(300, RT + 2, t, { k: 0, s: 1.12, joy: over > 0.5 ? 0 : 1, o: { shock: over }, open: over * 0.7 });
    bird("hornbill", 640, FL + 4, { t, s: 1.8, f: -1, look: [0.8, 0], open: 0.3, w: 0.05, lid: 0.12 }); at2(520, 742, can, { r: -0.42 + 0.04 * Math.sin(t * 7) });
    g.beginPath(); g.moveTo(404, 716); g.quadraticCurveTo(330, 690, 304, RT - 104); g.lineWidth = 22; g.strokeStyle = WET; g.lineCap = "round"; g.stroke(); g.lineWidth = 8; g.strokeStyle = "#E3F7FF"; g.stroke();
    if (over > 0) { [244, 268, 336, 356].forEach((x, i) => { const l = (150 + 60 * rnd(i)) * over; rect(x - 9, RT - 104, 18, l, WET, 9); circ(x, RT - 104 + l, 12, WET); }); ell(300, RT - 106, 66, 10, WET); }
  }
  const dripping = (t) => { // over the edge of floor 6, on to floor 5
    if (t < w1("vo05", 0) || t > w1("vo05", 13)) return; const y0 = yOf(14, t) + FL - 40, y1 = yOf(15, t) + 690; for (let i = 0; i < 6; i++) { const q = mod(t * 1.5 + i / 6, 1), soil = i % 3 === 1; drop(272 + (i % 2) * 20, lerp(y0, y1, q * q), soil ? 1.5 : 2, soil ? "#6B3B1C" : WET); } if (t > w1("vo05", 3)) burst(282, y1 + 4, 34, mod(t, 0.33), 0, WET, 7); };
  function drip(t) {
    const D = w1("vo05", 4), NB = w1("vo05", 7), k = pr(t, NB - 0.05, 0.4, E.back); stool(520); picture(860, 640, 150, 110, () => { ell(0, 30, 60, 12, "#4CE0B3"); circ(26, -16, 20, C.yel); });
    bird("king", 520, FL - 128, { t, s: 2.1, f: -1, look: [0.6, t < D ? 0.5 : -0.9], lid: t < D ? 0.1 : 0.45, shock: hit(t, D, 0.5), w: 0.9, rot: 0.02 * Math.sin(t * 19) * (t > D ? 1 : 0) });
    [[486, 742], [540, 716], [404, 806]].forEach(([x, y], i) => { const q = pr(t, D + 0.15 + i * 0.22, 0.2, E.back); if (q > 0) ell(x, y, 22 * q, 9 * q, "#6B3B1C", 0.2 * i); });
    if (k > 0) at2(500, 668, () => { line([[0, 0], [4, -66]], LG[1], 9); [-1, 1].forEach((q) => at2(4, -60, () => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(q * 24, -44, q * 66, -30); g.quadraticCurveTo(q * 44, 10, 0, 0); fill(q < 0 ? LG[0] : LG[2]); }, { r: 0.1 * Math.sin(t * 6 + q) })); }, { s: 1.15 * k });
    rect(600, FL - 26, 150, 26, "#C98A4B", 6); at2(740, FL - 40, () => { poly([[-70, 0], [70, -8], [74, 26], [-66, 34]], C.cream); [6, 16].forEach((q) => line([[-50, q], [50, q - 6]], "#9C94B8", 5)); });
  }
  // ---------- floor 4: a pool for mosquitoes ----------
  function pool(t) {
    const M = w1("vo05", 12), y = FL - 66, dv = mod((t - M) / 0.95, 1), dx = lerp(700, 836, dv), dy = lerp(FL - 330, y, dv * dv) - 170 * Math.sin(dv * Math.PI) * (1 - dv * 0.4);
    ell(640, FL - 6, 330, 26, "#8E3B1C"); poly([[330, y], [950, y], [900, FL + 4], [380, FL + 4]], "#C4552A"); poly([[330, y], [840, y], [800, FL + 4], [380, FL + 4]], "#E8713C"); ell(640, y, 320, 44, "#C4552A"); ell(640, y + 2, 298, 36, "#4FC3F0"); ell(620, y - 4, 230, 20, "#8FE0FF"); pot(640, y + 14, t, { k: 1, s: 1.75, o: { look: [0.5, 0.5], lid: 0.45 }, m: -1 });
    line([[930, FL], [900, 700]], C.cream, 12); line([[990, FL], [960, 700]], C.cream, 12); [760, 830, 900].forEach((q) => line([[906 + (q - 700) * 0.1, q], [966 + (q - 700) * 0.1, q]], C.cream, 9)); rect(880, 690, 110, 16, C.coral, 8); mozz(935, 664, t, { s: 1.5, f: -1, cool: 1 });
    at2(438, y + 4 + 4 * Math.sin(t * 3), () => { rect(-92, -8, 184, 24, "#FF9CC8", 12); rect(-92, -8, 184, 9, "#FFC9E0", 6); mozz(-6, -26, t, { s: 1.45, cool: 1, r: -0.25 }); line([[60, -40], [50, -72]], C.coral, 6); poly([[36, -44], [76, -44], [66, -10], [46, -10]], C.mint); }, { r: 0.03 * Math.sin(t * 2.4) }); mozz(560, y + 16 + 5 * Math.sin(t * 3.4), t, { s: 1.35, ring: 1 });
    if (dv < 0.95) mozz(dx, dy, t, { s: 1.35, r: dv * 5 }); burst(836, y, 44, dv * 0.95, 0.9 * 0.95 - 0.1, "#E3F7FF", 8); mozz(420, 640 + 14 * Math.sin(t * 5), t, { s: 1.1 }); mozz(830, 600 + 12 * Math.sin(t * 4 + 2), t, { s: 1, f: -1 });
  }
  // ---------- floor 3: pots on the floor. Floor 2: a box ----------
  function onfloor(t) {
    const T = [w1("vo06", 1) - 0.12, w1("vo06", 3) - 0.12, w1("vo06", 6) - 0.12], X = [590, 716, 842], R = [262, 300, 338], done = T[2] + 0.4; stool(430);
    bird("goose", 976, FL + 4, { t, s: 1.6, f: -1, look: [0.8, 0.2], open: 0.3, w: 0.2 + 0.2 * Math.sin(t * 9), joy: 1 });
    T.forEach((a, i) => { const q = pr(t, a, 0.36, E.io), b = hit(t, a + 0.36, 0.3); pot(lerp(R[i], X[i], q), lerp(RT + 2, FL + 2, q) - 230 * Math.sin(Math.PI * q), t, { k: [2, 3, 0][i], s: lerp(0.62, 1.05, q), r: q * TAU * (q < 1 ? 1 : 0), joy: q >= 1 ? 1 : 0, o: { shock: q > 0 && q < 1 ? 1 : 0 }, c: [["#4C7DE0", "#345CB8", "#8FB0FF"], ["#E8713C", "#C4552A", "#FF9A63"], ["#E5B040", "#B9852A", "#FFE08A"]][i] }); if (b > 0.1) burst(X[i], FL - 10, 80, t, a + 0.36, "#FFFBE6", 9); });
    const sw = Math.sin(t * 7) * (t > done - 0.2 ? 1 : 0.2); cat(430, FL - 130, t, { s: 0.98, look: t < done ? [0.8, 0.4] : [-0.6 + 0.5 * (t > done + 0.35 ? 1.2 : 0), 0.1], lid: t < done ? 0.2 : 0.35, ears: t > done ? 0.7 : 0, paw: [-128 + 34 * sw, -120, -30] });
  }
  function boxed(t) {
    const B = w1("vo06", 8), J = w1("vo06", 10) - 0.05, IN = J + 0.42, X = 600, fall = clamp((t - B + 0.15) / 0.3), j = pr(t, J, 0.42, E.io), pop2 = pr(t, IN + 0.05, 0.3, E.back); stool(430);
    bird("hornbill", 985, FL + 4, { t, s: 1.6, f: -1, look: [0.8, 0.1], open: 0.3, w: t > IN ? 0.2 + 0.4 * Math.abs(Math.sin(t * 10)) : 1.2 });
    const by = FL + 2 - 900 * (1 - fall * fall), sq = 0.16 * hit(t, B + 0.15, 0.3) + 0.12 * hit(t, IN, 0.3);
    if (j < 1) cat(lerp(430, X, j), lerp(FL - 130, FL - 40, j) - 190 * Math.sin(Math.PI * j), t, { s: 0.98, look: [0.8, 0.2], shock: t > B ? 0.8 : 0, lid: t > B ? 0 : 0.42, sh: j <= 0, r: 0.25 * Math.sin(Math.PI * j) });
    else at2(X, by, () => { rect(-116, -150, 232, 60, "#8A5526", 4); clip(() => { g.beginPath(); g.rect(-300, -900, 600, 900 - 128); }, () => cat(0, lerp(120, 26, pop2), t, { s: 0.98, sh: 0, joy: 1, mouth: 1, tail: 0.4 })); });
    if (t > B - 0.15) at2(X, by, () => crate(246, 146), { sx: 1 + sq * 0.5, sy: 1 - sq }); if (t > B + 0.1) burst(X, FL - 10, 130, t, B + 0.15, "#FFFBE6", 12);
    if (t > IN + 0.1) [0, 1, 2, 3].forEach((i) => { const q = mod(t * 0.8 + i / 4, 1); heart(X - 130 + i * 86, 660 - 130 * q, 0.7 * Math.sin(Math.PI * q) * Math.min(1, (t - IN) * 3), [C.coral, PINK][i % 2], 0.2 * Math.sin(t * 3 + i)); });
  }
  // ---------- the ground: look up ----------
  const CX = 262;
  function ground(t) {
    const LU = w1("vo07", 3), hitc = t >= LAND, sq = hitc ? 0.14 * hit(t, LAND, 0.6) * Math.cos((t - LAND) * 26) : 0, dent = hitc ? 1 : 0, wob = Math.sin(t * 40) * 5 * hit(t, LAND, 0.9);
    rect(-20, FL, W + 40, 86, "#4A3F7E"); rect(-20, FL, W + 40, 10, "#8A7CC4"); [40, 520, 1000].forEach((x) => poly([[x, FL + 14], [x + 16, FL + 14], [x + 4, FL + 78], [x - 14, FL + 78]], C.cream));
    clip(() => { g.beginPath(); g.rect(BX + 250, FL - 917, W, 917); }, () => { rect(BX + 250, FL - 917, W, 917, "#28407E"); rect(610, FL - 470, 420, 470, "#4E8FC8"); rect(626, FL - 454, 186, 454, "#A9DBFF"); rect(828, FL - 454, 186, 454, "#A9DBFF"); line([[660, FL - 90], [760, FL - 400]], "rgba(255,255,255,.55)", 16); line([[860, FL - 90], [960, FL - 400]], "rgba(255,255,255,.55)", 16); }); rect(BX + 250, FL - 917, 22, 917, "#5B78C8");
    at2(944, FL, () => { line([[-40, 0], [0, -190]], "#8A5526", 11); line([[40, 0], [0, -190]], "#8A5526", 11); rect(-96, -330, 192, 150, C.cream, 12); rect(-96, -330, 192, 46, C.coral, [12, 12, 0, 0]); text("VIEWING", 0, -296, 34, "#FFF"); text("TODAY", 0, -222, 46, C.ink); });
    if (!hitc) { const q = pr(t, LU, LAND - LU, E.in); if (q > 0) ell(CX - 40, FL - 246, 30 + 60 * q, 8 + 8 * q, "rgba(16,8,48,.45)"); }
    at2(CX, FL + 40, () => { // the car, parked, empty, polished
      ell(0, 4, 236, 16, "rgba(20,10,60,.35)"); const roof = (d) => { g.beginPath(); g.moveTo(-150, -150); g.bezierCurveTo(-140, -230, -110, -270, -90, -274); if (d) { g.lineTo(-72, -274); g.lineTo(-56, -214); g.lineTo(-8, -210); g.lineTo(14, -274); } g.lineTo(44, -274); g.bezierCurveTo(90, -270, 124, -190, 136, -150); g.closePath(); };
      roof(dent); fill("#C9283F"); clip(() => roof(dent), () => { rect(-136, -250, 118, 104, "#BDE8FF", 14); rect(-2, -250, 128, 104, "#BDE8FF", 14); line([[-110, -160], [-70, -240]], "rgba(255,255,255,.7)", 12); if (dent) rect(-160, -290, 320, 72, "#C9283F"); });
      g.beginPath(); g.moveTo(-216, -40); g.bezierCurveTo(-226, -140, -190, -156, -130, -158); g.lineTo(130, -158); g.bezierCurveTo(200, -150, 224, -120, 220, -40); g.closePath(); fill("#C9283F"); g.beginPath(); g.moveTo(-216, -48); g.bezierCurveTo(-222, -138, -188, -152, -130, -152); g.lineTo(110, -152); g.bezierCurveTo(176, -146, 196, -120, 194, -48); g.closePath(); fill("#F0384B"); rect(-224, -56, 448, 24, "#EFE8FF", 12); rect(-6, -140, 6, 84, "#C9283F"); rect(20, -122, 40, 11, C.cream, 5);
      [-128, 128].forEach((q) => { circ(q, -22, 44, C.ink); circ(q, -22, 23, "#CFD6FF"); }); const on = hitc && Math.sin((t - LAND) * TAU * 1.6) > 0; circ(-200, -96, 19, on ? "#FFE98A" : "#FFF6E3"); circ(202, -96, 15, on ? "#FFB52E" : "#8E2340"); if (on) glow(-206, -96, 110, "#FFE98A", 0.7);
      if (!hitc) [[-60, -290, 0], [110, -230, 1.3], [-190, -150, 2.2]].forEach(([a, b, s]) => { const q = Math.max(0, Math.sin(t * 5 + s * 2)); at2(a, b, () => { poly([[0, -30], [7, -7], [30, 0], [7, 7], [0, 30], [-7, 7], [-30, 0], [-7, -7]], "#FFFFFF"); }, { s: q }); });
    }, { sx: 1 + sq * 0.5, sy: 1 - sq, r: wob * 0.0012 });
    if (hitc) { pot(CX - 40, FL - 164, t, { s: 1.12, r: 0.08 + wob * 0.004, joy: t > LAND + 0.55 ? 1 : 0, o: { shock: t < LAND + 0.55 ? 1 : 0 }, m: 1, open: t < LAND + 0.3 ? 0.6 : 0 }); burst(CX - 40, FL - 190, 150, t, LAND, "#FFFBE6", 14); [-1, 1].forEach((q) => [0, 1, 2].forEach((i) => { const u = (t - LAND) / 0.5; if (u < 1) circ(CX - 40 + q * (60 + 150 * u + i * 22), FL - 200 - 120 * u + 260 * u * u + i * 14, 10 * (1 - u), i % 2 ? "#6B3B1C" : "#F0384B"); })); }
    const up = t > LU - 0.08, gx = hitc ? lerp(620, 690, pr(t, LAND, 0.2)) : 620; bird("goose", gx, FL + 40, { t, s: 1.72, f: -1, look: up && !hitc ? [0.1, -1] : hitc ? [0.8, 0] : [0.8, 0.1], shock: up ? 1 : 0, open: hitc ? 0.9 : up ? 0.4 : 0.1, w: up ? (hitc ? -0.6 : 0.6) : 0.05 + 0.25 * Math.sin(t * 16), air: hitc ? 60 * Math.sin(Math.PI * clamp((t - LAND) / 0.4)) : 0 });
    if (!up) at2(524 + 14 * Math.sin(t * 16), FL - 96, () => { poly([[-30, -20], [24, -26], [34, 18], [-20, 26]], C.yel); });
    if (hitc) say("MY CAR!", 730, 560, 64, pr(t, LAND + 0.18, 0.25, E.back), { tx: -1 });
  }
  function earth(t) { // under the street, as wide as the screen
    const y = yOf(20, t) + FL + 86; if (y > H) return; rect(0, y, W, H, "#3B2560"); [[0, "#4A2F70"], [250, "#3B2560"], [560, "#2C1A4E"]].forEach(([d, c], j) => { g.beginPath(); g.moveTo(0, y + d); for (let i = 0; i <= 12; i++) g.lineTo(i * 90, y + d + (j ? 14 * Math.sin(i * 1.3 + j) : 0)); g.lineTo(W, H + 400); g.lineTo(0, H + 400); g.closePath(); fill(c); });
    for (let i = 0; i < 16; i++) ell(60 + 970 * rnd(i), y + 200 + 600 * rnd(i + 31), 14 + 14 * rnd(i + 5), 9 + 6 * rnd(i + 8), "#6A4A92"); const ty = y + 250; rect(-20, ty - 16, W + 40, 292, "#8A7CC4", 40); rect(-20, ty, W + 40, 260, "#1B1147"); rect(0, ty + 232, W, 10, "#8F9AD8");
    const tx = 1500 - mod((t - 26.4) * 560, 2900); at2(tx, ty + 226, () => { rect(-560, -190, 1120, 186, "#D9DEF2", 40); rect(-560, -76, 1120, 30, C.coral); for (let i = 0; i < 7; i++) { rect(-510 + i * 150, -160, 110, 74, "#7FD8FF", 14); const c = [C.navy, C.cream, "#35B7E8"][i % 3]; circ(-455 + i * 150, -100, 26, c); circ(-464 + i * 150, -106, 6, C.ink); poly([[-478 + i * 150, -102], [-504 + i * 150, -94], [-478 + i * 150, -88]], C.yel); } });
    at2(170, y + 640, () => { line([[-60, 0], [60, 0]], C.cream, 16); [-60, 60].forEach((q) => [-10, 10].forEach((k) => circ(q, k, 13, C.cream))); }, { r: 0.4 });
  }

  // ---------- outside: sky, city, the falling pot and its clock ----------
  const yOf = (k, t) => (k - cam(t)) * P;
  const KT = Array.from({ length: 9 }, (_, k) => { let a = 0, b = 9; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; cam(m) < k ? (a = m) : (b = m); } return a; });
  function sky(t) {
    const c = cam(t), q = c / 20, a = mix("#2A66C9", "#7A4CB8", q), b = mix("#6FB4F0", "#F08A78", q), gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, a); gr.addColorStop(1, mix(a, b, 0.75)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 9; i++) { const y = 300 + i * 420 - c * 170 * (0.7 + 0.5 * rnd(i)), x = mod(60 + 300 * rnd(i + 3) + (t / F) * 460, 460) - 80; if (y > -120 && y < H + 100) { [[-46, 8, 30], [0, -8, 42], [46, 10, 28]].forEach(([u, v, r]) => circ(x + u, y + v, r, mix(a, "#FFFFFF", 0.42))); } }
    const base = FL + (20 - c) * 46; for (let i = 0; i < 9; i++) { const h = 260 + 420 * rnd(i + 11), x = -30 + i * 40, w = 58; rect(x, base - h, w, h + 900, mix("#3F3A8C", "#5A3F8E", rnd(i)), 6); for (let j = 0; j < 9; j++) rect(x + 12, base - h + 20 + j * 44, 12, 18, (i + j) % 3 ? "rgba(255,233,168,.55)" : "rgba(255,255,255,.12)"); }
    if (c > 17) { const y = yOf(20, t) + FL; [[60, 1], [250, 0.8], [470, 1.1]].forEach(([x, s], i) => { rect(x - 9, y - 190 * s, 18, 190 * s, "#6B3B1C", 6); [[0, -230, 70], [-44, -180, 50], [44, -186, 52]].forEach(([u, v, r]) => circ(x + u * s, y + v * s, r * s, i % 2 ? "#22A06B" : "#1F8F5C")); }); }
  }
  const IN = 3.12, OUT = w1("vo07", 0) - 0.42;
  function hero(t) {
    const u = t > UP ? t - F : t; let x, y, r, o = {};
    if (u < IN) { if (t > UP && u < -6.15) { x = lerp(352, 300, pr(u, -6.5, 0.3, E.io)); y = RT + 2 - 70 * Math.sin(Math.PI * pr(u, -6.5, 0.35, E.lin)); r = 0; } else [x, y, r] = potAt(u); y += yOf(0, t); if (y > H + 200) return; return pot(x, y, u, { s: 1.12, r, up: u > PUSH ? 1 : 0, joy: u < -0.6 ? 1 : 0, o: { shock: u > -0.6 ? pr(u, -0.6, 0.3) : 0, look: [-0.5, 0.9] }, open: u > PUSH ? 1 : u > 0 ? 0.35 : 0, m: u < -0.6 ? 1 : -1 }); }
    if (t > UP) return; if (t >= LAND) return; if (t > OUT + 0.5) { const q = (LAND - t) / 0.2; if (q < 1.4) pot(CX - 40, FL - 164 - 900 * q, t, { s: 1.12, r: 0.08, up: 1, o: { shock: 1, look: [0, 1] }, open: 1 }); return; }
    const slow = pr(t, w1("vo03", 0) - 0.4, 0.5), en = pr(t, IN, 0.55, E.back), ex = pr(t, OUT, 0.35, E.in), blow = pr(t, w1("vo04", 0), 0.4) * (1 - pr(t, w1("vo04", 3), 0.5)), near = pr(t, w1("vo06", 10), 0.3);
    x = 142 + 9 * Math.sin(t * 1.9) + 6 * Math.sin(t * 31) * (1 - slow); y = lerp(2150, 712, en) + 14 * Math.sin(t * 2.4) - 90 * blow - 1100 * ex; r = lerp(0.5 * Math.sin(t * 5.2), 0.16 * Math.sin(t * 1.3), slow) + 0.5 * blow * Math.sin(t * 7);
    if (slow < 1) [-52, -18, 20, 56].forEach((q, i) => { const l = 150 + 90 * rnd(i + Math.floor(t * 12)); g.save(); g.globalAlpha *= (1 - slow) * 0.75; line([[x + q, y - 150 - 20 * i], [x + q, y - 150 - l]], "#FFFFFF", 8); g.restore(); });
    const wet = t > w1("vo05", 4) && t < w1("vo05", 9), bored = slow * (1 - near) * (1 - blow);
    pot(x, y, t, { s: 1.12, r, mid: 1, up: lerp(1, 0.35, slow), o: { shock: 1 - bored, lid: bored * (wet ? 0 : 0.42), look: near ? [0, 1] : bored ? [0.8, 0.3 * Math.sin(t * 0.9)] : [0.2, 0.9] }, open: 1 - bored, m: bored ? (wet ? 1 : -1) : 1, joy: wet ? 1 : 0 });
    const k = pr(t, IN + 0.35, 0.3, E.back) * (1 - ex); if (k > 0) { const [s, v] = sum((y - 712) / P + cam(t)); at2(x + 4, y + 128, () => { rect(-92, -34, 184, 94, "rgba(16,8,48,.35)", 22); rect(-92, -40, 184, 94, C.ink, 22); text(s.toFixed(1) + " s", 0, 0, 40, C.yel); text(Math.round(v) + " km/h", 0, 38, 32, C.cream); }, { s: k }); }
  }
  // time slows down: even a snail overtakes the pot
  function snail(t) { const a = w1("vo03", 0) + 0.1, q = (t - a) / 3.1; if (q < 0 || q > 1) return; at2(BX - 30, lerp(560, 1000, q), () => { ell(6, 0, 66, 17, "#FFD39A"); [0, 1].forEach((i) => line([[56, -6], [74 + i * 14, -40]], "#FFD39A", 7)); circ(74, -44, 9, "#FFF"); circ(88, -44, 9, "#FFF"); circ(76, -43, 4, C.ink); circ(90, -43, 4, C.ink); circ(-8, -30, 36, "#C4552A"); circ(-8, -30, 24, "#FF9A63"); circ(-8, -30, 11, "#C4552A"); smile(62, -2, 7, 1, 4); }, { r: Math.PI / 2, s: 0.86 * Math.min(1, q * 12, (1 - q) * 12) }); const k = pr(t, a, 0.3, E.back) * (1 - pr(t, a + 2.7, 0.2)); if (k > 0) tag("SLOW-MO", 146, 946, 36, C.mint, C.ink, { s: k, r: -0.05 }); }
  // the speed camera's picture
  function photo(t) { const f = hit(t, FLASH, 0.5); if (t >= FLASH && f > 0.03) { g.save(); g.globalAlpha *= 0.6 * f; rect(0, 0, W, H, "#FFFFFF"); g.restore(); } const k = pr(t, FLASH + 0.12, 0.3, E.back) * (1 - pr(t, w1("vo03", 0) - 0.12, 0.18, E.in)); if (k > 0) at2(690, 748, () => { rect(-168, -184, 336, 400, "rgba(16,8,48,.35)", 10); rect(-168, -196, 336, 400, "#FFFDF6", 10); clip(() => { g.beginPath(); g.rect(-144, -172, 288, 280); }, () => { rect(-144, -172, 288, 280, "#4D7DDB"); for (let i = 0; i < 7; i++) rect(-130 + i * 44, -172, 10, 280, "rgba(255,255,255,.25)"); pot(0, 78, 1.1, { s: 1.35, up: 1, r: -0.12, o: { shock: 1, look: [0.2, 0.2] }, open: 1 }); }); text("TOO FAST!", 0, 168, 52, C.ink); }, { s: k, r: 0.07 }); }
  // ---------- the call to action (senanghomes, as a button) and the titles ----------
  function button(t) {
    const f = at("vo08", 0), n = at("vo08", 1), m = at("vo08", 2), tap = fin("vo08") + 0.04, gone = 1 - pr(t, F - 0.52, 0.2, E.in), k = pr(t, f - 0.05, 0.4, E.back) * gone, p1 = hit(t, tap, 0.35); if (k <= 0) return;
    at2(540, 331, () => { rect(-352, -62, 704, 142, "#8E2340", 44); at2(0, 12 * p1, () => { rect(-352, -74, 704, 138, C.coral, 44); rect(-328, -65, 656, 18, "rgba(255,255,255,.22)", 9); text("Follow senanghomes", 0, 20, 66, "#FFF", { sh: C.coralS }); }); }, { s: 0.88 * k * (1 + 0.04 * hit(t, n, 0.4)) });
    const q = pr(t, m - 0.05, 0.35, E.back) * gone; if (q > 0) at2(540, 426, () => text("for more information like this", 0, 12, 42, C.cream, { sh: C.ink }), { s: q });
  }
  function heads(t) {
    const fit = (s, z) => { g.font = `800 ${z}px Outfit`; return Math.min(z, (z * 800) / g.measureText(s).width); }, one = (a, b, s, size, c, sub, sc, { ss = 50, sa = a } = {}) => { if (b < 90) b -= 0.05; if (t < a - 0.05 || t >= b) return; size = fit(s, size); if (sub) ss = fit(sub, ss); const k = a <= 0 ? 1 : pr(t, a - 0.05, 0.3, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in), u = a <= 0 ? 1 : pr(t, sa - 0.05, 0.3, E.back); at2(512, 322, () => text(s, 0, 28, size, c, { sh: C.ink }), { s: k * o }); if (sub && u > 0) at2(512, 446, () => text(sub, 0, 14, ss, sc, { sh: C.ink }), { s: u * o }); };
    const w = (v, i) => at(v, i) - 0.02, A = C.cream, Y = C.yel, T1 = ["THE CAT DID IT", 116, A, "YOU BROKE THE RULE", Y, { ss: 104 }];
    if (t > F - 0.38) return one(F - 0.33, 99, ...T1);
    one(0, w("vo02", 0) - 0.02, ...T1);
    one(w("vo02", 0), w("vo02", 9) - 0.04, "FROM FLOOR 20", 112, A, "UNDER 4 SECONDS", Y, { ss: 104, sa: w("vo02", 6) }); one(w("vo02", 9), w("vo03", 0) - 0.04, "LANDING SPEED", 104, A, "OVER 100 KM/H", Y, { ss: 104, sa: w("vo02", 11) });
    one(w("vo03", 0), w("vo03", 4) - 0.04, "SO THERE\u2019S", 108, A, "A BY-LAW", Y, { ss: 112, sa: w("vo03", 3) }); one(w("vo03", 4), w("vo03", 13) - 0.04, "NOTHING ON THE EDGE", 100, A, "MAY FALL", Y, { ss: 112, sa: w("vo03", 11) });
    one(w("vo03", 13), w("vo03", 15) - 0.04, "NO PLANT", 112, A); one(w("vo03", 15), w("vo03", 17) - 0.04, "NO LAMP", 112, A); one(w("vo03", 17), w("vo04", 0) - 0.04, "NO GARDEN GNOME", 112, A);
    one(w("vo04", 0), w("vo04", 5) - 0.04, "BLAME THE WIND?", 104, A, "NICE TRY", Y, { ss: 112, sa: w("vo04", 3) }); one(w("vo04", 5), w("vo05", 0) - 0.04, "IT\u2019S YOUR JOB", 108, A, "TO MAKE SURE", Y, { ss: 116, sa: w("vo04", 8) });
    one(w("vo05", 0), w("vo05", 3) - 0.04, "WATERING", 116, A, "COUNTS TOO", Y, { ss: 116, sa: w("vo05", 1) }); one(w("vo05", 3), w("vo05", 8) - 0.04, "DON\u2019T DRIP", 112, A, "ON THE NEIGHBOURS", Y, { ss: 100, sa: w("vo05", 5) }); one(w("vo05", 8), w("vo06", 0) - 0.04, "DON\u2019T RUN A POOL", 104, A, "FOR MOSQUITOES", Y, { ss: 108, sa: w("vo05", 13) });
    one(w("vo06", 0), w("vo06", 7) - 0.04, "PUT THE POTS", 108, A, "ON THE FLOOR", Y, { ss: 112, sa: w("vo06", 4) }); one(w("vo06", 7), w("vo07", 0) - 0.04, "GIVE THE CAT", 108, A, "A BOX", Y, { ss: 114, sa: w("vo06", 11) });
    one(w("vo07", 0), w("vo07", 3) - 0.04, "VIEWING A CONDO?", 104, A); one(w("vo07", 3), UP + 0.1, "LOOK UP", 114, A, "BEFORE YOU PARK", Y, { ss: 108, sa: w("vo07", 5) });
  }
  const NOTES = [
    [0.25, 3.3, ["Strata by-laws 2015, by-law 21(5).", "Strata homes in Peninsular Malaysia."]],
    [3.6, at("vo03", 0) - 0.3, ["Our own sum: a 3 kg pot, 20 floors of 3 m.", "It lands after 3.7 seconds at about 110 km/h."]],
    [at("vo03", 0) + 0.1, at("vo04", 0) - 0.4, ["\u201cAny other solid objects placed, hung or displayed\u201d", "on the edge of your home. By-law 21(5)."]],
    [at("vo04", 0) + 0.1, at("vo05", 0) - 0.4, ["The owner \u201cshall ensure\u201d it, says by-law 21(5).", "The cat and the wind are our own examples."]],
    [at("vo05", 0) + 0.1, at("vo06", 0) - 0.4, ["By-law 21(4): no dripping water or soil, and empty", "the containers often, so mosquitoes can\u2019t breed."]],
    [at("vo06", 0) + 0.1, UP - 0.1, ["Our own tips, not a rule."]],
  ];
  function small(t) { NOTES.forEach(([a, b, ls]) => { if (t < a || t > b + 0.1) return; g.save(); g.globalAlpha *= pr(t, a, 0.25) * (1 - pr(t, b, 0.1)); rect(180, 1174, 720, 20 + ls.length * 32, "rgba(20,10,56,.72)", 16); ls.forEach((s, i) => text(s, 540, 1207 + i * 32, 27, C.cream, { sh: "rgba(10,2,40,.75)", d: 2 })); g.restore(); }); }

  // ---------- order ----------
  const STAGE = { 0: (t) => top(t, t), 9: law, 10: noPlant, 11: noLamp, 12: noGnome, 13: windy, 14: watering, 15: drip, 16: pool, 17: onfloor, 18: boxed, 19: () => {}, 20: ground };
  function scene(t) {
    sky(t); earth(t); const c = cam(t), u = t > UP ? t - F : t; // u runs through the seam: the first floors do not jump when the film loops
    for (let k = Math.max(0, Math.floor(c - 0.2) - 1); k <= Math.min(20, Math.ceil(c) + 2); k++) { const y = yOf(k, t); if (y > H - 80 || y + FL + 90 < 0) continue; at2(0, y, () => { if (k < 20) frame(k); k < 9 ? (k ? jury(k, u) : STAGE[0](u)) : STAGE[k](t); }); }
    cloud(t); dripping(t); snail(t); hero(t); photo(t); heads(t); small(t); button(t);
  }
  // motion blur as long as the camera is fast: more sub-frames, the faster it falls
  const buf = document.createElement("canvas"); buf.width = W; buf.height = H; const bg = buf.getContext("2d");
  function draw(t) {
    const n = Math.round(clamp((Math.abs(cam(t + 1 / 60) - cam(t)) * P) / 4, 1, 24));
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
