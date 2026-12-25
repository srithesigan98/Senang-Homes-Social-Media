// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best.
// A paintbrush: painting the prison wall -> 1984 -> 2,000 litres -> set free -> comes back -> round the planet -> the night it falls -> a mall -> down through the jail to the old jungle -> one plot with every layer -> back to the wall, loops.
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
  // ---------- cues ----------
  const GY = 1040, WH = 470, WL = 3700, TG = 2480, F = Q.film, w = (v, i) => at(v, i);
  const BACK = w("vo02", 0) - 0.42, WAKE = w("vo02", 3), PICK = w("vo02", 7), DAB = w("vo02", 10), TINS = w("vo03", 0) - 0.02, GO = w("vo04", 0) - 0.72, FREE = w("vo04", 4), BUT = w("vo04", 5), UNF = w("vo04", 9), CAME = w("vo05", 2), HOME = w("vo05", 3);
  const GUI = w("vo06", 0), LONG = w("vo06", 4), WORLD = w("vo06", 8), NIGHT = w("vo07", 0), DOWN = w("vo07", 6), WIDE = w("vo07", 7), TODAY = w("vo08", 0), ONLY = w("vo08", 4), BIT = w("vo08", 9), JAIL = w("vo09", 0), CEM = w("vo09", 5), DEEP = w("vo09", 6), JUN = w("vo09", 9), BUY = w("vo10", 0), HOM = w("vo10", 5), ASK = w("vo10", 6), WHAT = w("vo10", 7);
  const Z = { rew: [BACK, 0.45], run: [GO, 0.7], out: [GUI - 0.55, 0.6], night: [NIGHT - 0.45, 0.6], day: [TODAY - 0.62, 0.5], sink: [JAIL - 0.2, 0.62], sink2: [CEM - 0.36, 0.6], cake: [BUY - 0.5, 0.55], home: [w("vo11", 0) - 0.5, 0.55] };
  const G = { d: "#127A56", m: "#1FA06A", l: "#46C97F", ll: "#9BE77B", org: "#FF9F3A", orgS: "#E87511" };

  // ---------- the tiger ----------
  function tigerHead(x, y, o = {}) { // r = 100
    const b = { look: [0.5, 0], shock: 0, lid: 0, blink: blink(o.t || 0, 1.7), ...o };
    at2(x, y, () => {
      [-1, 1].forEach((q) => { circ(q * 66, -66, 34, C.ink); circ(q * 66, -66, 28, G.org); circ(q * 64, -60, 16, "#FFE3C2"); });
      ell(0, 0, 104, 92, G.orgS); ell(-4, -4, 100, 88, G.org); [-1, 1].forEach((q) => { ell(q * 34, 40, 46, 34, "#FFFDF6"); ell(q * 36, -46, 24, 14, "#FFE3C2"); [[-6, 0], [22, 6]].forEach(([dy, k]) => poly([[q * 102, dy - 9], [q * 102, dy + 9], [q * (62 + k), dy + 3]], C.ink)); }); ell(0, 60, 34, 22, "#FFFDF6");
      poly([[-9, -92], [9, -92], [0, -44]], C.ink); [-1, 1].forEach((q) => poly([[q * 22, -89], [q * 38, -82], [q * 17, -52]], C.ink));
      [-1, 1].forEach((q) => { eye(q * 37, -12, 21, b, G.org); if (o.sad) line([[q * 20, -46 - 6 * o.sad], [q * 54, -40 + 7 * o.sad]], C.ink, 7); });
      poly([[-17, 18], [17, 18], [0, 36]], "#D93A55"); g.beginPath(); if (o.sad) { g.moveTo(-22, 66); g.quadraticCurveTo(0, 48, 22, 66); } else { g.moveTo(0, 36); g.lineTo(0, 46); g.moveTo(-26, 46); g.quadraticCurveTo(-12, 62, 0, 46); g.quadraticCurveTo(12, 62, 26, 46); } g.lineWidth = 6; g.lineCap = "round"; g.strokeStyle = C.ink; g.stroke(); if (o.open) ell(0, 62, 17, 16 * o.open, "#8E2340");
    }, { s: o.s || 1, r: o.r || 0 });
  }
  function chalkTiger(x, y, s) { at2(x, y, () => { g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 6; g.lineCap = "round"; g.setLineDash([16, 13]); const o = (f) => { g.beginPath(); f(); g.stroke(); }; o(() => g.ellipse(0, 0, 100, 88, 0, 0, TAU)); [-1, 1].forEach((q) => { o(() => g.arc(q * 66, -66, 28, 0, TAU)); o(() => g.arc(q * 37, -12, 20, 0, TAU)); }); o(() => { g.moveTo(-17, 18); g.lineTo(17, 18); g.lineTo(0, 36); g.closePath(); }); o(() => { g.moveTo(0, 46); g.quadraticCurveTo(12, 62, 26, 46); }); g.setLineDash([]); }, { s }); }
  function tiger(x, y, o = {}) { // whole animal, facing right
    const t = o.t || 0, run = o.run || 0; at2(x, y, () => {
      const tw = Math.sin(t * 5) * 14; g.beginPath(); g.moveTo(-84, -84); g.bezierCurveTo(-150, -84, -140, -160 + tw, -176, -168 + tw); g.lineWidth = 20; g.lineCap = "round"; g.strokeStyle = G.org; g.stroke(); circ(-176, -168 + tw, 11, C.ink); circ(-143, -126 + tw * 0.7, 11, C.ink);
      [[-66, 0], [-34, 2.2], [44, 3.4], [74, 1.1]].forEach(([lx, p], i) => { const k = Math.sin(t * 16 + p) * 34 * run; line([[lx, -56], [lx + k, -12 - Math.max(0, Math.cos(t * 16 + p)) * 16 * run]], i % 2 ? G.org : G.orgS, 27); ell(lx + k + 5, -9 - Math.max(0, Math.cos(t * 16 + p)) * 16 * run, 18, 11, "#FFFDF6"); });
      clip(() => box(-100, -132, 200, 92, 46), () => { rect(-100, -132, 200, 92, G.org); rect(-100, -62, 200, 24, "#FFE3C2"); [-72, -40, -8, 24].forEach((q) => poly([[q - 9, -134], [q + 9, -134], [q - 3, -78]], C.ink)); });
      tigerHead(98, -128, { ...o, x: 0, s: 0.52, r: 0 });
    }, { sx: (o.s || 1) * (o.f || 1), sy: o.s || 1, r: o.r || 0 });
  }

  // ---------- the brush: hair up, legs at the thin end ----------
  const PAINT = [G.l, C.yel, C.coral, "#35B7E8", C.mint];
  function brush(x, y, o = {}) {
    const t = o.t || 0, run = o.run || 0, hair = o.hair || G.l; if (!o.air && !o.pot) ell(x, y + 3, 46 * (o.s || 1), 8 * (o.s || 1), "rgba(20,10,60,.3)");
    at2(x, y - (o.air || 0), () => {
      if (o.chain) { const k = o.drag || 0; line([[-8, -8], [-52 - k * 0.3, -6], [-82 - k, -14]], "#8E93B8", 6); circ(-104 - k, -22, 25, C.ink); circ(-110 - k, -30, 8, "#6A64A8"); }
      if (!o.pot) [-1, 1].forEach((q) => { const k = Math.sin(t * 17 + (q > 0 ? Math.PI : 0)) * 17 * run; line([[q * 9, -34], [q * 9 + k, -4]], C.ink, 7); line([[q * 9 + k, -4], [q * 9 + k + 12, -4]], C.ink, 7); });
      if (o.bundle) { line([[-30, -48], [-64, -146]], "#7A3B12", 7); circ(-70, -148, 27, C.coral); poly([[-70, -178], [-88, -190], [-60, -192]], C.coralS); [[-78, -150], [-62, -140], [-70, -160]].forEach(([a, b]) => circ(a, b, 4, C.cream)); }
      const body = () => { g.beginPath(); g.moveTo(-15, -26); g.bezierCurveTo(-22, -52, -46, -64, -46, -112); g.lineTo(46, -112); g.bezierCurveTo(46, -64, 22, -52, 15, -26); g.quadraticCurveTo(0, -18, -15, -26); g.closePath(); }; body(); fill(C.yel); clip(body, () => rect(16, -120, 40, 110, C.yelS)); circ(0, -37, 5, "#B86A14");
      const sw = (o.sway || 0) * 16; g.beginPath(); g.moveTo(-44, -132); g.bezierCurveTo(-52, -160, -46 + sw, -184, -38 + sw, -208); for (let i = 0; i < 6; i++) { g.lineTo(-31 + i * 13 + sw, -196 - (i % 2) * 6); g.lineTo(-25 + i * 13 + sw, -212 + (i % 3) * 4); } g.bezierCurveTo(48 + sw, -184, 52, -160, 44, -132); g.closePath(); fill("#F6D9A8"); clip(() => { g.beginPath(); g.rect(-80, -260, 160, 82); }, () => { g.beginPath(); g.moveTo(-46 + sw * 0.6, -176); g.lineTo(-38 + sw, -210); for (let i = 0; i < 6; i++) { g.lineTo(-31 + i * 13 + sw, -197 - (i % 2) * 6); g.lineTo(-25 + i * 13 + sw, -214 + (i % 3) * 4); } g.lineTo(47 + sw * 0.6, -176); g.closePath(); fill(hair); });
      rect(-49, -136, 98, 30, "#C5C9E6", 5); rect(-49, -136, 98, 9, "#EDEFFB", 5); rect(-49, -114, 98, 4, "#8E93B8");
      const b = { look: [0.7, 0], shock: 0, lid: 0, blink: blink(t, 0.6), ...o }; [-1, 1].forEach((q) => { eye(q * 17, -86, 14, b, C.yelS); ell(q * 30, -66, 7, 4.5, "rgba(255,90,110,.45)"); if (o.sad) line([[q * 9, -107], [q * 26, -103 + 3 * o.sad]], C.ink, 4.5); });
      if (o.open) ell(0, -60, 8, 8 * o.open, C.ink); else { g.beginPath(); const m = o.sad ? -1 : 1; g.moveTo(-9, -61 - (m < 0 ? -5 : 0)); g.quadraticCurveTo(0, -61 + 9 * m, 9, -61 - (m < 0 ? -5 : 0)); g.lineWidth = 4.5; g.lineCap = "round"; g.strokeStyle = C.ink; g.stroke(); }
      if (o.arm !== undefined) line([[37, -72], [62, -72 + o.arm * 30]], C.yelS, 9);
    }, { sx: (o.s || 1) * (o.f || 1), sy: (o.s || 1) * (1 - (o.sq || 0)), r: o.rot || 0 });
  }
  const pot = (x, y, s, c) => at2(x, y, () => { ell(0, 2, 50, 9, "rgba(20,10,60,.3)"); rect(-44, -72, 88, 72, "#C5C9E6", 9); rect(16, -72, 28, 72, "#9A9FC6", 9); rect(-44, -50, 88, 28, c); ell(0, -72, 46, 11, "#8E93B8"); ell(0, -72, 39, 8, c); poly([[-30, -70], [-10, -70], [-14, -40], [-24, -36]], c); }, { s });

  // ---------- the painted rainforest, drawn only between x0 and x1; y 0 = foot of the wall ----------
  const leaf = (x, y, L, r, c, d) => at2(x, y, () => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-L * 0.3, -L * 0.35, -L * 0.24, -L * 0.8, 0, -L); g.bezierCurveTo(L * 0.24, -L * 0.8, L * 0.3, -L * 0.35, 0, 0); fill(c); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L * 0.3, -L * 0.35, L * 0.24, -L * 0.8, 0, -L); g.closePath(); fill(d); line([[0, 0], [0, -L * 0.9]], "rgba(255,255,255,.35)", 3); }, { r });
  const flower = (x, y, s, c) => at2(x, y, () => { for (let i = 0; i < 5; i++) ell(Math.cos((i / 5) * TAU) * 13, Math.sin((i / 5) * TAU) * 13, 12, 9, c, (i / 5) * TAU); circ(0, 0, 7, C.yel); }, { s });
  const FALLS = (k) => 560 + 1120 * k;
  function jungle(x0, x1, t, o = {}) {
    const each = (S, m, f) => { for (let i = Math.floor((x0 - m) / S); i <= Math.ceil((x1 + m) / S); i++) f(i, i * S); };
    rect(x0, -WH, x1 - x0, WH, "#7FE3E0"); rect(x0, -WH + 90, x1 - x0, WH, "#A6EEDB"); rect(x0, -WH + 170, x1 - x0, WH, "#D3F6CB"); each(1120, 200, (i, x) => { circ(x + 380, -358, 74, "rgba(255,246,200,.6)"); circ(x + 380, -358, 54, C.yel); circ(x + 368, -368, 36, C.yelL); });
    each(290, 300, (i, x) => { ell(x + rnd(i) * 90, -150, 190, 150 + rnd(i * 3) * 70, i % 2 ? "#5CCBB5" : "#74D7BF"); }); each(120, 120, (i, x) => cloudlet(x * 3.1 + 60, -410 + rnd(i) * 50, 0.4));
    each(92, 120, (i, x) => circ(x + rnd(i * 5) * 40, -186 - rnd(i * 7) * 50, 66 + rnd(i) * 22, i % 3 ? "#2C9E86" : "#23907B"));
    each(1120, 200, (i) => { const x = FALLS(i); rect(x - 52, -300, 104, 260, "#D9F7FF", 20); for (let q = 0; q < 5; q++) { const f = mod(t * 0.9 + q * 0.23, 1); rect(x - 42 + q * 19, -300 + f * 200, 8, 60, "#7FD8FF", 4); } ell(x, -48, 92, 26, "#FFFFFF"); poly([[x - 90, -304], [x + 90, -304], [x + 58, -276], [x - 58, -276]], "#23907B"); });
    each(270, 120, (i, x) => { const X = x + 70 + rnd(i * 9) * 70; if (Math.abs(mod(X - 560 + 560, 1120) - 560) < 110) return; rect(X - 13, -330, 26, 320, "#8A4F24", 8); rect(X + 2, -330, 11, 320, "#6B3A18", 8); [[-58, -338, 62], [10, -366, 74], [62, -334, 56]].forEach(([a, b, r], k) => { circ(X + a, b, r, k === 1 ? G.m : G.d); circ(X + a - 12, b - 14, r * 0.62, k === 1 ? G.l : G.m); }); g.beginPath(); g.moveTo(X + 30, -320); g.quadraticCurveTo(X + 60, -200 + Math.sin(t * 1.6 + i) * 8, X + 96, -318); g.lineWidth = 6; g.strokeStyle = G.d; g.stroke(); });
    each(104, 120, (i, x) => { const r = 58 + rnd(i * 11) * 24; circ(x + rnd(i * 2) * 40, -84 - rnd(i * 13) * 26, r, i % 2 ? G.d : "#178A5C"); circ(x + rnd(i * 2) * 40 - 12, -98 - rnd(i * 13) * 26, r * 0.62, G.m); });
    if (!o.noTiger && x0 < TG + 150 && x1 > TG - 150) tigerHead(TG, -178, { t, s: 1.12, look: o.look || [0.8, 0.1], sad: o.sad || 0, open: o.open || 0, shock: o.shock || 0 });
    if (!o.noBird) { const hx = 2905; if (x0 < hx + 120 && x1 > hx - 120) bird("hornbill", hx, -150, { t, s: 0.95, f: -1, look: [0.8, 0.2], legs: false }); const kx = 2670; if (x0 < kx + 120 && x1 > kx - 120) bird("king", kx, -262, { t, s: 0.8, look: [0.9, 0.2], legs: false }); }
    rect(x0, -34, x1 - x0, 36, "#35B7E8"); each(150, 80, (i, x) => { const X = x + Math.sin(t * 1.3 + i) * 14; line([[X, -18], [X + 46, -18]], "#A6EEFF", 6); });
    each(118, 160, (i, x) => { const X = x + rnd(i * 17) * 50, s = Math.sin(t * 1.5 + i) * 0.04, L = 118 + rnd(i * 19) * 56, near = Math.abs(X - TG) < 90 ? 0.62 : 1; leaf(X, 4, L * near, -0.75 + s, G.m, G.d); leaf(X, 4, L * near * 0.95, 0.72 + s, G.l, G.m); leaf(X, 4, L * near * 1.12, -0.02 + s, i % 2 ? G.ll : G.l, i % 2 ? G.l : G.m); if (i % 2) flower(X + 44, -30 - rnd(i) * 34, 0.95, i % 4 === 1 ? C.coral : "#FF8FC7"); });
  }
  const cloudlet = (x, y, s) => { if (rnd(Math.round(x)) > 0.6) cloud(x, y, s, "rgba(255,255,255,.75)"); };

  // ---------- the wall ----------
  function concrete(x0, x1) { rect(x0, -WH, x1 - x0, WH, "#B4B0CF"); g.fillStyle = "rgba(60,50,110,.13)"; for (let r = 0; r < 10; r++) { g.fillRect(x0, -WH + r * 47, x1 - x0, 4); for (let x = Math.floor(x0 / 94) * 94 + (r % 2) * 47; x < x1; x += 94) g.fillRect(x, -WH + r * 47, 4, 47); } for (let i = Math.floor(x0 / 210); i * 210 < x1; i++) { ell(i * 210 + rnd(i) * 120, -120 - rnd(i * 3) * 250, 56, 30, "rgba(255,255,255,.13)"); rect(i * 210 + rnd(i * 7) * 160, -WH, 16, 60 + rnd(i * 5) * 120, "rgba(60,50,110,.12)", 8); } }
  const strips = (px) => { g.beginPath(); for (let i = 0; i < 10; i++) { const e = px + (rnd(i * 3 + 1) - 0.5) * 84; if (e > 6) g.roundRect(-60, -WH + i * 47 - 1, e + 60, 49, [0, 24, 24, 0]); } };
  function wallStrip(x0, x1, px, t, o = {}) {
    concrete(x0, x1); chalkTiger(TG, -178, 1.12);
    if (px > 0) clip(() => (px > x1 + 90 ? (g.beginPath(), g.rect(x0, -WH, x1 - x0, WH)) : strips(px)), () => { jungle(x0, Math.min(x1, px + 60), t, o); g.fillStyle = "rgba(20,30,90,.07)"; for (let r = 1; r < 10; r++) g.fillRect(x0, -WH + r * 47, x1 - x0, 3); });
    rect(x0, -WH - 22, x1 - x0, 26, "#8782AE"); rect(x0, -WH - 22, x1 - x0, 8, "#A9A5CB");
  }
  function wire(x0, x1) { for (let x = Math.floor(x0 / 190) * 190; x < x1; x += 190) { line([[x, -WH - 20], [x, -WH - 66], [x + 20, -WH - 84]], "#5B5590", 7); } line([[x0, -WH - 60], [x1, -WH - 60]], "#5B5590", 3); g.strokeStyle = "#6F69A3"; g.lineWidth = 3; for (let x = Math.floor(x0 / 34) * 34; x < x1; x += 34) { g.beginPath(); g.ellipse(x, -WH - 54, 25, 20, 0, 0, TAU); g.stroke(); } }
  function gate(x, y, s, year, sq = 0) { at2(x, y, () => { // simplified Victorian gatehouse
    ell(0, 4, 200, 14, "rgba(20,10,60,.25)"); rect(-176, -330, 352, 332, "#FFF1D6", 6); rect(120, -330, 56, 332, "#EFD3AE", 6); poly([[-120, -330], [120, -330], [96, -398], [0, -440], [-96, -398]], "#FFF1D6"); poly([[0, -440], [96, -398], [120, -330], [60, -330]], "#EFD3AE"); rect(-190, -346, 380, 24, "#D8B98E", 5); rect(-190, -346, 380, 9, "#FFFDF4", 5); if (year) { rect(-62, -396, 124, 46, "#D8B98E", 8); text(year, 0, -358, 42, C.navyS); } else circ(0, -372, 22, "#D8B98E");
    [-148, 116].forEach((q) => { rect(q, -322, 32, 324, "#EFD3AE", 4); rect(q, -322, 11, 324, "#FFFDF4", 4); }); [-92, 92].forEach((q) => { rect(q - 15, -276, 30, 54, C.navyS, 15); rect(q - 1.5, -276, 3, 54, "#8E93B8"); });
    const ar = () => { g.beginPath(); g.moveTo(-78, 2); g.lineTo(-78, -140); g.arc(0, -140, 78, Math.PI, 0); g.lineTo(78, 2); g.closePath(); }; at2(0, 0, () => { ar(); fill("#D8B98E"); }, { sx: 1.17, sy: 1.08 }); ar(); fill("#7A3B12"); clip(ar, () => { for (let q = -78; q < 78; q += 26) rect(q, -230, 4, 232, "#5A2A0C"); rect(-80, -146, 160, 9, "#5A2A0C"); rect(-3, -230, 6, 232, "#3E1C08"); [-14, 14].forEach((q) => circ(q, -72, 6, C.yel)); }); }, { sx: s * (1 + sq * 0.5), sy: s * (1 - sq) }); }
  const capHat = (x, y, s, f) => at2(x, y, () => { rect(-34, -12, 66, 12, C.navyS, 5); poly([[-30, -10], [30, -10], [38, -36], [-36, -36]], C.navy); rect(18, -12, 34, 8, C.ink, 4); circ(0, -22, 6, C.yel); }, { sx: s * f, sy: s });
  function dayBack(cx, t) { g.fillStyle = "#FFB86B"; g.fillRect(-20, -20, W + 40, H + 40); halo(540, 780, [1200, 940, 720, 520], ["#FFC37A", "#FFCF8C", "#FFDBA1", "#FFE7BB"]); [[120, 420, 0.6, 7], [820, 330, 0.5, -6], [470, 560, 0.4, 5]].forEach(([x, y, s, v]) => cloud(x + v * (t % 38), y, s, "rgba(255,255,255,.8)"));
    for (let i = Math.floor((cx * 0.3 - 700) / 120); i < (cx * 0.3 + 700) / 120; i++) { const x = 540 + i * 120 - cx * 0.3, h = 500 + rnd(i * 3) * 90; rect(x, GY - h, 92, h, i % 2 ? "#F29A6B" : "#F5A878", 8); for (let q = 0; q < 2; q++) rect(x + 18 + q * 32, GY - h + 24, 20, 22, "#FFE7BB", 3); } }
  function street(cx, cs, px, t) { // pavement and a river of spilled paint
    const X = (wx) => 540 + (wx - cx) * cs; rect(-20, GY - 4, W + 40, 1000, "#6D679E"); rect(-20, GY - 4, W + 40, 74, "#A39ECB"); rect(-20, GY - 4, W + 40, 10, "#C6C2E3"); rect(-20, GY + 62, W + 40, 16, "#57518A"); for (let i = Math.floor((cx - 700) / 160); i < (cx + 700) / 160; i++) rect(X(i * 160), GY + 6, 4, 56, "rgba(60,50,110,.25)");
    for (const y of [1330, 1600, 1870]) for (let x = mod(-cx * cs, 300) - 300; x < W; x += 300) rect(x, y, 170, 14, "#8780B8", 7);
    const e = X(px); if (e > -80) [[C.coral, 1290, 0], [C.yel, 1400, 1], [C.mint, 1520, 2], ["#35B7E8", 1650, 3], ["#2B6BD2", 1790, 4]].forEach(([c, y, i]) => { g.beginPath(); const end = e - 60 - i * 34 + Math.sin(i * 2.1) * 60; g.moveTo(-30, y + 160); g.lineTo(-30, y); for (let x = -30; x < end; x += 30) g.lineTo(x, y + Math.sin((x + cx * cs) * 0.009 + i * 1.7 + t * (1.2 + i * 0.13)) * 20); const ye = y + Math.sin((end + cx * cs) * 0.009 + i * 1.7) * 20; g.bezierCurveTo(end + 90, ye, end + 110, y + 150, end, y + 160); g.lineTo(-30, y + 160); g.closePath(); fill(c); g.save(); g.clip(); for (let x = -30 + mod(-cx * cs, 230); x < end; x += 230) line([[x, y + 40], [x + 70, y + 36]], "rgba(255,255,255,.4)", 10); g.restore(); });
    for (let i = Math.floor((cx - 760) / 430); i < (cx + 760) / 430; i++) { const x = X(i * 430 + 90), y = 1360 + rnd(i * 5) * 330; if (x > e + 40) at2(x, y, () => { ell(0, 4, 90, 14, "rgba(20,10,60,.25)"); rect(-70, -22, 140, 24, "#57518A", 12); }, {}); }
  }

  // ---------- one wall, many years ----------
  const pxAt = (t) => { if (t < BACK) return 2950 + 240 * t; const p0 = 2950 + 240 * BACK; return keys(t, [[0, p0], [BACK, -60, 0.4], [DAB, 210, 0.22], [TINS + 0.4, 300, 0.8], [GO, TG, 0.66], [CAME + 0.24, TG + 230, 0.42], [HOME + 0.42, WL, 1.5]]); };
  const camAt = (t) => { if (t < BACK) return [1, pxAt(t) - 180]; return [keys(t, [[0, 1]]), keys(t, [[0, pxAt(BACK) - 180], [BACK, 150, 0.45], [GO, TG + 130, 0.7], [HOME + 0.42, TG + 1100, 1.5]])]; };
  function wall(t) {
    const px = pxAt(t), [cs, cx] = camAt(t), X = (x) => 540 + (x - cx) * cs, x0 = cx - 560 / cs, x1 = cx + 560 / cs, hook = t < BACK, out = hook ? pr(t, w("vo01", 5) - 0.05, 0.75, E.in) : 0;
    dayBack(cx, t);
    const bx = hook ? px + 14 : t < FREE + 0.45 ? px + 150 : 0, hold = t > GO + 0.6 && t < CAME + 0.3;
    g.save(); g.translate(540, GY); g.scale(cs, cs); g.translate(-cx, 0); wire(Math.max(x0, 0), x1);
    if (!hook) { at2(610, -WH - 18, () => { bird("goose", 0, 0, { t, s: 0.72, f: -1, look: t > PICK ? [0.9, 0.9] : [0.2, 0.2], lid: t < WAKE + 0.4 ? 0.9 : 0, shock: 0.6 * hit(t, DAB, 0.8) }); capHat(-20, -150, 0.72, -1); }); }
    const tgl = hold ? (t < BUT ? [0.8, 0.1] : [0.9, 0.1]) : [0.8, 0.1]; wallStrip(Math.max(x0, -20), Math.min(x1, WL), px, t, { noBird: hook ? out > 0 : true, look: hook ? [0.9, -0.1] : tgl, sad: t > BUT && t < CAME + 0.55 ? pr(t, BUT, 0.25) : 0, open: t > HOME && t < HOME + 1.2 ? 0.8 : 0 });
    if (x0 < 60) gate(-226, 4, 1, "1895"); g.restore();
    street(cx, cs, px, t);
    // the hornbill and the kingfisher leave the wall
    if (hook && out > 0) { const u = out; bird("hornbill", X(2905) - 130 * u, GY - 150 - 60 * Math.sin(u * Math.PI) - 90 * u, { t, s: 0.95 + 0.75 * u, f: -1, look: [0.9, 0], legs: false, w: -0.4 + Math.sin(t * 26) * 0.9, open: 0.6, air: 1 }); bird("king", X(2670) - 260 * u, GY - 262 - 40 * u, { t, s: 0.8 + 0.5 * u, f: -1, look: [0.9, 0], legs: false, w: -0.4 + Math.sin(t * 31) * 0.9, air: 1 }); for (let i = 0; i < 12; i++) { const a = rnd(i) * TAU, r = u * (150 + rnd(i * 3) * 170); leaf(X(2905) + Math.cos(a) * r, GY - 230 + Math.sin(a) * r * 0.8, 46, a + t * 4, i % 2 ? G.l : G.ll, G.m); } }
    if (hook) { const hop = Math.abs(Math.sin(t * 5.2)); brush(X(px) + 22, GY + 12, { t, s: 1.25, air: 20 + 250 * hop, rot: -0.35 + 0.35 * Math.sin(t * 10.4), sway: -1.2, run: 0.8, look: [0.8, -0.2], hair: PAINT[Math.floor(mod(t * 2.6, 5))], open: 0.5 }); for (let i = 0; i < 9; i++) { const q = mod(t * 1.7 + rnd(i), 1); circ(X(px) - 10 + (rnd(i * 3) - 0.2) * 120 * q, GY - 60 - 250 * hop + 260 * q * q - rnd(i * 5) * 80, 9 * (1 - q) + 3, PAINT[i % 5]); } return; }
    // 1984: it wakes up in a pot
    if (t < GO + 0.72) {
      const j = pr(t, PICK, DAB - PICK, E.lin), up = pr(t, WAKE, 0.3, E.back), tins = t > TINS + 0.95, onx = lerp(400, 210, j), top = pr(t, TINS + 0.9, 0.3, E.out);
      if (t < TINS + 0.95) { if (j <= 0) { brush(X(400), GY + 24 - 26 * up, { t, s: 1.15, pot: 1, hair: "#F6D9A8", lid: 1 - up, look: [-0.8, -0.3], shock: 0.5 * hit(t, WAKE, 0.6) }); } pot(X(400), GY + 34, 1.35, G.l); if (j > 0) brush(X(onx) + 138 * Math.sin(j * TAU), GY + 16, { t, s: 1.15, air: 380 * j * (1 - j) + (t > DAB ? 0 : 60 * (1 - j)) + 138 * (1 - Math.cos(j * TAU)), rot: -j * TAU * (t < DAB ? 1 : 0) + (t > DAB ? -0.5 * hit(t, DAB, 0.5) : 0), look: t > DAB ? [0.6, -0.5] : [0, 0], chain: 1, hair: G.l, f: 1, open: 0.7 * hit(t, DAB, 0.8) }); }
      if (t < WAKE + 0.2) [0, 1, 2].forEach((i) => { const q = mod(t * 0.55 + i / 3, 1); at2(X(460) + q * 40, GY - 210 - q * 110, () => text("z", 0, 0, 34 + q * 26, C.cream, { sh: C.ink }), { a: Math.sin(q * Math.PI) * (1 - pr(t, WAKE, 0.2)) }); });
      // 100 tins of 20 litres = 2,000 litres: 20 across, 5 high
      if (t > TINS - 0.1) for (let r = 0; r < 5; r++) for (let c = 0; c < 20; c++) { const a = TINS - 0.06 + r * 0.17 + rnd(r * 20 + c) * 0.17, q = pr(t, a, 0.24, E.in); if (q <= 0) continue; const x = X(150 - 513 + c * 54), y = GY + 22 - r * 54 - 720 * (1 - q), k = PAINT[(c * 2 + r * 3) % 5]; if (x < -60 || x > W + 60) continue; rect(x - 25, y - 50, 50, 50, "#D5D8F0", 5); rect(x + 9, y - 50, 16, 50, "#A9AED2", 5); rect(x - 25, y - 38, 50, 24, k); ell(x, y - 50, 25, 5, "#F2F3FC"); }
      if (tins) brush(X(lerp(210, 300, top)), GY + 16 - 270 * top, { t, s: 1.15, air: 60 * Math.sin(top * Math.PI) + 26 * Math.abs(Math.sin(t * 9)) * top, look: [0.7, 0.3], chain: 1, hair: G.l, arm: Math.sin(t * 14), open: 0.6 });
      return;
    }
    if (t < CAME) { // free, but
      const walk = pr(t, FREE + 0.45, BUT + 0.35 - FREE - 0.45, E.lin), x = lerp(TG + 175, TG + 440, walk), look = t > BUT + 0.4; [[-300, 0.72, 1], [-420, 0.66, 2]].forEach(([d, s, i]) => brush(X(TG + d), GY + 20, { t: t + i, s, look: [0.9, 0], chain: 1, hair: PAINT[i], arm: t > FREE ? Math.sin(t * 13 + i) - 0.4 : 0.8, rot: t < FREE ? 0.12 * Math.sin(t * 8 + i) : 0 }));
      const off = t - FREE; brush(X(x), GY + 18, { t, s: 1.2, run: walk > 0 && walk < 1 ? 1 : 0, f: look ? -1 : 1, look: look ? [0.9, -0.3] : [0.8, 0], chain: off < 0 ? 1 : 0, bundle: off > 0.35, hair: G.l, air: off > 0 && off < 0.42 ? 130 * Math.sin((off / 0.42) * Math.PI) : 0, open: off > 0 && off < 0.8 ? 0.8 : 0, sad: look ? 1 : 0, sq: 0.12 * hit(t, FREE + 0.42, 0.3) });
      if (off > 0 && off < 1.1) { at2(X(TG + 175) - 125 - off * 190, GY - 4 - 260 * off + 470 * off * off, () => { circ(0, 0, 30, C.ink); circ(-8, -9, 9, "#6A64A8"); line([[26, -10], [52, -20], [70, -8]], "#8E93B8", 7); }, { r: -off * 7 }); confetti(t, FREE, X(TG + 175), GY - 200, 26, { vx: 300, vy: 520, gy: 1200, seed: 4 }); }
      return;
    }
    const rb = pr(t, CAME - 0.02, 0.28, E.io), pn = t > CAME + 0.26, x = pn ? px + 24 : lerp(TG + 440, TG + 40, rb), hop = pn ? Math.abs(Math.sin((t - CAME) * 9)) : 0; brush(X(x), GY + 18, { t, s: 1.2, run: 1, f: pn ? 1 : -1, look: [0.8, -0.2], bundle: !pn, air: 230 * hop, rot: pn ? -0.35 + 0.35 * Math.sin(t * 14) : 0.12, hair: PAINT[Math.floor(mod(t * 4, 5))], open: 0.6, sway: pn ? -1 : 0 });
    if (t > HOME - 0.05 && t < HOME + 1) confetti(t, HOME - 0.05, X(TG), GY - 260, 30, { vx: 330, vy: 460, gy: 1100, seed: 9 });
  }

  // ---------- all the way round ----------
  const PC = [540, 812], PR = 200, RT = 88;
  function planet(t) {
    g.fillStyle = "#1A1050"; g.fillRect(-20, -20, W + 40, H + 40); halo(540, 812, [1000, 780, 580, 430], ["#20145E", "#28196F", "#312082", "#3C2997"]); stars(70, 40, 1880, t, 5);
    const q = pr(t, GUI - 0.15, WORLD - 0.12 - GUI, E.io), n = 80, done = pr(t, WORLD - 0.1, 0.3, E.back), spin = 0; at2(PC[0], PC[1], () => {
      circ(0, 0, PR + RT + 26, "rgba(120,200,255,.12)"); circ(0, 0, PR + RT / 2, "#8782AE"); g.beginPath(); g.arc(0, 0, PR + RT / 2, 0, TAU); g.lineWidth = RT; g.strokeStyle = "#B4B0CF"; g.stroke(); for (let i = 0; i < 40; i++) at2(0, 0, () => rect(-2, -PR - RT, 4, RT, "rgba(60,50,110,.18)"), { r: (i / 40) * TAU });
      if (q > 0) { g.beginPath(); g.arc(0, 0, PR + RT / 2, -Math.PI / 2, -Math.PI / 2 + q * TAU); g.lineWidth = RT; g.strokeStyle = "#A6EEDB"; g.stroke(); }
      const at3 = (i, f) => { if (i / n <= q) at2(0, 0, () => { g.translate(0, -PR); f(); }, { r: (i / n) * TAU }); };
      for (let i = 0; i < n; i++) at3(i, () => { circ(0, -44 - rnd(i) * 12, 22, i % 2 ? "#23907B" : "#2C9E86"); if (i % 16 === 8) { rect(-13, -84, 26, 80, "#D9F7FF", 6); rect(-4, -80, 6, 70, "#7FD8FF", 3); } }); for (let i = 0; i < n; i += 4) at3(i + 1, () => { rect(-4, -72, 8, 70, "#8A4F24"); circ(-10, -76, 17, G.d); circ(9, -82, 18, G.m); circ(5, -86, 11, G.l); }); for (let i = 0; i < n; i++) at3(i, () => { circ(0, -14 - rnd(i * 3) * 8, 17, i % 2 ? G.m : G.d); leaf(4, 2, 34, rnd(i) - 0.5, G.l, G.m); if (i % 5 === 2) flower(0, -14, 0.5, i % 2 ? C.coral : "#FF8FC7"); if (i % 20 === 11) tigerHead(0, -46, { t, s: 0.26, look: [0.8, 0] }); if (i % 20 === 1) bird("hornbill", 0, -34, { t, s: 0.3, legs: false }); });
      circ(0, 0, PR, "#2B7FE0"); clip(() => { g.beginPath(); g.arc(0, 0, PR, 0, TAU); }, () => at2(0, 0, () => { [[-90, -110, 110, 70, 0.4], [80, -40, 90, 120, -0.3], [-70, 90, 120, 60, 0.2], [110, 150, 80, 60, 0.6], [-190, 0, 70, 90, 0]].forEach(([x, y, a, b, r]) => { ell(x, y, a, b, "#4CC38A", r); ell(x - 14, y - 12, a * 0.7, b * 0.6, "#6FDDA2", r); }); ell(70, 60, 330, 300, "rgba(20,10,80,.0)"); }, { r: t * 0.25 })); g.beginPath(); g.arc(0, 0, PR - 8, Math.PI * 1.05, Math.PI * 1.45); g.lineWidth = 12; g.lineCap = "round"; g.strokeStyle = "rgba(255,255,255,.3)"; g.stroke(); g.beginPath(); g.arc(0, 0, PR + RT, 0, TAU); g.lineWidth = 9; g.strokeStyle = "#8782AE"; g.stroke();
      at2(0, 0, () => { g.translate(0, -PR + 4); brush(0, 0, { t, s: 0.7, run: q < 1 ? 1 : 0, look: [0.8, 0.1], hair: PAINT[Math.floor(mod(t * 5, 5))], sway: -1, air: q < 1 ? 16 * Math.abs(Math.sin(t * 9)) : 0, open: q >= 1 ? 0.7 : 0.4, arm: q >= 1 ? Math.sin(t * 15) - 0.4 : undefined }); }, { r: q * TAU });
      if (done > 0) at2(0, 0, () => { [-1, 1].forEach((s) => poly([[s * 10, 40], [s * 66, 40], [s * 56, 136], [s * 34, 112], [s * 14, 130]], s < 0 ? C.coral : C.coralS)); for (let i = 0; i < 16; i++) at2(0, 0, () => rect(-13, -98, 26, 30, C.yelS, 8), { r: (i / 16) * TAU }); circ(0, 0, 84, C.yel); circ(0, 0, 66, C.yelL); text("NO.1", 0, 19, 54, C.ink); }, { s: 0.95 * done, r: -0.1 + 0.06 * Math.sin(t * 3) });
    }); confetti(t, WORLD - 0.05, 540, 700, 44, { vx: 620, vy: 820, seed: 21 });
    at2(836, 1470 + Math.sin(t * 1.3) * 10, () => { circ(0, 0, 118, "#CDBEF0"); circ(-16, -16, 100, "#E4DAFB"); [[50, 40, 20], [-60, 50, 14], [40, -60, 13]].forEach(([x, y, r]) => circ(x, y, r, "#CDBEF0")); face({ skin: "#CDBEF0", look: [-0.7, -0.8], blink: blink(t, 1.2), mood: 1, open: 0.6 * done }); }); at2(220 + 20 * Math.sin(t * 0.6), 1610, () => { rect(-30, -18, 60, 36, "#C5C9E6", 8); [-1, 1].forEach((s) => { rect(s * 74 - 38, -14, 76, 28, "#35B7E8", 4); [-18, 0, 18].forEach((x) => rect(s * 74 + x - 1, -14, 3, 28, "#1B7FB5")); }); circ(0, 0, 8, C.coral); line([[0, -18], [0, -42]], "#C5C9E6", 5); }, { r: 0.2 + 0.1 * Math.sin(t) });
  }

  // ---------- the night it came down ----------
  function digger(x, y, a, b, t) { at2(x, y, () => { ell(0, 4, 190, 16, "rgba(10,5,40,.4)"); rect(-130, -58, 260, 58, C.ink, 29); for (let i = 0; i < 5; i++) circ(-96 + i * 48, -29, 17, "#5B5590"); rect(-104, -78, 208, 24, C.yelS, 6); rect(-20, -190, 126, 118, C.yel, 14); rect(70, -190, 36, 118, C.yelS, 14); rect(-8, -178, 72, 60, "#BFEFFF", 8); circ(30, -146, 13, C.navyS); rect(-96, -138, 90, 66, C.yel, 10); circ(46, -200, 9, C.coral); glow(46, -204, 60, C.coral, 0.5 + 0.5 * Math.sin(t * 14));
      at2(-70, -130, () => { rect(-22, -200, 44, 214, C.yel, 18); rect(4, -200, 18, 214, C.yelS, 18); at2(0, -186, () => { rect(-17, -176, 34, 190, C.yelS, 15); circ(0, 0, 15, C.ink); at2(0, -168, () => { poly([[-52, -12], [34, -24], [30, 36], [-18, 56], [-56, 34]], "#5B5590"); [-48, -24, 0].forEach((q) => poly([[q - 4, 38], [q + 12, 44], [q - 6, 64]], "#C5C9E6")); }, { r: 0.4 }); }, { r: b }); circ(0, 0, 18, C.ink); }, { r: a });
    }, {}); }
  function car(x, y, o = {}) { const { c = C.yel, cs = C.yelS, f = -1, s = 1, t = 0, who } = o; at2(x, y + Math.sin(t * 17 + x * 0.01) * 1.2, () => { ell(0, 2, 92, 9, "rgba(20,10,60,.3)"); g.beginPath(); g.moveTo(-46, -46); g.quadraticCurveTo(-38, -92, -6, -92); g.lineTo(28, -92); g.quadraticCurveTo(50, -92, 60, -46); g.closePath(); fill(cs); clip(() => { g.beginPath(); g.moveTo(-35, -48); g.quadraticCurveTo(-29, -83, -4, -83); g.lineTo(26, -83); g.quadraticCurveTo(41, -83, 49, -48); g.closePath(); }, () => { rect(-60, -100, 130, 60, "#BFEFFF"); if (who) bird(who, 0, 6, { t, s: 0.5, look: [0.8, 0], legs: false }); else circ(6, -62, 13, C.navyS); }); rect(-88, -52, 176, 40, c, 16); rect(-88, -30, 176, 18, cs, 9); rect(74, -46, 14, 12, "#FFF6DC", 5); rect(-88, -46, 10, 12, C.coral, 4); [-46, 48].forEach((q) => { circ(q, -10, 18, C.ink); circ(q, -10, 8, C.creamS); }); }, { sx: s * f, sy: s }); }
  const NX = TG + 330;
  function night(t) {
    const X = (x) => 540 + x - NX; g.fillStyle = "#1A1050"; g.fillRect(-20, -20, W + 40, H + 40); halo(540, 800, [1100, 860, 640, 460], ["#201560", "#291C73", "#332487", "#3E2E9B"]); stars(60, 40, 620, t, 11); circ(130, 190, 54, "#FFF6DC"); circ(152, 176, 50, "#1A1050");
    for (let i = 0; i < 10; i++) { const h = 330 + rnd(i * 7) * 260; rect(i * 118 - 40, GY - h, 104, h, i % 2 ? "#2A2170" : "#332983", 6); for (let r = 0; r < 5; r++) for (let c = 0; c < 2; c++) if (rnd(i * 31 + r * 5 + c) > 0.45) rect(i * 118 - 20 + c * 38, GY - h + 26 + r * 44, 20, 22, "#FFD66B", 3); } rect(-20, GY - 250, W + 40, 260, "#4A4390"); for (let x = 20; x < W; x += 110) rect(x, GY - 210, 34, 46, "#2A2170", 4);
    const PW = 180, n = 7, leap = DOWN - 0.32, esc = pr(t, leap, 1.0, E.lin);
    for (let i = 0; i < n; i++) { const x0 = NX - 600 + i * PW, fa = DOWN - 0.06 + (n - 1 - i) * 0.085, k = pr(t, fa, 0.42, E.in), shake = t > DOWN - 0.3 && k <= 0 ? Math.sin(t * 60 + i) * 3 : 0; if (k >= 1) continue;
      g.save(); g.translate(X(x0) + shake, GY); g.transform(1, 0, 0.35 * k * (i % 2 ? 1 : -1), 1 - k, 0, 0); g.beginPath(); g.rect(-1, -WH - 26, PW + 2, WH + 30); g.clip(); g.translate(-x0, 0); wallStrip(x0 - 2, x0 + PW + 2, WL + 400, t, { noTiger: t > leap, noBird: t > leap, look: [0.9, 0], shock: 0.7, sad: 0 }); g.restore(); if (k > 0) { g.save(); g.globalAlpha *= 0.5 * k; rect(X(x0), GY - WH * (1 - k), PW, WH * (1 - k), "#120A3A"); g.restore(); } }
    const rub = (i) => pr(t, DOWN + 0.3 + (n - 1 - Math.floor(i / 5)) * 0.085, 0.2, E.back); for (let i = 0; i < n * 5; i++) { const k = rub(i); if (k <= 0) continue; const x = X(NX - 600 + (i / 5) * PW + rnd(i) * 40), y = GY + 6 - rnd(i * 3) * 54, r = 26 + rnd(i * 7) * 30; at2(x, y, () => { const c = [G.m, "#B4B0CF", G.l, "#8782AE", "#7FE3E0", C.coral][i % 6]; poly([[-r, r * 0.5], [-r * 0.7, -r * 0.5], [r * 0.1, -r * 0.8], [r, -r * 0.1], [r * 0.7, r * 0.6]], c); poly([[r * 0.1, -r * 0.8], [r, -r * 0.1], [r * 0.7, r * 0.6], [r * 0.2, r * 0.1]], "rgba(20,10,60,.22)"); }, { s: k, r: rnd(i * 9) * 3 }); }
    g.fillStyle = "rgba(16,8,60,.2)"; g.fillRect(-20, 480, W + 40, GY - 470); rect(-20, GY - 4, W + 40, 1000, "#3B3470"); rect(-20, GY - 4, W + 40, 74, "#4F4890"); rect(-20, GY + 62, W + 40, 14, "#2A2170");
    // floodlights
    [[80, -0.32], [1000, 0.3]].forEach(([x, r], i) => { at2(x, 1890, () => { g.save(); g.globalAlpha *= 0.16; poly([[-24, 0], [24, 0], [300, -1330], [-300, -1330]], "#FFF2B8"); g.restore(); rect(-9, -10, 18, 120, "#8E93B8"); rect(-46, -44, 92, 46, "#C5C9E6", 10); rect(-36, -36, 72, 16, "#FFF6DC", 6); }, { r: -r }); });
    // road rolls over it
    const rd = pr(t, WIDE + 0.02, 0.95, E.io), rx = lerp(W + 130, -150, rd); if (rd > 0) { rect(rx, GY - 74, W + 300, 176, "#57518A"); rect(rx, GY - 74, W + 300, 12, "#C6C2E3"); rect(rx, GY + 90, W + 300, 12, "#C6C2E3"); for (let x = Math.ceil(rx / 130) * 130; x < W + 100; x += 130) { rect(x, GY - 20, 74, 9, C.yel, 4); rect(x + 50, GY + 34, 74, 9, C.cream, 4); } at2(rx, GY + 14, () => { circ(0, 0, 96, "#3B3470"); circ(0, 0, 80, "#57518A"); g.beginPath(); for (let a = 0; a < 15; a += 0.3) g.lineTo(Math.cos(a) * (72 - a * 4.4), Math.sin(a) * (72 - a * 4.4)); g.lineWidth = 6; g.strokeStyle = "#8782AE"; g.stroke(); }, { r: -rd * 9 }); }
    const da = keys(t, [[0, 0.35], [NIGHT + 0.7, 0.05, 0.6], [DOWN - 0.34, -0.72, 0.3], [DOWN + 0.5, 0.2, 0.6]], E.io), db = keys(t, [[0, -0.9], [NIGHT + 0.7, -0.35, 0.6], [DOWN - 0.34, -1.15, 0.3], [DOWN + 0.5, -0.9, 0.6]], E.io), dx = keys(t, [[0, 1330], [NIGHT - 0.1, 930, 1.1], [WIDE - 0.2, 1400, 0.6]]); if (dx < 1360) digger(dx, GY + 30, da, db, t);
    if (t > DOWN - 0.05 && t < DOWN + 1.6) for (let i = 0; i < 26; i++) { const q = clamp((t - DOWN - (1 - (i % 7) / 7) * 0.5) / 0.9); if (q > 0 && q < 1) circ(X(NX - 560 + (i % 7) * 175 + rnd(i) * 120), GY - 10 - q * (70 + rnd(i * 3) * 130), 66 * Math.sin(q * Math.PI), "rgba(205,195,240,.55)"); }
    // the painted animals leave
    if (esc > 0 && esc < 1) { const u = esc; tiger(lerp(X(TG), -260, u), GY - 60 - 330 * Math.sin(Math.min(1, u * 1.15) * Math.PI) + 40, { t, s: 1.25, f: -1, run: 1, look: [0.8, 0], r: lerp(0.3, -0.35, u), open: 0.6 }); bird("hornbill", lerp(X(2905), 1180, u * u), GY - 200 - 260 * u, { t, s: 1.2, look: [0.9, 0], legs: false, w: -0.4 + Math.sin(t * 26) * 0.9, open: 0.6, air: 1 }); bird("king", lerp(X(2670), 1200, u), GY - 330 - 130 * u, { t, s: 1, look: [0.9, -0.5], legs: false, w: -0.4 + Math.sin(t * 31) * 0.9, air: 1 }); for (let i = 0; i < 10; i++) leaf(lerp(X(TG + i * 90), 540 + (rnd(i) - 0.5) * 1300, u), GY - 200 - u * 500 * rnd(i * 3) - 60, 50, i + t * 5, G.l, G.m); }
    // more than 300 people came to watch
    for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) { const k = r * 8 + i, x = i * 150 + (r % 2) * 75 - 20 + rnd(k) * 40, y = 1500 + r * 150 + Math.sin(t * 2 + k) * 4, c = ["#4F4890", "#423B80", "#352E6E"][r], up = rnd(k * 3) > 0.45; rect(x - 58, y + 34, 116, 400, c, 50); circ(x, y, 40, c); if (up) { line([[x + 44, y + 70], [x + 58, y - 30]], c, 20); rect(x + 36, y - 100, 46, 78, C.ink, 8); rect(x + 41, y - 94, 36, 62, t < DOWN + 0.4 ? "#5CD39A" : "#FFD66B", 4); rect(x + 41, y - 62, 36, 30, t < DOWN + 0.4 ? "#1FA06A" : "#8E93B8", 4); } }
    // watching
    const sad = t > DOWN - 0.2 ? 1 : 0, dk = pr(t, WIDE - 0.1, 0.4, E.in); [["brush", 150, 1.05], ["goose", 330, 0.9]].forEach(([k, x, s]) => { const xx = x - 480 * dk, o = { t, s, look: t < DOWN - 0.4 ? [0.9, -0.5] : [0.9, -0.2], shock: 0.7 * hit(t, DOWN, 1.2) }; if (k === "brush") brush(xx, GY + 74, { ...o, sad, hair: G.l }); else bird(k, xx, GY + 74, { ...o, open: 0.5 * sad }); });
    if (rd > 0.9) { const c = t - (WIDE + 0.75); [[C.coral, C.coralS, "goose", 0], [C.mint, C.mintS, null, 330], [C.cream, C.creamS, "king", 640]].forEach(([a, b, who, d]) => { const x = -160 + c * 780 - d; if (x > -170 && x < W + 170) car(x, GY + 70, { c: a, cs: b, f: 1, s: 1.05, t, who }); }); }
  }

  // ---------- today, and what is under it ----------
  const palm = (x, y, s, t) => at2(x, y, () => { g.beginPath(); g.moveTo(-8, 0); g.quadraticCurveTo(6, -90, 0, -196); g.lineTo(10, -196); g.quadraticCurveTo(20, -90, 12, 0); g.closePath(); fill("#A9693A"); [-2.7, -2.1, -1.2, -0.5, 0.1, 3.1].forEach((a, i) => at2(5, -196, () => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(46, -28, 92, 14); g.quadraticCurveTo(46, 2, 0, 9); g.closePath(); fill(i % 2 ? "#2FA36F" : "#3CC487"); }, { r: a + Math.sin(t * 1.4 + i) * 0.05 })); }, { s });
  const bag = (x, y, s, c, d) => at2(x, y, () => { g.beginPath(); g.arc(0, -46, 13, Math.PI, 0); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke(); rect(-24, -46, 48, 48, c, 5); rect(8, -46, 16, 48, d, 5); }, { s });
  function today(t) {
    g.fillStyle = "#1E6FD9"; g.fillRect(-20, -20, W + 40, 1500); halo(540, 800, [1200, 940, 720, 520, 340], [0.12, 0.24, 0.38, 0.54, 0.72].map((q) => mix("#1E6FD9", "#8BE4FF", q))); [[150, 520, 0.6, 8], [900, 470, 0.5, -7]].forEach(([x, y, s, v]) => cloud(x + v * (t - 24), y, s, "rgba(255,255,255,.85)"));
    const up = pr(t, TODAY + 0.45, 0.5, E.back); g.save(); g.beginPath(); g.rect(-20, -20, W + 40, GY + 22); g.clip(); at2(0, 470 * (1 - up), () => { // a mall, any mall
      g.beginPath(); g.moveTo(60, GY); g.lineTo(60, 700); g.quadraticCurveTo(540, 560, 1020, 700); g.lineTo(1020, GY); g.closePath(); fill("#2B8FC9"); g.save(); g.clip(); for (let x = 60; x < 1020; x += 80) { rect(x, 560, 74, 500, mod(x / 80, 2) < 1 ? "#58C4EE" : "#6FD2F5"); rect(x + 8, 560, 12, 500, "rgba(255,255,255,.35)"); } for (let y = 760; y < GY; y += 96) rect(60, y, 960, 10, "#2B8FC9"); g.restore(); g.beginPath(); g.moveTo(40, 704); g.quadraticCurveTo(540, 556, 1040, 704); g.lineWidth = 26; g.lineCap = "round"; g.strokeStyle = C.cream; g.stroke(); rect(690, 600, 290, 104, C.coralS, 22); rect(690, 592, 290, 104, C.coral, 22); text("MALL", 835, 672, 78, "#FFF", { sh: C.coralS }); }); g.restore();
    rect(-20, GY - 6, W + 40, 900, "#EBD9C0"); rect(-20, GY - 6, W + 40, 12, "#FFF6E3"); for (let i = 0; i < 9; i++) line([[540 + (i - 4) * 150, GY + 6], [540 + (i - 4) * 330, 1720]], "#DCC6A6", 6); [1130, 1240, 1390, 1580].forEach((y) => rect(-20, y, W + 40, 6, "#DCC6A6"));
    palm(70, GY + 6, 1.15, t); palm(1010, GY + 6, 1.05, t + 2); const g1 = 0.1 * hit(t, w("vo08", 6), 0.6), g2 = hit(t, BIT + 0.05, 0.6);
    at2(700, GY + 6, () => { ell(0, 2, 130, 10, "rgba(20,10,60,.2)"); clip(() => { g.beginPath(); g.moveTo(-124, 4); g.lineTo(-124, -206); g.lineTo(44, -206); g.lineTo(60, -160); g.lineTo(88, -150); g.lineTo(84, -96); g.lineTo(118, -70); g.lineTo(108, -30); g.lineTo(124, 4); g.closePath(); }, () => at2(0, 0, () => { g.translate(-400, 0); concrete(200, 600); rect(200, -206, 400, 16, "#8782AE"); })); }, { sx: 1 + 0.08 * g2, sy: 1 - 0.1 * g2 }); gate(420, GY + 6, 0.98, null, g1);
    [w("vo08", 6), BIT].forEach((a, i) => { const q = (t - a) / 0.5; if (q > 0 && q < 1) for (let k = 0; k < 10; k++) { const an = Math.PI + (k / 9) * Math.PI; line([[(i ? 700 : 420) + Math.cos(an) * (190 + 40 * q), GY - 190 + Math.sin(an) * (210 + 60 * q)], [(i ? 700 : 420) + Math.cos(an) * (215 + 80 * q), GY - 190 + Math.sin(an) * (235 + 100 * q)]], C.yel, 9 * (1 - q)); } });
    const wk = clamp((t - TODAY) / 5); bird("goose", 90 + wk * 80, GY + 58, { t, s: 0.9, look: [0.9, 0], w: 1.7 }); bag(160 + wk * 80, GY + 58, 0.9, C.coral, C.coralS); // shoppers
    // the brush, kept in its pot, with flowers
    const rest = pr(t, BIT + 0.35, 0.4); brush(905, GY + 14, { t, s: 0.98, pot: 1, hair: G.l, look: [-0.8, -0.2], lid: 0.35 * rest }); pot(905, GY + 60, 1.2, C.mint); [[850, 0.9, C.coral], [962, 0.95, C.yel], [880, 0.8, "#FF8FC7"], [935, 0.8, "#FFF"]].forEach(([x, s, c], i) => { leaf(x, GY + 70, 42, -0.4 + i * 0.25, G.l, G.m); flower(x, GY + 62 - (i % 2) * 12, s, c); });
    ell(540, 1520, 380, 116, "#C7B08C"); ell(540, 1508, 380, 116, "#FFF6E3"); ell(540, 1508, 340, 96, "#35B7E8"); ell(540, 1514, 300, 74, "#6FD2F5"); for (let i = 0; i < 7; i++) { const x = 540 + (i - 3) * 84, h = 120 + 50 * Math.sin(t * 2.4 + i); g.beginPath(); g.moveTo(x, 1510); g.quadraticCurveTo(x, 1510 - h * 1.3, x + (i - 3) * 9, 1510 - h); g.lineWidth = 13; g.lineCap = "round"; g.strokeStyle = "rgba(235,252,255,.9)"; g.stroke(); circ(x + (i - 3) * 9, 1510 - h, 11, "#FFF"); ell(x, 1512, 24 + 6 * Math.sin(t * 5 + i), 7, "rgba(255,255,255,.7)"); }
  }
  const D1 = 1500, D2 = 2760, NG = GY + D2;
  function cells(t) { // the jail, one layer down
    rect(-20, 1980, W + 40, 660, "#5A4A7E"); for (let r = 0; r < 14; r++) for (let c = -1; c < 13; c++) rect(c * 92 + (r % 2) * 46, 1984 + r * 47, 86, 41, (r * 7 + c * 3) % 4 ? "#675690" : "#73619F", 5); rect(-20, 2540, W + 40, 100, "#3E3164"); rect(-20, 2540, W + 40, 10, "#8B78B8");
    [190, 540, 890].forEach((x, i) => { const ar = (k) => { g.beginPath(); g.moveTo(x - 126 * k, 2542); g.lineTo(x - 126 * k, 2260); g.arc(x, 2260, 126 * k, Math.PI, 0); g.lineTo(x + 126 * k, 2542); g.closePath(); }; ar(1.12); fill("#8B78B8"); ar(1); fill("#1E1546"); clip(() => ar(1), () => { glow(x, 2470, 170, "#FFC93C", 0.28); if (i === 0) { for (let k = 0; k < 4; k++) line([[x - 60 + k * 18, 2290], [x - 60 + k * 18, 2336]], "#CDBEF0", 6); line([[x - 72, 2330], [x + 10, 2298]], "#CDBEF0", 6); rect(x - 20, 2496, 46, 44, "#C5C9E6", 6); g.beginPath(); g.arc(x + 32, 2518, 13, -1.4, 1.4); g.lineWidth = 6; g.strokeStyle = "#C5C9E6"; g.stroke(); } if (i === 1) { bird("king", x, 2540, { t, s: 1.15, look: [0, -0.9], w: 1.7 }); } if (i === 2) { rect(x - 86, 2486, 172, 18, "#A9693A", 5); [-70, 62].forEach((q) => rect(x + q, 2500, 10, 42, "#7A3B12")); circ(x - 50, 2470, 16, "#E4DAFB"); } for (let q = -100; q <= 100; q += 40) rect(x + q - 6, 2120, 12, 430, "#8E93B8", 5); rect(x - 130, 2360, 260, 12, "#8E93B8"); }); });
  }
  function grave(x, y, s) { at2(x, y, () => { g.beginPath(); g.ellipse(0, 6, 82, 46, 0, Math.PI * 1.04, Math.PI * 1.96); g.lineWidth = 17; g.lineCap = "round"; g.strokeStyle = "#8E8AB8"; g.stroke(); ell(0, 6, 62, 26, "#3E9C78"); rect(-23, -56, 46, 60, "#C5C1E3", 20); rect(5, -56, 18, 60, "#9D98C6", 20); rect(-23, -14, 46, 18, "#C5C1E3"); rect(-13, -40, 20, 5, "#8E8AB8", 2); rect(-13, -28, 20, 5, "#8E8AB8", 2); circ(42, 2, 6, C.yel); glow(42, 0, 46, "#FFC93C", 0.8); }, { s }); }
  function oldJungle(t) { // before 1891
    g.fillStyle = "#0E3A56"; g.fillRect(-20, NG - 900, W + 40, 2000); halo(900, NG - 490, [760, 560, 390, 250], ["#114663", "#165571", "#1D6780", "#287C90"]); circ(920, NG - 490, 62, "#FFF6DC"); circ(904, NG - 504, 44, "#FFFDF4");
    at2(540, NG - 20, () => { g.translate(-3180, 0); g.beginPath(); g.rect(2600, -460, 1200, 640); g.clip(); jungleFar(t); }, { s: 1.35 });
    ell(540, NG + 190, 760, 300, "#1C6B5B"); ell(520, NG + 200, 700, 290, "#247D67"); [[250, 8, 0.86], [840, 6, 0.84], [430, -52, 0.8], [650, -54, 0.8], [540, 22, 1.05]].forEach(([x, y, s]) => grave(x, NG - 40 + y, s));
    const pk = pr(t, DEEP, 0.3), out = pr(t, JUN - 0.12, 0.45, E.back); at2(196 - 170 * (1 - out), NG + 56, () => tiger(0, 0, { t, s: 1.28, look: [0.8, 0.1], shock: 0, run: out > 0 && out < 1 ? 0.6 : 0, open: 0 }), { a: out > 0 ? 1 : 0 }); if (pk > 0 && out <= 0) [-24, 24].forEach((q) => { circ(86 + q, NG - 60, 12 * pk, C.yel); circ(88 + q, NG - 60, 5 * pk, C.ink); });
    const op = out * 0.5; [[-10, 250, -0.1 - op], [60, 230, 0.35 + op * 0.4], [150, 200, 0.75 + op], [1090, 260, 0.1], [1010, 220, -0.45], [930, 180, -0.9]].forEach(([x, L, r], i) => leaf(x, NG + 170, L, r + Math.sin(t * 1.3 + i) * 0.03, i % 2 ? "#1F8A68" : "#27997A", "#146A55"));
    rect(-20, NG + 170, W + 40, 900, "#0F4A4A"); for (let i = 0; i < 26; i++) { const x = (i % 7) * 180 + rnd(i) * 80 - 20, y = NG + 330 + Math.floor(i / 7) * 190; leaf(x, y, 190 + rnd(i * 3) * 90, (rnd(i * 5) - 0.5) * 1.3 + Math.sin(t * 1.2 + i) * 0.03, ["#176F5C", "#1B7F66", "#135E52", "#1F8A68"][i % 4], "#0F544A"); if (i % 5 === 2) flower(x + 40, y - 70, 1.2, i % 2 ? C.coral : "#FF8FC7"); } for (let i = 0; i < 14; i++) { const a = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7); g.save(); g.globalAlpha *= a; circ(rnd(i) * W, NG - 380 + rnd(i * 3) * 900 + Math.sin(t + i) * 14, 5, "#E9FF9B"); g.restore(); }
  }
  function jungleFar(t) { for (let i = 28; i < 40; i++) circ(i * 92 + rnd(i * 5) * 40, -150 - rnd(i * 7) * 60, 74 + rnd(i) * 22, i % 3 ? "#175E66" : "#13525C"); for (let i = 10; i < 15; i++) { const X = i * 262 + 60; rect(X - 13, -290, 26, 300, "#3B3046", 8); [[-58, -270, 60], [10, -300, 74], [62, -268, 56]].forEach(([a, b, r]) => { circ(X + a, b, r, "#12635A"); circ(X + a - 12, b - 14, r * 0.62, "#1B7A69"); }); } for (let i = 26; i < 38; i++) circ(i * 104 + rnd(i * 2) * 40, -40, 74, i % 2 ? "#146A5C" : "#187565"); }
  function under(t) { // one long drop: today, the jail, the old land
    const dy = keys(t, [[0, 0], [Z.sink[0], D1, Z.sink[1]], [Z.sink2[0], D2, Z.sink2[1]]]); g.save(); g.translate(0, -dy); if (dy < 1790) today(t);
    if (dy > 0) { rect(-20, 1700, W + 40, 300, "#8A5A3C"); rect(-20, 1700, W + 40, 16, "#C98A4B"); for (let i = 0; i < 24; i++) ell(rnd(i) * W, 1750 + rnd(i * 3) * 200, 12 + rnd(i * 5) * 18, 9 + rnd(i) * 9, i % 2 ? "#A56E48" : "#6F4630", rnd(i)); rect(-20, 1820, W + 40, 34, "#C5C9E6"); rect(-20, 1844, W + 40, 10, "#8E93B8"); if (dy > 60 && dy < D1 + 700) cells(t); if (dy > 760) { rect(-20, 2640, W + 40, 420, "#4A3158"); for (let i = 0; i < 26; i++) ell(rnd(i + 40) * W, 2670 + rnd(i * 7) * 260, 14 + rnd(i * 5) * 20, 10 + rnd(i) * 9, i % 2 ? "#5C3F6B" : "#3B2648", rnd(i)); g.save(); g.beginPath(); g.moveTo(-20, 3010); for (let x = -20; x <= W + 60; x += 60) g.lineTo(x, 3010 + (mod(x / 60, 2) < 1 ? 34 : -12) + rnd(x) * 20); g.lineTo(W + 60, 5000); g.lineTo(-20, 5000); g.closePath(); g.clip(); oldJungle(t); g.restore(); for (let i = 0; i < 9; i++) line([[60 + i * 120, 3000], [70 + i * 120 + rnd(i) * 30, 3050 + rnd(i * 3) * 40]], "#5C3F6B", 8); } }
    g.restore();
  }

  // ---------- one plot, every layer ----------
  const PORT = { x: 495, y: 926, w: 90 };
  function cake(t) {
    g.fillStyle = "#3A1E7A"; g.fillRect(-20, -20, W + 40, H + 40); halo(540, 800, [1080, 840, 620, 430], ["#44248A", "#50299B", "#5D30AC", "#6C39BE"]); stars(36, 40, 1880, t, 31); const lit = (i) => pr(t, WHAT + i * 0.2, 0.18) , fl = Math.sin(t * 1.5) * 6;
    at2(0, fl, () => {
      poly([[210, 1080], [870, 1080], [800, 1240], [700, 1300], [640, 1450], [540, 1540], [450, 1430], [370, 1310], [270, 1230]], "#4A3158"); poly([[540, 1080], [870, 1080], [800, 1240], [700, 1300], [640, 1450], [540, 1540]], "#3B2648"); for (let i = 0; i < 12; i++) ell(340 + rnd(i) * 400, 1120 + rnd(i * 3) * 190, 16, 11, "#5C3F6B", rnd(i));
      clip(() => box(190, 730, 700, 366, 26), () => {
        rect(190, 730, 700, 60, "#46C97F"); rect(190, 730, 700, 16, "#9BE77B"); rect(190, 776, 700, 30, "#8A5A3C");
        rect(190, 800, 700, 112, "#675690"); for (let r = 0; r < 4; r++) for (let c = 0; c < 15; c++) rect(190 + c * 50 + (r % 2) * 25, 803 + r * 28, 46, 24, (r * 7 + c * 3) % 4 ? "#73619F" : "#7F6CAC", 4); [300, 470, 640, 800].forEach((x) => { rect(x - 34, 818, 68, 94, "#1E1546", 30); [-20, 0, 20].forEach((q) => rect(x + q - 3, 818, 6, 94, "#A9AED2")); }); rect(190, 906, 700, 10, "#3E3164");
        g.save(); g.translate(540, 1082); g.scale(0.38, 0.38); g.translate(-TG - 240, 0); g.beginPath(); g.rect(1700, -440, 2000, 480); g.clip(); jungle(1780, 3660, t, { noBird: true, look: [0.2, -0.9] }); g.restore(); [270, 660, 760].forEach((x) => grave(x, 1080, 0.62)); rect(190, 1080, 700, 20, "#4A3158");
        [[806, 110, 1], [916, 180, 2]].forEach(([y, h, i]) => { const k = 1 - lit(i); if (k > 0) { g.save(); g.globalAlpha *= 0.62 * k * pr(t, Z.cake[0] + 0.4, 0.3); rect(190, y, 700, h, "#24135A"); g.restore(); } }); });
      const hm = 0.1 * hit(t, HOM, 0.5), hx = 540; flats(hx, 736, 176, 200, { k: "cream", look: t > WHAT ? [0, 0.9] : [Math.sin(t * 2) * 0.6, 0], mood: 1, blink: blink(t, 0.4), sq: hm + 0.05 * hit(t, WHAT, 0.6), shock: 0.6 * hit(t, WHAT, 1), open: t > WHAT && t < WHAT + 0.9 ? 0.7 : 0 }); tree(420, 738, 0.8); tree(664, 738, 0.7);
      bird("goose", 300, 742, { t, s: 0.95, look: t > ASK ? [0.9, 0.9] : [0.9, 0], rot: t > ASK ? 0.22 * pr(t, ASK, 0.3) : 0, open: t > ASK && t < ASK + 0.6 ? 0.6 : 0 }); bird("king", 780, 742, { t, s: 1.1, f: -1, look: t > ASK ? [0.9, 0.9] : [0.9, 0], rot: t > ASK ? -0.2 * pr(t, ASK + 0.1, 0.3) : 0 });
      const mg = pr(t, ASK + 0.05, 0.35, E.back); if (mg > 0) at2(keys(t, [[0, 390], [WHAT + 0.1, 640, 0.5], [WHAT + 0.55, 470, 0.5]]), keys(t, [[0, 800], [WHAT + 0.1, 862, 0.4], [WHAT + 0.55, 990, 0.45]]), () => { line([[-46, 46], [-96, 96]], "#7A3B12", 20); g.beginPath(); g.arc(0, 0, 62, 0, TAU); g.fillStyle = "rgba(190,240,255,.2)"; g.fill(); g.lineWidth = 14; g.strokeStyle = C.yel; g.stroke(); g.beginPath(); g.arc(0, 0, 42, Math.PI * 1.1, Math.PI * 1.45); g.lineWidth = 7; g.lineCap = "round"; g.strokeStyle = "rgba(255,255,255,.8)"; g.stroke(); }, { s: mg });
    }); [[170, 1420, 46, 0.7], [900, 1380, 60, 1.1], [820, 1660, 36, 0.9], [260, 1700, 54, 1.3]].forEach(([x, y, r, v], i) => at2(x, y + Math.sin(t * v + i) * 16, () => { poly([[-r, 0], [-r * 0.6, -r * 0.5], [r * 0.5, -r * 0.6], [r, 0], [r * 0.4, r * 0.8], [-r * 0.4, r * 0.7]], "#4A3158"); poly([[-r, 0], [-r * 0.6, -r * 0.5], [r * 0.5, -r * 0.6], [r, 0]], "#46C97F"); }, { r: Math.sin(t * v * 0.7 + i) * 0.15 }));
  }

  // ---------- fixed on screen ----------
  function button(t) {
    const f = w("vo11", 0), n = w("vo11", 1), m = w("vo11", 2), tap = fin("vo11") - 0.1, gone = 1 - pr(t, F - 0.34, 0.16, E.in), k = pr(t, f - 0.05, 0.4, E.back) * gone, p1 = hit(t, tap, 0.35); if (k <= 0) return;
    at2(540, 344, () => { rect(-352, -62, 704, 142, "#8E2340", 44); at2(0, 12 * p1, () => { rect(-352, -74, 704, 138, C.coral, 44); rect(-328, -65, 656, 18, "rgba(255,255,255,.22)", 9); text("Follow senanghomes", 0, 20, 66, "#FFF", { sh: C.coralS }); }); }, { s: k * (1 + 0.04 * hit(t, n, 0.4)) });
    const q = pr(t, m - 0.05, 0.35, E.back) * gone; if (q > 0) at2(540, 466, () => big("for more info", 0, 14, 56, C.cream), { s: q });
  }
  const big = (s, x, y, size, c) => { g.font = `800 ${size}px Outfit`; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.lineJoin = "round"; g.lineWidth = Math.max(10, size * 0.15); g.strokeStyle = C.ink; g.strokeText(s, x, y); g.strokeText(s, x, y + size * 0.05); g.fillStyle = c; g.fillText(s, x, y); };
  function heads(t) {
    const one = (a, b, s, size, c, sub, sc, { p = 0, ss = 54, d = 0.3 } = {}) => { if (t < a - 0.05 || t >= b) return; const k = a <= 0 ? 1 : pr(t, a - 0.05, d, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in); at2(540, ss > 80 ? 338 : 352, () => big(s, 0, 28, size, c), { s: k * o * (1 + 0.16 * p) }); if (sub) at2(540, ss > 80 ? 448 : 444, () => big(sub, 0, 14, ss, sc), { s: k * o }); };
    if (t > F - 0.2) return one(F - 0.15, 99, "THIS PRISON WALL", 98, C.cream, "WAS A RAINFOREST", C.yel, { ss: 98, d: 0.16 });
    one(0, BACK + 0.15, "THIS PRISON WALL", 98, C.cream, "WAS A RAINFOREST", C.yel, { ss: 98 });
    one(BACK + 0.4, TINS - 0.08, "1984", 132, C.yel, t < w("vo02", 4) ? null : "Pudu Jail, Kuala Lumpur", C.cream, { p: hit(t, DAB, 0.4) });
    one(TINS, GO + 0.1, "2,000 LITRES", 128, C.yel, t < w("vo03", 3) - 0.05 ? null : "of paint", C.cream, { ss: 66 });
    one(w("vo04", 3), BUT - 0.02, "SET FREE", 132, C.yel); one(BUT + 0.05, CAME - 0.3, "BUT...", 132, C.cream, t < w("vo04", 7) ? null : "the wall wasn't finished", C.yel, { ss: 60 });
    one(CAME - 0.02, Z.out[0] + 0.15, "HE CAME BACK", 118, C.yel);
    one(LONG - 0.02, Z.night[0] + 0.12, "LONGEST MURAL", 112, C.yel, t < WORLD - 0.15 ? null : "in the world", C.cream, { ss: 66, p: hit(t, WORLD, 0.4) });
    one(NIGHT + 0.12, WIDE - 0.06, "2010", 132, C.cream, t < DOWN - 0.2 ? null : "one night in June", C.yel, { ss: 60, p: hit(t, DOWN, 0.4) }); one(WIDE + 0.05, Z.day[0] + 0.12, "A WIDER ROAD", 116, C.cream);
    one(TODAY + 0.3, ONLY - 0.05, "TODAY: A MALL", 112, C.cream); one(ONLY + 0.05, Z.sink[0] + 0.1, "ONLY THE GATE", 116, C.yel, t < BIT - 0.2 ? null : "and a bit of wall", C.cream, { ss: 62 });
    one(JAIL + 0.3, CEM - 0.3, "BEFORE THE JAIL?", 104, C.cream); one(CEM, Z.cake[0] + 0.12, "A CEMETERY", 124, C.cream, t < DEEP ? null : "deep in the jungle", C.yel, { ss: 62 });
    one(BUY + 0.1, ASK - 0.08, "BEFORE YOU BUY", 108, C.cream); one(ASK, Z.home[0] + 0.12, "ASK THIS", 130, C.yel, t < WHAT - 0.03 ? null : "What was here before?", C.cream, { ss: 66 });
  }
  const NOTES = [
    [0.25, BACK, ["The outer wall of Pudu Jail. Our own drawing."]],
    [TINS + 0.2, GO + 0.1, ["Drawn as 100 tins of 20 litres.", "Fellow inmates painted too."]],
    [CAME, Z.out[0], ["He returned as a volunteer."]],
    [GUI + 0.1, Z.night[0], ["Listed in the Guinness Book of Records.", "Planet not to scale."]],
    [DOWN + 0.2, Z.day[0], ["Pulled down for a road-widening project.", "More than 300 people came to watch."]],
    [ONLY, Z.sink[0], ["Painted by Khong Yen Chong and fellow inmates.", "He died in February 2026, aged 78."]],
    [CEM + 0.1, Z.cake[0], ["About 500 graves were moved for the jail,", "built 1891 to 1895. Tigers did roam here."]],
    [WHAT, Z.home[0], ["Try old maps, old street names", "and the neighbours."]],
  ];
  function note(t) { NOTES.forEach(([a, b, ls]) => { if (t < a || t > b + 0.1) return; g.save(); g.globalAlpha *= pr(t, a, 0.25) * (1 - pr(t, b, 0.1)); g.font = "800 28px Outfit"; const nw = Math.max(...ls.map((s) => g.measureText(s).width)) + 44; rect(540 - nw / 2, 1200, nw, 10 + ls.length * 35, "rgba(27,17,71,.72)", 16); ls.forEach((s, i) => text(s, 540, 1232 + i * 35, 28, C.cream)); g.restore(); }); }

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  function world(t) {
    const TOP = { x: 610, y: 542, w: 40 }; // on the ring, just clear of the brush
    if (t < Z.out[0]) return wall(t);
    if (inside(t, Z.out)) { const k = 1 - pr(t, ...Z.out, E.io); return nest(() => planet(t), () => wall(t), TOP, k, pr(k, 0, 0.3), 8); }
    if (t < Z.night[0]) return planet(t);
    if (inside(t, Z.night)) { const k = pr(t, ...Z.night, E.io); return nest(() => planet(t), () => night(t), TOP, k, pr(k, 0, 0.3), 8); }
    if (t < Z.day[0]) return night(t);
    if (inside(t, Z.day)) return push(() => night(t), () => today(t), pr(t, ...Z.day, E.io), 1, 0);
    if (t < Z.cake[0]) return under(t);
    if (inside(t, Z.cake)) { const k = 1 - pr(t, ...Z.cake, E.io); return nest(() => cake(t), () => under(t), PORT, k, pr(k, 0, 0.3), 8); }
    if (t < Z.home[0]) return cake(t);
    if (inside(t, Z.home)) { const k = pr(t, ...Z.home, E.io); return nest(() => cake(t), () => wall(t - F), PORT, k, pr(k, 0, 0.3), 8); }
    return wall(t - F);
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
