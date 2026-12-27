// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best.
// Gold in the garden, a glove takes it -> the land as a slab of layers -> a mole tags the ores -> soil stops at the gate -> the lorry, the bars -> what you do own -> ask first -> loops.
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
  const SORRY = w(1, 5), GRAB = w(1, 6), YOURS = w(1, 8);
  const OWN = w(2, 3), LAND = w(2, 5), METAL = w(2, 8), MIN = w(2, 10), THOSE = w(2, 13), STATE = w(2, 17);
  const G1 = w(3, 0), G2 = w(3, 1), G3 = w(3, 2), UNDER = w(3, 7), TOM = w(3, 9);
  const DIG = w(4, 3), MOVE = w(4, 5), USE = w(4, 7), GARD = w(4, 11), CANT = w(4, 12), LEAVE = w(4, 15);
  const PERM = w(5, 5), JAIL = w(5, 10), FIVE = w(5, 13), TOP = w(6, 6), SKYW = w(6, 9), DEEP = w(6, 11), NEED = w(6, 15), ASK = w(7, 3), TELL = w(7, 7);

  // ---------- ores with faces, the glove, the mole ----------
  const ORE = { gold: ["#FFC52E", "#FFE27A", "#D98A12"], tin: ["#C9D2E6", "#EEF3FF", "#8E9ABD"], iron: ["#C2553A", "#E58862", "#8A3322"] };
  function ore(x, y, s, k, o = {}) { const c = ORE[k]; at2(x, y, () => { const p = [[-84, 10], [-66, -48], [-18, -72], [34, -64], [80, -22], [74, 40], [26, 66], [-40, 60]]; poly(p.map(([a, b]) => [a * 1.09, b * 1.1 + 3]), C.ink); poly(p, c[0]); poly([[-66, -48], [-18, -72], [34, -64], [6, -36], [-40, -30]], c[1]); poly([[80, -22], [74, 40], [26, 66], [46, 14]], c[2]); at2(-4, 6, () => face({ skin: c[2], ...o }), { s: 1.05 }); }, { sx: s * (1 + (o.sq || 0)), sy: s * (1 - (o.sq || 0)), r: o.r || 0 }); if (o.sh) for (let i = 0; i < 4; i++) { const q = mod((o.t || 0) * 0.8 + i / 4, 1), a = i * 1.7 + 0.4; at2(x + Math.cos(a) * 105 * s, y - 10 * s + Math.sin(a) * 88 * s, () => poly([[0, -26], [6, -6], [26, 0], [6, 6], [0, 26], [-6, 6], [-26, 0], [-6, -6]], "#FFFDF6"), { s: s * Math.sin(q * Math.PI), r: q }); } }
  function glove(x, y, s, o = {}, inner) { const p = o.pinch ?? 1; at2(x, y, () => { // comes from above, holds things
      rect(-86, -1500, 172, 1290, C.ink); rect(-78, -1500, 156, 1290, "#2B2F73"); rect(30, -1500, 48, 1290, "#1E2157"); [-300, -400, -500].forEach((q) => circ(-40, q, 13, C.yel)); rect(-100, -236, 200, 62, C.ink, 18); rect(-92, -230, 184, 48, C.yel, 14); text(o.tag || "THE STATE", 0, -194, 34, C.ink);
      const fg = (a, b, l, wd) => at2(a, -110, () => { rect(-wd / 2 - 6, -10, wd + 12, l + 14, C.ink, wd / 2 + 6); rect(-wd / 2, -4, wd, l + 2, "#FFFDF6", wd / 2); }, { r: b }); fg(74, -0.55 + 0.75 * p, 118, 46); rect(-98, -186, 196, 118, C.ink, 48); rect(-90, -180, 180, 106, "#FFFDF6", 42); rect(20, -180, 70, 106, "#E0DAF2", 36);
      if (inner) inner(); [[-70, 0.62], [-26, 0.28]].forEach(([a, b], i) => fg(a, b * (1 - p) - 0.14 * p + i * 0.02, 128, 44));
    }, { s, r: o.r || 0 }); }
  function mole(x, y, s, o = {}) { const t = o.t || 0; at2(x, y, () => { // a mining officer
      ell(0, 0, 100, 14, "rgba(20,10,60,.35)"); const b = () => { g.beginPath(); g.moveTo(-86, 0); g.bezierCurveTo(-104, -130, -62, -214, 0, -214); g.bezierCurveTo(62, -214, 104, -130, 86, 0); g.closePath(); }; b(); fill("#6B4A8E"); clip(b, () => { rect(38, -230, 80, 240, "#543873"); rect(-110, -96, 220, 100, "#FF9A2E"); rect(-110, -64, 220, 14, "#FFF6E3"); rect(-8, -96, 16, 100, "#E07F16"); });
      const l = o.look || [0.3, 0]; [-1, 1].forEach((q) => { circ(q * 30, -158, 27, C.ink); circ(q * 30, -158, 21, "#FFFDF6"); circ(q * 30 + l[0] * 9, -158 + l[1] * 9, 9, C.ink); }); ell(0, -122, 25, 18, "#FF9DB5"); ell(-7, -128, 7, 5, "#FFD0DC"); if (o.open) ell(0, -96, 13, 11 * o.open, C.ink);
      g.beginPath(); g.arc(0, -190, 74, Math.PI, 0); g.closePath(); fill(C.yelS); g.beginPath(); g.arc(-8, -194, 64, Math.PI, 0); g.closePath(); fill(C.yel); rect(-92, -198, 184, 20, C.yelS, 10); circ(0, -226, 20, "#FFF6E3"); circ(0, -226, 12, "#8CFFE9");
      const st = o.st ?? 0; at2(84, -96, () => { line([[-10, 0], [54, 0]], "#543873", 30); at2(70, 0, () => { rect(-15, -56, 30, 74, "#A9572A", 10); circ(0, -60, 21, "#D98A4F"); rect(-46, 14, 92, 30, "#8E2340", 8); }, { r: 0.2 - 0.2 * st }); }, { r: -0.9 + 1.25 * st }); [-40, 40].forEach((q) => ell(q, -2, 28, 12, "#FF9DB5"));
    }, { sx: s * (o.f || 1), sy: s, r: o.r || 0 }); }
  const soil = (y0, seed = 0, cs = ["#9A5A2B", "#834A21", "#6B3A18", "#52290F"]) => { cs.forEach((c, i) => { g.beginPath(); const y = y0 + i * 235; g.moveTo(-60, y); for (let x = -60; x <= W + 60; x += 60) g.lineTo(x, y + (i ? 16 * Math.sin(x * 0.009 + i * 2 + seed) : 0)); g.lineTo(W + 60, H + 60); g.lineTo(-60, H + 60); g.closePath(); fill(c); }); for (let i = 0; i < 30; i++) { const y = y0 + 50 + rnd(i * 3 + seed) * (H - y0 - 40); ell(rnd(i + seed) * W, y, 10 + rnd(i * 5) * 20, 7 + rnd(i * 5) * 12, "rgba(20,8,4,.2)", rnd(i)); } };
  const grass = (y, c = "#4BC27A", l = "#8BE8A5") => { rect(-60, y - 16, W + 120, 40, c); rect(-60, y - 16, W + 120, 12, l); for (let i = 0; i < 19; i++) poly([[i * 60 - 14, y + 20], [i * 60 + 16, y + 48 + 10 * rnd(i)], [i * 60 + 46, y + 20]], c); };
  const worm = (x, y, t, s = 1) => at2(x, y, () => { g.beginPath(); for (let i = 0; i <= 10; i++) g.lineTo(-60 + i * 12, 9 * Math.sin(i * 0.9 + t * 4)); g.lineWidth = 24; g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "#FF9DB5"; g.stroke(); const hy = 9 * Math.sin(9 + t * 4) - 6; circ(56, hy, 8, "#FFFDF6"); circ(70, hy, 8, "#FFFDF6"); circ(58, hy - 1, 4, C.ink); circ(72, hy - 1, 4, C.ink); }, { s });
  const shovel = (x, y, r, s = 1) => at2(x, y, () => { rect(-8, -190, 16, 170, "#A9572A", 7); rect(-34, -206, 68, 18, "#7A3B12", 9); poly([[-38, -34], [38, -34], [32, 34], [0, 62], [-32, 34]], "#C5C9E6"); poly([[4, -34], [38, -34], [32, 34], [4, 60]], "#8E93B8"); }, { s, r });
  const deco = (t, seed = 0, look = [0, -0.9], o = {}) => { [["gold", 170, 1470, 0.8], ["tin", 560, 1560, 0.72], ["iron", 900, 1450, 0.78], ["iron", 250, 1750, 0.8], ["gold", 640, 1800, 0.9], ["tin", 940, 1700, 0.74]].forEach(([k, x, y, s], i) => { ell(x, y + 6, 122 * s, 104 * s, "rgba(20,8,4,.4)"); ore(x, y + 5 * Math.sin(t * 2.4 + i * 1.7), s, k, { t: t + i, look, mood: 1, blink: blink(t, i + seed), sh: i % 2 === seed % 2, ...o }); }); worm(400, 1400, t); worm(760, 1660, t + 2, 0.9); };

  // ---------- 1: gold, and a glove ----------
  function hook(t) {
    const sh = hit(t, SORRY, 0.5), th = pr(t, SORRY - 0.3, 0.35, E.out), up = pr(t, GRAB - 0.05, 0.4, E.back), sw = Math.sin((t - GRAB) * 4.2) * 0.07 * up; g.save(); g.translate(0, 10 * sh * Math.sin(t * 60)); bgd("teal"); cloud(180 + 10 * Math.sin(t), 600, 0.8, "#D8FBF4");
    home(842, GY + 2, 1.28, { t, look: [-0.8, up ? -0.5 : 0.3], mood: 1, shock: up * 0.7, open: 0.4 * up, blink: blink(t, 0.4) }); for (let i = 0; i < 13; i++) { const x = i * 90 - 10; if (x > 380 && x < 660) continue; poly([[x - 24, GY + 6], [x - 24, GY - 84], [x, GY - 112], [x + 24, GY - 84], [x + 24, GY + 6]], "#FFF6E3"); } rect(-20, GY - 66, 400, 16, "#E3CDA8"); rect(676, GY - 66, 440, 16, "#E3CDA8"); soil(GY + 4); grass(GY);
    const nx = 520 + 10 * up, ny = lerp(GY - 34, 822, up); g.beginPath(); g.moveTo(360, GY - 18); g.quadraticCurveTo(520, GY + 150, 690, GY - 18); g.closePath(); fill("#3A1C0C"); glow(520, GY - 40, 260, "#FFE27A", 0.75 * (1 - up)); poly([[250, GY - 6], [300, GY - 64], [350, GY - 74], [398, GY - 6]], "#9A5A2B"); poly([[655, GY - 6], [700, GY - 52], [748, GY - 6]], "#9A5A2B");
    const joy = 1 - th, hang = up; if (hang < 0.2) { bird("hornbill", 215, GY - 46, { t, s: 1.6, look: [0.9, th ? -0.7 : 0.4], shock: th * 0.9, open: joy * (0.35 + 0.3 * Math.sin(t * 9)) + th * 0.8, w: joy * (0.5 + 0.5 * Math.sin(t * 11)) + 0.2, air: joy * 26 * Math.abs(Math.sin(t * 5.5)), rot: 0.04 * Math.sin(t * 5) }); shovel(110, GY - 40, -0.32, 1.05); } else shovel(110, GY - 40, -0.32, 1.05);
    if (up <= 0) ore(nx, ny + 8 * Math.sin(t * 5) * joy, 1.16, "gold", { t, look: [th ? 0 : -0.7, th ? -0.9 : -0.3], mood: 1, open: 0.3 * joy, shock: th, sh: 1, sq: 0.03 * Math.sin(t * 9) * joy, blink: blink(t, 0.2) }); clip(() => { g.beginPath(); g.rect(-60, GY + 14, W + 120, 200); }, () => { soil(GY + 4); }); grass2(GY);
    if (th > 0 && t < F - 1) { const gy = lerp(-700, ny + (up > 0 ? 40 : -10), th) + 0; at2(nx, gy - 60, () => glove(0, 0, 1.12, { pinch: pr(t, GRAB - 0.2, 0.16), r: 0 }, () => { if (up > 0) { ore(0, 44, 1.05, "gold", { t, look: [-0.5, 0.8], shock: 0.8, open: 0.4, sh: 1 }); } }), { r: sw }); if (hang >= 0.2) { const a = nx - 172 + 90 * -sw * 4; at2(a, ny + 186, () => { bird("hornbill", 0, 0, { t, s: 1.6, look: [0.6, -0.9], shock: 0.9, open: 0.5, w: 0.7 + 0.6 * Math.sin(t * 26), air: 0.01, rot: -0.35 + sw * 2, legs: true }); }); for (let i = 0; i < 3; i++) { const q = mod(t * 1.8 + i / 3, 1); ell(a - 40 + 40 * i, ny + 90 + q * 190, 7, 12, "#8FD8FF"); } } }
    deco(t, 0, [0, -0.9], { shock: up * 0.8, open: up * 0.4 }); g.restore();
  }
  const grass2 = (y) => { [[-60, 420], [640, 1140]].forEach(([a, b]) => { rect(a, y - 16, b - a, 34, "#4BC27A", 10); rect(a, y - 16, b - a, 11, "#8BE8A5", 6); }); };

  // ---------- 2: the land as a slab ----------
  function slab(t) {
    bgd("sun"); const d = pr(t, w(2, 6) - 0.05, 0.6, E.io), oy = lerp(96, 52, d), X = 190, R = 890, TY = 700 + oy, D1 = 92, D2 = 236, wob = 6 * Math.sin(t * 2); g.save(); g.translate(0, wob); ell(540, TY + D1 + D2 + 84, 440, 30, "rgba(120,60,0,.28)");
    poly([[X, TY], [X + 90, TY - 88], [R + 90, TY - 88], [R, TY]], "#6BD98F"); poly([[X, TY], [R, TY], [R, TY + 26], [X, TY + 26]], "#4BC27A"); poly([[R, TY], [R + 90, TY - 88], [R + 90, TY - 62], [R, TY + 26]], "#36A565"); rect(X, TY + 26, R - X, D1 - 26, "#9A5A2B"); poly([[R, TY + 26], [R + 90, TY - 62], [R + 90, TY + D1 - 88], [R, TY + D1]], "#7A4319");
    const lt = pr(t, METAL - 0.1, 0.35); rect(X, TY + D1, R - X, D2, mix("#5E3214", "#6B2A5E", lt)); poly([[R, TY + D1], [R + 90, TY + D1 - 88], [R + 90, TY + D1 + D2 - 88], [R, TY + D1 + D2]], mix("#47240C", "#4E1D46", lt)); [0.36, 0.7].forEach((q) => rect(X, TY + D1 + D2 * q, R - X, 7, "rgba(20,8,4,.22)")); for (let i = 0; i < 14; i++) ell(X + 40 + rnd(i) * 620, TY + D1 + 24 + rnd(i * 3) * 190, 9 + 10 * rnd(i * 5), 8, "rgba(20,8,4,.25)");
    const hp = pr(t, w(2, 2) - 0.1, 0.35, E.back); home(620, TY - 28, 0.8 * (0.6 + 0.4 * hp), { t, look: [d ? 0 : -0.7, d ? 0.9 : 0], mood: 1, open: 0.2, shock: 0.8 * pr(t, THOSE, 0.3), blink: blink(t, 0.3) }); bird("hornbill", 340, TY - 24, { t, s: 0.95, look: [0.5, d ? 0.9 : 0], w: 0.3 + 0.4 * Math.sin(t * 9) * (1 - d), shock: 0.8 * pr(t, THOSE, 0.3) });
    const fl = pr(t, OWN - 0.05, 0.3, E.back); if (fl > 0) { at2(850, TY - 30, () => { rect(-7, -230, 14, 230, "#7A3B12", 5); const f = 10 * Math.sin(t * 7); g.beginPath(); g.moveTo(6, -226); g.quadraticCurveTo(70, -250 + f, 156, -220 - f); g.lineTo(156, -134 - f); g.quadraticCurveTo(70, -160 + f, 6, -136); g.closePath(); fill(C.coral); text("YOU", 80, -166, 58, "#FFF"); }, { s: fl * (1 + 0.12 * hit(t, LAND, 0.4)) }); }
    [["gold", 285, 74, 0.64], ["tin", 470, 164, 0.6], ["iron", 640, 72, 0.62], ["gold", 805, 160, 0.66]].forEach(([k, x, y, s], i) => { const q = pr(t, METAL + i * 0.3 - 0.05, 0.32, E.back); if (q > 0) { glow(x, TY + D1 + y, 120, ORE[k][0], 0.5 * q); ore(x, TY + D1 + y, s * q, k, { t: t + i, look: [0, t > THOSE ? -0.9 : 0.2], mood: 1, sh: 1, open: 0.25 * Math.abs(Math.sin(t * 6 + i)), blink: blink(t, i) }); } });
    const st = pr(t, STATE - 0.03, 0.2, E.out); if (st > 0) stamp("THE STATE", 540, TY + D1 + 122, 104, "#D7263D", st, -0.09); ring(t, STATE + 0.08, 540, TY + D1 + 122, 480, "#FFF6E3"); g.restore();
    rect(-40, 1310, W + 80, 700, "#D97B12"); rect(-40, 1310, W + 80, 14, "#FFBA3F"); [[1620, 0.86, 4], [1880, 1.02, 3]].forEach(([y, z, n], r) => { for (let i = 0; i < n; i++) { const k = ["gold", "tin", "iron"][(i + r) % 3], x = 140 + i * (r ? 400 : 266); ore(x, y - 70 - 26 * Math.abs(Math.sin(t * 4 + i + r)), z * 1.1, k, { t: t + i, look: [(540 - x) / 500, -0.9], mood: 1, open: t > STATE ? 0.5 : 0, blink: blink(t, i + r), sh: r }); } });
  }

  // ---------- 3: gold, tin, iron, under the tomatoes ----------
  function tags(t) {
    const Y0 = 706; bgd("warm"); soil(Y0, 5); grass(Y0, "#4BC27A", "#8BE8A5"); const P3 = [["gold", 220, G1], ["tin", 540, G2], ["iron", 860, G3]], lk = pr(t, UNDER - 0.1, 0.3), nm = { gold: "GOLD", tin: "TIN", iron: "IRON" };
    [150, 400, 660, 920].forEach((x, i) => { const q = 0.05 * Math.sin(t * 2.4 + i) + 0.04 * hit(t, TOM, 0.6) * Math.sin(t * 30); at2(x, Y0 - 6, () => { rect(-6, -150, 12, 156, "#A9572A", 5); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-18, -70, 4, -140); g.lineWidth = 12; g.strokeStyle = "#1B9872"; g.stroke(); [[-34, -112, -0.5], [38, -122, 0.5], [-30, -30, -0.4], [40, -44, 0.6]].forEach(([a, b, r]) => ell(a, b, 32, 14, "#2DB286", r)); [[-32, -72], [36, -84]].forEach(([a, b], j) => { circ(a, b, 34, C.ink); circ(a, b, 29, "#F0402E"); ell(a - 9, b - 13, 9, 6, "#FF8A75"); poly([[a - 16, b - 28], [a, b - 18], [a + 16, b - 28], [a, b - 38]], "#1B9872"); at2(a, b + 6, () => face({ skin: "#F0402E", look: [0, lk ? 0.9 : -0.2], shock: lk * 0.8, mood: lk ? -0.4 : 1, open: lk * 0.3, blink: blink(t, i + j) }), { s: 0.5 }); }); }, { r: q, s: 1.12 }); [-1, 0, 1].forEach((r) => line([[x, Y0 + 14], [x + r * 26, Y0 + 60 + 14 * Math.abs(r)], [x + r * 40, Y0 + 92]], "#E3CDA8", 7)); });
    P3.forEach(([k, x, a]) => { const on = pr(t, a, 0.2, E.back), j = hit(t, a + 0.05, 0.4); ell(x, 912, 142, 112, "#2A1206"); glow(x, 906, 150, ORE[k][0], 0.35 + 0.4 * on); ore(x, 918, 1.1 + 0.1 * j, k, { t, look: [0, on ? -0.6 : 0], mood: 1, shock: j, sq: 0.18 * j, sh: 1, blink: blink(t, x) }); if (on) { sign(nm[k], x, 1034, 46, ORE[k][0], C.ink, { s: on, r: -0.04 }); stamp("STATE", x + 6, 826, 46, "#D7263D", pr(t, a + 0.02, 0.14, E.out), -0.16); } });
    const mx = keys(t, [[0, -200], [G1 - 0.35, 40, 0.3], [G2 - 0.24, 360, 0.24], [G3 - 0.34, 680, 0.34], [w(3, 3) + 0.1, 540, 0.45]], E.io), done = t > w(3, 3); const st = Math.max(...P3.map(([, , a]) => 1 - clamp(Math.abs(t - a - 0.02) / 0.16)));
    rect(-40, 1310, W + 80, 700, "#4A2410"); rect(-40, 1310, W + 80, 14, "#8A4F24"); for (let i = 0; i < 6; i++) { rect(90 + i * 200 - 14, 1324, 28, 600, "#6B3A18", 4); } rect(-40, 1330, W + 80, 30, "#7A4319"); rect(-40, 1860, W + 80, 70, "#33170A"); [40, 70].forEach((q) => line([[-20, 1840 + q], [1100, 1840 + q]], "#8E93B8", 9)); at2(300 + mx * 0.6, 1876, () => { mole(0, -40, 1.75, { t, st, look: [0.2, -0.9], open: done ? 0.5 + 0.5 * Math.sin(t * 9) : 0.3 }); }); [[820, 1690, "gold"], [960, 1720, "iron"], [890, 1610, "tin"]].forEach(([x, y, k], i) => ore(x + 14, y + 90 - 6 * Math.abs(Math.sin(t * 5 + i)), 0.8, k, { t: t + i, look: [-0.8, -0.2], mood: 1, blink: blink(t, i) })); rect(740, 1770, 330, 80, "#474DA3", 14); [800, 1000].forEach((x) => { circ(x, 1866, 34, C.ink); circ(x, 1866, 16, "#C5C9E6"); });
  }

  // ---------- 4: the soil may move, but not past the gate ----------
  function barrow(x, y, s, r, load = 1) { at2(x, y, () => { if (load) { g.beginPath(); g.moveTo(-92, -92); g.quadraticCurveTo(-10, -92 - 110 * load, 82, -92); g.closePath(); fill("#7A4319"); circ(-20, -116 * load, 8, "#9A5A2B"); circ(26, -106, 7, "#9A5A2B"); } poly([[-112, -96], [98, -96], [58, -26], [-66, -26]], C.coral); poly([[40, -96], [98, -96], [58, -26], [16, -26]], C.coralS); line([[-60, -40], [-190, -84]], "#7A3B12", 14); line([[-52, -28], [-66, 0]], "#7A3B12", 13); circ(74, -26, 32, C.ink); circ(74, -26, 13, "#C5C9E6"); }, { s, r }); }
  function gate(t) {
    const cam = pr(t, CANT - 0.2, 0.5, E.io) * 760, cr = t - LEAVE - 0.05, sh = hit(t, LEAVE + 0.05, 0.5); g.save(); g.translate(0, 10 * sh * Math.sin(t * 60)); bgd("blue"); cloud(240 - cam * 0.15, 590, 0.9, "#E4F3FF"); cloud(860 - cam * 0.15, 640, 0.7, "#E4F3FF"); soil(GY + 4, 9); g.save(); g.translate(-cam, 0);
    rect(1100, GY - 14, 900, 34, "#8E93B8"); [0, 1, 2, 3].forEach((i) => rect(1240 + i * 190, GY - 6, 90, 10, "#FFF6E3")); rect(-60, GY - 16, 1320, 38, "#4BC27A"); rect(-60, GY - 16, 1320, 11, "#8BE8A5"); home(1085, GY + 2, 1.0, { t, look: [-0.7, 0], mood: 1, blink: blink(t, 0.5) });
    const dg = pr(t, DIG - 0.05, 0.22, E.out), hole = dg; ell(330, GY - 6, 110 * hole, 24 * hole, "#3A1C0C"); [720, 800, 880].forEach((x, i) => { const q = pr(t, USE + 0.12 + i * 0.22, 0.35, E.back); if (t > USE - 0.2) ell(x, GY - 12, 44, 16, "#7A4319"); if (q > 0) at2(x, GY - 14, () => { line([[0, 0], [0, -104]], "#1B9872", 11); ell(-20, -44, 24, 10, "#2DB286", 0.5); for (let j = 0; j < 6; j++) { const a = j / 6 * TAU; circ(Math.cos(a) * 28, -122 + Math.sin(a) * 28, 20, [C.coral, C.yel, "#FF9DB5"][i]); } circ(0, -122, 23, "#FFF6E3"); at2(0, -118, () => face({ skin: "#FFF6E3", mood: 1, look: [-0.5, 0], blink: blink(t, i) }), { s: 0.42 }); }, { s: q * 1.1, r: 0.06 * Math.sin(t * 3 + i) }); });
    const bx = keys(t, [[0, 300], [MOVE - 0.1, 400, 0.5], [CANT - 0.15, 1040, LEAVE - CANT + 0.2]], E.io), rk = cr > 0 ? -44 * E.out(clamp(cr / 0.25)) : 0, run = t > MOVE - 0.1 && t < LEAVE + 0.05; const tip = 0.16 * hit(t, LEAVE + 0.05, 0.6);
    if (t < MOVE - 0.12) { const s1 = hit(t, DIG, 0.4), u = t - DIG; bird("hornbill", 190, GY, { t, s: 1.45, look: [0.8, 0.4], w: 0.8, rot: 0.24 * s1 }); shovel(300, GY - 6 + 30 * dg - 60 * hit(t, DIG + 0.3, 0.4), 0.34 + 0.2 * s1, 1.05); if (u > 0) for (let i = 0; i < 9; i++) { const q = clamp((u - i * 0.02) / 0.5); if (q < 1) circ(lerp(330, 470 + 12 * (i % 5) - 20, q), GY - 20 - Math.sin(q * Math.PI) * (190 + 20 * (i % 4)) - 50 * q, 14 - (i % 3) * 3, "#7A4319"); } barrow(520, GY, 1.02, 0, 0.35 + 0.65 * pr(t, DIG + 0.3, 0.3)); }
    else { const ld = t < USE ? 1 : t < CANT - 0.2 ? lerp(1, 0.45, pr(t, USE, 0.6)) : lerp(0.45, 1, pr(t, CANT - 0.2, 0.3)); bird("hornbill", bx - 80 + rk, GY - (run ? 10 * Math.abs(Math.sin(t * 16)) : 0), { t, s: 1.45, look: [0.9, 0], w: 0.25, shock: hit(t, LEAVE + 0.05, 1.4), open: run ? 0 : 0.4 * hit(t, LEAVE + 0.05, 1.2), rot: run ? 0.12 : 0 }); barrow(bx + 180 + rk, GY, 1.02, -tip - 0.02 * Math.sin(t * 20) * (run ? 1 : 0), ld); if (cr > 0) for (let i = 0; i < 12; i++) { const q = clamp(cr / 0.7); if (q < 1) circ(bx + 200 + (i - 3) * 26 * q, GY - 130 - 300 * q * (0.5 + rnd(i)) + 520 * q * q, 13 * (1 - q * 0.5), "#7A4319"); } }
    const dn = pr(t, LEAVE - 0.08, 0.15, E.in); rect(1424, GY - 420, 58, 436, "#EFD9BD", 8); rect(1412, GY - 442, 82, 30, "#FFF6E3", 8); at2(1440, GY - 200, () => { rect(-330, -21, 350, 42, C.ink, 14); rect(-324, -16, 340, 32, "#FFF6E3", 10); [0, 1, 2, 3].forEach((i) => rect(-300 + i * 84, -16, 42, 32, "#FF2D46")); }, { r: (1 - dn) * 1.3 }); robot(1640, GY + 2, 1.05, { t, look: [-0.9, 0], no: dn > 0.5, lamp: "#FF2D46", arm: [-165, dn > 0.5 ? -300 : -120], head: 0.05 * Math.sin(t * 9) * dn }); if (dn > 0.5) sign("STOP", 1640 - 175, GY - 420, 58, "#FF2D46", "#FFF", { s: pr(t, LEAVE, 0.25, E.back), r: 0.06 * Math.sin(t * 8), post: 90 }); g.restore();
    deco(t, 1, [0.5, -0.9]); g.restore();
  }

  // ---------- 5: a lorry, a siren, five years ----------
  function lorry(t) {
    const cr = pr(t, JAIL - 0.06, 0.18, E.in), sh = hit(t, JAIL + 0.12, 0.6), al = pr(t, PERM - 0.05, 0.2), fl = 0.5 + 0.5 * Math.sin(t * 15); g.save(); g.translate(Math.sin(t * 70) * 14 * sh, Math.cos(t * 61) * 9 * sh); sky(mix("#F0563F", "#7A1231", al), [0, 1, 2, 3].map((i) => mix(P.warm[1][i], P.red[1][i], al))); if (al) { glow(100, 600, 440, "#FF2D46", 0.55 * fl); glow(990, 600, 440, "#3AA0FF", 0.6 * (1 - fl)); }
    for (let i = 0; i < 8; i++) { const h = 120 + 150 * rnd(i + 4); rect(i * 150 - 40 - 40 * clamp((t - w(5, 0)) / 2) * 0, GY - 40 - h, 128, h + 40, "rgba(120,20,40,.18)", 8); } rect(-40, GY - 20, W + 80, 330, "#4A4E78"); rect(-40, GY - 20, W + 80, 10, "#8E93B8"); for (let i = 0; i < 8; i++) rect(mod(i * 180 - (al ? 0 : t * 420), 1440) - 180, GY + 40, 96, 12, "#FFE27A", 5);
    const x = keys(t, [[0, -520], [w(5, 0) - 0.4, 470, 1.15], [PERM - 0.05, 560, 0.5]], E.out), bb = al ? 0 : 5 * Math.sin(t * 24); at2(x, GY + 6 + bb, () => { ell(0, 6, 400, 18, "rgba(20,10,60,.35)"); g.beginPath(); g.moveTo(-380, -210); g.quadraticCurveTo(-330, -330, -230, -322); g.quadraticCurveTo(-130, -420, -40, -330); g.quadraticCurveTo(60, -330, 84, -210); g.closePath(); fill("#7A4319"); [[-300, -260], [-200, -310], [-120, -340], [0, -280], [-60, -250]].forEach(([a, b], i) => ell(a, b, 18 - i, 11, "#9A5A2B")); rect(-396, -218, 490, 152, C.yelS, 12); rect(-396, -218, 490, 30, C.yel, 10); for (let i = 0; i < 5; i++) rect(-370 + i * 96, -180, 14, 104, "#C97B10", 4); rect(-400, -80, 760, 30, C.ink, 8);
      rect(112, -300, 236, 236, C.coral, 26); rect(300, -300, 48, 236, C.coralS, 20); rect(150, -274, 150, 116, C.ink, 14); clip(() => box(158, -266, 134, 100, 10), () => { rect(150, -270, 150, 110, "#8FD8FF"); bird("goose", 226, -92, { t, s: 0.7, look: [0.8, 0], shock: al, open: al ? 0.8 : 0.3, legs: false, w: 1.8 }); }); rect(330, -120, 34, 40, C.yelL, 8); [-300, -190, 40, 250].forEach((q) => { circ(q, -34, 50, C.ink); circ(q, -34, 24, "#C5C9E6"); at2(q, -34, () => rect(-22, -5, 44, 10, "#8E93B8"), { r: al ? 0 : t * 12 }); }); });
    if (!al) for (let i = 0; i < 4; i++) { const q = mod(t * 1.1 + i / 4, 1); coin(x - 230 + i * 90, GY - 380 - 190 * q, 34, Math.cos(t * 8 + i)); if (0) q; }
    if (al) { const p = pr(t, PERM, 0.3, E.back); at2(168, 620, () => { rect(-124, -92, 248, 184, C.ink, 22); rect(-114, -82, 228, 164, C.cream, 16); text("PERMIT", 0, -18, 50, C.ink); big("?", 0, 62, 88, "#FF2D46"); }, { s: p * (1 - pr(t, JAIL - 0.1, 0.2)), r: -0.08 + 0.05 * Math.sin(t * 9) }); [120, 960].forEach((q, i) => { at2(q, GY - 24, () => { rect(-34, -40, 68, 40, C.ink, 10); g.beginPath(); g.arc(0, -40, 28, Math.PI, 0); g.closePath(); fill(i ? "#3AA0FF" : "#FF2D46"); }); }); }
    bars(540, GY + 16, 960, 560, cr, 9); if (cr > 0.9) { bits(t, JAIL + 0.12, 540, GY, 16, { v: 900, sz: 18, cs: ["#C5C9E6", "#FFF"] }); } const n = Math.floor(clamp((t - FIVE) / 0.52) * 4 + (t > FIVE ? 1 : 0)); if (n > 0) at2(540, 600, () => { rect(-190, -84, 380, 168, C.ink, 24); rect(-180, -74, 360, 148, C.cream, 18); for (let i = 0; i < Math.min(4, n); i++) rect(-128 + i * 62, -48, 20, 96, C.ink, 9); if (n > 4) line([[-156, 38], [118, -38]], "#FF2D46", 19); }, { s: pr(t, FIVE - 0.05, 0.25, E.back), r: -0.04 });
    rect(-40, 1310, W + 80, 700, mix("#8E2C3A", "#3A1026", al)); rect(-40, 1310, W + 80, 14, mix("#FF8A6B", "#CC3057", al)); [[1610, 5, 1.1], [1870, 4, 1.35]].forEach(([y, m, z], r) => { for (let i = 0; i < m; i++) { const k = ["hornbill", "king", "goose"][(i + r) % 3], bx = 110 + i * (r ? 286 : 215); bird(k, bx, y, { t: t + i, s: z, f: bx > 540 ? -1 : 1, look: [0.5, -0.9], shock: al * 0.9, open: al * 0.5, w: 0.3 + 0.2 * Math.sin(t * 6 + i) }); } }); g.restore();
  }

  // ---------- 6: the top, some sky, some ground ----------
  function yours(t) {
    const S0 = lerp(1, 0.62, pr(t, SKYW - 0.15, 0.6, E.io)), Y0 = lerp(900, 872, pr(t, SKYW - 0.15, 0.6, E.io)), up = pr(t, SKYW - 0.05, 0.5, E.back), dn = pr(t, DEEP - 0.02, 0.45, E.back); bgd("blue"); cloud(150, 640, 0.8, "#E4F3FF"); cloud(930, 560, 0.7, "#E4F3FF"); soil(Y0, 3); grass(Y0);
    const px = mod(t - SKYW, 9) * 330 - 160; if (t > SKYW - 0.3) at2(px, 540 + 8 * Math.sin(t * 3), () => { ell(0, 0, 120, 34, C.ink); ell(0, 0, 113, 28, "#FFF6E3"); poly([[-110, -10], [-150, -70], [-104, -66], [-70, -16]], C.coral); poly([[-10, 6], [-70, 66], [-30, 66], [46, 10]], C.coralS); [20, 48].forEach((q) => circ(q, -8, 7, "#7FD8FF")); at2(84, -2, () => face({ skin: "#FFF6E3", look: [0, 0.9], mood: 1, blink: blink(t, 0.9) }), { s: 0.55 }); }, { r: -0.03 });
    const hw = 250 * S0, uh = 60 + 190 * up, dh = 24 + 200 * dn; g.save(); g.globalAlpha *= 0.34 + 0.08 * Math.sin(t * 6); rect(540 - hw, Y0 - uh - 60 * S0, hw * 2, uh + dh + 60 * S0, C.yel, 20); g.restore(); g.setLineDash([26, 18]); g.lineDashOffset = -t * 60; box(540 - hw, Y0 - uh - 60 * S0, hw * 2, uh + dh + 60 * S0, 20); g.lineWidth = 9; g.strokeStyle = "#FFF6E3"; g.stroke(); g.setLineDash([]);
    if (dn > 0.02) { const by = Y0 + dh - 10; rect(540 - hw * 0.72, Y0 + 20, hw * 1.44, dh - 34, "#3A1C0C", 12); clip(() => box(540 - hw * 0.72, Y0 + 20, hw * 1.44, Math.max(1, dh - 34), 12), () => { rect(540 - hw, Y0, hw * 2, dh, "#5A3FB0"); glow(540, Y0 + 60, 120, "#FFD36B", 0.7); bird("goose", 500, by - 10, { t, s: 0.78, look: [0.7, -0.3], w: 0.3 }); rect(566, by - 74, 74, 60, "#C5C9E6", 8); circ(603, by - 44, 20, C.navy); circ(603, by - 44, 13, "#7FD8FF"); }); }
    const tp = hit(t, TOP, 0.5); home(540, Y0 + 2, S0 * (1.02 + 0.08 * tp), { t, look: [0, t > DEEP ? 0.8 : t > SKYW ? -0.9 : 0], mood: 1, open: 0.3, blink: blink(t, 0.3) }); const hx = 540 - 330 * S0; bird("hornbill", up > 0 ? lerp(hx, 470, up) : hx, up > 0 ? lerp(Y0, Y0 - 330 * S0, up) : Y0, { t, s: lerp(1.35, 0.74, up), look: [0.8, t > SKYW ? -0.8 : 0], w: 0.6 + 0.6 * Math.sin(t * 13), air: up ? 0.01 : 18 * Math.abs(Math.sin(t * 7)), open: 0.4 });
    if (t > TOP - 0.05 && t < SKYW - 0.1) { const q = pr(t, TOP - 0.05, 0.25, E.back); sign("YOURS", 540, Y0 - 372, 62, C.coral, "#FFF", { s: q, r: -0.05 }); } const nd = pr(t, NEED - 0.1, 0.35, E.back); if (nd > 0) { const x = 540 + hw + 66, a = Y0 - uh - 60 * S0, b = Y0 + dh; at2(x, (a + b) / 2, () => { rect(-27, -(b - a) / 2, 54, b - a, C.ink, 8); rect(-21, -(b - a) / 2 + 6, 42, b - a - 12, C.yel, 5); for (let i = 1; i < (b - a) / 28; i++) rect(-21, -(b - a) / 2 + i * 28, i % 3 ? 14 : 26, 5, C.ink); }, { s: 1, sy: nd, sx: 1 }); }
    deco(t, 0, [0, -0.9]);
  }

  // ---------- 7: ask first, tell later ----------
  function askf(t) {
    bgd("vio"); ground(GY - 14, "#2C1A78", "#8E75E0"); rect(520, 500, 640, GY - 500, "#C98242", 14); rect(520, 500, 640, 26, "#EFA65E", 10); rect(566, 556, 470, 300, C.ink, 20); rect(578, 568, 446, 276, "#5A3FB0", 14); clip(() => box(578, 568, 446, 276, 14), () => { glow(800, 700, 260, "#FFD36B", 0.4); robot(800, 996, 1.12, { t, look: [-0.8, t > TELL ? -0.4 : 0.2], lamp: hit(t, ASK, 0.8) > 0.05 ? C.yel : C.coral, nob: true, head: 0.05 * Math.sin(t * 4) }); }); sign("LAND OFFICE", 800, 528, 50, C.navy, "#FFF"); rect(500, 846, 620, 40, "#7A3B12", 10); rect(500, 846, 620, 14, "#D98A4F", 7); rect(530, 886, 600, GY - 886, "#A9572A"); at2(640, 846, () => { g.beginPath(); g.arc(0, 0, 32, Math.PI, 0); g.closePath(); fill(C.yel); circ(0, -34, 8, C.yelS); }, { s: 1 + 0.4 * hit(t, ASK, 0.4) });
    const lean = pr(t, ASK - 0.1, 0.35, E.back), sh = t > TELL; bird("hornbill", 330 + 60 * lean, GY + 4, { t, s: 1.8, look: sh ? [-0.9, 0.2] : [0.9, -0.2], f: 1, w: 1.7, rot: 0.12 * lean, lid: sh ? 0.35 : 0.05, open: t > ASK && !sh ? 0.25 + 0.2 * Math.sin(t * 14) : 0 }); ore(196, 912, 0.82, "gold", { t, look: [0.7, sh ? -0.8 : -0.2], mood: 1, sh: 1, shock: sh ? 0.7 : 0, blink: blink(t, 0.1) }); if (lean > 0 && !sh) at2(560, 716, () => { bubble(0, 0, 190, 118, -110, 90); ore(0, 6, 0.5, "gold", { t, mood: 1 }); }, { s: lean }); if (sh) { const q = pr(t, TELL, 0.25, E.back); at2(520, 646, () => { bubble(0, 0, 220, 130, -120, 110); text("SHH", 0, 22, 66, C.ink); }, { s: q, r: 0.05 * Math.sin(t * 8) }); }
    rect(-40, 1310, W + 80, 700, "#20105E"); rect(-40, 1310, W + 80, 14, "#573ABD"); const R7 = [[1620, 5, 1.2], [1890, 4, 1.5]]; R7.forEach(([y, m, z], r) => { for (let i = 0; i < m; i++) { const k = ["goose", "king", "hornbill"][(i + r) % 3], x = 110 + i * (r ? 286 : 215), p = pr(t, TELL - 0.1 + i * 0.08 + r * 0.12, 0.35, E.back), near = pr(t, w(7, 0) + 0.1 * i, 0.4, E.back); bird(k, x, y + 170 * (1 - near) - 30 * p, { t: t + i, s: z * (1 + 0.1 * p), f: x > 540 ? -1 : 1, look: [0.6, -0.9], shock: p * 0.9, open: p * (0.3 + 0.4 * Math.abs(Math.sin(t * 10 + i))), w: p * (0.4 + 0.5 * Math.sin(t * 12 + i)) }); } rect(-40, y - 6, W + 80, 90, r ? "#1A0C50" : "#20105E"); });
  }

  // ---------- words, order ----------
  const HEADS = [
    [0, SORRY - 0.1, "FOUND GOLD IN YOUR GARDEN?", 92, C.cream, { sub: "It’s not yours", sc: C.yel, ss: 96, p: 0.2 }], [SORRY, w(2, 0) - 0.3, "SORRY", 140, C.yel, { sub: "It’s not yours", at: GRAB, sc: C.cream, ss: 90, p: YOURS }],
    [w(2, 0) + 0.02, w(2, 6) - 0.1, "YOU OWN THE LAND", 100, C.cream, { p: OWN }], [w(2, 6), THOSE - 0.1, "BUT THE METALS", 106, C.yel, { sub: "and minerals inside it?", at: MIN, sc: C.cream, ss: 72 }], [THOSE, w(3, 0) - 0.3, "BELONG TO", 112, C.cream, { sub: "the state", at: w(2, 16), ss: 98, p: STATE }],
    [w(3, 0) + 0.0, G2 - 0.06, "GOLD", 150, C.yel], [G2, G3 - 0.06, "TIN", 150, "#EEF3FF"], [G3, w(3, 3) - 0.06, "IRON", 150, "#FFB08A"], [w(3, 3), w(4, 0) - 0.3, "EVEN UNDER", 114, C.cream, { sub: "your tomatoes", at: w(3, 8), ss: 88 }],
    [w(4, 0) + 0.02, DIG - 0.08, "AND THE SOIL?", 116, C.cream], [DIG, MOVE - 0.06, "DIG IT", 140, C.yel], [MOVE, USE - 0.06, "MOVE IT", 140, C.yel], [USE, CANT - 0.08, "USE IT", 128, C.yel, { sub: "in your garden", at: w(4, 9), sc: C.cream, ss: 82 }], [CANT, w(5, 0) - 0.3, "BUT IT CAN’T", 116, C.cream, { sub: "leave your gate", at: LEAVE, ss: 90, p: LEAVE }],
    [w(5, 0) + 0.02, PERM - 0.08, "SELLING IT?", 124, C.cream, { sub: "by the lorry", at: w(5, 2), ss: 84 }], [PERM, w(5, 8) - 0.08, "NO PERMIT?", 124, C.yel], [w(5, 8), w(6, 0) - 0.3, "5 YEARS IN JAIL", 114, C.cream, { sub: "at most", at: w(5, 11), ss: 78, p: JAIL }],
    [w(6, 0) + 0.02, w(6, 5) - 0.08, "SO WHAT IS YOURS?", 100, C.cream], [w(6, 5), w(6, 7) - 0.06, "THE TOP", 140, C.yel], [w(6, 7), w(7, 0) - 0.3, "SOME SKY", 116, C.cream, { sub: "and some ground", at: DEEP, ss: 84, p: SKYW }],
    [w(7, 0) + 0.02, ASK - 0.08, "FOUND IT?", 124, C.cream], [ASK, TELL - 0.08, "ASK THE STATE", 112, C.yel, { sub: "first", at: w(7, 6), sc: C.cream, ss: 88 }], [TELL, FOL - 0.3, "TELL FRIENDS", 112, C.cream, { sub: "later", at: w(7, 10), ss: 92 }],
  ];
  const NOTES = [
    [w(2, 6), w(3, 0) - 0.35, ["Minerals not already given away in the title.", "National Land Code, Section 40."]],
    [w(4, 8), w(5, 0) - 0.35, ["Taking it out needs a permit.", "Sections 45 and 70."]],
    [w(5, 8), w(6, 0) - 0.35, ["A fine, up to 5 years in jail, or both.", "Section 426."]],
    [w(6, 7), w(7, 0) - 0.35, ["“As is reasonably necessary.”", "Section 44."]],
    [ASK, FOL - 0.35, ["Start with the land office. Peninsular Malaysia.", "Not legal advice."]],
  ];
  film(hook, [[w(2, 0), slab], [w(3, 0), tags, 0, 1], [w(4, 0), gate], [w(5, 0), lorry], [w(6, 0), yours, 0, 1], [w(7, 0), askf], [FOL, (q) => hook(q - F), 0, -1, 0.5]]);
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
