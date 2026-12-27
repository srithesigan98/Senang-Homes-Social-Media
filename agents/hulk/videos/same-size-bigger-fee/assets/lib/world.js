// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers, birds and crown come from who-builds-best and the reels after it.
// Two homes, one pool, two bills -> the law book spits out points -> a floor plan turns into 100 coins -> the coins become a scoreboard: cold corridor, stairs, parking bay -> the bill is a pie -> the piggy bank that sinks -> ask -> the two homes, loops.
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
  const Z = { pts: [at("vo02", 0) - 0.42, 0.6], plan: [at("vo03", 0) - 0.38, 0.42], cor: [at("vo04", 0) - 0.42, 0.5], stairs: [at("vo05", 0) - 0.4, 0.45], park: [at("vo06", 0) - 0.38, 0.42], cake: [at("vo07", 0) - 0.38, 0.42], sea: [at("vo08", 0) - 0.4, 0.5], ask: [at("vo09", 0) - 0.4, 0.42], home: [at("vo10", 0) - 0.48, 0.6] };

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
  // one point: a gold coin
  const coin = (x, y, r, { f = 1, c = C.yel, d = C.yelS, l = C.yelL, n = "1" } = {}) => { if (r <= 0.5) return; at2(x, y, () => { circ(0, r * 0.12, r, d); circ(0, 0, r, c); if (r > 9) { circ(0, 0, r * 0.76, d); circ(0, r * 0.05, r * 0.72, c); text(n, 0, r * 0.42, r * 1.15, "#A85B00"); } g.beginPath(); g.arc(0, 0, r * 0.88, 3.5, 4.5); g.strokeStyle = l; g.lineWidth = r * 0.13; g.lineCap = "round"; g.stroke(); }, { sx: f, sy: 1 }); };
  const icy = { c: ICE, d: "#4FB7DE", l: "#FFF" };
  // a bill: a strip of paper, as long as what it asks for
  const bill = (x, y, L, t, w = 124) => { if (L < 4) return; at2(x, y, () => { const n = 6, P = [[-w / 2, 0], [w / 2, 0], [w / 2, L]]; for (let i = 1; i < n * 2; i++) P.push([w / 2 - (i * w) / (n * 2), L - (i % 2 ? 11 : 0)]); P.push([-w / 2, L]); at2(6, 6, () => poly(P, "rgba(27,17,71,.25)")); poly(P, "#FFFDF6"); clip(() => box(-w / 2, 0, w, L - 12), () => { rect(-w / 2, 0, w, 34, C.coral); text("BILL", 0, 27, 28, "#FFF"); for (let i = 0; i < 12; i++) { rect(-w / 2 + 14, 48 + i * 22, 54 + rnd(i) * 22, 8, "#CFC9EE", 4); rect(w / 2 - 34, 48 + i * 22, 20, 8, "#A79FDD", 4); } }); }, { r: Math.sin(t * 2 + x) * 0.015 }); };
  function heaven(t, sun = [540, 650]) { day(["#1660CC", "#93E2FF", 0.85], sun); [[470, 760, 0.62, 9], [640, 590, 0.5, -8]].forEach(([x, y, s, v]) => cloud(x + v * (t > 20 ? t - F : t), y, s, "rgba(255,255,255,.85)")); }

  // ---------- 1. two homes, one pool, two bills ----------
  const PAY = at("vo01", 6), MORE = at("vo01", 8), OX = [30, 780], OW = 270, OY = 556, OF = 790, LB = 140; // the openings; the shorter bill is 140 px, the longer one exactly 1.3 times that
  function home(t, end) {
    heaven(t); soil(t, ["#4CC98C", "#2F9E6C", "#5A2FB0", "#43208C"]); [[372, 1.1], [712, 0.9]].forEach(([x, s]) => tree(x, GY, s)); tree(420, GY, 0.7);
    const sz = end ? 0 : hit(t, at("vo01", 3), 0.7), pl = end ? 0 : hit(t, at("vo01", 5), 0.7), roll = end ? pr(t, -1.2, 0.5, E.io) : 0, L1 = end ? LB * (1 - roll) : LB * pr(t, PAY, 0.35, E.back), L2 = end ? LB * 1.3 * (1 - roll) : LB * pr(t, PAY, 0.35, E.back) + LB * 0.3 * pr(t, MORE, 0.45, E.spring), sad = !end && t > MORE;
    // the pool they share
    at2(540, GY, () => { rect(-148, -58, 296, 66, CON, 8); rect(-148, -58, 296, 9, CONS, 4); rect(-128, -44 + Math.sin(t * 4) * 1.5, 256, 44, "#3EC6FF", 4); rect(-128, -44 + Math.sin(t * 4) * 1.5, 256, 6, "#A5ECFF"); line([[108, -44], [108, -98], [130, -98], [130, -56]], "#DDE4FF", 6); }, { s: 1 + 0.1 * pl }); const b = Math.sin(t * 2.2) * 4; bird("king", 530, GY - 32 + b, { t, s: 0.85, legs: false, air: 0.1, look: [sad ? 0.9 : 0.4, sad ? -0.6 : 0], w: pl > 0.1 ? 0.5 + Math.sin(t * 16) * 0.3 : 1.8 }); at2(530, GY - 46 + b, () => { ell(0, 0, 62, 17, C.coral); [-42, -14, 14, 42].forEach((q) => ell(q, 0, 8, 15, "#FFF", 0.1)); });
    // the buildings: the right one is cooled
    [["#FFB0BE", "#FF9BAE", PINK, -40], ["#8FD0F5", "#7CC1EA", TEAL, 750]].forEach(([m, d, p, x], i) => { rect(x, 505, 370, GY - 499, m, 6); for (let q = 0; q < 6; q += 2) rect(x + q * 62, 505, 62, GY - 499, d); rect(x - 12, 494, 394, 20, CON, 5); const ox = OX[i], cx = ox + OW / 2; rect(ox - 12, OY - 12, OW + 24, OF - OY + 12, CON, 6);
      room(ox, OY, p, OW, OF - OY); lamp(ox + (i ? 214 : 56), OY, 26, t, 0.7); if (i) sofa(ox + 208, OF - 8, 0.62, "#FFB65C", "#E8871A", "#FFE08A"); else plant(ox + 44, OF - 8, 0.8); if (!i) bird("goose", cx + 6, OF - 6, { t, s: 0.95, look: [sad ? 0.9 : 0.4, sad ? 0.3 : 0], w: end && t < -1.4 ? 0.45 + Math.sin(t * 12) * 0.25 : 1.9, open: end && t < -1.4 ? 0.4 : 0 }); else bird("hornbill", cx - 18, OF - 6, { t, s: 1.02, f: -1, look: [sad ? 0.5 : 0.4, sad ? 1 : 0], shock: sad ? 0.8 : 0, open: sad ? 0.7 : 0, w: sad ? 0.5 + Math.sin(t * 20) * 0.25 : end && t < -1.4 ? 0.45 + Math.sin(t * 12 + 2) * 0.25 : 1.9 });
      rect(ox - 26, OF - 4, OW + 52, 20, CON, 5); rect(ox - 26, OF + 10, OW + 52, 8, CONS, 4); [0, 1, 2].forEach((q) => rect(ox + 20 + q * 88, 880, 54, 90, "#5B49C9", 5)); bill(cx, OF + 30, i ? L2 : L1, t); rect(cx - 70, OF + 4, 140, 26, "#FFFDF6", 13); rect(cx - 70, OF + 18, 140, 12, "#CFC9EE", 6);
      const k = end ? 0 : pr(t, at("vo01", 2), 0.3, E.back) * (1 - pr(t, PAY - 0.1, 0.2)); if (k > 0) { line([[ox + 8, OY + 22], [ox + OW - 8, OY + 22]], "#FFF", 5); [ox + 8, ox + OW - 8].forEach((q) => line([[q, OY + 12], [q, OY + 32]], "#FFF", 5)); tag("100 m\u00B2", cx, 850, 46, C.ink, "#FFF", { s: k * (1 + 0.15 * sz) }); } });
    at2(1000, 494, () => { rect(-40, -36, 80, 38, "#DDE4FF", 6); rect(-40, -6, 80, 8, "#A9B6E8", 3); circ(-14, -18, 13, "#8FA0D8"); [0, 1, 2].forEach((q) => at2(-14, -18, () => ell(0, -6, 3, 6, "#FFF"), { r: t * 9 + (q * TAU) / 3 })); });
    const p = sad ? pr(t, MORE + 0.12, 0.3, E.back) : 0; if (p > 0) at2(648, 800, () => tag("+30%", 0, 0, 58, C.coralS, "#FFF"), { s: p, r: -0.06 });
  }

  // ---------- 2. the law book ----------
  const DROP = at("vo02", 2), OPEN = at("vo02", 5) - 0.05, BKX = 690;
  const PILE = []; [[13, 0], [11, 1], [9, 2], [7, 3]].forEach(([n, r]) => { for (let i = 0; i < n; i++) PILE.push([BKX + (i - (n - 1) / 2) * 47, FL - 30 - r * 34]); });
  function points(t) {
    inRoom(TEAL); lamp(140, RT, 70, t); sofa(120, FL - 14, 1.1, "#FFB65C", "#E8871A", "#FFE08A"); const th = hit(t, DROP, 0.4), rain = t > OPEN; bird("hornbill", 300, FL - 14 - 40 * Math.sin(clamp((t - DROP) / 0.3) * Math.PI), { t, s: 1.5, look: t < DROP - 0.25 ? [0.3, -0.9] : [0.9, rain ? -0.5 : 0.2], shock: Math.max(th, rain ? 0.5 : 0), w: rain ? 0.45 + Math.sin(t * 15) * 0.25 : 1.9, open: rain ? 0.6 : 0, air: 0 });
    const q = pr(t, at("vo02", 0), 0.25, E.back) * (1 - pr(t, DROP - 0.15, 0.12)); if (q > 0) at2(470, 640, () => text("?", 0, 60, 170, C.yel, { sh: C.ink }), { s: q, r: 0.1 * Math.sin(t * 6) });
    const y = lerp(-420, FL - 14, pr(t, DROP - 0.28, 0.28, E.in)), o = pr(t, OPEN, 0.3, E.back), sq = 0.12 * th;
    at2(BKX, y, () => { ell(0, 2, 170, 13, "rgba(20,10,60,.28)"); if (o < 0.05) { rect(-108, -300, 216, 300, C.coralS, 14); rect(-98, -292, 206, 284, "#FFF6E3", 8); rect(-108, -306, 200, 300, C.coral, 14); rect(-108, -306, 26, 300, C.coralS, 10); rect(-62, -258, 132, 92, C.yel, 8); text("ACT", 4, -218, 34, C.ink); text("757", 4, -180, 42, C.ink); } else { [-1, 1].forEach((s) => { poly([[0, -2], [s * 178 * o, -44], [s * 178 * o, -258], [0, -214]], C.coral); poly([[0, -14], [s * 164 * o, -52], [s * 164 * o, -264], [0, -222]], s < 0 ? "#FFF6E3" : "#FFFDF6"); for (let i = 0; i < 5; i++) line([[s * 26 * o, -196 + i * 34 - 6], [s * 140 * o, -196 + i * 34 - 34]], "#D9CDBB", 7); }); glow(0, -230, 230, "#FFE08A", 0.7); } }, { sx: 1 + sq, sy: 1 - sq });
    PILE.forEach(([x, yy], i) => { const a = OPEN + 0.05 + (i * 7 % 40) * 0.028, u = clamp((t - a) / 0.62); if (u <= 0) return; coin(lerp(BKX, x, u), lerp(FL - 240, yy, u) - 330 * Math.sin(u * Math.PI) * (0.6 + 0.4 * rnd(i)), 24, { f: u < 1 ? Math.cos(u * 14 + i) : 1 }); });
  }

  // ---------- 3. the floor plan: 10 m by 10 m, one tile one point ----------
  const GX = 290, GT = 492, CE = 50, TILE = at("vo03", 3), FLIP = at("vo03", 6) - 0.06, dst = (i) => Math.hypot((i % 10) - 5, Math.floor(i / 10) - 5);
  function plan(t, coins = true) {
    g.fillStyle = "#24135A"; g.fillRect(-20, -20, W + 40, H + 40); halo(540, 740, [900, 700, 520, 380], ["#2B1870", "#331E86", "#3B259C", "#4630B4"]); rect(-20, 1010, W + 40, 1000, "#1D0F4C"); rect(-20, 1010, W + 40, 16, "#5A45CC");
    const m = pr(t, at("vo03", 0), 0.4, E.back), X = GX, Y = GT, w = 500; at2(X + w / 2, Y + w / 2, () => { g.translate(-X - w / 2, -Y - w / 2); rect(X - 18, Y - 14, w + 36, w + 30, CON, 6); rect(X, Y, w, w, "#E9B872"); for (let i = 0; i < 20; i += 2) rect(X, Y + i * 25, w, 25, "#E2AD64"); rect(X, Y, 200, 150, "#8CE4DA"); // bathroom
      rect(X + 24, Y + 24, 66, 100, "#FFF", 26); rect(X + 34, Y + 34, 46, 80, "#BDEEFF", 20); circ(X + 156, Y + 50, 24, "#FFF"); circ(X + 156, Y + 50, 14, "#BDEEFF"); rect(X + 280, Y + 24, 180, 150, "#FFF6E3", 10); rect(X + 280, Y + 74, 180, 104, C.coral, 10); rect(X + 294, Y + 32, 68, 34, "#FFF", 8); rect(X + 378, Y + 32, 68, 34, "#FFF", 8); circ(X + 360, Y + 370, 92, "#B79CFF"); circ(X + 360, Y + 370, 70, "#A488F5"); rect(X + 270, Y + 440, 180, 46, "#2FB5A6", 14); circ(X + 360, Y + 366, 34, "#A9572A"); circ(X + 360, Y + 362, 34, "#C4723A"); rect(X + 14, Y + 300, 44, 186, "#DDE4FF", 6); circ(X + 36, Y + 345, 13, C.ink); circ(X + 36, Y + 385, 13, C.ink); circ(X + 130, Y + 452, 26, "#2FA36F"); circ(X + 124, Y + 446, 16, "#5CD39A");
      [[X + 200, Y, 12, 96], [X, Y + 150, 212, 12], [X + 240, Y + 200, 260, 12], [X + 240, Y + 150, 12, 62]].forEach(([a, b, c, d]) => rect(a, b, c, d, CON));
      const gr = pr(t, TILE - 0.1, 0.4, E.lin); if (gr > 0) for (let i = 1; i < 10; i++) { const k = clamp(gr * 10 - i + 1) * w; line([[X + i * CE, Y], [X + i * CE, Y + k]], "rgba(27,17,71,.45)", 3); line([[X, Y + i * CE], [X + k, Y + i * CE]], "rgba(27,17,71,.45)", 3); }
      const dk = pr(t, FLIP, 0.6); if (dk > 0) { g.save(); g.globalAlpha *= 0.82 * dk; rect(X, Y, w, w, C.ink); g.restore(); }
    }, { s: m });
    const s1 = pr(t, TILE + 0.12, 0.3, E.back) * (1 - pr(t, FLIP - 0.02, 0.2)); if (s1 > 0) at2(X + 5.5 * CE, Y + 5.5 * CE, () => { rect(-78, -78, 156, 156, "rgba(27,17,71,.4)", 8); rect(-84, -84, 156, 156, C.yel, 8); rect(-74, -74, 136, 136, "#E9B872", 4); text("1 m\u00B2", -6, 14, 52, C.ink); }, { s: s1 });
    if (coins) for (let i = 0; i < 100; i++) { const u = pr(t, FLIP + dst(i) * 0.06, 0.28, E.back); if (u > 0) coin(X + ((i % 10) + 0.5) * CE, Y + (Math.floor(i / 10) + 0.5) * CE, 21 * u, { f: Math.cos((1 - clamp(u)) * 3) }); }
    const tp = pr(t, at("vo03", 1), 0.35, E.back) * (1 - pr(t, FLIP, 0.2)); if (tp > 0) { tag("10 m", X - 74, Y + 250, 34, C.ink, "#FFF", { s: tp }); tag("10 m", X + 250, Y + w + 44, 34, C.ink, "#FFF", { s: tp }); } const pt = pr(t, FLIP + 0.35, 0.3, E.back); if (pt > 0 && coins) tag("100 POINTS", X + 250, Y + w + 50, 42, C.yel, C.ink, { s: pt });
    const jo = t > FLIP; bird("hornbill", 118, 1010, { t, s: 1.12, look: [0.9, -0.3], w: jo ? 0.45 + Math.sin(t * 15) * 0.25 : 1.9, open: jo ? 0.5 : 0 }); bird("king", 950, 1010, { t, s: 1.25, f: -1, look: [0.9, -0.4], w: jo ? 1.8 : 0.4 }); if (!jo) line([[928, 912], [842, 800]], "#A9572A", 9);
  }

  // ---------- the scoreboard: the same 100 coins, small, through the next three scenes ----------
  const TIMES = at("vo04", 5), LESS = at("vo05", 3), HALF = at("vo06", 6), PLUS = HALF + 0.4, BC = 15.6, BX = 828, BY = 700;
  function board(t) {
    const k = pr(t, ...Z.cor, E.io), c = lerp(CE, BC, k), ox = lerp(GX, BX + 15, k), oy = lerp(GT, BY + 70, k); if (k > 0.3) { g.save(); g.globalAlpha *= clamp((k - 0.3) * 2); rect(BX, BY + 6, 186, 288, "rgba(27,17,71,.35)", 18); rect(BX, BY, 186, 288, C.ink, 18); rect(BX + 7, BY + 7, 172, 274, "#2E1F78", 13); g.restore(); }
    const cold = t < Z.stairs[0] + 0.3, st = t >= Z.stairs[0] + 0.2 && t < Z.park[0] + 0.2, back = 1 - pr(t, Z.stairs[0], 0.25); let n = 100;
    for (let i = 0; i < 100; i++) { const x = ox + ((i % 10) + 0.5) * c, y = oy + (Math.floor(i / 10) + 0.5) * c; let u = 0; if (st && i >= 85) { u = Math.max(0, t - LESS - (99 - i) * 0.03); if (u > 0) n--; } const re = i >= 85 && t >= Z.park[0] + 0.2 ? pr(t, Z.park[0] + 0.2, 0.3, E.back) : 1; g.save(); g.globalAlpha *= clamp(1 - u * 1.8); coin(x + 40 * u * (rnd(i) - 0.5), y + 900 * u * u, c * 0.42 * re); g.restore(); }
    if (cold && t > TIMES) for (let i = 0; i < 30; i++) { const u = pr(t, TIMES + i * 0.02, 0.22, E.back) * back; if (u > 0) { coin(ox + ((i % 10) + 0.5) * c, oy + (10 + Math.floor(i / 10) + 0.5) * c, c * 0.42 * u * (1 + 0.25 * hit(t, at("vo04", 8), 0.5)), icy); if (back > 0.5) n++; } }
    if (t > PLUS) for (let i = 0; i < 6; i++) { const u = pr(t, PLUS + 0.2 + i * 0.03, 0.2, E.back); if (u > 0) { coin(ox + (i + 0.5) * c, oy + 10.5 * c, c * 0.42 * u, { c: C.mint, d: C.mintS, l: "#FFF" }); n++; } }
    const col = n > 100 ? (cold ? ICE : C.mint) : n < 100 ? "#8CE07F" : C.yel; if (k > 0.6) text(String(n), BX + 93, BY + 57, 54, col, {});
  }

  // ---------- 4. the cold corridor ----------
  const COLD = at("vo04", 3) + 0.1;
  function corridor(t) {
    inRoom(["#A9DDF6", "#98D0EE"]); const c = pr(t, COLD, 0.9); [[70, "8A"], [392, "8B"]].forEach(([x, n], i) => { rect(x - 12, 604, 184, FL - 604, "#6FAFD6", 6); rect(x, 616, 160, FL - 616, i ? C.coral : "#6A5BD8", 4); rect(x + 14, 640, 132, 120, "rgba(255,255,255,.14)", 6); rect(x + 14, 790, 132, 190, "rgba(255,255,255,.14)", 6); circ(x + 136, 830, 9, C.yel); tag(n, x + 80, 700, 34, "#FFF6E3", C.ink); });
    [250, 660].forEach((x, i) => { rect(x - 92, RT, 184, 34, "#FFF", 8); rect(x - 78, RT + 22, 156, 12, "#B9C6EE", 4); for (let q = 0; q < 5; q++) { const u = mod(t * 1.3 + q / 5 + i * 0.3, 1), a = Math.sin(u * Math.PI) * 0.75; line([0, 1, 2, 3, 4, 5].map((j) => [x + (q - 2) * 34 + Math.sin(j * 0.9 + t * 5) * 9, RT + 44 + u * 210 + j * 12]), `rgba(255,255,255,${a.toFixed(3)})`, 6); } });
    for (let i = 0; i < 26; i++) { const x = 20 + i * 41, h = (16 + 40 * rnd(i * 3)) * c; if (Math.abs(x - 250) > 100 && Math.abs(x - 660) > 100) poly([[x - 9, RT], [x + 9, RT], [x, RT + h]], i % 3 ? "#E6F8FF" : "#C9EEFF"); }
    for (let i = 0; i < 9; i++) ell(40 + i * 125, FL + 4, 96, (12 + 22 * rnd(i)) * c, "#FFF"); rect(-20, FL - 4, W + 40, 10, c > 0.2 ? "#FFF" : "rgba(255,255,255,.2)");
    const sh = c > 0.1 ? Math.sin(t * 62) * 3.5 : 0; bird("hornbill", 262 + sh, FL - 6, { t, s: 1.45, look: [0.8, t > TIMES ? 0 : -0.7], w: 0.62 + Math.sin(t * 50) * 0.03, lid: 0.15, open: c > 0.1 ? 0.12 + 0.12 * Math.sin(t * 55) : 0, sq: 0.02 }); ell(286 + sh, FL - 256, 40, 12, "rgba(255,255,255," + 0.95 * c + ")", -0.15); const pf = mod(t, 1.1) / 1.1; if (c > 0.3) cloud(420 + 60 * pf, FL - 170 - 30 * pf, 0.22 + 0.3 * pf, `rgba(255,255,255,${(0.8 * (1 - pf)).toFixed(3)})`);
    // the goose waited a little too long
    bird("goose", 640, FL - 12, { t: 0.4, s: 1.12, look: [0.9, 0.1], shock: 0.6, blink: 0, w: 1.9 }); const ic = pr(t, COLD + 0.15, 0.3, E.back); if (ic > 0) at2(644, FL, () => { rect(-122, -262, 244, 264, "rgba(155,231,255,.42)", 16); rect(-122, -262, 244, 22, "rgba(255,255,255,.6)", 12); poly([[-96, -226], [-54, -226], [-102, -120]], "rgba(255,255,255,.6)"); poly([[-30, -226], [-14, -226], [-96, -60], [-104, -84]], "rgba(255,255,255,.45)"); g.lineWidth = 5; g.strokeStyle = "rgba(255,255,255,.8)"; box(-122, -262, 244, 264, 16); g.stroke(); }, { s: ic });
    for (let i = 0; i < 46; i++) { const y = RT + mod(rnd(i) * 530 + t * (90 + 80 * rnd(i * 3)), 530), x = mod(rnd(i * 7) * W + Math.sin(t * 2 + i) * 22 + t * 26, W); circ(x, y, (3 + 4 * rnd(i * 5)) * c, "#FFF"); }
  }

  // ---------- 5. no lift ----------
  const SW = 72, SHT = 45, topY = (i) => FL - (i + 1) * SHT;
  function stairs(t) {
    inRoom(AMB, ["#7A3412", "#702F0F"]); rect(330, 540, 150, 170, "#FFF6E3", 10); rect(342, 552, 126, 146, "#7FD0FF", 6); cloud(400, 650, 0.42, "#FFF"); line([[405, 552], [405, 698]], "#FFF6E3", 8);
    const up = pr(t, at("vo05", 4) - 0.2, 0.9), gy = 742 + Math.sin(t * 6) * 10; bird("goose", lerp(-150, 136, up), gy, { t, s: 1.05, look: [0.9, 0.2], legs: false, air: 0.1, w: 0.5 + Math.sin(t * 20) * 0.4, lid: 0.35, open: up > 0.7 ? 0.35 : 0 });
    clip(() => box(-20, RT, W + 40, 700), () => { for (let i = 0; i < 16; i++) { const x = 60 + i * SW; rect(x, topY(i), SW + 2, FL - topY(i) + 4, i % 2 ? "#F0D9B8" : CON); rect(x - 6, topY(i), SW + 10, 11, "#C99A62", 3); } line(Array.from({ length: 15 }, (_, i) => [96 + i * SW, topY(i) - 120]), "#A9572A", 10); for (let i = 0; i < 15; i += 2) line([[96 + i * SW, topY(i)], [96 + i * SW, topY(i) - 120]], "#A9572A", 6); });
    const p = clamp((t - Z.stairs[0]) * 1.35, 0, 4.7) + 1, i = Math.floor(p), f = clamp((p - i) * 1.7), x = 60 + (i + f + 0.5) * SW, y = lerp(topY(i), topY(i + 1), f) - 30 * Math.sin(f * Math.PI); bird("hornbill", x, y + 2, { t, s: 1.0, look: [0.7, -0.5], w: 1.2, lid: 0.45, open: 0.35 + 0.25 * Math.sin(t * 9), air: f > 0 && f < 1 ? 0.1 : 0 });
    at2(x - 20, y - 70, () => { line([[-16, 0], [0, -24], [16, 0]], "#7A3B12", 5); rect(-32, 0, 64, 62, C.mint, 8); rect(-32, 44, 64, 18, C.mintS, 8); circ(-10, -4, 13, C.coral); rect(6, -26, 13, 28, "#FFE08A", 5); }, { r: 0.12 * Math.sin(t * 9) }); [0, 1, 2].forEach((q) => { const u = mod(t * 1.5 + q / 3, 1); ell(x - 26 - 40 * u, y - 168 - 26 * Math.sin(u * 3) + 60 * u * u, 6 * (1 - u), 9 * (1 - u), "#7FD8FF", 0.6); });
  }

  // ---------- 6. the parking bay ----------
  function parking(t) {
    inRoom(["#5A4CC4", "#5145B4"], ["#1D0F4C", "#190C43"]); [[26, 1], [742, 1]].forEach(([x]) => { rect(x, RT, 62, FL - RT, "#8A7EE0"); rect(x + 44, RT, 18, FL - RT, "#766AD0"); clip(() => box(x, FL - 150, 62, 90), () => { rect(x, FL - 150, 62, 90, C.yel); for (let q = -1; q < 5; q++) poly([[x - 10, FL - 150 + q * 36], [x + 72, FL - 190 + q * 36], [x + 72, FL - 172 + q * 36], [x - 10, FL - 132 + q * 36]], C.ink); }); }); rect(-20, FL - 8, W + 40, 12, "#3B2F98"); poly([[120, FL], [150, FL - 34], [166, FL - 34], [140, FL]], "#FFF"); poly([[690, FL], [662, FL - 34], [676, FL - 34], [710, FL]], "#FFF"); tag("B1", 903, 580, 60, C.yel, C.ink);
    const roll = pr(t, Z.park[0] + 0.1, 0.65, E.back), cx = lerp(-400, 412, roll), bo = Math.sin(t * 30) * (roll < 1 ? 3 : 0.8); at2(cx, FL - 4 + bo, () => { ell(0, 4, 200, 13, "rgba(20,10,60,.4)"); [-122, 122].forEach((q) => rect(q - 26, -50, 52, 52, C.ink, 14)); g.beginPath(); g.moveTo(-124, -128); g.lineTo(-88, -228); g.quadraticCurveTo(0, -252, 88, -228); g.lineTo(124, -128); g.closePath(); fill(C.coral); g.beginPath(); g.moveTo(-104, -132); g.lineTo(-76, -212); g.quadraticCurveTo(0, -230, 76, -212); g.lineTo(104, -132); g.closePath(); fill("#BDEEFF"); clip(() => { g.beginPath(); g.moveTo(-104, -132); g.lineTo(-76, -212); g.quadraticCurveTo(0, -230, 76, -212); g.lineTo(104, -132); g.closePath(); }, () => bird("hornbill", -10, -48, { t, s: 0.92, legs: false, air: 0.1, look: [0.4, -0.8], open: t > HALF ? 0.5 : 0 })); rect(-168, -136, 336, 104, C.coral, 34); rect(-168, -60, 336, 30, C.coralS, 14); [-116, 116].forEach((q) => { circ(q, -94, 25, "#FFF6E3"); circ(q, -94, 16, C.yelL); }); rect(-54, -92, 108, 34, "#FFF6E3", 6); text("PARKING", 0, -68, 22, C.ink); });
    const pop = at("vo06", 3); for (let i = 0; i < 12; i++) { const u = pr(t, pop + i * 0.03, 0.25, E.back); if (u <= 0) continue; const x = 172 + (i % 6) * 96, y = 566 + Math.floor(i / 6) * 88, h = pr(t, HALF, 0.14), go = pr(t, PLUS - 0.05 + i * 0.012, 0.3, E.in); if (go >= 1) continue; const xx = lerp(x, BX + 60, go), yy = lerp(y, BY + 250, go), r = lerp(36, 8, go);
      clip(() => box(xx - r - 2, yy - r - 4, h > 0 ? r + 2 : 2 * r + 4, 2 * r + 12), () => coin(xx, yy, r * u, { c: C.mint, d: C.mintS, l: "#E9FFF7", n: "" })); if (h > 0) { const d = t - HALF; g.save(); g.globalAlpha *= clamp(1 - d * 2.2); at2(x + 60 * d, y + 900 * d * d, () => clip(() => box(0, -40, 42, 84), () => coin(0, 0, 36, { c: C.mint, d: C.mintS, l: "#E9FFF7", n: "" })), { r: d * 4 }); g.restore(); } }
  }

  // ---------- 7. the bill is a pie ----------
  const PIE = [130, 85, 106, 100, 100, 100, 106, 85], PSUM = PIE.reduce((a, b) => a + b, 0), BIG = at("vo07", 2);
  function pie(t) {
    g.fillStyle = "#C93A68"; g.fillRect(-20, -20, W + 40, H + 40); halo(540, 730, [980, 760, 560, 400], ["#D2436F", "#DC4F79", "#E65D85", "#F06E92"]); rect(-20, FL, W + 40, 1000, "#7A1F55"); rect(-20, FL, W + 40, 34, "#FFF6E3"); for (let i = 0; i < 12; i++) circ(i * 98, FL + 34, 49, "#FFF6E3"); rect(-20, FL, W + 40, 10, "#EFD9BD");
    const cx = 540, cy = 744, R = 218, k = pr(t, BIG - 0.05, 0.4, E.back), sp = pr(t, Z.cake[0] + 0.2, 0.5, E.back); circ(cx, cy + 12, 262, "rgba(80,10,50,.35)"); circ(cx, cy, 262, "#FFF"); circ(cx, cy, 240, "#EDE7FF"); let a = (-PIE[0] / PSUM / 2) * TAU; const cs = ["#6CC7F7", "#8CE07F", "#B79CFF", "#FFC93C", "#FF9FB0", "#FFB65C", "#8CE07F", "#B79CFF"], ds = ["#46A8E0", "#6CC45F", "#9B7DEC", "#F2A01E", "#F47690", "#F2932E", "#6CC45F", "#9B7DEC"];
    PIE.forEach((w, i) => { const b = a + (w / PSUM) * TAU, m = (a + b) / 2, mine = i === 0, hers = i === 4, o = mine ? 74 * k : hers ? 52 * k : 0, x = cx + Math.cos(m) * o, y = cy + Math.sin(m) * o, r = R * sp * (mine ? 1 + 0.06 * hit(t, BIG, 0.5) : 1); g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, a + 0.012, b - 0.012); g.closePath(); fill("#C98A3C"); g.beginPath(); g.moveTo(x, y); g.arc(x, y, r * 0.9, a + 0.02, b - 0.02); g.closePath(); fill(cs[i]); for (let q = 0; q < 4; q++) { const rr = r * (0.42 + 0.13 * q), an = a + (b - a) * (0.2 + 0.6 * rnd(i * 9 + q)); circ(x + Math.cos(an) * rr, y + Math.sin(an) * rr, 8, ds[i]); }
      if (mine || hers) text(mine ? "130" : "100", x + Math.cos(m) * r * 0.62, y + 18, 54, C.ink); a = b; });
    at2(cx, cy, () => { circ(0, 0, 62, C.ink); text("THE", 0, -6, 32, C.cream); text("BILL", 0, 30, 40, C.yel); }, { s: sp * (1 - 0.18 * k) });
    bird("goose", 120, FL, { t, s: 1.12, look: [0.8, 0], w: 0.42, open: k > 0.5 ? 0.4 + 0.3 * Math.sin(t * 14) : 0 }); bird("hornbill", 968, FL, { t, s: 1.25, f: -1, look: [0.9, 0.1], shock: 0.8 * k, w: 0.45 + Math.sin(t * 14) * 0.15 * k, open: 0.5 * k });
  }

  // ---------- 8. the sinking fund ----------
  const PLOP = at("vo08", 3) - 0.05, FUND = at("vo08", 6), LIFT = at("vo08", 11), PNT = at("vo08", 14), SEA = 690;
  const pig = (t, o) => { ell(0, 0, 132, 92, "#FF9FB8"); clip(() => { g.beginPath(); g.ellipse(0, 0, 132, 92, 0, 0, TAU); }, () => { ell(-30, 62, 150, 70, "#F47F9E"); ell(-40, -66, 70, 22, "#FFC2D1", -0.15); }); rect(-34, -104, 68, 20, "#D93A55", 8); rect(-22, -98, 44, 8, C.ink, 4); poly([[44, -74], [84, -112], [92, -56]], "#F47F9E"); ell(132, 6, 26, 32, "#F47F9E"); [124, 142].forEach((x) => ell(x, 6, 5, 9, "#B83B62")); circ(84, -18, 15, "#FFF"); circ(88, -18, 8, C.ink); circ(91, -21, 3, "#FFF"); line([[112, 38], [96, 48], [80, 44]], "#B83B62", 6);
    circ(-24, 8, 44, C.yelS); circ(-24, 8, 35, "#BDEEFF"); clip(() => { g.beginPath(); g.arc(-24, 8, 35, 0, TAU); }, () => bird("king", -34, 66, { t, s: 0.62, legs: false, air: 0.1, look: [0.6, -0.2], w: 0.5 + Math.sin(t * 12) * 0.2 })); [0, 1, 2, 3, 4, 5].forEach((i) => circ(-24 + Math.cos(i * 1.047) * 40, 8 + Math.sin(i * 1.047) * 40, 4, "#FFF6E3")); [-60, 40].forEach((x) => rect(x, 76, 34, 30, "#F47F9E", 8)); const r = Math.sin(t * 26); at2(-140, 4, () => { rect(-10, -6, 22, 12, "#8FA0D8", 4); ell(-12, 0, 7, 40 * Math.abs(r) + 6, C.yel); }); };
  const bubble = (x, y, r, fn) => at2(x, y, () => { circ(0, 0, 88, "rgba(190,240,255,.35)"); fn(); g.beginPath(); g.arc(0, 0, 88, 0, TAU); g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 6; g.stroke(); g.beginPath(); g.arc(0, 0, 70, 3.5, 4.4); g.stroke(); }, { s: r });
  function sea(t) {
    day(["#1660CC", "#93E2FF", 0.85], [900, 560]); cloud(130 + 6 * (t - 28), 560, 0.7, "rgba(255,255,255,.85)"); cloud(700 - 5 * (t - 28), 520, 0.5, "rgba(255,255,255,.7)");
    const wv = (dy, a, c, sp) => { g.beginPath(); g.moveTo(-20, H + 20); for (let x = -20; x <= W + 20; x += 20) g.lineTo(x, SEA + dy + Math.sin(x * 0.012 + t * sp) * a); g.lineTo(W + 20, H + 20); g.closePath(); fill(c); }; wv(-14, 9, "#5FD0FF", 1.6);
    // the raft with the bill, ten coins; the eleventh is for the fund
    const ry = SEA + 4 + Math.sin(t * 2) * 5, k = pr(t, PLOP, 0.5, E.in), sh = hit(t, PLOP + 0.5, 0.5); at2(300, ry, () => { bird("hornbill", -118, -14, { t, s: 0.98, look: [0.9, 0.2], w: t > PLOP - 0.2 ? 0.45 : 1.9, open: sh > 0.1 ? 0.5 : 0 }); for (let i = 0; i < 10; i++) coin(6 + (i % 5) * 46, -38 - Math.floor(i / 5) * 46, 22); rect(-218, -16, 470, 26, "#C4723A", 8); rect(-218, 4, 470, 12, "#8F4A20", 6); [-150, -30, 90, 200].forEach((x) => rect(x, -16, 8, 32, "#A9572A")); }, { r: Math.sin(t * 1.7) * 0.02 });
    wv(6, 10, "#1E8FDB", 2.1); g.save(); g.globalAlpha *= 0.9; const gr = g.createLinearGradient(0, SEA, 0, 1100); gr.addColorStop(0, "rgba(30,143,219,0)"); gr.addColorStop(1, "#0F4FA3"); g.fillStyle = gr; g.fillRect(-20, SEA + 24, W + 40, 420); g.restore(); [180, 430, 640, 980].forEach((x, i) => poly([[x, SEA + 26], [x + 60, SEA + 26], [x - 60 + 20 * Math.sin(t + i), 1010], [x - 170 + 20 * Math.sin(t + i), 1010]], "rgba(255,255,255,.06)"));
    rect(-20, 1010, W + 40, 1000, "#D9A860"); g.beginPath(); g.moveTo(-20, 1020); g.quadraticCurveTo(240, 960, 520, 1012); g.quadraticCurveTo(800, 1040, W + 20, 980); g.lineTo(W + 20, 1200); g.lineTo(-20, 1200); fill("#F0CB88"); rect(-20, 1190, W + 40, 900, "#B98443"); rect(-20, 1420, W + 40, 700, "#9A6A33"); for (let i = 0; i < 26; i++) ell(rnd(i + 5) * W, 1210 + rnd(i * 3) * 560, 8 + rnd(i) * 14, 6 + rnd(i * 2) * 7, "rgba(255,235,190,.16)", rnd(i) * 3); [[90, 1.1], [965, 1.3], [1030, 0.8]].forEach(([x, s], j) => at2(x, 1000, () => [-22, 0, 22].forEach((q, i) => { const P = []; for (let y = 0; y < 8; y++) P.push([q + Math.sin(y * 0.7 + t * 2 + i + j) * 8, -y * 17]); line(P, i % 2 ? "#2FA36F" : "#3DBE84", 12); }), { s }));
    const px = 772, py = lerp(800, 902, pr(t, PLOP + 0.5, 1.6, E.io)) + Math.sin(t * 2.4) * 6, cx = lerp(560, px, pr(t, PLOP, 0.5, E.lin)); if (t > PLOP - 0.35 && k < 1) coin(cx, k <= 0 ? SEA - 44 - 60 * Math.sin(clamp((t - PLOP + 0.35) / 0.35) * 1.4) : lerp(SEA - 103, py - 100, k), 30, { f: Math.cos(t * 12), c: C.mint, d: C.mintS, l: "#E9FFF7" });
    at2(px, py, () => pig(t), { sx: 1.04 * (1 + 0.1 * sh), sy: 1.04 * (1 - 0.1 * sh), r: 0.05 * Math.sin(t * 1.8) }); for (let i = 0; i < 14; i++) { const u = mod(t * 0.55 + rnd(i), 1); circ(px - 150 - 30 * rnd(i * 3) + Math.sin(t * 3 + i) * 8, py - 260 * u * rnd(i * 5) - 20, 4 + 8 * rnd(i * 7), "rgba(255,255,255,.4)"); }
    const b1 = pr(t, LIFT - 0.05, 0.4, E.back), b2 = pr(t, PNT - 0.05, 0.4, E.back); if (b1 > 0) bubble(lerp(px - 60, 250, clamp(b1)), 856 + Math.sin(t * 2.6) * 8, b1, () => { rect(-44, -58, 88, 116, C.yel, 8); rect(-36, -48, 72, 98, "#FFF6DC", 4); line([[0, -48], [0, 50]], C.yelS, 5); poly([[-24, -6], [-8, -6], [-16, -22]], C.ink); poly([[8, 4], [24, 4], [16, 20]], C.ink); });
    if (b2 > 0) bubble(lerp(px - 60, 478, clamp(b2)), 880 + Math.sin(t * 2.3 + 2) * 8, b2, () => { g.beginPath(); g.arc(0, -18, 42, Math.PI, 0); g.strokeStyle = "#DDE4FF"; g.lineWidth = 6; g.stroke(); poly([[-44, -20], [44, -20], [36, 52], [-36, 52]], "#DDE4FF"); poly([[8, -20], [44, -20], [36, 52], [8, 52]], "#B9C6EE"); ell(0, -20, 44, 12, "#FF6FB1"); rect(-30, -20, 14, 34, "#FF6FB1", 7); rect(-6, -20, 14, 48, "#FF6FB1", 7); rect(18, -20, 12, 24, "#FF6FB1", 6); });
  }

  // ---------- 9. ask ----------
  const ASKQ = at("vo09", 5);
  function ask(t) {
    inRoom(TEAL); lamp(140, RT, 60, t); lamp(940, RT, 60, t + 1); at2(566, FL - 14, () => { rect(-140, -96, 280, 96, "#8F4A20", 8); rect(-152, -108, 304, 22, "#C4723A", 8); rect(-62, -330, 124, 222, "#FFB0BE", 5); for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) rect(-50 + c * 36, -316 + r * 40, 26, 26, (r + c) % 3 ? "#FFE9B8" : "#6CC7F7", 3); rect(-70, -338, 140, 12, CON, 4); tree(-96, -106, 0.7); tree(94, -106, 0.8); });
    const q = pr(t, ASKQ - 0.05, 0.3, E.back), n = t > ASKQ; bird("hornbill", 216, FL - 14, { t, s: 1.45, look: [0.9, 0], w: n ? 0.45 + Math.sin(t * 9) * 0.12 : 0.6, open: n ? 0.3 + 0.35 * Math.sin(t * 17) : 0 }); bird("goose", 884, FL - 14, { t, s: 1.4, f: -1, look: [0.9, n ? 0 : 0.2], shock: 0.8 * q, w: n ? 1.9 : 0.5 + Math.sin(t * 10) * 0.25, open: n ? 0 : 0.3 + 0.3 * Math.sin(t * 13) });
    if (q > 0) at2(330, 710, () => { rect(-28, -196, 286, 160, "rgba(27,17,71,.3)", 34); rect(-32, -204, 286, 160, C.cream, 34); poly([[-26, -78], [36, -50], [-26, 14]], C.cream); coin(40, -124, 48); text("\u00D7 ?", 162, -94, 88, C.ink); }, { s: q });
  }

  // ---------- fixed on screen: titles, small print, the ask ----------
  function button(t) {
    const f = at("vo10", 0), n = at("vo10", 1), m = at("vo10", 2), tap = fin("vo10") + 0.04, gone = 1 - pr(t, F - 0.5, 0.2, E.in), k = pr(t, f - 0.05, 0.4, E.back) * gone, p1 = hit(t, tap, 0.35); if (k <= 0) return;
    at2(540, 336, () => { rect(-352, -62, 704, 142, "#8E2340", 44); at2(0, 12 * p1, () => { rect(-352, -74, 704, 138, C.coral, 44); rect(-328, -65, 656, 18, "rgba(255,255,255,.22)", 9); text("Follow senanghomes", 0, 20, 66, "#FFF", { sh: C.coralS }); }); }, { s: k * (1 + 0.04 * hit(t, n, 0.4)) });
    const q = pr(t, m - 0.05, 0.35, E.back) * gone; if (q > 0) at2(540, 440, () => text("for more information like this", 0, 14, 48, C.cream, { sh: C.ink }), { s: q });
  }
  function heads(t) {
    const one = (a, b, s, size, c, sub, sc, { p = 0, ss = 50, sa = a } = {}) => { if (t < a - 0.05 || t >= b) return; const k = a <= 0 ? 1 : pr(t, a - 0.05, 0.3, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in), u = a <= 0 ? 1 : pr(t, sa - 0.05, 0.3, E.back); at2(540, ss > 70 ? 326 : 346, () => text(s, 0, 28, size, c, { sh: C.ink }), { s: k * o * (1 + 0.16 * p) }); if (sub && u > 0) at2(540, ss > 70 ? 428 : 430, () => text(sub, 0, 14, ss, sc, { sh: C.ink }), { s: u * o }); };
    const w = (v, i) => at(v, i) - 0.02, A = C.cream, Y = C.yel;
    if (t > F - 0.36) return one(F - 0.31, 99, "SAME SIZE HOME,", 106, A, "BIGGER BILL?", Y, { ss: 110 });
    one(0, w("vo01", 6), "SAME SIZE HOME,", 106, A, "BIGGER BILL?", Y, { ss: 110 }); one(w("vo01", 6) + 0.03, Z.pts[0] + 0.12, "ONE PAYS", 110, A, "30% MORE", C.yel, { ss: 106, sa: w("vo01", 8) });
    one(w("vo02", 0), w("vo02", 1) - 0.02, "WHY?", 140, A); one(w("vo02", 1), w("vo02", 7), "BY LAW, EVERY HOME", 82, A, "GETS POINTS", Y, { ss: 108, sa: w("vo02", 5) }); one(w("vo02", 7) + 0.02, Z.plan[0] + 0.12, "THEY'RE CALLED", 90, A, "SHARE UNITS", Y, { ss: 112, sa: w("vo02", 9) });
    one(w("vo03", 0), w("vo03", 3), "SIZE COMES FIRST", 98, A); one(w("vo03", 3) + 0.02, Z.cor[0] + 0.12, "1 SQUARE METRE", 98, A, "= 1 POINT", Y, { ss: 108, sa: w("vo03", 6) });
    one(w("vo04", 0) + 0.12, w("vo04", 6), "AIR-CON CORRIDOR?", 92, A, "\u00D7 1.3", ICE, { ss: 106, sa: w("vo04", 4) }); one(w("vo04", 6) + 0.02, Z.stairs[0] + 0.12, "THERE'S YOUR", 94, A, "30% MORE", ICE, { ss: 112, sa: w("vo04", 8) });
    one(w("vo05", 0), w("vo05", 4) - 0.05, "NO LIFT?", 116, A, "\u00D7 0.85", "#A8F08F", { ss: 106, sa: w("vo05", 2) }); one(w("vo05", 4), Z.park[0] + 0.12, "CHEAPER,", 104, "#A8F08F", "IF YOU LIKE STAIRS", A, { ss: 82, sa: w("vo05", 5) });
    one(w("vo06", 0), Z.cake[0] + 0.12, "PARKING BAY?", 106, A, "HALF POINTS", C.mint, { ss: 108, sa: w("vo06", 6) });
    one(w("vo07", 0), Z.sea[0] + 0.12, "MORE POINTS?", 106, A, "BIGGER SLICE", Y, { ss: 108, sa: w("vo07", 2) });
    one(w("vo08", 0), w("vo08", 8) - 0.02, "+ AT LEAST 10%", 100, C.mint, "FOR THE SINKING FUND", A, { ss: 76, sa: w("vo08", 4) }); one(w("vo08", 8), Z.ask[0] + 0.12, "IT PAYS FOR", 96, A, t < w("vo08", 13) ? "NEW LIFTS" : "NEW PAINT", t < w("vo08", 13) ? Y : "#FFB8DA", { ss: 112, sa: t < w("vo08", 13) ? w("vo08", 11) : w("vo08", 14) });
    one(w("vo09", 0), w("vo09", 5) - 0.03, "BEFORE YOU BUY,", 98, A, "ASK:", Y, { ss: 104, sa: w("vo09", 4) }); one(w("vo09", 5), Z.home[0] + 0.12, "HOW MANY", 106, A, "SHARE UNITS?", Y, { ss: 110, sa: w("vo09", 7) });
  }
  const NOTES = [
    [0.25, Z.pts[0], ["Example: two towers in one project, both with lifts,", "before parking bays are counted. Bills drawn to scale."], 540, 26],
    [Z.pts[0] + 0.55, Z.plan[0], ["Strata Management Act 2013, First Schedule.", "Your monthly charges are split by share units."]],
    [Z.plan[0] + 0.4, Z.cor[0], ["For a flat in a building with lifts and no cooled corridors.", "100 m\u00B2 is about 1,076 sq ft."]],
    [Z.cor[0] + 0.5, Z.stairs[0], ["1.3 applies when corridors, lobbies and foyers are cooled,", "and your home has the use of a lift."]],
    [Z.stairs[0] + 0.45, Z.park[0], ["For a flat with no use of a shared lift", "and no cooled corridors."]],
    [Z.park[0] + 0.4, Z.cake[0], ["A bay that belongs to your flat, inside the building.", "Outside the building: a quarter. Example: 12 m\u00B2."]],
    [Z.cake[0] + 0.4, Z.sea[0], ["Slices drawn to scale.", "The management sets the size of the pie."]],
    [Z.sea[0] + 0.5, Z.ask[0], ["Act 757: not less than ten per cent of the charges.", "It is kept in its own account, for big jobs only."]],
    [Z.ask[0] + 0.4, Z.home[0], ["Older buildings may have share units", "that were worked out another way."]],
  ];
  function note(t) { NOTES.forEach(([a, b, ls, x = 540, dy = 0]) => { if (t < a || t > b + 0.1) return; g.save(); g.globalAlpha *= pr(t, a, 0.25) * (1 - pr(t, b, 0.1)); ls.forEach((s, i) => text(s, x, 1230 + dy + i * 34, 27, C.cream, { sh: "rgba(10,2,40,.75)", d: 2 })); g.restore(); }); }

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  const WIN = { x: OX[1], y: OF - (FL - 14) * (OW / W), w: OW }; // his window, seen from outside
  const SEQ = [["pts", null, points], ["plan", [1, 0], (t) => plan(t, t < Z.cor[0])], ["cor", [1, 0], corridor], ["stairs", [0, 1], stairs], ["park", [0, 1], parking], ["cake", [1, 0], pie], ["sea", [0, 1], sea], ["ask", [1, 0], ask]];
  function world(t) {
    if (t < Z.pts[0]) return home(t);
    if (inside(t, Z.pts)) { const k = pr(t, ...Z.pts, E.io); return nest(() => home(t), () => points(t), WIN, k, pr(k, 0.05, 0.4), 6); }
    if (t >= Z.home[0]) { if (inside(t, Z.home)) { const k = 1 - pr(t, ...Z.home, E.io); return nest(() => home(t - F, true), () => ask(t), WIN, k, pr(k, 0.05, 0.4), 6); } return home(t - F, true); } // time below zero runs into the first frame
    let i = SEQ.length - 1; while (t < Z[SEQ[i][0]][0]) i--;
    const [n, d, fn] = SEQ[i], go = d && inside(t, Z[n]), k = go ? pr(t, ...Z[n], E.io) : 1; if (go) push(() => SEQ[i - 1][2](t), () => fn(t), k, ...d); else fn(t);
    if (t >= Z.cor[0] && t < Z.cake[0] + Z.cake[1]) { g.save(); if (n === "cake") g.translate(-W * k, 0); board(t); g.restore(); }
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
