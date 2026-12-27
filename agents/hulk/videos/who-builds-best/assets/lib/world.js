// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from kl-skyline-planet.
// Three planets reach for a crown -> EcoWorld -> Scientex -> Sime Darby Property -> nobody -> down to one building -> its check-up -> the ruler -> the contract -> the empty plot -> back to space, loops.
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

  // ---------- the cut list ----------
  const Z = { a: [at("vo02", 0) - 0.3, 0.6], b: [at("vo03", 0) - 0.32, 0.6], c: [at("vo04", 0) - 0.32, 0.6], wide: [at("vo05", 0) - 0.4, 0.55], dive: [at("vo06", 0) + 0.1, 1.2], room: [at("vo07", 0) - 0.32, 0.5], rule: [at("vo08", 0) - 0.4, 0.55], desk: [at("vo09", 0) - 0.3, 0.45], plot: [at("vo09", 7) - 0.32, 0.5], up: [at("vo10", 0) - 0.5, 0.65] };
  const ECO = at("vo02", 3), CUT = at("vo02", 5), SCI = at("vo03", 2), POP = at("vo03", 3), SIME = at("vo04", 4), YR = [7, 8, 9].map((i) => at("vo04", i)), ASK = at("vo05", 0), NONE = at("vo06", 0), FIT = at("vo06", 7);

  // ---------- facts (sources in SCRIPT.md) ----------
  const MIX = [["48%", "HOMES", 0.48], ["44%", "INDUSTRIAL", 0.44], ["8%", "COMMERCIAL", 0.08]]; // EcoWorld sales by type, year to Oct 2026
  const UNITS = 48754; // Scientex, Nov 2026: one house on the planet is 1,000
  const SCORES = [77.8, 82.33, 84, 85.5]; // average QLASSIC scores of four developers

  // ---------- the crown ----------
  function crown(x, y, { s = 1, r = 0, a = 1, t = 0 } = {}) { // x, y is the middle of its bottom edge
    at2(x, y, () => { g.translate(0, -34); g.rotate(r); g.translate(0, 34);
      const P = [[-50, 0], [-60, -56], [-29, -30], [0, -72], [29, -30], [60, -56], [50, 0]];
      poly(P, C.yel); clip(() => { g.beginPath(); P.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); }, () => { poly([[14, 10], [70, 10], [70, -90], [29, -30]], C.yelS); poly([[0, -72], [29, -30], [14, 10], [0, 10]], "#FFB72E"); poly([[-60, -56], [-50, 0], [-40, 0], [-48, -46]], C.yelL); });
      rect(-52, -19, 104, 20, "#E8871A", 6); rect(-52, -21, 104, 17, C.yelL, 6);
      [[-30, C.mint], [0, C.coral], [30, "#7FD8FF"]].forEach(([q, c]) => { circ(q, -12.5, 6, C.ink); circ(q, -12.5, 4.6, c); });
      [[-60, -58, 8], [0, -75, 9.5], [60, -58, 8]].forEach(([q, w, b]) => { circ(q, w, b, C.coral); circ(q - b * 0.3, w - b * 0.3, b * 0.3, "#FFD0C6"); });
      const f = mod(t * 0.9, 1); if (f < 0.25) at2(-34, -34, () => { poly([[0, -15], [3, -3], [15, 0], [3, 3], [0, 15], [-3, 3], [-15, 0], [-3, -3]], "#FFF"); }, { s: Math.sin((f / 0.25) * Math.PI), r: f * 3 });
    }, { s, a });
  }

  // ---------- three planets ----------
  const PL = {
    a: { x: 214, y: 822, r: 150, sd: 0.4, m: "#45DDB0", s: "#1FA583", l: "#9DF5D8", d: "#2BC496" },
    b: { x: 548, y: 938, r: 138, sd: 2.2, m: "#FF7F6E", s: "#D4476A", l: "#FFC2B0", d: "#F2655F" },
    c: { x: 868, y: 808, r: 150, sd: 4.1, m: "#56B8FF", s: "#2A74DB", l: "#BDE5FF", d: "#3C97F0" },
  };
  const CZ = 1.72; // how close the camera gets
  const NX = { a: 214, b: 548, c: 868 }, SIDE = [["a", Z.a, Z.b], ["b", Z.b, Z.c], ["c", Z.c, Z.wide]];
  function settle(t) { for (const k in NX) PL[k].x = NX[k] + SIDE.reduce((m, [j, i, o]) => m + (j === k ? 0 : Math.sign(NX[k] - NX[j]) * 150 * pr(t, i[0], i[1], E.io) * (1 - pr(t, o[0], o[1], E.io))), 0); }
  const bob = (k, t) => Math.sin(t * 1.9 + PL[k].sd) * 7;
  const HEAD = (k, dx = 0, dy = 0) => (t) => { const p = PL[k]; return [p.x + dx, p.y + bob(k, t) - Math.sqrt(p.r * p.r - dx * dx * 0.6) + 7 + dy]; };
  const pt = (x, y) => () => [x, y];

  // the crown's flight in space: [time, place, turn, height of the hop to the next place, size]. Times below zero are the end of the film, so it loops.
  const FLY = [
    [-3.2, pt(540, 1262), 0, 120, 0.25], [-2.3, HEAD("c"), 6.28, 70, 1.24], [-1.62, HEAD("b"), 0, 70, 1.24], [-0.95, HEAD("a"), 6.28, 0, 1.24], [-0.34, HEAD("a"), 6.28, 0, 1.24], [-0.08, HEAD("a", 62, 12), 6.98, 72, 1.24],
    [0.72, pt(500, 716), 12.9, 62, 1.24], [1.38, pt(752, 660), 18.6, 34, 1.24], [2.02, pt(470, 668), 12.2, 40, 1.24], [2.8, pt(214, 652), 6.28, 0, 0.9], [ECO - 0.16, pt(214, 644), 6.28, 0, 0.9, E.in],
    [ECO + 0.03, HEAD("a"), 6.28, 0, 0.88], [CUT + 0.02, HEAD("a"), 6.28, 0, 0.88], [CUT + 0.2, pt(216, 700), 6.9, 0, 0.84], [CUT + 0.5, pt(214, 908), 7.75, 0, 0.8], [CUT + 0.75, pt(214, 884), 8.1, 0, 0.8], [Z.b[0] - 0.02, pt(214, 900), 8.9, 330, 0.8],
    [SCI - 0.5, pt(548, 774), 12.566, 0, 0.9], [SCI - 0.14, pt(548, 766), 12.566, 0, 0.9, E.in], [SCI + 0.03, HEAD("b"), 12.566, 0, 0.88], [POP, HEAD("b"), 12.566, 14, 0.82], [POP + 0.3, HEAD("b", 20, -10), 12.9, 12, 0.8], [POP + 0.57, HEAD("b", -24, -10), 12.25, 12, 0.8], [POP + 0.84, HEAD("b", 28, -10), 13.0, 12, 0.8], [POP + 1.1, HEAD("b", 70, -4), 13.5, 160, 0.8],
    [SIME - 0.62, pt(868, 640), 18.85, 0, 0.9], [SIME - 0.16, pt(868, 632), 18.85, 0, 0.9, E.in], [SIME + 0.03, HEAD("c"), 18.85, 0, 0.88], [Z.wide[0] + 0.02, HEAD("c"), 18.85, 70, 0.88], [Z.wide[0] + 0.72, pt(540, 668), 25.13, 0, 1.24], [40, pt(540, 668), 25.13, 0, 1.24],
  ];
  const flying = (t) => { let i = 0; while (i < FLY.length - 2 && t >= FLY[i + 1][0]) i++; return [i, clamp((t - FLY[i][0]) / (FLY[i + 1][0] - FLY[i][0]))]; };
  function crownAt(t) {
    const [i, k] = flying(t), A = FLY[i], B = FLY[i + 1], a = A[1](t), b = B[1](t), q = (A[5] || E.lin)(k);
    let r = lerp(A[2], B[2], k), y = lerp(a[1], b[1], q) - 4 * A[3] * k * (1 - k), x = lerp(a[0], b[0], q);
    if (t > YR[2] - 0.1 && t < Z.wide[0] + 0.02) r += Math.sin(t * 17) * 0.2 * pr(t, YR[2] - 0.1, 0.5, E.lin); // it will not stay on
    if (t > ECO && t < CUT) r += Math.sin(t * 9) * 0.05;
    if (t > Z.wide[0] + 0.7) { y += Math.sin(t * 2.4) * 6; r += Math.sin(t * 1.7) * 0.08; }
    return { x, y, r, s: lerp(A[4], B[4], k), sq: [ECO, SCI, SIME, POP + 0.27, POP + 0.54, POP + 0.81].reduce((m, h) => m + hit(t, h + 0.03, 0.35), 0) };
  }

  function face(o) { // r = 100 units, looks at the crown by itself
    const b = { look: [0, 0], shock: 0, lid: 0, blink: 0, ...o }, op = o.open || 0, m = o.mood || 0;
    [-1, 1].forEach((s) => eye(s * 27 + (o.gap || 0) * s, -14, 17, b, o.skin)); if (o.gap) return;
    [-1, 1].forEach((s) => ell(s * 50, 12, 12, 8, "rgba(255,90,110,.35)")); g.strokeStyle = C.ink; g.lineCap = "round"; g.lineWidth = 5.5;
    if (op > 0.05) { ell(0, 24, 11, 11 * (0.45 + op * 0.75), C.ink); ell(0, 24 + 6 * op, 7, 5 * op, C.coral); } else { g.beginPath(); g.moveTo(-15, 20 - m * 4); g.quadraticCurveTo(0, 20 + m * 13, 15, 20 - m * 4); g.stroke(); }
  }
  const rim = (ang, r, fn, s = 1) => at2(0, 0, () => { g.translate(0, -r + 1); g.scale(s, s); fn(); }, { r: ang });
  const hut = (c, cs, w = 14) => { rect(-w / 2, -w * 0.8, w, w * 0.8 + 3, C.cream); rect(w * 0.12, -w * 0.8, w * 0.38, w * 0.8 + 3, C.creamS); rect(-w * 0.32, -w * 0.52, w * 0.26, w * 0.28, C.navyL); poly([[-w * 0.66, -w * 0.78], [0, -w * 1.32], [w * 0.66, -w * 0.78]], c); poly([[0, -w * 1.32], [w * 0.66, -w * 0.78], [w * 0.12, -w * 0.78]], cs); };
  const plant = (t, i) => { rect(-22, -20, 44, 24, "#8FA0E8"); rect(6, -20, 16, 24, "#6C7CCB"); [-22, -8, 6].forEach((x) => poly([[x, -20], [x + 14, -20], [x + 14, -30]], "#B9C6FF")); rect(12, -48, 9, 30, C.navyL); rect(12, -44, 9, 5, C.coral); for (let q = 0; q < 3; q++) { const c = mod(t * 0.7 + q / 3 + i * 0.4, 1); circ(16 + c * 8, -50 - c * 26, 4 + c * 7, `rgba(230,225,255,${0.7 * (1 - c)})`); } [-16, -6].forEach((x) => rect(x, -12, 6, 7, C.yelL)); };
  const shop = () => { rect(-17, -22, 34, 25, "#FFE3D8"); rect(-12, -11, 10, 14, C.navyL); rect(2, -12, 11, 9, "#7FD8FF"); [-17, -8.5, 0, 8.5].forEach((x, i) => rect(x, -26, 8.5, 9, i % 2 ? "#FFF" : C.coral, 2)); };
  const cup = (y, k = 1) => { // our own trophy, silver so that only the crown is gold
    g.lineWidth = 6; g.strokeStyle = "#B7A8E8"; [-1, 1].forEach((s) => { g.beginPath(); g.ellipse(s * 21, -46, 11, 13, 0, 0, TAU); g.stroke(); });
    rect(-5, -30, 10, 18, "#B7A8E8"); rect(-24, -14, 48, 14, C.navy, 4); g.beginPath(); g.moveTo(-23, -66); g.lineTo(23, -66); g.quadraticCurveTo(22, -28, 0, -26); g.quadraticCurveTo(-22, -28, -23, -66); fill("#EDE6FF"); g.beginPath(); g.moveTo(7, -66); g.lineTo(23, -66); g.quadraticCurveTo(22, -28, 0, -26); g.quadraticCurveTo(10, -34, 7, -66); fill("#C6B8F2"); rect(-26, -70, 52, 8, "#FFF", 4);
    if (y) at2(0, 14, () => { rect(-33, -15, 66, 30, C.ink, 9); text(y, 0, 9, 25, "#FFF6E3"); }, { s: k });
  };
  const wedge = (a, b, r) => { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, a, b); g.closePath(); };

  function skin(k, t, R) { // the painted ball, R = 150 or so
    const p = PL[k]; circ(0, 0, R, p.m);
    clip(() => { g.beginPath(); g.arc(0, 0, R, 0, TAU); }, () => {
      if (k === "a") { [[-92, -70, 60, 38, 0.4], [70, 84, 74, 36, -0.3], [104, -66, 40, 24, 0.5], [-84, 78, 46, 30, -0.2], [6, 128, 40, 18, 0]].forEach(([x, y, a, b, r]) => ell(x, y, a, b, p.d, r)); [[-60, 96, 11], [100, 20, 9], [48, -108, 12]].forEach(([x, y, a]) => { circ(x, y, a, p.s); circ(x + 2, y + 2, a * 0.72, "#27B38C"); }); }
      else if (k === "b") [[-96, 22], [-46, 16], [44, 24], [92, 18]].forEach(([y, h], i) => { g.beginPath(); g.moveTo(-160, y); for (let x = -160; x <= 160; x += 16) g.lineTo(x, y + Math.sin(x * 0.03 + t * 0.8 + i * 2) * 6); for (let x = 160; x >= -160; x -= 16) g.lineTo(x, y + h + Math.sin(x * 0.035 + t * 0.7 + i) * 6); g.closePath(); fill(i % 2 ? "#FF9A86" : p.d); });
      else { [[-104, 26], [-58, 14], [34, 20], [86, 30]].forEach(([y, h], i) => ell(0, y + h / 2, 190, h / 2 + 5, i % 2 ? "#7CCBFF" : p.d, -0.16)); ell(76, 66, 26, 15, C.cream, -0.16); ell(78, 67, 17, 9, "#BDE5FF", -0.16); }
      g.beginPath(); g.arc(0, 0, R + 60, 0, TAU); g.arc(-R * 0.22, -R * 0.2, R * 1.04, 0, TAU, true); fill(p.s + "B8"); // the night side
      ell(-R * 0.5, -R * 0.62, R * 0.32, R * 0.14, "rgba(255,255,255,.35)", -0.7);
    });
    g.beginPath(); g.arc(0, 0, R - 2, Math.PI * 0.95, Math.PI * 1.75); g.lineWidth = 4; g.lineCap = "round"; g.strokeStyle = p.l; g.stroke();
  }

  function arms(k, t, cr, R, on) { // both hands go for the crown when it is near
    const p = PL[k], px = p.x, py = p.y + bob(k, t);
    [-1, 1].forEach((s) => { const sx = s * R * 0.82, sy = -R * 0.34, dx = cr.x + s * 44 - px - sx, dy = cr.y - 20 - py - sy, d = Math.hypot(dx, dy), w = clamp((330 - d) / 160) * on, L = Math.min(d, 128), hx = lerp(sx + s * 34, sx + (dx / d) * L, w), hy = lerp(sy + 58 + Math.sin(t * 3 + s) * 5, sy + (dy / d) * L, w);
      g.beginPath(); g.moveTo(sx * 0.9, sy * 0.9); g.quadraticCurveTo((sx + hx) / 2 + s * 24 * (1 - w * 0.6), (sy + hy) / 2 + 8, hx, hy); g.lineWidth = 19; g.lineCap = "round"; g.strokeStyle = p.s; g.stroke(); circ(hx, hy, 17, p.l); circ(hx + 3, hy + 4, 13, p.m); });
  }

  function planet(k, t, cr, front) {
    const p = PL[k], R = p.r, dx = cr.x - p.x, dy = cr.y - 40 - p.y, d = Math.hypot(dx, dy), near = clamp((360 - d) / 200), look = [clamp(dx / 110, -1, 1), clamp(dy / 110, -1, 1)];
    const land = k === "a" ? hit(t, ECO + 0.03, 0.5) + hit(t, -0.95, 0.4) : k === "b" ? [SCI, POP + 0.27, POP + 0.54, POP + 0.81].reduce((m, h) => m + hit(t, h + 0.03, 0.4), 0) : hit(t, SIME + 0.03, 0.5);
    const worn = (k === "a" && ((t > ECO && t < CUT) || (t > -0.95 && t < -0.3))) || (k === "b" && t > SCI && t < POP) || (k === "c" && t > SIME && t < Z.wide[0]);
    const still = t > Z.wide[0] + 0.5 && t < NONE + 2, cut = k === "a" ? pr(t, CUT, 0.4, E.back) * (1 - pr(t, Z.b[0] + 0.15, 0.3)) : 0;
    const st = 0.09 * near * (worn || still ? 0 : 1), sq = 0.13 * land;
    at2(p.x, p.y + bob(k, t), () => {
      if (cut < 0.5) { circ(0, 0, R * 1.26, p.m + "1C"); circ(0, 0, R * 1.12, p.m + "2E"); }
      if (k === "c") orbit3(t, false);
      const ang = Math.atan2(dy, dx) + Math.PI / 2;
      if (cut < 0.01) arms(k, t, cr, R, worn ? 0 : 1);
      at2(0, 0, () => { at2(0, 0, () => {
        if (k === "b") houses(t, R);
        if (k === "a") { [[-0.9, 0], [-0.5, 1], [0.62, 1], [1.05, 0], [2.3, 1], [-2.2, 0]].forEach(([a, q]) => rim(a, R, () => (q ? tree(0, 6, 0.42) : hut(C.coral, C.coralS, 19)), 1 - clamp(cut * 3))); }
        if (cut > 0.01) return slices(t, cut, R, look);
        skin(k, t, R);
      });
      if (cut <= 0.01) at2(0, 6, () => face({ look, skin: p.d, blink: blink(t, p.sd), mood: worn ? 1 : still ? 0.1 : 0.5, open: worn ? (k === "c" ? 0.4 : 0.5) : still ? 0 : near > 0.4 ? 0.8 : 0, shock: still ? 0.25 : near * 0.5 * (worn ? 0 : 1) }), { s: R / 100 });
      }, { sx: 1 + sq * 0.6 - st * 0.4, sy: 1 - sq + st, r: worn || cut > 0 ? 0 : Math.sin(ang) * 0.12 * near });
      if (k === "c") orbit3(t, true);
    });
  }

  // EcoWorld's sales, cut like an orange: the angles are the shares
  function slices(t, k, R, look) {
    const a0 = -90 * DEG, a1 = a0 + MIX[0][2] * TAU, a2 = a1 + MIX[1][2] * TAU, a3 = a2 + MIX[2][2] * TAU, o = 58 * k, wob = Math.sin(t * 5) * 1.5 * k;
    const S = [[a0, a1, o, wob, "#C9FBE9", "#8EEBCB"], [a1, a2, -o, 6 * k - wob, "#C9D3FF", "#9FB0F5"], [a2, a3, -o - 14 * k, -20 * k + wob, "#FFD2C4", "#FFA994"]];
    S.forEach(([a, b, x, y, c, cs], i) => at2(x, y, () => {
      const pop = pr(t, CUT + 0.18 + i * 0.12, 0.4, E.back);
      if (i === 0) [-68, -44, -20, 4, 28, 52].forEach((q, j) => rim((q + 90) * DEG, R, () => hut(j % 2 ? C.coral : "#FF9A4D", C.coralS, 22), pop));
      if (i === 1) [118, 158, 198].forEach((q, j) => rim((q + 90) * DEG, R, () => plant(t, j), pop));
      if (i === 2) rim(((a2 + a3) / 2) + 90 * DEG, R, shop, pop);
      wedge(a, b, R); fill(PL.a.m); clip(() => wedge(a, b, R), () => { circ(0, 0, R - 13, c); g.beginPath(); g.arc(0, 0, R - 13, 0, TAU); g.arc(-10, -10, R - 20, 0, TAU, true); fill(cs); const n = Math.max(2, Math.round((b - a) / 0.42)); for (let j = 1; j < n; j++) { const q = lerp(a, b, j / n); line([[Math.cos(q) * 26, Math.sin(q) * 26], [Math.cos(q) * (R - 24), Math.sin(q) * (R - 24)]], "rgba(255,255,255,.5)", 3); } });
      if (i < 2) { const s = i ? -1 : 1, b2 = { look: [-s * 0.9, clamp(look[1], -1, 1)], shock: 0.8, lid: 0, blink: 0 }; eye(s * 58, -66, 23, b2, PL.a.d); }
      const tx = pr(t, i === 0 ? at("vo02", 6) - 0.05 : i === 1 ? at("vo02", 8) : at("vo02", 9) + 0.05, 0.3, E.back) * (1 + 0.18 * (i ? 0 : hit(t, at("vo02", 10), 0.5)));
      if (i < 2) at2(i ? -70 : 72, 14, () => { text(MIX[i][0], 0, 0, 52, C.ink); text(MIX[i][1], 0, 24, i ? 19 : 24, C.ink); }, { s: tx });
      else at2(-92, -104, () => { line([[40, 0], [70, 0]], C.ink, 5); rect(-56, -22, 112, 44, C.ink, 12); text(MIX[2][0], 0, -2, 21, "#FFD2C4"); text(MIX[2][1], 0, 14, 14, "#FFD2C4"); }, { s: tx });
    }));
  }

  // Scientex: 48 houses and one that is three quarters built, 1,000 homes each
  const HN = UNITS / 1000, HF = Math.floor(HN), born = (i) => POP + 0.04 + (i / HF) * 1.3, away = (t) => t > Z.a[0] + 0.5 && t < Z.wide[0];
  const built = (t) => { let n = 0; for (let i = 0; i < HF; i++) if (t > born(i)) n++; return n; };
  function houses(t, R) {
    for (let i = 0; i <= HF; i++) { const p = away(t) ? pr(t, born(Math.min(i, HF - 1)), 0.3, E.back) : 1, q = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (TAU / (HF + 1)); if (p <= 0) continue;
      rim(q, R, () => { if (i < HF) return hut(["#FFC4B6", "#8FE8FF", "#FFE08A"][i % 3], ["#F59A8C", "#55C3EA", C.yelS][i % 3], 16); rect(-8, -7, 16, 10, C.cream); line([[-9, 0], [-9, -19], [9, -19], [9, 0]], C.yelS, 2); }, p); }
  }

  // Sime Darby Property: one trophy a year, circling like moons
  function orbit3(t, front) {
    const rx = 232, ry = 58, sp = t * 0.9; g.beginPath(); g.ellipse(0, 18, rx, ry, -0.1, front ? 0.05 : Math.PI + 0.05, front ? Math.PI - 0.05 : TAU - 0.05); g.lineWidth = 3; g.strokeStyle = "rgba(190,230,255,.4)"; g.stroke();
    [2024, 2025, 2026].forEach((y, i) => { const shown = t > Z.a[0] + 0.5, w = shown ? pr(t, Z.wide[0], 0.5, E.io) : 1, p = shown ? pr(t, YR[i] - 0.05, 0.4, E.back) : 1; if (p <= 0) return;
      const a = shown ? [2.62, 1.57, 0.52][i] + (t - YR[2]) * 0.14 + Math.max(0, t - Z.wide[0]) * 0.8 : sp + (i * TAU) / 3, s = Math.sin(a); if (s > 0 !== front) return; // close up, all three pass in front
      const x = Math.cos(a) * rx, yy = 18 + s * ry - x * 0.1; at2(x, yy + lerp(38, 30, w), () => cup(w < 1 ? String(y) : null, 1 - w), { s: p * lerp(0.74, 0.62, w) * (1 + 0.15 * s) }); });
  }

  // ---------- space ----------
  const F = Q.film, W0 = [540, 800, 1], near = (k) => [NX[k], PL[k].y - { a: 38, b: 44, c: 40 }[k], CZ];
  function cam(t) {
    const K = [[Z.a, near("a")], [Z.b, near("b")], [Z.c, near("c")], [Z.wide, W0]]; let v = [...W0];
    K.forEach(([z, to]) => { const k = pr(t, ...z, E.io); v = v.map((q, i) => lerp(q, to[i], k)); });
    v[2] *= 1 + 0.035 * keys(t, [[0, 0], [Z.a[0], 1, 3.6], [Z.b[0], 0, 0.6], [Z.b[0] + 0.6, 1, 3.4], [Z.c[0], 0, 0.6], [Z.c[0] + 0.6, 1, 3.4], [Z.wide[0], 0, 0.6]], E.lin);
    return v;
  }
  const comet = (t, a, d, x0, y0, x1, y1) => { const k = (t - a) / d; if (k < 0 || k > 1) return; const x = lerp(x0, x1, k), y = lerp(y0, y1, k), q = Math.hypot(x1 - x0, y1 - y0); for (let i = 0; i < 16; i++) circ(x - ((x1 - x0) / q) * i * 11, y - ((y1 - y0) / q) * i * 11, 6 * (1 - i / 16), `rgba(255,246,227,${0.7 * (1 - i / 16)})`); };
  function sky(t, c) {
    g.fillStyle = "#1A0D4A"; g.fillRect(-20, -20, W + 40, H + 40); const px = (c[0] - 540) * 0.35, py = (c[1] - 800) * 0.35;
    const ask = pr(t, ASK - 0.1, 0.35) * (t > 0 ? 1 : 0), hue = mix("#6B2FD6", "#C2347E", ask); halo(560 - px * 0.6, 760 - py, [1180, 900, 660, 440, 260], [0.09, 0.18, 0.29, 0.41, 0.52].map((q) => mix("#1A0D4A", hue, q)));
    if (ask > 0) { g.save(); g.globalAlpha *= ask; at2(540, 640, () => { for (let i = 0; i < 18; i += 2) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 1900, (i / 18) * TAU, ((i + 1) / 18) * TAU); g.closePath(); fill("rgba(255,255,255,.07)"); } }, { r: t * 0.14 }); g.restore(); }
    [[140, 420, 210, "#3FD0C8"], [960, 1120, 260, "#FF6FA8"], [900, 480, 150, "#6F8CFF"]].forEach(([x, y, r, q]) => glow(x - px * 0.8, y - py * 0.8, r * 1.7, q, 0.2));
    for (let i = 0; i < 120; i++) { const z = 0.4 + rnd(i + 9) * 0.9, x = mod(rnd(i + 1) * 1240 - px * z * 1.6, 1240) - 80, y = mod(rnd(i * 3 + 2) * 2000 - py * z * 1.6, 2000) - 40, r = 1.3 + rnd(i * 7) * 3, al = clamp(0.5 + 0.42 * Math.sin(t * (1 + rnd(i) * 2) + i * 2), 0.1, 1); g.globalAlpha = al; if (i % 8 === 0) { line([[x - r * 2.6, y], [x + r * 2.6, y]], "#FFF6E3", 2); line([[x, y - r * 2.6], [x, y + r * 2.6]], "#FFF6E3", 2); } else circ(x, y, r, i % 5 ? "#FFE9C4" : "#BDE5FF"); } g.globalAlpha = 1;
    comet(t, 0.5, 0.9, -60, 560, 520, 1180); comet(t, 4.0, 1, 1160, 180, 300, 620); comet(t, 8.2, 1, -80, 250, 700, 560); comet(t, 12.0, 1, 1140, 1240, 420, 1560); comet(t, -2.4, 0.9, 1140, 560, 500, 1000);
  }
  function earth(t) { // home, at the bottom of the picture from the first frame
    const y0 = 1262, R = 1500, cy = y0 + R; [[90, 0.1], [54, 0.16], [24, 0.3]].forEach(([d, a]) => circ(540, cy, R + d, `rgba(120,210,255,${a})`));
    [[-0.215, 9, 26], [-0.13, 11, 40], [-0.1, 9, 28], [-0.06, 12, 54], [-0.035, 9, 34], [-0.012, 15, 78], [0.012, 15, 78], [0.04, 10, 40], [0.062, 13, 62], [0.1, 9, 30], [0.14, 12, 44], [0.2, 9, 24]].forEach(([a, w, h], i) => at2(540, cy, () => { rect(-w, -R - h, w * 2, h + 12, i % 3 ? "#5B7BEA" : "#7C97F6", 3); rect(w * 0.3, -R - h, w * 0.7, h + 12, "#4461CB"); for (let q = 8; q < h - 4; q += 11) rect(-w * 0.6, -R - h + q, w * 0.7, 5, (i + q) % 3 ? C.yelL : "#A9C0FF"); }, { r: a }));
    circ(540, cy, R, "#2C7BE5"); clip(() => { g.beginPath(); g.arc(540, cy, R, 0, TAU); }, () => {
      ell(540, y0 + 26, 420, 74, "#3CC488"); ell(400, y0 + 92, 250, 62, "#3CC488", 0.2); ell(690, y0 + 104, 170, 40, "#2FAE78", -0.2); ell(60, y0 + 190, 190, 60, "#3CC488", -0.3); ell(960, y0 + 260, 260, 90, "#3CC488", 0.3); ell(420, y0 + 420, 330, 120, "#2FAE78"); ell(480, y0 + 60, 120, 22, "#6FE0AC");
      g.beginPath(); g.arc(540, cy + 26, R, 0, TAU); g.rect(-400, y0 - 60, 2000, 2000); g.save(); g.globalAlpha *= 0.55; g.fillStyle = "#8EE3FF"; g.fill("evenodd"); g.restore();
      [[180, 150, 0.8, 9], [820, 190, 1, -7], [420, 300, 1.2, 6], [960, 420, 0.9, -8], [120, 470, 1.1, 7]].forEach(([x, y, s, v]) => cloud(x + v * t, y0 + y, s, "#EAF5FF"));
    });
  }
  const helmet = (x, y, r) => { circ(x, y, r, "rgba(190,230,255,.24)"); g.beginPath(); g.arc(x, y, r, 0, TAU); g.lineWidth = 5; g.strokeStyle = "#EAF6FF"; g.stroke(); g.beginPath(); g.arc(x, y, r * 0.76, Math.PI * 1.08, Math.PI * 1.42); g.lineWidth = 7; g.lineCap = "round"; g.strokeStyle = "rgba(255,255,255,.85)"; g.stroke(); };
  const naut = (kind, x, y, s, f, t, cr, w) => { const look = [clamp(((cr.x - x) * f) / 200, -1, 1), clamp((cr.y - y) / 200, -1, 1)], r = Math.sin(t * 1.3 + x) * 0.16; at2(x, y + Math.sin(t * 1.7 + x) * 9, () => { bird(kind, 0, 90 * s, { t, s, f, look, legs: false, w }); const h = { king: [26, -4, 66], goose: [34, -98, 62], hornbill: [48, -52, 88] }[kind]; helmet(h[0] * s * f, h[1] * s, h[2] * s); }, { r }); };
  function trail(t, z) {
    const [i, k] = flying(t), v = Math.hypot(crownAt(t + 0.02).x - crownAt(t - 0.02).x, crownAt(t + 0.02).y - crownAt(t - 0.02).y); if (v < 7) return;
    for (let j = 1; j < 15; j++) { const c = crownAt(t - j * 0.022), a = clamp((v - 7) / 12) * (1 - j / 15); circ(c.x + (rnd(j) - 0.5) * 26, c.y - 34 + (rnd(j * 3) - 0.5) * 26, (j % 3 ? 5 : 9) * (1 - j / 18) * c.s, j % 2 ? `rgba(255,224,138,${a})` : `rgba(255,246,227,${a})`); }
  }
  function space(t, own = true) { // t runs below zero at the end of the film
    settle(t); const c = cam(t), cr = crownAt(t); sky(t, c);
    g.save(); g.translate(540, 800); g.scale(c[2], c[2]); g.translate(-c[0], -c[1]); earth(t);
    const far = t < Z.b[0] ? 1 - pr(t, Z.a[0], 0.3) : pr(t, Z.wide[0] + 0.12, 0.3); if (far > 0) { g.save(); g.globalAlpha *= far; naut("king", 112, 1062, 0.62, 1, t, cr, 0.4 + Math.sin(t * 5) * 0.5); naut("hornbill", 962, 1070, 0.56, -1, t, cr, 0.4 + Math.sin(t * 4 + 1) * 0.5); g.restore(); }
    ["b", "a", "c"].forEach((k) => planet(k, t, cr)); if (own) { trail(t, c[2]); at2(cr.x, cr.y, () => crown(0, 0, { r: cr.r, t }), { sx: cr.s * (1 + 0.16 * cr.sq), sy: cr.s * (1 - 0.2 * cr.sq) }); }
    confetti(t, SIME + 0.05, PL.c.x, PL.c.y - 160, 36, { vx: 330, vy: 420, gy: 800, seed: 8, life: 1.2 });
    [[ECO, "a"], [SCI, "b"], [SIME, "c"]].forEach(([h, k]) => { const q = (t - h - 0.02) / 0.35; if (q > 0 && q < 1) for (let i = 0; i < 9; i++) { const an = Math.PI + (i / 8) * Math.PI, d = 66 + q * 60; line([[PL[k].x + Math.cos(an) * d, PL[k].y - PL[k].r + Math.sin(an) * d * 0.7], [PL[k].x + Math.cos(an) * (d + 26 * (1 - q)), PL[k].y - PL[k].r + Math.sin(an) * (d + 26 * (1 - q)) * 0.7]], C.yelL, 5 * (1 - q)); } });
    g.restore();
  }

  // ---------- down on the ground ----------
  const GY = 1010, HX = 540, HW = 250, HH = 318, RF = GY - HH; // our one small building
  function soil(t, c = ["#4CC98C", "#2F9E6C", "#5A2FB0", "#43208C"]) {
    rect(-6000, GY + 6, 12000 + W, 9000, c[1]); [-6000, W + 19].forEach((x) => { rect(x, GY + 6, 5981, 54, c[0]); rect(x, GY + (x < 0 ? 190 : 180), 5981, 9000, c[2]); rect(x, GY + (x < 0 ? 470 : 480), 5981, 9000, c[3]); }); rect(-20, H, W + 40, 8000, c[3]); g.beginPath(); g.moveTo(-20, GY + 6); g.quadraticCurveTo(540, GY - 26, W + 20, GY + 6); g.lineTo(W + 20, GY + 60); g.lineTo(-20, GY + 60); fill(c[0]);
    g.beginPath(); g.moveTo(-20, GY + 190); g.quadraticCurveTo(300, GY + 150, 560, GY + 196); g.quadraticCurveTo(820, GY + 240, W + 20, GY + 180); g.lineTo(W + 20, H + 20); g.lineTo(-20, H + 20); fill(c[2]);
    g.beginPath(); g.moveTo(-20, GY + 470); g.quadraticCurveTo(340, GY + 520, 640, GY + 460); g.quadraticCurveTo(860, GY + 420, W + 20, GY + 480); g.lineTo(W + 20, H + 20); g.lineTo(-20, H + 20); fill(c[3]);
    for (let i = 0; i < 34; i++) ell(rnd(i + 40) * W, GY + 250 + rnd(i * 3 + 9) * 620, 9 + rnd(i) * 15, 6 + rnd(i * 2) * 8, "rgba(220,190,255,.13)", rnd(i) * 3);
    at2(220, GY + 400, () => { line([[-54, 0], [54, 0]], "#EFDDFB", 17); [[-60, -11], [-60, 11], [60, -11], [60, 11]].forEach(([x, y]) => circ(x, y, 14, "#EFDDFB")); }, { r: 0.3 });
    crown(830, GY + 640, { s: 0.9, r: 0.5, t: 0 }); // somebody else's, long buried
    poly([[470, GY + 700], [510, GY + 646], [550, GY + 700], [510, GY + 772]], C.mint); poly([[510, GY + 646], [550, GY + 700], [510, GY + 772]], C.mintS);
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
  const SKY1 = ["#1E6FD9", "#8BE4FF"];
  function day(c, sun = [830, 640]) { g.fillStyle = c[0]; g.fillRect(-20, -20, W + 40, H + 40); halo(540, 800, [1200, 940, 720, 520, 340], [0.12, 0.24, 0.38, 0.54, 0.72].map((q) => mix(c[0], c[1], q * (c[2] || 1)))); glow(sun[0], sun[1], 250, "#FFE9B8", 0.5); circ(sun[0], sun[1], 84, "#FFE9B8"); circ(sun[0], sun[1], 66, "#FFF6DC"); }
  // big names stand behind it with their signs lit; the signs go out on "not a brand"
  const BIG = [[-10, 205, 470, "#5A49C8", "#4536A6"], [212, 168, 372, "#7663E0", "#5C4AC4"], [872, 176, 400, "#7663E0", "#5C4AC4"], [1082, 210, 520, "#5A49C8", "#4536A6"]];
  function street(t, bg = true) {
    const off = pr(t, at("vo06", 8) - 0.05, 0.2), fall = (i) => pr(t, at("vo06", 10) + i * 0.05, 0.5, E.spring);
    if (bg) day(SKY1); [[90, 560, 0.8, 9], [980, 500, 0.7, -8], [330, 640, 0.5, 6], [660, 540, 0.55, -5]].forEach(([x, y, s, v]) => cloud(x + v * (t - 17), y, s, "rgba(255,255,255,.9)"));
    [[60, 150], [330, 210], [420, 150], [655, 180], [735, 240], [960, 170]].forEach(([x, h], i) => rect(x, GY - h, 84, h + 20, i % 2 ? "#5FA8F0" : "#6DB4F5", 6));
    BIG.forEach(([x, w, h, m, s], i) => { rect(x - w / 2, GY - h, w, h + 20, m, 8); rect(x + w / 2 - w * 0.24, GY - h, w * 0.24, h + 20, s, 8); for (let r = 0; r < Math.floor((h - 90) / 38); r++) for (let c = 0; c < 4; c++) rect(x - w * 0.4 + c * w * 0.2, GY - h + 78 + r * 38, w * 0.12, 20, (r * 3 + c + i) % 4 === 1 ? "#FFE9A8" : "#36288C", 2);
      if (i === 0 || i === 3) return; at2(x - 62, GY - h - 6, () => { rect(-3, -4, 6, 14, C.navy); rect(118, -4, 6, 14, C.navy); rect(-20, -58, 164, 56, off > 0.5 ? "#4A4270" : C.coral, 10); rect(-14, -52, 152, 44, off > 0.5 ? "#3A3360" : C.coralS, 7); text("BRAND", 62, -18, 38, off > 0.5 ? "#7A70A8" : "#FFF"); if (off < 1) glow(62, -30, 120, "#FF8A7D", 0.5 * (1 - off)); }, { r: 0.2 * fall(i) * (i === 1 ? 1 : 0) }); });
    soil(t); [[96, 0.95], [330, 0.8], [760, 0.85], [1000, 1]].forEach(([x, s]) => tree(x, GY + 4, s));
    const sat = t > FIT, lk = Z.dive[0] + 0.5, cy = crownDive(t)[1];
    flats(HX, GY, HW, HH, { look: sat ? [Math.sin((t - FIT) * 1.6) * 0.5, -0.5] : [0, -0.9], shock: sat ? 0.7 * hit(t, FIT, 1.6) : 0.5 * pr(t, lk, 0.3), open: sat ? 0.8 : 0.3, mood: 1, blink: blink(t, 0.8), sq: 0.12 * hit(t, FIT + 0.02, 0.45) });
    const jump = sat ? 34 * Math.abs(Math.sin((t - FIT) * 7)) * clamp(1.6 - (t - FIT)) : 0; bird("goose", 262, GY + 8, { t, s: 0.72, look: [0.7, -0.9], w: sat ? 0.6 + Math.sin(t * 20) : 1.9, open: sat ? 0.7 : 0, shock: sat ? 0.4 : 0, air: jump }); bird("king", 806, GY + 8, { t, s: 0.72, f: -1, look: [0.7, -0.9], w: sat ? 0.7 + Math.sin(t * 24) : 1.9, shock: sat ? 0.4 : 0, air: jump * 0.8 });
  }
  const EW = 1262, SC = 9; // Earth's top in space, and how much bigger the street is
  function crownDive(t) { const [a, d] = Z.dive, k = clamp((t - a) / (FIT - a)); return [540 + Math.sin(k * Math.PI) * 46, k < 1 ? keys(t, [[0, 668], [a, 760, 0.5], [a + 0.5, RF - 34 * (HW / 250) + 3, FIT - a - 0.5]], E.in) : RF - 34 + 3, lerp(0, TAU * 2, E.out(k)), lerp(1.24, 0.94, k) * (1 + 0.4 * Math.sin(k * Math.PI))]; }
  function rush(k, seed = 0) { // clouds blow past the camera
    for (let i = 0; i < 30; i++) { const q = clamp((k - 0.1 - rnd(i + seed) * 0.34) / 0.46); if (q <= 0 || q >= 1) continue; const a = rnd(i * 5 + seed) * TAU, d = 40 + 1250 * q * q; g.save(); g.globalAlpha *= clamp(Math.sin(q * Math.PI) * 1.8); cloud(540 + Math.cos(a) * d, 800 + Math.sin(a) * d, 0.6 + 5 * q * q, i % 3 ? "#FFFFFF" : "#DDEEFF"); g.restore(); }
  }
  // k 0 = in space, 1 = on the street
  function descend(t, ts, k, low, c, seed) {
    const py = lerp(EW, GY, k), a = clamp((k - 0.4) / 0.32); g.fillStyle = c[0]; g.fillRect(-20, -20, W + 40, H + 40);
    if (a < 1) at2(540, py, () => { g.translate(-540, -EW); space(ts, false); }, { s: SC ** k });
    if (a > 0) { g.save(); g.globalAlpha *= a; day(c, low === plot ? [540, 700] : undefined); g.restore(); at2(540, py, () => { g.translate(-540, -GY); low(t, false); }, { s: SC ** (k - 1), a }); }
    rush(k, seed);
  }

  // ---------- the check-up ----------
  const TK = [at("vo07", 1), at("vo07", 3), at("vo07", 5)], QL = at("vo07", 8) - 0.05;
  // a scale that can be a half-circle dial (bend 1) or a flat ruler (bend 0). u runs 0..1
  const L0 = 860, bent = (u, b) => { const s = (u - 0.5) * L0; if (b < 0.004) return [s, 0, 0]; const R = L0 / (Math.PI * b), a = s / R; return [R * Math.sin(a), R * (1 - Math.cos(a)), a]; };
  function scale(x, y, s, b, o = {}) {
    at2(x, y, () => { const path = (a, z, c, w) => { g.beginPath(); for (let i = 0; i <= 60; i++) { const [px, py] = bent(lerp(a, z, i / 60), b); i ? g.lineTo(px, py) : g.moveTo(px, py); } g.strokeStyle = c; g.lineWidth = w; g.lineCap = "butt"; g.stroke(); };
      path(-0.012, 1.012, C.ink, 78); path(0, 1, C.cream, 62); if (o.glow > 0) { path(0.778, lerp(0.778, 0.855, o.glow), C.mint, 62); }
      for (let i = 0; i <= 50; i++) { const [px, py, a] = bent(i / 50, b), big = i % 25 === 0, mid = i % 5 === 0; at2(px, py, () => rect(-(big ? 3 : 2), -31, big ? 6 : 4, big ? 34 : mid ? 25 : 14, C.ink, 1), { r: a }); }
      [[0, "0"], [0.5, "50"], [1, "100"]].forEach(([u, n]) => { const [px, py, a] = bent(u, b), q = u ? (u === 1 ? -36 : 0) : 18; at2(px, py, () => text(n, q, 26, 26, C.ink), { r: a }); });
      if (o.needle != null) { const R = L0 / Math.PI, a = (o.needle - 0.5) * Math.PI; at2(0, R, () => { poly([[-12, 0], [0, -R + 62], [12, 0]], C.coral); poly([[0, 0], [0, -R + 62], [12, 0]], C.coralS); }, { r: a, a: o.na }); at2(0, R, () => { circ(0, 0, 30, C.ink); circ(0, 0, 13, C.cream); }, { a: o.na }); }
    }, { s });
  }
  const hat = (x, y, s, f, t, air = 0) => at2(x, y - air, () => at2(2, -168, () => { rect(-50, -8, 96, 13, C.yelS, 6); g.beginPath(); g.arc(-4, -4, 38, Math.PI, 0); g.closePath(); fill(C.yel); g.beginPath(); g.arc(-4, -4, 38, -Math.PI / 2.6, 0); g.lineTo(8, -4); g.closePath(); fill(C.yelS); rect(-11, -46, 14, 40, C.yelL, 6); }, { r: -0.2 }), { sx: s * f * (1 + Math.sin(t * 2.6 + 6.5) * 0.012 * 0.7), sy: s * (1 - Math.sin(t * 2.6 + 6.5) * 0.012) });
  const tick = (x, y, r, k) => at2(x, y, () => { circ(0, 4, r, "rgba(27,17,71,.35)"); circ(0, 0, r, "#FFF"); circ(0, 0, r * 0.86, C.mintS); line([[-r * 0.38, r * 0.02], [-r * 0.08, r * 0.32], [r * 0.42, -r * 0.3]], "#FFF", r * 0.2); }, { s: k });
  const DX = 540, DY = 526, DS = 0.62, FL = 1056;
  function checkup(t, dial = true) {
    g.fillStyle = "#2B6FC9"; g.fillRect(-20, -20, W + 40, H + 40); halo(540, 700, [900, 700, 520], ["#3179D3", "#3B86DE", "#4793E8"]);
    // three walls: tiles, a door, fresh paint
    rect(-20, 700, 372, 360, "#CFF3FF"); for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) rect(-16 + c * 62, 704 + r * 60, 56, 54, (r + c) % 4 === 1 ? "#7FD8FF" : (r * 2 + c) % 5 === 0 ? "#A6E6FF" : "#F4FCFF", 5); [[2, 1], [4, 3]].forEach(([c, r]) => poly([[-16 + c * 62 + 8, 704 + r * 60 + 10], [-16 + c * 62 + 22, 704 + r * 60 + 10], [-16 + c * 62 + 10, 704 + r * 60 + 26]], "#FFF")); rect(-20, 688, 376, 16, "#8ED6F2", 4);
    rect(424, 740, 236, 320, "#FFF6E3", 10); rect(442, 758, 200, 302, C.coralS, 6); rect(442, 758, 186, 302, C.coral, 6); [[462, 780], [545, 780], [462, 912], [545, 912]].forEach(([x, y]) => { rect(x, y, 64, 112, C.coralS, 6); rect(x + 5, y + 6, 59, 106, "#FF7A6B", 5); }); circ(618, 920, 10, C.yel);
    rect(716, 700, 400, 360, "#EADCF8"); const pk = pr(t, Z.room[0] + 0.1, TK[2] - Z.room[0] - 0.15, E.io), sw = 5 * pk, col = Math.min(4, Math.floor(sw)), fr = sw - col; g.save(); box(716, 700, 400, 360); g.clip(); for (let i = 0; i <= col; i++) { const hh = i < col ? 360 : 360 * fr; rect(724 + i * 76, i % 2 ? 1060 - hh : 700, 80, hh, C.yel, 6); rect(724 + i * 76, i % 2 ? 1060 - hh : 700, 8, hh, C.yelL); } g.restore();
    const rx = 764 + col * 76, ry = col % 2 ? 1060 - 360 * fr : 700 + 360 * fr; at2(rx, pk < 1 ? ry : 760, () => { line([[0, 0], [0, 34], [30, 34], [30, 96]], C.navyL, 8); rect(23, 92, 14, 60, C.coral, 6); rect(-42, -17, 84, 34, C.yelS, 14); rect(-42, -17, 84, 14, C.yelL, 8); }, { a: pk < 1 ? 1 : 1 - pr(t, TK[2], 0.3) });
    rect(352, 690, 24, 372, "#2359A8"); rect(700, 690, 24, 372, "#2359A8"); rect(-20, FL - 4, W + 40, 900, "#1D3F8C"); rect(-20, FL - 4, W + 40, 16, "#5AA2F2"); rect(-20, 1326, W + 40, 18, "#5AA2F2"); rect(-20, 1344, W + 40, 620, "#2B57AE");
    // the neighbour downstairs
    rect(130, 1430, 250, 220, "#24135A", 10); circ(300, 1500, 26, "#FFE9B8"); circ(290, 1493, 24, "#24135A"); [[170, 1470], [215, 1560], [340, 1590], [180, 1610]].forEach(([x, y]) => circ(x, y, 3.5, "#FFF6E3")); g.strokeStyle = C.cream; g.lineWidth = 14; box(130, 1430, 250, 220, 10); g.stroke(); rect(-20, 1840, W + 40, 120, "#16316F");
    glow(880, 1560, 240, "#FFE9B8", 0.4); rect(873, 1510, 14, 330, C.creamS); poly([[820, 1570], [940, 1570], [908, 1480], [852, 1480]], C.yel); rect(470, 1690, 330, 90, C.coralS, 26); rect(450, 1750, 370, 92, C.coral, 22); bird("goose", 640, 1764, { t, s: 0.95, look: [0.3, 0.6], lid: 0.8, w: 1.9, legs: false }); [0, 1, 2].forEach((i) => { const q = mod(t * 0.45 + i / 3, 1); at2(720 + q * 50, 1560 - q * 110, () => text("z", 0, 0, 34 + q * 26, C.cream), { a: Math.sin(q * Math.PI) }); });
    // the surveyor works from left to right
    const hx = keys(t, [[0, 215], [TK[0] + 0.16, 545, 0.3], [TK[1] + 0.16, 850, 0.3], [QL - 0.25, 700, 0.4]]), mv = [TK[0] + 0.16, TK[1] + 0.16, QL - 0.25].reduce((m, a) => m + (t > a && t < a + 0.35 ? Math.sin(((t - a) / 0.35) * Math.PI) : 0), 0), done = t > TK[2] + 0.2;
    bird("hornbill", hx, FL + 26, { t, s: 1.02, f: done ? -1 : 1, look: [done ? 0.4 : 0.9, done ? -0.9 : 0.1 + Math.sin(t * 9) * 0.3], air: mv * 46, w: done ? 1.7 : -0.35 + Math.sin(t * 13) * 0.16, open: hit(t, TK[0], 0.4) + hit(t, TK[1], 0.4) + hit(t, TK[2], 0.4) + (done ? 0.5 : 0) }); hat(hx, FL + 26, 1.02, done ? -1 : 1, t, mv * 46);
    if (dial) { const n = t < TK[2] ? 0 : clamp(0.8 * pr(t, TK[2] + 0.35, 0.6, E.back) + Math.sin(t * 7) * 0.03); rect(DX - 200, DY - 34, 400, 226, "rgba(27,17,71,.25)", 30); scale(DX, DY, DS, 1, { needle: n, na: 1 }); }
    [[176, 800], [542, 840], [898, 800]].forEach(([x, y], i) => { const p = pr(t, TK[i] - 0.03, 0.32, E.back), f = pr(t, TK[2] + 0.12 + i * 0.09, 0.36, E.in); if (p > 0 && f < 1) tick(lerp(x, DX, f), lerp(y, DY + 160, f) - 110 * Math.sin(f * Math.PI), 62, p * lerp(1, 0.35, f)); });
    confetti(t, TK[2] + 0.62, DX, DY + 130, 26, { vx: 420, vy: 620, seed: 31, life: 0.9 });
  }

  // ---------- the ruler ----------
  const VX = (v) => 540 + (v / 100 - 0.5) * L0, RY = 1000, LX = 500, LY = 712, LR = 214, LK = 31;
  function ruler(t, k = 1) {
    g.fillStyle = "#0B4F74"; g.fillRect(-20, -20, W + 40, H + 40); halo(LX, LY, [1100, 850, 620, 420], ["#0E5B80", "#126A8C", "#187C9A", "#2091A8"]); for (let i = 0; i < 22; i++) { const x = rnd(i + 3) * W, y = mod(rnd(i * 3) * 1500 - t * (12 + rnd(i) * 20), 1500) + 450; circ(x, y, 5 + rnd(i) * 9, "rgba(160,245,240,.13)"); }
    at2(W, 34, () => soil(t, ["#1F93A8", "#127089", "#0C4A6E", "#083A5C"]), { sx: -1 });
    const q = pr(k, 0.1, 0.9, E.lin), gl = pr(t, at("vo08", 4) - 0.05, at("vo08", 6) - at("vo08", 4) + 0.1, E.io), op = pr(t, at("vo08", 0) - 0.02, 0.4, E.back);
    if (op > 0) { g.save(); g.globalAlpha *= clamp(op) * 0.9; poly([[VX(77.8), RY - 34], [VX(85.5), RY - 34], [LX + LR * 0.985, LY + 30], [LX + LR * 0.2, LY + LR * 0.97]], "rgba(190,255,240,.22)"); g.restore(); }
    scale(lerp(DX, 540, q), lerp(DY, RY, q), lerp(DS, 1, q), 1 - q, { glow: gl, needle: 0.8, na: 1 - pr(k, 0, 0.3) });
    if (gl > 0) { g.save(); g.globalAlpha *= gl * (0.7 + 0.3 * Math.sin(t * 9)); g.strokeStyle = C.yel; g.lineWidth = 7; box(VX(77.8) - 5, RY - 42, VX(85.5) - VX(77.8) + 10, 84, 10); g.stroke(); g.restore(); }
    if (op > 0) at2(LX, LY, () => { // the same stretch, 3.6 times bigger
      circ(0, 8, LR + 20, "rgba(4,20,50,.4)"); circ(0, 0, LR + 18, C.cream); circ(0, 0, LR + 6, C.creamS);
      clip(() => { g.beginPath(); g.arc(0, 0, LR, 0, TAU); }, () => { circ(0, 0, LR, "#2A1578"); halo(0, -20, [190, 120], ["#3A1F96", "#4E2BB8"]);
        const X = (v) => (v - 81.7) * LK, y = 74; rect(-LR, y, LR * 2, 78, C.cream); if (gl > 0) rect(X(77.8), y, (X(85.5) - X(77.8)) * gl, 78, C.mint); for (let v = 74; v <= 90; v += 1) { rect(X(v) - 2.5, y, 5, v % 5 ? 20 : 36, C.ink); if (v % 5 === 0) text(String(v), X(v), y + 66, 28, C.ink); } rect(-LR, y - 5, LR * 2, 7, "#FFF");
        SCORES.forEach((v, i) => { const p = pr(t, [at("vo08", 0), at("vo08", 1), at("vo08", 2), at("vo08", 2) + 0.3][i], 0.36, E.back), h = [118, 178, 112, 176][i], big = i === 0 ? hit(t, at("vo08", 4) + 0.05, 0.6) : i === 3 ? hit(t, at("vo08", 6) + 0.05, 0.6) : 0; if (p <= 0) return; at2(X(v), y, () => { rect(-3.5, -h, 7, h, "#FFF", 3); circ(0, -2, 7, C.coral); at2(0, -h, () => { rect(-34, -29, 68, 56, C.ink, 13); rect(-31, -26, 62, 50, i === 0 || i === 3 ? C.yel : C.coral, 11); text(String(Math.round(v)), 0, 15, 42, C.ink); }, { s: 1 + 0.32 * big }); }, { s: p }); });
      }); g.beginPath(); g.arc(0, 0, LR - 14, Math.PI * 1.08, Math.PI * 1.36); g.lineWidth = 12; g.lineCap = "round"; g.strokeStyle = "rgba(255,255,255,.5)"; g.stroke();
    }, { s: op });
    const e = pr(t, Z.rule[0] + 0.3, 0.4, E.back); if (e > 0) { bird("hornbill", 196, RY - 30 + (1 - e) * 200, { t, s: 0.82, look: [0.9, -0.5], w: -0.5 + Math.sin(t * 8) * 0.14, open: 0.35 + 0.35 * Math.sin(t * 15) * (t < fin("vo08") ? 1 : 0) }); hat(196, RY - 30 + (1 - e) * 200, 0.82, 1, t); bird("king", 905, RY - 30 + (1 - e) * 200, { t, s: 0.72, f: -1, look: [0.8, -0.7], shock: 0.5 * hit(t, at("vo08", 6), 1.2) }); }
  }

  // ---------- the contract ----------
  const PIC = { x: 452, y: 640, w: 138 };
  function desk(t) {
    const stop = at("vo09", 4) - 0.04, askd = pr(t, stop, 0.3, E.back);
    g.fillStyle = "#B8326B"; g.fillRect(-20, -20, W + 40, H + 40); halo(400, 760, [1150, 900, 660, 440], ["#C23A70", "#CF4676", "#DC567E", "#EA6B88"]);
    rect(-20, 1058, W + 40, 900, "#5A1E52"); rect(-20, 1058, W + 40, 14, "#93366F"); rect(-20, 1190, W + 40, 800, "#4B1745"); [[70, 1330, 440], [570, 1330, 440], [70, 1590, 940]].forEach(([x, y, w]) => { rect(x, y + 8, w, 220, "#3A0F36", 22); rect(x, y, w, 220, "#7A2B66", 22); rect(x + 16, y + 16, w - 32, 188, "#8C3577", 14); rect(x + w / 2 - 60, y + 92, 120, 26, C.yelS, 13); rect(x + w / 2 - 60, y + 88, 120, 22, C.yel, 11); });
    at2(372, 1062, () => { rect(-262, -556, 540, 556, "rgba(60,10,50,.3)", 14); rect(-272, -566, 540, 566, "#FFFDF4", 14); poly([[228, -566], [268, -566], [268, -526]], "#E9D8BC"); text("CONTRACT", -246, -500, 52, C.ink, { al: "left" });
      [[-246, -452, 260], [-246, -424, 280], [-246, -396, 230], [-246, -340, 270], [-246, -312, 280], [-246, -284, 190], [-246, -228, 280], [-246, -200, 240]].forEach(([x, y, w]) => rect(x, y, w, 13, "#D9CCE8", 6)); line([[-246, -62], [150, -62]], C.ink, 6); text("SIGN HERE", -246, -24, 27, "#8E7BB0", { al: "left" }); at2(-216, -96, () => { line([[-15, -15], [15, 15]], C.coral, 8); line([[15, -15], [-15, 15]], C.coral, 8); });
    });
    clip(() => box(PIC.x, PIC.y, PIC.w, PIC.w * H / W, 8), () => at2(PIC.x, PIC.y, () => plot(t), { s: PIC.w / W }));
    g.strokeStyle = C.creamS; g.lineWidth = 6; box(PIC.x, PIC.y, PIC.w, PIC.w * H / W, 8); g.stroke();
    // the pen races for the line and stops a finger above it
    const nr = pr(t, at("vo09", 1), 0.5, E.io), bx = lerp(860, 704, nr) + 40 * askd, sh = Math.sin(t * 60) * 5 * hit(t, stop, 0.35), ks = 1.18;
    const tx = bx - 66 * ks + sh, ty = 1066 - 92 * ks - 26 * askd * (1 - pr(t, stop + 0.3, 0.3)); at2(tx, ty, () => { poly([[-104, 0], [-72, -15], [-72, 15]], C.creamS); poly([[-104, 0], [-90, -7], [-90, 7]], C.ink); rect(-74, -17, 170, 34, C.navyL, 12); rect(-74, 2, 170, 15, C.navy, 8); rect(-74, -17, 18, 34, C.yel, 4); rect(62, -17, 36, 34, C.coral, 12); }, { r: -0.42 + 0.34 * askd });
    bird("king", bx, 1066, { t, s: ks, f: -1, look: [askd > 0.5 ? -0.7 : 0.9, askd > 0.5 ? -0.3 : 0.4], w: 1.9 - 1.2 * askd, shock: 0.35 * askd, air: 26 * askd * (1 - pr(t, stop + 0.3, 0.3)) });
    bird("hornbill", 962, 1068, { t, s: 1.0, f: -1, look: [0.9, -0.2], w: askd > 0.5 ? 1.2 + Math.sin(t * 8) * 0.2 : 1.9, shock: 0.5 * askd, open: t > at("vo09", 6) ? 0.4 : 0 }); hat(962, 1068, 1.0, -1, t);
    if (askd > 0) at2(764, 850, () => { rect(-150, -300, 352, 178, C.ink, 34); poly([[18, -130], [84, -130], [98, -66]], C.ink); rect(-142, -292, 336, 162, "#FFF", 28); poly([[28, -132], [74, -132], [90, -84]], "#FFF"); text("QLASSIC", 26, -224, 62, C.coralS); text("SCORE?", 26, -160, 62, C.ink); }, { s: askd * (1 + 0.05 * hit(t, at("vo09", 6), 0.4)) });
  }

  // ---------- not built yet ----------
  const SKY2 = ["#C8364A", "#FFB45E", 0.55], EX = 250, OX = 790, OH = 380;
  function plot(t, bg = true) {
    const hop = at("vo09", 10), last = at("vo09", 13), k = pr(t, hop, last - hop, E.io), on = pr(t, last, 0.35, E.back), lift = clamp((t - Z.up[0]) / 0.3);
    if (bg) day(SKY2, [540, 700]); [[150, 560, 0.6, 8], [960, 540, 0.7, -7], [600, 620, 0.45, 5]].forEach(([x, y, s, v]) => cloud(x + v * (t - 28), y, s, "rgba(255,240,220,.75)")); [[0, 150], [110, 210], [330, 170], [440, 250], [560, 190], [930, 230], [1010, 150]].forEach(([x, h], i) => rect(x, GY - h, 92, h + 20, i % 2 ? "#B8455A" : "#C75560", 6));
    soil(t, ["#57C77F", "#2F9A62", "#5A2FB0", "#43208C"]);
    // left: a fence, a crane and a dashed promise
    const sw = Math.sin(t * 1.8) * 0.05; at2(0, 86, () => { rect(384, GY - 520, 20, 440, C.yelS); rect(384, GY - 520, 9, 440, C.yel); for (let y = 0; y < 10; y++) line([[386, GY - 110 - y * 40], [402, GY - 130 - y * 40]], "#B8620A", 4); rect(74, GY - 528, 390, 16, C.yel, 4); rect(74, GY - 516, 390, 6, C.yelS); rect(436, GY - 536, 40, 44, C.navyL, 5); poly([[380, GY - 528], [394, GY - 568], [408, GY - 528]], C.yel); line([[394, GY - 566], [110, GY - 526]], "#7A3B12", 3); line([[394, GY - 566], [450, GY - 526]], "#7A3B12", 3); rect(376, GY - 512, 36, 34, C.navyL, 5); rect(382, GY - 506, 20, 16, "#7FD8FF", 3);
    at2(112, GY - 512, () => { line([[0, 0], [0, 70]], "#5A2A12", 4); poly([[0, 62], [-34, 92], [34, 92]], "#7A3B12"); rect(-42, 90, 84, 26, C.coral, 4); rect(-42, 104, 84, 12, C.coralS, 4); }, { r: sw }); });
    g.save(); g.setLineDash([20, 15]); g.lineDashOffset = -t * 26; g.strokeStyle = "#FFF"; g.lineWidth = 6; g.lineJoin = "round"; box(EX - 105, GY - 300, 210, 294, 12); g.stroke(); g.setLineDash([12, 11]); g.lineWidth = 4; for (let r = 0; r < 3; r++) [-1, 0, 1].forEach((c) => { box(EX + c * 62 - 20, GY - 270 + r * 72, 40, 36, 4); g.stroke(); }); g.restore(); const qm = 1 + 0.08 * Math.sin(t * 6); at2(EX, GY - 150, () => { circ(0, 4, 62, "rgba(27,17,71,.35)"); circ(0, 0, 62, C.coral); text("?", 0, 34, 98, "#FFF", { sh: C.coralS }); }, { s: qm });
    for (let i = 0; i < 9; i++) { rect(84 + i * 38, GY - 52, 30, 60, i % 2 ? C.cream : C.coral, 3); } rect(80, GY - 38, 346, 9, "#7A3B12", 3);
    // right: the one they finished before
    const sq = 0.12 * hit(t, last + 0.02, 0.45); flats(OX, GY, 262, OH, { k: "mint", look: [k > 0 && on < 0.5 ? -0.9 : 0, k > 0 && on < 0.5 ? -0.9 : -0.3], open: on > 0.3 ? 0.9 : 0, mood: 1, shock: on > 0 ? 0.6 * hit(t, last, 1.2) : 0, blink: blink(t, 1.4), sq }); tree(620, GY + 4, 0.9); tree(976, GY + 4, 1);
    // the crown hops across, from the drawing to the real thing
    const cx = lerp(EX, OX, k), cy = lerp(GY - 300, GY - OH - 33, k) - 4 * 120 * k * (1 - k); if (k > 0.02 && k < 1) for (let j = 1; j < 16; j++) { const q = clamp(k - j * 0.045); circ(lerp(EX, OX, q), lerp(GY - 300, GY - OH - 33, q) - 480 * q * (1 - q) - 30, 9 * (1 - j / 17), `rgba(255,246,227,${0.9 * (1 - j / 16)})`); }
    crown(cx, cy + 4 - 40 * lift, { t, s: 0.94 * (1 + 0.06 * Math.sin(t * 6) * (k ? 0 : 1)), r: k * TAU, sq: 0, a: 1 }); const jump = on > 0.2 ? 30 * Math.abs(Math.sin((t - last) * 7)) * clamp(1.5 - (t - last)) : 0;
    bird("king", 520, GY + 10, { t, s: 0.72, f: k > 0.4 ? 1 : -1, look: [0.8, -0.7], air: jump, w: on ? 0.7 + Math.sin(t * 24) : 1.9 }); confetti(t, last + 0.02, OX, GY - OH - 80, 34, { vx: 460, vy: 620, seed: 44, life: 1.1 });
  }

  // ---------- fixed on screen: titles, small print, the ask ----------
  function button(t) {
    const f = at("vo10", 0), n = at("vo10", 1), m = at("vo10", 2), tap = fin("vo10") + 0.08, gone = 1 - pr(t, F - 0.5, 0.2, E.in), k = pr(t, f - 0.05, 0.4, E.back) * gone, p1 = hit(t, tap, 0.35); if (k <= 0) return;
    at2(540, 366, () => { rect(-352, -62, 704, 142, "#8E2340", 44); at2(0, 12 * p1, () => { rect(-352, -74, 704, 138, C.coral, 44); rect(-328, -65, 656, 18, "rgba(255,255,255,.22)", 9); text("Follow senanghomes", 0, 20, 66, "#FFF", { sh: C.coralS }); }); }, { s: k * (1 + 0.04 * hit(t, n, 0.4)) });
    const q = pr(t, m - 0.05, 0.35, E.back) * gone; if (q > 0) at2(540, 492, () => text("for more information like this", 0, 14, 48, C.cream, { sh: C.ink }), { s: q });
  }
  function heads(t) {
    const one = (a, b, s, size, c, sub, sc, { p = 0, ss = 50 } = {}) => { if (t < a - 0.05 || t >= b) return; const k = a <= 0 ? 1 : pr(t, a - 0.05, 0.3, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in); at2(540, ss > 80 ? 334 : 352, () => text(s, 0, 28, size, c, { sh: C.ink }), { s: k * o * (1 + 0.16 * p) }); if (sub) at2(540, ss > 80 ? 458 : 440, () => text(sub, 0, 14, ss, sc, { sh: C.ink }), { s: k * o }); };
    const w = (v, i) => at(v, i) - 0.02, n = built(t), all = n >= HF;
    if (t > F - 0.3) return one(F - 0.25, 99, "WHO BUILDS THE", 96, C.cream, "BEST HOMES?", C.yel, { ss: 92 });
    one(0, Z.a[0] + 0.2, "WHO BUILDS THE", 96, C.cream, "BEST HOMES?", C.yel, { ss: 92, p: 0.25 * hit(t, at("vo01", 3), 0.4) });
    one(Z.a[0] + 0.32, ECO, "BIGGEST SELLER?", 100, C.cream); one(ECO + 0.03, CUT, "ECOWORLD", 128, C.cream, "SELLS THE MOST", C.yel, { p: hit(t, ECO + 0.05, 0.4) });
    one(CUT + 0.03, Z.b[0] + 0.15, "UNDER HALF", 118, C.yel, "of what it sold was homes", C.cream);
    one(Z.b[0] + 0.32, SCI, "AFFORDABLE HOMES?", 88, C.cream); one(SCI + 0.03, POP, "SCIENTEX", 128, C.cream, "AFFORDABLE HOMES", C.yel, { p: hit(t, SCI + 0.05, 0.4) });
    one(POP + 0.03, Z.c[0] + 0.15, all ? "ALMOST 50,000" : `${n},000`, all ? 112 : 128, C.cream, "1 little house = 1,000 homes built", C.yel, { p: hit(t, born(HF - 1), 0.4), ss: 46 });
    one(Z.c[0] + 0.32, SIME, "TOP OF THE AWARDS?", 86, C.cream); one(SIME + 0.03, Z.wide[0] + 0.15, "SIME DARBY PROPERTY", 80, C.cream, t < YR[0] ? "NO. 1 DEVELOPER AWARD" : "NO. 1, THREE YEARS RUNNING", C.yel, { p: 0.3 * hit(t, SIME + 0.05, 0.4), ss: 46 });
    one(ASK - 0.02, NONE - 0.02, "WHO GETS", 104, C.cream, "THE CROWN?", C.yel, { ss: 104 });
    one(NONE + 0.02, w("vo06", 6), "NONE OF THEM", 112, C.cream); one(w("vo06", 7), Z.room[0] + 0.15, "A BUILDING,", 116, C.cream, t < at("vo06", 8) - 0.05 ? null : "NOT A BRAND", C.yel, { ss: 88 });
    one(Z.room[0] + 0.32, QL, "CHECKED + SCORED", 92, C.cream, "workmanship, out of 100", C.yel); one(QL + 0.03, Z.rule[0] + 0.15, "QLASSIC", 136, C.yel, "that is the name of the score", C.cream, { p: hit(t, QL + 0.05, 0.4), ss: 48 });
    one(Z.rule[0] + 0.32, w("vo08", 4), "BIG DEVELOPERS", 104, C.cream, "their average scores", C.yel); one(w("vo08", 4) + 0.03, Z.desk[0] + 0.12, "78 TO 86", 140, C.yel, "is what big developers average", C.cream, { p: hit(t, at("vo08", 6), 0.4), ss: 46 });
    one(Z.desk[0] + 0.28, w("vo09", 4), "BEFORE YOU SIGN", 100, C.cream); one(w("vo09", 4) + 0.03, Z.plot[0] + 0.12, "ASK FOR THE SCORE", 92, C.yel);
    one(Z.plot[0] + 0.28, w("vo09", 10), "NOT BUILT YET?", 106, C.cream); one(w("vo09", 10) + 0.03, Z.up[0] + 0.15, "ASK FOR", 100, C.cream, "THEIR LAST ONE", C.yel, { ss: 88 });
  }
  const NOTES = [
    [ECO, Z.b[0], ["Latest full-year sales, big listed developers.", "EcoWorld: 12 months to Oct 2026."]],
    [SCI, Z.c[0], ["Company count, Nov 2026. \u201cAffordable\u201d is the", "company's own definition."]],
    [SIME, Z.wide[0], ["The Edge Malaysia Top Property Developers Awards.", "They score money as well as quality."]],
    [TK[0], Z.rule[0], ["QLASSIC is run by CIDB. It checks a sample, so still inspect", "your own unit. Not every building has a score."]],
    [at("vo08", 0), Z.desk[0], ["Averages from four developers' own reports,", "2025 and 2026."]],
  ];
  function note(t) { NOTES.forEach(([a, b, ls]) => { if (t < a || t > b + 0.1) return; g.save(); g.globalAlpha *= pr(t, a, 0.25) * (1 - pr(t, b, 0.1)); ls.forEach((s, i) => text(s, 540, 1230 + i * 34, 27, C.cream, { sh: "rgba(10,2,40,.75)", d: 2 })); g.restore(); }); }

  // ---------- order ----------
  function world(t) {
    if (t < Z.dive[0]) return space(t);
    if (inside(t, Z.dive)) { descend(t, t, pr(t, ...Z.dive, E.io), street, SKY1, 0); return fallen(t); }
    if (t < Z.room[0]) { street(t); return fallen(t); }
    if (inside(t, Z.room)) { const k = pr(t, ...Z.room, E.io); return nest(() => { street(t); fallen(t); }, () => checkup(t), { x: HX - 98 + 5, y: RF + 163, w: 38 }, k, pr(k, 0, 0.35), 3); }
    if (t < Z.rule[0]) return checkup(t);
    if (inside(t, Z.rule)) { const k = pr(t, ...Z.rule, E.io); ruler(t, k); if (k < 0.75) { at2(540, 700, () => { g.translate(-540, -700); checkup(t, false); }, { s: 1 + k * 0.7, a: 1 - clamp(k / 0.7) }); const q = pr(k, 0.1, 0.9, E.lin); scale(lerp(DX, 540, q), lerp(DY, RY, q), lerp(DS, 1, q), 1 - q, { needle: 0.8, na: 1 - pr(k, 0, 0.3) }); } return; }
    if (t < Z.desk[0]) return ruler(t);
    if (inside(t, Z.desk)) { const k = pr(t, ...Z.desk, E.io), x = W * k; g.save(); g.translate(-x, 0); ruler(t); g.restore(); g.save(); g.translate(W - x, 0); g.beginPath(); g.rect(0, -20, W + 20, H + 40); g.clip(); desk(t); g.restore(); return; }
    if (t < Z.plot[0]) return desk(t);
    if (inside(t, Z.plot)) { const k = pr(t, ...Z.plot, E.io); return nest(() => desk(t), () => plot(t), PIC, k, pr(k, 0, 0.3), 8); }
    if (t < Z.up[0]) return plot(t);
    if (inside(t, Z.up)) return descend(t, t - F, 1 - pr(t, ...Z.up, E.io), plot, SKY2, 7);
    return space(t - F); // time below zero runs into the first frame
  }
  const fallen = (t) => { const [x, y, r, s] = crownDive(t), sq = 0.2 * hit(t, FIT + 0.02, 0.4); if (t < FIT) for (let j = 1; j < 14; j++) { const c = crownDive(t - j * 0.03); circ(c[0] + (rnd(j) - 0.5) * 34, c[1] - 34 - j * 9 + (rnd(j * 3) - 0.5) * 20, 9 * (1 - j / 15), `rgba(255,224,138,${0.8 * (1 - j / 14)})`); } at2(x, y, () => crown(0, 0, { r, t }), { sx: s * (1 + sq), sy: s * (1 - sq) }); confetti(t, FIT + 0.02, HX, RF - 80, 44, { vx: 560, vy: 820, seed: 12, life: 1.3 }); };
  const scene = (t) => { world(t); heads(t); note(t); if (t > Z.up[0]) button(t); };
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
