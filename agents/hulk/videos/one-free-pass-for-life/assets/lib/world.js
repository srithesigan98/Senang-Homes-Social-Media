// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best.
// A golden ticket in a museum case -> sold for more, and the taxman brings a fork -> 30, 20 and 15 per cent of the pie -> nothing from year six -> the pass is used -> it flies away -> wait instead, and lock the pass up -> loops.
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
  const FREE = w(1, 3), PASS = w(1, 4), TAX1 = w(1, 7), ONE1 = w(1, 8), LIFE = w(1, 12), SELL = w(2, 0), MORE = w(2, 4), PAID = w(2, 7), MAN = w(2, 10), SLICE = w(2, 13);
  const THREE = w(3, 3), HE = w(3, 5), P30 = w(3, 7), GAIN = w(3, 11), Y4 = w(3, 12), P20 = w(3, 14), Y5 = w(3, 15), P15 = w(3, 17), SIX = w(4, 3), NIL = w(4, 4), WAIT = w(5, 1), THATS = w(5, 4), PASS5 = w(5, 7), USE = w(5, 10), HOME5 = w(5, 14), TAX5 = w(5, 17), GONE = w(5, 22);
  const USED = w(6, 3), CANT6 = w(6, 5), BACK = w(6, 9), NEVER = w(6, 12), ANOT = w(6, 14), WASTE = w(7, 2), KEPT = w(7, 6), YR6 = w(7, 11), FREE7 = w(7, 14), SAVE = w(7, 15), PASS7 = w(7, 17);

  // ---------- a golden ticket, a taxman, a pie ----------
  function ticket(x, y, s, o = {}) { const t = o.t || 0, br = 0.014 * Math.sin(t * 3 + (o.b || 0)), sk = o.shock || 0, lk = o.look || [0, 0], bl = Math.max(blink(t, o.b || 0), o.lid || 0), u = o.used || 0, A = mix(C.yel, "#B9B5D6", u), D = mix(C.yelS, "#8E8AB8", u), L = mix("#FFE58A", "#DAD7EE", u); at2(x, y, () => {
      const run = o.run || 0; if (!o.nolegs) [-52, 52].forEach((q, i) => { const a = run ? Math.sin(t * 14 + i * Math.PI) * 18 : 0; line([[q, -50], [q + a, -4]], C.ink, 13); ell(q + a + 9, -2, 24, 10, "#8E2340"); });
      const body = (g0) => { g.beginPath(); g.moveTo(-150 - g0, -218 - g0); g.lineTo(150 + g0, -218 - g0); g.lineTo(150 + g0, -162); g.arc(150 + g0, -134, 27 - g0, -Math.PI / 2, Math.PI / 2, true); g.lineTo(150 + g0, -46 + g0); g.lineTo(-150 - g0, -46 + g0); g.lineTo(-150 - g0, -106); g.arc(-150 - g0, -134, 27 - g0, Math.PI / 2, -Math.PI / 2, true); g.closePath(); };
      body(9); g.lineJoin = "round"; g.lineWidth = 10; g.strokeStyle = C.ink; g.stroke(); fill(C.ink); body(0); fill(A); clip(() => body(0), () => { rect(96, -230, 70, 200, D); rect(-160, -222, 330, 16, L); for (let i = 0; i < 9; i++) rect(88, -210 + i * 20, 5, 11, C.ink, 2); });
      if (o.face !== 0) { [-34, 34].forEach((q) => { const e = q - 26; circ(e, -148, 24 + 4 * sk, "#FFF"); circ(e + lk[0] * 9, -148 + lk[1] * 9, 13 - 3 * sk, C.ink); circ(e + lk[0] * 9 + 4, -153 + lk[1] * 9, 4.5, "#FFF"); if (sk < 0.4 && bl > 0) clip(() => { g.beginPath(); g.arc(e, -148, 25, 0, TAU); }, () => rect(e - 27, -175, 54, 54 * bl, D)); }); [-88, 38].forEach((q) => ell(q, -118, 14, 9, "rgba(255,90,90,.4)")); if (o.open) ell(-26, -104, 14, 5 + 15 * o.open, "#8E2340"); else { g.beginPath(); (o.mood ?? 1) > 0 ? g.arc(-26, -116, 20, 0.3, Math.PI - 0.3) : g.arc(-26, -88, 18, Math.PI + 0.4, -0.4); g.lineWidth = 8; g.lineCap = "round"; g.strokeStyle = C.ink; g.stroke(); } text("FREE PASS", -28, -58, 32, C.ink); }
      if (o.arms) [-1, 1].forEach((q) => { const h = 46 * o.arms + 14 * Math.sin(t * 14 + q); line([[q * 156, -100], [q * 204, -112 - h]], C.ink, 13); circ(q * 206, -118 - h, 16, "#FFF6E3"); });
    }, { sx: s * (o.f || 1) * (1 + br), sy: s * (1 - br) * (1 - (o.sq || 0)), r: o.r || 0 }); }
  const tickets = (t, c, l, o = {}) => { rect(-40, 1310, W + 80, 700, c); rect(-40, 1310, W + 80, 14, l); [[1596, 4, 0.72], [1866, 3, 0.98]].forEach(([y, n, z], r) => { for (let i = 0; i < n; i++) { const st = W / n, x = st * (i + 0.5); ell(x, y, 150 * z, 12 * z, "rgba(20,10,60,.25)"); ticket(x, y - (o.hop ? 34 * Math.abs(Math.sin(t * 7 + i * 0.9)) : 0), z, { t: t + 40, b: i + r * 4, look: [0.5 * Math.sin(t * 0.9 + i), -0.7], shock: o.shock || 0, open: o.shock ? 0.6 : 0, mood: o.mood, arms: o.hop ? 1 : 0, used: o.used || 0, r: 0.03 * Math.sin(t * 2 + i) }); } }); };
  const taxman = (x, y, s, o = {}) => { const t = o.t || 0, f = o.f || 1; at2(x, y - (o.air || 0), () => { bird("king", 0, 0, { t, look: [0.8, 0], ...o, s: 1, f: 1, air: 0 }); const br = Math.sin(t * 2.6 + 5.4) * 0.012; at2(12, -124 * (1 - br), () => { rect(-52, -11, 112, 14, C.ink, 7); g.beginPath(); g.moveTo(-36, -8); g.quadraticCurveTo(-38, -58, 4, -58); g.quadraticCurveTo(46, -58, 44, -8); g.closePath(); fill(C.ink); rect(-36, -20, 80, 10, C.coral); }, { r: -0.05 }); if (o.bib) { poly([[2, -78], [54, -78], [44, -26], [28, -14], [10, -26]], "#FFFDF6"); [0, 1].forEach((i) => line([[14, -62 + i * 18], [44, -62 + i * 18]], C.coral, 5)); } else at2(30, -72, () => { poly([[0, 0], [-19, -12], [-19, 12]], "#8E2340"); poly([[0, 0], [19, -12], [19, 12]], "#8E2340"); circ(0, 0, 6, "#D93A55"); }); if (o.fork) at2(74, -52, () => { rect(-5, -20, 10, 100, "#C5C9E6", 4); [-15, 0, 15].forEach((q) => rect(q - 4, -68, 8, 50, "#C5C9E6", 4)); rect(-19, -28, 38, 14, "#C5C9E6", 7); }, { r: 0.16 * Math.sin(t * 9), s: o.fork }); }, { sx: s * f, sy: s }); };
  function pie(x, y, r, pct, out, o = {}) { const a0 = -Math.PI / 2, a1 = a0 + TAU * pct, S2 = (b0, b1, dx, dy, eaten) => { if (eaten >= 1) return; const p = (q) => { g.beginPath(); if (b1 - b0 < 6.28) g.moveTo(0, 0); g.arc(0, 0, q, b0, b1); g.closePath(); }; at2(x + dx, y + dy, () => { g.save(); g.translate(0, 24); p(r); fill("#A9572A"); g.restore(); p(r); fill("#E8A04A"); p(r * 0.86); fill("#FFD84D"); clip(() => p(r * 0.86), () => { for (let i = 0; i < 11; i++) { const q = 0.35 + 0.55 * rnd(i + 3), a = i * 0.571 * TAU / 3.6; circ(Math.cos(a) * r * q * 0.92, Math.sin(a) * r * q * 0.92, r * 0.085, C.coral); circ(Math.cos(a) * r * q * 0.92 - 4, Math.sin(a) * r * q * 0.92 - 5, r * 0.035, "#FF9DB5"); } }); p(r); g.lineJoin = "round"; g.lineWidth = 7; g.strokeStyle = C.ink; g.stroke(); }, { s: 1 - eaten }); };
    ell(x, y + 34, r + 48, r + 40, "rgba(20,10,60,.28)"); circ(x, y + 22, r + 42, "#CFC9EE"); circ(x, y + 14, r + 42, "#FFFDF6"); circ(x, y + 14, r + 22, "#E3DEF5"); if (pct > 0) { const m = (a0 + a1) / 2; S2(a1, a0 + TAU, 0, 0, 0); S2(a0, a1, Math.cos(m) * 74 * out + (o.tx || 0) * (o.eat || 0), Math.sin(m) * 74 * out + (o.ty || 0) * (o.eat || 0), o.eat || 0); } else S2(0, TAU - 0.0001, 0, 0, 0); }
  const yrs = (x, y, s, n, c = C.coral, r = 0) => at2(x, y, () => { rect(-96, -100, 192, 204, C.ink, 20); rect(-87, -91, 174, 186, "#FFF6E3", 13); rect(-87, -91, 174, 56, c, 13); text("YEAR", 0, -50, 38, "#FFF"); text(String(n), 0, 74, 106, C.ink); }, { s, r });
  const cost = (x, y, n, s) => { for (let i = 0; i < n; i++) at2(x + 4 * Math.sin(i * 2.4), y - i * 24 * s, () => { ell(0, 8, 74, 25, "#B87E14"); ell(0, 0, 74, 25, C.yel); ell(0, 0, 50, 15, C.yelS); }, { s }); };

  // ---------- 1: the pass in the museum ----------
  function hook(t) {
    const T = t + 31, j = t > 0 ? hit(t, FREE, 0.5) : 0, o = pr(t, ONE1 - 0.06, 0.18, E.out), b = t > FREE ? 26 * Math.abs(Math.sin((t - FREE) * 7)) * (t < ONE1 ? 1 : 0.4) : 0; bgd("vio"); g.save(); g.globalAlpha *= 0.34; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * TAU / 12 / F * 6; poly([[640, 730], [640 + Math.cos(a) * 1200, 730 + Math.sin(a) * 1200], [640 + Math.cos(a + 0.26) * 1200, 730 + Math.sin(a + 0.26) * 1200]], "#8E75E0"); } g.restore(); ground(GY - 14, "#2C1A78", "#8E75E0");
    rect(410, GY - 150, 460, 142, C.ink, 12); rect(420, GY - 140, 440, 124, "#FFF6E3", 8); rect(390, GY - 176, 500, 36, C.ink, 12); rect(398, GY - 168, 484, 20, C.yel, 8); text("ONE PER LIFE", 640, GY - 58, 58, C.ink); rect(440, GY - 220, 400, 50, "#D93A55", 24); rect(440, GY - 220, 400, 18, "#FF7A93", 10); ticket(640, GY - 206 - b, 1.16, { t: T, look: [t > ONE1 ? 0 : -0.7, 0], arms: t > FREE ? 1 : 0, open: t > FREE && t < ONE1 ? 0.6 : 0, sq: 0.12 * j + 0.16 * (t > 0 ? hit(t, ONE1, 0.5) : 0) });
    rect(384, 496, 512, GY - 676, "rgba(255,255,255,.1)", 14); g.lineWidth = 7; g.strokeStyle = "rgba(255,255,255,.55)"; box(384, 496, 512, GY - 676, 14); g.stroke(); poly([[420, 520], [500, 520], [420, 660]], "rgba(255,255,255,.35)"); bird("goose", 176, GY + 10, { t: T, s: 1.75, look: [0.9, -0.4], shock: t > 0 ? 0.8 * pr(t, FREE - 0.05, 0.2) : 0, open: t > FREE ? 0.5 : 0, w: t > FREE ? 1.1 + 0.4 * Math.sin(t * 12) : -0.2 });
    if (o > 0) ring(t, ONE1, 640, 800, 420, C.yel, 0.6); tickets(t, "#20105E", "#573ABD", { hop: t > FREE && t < ONE1 });
  }

  // ---------- 2: sell for more ----------
  function sell(t) {
    const up = clamp((t - MORE + 0.35) / (PAID - MORE + 0.2)), n = 3 + Math.round(4 * up), tm = pr(t, w(2, 9) - 0.15, 0.35, E.back), sd = pr(t, SELL + 0.05, 0.25, E.back); bgd("blue"); cloud(150, 560, 0.7, "#E4F3FF"); cloud(900, 540, 0.6, "#E4F3FF"); home(300, GY - 8, 1.28, { t, look: [0.9, 0], mood: tm ? 0.2 : 1.2, blink: blink(t, 0.4), sq: 0.1 * hit(t, SELL, 0.4), roof: "#7B5BD6", roofS: "#5A3FB0" }); ground(GY - 14, "#2E9E66", "#7FE0A0"); sign("SOLD", 300, GY - 330, 66, "#D7263D", "#FFF", { s: sd, r: -0.05 + 0.02 * Math.sin(t * 5) });
    cost(640, GY - 14, 3, 1.05); if (up > 0) cost(640, GY - 14 - 3 * 25.2, n - 3, 1.05); if (up > 0) at2(640, 0, () => { const y0 = GY - 14 - 2.5 * 25.2, y1 = GY - 14 - (n - 0.4) * 25.2; line([[104, y0], [122, y0], [122, y1], [104, y1]], C.yel, 9); sign("GAIN", 0, y1 - 62, 48, C.yel, C.ink, { s: pr(t, PAID - 0.2, 0.25, E.back) }); }); if (up <= 0) sign("PAID", 640, GY - 150, 46, C.cream, C.ink, { s: pr(t, w(2, 1), 0.25, E.back) });
    if (tm > 0) taxman(lerp(1320, 930, tm), GY + 12, 1.85, { t, f: -1, look: [0.8, -0.1], open: 0.3 + 0.5 * Math.abs(Math.sin(t * 9)), bib: 1, fork: 1, air: 14 * Math.abs(Math.sin(t * 9)) }); tickets(t, "#0B4A92", "#3590E3", { shock: tm });
  }

  // ---------- 3: thirty, twenty, fifteen ----------
  const PX = 540, PY = 760, PR = 188;
  function rates(t) {
    const st = t < Y4 - 0.05 ? 0 : t < Y5 - 0.05 ? 1 : 2, at = [P30, P20, P15][st], pct = [0.3, 0.2, 0.15][st], out = pr(t, at - 0.12, 0.25, E.back), eat = pr(t, [GAIN + 0.05, P20 + 0.42, P15 + 0.3][st], 0.28, E.in), yk = [w(3, 1), Y4, Y5][st], big1 = pr(t, at - 0.05, 0.22, E.back); bgd("red"); g.save(); g.globalAlpha *= 0.22; for (let i = 0; i < 12; i++) { const q = i / 12 * TAU + t * 0.25; poly([[PX, PY], [PX + Math.cos(q) * 1300, PY + Math.sin(q) * 1300], [PX + Math.cos(q + 0.26) * 1300, PY + Math.sin(q + 0.26) * 1300]], "#FF7A93"); } g.restore();
    pie(PX, PY, PR, pct, out, { eat, tx: 300, ty: 120 }); sign("GAIN", PX - 78, PY + 40, 46, C.cream, C.ink, {}); taxman(938, GY + 40, 1.6, { t, f: -1, look: [0.8, -0.1], bib: 1, fork: 1, open: out && !eat ? 0.9 : eat ? 0.5 * Math.abs(Math.sin(t * 22)) : 0.2, sq: 0.1 * hit(t, [GAIN + 0.3, P20 + 0.65, P15 + 0.55][st], 0.4) }); if (st === 0) [1, 2, 3].forEach((n, i) => yrs(78 + i * 114, 586, 0.56 * pr(t, lerp(w(3, 1), THREE, i / 2) - 0.08, 0.25, E.back), n, C.coral, -0.04 + i * 0.03)); else yrs(148, 640, 1.0 * pr(t, yk - 0.05, 0.25, E.back), 3 + st, ["", "#7B5BD6", "#1F78D1"][st], -0.05);
    if (big1 > 0) at2(906, 604, () => { big(Math.round(pct * 100) + "%", 0, 40, 132, C.yel); }, { s: big1 * (1 + 0.08 * hit(t, at + 0.15, 0.4)), r: 0.05 }); bird("goose", 130, GY + 40, { t, s: 1.5, look: [0.9, -0.1], shock: out && !eat ? 1 : 0, open: out ? 0.5 : 0.1 }); tickets(t, "#5A0D26", "#CC3057", { shock: out > 0 && eat < 1 ? 0.8 : 0 });
  }

  // ---------- 4: nothing ----------
  function nil(t) {
    const no = pr(t, NIL - 0.05, 0.22, E.back); bgd("mint"); ground(GY - 14, "#0E8A5F", "#7FE8BE"); yrs(148, 620, 1.05 * pr(t, SIX - 0.35, 0.25, E.back), 6, "#178268", -0.05); pie(500, 780, 176, 0, 0); sign("GAIN", 500, 784, 52, C.cream, C.ink, {}); if (no > 0) { at2(890, 604, () => big("0%", 0, 40, 146, C.yel), { s: no, r: 0.05 }); confetti(t, NIL, 500, 640, 26); } taxman(930, GY + 40, 1.62, { t, f: -1, look: [0.8, no ? 0.5 : -0.1], bib: 1, fork: no ? 0 : 1, lid: no ? 0.4 : 0, open: no ? 0 : 0.7, rot: -0.05 * no }); if (no > 0) [0, 1].forEach((i) => { const q = mod(t * 0.8 + i / 2, 1); ell(812 + 10 * i, 850 + 140 * q, 8, 13, "#BFE9FF"); }); bird("goose", 150, GY + 34, { t, s: 1.7, look: [0.9, -0.2], open: no ? 0.6 : 0.1, w: no ? 1.4 + 0.3 * Math.sin(t * 14) : 0, air: no ? 24 * Math.abs(Math.sin(t * 9)) : 0 }); tickets(t, "#0E6A4F", "#4AC99B", { hop: no > 0 });
  }

  // ---------- 5: using it ----------
  function wait(t) {
    const p = pr(t, PASS5 - 0.2, 0.35, E.back); bgd("dusk"); ground(GY - 14, "#4A2C76", "#8D4A9C"); [1, 2, 3, 4, 5, 6].forEach((n, i) => { const x = 130 + i * 164, on = i < 2; yrs(x, 590 + 8 * Math.sin(t * 3 + i), 0.78, n, on ? C.coral : i === 5 ? "#178268" : "#7B5BD6", 0.04 * Math.sin(t * 2 + i)); if (on) at2(x, 612, () => { line([[-46, -40], [46, 44]], "#D7263D", 15); line([[46, -40], [-46, 44]], "#D7263D", 15); }, { s: 0.9 }); }); home(560, GY - 8, 0.94, { t, look: [-0.8, 0.2], mood: 0, blink: blink(t, 0.4), roof: "#7B5BD6", roofS: "#5A3FB0" }); bird("goose", 246, GY + 10, { t, s: 1.75, look: [p ? 0.9 : 0.3, p ? 0 : -0.8], lid: p ? 0 : 0.35, open: p ? 0.6 : 0.2, w: p ? 1 : -0.3 }); if (p > 0) { glow(872, 860, 300, "#FFE27A", 0.5 * clamp(p)); ticket(lerp(1400, 872, p), GY + 8, 1.12, { t, look: [-0.8, 0], arms: 1, run: p < 1 ? 1 : 0, open: 0.5 }); } tickets(t, "#3A1C63", "#8D4A9C", { hop: p > 0 });
  }
  function use(t) {
    const sl = pr(t, HOME5 - 0.1, 0.18, E.out), gn = clamp((t - TAX5 - 0.05) / 0.6), poofed = t > GONE - 0.25; bgd("sun"); ground(GY - 14, "#F2951B", "#FFDD88"); home(350, GY - 8, 1.46, { t, look: [0.9, 0], mood: sl ? 1.3 : 0.4, blink: blink(t, 0.4), sq: 0.14 * hit(t, HOME5, 0.4) }); at2(lerp(-240, 350, pr(t, USE - 0.05, 0.4, E.out)), lerp(660, 700, sl), () => ticket(0, 90, sl ? 0.96 : 1.1, { t, nolegs: 1, look: [0.8, 0], open: sl ? 0 : 0.4, r: sl ? -0.1 : 0.05 * Math.sin(t * 6) }), {}); if (sl > 0) ring(t, HOME5, 350, 720, 340, C.yel, 0.45);
    if (!poofed) { at2(690, 742 + 10 * Math.sin(t * 6), () => { rect(-104, -78, 208, 156, C.ink, 20); rect(-95, -69, 190, 138, "#D93A55", 14); text("TAX", 0, 28, 84, "#FFF"); }, { s: 1 + 0.06 * Math.sin(t * 20) * (gn > 0 ? 1 : 0), r: 0.05 }); } puff(t, GONE - 0.25, 690, 742, 200, "#FFF6E3"); taxman(944, GY + 14, 1.7, { t, f: -1, look: [0.8, 0], bib: 1, shock: poofed ? 1 : 0, open: poofed ? 0.8 : 0.2 }); tickets(t, "#D97B12", "#FFBA3F", { hop: poofed });
  }

  // ---------- 6: used up ----------
  function used(t) {
    const u = pr(t, USED - 0.08, 0.16, E.out), fly = E.in(clamp((t - CANT6 + 0.1) / (BACK - CANT6 + 0.75))), emp = pr(t, w(6, 10) - 0.05, 0.3, E.io); bgd("night"); ground(GY - 14, "#141A55", "#4E5AC0"); const y = lerp(GY + 4, GY - 170, Math.min(1, fly * 2.4)) - (fly > 0 ? 14 * Math.sin(t * 5) : 0), x = lerp(620, 1500, fly); if (x < 1480) { g.save(); g.globalAlpha *= 1 - 0.5 * fly; if (fly > 0) [-1, 1].forEach((q) => at2(x + q * 170, y - 150, () => { for (let i = 0; i < 3; i++) ell(q * (36 + i * 12), i * 22 - 20, 54 - i * 10, 17, "#FFF", q * (-0.5 - 0.5 * Math.sin(t * 18))); })); ticket(x, y, 1.42, { t, used: u, mood: u ? -1 : 1, look: [u ? 0 : -0.7, u ? 0.5 : 0], lid: u ? 0.35 : 0, nolegs: fly > 0, open: 0 }); if (u > 0) at2(x - 20, y - 170, () => stamp("USED", 0, 0, 104, "#D7263D", u, -0.16)); g.restore(); if (fly > 0.02) { g.beginPath(); g.ellipse(x, y - 356, 66, 18, 0, 0, TAU); g.lineWidth = 13; g.strokeStyle = C.yel; g.stroke(); } }
    if (emp > 0) at2(0, 500 * (1 - emp), () => { rect(440, GY - 150, 460, 142, C.ink, 12); rect(450, GY - 140, 440, 124, "#FFF6E3", 8); rect(420, GY - 176, 500, 36, C.ink, 12); rect(428, GY - 168, 484, 20, C.yel, 8); text("NO MORE", 670, GY - 56, 68, "#D7263D"); rect(470, GY - 220, 400, 50, "#8E2340", 24); rect(414, 520, 512, GY - 700, "rgba(255,255,255,.1)", 14); g.lineWidth = 7; g.strokeStyle = "rgba(255,255,255,.55)"; box(414, 520, 512, GY - 700, 14); g.stroke(); for (let i = 0; i < 4; i++) { const a = i / 3 * Math.PI / 2; line([[418, 524], [418 + Math.cos(a) * 130, 524 + Math.sin(a) * 130]], "rgba(255,255,255,.7)", 3); } [50, 84, 116].forEach((r) => { g.beginPath(); for (let i = 0; i < 4; i++) { const a = i / 3 * Math.PI / 2; g[i ? "lineTo" : "moveTo"](418 + Math.cos(a) * r, 524 + Math.sin(a) * r); } g.lineWidth = 3; g.strokeStyle = "rgba(255,255,255,.7)"; g.stroke(); }); if (t > ANOT - 0.1) cross(670, 690, 2.0 * pr(t, ANOT - 0.1, 0.2, E.back)); });
    bird("goose", 180, GY + 10, { t, s: 1.75, look: [0.8, fly > 0 && emp < 0.5 ? -0.9 : 0], shock: u && !emp ? 1 : 0, lid: emp ? 0.4 : 0, open: fly > 0 && !emp ? 0.8 : 0.1, w: fly > 0 && !emp ? 1.6 + 0.3 * Math.sin(t * 16) : 0, air: fly > 0 && !emp ? 30 * Math.abs(Math.sin(t * 8)) : 0 }); tickets(t, "#0B1040", "#3A46A8", { shock: u, mood: -1 });
  }

  // ---------- 7: save it ----------
  function kept(t) {
    const go = clamp((t - KEPT + 0.2) / (YR6 - KEPT + 0.2)), n = Math.max(1, Math.round(1 + 5 * go)), fr = pr(t, FREE7 - 0.08, 0.2, E.back); bgd("teal"); cloud(170, 560, 0.7, "#D8FBF4"); home(560, GY - 8, 1.5, { t, look: [0, 0], mood: 1.2, blink: blink(t, 0.4), roof: "#22B08C", roofS: "#178268" }); for (let i = 0; i < n; i++) { const x = 350 + i * 82; line([[x, GY - 6], [x, GY - 6 - 60 * clamp(go * 6 - i + 0.4)]], "#1B9872", 9); circ(x, GY - 66, 22 * clamp(go * 6 - i + 0.4), [C.coral, C.yel, "#FF9DB5"][i % 3]); circ(x, GY - 66, 9 * clamp(go * 6 - i + 0.4), "#FFF6E3"); } ground(GY - 14, "#2E9E66", "#7FE0A0"); yrs(926, 640, 1.12 * (1 + 0.06 * hit(mod(go * 5, 1), 0, 0.4) * (go > 0 && go < 1 ? 1 : 0)), n, n > 5 ? "#178268" : C.coral, 0.05); bird("goose", 156, GY + 10, { t, s: 1.7, look: [0.9, -0.1], open: fr ? 0.6 : 0.2, w: fr ? 1.4 + 0.3 * Math.sin(t * 14) : -0.3 }); if (fr > 0) { stamp("0% TAX", 560, 720, 100, "#178268", pr(t, FREE7 - 0.08, 0.16, E.out), -0.1); confetti(t, FREE7, 560, 640, 24); } tickets(t, "#1C7A4C", "#4BC27A", { hop: fr > 0 });
  }
  function save(t) {
    const d = pr(t, PASS7 + 0.05, 0.3, E.io), inn = pr(t, SAVE, 0.4, E.io); bgd("vio"); ground(GY - 14, "#2C1A78", "#8E75E0"); at2(620, GY - 10, () => { [-190, 190].forEach((q) => rect(q - 30, -14, 60, 26, C.ink, 6)); rect(-260, -500, 520, 492, C.ink, 40); rect(-248, -488, 496, 468, "#474DA3", 32); rect(-206, -446, 412, 384, C.ink, 22); rect(-196, -436, 392, 364, "#1B2060", 16); if (d < 1) { ticket(lerp(-420, 0, inn), -92 - 90 * Math.sin(inn * Math.PI), 1.1, { t, look: [0, 0], lid: clamp(inn * 2 - 1), nolegs: inn > 0.9 }); } if (d > 0) { rect(-206, -446, 412 * d, 384, "#6E74C8", 22); if (d > 0.7) { circ(0, -254, 84, C.ink); circ(0, -254, 72, C.yel); at2(0, -254, () => { [0, 1, 2].forEach((i) => { g.save(); g.rotate(i * Math.PI / 3); rect(-94, -9, 188, 18, C.ink, 9); g.restore(); }); circ(0, 0, 32, C.ink); circ(0, 0, 20, C.yelS); }, { r: (t - PASS7) * 6 * (t < FOL - 0.3 ? 1 : 0) }); } } }); if (d >= 1) zzz(840, 600, t); bird("goose", 160, GY + 10, { t, s: 1.75, look: [0.9, -0.2], open: 0.3, w: d ? 1.2 : 0.7 }); tickets(t, "#20105E", "#573ABD");
  }

  // ---------- words, order ----------
  const HEADS = [
    [0, ONE1 - 0.12, "ONE FREE PASS", 110, C.cream, { sub: "on this tax", sc: C.yel, ss: 90, p: PASS }], [ONE1, w(2, 0) - 0.3, "ONE", 134, C.yel, { sub: "in your whole life", at: w(1, 9), sc: C.cream, ss: 82, p: LIFE }],
    [w(2, 0) + 0.02, w(2, 8) - 0.08, "SELL FOR MORE", 112, C.cream, { sub: "than you paid", at: w(2, 5), ss: 88, p: MORE }], [w(2, 8), w(3, 0) - 0.3, "THE TAXMAN", 118, C.yel, { sub: "wants a slice", at: w(2, 11), sc: C.cream, ss: 88, p: SLICE }],
    [w(3, 0) + 0.02, HE - 0.08, "FIRST 3 YEARS", 114, C.cream, { p: THREE }], [HE, Y4 - 0.12, "30% OF THE GAIN", 104, C.yel, { p: P30 }], [Y4, Y5 - 0.12, "YEAR 4: 20%", 114, C.yel, { p: P20 }], [Y5, w(4, 0) - 0.3, "YEAR 5: 15%", 114, C.yel, { p: P15 }],
    [w(4, 0) + 0.02, NIL - 0.1, "FROM YEAR 6?", 114, C.cream, { p: SIX }], [NIL, w(5, 0) - 0.3, "NOTHING", 128, C.yel, { p: NIL }],
    [w(5, 0) + 0.02, THATS - 0.1, "CAN’T WAIT?", 118, C.cream, { p: WAIT }], [THATS, USE - 0.25, "THAT’S WHAT", 114, C.cream, { sub: "the pass is for", at: w(5, 6), ss: 88, p: PASS5 }], [USE, w(5, 15) - 0.08, "USE IT", 128, C.yel, { sub: "on one home", at: w(5, 12), sc: C.cream, ss: 92, p: HOME5 }], [w(5, 15), w(6, 0) - 0.3, "THE TAX IS", 118, C.cream, { sub: "gone", at: GONE - 0.05, ss: 104, p: GONE }],
    [w(6, 0) + 0.02, CANT6 - 0.1, "IT’S USED UP", 116, C.cream, { p: USED }], [CANT6, w(6, 10) - 0.1, "NO TAKING IT BACK", 98, C.cream, { p: BACK }], [w(6, 10), w(7, 0) - 0.3, "YOU NEVER GET", 110, C.yel, { sub: "another", at: ANOT - 0.05, sc: C.cream, ss: 98, p: ANOT }],
    [w(7, 0) + 0.02, w(7, 4) - 0.1, "DON’T WASTE IT", 110, C.cream, { p: WASTE }], [w(7, 4), w(7, 12) - 0.1, "KEPT YOUR HOME", 104, C.cream, { sub: "till year six?", at: w(7, 9), ss: 88, p: YR6 }], [w(7, 12), SAVE - 0.12, "ALREADY FREE", 116, C.yel, { p: FREE7 }], [SAVE, FOL - 0.3, "SAVE THE PASS", 112, C.yel, { p: PASS7 }],
  ];
  const NOTES = [
    [w(1, 5), w(2, 0) - 0.35, ["Real property gains tax. For citizens", "and permanent residents."]],
    [w(2, 3), w(3, 0) - 0.35, ["Only on the gain, not the whole price."]],
    [w(3, 1), w(4, 0) - 0.35, ["Citizens and permanent residents.", "Real Property Gains Tax Act 1976, Schedule 5."]],
    [w(4, 0) + 0.1, w(5, 0) - 0.35, ["Citizens and permanent residents."]],
    [w(5, 4), w(6, 0) - 0.35, ["A home for living in, chosen in writing.", "Section 8 and Schedule 3."]],
    [w(6, 1), w(7, 0) - 0.35, ["Schedule 3, paragraph 9."]],
    [w(7, 1), FOL - 0.35, ["You still file the tax forms.", "General information, not tax advice."]],
  ];
  film(hook, [[w(2, 0), sell], [w(3, 0), rates, 0, 1], [w(4, 0), nil], [w(5, 0), wait], [USE, use, 1, 0, 0.3], [w(6, 0), used, 0, 1], [w(7, 0), kept], [SAVE, save, 1, 0, 0.3], [FOL, (q) => hook(q - F), 0, -1, 0.5]]);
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
