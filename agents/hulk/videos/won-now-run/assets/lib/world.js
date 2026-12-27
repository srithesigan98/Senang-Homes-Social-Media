// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best.
// Sold, and a clock gives chase -> the catch -> 120 days -> no extension -> one day late, the deposit flies off -> the old owner's loan -> bank first, hand second -> loops.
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
  const NOW = w(1, 8), RUN = w(1, 9), CHEAP = w(2, 4), BUT = w(2, 5), CATCH = w(2, 8);
  const FALLS = w(3, 3), STARTS = w(3, 6), ONE = w(3, 7), REST = w(3, 15), LAW = w(4, 4), NOEXT = w(4, 6);
  const LATE = w(5, 2), DEPO = w(5, 5), GONE = w(5, 7), TEN = w(5, 8), PRICE = w(5, 12), GOES = w(6, 4), HELPS = w(6, 6), LOAN = w(6, 12), BANK = w(7, 4), FIRST = w(7, 5), RAISE = w(7, 7), HAND = w(7, 9);

  // ---------- a clock with legs, a pig with wings, a hammer, a bidding paddle ----------
  function clock(x, y, s, o = {}) { const t = o.t || 0, run = o.run || 0, ph = t * 15; at2(x, y - 14 * run * Math.abs(Math.sin(ph)), () => {
      [-1, 1].forEach((q) => { const a = run ? Math.sin(ph + (q > 0 ? Math.PI : 0)) : 0, up = run ? Math.max(0, Math.cos(ph + (q > 0 ? Math.PI : 0))) : 0, fx = q * 46 * (1 - run) + a * 92, fy = -14 - 46 * up; line([[q * 40, -120], [q * 40 * (1 - run) + a * 44 + 26 * up, -70 - 20 * up], [fx, fy]], C.ink, 24); ell(fx + 18, fy + 2, 40, 17, "#8E2340"); }); const sh = 0.05 * Math.sin(t * 40) * (o.ring || 0);
      at2(0, -270, () => { [-1, 1].forEach((q) => { at2(q * 88, -138, () => { g.beginPath(); g.arc(0, 14, 50, Math.PI, 0); g.closePath(); fill(C.yelS); circ(0, -40, 9, C.ink); }, { r: q * 0.5 }); }); line([[-20, -186], [20 + 26 * Math.sin(t * 46) * (o.ring || 0), -186]], C.ink, 16); circ(0, 6, 170, C.ink); circ(0, 0, 162, C.coral); circ(0, 0, 134, "#FFF6E3"); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line([[Math.sin(a) * 108, -Math.cos(a) * 108], [Math.sin(a) * 124, -Math.cos(a) * 124]], i % 3 ? "#CFC9EE" : C.ink, i % 3 ? 6 : 10); }
        const a = o.hand ?? t * 2; at2(0, 6, () => { rect(-6, -96, 12, 96, "#8E2340", 6); poly([[-15, -90], [15, -90], [0, -118]], "#8E2340"); }, { r: a }); at2(0, 6, () => rect(-7, -62, 14, 62, C.ink, 7), { r: a / 12 + 2 }); circ(0, 6, 13, C.ink);
        const l = o.look || [0, 0], m = o.mad ?? 0; [-1, 1].forEach((q) => { circ(q * 44, -26, 33, C.ink); circ(q * 44, -26, 27, "#FFF"); circ(q * 44 + l[0] * 11, -26 + l[1] * 11, 12, C.ink); if (m > 0) poly([[q * 82, -78], [q * 82, -44 - 8 * m], [q * 10, -26 - 4 * (1 - m) * 6], [q * 10, -78]], C.coral); }); if (m > 0) [-1, 1].forEach((q) => line([[q * 80, -48 - 8 * m], [q * 12, -28 - 20 * (1 - m)]], C.ink, 11));
        const op = o.open || 0; if (op > 0.05) { g.beginPath(); g.moveTo(-44, 36); g.lineTo(44, 36); g.quadraticCurveTo(38, 42 + 60 * op, 0, 42 + 60 * op); g.quadraticCurveTo(-38, 42 + 60 * op, -44, 36); fill(C.ink); if (m && op > 0.3) rect(-34, 36, 68, 12, "#FFF", 4); } else { g.beginPath(); g.arc(0, 26, 28, 0.15 * Math.PI, 0.85 * Math.PI); g.lineWidth = 9; g.strokeStyle = C.ink; g.stroke(); }
      }, { r: sh + (o.lean || 0) });
      if (o.arms) [-1, 1].forEach((q) => { const h = o.arms * 60 * Math.sin(t * 15 + q); line([[q * 158, -262], [q * 216 + 30, -270 - 40 + h]], C.ink, 22); circ(q * 216 + 34, -312 + h, 24, "#FFF6E3"); });
    }, { sx: s * (o.f || 1), sy: s, r: o.r || 0 }); }
  function pig(x, y, s, o = {}) { const t = o.t || 0, fl = o.fly || 0, wv = Math.sin(t * 22); at2(x, y, () => { if (!fl) ell(0, 84, 110, 12, "rgba(20,10,60,.25)"); if (fl) at2(-6, -56, () => { poly([[0, 0], [-104, -96 + 74 * wv], [-68, -34 + 40 * wv], [-124, -30 + 58 * wv], [-60, 4 + 14 * wv], [28, 6]], "#CFC9EE"); });
      [-56, -20, 34, 66].forEach((q, i) => rect(q - 14, 44, 28, 40 + (fl ? 6 * Math.sin(t * 14 + i) : 0), i % 2 ? "#FF9DB5" : "#E77C9A", 9)); ell(0, 0, 118, 80, "#FF9DB5"); clip(() => { g.beginPath(); g.ellipse(0, 0, 118, 80, 0, 0, TAU); }, () => { ell(20, 52, 130, 50, "#E77C9A"); }); g.beginPath(); g.arc(-122, -14, 18, 0.2, 5.4); g.lineWidth = 9; g.strokeStyle = "#E77C9A"; g.stroke(); poly([[38, -62], [70, -108], [88, -44]], "#E77C9A"); poly([[-2, -72], [18, -116], [48, -66]], "#FF9DB5"); rect(-44, -74, 60, 12, "#8E2340", 6); circ(64, -22, 17, "#FFF"); circ(68, -22, 9, C.ink); ell(112, 6, 22, 30, "#FFB9CB"); [-9, 9].forEach((q) => ell(114, 6 + q, 5, 6, "#C95479")); if (o.tag) sign(o.tag, -6, 22, 40, C.cream, C.ink);
      if (fl) at2(6, -56, () => { poly([[0, 0], [-90, -126 + 96 * wv], [-46, -58 + 50 * wv], [-104, -52 + 76 * wv], [-40, -8 + 20 * wv], [44, 6]], "#FFFDF6"); });
    }, { sx: s * (o.f || 1), sy: s, r: o.r || 0 }); }
  const hammer = (x, y, s, r) => at2(x, y, () => { rect(-13, -10, 26, 270, C.ink, 12); rect(-8, -6, 16, 262, "#8A4F24", 8); rect(-112, -82, 224, 124, C.ink, 20); rect(-104, -74, 208, 108, "#A9572A", 14); rect(-104, -74, 208, 26, "#D98A4F", 12); rect(-122, -84, 36, 128, "#7A3B12", 10); rect(86, -84, 36, 128, "#7A3B12", 10); }, { s, r });
  const paddle = (x, y, n, s, r = 0, c = C.coral) => at2(x, y, () => { rect(-7, 0, 14, 90, "#A9572A", 6); circ(0, -38, 60, C.ink); circ(0, -38, 52, c); text(n, 0, -16, 62, "#FFF"); }, { s, r });
  const bidders = (t, c, l, o = {}) => { rect(-40, 1310, W + 80, 700, c); rect(-40, 1310, W + 80, 14, l); [[1630, 5, 1.12], [1880, 4, 1.36]].forEach(([y, m, z], r) => { for (let i = 0; i < m; i++) { const k = ["goose", "hornbill", "king"][(i + r * 2) % 3], x = 110 + i * (r ? 286 : 215), u = o.up ? o.up(i, r) : 0; if (u > 0.02) paddle(x + (x > 540 ? 1 : -1) * 66, y - 190 * z * u - 10, String((i * 7 + r * 3) % 9 + 1), 0.8 * z, 0.08 * Math.sin(t * 7 + i), RC[(i + r) % 4]); bird(k, x, y - (o.hop ? 22 * Math.abs(Math.sin(t * 8 + i)) : 0), { t: t + i, s: z, f: x > 540 ? -1 : 1, look: o.look || [0.5, -0.9], shock: o.shock || 0, open: o.open || 0, w: o.hop ? 0.4 + 0.5 * Math.sin(t * 12 + i) : 1.7 }); } rect(-40, y - 12, W + 80, 60, r ? c : l); rect(-40, y - 12, W + 80, 60, c); rect(-40, y - 12, W + 80, 10, l); }); };

  // ---------- 1: sold, and a clock gives chase ----------
  function hook(t) {
    const go = pr(t, NOW - 0.15, 0.35, E.in), d = Math.max(0, t - NOW + 0.05), sc = d * 640 * go, st = hit(t, NOW + 0.02, 0.5); g.save(); g.translate(0, 12 * st * Math.sin(t * 60)); bgd("warm"); cloud(mod(150 - sc * 0.1, 1300) - 100, 600, 0.8, "#FFE3D0"); cloud(mod(980 - sc * 0.1, 1300) - 100, 540, 0.6, "#FFE3D0");
    for (let i = 0; i < 9; i++) { const h = 90 + 150 * rnd(i + 2); rect(mod(i * 150 - sc * 0.3, 1350) - 160, GY - h - 10, 130, h, "rgba(214,70,50,.35)", 8); } ground(GY - 14, "#C9543C", "#FFB08A"); for (let i = 0; i < 8; i++) rect(mod(i * 170 - sc, 1360) - 160, GY + 40, 90, 12, "#E8785A", 5);
    const hx = 790 - sc; if (hx > -400) { rect(hx - 260, GY - 38, 520, 44, "#8E2340", 10); rect(hx - 260, GY - 38, 520, 13, C.coral, 6); home(hx, GY - 36, 1.42, { t, look: go ? [-0.9, -0.2] : [-0.7, 0.3], mood: 1, shock: go, open: 0.3 + 0.4 * go, roof: "#22B08C", roofS: "#178268", blink: blink(t, 0.4) }); stamp("SOLD", hx + 10, GY - 330, 92, "#D7263D", 1, -0.1); }
    if (go <= 0.05) { const pk = 0.5 + 0.5 * Math.sin(t * 2.2); at2(-34 + 30 * pk, GY + 4, () => clock(0, 0, 1.24, { t, look: [0.9, 0], mad: 1, hand: t * 3 })); } else clock(lerp(-20, 205, pr(t, NOW - 0.05, 0.5, E.back)), GY + 6, 1.24, { t, run: go, mad: 1, ring: 1, open: 0.9, look: [0.9, 0], arms: 1, lean: 0.12, hand: t * 9 });
    const gx = lerp(420, 740, pr(t, NOW, 0.6, E.out)); bird("goose", gx, GY + 4 - (go ? 44 * Math.abs(Math.sin(t * 13)) : 14 * Math.abs(Math.sin(t * 6))), { t: go ? t * 1 : t, s: 1.62, look: go ? [-0.9, -0.3] : [0.7, -0.5], shock: go, open: go ? 0.9 : 0.5 + 0.3 * Math.sin(t * 9), w: go ? 0.8 + 0.7 * Math.sin(t * 26) : 0.5 + 0.3 * Math.sin(t * 9), rot: go * 0.2 }); if (go) for (let i = 0; i < 6; i++) { const q = mod(t * 2.4 + i / 6, 1); circ(gx - 60 - q * 130, GY - 8 - 44 * q * rnd(i + 1), 26 * (1 - q), "rgba(255,246,227,.75)"); }
    key(gx + (go ? 50 : 96), GY - (go ? 330 : 296) - 8 * Math.sin(t * 7), 0.9, go ? 0.5 * Math.sin(t * 20) : -0.8 + 0.1 * Math.sin(t * 6)); if (!go) confetti(t, 0.12, 640, 560, 46, { seed: 2 }); bidders(t, "#8E2C3A", "#FF8A6B", { up: () => 1 - go, hop: go, shock: go, open: go * 0.6, look: [0.4, -0.9] }); g.restore();
  }

  // ---------- 2: here is the catch ----------
  function catchit(t) {
    const pull = pr(t, CATCH - 0.14, 0.55, E.in), rv = pr(t, BUT - 0.05, 0.4, E.back), sw = 0.05 * Math.sin(t * 2.6); bgd("blue"); cloud(170, 610, 0.8, "#E4F3FF"); cloud(930, 660, 0.7, "#E4F3FF"); ground(GY - 14, "#2E9E66", "#7FE0A0"); const hx = 560, hy = 900 - 26 * Math.sin(t * 2) - 560 * pull;
    at2(hx, -200, () => { const L = hy + 200; line([[0, 0], [0, L - 480]], C.cream, 9); g.beginPath(); g.moveTo(0, L - 490); g.lineTo(0, L - 60); g.bezierCurveTo(0, L + 170, 270, L + 170, 286, L - 110); g.lineWidth = 44; g.lineCap = "round"; g.strokeStyle = C.ink; if (rv > 0) g.globalAlpha *= clamp(rv); g.stroke(); g.lineWidth = 30; g.strokeStyle = "#C5C9E6"; g.stroke(); if (rv > 0) { poly([[288, L - 210], [232, L - 80], [276, L - 112], [324, L - 92]], C.ink); poly([[287, L - 184], [250, L - 100], [282, L - 126]], "#C5C9E6"); circ(0, L - 490, 24, C.ink); circ(0, L - 490, 12, "#C5C9E6"); } }, { r: sw * 0.5 });
    at2(hx, hy + 60, () => home(0, 60, 1.16, { t, flat: true, look: [-0.8, 0.5], mood: 1, open: 0.3, blink: blink(t, 0.2), roof: "#7B5BD6", roofS: "#5A3FB0" }), { r: sw }); const tg = pr(t, CHEAP - 0.1, 0.3, E.back), rr = 0.24 * Math.sin(t * 5) * (1 - 0.5 * rv); at2(hx + 112, hy - 62, () => { line([[0, -20], [0, 40]], C.ink, 6); poly([[-86, 74], [0, 28], [86, 74], [86, 196], [-86, 196]], C.ink); poly([[-76, 80], [0, 40], [76, 80], [76, 186], [-76, 186]], C.yel); circ(0, 70, 11, C.ink); text("CHEAP", 0, 128, 44, C.ink); text(rv > 0.5 ? "?" : "!", 0, 176, 48, C.coralS); }, { s: tg * 0.9, r: rr });
    const gy = GY + 4 - 560 * pull; bird("goose", 214 + 60 * pull, gy - (pull ? 0 : 20 * Math.abs(Math.sin(t * 6)) * (1 - rv)), { t, s: 1.7, look: rv > 0.5 ? [0.8, -0.9] : [0.8, -0.3], shock: rv * 0.9, open: 0.4 + 0.4 * rv, w: pull ? 1 + 0.6 * Math.sin(t * 24) : 0.6, air: pull ? 0.01 : 0, rot: -0.5 * pull }); if (pull > 0) { for (let i = 0; i < 4; i++) line([[160 + i * 40, gy + 30], [160 + i * 40, gy + 170 + 40 * (i % 2)]], "rgba(255,255,255,.65)", 8); } if (rv < 0.5) [0, 1, 2].forEach((i) => { const q = mod(t * 0.9 + i / 3, 1); at2(260 + 40 * i, 760 - 120 * q, () => { circ(-11, 0, 15, C.coral); circ(11, 0, 15, C.coral); poly([[-25, 5], [25, 5], [0, 32]], C.coral); }, { a: Math.sin(q * Math.PI), s: 0.9 }); });
    rect(-40, 1310, W + 80, 700, "#1A6E8E"); rect(-40, 1310, W + 80, 14, "#7CC2F8"); for (let i = 0; i < 7; i++) { const d = i % 2 ? -1 : 1, x = mod(i * 210 + d * t * 120, 1400) - 160, y = 1420 + (i * 71) % 420; at2(x, y, () => { ell(0, 0, 74, 42, RC[i % 4]); poly([[-56, 0], [-118, -40], [-118, 40]], RS[i % 4]); circ(34, -10, 13, "#FFF"); circ(37, -10, 7, C.ink); g.beginPath(); g.arc(50, 12, 12, 0.4, 2.2); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke(); }, { sx: d, sy: 1 }); } for (let i = 0; i < 12; i++) { const q = mod(t * 0.3 + rnd(i), 1); g.save(); g.globalAlpha *= 0.5; circ(rnd(i * 3) * W, 1920 - q * 580, 8 + 9 * rnd(i * 5), "#BFEFFF"); g.restore(); }
  }

  // ---------- 3: one hundred and twenty days ----------
  function days(t) {
    const h1 = hit(t, FALLS + 0.06, 0.6), aw = pr(t, w(3, 4) - 0.05, 0.4, E.back), sh = h1 + 0.8 * hit(t, REST, 0.5); g.save(); g.translate(8 * sh * Math.sin(t * 71), 12 * sh * Math.cos(t * 63)); bgd("vio"); ground(GY - 14, "#2C1A78", "#8E75E0"); const out = pr(t, w(3, 4) - 0.1, 0.4, E.io);
    const dn = pr(t, FALLS - 0.1, 0.16, E.in), hx = lerp(540, 150, out), hs = lerp(1.7, 0.86, out); at2(hx, GY + 2, () => { rect(-170, -60, 340, 62, "#7A3B12", 14); rect(-170, -66, 340, 28, "#A9572A", 12); hammer(-20 + 70 * (1 - dn), -150 - 210 * (1 - dn), 1.05, 1.57 - 0.95 * (1 - dn)); }, { s: hs }); ring(t, FALLS + 0.06, 540, GY - 70, 560, "#FFF6E3", 0.6); bits(t, FALLS + 0.06, 540, GY - 100, 18, { v: 1100, sz: 22, cs: [C.yel, "#FFF6E3"] });
    if (aw > 0) { const n = t < ONE ? 120 : Math.max(120 - Math.floor((t - ONE) * 5.5), 100); clock(430, GY + 6, 1.36 * aw, { t, look: [0.7, 0], mad: 0.7, ring: clamp(1 - (t - STARTS) / 0.8) * (t > STARTS - 0.4 ? 1 : 0), open: hit(t, STARTS, 0.8), hand: t > STARTS ? (t - STARTS) * 7 : 0 });
      const k = pr(t, ONE - 0.08, 0.3, E.back); if (k > 0) { const f = mod((t - ONE) * 5.5, 1); for (let i = 0; i < 6; i++) { const u = (t - ONE - i * 0.36) / 1.1; if (u > 0 && u < 1) at2(840 + 260 * u * (i % 2 ? 1 : -0.7), 640 - 200 * u + 560 * u * u, () => { rect(-62, -54, 124, 108, C.cream, 10); rect(-62, -54, 124, 28, C.coral, 10); text(String(120 - i * 2), 0, 38, 56, C.ink); }, { r: u * 4 * (i % 2 ? 1 : -1), a: 1 - u * u }); } at2(838, 700, () => { rect(-158, -150, 316, 330, C.ink, 26); rect(-146, -138, 292, 306, C.cream, 18); rect(-146, -138, 292, 84, C.coral, 18); rect(-146, -80, 292, 26, C.coral); [-80, 80].forEach((q) => rect(q - 11, -170, 22, 54, "#C5C9E6", 9)); text("DAYS LEFT", 0, -78, 44, "#FFF"); text(String(n), 0, 104, 158, C.ink); }, { s: k * (1 + 0.03 * (1 - f)), r: 0.02 * Math.sin(t * 6) }); } }
    const rs = pr(t, w(3, 12) - 0.05, 0.2, E.out), fall = pr(t, REST - 0.2, 0.2, E.in); if (rs > 0) { bird("goose", 890, GY + 6, { t, s: 1.15, f: -1, look: [0.3, -0.9], shock: 0.4 + 0.6 * fall, open: 0.5, sq: 0.22 * hit(t, REST, 0.6) }); at2(170, GY - 120 * 0, () => { 0; }); const sy = lerp(300, GY - 6, fall); if (t > REST - 0.22) at2(620, sy, () => { ell(0, 4, 150, 14, "rgba(20,10,60,.3)"); g.beginPath(); g.moveTo(-46, -232); g.quadraticCurveTo(-190, -120, -146, -10); g.quadraticCurveTo(0, 22, 146, -10); g.quadraticCurveTo(190, -120, 46, -232); g.closePath(); fill("#C98242"); rect(-60, -250, 120, 28, "#8A4F24", 12); poly([[-50, -250], [-74, -300], [0, -276], [74, -300], [50, -250]], "#C98242"); text("THE REST", 0, -88, 62, C.cream); text("RM", 0, -24, 56, C.yel); }, { sx: 1 + 0.12 * hit(t, REST, 0.4), sy: 1 - 0.14 * hit(t, REST, 0.4) }); }
    rect(-40, 1310, W + 80, 700, "#20105E"); rect(-40, 1310, W + 80, 14, "#573ABD"); [[1640, 5, 0.62], [1900, 4, 0.78]].forEach(([y, m, z], r) => { for (let i = 0; i < m; i++) clock(120 + i * (r ? 280 : 212), y, z, { t: t + i * 0.21, look: [0.4 * Math.sin(t * 2 + i), -0.9], mad: 0.3, ring: hit(t, STARTS, 0.9), hand: t * 3 + i, open: hit(t, STARTS, 0.8) }); }); g.restore();
  }

  // ---------- 4: no extension ----------
  function nomore(t) {
    const sl = pr(t, NOEXT - 0.12, 0.18, E.in), h = hit(t, NOEXT + 0.06, 0.6), a0 = t < NOEXT ? -0.7 + 0.1 * Math.sin(t * 24) : -0.7 + (t - NOEXT) * 7, bk = pr(t, LAW - 0.35, 0.4, E.back); g.save(); g.translate(9 * h * Math.sin(t * 70), 13 * h * Math.cos(t * 61)); bgd("sun"); ground(GY - 14, "#D97B12", "#FFDD88");
    clock(290, GY + 6, 1.32, { t, look: [0.9, sl ? 0 : -0.3], mad: 1, open: sl ? 0.8 : 0.1, ring: sl, hand: a0 }); if (!sl) { bird("goose", 372, 752, { t, s: 1.1, f: -1, look: [0.8, 0.2], shock: 0.3, open: 0.6, w: 1 + 0.4 * Math.sin(t * 22), air: 0.01, rot: 0.25 + 0.06 * Math.sin(t * 24) }); for (let i = 0; i < 3; i++) { const q = mod(t * 1.7 + i / 3, 1); ell(420 + i * 30, 600 + q * 170, 7, 13, "#8FD8FF"); } } else { const u = t - NOEXT; at2(372 + 640 * u, 752 - 520 * u + 1500 * u * u, () => bird("goose", 0, 60, { t, s: 1.16, look: [0, 0], shock: 1, open: 1, w: 1.2, air: 0.01 }), { r: u * 8 }); }
    if (bk > 0) at2(790, lerp(1500, GY, bk), () => { ell(0, 4, 230, 16, "rgba(20,10,60,.25)"); rect(-206, -470, 412, 470, C.ink, 22); rect(-196, -460, 392, 450, "#8E2340", 16); rect(-196, -460, 46, 450, "#6B1730", 12); rect(-150, -34, 340, 20, C.cream, 5); rect(-118, -430, 280, 104, C.yel, 12); text("THE LAW", 22, -360, 58, C.ink); at2(22, -196, () => face({ skin: "#B73A5B", look: [-0.8, 0], mood: -1, lid: 0.3, open: sl ? 0.7 : 0.1 }), { s: 1.6 }); }, { sq: 0 });
    if (sl > 0) stamp("NO EXTENSION", 540, 660, 104, "#D7263D", sl, -0.08); ring(t, NOEXT + 0.06, 540, 660, 640, "#FFF6E3"); rect(-40, 1310, W + 80, 700, "#C2660C"); rect(-40, 1310, W + 80, 14, "#FFBA3F"); [[1640, 5, 0.62], [1900, 4, 0.78]].forEach(([y, m, z], r) => { for (let i = 0; i < m; i++) clock(120 + i * (r ? 280 : 212), y, z, { t: t + i * 0.21, look: [0.2, -0.9], mad: 1, lean: 0.14 * Math.sin(t * 9) * (sl ? 1 : 0.2), hand: t * 4 + i, open: sl * 0.5 }); }); g.restore();
  }

  // ---------- 5: one day late ----------
  function late(t) {
    const tp = pr(t, TEN - 0.25, 0.4, E.io), g1 = pr(t, w(5, 6) - 0.12, 0.8, E.in); bgd("teal"); g.save(); g.translate(0, 0); rect(-40, 560, W + 80, 190, "#0B7F86"); for (let r = 0; r < 3; r++) for (let i = 0; i < 16; i++) circ(i * 74 + (r % 2) * 36 - 10, 600 + r * 58 - 9 * Math.abs(Math.sin(t * 7 + i * 1.7 + r)), 21, RC[(i + r) % 4]); rect(-40, 740, W + 80, 26, C.cream); ground(766, "#E0663E", "#FFF6E3"); [850, 940].forEach((y) => rect(-40, y, W + 80, 8, "#FFD0B0")); rect(-40, GY + 30, W + 80, 8, "#FFD0B0");
    rect(540, 520, 24, GY - 500, C.ink, 8); rect(980, 520, 24, GY - 500, C.ink, 8); rect(528, 510, 490, 104, C.ink, 14); rect(538, 520, 470, 84, C.cream, 10); for (let i = 0; i < 12; i++) [0, 1].forEach((j) => rect(538 + i * 39.2, 520 + ((i + j) % 2 ? 0 : 0) + j * 14, 39.2, 14, (i + j) % 2 ? C.ink : "#FFF")); text("DAY 120", 773, 592, 50, C.ink);
    const trip = pr(t, LATE - 0.15, 0.35, E.in), gx = keys(t, [[0, 40], [w(5, 0) - 0.4, 210, 1.0]], E.out) + 70 * trip; if (tp < 1) bird("goose", gx, GY + 12 - (trip ? 40 * Math.sin(trip * Math.PI) : 40 * Math.abs(Math.sin(t * 13))), { t, s: 1.6, look: t > GONE - 0.2 ? [0.7, -0.9] : [0.9, 0], shock: 0.4 + trip * 0.6, open: 0.7, w: 0.9 + 0.6 * Math.sin(t * 24) * (1 - trip), rot: trip * 1.25 });
    const pg = pr(t, LATE - 0.3, 0.3, E.back); sign("DAY 121", gx + 40, 700, 62, "#FF2D46", "#FFF", { s: pg * (1 - tp), r: -0.05 + 0.05 * Math.sin(t * 7) }); const px = lerp(620, 960, g1), py = lerp(960, 380, g1); if (g1 < 1 && tp < 1) pig(px, py - (g1 ? 0 : 0), 0.98, { t, fly: t > DEPO - 0.05 ? 1 : 0, tag: "DEPOSIT", r: -0.2 * g1 }); if (g1 > 0 && g1 < 0.9) for (let i = 0; i < 4; i++) coin(px - 130 - i * 46, py + 80 + i * 44, 24, Math.cos(t * 9 + i)); g.restore();
    if (tp > 0) { g.save(); g.translate(0, -(1 - tp) * 900); g.fillStyle = "rgba(9,60,70,.0)"; rect(60, 500, 960, 540, C.ink, 40); rect(74, 514, 932, 512, "#FFF6E3", 30); text("STARTING PRICE", 540, 606, 66, C.ink); const tk = pr(t, w(5, 9), 0.35, E.back), aw = pr(t, PRICE - 0.05, 0.7, E.in); for (let i = 0; i < 10; i++) { const k = pr(t, TEN - 0.05 + i * 0.05, 0.25, E.back), x = 196 + (i % 5) * 172, y = 712 + Math.floor(i / 5) * 178, me = i === 9; if (k > 0) { if (me && tk > 0) { circ(x, y, 74, "#F3DDB8"); at2(x + 160 * aw, y - 30 * tk - 700 * aw * aw, () => { const wv = Math.sin(t * 24); if (tk > 0.2) [-1, 1].forEach((q) => poly([[q * 50, 0], [q * 150, -70 + 60 * wv], [q * 112, -12 + 30 * wv], [q * 148, 8 + 44 * wv], [q * 52, 30]], "#CFC9EE")); coin(0, 0, 78, 1, "10%"); }, { s: 1 + 0.12 * tk }); } else coin(x, y, 68 * k, 1); } } g.restore(); }
    bidders(t, "#0A5E68", "#22B8B2", { hop: t < GONE, shock: t > LATE ? 0.9 : 0, open: 0.5, look: [0.5, -0.9] });
  }

  // ---------- 6: the old owner's loan ----------
  function loan(t) {
    const n = pr(t, HELPS, LOAN - HELPS + 0.1, E.lin), pf = hit(t, LOAN + 0.05, 0.6), R0 = lerp(196, 84, n); bgd("dusk"); ground(GY - 14, "#4B2363", "#AD5FA5"); home(925, GY + 2, 1.0, { t, look: [-0.8, -0.4], mood: -0.2, roof: "#5A3FB0", roofS: "#3F2A86", blink: blink(t, 0.7) }); sign("AUCTION", 905, GY - 372, 44, C.coral, "#FFF", { r: 0.05 });
    const ux = keys(t, [[0, -200], [w(6, 0) - 0.3, 150, 1.2]], E.out), uy = 650 + 16 * Math.sin(t * 4); const bx = 440, by = GY - R0 + 6; line([[bx + R0 * 0.8, GY - 30], [bx + R0 + 60, GY - 8], [752, GY - 16]], "#8E93B8", 15); circ(bx, by + 8, R0, "rgba(20,10,60,.35)"); circ(bx, by, R0, C.ink); circ(bx, by, R0 - 10, "#474DA3"); ell(bx - R0 * 0.36, by - R0 * 0.42, R0 * 0.26, R0 * 0.16, "#7A82B8", -0.6); text("LOAN", bx, by + R0 * 0.12, R0 * 0.52, C.cream); at2(bx, by + R0 * 0.42, () => 0); ring(t, LOAN + 0.05, bx, GY - 40, 320, "#FFF6E3"); if (n > 0) puff(t, LOAN, bx, by, 170, "#D98AC9");
    bird("hornbill", 770, GY + 4, { t, s: 1.5, f: -1, look: [0.8, t > HELPS ? 0.1 : -0.6], lid: n > 0 ? 0 : 0.42, open: n > 0.6 ? 0.6 : 0.1, w: n > 0.6 ? 0.5 + 0.4 * Math.sin(t * 13) : 1.8, air: n > 0.9 ? 18 * Math.abs(Math.sin(t * 9)) : 0 }); if (n <= 0) for (let i = 0; i < 2; i++) { const q = mod(t * 0.9 + i / 2, 1); ell(706, 830 + q * 130, 7, 13, "#8FD8FF"); }
    pig(ux + 60, uy, 1.02, { t, fly: 1, tag: "DEPOSIT", r: 0.34 * pr(t, HELPS - 0.2, 0.3) }); if (t > HELPS - 0.05) for (let i = 0; i < 8; i++) { const q = (t - HELPS - i * 0.15) / 0.42; if (q > 0 && q < 1) coin(lerp(ux + 170, bx + 20 * Math.sin(i * 3), q), lerp(uy + 60, by - R0 + 10, q * q), 30, Math.cos(q * 12 + i)); }
    village(t, "#3A1C55", { fn: (i, r) => ({ mood: n > 0.8 ? 1 : 0.2, air: n > 0.95 ? 14 * Math.abs(Math.sin(t * 8 + i)) : 0 }) });
  }

  // ---------- 7: the bank first, then your hand ----------
  function bank(t) {
    const nx = pr(t, w(7, 6) - 0.18, 0.4, E.io); if (nx < 1) { g.save(); g.translate(-W * nx, 0); bgd("mint"); ground(GY - 14, "#12805F", "#74DDB5"); const yes = pr(t, FIRST - 0.05, 0.16, E.out); at2(740, GY, () => { rect(-300, -28, 600, 30, "#E3CDA8", 6); rect(-270, -330, 540, 304, "#FFF1D6", 8); [-226, -130, 130, 226].forEach((q) => { rect(q - 24, -326, 48, 300, "#FFF", 8); rect(q + 6, -326, 18, 300, "#E3CDA8", 6); }); rect(-96, -230, 192, 204, "#5A3FB0", 12); clip(() => box(-96, -230, 192, 204, 12), () => robot(0, 100, 0.72, { t, nob: true, look: [-0.7, 0.2], lamp: C.yel })); poly([[-310, -326], [0, -480], [310, -326]], C.navy); text("BANK", 0, -354, 74, C.yel); });
      bird("goose", 224, GY + 6, { t, s: 1.7, look: [0.8, -0.1], open: yes ? 0.5 : 0.25 + 0.3 * Math.abs(Math.sin(t * 11)), w: yes ? 0.5 + 0.4 * Math.sin(t * 13) : 1.6 }); sheet(452, 760, 220, 270, pr(t, w(7, 1), 0.3, E.back) * (1 + 0.05 * hit(t, FIRST, 0.4)), 0.05, "LOAN", () => { [0, 1, 2].forEach((i) => rect(-84, -28 + i * 34, i === 2 ? 100 : 168, 14, "#CFC9EE", 7)); }, "#12805F"); stamp("YES", 456, 800, 84, "#12805F", yes, -0.18); lowerv(t, "#0E6A4F", "#4AC99B"); g.restore(); }
    if (nx > 0) { g.save(); g.translate(W * (1 - nx), 0); const up = pr(t, RAISE - 0.05, 0.3, E.back); bgd("warm"); ground(GY - 14, "#C9543C", "#FFB08A"); home(800, GY + 2, 1.28, { t, look: [-0.8, -0.2], mood: 1, open: 0.4, roof: "#22B08C", roofS: "#178268", blink: blink(t, 0.4) }); glow(300, 620, 300, "#FFF6E3", 0.5 * up); clock(520, GY + 4, 0.62, { t, look: [-0.6, -0.3], mad: 0, hand: t }); paddle(420, lerp(920, 660, up), "1", 1.4 * clamp(up + 0.2), 0.06 * Math.sin(t * 8)); line([[330, 880], [416, lerp(1020, 780, up)]], "#CFC9EE", 38); bird("goose", 262, GY + 6, { t, s: 1.8, look: [0.7, -0.5], open: 0.5 * up, w: 0.4 }); confetti(t, HAND, 420, 640, 26, { seed: 6 }); bidders(t, "#8E2C3A", "#FF8A6B", { up: (i, r) => 0, look: [0.4, -0.9], open: up * 0.4 }); g.restore(); }
  }
  const lowerv = (t, c, l) => { rect(-40, 1310, W + 80, 700, c); rect(-40, 1310, W + 80, 14, l); [[1650, 5, 1.0], [1880, 4, 1.2]].forEach(([y, m, z], r) => { for (let i = 0; i < m; i++) { const x = 130 + i * (r ? 280 : 210); pig(x, y - 80 * z - 16 * Math.abs(Math.sin(t * 5 + i + r)), 0.74 * z, { t: t + i, f: x > 540 ? -1 : 1 }); } }); };

  // ---------- words, order ----------
  const HEADS = [
    [0, NOW - 0.1, "YOU WON THIS HOUSE", 112, C.cream, { sub: "Now, run!", sc: C.yel, ss: 98, p: 0.2 }], [NOW, w(2, 0) - 0.3, "NOW, RUN!", 150, C.yel, { p: RUN }],
    [w(2, 0) + 0.02, BUT - 0.08, "AUCTION HOMES", 108, C.cream, { sub: "can look cheap", at: w(2, 2), ss: 88 }], [BUT, w(3, 0) - 0.3, "BUT HERE’S", 116, C.cream, { sub: "the catch", at: w(2, 7), ss: 102, p: CATCH }],
    [w(3, 0) + 0.02, w(3, 4) - 0.08, "THE HAMMER FALLS", 100, C.cream, { p: FALLS }], [w(3, 4), ONE - 0.08, "A CLOCK STARTS", 108, C.yel, { p: STARTS }], [ONE, w(4, 0) - 0.3, "120 DAYS", 138, C.cream, { sub: "to pay the rest", at: w(3, 12), ss: 82 }],
    [w(4, 0) + 0.02, w(4, 3) - 0.08, "NEED MORE TIME?", 106, C.cream], [w(4, 3), w(5, 0) - 0.3, "THE LAW SAYS", 112, C.cream, { p: NOEXT }],
    [w(5, 0) + 0.02, w(5, 3) - 0.06, "ONE DAY LATE", 118, C.cream], [w(5, 3), TEN - 0.08, "YOUR DEPOSIT", 114, C.cream, { sub: "is gone", at: w(5, 6), ss: 100 }], [TEN, w(6, 0) - 0.3, "10 PERCENT", 130, C.yel, { sub: "of the starting price", at: w(5, 10), sc: C.cream, ss: 76 }],
    [w(6, 0) + 0.02, w(6, 5) - 0.08, "GUESS WHERE?", 112, C.cream, { p: GOES }], [w(6, 5), w(7, 0) - 0.3, "IT PAYS OFF", 114, C.yel, { sub: "the old owner’s loan", at: w(6, 9), sc: C.cream, ss: 78 }],
    [w(7, 0) + 0.02, w(7, 6) - 0.1, "BANK FIRST", 128, C.yel, { p: FIRST }], [w(7, 6), FOL - 0.3, "THEN RAISE", 114, C.cream, { sub: "your hand", at: w(7, 8), ss: 98 }],
  ];
  const NOTES = [
    [w(3, 4), w(4, 0) - 0.35, ["Court and land office auctions.", "Other auctions have their own terms."]],
    [w(4, 3), w(5, 0) - 0.35, ["“No extension of the period.”", "National Land Code, Sections 257, 263."]],
    [TEN, w(6, 0) - 0.35, ["The starting, or reserve, price."]],
    [w(6, 5), w(7, 0) - 0.35, ["After the costs of the sale.", "Section 267A."]],
    [w(7, 1), FOL - 0.35, ["Peninsular Malaysia. Not legal advice."]],
  ];
  film(hook, [[w(2, 0), catchit], [w(3, 0), days], [w(4, 0), nomore, 0, 1], [w(5, 0), late], [w(6, 0), loan], [w(7, 0), bank, 0, 1], [FOL, (q) => hook(q - F), 0, -1, 0.5]]);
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
