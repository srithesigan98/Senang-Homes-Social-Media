// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best.
// A baby reaches for a key, even a very rich one -> a company and an embassy can -> the 18 line, the name bounces off -> the crayon signs -> the trustee holds the house, the words go on the title -> not a piggy bank, the lock -> eighteen, and the wrapping -> loops.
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
  const CANT = w(1, 2), HOUSE = w(1, 5), NOT1 = w(1, 6), RICH = w(1, 10), COMP = w(2, 1), OWN = w(2, 3), EMB = w(2, 8), ECAN = w(2, 9), BUT = w(2, 10), BABY = w(2, 13), EIGHT = w(3, 4), BEF = w(3, 5), NAME = w(3, 8), CGO = w(3, 9), TTL = w(3, 13);
  const SIGN = w(4, 4), CONT = w(4, 6), NICE = w(4, 7), CRAY = w(4, 9), HOLDS = w(5, 3), THEM = w(5, 7), TRUS = w(5, 11), WORD = w(5, 13), RIGHT = w(5, 15), CARE = w(6, 1), CHILD = w(6, 7), NOTP = w(6, 9), PIG = w(6, 11), LAND = w(6, 13), LOCK = w(6, 20);
  const BDAY = w(7, 2), N18 = w(7, 4), THEIRS = w(7, 9), BEST = w(7, 10), AND7 = w(7, 13), IMP = w(7, 14), WRAP = w(7, 16);

  // ---------- the smallest buyer in the world ----------
  function baby(x, y, s, o = {}) { const t = o.t || 0, l = o.look || [0, 0], sk = o.shock || 0, b = Math.max(blink(t, o.b || 0.4), o.lid || 0), fl = o.w || 0; at2(x, y - (o.air || 0), () => { if (!o.nos) ell(0, 2 + (o.air || 0), 74, 10, "rgba(20,10,60,.25)"); [-1, 1].forEach((q) => ell(q * 28, -7 - 8 * Math.max(0, Math.sin(t * 9 + q * 1.57)) * (o.walk || 0), 23, 10, "#F08A1C")); [-1, 1].forEach((q) => at2(q * 56, -84, () => ell(q * 12, 14, 18, 34, "#F2B428", q * -0.35), { r: q * -fl })); ell(0, -60, 66, 62, "#FFD84D"); ell(-8, -72, 40, 34, "#FFE88A");
      clip(() => { g.beginPath(); g.ellipse(0, -58, 69, 63, 0, 0, TAU); }, () => { rect(-80, -52, 160, 80, "#FFF"); rect(-80, -52, 160, 12, "#CFC9EE"); }); [-1, 1].forEach((q) => circ(q * 40, -34, 8, C.coral));
      at2(0, -150, () => { circ(0, 0, 82, "#FFD84D"); ell(-26, -44, 34, 18, "rgba(255,255,255,.4)", -0.4); [-0.5, 0, 0.5].forEach((a, i) => { g.beginPath(); g.moveTo(0, -76); g.quadraticCurveTo(a * 30, -104, a * 60 + 6 * Math.sin(t * 6 + i), -112 - (i === 1 ? 14 : 0)); g.lineWidth = 9; g.lineCap = "round"; g.strokeStyle = "#F2B428"; g.stroke(); });
        [-1, 1].forEach((q) => { const ex = q * 33 + l[0] * 5, ey = -8 + l[1] * 5; circ(ex, ey, 25 + 4 * sk, "#FFF"); circ(ex + l[0] * 9, ey + l[1] * 9, 15 - 3 * sk, C.ink); circ(ex + l[0] * 9 + 5, ey + l[1] * 9 - 6, 5, "#FFF"); if (b > 0) { clip(() => { g.beginPath(); g.arc(ex, ey, 26 + 4 * sk, 0, TAU); }, () => rect(ex - 32, ey - 32, 64, 62 * b, "#F2C23A")); if (b > 0.9) line([[ex - 18, ey + 4], [ex, ey + 11], [ex + 18, ey + 4]], C.ink, 6); } ell(q * 60, 22, 14, 9, "rgba(255,94,120,.5)"); });
        if (o.open) { ell(0, 36, 20, 8 + 20 * o.open, C.ink); ell(0, 40 + 6 * o.open, 13, 4 + 11 * o.open, "#E8465F"); poly([[-22, 30], [22, 30], [0, 14]], "#F08A1C"); } else if (o.dummy === 0) { poly([[-20, 26], [20, 26], [0, 46]], "#F08A1C"); } else { ell(0, 34, 25, 17, C.coralS); ell(0, 31, 25, 17, C.coral); g.beginPath(); g.arc(0, 47, 14, 0, TAU); g.lineWidth = 7; g.strokeStyle = "#8FD8FF"; g.stroke(); }
        if (o.tears) [-1, 1].forEach((q) => [0, 1].forEach((i) => { const u = mod(t * 1.6 + i / 2 + (q > 0 ? 0.25 : 0), 1); ell(q * (52 + 60 * u), 4 - 60 * u + 130 * u * u, 9, 14, "#8FD8FF"); }));
        if (o.crown) at2(0, -72, () => { poly([[-52, 20], [-62, -40], [-28, -10], [0, -56], [28, -10], [62, -40], [52, 20]], C.yelS); poly([[-46, 14], [-54, -28], [-26, -2], [0, -44], [26, -2], [54, -28], [46, 14]], C.yel); rect(-52, 8, 104, 20, C.yelS, 6); circ(0, 18, 9, C.coral); }, { s: o.crown, r: 0.05 * Math.sin(t * 7) }); if (o.cool) at2(0, -8 - 160 * (1 - o.cool), () => { rect(-68, -20, 60, 40, C.ink, 14); rect(8, -20, 60, 40, C.ink, 14); rect(-12, -14, 24, 9, C.ink); line([[-52, 8], [-34, -10]], "rgba(255,255,255,.5)", 6); line([[24, 8], [42, -10]], "rgba(255,255,255,.5)", 6); });
        if (o.hat) at2(0, -72, () => { poly([[-40, 12], [40, 12], [0, -84]], C.coral); poly([[-22, -30], [22, -30], [30, -12], [-30, -12]], C.yel); circ(0, -86, 14, "#FFF"); }, { r: 0.08 }); }, { r: o.head || 0 });
      if (o.extra) o.extra(); }, { sx: s * (o.f || 1) * (1 + (o.sq || 0)), sy: s * (1 - (o.sq || 0)), r: o.r || 0 }); }
  const babies = (t, c, l, o = {}) => { rect(-40, 1310, W + 80, 700, c); rect(-40, 1310, W + 80, 14, l); [[1520, 1, 0.56, 6], [1705, -1, 0.6, 5], [1892, 1, 0.62, 6]].forEach(([y, f, z, n], r) => { rect(-40, y - 3, W + 80, 11, l); const P0 = 1360 / n; for (let i = 0; i < n; i++) { const x = mod(i * P0 + (o.stop ? 0 : f * t * 42) + r * 110, 1360) - 140, k = i % 3; baby(x, y, z, { t: t + i * 0.7, b: i * 0.7 + r, nos: true, walk: o.stop ? 0 : 1, look: [f * 0.4, -0.8], r: 0.06 * Math.sin(t * 7 + i), air: o.hop ? 34 * Math.abs(Math.sin(t * 8 + i * 1.3 + r)) : 0, open: o.cry || (k === 1 ? 0.35 : 0), tears: o.cry, dummy: k === 2 ? 0 : 1, lid: o.sleep && k ? 1 : 0, hat: o.party }); } }); };
  const crayon = (x, y, s, r, o = {}) => at2(x, y, () => { rect(-34, -170, 68, 180, C.ink, 14); rect(-26, -162, 52, 164, C.coral, 10); rect(-26, -142, 52, 14, C.coralS); rect(-26, -30, 52, 14, C.coralS); poly([[-30, 4], [30, 4], [8, 56], [-8, 56]], C.ink); poly([[-22, 6], [22, 6], [5, 48], [-5, 48]], C.coralL); if (o.face) { [-11, 11].forEach((q) => { circ(q, -92, 10, "#FFF"); circ(q + (o.look || 0) * 4, -91, 5.5, C.ink); }); g.beginPath(); g.arc(0, -56, 9, 1.15 * Math.PI, 1.85 * Math.PI); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke(); } }, { s, r });

  // ---------- 1: not even a very rich one ----------
  function hook(t) {
    const T = t + 31, on = t < F - 3, no = on ? pr(t, CANT - 0.06, 0.22, E.back) : 0, ky = on ? pr(t, CANT - 0.1, 0.45, E.in) : 0, r = on ? pr(t, RICH - 0.22, 0.28, E.back) : 0, sh = hit(t, CANT, 0.5), h2 = hit(t, w(1, 11), 0.5); g.save(); g.translate(8 * sh * Math.sin(t * 70), 6 * sh * Math.cos(t * 61)); bgd("blue"); [[170, 580, 0.8], [560, 540, 0.6]].forEach(([x, y, z], i) => cloud(x + 14 * Math.sin(T * 0.5 + i), y, z)); ground(GY - 22, "#3E9A5B", "#8BE08B");
    home(800, GY - 10, 1.12, { t: T, look: [no ? -0.7 + 0.5 * Math.sin(t * 16) * (h2 + sh) : -0.7, 0.3], mood: no ? -1 : 1, shock: no * 0.4, blink: no ? 0 : blink(T, 0.4), r: 0.04 * Math.sin(t * 22) * (sh + h2) }); if (no > 0) cross(800, 650, 2.3 * no * (1 + 0.15 * h2)); ring(t, CANT, 800, 650, 340);
    if (r > 0) [[296, 0], [524, 1], [236, 2], [586, 3], [368, 4], [464, 5]].forEach(([x, i]) => { for (let j = 0; j < 4 - (i % 3); j++) { const q = pr(t, RICH - 0.25 + i * 0.03 + j * 0.05, 0.22, E.in); if (q > 0) at2(x, lerp(500, GY + 26 - j * 17 - (i > 3 ? 0 : 6), q), () => { ell(0, 6, 46, 16, "#B86A14"); ell(0, 0, 46, 16, C.yelS); ell(0, -2, 34, 10, C.yel); }); } });
    baby(408, GY + 20, 1.22, { t: T, look: [0.8, no && !r ? -0.4 : 0], shock: no * (1 - r) * 0.8, open: on && no && t < NOT1 + 0.4 ? 0.8 : 0, w: r ? 0.5 + 0.3 * Math.sin(t * 14) : 1.1 + 0.25 * Math.sin(T * 7), crown: r, cool: clamp(r), sq: 0.03 * Math.sin(T * 6), dummy: 1 }); if (ky < 1) key(lerp(552, 640, ky), lerp(884, 520, ky), 0.95 * (1 - ky), -0.35 + 0.1 * Math.sin(T * 6) + 5 * ky); if (r > 0) { bits(t, RICH, 408, 700, 14, { v: 800, sz: 18, cs: [C.yel, "#6BD98F"] }); [0, 1, 2].forEach((i) => { const u = mod(t * 0.8 + i / 3, 1); at2(408 + (i - 1) * 190, 560 + 380 * u, () => { rect(-34, -18, 68, 36, "#22B08C", 5); circ(0, 0, 10, "#D5F6EE"); }, { r: Math.sin(t * 5 + i * 2) * 0.6, a: Math.sin(Math.PI * u) * r }); }); }
    bird("goose", 122, GY + 22, { t: T, s: 1.62, look: [0.9, 0.1], shock: no * (1 - r) * 0.7 + r * 0.9, open: on && no ? 0.5 : 0.12, w: r ? -0.4 : 1.6 }); babies(t, "#0B4A92", "#3590E3", { hop: r > 0 && t < w(2, 0) }); g.restore();
  }

  // ---------- 2: who can, and who can't ----------
  function tower(x, y, s, o = {}) { const t = o.t || 0; at2(x, y, () => { ell(0, 3, 120, 12, "rgba(20,10,60,.25)"); rect(-104, -390, 208, 392, C.ink, 14); rect(-96, -382, 192, 382, "#5E66A8", 8); rect(48, -382, 48, 382, "#474DA3", 8); for (let r = 0; r < 7; r++) for (let i = 0; i < 3; i++) if (r < 1 || r > 3) rect(-78 + i * 56, -362 + r * 48, 40, 30, (r * 3 + i + Math.floor(t * 2)) % 4 ? "#FFE38C" : "#8FD8FF", 4); at2(0, -254, () => face({ skin: "#5E66A8", t, look: o.look || [0, 0], shock: o.shock || 0, mood: 1, blink: blink(t, 0.2) }), { s: 1.35 }); poly([[-34, -178], [34, -178], [0, -160]], "#FFF"); poly([[0, -164], [18, -100], [0, -78], [-18, -100]], C.coral); }, { s, sx: s, sy: s * (1 - (o.sq || 0)) }); }
  function embassy(x, y, s, o = {}) { const t = o.t || 0; at2(x, y, () => { ell(0, 3, 170, 13, "rgba(20,10,60,.25)"); rect(-6, -400, 11, 130, "#7A3B12", 4); poly([[5, -396], [92 + 6 * Math.sin(t * 6), -384 + 5 * Math.sin(t * 7)], [90, -326 + 5 * Math.sin(t * 7)], [5, -336]], "#1F78D1"); circ(44, -360, 19, "#7CC2F8"); ell(44, -360, 8, 19, "#1F78D1"); rect(26, -362, 36, 4, "#1F78D1"); poly([[-164, -200], [0, -286], [164, -200]], "#FFF6E3"); poly([[-114, -208], [0, -266], [114, -208]], "#E3DEF7"); rect(-160, -204, 320, 22, "#CFC9EE", 5); rect(-146, -184, 292, 184, "#C9B7FF"); [-124, -78, 78, 124].forEach((q) => rect(q - 14, -184, 28, 170, "#FFF6E3", 6)); at2(0, -116, () => face({ skin: "#C9B7FF", t, look: o.look || [0, 0], mood: 1, blink: blink(t, 0.6) }), { s: 0.98 }); rect(-160, -18, 320, 22, "#FFF6E3", 5); }, { s, sx: s, sy: s * (1 - (o.sq || 0)) }); }
  function who(t) {
    const a = pr(t, COMP - 0.12, 0.32, E.back), b = pr(t, w(2, 7) - 0.05, 0.32, E.back), d = pr(t, BUT - 0.05, 0.35, E.back), no = pr(t, BABY - 0.05, 0.2, E.back); bgd("sun"); ground(GY - 14, "#D97B12", "#FFDD88"); [[190, a, "#6BD98F"], [540, b, "#6BD98F"], [890, d, no ? "#FF8A8A" : "#6BD98F"]].forEach(([x, k, c]) => { if (k > 0) at2(x, GY + 4, () => { ell(0, 12, 166, 26, "#8A4F24"); ell(0, 0, 166, 26, c); }, { s: k }); });
    if (a > 0) tower(190, GY, 1.0 * a, { t, look: [d ? 0.8 : 0.2, d ? 0.2 : 0], sq: 0.05 * hit(t, OWN, 0.4) }); if (b > 0) embassy(540, GY, 1.0 * b, { t, look: [d ? 0.8 : -0.4, d ? 0.2 : 0], sq: 0.05 * hit(t, ECAN, 0.4) }); if (d > 0) baby(890, GY + 2, 1.24 * d, { t, look: [-0.7, no ? -0.3 : 0], shock: no * 0.6, open: no ? 0.5 + 0.4 * Math.abs(Math.sin(t * 13)) : 0, tears: no > 0, w: 0.6 + 0.4 * Math.sin(t * 13), crown: 0.7 });
    tick(190, 570, 1.7 * pr(t, OWN - 0.05, 0.22, E.back)); tick(610, 570, 1.7 * pr(t, ECAN - 0.05, 0.22, E.back)); if (no > 0) cross(890, 620, 1.9 * no); babies(t, "#B8620E", "#FFBA3F", { cry: no > 0 ? 0.7 : 0, stop: no > 0 });
  }

  // ---------- 3: you must be this tall ----------
  function tall(t) {
    const e = pr(t, EIGHT - 0.1, 0.25, E.back), hop = Math.abs(Math.sin(t * 7)), yl = 590; bgd("mint"); ground(GY - 14, "#3E9A5B", "#A6EFA0"); rect(676, 520, 316, 524, C.ink, 20); rect(686, 530, 296, 504, "#FFFDF6", 14); for (let i = 0; i <= 18; i++) { const y = 1016 - i * (1016 - yl) / 18, m = i % 6 === 0; rect(686, y - 3, m ? 86 : 44, 7, i === 18 ? "#D7263D" : C.ink); if (m) text(String(i), 836, y + 20, i === 18 ? 88 * (0.75 + 0.25 * e) : 50, i === 18 ? "#D7263D" : C.navy); } at2(0, yl, () => { rect(300, -6, 386, 12, "#D7263D", 5); poly([[312, -26], [268, 0], [312, 26]], "#D7263D"); }, { a: clamp(e) });
    [[C.coral, "A"], ["#1F78D1", "B"], [C.yel, "C"]].slice(0, 2).forEach(([c, s], i) => { rect(400 - 52 + i * 8, GY - 88 - i * 84, 104, 88, C.ink, 14); rect(400 - 45 + i * 8, GY - 81 - i * 84, 90, 74, c, 10); text(s, 400 + i * 8, GY - 24 - i * 84, 62, "#FFF"); }); baby(406, GY - 172, 0.78, { t, look: [0.3, -0.9], w: 1.6 + 0.2 * Math.sin(t * 12), air: 26 * hop, dummy: 1, shock: e * 0.3 }); bird("goose", 142, GY + 8, { t, s: 1.62, look: [0.9, -0.2], open: 0.2, w: -0.15 }); babies(t, "#1C7A4C", "#4BC27A", { hop: t > EIGHT });
  }
  function bounce3(t) {
    const p = pr(t, BEF - 0.1, 0.35, E.back), go = pr(t, CGO - 0.1, 0.35, E.in), back = pr(t, CGO + 0.25, 0.45, E.out), h = hit(t, CGO + 0.25, 0.4), c = pr(t, TTL - 0.05, 0.22, E.back); g.save(); g.translate(8 * h * Math.sin(t * 70), 0); bgd("vio"); ground(GY - 14, "#2C1A78", "#8E75E0"); sheet(690, 768, 540, 520, p, 0.02 + 0.03 * h * Math.sin(t * 50), "LAND TITLE", () => { text("NAME", -168, -120, 42, "#7A74A8"); rect(-226, -98, 452, 110, "#E3DEF7", 14); g.setLineDash([16, 12]); box(-226, -98, 452, 110, 14); g.lineWidth = 6; g.strokeStyle = c > 0 ? "#D7263D" : "#7A74A8"; g.stroke(); g.setLineDash([]); [0, 1, 2, 3].forEach((i) => rect(-226, 50 + i * 38, 452 - (i % 2) * 120, 14, "#CFC9EE", 7)); circ(172, 206, 40, C.coralS); circ(172, 202, 34, C.coral); if (c > 0) at2(0, -42, () => cross(0, 0, 1.5), { s: c }); }, "#5A3FB0");
    const nx = lerp(lerp(300, 620, go), 262, back), ny = lerp(lerp(690, 726, go), 640, back) - 70 * Math.sin(Math.PI * back); at2(nx, ny, () => sign("BABY", 0, 0, 76, C.yel, C.ink), { s: pr(t, NAME - 0.15, 0.25, E.back), r: -0.06 + back * -0.4 }); bits(t, CGO + 0.25, 560, 726, 10, { v: 700, sz: 14 }); baby(196, GY + 10, 1.08, { t, look: [0.7, back ? -0.2 : -0.5], shock: back * 0.8, open: back && t < TTL + 0.3 ? 0.5 : 0, w: 0.8 + 0.4 * Math.sin(t * 10) }); babies(t, "#20105E", "#573ABD"); g.restore();
  }

  // ---------- 4: nice try, crayon ----------
  function sign4(t) {
    const d = clamp((t - SIGN + 0.1) / (NICE - SIGN - 0.1)), st = pr(t, NICE - 0.05, 0.16, E.out), cr = pr(t, CRAY - 0.15, 0.3, E.back), h = hit(t, NICE, 0.5), pts = [[-190, 60], [-190, -20], [-120, -86], [-50, -20], [-190, -20], [-50, -20], [-50, 60], [-190, 60], [-140, 60], [-140, 14], [-100, 14], [-100, 60], [10, 40], [40, -40], [70, 40], [100, -40], [130, 40], [160, -40], [190, 40]]; bgd("warm"); g.save(); g.translate(0, 8 * h * Math.cos(t * 60)); ground(GY - 14, "#C9543C", "#FFB08A"); sheet(600, 770, 640, 520, pr(t, w(4, 0) - 0.3, 0.3, E.back), -0.02, "CONTRACT", () => { [0, 1, 2].forEach((i) => rect(-270, -150 + i * 34, 540 - (i % 2) * 130, 14, "#CFC9EE", 7)); text("SIGN HERE", -168, -6, 36, "#7A74A8"); at2(20, 100, () => { rect(-280, 92, 520, 7, C.ink); const n = d * (pts.length - 1), k = Math.floor(n), L = pts.slice(0, k + 1); if (k < pts.length - 1 && d > 0) L.push(pts[k].map((v, i) => lerp(v, pts[k + 1][i], n - k))); if (d > 0 && L.length > 1) line(L, C.coral, 15); }); }, C.navy);
    const n = d * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(n)), px = lerp(pts[k][0], pts[k + 1][0], n - k), py = lerp(pts[k][1], pts[k + 1][1], n - k); if (st > 0) stamp("NICE TRY", 600, 690, 104, "#D7263D", st, -0.12); crayon(lerp(620 + px, 902, cr), lerp(870 + py - 56, 952, cr), lerp(1, 1.42, cr), lerp(0.35, 0.05 + 0.03 * Math.sin(t * 22), cr), { face: cr > 0.3, look: -1 }); if (cr > 0) [0, 1].forEach((i) => { const u = mod(t * 1.3 + i / 2, 1); ell(970 + 40 * u, 720 - 40 * u + 90 * u * u, 8, 13, "#8FD8FF"); });
    baby(176, GY + 12, 1.16, { t, look: [0.8, st ? 0 : -0.1], w: st ? 0.5 : 1.2 + 0.4 * Math.sin(t * 18), open: st ? 0 : 0.3, shock: st * 0.4, dummy: 1, head: 0.05 * Math.sin(t * 6) }); babies(t, "#8E2C3A", "#FF8A6B"); g.restore();
  }

  // ---------- 5: the trustee ----------
  function holds(t) {
    const up = pr(t, HOLDS - 0.1, 0.35, E.back), s = pr(t, TRUS - 0.12, 0.25, E.back), cl = pr(t, THEM - 0.1, 0.25, E.back), wob = 0.025 * Math.sin(t * 5); bgd("teal"); cloud(180, 600, 0.6); ground(GY - 14, "#2E9E66", "#7FE0A0"); at2(486, GY + 8, () => bird("goose", 0, 0, { t, s: 1.25, look: [0.6, up ? -0.8 : 0], w: up ? -0.75 : 1.4, open: 0.15, shock: t > HOLDS && t < HOLDS + 0.5 ? 0.6 : 0 }), {}); home(506, lerp(GY - 8, 786, up), 0.72, { t, look: [0.7, 0.6], shock: hit(t, HOLDS, 0.5) * 0.7, r: wob * up, mood: 1, flat: up > 0.1 });
    baby(868, GY + 10, 1.12, { t, look: [-0.7, -0.6], w: cl ? 1.5 + 0.4 * Math.sin(t * 16) : 0.7, air: cl * 22 * Math.abs(Math.sin(t * 8)), open: cl ? 0.35 : 0, dummy: 1 }); if (cl > 0) at2(868, 690, () => { poly([[0, 34], [-44, -10], [-40, -36], [-18, -42], [0, -24], [18, -42], [40, -36], [44, -10]], C.coral); }, { s: cl * (1.2 + 0.1 * Math.sin(t * 8)) }); if (s > 0) at2(494, 968, () => sign("TRUSTEE", 0, 0, 58, C.yel, C.ink, { r: -0.03 }), { s }); confetti(t, TRUS, 500, 700, 18); babies(t, "#1C7A4C", "#4BC27A", { hop: cl > 0 });
  }
  function word(t) {
    const p = pr(t, w(5, 12) - 0.2, 0.35, E.back), f = pr(t, WORD - 0.05, RIGHT - WORD + 0.12, E.io), h = hit(t, RIGHT + 0.07, 0.5); bgd("dusk"); g.save(); g.translate(0, 7 * h * Math.cos(t * 60)); ground(GY - 14, "#5B2F86", "#C98AD0"); sheet(640, 762, 600, 520, p, 0.015, "LAND TITLE", () => { text("NAME", -204, -124, 42, "#7A74A8"); rect(-262, -104, 524, 112, "#E3DEF7", 14); text("GOOSE", -96, -22, 82, C.ink); g.setLineDash([16, 12]); box(-262, 24, 524, 108, 14); g.lineWidth = 6; g.strokeStyle = "#C97B10"; g.stroke(); g.setLineDash([]); [0, 1].forEach((i) => rect(-262, 166 + i * 34, 400 - i * 120, 14, "#CFC9EE", 7)); circ(206, 196, 40, C.coralS); circ(206, 192, 34, C.coral); }, "#5A3FB0");
    at2(lerp(196, 640, f), lerp(620, 840, f) - 110 * Math.sin(Math.PI * f), () => { rect(-222, -46, 444, 92, C.ink, 18); rect(-212, -36, 424, 72, C.yel, 12); text("as trustee", 0, 22, 66, C.ink); }, { s: pr(t, WORD - 0.15, 0.2, E.back) * lerp(0.7, 1.06, f) * (1 + 0.08 * h), r: (1 - f) * -0.3 }); ring(t, RIGHT + 0.07, 640, 840, 360); bird("goose", 150, GY + 8, { t, s: 1.72, look: [0.9, -0.1], open: 0.2, w: -0.3 }); baby(958, GY + 14, 0.86, { t, look: [-0.7, -0.4], w: 0.8 }); babies(t, "#33175A", "#713A92"); g.restore();
  }

  // ---------- 6: not a piggy bank ----------
  function theirs(t) {
    const c = pr(t, CARE - 0.1, 0.25, E.back) * (1 - pr(t, w(6, 2) - 0.08, 0.2)), b = pr(t, CHILD - 0.12, 0.3, E.back); bgd("red"); ground(GY - 14, "#5A0D26", "#E24A68"); if (c > 0) at2(620, 730, () => { poly([[0, -196], [214, 160], [-214, 160]], C.ink); poly([[0, -160], [182, 142], [-182, 142]], C.yel); rect(-16, -66, 32, 116, C.ink, 14); circ(0, 92, 19, C.ink); }, { s: c, r: 0.04 * Math.sin(t * 20) }); const hm = pr(t, w(6, 2) - 0.1, 0.3, E.back);
    if (hm > 0) { if (b > 0) at2(620, 760 - 6, () => baby(0, 60 - 60 * b, 0.62, { t, nos: true, look: [-0.6, 0.4], w: 1.7 + 0.3 * Math.sin(t * 12), dummy: 1, crown: 0.8 }), {}); home(620, GY - 6, 1.06 * hm, { t, look: [-0.7, 0], mood: 1, roof: "#7B5BD6", roofS: "#5A3FB0" }); if (b > 0) at2(848, 640, () => { rect(-6, -40, 12, 180, "#7A3B12", 4); poly([[6, -36], [150 + 6 * Math.sin(t * 7), -22], [148, 48 + 5 * Math.sin(t * 7)], [6, 40]], C.yel); text("MINE", 76, 26, 50, C.ink); }, { s: b }); }
    bird("goose", 150, GY + 8, { t, s: 1.72, look: [0.9, b ? -0.4 : 0], shock: c * 0.6 + b * 0.4, open: 0.2, w: c ? -0.4 : 1.6 }); babies(t, "#4A0A20", "#B3234A", { hop: b > 0 });
  }
  function piggy(t) {
    const n = pr(t, w(6, 12) - 0.06, 0.2, E.back), sw = Math.abs(Math.sin((t - NOTP) * 5)) * (n ? 0 : 1); bgd("warm"); ground(GY - 14, "#C9543C", "#FFB08A"); [-1, 1].forEach((q) => { rect(640 + q * 130 - 30, GY - 46, 60, 50, "#E8788F", 12); }); home(640, GY - 34, 1.18, { t, look: [-0.8, 0], shock: 0.9, mood: -1, roof: "#FF9DB0", roofS: "#E8788F", flat: true }); [-1, 1].forEach((q) => poly([[640 + q * 150, 690], [640 + q * 214, 584], [640 + q * 84, 640]], "#E8788F")); rect(640 - 50, 640, 100, 16, C.ink, 8); at2(640, GY - 106, () => { ell(0, 0, 58, 42, "#E8788F"); ell(0, -3, 52, 36, "#FF9DB0"); [-18, 18].forEach((q) => ell(q, -2, 9, 14, "#A8405A")); }); g.beginPath(); g.arc(890, 900, 30, -1.2, 4.2); g.lineWidth = 13; g.strokeStyle = "#E8788F"; g.stroke();
    if (!n) coin(640, 560 + 60 * mod(t * 2.2, 1), 36, 1); bird("goose", 176, GY + 8, { t, s: 1.8, look: [0.9, 0], open: n ? 0.6 : 0.2, shock: n * 0.8, w: n ? 0.2 : -0.5 - 0.4 * sw }); at2(300, 800, () => { rect(-11, -10, 22, 150, "#8A4F24", 8); rect(-66, -56, 132, 64, C.ink, 12); rect(-58, -48, 116, 48, "#9A9FC6", 8); }, { r: n ? 1.7 : -0.7 + 0.8 * sw }); if (n > 0) cross(868, 632, 2.2 * n); babies(t, "#8E2C3A", "#FF8A6B", { stop: n > 0 });
  }
  function lock6(t) {
    const d = pr(t, LOCK - 0.2, 0.22, E.in), h = hit(t, LOCK + 0.02, 0.6), ch = pr(t, w(6, 17) - 0.05, 0.35, E.out); g.save(); g.translate(0, 11 * h * Math.cos(t * 64)); bgd("night"); ground(GY - 14, "#1B1252", "#5A4FB8"); home(470, GY - 8, 1.3, { t, look: [0.7, d ? 0.4 : -0.4], mood: 1, shock: h * 0.7, lit: true, roof: "#7B5BD6", roofS: "#5A3FB0" }); robot(918, GY + 8, 1.16, { t, look: [-0.8, 0], arm: d ? [-130, -150] : [-120, -290], lamp: d ? "#27C46B" : C.yel }); if (ch > 0) [[-1, 1], [1, -1]].forEach(([a, c]) => { for (let i = 0; i < 13; i++) { const u = i / 12; if (u > ch) continue; at2(470 + a * lerp(-226, 226, u), lerp(790, 1010, u), () => { g.beginPath(); g.ellipse(0, 0, 22, 13, 0, 0, TAU); g.lineWidth = 10; g.strokeStyle = i % 2 ? "#9A9FC6" : "#C5C9E6"; g.stroke(); }, { r: a * 0.45 }); } });
    if (t > LOCK - 0.4) at2(470, lerp(300, 916, d), () => { g.beginPath(); g.arc(0, -66, 54, Math.PI, 0); g.lineTo(54, -20); g.moveTo(-54, -66); g.lineTo(-54, -20); g.lineWidth = 26; g.strokeStyle = "#C5C9E6"; g.stroke(); rect(-98, -46, 196, 158, C.ink, 26); rect(-88, -36, 176, 138, C.yel, 20); rect(-88, -36, 176, 30, C.yelL, 14); circ(0, 24, 21, C.ink); rect(-9, 26, 18, 46, C.ink, 6); }, { a: clamp((t - LOCK + 0.4) * 8), s: 1 + 0.06 * h }); ring(t, LOCK + 0.02, 470, 916, 420); bits(t, LOCK + 0.02, 470, 916, 14, { v: 900, sz: 18, cs: [C.yel, "#C5C9E6"] }); baby(116, GY + 14, 0.94, { t, look: [0.8, -0.3], w: 1.2 + 0.4 * Math.sin(t * 12), dummy: 1 }); babies(t, "#0C0730", "#30237C", { sleep: 1, stop: 1 }); g.restore();
  }

  // ---------- 7: eighteen; then, the wrapping ----------
  const bow = (x, y, s, r = 0) => at2(x, y, () => { [-1, 1].forEach((q) => { poly([[0, 0], [q * 96, -62], [q * 110, 0], [q * 90, 46]], C.coral); poly([[0, 0], [q * 62, -18], [q * 66, 20]], C.coralS); poly([[q * 6, 10], [q * 60, 96], [q * 24, 104]], C.coralS); }); circ(0, 0, 25, C.ink); circ(0, 0, 19, C.yel); }, { s, r });
  function party(t) {
    const g1 = pr(t, N18 - 0.05, 0.3, E.back), th = pr(t, THEIRS - 0.12, 0.3, E.back), h = hit(t, N18, 0.5), hx = lerp(1420, 800, pr(t, w(7, 5) - 0.1, 0.35, E.out)); bgd("vio"); for (let i = 0; i < 9; i++) { const a = i * 135 - 20; poly([[a, 478 + 20 * Math.sin(i)], [a + 70, 486 + 20 * Math.sin(i)], [a + 35, 548 + 20 * Math.sin(i)]], [C.coral, C.yel, "#4AC99B", "#8FD8FF"][i % 4]); } ground(GY - 14, "#2C1A78", "#8E75E0"); home(hx, GY - 8, 1.1, { t, look: [-0.8, 0], mood: 1, sq: 0.05 * hit(t, THEIRS, 0.4) }); if (th > 0) { rect(hx - 15, GY - 226, 30, 218, C.coral); bow(hx, 676, 1.25 * th, 0.04 * Math.sin(t * 6)); }
    const cx = lerp(620, 440, pr(t, w(7, 5) - 0.1, 0.35, E.out)); at2(cx, GY - 4, () => { ell(0, 6, 128, 14, "rgba(20,10,60,.3)"); rect(-112, -118, 224, 120, "#FF9DB0", 16); rect(-112, -118, 224, 38, "#FFF6E3", 14); [-84, -42, 0, 42, 84].forEach((q, i) => rect(q - 14, -90, 28, 22 + 12 * (i % 2), "#FFF6E3", 12)); if (g1 > 0) { [["1", -34], ["8", 34]].forEach(([n, q]) => { big(n, q, -128, 128 * g1, C.yel); const f = 1 + 0.2 * Math.sin(t * 21 + q); ell(q, -246 * g1, 11, 20 * f, "#FF9166"); ell(q, -242 * g1, 6, 11 * f, "#FFF"); }); } }, { s: 1 }); puff(t, N18, 176, 890, 200, "#FFF6E3", 10); if (t < N18 + 0.06) baby(176, GY + 10, 1.16, { t, look: [0.8, -0.2], w: 1.3 + 0.4 * Math.sin(t * 14), hat: true, air: 20 * Math.abs(Math.sin(t * 8)) }); else bird("goose", 170, GY + 8, { t, s: 2.0 * lerp(0.7, 1, g1), look: [0.9, th ? -0.2 : 0], open: 0.3 + 0.4 * Math.abs(Math.sin(t * 9)), w: th ? -0.7 + 0.2 * Math.sin(t * 13) : -0.2, air: th * 34 * Math.abs(Math.sin(t * 8)) });
    confetti(t, N18, 540, 600, 34); confetti(t, THEIRS, hx, 640, 26); confetti(t, BEST, 500, 600, 26); babies(t, "#20105E", "#573ABD", { party: true, hop: g1 > 0 });
  }
  function wrapit(t) {
    const k = pr(t, AND7 - 0.1, 0.5, E.io), rip = pr(t, WRAP - 0.05, 0.16, E.out), h = hit(t, WRAP, 0.6), jig = 0.012 * Math.sin(t * 34); g.save(); g.translate(9 * h * Math.sin(t * 66), 0); bgd("sun"); ground(GY - 14, "#D97B12", "#FFDD88"); home(560, GY - 8, 1.42, { t, look: [rip ? 0 : -0.5, 0], shock: 0.5 + rip * 0.5, mood: rip ? 1 : -1, r: jig * (1 - rip) });
    const paper = (dx, r, f) => at2(560 + dx, GY - 8, () => { clip(() => { g.beginPath(); f < 0 ? ([[-270, 6], [-286, -170], [-250, -262], [-120, -230], [-60, -262], [-14, -190], [10, -140], [-12, -80], [14, -30], [0, 6]]) .forEach(([a, c], i) => (i ? g.lineTo(a, c) : g.moveTo(a, c))) : ([[0, 6], [14, -30], [-12, -80], [10, -140], [-14, -190], [40, -240], [130, -214], [240, -268], [288, -160], [272, 6]]).forEach(([a, c], i) => (i ? g.lineTo(a, c) : g.moveTo(a, c))); g.closePath(); }, () => { rect(-300, -300, 600, 320, "#22B08C"); for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) poly([[0, -15], [13, 0], [0, 15], [-13, 0]].map(([a, c]) => [-280 + i * 70 + (j % 2) * 35 + a, -270 + j * 64 + c]), "#D5F6EE"); }); }, { r, s: k }); paper(-250 * rip, -0.32 * rip, -1); paper(250 * rip, 0.32 * rip, 1);
    if (k > 0.8 && !rip) { [[-190, -150, 0.5], [150, -110, -0.4], [-60, -60, 0.1], [210, -30, 0.3]].forEach(([a, c, r]) => at2(560 + a, GY + c, () => { rect(-52, -15, 104, 30, "rgba(255,255,255,.75)", 3); }, { r })); } if (!rip) bow(560, 806, 0.9 * k, 0.1 + jig * 4); else bow(560 + 330 * rip, 640 - 60 * h, 0.8, 2.2 * rip); bits(t, WRAP, 560, 860, 22, { v: 1100, sz: 26, cs: ["#22B08C", "#D5F6EE", C.coral] }); bird("goose", 130, GY + 8, { t, s: 1.64, look: [0.9, 0], shock: 0.4 + 0.6 * rip, open: rip ? 0.9 : 0.2, w: rip ? -0.6 : -0.2 + 0.35 * Math.sin(t * 20), r: rip ? -0.06 : 0.02 * Math.sin(t * 30) }); if (!rip) at2(256, 880, () => { circ(0, 0, 44, C.ink); circ(0, 0, 37, "#FFE38C"); circ(0, 0, 18, "#D97B12"); line([[30, 20], [130, 20]], "rgba(255,255,255,.8)", 22); }); babies(t, "#B8620E", "#FFBA3F", { party: true, hop: rip > 0 }); g.restore();
  }

  // ---------- words, order ----------
  const HEADS = [
    [0, NOT1 - 0.14, "YOUR BABY", 126, C.cream, { sub: "can’t own a house", sc: C.yel, ss: 84, p: CANT }], [NOT1 - 0.06, w(2, 0) - 0.3, "NOT EVEN", 128, C.cream, { sub: "a very rich baby", at: w(1, 9) - 0.05, sc: C.yel, ss: 86, p: RICH }],
    [w(2, 0) + 0.02, w(2, 5) - 0.08, "A COMPANY CAN", 108, C.cream, { p: OWN }], [w(2, 5), BUT - 0.08, "AN EMBASSY CAN", 104, C.cream, { p: ECAN }], [BUT, w(3, 0) - 0.3, "NOT A BABY", 122, C.yel, { p: BABY }],
    [w(3, 0) + 0.02, BEF - 0.3, "YOU MUST BE 18", 110, C.cream, { p: EIGHT }], [BEF + 0.02, w(4, 0) - 0.3, "NO NAME", 126, C.cream, { sub: "on the title", at: w(3, 11), sc: C.yel, ss: 86, p: TTL }],
    [w(4, 0) + 0.02, NICE - 0.1, "BABIES CAN’T SIGN", 98, C.cream, { p: SIGN }], [NICE - 0.02, w(5, 0) - 0.3, "NICE TRY", 126, C.yel, { sub: "crayon", at: CRAY, sc: C.coral, ss: 92, p: NICE }],
    [w(5, 0) + 0.02, w(5, 8) - 0.1, "A GROWN-UP HOLDS IT", 92, C.cream, { p: HOLDS }], [w(5, 8), w(5, 12) - 0.32, "THE TRUSTEE", 116, C.yel, { p: TRUS }], [w(5, 12) + 0.02, w(6, 0) - 0.3, "IT’S ON THE TITLE", 98, C.cream, { p: RIGHT }],
    [w(6, 0) + 0.02, w(6, 2) - 0.1, "BUT CAREFUL", 116, C.yel, { p: CARE }], [w(6, 2), NOTP - 0.32, "IT’S THE CHILD’S", 104, C.cream, { p: CHILD }], [NOTP + 0.02, LAND - 0.32, "NOT YOUR", 124, C.cream, { sub: "piggy bank", at: PIG, sc: C.yel, ss: 90, p: w(6, 12) }], [LAND + 0.02, w(7, 0) - 0.3, "THE LAND OFFICE", 102, C.cream, { sub: "can lock it", at: w(6, 18), sc: C.yel, ss: 86, p: LOCK }],
    [w(7, 0) + 0.02, w(7, 5) - 0.08, "BIRTHDAY 18", 122, C.yel, { p: N18 }], [w(7, 5), BEST - 0.1, "IT CAN BE THEIRS", 100, C.cream, { p: THEIRS }], [BEST, AND7 - 0.32, "BEST PRESENT", 114, C.yel, { p: w(7, 11) }], [AND7 + 0.02, FOL - 0.3, "IMPOSSIBLE", 118, C.cream, { sub: "to wrap", at: w(7, 15), sc: C.coral, ss: 92, p: WRAP }],
  ];
  const NOTES = [
    [w(1, 1), w(2, 0) - 0.35, ["Not in their own name."]],
    [w(2, 1), w(3, 0) - 0.35, ["Under conditions. National Land Code,", "Sections 43, 205."]],
    [w(3, 1), BEF - 0.35, ["Age of Majority Act 1971, Section 2."]],
    [BEF + 0.05, w(4, 0) - 0.35, ["National Land Code, Sections 43, 205."]],
    [w(4, 1), w(5, 0) - 0.35, ["Contracts Act 1950, Section 11."]],
    [w(5, 1), w(6, 0) - 0.35, ["Registered “as trustee”.", "National Land Code, Section 344."]],
    [w(6, 3), LAND - 0.35, ["Get a lawyer to write the trust deed."]],
    [LAND + 0.05, w(7, 0) - 0.35, ["A Registrar’s caveat, to protect a minor.", "Section 320."]],
    [w(7, 1), FOL - 0.35, ["If the trust says so. It takes a transfer.", "Peninsular Malaysia. Not legal advice."]],
  ];
  film(hook, [[w(2, 0), who], [w(3, 0), tall, 0, 1], [BEF, bounce3, 1, 0, 0.3], [w(4, 0), sign4], [w(5, 0), holds], [w(5, 12), word, 1, 0, 0.3], [w(6, 0), theirs, 0, 1], [NOTP, piggy, 1, 0, 0.3], [LAND, lock6, 1, 0, 0.3], [w(7, 0), party], [AND7, wrapit, 1, 0, 0.3], [FOL, (q) => hook(q - F), 0, -1, 0.5]]);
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
