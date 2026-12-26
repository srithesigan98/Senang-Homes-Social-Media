// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best.
// A train looks in through the wall -> the state lifts the plot -> house against coins, then a lorry -> the hearing, and a ceiling on what you ask -> a kitchen that counts for nothing -> no extra for love -> six weeks -> loops.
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
  const NEEDS = w(1, 2), LIVING = w(1, 4), ROOM = w(1, 5), CANT = w(1, 6), TAKE1 = w(1, 9), YES = w(2, 0), PUBLIC = w(2, 8), STATE = w(2, 10), TAKE2 = w(2, 12), EVEN = w(2, 14), SAYNO = w(2, 18);
  const PAY = w(3, 4), MARKET = w(3, 7), PRICE = w(3, 8), COST = w(3, 11), MOVE = w(3, 13), HEAR = w(4, 3), SAY = w(4, 5), WORTH = w(4, 10), ASK = w(4, 12), LITTLE = w(4, 15), MOST = w(4, 19), GET = w(4, 21);
  const BUILD = w(5, 2), KITCH = w(5, 5), AFTER = w(5, 7), NOTI = w(5, 10), WONT = w(5, 13), COUNT = w(5, 14), LOVE = w(6, 3), LAW = w(6, 6), NO6 = w(6, 9), LIKE = w(7, 1), OBJ = w(7, 6), CLK = w(7, 9), TICK = w(7, 11), SIX = w(7, 16), WEEKS = w(7, 17);

  // ---------- a train with a face, and the rest of the line ----------
  function glove(x, y, s, o = {}, inner) { const p = o.pinch ?? 1; at2(x, y, () => { // comes from above, holds things
      rect(-86, -1500, 172, 1290, C.ink); rect(-78, -1500, 156, 1290, "#2B2F73"); rect(30, -1500, 48, 1290, "#1E2157"); [-300, -400, -500].forEach((q) => circ(-40, q, 13, C.yel)); rect(-100, -236, 200, 62, C.ink, 18); rect(-92, -230, 184, 48, C.yel, 14); text(o.tag || "THE STATE", 0, -194, 34, C.ink);
      const fg = (a, b, l, wd) => at2(a, -110, () => { rect(-wd / 2 - 6, -10, wd + 12, l + 14, C.ink, wd / 2 + 6); rect(-wd / 2, -4, wd, l + 2, "#FFFDF6", wd / 2); }, { r: b }); fg(74, -0.55 + 0.75 * p, 118, 46); rect(-98, -186, 196, 118, C.ink, 48); rect(-90, -180, 180, 106, "#FFFDF6", 42); rect(20, -180, 70, 106, "#E0DAF2", 36);
      if (inner) inner(); [[-70, 0.62], [-26, 0.28]].forEach(([a, b], i) => fg(a, b * (1 - p) - 0.14 * p + i * 0.02, 128, 44));
    }, { s, r: o.r || 0 }); }
  const gavel = (x, y, s, r) => at2(x, y, () => { rect(-9, -10, 18, 170, "#8A4F24", 8); rect(-70, -62, 140, 76, "#A9572A", 14); rect(-70, -62, 140, 18, "#D98A4F", 9); rect(-82, -68, 22, 88, "#7A3B12", 8); rect(60, -68, 22, 88, "#7A3B12", 8); }, { s, r });
  function owl(x, y, s, o = {}) { const t = o.t || 0, br = Math.sin(t * 2.4) * 0.012; at2(x, y, () => {
      const bd = () => { g.beginPath(); g.moveTo(-92, 0); g.bezierCurveTo(-110, -120, -86, -230, 0, -232); g.bezierCurveTo(86, -230, 110, -120, 92, 0); g.closePath(); }; bd(); fill("#2B2F73"); clip(bd, () => { rect(40, -240, 90, 260, "#1E2157"); ell(0, -196, 104, 78, "#C98242"); ell(52, -190, 60, 76, "#AE6A2E"); poly([[-36, -128], [36, -128], [16, -52], [0, -40], [-16, -52]], "#FFFDF6"); line([[0, -120], [0, -56]], "#CFC9EE", 5); });
      poly([[-84, -214], [-92, -274], [-44, -232]], "#C98242"); poly([[84, -214], [92, -274], [44, -232]], "#AE6A2E"); [-1, 1].forEach((q) => circ(q * 38, -186, 42, "#FFE3B8")); const b = { look: [0, 0.2], shock: 0, lid: 0.12, blink: blink(t, 0.5), ...o }; [-1, 1].forEach((q) => { eye(q * 38, -186, 25, b, "#C98242"); g.beginPath(); g.arc(q * 38, -186, 33, 0, TAU); g.lineWidth = 6; g.strokeStyle = C.yel; g.stroke(); }); line([[-6, -190], [6, -190]], C.yel, 6); poly([[-13, -168], [13, -168], [0, -142 + 8 * (o.open || 0)]], C.bill);
      const a = o.g ?? 0; at2(98, -92, () => { ell(24, 0, 46, 20, "#1E2157", -0.3); gavel(62, -46, 0.62, 0); }, { r: -0.75 * a + 0.35 }); at2(-98, -84, () => ell(0, 16, 20, 48, "#2B2F73", 0.3));
    }, { sx: s * (1 + br * 0.7), sy: s * (1 - br), r: o.r || 0 }); }
  function clock(x, y, s, o = {}) { const t = o.t || 0, run = o.run || 0, ph = t * 15; at2(x, y - 14 * run * Math.abs(Math.sin(ph)), () => {
      [-1, 1].forEach((q) => { const a = run ? Math.sin(ph + (q > 0 ? Math.PI : 0)) : 0, up = run ? Math.max(0, Math.cos(ph + (q > 0 ? Math.PI : 0))) : 0, fx = q * 46 * (1 - run) + a * 92, fy = -14 - 46 * up; line([[q * 40, -120], [q * 40 * (1 - run) + a * 44 + 26 * up, -70 - 20 * up], [fx, fy]], C.ink, 24); ell(fx + 18, fy + 2, 40, 17, "#8E2340"); }); const sh = 0.05 * Math.sin(t * 40) * (o.ring || 0);
      at2(0, -270, () => { [-1, 1].forEach((q) => { at2(q * 88, -138, () => { g.beginPath(); g.arc(0, 14, 50, Math.PI, 0); g.closePath(); fill(C.yelS); circ(0, -40, 9, C.ink); }, { r: q * 0.5 }); }); line([[-20, -186], [20 + 26 * Math.sin(t * 46) * (o.ring || 0), -186]], C.ink, 16); circ(0, 6, 170, C.ink); circ(0, 0, 162, C.coral); circ(0, 0, 134, "#FFF6E3"); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line([[Math.sin(a) * 108, -Math.cos(a) * 108], [Math.sin(a) * 124, -Math.cos(a) * 124]], i % 3 ? "#CFC9EE" : C.ink, i % 3 ? 6 : 10); }
        const a = o.hand ?? t * 2; at2(0, 6, () => { rect(-6, -96, 12, 96, "#8E2340", 6); poly([[-15, -90], [15, -90], [0, -118]], "#8E2340"); }, { r: a }); at2(0, 6, () => rect(-7, -62, 14, 62, C.ink, 7), { r: a / 12 + 2 }); circ(0, 6, 13, C.ink);
        const l = o.look || [0, 0], m = o.mad ?? 0; [-1, 1].forEach((q) => { circ(q * 44, -26, 33, C.ink); circ(q * 44, -26, 27, "#FFF"); circ(q * 44 + l[0] * 11, -26 + l[1] * 11, 12, C.ink); if (m > 0) poly([[q * 82, -78], [q * 82, -44 - 8 * m], [q * 10, -26 - 4 * (1 - m) * 6], [q * 10, -78]], C.coral); }); if (m > 0) [-1, 1].forEach((q) => line([[q * 80, -48 - 8 * m], [q * 12, -28 - 20 * (1 - m)]], C.ink, 11));
        const op = o.open || 0; if (op > 0.05) { g.beginPath(); g.moveTo(-44, 36); g.lineTo(44, 36); g.quadraticCurveTo(38, 42 + 60 * op, 0, 42 + 60 * op); g.quadraticCurveTo(-38, 42 + 60 * op, -44, 36); fill(C.ink); if (m && op > 0.3) rect(-34, 36, 68, 12, "#FFF", 4); } else { g.beginPath(); g.arc(0, 26, 28, 0.15 * Math.PI, 0.85 * Math.PI); g.lineWidth = 9; g.strokeStyle = C.ink; g.stroke(); }
      }, { r: sh + (o.lean || 0) });
      if (o.arms) [-1, 1].forEach((q) => { const h = o.arms * 60 * Math.sin(t * 15 + q); line([[q * 158, -262], [q * 216 + 30, -270 - 40 + h]], C.ink, 22); circ(q * 216 + 34, -312 + h, 24, "#FFF6E3"); });
    }, { sx: s * (o.f || 1), sy: s, r: o.r || 0 }); }
  const sofa = (x, y, s, c = C.coral, cs = C.coralS) => at2(x, y, () => { ell(0, 4, 190, 14, "rgba(20,10,60,.25)"); [-130, 130].forEach((q) => rect(q - 10, -26, 20, 28, "#7A3B12", 5)); rect(-150, -170, 300, 120, cs, 34); rect(-138, -164, 134, 90, c, 26); rect(4, -164, 134, 90, c, 26); rect(-140, -86, 280, 66, c, 18); rect(-140, -40, 280, 22, cs, 10); [-1, 1].forEach((q) => rect(q * 158 - 32, -122, 64, 106, c, 28)); }, { s });
  const lampf = (x, y, s, on = 1) => at2(x, y, () => { ell(0, 2, 52, 9, "rgba(20,10,60,.25)"); if (on) glow(0, -300, 190, "#FFE08A", 0.55); rect(-6, -270, 12, 266, "#8A4F24", 5); rect(-44, -14, 88, 16, "#7A3B12", 8); poly([[-40, -350], [40, -350], [74, -250], [-74, -250]], C.yel); poly([[14, -350], [40, -350], [74, -250], [30, -250]], C.yelS); }, { s });
  const pan = (x, y, s, t) => at2(x, y, () => { [0, 1, 2].forEach((i) => { const q = mod(t * 0.7 + i / 3, 1); circ(-40 + i * 40 + 12 * Math.sin(t * 3 + i), -120 - 130 * q, 26 + 22 * q, "rgba(255,255,255," + 0.45 * Math.sin(q * Math.PI) + ")"); }); [-1, 1].forEach((q) => rect(q * 118 - 22, -84, 44, 20, C.ink, 9)); rect(-108, -110, 216, 116, C.ink, 22); rect(-98, -100, 196, 98, C.coral, 18); rect(-98, -100, 46, 98, C.coralL, 18); ell(0, -102, 108, 22, C.ink); ell(0, -104, 94, 15, "#FFC48F"); [-40, 0, 40].forEach((q, i) => circ(q, -106 + 3 * Math.sin(t * 8 + i), 9, i % 2 ? "#6BD98F" : C.yel)); }, { s });
  const eyes2 = (x, y, s, t, o = {}) => at2(x, y, () => { const lk = o.look || [0, 0], sk = o.shock || 0, bl = blink(t, o.b || 0); [-46, 46].forEach((q) => { ell(q, 0, 31 + 4 * sk, 35 + 6 * sk, "#FFF"); circ(q + lk[0] * 12, lk[1] * 12, 17 - 3 * sk, C.ink); circ(q + lk[0] * 12 + 5, lk[1] * 12 - 6, 5.5, "#FFF"); if (!sk && bl > 0) clip(() => { g.beginPath(); g.ellipse(q, 0, 32, 36, 0, 0, TAU); }, () => rect(q - 40, -40, 80, 80 * bl, o.lid || "#178268")); if (o.sad) line([[q - 30, -46 + (q < 0 ? 16 : 0)], [q + 30, -46 + (q > 0 ? 16 : 0)]], C.ink, 9); }); }, { s });
  function nose(x, y, s, o = {}) { const t = o.t || 0, m = o.mood === undefined ? 1 : o.mood, br = 0.01 * Math.sin(t * 5); at2(x, y - 5 * Math.abs(Math.sin(t * 9)) * (o.run === undefined ? 1 : o.run), () => { // the front of the train, looking at you
      rect(-196, -420, 392, 420, C.ink, 96); rect(-184, -408, 368, 398, "#22B08C", 86); rect(-184, -120, 368, 110, "#FFFDF6", 40); rect(-184, -150, 368, 40, "#FFFDF6"); rect(-184, -160, 368, 18, C.yel); rect(-150, -372, 300, 150, C.ink, 48); rect(-142, -364, 284, 134, "#BFEFFF", 42); clip(() => box(-142, -364, 284, 134, 42), () => { poly([[-60, -364], [10, -364], [-80, -230], [-150, -230]], "rgba(255,255,255,.5)"); });
      eyes2(0, -292, 1.06, t, { look: o.look, shock: o.shock, b: 0.3 }); if (o.open) ell(0, -178, 34, 10 + 26 * o.open, "#7A1E36"); else { g.beginPath(); m > 0 ? g.arc(0, -196, 36, 0.25, Math.PI - 0.25) : g.arc(0, -152, 30, Math.PI + 0.35, -0.35); g.lineWidth = 11; g.lineCap = "round"; g.strokeStyle = C.ink; g.stroke(); } [-104, 104].forEach((q) => { ell(q, -190, 24, 14, "rgba(255,110,120,.5)"); circ(q * 1.2, -74, 23, C.ink); circ(q * 1.2, -74, 17, C.yel); }); rect(-60, -88, 120, 34, C.ink, 10); text(o.sign || "HELLO", 0, -61, 30, C.yel); rect(-150, -16, 300, 26, "#3A3F70", 10);
    }, { sx: s * (1 + br), sy: s * (1 - br), r: o.r || 0 }); }
  function carriage(x, y, s, t, i, o = {}) { at2(x, y - 3 * Math.abs(Math.sin(t * 9 + i)), () => { const c = ["#22B08C", "#D93A55", "#1F78D1"][o.c || 0], d = ["#178268", "#A82644", "#0D5FB8"][o.c || 0]; rect(-216, -214, 432, 196, C.ink, 34); rect(-208, -206, 416, 180, c, 28); rect(-208, -70, 416, 44, "#FFFDF6", 14); rect(-208, -84, 416, 18, C.yel); rect(-208, -206, 416, 18, d, 14); rect(-240, -60, 30, 20, C.ink, 6);
      [-138, 0, 138].forEach((q, j) => { rect(q - 56, -178, 112, 86, C.ink, 18); clip(() => box(q - 49, -171, 98, 72, 13), () => { rect(q - 49, -171, 98, 72, "#BFEFFF"); bird(["goose", "hornbill", "king"][(i + j) % 3], q - 4, -44, { t: t + i * 2 + j, s: 0.62, f: o.f || 1, legs: false, look: [0.5, o.shock ? -0.8 : -0.2], shock: o.shock || 0, open: o.shock ? 0.7 : 0 }); }); }); [-140, -92, 92, 140].forEach((q) => { circ(q, -16, 25, C.ink); circ(q, -16, 11, "#C5C9E6"); }); }, { s }); }
  const line2 = (t, c, l, o = {}) => { rect(-40, 1310, W + 80, 700, c); rect(-40, 1310, W + 80, 14, l); [[1594, 1.12, 1, 0], [1866, 1.3, -1, 1]].forEach(([y, z, d, k]) => { rect(-40, y + 4, W + 80, 14, "#C5C9E6"); for (let i = 0; i < 14; i++) rect(i * 90 - 30, y + 18, 40, 14, "#7A3B12", 4); const P0 = 462 * z; for (let i = 0; i < 4; i++) carriage(mod(i * P0 + d * t * (o.sp || 150), 4 * P0) - P0 * 0.9, y, z, t + 40, i, { c: k === 0 ? 0 : 2, f: d, shock: o.shock }); }); };
  const rails = (y) => { rect(-40, y, W + 80, 14, "#C5C9E6"); for (let i = 0; i < 14; i++) rect(i * 90 - 30, y + 14, 44, 16, "#7A3B12", 4); };
  const heart = (x, y, s, c = C.coral, r = 0) => at2(x, y, () => { g.beginPath(); g.moveTo(0, 34); g.bezierCurveTo(-62, -8, -34, -52, 0, -20); g.bezierCurveTo(34, -52, 62, -8, 0, 34); g.closePath(); fill(c); }, { s, r });
  const stack = (x, y, n, s = 1) => { for (let i = 0; i < n; i++) at2(x + 5 * Math.sin(i * 2.4), y - i * 25 * s, () => { ell(0, 8, 74, 25, "#B87E14"); ell(0, 0, 74, 25, C.yel); ell(0, 0, 50, 15, C.yelS); }, { s }); };
  const plot = (x, y, s, t, o = {}) => at2(x, y, () => { // one lifted piece of land with the house still on it
      poly([[-250, 0], [250, 0], [190, 96], [96, 74], [20, 128], [-80, 82], [-180, 104]], "#7A4319"); [[-150, 50], [40, 70], [150, 40]].forEach(([a, b]) => ell(a, b, 20, 11, "#9A5A2B")); rect(-256, -22, 512, 40, "#2DB286", 18); rect(-256, -22, 512, 14, "#7FE0A0", 8); home(-40, -14, 0.98, { t, look: [0.5, -0.4], shock: o.shock, mood: -0.6, blink: blink(t, 0.4), roof: "#7B5BD6", roofS: "#5A3FB0" }); bird("goose", 196, -14, { t, s: 0.92, f: -1, look: [0.4, -0.6], shock: o.shock, open: o.no ? 0.8 : 0.3, w: o.no ? 1.7 : 0.1 }); if (o.no) sign("NO!", 196, -262, 64, "#FFF", "#D7263D", { s: o.no, r: 0.12 * Math.sin(t * 9), post: 60 }); }, { s, r: o.r || 0 });

  // ---------- 1: a train in the living room ----------
  function hook(t) {
    const T = t + 31, k = pr(t, NEEDS - 0.12, 0.26, E.back), q = pr(t, CANT - 0.05, 0.3), sh = hit(t, NEEDS, 0.5); g.save(); g.translate(Math.sin(t * 70) * 16 * sh, Math.cos(t * 61) * 10 * sh); bgd("teal"); for (let i = 0; i < 9; i++) rect(-30 + i * 130, 480, 58, 580, "rgba(255,255,255,.12)"); rect(-40, GY - 62, W + 80, 30, "#FFF6E3"); ground(GY - 34, "#C98242", "#F0B36B"); for (let i = 0; i < 5; i++) rect(-40, GY - 4 + i * 58, W + 80, 5, "rgba(120,60,20,.25)");
    rect(424, 540, 150, 116, "#8A4F24", 8); rect(434, 550, 130, 96, "#BFEFFF"); at2(499, 646, () => bird("goose", 0, 0, { t: T, s: 0.44, legs: false, look: [0.6, 0] }), { r: 0.14 * Math.sin(t * 22) * hit(t, NEEDS, 0.8) }); if (k > 0) { poly([[640, 520], [760, 560], [860, 500], [1000, 560], [1120, 520], [1120, GY - 20], [600, GY - 20], [650, 900], [584, 800], [650, 680]], "#0E4F63"); poly([[664, 552], [764, 590], [860, 536], [1000, 594], [1120, 552], [1120, GY - 20], [636, GY - 20], [686, 900], [622, 800], [684, 690]], "#8FD8FF"); }
    if (k > 0) nose(lerp(1420, 852, k), GY + 10, 1.16, { t: T, look: [-0.8, q ? -0.1 : 0.2], open: t < CANT ? 0 : 0.2 + 0.4 * Math.abs(Math.sin(t * 9)), mood: 1, run: 0.4 }); bits(t, NEEDS, 720, 760, 20, { v: 900, sz: 24, cs: ["#FFF6E3", "#FFB35C", "#3FCBBE"] }); if (sh > 0) puff(t, NEEDS, 700, GY - 20, 220, "#FFF6E3");
    sofa(268, GY + 8, 1.3, "#FF9166", "#E8735A"); const j = k > 0 ? 24 * Math.abs(Math.sin(t * 11)) * (t < CANT ? 1 : 0.4) : 0; bird("goose", 292, GY - 78 - j, { t: T, s: 1.62, look: [0.9, 0], legs: false, shock: k > 0 ? 1 : 0, open: k > 0 ? 0.8 : 0, w: k > 0 ? 0.8 + 0.5 * Math.sin(t * 20) : -0.3 }); const cx = 424 + (k > 0 ? 300 * clamp((t - NEEDS) / 0.9) : 0), cy = 818 - (k > 0 ? 700 * clamp((t - NEEDS) / 0.9) * (1 - 1.25 * clamp((t - NEEDS) / 0.9)) : 0); if (t < NEEDS + 0.9) at2(cx - (k > 0 ? 500 * clamp((t - NEEDS) / 0.9) : 0), cy, () => { rect(-30, -34, 60, 50, "#FFFDF6", 10); g.beginPath(); g.arc(32, -8, 13, -1.4, 1.4); g.lineWidth = 8; g.strokeStyle = "#FFFDF6"; g.stroke(); ell(0, -34, 28, 7, "#A9572A"); }, { r: k > 0 ? (t - NEEDS) * 9 : 0 });
    line2(t, "#0F6B6A", "#5FDDCB", { shock: k > 0 ? 1 : 0 }); g.restore();
  }

  // ---------- 2: yes, they can ----------
  function yes(t) {
    const dn = pr(t, YES + 0.35, STATE - YES - 0.3, E.io), up = pr(t, STATE + 0.05, TAKE2 - STATE + 0.3, E.io), no = pr(t, EVEN - 0.05, 0.25, E.back), py = lerp(GY - 28, GY - 160, up); bgd("sun"); cloud(130, 610, 0.6, "#FFF0C2"); cloud(980, 570, 0.7, "#FFF0C2"); const tr = pr(t, TAKE2, 0.5, E.out); home(66, GY - 10, 0.66, { t, look: [0.9, 0], mood: 0.8, blink: blink(t, 1) }); home(1014, GY - 10, 0.66, { t, look: [-0.9, 0], mood: 0.8, blink: blink(t, 1.6), roof: "#22B08C", roofS: "#178268" });
    ground(GY - 14, "#5FAF3E", "#B8EE7A"); if (up > 0) { poly([[290, GY - 20], [790, GY - 20], [730, GY + 78], [350, GY + 78]], "#7A4319"); poly([[330, GY - 16], [750, GY - 16], [706, GY + 56], [380, GY + 56]], "#5F3112"); } rails(GY + 92);
    plot(540, py, 0.94, t, { shock: dn > 0.6 ? 1 : 0, no: no || 0, r: up > 0 ? 0.035 * Math.sin(t * 5) : 0 }); if (dn > 0) { at2(lerp(-260, 466, dn), py - 146, () => glove(0, -170, 0.74, { pinch: dn > 0.85 ? 1 : 0 }), { r: -1.22 }); } if (tr > 0) nose(lerp(-420, 150, tr), GY + 104, 0.5, { t, look: [0.9, -0.5], mood: 1 }); line2(t, "#D97B12", "#FFBA3F", { shock: no ? 1 : 0 });
  }

  // ---------- 3: but they have to pay ----------
  function pay(t) {
    const c = clamp((t - PAY + 0.3) / (PRICE - PAY + 0.2)), n = Math.round(c * 9), tilt = lerp(0.2, 0, E.io(clamp((t - PAY) / (PRICE - PAY)))) + 0.02 * Math.sin(t * 5) * (1 - c), ok = pr(t, PRICE - 0.05, 0.2, E.back); bgd("mint"); ground(GY - 14, "#0E8A5F", "#7FE8BE"); rect(526, 570, 28, GY - 570, "#8A4F24", 8); poly([[440, GY - 8], [640, GY - 8], [590, GY - 54], [490, GY - 54]], "#7A3B12"); circ(540, 570, 30, C.ink); circ(540, 570, 21, C.yel);
    const L = [540 - 330 * Math.cos(tilt), 580 + 330 * Math.sin(tilt)], R = [540 + 330 * Math.cos(tilt), 580 - 330 * Math.sin(tilt)]; line([L, R], C.ink, 24); line([L, R], C.yel, 12); [[L, 0], [R, 1]].forEach(([p, i]) => { [-120, 120].forEach((q) => line([p, [p[0] + q, p[1] + 330]], "#FFF6E3", 6)); if (!i) home(p[0], p[1] + 330, 0.72, { t, look: [0.9, 0], mood: ok ? 1.2 : 0.4, blink: blink(t, 0.4), roof: "#7B5BD6", roofS: "#5A3FB0" }); else { stack(p[0] - 62, p[1] + 316, Math.min(5, n), 0.86); stack(p[0] + 62, p[1] + 316, Math.max(0, n - 5) + (n > 4 ? 1 : 0), 0.86); } g.beginPath(); g.ellipse(p[0], p[1] + 330, 150, 44, 0, 0, Math.PI); fill(C.ink); g.beginPath(); g.ellipse(p[0], p[1] + 332, 138, 34, 0, 0, Math.PI); fill("#C5C9E6"); });
    if (ok > 0) tick(540, 706, 1.7 * ok); line2(t, "#0E6A4F", "#4AC99B");
  }
  function move(t) {
    const x = keys(t, [[COST - 0.4, 700], [MOVE, 560, 0.6], [w(4, 0), 470, 1]], E.out), bb = 5 * Math.sin(t * 24); bgd("blue"); cloud(mod(300 - t * 90, 1400) - 160, 560, 0.8, "#E4F3FF"); cloud(mod(1000 - t * 90, 1400) - 160, 620, 0.6, "#E4F3FF"); ground(GY - 14, "#4A4E78", "#8E93B8"); for (let i = 0; i < 8; i++) rect(mod(i * 180 - t * 420, 1440) - 180, GY + 46, 96, 12, "#FFE27A", 5);
    at2(x, GY + 14 + bb, () => { ell(0, 8, 440, 18, "rgba(20,10,60,.35)"); at2(-250, -196, () => sofa(0, 0, 0.86), { r: -0.05 }); at2(-60, -196, () => lampf(0, 0, 0.62), { r: 0.1 + 0.04 * Math.sin(t * 9) }); at2(-330, -330, () => { rect(-44, -60, 88, 66, "#D98A4F", 6); rect(-8, -60, 16, 66, "#FFE0A3"); }, { r: -0.08 }); bird("goose", -216, -270, { t, s: 0.96, look: [0.8, 0], legs: false, open: 0.4, w: 1.2 + 0.3 * Math.sin(t * 14) }); rect(-420, -206, 520, 140, C.ink, 14); rect(-411, -197, 502, 122, "#22B08C", 10); text("MOVING", -160, -114, 74, C.cream); rect(116, -300, 246, 238, C.coral, 28); rect(312, -300, 50, 238, C.coralS, 20); rect(152, -274, 150, 116, C.ink, 14); clip(() => box(160, -266, 134, 100, 10), () => { rect(150, -270, 150, 110, "#8FD8FF"); bird("hornbill", 214, -92, { t, s: 0.7, look: [0.8, 0], legs: false }); }); rect(346, -120, 32, 38, C.yelL, 8); [-310, -200, 40, 262].forEach((q) => { circ(q, -34, 50, C.ink); circ(q, -34, 24, "#C5C9E6"); at2(q, -34, () => rect(-22, -5, 44, 10, "#8E93B8"), { r: t * 12 }); }); });
    const p = pr(t, COST - 0.05, 0.25, E.back); if (p > 0) { sign("PAID", 890, 600, 76, "#22B08C", "#FFF", { s: p, r: 0.06 + 0.03 * Math.sin(t * 5) }); [0, 1, 2].forEach((i) => coin(810 + i * 84, 690 + 12 * Math.sin(t * 5 + i), 36, Math.cos(t * 5 + i))); } line2(t, "#0B4A92", "#3590E3");
  }

  // ---------- 4: the hearing ----------
  const bench = (label) => { rect(560, GY - 254, 560, 240, "#7A3B12", 10); rect(540, GY - 280, 600, 40, "#A9572A", 10); rect(600, GY - 206, 460, 160, "#93481F", 8); sign(label, 830, GY - 126, 56, C.cream, C.ink); };
  function hearing(t) {
    const p = pr(t, SAY - 0.08, 0.28, E.back), b = hit(t, HEAR, 0.4); bgd("dusk"); for (let i = 0; i < 6; i++) rect(-10 + i * 200, 470, 70, 600, "rgba(255,255,255,.06)"); ground(GY - 14, "#4A2C76", "#8D4A9C"); owl(800, GY - 262, 1.02, { t, look: [-0.8, 0.2], open: t < SAY ? 0.4 * Math.abs(Math.sin(t * 9)) : 0, g: 1 - b }); bench("HEARING"); bird("goose", 176, GY + 8, { t, s: 1.8, look: [0.9, -0.2], open: p ? 0.3 + 0.4 * Math.abs(Math.sin(t * 9)) : 0, w: p ? 0.9 + 0.2 * Math.sin(t * 9) : -0.4 }); if (p > 0) at2(486, 584, () => { bubble(0, 0, 320, 200, -150, 160); home(-62, 66, 0.42, { t, flat: true, look: [0.5, 0] }); coin(94, 8, 50, Math.cos(t * 4)); }, { s: p }); line2(t, "#3A1C63", "#8D4A9C");
  }
  function ceiling(t) {
    const cl = pr(t, LITTLE - 0.1, 0.22, E.out), n = pr(t, ASK - 0.05, 0.3, E.back), cy = lerp(300, 716, cl); bgd("red"); ground(GY - 14, "#7A1231", "#CC3057"); if (cl > 0) { rect(-40, cy - 230, W + 80, 230, "rgba(60,8,30,.55)"); }
    for (let i = 0; i < 9; i++) { const x = 90 + i * 112, q = mod(t * 0.9 + i * 0.37, 1), top = cl > 0 ? cy - 44 : 560, y = cl > 0 ? top - 150 * Math.abs(Math.sin(q * Math.PI)) : lerp(520, 660, q); if (t < LITTLE || cl > 0) coin(x, Math.min(y, top), 38, Math.cos(t * 6 + i)); } if (cl > 0) { rect(-40, cy - 6, W + 80, 74, C.ink); rect(-40, cy + 2, W + 80, 58, C.yel); for (let i = 0; i < 16; i++) poly([[i * 84 - 60, cy + 60], [i * 84 - 30, cy + 2], [i * 84 - 4, cy + 2], [i * 84 - 34, cy + 60]], C.ink); sign("YOUR ASK", 540, cy + 31, 54, C.cream, C.ink); }
    if (n > 0) { bird("goose", 300, GY + 8, { t, s: 1.3, look: [0.9, cl ? -0.8 : 0], open: cl ? 0.8 : 0.3, shock: cl, w: 0.4 + 0.3 * Math.sin(t * 10), sq: 0.18 * hit(t, LITTLE, 0.4) }); stack(620, GY - 14, 3, 1.0); at2(620, GY - 160, () => tag("THIS MUCH", 0, 0, 40, C.cream, C.ink), { s: n }); if (t > MOST - 0.1) ring(t, MOST, 620, GY - 60, 190, C.yel, 0.5); } line2(t, "#5A0D26", "#CC3057", { shock: cl });
  }

  // ---------- 5: the new kitchen ----------
  function kitchen(t) {
    const nt = pr(t, NOTI - 0.12, 0.2, E.out), ct = pr(t, WONT - 0.05, 0.25, E.back), hm = nt ? 0 : Math.abs(Math.sin(t * 9)); bgd("warm"); for (let y = 0; y < 9; y++) for (let x = 0; x < 10; x++) if ((x + y) % 2) rect(x * 112 - 20, 480 + y * 62, 112, 62, "rgba(255,255,255,.12)"); [[40, 230], [806, 230]].forEach(([x, q], i) => at2(x + q / 2, 516, () => { rect(-q / 2, 0, q, 150, C.ink, 12); rect(-q / 2 + 9, 9, q - 18, 132, "#FFF6E3", 8); rect(-4, 9, 8, 132, "#E3C9A0"); [-20, 20].forEach((a) => circ(a, 76, 7, C.yel)); }, { r: i && !nt ? 0.06 + 0.03 * Math.sin(t * 18) : 0 })); rect(-40, 896, W + 80, 170, "#1F78D1"); rect(-40, 876, W + 80, 34, "#FFF6E3"); [0, 1, 2, 3].forEach((i) => { rect(30 + i * 262, 930, 232, 120, "#0D5FB8", 8); rect(116 + i * 262, 950, 60, 10, C.yel, 5); }); ground(GY + 14, "#C9543C", "#FFB08A"); pan(540, 878, 1.0, t); [[0, 0], [1, 1.3], [2, 2.2]].forEach(([i, p]) => { const q = 0.5 + 0.5 * Math.sin(t * 6 + p * 2), a = [[96, 720], [1000, 716], [700, 800]][i]; if (!ct) at2(a[0], a[1], () => { [0, 1].forEach((r) => { g.save(); g.rotate(r * Math.PI / 2); poly([[-30, 0], [0, -7], [30, 0], [0, 7]], "#FFF"); g.restore(); }); }, { s: 0.6 + 0.8 * q }); });
    bird("goose", 250, GY + 40, { t, s: 1.95, look: [0.9, nt ? -0.1 : -0.3], shock: nt, open: nt ? 0.8 : 0.2, w: nt ? 0.2 : -0.6 }); if (!nt) at2(438, 760, () => { rect(-9, -10, 18, 130, "#8A4F24", 7); rect(-50, -48, 96, 46, "#8E93B8", 8); }, { r: lerp(-0.5, 0.7, hm) }); if (nt > 0) sheet(lerp(1300, 760, nt), 720, 330, 370, 1, 0.05, "NOTICE", () => { [0, 1, 2, 3].forEach((i) => rect(-120, -76 + i * 34, 240 - (i % 2) * 70, 14, "#CFC9EE", 7)); if (ct > 0) at2(0, 104, () => { big("+ 0", 0, 26, 100, C.coral); }, { s: ct * (1 + 0.1 * hit(t, COUNT, 0.4)) }); }, "#8E2340"); line2(t, "#8E2C3A", "#FF8A6B", { shock: nt });
  }

  // ---------- 6: because you love it ----------
  function love(t) {
    const no = pr(t, NO6 - 0.05, 0.16, E.out), hu = pr(t, LOVE - 0.3, 0.3, E.back); bgd(t < LAW - 0.05 ? "teal" : "red"); ground(GY - 14, t < LAW - 0.05 ? "#2E9E66" : "#7A1231", t < LAW - 0.05 ? "#7FE0A0" : "#CC3057"); home(330, GY - 8, 1.2, { t, look: [no ? 0.8 : -0.4, 0], mood: no ? -1 : 1.3, shock: 0, blink: hu && !no ? 0.9 : 0, roof: "#7B5BD6", roofS: "#5A3FB0", sq: 0.05 * Math.sin(t * 8) * hu * (no ? 0 : 1) }); bird("goose", lerp(130, 150, hu), GY + 10, { t, s: 1.6, look: [0.9, 0], lid: hu && !no ? 0.8 : 0, w: hu ? 1.5 : 0, open: no ? 0.7 : 0, shock: no, rot: 0.06 * hu });
    for (let i = 0; i < 7; i++) { const q = mod(t * 0.55 + i / 7, 1); if (!no) heart(120 + i * 70 + 22 * Math.sin(t * 3 + i), 800 - 270 * q, (0.5 + 0.35 * (i % 3)) * Math.sin(q * Math.PI) ** 0.5, i % 2 ? C.coral : "#FF9DB5", 0.15 * Math.sin(t * 4 + i)); } if (no) for (let i = 0; i < 7; i++) { const q = clamp((t - NO6) / 0.5); if (q < 1) heart(120 + i * 70, 620 + (i % 3) * 60 + 500 * q * q, 0.8 * (1 - q), "#8E2340", q * 3); }
    owl(840, GY - 200, 0.92, { t, look: [-0.8, 0.1], open: t > LAW - 0.1 ? 0.5 * Math.abs(Math.sin(t * 9)) : 0, g: 1 - no }); rect(640, GY - 214, 480, 206, "#7A3B12", 10); rect(620, GY - 238, 520, 38, "#A9572A", 10); sign("THE LAW", 852, GY - 108, 52, C.cream, C.ink); if (no > 0) { stamp("NO", 500, 610, 128, "#D7263D", no, -0.12); } line2(t, t < LAW - 0.05 ? "#0F6B6A" : "#5A0D26", t < LAW - 0.05 ? "#5FDDCB" : "#CC3057", { shock: no });
  }

  // ---------- 7: object, but be quick ----------
  function object(t) {
    const o = pr(t, OBJ - 0.1, 0.3, E.back), c = pr(t, CLK - 0.12, 0.3, E.back), n = Math.round(clamp((t - w(7, 12)) / (SIX - w(7, 12) + 0.05)) * 6), sx = pr(t, w(7, 12) - 0.05, 0.3, E.back); bgd("vio"); ground(GY - 14, "#2C1A78", "#8E75E0"); if (t < CLK - 0.1) { bird("goose", 250, GY + 8, { t, s: 1.95, look: [0.9, -0.1], open: 0.3 + 0.4 * Math.abs(Math.sin(t * 9)), w: 0.9 + 0.3 * Math.sin(t * 12) }); sheet(740, 770, 400, 460, 1, 0.03, "THE OFFER", () => { stack(0, 60, 3, 1.0); if (o > 0) stamp("OBJECT", 0, 30, 92, "#D7263D", pr(t, OBJ - 0.08, 0.16, E.out), -0.2); }, "#5A3FB0"); }
    else { clock(sx > 0 ? lerp(540, 250, sx) : 540, GY + 8, 1.12 * c, { t, run: 1, look: [0.6, 0], shock: 1 }); if (sx > 0) for (let i = 0; i < 6; i++) { const x = 560 + (i % 3) * 172, y = 610 + Math.floor(i / 3) * 210, on = i < n, k = on ? 1 + 0.25 * hit(t, lerp(w(7, 12), SIX, (i + 0.5) / 6), 0.3) : 1; at2(x, y, () => { rect(-76, -84, 152, 176, C.ink, 18); rect(-68, -76, 136, 160, on ? "#FFF6E3" : "#5A3FB0", 12); rect(-68, -76, 136, 46, on ? C.coral : "#4A3399", 12); text("WEEK", 0, -41, 34, "#FFF"); text(String(i + 1), 0, 58, 92, on ? C.ink : "#4A3399"); }, { s: sx * k }); } }
    line2(t, "#20105E", "#573ABD", { sp: t > CLK ? 420 : 150 });
  }

  // ---------- words, order ----------
  const HEADS = [
    [0, CANT - 0.12, "THE TRAIN NEEDS", 104, C.cream, { sub: "your living room", sc: C.yel, ss: 90, p: LIVING }], [CANT - 0.02, w(2, 0) - 0.3, "CAN THEY TAKE IT?", 102, C.yel, { p: TAKE1 }],
    [w(2, 0) + 0.02, w(2, 1) - 0.1, "YES", 130, C.yel], [w(2, 1), STATE - 0.2, "IF THE PUBLIC", 112, C.cream, { sub: "needs the land", at: w(2, 5), ss: 88, p: PUBLIC }], [STATE - 0.1, EVEN - 0.12, "THE STATE CAN", 112, C.yel, { sub: "take it", at: TAKE2 - 0.05, sc: C.cream, ss: 98, p: TAKE2 }], [EVEN, w(3, 0) - 0.3, "EVEN IF YOU", 118, C.cream, { sub: "say no", at: w(2, 17), ss: 98, p: SAYNO }],
    [w(3, 0) + 0.02, w(3, 6) - 0.1, "THEY MUST PAY", 112, C.cream, { p: PAY }], [w(3, 6), w(3, 9) - 0.1, "THE MARKET PRICE", 100, C.yel, { p: PRICE }], [w(3, 9), w(4, 0) - 0.3, "+ MOVING HOUSE", 104, C.yel, { p: MOVE }],
    [w(4, 0) + 0.02, w(4, 4) - 0.1, "FIRST, A HEARING", 104, C.cream, { p: HEAR }], [w(4, 4), w(4, 11) - 0.1, "YOU SAY WHAT", 114, C.yel, { sub: "your home is worth", at: w(4, 7), sc: C.cream, ss: 80, p: WORTH }], [w(4, 11), w(4, 16) - 0.08, "ASK TOO LITTLE?", 106, C.cream, { p: LITTLE }], [w(4, 16), w(5, 0) - 0.3, "THAT’S THE MOST", 104, C.yel, { sub: "you’ll get", at: w(4, 20), sc: C.cream, ss: 92, p: MOST }],
    [w(5, 0) + 0.02, AFTER - 0.12, "DON’T BUILD", 118, C.cream, { sub: "a new kitchen now", at: w(5, 3), ss: 82, p: KITCH }], [AFTER, w(5, 11) - 0.1, "AFTER THE NOTICE", 100, C.cream, { p: NOTI }], [w(5, 11), w(6, 0) - 0.3, "IT USUALLY", 116, C.yel, { sub: "won’t count", at: WONT, sc: C.cream, ss: 96, p: COUNT }],
    [w(6, 0) + 0.02, LAW - 0.15, "EXTRA FOR LOVE?", 106, C.cream, { p: LOVE }], [LAW - 0.05, w(7, 0) - 0.3, "THE LAW SAYS NO", 102, C.yel, { p: NO6 }],
    [w(7, 0) + 0.02, w(7, 4) - 0.1, "DON’T LIKE IT?", 114, C.cream, { p: LIKE }], [w(7, 4), w(7, 7) - 0.1, "YOU CAN OBJECT", 106, C.yel, { p: OBJ }], [w(7, 7), w(7, 12) - 0.12, "THE CLOCK", 122, C.cream, { sub: "is ticking", at: w(7, 10), ss: 94, p: CLK }], [w(7, 12), FOL - 0.3, "MAYBE ONLY", 116, C.cream, { sub: "six weeks", at: SIX - 0.05, ss: 100, p: WEEKS }],
  ];
  const NOTES = [
    [w(2, 1), w(3, 0) - 0.35, ["Land Acquisition Act 1960, Sections 3 and 8."]],
    [w(3, 1), w(4, 0) - 0.35, ["Reasonable costs, if you have to move out.", "First Schedule, paragraph 2."]],
    [w(4, 1), w(5, 0) - 0.35, ["Said at the hearing or in writing.", "First Schedule, paragraph 4."]],
    [w(5, 1), w(6, 0) - 0.35, ["After the land is declared as needed.", "Basic upkeep is different. Paragraph 3."]],
    [w(6, 1), w(7, 0) - 0.35, ["First Schedule, paragraph 3."]],
    [w(7, 1), FOL - 0.35, ["From the award, if you were there. Section 38.", "Not legal advice."]],
  ];
  film(hook, [[w(2, 0), yes], [w(3, 0), pay, 0, 1], [w(3, 9), move, 1, 0, 0.3], [w(4, 0), hearing], [w(4, 11), ceiling, 0, -1, 0.3], [w(5, 0), kitchen], [w(6, 0), love, 0, 1], [w(7, 0), object], [FOL, (q) => hook(q - F), 0, -1, 0.5]]);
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
