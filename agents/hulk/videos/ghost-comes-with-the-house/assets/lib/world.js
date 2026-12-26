// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best.
// A ghost pops out of the roof -> a zipped beak is not a long beak -> the sick horse from the law book -> so ask: deaths, floods -> tear up the deal -> paint over the damp -> their silence is an answer -> loops.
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
  const HAS = w(1, 2), GHO = w(1, 4), SELL = w(1, 7), TELL = w(1, 10), NO = w(2, 1), QUI = w(2, 4), NOTS = w(2, 7), LYI = w(2, 11), EX = w(3, 5), SICK = w(3, 10), HRS = w(3, 11), KNO = w(3, 13), SAYS = w(3, 15), NFR = w(3, 19);
  const LIE = w(4, 1), ASK = w(4, 4), DIE = w(4, 7), FLO = w(4, 11), IFL = w(5, 2), WHY = w(5, 5), MAY = w(5, 10), CAN = w(5, 14), DEAL = w(5, 16), PNT = w(6, 0), DAMP = w(6, 3), HID = w(6, 4), FRD = w(6, 10);
  const TRK = w(7, 3), SAY = w(7, 9), IFQ = w(7, 10), NOG = w(7, 19), NOW = w(7, 20), SIL = w(7, 22), ANS = w(7, 25);

  // ---------- the ghost, and two ways to use a beak ----------
  function ghost(x, y, s, o = {}) { const t = o.t || 0, l = o.look || [0, 0], sk = o.shock || 0, b = sk > 0.3 ? 0 : Math.max(blink(t, o.b || 0.3), o.lid || 0), by = 7 * Math.sin(t * 3 + (o.b || 0)); at2(x, y - (o.air || 0) - by, () => {
      if (o.glow !== 0) glow(0, -110, 190, "#B9A2FF", 0.4); const path = () => { g.beginPath(); g.moveTo(-76, -8); g.lineTo(-76, -112); g.bezierCurveTo(-76, -222, 76, -222, 76, -112); g.lineTo(76, -8); for (let i = 0; i < 4; i++) { const x0 = 76 - i * 38, q = 7 * Math.sin(t * 5 + i * 1.4); g.quadraticCurveTo(x0 - 9.5, 26 + q, x0 - 19, 2 + q * 0.4); g.quadraticCurveTo(x0 - 28.5, -20 + q, x0 - 38, -8); } g.closePath(); };
      const ar = o.arms ?? 0.2; [-1, 1].forEach((q) => at2(q * 70, -92, () => { ell(24, 0, 34, 17, o.c2 || "#D5CCF6"); ell(23, -3, 31, 14, o.c || "#FFFDF6"); }, { sx: q, sy: 1, r: q * (0.7 - 1.5 * (Array.isArray(ar) ? ar[q < 0 ? 0 : 1] : ar)) })); path(); fill(o.c || "#FFFDF6"); clip(path, () => { ell(92, -60, 52, 170, o.c2 || "#D5CCF6", 0.1); ell(-34, -164, 22, 11, "#FFF", -0.6); });
      [-1, 1].forEach((q) => { ell(q * 48, -92, 15, 9, "rgba(255,94,120,.45)"); const ex = q * 27 + l[0] * 9, ey = -120 + l[1] * 9; if (b > 0.85) line([[ex - 13, ey], [ex, ey + 6], [ex + 13, ey]], C.ink, 7); else { ell(ex, ey, 14 + 3 * sk, (20 + 4 * sk) * (1 - b), C.ink); circ(ex + 4, ey - 8 * (1 - b), 5 * (1 - b), "#FFF"); } });
      if (o.open) { ell(l[0] * 7, -80, 12 + 7 * o.open, 5 + 19 * o.open, "#8E2340"); if (o.open > 0.5) ell(l[0] * 7, -70, 9, 7, C.coral); } else { g.beginPath(); g.arc(l[0] * 7, -92, 16, 0.2 * Math.PI, 0.8 * Math.PI); g.lineWidth = 6; g.lineCap = "round"; g.strokeStyle = C.ink; g.stroke(); } if (o.extra) o.extra();
    }, { s, sx: s * (o.f || 1) * (1 + (o.sq || 0)), sy: s * (1 - (o.sq || 0)), r: o.r || 0, a: o.a ?? 1 }); }
  function seller(x, y, s, o = {}) { const { f = -1, zip = 0, long = 0, r = 0, ...b } = o; at2(x, y, () => { bird("hornbill", 0, 0, { t: 0, ...b, s: 1, f: 1, open: zip || long ? 0 : b.open });
      if (long > 0) { const L = 250 * long; poly([[80, -140], [120 + L, -98], [120 + L, -88], [70, -100]], C.yelS); poly([[80, -140], [120 + L, -98], [120 + L, -94], [74, -116]], C.yel); if (long > 0.7) at2(112 + L * 0.8, -104, () => { line([[0, 0], [6, -34]], "#1B9872", 6); ell(20, -40, 18, 9, "#4AC99B", -0.5); ell(-8, -30, 15, 8, "#2DB286", 0.5); }, { s: clamp((long - 0.7) * 4) }); }
      if (zip > 0) { const p = [[42, -120], [84, -112], [122, -90]], n = 12; line(p, "#5A5F88", 15); for (let i = 0; i < n * clamp(zip); i++) { const u = i / (n - 1) * 2, a = u < 1 ? 0 : 1, k = u - a > 1 ? 1 : u - a, q = [lerp(p[a][0], p[Math.min(a + 1, 2)][0], k), lerp(p[a][1], p[Math.min(a + 1, 2)][1], k)]; line([[q[0], q[1] - 6], [q[0], q[1] + 6]], "#E8EAF8", 4); } const e = clamp(zip) * 2, a = e < 1 ? 0 : 1, zx = lerp(p[a][0], p[a + 1][0], e - a), zy = lerp(p[a][1], p[a + 1][1], e - a); circ(zx, zy, 10, "#C5C9E6"); rect(zx - 6, zy, 12, 26, "#C5C9E6", 5); }
      if (b.sweat) [0, 1, 2].forEach((i) => { const u = mod((b.t || 0) * 1.1 + i / 3, 1); ell(-8 - 34 * u, -176 - 26 * u + 70 * u * u, 6, 10, "#8FD8FF"); });
    }, { sx: s * f, sy: s, r }); }
  const ghosts = (t, c, l, o = {}) => { rect(-40, 1310, W + 80, 700, c); rect(-40, 1310, W + 80, 14, l); [[1560, 4, 0.92], [1850, 3, 1.2]].forEach(([y, n, z], r) => { for (let i = 0; i < n; i++) { const x = (r ? 180 : 135) + i * (r ? 360 : 270); ghost(x, y - (o.hop ? 34 * Math.abs(Math.sin(t * 7 + i * 1.7)) : 0), z, { t: t + i * 0.8 + r, b: i * 0.7 + r, look: [0.25 * Math.sin(t * 2 + i), -0.8], arms: o.hop ? 1.2 : 0.2 + 0.2 * Math.sin(t * 3 + i), open: o.hop ? 0.7 : 0, shock: o.shock || 0, glow: 0, extra: o.zip ? () => { line([[-30, -80], [30, -80]], "#5A5F88", 13); for (let k = 0; k < 6; k++) line([[-25 + k * 10, -85], [-25 + k * 10, -75]], "#E8EAF8", 3.5); } : undefined }); } }); };
  const night = (n = 34) => { for (let i = 0; i < n; i++) circ(rnd(i + 3) * W, lerp(480, 880, rnd(i * 3 + 3)), 2 + rnd(i * 7) * 3.4, "#FFF6E3"); };
  const notesUp = (t, x, y) => [0, 1].forEach((i) => { const u = mod(t * 0.9 + i / 2, 1); at2(x + 46 * u + 10 * Math.sin(u * 8), y - 96 * u, () => { circ(0, 0, 11, C.yel); line([[10, -2], [10, -40], [26, -32]], C.yel, 6); }, { a: Math.sin(u * Math.PI) }); });

  // ---------- 1: a ghost comes out of the roof ----------
  function hook(t) {
    const T = t + 31, up = pr(t, GHO - 0.14, 0.3, E.back), sh = hit(t, GHO, 0.5), wh = t > SELL && t < F - 3; g.save(); g.translate(8 * sh * Math.sin(t * 70), 7 * sh * Math.cos(t * 61)); bgd("vio"); night(); circ(170, 600, 74, "#FFF0C2"); circ(198, 584, 62, "#4B31AC");
    if (!up) ghost(574, 737, 1.2, { t: T, look: [-0.5, 0.3], arms: 0.2 }); ground(GY - 14, "#1E5E52", "#4AC99B"); home(574, GY - 8, 1.3, { t: T, lit: true, look: [up ? 0.2 : -0.7, up ? -1 : 0], shock: up, mood: 1, blink: up ? 0 : blink(T, 0.4), roof: "#22B08C", roofS: "#178268", sq: 0.12 * sh });
    if (up) ghost(574, lerp(745, 772, up), lerp(1.1, 1.3, up), { t: T, look: [wh ? -0.8 : -0.5, 0.2], open: t < SELL ? 0.9 : 0.2, arms: t < SELL ? 1.2 : [0.3, 1.0 + 0.4 * Math.sin(t * 11)], sq: 0.14 * sh, a: 0.94 }); bits(t, GHO, 574, 620, 14, { v: 800, sz: 20, cs: ["#22B08C", "#178268", C.cream] });
    sign("FOR SALE", 392, 900, 44, C.coral, "#FFF", { post: 146, r: -0.05 + 0.08 * sh * Math.sin(t * 30) }); bird("goose", 142 - 14 * up, GY + 8, { t: T, s: 1.8, look: [0.8, up ? -0.7 : 0], shock: up, open: up ? 0.8 : 0, w: up ? -0.5 : 1.8, rot: -0.08 * up });
    seller(930, GY + 8, 1.85, { t: T, look: [wh ? -0.7 : 0.6, wh ? -0.8 : 0], shock: up && !wh ? 0.6 : 0, sweat: wh, open: wh ? 0.25 : 0, w: wh ? 1.9 : up ? 0.3 : 1.8 }); if (wh) notesUp(t, 800, 700); ghosts(t, "#20105E", "#573ABD", { hop: t > GHO && t < SELL }); g.restore();
  }

  // ---------- 2: quiet is not the same as lying ----------
  function quiet(t) {
    const sp = pr(t, QUI - 0.2, 0.4, E.io), z = clamp((t - QUI + 0.05) / 0.45), ly = pr(t, LYI - 0.05, 0.4, E.back), ne = pr(t, NOTS - 0.05, 0.25, E.back); bgd("warm"); ground(GY - 14, "#C9543C", "#FFB08A"); if (sp > 0) rect(W + 60 - 600 * sp, -60, 700, GY + 46, "rgba(142,35,64,.42)");
    const x = lerp(520, 190, sp); ghost(x - 230 + 190 * sp, GY - lerp(60, 210, sp), lerp(1.15, 0.8, sp), { t, look: [0.9, 0], open: t < NO + 0.5 ? 0.6 : 0, arms: [0.2, 0.9 + 0.3 * Math.sin(t * 12)] }); seller(x + 20, GY + 8, lerp(2.3, 1.75, sp), { t, f: 1, look: [0.8, t > NO && t < QUI ? 0.5 : 0], zip: z, sweat: z >= 1, rot: t < QUI ? 0.09 * Math.sin((t - NO) * 16) * (t > NO - 0.1 ? 1 : 0) : 0, w: 1.6 });
    if (sp > 0) seller(lerp(1500, 930, sp), GY + 8, 1.75, { t, f: -1, look: [0.8, 0], long: 0.5 * ly, open: t < LYI ? 0.6 * Math.abs(Math.sin(t * 11)) : 0, w: ly ? -0.4 : 0.6 }); if (ne > 0) at2(540, 640, () => { circ(0, 8, 84, "rgba(20,10,60,.3)"); circ(0, 0, 84, C.ink); circ(0, 0, 74, C.yel); [-16, 18].forEach((y) => line([[-34, y], [34, y]], C.ink, 16)); line([[22, -44], [-22, 46]], "#D7263D", 15); }, { s: ne, r: 0.05 * Math.sin(t * 5) });
    if (sp >= 1) { sign("QUIET", 250, 590, 56, C.cream, C.ink, { s: pr(t, QUI, 0.25, E.back) }); if (t > LYI - 0.08) sign("LYING", 830, 590, 56, "#D7263D", "#FFF", { s: pr(t, LYI - 0.08, 0.25, E.back) }); } ghosts(t, "#8E2C3A", "#FF8A6B", { zip: z >= 1 });
  }

  // ---------- 3: the sick horse in the law book ----------
  function horse(x, y, s, o = {}) { const t = o.t || 0, k = o.sick || 0, c = mix("#C98242", "#9DBB6B", 0.75 * k), d = mix("#9A5A28", "#6F9148", 0.75 * k), sn = o.sneeze || 0; at2(x, y, () => {
      ell(0, 4, 190, 14, "rgba(20,10,60,.25)"); [[-104, 0.05], [-66, -0.03], [70, 0.04], [104, -0.05]].forEach(([a, r], i) => at2(a, -112, () => { rect(-15, 0, 30, 112, i % 2 ? c : d, 10); rect(-17, 92, 34, 20, "#4A2A14", 6); }, { r: r + 0.03 * k * Math.sin(t * 22 + i) })); g.beginPath(); g.moveTo(-132, -186); g.quadraticCurveTo(-200, -170 + 8 * Math.sin(t * 3), -186, -70); g.lineWidth = 26; g.lineCap = "round"; g.strokeStyle = "#5E2A12"; g.stroke();
      ell(-6, -156, 146, 66, c); clip(() => { g.beginPath(); g.ellipse(-6, -156, 146, 66, 0, 0, TAU); }, () => ell(-10, -106, 150, 34, d)); if (k > 0.4) [[-70, -176, 13], [-30, -148, 9], [-96, -146, 8], [20, -180, 10]].forEach(([a, b, r]) => circ(a, b, r * clamp((k - 0.4) * 3), "#D7263D"));
      at2(118, -178, () => { poly([[-44, 20], [6, 40], [72, -78], [22, -108]], c); poly([[-44, 20], [-20, 26], [40, -96], [18, -112]], "#5E2A12"); at2(54, -96, () => { ell(38, 12, 62, 30, c, 0.35); ell(76, 28, 28, 23, mix("#F0C79A", "#C9DDA0", k), 0.3); circ(86, 22, 4, C.ink); poly([[-10, -22], [-4, -60], [16, -28]], d); eye(30, 0, 13, { look: [0.6, o.lk ?? 0.2], shock: 0, lid: 0.5 * k * (1 - sn), open: 0, blink: sn > 0.5 ? 1 : 0 }, c); if (k > 0.5 && !sn) { line([[72, 44], [122, 66]], "#FFF", 12); line([[74, 45], [106, 59]], "#D7263D", 5); } if (sn) ell(74, 46, 8, 13 * sn, "#5A1026"); }, { r: 0.24 * k - 0.35 * sn + 0.03 * Math.sin(t * 2) }); });
    }, { sx: s * (o.f || 1), sy: s, r: o.r || 0 }); }
  function book(t) {
    const op = pr(t, w(3, 1) - 0.1, 0.45, E.out), p = pr(t, EX - 0.05, 0.4, E.back), k = pr(t, SICK - 0.1, 0.35, E.out), z = clamp((t - SAYS + 0.02) / 0.35), sn = [HRS + 0.12, KNO + 0.55].some((a) => t > a && t < a + 0.26) ? 1 : 0, s1 = pr(t, w(3, 8) - 0.35, 0.4, E.back); bgd("sun"); ground(GY - 40, "#D97B12", "#FFDD88");
    at2(540, GY + 24, () => { rect(-470 * op, -40, 940 * op, 74, "#8E2340", 14); [-1, 1].forEach((q) => { poly([[0, 8], [q * 440 * op, -4], [q * 420 * op, -86], [0, -62]], "#FFF6E3"); poly([[0, 8], [q * 90 * op, 4], [q * 86 * op, -64], [0, -62]], "#EFD9BD"); for (let i = 0; i < 3; i++) line([[q * 120 * op, -56 + i * 22], [q * 380 * op, -62 + i * 22]], "#CFBfa0", 6); }); });
    if (p > 0) { horse(520, GY - 24, 1.36 * p, { t, sick: k, sneeze: sn, r: -0.06 * sn }); } if (sn) { [HRS + 0.12, KNO + 0.55].forEach((a, i) => bits(t, a, 800, 760, 14, { v: 700, life: 0.5, sz: 13, gy: 300, cs: ["#D6F59A", "#B7DE72"], seed: i })); }
    if (s1 > 0) { seller(lerp(1240, 966, s1), GY + 22, 1.55, { t, look: [t > KNO - 0.05 && t < SAYS ? 0.9 : 0.5, -0.1], shock: t > KNO - 0.05 && t < SAYS ? 0.6 : 0, zip: t > SAYS - 0.02 ? z : 0, sweat: t > KNO, w: 1.7 }); }
    bird("goose", 120, GY + 22, { t, s: 1.45, look: [0.8, sn ? -0.4 : 0], shock: 0, open: 0.2, w: 0.2 + 0.2 * Math.sin(t * 9) }); coin(216, 850 + 8 * Math.sin(t * 5), 36, 1); coin(252, 806 + 8 * Math.sin(t * 5 + 1), 36, 1); if (t > NFR - 0.32) stamp("NOT FRAUD", 500, 640, 96, "#138A68", pr(t, NFR - 0.3, 0.16, E.out), -0.08); ghosts(t, "#B8620E", "#FFBA3F");
  }

  // ---------- 4: so ask ----------
  function ask(t) {
    const L = pr(t, LIE - 0.02, 0.25, E.back) * (1 - pr(t, ASK - 0.3, 0.2)), a = pr(t, DIE - 0.45, 0.25, E.back) * (1 - pr(t, w(4, 9) - 0.12, 0.14)), f = pr(t, w(4, 9) - 0.02, 0.25, E.back), wl = lerp(GY + 60, 838, pr(t, FLO - 0.12, 0.6, E.io)), fl = t > FLO - 0.12; bgd("blue"); cloud(160, 545, 0.6, "#E4F3FF");
    home(560, GY - 8, 1.3, { t, look: [0.4, fl ? 0.8 : 0], mood: 0.4, shock: fl ? 1 : 0, blink: blink(t, 0.4) }); if (!fl && t > ASK) ghost(866, 716, 0.92, { t, look: [-0.8, 0], open: a ? 0.7 : 0, arms: [0.2, a ? 1.6 + 0.3 * Math.sin(t * 16) : 0.3] }); ground(GY - 14, "#2E9E66", "#7FE0A0");
    seller(920, GY + 8, 1.85, { t, look: [0.7, fl ? 0.7 : -0.1], long: L, shock: fl ? 0.9 : a ? 0.5 : 0, sweat: t > DIE, open: 0, w: fl ? -0.6 : 1.7 }); bird("goose", 150, GY + 8, { t, s: 1.85, look: [0.9, 0], open: t > ASK ? 0.3 + 0.5 * Math.abs(Math.sin(t * 10)) : 0, shock: L, w: t > ASK ? -0.2 : 1.7 }); if (t > ASK - 0.05) at2(288, 716, () => { poly([[0, -14], [84, -52], [84, 52], [0, 14]], C.coral); rect(-22, -17, 28, 34, C.yel, 6); rect(78, -56, 14, 112, C.yel, 6); }, { s: pr(t, ASK - 0.05, 0.22, E.back), r: 0.05 * Math.sin(t * 20) });
    if (a > 0) at2(470, 562, () => { bubble(0, 0, 520, 128, -110, 112); text("Did someone die here?", 0, 16, 46, C.ink); }, { s: a }); if (f > 0) at2(470, 562, () => { bubble(0, 0, 400, 128, -110, 112); text("Does it flood?", 0, 18, 52, C.ink); }, { s: f });
    if (fl) { g.beginPath(); g.moveTo(-40, H); for (let i = 0; i <= 12; i++) g.lineTo(-40 + i * 97, wl + 12 * Math.sin(t * 5 + i * 1.1)); g.lineTo(W + 40, 1312); g.lineTo(-40, 1312); g.closePath(); g.save(); g.globalAlpha = 0.72; fill("#38B6F0"); g.restore(); for (let i = 0; i < 5; i++) line([[60 + i * 220, wl + 50 + (i % 2) * 40], [130 + i * 220, wl + 50 + (i % 2) * 40]], "rgba(255,255,255,.6)", 8); ghost(356, wl + 34 + 8 * Math.sin(t * 5), 0.95, { t, look: [0.6, -0.1], open: 0.4, arms: 1.1, r: 0.08 * Math.sin(t * 4), extra: () => { g.beginPath(); g.ellipse(0, -34, 92, 30, 0, 0, TAU); g.lineWidth = 34; g.strokeStyle = C.coral; g.stroke(); for (let i = 0; i < 6; i++) { const q = i / 6 * TAU; line([[Math.cos(q) * 80, -34 + Math.sin(q) * 22], [Math.cos(q) * 106, -34 + Math.sin(q) * 38]], "#FFF", 14); } } }); }
    if (L > 0.4) { stamp("FRAUD", 600, 610, 104, "#D7263D", clamp(L), -0.1); } ghosts(t, "#0B4A92", "#3590E3", { hop: fl });
  }

  // ---------- 5: cancel the deal ----------
  function cancel(t) {
    const L = pr(t, IFL - 0.05, 0.35, E.back), te = pr(t, CAN - 0.05, 0.3, E.out), sp = 250 * te, pull = t > MAY ? 1 - te : 0; bgd("red"); g.save(); g.globalAlpha *= 0.22; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * 0.25; poly([[540, 780], [540 + Math.cos(a) * 1300, 780 + Math.sin(a) * 1300], [540 + Math.cos(a + 0.26) * 1300, 780 + Math.sin(a + 0.26) * 1300]], "#FF7A93"); } g.restore(); ground(GY - 14, "#5A0D26", "#E24A68");
    const pg = () => sheet(0, 0, 380, 470, 1, 0, "THE DEAL", () => { home(0, 66, 0.44, { t, flat: true, shock: L, look: [0.8, 0] }); [0, 1].forEach((i) => rect(-140, 96 + i * 32, 280 - i * 60, 14, "#CFC9EE", 7)); rect(-140, 170, 130, 8, "#8E8AB8", 4); rect(20, 170, 120, 8, "#8E8AB8", 4); text("Goose", -76, 162, 34, C.navy); text("Seller", 80, 162, 34, C.navy); }, "#8E2340"); const zz = [[0, -260], [22, -180], [-18, -110], [20, -40], [-16, 30], [18, 100], [-14, 170], [0, 260]];
    [-1, 1].forEach((q) => at2(540 + q * sp + 5 * pull * Math.sin(t * 40), 780 + 30 * te, () => clip(() => { g.beginPath(); g.moveTo(q * 260, -270); zz.forEach(([a, b]) => g.lineTo(te ? a : q * -1, b)); g.lineTo(q * 260, 270); g.closePath(); }, pg), { r: q * 0.16 * te })); bits(t, CAN, 540, 740, 18, { v: 900, sz: 18, cs: ["#FFF6E3", "#CFC9EE"] });
    seller(950, GY + 8, 1.8, { t, look: [0.8, 0], long: L * (1 - 0.4 * te) * 0.9, shock: te, sweat: te, w: te ? -0.5 : 1.7 }); bird("goose", 142 - 16 * te, GY + 8, { t, s: 1.85, look: [0.9, 0], shock: t > IFL && t < WHY ? 0.8 : 0, open: te ? 0.8 : 0.2, w: t > MAY ? -0.15 + 0.2 * te * Math.sin(t * 14) : 1.7, rot: -0.14 * pull - 0.05 * te }); if (te > 0) { ghost(540, 990, 0.95 * pr(t, CAN + 0.1, 0.3, E.back), { t, open: 0.6, arms: 1.3, look: [-0.5, -0.2] }); confetti(t, DEAL, 540, 700, 24); } ghosts(t, "#4A0A20", "#B3234A", { hop: te > 0 });
  }

  // ---------- 6: painting over the damp ----------
  function paint(t) {
    const p = pr(t, PNT - 0.1, w(6, 3) - w(6, 0) + 0.25, E.io), dr = pr(t, FRD - 0.35, 0.6, E.out), rx = 250 + 540 * p, ry = 700 + 90 * Math.sin(p * 14); rect(-60, -60, W + 120, H + 120, "#BFE8DC"); for (let i = 0; i < 8; i++) rect(i * 150 - 10, 460, 60, 600, "#CDEFE5"); ground(GY - 30, "#8A5A34", "#C98242"); rect(-40, GY - 60, W + 80, 32, "#FFF6E3");
    const stain = () => { [[420, 720, 150, 120], [560, 680, 170, 130], [660, 780, 130, 110], [500, 820, 150, 90]].forEach(([a, b, c, d]) => ell(a, b, c, d, "#7E8F62")); [[430, 730, 110, 84], [560, 700, 120, 84], [640, 780, 90, 70]].forEach(([a, b, c, d]) => ell(a, b, c, d, "#5F7048")); for (let i = 0; i < 9; i++) circ(390 + rnd(i) * 330, 640 + rnd(i + 20) * 200, 8 + rnd(i + 9) * 10, "#46553A"); [440, 560, 670].forEach((a, i) => { const u = mod(t * 0.7 + i / 3, 1); ell(a, 850 + 130 * u, 9, 15, `rgba(96,140,160,${1 - u})`); }); };
    stain(); at2(540, 730, () => face({ skin: "#5F7048", t, look: [0.6, 0], shock: p > 0 && p < 1 ? 1 : 0, blink: blink(t, 0.2), mood: -1 }), { s: 1.7 });
    const cov = () => { g.beginPath(); g.moveTo(230, 520); g.lineTo(rx, 520); g.lineTo(rx, 960); const n = 9; for (let i = n; i >= 0; i--) { const x = 230 + (rx - 230) * i / n; g.lineTo(x, 960); } g.closePath(); }; if (p > 0) { clip(cov, () => { rect(230, 520, 600, 440, "#FFB3C7"); if (dr > 0) { clip(() => { g.beginPath(); g.moveTo(330, 640); g.quadraticCurveTo(540, 560 - 20 * dr, 740, 650); g.lineTo(720, 650 + 230 * dr); g.quadraticCurveTo(540, 700 + 260 * dr, 350, 650 + 210 * dr); g.closePath(); }, () => { rect(230, 500, 600, 470, "#BFE8DC"); stain(); at2(540, 730, () => face({ skin: "#5F7048", t, look: [0.6, 0.1], shock: 0.4, mood: -1 }), { s: 1.7 }); }); } }); }
    if (dr > 0) at2(540, 880 + 60 * dr, () => { g.beginPath(); g.moveTo(-200, -20); g.quadraticCurveTo(0, 50, 190, -30); g.quadraticCurveTo(200, 30, 120, 40); g.quadraticCurveTo(0, 90, -130, 40); g.quadraticCurveTo(-210, 30, -200, -20); g.closePath(); fill("#F48CA8"); }, { sy: 0.4 + 0.6 * dr, sx: 1 });
    ghost(150, 960, 1.05, { t, look: [0.8, 0.1], shock: p > 0 && p < 1 ? 0.7 : 0, open: dr ? 0.8 : 0.1, arms: dr ? [0.2, 1.1] : 0.2, glow: 0, extra: () => { if (p >= 1) { rect(-60, -205, 100, 26, "#FFB3C7", 10); [[-40, 40], [0, 60], [28, 34]].forEach(([a, h]) => rect(a - 8, -186, 16, h, "#FFB3C7", 8)); } } });
    const sx = lerp(1010, 985, p); seller(sx, GY + 22, 1.95, { t, look: [0.8, dr ? 0.4 : -0.2], shock: dr, sweat: dr, open: dr ? 0.6 : 0, w: -0.35 }); if (dr <= 0) at2(rx, ry, () => { line([[20, 40], [150, 170]], "#7A3B12", 14); line([[0, 0], [20, 0], [20, 40]], "#9A9FC6", 10); rect(-34, -84, 46, 168, "#FF8FAF", 20); rect(-34, -84, 16, 168, "#FFB3C7", 10); }); if (t > FRD - 0.04) stamp("FRAUD", 540, 590, 92, "#D7263D", pr(t, FRD - 0.04, 0.16, E.out), -0.07); ghosts(t, "#5E3A1C", "#C98242", { shock: dr });
  }

  // ---------- 7: their silence is an answer ----------
  function trick(t) {
    const k = pr(t, TRK - 0.2, 0.3, E.back), m = pr(t, IFQ - 0.12, 0.25, E.back), n = clamp((t - IFQ + 0.1) / (NOG - IFQ + 0.2)), dots = t > NOG + 0.2 && t < SIL - 0.1, s = pr(t, SIL - 0.08, 0.25, E.back); bgd("teal"); ground(GY - 14, "#2E9E66", "#7FE0A0"); ghost(842, 760, 1.15, { t, look: [-0.8, 0.2], arms: [0.2, 0.9 + 0.5 * Math.sin(t * 9)], open: s ? 0.7 : 0.1, a: pr(t, TRK, 0.4) });
    at2(560, 0, () => { rect(-262, 494, 524, 592, C.ink, 52); rect(-240, 516, 480, 548, "#E9E3D3", 34); clip(() => box(-240, 516, 480, 548, 34), () => { rect(-240, 516, 480, 104, "#178268"); circ(-178, 568, 38, "#FFF6E3"); clip(() => { g.beginPath(); g.arc(-178, 568, 36, 0, TAU); }, () => bird("hornbill", -186, 692, { t, s: 0.86, legs: false, look: [0.6, 0] })); text("Seller", -60, 584, 46, "#FFF"); });
      if (m > 0) at2(44, 730, () => { rect(-180, -92, 360, 194, "#BDF2C6", 24); poly([[168, 60], [204, 104], [140, 100]], "#BDF2C6"); const ws = [["If", "you", "keep", "quiet,"], ["I’ll", "take", "it"], ["there’s", "no", "ghost."]], tot = 10; let q = 0; ws.forEach((l, i) => { const c = l.filter((_, j) => q + j < Math.ceil(n * tot)); q += l.length; g.font = "800 42px Outfit"; text(c.join(" "), 0, -36 + i * 52, 42, C.ink); }); if (n >= 1) [0, 14].forEach((d) => line([[116 + d, 82], [124 + d, 90], [140 + d, 72]], "#1F9BE8", 5)); }, { s: m });
      if (dots || s) at2(-96, 898, () => { rect(-120, -52, 240, 104, "#FFF", 26); poly([[-108, 10], [-140, 60], [-70, 50]], "#FFF"); [-1, 0, 1].forEach((i) => circ(i * 46, dots ? -10 * Math.max(0, Math.sin(t * 9 - i)) : 0, 15, s ? C.ink : "#9A9FC6")); }, { s: 1 + 0.12 * hit(t, SIL, 0.4) }); }, { s: k || 0.001 });
    if (s && t > ANS - 0.06) stamp("NO GHOST", 590, 1004, 62, "#138A68", pr(t, ANS - 0.06, 0.16, E.out), -0.08); bird("goose", 158, GY + 8, { t, s: 1.9, look: [0.9, t > SAY ? 0 : -0.3], open: t > TRK && t < NOG + 0.4 ? 0.2 + 0.4 * Math.abs(Math.sin(t * 10)) : s ? 0.4 : 0, w: t > SAY ? -0.3 : 1.6 }); if (s) seller(972, GY + 8, 1.45, { t, look: [0.8, 0], zip: 1, sweat: true, shock: 0.5, w: 1.6 }); if (t > ANS) confetti(t, ANS, 540, 640, 26); ghosts(t, "#1C7A4C", "#4BC27A", { hop: t > ANS, zip: 0 });
  }

  // ---------- words, order ----------
  const HEADS = [
    [0, w(1, 5) - 0.1, "THIS HOUSE", 126, C.cream, { sub: "has a ghost", sc: C.yel, ss: 94, p: GHO }], [w(1, 5), w(2, 0) - 0.3, "MUST THE SELLER", 106, C.cream, { sub: "tell you?", at: w(1, 8), ss: 96, p: TELL }],
    [w(2, 0) + 0.02, w(2, 2) - 0.08, "USUALLY? NO.", 122, C.yel, { p: NO }], [w(2, 2), NOTS - 0.1, "KEEPING QUIET", 112, C.cream, { p: QUI }], [NOTS - 0.02, w(3, 0) - 0.3, "IS NOT LYING", 116, C.yel, { p: LYI }],
    [w(3, 0) + 0.02, w(3, 6) - 0.1, "THE LAW’S EXAMPLE", 98, C.cream, { p: EX }], [w(3, 6), w(3, 12) - 0.1, "A SICK HORSE", 118, C.yel, { p: HRS }], [w(3, 12), w(3, 17) - 0.1, "HE KNOWS", 122, C.cream, { sub: "and says nothing", at: w(3, 14), ss: 86, p: SAYS }], [w(3, 17), w(4, 0) - 0.3, "THAT’S NOT FRAUD", 100, C.yel, { p: NFR }],
    [w(4, 0) + 0.02, w(4, 3) - 0.08, "BUT LYING IS", 118, C.coral, { p: w(4, 2) }], [w(4, 3), w(5, 0) - 0.3, "SO ASK", 132, C.yel, { p: ASK }],
    [w(5, 0) + 0.02, MAY - 0.12, "IF THEY LIE", 122, C.cream, { p: IFL }], [MAY - 0.08, w(6, 0) - 0.3, "YOU MAY CANCEL", 106, C.yel, { sub: "the deal", at: w(5, 15), sc: C.cream, ss: 92, p: CAN }],
    [w(6, 0) + 0.02, HID - 0.1, "PAINTED OVER", 116, C.cream, { sub: "the damp?", at: w(6, 2), sc: C.yel, ss: 92, p: DAMP }], [HID, w(7, 0) - 0.3, "HIDING IT", 124, C.cream, { sub: "can be fraud too", at: w(6, 8), sc: C.yel, ss: 86, p: FRD }],
    [w(7, 0) + 0.02, SAY - 0.1, "THE LAW BOOK TRICK", 96, C.cream, { p: TRK }], [SAY, w(7, 20) - 0.1, "TEXT THEM THIS", 108, C.yel, { p: SAY }], [w(7, 20), FOL - 0.3, "THEIR SILENCE", 114, C.cream, { sub: "is an answer", at: w(7, 23), sc: C.yel, ss: 92, p: ANS }],
  ];
  const NOTES = [
    [w(2, 2), w(3, 0) - 0.35, ["Unless they have a duty to speak.", "Contracts Act 1950, Section 17."]],
    [w(3, 1), w(4, 0) - 0.35, ["Contracts Act 1950, Section 17, example (a)."]],
    [w(4, 1), w(5, 0) - 0.35, ["Saying something they don’t believe is true,", "to fool you. Section 17(a)."]],
    [w(5, 1), w(6, 0) - 0.35, ["A court may have to decide. Not if a simple", "check would have shown it. Section 19."]],
    [w(6, 1), w(7, 0) - 0.35, ["Contracts Act 1950, Section 17(b)."]],
    [w(7, 3), FOL - 0.35, ["Section 17, example (c). Send it in writing,", "so you can keep it. Not legal advice."]],
  ];
  film(hook, [[w(2, 0), quiet], [w(3, 0), book, 0, 1], [w(4, 0), ask], [w(5, 0), cancel], [w(6, 0), paint, 0, 1], [w(7, 0), trick], [FOL, (q) => hook(q - F), 0, -1, 0.5]]);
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
