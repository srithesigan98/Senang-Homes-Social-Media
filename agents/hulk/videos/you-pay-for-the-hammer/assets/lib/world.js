// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best.
// The hammer flattens a kitchen -> the yes on paper comes first -> the porch roof counts too -> the letter and the date -> ignore it, and the receipt grows -> the old owner built it, the letter still finds you -> the plan, and one room too many -> loops.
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
  const KNOCK = w(1, 3), DOWN = w(1, 4), KIT = w(1, 7), SEND = w(1, 9), BILL = w(1, 12), NEED = w(2, 6), YES = w(2, 8), FIRST = w(2, 12), PAPER = w(2, 14), JUST = w(3, 3), KITS = w(3, 4), ROOF = w(3, 7), PORCH = w(3, 10), COUNT = w(3, 12);
  const NOYES = w(4, 1), LET = w(4, 6), TAKE = w(4, 7), SELF = w(4, 10), DATE = w(4, 13), IGN = w(5, 0), COME = w(5, 5), DOIT = w(5, 7), THEN = w(5, 9), PAY = w(5, 11), HAM = w(5, 14), LOR = w(5, 16), FRI = w(5, 21);
  const SCARY = w(6, 2), MAYBE = w(6, 4), BUILT = w(6, 7), OLD = w(6, 9), DID = w(6, 12), LTR = w(6, 13), YOU = w(6, 19), BUY = w(7, 3), ASKF = w(7, 4), PLAN = w(7, 8), CNT = w(7, 10), ROOMS = w(7, 12), ONE = w(7, 13), MANY = w(7, 15), WHY = w(7, 17);

  const pan = (x, y, s, t) => at2(x, y, () => { [0, 1, 2].forEach((i) => { const q = mod(t * 0.7 + i / 3, 1); circ(-40 + i * 40 + 12 * Math.sin(t * 3 + i), -120 - 130 * q, 26 + 22 * q, "rgba(255,255,255," + 0.45 * Math.sin(q * Math.PI) + ")"); }); [-1, 1].forEach((q) => rect(q * 118 - 22, -84, 44, 20, C.ink, 9)); rect(-108, -110, 216, 116, C.ink, 22); rect(-98, -100, 196, 98, C.coral, 18); rect(-98, -100, 46, 98, C.coralL, 18); ell(0, -102, 108, 22, C.ink); ell(0, -104, 94, 15, "#FFC48F"); [-40, 0, 40].forEach((q, i) => circ(q, -106 + 3 * Math.sin(t * 8 + i), 9, i % 2 ? "#6BD98F" : C.yel)); }, { s });
  function car(x, y, s, t, k = "king", c = C.yel, cs = C.yelS) { at2(x, y - 4 * Math.abs(Math.sin(t * 16)), () => { ell(0, 6, 190, 12, "rgba(20,10,60,.25)"); g.beginPath(); g.moveTo(-120, -92); g.lineTo(-84, -178); g.quadraticCurveTo(-78, -190, -60, -190); g.lineTo(50, -190); g.quadraticCurveTo(66, -190, 74, -178); g.lineTo(122, -92); g.closePath(); fill(c); clip(() => box(-92, -174, 160, 82, 12), () => { rect(-100, -180, 190, 92, "#8FD8FF"); bird(k, 14, -52, { t, s: 0.9, look: [0.8, 0], legs: false }); }); rect(-14, -178, 12, 90, c); rect(-180, -104, 360, 74, c, 26); rect(-180, -58, 360, 28, cs, 14); circ(168, -78, 13, C.yelL); [-104, 104].forEach((q) => { circ(q, -30, 38, C.ink); circ(q, -30, 17, "#C5C9E6"); at2(q, -30, () => rect(-15, -4, 30, 8, "#8E93B8"), { r: t * 13 }); }); }, { s }); }
  const officer = (x, y, s, o = {}) => { const t = o.t || 0, f = o.f || 1; at2(x, y, () => { bird("king", 0, 0, { t, look: [0.8, 0], ...o, s: 1, f: 1 }); const br = Math.sin(t * 2.6 + 5.4) * 0.012; at2(12, -122 * (1 - br), () => { rect(-44, -14, 98, 14, C.ink, 7); g.beginPath(); g.moveTo(-42, -8); g.lineTo(-48, -44); g.quadraticCurveTo(2, -64, 50, -44); g.lineTo(42, -8); g.closePath(); fill(C.navy); rect(-42, -20, 84, 10, C.yel, 3); circ(2, -36, 9, C.yel); }, { r: -0.06 }); if (o.board !== 0) at2(56, -44, () => { rect(-34, -46, 68, 88, "#8A4F24", 8); rect(-27, -36, 54, 72, C.cream, 4); [0, 1, 2, 3].forEach((i) => { rect(-10, -26 + i * 15, 30, 6, "#CFC9EE", 3); if ((o.done || 0) > i) circ(-18, -23 + i * 15, 5, "#27C46B"); }); rect(-14, -54, 28, 16, "#C5C9E6", 5); }, { r: 0.12 }); }, { sx: s * f, sy: s }); };
  // ---------- a hammer with a job, a kitchen with a face ----------
  function ham(x, y, s, o = {}) { const t = o.t || 0, wk = o.walk || 0; at2(x, y - Math.abs(Math.sin(t * 7 + (o.b || 0))) * 16 * wk, () => { if (!o.nos) ell(0, 2, 96, 11, "rgba(20,10,60,.25)"); [-1, 1].forEach((q) => { const l = 12 * wk * Math.max(0, Math.sin(t * 7 + (o.b || 0) + q * 1.57)); line([[q * 14, -60], [q * 26, -8 - l]], C.ink, 13); ell(q * 34, -7 - l, 25, 12, C.ink); }); rect(-31, -326, 62, 282, C.ink, 20); rect(-23, -320, 46, 268, "#A9572A", 15); rect(-23, -320, 16, 268, "#D98A4F", 10); rect(-31, -92, 62, 16, C.coral, 5);
      const h = o.hand || [-104, -190], k = o.hand2 || [104, -150]; line([[-24, -190], [(h[0] - 24) / 2, (h[1] - 190) / 2 + 26], h], C.ink, 15); circ(h[0], h[1], 20, "#FFF"); line([[24, -190], [(k[0] + 24) / 2, (k[1] - 190) / 2 + 26], k], C.ink, 15); circ(k[0], k[1], 20, "#FFF");
      at2(0, -372, () => { rect(-168, -84, 336, 172, C.ink, 34); rect(-158, -74, 316, 152, "#9A9FC6", 26); rect(-158, -74, 316, 54, "#C5C9E6", 24); [-1, 1].forEach((q) => { rect(q * 146 - 34, -90, 68, 184, C.ink, 20); rect(q * 146 - 26, -82, 52, 168, "#5E66A8", 14); rect(q * 146 - 26, -82, 18, 168, "#8E93D0", 9); }); at2(0, -10, () => face({ skin: "#9A9FC6", t, look: o.look || [0, 0], shock: o.shock || 0, mood: o.mood ?? 1, blink: blink(t, o.b || 0.3) }), { s: 1.3 });
        if (o.cap !== 0) at2(0, -80, () => { rect(-84, -14, 168, 22, C.ink, 10); g.beginPath(); g.moveTo(-74, -10); g.lineTo(-88, -66); g.quadraticCurveTo(0, -100, 88, -66); g.lineTo(74, -10); g.closePath(); fill(C.navy); rect(-74, -28, 148, 16, C.yel, 4); circ(0, -52, 14, C.yel); }); }, { r: o.head || 0 });
      if (o.extra) o.extra(); }, { s, sx: s * (o.f || 1), sy: s * (1 - (o.sq || 0)), r: o.r || 0 }); }
  function fz(x, y, s, o = {}) { const t = o.t || 0; at2(x, y, () => { ell(0, 4, 100, 12, "rgba(20,10,60,.25)"); rect(-88, -334, 176, 338, C.ink, 22); rect(-80, -326, 160, 322, "#BDE8F4", 16); rect(44, -326, 36, 322, "#8CC9DE", 16); rect(-80, -96, 160, 8, "#5E9DB8"); rect(-64, -300, 12, 74, "#5E9DB8", 6); rect(-64, -74, 12, 50, "#5E9DB8", 6); rect(18, -312, 32, 32, C.yel, 6); at2(0, -196, () => face({ skin: "#BDE8F4", t, look: o.look || [0, 0], shock: o.shock || 0, mood: o.mood ?? 1, blink: blink(t, 0.9) }), { s: 1.05 }); }, { sx: s * (1 + (o.sq || 0) * 0.6), sy: s * (1 - (o.sq || 0)), r: o.r || 0 }); }
  function kitchen(x, y, s, o = {}) { const t = o.t || 0, b = o.b || 0, sh = o.shock || 0; at2(x, y, () => { ell(0, 4, 270, 15, "rgba(20,10,60,.25)"); const top = b ? [[-250, -300], [-196, -250], [-150, -330], [-90, -268], [-40, -352], [20, -270], [80, -330], [140, -262], [196, -322], [250, -280]] : [[-250, -470], [250, -470]]; poly([[-250, 0], ...top, [250, 0]], C.ink); poly([[-240, -8], ...top.map(([a, c]) => [a * 0.96, c + 12]), [240, -8]], "#FFF1D6"); for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) rect(-228 + i * 46, -250 + r * 40, 40, 34, (i + r) % 2 ? "#8CE3D4" : "#D5F6EE", 5);
      at2(-120, -318, () => { rect(-112, -118, 200, 116, C.ink, 14); rect(-104, -110, 90, 100, "#22B08C", 8); rect(-8, -110, 88, 100, "#22B08C", 8); circ(-26, -52, 7, C.yel); circ(4, -52, 7, C.yel); }, { r: b * 0.62, a: 1 }); if (!b) { rect(-250, -482, 500, 24, "#D98A4F", 10); }
      rect(-236, -164, 292, 158, C.ink, 16); rect(-228, -156, 276, 144, "#22B08C", 10); rect(-150, -146, 160, 128, "#474DA3", 14); rect(-134, -62, 128, 36, "#1B1147", 12); if (!b) rect(-126, -40, 112, 10, "#FF9166", 5); at2(-70, -98, () => face({ skin: "#474DA3", t, look: o.look || [0, 0], shock: sh, mood: o.mood ?? 1, blink: blink(t, 0.5) }), { s: 0.78 }); rect(-248, -176, 316, 24, "#7A3B12", 9); rect(-248, -176, 316, 9, "#D98A4F", 6);
      if (b) at2(-60, -190, () => { rect(-60, -48, 120, 60, C.ink, 16); rect(-52, -42, 104, 46, C.coral, 12); }, { r: 2.7 }); else pan(-72, -176, 0.72, t); fz(156, -4, 0.94, { t, look: o.look, shock: sh, mood: b ? -1 : o.mood ?? 1, r: b * 0.13 }); if (b) { line([[-60, -260], [-30, -220], [-52, -190], [-20, -166]], C.ink, 6); line([[60, -280], [40, -230], [66, -200]], C.ink, 6); }
    }, { sx: s * (1 + (o.sq || 0) * 0.6), sy: s * (1 - (o.sq || 0)), r: o.r || 0 }); }
  const env = (x, y, s, o = {}) => at2(x, y, () => { const t = o.t || 0; if (o.wings !== 0) [-1, 1].forEach((q) => at2(q * 104, -20, () => { poly([[0, 0], [q * 84, -56], [q * 92, -14], [q * 66, 14], [q * 30, 26]], "#FFF"); line([[q * 20, 4], [q * 74, -26]], "#CFC9EE", 6); }, { r: q * 0.55 * Math.sin(t * 13) })); rect(-116, -76, 232, 156, C.ink, 14); rect(-108, -68, 216, 140, "#FFF6E3", 8); poly([[-108, -68], [108, -68], [0, 20]], "#EFD9BD"); line([[-108, -68], [0, 20], [108, -68]], "#D9B98A", 6); circ(0, 14, 24, C.coralS); circ(0, 12, 20, C.coral); if (o.face) { [-34, 34].forEach((q) => { circ(q, 38, 13, "#FFF"); circ(q + 4 * (o.look || [0, 0])[0], 38, 7, C.ink); }); } }, { s, r: o.r || 0 });
  const lorryb = (x, y, s, t = 0) => at2(x, y, () => { rect(-150, -138, 180, 106, C.yel, 10); rect(-150, -138, 180, 22, C.yelL, 8); for (let i = 0; i < 4; i++) rect(-134 + i * 42, -108, 9, 68, C.yelS, 3); rect(38, -150, 106, 118, C.coral, 16); rect(56, -134, 70, 50, "#8FD8FF", 8); rect(-156, -44, 304, 18, C.ink, 6); [-104, -20, 96].forEach((q) => { circ(q, -20, 27, C.ink); circ(q, -20, 12, "#C5C9E6"); at2(q, -20, () => rect(-11, -3, 22, 6, "#8E93B8"), { r: t * 9 }); }); }, { s });
  const hams = (t, c, l, o = {}) => { rect(-40, 1310, W + 80, 700, c); rect(-40, 1310, W + 80, 14, l); [[1530, 1, 0.33, 6], [1712, -1, 0.35, 5], [1898, 1, 0.37, 6]].forEach(([y, f, z, n], r) => { rect(-40, y - 3, W + 80, 11, l); const P0 = 1360 / n; for (let i = 0; i < n; i++) { const x = mod(i * P0 + (o.stop ? 0 : f * t * 52) + r * 110, 1360) - 140, k = o.bonk ? hit(t, o.bonk, 0.5) : 0; ham(x, y, z, { t: t + i * 0.7, b: i * 0.9 + r, nos: true, walk: o.stop ? 0 : 1, look: [f * 0.4, o.up ?? -0.7], r: f * (0.06 * Math.sin(t * 7 + i) + 0.6 * k), mood: o.mood ?? 1 }); } }); };

  // ---------- 1: bonk ----------
  function hook(t) {
    const T = t + 31, a = pr(t, KNOCK - 0.12, 0.14, E.in), up = pr(t, KNOCK + 0.18, 0.3, E.io), a2 = pr(t, KIT - 0.12, 0.14, E.in), up2 = pr(t, KIT + 0.25, 0.4, E.io), sw = clamp(a - up) + clamp(a2 - up2), b = t > KIT + 0.02 && t < F - 3 ? 1 : 0, sh = hit(t, KNOCK + 0.02, 0.4) + hit(t, KIT + 0.02, 0.6), bl = t < F - 3 ? pr(t, SEND, 0.35, E.back) : 0, un = pr(t, BILL - 0.35, 0.5, E.out); g.save(); g.translate(13 * sh * Math.sin(t * 72), 10 * sh * Math.cos(t * 61)); bgd("warm"); [[180, 590, 0.8], [600, 540, 0.6]].forEach(([x, y, z], i) => cloud(x + 14 * Math.sin(T * 0.5 + i), y, z)); ground(GY - 22, "#3E9A5B", "#8BE08B");
    kitchen(446, GY - 4, 0.92, { t: T, b, look: [t > 0.35 ? 0.8 : 0.2, t > 0.35 ? -0.7 : 0], shock: t > 0.35 && t < F - 3 ? 0.8 : 0, mood: t > 0.35 && t < F - 3 ? -1 : 1, sq: 0.13 * hit(t, KNOCK + 0.02, 0.45) });
    ham(884, GY + 16, 0.9, { t: T, look: [-0.7, 0.3], r: 0.14 + 0.05 * Math.sin(T * 3) - 1.05 * sw + (b ? -0.12 : 0), hand: bl > 0 ? [-120, -96] : [-104, -196] }); [KNOCK, KIT].forEach((k, i) => { ring(t, k + 0.02, 540, 700, 480); bits(t, k + 0.02, 560, 680, 18, { v: 1000, sz: 26, seed: i * 9, cs: [C.yel, "#8CE3D4", "#FFF1D6", "#22B08C"] }); puff(t, k + 0.03, 520, 880, 240, "#FFF6E3", 11); });
    if (bl > 0) at2(776, 900, () => { const h = 60 + 165 * un; rect(-78, -18, 156, h, "rgba(20,10,60,.3)", 6); rect(-84, -26, 168, h, "#FFFDF6", 6); text("BILL", 0, 24, 54, "#D7263D"); clip(() => box(-84, -26, 168, h, 6), () => [0, 1, 2, 3, 4].forEach((i) => { rect(-64, 46 + i * 32, 80 - (i % 2) * 22, 12, "#CFC9EE", 5); rect(34, 46 + i * 32, 34, 12, C.coral, 5); })); }, { s: bl, r: -0.06 + 0.03 * Math.sin(t * 7) });
    bird("goose", 126, GY + 22, { t: T, s: 1.64, look: [0.9, t > 0.35 && t < F - 3 ? -0.5 : 0.1], shock: t > 0.35 && t < F - 3 ? 1 : 0, open: t > KNOCK - 0.2 && t < F - 3 ? 0.9 : 0.15, w: t > KNOCK - 0.2 && t < F - 3 ? -0.6 : 1.5, air: 60 * hit(t, KIT + 0.02, 0.5) }); hams(t, "#8E2C3A", "#FF8A6B", { bonk: t > KIT ? KIT + 0.02 : KNOCK + 0.02 }); g.restore();
  }

  // ---------- 2: the yes comes first ----------
  const blueprint = (x, y, s, o = {}) => at2(x, y, () => { rect(-172, -128, 356, 272, "rgba(20,10,60,.3)", 12); rect(-180, -136, 360, 272, "#FFF", 12); rect(-168, -124, 336, 248, "#1F78D1", 8); for (let i = 1; i < 7; i++) rect(-168 + i * 48, -124, 3, 248, "rgba(255,255,255,.18)"); for (let i = 1; i < 5; i++) rect(-168, -124 + i * 49, 336, 3, "rgba(255,255,255,.18)"); if (o.fn) o.fn(); else { line([[-120, 84], [-120, -40], [0, -100], [120, -40], [120, 84], [-120, 84]], "#FFF", 8); line([[10, 84], [10, 0], [120, 0]], "#FFF", 8); rect(-90, 20, 40, 64, "rgba(255,255,255,.5)", 4); [0, 1].forEach((i) => circ(48 + i * 38, 44, 13, C.yel)); } if (o.extra) o.extra(); }, { s, r: o.r || 0 });
  function first(t) {
    const go = pr(t, NEED - 0.2, 0.45, E.io), y = pr(t, YES - 0.05, 0.16, E.out), z = pr(t, PAPER - 0.15, 0.35, E.back), h = hit(t, YES, 0.4); g.save(); g.translate(0, 7 * h * Math.cos(t * 60)); bgd("blue"); for (let i = 0; i < 5; i++) rect(30 + i * 240, 490, 70, 570, "rgba(255,255,255,.1)"); ground(GY - 14, "#0D5FB8", "#7CC2F8"); officer(884, 902, 2.0, { t, f: -1, look: [0.8, y ? 0 : 0.4], board: 0, w: t > YES - 0.35 && t < YES + 0.25 ? -0.3 : 1.7, open: t > YES - 0.1 && t < YES + 0.35 ? 0.6 : 0 }); rect(520, 880, 640, 44, "#7A3B12", 10); rect(520, 880, 640, 15, "#D98A4F", 7); rect(548, 922, 620, GY - 922, "#A9572A"); [0, 1].forEach((i) => rect(578 + i * 256, 940, 214, 84, "#93481F", 8)); sign("COUNCIL", 830, 984, 50, C.cream, C.ink);
    [0, 1, 2, 3, 4].forEach((i) => { const r = i < 3 ? 0 : 1, c = i < 3 ? i : i - 3 + 0.5; rect(298 + c * 66, GY - 34 - r * 34, 62, 30, C.ink, 5); rect(301 + c * 66, GY - 31 - r * 34, 56, 24, C.coral, 4); }); bird("goose", 158, GY + 6, { t, s: 1.8, look: [0.9, z ? -0.3 : 0], open: 0.2, w: go < 1 ? -0.25 : y ? -0.4 : 1.6 }); if (go < 1) at2(318, 800, () => { poly([[0, 0], [92, -22], [92, 34]], "#C5C9E6"); rect(-50, -8, 60, 18, "#7A3B12", 8); }, { r: -0.3 + 0.2 * Math.sin(t * 9), a: 1 - go });
    blueprint(lerp(lerp(330, 560, go), 545, z), lerp(lerp(700, 760, go), 748, z) - 40 * Math.sin(Math.PI * go), lerp(0.84, 1.24, z), { r: -0.05 + 0.03 * Math.sin(t * 2), extra: () => stamp("YES", 0, 10, 116, "#1E9E54", y, -0.18) }); if (y) ring(t, YES, 545, 760, 380); if (z > 0) confetti(t, PAPER, 545, 620, 24); hams(t, "#0B4A92", "#3590E3", { stop: t > FIRST && t < PAPER }); g.restore();
  }

  // ---------- 3: the porch too ----------
  function porch(t) {
    const out = pr(t, KITS + 0.42, 0.35, E.in), rf = pr(t, ROOF - 0.18, 0.2, E.in), h = hit(t, ROOF, 0.5), c = pr(t, COUNT - 0.05, 0.2, E.back); g.save(); g.translate(0, 9 * h * Math.cos(t * 62)); bgd("mint"); cloud(200 + 20 * Math.sin(t * 0.5), 560, 0.7); cloud(880, 600, 0.6); ground(GY - 14, "#3E9A5B", "#A6EFA0"); home(lerp(1500, 318, out), GY - 8, 1.18, { t, look: [0.8, rf ? -0.5 : 0], shock: h * 0.8, roof: "#7B5BD6", roofS: "#5A3FB0" });
    if (out < 1) kitchen(540 - 1100 * out, GY - 4, 1.04, { t, look: [0.6 * Math.sin(t * 2), 0], sq: 0.05 * hit(t, w(3, 0), 0.4) }); else { car(760, GY + 4, 1.12, t * 0 + 0.3, "goose", C.coral, C.coralS); const y = lerp(300, 740, rf); if (t > ROOF - 0.18) { [560, 996].forEach((x) => rect(x - 11, y + 20, 22, GY - y - 28, "#E9E4FA", 5)); poly([[520, y + 10], [556, y - 50], [1036, y - 50], [1064, y + 10]], C.yel); rect(512, y + 4, 560, 28, C.yelS, 8); for (let i = 0; i < 8; i++) rect(572 + i * 58, y - 44, 9, 48, C.yelS, 3); } }
    ring(t, ROOF, 780, 1010, 420); puff(t, ROOF + 0.02, 780, 990, 250, "#FFF6E3", 10); bits(t, ROOF, 780, 750, 14, { v: 800, sz: 20, cs: [C.yel, "#FFF6E3"] }); if (c > 0) at2(780, 640, () => sign("NEEDS A YES?", 0, 0, 58, "#D7263D", "#FFF", { r: -0.05 }), { s: c }); hams(t, "#1C7A4C", "#4BC27A", { bonk: ROOF }); g.restore();
  }

  // ---------- 4: the letter ----------
  function letter(t) {
    const fl = pr(t, w(4, 5) - 0.25, 0.4, E.out), op = pr(t, TAKE - 0.08, 0.3, E.back), d = pr(t, w(4, 11) - 0.06, 0.28, E.back), cr = pr(t, DATE - 0.05, 0.3), n = pr(t, NOYES - 0.08, 0.22, E.back) * (1 - pr(t, w(4, 2) - 0.1, 0.2)); bgd("red"); ground(GY - 14, "#5A0D26", "#E24A68"); kitchen(780, GY - 6, 0.88, { t, look: [-0.8, op ? -0.2 : 0.1], shock: fl * 0.7, mood: -1, r: 0.008 * Math.sin(t * 40) * fl }); if (n > 0) blueprint(500, 660, 0.72 * n, { r: 0.06, extra: () => cross(0, 0, 2.4) });
    if (fl > 0 && op < 1) env(lerp(1250, 540, fl), 730 - 90 * Math.sin(Math.PI * fl), 1.35 * (1 - 0.3 * op), { t, face: 1, look: [-1, 0] }); if (op > 0) sheet(lerp(480, 450, d), 760, 390, 480, op, -0.04 + 0.01 * Math.sin(t * 3), "COUNCIL", () => { text("TAKE IT", 0, -66, 76, "#D7263D"); text("DOWN", 0, 10, 76, "#D7263D"); [0, 1, 2].forEach((i) => rect(-150, 52 + i * 34, 300 - i * 50, 13, "#CFC9EE", 6)); if (t > SELF - 0.05) at2(60, 176, () => text("yourself", 0, 0, 50, C.navy), { s: pr(t, SELF - 0.05, 0.2, E.back) }); }, C.navy);
    if (d > 0) at2(838, 728, () => { rect(-158, -148, 330, 316, "rgba(20,10,60,.35)", 24); rect(-166, -158, 332, 316, C.ink, 26); rect(-156, -148, 312, 296, "#FFFDF6", 18); rect(-156, -148, 312, 74, C.coral, 18); rect(-156, -100, 312, 26, C.coral); [-84, 84].forEach((q) => rect(q - 9, -176, 18, 52, "#C5C9E6", 8)); for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) if (r * 5 + i < 19) rect(-126 + i * 54, -52 + r * 48, 34, 30, r * 5 + i === 13 ? C.yel : "#E3DEF7", 7); if (cr > 0) { g.beginPath(); g.ellipse(53, 59, 46, 38, -0.2, -1.4, -1.4 + TAU * cr); g.lineWidth = 11; g.lineCap = "round"; g.strokeStyle = "#D7263D"; g.stroke(); } }, { s: d, r: 0.05 });
    bird("goose", 126, GY + 8, { t, s: 1.6, look: [0.9, op ? -0.1 : -0.3], shock: op, open: op ? 0.5 : t < w(4, 2) ? 0.3 : 0, w: op ? -0.4 : 1.7 }); hams(t, "#4A0A20", "#B3234A");
  }

  // ---------- 5: ignore it, then the receipt ----------
  function ignore(t) {
    const en = pr(t, COME - 0.25, 0.4, E.out), sw = pr(t, DOIT - 0.1, 0.13, E.in), up = pr(t, DOIT + 0.3, 0.3, E.io), b = t > DOIT + 0.02 ? 1 : 0, h = hit(t, DOIT + 0.02, 0.6); g.save(); g.translate(13 * h * Math.sin(t * 70), 9 * h * Math.cos(t * 60)); bgd("dusk"); ground(GY - 14, "#5B2F86", "#C98AD0"); kitchen(566, GY - 4, 0.9, { t, b, look: [en ? 0.9 : -0.6, en ? -0.4 : 0], shock: en * 0.9, mood: en ? -1 : 0.4 }); ham(lerp(1400, 968, en), GY + 12, 0.94, { t, walk: en < 1 ? 1 : 0, look: [-0.7, 0.2], r: 0.12 - 1.1 * clamp(sw - up) }); ring(t, DOIT + 0.02, 600, 720, 480); bits(t, DOIT + 0.02, 600, 700, 20, { v: 1000, sz: 26, cs: [C.yel, "#8CE3D4", "#FFF1D6", "#22B08C"] }); puff(t, DOIT + 0.03, 580, 880, 240, "#FFF6E3", 11);
    [[70, 0.1], [170, -0.14], [262, 0.2], [120, -0.05], [214, 0.12]].forEach(([x, r], i) => { const q = pr(t, IGN - 0.3 + i * 0.13, 0.3, E.in); env(x, lerp(570, GY + (i > 2 ? -12 : 26), q), 0.5 * clamp(q * 6), { wings: 0, r }); }); bird("goose", 156, GY - 16, { t, s: 1.72, look: [0.9, 0], lid: b ? 0 : 0.95, shock: b, open: b * 0.9, w: b ? -0.6 : 1.8, air: 80 * hit(t, DOIT + 0.04, 0.6) }); if (!b) { zzz(230, 700, t); } hams(t, "#33175A", "#713A92", { bonk: DOIT + 0.02 }); g.restore();
  }
  function receipt(t) {
    const p = pr(t, THEN - 0.1, 0.5, E.out), hh = 560 * p; bgd("sun"); ground(GY - 14, "#D97B12", "#FFDD88"); officer(958, GY + 8, 1.62, { t, f: -1, look: [0.8, -0.1], w: -0.1, board: 0 }); at2(580, 480, () => { rect(-222, 12, 460, hh, "rgba(20,10,60,.3)", 8); clip(() => box(-232, 0, 460, hh, 8), () => { rect(-232, 0, 460, 580, "#FFFDF6", 8); text("YOU PAY FOR", 0, 74, 58, "#D7263D"); rect(-196, 98, 388, 6, "#CFC9EE"); });
      [[HAM, "HAMMER", () => ham(-140, 66, 0.25, { t, nos: true })], [LOR, "LORRY", () => lorryb(-146, 48, 0.48, t)], [FRI, "FRIDGE", () => fz(-140, 68, 0.36, { t, look: [0.4, 0] })]].forEach(([a, s, fn], i) => { const k = pr(t, a - 0.06, 0.24, E.back); if (k > 0) at2(0, 186 + i * 146, () => { fn(); g.font = "800 60px Outfit"; g.textAlign = "left"; g.fillStyle = C.ink; g.fillText(s, -66, 26); g.textAlign = "center"; if (i < 2) rect(-196, 82, 388, 5, "#E3DEF7"); }, { s: k }); });
      for (let i = 0; i < 15; i++) poly([[-232 + i * 30.7, hh - 2], [-232 + (i + 0.5) * 30.7, hh + 18], [-232 + (i + 1) * 30.7, hh - 2]], "#FFFDF6"); }, { r: 0.012 * Math.sin(t * 3) });
    [[PAY, 0], [HAM + 0.1, 1], [LOR + 0.1, 2], [FRI + 0.1, 3]].forEach(([a, i]) => { const u = (t - a) / 0.6; if (u > 0 && u < 1) [0, 1].forEach((j) => coin(lerp(190, 470 + j * 60, u), 830 - 260 * Math.sin(Math.PI * u) + j * 30, 34, Math.cos(t * 14 + j))); }); const m = [HAM, LOR, FRI].filter((a) => t > a).length; bird("goose", 150, GY + 8, { t, s: 1.74, look: [0.9, -0.3], shock: m / 3, open: m ? 0.3 + 0.2 * m : 0.1, w: -0.2 - 0.12 * m }); hams(t, "#B8620E", "#FFBA3F");
  }

  // ---------- 6: the scary part ----------
  function scary(t) {
    const fl = Math.max(hit(t, SCARY - 0.02, 0.5), hit(t, SCARY + 0.22, 0.4), hit(t, MAYBE, 0.3)), q = pr(t, BUILT - 0.1, 0.25, E.back); bgd("night"); if (fl > 0.05) { rect(-40, -40, W + 80, H, `rgba(200,205,255,${0.55 * fl})`); } ground(GY - 14, "#1B1252", "#5A4FB8"); kitchen(640, GY - 4, 1.02, { t, look: [-0.8, 0], mood: 1, r: 0.01 * Math.sin(t * 3) }); rect(-60, -60, W + 120, GY + 46, `rgba(16,8,60,${0.4 * (1 - fl)})`); poly([[850, 470], [780, 620], [840, 620], [770, 780], [920, 590], [860, 590], [930, 470]].map(([a, c]) => [a + 40, c + 20]), `rgba(255,240,180,${clamp(fl * 2.4 - 0.5)})`); g.save(); g.globalAlpha *= 0.4; poly([[232, 830], [500, 640], [560, 1010]], C.yelL); g.restore(); bird("goose", 156, GY + 8, { t, s: 1.8, look: [0.9, 0], shock: 0.9, open: 0.4, w: -0.3, r: 0.01 * Math.sin(t * 38) }); at2(236, 838, () => { rect(-42, -15, 66, 30, "#9A9FC6", 8); poly([[22, -18], [54, -32], [54, 32], [22, 18]], C.yel); }); if (q > 0) at2(664, 560, () => big("?", 0, 0, 190, C.yel), { s: q, r: 0.12 * Math.sin(t * 5) }); hams(t, "#0C0730", "#30237C", { mood: 1 });
  }
  function oldowner(t) {
    const go = pr(t, DID + 0.12, 0.9, E.io), lf = pr(t, w(6, 14) - 0.2, 1.15, E.io), ld = pr(t, YOU - 0.12, 0.16, E.in), hb = lerp(300, -330, go), bang = t < DID ? Math.abs(Math.sin(t * 11)) : 0; bgd("teal"); ground(GY - 14, "#2E9E66", "#7FE0A0"); kitchen(530, GY - 4, 0.94, { t, look: [t > LTR ? 0.8 : -0.8, 0], mood: 1 }); sign("SOLD", 430, 640, 56, C.coral, "#FFF", { s: pr(t, DID, 0.25, E.back), r: -0.07 });
    if (t < DID) at2(384, 846, () => { rect(-9, -8, 18, 130, "#8A4F24", 7); rect(-46, -40, 92, 46, C.ink, 9); rect(-40, -34, 80, 34, "#9A9FC6", 7); }, { r: 0.5 + 0.9 * bang }); bird("hornbill", hb, GY + 8, { t, s: 1.72, f: go > 0 ? -1 : 1, look: [0.8, 0], open: t < DID ? 0.2 : 0.4, w: t < DID ? -0.3 - 0.3 * bang : 1.7, run: go > 0 && go < 1 ? 1 : 0 }); if (go > 0 && go < 1) at2(hb + 96, GY - 40 - 10 * Math.abs(Math.sin(t * 12)), () => { rect(-56, -48, 112, 82, "#8A4F24", 12); rect(-56, -18, 112, 9, C.yel); g.beginPath(); g.arc(0, -48, 20, Math.PI, 0); g.lineWidth = 8; g.strokeStyle = "#6B3A18"; g.stroke(); });
    bird("goose", 934, GY + 8, { t, s: 1.74, f: -1, look: [0.8, lf > 0.4 ? -0.6 : 0], shock: ld || (lf > 0.5 ? 0.7 : 0), open: lf > 0.5 ? 0.6 : 0.1, w: ld ? -0.5 : t < LTR ? -0.25 : 1.7 }); if (t < LTR + 0.2) key(800, 838, 0.72, -0.4 + 0.12 * Math.sin(t * 7)); if (lf > 0) env(lerp(lerp(-160, 730, lf), 800, ld), lerp(590 - 40 * Math.sin(Math.PI * lf * 1.5), 850, ld), 0.98, { t, face: 1, look: [1, 0], r: 0.06 * Math.sin(t * 5) }); if (ld) at2(960, 660, () => big("!", 0, 0, 170, C.yel), { s: pr(t, YOU, 0.2, E.back), r: 0.1 }); hams(t, "#1C7A4C", "#4BC27A");
  }

  // ---------- 7: count the rooms ----------
  const cells = [[-226, -294, 162, 140], [-56, -294, 162, 140], [-226, -146, 104, 140], [-114, -146, 104, 140], [-2, -146, 108, 140]]; // the five rooms on the plan are the five rooms of the house
  function plan(t) {
    const b = pr(t, ASKF - 0.05, 0.35, E.back), a = pr(t, w(7, 7) - 0.05, 0.16, E.out); bgd("vio"); ground(GY - 14, "#2C1A78", "#8E75E0"); bird("goose", 160, GY + 8, { t, s: 1.8, look: [0.9, b ? -0.2 : 0], open: 0.35 * Math.abs(Math.sin(t * 9)), w: b ? -0.3 : 1.7 }); if (b < 1) { home(700, GY - 8, 1.24 * (1 - b), { t, look: [-0.8, 0] }); sign("FOR SALE", 700, 900, 52, C.coral, "#FFF", { s: 1 - b, post: 130 }); }
    if (b > 0) { blueprint(660, 760, 1.5 * b, { r: 0.03 + 0.015 * Math.sin(t * 2), fn: () => { cells.forEach(([x, y, a, c]) => { g.beginPath(); g.rect((x + 60) * 0.72, (y + 150) * 0.72, a * 0.72, c * 0.72); g.lineWidth = 7; g.strokeStyle = "#FFF"; g.stroke(); }); }, extra: () => stamp("APPROVED", 66, 108, 44, "#1E9E54", a, -0.1) }); if (a) ring(t, w(7, 7), 660, 760, 420); } hams(t, "#20105E", "#573ABD");
  }
  function rooms(t) {
    const x6 = pr(t, w(7, 14) - 0.06, 0.26, E.back), wy = pr(t, WHY - 0.12, 0.25, E.back), n = t < CNT ? 0 : Math.min(5, 1 + Math.floor((t - CNT) / Math.max(0.09, (ONE - CNT) / 5))), cs = ["#FFCB5E", "#6BD98F", "#8FD8FF", "#FFA9C6", "#C9B7FF"]; bgd("teal"); ground(GY - 14, "#2E9E66", "#7FE0A0"); bird("goose", 120, GY + 8, { t, s: 1.56, look: [0.9, -0.2], shock: x6 * 0.7, open: 0.3, w: t > CNT && t < ONE ? -0.2 + 0.2 * Math.sin(t * 20) : 1.7 });
    at2(576, GY - 12, () => { rect(-226, -330, 330, 10, C.ink); poly([[-262, -304], [-60, -424], [142, -304]], "#D93A55"); line([[-262, -304], [142, -304]], C.ink, 12); rect(-232, -300, 344, 300, C.ink, 8); if (x6 > 0) at2(112, 0, () => { rect(0, -178, 214, 178, C.ink, 8); rect(10, -168, 194, 158, "#FF6B7F", 5); poly([[-8, -174], [226, -196], [226, -170], [-8, -150]], "#5E66A8"); at2(107, -92, () => { circ(-28, 0, 19, "#FFF"); circ(28, 0, 19, "#FFF"); circ(-28 - 6, 2, 9, C.ink); circ(28 - 6, 2, 9, C.ink); g.beginPath(); g.arc(0, 40, 16, 1.15 * Math.PI, 1.85 * Math.PI); g.lineWidth = 7; g.strokeStyle = C.ink; g.stroke(); }); }, { sx: x6, sy: 1, r: 0.012 * Math.sin(t * 30) * x6 });
      cells.forEach(([x, y, a, c], i) => { const on = i < n; rect(x, y, a, c, on ? cs[i] : "#2B2F66", 4); if (on) big(String(i + 1), x + a / 2, y + c / 2 + 30, 86, "#FFF"); }); });
    if (x6 > 0) { at2(795, 760, () => big("6", 0, 0, 150, C.yel), { s: x6 * (1 - wy), r: 0.08 }); } if (wy > 0) at2(796, 770, () => big("?", 0, 0, 210, C.yel), { s: wy, r: 0.12 * Math.sin(t * 6) }); if (wy > 0) ham(lerp(1320, 972, wy), GY + 12, 0.52, { t, look: [-0.8, 0.1], r: -0.08 }); hams(t, "#1C7A4C", "#4BC27A", { stop: t > MANY });
  }

  // ---------- words, order ----------
  const HEADS = [
    [0, SEND - 0.14, "THE COUNCIL CAN", 102, C.cream, { sub: "knock down your kitchen", sc: C.yel, ss: 78, p: KNOCK }], [SEND - 0.08, w(2, 0) - 0.3, "AND SEND YOU", 112, C.cream, { sub: "the bill", at: BILL - 0.1, sc: C.yel, ss: 96, p: BILL }],
    [w(2, 0) + 0.02, w(2, 5) - 0.08, "TO BUILD AT HOME", 100, C.cream, { p: w(2, 4) }], [w(2, 5), PAPER - 0.4, "YOU NEED A YES", 108, C.yel, { sub: "from the council", at: w(2, 9), sc: C.cream, ss: 80, p: YES }], [PAPER - 0.3, w(3, 0) - 0.3, "ON PAPER", 130, C.yel, { p: PAPER }],
    [w(3, 0) + 0.02, KITS + 0.6, "NOT JUST KITCHENS", 96, C.cream, { p: KITS }], [KITS + 0.7, COUNT - 0.1, "A NEW ROOF", 118, C.cream, { sub: "over the porch", at: w(3, 8), sc: C.yel, ss: 84, p: ROOF }], [COUNT - 0.04, w(4, 0) - 0.3, "CAN COUNT TOO", 108, C.yel, { p: COUNT }],
    [w(4, 0) + 0.02, w(4, 2) - 0.1, "NO YES?", 134, C.yel, { p: NOYES }], [w(4, 2), TAKE - 0.12, "THEY SEND A LETTER", 94, C.cream, { p: LET }], [TAKE - 0.05, w(4, 11) - 0.1, "TAKE IT DOWN", 114, C.yel, { sub: "yourself", at: SELF, sc: C.cream, ss: 88, p: w(4, 9) }], [w(4, 11) - 0.04, w(5, 0) - 0.3, "BY THIS DATE", 118, C.cream, { p: DATE }],
    [w(5, 0) + 0.02, w(5, 2) - 0.1, "IGNORE IT?", 128, C.cream], [w(5, 2), THEN - 0.3, "THEY CAN DO IT", 112, C.yel, { p: DOIT }], [THEN + 0.02, HAM - 0.3, "THEN YOU PAY", 118, C.cream, { p: PAY }], [HAM - 0.2, w(5, 17) - 0.1, "FOR ALL OF IT", 116, C.cream, { p: LOR }], [w(5, 17), w(6, 0) - 0.3, "EVEN STORAGE", 116, C.yel, { p: FRI }],
    [w(6, 0) + 0.02, MAYBE - 0.1, "THE SCARY PART", 108, C.coral, { p: SCARY }], [MAYBE, OLD - 0.3, "MAYBE YOU", 122, C.cream, { sub: "didn’t build it", at: w(6, 6), sc: C.yel, ss: 88, p: BUILT }], [OLD + 0.02, LTR - 0.1, "THE OLD OWNER DID", 96, C.cream, { p: DID }], [LTR, w(7, 0) - 0.3, "THE LETTER", 120, C.cream, { sub: "still comes to you", at: w(6, 16), sc: C.yel, ss: 82, p: YOU }],
    [w(7, 0) + 0.02, ASKF - 0.08, "BEFORE YOU BUY", 106, C.cream, { p: BUY }], [ASKF, w(7, 9) - 0.32, "ASK FOR THE PLAN", 98, C.yel, { p: w(7, 7) }], [w(7, 9) + 0.02, ONE - 0.1, "COUNT THE ROOMS", 100, C.cream, { p: ROOMS }], [ONE, w(7, 16) - 0.08, "ONE TOO MANY?", 110, C.yel, { p: w(7, 14) }], [w(7, 16), FOL - 0.3, "ASK WHY", 134, C.cream, { p: WHY }],
  ];
  const NOTES = [
    [w(1, 2), w(2, 0) - 0.35, ["If it went up without the council’s approval."]],
    [w(2, 1), w(3, 0) - 0.35, ["Street, Drainage and Building Act 1974, Section 70."]],
    [w(3, 1), w(4, 0) - 0.35, ["Section 70(16). Rules for small works differ,", "so ask your own council."]],
    [w(4, 1), w(5, 0) - 0.35, ["A notice to the owner of the land.", "Section 72(1)."]],
    [w(5, 1), THEN - 0.35, ["People inside get at least 30 days’ notice.", "Section 72(6)."]],
    [THEN + 0.05, w(6, 0) - 0.35, ["Taking it down, moving things, storing them.", "Section 72(3), (5)."]],
    [OLD + 0.05, w(7, 0) - 0.35, ["The notice goes to the owner of the land.", "Section 72(1)."]],
    [w(7, 1), FOL - 0.35, ["Peninsular Malaysia. Not legal advice."]],
  ];
  film(hook, [[w(2, 0), first], [w(3, 0), porch], [w(4, 0), letter, 0, 1], [w(5, 0), ignore], [THEN, receipt, 1, 0, 0.3], [w(6, 0), scary, 0, 1], [OLD, oldowner, 1, 0, 0.3], [w(7, 0), plan], [w(7, 9), rooms, 1, 0, 0.3], [FOL, (q) => hook(q - F), 0, -1, 0.5]]);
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
