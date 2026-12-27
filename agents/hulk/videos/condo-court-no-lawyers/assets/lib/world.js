// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best.
// A condo on a leash -> a tiny court -> three complaints -> you talk, they talk -> the gavel, the bars -> the leash the other way round -> the group chat -> loops.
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
  const DRAG = w(1, 2), LAW = w(1, 8), KICK = w(1, 9), INN = w(1, 11);
  const TRIB = w(2, 3), TINY = w(2, 6), FIGHT = w(2, 11), LEAK = w(3, 2), ACC = w(3, 4), BRING = w(3, 6);
  const TALK = w(4, 5), YOU = w(4, 6), THEY = w(4, 10), FINAL = w(5, 5), IGN = w(5, 7), CRIME = w(5, 10);
  const SWING = w(6, 4), STOPD = w(6, 7), TAKE = w(6, 11), CHAT = w(7, 0), FILE = w(7, 7), CLAIM = w(7, 9);

  // ---------- the owl who decides, the court, the leash ----------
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
  const tower = (x, y, o = {}) => { flats(x, y, 270, o.h || 540, { k: "cream", ...o }); };
  const leash = (x1, y1, x2, y2, sag, c = C.coral) => { g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + sag, x2, y2); g.lineWidth = 13; g.lineCap = "round"; g.strokeStyle = C.ink; g.stroke(); g.lineWidth = 8; g.strokeStyle = c; g.stroke(); };
  const skyline = (y, c, seed = 0) => { for (let i = 0; i < 12; i++) { const h = 130 + rnd(i + seed) * 260; rect(i * 98 - 40, y - h, 84, h, c, 8); } };

  // ---------- 1: on a leash to court ----------
  function hook(t) {
    const tug = Math.max(0, Math.sin(t * 5.2)), adv = 26 * clamp(t / 3.9), sh = hit(t, INN, 0.5); g.save(); g.translate(0, 9 * sh * Math.sin(t * 60));
    bgd("teal"); skyline(GY, "rgba(8,110,120,.45)", 3); cloud(170 + 10 * Math.sin(t), 610, 0.9, "#D8FBF4"); cloud(620 + 8 * Math.sin(t + 2), 560, 0.6, "#D8FBF4"); ground(GY - 14, "#3BB273", "#7FE0A0"); for (let i = 0; i < 3; i++) tree([28, 610, 1040][i], GY + 4, 1.9);
    const op = pr(t, LAW - 0.35, 0.2) * (1 - pr(t, INN - 0.02, 0.14, E.in)); court(842, GY - 6, 1.12, { open: op, in: () => { if (op > 0.1) { glow(0, -140, 110, "#FFD36B", 0.7 * op); } } });
    const tx = 178 + adv; tower(tx, GY + 4, { t, r: -0.055 - 0.02 * tug, look: [0.7, 0.5], shock: 0.35, mood: -1, open: 0.3 + 0.3 * tug, blink: blink(t, 0.6), sq: 0.015 * tug }); rect(tx - 122, GY - 292, 226, 30, C.ink, 14); rect(tx - 122, GY - 288, 226, 22, C.coral, 11); circ(tx + 92, GY - 270, 15, C.yel); [-1, 1].forEach((q) => ell(tx + q * 62 + 14, GY + 2, 40, 15, C.ink));
    const hx = 470 + adv + 10 * tug; leash(tx + 104, GY - 268, hx - 12, GY - 118, 44 * (1 - tug)); bird("hornbill", hx, GY + 6, { t, s: 1.42, look: [0.9, 0], rot: 0.2 + 0.08 * tug, w: 0.05, open: 0.2 * tug, air: 0 }); for (let i = 0; i < 3; i++) { const q = mod(t * 1.6 + i / 3, 1); circ(tx - 110 - q * 90, GY - 6 - 30 * q, 20 * (1 - q), "rgba(255,246,227,.6)"); }
    if (t > LAW - 0.5) { const u = t - KICK, go = pr(t, LAW - 0.5, KICK - LAW + 0.48, E.in); if (u < 0) lawyer(lerp(1180, 850, go), lerp(GY, GY - 62, go), { t, s: 1.2, f: -1, look: [0.8, 0], w: 0.4 + 0.3 * Math.sin(t * 20), air: 16 * Math.abs(Math.sin(t * 13)) }); else if (u < 1.3) at2(850 - 420 * u, GY - 250 - 760 * u + 900 * u * u, () => lawyer(0, 80, { t, s: 1.25 + 0.5 * u, f: -1, look: [0, 0], shock: 1, open: 1, w: 0.9 * Math.sin(t * 30), air: 1 }), { r: -u * 7 }); puff(t, KICK, 842, GY - 180, 150, "#FFF6E3"); for (let i = 0; i < 5; i++) if (u > 0 && u < 1.4) at2(842 - (120 + i * 90) * u, GY - 240 - (500 + 90 * i) * u + 700 * u * u, () => { rect(-22, -28, 44, 56, C.cream, 4); rect(-14, -16, 28, 6, "#CFC9EE"); rect(-14, -4, 28, 6, "#CFC9EE"); }, { r: u * (5 + i) }); }
    const no = pr(t, INN - 0.04, 0.22, E.back); if (no > 0 && t < F - 0.5) sign("NO LAWYERS", 842, GY - 160, 46, "#FF2D46", "#FFF", { s: no, r: -0.07 + 0.12 * hit(t, INN, 0.6) * Math.sin(t * 34) });
    rect(-40, 1310, W + 80, 700, "#2E9E66"); rect(-40, 1310, W + 80, 14, "#7FE0A0"); [[1600, 5, 0], [1870, 4, 1]].forEach(([y, n, r]) => { rect(-40, y - 4, W + 80, 30, "#258A58"); for (let i = 0; i < n; i++) { const x = 110 + i * (r ? 286 : 218), sad = t > INN; lawyer(x, y, { t: t + i * 0.4, s: r ? 1.45 : 1.15, look: [0.5, sad ? 0.6 : -0.6], lid: sad ? 0.4 : 0, air: sad ? 0 : 10 * Math.abs(Math.sin(t * 5 + i)), shock: hit(t, KICK, 0.8) }); } [0, 1, 2, 3].forEach((i) => { const a = i * 300 - 20; if (i < 3 || 1) { leash(a + 60, y - 74, a + 360, y - 74, 40, C.yel); rect(a + 52, y - 92, 16, 96, C.yelS, 6); circ(a + 60, y - 96, 13, C.yel); } }); }); g.restore();
  }

  // ---------- 2: a tiny court ----------
  function inner(t) { // the courtroom, drawn to fill 1080 x 560 with its floor at y 0
    rect(-540, -640, 1080, 640, "#5A3FB0"); for (let i = 0; i < 7; i++) { rect(-540 + i * 168, -640, 60, 640, "#684CC4"); } g.save(); g.globalAlpha = 0.18; poly([[-60, -640], [60, -640], [330, 0], [-330, 0]], "#FFF6E3"); g.restore();
    const G1 = [TRIB + 0.05, w(2, 5) + 0.1], gv = G1.reduce((q, a) => Math.max(q, 1 - clamp(Math.abs(t - a + 0.1) / 0.16)), 0), hv = G1.reduce((q, a) => q + hit(t, a, 0.3), 0); owl(0, -176, 1.5, { t, g: gv, open: gv, look: [Math.sin(t * 1.3) * 0.4, 0.4] });
    rect(-300, -250 + 5 * hv, 600, 250, "#93481F", 12); rect(-300, -250 + 5 * hv, 600, 26, "#D98A4F", 8); rect(-270, -200, 540, 170, "#A9572A", 12); at2(0, -112, () => { rect(-9, -56, 18, 104, C.yel, 6); rect(-86, -52, 172, 13, C.yel, 6); [-1, 1].forEach((q) => { line([[q * 78, -46], [q * 100, 2]], C.yelS, 4); line([[q * 78, -46], [q * 56, 2]], C.yelS, 4); g.beginPath(); g.arc(q * 78, 2, 26, 0, Math.PI); g.closePath(); fill(C.yel); }); rect(-34, 44, 68, 12, C.yel, 5); }, { r: 0.03 * Math.sin(t * 3) }); rect(-540, -14, 1080, 30, "#3A2390");
  }
  function tiny(t) {
    const k = pr(t, TINY - 0.12, 0.55, E.back), s = lerp(1, 0.36, k); bgd("sun"); skyline(GY, "rgba(214,120,20,.28)", 9); ground(GY - 14, "#F2951B", "#FFDD88");
    const pn = (a) => hit(t, a, 0.4), P1 = pn(FIGHT), P2 = pn(FIGHT + 0.3), glove = (x, y, f, a) => at2(x, y, () => { line([[-f * 90, 30], [0, 0]], "#EFD3AE", 26); circ(0, 0, 50, C.ink); circ(0, 0, 42, C.coral); ell(-6 * f, -20, 18, 12, C.coralL); rect(-f * 44 - 14, -24, 28, 52, "#FFF6E3", 8); }, { s: 1 + 0.2 * a });
    if (k > 0.02) { const fi = t > FIGHT - 0.25; [-1, 1].forEach((q) => { const lean = q < 0 ? P2 : P1, me = q < 0 ? P1 : P2, x = 540 + q * 384 * (0.6 + 0.4 * k); flats(x, GY + 4, 250, 500, { k: q < 0 ? "cream" : "mint", t, look: [-q * (0.5 + 0.4 * k), fi ? 0 : 0.8], shock: lean, mood: fi ? -1 : 0.3, lid: fi ? 0.3 : 0, open: me * 0.7, r: q * (0.02 + 0.14 * lean), blink: blink(t, q + 1) }); if (fi) glove(x - q * (120 + 150 * me), 762 - 12 * Math.sin(t * 14 + q), -q, me); }); if (P1 > 0.2 || P2 > 0.2) { ring(t, FIGHT, 700, 760, 130, "#FFF"); ring(t, FIGHT + 0.3, 380, 760, 130, "#FFF"); } }
    at2(540, GY + 6, () => { rect(-566, -666, 1132, 690, C.ink, 26 / s * 0.4); clip(() => box(-540, -640, 1080, 640, 10), () => inner(t)); poly([[-600, -650], [0, -900], [600, -650]], C.coral); poly([[-600, -650], [600, -650], [600, -628], [-600, -628]], C.coralS); }, { s });
    if (k > 0.5) puff(t, TINY + 0.12, 540, GY - 20, 330, "#FFF6E3", 12); rect(-40, 1310, W + 80, 700, "#D97B12"); rect(-40, 1310, W + 80, 14, "#FFBA3F"); [[1650, 0.86, 4], [1900, 1.05, 3]].forEach(([y, z, n], r) => { for (let i = 0; i < n; i++) flats(130 + i * (r ? 400 : 280) + r * 10, y, 180 * z, 260 * z, { k: (i + r) % 2 ? "mint" : "cream", t, look: [(540 - 130 - i * 280) / 500, -0.9], mood: t > FIGHT ? 1 : 0.4, open: t > FIGHT ? 0.6 * Math.abs(Math.sin(t * 9 + i)) : 0, blink: blink(t, i + r) }); });
  }

  // ---------- 3: three complaints, one building ----------
  function broken(t) {
    const FL = 640, cam = keys(t, [[0, 0], [LEAK - 0.2, FL, 0.42], [ACC - 0.2, 2 * FL, 0.42], [BRING - 0.2, 3 * FL, 0.42]], E.io); g.fillStyle = "#1B1147"; g.fillRect(-60, -60, W + 120, H + 120);
    const room = (n, c, l, fn) => { const y = 470 + n * FL - cam; if (y > H || y < -FL) return; g.save(); g.translate(0, y); rect(0, 0, W, FL, c); rect(0, 0, W, 90, l); fn(); rect(0, FL - 74, W, 74, "#C9B8F0"); rect(0, FL - 74, W, 14, "#FFF6E3"); rect(0, FL - 12, W, 12, "#1B1147"); g.restore(); }, fl = FL - 74;
    room(-1, "#36238C", "#40299C", () => { for (let i = 0; i < 4; i++) rect(80 + i * 250, 180, 160, 190, C.yelL, 12); });
    room(0, "#2F63B8", "#3B75CF", () => { const j = 7 * Math.sin(t * 34) * hit(t, w(3, 1), 0.7); rect(330, 84, 420, fl - 84, C.ink, 14); rect(350, 104, 380, fl - 104, "#0E0830"); [470, 610].forEach((x) => rect(x, 104, 7, 200, "#6B6FA0")); at2(540 + j, 420 + j, () => { rect(-164, -196, 328, 300, "#8E93B8", 14); rect(-148, -180, 296, 268, "#FFF1D6", 10); bird("goose", -20, 86, { t, s: 1.25, look: [0.6, -0.4], shock: 0.8, open: 0.5 + 0.4 * Math.sin(t * 9), w: 0.8 + 0.4 * Math.sin(t * 15) }); }, { r: -0.13 }); [[350, 1], [730, -1]].forEach(([x, q]) => { rect(q > 0 ? x : x - 60, 104, 60, fl - 104, "#C5C9E6"); rect(q > 0 ? x + 52 : x - 60, 104, 8, fl - 104, "#8E93B8"); }); sign("ROSAK", 540, fl - 62, 60, C.yel, C.ink, { r: 0.05 + 0.05 * Math.sin(t * 3) }); at2(862, 330, () => { rect(-46, -78, 92, 156, C.ink, 14); [-34, 34].forEach((q) => circ(0, q, 27, hit(mod(t * 5, 1), 0, 0.6) > 0.5 ? C.yel : "#474DA3")); }); bird("hornbill", 170, fl, { t, s: 1.35, look: [0.8, -0.2], w: 0.2, lid: 0.35 }); });
    room(1, "#0F8F93", "#0B7F86", () => { ell(560, 92, 270, 50, "#0A6A72"); ell(560, 90, 190, 32, "#084F58"); for (let i = 0; i < 12; i++) { const x = 380 + (i * 97) % 360, q = mod(t * 1.7 + rnd(i), 1); ell(x, 110 + q * q * 410, 9, 17 + 14 * q, "#BFEFFF"); } const lv = 70 + 10 * Math.sin(t * 2); at2(300, fl - lv + 12, () => { g.beginPath(); g.moveTo(-150, -70); g.lineTo(150, -70); g.quadraticCurveTo(130, 10, 60, 10); g.lineTo(-60, 10); g.quadraticCurveTo(-130, 10, -150, -70); g.closePath(); fill(C.coral); rect(-160, -84, 320, 22, C.cream, 10); }, { r: 0.05 * Math.sin(t * 2.4) }); bird("hornbill", 300, fl - lv - 46, { t, s: 1.2, look: [0.7, -0.8], w: 0.2, legs: false }); at2(330, fl - lv - 210, () => { line([[-40, 170], [0, -60]], "#7A3B12", 9); g.beginPath(); g.arc(0, -50, 150, Math.PI, 0); g.closePath(); fill(C.yel); [-75, 0, 75].forEach((q) => line([[q, -50], [0, -198]], C.yelS, 5)); }, { r: 0.12 }); g.save(); g.globalAlpha = 0.85; g.beginPath(); g.moveTo(0, fl); for (let x = 0; x <= W; x += 60) g.lineTo(x, fl - lv + 10 * Math.sin(x * 0.012 + t * 4)); g.lineTo(W, fl); g.closePath(); fill("#4FC3EE"); g.restore(); const fx = mod(t * 210, 1300) - 100; at2(fx, fl - lv - 60 * Math.abs(Math.sin(t * 3.2)), () => { ell(0, 0, 44, 25, C.bill); poly([[-34, 0], [-72, -24], [-72, 24]], C.billS); circ(20, -5, 6, C.ink); }, { r: 0.4 * Math.cos(t * 3.2) }); at2(800, fl - 34, () => { poly([[-80, -120], [80, -120], [60, 30], [-60, 30]], "#C5C9E6"); ell(0, -120, 80, 20, "#4FC3EE"); }); });
    room(2, "#8A3E8F", "#9C4CA0", () => { rect(150, 120, 780, 30, "#5B2F86", 8); rect(150, 330, 780, 30, "#5B2F86", 8); for (let i = 0; i < 3; i++) line([[160, 150 + i * 24], [160 + 90 - i * 30, 150]], "rgba(255,255,255,.55)", 4); const op = pr(t, ACC + 0.25, 0.3, E.back); sheet(540, 390, 560, 290, 1, -0.02 + 0.02 * Math.sin(t * 3), "ACCOUNTS", () => { [0, 1, 2].forEach((i) => { rect(-240, -34 + i * 52, 250, 20, "#CFC9EE", 9); big("?", 150 + (i % 2) * 30, i * 52 - 6, 58, C.coral); }); }, "#5B2F86"); for (let i = 0; i < 7; i++) { const u = clamp((t - ACC - 0.2 - i * 0.05) / 1.2); if (u > 0 && u < 1) at2(540 + Math.sin(i * 2.2 + u * 7) * (120 + 260 * u), 360 - 330 * u + 30 * Math.sin(u * 20 + i), () => { const f = Math.abs(Math.sin(t * 22 + i)); [-1, 1].forEach((q) => ell(q * 20 * f, 0, 24 * f, 18, "#EFD9BD", q * 0.5)); ell(0, 2, 6, 15, "#8A6A4A"); }, { s: 1.25 }); } flats(930, fl, 200, 330, { t, look: [Math.sin(t * 5), -0.7], mood: -0.2, lid: 0.25, open: 0.25, k: "mint" }); bird("goose", 150, fl, { t, s: 1.2, look: [0.7, -0.2], shock: 0.7, open: 0.5 }); });
    room(3, "#F2A01E", "#F9B53F", () => { court(540, fl, 1.14, { open: 0.5 + 0.5 * pr(t, BRING, 0.3, E.back), in: () => { glow(0, -130, 120, "#FFF6E3", 0.8); clip(() => rect(-62, -232, 124, 174, "#5A3FB0"), () => owl(0, -58, 0.62, { t, look: [0, 0.1], open: 0.6 * Math.abs(Math.sin(t * 9)) })); } }); [[150, "hornbill", 1], [922, "goose", -1]].forEach(([x, k, f]) => bird(k, x + f * 40 * pr(t, BRING, 0.6), fl, { t, s: 1.3, f, look: [0.8, -0.2], w: 0.4 + 0.4 * Math.sin(t * 12), air: 22 * Math.abs(Math.sin(t * 9)) })); [[-1, 270], [1, 810]].forEach(([q, x]) => { at2(x, 290 + 20 * Math.sin(t * 9), () => { poly([[-60, -26], [10, -26], [10, -60], [80, 0], [10, 60], [10, 26], [-60, 26]], "#FFF6E3"); }, { sx: -q, sy: 1, r: 0 }); }); });
    room(4, "#7A3B12", "#93481F", () => { for (let i = 0; i < 26; i++) circ(rnd(i) * W, 120 + rnd(i * 3) * 400, 12 + rnd(i * 5) * 22, "rgba(20,10,60,.22)"); });
  }

  // ---------- 4: you talk, they talk ----------
  function talk(t) {
    bgd("warm"); for (let i = 0; i < 6; i++) rect(20 + i * 190, 480, 74, 580, "rgba(255,255,255,.08)"); ground(GY - 14, "#C9543C", "#FFB08A"); const side = t < YOU ? 0 : t < THEY ? -1 : 1;
    at2(540, 640, () => { rect(-124, -112, 248, 224, C.ink, 18); rect(-110, -98, 220, 196, "#8FD8FF", 10); clip(() => box(-110, -98, 220, 196, 10), () => { const p = 0.5 + 0.5 * Math.sin(t * 6); bird("king", -20 + 8 * Math.sin(t * 3), 150, { t, s: 1.75, look: [0.3, 0.4], shock: 0.5, legs: false, w: 1.2 }); ell(74, 34, 30 * p + 12, 20 * p + 8, "rgba(255,255,255,.55)"); }); rect(-6, -98, 12, 196, C.ink); sign("NO LAWYERS", 0, 132, 32, "#FF2D46", "#FFF"); }, { r: 0.012 * Math.sin(t * 40) * hit(t, w(4, 1) + 0.1, 0.8) });
    owl(540, GY + 4, 0.92, { t, look: [side * 0.9, 0], r: side * 0.05 });
    const stand = (x, c) => { rect(x - 86, GY - 122, 172, 128, c[0], 10); rect(x - 100, GY - 134, 200, 24, c[1], 8); }; bird("hornbill", 200, GY - 66, { t, s: 1.5, look: [0.8, 0], legs: false, open: side < 0 ? 0.3 + 0.7 * Math.abs(Math.sin(t * 12)) : 0, w: side < 0 ? 0.2 + 0.5 * Math.sin(t * 9) : 1.6 }); stand(190, ["#A9572A", "#D98A4F"]);
    flats(884, GY - 60, 230, 390, { t, look: [-0.8, 0], open: side > 0 ? 0.3 + 0.7 * Math.abs(Math.sin(t * 12)) : 0, mood: side < 0 ? -0.8 : 0.4, lid: side < 0 ? 0.25 : 0, k: "mint" }); stand(884, ["#A9572A", "#D98A4F"]);
    const ic = { lift: () => { rect(-34, -46, 68, 92, C.ink, 8); rect(-26, -38, 24, 76, "#C5C9E6"); rect(2, -38, 24, 76, "#C5C9E6"); cross(28, 30, 0.42); }, drop: () => { g.beginPath(); g.moveTo(0, -48); g.bezierCurveTo(44, 4, 36, 46, 0, 46); g.bezierCurveTo(-36, 46, -44, 4, 0, -48); fill("#4FC3EE"); ell(-12, 18, 7, 12, "#D8F5FF"); }, bill: () => { rect(-34, -46, 68, 92, "#FFF", 6); rect(-34, -46, 68, 22, C.coral, 6); text("RM", 0, 16, 32, C.ink); rect(-22, 26, 44, 6, "#CFC9EE"); }, tool: () => { line([[-28, 30], [18, -18]], "#8E93B8", 16); circ(24, -24, 23, "#8E93B8"); poly([[24, -24], [56, -34], [34, -56]], C.cream); } };
    const say = (a, x, y, tx, ty, k, bw = 190) => { const q = pr(t, a, 0.28, E.back); if (q > 0) at2(x, y, () => { bubble(0, 0, bw, 140, tx, ty); k.forEach((n, i) => at2((i - (k.length - 1) / 2) * 84, 0, ic[n], { s: 0.95 })); }, { s: q, r: 0.03 * Math.sin(t * 5) }); }; say(YOU, 190, 640, 30, 130, ["lift"], 150); say(w(4, 8), 322, 792 - 40, -20, 60, ["drop"], 130); say(THEY, 884 - 10, 520 + 20, 10, 110, ["bill"], 150); say(w(4, 12), 744, 756, 60, 40, ["tool"], 130);
    rect(-40, 1310, W + 80, 700, "#8E2C3A"); rect(-40, 1310, W + 80, 14, "#FF8A6B"); [[1590, 5, 1.05], [1850, 4, 1.3]].forEach(([y, n, z], r) => { rect(-40, y - 60, W + 80, 30, "#A9572A", 6); for (let i = 0; i < n; i++) { const x = 110 + i * (r ? 286 : 215), k = ["hornbill", "goose", "king"][(i + r) % 3], lk = side || Math.sin(t * 3 + i); bird(k, x, y - 26, { t: t + i, s: z, f: lk < 0 ? -1 : 1, look: [0.9, -0.7], legs: false, w: 1.8 }); } rect(-40, y - 48, W + 80, 74, "#93481F", 8); rect(-40, y - 48, W + 80, 14, "#D98A4F", 6); });
  }

  // ---------- 5: final ----------
  function verdict(t) {
    const go = t > IGN - 0.25, cr = pr(t, CRIME - 0.02, 0.18, E.in), sh = hit(t, FINAL + 0.06, 0.6) + hit(t, CRIME + 0.16, 0.6); g.save(); g.translate(Math.sin(t * 70) * 14 * sh, Math.cos(t * 63) * 9 * sh);
    const fl = cr > 0 ? 0.5 + 0.5 * Math.sin(t * 16) : 0; sky(mix("#0D5FB8", "#7A1231", cr), [0, 1, 2, 3].map((i) => mix(P.blue[1][i], P.red[1][i], cr))); if (cr) { glow(80, 560, 420, "#FF2D46", 0.5 * fl); glow(1000, 560, 420, "#3AA0FF", 0.6 * (1 - fl)); } ground(GY - 14, mix("#2B4F9E", "#4B1530", cr), mix("#7CC2F8", "#E24A68", cr));
    const out = pr(t, IGN - 0.35, 0.4, E.io); if (out < 1) { g.save(); g.translate(-W * out, 0); const dn = pr(t, FINAL - 0.14, 0.2, E.in), up = 1 - dn; rect(250, GY - 74, 460, 84, "#7A3B12", 16); rect(250, GY - 82, 460, 34, "#A9572A", 14); at2(480 + 20 * up, GY - 170 - 150 * up, () => { rect(-20, 30, 40, 0, "#000"); at2(0, 0, () => gavel(0, 0, 2.5, 0), { r: 0 }); }, { r: 1.57 - 0.0 + 0.9 * up }); ring(t, FINAL + 0.06, 480, GY - 70, 520, "#FFF6E3", 0.6); bits(t, FINAL + 0.06, 480, GY - 90, 18, { v: 1100, sz: 22, cs: [C.yel, "#FFF6E3", "#D98A4F"] }); bird("hornbill", 118, GY + 6, { t, s: 1.35, look: [0.8, -0.3], shock: hit(t, FINAL, 1), air: 60 * hit(t, FINAL + 0.1, 0.6), w: 0.4 }); flats(958, GY + 4, 200, 420, { t, look: [-0.8, 0], shock: hit(t, FINAL, 1.2), k: "cream", mood: -0.6 }); g.restore(); }
    if (out > 0) { g.save(); g.translate(W * (1 - out), 0); const st = cr ? 0 : 1, x = lerp(420, 560, pr(t, IGN - 0.2, CRIME - IGN + 0.2, E.lin)); flats(x, GY - (st ? 10 * Math.abs(Math.sin(t * 9)) : 0), 330, 500, { t, k: "cream", look: st ? [0.7, -0.9] : [0, 0.2], lid: st ? 0.45 : 0, shock: st ? 0 : 1, open: st ? 0.35 : 0.9, r: st ? 0.05 * Math.sin(t * 9) : 0, mood: st ? 0.8 : -1 }); if (st) [0, 1, 2].forEach((i) => { const q = mod(t * 0.9 + i / 3, 1); at2(x + 150 + q * 180, 720 - q * 160 + 16 * Math.sin(q * 12), () => { ell(-10, 20, 17, 13, C.cream, -0.3); line([[5, 18], [5, -34], [26, -24]], C.cream, 8); }, { a: Math.sin(q * Math.PI), s: 1.2 }); }); else { at2(x, GY, () => { rect(-164, -300, 328, 34, "#FFF6E3"); rect(-164, -232, 328, 34, "#FFF6E3"); rect(-164, -300, 328, 14, "#CFC9EE"); }, { a: 0 }); } bars(560, GY + 8, 620, 590, cr, 7); bits(t, CRIME + 0.16, 560, GY - 10, 16, { v: 800, sz: 18, cs: ["#C5C9E6", "#FFF"] }); g.restore(); }
    rect(-40, 1310, W + 80, 700, mix("#23407F", "#3A1026", cr)); rect(-40, 1310, W + 80, 14, mix("#54A8F0", "#CC3057", cr)); [[1640, 0.9, 4], [1890, 1.1, 3]].forEach(([y, z, n], r) => { for (let i = 0; i < n; i++) flats(130 + i * (r ? 400 : 280), y, 180 * z, 260 * z, { k: (i + r) % 2 ? "mint" : "cream", t, look: [(540 - 130 - i * 280) / 500, -0.9], shock: Math.max(hit(t, FINAL, 1), cr * 0.9), mood: cr ? -1 : 0.2, open: cr * 0.5, blink: blink(t, i + r) }); }); g.restore();
  }

  // ---------- 6: both ways ----------
  function doors(t) {
    bgd("mint"); ground(GY - 14, "#12805F", "#74DDB5"); const u = t - SWING + 0.15, sw = u < 0 ? 0 : Math.sin(u * 7.2) * Math.exp(-u * 0.55), k = pr(t, SWING - 0.1, 0.3); rect(140, 500, 800, GY - 500, "#EFD9BD", 20); rect(180, 540, 720, GY - 540, "#5A3FB0", 10); glow(540, 780, 380, "#FFD36B", 0.5); owl(540, GY - 110, 1.1, { t, look: [sw * 1.2, 0.2], shock: 0.3 * k }); rect(330, GY - 130, 420, 130, "#93481F", 10); rect(330, GY - 130, 420, 22, "#D98A4F", 8);
    const hx = 540 + 330 * sw, seen = k; if (seen > 0) { bird("hornbill", 240 + 160 * Math.max(0, sw), GY + 6, { t, s: 1.25, look: [0.8, 0], shock: Math.abs(sw), w: 0.4 + 0.3 * sw }); flats(860 + 130 * Math.min(0, sw) * -1 - 20, GY + 6, 190, 330, { t, k: "mint", look: [-0.8, 0], shock: Math.abs(sw) }); }
    [-1, 1].forEach((q) => { const e = 360 * (1 - 0.62 * Math.abs(sw) * 1.05), v = 46 * sw * q; poly([[540 + q * 360, 640], [540 + q * (360 - e), 640 + v], [540 + q * (360 - e), GY - 70 + v], [540 + q * 360, GY - 70]], q < 0 ? "#D98A4F" : "#C77A41"); for (let i = 0; i < 6; i++) { const yy = 690 + i * 46; line([[540 + q * (360 - e * 0.12), yy], [540 + q * (360 - e * 0.88), yy + v * 0.85]], "#93481F", 12); } circ(540 + q * (360 - e * 0.9), 860 + v, 14, C.yel); }); rect(140, 500, 40, GY - 500, "#D9BE97", 10); rect(900, 500, 40, GY - 500, "#D9BE97", 10); const aw = (x, f, a) => at2(x, 590, () => poly([[-70, -20], [16, -20], [16, -52], [84, 0], [16, 52], [16, 20], [-70, 20]], C.cream), { sx: f * a, sy: a }); if (k > 0) { aw(700 + 20 * Math.sin(t * 9), 1, k); aw(380 - 20 * Math.sin(t * 9), -1, k); }
    lower(t, "#0E6A4F", "#4AC99B");
  }
  const lower = (t, c, l) => { rect(-40, 1310, W + 80, 700, c); rect(-40, 1310, W + 80, 14, l); [[1640, 0.9, 4], [1890, 1.1, 3]].forEach(([y, z, n], r) => { for (let i = 0; i < n; i++) flats(130 + i * (r ? 400 : 280), y, 180 * z, 260 * z, { k: (i + r) % 2 ? "mint" : "cream", t, look: [(540 - 130 - i * 280) / 500, -0.9], mood: 0.8, blink: blink(t, i + r), sq: 0.03 * Math.sin(t * 6 + i) }); }); };
  function reverse(t) {
    const go = t > TAKE - 0.05, tug = go ? Math.max(0, Math.sin((t - TAKE) * 5.2)) : 0, adv = go ? 60 * clamp((t - TAKE) / 2) : 0, th = pr(t, TAKE, 0.22, E.in); bgd("teal"); skyline(GY, "rgba(8,110,120,.45)", 3); ground(GY - 14, "#3BB273", "#7FE0A0"); court(860, GY - 6, 1.02, { open: pr(t, TAKE, 0.3) * 0.8, in: () => glow(0, -140, 110, "#FFD36B", 0.7) });
    const bx = 170 + adv * 0.9; for (let i = 0; i < 15; i++) { const a = STOPD - 0.1 + i * 0.075, k = pr(t, a, 0.32, E.in); if (k > 0) { const px = 60 + (i * 53) % 250, py = GY - 12 - Math.floor(i / 5) * 34; at2(px, lerp(420, py, k), () => { rect(-44, -28, 88, 56, C.cream, 6); rect(-44, -28, 88, 16, C.coral, 6); text("FEE", 0, 20, 28, C.ink); }, { r: (rnd(i) - 0.5) * 0.7 + (1 - k) * 3 }); } }
    const tx = 560 + adv; const hx = go ? 236 + adv - 8 * tug : 200; bird("hornbill", hx, GY - (go ? 0 : 78), { t, s: 1.45, look: go ? [0.6, 0] : [0.2, -0.9], lid: go ? 0 : 0.35, shock: go ? 0.9 : 0, open: go ? 0.8 : 0.25, rot: go ? -0.24 - 0.06 * tug : 0.04 * Math.sin(t * 6), w: go ? 0.9 + 0.5 * Math.sin(t * 24) : 1.8 }); if (!go) [0, 1].forEach((i) => { const q = mod(t * 0.9 + i / 2, 1); at2(hx + 130 + q * 90, 800 - q * 120, () => { ell(-10, 20, 17, 13, C.cream, -0.3); line([[5, 18], [5, -34], [26, -24]], C.cream, 8); }, { a: Math.sin(q * Math.PI) }); });
    if (th > 0) { leash(hx + 26, GY - 150, lerp(tx, tx - 90, 1), GY - 250, 40 * (1 - tug), C.yel); at2(hx + 18, GY - 142, () => { rect(-44, -14, 92, 24, C.ink, 12); rect(-40, -11, 84, 17, C.yel, 9); }, { r: -0.2 }); } if (go || t > STOPD) { const k = pr(t, STOPD + 0.2, 0.5, E.out); tower(lerp(620, tx, 1), GY + 4 + 620 * (1 - k), { t, h: 500, look: [go ? 0.8 : -0.8, go ? 0.1 : 0.4], mood: go ? 1 : -1, lid: go ? 0.1 : 0.3, r: go ? 0.07 + 0.03 * tug : 0, open: go ? 0.4 * tug : 0 }); }
    rect(-40, GY + 1, W + 80, 300, "#3BB273"); lower(t, "#2E9E66", "#7FE0A0");
  }

  // ---------- 7: the group chat ----------
  const MSG = [["WHO PARKED IN MY LOT", 0], ["not me", 1], ["LIFT ROSAK AGAIN", 0], ["fix it!!", 1], ["WHERE IS THE MONEY", 0], ["who is admin?", 1], ["!!!!!!", 0], ["left the group", 1], ["STOP SHOUTING", 0], ["YOU STOP", 1], ["@#!%", 0]];
  function chat(t) {
    const f = pr(t, FILE - 0.12, 0.35, E.out), sh = (1 - f) * 7, D = hit(t, CLAIM, 0.5); bgd("dusk"); for (let i = 0; i < 9; i++) { const q = mod(t * 0.35 + rnd(i), 1); g.save(); g.globalAlpha = 0.5 * Math.sin(q * Math.PI) * (1 - f); big(["!", "?", "#", "@"][i % 4], rnd(i * 3) * W, 1060 - q * 560, 90, "#D98AC9"); g.restore(); }
    ground(GY - 14, "#4B2363", "#AD5FA5"); at2(540 + sh * Math.sin(t * 47), 800, () => { rect(-290, -330, 580, 640, "#140A3A", 54); rect(-270, -310, 540, 600, "#CDEBDF", 40); clip(() => box(-270, -310, 540, 600, 40), () => { const sc = Math.max(0, (t - CHAT) / 0.16 - 5.3) * 88 * (1 - 0); MSG.forEach(([m, me], i) => { const k = pr(t, CHAT + i * 0.16, 0.18, E.back), y = -190 + i * 88 - Math.min(sc, (MSG.length - 6) * 88); if (k <= 0 || y < -330 || y > 330) return; g.font = "800 34px Outfit"; const mw = g.measureText(m).width + 44, x = me ? 250 - mw / 2 : -250 + mw / 2; at2(x, y, () => { rect(-mw / 2, -34, mw, 66, me ? "#9BE7A9" : "#FFF", 22); text(m, 0, 12, 34, C.ink); }, { s: k }); }); rect(-270, -310, 540, 84, "#12805F"); circ(-222, -268, 28, C.cream); text("BLOCK A", -178, -254, 42, "#FFF", { al: "left" }); }); }, { r: 0.012 * sh * Math.sin(t * 31), s: 1 - 0.06 * f });
    [[108, "hornbill", 1], [972, "goose", -1]].forEach(([x, k, d], i) => bird(k, x, GY + 6, { t, s: 1.35, f: d, look: [0.8, 0], open: (1 - f) * (0.4 + 0.6 * Math.abs(Math.sin(t * 13 + i))), shock: 0.4 * (1 - f), w: 0.3 + 0.6 * Math.sin(t * 15 + i) * (1 - f), air: 26 * (1 - f) * Math.abs(Math.sin(t * 11 + i)) }));
    if (f > 0) sheet(540, lerp(1700, 790, f), 440, 520, 1 + 0.05 * D, 0.03 * (1 - f) - 0.03, "CLAIM", () => { [0, 1, 2].forEach((i) => rect(-180, -130 + i * 44, i === 2 ? 220 : 360, 18, "#CFC9EE", 9)); at2(0, 70, () => { rect(-170, -46, 340, 96, "#E6E0FA", 12); [-100, 0, 100].forEach((x, i) => at2(x, 2, [() => { rect(-22, -32, 44, 64, C.ink, 6); rect(-16, -26, 14, 52, "#C5C9E6"); rect(2, -26, 14, 52, "#C5C9E6"); }, () => { g.beginPath(); g.moveTo(0, -36); g.bezierCurveTo(32, 4, 26, 34, 0, 34); g.bezierCurveTo(-26, 34, -32, 4, 0, -36); fill("#4FC3EE"); }, () => { rect(-26, -30, 52, 60, "#FFF", 6); text("?", 0, 18, 48, C.coral); }][i])); }); line([[-160, 196], [-120, 170], [-96, 206], [-50, 172], [-10, 200], [50, 180]], C.ink, 8); if (t > CLAIM - 0.05) tick(150, 190, 1.5 * pr(t, CLAIM, 0.25, E.back)); }, "#5A3FB0"); confetti(t, CLAIM + 0.05, 540, 660, 30, { seed: 4 });
    lower(t, "#3A1C55", "#8D4A9C");
  }

  // ---------- words, order ----------
  const HEADS = [
    [0, LAW - 0.1, "TAKE YOUR CONDO TO COURT", 92, C.cream, { sub: "No lawyers allowed", sc: C.yel, ss: 90, p: 0.2 }],
    [LAW, w(2, 0) - 0.3, "NO LAWYERS", 124, C.yel, { sub: "allowed in", at: w(1, 10), sc: C.cream, ss: 78, p: INN }],
    [w(2, 0) + 0.02, TINY - 0.1, "STRATA MANAGEMENT", 96, C.cream, { sub: "Tribunal", at: w(2, 5), ss: 92 }], [TINY, w(3, 0) - 0.3, "A TINY COURT", 118, C.yel, { sub: "just for condo fights", at: w(2, 9), sc: C.cream, ss: 74 }],
    [w(3, 0) + 0.02, LEAK - 0.08, "BROKEN LIFT?", 120, C.cream], [LEAK, ACC - 0.08, "LEAKING ROOF?", 116, C.cream], [ACC, BRING - 0.08, "MISSING ACCOUNTS?", 104, C.cream], [BRING, w(4, 0) - 0.3, "BRING IT HERE", 120, C.yel],
    [w(4, 0) + 0.02, YOU - 0.08, "YOU JUST TALK", 116, C.cream], [YOU, THEY - 0.08, "YOUR SIDE", 128, C.yel], [THEY, w(5, 0) - 0.3, "THEIR SIDE", 128, C.cream],
    [w(5, 0) + 0.02, w(5, 4) - 0.08, "THE DECISION", 116, C.cream], [w(5, 4), IGN - 0.2, "IT’S FINAL", 136, C.yel, { p: FINAL }], [IGN - 0.05, w(6, 0) - 0.3, "IGNORE IT?", 116, C.cream, { sub: "That’s a crime", at: w(5, 9), ss: 92, p: CRIME }],
    [w(6, 0) + 0.02, w(6, 2) - 0.08, "BUT CAREFUL", 120, C.yel], [w(6, 2), STOPD - 0.3, "IT WORKS", 120, C.cream, { sub: "both ways", at: w(6, 5), ss: 96 }], [STOPD, TAKE - 0.08, "STOPPED PAYING", 110, C.cream, { sub: "your fees?", at: w(6, 9), ss: 90 }], [TAKE, w(7, 0) - 0.3, "YOUR CONDO", 112, C.yel, { sub: "can take you there, too", at: w(6, 13), sc: C.cream, ss: 74 }],
    [w(7, 0) + 0.02, FILE - 0.08, "STOP FIGHTING", 112, C.cream, { sub: "in the group chat", at: w(7, 3), ss: 78 }], [FILE, FOL - 0.3, "FILE A CLAIM", 126, C.yel, { p: CLAIM }],
  ];
  const NOTES = [
    [TRIB, w(3, 0) - 0.35, ["A tribunal, not a normal court.", "Act 757, Section 102."]],
    [w(4, 1), w(5, 0) - 0.35, ["Lawyers are allowed only if the case is complex", "and one side would suffer. Section 110."]],
    [FINAL, IGN - 0.35, ["The High Court can step in only for", "a serious irregularity. Sections 120, 121."]],
    [CRIME, w(6, 0) - 0.35, ["A fine, up to 3 years in jail, or both.", "Section 123."]],
    [w(7, 7), FOL - 0.35, ["For claims up to RM250,000.", "Peninsular Malaysia. Not legal advice."]],
  ];
  film(hook, [[w(2, 0), tiny], [w(3, 0), broken, 0, 1], [w(4, 0), talk], [w(5, 0), verdict], [w(6, 0), doors, 0, 1], [STOPD, reverse], [w(7, 0), chat], [FOL, (q) => hook(q - F), 0, -1, 0.5]]);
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
