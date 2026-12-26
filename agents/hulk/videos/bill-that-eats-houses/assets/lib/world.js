// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best.
// A tiny bill eats a house -> once a year, soon forgotten -> June, a notice, three months -> half is no good -> the land goes, house and all -> condo doors -> your name, before June -> loops.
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
  const EAT = w(1, 4), HOUSE = w(1, 6) + 0.16, BURP = HOUSE + 0.86;
  const RENT = w(2, 2), CUKAI = w(2, 4), ONCE = w(2, 8), EASY = w(2, 12), JUNE = w(3, 2), LATE = w(3, 4), SEND = w(3, 10), NOTICE = w(3, 12), THREE = w(3, 17);
  const HALF = w(4, 3), CANT = w(4, 5), STILL = w(5, 3), TAKE = w(5, 9), HSE = w(5, 14), YOU = w(5, 17), NIL = w(5, 19), OWNB = w(6, 8), SAME = w(6, 13), NAME = w(7, 10), PAY = w(7, 12), BEF = w(7, 15);

  // ---------- the bill: tiny, cute, hungry ----------
  const PAPER = "#FFF6E3", PAPS = "#E3D3B4";
  function bill4(x, y, s, o = {}) { const t = o.t || 0, m = o.m || 0, op = o.open || 0, bg = o.bulge || 0, br = 0.02 * Math.sin(t * 5), pc = mix(PAPER, "#FF7A5C", m), ps = mix(PAPS, "#C9402F", m); at2(x, y - (o.hop ? 26 * Math.abs(Math.sin(t * 8)) : 0), () => {
      if (!o.nosh) ell(0, 3 + (o.hop ? 26 * Math.abs(Math.sin(t * 8)) / s : 0), 108, 12, "rgba(20,10,60,.25)"); [-42, 42].forEach((q, i) => { line([[q, -60], [q + (o.hop ? 14 * Math.sin(t * 16 + i * 3) : 0), -8]], C.ink, 13); ell(q + 9 + (o.hop ? 14 * Math.sin(t * 16 + i * 3) : 0), -5, 25, 11, mix(C.coral, "#7A1231", m)); });
      const L = -108 - 34 * bg, R = 108 + 34 * bg, z = [[-108, -316], [108, -316], [R, -170], [108, -58]]; for (let i = 0; i < 6; i++) { z.push([108 - i * 36 - 18, -36], [108 - (i + 1) * 36, -58]); } z.push([L, -170]); const out = z.map(([a, b]) => [a * 1.075, b < -300 ? b - 8 : b > -50 ? b + 9 : b]); poly(out, C.ink); poly(z, pc); poly([[62, -316], [108, -316], [R, -170], [108, -58], [90, -36], [72, -58], [76, -170]], ps); rect(-108, -316, 216, 52, mix("#12805F", "#7A1231", m)); g.font = "800 34px Outfit"; text(o.tag || "LAND RENT", 0, -278, o.tag && o.tag.length > 9 ? 28 : 34, "#FFF");
      const l = o.look || [0, 0], bl = o.blink ?? blink(t, 0.3), sh = o.shock || 0; [-1, 1].forEach((q) => { const ey = -210; circ(q * 40, ey, 29 + 5 * sh, C.ink); circ(q * 40, ey, 23 + 5 * sh, "#FFF"); circ(q * 40 + l[0] * 9, ey + l[1] * 9, 12 - 4 * sh, C.ink); circ(q * 40 + l[0] * 9 - 4, ey + l[1] * 9 - 5, 4, "#FFF"); const c = clamp(bl + (o.lid || 0)); if (c > 0) { clip(() => { g.beginPath(); g.arc(q * 40, ey, 30, 0, TAU); }, () => rect(q * 40 - 32, ey - 32, 64, 64 * c, ps)); } if (m > 0.05) { line([[q * 76, ey - 42 * m - 6], [q * 12, ey - 26 + 12 * m]], C.ink, 13); } else { ell(q * 72, -168, 17, 10, "rgba(255,110,120,.45)"); } });
      if (op > 0.08) { const mh = 26 + 84 * op, mw = 34 + 34 * op; g.beginPath(); g.moveTo(-mw, -166); g.quadraticCurveTo(0, -176, mw, -166); g.quadraticCurveTo(mw * 1.05, -166 + mh, 0, -166 + mh); g.quadraticCurveTo(-mw * 1.05, -166 + mh, -mw, -166); g.closePath(); fill("#5A1026"); clip(() => { g.beginPath(); g.moveTo(-mw, -166); g.quadraticCurveTo(0, -176, mw, -166); g.quadraticCurveTo(mw * 1.05, -166 + mh, 0, -166 + mh); g.quadraticCurveTo(-mw * 1.05, -166 + mh, -mw, -166); g.closePath(); }, () => { ell(0, -166 + mh, mw * 0.7, mh * 0.4, "#FF6B81"); for (let i = 0; i < 5; i++) { const a = -mw + i * mw * 0.4; poly([[a, -176], [a + mw * 0.4, -176], [a + mw * 0.2, -156 + 10 * m]], "#FFF"); } }); } else { g.beginPath(); if (m > 0.4) { g.moveTo(-40, -140); for (let i = 1; i <= 8; i++) g.lineTo(-40 + i * 10, -140 + (i % 2 ? 12 : 0)); } else g.arc(0, -164, 26, 0.12 * Math.PI, 0.88 * Math.PI); g.lineWidth = 8; g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = C.ink; g.stroke(); if (o.lick) { ell(20 + 10 * Math.sin(t * 5), -136, 13, 11, "#FF6B81"); } }
      if (!m || o.lines) [0, 1].forEach((i) => rect(-70, -110 + i * 22, i ? 80 : 130, 9, "#D8C8A6", 4)); const ar = o.arms ?? 0; [-1, 1].forEach((q) => { const ex = q * (150 + 30 * m), ey = -150 - 70 * ar + 12 * Math.sin(t * 6 + q); line([[q * 104, -160], [q * 134, -138 - 30 * ar], [ex, ey]], C.ink, 13); circ(ex, ey, 17, pc); if (m > 0.3) [-0.5, 0, 0.5].forEach((d) => at2(ex, ey, () => poly([[-6, -12], [6, -12], [0, -40 * m]], C.ink), { r: d })); if (o.fork) at2(ex, ey, () => { if (q < 0) { rect(-5, -60, 10, 90, "#C5C9E6", 4); rect(-22, -66, 44, 9, "#C5C9E6", 4); [-20, -4, 12].forEach((a) => rect(a, -100, 8, 38, "#C5C9E6", 3)); } else { rect(-6, -10, 12, 44, "#8E2340", 5); poly([[-7, -10], [9, -10], [15, -92], [-7, -112]], "#C5C9E6"); } }, { r: 0.12 * Math.sin(t * 7 + q) }); });
    }, { sx: s * (1 - br) * (1 + (o.sq || 0) * 0.6), sy: s * (1 + br) * (1 - (o.sq || 0)), r: o.r || 0 }); }
  function jaws(x, y, s, a, t, mid) { at2(x, y, () => { // the same bill, folded open like a mouth, facing right
      const Lw = 330, ph = Math.cos(a) * Lw, pv = Math.sin(a) * Lw, qv = Math.sin(a * 0.45) * Lw; poly([[6, 0], [ph, -pv], [ph, qv], [6, 0]], "#5A1026"); ell(150, qv * 0.5, 100, 20 + 22 * a, "#FF6B81", a * 0.4); if (mid) mid(); const tooth = (n, up) => { for (let i = 0; i < n; i++) { const q = 30 + i * (Lw - 34) / n; poly([[q, 0], [q + (Lw - 34) / n, 0], [q + (Lw - 34) / n / 2, up * 40]], C.ink); poly([[q + 5, 0], [q + (Lw - 34) / n - 5, 0], [q + (Lw - 34) / n / 2, up * 31]], "#FFF"); } };
      at2(0, 0, () => { rect(-10, -8, Lw + 18, 128, C.ink, 12); rect(-2, 0, Lw, 112, PAPER, 6); rect(-2, 84, Lw, 28, PAPS, 6); [0, 1].forEach((i) => rect(60, 40 + i * 26, i ? 130 : 200, 11, "#D8C8A6", 5)); tooth(7, -1); }, { r: a * 0.45 }); at2(0, 0, () => { rect(-10, -158, Lw + 18, 166, C.ink, 12); rect(-2, -150, Lw, 150, PAPER, 6); rect(-2, -150, Lw, 50, "#12805F", 6); text("LAND RENT", Lw / 2, -113, 40, "#FFF"); [170, 250].forEach((q) => { circ(q, -54, 34, C.ink); circ(q, -54, 27, "#FFF"); circ(q + 9, -50, 13, C.ink); }); line([[130, -84], [198, -72]], C.ink, 12); line([[290, -84], [222, -72]], C.ink, 12); tooth(7, 1); }, { r: -a });
    }, { s }); }
  const flyer = (x, y, i, r, s = 1) => at2(x, y, () => { const c = [[C.coral, "PIZZA"], ["#7B5BD6", "SALE"], ["#F2A01E", "TUITION"], ["#22B08C", "MOVERS"], ["#1F78D1", "AIR-CON"], ["#D93A55", "PLUMBER"]][i % 6]; rect(-104, -70, 208, 140, "rgba(20,10,60,.25)", 8); rect(-104, -76, 208, 140, "#FFF6E3", 8); rect(-104, -76, 208, 62, c[0], 8); text(c[1], 0, -30, c[1].length > 6 ? 40 : 46, "#FFF"); rect(-80, 6, 160, 12, "#D8C8A6", 5); rect(-80, 32, 100, 12, "#D8C8A6", 5); }, { r, s });
  const page = (x, y, s, r, top, num, c = C.coral, o = {}) => at2(x, y, () => { rect(-116, -118, 232, 246, C.ink, 22); rect(-106, -108, 212, 226, PAPER, 14); rect(-106, -108, 212, 66, c, 14); rect(-106, -62, 212, 20, c); [-60, 60].forEach((q) => rect(q - 8, -136, 16, 42, "#C5C9E6", 7)); text(top, 0, -60, 40, "#FFF"); g.font = "800 100px Outfit"; const z = Math.min(o.z || 118, (o.z || 118) * 190 / Math.max(190, g.measureText(num).width * (o.z || 118) / 100)); text(num, 0, 78, z, C.ink); }, { s, r });
  const glove4 = (x, y, s) => at2(x, y, () => { rect(-86, -1500, 172, 1290, C.ink); rect(-78, -1500, 156, 1290, "#2B2F73"); rect(30, -1500, 48, 1290, "#1E2157"); [-300, -400].forEach((q) => circ(-40, q, 13, C.yel)); rect(-100, -236, 200, 62, C.ink, 18); rect(-92, -230, 184, 48, C.yel, 14); text("THE STATE", 0, -194, 34, C.ink); rect(-98, -186, 196, 118, C.ink, 48); rect(-90, -180, 180, 106, "#FFFDF6", 42); rect(20, -180, 70, 106, "#E0DAF2", 36); [[62, 0.2], [-62, -0.2], [-14, -0.06]].forEach(([a, b]) => at2(a, -110, () => { rect(-30, -10, 60, 128, C.ink, 30); rect(-24, -4, 48, 116, "#FFFDF6", 24); }, { r: b })); }, { s });
  const scared = (t, c, o = {}) => village(t, c, o);

  // ---------- 1: gulp ----------
  function hook(t) {
    const big1 = pr(t, EAT - 0.12, 0.35, E.back), lun = pr(t, HOUSE - 0.3, 0.28, E.in), shut = pr(t, HOUSE - 0.03, 0.08, E.in), back = pr(t, BURP - 0.08, 0.12), h = hit(t, HOUSE, 0.6) + 0.5 * hit(t, HOUSE + 0.4, 0.3); g.save(); g.translate(9 * h * Math.sin(t * 71), 12 * h * Math.cos(t * 62)); bgd("teal"); cloud(170 + 10 * Math.sin(t), 590, 0.8, "#D8FBF4"); cloud(900, 540, 0.6, "#D8FBF4"); ground(GY - 14, "#3BB273", "#7FE0A0"); tree(1030, GY + 2, 2.1);
    if (shut <= 0) { const jaw = big1 > 0; if (!jaw) { home(700, GY + 2, 1.44, { t, look: [-0.9, 0.5], mood: -0.6, shock: 0.35, open: 0.25, r: 0.012 * Math.sin(t * 34), blink: blink(t, 0.4) }); bill4(262, GY + 4, 0.92, { t, look: [0.9, -0.3], fork: 1, lick: 1, arms: 0.3 }); } else { const a = 0.6 * big1; jaws(lerp(56, 330, lun), GY - 172, 1.52 * (0.35 + 0.65 * big1), a, t, null); home(lerp(770, 640, lun), GY + 2 - 24 * lun, lerp(1.36, 0.94, lun), { t, look: [-0.9, -0.3], mood: -1, shock: 1, open: 0.9, r: 0.03 * Math.sin(t * 50) }); } }
    else if (back <= 0) { const ch = 0.13 * Math.abs(Math.sin((t - HOUSE) * 8)) + 0.05 * (1 - shut); jaws(290, GY - 176, 1.52 * (1 + 0.05 * hit(t, HOUSE, 0.3)), ch, t); [[HOUSE, 16], [HOUSE + 0.4, 9]].forEach(([a, n], j) => bits(t, a, 780, GY - 190, n, { v: 760, sz: 26, seed: j * 7, cs: [C.coral, "#FFF1D6", "#A9572A"] })); }
    else { const b = hit(t, BURP + 0.12, 0.7), u = t - BURP - 0.14; puff(t, BURP - 0.08, 560, GY - 210, 330, "#FFF6E3", 12); bill4(560, GY + 4, 1.25, { t, bulge: 1, open: b * 0.9, look: [b ? 0.3 : 0, b ? -0.5 : 0.3], lid: b ? 0 : 0.35, arms: -0.3, sq: -0.05 * b });  if (u > 0) { big("BURP", 760 + 60 * u, 640 - 70 * u, 84 * pr(u, 0, 0.2, E.back), C.yel); key(690 + 500 * u, GY - 300 - 420 * u + 900 * u * u, 1, u * 9); } }
    scared(t, "#2E9E66", { fn: (i, r) => { const s = pr(t, EAT, 0.3); return { shock: s * 0.95, mood: s ? -1 : 0.2, open: s * 0.6, air: 24 * hit(t, HOUSE, 0.5) }; } }); g.restore();
  }

  // ---------- 2: once a year, and soon forgotten ----------
  function yearly(t) {
    const bur = t > EASY - 0.1, h = pr(t, ONCE - 0.35, 0.45, E.io); bgd("sun"); ground(GY - 14, "#F2951B", "#FFDD88"); if (h < 1) { g.save(); g.translate(-W * h, 0); bill4(540, GY + 4, 1.42, { t, tag: t > CUKAI ? "CUKAI TANAH" : "LAND RENT", look: [0, -0.2], arms: 0.5 + 0.3 * Math.sin(t * 9), hop: 0, sq: 0.08 * hit(t, RENT, 0.4) + 0.08 * hit(t, CUKAI, 0.4) }); [[210, 700, 0], [870, 700, 1]].forEach(([x, y, i]) => { for (let k = 0; k < 3; k++) { const a = t * 1.5 + k * 2.1 + i; circ(x + Math.cos(a) * 60, y + Math.sin(a) * 60, 14, [C.coral, "#FFF6E3", "#22B08C"][k]); } }); g.restore(); }
    if (h > 0) { g.save(); g.translate(W * (1 - h), 0); const M = "JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC".split(" "), rot = -(t - ONCE) * 0.9; at2(800, 624, () => { circ(0, 8, 156, "rgba(120,60,0,.28)"); circ(0, 0, 156, C.ink); circ(0, 0, 146, PAPER); M.forEach((m, i) => { const a = i / 12 * TAU; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 146, a - Math.PI / 2, a + TAU / 12 - Math.PI / 2); g.closePath(); fill(i === 0 ? C.coral : i % 2 ? "#FFE7B0" : PAPER); at2(Math.sin(a + 0.26) * 112, -Math.cos(a + 0.26) * 112, () => text(m, 0, 10, 26, i === 0 ? "#FFF" : C.ink), { r: a + 0.26 }); }); circ(0, 0, 54, C.ink); text("1x", 0, 18, 52, C.yel); }, { s: 1 + 0.06 * hit(t, ONCE, 0.4) });
      home(870, GY + 2, 0.74, { t, look: [-0.7, 0.4], mood: 1, blink: blink(t, 0.4), roof: "#1F78D1", roofS: "#0D5FB8" }); const bx = 330; rect(bx - 250, GY - 26, 500, 34, "#7A3B12", 10); rect(bx - 236, GY - 34, 472, 20, "#A9572A", 8); text("WELCOME", bx, GY - 17, 20, "#FFD9A0"); const sad = bur ? 1 : 0; bill4(bx, GY - 28, 1.08, { t, look: bur ? [0, -0.9] : [0.6, 0], hop: !bur && t < ONCE + 0.7, arms: bur ? 0.9 : 0.3, shock: 0.5 * sad, open: 0.3 * sad });
      for (let i = 0; i < 16; i++) { const a = EASY - 0.12 + i * 0.075, k = pr(t, a, 0.26, E.in); if (k > 0) flyer(bx + (rnd(i * 3 + 1) - 0.5) * 300, lerp(-160, GY - 50 - Math.floor(i / 4) * 66, k), i, (rnd(i) - 0.5) * 0.9 + (1 - k) * 2, 1); } if (t > EASY + 1.1) { const q = pr(t, EASY + 1.15, 0.25, E.back); [-1, 1].forEach((d) => { circ(bx + d * 34, GY - 290 - 24 * q, 27 * q, C.ink); circ(bx + d * 34, GY - 290 - 24 * q, 21 * q, "#FFF"); circ(bx + d * 34 + 8 * Math.sin(t * 5), GY - 290 - 24 * q, 10 * q, C.ink); }); } g.restore(); }
    rect(-40, 1310, W + 80, 700, "#D97B12"); rect(-40, 1310, W + 80, 14, "#FFBA3F"); [[1610, 5, 0.72], [1880, 4, 0.9]].forEach(([y, m, z], r) => { for (let i = 0; i < m; i++) bill4(120 + i * (r ? 280 : 210), y, z, { t: t + i * 0.4, look: [0, -0.9], hop: 0, lid: bur ? 0.5 : 0, arms: 0.3 * Math.sin(t * 4 + i) }); }); if (bur) for (let i = 0; i < 3; i++) zzz(200 + i * 320, 1480 + (i % 2) * 220, t + i * 0.4);
  }

  // ---------- 3: June ----------
  function june(t) {
    const gr = pr(t, JUNE - 0.02, 0.45, E.back), an = pr(t, SEND - 0.35, 0.4, E.io), h = hit(t, LATE, 0.6) + 0.6 * (hit(t, w(3, 16), 0.3) + hit(t, w(3, 17), 0.3) + hit(t, w(3, 18), 0.3)); g.save(); g.translate(9 * h * Math.sin(t * 70), 11 * h * Math.cos(t * 61)); sky(mix("#F2951B", "#7A1231", clamp(gr)), [0, 1, 2, 3].map((i) => mix(P.sun[1][i], P.red[1][i], clamp(gr)))); ground(GY - 14, mix("#F2951B", "#4B1530", clamp(gr)), mix("#FFDD88", "#E24A68", clamp(gr)));
    g.save(); g.translate(-330 * an, 0); const bx = 360, s = lerp(0.6, 1.62, gr); bill4(bx + 170 * an, GY + 4, s * (1 - 0.12 * an), { t, m: clamp(gr), look: an ? [0.8, 0] : [0.4, -0.2], open: gr > 0.5 ? 0.55 + 0.2 * Math.sin(t * 9) : 0, arms: 1 * gr }); for (let i = 0; i < 16; i++) { const u = t - JUNE; const x0 = bx + (rnd(i * 3 + 1) - 0.5) * 300, y0 = GY - 50 - Math.floor(i / 4) * 66; if (u < 0) flyer(x0, y0, i, (rnd(i) - 0.5) * 0.9); else if (u < 1.2) flyer(x0 + (x0 - bx) * 5 * u + 40 * u, y0 - 700 * u + 1500 * u * u, i, (rnd(i) - 0.5) * 0.9 + u * 6 * (i % 2 ? 1 : -1)); }
    const M = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN"], n = clamp(Math.floor((t - w(3, 0) + 0.1) / Math.max(0.01, JUNE - w(3, 0) + 0.1) * 5), 0, 5) | 0; if (an < 1) page(850, 760, 1.25 * (1 + 0.1 * hit(t, JUNE, 0.4)), 0.03 * Math.sin(t * 5), "MONTH", M[t >= JUNE ? 5 : n], t >= JUNE ? "#D7263D" : C.coral, { z: 88 }); if (t > LATE - 0.04 && an < 0.6) stamp("LATE", 850, 800, 96, "#D7263D", pr(t, LATE - 0.04, 0.15, E.out), -0.2); g.restore();
    if (an > 0) { g.save(); g.translate(W * (1 - an), 0); robot(820, GY + 2, 1.24, { t, look: [-0.8, 0.1], no: true, lamp: "#FF2D46", arm: [-160, -150 - 60 * pr(t, NOTICE - 0.2, 0.25, E.back)] }); const k = pr(t, NOTICE - 0.05, 0.2, E.out), mv = pr(t, w(3, 13) - 0.1, 0.35, E.io); sheet(lerp(590, 590, mv), lerp(720, 640, mv), 290, 220, 0.6 + 0.4 * k + 0.05 * hit(t, NOTICE, 0.4), -0.06, "NOTICE", () => { rect(-110, 0, 220, 16, "#CFC9EE", 7); rect(-110, 32, 150, 16, "#CFC9EE", 7); text("PAY IT ALL", 0, 92, 38, "#D7263D"); }, "#D7263D");
      [16, 17, 18].forEach((q, i) => { const a = w(3, q) - 0.1, z = pr(t, a, 0.16, E.in); if (z > 0) page(300 + i * 238, lerp(300, 916, z), 0.86, (i - 1) * 0.06, "MONTH", String(i + 1), "#D7263D"); }); g.restore(); }
    scared(t, mix("#D97B12", "#3A1026", clamp(gr)), { fn: (i, r) => ({ shock: clamp(gr) * 0.9, mood: gr ? -1 : 0.6, open: clamp(gr) * 0.4, air: 18 * h }) }); g.restore();
  }

  // ---------- 4: half is no good ----------
  const halfcoin = (x, y, s, r, d) => at2(x, y, () => { clip(() => { g.beginPath(); g.moveTo(0, -120); for (let i = 0; i <= 8; i++) g.lineTo(i % 2 ? 12 : -12, -100 + i * 25); g.lineTo(0, 120); g.lineTo(d * 140, 120); g.lineTo(d * 140, -120); g.closePath(); }, () => { circ(0, 10, 100, "#B86A14"); circ(0, 0, 100, C.yelS); circ(0, 0, 76, C.yel); text("RM", 0, 27, 72, "#B86A14"); }); }, { s, r });
  function half(t) {
    const sn = pr(t, HALF - 0.05, 0.2, E.back), no = pr(t, CANT - 0.02, 0.22, E.back), bk = pr(t, CANT + 0.05, 0.5, E.out); bgd("vio"); ground(GY - 14, "#2C1A78", "#8E75E0"); rect(520, 500, 640, GY - 500, "#C98242", 14); rect(520, 500, 640, 26, "#EFA65E", 10); rect(566, 556, 470, 300, C.ink, 20); rect(578, 568, 446, 276, "#5A3FB0", 14); clip(() => box(578, 568, 446, 276, 14), () => { glow(800, 700, 260, "#FFD36B", 0.4); robot(800, 996, 1.12, { t, look: [-0.8, 0.1], no: no > 0, lamp: no ? "#FF2D46" : C.yel, nob: true, head: no ? 0.13 * Math.sin((t - CANT) * 16) : 0 }); }); sign("LAND OFFICE", 800, 528, 50, C.navy, "#FFF"); rect(500, 846, 620, 40, "#7A3B12", 10); rect(500, 846, 620, 14, "#D98A4F", 7); rect(530, 886, 600, GY - 886, "#A9572A");
    bird("hornbill", 226 - 40 * bk, GY + 4, { t, s: 1.75, look: [0.9, -0.1], open: no ? 0.7 * (1 - bk * 0.4) : 0.25 + 0.2 * Math.sin(t * 10), shock: no * 0.8, w: no ? 0.6 : 1.7, rot: -0.12 * bk }); const cx = lerp(560, 430, bk), cy = 760 - 60 * Math.sin(bk * Math.PI); if (sn <= 0) { circ(cx, cy + 10, 100, "#B86A14"); circ(cx, cy, 100, C.yelS); circ(cx, cy, 76, C.yel); text("RM", cx, cy + 27, 72, "#B86A14"); } else { halfcoin(cx - 8, cy, 1 + 0.06 * hit(t, HALF, 0.3), -0.1 * sn - bk * 0.4, -1); if (t < HALF + 0.75) halfcoin(cx + 24 * sn, cy + 900 * Math.max(0, t - HALF - 0.12) ** 2 * 3, 1, 0.14 * sn, 1); } if (no > 0) cross(cx + 30, cy + 40, 1.5 * no);
    rect(-40, 1310, W + 80, 700, "#20105E"); rect(-40, 1310, W + 80, 14, "#573ABD"); [[1610, 5, 0.72], [1880, 4, 0.9]].forEach(([y, m, z], r) => { for (let i = 0; i < m; i++) bill4(120 + i * (r ? 280 : 210), y, z, { t: t + i * 0.4, look: [0.3, -0.9], m: 0.7, open: no * 0.6, arms: 0.4 + 0.3 * Math.sin(t * 7 + i) }); });
  }

  // ---------- 5: the land goes, and the house on it ----------
  function gone(t) {
    const cm = pr(t, w(5, 6) - 0.2, 0.4, E.out), lf = pr(t, TAKE - 0.05, 0.9, E.io), fly = pr(t, YOU - 0.35, 0.6, E.in), nil = pr(t, YOU + 0.15, 0.3, E.back); bgd("dusk"); cloud(180, 600, 0.7, "#C98BC0"); cloud(900, 680, 0.6, "#C98BC0"); rect(-40, GY - 14, W + 80, 1000, "#7A4319"); rect(-40, GY - 14, W + 80, 12, "#9A5A2B"); for (let i = 0; i < 12; i++) ell(rnd(i) * W, GY + 40 + rnd(i * 3) * 190, 14 + 12 * rnd(i * 5), 9, "rgba(20,8,4,.22)");
    const ox = 700, up = lf * 140 + fly * 1200, sg = 60 * lf; g.save(); g.translate(0, -up); const top = (x) => GY - 18 - sg * Math.pow(Math.abs((x - ox) / 330), 1.4) + sg * 0.35 + 5 * Math.sin(x * 0.03 + t * 6) * lf; const strip = (dy) => { for (let i = 0; i <= 22; i++) g.lineTo(ox - 330 + i * 30, top(ox - 330 + i * 30) + dy); }; if (lf > 0) { g.beginPath(); strip(70); for (let i = 11; i >= 0; i--) g.lineTo(ox - 330 + i * 60 - 20, top(ox - 330 + i * 60) + 96 + (i % 2) * 16); g.closePath(); fill("#5E3214"); } g.beginPath(); strip(-6); for (let i = 22; i >= 0; i--) g.lineTo(ox - 330 + i * 30, top(ox - 330 + i * 30) + 76); g.closePath(); fill("#8A4F24"); g.beginPath(); strip(-8); for (let i = 22; i >= 0; i--) g.lineTo(ox - 330 + i * 30, top(ox - 330 + i * 30) + 26); g.closePath(); fill("#4BC27A"); g.lineCap = "butt"; g.beginPath(); strip(-6); g.lineWidth = 9; g.strokeStyle = "#8BE8A5"; g.stroke();
    home(ox + 20, top(ox) - 2, 1.16, { t, look: [lf ? -0.8 : -0.3, 0.4], shock: lf, mood: lf ? -1 : 0, open: 0.6 * lf, r: 0.03 * Math.sin(t * 5) * lf, flat: true }); tree(ox - 250, top(ox - 250) - 2, 1.5); if (cm > 0) { const gy = lerp(-300, 0, cm); [[-1], [1]].forEach(([q]) => glove4(ox + q * 300, top(ox + q * 300) - 0 + gy + 16, 0.74)); } g.restore();
    const hx = 190; bird("hornbill", hx, GY + 4, { t, s: 1.6, look: [0.7, lf ? -0.9 : 0.2], shock: lf * 0.9, open: lf * 0.7 * (1 - nil), lid: nil * 0.3, w: lf && !nil ? 0.8 + 0.5 * Math.sin(t * 20) : 1.8 }); if (nil > 0) { at2(690, 850, () => { big("0", 0, 110, 340, C.cream); }, { s: nil, r: 0.03 * Math.sin(t * 4) }); if (t > NIL) at2(690 + 150 * Math.sin(t * 1.7), 700 - 40 * Math.sin(t * 3.4), () => { const f = Math.abs(Math.sin(t * 22)); [-1, 1].forEach((q) => ell(q * 24 * f, 0, 28 * f, 21, "#EFD9BD", q * 0.5)); ell(0, 2, 7, 18, "#8A6A4A"); }, { s: 1.3 }); }
    if (!cm) bill4(420, GY + 4, 0.9, { t, m: 1, look: [-0.8, -0.4], open: 0.4 + 0.3 * Math.sin(t * 9), arms: 0.8 }); scared(t, "#4A2410", { fn: (i, r) => ({ shock: lf * 0.9, mood: lf ? -1 : 0, open: lf * 0.4 }) });
  }

  // ---------- 6: condos too ----------
  function condo(t) {
    bgd("blue"); cloud(130, 600, 0.8, "#E4F3FF"); cloud(980, 640, 0.7, "#E4F3FF"); ground(GY - 14, "#2E9E66", "#7FE0A0"); const sm = pr(t, SAME - 0.1, 0.25, E.back); const sq = 0.02 * hit(t, SAME, 0.4); at2(540, GY + 4, () => { ell(0, 0, 400, 18, "rgba(20,10,60,.28)"); rect(-90, -566, 180, 60, "#EFD3AE", 12); rect(-356, -528, 712, 532, "#FFF1D6", 18); rect(268, -528, 88, 532, "#EFD3AE", 18); rect(-356, -528, 712, 26, "#FFFDF6", 14); at2(0, -418, () => face({ skin: "#EFD3AE", t, look: [0, t > OWNB ? 0.8 : 0], mood: sm ? -1 : t > OWNB ? 0 : 1, shock: t > OWNB ? 0.5 + 0.5 * sm : 0, open: sm * 0.6, blink: blink(t, 0.3) }), { s: 1.9 }); }, { sx: 1 + sq, sy: 1 - sq });
    [0, 1].forEach((r) => [0, 1, 2, 3, 4].forEach((c) => { const k = pr(t, OWNB - 0.05 + (r * 5 + c) * 0.1, 0.28, E.back), x = 540 + (c - 2) * 134, y = 850 + r * 184; rect(x - 55, y - 142, 110, 146, C.ink, 10); rect(x - 48, y - 135, 96, 139, k > 0 ? "#5A3FB0" : "#A9572A", 6); if (k <= 0) { circ(x + 30, y - 62, 6, C.yel); text(String((2 - r) * 10 + c + 1), x, y - 88, 34, "#FFD9A0"); } else { g.save(); g.beginPath(); g.rect(x - 66, y - 156, 132, 160); g.clip(); bill4(x, y + 2 + 150 * (1 - k), 0.44, { t: t + r + c, m: sm * 0.9, look: [0, 0.4], open: sm * 0.7, arms: 0.4 + 0.3 * Math.sin(t * 8 + c + r), nosh: true }); g.restore(); } rect(x - 62, y + 2, 124, 12, C.coral, 6); }));
    bird("goose", 112, GY + 6, { t, s: 1.35, look: [0.8, -0.6], shock: t > OWNB ? 0.7 : 0, open: t > OWNB ? 0.5 : 0, w: 1.6 }); bird("king", 985, GY + 6, { t, s: 1.6, f: -1, look: [0.8, -0.6], shock: t > OWNB ? 0.7 : 0, open: t > OWNB ? 0.5 : 0 });
    rect(-40, 1310, W + 80, 700, "#1C7A4C"); rect(-40, 1310, W + 80, 14, "#4BC27A"); [[1640, 0.9, 4], [1890, 1.1, 3]].forEach(([y, z, n], r) => { for (let i = 0; i < n; i++) flats(130 + i * (r ? 400 : 280), y, 180 * z, 260 * z, { k: (i + r) % 2 ? "mint" : "cream", t, look: [(540 - 130 - i * 280) / 500, -0.9], shock: sm, mood: sm ? -1 : 0.6, open: sm * 0.4, blink: blink(t, i + r) }); });
  }

  // ---------- 7: your name, before June ----------
  function tame(t) {
    const nm = pr(t, NAME - 0.04, 0.16, E.out), pd = pr(t, PAY - 0.1, 0.45, E.io), pf = t > BEF - 0.04, h = hit(t, BEF, 0.5); bgd("mint"); ground(GY - 14, "#12805F", "#74DDB5"); home(930, GY + 2, 1.0, { t, look: [-0.7, 0], mood: pf ? 1 : 0, open: pf ? 0.4 : 0, blink: blink(t, 0.4) }); bird("goose", 176, GY + 6, { t, s: 1.62, look: [0.8, 0], open: pf ? 0.6 : 0.2, w: pf ? 0.4 + 0.5 * Math.sin(t * 13) : 0.9, air: pf ? 20 * Math.abs(Math.sin(t * 9)) : 0 }); if (t < w(7, 4) + 0.2) key(300, 800 + 10 * Math.sin(t * 5), 1, -0.5);
    if (!pf) { bill4(560, GY + 4, 1.42, { t, m: 0.8 * (1 - pd * 0.4), look: [-0.7, 0], open: pd > 0.8 ? 0.6 : 0.15, arms: 0.6 }); at2(560, GY - 64, () => { rect(-150, -46, 300, 92, C.ink, 14); rect(-142, -38, 284, 76, "#FFF", 10); text(nm > 0.5 ? "YOUR NAME" : "OLD OWNER", 0, 17, 42, nm > 0.5 ? "#12805F" : "#8E93B8"); if (nm <= 0.5 && t > w(7, 8)) line([[-126, 4], [-126 + 252 * pr(t, w(7, 8), 0.3), 4]], "#D7263D", 11); }, { s: 1 + 0.16 * hit(t, NAME, 0.35), r: -0.03 }); if (nm > 0.5) tick(716, GY - 110, 0.85 * nm); if (pd > 0) coin(lerp(290, 560, pd), lerp(860, GY - 250, pd) - 130 * Math.sin(pd * Math.PI), 50 * (1 - 0.6 * pr(t, PAY + 0.3, 0.2)), Math.cos(t * 9)); }
    else { puff(t, BEF - 0.04, 560, GY - 210, 340, "#FFF6E3", 12); bill4(560, GY + 4, 0.9, { t, look: [-0.5, -0.2], lid: 0.55, arms: -0.2, sq: 0.03 * Math.sin(t * 14) }); stamp("PAID", 568, GY - 110, 56, "#12805F", pr(t, BEF + 0.05, 0.16, E.out), -0.14); [0, 1, 2].forEach((i) => { const q = mod(t * 0.8 + i / 3, 1); at2(540 + (i - 1) * 90, 700 - 110 * q, () => { circ(-12, 0, 16, C.coral); circ(12, 0, 16, C.coral); poly([[-27, 6], [27, 6], [0, 36]], C.coral); }, { a: Math.sin(q * Math.PI) }); }); }
    const cal = pr(t, w(7, 11) - 0.05, 0.3, E.back); if (cal > 0) page(800, 640, 0.82 * cal, 0.05 * Math.sin(t * 5), "BEFORE", "JUN", C.coral, { z: 78 }); scared(t, "#0E6A4F", { fn: (i, r) => ({ mood: pf ? 1 : 0.2, open: pf ? 0.4 : 0, air: pf ? 16 * Math.abs(Math.sin(t * 8 + i)) : 0 }) });
  }

  // ---------- words, order ----------
  const HEADS = [
    [0, EAT - 0.12, "THIS TINY BILL", 122, C.cream, { sub: "can eat your house", sc: C.yel, ss: 88, p: 0.2 }], [EAT - 0.1, w(2, 0) - 0.3, "CAN EAT", 134, C.yel, { sub: "your house", at: w(1, 5), sc: C.cream, ss: 92, p: HOUSE }],
    [w(2, 0) + 0.02, ONCE - 0.4, "LAND RENT", 128, C.cream, { sub: "Cukai tanah", at: CUKAI, ss: 88, p: RENT }], [ONCE - 0.05, EASY - 0.15, "ONCE A YEAR", 122, C.cream, { p: ONCE }], [EASY - 0.1, w(3, 0) - 0.3, "EASY TO FORGET", 108, C.yel],
    [w(3, 0) + 0.02, w(3, 3) - 0.06, "FROM JUNE", 126, C.cream, { p: JUNE }], [w(3, 3), w(3, 5) - 0.08, "YOU’RE LATE", 124, C.yel, { p: LATE }], [w(3, 5), w(3, 13) - 0.08, "THE LAND OFFICE", 104, C.cream, { sub: "sends a notice", at: SEND, ss: 82, p: NOTICE }], [w(3, 13), w(4, 0) - 0.3, "PAY IT ALL", 124, C.cream, { sub: "in three months", at: w(3, 16), ss: 84 }],
    [w(4, 0) + 0.02, w(4, 4) - 0.08, "WANT TO PAY HALF?", 100, C.cream, { p: HALF }], [w(4, 4), w(5, 0) - 0.3, "THEY CAN’T", 118, C.yel, { sub: "take half", at: w(4, 6), sc: C.cream, ss: 90, p: CANT }],
    [w(5, 0) + 0.02, w(5, 6) - 0.08, "STILL DON’T PAY?", 108, C.cream], [w(5, 6), w(5, 12) - 0.06, "THE STATE CAN", 108, C.cream, { sub: "take the land", at: TAKE, ss: 88 }], [w(5, 12), YOU - 0.08, "AND THE HOUSE", 108, C.cream, { sub: "on it", at: w(5, 15), ss: 92, p: HSE }], [YOU, w(6, 0) - 0.3, "YOU GET", 116, C.cream, { sub: "nothing", at: NIL, ss: 104, p: NIL }],
    [w(6, 0) + 0.02, w(6, 4) - 0.08, "LIVE IN A CONDO?", 106, C.cream], [w(6, 4), SAME - 0.1, "IN SOME STATES", 106, C.cream, { sub: "you get your own bill", at: OWNB, ss: 74 }], [SAME, w(7, 0) - 0.3, "SAME RULE", 126, C.yel, { p: SAME }],
    [w(7, 0) + 0.02, w(7, 4) - 0.08, "JUST BOUGHT?", 114, C.cream], [w(7, 4), w(7, 11) - 0.08, "CHECK THE BILL", 108, C.cream, { sub: "has your name", at: w(7, 8), ss: 84, p: NAME }], [w(7, 11), FOL - 0.3, "PAY IT", 128, C.yel, { sub: "before June", at: w(7, 14), sc: C.cream, ss: 92, p: BEF }],
  ];
  const NOTES = [
    [w(2, 2), w(3, 0) - 0.35, ["Due on 1 January every year.", "National Land Code, Section 94."]],
    [w(3, 5), w(4, 0) - 0.35, ["Form 6A. Sections 94 and 97."]],
    [w(4, 4), w(5, 0) - 0.35, ["Not a sen less than the notice says.", "Section 100."]],
    [w(5, 6), w(6, 0) - 0.35, ["No compensation. You can ask for it back,", "with a penalty. Sections 100, 131, 133."]],
    [w(6, 4), w(7, 0) - 0.35, ["Parcel rent, cukai petak.", "Strata Titles Act, Sections 23C to 23H."]],
    [w(7, 4), FOL - 0.35, ["Peninsular Malaysia. Not legal advice."]],
  ];
  film(hook, [[w(2, 0), yearly], [w(3, 0), june], [w(4, 0), half], [w(5, 0), gone], [w(6, 0), condo, 0, 1], [w(7, 0), tame], [FOL, (q) => hook(q - F), 0, -1, 0.5]]);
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
