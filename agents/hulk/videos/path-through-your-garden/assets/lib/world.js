// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best.
// A path rolls out past the deck chair -> land with no road -> the land office draws the lines -> cars? animals? -> it stays on the title -> you get paid -> two things to check -> loops.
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
  const PATH = w(1, 5), THRU = w(1, 6), GARD = w(1, 9), EVEN = w(1, 10), NO = w(1, 14);
  const NOROAD = w(2, 5), STUCK = w(2, 8), OTHER = w(2, 10), ASKS = w(3, 3), DRAW = w(3, 10), ROAD = w(3, 16), RIVER = w(3, 19), RAIL = w(3, 23), STN = w(3, 24);
  const DECIDE = w(4, 4), CARS = w(4, 6), ANIM = w(4, 10), TITLE = w(5, 5), SELL = w(5, 6), STAYS = w(5, 12), NEWS = w(6, 2), PAID = w(6, 5), CHECK = w(7, 5), IN = w(7, 12), THROUGH = w(7, 18);

  // ---------- goat, bicycle, car, plots ----------
  function goat(x, y, s, o = {}) { const t = o.t || 0, wk = o.walk || 0, ph = t * 13 + (o.ph || 0); at2(x, y - 7 * wk * Math.abs(Math.sin(ph)), () => { ell(0, 6 + 7 * wk * Math.abs(Math.sin(ph)), 92, 11, "rgba(20,10,60,.25)");
      [[-52, 1], [44, 1], [-34, 0], [62, 0]].forEach(([q, f], i) => { const a = wk * 20 * Math.sin(ph + i * 1.6); line([[q, -50], [q + a, -4]], f ? "#CFC9EE" : "#FFFDF6", 17); ell(q + a, -2, 11, 6, C.ink); }); ell(0, -88, 86, 50, "#FFFDF6"); ell(-8, -66, 70, 28, "#E3DEF5"); [[-60, -108], [-20, -128], [26, -124]].forEach(([a, b]) => circ(a, b, 24, "#FFFDF6")); poly([[-82, -108], [-116, -134], [-90, -84]], "#FFFDF6");
      at2(84, -146, () => { poly([[-14, -34], [-34, -92], [-6, -78], [6, -36]], "#C98242"); poly([[10, -36], [2, -96], [28, -74], [28, -34]], "#A9572A"); poly([[-22, -18], [-66, -8], [-26, 6]], "#CFC9EE"); g.beginPath(); g.moveTo(-26, -30); g.quadraticCurveTo(10, -52, 38, -24); g.lineTo(62, 14); g.quadraticCurveTo(58, 34, 34, 34); g.quadraticCurveTo(-18, 34, -26, -30); fill("#FFFDF6"); circ(14, -10, 15, C.ink); circ(14, -10, 11, "#FFF"); circ(17 + 3 * ((o.look || [0])[0]), -10 + 4 * ((o.look || [0, 0])[1] || 0), 6, C.ink); ell(52, 12, 5, 4, "#FF9DB5"); if (o.open) ell(44, 28, 12, 4 + 11 * o.open, "#8E2340"); else line([[36, 26], [54, 24]], C.ink, 4); poly([[20, 32], [36, 34], [26, 66]], "#CFC9EE"); }, { r: o.head || 0 });
    }, { sx: s * (o.f || 1), sy: s, r: o.r || 0 }); }
  function bike(x, y, s, t, k = "goose", o = {}) { at2(x, y - 5 * Math.abs(Math.sin(t * 9)), () => { ell(0, 6, 170, 11, "rgba(20,10,60,.25)"); [-104, 104].forEach((q) => { g.beginPath(); g.arc(q, -58, 54, 0, TAU); g.lineWidth = 13; g.strokeStyle = C.ink; g.stroke(); for (let i = 0; i < 4; i++) at2(q, -58, () => line([[-50, 0], [50, 0]], "#C5C9E6", 3), { r: t * 9 + i * Math.PI / 4 }); circ(q, -58, 9, C.ink); }); line([[-104, -58], [-30, -138], [70, -138], [0, -58], [-104, -58]], C.coral, 12); line([[-30, -138], [0, -58]], C.coral, 12); line([[104, -58], [66, -178], [96, -188]], C.coral, 12); rect(-62, -158, 60, 16, C.ink, 8); bird(k, -26, -112, { t, s: 1.28, look: [0.9, 0], w: 0.35, open: 0.35 + 0.3 * Math.abs(Math.sin(t * 7)), legs: false, ...o }); at2(0, -58, () => { line([[-24, 0], [24, 0]], C.ink, 9); }, { r: t * 9 }); }, { s }); }
  function car(x, y, s, t, k = "king", c = C.yel, cs = C.yelS) { at2(x, y - 4 * Math.abs(Math.sin(t * 16)), () => { ell(0, 6, 190, 12, "rgba(20,10,60,.25)"); g.beginPath(); g.moveTo(-120, -92); g.lineTo(-84, -178); g.quadraticCurveTo(-78, -190, -60, -190); g.lineTo(50, -190); g.quadraticCurveTo(66, -190, 74, -178); g.lineTo(122, -92); g.closePath(); fill(c); clip(() => box(-92, -174, 160, 82, 12), () => { rect(-100, -180, 190, 92, "#8FD8FF"); bird(k, 14, -52, { t, s: 0.9, look: [0.8, 0], legs: false }); }); rect(-14, -178, 12, 90, c); rect(-180, -104, 360, 74, c, 26); rect(-180, -58, 360, 28, cs, 14); circ(168, -78, 13, C.yelL); [-104, 104].forEach((q) => { circ(q, -30, 38, C.ink); circ(q, -30, 17, "#C5C9E6"); at2(q, -30, () => rect(-15, -4, 30, 8, "#8E93B8"), { r: t * 13 }); }); }, { s }); }
  const roll = (x0, x1, y, h, end) => { if (x1 - x0 < 4) return; rect(x0, y, x1 - x0, h, "#E8B66A"); rect(x0, y, x1 - x0, 10, "#FFDB9A"); rect(x0, y + h - 10, x1 - x0, 10, "#C98F42"); for (let i = 0; i < (x1 - x0) / 74; i++) ell(x0 + 40 + i * 74, y + h * 0.5 + 9 * (i % 2 ? 1 : -1), 17, 6, "#D29A4E"); if (end) { circ(x1, y + h - 42 * end, 44 * end, C.ink); circ(x1, y + h - 42 * end, 37 * end, "#E8B66A"); circ(x1, y + h - 42 * end, 24 * end, "#C98F42"); circ(x1, y + h - 42 * end, 12 * end, "#FFDB9A"); } };
  const chair = (x, y, s) => at2(x, y, () => { ell(0, 4, 170, 12, "rgba(20,10,60,.25)"); line([[-110, -4], [60, -100]], "#A9572A", 13); line([[-40, -56], [40, -4]], "#A9572A", 13); line([[110, -4], [60, -62]], "#A9572A", 13); for (let i = 0; i < 7; i++) poly([[-130 + i * 26, -150 + i * 13], [-104 + i * 26, -137 + i * 13], [-96 + i * 26, -119 + i * 13], [-122 + i * 26, -132 + i * 13]], i % 2 ? "#FFF6E3" : C.coral); line([[-134, -156], [60, -60], [150, -60]], "#7A3B12", 13); }, { s });
  const party = (t, c, l, o = {}) => { rect(-40, 1310, W + 80, 700, c); rect(-40, 1310, W + 80, 14, l); [[1620, 0.92, 1], [1890, 1.12, -1]].forEach(([y, z, d], r) => { rect(-40, y - 14, W + 80, 74, "#E8B66A"); rect(-40, y - 14, W + 80, 10, "#FFDB9A"); for (let i = 0; i < 5; i++) { const x = mod(i * 280 + r * 90 + (o.stop ? 0 : d * t * 130), 1400) - 160; if ((i + r) % 5 === 2) bird("hornbill", x, y + 10, { t: t + i, s: z * 1.25, f: d, look: [0.8, -0.2], w: 0.3 }); else if ((i + r) % 5 === 4) bird("king", x, y + 10, { t: t + i, s: z * 1.4, f: d, look: [0.8, -0.2] }); else goat(x, y + 10, z, { t, ph: i, walk: o.stop ? 0 : 1, f: d, look: [0, 0], open: 0.3 * Math.max(0, Math.sin(t * 5 + i * 2)) }); } }); };

  // ---------- 1: a path rolls out ----------
  function hook(t) {
    const rl = pr(t, PATH - 0.45, 0.7, E.io), on = clamp((t - THRU + 0.2) / 0.3), no = pr(t, NO - 0.12, 0.22, E.back), h = hit(t, PATH + 0.1, 0.4); g.save(); g.translate(0, 7 * h * Math.sin(t * 60)); bgd("teal"); cloud(160 + 10 * Math.sin(t), 590, 0.8, "#D8FBF4"); cloud(950, 640, 0.6, "#D8FBF4"); home(806, 922, 1.18, { t, look: [-0.7, on ? 0.6 : 0], mood: 1, shock: on * 0.7, open: 0.3 * on, blink: blink(t, 0.4) }); rect(-40, 912, W + 80, 420, "#3BB273"); rect(-40, 912, W + 80, 11, "#7FE0A0"); for (let i = 0; i < 12; i++) { const x = 45 + i * 90; if (x > 560) continue; poly([[x - 24, 918], [x - 24, 836], [x, 810], [x + 24, 836], [x + 24, 918]], "#FFF6E3"); } rect(-20, 854, 590, 14, "#E3CDA8");
    [[60, 1130, 0], [480, 1156, 1], [980, 1140, 2], [330, 1250, 3], [860, 1260, 4]].forEach(([x, y, i]) => { line([[x, y], [x, y - 40]], "#1B9872", 7); for (let j = 0; j < 5; j++) { const a = j / 5 * TAU; circ(x + Math.cos(a) * 14, y - 48 + Math.sin(a) * 14, 10, [C.coral, C.yel, "#FF9DB5"][i % 3]); } circ(x, y - 48, 9, "#FFF6E3"); });
    const e0 = lerp(130, 1220, rl); roll(-60, e0, 1012, 74, 1); chair(270, 1008, 1.18); const lie = on ? 0 : 1; bird("hornbill", 256 + 20 * on, 960 - 12 * on, { t, s: 1.5, look: on ? [0.8, 0] : [0.8, -0.5], lid: on ? 0 : 0.45, shock: on * 0.9, open: no ? 0.9 : on * 0.4, rot: -0.42 * lie, legs: false, w: on ? 0.8 + 0.5 * Math.sin(t * 18) * no : 1.8 }); if (!on) { at2(452, 850, () => { poly([[-26, -40], [26, -40], [18, 34], [-18, 34]], C.yel); rect(-32, -48, 64, 12, "#FFF6E3", 5); line([[6, -44], [24, -92]], C.coral, 7); }, { r: 0.05 * Math.sin(t * 3) }); }
    if (on) { const u = t - THRU + 0.25; bike(-240 + u * 470, 1062, 1.0, t); [0, 1, 2, 3].forEach((i) => goat(-560 - i * 205 + u * 440, 1066, 0.86, { t, walk: 1, ph: i * 1.3, open: 0.5 * Math.max(0, Math.sin(t * 6 + i * 2)) })); car(-1560 + u * 470, 1064, 0.9, t); }
    if (no > 0 && t < F - 3.2) at2(330, 640, () => { bubble(0, 0, 250, 150, -30, 130); text("NO!", 0, 32, 96, "#D7263D"); }, { s: no * (1 + 0.1 * hit(t, NO, 0.4)), r: 0.05 * Math.sin(t * 20) }); party(t, "#2E9E66", "#7FE0A0"); g.restore();
  }

  // ---------- 2: land with no road ----------
  const PL = [[60, 500, "#6BD98F"], [380, 500, "#A5E07A"], [700, 500, "#6BD98F"], [60, 690, "#A5E07A"], [380, 690, "#FFD36B"], [700, 690, "#A5E07A"], [60, 880, "#6BD98F"], [380, 880, "#A5E07A"], [700, 880, "#6BD98F"]];
  function map(t, o = {}) { // plots from above; the middle one has no way out
    rect(24, 470, 1032, 616, C.ink, 30); rect(34, 480, 1012, 596, "#3BB273", 22); clip(() => box(34, 480, 1012, 596, 22), () => { rect(34, 1010, 1012, 80, "#4A4E78"); for (let i = 0; i < 9; i++) rect(mod(i * 130 + t * 60, 1170) - 80, 1038, 66, 9, "#FFE27A", 4); if (o.river) { g.beginPath(); g.moveTo(1000, 470); for (let y = 470; y <= 1012; y += 30) g.lineTo(1006 + 14 * Math.sin(y * 0.02 + t), y); g.lineTo(1060, 1012); g.lineTo(1060, 470); g.closePath(); fill("#4FC3EE"); for (let i = 0; i < 5; i++) { const y = mod(i * 110 + t * 80, 540) + 480; if (y < 1000) line([[1020, y], [1034, y + 14], [1020, y + 28]], "#BFEFFF", 6); } } if (o.rail) { rect(34, 480, 26, 540, "#8A6A4A"); for (let i = 0; i < 14; i++) rect(30, 486 + i * 40, 34, 13, "#5E3214"); [40, 54].forEach((x) => rect(x, 480, 5, 540, "#C5C9E6")); } });
    PL.forEach(([x, y, c], i) => { const mid = i === 4, k = mid ? 1 : o.nb ? 1 : 1; rect(x + 8, y + 8, 296, 166, "rgba(20,80,50,.35)", 16); rect(x + 8, y, 296, 166, mid ? "#FFD36B" : c, 16); rect(x + 8, y, 296, 10, "rgba(255,255,255,.35)", 5); });
  }
  const small = (i, t, o = {}) => { const [x, y] = PL[i]; home(x + 196, y + 156, 0.4, { t, roof: RC[i % 4], roofS: RS[i % 4], look: o.look || [0, 0.4], mood: o.mood ?? 1, shock: o.shock || 0, blink: blink(t, i) }); };
  function stuck(t) {
    bgd("mint"); g.save(); g.translate(540, 1090); g.scale(0.94, 0.94); g.translate(-540, -1090); map(t); PL.forEach((_, i) => { if (i !== 4) small(i, t, { look: [0, t > STUCK ? 0.2 : 0.6], mood: t > STUCK ? -0.5 : 1 }); }); const wl = [0, 1, 2, 3].map((i) => pr(t, STUCK + i * 0.16 - 0.05, 0.2, E.back)), [X, Y] = PL[4]; const jp = Math.abs(Math.sin(t * 7)); if (t > w(2, 3) - 0.1) sign("NO ROAD", X + 156, Y - 34, 44, "#D7263D", "#FFF", { s: pr(t, NOROAD - 0.05, 0.25, E.back) * (1 - pr(t, STUCK - 0.15, 0.15)) }); if (t < STUCK) bird("goose", X + 156 + 60 * Math.sin(t * 4), Y + 158, { t, s: 0.72, f: Math.cos(t * 4) > 0 ? 1 : -1, look: [0.8, 0], open: 0.3 }); else bird("goose", X + 156, Y + 154 - 34 * jp, { t, s: 0.8, look: [0, -0.6], shock: 0.8, open: 0.5, w: 0.7 + 0.5 * Math.sin(t * 20) });
    const fence = (x, y, n, vert) => { for (let i = 0; i < n; i++) { const a = x + (vert ? 0 : i * 34), b = y + (vert ? i * 34 : 0); poly([[a - 13, b + 26], [a - 13, b - 20], [a, b - 36], [a + 13, b - 20], [a + 13, b + 26]], C.ink); poly([[a - 9, b + 22], [a - 9, b - 18], [a, b - 30], [a + 9, b - 18], [a + 9, b + 22]], "#FFF6E3"); } }; [[X + 20, Y + 4, 9, 0], [X + 310, Y + 10, 5, 1], [X + 20, Y + 172, 9, 0], [X + 2, Y + 10, 5, 1]].forEach(([a, b, n, v], i) => { if (wl[i] > 0) at2(a, b - 60 * (1 - wl[i]), () => fence(0, 0, n, v), { a: clamp(wl[i] * 2) }); }); if (t < NOROAD - 0.05) { const px = X + 156, py = Y - 74 - 10 * Math.sin(t * 7); if (t > w(2, 2) - 0.05) at2(px, py, () => poly([[-34, -34], [34, -34], [0, 14]], "#D7263D"), { s: pr(t, w(2, 2) - 0.05, 0.25, E.back) }); }
    g.restore();
    rect(-40, 1310, W + 80, 700, "#0E6A4F"); rect(-40, 1310, W + 80, 14, "#4AC99B"); [[1620, 4, 1.4], [1890, 3, 1.75]].forEach(([y, n, z], r) => { for (let i = 0; i < n; i++) { const x = 140 + i * (r ? 400 : 266); bird("goose", x, y - 14 * Math.abs(Math.sin(t * 6 + i)), { t: t + i, s: z * 0.8, f: x > 540 ? -1 : 1, look: [0.4, -0.9], shock: t > STUCK ? 0.8 : 0, open: 0.4 }); } for (let i = 0; i < 17; i++) { const a = i * 68, z2 = 1.5; poly([[a - 24, y + 40], [a - 24, y - 56], [a, y - 88], [a + 24, y - 56], [a + 24, y + 40]], i % 2 ? "#FFF6E3" : "#E3CDA8"); } });
  }

  // ---------- 3: the land office draws a line ----------
  const dash = (pts, k) => { let L = 0; const D = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); D.push(d); L += d; } let left = L * k; const out = [pts[0]]; for (let i = 1; i < pts.length; i++) { if (left <= 0) break; const u = Math.min(1, left / D[i - 1]); out.push([lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)]); left -= D[i - 1]; } g.lineJoin = "round"; if (out.length > 1) { line(out, C.ink, 50); line(out, "#E8B66A", 38); g.setLineDash([16, 18]); line(out, "#FFF6E3", 6); g.setLineDash([]); } return out[out.length - 1]; };
  function pencil(t) {
    const a = pr(t, w(3, 7) - 0.15, 0.4, E.io); if (a < 1) { g.save(); g.translate(0, -H * a); bgd("vio"); ground(GY - 14, "#2C1A78", "#8E75E0"); rect(520, 500, 640, GY - 500, "#C98242", 14); rect(520, 500, 640, 26, "#EFA65E", 10); rect(566, 556, 470, 300, C.ink, 20); rect(578, 568, 446, 276, "#5A3FB0", 14); clip(() => box(578, 568, 446, 276, 14), () => { glow(800, 700, 260, "#FFD36B", 0.4); robot(800, 996, 1.12, { t, look: [-0.8, 0.1], lamp: C.yel, nob: true, head: 0.08 * Math.sin(t * 9) * (t > ASKS ? 1 : 0) }); }); sign("LAND OFFICE", 800, 528, 50, C.navy, "#FFF"); rect(500, 846, 620, 40, "#7A3B12", 10); rect(500, 846, 620, 14, "#D98A4F", 7); rect(530, 886, 600, GY - 886, "#A9572A"); bird("goose", 240, GY + 4, { t, s: 1.8, look: [0.9, -0.1], open: 0.3 + 0.4 * Math.abs(Math.sin(t * 10)), w: 0.6 }); sheet(486, 742, 230, 260, pr(t, ASKS - 0.1, 0.3, E.back), 0.06, "FORM 28A", () => { rect(-84, -24, 168, 14, "#CFC9EE", 7); rect(-70, 14, 140, 86, "#A5E07A", 8); line([[-40, 60], [20, 60], [20, 100]], "#D7263D", 9); }, "#5A3FB0"); party(t, "#20105E", "#573ABD"); g.restore(); if (a <= 0) return; }
    g.save(); g.translate(0, H * (1 - a)); bgd("mint"); g.save(); g.translate(540, 1090); g.scale(0.94, 0.94); g.translate(-540, -1090); map(t, { river: 1, rail: 1 }); [0, 1, 2, 3, 5, 6, 7, 8].forEach((i) => small(i, t, { look: [0, 0.6], shock: 0.4 * (t > DRAW) })); const [X, Y] = PL[4]; bird("goose", X + 160, Y + 158, { t, s: 0.72, look: [0.6, 0.3], open: 0.4, air: 16 * Math.abs(Math.sin(t * 7)) });
    const k1 = pr(t, DRAW, ROAD - DRAW, E.io), k2 = pr(t, w(3, 17) - 0.02, RIVER - w(3, 17) + 0.1, E.io), k3 = pr(t, w(3, 20) + 0.05, STN - w(3, 20) - 0.05, E.io), P1 = [[X + 62, Y + 120], [X + 62, 1036]], P2 = [[X + 250, Y + 60], [X + 338, Y + 60], [X + 338, Y - 66], [1016, Y - 66]], P3 = [[X + 40, Y + 40], [X - 22, Y + 40], [X - 22, Y - 60], [66, Y - 60]]; let e = [X + 62, Y + 120]; if (k3 > 0) dash(P3, k3); if (k2 > 0) dash(P2, k2); if (k1 > 0) e = dash(P1, k1); if (k2 > 0) e = dash(P2, k2); if (k3 > 0) e = dash(P3, k3);
    const tagp = (s, x, y, at, c) => sign(s, x, y, 40, c, "#FFF", { s: pr(t, at - 0.05, 0.25, E.back), r: -0.04 }); tagp("ROAD", X + 190, 1036, ROAD, C.ink); tagp("RIVER", 940, Y - 130, RIVER, "#1F78D1"); tagp("STATION", 150, Y - 130, STN, "#8E2340");
    const rv = pr(t, w(3, 17) - 0.1, 0.2) * (1 - pr(t, w(3, 20) - 0.05, 0.2)), aw = pr(t, STN + 0.05, 0.4, E.in), mv = (k1 > 0 && k1 < 1) || (k2 > 0 && k2 < 1) || (k3 > 0 && k3 < 1); at2(e[0] - 700 * aw, e[1], () => { poly([[0, 0], [-34, -80], [34, -80]], "#EFD9BD"); poly([[0, 0], [-12, -28], [12, -28]], C.ink); rect(-34, -360, 68, 282, C.yel); rect(6, -360, 28, 282, C.yelS); rect(-34, -396, 68, 40, "#C5C9E6"); rect(-34, -440, 68, 48, "#FF9DB5", 14);
      rect(44, -262, 118, 84, C.ink, 20); rect(52, -254, 102, 68, C.navy, 14); rect(120, -270, 46, 100, C.ink, 12); rect(128, -262, 30, 84, C.yel, 8); rect(-60, -284, 122, 134, C.ink, 46); rect(-52, -276, 106, 118, "#9A9FC6", 40); [0, 1, 2].forEach((i) => { rect(-58, -272 + i * 38, 78, 38, C.ink, 19); rect(-51, -266 + i * 38, 64, 27, "#C5C9E6", 13); }); }, { s: 0.8, r: lerp(0.42, -0.42, rv) + (mv ? 0.05 * Math.sin(t * 22) : 0) }); g.restore();
    party(t, "#0E6A4F", "#4AC99B"); g.restore();
  }

  // ---------- 4: cars? animals? ----------
  function decide(t) {
    const c1 = pr(t, CARS - 0.05, 0.25, E.back), c2 = pr(t, ANIM - 0.05, 0.25, E.back); bgd("blue"); cloud(150, 560, 0.7, "#E4F3FF"); cloud(960, 520, 0.6, "#E4F3FF"); ground(GY - 14, "#2E9E66", "#7FE0A0"); roll(-60, 1140, GY - 10, 86, 0);
    robot(905, GY + 2, 1.12, { t, look: [-0.9, -0.2], lamp: C.yel, head: 0.12 * Math.sin(t * 3.4), arm: [-140, -150 - 20 * Math.sin(t * 6)] }); [0, 1].forEach((i) => { const q = mod(t * 0.9 + i / 2, 1); at2(930 + 60 * i, 600 - 60 * q, () => big("?", 0, 0, 78, C.yel), { a: Math.sin(q * Math.PI), r: 0.2 * (i ? 1 : -1) }); }); rect(428, 700, 24, GY - 690, "#7A3B12", 6); [[0, c1], [1, c2]].forEach(([i, k]) => { const y = 616 + i * 206; rect(300, y - 92, 280, 184, C.ink, 26); rect(310, y - 82, 260, 164, i ? "#22B08C" : "#1F78D1", 18); clip(() => box(310, y - 82, 260, 164, 18), () => { if (i) goat(424, y + 66, 0.72, { t, open: k ? 0.6 * Math.abs(Math.sin(t * 9)) : 0 }); else car(438, y + 62, 0.62, t, "king"); if (k <= 0) { rect(300, y - 92, 280, 184, "rgba(20,10,60,.62)"); } }); if (k <= 0) big("?", 440, y + 40, 120, C.cream); else big("?", 604, y - 40, 90 * k, C.yel); });
    const cx = t < CARS ? -300 : lerp(-300, 132, pr(t, CARS, 0.5, E.out)); car(cx, GY + 54, 0.82, t < CARS + 0.5 ? t : CARS, "hornbill", C.coral, C.coralS); [0, 1].forEach((i) => { const x = lerp(-250, 150 + i * 150, pr(t, ANIM - 0.1 + i * 0.1, 0.5, E.out)); goat(x, GY + 78, 0.82, { t, walk: t < ANIM + 0.5 ? 1 : 0, ph: i, look: [0.5, -0.6], open: 0.6 * Math.abs(Math.sin(t * 8 + i)) }); }); party(t, "#1C7A4C", "#4BC27A", { stop: 0 });
  }

  // ---------- 5: it stays on the title ----------
  function title(t) {
    const sd = pr(t, SELL - 0.25, 0.4, E.io); if (sd < 1) { g.save(); g.translate(-W * sd, 0); bgd("sun"); ground(GY - 14, "#F2951B", "#FFDD88"); const on = pr(t, TITLE - 0.4, 0.45, E.io); sheet(540, 776, 640, 560, 1, -0.02 + 0.01 * Math.sin(t * 2), "LAND TITLE", () => { rect(-250, -160, 330, 20, "#CFC9EE", 9); rect(-250, -120, 230, 20, "#CFC9EE", 9); rect(-250, -66, 500, 300, "#A5E07A", 16); at2(120, 160, () => home(0, 0, 0.62, { t, flat: true, look: [-0.5, 0.4], shock: on * 0.5, blink: blink(t, 0.3) })); clip(() => box(-250, -66, 500, 300, 16), () => { if (on > 0) { const e = -260 + 520 * on; rect(-260, 172, e + 260, 50, "#E8B66A"); rect(-260, 172, e + 260, 8, "#FFDB9A"); for (let i = 0; i < 9; i++) if (-230 + i * 58 < e) ell(-230 + i * 58, 200, 14, 5, "#D29A4E"); } }); if (t > TITLE - 0.02) stamp("ON THE TITLE", -40, 40, 58, "#D7263D", pr(t, TITLE - 0.02, 0.16, E.out), -0.14); }, "#5A3FB0"); bird("hornbill", 118, GY + 6, { t, s: 1.35, look: [0.9, -0.5], shock: 0.6, w: 0.6 }); party(t, "#D97B12", "#FFBA3F"); g.restore(); }
    if (sd > 0) { const st = t > w(5, 9) - 0.1, u = t - w(5, 9); g.save(); g.translate(W * (1 - sd), 0); bgd("teal"); cloud(190, 600, 0.8, "#D8FBF4"); home(780, GY - 40, 1.4, { t, look: [-0.7, st ? 0.6 : 0], mood: 1, shock: st ? 0.7 : 0, roof: "#7B5BD6", roofS: "#5A3FB0", blink: blink(t, 0.6) }); rect(-40, GY - 52, W + 80, 420, "#3BB273"); rect(-40, GY - 52, W + 80, 11, "#7FE0A0"); sign("SOLD", 200, 700, 78, "#D7263D", "#FFF", { s: pr(t, SELL - 0.02, 0.25, E.back), post: 340, r: 0.03 * Math.sin(t * 4) }); roll(-60, 1140, GY + 8, 74, 0); bird("king", 430, GY + 2, { t, s: 1.9, look: [st ? -0.9 : 0.6, 0], shock: st ? 1 : 0, open: st ? 0.8 : 0.4, air: st ? 30 * Math.abs(Math.sin(t * 12)) : 0, w: st ? 0.9 + 0.5 * Math.sin(t * 24) : 0.6 }); key(530, 850, 0.9, -0.5 + 0.1 * Math.sin(t * 6)); if (st) { [0, 1, 2, 3].forEach((i) => goat(-140 - i * 190 + 640 * u, GY + 74, 0.92, { t, walk: 1, ph: i, open: 0.5 * Math.max(0, Math.sin(t * 7 + i)) })); } party(t, "#2E9E66", "#7FE0A0"); g.restore(); }
  }

  // ---------- 6: you get paid ----------
  function paid(t) {
    const k = pr(t, PAID - 0.06, 0.18, E.in), up = t > PAID; bgd("warm"); if (up) { g.save(); g.globalAlpha *= 0.35; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * 0.4; poly([[600, 780], [600 + Math.cos(a) * 1100, 780 + Math.sin(a) * 1100], [600 + Math.cos(a + 0.24) * 1100, 780 + Math.sin(a + 0.24) * 1100]], "#FFDD88"); } g.restore(); } ground(GY - 14, "#C9543C", "#FFB08A"); robot(905, GY + 2, 1.14, { t, look: [-0.9, 0.1], lamp: C.yel, arm: [-150, -210] }); bird("hornbill", 208, GY + 4 - (up ? 36 * Math.abs(Math.sin(t * 9)) : 0), { t, s: 1.72, look: [0.9, 0], open: up ? 0.8 : 0.2, w: up ? 0.7 + 0.6 * Math.sin(t * 16) : 1.7, shock: 0 });
    if (t > PAID - 0.1) at2(560, lerp(200, GY - 2, k), () => { ell(0, 4, 160, 14, "rgba(20,10,60,.3)"); g.beginPath(); g.moveTo(-46, -232); g.quadraticCurveTo(-190, -120, -146, -10); g.quadraticCurveTo(0, 22, 146, -10); g.quadraticCurveTo(190, -120, 46, -232); g.closePath(); fill("#C98242"); rect(-60, -250, 120, 28, "#8A4F24", 12); poly([[-50, -250], [-74, -300], [0, -276], [74, -300], [50, -250]], "#C98242"); text("RM", 0, -76, 112, C.yel); }, { sx: 1.1 + 0.16 * hit(t, PAID + 0.05, 0.4), sy: 1.1 - 0.18 * hit(t, PAID + 0.05, 0.4) }); for (let i = 0; i < 16; i++) { const u = t - w(6, 4) - i * 0.07; if (u > 0 && u < 1.1) coin(560 + (rnd(i) - 0.5) * 760 * u, GY - 260 - 640 * u * (0.7 + 0.5 * rnd(i * 3)) + 900 * u * u, 30, Math.cos(u * 14 + i)); } party(t, "#8E2C3A", "#FF8A6B");
  }

  // ---------- 7: two things to check ----------
  function check(t) {
    const a1 = pr(t, w(7, 8) - 0.1, 0.3, E.back), a2 = pr(t, w(7, 13) - 0.1, 0.3, E.back), t1 = pr(t, IN - 0.05, 0.22, E.back), t2 = pr(t, THROUGH - 0.05, 0.22, E.back); bgd("vio"); ground(GY - 14, "#2C1A78", "#8E75E0"); const item = (y, k, s, tk, fn) => { if (k > 0) at2(660, y, () => { rect(-332, -108, 664, 224, "rgba(20,10,60,.3)", 30); rect(-332, -116, 664, 224, C.ink, 32); rect(-322, -106, 644, 204, C.cream, 24); clip(() => box(-306, -90, 216, 172, 16), fn); g.font = "800 58px Outfit"; text(s[0], 100, -14, 58, C.ink); text(s[1], 100, 56, 58, s[2]); if (tk > 0) tick(300, -88, 1.05 * tk); }, { s: k }); };
    item(640, a1, ["A ROAD", "in?", "#1F78D1"], t1, () => { rect(-306, -90, 216, 172, "#A5E07A"); poly([[-226, 90], [-206, -20], [-190, -20], [-150, 90]], "#4A4E78"); [0, 1, 2].forEach((i) => rect(-201, 0 + i * 30, 8 + i * 2, 16, "#FFE27A")); home(-198, -14, 0.21, { t, mood: 1 }); }); item(894, a2, ["A PATH", "through?", "#D7263D"], t2, () => { rect(-306, -90, 216, 172, "#A5E07A"); home(-196, 20, 0.31, { t, mood: 0, shock: 0.4 }); rect(-310, 26, 230, 40, "#E8B66A"); rect(-310, 26, 230, 7, "#FFDB9A"); goat(-290 + mod(t * 60, 240), 56, 0.32, { t, walk: 1 }); });
    const lx = 262, ly = t < w(7, 8) ? 760 : t < w(7, 13) ? 660 : 880; bird("goose", 150, GY + 4, { t, s: 1.72, look: [0.9, -0.2], open: 0.3 + 0.2 * Math.sin(t * 8), w: 0.6 }); at2(t < w(7, 8) - 0.1 ? 560 : 320, lerp(ly, ly, 1), () => { line([[34, 34], [96, 100]], "#7A3B12", 26); circ(0, 0, 62, C.ink); circ(0, 0, 52, "rgba(190,235,255,.75)"); ell(-16, -18, 18, 11, "rgba(255,255,255,.8)", -0.6); }, { s: t < w(7, 8) - 0.1 ? 2 : 1.05, r: 0.08 * Math.sin(t * 5) }); if (t < w(7, 8) - 0.1) at2(560, 760, () => { clip(() => { g.beginPath(); g.arc(0, 0, 102, 0, TAU); }, () => { rect(-120, -120, 240, 240, "#A5E07A"); [0, 1, 2, 3].forEach((i) => home(mod(i * 230 - (t - w(7, 0)) * 150, 920) - 260, 70, 0.52, { t, mood: 1, look: [0, 0], roof: RC[i], roofS: RS[i], blink: blink(t, i) })); }); }); party(t, "#20105E", "#573ABD");
  }

  // ---------- words, order ----------
  const HEADS = [
    [0, THRU - 0.1, "YOUR NEIGHBOUR’S PATH", 100, C.cream, { sub: "through your garden", sc: C.yel, ss: 82, p: 0.2 }], [THRU, EVEN - 0.1, "RIGHT THROUGH", 112, C.yel, { sub: "your garden", at: w(1, 8), sc: C.cream, ss: 86, p: GARD }], [EVEN, w(2, 0) - 0.3, "EVEN IF YOU", 114, C.cream, { sub: "say no", at: w(1, 13), ss: 104, p: NO }],
    [w(2, 0) + 0.02, w(2, 2) - 0.06, "HERE’S WHY", 124, C.yel], [w(2, 2), w(2, 7) - 0.08, "SOME LAND", 118, C.cream, { sub: "has no road", at: w(2, 4), ss: 92, p: NOROAD }], [w(2, 7), w(3, 0) - 0.3, "IT’S STUCK", 126, C.yel, { sub: "behind other people’s land", at: w(2, 9), sc: C.cream, ss: 68, p: STUCK }],
    [w(3, 0) + 0.02, w(3, 7) - 0.12, "ASK THE LAND OFFICE", 96, C.cream, { p: ASKS }], [w(3, 7) + 0.1, w(3, 13) - 0.08, "THEY DRAW A PATH", 104, C.yel, { p: DRAW }], [w(3, 13), w(3, 17) - 0.06, "TO A ROAD", 124, C.cream, { p: ROAD }], [w(3, 17), w(3, 20) - 0.06, "OR A RIVER", 124, "#BFEFFF", { p: RIVER }], [w(3, 20), w(4, 0) - 0.3, "OR EVEN", 116, C.cream, { sub: "a railway station", at: RAIL, ss: 80, p: STN }],
    [w(4, 0) + 0.02, w(4, 5) - 0.08, "THEY DECIDE", 118, C.cream, { p: DECIDE }], [w(4, 5), w(4, 9) - 0.08, "CARS?", 130, C.yel, { p: CARS }], [w(4, 9), w(5, 0) - 0.3, "ANIMALS?", 126, C.yel, { p: ANIM }],
    [w(5, 0) + 0.02, SELL - 0.1, "IT GOES ON", 116, C.cream, { sub: "your title", at: w(5, 4), ss: 96, p: TITLE }], [SELL, w(6, 0) - 0.3, "SELL THE LAND", 110, C.cream, { sub: "the path stays", at: w(5, 10), ss: 88, p: STAYS }],
    [w(6, 0) + 0.02, w(6, 3) - 0.06, "THE GOOD NEWS", 108, C.cream, { p: NEWS }], [w(6, 3), w(7, 0) - 0.3, "YOU GET PAID", 118, C.yel, { p: PAID }],
    [w(7, 0) + 0.02, w(7, 5) - 0.06, "BUYING LAND?", 116, C.cream], [w(7, 5), FOL - 0.3, "CHECK 2 THINGS", 112, C.yel, { p: w(7, 6) }],
  ];
  const NOTES = [
    [THRU, w(2, 0) - 0.35, ["Called a Land Administrator’s right of way."]],
    [w(3, 1), w(4, 0) - 0.35, ["Only after an enquiry.", "National Land Code, Sections 387 to 390."]],
    [w(4, 1), w(5, 0) - 0.35, ["Section 390."]],
    [w(5, 1), w(6, 0) - 0.35, ["Sections 388, 391."]],
    [w(6, 1), w(7, 0) - 0.35, ["The land office sets the amount.", "Section 393."]],
    [w(7, 1), FOL - 0.35, ["Peninsular Malaysia. Not legal advice."]],
  ];
  film(hook, [[w(2, 0), stuck, 0, 1], [w(3, 0), pencil], [w(4, 0), decide], [w(5, 0), title], [w(6, 0), paid, 0, 1], [w(7, 0), check], [FOL, (q) => hook(q - F), 0, -1, 0.5]]);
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
