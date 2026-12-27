// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best.
// Two agents and a phone that sees through costumes -> the tag, piece by piece -> scan, same face, name, agency -> the fox prints QR codes -> .gov.my -> the line-up -> where the deposit goes -> scan first, pay later -> the two agents again, loops.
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
  // ---------- cues ----------
  const GY = 1040, F = Q.film, w = (v, i) => at(v, i);
  const NOT = w("vo01", 5), SCAN = w("vo01", 8), MY = w("vo02", 0), TAGW = w("vo02", 7), PHO = w("vo02", 9), NUM = w("vo02", 11), QRC = w("vo02", 14), SC2 = w("vo03", 0), OPEN = w("vo03", 4), FACE = w("vo03", 8), NAM = w("vo03", 10), AGC = w("vo03", 12);
  const BUT = w("vo04", 0), WEB = w("vo04", 3), SCAM = w("vo04", 5), REAL = w("vo04", 10), GOV = w("vo04", 14), DMY = w("vo04", 15), NOTAG = w("vo05", 0), NONUM = w("vo05", 2), ILL = w("vo05", 6), FINE = w("vo05", 9), RM = w("vo05", 13), JAIL = w("vo05", 15), BOTH = w("vo05", 20);
  const DEP = w("vo06", 0), NEV = w("vo06", 3), OWN = w("vo06", 7), S1 = w("vo07", 1), PAY = w("vo07", 3), FOL = w("vo08", 0);
  const Z = { tag: [MY - 0.45, 0.5], fac: [SCAM - 0.4, 0.5], bar: [REAL - 0.4, 0.45], line: [NOTAG - 0.45, 0.5], dep: [DEP - 0.45, 0.5], two: [w("vo07", 0) - 0.4, 0.45], home: [FOL - 0.5, 0.5] };
  const push = (a, b, k, dx, dy) => { g.save(); g.translate(-W * dx * k, -H * dy * k); a(); g.restore(); g.save(); g.translate(W * dx * (1 - k), H * dy * (1 - k)); b(); g.restore(); };
  const big = (s, x, y, size, c) => { g.font = `800 ${size}px Outfit`; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.lineJoin = "round"; g.lineWidth = Math.max(10, size * 0.15); g.strokeStyle = C.ink; g.strokeText(s, x, y); g.strokeText(s, x, y + size * 0.05); g.fillStyle = c; g.fillText(s, x, y); };
  const sky = (c, hs, y = 780) => { g.fillStyle = c; g.fillRect(-60, -60, W + 120, H + 120); halo(540, y, [1150, 900, 690, 500], hs); };
  const TEAL = ["#0FA6A6", "#22B8B2", "#3FCABF", "#66DACB"], VIO = ["#36238C", "#40299C", "#4B31AC", "#573ABD"], PINK = ["#FF6F6B", "#FF8479", "#FF9A88", "#FFB59D"];
  const ground = (y, c, l) => { rect(-40, y, W + 80, 1100, c); rect(-40, y, W + 80, 12, l); };
  const tick = (x, y, s, ok = 1) => at2(x, y, () => { circ(0, 5, 46, "rgba(20,10,60,.3)"); circ(0, 0, 46, C.ink); circ(0, 0, 39, ok ? "#27C46B" : "#FF2D46"); if (ok) line([[-19, 1], [-5, 17], [21, -16]], "#FFF", 12); else { line([[-16, -16], [16, 16]], "#FFF", 12); line([[16, -16], [-16, 16]], "#FFF", 12); } }, { s });
  const QRM = Array.from({ length: 441 }, (_, i) => rnd(i * 5 + 3) > 0.52); // random squares: it opens nothing
  function qr(x, y, z, c = C.ink) { at2(x, y, () => { const u = z / 21; for (let r = 0; r < 21; r++) for (let q = 0; q < 21; q++) { const f = (r < 8 && q < 8) || (r < 8 && q > 12) || (r > 12 && q < 8); if (!f && QRM[r * 21 + q]) rect(q * u - z / 2, r * u - z / 2, u + 0.5, u + 0.5, c); } [[0, 0], [14, 0], [0, 14]].forEach(([q, r]) => { const X = q * u - z / 2, Y = r * u - z / 2; rect(X, Y, 7 * u, 7 * u, c, u); rect(X + u, Y + u, 5 * u, 5 * u, "#FFF", u * 0.6); rect(X + 2 * u, Y + 2 * u, 3 * u, 3 * u, c, u * 0.5); }); }); }
  function phone(x, y, pw, ph, fn, o = {}) { at2(x, y, () => { rect(-pw / 2 - 20, -ph / 2 - 20 + 12, pw + 40, ph + 40, "rgba(20,10,60,.35)", 54); rect(-pw / 2 - 20, -ph / 2 - 20, pw + 40, ph + 40, C.ink, 54); clip(() => box(-pw / 2, -ph / 2, pw, ph, 36), fn); rect(-60, -ph / 2 + 12, 120, 22, C.ink, 11); }, o); }

  // ---------- the fox ----------
  const FX = { a: "#FF8A3C", b: "#E0641F", l: "#FFF3E0" };
  function fox(x, y, o = {}) { const t = o.t || 0, s = o.s || 1; if (!o.air) ell(x, y + 3, 74 * s, 10 * s, "rgba(20,10,60,.28)"); at2(x, y - (o.air || 0), () => {
      at2(-44, -40, () => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-60, 10, -120, -40, -100, -120); g.bezierCurveTo(-60, -90, -30, -60, 10, -24); g.closePath(); fill(FX.a); g.beginPath(); g.moveTo(-100, -120); g.quadraticCurveTo(-104, -84, -92, -66); g.quadraticCurveTo(-74, -84, -76, -100); g.closePath(); fill(FX.l); }, { r: Math.sin(t * 4) * 0.14 });
      [-20, 22].forEach((q) => { line([[q, -28], [q, -6]], C.ink, 15); line([[q - 4, -4], [q + 14, -4]], C.ink, 13); }); const bd = () => { g.beginPath(); g.moveTo(-54, -20); g.bezierCurveTo(-62, -90, -40, -138, 0, -138); g.bezierCurveTo(40, -138, 62, -90, 54, -20); g.closePath(); }; bd(); fill(C.navy); clip(bd, () => { rect(24, -150, 50, 140, C.navyS); poly([[-20, -140], [22, -140], [2, -66]], "#FFF"); poly([[-5, -122], [9, -122], [14, -78], [2, -62], [-10, -78]], o.tie || C.coral); });
      line([[-46, -104], [-74, -66 + (o.arm || 0) * -60]], C.navy, 20); circ(-74, -62 + (o.arm || 0) * -60, 12, FX.a); line([[46, -104], [76, -68 - (o.arm2 ?? o.arm ?? 0) * 60]], C.navyS, 20); circ(76, -64 - (o.arm2 ?? o.arm ?? 0) * 60, 12, FX.a);
      at2(2, -196, () => { [-1, 1].forEach((q) => { poly([[q * 20, -50], [q * 80, -104], [q * 74, -18]], FX.b); poly([[q * 34, -50], [q * 72, -86], [q * 66, -26]], C.ink); }); g.beginPath(); g.moveTo(-84, -26); g.bezierCurveTo(-72, -78, 72, -78, 84, -26); g.bezierCurveTo(76, 14, 28, 40, 0, 58); g.bezierCurveTo(-28, 40, -76, 14, -84, -26); g.closePath(); fill(FX.a); [-1, 1].forEach((q) => { g.beginPath(); g.moveTo(q * 84, -24); g.bezierCurveTo(q * 70, 14, q * 26, 40, 0, 58); g.bezierCurveTo(q * 6, 24, q * 30, 2, q * 84, -24); g.closePath(); fill(FX.l); });
        ell(0, 52, 15, 11, C.ink); const b = { look: [0.5, 0], shock: 0, lid: 0.28, blink: blink(t, 0.5), ...o }; [-1, 1].forEach((q) => { eye(q * 36, -20, 19, b, FX.b); line([[q * 14, -46 + (o.sad ? -8 : 4)], [q * 58, -50 + (o.sad ? 8 : -8)]], C.ink, 7); }); if (o.sad) { ell(62 + 5 * Math.sin(t * 6), -52 + mod(t * 60, 40), 7, 11, "#7FD8FF"); } }, { r: o.hr || 0 });
    }, { sx: s * (o.f || 1) * (1 + (o.sq || 0) * 0.5), sy: s * (1 - (o.sq || 0)), r: o.r || 0 }); }
  const xray = (x, y, s, t) => at2(x, y, () => { // the same fox as the scanner sees it, folded up inside the goose
    g.strokeStyle = "#8CFFE9"; g.lineCap = "round"; const L = (p, k = 7) => line(p, "#8CFFE9", k); at2(6, -160, () => { [-1, 1].forEach((q) => poly([[q * 14, -34], [q * 48, -70], [q * 46, -10]], "#8CFFE9")); g.beginPath(); g.moveTo(-50, -14); g.bezierCurveTo(-40, -48, 40, -48, 50, -14); g.bezierCurveTo(44, 10, 16, 26, 0, 38); g.bezierCurveTo(-16, 26, -44, 10, -50, -14); g.closePath(); fill("#8CFFE9"); [-1, 1].forEach((q) => { circ(q * 20, -10, 13, "#0B3B4A"); circ(q * 20 + 3, -8, 5, "#FF2D46"); }); [-10, 0, 10].forEach((q) => L([[q, 18], [q, 28]], 4)); }); L([[4, -118], [-4, -40]], 9); for (let i = 0; i < 4; i++) { L([[-24, -106 + i * 17], [24, -108 + i * 17]], 6); } L([[-24, -104], [-50, -70], [-28, -50]]); L([[24, -106], [46, -74], [30, -48]]); L([[-4, -40], [-22, -20], [-22, 0]]); L([[-4, -40], [18, -20], [18, 0]]); g.beginPath(); g.moveTo(-10, -44); g.bezierCurveTo(-60, -30, -96, -60, -84, -104); g.lineWidth = 8; g.stroke(); }, { s });

  // ---------- 1: two agents and a scanner ----------
  function belt(t, y) { rect(-40, y, W + 80, 150, "#2B2F73"); rect(-40, y, W + 80, 22, "#474DA3"); for (let x = mod(t * 90, 90) - 90; x < W + 60; x += 90) rect(x, y + 4, 8, 14, "#2B2F73"); for (let x = 60; x < W; x += 160) { circ(x, y + 86, 34, C.ink); circ(x, y + 86, 14, "#8E9BDD"); } }
  function luggage(t, y) { for (let i = 0; i < 6; i++) { const x = mod(i * 260 + t * 90, 1560) - 180, k = i % 6; at2(x, y, () => { if (k === 0) { rect(-80, -110, 160, 110, "#8A4F24", 16); rect(-80, -70, 160, 12, C.yel); g.beginPath(); g.arc(0, -110, 30, Math.PI, 0); g.lineWidth = 12; g.strokeStyle = "#6B3A18"; g.stroke(); } else if (k === 1) { circ(-20, -60, 42, C.yel); circ(-20, -60, 20, "#474DA3"); rect(12, -72, 90, 22, C.yel, 6); rect(70, -56, 14, 28, C.yel); rect(90, -56, 12, 22, C.yel); } else if (k === 2) flats(0, 0, 100, 150, { look: [0, -0.5], blink: blink(t, 0.3) }); else if (k === 3) { rect(-64, -150, 128, 150, "#FFF6E3", 8); text("OFFER", 0, -112, 30, C.ink); [0, 1, 2].forEach((q) => rect(-46, -92 + q * 24, 92, 8, "#CFC9EE", 4)); } else if (k === 4) { rect(-70, -100, 140, 100, C.mint, 14); rect(-56, -86, 112, 30, C.ink, 6); for (let q = 0; q < 8; q++) rect(-54 + (q % 4) * 29, -48 + Math.floor(q / 4) * 22, 22, 15, "#FFF", 4); } else { poly([[-80, 0], [-80, -34], [-20, -44], [6, -86], [40, -86], [40, -40], [84, -26], [84, 0]], C.coral); rect(-80, -10, 164, 12, C.ink, 5); } }); } }
  function agents(t, x) { // x: what the phone sees
    if (x) { g.fillStyle = "#0B3B4A"; g.fillRect(-60, -60, W + 120, H + 120); for (let q = 0; q < W; q += 60) rect(q, 0, 2, H, "rgba(140,255,233,.16)"); for (let q = 0; q < H; q += 60) rect(0, q, W, 2, "rgba(140,255,233,.16)"); }
    const y = GY - 4, hop = pr(t, NOT - 0.1, 0.45, E.back), wob = Math.sin(t * 2.2) * 0.02; const hx = lerp(1330, 800, t < 0 ? 0 : hop);
    if (!x) { at2(318, y, () => { ell(-96, -38, 34, 14, FX.a, -0.5); ell(-122, -52, 16, 11, FX.l, -0.5); }, { s: 2.1, r: Math.sin(t * 5) * 0.03 }); bird("goose", 330, y, { t, s: 2.1, look: [t > NOT && t < SCAN ? 0.9 : 0.3, 0], rot: wob, open: t < NOT ? 0.35 * Math.abs(Math.sin(t * 9)) : 0, shock: pr(t, SCAN, 0.2) * (t < SCAN + 0.8 ? 0.8 : 0.5) }); at2(330, y, () => { line([[30, -100], [22, -20]], "#8E93B8", 5); rect(24, -106, 12, 18, "#5B5590", 4); poly([[-4, -196], [-30, -238], [10, -222]], FX.b); }, { s: 2.1, r: wob }); }
    else { g.save(); g.globalAlpha = 0.3; bird("goose", 330, y, { t, s: 2.1, look: [0.3, 0], legs: false, air: 0.01 }); g.restore(); xray(336, y + 2, 2.0, t); big("FAKE", 330, 626, 84, "#FF5E5B"); }
    if (hx < 1300) { bird("hornbill", hx, y, { t, s: 1.95, f: -1, look: [0.7, 0], w: 1.9 - 1.9 * pr(t, NOT + 0.2, 0.3) + 0.15 * Math.sin(t * 7) }); at2(hx - 30, y - 126, () => { line([[-26, -60], [0, 0]], C.coral, 9); line([[30, -60], [0, 0]], C.coral, 9); rect(-38, 0, 76, 94, "#FFF6E3", 10); rect(-38, 0, 76, 22, C.navyS, 8); circ(-14, 42, 12, C.navyL); rect(4, 34, 26, 6, "#8E9BDD", 3); rect(4, 46, 20, 6, "#8E9BDD", 3); qr(0, 72, 26); }, { r: Math.sin(t * 3) * 0.05 }); if (x) big("REAL", hx, 626, 84, "#4CE0B3"); }
  }
  function hook(t) {
    sky("#078D92", TEAL); [[140, 560], [560, 470], [960, 600]].forEach(([x, y], i) => at2(x, y + 20, () => { flats(0, 200, 170, 260 + i * 40, { k: "mint", look: [0, 0.4], blink: blink(t, i) }); }, { a: 0.28 })); ground(GY - 14, "#067A80", "#2FC4BC"); agents(t, 0);
    luggage(t, 1520); belt(t, 1520); rect(-40, 1670, W + 80, 300, "#056A70"); [150, 930].forEach((x) => rect(x - 24, 1660, 48, 280, "#474DA3"));
    const k = pr(t, SCAN - 0.25, 0.3, E.back), px = keys(t, [[0, -300], [SCAN - 0.25, 330, 0.32], [w("vo01", 9) + 0.12, 800, 0.4]], E.io); if (t > SCAN - 0.3) { phone(px, 830, 400, 640, () => { g.save(); g.translate(-px, -830); agents(t, 1); g.restore(); const s = mod(t * 1.3, 1); rect(-200, -320 + s * 640, 400, 10, "#8CFFE9"); rect(-200, -360 + s * 640, 400, 44, "rgba(140,255,233,.22)"); }, { r: 0.02 * Math.sin(t * 7), s: 0.9 + 0.1 * k }); }
  }

  // ---------- 2, 3: the tag, then the scan ----------
  function idTag(x, y, s, t, o = {}) { at2(x, y, () => { line([[-46, -300], [-300, -900]], C.coral, 26); line([[46, -300], [300, -900]], C.coral, 26); rect(-30, -330, 60, 46, "#C5C9E6", 10); rect(-222, -286, 456, 604, "rgba(20,10,60,.3)", 40); rect(-230, -300, 460, 604, "#FFF6E3", 40); clip(() => box(-230, -300, 460, 604, 40), () => rect(-230, -300, 460, 104, C.navy)); rect(-50, -286, 100, 16, C.ink, 8); text("NEGOTIATOR", 0, -220, 44, "#FFF");
      const p = o.p ?? 1, n = o.n ?? 1, q = o.q ?? 1; rect(-196, -166, 176, 200, "#DAD5F2", 18); if (p > 0) at2(-108, -66, () => { rect(-88, -100, 176, 200, "#7FD8FF", 18); clip(() => box(-88, -100, 176, 200, 18), () => bird("hornbill", -8, 128, { t, s: 1.16, legs: false, look: [0.6, 0] })); }, { s: p });
      rect(4, -160, 190, 26, "#CFC9EE", 8); rect(4, -120, 150, 18, "#DAD5F2", 8); if (n > 0) at2(100, -34, () => { rect(-96, -44, 192, 92, C.yel, 16); text("NUMBER", 0, -12, 26, C.ink); text("00000", 0, 32, 44, C.ink); }, { s: n }); if (o.q !== 0) rect(-110, 60, 220, 220, "#DAD5F2", 14); if (q > 0) at2(0, 170, () => { rect(-110, -110, 220, 220, "#FFF", 14); qr(0, 0, 184); }, { s: q }); }, { s, r: o.r || 0 }); }
  function tagScene(t) {
    const sc = pr(t, SC2 - 0.25, 0.45, E.io), drop = pr(t, TAGW - 0.35, 0.6, E.back), op = pr(t, OPEN - 0.1, 0.4, E.back); sky("#2C1A78", VIO); stars(30, 300, 1050, t, 4);
    for (let i = 0; i < 14; i++) { const x = 80 + (i % 5) * 230, y = 1380 + Math.floor(i / 5) * 210 + 14 * Math.sin(t * 2 + i); at2(x, y, () => { line([[-10, -52], [-40, -140]], C.coral, 7); line([[10, -52], [40, -140]], C.coral, 7); rect(-52, -60, 104, 132, "#4B31AC", 12); rect(-52, -60, 104, 26, "#6A4FD0", 12); circ(-20, -4, 18, "#6A4FD0"); qr(16, 36, 40, "#6A4FD0"); }, { r: Math.sin(t * 1.6 + i) * 0.08 }); }
    const pre = 1 - drop; if (pre > 0.01) { bird("hornbill", 540, GY + 20 + 700 * drop, { t, s: 2.4, look: [0.5, 0], open: 0.4 * Math.abs(Math.sin(t * 9)), w: 0.6 + 0.2 * Math.sin(t * 6) }); }
    const tx = lerp(540, 268, sc), ts = lerp(0.98, 0.74, sc), sw = 0.07 * Math.sin(t * 2.6) + 0.35 * hit(t, TAGW, 1.2) * Math.cos((t - TAGW) * 7); if (drop > 0) idTag(tx, 800 - 1100 * (1 - drop), ts, t, { p: pr(t, PHO - 0.05, 0.35, E.back), n: pr(t, NUM - 0.05, 0.35, E.back), q: pr(t, QRC - 0.05, 0.35, E.back), r: sw * (1 - sc * 0.6) });
    if (sc > 0) { const px = lerp(1500, 768, sc); if (t < OPEN + 0.2) { const b = 0.5 + 0.5 * Math.sin(t * 14); g.save(); g.globalAlpha = (0.35 + 0.25 * b) * sc; poly([[px - 180, 720], [px - 180, 880], [tx - 82, 1010], [tx - 82, 846]], "#8CFFE9"); g.restore(); }
      phone(px, 800, 372, 560, () => { rect(-200, -300, 400, 600, op > 0 ? "#FFF" : "#0B3B4A"); if (op <= 0) { qr(0, 0, 170, "#8CFFE9"); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { line([[a * 120, b * 80], [a * 120, b * 120], [a * 80, b * 120]], "#FFF", 10); }); rect(-130, -120 + 240 * mod(t * 1.6, 1), 260, 7, "#8CFFE9"); return; }
        at2(0, 0, () => { rect(-186, -280, 372, 96, C.navy); text("OFFICIAL REGISTER", 0, -208, 31, "#FFF"); rect(-160, -160, 130, 146, "#7FD8FF", 14); clip(() => box(-160, -160, 130, 146, 14), () => bird("hornbill", -102, 54, { t, s: 0.86, legs: false, look: [0.6, 0] })); rect(-8, -140, 160, 24, C.navyL, 8); rect(-8, -100, 120, 18, "#CFC9EE", 8); rect(-160, 16, 320, 78, "#EEF0FF", 14); text("Name", -138, 66, 32, C.ink, { al: "left" }); rect(-160, 108, 320, 78, "#EEF0FF", 14); text("Agency", -138, 158, 32, C.ink, { al: "left" }); }, { s: op });
        const mk = (a, x, y) => { const k = pr(t, a - 0.05, 0.3, E.back); if (k > 0) tick(x, y, k * 0.72); }; mk(FACE, -34, -26); mk(NAM, 122, 55); mk(AGC, 122, 147); });
      [[FACE, 0], [NAM, 1], [AGC, 2]].forEach(([a, i]) => { const k = hit(t, a, 0.7); if (k > 0.02) { g.save(); g.globalAlpha = k; line([[tx - 20, 700 + i * 90], [px - 190, 730 + i * 90]], C.mint, 9); g.restore(); } }); }
  }

  // ---------- 4: the fox prints his own ----------
  function factory(t) {
    sky("#5A2A72", DUSKY); for (let i = 0; i < 3; i++) { const x = 160 + i * 380; rect(x - 70, 560, 140, 500, "#4B2363", 8); rect(x + 30, 560, 40, 500, "#3D1B53", 8); for (let k = 0; k < 4; k++) { const q = mod(t * 0.4 + k / 4 + i * 0.2, 1); circ(x + q * 60, 540 - q * 190, 30 + q * 46, `rgba(255,214,190,${0.4 * (1 - q)})`); } } ground(GY - 14, "#3D1B53", "#7A3478");
    rect(300, 640, 420, 330, "#8E93B8", 26); rect(300, 640, 420, 60, "#C5C9E6", 26); rect(350, 720, 320, 130, C.ink, 14); text("QR-MAKER 3000", 510, 798, 38, "#8CFFE9"); const p = Math.abs(Math.sin(t * 8)); rect(340, 870 + 40 * p, 340, 50, "#5B5590", 10); rect(-40, 990, W + 80, 60, C.ink); for (let x = mod(t * 240, 70) - 70; x < W; x += 70) rect(x, 996, 40, 10, "#5B5590", 4);
    for (let i = 0; i < 6; i++) { const x = mod(i * 200 + t * 240, 1240) - 100; at2(x, 936, () => { rect(-62, -56, 124, 112, "#FFF", 10); qr(0, 0, 92); }, {}); } fox(870, 990, { t, s: 1.35, f: -1, arm: 0.6 + 0.4 * Math.sin(t * 12), look: [0.8, 0.4], lid: 0.35 });
    for (let i = 0; i < 26; i++) { const s = 1 + (i % 4) * 0.28, x = 60 + rnd(i) * 960, y = mod(rnd(i * 3) * 800 + t * (90 + 60 * (i % 3)), 860) + 1220; at2(x, y, () => { rect(-56, -56, 112, 112, "#FFF", 8); qr(0, 0, 88, i % 2 ? C.ink : "#7A1330"); }, { s, r: rnd(i * 5) * 2 + t * (rnd(i) - 0.5) }); }
  }
  const DUSKY = ["#6E2F78", "#87377C", "#A8467E", "#CC5A7C"];
  function address(t) { // bars with addresses: only one ending is right
    sky("#0D5FB8", ["#1F78D1", "#3590E3", "#54A8F0", "#7CC2F8"]); const row = (y, a, s, ok) => { const k = pr(t, a, 0.32, E.back); if (k <= 0) return; at2(540, y, () => { rect(-430, -52, 860, 112, "rgba(20,10,60,.3)", 40); rect(-430, -60, 860, 112, "#FFF", 40); at2(-372, -4, () => { rect(-20, -6, 40, 32, ok ? "#27C46B" : "#FF2D46", 7); g.beginPath(); g.arc(0, -6, 13, Math.PI, 0); g.lineWidth = 7; g.strokeStyle = ok ? "#27C46B" : "#FF2D46"; g.stroke(); }); text(s, -330, 14, 44, ok ? "#8E9BDD" : C.ink, { al: "left" }); }, { s: k }); };
    row(610, REAL - 0.25, "free-agent-check.???", 0); row(748, REAL - 0.1, "100-percent-real.???", 0); [610, 748].forEach((y, i) => { const k = pr(t, REAL + 0.45 + i * 0.12, 0.25, E.back); if (k > 0) tick(930, y - 4, k, 0); }); row(906, REAL + 0.55, "the-official-page", 1);
    [[GOV, ".gov", 690], [DMY, ".my", 836]].forEach(([a, s, x]) => { const k = pr(t, a - 0.04, 0.25, E.back); if (k > 0) at2(x, 902, () => { rect(-76 + (s === ".my" ? 8 : 0), -56, s === ".my" ? 136 : 152, 104, "#27C46B", 22); text(s, 0, 18, 62, "#FFF"); }, { s: k * (1 + 0.2 * hit(t, a, 0.3)) }); }); const d = pr(t, DMY + 0.12, 0.3, E.back); if (d > 0) { tick(955, 850, d); confetti(t, DMY + 0.12, 760, 860, 26, { seed: 5 }); }
    bird("king", 300, 700 - 158, { t, s: 0.8, look: [0.4, 0.9], legs: true }); for (let i = 0; i < 9; i++) { const x = 90 + (i % 3) * 420 + 60 * Math.floor(i / 3), y = 1400 + Math.floor(i / 3) * 180; at2(x + Math.sin(t + i) * 14, y, () => { rect(-170, -40, 340, 80, "rgba(255,255,255,.18)", 40); circ(-126, 0, 16, "rgba(255,255,255,.35)"); rect(-92, -9, 190, 18, "rgba(255,255,255,.35)", 9); }); }
  }

  // ---------- 5: the line-up ----------
  function lineup(t) {
    const stamp = pr(t, ILL - 0.06, 0.18, E.in), shake = hit(t, ILL + 0.1, 0.5) + hit(t, RM + 0.25, 0.4) + hit(t, JAIL + 0.42, 0.5); g.save(); g.translate(Math.sin(t * 70) * 9 * shake, 0); sky("#8797D6", ["#97A7E0", "#A9B8EA", "#BECAF3", "#D5DEFB"]); for (let i = 0; i < 9; i++) { const y = GY - 80 - i * 84; rect(-20, y, W + 40, 7, "#8C9BD6"); [70, 1010].forEach((x) => text(`${1 + i * 0.25}`, x, y - 12, 32, "#6070B4")); } ground(GY - 14, "#8E7A9C", "#B5A2C2"); g.save(); g.globalAlpha = 0.5; ell(540, GY + 10, 330, 60, "#FFF6E3"); g.restore();
    const pile = pr(t, RM - 0.35, 0.9, E.out); fox(540, GY + 10, { t, s: 2.15, sad: t > ILL, look: t > ILL ? [0, 0.3] : [Math.sin(t * 5) * 0.9, 0], lid: t > ILL ? 0 : 0.3, shock: 0.6 * hit(t, ILL, 1) + 0.5 * hit(t, JAIL + 0.4, 0.8), arm: t > JAIL + 0.4 ? 0.7 : 0.15, sq: 0.06 * shake });
    at2(540, GY - 130, () => { const a = pr(t, NOTAG, 0.25) * (1 - pr(t, ILL - 0.1, 0.2)); if (a > 0) { g.setLineDash([16, 12]); box(-60, -66, 120, 150, 14); g.lineWidth = 8; g.strokeStyle = "#FF2D46"; g.stroke(); g.setLineDash([]); text(t < NONUM - 0.05 ? "TAG?" : "NO.?", 0, 26, 42, "#FF2D46"); } }, { s: 1.15 });
    if (t > RM - 0.4) for (let i = 0; i < 54; i++) { const r = Math.floor(i / 18), q = i % 18, a = RM - 0.36 + rnd(i) * 0.5 + r * 0.14, k = pr(t, a, 0.32, E.in); if (k <= 0) continue; const x = 60 + q * 56 + (r % 2) * 26, y = lerp(-80, GY + 40 - r * 40 - 26 * Math.sin((q / 17) * Math.PI), k); circ(x, y + 5, 34, "#B86A14"); circ(x, y, 34, C.yelS); circ(x, y, 26, C.yel); text("RM", x, y + 9, 24, "#B86A14"); }
    const bar = pr(t, JAIL - 0.05, 0.42, E.in); if (bar > 0) at2(0, -900 * (1 - bar), () => { rect(120, 470, 840, 34, C.ink, 8); rect(120, 1030, 840, 34, C.ink, 8); for (let x = 150; x < 960; x += 84) { rect(x, 480, 26, 570, "#5B5590", 6); rect(x, 480, 9, 570, "#8E88BE", 5); } });
    if (stamp > 0 && t < FINE - 0.1) at2(540, 820, () => { rect(-400, -78, 800, 156, "#FF2D46", 22); rect(-384, -62, 768, 124, "#FFF6E3", 14); text("ILLEGAL BROKER", 0, 32, 90, "#FF2D46"); }, { r: -0.1, s: 2.4 - 1.4 * stamp, a: stamp });
    for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) { const x = 110 + i * 220 + (r % 2) * 90, y = 1500 + r * 190 + 10 * Math.abs(Math.sin(t * 5 + i + r)); bird(["goose", "king", "hornbill"][(i + r) % 3], x, y + 60, { t: t + i, s: 1.25 + r * 0.15, f: x > 540 ? -1 : 1, look: [0.6, -0.8], legs: false, shock: shake > 0.3 ? 0.7 : 0, open: shake > 0.3 ? 0.6 : 0 }); } g.restore();
  }

  // ---------- 6: where the deposit goes ----------
  function deposit(t) {
    sky("#E8504F", PINK); ground(GY - 14, "#A93A56", "#FF9A88"); const n = pr(t, NEV - 0.05, 0.3, E.back), go = pr(t, OWN - 0.3, 0.7, E.io); fox(230, GY, { t, s: 1.45, arm: 0.2, arm2: 0.9, look: [0.8, -0.3], sad: n > 0.5, lid: n > 0.5 ? 0 : 0.35 }); at2(230, GY - 90, () => { rect(-64, -10, 128, 84, C.navyL, 12); text("MINE!", 0, 42, 34, "#FFF"); }, { s: 1.1 });
    at2(850, GY, () => { ell(0, 4, 170, 14, "rgba(20,10,60,.25)"); rect(-150, -330, 300, 334, "#C5C9E6", 22); rect(-150, -330, 300, 26, "#EDEFFB", 14); rect(-124, -292, 248, 268, "#9A9FC6", 16); circ(0, -160, 74, C.navyS); circ(0, -160, 60, "#EDEFFB"); at2(0, -160, () => [0, 1, 2].forEach((i) => at2(0, 0, () => rect(-50, -7, 100, 14, C.navyS, 7), { r: i * 1.047 })), { r: go * 4 }); circ(0, -160, 16, C.yel); rect(-128, -72, 256, 46, C.yel, 10); text("CLIENT ACCOUNT", 0, -39, 28, C.ink); });
    const ex = lerp(540, 850, go), ey = lerp(790, 640, go) - 240 * go * (1 - go) + 10 * Math.sin(t * 4), es = 1 - 0.45 * pr(go, 0.7, 0.3); if (go < 1) at2(ex, ey, () => { rect(-120, -72, 240, 154, "rgba(20,10,60,.25)", 14); rect(-120, -80, 240, 154, "#4CE0B3", 14); rect(-120, -80, 240, 154, "rgba(0,0,0,.0)"); poly([[-120, -80], [120, -80], [0, 20]], "#22B08C"); circ(0, 6, 34, C.yel); text("RM", 0, 18, 32, "#B86A14"); }, { s: es, r: -0.08 + 0.2 * go }); else { tick(980, 720, pr(t, OWN + 0.35, 0.25, E.back)); confetti(t, OWN + 0.4, 850, 700, 22, { seed: 9 }); }
    if (n > 0) tick(140, 640, n * 1.15, 0); for (let i = 0; i < 10; i++) { const x = mod(i * 230 + t * 40 * (i % 2 ? 1 : -1), 1240) - 80, y = 1400 + Math.floor(i / 4) * 180; at2(x, y, () => { rect(-90, -48, 180, 96, "#C94A62", 12); circ(0, 0, 28, "#A93A56"); rect(-80, -38, 26, 16, "#A93A56", 4); rect(54, 22, 26, 16, "#A93A56", 4); }, { r: Math.sin(i) * 0.3 }); }
  }
  function twoSteps(t) {
    sky("#078D92", TEAL); const a = pr(t, w("vo07", 0) - 0.1, 0.3, E.back), b = pr(t, PAY - 0.08, 0.3, E.back); at2(300, 800, () => { rect(-196, -240, 392, 500, "#056A70", 44); rect(-196, -256, 392, 500, "#FFF6E3", 44); circ(-140, -200, 44, C.coral); text("1", -140, -181, 54, "#FFF"); phone(20, -30, 170, 260, () => { rect(-100, -140, 200, 280, "#0B3B4A"); qr(0, 10, 110, "#8CFFE9"); rect(-90, -70 + 150 * mod(t * 1.4, 1), 180, 6, "#8CFFE9"); }); text("SCAN", 0, 206, 66, C.ink); }, { s: a }); at2(780, 800, () => { rect(-196, -240, 392, 500, "#056A70", 44); rect(-196, -256, 392, 500, "#FFF6E3", 44); circ(-140, -200, 44, C.coral); text("2", -140, -181, 54, "#FFF"); for (let i = 0; i < 3; i++) at2(20 + i * 8, -20 - i * 30, () => { rect(-110, -62, 220, 124, i % 2 ? "#4CE0B3" : "#22B08C", 12); circ(0, 0, 36, C.yel); text("RM", 0, 12, 32, "#B86A14"); }, { r: -0.1 + i * 0.09 }); text("PAY", 0, 206, 66, C.ink); }, { s: b }); if (b > 0.5) at2(540, 800, () => { poly([[-34, -34], [10, -34], [10, -64], [62, 0], [10, 64], [10, 34], [-34, 34]], C.yel); }, { s: b * (1 + 0.1 * Math.sin(t * 9)) });
    luggage(t, 1520); belt(t, 1520); rect(-40, 1670, W + 80, 300, "#056A70");
  }

  // ---------- words ----------
  function button(t) {
    const n = w("vo08", 1), m = w("vo08", 2), tap = fin("vo08") - 0.1, gone = 1 - pr(t, F - 0.34, 0.16, E.in), k = pr(t, FOL - 0.05, 0.4, E.back) * gone, p1 = hit(t, tap, 0.35); if (k <= 0) return;
    at2(540, 344, () => { rect(-352, -62, 704, 142, "#8E2340", 44); at2(0, 12 * p1, () => { rect(-352, -74, 704, 138, C.coral, 44); rect(-328, -65, 656, 18, "rgba(255,255,255,.22)", 9); text("Follow senanghomes", 0, 20, 66, "#FFF", { sh: C.coralS }); }); }, { s: k * (1 + 0.04 * hit(t, n, 0.4)) });
    const q = pr(t, m - 0.05, 0.35, E.back) * gone; if (q > 0) at2(540, 466, () => big("for more info", 0, 14, 56, C.cream), { s: q });
  }
  function heads(t) {
    const one = (a, b, s, size, c, sub, sc, { p = 0, ss = 54, d = 0.3 } = {}) => { if (t < a - 0.05 || t >= b) return; const k = a <= 0 ? 1 : pr(t, a - 0.05, d, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in); at2(540, ss > 80 ? 338 : 352, () => big(s, 0, 28, size, c), { s: k * o * (1 + 0.16 * p) }); if (sub) at2(540, ss > 80 ? 448 : 444, () => big(sub, 0, 14, ss, sc), { s: k * o }); };
    if (t > F - 0.2) return one(F - 0.15, 99, "DON'T TRUST", 124, C.cream, "YOUR PROPERTY AGENT", C.yel, { ss: 82, d: 0.16 });
    one(0, NOT - 0.05, "DON'T TRUST", 124, C.cream, "YOUR PROPERTY AGENT", C.yel, { ss: 82 }); one(NOT, SCAN - 0.08, "NOT EVEN OURS", 118, C.cream); one(SCAN - 0.04, Z.tag[0] + 0.1, "SCAN", 124, C.cream, "YOUR AGENT", C.yel, { ss: 82, d: 0.2 });
    one(MY + 0.05, PHO - 0.08, "REAL AGENTS", 124, C.cream, t < w("vo02", 5) ? null : "carry a tag", C.yel, { ss: 72 }); one(PHO, NUM - 0.06, "A PHOTO", 132, C.yel); one(NUM, w("vo02", 12) - 0.04, "A NUMBER", 132, C.yel); one(w("vo02", 13), SC2 - 0.3, "A QR CODE", 132, C.yel);
    one(SC2 - 0.05, OPEN - 0.06, "SCAN IT", 140, C.yel); one(OPEN, w("vo03", 7) - 0.06, "IT SHOULD OPEN", 104, C.cream, "the official register", C.yel, { ss: 66 }); one(w("vo03", 7), BUT - 0.1, t < w("vo03", 9) - 0.05 ? "SAME FACE" : t < w("vo03", 11) - 0.05 ? "SAME NAME" : "SAME AGENCY", 118, C.yel, null, null, { p: hit(t, NAM, 0.3) + hit(t, AGC, 0.3) });
    one(BUT + 0.02, Z.fac[0] + 0.1, "BUT CHECK", 124, C.cream, t < WEB - 0.05 ? null : "the web address", C.yel, { ss: 72 }); one(SCAM + 0.05, Z.bar[0] + 0.05, "SCAMMERS", 132, C.cream, t < w("vo04", 7) ? null : "make QR codes too", C.yel, { ss: 68 }); one(REAL, Z.line[0] + 0.1, "THE REAL ONE", 116, C.cream, t < w("vo04", 12) ? null : "ends in .gov.my", C.yel, { ss: 74 });
    one(NOTAG, NONUM - 0.06, "NO TAG?", 140, C.cream); one(NONUM, ILL - 0.1, "NO NUMBER?", 132, C.cream); one(ILL - 0.02, FINE - 0.06, "THAT'S AN", 110, C.cream, "illegal broker", C.yel, { ss: 76 }); one(FINE, JAIL - 0.2, t < RM - 0.1 ? "THE FINE?" : "RM300,000", 138, C.yel, t < RM + 0.3 ? null : "at most", C.cream, { ss: 60, p: hit(t, RM, 0.4) }); one(JAIL - 0.1, BOTH - 0.35, "3 YEARS IN JAIL", 108, C.yel); one(BOTH - 0.05, Z.dep[0] + 0.1, "OR BOTH", 140, C.yel);
    one(DEP + 0.05, Z.two[0] + 0.1, "YOUR DEPOSIT?", 112, C.cream, t < NEV - 0.05 ? null : "never the agent's own account", C.yel, { ss: 58 }); one(w("vo07", 0) + 0.02, Z.home[0] + 0.12, t < PAY - 0.08 ? "SCAN FIRST" : "PAY LATER", 132, C.yel, null, null, { p: hit(t, PAY, 0.3) });
  }
  const NOTES = [
    [TAGW + 0.2, SC2 - 0.2, ["Our own drawing, not a real tag or code."]],
    [OPEN + 0.1, BUT, ["The register of the Board of Valuers, Appraisers,", "Estate Agents and Property Managers."]],
    [RM + 0.2, Z.dep[0], ["Up to RM300,000, up to 3 years, or both.", "Act 242, Section 30."]],
    [NEV, Z.two[0], ["It goes to the agency's client account,", "the lawyer or the developer."]],
  ];
  function note(t) { NOTES.forEach(([a, b, ls]) => { if (t < a || t > b + 0.1) return; g.save(); g.globalAlpha *= pr(t, a, 0.25) * (1 - pr(t, b, 0.1)); g.font = "800 28px Outfit"; const nw = Math.max(...ls.map((s) => g.measureText(s).width)) + 44; rect(540 - nw / 2, 1200, nw, 10 + ls.length * 35, "rgba(27,17,71,.72)", 16); ls.forEach((s, i) => text(s, 540, 1232 + i * 35, 28, C.cream)); g.restore(); }); }

  // ---------- film ----------
  function world(t) {
    if (t < Z.tag[0]) return hook(t); if (inside(t, Z.tag)) return push(() => hook(t), () => tagScene(t), pr(t, ...Z.tag, E.io), 0, 1);
    if (t < Z.fac[0]) return tagScene(t); if (inside(t, Z.fac)) return push(() => tagScene(t), () => factory(t), pr(t, ...Z.fac, E.io), 1, 0);
    if (t < Z.bar[0]) return factory(t); if (inside(t, Z.bar)) return push(() => factory(t), () => address(t), pr(t, ...Z.bar, E.io), 0, 1);
    if (t < Z.line[0]) return address(t); if (inside(t, Z.line)) return push(() => address(t), () => lineup(t), pr(t, ...Z.line, E.io), 1, 0);
    if (t < Z.dep[0]) return lineup(t); if (inside(t, Z.dep)) return push(() => lineup(t), () => deposit(t), pr(t, ...Z.dep, E.io), 1, 0);
    if (t < Z.two[0]) return deposit(t); if (inside(t, Z.two)) return push(() => deposit(t), () => twoSteps(t), pr(t, ...Z.two, E.io), 0, 1);
    if (t < Z.home[0]) return twoSteps(t); if (inside(t, Z.home)) return push(() => twoSteps(t), () => hook(t - F), pr(t, ...Z.home, E.io), 1, 0);
    return hook(t - F);
  }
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
