// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from trx-vs-merdeka-118.
// Tug on a little planet -> 25 to 1 -> the whole planet, 178 towers sprout -> the race by year -> 2023 -> today -> a room with a view -> planet (follow) -> loops.
// In the race one floor is one skyscraper. Every cue is a spoken word (cues.js, written by tools/build.py).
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

  // ---------- the cut list ----------
  const Z = { up: [at("vo03", 0) - 0.32, 0.55], down: [at("vo04", 0) - 0.32, 0.55], room: [at("vo08", 0) - 0.32, 0.5], out: [at("vo09", 0) - 0.4, 0.5], loop: [Q.film - 0.55, 0.55] };
  const T0 = at("vo02", 0) - 0.1, T25 = at("vo02", 3), T1 = at("vo02", 5), ASK = at("vo05", 0) - 0.12, HIT = at("vo06", 0), T22 = at("vo06", 5), NOW = at("vo07", 0) - 0.08;
  const RUN = [Z.down[0] + Z.down[1] - 0.05, fin("vo04") - 0.1]; // the years 2000 to 2022 run here

  // ---------- data ----------
  const COL = { h: [C.mint, C.mintS, "#C9FFEC", "#0F6B5C"], o: [C.yel, C.yelS, "#FFE9A8", "#7A3B12"], m: ["#C9B6F5", "#8E6BE0", "#EDE4FF", "#4A2391"] };
  const year = (t) => (t < RUN[0] ? 1999 : t < HIT ? lerp(1999, 2022, pr(t, RUN[0], RUN[1] - RUN[0], E.lin)) : t < NOW ? 2022 + pr(t, HIT - 0.02, 0.45, E.back) : lerp(2023, 2026, pr(t, NOW, 0.7)));
  const val = (y, i) => { const a = clamp(Math.floor(y), 1999, 2025) - 1999, k = y - 1999 - a; return lerp(Q.data[a][i], Q.data[a + 1][i], k); };
  const shown = (y, i) => Q.data[clamp(Math.floor(y + 0.02), 1999, 2026) - 1999][i];
  // every tower in the order it was finished: 26 before 2000, then 178
  const SEQ = Q.data.flatMap((d, i) => ["h", "o", "m"].flatMap((k, j) => Array(d[j] - (i ? Q.data[i - 1][j] : 0)).fill(k)));

  // ---------- a tower with a face: one floor is one skyscraper ----------
  function face(w, o, body) {
    const b = { look: [0, 0], shock: 0, lid: 0, blink: 0, ...o }, r = w * 0.115, my = -26 * (w / 170);
    [-1, 1].forEach((s) => eye(s * w * 0.2, -56 * (w / 170), r, b, body));
    const m = o.mood || 0, op = o.open || 0; g.lineWidth = w * 0.035; g.strokeStyle = C.ink; g.lineCap = "round";
    if (op > 0.05) { ell(0, my + 6, w * 0.075, w * 0.075 * (0.4 + op * 0.7), C.ink); ell(0, my + 6 + w * 0.03 * op, w * 0.045, w * 0.03 * op, C.coral); }
    else { g.beginPath(); g.moveTo(-w * 0.1, my - m * 5); g.quadraticCurveTo(0, my + m * 14, w * 0.1, my - m * 5); g.stroke(); }
  }
  function tower(k, x, y, n, f, o = {}) {
    const [m, s, l, dk] = COL[k], w = o.w || 170, h = n * f, u = w / 170, lean = o.lean || 0;
    g.save(); g.translate(x, y); g.transform(1, 0, -lean, 1, 0, 0);
    rect(-w / 2, -h, w, h + 60, m); rect(w / 2 - w * 0.2, -h, w * 0.2, h + 60, s); rect(-w / 2, -h, w * 0.07, h + 60, l);
    if (h > 0) clip(() => box(-w / 2 - 14, -h, w + 28, h), () => { for (let i = 0; i < Math.ceil(n); i++) { // counted from the ground up
      const t0 = -(i + 1) * f, wh = f * (f > 9 ? 0.56 : 0.5), wy = t0 + f * 0.22;
      if (k === "h") { [0, 1, 2].forEach((c) => rect(-w * 0.38 + c * w * 0.25, wy, w * 0.17, wh, (i * 3 + c) % 4 === 1 ? "#FFF1B8" : dk, f > 9 ? 3 : 0)); if (f > 9) rect(-w * 0.41, wy + wh - f * 0.08, w * 0.73, f * 0.14, l, 2); }
      else if (k === "o") { rect(-w * 0.4, wy, w * 0.68, wh, i % 5 === 2 ? "#FFF6D8" : C.navy, f > 9 ? 3 : 0); if (f > 9) [-0.18, 0.04].forEach((c) => rect(c * w, wy, 4, wh, m)); }
      else rect(-w * 0.34, wy, w * 0.56, wh, dk, 0);
      if (f <= 9) rect(-w / 2, t0, w, Math.max(f * 0.16, 0.6), s);
    } });
    g.translate(0, -h);
    if (o.arms) o.arms.forEach(([ax, ay], i) => { const sx = (i ? 1 : -1) * w * 0.44; g.beginPath(); g.moveTo(sx, -26 * u); g.quadraticCurveTo((sx + ax) / 2, (ay - 26 * u) / 2 + 26 * u, ax, ay); g.lineWidth = 17 * u; g.lineCap = "round"; g.strokeStyle = s; g.stroke(); circ(ax, ay, 15 * u, C.cream); });
    const sq = o.sq || 0; g.scale(1 + sq * 0.5, 1 - sq);
    if (k === "h") { rect(38 * u, -140 * u, 24 * u, 44 * u, C.coralS, 3 * u); poly([[-104 * u, -84 * u], [0, -146 * u], [104 * u, -84 * u]], C.coral); poly([[0, -146 * u], [104 * u, -84 * u], [40 * u, -84 * u]], C.coralS); }
    else if (k === "o") { rect(-5 * u, -146 * u, 8 * u, 56 * u, C.navyL, 3); circ(-1 * u, -146 * u, 8 * u, C.coral); rect(-58 * u, -104 * u, 34 * u, 18 * u, C.navy, 4); rect(22 * u, -110 * u, 42 * u, 24 * u, C.navy, 4); }
    else { g.beginPath(); g.arc(0, -84 * u, w * 0.36, Math.PI, 0); g.closePath(); fill(l); }
    rect(-w * 0.55, -90 * u, w * 1.1, 92 * u, m, 16 * u); rect(w * 0.55 - w * 0.2, -90 * u, w * 0.2, 92 * u, s, 14 * u); rect(-w * 0.55, -92 * u, w * 1.1, 14 * u, l, 7 * u);
    face(w, o, k === "o" ? C.yelS : s);
    if (k === "o" && !o.bare) { poly([[-12 * u, -2], [12 * u, -2], [7 * u, 14 * u], [-7 * u, 14 * u]], C.coralS); poly([[-7 * u, 14 * u], [7 * u, 14 * u], [15 * u, 62 * u], [0, 80 * u], [-15 * u, 62 * u]], C.coral); }
    g.restore();
  }
  const blink = (t, s) => { const c = (t + s) % 2.9; return c < 0.14 ? Math.sin((c / 0.14) * Math.PI) : 0; };

  // ---------- the open air: sky, sun, city, ground. z 1 = at street level, smaller = higher up ----------
  const GY = 1030, RB = 2640, PR = 350, PC = 1149, PY = PC - PR;
  function sky(t, z, tint, tk, sun = 1) {
    const base = mix(mix("#170B45", "#1F56B8", (z - 0.2) / 0.8), tint, tk); g.fillStyle = base; g.fillRect(-20, -20, W + 40, H + 40);
    const hi = mix(mix("#7A3FE4", "#58C8FF", (z - 0.2) / 0.8), tint === "#0A4A6E" ? "#2FC9B8" : tint === "#2A1578" ? "#7A4BF0" : "#FF7A9C", tk);
    halo(530, 660, [1120, 880, 660, 460, 300], [0.1, 0.2, 0.31, 0.43, 0.56].map((q) => mix(base, hi, q)));
    g.save(); g.globalAlpha *= clamp(1.25 - z); stars(80, 20, 1100, t, 5); g.restore();
    if (sun > 0) { g.save(); g.globalAlpha *= sun; glow(530, 660, 330, "#FFE9B8", 0.55); circ(530, 660, 118, "#FFE9B8"); circ(530, 660, 92, "#FFF6DC"); g.restore(); }
  }
  const rays = (t, x, y, c) => at2(x, y, () => { for (let i = 0; i < 18; i += 2) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 1900, (i / 18) * TAU, ((i + 1) / 18) * TAU); g.closePath(); fill(c); } }, { r: t * 0.14 });
  const LAYERS = [[1, "#7B4BD6"], [0.933, "#5A2FB0"], [0.818, "#43208C"], [0.667, "#33166F"]];
  function planet(cx, cy, r) {
    LAYERS.forEach(([k, c], i) => { circ(cx, cy, r * k, c); if (!i) { g.beginPath(); g.arc(cx, cy, r * 0.994, 0, TAU); g.lineWidth = r * 0.012; g.strokeStyle = "#A47CF0"; g.stroke(); } });
    at2(cx, cy, () => { const q = r / 350;
      for (let i = 0; i < 44; i++) { const a = rnd(i + 3) * TAU, d = r * lerp(0.4, 0.9, rnd(i * 3 + 1)); ell(Math.cos(a) * d, Math.sin(a) * d, (4 + rnd(i) * 7) * q, (3 + rnd(i * 2) * 4) * q, "rgba(220,190,255,.13)", rnd(i) * 3); }
      [[1, 0], [2.2, 1], [3.95, 2], [5.45, 1]].forEach(([a, w]) => at2(Math.cos(a) * r * 0.74, Math.sin(a) * r * 0.74, () => {
        if (w === 0) { g.beginPath(); for (let b = 0; b < 13; b += 0.25) { const d = 1 + b * 1.7; g[b ? "lineTo" : "moveTo"](Math.cos(b) * d, Math.sin(b) * d); } g.lineWidth = 5; g.lineCap = "round"; g.strokeStyle = "#D9B6F0"; g.stroke(); }
        else if (w === 1) { line([[-22, 0], [22, 0]], "#EFDDFB", 7); [[-24, -5], [-24, 5], [24, -5], [24, 5]].forEach(([x, y]) => circ(x, y, 6, "#EFDDFB")); }
        else { poly([[-15, 0], [0, -20], [15, 0], [0, 25]], C.mint); poly([[0, -20], [15, 0], [0, 25]], C.mintS); }
      }, { s: q, r: a })); });
  }
  const CITY = [[-420, 150], [-300, 250], [-190, 180], [-60, 300], [40, 210], [130, 340], [230, 190], [330, 280], [430, 230], [540, 320], [640, 200], [740, 300], [850, 220], [960, 330], [1060, 190], [1170, 270], [1290, 170], [1420, 240]];
  function air(t, z) { // things that fall away as the race climbs
    const c3 = mix("#5A3DB0", "#8FD0FF", (z - 0.2) / 0.8), c1 = mix("#2E1C6E", "#3E7BD6", (z - 0.2) / 0.8), c2 = mix("#291865", "#3570CB", (z - 0.2) / 0.8), P2 = (x, y) => [540 + (x - 540) * z, GY + y * z];
    CITY.forEach(([x, h], i) => { const [px, py] = P2(x, -h); rect(px, py, 92 * z, (h + 160) * z, i % 2 ? c1 : c2, 8 * z); });
    [[40, -500, 0.8, 7], [1010, -430, 0.9, -7], [-260, -640, 1.2, 8], [1420, -700, 1.1, -9], [-500, -1050, 1.7, 14], [420, -1220, 1.5, -10], [1500, -1080, 1.9, 12], [900, -1560, 1.6, -9], [-300, -1650, 1.5, 10]].forEach(([x, y, s, v]) => { const [px, py] = P2(x + v * t, y); cloud(px, py, s * lerp(z, 1, 0.12), c3); });
  }
  const flag = (x, y, len, ang, c, cs, t) => at2(x, y, () => { rect(-4, -len, 8, len, C.cream, 4); at2(0, -len + 4, () => { const f = Math.sin(t * 9) * 5, d = ang < 0 ? -1 : 1; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(34 * d, 8 + f, 70 * d, 2 - f); g.lineTo(66 * d, 44 - f); g.quadraticCurveTo(34 * d, 50 + f, 0, 44); g.closePath(); fill(c); g.beginPath(); g.moveTo(0, 30); g.quadraticCurveTo(34 * d, 37 + f, 67 * d, 32 - f); g.lineTo(66 * d, 44 - f); g.quadraticCurveTo(34 * d, 50 + f, 0, 44); g.closePath(); fill(cs); }); circ(0, -len, 8, C.yel); }, { r: ang });

  // ---------- the tug and the race, one scene ----------
  function race(t, bg = true) {
    const y = year(t), tug = 1 - pr(t, T0, 0.4, E.io), late = t >= Z.down[0], off = pr(t, T25 - 0.05, 0.42, E.back), one = pr(t, T0 + 0.1, 0.45, E.io);
    const nh = late ? val(y, 0) : lerp(6, 1, one), no = late ? val(y, 1) : lerp(6, 25, off), nm = late ? val(y, 2) : 0;
    const f = lerp(Math.min(16, 400 / Math.max(nh, no)), 30, tug), z = late ? clamp(f / 16, 0.2, 1) : 1;
    const ask = pr(t, ASK, 0.3) * (1 - pr(t, HIT - 0.02, 0.12)), won = pr(t, HIT, 0.3) * (1 - pr(t, NOW, 0.4)), slam = hit(t, HIT + 0.04, 0.5);
    if (bg) { sky(t, z, ask > won ? "#A3246B" : "#0A4A6E", Math.max(ask, won), 1 - Math.max(ask, won) * 0.9); if (ask > 0) { g.save(); g.globalAlpha *= ask; rays(t, 530, 660, "rgba(255,255,255,.07)"); g.restore(); } if (won > 0) { g.save(); g.globalAlpha *= won; rays(t * 2, 530, 660, "rgba(255,255,255,.1)"); g.restore(); } }
    // who pulls: offices on "offices", homes on "homes"
    const pull = (pr(t, at("vo01", 3) - 0.05, 0.22, E.back) * (1 - pr(t, at("vo01", 6) - 0.05, 0.25, E.io)) * 74 - pr(t, at("vo01", 6) - 0.05, 0.25, E.back) * 70 + Math.sin(t * 7.5) * 13) * tug;
    const cam = 1 + 0.06 * ask, sx = Math.sin(t * 70) * 11 * slam, sy = Math.cos(t * 61) * 9 * slam;
    g.save(); g.translate(540 + sx, 900 + sy); g.scale(cam, cam); g.translate(-540, -900);
    air(t, z);
    const xh = lerp(370, 236, tug) + pull * 0.45, xo = lerp(690, 844, tug) + pull * 0.45, hy = GY - 176, hh = nh * f, oh = no * f, shake = Math.sin(t * 46) * 3 * ask;
    const lead = no - nh, up = clamp((oh - hh) / 160, -1, 1), cheer = won || (t > NOW ? 1 : 0), wave = Math.sin(t * 13);
    const LH = -0.2 * tug - 0.0012 * pull * tug, LO = 0.2 * tug - 0.0012 * pull * tug;
    // hands: on the rope while they tug, up in the air for the side that has just won
    const hand = (x, lean, h, hx, dy) => [hx - x - lean * h, hy + dy - (GY - h)];
    const aH = tug > 0.02 ? [hand(xh, LH, hh, xh + 112, 4), hand(xh, LH, hh, xh + 160, 0)] : cheer ? [[-118, -92 + wave * 14], [118, -92 - wave * 14]] : [[-112, 26], [112, 26 - 20 * ask]];
    const aO = tug > 0.02 ? [hand(xo, LO, oh, xo - 160, 0), hand(xo, LO, oh, xo - 112, 4)] : late && !cheer && lead > 3 ? [[-114, -70 + wave * 10], [112, 16]] : [[-112, 30], [112, 30]];
    tower("o", xo + shake, GY, no, f, { lean: LO, look: tug > 0.02 ? [-0.9, 0.1] : t < Z.up[0] ? [-0.9, 0.9] : [-0.9, up * 0.9], lid: late && y < 2020 && !cheer ? 0.32 : 0, shock: cheer ? 0.7 : 0.6 * ask, open: tug > 0.02 ? 0.25 + 0.2 * Math.sin(t * 7.5) : cheer ? 0.8 : 0, mood: ask ? -0.4 : 0.9, blink: blink(t, 1.1), arms: aO, sq: 0.12 * hit(t, T25 + 0.3, 0.3) });
    tower("h", xh - shake, GY, nh, f, { lean: LH, look: tug > 0.02 ? [0.9, 0.1] : [0.9, -up * 0.9], shock: t > T25 && t < Z.up[0] ? pr(t, T25, 0.2) : 0.5 * ask, open: tug > 0.02 ? 0.25 - 0.2 * Math.sin(t * 7.5) : cheer ? 1 : t > T25 && t < Z.up[0] ? 0.7 : 0, mood: cheer ? 1 : -0.7, blink: blink(t, 0), arms: aH, sq: 0.1 * hit(t, HIT, 0.4) });
    if (nm > 0) { // mixed towers take no side, so theirs is the referee
      const a = late ? clamp(lead / 8, -1, 1) * 0.42 * (ask ? 1 - ask : 1) + ask * Math.sin(t * 9) * 0.3 : 0, side = a < 0, mh = nm * f;
      flag(530, GY - mh - 60, 118, a, side ? C.mint : C.yel, side ? C.mintS : C.yelS, t);
      tower("m", 530, GY, nm, f, { w: 74, look: [side ? -0.9 : 0.9, -0.6], blink: blink(t, 2), mood: 0.2, shock: 0.4 * ask });
    }
    if (tug > 0.02) { // rope and flag
      g.save(); g.globalAlpha *= clamp(tug * 1.6 - 0.6 + (t < T0 ? 1 : 0)); const a = [xh + 112, hy + 4], b = [xo - 112, hy + 4], mx = 540 + pull * 1.5;
      line([[a[0] - 60, a[1] + 26], a, [mx, hy + 3 + Math.sin(t * 30) * 2], b, [b[0] + 60, b[1] + 26]], "#8A4A1E", 17); line([[a[0] - 60, a[1] + 23], [a[0], a[1] - 3], [mx, hy + Math.sin(t * 30) * 2], [b[0], b[1] - 3], [b[0] + 60, b[1] + 23]], "#E0A15E", 9);
      [[xh + 112, 4], [xh + 160, 0], [xo - 160, 0], [xo - 112, 4]].forEach(([x, d]) => circ(x, hy + d, 17, C.cream));
      rect(mx - 13, hy - 16, 26, 34, C.coralS, 6); const f2 = Math.sin(t * 9) * 5; poly([[mx - 30, hy + 16], [mx + 30, hy + 16], [mx + 24 + f2, hy + 96], [mx + f2, hy + 76], [mx - 24 + f2, hy + 96]], C.coral); poly([[mx, hy + 16], [mx + 30, hy + 16], [mx + 24 + f2, hy + 96], [mx + f2, hy + 76]], C.coralS); g.restore();
    }
    planet(540, GY + RB * z, RB * z);
    at2(540, GY, () => { // buried under the street
      for (let i = 0; i < 30; i++) ell((rnd(i + 40) - 0.5) * 1300, 300 + rnd(i * 3 + 9) * 640, 9 + rnd(i) * 17, 6 + rnd(i * 2) * 9, "rgba(220,190,255,.14)", rnd(i) * 3);
      at2(-300, 470, () => { g.beginPath(); for (let b = 0; b < 15; b += 0.2) { const d = 6 + b * 4.2; g[b ? "lineTo" : "moveTo"](Math.cos(b) * d, Math.sin(b) * d); } g.lineWidth = 14; g.lineCap = "round"; g.strokeStyle = "#D9B6F0"; g.stroke(); });
      at2(270, 440, () => { line([[-60, 0], [60, 0]], "#EFDDFB", 18); [[-66, -12], [-66, 12], [66, -12], [66, 12]].forEach(([x, y]) => circ(x, y, 15, "#EFDDFB")); }, { r: -0.3 });
      poly([[-40, 640], [0, 586], [40, 640], [0, 710]], C.coral); poly([[0, 586], [40, 640], [0, 710]], C.coralS);
    }, { s: z, a: clamp((z - 0.6) / 0.2) });
    if (tug > 0.02) { [[-1, xh], [1, xo]].forEach(([s, x], q) => { for (let i = 0; i < 5; i++) { const c = ((t * 1.7 + i / 5 + q * 0.3) % 1); circ(x + s * (70 + c * 90) , GY + 4 - c * 34 - (i % 2) * 10, 24 * (1 - c), `rgba(236,220,255,${0.55 * tug})`); } }); line([[540, GY + 6], [540, GY + 42]], C.cream, 8); }
    [[xh, "HOMES", "h"], [lerp(706, xo, tug), "OFFICES, HOTELS", "o"]].forEach(([x, s, k]) => tag(s, x, GY + 47, 34, COL[k][0], C.ink, { px: 16 }));
    // birds: on the roofs for the tug, then on the ground
    const roof = (x, lean, h) => [x + lean * (h + 130), GY - h - 142], fly = pr(t, T0, 0.55, E.io), jump = (d) => 40 * Math.abs(Math.sin((t + d) * 6)) * tug;
    if (bg || !late) { const [kx, ky] = roof(xh, LH, hh), [bx, by] = roof(xo, LO, 180);
      const kw = tug > 0.02 || cheer ? 0.7 + Math.sin(t * 24) : 1.9;
      if (!late) bird("king", kx, ky, { t, s: 0.5, look: [0.9, fly * -0.9], air: jump(0.1), w: kw, shock: t > T25 ? 0.8 * pr(t, T25, 0.2) : 0 });
      else bird("king", 92, GY + 5, { t, s: 0.56, look: [0.8, -0.9], air: cheer ? 36 * Math.abs(Math.sin(t * 8)) : 0, w: kw, shock: 0.6 * ask });
      const e = late ? 1 : fly; bird("hornbill", lerp(bx, 962, e), lerp(by, GY + 5, e), { t, s: lerp(0.46, 0.5, e), f: -1, look: [0.8, -0.8 * e], air: jump(0.35), w: tug > 0.02 || (fly > 0 && fly < 1) || (late && !cheer && lead > 3) ? 0.7 + Math.sin(t * 24) : 1.9, shock: cheer ? 0.8 : 0.6 * ask, legs: true });
      if (!late) { const gx = pr(t, T0, 0.4, E.in); bird("goose", 540 + gx * 700, GY + 8 - gx * 200, { t, s: 0.5, look: [pull > 0 ? 0.9 : -0.6, -0.8], w: 0.6 + Math.sin(t * 15) * 0.8, open: 0.5 }); }
    }
    // the counts ride up beside each tower
    const lab = (x, top, i, c, a, p) => { const s = pr(t, a, 0.35, E.back) * (1 + 0.28 * p); if (s > 0) at2(x, clamp(top - 10, 560, GY - 50), () => { const v = String(late ? shown(y, i) : Q.data[0][i]); g.lineJoin = "round"; g.font = "800 112px Outfit"; g.textAlign = "center"; g.lineWidth = 16; g.strokeStyle = C.ink; g.strokeText(v, 0, 40); text(v, 0, 40, 112, c); }, { s }); };
    lab(176, GY - hh, 0, C.mint, late ? 0 : T1 - 0.05, hit(t, HIT + 0.05, 0.5) + hit(t, at("vo07", 1), 0.6)); lab(886, GY - oh, 1, C.yel, late ? 0 : T25 - 0.05, hit(t, at("vo07", 3), 0.6));
    if (nm > 2.5) tag("MIXED " + shown(y, 2), 530, GY - 26, 24, C.ink, COL.m[0], { px: 9 });
    if (won > 0 || (t > HIT && t < NOW)) { const k = pr(t, HIT + 0.5, 0.35, E.back), q = hit(t, T22, 0.5), o = 1 - pr(t, NOW, 0.2); [["+14", 370, GY - 150, "h"], ["+3", 700, GY - 150, "o"], ["+5", 530, GY - nm * f - 218, "m"]].forEach(([s, x, y1, c]) => tag(s, x, y1, 58, C.ink, COL[c][0], { s: k * o * (1 + 0.25 * q) })); }
    confetti(t, HIT + 0.05, 370, GY - hh - 80, 46, { vx: 620, vy: 1000, seed: 3, life: 1.4 }); confetti(t, T22, 540, 620, 34, { vx: 800, vy: 700, seed: 60 });
    g.restore();
  }

  // ---------- the whole planet: 204 towers, one for each skyscraper ----------
  const SLOT = (() => { const a = [...Array(204).keys()].map((i) => [rnd(i * 13 + 5), i]).sort((p, q) => p[0] - q[0]).map((p) => p[1]); const rows = [[], [], []]; a.forEach((s, i) => { rows[s % 3].push([i, (Math.floor(s / 3) + (s % 3) / 3) / 68]); }); return rows; })();
  const born = (i) => (i < 26 ? 0 : lerp(Z.up[0] + 0.3, at("vo03", 2) + 1.05, (i - 26) / 177));
  function rim(t, i, r) {
    const p = pr(t, born(i), 0.32, E.back); if (p <= 0) return; const k = SEQ[i], [m, s, l, dk] = COL[k], h = (62 + rnd(i * 7) * 52 + (2 - r) * 17) * p, w = 27;
    rect(-w / 2, -h, w, h + 8, m, 2); rect(w / 2 - 7, -h, 7, h + 8, s); for (let y = 12; y < h - 8; y += 13) { if (k === "h") { rect(-9, -h + y - 4, 5, 6, y % 3 ? dk : "#FFF1B8"); rect(-1, -h + y - 4, 5, 6, dk); } else rect(-9, -h + y - 4, 13, 5, k === "o" ? C.navy : dk); }
    if (k === "h") poly([[-w / 2 - 4, -h + 1], [0, -h - 13], [w / 2 + 4, -h + 1]], C.coral); else if (k === "o") { rect(-1.5, -h - 16, 3, 17, C.navyL); circ(0, -h - 16, 3, C.coral); } else { g.beginPath(); g.arc(0, -h + 1, w * 0.42, Math.PI, 0); g.closePath(); fill(l); }
  }
  function globe(t, bg = true) {
    if (bg) { sky(t, 0.2, "#2A1578", 0.55, 0); at2(890, 640, () => { glow(0, 0, 150, "#FFE9B8", 0.4); circ(0, 0, 50, "#FFE9B8"); circ(-14, -10, 9, "#F6D08E"); circ(16, 14, 13, "#F6D08E"); circ(14, -20, 5, "#F6D08E"); }); }
    const spin = t * 0.2; g.beginPath(); g.arc(540, PC, 540, 0, TAU); fill("rgba(160,130,255,.10)"); g.beginPath(); g.arc(540, PC, 470, 0, TAU); fill("rgba(160,130,255,.12)");
    SLOT.forEach((row, r) => row.forEach(([i, a]) => at2(540, PC, () => { g.translate(0, -PR + 6); rim(t, i, r); }, { r: a * TAU + spin })));
    planet(540, PC, PR);
  }
  const more = (t) => { let n = 0; for (let i = 26; i < 204; i++) if (t > born(i)) n++; return n; };
  // going up: the race falls away and becomes the top of the planet. k 0 = at the race, 1 = planet at rest
  const RT = RB / PR;
  function orbit(t, A, k) {
    const py = lerp(GY, PY, k); sky(t, lerp(1, 0.2, clamp(k * 1.6)), "#2A1578", 0.55 * k, 1 - k);
    at2(540, py, () => { g.translate(-540, -PY); globe(t, false); }, { s: RT ** (1 - k), a: clamp((k - 0.12) / 0.4) }); at2(540, py, () => { g.translate(-540, -GY); A(); }, { s: RT ** -k, a: clamp(1 - (k - 0.45) / 0.35) });
  }

  // ---------- the room with a view ----------
  function room(t) {
    const pay = at("vo08", 3), vw = at("vo08", 6), chk = at("vo08", 7), a = at("vo08", 8), b = at("vo08", 9), c = at("vo08", 10), d = at("vo08", 11);
    const rise = keys(t, [[0, 0], [a - 0.05, 0.22, 0.2], [b, 0.5, 0.22], [c, 0.76, 0.2], [d, 1, 0.26]], E.back), dim = clamp(rise) * 0.42, bump = [a, b, c, d].reduce((s, x) => s + hit(t, x + 0.08, 0.2), 0), jy = Math.sin(t * 80) * 5 * bump;
    g.fillStyle = "#8C3B7E"; g.fillRect(-20, -20, W + 40, H + 40); halo(540, 740, [820, 640], ["#983F86", "#A8488F"]);
    g.save(); g.translate(0, jy);
    clip(() => box(120, 520, 840, 450, 14), () => { // outside
      rect(100, 500, 880, 500, "#4FA9EA"); halo(330, 640, [620, 460, 320, 200], ["#63B6F0", "#7DC6F5", "#9AD6F9", "#BCE6FC"]); circ(330, 640, 74, "#FFE9B8"); circ(330, 640, 56, "#FFF6DC"); cloud(620 + t * 10, 610, 0.7, "#FFFFFF"); cloud(170 + t * 7, 740, 0.5, "#FFFFFF"); cloud(860 - t * 8, 700, 0.6, "#FFFFFF");
      ell(260, 980, 420, 190, "#6BCB9B"); ell(820, 1000, 460, 200, "#57BB8B"); [[180, 60], [232, 90], [290, 54], [350, 76], [780, 70], [838, 100], [900, 62]].forEach(([x, h], i) => rect(x, 852 - h, 44, h + 40, i % 2 ? "#8FB9E8" : "#7FA9DE", 4)); ell(540, 1030, 640, 160, "#3FA67C"); [[160, 940], [260, 924], [400, 916], [900, 930], [780, 918]].forEach(([x, y]) => tree(x, y, 0.8));
      at2(610, lerp(1320, 860, rise), () => tower("o", 0, 0, 0, 1, { bare: false, look: [-0.75, 0.5], mood: 1, open: t > d ? 0.9 : 0, blink: blink(t, 0.4), arms: t > d - 0.1 ? [[-122, -70 + Math.sin(t * 15) * 16], [112, 60]] : null }), { s: 3 });
      if (rise > 0.02) for (let i = 0; i < 6; i++) at2(610, lerp(1320, 860, rise), () => { [-1, 0, 1].forEach((q) => rect(q * 150 - 54, 60 + i * 110, 108, 62, C.navy, 8)); });
      g.fillStyle = `rgba(255,255,255,${0.1 * (1 - rise)})`; g.beginPath(); g.moveTo(200, 500); g.lineTo(330, 500); g.lineTo(190, 1000); g.lineTo(60, 1000); g.fill();
    });
    g.strokeStyle = C.cream; g.lineWidth = 20; box(120, 520, 840, 450, 16); g.stroke(); rect(392, 520, 12, 450, C.cream); rect(676, 520, 12, 450, C.cream); rect(88, 966, 904, 26, C.creamS, 10);
    rect(60, 484, 960, 16, "#5A1E52", 8); [[58, 1], [930, -1]].forEach(([x, q]) => { for (let i = 0; i < 4; i++) rect(x + i * 23, 492, 26, 556, i % 2 ? C.coralS : C.coral, 12); });
    g.restore();
    const G = 1096; rect(-20, G - 34, W + 40, 60, "#6B2A66"); if (rise < 1) { g.save(); g.globalAlpha *= 0.3 * (1 - rise); poly([[200, G - 34], [860, G - 34], [1000, G + 6], [80, G + 6]], "#FFF1B8"); g.restore(); }
    rect(-20, G + 4, W + 40, 900, "#4B1C52"); rect(-20, G + 4, W + 40, 14, "#7A3B78"); rect(-20, 1330, W + 40, 18, "#7A3B78"); rect(-20, 1348, W + 40, 620, "#5E2466");
    // downstairs
    rect(150, 1440, 250, 220, "#7DC6F5", 10); rect(268, 1440, 12, 220, C.cream); g.strokeStyle = C.cream; g.lineWidth = 14; box(150, 1440, 250, 220, 10); g.stroke(); glow(800, 1560, 240, "#FFE9B8", 0.4); rect(793, 1500, 14, 330, C.creamS); poly([[740, 1560], [860, 1560], [828, 1470], [772, 1470]], C.yel); rect(-20, 1830, W + 40, 120, "#4B1C52"); rect(430, 1740, 300, 92, C.mintS, 20); rect(450, 1680, 260, 80, C.mint, 20); bird("goose", 580, 1752, { t, s: 0.9, look: [0.8, 0], w: 1.9, legs: false });
    // upstairs: the agent sells the view, the kingfisher falls for it
    rect(150, 936, 330, 120, C.navy, 26); rect(130, 976, 60, 92, C.navyL, 22); rect(440, 976, 60, 92, C.navyL, 22); rect(180, 1002, 270, 54, C.navyL, 16); [170, 446].forEach((x) => rect(x, 1056, 16, 22, C.cream, 4));
    bird("king", 316, 1006, { t, s: 0.92, look: [0.9, -0.5], legs: false, open: 0.6 * hit(t, vw, 0.6) + (t > d ? 0.9 : 0), shock: pr(t, b, 0.2), w: t > b ? 0.9 + Math.sin(t * 22) * 0.6 : 1.9, air: 26 * Math.abs(Math.sin(clamp((t - vw) / 0.4) * Math.PI)) });
    const turn = t > chk + 0.05; bird("hornbill", 846, G - 20, { t, s: 0.96, f: -1, look: [0.8, turn ? -0.9 : -0.2], w: turn ? 1.7 : -0.5 + Math.sin(t * 9) * 0.18, open: turn ? 0.8 * pr(t, a, 0.2) : 0.4 + 0.4 * Math.sin(t * 17), shock: pr(t, b, 0.2) });
    rect(1002, 960, 60, 104, C.creamS, 12); at2(1032, 966, () => [-0.7, -0.25, 0.25, 0.7].forEach((r) => at2(0, 0, () => ell(0, -56, 17, 62, r % 0.5 ? C.mintS : C.mint), { r })));
    // the price of the view: a tag hung on the window
    const pk = pr(t, pay - 0.05, 0.35, E.back); if (pk > 0) at2(806, 520, () => { line([[0, 0], [0, 48]], C.cream, 5); rect(-128, 50, 256, 92, C.coralS, 18); rect(-128, 44, 256, 92, C.coral, 18); circ(0, 60, 8, "#8E2340"); text("PAY EXTRA", 0, 110, 40, "#FFF", { sh: C.coralS }); }, { s: pk * (1 + 0.14 * hit(t, vw, 0.4)), r: Math.sin(t * 5) * 0.05 + bump * 0.1 * Math.sin(t * 30) });
    if (dim > 0) { g.fillStyle = `rgba(24,8,70,${dim})`; g.beginPath(); g.rect(-20, -20, W + 40, G + 24); g.rect(152, 530, 778, 430); g.fill("evenodd"); }
  }

  // ---------- follow ----------
  function follow(t) {
    globe(t); const fl = (d) => 0.6 + Math.sin(t * 22 + d) * 1.0;
    bird("king", 190 + Math.sin(t * 1.6) * 26, 742 + Math.sin(t * 3) * 14, { t, s: 0.8, look: [0.6, -0.9], w: fl(0), legs: false }); bird("goose", 545 + Math.sin(t * 1.3 + 1) * 30, 676 + Math.sin(t * 2.7 + 2) * 12, { t, s: 0.66, look: [0.5, -0.9], w: fl(1), legs: false }); bird("hornbill", 868 + Math.sin(t * 1.5 + 2) * 24, 760 + Math.sin(t * 2.8 + 1) * 14, { t, s: 0.78, f: -1, look: [0.6, -0.9], w: fl(2), legs: false });
  }
  function button(t) {
    const f = at("vo09", 0), n = at("vo09", 1), m = at("vo09", 2), tap = fin("vo09") + 0.08, gone = 1 - pr(t, Z.loop[0] - 0.02, 0.22, E.in), k = pr(t, f - 0.05, 0.4, E.back) * gone, p1 = hit(t, tap, 0.35); if (k <= 0) return;
    confetti(t, tap, 540, 420, 40, { vx: 900, vy: 900, seed: 21, life: 0.9 });
    at2(540, 366, () => { rect(-352, -62, 704, 142, "#8E2340", 44); at2(0, 12 * p1, () => { rect(-352, -74, 704, 138, C.coral, 44); rect(-328, -65, 656, 18, "rgba(255,255,255,.22)", 9); text("Follow senanghomes", 0, 20, 66, "#FFF", { sh: C.coralS }); }); }, { s: k * (1 + 0.04 * hit(t, n, 0.4)) });
    const q = pr(t, m - 0.05, 0.35, E.back) * gone; if (q > 0) at2(540, 492, () => text("for more information like this", 0, 14, 48, C.cream, { sh: C.ink }), { s: q });
  }

  // ---------- fixed on screen: title and small print ----------
  function heads(t) {
    const one = (a, b, s, size, c, sub, sc, p = 0) => { if (t < a - 0.05 || t >= b) return; const k = a <= 0 ? 1 : pr(t, a - 0.05, 0.3, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in); at2(540, 352, () => text(s, 0, 28, size, c, { sh: C.ink }), { s: k * o * (1 + 0.16 * p) }); if (sub) at2(540, 440, () => text(sub, 0, 14, 48, sc, { sh: C.ink }), { s: k * o }); };
    const y = year(t), n = more(t), D = Z.down[0] + 0.3;
    if (t >= Z.loop[0] + 0.2) return one(Z.loop[0] + 0.25, 99, "OFFICES OR HOMES?", 88, C.cream, "WHICH DOES KL HAVE MORE OF?", C.yel);
    one(0, T0 + 0.1, "OFFICES OR HOMES?", 88, C.cream, "WHICH DOES KL HAVE MORE OF?", C.yel, 0.3 * (hit(t, at("vo01", 3), 0.4) + hit(t, at("vo01", 6), 0.4)));
    one(T0 + 0.12, Z.up[0] + 0.12, "START OF 2000", 100, C.cream, "1 floor = 1 skyscraper", C.yel);
    one(Z.up[0] + 0.3, Z.down[0] + 0.15, n + " MORE", 128, C.cream, "skyscrapers since 2000", C.yel, hit(t, at("vo03", 2) + 1.05, 0.5));
    one(D, ASK, String(clamp(Math.floor(y + 0.02), 2000, 2022)), 150, C.cream, "OFFICES + HOTELS LEAD", C.yel);
    one(ASK + 0.02, HIT - 0.04, "20??", 150, C.yel, "WHEN DID HOMES WIN?", C.cream, 0.4 * Math.abs(Math.sin(t * 6)));
    one(HIT, NOW, "2023", 150, C.cream, t < T22 - 0.05 ? "HOMES TAKE THE LEAD" : "22 FINISHED IN ONE YEAR", C.cream, 0.9 * hit(t, HIT + 0.05, 0.4));
    one(NOW + 0.05, Z.room[0] + 0.15, "TODAY", 130, C.cream, "HOMES LEAD BY 24", C.mint);
    one(Z.room[0] + 0.3, at("vo08", 7) - 0.02, "PAYING FOR A VIEW?", 90, C.cream); one(at("vo08", 7) + 0.03, Z.out[0] + 0.1, "CHECK NEXT DOOR", 98, C.yel);
  }
  function note(t) {
    if (t < T25 || t > Z.room[0] + 0.1) return; ["KL towers of 150 m+, by main use. Homes include", "serviced apartments, SOHO. Mixed takes no side.", "Source: Skyscraper Center, Dec 2026."].forEach((s, i) => text(s, 540, 1226 + i * 33, 26, C.cream, { sh: "rgba(10,2,40,.7)", d: 2 }));
  }

  // ---------- order ----------
  function world(t) {
    if (inside(t, Z.up)) return orbit(t, () => race(t, false), pr(t, ...Z.up, E.io));
    if (t < Z.up[0]) return race(t);
    if (t < Z.down[0]) return globe(t);
    if (inside(t, Z.down)) return orbit(t, () => race(t, false), 1 - pr(t, ...Z.down, E.io));
    if (t < Z.room[0]) return race(t);
    if (inside(t, Z.room)) { const k = pr(t, ...Z.room, E.io); return nest(() => race(t), () => room(t), { x: 352, y: 745, w: 34 }, k, pr(k, 0, 0.35), 3); }
    if (t < Z.out[0]) return room(t);
    if (inside(t, Z.out)) { const k = 1 - pr(t, ...Z.out, E.io); return nest(() => follow(t), () => room(t), { x: 531, y: 742, w: 18 }, k, pr(k, 0, 0.35), 3); }
    if (t < Z.loop[0]) return follow(t);
    return orbit(t, () => race(0, false), 1 - pr(t, ...Z.loop, E.io)); // lands on the first frame
  }
  const scene = (t) => { world(t); heads(t); note(t); if (t > Z.out[0]) button(t); };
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
