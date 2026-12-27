// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers, birds and crown come from who-builds-best and the-other-14.
// Two flats, one wall, a golden line down its middle -> the line goes round the flat -> the building falls away, a box of air -> back into the building, all the rest is shared -> the outside half -> the front, new windows, a letter -> the hammer, and the tower on top of it -> the nail, 30 cm -> the building again -> the wall, loops.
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
  const Z = { pan: [at("vo02", 8) - 0.35, 0.6], fall: [at("vo03", 0) - 0.1, 0.95], slot: [at("vo04", 0) - 0.35, 0.75], out: [at("vo05", 0) - 0.42, 0.6], face: [at("vo05", 7) - 0.36, 0.42], knock: [at("vo06", 0) - 0.38, 0.42], tall: [at("vo06", 8) - 0.12, 0.75], pic: [at("vo07", 0) - 0.38, 0.42], back: [at("vo08", 0) - 0.4, 0.42], home: [at("vo09", 0) - 0.5, 0.6] };

  // ---------- a building cut open: walls 60 px thick, their middle lines 480 apart, the floors' 560 ----------
  const PX = 480, PY = 560, HW = 30, X0 = 60, Y0 = 480, FL = PY - HW; // FL = the floor inside a flat, measured from its box
  const CON = "#F3DFC2", CONS = "#DDC29C", MINE = "#8CF0DC", THEIRS = "#FFC3D0", TEAL = ["#2FB5A6", "#259C90"], PINK = ["#FF8FA6", "#F47690"], NIGHT = ["#33228A", "#2A1C78"], AMB = ["#FFB65C", "#F7A23E"], SKYB = ["#4FA8F2", "#3C93E0"];
  const dash = (p, k, w, t, c = C.yel) => { // a line of p, drawn up to k (0 to 1)
    if (k <= 0) return; let L = 0; const seg = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1])); let left = seg.reduce((a, b) => a + b, 0) * Math.min(k, 1); const out = [p[0]];
    for (let i = 0; i < seg.length && left > 0; i++) { const f = Math.min(1, left / seg[i]); out.push([lerp(p[i][0], p[i + 1][0], f), lerp(p[i][1], p[i + 1][1], f)]); left -= seg[i]; }
    g.save(); g.globalAlpha *= 0.35; line(out, C.yel, w * 2.6); g.restore(); g.save(); g.setLineDash([w * 2.6, w * 1.9]); g.lineDashOffset = -t * 40; line(out, "#8A4B00", w * 1.35); line(out, c, w); g.restore(); return out[out.length - 1];
  };
  const spark = (x, y, t, s = 1) => { glow(x, y, 90 * s, "#FFE08A", 0.8); for (let i = 0; i < 7; i++) { const q = mod(t * 3 + rnd(i), 1), a = rnd(i * 3) * TAU; circ(x + Math.cos(a) * 60 * q * s, y + Math.sin(a) * 60 * q * s + 40 * q * q * s, 6 * (1 - q) * s, i % 2 ? "#FFF" : C.yel); } at2(x, y, () => poly([[0, -26], [6, -6], [26, 0], [6, 6], [0, 26], [-6, 6], [-26, 0], [-6, -6]], "#FFF"), { r: t * 5, s }); };
  // furniture stands on y = 0
  const sofa = (x, y, s, c, d, l) => at2(x, y, () => { ell(0, 2, 104, 8, "rgba(20,10,60,.25)"); [-76, 76].forEach((q) => rect(q - 7, -16, 14, 16, "#7A3B12", 3)); rect(-88, -112, 176, 84, d, 24); rect(-94, -64, 188, 50, c, 16); rect(-104, -84, 34, 72, d, 16); rect(70, -84, 34, 72, d, 16); rect(-66, -74, 64, 26, l, 10); rect(2, -74, 64, 26, l, 10); }, { s });
  const lamp = (x, y, len, t) => { const w = Math.sin(t * 1.6 + x) * 0.03; at2(x, y, () => { line([[0, 0], [0, len]], C.ink, 5); poly([[-20, len], [20, len], [46, len + 44], [-46, len + 44]], C.yel); poly([[4, len], [20, len], [46, len + 44], [14, len + 44]], C.yelS); circ(0, len + 48, 13, "#FFF6DC"); }, { r: w }); glow(x, y + len + 60, 150, "#FFE9B8", 0.35); };
  const plant = (x, y, s) => at2(x, y, () => { [[-0.7, 60], [0, 84], [0.7, 60], [-0.35, 76], [0.35, 76]].forEach(([r, l]) => at2(0, -40, () => ell(0, -l / 2, 13, l / 2, r ? "#2FA36F" : "#5CD39A"), { r })); poly([[-28, -46], [28, -46], [20, 0], [-20, 0]], C.coral); rect(-32, -52, 64, 14, C.coralS, 5); }, { s });
  const room = (x, y, [m, d], w = PX - 2 * HW, h = PY - 2 * HW) => { rect(x, y, w, h, m); for (let i = 0; i < w / 60; i += 2) rect(x + i * 60, y, 60, h, d); rect(x, y + h - 18, w, 18, "rgba(255,255,255,.55)"); rect(x, y, w, 9, "rgba(0,0,0,.16)"); };
  const specks = (x, y, w, h, n, s, c = CONS) => { for (let i = 0; i < n; i++) ell(x + rnd(i + s) * w, y + rnd(i * 3 + s) * h, 4 + rnd(i) * 5, 3 + rnd(i * 5) * 3, c, rnd(i) * 3); };

  // ---------- his flat, inside its box (0,0 is the corner where the middle lines meet) ----------
  function insides(t, o = {}) { // the things that are his
    const { look = [0.8, 0], w = 1.9, open = 0, shock = 0, lid = 0, x = 236, y = 0, f = 1, up = 0 } = o; lamp(110, HW, 60 , t); if (up) at2(134, FL - 14 - 26 * up - Math.sin(t * 2.2) * 8 * up, () => sofa(0, 0, 0.8, "#FFB65C", "#E8871A", "#FFE08A"), { r: 0.12 * up * Math.sin(t * 1.7) }); else sofa(134, FL - 14, 0.8, "#FFB65C", "#E8871A", "#FFE08A");
    bird("hornbill", x, FL - 14 + y, { t, s: 1.45, f, look, w, open, shock, lid, legs: true, air: up * (40 + 12 * Math.sin(t * 3)) });
  }
  const BOXP = [[PX, 0], [PX, PY], [0, PY], [0, 0], [PX, 0]];
  const frame4 = (k, c) => { const [r, b, l, u] = k; g.save(); if (r) rect(PX - HW, HW, HW, FL * r - HW * r, c); if (b) rect(PX - (PX - 0) * b, FL, PX * b, HW, c); if (l) rect(0, HW + (FL - HW) * (1 - l), HW, (FL - HW) * l, c); if (u) rect(0, 0, PX * u, HW, c); g.restore(); };

  // ---------- 1 to 3. two flats, one wall; the middle lines; a box of air ----------
  const CUT = at("vo01", 5) + 0.12, NB = at("vo01", 7);
  function home(t, end) {
    const pan = end ? 0 : pr(t, ...Z.pan, E.io), fk = end ? 0 : pr(t, ...Z.fall, E.in), dy = 2300 * fk, up = end ? 0 : pr(t, Z.fall[0] + 0.35, 0.6, E.back);
    heaven(t); g.save(); g.translate(240 * pan, 0);
    const k = lerp(0.14, 1, end ? 1 - pr(t, -0.95, 0.5, E.io) : pr(t, 0, CUT, E.io)), gap = end ? 0 : 30 * pr(t, NB - 0.05, 0.4, E.back) * (1 - pr(t, at("vo02", 0) + 0.1, 0.35, E.io)), W4 = [at("vo02", 12) - 0.12, at("vo02", 14) - 0.12, at("vo02", 17) - 0.12], one = end ? [0, 0, 0] : W4.map((a) => pr(t, a, 0.4, E.io));
    if (fk < 1) { g.save(); g.translate(0, dy); if (fk > 0) g.rotate(-0.05 * fk);
      const LX = X0 - HW; rect(LX, -170, 2600, 2900, CON); specks(X0 - 20, Y0 - 26, 1500, 52, 56, 5); specks(X0 - 20, Y0 + PY - 26, 1500, 52, 56, 9); specks(X0 - 26, Y0, 52, PY, 16, 3); specks(X0 + 2 * PX - 26, Y0, 52, PY, 16, 8); room(LX, Y0 - PY - HW, NIGHT, 2600, PY); rect(LX, Y0 - HW - 18, 2600, 18, NIGHT[0]); room(LX + 2 * HW, Y0 + PY + HW, NIGHT, 2600);
      for (let c = 0; c < 3; c++) { room(X0 + c * PX + HW, Y0 + HW, [TEAL, PINK, AMB][c]); room(X0 + c * PX + HW, Y0 + 2 * PY + HW, NIGHT); } const dx = X0 + HW, dyy = Y0 + PY + HW;
      [60, 800].forEach((q) => { rect(dx + q, dyy + 218, 110, 130, C.creamS, 8); rect(dx + q + 8, dyy + 226, 94, 114, "#6A5BD8", 4); circ(dx + q + 72, dyy + 260, 17, "#FFE9B8"); }); sofa(dx + 270, dyy + 482, 1.1, "#6A5BD8", "#4C3FB4", "#8B7DEB"); bird("king", dx + 560, dyy + 482, { t, s: 1.5, lid: 1, blink: 0, w: 1.8, look: [0, 0] }); [0, 1, 2].forEach((i) => { const q = mod(t * 0.5 + i / 3, 1); g.save(); g.globalAlpha *= Math.sin(q * Math.PI); text("z", dx + 650 + 60 * q, dyy + 320 - 90 * q, 34 + 26 * q, "#CFC9FF"); g.restore(); });
      // the neighbour
      const nb = t > NB - 0.05 && !end, kn = nb && t < NB + 0.75 ? Math.max(0, Math.sin((t - NB) * 26)) : 0, wv = end && t > -3.6 && t < -1.1; const gx = X0 + PX; plant(gx + 385, Y0 + FL - 14, 1.3); lamp(gx + 330, Y0 + HW, 60, t + 1);
      bird("goose", gx + 214 - 10 * kn, Y0 + FL - 14, { t, s: 1.42, f: -1, look: nb ? [1, 0.1] : wv ? [0.9, -0.1] : [0.9, 0.1], w: wv ? 0.4 + Math.sin(t * 12) * 0.35 : 1.9, open: wv ? 0.4 + 0.4 * Math.sin(t * 12) : nb && t > NB + 0.3 ? 0.35 : 0, shock: nb ? 0.6 * hit(t, NB + 0.35, 0.9) : 0 });
      // the wall: two halves
      const wy = Y0 + HW, wh = FL - HW, cut = wh * k; rect(gx - HW - 2, wy, 2 * HW + 4, wh, "#2A1552"); [-1, 1].forEach((s) => { const x = s < 0 ? gx - HW - gap : gx + gap; rect(x, wy, HW, wh, CON); specks(x + 3, wy, HW - 6, wh, 9, 20 + s, CONS); rect(x, wy, HW, cut, s < 0 ? MINE : THEIRS); rect(s < 0 ? x : x + HW - 6, wy, 6, wh, "rgba(20,10,60,.14)"); }); if (gap > 3) { glow(gx, wy + wh / 2, 260, "#FFE9B8", 0.35); }
      if (!end && t < at("vo02", 8)) { const a = pr(t, at("vo01", 2) + 0.05, 0.3, E.back) * (1 - pr(t, at("vo02", 0) - 0.15, 0.2)), b = pr(t, NB + 0.1, 0.3, E.back) * (1 - pr(t, at("vo02", 0) - 0.15, 0.2)); if (a > 0) tag("YOURS", gx - 128, Y0 + 92, 38, C.ink, MINE, { s: a }); if (b > 0) tag("THEIRS", gx + 134, Y0 + 92, 38, C.ink, THEIRS, { s: b }); }
      g.restore(); }
    // his box: it stays when the building goes
    g.save(); g.translate(X0, Y0); if (fk < 1 && !end) { g.save(); g.translate(0, dy); frame4([0, one[1], one[0], one[2]], MINE); g.restore(); } if (fk > 0) { g.save(); g.globalAlpha *= 0.22 * pr(t, Z.fall[0], 0.5); rect(0, 0, PX, PY, "#FFF"); g.restore(); }
    const happy = !end && t < NB, seen = !end && t > NB && t < at("vo02", 0) + 0.2; insides(t, end ? { look: [0.9, 0], w: t > -3.4 && t < -1.2 ? 0.35 + Math.sin(t * 12 + 2) * 0.3 : 1.9, open: t > -3.4 && t < -1.2 ? 0.4 + 0.4 * Math.sin(t * 12 + 2) : 0 } : { look: up > 0 ? [0.2, 1] : happy ? [0.9, 0.05] : seen ? [1, 0.1] : t > W4[2] ? [0.1, -1] : t > W4[1] ? [0.2, 1] : t > W4[0] ? [-0.9, 0] : [0.9, 0], w: up > 0 ? 0.5 + Math.sin(t * 22) * 0.35 : 1.9, open: happy ? 0.25 * pr(t, at("vo01", 1), 0.2) : up > 0 ? 0.5 : 0, shock: seen ? 0.7 * hit(t, NB + 0.35, 0.9) : up > 0 ? 0.8 * (1 - pr(t, at("vo03", 6), 0.6)) : 0, up });
    const tip = dash([[PX, 0], [PX, PY]], k, 9, t); if (!end && k < 1 && tip) spark(tip[0], tip[1], t); if (end && k > 0 && k < 1) spark(PX, PY * k, t, 0.8);
    const L = [[[0, PY], [0, 0]], [[PX, PY], [0, PY]], [[0, 0], [PX, 0]]]; one.forEach((q, i) => { const e = dash(L[i], q, 9, t); if (q > 0 && q < 1) spark(e[0], e[1], t, 0.8); });
    if (!end && t > at("vo02", 4) && t < Z.pan[0] + 0.5) { const p = hit(t, at("vo02", 7), 0.8); if (p > 0.02) { g.save(); g.globalAlpha *= p; line([[PX, 0], [PX, PY]], "#FFF", 26 * p); g.restore(); } }
    g.restore(); g.restore();
  }
  function heaven(t, cl = true) { day(["#1660CC", "#93E2FF", 0.85], [905, 640]); if (cl) [[170, 700, 0.9, 16], [930, 940, 1.1, -14], [600, 1440, 1.3, 10], [140, 1500, 1.0, -9], [900, 1680, 1.4, 8]].forEach(([x, y, s, v]) => cloud(x + v * (t - 10), y, s, "rgba(255,255,255,.85)")); }

  // ---------- 4 and 8. the whole building: gold boxes, and everything else ----------
  const K = 0.15, BX = 92, BW = PX * K, BH = PY * K, NF = 5, SH = 74, TOP = GY - NF * BH, colX = (c) => BX + c * BW + (c > 2 ? SH : 0), SLOT = [colX(0), TOP + 2 * BH];
  const PALS = [TEAL, PINK, AMB, ["#B79CFF", "#9F82EE"], SKYB, ["#8CE07F", "#76CC69"]];
  function wide(t, o = {}) {
    const { shared = 1, rise = 1, his = true, lights = 0, sky = true } = o, con = mix(CON, C.mint, shared), con2 = mix(CONS, C.mintS, shared); if (sky) heaven(t); g.save(); g.translate(0, (1 - rise) * 1500);
    soil(t, ["#4CC98C", "#2F9E6C", "#5A2FB0", "#43208C"]); const R = colX(5) + BW;
    const lift = o.lift || 0, pool = o.pool || 0, roof = o.roof || 0, wob = (q) => 1 + 0.1 * q;
    // pool
    at2(840, GY, () => { rect(-170, -62, 340, 70, con, 8); rect(-170, -62, 340, 9, con2, 4); rect(-146, -46 + Math.sin(t * 4) * 1.5, 292, 46, "#3EC6FF", 4); rect(-146, -46 + Math.sin(t * 4) * 1.5, 292, 6, "#A5ECFF"); line([[128, -46], [128, -104], [150, -104], [150, -60]], "#DDE4FF", 6); }, { s: wob(pool) });
    const b = Math.sin(t * 2.2) * 4; bird("goose", 820, GY - 34 + b, { t, s: 0.62, legs: false, air: 0.1, look: [-0.8, -0.2], w: pool > 0.1 ? 0.3 + Math.sin(t * 13) * 0.4 : 1.9, open: pool > 0.1 ? 0.6 : 0 }); at2(820, GY - 50 + b, () => { ell(0, 0, 58, 17, C.coral); [-40, -14, 14, 40].forEach((q) => ell(q, 0, 8, 15, "#FFF", 0.1)); }, {});
    // the building
    rect(BX - 6, TOP - 6, R - BX + 12, NF * BH + 8, con, 5); rect(BX - 14, TOP - 12, R - BX + 28, 14, con2, 5);
    for (let c = 0; c < 6; c++) for (let f = 0; f < NF; f++) { const x = colX(c), y = TOP + f * BH, me = c === 0 && f === 2, nb = c === 1 && f === 2, p = nb ? PINK : PALS[(c * 5 + f * 3 + 1) % 6]; if (me && !his) { rect(x + 4.5, y + 4.5, BW - 9, BH - 9, "#24135A"); continue; } rect(x + 4.5, y + 4.5, BW - 9, BH - 9, me ? TEAL[0] : p[0]); rect(x + 4.5, y + BH - 8, BW - 9, 3.5, "rgba(255,255,255,.5)");
      if (me) at2(x, y, () => insides(t, { look: [0.4, -0.2], w: lights ? 0.3 + Math.sin(t * 12) * 0.35 : 1.9, open: lights ? 0.5 : 0 }), { s: K }); else { const q = nb ? 1 : (c * 7 + f * 11) % 5; if (q < 3) bird(["king", "goose", "hornbill"][q], x + 34, y + BH - 7, { t: t + c + f, s: 0.27, legs: false, air: 0.1, f: c % 2 && !nb ? 1 : -1, look: [0.6, 0], w: lights ? 0.3 + Math.sin(t * 12 + c + f) * 0.35 : 1.9, open: lights ? 0.5 : 0 }); else { sofa(x + 36, y + BH - 7, 0.24, C.coral, C.coralS, C.coralL); } }
      const pu = lights ? Math.max(0, Math.sin((t - lights) * 9 - (c + f) * 0.7)) * clamp((t - lights) * 4) : 0; g.lineWidth = 3.4 + (me ? 1.6 : 0) + 2.5 * pu; g.strokeStyle = me ? "#FFF3B0" : C.yel; box(x, y, BW, BH, 2); g.stroke(); }
    // lifts
    const sx = colX(2) + BW, ly = lerp(TOP + 6, GY - 78, 0.5 + 0.5 * Math.sin((t - 13) * 2.4)); rect(sx + 5, TOP + 5, SH - 10, NF * BH - 6, "#24135A"); if (lift) rect(sx + 5, TOP + 5, SH - 10, NF * BH - 6, "rgba(76,224,179," + 0.35 * lift + ")"); line([[sx + SH / 2, TOP + 6], [sx + SH / 2, ly]], "#DDE4FF", 3); rect(sx + 10, ly, SH - 20, 72, C.yel, 5); rect(sx + 15, ly + 6, SH - 30, 58, "#FFF6DC", 3); bird("king", sx + SH / 2 - 4, ly + 64, { t, s: 0.36, legs: false, air: 0.1, look: [0, -0.6], w: 1.8 });
    // roof garden
    const ry = TOP - 12; [[BX + 40, 0.62], [R - 30, 0.7], [BX + 96, 0.46]].forEach(([x, s]) => tree(x, ry, s * wob(roof))); at2(sx + 120, ry, () => { line([[0, 0], [0, -66]], "#DDE4FF", 5); g.beginPath(); g.moveTo(-46, -60); g.quadraticCurveTo(0, -106, 46, -60); g.closePath(); fill(C.coral); poly([[-14, -61], [14, -61], [6, -81], [-6, -81]], "#FFF"); }, { s: wob(roof) }); bird("king", sx + 62, ry + 1, { t, s: 0.5, look: [0.4, -0.5], w: roof > 0.1 ? 0.3 + Math.sin(t * 14) * 0.4 : 1.8 });
    [["LIFTS", sx + SH / 2, GY + 52, lift], ["POOL", 840, GY + 52, pool], ["ROOF", sx + 236, ry - 46, roof]].forEach(([s, x, y, q]) => { if (q > 0) tag(s, x, y, 36, C.ink, C.mint, { s: q }); });
    g.restore();
  }
  const SHARE = at("vo04", 4) + 0.1;
  function boxes(t) { // his box drops back into the building
    const q = pr(t, ...Z.slot, E.io), land = Z.slot[0] + Z.slot[1]; wide(t, { shared: pr(t, SHARE, 0.35), rise: q, his: false, lift: pr(t, at("vo04", 7) - 0.05, 0.3, E.back), pool: pr(t, at("vo04", 9) - 0.05, 0.3, E.back), roof: pr(t, at("vo04", 11) - 0.05, 0.3, E.back) });
    const s = lerp(1, K, q), x = lerp(X0 + 240, SLOT[0], q), y = lerp(Y0, SLOT[1], q) - 150 * Math.sin(q * Math.PI) * 0.4; at2(x, y, () => { g.save(); g.globalAlpha *= lerp(0.22, 1, q); rect(HW * q, HW * q, PX - 2 * HW * q, PY - 2 * HW * q, mix("#FFFFFF", TEAL[0], q)); g.restore(); insides(t, { up: 1 - q, look: q < 1 ? [0.2, 1] : [0.5, -0.1], w: q < 1 ? 0.5 + Math.sin(t * 22) * 0.35 : 1.9 }); if (q < 0.85) dash([...BOXP], 1, lerp(9, 24, q), t); else { g.lineWidth = 33; g.strokeStyle = "#FFF3B0"; box(0, 0, PX, PY, 14); g.stroke(); } }, { s: s * (1 + 0.5 * hit(t, land, 0.3) * (q >= 1 ? 1 : 0)) });
  }

  // ---------- 5. the outside half, and the front of the building ----------
  const OW = 48; // half of the outside wall
  function outside(t) {
    heaven(t, false); cloud(90, 620, 0.7, "rgba(255,255,255,.85)"); [[40, 230], [150, 330], [270, 190], [390, 280]].forEach(([x, h], i) => { rect(x - 60, 1080 - h, 118, h + 20, i % 2 ? "#5FA8F0" : "#7DBDF7", 6); }); rect(-20, 1062, 600, 900, "#1F4FA8"); [[60, 1.7], [210, 1.3], [380, 1.6]].forEach(([x, s]) => tree(x, 1078, s, "#2F9E8C", "#1F7F78")); rect(-20, 1300, 600, 700, "#1A438F");
    const wx = 560; rect(wx, -20, 700, 2000, CON); [[-1, NIGHT], [0, TEAL], [1, NIGHT], [2, NIGHT]].forEach(([r, p]) => room(wx + OW, Y0 + r * PY + HW, p, 640)); rect(wx + PX, Y0 + HW, 400, FL - HW, PINK[0]); rect(wx + PX - HW, Y0, 2 * HW, PY, CON); specks(wx + OW, Y0 - 24, 520, 48, 22, 4); specks(wx + OW, Y0 + PY - 24, 520, 48, 22, 7);
    rect(wx - OW, -20, OW, 2000, C.mint); rect(wx - OW, -20, 9, 2000, "#A5F5DC"); specks(wx - OW + 8, 0, OW - 14, 1900, 34, 13, C.mintS); rect(wx, -20, OW, 2000, CON); rect(wx, Y0, OW, PY, MINE);
    dash([[wx, 1960], [wx, -40]], 1, 9, t); const p = hit(t, at("vo05", 3), 0.6); if (p > 0.02) { g.save(); g.globalAlpha *= p * 0.8; rect(wx - OW, -20, OW, 2000, "#FFF"); g.restore(); }
    // a neighbour cleans the shared half from a cradle
    const sw = Math.sin(t * 1.8) * 5, ax = 262 + sw; [ax - 150, ax + 170].forEach((x) => line([[x, -20], [x, 872]], "#DDE4FF", 6)); bird("goose", ax + 18, 988, { t, s: 1.35, look: [0.9, 0], w: 0.05 + Math.sin(t * 9) * 0.22, legs: false, air: 0.1 }); const rub = 760 + Math.sin(t * 9) * 46; line([[ax + 74, 944], [wx - OW - 22, rub + 31]], "#DDE4FF", 9); rect(wx - OW - 40, rub, 40, 62, C.yel, 10); rect(wx - OW - 40, rub, 12, 62, C.yelS, 6); [0, 1, 2, 3].forEach((i) => circ(wx - OW - 44 - i * 12, rub + 58 + ((t * 70 + i * 23) % 60), 9 - i, "rgba(255,255,255,.8)"));
    rect(ax - 170, 940, 360, 76, C.coral, 12); rect(ax - 170, 940, 360, 16, C.coralL, 8); rect(ax - 182, 1004, 384, 18, C.coralS, 8); [ax - 150, ax + 170].forEach((x) => rect(x - 9, 862, 18, 84, "#8FA0D8", 5));
    lamp(980, Y0 + HW, 60, t); bird("hornbill", 860, Y0 + FL - 14, { t, s: 1.45, f: -1, look: [0.9, 0], w: 1.9, lid: 0.3, open: 0 }); const sh = g.createLinearGradient(0, 270, 0, 480); sh.addColorStop(0, "rgba(27,17,71,.72)"); sh.addColorStop(0.72, "rgba(27,17,71,.66)"); sh.addColorStop(1, "rgba(27,17,71,0)"); g.fillStyle = sh; g.fillRect(-20, -20, W + 40, 500); const a = pr(t, at("vo05", 2), 0.3, E.back), c = pr(t, at("vo05", 5) - 0.05, 0.3, E.back); if (a > 0) tag("SHARED", 400, Y0 + 92, 38, C.ink, C.mint, { s: a }); if (c > 0) tag("YOURS", 716, Y0 + 92, 38, C.ink, MINE, { s: c });
  }
  const NEWW = at("vo05", 8), NEWC = at("vo05", 10), ASK = at("vo05", 11), INW = at("vo05", 13);
  function facade(t) {
    const m = "#3F6BD9", d = "#3559BD", l = "#5B86EE"; g.fillStyle = m; g.fillRect(-20, -20, W + 40, H + 40); for (let x = 0; x < 13; x++) rect(-20 + x * 90, -20, 45, H + 40, "rgba(255,255,255,.025)"); [470, 1040, 1600].forEach((y) => { rect(-20, y, W + 40, 40, l); rect(-20, y + 40, W + 40, 12, d); });
    const un = pr(t, ASK - 0.02, 0.35, E.io), k1 = pr(t, NEWW - 0.02, 0.3, E.back) * (1 - un), k2 = pr(t, NEWC - 0.05, 0.5) * (1 - un), WY = 745, stare = clamp(k1);
    if (k2 > 0.01) { g.beginPath(); for (let i = 0; i <= 48; i++) { const a = (i / 48) * TAU, r = k2 * (242 + 24 * Math.sin(a * 5 + 1) + 16 * Math.sin(a * 9)); const x = 540 + Math.cos(a) * r * 1.02, y = WY + Math.sin(a) * r * 0.94; i ? g.lineTo(x, y) : g.moveTo(x, y); } fill("#FF6FB1"); [[-150, 70], [-40, 96], [90, 60], [170, 84]].forEach(([x, h]) => rect(540 + x * k2, WY + 150 * k2, 24, (h + 40) * k2, "#FF6FB1", 12)); for (let i = 0; i < 9; i++) circ(540 + (rnd(i) - 0.5) * 420 * k2, WY + (rnd(i * 3) - 0.5) * 400 * k2, 13 * k2, "#FFD23C"); }
    const win = (x, y, w, h, who, o, c = "#FFE08A") => { rect(x - w / 2 - 16, y - h / 2 - 16, w + 32, h + 32, "#FFF6E3", 8); clip(() => box(x - w / 2, y - h / 2, w, h, 4), () => { rect(x - w / 2, y - h / 2, w, h, c); rect(x - w / 2, y - h / 2, w, 30, "rgba(0,0,0,.08)"); if (who) bird(who, x, y + h / 2 + 24, { t, legs: false, air: 0.1, ...o }); }); if (!o || !o.open) line([[x, y - h / 2], [x, y - h / 2]], "#FFF6E3", 8); rect(x - w / 2 - 30, y + h / 2 + 10, w + 60, 22, C.creamS, 6); };
    win(182, WY, 220, 260, "goose", { s: 1.12, f: 1, look: [stare ? 1 : 0.2, 0], shock: 0.8 * stare }); win(898, WY, 220, 260, "king", { s: 1.45, f: -1, look: [stare ? 1 : 0.2, 0], shock: 0.8 * stare }, "#FFD0A8"); [182, 540, 898].forEach((x, i) => win(x, 1420, 220, 220, i === 1 ? null : i ? "goose" : "king", { s: 1.1, f: i ? -1 : 1, look: [stare ? 0.8 : 0.3, stare ? -1 : 0], shock: 0.5 * stare }, i % 2 ? "#5B49C9" : "#FFD98A"));
    const hb = (y) => bird("hornbill", 520, y, { t, s: 1.25, legs: false, air: 0.1, look: t > ASK ? [0.2, 0.9] : [0.7, 0], w: t > ASK ? 1.9 : 0.35 + Math.sin(t * 12) * 0.25 * k1, open: k1 > 0.5 ? 0.4 + 0.3 * Math.sin(t * 12) : 0, lid: 0, shock: 0.7 * hit(t, ASK, 0.8) });
    if (k1 < 0.05) win(540, WY, 220, 260, null, {}), clip(() => box(430, WY - 130, 220, 260, 4), () => hb(WY + 150)); else at2(540, WY, () => { circ(0, 8, 184, "rgba(27,17,71,.3)"); circ(0, 0, 180, "#FF9F1C"); circ(0, 0, 152, "#8BE4FF"); clip(() => { g.beginPath(); g.arc(0, 0, 152, 0, TAU); }, () => { g.save(); g.translate(-540, -WY); hb(WY + 158); g.restore(); }); for (let i = 0; i < 10; i++) circ(Math.cos((i / 10) * TAU) * 166, Math.sin((i / 10) * TAU) * 166, 8, "#FFF"); }, { s: clamp(k1, 0.3, 1.2) });
    // the letter
    const q = pr(t, ASK + 0.12, 0.35, E.back); if (q > 0) at2(540, lerp(1240, 762, q), () => { rect(-196, -186, 392, 400, "rgba(27,17,71,.35)", 14); rect(-200, -200, 400, 400, "#FFFDF6", 14); rect(-200, -200, 400, 46, C.mint, 14); rect(-200, -176, 400, 22, C.mint); text("TO: THE MANAGEMENT", 0, -166, 30, C.ink); const n = Math.floor(28 * pr(t, ASK + 0.42, INW + 0.35 - ASK - 0.42, E.lin)); const LN = ["May I change", "my windows?"]; let u = n; LN.forEach((s, i) => { text(s.slice(0, Math.max(0, u)), -160, -78 + i * 58, 46, C.ink, { al: "left" }); u -= s.length; }); const sg = pr(t, INW + 0.2, 0.3, E.lin); if (sg > 0) { const P = []; for (let i = 0; i <= 26 * sg; i++) P.push([-150 + i * 7.5, 80 + Math.sin(i * 1.15) * 20 - i * 0.5]); if (P.length > 1) line(P, "#3F6BD9", 6); } line([[-160, 116], [60, 116]], "#CFC9EE", 4); const ok = pr(t, INW + 0.52, 0.22, E.back); if (ok > 0) tick(122, 92, 58, ok); }, { r: -0.03 + 0.02 * Math.sin(t * 3) });
  }

  // ---------- 6. the wall that holds everything up ----------
  const HIT = at("vo06", 3) + 0.05, STOP = at("vo06", 5), HOLD = at("vo06", 8);
  const hammer = (x, y, r, s = 1) => at2(x, y, () => { rect(-9, -190, 18, 200, "#A9572A", 8); rect(-58, -232, 116, 62, "#8FA0D8", 10); rect(-58, -232, 116, 20, "#DDE4FF", 8); rect(-66, -222, 14, 42, "#6F7FC2", 5); rect(52, -222, 14, 42, "#6F7FC2", 5); }, { r, s });
  function knock(t) {
    const z = pr(t, ...Z.tall, E.io), sc = Math.exp(lerp(0, Math.log(0.16), z)), cx = lerp(540, X0 + PX, z), sx = 540, sy = lerp(Y0 + PY, 1004, z), hot = pr(t, HOLD - 0.05, 0.4), sh = hit(t, HIT, 0.5);
    g.fillStyle = "#1A0F55"; g.fillRect(-20, -20, W + 40, H + 40); halo(540, 760, [1150, 900, 660, 430], ["#22146A", "#2B1B80", "#362396", "#432DAC"]); stars(50, 20, 1000, t, 4); circ(880, 620, 62, "#FFE9B8"); circ(902, 604, 54, "#432DAC"); [[90, 110, 250], [220, 80, 340], [850, 100, 230], [980, 90, 330]].forEach(([x, w, h], i) => { rect(x - w / 2, 1004 - h, w, h + 10, i % 2 ? "#3A2896" : "#33228A", 5); for (let r = 0; r < h / 34 - 1; r++) for (let c = 0; c < 3; c++) if ((r * 3 + c * 5 + i) % 4 === 0) rect(x - w * 0.32 + c * w * 0.25, 1022 - h + r * 34, w * 0.14, 14, "#FFD98A", 2); });
    if (z > 0) { g.save(); g.globalAlpha *= clamp(z * 3); soil(t, ["#2C8C7A", "#1C6660", "#2F1A74", "#22115A"]); g.restore(); }
    at2(sx, sy, () => { g.translate(-cx, -(Y0 + PY)); const N = z > 0 ? 4 : 1; const wob = (r) => (r < 0 ? Math.sin(t * 7 + r * 0.5) * 9 * -r * hot * (z > 0.6 ? 1 : 0) : 0);
      for (let r = 1; r >= -N; r--) { const last = r === 1; if (last && z > 0.3) continue; const y = Y0 + r * PY; g.save(); g.translate(wob(r), 0); rect(X0 - PX * (z > 0 ? 1 : 1) - HW, y - HW, PX * 4 + 2 * HW, PY + 2 * HW, CON); if (z < 0.4) { specks(-100, y - 24, 1300, 48, 40, 5 + r); }
        for (let c = -1; c < 3; c++) { const x = X0 + c * PX + HW, inn = r === 0 && (c === 0 || c === 1); room(x, y + HW, r === 1 ? NIGHT : inn ? TEAL : z > 0 ? PALS[mod(c * 5 + r * 3 + 7, 6)] : NIGHT); if (r < 0 && z > 0) { const k = mod(c * 2 + r, 3); bird(["king", "goose", "hornbill"][k], x + 200, y + FL - 14, { t: t + c + r, s: k ? 2.2 : 2.8, legs: false, air: 0.1, look: [0.2, 1], shock: hot, w: hot ? 0.3 + Math.sin(t * 20 + c) * 0.6 : 1.9, open: hot }); } if (r === 0 && c === -1 && z > 0) sofa(x + 210, y + FL - 14, 1.6, C.coral, C.coralS, C.coralL); }
        if (r === -N) { rect(X0 - PX - 70, y - 90, PX * 4 + 140, 66, CONS, 10); [[-300, 5], [1250, 6]].forEach(([x, s]) => tree(x, y - 86, s)); }
        g.restore(); }
      if (z < 0.3) { g.save(); g.globalAlpha *= 1 - clamp(z / 0.3); room(-400, Y0 - PY - HW, NIGHT, 1900, PY); rect(-400, Y0 - HW - 18, 1900, 18, NIGHT[0]); room(-400, Y0 + PY + HW, NIGHT, 1900); g.restore(); } // dark flats above and below: the title and the small print sit on them
      // the wall in question, all the way up
      const gx = X0 + PX; for (let r = 0; r >= -N; r--) { const y = Y0 + r * PY; if (hot > 0) rect(gx - HW - 6 * z * 5 + wob(r), y + (r === 0 ? HW : -HW), 2 * HW + 60 * z, PY - (r === 0 ? HW * 2 : 0), mix(CON, C.coral, hot)); } if (hot > 0.5) for (let i = 0; i < 9; i++) { const y = mod(t * 900 + i * 300, 2700) - 2190 + Y0; if (z > 0.5) poly([[gx - 62, y], [gx + 62, y], [gx, y + 120]], "#FFF"); }
      // cracks
      const cr = pr(t, HIT, 0.2); if (cr > 0) { line([[gx - HW, 742], [gx - 4, 730 - 26 * cr], [gx + 10, 700 - 30 * cr], [gx + HW, 684 - 34 * cr]], "#7A3B12", 7 * cr); line([[gx - HW, 748], [gx + 2, 776 + 20 * cr], [gx + 20, 820 + 20 * cr]], "#7A3B12", 7 * cr); }
      sofa(X0 + 2 * PX - 150, Y0 + FL - 14, 1.05, "#FFB65C", "#E8871A", "#FFE08A"); lamp(X0 + 110, Y0 + HW, 60, t + sh * 3); lamp(X0 + PX + 330, Y0 + HW, 60, t + 1 + sh * 3);
      // the swing: up, hit, up again, and then the second thought
      const a = t < HIT ? lerp(-0.95, 0.62, pr(t, HIT - 0.2, 0.2, E.in)) : lerp(0.62, -0.95, pr(t, HIT + 0.12, 0.45, E.io)), fz = t > STOP; bird("hornbill", 262, Y0 + FL - 14, { t, s: 1.45, look: fz ? [0.3, -1] : [0.9, -0.1], shock: fz ? 0.9 : 0, w: lerp(-0.2, 0.6, (a + 0.95) / 1.57), open: fz ? 0.5 : 0.15, sq: 0.05 * sh }); hat(262, Y0 + FL - 14, 1.45, 1, t); hammer(318, Y0 + FL - 150, a + (fz ? Math.sin(t * 40) * 0.02 : 0), 1.05);
      if (t > HIT && t < HIT + 0.9) for (let i = 0; i < 12; i++) { const u = t - HIT, p = rnd(i) * 2 - 1; circ(gx - 34 - 190 * u * rnd(i * 3), 735 + p * 130 * u + 420 * u * u, (6 + 9 * rnd(i * 7)) * (1 - u / 0.9), i % 2 ? CON : CONS); } if (fz) for (let i = 0; i < 10; i++) { const u = mod(t * 1.1 + rnd(i), 1); circ(120 + rnd(i * 3) * 840, Y0 + HW + u * u * 470, 4 + 5 * rnd(i), "rgba(255,246,227,.8)"); }
    }, { s: sc, sx: sc, sy: sc });
  }

  // ---------- 7. the nail: 5 px = 1 cm ----------
  const CM = 5, PIPE = 768, WIRE = 930, SAFE = PIPE - 30 * CM, XR = at("vo07", 3) - 0.05, MOVE = at("vo07", 6), NAIL = at("vo07", 11) + 0.05, PIC = 372;
  function picture(t) {
    room(-20, 500, AMB, W + 40, 510); rect(-20, 470, W + 40, 30, "#FFF6E3"); rect(-20, -20, W + 40, 490, "#7A3412"); rect(-20, 1010, W + 40, 1000, "#7A3412"); rect(-20, 1010, W + 40, 20, "#FFF6E3"); rect(-20, 1300, W + 40, 700, "#682A0D"); [0, 1, 2, 3, 4, 5, 6].forEach((i) => rect(-60 + i * 180 + (i % 2) * 30, 1470, 172, 26, "#7A3412", 6));
    const k = pr(t, XR, 0.55, E.io), R = 900 * k; if (k > 0) clip(() => { g.beginPath(); g.arc(PIPE + 60, 750, R, 0, TAU); g.rect(0, 0, 0, 0); }, () => clip(() => box(-20, 500, W + 40, 510), () => {
      rect(-20, 500, W + 40, 510, "#23308F"); for (let r = 0; r < 9; r++) for (let c = -1; c < 10; c++) { g.lineWidth = 3; g.strokeStyle = "rgba(160,190,255,.22)"; box(c * 124 + (r % 2) * 62, 500 + r * 60, 120, 56, 4); g.stroke(); }
      const z = pr(t, XR + 0.35, 0.35); g.save(); g.globalAlpha *= 0.62 * z; rect(lerp(PIPE, SAFE, z), 500, lerp(0, WIRE + 30 * CM - SAFE, z), 510, C.coral); g.restore(); if (z > 0) for (let i = 0; i < 12; i++) clip(() => box(lerp(PIPE, SAFE, z), 500, lerp(0, WIRE + 30 * CM - SAFE, z), 510), () => line([[SAFE - 300 + i * 90, 1010], [SAFE + 210 + i * 90, 500]], "rgba(255,255,255,.16)", 16));
      line([[PIPE, 490], [PIPE, 1020]], "#0F7FC4", 36); line([[PIPE, 490], [PIPE, 1020]], "#3EC6FF", 26); for (let i = 0; i < 6; i++) { const y = 500 + mod(t * 220 + i * 90, 540); rect(PIPE - 4, y, 8, 34, "#C9F3FF", 4); } line([[WIRE, 490], [WIRE, 860], [WIRE, 880]], C.yel, 10); for (let i = 0; i < 3; i++) { const y = 500 + mod(t * 420 + i * 130, 370); poly([[WIRE + 5, y - 20], [WIRE - 11, y + 4], [WIRE - 1, y + 4], [WIRE - 5, y + 22], [WIRE + 11, y - 3], [WIRE + 1, y - 3]], "#FFF"); }
    }));
    rect(WIRE - 44, 862, 88, 88, "#FFF6E3", 12); rect(WIRE - 32, 874, 64, 64, "#EFD9BD", 8); [-14, 14].forEach((q) => circ(WIRE + q, 906, 6, C.ink)); // the socket
    // 30 cm, measured
    const m = pr(t, at("vo07", 4) - 0.05, 0.4, E.back) * (1 - pr(t, NAIL + 0.5, 0.2)); if (m > 0) at2(PIPE, 950, () => { const L = -30 * CM * m; line([[0, 0], [L, 0]], C.cream, 8); [0, L].forEach((q) => line([[q, -20], [q, 20]], C.cream, 8)); at2(L / 2, -42, () => tag("30 cm", 0, 0, 38, C.cream, C.ink), { s: m }); });
    // the frame, the nail, the bird
    const mv = pr(t, MOVE, 0.65, E.io), x = lerp(PIPE, PIC, mv), bad = t > XR + 0.4 && mv < 0.6, hung = t > NAIL, sw = hung ? 0.12 * Math.exp(-(t - NAIL) * 4) * Math.sin((t - NAIL) * 18) : 0; circ(x, 560, 9, "#DDE4FF"); line([[x, 560], [x, 560]], "#8FA0D8", 14);
    at2(x, 562, () => { const y0 = 56 + (hung ? 0 : 26 + Math.sin(t * 10) * 3); line([[-104, y0], [0, hung ? 0 : y0 - 40], [104, y0]], "#DDE4FF", 5); rect(-150, y0, 300, 224, "#A9572A", 12); rect(-138, y0 + 12, 276, 200, C.yel, 8); clip(() => box(-122, y0 + 28, 244, 168, 4), () => { rect(-122, y0 + 28, 244, 168, "#6A3FC4"); circ(0, y0 + 120, 96, "#7F56DA"); bird("goose", -14, y0 + 250, { t: 1, s: 0.98, legs: false, air: 0.1, look: [0.6, -0.1], blink: 0 }); crown(18, y0 + 64, { s: 0.36, r: 0.1, t: 0.6 }); }); }, { r: sw });
    const wk = mv > 0 && mv < 1; bird("hornbill", x - lerp(290, 244, mv), 1012, { t, s: 1.12, f: 1, look: hung ? [0.8, -0.6] : bad ? [0.8, -0.3] : [0.7, -0.6], shock: bad ? 0.8 : 0, w: hung ? 0.4 + Math.sin(t * 12) * 0.25 : 0.1, air: wk ? 16 * Math.abs(Math.sin(t * 16)) : 0, open: hung ? 0.5 : 0 });
    const no = pr(t, XR + 0.45, 0.22, E.back) * (1 - pr(t, MOVE, 0.15)); if (no > 0) at2(PIPE + 170, 588, () => { circ(0, 0, 46, "#FFF"); circ(0, 0, 40, C.coralS); [[-1, 1], [1, 1]].forEach(([a, b]) => line([[-16 * a, -16 * b], [16 * a, 16 * b]], "#FFF", 11)); }, { s: no }); const ok = pr(t, NAIL + 0.1, 0.22, E.back); if (ok > 0) tick(PIC + 172, 588, 46, ok);
  }

  // ---------- fixed on screen: titles, small print, the ask ----------
  function button(t) {
    const f = at("vo09", 0), n = at("vo09", 1), m = at("vo09", 2), tap = fin("vo09") + 0.04, gone = 1 - pr(t, F - 0.5, 0.2, E.in), k = pr(t, f - 0.05, 0.4, E.back) * gone, p1 = hit(t, tap, 0.35); if (k <= 0) return;
    at2(540, 332, () => { rect(-352, -62, 704, 142, "#8E2340", 44); at2(0, 12 * p1, () => { rect(-352, -74, 704, 138, C.coral, 44); rect(-328, -65, 656, 18, "rgba(255,255,255,.22)", 9); text("Follow senanghomes", 0, 20, 66, "#FFF", { sh: C.coralS }); }); }, { s: 0.92 * k * (1 + 0.04 * hit(t, n, 0.4)) });
    const q = pr(t, m - 0.05, 0.35, E.back) * gone; if (q > 0) at2(540, 426, () => text("for more information like this", 0, 14, 44, C.cream, { sh: C.ink }), { s: q });
  }
  function heads(t) {
    const one = (a, b, s, size, c, sub, sc, { p = 0, ss = 50, sa = a } = {}) => { if (t < a - 0.05 || t >= b) return; const k = a <= 0 ? 1 : pr(t, a - 0.05, 0.3, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in), u = a <= 0 ? 1 : pr(t, sa - 0.05, 0.3, E.back); at2(540, ss > 70 ? 326 : 346, () => text(s, 0, 28, size, c, { sh: C.ink }), { s: k * o * (1 + 0.16 * p) }); if (sub && u > 0) at2(540, ss > 70 ? 428 : 430, () => text(sub, 0, 14, ss, sc, { sh: C.ink }), { s: u * o }); };
    const w = (v, i) => at(v, i) - 0.02, A = C.cream, Y = C.yel;
    if (t > F - 0.36) return one(F - 0.31, 99, "YOU OWN HALF", 112, A, "OF THIS WALL", Y, { ss: 104 });
    one(0, w("vo01", 6), "YOU OWN HALF", 112, A, "OF THIS WALL", Y, { ss: 104, p: 0.2 * hit(t, at("vo01", 2), 0.4) }); one(w("vo01", 6) + 0.03, w("vo02", 0) - 0.03, "THE OTHER HALF?", 96, A, "YOUR NEIGHBOUR'S", C.coralL, { ss: 88, sa: w("vo01", 7) });
    one(w("vo02", 0), w("vo02", 8) - 0.05, "YOUR CONDO ENDS", 94, A, "IN THE MIDDLE", Y, { ss: 100, sa: w("vo02", 5) }); const mw = t < w("vo02", 13) ? "THE WALLS" : t < w("vo02", 16) ? "THE FLOOR" : "THE CEILING", ma = t < w("vo02", 13) ? w("vo02", 11) : t < w("vo02", 16) ? w("vo02", 13) : w("vo02", 16); one(w("vo02", 8), Z.fall[0] + 0.12, "THE MIDDLE OF", 94, A, mw, Y, { ss: 104, sa: ma });
    one(w("vo03", 0) + 0.1, w("vo03", 6), "WHAT DID YOU BUY?", 92, A); one(w("vo03", 6) + 0.03, Z.slot[0] + 0.15, "A BOX OF AIR", 132, Y, null, null, { p: 0.5 * hit(t, at("vo03", 9), 0.4) });
    one(w("vo04", 0), Z.out[0] + 0.12, "OUTSIDE THE BOXES?", 86, A, "IT'S ALL SHARED", C.mint, { ss: 92, sa: SHARE }); one(Z.out[0] + 0.38, Z.face[0] + 0.12, "THE OUTSIDE HALF?", 90, A, "SHARED TOO", C.mint, { ss: 100, sa: w("vo05", 4) });
    one(w("vo05", 7), w("vo05", 9), "NEW WINDOWS?", 112, A); one(w("vo05", 9) + 0.02, w("vo05", 11), "NEW COLOUR?", 116, "#FFB8DA"); one(w("vo05", 11) + 0.02, Z.knock[0] + 0.12, "ASK FIRST,", 118, Y, "IN WRITING", A, { ss: 100, sa: w("vo05", 13), p: 0.5 * hit(t, ASK, 0.4) });
    one(w("vo06", 0), w("vo06", 5), "KNOCK IT DOWN?", 102, A, null, null, { p: 0.4 * hit(t, HIT, 0.4) }); one(w("vo06", 5) + 0.02, w("vo06", 8), "ASK FIRST, TOO", 106, Y); one(w("vo06", 8) + 0.02, Z.pic[0] + 0.12, "IT MAY HOLD UP", 102, A, "THE BUILDING", C.coralL, { ss: 104, sa: w("vo06", 13) });
    one(w("vo07", 0), w("vo07", 3), "HANGING A PICTURE?", 86, A); one(w("vo07", 3) + 0.02, Z.back[0] + 0.12, "STAY 30 CM AWAY", 98, Y, "from hidden pipes and wires", A, { ss: 52, sa: w("vo07", 7), p: 0.3 * hit(t, at("vo07", 4), 0.4) });
    one(w("vo08", 0), Z.home[0] + 0.12, "YOUR BOX.", 124, Y, "EVERYBODY'S BUILDING", C.cream, { ss: 80, sa: w("vo08", 2) });
  }
  const NOTES = [
    [0.25, at("vo02", 0) - 0.15, ["Condos and flats, Peninsular Malaysia,", "unless your building's plans say otherwise."]],
    [at("vo02", 0), Z.fall[0], ["Strata Titles Act 1985, section 13(3):", "“the centre of the floor, wall or ceiling”"], 660],
    [Z.fall[0] + 0.45, Z.slot[0], ["On paper, your home is the space inside those lines.", "A parking bay or a store can come with it."]],
    [Z.slot[0] + 0.75, Z.out[0], ["The law calls it common property.", "The building's management looks after it."]],
    [Z.out[0] + 0.55, Z.face[0], ["Outside wall, cut open."], 830],
    [Z.face[0] + 0.4, Z.knock[0], ["Strata by-laws 11, 28 and 29 (2015).", "Some changes need the city council's approval too."]],
    [Z.knock[0] + 0.4, Z.pic[0], ["Strata by-law 27: any renovation needs written approval,", "and must not weaken what holds the building up."]],
    [Z.pic[0] + 0.4, Z.back[0], ["Strata by-law 29: nails, screws and drilling. Drawn to scale.", "Not sure where they run? Ask the management for the plans."]],
  ];
  function note(t) { NOTES.forEach(([a, b, ls, x = 540]) => { if (t < a || t > b + 0.1) return; g.save(); g.globalAlpha *= pr(t, a, 0.25) * (1 - pr(t, b, 0.1)); ls.forEach((s, i) => text(s, x, 1230 + i * 34, 27, C.cream, { sh: "rgba(10,2,40,.75)", d: 2 })); g.restore(); }); }

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  const last = (t) => wide(t, { lights: at("vo08", 2) });
  function world(t) {
    if (t < Z.slot[0]) return home(t);
    if (t < Z.out[0]) return boxes(t);
    if (inside(t, Z.out)) { const k = pr(t, ...Z.out, E.io); return nest(() => boxes(t), () => outside(t), { x: SLOT[0] - 560 * K, y: SLOT[1] - Y0 * K, w: W * K }, k, pr(k, 0.05, 0.4), 3); }
    if (t < Z.face[0]) return outside(t);
    if (inside(t, Z.face)) return push(() => outside(t), () => facade(t), pr(t, ...Z.face, E.io), -1, 0);
    if (t < Z.knock[0]) return facade(t);
    if (inside(t, Z.knock)) return push(() => facade(t), () => knock(t), pr(t, ...Z.knock, E.io), 0, 1);
    if (t < Z.pic[0]) return knock(t);
    if (inside(t, Z.pic)) return push(() => knock(t), () => picture(t), pr(t, ...Z.pic, E.io), 1, 0);
    if (t < Z.back[0]) return picture(t);
    if (inside(t, Z.back)) return push(() => picture(t), () => last(t), pr(t, ...Z.back, E.io), 0, -1);
    if (t < Z.home[0]) return last(t);
    if (inside(t, Z.home)) { const k = pr(t, ...Z.home, E.io); return nest(() => last(t), () => home(t - F, true), { x: SLOT[0] - X0 * K, y: SLOT[1] - Y0 * K, w: W * K }, k, pr(k, 0.05, 0.35), 2); }
    return home(t - F, true); // time below zero runs into the first frame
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
