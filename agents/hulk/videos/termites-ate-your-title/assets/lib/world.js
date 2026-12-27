// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best.
// Termites eat the title -> it has a twin -> the copy at home, the real one asleep at the land office -> the vault -> ask, show, pay -> the gazette, the bank, somebody hiding it -> no sale yet, and a better box -> loops.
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
  // ---------- cues, cuts, words ----------
  const GY = 1040, F = Q.film, w = (v, i) => at("vo0" + v, i), FOL = w(8, 0);
  const CUTS = [], Z = {};
  function film(first, cuts) { cuts.forEach(([a, b, dx = 1, dy = 0, d = 0.45], i) => { Z[i] = [a - d + 0.04, d]; CUTS.push([Z[i], i ? cuts[i - 1][1] : first, b, dx, dy]); }); }
  const push = (a, b, k, dx, dy) => { g.save(); g.translate(-W * dx * k, -H * dy * k); a(); g.restore(); g.save(); g.translate(W * dx * (1 - k), H * dy * (1 - k)); b(); g.restore(); };
  function world(t) { for (const [z, a, b, dx, dy] of CUTS) { if (t < z[0]) return a(t); if (inside(t, z)) return push(() => a(t), () => b(t), pr(t, ...z, E.io), dx, dy); } return CUTS[CUTS.length - 1][2](t); }
  const big = (s, x, y, size, c) => { g.font = `800 ${size}px Outfit`; const mw = g.measureText(s).width; if (mw > 900) { size = size * 900 / mw; g.font = `800 ${size}px Outfit`; } g.textAlign = "center"; g.textBaseline = "alphabetic"; g.lineJoin = "round"; g.lineWidth = Math.max(10, size * 0.15); g.strokeStyle = C.ink; g.strokeText(s, x, y); g.strokeText(s, x, y + size * 0.05); g.fillStyle = c; g.fillText(s, x, y); };
  function one(t, a, b, s, size, c, { sub, at = 0, sc = C.yel, ss = 74, p = -9, d = 0.3 } = {}) {
    if (t < a - 0.05 || t >= b) return; const k = a <= 0 ? 1 : pr(t, a - 0.05, d, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in);
    at2(540, ss > 80 ? 338 : 352, () => big(s, 0, 28, size, c), { s: k * o * (1 + 0.12 * hit(t, p, 0.4)) }); if (sub && t >= at - 0.05) at2(540, ss > 80 ? 448 : 444, () => big(sub, 0, 14, ss, sc), { s: k * o * (at > 0 ? pr(t, at - 0.05, 0.28, E.back) : 1) });
  }
  function heads(t) { const T = HEADS[0]; if (t > F - 0.2) return one(t, F - 0.15, 99, T[2], T[3], T[4], { ...T[5], at: 0, d: 0.16, p: -9 }); HEADS.forEach((h) => one(t, ...h)); }
  function note(t) { NOTES.forEach(([a, b, ls]) => { if (t < a || t > b + 0.1) return; g.save(); g.globalAlpha *= pr(t, a, 0.25) * (1 - pr(t, b, 0.1)); g.font = "800 28px Outfit"; const nw = Math.max(...ls.map((s) => g.measureText(s).width)) + 44; rect(540 - nw / 2, 1200, nw, 10 + ls.length * 35, "rgba(27,17,71,.82)", 16); ls.forEach((s, i) => text(s, 540, 1232 + i * 35, 28, C.cream)); g.restore(); }); }
  function button(t) {
    const n = w(8, 1), m = w(8, 2), tap = fin("vo08") - 0.1, gone = 1 - pr(t, F - 0.34, 0.16, E.in), k = pr(t, FOL - 0.05, 0.4, E.back) * gone, p1 = hit(t, tap, 0.35); if (k <= 0) return;
    at2(540, 344, () => { rect(-352, -62, 704, 142, "#8E2340", 44); at2(0, 12 * p1, () => { rect(-352, -74, 704, 138, C.coral, 44); rect(-328, -65, 656, 18, "rgba(255,255,255,.22)", 9); text("Follow senanghomes", 0, 20, 66, "#FFF", { sh: C.coralS }); }); }, { s: k * (1 + 0.04 * hit(t, n, 0.4)) });
    const q = pr(t, m - 0.05, 0.35, E.back) * gone; if (q > 0) at2(540, 466, () => big("for more info", 0, 14, 56, C.cream), { s: q });
  }

  // ---------- skies and small things ----------
  const sky = (c, hs, y = 780) => { g.fillStyle = c; g.fillRect(-60, -60, W + 120, H + 120); halo(540, y, [1150, 900, 690, 500], hs); };
  const P = { teal: ["#078D92", ["#0FA6A6", "#22B8B2", "#3FCABF", "#66DACB"]], vio: ["#2C1A78", ["#36238C", "#40299C", "#4B31AC", "#573ABD"]], warm: ["#F0563F", ["#FF7F5C", "#FF9166", "#FFA877", "#FFC48F"]], blue: ["#0D5FB8", ["#1F78D1", "#3590E3", "#54A8F0", "#7CC2F8"]], dusk: ["#3A1C63", ["#5B2F86", "#713A92", "#8D4A9C", "#AD5FA5"]], sun: ["#F2951B", ["#F9A92B", "#FFBA3F", "#FFCB5E", "#FFDD88"]], red: ["#7A1231", ["#96193D", "#B3234A", "#CC3057", "#E24A68"]], mint: ["#12805F", ["#1B9872", "#2DB286", "#4AC99B", "#74DDB5"]], night: ["#120B3D", ["#1B1252", "#251A67", "#30237C", "#3D2E92"]] };
  const bgd = (n, y) => sky(P[n][0], P[n][1], y);
  const ground = (y, c, l) => { rect(-40, y, W + 80, 1100, c); rect(-40, y, W + 80, 12, l); };
  const cross = (x, y, s) => at2(x, y, () => { circ(0, 5, 46, "rgba(20,10,60,.3)"); circ(0, 0, 46, C.ink); circ(0, 0, 39, "#FF2D46"); line([[-16, -16], [16, 16]], "#FFF", 12); line([[16, -16], [-16, 16]], "#FFF", 12); }, { s });
  const tick = (x, y, s) => at2(x, y, () => { circ(0, 5, 46, "rgba(20,10,60,.3)"); circ(0, 0, 46, C.ink); circ(0, 0, 39, "#27C46B"); line([[-18, 2], [-5, 16], [19, -14]], "#FFF", 12); }, { s });
  const bits = (t, a, x, y, n, { v = 900, life = 0.9, seed = 0, sz = 26, cs = ["#FFF6E3", C.yel], gy = 900 } = {}) => { const u = t - a; if (u < 0 || u > life) return; for (let i = 0; i < n; i++) { const an = rnd(i + seed) * TAU, p = v * (0.35 + rnd(i * 3 + seed) * 0.75), z = sz * (0.5 + rnd(i * 7 + seed)); at2(x + Math.cos(an) * p * u, y + Math.sin(an) * p * u * 0.8 + gy * u * u, () => poly([[-z, z * 0.6], [0, -z], [z * 0.8, z * 0.3]], cs[i % cs.length]), { r: an + u * 7, a: clamp((life - u) * 3) }); } };
  const puff = (t, a, x, y, r, c = "#FFF6E3", n = 9) => { const u = (t - a) / 0.55; if (u < 0 || u > 1) return; for (let i = 0; i < n; i++) { const an = i / n * TAU + 0.4; circ(x + Math.cos(an) * r * E.out(u), y + Math.sin(an) * r * 0.7 * E.out(u), r * 0.42 * (1 - u), c); } };
  const ring = (t, a, x, y, r, c = "#FFF6E3", d = 0.5) => { const u = (t - a) / d; if (u < 0 || u > 1) return; g.save(); g.globalAlpha *= 1 - u; g.beginPath(); g.ellipse(x, y, r * E.out(u), r * 0.55 * E.out(u), 0, 0, TAU); g.lineWidth = 26 * (1 - u) + 2; g.strokeStyle = c; g.stroke(); g.restore(); };
  const coin = (x, y, r, sp = 1, s = "RM") => at2(x, y, () => { circ(0, r * 0.13, r, "#B86A14"); circ(0, 0, r, C.yelS); circ(0, 0, r * 0.76, C.yel); text(s, 0, r * 0.28, r * 0.72, "#B86A14"); }, { sx: 0.12 + 0.88 * Math.abs(sp), sy: 1 });
  const zzz = (x, y, t) => [0, 1, 2].forEach((i) => { const q = mod(t * 0.55 + i / 3, 1); g.save(); g.globalAlpha *= Math.sin(q * Math.PI); big("Z", x + q * 80 + 12 * Math.sin(q * 9), y - q * 105, 40 + q * 30, C.cream); g.restore(); });
  const stamp = (s, x, y, size, c, k, r = -0.15) => { if (k <= 0) return; at2(x, y, () => { g.font = `800 ${size}px Outfit`; const mw = g.measureText(s).width + size * 0.8; rect(-mw / 2, -size * 0.75, mw, size * 1.42, "rgba(255,246,227,.94)", size * 0.24); box(-mw / 2, -size * 0.75, mw, size * 1.42, size * 0.24); g.lineWidth = size * 0.13; g.strokeStyle = c; g.stroke(); text(s, 0, size * 0.32, size, c); }, { s: 2.2 - 1.2 * k, r, a: clamp(k * 3) }); };
  const sign = (s, x, y, size, bg = C.cream, fg = C.ink, o = {}) => at2(x, y, () => { g.font = `800 ${size}px Outfit`; const mw = (o.w || g.measureText(s).width + size * 0.9), h = size * 1.5; if (o.post) rect(-8, 0, 16, o.post, "#7A3B12", 5); rect(-mw / 2 - 8, -h / 2 - 8, mw + 16, h + 16, C.ink, 18); rect(-mw / 2, -h / 2, mw, h, bg, 12); text(s, 0, size * 0.35, size, fg); }, { s: o.s ?? 1, r: o.r || 0 });
  const bubble = (x, y, bw, bh, tx, ty, c = C.cream) => { rect(x - bw / 2, y - bh / 2, bw, bh, c, Math.min(bw, bh) * 0.3); poly([[x + (tx - x) * 0.12 - 26, y + bh * 0.3], [x + (tx - x) * 0.12 + 30, y + bh * 0.3], [tx, ty]], c); };
  const bars = (x, y, bw, bh, k, n = 6) => { if (k <= 0) return; const yy = y - (1 - k) * (bh + 500); rect(x - bw / 2 - 14, yy - bh - 6, bw + 28, 38, "#3E4470", 10); for (let i = 0; i < n; i++) { const px = x - bw / 2 + i * bw / (n - 1); rect(px - 13, yy - bh, 26, bh, "#3E4470", 8); rect(px - 13, yy - bh, 9, bh, "#7A82B8", 5); } rect(x - bw / 2 - 14, yy - 30, bw + 28, 36, "#3E4470", 10); };
  const RC = ["#7B5BD6", "#22B08C", "#F2A01E", "#D93A55"], RS = ["#5A3FB0", "#178268", "#C97B10", "#A82644"];

  // ---------- the house, the clerk, the lawyer ----------
  function home(x, y, s, o = {}) { at2(x, y, () => { // a single-storey house with a face
      if (!o.flat) ell(0, 3, 215, 14, "rgba(20,10,60,.25)"); rect(-172, -214, 344, 214, "#FFF1D6", 10); rect(120, -214, 52, 214, "#EFD3AE", 10); rect(-172, -30, 344, 30, "#D9A98A", 6);
      poly([[-218, -200], [-140, -330], [140, -330], [218, -200]], o.roof || C.coral); poly([[140, -330], [218, -200], [150, -200], [96, -330]], o.roofS || C.coralS); [0, 1, 2].forEach((i) => line([[-196 + i * 24, -232 - i * 32], [196 - i * 24, -232 - i * 32]], o.roofS || C.coralS, 6)); rect(-222, -210, 444, 20, C.ink, 8); rect(-222, -214, 444, 18, "#FFF6E3", 8);
      rect(-146, -100, 74, 100, "#7A3B12", 10); if (o.door) { rect(-139, -93, 60, 93, "#3A1C0C", 8); poly([[-139, -93], [-139 + 60 * (1 - o.door), -86], [-139 + 60 * (1 - o.door), 4], [-139, 0]], "#A9572A"); } else { rect(-139, -93, 60, 93, "#A9572A", 8); circ(-90, -44, 6, C.yel); } rect(72, -112, 78, 66, C.navy, 8); rect(79, -105, 64, 52, o.lit ? C.yelL : "#7FD8FF", 5); rect(107, -105, 7, 52, C.navy);
      at2(-4, -132, () => face({ skin: "#EFD3AE", ...o }), { s: 1.05 });
    }, { sx: s * (1 + (o.sq || 0) * 0.6), sy: s * (1 - (o.sq || 0)), r: o.r || 0 }); }
  const village = (t, c, o = {}) => { rect(-40, 1310, W + 80, 700, c); [[1600, 0.62, 4], [1880, 0.78, 3]].forEach(([y, s, n], r) => { for (let i = 0; i < n; i++) { const x = (r ? 190 : 120) + i * (r ? 350 : 280), j = (i + r) % 4, z = o.fn ? o.fn(i, r) : {}; home(x, y - (z.air || 0), s, { t, roof: RC[j], roofS: RS[j], look: [0, -0.9], mood: 1, blink: blink(t, i + r), ...z }); } }); };
  function robot(x, y, s, o = {}) { const t = o.t || 0; at2(x, y, () => { // the counter clerk at the land office
      if (!o.nob) { ell(0, 4, 130, 12, "rgba(20,10,60,.25)"); rect(-70, -30, 140, 34, "#474DA3", 12); } rect(-100, -190, 200, 170, "#C5C9E6", 30); rect(56, -190, 44, 170, "#9A9FC6", 24); circ(-46, -70, 13, C.coral); circ(-8, -70, 13, C.yel); circ(30, -70, 13, C.mint); rect(-20, -226, 40, 44, "#9A9FC6"); at2(0, -226, () => { rect(-124, -144, 248, 160, "#C5C9E6", 40); rect(-104, -124, 208, 120, "#1B1147", 26); line([[0, -144], [0, -184]], "#9A9FC6", 10); circ(0, -192, 15, o.lamp || C.coral);
      const l = o.look || [0, 0], bl = blink(t, 0.7); [-46, 46].forEach((q) => rect(q - 15 + l[0] * 12, -96 + l[1] * 10 + 20 * bl, 30, 42 * (1 - 0.9 * bl), "#8CFFE9", 12)); g.beginPath(); if (o.no) { g.arc(0, -8, 24, 1.15 * Math.PI, 1.85 * Math.PI); } else g.arc(0, -50, 24, 0.15 * Math.PI, 0.85 * Math.PI); g.lineWidth = 8; g.strokeStyle = "#8CFFE9"; g.lineCap = "round"; g.stroke(); }, { r: o.head || 0 });
      if (o.arm !== undefined) { const [ax, ay] = o.arm; line([[-96, -140], [(-96 + ax) / 2 - 30, (-140 + ay) / 2 + 30], [ax, ay]], "#9A9FC6", 24); circ(ax, ay, 22, C.navyL); } }, { sx: s * (o.f || 1), sy: s, r: o.r || 0 }); }
  const lawyer = (x, y, o = {}) => { const { s = 1, f = 1, r = 0, air = 0, nocase, ...b } = o; at2(x, y - air, () => { bird("king", 0, 0, { ...b, s: 1, f: 1, air: air ? 0.01 : 0 }); poly([[17, -78], [0, -78], [3, -36], [9, -26], [15, -36]], C.coral); poly([[17, -78], [0, -78], [4, -68], [13, -68]], C.coralS); if (!nocase) at2(-46, -4, () => { rect(-32, -46, 64, 44, "#8A4F24", 7); rect(-32, -29, 64, 6, C.yel); g.beginPath(); g.arc(0, -46, 12, Math.PI, 0); g.lineWidth = 5; g.strokeStyle = "#6B3A18"; g.stroke(); }); }, { sx: s * f, sy: s, r }); };
  const key = (x, y, s, r) => at2(x, y, () => { circ(0, 0, 34, C.yelS); circ(0, -4, 34, C.yel); circ(0, -4, 14, "#B86A14"); rect(26, -13, 92, 20, C.yel, 6); rect(84, 0, 14, 30, C.yel, 4); rect(106, 0, 13, 22, C.yel, 4); }, { s, r });
  const sheet = (x, y, sw, sh, s, r, title, fn, c = C.navy) => at2(x, y, () => { rect(-sw / 2 + 8, -sh / 2 + 10, sw, sh, "rgba(20,10,60,.28)", 16); rect(-sw / 2, -sh / 2, sw, sh, C.cream, 16); if (title) { rect(-sw / 2, -sh / 2, sw, 82, c, 16); rect(-sw / 2, -sh / 2 + 56, sw, 26, c); g.font = "800 48px Outfit"; const z = Math.min(48, 48 * (sw - 40) / g.measureText(title).width); text(title, 0, -sh / 2 + 58, z, "#FFF"); } if (fn) fn(); }, { s, r });
  const ATE = w(1, 2), TTL = w(1, 5), HOUSE = w(1, 8), YOURS = w(1, 10), YES = w(2, 0), BRE = w(2, 1), TWIN = w(2, 6), KEEP = w(3, 3), COPY = w(3, 9), REAL = w(3, 10), SLP = w(3, 13), OFFI = w(3, 17);
  const ONE = w(4, 3), CNT = w(4, 5), NAME = w(4, 7), SAFE = w(4, 11), ASK = w(5, 1), WRI = w(5, 7), SHOW = w(5, 8), FEE = w(5, 15), ANN = w(6, 2), GAZ = w(6, 7), BANK = w(6, 12), INC = w(6, 13), HID = w(6, 17), OLD = w(6, 19);
  const SELL = w(7, 7), HARD = w(7, 9), SOK = w(7, 10), DRY = w(7, 14), PLS = w(7, 16), WOOD = w(7, 20);

  // ---------- a paper with a face, and the guests with bibs ----------
  const BITES = [[112, -70, 46], [-112, 60, 48], [60, 148, 50], [-60, -148, 40], [118, 40, 52], [-30, 150, 44], [-116, -50, 46], [40, -150, 52], [112, 128, 56], [-108, 142, 54], [-116, -136, 46], [116, -146, 44]];
  function deed(x, y, s, o = {}) { const t = o.t || 0, n = Math.round((o.eat || 0) * BITES.length), l = o.look || [0, 0], sk = o.shock || 0, m = o.mood ?? 1, b = sk > 0.3 ? 0 : Math.max(blink(t, o.b || 0.2), o.lid || 0); at2(x, y, () => { g.save(); const bt = BITES.slice(0, n), hole = (d) => bt.forEach(([a, c, r]) => { g.beginPath(); g.rect(-200, -240, 400, 480); g.moveTo(a + r + d, c); g.arc(a, c, r + d, 0, TAU); g.clip("evenodd"); });
      g.save(); hole(0); rect(-112, -142, 224, 292, "rgba(20,10,60,.3)", 14); g.restore(); hole(3); rect(-116, -148, 232, 296, C.cream, 14); rect(-116, -148, 232, 64, o.c || "#5A3FB0", 14); rect(-116, -100, 232, 18, o.c || "#5A3FB0"); text(o.lab || "TITLE", 0, -100, 42, "#FFF"); [0, 1].forEach((i) => rect(-86, 66 + i * 26, 110 - i * 30, 11, "#CFC9EE", 6)); circ(68, 92, 27, C.coralS); circ(68, 90, 22, C.coral); poly(star5(13).map(([a, c]) => [a + 68, c + 90]), C.yel); if (o.rim) { box(-116, -148, 232, 296, 14); g.lineWidth = 12; g.strokeStyle = o.rim; g.stroke(); } g.restore();
      [-1, 1].forEach((q) => { circ(q * 34 + l[0] * 4, -30 + l[1] * 4, 21 + 4 * sk, "#FFF"); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke(); circ(q * 34 + l[0] * 12, -30 + l[1] * 12, 11 - 3 * sk, C.ink); if (b > 0) { clip(() => { g.beginPath(); g.arc(q * 34 + l[0] * 4, -30 + l[1] * 4, 20, 0, TAU); }, () => rect(q * 34 - 30, -56, 60, 50 * b, "#EFD9BD")); if (b > 0.9) line([[q * 34 - 16, -28], [q * 34, -22], [q * 34 + 16, -28]], C.ink, 5); } ell(q * 66, -4, 13, 8, "rgba(255,94,120,.45)"); });
      if (o.open) { ell(0, 18, 14, 7 + 16 * o.open, "#8E2340"); } else { g.beginPath(); m > 0 ? g.arc(0, 2, 18, 0.15 * Math.PI, 0.85 * Math.PI) : g.arc(0, 30, 18, 1.2 * Math.PI, 1.8 * Math.PI); g.lineWidth = 7; g.lineCap = "round"; g.strokeStyle = C.ink; g.stroke(); } if (o.extra) o.extra();
    }, { s, sx: s * (1 + (o.sq || 0)), sy: s * (1 - (o.sq || 0)), r: o.r || 0, a: o.a ?? 1 }); }
  function star5(r, k = 0.46) { return [...Array(10).keys()].map((i) => { const a = (i / 10) * TAU - Math.PI / 2, q = i % 2 ? r * k : r; return [Math.cos(a) * q, Math.sin(a) * q]; }); }
  function termite(x, y, s, o = {}) { const t = o.t || 0, l = o.look || [0.5, 0], b = blink(t, o.b || 0), ch = o.chew ? Math.abs(Math.sin(t * 16 + (o.b || 0))) : 0, fu = o.full || 0; at2(x, y - (o.air || 0), () => {
      if (!o.nos) ell(-14, 2, 82, 9, "rgba(20,10,60,.22)"); [-62, -34, 2, 30].forEach((a, i) => line([[a, -22], [a - 6 + 5 * Math.sin(t * 12 * (o.run ? 1 : 0.2) + i * 1.7), -2]], "#C98242", 7)); ell(-54 - 4 * fu, -42 - 5 * fu, 52 + 12 * fu, 34 + 10 * fu, "#F6D9A8"); [-84, -64, -44].forEach((a) => line([[a - 2, -64 - 6 * fu], [a - 6, -22]], "#E3B877", 6)); ell(4, -44, 30, 26, "#EBC488"); circ(48, -58, 38, "#D98A4F"); ell(36, -76, 16, 8, "rgba(255,255,255,.35)", -0.5);
      [0, 1].forEach((i) => { const q = 0.12 * Math.sin(t * 5 + i * 2); line([[40 + i * 18, -92], [44 + i * 26 + 20 * q, -122], [58 + i * 30 + 40 * q, -134]], "#A9572A", 6); }); [[36, 0], [62, 2]].forEach(([a, c]) => { circ(a, -66 + c, 12, "#FFF"); circ(a + l[0] * 5, -66 + c + l[1] * 5, 6.5, C.ink); if (b > 0) clip(() => { g.beginPath(); g.arc(a, -66 + c, 13, 0, TAU); }, () => rect(a - 14, -82, 28, 26 * b, "#C5733B")); });
      at2(72, -44, () => { poly([[0, -8], [26, -14 - 6 * ch], [30, 0]], "#7A3B12"); poly([[0, 8], [26, 14 + 6 * ch], [30, 2]], "#7A3B12"); }); if (o.bib !== 0) { poly([[16, -34], [56, -26], [44, 8], [10, 2]], "#FFF"); poly([[20, -28], [50, -22], [42, 0], [16, -4]], C.coral); } if (o.fork) at2(86, -26, () => { rect(-4, -14, 8, 56, "#C5C9E6", 4); [-11, 0, 11].forEach((q) => rect(q - 3, -48, 6, 32, "#C5C9E6", 3)); rect(-14, -22, 28, 10, "#C5C9E6", 4); }, { r: 0.12 * Math.sin(t * 6) });
    }, { sx: s * (o.f || 1), sy: s, r: o.r || 0 }); }
  const mites = (t, c, l, o = {}) => { rect(-40, 1310, W + 80, 700, c); rect(-40, 1310, W + 80, 14, l); [[1520, 1, 0.86, 5], [1700, -1, 0.98, 4], [1885, 1, 1.0, 5]].forEach(([y, f, z, n], r) => { rect(-40, y - 3, W + 80, 11, l); const P0 = 1360 / n; for (let i = 0; i < n; i++) { const x = mod(i * P0 + (o.stop ? 0 : f * t * 46) + r * 110, 1360) - 140; termite(x, y - (o.hop ? 30 * Math.abs(Math.sin(t * 8 + i * 1.3 + r)) : 0), z, { t: t + i * 0.7, b: i * 0.6 + r, f, look: [0.3, o.up ?? -0.7], run: !o.stop, fork: i % 2 === r % 2, chew: o.chew, full: o.full || 0, nos: true }); } }); };
  function wbox(x, y, bw, bh, op = 0) { rect(x - bw / 2, y - bh, bw, bh, "#8A4F24", 12); rect(x - bw / 2 + 10, y - bh + 10, bw - 20, bh - 20, "#B8713A", 8); [0.33, 0.66].forEach((k) => rect(x - bw / 2 + 12, y - bh + bh * k, bw - 24, 6, "#8A4F24")); rect(x - 22, y - bh + 12, 44, 38, C.yelS, 8); circ(x, y - bh + 30, 7, C.ink); }

  // ---------- 1: lunch ----------
  function hook(t) {
    const T = t + 31, e = t < ATE ? 0.17 : clamp(0.17 + (t - ATE) / (TTL - ATE + 0.35) * 0.83), done = e >= 1, sh = hit(t, ATE, 0.5), q = pr(t, HOUSE - 0.4, 0.3, E.back), bur = t > TTL + 0.45 && t < TTL + 0.95; g.save(); g.translate(6 * sh * Math.sin(t * 70), 5 * sh * Math.cos(t * 61)); bgd("mint"); for (let i = 0; i < 6; i++) rect(20 + i * 190, 470, 74, 580, "rgba(255,255,255,.08)"); home(938, GY - 16, 0.84, { t: T, look: [q ? -0.9 : -0.5, 0], shock: q ? 0.7 : 0, mood: q ? -1 : 1, blink: q ? 0 : blink(T, 0.4) }); ground(GY - 22, "#8A5A34", "#C98242");
    wbox(490, GY + 24, 380, 128); deed(490, 764 + (done ? 20 : 0), 1.32, { t: T, eat: e * 0.99, look: [t < ATE ? 0.8 : 0, t < ATE ? 0.5 : -0.2], shock: t > ATE - 0.4 ? 1 : 0.3, open: t > ATE && !done ? 0.9 : 0.25, mood: -1, r: t > ATE && !done ? 0.03 * Math.sin(t * 40) : 0.02 }); at2(490, GY + 24, () => { rect(-200, -132, 400, 34, "#8A4F24", 10); rect(-200, -132, 400, 12, "#D98A4F", 6); });
    [[276, 652, 1, 0.5], [704, 668, -1, 0.5], [296, 868, 1, 0.1], [686, 872, -1, 0]].forEach(([x, y, f, r], i) => { const k = done ? pr(t, TTL + 0.4 + i * 0.03, 0.4, E.in) : 0, inn = t < ATE ? 0 : 26; termite(x + f * inn, lerp(y, 916, k), 1.06, { t: T + i, b: i, f, r: r * 0.3 * (1 - k), look: [0.7, 0], chew: t > ATE - 0.1 && !done, fork: t < ATE || done, full: done ? 1 : 0, nos: true }); }); if (t > ATE && !done) bits(mod(t - ATE, 0.45), 0, 490, 740, 12, { v: 700, life: 0.45, sz: 16, cs: [C.cream, "#5A3FB0"] }); if (bur) at2(740, 560, () => big("BURP", 0, 0, 80, C.cream), { s: pr(t, TTL + 0.45, 0.16, E.back), r: 0.12 });
    bird("goose", 134 - 10 * (t > ATE ? 1 : 0), GY + 22, { t: T, s: 1.6, look: [0.9, t > HOUSE ? -0.1 : -0.2], shock: t > 0.35 ? 1 : 0, open: t > 0.35 ? 0.8 : 0.15, w: t > 0.35 ? -0.55 : 1.5 }); if (q > 0 && t < F - 3) at2(938, 660, () => big("?", 0, 0, 170, C.yel), { s: q, r: 0.12 * Math.sin(t * 5) }); mites(t, "#5E3A1C", "#A9673A", { chew: t > ATE && !done, hop: bur }); g.restore();
  }

  // ---------- 2: breathe, there is a twin ----------
  function twin(t) {
    const br = Math.sin(Math.PI * clamp((t - BRE + 0.05) / 0.7)), tw = pr(t, TWIN - 0.12, 0.35, E.back), left = pr(t, w(2, 2) - 0.1, 0.4, E.io); bgd("blue"); if (br > 0) { circ(230, 800, 200 + 170 * br, "rgba(255,255,255,.14)"); circ(230, 800, 120 + 130 * br, "rgba(255,255,255,.16)"); } ground(GY - 14, "#0D5FB8", "#7CC2F8"); bird("goose", 176, GY + 6, { t, s: 1.8 * (1 + 0.1 * br), look: [0.8, tw ? 0 : -0.4 * br], lid: br * 0.9, shock: t < BRE - 0.1 ? 0.5 : tw * 0.5, w: 1.7 - 0.6 * br, open: tw ? 0.4 : 0 });
    if (left > 0) deed(lerp(1300, 480, left), 838, 1.1, { t, eat: 0.7, look: [0.8, 0], mood: tw ? 1 : -1, shock: tw * 0.7, r: -0.06 }); if (tw > 0) { g.save(); g.globalAlpha *= 0.4; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * 0.6; poly([[826, 790], [826 + Math.cos(a) * 330, 790 + Math.sin(a) * 330], [826 + Math.cos(a + 0.24) * 330, 790 + Math.sin(a + 0.24) * 330]], C.yelL); } g.restore(); deed(826, 800, 1.34 * tw, { t, look: [-0.8, 0.1], r: 0.05, extra: () => at2(0, -172, () => { poly([[-48, 26], [-56, -30], [-24, -4], [0, -44], [24, -4], [56, -30], [48, 26]], C.yel); rect(-48, 14, 96, 18, C.yelS, 5); circ(0, 6, 8, C.coral); }) }); confetti(t, TWIN, 826, 640, 22); } if (t < w(2, 2)) tick(640, 700, 2.4 * pr(t, YES - 0.05, 0.25, E.back) * (1 - left)); mites(t, "#0B4A92", "#3590E3");
  }

  // ---------- 3: one at home, one asleep ----------
  function athome(t) {
    const c = pr(t, COPY - 0.05, 0.15, E.out); bgd("dusk"); for (let i = 0; i < 7; i++) rect(-10 + i * 170, 470, 66, 600, "rgba(255,255,255,.07)"); ground(GY - 30, "#5B2F86", "#C98AD0"); rect(330, 742, 620, 300, "#8A4F24", 16); rect(346, 758, 588, 130, "#B8713A", 10); rect(346, 902, 588, 126, "#B8713A", 10); circ(640, 966, 15, C.yel); rect(320, 726, 640, 30, "#D98A4F", 10); [[420, 0]].forEach(([x, i]) => { if (i) { rect(x - 34, 640, 68, 88, "#22B08C", 12); for (let j = 0; j < 5; j++) ell(x + (j - 2) * 20, 606 - 14 * (j % 2), 14, 40, "#4AC99B", (j - 2) * 0.3); } else { rect(x - 48, 622, 96, 106, C.yel, 10); rect(x - 38, 632, 76, 86, "#8FD8FF", 6); clip(() => box(x - 38, 632, 76, 86, 6), () => bird("goose", x - 10, 768, { t, s: 0.62, legs: false })); } });
    clip(() => box(300, 400, 680, 424), () => deed(640, 782, 1.12, { t, eat: 0.7, look: [-0.8, 0], mood: -1 })); rect(346, 820, 588, 68, "#B8713A", 8); rect(346, 820, 588, 12, "#D98A4F", 6); circ(640, 858, 13, C.yel); if (c > 0) stamp("COPY", 640, 590, 84, "#D7263D", c, -0.16); bird("goose", 170, GY + 20, { t, s: 1.8, look: [0.9, 0.1], open: 0.2, w: t > KEEP ? -0.1 : 1.7 }); termite(868, 726, 1.0, { t, f: -1, look: [0.8, 0], full: 1, fork: true }); mites(t, "#33175A", "#713A92");
  }
  function asleep(t) {
    const s = pr(t, SLP - 0.2, 0.4, E.io); bgd("night"); for (let i = 0; i < 26; i++) circ(rnd(i + 3) * W, lerp(480, 740, rnd(i * 3 + 3)), 2 + rnd(i * 7) * 3, "#FFF6E3"); ground(GY - 14, "#1B1252", "#5A4FB8"); sign("LAND OFFICE", 680, 552, 60, "#1F4F8E", "#FFF", { s: pr(t, OFFI - 0.35, 0.25, E.back) }); rect(150, 980, 640, 60, "#7A3B12", 14); rect(140, 700, 40, 340, "#A9572A", 14); rect(762, 850, 38, 190, "#A9572A", 14); rect(176, 900, 590, 90, "#FFF6E3", 30); ell(300, 870, 106, 46, "#FFFDF6");
    deed(lerp(440, 356, s), lerp(770, 822, s), 1.06, { t, lid: s, r: -0.42 * s, look: [0, 0], b: 0.9, extra: () => at2(-20, -148, () => { g.beginPath(); g.moveTo(-72, 8); g.quadraticCurveTo(-10, -110, 104, -34); g.quadraticCurveTo(66, -18, 72, 8); g.closePath(); fill("#D93A55"); rect(-80, 0, 160, 26, "#FFF6E3", 12); circ(106, -30, 18, "#FFF6E3"); }) }); g.beginPath(); g.moveTo(330, 930); g.quadraticCurveTo(480, 830 + 10 * Math.sin(t * 2), 770, 900); g.lineTo(790, 1012); g.lineTo(300, 1012); g.closePath(); fill("#5A3FB0"); [0, 1, 2, 3].forEach((i) => circ(420 + i * 96, 950 - (i % 2) * 24, 15, "#8E75E0")); if (s >= 1) zzz(480, 720, t); robot(920, GY + 8, 1.1, { t, look: [-0.8, 0.1], arm: [-150, -130], lamp: C.yel }); mites(t, "#0C0730", "#30237C");
  }

  // ---------- 4: the one that counts ----------
  function vault(t) {
    const n = pr(t, NAME - 0.1, 0.25, E.back), sh = pr(t, SAFE - 0.24, 0.24, E.in), h = hit(t, SAFE, 0.5); g.save(); g.translate(9 * h * Math.sin(t * 66), 6 * h * Math.cos(t * 58)); bgd("vio"); ground(GY - 14, "#2C1A78", "#8E75E0"); rect(230, 500, 620, 540, "#3E4470", 40); rect(248, 518, 584, 504, "#7A82B8", 30); circ(540, 770, 236, "#3E4470"); circ(540, 770, 214, "#1B1147"); glow(540, 770, 210, C.yel, 0.35);
    deed(540, 770, 0.98, { t, look: [0, -0.1], sq: 0.05 * hit(t, CNT, 0.4), extra: () => { if (n > 0) at2(0, 96, () => { rect(-104, -34, 208, 68, C.yel, 14); text("GOOSE", 0, 18, 50, C.ink); }, { s: n }); } });
    if (sh > 0) at2(lerp(1160, 540, sh), 770, () => { circ(0, 0, 218, "#3E4470"); circ(0, 0, 204, "#9A9FC6"); circ(0, 0, 150, "#C5C9E6"); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; circ(Math.cos(a) * 178, Math.sin(a) * 178, 13, "#3E4470"); } at2(0, 0, () => { for (let i = 0; i < 3; i++) at2(0, 0, () => rect(-100, -12, 200, 24, "#3E4470", 10), { r: i * Math.PI / 3 }); circ(0, 0, 40, C.coral); circ(0, 0, 18, C.yel); }, { r: 2.4 * E.out(clamp((t - SAFE) / 0.5)) }); }, { r: (1 - sh) * 2 }); ring(t, SAFE, 540, 770, 420);
    [[150, 1, 0], [930, -1, 1]].forEach(([x, f, i]) => { const u = t > SAFE ? clamp((t - SAFE) / 0.5) : 0; termite(x - f * 60 * u, GY + 14 - 130 * Math.sin(Math.PI * u), 1.35, { t: t + i, f, look: [0.8, -0.3], fork: true, chew: t < SAFE, r: f * -0.8 * Math.sin(Math.PI * u), run: true }); if (t > SAFE + 0.4) [0, 1, 2].forEach((j) => { const a = t * 5 + j * 2.1; at2(x + Math.cos(a) * 60, 872 + Math.sin(a) * 18, () => poly(star5(16), C.yel)); }); }); bits(t, SAFE, 540, 770, 14, { v: 1100, sz: 18, cs: [C.yel, "#C5C9E6"] }); mites(t, "#20105E", "#573ABD", { hop: false, stop: t > SAFE }); g.restore();
  }

  // ---------- 5: ask, show, pay ----------
  function asks(t) {
    const a = pr(t, WRI - 0.12, 0.3, E.back), b = pr(t, SHOW - 0.06, 0.3, E.back), c = pr(t, FEE - 0.12, 0.3, E.back), n = pr(t, w(5, 4) - 0.1, 0.3, E.back) * (1 - pr(t, w(5, 6) - 0.1, 0.2)); bgd("warm"); for (let i = 0; i < 5; i++) rect(30 + i * 240, 480, 70, 580, "rgba(255,255,255,.12)"); ground(GY - 14, "#C9543C", "#FFB08A"); robot(850, 1000, 1.24, { t, look: [-0.7, b && !c ? 0.5 : 0.1], nob: true, head: 0.03 * Math.sin(t * 3), lamp: c ? "#27C46B" : C.yel }); rect(440, 880, 700, 44, "#7A3B12", 10); rect(440, 880, 700, 15, "#D98A4F", 7); rect(470, 922, 670, GY - 922, "#A9572A"); [0, 1, 2].forEach((i) => rect(496 + i * 214, 940, 176, 88, "#93481F", 8)); sign("LAND OFFICE", 790, 984, 44, C.cream, C.ink);
    bird("goose", 172, GY + 6, { t, s: 1.86, look: [0.9, -0.1], open: 0.2 + 0.4 * Math.abs(Math.sin(t * 9)), w: -0.2 + 0.15 * Math.sin(t * 8) }); if (n > 0) deed(460, 660, 1.0 * n, { t, look: [0.4, 0], r: 0.05 * Math.sin(t * 6), a: 0.8, rim: "#FFF" });
    if (a > 0) at2(lerp(300, 520, a), 790, () => sheet(0, 0, 176, 176, 1, -0.06, "PLEASE", () => { [0, 1, 2].forEach((i) => rect(-62, 12 + i * 22, 124 - i * 28, 10, "#CFC9EE", 5)); }, "#5A3FB0"), { s: a }); if (b > 0) { deed(lerp(300, 420, b), 625, 0.74 * b, { t, eat: 0.99, look: [0.6, 0], mood: -1, r: -0.1 }); termite(436, 744 - 6 * Math.abs(Math.sin(t * 9)), 0.7 * b, { t, f: 1, look: [0.7, 0], full: 1, r: 0.05 }); } if (c > 0) { [0, 1, 2].forEach((i) => coin(650 + i * 12, 862 - i * 16 - 180 * (1 - pr(t, FEE - 0.12 + i * 0.06, 0.25, E.in)), 40, 1)); } if (t > FEE + 0.12) tick(1006, 590, 1.4 * pr(t, FEE + 0.12, 0.22, E.back)); mites(t, "#8E2C3A", "#FF8A6B");
  }

  // ---------- 6: tell everybody ----------
  function gazette(t) {
    const p = pr(t, ANN - 0.2, 0.5, E.out), b = pr(t, w(6, 8) - 0.05, 0.4, E.io), hb = pr(t, BANK - 0.1, 0.25, E.back); bgd("teal"); ground(GY - 14, "#2E9E66", "#7FE0A0"); const x0 = lerp(540, 330, b);
    at2(x0, 760, () => { rect(-232, -240, 480, 500, "rgba(20,10,60,.3)", 10); rect(-240, -250, 480, 500, "#FFF6E3", 10); text("GAZETTE", 0, -168, 88, C.ink); rect(-216, -144, 432, 8, C.ink); rect(-216, -118, 206, 200, "#BDE8F4", 8); deed(-113, -14, 0.56, { t, look: [0.5, 0], r: -0.04 }); text("NEW COPY", 108, -76, 42, "#D7263D"); text("COMING", 108, -30, 42, "#D7263D"); [0, 1, 2, 3].forEach((i) => rect(12, -2 + i * 24, 196 - (i % 2) * 40, 10, "#CFC9EE", 5)); [0, 1, 2, 3, 4].forEach((i) => rect(-216, 108 + i * 26, 432 - (i % 2) * 70, 11, "#CFC9EE", 5)); }, { s: p * (1 + 0.04 * hit(t, GAZ, 0.4)) * lerp(1, 0.86, b), r: (1 - p) * -7 - 0.03 });
    if (b < 1) at2(-500 * b, 0, () => bird("goose", 130, GY + 8, { t, s: 1.5, look: [0.9, -0.2], open: 0.3, w: 0.2 })); if (b > 0) at2(lerp(1400, 806, b), GY - 12, () => { ell(0, 4, 220, 14, "rgba(20,10,60,.25)"); poly([[-206, -300], [0, -420], [206, -300]], "#CFC9EE"); poly([[-150, -306], [0, -392], [150, -306]], "#9A9FC6"); text("BANK", 0, -316, 52, C.navy); rect(-206, -300, 412, 26, "#FFF6E3", 4); rect(-190, -276, 380, 276, "#8E8AB8"); [-160, -92, 92, 160].forEach((q) => { rect(q - 20, -276, 40, 256, "#FFF6E3", 6); }); rect(-206, -24, 412, 26, "#FFF6E3", 4); at2(0, -170, () => face({ skin: "#8E8AB8", t, look: [-0.8, hb ? 0.6 : 0], shock: hb * 0.6, mood: 1, blink: blink(t, 0.7) }), { s: 0.95 }); });
    if (hb > 0) at2(lerp(480, 690, pr(t, BANK - 0.2, 0.4)), 936 - 60 * Math.sin(Math.PI * pr(t, BANK - 0.2, 0.4)), () => { rect(-76, -48, 152, 100, "#EFD9BD", 8); poly([[-76, -48], [76, -48], [0, 14]], "#FFF6E3"); circ(0, 12, 17, C.coral); }, { r: 0.06 * Math.sin(t * 6), s: 1.05 }); mites(t, "#1C7A4C", "#4BC27A", { hop: t > GAZ && t < GAZ + 0.7 });
  }
  function hiding(t) {
    const sp = pr(t, HID - 0.15, 0.35, E.out), cx = 560; bgd("night"); ground(GY - 14, "#1B1252", "#5A4FB8"); g.save(); g.globalAlpha *= 0.32 * sp; poly([[180, 780], [cx - 230, 1080], [cx + 330, 1080], [cx + 270, 540]], C.yelL); g.restore(); g.save(); g.globalAlpha *= sp; ell(cx + 40, GY, 290, 26, "rgba(255,227,140,.5)"); g.restore(); deed(cx + 226, 850, 0.94, { t, look: [0.8, -0.2], shock: sp * 0.8, mood: -1, r: 0.24 + 0.03 * Math.sin(t * 18) * sp, lab: "OLD" });
    bird("hornbill", cx + 30, GY + 8, { t, s: 2.15, f: -1, look: [sp ? 0.9 : -0.6, sp ? 0 : 0.2], shock: sp, w: 2.4, open: sp * 0.5 }); [0, 1, 2].forEach((i) => { if (sp > 0.5) { const u = mod(t * 1.1 + i / 3, 1); ell(cx + 70 + 60 * u, 650 - 50 * u + 120 * u * u, 8, 13, "#8FD8FF"); } }); bird("goose", 118, GY + 8, { t, s: 1.6, look: [0.9, 0], open: sp * 0.7, w: -0.25 }); at2(196, 800, () => { rect(-40, -15, 66, 30, "#9A9FC6", 8); poly([[22, -18], [54, -32], [54, 32], [22, 18]], C.yel); }); if (t > OLD - 0.05) at2(860, 640, () => big("!", 0, 0, 190, C.yel), { s: pr(t, OLD - 0.05, 0.2, E.back), r: 0.12 }); mites(t, "#0C0730", "#30237C");
  }

  // ---------- 7: hard to sell; then, a better box ----------
  function wait(t) {
    const h = pr(t, HARD - 0.05, 0.22, E.back); bgd("red"); ground(GY - 14, "#5A0D26", "#E24A68"); home(560, GY - 8, 1.42, { t, look: [-0.7, 0], mood: t > SELL ? -1 : 0.6, blink: blink(t, 0.4) }); sign("FOR SALE", 560, 908, 52, C.coral, "#FFF", { post: 130, r: -0.04 }); bars(560, GY + 6, 640, 270, pr(t, SELL - 0.1, 0.25, E.in), 9); bird("goose", 136, GY + 8, { t, s: 1.6, look: [0.8, 0.1], w: 1.7, lid: 0.3 }); officerless(944, t); if (h > 0) at2(560, 600, () => { circ(0, 8, 92, "rgba(20,10,60,.35)"); circ(0, 0, 92, C.ink); circ(0, 0, 80, "#FFF6E3"); line([[0, 0], [Math.sin(t * 9) * 52, -Math.cos(t * 9) * 52]], C.coral, 10); line([[0, 0], [Math.sin(t * 1.5) * 32, -Math.cos(t * 1.5) * 32]], C.ink, 13); circ(0, 0, 9, C.ink); }, { s: h }); mites(t, "#4A0A20", "#B3234A");
  }
  const officerless = (x, t) => { bird("king", x, GY + 8, { t, s: 1.85, f: -1, look: [0.8, -0.1], w: -0.1 }); [0, 1, 2].forEach((i) => at2(x - 118, 900 - i * 13, () => { rect(-56, -26, 112, 52, "#178268", 6); rect(-50, -20, 100, 40, "#4AC99B", 4); circ(0, 0, 14, "#178268"); }, { r: -0.1 + i * 0.05 })); };
  function keep(t) {
    const d = pr(t, DRY - 0.12, 0.3, E.back), wd = pr(t, PLS - 0.1, 0.4, E.io), op = pr(t, WOOD - 0.05, 0.2, E.out); bgd("sun"); ground(GY - 14, "#D97B12", "#FFDD88"); const x = lerp(610, 340, wd);
    at2(x, GY + 4, () => { ell(0, 4, 210, 14, "rgba(20,10,60,.25)"); deed(0, -238, 0.84, { t, look: [wd ? 0.9 : -0.6, 0.2], shock: op * 0.6 }); rect(-190, -196, 380, 196, "#3E4470", 22); rect(-178, -184, 356, 172, "#9A9FC6", 16); rect(-178, -184, 356, 24, "#C5C9E6", 10); rect(-120, -132, 240, 84, C.cream, 12); text("DRY", 0, -68, 62, C.ink); [-150, 150].forEach((q) => circ(q, -90, 10, "#3E4470")); }, { s: lerp(1.2, 0.92, wd) });
    if (d > 0 && wd < 0.5) { const q = d * (1 - 2 * wd); for (let i = 0; i < 26; i++) { const u = mod(t * 1.7 + rnd(i * 7), 1), rx = rnd(i * 3 + 1) * W, yy = lerp(480, 1010, u); if (Math.abs(rx - x) > 290 || yy < 560) line([[rx, yy], [rx - 6, yy + 30]], `rgba(31,120,209,${0.55 * q})`, 6); } at2(x - 196, 0, () => rect(-7, 620, 14, 420, "#7A3B12", 5), { a: q }); at2(x, 654, () => { for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0, -240); g.arc(0, 0, 240, Math.PI + i * Math.PI / 6, Math.PI + (i + 1) * Math.PI / 6); g.closePath(); fill(i % 2 ? "#FFF6E3" : C.coral); } [-1, 0, 1].forEach((i) => ell(i * 160, 0, 80, 22, i ? C.coralS : "#CFC9EE")); }, { sx: q * 1.16, sy: q * 0.62 }); } bird("goose", 130 - 60 * wd, GY + 8, { t, s: 1.6, look: [0.9, 0], open: 0.25, w: wd ? -0.4 : 1.7, shock: op * 0.8 });
    if (wd > 0) at2(lerp(1500, 794, wd), 0, () => { [[-90, 0], [10, 1], [106, 2]].forEach(([a, i]) => { const u = pr(t, WOOD - 0.03 + i * 0.06, 0.3, E.back); if (u > 0) termite(a - 20, GY - 150 - 96 * u, 1.15, { t: t + i, b: i, look: [-0.4, -0.2], fork: true, chew: true, nos: true, r: 0.06 * Math.sin(t * 9 + i) }); }); at2(0, 0, () => { wbox(0, GY + 6, 400, 214); }); at2(0, lerp(GY - 206, 668 + 8 * Math.sin(t * 13), op), () => { rect(-206, -30, 412, 38, "#8A4F24", 10); rect(-206, -30, 412, 13, "#D98A4F", 6); }, { r: -0.07 * op }); }); if (op > 0) cross(794, 560, 1.5 * pr(t, WOOD + 0.12, 0.22, E.back)); if (t > SOK && d > 0) tick(x, 1000, 0); mites(t, "#B8620E", "#FFBA3F", { hop: op > 0, chew: op > 0 });
  }

  // ---------- words, order ----------
  const HEADS = [
    [0, w(1, 6) - 0.12, "TERMITES ATE", 118, C.cream, { sub: "your land title", sc: C.yel, ss: 90, p: ATE }], [w(1, 6) - 0.05, w(2, 0) - 0.3, "IS THE HOUSE", 116, C.cream, { sub: "still yours?", at: w(1, 9), sc: C.yel, ss: 94, p: YOURS }],
    [w(2, 0) + 0.02, BRE - 0.05, "YES", 150, C.yel], [BRE, w(2, 2) - 0.1, "BREATHE", 136, C.cream], [w(2, 2), w(3, 0) - 0.3, "IT HAS A TWIN", 114, C.yel, { p: TWIN }],
    [w(3, 0) + 0.02, w(3, 6) - 0.08, "THE ONE AT HOME", 100, C.cream, { p: KEEP }], [w(3, 6), REAL - 0.32, "IS ONLY A COPY", 106, C.yel, { p: COPY }], [REAL + 0.02, w(4, 0) - 0.3, "THE REAL ONE", 114, C.cream, { sub: "sleeps here", at: SLP, sc: C.yel, ss: 88, p: SLP }],
    [w(4, 0) + 0.02, w(4, 6) - 0.1, "THIS ONE COUNTS", 102, C.yel, { p: CNT }], [w(4, 6), w(5, 0) - 0.3, "YOUR NAME", 120, C.cream, { sub: "is safe", at: w(4, 9), sc: C.yel, ss: 94, p: SAFE }],
    [w(5, 0) + 0.02, w(5, 6) - 0.1, "ASK FOR A COPY", 104, C.cream, { p: w(5, 5) }], [w(5, 6), SHOW - 0.08, "IN WRITING", 122, C.yel, { p: WRI }], [SHOW, w(5, 12) - 0.08, "SHOW THEM", 120, C.cream, { sub: "what happened", at: w(5, 10), ss: 86, p: SHOW }], [w(5, 12), w(6, 0) - 0.3, "PAY A FEE", 126, C.yel, { p: FEE }],
    [w(6, 0) + 0.02, w(6, 8) - 0.1, "THEY ANNOUNCE IT", 98, C.cream, { p: GAZ }], [w(6, 8), INC - 0.3, "THEY TELL YOUR BANK", 90, C.yel, { p: BANK }], [INC + 0.02, w(7, 0) - 0.3, "IS SOMEONE", 118, C.cream, { sub: "hiding the old one?", at: HID, sc: C.yel, ss: 78, p: HID }],
    [w(7, 0) + 0.02, SOK - 0.3, "UNTIL IT’S READY", 104, C.cream, { sub: "selling is hard", at: SELL, sc: C.yel, ss: 86, p: HARD }], [SOK + 0.02, PLS - 0.3, "KEEP IT DRY", 122, C.yel, { p: DRY }], [PLS - 0.2, FOL - 0.3, "NOT IN A", 124, C.cream, { sub: "wooden box", at: WOOD - 0.05, sc: C.coral, ss: 96, p: WOOD }],
  ];
  const NOTES = [
    [w(3, 1), w(4, 0) - 0.35, ["National Land Code, Sections 85 to 87."]],
    [w(4, 1), w(5, 0) - 0.35, ["Except in cases like fraud.", "National Land Code, Sections 89, 340."]],
    [w(5, 1), w(6, 0) - 0.35, ["For a title that is lost, or destroyed in whole", "or in part. Sections 166, 169."]],
    [w(6, 1), w(7, 0) - 0.35, ["And everyone else with a registered interest.", "Section 168."]],
    [w(7, 1), SOK - 0.3, ["A transfer needs the title document.", "Sections 294, 306."]],
    [SOK + 0.05, FOL - 0.35, ["Peninsular Malaysia. Not legal advice."]],
  ];
  film(hook, [[w(2, 0), twin], [w(3, 0), athome], [REAL, asleep, 1, 0, 0.3], [w(4, 0), vault, 0, 1], [w(5, 0), asks], [w(6, 0), gazette], [INC, hiding, 1, 0, 0.3], [w(7, 0), wait], [SOK, keep, 1, 0, 0.3], [FOL, (q) => hook(q - F), 0, -1, 0.5]]);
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
