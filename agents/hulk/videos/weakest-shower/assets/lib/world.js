// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers, birds and crown come from who-builds-best and the-other-14.
// A shower with a view, one drip -> into the drop: a tonne of water -> it falls into the basement tank -> pumped up 30 floors -> it drops, and pushes harder with every 10 m -> the ground floor gets 9 bar -> up to the top, 0.3 bar -> the booster pump -> viewing day -> the first shower, loops.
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

  function face(o) { // r = 100 units, looks at the crown by itself
    const b = { look: [0, 0], shock: 0, lid: 0, blink: 0, ...o }, op = o.open || 0, m = o.mood || 0;
    [-1, 1].forEach((s) => eye(s * 27 + (o.gap || 0) * s, -14, 17, b, o.skin)); if (o.gap) return;
    [-1, 1].forEach((s) => ell(s * 50, 12, 12, 8, "rgba(255,90,110,.35)")); g.strokeStyle = C.ink; g.lineCap = "round"; g.lineWidth = 5.5;
    if (op > 0.05) { ell(0, 24, 11, 11 * (0.45 + op * 0.75), C.ink); ell(0, 24 + 6 * op, 7, 5 * op, C.coral); } else { g.beginPath(); g.moveTo(-15, 20 - m * 4); g.quadraticCurveTo(0, 20 + m * 13, 15, 20 - m * 4); g.stroke(); }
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
  const hat = (x, y, s, f, t, air = 0) => at2(x, y - air, () => at2(2, -168, () => { rect(-50, -8, 96, 13, C.yelS, 6); g.beginPath(); g.arc(-4, -4, 38, Math.PI, 0); g.closePath(); fill(C.yel); g.beginPath(); g.arc(-4, -4, 38, -Math.PI / 2.6, 0); g.lineTo(8, -4); g.closePath(); fill(C.yelS); rect(-11, -46, 14, 40, C.yelL, 6); }, { r: -0.2 }), { sx: s * f * (1 + Math.sin(t * 2.6 + 6.5) * 0.012 * 0.7), sy: s * (1 - Math.sin(t * 2.6 + 6.5) * 0.012) });
  const tick = (x, y, r, k) => at2(x, y, () => { circ(0, 4, r, "rgba(27,17,71,.35)"); circ(0, 0, r, "#FFF"); circ(0, 0, r * 0.86, C.mintS); line([[-r * 0.38, r * 0.02], [-r * 0.08, r * 0.32], [r * 0.42, -r * 0.3]], "#FFF", r * 0.2); }, { s: k });
  // ---------- the cut list ----------
  const F = Q.film;
  const Z = { in: [at("vo02", 0) - 0.42, 0.55], down: [at("vo03", 0) - 0.32, 0.42], ride: [at("vo03", 3), at("vo03", 11) - at("vo03", 3) + 0.05], wide: [at("vo03", 11) + 0.15, 0.7], low: [at("vo06", 0) - 0.4, 0.6], lift: [at("vo07", 0) - 0.36, 0.7], view: [at("vo09", 0) - 0.38, 0.42], home: [at("vo10", 0) - 0.4, 0.42] };

  // ---------- facts, drawn to scale (sources in SCRIPT.md) ----------
  const FLOORS = 30, FM = 3, BAR = 9.81 / 100, TALL = FLOORS * FM; // example tower; a metre of water pushes with 0.0981 bar
  const LOW = TALL * BAR, TOP = 3 * BAR; // 8.8 bar at the bottom, 0.3 bar at a shower 3 m under the water level
  const WA = ["#3EC6FF", "#A5ECFF", "#1597E0"], FL = 1006, SHX = 870;

  // ---------- water ----------
  const drop = (x, y, r, o = {}) => at2(x, y, () => { g.beginPath(); g.moveTo(0, -r * 1.8); g.bezierCurveTo(r * 0.25, -r * 1.1, r, -r * 0.6, r, 0); g.arc(0, 0, r, 0, Math.PI); g.bezierCurveTo(-r, -r * 0.6, -r * 0.25, -r * 1.1, 0, -r * 1.8); fill(WA[0]); ell(-r * 0.4, 0, r * 0.18, r * 0.36, WA[1], 0.35); }, o);
  const ring = (x, y, q, r, c = "#FFF") => { if (q <= 0 || q >= 1) return; g.beginPath(); g.ellipse(x, y, r * (0.3 + q), r * 0.35 * (0.3 + q), 0, 0, TAU); g.lineWidth = 6 * (1 - q); g.strokeStyle = c; g.stroke(); };
  const PER = 1.2; // one drip; the film is 30 of them
  function drip(x, y, to, t, hold = 0) { // hangs, grows, lets go; hold = it hangs on
    const c = mod(t, PER), r = 13 * clamp(hold || c / 0.6); if (hold) return drop(x, y + r * 1.4, r * (1 + 0.7 * hold));
    if (c < 0.7) drop(x + Math.sin(t * 30) * clamp((c - 0.5) * 8) * 1.5, y + r * 1.4, r); else { const q = (c - 0.7) / 0.3; if (q < 1) drop(x, lerp(y + 18, to, q * q), 13); else { const k = (c - 1) / 0.2; ring(x, to, k, 40, WA[1]); [-1, 1].forEach((s) => circ(x + s * 40 * k, to - 34 * Math.sin(k * Math.PI), 5, WA[0])); } }
  }
  function spray(x, y, to, f, t) { // f: 1 is a good shower, 3 a fire hose
    if (f < 0.03) return; const n = Math.round(6 + 26 * Math.min(f, 1.4)), sp = 70 + 46 * Math.min(f, 3), v = 1.5 + f * 0.7;
    if (f > 1.4) { g.save(); g.globalAlpha *= clamp((f - 1.4) / 1) * 0.55; poly([[x - 34, y], [x + 34, y], [x + sp * 0.72, to], [x - sp * 0.72, to]], WA[1]); g.restore(); }
    for (let i = 0; i < n; i++) { const p = i / (n - 1) - 0.5, k = mod(t * v + rnd(i + 2), 1), k2 = Math.min(k + 0.1 + 0.05 * f, 1), X = (q) => x + p * lerp(58, sp * 1.5, q); g.globalAlpha = clamp(f * 2.2); line([[X(k), lerp(y, to, k)], [X(k2), lerp(y, to, k2)]], WA[i % 3 ? 0 : 1], 5 + 2.4 * Math.min(f, 3)); }
    g.globalAlpha = 1; for (let i = 0; i < 5 + f * 5; i++) { const k = mod(t * 2.4 + rnd(i * 5), 1), p = rnd(i * 3) * 2 - 1; circ(x + p * sp * (0.6 + k * 0.6), to - Math.sin(k * Math.PI) * (16 + 30 * f) * (0.5 + rnd(i)), (4 + 2 * f) * (1 - k * 0.6), WA[i % 2]); }
  }
  const head = (x, y) => { rect(x - 13, y - 34, 26, 24, "#8FA0D8", 6); poly([[x - 46, y], [x + 46, y], [x + 24, y - 20], [x - 24, y - 20]], "#DDE4FF"); rect(x - 48, y - 3, 96, 9, "#8FA0D8", 4); };
  const pipe = (p, k = 1, w = 24) => { line(p, "#6F7FC2", w); line(p, "#B9C6F5", w - 8); if (k > 0) line(p, WA[0], (w - 12) * k); };
  function gauge(x, y, r, v, o = {}) { // 0 to 10 bar
    const a = (q) => (-220 + 26 * q) * DEG, V = clamp(v, 0, 10); at2(x, y, () => { circ(0, 7, r, "rgba(20,10,60,.3)"); circ(0, 0, r, C.navy); circ(0, 0, r * 0.88, C.cream); [[0, 1, C.coral], [1, 5, C.mintS], [5, 10, C.coral]].forEach(([p, q, c]) => { g.beginPath(); g.arc(0, 0, r * 0.7, a(p), a(q)); g.lineWidth = r * 0.16; g.lineCap = "butt"; g.strokeStyle = c; g.stroke(); });
      const e = a(V); line([[-Math.cos(e) * r * 0.16, -Math.sin(e) * r * 0.16], [Math.cos(e) * r * 0.62, Math.sin(e) * r * 0.62]], C.ink, r * 0.09); circ(0, 0, r * 0.12, C.ink); text("BAR", 0, r * 0.62, r * 0.3, C.ink); }, o);
  }

  // ---------- things that work ----------
  function pump(x, y, s, o = {}) { // x, y = between its feet. Our own pump: a round belly, a motor on its back
    const { t = 0, on = 0, look = [0, -0.6], c = [C.coral, C.coralS, C.coralL] } = o, j = on * Math.sin(t * 55) * 2.2, p = on * Math.max(0, Math.sin(t * 14)); ell(x, y + 2, 92 * s, 10 * s, "rgba(20,10,60,.3)");
    at2(x + j, y, () => { [-44, 44].forEach((q) => rect(q - 20, -22, 40, 22, C.navyS, 5)); rect(-118, -98, 70, 64, C.navyL, 12); [0, 1, 2, 3].forEach((i) => rect(-110 + i * 15, -104, 8, 76, C.navy, 3)); rect(-12, -168, 34, 40, "#8FA0D8", 5); rect(-20, -170, 50, 14, "#DDE4FF", 5);
      circ(4, -76, 66 + 5 * p, c[1]); clip(() => { g.beginPath(); g.arc(4, -76, 66 + 5 * p, 0, TAU); }, () => { circ(-4, -86, 62, c[0]); ell(-26, -116, 18, 9, c[2], -0.6); }); const b = { look, shock: 0.25 * on, lid: 0, blink: blink(t, 0.3) }; [-1, 1].forEach((q) => eye(4 + q * 22, -88, 15, b, c[1]));
      if (on > 0.3) { rect(-14, -58, 36, 13 + 5 * p, C.ink, 6); rect(-9, -56, 26, 6, "#FFF", 3); } else line([[-8, -52], [16, -52]], C.ink, 5.5); rect(-72, -52, 24, 30, "#DDE4FF", 4); }, { s });
  }
  const cap = (x, y, s, f, t) => at2(x, y, () => at2(2, -166, () => { g.beginPath(); g.moveTo(-46, 4); g.bezierCurveTo(-62, -62, 46, -74, 44, 2); g.closePath(); fill("#FF8FB8"); clip(() => { g.beginPath(); g.moveTo(-46, 4); g.bezierCurveTo(-62, -62, 46, -74, 44, 2); g.closePath(); }, () => { [[-30, -14], [-10, -34], [14, -22], [32, -6], [-8, -6], [16, -44]].forEach(([a, b]) => circ(a, b, 6, "#FFF")); }); for (let i = 0; i < 8; i++) circ(-45 + i * 12.7, 5, 7.5, i % 2 ? "#FF6FA3" : "#FF8FB8"); }, { r: -0.2 }), { sx: s * f, sy: s });
  function duck(x, y, s, r = 0) { at2(x, y, () => { ell(0, -14, 26, 16, C.yelS); ell(2, -17, 24, 14, C.yel); circ(16, -36, 14, C.yel); poly([[27, -40], [42, -34], [27, -30]], C.coral); circ(20, -39, 3, C.ink); }, { s, r }); }

  // ---------- the city outside ----------
  const DUSK = ["#4B2FB8", "#FF9E86", "#6A3FC4", "#472A9E", "#FFD98A"], NOON = ["#1E7FE0", "#A6ECFF", "#5FA8F0", "#3F86DC", "#FFF6DC"];
  const CITY = [[40, 70, 190], [118, 60, 270], [186, 84, 150], [262, 56, 330], [330, 76, 220], [410, 66, 290], [486, 90, 170], [566, 58, 240], [640, 80, 140], [730, 70, 200], [820, 90, 160], [920, 70, 220], [1020, 90, 170]];
  function sky(t, P) {
    const q = g.createLinearGradient(0, 200, 0, 1000); q.addColorStop(0, P[0]); q.addColorStop(1, P[1]); g.fillStyle = q; g.fillRect(-20, -20, W + 40, H + 40); g.save(); g.globalAlpha *= 0.16; halo(330, 800, [900, 640, 420], ["#FFF", "#FFF", "#FFF"]); g.restore(); glow(330, 800, 300, P[4], 0.75); circ(330, 800, 78, P[4]);
    [[150, 640, 0.6, 7], [560, 590, 0.42, -5], [150, 225, 0.6, 0.6]].forEach(([x, y, s, v]) => cloud(x + v * t, y, s, "rgba(255,255,255,.75)")); poly([[-20, 1010], [-20, 880], [140, 800], [300, 890], [470, 820], [700, 900], [700, 1010]], mix(P[2], P[1], 0.45));
    CITY.forEach(([x, w, h], i) => { rect(x - w / 2, FL - h, w, h + 10, i % 2 ? P[2] : P[3], 6); for (let r = 0; r < (h - 40) / 30; r++) for (let c = 0; c < 3; c++) rect(x - w * 0.34 + c * w * 0.25, FL - h + 20 + r * 30, w * 0.15, 14, (r * 3 + c * 5 + i) % 4 ? "rgba(255,255,255,.16)" : "#FFE9A8", 2); });
    [0, 1, 2].forEach((i) => { const x = mod(90 + t * 34 + i * 40, 760) - 40, y = 650 + i * 18 + Math.sin(t * 2 + i) * 5, w = 9 + 3 * Math.sin(t * 12 + i); line([[x - 13, y - w * 0.6], [x, y], [x + 13, y - w * 0.6]], C.ink, 4); });
  }
  // the flat one floor down
  function below(t, y, m, d, f, who = "goose") {
    rect(-20, FL, W + 40, 1000, d); rect(-20, FL, W + 40, 30, "#FFF6E3"); rect(-20, FL + 26, W + 40, 10, "rgba(0,0,0,.18)"); rect(-20, y - 18, W + 40, 18, "rgba(255,255,255,.22)"); rect(-20, y, W + 40, 620, m);
    for (let r = 0; r < 6; r++) for (let c = 0; c < 12; c++) if ((r + c) % 2) rect(c * 92 - 10, y + r * 84, 90, 82, "rgba(255,255,255,.05)", 4); rect(-20, y + 500, W + 40, 120, d); rect(-20, y + 500, W + 40, 14, "rgba(255,255,255,.3)");
    rect(110, y + 90, 230, 200, C.cream, 12); clip(() => box(124, y + 104, 202, 172, 6), () => { rect(124, y + 104, 202, 172, "#6A3FC4"); circ(260, y + 170, 24, "#FFD98A"); [[124, 70], [180, 110], [250, 60]].forEach(([a, h]) => rect(a, y + 276 - h, 50, h, "#472A9E", 3)); });
    pipe([[720, y - 4], [720, y + 70]], 1, 22); head(720, y + 104); if (f < 0.1) drip(720, y + 108, y + 268, t + 0.5); else spray(720, y + 108, y + 500, f, t); duck(420, y + 502, 1.3, Math.sin(t * 2) * 0.05);
    bird(who, 700, y + 504, { t, s: 1.15, look: f < 0.5 ? [0.4, -0.9] : [0.4, 0], lid: f < 0.5 ? 0.35 : 0.1, w: f < 0.5 ? 1.9 : 0.2 + Math.sin(t * 12) * 0.5, open: f > 0.5 ? 0.6 : 0 }); if (f >= 0.1) spray(720, y + 108, y + 300, f * 0.5, t + 0.3);
  }
  // a bathroom with a view. ceil = its ceiling, win = [left, right] of the window
  function bath(t, P, o) {
    const { ceil = 500, win = [50, 640], wall = ["#2BB6A8", "#1F9A92"], from = SHX } = o; sky(t, P);
    rect(-20, ceil, win[0] + 20, FL - ceil, wall[0]); rect(win[1], ceil, W - win[1] + 20, FL - ceil, wall[0]); rect(win[0] - 2, ceil, win[1] - win[0] + 4, 34, wall[0]); rect(win[0] - 2, FL - 26, win[1] - win[0] + 4, 30, wall[0]);
    clip(() => box(win[1] + 40, ceil, W - win[1], FL - ceil), () => { for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) rect(win[1] + 44 + c * 62, FL - 60 - r * 62, 58, 58, (r + c) % 2 ? wall[1] : mix(wall[0], "#FFFFFF", 0.14), 5); });
    g.lineWidth = 12; g.strokeStyle = C.cream; box(win[0], ceil + 34, win[1] - win[0], FL - 60 - ceil, 8); g.stroke(); line([[(win[0] + win[1]) / 2, ceil + 38], [(win[0] + win[1]) / 2, FL - 28]], C.cream, 7);
    rect(-20, ceil - 24, W + 40, 26, "#FFF6E3"); rect(-20, ceil, W + 40, 8, "rgba(0,0,0,.18)"); pipe([[from, ceil - 2], [from, ceil + 40]]); head(SHX, ceil + 84); rect(win[1] + 24, ceil + 60, 8, FL - ceil - 60, "rgba(255,255,255,.55)", 4);
  }

  // ---------- 1. the best view, the weakest shower ----------
  const LAST = 2 * PER, SPUT = -1.05; // the last drip hangs on from here; at the end the water gives up
  function top(t, end) {
    const cy = 500, y = cy + 90, f = end ? (1 - pr(t, SPUT, 0.35, E.lin)) * (t > SPUT ? 0.5 + 0.5 * Math.abs(Math.sin(t * 25)) : 1) : 0, up = t > at("vo01", 9) - 0.1 && !end, hold = !end && t > LAST ? clamp((t - LAST) / 0.6) : 0;
    bath(t, DUSK, {}); const hx = 878, s = 1.12, sing = end && f > 0.5; if (f < 0.1 && !hold) drip(SHX, y, 770, t); if (hold) drip(SHX, y, 0, t, hold);
    const w = end ? (sing ? 0.45 + Math.sin(t * 11) * 0.25 : 1.7) : t > at("vo01", 1) && t < at("vo01", 6) ? 0.3 + Math.sin(t * 9) * 0.15 : 1.7, look = end ? (sing ? [0.5, -0.1] : t < -0.35 ? [0.3, -1] : [0.9, 0.1]) : up ? [0.2, -1] : [0.9, 0.1];
    if (f > 0) spray(SHX, y, FL, f, t); bird("hornbill", hx, FL + 2, { t, s, f: -1, look, w, open: sing ? 0.45 + 0.45 * Math.sin(t * 13) : up ? 0.25 : 0, lid: up && t > at("vo01", 10) ? 0.4 : 0, sq: 0.05 * hit(mod(t, PER), 1, 0.2) * (f < 0.1 && !hold ? 1 : 0) }); cap(hx, FL + 2, s, -1, t); if (f > 0) spray(SHX, y, 800, f * 0.6, t + 0.4);
    duck(716, FL, 1.0); below(t, 1340, "#1E7F86", "#12565F", end ? f : 0.05);
  }

  // ---------- 2. a tonne ----------
  const LAND = at("vo02", 3) + 0.03, CRACK = at("vo02", 6), GONE = at("vo02", 9) - 0.02;
  function tonne(t) {
    g.fillStyle = "#0A4FA8"; g.fillRect(-20, -20, W + 40, H + 40); halo(540, 800, [1150, 900, 660, 430], ["#0D5CBC", "#126BD0", "#1A7BE0", "#2A8DEE"]); for (let i = 0; i < 26; i++) { const y = mod(rnd(i) * 2000 - t * (60 + 90 * rnd(i + 5)), 2000) - 40; g.beginPath(); g.arc(rnd(i * 3 + 1) * W, y, 6 + rnd(i * 7) * 16, 0, TAU); g.lineWidth = 4; g.strokeStyle = "rgba(190,240,255,.35)"; g.stroke(); }
    const fall = t > GONE ? 2600 * (t - GONE) ** 2 : 0, wob = t > CRACK && t < GONE ? Math.sin(t * 60) * 5 : 0, r = lerp(-0.17, 0.17, pr(t, LAND, 0.12)) + 0.05 * hit(t, LAND + 0.1, 0.5) * Math.sin(t * 30), FY = 1000;
    rect(-20, FY, 340 - (fall ? 30 : 0), 60, "#073A80", 8); rect(760 + (fall ? 30 : 0), FY, 400, 60, "#073A80", 8); if (!fall) { rect(-20, FY, W + 40, 60, "#073A80"); rect(-20, FY, W + 40, 12, "#3E93F0"); if (t > CRACK) { const k = pr(t, CRACK, 0.5); line([[540, FY], [540 - 60 * k, FY + 24], [540 + 30 * k, FY + 40], [540 - 20 * k, FY + 60]], "#041F4A", 9 * k); line([[540, FY + 4], [540 + 150 * k, FY + 20]], "#041F4A", 6 * k); line([[500, FY + 4], [500 - 170 * k, FY + 26]], "#041F4A", 6 * k); } } else [[380, -0.6, 90], [560, 0.7, 120], [700, -0.4, 80]].forEach(([x, q, w]) => at2(x, FY + 30 + fall * 0.9, () => rect(-w, -28, w * 2, 56, "#073A80", 8), { r: q * (t - GONE) * 4 }));
    at2(wob, fall, () => { poly([[480, FY], [600, FY], [540, 880]], C.navyS); poly([[540, FY], [600, FY], [540, 880]], C.ink); at2(540, 880, () => { rect(-420, -26, 840, 26, C.yelS, 10); rect(-420, -26, 840, 12, C.yelL, 6); }, { r });
      const u = t - LAND, k = u < 0 ? -(1 - clamp((t - LAND + 0.45) / 0.45) ** 2) * 1100 : 0, cy = 880 + Math.sin(r) * 290 - 26; at2(830, cy + k, () => { const q = 0.16 * hit(t, LAND, 0.4); at2(0, 0, () => { rect(-120, -240, 240, 240, WA[2], 26); rect(-120, -240, 228, 228, WA[0], 26); rect(-104, -224, 60, 14, WA[1], 7); rect(-104, -200, 14, 60, WA[1], 7); at2(0, -124, () => face({ skin: WA[2], look: t > CRACK ? [0, 1] : [-0.6, 0.2], mood: t > CRACK ? 1 : -1, open: t > GONE ? 0.8 : 0, blink: blink(t, 1) }), { s: 1.15 }); text("1 m\u00B3", 0, -26, 50, "#FFF", { sh: WA[2] }); }, { sx: 1 + q, sy: 1 - q }); }, { r: r * 0.9 }); }, {});
    // a small car, about the same weight, meets the other end of the plank
    const u = Math.max(0, t - LAND), y = 880 - Math.sin(r) * 300 - 30, UP2 = GONE - LAND, fly = u > 0 ? (1440 / UP2 ** 2) * u * (u - UP2) : 0; at2(240, u > 0 ? 880 + 46 + fly : y, () => { rect(-128, -66, 256, 52, C.coral, 20); poly([[-78, -60], [-50, -118], [50, -118], [84, -60]], C.coral); poly([[-62, -64], [-42, -106], [-4, -106], [-4, -64]], "#CFF3FF"); poly([[8, -64], [8, -106], [42, -106], [66, -64]], "#CFF3FF"); [-74, 74].forEach((x) => { circ(x, -14, 28, C.ink); circ(x, -14, 13, "#DDE4FF"); }); circ(120, -44, 9, C.yelL); at2(-32, -40, () => bird("goose", 0, 0, { t, s: 0.42, legs: false, air: 0.1, look: [0.8, 0], shock: u > 0 ? 1 : 0, open: u > 0 ? 1 : 0, w: 1.9 }), {}); rect(-90, -62, 180, 20, C.coral); }, { r: r * 0.9 * (u > 0 ? Math.max(0, 1 - u) : 1) + (u > 0 ? (-u / UP2) * TAU : 0) });
    if (u > 0 && u < 0.4) [-1, 1].forEach((s) => [0, 1, 2].forEach((q) => line([[830 + s * (150 + 60 * u * 4), 900 - q * 46], [830 + s * (190 + 90 * u * 4), 880 - q * 58]], "#FFF", 7 * (1 - u / 0.4))));
    if (t > LAND + 0.1) tag("1 TONNE", 830, 1052 + fall, 44, C.ink, C.yel, { s: pr(t, LAND + 0.1, 0.25, E.back) });
  }

  // ---------- 3. thirty floors, cut open ----------
  const TX = 96, TW = 300, FH = 15.6, TB = 1010, RT = TB - FLOORS * FH, RX = TX + 30, DX = TX + TW - 26, MPX = FH / FM; // px per metre
  const UP = [at("vo03", 3), at("vo03", 10) - at("vo03", 3)], DN = [at("vo04", 3), fin("vo04") - at("vo04", 3)], JET = (i) => at("vo05", 1) + (i - 1) * ((at("vo05", 7) - at("vo05", 1)) / 8), PXB = 62; // px per bar
  function tower(t) {
    g.fillStyle = "#1A0F55"; g.fillRect(-20, -20, W + 40, H + 40); halo(620, 780, [1150, 900, 660, 430], ["#22146A", "#2B1B80", "#362396", "#432DAC"]); stars(50, 20, 900, t, 9);
    const rise = pr(t, ...UP, E.io), hy = lerp(TB + 34, RT - 26, rise), a = pr(t, Z.ride[0] - 0.05, 0.5, E.io), w = pr(t, ...Z.wide, E.io), z = Math.exp(lerp(Math.log(5), 0, w)), px = lerp(lerp(258, 230, a), 540, w), py = lerp(lerp(TB + 44, Math.min(hy + 6, TB + 44), a), 800, w), sy = lerp(lerp(800, 860, a), 800, w);
    at2(540, sy, () => { g.translate(-px, -py); [[650, 90, 240], [760, 70, 330], [860, 100, 190], [980, 80, 280], [20, 70, 220]].forEach(([x, q, h], i) => rect(x - q / 2, TB - h, q, h + 10, i % 2 ? "#3A2896" : "#33228A", 5)); soil(t, ["#2C8C7A", "#1C6660", "#2F1A74", "#22115A"]);
      const front = lerp(RT - 8, TB - 6, pr(t, ...DN, E.in)), run = t > DN[0];
      rect(TX - 6, RT - 4, TW + 12, FLOORS * FH + 6, "#5A49C8", 4); rect(TX, RT, TW, FLOORS * FH, "#4536A6");
      for (let f = 0; f < FLOORS; f++) { const y = RT + f * FH, on = run && front > y + 8; rect(TX, y + FH - 2, TW, 2, "#6A59D8"); for (let c = 0; c < 6; c++) rect(TX + 52 + c * 34, y + 3, 25, FH - 7, on ? ((f * 5 + c * 3) % 4 ? "#FFD98A" : "#8BE4FF") : "#2A1C7A", 1.5); }
      // basement: ground tank and pump
      rect(TX - 6, TB + 6, 330, 78, "#1B0F55", 6); rect(TX - 6, TB + 6, 330, 4, "#6A59D8"); rect(TX + 180, TB + 26, 120, 50, "#DDE4FF", 5); rect(TX + 184, TB + 29, 112, 43, C.navy, 3); { const l = 0.72 - 0.4 * rise, wy = TB + 72 - 43 * l + Math.sin(t * 9) * 0.6; rect(TX + 184, wy, 112, TB + 72 - wy, WA[0], 2); rect(TX + 184, wy, 112, 2.4, WA[1]); const sp = (t - Z.down[0] - 0.36) / 0.5; if (sp > 0 && sp < 1) for (let i = 0; i < 9; i++) circ(TX + 240 + (i - 4) * 16 * sp, wy - Math.sin(sp * Math.PI) * (12 + 14 * rnd(i)), 2.6 * (1 - sp), WA[1]); }
      pipe([[TX + 182, TB + 66], [TX + 122, TB + 66]], 1, 7); pipe([[RX, TB + 40], [RX, RT - 14], [RX + 60, RT - 14]], 0, 7); if (rise > 0) line([[RX, TB + 40], [RX, Math.max(hy, RT - 14)]], WA[0], 3.6); if (rise > 0.96) line([[RX, RT - 14], [RX + 60, RT - 14]], WA[0], 3.6); pipe([[RX, TB + 40], [TX + 74, TB + 40], [TX + 74, TB + 50]], 1, 7);
      pump(TX + 98, TB + 80, 0.27, { t, on: t > UP[0] - 0.1 && t < UP[0] + UP[1] + 0.3 ? 1 : 0, look: t < UP[0] ? [0.8, -0.2] : [-0.6, -1] });
      // roof tank
      const lv = lerp(0.25, 0.88, pr(t, UP[0] + UP[1] - 0.15, 0.7)); rect(TX + 88, RT - 40, 150, 38, "#DDE4FF", 4); rect(TX + 91, RT - 37, 144, 32, C.navy, 3); { const wy = RT - 5 - 32 * lv + Math.sin(t * 8) * 0.5; rect(TX + 91, wy, 144, RT - 5 - wy, WA[0], 2); rect(TX + 91, wy, 144, 2, WA[1]); } at2(TX + 163, RT - 20, () => face({ skin: C.navy, look: t > DN[0] ? [0.4, 1] : [-0.6, 0.2], mood: 1, blink: blink(t, 0.5) }), { s: 0.2 });
      pipe([[TX + 238, RT - 10], [DX, RT - 10], [DX, TB - 6]], 0, 8); if (run) line([[TX + 238, RT - 10], [DX, RT - 10], [DX, front]], WA[0], 4.4); if (run && front < TB - 10) drop(DX, front, 9);
      // jets: length = pressure, one hole every 10 m
      for (let i = 1; i <= 9; i++) { const y = RT + i * 10 * MPX - (i === 9 ? 16 : 0), k = pr(t, JET(i), 0.3, E.back), L = i * 10 * BAR * PXB; if (k <= 0) continue; const x0 = TX + TW + 6, X = (q) => x0 + L * k * q, Y = (q) => y + 15 * q * q; const pts = [0, 0.25, 0.5, 0.75, 1].map((q) => [X(q), Y(q)]); line([[DX, y], [x0, y]], WA[0], 5); line(pts, WA[2], 16); line(pts, WA[0], 12); const d = mod(t * 2.2 + i * 0.3, 1); line([[X(d * 0.8), Y(d * 0.8)], [X(d * 0.8 + 0.18), Y(d * 0.8 + 0.18)]], WA[1], 5); for (let q = 0; q < 4; q++) { const e = mod(t * 3 + q * 0.27 + i, 1); circ(X(1) + e * 14, Y(1) + e * 20 + (q - 1.5) * 5, 4.5 * (1 - e), WA[1]); } text(`${i} bar`, X(1) + 24, Y(1) + 12, 32, i === 9 ? C.yel : C.cream, { al: "left", sh: C.ink }); }
      if (t > at("vo05", 0) - 0.1) { const q = pr(t, at("vo05", 0) - 0.1, 0.3, E.back); at2(48, 0, () => { line([[0, RT], [0, TB]], C.cream, 5); [RT, TB].forEach((y) => line([[-12, y], [12, y]], C.cream, 5)); }, { sy: 1, sx: q }); at2(48, (RT + TB) / 2, () => tag("90 m", 0, 0, 30, C.cream, C.ink), { s: q, r: -Math.PI / 2 }); }
      tree(440, TB + 2, 0.55, "#237A66", "#175A50");
    }, { s: z });
  }

  // ---------- 4. the bottom ----------
  const OPEN = at("vo06", 3) - 0.02, TURN = at("vo06", 9), CALM = at("vo06", 14) + 0.1, WX = 640;
  const turn = (t) => pr(t, TURN, CALM - TURN, E.io), push9 = (t) => (t < OPEN ? 0 : lerp(LOW, 3, turn(t)) * pr(t, OPEN, 0.18));
  function bottom(t) {
    const P = push9(t), f = P > 0 ? lerp(3, 1, turn(t)) * clamp((t - OPEN) / 0.12) : 0, blast = f > 1.3 ? clamp((f - 1.3) / 1.2) : 0, wall = ["#FF8FA6", "#F47690"];
    g.fillStyle = "#A92E63"; g.fillRect(-20, -20, W + 40, H + 40); for (let r = 0; r < 4; r++) { rect(-20, 118 * r + 6, W + 40, 104, r % 2 ? "#B4386B" : "#A92E63"); rect(-20, 118 * r + 110, W + 40, 8, "#8C2050"); }
    rect(-20, 500, W + 40, FL - 500, wall[0]); clip(() => box(690, 500, 420, FL - 500), () => { for (let r = 0; r < 9; r++) for (let c = 0; c < 7; c++) rect(694 + c * 62, FL - 60 - r * 62, 58, 58, (r + c) % 2 ? wall[1] : "#FFA3B6", 5); }); rect(-20, 476, W + 40, 26, "#FFF6E3"); rect(-20, 500, W + 40, 8, "rgba(0,0,0,.18)");
    rect(50, 560, 300, 330, C.cream, 12); clip(() => box(66, 576, 268, 298, 6), () => { rect(66, 576, 268, 298, "#8BE4FF"); cloud(150 + t * 4, 660, 0.4, "#FFF"); rect(66, 830, 268, 50, "#4CC98C"); tree(130, 846, 1.5); tree(270, 850, 1.1); }); rect(36, 884, 328, 18, C.creamS, 6);
    // the pipe carries the whole tower
    const j = blast * Math.sin(t * 70) * 3; pipe([[34, -20], [34, 536 + j], [SHX, 536 + j], [SHX, 568]], 1, 34); for (let i = 0; i < 11; i++) { const d = mod(t * 420 + i * 125, 1375); if (P > 4) { if (d < 520) poly([[25, d], [43, d], [34, d + 16]], "#FFF"); else if (d < 1330) poly([[d - 470, 527 + j], [d - 470, 545 + j], [d - 454, 536 + j]], "#FFF"); } }
    rect(SHX - 14, 556, 28, 30, "#8FA0D8", 5); head(SHX, 606); rect(WX - 10, 536, 20, 104, "#8FA0D8", 4); rect(WX - 26, 512, 52, 48, "#8FA0D8", 8); at2(WX, 650, () => { circ(0, 5, 54, "rgba(60,0,40,.3)"); g.beginPath(); g.arc(0, 0, 44, 0, TAU); g.lineWidth = 17; g.strokeStyle = C.yelS; g.stroke(); g.lineWidth = 10; g.strokeStyle = C.yel; g.stroke(); [0, 1, 2].forEach((i) => at2(0, 0, () => rect(-42, -5, 84, 10, C.yelS, 4), { r: (i * Math.PI) / 3 })); circ(0, 0, 15, C.coral); }, { r: turn(t) * TAU * 1.6 });
    gauge(462, 900, 84, P + blast * Math.sin(t * 45) * 0.25);
    const gx = 872, near = pr(t, TURN - 0.55, 0.45, E.io); if (f > 0) spray(SHX, 610, FL, f, t); bird("goose", gx + j, FL + 4, { t, s: 1.05, f: -1, sq: 0.42 * blast + 0.03 * blast * Math.sin(t * 50), look: blast > 0.3 ? [0.2, -1] : t > TURN ? [0.4, 0] : [0.5, -0.8], shock: 0.9 * blast, open: blast > 0.3 ? 1 : t > CALM ? 0.4 : 0, w: blast > 0.3 ? 0.6 + Math.sin(t * 40) * 0.3 : t > CALM ? 0.1 + Math.sin(t * 11) * 0.4 : 1.9, lid: t > CALM ? 0.5 : 0 }); if (f > 0) spray(SHX, 610, lerp(790, 860, blast), f * 0.7, t + 0.4);
    if (blast > 0.1) for (let i = 0; i < 9; i++) { const q = mod(t * 0.9 + rnd(i), 1); at2(gx + (rnd(i * 3) - 0.5) * 420 * q, FL - 60 - 260 * Math.sin(q * 2.4), () => ell(0, 0, 13, 5, "#FFF"), { r: t * 6 + i, a: blast * (1 - q) }); }
    const lvl = 46 * pr(t, OPEN + 0.2, 1.6, E.lin) * (1 - pr(t, CALM, 0.5)); if (lvl > 1) { g.save(); g.globalAlpha *= 0.8; rect(-20, FL - lvl, W + 40, lvl, WA[0]); rect(-20, FL - lvl, W + 40, 7, WA[1]); g.restore(); } duck(590 + Math.sin(t * 2) * 14, FL - lvl * 0.7, 1.1, lvl > 1 ? Math.sin(t * 6) * 0.15 : 0);
    if (near > 0) { const kx = lerp(-120, 556, near), ky = 742 + Math.sin(t * 9) * 6, r = Math.sin(t * 12) * 0.12 * (turn(t) > 0 && turn(t) < 1 ? 1 : 0); bird("king", kx, ky, { t, s: 1.05, f: 1, legs: false, air: 0.1, look: [0.8, -0.5], w: 0.2 + Math.sin(t * 38) * 0.9, open: 0, rot: r }); at2(kx, ky, () => at2(10, 44, () => hat(0, 0, 0.86, 1, t), {}), { s: 1.05, r }); }
    soil(t); rect(-20, FL, W + 40, 16, "#FFF6E3");
  }

  // ---------- 5. the top, and the fix ----------
  const FIX = at("vo08", 1), ON = at("vo08", 4), DROP7 = at("vo07", 9), PUSH7 = at("vo07", 12), CE = 715;
  function under(t) {
    const on = pr(t, ON + 0.05, 0.35, E.io), y = CE + 84, f = on; bath(t, DUSK, { ceil: CE, win: [50, 440] });
    rect(700, 522, 340, 168, "#DDE4FF", 14); rect(712, 534, 316, 146, C.navy, 9); { const wy = 556 + Math.sin(t * 5) * 2; clip(() => box(712, 534, 316, 146, 9), () => { rect(712, wy, 316, 140, WA[0]); rect(712, wy, 316, 9, WA[1]); }); } rect(690, 512, 360, 20, "#B9C6F5", 8); [730, 1000].forEach((x) => rect(x, 684, 22, 10, C.navyS)); text("ROOF TANK", SHX, 646, 44, "#FFF", { sh: WA[2] });
    const bl = pr(t, FIX - 0.3, 0.38, E.out), bp = bl > 0; pipe([[SHX, 684], [SHX, CE + 44]], 1); if (bp) { const a = pr(t, FIX + 0.12, 0.2); if (a > 0) { pipe([[704, 668], [660, 668]], a); } } head(SHX, y);
    const dm = pr(t, DROP7 - 0.05, 0.3, E.back) * (1 - pr(t, FIX - 0.35, 0.2)); if (dm > 0) at2(640, 0, () => { line([[0, 556], [0, y]], C.cream, 7); [556, y].forEach((q) => line([[-18, q], [18, q]], C.cream, 7)); line([[24, 556], [58, 556]], C.cream, 4); at2(-74, 604, () => tag("3 m", 0, 0, 46, C.cream, C.ink), { s: dm * (1 + 0.2 * hit(t, at("vo07", 11), 0.3)) }); }, { sx: dm, sy: 1 });
    if (bp) at2((1 - bl) * -760, 0, () => { at2(570, 691, () => pump(0, 0, 0.98, { t, on: on > 0.1 ? 1 : 0, c: ["#4CE0B3", "#22B08C", "#C9FFEC"], look: [0.8, 0.5] }), { sy: 1 - 0.2 * hit(t, FIX + 0.08, 0.3), sx: 1 + 0.2 * hit(t, FIX + 0.08, 0.3) }); });
    if (on > 0.1) { const q = mod(t * 3, 1); [0, 1, 2].forEach((i) => { const k = mod(q + i / 3, 1); g.beginPath(); g.arc(570, 616, 90 + 60 * k, -2.6, -0.5); g.lineWidth = 7 * (1 - k); g.strokeStyle = "#C9FFEC"; g.stroke(); }); }
    gauge(566, 890, 84, lerp(TOP, 2.4, on) + on * Math.sin(t * 30) * 0.05, { s: 1 + 0.12 * hit(t, PUSH7, 0.4) + 0.12 * hit(t, ON + 0.2, 0.4) });
    const s = 0.8, hx = 876, up = t < ON; if (f < 0.05) drip(SHX, y, 838, t); else spray(SHX, y, FL, f, t); bird("hornbill", hx, FL + 2, { t, s, f: -1, look: up ? [0.2, -1] : [0.6, 0], lid: up ? 0.35 : 0, shock: 0.8 * hit(t, FIX + 0.05, 0.6) + 0.6 * hit(t, ON + 0.1, 0.6), w: up ? 1.8 : 0.45 + Math.sin(t * 14) * 0.25, open: up ? 0 : 0.5 + 0.4 * Math.sin(t * 13), sq: 0.05 * hit(mod(t, PER), 1, 0.2) * (f < 0.05 ? 1 : 0) }); cap(hx, FL + 2, s, -1, t); if (f >= 0.05) spray(SHX, y, 860, f * 0.6, t + 0.4);
    duck(716, FL, 0.9); below(t, 1340, "#1E7F86", "#12565F", Math.max(0.05, pr(t, ON + 0.25, 0.35)));
  }

  // ---------- 6. viewing day ----------
  const TAP = at("vo09", 6) + 0.02, LOVE = at("vo09", 12);
  const heart = (x, y, s) => at2(x, y, () => { g.beginPath(); g.moveTo(0, 30); g.bezierCurveTo(-60, -10, -30, -52, 0, -22); g.bezierCurveTo(30, -52, 60, -10, 0, 30); fill(C.coral); ell(-16, -20, 7, 5, "#FFD0C6", -0.5); }, { s });
  function viewing(t) {
    bath(t, NOON, { wall: ["#FFB65C", "#F7A23E"] }); const f = pr(t, TAP + 0.05, 0.2), y = 590, wk = pr(t, Z.view[0] + 0.1, at("vo09", 4) + 0.1 - Z.view[0], E.io), kx = lerp(-140, 640, wk), go = wk > 0 && wk < 1, love = t > at("vo09", 8);
    at2(812, 868, () => { rect(-8, -26, 16, 30, "#8FA0D8", 4); circ(0, 0, 22, "#DDE4FF"); rect(-34, -6, 68, 12, "#8FA0D8", 6); }, { r: 1.6 * f }); if (f > 0.05) spray(SHX, y, FL, f, t); else drip(SHX, y, FL, t);
    const pt = t < at("vo09", 4) ? 1 : 0; bird("goose", 330, FL + 4, { t, s: 1.22, f: 1, look: [pt ? 0.2 : 0.9, 0], w: pt ? -0.7 + Math.sin(t * 10) * 0.12 : 1.9, open: pt ? 0.5 + 0.4 * Math.sin(t * 16) : 0, shock: 0.5 * hit(t, TAP, 0.8) }); at2(330, FL + 4, () => { rect(2, -112, 58, 22, C.cream, 8); poly([[28, -94], [44, -94], [48, -80], [58, -36], [40, -18], [24, -38], [30, -80]], C.navy); poly([[26, -100], [46, -100], [42, -84], [31, -84]], C.navyL); }, { s: 1.22 });
    bird("king", kx, FL + 2, { t, s: 1.45, f: love ? -1 : 1, look: love ? [0.8, -0.1] : t > TAP - 0.2 ? [0.7, -0.8] : [0.9, 0], rot: 0.1 * hit(t, TAP - 0.08, 0.4), w: Math.abs(t - TAP) < 0.18 ? 0.2 : love ? 0.5 + Math.sin(t * 14) * 0.3 : 1.8, air: go ? 16 * Math.abs(Math.sin(t * 15)) : love ? 14 * Math.abs(Math.sin((t - LOVE) * 9)) * (t > LOVE ? 1 : 0) : 0 }); const tk = pr(t, TAP + 0.28, 0.25, E.back); if (tk > 0) tick(980, 640, 42, tk);
    if (t > LOVE - 0.03) { const k = pr(t, LOVE - 0.03, 0.3, E.back); heart(566, 740 - 30 * pr(t, LOVE, 0.9), 1.5 * k); heart(500, 800 - 60 * pr(t, LOVE + 0.1, 0.9), 0.8 * k); } below(t, 1340, "#B9622A", "#7E3A18", 0.9);
  }

  // ---------- fixed on screen: titles, small print, the ask ----------
  function button(t) {
    const f = at("vo10", 0), n = at("vo10", 1), m = at("vo10", 2), tap = fin("vo10") + 0.04, gone = 1 - pr(t, F - 0.5, 0.2, E.in), k = pr(t, f - 0.05, 0.4, E.back) * gone, p1 = hit(t, tap, 0.35); if (k <= 0) return;
    at2(540, 336, () => { rect(-352, -62, 704, 142, "#8E2340", 44); at2(0, 12 * p1, () => { rect(-352, -74, 704, 138, C.coral, 44); rect(-328, -65, 656, 18, "rgba(255,255,255,.22)", 9); text("Follow senanghomes", 0, 20, 66, "#FFF", { sh: C.coralS }); }); }, { s: k * (1 + 0.04 * hit(t, n, 0.4)) });
    const q = pr(t, m - 0.05, 0.35, E.back) * gone; if (q > 0) at2(540, 446, () => text("for more information like this", 0, 14, 48, C.cream, { sh: C.ink }), { s: q });
  }
  function heads(t) {
    const one = (a, b, s, size, c, sub, sc, { p = 0, ss = 50 } = {}) => { if (t < a - 0.05 || t >= b) return; const k = a <= 0 ? 1 : pr(t, a - 0.05, 0.3, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in); at2(540, ss > 80 ? 326 : 346, () => text(s, 0, 28, size, c, { sh: C.ink }), { s: k * o * (1 + 0.16 * p) }); if (sub) at2(540, ss > 80 ? 432 : 430, () => text(sub, 0, 14, ss, sc, { sh: C.ink }), { s: k * o }); };
    const w = (v, i) => at(v, i) - 0.02;
    if (t > F - 0.36) return one(F - 0.31, 99, "BEST VIEW,", 104, C.cream, "WEAKEST SHOWER", C.yel, { ss: 92 });
    one(0, Z.in[0] + 0.15, "BEST VIEW,", 104, C.cream, "WEAKEST SHOWER", C.yel, { ss: 92, p: 0.2 * hit(t, at("vo01", 1), 0.4) });
    one(Z.in[0] + 0.28, w("vo02", 6), "WATER IS HEAVY", 106, C.cream, t < LAND ? null : "a small car weighs about the same", C.yel, { p: 0.7 * hit(t, LAND, 0.4), ss: 46 }); one(w("vo02", 6) + 0.03, Z.down[0] + 0.12, "IT WANTS TO FALL", 98, C.cream);
    one(Z.down[0] + 0.26, w("vo04", 0) - 0.1, "PUMP IT UP", 124, C.cream, t < at("vo03", 8) ? null : "to a tank on the roof", C.yel); one(w("vo04", 0) - 0.06, w("vo05", 0) - 0.06, "THEN IT DROPS", 112, C.cream); one(w("vo05", 0) - 0.02, Z.low[0] + 0.15, "10 M DOWN = 1 BAR", 90, C.yel, "bar = how hard it pushes", C.cream);
    one(Z.low[0] + 0.34, OPEN - 0.03, "THE BOTTOM?", 116, C.cream); one(OPEN, TURN - 0.02, "9 BAR", 140, C.yel, "4 times a car tyre", C.cream, { p: hit(t, OPEN, 0.4) }); one(TURN + 0.01, Z.lift[0] + 0.12, "VALVES HOLD IT BACK", 84, C.cream);
    one(Z.lift[0] + 0.42, w("vo07", 9), "THE TOP?", 130, C.cream); one(w("vo07", 9) + 0.03, w("vo07", 12), "HARDLY ANY DROP", 92, C.cream); one(w("vo07", 12) + 0.03, w("vo08", 0), "0.3 BAR", 140, C.yel, "hardly any push", C.cream, { p: 0.6 * hit(t, PUSH7, 0.4) });
    one(w("vo08", 0) + 0.03, Z.view[0] + 0.12, t < ON - 0.02 ? "THE FIX" : "BOOSTER PUMP", t < ON - 0.02 ? 130 : 112, C.yel, t < ON - 0.02 ? null : "just for the top floors", C.cream, { p: hit(t, ON, 0.4) });
    one(Z.view[0] + 0.25, w("vo09", 6), "AT THE VIEWING", 106, C.cream); one(w("vo09", 6) + 0.03, Z.home[0] + 0.12, "SHOWER FIRST,", 106, C.yel, t < at("vo09", 9) - 0.05 ? null : "THEN THE VIEW", C.cream, { ss: 92 });
  }
  const NOTES = [
    [0.25, Z.in[0], ["It can happen where a roof tank feeds", "the top floors and no pump helps."]],
    [Z.in[0] + 0.45, Z.down[0], ["One cubic metre of water weighs about 1,000 kg."]],
    [Z.down[0] + 0.4, at("vo05", 0) - 0.15, ["A common set-up in condos: ground tank, pump, roof tank.", "Some buildings do it another way."]],
    [at("vo05", 0) - 0.05, Z.low[0], ["Example: 30 floors of 3 m, one roof tank. Jets drawn to scale.", "Real tall towers split the drop into zones."]],
    [Z.low[0] + 0.45, Z.lift[0], ["Example: 90 m of water, before any valve.", "A car tyre holds about 2.2 bar."]],
    [Z.lift[0] + 0.6, FIX - 0.1, ["Example: a shower 3 m below the water level."]],
    [FIX, Z.view[0], ["Usually the top three or four floors.", "Source: Grundfos, roof tank systems."]],
    [Z.view[0] + 0.35, Z.home[0], ["Not built yet? Ask which floors", "get a booster pump."]],
  ];
  function note(t) { NOTES.forEach(([a, b, ls]) => { if (t < a || t > b + 0.1) return; g.save(); g.globalAlpha *= pr(t, a, 0.25) * (1 - pr(t, b, 0.1)); ls.forEach((s, i) => text(s, 540, 1230 + i * 34, 27, C.cream, { sh: "rgba(10,2,40,.75)", d: 2 })); g.restore(); }); }

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  function lift(t, k) { // from the ground floor to the roof in one go: 3 screens of flats
    const N = 4, y = H * N * k; g.save(); g.translate(0, y); if (y < H) bottom(t); g.fillStyle = "#4536A6"; for (let i = 1; i < N; i++) { const Y = -H * i; if (Y + y > H || Y + y < -H) continue; for (let r = 0; r < 6; r++) { rect(-20, Y + r * 320, W + 40, 322, (r + i) % 2 ? "#1F9A92" : "#2BB6A8"); rect(-20, Y + r * 320, W + 40, 26, "#FFF6E3"); rect(80, Y + r * 320 + 70, 420, 190, (r + i) % 3 ? "#8BE4FF" : "#FFD98A", 10); rect(SHX - 60, Y + r * 320 + 60, 120, 260, WA[r % 2], 10); } } g.translate(0, -H * N); g.beginPath(); g.rect(0, 0, W, H); g.clip(); if (y > H * (N - 1)) under(t); g.restore();
  }
  function world(t) {
    if (t < Z.in[0]) return top(t);
    if (inside(t, Z.in)) { const k = pr(t, ...Z.in, E.io); return nest(() => top(t), () => tonne(t), { x: SHX - 9, y: 602, w: 18 }, k, pr(k, 0.1, 0.4), 9); }
    if (t < Z.down[0]) return tonne(t);
    if (inside(t, Z.down)) return push(() => tonne(t), () => tower(t), pr(t, ...Z.down, E.io), 0, 1);
    if (t < Z.low[0]) return tower(t);
    if (inside(t, Z.low)) { const k = pr(t, ...Z.low, E.io); return nest(() => tower(t), () => bottom(t), { x: TX + 52 + 34 * 3, y: TB - FH + 1, w: 8 }, k, pr(k, 0.1, 0.4), 1); }
    if (t < Z.lift[0]) return bottom(t);
    if (inside(t, Z.lift)) return lift(t, pr(t, ...Z.lift, E.io));
    if (t < Z.view[0]) return under(t);
    if (inside(t, Z.view)) return push(() => under(t), () => viewing(t), pr(t, ...Z.view, E.io), 1, 0);
    if (t < Z.home[0]) return viewing(t);
    if (inside(t, Z.home)) return push(() => viewing(t), () => top(t - F, true), pr(t, ...Z.home, E.io), 1, 0);
    return top(t - F, true); // time below zero runs into the first frame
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
