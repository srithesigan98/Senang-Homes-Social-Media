// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best.
// The sea bites off the garden -> the piece goes to the state -> it eats the form too, the land shrinks -> a hungry river -> the sea goes back, the border stays -> 15% of the coast -> bring a tape -> loops.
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
  const ATE = w(1, 3), GRD = w(1, 5), NOTY = w(1, 9), ANY = w(1, 11), LAWW = w(2, 3), INN = w(2, 8), GOES = w(2, 13), STA = w(2, 16), SIGN = w(3, 3), WMV = w(3, 7), SMA = w(3, 12);
  const RIV = w(4, 0), HUN = w(4, 6), TAKE = w(4, 9), YARD = w(4, 13), OUT = w(5, 6), BIGG = w(5, 10), NOPE = w(5, 12), BORD = w(5, 14), IS = w(5, 18), FIF = w(6, 6), WASH = w(6, 13), MEAS = w(7, 7), PAPR = w(7, 11), ALR = w(7, 14), SEAW = w(7, 18);

  const officer = (x, y, s, o = {}) => { const t = o.t || 0, f = o.f || 1; at2(x, y, () => { bird("king", 0, 0, { t, look: [0.8, 0], ...o, s: 1, f: 1 }); const br = Math.sin(t * 2.6 + 5.4) * 0.012; at2(12, -122 * (1 - br), () => { rect(-44, -14, 98, 14, C.ink, 7); g.beginPath(); g.moveTo(-42, -8); g.lineTo(-48, -44); g.quadraticCurveTo(2, -64, 50, -44); g.lineTo(42, -8); g.closePath(); fill(C.navy); rect(-42, -20, 84, 10, C.yel, 3); circ(2, -36, 9, C.yel); }, { r: -0.06 }); if (o.board !== 0) at2(56, -44, () => { rect(-34, -46, 68, 88, "#8A4F24", 8); rect(-27, -36, 54, 72, C.cream, 4); [0, 1, 2, 3].forEach((i) => { rect(-10, -26 + i * 15, 30, 6, "#CFC9EE", 3); if ((o.done || 0) > i) circ(-18, -23 + i * 15, 5, "#27C46B"); }); rect(-14, -54, 28, 16, "#C5C9E6", 5); }, { r: 0.12 }); }, { sx: s * f, sy: s }); };
  const bloom = (x, y, s, i, t) => at2(x, y, () => { line([[0, 0], [0, -56]], "#1B9872", 9); ell(-15, -22, 15, 7, "#2DB286", 0.5); ell(15, -30, 15, 7, "#2DB286", -0.5); for (let j = 0; j < 6; j++) { const a = j / 6 * TAU + 0.1 * Math.sin(t * 2 + i); circ(Math.cos(a) * 19, -64 + Math.sin(a) * 19, 13, [C.coral, C.yel, "#FF9DB5", "#FFF6E3"][i % 4]); } circ(0, -64, 12, i % 4 === 1 ? C.coral : C.yel); }, { s });
  const palm2 = (x, y, s, t) => at2(x, y, () => { g.beginPath(); g.moveTo(-12, 0); g.quadraticCurveTo(-26, -150, 14, -300); g.lineTo(32, -296); g.quadraticCurveTo(4, -150, 18, 0); g.closePath(); fill("#A9572A"); for (let i = 0; i < 6; i++) { const a = -2.9 + i * 0.5 + 0.05 * Math.sin(t * 2 + i); g.beginPath(); g.moveTo(22, -298); g.quadraticCurveTo(22 + Math.cos(a) * 90, -298 + Math.sin(a) * 90 - 40, 22 + Math.cos(a) * 170, -298 + Math.sin(a) * 100 + 30); g.quadraticCurveTo(22 + Math.cos(a) * 80, -298 + Math.sin(a) * 60 + 4, 22, -298); fill(i % 2 ? "#1B9872" : "#2DB286"); } [[8, -284], [34, -280]].forEach(([a, b]) => circ(a, b, 13, "#7A3B12")); }, { s });
  // ---------- the hungry sea, and its small neighbours ----------
  const SEA = "#1F8FE0", SEAD = "#0F6DBE", SEAL = "#4FB9F5", FOAM = "#E8FAFF", SOIL = "#A9673A", SOILD = "#8A4F2A", SAND = "#FFDD95", SANDD = "#EFC06C";
  function gob(o) { const t = o.t || 0, l = o.look || [0, 0], op = o.open || 0, sk = o.shock || 0, ld = Math.max(blink(t, o.b || 0.6), o.lid || 0); // two eyes and a mouth that eats
    [-1, 1].forEach((q) => { const r = 25 + 5 * sk; circ(q * 36, -36, r + 6, C.ink); circ(q * 36, -36, r, "#FFF"); circ(q * 36 + l[0] * 11, -36 + l[1] * 11, 12 - 3 * sk, C.ink); circ(q * 36 + l[0] * 11 + 4, -40 + l[1] * 11, 4, "#FFF"); if (ld > 0 && sk < 0.3) clip(() => { g.beginPath(); g.arc(q * 36, -36, r + 1, 0, TAU); }, () => rect(q * 36 - 40, -70, 80, 64 * ld, o.c || SEAD)); if (o.mad) line([[q * 66, -84], [q * 16, -66]], C.ink, 11); });
    const h = 14 + 84 * op, mw = o.w || 132; if (op > 0.06) { rect(-mw / 2, 6, mw, h, "#5A1026", 26); clip(() => box(-mw / 2, 6, mw, h, 26), () => { ell(0, 6 + h, mw * 0.36, 26, "#FF5E5B"); for (let i = -3; i <= 3; i++) { const z = mw / 7; poly([[i * z - z / 2, 2], [i * z + z / 2, 2], [i * z, 28]], "#FFF"); poly([[i * z - z / 2, 8 + h], [i * z + z / 2, 8 + h], [i * z, h - 16]], "#FFF"); } }); } else { g.beginPath(); g.arc(0, o.sad ? 44 : 0, 34, (o.sad ? 1.2 : 0.2) * Math.PI, (o.sad ? 1.8 : 0.8) * Math.PI); g.lineWidth = 10; g.lineCap = "round"; g.strokeStyle = C.ink; g.stroke(); } }
  function wave(x, y, s, o = {}) { const t = o.t || 0, k = 0.02 * Math.sin(t * 3), fu = o.full || 0; at2(x, y, () => {
      const p = () => { g.beginPath(); g.moveTo(-300, 40); g.bezierCurveTo(-230, -40, -200 - 30 * fu, -170, -152, -240); g.bezierCurveTo(-100, -335, 40, -372, 130, -300); g.bezierCurveTo(182, -258, 176, -206, 142, -192); g.bezierCurveTo(140, -236, 102, -246, 90, -212); g.bezierCurveTo(78 + 40 * fu, -170, 130 + 20 * fu, -60, 240, 40); g.closePath(); }; p(); fill(SEAD); g.save(); g.translate(-12, 8); clip(p, () => { rect(-320, -400, 620, 460, SEA); }); g.restore();
      [[-152, -236, 30], [-112, -292, 36], [-52, -326, 42], [18, -336, 44], [84, -318, 40], [130, -280, 32], [150, -238, 25], [146, -204, 17]].forEach(([a, b, r], i) => circ(a, b + 5 * Math.sin(t * 4 + i), r, FOAM)); at2(-34, -138, () => gob({ ...o, c: SEA }), { s: 1.12, sx: 1.12 * (o.f || 1) }); if (o.extra) o.extra(); }, { sx: s * (o.f || 1) * (1 - k), sy: s * (1 + k) * (1 - (o.sq || 0)), r: o.r || 0 }); }
  const fish = (x, y, s, o = {}) => { const t = o.t || 0, [c, d] = [["#FFB35C", "#E08A2E"], ["#FF7F8E", "#D93A55"], ["#8CEBCB", "#4FC9A2"], ["#FFD84D", "#F2A01E"]][(o.c || 0) % 4], sk = o.shock || 0, l = o.look || [0.4, 0]; at2(x, y, () => { const fl = 0.35 * Math.sin(t * 9); at2(-52, 0, () => { poly([[6, 0], [-46, -36], [-34, 0], [-46, 36]], d); }, { sx: 1 - 0.25 * Math.abs(fl), sy: 1, r: fl * 0.4 }); poly([[-24, -30], [10, -60], [22, -28]], d); ell(0, 0, 62, 42, c); ell(-6, 18, 46, 20, "rgba(255,255,255,.28)"); ell(-8, 6, 18, 11, d, 0.5 + fl); circ(30, -8, 16 + 3 * sk, "#FFF"); circ(30 + l[0] * 7, -8 + l[1] * 7, 9 - 2 * sk, C.ink); if (o.open) ell(56, 12, 7, 5 + 7 * o.open, "#8E2340"); else line([[44, 16], [56, 12]], C.ink, 5); if (o.extra) o.extra(); }, { sx: s * (o.f || 1), sy: s, r: o.r || 0 }); };
  const fishes = (t, c, l, o = {}) => { rect(-40, 1310, W + 80, 700, c); for (let i = 0; i <= 14; i++) ell(-10 + i * 80, 1312, 44, 13, l); for (let i = 0; i < 12; i++) { const u = mod(t * 0.25 + rnd(i + 5), 1); g.save(); g.globalAlpha *= 0.4; circ(rnd(i) * W + 10 * Math.sin(u * 12), 1900 - 540 * u, 6 + 9 * rnd(i + 2), l); g.restore(); } [[1475, 1, 0.98, 5], [1650, -1, 1.14, 4], [1826, 1, 1.0, 5]].forEach(([y, f, z, n], r) => { const P0 = 1400 / n; for (let i = 0; i < n; i++) { const x = mod(i * P0 + f * t * (o.fast ? 200 : 62) + r * 90, 1400) - 160; fish(x, y + 12 * Math.sin(t * 2.4 + i * 1.7 + r), z, { t: t + i, c: i + r * 2, f, look: [0.3, o.up ? -0.8 : -0.3], shock: o.shock || 0, open: o.open || 0 }); } }); };
  const water = (t, y, c = SEA, l = SEAL) => { g.beginPath(); g.moveTo(-60, 1330); for (let i = 0; i <= 24; i++) g.lineTo(-60 + i * 50, y + 9 * Math.sin(t * 3.2 + i * 0.9)); g.lineTo(W + 120, 1330); g.closePath(); fill(c); for (let i = 0; i < 7; i++) line([[mod(i * 190 + t * 24, 1240) - 90, y + 46 + (i % 3) * 58], [mod(i * 190 + t * 24, 1240) - 10, y + 46 + (i % 3) * 58]], l, 7); };
  function land(X, y = GY - 14, o = {}) { const e = () => { g.beginPath(); g.moveTo(-60, y); g.lineTo(X - 8, y); g.quadraticCurveTo(X + 14, y + 8, X - 4, y + 44); g.quadraticCurveTo(X - 46, y + 92, X + 10, y + 130); g.quadraticCurveTo(X - 26, y + 190, X + 34, y + 236); g.lineTo(X + 34, 1330); g.lineTo(-60, 1330); g.closePath(); }; e(); fill(o.c || SOIL); clip(e, () => { rect(-60, y, X + 160, 46, o.g || "#2E9E66"); rect(-60, y, X + 160, 13, o.l || "#7FE0A0"); for (let i = 0; i < 14; i++) ell(rnd(i) * X, y + 90 + rnd(i + 7) * 190, 17, 9, o.d || SOILD, rnd(i + 3)); }); }
  const picket = (x0, x1, y, s = 1) => { const n = Math.round((x1 - x0) / (34 * s)); rect(x0, y - 62 * s, x1 - x0, 11 * s, "#E4DCF6"); rect(x0, y - 32 * s, x1 - x0, 11 * s, "#E4DCF6"); for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * (x1 - x0) / n; poly([[x - 11 * s, y], [x - 11 * s, y - 74 * s], [x, y - 90 * s], [x + 11 * s, y - 74 * s], [x + 11 * s, y]], "#FFF6E3"); } };

  // ---------- 1: the sea eats the garden ----------
  function hook(t) {
    const T = t + 31, come = pr(t, 0.12, ATE - 0.12, E.io), b = pr(t, ATE - 0.03, 0.09, E.in), sh = hit(t, ATE + 0.04, 0.5), aft = pr(t, ATE + 0.3, 0.4, E.out), burp = t > w(1, 6) - 0.05 && t < w(1, 6) + 0.45, X = lerp(836, 540, b); g.save(); g.translate(9 * sh * Math.sin(t * 70), 8 * sh * Math.cos(t * 61)); bgd("teal"); cloud(120 + 8 * Math.sin(T), 560, 0.7, "#D8FBF4"); circ(330, 580, 62, C.yel); circ(330, 580, 50, C.yelL);
    water(T, GY + 34); if (b >= 1) [0, 1, 2].forEach((i) => at2(610 + i * 62, GY + 34 + 8 * Math.sin(t * 4 + i), () => bloom(0, 40, 0.8, i, t), { r: 0.5 - i * 0.4 }));
    const hx = 236; home(hx, GY - 10, 1.24, { t: T, look: [0.9, 0], shock: b, mood: 1, blink: b ? 0 : blink(T, 0.4), roof: "#7B5BD6", roofS: "#5A3FB0" }); if (b < 1) { picket(640, 822, GY - 10, 0.9); [548, 588, 628, 668, 708, 748, 788, 818].forEach((x, i) => bloom(x, GY + (i % 2) * 10, 1.0, i, T)); }
    land(X); bits(t, ATE + 0.02, 700, GY - 20, 26, { v: 1000, sz: 26, cs: ["#2E9E66", SOIL, "#FFF6E3", C.coral] });
    const jump = b ? Math.sin(Math.PI * clamp((t - ATE) / 0.42)) : 0; bird("goose", lerp(484, 440, b ? pr(t, ATE, 0.42) : 0), GY + 4 - 70 * jump, { t: T, s: 1.62, look: [0.9, b ? 0 : 0.4], shock: b, open: b ? 0.8 : 0.1, w: b ? -0.5 + 0.3 * Math.sin(t * 20) * jump : -0.1 }); if (!b) at2(600, 852, () => { rect(-44, -30, 80, 66, "#22B08C", 12); rect(-44, -30, 80, 14, "#4CE0B3", 6); line([[34, 22], [84, -20]], "#178268", 14); for (let i = 0; i < 6; i++) { const q = mod(T * 1.8 + i / 6, 1); ell(90 + 40 * q, -14 + 130 * q * q, 5, 9, "#BFE9FF"); } }, { r: 0.2, s: 0.9 });
    const wx = t < ATE ? lerp(956, 906, come) : lerp(810, 880, aft); wave(wx + (b ? 0 : 0), GY + 110, lerp(1.24, 1.36, come), { t: T, f: -1, look: [0.8, 0.1], open: b ? (burp ? 0.5 : 0.28 * (1 - aft)) : 0.62 + 0.3 * come, mad: !b, full: b * (burp ? 0.4 : 1), lid: b && !burp ? 0.4 : 0, sq: 0.12 * sh, extra: b && !burp && t < F - 3 ? () => at2(36, -96, () => bloom(0, 0, 0.7, 0, t), { r: 1.3 }) : undefined }); if (burp) at2(660, 566, () => big("BURP", 0, 0, 84, C.cream), { s: pr(t, w(1, 6) - 0.05, 0.16, E.back), r: -0.12 });
    if (t > NOTY - 0.1 && t < F - 3) sign("STATE LAND", 640, 930, 50, C.yel, C.ink, { post: 200, s: pr(t, NOTY - 0.1, 0.26, E.back), r: 0.05 * Math.sin(t * 5) }); fishes(t, "#0C5AA6", SEAD, { up: true, shock: hit(t, ATE, 0.8) }); g.restore();
  }

  // ---------- 2: the piece goes to the state ----------
  function plan(t) {
    const inn = pr(t, w(2, 7) - 0.15, 0.55, E.io), go = pr(t, GOES - 0.05, 0.6, E.io), st = pr(t, STA - 0.06, 0.14, E.out), xs = lerp(300, 40, inn); bgd("sun"); ground(GY - 14, "#D97B12", "#FFDD88"); at2(430, 760, () => { rect(-352, -248, 712, 504, "rgba(20,10,60,.25)", 26); rect(-360, -258, 712, 504, C.cream, 26);
      clip(() => box(-336, -234, 664, 456, 16), () => { rect(-336, -234, 664, 456, "#CDEBAF"); rect(-336, 128, 664, 60, "#CFC9EE"); for (let i = 0; i < 8; i++) rect(-320 + i * 90, 154, 46, 8, "#FFF"); rect(-240, -170, 460, 270, "#7CCB6B"); [[-60, -120], [30, -110], [-20, 50], [70, 40], [130, -60], [160, 20], [100, -130]].forEach(([a, b], i) => { circ(a, b, 26, "#2FA36F"); circ(a - 6, b - 6, 18, "#4FC98E"); });
        rect(-206, -110, 120, 150, "#D93A55", 8); rect(-206, -110, 60, 150, C.coral, 8); line([[-146, -106], [-146, 36]], "#8E2340", 5); const sea = (x) => { g.beginPath(); g.moveTo(400, -260); g.lineTo(x, -260); for (let i = 0; i <= 12; i++) g.lineTo(x + 14 * Math.sin(i * 1.3 + t * 3), -260 + i * 42); g.lineTo(400, 260); g.closePath(); }; sea(xs); fill(SEA); clip(() => sea(xs), () => { for (let i = 0; i < 6; i++) line([[xs + 40 + (i % 2) * 60, -190 + i * 72], [xs + 100 + (i % 2) * 60, -190 + i * 72]], SEAL, 7); }); g.save(); g.setLineDash([20, 14]); box(-240, -170, 460, 270); g.lineWidth = 9; g.strokeStyle = C.ink; g.stroke(); g.restore(); });
      if (inn > 0.9) { g.save(); g.globalAlpha *= 0.55 * (1 - go); rect(xs + 6, -170, 220 - xs - 6, 270, C.yel); g.restore(); } text("YOUR LAND", -10, -186, 40, C.ink); }, { r: -0.015 });
    officer(918, GY + 14, 2.0, { t, f: -1, look: [0.8, go ? -0.2 : 0], open: t > LAWW - 0.1 && t < LAWW + 0.4 ? 0.5 : go ? 0.4 : 0, board: go > 0 ? 0 : 1, w: go ? -0.6 : 1.7 }); if (go > 0) at2(lerp(565, 760, go), lerp(725, 640, go) - 40 * Math.sin(Math.PI * go), () => { rect(-92, -112, 192, 240, "rgba(20,10,60,.3)", 14); rect(-98, -120, 192, 240, C.yel, 12); rect(-86, -108, 168, 216, "#7CCB6B", 8); circ(34, -60, 24, "#2FA36F"); circ(-30, 60, 24, "#2FA36F"); if (st) stamp("STATE", 0, 4, 54, "#D7263D", st, -0.14); }, { r: 0.05 + 0.04 * Math.sin(t * 6), s: 1 + 0.1 * Math.sin(Math.PI * go) }); fishes(t, "#0C5AA6", SEAD);
  }

  // ---------- 3: nobody signs, the land just shrinks ----------
  function shrink(t) {
    const eat = pr(t, SIGN + 0.02, 0.12, E.in), k = clamp((t - WMV + 0.05) / (SMA - WMV + 0.35)), hw = lerp(330, 74, E.io(k)), cx = 400; bgd("blue"); cloud(200, 550, 0.7, "#E4F3FF"); cloud(880, 540, 0.6, "#E4F3FF"); wave(lerp(890, 850, eat) + 14 * Math.sin(t * 2), GY + 84, 1.34, { t, f: -1, look: [0.8, 0], open: eat ? 0.55 * Math.abs(Math.sin((t - SIGN) * 13)) * (t < SIGN + 0.8 ? 1 : 0) + (k > 0 && k < 1 ? 0.4 + 0.3 * Math.sin(t * 14) : 0) : 0.75 * pr(t, w(3, 1), 0.3), full: eat && t < SIGN + 0.8 ? 1 : 0, lid: k >= 1 ? 0.4 : 0 }); water(t, GY + 40);
    g.beginPath(); g.moveTo(cx - hw, GY - 6); g.lineTo(cx + hw, GY - 6); g.quadraticCurveTo(cx + hw + 20, GY + 10, cx + hw + 34, GY + 74); g.lineTo(cx - hw - 34, GY + 74); g.quadraticCurveTo(cx - hw - 20, GY + 10, cx - hw, GY - 6); g.closePath(); fill(SOIL); rect(cx - hw - 6, GY - 14, hw * 2 + 12, 26, "#2E9E66", 13); rect(cx - hw - 6, GY - 14, hw * 2 + 12, 10, "#7FE0A0", 5); [-1, 1].forEach((q) => { if (k > 0 && k < 1) bits(mod(t, 0.4), 0, cx + q * (hw + 20), GY + 10, 4, { v: 300, life: 0.4, sz: 14, cs: [SOIL, "#2E9E66"] }); });
    [-276, -116, 226, 284].forEach((d, i) => { if (Math.abs(d) < hw - 6) bloom(cx + d, GY, 0.95, i, t); }); if (hw > 150) at2(cx - 196, GY - 8, () => { rect(-6, -120, 12, 120, "#7A3B12", 4); rect(-74, -170, 148, 62, "#7A3B12", 10); rect(-68, -164, 136, 50, C.cream, 8); text("MINE", 0, -124, 38, C.ink); }, { r: -0.04 });
    const bal = k >= 0.9 ? 0.12 * Math.sin(t * 13) : 0; bird("goose", cx + 50 * (1 - k), GY - 4, { t, s: 1.85, look: [0.9, k ? 0.5 : 0], shock: eat, open: eat ? 0.7 : 0.4 * Math.abs(Math.sin(t * 9)), w: k ? -0.3 + 0.5 * Math.sin(t * 18) : eat ? 0.6 : -0.35, rot: bal, legs: true }); if (!eat) at2(640, 890, () => { sheet(0, 0, 200, 230, 0.95, 0.06, "FORM", () => { [0, 1].forEach((i) => rect(-70, -14 + i * 28, 140 - i * 40, 12, "#CFC9EE", 6)); text("Sign here", 0, 74, 32, "#8E8AB8"); rect(-70, 84, 140, 6, "#8E8AB8"); }, "#5A3FB0"); at2(96, 62, () => { rect(-8, -70, 16, 70, C.coral, 6); poly([[-8, 0], [8, 0], [0, 20]], C.ink); }, { r: 0.6 }); }); else bits(t, SIGN + 0.04, 680, 850, 14, { v: 700, sz: 20, cs: ["#FFF6E3", "#5A3FB0", "#CFC9EE"] }); fishes(t, "#0C5AA6", SEAD, { up: true });
  }

  // ---------- 4: a hungry river ----------
  function river(t) {
    const k = pr(t, RIV - 0.1, 0.9, E.out), ch = pr(t, TAKE - 0.1, 0.12, E.in), ad = pr(t, YARD - 0.45, 0.35, E.io), hx = lerp(1260, lerp(886, 640, ad), k), hy = 850 + 18 * Math.sin(t * 4); bgd("mint"); cloud(160, 545, 0.6, "#D6FFF0"); [[720, 300, 160], [980, 360, 210]].forEach(([x, q, h]) => ell(x, GY, q, h, "#2DB286")); ground(GY - 14, "#2E9E66", "#7FE0A0"); home(196, GY - 10, 1.24, { t, look: [0.9, 0], shock: ch, blink: blink(t, 0.4), roof: "#F2A01E", roofS: "#C97B10" });
    const path = () => { g.beginPath(); g.moveTo(1140, 470); g.bezierCurveTo(900, 520, 1210, 640, 1130, 760); g.bezierCurveTo(1100, 900, 1000 + (hx - 886) * 0.4, 1010, hx + 60, hy + 20); }; if (k > 0) { g.lineCap = "round"; path(); g.lineWidth = 158; g.strokeStyle = SEAD; g.stroke(); path(); g.lineWidth = 134; g.strokeStyle = SEA; g.stroke(); path(); g.save(); g.setLineDash([70, 90]); g.lineDashOffset = -t * 260; g.lineWidth = 11; g.strokeStyle = SEAL; g.stroke(); g.restore(); }
    if (ad < 0.6) { rect(488, 770, 13, 260, "#7A3B12", 4); rect(762, 770, 13, 260, "#7A3B12", 4); line([[494, 790], [630, 822], [768, 790]], "#FFF6E3", 6); [[550, C.coral, 0], [632, C.yel, 1], [714, "#7B5BD6", 2]].forEach(([x, c, i]) => at2(x, 808 + (i === 1 ? 12 : 0), () => { if (i === 1) { rect(-36, 0, 72, 34, c, 6); rect(-36, 20, 30, 74, c, 6); rect(6, 20, 30, 74, c, 6); } else { poly([[-28, 0], [28, 0], [52, 34], [32, 48], [26, 38], [26, 104], [-26, 104], [-26, 38], [-32, 48], [-52, 34]], c); } }, { r: 0.1 * Math.sin(t * 4 + i) })); }
    circ(hx, hy, 116, SEAD); circ(hx - 5, hy - 5, 106, SEA); [[-70, -84, 24], [-28, -108, 28], [22, -108, 28], [66, -84, 22]].forEach(([a, b, r]) => circ(hx + a, hy + b, r, FOAM)); at2(hx - 14, hy + 4, () => gob({ t, look: [-0.8, 0.1], open: ad ? 0.4 * Math.abs(Math.sin((t - TAKE) * 12)) * (t < YARD + 0.3 ? 1 : 0) : t > HUN - 0.2 ? 0.8 : 0.1, mad: t > HUN - 0.1 && !ad, c: SEA, lid: t > YARD + 0.25 ? 0.4 : 0 }), { s: 1.05 }); if (ad) bits(t, YARD - 0.3, 600, 880, 20, { v: 900, sz: 24, cs: [C.coral, C.yel, "#7B5BD6", "#FFF6E3"] });
    bird("hornbill", lerp(372, 336, pr(t, HUN - 0.1, 0.4)), GY + 6, { t, s: 1.6, f: 1, look: [0.9, -0.2], shock: t > HUN - 0.1 ? 1 : 0, open: t > HUN - 0.1 ? 0.8 : 0, w: t > HUN - 0.1 ? -0.5 + 0.3 * Math.sin(t * 18) : 1.7 }); fishes(t, "#0C5AA6", SEAD, { fast: t > HUN });
  }

  // ---------- 5: the sea goes back, the border does not ----------
  function border(t) {
    const o = pr(t, w(5, 4) - 0.1, 0.8, E.io), no = pr(t, NOPE - 0.05, 0.16, E.out), bk = pr(t, BORD - 0.35, 0.45, E.io), X = lerp(470, 1010, o), BX = 452, run = pr(t, w(5, 7) - 0.1, 0.6, E.io), gx = t < BORD - 0.35 ? lerp(300, 640, run) : lerp(640, 292, bk), sh = hit(t, NOPE, 0.4); g.save(); g.translate(8 * sh * Math.sin(t * 66), 0); bgd("warm"); circ(860, 610, 84, "#FFE08A"); water(t, GY + 40); wave(lerp(800, 1180, o), GY + 130, 1.1, { t, f: -1, look: [0.7, 0], sad: o > 0.3, open: 0 });
    land(X, GY + 4, { c: SANDD, g: SAND, l: "#FFF1C9", d: "#D9A24E" }); land(BX + 8); home(168, GY - 10, 1.12, { t, look: [0.9, 0], blink: blink(t, 0.4), mood: 1, roof: "#7B5BD6", roofS: "#5A3FB0" });
    if (run > 0.7 && t < NOPE + 0.5) at2(760, GY + 4, () => { rect(-6, -250, 12, 250, "#7A3B12", 4); [0, 1, 2, 3].forEach((i) => { g.beginPath(); g.moveTo(0, -300); g.arc(0, -230, 150, Math.PI + i * Math.PI / 4, Math.PI + (i + 1) * Math.PI / 4); g.closePath(); fill(i % 2 ? "#FFF6E3" : C.coral); }); }, { s: pr(t, w(5, 8), 0.25, E.back) * (1 - pr(t, NOPE + 0.3, 0.18)), r: 0.08 }); [[880, 0], [960, 1]].forEach(([x, i]) => { if (X > x + 20) at2(x, GY + 26, () => { const q = Math.sin(t * 9 + i); [-1, 1].forEach((z) => { line([[z * 30, -16], [z * 48, -40 - 8 * q * z]], C.coralS, 8); circ(z * 50, -48 - 8 * q * z, 13, C.coral); [0, 1, 2].forEach((j) => line([[z * 22, -8], [z * (38 + j * 6), 4]], C.coralS, 5)); circ(z * 11, -40, 8, "#FFF"); circ(z * 11, -40, 4, C.ink); }); ell(0, -16, 36, 22, C.coral); }, { s: 0.9 }); });
    bird("goose", gx, GY + 8, { t, s: 1.72, f: bk > 0 && bk < 1 ? -1 : 1, look: [0.8, no ? -0.5 : 0], shock: no * (1 - bk), open: no ? 0.7 * (1 - bk) : run ? 0.4 : 0, w: run && !no ? -0.4 + 0.3 * Math.sin(t * 12) : bk >= 1 ? 1.7 : -0.2, air: run > 0 && run < 1 ? 18 * Math.abs(Math.sin(t * 15)) : 0 }); if (no) cross(640, 620, 2.2 * no * (1 - pr(t, BORD - 0.2, 0.15)));
    if (t > BORD - 0.1) { const b = pr(t, BORD - 0.1, 0.3, E.back); picket(BX - 4, BX + 4 + 30 * 0, GY - 8, 1); g.save(); g.lineCap = "butt"; const y1 = lerp(GY, 660, clamp(b)); [[C.ink, 26, []], [C.yel, 16, []], [C.ink, 16, [24, 24]]].forEach(([c, lw, d]) => { g.setLineDash(d); g.beginPath(); g.moveTo(BX + 8, GY + 60); g.lineTo(BX + 8, y1); g.lineWidth = lw; g.strokeStyle = c; g.stroke(); }); g.restore(); sign("YOUR BORDER", BX + 90, 630, 54, C.yel, C.ink, { s: b * (1 + 0.08 * hit(t, IS, 0.4)) }); } fishes(t, "#0C5AA6", SEAD); g.restore();
  }

  // ---------- 6: fifteen percent of the coast ----------
  function coast(t) {
    const n = t < FIF - 0.1 ? 0 : Math.min(3, 1 + Math.floor((t - FIF + 0.1) / 0.32)), wa = pr(t, WASH - 0.1, 0.9, E.in); bgd("vio"); water(t, GY + 60, "#14407F", "#1F5AA8"); [...Array(20).keys()].forEach((i) => { const c = i % 5, r = Math.floor(i / 5), x = 172 + c * 184, y = 586 + r * 118, k = pr(t, 0.04 + w(6, 0) + i * 0.035, 0.25, E.back), dead = i % 5 === 4 && r < 3 ? r + 1 : 0, e = dead && n >= dead; if (k <= 0) return; at2(x, y, () => { rect(-80, -44, 160, 104, "rgba(20,10,60,.35)", 20); rect(-80, -50, 160, 104, SAND, 20); clip(() => box(-80, -50, 160, 104, 20), () => { rect(-80, 26, 160, 40, SEA); for (let j = 0; j < 5; j++) circ(-70 + j * 36, 28, 16, FOAM); if (e) { const q = pr(t, FIF - 0.1 + (dead - 1) * 0.32, 0.3); rect(-80, 60 - 130 * q, 160, 140, SEA); for (let j = 0; j < 6; j++) circ(-76 + j * 32, 62 - 130 * q, 17, FOAM); } }); if (!e) palm2(14 - 20 * (i % 2), 22, 0.25, t + i); else if (t > FIF + 0.2 + dead * 0.3) cross(0, 0, 0.72 * pr(t, FIF + 0.2 + dead * 0.3, 0.2, E.back)); }, { s: k }); });
    if (n) wave(lerp(1200, 900, pr(t, FIF - 0.5, 0.35)) + 6 * Math.sin(t * 5), GY + 96 + 40 * wa, 0.56, { t, f: -1, look: [0.5, -0.8], open: t < FIF + 1.3 ? 0.4 + 0.4 * Math.abs(Math.sin(t * 10)) : 0.1, full: t > FIF + 1.3 ? 0.6 : 0 }); fishes(t, "#0A3A78", "#14407F");
  }

  // ---------- 7: bring a tape ----------
  function tape(t) {
    const m = pr(t, MEAS - 0.35, 0.8, E.out), p = pr(t, w(7, 8) - 0.05, 0.3, E.back), a = pr(t, ALR - 0.15, 0.4, E.out), X = 640; bgd("teal"); cloud(150, 545, 0.6, "#D8FBF4"); water(t, GY + 34); home(184, GY - 10, 1.16, { t, look: [0.9, 0], blink: blink(t, 0.4), mood: 1, roof: "#22B08C", roofS: "#178268" }); land(X);
    if (a > 0) { g.save(); g.globalAlpha *= 0.9 * a; g.setLineDash([24, 16]); box(X + 10, GY - 80, 372, 190, 10); g.lineWidth = 11; g.strokeStyle = C.yel; g.stroke(); g.restore(); [0, 1].forEach((i) => { const u = Math.abs(Math.sin((t + i * 0.7) * 2.6)); fish(740 + i * 170, GY + 50 - 150 * u, 0.8, { t, c: i ? 3 : 1, f: i ? -1 : 1, open: 0.5, r: (i ? 1 : -1) * 0.7 * Math.cos((t + i * 0.7) * 2.6) }); }); }
    const tx = lerp(330, X - 14, m); if (m > 0) { rect(310, GY - 56, tx - 310, 22, C.ink, 4); rect(312, GY - 53, tx - 314, 16, C.yel, 3); for (let i = 0; i < (tx - 330) / 26; i++) rect(328 + i * 26, GY - 53, 4, i % 4 ? 7 : 12, C.ink); at2(310, GY - 46, () => { circ(0, 0, 36, C.ink); circ(0, 0, 29, C.coral); circ(0, 0, 11, C.cream); }); }
    bird("goose", lerp(330, 474, m), GY + 6, { t, s: 1.62, look: [0.9, a ? 0.2 : 0.4], shock: a, open: a ? 0.8 : 0.1, w: a ? 0.6 + 0.4 * Math.sin(t * 16) : -0.1, air: m > 0 && m < 1 ? 14 * Math.abs(Math.sin(t * 15)) : 0 });
    if (p > 0) sheet(846, 690, 380, 340, p, 0.04 + 0.02 * Math.sin(t * 2), "LAND TITLE", () => { rect(-164, -72, 328, 210, "#7CCB6B", 10); rect(-150, -40, 70, 90, C.coral, 6); [[-50, -30], [-30, 60], [10, 10]].forEach(([q, r]) => circ(q, r, 19, "#2FA36F")); if (a > 0) clip(() => box(-164, -72, 328, 210, 10), () => { rect(lerp(170, 30, a), -80, 200, 230, SEA); for (let i = 0; i < 7; i++) circ(lerp(170, 30, a), -66 + i * 34, 17, FOAM); }); g.save(); g.setLineDash([16, 11]); box(-164, -72, 328, 210, 10); g.lineWidth = 7; g.strokeStyle = C.ink; g.stroke(); g.restore(); }, "#5A3FB0"); if (t > SEAW - 0.1) at2(880, 922, () => big("GLUG", 0, 0, 70, C.cream), { s: pr(t, SEAW - 0.1, 0.2, E.back), r: 0.1 }); fishes(t, "#0C5AA6", SEAD, { fast: a > 0, open: a ? 0.5 : 0 });
  }

  // ---------- words, order ----------
  const HEADS = [
    [0, w(1, 6) - 0.12, "THE SEA", 132, C.cream, { sub: "ate your garden", sc: C.yel, ss: 92, p: ATE }], [w(1, 6) - 0.05, w(2, 0) - 0.3, "NOT YOURS", 126, C.yel, { sub: "any more", at: w(1, 11), sc: C.cream, ss: 94, p: NOTY }],
    [w(2, 0) + 0.02, w(2, 4) - 0.1, "THAT’S THE LAW", 110, C.cream, { p: LAWW }], [w(2, 4), w(2, 9) - 0.1, "THE SEA MOVES IN", 100, C.cream, { p: INN }], [w(2, 9), w(3, 0) - 0.3, "THAT PIECE", 118, C.yel, { sub: "goes to the state", at: GOES, sc: C.cream, ss: 84, p: STA }],
    [w(3, 0) + 0.02, w(3, 5) - 0.1, "NOBODY SIGNS", 114, C.cream, { p: SIGN }], [w(3, 5), w(4, 0) - 0.3, "YOUR LAND", 122, C.cream, { sub: "gets smaller", at: w(3, 11), sc: C.yel, ss: 92, p: SMA }],
    [w(4, 0) + 0.02, w(4, 5) - 0.08, "RIVERS TOO", 122, C.cream, { p: w(4, 4) }], [w(4, 5), w(5, 0) - 0.3, "A HUNGRY RIVER", 104, C.yel, { p: TAKE }],
    [w(5, 0) + 0.02, w(5, 7) - 0.1, "THE SEA GOES BACK", 96, C.cream, { p: OUT }], [w(5, 7), NOPE - 0.08, "BIGGER GARDEN?", 104, C.yel, { p: BIGG }], [NOPE, w(5, 13) - 0.1, "NOPE", 150, C.coral, { p: NOPE }], [w(5, 13), w(6, 0) - 0.3, "YOUR BORDER STAYS", 94, C.yel, { p: IS }],
    [w(6, 0) + 0.02, w(6, 5) - 0.1, "RIGHT NOW", 124, C.cream, { p: w(6, 4) }], [w(6, 5), w(7, 0) - 0.3, "ABOUT 15%", 128, C.yel, { sub: "of Malaysia’s coast", at: w(6, 8), sc: C.cream, ss: 80, p: FIF }],
    [w(7, 0) + 0.02, MEAS - 0.1, "BUYING BY THE WATER?", 90, C.cream], [MEAS, w(7, 8) - 0.1, "MEASURE", 136, C.yel, { p: MEAS }], [w(7, 8), FOL - 0.3, "THE LAND ON PAPER", 94, C.cream, { sub: "may be in the sea", at: ALR, sc: C.yel, ss: 84, p: SEAW }],
  ];
  const NOTES = [
    [w(1, 6), w(2, 0) - 0.35, ["Land the shoreline has moved over."]],
    [w(2, 4), w(3, 0) - 0.35, ["National Land Code, Section 49."]],
    [w(3, 5), w(4, 0) - 0.35, ["When the shoreline itself moves,", "not one high tide. Section 49."]],
    [w(4, 1), w(5, 0) - 0.35, ["When the river bed moves over your land.", "Section 49."]],
    [w(5, 12), w(6, 0) - 0.35, ["With one small exception, in Section 353."]],
    [w(6, 5), w(7, 0) - 0.35, ["1,348 km of 8,840 km is eroding. National", "Coastal Erosion Study, 2015."]],
    [w(7, 1), FOL - 0.35, ["Ask a licensed land surveyor.", "Peninsular Malaysia. Not legal advice."]],
  ];
  film(hook, [[w(2, 0), plan], [w(3, 0), shrink], [w(4, 0), river], [w(5, 0), border], [w(6, 0), coast, 0, 1], [w(7, 0), tape], [FOL, (q) => hook(q - F), 0, -1, 0.5]]);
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
