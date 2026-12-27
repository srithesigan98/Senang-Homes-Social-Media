// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best.
// KL grows a liar's nose -> the empty road -> the old Nian story -> the monster called Traffic goes home -> a perfect condo, road to roof -> he is back -> 84 hours -> not on a holiday -> three tests -> the liar again, loops.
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
  const keys = (t, ks, e = E.io) => { // [[time, value, move duration]...]
    let v = ks[0][1];
    for (let i = 1; i < ks.length; i++) v = lerp(v, ks[i][1], pr(t, ks[i][0], ks[i][2] || 0.5, e));
    return v;
  };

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
  const stars = (n, y0, y1, t, seed = 1) => { for (let i = 0; i < n; i++) { const x = rnd(i + seed) * W, y = lerp(y0, y1, rnd(i * 3 + seed)), r = 1.5 + rnd(i * 7 + seed) * 3.2, a = 0.45 + 0.4 * Math.sin(t * (1 + rnd(i) * 2) + i * 2); g.globalAlpha = clamp(a, 0.1, 1); if (i % 7 === 0) { line([[x - r * 2.4, y], [x + r * 2.4, y]], "#FFF6E3", 2); line([[x, y - r * 2.4], [x, y + r * 2.4]], "#FFF6E3", 2); } else circ(x, y, r, "#FFE9C4"); } g.globalAlpha = 1; };
  const cloud = (x, y, s, c) => at2(x, y, () => { rect(-130, -28, 260, 56, c, 28); circ(-50, -34, 46, c); circ(28, -46, 60, c); circ(84, -20, 34, c); }, { s });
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
  // `inner` is a full 1080x1920 scene that lives inside rect R of `outer`; k 1 = inner fills the frame, 0 = outer at rest
  function nest(outer, inner, R, k, a = 1, r = 6) {
    const s0 = R.w / W, z = Math.exp(Math.log(1 / s0) * k), fx = R.x / (1 - s0), fy = R.y / (1 - s0);
    g.save(); g.translate(fx, fy); g.scale(z, z); g.translate(-fx, -fy); outer();
    if (a > 0) { g.save(); box(R.x, R.y, R.w, H * s0, r * (1 - k)); g.clip(); g.translate(R.x, R.y); g.scale(s0, s0); g.globalAlpha = a; inner(); g.restore(); }
    g.restore();
  }

  const confetti = (t, a, x, y, n, { vx = 520, vy = 900, gy = 1700, life = 1.1, seed = 0 } = {}) => {
    const u = t - a; if (u < 0 || u > life) return; const cs = [C.yel, C.coral, C.mint, C.cream, "#7FD8FF"];
    for (let i = 0; i < n; i++) { const p = rnd(i + seed) * 2 - 1, q = 0.5 + rnd(i * 5 + seed) * 0.65; at2(x + p * vx * u, y - vy * q * u + 0.5 * gy * u * u, () => rect(-9, -6, 18, 12, cs[i % 5], 3), { r: u * (6 + rnd(i) * 8) + i, a: clamp((life - u) * 4), sy: Math.cos(u * 9 + i) }); }
  };
  const mix = (a, b, k) => "#" + [1, 3, 5].map((i) => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), clamp(k))).toString(16).padStart(2, "0")).join("");
  const tree = (x, y, s, c = "#2FA36F", d = "#1F7F58") => at2(x, y, () => { rect(-5, -26, 10, 28, "#7A3B12", 3); circ(0, -48, 28, d); circ(-6, -54, 23, c); circ(-13, -62, 8, "#5CD39A"); }, { s });
  const inside = (t, [a, d]) => t >= a && t < a + d;
  const blink = (t, s) => { const c = (t + s) % 2.9; return c > 0 && c < 0.14 ? Math.sin((c / 0.14) * Math.PI) : 0; };
  const mod = (a, n) => ((a % n) + n) % n;
  const DEG = Math.PI / 180;

  function face(o) { // r = 100 units, looks at the crown by itself
    const b = { look: [0, 0], shock: 0, lid: 0, blink: 0, ...o }, op = o.open || 0, m = o.mood || 0;
    [-1, 1].forEach((s) => eye(s * 27 + (o.gap || 0) * s, -14, 17, b, o.skin)); if (o.gap) return;
    [-1, 1].forEach((s) => ell(s * 50, 12, 12, 8, "rgba(255,90,110,.35)")); g.strokeStyle = C.ink; g.lineCap = "round"; g.lineWidth = 5.5;
    if (op > 0.05) { ell(0, 24, 11, 11 * (0.45 + op * 0.75), C.ink); ell(0, 24 + 6 * op, 7, 5 * op, C.coral); } else { g.beginPath(); g.moveTo(-15, 20 - m * 4); g.quadraticCurveTo(0, 20 + m * 13, 15, 20 - m * 4); g.stroke(); }
  }
  // a block of flats with a face. o.k = palette, o.look and so on go to the face
  const PAL = { cream: ["#FFF1D6", "#EFD3AE", "#FFFDF4", C.coral, C.coralS], mint: ["#8CEBCB", "#4FC9A2", "#D6FFF0", C.coral, C.coralS] };
  function flats(x, y, w, h, o = {}) {
    const [m, s, l, a, as] = PAL[o.k || "cream"], u = w / 250;
    ell(x, y + 3, w * 0.62, 12, "rgba(20,10,60,.25)"); at2(x, y, () => {
      rect(-w * 0.2, -h - 34 * u, w * 0.4, 40 * u, s, 8 * u); rect(-w * 0.2, -h - 34 * u, w * 0.3, 40 * u, m, 8 * u);
      rect(-w / 2, -h, w, h, m, 14 * u); clip(() => box(-w / 2, -h, w, h, 14 * u), () => { rect(w / 2 - 44 * u, -h, 44 * u, h, s); rect(-w / 2, -h, w, 12 * u, l); rect(-w / 2, -h, 12 * u, h, l); });
      const f0 = -h + 156 * u; for (let r = 0; f0 + r * 74 * u < -70 * u; r++) [-1, 0, 1].forEach((c) => { const wx = c * 74 * u - 24 * u, wy = f0 + r * 74 * u; if (r && !c) return; rect(wx, wy, 48 * u, 42 * u, C.navy, 5 * u); rect(wx + 4 * u, wy + 4 * u, 40 * u, 34 * u, (c + r) % 2 ? "#7FD8FF" : C.yelL, 3 * u); rect(wx - 5 * u, wy + 40 * u, 58 * u, 8 * u, a, 3 * u); });
      rect(-30 * u, -84 * u, 60 * u, 84 * u, "#7A3B12", 8 * u); rect(-24 * u, -78 * u, 48 * u, 78 * u, "#A9572A", 6 * u); circ(14 * u, -38 * u, 4 * u, C.yel); poly([[-46 * u, -88 * u], [46 * u, -88 * u], [36 * u, -108 * u], [-36 * u, -108 * u]], a); rect(-46 * u, -90 * u, 92 * u, 9 * u, as, 3);
      at2(0, -h + 84 * u, () => face({ skin: s, ...o }), { s: u * 1.0 });
    }, { sx: 1 + (o.sq || 0) * 0.6, sy: 1 - (o.sq || 0), r: o.r || 0 });
  }
  const hat = (x, y, s, f, t, air = 0) => at2(x, y - air, () => at2(2, -168, () => { rect(-50, -8, 96, 13, C.yelS, 6); g.beginPath(); g.arc(-4, -4, 38, Math.PI, 0); g.closePath(); fill(C.yel); g.beginPath(); g.arc(-4, -4, 38, -Math.PI / 2.6, 0); g.lineTo(8, -4); g.closePath(); fill(C.yelS); rect(-11, -46, 14, 40, C.yelL, 6); }, { r: -0.2 }), { sx: s * f * (1 + Math.sin(t * 2.6 + 6.5) * 0.012 * 0.7), sy: s * (1 - Math.sin(t * 2.6 + 6.5) * 0.012) });
  // ---------- cues ----------
  const GY = 1040, F = Q.film, w = (v, i) => at(v, i);
  const CNY = w("vo02", 1), EMPTY = w("vo02", 8), OLD = w("vo03", 0), MON = w("vo03", 5), EVERY = w("vo03", 7), KLM = w("vo04", 0), LEAVES = w("vo04", 4), NAME = w("vo04", 5), TRAF = w("vo04", 8);
  const PERF = w("vo05", 0), TOWN = w("vo05", 6), LIFT = w("vo05", 10), MINE1 = w("vo05", 12), POOL = w("vo05", 14), MINE2 = w("vo05", 16), THEN = w("vo06", 0), ENDS = w("vo06", 3), HOME = w("vo06", 6), Y25 = w("vo07", 0), H84 = w("vo07", 6), DAYS = w("vo07", 11);
  const NEVER = w("vo08", 0), HOL = w("vo08", 7), WEEK = w("vo08", 12), SIX = w("vo08", 14), DRIVE = w("vo09", 0), WAIT = w("vo09", 2), PARK = w("vo09", 6), STILL = w("vo09", 8), LOVE = w("vo09", 10), FOL = w("vo10", 0);
  const Z = { low: [CNY - 0.35, 0.8], old: [OLD - 0.42, 0.5], day: [KLM - 0.4, 0.5], condo: [PERF - 0.5, 0.55], up: [LIFT + 0.45, 1.15], jam: [Y25 - 0.5, 0.5], heart: [NEVER - 0.45, 0.5], wk: [WEEK - 0.62, 0.45], three: [DRIVE - 0.45, 0.45], home: [FOL - 0.5, 0.5] };
  const push = (a, b, k, dx, dy) => { g.save(); g.translate(-W * dx * k, -H * dy * k); a(); g.restore(); g.save(); g.translate(W * dx * (1 - k), H * dy * (1 - k)); b(); g.restore(); };
  const big = (s, x, y, size, c) => { g.font = `800 ${size}px Outfit`; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.lineJoin = "round"; g.lineWidth = Math.max(10, size * 0.15); g.strokeStyle = C.ink; g.strokeText(s, x, y); g.strokeText(s, x, y + size * 0.05); g.fillStyle = c; g.fillText(s, x, y); };
  const ground = (y, c, l) => { rect(-40, y, W + 80, 1100, c); rect(-40, y, W + 80, 12, l); };
  const heart = (x, y, s, c, r = 0) => at2(x, y, () => { g.beginPath(); g.moveTo(0, 34); g.bezierCurveTo(-60, -8, -40, -52, 0, -22); g.bezierCurveTo(40, -52, 60, -8, 0, 34); fill(c); ell(-18, -20, 9, 6, "rgba(255,255,255,.55)", -0.6); }, { s, r });
  const lantern = (x, y, s, t, i) => at2(x, y, () => { line([[0, -60], [0, -34]], C.yelS, 4); ell(0, 0, 44, 36, C.coralS); ell(0, 0, 28, 36, C.coral); ell(0, 0, 9, 36, C.coralL); rect(-20, -42, 40, 10, C.yel, 3); rect(-20, 32, 40, 10, C.yel, 3); [-10, 0, 10].forEach((q) => line([[q, 42], [q + Math.sin(t * 2 + i) * 4, 72]], C.yelS, 4)); }, { s, r: Math.sin(t * 1.4 + i * 1.7) * 0.09 });
  const garland = (y, t, sag = 60) => { g.beginPath(); g.moveTo(-20, y); g.quadraticCurveTo(540, y + sag * 2, 1100, y); g.lineWidth = 5; g.strokeStyle = C.yelS; g.stroke(); for (let i = 0; i < 6; i++) { const q = (i + 0.5) / 6, x = q * W; lantern(x, y + 4 * sag * q * (1 - q) + 58, 0.92, t, i); } };
  const sky = (c, hs, y = 780) => { g.fillStyle = c; g.fillRect(-60, -60, W + 120, H + 120); halo(540, y, [1150, 900, 690, 500], hs); };
  const RED = ["#FF7363", "#FF876B", "#FFA077", "#FFBD88"], BLUE = ["#4AA6EC", "#5FB6F2", "#7BC8F7", "#9BDAFB"], DUSK = ["#5A2A72", "#7A3478", "#A5437A", "#D65C74"], NIGHT = ["#241467", "#2C1A78", "#362289", "#422C9B"];
  const skyline = (y, m, s, lit, seed = 1, n = 9) => { for (let i = 0; i < n; i++) { const ww = 92 + rnd(i + seed) * 60, h = 110 + rnd(i * 3 + seed) * 210, x = (i + 0.5) * (W / n); rect(x - ww / 2, y - h, ww, h + 20, m, 8); rect(x + ww / 2 - ww * 0.24, y - h, ww * 0.24, h + 20, s, 8); for (let r = 0; r < Math.floor((h - 50) / 40); r++) for (let c = 0; c < 3; c++) if (rnd(i * 31 + r * 7 + c + seed) > 0.45) rect(x - ww * 0.36 + c * ww * 0.22, y - h + 34 + r * 40, ww * 0.13, 20, lit, 2); } };

  // ---------- KL, a pair of towers that tells lies ----------
  function klTowers(x, y, s, o = {}) {
    const t = o.t || 0, b = { look: [0.6, 0], shock: 0, lid: 0, blink: blink(t, 0.8), ...o }; ell(x, y + 4, 170 * s, 14 * s, "rgba(20,10,60,.25)");
    at2(x, y, () => {
      [-78, 78].forEach((q) => { poly([[q - 52, 0], [q - 52, -300], [q - 38, -356], [q - 20, -400], [q - 6, -470], [q, -520], [q + 6, -470], [q + 20, -400], [q + 38, -356], [q + 52, -300], [q + 52, 0]], "#DCE3FF"); poly([[q + 14, 0], [q + 14, -420], [q + 20, -400], [q + 38, -356], [q + 52, -300], [q + 52, 0]], "#AEB9EE"); for (let i = 0; i < 12; i++) rect(q - 47, -176 + i * 15 - (i > 7 ? 160 : 0), 94, 6, "#8E9BDD"); rect(q - 40, -352, 80, 8, "#8E9BDD"); rect(q - 22, -402, 44, 7, "#8E9BDD"); circ(q, -524, 7, C.yel); });
      rect(-70, -226, 140, 50, "#C3CCF7", 12); rect(-70, -190, 140, 14, "#8E9BDD", 6); g.beginPath(); if (b.open) { g.ellipse(0, -204, 20, 15 * b.open, 0, 0, TAU); g.fillStyle = C.ink; g.fill(); } else { g.moveTo(-34, -210); g.quadraticCurveTo(0, -210 + 22 * (o.mood ?? 1), 34, -210); g.lineWidth = 7; g.lineCap = "round"; g.strokeStyle = C.ink; g.stroke(); }
      [-1, 1].forEach((q) => { eye(q * 66, -286, 27, b, "#AEB9EE"); ell(q * 78, -240, 15, 9, "rgba(255,90,110,.45)"); if (b.brow) line([[q * 40, -334 - (q > 0 ? 12 : 0)], [q * 92, -330 - (q > 0 ? 14 : -4)]], C.ink, 8); });
      const L = o.nose || 0; if (L > 0) { rect(-14, -262, L + 14, 34, "#C98544", 17); rect(-6, -258, L, 9, "#E8AE6C", 5); for (let q = 60; q < L; q += 74) line([[q, -250], [q, -238]], "#9A5F28", 4); const lf = (q, d, k) => k > 0 && at2(q, d > 0 ? -230 : -260, () => { ell(24, 0, 26, 12, G2); ell(20, -2, 17, 6, "#8BE07A"); }, { r: d * 0.9, s: k }); lf(L * 0.45, -1, clamp((L - 260) / 120)); lf(L * 0.72, 1, clamp((L - 380) / 120)); }
      if (o.bow !== false) at2(0, -160, () => { poly([[0, 0], [-46, -26], [-46, 26]], C.coral); poly([[0, 0], [46, -26], [46, 26]], C.coral); circ(0, 0, 15, C.yel); }, {});
    }, { sx: s * (1 + (o.sq || 0) * 0.5), sy: s * (1 - (o.sq || 0)), r: o.r || 0 });
  }
  const G2 = "#46C97F";
  const palm = (x, y, s, t) => at2(x, y, () => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(14, -90, 0, -170); g.lineWidth = 15; g.lineCap = "round"; g.strokeStyle = "#A9672F"; g.stroke(); for (let i = 0; i < 6; i++) at2(0, -170, () => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(46, -34, 92, 14); g.quadraticCurveTo(44, -8, 0, 0); fill(i % 2 ? "#2FA36F" : "#46C97F"); }, { r: -Math.PI + i * 0.63 + Math.sin(t * 1.5 + x) * 0.04 }); }, { s });

  // ---------- cars, and the monster made of them ----------
  const CARC = [[C.coral, C.coralS], [C.yel, C.yelS], [C.mint, C.mintS], ["#7FA8FF", "#4F78DB"], ["#FFF6E3", "#E3CFAE"], ["#FF9BD0", "#E06CAB"]];
  function car(x, y, o = {}) {
    const { i = 0, f = 1, s = 1, t = 0, who, brake = 0 } = o, [c, cs] = CARC[mod(i, 6)]; at2(x, y, () => {
      ell(0, 2, 100, 9, "rgba(20,10,60,.3)"); g.beginPath(); g.moveTo(-62, -48); g.quadraticCurveTo(-52, -104, -12, -104); g.lineTo(26, -104); g.quadraticCurveTo(52, -102, 66, -48); g.closePath(); fill(cs);
      clip(() => { g.beginPath(); g.moveTo(-49, -50); g.quadraticCurveTo(-42, -94, -10, -94); g.lineTo(24, -94); g.quadraticCurveTo(43, -92, 54, -50); g.closePath(); }, () => { rect(-70, -110, 150, 70, "#BFEFFF"); if (who) bird(who, -6, 4, { t, s: 0.52, legs: false, look: [0.7, 0], ...(o.b || {}) }); });
      if (!who) rect(-3, -98, 8, 52, cs); rect(-100, -54, 200, 38, c, 17); rect(-100, -30, 200, 14, cs, 7); [-56, 56].forEach((q) => { circ(q, -16, 21, C.ink); circ(q, -16, 9, "#CFC9EE"); }); circ(94, -40, 8, C.yelL); rect(-103, -46, 11, 15, brake ? "#FF2D46" : "#C22742", 4); if (brake) glow(-100, -38, 46, "#FF2D46", 0.6 * brake);
    }, { sx: s * f, sy: s });
  }
  function traffic(x, y, o = {}) { // head at x, looks along f; the tail is n cars long
    const { t = 0, n = 6, s = 1, f = 1, run = 1, open = 0.3, look = [0.6, 0], shut = 0 } = o; at2(x, y, () => {
      for (let i = n; i > 0; i--) { const wv = Math.sin(t * 5 * run - i * 0.95); car(-86 - i * 176, -10 - 34 * (0.5 + 0.5 * wv) * run, { i, t, s: 1.02, brake: i === n ? 1 : 0.6 * (1 - run) }); circ(-i * 176 + 3, -56 - 20 * run, 11, "#5B5590"); }
      const bob = -12 - 14 * Math.abs(Math.sin(t * 5)) * run; for (let i = 0; i < 9; i++) circ(-70 + Math.cos(i * 0.7 + 1.1) * 96, bob - 128 + Math.sin(i * 0.7 + 1.1) * 122, 42 + (i % 3) * 7, i % 2 ? "#A79FD6" : "#C3BDE8"); // a mane of exhaust
      at2(0, bob, () => {
        rect(-116, -226, 232, 206, C.coralS, 60); rect(-120, -236, 232, 206, C.coral, 60); rect(-92, -222, 170, 26, C.coralL, 13);
        const J = 26 + 52 * open; rect(-104, -88, 224, J + 26, "#7A1330", 24); for (let i = 0; i < 6; i++) { poly([[-90 + i * 34, -88], [-62 + i * 34, -88], [-76 + i * 34, -62]], "#FFFDF6"); poly([[-90 + i * 34, -62 + J], [-62 + i * 34, -62 + J], [-76 + i * 34, -84 + J]], "#FFFDF6"); } rect(-112, -66 + J, 240, 26, "#C9CDE8", 13); rect(-26, -62 + J, 68, 20, C.yel, 4); at2(8, -46 + J, () => text("JAM 1", 0, 0, 17, C.ink), { sx: f, sy: 1 });
        [-46, 58].forEach((q) => { circ(q, -148, 45, "#FFF1B8"); eye(q, -148, 36, { look, shock: o.shock || 0, lid: shut, blink: blink(t, 0.3) }, C.coral); }); if (!shut) [-1, 1].forEach((q) => line([[6 + q * 26, -190], [6 + q * 92, -210 - (o.angry ? 16 : -10)]], C.ink, 11));
        [-70, 74].forEach((q, i) => at2(q, -226, () => { poly([[-10, 0], [10, 0], [30, -54], [-30, -54]], C.yel); ell(0, -54, 32, 11, C.yelS); }, { r: (i ? 1 : -1) * 0.42 })); // horns, the kind you honk
        [-64, 70].forEach((q) => { circ(q, -8, 30, C.ink); circ(q, -8, 13, "#CFC9EE"); });
        if (o.bag) { rect(-86, -304, 172, 74, "#8A4F24", 12); rect(-86, -304, 172, 14, "#B06A34", 7); [-50, 40].forEach((q) => rect(q, -304, 12, 74, C.yel)); [[-34, -318], [2, -322], [38, -318], [-14, -350], [22, -350]].forEach(([a, b]) => { circ(a, b, 21, C.bill); circ(a - 6, b - 7, 6, "#FFD08A"); ell(a + 3, b - 21, 9, 4, G2, -0.5); }); }
        if (o.tag) at2(8, 2, () => { rect(-118, -34, 236, 96, "#FFF6E3", 14); rect(-118, -34, 236, 34, C.navy, 12); text("MY NAME IS", 0, -10, 22, "#FFF"); text("TRAFFIC", 0, 48, 48, C.ink); }, { s: o.tag, r: -0.05 });
      });
    }, { sx: s * f, sy: s });
  }

  // ---------- 1: the empty road and the liar ----------
  function road(y0) { // a highway that runs to the city, vanishing at y0
    poly([[430, y0], [650, y0], [1500, H + 200], [-420, H + 200]], "#6D679E"); poly([[430, y0], [446, y0], [-280, H + 200], [-420, H + 200]], "#FFF6E3"); poly([[634, y0], [650, y0], [1500, H + 200], [1360, H + 200]], "#FFF6E3");
    [-1, 1].forEach((q) => { for (let i = 0; i < 9; i++) { const d = (z) => 1 / (1 + z * 0.62), z0 = i * 1.0, z1 = i + 0.5, Y = (z) => y0 + (H + 200 - y0) * d(z), X = (z, e) => 540 + (q * 285 + e) * d(z) * 1.05; poly([[X(z0, -13), Y(z0)], [X(z0, 13), Y(z0)], [X(z1, 13), Y(z1)], [X(z1, -13), Y(z1)]], "#FFF6E3"); } });
  }
  const noseAt = (t) => keys(t, [[0, 120], [w("vo01", 2) - 0.02, 540, 0.35], [w("vo01", 5) - 0.02, 660, 0.3]], E.spring);
  function lazyGoose(x, y, t, o = {}) { at2(x, y, () => { poly([[-190, 12], [150, 12], [200, 62], [-160, 62]], C.coral); poly([[-150, 12], [-96, 12], [-58, 62], [-114, 62]], "#FFF6E3"); poly([[-10, 12], [44, 12], [86, 62], [30, 62]], "#FFF6E3"); }); bird("goose", x + 128, y - 18, { t, s: 1.12, rot: -1.42, air: 0.01, look: [0.2, -0.4], lid: 0.95, w: 2.5 + Math.sin(t * 1.6) * 0.1 }); at2(x + 128, y - 18, () => at2(0, 0, () => { circ(36, -190, 17, C.ink); circ(40, -196, 5, "#8E9BDD"); line([[36, -190], [6, -188]], C.ink, 6); }, { r: -1.42, s: 1.12 })); at2(x + 214, y + 40, () => { ell(0, 0, 34, 30, "#8A4F24"); ell(0, -16, 30, 12, "#FFFDF6"); line([[6, -16], [22, -64]], C.coral, 6); poly([[-8, -20], [-34, -48], [-2, -46]], C.yel); }); [0, 1, 2].forEach((i) => { const q = mod(t * 0.45 + i / 3, 1); at2(x - 96 - q * 40, y - 60 - q * 110, () => big("z", 0, 0, 34 + q * 26, C.cream), { a: Math.sin(q * Math.PI) }); }); }
  function liar(t) {
    const k = pr(t, ...Z.low, E.io), z = lerp(1, 1.42, k), fx = lerp(540, 700, k), fy = lerp(960, 1140, k), sy = lerp(960, 760, k), n = noseAt(t), tn = 300 + 0 * n;
    g.save(); g.translate(540, sy); g.scale(z, z); g.translate(-fx, -fy); sky("#FF6257", RED); garland(150, t); skyline(GY - 8, "#F0605A", "#D94C53", "#FF9A80", 4, 10); ground(GY - 14, "#7BD389", "#A8EBA6"); road(GY - 14); [[150, 1100, 0.7], [930, 1100, 0.7], [40, 1290, 1.05], [1050, 1290, 1.05]].forEach(([x, y, s]) => palm(x, y, s, t));
    klTowers(tn, GY + 10, 1.0, { t, nose: n, look: [k > 0.4 ? 0.8 : -0.1, k > 0.4 ? 0.8 : 0.15], brow: 1, sq: 0.05 * hit(t, w("vo01", 2), 0.4), mood: 1 });
    const tip = tn + n, gy = GY + 10 - 262; bird("hornbill", tip - 40, gy, { t, s: 0.8, f: -1, look: [0.9, 0.2], shock: 0.8 * hit(t, w("vo01", 2), 1), w: 1.9 - 2.2 * hit(t, w("vo01", 2), 0.8), air: 60 * Math.sin(pr(t, w("vo01", 2), 0.4, E.lin) * Math.PI) });
    if (t > w("vo01", 5) - 0.2 || t < 0) bird("king", tn + 330, gy - 130 * (1 - pr(t < 0 ? 9 : t, w("vo01", 5) - 0.2, 0.35)), { t, s: 0.72, look: [0.7, 0], w: t < w("vo01", 5) + 0.15 && t > 0 ? -0.5 + Math.sin(t * 30) : 1.9 });
    lazyGoose(740, 1330, t); // a tumbling ball of old red packets, because nothing else moves here
    const q = pr(t, CNY + 0.1, 2.2, E.lin); if (q > 0 && q < 1) at2(lerp(330, 1200, q), 1220 - 46 * Math.abs(Math.sin(q * 13)), () => { for (let i = 0; i < 7; i++) at2(Math.cos(i * 0.9) * 22, Math.sin(i * 0.9) * 22, () => { rect(-17, -24, 34, 48, i % 2 ? C.coral : C.coralS, 5); circ(0, -4, 7, C.yel); }, { r: i * 0.9 }); }, { r: q * 16 });
    g.restore();
  }

  // ---------- 2: the old story ----------
  function nian(x, y, s, o = {}) { const t = o.t || 0; at2(x, y, () => {
      for (let i = 0; i < 15; i++) { const a = -Math.PI * 1.12 + (i / 14) * Math.PI * 1.24; circ(Math.cos(a) * 176, -150 + Math.sin(a) * 158, 58, i % 2 ? "#F2A01E" : C.yel); circ(Math.cos(a) * 176 - 12, -162 + Math.sin(a) * 158, 26, i % 2 ? "#FFC93C" : C.yelL); }
      rect(-168, -290, 336, 300, "#1F8F9C", 120); rect(-172, -298, 336, 296, "#2BB3BE", 120); poly([[-28, -286], [28, -286], [8, -412]], "#FFF6E3"); poly([[6, -286], [28, -286], [8, -412]], "#E3CFAE"); [-1, 1].forEach((q) => { poly([[q * 118, -256], [q * 196, -318], [q * 166, -206]], "#1F8F9C"); circ(q * 74, -176, 62, "#FFF1B8"); eye(q * 74, -176, 48, { look: o.look || [-0.4, 0.5], shock: o.shock || 0, lid: 0, blink: blink(t, 1) }, "#2BB3BE"); line([[q * 24, -238], [q * 122, -262]], C.coral, 22); });
      ell(0, -116, 42, 26, C.coral); const J = 30 + 60 * (o.open || 0); rect(-116, -84, 232, J, "#7A1330", 26); for (let i = 0; i < 6; i++) poly([[-104 + i * 36, -84], [-74 + i * 36, -84], [-89 + i * 36, -52]], "#FFFDF6"); rect(-60, -62 + J * 0.6, 120, J * 0.3, C.coralL, 12);
    }, { s, r: o.r || 0 }); }
  function hut(x, y, s, t, who, scared) { at2(x, y, () => { rect(-130, -176, 260, 178, "#B0473F"); rect(70, -176, 60, 178, "#8E3338"); poly([[-176, -168], [176, -168], [128, -262], [-128, -262]], "#3A2A6B"); g.beginPath(); g.moveTo(-190, -160); g.quadraticCurveTo(-150, -170, -128, -262); g.lineTo(128, -262); g.quadraticCurveTo(150, -170, 190, -160); g.closePath(); fill("#4B3888"); rect(-136, -272, 272, 18, "#6A55B0", 9); rect(-52, -124, 104, 126, "#FFC93C", 8); clip(() => box(-44, -116, 88, 118, 6), () => { rect(-50, -120, 100, 130, "#FFE08A"); bird(who, -4, 12 + 60 * scared, { t, s: 0.6, legs: false, shock: scared, look: [0.4, -0.9] }); }); rect(-60, 0 - 2, 120, 8, "#6B2229"); }, { s }); lantern(x - 92 * s, y - 118 * s, 0.6 * s, t, x); lantern(x + 92 * s, y - 118 * s, 0.6 * s, t, x + 1); }
  function story(t) {
    const up = pr(t, MON - 0.12, 0.5, E.back), boom = hit(t, w("vo03", 8), 1.2); g.save(); if (up > 0 && up < 1) g.translate(Math.sin(t * 60) * 7 * (1 - up), 0); sky("#1D0F57", NIGHT); stars(46, 30, 760, t, 5); circ(900, 560, 62, C.yelL); circ(926, 546, 54, "#2C1A78");
    [[260, 930, 330], [820, 950, 360]].forEach(([x, y, r]) => ell(x, y, r, 170, "#2F2180")); nian(560 + Math.sin(t * 2.2) * 14, GY + 30 + 420 * (1 - up), 1.36, { t, open: 0.3 + 0.7 * pr(t, EVERY, 0.25) * (1 - boom * 0.5), look: [Math.sin(t * 3) * 0.5, 0.8], shock: boom, r: Math.sin(t * 2.2) * 0.04 });
    ground(GY - 16, "#3B2A7C", "#5A46A8"); hut(196, GY + 16, 1.02, t, "goose", up); hut(890, GY + 16, 1.02, t, "king", up);
    // firecrackers across the bottom, set off by the word New
    for (let r = 0; r < 2; r++) { const y0 = 1400 + r * 250; g.beginPath(); g.moveTo(-20, y0); g.quadraticCurveTo(540, y0 + 130, 1100, y0); g.lineWidth = 7; g.strokeStyle = C.yelS; g.stroke(); for (let i = 0; i < 22; i++) { const q = (i + 0.5) / 22, x = q * W, y = y0 + 260 * q * (1 - q), a = w("vo03", 8) + i * 0.028 + r * 0.1, on = t > a; if (!on) at2(x, y + 26, () => { rect(-9, -28, 18, 56, C.coral, 6); rect(-9, -28, 18, 9, C.yel, 4); }, { r: Math.sin(i * 2.1) * 0.35 }); else { const u = t - a; if (u < 0.5) { for (let e = 0; e < 8; e++) { const an = e * 0.785 + i; line([[x + Math.cos(an) * 60 * E.out(u * 2), y + 26 + Math.sin(an) * 60 * E.out(u * 2)], [x + Math.cos(an) * 90 * E.out(u * 2), y + 26 + Math.sin(an) * 90 * E.out(u * 2)]], e % 2 ? C.yel : C.coralL, 7 * (1 - u * 2)); } circ(x, y + 26, 34 * (1 - u * 2), "#FFF6E3"); } } } }
    g.restore();
  }

  // ---------- 3: the other way round ----------
  function leaving(t) {
    const go = pr(t, LEAVES + 0.05, 0.5, E.io), x = 640 + 30 * Math.sin(t * 1.3) + 620 * pr(t, Z.condo[0] - 0.35, 0.8, E.in); sky("#3492E3", BLUE); [[180, 560, 0.7], [860, 620, 0.55]].forEach(([a, b, s], i) => cloud(a + t * (6 + i * 4), b, s, "rgba(255,255,255,.9)")); skyline(GY - 6, "#8ED2F8", "#79C3EE", "#D3F1FF", 9, 10);
    klTowers(170, GY, 0.86, { t, look: [0.9, 0.2], nose: 0, bow: false, mood: 1 }); const wv = Math.sin(t * 9) * 0.3; at2(262, GY - 210, () => { line([[0, 0], [66, -60]], "#AEB9EE", 20); rect(50, -118, 54, 62, "#FFF6E3", 6); }, { r: wv * (t > LEAVES ? 1 : 0.2) });
    ground(GY - 8, "#6D679E", "#C6C2E3"); for (let q = mod(-t * 260 * go, 300) - 300; q < W + 100; q += 300) { rect(q, 1330, 170, 16, "#FFF6E3", 8); rect(q + 90, 1580, 210, 20, "#FFF6E3", 10); } rect(-40, 1800, W + 80, 26, "#FFF6E3");
    at2(902, GY - 8, () => { [-112, 112].forEach((q) => rect(q - 8, -430, 16, 430, "#7D77B0")); rect(-150, -470, 300, 130, "#16805A", 14); box(-142, -462, 284, 114, 10); g.lineWidth = 5; g.strokeStyle = "#FFF6E3"; g.stroke(); text("KAMPUNG", 0, -418, 44, "#FFF"); line([[-50, -382], [44, -382]], "#FFF", 9); line([[20, -402], [46, -382], [20, -362]], "#FFF", 9); }, { s: pr(t, KLM + 0.1, 0.4, E.back) });
    traffic(x, GY + 26, { t, n: 5, s: 1.12, f: 1, run: 1, open: 0.12 + 0.2 * Math.abs(Math.sin(t * 7)) * (t > NAME ? 1 : 0), look: t > LEAVES ? [0.8, 0] : [-0.5, 0], bag: 1, tag: pr(t, TRAF - 0.05, 0.35, E.back) }); confetti(t, TRAF, x, 760, 24, { seed: 3 });
  }

  // ---------- 4: the perfect condo, from the road to the roof pool ----------
  const RH = 1500, SH = 210;
  function condo(t) {
    const cam = keys(t, [[0, 0], [Z.up[0], RH - 0, Z.up[1]]], E.io), late = pr(t, ENDS, 0.7), boss = pr(t, HOME - 0.55, 0.7, E.back);
    const cm = (i) => mix(["#3492E3", ...BLUE][i], ["#40205F", ...DUSK][i], late); sky(cm(0), [1, 2, 3, 4].map(cm), 780); g.save(); g.translate(boss > 0 && boss < 1 ? Math.sin(t * 55) * 9 : 0, cam);
    skyline(GY - 6, mix("#8ED2F8", "#5F3B86", late), mix("#79C3EE", "#4E2F74", late), "#D3F1FF", 12, 10); if (boss > 0) traffic(790, GY - RH - 150 + 420 * (1 - boss), { t, n: 0, s: 1.72, f: -1, run: 0.2, open: 0.8, look: [0.8, 0.5], angry: 1 });
    ground(GY - 8, "#7BD389", "#A8EBA6"); rect(-40, 1230, W + 80, 700, "#6D679E"); rect(-40, 1230, W + 80, 14, "#FFF6E3"); [1420, 1640].forEach((y, k) => { for (let x = -60; x < W; x += 300) rect(x + k * 90, y, 170, 16 + k * 4, "#FFF6E3", 9); }); [[90, 1205, 0.8], [960, 1205, 0.8], [1040, 1190, 0.6]].forEach(([x, y, s]) => tree(x, y, 1.5 * s)); const tw = mod(t * 0.35, 1); at2(lerp(-80, 1160, tw), 1540 - 40 * Math.abs(Math.sin(tw * 16)), () => { for (let i = 0; i < 7; i++) at2(Math.cos(i * 0.9) * 26, Math.sin(i * 0.9) * 26, () => { rect(-20, -28, 40, 56, i % 2 ? C.coral : C.coralS, 6); circ(0, -4, 8, C.yel); }, { r: i * 0.9 }); }, { r: tw * 18 });
    if (cam < RH) { klTowers(130, GY, 0.74, { t, look: [0.8, 0], bow: false, nose: 40 }); }
    const bx = 610, bw = 600; ell(bx, GY + 4, 340, 14, "rgba(20,10,60,.2)"); rect(bx - bw / 2, GY - RH, bw, RH, "#FFF1D6", 0); rect(bx + bw / 2 - 90, GY - RH, 90, RH, "#EFD3AE");
    for (let r = 0; r < 12; r++) [-1, 1].forEach((q) => { const y = GY - 170 - r * 118; if (y < GY - RH + 40) return; [0, 1].forEach((c) => { const x = bx + q * (150 + c * 82) - 33; rect(x, y, 66, 62, C.navy, 7); rect(x + 5, y + 5, 56, 52, (r + c) % 3 ? "#7FD8FF" : C.yelL, 5); }); rect(bx + q * 195 - 90, y + 66, 180, 12, C.coral, 5); });
    rect(bx - SH / 2, GY - RH, SH, RH, "#3A2F7D"); for (let y = GY - RH; y < GY; y += 60) rect(bx - SH / 2, y, SH, 4, "#4B3F95"); [-1, 1].forEach((q) => rect(bx + q * 88 - 4, GY - RH, 8, RH, "#6A5FB8"));
    // the car: town to the front door in one breath
    const c1 = pr(t, TOWN - 0.15, 1.1, E.io), cx = lerp(120, 420, c1); if (t < Z.up[0] + 0.7) at2(230, 640, () => { circ(0, 0, 92, C.ink); rect(-14, -112, 28, 26, C.ink, 6); circ(0, 0, 80, "#FFF6E3"); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 70, -Math.PI / 2, -Math.PI / 2 + (TAU / 6) * c1); g.closePath(); fill(C.mint); at2(0, 0, () => rect(-5, -70, 10, 76, C.coral, 5), { r: (TAU / 6) * c1 }); circ(0, 0, 10, C.ink); }, { s: pr(t, TOWN - 0.15, 0.3, E.back) * (1 + 0.1 * hit(t, w("vo05", 8), 0.4)) }); if (t < Z.up[0] + 0.7) { car(cx, GY + 22, { i: 0, t, s: 0.92, who: t < LIFT - 0.3 ? "goose" : null, b: { open: 0.5 } }); if (c1 > 0 && c1 < 1) for (let i = 0; i < 4; i++) line([[cx - 120, GY - 30 - i * 24], [cx - 190 - i * 20, GY - 30 - i * 24]], "rgba(255,255,255,.8)", 7); }
    // the lift, a whole living room for one
    const ly = lerp(GY - 6, GY - RH + 12, pr(t, ...Z.up, E.io)), inL = pr(t, LIFT - 0.3, 0.32, E.back); line([[bx, ly - 250], [bx, GY - RH - 40]], "#8E84D8", 7); rect(bx - 92, ly - 250, 184, 250, C.yel, 14); rect(bx - 82, ly - 238, 164, 228, "#FFF1B8", 10); rect(bx - 82, ly - 24, 164, 16, C.yelS); if (t < POOL - 0.1) { rect(bx - 66, ly - 74, 132, 52, C.mintS, 14); rect(bx - 66, ly - 48, 132, 26, C.mint, 12); if (inL > 0) bird("goose", bx - 6, ly - 44 + 30 * (1 - inL), { t, s: 0.86 * inL, legs: false, look: [0.4, -0.3], lid: 0.45, open: 0.4 * hit(t, MINE1, 0.6), w: 2.2 }); circ(bx + 52, ly - 214, 9, C.coral); }
    // the roof
    const ry = GY - RH; if (cam > 300) {
      rect(bx - 340, ry - 26, 680, 34, "#D8B98E", 8); rect(bx - 340, ry - 26, 680, 10, "#FFFDF4", 5); const wl = ry - 34, wob = (x) => Math.sin(x * 0.02 + t * 3) * (5 + 16 * boss) + (boss > 0 ? Math.sin(x * 0.07 - t * 26) * 7 : 0); rect(bx - 318, ry - 118, 636, 96, "#BFEFFF", 16);
      const j = pr(t, POOL - 0.15, 0.55, E.lin), gx = lerp(bx, bx - 90, j) + (j >= 1 ? Math.sin(t * 0.9) * 40 : 0), gy = j < 1 ? lerp(ry - 40, ry - 96, j) - 340 * 4 * j * (1 - j) * 0.7 : ry - 92 + wob(gx) * 0.8; if (j >= 1) { ell(gx, gy + 8, 104, 32, "#FF9BD0"); ell(gx, gy, 104, 30, "#FFC1E3"); }
      if (j > 0) bird("goose", gx, gy + 14, { t, s: 1.12, legs: false, rot: j < 1 ? -TAU * j : 0, look: boss > 0.1 ? [0.9, -0.7] : [0.5, 0], shock: boss > 0.1 ? 1 : 0, lid: j >= 1 && t < ENDS ? 0.5 : 0, open: boss > 0.1 ? 0.8 : 0.3, w: j < 1 ? -0.6 : 2.2 }); if (j >= 1) { ell(gx, gy + 20, 104, 18, "#FF9BD0"); }
      g.beginPath(); g.moveTo(bx - 318, ry - 24); for (let x = -318; x <= 318; x += 12) g.lineTo(bx + x, ry - 86 + wob(x + bx) * 0.7); g.lineTo(bx + 318, ry - 24); g.closePath(); g.save(); g.globalAlpha = 0.82; fill("#35B7E8"); g.restore(); for (let i = 0; i < 5; i++) line([[bx - 260 + i * 120, ry - 60 + (i % 2) * 16], [bx - 200 + i * 120, ry - 62 + (i % 2) * 16]], "#A6EEFF", 6);
      const sp = t - (POOL + 0.38); if (sp > 0 && sp < 0.8) for (let i = 0; i < 14; i++) { const a = -Math.PI * (0.15 + 0.7 * rnd(i)), v = 260 + 260 * rnd(i * 3); circ(gx + Math.cos(a) * v * sp, ry - 90 + Math.sin(a) * v * sp + 700 * sp * sp, 11 * (1 - sp), "#BFF3FF"); }
      palm(bx - 300, ry - 24, 1.15, t); palm(bx + 296, ry - 24, 1.0, t); at2(200, ry - 330, () => { const fl = pr(t, ENDS - 0.05, 0.3, E.io); rect(-82, -92, 164, 176, "#FFF6E3", 14); rect(-82, -92, 164, 46, C.coral, 14); if (fl < 0.5) { text("HOLIDAY", 0, -60, 30, "#FFF"); text("7", 0, 60, 112, C.coral); } else { text("TUESDAY", 0, -60, 29, "#FFF"); text("9", 0, 60, 112, C.ink); } at2(fl * 90, fl * 260, () => { if (fl > 0 && fl < 1) { rect(-82, -46, 164, 128, "#FFF6E3", 8); text("7", 0, 60, 112, C.coral); } }, { r: fl * 1.4, a: 1 - fl }); }, { s: pr(t, THEN - 0.1, 0.35, E.back), r: -0.05 });
    }
    g.restore();
  }

  // ---------- 5: 84 hours in his belly ----------
  function jam(t) {
    const u = clamp((t - H84 + 0.1) / 0.9), hrs = Math.round(84 * E.io(u)), day = clamp((t - Y25 - 0.2) / (Z.heart[0] - Y25 - 0.2)) * 3.5, ph = mod(day, 1), nt = clamp(Math.cos((ph - 0.0) * TAU) * -1.6 + 0.2), cm = (a, b) => mix(a, b, nt);
    sky(cm("#3492E3", "#1D0F57"), [0, 1, 2, 3].map((i) => cm(BLUE[i], NIGHT[i]))); if (nt > 0.4) { g.save(); g.globalAlpha = (nt - 0.4) * 1.6; stars(40, 480, 900, t, 2); g.restore(); }
    const an = Math.PI * (1 + mod(ph * 2 + 0.5, 1)); (nt > 0.5 ? () => { circ(540 + Math.cos(an) * 470, 960 + Math.sin(an) * 330, 54, "#FFF1B8"); circ(562 + Math.cos(an) * 470, 948 + Math.sin(an) * 330, 46, cm(BLUE[2], NIGHT[2])); } : () => { circ(540 + Math.cos(an) * 470, 960 + Math.sin(an) * 330, 74, "rgba(255,240,170,.5)"); circ(540 + Math.cos(an) * 470, 960 + Math.sin(an) * 330, 54, C.yel); })();
    skyline(GY - 210, cm("#8ED2F8", "#38268C"), cm("#79C3EE", "#2D1D75"), nt > 0.4 ? C.yel : "#D3F1FF", 5, 10); ground(GY - 218, "#5D578F", "#8E88BE"); ground(GY - 20, "#6D679E", "#8E88BE");
    const cr = t * 9; for (let i = -1; i < 7; i++) car(i * 205 - 20 + mod(cr * 1.4, 205), GY - 128, { i: i + 2, s: 0.86, f: -1, brake: 0.4 }); for (let i = -1; i < 5; i++) { const x = 130 + i * 246 - 6 * Math.abs(Math.sin(t * 2 + i)); if (i !== 1) car(x + 62, GY + 34, { i: i + 3, s: 1.12, brake: 1, t }); }
    const gx = 440, B = E.io(u); bird("goose", gx - 26, GY - 4, { t, s: 1.35, legs: false, lid: 0.15 + 0.35 * u, blink: 0, look: [0.8, 0.1], w: 2.2 });
    if (B > 0.02) { const L = 250 * B, sw = Math.sin(t * 2.4) * 10 * B; at2(gx + 42, GY - 232, () => { g.beginPath(); g.moveTo(-34, -4); g.bezierCurveTo(-52, L * 0.45, -34, L * 0.8, sw, L); g.bezierCurveTo(40, L * 0.8, 44, L * 0.4, 26, -2); g.closePath(); fill("#EDEBFA"); [-14, 4].forEach((q) => line([[q, 14], [q * 0.6 + sw * 0.6, L * 0.74]], "#CFC9EE", 5)); ell(-14, -2, 22, 10, "#FFF", -0.2); ell(16, 0, 20, 9, "#FFF", 0.25); }); }
    at2(gx, GY + 40, () => { ell(0, 2, 160, 12, "rgba(20,10,60,.3)"); poly([[58, -86], [96, -150], [106, -150], [80, -86]], "#BFEFFF"); rect(-158, -92, 316, 66, C.coral, 26); rect(-158, -52, 316, 26, C.coralS, 12); [-88, 88].forEach((q) => { circ(q, -26, 34, C.ink); circ(q, -26, 15, "#CFC9EE"); }); circ(148, -66, 12, C.yelL); rect(-164, -76, 16, 24, "#FF2D46", 5); glow(-158, -62, 70, "#FF2D46", 0.6); });
    if (B > 0.02) at2(gx + 42, GY - 232, () => { const L = 250 * B; if (L > 170) { g.save(); g.beginPath(); g.rect(-80, 166, 160, 120); g.clip(); const sw = Math.sin(t * 2.4) * 10 * B; g.beginPath(); g.moveTo(-34, -4); g.bezierCurveTo(-52, L * 0.45, -34, L * 0.8, sw, L); g.bezierCurveTo(40, L * 0.8, 44, L * 0.4, 26, -2); g.closePath(); fill("#EDEBFA"); g.restore(); } });
    for (let r = 0; r < 3; r++) for (let i = -1; i < 5; i++) { const s = 1.3 + r * 0.2, x = 80 + i * 300 + (r % 2) * 140 + mod(t * (8 + r * 4), 40), y = 1420 + r * 230; car(x, y, { i: i + r * 2 + 4, s, f: r % 2 ? -1 : 1, brake: 1 }); }
    if (Math.sin(t * 9) > 0.2 && t < DAYS - 0.6) [[900, 760], [160, 700]].forEach(([x, y], i) => at2(x, y, () => big(i ? "HONK" : "PIN!", 0, 0, 46, C.yel), { r: i ? -0.2 : 0.18, s: 0.8 + 0.2 * Math.abs(Math.sin(t * 9)) }));
    const d = pr(t, DAYS - 0.05, 0.3); if (d > 0) for (let i = 0; i < 4; i++) { const k = pr(t, DAYS + i * 0.17, 0.3, E.back), x = 240 + i * 200; at2(x, 590, () => { if (i === 3) { clip(() => { g.beginPath(); g.rect(-80, -80, 80, 160); }, () => sun1()); g.setLineDash([12, 12]); g.beginPath(); g.arc(0, 0, 44, -Math.PI / 2, Math.PI / 2); g.lineWidth = 6; g.strokeStyle = C.cream; g.stroke(); g.setLineDash([]); } else sun1(); }, { s: k, r: Math.sin(t * 2 + i) * 0.08 }); }
    return hrs;
  }
  const sun1 = () => { for (let i = 0; i < 10; i++) at2(0, 0, () => rect(-7, -78, 14, 26, C.yelS, 7), { r: i * 0.628 }); circ(0, 0, 46, C.ink); circ(0, 0, 42, C.yel); circ(-10, -12, 24, C.yelL); [-14, 14].forEach((q) => circ(q, -2, 6, C.ink)); g.beginPath(); g.moveTo(-12, 13); g.quadraticCurveTo(0, 24, 12, 13); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke(); };

  // ---------- 6: in love on a holiday, then on a weekday at six ----------
  function calendar(x, y, s, top, d, c, r = 0) { at2(x, y, () => { rect(-96, -100, 200, 214, "rgba(20,10,60,.25)", 18); rect(-100, -110, 200, 214, "#FFF6E3", 18); rect(-100, -110, 200, 58, c, 18); text(top, 0, -68, 38, "#FFF"); text(d, 0, 72, d.length > 2 ? 76 : 120, C.ink); [-50, 50].forEach((q) => rect(q - 6, -128, 12, 36, C.ink, 6)); }, { s, r }); }
  function garden(t) { poly([[590, GY + 4], [690, GY + 4], [960, H + 20], [330, H + 20]], "#FFF1D6"); for (let i = 0; i < 6; i++) { const y = GY + 40 + i * i * 24; rect(640 - 50 - i * 34, y, 100 + i * 68, 8 + i * 2, "#EFD3AE", 5); } for (let i = 0; i < 26; i++) { const y = 1260 + rnd(i * 3) * 620, x = rnd(i * 7) * W, mid = 640 + (y - GY) * 0.004; if (Math.abs(x - mid) < 130 + (y - GY) * 0.32) continue; const s = 0.8 + (y - 1200) / 700, a = Math.sin(t * 2 + i) * 0.12; at2(x, y, () => { line([[0, 0], [0, -46]], "#2FA36F", 7); for (let k = 0; k < 5; k++) ell(Math.cos(k * 1.257) * 15, -52 + Math.sin(k * 1.257) * 15, 13, 13, [C.coral, "#FF9BD0", C.yel][i % 3]); circ(0, -52, 9, i % 3 === 2 ? C.coral : C.yel); }, { s, r: a }); } }
  function inLove(t) {
    const no = pr(t, HOL + 0.12, 0.25, E.back); sky("#FF7FA8", ["#FF93B4", "#FFA6BF", "#FFBBCB", "#FFD2D8"]); for (let i = 0; i < 12; i++) { const q = mod(t * 0.22 + rnd(i), 1); heart(rnd(i * 3) * W, 1750 - q * 1500, 0.6 + rnd(i * 5) * 0.8, i % 2 ? "rgba(255,255,255,.4)" : "rgba(255,94,91,.35)", Math.sin(t + i) * 0.3); }
    ground(GY - 8, "#7BD389", "#A8EBA6"); garden(t); flats(640, GY, 360, 520, { mood: 1, look: [-0.8, 0.4], blink: blink(t, 0.4), gap: 0 }); for (let i = 0; i < 5; i++) { const a = mod(t * 1.3 + i * 0.4, 2); if (a < 0.6) at2(470 + rnd(i) * 360, 560 + rnd(i * 3) * 380, () => { poly([[0, -34], [8, -8], [34, 0], [8, 8], [0, 34], [-8, 8], [-34, 0], [-8, -8]], "#FFF"); }, { s: Math.sin((a / 0.6) * Math.PI) }); }
    bird("goose", 392, GY + 8, { t, s: 1.5, look: [0.9, -0.4], w: 0.1 + 0.1 * Math.sin(t * 6), sq: 0.05 * Math.abs(Math.sin(t * 5)), rot: 0.08 }); [0, 1, 2].forEach((i) => { const q = mod(t * 0.9 + i / 3, 1); heart(470 + Math.sin(q * 6 + i) * 20, GY - 330 - q * 160, 0.9 * Math.sin(q * Math.PI), C.coral); }); calendar(200, 640, 1.0, "HOLIDAY", "7", C.coral, -0.06);
    if (no > 0) at2(560, 780, () => { [0.78, -0.78].forEach((r) => at2(0, 0, () => { rect(-340, -34, 680, 68, C.ink, 34); rect(-330, -24, 660, 48, "#FF2D46", 24); }, { r })); }, { s: no });
  }
  function sixPm(t) {
    const d = pr(t, SIX - 0.5, 0.6, E.io); sky("#40205F", DUSK); circ(210, 900, 90, "#FFB35C"); skyline(GY - 6, "#6B3A80", "#5A2F72", C.yel, 7, 10); ground(GY - 8, "#6D679E", "#8E88BE"); flats(700, GY - 6, 330, 480, { mood: 0, look: [-0.7, 0.7], open: 0, blink: blink(t, 0.4) }); calendar(230, 700, 1.05, "WEEKDAY", "WED", C.navy, 0.04);
    at2(470, 640, () => { circ(0, 0, 96, C.ink); circ(0, 0, 84, "#FFF6E3"); for (let i = 0; i < 12; i++) at2(0, 0, () => rect(-4, -76, 8, 16, C.ink, 4), { r: i * TAU / 12 }); const h = lerp(1, 6, d); at2(0, 0, () => rect(-7, -46, 14, 52, C.ink, 7), { r: (h / 12) * TAU }); at2(0, 0, () => rect(-5, -68, 10, 74, C.coral, 5), { r: h * TAU }); circ(0, 0, 10, C.ink); }, { s: pr(t, SIX - 0.6, 0.35, E.back) * (1 + 0.12 * hit(t, w("vo08", 15), 0.4)) });
    for (let i = 0; i < 6; i++) car(120 + i * 226 - mod(t * 26, 226), GY + 34, { i: i + 1, s: 1.05, f: -1, brake: 0.3, t, who: i === 2 ? "goose" : i === 4 ? "king" : null }); for (let r = 0; r < 3; r++) for (let i = -1; i < 5; i++) car(80 + i * 300 + (r % 2) * 140 + mod(t * (10 + r * 4), 40), 1420 + r * 230, { i: i + r + 2, s: 1.3 + r * 0.2, f: r % 2 ? -1 : 1, brake: 1 });
  }

  // ---------- 7: three tests ----------
  function tests(t) {
    sky("#2C1A78", ["#36238C", "#40299C", "#4B31AC", "#573ABD"]); const love = pr(t, STILL - 0.15, 0.4, E.io), bt = 1 + 0.05 * Math.abs(Math.sin(t * 6)); at2(540, 1590, () => { heart(0, 0, 5.4 * bt, C.coralS); heart(0, -14, 5.2 * bt, C.coral); [[-0.5, -95, -60, DRIVE], [0.45, 90, 10, WAIT], [-0.25, -30, 90, PARK]].forEach(([r, x, y, a]) => at2(x, y, () => { rect(-78, -26, 156, 52, "#E8B98A", 26); rect(-30, -26, 60, 52, "#F6D3AE", 6); [-14, 0, 14].forEach((q) => [-10, 10].forEach((z) => circ(q, z, 3.5, "#C98F5C"))); }, { r, s: pr(t, a + 0.35, 0.25, E.back) })); });
    const band = (i, a, bgc, lab, fn) => { const k = pr(t, a - 0.12, 0.3, E.back); if (k <= 0) return; const y = 512 + i * 192; at2(540 + (i % 2 ? 1 : -1) * 1100 * (1 - Math.min(k, 1)) - 1200 * love * (i % 2 ? -1 : 1), y, () => { rect(-420, 0, 840, 180, C.ink, 30); clip(() => box(-412, 8, 824, 164, 24), () => { rect(-420, 0, 840, 190, bgc); fn(); tag(lab, -404 + (lab.length * 21 + 46) / 2, 40, 34, C.ink, C.cream); }); at2(366, 30, () => { circ(0, 0, 34, C.ink); circ(0, 0, 29, C.mint); line([[-13, 0], [-3, 11], [15, -12]], C.ink, 8); }, { s: pr(t, a + 0.28, 0.25, E.back) }); }); };
    band(0, DRIVE, "#FFB86B", "1. DRIVE IT", () => { rect(-420, 142, 840, 60, "#6D679E"); for (let i = 0; i < 5; i++) car(-330 + i * 196 + Math.sin(t * 3 + i) * 5, 162, { i: i + 1, s: 0.88, brake: 1, t, who: i === 1 ? "goose" : null }); });
    band(1, WAIT, "#8CEBCB", "2. WAIT FOR LIFT", () => { rect(-420, 156, 840, 40, "#4FC9A2"); rect(150, 16, 180, 146, "#3A2F7D", 8); rect(160, 26, 78, 136, "#C5C9E6"); rect(242, 26, 78, 136, "#A9AED2"); circ(130, 92, 9, C.coral); text(String(Math.max(3, 31 - Math.floor((t - WAIT) * 9))), 108, 62, 34, C.ink); ["goose", "hornbill", "king", "hornbill", "king"].forEach((b, i) => bird(b, 40 - i * 100, 166, { t: t + i, s: 0.56, look: [0.8, -0.3], lid: 0.3, sq: 0.03 * Math.sin(t * 6 + i) })); });
    band(2, PARK, "#C6C2E3", "3. PARK", () => { rect(-420, 0, 840, 190, "#8E88BE"); for (let i = 0; i < 6; i++) { if (i) rect(-400 + i * 150, 14, 7, 80, "#FFF"); if (i < 5) i && car(-322 + i * 150, 86, { i: i + 2, s: 0.62, t }); } const q = mod((t - PARK) * 0.9, 1); car(lerp(-500, 520, q), 164, { i: 0, s: 0.72, t, who: "goose", b: { look: [0.4, -0.8], shock: 0.5 } }); });
    if (love > 0) { const b = 1 + 0.1 * Math.abs(Math.sin((t - STILL) * 7)); at2(540, 900 + 500 * (1 - love), () => { ell(0, 150, 330, 40, "rgba(20,10,60,.35)"); flats(120, 150, 250, 370, { mood: 1, look: [-0.7, 0.3], blink: blink(t, 0.2) }); bird("goose", -130, 156, { t, s: 1.35, look: [0.9, -0.2], w: 0.6 }); }); heart(540, 640, 2.1 * b * pr(t, LOVE - 0.05, 0.3, E.back), C.coral); }
  }

  // ---------- words ----------
  function button(t) {
    const n = w("vo10", 1), m = w("vo10", 2), tap = fin("vo10") - 0.1, gone = 1 - pr(t, F - 0.34, 0.16, E.in), k = pr(t, FOL - 0.05, 0.4, E.back) * gone, p1 = hit(t, tap, 0.35); if (k <= 0) return;
    at2(540, 344, () => { rect(-352, -62, 704, 142, "#8E2340", 44); at2(0, 12 * p1, () => { rect(-352, -74, 704, 138, C.coral, 44); rect(-328, -65, 656, 18, "rgba(255,255,255,.22)", 9); text("Follow senanghomes", 0, 20, 66, "#FFF", { sh: C.coralS }); }); }, { s: k * (1 + 0.04 * hit(t, n, 0.4)) });
    const q = pr(t, m - 0.05, 0.35, E.back) * gone; if (q > 0) at2(540, 466, () => big("for more info", 0, 14, 56, C.cream), { s: q });
  }
  function heads(t) {
    const one = (a, b, s, size, c, sub, sc, { p = 0, ss = 54, d = 0.3 } = {}) => { if (t < a - 0.05 || t >= b) return; const k = a <= 0 ? 1 : pr(t, a - 0.05, d, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in); at2(540, ss > 80 ? 338 : 352, () => big(s, 0, 28, size, c), { s: k * o * (1 + 0.16 * p) }); if (sub) at2(540, ss > 80 ? 448 : 444, () => big(sub, 0, 14, ss, sc), { s: k * o }); };
    if (t > F - 0.2) return one(F - 0.15, 99, "KL IS LYING", 124, C.cream, "TO YOU TODAY", C.yel, { ss: 98, d: 0.16 });
    one(0, Z.low[0] + 0.1, "KL IS LYING", 124, C.cream, "TO YOU TODAY", C.yel, { ss: 98, p: t > 0.2 ? 0.5 * hit(t, w("vo01", 2), 0.4) : 0 });
    one(CNY, Z.old[0] + 0.1, "CHINESE NEW YEAR", 96, C.yel, t < w("vo02", 5) ? null : "and the roads are empty", C.cream, { ss: 60 });
    one(OLD + 0.12, Z.day[0] + 0.1, "THE OLD STORY", 114, C.cream, t < MON - 0.1 ? null : "a monster comes every New Year", C.yel, { ss: 52 });
    one(KLM + 0.1, NAME - 0.05, "IN KL...", 124, C.cream, t < w("vo04", 3) - 0.1 ? null : "the monster LEAVES", C.yel, { ss: 68 }); one(NAME, Z.condo[0] + 0.1, "HIS NAME IS", 92, C.cream, t < TRAF - 0.05 ? null : "TRAFFIC", C.yel, { ss: 110 });
    one(PERF + 0.1, TOWN - 0.08, "TODAY", 124, C.cream, "every condo looks perfect", C.yel, { ss: 60 }); one(TOWN, LIFT - 0.08, "10 MINUTES", 124, C.yel, "to town", C.cream, { ss: 66 }); one(LIFT, POOL - 0.08, "THE LIFT", 124, C.cream, t < MINE1 - 0.05 ? null : "all yours", C.yel, { ss: 72 }); one(POOL, THEN - 0.06, "THE POOL", 124, C.cream, t < MINE2 - 0.05 ? null : "all yours", C.yel, { ss: 72 });
    one(THEN, w("vo06", 4) - 0.05, "HOLIDAY OVER", 116, C.cream); one(HOME - 0.1, Z.jam[0] + 0.1, "HE'S BACK", 140, C.yel, null, null, { p: hit(t, HOME, 0.5) });
    if (t >= Y25 && t < Z.heart[0] + 0.12) { const h = Math.round(84 * E.io(clamp((t - H84 + 0.1) / 0.9))); if (t < H84 - 0.1) one(Y25 + 0.05, H84 - 0.1, "2025", 132, C.cream, t < w("vo07", 2) ? null : "one KL driver lost", C.yel, { ss: 62 }); else if (t < DAYS - 0.08) one(H84 - 0.08, DAYS - 0.08, `${h} HOURS`, 136, C.yel, t < w("vo07", 7) + 0.2 ? null : "to rush hour", C.cream, { ss: 66 }); else one(DAYS, Z.heart[0] + 0.12, "3½ DAYS", 140, C.yel); }
    one(NEVER + 0.1, Z.wk[0] - 0.02, "NEVER FALL IN LOVE", 92, C.cream, t < w("vo08", 5) ? null : "on a holiday", C.yel, { ss: 70 }); one(w("vo08", 8), Z.three[0] + 0.1, "GO ON A WEEKDAY", 96, C.cream, t < SIX - 0.15 ? null : "at 6 PM", C.yel, { ss: 90, p: 0 });
    one(DRIVE, STILL - 0.06, "DO 3 TESTS", 128, C.yel); one(STILL, Z.home[0] + 0.12, "STILL IN LOVE?", 118, C.cream);
  }
  const NOTES = [
    [w("vo02", 6), Z.old[0], ["Near empty, not zero.", "Many people drive home to their families."]],
    [w("vo03", 3), Z.day[0], ["The legend of Nian,", "the New Year beast."]],
    [TOWN + 0.1, LIFT - 0.1, ["An example drive on a quiet day."]],
    [H84, Z.heart[0], ["Average time lost in rush hour in one year.", "Source: TomTom Traffic Index 2025, KL"]],
    [w("vo08", 9), Z.three[0], ["Morning works too: 8 AM on a workday."]],
  ];
  function note(t) { NOTES.forEach(([a, b, ls]) => { if (t < a || t > b + 0.1) return; g.save(); g.globalAlpha *= pr(t, a, 0.25) * (1 - pr(t, b, 0.1)); g.font = "800 28px Outfit"; const nw = Math.max(...ls.map((s) => g.measureText(s).width)) + 44; rect(540 - nw / 2, 1200, nw, 10 + ls.length * 35, "rgba(27,17,71,.72)", 16); ls.forEach((s, i) => text(s, 540, 1232 + i * 35, 28, C.cream)); g.restore(); }); }

  // ---------- film ----------
  function world(t) {
    if (t < Z.old[0]) return liar(t); if (inside(t, Z.old)) return push(() => liar(t), () => story(t), pr(t, ...Z.old, E.io), 0, 1);
    if (t < Z.day[0]) return story(t); if (inside(t, Z.day)) return push(() => story(t), () => leaving(t), pr(t, ...Z.day, E.io), 1, 0);
    if (t < Z.condo[0]) return leaving(t); if (inside(t, Z.condo)) return push(() => leaving(t), () => condo(t), pr(t, ...Z.condo, E.io), 1, 0);
    if (t < Z.jam[0]) return condo(t); if (inside(t, Z.jam)) return push(() => condo(t), () => jam(t), pr(t, ...Z.jam, E.io), 0, 1);
    if (t < Z.heart[0]) return jam(t); if (inside(t, Z.heart)) return push(() => jam(t), () => inLove(t), pr(t, ...Z.heart, E.io), 1, 0);
    if (t < Z.wk[0]) return inLove(t); if (inside(t, Z.wk)) return push(() => inLove(t), () => sixPm(t), pr(t, ...Z.wk, E.io), 1, 0);
    if (t < Z.three[0]) return sixPm(t); if (inside(t, Z.three)) return push(() => sixPm(t), () => tests(t), pr(t, ...Z.three, E.io), 0, 1);
    if (t < Z.home[0]) return tests(t); if (inside(t, Z.home)) return push(() => tests(t), () => liar(t - F), pr(t, ...Z.home, E.io), 0, -1);
    return liar(t - F);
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
