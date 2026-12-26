// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best.
// A snail grows a beard on somebody's porch -> England, ten years -> Malaysia, never -> roof, garden, pink paint, and the owner is back -> the state takes the tent -> one name on the title -> check the name, then the plants -> loops.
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
  const EMPTY = w(1, 3), FORTY = w(1, 6), STILL = w(1, 8), NOTY = w(1, 10), ENG = w(2, 1), STAY = w(2, 5), TEN = w(2, 11), ASK = w(2, 16), OWNR = w(2, 20), MY = w(3, 1), N10 = w(3, 4), N40 = w(3, 8), EVER = w(3, 10);
  const ROOF = w(4, 2), GARD = w(4, 5), PINK = w(4, 8), REAL = w(4, 10), BACK = w(4, 16), GOV = w(5, 0), SAME = w(5, 2), NOB = w(5, 4), STAYN = w(5, 9), COUNTS = w(6, 4), NAME = w(6, 6), TITLE = w(6, 9), CHECK = w(7, 1), PAY = w(7, 6), IFYOU = w(7, 7), LOOK = w(7, 16), SOME = w(7, 17), WATER = w(7, 20);

  // ---------- a snail with no papers ----------
  const SH = [["#7B5BD6", "#5A3FB0", "#B9A2FF"], ["#22B08C", "#178268", "#8CEBCB"], ["#D93A55", "#A82644", "#FF9DB5"], ["#1F78D1", "#0D5FB8", "#9ED4FF"]];
  function glove(x, y, s, o = {}, inner) { const p = o.pinch ?? 1; at2(x, y, () => { // comes from above, holds things
      rect(-86, -1500, 172, 1290, C.ink); rect(-78, -1500, 156, 1290, "#2B2F73"); rect(30, -1500, 48, 1290, "#1E2157"); [-300, -400, -500].forEach((q) => circ(-40, q, 13, C.yel)); rect(-100, -236, 200, 62, C.ink, 18); rect(-92, -230, 184, 48, C.yel, 14); text(o.tag || "THE STATE", 0, -194, 34, C.ink);
      const fg = (a, b, l, wd) => at2(a, -110, () => { rect(-wd / 2 - 6, -10, wd + 12, l + 14, C.ink, wd / 2 + 6); rect(-wd / 2, -4, wd, l + 2, "#FFFDF6", wd / 2); }, { r: b }); fg(74, -0.55 + 0.75 * p, 118, 46); rect(-98, -186, 196, 118, C.ink, 48); rect(-90, -180, 180, 106, "#FFFDF6", 42); rect(20, -180, 70, 106, "#E0DAF2", 36);
      if (inner) inner(); [[-70, 0.62], [-26, 0.28]].forEach(([a, b], i) => fg(a, b * (1 - p) - 0.14 * p + i * 0.02, 128, 44));
    }, { s, r: o.r || 0 }); }
  const rain = (t, a, y0, y1, n) => { for (let i = 0; i < n; i++) { const u = mod(t * (1.5 + rnd(i) * 0.6) + rnd(i * 7), 1), x = rnd(i * 3 + 1) * (W + 160) - 40, y = lerp(y0, y1 - 40, u); line([[x, y], [x - 9, y + 38]], `rgba(225,243,255,${a})`, 5); } };
  const nightsky = (n, y0, y1) => { for (let i = 0; i < n; i++) circ(rnd(i + 3) * W, lerp(y0, y1, rnd(i * 3 + 3)), 2 + rnd(i * 7) * 4, "#FFF6E3"); };
  function snail(x, y, s, o = {}) { const t = o.t || 0, [m, d, l] = SH[o.c || 0], lk = o.look || [0.6, 0], sk = o.shock || 0, bl = blink(t, o.b || 0), br = 0.012 * Math.sin(t * 2.4), st = 1 + 0.35 * sk, bd = o.beard || 0; at2(x, y - (o.air || 0), () => {
      if (!o.air) ell(-10, 3, 156, 11, "rgba(20,10,60,.25)"); poly([[-170, 0], [-60, -44], [0, 0]], "#FFB35C"); rect(-90, -46, 176, 46, "#FFB35C", 22); g.beginPath(); g.moveTo(50, -26); g.quadraticCurveTo(92, -40, 94, -128); g.lineWidth = 54; g.lineCap = "round"; g.strokeStyle = "#FFB35C"; g.stroke(); rect(-150, -9, 244, 11, "#E08A2E", 5);
      if (!o.bare) { circ(-26, -100, 82, d); circ(-31, -105, 75, m); g.lineCap = "round"; g.strokeStyle = l; g.lineWidth = 12; g.beginPath(); g.arc(-31, -105, 52, -0.4, 4.4); g.stroke(); g.beginPath(); g.arc(-26, -101, 29, 0.6, 5.6); g.stroke(); circ(-24, -100, 9, l); }
      circ(98, -138, 45, "#FFB35C"); ell(76, -122, 13, 8, "rgba(255,90,110,.4)"); [[82, -8], [120, 10]].forEach(([q, e], i) => { const ex = q + e * 0.6, ey = -200 - 26 * st + (i ? 4 : 0) + 3 * Math.sin(t * 4 + i); line([[q, -168], [ex, ey + 14]], "#FFB35C", 14); circ(ex, ey, 21 * (1 + 0.2 * sk), "#FFF"); circ(ex + lk[0] * 7, ey + lk[1] * 7, 11 - 3 * sk, C.ink); circ(ex + lk[0] * 7 + 3, ey + lk[1] * 7 - 4, 3.5, "#FFF"); const ld = sk > 0.3 ? 0 : Math.max(bl, o.lid || 0); if (ld > 0) clip(() => { g.beginPath(); g.arc(ex, ey, 22, 0, TAU); }, () => rect(ex - 24, ey - 24, 48, 48 * ld, "#E08A2E")); if (bd > 0.3) line([[ex - 17, ey - 30], [ex + 17, ey - 34 + 4 * i]], "#FFFDF6", 9 * Math.min(1, bd * 1.4)); });
      if (o.open) ell(118, -122, 11, 5 + 13 * o.open, "#8E2340"); else { g.beginPath(); g.arc(114, -132, 15, 0.25, 2.1); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke(); }
      if (bd > 0) { const L = 128 * bd, q = 8 * Math.sin(t * 3); g.beginPath(); g.moveTo(66, -118); g.quadraticCurveTo(98, -92, 142, -124); g.quadraticCurveTo(148, -112 + L * 0.6, 112 + q, -108 + L); g.quadraticCurveTo(70, -108 + L * 0.7, 66, -118); fill("#FFFDF6"); [88, 108, 126].forEach((a, i) => line([[a, -100], [a + q * 0.5 + (i - 1) * -4, -104 + L * (0.6 + 0.12 * i)]], "#CFC9EE", 4)); ell(100, -118, 26, 9, "#FFFDF6", 0.2); ell(134, -124, 20, 8, "#FFFDF6", -0.3); }
      if (o.hat) at2(100, -176, () => { rect(-56, -10, 112, 15, C.ink, 7); g.beginPath(); g.arc(0, -8, 38, Math.PI, 0); g.closePath(); fill(C.ink); rect(-38, -18, 76, 9, "#8E2340"); }, { r: 0.05 });
    }, { sx: s * (o.f || 1) * (1 + br), sy: s * (1 - br) * (1 - (o.sq || 0)), r: o.r || 0 }); }
  const snails = (t, c, l, o = {}) => { rect(-40, 1310, W + 80, 700, c); rect(-40, 1310, W + 80, 14, l); [[1590, 4, 1.0], [1870, 3, 1.28]].forEach(([y, n, z], r) => { rect(-40, y - 6, W + 80, 26, "rgba(20,10,60,.16)"); for (let i = 0; i <= n; i++) { const P0 = r ? 400 : 300, x = mod(i * P0 + (r ? -1 : 1) * t * 26 + r * 150, (n + 1) * P0) - 190; snail(x, y, z, { t: t + 40 + i * 0.7, c: (i + r) % 4, b: i, f: r ? -1 : 1, look: [0.4, o.shock ? -0.8 : -0.5], shock: o.shock || 0, open: o.shock ? 0.6 : 0, hat: o.hat }); } }); };
  const bloom = (x, y, s, i, t) => at2(x, y, () => { line([[0, 0], [0, -56]], "#1B9872", 9); ell(-15, -22, 15, 7, "#2DB286", 0.5); ell(15, -30, 15, 7, "#2DB286", -0.5); for (let j = 0; j < 6; j++) { const a = j / 6 * TAU + 0.1 * Math.sin(t * 2 + i); circ(Math.cos(a) * 19, -64 + Math.sin(a) * 19, 13, [C.coral, C.yel, "#FF9DB5", "#FFF6E3"][i % 4]); } circ(0, -64, 12, i % 4 === 1 ? C.coral : C.yel); }, { s });
  const web = (x, y, s) => at2(x, y, () => { for (let i = 0; i < 4; i++) { const a = i / 3 * Math.PI / 2; line([[0, 0], [Math.cos(a) * 92, Math.sin(a) * 92]], "rgba(255,255,255,.8)", 3); } [34, 58, 82].forEach((r) => { g.beginPath(); for (let i = 0; i < 4; i++) { const a = i / 3 * Math.PI / 2; g[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } g.lineWidth = 3; g.strokeStyle = "rgba(255,255,255,.8)"; g.stroke(); }); }, { s });
  const inf = (x, y, s, c) => at2(x, y, () => [-1, 1].forEach((q) => { g.beginPath(); g.arc(q * 34, 0, 32, 0, TAU); g.lineWidth = 17; g.strokeStyle = c; g.stroke(); }), { s });
  const yearpg = (x, y, s, r, num, c = C.coral, o = {}) => at2(x, y, () => { rect(-116, -118, 232, 246, C.ink, 22); rect(-106, -108, 212, 226, "#FFF6E3", 14); rect(-106, -108, 212, 66, c, 14); rect(-106, -62, 212, 20, c); [-60, 60].forEach((q) => rect(q - 8, -136, 16, 42, "#C5C9E6", 7)); text(o.top || "YEAR", 0, -58, 44, "#FFF"); if (num === "inf") inf(0, 38, 1.1, C.ink); else text(num, 0, 78, 124, C.ink); }, { s, r });
  const palm2 = (x, y, s, t) => at2(x, y, () => { g.beginPath(); g.moveTo(-12, 0); g.quadraticCurveTo(-26, -150, 14, -300); g.lineTo(32, -296); g.quadraticCurveTo(4, -150, 18, 0); g.closePath(); fill("#A9572A"); for (let i = 0; i < 6; i++) { const a = -2.9 + i * 0.5 + 0.05 * Math.sin(t * 2 + i); g.beginPath(); g.moveTo(22, -298); g.quadraticCurveTo(22 + Math.cos(a) * 90, -298 + Math.sin(a) * 90 - 40, 22 + Math.cos(a) * 170, -298 + Math.sin(a) * 100 + 30); g.quadraticCurveTo(22 + Math.cos(a) * 80, -298 + Math.sin(a) * 60 + 4, 22, -298); fill(i % 2 ? "#1B9872" : "#2DB286"); } [[8, -284], [34, -280]].forEach(([a, b]) => circ(a, b, 13, "#7A3B12")); }, { s });

  // ---------- 1: forty years on the porch ----------
  function hook(t) {
    const T = t + 31, k = clamp((t - 0.05) / (STILL - 0.35)), yr = Math.max(1, Math.round(1 + 39 * E.in(clamp(k)) * 0.5 + 39 * k * 0.5)), no = pr(t, NOTY - 0.06, 0.16, E.out), wk = pr(t, STILL - 0.05, 0.2), day = t > 0 && t < STILL ? 0.5 - 0.5 * Math.cos(k * TAU * 5) : 0; bgd("teal"); if (day > 0) { g.save(); g.globalAlpha *= day * 0.85; bgd("night"); nightsky(40, 480, 900); g.restore(); } if (t > 0 && t < STILL) { const a = mod(k * 5, 1), x = -100 + 1280 * a; circ(x, 700 - 170 * Math.sin(a * Math.PI), 46, C.yel); }
    home(700, GY - 6, 1.52, { t: T, look: [wk ? -0.9 : 0, wk ? 0.2 : 0], mood: wk ? -1 : 0.6, lid: wk ? 0 : 0.75, shock: 0, blink: 0, roof: mix("#FF5E5B", "#9C5A4E", k), roofS: mix("#D93A55", "#7E443C", k), sq: 0.14 * hit(t, NOTY, 0.5) }); if (k > 0.3) web(454, GY - 306, clamp((k - 0.3) * 3)); if (k > 0) for (let i = 0; i < 6; i++) { const q = clamp(k * 1.6 - i * 0.12); if (q > 0) { const x = 470 + i * 84 - (i % 2) * 20; g.beginPath(); g.moveTo(x, GY - 12); g.quadraticCurveTo(x + 24, GY - 12 - 70 * q, x - 6, GY - 12 - 140 * q); g.lineWidth = 9; g.strokeStyle = "#1B9872"; g.stroke(); [0.4, 0.7, 1].forEach((e, j) => ell(x + (j % 2 ? 18 : -12), GY - 12 - 140 * q * e, 16 * q, 9 * q, "#2DB286", j % 2 ? -0.5 : 0.5)); } }
    ground(GY - 14, mix("#2E9E66", "#1C6A48", day), "#7FE0A0"); rect(56, GY - 34, 330, 40, "#8A4F24", 8); rect(56, GY - 34, 330, 12, "#D98A4F", 6); snail(214, GY - 32 - (no ? 34 * Math.abs(Math.sin((t - NOTY) * 9)) * hit(t, NOTY, 2) : 0), 1.42, { t: T, look: [no ? 0.9 : 0.5, no ? 0.2 : -0.1], lid: no ? 0 : 0.35, shock: no, open: no ? 0.8 : 0, beard: clamp(k * 1.25) });
    yearpg(150, 606, 0.84 * (1 + 0.05 * hit(mod(k * 40, 1), 0, 0.5) * (k < 1 && t > 0 ? 1 : 0)), -0.05, String(yr), C.coral); if (no > 0 && t < F - 3) stamp("NOT YOURS", 752, 690, 92, "#D7263D", no, -0.13); snails(t, "#1C7A4C", "#4BC27A", { shock: no });
  }

  // ---------- 2: in England ----------
  function england(t) {
    const n = Math.round(clamp((t - STAY) / (TEN - STAY + 0.1)) * 10), bo = pr(t, w(2, 13) - 0.1, 0.4, E.io), fo = pr(t, ASK - 0.05, 0.25, E.back), ha = pr(t, OWNR - 0.1, 0.25, E.back); bgd("blue"); [[120, 560, 0.9], [560, 540, 0.8], [960, 575, 0.9]].forEach(([x, y, s], i) => cloud(x + 10 * Math.sin(t + i), y, s, "#A9C6E2")); rain(t, 0.55, 560, 1040, 46); at2(lerp(90, -240, bo), 0, () => { rect(-40, 640, 84, 410, "#C98242"); rect(-56, 610, 116, 40, "#A9572A"); poly([[-40, 612], [2, 500], [44, 612]], "#A9572A"); circ(2, 700, 34, C.ink); circ(2, 700, 28, "#FFF6E3"); line([[2, 700], [2, 680]], C.ink, 5); line([[2, 700], [16, 706]], C.ink, 5); });
    at2(-330 * bo, 0, () => { rect(330, 560, 430, GY - 560, "#B8543A"); for (let r = 0; r < 11; r++) for (let c = 0; c < 7; c++) rect(336 + c * 62 + (r % 2) * 30, 640 + r * 36, 54, 6, "#9A3F2A", 2); poly([[300, 576], [545, 486], [790, 576]], "#474DA3"); rect(640, 494, 44, 60, "#9A3F2A"); [[372, 640], [610, 640], [610, 830]].forEach(([x, y]) => { rect(x, y, 110, 124, "#FFF6E3", 5); rect(x + 9, y + 9, 92, 106, "#8FD8FF"); rect(x + 51, y + 9, 8, 106, "#FFF6E3"); rect(x + 9, y + 58, 92, 8, "#FFF6E3"); }); rect(376, 822, 108, GY - 822, "#1E2157", 8); circ(466, 930, 6, C.yel); rect(886, 690, 128, GY - 690, C.ink, 10); rect(894, 698, 112, GY - 698, "#D7263D", 8); rect(908, 742, 84, 210, "#BFE3FF", 4); [0, 1, 2].forEach((i) => rect(908, 790 + i * 52, 84, 8, "#D7263D")); rect(946, 742, 8, 210, "#D7263D"); text("PHONE", 950, 730, 25, "#FFF"); });
    ground(GY - 14, "#2E9E66", "#7FE0A0"); if (bo > 0) at2(700 * (1 - bo), 0, () => { rect(560, 560, 470, 330, C.ink, 20); rect(574, 574, 442, 302, "#1F4F8E", 14); clip(() => box(574, 574, 442, 302, 14), () => robot(800, 986, 1.05, { t, look: [-0.8, 0.1], lamp: C.yel, nob: true })); sign("LAND REGISTRY", 795, 566, 46, C.cream, C.ink); rect(530, 866, 530, 34, "#7A3B12", 8); rect(560, 898, 480, GY - 898, "#A9572A"); [0, 1, 2].forEach((i) => rect(584 + i * 150, 918, 128, 90, "#93481F", 8)); });
    snail(lerp(214, 230, bo), GY + 6, 1.55, { t, hat: 1, look: [0.8, -0.1], open: bo ? 0.3 + 0.4 * Math.abs(Math.sin(t * 9)) : 0.2, beard: 0 }); if (n > 0 && bo < 1) yearpg(206, 600, 0.72 * (1 + 0.06 * hit(t, TEN, 0.4)), -0.04, String(n), "#0D5FB8", { top: "YEAR" }); if (fo > 0) sheet(462, 720, 240, 260, fo, 0.05, "PLEASE?", () => { [0, 1, 2].forEach((i) => rect(-86, -24 + i * 32, 172 - i * 34, 13, "#CFC9EE", 6)); if (ha > 0) at2(50, 74, () => home(0, 26, 0.24, { t, flat: true }), { s: ha }); }, "#0D5FB8"); snails(t, "#0B4A92", "#3590E3", { hat: 1 });
  }

  // ---------- 3: in Malaysia ----------
  function malaysia(t) {
    bgd("warm"); circ(540, 700, 190, "#FFE08A"); [[430, 1], [560, 1]].forEach(([x]) => { rect(x, 660, 90, 400, "#E8735A"); poly([[x, 662], [x + 45, 540], [x + 90, 662]], "#E8735A"); rect(x + 41, 500, 8, 60, "#E8735A"); rect(x + 12, 720, 66, 10, "#FF9166"); rect(x + 12, 780, 66, 10, "#FF9166"); }); rect(520, 820, 44, 18, "#E8735A"); palm2(70, GY, 1.0, t); palm2(1000, GY, 0.92, t + 1); ground(GY - 14, "#C9543C", "#FFB08A");
    [[200, "10", N10, "YEARS"], [540, "40", N40, "YEARS"], [880, "inf", EVER, "EVER?"]].forEach(([x, n, at, top], i) => { const a = pr(t, [w(3, 2), w(3, 6), w(3, 9)][i] - 0.1, 0.26, E.back), k = pr(t, at + 0.02, 0.18, E.back); if (a > 0) yearpg(x, 650, 1.16, [-0.05, 0.02, 0.05][i], n, [C.coral, "#7B5BD6", "#178268"][i], { top }); if (a > 0 && k > 0) at2(x + 98, 772, () => cross(0, 0, 1.5), { s: k }); }); const sh = Math.max(hit(t, N10, 0.7), hit(t, N40, 0.7), t > EVER ? 1 : 0);
    snail(430, GY + 8, 0.98, { t, look: [0.2, -0.9], shock: sh, open: 0.7 * sh, beard: 0.9, sq: 0.12 * sh }); snails(t, "#8E2C3A", "#FF8A6B", { shock: t > EVER ? 1 : 0 });
  }

  // ---------- 4: roof, garden, pink paint ----------
  function fix(t) {
    const r = pr(t, ROOF - 0.1, 0.25, E.out), p = clamp((t - PINK + 0.3) / 0.5), go = pr(t, REAL - 0.25, 0.5, E.out), tk = pr(t, BACK - 0.15, 0.3, E.back), hx = 560 + 20 * tk; bgd("mint"); cloud(140, 560, 0.7, "#D6FFF0"); cloud(940, 540, 0.6, "#D6FFF0"); const O = { t, look: [go ? 0.9 : -0.6, 0], mood: tk ? 1.2 : 0.8, blink: blink(t, 0.4), roof: r ? "#22B08C" : "#8A6A5E", roofS: r ? "#178268" : "#6B4F45", sq: 0.1 * hit(t, ROOF, 0.4) + 0.12 * hit(t, BACK, 0.4) }; home(hx, GY - 8, 1.6, O); if (p > 0) { g.save(); g.globalCompositeOperation = "multiply"; clip(() => box(hx - 176 * 1.6, GY - 8 - 202 * 1.6, 352 * 1.6 * p, 202 * 1.6, 8), () => rect(0, 0, W, H, "#FF8FC0")); g.restore(); at2(hx - 4 * 1.6, GY - 8 - 132 * 1.6, () => face({ skin: "#EE86A6", ...O }), { s: 1.05 * 1.6 }); }
    if (!r) { poly([[hx - 90, 610], [hx - 30, 590], [hx + 6, 630], [hx - 20, 672], [hx - 84, 662]], C.ink); [0, 1].forEach((i) => line([[hx - 110 + i * 26, 600 + i * 30], [hx + 20 + i * 8, 640 + i * 26]], "#A9572A", 15)); } bits(t, ROOF, hx, 600, 10, { v: 600, sz: 18, life: 0.6 }); ground(GY - 14, "#0E8A5F", "#7FE8BE"); for (let i = 0; i < 9; i++) { const k = pr(t, GARD - 0.25 + i * 0.05, 0.25, E.back); if (k > 0) bloom([286, 372, 452, 540, 626, 706, 786, 330, 666][i], GY + (i > 6 ? 46 : 16), 1.05 * k, i, t); }
    const sx = lerp(180, 130, tk); snail(sx, GY + 14, 1.35, { t, look: [0.9, go ? 0 : -0.4], shock: go > 0.5 ? 1 : 0, open: go ? 0.7 : 0.1, beard: 0.9 }); if (p > 0 && !tk) at2(sx + 170, 860 + 60 * Math.sin(t * 12) * (p < 1 ? 1 : 0), () => { rect(-9, 0, 18, 100, "#8A4F24", 7); rect(-30, -14, 60, 24, "#C5C9E6", 5); rect(-30, -58, 60, 46, "#FF8FC0", 10); }, { r: 0.4 }); if (go > 0) { bird("goose", lerp(1300, 950, go), GY + 8, { t, s: 1.75, f: -1, look: [0.8, 0], open: 0.3 + 0.4 * Math.abs(Math.sin(t * 9)), w: tk ? -0.5 : 0.3 }); key(lerp(1200, 812, go), 846, 1.0, Math.PI + 0.2 * Math.sin(t * 7)); if (t > w(4, 11) - 0.05) sign("OWNER", 905, 630, 54, C.yel, C.ink, { s: pr(t, w(4, 11) - 0.05, 0.25, E.back), r: 0.04 }); }
    snails(t, "#0E6A4F", "#4AC99B", { shock: tk });
  }

  // ---------- 5: state land ----------
  function gov(t) {
    const dn = pr(t, SAME - 0.1, NOB - SAME, E.io), up = pr(t, NOB + 0.05, 0.5, E.in), y = lerp(-300, GY - 184, dn) - 1100 * up; bgd("sun"); cloud(180, 570, 0.7, "#FFF0C2"); [[-40, 300, 150], [300, 420, 190], [760, 460, 170]].forEach(([x, q, h]) => ell(x + q / 2, GY, q, h, "#D9A53A")); ground(GY - 14, "#5FAF3E", "#B8EE7A"); sign("STATE LAND", 812, 640, 66, "#178268", "#FFF", { post: 380, s: pr(t, GOV + 0.1, 0.25, E.back) });
    const tent = () => { poly([[-200, 0], [0, -290], [200, 0]], C.ink); poly([[-184, -8], [0, -274], [184, -8]], C.coral); poly([[0, -274], [184, -8], [70, -8]], C.coralS); poly([[-52, -8], [0, -170], [52, -8]], "#5A1026"); line([[0, -290], [0, -330]], C.ink, 8); poly([[2, -330], [52, -314], [2, -298]], C.yel); }; const ty = up > 0 ? GY - 1100 * up : GY; if (ty > -400) { at2(330, ty, tent, { s: 1.4, r: up ? 0.04 * Math.sin(t * 14) : 0 }); }
    if (dn > 0 && y > -260) glove(330, y - 226, 0.92, { pinch: up > 0 || dn >= 1 ? 1 : 0 }); const ex = up > 0; snail(370, GY + 26, 1.2, { t, look: [0.4, ex ? -0.9 : 0], shock: ex ? 1 : dn * 0.6, open: ex ? 0.8 : 0.2, beard: 0.9 }); for (let i = 0; i < 6; i++) bloom(80 + i * 190, GY + 60 - (i % 2) * 14, 0.6, i, t); puff(t, NOB + 0.12, 330, GY, 200, "#FFF0C2"); if (t > STAYN - 0.05) cross(700, 880, 1.9 * pr(t, STAYN - 0.05, 0.22, E.back)); snails(t, "#D97B12", "#FFBA3F", { shock: ex });
  }

  // ---------- 6: the name on the title ----------
  function title(t) {
    const p = pr(t, w(6, 0) + 0.02, 0.4, E.back), n = pr(t, NAME - 0.1, 0.25, E.back), pl = clamp((t - NAME + 0.1) / 0.7); bgd("vio"); g.save(); g.globalAlpha *= 0.3; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * 0.3; poly([[560, 770], [560 + Math.cos(a) * 1200, 770 + Math.sin(a) * 1200], [560 + Math.cos(a + 0.26) * 1200, 770 + Math.sin(a + 0.26) * 1200]], "#8E75E0"); } g.restore(); ground(GY - 14, "#2C1A78", "#8E75E0");
    if (p > 0) sheet(600, 770, 560, 520, p, 0.015 * Math.sin(t * 2), "LAND TITLE", () => { rect(-220, -140, 200, 200, "#8FD8FF", 14); clip(() => box(-220, -140, 200, 200, 14), () => bird("goose", -132, 96, { t, s: 1.12, legs: false, look: [0.8, 0] })); rect(10, -130, 210, 16, "#CFC9EE", 8); rect(10, -92, 160, 16, "#CFC9EE", 8); rect(10, -54, 190, 16, "#CFC9EE", 8); text("OWNER", 0, 122, 44, "#8E8AB8"); if (n > 0) at2(0, 186, () => { rect(-200, -46, 400, 92, C.yel, 18); text("GOOSE", 0, 24, 74, C.ink); }, { s: n * (1 + 0.05 * hit(t, TITLE, 0.4)) }); }, "#5A3FB0"); if (n > 0) ring(t, NAME, 600, 950, 320, C.yel, 0.5);
    snail(158, GY + 8, 1.3, { t, look: [0.9, -0.3], shock: n * 0.7, open: 0.4 * n, beard: 0.9 }); if (t > w(6, 2) - 0.1 && pl < 1) at2(608 - 520 * pl, 962 - 420 * pl + 900 * pl * pl, () => { rect(-150, -44, 300, 88, "#FFF", 16); text("SNAIL", 0, 23, 68, "#D7263D"); }, { r: -0.03 - pl * 2.4, s: pr(t, w(6, 2) - 0.1, 0.22, E.back) }); snails(t, "#20105E", "#573ABD", { shock: 0 });
  }

  // ---------- 7: check the name, then check the house ----------
  function checkit(t) {
    const m = 0.08 * Math.sin(t * 5), tk = pr(t, PAY - 0.05, 0.22, E.back); bgd("teal"); ground(GY - 14, "#2E9E66", "#7FE0A0"); sheet(660, 760, 480, 480, 1, 0.02, "LAND TITLE", () => { [0, 1, 2].forEach((i) => rect(-190, -120 + i * 36, 380 - i * 60, 16, "#CFC9EE", 8)); text("OWNER", 0, 54, 40, "#8E8AB8"); rect(-190, 78, 380, 88, C.yel, 16); text("GOOSE", 0, 146, 66, C.ink); }, "#5A3FB0"); const a = pr(t, CHECK - 0.1, 0.35, E.io), lx = lerp(330, 560, a), ly = lerp(860, 882, a); bird("hornbill", 200, GY + 6, { t, s: 1.85, look: [0.9, -0.1], open: 0.25, w: -0.35 }); at2(lx, ly, () => { line([[-52, 52], [-128, 118]], "#7A3B12", 28); circ(0, 0, 92, C.ink); circ(0, 0, 78, "#DFF5FF"); clip(() => { g.beginPath(); g.arc(0, 0, 78, 0, TAU); }, () => { if (a > 0.9) { rect(-200, -34, 400, 110, C.yel); text("GOO", 20, 44, 104, C.ink); } }); ell(-28, -34, 22, 12, "rgba(255,255,255,.8)", -0.6); }, { r: m }); if (tk > 0) tick(880, 560, 1.5 * tk); snails(t, "#1C7A4C", "#4BC27A");
  }
  function water(t) {
    const pk = pr(t, LOOK - 0.15, 0.35, E.back), wt = t > SOME - 0.1, sh = t > WATER - 0.05 ? 1 : 0; bgd("blue"); cloud(170, 560, 0.7, "#E4F3FF"); home(400, GY - 8, 1.5, { t, look: [0.7, 0.3], mood: 1, blink: blink(t, 0.4), roof: "#7B5BD6", roofS: "#5A3FB0" }); ground(GY - 14, "#2E9E66", "#7FE0A0"); for (let i = 0; i < 6; i++) bloom(600 + (i % 3) * 92 + (i > 2 ? 40 : 0), GY + (i > 2 ? 58 : 18), 1.0 + (wt ? 0.25 * clamp((t - SOME) / 1.2) : 0), i, t); snail(330, GY + 30, 1.55, { t, look: [0.8, sh ? -0.2 : 0.3], open: 0.22, beard: 0.9, lid: 0.3 });
    if (wt) at2(560, 836, () => { rect(-62, -44, 116, 96, "#22B08C", 14); rect(-62, -44, 116, 18, "#4CE0B3", 8); line([[50, 30], [120, -28]], "#178268", 18); poly([[104, -46], [146, -30], [122, -4]], "#4CE0B3"); g.beginPath(); g.arc(-62, 6, 34, 1.2, 5.0); g.lineWidth = 13; g.strokeStyle = "#178268"; g.stroke(); for (let i = 0; i < 9; i++) { const q = mod(t * 1.7 + i / 9, 1); ell(136 + 70 * q + (i % 3) * 18, -12 + 190 * q * q, 6, 11, "#BFE9FF"); } }, { r: 0.24, s: 1.1 });
    if (pk > 0) at2(lerp(1240, 1000, pk), 0, () => { bird("goose", 0, GY + 20, { t, s: 1.7, f: -1, look: [0.8, 0.1], shock: wt ? 1 : 0, open: sh ? 0.8 : 0.1, w: 0.4 }); }); if (pk > 0) at2(1010, GY + 70, () => { [[-90, 0, 78], [0, -34, 96], [92, 0, 80]].forEach(([a, b, r], i) => circ(a, b, r, i % 2 ? "#2DB286" : "#1B9872")); }); snails(t, "#0B4A92", "#3590E3", { shock: 0 });
  }

  // ---------- words, order ----------
  const HEADS = [
    [0, STILL - 0.1, "40 YEARS", 128, C.cream, { sub: "in an empty house", sc: C.yel, ss: 86, p: FORTY }], [STILL, w(2, 0) - 0.3, "STILL NOT YOURS", 106, C.yel, { p: NOTY }],
    [w(2, 0) + 0.02, STAY - 0.12, "IN ENGLAND?", 118, C.cream, { sub: "it could be", at: w(2, 2), ss: 88, p: ENG }], [STAY, w(2, 13) - 0.12, "STAY 10 YEARS", 112, C.yel, { p: TEN }], [w(2, 13) - 0.02, w(3, 0) - 0.3, "YOU CAN ASK", 116, C.cream, { sub: "to become the owner", at: w(2, 17), ss: 78, p: OWNR }],
    [w(3, 0) + 0.02, w(3, 2) - 0.14, "IN MALAYSIA?", 114, C.cream, { p: MY }], [w(3, 2) - 0.02, w(3, 6) - 0.1, "NOT AFTER 10", 116, C.yel, { p: N10 }], [w(3, 6), w(3, 9) - 0.1, "NOT AFTER 40", 116, C.yel, { p: N40 }], [w(3, 9), w(4, 0) - 0.3, "NOT EVER", 128, C.yel, { p: EVER }],
    [w(4, 0) + 0.02, w(4, 3) - 0.06, "FIX THE ROOF", 116, C.cream, { p: ROOF }], [w(4, 3), w(4, 6) - 0.06, "PLANT A GARDEN", 106, C.cream, { p: GARD }], [w(4, 6), w(4, 9) - 0.1, "PAINT IT PINK", 114, "#FF9DC8", { p: PINK }], [w(4, 9), w(5, 0) - 0.3, "THE REAL OWNER", 104, C.yel, { sub: "can take it back", at: w(4, 12), sc: C.cream, ss: 86, p: BACK }],
    [w(5, 0) + 0.02, SAME - 0.1, "GOVERNMENT LAND?", 98, C.cream], [SAME, NOB - 0.12, "SAME THING", 120, C.yel], [NOB, w(6, 0) - 0.3, "NOBODY GETS IT", 108, C.cream, { sub: "just by staying", at: w(5, 7), ss: 84, p: STAYN }],
    [w(6, 0) + 0.02, w(6, 5) - 0.1, "ONE THING COUNTS", 100, C.cream, { p: COUNTS }], [w(6, 5), w(7, 0) - 0.3, "THE NAME", 128, C.yel, { sub: "on the title", at: w(6, 7), sc: C.cream, ss: 92, p: TITLE }],
    [w(7, 0) + 0.02, IFYOU - 0.3, "CHECK THAT NAME", 102, C.cream, { sub: "before you pay", at: w(7, 4), ss: 86, p: PAY }], [IFYOU + 0.02, SOME - 0.12, "OWN AN EMPTY HOUSE?", 92, C.cream, { sub: "go and look", at: w(7, 14), ss: 90, p: LOOK }], [SOME, FOL - 0.3, "SOMEONE MAY BE", 104, C.cream, { sub: "watering the plants", at: WATER - 0.05, ss: 78, p: w(7, 22) }],
  ];
  const NOTES = [
    [w(1, 8), w(2, 0) - 0.35, ["Staying there does not make you the owner."]],
    [w(2, 6), w(3, 0) - 0.35, ["Registered land, and the owner can object.", "Source: gov.uk"]],
    [w(3, 2), w(4, 0) - 0.35, ["“For any length of time whatsoever.”", "National Land Code, Section 341."]],
    [w(4, 9), w(5, 0) - 0.35, ["Through the court. Section 341."]],
    [w(5, 1), w(6, 0) - 0.35, ["National Land Code, Section 48."]],
    [w(6, 1), w(7, 0) - 0.35, ["Except in cases like fraud.", "National Land Code, Sections 89, 340."]],
    [w(7, 1), FOL - 0.35, ["Peninsular Malaysia. Not legal advice."]],
  ];
  film(hook, [[w(2, 0), england], [w(3, 0), malaysia], [w(4, 0), fix, 0, 1], [w(5, 0), gov], [w(6, 0), title], [w(7, 0), checkit, 0, 1], [IFYOU, water, 1, 0, 0.3], [FOL, (q) => hook(q - F), 0, -1, 0.5]]);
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
