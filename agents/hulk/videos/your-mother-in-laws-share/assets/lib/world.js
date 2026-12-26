// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best.
// She paints her part of the living room -> half, half, and no will -> his half rolls away -> the law cuts a cake -> no children, a bigger slice -> the whole home, even the kitchen -> two wills -> loops.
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
  const MIL = w(1, 1), OWN = w(1, 3), PART = w(1, 4), HOW = w(1, 9), BUY = w(2, 4), H1 = w(2, 7), H2 = w(2, 8), GONE = w(2, 13), NEVER = w(2, 16), WILL0 = w(2, 19), COMES = w(3, 4), DOESNT = w(3, 8);
  const CUTS4 = w(4, 2), CAKE = w(4, 6), KIDS = w(4, 7), YOU4 = w(4, 11), HIS4 = w(4, 16), PAR = w(4, 20), NOKID = w(5, 1), MORE = w(5, 7), HALF5 = w(5, 8), CO = w(6, 6), WHOLE = w(6, 10), YES = w(6, 12), KIT = w(6, 15), PAPERW = w(7, 6), WILL = w(7, 8), WRITE = w(7, 10), BOTH = w(7, 12);

  // ---------- the mother-in-law, half a house, a cake ----------
  const sofa = (x, y, s, c = C.coral, cs = C.coralS) => at2(x, y, () => { ell(0, 4, 190, 14, "rgba(20,10,60,.25)"); [-130, 130].forEach((q) => rect(q - 10, -26, 20, 28, "#7A3B12", 5)); rect(-150, -170, 300, 120, cs, 34); rect(-138, -164, 134, 90, c, 26); rect(4, -164, 134, 90, c, 26); rect(-140, -86, 280, 66, c, 18); rect(-140, -40, 280, 22, cs, 10); [-1, 1].forEach((q) => rect(q * 158 - 32, -122, 64, 106, c, 28)); }, { s });
  const lampf = (x, y, s, on = 1) => at2(x, y, () => { ell(0, 2, 52, 9, "rgba(20,10,60,.25)"); if (on) glow(0, -300, 190, "#FFE08A", 0.55); rect(-6, -270, 12, 266, "#8A4F24", 5); rect(-44, -14, 88, 16, "#7A3B12", 8); poly([[-40, -350], [40, -350], [74, -250], [-74, -250]], C.yel); poly([[14, -350], [40, -350], [74, -250], [30, -250]], C.yelS); }, { s });
  const fridge = (x, y, s) => at2(x, y, () => { ell(0, 4, 100, 12, "rgba(20,10,60,.25)"); rect(-84, -330, 168, 334, "#BDE8F4", 18); rect(44, -330, 40, 334, "#8CC9DE", 18); rect(-84, -212, 168, 8, "#5E9DB8"); rect(-66, -300, 12, 64, "#5E9DB8", 6); rect(-66, -186, 12, 90, "#5E9DB8", 6); rect(-20, -170, 46, 54, C.cream, 4); rect(-12, -300, 30, 30, C.coral, 6); }, { s });
  function mil(x, y, s, o = {}) { const t = o.t || 0, br = Math.sin(t * 2.6 + 6.5) * 0.012, sq = (o.sq || 0) + br, hc = o.hair || "#C5C9E6", hs = o.hairS || "#9A9FC6"; at2(x, y - (o.air || 0), () => {
      const hair = () => { circ(-2, -196, 25, hs); circ(-4, -199, 21, hc); }; hair(); bird("hornbill", 0, 0, { t, ...o, s: 1, f: 1, air: 0, rot: 0 });
      at2(0, 0, () => { g.beginPath(); g.moveTo(-28, -138); g.quadraticCurveTo(-24, -184, 14, -184); g.quadraticCurveTo(34, -182, 38, -166); g.quadraticCurveTo(10, -170, -2, -148); g.quadraticCurveTo(-10, -132, -28, -138); g.closePath(); fill(hc); [18, 25].forEach((r, i) => { g.beginPath(); g.arc(26, -136, 22, 0, TAU); g.lineWidth = i ? 5 : 9; g.strokeStyle = i ? C.yel : C.ink; g.stroke(); }); line([[4, -138], [-22, -142]], C.yel, 5); for (let i = 0; i < 6; i++) { const a = lerp(2.5, 0.45, i / 5); circ(14 + Math.cos(a) * 42, -110 + Math.sin(a) * 22, 8.5, "#FFFDF6"); } }, { sx: 1 + sq * 0.7, sy: 1 - sq });
      if (o.bag) at2(34, -52, () => { g.beginPath(); g.arc(0, -24, 20, Math.PI, 0); g.lineWidth = 7; g.strokeStyle = "#8E2340"; g.stroke(); rect(-34, -26, 68, 50, C.coral, 10); rect(-34, -26, 68, 16, C.coralS, 8); circ(0, -10, 7, C.yel); }, { r: 0.12 * Math.sin(t * 5) });
    }, { sx: s * (o.f || 1), sy: s, r: o.rot || 0 }); }
  const mils = (t, c, l, o = {}) => { rect(-40, 1310, W + 80, 700, c); rect(-40, 1310, W + 80, 14, l); [[1610, 5, 1.06], [1880, 4, 1.34]].forEach(([y, n, z], r) => { for (let i = 0; i < n; i++) { const x = 112 + i * (r ? 286 : 214), h = [["#C5C9E6", "#9A9FC6"], ["#D98A4F", "#A9572A"], ["#8A5FD0", "#6A44AE"]][(i + r) % 3]; mil(x, y - (o.hop ? 26 * Math.abs(Math.sin(t * 7 + i)) : 0), z, { t: t + 40 + i, f: x > 540 ? -1 : 1, look: [0.4, -0.8], bag: (i + r) % 2 === 0, hair: h[0], hairS: h[1], open: o.talk ? 0.6 * Math.abs(Math.sin(t * 9 + i * 1.7)) : 0 }); } }); };
  const halfHome = (x, y, s, side, o = {}) => { g.save(); g.beginPath(); g.rect(side < 0 ? x - 500 : x, y - 900, 500, 1000); g.clip(); home(x, y, s, o); g.restore(); };
  const frac = (n, x, y, s, c = C.cream, k = 1) => at2(x, y, () => { big("1", 0, -8, 76, c); line([[-38, 14], [38, 14]], C.ink, 22); line([[-34, 14], [34, 14]], c, 10); big(String(n), 0, 88, 76, c); }, { s: s * k });
  function wedge(x, y, r, a0, a1, o = {}) { const m = (a0 + a1) / 2, d = o.out || 0; at2(x + Math.cos(m) * d, y + Math.sin(m) * d, () => { // a slice of cake seen from above
      const p = (q) => { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, q, a0, a1); g.closePath(); }; g.save(); g.translate(0, 34); p(r); fill("#A9572A"); g.restore(); g.save(); g.translate(0, 18); p(r); fill("#D98A4F"); g.restore(); p(r); fill("#FFB9CB"); g.lineWidth = 10; g.lineJoin = "round"; g.strokeStyle = "#FFF6E3"; g.stroke(); clip(() => p(r), () => { g.beginPath(); g.arc(0, 0, r * 0.98, 0, TAU); g.lineWidth = 40; g.strokeStyle = "#FF8FAB"; g.stroke(); });
      const n = Math.round((a1 - a0) / TAU * 12); for (let i = 0; i < n; i++) { const a = a0 + (i + 0.5) / n * (a1 - a0); circ(Math.cos(a) * r * 0.84, Math.sin(a) * r * 0.84 + 4, 22, "#8E2340"); circ(Math.cos(a) * r * 0.84, Math.sin(a) * r * 0.84, 21, C.coral); circ(Math.cos(a) * r * 0.84 - 6, Math.sin(a) * r * 0.84 - 7, 6, "#FFF"); } if (o.fn) at2(Math.cos(m) * r * 0.46, Math.sin(m) * r * 0.46, o.fn);
    }); }
  const plate = (x, y, r) => { ell(x, y + 44, r + 46, r + 40, "rgba(20,10,60,.28)"); circ(x, y + 26, r + 44, "#CFC9EE"); circ(x, y + 18, r + 44, "#FFFDF6"); circ(x, y + 18, r + 24, "#E3DEF5"); };
  const pan = (x, y, s, t) => at2(x, y, () => { [0, 1, 2].forEach((i) => { const q = mod(t * 0.7 + i / 3, 1); circ(-40 + i * 40 + 12 * Math.sin(t * 3 + i), -120 - 130 * q, 26 + 22 * q, "rgba(255,255,255," + 0.45 * Math.sin(q * Math.PI) + ")"); }); [-1, 1].forEach((q) => rect(q * 118 - 22, -84, 44, 20, C.ink, 9)); rect(-108, -110, 216, 116, C.ink, 22); rect(-98, -100, 196, 98, C.coral, 18); rect(-98, -100, 46, 98, C.coralL, 18); ell(0, -102, 108, 22, C.ink); ell(0, -104, 94, 15, "#FFC48F"); [-40, 0, 40].forEach((q, i) => circ(q, -106 + 3 * Math.sin(t * 8 + i), 9, i % 2 ? "#6BD98F" : C.yel)); }, { s });
  const kidsb = (t, x, y, s, o = {}) => [0, 1].forEach((i) => bird(i ? "hornbill" : "goose", x + i * 118 * s, y - 16 * Math.abs(Math.sin(t * 8 + i)), { t: t + i, s: s * (i ? 0.92 : 0.96), look: [0.7, -0.4], open: 0.5, w: 0.5 + 0.4 * Math.sin(t * 13 + i), ...o }));

  // ---------- 1: her quarter ----------
  function hook(t) {
    const k = pr(t, OWN - 0.15, 0.7, E.io), mn = pr(t, w(1, 7) - 0.05, 0.22, E.back), T = t + 31, ex = lerp(1110, 700, k); bgd("teal"); cloud(80, 560, 0.6, "#D8FBF4"); poly([[16, 640], [150, 510], [930, 510], [1064, 640]], C.coral); [0, 1, 2].forEach((i) => line([[52 + i * 40, 606 - i * 38], [1028 - i * 40, 606 - i * 38]], C.coralS, 7)); rect(46, 636, 988, GY - 636, C.ink, 6); clip(() => box(58, 646, 964, GY - 646, 4), () => {
      rect(58, 646, 964, 420, "#FFF1D6"); for (let i = 0; i < 8; i++) rect(80 + i * 130, 646, 40, 420, "#FFE7BE"); rect(ex, 640, 400, 430, "#7B5BD6"); for (let i = 0; i < 4; i++) rect(ex + 30 + i * 104, 640, 34, 430, "#8E75E0"); if (k > 0) for (let i = 0; i < 9; i++) rect(ex - 7, 650 + i * 46, 14, 28, C.ink, 4);
      rect(118, 690, 150, 116, "#8A4F24", 8); rect(128, 700, 130, 96, "#BFEFFF"); at2(193, 790, () => { bird("goose", -26, 0, { t: T, s: 0.4, legs: false, look: [0.9, 0] }); bird("hornbill", 32, 0, { t: T, s: 0.4, f: -1, legs: false, look: [0.9, 0] }); }); });
    sofa(310, GY + 2, 1.22, "#22B08C", "#178268"); const sh = k > 0.2; bird("goose", 330, GY - 70 - (sh ? 18 * Math.abs(Math.sin(t * 11)) * (t < HOW ? 1 : 0.4) : 0), { t: T, s: 1.55, look: [0.9, 0], legs: false, shock: sh ? 1 : 0, open: sh ? 0.7 : 0.1, w: sh ? 0.7 + 0.5 * Math.sin(t * 20) : -0.3 }); if (!sh) at2(452, 838, () => { rect(-30, -34, 60, 50, "#FFFDF6", 10); g.beginPath(); g.arc(32, -8, 13, -1.4, 1.4); g.lineWidth = 8; g.strokeStyle = "#FFFDF6"; g.stroke(); ell(0, -34, 28, 7, "#A9572A"); });
    ground(GY - 4, "#2E9E66", "#7FE0A0"); rect(46, GY - 4, 988, 22, "#8A4F24", 4); const mx = lerp(930, 860, k), mu = pr(t, MIL - 0.3, 0.4, E.back); mil(mx, GY + 4, 1.72, { t: T, f: -1, look: [0.8, k > 0 && k < 1 ? -0.4 : 0], open: 0.2 + 0.5 * Math.abs(Math.sin(t * 8)) * (t < w(1, 8) ? 1 : 0.5), w: k > 0 ? 0.2 : -0.5 + 0.12 * Math.sin(t * 6), sq: 0.12 * hit(t, MIL, 0.4) * mu }); const rx = ex + 10, ry = 760 + 90 * Math.sin(t * 13) * (k > 0 && k < 1 ? 1 : 0); if (k < 1) at2(rx, ry, () => { line([[70, 60], [0, 0]], "#8A4F24", 14); rect(-34, -72, 60, 130, C.ink, 16); rect(-27, -65, 46, 116, "#8E75E0", 12); }, {});
    if (mn > 0) sign("HERS", 866, 596, 84, C.yel, C.ink, { s: mn * (1 + 0.06 * hit(t, HOW, 0.4)), r: -0.05 + 0.02 * Math.sin(t * 5) }); mils(t, "#1C7A4C", "#4BC27A", { talk: 1, hop: 0 });
  }

  // ---------- 2: half, half, gone ----------
  function couple(t) {
    const a = pr(t, H1 - 0.05, 0.25, E.back), b = pr(t, H2 - 0.05, 0.25, E.back), up = clamp((t - w(2, 11) + 0.1) / 1.9), dk = pr(t, w(2, 9) - 0.1, 0.5), pp = pr(t, NEVER - 0.2, 0.3, E.back); g.save(); bgd("blue"); g.globalAlpha = dk; bgd("dusk"); g.restore(); cloud(150, 560, 0.7, mix("#E4F3FF", "#C98AD0", dk)); cloud(950, 610, 0.6, mix("#E4F3FF", "#C98AD0", dk)); if (up > 0) { g.save(); g.globalAlpha *= 0.4 * clamp(up * 3); poly([[800, 470], [980, 470], [1090, GY], [740, GY]], "#FFF0B8"); g.restore(); }
    home(540, GY - 6, 1.62, { t, look: [dk ? -0.5 : 0, dk ? 0.4 : 0], mood: dk ? -0.6 : 1, blink: blink(t, 0.4), roof: "#22B08C", roofS: "#178268", sq: 0.16 * hit(t, BUY, 0.5) }); ground(GY - 14, mix("#2E9E66", "#4A2C76", dk), mix("#7FE0A0", "#8D4A9C", dk)); if (a > 0) for (let i = 0; i < 11; i++) rect(534, 500 + i * 50, 12, 30, C.yel, 5);
    if (a > 0) frac(2, 420, 640, 0.95, C.cream, a); if (b > 0) frac(2, 660, 640, 0.95, dk > 0.5 ? C.yel : C.cream, b * (1 + 0.1 * Math.sin(t * 7) * dk));
    bird("goose", 176, GY + 6, { t, s: 1.72, look: [0.9, up ? -0.7 : 0], lid: up > 0.3 ? 0.35 : 0, open: up ? 0 : 0.3, w: up ? -0.5 + 0.2 * Math.sin(t * 6) : 0.7 + 0.4 * Math.sin(t * 14) }); if (up > 0.2) [0, 1].forEach((i) => { const q = mod(t * 0.8 + i / 2, 1); ell(262 + 10 * i, 730 + 150 * q, 8, 13, "#8FD8FF"); }); if (dk < 0.5) key(300, 846, 0.95, -0.5 + 0.1 * Math.sin(t * 8));
    const hy = GY + 6 - 276 * E.io(up), fly = up > 0 ? 1 : 0, hs = lerp(1.6, 1.3, E.io(up)); if (fly) { cloud(884, hy + 20, 0.8, "#FFF6E3"); } bird("hornbill", 890, hy, { t, s: hs, f: -1, look: [0.8, fly ? 0.7 : 0], legs: !fly, w: fly ? 0.1 + 0.7 * Math.sin(t * 6) : 0.7 + 0.4 * Math.sin(t * 14), open: fly ? 0 : 0.3 }); if (fly) { g.beginPath(); g.ellipse(876, hy - 196 * hs, 50, 15, -0.05, 0, TAU); g.lineWidth = 13; g.strokeStyle = C.yel; g.stroke(); }
    if (pp > 0) sheet(540, 800, 300, 350, pp, -0.05, "HIS WILL", () => { [0, 1, 2, 3].forEach((i) => rect(-114, -66 + i * 44, 228, 8, "#E3DEF5", 4)); if (t > WILL0 - 0.05) stamp("BLANK", 0, 40, 72, "#D7263D", pr(t, WILL0 - 0.05, 0.16, E.out), -0.18); }, "#5A3FB0"); mils(t, mix("#1C7A4C", "#3A1C63", dk), mix("#4BC27A", "#8D4A9C", dk));
  }

  // ---------- 3: his half does not come ----------
  function think(t) {
    const c = pr(t, COMES - 0.3, DOESNT - COMES + 0.25, E.lin), no = pr(t, DOESNT - 0.05, 0.2, E.back), bk = pr(t, DOESNT + 0.12, 0.5, E.io), hx = lerp(lerp(900, 610, c), 770, bk), roll2 = (c < 1 ? c : -bk) * 9; bgd("sun"); ground(GY - 14, "#F2951B", "#FFDD88"); 
    halfHome(480, GY - 6, 1.42, -1, { t, look: [0.9, 0], mood: 1, shock: no * 0.7, blink: blink(t, 0.4), roof: "#22B08C", roofS: "#178268" }); at2(0, -18, () => { halfHome(hx, GY - 28, 1.42, 1, { t, look: [no ? 0.9 : -0.9, 0], mood: 1, shock: no * 0.7, blink: blink(t, 0.4), roof: "#22B08C", roofS: "#178268", flat: true }); rect(hx - 8, GY - 40, 330, 24, "#7A3B12", 8); [50, 260].forEach((q) => { circ(hx + q, GY + 8, 30, C.ink); at2(hx + q, GY + 8, () => { circ(0, 0, 14, "#C5C9E6"); rect(-13, -4, 26, 8, "#8E93B8"); }, { r: roll2 }); }); }); tag("HIS HALF", hx + 160, 596, 50, C.ink, C.yel); bird("goose", 150, GY + 10, { t, s: 1.6, look: [0.9, -0.1], open: no ? 0.8 : 0.3, shock: no, w: no ? 1.6 : 0.1 + 0.3 * Math.sin(t * 11) }); if (no > 0) { cross(lerp(545, 610, bk), 800, 2.3 * no); if (bk < 1) puff(t, DOESNT, hx - 10, GY, 90, "#FFF0B8"); } mils(t, "#D97B12", "#FFBA3F", { talk: no });
  }

  // ---------- 4: cut like a cake ----------
  const PY = 762, PR = 218;
  function cake(t) {
    const kf = clamp((t - CUTS4 + 0.25) / (CAKE - CUTS4 + 0.35)), a = pr(t, KIDS - 0.08, 0.3, E.back), b = pr(t, YOU4 - 0.05, 0.3, E.back), c = pr(t, HIS4 - 0.05, 0.3, E.back); bgd("red"); g.save(); g.globalAlpha *= 0.25; for (let i = 0; i < 12; i++) { const q = i / 12 * TAU + t * 0.25; poly([[540, PY], [540 + Math.cos(q) * 1300, PY + Math.sin(q) * 1300], [540 + Math.cos(q + 0.26) * 1300, PY + Math.sin(q + 0.26) * 1300]], "#FF7A93"); } g.restore();
    plate(540, PY, PR); const lab = (n) => () => frac(n, 0, -30, 0.72); wedge(540, PY, PR, Math.PI / 2, Math.PI * 1.5, { out: 46 * a, fn: a > 0 ? lab(2) : null }); wedge(540, PY, PR, -Math.PI / 2, 0, { out: 46 * b, fn: b > 0 ? lab(4) : null }); wedge(540, PY, PR, 0, Math.PI / 2, { out: 46 * c, fn: c > 0 ? lab(4) : null });
    if (a < 0.4) sign("HIS HALF", 540, PY, 64, C.cream, C.ink, { s: 1 - a, r: -0.05 }); if (kf > 0 && a < 1) { const p = kf < 0.5 ? [540, lerp(PY - 330, PY + 170, E.io(kf * 2))] : [lerp(560, 860, E.io(kf * 2 - 1)), PY]; at2(p[0], p[1] - 60, () => { poly([[-16, 60], [-16, -190], [30, -160], [16, 60]], "#C5C9E6"); poly([[-16, 60], [-16, -190], [0, -180], [2, 60]], "#FFFDF6"); rect(-24, -330, 52, 148, C.ink, 18); rect(-16, -322, 36, 132, "#8E2340", 14); }, { r: 0.1 * Math.sin(t * 30), a: 1 - a }); }
    if (a > 0) { kidsb(t, 86, 1050, 1.02 * clamp(a)); sign("KIDS", 150, 700, 48, C.yel, C.ink, { s: a }); } if (b > 0) { bird("goose", 966, 740, { t, s: 1.02 * clamp(b), f: -1, look: [0.8, 0], open: 0.3, w: 0.6 + 0.4 * Math.sin(t * 12) }); sign("YOU", 970, 790, 48, C.yel, C.ink, { s: b }); } if (c > 0) { mil(886, 1066, 1.12 * clamp(c), { t, f: -1, look: [0.8, 0], open: 0.5 * Math.abs(Math.sin(t * 9)) }); bird("hornbill", 1010, 1066, { t: t + 1, s: 1.04 * clamp(c), f: -1, look: [0.8, 0] }); } mils(t, "#5A0D26", "#CC3057", { talk: t > HIS4, hop: t > HIS4 });
  }

  // ---------- 5: no children ----------
  function nokids(t) {
    const go = pr(t, NOKID + 0.15, 0.3, E.in), g2 = pr(t, w(5, 6) - 0.05, 0.4, E.io), h = pr(t, HALF5 - 0.05, 0.22, E.back); bgd("vio"); plate(540, PY, PR); if (go < 1) { kidsb(t, 86, 1050 + 500 * go, 1.02, { shock: go ? 1 : 0 }); }
    wedge(540, PY, PR, Math.PI / 2, Math.PI * 1.5, { out: 40, fn: () => frac(2, 0, -30, 0.95, C.cream, h > 0 ? 1 : g2) }); wedge(540, PY, PR, -Math.PI / 2, Math.PI / 2, { out: 40, fn: () => frac(2, 0, -30, 0.95 * (1 + 0.2 * hit(t, HALF5, 0.4)), C.yel, h) }); if (go > 0) bird("goose", 126, 1050, { t, s: 1.5 * go, look: [0.9, 0], shock: g2, open: 0.4 * g2 }); mil(948, 1056, lerp(1.3, 1.75, g2), { t, f: -1, look: [0.8, 0], open: 0.3 + 0.6 * Math.abs(Math.sin(t * 9)), w: 0.6 + 0.4 * Math.sin(t * 13) * g2, air: h ? 30 * Math.abs(Math.sin(t * 8)) : 0 }); at2(796, 900 - 60 * h, () => { rect(-7, -20, 14, 170, "#C5C9E6", 6); [-22, 0, 22].forEach((q) => rect(q - 5, -96, 10, 74, "#C5C9E6", 5)); rect(-27, -34, 54, 20, "#C5C9E6", 9); }, { r: 0.2 * Math.sin(t * 9), s: 1.15 });
    if (h > 0) confetti(t, HALF5, 700, 640, 24); mils(t, "#20105E", "#573ABD", { talk: 1, hop: h > 0 });
  }

  // ---------- 6: the whole home, even the kitchen ----------
  function rooms(t) {
    const u = clamp((t - CO + 0.15) / (YES - CO + 0.2)), mx = lerp(-120, 1000, u); bgd("mint"); poly([[10, 640], [140, 516], [940, 516], [1070, 640]], "#7B5BD6"); [0, 1, 2].forEach((i) => line([[44 + i * 38, 608 - i * 36], [1036 - i * 38, 608 - i * 36]], "#5A3FB0", 7)); rect(36, 636, 1008, GY - 630, C.ink, 6); [["#BFE3FF", 46], ["#FFE0A3", 382], ["#FFC9B8", 718]].forEach(([c, x], i) => { rect(x, 646, 316, GY - 652, c); if (mx > x + 100) { rect(x, 646, 316, GY - 652, "rgba(123,91,214,.45)"); } });
    at2(204, GY - 10, () => { rect(-140, -46, 280, 40, "#8A4F24", 6); rect(-134, -84, 268, 48, "#FFFDF6", 14); rect(-126, -108, 70, 34, "#FFF", 12); rect(-50, -90, 186, 54, "#1F78D1", 14); }); sofa(540, GY - 8, 0.8); lampf(666, GY - 8, 0.72, 0); fridge(966, GY - 8, 0.8); rect(738, GY - 118, 160, 110, "#A9572A", 6); rect(732, GY - 126, 172, 18, "#FFF6E3", 5); pan(816, GY - 124, 0.5, t); ["BEDROOM", "LIVING", "KITCHEN"].forEach((s, i) => sign(s, 204 + i * 336, 690, 38, C.cream, C.ink, { s: 1 }));
    ground(GY - 8, "#0E6A4F", "#7FE8BE"); const hid = t < CO - 0.2; if (!hid) mil(mx, GY - 2, 1.36, { t, look: [0.8, 0], bag: 1, open: 0.4, air: u < 1 ? 26 * Math.abs(Math.sin(t * 12)) : 0, w: 0.4 + 0.5 * Math.sin(t * 16) }); bird("goose", hid ? 540 : lerp(540, 300, pr(t, CO + 0.5, 0.3)), GY + 6, { t, s: 1.4, look: [hid ? Math.sin(t * 4) : 0.9, 0], shock: hid ? 0 : 0.9, open: hid ? 0.3 : 0.5 }); mils(t, "#0E6A4F", "#4AC99B", { hop: t > CO });
  }
  function kitchen(t) {
    const kt = pr(t, KIT - 0.05, 0.25, E.back); bgd("warm"); for (let y = 0; y < 9; y++) for (let x = 0; x < 10; x++) if ((x + y) % 2) rect(x * 112 - 20, 480 + y * 62, 112, 62, "rgba(255,255,255,.12)"); [[60, 250], [770, 250]].forEach(([x, q]) => { rect(x, 516, q, 150, C.ink, 12); rect(x + 9, 525, q - 18, 132, "#22B08C", 8); rect(x + q / 2 - 4, 525, 8, 132, "#178268"); }); rect(-40, 896, W + 80, 170, "#A9572A"); rect(-40, 876, W + 80, 34, "#FFF6E3"); [0, 1, 2, 3].forEach((i) => rect(30 + i * 262, 930, 232, 120, "#93481F", 8)); ground(GY + 14, "#C9543C", "#FFB08A");
    pan(640, 878, 1.65, t); mil(400, GY + 30, 2.35, { t, look: [0.9, kt ? -0.1 : 0.4], open: 0.3 + 0.5 * Math.abs(Math.sin(t * 8)), w: -0.5 }); at2(530 + 34 * Math.sin(t * 7), 720 + 8 * Math.cos(t * 7), () => { line([[0, -120], [70, 40]], "#7A3B12", 18); }, {}); bird("goose", 952, GY + 40, { t, s: 1.7, f: -1, look: [0.8, 0], shock: 1, open: kt ? 0.9 : 0.4, air: kt ? 26 * Math.abs(Math.sin(t * 11)) : 0, w: 0.6 + 0.5 * Math.sin(t * 18) }); mils(t, "#8E2C3A", "#FF8A6B", { talk: 1 });
  }

  // ---------- 7: one piece of paper, twice ----------
  function will(t) {
    const p = pr(t, w(7, 1) - 0.05, 0.35, E.back), wr = pr(t, WRITE - 0.1, 0.5, E.lin), b = pr(t, BOTH - 0.08, 0.35, E.back), wr2 = pr(t, BOTH + 0.15, 0.4, E.lin); bgd("teal"); ground(GY - 14, "#2E9E66", "#7FE0A0"); const sg = (k) => { g.beginPath(); for (let i = 0; i <= 40 * k; i++) { const q = i / 40; g.lineTo(-104 + 208 * q, 128 - 26 * Math.sin(q * 19) * (1 - 0.4 * q)); } g.lineWidth = 9; g.lineCap = "round"; g.strokeStyle = "#1F78D1"; g.stroke(); };
    const px = lerp(540, 330, b); if (p > 0) sheet(px, 736, 320, 420, p * lerp(1.14, 1, b), 0.02 * Math.sin(t * 3) - 0.03, t < w(7, 7) - 0.05 ? "" : "MY WILL", () => { [0, 1, 2, 3].forEach((i) => rect(-120, -90 + i * 40, 240 - (i % 2) * 60, 13, "#CFC9EE", 6)); if (wr > 0) sg(wr); }, "#1F78D1"); if (b > 0) sheet(750, 736, 320, 420, b, 0.04, "MY WILL", () => { [0, 1, 2, 3].forEach((i) => rect(-120, -90 + i * 40, 240 - (i % 2) * 60, 13, "#CFC9EE", 6)); if (wr2 > 0) sg(wr2); }, "#8E2340");
    const pen2 = (x, y) => at2(x, y, () => { poly([[0, 0], [-15, -40], [15, -40]], "#EFD9BD"); rect(-15, -190, 30, 152, C.yel); rect(3, -190, 12, 152, C.yelS); }, { r: 0.5 + 0.08 * Math.sin(t * 24) }); if (wr > 0 && wr < 1) pen2(px - 104 + 208 * wr, 736 + 118); if (wr2 > 0 && wr2 < 1) pen2(646 + 208 * wr2, 736 + 118);
    bird("goose", 120, GY + 6, { t, s: 1.6, look: [0.9, -0.2], open: 0.3, w: 0.3 }); if (b > 0) bird("hornbill", lerp(1300, 966, b), GY + 6, { t, s: 1.55, f: -1, look: [0.8, -0.2], open: 0.3 }); if (wr >= 1) tick(px + 150, 540, 1.1 * pr(t, WRITE + 0.4, 0.2, E.back)); if (wr2 >= 1) { tick(900, 540, 1.1 * pr(t, BOTH + 0.55, 0.2, E.back)); confetti(t, BOTH + 0.55, 540, 640, 26); } mils(t, "#1C7A4C", "#4BC27A", { hop: wr2 >= 1 });
  }

  // ---------- words, order ----------
  const HEADS = [
    [0, w(1, 8) - 0.1, "YOUR MOTHER-IN-LAW", 98, C.cream, { sub: "could own part of your home", sc: C.yel, ss: 72, p: MIL }], [w(1, 8), w(2, 0) - 0.3, "HERE’S HOW", 124, C.yel, { p: HOW }],
    [w(2, 0) + 0.02, H1 - 0.1, "YOU BUY A HOME", 108, C.cream, { p: BUY }], [H1, w(2, 9) - 0.12, "HALF, HALF", 124, C.yel, { p: H2 }], [w(2, 9) - 0.02, w(2, 14) - 0.1, "THEN ONE DAY", 112, C.cream, { sub: "he’s gone", at: w(2, 12), ss: 92, p: GONE }], [w(2, 14), w(3, 0) - 0.3, "NO WILL", 126, C.yel, { p: WILL0 }],
    [w(3, 0) + 0.02, w(3, 7) - 0.08, "HIS HALF IS YOURS?", 100, C.cream, { p: COMES }], [w(3, 7), w(4, 0) - 0.3, "IT DOESN’T COME", 104, C.yel, { sub: "to you", at: DOESNT + 0.1, sc: C.cream, ss: 88, p: DOESNT }],
    [w(4, 0) + 0.02, KIDS - 0.1, "THE LAW CUTS IT", 108, C.cream, { p: CAKE }], [KIDS, YOU4 - 0.08, "CHILDREN: HALF", 108, C.yel], [YOU4, HIS4 - 0.12, "YOU: A QUARTER", 108, C.yel], [HIS4 - 0.02, w(5, 0) - 0.3, "HIS PARENTS:", 110, C.yel, { sub: "a quarter", at: w(4, 17), sc: C.cream, ss: 88, p: PAR }],
    [w(5, 0) + 0.02, w(5, 2) - 0.08, "NO CHILDREN?", 116, C.cream, { p: NOKID }], [w(5, 2), w(6, 0) - 0.3, "HIS PARENTS", 112, C.yel, { sub: "get half", at: HALF5, sc: C.cream, ss: 98, p: MORE }],
    [w(6, 0) + 0.02, w(6, 5) - 0.1, "THE FUN PART", 116, C.cream], [w(6, 5), YES - 0.3, "A CO-OWNER CAN USE", 98, C.cream, { sub: "the whole home", at: w(6, 9), ss: 84, p: WHOLE }], [YES, w(7, 0) - 0.3, "YES. EVEN", 122, C.yel, { sub: "the kitchen", at: w(6, 14), sc: C.cream, ss: 94, p: KIT }],
    [w(7, 0) + 0.02, w(7, 7) - 0.1, "ONE PIECE OF PAPER", 98, C.cream, { p: PAPERW }], [w(7, 7), WRITE - 0.15, "A WILL", 128, C.yel, { p: WILL }], [WRITE - 0.1, BOTH - 0.1, "SO WRITE IT", 118, C.yel], [BOTH, FOL - 0.3, "BOTH OF YOU", 116, C.yel, { p: w(7, 14) }],
  ];
  const NOTES = [
    [w(1, 3), w(2, 0) - 0.35, ["If there is no will. For non-Muslims."]],
    [w(2, 6), w(3, 0) - 0.35, ["Both names on the title, in equal shares."]],
    [w(3, 1), w(4, 0) - 0.35, ["Not on its own. National Land Code, Section 343."]],
    [w(4, 1), w(5, 0) - 0.35, ["For non-Muslims, after his debts are paid.", "Distribution Act 1958, Section 6."]],
    [w(5, 1), w(6, 0) - 0.35, ["Half of his half. For non-Muslims.", "Muslim families follow different rules."]],
    [w(6, 5), w(7, 0) - 0.35, ["National Land Code, Section 343."]],
    [w(7, 1), FOL - 0.35, ["Peninsular Malaysia. Not legal advice."]],
  ];
  film(hook, [[w(2, 0), couple], [w(3, 0), think], [w(4, 0), cake, 0, 1], [w(5, 0), nokids], [w(6, 0), rooms, 0, 1], [YES, kitchen, 1, 0, 0.3], [w(7, 0), will], [FOL, (q) => hook(q - F), 0, -1, 0.5]]);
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
