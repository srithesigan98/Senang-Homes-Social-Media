// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers, birds and crown come from who-builds-best and the reels after it.
// The TV walks out -> a letter and 14 days -> your name on the board -> the card and the pool -> the tenant too -> the warrant -> 2017 -> sold -> but not locked out -> bit by bit -> all of it was on the TV, loops.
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

  const GY = 1010; // the pavement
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

  function soil(t, c = ["#4CC98C", "#2F9E6C", "#5A2FB0", "#43208C"]) {
    rect(-6000, GY + 6, 12000 + W, 9000, c[1]); [-6000, W + 19].forEach((x) => { rect(x, GY + 6, 5981, 54, c[0]); rect(x, GY + (x < 0 ? 190 : 180), 5981, 9000, c[2]); rect(x, GY + (x < 0 ? 470 : 480), 5981, 9000, c[3]); }); rect(-20, H, W + 40, 8000, c[3]); g.beginPath(); g.moveTo(-20, GY + 6); g.quadraticCurveTo(540, GY - 26, W + 20, GY + 6); g.lineTo(W + 20, GY + 60); g.lineTo(-20, GY + 60); fill(c[0]);
    g.beginPath(); g.moveTo(-20, GY + 190); g.quadraticCurveTo(300, GY + 150, 560, GY + 196); g.quadraticCurveTo(820, GY + 240, W + 20, GY + 180); g.lineTo(W + 20, H + 20); g.lineTo(-20, H + 20); fill(c[2]);
    g.beginPath(); g.moveTo(-20, GY + 470); g.quadraticCurveTo(340, GY + 520, 640, GY + 460); g.quadraticCurveTo(860, GY + 420, W + 20, GY + 480); g.lineTo(W + 20, H + 20); g.lineTo(-20, H + 20); fill(c[3]);
    for (let i = 0; i < 34; i++) ell(rnd(i + 40) * W, GY + 250 + rnd(i * 3 + 9) * 620, 9 + rnd(i) * 15, 6 + rnd(i * 2) * 8, "rgba(220,190,255,.13)", rnd(i) * 3);
    at2(220, GY + 400, () => { line([[-54, 0], [54, 0]], "#EFDDFB", 17); [[-60, -11], [-60, 11], [60, -11], [60, 11]].forEach(([x, y]) => circ(x, y, 14, "#EFDDFB")); }, { r: 0.3 });
    crown(830, GY + 640, { s: 0.9, r: 0.5, t: 0 }); // somebody else's, long buried
    poly([[470, GY + 700], [510, GY + 646], [550, GY + 700], [510, GY + 772]], C.mint); poly([[510, GY + 646], [550, GY + 700], [510, GY + 772]], C.mintS);
  }
  function day(c, sun = [830, 640]) { g.fillStyle = c[0]; g.fillRect(-20, -20, W + 40, H + 40); halo(540, 800, [1200, 940, 720, 520, 340], [0.12, 0.24, 0.38, 0.54, 0.72].map((q) => mix(c[0], c[1], q * (c[2] || 1)))); glow(sun[0], sun[1], 250, "#FFE9B8", 0.5); circ(sun[0], sun[1], 84, "#FFE9B8"); circ(sun[0], sun[1], 66, "#FFF6DC"); }
  const hat = (x, y, s, f, t, air = 0) => at2(x, y - air, () => at2(2, -168, () => { rect(-50, -8, 96, 13, C.yelS, 6); g.beginPath(); g.arc(-4, -4, 38, Math.PI, 0); g.closePath(); fill(C.yel); g.beginPath(); g.arc(-4, -4, 38, -Math.PI / 2.6, 0); g.lineTo(8, -4); g.closePath(); fill(C.yelS); rect(-11, -46, 14, 40, C.yelL, 6); }, { r: -0.2 }), { sx: s * f * (1 + Math.sin(t * 2.6 + 6.5) * 0.012 * 0.7), sy: s * (1 - Math.sin(t * 2.6 + 6.5) * 0.012) });
  const tick = (x, y, r, k) => at2(x, y, () => { circ(0, 4, r, "rgba(27,17,71,.35)"); circ(0, 0, r, "#FFF"); circ(0, 0, r * 0.86, C.mintS); line([[-r * 0.38, r * 0.02], [-r * 0.08, r * 0.32], [r * 0.42, -r * 0.3]], "#FFF", r * 0.2); }, { s: k });
  // ---------- the cut list ----------
  const F = Q.film;
  const Z = { letter: [at("vo02", 0) - 0.4, 0.45], board: [at("vo03", 6) - 0.36, 0.42], card: [at("vo04", 0) - 0.38, 0.42], tenant: [at("vo05", 0) - 0.36, 0.4], warrant: [at("vo06", 0) - 0.38, 0.42], truck: [at("vo07", 0) - 0.38, 0.42], auction: [at("vo08", 0) - 0.36, 0.4], lock: [at("vo09", 0) - 0.4, 0.45], pay: [at("vo10", 0) - 0.4, 0.42], home: [at("vo11", 0) - 0.48, 0.65] };

  // ---------- things ----------
  const CON = "#F3DFC2", CONS = "#DDC29C", TEAL = ["#2FB5A6", "#259C90"], PINK = ["#FF8FA6", "#F47690"], NIGHT = ["#33228A", "#2A1C78"], AMB = ["#FFB65C", "#F7A23E"], ICE = "#9BE7FF";
  const PALS = [TEAL, PINK, AMB, ["#B79CFF", "#9F82EE"], ["#4FA8F2", "#3C93E0"], ["#8CE07F", "#76CC69"]];
  const sofa = (x, y, s, c, d, l) => at2(x, y, () => { ell(0, 2, 104, 8, "rgba(20,10,60,.25)"); [-76, 76].forEach((q) => rect(q - 7, -16, 14, 16, "#7A3B12", 3)); rect(-88, -112, 176, 84, d, 24); rect(-94, -64, 188, 50, c, 16); rect(-104, -84, 34, 72, d, 16); rect(70, -84, 34, 72, d, 16); rect(-66, -74, 64, 26, l, 10); rect(2, -74, 64, 26, l, 10); }, { s });
  const lamp = (x, y, len, t, s = 1) => { at2(x, y, () => { line([[0, 0], [0, len]], C.ink, 5); poly([[-20, len], [20, len], [46, len + 44], [-46, len + 44]], C.yel); poly([[4, len], [20, len], [46, len + 44], [14, len + 44]], C.yelS); circ(0, len + 48, 13, "#FFF6DC"); }, { r: Math.sin(t * 1.6 + x) * 0.03, s }); glow(x, y + (len + 60) * s, 150 * s, "#FFE9B8", 0.35); };
  const plant = (x, y, s) => at2(x, y, () => { [[-0.7, 60], [0, 84], [0.7, 60], [-0.35, 76], [0.35, 76]].forEach(([r, l]) => at2(0, -40, () => ell(0, -l / 2, 13, l / 2, r ? "#2FA36F" : "#5CD39A"), { r })); poly([[-28, -46], [28, -46], [20, 0], [-20, 0]], C.coral); rect(-32, -52, 64, 14, C.coralS, 5); }, { s });
  const room = (x, y, [m, d], w, h, sk = true) => { rect(x, y, w, h, m); for (let i = 0; i < w / 60; i += 2) rect(x + i * 60, y, 60, h, d); if (sk) rect(x, y + h - 18, w, 18, "rgba(255,255,255,.55)"); rect(x, y, w, 9, "rgba(0,0,0,.16)"); };
  const specks = (x, y, w, h, n, s, c = CONS) => { for (let i = 0; i < n; i++) ell(x + rnd(i + s) * w, y + rnd(i * 3 + s) * h, 4 + rnd(i) * 5, 3 + rnd(i * 5) * 3, c, rnd(i) * 3); };
  const RT = 480, FL = 1010; // the top and the floor of a room that fills the screen's width
  const inRoom = (p, dark = NIGHT) => { room(-20, -20, dark, W + 40, 480, false); rect(-20, RT - 30, W + 40, 30, CON); room(-20, RT, p, W + 40, FL - RT); rect(-20, FL, W + 40, 60, CON); specks(-20, FL + 4, W + 40, 50, 40, 3); room(-20, FL + 60, dark, W + 40, 1000, false); };
  function heaven(t, sun = [540, 650]) { day(["#1660CC", "#93E2FF", 0.85], sun); [[470, 760, 0.62, 9], [640, 590, 0.5, -8]].forEach(([x, y, s, v]) => cloud(x + v * (t > 20 ? t - F : t), y, s, "rgba(255,255,255,.85)")); }
  const hammer = (x, y, r, s = 1) => at2(x, y, () => { rect(-9, -190, 18, 200, "#A9572A", 8); rect(-58, -232, 116, 62, "#8FA0D8", 10); rect(-58, -232, 116, 20, "#DDE4FF", 8); rect(-66, -222, 14, 42, "#6F7FC2", 5); rect(52, -222, 14, 42, "#6F7FC2", 5); }, { r, s });
  // the TV everybody is after: x, y is the middle of its feet
  const show = (x, y, w, h, t) => { rect(x, y, w, h, "#8FDCFF"); circ(x + w * 0.8, y + h * 0.28, h * 0.15, "#FFF1C4"); cloud(x + w * 0.24 + 9 * Math.sin(t * 0.8), y + h * 0.3, h / 460, "#FFF"); const b = Math.sin(t * 3.2) * h * 0.035, gx = x + w * (0.5 + 0.08 * Math.sin(t * 1.4)); rect(x, y + h * 0.7 + b * 0.4, w, h, "#46B4EE"); at2(gx, y + h * 0.86 + b, () => { ell(0, 0, h * 0.34, h * 0.06, C.coral); bird("goose", 0, -h * 0.02, { t, s: h * 0.0029, legs: false, look: [0.8, 0], w: 0.5 + Math.sin(t * 8) * 0.25, open: 0.3 }); }, { r: 0.12 * Math.sin(t * 3.2 + 1) }); for (let i = -1; i < 8; i++) ell(x + mod(i * w * 0.16 + t * 40, w * 1.2) - w * 0.1, y + h * 0.99 - b, w * 0.11, h * 0.1, "#1E8FD0"); };
  const tv = (x, y, s, t, r = 0) => at2(x, y, () => { [-112, 112].forEach((q) => rect(q - 28, -18, 56, 18, C.navyS, 6)); rect(-222, -250, 444, 238, C.ink, 18); clip(() => box(-206, -236, 412, 202, 8), () => show(-206, -236, 412, 202, t)); poly([[70, -236], [126, -236], [30, -34], [-26, -34]], "rgba(255,255,255,.13)"); circ(0, -23, 4, C.coral); }, { s, r });
  const cooker = (x, y, s, t, r = 0) => at2(x, y, () => { rect(-50, -84, 100, 84, "#CFC9EE", 26); rect(-50, -84, 86, 84, "#FFFDF6", 26); rect(-50, -30, 100, 30, C.coral, 12); ell(0, -84, 48, 17, C.coralL); circ(0, -103, 8, C.ink); rect(-14, -24, 28, 14, C.ink, 5); circ(0, -17, 4, C.mint); for (let i = 0; i < 2; i++) { const u = mod(t * 0.9 + i * 0.5, 1); g.save(); g.globalAlpha *= 0.7 * (1 - u); circ(-16 + i * 30 + 6 * Math.sin(u * 6), -116 - 34 * u, 6 + 8 * u, "#FFF"); g.restore(); } }, { s, r });
  const mail = (x, y, s, r = 0) => at2(x, y, () => { rect(-60, -40, 120, 80, "#FFFDF6", 8); poly([[-58, -38], [58, -38], [0, 14]], "#E8DCC8"); circ(0, 8, 14, C.coral); }, { s, r });
  const cap = (x, y, s, f, goose = false) => at2(x, y, () => { const [a, b] = goose ? [30, -204] : [16, -124]; rect(a - 26, b - 38, 50, 34, "#2C63C8", 10); rect(a - 28, b - 12, 74, 11, C.ink, 5); circ(a + 6, b - 24, 6, C.yel); }, { sx: s * f, sy: s });
  const mover = (k, x, y, o) => { bird(k, x, y, o); cap(x, y - (o.air || 0), o.s, o.f || 1, k === "goose"); };
  const leaf = (x, y, w, h, op, n = "12-3") => at2(x, y, () => { rect(0, 0, w, h, C.coral, 6); rect(24, 26, w - 48, h * 0.36, C.coralS, 8); rect(24, h * 0.5, w - 48, h * 0.42, C.coralS, 8); if (op < 0.5) tag(n, w / 2, h * 0.2, 40, C.cream, C.ink); circ(w - 24, h * 0.48, 11, C.yel); }, { sx: 1 - 0.84 * op });
  const reader = (x, y, dead, h) => at2(x, y, () => { rect(-36, -54, 72, 108, C.ink, 14); circ(0, -22, 15, dead ? C.coral : C.mint); if (dead) glow(0, -22, 70, "#FF5E5B", 0.4 + 0.4 * h); [0, 1, 2].forEach((i) => rect(-18, 8 + i * 13, 36, 6, "#6F64B8", 3)); }, { s: 1 + 0.15 * h });
  const pass = (x, y, s, r = 0) => at2(x, y, () => { rect(-42, -27, 84, 54, "#FFFDF6", 8); rect(-42, -27, 84, 16, C.mintS, 8); circ(-22, 8, 11, C.navy); rect(-4, 0, 36, 6, "#CFC9EE", 3); rect(-4, 12, 26, 6, "#CFC9EE", 3); }, { s, r });
  const cross = (x, y, r, k) => at2(x, y, () => { circ(0, 4, r, "rgba(27,17,71,.35)"); circ(0, 0, r, "#FFF"); circ(0, 0, r * 0.86, C.coral); line([[-r * 0.32, -r * 0.32], [r * 0.32, r * 0.32]], "#FFF", r * 0.22); line([[r * 0.32, -r * 0.32], [-r * 0.32, r * 0.32]], "#FFF", r * 0.22); }, { s: k });
  const ring = (x, y, s, front) => at2(x, y, () => { for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, m = a + TAU / 16; if (Math.sin(m) > 0 !== front) continue; g.beginPath(); g.ellipse(0, 0, 66, 20, 0, a, a + TAU / 8); g.lineWidth = 27; g.lineCap = "butt"; g.strokeStyle = i % 2 ? C.coral : "#FFF6E3"; g.stroke(); } }, { s });
  const coin = (x, y, s) => at2(x, y, () => { circ(0, 0, 26, C.yelS); circ(0, -2, 22, C.yel); circ(0, -2, 13, C.yelL); }, { s });
  const desk = (x, w, h, sh = 0) => { rect(x - w / 2, FL - h + sh, w, h, "#8F4A20", 6); for (let i = 0; i < 3; i++) rect(x - w / 2 + 14 + i * ((w - 14) / 3), FL - h + 34 + sh, (w - 14) / 3 - 14, h - 56, "#A9572A", 6); rect(x - w / 2 - 18, FL - h - 16 + sh, w + 36, 26, "#C4723A", 8); };
  const spark = (x, y, h) => { if (h > 0.02) for (let i = 0; i < 8; i++) { const q = (i / 8) * TAU, r0 = 50 + 60 * (1 - h); line([[x + Math.cos(q) * r0, y + Math.sin(q) * r0], [x + Math.cos(q) * (r0 + 38 * h), y + Math.sin(q) * (r0 + 38 * h)]], C.yel, 8 * h + 1); } };

  // ---------- 1. the TV walks out ----------
  const TAKE = at("vo01", 7) - 0.05, RUN = at("vo01", 9) - 0.22, COME = at("vo01", 4) - 0.2, TX = 745, TY = 900, TS = 1.22;
  function home(t) { // time below zero runs into the first frame
    inRoom(TEAL); rect(96, 536, 190, 136, CON, 10); rect(110, 550, 162, 108, "#5C4BD0", 4); crown(191, 640, { s: 0.85, t: 0 }); lamp(396, RT, 26, t); rect(470, 900, 550, 100, "#A9572A", 10); [0, 1].forEach((i) => { rect(486 + i * 262, 922, 254, 64, "#C4723A", 8); circ(613 + i * 262, 954, 8, C.yel); }); rect(460, 892, 570, 18, "#E29255", 8); plant(1040, FL, 0.01);
    const come = pr(t, COME, 0.5), lift = pr(t, TAKE, 0.2, E.back), run = pr(t, RUN, 0.62, E.in), dx = 1050 * run, st = Math.abs(Math.sin(t * 17)) * 12, on = t > COME - 0.05;
    if (lift > 0) { rect(TX - 262, 616, 524, 270, "rgba(255,255,255,.13)", 16); }
    tv(TX + dx, lerp(TY, 806, lift) - (lift > 0 ? st * 0.6 : 0), TS, t, lift > 0 ? 0.03 * Math.sin(t * 17) + 0.05 * run : 0);
    if (on && run < 1) [["goose", 612, 1.0], ["king", 884, 1.58]].forEach(([k, x, s], i) => mover(k, x + (1 - come) * 620 + dx, FL + 6, { t: t + i, s, f: run > 0.01 ? 1 : -1, air: come < 1 || run > 0 ? Math.abs(Math.sin(t * 17 + i)) * 14 : 0, look: [0.8, lift > 0 ? -0.7 : 0], w: lift > 0 ? (i ? 0.3 : -1.2) : 1.9, lid: 0.25 }));
    const sh = on ? 0.9 : 0; sofa(196, FL, 1.2, "#FFB65C", "#E8871A", "#FFE08A"); bird("hornbill", 190, FL - 72 - 26 * hit(t, TAKE, 0.4), { t, s: 1.24, legs: false, look: [0.9, 0], shock: sh, open: on ? 0.8 : 0.25 + 0.2 * Math.sin(t * 9), w: on ? 0.5 + Math.sin(t * 20) * 0.3 : t < 0.12 && t > -0.6 ? 0.5 : t < -1.8 ? 0.5 + Math.sin(t * 10) * 0.35 : 1.7 });
    mail(34, FL + 14, 0.72, -0.12); mail(330, FL + 22, 0.72, 0.2);
    if (t < 0.12) { if (t > -1.7) { const u = pr(t, -1.7, 1.1, E.io); mail(lerp(470, 292, u) + 50 * Math.sin(u * 7) * (1 - u), lerp(420, 868, u), 0.8, 0.35 * Math.cos(u * 7) * (1 - u) - 0.1); } }
    else { const u = clamp((t - 0.12) / 0.85), v = pr(t, 0.97, 0.25); mail(lerp(292, 120, u), 868 - 470 * u + 636 * u * u, 0.8 - 0.08 * u, -0.1 - 6.3 * u); }
  }

  // ---------- 2. a letter, 14 days, then interest ----------
  const LET = at("vo02", 2), D14 = at("vo02", 5), INT = at("vo03", 2);
  function letter(t) {
    inRoom(AMB, ["#4A1F4F", "#421A47"]); const fl = clamp((t - Z.letter[0] - 0.12) / (LET - Z.letter[0] - 0.12)), up = pr(t, LET, 0.45, E.back), gr = pr(t, INT, 0.4, E.back), h = hit(t, INT, 0.4), X = 722;
    if (fl < 1) at2(lerp(1250, X, E.out(fl)), lerp(560, 905, fl * fl), () => mail(0, 0, 3.2), { r: (1 - fl) * 2.4, s: lerp(0.4, 1, fl) });
    else { const sq = hit(t, LET, 0.3), top = lerp(850, 636, up) - 126 * gr; rect(X - 192, 800, 384, 212, "#DDC29C", 14); poly([[X - 190, 806], [X + 190, 806], [X, 690]], "#DDC29C"); clip(() => box(X - 200, RT, 400, FL - RT - 6), () => { rect(X - 158, top + 8, 330, 420, "rgba(90,40,10,.25)", 10); rect(X - 165, top, 330, 420, "#FFFDF6", 10); rect(X - 165, top, 330, 66, C.ink, 10); rect(X - 165, top + 40, 330, 26, C.ink); text("PLEASE PAY", X, top + 48, 46, "#FFF"); [[0, 250], [1, 200]].forEach(([i, w]) => rect(X - 135, top + 92 + i * 32, w, 14, "#CFC9EE", 6)); if (gr > 0) at2(X, top + 206, () => { rect(-146, -46, 292, 92, C.coral, 14); text("+ 10%", 0, 25, 72, "#FFF"); }, { s: gr * (1 + 0.12 * h), r: -0.05 }); });
      poly([[X - 192, 812], [X, 930], [X + 192, 812], [X + 192, 1000], [X - 192, 1000]], "#F6E2C3"); poly([[X - 192, 1006], [X - 192, 830], [X - 20, 918]], "#FFF1DA"); poly([[X + 192, 1006], [X + 192, 830], [X + 20, 918]], "#FFF1DA"); poly([[X - 192, 1008], [X, 890], [X + 192, 1008]], "#FFF6E3"); circ(X, 930, 24 * (1 + 0.3 * sq), C.coral); }
    const k = pr(t, D14 - 0.08, 0.35, E.back), left = 14 * (1 - clamp((t - D14 - 0.15) / (INT - D14 - 0.35))), late = t > INT - 0.05; if (k > 0) at2(272 + (late ? 7 * Math.sin(t * 60) * h : 0), 600, () => { circ(0, 6, 102, "rgba(90,40,10,.3)"); circ(0, 0, 102, "#FFFDF6"); circ(0, 0, 86, late ? C.coral : "#FFE7C2"); g.beginPath(); g.arc(0, 0, 94, -Math.PI / 2, -Math.PI / 2 + TAU * (left / 14)); g.lineWidth = 16; g.lineCap = "butt"; g.strokeStyle = C.mintS; g.stroke(); text(String(Math.ceil(left)), 0, 22, 92, late ? "#FFF" : C.ink); text("DAYS", 0, 56, 30, late ? "#FFF" : C.ink); }, { s: k * (1 + 0.12 * h) });
    bird("hornbill", 214, FL, { t, s: 1.62, look: [0.9, late ? -0.2 : t > D14 ? -0.9 : 0.1], shock: late ? 0.9 : 0, open: late ? 0.6 : 0, w: late ? 0.5 + Math.sin(t * 20) * 0.25 : 1.9 });
  }

  // ---------- 3. your name on the board ----------
  const NAME = at("vo03", 10) - 0.02;
  function board(t) {
    inRoom(["#4FA8F2", "#3C93E0"]); const k = clamp((t - NAME) / 0.2), h = hit(t, NAME + 0.2, 0.35); at2(540, 690, () => { rect(-370, -178, 740, 368, "rgba(10,30,90,.3)", 18); rect(-376, -190, 752, 368, "#8F4A20", 18); rect(-356, -170, 712, 328, "#E7B77F", 8); specks(-346, -160, 690, 300, 40, 5, "#D49F63");
      [[-262, -92, -0.06, "YOGA", C.mint], [-262, 72, 0.05, "LIFT", C.yel], [268, -96, 0.06, "LOST CAT", "#B79CFF"], [262, 66, -0.05, "BAZAAR", C.coralL]].forEach(([x, y, r, s, c]) => at2(x, y, () => { rect(-72, -58, 144, 124, "#FFFDF6", 6); rect(-72, -58, 144, 40, c, 6); text(s, 0, -28, 26, C.ink); [0, 1, 2].forEach((i) => rect(-54, -2 + i * 20, [108, 90, 60][i], 8, "#CFC9EE", 4)); circ(0, -62, 8, C.coral); }, { r }));
      if (k > 0) at2(0, 0, () => { rect(-168, -146, 344, 300, "rgba(90,50,10,.35)", 10); rect(-174, -154, 348, 300, "#FFFDF6", 10); rect(-174, -154, 348, 66, C.coral, 10); text("NOT PAID", 0, -104, 52, "#FFF"); circ(-106, -10, 56, C.yelL); clip(() => { g.beginPath(); g.arc(-106, -10, 56, 0, TAU); }, () => bird("hornbill", -118, 76, { t, s: 0.72, look: [0.6, 0.2], legs: false, lid: 0.3 })); text("HORNBILL", 56, -10, 35, C.ink); text("Unit 12-3", 58, 32, 34, C.coralS); [0, 1].forEach((i) => rect(-146, 74 + i * 30, 290 - i * 90, 13, "#CFC9EE", 6)); [-150, 150].forEach((q) => circ(q, -144, 10, C.yel)); }, { s: lerp(2.1, 1, E.in(k)), r: lerp(0.3, -0.03, k), a: clamp(k * 3) }); }, { r: 0.012 * Math.sin(t * 50) * h });
    const gs = t > NAME + 0.15; bird("king", 118, FL, { t, s: 1.62, look: [0.9, -0.7], open: gs ? 0.35 + 0.25 * Math.sin(t * 17) : 0, w: gs ? 0.3 : 1.9 }); bird("goose", 968, FL, { t, s: 1.1, f: -1, look: [0.9, -0.3], open: gs ? 0.35 + 0.25 * Math.sin(t * 15 + 2) : 0, w: gs ? 0.35 : 1.9 }); bird("hornbill", 520, FL + 34, { t, s: 0.9, look: [0.2, -0.9], shock: gs ? 1 : 0, open: gs ? 0.7 : 0, w: gs ? 0.5 + Math.sin(t * 22) * 0.3 : 1.9 });
  }

  // ---------- 4. the card dies, the pool closes ----------
  const TAP = at("vo04", 2), DEAD = at("vo04", 4), POOL = at("vo04", 6);
  function card(t) {
    inRoom(["#B79CFF", "#A98CF4"]); clip(() => box(500, RT, 620, FL - RT), () => { rect(500, RT, 620, FL - RT, "#8FDCFF"); circ(1000, 560, 46, "#FFF1C4"); cloud(690 + 4 * t, 540, 0.5, "#FFF"); [[560, 1.5], [1050, 1.8]].forEach(([x, s]) => tree(x, 812, s)); rect(500, 800, 620, 20, CON); rect(500, 818, 620, 220, "#46B4EE");
      const u = clamp((t - POOL + 0.1) / 0.5), sp = t - POOL - 0.4, by = 872 + 7 * Math.sin(t * 3); ring(690, by - 8, 1.05, false); bird("goose", 690, by + 22, { t, s: 0.95, legs: false, look: [0.4, -0.2], w: 0.5 + Math.sin(t * 9) * 0.3, open: 0.4 }); ring(690, by - 8, 1.05, true);
      if (u < 1) bird("king", lerp(1030, 900, u), lerp(806, 960, u * u) - 210 * Math.sin(u * Math.PI), { t, s: 1.3, f: -1, rot: -u * 5, air: u > 0 ? 0.1 : 0, look: [0.8, 0], w: 0.4, open: 0.6 }); else bird("king", 900, 940 + 7 * Math.sin(t * 4), { t, s: 1.3, f: -1, legs: false, look: [0.8, 0], open: 0.5, w: 0.5 + Math.sin(t * 9) * 0.3 });
      for (let i = 0; i < 6; i++) ell(500 + mod(i * 124 + t * 26, 740) - 60, 912, 76, 20, "#2FA3E0"); rect(500, 916, 620, 120, "#2FA3E0"); if (sp > 0 && sp < 0.8) for (let i = 0; i < 16; i++) { const a = (rnd(i) - 0.5) * 2; circ(900 + a * 320 * sp, 900 - (620 + 420 * rnd(i * 3)) * sp + 1500 * sp * sp, 9 * (1.2 - sp), "#E2F6FF"); }
      rect(510, RT, 600, FL - RT, "rgba(255,255,255,.12)"); poly([[640, RT], [740, RT], [560, FL], [460, FL]], "rgba(255,255,255,.16)"); poly([[770, RT], [800, RT], [620, FL], [590, FL]], "rgba(255,255,255,.16)"); });
    rect(-20, FL, W + 40, 60, CON); specks(-20, FL + 4, W + 40, 50, 40, 3); rect(474, RT, 50, FL - RT, CON); rect(514, RT, 10, FL - RT, CONS);
    const dead = t > DEAD - 0.05, h = hit(t, DEAD - 0.05, 0.4), a = pr(t, TAP - 0.25, 0.3, E.io) * (1 - 0.65 * pr(t, DEAD, 0.25, E.back)), sad = t > POOL; reader(498, 740, dead, h); const X = 206 - 20 * pr(t, DEAD, 0.25, E.back); ring(X, FL - 100, 1.5, false); bird("hornbill", X, FL, { t, s: 1.56, look: [0.9, sad ? 0.5 : -0.1], shock: dead && !sad ? 0.9 : 0, lid: sad ? 0.4 : 0, open: dead && !sad ? 0.6 : 0, w: a > 0.4 ? 0.15 : sad ? 1.5 : 0.6 }); ring(X, FL - 100, 1.5, true); pass(lerp(338, 432, a), lerp(dead ? 930 : 876, 752, a), 1.15, lerp(0.4, -0.05, a)); cross(498, 610, 52, pr(t, DEAD - 0.03, 0.25, E.back));
  }

  // ---------- 5. the tenant's card too ----------
  const HITS = at("vo05", 4);
  function tenant(t) {
    inRoom(PINK, ["#5A1546", "#51113F"]); const h = hit(t, HITS, 0.45), dead = t > HITS - 0.03; rect(84, 556, 272, 460, CON, 10); rect(102, 574, 236, 442, "#7A2A4E"); leaf(102, 574, 236, 436, 0); reader(420, 760, dead, h); cross(420, 630, 50, pr(t, HITS, 0.25, E.back));
    const a = pr(t, HITS - 0.35, 0.3, E.io), X = 650 + 14 * pr(t, HITS, 0.25, E.back); [[X + 92, 0.06], [X + 150, -0.05]].forEach(([x, r], i) => at2(x, FL, () => { rect(-34, -86, 68, 86, i ? C.mint : C.yel, 6); g.beginPath(); g.arc(0, -86, 20, Math.PI, 0); g.lineWidth = 7; g.strokeStyle = C.ink; g.stroke(); circ(0, -42, 13, "#FFF"); }, { r })); pass(lerp(540, 470, a), lerp(850, 782, a), 1.05, -0.1); bird("goose", X, FL, { t, s: 1.62, f: -1, look: [0.9, dead ? -0.4 : 0], shock: dead ? 0.8 : 0, open: dead ? 0.5 + 0.3 * Math.sin(t * 16) : 0, w: 0.35 });
    const b = pr(t, at("vo05", 0) + 0.05, 0.35, E.back); [[762, 764, 13], [800, 734, 19]].forEach(([x, y, r]) => circ(x, y, r * b, "#FFFDF6")); at2(906, 622, () => { circ(0, 6, 122, "rgba(90,20,60,.3)"); circ(0, 0, 122, "#FFFDF6"); clip(() => { g.beginPath(); g.arc(0, 0, 110, 0, TAU); }, () => { rect(-120, -120, 240, 240, "#8FDCFF"); circ(-64, -62, 24, "#FFF1C4"); rect(-120, 34, 240, 90, "#FFE08A"); at2(-10, 96, () => { rect(-70, -40, 130, 16, C.coral, 8); rect(-78, -86, 20, 60, C.coral, 8); bird("hornbill", -8, -30, { t, s: 0.82, legs: false, look: [0.4, dead ? 0.6 : -0.2], lid: dead ? 0 : 0.6, shock: dead ? 1 : 0, open: dead ? 0.8 : 0, w: 1.7 }); }); }); }, { s: b });
  }

  // ---------- 6. the warrant ----------
  const WAR = at("vo06", 5) - 0.18, WALK = at("vo06", 8), GRAB = at("vo06", 11);
  function warrant(t) {
    inRoom(TEAL); const op = pr(t, WAR - 0.12, 0.25), kn = [0, 0.2, 0.4].reduce((m, d) => Math.max(m, hit(t, at("vo06", 0) + d, 0.16)), 0) * (op > 0 ? 0 : 1); rect(-20, 556, 232, 460, CON, 10); rect(-20, 574, 214, 440, "#FFF1C4"); circ(70, 700, 60, "#FFFDF6"); leaf(-20 + 5 * kn, 574, 214, 436, op); if (op > 0) poly([[194, 574], [194, FL], [760 * op, FL + 40], [120, FL + 40]], "rgba(255,241,196,.3)");
    const go = (d) => -1300 * pr(t, GRAB + d, 0.75, E.in), hop = (d) => (t > GRAB + d ? Math.abs(Math.sin(t * 17 + d * 9)) * 16 + 18 : 0), inn = pr(t, WALK - 0.1, 0.55, E.io);
    rect(748, 906, 330, 100, "#A9572A", 10); rect(738, 896, 350, 18, "#E29255", 8); rect(766, 926, 294, 62, "#C4723A", 8); const d1 = go(0.1); tv(896 + d1, 896 - (t > GRAB ? 40 * pr(t, GRAB, 0.15, E.back) + hop(0.1) * 0.6 : 0), 0.78, t, t > GRAB + 0.1 ? 0.04 * Math.sin(t * 17) : 0);
    const d2 = go(0), d3 = go(0.18), fall = pr(t, GRAB + 0.3, 0.2, E.in); at2(574 + d3, FL - hop(0.18), () => sofa(0, 0, 1.12, "#FFB65C", "#E8871A", "#FFE08A"), { r: t > GRAB + 0.18 ? 0.05 * Math.sin(t * 17) : 0 }); plant(706 + d2, FL - hop(0), 1.5); bird("hornbill", 582, lerp(FL - 68, FL, fall), { t, s: 1.2, f: -1, legs: fall > 0.9, look: [0.9, 0], shock: t > WAR ? 1 : 0.3, open: t > WAR ? 0.7 : 0, w: t > WAR ? 0.5 + Math.sin(t * 22) * 0.3 : 1.9 });
    if (inn > 0) mover("goose", lerp(-160, 850, inn) + d1, FL + 4, { t, s: 1.02, f: t > GRAB ? -1 : 1, air: inn < 1 || t > GRAB + 0.1 ? Math.abs(Math.sin(t * 17)) * 14 : 0, look: [0.8, -0.5], w: inn > 0.9 ? -1.1 : 1.9, lid: 0.2 });
    const k = pr(t, WAR, 0.4, E.back); if (k > 0) { const X = lerp(-120, 200, k), p = pr(t, WAR + 0.12, 0.35, E.back); mover("king", X, FL + 6, { t, s: 1.66, look: [0.9, 0], w: 0.2, lid: 0.25, open: 0.2 }); at2(X + 44, 662, () => { rect(-146, -96, 300, 200, "rgba(10,60,60,.3)", 8); rect(-152, -104, 304, 200, "#FFFDF6", 8); rect(-164, -114, 328, 24, "#E8DCC8", 10); rect(-164, 84, 328, 24, "#E8DCC8", 10); text("WARRANT", 0, -34, 52, C.ink); [0, 1, 2].forEach((i) => rect(-122, -8 + i * 26, [180, 150, 110][i], 10, "#CFC9EE", 5)); circ(94, 36, 30, C.coralS); circ(94, 34, 23, C.coral); }, { sx: 1, sy: p, r: -0.03 + 0.02 * Math.sin(t * 4) }); }
  }

  // ---------- 7. 2017 ----------
  const TVS = at("vo07", 4), EVEN = at("vo07", 6), RICE = at("vo07", 7);
  function truck(t) {
    day(["#1660CC", "#93E2FF", 0.85], [540, 1400]); [[110, 540, 0.6], [330, 500, 0.42]].forEach(([x, y, s], i) => cloud(x + 6 * (t - 22) * (i ? -1 : 1), y, s, "rgba(255,255,255,.85)")); soil(t);
    const L = [...[0, 1, 2].map((i) => [TVS - 0.12 + i * 0.16, 504 + i * 200, 880, 0]), ...[0, 1, 2, 3, 4].map((i) => [RICE - 0.3 + i * 0.09, 462 + i * 121, 694, 1])], b = 9 * L.reduce((m, [a]) => Math.max(m, hit(t, a + 0.3, 0.2)), 0), dr = 1100 * (1 - pr(t, Z.truck[0] + 0.05, 1.1)); at2(-dr, b, () => {
      rect(396, 548, 636, 372, CON, 14); rect(414, 566, 600, 336, "#3A2A8C", 6); rect(414, 700, 600, 14, CONS); rect(414, 888, 600, 14, CONS); poly([[176, 916], [176, 800], [236, 690], [390, 690], [390, 916]], C.yel); rect(176, 860, 214, 60, C.yelS, 6); poly([[222, 800], [264, 716], [366, 716], [366, 800]], "#BDEBFF"); clip(() => box(222, 716, 144, 84), () => mover("king", 300, 838, { t, s: 0.92, f: -1, legs: false, look: [0.9, 0], w: 1.9 })); rect(160, 900, 880, 30, C.ink, 8); rect(166, 846, 26, 30, "#FFF6E3", 8); }); [290, 560, 900].forEach((x) => at2(x - dr, GY - 40, () => { circ(0, 0, 54, C.ink); circ(0, 0, 25, "#CFC9EE"); [0, 1, 2, 3].forEach((i) => circ(Math.cos(i * 1.571) * 14, Math.sin(i * 1.571) * 14, 4, C.ink)); }, { r: -dr / 54 }));
    L.forEach(([a, x, y, c], i) => { const u = clamp((t - a) / 0.3); if (u <= 0) return; const px = lerp(1240, x, u), py = lerp(760, y, u) - 150 * Math.sin(u * Math.PI) + b, r = (1 - u) * 2.2; if (c) cooker(px, py, 1.02, t + i, r); else tv(px, py, 0.42, t + i, r); });
    tag("2017", 226, 604, 92, C.coral, "#FFF", { s: pr(t, at("vo07", 1), 0.35, E.back), r: -0.05 });
  }

  // ---------- 8. sold ----------
  const SOLD = at("vo08", 7);
  function auction(t) {
    inRoom(["#8E3553", "#822E4B"], ["#33113A", "#2C0D33"]); const h = hit(t, SOLD, 0.35), sh = 6 * h * Math.sin(t * 90); poly([[250, RT], [350, RT], [560, FL], [40, FL]], "rgba(255,233,184,.16)"); poly([[276, RT], [324, RT], [470, FL], [130, FL]], "rgba(255,233,184,.14)"); rect(130, 870, 340, 146, CON, 8); rect(112, 856, 376, 24, "#FFF1DA", 8); tag("LOT 1", 300, 944, 50, C.ink, C.yel); tv(300, 858 + sh, 1.02, t);
    const up = 1 - pr(t, SOLD - 0.14, 0.14, E.in); bird("king", 830, 800 + sh, { t, s: 1.8, f: -1, look: [0.9, up > 0.3 ? 0 : 0.3], w: 0.45, open: up > 0.5 ? 0.35 + 0.25 * Math.sin(t * 18) : 0.6, legs: false }); desk(820, 330, 246, sh); hammer(780, 746 + sh, -1.5 + 0.6 * up, 0.44); spark(684, 732, t >= SOLD ? h : 0);
    clip(() => box(-20, RT, W + 40, FL - RT + 60), () => [["7", 70, 0, C.mint], ["12", 606, 0.17, C.yel], ["3", 482, 0.34, "#7FD8FF"]].forEach(([n, x, d, c], i) => { const k = pr(t, at("vo08", 3) - 0.1 + d, 0.3, E.back) * (1 - pr(t, SOLD + 0.1, 0.3, E.in)); at2(x, lerp(1260, 990, k), () => { rect(-8, -20, 16, 140, "#A9572A", 6); circ(0, -50, 56, "#FFF"); circ(0, -50, 47, c); text(n, 0, -30, 56, C.ink); }, { r: 0.1 * Math.sin(t * 9 + i) }); }));
    const k = pr(t, SOLD, 0.22, E.back); if (k > 0) at2(300, 734, () => { rect(-184, -68, 368, 136, "#FFF", 18); rect(-172, -56, 344, 112, C.coral, 12); text("SOLD", 0, 36, 104, "#FFF"); }, { s: k * (1 + 0.5 * h), r: -0.14 });
  }

  // ---------- 9. but not locked out ----------
  const CUT = at("vo09", 3) + 0.08, IN = at("vo09", 7), SAID = at("vo09", 12), Y26 = at("vo09", 15);
  function lock(t) {
    inRoom(["#5C4BD0", "#5343C2"], ["#24135A", "#1F0F50"]); clip(() => box(-20, RT, W + 40, FL - RT + 60), () => { const op = pr(t, IN - 0.05, 0.4), wk = pr(t, IN + 0.12, 0.75, E.io), h = hit(t, CUT, 0.4), DX = 640; rect(DX - 166, 540, 332, 480, CON, 12); rect(DX - 144, 560, 288, 456, "#FFD27A"); clip(() => box(DX - 144, 560, 288, 456), () => { for (let i = 0; i < 5; i += 2) rect(DX - 144 + i * 60, 560, 60, 456, "#FFC65C"); lamp(DX + 60, 556, 30, t, 0.9); plant(DX + 104, FL, 1); }); if (op > 0) { glow(DX, 780, 420, "#FFE9B8", 0.4 * op); poly([[DX - 144, FL], [DX + 144, FL], [DX + 230, FL + 52], [DX - 230, FL + 52]], "rgba(255,225,150,.45)"); }
    if (wk > 0.5) bird("hornbill", lerp(214, DX - 6, wk), FL, { t, s: 1.5, look: [0.5, 0], w: wk < 1 ? 1.9 : 0.5 + Math.sin(t * 12) * 0.35, open: 0.4, air: wk < 1 ? Math.abs(Math.sin(t * 13)) * 12 : 0 }); leaf(DX - 144, 560, 288, 456, op);
    const u = Math.max(0, t - CUT); if (u < 1.2) { [[-1, 1], [1, -1]].forEach(([a, b], j) => { for (let i = 0; i < 13; i++) { const q = i / 12, x0 = DX - 172 + 344 * q, y0 = b > 0 ? 640 + 270 * q : 910 - 270 * q, vx = (x0 - DX) * 3 + 160 * (rnd(i + j * 20) - 0.5), vy = -260 - 380 * rnd(i * 3 + j); at2(x0 + vx * u, y0 + vy * u + 1500 * u * u + (u ? 0 : 3 * Math.sin(t * 40 + i) * hit(t, at("vo09", 1), 0.5)), () => { g.beginPath(); g.ellipse(0, 0, 21, 12, 0, 0, TAU); g.lineWidth = 8; g.strokeStyle = i % 2 ? "#C3CCF0" : "#8FA0D8"; g.stroke(); }, { r: (b > 0 ? 0.66 : -0.66) + (i % 2 ? 0.3 : 0) + u * 9 * (rnd(i) - 0.5) }); } });
      at2(DX + 120 * u, 775 - 420 * u + 1700 * u * u, () => { g.beginPath(); g.arc(0, -34, 34, Math.PI, 0); g.lineWidth = 17; g.strokeStyle = "#DDE4FF"; g.stroke(); rect(-60, -40, 120, 100, C.yelS, 16); rect(-60, -40, 104, 100, C.yel, 16); circ(0, 2, 14, C.ink); rect(-6, 4, 12, 32, C.ink, 5); }, { s: 1.15, r: u * 5 + (u ? 0 : 0.06 * Math.sin(t * 9)) }); } if (t >= CUT) spark(DX, 775, h);
    if (wk <= 0.5) bird("hornbill", lerp(214, DX - 6, wk), FL, { t, s: 1.5, look: [0.9, 0], shock: h, lid: t < CUT ? 0.35 : 0, open: t > CUT ? 0.5 : 0, w: t > CUT && wk === 0 ? 0.5 + Math.sin(t * 20) * 0.3 : 1.9, air: wk > 0 ? Math.abs(Math.sin(t * 13)) * 12 : 0 });
    const c = pr(t, at("vo09", 10) - 0.12, 0.4, E.back); if (c > 0) { const s2 = Math.max(hit(t, SAID, 0.3), hit(t, Y26, 0.3)) * 6 * Math.sin(t * 90), up = Math.max(1 - pr(t, SAID - 0.12, 0.12, E.in), pr(t, SAID + 0.15, 0.25) * (1 - pr(t, Y26 - 0.12, 0.12, E.in))); at2(-520 * (1 - c), 0, () => { bird("king", 176, 830 + s2, { t, s: 1.62, look: [0.9, 0], w: 0.45, open: up < 0.4 ? 0.6 : 0, legs: false }); desk(196, 300, 210, s2); tag("2026", 196, 920, 72, C.yel, C.ink, { s: pr(t, Y26 - 0.03, 0.3, E.back) }); at2(250, 782 + s2, () => hammer(0, 0, 1.5 - 0.6 * up, 0.4)); spark(338, 770, Math.max(t >= SAID ? hit(t, SAID, 0.3) : 0, t >= Y26 ? hit(t, Y26, 0.3) : 0)); }); } });
  }

  // ---------- 10. bit by bit ----------
  const ASK = at("vo10", 3), BIT = at("vo10", 6), ALLOW = at("vo10", 11);
  function pay(t) {
    inRoom(["#8CE07F", "#7FD372"], ["#0F4A4A", "#0C4141"]); const n = 5, sp = pr(t, ASK - 0.02, 0.5, E.io); const T = (i) => BIT - 0.05 + i * 0.2;
    bird("king", 868, 934, { t, s: 1.62, f: -1, legs: false, look: [0.9, 0], w: t > ALLOW - 0.1 ? 0.5 : 1.9, open: t > ALLOW - 0.1 ? 0.5 : 0, lid: t > ALLOW ? 0.4 : 0 }); desk(850, 400, 150);
    for (let i = 0; i < n; i++) { const w = lerp(290, 152, sp), h = lerp(72, 176, sp), x = lerp(540, 150 + i * 195, sp), y = lerp(520 + i * 72, 516, sp), bob = sp >= 1 ? 4 * Math.sin(t * 3 + i) : 0, r = sp > 0 && sp < 1 ? 0.25 * Math.sin(sp * Math.PI) * (i - 2) * 0.5 : 0; at2(x, y + bob, () => { rect(-w / 2 + 6, 8, w, h, "rgba(20,80,40,.28)", 6); rect(-w / 2, 0, w, h, "#FFFDF6", sp > 0 ? 8 : 0); if (sp > 0.5 || i === 0) { rect(-w / 2, 0, w, lerp(72, 46, sp), C.ink, sp > 0 ? 8 : 0); text(sp > 0.5 ? `${i + 1} of 5` : "BILL", 0, lerp(52, 34, sp), lerp(54, 32, sp), "#FFF"); } if (i || sp > 0.5) { rect(-w / 2 + 20, h * 0.45, w - 40 - 30 * (i % 2), 11, "#CFC9EE", 5); rect(-w / 2 + 20, h * 0.45 + 24, w * 0.4, 11, "#CFC9EE", 5); } tick(0, h - 28, 40, pr(t, T(i) + 0.24, 0.22, E.back)); }, { r }); const u = clamp((t - T(i)) / 0.26); if (u > 0 && u < 1) coin(lerp(320, x, u), lerp(850, y + 140, u) - 60 * Math.sin(u * Math.PI), 1.1); }
    bird("hornbill", 214, FL, { t, s: 1.44, look: [0.9, sp > 0.5 ? -0.7 : -0.4], shock: sp < 0.1 ? 0.6 : 0, lid: sp < 0.1 ? 0.1 : 0, open: sp > 0.6 ? 0.4 : 0, w: t > BIT - 0.1 && t < T(5) ? 0.3 + 0.35 * Math.sin((t - BIT) * 31) : 1.9 }); if (sp < 0.4) at2(300, 700, () => { ell(0, 10, 11, 17, "#7FD8FF"); poly([[-10, 6], [10, 6], [0, -14]], "#7FD8FF"); }, { s: 1.2 });
    const k = pr(t, ALLOW - 0.05, 0.3, E.back); if (k > 0) tag("OK!", 852, 948, 62, C.mintS, "#FFF", { s: k, r: -0.05 });
  }

  // ---------- fixed on screen: titles, small print, the ask ----------
  function button(t) {
    const f = at("vo11", 0), n = at("vo11", 1), m = at("vo11", 2), tap = fin("vo11") + 0.04, gone = 1 - pr(t, F - 0.5, 0.2, E.in), k = pr(t, f - 0.05, 0.4, E.back) * gone, p1 = hit(t, tap, 0.35); if (k <= 0) return;
    at2(540, 331, () => { rect(-352, -62, 704, 142, "#8E2340", 44); at2(0, 12 * p1, () => { rect(-352, -74, 704, 138, C.coral, 44); rect(-328, -65, 656, 18, "rgba(255,255,255,.22)", 9); text("Follow senanghomes", 0, 20, 66, "#FFF", { sh: C.coralS }); }); }, { s: 0.88 * k * (1 + 0.04 * hit(t, n, 0.4)) });
    const q = pr(t, m - 0.05, 0.35, E.back) * gone; if (q > 0) at2(540, 426, () => text("for more information like this", 0, 12, 42, C.cream, { sh: C.ink }), { s: q });
  }
  function heads(t) {
    const fit = (s, z) => { g.font = `800 ${z}px Outfit`; return Math.min(z, (z * 984) / g.measureText(s).width); }, one = (a, b, s, size, c, sub, sc, { p = 0, ss = 50, sa = a } = {}) => { if (t < a - 0.05 || t >= b) return; size = fit(s, size); if (sub) ss = fit(sub, ss); const k = a <= 0 ? 1 : pr(t, a - 0.05, 0.3, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in), u = a <= 0 ? 1 : pr(t, sa - 0.05, 0.3, E.back); at2(540, ss > 70 ? 326 : 346, () => text(s, 0, 28, size, c, { sh: C.ink }), { s: k * o * (1 + 0.16 * p) }); if (sub && u > 0) at2(540, ss > 70 ? 428 : 430, () => text(sub, 0, 14, ss, sc, { sh: C.ink }), { s: u * o }); };
    const w = (v, i) => at(v, i) - 0.02, A = C.cream, Y = C.yel, R = "#FF9C9C", M = C.mint; const T1 = ["SKIP YOUR CONDO FEE", 86, A, "LOSE YOUR TV", Y, { ss: 108 }];
    if (t > F - 0.36) return one(F - 0.31, 99, ...T1);
    one(0, Z.letter[0] + 0.12, ...T1);
    one(w("vo02", 0), w("vo03", 0) - 0.02, "FIRST, A LETTER", 100, A, "14 DAYS TO PAY", Y, { ss: 104, sa: w("vo02", 5) }); one(w("vo03", 0), Z.board[0] + 0.12, "AFTER THAT", 104, A, "10% INTEREST A YEAR", R, { ss: 90, sa: w("vo03", 2) });
    one(w("vo03", 7), Z.card[0] + 0.12, "YOUR NAME CAN GO", 94, A, "ON THE NOTICE BOARD", Y, { ss: 86, sa: w("vo03", 12) });
    one(w("vo04", 0), w("vo04", 6) - 0.02, "YOUR ACCESS CARD", 94, A, "CAN STOP WORKING", R, { ss: 94, sa: w("vo04", 3) }); one(w("vo04", 6), Z.tenant[0] + 0.12, "NO MORE", 108, A, "POOL", R, { ss: 108, sa: w("vo04", 8) });
    one(w("vo05", 0), Z.warrant[0] + 0.12, "RENTING IT OUT?", 98, A, "YOUR TENANT TOO", Y, { ss: 100, sa: w("vo05", 5) });
    one(w("vo06", 0), w("vo06", 6) - 0.02, "STILL NOT PAID?", 98, A, "WITH A WARRANT", Y, { ss: 100, sa: w("vo06", 3) }); one(w("vo06", 6), Z.truck[0] + 0.12, "THEY CAN WALK IN", 94, A, "AND TAKE YOUR THINGS", R, { ss: 84, sa: w("vo06", 10) });
    one(w("vo07", 0), w("vo07", 5) - 0.02, "IN 2017, THEY TOOK", 92, A, "TVs", Y, { ss: 108, sa: w("vo07", 4) }); one(w("vo07", 5), Z.auction[0] + 0.12, "AND EVEN", 104, A, "RICE COOKERS", Y, { ss: 108, sa: w("vo07", 7) });
    one(w("vo08", 0), Z.lock[0] + 0.12, "14 DAYS LATER", 104, A, "IT CAN ALL BE SOLD", R, { ss: 94, sa: w("vo08", 3) });
    one(w("vo09", 0), w("vo09", 10) - 0.02, "BUT THEY CAN'T", 102, A, "LOCK YOU OUT", M, { ss: 108, sa: w("vo09", 3) }); one(w("vo09", 10), Z.pay[0] + 0.12, "A COURT", 106, A, "SAID SO IN 2026", M, { ss: 102, sa: w("vo09", 12) });
    one(w("vo10", 0), w("vo10", 3) - 0.02, "SHORT OF MONEY?", 96, A); one(w("vo10", 3), Z.home[0] + 0.12, "ASK TO PAY", 106, A, "BIT BY BIT", M, { ss: 108, sa: w("vo10", 6) });
  }
  const NOTES = [
    [0.25, Z.letter[0], ["For condos, flats and other strata homes", "in Peninsular Malaysia."]],
    [Z.letter[0] + 0.5, at("vo03", 0) - 0.1, ["Strata Management Act 2013, sections 34 and 78.", "Ignoring it without a good reason is an offence."]],
    [at("vo03", 0) + 0.05, Z.board[0], ["Counted by the day, unless the owners\u2019 meeting", "sets another rate."]],
    [Z.board[0] + 0.45, Z.card[0], ["By-law 6(3), Strata Management Regulations 2015. The list", "can show your name, your unit and what you owe."]],
    [Z.card[0] + 0.45, Z.tenant[0], ["By-laws 6(4) and 6(5).", "Your card works again once everything is paid."]],
    [Z.tenant[0] + 0.45, Z.warrant[0], ["By-law 6(1): it covers your family, your tenant", "and anyone living in the home."]],
    [Z.warrant[0] + 0.45, Z.truck[0], ["The Commissioner of Buildings gives the warrant. Daytime only,", "with an officer there. Sections 35 and 79."]],
    [Z.truck[0] + 0.45, Z.auction[0], ["Raids over unpaid fees, May to September 2017,", "as reported by national newspapers."], 26],
    [Z.auction[0] + 0.45, Z.lock[0], ["Unless you pay first, or ask the Magistrate\u2019s Court", "to give your things back."]],
    [Z.lock[0] + 0.45, Z.pay[0], ["Court of Appeal, 26 October 2026.", "They may still ask you to sign in each time."]],
    [Z.pay[0] + 0.4, Z.home[0], ["By-law 6(6): the management may agree", "to instalments, in writing."]],
  ];
  function note(t) { NOTES.forEach(([a, b, ls, dy = 0]) => { if (t < a || t > b + 0.1) return; g.save(); g.globalAlpha *= pr(t, a, 0.25) * (1 - pr(t, b, 0.1)); ls.forEach((s, i) => text(s, 540, 1230 + dy + i * 34, 27, C.cream, { sh: "rgba(10,2,40,.75)", d: 2 })); g.restore(); }); }

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  // the last scene turns out to be on the TV: k 1 = it fills the frame, 0 = it sits in the screen
  const SW = 412 * TS, WIN = { x: TX - SW / 2, y: TY - 236 * TS - RT * (SW / W), w: SW };
  function zoomTV(outer, inner, k, a) { const R = WIN, s0 = R.w / W, z = Math.exp(Math.log(1 / s0) * k), fx = R.x / (1 - s0), fy = R.y / (1 - s0), b = pr(k, 0.55, 0.45, E.io), y0 = lerp(RT, 0, b), y1 = lerp(FL, H, b); g.save(); g.translate(fx, fy); g.scale(z, z); g.translate(-fx, -fy); outer(); if (a > 0) { box(R.x, R.y + y0 * s0, R.w, (y1 - y0) * s0, 8 * (1 - k)); g.clip(); g.translate(R.x, R.y); g.scale(s0, s0); g.globalAlpha = a; inner(); } g.restore(); }
  const SEQ = [["letter", [0, -1], letter], ["board", [1, 0], board], ["card", [1, 0], card], ["tenant", [0, 1], tenant], ["warrant", [-1, 0], warrant], ["truck", [-1, 0], truck], ["auction", [1, 0], auction], ["lock", [0, 1], lock], ["pay", [1, 0], pay]];
  function world(t) {
    if (t < Z.letter[0]) return home(t);
    if (t >= Z.home[0]) { const k = 1 - pr(t, ...Z.home, E.io), a = 1 - pr(t, Z.home[0] + 0.75, 0.3); return a > 0 ? zoomTV(() => home(t - F), () => pay(t), k, a) : home(t - F); }
    let i = SEQ.length - 1; while (t < Z[SEQ[i][0]][0]) i--;
    const [n, d, fn] = SEQ[i]; if (inside(t, Z[n])) push(() => (i ? SEQ[i - 1][2](t) : home(t)), () => fn(t), pr(t, ...Z[n], E.io), ...d); else fn(t);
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
