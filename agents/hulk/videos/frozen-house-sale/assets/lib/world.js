// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best.
// Sold, then frozen -> one form -> nobody asks if it is true -> the title in the ice -> the melt -> they pay -> the buyer's own ice -> sold again, loops.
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
  const FRZ = w("vo01", 2) + 0.05, JUST = w("vo01", 6), MINE = w("vo01", 9), MY = w("vo02", 0), CAV = w("vo02", 5), FORM = w("vo02", 7), OFF = w("vo02", 11), SCARY = w("vo03", 0), WONT = w("vo03", 8), TRUE_ = w("vo03", 14);
  const IN = w("vo04", 0), CANT = w("vo04", 5), NONEW = w("vo04", 8), SIX = w("vo04", 14), MELT = w("vo05", 0), APP = w("vo05", 6), TWO = w("vo05", 10), COURT = w("vo05", 14), GONE = w("vo05", 17), WHY = w("vo06", 0), PAY = w("vo06", 7);
  const BUY = w("vo07", 0), YRS = w("vo07", 5), LAW = w("vo07", 9), NOB = w("vo07", 15), FOL = w("vo08", 0);
  const Z = { off: [MY - 0.36, 0.42], chk: [SCARY - 0.4, 0.45], ttl: [IN - 0.42, 0.45], mlt: [MELT - 0.42, 0.45], pay: [WHY - 0.4, 0.45], buy: [BUY - 0.42, 0.45], home: [FOL - 0.5, 0.5] };
  const push = (a, b, k, dx, dy) => { g.save(); g.translate(-W * dx * k, -H * dy * k); a(); g.restore(); g.save(); g.translate(W * dx * (1 - k), H * dy * (1 - k)); b(); g.restore(); };
  const big = (s, x, y, size, c) => { g.font = `800 ${size}px Outfit`; const mw = g.measureText(s).width; if (mw > 900) { size = size * 900 / mw; g.font = `800 ${size}px Outfit`; } g.textAlign = "center"; g.textBaseline = "alphabetic"; g.lineJoin = "round"; g.lineWidth = Math.max(10, size * 0.15); g.strokeStyle = C.ink; g.strokeText(s, x, y); g.strokeText(s, x, y + size * 0.05); g.fillStyle = c; g.fillText(s, x, y); };
  const sky = (c, hs, y = 780) => { g.fillStyle = c; g.fillRect(-60, -60, W + 120, H + 120); halo(540, y, [1150, 900, 690, 500], hs); };
  const TEAL = ["#0FA6A6", "#22B8B2", "#3FCABF", "#66DACB"], VIO = ["#36238C", "#40299C", "#4B31AC", "#573ABD"], WARM = ["#FF7F5C", "#FF9166", "#FFA877", "#FFC48F"], COLD = ["#1F78D1", "#3590E3", "#54A8F0", "#7CC2F8"], DUSK = ["#5B2F86", "#713A92", "#8D4A9C", "#AD5FA5"];
  const ground = (y, c, l) => { rect(-40, y, W + 80, 1100, c); rect(-40, y, W + 80, 12, l); };
  const cross = (x, y, s) => at2(x, y, () => { circ(0, 5, 46, "rgba(20,10,60,.3)"); circ(0, 0, 46, C.ink); circ(0, 0, 39, "#FF2D46"); line([[-16, -16], [16, 16]], "#FFF", 12); line([[16, -16], [-16, 16]], "#FFF", 12); }, { s });
  const flakes = (n, t, y0, y1, a = 1, seed = 1) => { for (let i = 0; i < n; i++) { const v = 60 + rnd(i + seed) * 120, x = mod(rnd(i * 3 + seed) * W + 34 * Math.sin(t * 1.3 + i), W), y = y0 + mod(rnd(i * 7 + seed) * (y1 - y0) + t * v, y1 - y0), r = 4 + rnd(i * 5 + seed) * 8; circ(x, y, r, `rgba(255,255,255,${0.85 * a})`); } };
  const flake = (x, y, r, c, rot = 0, lw = 5) => at2(x, y, () => { for (let i = 0; i < 6; i++) at2(0, 0, () => { line([[0, 0], [0, -r]], c, lw); line([[-r * 0.24, -r * 0.82], [0, -r * 0.58], [r * 0.24, -r * 0.82]], c, lw); }, { r: i * TAU / 6 }); }, { r: rot });
  const shards = (t, a, x, y, n, { v = 900, life = 0.9, seed = 0, sz = 26 } = {}) => { const u = t - a; if (u < 0 || u > life) return; for (let i = 0; i < n; i++) { const an = rnd(i + seed) * TAU, p = v * (0.35 + rnd(i * 3 + seed) * 0.75), z = sz * (0.5 + rnd(i * 7 + seed)); at2(x + Math.cos(an) * p * u, y + Math.sin(an) * p * u * 0.8 + 900 * u * u, () => poly([[-z, z * 0.6], [0, -z], [z * 0.8, z * 0.3]], i % 3 ? "#BFEFFF" : "#FFF"), { r: an + u * 7, a: clamp((life - u) * 3) }); } };

  // ---------- the house, the ice, the penguin ----------
  function home(x, y, s, o = {}) { at2(x, y, () => { // a single-storey house with a face
      ell(0, 3, 215, 14, "rgba(20,10,60,.25)"); rect(-172, -214, 344, 214, "#FFF1D6", 10); rect(120, -214, 52, 214, "#EFD3AE", 10); rect(-172, -30, 344, 30, "#D9A98A", 6);
      poly([[-218, -200], [-140, -330], [140, -330], [218, -200]], o.roof || C.coral); poly([[140, -330], [218, -200], [150, -200], [96, -330]], o.roofS || C.coralS); [0, 1, 2].forEach((i) => line([[-196 + i * 24, -232 - i * 32], [196 - i * 24, -232 - i * 32]], o.roofS || C.coralS, 6)); rect(-222, -210, 444, 20, C.ink, 8); rect(-222, -214, 444, 18, "#FFF6E3", 8);
      rect(-146, -100, 74, 100, "#7A3B12", 10); rect(-139, -93, 60, 93, "#A9572A", 8); circ(-90, -44, 6, C.yel); rect(72, -112, 78, 66, C.navy, 8); rect(79, -105, 64, 52, o.lit ? C.yelL : "#7FD8FF", 5); rect(107, -105, 7, 52, C.navy);
      at2(-4, -132, () => face({ skin: "#EFD3AE", ...o }), { s: 1.05 });
    }, { sx: s * (1 + (o.sq || 0) * 0.6), sy: s * (1 - (o.sq || 0)), r: o.r || 0 }); }
  function ice(x, y, bw, bh, k, o = {}) { // a clear block that grows from the ground; whatever stands inside is drawn first
    if (k <= 0) return; const h = bh * k, T = y - h, n = 9, top = Array.from({ length: n + 1 }, (_, i) => [x - bw / 2 + 26 + (bw - 52) * i / n, T + (i % 2 ? 26 : 0) + rnd(i * 3 + 2) * 22]);
    const path = () => { g.beginPath(); g.moveTo(x - bw / 2 - 16, y + 6); g.lineTo(x - bw / 2, y - h * 0.55); top.forEach(([a, b]) => g.lineTo(a, b)); g.lineTo(x + bw / 2, y - h * 0.5); g.lineTo(x + bw / 2 + 16, y + 6); g.closePath(); };
    g.save(); g.globalAlpha *= o.a ?? 1; ell(x, y + 8, bw * 0.56, 18, "rgba(20,10,60,.25)"); path(); fill("rgba(140,218,255,.5)");
    clip(path, () => { [[0.06, 0.16], [0.27, 0.05], [0.62, 0.2], [0.88, 0.06]].forEach(([p, q]) => poly([[x - bw / 2 + bw * p, T - 10], [x - bw / 2 + bw * (p + q), T - 10], [x - bw / 2 + bw * (p + q) - 150, y + 10], [x - bw / 2 + bw * p - 150, y + 10]], "rgba(255,255,255,.2)")); poly([[x + bw / 2 - 70, T], [x + bw / 2 + 30, T], [x + bw / 2 + 30, y + 10], [x + bw / 2 - 40, y + 10]], "rgba(40,120,200,.22)"); for (let i = 0; i < 16; i++) circ(x - bw / 2 + rnd(i * 9) * bw, y - rnd(i * 5 + 1) * h, 3 + rnd(i) * 7, "rgba(255,255,255,.5)"); });
    path(); g.lineWidth = 10; g.lineJoin = "round"; g.strokeStyle = "#E9FBFF"; g.stroke(); if (k > 0.85) { line(top.map(([a, b]) => [a, b + 10]), "#BFE6F8", 40 * (o.cap || 1)); line(top.map(([a, b]) => [a, b + 2]), "#FFF", 38 * (o.cap || 1)); } g.restore();
  }
  function pen(x, y, o = {}) { // the penguin who says "mine"
    const t = o.t || 0, s = o.s || 1, a = o.arm || 0, a2 = o.arm2 ?? a, sad = o.sad || 0; if (!o.air) ell(x, y + 3, 72 * s, 10 * s, "rgba(20,10,60,.28)"); at2(x, y - (o.air || 0), () => {
      [-24, 26].forEach((q) => ell(q, -7, 24, 10, C.bill)); at2(-52, -120, () => ell(0, 44, 17, 52, C.navyS), { r: 0.25 + a * 2.2 });
      const bd = () => { g.beginPath(); g.moveTo(-60, -40); g.bezierCurveTo(-72, -120, -54, -214, 0, -216); g.bezierCurveTo(54, -214, 72, -120, 60, -40); g.bezierCurveTo(48, -2, -48, -2, -60, -40); g.closePath(); }; bd(); fill("#2B2F73"); clip(bd, () => { ell(6, -56, 46, 70, "#FFFDF6"); ell(58, -110, 20, 120, "#1E2157"); [-1, 1].forEach((q) => ell(q * 20 + 3, -156, 24, 27, "#FFFDF6")); });
      at2(54, -120, () => ell(0, 44, 17, 52, "#1E2157"), { r: -0.25 - a2 * 2.2 }); const b = { look: [0.5, 0], shock: 0, lid: sad ? 0 : 0.22, blink: blink(t, 1.1), ...o }; [-1, 1].forEach((q) => { eye(q * 20 + 3, -160, 14, b, "#2B2F73"); line([[q * 8 + 3, -182 + (sad ? -8 : 7)], [q * 36 + 3, -186 + (sad ? 8 : -5)]], C.ink, 7); });
      const op = o.open || 0; poly([[-12, -140], [20, -140], [5, -118 + op * 12]], C.billS); poly([[-14, -142], [22, -142], [5, -126 - op * 4]], C.bill); rect(-52, -118, 108, 20, C.coral, 10); at2(-34, -104, () => rect(-10, 0, 22, 48, C.coralS, 8), { r: 0.18 + 0.12 * Math.sin(t * 4) });
      at2(2, -196, () => { g.beginPath(); g.moveTo(-50, 4); g.bezierCurveTo(-48, -56, 48, -56, 50, 4); g.closePath(); fill(C.yel); rect(-56, -6, 112, 22, C.yelS, 11); circ(0, -48, 15, "#FFF6E3"); }, { r: -0.06 }); if (sad) { const q = mod(t * 70, 46); ell(62, -176 + q, 7, 11, "#7FD8FF"); }
    }, { sx: s * (o.f || 1) * (1 + (o.sq || 0) * 0.5), sy: s * (1 - (o.sq || 0)), r: o.r || 0 }); }
  const key = (x, y, s, r) => at2(x, y, () => { circ(0, 0, 34, C.yelS); circ(0, -4, 34, C.yel); circ(0, -4, 14, "#B86A14"); rect(26, -13, 92, 20, C.yel, 6); rect(84, 0, 14, 30, C.yel, 4); rect(106, 0, 13, 22, C.yel, 4); }, { s, r });
  const flag = (x, y, s, r, t) => at2(x, y, () => { rect(-7, -250, 14, 250, "#FFF6E3", 7); circ(0, -254, 13, C.yel); const f = (q) => 10 * Math.sin(t * 7 + q * 3); g.beginPath(); g.moveTo(6, -244); g.quadraticCurveTo(110, -250 + f(0), 236, -238 + f(1)); g.lineTo(208, -180 + f(1)); g.lineTo(236, -118 + f(1)); g.quadraticCurveTo(110, -128 + f(0), 6, -122); g.closePath(); fill("#FF2D46"); text("MINE!", 108, -158 + f(0.5) * 0.6, 72, "#FFF"); }, { s, r });
  function form(x, y, s, r, o = {}) { at2(x, y, () => { rect(-170, -212, 350, 440, "rgba(20,10,60,.28)", 16); rect(-176, -220, 352, 440, "#FFF6E3", 16); rect(-176, -220, 352, 78, o.c || C.navy, 16); rect(-176, -166, 352, 24, o.c || C.navy); text(o.h || "FORM 19B", 0, -163, 50, "#FFF"); [0, 1, 2].forEach((i) => rect(-140, -108 + i * 40, i === 2 ? 170 : 280, 16, "#CFC9EE", 8));
      if (o.mine !== 0) at2(0, 72, () => { rect(-120, -40, 240, 76, "#FFD9D6", 14); text("“MINE!”", 0, 22, 58, "#FF2D46"); }); line([[-130, 176], [-90, 156], [-70, 184], [-30, 154], [10, 178], [60, 162]], C.ink, 7); if (o.st) at2(66, 120, () => { box(-116, -42, 232, 84, 14); g.lineWidth = 9; g.strokeStyle = "#27C46B"; g.stroke(); text("ENTERED", 0, 17, 46, "#1E9E55"); }, { r: -0.2, s: o.st }); }, { s, r }); }
  function robot(x, y, s, o = {}) { const t = o.t || 0; at2(x, y, () => { // the counter clerk: it stamps, it does not ask
      ell(0, 4, 130, 12, "rgba(20,10,60,.25)"); rect(-70, -30, 140, 34, "#474DA3", 12); rect(-100, -190, 200, 170, "#C5C9E6", 30); rect(56, -190, 44, 170, "#9A9FC6", 24); circ(-46, -70, 13, C.coral); circ(-8, -70, 13, C.yel); circ(30, -70, 13, C.mint); rect(-20, -226, 40, 44, "#9A9FC6"); rect(-124, -370, 248, 160, "#C5C9E6", 40); rect(-104, -350, 208, 120, "#1B1147", 26); line([[0, -370], [0, -410]], "#9A9FC6", 10); circ(0, -418, 15, o.zz ? "#8E93B8" : C.coral);
      if (o.zz) { [-46, 46].forEach((q) => { g.beginPath(); g.arc(q, -300, 20, 0.15 * Math.PI, 0.85 * Math.PI); g.lineWidth = 9; g.strokeStyle = "#8CFFE9"; g.lineCap = "round"; g.stroke(); }); ell(0, -256, 12, 8 + 5 * Math.sin(t * 3), "#8CFFE9"); } else { const l = o.look || [0, 0]; [-46, 46].forEach((q) => rect(q - 15 + l[0] * 12, -322 + l[1] * 10, 30, 42, "#8CFFE9", 12)); g.beginPath(); g.arc(0, -276, 24, 0.15 * Math.PI, 0.85 * Math.PI); g.lineWidth = 8; g.strokeStyle = "#8CFFE9"; g.stroke(); }
      if (o.arm !== undefined) { const h = o.arm; line([[-96, -140], [-170, -190 - 40 * h], [-206, -120 - 90 * h]], "#9A9FC6", 24); at2(-206, -110 - 90 * h, () => { rect(-16, -20, 32, 50, C.navyL, 8); rect(-46, 26, 92, 30, C.coral, 8); }); } }, { s, r: o.r || 0 }); }
  const zzz = (x, y, t) => [0, 1, 2].forEach((i) => { const q = mod(t * 0.55 + i / 3, 1); g.save(); g.globalAlpha *= Math.sin(q * Math.PI); big("Z", x + q * 80 + 12 * Math.sin(q * 9), y - q * 105, 40 + q * 30, C.cream); g.restore(); });

  // ---------- 1: sold, then frozen ----------
  function hook(t) {
    const fz = t < FRZ ? 0 : pr(t, FRZ, 0.4, E.back), c = clamp(fz), sh = hit(t, FRZ, 0.6) + 0.7 * hit(t, MINE + 0.12, 0.5), tt = t < FRZ ? t : FRZ, ms = (i) => mix(WARM[i], COLD[i], c); g.save(); g.translate(Math.sin(t * 72) * 12 * sh, Math.cos(t * 61) * 8 * sh);
    sky(mix("#F0563F", "#0D5FB8", c), [0, 1, 2, 3].map(ms)); circ(230, 640, 92, mix("#FFE08A", "#BFE4FF", c)); [[930, 620, 1], [120, 760, 0.7]].forEach(([x, y, s]) => cloud(x + 12 * Math.sin(t + x), y, s, mix("#FFD9B0", "#DDF2FF", c)));
    for (let i = 0; i < 6; i++) { const x = 40 + i * 205; tree(x, GY + 6, 2.2 + (i % 2) * 0.5, mix("#2FA36F", "#A8DCF2", c), mix("#1F7F58", "#6FB7DE", c)); } ground(GY - 14, mix("#3BB273", "#D6EEFB", c), mix("#7FE0A0", "#FFFFFF", c));
    const sh2 = -78 * pr(t, JUST - 0.15, 0.5, E.io); g.save(); g.translate(sh2, 0);
    home(540, GY - 8, 1.56, { t, look: t < FRZ ? [0, 0.3] : [0.7, 0.1], shock: c * 0.9, mood: 1 - 2 * c, open: 0.5 * c, blink: t < FRZ ? blink(t, 0.4) : 0, lit: c < 0.5 });
    bird("hornbill", 236, GY + 6, { t: tt, s: 1.35, look: [0.8, 0], shock: c, w: 0.4 + 0.2 * Math.sin(tt * 9), air: 14 * Math.abs(Math.sin(tt * 7)) }); bird("goose", 846, GY + 6, { t: tt, s: 1.35, f: -1, look: [0.8, 0], shock: c, open: 0.5, w: 0.4 + 0.2 * Math.sin(tt * 9 + 1), air: 14 * Math.abs(Math.sin(tt * 7 + 1)) });
    const kx = lerp(330, 560, clamp((tt + 0.5) / (FRZ + 0.5))); key(kx, 906 - 40 * Math.sin(clamp((tt + 0.5) / (FRZ + 0.5)) * Math.PI), 1, -0.3 + 0.4 * Math.sin(tt * 5)); at2(546, GY + 14, () => { rect(-8, -30, 16, 30, "#7A3B12", 5); rect(-112, -112, 224, 92, C.ink, 14); rect(-104, -104, 208, 76, C.mint, 10); text("SOLD!", 0, -44, 60, C.ink); }, { r: 0.03 * Math.sin(tt * 6) });
    ice(540, GY + 16, 880, 560, fz); shards(t, FRZ, 540, 800, 34, { v: 1300, seed: 3 }); g.restore();
    if (t < FRZ) { const u = clamp((t + 0.5) / (FRZ + 0.5)), bx = lerp(1230, 620, u), by = lerp(500, 830, u * u); for (let i = 5; i > 0; i--) circ(bx + i * 44, by - i * 34 * (0.4 + u), 58 - i * 9, `rgba(214,243,255,${0.55 - i * 0.08})`); circ(bx, by, 74, "#E9FBFF"); circ(bx, by, 60, "#8FDBFF"); flake(bx, by, 46, "#FFF", t * 6, 8); }
    if (t > JUST - 0.2) { const k = pr(t, JUST - 0.15, 0.55, E.out), y = GY + 10, thr = pr(t, MINE - 0.3, 0.34, E.in), up = t < MINE - 0.3 ? pr(t, JUST + 0.45, 0.3) : 1 - thr * 0.7; pen(lerp(1330, 946, k), y, { t, s: 1.42, f: -1, look: [0.7, -0.1], r: (1 - k) * -0.5 + Math.sin(t * 9) * 0.03, arm: 0.1, arm2: up, open: t > w("vo01", 9) - 0.05 && t < MINE + 0.8 ? 0.5 + 0.5 * Math.abs(Math.sin(t * 11)) : 0, sq: 0.1 * hit(t, MINE + 0.05, 0.3) });
      if (k > 0.6) { const fx = lerp(900, 640, thr), fy = lerp(890, 790, thr) - 190 * thr * (1 - thr); flag(fx, fy, lerp(0.75, 1.12, thr), lerp(-0.25, -0.05, thr) + 0.12 * hit(t, MINE + 0.04, 0.5) * Math.sin(t * 40), t); shards(t, MINE + 0.04, 640, 780, 14, { v: 620, seed: 9, sz: 18 }); } }
    rect(-40, 1310, W + 80, 150, mix("#5B4A7C", "#8FA9CF", c)); for (let i = 0; i < 8; i++) rect(i * 160 - 40, 1378, 84, 12, "#FFF6E3", 6); [[1650, 0.62, 4, 100], [1890, 0.74, 3, 190]].forEach(([y, s, n, x0], r) => { for (let i = 0; i < n; i++) home(x0 + i * (r ? 350 : 293), y, s, { t, roof: mix(["#7B5BD6", "#22B08C", "#F2A01E", "#D93A55"][(i + r) % 4], "#CFEAF8", c * 0.75), roofS: mix(["#5A3FB0", "#178268", "#C97B10", "#A82644"][(i + r) % 4], "#9CC9E4", c * 0.75), look: [(540 - x0 - i * 300) / 600, -1], shock: c * 0.7, mood: 1 - 1.6 * c, blink: c ? 0 : blink(t, i + r) }); });
    if (c > 0) { flakes(60, t, 480, 1920, c); [[0, 0, 0], [W, 0, 1], [0, H, 2], [W, H, 3]].forEach(([x, y, q]) => { for (let i = 0; i < 7; i++) { const a = (q === 0 ? 0 : q === 1 ? 90 : q === 3 ? 180 : 270) + 8 + i * 12.5, L = (170 + rnd(i + q * 9) * 170) * c; poly([[x, y], [x + L * Math.cos((a - 6) * DEG), y + L * Math.sin((a - 6) * DEG)], [x + L * 1.25 * Math.cos(a * DEG), y + L * 1.25 * Math.sin(a * DEG)], [x + L * Math.cos((a + 6) * DEG), y + L * Math.sin((a + 6) * DEG)]], "rgba(233,251,255,.5)"); } }); }
    g.restore();
  }

  // ---------- 2: one form ----------
  function office(t) {
    sky("#078D92", TEAL); [150, 930].forEach((x) => { rect(x - 95, 560, 190, 250, "#0B7F86", 16); rect(x - 80, 575, 160, 220, "#8FE9E0", 10); rect(x - 6, 575, 12, 220, "#0B7F86"); rect(x - 80, 680, 160, 10, "#0B7F86"); }); at2(540, 552, () => { rect(-250, -48, 500, 104, C.ink, 20); rect(-242, -46, 484, 92, C.cream, 16); text("LAND OFFICE", 0, 26, 68, C.ink); });
    const slide = pr(t, FORM - 0.12, 0.5, E.io), hop = 14 * Math.abs(Math.sin(t * 6)) * (1 - slide), l2 = hit(t, FORM + 0.4, 0.4); robot(800, GY - 96, 1.0, { t, look: [-0.8, slide > 0.5 ? 0.8 : 0.2] }); pen(236, GY - 96, { t, s: 1.55, look: [0.8, 0], arm: 0.15, arm2: 0.35 + 0.35 * slide, open: 0.6 * Math.abs(Math.sin(t * 10)) * (t < FORM ? 1 : 0.2), air: 0.01 + hop, sq: 0.06 * l2 });
    rect(-40, GY - 116, W + 80, 250, "#A9572A"); rect(-40, GY - 128, W + 80, 34, "#D98A4F", 6); for (let i = 0; i < 6; i++) rect(30 + i * 180, GY - 66, 146, 170, "#93481F", 12);
    const cv = pr(t, CAV - 0.1, 0.35, E.back); if (cv > 0 || slide > 0) form(lerp(430, 540, slide), lerp(832, 828, slide), (0.56 + 0.24 * slide + 0.03 * l2) * clamp(cv + slide), lerp(-0.16, 0.04, slide) + 0.03 * Math.sin(t * 3)); if (slide > 0.9) for (let i = 0; i < 3; i++) flake(540 + Math.cos(t * 1.6 + i * 2.1) * 230, 790 + Math.sin(t * 1.6 + i * 2.1) * 170, 24, "#FFF", t * 2 + i, 6);
    rect(-40, 1290, W + 80, 700, "#0A7A80"); rect(-40, 1290, W + 80, 14, "#22B8B2"); [[1600, 0], [1860, 1]].forEach(([y, r]) => { for (let i = 0; i < 5; i++) { const x = 90 + i * 225 + r * 60 - 30; rect(x - 78, y - 60, 156, 22, "#FF8A7D", 10); rect(x - 66, y - 190, 132, 130, C.coral, 20); rect(x - 62, y - 40, 12, 40, C.ink); rect(x + 50, y - 40, 12, 40, C.ink); pen(x, y - 46, { t: t + i * 0.7, s: 0.92, look: [Math.sin(t * 1.4 + i), -0.6], arm: 0.1 + 0.1 * Math.sin(t * 5 + i), air: 0.01 }); at2(x + 8, y - 96, () => { rect(-34, -40, 68, 84, C.cream, 6); rect(-34, -40, 68, 20, C.navy, 5); text("19B", 0, 20, 30, "#FF2D46"); }, { r: 0.08 * Math.sin(t * 4 + i) }); } });
  }

  // ---------- 3: nobody asks if it is true ----------
  function nocheck(t) {
    sky("#2C1A78", VIO); stars(26, 500, 1000, t, 7); for (let i = 0; i < 7; i++) rect(i * 170 - 20, 520, 10, 480, "rgba(255,255,255,.05)"); const by = 930, go = keys(t, [[0, -240], [SCARY - 0.3, 130, 0.9], [WONT - 0.35, 580, 0.9], [TRUE_ - 0.75, 800, 0.6]], E.io), op = pr(t, WONT - 0.35, 0.35, E.back), st = pr(t, TRUE_ - 0.05, 0.16, E.in), sk = hit(t, TRUE_ + 0.1, 0.4);
    g.save(); g.translate(0, 10 * sk * Math.sin(t * 60)); robot(400, by + 4, 1.12, { t, zz: 1, r: 0.06 * Math.sin(t * 1.4) }); zzz(520, 640, t); // the guard who should ask, asleep
    rect(-40, by, W + 80, 60, C.ink, 0); rect(-40, by, W + 80, 14, "#5B5590"); for (let x = mod(t * 160, 90) - 90; x < W + 60; x += 90) rect(x, by + 28, 46, 12, "#5B5590", 6); [40, 660, 1000].forEach((x) => rect(x - 18, by + 60, 36, 120, "#474DA3")); at2(400, by + 98, () => { line([[-120, -44], [-120, -20]], "#8E93B8", 8); line([[120, -44], [120, -20]], "#8E93B8", 8); rect(-172, -28, 344, 84, C.ink, 18); rect(-164, -22, 328, 70, C.yel, 13); text("IS IT TRUE?", 0, 33, 54, C.ink); });
    rect(618, by - 190, 30, 194, "#C5C9E6", 8); at2(633, by - 176, () => { rect(-10, -13, 330, 26, "#FFF", 12); for (let i = 0; i < 4; i++) rect(16 + i * 78, -13, 40, 26, "#FF2D46"); circ(0, 0, 22, C.navyL); }, { r: -1.25 * op });
    form(go, by - 128, 0.58, 0.02 * Math.sin(t * 12), { st: st ? 2.2 - 1.2 * st : 0 }); if (st >= 1) { shards(t, TRUE_ + 0.1, 830, by - 110, 14, { v: 560, sz: 16, seed: 21 }); } at2(958, by - 300 + 108 * st * (1 - pr(t, TRUE_ + 0.25, 0.3)), () => { rect(-22, -150, 44, 150, "#9A9FC6", 10); rect(-92, -20, 160, 46, C.coral, 12); }); g.restore();
    [[1470, 1, 200], [1800, -1, 150]].forEach(([y, d, v], r) => { rect(-40, y, W + 80, 50, "#1B1147"); rect(-40, y, W + 80, 12, "#5B5590"); for (let i = 0; i < 6; i++) { const x = mod(i * 230 + d * t * v, 1380) - 150; form(x, y - 96, 0.4, 0.04 * Math.sin(t * 9 + i), { st: d * (x - 540) > 0 ? 1 : 0, c: ["#474DA3", "#22B08C", "#D93A55"][(i + r) % 3] }); } robot(540, y + 2, 0.62, { t, zz: 1, r: 0.06 * Math.sin(t * 1.5 + r) }); });
  }

  // ---------- 4: the title in the ice ----------
  function title(t) {
    sky("#0D5FB8", COLD); flakes(40, t, 480, 1100, 0.8, 3); ground(GY - 14, "#D6EEFB", "#FFF"); const out = pr(t, SIX - 0.32, 0.4, E.io), bump = hit(t, CANT, 0.45) + hit(t, NONEW + 0.1, 0.4), wr = Math.sin(t * 16);
    if (out < 1) { g.save(); g.translate(-W * 1.1 * out, 0); at2(470, 792, () => { rect(-262, -248, 540, 506, "rgba(20,10,60,.25)", 18); rect(-270, -256, 540, 506, "#FFF6E3", 18); box(-252, -238, 504, 470, 12); g.lineWidth = 7; g.strokeStyle = C.yelS; g.stroke(); text("LAND TITLE", 0, -164, 70, C.ink); text("OWNER", -222, -96, 34, "#8E7A9C", { al: "left" }); rect(-222, -78, 128, 128, "#7FD8FF", 16); clip(() => box(-222, -78, 128, 128, 16), () => bird("hornbill", -164, 118, { t, s: 0.8, legs: false, look: [0.6, 0], shock: 0.4 })); rect(-70, -56, 250, 26, C.navyL, 10); rect(-70, -10, 170, 20, "#CFC9EE", 10); text("NEW OWNER", -222, 104, 34, "#8E7A9C", { al: "left" }); g.setLineDash([18, 12]); box(-222, 122, 440, 84, 14); g.lineWidth = 7; g.strokeStyle = "#8E7A9C"; g.stroke(); g.setLineDash([]); }, { r: 0.02 * Math.sin(t * 2) + 0.02 * bump * Math.sin(t * 60) });
      ice(470, GY + 8, 660, 535, 1); bird("goose", 930, GY + 6, { t, s: 1.4, f: -1, look: [0.8, 0], w: 0.2, shock: 0.4 + 0.5 * clamp(bump), sq: 0.08 * clamp(bump) }); const a = Math.max(0, wr), bx = 770 + 46 * a + 60 * bump; at2(bx, 900 - 14 * a, () => { rect(0, -13, 170, 26, C.coral, 12); rect(130, -13, 50, 26, C.coralS, 12); poly([[0, -13], [0, 13], [-34, 0]], "#FFF6E3"); }, { r: 0.12 - 0.5 * clamp(bump) }); shards(t, CANT, 770, 900, 14, { v: 640, sz: 16, seed: 31 }); shards(t, NONEW + 0.1, 770, 900, 12, { v: 560, sz: 14, seed: 41 }); const x = pr(t, NONEW + 0.1, 0.25, E.back); if (x > 0) cross(470, 940, x * 1.5); g.restore(); }
    if (out > 0) { g.save(); g.translate(W * 1.1 * (1 - out), 0); const st = (SIX_END - SIX) / 6, yr = (t - SIX) / st; for (let i = 0; i < 6; i++) { const k = pr(t, SIX + i * st - 0.05, 0.28, E.back); if (k > 0) at2(330 + (i % 3) * 210 + 90 * 0, 604 + Math.floor(i / 3) * 184, () => { rect(-84, -78, 176, 172, "rgba(20,10,60,.25)", 24); rect(-88, -86, 176, 172, "#BFEFFF", 24); rect(-88, -86, 176, 34, "#FFF", 20); poly([[-70, -30], [-20, -30], [-60, 70], [-84, 70]], "rgba(255,255,255,.6)"); text(`${i + 1}`, 0, 54, 118, C.navy); }, { s: k, r: (rnd(i) - 0.5) * 0.12 }); }
      const gb = clamp(yr / 6), bx = 130; bird("goose", bx + 6, GY + 8, { t: t * 0.5, s: 1.3, look: [0.5, -0.4], lid: 0.55 * gb }); at2(bx + 50, GY - 222, () => { g.beginPath(); g.moveTo(-10, 0); g.quadraticCurveTo(6, 60 + 170 * gb, 30, 40 + 190 * gb); g.quadraticCurveTo(50, 60 + 90 * gb, 44, 0); g.closePath(); fill("#EDEFFB"); }, {}); ice(bx + 6, GY + 12, 260, 90 + 150 * gb, 1, { a: 0.85 }); pen(960, GY + 6, { t, s: 1.1, f: -1, look: [0.8, 0], arm: 0.5 + 0.3 * Math.sin(t * 9), air: 12 * Math.abs(Math.sin(t * 8)) }); g.restore(); }
    [[1560, 0.62, 4], [1850, 0.78, 3]].forEach(([y, s, n], r) => { rect(-40, y - 8, W + 80, 400, r ? "#A9D6F0" : "#BFE2F5"); for (let i = 0; i < n; i++) { const x = (r ? 190 : 120) + i * (r ? 350 : 280); home(x, y, s, { roof: "#8FB8E0", roofS: "#6E9BCB", look: [0, -0.8], mood: -1, shock: 0.2, blink: blink(t, i) }); ice(x, y + 6, 440 * s, 350 * s, 1, { cap: 0.5 }); } }); flakes(40, t, 1300, 1920, 0.9, 8);
  }
  const SIX_END = Z.mlt[0] - 0.05;

  // ---------- 5: the melt ----------
  function melt(t) {
    const on = pr(t, APP - 0.1, 0.35), m = keys(t, [[0, 1], [APP + 0.2, 0.82, 1.2], [TWO + 0.3, 0.6, 1.6], [COURT, 0.46, 0.8]], E.io), gone = pr(t, GONE + 0.1, 0.18), k = gone, sh = hit(t, GONE + 0.12, 0.6); g.save(); g.translate(Math.sin(t * 70) * 11 * sh, 0); sky(mix("#0D5FB8", "#F0563F", k), [0, 1, 2, 3].map((i) => mix(COLD[i], WARM[i], k)));
    ground(GY - 14, mix("#D6EEFB", "#3BB273", gone), mix("#FFFFFF", "#7FE0A0", gone)); if (gone < 1) { glow(330, 830, 520, "#FFB35C", 0.75 * on * (1 - gone)); flakes(26, t, 480, 1040, 0.7 * (1 - gone), 5); } ell(660, GY + 26, 330 * (1 - m) * 1.5 * (1 - gone * 0.4), 22 * (1 - m) * 2, "#7FD0F5"); home(650, GY - 6, 1.12, { t, look: gone ? [0, 0] : [-0.8, 0], shock: gone ? 0 : 0.5, mood: gone ? 1 : -0.6, open: gone ? 0.5 * Math.abs(Math.sin(t * 9)) : 0, blink: gone ? blink(t, 0.3) : 0, lit: gone > 0.5, sq: gone ? 0.05 * Math.sin(t * 14) * Math.exp(-(t - GONE) * 2) : 0 });
    if (gone < 1) { g.save(); g.globalAlpha = 1 - gone; ice(650, GY + 8, 600 - 60 * (1 - m), 450 * (0.35 + 0.65 * m), 1); g.restore(); if (on > 0) for (let i = 0; i < 9; i++) { const q = mod(t * 1.5 + rnd(i), 1); ell(400 + i * 62, GY - 210 * m + q * 200 * m, 7, 12, "#7FD0F5"); } } shards(t, GONE + 0.1, 650, 850, 44, { v: 1200, sz: 32, seed: 51 }); confetti(t, GONE + 0.14, 650, 760, 34, { seed: 6 });
    if (on > 0 && gone < 1) for (let i = 0; i < 4; i++) { const q = mod(t * 2.2 + i / 4, 1), x0 = 330, y0 = 836 - 60 + i * 40; g.save(); g.globalAlpha = on * (1 - q) * 0.9; g.beginPath(); for (let z = 0; z <= 8; z++) { const xx = x0 + (q * 130) + z * 18, yy = y0 + 13 * Math.sin(z * 0.9 + t * 18); z ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.lineWidth = 14; g.lineCap = "round"; g.strokeStyle = i % 2 ? C.yel : "#FF8A3C"; g.stroke(); g.restore(); }
    bird("hornbill", 118, GY + 6, { t, s: 1.4, look: [0.9, 0], w: gone ? 0.2 + 0.3 * Math.sin(t * 16) : 0.05, open: gone ? 0.6 * Math.abs(Math.sin(t * 9)) : 0, air: gone ? 40 * Math.abs(Math.sin(t * 8)) : 0 }); if (gone < 0.5) at2(lerp(-300, 236, on), 838, () => { rect(-34, 30, 46, 128, C.coralS, 18); rect(-96, -62, 216, 116, C.coral, 56); rect(96, -50, 40, 92, C.ink, 12); rect(-70, -26, 156, 48, C.cream, 12); text("FORM 19H", 8, 9, 30, C.ink); }, { r: 0.02 * Math.sin(t * 50) * on });
    const tw = pr(t, TWO - 0.05, 0.3, E.back) * (1 - pr(t, GONE - 0.05, 0.2)); if (tw > 0) { [0, 1].forEach((i) => { const tear = pr(t, TWO + 0.75 + i * 0.75, 0.45, E.in); at2(552 + i * 196 + tear * 160, 602 + tear * 520, () => { rect(-80, -78, 168, 172, "rgba(20,10,60,.3)", 18); rect(-84, -86, 168, 172, C.cream, 18); rect(-84, -86, 168, 50, C.coral, 16); text("MONTH", 0, -48, 34, "#FFF"); text(`${i + 1}`, 0, 62, 104, C.ink); }, { s: tw * 0.92, r: tear * 1.4, a: 1 - tear }); }); }
    const pn = pr(t, TWO - 0.1, 0.4) ; if (pn > 0) { const run = t < GONE ? mod(t * 3, 1) : 0, px = gone ? lerp(985, 1300, pr(t, GONE + 0.45, 0.5, E.in)) : 985; pen(px, GY + 8, { t, s: 1.15 * pn, f: -1, sad: 1, look: [0.6, -0.4], shock: 0.5 + 0.5 * gone, arm: 0.4 + 0.3 * Math.sin(t * 13), air: 10 * Math.abs(Math.sin(t * 12)) }); }
    rect(-40, 1310, W + 80, 700, mix("#8CCBEE", "#2E9E66", gone)); [[1610, 0.66, 4], [1880, 0.8, 3]].forEach(([y, s, n], r) => { for (let i = 0; i < n; i++) { const x = (r ? 190 : 120) + i * (r ? 350 : 280), th = pr(t, GONE + 0.2 + i * 0.09 + r * 0.12, 0.2); home(x, y, s, { t, roof: mix("#8FB8E0", ["#7B5BD6", "#22B08C", "#F2A01E", "#D93A55"][(i + r) % 4], th), roofS: mix("#6E9BCB", ["#5A3FB0", "#178268", "#C97B10", "#A82644"][(i + r) % 4], th), look: [0, -0.9], mood: th ? 1 : -0.7, open: th * 0.4 * Math.abs(Math.sin(t * 8 + i)), blink: blink(t, i + r) }); if (th < 1) ice(x, y + 6, 440 * s, 340 * s * (0.5 + 0.5 * m), 1, { a: 1 - th, cap: 0.5 }); shards(t, GONE + 0.2 + i * 0.09 + r * 0.12, x, y - 100, 9, { v: 420, sz: 15, seed: i * 9 + r }); } }); g.restore();
  }

  // ---------- 6: no good reason ----------
  function payUp(t) {
    sky("#3A1C63", DUSK); ground(GY - 14, "#4B2363", "#AD5FA5"); const go = t > PAY - 0.15, lv = pr(t, PAY, fin("vo06") - PAY + 0.3, E.io); g.save(); g.globalAlpha = 0.16; poly([[232, -60], [352, -60], [560, GY], [24, GY]], "#FFF6E3"); g.restore();
    pen(292, GY + 6, { t, s: 1.75, sad: 1, look: go ? [0.6, 0.6] : [Math.sin(t * 6) * 0.9, 0], shock: go ? 0.7 : 0.25, arm: go ? 0.15 : 0.55 + 0.12 * Math.sin(t * 5), arm2: go ? 0.45 : 0.55 + 0.12 * Math.sin(t * 5), sq: go ? 0.03 * Math.sin(t * 26) : 0 }); if (!go) { const q = pr(t, w("vo06", 4), 0.3, E.back); if (q > 0) at2(500, 640, () => { rect(-104, -74, 208, 128, C.cream, 40); poly([[-84, 30], [-30, 44], [-120, 92]], C.cream); text("umm…", 0, 10, 64, C.ink); }, { s: q }); }
    bird("hornbill", 846, GY + 6, { t, s: 1.7, f: -1, look: [0.8, 0.3], w: 0.25 + 0.1 * Math.sin(t * 8), open: go ? 0.4 * Math.abs(Math.sin(t * 9)) : 0 }); at2(664, GY + 8, () => { ell(0, 0, 120, 14, "rgba(20,10,60,.3)"); g.beginPath(); g.moveTo(-86, -150); g.bezierCurveTo(-150, -60, -120, 0, 0, 0); g.bezierCurveTo(120, 0, 150, -60, 86, -150); g.closePath(); fill("#D98A4F"); ell(0, -150, 88, 22, "#7A3B12"); for (let i = 0; i < 9; i++) if (lv * 9 > i) circ(-56 + (i % 5) * 28, -150 - Math.floor(i / 5) * 18, 20, i % 2 ? C.yel : C.yelS); rect(-52, -96, 104, 60, C.cream, 12); text("LOSS", 0, -53, 36, C.ink); }, { s: 1.05, sy: 1.05 - 0.02 * Math.sin(t * 20) * (go ? 1 : 0) });
    if (go) for (let i = 0; i < 26; i++) { const a = PAY - 0.05 + i * 0.062, u = (t - a) / 0.55; if (u < 0 || u > 1) continue; const x = lerp(390, 660, u), y = lerp(840, 880, u) - 300 * u * (1 - u) * 1.6; at2(x, y, () => { circ(0, 4, 32, "#B86A14"); circ(0, 0, 32, C.yelS); circ(0, 0, 24, C.yel); text("RM", 0, 9, 22, "#B86A14"); }, { sx: 0.12 + 0.88 * Math.abs(Math.cos(u * 14 + i)), sy: 1 }); }
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const x = 60 + i * 195 + (r % 2) * 90, y = 1440 + r * 210; if ((i + r) % 2) { at2(x, y, () => { circ(0, 6, 62, "#3A1C63"); circ(0, 0, 62, "#8D4A9C"); circ(0, 0, 46, "#AD5FA5"); text("RM", 0, 16, 44, "#5B2F86"); }, { sx: 0.1 + 0.9 * Math.abs(Math.cos(t * 1.6 + i + r)), sy: 1 }); } else flake(x, y, 58, "#8D4A9C", t * 0.6 + i, 11); }
  }

  // ---------- 7: the buyer's ice ----------
  function buyer(t) {
    sky("#078D92", TEAL); ground(GY - 14, "#2E9E66", "#7FE0A0"); const d = pr(t, LAW + 0.35, 0.55, E.back), nb = t > NOB - 0.25, yb = pr(t, YRS + 0.15, 0.35, E.back) * (1 - pr(t, LAW + 0.1, 0.25)), bounce = (a) => hit(t, a, 0.35), B = [NOB + 0.05, NOB + 0.4, NOB + 0.75], bs = B.reduce((q, a) => q + bounce(a), 0); for (let i = 0; i < 5; i++) tree(40 + i * 250, GY + 4, 2.3, "#2FA36F", "#1F7F58");
    home(622, GY - 6, 1.0, { t, look: d > 0.5 ? [Math.sin(t * 3) * 0.6, 0] : [-0.7, 0], mood: 1, blink: blink(t, 0.2), lit: 1 });
    bird("goose", 326, GY + 8, { t, s: 1.3, look: [0.8, yb > 0.5 ? -0.8 : 0], open: 0.35 * Math.abs(Math.sin(t * 8)) * (t < LAW ? 1 : 0), w: 0.5 + 0.2 * Math.sin(t * 7), air: t < LAW ? 14 * Math.abs(Math.sin(t * 6)) : 0 }); if (yb > 0) { glow(330, 640, 170 * yb, "#FFFFFF", 0.7); flake(330, 640, 84 * yb, "#FFF", t * 1.2, 16); flake(330, 640, 84 * yb, "#8FDBFF", t * 1.2, 7); }
    if (d > 0) { const rr = 420 * d * (1 + 0.02 * Math.sin(t * 40) * bs), cx = 540, cy = GY + 4, path = () => { g.beginPath(); g.arc(cx, cy, rr, Math.PI, 0); g.closePath(); }; g.save(); path(); fill("rgba(170,232,255,.36)"); clip(path, () => { poly([[cx - 200, cy - 440], [cx - 90, cy - 440], [cx - 300, cy], [cx - 390, cy]], "rgba(255,255,255,.3)"); poly([[cx + 60, cy - 440], [cx + 110, cy - 440], [cx - 40, cy], [cx - 90, cy]], "rgba(255,255,255,.26)"); }); g.beginPath(); g.arc(cx, cy, rr, Math.PI, 0); g.lineWidth = 12 + 9 * bs; g.strokeStyle = "#E9FBFF"; g.stroke(); g.restore(); rect(cx - rr - 20, cy - 10, 2 * rr + 40, 24, "#E9FBFF", 12); if (d >= 0.98) shards(t, LAW + 0.7, 540, 760, 16, { v: 700, sz: 16, seed: 61 }); }
    const li = pr(t, LAW - 0.15, 0.4, E.out) * (1 - pr(t, NOB - 0.35, 0.35, E.in)); if (li > 0) { const lx = lerp(1300, 936, li); bird("king", lx, GY + 8, { t, s: 1.95, f: -1, look: [0.8, 0], w: 0.1 + 0.5 * hit(t, LAW + 0.35, 0.6), open: 0.4 * Math.abs(Math.sin(t * 9)) }); poly([[lx - 32, GY - 150], [lx - 2, GY - 150], [lx - 8, GY - 70], [lx - 20, GY - 54], [lx - 32, GY - 70]], C.coral); at2(lx + 78, GY + 4, () => { rect(-58, -88, 116, 84, "#8A4F24", 12); rect(-58, -54, 116, 10, C.yel); g.beginPath(); g.arc(0, -88, 22, Math.PI, 0); g.lineWidth = 9; g.strokeStyle = "#6B3A18"; g.stroke(); }); }
    if (nb) B.forEach((a, i) => { const u = t - a, [x1, y1, dr] = [[872, 706, 1], [208, 706, -1], [640, 590, 1]][i], k = clamp((u + 0.4) / 0.4) ** 1.5, x = u < 0 ? lerp(x1 + dr * 420, x1, k) : x1 + dr * 560 * u, y = u < 0 ? lerp(y1 - 150, y1, k) : y1 - 420 * u + 1100 * u * u; if (u > -0.42 && u < 1.1) at2(x, y, () => { pen(0, 90, { t, s: 0.9, f: -dr, look: [0.8, 0], shock: u > 0 ? 1 : 0, arm: 0.7, arm2: 0.7, air: 0.01 }); }, { r: dr * (u < 0 ? -0.45 : u * 5 - 0.2) }); if (u > 0) shards(t, a, x1 - dr * 40, y1 + 50, 9, { v: 480, sz: 14, seed: 70 + i * 9 }); });
    rect(-40, 1310, W + 80, 700, "#258A58"); [[1600, 0.62, 4], [1880, 0.78, 3]].forEach(([y, s, n], r) => { for (let i = 0; i < n; i++) { const x = (r ? 190 : 120) + i * (r ? 350 : 280), q = pr(t, LAW + 0.6 + i * 0.12 + r * 0.2, 0.3, E.back); home(x, y, s, { t, roof: ["#7B5BD6", "#22B08C", "#F2A01E", "#D93A55"][(i + r) % 4], roofS: ["#5A3FB0", "#178268", "#C97B10", "#A82644"][(i + r) % 4], look: [0, -0.9], mood: 1, blink: blink(t, i + r) }); if (q > 0) { g.beginPath(); g.arc(x, y, 262 * s * q, Math.PI, 0); fill("rgba(200,240,255,.4)"); g.lineWidth = 8; g.strokeStyle = "#E9FBFF"; g.stroke(); } } });
  }

  // ---------- words ----------
  function button(t) {
    const n = w("vo08", 1), m = w("vo08", 2), tap = fin("vo08") - 0.1, gone = 1 - pr(t, F - 0.34, 0.16, E.in), k = pr(t, FOL - 0.05, 0.4, E.back) * gone, p1 = hit(t, tap, 0.35); if (k <= 0) return;
    at2(540, 344, () => { rect(-352, -62, 704, 142, "#8E2340", 44); at2(0, 12 * p1, () => { rect(-352, -74, 704, 138, C.coral, 44); rect(-328, -65, 656, 18, "rgba(255,255,255,.22)", 9); text("Follow senanghomes", 0, 20, 66, "#FFF", { sh: C.coralS }); }); }, { s: k * (1 + 0.04 * hit(t, n, 0.4)) });
    const q = pr(t, m - 0.05, 0.35, E.back) * gone; if (q > 0) at2(540, 466, () => big("for more info", 0, 14, 56, C.cream), { s: q });
  }
  function heads(t) {
    const one = (a, b, s, size, c, sub, sc, { p = 0, ss = 60, d = 0.3 } = {}) => { if (t < a - 0.05 || t >= b) return; const k = a <= 0 ? 1 : pr(t, a - 0.05, d, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in); at2(540, ss > 80 ? 338 : 352, () => big(s, 0, 28, size, c), { s: k * o * (1 + 0.16 * p) }); if (sub) at2(540, ss > 80 ? 448 : 444, () => big(sub, 0, 14, ss, sc), { s: k * o }); };
    const H1 = ["SOMEONE CAN FREEZE", 92, C.cream, "YOUR HOUSE SALE", C.yel]; if (t > F - 0.2) return one(F - 0.15, 99, ...H1, { ss: 100, d: 0.16 });
    one(0, JUST - 0.06, ...H1, { ss: 100, p: 0.7 * hit(t, FRZ, 0.4) }); one(JUST, Z.off[0] + 0.1, "JUST BY SAYING", 108, C.cream, t < w("vo01", 9) - 0.05 ? null : "“that’s mine!”", C.yel, { ss: 82 });
    one(MY + 0.05, FORM - 0.08, "IT’S CALLED", 100, C.cream, t < CAV - 0.05 ? null : "a private caveat", C.yel, { ss: 84 }); one(FORM - 0.02, Z.chk[0] + 0.1, "ONE FORM", 136, C.yel, t < w("vo02", 9) - 0.05 ? null : "at the land office", C.cream, { ss: 70 });
    one(SCARY + 0.05, w("vo03", 5) - 0.1, "THE SCARY PART", 112, C.yel); one(w("vo03", 5) - 0.04, Z.ttl[0] + 0.1, t < WONT - 0.05 ? "THE LAND OFFICE" : "WON’T CHECK", 116, C.cream, t < w("vo03", 10) - 0.05 ? null : "if the claim is true", C.yel, { ss: 72, p: 0.8 * hit(t, WONT, 0.3) });
    one(IN + 0.04, NONEW - 0.1, "YOUR SALE", 118, C.cream, t < CANT - 0.05 ? null : "can’t be registered", C.yel, { ss: 74 }); one(NONEW - 0.02, SIX - 0.14, "NO NEW NAME", 116, C.yel, t < w("vo04", 11) - 0.05 ? null : "on the title", C.cream, { ss: 72 }); one(SIX - 0.02, Z.mlt[0] + 0.1, "UP TO 6 YEARS", 124, C.yel);
    one(MELT + 0.04, APP - 0.1, "HOW DO YOU MELT IT?", 90, C.cream); one(APP - 0.02, TWO - 0.1, "APPLY", 136, C.yel, "to remove it", C.cream, { ss: 74 }); one(TWO - 0.02, COURT - 0.1, "THEY GET", 108, C.cream, t < w("vo05", 12) - 0.05 ? null : "2 MONTHS", C.yel, { ss: 100 }); one(COURT - 0.02, GONE - 0.08, "NO COURT ORDER?", 104, C.cream); one(GONE, Z.pay[0] + 0.1, t < w("vo05", 20) - 0.05 ? "THE FREEZE IS" : "GONE!", t < w("vo05", 20) - 0.05 ? 110 : 136, C.yel, null, null, { p: 0.5 * hit(t, w("vo05", 20), 0.4) });
    one(WHY + 0.04, PAY - 0.1, "NO GOOD REASON?", 104, C.cream); one(PAY - 0.02, Z.buy[0] + 0.1, "THEY MUST PAY", 116, C.yel, t < w("vo06", 10) - 0.05 ? null : "for your loss", C.cream, { ss: 74 });
    one(BUY + 0.04, YRS - 0.08, "YOU’RE THE BUYER?", 100, C.cream); one(YRS, LAW - 0.1, "THE ICE IS YOURS", 104, C.yel); one(LAW - 0.02, NOB - 0.08, "YOUR LAWYER", 112, C.cream, t < w("vo07", 12) - 0.05 ? null : "can freeze it", C.yel, { ss: 80 }); one(NOB - 0.02, Z.home[0] + 0.12, "SO NOBODY ELSE", 108, C.cream, t < w("vo07", 18) - 0.05 ? null : "can take it", C.yel, { ss: 80 });
  }
  const NOTES = [
    [FORM + 0.4, SCARY - 0.3, ["With a fee, and a sworn statement", "of why they have a right to the home."]],
    [w("vo03", 5), IN - 0.3, ["It enters the caveat without asking", "if the claim is valid. Act 828, Section 324."]],
    [SIX, MELT - 0.3, ["Unless it is removed sooner. Section 328."]],
    [APP + 0.2, GONE, ["Form 19H. A court can give them", "more than two months. Section 326."]],
    [PAY, BUY - 0.3, ["For a caveat with no reasonable cause.", "Section 329."]],
    [LAW, FOL - 0.4, ["After you sign to buy. Ask your lawyer first.", "Peninsular Malaysia. Not legal advice."]],
  ];
  function note(t) { NOTES.forEach(([a, b, ls]) => { if (t < a || t > b + 0.1) return; g.save(); g.globalAlpha *= pr(t, a, 0.25) * (1 - pr(t, b, 0.1)); g.font = "800 28px Outfit"; const nw = Math.max(...ls.map((s) => g.measureText(s).width)) + 44; rect(540 - nw / 2, 1200, nw, 10 + ls.length * 35, "rgba(27,17,71,.78)", 16); ls.forEach((s, i) => text(s, 540, 1232 + i * 35, 28, C.cream)); g.restore(); }); }

  // ---------- film ----------
  function world(t) {
    const S = [[Z.off, hook, office, 1, 0], [Z.chk, office, nocheck, 1, 0], [Z.ttl, nocheck, title, 0, 1], [Z.mlt, title, melt, 1, 0], [Z.pay, melt, payUp, 0, 1], [Z.buy, payUp, buyer, 1, 0], [Z.home, buyer, (q) => hook(q - F), 0, -1]];
    for (const [z, a, b, dx, dy] of S) { if (t < z[0]) return a(t); if (inside(t, z)) return push(() => a(t), () => b(t), pr(t, ...z, E.io), dx, dy); } return hook(t - F);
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
