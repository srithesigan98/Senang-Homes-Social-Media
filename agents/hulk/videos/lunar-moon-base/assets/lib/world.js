// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from the-other-14; moon, dog, rover, tower and the rest are new.
// A road sign is hammered into the moon -> NASA's list of three -> panels -> rain -> 50 storeys -> two extra lines -> 12 chargers -> the dog -> out of the moon: it was a condo all along -> back into the moon, loops.
// Every cue is a spoken word (cues.js, written by tools/build.py). The dog hides in every scene before its own.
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

  const GY = 1010, F = Q.film; // the ground line, the length
  // ---------- the cut list ----------
  const Z = {
    light: [at("vo03", 0) - 0.34, 0.55], water: [at("vo04", 0) - 0.3, 0.42], up: [at("vo05", 0) - 0.3, 0.45], ev: [at("vo06", 7) - 0.36, 0.5],
    dog: [at("vo07", 0) - 0.3, 0.42], out: [at("vo08", 0) - 0.42, 0.75], home: [at("vo11", 8) - 0.5, 0.66],
  };
  const LIFT = [at("vo05", 0) + 0.12, at("vo05", 2) + 0.3 - at("vo05", 0) - 0.12]; // the ride up the tower
  // ---------- facts (sources in SCRIPT.md) ----------
  const FLOORS = 50, CHARGERS = 12, METRES = 700;

  // ---------- small things ----------
  const helmet = (x, y, r) => { circ(x, y, r, "rgba(190,230,255,.22)"); g.beginPath(); g.arc(x, y, r, 0, TAU); g.lineWidth = 5; g.strokeStyle = "#EAF6FF"; g.stroke(); g.beginPath(); g.arc(x, y, r * 0.78, Math.PI * 1.08, Math.PI * 1.42); g.lineWidth = 7; g.lineCap = "round"; g.strokeStyle = "rgba(255,255,255,.85)"; g.stroke(); };
  const HEL = { king: [26, -94, 68], goose: [36, -184, 62], hornbill: [44, -138, 90] };
  function naut(kind, x, y, o = {}) { // a bird in space gear: pack, bird, collar, bubble
    const s = o.s || 1, f = o.f || 1, h = HEL[kind], a = o.air || 0;
    at2(x, y - a, () => { if (o.legs !== false && !a) ell(0, 2, 58, 9, "rgba(20,10,60,.28)"); rect(-74, h[1] + 40, 40, 82, "#B9AEEA", 12); rect(-74, h[1] + 40, 40, 26, "#DAD2FA", 12); circ(-54, h[1] + 100, 8, C.coral); }, { sx: s * f, sy: s, r: o.rot || 0 });
    bird(kind, x, y, o); if (o.bare) return;
    at2(x, y - a, () => helmet(...h), { sx: s * f, sy: s, r: o.rot || 0 });
  }
  function dog(x, y, o = {}) { // our own mutt; x, y = between its feet
    const { t = 0, s = 1, f = 1, r = 0, run = 0, look = [0.5, 0], happy = 1, hel = 0, shock = 0, sq = 0, air = 0 } = o, w = Math.sin(t * 17) * 0.42 * happy, m = "#E09A55", d = "#A8622B", l = "#FFE9CC";
    if (!air) ell(x, y + 2, 66 * s, 9 * s, "rgba(20,10,60,.28)");
    at2(x, y - air, () => {
      at2(-52, -66, () => { g.beginPath(); g.moveTo(0, 4); g.quadraticCurveTo(-34, -6, -36, -44); g.lineWidth = 15; g.lineCap = "round"; g.strokeStyle = m; g.stroke(); circ(-36, -44, 9, l); }, { r: w });
      [[-40, 0], [-22, 1.6], [24, 3.1], [42, 4.7]].forEach(([q, p], i) => { const k = run ? Math.sin(t * 20 + p) * 13 * run : 0; line([[q, -34], [q + k, -7]], i % 2 ? m : d, 15); ell(q + k + 4, -5, 11, 7, l); });
      rect(-62, -76, 118, 50, d, 25); rect(-62, -78, 118, 44, m, 22); ell(-18, -70, 26, 12, d, -0.1);
      ell(52, -98, 38, 36, m); ell(84, -86, 25, 17, l); ell(103, -93, 9, 7, C.ink); if (happy > 0.4) ell(84, -68, 8, 13, C.coral, 0.1); line([[70, -76], [84, -73], [100, -78]], C.ink, 4);
      rect(26, -72, 38, 13, C.coral, 6); circ(48, -56, 8, C.yel); eye(64, -108, 11, { look, shock, lid: 0, blink: blink(t, 1.1) }, d); at2(34, -122, () => ell(-4, 24, 15, 31, d, 0.22), { r: 0.12 * Math.sin(t * 9) * (run || 0.3) });
      if (hel) helmet(66, -96, 66);
    }, { sx: s * f * (1 + sq * 0.7), sy: s * (1 - sq), r });
  }
  const puff = (t, a, x, y, n, c = "#FFF6E3", sp = 1) => { const u = (t - a) / 0.7; if (u <= 0 || u >= 1) return; for (let i = 0; i < n; i++) { const q = (i / (n - 1)) * 2 - 1; circ(x + q * (60 + 130 * E.out(u)) * sp, y - Math.sin((1 - Math.abs(q)) * 1.5) * 46 * E.out(u) * sp, (17 + 9 * rnd(i)) * (1 - u) * sp, c); } };
  const spark = (x, y, s, k) => { if (k > 0 && k < 1) at2(x, y, () => poly([[0, -17], [4, -4], [17, 0], [4, 4], [0, 17], [-4, 4], [-17, 0], [-4, -4]], "#FFF"), { s: s * Math.sin(k * Math.PI), r: k * 2 }); };
  const tick = (x, y, r, k) => at2(x, y, () => { circ(0, 4, r, "rgba(27,17,71,.35)"); circ(0, 0, r, "#FFF"); circ(0, 0, r * 0.86, C.mintS); line([[-r * 0.38, r * 0.02], [-r * 0.08, r * 0.32], [r * 0.42, -r * 0.3]], "#FFF", r * 0.2); }, { s: k });
  const bolt = (x, y, s, c) => at2(x, y, () => poly([[3, -16], [-10, 3], [-1, 3], [-4, 16], [10, -4], [1, -4]], c), { s });
  function face(o) { // r = 100 units
    const b = { look: [0, 0], shock: 0, lid: 0, blink: 0, ...o }, op = o.open || 0, m = o.mood || 0;
    [-1, 1].forEach((s) => eye(s * 27, -14, 17, b, o.skin)); [-1, 1].forEach((s) => ell(s * 50, 12, 12, 8, "rgba(255,90,110,.35)")); g.strokeStyle = C.ink; g.lineCap = "round"; g.lineWidth = 5.5;
    if (op > 0.05) { ell(0, 24, 11, 11 * (0.45 + op * 0.75), C.ink); ell(0, 24 + 6 * op, 7, 5 * op, C.coral); } else { g.beginPath(); g.moveTo(-15, 20 - m * 4); g.quadraticCurveTo(0, 20 + m * 13, 15, 20 - m * 4); g.stroke(); }
  }
  const space = (c = ["#1A0D4A", "#6B2FD6"], x = 560, y = 760) => { g.fillStyle = c[0]; g.fillRect(-9000, -9000, 19000, 19000); halo(x, y, [1180, 900, 660, 440], [0.12, 0.24, 0.38, 0.54].map((q) => mix(c[0], c[1], q))); };
  function moonBall(x, y, r, t, o = {}) { // the moon from far away, with a face
    [1.34, 1.17].forEach((q, i) => circ(x, y, r * q, ["rgba(255,241,207,.10)", "rgba(255,241,207,.16)"][i])); circ(x, y, r, "#FFF1CF");
    clip(() => { g.beginPath(); g.arc(x, y, r, 0, TAU); }, () => { [[-0.62, -0.42, 0.2], [0.6, 0.55, 0.24], [-0.5, 0.62, 0.15], [0.66, -0.5, 0.13], [0.05, -0.76, 0.12]].forEach(([a, b, q]) => { circ(x + a * r, y + b * r, q * r, "#E4CFA0"); circ(x + a * r + 0.03 * r, y + b * r + 0.035 * r, q * r * 0.8, "#F0DDB2"); }); g.beginPath(); g.arc(x, y, r * 1.5, 0, TAU); g.arc(x - r * 0.2, y - r * 0.18, r * 1.05, 0, TAU, true); fill("rgba(201,168,120,.55)"); });
    at2(x, y + r * 0.06, () => face({ skin: "#E4CFA0", blink: blink(t, 0.6), mood: 1, ...o }), { s: r / 100 });
  }

  // ---------- on the moon ----------
  const WH = [at("vo01", 2), at("vo01", 5), at("vo01", 6), at("vo01", 7)].map((x) => x + 0.05), SINK = 24; // four blows on the sign, on "moon", "Old", "Klang", "Road"
  const blow = (t) => (t < 0 ? 0 : WH.reduce((m, a) => Math.max(m, 1 - Math.abs(t - a) / 0.09), 0)), swingUp = (t) => { if (t < 0) return 1; const n = WH.find((a) => t < a); if (n === undefined) return 1 - pr(t, WH[3] + 0.2, 0.4, E.io); const p = WH[WH.indexOf(n) - 1], up = p === undefined ? 1 : pr(t, p + 0.03, Math.min(0.2, (n - p) * 0.5)); return up * (1 - pr(t, n - 0.1, 0.1, E.in)); };
  function moonGround(t) {
    const R = 2700, cy = GY + 6 + R; circ(540, cy, R, "#F4E7C6"); circ(540, cy + 16, R, "#E3D2A6"); circ(540, cy + 58, R, "#FFC63A"); circ(540, cy + 72, R, "#FFD45A"); circ(540, cy + 560, R, "#F7B92E"); // grey outside, cheese inside
    [[150, 1290, 62], [420, 1420, 40], [905, 1330, 78], [610, 1590, 92], [250, 1640, 70], [980, 1640, 44], [90, 1480, 30], [760, 1450, 30], [430, 1770, 36], [860, 1810, 60], [120, 1850, 44]].forEach(([x, y, r]) => { circ(x, y, r, "#D98E12"); circ(x + r * 0.08, y + r * 0.1, r * 0.88, "#B96F0A"); });
    [[190, GY + 24, 70, 13], [395, GY + 40, 40, 8], [690, GY + 30, 56, 10], [1000, GY + 46, 60, 11]].forEach(([x, y, a, b]) => { ell(x, y, a, b, "#C9B585"); ell(x, y + b * 0.35, a * 0.88, b * 0.68, "#DCCB9C"); });
  }
  function base(t, dx = 0, duck = 0) { // two glass domes, a corridor, a dish; the small dome ducks when the rocket comes
    at2(858 + dx, GY - 2, () => {
      rect(-196, -46, 120, 46, "#B9AEEA", 10); rect(-196, -46, 120, 16, "#DAD2FA", 8);
      const dome = (x, r, fn) => { g.beginPath(); g.arc(x, 0, r, Math.PI, 0); g.closePath(); fill("rgba(150,225,255,.30)"); clip(() => { g.beginPath(); g.arc(x, 0, r, Math.PI, 0); g.closePath(); }, () => { fn(); [-0.5, 0, 0.5].forEach((q) => { g.beginPath(); g.ellipse(x, 0, Math.abs(q) * r * 1.1 + 1, r, 0, Math.PI, 0); g.lineWidth = 3; g.strokeStyle = "rgba(255,255,255,.4)"; g.stroke(); }); }); g.beginPath(); g.arc(x, 0, r, Math.PI, 0); g.lineWidth = 7; g.strokeStyle = "#EAF6FF"; g.stroke(); g.beginPath(); g.arc(x, 0, r * 0.82, Math.PI * 1.12, Math.PI * 1.36); g.lineWidth = 8; g.strokeStyle = "rgba(255,255,255,.75)"; g.stroke(); rect(x - r - 10, -14, r * 2 + 20, 20, "#8E7FD6", 8); };
      dome(20, 132, () => { rect(-120, -30, 300, 40, "#4CC98C"); tree(-46, -26, 1.15); tree(74, -26, 0.9); rect(-10, -78, 56, 56, C.cream, 6); poly([[-20, -76], [56, -76], [18, -112]], C.coral); rect(10, -50, 18, 28, C.navyL, 3); });
      if (duck < 0.98) at2(0, 0, () => dome(-232, 62, () => { rect(-300, -20, 140, 30, "#4CC98C"); circ(-250, -30, 14, C.coral); circ(-216, -28, 11, C.yel); }), { sy: 1 - duck });
      line([[176, 0], [176, -120]], "#DAD2FA", 9); at2(176, -124, () => { g.beginPath(); g.arc(0, 0, 40, 0.1, Math.PI - 0.1); g.closePath(); fill("#EDE6FF"); line([[0, 6], [0, -26]], "#B9AEEA", 6); circ(0, -30, 7, Math.sin(t * 6) > 0 ? C.coral : C.coralS); }, { r: -0.7 + Math.sin(t * 0.9) * 0.15 });
    }, { s: 0.94 });
  }
  function earthBall(x, y, r, t) {
    circ(x, y, r * 1.2, "rgba(120,210,255,.14)"); circ(x, y, r * 1.09, "rgba(120,210,255,.22)"); circ(x, y, r, "#2C7BE5");
    clip(() => { g.beginPath(); g.arc(x, y, r, 0, TAU); }, () => { ell(x - r * 0.55, y - r * 0.5, r * 0.5, r * 0.3, "#3CC488", 0.5); ell(x + r * 0.62, y + r * 0.1, r * 0.34, r * 0.5, "#3CC488", 0.3); ell(x - r * 0.35, y + r * 0.78, r * 0.55, r * 0.26, "#3CC488", -0.2); [[-0.9, -0.72, 0.42], [0.3, 0.66, 0.44], [0.5, -0.78, 0.34]].forEach(([a, b, s], i) => cloud(x + (a + Math.sin(t * 0.25 + i) * 0.12) * r, y + b * r, s * r / 100, "#EAF5FF")); g.beginPath(); g.arc(x, y, r * 1.5, 0, TAU); g.arc(x - r * 0.2, y - r * 0.18, r * 1.05, 0, TAU, true); fill("rgba(20,40,130,.4)"); });
  }
  function sign(t) { // Jalan Klang Lama, planted on the moon
    const n = t < 0 ? 0 : WH.reduce((m, a) => m + pr(t, a, 0.05), 0), h = t < 0 ? 0 : WH.reduce((m, a) => m + hit(t, a, 0.3), 0), y = 640 + n * SINK - 24, r = 0.05 * Math.sin(t * 46) * h - 0.035 * (1 - n / 4);
    at2(422, GY + 10, () => { g.translate(0, y - GY - 10); [-150, 150].forEach((x) => { rect(x - 11, 90, 22, 372, "#8E7FD6", 4); rect(x - 11, 90, 9, 372, "#DAD2FA", 4); });
      rect(-262, -78, 524, 184, "rgba(20,10,60,.3)", 26); rect(-262, -90, 524, 184, "#FFF", 26); rect(-252, -80, 504, 164, "#1E49C9", 19); rect(-252, -80, 504, 150, "#2B5FE8", 19); text("JALAN KLANG LAMA", 0, -10, 45, "#FFF"); rect(-210, 12, 420, 4, "rgba(255,255,255,.5)", 2); text("OLD KLANG ROAD", 0, 58, 40, C.yelL);
    }, { r });
  }
  function moon(t, mode = "open") {
    const dg = mode === "dog"; space(dg ? ["#1B0F55", "#8A3FE0"] : undefined); stars(70, 0, 980, t, 4); glow(930, 560, 260, "#FF6FA8", 0.16);
    earthBall(dg ? 912 : 880, dg ? 580 : 590, dg ? 84 : 96, t); at2(dg ? 912 : 880, dg ? 586 : 596, () => face({ skin: "#2468C8", blink: blink(t, 1.7), look: [-0.8, 0.4], mood: 0.8, shock: dg ? 0 : 0.5 * blow(t), open: dg ? 0.4 : 0.5 * blow(t) }), { s: dg ? 0.8 : 0.9 });
    moonGround(t);
    if (dg) { base(t, 10); return dogRun(t); }
    // someone's tail in the cheese
    at2(905, 1352, () => { g.beginPath(); g.moveTo(0, 20); g.quadraticCurveTo(10, -30, -14, -66); g.lineWidth = 21; g.lineCap = "round"; g.strokeStyle = "#E09A55"; g.stroke(); circ(-14, -66, 13, "#FFE9CC"); }, { r: Math.sin(t * 13) * 0.4 }); mouse(588, 1604, t);
    base(t, 0, t > 0 ? pr(t, LAND - 0.62, 0.2, E.io) : 0); if (t > 0) rocket(t); sign(t); const up = swingUp(t), hx = 146, hy = GY + 14;
    if (t >= 0) WH.forEach((a) => { puff(t, a, 250, GY + 12, 7, "#FFF6E3", 0.6); puff(t, a, 550, GY + 12, 7, "#FFF6E3", 0.6); [0, 1, 2].forEach((i) => { const u = (t - a) / 0.32; if (u > 0 && u < 1) { const q = -2.2 + i * 0.5; line([[250 + Math.cos(q) * (40 + 60 * u), 540 + Math.sin(q) * (30 + 60 * u)], [250 + Math.cos(q) * (60 + 86 * u), 540 + Math.sin(q) * (50 + 86 * u)]], "#FFF", 8 * (1 - u)); } }); });
    // the hammer goes over its head
    const n = t < 0 ? 0 : WH.reduce((m, a) => m + pr(t, a, 0.05), 0); naut("hornbill", hx, hy, { t, s: 1.04, look: [0.9, t > WH[3] + 0.3 ? -0.2 : -0.7], w: lerp(0.2, -1.2, up), open: t > WH[3] + 0.1 && t < WH[3] + 0.9 ? 0.7 : 0.2 * up, sq: 0.1 * blow(t) });
    at2(hx + 26, hy - 118, () => { rect(-9, -250, 18, 262, "#B8763A", 8); rect(-66, -318, 132, 78, C.coralS, 18); rect(-66, -318, 132, 60, C.coral, 18); rect(-66, -318, 22, 78, C.yel, 8); rect(44, -318, 22, 78, C.yel, 8); }, { r: lerp(0.6 + n * 0.035, -0.4, up), s: 0.94 });
    naut("goose", 690 + Math.sin(t * 0.8) * 10, GY + 8, { t, s: 0.72, f: -1, look: [0.8, -0.3], rot: Math.sin(t * 1.1) * 0.12, air: 116 + 18 * Math.sin(t * 2.1) + (t > 0 ? 300 * (pr(t, LAND - 0.75, 0.6, E.io) - pr(t, L1 - 0.05, 0.35, E.io)) : 0), legs: true, w: 0.6 + Math.sin(t * 5) * 0.5 });
  }
  const LAND = at("vo02", 1) + 0.12;
  function rocket(t) { // our own little rocket brings the list
    const a = LAND - 0.85, u = clamp((t - a) / 0.85); if (t < a) return; const y = lerp(-420, GY + 10, 1 - (1 - u) ** 2.4), burn = 1 - pr(t, LAND, 0.15), sq = 0.08 * hit(t, LAND, 0.4);
    if (t > LAND - 0.3) puff(t, LAND - 0.22, 632, GY + 14, 9, "#FFF6E3", 1); at2(632, y, () => {
      if (burn > 0) { const f = 1 + 0.25 * Math.sin(t * 70); glow(0, 30, 150, C.yel, 0.6 * burn); poly([[-34, -26], [34, -26], [0, 110 * f * burn]], C.coral); poly([[-20, -26], [20, -26], [0, 66 * f * burn]], C.yel); }
      [-1, 1].forEach((s) => poly([[s * 46, -120], [s * 92, -34], [s * 92, 0], [s * 40, -34]], C.coralS)); rect(-34, -40, 68, 20, C.navyL, 6);
      const hull = () => { g.beginPath(); g.moveTo(-48, -34); g.bezierCurveTo(-72, -150, -52, -240, 0, -300); g.bezierCurveTo(52, -240, 72, -150, 48, -34); g.closePath(); }; hull(); fill(C.cream); clip(hull, () => { rect(18, -310, 60, 290, C.creamS); rect(-80, -310, 160, 74, C.coral); rect(18, -310, 60, 74, C.coralS); rect(-80, -74, 160, 14, C.coral); }); circ(0, -168, 39, "#8E7FD6"); circ(0, -168, 31, "#24135A"); clip(() => { g.beginPath(); g.arc(0, -168, 31, 0, TAU); }, () => bird("king", -8, -104, { t, s: 0.62, look: [0.6, 0.3], legs: false }));
    }, { sx: 1 + sq, sy: 1 - sq });
  }
  const mouse = (x, y, t) => at2(x, y, () => { ell(0, 26, 38, 30, "#CFC9EE"); circ(-26, -22, 17, "#CFC9EE"); circ(-26, -22, 10, "#FF9FB4"); circ(22, -24, 17, "#CFC9EE"); circ(22, -24, 10, "#FF9FB4"); circ(0, 0, 30, "#E6E1FB"); [-1, 1].forEach((s) => eye(s * 11, -5, 7.5, { look: [Math.sin(t * 1.3), -0.6], shock: 0, lid: 0, blink: blink(t, 0.3) }, "#CFC9EE")); circ(0, 9, 5, C.coral); const c = Math.sin(t * 14) * 2; poly([[-14, 24 + c], [18, 18 + c], [16, 40 + c], [-12, 40 + c]], "#FFD45A"); circ(4, 31 + c, 4, "#D98E12"); });

  // ---------- the list ----------
  const ROW = (i) => 640 + i * 77, BX = 540, ICON = (i) => ({ x: BX - 288, y: ROW(i) - 58, w: 66 });
  const ico = [
    () => { for (let i = 0; i < 8; i++) at2(0, 0, () => rect(-3, -25, 6, 10, C.yel, 3), { r: i * TAU / 8 }); circ(0, 0, 13, C.yel); },
    () => { g.beginPath(); g.moveTo(0, -22); g.quadraticCurveTo(20, 2, 14, 13); g.arc(0, 8, 15, 0.4, Math.PI - 0.4); g.quadraticCurveTo(-20, 2, 0, -22); fill("#8BE4FF"); },
    () => { poly([[0, -23], [19, -2], [8, -2], [8, 21], [-8, 21], [-8, -2], [-19, -2]], C.mint); },
    () => bolt(0, 0, 1.35, C.yel),
    () => { ell(0, 8, 13, 11, C.cream); [[-15, -6], [-6, -15], [6, -15], [15, -6]].forEach(([x, y]) => ell(x, y, 5, 7, C.cream)); },
  ];
  const NUM = at("vo02", 6) - 0.04;
  function list(t, a, items) { // a sheet on a clipboard that comes up from below. items: [text, icon colour, time it appears, time of its tick]
    const k = pr(t, a, 0.5, E.back); if (k <= 0) return; at2(0, (1 - k) * 760, () => {
      rect(BX - 336, 520, 672, 506, "rgba(20,10,60,.35)", 30); rect(BX - 336, 508, 672, 506, "#A9572A", 30); rect(BX - 336, 508, 672, 40, "#C46C38", 30); rect(BX - 312, 540, 624, 452, "#EFD9BD", 14); rect(BX - 312, 536, 624, 446, C.cream, 14); rect(BX - 92, 484, 184, 58, "#8E7FD6", 16); rect(BX - 92, 484, 184, 22, "#DAD2FA", 12); circ(BX, 500, 9, C.ink);
      for (let i = 0; i < 5; i++) { const y = ROW(i), it = items[i]; rect(BX - 288, y + 36, 576, 3, "#E3CDAE", 2); if (!it) continue; const nk = pr(t, NUM + i * 0.13, 0.25, E.back); if (i < 3 && t < it[2] + 0.1 && nk > 0) at2(BX - 255, y, () => { rect(-33, -33, 66, 62, C.coral, 16); text(String(i + 1), 0, 15, 50, "#FFF"); }, { s: nk }); const q = pr(t, it[2], 0.3, E.back); if (q <= 0) continue;
        at2(BX - 255, y, () => { rect(-33, -30, 66, 62, "rgba(27,17,71,.25)", 16); rect(-33, -33, 66, 62, it[1], 16); at2(0, -2, ico[i]); }, { s: q }); at2(BX - 200, y, () => text(it[0], 0, 17, 50, C.ink, { al: "left" }), { s: q });
        rect(BX + 226, y - 26, 52, 52, "#CDB48F", 12); rect(BX + 232, y - 20, 40, 40, "#FFF", 8); if (it[3] !== undefined && t > it[3]) tick(BX + 252, y - 4, 31, pr(t, it[3], 0.25, E.back)); }
    });
  }
  const L1 = at("vo02", 5) - 0.12, IT = [["LIGHT", C.navyL, at("vo02", 8) - 0.04], ["WATER", "#1787B8", at("vo02", 9) - 0.04], ["ELEVATION", "#24135A", at("vo02", 11) - 0.04]];
  const sheet1 = (t) => { list(t, L1, IT); const k = pr(t, L1 + 0.2, 0.4, E.back); if (k > 0) { bird("king", 966, lerp(1300, GY + 26, k), { t, s: 1.0, f: -1, look: [0.9, 0], w: 0.4 + Math.sin(t * 13) * 0.3 }); at2(966, lerp(1300, GY + 26, k), () => helmet(...HEL.king), { sx: -1 }); } };
  const L2 = at("vo06", 0) - 0.2, sheet2 = (t) => { list(t, L2, [...IT.map((q, i) => [q[0], q[1], 0, L2 + 0.3 + i * 0.13]), ["CHARGERS", C.coral, at("vo06", 3) - 0.02], ["? ? ?", "#C2476A", at("vo06", 5)]]); const k = pr(t, L2 + 0.15, 0.4, E.back); if (k > 0) { const y = lerp(1300, GY + 26, k), wr = clamp((t - at("vo06", 3)) / 0.7) * (t < at("vo06", 6) ? 1 : 0); bird("king", 966, y, { t, s: 1.0, f: -1, look: [0.9, 0.1], w: 0.1 + Math.sin(t * 22) * 0.3 * wr }); at2(966, y, () => helmet(...HEL.king), { sx: -1 }); at2(884 + Math.sin(t * 30) * 7 * wr, y - 86 + Math.cos(t * 23) * 5 * wr, () => { rect(-9, -64, 18, 70, C.yel, 4); poly([[-9, 4], [9, 4], [0, 24]], C.cream); rect(-9, -76, 18, 16, C.coral, 5); }, { r: 0.7 }); } };

  // ---------- light ----------
  const SOL = at("vo03", 5), PAN = at("vo03", 6), DAY = at("vo03", 1) - 0.1;
  const blocks = (list, y, a, b) => list.forEach(([x, w, h], i) => { rect(x - w / 2, y - h, w, h + 30, i % 2 ? a : b, 7); rect(x + w * 0.22, y - h, w * 0.28, h + 30, "rgba(20,10,80,.16)", 7); for (let r = 0; r < Math.floor((h - 30) / 36); r++) for (let c = 0; c < 3; c++) rect(x - w * 0.36 + c * w * 0.26, y - h + 24 + r * 36, w * 0.14, 18, "rgba(255,255,255,.42)", 2); });
  function panel(x, y, w, t, i) {
    const k = pr(t, SOL - 0.1 + i * 0.09, 0.5, E.back), p = pr(t, PAN + 0.02 + i * 0.08, 0.3, E.back); rect(x - 10, y - 116, 20, 116, "#8E7FD6", 5); rect(x - 10, y - 116, 8, 116, "#DAD2FA", 5); rect(x - 46, y - 14, 92, 18, "#6C5CC0", 8);
    at2(x, y - 168, () => { const h = lerp(26, 176, k); rect(-w / 2 - 6, -h / 2 + 4, w + 12, h + 6, "rgba(20,10,60,.3)", 14); rect(-w / 2 - 6, -h / 2 - 6, w + 12, h + 12, "#EAF6FF", 14); clip(() => box(-w / 2, -h / 2, w, h, 9), () => { rect(-w / 2, -h / 2, w, h, "#1E49C9"); rect(-w / 2, -h / 2, w, h * 0.5, "#2B5FE8"); [1, 2, 3].forEach((q) => rect(-w / 2 + (w / 4) * q - 2, -h / 2, 4, h, "#8BB4FF")); [1, 2].forEach((q) => rect(-w / 2, -h / 2 + (h / 3) * q - 2, w, 4, "#8BB4FF")); const s = mod((t - PAN) * 0.9 + i * 0.12, 1.6) * w * 1.6 - w; poly([[s, -h], [s + 46, -h], [s - 40, h], [s - 86, h]], "rgba(255,255,255,.3)"); });
      if (k > 0.8) { at2(0, 6, () => { [-1, 1].forEach((s) => { circ(s * 30, -4, 19, "#FFF"); circ(s * 30 + 5, -8, 11, C.ink); circ(s * 30 + 9, -12, 3.4, "#FFF"); }); g.beginPath(); g.arc(0, 18, 20, 0.35, Math.PI - 0.35); g.lineWidth = 7; g.lineCap = "round"; g.strokeStyle = "#FFF"; g.stroke(); }); if (p > 0) at2(0, lerp(-190, 0, p), () => { [-1, 1].forEach((s) => { rect(s * 31 - 28, -24, 56, 42, C.ink, 13); poly([[s * 31 - 16, -18], [s * 31 - 2, -18], [s * 31 - 12, 10], [s * 31 - 22, 10]], "rgba(255,255,255,.35)"); }); rect(-10, -16, 20, 9, C.ink); }); }
    }, { r: lerp(0, 0.1, k) });
  }
  function light(t) {
    const d = pr(t, DAY, 0.75, E.io), SX = 850, SYY = lerp(1130, 640, pr(t, Z.light[0] + 0.1, 0.9, E.out));
    const sceneL = (day) => {
      if (day) { g.fillStyle = "#1E6FD9"; g.fillRect(-20, -20, W + 40, H + 40); halo(SX, SYY, [1200, 940, 700, 480, 300], [0.12, 0.26, 0.42, 0.6, 0.8].map((q) => mix("#1E6FD9", "#8BE4FF", q))); [[120, 560, 0.7, 12], [470, 610, 0.5, -9], [660, 520, 0.42, 8]].forEach(([x, y, s, v]) => cloud(x + v * (t - 8), y, s, "rgba(255,255,255,.95)")); blocks([[60, 130, 260], [205, 110, 170], [350, 130, 330], [500, 110, 210], [650, 130, 290], [800, 120, 180], [960, 140, 250]], GY, "#5AA4F2", "#4A90E6"); }
      else { space(); stars(60, 0, 980, t, 8); [[180, 90, 34], [520, 130, 40], [900, 110, 30]].forEach(([x, a, b]) => ell(x, GY, a, b, "#5A3AB8")); }
      sun(SX, SYY, 78, t, day);
      if (day) { rect(-20, GY, W + 40, 1000, "#F2E6FF"); rect(-20, GY, W + 40, 16, "#FFF"); rect(-20, GY + 60, W + 40, 14, "#CDBEF0"); } else { rect(-20, GY, W + 40, 1000, "#8E7FD6"); rect(-20, GY, W + 40, 16, "#B9AEEA"); }
    };
    sceneL(false); if (d > 0) clip(() => { g.beginPath(); g.arc(SX, SYY, d * 1750, 0, TAU); }, () => sceneL(true));
    [196, 528, 860].forEach((x, i) => panel(x, GY + 4, 268, t, i));
    naut("hornbill", 362, GY + 8, { t, s: 0.72, look: [0.8, -0.6], w: t > PAN ? -0.9 + Math.sin(t * 12) * 0.3 : 1.6, open: t > PAN ? 0.6 : 0 });
    // the home underneath: someone is asleep on the sofa
    rect(-20, 1084, W + 40, 900, mix("#4A2A9E", "#F08C6A", d)); rect(-20, 1084, W + 40, 12, "rgba(20,10,60,.25)"); rect(90, 1300, 300, 250, C.cream, 16); clip(() => box(106, 1316, 268, 218, 8), () => { rect(106, 1316, 268, 218, mix("#24135A", "#8BE4FF", d)); circ(300, 1380, 30, "#FFF6DC"); cloud(180, 1470, 0.55, mix("#4A2A9E", "#FFFFFF", d)); }); rect(234, 1316, 10, 218, C.cream);
    rect(-20, 1760, W + 40, 240, mix("#331A78", "#C2563F", d)); rect(520, 1560, 440, 130, "#24938F", 34); rect(480, 1650, 520, 126, "#35B8AE", 30); [500, 940].forEach((x) => rect(x, 1770, 30, 26, "#7A3B12", 6)); sleeper(736, 1656, t);
  }
  const sun = (x, y, r, t, day) => { glow(x, y, r * 3, "#FFE08A", 0.6); at2(x, y, () => { for (let i = 0; i < 12; i++) at2(0, 0, () => rect(-9, -r * 1.55, 18, r * 0.36 + (i % 2) * 12, C.yel, 9), { r: i * TAU / 12 }); }, { r: t * 0.6 }); circ(x, y, r, C.yelS); circ(x - r * 0.05, y - r * 0.06, r * 0.93, C.yel); at2(x, y, () => face({ skin: C.yelS, look: [-0.8, 0.4], mood: 1, blink: blink(t, 0.2), open: day ? 0.4 : 0 }), { s: r / 100 }); };
  const sleeper = (x, y, t, dream = 1) => { const b = Math.sin(t * 2.4) * 4; ell(x - 10, y - 30 - b * 0.5, 118, 46 + b, "#A8622B"); ell(x - 10, y - 34 - b, 114, 42 + b, "#E09A55"); g.beginPath(); g.moveTo(x - 110, y - 26); g.quadraticCurveTo(x - 160, y - 20, x - 150, y + 6); g.lineWidth = 18; g.lineCap = "round"; g.strokeStyle = "#E09A55"; g.stroke(); circ(x + 92, y - 36, 42, "#E09A55"); ell(x + 128, y - 22, 28, 18, "#FFE9CC"); ell(x + 150, y - 30, 10, 8, C.ink); ell(x + 72, y - 30, 16, 32, "#A8622B", 0.3); line([[x + 98, y - 46], [x + 108, y - 41], [x + 118, y - 46]], C.ink, 5); if (dream) [0, 1, 2].forEach((i) => { const q = mod(t * 0.45 + i / 3, 1); at2(x + 150 + q * 50, y - 90 - q * 120, () => text("z", 0, 0, 38 + q * 28, C.cream), { a: Math.sin(q * Math.PI) }); }); };

  // ---------- water ----------
  const RAIN = at("vo04", 2), LEVEL = (t) => lerp(1700, 1400, pr(t, RAIN - 0.4, 1.7, E.io));
  function water(t) {
    g.fillStyle = "#0E5C86"; g.fillRect(-20, -20, W + 40, H + 40); halo(540, 700, [1180, 900, 660, 440], ["#126A95", "#187AA5", "#208CB5", "#2B9EC5"]); blocks([[70, 140, 230], [230, 110, 320], [860, 120, 300], [1010, 140, 220]], GY, "#1B7DAA", "#176F9A");
    for (let i = 0; i < 90; i++) { const v = 1500 + rnd(i) * 500, x = rnd(i * 3 + 1) * 1180 - 50, y = 640 + mod(rnd(i * 5 + 2) * 600 + t * v, 380); line([[x, y], [x - 6, y + 34]], i % 3 ? "rgba(190,240,255,.75)" : "rgba(255,255,255,.85)", 5); }
    const cb = Math.sin(t * 2) * 8; [[90, 640, 1.4], [1000, 648, 1.4]].forEach(([x, y, s]) => cloud(x - cb, y, s, "#7FA9D6")); at2(540 + cb, 662, () => { cloud(0, 0, 1.62, "#EAF5FF"); at2(16, -30, () => face({ skin: "#C9DDF2", look: [0, 0.9], mood: 1, open: 0.5 + 0.2 * Math.sin(t * 9), blink: blink(t, 0.9) }), { s: 0.86 }); });
    // the roof: a wide funnel, a pipe, a tank
    const my = 792, wob = Math.sin(t * 7) * 5; poly([[262, my], [818, my], [600, 938], [480, 938]], "#8E7FD6"); poly([[262, my], [600, my], [540, 938], [480, 938]], "#B9AEEA"); clip(() => { g.beginPath(); g.ellipse(540, my, 278, 34, 0, 0, TAU); }, () => { ell(540, my, 278, 34, "#4A3AA0"); ell(540, my + 9 + wob * 0.4, 262, 28, "#35C6F0"); ell(520, my + 5 + wob * 0.4, 190, 13, "#8BE4FF"); }); g.beginPath(); g.ellipse(540, my, 278, 34, 0, 0, TAU); g.lineWidth = 12; g.strokeStyle = "#EDE6FF"; g.stroke();
    for (let i = 0; i < 9; i++) { const u = mod(t * 2.3 + rnd(i), 1), x = 330 + rnd(i * 7) * 420; if (u < 0.6) [-1, 1].forEach((s) => circ(x + s * 34 * u, my - 6 - 60 * u + 90 * u * u, 6 * (1 - u), "#DDF7FF")); }
    rect(-20, GY, W + 40, 90, "#C9DDF2"); rect(-20, GY, W + 40, 16, "#FFF"); rect(-20, 1084, W + 40, 900, "#0A3F66"); rect(-20, 1084, W + 40, 12, "rgba(10,5,50,.3)");
    rect(498, 930, 84, 420, "#8E7FD6"); rect(498, 930, 34, 420, "#B9AEEA"); [960, 1090, 1220].forEach((y) => rect(486, y, 108, 24, "#DAD2FA", 8)); rect(486, 1330, 108, 30, "#DAD2FA", 8);
    // the tank and who is in it
    const lv = LEVEL(t), wave = (x) => lv + Math.sin(x * 0.018 + t * 5) * 9 + Math.sin(x * 0.03 - t * 7) * 5; rect(110, 1296, 860, 560, "#062C4D", 44); clip(() => box(132, 1318, 816, 516, 30), () => { rect(510, 1318, 60, lv - 1300, "#8BE4FF"); g.beginPath(); g.moveTo(100, 1900); for (let x = 100; x <= 980; x += 20) g.lineTo(x, wave(x)); g.lineTo(980, 1900); g.closePath(); fill("#1FA9DE"); g.beginPath(); g.moveTo(100, 1900); for (let x = 100; x <= 980; x += 20) g.lineTo(x, wave(x) + 60); g.lineTo(980, 1900); g.closePath(); fill("#1788C4"); for (let i = 0; i < 14; i++) { const u = mod(t * 0.9 + rnd(i), 1); circ(540 + (rnd(i * 3) - 0.5) * 220, lerp(1830, lv + 10, u), 5 + rnd(i) * 9, "rgba(255,255,255,.4)"); } });
    g.lineWidth = 14; g.strokeStyle = "#CFEFFF"; box(121, 1307, 838, 538, 38); g.stroke(); rect(160, 1340, 22, 440, "rgba(255,255,255,.18)", 11); rect(498, 1296, 84, 40, "#DAD2FA", 8);
    at2(790, wave(790) + 34, () => { ell(0, 0, 96, 30, C.coral); ell(0, -8, 74, 18, C.coralS); dog(-10, 22, { t, s: 0.9, look: [-0.8, -0.6], happy: 1 }); ell(0, 18, 96, 22, C.coral); [-1, 0, 1].forEach((q) => rect(q * 56 - 12, 2, 24, 34, "#FFF", 6)); }, { r: Math.sin(t * 5) * 0.06 });
    at2(290, wave(290) + 6, () => { ell(0, -18, 54, 30, C.yel); circ(34, -58, 28, C.yel); ell(66, -54, 20, 9, C.bill); eye(40, -64, 8, { look: [0.4, 0], shock: 0, lid: 0, blink: blink(t, 2) }, C.yelS); ell(-10, -22, 26, 15, C.yelS); }, { r: Math.sin(t * 5 + 1) * 0.1 });
    bird("king", 772, my + 4, { t, s: 0.92, f: -1, look: [0.6, 0.8], w: 0.2 + Math.sin(t * 16) * 0.5, open: 0.6 }); naut("goose", 156, GY + 8, { t, s: 0.95, look: [0.4, -1], w: -0.9 + Math.sin(t * 13) * 0.4, open: 0.8, sq: 0.05 * Math.sin(t * 13) }); naut("hornbill", 952, GY + 8, { t, s: 0.86, f: -1, look: [0.7, -0.4], w: 1.8 });
  }

  // ---------- the tower, 50 storeys counted in the code ----------
  function tower(x, y, w, rh, t, o = {}) { // y = ground, rh = one storey
    const top = y - FLOORS * rh, u = w / 170, from = o.lo || 0, to = o.hi || FLOORS;
    rect(x - w / 2, top, w, FLOORS * rh, "#EDE6FF", [16 * u, 16 * u, 0, 0]); rect(x + w * 0.27, top + 6 * u, w * 0.23, FLOORS * rh - 6 * u, "#CDBEF0", [0, 12 * u, 0, 0]); rect(x - w / 2, top + 8 * u, 6 * u, FLOORS * rh - 8 * u, "#FFF", 3);
    for (let f = from; f < to; f++) { const fy = y - (f + 1) * rh; // floor f+1
      if (f === 0) { rect(x - w * 0.42, fy + rh * 0.12, w * 0.84, rh * 0.88, C.navy); continue; } if (f < 11) { rect(x - w * 0.44, fy + rh * 0.3, w * 0.88, rh * 0.4, "#A99BE0", 2); continue; } if (f === 11) { rect(x - w * 0.5, fy + rh * 0.1, w, rh * 0.8, "#4CC98C"); continue; }
      for (let c = 0; c < 5; c++) { const on = rnd(f * 7 + c * 3 + 1) > 0.42; rect(x - w * 0.42 + c * w * 0.175, fy + rh * 0.18, w * 0.13, rh * 0.56, on ? C.yel : C.navyL, rh * 0.06); } rect(x - w * 0.5, fy + rh * 0.84, w, rh * 0.12, "#B9AEEA"); }
    if (!o.noTop) { rect(x - w * 0.3, top - 12 * u, w * 0.6, 14 * u, "#8E7FD6", 4 * u); g.lineWidth = 5 * u; at2(x, top - 34 * u, () => { circ(0, 0, 24 * u, C.yel); circ(9 * u, -6 * u, 20 * u, o.sky || "#241263"); }); }
  }

  // ---------- elevation ----------
  const RH = 72, RISE = FLOORS * RH - 372, climb = (t) => pr(t, LIFT[0], LIFT[1], E.io), storey = (t) => (t < LIFT[0] ? 0 : Math.round(clamp((climb(t) * RISE + 300 * climb(t)) / (RISE + 300)) * FLOORS));
  function elevation(t) {
    const k = climb(t), cy = RISE * k, a = clamp((k - 0.25) / 0.7), v = clamp((climb(t + 0.03) - climb(t - 0.03)) * 9); g.fillStyle = mix("#1E6FD9", "#1A0D4A", a); g.fillRect(-20, -20, W + 40, H + 40); halo(540, 760, [1180, 900, 660, 440], [0.12, 0.26, 0.42, 0.6].map((q) => mix(mix("#1E6FD9", "#1A0D4A", a), mix("#8BE4FF", "#6B2FD6", a), q)));
    if (a > 0.3) { g.save(); g.globalAlpha *= clamp((a - 0.3) / 0.5); stars(80, 0, 1900, t, 12); g.restore(); }
    const mp = lerp(-900, 640, k); if (mp > -300) moonBall(900, mp, 118, t, { look: [-0.8, 0.3], open: k > 0.95 ? 0.6 : 0 });
    g.save(); g.translate(0, cy); // the world slides down
    if (cy < 1000) { blocks([[60, 150, 420], [215, 120, 300], [880, 130, 380], [1010, 150, 280]], GY, "#5AA4F2", "#4A90E6"); soil(t, ["#4CC98C", "#2F9E6C", "#5A2FB0", "#43208C"], 2); rect(-20, GY, W + 40, 40, "#4CC98C"); bone(300, 1480, 1, 0.4); bone(800, 1640, 0.8, -0.5); [[250, 1], [860, 1.2], [60, 1.1]].forEach(([x, s]) => tree(x, GY + 4, s)); }
    [[120, 500, 1.2], [960, 200, 1], [70, -200, 1], [1000, -620, 1.4], [150, -900, 1.1], [930, -1300, 0.9]].forEach(([x, y, s], i) => cloud(x + Math.sin(t + i) * 10, y, s, "rgba(255,255,255,.92)"));
    const lo = clamp(Math.floor((GY - (1960 - cy)) / RH), 0, FLOORS), hi = clamp(Math.ceil((GY + 40 + cy) / RH), 0, FLOORS); tower(560, GY, 400, RH, t, { lo, hi, sky: "#2A1470" });
    [10, 20, 30, 40, 50].forEach((n) => { const y = GY - n * RH + RH / 2; if (y + cy > -80 && y + cy < 2000) tag(String(n), 818, y + 6, 46, C.coral, "#FFF"); });
    // who lives on 47?
    const wy = GY - 46 * RH; if (wy + cy < 2000 && wy + cy > -200) { rect(410, wy - 72, 148, 84, C.cream, 10); clip(() => box(418, wy - 64, 132, 68, 6), () => { rect(418, wy - 64, 132, 68, "#24938F"); dog(462, wy + 64, { t, s: 0.98, look: [0.6, -0.4] }); }); }
    g.restore();
    const sw = Math.sin(t * 3.1) * 7, y = lerp(870, 800, k) - 14 * v, top = GY - FLOORS * RH + cy; [96, 268].forEach((x) => line([[x, Math.max(-20, Math.min(top - 30, y - 130))], [x + sw, y]], "#EAF6FF", 5)); if (top > 0) { rect(60, top - 44, 330, 16, "#8E7FD6", 8); }
    at2(182 + sw, y, () => { naut("goose", 40, 0, { t, s: 0.84, look: [0.5, -0.9], w: 0.5 + Math.sin(t * 15) * 0.4, legs: false, open: v > 0.3 ? 0.8 : 0.2, shock: 0.6 * v }); naut("hornbill", -44, 4, { t, s: 0.88, look: [0.8, -0.8], w: 1.4, legs: false, open: k > 0.97 ? 0.7 : 0.2 }); rect(-122, -36, 244, 66, C.coralS, 12); rect(-122, -36, 244, 52, C.coral, 12); [-80, -20, 40].forEach((x) => poly([[x, -36], [x + 34, -36], [x + 10, 16], [x - 24, 16]], C.yel)); }, { r: sw * 0.004 });
    if (v > 0.15) for (let i = 0; i < 12; i++) { const x = rnd(i + 3) * W, yy = mod(rnd(i * 5) * 2200 + cy * 1.5, 2200) - 100; line([[x, yy], [x, yy + 160 * v]], "rgba(255,255,255,.35)", 5); }
  }

  // ---------- twelve chargers ----------
  const N12 = at("vo06", 7), ROV = at("vo06", 11), PLUG = ROV + 0.1, SLOT = (i) => [94 + (i % 6) * 178, i < 6 ? 748 : GY + 4], ON = (i) => N12 + 0.02 + i * ((at("vo06", 9) - N12) / 11), lit = (t) => [...Array(CHARGERS).keys()].filter((i) => t >= ON(i)).length;
  const car = (x, y, s, c, cs, t, i) => at2(x, y, () => { ell(0, 2, 70, 8, "rgba(10,5,50,.35)"); g.beginPath(); g.moveTo(-40, -42); g.quadraticCurveTo(-30, -78, 0, -78); g.quadraticCurveTo(30, -78, 42, -42); g.closePath(); fill(cs); g.beginPath(); g.moveTo(-30, -44); g.quadraticCurveTo(-24, -69, -3, -69); g.lineTo(-3, -44); g.closePath(); fill("#BDF0FF"); g.beginPath(); g.moveTo(5, -69); g.quadraticCurveTo(24, -67, 32, -44); g.lineTo(5, -44); g.closePath(); fill("#BDF0FF"); rect(-66, -48, 132, 34, c, 16); rect(-66, -26, 132, 12, cs, 6); [-38, 38].forEach((q) => { circ(q, -14, 15, C.ink); circ(q, -14, 7, "#CFC9EE"); }); eye(50, -38, 7, { look: [0.3, -0.4], shock: 0, lid: 0, blink: blink(t, i) }, cs); }, { s });
  function charger(x, y, t, i) { const a = ON(i), on = t >= a, h = hit(t, a, 0.35); at2(x, y, () => { if (on) glow(0, -78, 95, C.mint, 0.5); rect(-29, -8, 58, 10, "#8E7FD6", 4); rect(-23, -124, 46, 118, on ? C.cream : "#6C5CC0", 12); rect(8, -124, 15, 118, on ? C.creamS : "#5A4AB0", [0, 12, 12, 0]); rect(-16, -114, 32, 44, on ? C.mintS : "#2A1C6E", 7); bolt(0, -92, 1.1, on ? "#FFF" : "#5A4AB0"); }, { s: 1 + 0.22 * h }); }
  function rover(x, y, t, roll, o = {}, crew) {
    at2(x, y, () => { ell(0, 2, 130, 11, "rgba(10,5,50,.35)"); line([[-84, -66], [-84, -168]], "#DAD2FA", 8); at2(-84, -172, () => { g.beginPath(); g.arc(0, 0, 38, 0.1, Math.PI - 0.1); g.closePath(); fill(C.yel); circ(0, -16, 6, C.coral); line([[0, 0], [0, -14]], "#B9AEEA", 5); }, { r: -0.6 });
      if (crew) crew(); else dog(-34, -48, { t, s: 0.8, look: [0.7, -0.2], hel: 1 }); if (!crew) naut("hornbill", 34, -52, { t, s: 0.7, look: [0.9, 0], legs: false, w: 0.2, open: 0.4 });
      rect(-116, -76, 232, 32, "#EDE6FF", 14); rect(-116, -56, 232, 14, "#B9AEEA", 7); rect(68, -106, 40, 34, C.coral, 8); circ(112, -62, 10, C.yelL); [-72, 0, 72].forEach((q) => { circ(q, -30, 32, C.ink); circ(q, -30, 23, "#8FA0E8"); for (let i = 0; i < 4; i++) at2(q, -30, () => rect(-3, -23, 6, 46, C.ink), { r: roll + i * Math.PI / 4 }); circ(q, -30, 7, C.cream); });
    }, { s: o.s || 1 });
  }
  function park(t) {
    g.fillStyle = "#1B1558"; g.fillRect(-20, -20, W + 40, H + 40); halo(540, 760, [1100, 820, 580], ["#211A68", "#292079", "#33288C"]);
    [[500, 748], [762, GY + 4]].forEach(([a, b]) => { rect(-20, a, W + 40, b - a, "#3A2F9A"); rect(-20, a, W + 40, 18, "#241C70"); [5, 183, 361, 539, 717, 895, 1073].forEach((x) => { rect(x - 5, a + 18, 10, b - a - 18, "#2E2586"); rect(x - 5, b - 46, 10, 34, C.yel); }); [94, 450, 806].forEach((x) => { rect(x + 30, a + 18, 120, 9, "#BDF0FF", 4); poly([[x + 34, a + 28], [x + 146, a + 28], [x + 200, b], [x - 20, b]], "rgba(190,240,255,.07)"); }); });
    rect(-20, 748, W + 40, 16, "#CDBEF0"); rect(-20, GY + 4, W + 40, 16, "#CDBEF0"); [...Array(CHARGERS).keys()].forEach((i) => charger(SLOT(i)[0] - 46, SLOT(i)[1], t, i));
    [[0, C.coral, C.coralS], [2, C.yel, C.yelS], [4, C.mint, C.mintS], [5, "#7FD8FF", "#35A6E8"]].forEach(([i, c, cs]) => { const [x, y] = SLOT(i); car(x + 32, y, 0.88, c, cs, t, i); if (t > ON(i) + 0.1) { g.beginPath(); g.moveTo(x - 30, y - 60); g.quadraticCurveTo(x - 24, y - 12, x - 18, y - 34); g.lineWidth = 5; g.strokeStyle = C.mint; g.stroke(); } });
    const [px] = SLOT(8), k = pr(t, N12 + 0.35, PLUG - N12 - 0.4, E.out), x = lerp(-190, px + 168, k); rover(x, GY + 4, t, x / 32, { s: 0.98 });
    if (t > PLUG - 0.05) { const q = pr(t, PLUG - 0.05, 0.16), A = [px - 22, GY - 66], B = [px + 82, GY - 54]; g.beginPath(); g.moveTo(...A); g.quadraticCurveTo((A[0] + B[0]) / 2, GY + 4, lerp(A[0], B[0], q), lerp(A[1], B[1], q)); g.lineWidth = 9; g.lineCap = "round"; g.strokeStyle = C.mint; g.stroke(); [0, 1, 2, 3].forEach((i) => spark(B[0] + [-26, 18, 34, -4][i], B[1] + [-28, -34, 6, 26][i], 1.4, (t - PLUG - i * 0.05) / 0.45)); }
    soil(t, ["#2A2078", "#241A6C", "#1F1560", "#180F50"], 2); // wires, and a bone that somebody has smelled
    for (let i = 6; i < 12; i++) { const x0 = SLOT(i)[0] - 46, on = t >= ON(i); g.beginPath(); g.moveTo(x0, GY + 20); g.bezierCurveTo(x0, 1290, 540, 1240, 540, 1420); g.lineWidth = 9; g.strokeStyle = on ? C.mint : "#3A2F9A"; g.stroke(); } const all = lit(t) / 12; rect(400, 1410, 280, 330, "#5A4AB0", 30); rect(420, 1430, 240, 290, "#140D45", 20); rect(500, 1392, 80, 24, "#5A4AB0", 8); clip(() => box(432, 1442, 216, 266, 14), () => { const h = 266 * all; rect(432, 1708 - h, 216, h, C.mintS); rect(432, 1708 - h, 216, 12, C.mint); }); bolt(540, 1575, 5, "#FFF"); bone(190, 1560, 1.1, 0.4); bone(900, 1660, 0.9, -0.5);
  }
  const bone = (x, y, s, r, c = "#EFDDFB") => at2(x, y, () => { line([[-54, 0], [54, 0]], c, 17); [[-60, -11], [-60, 11], [60, -11], [60, 11]].forEach(([a, b]) => circ(a, b, 14, c)); }, { s, r });
  function soil(t, c, seed = 1) { rect(-20, GY + 20, W + 40, 2000, c[1]); rect(-20, GY + 20, W + 40, 46, c[0]); g.beginPath(); g.moveTo(-20, GY + 190); g.quadraticCurveTo(300, GY + 150, 560, GY + 196); g.quadraticCurveTo(820, GY + 240, W + 20, GY + 180); g.lineTo(W + 20, H + 20); g.lineTo(-20, H + 20); fill(c[2]); g.beginPath(); g.moveTo(-20, GY + 560); g.quadraticCurveTo(340, GY + 610, 640, GY + 550); g.quadraticCurveTo(860, GY + 510, W + 20, GY + 570); g.lineTo(W + 20, H + 20); g.lineTo(-20, H + 20); fill(c[3]); for (let i = 0; i < 30; i++) ell(rnd(i + 40 * seed) * W, GY + 260 + rnd(i * 3 + 9 * seed) * 620, 9 + rnd(i) * 15, 6 + rnd(i * 2) * 8, "rgba(220,190,255,.12)", rnd(i) * 3); }

  // ---------- the dog ----------
  const DOG = at("vo07", 3), TOO = at("vo07", 6);
  function dogRun(t) { // long, slow hops after a floating bone
    const t0 = Z.dog[0], T = 0.62, u = (t - t0) / T, n = Math.floor(u), k = u - n, X = (q) => -150 + q * 205, x = lerp(X(n), X(n + 1), k), y = 235 * 4 * k * (1 - k), land = E.out(clamp(k / 0.16)) < 1 && u > 0.3 ? 1 - k / 0.16 : 0;
    const bx = Math.min(x + 240, 830), by = 690 + Math.sin(t * 2.6) * 26; bone(bx + 6, by, 0.86, t * 1.4, "#FFF6E3");
    for (let q = 0; q < n + 1; q++) puff(t, t0 + q * T, X(q), GY + 14, 7, "#FFF6E3", 0.7);
    dog(x, GY + 14, { t, s: 1.62, look: [0.9, -0.5], hel: 1, run: 0.8, air: y, r: lerp(-0.2, 0.2, k), sq: 0.12 * land });
    naut("king", 72, GY + 20, { t, s: 0.8, look: [0.9, -0.4], w: -0.8 + Math.sin(t * 16) * 0.5, open: 0.7 }); naut("goose", 1000, GY + 22, { t, s: 0.8, f: -1, look: [0.9, -0.4], w: -0.8 + Math.sin(t * 14) * 0.5, open: 0.6 }); mouse(588, 1604, t);
    [[300, 1490], [840, 1700]].forEach(([a, b], i) => bone(a, b, 0.7, i ? -0.4 : 0.5, "#FFF6E3"));
  }

  // ---------- out of the moon ----------
  const MN = { x: 238, y: 676, r: 150 }, MR = { x: MN.x - 42, y: MN.y - 74, w: 84 }, LUN = at("vo08", 4), KLS = at("vo08", 5), MID = at("vo09", 0) - 0.06, NOT = at("vo10", 8), REAL = at("vo10", 5), TX = 590;
  function polaroid(t) { // the developer's best-known job
    const k = pr(t, KLS, 0.4, E.back) * (1 - pr(t, MID - 0.05, 0.25, E.in)); if (k <= 0) return; at2(896, 688, () => { rect(-150, -172, 300, 356, "rgba(20,10,60,.35)", 14); rect(-150, -182, 300, 356, "#FFF", 14); clip(() => box(-130, -162, 260, 236, 6), () => { rect(-130, -162, 260, 236, "#8BE4FF"); blocks([[-90, 60, 190], [-22, 50, 226], [48, 58, 170], [106, 54, 214]], 40, "#5AA4F2", "#7663E0"); rect(-130, 16, 260, 60, "#36288C"); g.beginPath(); g.ellipse(0, 18, 122, 66, 0, Math.PI, 0); g.closePath(); fill(C.cream); [-70, -24, 24, 70].forEach((q) => rect(q - 14, -22, 28, 40, C.navyL, [14, 14, 0, 0])); const tx = lerp(-330, 60, pr(t, KLS + 0.15, 1.6, E.out)); rect(tx, 28, 230, 40, C.coral, 14); rect(tx, 54, 230, 14, C.coralS, 6); [18, 62, 106, 150].forEach((q) => rect(tx + q, 34, 30, 16, "#BDF0FF", 4)); }); text("KL SENTRAL", 0, 134, 42, C.ink); }, { s: k, r: 0.07 + Math.sin(t * 2) * 0.012 });
  }
  function midvalley(t) {
    const k = pr(t, MID, 0.55, E.back); if (k <= 0) return; g.save(); g.beginPath(); g.rect(-20, -20, W + 40, GY + 26); g.clip(); at2(930, GY + 6 + (1 - k) * 420, () => { rect(-128, -96, 256, 100, "#FF9A86", 10); rect(-128, -96, 256, 18, "#FFC2B0", 8); rect(-60, -290, 74, 220, "#7663E0", 8); rect(-10, -290, 24, 220, "#5C4AC4", 8); rect(34, -224, 76, 150, "#8E7FD6", 8); rect(86, -224, 24, 150, "#6C5CC0", 8); for (let r = 0; r < 5; r++) for (let c = 0; c < 2; c++) rect(-52 + c * 22, -272 + r * 34, 13, 18, C.yelL, 2); for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) rect(42 + c * 22, -206 + r * 34, 13, 18, C.yelL, 2); [-104, -52, 0, 52].forEach((q, i) => rect(q, -66, 42, 66, i % 2 ? "#BDF0FF" : C.cream, 5)); at2(0, -112, () => tag("MID VALLEY CITY", 0, 0, 30, C.ink, "#FFF")); }); g.restore();
    const L = pr(t, at("vo09", 1), 0.7, E.io), x0 = TX + 92, x1 = 872; if (L > 0) { const y = 670; line([[x0, y - 24], [x0, y + 24]], C.yel, 8); g.save(); g.setLineDash([2, 22]); line([[x0, y], [lerp(x0, x1, L), y]], C.yel, 9); g.restore(); if (L > 0.98) line([[x1 + 6, y - 24], [x1 + 6, y + 24]], C.yel, 8); tag("700 m", (x0 + x1) / 2, y - 52, 44, C.yel, C.ink, { s: pr(t, at("vo09", 1) + 0.35, 0.3, E.back) }); }
  }
  function street(t) {
    space(["#160B42", "#5A2BC8"], 300, 700); stars(80, 0, 960, t, 21); const u = t + 0; if (u < 0) t = t + F; // same clock at the end of the film
    moonBall(MN.x, MN.y, MN.r, t, { look: t > NOT - 0.1 && t < NOT + 1.3 ? [Math.sin((t - NOT) * 11) * 0.9, 0.4] : [0.7, 0.5], shock: 0.8 * hit(t, NOT, 1.4), open: t > NOT && t < NOT + 0.7 ? 0.8 : 0 });
    blocks([[60, 130, 190], [210, 120, 130], [370, 130, 170], [760, 120, 210], [900, 130, 170], [1040, 110, 260]], GY, "#33208C", "#2A1A7C");
    rect(-20, GY + 6, W + 40, 900, "#1C6660"); rect(-20, GY + 6, W + 40, 50, "#2C8C7A"); soil(t, ["#2C8C7A", "#1C6660", "#2F1A74", "#22115A"], 3); rect(-20, GY + 4, W + 40, 20, "#2C8C7A"); bone(230, 1420, 1, 0.3); poly([[830, 1610], [870, 1556], [910, 1610], [870, 1682]], C.mint); poly([[870, 1556], [910, 1610], [870, 1682]], C.mintS); at2(520, 1560, () => { circ(0, 0, 60, "#FFC63A"); circ(-18, -14, 15, "#D98E12"); circ(22, 14, 19, "#D98E12"); circ(16, -28, 9, "#D98E12"); });
    [[60, 0.9], [440, 0.8], [1040, 0.95]].forEach(([x, s]) => tree(x, GY + 10, s, "#237A66", "#175A50")); if (t > LUN - 0.05) glow(TX, 700, 420, "#FFE9B8", 0.22); polaroid(t);
    const bo = 0.05 * hit(t, LUN, 0.5) + 0.035 * hit(t, REAL, 0.4); at2(TX, GY + 8, () => tower(0, 0, 168, 9.1, t, { sky: "#33208C" }), { sx: 1 + bo, sy: 1 - bo }); rect(TX - 66, GY - 414, 132, 74, "#EDE6FF", 12); at2(TX, GY - 372, () => face({ skin: "#CDBEF0", blink: blink(t, 0.4), mood: 1, look: t > MID && t < MID + 2.6 ? [0.8, 0.2] : t > NOT - 0.1 && t < NOT + 1 ? [-0.9, 0] : [0, 0.2], open: hit(t, LUN, 1.6) > 0.1 || hit(t, REAL, 1.2) > 0.2 ? 0.6 : 0 }), { s: 0.78 });
    midvalley(t); if (t > LUN) confetti(t, LUN, TX, 560, 46, { vx: 620, vy: 520, seed: 3, life: 1.3 }); if (t > REAL) confetti(t, REAL, TX, 560, 30, { vx: 520, vy: 480, seed: 9, life: 1.1 });
    // the mouse shows how near it is
    if (t > MID) { const k = pr(t, MID + 0.25, 1.9, E.io), x = lerp(TX - 10, 842, k), s = pr(t, MID, 0.35, E.back) * 0.74; for (let i = 0; i < 4; i++) { const q = mod(t * 2.4 + i / 4, 1); if (k > 0.02 && k < 0.96) circ(x - 96 - q * 70, GY + 46 - q * 26, 13 * (1 - q), "rgba(255,246,227,.7)"); } rover(x, GY + 60 - 4 * Math.abs(Math.sin(t * 13)) * (k < 0.98 ? 1 : 0), t, x / 24, { s }, () => { at2(24, -118, () => mouse(0, 0, t), { s: 1.35 }); line([[-30, -70], [-30, -178]], "#DAD2FA", 7); poly([[-30, -178], [-112 + Math.sin(t * 9) * 6, -156], [-30, -130]], C.yel); }); }
    // helmets off
    const off = pr(t, NOT - 0.05, 0.4, E.out), A = [152, GY + 18], jump = 34 * Math.abs(Math.sin((t - REAL) * 9)) * clamp(1 - (t - REAL) / 0.8) * (t > REAL ? 1 : 0); bird("hornbill", A[0], A[1], { t, s: 0.98, look: t > NOT ? [0.3, -1] : [0.8, -0.3], shock: 0.8 * hit(t, NOT, 1.5), open: t > NOT && t < NOT + 0.8 ? 0.8 : t > LUN && t < LUN + 0.7 ? 0.6 : 0.1, w: off > 0 ? -0.9 : 1.7, air: jump }); { const h = HEL.hornbill, s = 0.98; q = pr(t, NOT + 0.25, 0.45, E.io); helmet(lerp(A[0] + h[0] * s, 62, q), lerp(A[1] - jump + h[1] * s - 96 * off, GY - 38, q * q), lerp(h[2] * s, 58, q)); }
    dog(362, GY + 20, { t, s: 0.92, f: t > MID && t < NOT ? 1 : -1, look: [0.6, -0.4], hel: 0, air: jump * 0.8 }); bird("king", 466, GY + 22, { t, s: 0.66, look: [0.6, -0.4], w: 0.6 + Math.sin(t * 9) * 0.3, air: jump * 1.1 }); bird("goose", 708, GY + 22, { t, s: 0.74, f: t > MID ? 1 : t > KLS ? 1 : -1, look: [0.7, -0.5], w: t > KLS && t < MID ? -0.8 : 1.7, open: t > KLS && t < KLS + 1 ? 0.5 : 0 });
  }

  // ---------- fixed on screen: titles, small print, the ask ----------
  function button(t) {
    const c = at("vo11", 0), l = at("vo11", 1), f = at("vo11", 6), gone = 1 - pr(t, Z.home[0] + 0.02, 0.2, E.in), k = pr(t, c - 0.05, 0.4, E.back) * gone, p = hit(t, l, 0.4); if (k <= 0) return;
    at2(540, 362, () => { rect(-392, -62, 784, 142, "#8E2340", 44); at2(0, 12 * p, () => { rect(-392, -74, 784, 138, C.coral, 44); rect(-366, -65, 732, 18, "rgba(255,255,255,.22)", 9); text("Comment “LUNAR”", 0, 22, 80, "#FFF", { sh: C.coralS }); }); }, { s: k * (1 + 0.05 * p) });
    const q = pr(t, f - 0.05, 0.35, E.back) * gone; if (q > 0) at2(540, 474, () => text("and follow senanghomes", 0, 14, 46, C.yel, { sh: C.ink }), { s: q });
  }
  function heads(t) {
    const one = (a, b, s, size, c, sub, sc, { p = 0, ss = 50, tk = 0, bg = 0 } = {}) => { if (t < a - 0.05 || t >= b) return; const k = a <= 0 ? 1 : pr(t, a - 0.05, 0.3, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in); if (bg > 0) { g.save(); g.globalAlpha *= bg; at2(540, 374, () => rect(-424, -112, 848, 226, C.ink, 40), { s: k * o }); g.restore(); } at2(540, ss > 80 ? 334 : 352, () => { text(s, 0, 28, size, c, { sh: C.ink }); if (tk > 0) { const w = g.measureText(s).width / 2; tick(w + 62, -14, 40, tk); } }, { s: k * o * (1 + 0.16 * p) }); if (sub) at2(540, ss > 80 ? 458 : 440, () => text(sub, 0, 14, ss, sc, { sh: C.ink }), { s: k * o }); };
    const w = (v, i) => at(v, i) - 0.02, n = storey(t), c12 = lit(t), E50 = at("vo05", 2) + 0.3;
    if (t > F - 0.36) return one(F - 0.31, 99, "A MOON BASE ON", 92, C.cream, "OLD KLANG ROAD?", C.yel, { ss: 96 });
    one(0, w("vo02", 0), "A MOON BASE ON", 92, C.cream, "OLD KLANG ROAD?", C.yel, { ss: 96, p: t < 0.3 ? 0 : 0.2 * Math.max(...WH.map((a) => hit(t, a, 0.3))) });
    one(w("vo02", 0) + 0.03, Z.light[0] + 0.12, "A MOON BASE NEEDS", 84, C.cream, t < w("vo02", 6) ? null : "3 THINGS", C.yel, { ss: 96, p: 0.3 * hit(t, at("vo02", 6), 0.3) });
    one(Z.light[0] + 0.3, Z.water[0] + 0.12, "LIGHT", 138, C.yel, t < SOL - 0.05 ? null : "solar panels", C.cream, { ss: 60, tk: pr(t, PAN + 0.1, 0.3, E.back) });
    one(Z.water[0] + 0.25, Z.up[0] + 0.12, "WATER", 138, C.yel, t < RAIN - 0.05 ? null : "rainwater harvesting", C.cream, { ss: 60, tk: pr(t, at("vo04", 4), 0.3, E.back) });
    one(Z.up[0] + 0.26, L2 + 0.05, "ELEVATION", 124, C.yel, n < 1 ? "ground floor" : `${n} storeys`, C.cream, { ss: 76, tk: pr(t, E50 + 0.1, 0.3, E.back), p: 0.25 * hit(t, E50, 0.4), bg: 1 - pr(climb(t), 0.95, 0.05) });
    one(L2 + 0.1, Z.ev[0] + 0.12, "PAST THE LIST", 110, C.cream);
    one(Z.ev[0] + 0.28, Z.dog[0] + 0.12, c12 < 2 ? "1 EV CHARGER" : `${c12} EV CHARGERS`, 108, C.yel, t < ROV - 0.05 ? null : "one for the rover", C.cream, { ss: 60, p: 0.5 * hit(t, ON(11), 0.4) });
    one(at("vo07", 0) - 0.02, w("vo07", 3), "AND YES", 130, C.cream); one(w("vo07", 3) + 0.02, Z.out[0] + 0.15, "THE DOG TOO", 122, C.yel, "pets are allowed", C.cream, { ss: 60, p: hit(t, TOO, 0.4) });
    one(at("vo08", 0), LUN - 0.04, "IT'S A CONDO", 116, C.cream); one(LUN, MID - 0.04, "LUNAR", 134, C.yel, t < KLS ? null : "by the developer behind KL Sentral", C.cream, { ss: 52, p: hit(t, LUN, 0.4) });
    one(MID, w("vo10", 0) - 0.04, `WITHIN ${METRES} M`, 122, C.yel, "of Mid Valley City", C.cream, { ss: 60 });
    one(w("vo10", 0), at("vo11", 0) - 0.08, "THE BASE IS REAL", 100, C.cream, t < at("vo10", 6) - 0.05 ? null : "JUST NOT ON THE MOON", C.yel, { ss: 80.5, p: 0.4 * hit(t, REAL, 0.4) });
  }
  const NOTES = [
    [0.25, at("vo02", 0) - 0.05, ["Cartoon, not to scale."], 1],
    [at("vo02", 0), Z.light[0], ["From a 2021 NASA article on its planned Artemis Base Camp.", "We are not connected to NASA."], 1],
    [Z.light[0] + 0.4, Z.water[0], ["Solar panels are one of the building's features.", "Cartoon, not the real layout."]],
    [Z.water[0] + 0.35, Z.up[0], ["Rainwater harvesting is one of the building's features."], 2],
    [Z.up[0] + 0.6, L2, ["Cartoon, not the real design."], 2],
    [Z.ev[0] + 0.4, Z.dog[0], ["The condo gets 12 EV charging bays. Moon rover not included."], 2],
    [Z.dog[0] + 0.35, Z.out[0], ["Pets are allowed under DBKL's pet-keeping guideline.", "Check it for your own pet first."], 1],
    [LUN, MID - 0.1, ["MRCB led the group that built KL Sentral.", "Lunar is still under construction. Cartoon, not the real design."]],
    [MID + 0.15, at("vo10", 0) - 0.1, ["Straight-line distance, from the developer's brochure.", "The walk or drive is longer."]],
  ];
  function note(t) { NOTES.forEach(([a, b, ls, dark]) => { if (t < a || t > b + 0.1) return; g.save(); g.globalAlpha *= pr(t, a, 0.25) * (1 - pr(t, b, 0.1)); if (dark === 2) { g.font = "800 27px Outfit"; const w = Math.max(...ls.map((s) => g.measureText(s).width)) + 36; rect(540 - w / 2, 1198, w, 14 + ls.length * 34, "rgba(27,17,71,.86)", 12); } ls.forEach((s, i) => text(s, 540, 1230 + i * 34, 27, dark === 1 ? "#4A2A06" : C.cream, dark ? {} : { sh: "rgba(10,2,40,.75)", d: 2 })); g.restore(); }); }

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  function portal(inner, k) { // the moon in the night sky is the window: k 1 = we stand on it, 0 = we look at it from the street
    const s0 = MR.w / W, z = Math.exp(Math.log(1 / s0) * k), fx = MR.x / (1 - s0), fy = MR.y / (1 - s0), a = pr(k, 0.1, 0.34);
    g.save(); g.translate(fx, fy); g.scale(z, z); g.translate(-fx, -fy); street(portal.t);
    if (a > 0) clip(() => { g.beginPath(); g.arc(MN.x, MN.y, MN.r, 0, TAU); }, () => { g.translate(MR.x, MR.y); g.scale(s0, s0); g.globalAlpha *= a; inner(); }); g.restore();
  }
  function world(t) {
    portal.t = t;
    if (t < Z.light[0]) { moon(t); return sheet1(t); }
    if (inside(t, Z.light)) { const k = pr(t, ...Z.light, E.io); return nest(() => { moon(t); sheet1(t); }, () => light(t), ICON(0), k, pr(k, 0, 0.3), 12); }
    if (t < Z.water[0]) return light(t);
    if (inside(t, Z.water)) return push(() => light(t), () => water(t), pr(t, ...Z.water, E.io), 1, 0);
    if (t < Z.up[0]) return water(t);
    if (inside(t, Z.up)) return push(() => water(t), () => elevation(t), pr(t, ...Z.up, E.io), 0, -1);
    if (t < Z.ev[0]) { elevation(t); return sheet2(t); }
    if (inside(t, Z.ev)) { const k = pr(t, ...Z.ev, E.io); return nest(() => { elevation(t); sheet2(t); }, () => park(t), ICON(3), k, pr(k, 0, 0.3), 12); }
    if (t < Z.dog[0]) return park(t);
    if (inside(t, Z.dog)) return push(() => park(t), () => moon(t, "dog"), pr(t, ...Z.dog, E.io), 1, 0);
    if (t < Z.out[0]) return moon(t, "dog");
    if (inside(t, Z.out)) return portal(() => moon(t, "dog"), 1 - pr(t, ...Z.out, E.io));
    if (t < Z.home[0]) return street(t);
    if (inside(t, Z.home)) return portal(() => moon(t - F), pr(t, ...Z.home, E.io));
    return moon(t - F); // time below zero runs into the first frame
  }
  const scene = (t) => { world(t); heads(t); note(t); button(t); };
  // motion blur only while the camera travels: 16 sub-frames over a 180-degree shutter
  const FAST = [...Object.values(Z), [LIFT[0] + LIFT[1] * 0.25, LIFT[1] * 0.5]];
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
