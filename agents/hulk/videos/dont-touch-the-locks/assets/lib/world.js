// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best.
// The new lock bites its owner -> the chair will not move without a court -> thrown out, then sued -> a warrant, a list -> five days, sold -> clothes, bed, frying pan are safe -> twelve months, call a lawyer -> loops.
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
  const STOP = w(1, 2), CHG = w(1, 6), BIG = w(1, 9), MIS = w(1, 10), ENDS = w(2, 4), ONLY = w(2, 5), CRT = w(2, 7), LEAVE = w(2, 11), OUT = w(3, 2), SUE = w(3, 6), BACK = w(3, 10);
  const ASK = w(4, 5), WAR = w(4, 10), OFF = w(4, 11), LISTS = w(4, 16), FIVE = w(5, 2), IFNOT = w(5, 6), SELLS = w(5, 11), SAFE = w(6, 4), CLO = w(6, 6), BED = w(6, 8), HAND = w(6, 14), TWELVE = w(7, 3), WAIT = w(7, 9), CALL1 = w(7, 10), SMITH = w(7, 14), CALL2 = w(7, 15), LAW = w(7, 17);

  const gavel = (x, y, s, r) => at2(x, y, () => { rect(-9, -10, 18, 170, "#8A4F24", 8); rect(-70, -62, 140, 76, "#A9572A", 14); rect(-70, -62, 140, 18, "#D98A4F", 9); rect(-82, -68, 22, 88, "#7A3B12", 8); rect(60, -68, 22, 88, "#7A3B12", 8); }, { s, r });
  function owl(x, y, s, o = {}) { const t = o.t || 0, br = Math.sin(t * 2.4) * 0.012; at2(x, y, () => {
      const bd = () => { g.beginPath(); g.moveTo(-92, 0); g.bezierCurveTo(-110, -120, -86, -230, 0, -232); g.bezierCurveTo(86, -230, 110, -120, 92, 0); g.closePath(); }; bd(); fill("#2B2F73"); clip(bd, () => { rect(40, -240, 90, 260, "#1E2157"); ell(0, -196, 104, 78, "#C98242"); ell(52, -190, 60, 76, "#AE6A2E"); poly([[-36, -128], [36, -128], [16, -52], [0, -40], [-16, -52]], "#FFFDF6"); line([[0, -120], [0, -56]], "#CFC9EE", 5); });
      poly([[-84, -214], [-92, -274], [-44, -232]], "#C98242"); poly([[84, -214], [92, -274], [44, -232]], "#AE6A2E"); [-1, 1].forEach((q) => circ(q * 38, -186, 42, "#FFE3B8")); const b = { look: [0, 0.2], shock: 0, lid: 0.12, blink: blink(t, 0.5), ...o }; [-1, 1].forEach((q) => { eye(q * 38, -186, 25, b, "#C98242"); g.beginPath(); g.arc(q * 38, -186, 33, 0, TAU); g.lineWidth = 6; g.strokeStyle = C.yel; g.stroke(); }); line([[-6, -190], [6, -190]], C.yel, 6); poly([[-13, -168], [13, -168], [0, -142 + 8 * (o.open || 0)]], C.bill);
      const a = o.g ?? 0; at2(98, -92, () => { ell(24, 0, 46, 20, "#1E2157", -0.3); gavel(62, -46, 0.62, 0); }, { r: -0.75 * a + 0.35 }); at2(-98, -84, () => ell(0, 16, 20, 48, "#2B2F73", 0.3));
    }, { sx: s * (1 + br * 0.7), sy: s * (1 - br), r: o.r || 0 }); }
  function court(x, y, s, o = {}) { at2(x, y, () => { // a very small courthouse
      ell(0, 4, 250, 16, "rgba(20,10,60,.25)"); [[-226, 452, 20], [-206, 412, 20], [-186, 372, 18]].forEach(([a, q, h], i) => rect(a, -20 - i * 20, q, h + 4, i % 2 ? "#EFD9BD" : "#FFF6E3", 5)); rect(-176, -300, 352, 242, "#F1DDBE"); rect(110, -300, 66, 242, "#D9BE97");
      rect(-62, -232, 124, 174, "#3A1C0C", 8); if (o.in) o.in(); const d = o.open || 0; [-1, 1].forEach((q) => { const e = 62 * (1 - 0.72 * Math.abs(d)); poly([[q * 62, -232], [q * (62 - e), -232 + 16 * d], [q * (62 - e), -58 + 16 * d], [q * 62, -58]], q < 0 ? "#A9572A" : "#93481F"); circ(q * (62 - e * 0.82), -140, 7, C.yel); });
      [-150, -92, 92, 150].forEach((q) => { rect(q - 18, -296, 36, 236, "#FFF6E3", 6); rect(q + 6, -296, 12, 236, "#E3CDA8", 4); rect(q - 25, -300, 50, 16, C.cream, 5); rect(q - 25, -72, 50, 14, C.cream, 5); }); rect(-204, -326, 408, 32, "#FFF6E3", 6); rect(-204, -302, 408, 10, "#D9BE97"); poly([[-222, -324], [0, -436], [222, -324]], C.coral); poly([[-160, -336], [0, -416], [160, -336]], "#FFF6E3"); text("COURT", 0, -346, 46, C.ink);
    }, { s, r: o.r || 0 }); }
  function mole(x, y, s, o = {}) { const t = o.t || 0; at2(x, y, () => { // a mining officer
      ell(0, 0, 100, 14, "rgba(20,10,60,.35)"); const b = () => { g.beginPath(); g.moveTo(-86, 0); g.bezierCurveTo(-104, -130, -62, -214, 0, -214); g.bezierCurveTo(62, -214, 104, -130, 86, 0); g.closePath(); }; b(); fill("#6B4A8E"); clip(b, () => { rect(38, -230, 80, 240, "#543873"); rect(-110, -96, 220, 100, "#FF9A2E"); rect(-110, -64, 220, 14, "#FFF6E3"); rect(-8, -96, 16, 100, "#E07F16"); });
      const l = o.look || [0.3, 0]; [-1, 1].forEach((q) => { circ(q * 30, -158, 27, C.ink); circ(q * 30, -158, 21, "#FFFDF6"); circ(q * 30 + l[0] * 9, -158 + l[1] * 9, 9, C.ink); }); ell(0, -122, 25, 18, "#FF9DB5"); ell(-7, -128, 7, 5, "#FFD0DC"); if (o.open) ell(0, -96, 13, 11 * o.open, C.ink);
      g.beginPath(); g.arc(0, -190, 74, Math.PI, 0); g.closePath(); fill(C.yelS); g.beginPath(); g.arc(-8, -194, 64, Math.PI, 0); g.closePath(); fill(C.yel); rect(-92, -198, 184, 20, C.yelS, 10); circ(0, -226, 20, "#FFF6E3"); circ(0, -226, 12, "#8CFFE9");
      const st = o.st ?? 0; at2(84, -96, () => { line([[-10, 0], [54, 0]], "#543873", 30); at2(70, 0, () => { rect(-15, -56, 30, 74, "#A9572A", 10); circ(0, -60, 21, "#D98A4F"); rect(-46, 14, 92, 30, "#8E2340", 8); }, { r: 0.2 - 0.2 * st }); }, { r: -0.9 + 1.25 * st }); [-40, 40].forEach((q) => ell(q, -2, 28, 12, "#FF9DB5"));
    }, { sx: s * (o.f || 1), sy: s, r: o.r || 0 }); }
  const PAPER = "#FFF6E3";
  const page = (x, y, s, r, top, num, c = C.coral, o = {}) => at2(x, y, () => { rect(-116, -118, 232, 246, C.ink, 22); rect(-106, -108, 212, 226, PAPER, 14); rect(-106, -108, 212, 66, c, 14); rect(-106, -62, 212, 20, c); [-60, 60].forEach((q) => rect(q - 8, -136, 16, 42, "#C5C9E6", 7)); text(top, 0, -60, 40, "#FFF"); g.font = "800 100px Outfit"; const z = Math.min(o.z || 118, (o.z || 118) * 190 / Math.max(190, g.measureText(num).width * (o.z || 118) / 100)); text(num, 0, 78, z, C.ink); }, { s, r });
  // ---------- a padlock that bites, and the furniture ----------
  function lock(x, y, s, o = {}) { const t = o.t || 0, op = o.open || 0, l = o.look || [0, 0], m = o.mad || 0; at2(x, y, () => {
      const up = 40 * (o.up || 0); [[44, C.ink], [28, "#C5C9E6"]].forEach(([lw, c]) => { g.beginPath(); g.moveTo(-58, -60 - up * (c === C.ink ? 1 : 1)); g.lineTo(-58, -112 - up); g.arc(0, -112 - up, 58, Math.PI, 0); g.lineTo(58, -60 - up + (o.up ? -20 : 0)); g.lineWidth = lw; g.strokeStyle = c; g.lineCap = "butt"; g.stroke(); });
      const j = 96 * op; rect(-116, -84, 232, 196 + j, C.ink, 40); rect(-104, -72, 208, 172 + j, C.yelS, 32); rect(-104, -72, 178, 172 + j, C.yel, 32); rect(-86, -56, 120, 16, C.yelL, 8);
      const b = mod(t + 0.6, 2.7) < 0.14 ? 1 : 0, ld = Math.max(o.lid || 0, b); [-1, 1].forEach((q) => { circ(q * 40, -8, 31, C.ink); circ(q * 40, -8, 25, "#FFF"); circ(q * 40 + l[0] * 10, -8 + l[1] * 10, 12, C.ink); if (ld > 0) clip(() => { g.beginPath(); g.arc(q * 40, -8, 26, 0, TAU); }, () => rect(q * 40 - 30, -36, 60, 56 * ld, C.yelS)); if (m > 0) { poly([[q * 80, -56], [q * 80, -28 - 8 * m], [q * 6, -8], [q * 6, -56]], C.yel); line([[q * 78, -32 - 8 * m], [q * 10, -12]], C.ink, 11); } });
      if (op > 0.05) { rect(-78, 36, 156, 34 + j, "#5A1026", 22); clip(() => box(-78, 36, 156, 34 + j, 22), () => { ell(0, 74 + j, 60, 26, "#FF5E5B"); [-3, -2, -1, 0, 1, 2, 3].forEach((i) => { poly([[i * 24 - 13, 32], [i * 24 + 13, 32], [i * 24, 58]], "#FFF"); poly([[i * 24 - 13, 76 + j], [i * 24 + 13, 76 + j], [i * 24, 48 + j]], "#FFF"); }); }); } else if (m) { line([[-46, 62], [46, 62]], C.ink, 9); [-2, -1, 0, 1, 2].forEach((i) => line([[i * 20, 54], [i * 20, 70]], C.ink, 5)); } else { g.beginPath(); g.arc(0, 40, 26, 0.15 * Math.PI, 0.85 * Math.PI); g.lineWidth = 8; g.strokeStyle = C.ink; g.stroke(); }
    }, { s, r: o.r || 0 }); }
  const sofa = (x, y, s, c = C.coral, cs = C.coralS) => at2(x, y, () => { ell(0, 4, 190, 14, "rgba(20,10,60,.25)"); [-130, 130].forEach((q) => rect(q - 10, -26, 20, 28, "#7A3B12", 5)); rect(-150, -170, 300, 120, cs, 34); rect(-138, -164, 134, 90, c, 26); rect(4, -164, 134, 90, c, 26); rect(-140, -86, 280, 66, c, 18); rect(-140, -40, 280, 22, cs, 10); [-1, 1].forEach((q) => rect(q * 158 - 32, -122, 64, 106, c, 28)); }, { s });
  const lampf = (x, y, s, on = 1) => at2(x, y, () => { ell(0, 2, 52, 9, "rgba(20,10,60,.25)"); if (on) glow(0, -300, 190, "#FFE08A", 0.55); rect(-6, -270, 12, 266, "#8A4F24", 5); rect(-44, -14, 88, 16, "#7A3B12", 8); poly([[-40, -350], [40, -350], [74, -250], [-74, -250]], C.yel); poly([[14, -350], [40, -350], [74, -250], [30, -250]], C.yelS); }, { s });
  const tv = (x, y, s, t) => at2(x, y, () => { ell(0, 4, 170, 12, "rgba(20,10,60,.25)"); rect(-150, -74, 300, 76, "#A9572A", 10); rect(-150, -74, 300, 14, "#D98A4F", 8); [-70, 70].forEach((q) => circ(q, -30, 7, C.yel)); rect(-30, -96, 60, 26, C.ink); rect(-164, -280, 328, 190, C.ink, 18); rect(-150, -266, 300, 162, "#1F78D1", 8); clip(() => box(-150, -266, 300, 162, 8), () => { ell(0, -96, 200, 40, "#3BB273"); at2(-150 + mod(t * 90, 360) - 30, -110, () => bird("goose", 0, 0, { t, s: 0.6, look: [0.8, 0] })); }); }, { s });
  const fridge = (x, y, s) => at2(x, y, () => { ell(0, 4, 100, 12, "rgba(20,10,60,.25)"); rect(-84, -330, 168, 334, "#BDE8F4", 18); rect(44, -330, 40, 334, "#8CC9DE", 18); rect(-84, -212, 168, 8, "#5E9DB8"); rect(-66, -300, 12, 64, "#5E9DB8", 6); rect(-66, -186, 12, 90, "#5E9DB8", 6); rect(-20, -170, 46, 54, C.cream, 4); rect(-12, -300, 30, 30, C.coral, 6); }, { s });
  const armchair = (x, y, s, fn) => at2(x, y, () => { ell(0, 6, 180, 14, "rgba(20,10,60,.28)"); rect(-124, -290, 248, 260, "#178268", 60); rect(-104, -276, 208, 200, "#22B08C", 46); if (fn) fn(); rect(-120, -110, 240, 84, "#2FC79F", 20); [-1, 1].forEach((q) => { rect(q * 134 - 38, -160, 76, 148, "#22B08C", 34); rect(q * 134 - 38, -160, 76, 30, "#4CE0B3", 15); }); [-110, 110].forEach((q) => rect(q - 11, -16, 22, 22, "#7A3B12", 5)); }, { s });
  const officer = (x, y, s, o = {}) => { const t = o.t || 0, f = o.f || 1; at2(x, y, () => { bird("king", 0, 0, { t, look: [0.8, 0], ...o, s: 1, f: 1 }); const br = Math.sin(t * 2.6 + 5.4) * 0.012; at2(12, -122 * (1 - br), () => { rect(-44, -14, 98, 14, C.ink, 7); g.beginPath(); g.moveTo(-42, -8); g.lineTo(-48, -44); g.quadraticCurveTo(2, -64, 50, -44); g.lineTo(42, -8); g.closePath(); fill(C.navy); rect(-42, -20, 84, 10, C.yel, 3); circ(2, -36, 9, C.yel); }, { r: -0.06 }); if (o.board !== 0) at2(56, -44, () => { rect(-34, -46, 68, 88, "#8A4F24", 8); rect(-27, -36, 54, 72, C.cream, 4); [0, 1, 2, 3].forEach((i) => { rect(-10, -26 + i * 15, 30, 6, "#CFC9EE", 3); if ((o.done || 0) > i) circ(-18, -23 + i * 15, 5, "#27C46B"); }); rect(-14, -54, 28, 16, "#C5C9E6", 5); }, { r: 0.12 }); }, { sx: s * f, sy: s }); };
  const locks = (t, c, l, o = {}) => { rect(-40, 1310, W + 80, 700, c); rect(-40, 1310, W + 80, 14, l); [[1530, 5, 0.74], [1810, 4, 0.94]].forEach(([y, n, z], r) => { for (let i = 0; i < n; i++) lock(120 + i * (r ? 280 : 212), y - (o.hop ? 26 * Math.abs(Math.sin(t * 7 + i)) : 0), z, { t: t + i * 0.5, look: [0.3 * Math.sin(t * 2 + i), -0.9], mad: o.mad ? 1 : 0, open: o.mad ? 0.5 * Math.abs(Math.sin(t * 9 + i * 1.3)) : 0, r: 0.05 * Math.sin(t * 3 + i) }); }); };
  const room = (t, n, floor, l) => { bgd(n); for (let i = 0; i < 7; i++) rect(-10 + i * 170, 470, 66, 600, "rgba(255,255,255,.07)"); ground(GY - 30, floor, l); };

  // ---------- 1: the new lock bites ----------
  function hook(t) {
    const on = pr(t, CHG - 0.1, 0.28, E.io), wake = pr(t, BIG - 0.08, 0.2, E.out), bite = pr(t, MIS - 0.02, 0.09, E.in), sh = hit(t, MIS + 0.06, 0.5), late = t > STOP - 0.05;
    g.save(); g.translate(9 * sh * Math.sin(t * 70), 9 * sh * Math.cos(t * 61)); bgd("teal"); cloud(130 + 10 * Math.sin(t), 560, 0.7, "#D8FBF4"); rect(330, 560, 700, GY - 560, "#FFF1D6", 12); rect(970, 560, 60, GY - 560, "#EFD3AE", 12); poly([[270, 584], [372, 488], [990, 488], [1090, 584]], C.coral); [0, 1].forEach((i) => line([[318 - i * 0 + i * 34, 556 - i * 32], [1044 - i * 34, 556 - i * 32]], C.coralS, 7)); rect(262, 574, 836, 20, C.ink, 8); rect(262, 570, 836, 18, "#FFF6E3", 8);
    rect(400, 636, 270, GY - 636, "#5E2A12", 14); rect(414, 650, 242, GY - 650, "#A9572A", 10); [[436, 672, 198, 130], [436, 860, 198, 150]].forEach(([a, b, c, d]) => rect(a, b, c, d, "#93481F", 8));
    rect(736, 648, 230, 226, C.navy, 14); rect(748, 660, 206, 202, "#FFD36B", 8); clip(() => box(748, 660, 206, 202, 8), () => { glow(850, 700, 150, "#FFF6E3", 0.5); bird("hornbill", 836, 924, { t: t + 31, s: 1.45, f: -1, look: [wake ? 0.8 : late ? -0.2 : 0.6, 0.3], lid: wake ? 0 : 0.35, shock: wake * 0.6, open: late && t < CHG ? 0.35 + 0.4 * Math.abs(Math.sin(t * 9)) : 0, legs: false }); at2(900, 838, () => { rect(-34, -46, 68, 60, "#FFF6E3", 6); [-20, 0, 20].forEach((q) => rect(q - 5, -46, 10, 60, C.coral)); [-22, -6, 10, 24].forEach((q, i) => circ(q, -50 - 6 * (i % 2), 13, C.yelL)); }); }); rect(724, 866, 254, 22, "#D9A98A", 8);
    const say = pr(t, STOP - 0.06, 0.26, E.back) * (1 - pr(t, CHG - 0.2, 0.14)); if (say > 0) at2(640, 610, () => { bubble(0, 0, 300, 112, 92, 100); text("No rent today", 0, 14, 42, C.ink); }, { s: say, r: 0.02 * Math.sin(t * 6) });
    ground(GY - 14, "#2E9E66", "#7FE0A0"); for (let i = 0; i < 3; i++) if (!wake) { const q = pr(t, STOP + i * 0.12, 0.3, E.out); if (q > 0) at2(480 + i * 62, GY - 8 - i * 7, () => { rect(-52, -32, 104, 66, C.cream, 6); poly([[-52, -32], [52, -32], [0, 8]], "#EFD9BD"); rect(-20, 6, 40, 14, C.coral, 4); }, { a: q, r: -0.2 + i * 0.22, s: 0.7 + 0.3 * q }); }
    const op = wake * (1 - bite) + 0.12 * bite, bx = bite ? 14 * Math.sin(t * 34) : 0, hop = bite ? 40 * Math.abs(Math.sin((t - MIS) * 11)) : 0; const gx = 236 + 10 * bx * 0.2; bird("goose", gx, GY + 4 - hop, { t: t + 31, s: 1.95, look: [0.9, bite ? -0.6 : -0.1], shock: bite, open: bite ? 0.95 : 0.25 * (1 - on), w: bite ? -0.55 : on ? -0.35 - 0.3 * wake : -0.2, rot: -0.06 * bite });
    const lx = lerp(376, 520, on), ly = lerp(830, 846, on) - 70 * wake * (1 - bite); lock(lx + bx, ly - 40 * hit(t, CHG + 0.16, 0.2), lerp(0.62, 1.12, on) * (1 + 0.35 * wake * (1 - 0.4 * bite)), { t, look: [-0.9, 0.1], mad: wake, open: op, lid: wake ? 0 : 0.55, up: on < 1 ? 1 - on : 0, r: on ? 0.05 * Math.sin(t * 30) * bite : -0.2 });
    bits(t, MIS + 0.04, 400, 860, 16, { v: 900, sz: 26, cs: [C.yel, "#FFF6E3", C.coral] }); if (bite && t < F - 3) at2(150, 600, () => big("OW!", 0, 0, 104, C.yel), { s: pr(t, MIS, 0.2, E.back), r: -0.16 }); bits(t, CHG + 0.16, 520, 780, 7, { v: 500, life: 0.5, sz: 14 }); locks(t, "#1C7A4C", "#4BC27A", { mad: wake > 0.5, hop: bite }); g.restore();
  }

  // ---------- 2: the chair will not move ----------
  function stay(t) {
    const dr = pr(t, CRT - 0.2, 0.2, E.in), sh = hit(t, CRT, 0.5), sl = pr(t, LEAVE - 0.1, 0.55, E.io), pull = t < CRT ? Math.abs(Math.sin(t * 6)) : 0; g.save(); g.translate(7 * sh * Math.sin(t * 66), 12 * sh * Math.cos(t * 58)); room(t, "vio", "#2C1A78", "#8E75E0"); lampf(1010, GY + 2, 0.98);
    at2(500, 640, () => { sheet(0, 0, 300, 250, 1, 0.03, "TENANCY", () => { [0, 1, 2].forEach((i) => rect(-110, -24 + i * 34, 220 - i * 46, 14, "#CFC9EE", 7)); if (t > ENDS - 0.1) stamp("ENDED", 0, 44, 60, "#D7263D", pr(t, ENDS - 0.1, 0.16, E.out), -0.16); }, "#5A3FB0"); }, { s: 1 - pr(t, CRT - 0.3, 0.16) });
    const cx = 826 + 500 * sl; line([[362, 892], [cx - 150, 940 - 0]], dr ? "rgba(0,0,0,0)" : "#8A4F24", 13); armchair(cx, GY + 6, 1.16, () => { bird("hornbill", -6, -84, { t, s: 1.22, f: -1, look: [t < CRT ? 0.2 : 0.9, t < CRT ? 0.4 : -0.3], lid: t < CRT ? 0.5 : 0, shock: sl > 0 ? 0.9 : dr * 0.5, legs: false, open: sl ? 0.7 : 0 }); }); if (sl > 0 && sl < 1) puff(t, LEAVE, cx + 160, GY, 90, "#C9B8FF"); if (t < CRT) zzz(860, 640, t);
    bird("goose", lerp(330 - 16 * pull, 530, dr), GY + 4, { t, s: 1.72, f: dr ? -1 : 1, look: [0.8, dr ? -0.3 : 0.1], rot: dr ? 0 : -0.26 - 0.06 * pull, shock: dr * 0.8, open: dr ? 0.5 : 0.2 + 0.3 * pull, w: dr ? 0.7 + 0.4 * Math.sin(t * 16) : -0.05 }); if (t < CRT) [0, 1, 2].forEach((i) => { const u = mod(t * 1.6 + i / 3, 1); ell(300 - 70 * u + i * 26, 660 - 60 * u + 130 * u * u, 8, 13, "#8FD8FF"); });
    if (dr > 0) { court(178, lerp(-120, GY + 4, dr), 1.02, { open: pr(t, LEAVE - 0.3, 0.25) }); ring(t, CRT, 178, GY, 420); bits(t, CRT, 178, GY - 20, 12, { v: 800, sz: 22 }); } locks(t, "#20105E", "#573ABD"); g.restore();
  }

  // ---------- 3: they can sue you ----------
  function sued(t) {
    const fl = clamp((t - OUT + 0.2) / 0.75), su = pr(t, SUE - 0.04, 0.16, E.out), wk = pr(t, w(3, 8), BACK - w(3, 8) + 0.35, E.lin); bgd("blue"); cloud(170, 540, 0.7, "#E4F3FF"); cloud(900 + 12 * Math.sin(t), 560, 0.75, "#E4F3FF"); home(250, GY - 8, 1.62, { t, door: 1, look: [0.8, 0], shock: fl > 0 && fl < 1 ? 0.8 : 0.1, blink: blink(t, 0.4), roof: "#22B08C", roofS: "#178268" }); ground(GY - 14, "#2E9E66", "#7FE0A0");
    const hx = t < w(3, 8) ? lerp(200, 880, fl) : lerp(880, 330, wk), hy = GY + 6 - (t < w(3, 8) ? 460 * Math.sin(Math.PI * Math.min(fl, 1)) * (1 - 0.0 * fl) : 0), air = fl > 0 && fl < 1;
    bird("goose", 520, GY + 6, { t, s: 1.72, f: t < SUE ? 1 : 1, look: [0.8, air ? -0.8 : 0], rot: t < OUT + 0.25 ? 0.24 * hit(t, OUT - 0.1, 0.5) : 0, shock: su, open: su ? 0.8 : 0.3, w: su ? 0.6 + 0.4 * Math.sin(t * 18) : 1.6 });
    if (wk <= 0) at2(hx + 90, hy + (air ? 40 : 0), () => { rect(-62, -92, 124, 92, "#8A4F24", 12); rect(-62, -58, 124, 10, C.yel); rect(-24, -112, 48, 26, "#6B3A18", 8); }, { r: air ? t * 7 : 0 });
    bird("hornbill", hx, hy, { t, s: 1.55, f: wk > 0 ? -1 : su ? -1 : 1, look: [0.8, 0], shock: air ? 1 : 0, open: air ? 0.9 : su ? 0.6 * Math.abs(Math.sin(t * 9)) : 0, rot: air ? -t * 9 % TAU : 0, w: air ? 0.2 : su ? -0.4 : 1.8, air: wk > 0 && wk < 1 ? 14 * Math.abs(Math.sin(t * 13)) : 0 }); if (fl >= 1) puff(t, OUT + 0.55, 880, GY, 130, "#E4F3FF");
    if (t > SUE - 0.05) at2(lerp(800, 640, su), lerp(760, 900, su), () => { sheet(0, 0, 230, 250, 1, 0.06, "COURT", () => { text("SUED", 0, 34, 76, "#D7263D"); [0, 1].forEach((i) => rect(-80, 62 + i * 26, 160 - i * 50, 12, "#CFC9EE", 6)); }, "#8E2340"); }, { r: lerp(-2, 0, su) + 0.03 * Math.sin(t * 9) }); if (t > BACK) tick(120, 640, 1.15 * pr(t, BACK, 0.22, E.back));
    locks(t, "#1C7A4C", "#4BC27A", { mad: 0 });
  }

  // ---------- 4: a warrant, then a list ----------
  function ask(t) {
    const st = pr(t, WAR - 0.1, 0.12, E.in); bgd("warm"); for (let i = 0; i < 5; i++) { rect(30 + i * 240, 480, 70, 580, "rgba(255,255,255,.12)"); } ground(GY - 14, "#C9543C", "#FFB08A"); owl(720, 838, 1.36, { t, look: [-0.6, 0.5], g: st ? 0 : 0.4 + 0.6 * Math.abs(Math.sin(t * 5)) }); rect(420, 820, 700, 50, "#7A3B12", 10); rect(420, 820, 700, 16, "#D98A4F", 7); rect(450, 868, 670, GY - 868, "#A9572A"); [0, 1, 2].forEach((i) => rect(480 + i * 210, 890, 170, 130, "#93481F", 8)); sign("COURT", 790, 950, 62, C.cream, C.ink);
    bird("goose", 218, GY + 6, { t, s: 1.86, look: [0.9, -0.2], open: 0.25 + 0.45 * Math.abs(Math.sin(t * 9)), w: t > ASK - 0.1 ? -0.4 + 0.1 * Math.sin(t * 8) : 1.7 }); if (t < ASK - 0.1) [0, 1].forEach((i) => at2(330 + i * 90, 640 - 50 * i, () => big("?", 0, 0, 120, C.yel), { r: 0.2 * Math.sin(t * 5 + i), s: pr(t, w(4, 1) + i * 0.12, 0.25, E.back) }));
    if (t > ASK - 0.1) sheet(486, 700, 250, 270, pr(t, ASK - 0.05, 0.25, E.back), -0.04, "WARRANT", () => { [0, 1, 2].forEach((i) => rect(-90, -26 + i * 30, 180 - i * 40, 13, "#CFC9EE", 6)); if (st > 0) stamp("OK", 26, 74, 72, "#138A68", st, -0.18); }, "#8E2340"); bits(t, WAR + 0.02, 510, 770, 10, { v: 600, life: 0.6, sz: 18 }); locks(t, "#8E2C3A", "#FF8A6B");
  }
  function lists(t) {
    const n = t < LISTS - 0.05 ? 0 : 1 + Math.floor((t - LISTS + 0.05) / 0.2); room(t, "dusk", "#5B2F86", "#C98AD0"); lampf(110, GY - 6, 0.94); fridge(976, GY - 6, 0.98); tv(560, GY - 26, 0.92, t); sofa(330, GY + 44, 1.04); const ox = lerp(1250, 740, pr(t, OFF - 0.5, 0.6, E.out)); officer(ox, GY + 60, 1.95, { t, f: -1, look: [0.8, n ? 0.3 : 0], open: n ? 0.4 * Math.abs(Math.sin(t * 14)) : 0, done: n, air: n ? 0 : 10 * Math.abs(Math.sin(t * 12)) });
    [[330, 850], [110, 640], [560, 712], [976, 660]].forEach(([x, y], i) => { const k = pr(t, LISTS - 0.05 + i * 0.2, 0.22, E.back); if (k > 0) at2(x, y, () => { line([[0, -44], [0, -20]], C.ink, 6); circ(0, 6, 48, C.ink); circ(0, 0, 46, C.ink); circ(0, 0, 39, C.yel); text(String(i + 1), 0, 20, 58, C.ink); }, { s: k * 1.1, r: 0.12 * Math.sin(t * 5 + i) }); }); locks(t, "#3A1C63", "#8D4A9C");
  }

  // ---------- 5: five days ----------
  function five(t) {
    const n = Math.max(0, 5 - Math.floor(Math.max(0, t - w(5, 3)) / ((IFNOT - w(5, 3) + 0.5) / 5))), s = pr(t, w(5, 9) - 0.2, 0.35, E.io); if (s < 1) { g.save(); g.translate(-W * s, 0); bgd("sun"); ground(GY - 14, "#F2951B", "#FFDD88"); page(400, 760, 1.9 * (1 + 0.05 * hit(t, FIVE, 0.4)), 0.02 * Math.sin(t * 5), "DAYS LEFT", String(n), C.coral, { z: 128 }); bird("hornbill", 830, GY + 6, { t, s: 1.8, f: -1, look: [0.8, -0.2], shock: 0.3 + 0.14 * (5 - n), open: 0.2 + 0.12 * (5 - n), w: 0.7 + 0.5 * Math.sin(t * (6 + 3 * (5 - n))) }); locks(t, "#D97B12", "#FFBA3F"); g.restore(); }
    if (s > 0) { g.save(); g.translate(W * (1 - s), 0); bgd("red"); ground(GY - 14, "#7A1231", "#FF7A93"); const u = pr(t, SELLS - 0.1, 0.1, E.in); rect(-40, GY - 40, W + 80, 60, "#3E4470"); for (let i = 0; i < 14; i++) circ(mod(i * 86 + t * 150, 1204) - 60, GY - 10, 17, "#7A82B8"); const mv = (t - SELLS) * 150; sofa(190 + mv, GY - 42, 1.02, "#22B08C", "#178268"); tv(560 + mv, GY - 42, 0.95, t); [[190, 900, 0], [560, 740, 1]].forEach(([x, y, i]) => { const k = pr(t, SELLS - 0.08 + i * 0.1, 0.16, E.out); if (k > 0) stamp("SOLD", x + mv, y, 58, "#D7263D", k, -0.14 + 0.1 * i); }); officer(944, GY + 70, 1.6, { t, f: -1, look: [0.8, 0], open: u ? 0.7 : 0.2, board: 0 }); at2(850, 760, () => gavel(0, 0, 1.0, 0), { r: -0.9 + 0.9 * u }); ring(t, SELLS, 760, 860, 180, "#FFF6E3", 0.4); locks(t, "#5A0D26", "#CC3057"); g.restore(); }
  }

  // ---------- 6: some things are safe ----------
  function safe(t) {
    const c = pr(t, CLO - 0.05, 0.24, E.back), b = pr(t, BED - 0.05, 0.24, E.back), h = pr(t, HAND - 0.05, 0.24, E.back), tug = t > w(6, 9) - 0.1 ? 1 : 0; room(t, "blue", "#0B4A92", "#7CC2F8");
    const gl = (x, y, r, k) => { if (k > 0) { glow(x, y, r, "#FFF6E3", 0.4 * clamp(k)); } }; gl(210, 660, 260, c); at2(210, 560, () => { rect(-160, -8, 320, 14, "#7A3B12", 6); [[-104, C.coral, C.coralS], [0, C.yel, C.yelS], [104, "#FFF6E3", "#CFC9EE"]].forEach(([x, m, s], i) => at2(x, 6, () => { line([[0, 0], [0, 18]], C.ink, 5); poly([[-34, 18], [34, 18], [58, 52], [38, 70], [30, 58], [30, 136], [-30, 136], [-30, 58], [-38, 70], [-58, 52]], m); poly([[10, 18], [34, 18], [58, 52], [38, 70], [30, 58], [30, 136], [10, 136]], s); }, { r: 0.05 * Math.sin(t * 3 + i) })); });
    gl(330, 880, 330, b); at2(330, GY + 20, () => { ell(0, 4, 330, 18, "rgba(20,10,60,.3)"); rect(-320, -240, 44, 244, "#A9572A", 12); rect(276, -150, 40, 154, "#A9572A", 12); rect(-300, -96, 600, 66, "#8A4F24", 8); rect(-284, -146, 574, 66, "#FFF6E3", 22); rect(-272, -186, 130, 60, "#FFFDF6", 26); });
    bird("hornbill", 300, GY - 108, { t, s: 1.62, look: [0.9, tug ? 0 : -0.2], shock: tug * 0.5, open: 0.25 * tug, legs: false, w: -0.55, rot: tug * 0.04 * Math.sin(t * 22) }); at2(330, GY + 20, () => { rect(-130, -176, 426, 110, C.coral, 30); rect(-130, -100, 426, 36, C.coralS, 18); for (let i = 0; i < 4; i++) circ(-70 + i * 100, -140, 15, "#FFF6E3"); });
    const px = 556 + (tug ? 10 * Math.sin(t * 22) : 0), py = 780; gl(px + 80, py, 270, h); at2(px, py, () => { rect(-128, -9, 140, 20, C.ink, 9); ell(92, 8, 104, 32, C.ink); ell(92, 0, 92, 24, "#5C5FA8"); const jump = tug ? 0 : 90 * Math.abs(Math.sin(t * 4)); at2(92, -8 - jump, () => { ell(0, 0, 56, 17, "#FFF"); ell(6, -5, 20, 11, C.yel); }, { r: jump / 200 }); }, { r: -0.05 });
    const ox = lerp(1240, 900, pr(t, w(6, 0) - 0.1, 0.5, E.out)); officer(ox + (tug ? 10 * Math.sin(t * 22) : 0), GY + 40, 1.8, { t, f: -1, look: [0.9, 0], open: h ? 0.8 : 0.2, shock: h ? 0.8 : 0, board: 0, rot: tug ? 0.1 : 0, w: tug ? -0.2 : 1.6 });
    if (c > 0) tick(90, 706, 1.15 * c); if (b > 0) tick(620, GY - 60, 1.15 * b); if (h > 0) tick(px + 190, py - 96, 1.35 * h); locks(t, "#0B4A92", "#3590E3", { hop: h > 0 });
  }

  // ---------- 7: twelve months, then a lawyer ----------
  function months(t) {
    bgd("mint"); ground(GY - 14, "#0E6A4F", "#7FE8BE"); rect(96, 500, 700, 500, C.ink, 26); rect(108, 512, 676, 476, C.cream, 18); for (let i = 0; i < 12; i++) { const k = pr(t, w(7, 2) - 0.1 + i * 0.055, 0.2, E.back), x = 192 + (i % 4) * 168, y = 590 + Math.floor(i / 4) * 160; rect(x - 72, y - 66, 144, 138, "#E3DEF5", 14); if (k > 0) at2(x, y, () => { rect(-72, -66, 144, 138, "#27C46B", 14); coin(0, 2, 46, 1); }, { s: k }); }
    [0, 1].forEach((i) => { const a = Math.max(0, t - w(7, 7) - i * 0.17); const k = pr(t, w(7, 3) + 0.2 + i * 0.08, 0.2, E.back); if (k > 0) at2(900 + (i % 2 ? 34 : -20) * (a > 0 ? 1 : 0), 566 + i * 138 + 1500 * a * a, () => { rect(-66, -60, 132, 126, C.ink, 14); rect(-58, -52, 116, 110, "#9A9FC6", 10); text(String(13 + i), 0, 24, 66, C.ink); }, { s: k, r: a * 3 * (i % 2 ? 1 : -1) }); });
    bird("goose", 930, GY + 6, { t, s: 1.3, f: -1, look: [0.5, -0.9], shock: t > w(7, 7) ? 0.9 : 0, open: t > w(7, 7) ? 0.7 : 0.1, w: 0.7 + 0.4 * Math.sin(t * 14) }); locks(t, "#0E6A4F", "#4AC99B");
  }
  function callit(t) {
    const x = pr(t, SMITH - 0.05, 0.22, E.back), l = pr(t, CALL2 - 0.12, 0.4, E.out), go = pr(t, CALL2 - 0.15, 0.35, E.in); bgd("teal"); cloud(180, 560, 0.7, "#D8FBF4"); cloud(930, 540, 0.6, "#D8FBF4"); ground(GY - 14, "#2E9E66", "#7FE0A0"); at2(560 - 1000 * go, 0, () => { mole(0, GY + 4, 1.9, { t, look: [0.4, 0], open: 0.4 }); sign("LOCKSMITH", 0, GY - 92, 50, C.cream, C.ink); key(170, 760, 1.5, -0.5 + 0.15 * Math.sin(t * 7)); if (x > 0) cross(0, 700, 2.6 * x); });
    bird("goose", 170, GY + 6, { t, s: 1.7, look: [0.9, 0], open: 0.3 * Math.abs(Math.sin(t * 8)), w: l > 0 ? 0.3 + 0.4 * Math.sin(t * 12) : 1.7 }); if (l > 0) { lawyer(lerp(1300, 660, l), GY + 6, { t, s: 2.7, f: -1, look: [0.8, 0], open: 0.3 + 0.4 * Math.abs(Math.sin(t * 9)) }); } if (t > LAW - 0.05) { tick(960, 640, 1.7 * pr(t, LAW - 0.05, 0.22, E.back)); confetti(t, LAW, 660, 700, 26); } locks(t, "#1C7A4C", "#4BC27A", { hop: t > LAW });
  }

  // ---------- words, order ----------
  const HEADS = [
    [0, CHG - 0.35, "YOUR TENANT", 122, C.cream, { sub: "stopped paying", sc: C.yel, ss: 90, p: STOP }], [CHG - 0.3, BIG - 0.08, "YOU CHANGE", 118, C.cream, { sub: "the locks", at: w(1, 7), ss: 92, p: CHG }], [BIG, w(2, 0) - 0.3, "BIG MISTAKE", 124, C.yel, { p: MIS }],
    [w(2, 0) + 0.02, ONLY - 0.08, "THE TENANCY ENDS", 100, C.cream, { p: ENDS }], [ONLY, w(3, 0) - 0.3, "ONLY A COURT", 112, C.yel, { sub: "can make them leave", at: w(2, 8), sc: C.cream, ss: 76, p: CRT }],
    [w(3, 0) + 0.02, w(3, 4) - 0.08, "THROW THEM OUT?", 104, C.cream, { p: OUT }], [w(3, 4), w(4, 0) - 0.3, "THEY CAN SUE", 114, C.yel, { sub: "to get back in", at: w(3, 8), sc: C.cream, ss: 84, p: SUE }],
    [w(4, 0) + 0.02, ASK - 0.1, "WHAT CAN YOU DO?", 100, C.cream], [ASK, OFF - 0.3, "GET A WARRANT", 110, C.yel, { p: WAR }], [OFF, w(5, 0) - 0.3, "A COURT OFFICER", 102, C.cream, { sub: "lists the furniture", at: LISTS, ss: 78, p: LISTS }],
    [w(5, 0) + 0.02, w(5, 6) - 0.08, "FIVE DAYS", 126, C.yel, { sub: "to pay", at: w(5, 4), sc: C.cream, ss: 90, p: FIVE }], [w(5, 6), w(5, 9) - 0.12, "NOT PAID?", 124, C.cream], [w(5, 9) + 0.02, w(6, 0) - 0.3, "HE CAN SELL IT", 112, C.yel, { p: SELLS }],
    [w(6, 0) + 0.02, w(6, 5) - 0.08, "SOME THINGS", 114, C.cream, { sub: "are safe", at: w(6, 3), ss: 92, p: SAFE }], [w(6, 5), w(6, 7) - 0.06, "THEIR CLOTHES", 112, C.yel, { p: CLO }], [w(6, 7), w(6, 9) - 0.06, "THEIR BED", 124, C.yel, { p: BED }], [w(6, 9), w(7, 0) - 0.3, "EVEN THE THING", 104, C.cream, { sub: "in their hand", at: w(6, 12), ss: 88, p: HAND }],
    [w(7, 0) + 0.02, w(7, 7) - 0.08, "12 MONTHS OF RENT", 98, C.cream, { p: TWELVE }], [w(7, 7), CALL1 - 0.3, "SO DON’T WAIT", 112, C.yel, { p: WAIT }], [CALL1 + 0.02, CALL2 - 0.1, "NOT A LOCKSMITH", 102, C.cream, { p: SMITH }], [CALL2, FOL - 0.3, "CALL A LAWYER", 112, C.yel, { p: LAW }],
  ];
  const NOTES = [
    [w(2, 1), w(3, 0) - 0.35, ["Specific Relief Act 1950, Section 7(2)."]],
    [w(3, 2), w(4, 0) - 0.35, ["Specific Relief Act 1950, Section 8."]],
    [w(4, 6), w(5, 0) - 0.35, ["For unpaid rent. Distress Act 1951,", "Sections 5 to 9."]],
    [w(5, 1), w(6, 0) - 0.35, ["Unless the court stops the sale.", "Distress Act 1951, Section 9."]],
    [w(6, 1), w(7, 0) - 0.35, ["Clothes and bedding they need.", "Distress Act 1951, Section 8."]],
    [w(7, 1), FOL - 0.35, ["The 12 months before you apply. Section 5.", "Peninsular Malaysia. Not legal advice."]],
  ];
  film(hook, [[w(2, 0), stay], [w(3, 0), sued], [w(4, 0), ask, 0, 1], [OFF, lists, 1, 0, 0.3], [w(5, 0), five], [w(6, 0), safe, 0, 1], [w(7, 0), months], [CALL1, callit, 1, 0, 0.3], [FOL, (q) => hook(q - F), 0, -1, 0.5]]);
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
