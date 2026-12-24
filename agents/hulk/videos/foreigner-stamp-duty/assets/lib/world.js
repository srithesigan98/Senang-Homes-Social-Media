// The whole film as one function of time, drawn flat on a canvas: frame(t).
// S1 signature -> A two identical flats -> B the title deed -> C the staircase (drawn to scale) -> D the calendar -> S1.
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
  const coin = (x, y, r, spin = 0) => at2(x, y, () => { circ(0, 0, r, C.yelS); circ(0, -r * 0.08, r * 0.84, C.yel); rect(-r * 0.13, -r * 0.48, r * 0.26, r * 0.86, C.yelS, r * 0.1); }, { sx: 0.25 + 0.75 * Math.abs(Math.cos(spin)), sy: 1 });
  const burst = (t, a, x, y, n, { r = 17, vx = 420, vy = 900, gy = 2100, life = 0.95, seed = 0 } = {}) => {
    const u = t - a; if (u < 0 || u > life) return;
    for (let i = 0; i < n; i++) { const p = rnd(i + seed) * 2 - 1, q = 0.55 + rnd(i * 5 + seed) * 0.6; coin(x + p * vx * u, y - vy * q * u + 0.5 * gy * u * u, r * (0.7 + rnd(i * 9 + seed) * 0.6) * clamp((life - u) * 5), u * 9 + i); }
  };
  const count = (t, a, d, from, to) => "RM" + Math.round(lerp(from, to, pr(t, a, d, E.out)) / 100).toFixed(0).replace(/^(\d+)$/, (m) => (+m * 100).toLocaleString("en-US"));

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
  const suitcase = (x, y, s, r = 0) => at2(x, y, () => { ell(0, 1, 46, 7, "rgba(20,10,60,.28)"); box(-15, -78, 30, 18, 6); g.lineWidth = 7; g.strokeStyle = "#7A2E4B"; g.stroke(); rect(-44, -66, 88, 64, "#B5476A", 12); rect(-44, -22, 88, 20, "#93345A", 10); rect(-26, -66, 9, 64, C.yel); rect(17, -66, 9, 64, C.yel); circ(0, -40, 9, C.mint); }, { s, r });

  // ---------- transitions ----------
  // `inner` is a full 1080x1920 scene that lives inside rect R of `outer`; k 1 = inner fills the frame, 0 = outer at rest
  function nest(outer, inner, R, k, a = 1, r = 6) {
    const s0 = R.w / W, z = Math.exp(Math.log(1 / s0) * k), fx = R.x / (1 - s0), fy = R.y / (1 - s0);
    g.save(); g.translate(fx, fy); g.scale(z, z); g.translate(-fx, -fy); outer();
    if (a > 0) { g.save(); box(R.x, R.y, R.w, H * s0, r * (1 - k)); g.clip(); g.translate(R.x, R.y); g.scale(s0, s0); g.globalAlpha = a; inner(); g.restore(); }
    g.restore();
  }

  // ---------- S1: the signature ----------
  const SIG = (() => { // Catmull-Rom through hand-placed points, resampled evenly
    const P = [[-262, 28], [-236, -46], [-196, -96], [-168, -60], [-204, 20], [-246, 52], [-214, -8], [-132, -34], [-112, 16], [-140, 30], [-128, -22], [-72, -30], [-64, 22], [-34, -26], [-18, 20], [12, -28], [30, 18], [58, -84], [74, -92], [62, 0], [84, 24], [112, -20], [128, 14], [168, -18], [214, 6], [262, -34], [120, 58], [-60, 62], [-170, 76], [20, 54], [160, 42]];
    const o = []; for (let i = 0; i < P.length - 1; i++) { const [a, b, c, d] = [P[Math.max(i - 1, 0)], P[i], P[i + 1], P[Math.min(i + 2, P.length - 1)]]; for (let j = 0; j < 24; j++) { const u = j / 24; o.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3))); } } return o;
  })();
  const TILT = -0.045;
  function sheet(x, y, w, h) { rect(x + 8, y + 26, w, h, "rgba(20,8,60,.45)", 30); rect(x, y, w, h, C.cream, 30); clip(() => box(x, y, w, h, 30), () => poly([[x + w, y], [x + w, y + h], [x + w * 0.72, y + h]], "#FBE7CB")); }
  function S1(t, ending) {
    const e0 = ending ? at("vo09", 0) : 0, num = at("vo01", 3), T = ending ? t - e0 : t;
    g.fillStyle = C.violet; g.fillRect(-20, -20, W + 40, H + 40);
    halo(540, 1010, [1000, 800, 620, 450], ["#2C1869", "#381F7E", "#492994", "#5E36AC"]);
    stars(40, 20, 285, t); g.beginPath(); g.ellipse(540, 1990, 1100, 500, 0, 0, TAU); fill("#3A1C72"); g.beginPath(); g.ellipse(540, 2040, 1100, 480, 0, 0, TAU); fill("#2C1460");
    const p = ending ? 0 : lerp(0.2, 1, clamp(T / 2.75) ** 0.85), n = Math.floor(p * (SIG.length - 1)), hov = ending ? 1 : pr(T, 2.75, 0.25);
    const nib = ending ? [lerp(-150, -262, pr(T, 0.1, 0.9, E.io)) + Math.sin(T * 2.4) * 8, -14 - Math.abs(Math.sin(T * 2.4)) * 16] : SIG[n];
    at2(540, 1010, () => {
      sheet(-400, -470, 800, 1010);
      text("TRANSFER OF PROPERTY", -346, -378, 42, C.ink, { al: "left" });
      [[620, -340], [540, -306]].forEach(([w, y]) => rect(-346, y, w, 14, "#E3CDB4", 7));
      rect(-346, -262, 692, 92, "#FBE3C0", 20); text("Price", -318, -202, 42, "#7A5A86", { al: "left" }); text("RM1,200,000", 318, -202, 46, C.ink, { al: "right" });
      [[660, -138], [600, -104]].forEach(([w, y]) => rect(-346, y, w, 14, "#E3CDB4", 7));
      line([[-316, 62], [316, 62]], "#B79CC0", 5); text("SIGN HERE", 316, 98, 28, "#8A6A95", { al: "right" });
      if (n > 1) { line(SIG.slice(0, n + 1), C.coralS, 15); line(SIG.slice(0, n + 1).map(([x, y]) => [x - 1, y - 3]), C.coral, 9); }
    }, { r: TILT });
    // coins jump out of the wet ink
    const w2s = ([x, y]) => [540 + x * Math.cos(TILT) - y * Math.sin(TILT), 1010 + x * Math.sin(TILT) + y * Math.cos(TILT)];
    const [nx, ny] = w2s(nib), wob = ending ? Math.sin(T * 2.4) * 0.05 : Math.sin(T * 17) * 0.05 * (1 - hov);
    if (!ending) for (let i = -4; i < 16; i++) { const t0 = i * 0.17, k = clamp(lerp(0.2, 1, clamp(t0 / 2.75) ** 0.85) || 0.2), s = w2s(SIG[Math.floor(k * (SIG.length - 1))]); burst(T, t0, s[0], s[1], 2, { seed: i * 13, vx: 260, vy: 560, r: 15, life: 0.8 }); }
    // pen and its rider
    at2(nx, ny - hov * 18, () => {
      ell(16, 14 + hov * 18, 46, 10, "rgba(60,20,60,.22)");
      at2(0, 0, () => {
        const P = (x) => at2(0, 0, () => { poly([[0, 0], [-15, -52], [15, -52]], C.yel); poly([[0, 0], [0, -52], [15, -52]], C.yelS); line([[0, -14], [0, -40]], "#A35B12", 4); rect(-23, -72, 46, 24, "#7A2E4B", 6); rect(-31, -470, 62, 402, "#19B7B0", 28); rect(8, -470, 23, 402, "#0E8F92", 18); rect(-19, -440, 9, 330, "#7FE8DC", 5); rect(-33, -300, 66, 22, C.yel); rect(7, -300, 26, 22, C.yelS); });
        P();
        at2(34, -168, () => bird("goose", 0, 0, { t, s: 1.72, f: -1, rot: 0.3, legs: false, air: 0.01, look: ending ? [0.2, 0.9] : [0.5, T > num ? -0.9 : 0.9], shock: ending ? 0 : pr(T, num, 0.15), open: ending ? 0 : pr(T, num, 0.15) * 0.8, w: 0.5 + Math.sin(t * 7) * 0.05 }));
      }, { r: 0.42 + wob });
    });
    if (ending) {
      text("BEFORE YOU SIGN,", 540, 342, 76, C.cream, { sh: C.ink }); const k = pr(t, at("vo09", 4), 0.4, E.back);
      at2(540, 420, () => text("KNOW THE COST", 0, 32, 104, C.yel, { sh: "#B3541E" }), { s: k });
      const c0 = fin("vo09") + 0.1, c = pr(t, c0, 0.4, E.back); if (c > 0) at2(540, 1204, () => { rect(-330, -62, 660, 138, C.coralS, 40); rect(-330, -72, 660, 138, C.coral, 40); text("Comment \u201CDUTY\u201D", 0, 26, 74, "#FFF"); }, { s: c, r: -0.02 });
    } else {
      text("THIS SIGNATURE COSTS", 540, 340, 68, C.cream, { sh: C.ink }); const k = 1 + 0.16 * hit(t, num, 0.5);
      burst(t, num, 540, 470, 24, { vx: 760, vy: 980, r: 22 }); at2(540, 440, () => text("RM96,000", 0, 62, 172, C.yel, { sh: "#B3541E" }), { s: k });
    }
  }

  // ---------- A: same tower, same floor, two flats ----------
  const PAPER = { x: 1010 - 112, y: 640, w: 58 };
  const moonSky = (x, y, s) => { halo(x, y, [330 * s, 240 * s, 160 * s], ["#3E2283", "#55309C", "#7440B4"]); circ(x, y, 92 * s, "#FFE9B8"); circ(x - 26 * s, y - 18 * s, 17 * s, "#F6D08E"); circ(x + 30 * s, y + 26 * s, 24 * s, "#F6D08E"); circ(x + 22 * s, y - 38 * s, 10 * s, "#F6D08E"); };
  const twin = (x, y, s, c, l) => at2(x, y, () => { [-34, 34].forEach((d) => { rect(d - 20, -190, 40, 190, c); rect(d - 15, -235, 30, 50, c); poly([[d - 11, -235], [d + 11, -235], [d, -300]], c); if (l) for (let i = 0; i < 9; i++) rect(d - 13, -182 + i * 20, 26, 6, l); }); rect(-20, -112, 40, 9, c); }, { s });
  function receipt(x, y, w, len, total, col) {
    const n = 5, zz = [[x, y], [x + w, y], [x + w, y + len]]; for (let i = 1; i <= n * 2; i++) zz.push([x + w - (i * w) / (n * 2), y + len + (i % 2 ? 11 : 0)]);
    poly(zz.map(([a, b]) => [a + 7, b + 7]), "rgba(20,8,60,.35)"); poly(zz, C.cream); clip(() => box(x, y, w, len + 12), () => { rect(x + w * 0.8, y, w * 0.2, len + 12, C.creamS); for (let i = 0; i * 19 + 14 < len - 12; i++) rect(x + 8, y + 12 + i * 19, w * (0.35 + 0.3 * rnd(i + 3)), 7, i % 4 === 3 ? col : "#C9AFC6", 3); });
  }
  function flat(x, y, t, view, who) {
    clip(() => box(x, y, 400, 340), () => {
      rect(x, y, 400, 340, "#F98E62"); halo(x + 92, y + 92, [250, 180, 112], ["#FFA071", "#FFB484", "#FFCB9B"]);
      const s = 1 + 0.05 * view; at2(x + 218, y + 132, () => { rect(-84, -76, 168, 152, "#8A2F52", 10); clip(() => box(-74, -66, 148, 132, 4), () => { rect(-74, -66, 148, 132, "#33206F"); moonSky(-28, -16, 0.32); twin(36, 72, 0.4, "#1D1150", C.yel); rect(-74, 50, 148, 20, "#1D1150"); }); rect(-3, -66, 6, 132, "#8A2F52"); }, { s });
      if (view > 0) { box(x + 128, y + 50, 180, 164, 16); g.lineWidth = 9 * view; g.strokeStyle = C.yelL; g.globalAlpha = view; g.stroke(); g.globalAlpha = 1; }
      line([[x + 92, y], [x + 92, y + 52]], "#8A2F52", 5); poly([[x + 66, y + 82], [x + 118, y + 82], [x + 106, y + 50], [x + 78, y + 50]], "#6B2350"); circ(x + 92, y + 84, 12, "#FFF1B8");
      rect(x, y + 312, 400, 28, "#8A2F52"); rect(x, y + 312, 400, 8, "#A63F5E");
      rect(x + 14, y + 208, 150, 84, "#1BA59F", 24); rect(x + 6, y + 246, 168, 58, "#23C2B4", 22); rect(x + 6, y + 246, 34, 58, "#1BA59F", 18); rect(x + 24, y + 300, 10, 14, "#5A1E45"); rect(x + 146, y + 300, 10, 14, "#5A1E45");
      [[-0.5, 58], [0, 70], [0.5, 56]].forEach(([r, l], i) => at2(x + 378, y + 268, () => ell(0, -l / 2, 11, l / 2, i === 1 ? C.mint : C.mintS), { r: r + Math.sin(t * 1.3 + i) * 0.03 })); poly([[x + 358, y + 266], [x + 398, y + 266], [x + 392, y + 312], [x + 364, y + 312]], C.coralS);
    });
  }
  function A(t) {
    const cost = at("vo02", 5), same = at("vo02", 9), roll = at("vo03", 4), floor = hit(t, at("vo03", 0), 2.2), view = hit(t, at("vo03", 2), 2);
    // camera: push to the neighbour, back out for "the same condo", push to the goose's receipt
    const next = at("vo02", 1) + 0.12, out = at("vo02", 6), back = at("vo04", 0) - 0.4, cam = (i) => keys(t, [[0, [1, 0, 0][i]], [next, [1.42, 86, -382][i], 0.6], [out, [1, 0, 0][i], 0.7], [roll - 0.1, [1.6, -826, -602][i], 0.5], [back, [1, 0, 0][i], 0.6]]);
    g.save(); g.translate(cam(1), cam(2)); g.scale(cam(0), cam(0));
    g.fillStyle = "#2E1A6B"; g.fillRect(-400, -400, W + 800, H + 800); moonSky(196, 330, 1.05); stars(40, 20, 560, t, 5);
    twin(1022, 900, 1.5, "#22124F"); for (let i = 0; i < 8; i++) rect(i < 4 ? i * 26 - 20 : 984 + i * 14, 620 + rnd(i) * 200, 60, 1400, i % 2 ? "#22124F" : "#1D0F46");
    // tower
    rect(76, 470, 928, 1500, "#4A2C96", 14); rect(960, 470, 44, 1500, "#382079"); rect(56, 452, 968, 34, "#6A44BE", 10); rect(56, 474, 968, 12, "#4A2C96", 6);
    // billboard on the roof
    const bb = pr(t, same, 0.45, E.back); if (bb > 0) at2(612, 452, () => { rect(-190, -40, 14, 44, "#6A44BE"); rect(176, -40, 14, 44, "#6A44BE"); rect(-262, -150, 524, 122, C.ink, 22); rect(-254, -142, 508, 106, C.yel, 16); text("RM1.2M EACH", 0, -64, 72, C.ink); }, { sx: 1, sy: bb });
    flat(120, 500, t, view, 0); flat(560, 500, t, view, 1); rect(520, 486, 40, 384, "#382079");
    rect(76, 840, 928, 30, "#6A44BE"); rect(76, 862, 928, 8, "#382079");
    if (floor > 0.01) { const w = 928 * pr(t, at("vo03", 0), 0.35); g.globalAlpha = clamp(floor * 1.6); rect(76, 838, w, 14, C.yelL, 7); g.globalAlpha = 1; }
    // the floors below
    for (let f = 0; f < 4; f++) { const y = 1012 + f * 250; rect(76, y + 196, 928, 22, "#6A44BE"); for (let i = 0; i < 4; i++) { const x = 120 + i * 218, lit = rnd(f * 4 + i + 2) > 0.45; rect(x, y, 170, 168, lit ? "#FFB45E" : "#2C1869", 12); if (lit) { const v = (f * 5 + i * 3) % 4; rect(x, y, 170, 168, "#FFC97F", 12); rect(x + 104, y, 66, 168, "#FFB45E", 12); if (v === 0) rect(x + 22, y + 96, 84, 72, "#A63F5E", 14); else if (v === 1) { rect(x + 112, y + 126, 34, 42, C.coralS, 4); ell(x + 129, y + 98, 13, 32, C.mintS); } else if (v === 2) { circ(x + 48, y + 128, 27, C.navy); circ(x + 54, y + 96, 19, C.navy); poly([[x + 68, y + 88], [x + 96, y + 100], [x + 68, y + 106]], C.yel); circ(x + 58, y + 93, 6, "#FFF"); } else { rect(x + 20, y + 104, 130, 64, "#1BA59F", 18); } } rect(x + 81, y, 8, 168, "#4A2C96"); } }
    // price of each signature
    const l = pr(t, cost, 0.4, E.back); if (l > 0) at2(320, 938, () => { rect(-196, -56, 392, 124, C.ink, 26); text("RM32,000", 0, 14, 70, C.yel); text("MALAYSIAN BUYER", 0, 50, 28, C.cream); }, { s: l });
    const k2 = 1 + 0.12 * hit(t, roll + 0.4, 0.4); at2(714, 938, () => { rect(-158, -56, 316, 124, C.ink, 26); text("RM96,000", 0, 14, 60, C.coralL); text("FOREIGN BUYER", 0, 50, 28, C.cream); }, { s: k2 });
    // cast: the receipts are to scale, 40 : 120 (x3)
    const un = pr(t, roll, 0.55, E.back), sh = pr(t, roll + 0.1, 0.2), rl = pr(t, cost - 0.05, 0.35, E.back);
    bird("hornbill", 366, 812, { t, s: 0.98, look: [t > roll ? 0.9 : 0.5, t > roll ? -0.1 : 0.5], w: 0.35 - 0.2 * rl, sq: -0.05 * hit(t, cost, 0.4), open: 0.6 * hit(t, cost, 0.6) });
    if (rl > 0) receipt(424, 716, 62, 116 * rl, 0, C.yelS);
    bird("goose", 802, 812, { t, s: 0.98, look: [0.9, t > roll ? 1 : 0.4], shock: sh, open: sh, w: 0.05, sq: -0.08 * hit(t, roll, 0.5) });
    receipt(PAPER.x, PAPER.y + 76, 62, lerp(40, 348, un), 0, C.coral);
    const th = pr(t, at("vo03", 5) + 0.12, 0.4, E.back); if (th > 0) at2(622, 578, () => { for (let i = 0; i < 12; i++) at2(0, 0, () => poly([[-24, -50], [24, -50], [0, -96]], C.yel), { r: (i / 12) * TAU + t * 0.25 }); circ(0, 0, 76, C.yel); text("3\u00D7", 0, 26, 78, C.ink); }, { s: th * 0.86, r: -0.12 });
    g.restore();
  }

  // ---------- B: the title deed gets stamped ----------
  const PIC = { x: 246, y: 470, w: 250 };
  function B(t) {
    const slam = at("vo04", 1) + 0.05, name = at("vo04", 10), shake = hit(t, slam, 0.4) * Math.sin(t * 90) * 9;
    g.fillStyle = "#4B1259"; g.fillRect(-20, -20, W + 40, H + 40); halo(540, 720, [900, 710, 540, 380], ["#5C186A", "#73207D", "#8E2C90", "#AC3CA2"]); stars(30, 20, 1000, t, 11);
    rect(-20, 1062, W + 40, 900, "#2B0C45"); g.beginPath(); g.ellipse(540, 1078, 760, 44, 0, 0, TAU); fill("#3A1259");
    [[1330, 60, "#241040"], [1560, -50, "#1D0C36"], [1770, 40, "#160929"]].forEach(([y, d, c]) => { g.beginPath(); g.moveTo(-20, y); g.quadraticCurveTo(320, y - d * 1.6, 620, y); g.quadraticCurveTo(860, y + d * 1.2, 1110, y - d); g.lineTo(1110, 2000); g.lineTo(-20, 2000); fill(c); });
    [[170, 1400, -0.3], [860, 1450, 0.35], [470, 1650, 0.12], [930, 1720, -0.25], [150, 1760, 0.4]].forEach(([x, y, q], i) => at2(x, y, () => { rect(-62, -80, 124, 160, "#5B2C78", 10); for (let j = 0; j < 4; j++) rect(-42, -54 + j * 24, 84 - (j % 2) * 26, 9, "#7C479A", 4); if (i % 2 === 0) circ(28, 48, 21, "#A8325F"); }, { r: q }));
    [[330, 1480], [640, 1500], [720, 1750], [300, 1800]].forEach(([x, y], i) => coin(x, y, 24, i * 0.4));
    g.save(); g.translate(0, shake);
    sheet(190, 330, 700, 736); text("TITLE DEED", 246, 424, 58, C.ink, { al: "left" });
    rect(PIC.x - 10, PIC.y - 10, PIC.w + 20, PIC.w / 0.5625 + 20, "#E3CDB4", 16);
    text("OWNER", 540, 524, 34, "#8A6A95", { al: "left" }); line([[540, 630], [836, 630]], "#B79CC0", 5);
    const k = pr(t, name, 0.3, E.back); if (k > 0) at2(688, 612, () => text("YOU", 0, 0, 104, C.coral), { s: k, r: -0.05 });
    // seal and stamp
    const lift = pr(t, slam + 0.2, 0.4, E.in), drop = pr(t, slam - 0.22, 0.22, E.in);
    if (t >= slam) at2(690, 812, () => { circ(0, 0, 134, C.coral); circ(0, 0, 118, C.cream); circ(0, 0, 108, C.coral); text("STAMP", 0, -4, 52, C.cream); text("DUTY", 0, 50, 58, C.cream); }, { r: -0.16 });
    [[540, 960, 290], [540, 1000, 220]].forEach(([x, y, w]) => rect(x, y, w, 13, "#E3CDB4", 6));
    g.restore();
    const hop = hit(t, slam + 0.03, 0.5);
    bird("goose", 116, 1086, { t, s: 0.92, look: [0.9, -0.8], shock: clamp(hop * 1.4), open: hop, air: Math.sin(clamp((t - slam) / 0.35) * Math.PI) * 46, w: 1.9 - hop });
    bird("hornbill", 968, 1086, { t: t + 0.4, f: -1, s: 0.86, look: [0.9, -0.7], air: Math.sin(clamp((t - slam - 0.05) / 0.32) * Math.PI) * 34, w: 1.9 - hop * 0.7 });
    if (lift < 1 && t > slam - 0.24) at2(690, 812 + shake, () => {
      const y = lerp(-1200, 0, drop) - 1300 * lift; g.translate(0, y); rect(-152, 34, 304, 104, "#8E2340", 24); rect(-152, 34, 304, 70, C.coralS, 24); poly([[-66, 40], [66, 40], [44, -110], [-44, -110]], C.yelS); poly([[-66, 40], [10, 40], [6, -110], [-44, -110]], C.yel); circ(0, -168, 84, C.yelS); circ(-9, -176, 72, C.yel); ell(-34, -204, 20, 12, C.yelL, -0.6);
    });
    if (t > slam) for (let i = 0; i < 14; i++) { const u = (t - slam) / 0.45; if (u < 1) { const a = (i / 14) * TAU, r0 = 150 + 150 * E.out(u); line([[690 + Math.cos(a) * r0, 812 + Math.sin(a) * r0], [690 + Math.cos(a) * (r0 + 44 * (1 - u)), 812 + Math.sin(a) * (r0 + 44 * (1 - u))]], C.yel, 9 * (1 - u)); } }
  }

  // ---------- C: the staircase. x = price (750 px = RM1.2M), y = rate (48 px = 1%), so area = duty ----------
  const G = 1010, X0 = 165, U = 48, PX = 750 / 1200; // px per RM1,000
  const STEP = [[0, 100, 1], [100, 500, 2], [500, 1000, 3], [1000, 1200, 4]].map(([a, b, r]) => ({ x: X0 + a * PX, w: (b - a) * PX, h: r * U, r, d: (b - a) * r * 10 }));
  console.assert(STEP.reduce((s, q) => s + q.d, 0) === 32000 && 1200000 * 0.08 === 96000, "duty sums");
  const CAL = { x: 206, y: 640, w: 100 };
  function strata(t) {
    rect(-400, G, 1900, 1200, "#5B2145"); rect(-400, G, 1900, 26, C.mintS); rect(-400, G, 1900, 12, C.mint);
    g.beginPath(); g.moveTo(-400, 1290); g.quadraticCurveTo(300, 1230, 700, 1300); g.quadraticCurveTo(1000, 1350, 1500, 1270); g.lineTo(1500, 2300); g.lineTo(-400, 2300); fill("#48173D");
    g.beginPath(); g.moveTo(-400, 1610); g.quadraticCurveTo(260, 1690, 620, 1600); g.quadraticCurveTo(1000, 1530, 1500, 1640); g.lineTo(1500, 2300); g.lineTo(-400, 2300); fill("#371033");
    for (let i = 0; i < 34; i++) ell(rnd(i + 40) * 1080, 1080 + rnd(i * 3 + 9) * 800, 7 + rnd(i) * 15, 5 + rnd(i * 2) * 8, "rgba(255,190,190,.13)", rnd(i) * 3);
    at2(226, 1440, () => { g.beginPath(); for (let a = 0; a < 15; a += 0.2) { const r = 6 + a * 4.6; g[a ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } g.lineWidth = 15; g.lineCap = "round"; g.strokeStyle = "#D9A58F"; g.stroke(); });
    at2(820, 1430, () => { line([[-64, 0], [64, 0]], "#F3DCC4", 20); [[-70, -13], [-70, 13], [70, -13], [70, 13]].forEach(([x, y]) => circ(x, y, 17, "#F3DCC4")); }, { r: -0.35 });
    at2(520, 1500, () => { rect(-84, -40, 168, 92, "#A8582A", 12); rect(-92, -78, 184, 50, "#C9702F", 18); rect(-16, -46, 32, 40, C.yel, 6); for (let i = 0; i < 6; i++) coin(-96 + i * 40, 60 + (i % 2) * 12, 18, 0); });
    poly([[300, 1720], [340, 1670], [380, 1720], [340, 1790]], C.mint); poly([[340, 1670], [380, 1720], [340, 1790]], C.mintS); poly([[866, 1700], [900, 1656], [934, 1700], [900, 1762]], "#7FD8FF"); poly([[900, 1656], [934, 1700], [900, 1762]], "#3FA9DC");
    const wx = 640 + Math.sin(t * 0.8) * 24; for (let i = 0; i < 7; i++) circ(wx + i * 22, 1762 + Math.sin(t * 3 - i * 0.9) * 10, 17, i % 2 ? "#F78CA0" : "#FFA6B5"); circ(wx - 5, 1756 + Math.sin(t * 3) * 10, 6, "#FFF"); circ(wx - 7, 1756 + Math.sin(t * 3) * 10, 3, C.ink);
  }
  const RISE = [3, 8, 12, 16].map((i) => at("vo05", i));
  const topAt = (x) => { const s = STEP.find((q) => x >= q.x && x < q.x + q.w); return s ? s.h : 0; };
  function C_(t) {
    const fo = at("vo07", 2), no = at("vo07", 4), up = at("vo07", 6), all = at("vo07", 8), pra = at("vo08", 12), sum = at("vo06", 0);
    g.fillStyle = "#0C4458"; g.fillRect(-20, -20, W + 40, H + 40); halo(540, 760, [960, 760, 570, 390], ["#0F5268", "#13647A", "#1A7A8C", "#25929D"]);
    stars(22, 20, 275, t, 21); cloud(170 + t * 5, 520, 0.9, "#3AA7AE"); cloud(960 - t * 6 + 180, 640, 1.1, "#3AA7AE");
    // camera: the ground line never moves, only the zoom and what sits in the middle
    const z = keys(t, [[0, 2.5], [RISE[1] - 0.15, 1.72], [RISE[2] - 0.15, 1.24], [RISE[3] - 0.15, 1]]), cx = keys(t, [[0, 250], [RISE[1] - 0.15, 345], [RISE[2] - 0.15, 500], [RISE[3] - 0.15, 540]]);
    const px = 540 + (540 - cx) * 0.25;
    at2(px, G, () => { [[-520, 190], [-430, 260], [-300, 150], [180, 240], [330, 170], [440, 290]].forEach(([x, h], i) => rect(x, -h, 104, h, i % 2 ? "#146072" : "#12586B", 6)); twin(-120, 0, 1.25, "#146072", "#1F7F8E"); rect(84, -330, 22, 330, "#146072"); ell(95, -330, 30, 20, "#146072"); rect(92, -410, 6, 80, "#146072"); g.beginPath(); g.ellipse(-330, 10, 330, 90, 0, 0, TAU); fill("#1C8583"); g.beginPath(); g.ellipse(300, 14, 420, 74, 0, 0, TAU); fill("#1C8583"); }, { s: 1 + (z - 1) * 0.25 });
    g.save(); g.translate(540, G); g.scale(z, z); g.translate(-cx, -G);
    // the flat 8% wall
    const wall = pr(t, up - 0.06, 0.5, E.back), wh = 8 * U * wall;
    if (t > up - 0.06) { clip(() => box(-400, -200, 1900, G + 200), () => { rect(X0 - 14, G - wh + 10, 778, wh + 60, "rgba(8,30,50,.35)", 10); rect(X0, G - wh, 750, wh + 60, C.coral, 12); rect(X0 + 640, G - wh, 110, wh + 60, C.coralS, 12); rect(X0, G - wh, 750, 20, C.coralL, 10); text("8%", 612, G - wh + 172, 170, "#FFF", { sh: C.coralS }); }); }
    if (t > pra - 1) nest(() => {}, () => D(t), CAL, 0, 1, 8);
    // the steps
    STEP.forEach((s, i) => { const k = pr(t, RISE[i] - 0.05, 0.42, E.back); if (t < RISE[i] - 0.05) return; clip(() => box(-400, -200, 1900, G + 200), () => { const y = G - s.h * k; rect(s.x, y, s.w, s.h * k + 40, i % 2 ? "#FFD45E" : C.yel); rect(s.x, y, s.w, 11, C.yelL); rect(s.x + s.w - 9, y + 11, 9, s.h, C.yelS); const f = [32, 58, 80, 72][i]; text(s.r + "%", s.x + s.w / 2 - 3, y + s.h / 2 + f * 0.36 + 4, f, "#7A3B12"); }); });
    const tick = pr(t, sum, 0.3);
    const sw = pr(t, all, 0.55, E.io); if (sw > 0 && t < all + 1.4) { rect(X0, G - 8 * U - 6, 750 * sw, 12, C.yelL, 6); }
    // hornbill climbs
    const hx = [96, ...STEP.map((s, i) => s.x + s.w / 2 + [0, 34, 60, 10][i])]; let k = 0; RISE.forEach((r, i) => { if (t > r + 0.02) k = i + 1; });
    const j = k ? pr(t, RISE[k - 1] + 0.02, 0.36, E.lin) : 1, bx = k ? lerp(hx[k - 1], hx[k], j) : hx[0], bh = k ? lerp(k > 1 ? STEP[k - 2].h : 0, STEP[k - 1].h, j) : 0, land = k ? hit(t, RISE[k - 1] + 0.38, 0.35) : 0;
    const hop = Math.sin(j * Math.PI) * 58, cheer = t > at("vo06", 4) && t < fo ? Math.abs(Math.sin((t - at("vo06", 4)) * 9)) * 16 * clamp(fo - t) : 0;
    bird("hornbill", bx, G - bh - hop - cheer, { t, s: 0.62, f: t > fo && t < pra ? -1 : 1, look: t > up ? [0.7, -0.9] : [0.7, 0], sq: land * 0.2, air: 0, w: 1.9 - Math.sin(j * Math.PI) * 1.5 - (cheer ? 1.2 : 0), shock: hit(t, up, 1.2) });
    // the goose arrives, bounces off the first step, and is thrown up by the wall
    if (t > fo - 0.35) {
      const a = pr(t, fo - 0.35, 0.35, E.in), n = clamp((t - no) / 0.5), v = pr(t, up, 0.6, E.lin); let x = 92, y = lerp(-200, G, a), rot = 0;
      if (t > no && t < up) { x = 92 + Math.sin(n * Math.PI) * 34; y = G - Math.sin(n * Math.PI) * 60; rot = -Math.sin(n * Math.PI) * 0.2; }
      if (t >= up) { x = lerp(92, 420, v); y = lerp(G, G - 8 * U, v) - Math.sin(v * Math.PI) * 130; rot = v < 1 ? v * TAU : 0; }
      const sh = t > up ? 1 - pr(t, all + 0.5, 0.4) : 0; bird("goose", x, y, { t, s: 0.62, rot, sq: 0.25 * hit(t, fo, 0.4) + 0.2 * hit(t, up + 0.6, 0.4), look: t > up + 0.6 ? [0.5, 0.9] : [0.9, 0.2], shock: sh, open: sh, w: t > up && v < 1 ? -0.6 + Math.sin(t * 40) * 0.6 : 1.9 });
      if (t < up) suitcase(28, G, 0.7); else suitcase(lerp(28, 338, v), lerp(G, G - 8 * U, v) - Math.sin(v * Math.PI) * 190, 0.7, v < 1 ? -v * 5 : 0);
      if (t > no + 0.12 && t < up) at2(STEP[0].x + 32, G - 104, () => { circ(0, 0, 40, C.coral); line([[-15, -15], [15, 15]], "#FFF", 11); line([[15, -15], [-15, 15]], "#FFF", 11); }, { s: pr(t, no + 0.12, 0.25, E.back) });
    }
    // permanent resident: flies in, takes the steps
    if (t > pra - 0.3) {
      const a = pr(t, pra - 0.3, 0.75, E.out), h1 = clamp((t - at("vo08", 14)) / 0.36), h2 = clamp((t - at("vo08", 15) - 0.25) / 0.4); let x = lerp(-240, 196, a), y = lerp(500, G - U, a) - Math.sin(a * Math.PI) * 60;
      if (h1 > 0) { x = lerp(196, 330, h1); y = G - lerp(1, 2, h1) * U - Math.sin(h1 * Math.PI) * 54; } if (h2 > 0) { x = lerp(330, 424, h2); y = G - 2 * U - Math.sin(h2 * Math.PI) * 50; }
      bird("king", x, y, { t, s: 0.78, look: [0.8, 0], w: a < 1 ? 1 + Math.sin(t * 30) * 1.1 : 1.9, rot: a < 1 ? 0.12 : 0, legs: a > 0.9 }); at2(x - 2, y - 40, () => { rect(-33, -4, 74, 46, C.ink, 9); rect(-29, 0, 66, 38, C.cream, 6); text("PR", 4, 31, 34, C.mintS); }, { s: 0.92, r: -0.08 });
    }
    // coins off each step
    RISE.forEach((r, i) => burst(t, r + 0.36, STEP[i].x + STEP[i].w / 2, G - STEP[i].h - 20, 5 + i * 2, { r: 11, vy: 620, vx: 200, seed: i * 30 }));
    burst(t, up + 0.1, 540, G - 380, 26, { vx: 640, vy: 1050, r: 17, seed: 77 }); burst(t, all, 540, G - 380, 22, { vx: 640, vy: 900, r: 16, seed: 99 });
    g.restore(); at2(540, G, () => { g.translate(-540, -G); strata(t); }, { s: 1 + (z - 1) * 0.3 });
    // what each step covers, then the price axis
    if (tick > 0) { g.globalAlpha = tick; [[0, "0"], [100, "100K"], [500, "500K"], [1000, "1M"], [1200, "RM1.2M"]].forEach(([v, l]) => { const x = X0 + v * PX; rect(x - 2, G + 4, 4, 18, C.cream); text(l, x, G + 60, 30, C.cream); }); g.globalAlpha = 1; }
    else ["first RM100K", "to RM500K", "to RM1M", "the rest"].forEach((l, i) => { const a = pr(t, at("vo05", [6, 11, 15, 19][i]) - 0.15, 0.25), b = i < 3 ? pr(t, RISE[i + 1] - 0.2, 0.15) : 0, s = STEP[i]; if (a * (1 - b) > 0) { g.globalAlpha = a * (1 - b); text(l, clamp(540 + (s.x + s.w / 2 - cx) * z, 260, 860), G + 82, 46, C.cream); g.globalAlpha = 1; } });
    // the running bill, in screen space
    const head = (label, num, col, sh, s = 1) => { text(label, 540, 338, 50, C.cream, { sh: "#07303F" }); at2(540, 425, () => text(num, 0, 56, 152, col, { sh }), { s }); };
    if (t < fo - 0.3) {
      const st = at("vo05", 0) + 0.1; if (t < RISE[0]) { at2(540, 400, () => text("MALAYSIANS CLIMB", 0, -50, 84, C.cream, { sh: "#07303F" }), { s: pr(t, st, 0.3, E.back) }); at2(540, 460, () => text("STEPS", 0, 10, 130, C.yel, { sh: "#9A5310" }), { s: pr(t, at("vo05", 2) - 0.1, 0.3, E.back) }); }
      else { let n = "RM0", p = 0, i = 0; RISE.forEach((r, q) => { if (t > r + 0.3) { n = count(t, r + 0.3, 0.4, p, p + STEP[q].d); p += STEP[q].d; i = r + 0.3; } }); const tot = at("vo06", 4); head(t > sum ? "MALAYSIAN BUYER PAYS" : "MALAYSIAN BUYER", n, C.yel, "#9A5310", 1 + 0.08 * hit(t, i, 0.4) + 0.16 * hit(t, tot, 0.5)); burst(t, tot, 540, 440, 18, { vx: 620, vy: 700, r: 20, seed: 5 }); }
    } else if (t < pra - 0.35) {
      if (t < up) { at2(540, 410, () => text("NO STEPS", 0, 30, 140, C.coralL, { sh: "#6B1634" }), { s: pr(t, no, 0.3, E.back) }); if (t < no) at2(540, 410, () => text("FOREIGN BUYER?", 0, 20, 104, C.cream, { sh: "#07303F" }), { s: pr(t, fo - 0.1, 0.3, E.back) }); }
      else { const s = 0.72; at2(540, 330, () => text("FOREIGN BUYER PAYS", 0, 0, 50, C.cream, { sh: "#07303F" })); at2(540, 400, () => text(count(t, up + 0.1, 0.8, 0, 96000), 0, 60, 152, C.coralL, { sh: "#6B1634" }), { s: 1 + 0.12 * hit(t, all, 0.5) }); }
    } else { at2(540, 360, () => text("PERMANENT RESIDENTS", 0, 0, 74, C.cream, { sh: "#07303F" }), { s: pr(t, pra - 0.05, 0.3, E.back) }); at2(540, 450, () => text("DON\u2019T PAY THE 8%", 0, 22, 92, C.mint, { sh: "#0B5A4C" }), { s: pr(t, at("vo08", 13) + 0.1, 0.35, E.back) }); }
  }

  // ---------- D: the calendar on the wall ----------
  function page(top, num, col, sub) { rect(0, 0, 640, 640, C.cream, 26); clip(() => box(0, 0, 640, 640, 26), () => poly([[640, 0], [640, 640], [470, 640]], "#FBE7CB")); text(top, 320, 132, 92, C.ink); line([[60, 172], [580, 172]], "#E3CDB4", 8); text(num, 320, 456, 300, col); text(sub, 320, 566, 44, "#7A5A86"); }
  function D(t) {
    const tear = at("vo08", 5) - 0.05, jan = at("vo08", 10);
    g.fillStyle = C.coral; g.fillRect(-20, -20, W + 40, H + 40); halo(540, 740, [860, 670, 500], ["#FF6B66", "#FF7A73", "#FF8C83"]);
    ell(540, 1112, 520, 40, "#E4475A"); rect(-20, 1112, W + 40, 900, "#E4475A"); for (let i = 0; i < 9; i++) ell(rnd(i + 3) * W, 1340 + rnd(i * 5) * 460, 40 + rnd(i) * 60, 14, "#D93A55");
    text("Charged on the price or market value,", 540, 1288, 34, C.cream); text("whichever is higher. Legal fees are extra.", 540, 1330, 34, C.cream);
    at2(220, 330, () => {
      rect(14, 26, 640, 720, "rgba(120,20,50,.35)", 30); rect(0, 0, 640, 720, "#5A1E52", 30); rect(0, 0, 640, 110, "#7A2E6B", 30);
      g.translate(0, 66); page("JAN 2026", "8%", C.coral, "FLAT RATE, FOREIGNERS");
      const c = pr(t, jan, 0.5, E.io); if (c > 0) { g.beginPath(); g.ellipse(320, 100, 262, 74, -0.03, -2.4, -2.4 + TAU * 1.04 * c); g.lineWidth = 13; g.lineCap = "round"; g.strokeStyle = "#19B7B0"; g.stroke(); }
      const u = pr(t, tear, 0.75, E.in); if (u < 1) at2(-260 * u, 1500 * u - 90 * Math.sin(u * Math.PI), () => page("2025", "4%", "#8E6BB5", "FLAT RATE, FOREIGNERS"), { r: 0.55 * u });
      g.translate(0, -66); [130, 320, 510].forEach((x) => { rect(x - 13, -34, 26, 92, "#FFD45E", 13); rect(x + 3, -34, 10, 92, C.yelS, 5); });
    });
    const sh = hit(t, tear, 2.4); bird("goose", 124, 1126, { t, s: 1.12, look: [0.9, -0.8], shock: clamp(sh * 1.6), open: clamp(sh * 1.3), air: Math.sin(clamp((t - tear - 0.2) / 0.35) * Math.PI) * 50, w: 1.9 - sh });
    suitcase(966, 1122, 1.15);
  }

  // ---------- the cut list ----------
  const Z = { a: [at("vo02", 0) - 0.25, 0.8], b: [at("vo04", 0) - 0.4, 0.7], c: [at("vo05", 0) - 0.32, 0.45], d: [at("vo08", 0) - 0.35, 0.6], e: [at("vo08", 12) - 0.5, 0.6], f: [at("vo09", 0) - 0.3, 0.45] };
  const inside = (t, [a, d]) => t >= a && t < a + d, prog = (t, [a, d], e = E.io) => pr(t, a, d, e);
  function scene(t) {
    const pan = (up, dn, k) => { g.save(); g.translate(0, -H * k); up(); g.restore(); g.save(); g.translate(0, H * (1 - k)); box(0, 0, W, H); g.clip(); dn(); g.restore(); };
    if (t < Z.a[0]) return S1(t);
    if (inside(t, Z.a)) { const k = prog(t, Z.a); return nest(() => A(t), () => S1(t), { x: PAPER.x, y: PAPER.y + 76, w: 62 }, 1 - k, 1 - pr(k, 0.72, 0.28)); }
    if (t < Z.b[0]) return A(t);
    if (t < Z.c[0]) return nest(() => B(t), () => A(Math.min(t, Z.b[0] + Z.b[1])), PIC, 1 - prog(t, Z.b), 1, 8);
    if (inside(t, Z.c)) return pan(() => nest(() => B(t), () => A(Z.b[0] + Z.b[1]), PIC, 0, 1, 8), () => C_(t), prog(t, Z.c));
    if (t < Z.d[0]) return C_(t);
    if (inside(t, Z.d)) { const k = prog(t, Z.d); return nest(() => C_(t), () => D(t), CAL, k, pr(k, 0, 0.3)); }
    if (t < Z.e[0]) return D(t);
    if (inside(t, Z.e)) return nest(() => C_(t), () => D(t), CAL, 1 - prog(t, Z.e), 1);
    if (t < Z.f[0]) return C_(t);
    if (inside(t, Z.f)) { g.save(); const k = prog(t, Z.f); g.save(); g.translate(0, H * k); C_(t); g.restore(); g.save(); g.translate(0, -H * (1 - k)); box(0, 0, W, H); g.clip(); S1(t, true); g.restore(); g.restore(); return; }
    return S1(t, true);
  }
  // motion blur only while the camera travels between worlds: 16 sub-frames over a 180-degree shutter
  const buf = document.createElement("canvas"); buf.width = W; buf.height = H; const bg = buf.getContext("2d");
  function draw(t) {
    const fast = Object.values(Z).some((z) => inside(t, z)), n = fast ? 16 : 1;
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
