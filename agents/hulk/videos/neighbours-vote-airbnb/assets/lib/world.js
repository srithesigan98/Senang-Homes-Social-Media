// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers, birds and crown come from who-builds-best and the reels after it.
// The building votes and the guest flies out -> the top court -> an umbrella called the law -> the house rule -> the vote -> no vote if you owe -> the umbrella again -> read the rules -> the guest flies back in, loops.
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
  const Z = { court: [at("vo02", 0) - 0.4, 0.5], rain: [at("vo03", 0) - 0.38, 0.42], gate: [at("vo04", 0) - 0.38, 0.42], hall: [at("vo05", 0) - 0.38, 0.42], owe: [at("vo06", 0) - 0.38, 0.42], safe: [at("vo07", 0) - 0.4, 0.45], rules: [at("vo08", 0) - 0.4, 0.42], home: [at("vo09", 0) - 0.48, 0.6] };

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
  // the suitcase that nobody wants
  const bag = (x, y, s, { r = 0, c = C.coral, d = C.coralS, h = 1 } = {}) => at2(x, y, () => { if (h) { line([[-16, -110], [-16, -110 - 44 * h], [16, -110 - 44 * h], [16, -110]], "#DDE4FF", 7); rect(-22, -118 - 44 * h, 44, 13, C.ink, 6); } [-28, 28].forEach((q) => { circ(q, -8, 10, C.ink); circ(q, -8, 4, "#DDE4FF"); }); rect(-44, -114, 88, 102, d, 14); rect(-44, -114, 74, 102, c, 14); [-24, -2, 20].forEach((q) => rect(q, -104, 5, 82, "rgba(255,255,255,.28)", 2)); circ(-12, -42, 15, C.yel); rect(6, -92, 26, 18, "#FFF6E3", 4); rect(10, -86, 18, 5, C.mintS, 2); }, { s, r });
  // the guest: a goose on holiday
  const guest = (x, y, { s = 1, f = 1, droop = 0, ...o }) => { bird("goose", x, y, { s, f, blink: 0, ...o }); at2(x, y - (o.air || 0), () => at2(28, -207, () => { ell(0, 6 + 4 * droop, 62, 13, C.yelS); ell(0, 2 + 4 * droop, 62, 12, C.yelL); g.beginPath(); g.ellipse(0, 0, 34, 34 - 12 * droop, 0, Math.PI, 0); g.closePath(); fill(C.yelL); rect(-34, -9, 68, 9, C.coral); }, { r: -0.08 - 0.12 * droop }), { sx: s * f, sy: s, r: o.rot || 0 }); };
  // a voting paddle
  const paddle = (x, y, s, ok, r = 0) => { if (s <= 0) return; at2(x, y, () => { rect(-6, -10, 12, 84, "#A9572A", 5); circ(0, -40, 50, "rgba(27,17,71,.25)"); circ(0, -46, 50, "#FFF"); circ(0, -46, 42, ok ? C.mintS : C.coral); if (ok) line([[-19, -46], [-5, -31], [20, -62]], "#FFF", 11); else { line([[-16, -62], [16, -30]], "#FFF", 11); line([[16, -62], [-16, -30]], "#FFF", 11); } }, { s, r }); };
  const voter = (kind, x, y, { s = 1, f = 1, up = 0, ok = false, ps = 1, ph = 0, ph2 = 259, ...o }, t) => { if (up > 0) { const py = y - 90 - (ph2 - 90) * up, px = x + f * 62; line([[x + f * 40 * s, y - 78 * s], [px, py]], "#A9572A", 12 * ps); paddle(px, py, ps * Math.min(up, 1.1), ok, f * 0.06 * Math.sin(t * 9 + ph)); } bird(kind, x, y, { t: t + ph, s, f, w: up > 0.05 ? 0.5 + Math.sin(t * 9 + ph) * 0.05 : 1.9, open: up > 0.5 ? 0.35 : 0, ...o }); };
  const storm = (t) => { day(["#251A6B", "#7E70DE", 0.85], [540, 1300]); [[150, 470, 1.2, 5], [560, 440, 1.5, -4], [960, 480, 1.2, 6]].forEach(([x, y, s, v]) => cloud(x + v * (t - 10), y, s, "#4A3EB4")); soil(t, ["#2C9C86", "#1E7467", "#2F1A74", "#22115A"]); };

  // ---------- 1. the building votes ----------
  const VOTE = at("vo01", 3) - 0.1, OUT = at("vo01", 4), AX = 322, AY = 566, AW = 436, AF = 834;
  const NB = [["king", 66, 530, 1.12, TEAL], ["goose", 66, 760, 0.74, AMB], ["hornbill", 794, 530, 0.84, ["#4FA8F2", "#3C93E0"]], ["king", 794, 760, 1.12, ["#8CE07F", "#76CC69"]]];
  function home(t, end) {
    heaven(t, [540, 700]); soil(t, ["#4CC98C", "#2F9E6C", "#5A2FB0", "#43208C"]); rect(26, 505, 1028, GY - 499, "#8878EE", 8); for (let i = 0; i < 17; i += 2) rect(26 + i * 60.5, 505, 60.5, GY - 499, "#7D6CE4"); rect(12, 494, 1056, 20, CON, 5);
    const out = end ? 1 - pr(t, -1.55, 1.15, E.io) : clamp((t - OUT) / 0.95), gone = !end && t > OUT;
    NB.forEach(([k, x, y, s, p], i) => { const f = i < 2 ? 1 : -1, up = end ? 0 : pr(t, VOTE + [0, 0.12, 0.05, 0.17][i], 0.3, E.back); rect(x - 11, y - 11, 242, 200, CON, 8); room(x, y, p, 220, 178, false); voter(k, x + 110 - f * 26, y + 176, { s, f, look: [0.8, up > 0.1 ? -0.1 : 0.1] }, t + i); rect(x - 16, y + 174, 252, 18, CON, 5); rect(x - 16, y + 184, 252, 8, CONS, 4); });
    // the holiday flat
    rect(AX - 13, AY - 13, AW + 26, AF - AY + 20, CON, 8); room(AX, AY, PINK, AW, AF - AY); lamp(AX + 44, AY, 26, t, 0.8); g.beginPath(); g.moveTo(AX + 100, AY + 14); g.quadraticCurveTo(AX + 270, AY + 62, AX + AW - 8, AY + 14); g.strokeStyle = "#FFF"; g.lineWidth = 4; g.stroke(); for (let i = 0; i < 7; i++) { const u = (i + 0.7) / 7.4, x = lerp(AX + 100, AX + AW - 8, u), y = AY + 14 + 96 * u * (1 - u); poly([[x - 17, y], [x + 17, y], [x, y + 32]], [C.yel, C.mint, "#FFF"][i % 3]); }
    bird("hornbill", 422, AF - 6, { t, s: 1.12, look: [0.9, gone ? -0.3 : 0.1], shock: gone ? 0.9 : 0, open: gone ? 0.7 : 0.15, w: gone ? 0.5 + Math.sin(t * 18) * 0.25 : 1.9 });
    const sp = gone ? Math.min(1, (t - OUT) / 0.09) * (1 + 0.25 * Math.sin((t - OUT) * 26) * Math.exp(-(t - OUT) * 4)) : 0; if (sp > 0) { const h = 92 * sp, P = []; for (let i = 0; i <= 8; i++) P.push([638 + (i % 2 ? 26 : -26), AF - 8 - (h * i) / 8]); line(P, "#8FA0D8", 9); rect(588, AF - 18 - h, 100, 14, C.coralS, 6); }
    tag("SHORT STAYS", 540, AF + 56, 40, C.ink, C.yel); rect(488, 928, 104, 82, "#4B3FB0", 8); rect(538, 928, 5, 82, "#7D6CE4"); rect(AX - 26, AF - 4, AW + 52, 20, CON, 5); rect(AX - 26, AF + 8, AW + 52, 8, CONS, 4); [[150, 0.72], [930, 0.75]].forEach(([x, s]) => tree(x, GY + 4, s));
    if (!end) NB.forEach(([, x, y], i) => { const f = i < 2 ? 1 : -1; paddle(x + 110 + f * 108, y + 66, 1.02 * pr(t, VOTE + [0, 0.12, 0.05, 0.17][i], 0.3, E.back), false, f * (0.14 + 0.1 * Math.sin(t * 10 + i * 2))); });
    if (out < 1) { const u = out, x = lerp(612, 770, u), y = AF - 6 - 110 * Math.sin(Math.min(u * 1.5, 1) * Math.PI) * (u > 0 ? 1 : 0) + 1700 * u * u * u, s = lerp(0.96, 2.7, u * u), r = u * 1.5, fl = u > 0; bag(x + 108 * s, y + 30 * u, s * 0.86, { r: r * 1.6, h: 1 }); guest(x, y, { t, s, rot: r, legs: true, air: fl ? 0.1 : 0, look: [0.8, fl ? 0.5 : 0], shock: fl ? 0.9 : 0, open: fl ? 0.8 : 0, w: fl ? 0.5 + Math.sin(t * 24) * 0.35 : 1.9 }); }
  }

  // ---------- 2. the top court ----------
  const YES = at("vo02", 6), CAN = at("vo02", 8);
  function court(t) {
    inRoom(["#8E3553", "#822E4B"], ["#33113A", "#2C0D33"]); [70, 1010].forEach((x) => { rect(x - 62, RT, 124, 34, "#FFE9C9", 4); rect(x - 46, RT + 30, 92, FL - RT - 30, "#FFF1DA"); [-30, -10, 10, 30].forEach((q) => rect(x + q - 4, RT + 34, 8, FL - RT - 60, "#EAD3AE", 4)); rect(x - 62, FL - 30, 124, 30, "#FFE9C9", 4); });
    const y = pr(t, YES, 0.5, E.back), a = 0.05 * Math.sin(t * 2.3) * (1 - y) - 0.3 * y, px = 366, py = 590, L = 168; rect(px - 9, py, 18, FL - py - 10, C.yelS, 6); rect(px - 78, FL - 24, 156, 24, C.yelS, 8); rect(px - 52, FL - 40, 104, 20, C.yel, 8);
    [-1, 1].forEach((s) => { const ex = px + s * L * Math.cos(a), ey = py + s * L * Math.sin(a), b = ey + 214; line([[ex - 74, b], [ex, ey], [ex + 74, b]], "#FFF1DA", 4); if (s < 0) paddle(ex, b - 40, 1.18, false, 0.05); else bag(ex, b + 2 - 46 * hit(t, YES + 0.12, 0.5), 1.02, { r: 0.25 * hit(t, YES + 0.12, 0.6) }); g.beginPath(); g.ellipse(ex, b - 2, 88, 34, 0, 0, Math.PI); g.closePath(); fill(C.yel); rect(ex - 92, b - 8, 184, 12, C.yelL, 6); });
    at2(px, py, () => rect(-L - 12, -10, 2 * L + 24, 20, C.yel, 10), { r: a }); circ(px, py, 20, C.yelL); circ(px, py, 9, C.yelS);
    const hold = 1 - pr(t, YES - 0.14, 0.14, E.in), hold2 = pr(t, YES + 0.18, 0.24) * (1 - pr(t, CAN - 0.12, 0.12, E.in)), up = Math.max(hold, hold2 * 0.7), sh = Math.max(hit(t, YES, 0.3), 0.6 * hit(t, CAN, 0.3)) * 6 * Math.sin(t * 90); bird("king", 806, 800 + sh, { t, s: 1.9, f: -1, look: [0.9, up > 0.3 ? 0 : 0.3], w: 0.45, open: t > YES - 0.05 && t < CAN + 0.3 ? 0.5 : 0, legs: false });
    at2(790, FL + sh, () => { rect(-178, -246, 356, 246, "#8F4A20", 6); [-120, 0, 120].forEach((q) => rect(q - 50, -210, 100, 186, "#A9572A", 6)); rect(-196, -262, 392, 26, "#C4723A", 8); }); tag("2020", 790, 880, 78, C.yel, C.ink, { s: pr(t, at("vo02", 1) - 0.05, 0.35, E.back) }); rect(608, 742 + sh, 74, 12, "#5A2A10", 5); hammer(742, 742 + sh, -1.5 + 0.6 * up, 0.44);
    [YES, CAN].forEach((z) => { const h = hit(t, z, 0.35); if (h > 0 && t >= z) for (let i = 0; i < 7; i++) { const q = Math.PI + (i / 6) * Math.PI, r0 = 56 + 60 * (1 - h); line([[645 + Math.cos(q) * r0, 730 + Math.sin(q) * r0], [645 + Math.cos(q) * (r0 + 40 * h), 730 + Math.sin(q) * (r0 + 40 * h)]], C.yel, 8 * h + 1); } });
  }

  // ---------- 3 and 7. the umbrella called the law ----------
  const UX = 356, UY = 700, UR = 306, NIGHTS = at("vo03", 4), NOT = at("vo03", 7), PERM = at("vo03", 11), BAN = at("vo07", 3);
  const dome = (x) => { const d = (x - UX) / UR; return Math.abs(d) < 1 ? UY - UR * 0.62 * Math.sqrt(1 - d * d) : 9999; };
  const wet = (t, n, x0) => { for (let i = 0; i < n; i++) { const x = x0 + rnd(i) * (W - x0), y = 470 + mod(rnd(i * 3) * 560 + t * 900, 560), z = Math.min(dome(x), GY); if (y < z - 10) line([[x, y], [x - 4, y + 30]], "rgba(190,225,255,.75)", 4); else if (z < GY && y < z + 26) circ(x + (rnd(i * 7) - 0.5) * 30, z - 12, 4, "rgba(190,225,255,.8)"); } };
  function umbrella(t, bump) {
    at2(UX, GY, () => { rect(-7, UY - GY - 10, 14, GY - UY, "#A9572A", 6); }); at2(UX, UY, () => { const c = [C.coral, "#FFF6E3"]; g.save(); g.beginPath(); g.ellipse(0, 0, UR, UR * 0.62, 0, Math.PI, 0); for (let i = 5; i >= 0; i--) { const x = -UR + (i * 2 * UR) / 6; g.quadraticCurveTo(x + UR / 6, -30, x, 0); } g.closePath(); g.clip(); rect(-UR, -UR, 2 * UR, UR, c[0]); [-1, 1].forEach((s) => { g.beginPath(); g.moveTo(0, -UR * 0.62); g.quadraticCurveTo(s * UR * 0.62, -UR * 0.55, s * UR * 0.667, 0); g.lineTo(s * UR * 0.333, 0); g.quadraticCurveTo(s * UR * 0.3, -UR * 0.5, 0, -UR * 0.62); fill(c[1]); }); g.restore(); circ(0, -UR * 0.62, 11, C.yel); }, { sy: 1 - 0.08 * bump, sx: 1 + 0.03 * bump }); tag("THE LAW", UX, UY - 92, 58, C.ink, C.yel);
  }
  const lease = (x, y, s, t) => at2(x, y, () => { rect(-70, -176, 148, 180, "rgba(20,10,60,.25)", 8); rect(-76, -184, 152, 184, "#FFFDF6", 8); text("LEASE", 0, -136, 42, C.ink); text("1 YEAR", 0, -100, 30, C.coralS); [-76, -58, -40].forEach((q, i) => rect(-54, q, [108, 92, 60][i], 8, "#CFC9EE", 4)); circ(44, -30, 22, C.yelS); circ(44, -33, 19, C.yel); }, { s, r: 0.02 * Math.sin(t * 2) });
  function rain(t) {
    storm(t); const p = pr(t, PERM, 0.5), wk = pr(t, Z.rain[0] + 0.1, 1.1, E.io), no = hit(t, NOT, 0.4), gx = lerp(1230, 804, wk) + 46 * pr(t, NOT, 0.35, E.back), st = wk > 0 && wk < 1 ? Math.abs(Math.sin(t * 13)) * 10 : 0; wet(t, 90 + Math.round(90 * p), 0);
    sofa(196, GY, 0.95, "#FFB65C", "#E8871A", "#FFE08A"); bird("king", 192, GY - 58, { t, s: 1.15, look: [0.9, 0.1], w: 1.9, legs: false }); umbrella(t, no); lease(508, GY - 2, 1.05, t);
    if (no > 0 && t >= NOT) for (let i = 0; i < 5; i++) { const q = -0.8 + i * 0.4; line([[690 + Math.cos(q) * 30, 800 + Math.sin(q) * 60], [690 + Math.cos(q) * 62, 800 + Math.sin(q) * 100]], C.yel, 8 * no + 1); }
    bag(gx + 122, GY, 1.12, { r: 0.05 * Math.sin(t * 13) * (wk < 1 ? 1 : 0) }); guest(gx, GY - st, { t, s: 1.32, f: -1, droop: p, look: [0.8, p > 0.4 ? 0.8 : -0.1], shock: 0.7 * no, lid: 0.45 * p, open: no > 0.2 ? 0.6 : 0, w: p > 0.3 ? 1.9 : 0.5 }); const k = pr(t, NIGHTS, 0.3, E.back) * (1 - pr(t, PERM - 0.1, 0.12)); tag("3 NIGHTS", 880, 610, 50, "#FFFDF6", C.ink, { s: k, r: 0.05 }); const q = pr(t, PERM + 0.2, 0.3, E.back); if (q > 0) at2(872, 610, () => { rect(-164, -56, 328, 112, "#FFFDF6", 12); [-164, 164].forEach((x) => circ(x, 0, 16, "#4A3EB4")); text("PERMISSION", 0, -6, 42, C.ink); text("to stay, for now", 0, 34, 30, C.coralS); }, { s: q, r: 0.04 + 0.03 * Math.sin(t * 5) });
    wet(t + 0.4, 26, 640);
  }
  function safe(t) {
    storm(t); const N = 7, gap = 0.3, b0 = at("vo07", 1); let bump = 0; for (let i = 0; i < N; i++) bump = Math.max(bump, hit(t, b0 + i * gap + 0.42, 0.25)); sofa(196, GY, 1.05, "#FFB65C", "#E8871A", "#FFE08A"); bird("hornbill", 190, GY - 62, { t, s: 1.02, look: [0.8, t > BAN ? -0.6 : 0.1], w: 1.9, legs: false, lid: t > at("vo07", 8) ? 0.35 : 0, open: 0 }); lease(506, GY - 2, 1.05, t); umbrella(t, bump);
    [[872, "king", 1.55, 0], [1000, "goose", 1.12, 1]].forEach(([x, k, s, j]) => bird(k, x, GY, { t: t + j, s, f: -1, look: [0.9, -0.5], w: 0.5 + Math.sin(t * 20 + j * 2) * 0.35 * (t < b0 + N * gap ? 1 : 0.2), open: 0.35 + 0.25 * Math.sin(t * 14 + j), lid: 0.2 }));
    clip(() => box(0, 0, W, GY + 4), () => { for (let i = 0; i < N; i++) { const u = (t - b0 - i * gap) / 0.42; if (u <= 0 || u > 2.6) continue; const tx = UX + 60 + 170 * rnd(i * 3 + 1), ty = dome(tx) - 24, sx = 850 + 110 * (i % 2); if (u < 1) paddle(lerp(sx, tx, u), lerp(800, ty, u) - 120 * Math.sin(u * Math.PI), 0.8, false, -u * 5); else { const v = u - 1; paddle(tx + (180 + 90 * (i % 3)) * v, ty - 330 * v + 520 * v * v, 0.8, false, -5 + v * 6); } } });
  }

  // ---------- 4. the house rule ----------
  const RULE = at("vo04", 6) - 0.06, NO = at("vo04", 7);
  function gate(t) {
    day(["#F0683E", "#FFD27A", 0.85], [880, 640]); cloud(120 + 5 * (t - 12), 560, 0.7, "rgba(255,255,255,.7)"); [[40, 240, 330], [250, 150, 250], [1010, 190, 300]].forEach(([x, w, h], i) => { rect(x - w / 2, GY - h, w, h, i % 2 ? "#F28C5B" : "#E97A50", 6); for (let r = 0; r < h / 46 - 1; r++) for (let c = 0; c < 3; c++) rect(x - w * 0.34 + c * w * 0.26, GY - h + 24 + r * 46, w * 0.15, 22, "#FFC68A", 3); }); soil(t, ["#4CC98C", "#2F9E6C", "#5A2FB0", "#43208C"]);
    const d = pr(t, RULE - 0.12, 0.35, E.back), sq = hit(t, RULE, 0.4), q = pr(t, NO - 0.03, 0.22, E.back); if (d > 0) at2(500, GY + 4, () => { g.translate(0, -120); [-190, 190].forEach((x) => rect(x - 12, -120, 24, 240, "#7A3B12", 4)); rect(-268, -388, 536, 286, "#8F4A20", 18); rect(-252, -374, 504, 258, "#FFF6E3", 12); text("HOUSE RULE", 0, -306, 62, C.ink); rect(-200, -286, 400, 8, "#DDC29C", 4); if (q > 0) at2(0, -196, () => { rect(-226, -58, 452, 112, C.coral, 14); text("NO SHORT STAYS", 0, 17, 49, "#FFF"); }, { s: q, r: -0.05 }); else [0, 1].forEach((i) => rect(-180, -240 + i * 44, 360 - i * 90, 16, "#E8DCC8", 8)); }, { sy: d, sx: 0.7 + 0.3 * d });
    // the queue of suitcases meets the barrier
    const arm = lerp(1.38, 0, pr(t, NO - 0.02, 0.28, E.out)) + 0.05 * Math.sin(t * 40) * hit(t, NO + 0.2, 0.4), v = 330, t0 = Z.gate[0] - 0.4; at2(858, GY - 96, () => { at2(0, 0, () => { rect(-330, -11, 340, 22, "#FFF", 8); clip(() => box(-330, -11, 340, 22, 8), () => { for (let i = 0; i < 6; i++) rect(-330 + i * 60, -11, 30, 22, C.coral); }); }, { r: arm }); }); rect(836, GY - 124, 46, 124, C.ink, 8); circ(859, GY - 96, 12, C.yel); bird("king", 968, GY, { t, s: 1.62, f: -1, look: [0.9, 0], w: t > NO ? 0.45 : 1.9, open: t > NO && t < NO + 1 ? 0.5 : 0 }); at2(968, GY, () => { rect(-44, -166 * 1, 54, 14, C.ink, 5); rect(-34, -188, 46, 26, "#3C93E0", 8); }, { s: 1.62 * 0.92 });
    const cs = [[C.coral, C.coralS], [C.mint, C.mintS], ["#FFC93C", "#F2A01E"], ["#B79CFF", "#9B7DEC"], ["#6CC7F7", "#46A8E0"]]; for (let i = 4; i >= 0; i--) { const go = 120 + v * (t - t0) - i * 128 - (i > 0 ? 110 : 0), stop = 470 - i * 84 - (i > 0 ? 104 : 0), x = Math.min(go, stop), hitT = t0 + (stop - 120 + i * 128 + (i > 0 ? 110 : 0)) / v, h = hit(t, Math.max(hitT, 0), 0.45); if (x > -120) bag(x, GY, 0.9, { c: cs[i][0], d: cs[i][1], r: t > hitT ? 0.28 * h : 0.03 * Math.sin(t * 22 + i) }); if (i === 1) { const gx = Math.min(120 + v * (t - t0) - 76, 394), s2 = gx < 394 ? Math.abs(Math.sin(t * 14)) * 10 : 0; guest(gx, GY - s2, { t, s: 0.98, look: [0.9, t > NO ? -0.5 : 0], shock: t > NO ? 0.8 : 0, open: t > NO ? 0.6 : 0, w: 0.45 }); } }
  }

  // ---------- 5. three out of four, and 21 days ----------
  const V3 = at("vo05", 2), DAYS = at("vo05", 7), D21 = at("vo05", 8);
  function hall(t) {
    inRoom(["#5C4BD0", "#5343C2"], ["#24135A", "#1F0F50"]); const c = pr(t, DAYS - 0.05, 0.35, E.back); if (c > 0) at2(540, RT + 8, () => { [-190, 190].forEach((x) => rect(x - 3, -14, 6, 30, "#FFF6E3")); rect(-262, 8, 524, 236, "rgba(20,10,60,.3)", 14); rect(-268, 0, 536, 236, "#FFFDF6", 14); rect(-268, 0, 536, 40, C.coral, 14); rect(-268, 22, 536, 18, C.coral); text("NOTICE", 0, 32, 30, "#FFF"); for (let i = 0; i < 21; i++) { const x = -222 + (i % 7) * 74, y = 74 + Math.floor(i / 7) * 60, k = pr(t, D21 + i * 0.045, 0.16, E.back); rect(x - 31, y - 24, 62, 50, "#EDE7FF", 8); if (k > 0) at2(x, y, () => { rect(-31, -24, 62, 50, i === 20 ? C.yel : C.mint, 8); text(String(i + 1), 0, 12, 34, C.ink); }, { s: k }); } }, { sy: c });
    const low = pr(t, DAYS - 0.1, 0.25), yes = [["hornbill", 122, 1.36], ["king", 392, 1.72], ["goose", 640, 1.22], ["king", 952, 1.72]]; yes.forEach(([k, x, s], i) => { const f = i === 3 ? -1 : 1, up = pr(t, V3 - 0.06 + (i < 3 ? i * 0.17 : 0.62), 0.28, E.back) * (1 - low); voter(k, x, FL, { s, f, up, ok: i < 3, ps: 1.32, ph: i * 1.3, ph2: 262, look: [0.8, low > 0.5 ? -0.9 : 0], lid: i === 3 && low < 0.5 && up > 0.3 ? 0.35 : 0 }, t); });
    for (let x = -20; x < W; x += 270) { rect(x + 20, FL - 66, 236, 14, "#C4723A", 6); rect(x + 40, FL - 56, 14, 60, "#8F4A20"); rect(x + 222, FL - 56, 14, 60, "#8F4A20"); }
  }

  // ---------- 6. owe the building money? ----------
  const OWE = at("vo06", 3), TAKE = at("vo06", 5);
  function owe(t) {
    inRoom(["#D8526F", "#CC4763"], ["#4A1240", "#420E39"]); const L = 420 * pr(t, at("vo06", 0), 0.7, E.out); if (L > 4) at2(836, RT + 30, () => { rect(-124, 6, 260, L, "rgba(60,10,50,.3)"); const P = [[-130, 0], [130, 0], [130, L]]; for (let i = 1; i < 16; i++) P.push([130 - (i * 260) / 16, L - (i % 2 ? 16 : 0)]); P.push([-130, L]); poly(P, "#FFFDF6"); clip(() => box(-130, 0, 260, L - 16), () => { rect(-130, 0, 260, 64, C.ink); text("BILL", 0, 47, 48, "#FFF"); for (let i = 0; i < 9; i++) { rect(-104, 88 + i * 36, 120 + 40 * rnd(i), 13, "#CFC9EE", 6); rect(66, 88 + i * 36, 40, 13, "#A79FDD", 6); } }); const k = pr(t, OWE - 0.05, 0.25, E.back); if (k > 0) at2(0, 236, () => { g.lineWidth = 12; g.strokeStyle = C.coralS; box(-122, -48, 244, 96, 12); g.stroke(); text("UNPAID", 0, 19, 60, C.coralS); }, { s: k * (1 + 0.5 * hit(t, OWE - 0.05, 0.2)), r: -0.22 }); }); rect(686, RT, 300, 34, "#FFE9C9", 8);
    const gr = pr(t, TAKE - 0.5, 0.42, E.io), li = pr(t, TAKE + 0.02, 0.6, E.in), hx = 548, hy = lerp(RT - 130, 552, gr) - 330 * li, held = t < TAKE + 0.02; clip(() => box(-20, RT, W + 40, FL - RT), () => { const py = held ? 704 : hy + 152; if (held) line([[420, 850], [hx, py]], "#A9572A", 21); paddle(hx, py, 1.75, true, 0); if (gr > 0) { rect(hx - 7, RT - 400, 14, hy - RT + 400, "#8FA0D8"); rect(hx - 40, hy - 26, 80, 40, "#DDE4FF", 8); const o = held ? 1 - pr(t, TAKE - 0.08, 0.08) : 0; [-1, 1].forEach((q) => line([[hx + q * 28, hy + 8], [hx + q * (92 + 34 * o), hy + 58], [hx + q * (70 + 40 * o), hy + 132]], "#DDE4FF", 16)); } });
    bird("hornbill", 300, FL, { t, s: 2.05, look: [0.8, gr > 0.3 || !held ? -0.9 : -0.3], w: held ? 0.5 + Math.sin(t * 9) * 0.05 : 0.5 + Math.sin(t * 22) * 0.2, open: held ? 0.2 : 0.7, shock: held ? 0 : 0.9 }); rect(-20, RT - 30, W + 40, 30, CON);
  }

  // ---------- 8. read the house rules ----------
  const READ = at("vo08", 8), MEET = at("vo08", 14), CHG = at("vo08", 17);
  function rules(t) {
    inRoom(TEAL); lamp(70, RT, 44, t); const up = pr(t, at("vo08", 6) - 0.25, 0.45, E.back), ch = t > CHG, sq = hit(t, CHG, 0.35); at2(640, FL - 6, () => { rect(-226, -444, 464, 448, "rgba(10,40,50,.28)", 16); rect(-236, -454, 472, 454, "#8F4A20", 16); rect(-222, -440, 444, 426, "#FFF6E3", 10); rect(-70, -472, 140, 38, "#DDE4FF", 10); text("HOUSE RULES", 0, -376, 54, C.ink); rect(-190, -356, 380, 7, "#DDC29C", 4); [["Pets", 0], ["Parking", 1]].forEach(([s, i]) => { text(s, -190, -292 + i * 66, 44, C.ink, { al: "left" }); rect(70, -316 + i * 66, 114, 22, "#E8DCC8", 8); });
      rect(-204, -178, 408, 124, ch ? "#FFD9D9" : "#DDF8EA", 12); text("Short stays", -188, -100, 48, C.ink, { al: "left" }); if (!ch) tick(148, -116, 38, 1); else at2(148, -116, () => { circ(0, 0, 38, "#FFF"); circ(0, 0, 33, C.coral); line([[-13, -13], [13, 13]], "#FFF", 9); line([[13, -13], [-13, 13]], "#FFF", 9); }, { s: pr(t, CHG, 0.25, E.back) }); }, { s: up, sy: 1 - 0.03 * sq });
    const rd = pr(t, READ - 0.2, 0.4, E.io) * (1 - pr(t, MEET - 0.35, 0.3)); bird("hornbill", 196, FL - 8, { t, s: 1.62, look: [0.9, ch ? 0.2 : 0], shock: ch ? 0.9 : 0, open: ch ? 0.7 : 0, w: rd > 0.1 ? 0.45 : ch ? 0.5 + Math.sin(t * 20) * 0.25 : 1.9 }); if (rd > 0 && up > 0.9) { const mx = lerp(300, 520 + 90 * Math.sin((t - READ) * 1.9), rd), my = lerp(860, 880, rd); line([[lerp(280, 330, rd), 900], [mx - 44, my + 40]], "#7A3B12", 18); g.save(); circ(mx, my, 66, C.ink); g.beginPath(); g.arc(mx, my, 55, 0, TAU); g.clip(); rect(mx - 60, my - 60, 120, 120, "#D6F3FF"); g.translate(mx, my); g.scale(1.45, 1.45); g.translate(-mx, -my); at2(640, FL - 6, () => { rect(-222, -440, 444, 426, "#FFF6E3"); rect(-204, -178, 408, 124, "#DDF8EA", 12); text("Short stays", -188, -100, 48, C.ink, { al: "left" }); tick(148, -116, 38, 1); }); g.restore(); g.beginPath(); g.arc(mx, my, 44, 3.6, 4.5); g.strokeStyle = "rgba(255,255,255,.8)"; g.lineWidth = 7; g.stroke(); }
    // the meeting: neighbours pop up behind the board, and a stamp comes down
    const m = pr(t, MEET - 0.05, 0.35, E.back); if (m > 0) { [[944, 700, 0], [1034, 640, 0.09], [962, 580, 0.18]].forEach(([x, y, d], i) => { const u = pr(t, at("vo08", 15) - 0.15 + d, 0.3, E.back); line([[x + 110, y + 330 * (1.4 - u)], [x + 6, y + 330 * (1 - u)]], "#A9572A", 11); paddle(x, y + 330 * (1 - u), 0.92, false, 0.08 * Math.sin(t * 9 + i * 2)); }); bird("goose", 1006 + 200 * (1 - m), FL - 8, { t, s: 1.05, f: -1, look: [0.9, 0], w: 0.5, open: ch ? 0.5 : 0 }); }
  }

  // ---------- fixed on screen: titles, small print, the ask ----------
  // ---------- fixed on screen: titles, small print, the ask ----------
  function button(t) {
    const f = at("vo09", 0), n = at("vo09", 1), m = at("vo09", 2), tap = fin("vo09") + 0.04, gone = 1 - pr(t, F - 0.5, 0.2, E.in), k = pr(t, f - 0.05, 0.4, E.back) * gone, p1 = hit(t, tap, 0.35); if (k <= 0) return;
    at2(540, 336, () => { rect(-352, -62, 704, 142, "#8E2340", 44); at2(0, 12 * p1, () => { rect(-352, -74, 704, 138, C.coral, 44); rect(-328, -65, 656, 18, "rgba(255,255,255,.22)", 9); text("Follow senanghomes", 0, 20, 66, "#FFF", { sh: C.coralS }); }); }, { s: k * (1 + 0.04 * hit(t, n, 0.4)) });
    const q = pr(t, m - 0.05, 0.35, E.back) * gone; if (q > 0) at2(540, 440, () => text("for more information like this", 0, 14, 48, C.cream, { sh: C.ink }), { s: q });
  }
  function heads(t) {
    const one = (a, b, s, size, c, sub, sc, { p = 0, ss = 50, sa = a } = {}) => { if (t < a - 0.05 || t >= b) return; const k = a <= 0 ? 1 : pr(t, a - 0.05, 0.3, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in), u = a <= 0 ? 1 : pr(t, sa - 0.05, 0.3, E.back); at2(540, ss > 70 ? 326 : 346, () => text(s, 0, 28, size, c, { sh: C.ink }), { s: k * o * (1 + 0.16 * p) }); if (sub && u > 0) at2(540, ss > 70 ? 428 : 430, () => text(sub, 0, 14, ss, sc, { sh: C.ink }), { s: u * o }); };
    const w = (v, i) => at(v, i) - 0.02, A = C.cream, Y = C.yel, R = "#FF8C8C", M = C.mint; const T1 = ["YOUR NEIGHBOURS CAN", 82, A, "VOTE OUT YOUR AIRBNB", Y, { ss: 82 }];
    if (t > F - 0.36) return one(F - 0.31, 99, ...T1);
    one(0, Z.court[0] + 0.12, ...T1);
    one(w("vo02", 2), w("vo02", 5) - 0.01, "MALAYSIA'S TOP COURT", 80, A); one(w("vo02", 5), Z.rain[0] + 0.12, "THE TOP COURT SAID", 86, A, "YES, THEY CAN", Y, { ss: 100, sa: w("vo02", 6) });
    one(w("vo03", 2), w("vo03", 10) - 0.02, "A FEW NIGHTS", 106, A, "IS NOT A LEASE", R, { ss: 104, sa: w("vo03", 7) }); one(w("vo03", 10), Z.gate[0] + 0.12, "IT'S ONLY", 100, A, "PERMISSION TO STAY", Y, { ss: 86, sa: w("vo03", 12) });
    one(w("vo04", 2), w("vo04", 7) - 0.02, "A BUILDING CAN", 98, A, "MAKE A RULE", Y, { ss: 106, sa: w("vo04", 4) }); one(w("vo04", 7), Z.hall[0] + 0.12, "NO", 112, A, "SHORT STAYS", A, { ss: 108, sa: w("vo04", 8) });
    one(w("vo05", 0), w("vo05", 7) - 0.02, "IT TAKES", 100, A, "3 OUT OF 4 VOTES", M, { ss: 100, sa: w("vo05", 2) }); one(w("vo05", 7), Z.owe[0] + 0.12, "+ 21 DAYS'", 108, Y, "NOTICE", A, { ss: 108, sa: w("vo05", 10) });
    one(w("vo06", 0), w("vo06", 4) - 0.02, "OWE THE BUILDING", 92, A, "MONEY?", Y, { ss: 112, sa: w("vo06", 3) }); one(w("vo06", 4), Z.safe[0] + 0.12, "YOU DON'T", 104, A, "GET A VOTE", R, { ss: 108, sa: w("vo06", 6) });
    one(w("vo07", 0), w("vo07", 7) - 0.02, "THEY CAN'T BAN", 100, A, "A NORMAL LEASE", M, { ss: 104, sa: w("vo07", 5) }); one(w("vo07", 7), Z.rules[0] + 0.12, "THE LAW", 106, A, "PROTECTS IT", M, { ss: 108, sa: w("vo07", 9) });
    one(w("vo08", 1), w("vo08", 6) - 0.02, "BEFORE YOU BUY", 100, A, "FOR AIRBNB", Y, { ss: 108, sa: w("vo08", 4) }); one(w("vo08", 6), w("vo08", 12) - 0.02, "ASK TO READ", 104, A, "THE HOUSE RULES", Y, { ss: 94, sa: w("vo08", 9) }); one(w("vo08", 14), Z.home[0] + 0.12, "ONE MEETING", 104, A, "CAN CHANGE THEM", R, { ss: 92, sa: w("vo08", 16) });
  }
  const NOTES = [
    [0.25, Z.court[0], ["For condos, flats and other strata homes", "in Peninsular Malaysia."], 26],
    [Z.court[0] + 0.55, Z.rain[0], ["Federal Court, 5 October 2020. The owners of one building", "had voted to stop short stays. The court let the rule stand."]],
    [Z.rain[0] + 0.45, Z.gate[0], ["The court saw those short stays as a licence, not a tenancy.", "So the part of the law that protects leases did not help."], 26],
    [Z.gate[0] + 0.45, Z.hall[0], ["Strata Management Act 2013, section 70(2).", "Before strata titles are out: section 32(3)."], 26],
    [Z.hall[0] + 0.45, Z.owe[0], ["\u201CNot less than three-quarters of the valid votes cast.\u201D", "Only votes cast at the meeting count, so turn up."]],
    [Z.owe[0] + 0.4, Z.safe[0], ["Any charges unpaid seven days before the meeting.", "Same Act, Second Schedule, paragraph 21."]],
    [Z.safe[0] + 0.45, Z.rules[0], ["Section 70(5): no house rule can \u201Cprohibit or restrict", "the transfer, lease or charge\u201D of a home with a strata title."], 26],
    [Z.rules[0] + 0.45, Z.home[0], ["The management must keep a record of them.", "Some states and councils have short-stay rules of their own."]],
  ];
  function note(t) { NOTES.forEach(([a, b, ls, dy = 0]) => { if (t < a || t > b + 0.1) return; g.save(); g.globalAlpha *= pr(t, a, 0.25) * (1 - pr(t, b, 0.1)); ls.forEach((s, i) => text(s, 540, 1230 + dy + i * 34, 27, C.cream, { sh: "rgba(10,2,40,.75)", d: 2 })); g.restore(); }); }

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  const WIN = { x: AX, y: AF - (FL - 8) * (AW / W), w: AW }; // the holiday flat, seen from outside
  const SEQ = [["court", [0, -1], court], ["rain", [1, 0], rain], ["gate", [1, 0], gate], ["hall", [0, 1], hall], ["owe", [1, 0], owe], ["safe", [-1, 0], safe], ["rules", [1, 0], rules]];
  function world(t) {
    if (t < Z.court[0]) return home(t);
    if (t >= Z.home[0]) { if (inside(t, Z.home)) { const k = 1 - pr(t, ...Z.home, E.io); return nest(() => home(t - F, true), () => rules(t), WIN, k, pr(k, 0.05, 0.4), 6); } return home(t - F, true); } // time below zero runs into the first frame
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
