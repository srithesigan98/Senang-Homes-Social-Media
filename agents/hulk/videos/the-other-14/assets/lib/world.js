// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers, birds, crown and building come from who-builds-best (part 1).
// Fourteen lost points jump off a score -> a door, then 200 of them -> ten strips of wall -> a hundred tiles -> the painter who is too late -> 3,500 rooms, 600 lit -> one dark flat -> key day -> home, loops.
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
  const hat = (x, y, s, f, t, air = 0) => at2(x, y - air, () => at2(2, -168, () => { rect(-50, -8, 96, 13, C.yelS, 6); g.beginPath(); g.arc(-4, -4, 38, Math.PI, 0); g.closePath(); fill(C.yel); g.beginPath(); g.arc(-4, -4, 38, -Math.PI / 2.6, 0); g.lineTo(8, -4); g.closePath(); fill(C.yelS); rect(-11, -46, 14, 40, C.yelL, 6); }, { r: -0.2 }), { sx: s * f * (1 + Math.sin(t * 2.6 + 6.5) * 0.012 * 0.7), sy: s * (1 - Math.sin(t * 2.6 + 6.5) * 0.012) });
  const tick = (x, y, r, k) => at2(x, y, () => { circ(0, 4, r, "rgba(27,17,71,.35)"); circ(0, 0, r, "#FFF"); circ(0, 0, r * 0.86, C.mintS); line([[-r * 0.38, r * 0.02], [-r * 0.08, r * 0.32], [r * 0.42, -r * 0.3]], "#FFF", r * 0.2); }, { s: k });
  // ---------- the cut list ----------
  const F = Q.film;
  const Z = { in: [at("vo02", 0) - 0.42, 0.55], all: [at("vo02", 3) - 0.14, 0.6], wall: [at("vo03", 0) - 0.3, 0.42], floor: [at("vo04", 0) - 0.3, 0.42], out: [at("vo05", 0) - 0.4, 0.5], tower: [at("vo06", 0) - 0.12, 0.7], win: [at("vo07", 0) - 0.24, 0.75], home: [at("vo09", 0) - 0.42, 0.55] };

  // ---------- facts, drawn to scale (sources in SCRIPT.md) ----------
  const LOST = 14, DOORS = 200, JAM = [43, 88, 157]; // 98.5% of door checks passed on working: 197 of 200
  const BAD = [0, 1, 3, 4, 6, 7, 9]; // 71.0% of inside-wall finish checks failed: 7 strips of 10
  const pick = (n, of, seed) => new Set([...Array(of).keys()].sort((a, b) => rnd(a * 1.37 + seed) - rnd(b * 1.37 + seed)).slice(0, n));
  const HOLLOW = 37; // 37.0% of floor checks failed the tap test: 37 tiles of 100
  const ROOMS = 3500, SEEN = 600; // example project, 500 homes x 7 rooms; the standard checks 600 at most

  // ---------- the runaways: one lost point each ----------
  function pip(x, y, o = {}) { // x, y = between its feet
    const { t = 0, r = 21, f = 1, run = 0, look = [0, 0], shock = 0, a = 1, sq = 0, rot = 0, i = 0, dizzy = 0, smile = 1 } = o, st = run ? Math.sin(t * 26 + i * 1.9) : 0, hop = run ? Math.abs(st) * r * 0.3 : 0, c = mod(t + i * 0.77, 2.7);
    at2(x, y - hop, () => {
      [-1, 1].forEach((s) => { const k = run ? st * s * r * 0.5 : 0; line([[s * r * 0.36, -r * 0.45], [s * r * 0.36 + k, -2]], C.ink, r * 0.2); line([[s * r * 0.36 + k, -2], [s * r * 0.36 + k + r * 0.26, -2]], C.ink, r * 0.2); });
      [-1, 1].forEach((s) => line([[s * r * 0.86, -r * 1.3], [s * r * 1.32, -r * (1.3 + (run || shock ? 0.55 : -0.35) + st * s * 0.3)]], C.coralS, r * 0.2));
      circ(0, -r * 1.35, r * 1.04, C.ink); circ(0, -r * 1.35, r * 0.95, C.coralS); circ(-r * 0.09, -r * 1.42, r * 0.84, C.coral); ell(-r * 0.4, -r * 1.98, r * 0.26, r * 0.13, "#FFB3A6", -0.6);
      const q = r * 0.25, cy = -r * 0.86; line([[-q, cy - q], [q, cy + q]], "#FFF", r * 0.2); line([[q, cy - q], [-q, cy + q]], "#FFF", r * 0.2);
      if (dizzy) [-1, 1].forEach((s) => { const e = r * 0.15, ex = s * r * 0.34, ey = -r * 1.66; line([[ex - e, ey - e], [ex + e, ey + e]], C.ink, r * 0.13); line([[ex + e, ey - e], [ex - e, ey + e]], C.ink, r * 0.13); });
      else { const b = { look, shock, lid: 0, blink: c < 0.13 ? Math.sin((c / 0.13) * Math.PI) : 0 }; [-1, 1].forEach((s) => eye(s * r * 0.34 + r * 0.06, -r * 1.66, r * 0.29, b, C.coral)); }
    }, { sx: f * (1 + sq * 0.7), sy: 1 - sq, r: rot, a });
  }

  // ---------- the street ----------
  const BX = 612, BW = 288, BH = 366, RF = GY - BH - 34 * (BW / 250) + 3, DOOR = BX, SX = 212, SY = 640, SW = 304, SH = 196;
  const J = [...Array(LOST).keys()].map((i) => 0.02 + (i / (LOST - 1)) * (at("vo01", 3) - 0.1)), RUN = (i) => 0.62 + i * 0.052, SLAM = at("vo01", 10) - 0.02;
  const HOME = at("vo09", 4) - F, BACK = at("vo10", 2) - F, C0 = at("vo10", 0) - 0.06 - F, CLIMB = (i) => C0 + i * 0.125; // the end of the film runs in time below zero
  const spot = (i) => { const row = i < 7 ? 1 : 0, c = 6 - (i % 7); return [SX - 126 + c * 42, SY - row * 40 + 1]; }; // the top row jumps first, from the right
  const ARC = 0.42, land = (i) => 392 + (i % 3) * 14;
  function runaway(i, t) { // null = inside the building
    const [sx, sy] = spot(i);
    if (t >= J[i]) { const u = t - J[i]; if (u < ARC) { const k = u / ARC; return { x: lerp(sx, land(i), k), y: lerp(sy, GY + 6, k * k) - 130 * k * (1 - k), rot: k * TAU * 0.5 * (i % 2 ? 1 : 2), shock: 0.6, f: 1 }; } const k = clamp((u - ARC) / RUN(i)); return k >= 1 ? null : { x: lerp(land(i), DOOR + 4, k), y: GY + 6, run: 1, f: 1, s: 1 - 0.35 * clamp((k - 0.88) / 0.12), a: 1 - clamp((k - 0.95) / 0.05) }; }
    if (t >= 0) return { x: sx, y: sy, look: [0.6, 0.4], sq: 0.12 * Math.max(0, Math.sin((t - J[i]) * 9 + 1)) };
    const u = t - CLIMB(i); if (u < 0) return null; const R = 0.5; if (u < R) { const k = u / R; return { x: lerp(DOOR, land(i), k), y: GY + 6, run: 1, f: -1, s: lerp(0.65, 1, clamp(k / 0.12)), a: clamp(k / 0.05) }; }
    if (u < R + ARC) { const k = (u - R) / ARC; return { x: lerp(land(i), sx, k), y: lerp(GY + 6, sy, k * (2 - k)) - 90 * k * (1 - k), f: -1, shock: 0.3 }; }
    const cr = clamp((t + 0.24) / 0.24); return { x: sx, y: sy, look: [t > -0.6 ? 0.6 : Math.sin(t * 5 + i), t > -0.6 ? 0.4 : 0], sq: 0.2 * hit(t, CLIMB(i) + R + ARC, 0.35) + (t > -0.24 ? 0.12 * Math.max(0, Math.sin((t - J[i]) * 9 + 1)) * cr : 0) };
  }
  const score = (t) => (t < 0 ? 86 + [...Array(LOST).keys()].filter((i) => t >= CLIMB(i) + 0.5 + ARC).length : 100 - J.filter((j) => t >= j).length);
  function board(t, n, o = {}) { // n may sit between two numbers: the drum rolls
    [-104, 104].forEach((x) => { rect(SX + x - 11, SY + SH - 10, 22, GY - SY - SH + 18, C.navyS, 4); rect(SX + x - 11, SY + SH - 10, 9, GY - SY - SH + 18, C.navyL, 4); });
    at2(SX, SY + SH / 2, () => { rect(-SW / 2 - 4, -SH / 2 + 6, SW + 8, SH + 6, "rgba(20,10,60,.3)", 26); rect(-SW / 2, -SH / 2, SW, SH, C.ink, 24); rect(-SW / 2 + 8, -SH / 2 + 8, SW - 16, SH - 16, C.navy, 18);
      rect(-SW / 2 + 8, -SH / 2 + 8, SW - 16, 42, C.coral, 14); rect(-SW / 2 + 8, -SH / 2 + 34, SW - 16, 16, C.coral); text("SCORE OUT OF 100", 0, -SH / 2 + 40, 27, "#FFF");
      clip(() => box(-SW / 2 + 8, -SH / 2 + 50, SW - 16, SH - 58, 14), () => { const lo = Math.floor(n), fr = n - lo; [[lo, fr], [lo + 1, fr - 1]].forEach(([v, d]) => { if (Math.abs(d) < 0.99) text(String(v), 0, 74 + d * 140, 142, C.cream, { sh: "#14103F" }); }); rect(-SW / 2, -SH / 2 + 50, SW, 10, "rgba(10,5,40,.35)"); });
    }, { r: o.r || 0, s: 1 + (o.p || 0) });
  }
  const FAR = [[-10, 205, 430, "#5A49C8", "#4536A6"], [392, 150, 300, "#7663E0", "#5C4AC4"], [872, 176, 372, "#7663E0", "#5C4AC4"], [1082, 210, 470, "#5A49C8", "#4536A6"]];
  function block(t, o = {}) { // our building: part 1's flats with a door that opens
    const u = BW / 250; flats(BX, GY, BW, BH, o); at2(BX, GY, () => { const k = clamp(o.door || 0); rect(-24, -78, 48, 78, "#1C0B33", 6); if (k > 0.05) glow(0, -30, 60, "#FFC93C", 0.35 * k); const w = 48 * (1 - 0.8 * k); g.save(); g.translate(-24, 0); poly([[0, -78], [w, -78 - 7 * k], [w, 5 * k], [0, 0]], "#A9572A"); poly([[w * 0.16, -70], [w * 0.84, -70 - 5 * k], [w * 0.84, -46 - 2 * k], [w * 0.16, -46]], "#8E4520"); poly([[w * 0.16, -38], [w * 0.84, -38], [w * 0.84, -8 + 3 * k], [w * 0.16, -8]], "#8E4520"); circ(w - 8 * (1 - 0.7 * k), -38, 4, C.yel); g.restore();
      poly([[-46, -88], [46, -88], [36, -108], [-36, -108]], C.coral); rect(-46, -90, 92, 9, C.coralS, 3); }, { s: u });
  }
  const crownHome = (t) => { // roof -> front door on "home", and back up before the film starts again
    const A = [BX, RF, 1.12], B = [DOOR, GY - 88 * (BW / 250) - 18, 0.6], a = HOME - 0.5; if (t >= 0 || t < a) return [...A, 0, 0];
    if (t < BACK) { const k = clamp((t - a) / 0.5); return [lerp(A[0], B[0], k) + Math.sin(k * Math.PI) * 190, lerp(A[1], B[1], k * k) - 70 * Math.sin(k * Math.PI), lerp(A[2], B[2], k), k * TAU, hit(t, HOME + 0.02, 0.35)]; }
    const k = clamp((t - BACK) / 0.6); return [lerp(B[0], A[0], k) + Math.sin(k * Math.PI) * 190, lerp(B[1], A[1], k * (2 - k)) - 70 * Math.sin(k * Math.PI), lerp(B[2], A[2], k), TAU * (1 - k), hit(t, BACK + 0.62, 0.35)];
  };
  // mode: "open" the escape, "fix" the painter, "end" the way home (t below zero)
  function street(t, mode) {
    const end = mode === "end", fix = mode === "fix", inn = [...Array(LOST).keys()].map((i) => (fix ? null : runaway(i, t))), busy = inn.some((p) => p && p.run);
    day(SKY1, [905, 612]); [[90, 560, 0.7, 9], [980, 640, 0.62, -8], [430, 560, 0.42, 6]].forEach(([x, y, s, v]) => cloud(x + v * (fix ? t - 16 : t), y, s, "rgba(255,255,255,.9)"));
    [[60, 130], [250, 210], [520, 150], [735, 200], [960, 150]].forEach(([x, h], i) => rect(x, GY - h, 84, h + 20, i % 2 ? "#5FA8F0" : "#6DB4F5", 6));
    FAR.forEach(([x, w, h, m, s], i) => { rect(x - w / 2, GY - h, w, h + 20, m, 8); rect(x + w / 2 - w * 0.24, GY - h, w * 0.24, h + 20, s, 8); for (let r = 0; r < Math.floor((h - 60) / 38); r++) for (let c = 0; c < 4; c++) rect(x - w * 0.4 + c * w * 0.2, GY - h + 40 + r * 38, w * 0.12, 20, (r * 3 + c + i) % 4 === 1 ? "#FFE9A8" : "#36288C", 2); });
    soil(t); [[52, 0.85], [420, 0.7], [1030, 0.95]].forEach(([x, s]) => tree(x, GY + 4, s));
    const seam = end ? pr(t, -0.5, 0.45, E.io) : 0, slam = fix ? 0 : hit(t, SLAM, 0.5) * (t >= 0 ? 1 : 0), door = fix ? 0 : end ? pr(t, C0 - 0.25, 0.2) * (1 - pr(t, CLIMB(13) + 0.35, 0.2, E.in)) : pr(t, J[0] + ARC, 0.2) * (1 - pr(t, SLAM - 0.12, 0.12, E.in)), cr = crownHome(t);
    const ST = at("vo05", 5), SA = at("vo05", 7), LA = at("vo05", 2), P = Z.out[0] + 0.25, pk = clamp((t - P - 0.25) / (LA + 0.1 - P));
    block(t, { door, sq: 0.07 * slam + 0.05 * (end ? hit(t, HOME, 0.4) + hit(t, BACK + 0.62, 0.4) : 0), look: fix ? (t < LA + 0.3 ? [0.7, 0.6] : [-0.9, 0.1]) : end ? (t < C0 ? [0, 0.9] : [-0.9, lerp(0.2, 0.4, seam)]) : t < SLAM ? [-0.9, 0.4] : [Math.sin(t * 11) * 0.9, 0.3], shock: 0.7 * slam + (busy ? 0.4 : 0), open: busy || slam > 0.1 ? 0.7 : 0, mood: end ? lerp(1, 0.2, seam) : 0.2, blink: blink(t, 0.8) });
    if (fix) { // the stain, and the painter who is too late
      const x = BX + 104, y = GY - BH + 92; circ(x, y, 24, "#8A5A2B"); circ(x + 18, y + 14, 12, "#8A5A2B"); circ(x - 17, y + 15, 9, "#8A5A2B"); rect(x - 7, y + 10, 9, 34, "#8A5A2B", 5);
      g.save(); g.beginPath(); g.rect(x - 36, y - 44, 72, 104 * pk); g.clip(); rect(x - 36, y - 44, 72, 104, "#FFE3B4", 10); g.restore(); if (t > LA + 0.12) [[-44, -40], [40, -52], [48, 36]].forEach(([a, b], i) => { const q = clamp((t - LA - 0.12 - i * 0.08) / 0.5); if (q > 0 && q < 1) at2(x + a, y + b, () => poly([[0, -17], [4, -4], [17, 0], [4, 4], [0, 17], [-4, 4], [-17, 0], [-4, -4]], "#FFF"), { s: Math.sin(q * Math.PI), r: q * 2 }); });
      const proud = pr(t, LA + 0.15, 0.25, E.back), sad = pr(t, SA, 0.35), gx = keys(t, [[0, 1190], [Z.out[0], 838, 0.6]], E.out), ry = lerp(y - 40, y + 56, pk);
      if (t < LA + 0.25) { line([[gx - 26, GY - 74], [x + 46, ry + 34], [x + 46, ry], [x + 34, ry]], C.navyL, 8); } at2(t < LA + 0.25 ? x : gx - 80, t < LA + 0.25 ? ry : GY - 40, () => { rect(-40, -15, 80, 30, C.yelS, 13); rect(-40, -15, 80, 12, C.yelL, 6); }, { r: t < LA + 0.25 ? 0 : 1.4 });
      bird("goose", gx, GY + 10, { t, s: 0.82, f: -1, look: [proud > 0.5 ? 0.9 : 0.5, sad > 0.3 ? 0.9 : -0.1], w: sad > 0.3 ? 1.9 : proud > 0.5 ? 0.3 + Math.sin(t * 18) * 0.3 : 0.2, open: proud > 0.5 && sad < 0.3 ? 0.6 : 0, lid: 0.45 * sad, sq: 0.1 * sad }); rect(944, GY - 34, 58, 44, C.navyL, 6); rect(938, GY - 40, 70, 12, C.yel, 5);
      // the number tries to move, and cannot
      const roll = 0.34 * pr(t, LA + 0.35, ST - LA - 0.4, E.out) * (t < ST ? 1 : Math.max(0, 1 - (t - ST) / 0.09)); board(t, 86 + roll, { r: 0.03 * Math.sin(t * 40) * hit(t, ST, 0.5), p: 0.06 * hit(t, SA, 0.4) });
      const lk = pr(t, SA - 0.16, 0.18, E.in); if (lk > 0) at2(SX + 112, lerp(SY - 90, SY + SH - 22, lk), () => { g.beginPath(); g.arc(0, -32, 25, Math.PI, 0); g.lineTo(25, -8); g.moveTo(-25, -32); g.lineTo(-25, -8); g.lineWidth = 12; g.strokeStyle = "#D9D3F5"; g.stroke(); rect(-42, -16, 84, 66, C.yelS, 12); rect(-42, -16, 84, 56, C.yel, 12); circ(0, 8, 9, C.ink); rect(-4, 8, 8, 20, C.ink, 3); }, { sq: 0, sy: 1 - 0.2 * hit(t, SA + 0.02, 0.3), sx: 1 + 0.2 * hit(t, SA + 0.02, 0.3) });
      crown(BX, RF, { s: 1.12, t }); return;
    }
    const wob = !end && busy ? Math.sin(t * 24) * 0.06 : 0.16 * slam * Math.sin(t * 30);
    board(t, score(t), { p: 0.03 * Math.max(...J.map((j) => hit(t, j, 0.2)), ...(end ? inn.map((_, i) => hit(t, CLIMB(i) + 0.5 + ARC, 0.2)) : [0])) });
    at2(cr[0], cr[1], () => crown(0, 0, { r: cr[3] + wob, t }), { sx: cr[2] * (1 + 0.2 * cr[4]), sy: cr[2] * (1 - 0.2 * cr[4]) }); if (end) confetti(t, HOME + 0.02, DOOR, GY - 130, 34, { vx: 420, vy: 620, seed: 5, life: 1.1 });
    const pl = (d) => inn.reduce((m, p) => (p && p.run ? (d < 0 ? Math.min(m, p.x) : Math.max(m, p.x)) : m), d < 0 ? 999 : 0), eyeAt = busy ? [0.9, 0.2] : [0.6, end && t > C0 ? lerp(-0.5, -0.1, seam) : -0.1];
    bird("hornbill", 968, GY + 10, { t, s: 0.92, f: -1, look: eyeAt, shock: busy ? 0.4 : 0, open: slam > 0.1 || busy ? 0.5 : 0, w: busy ? 0.5 + Math.sin(t * 22) * 0.6 : 1.7 }); hat(968, GY + 10, 0.92, -1, t);
    bird("king", 792, GY + 12, { t, s: 0.72, f: -1, look: end && t < C0 ? [0.8, -0.3] : [0.9, 0.1], shock: busy ? 0.5 : 0, w: end && t > HOME && t < HOME + 1 ? 0.6 + Math.sin(t * 24) : 1.9, air: end ? 26 * Math.abs(Math.sin((t - HOME) * 8)) * (t > HOME ? clamp(1.1 - (t - HOME)) : 0) : 0 });
    inn.forEach((p, i) => { if (p) at2(p.x, p.y, () => pip(0, 0, { t, i, ...p, x: 0, y: 0 }), { s: p.s || 1 }); if (p && p.run && (i + Math.floor(t * 12)) % 3 === 0) circ(p.x - p.f * 30, GY + 2, 7, "rgba(255,255,255,.45)"); });
    if (slam > 0.25 && t > SLAM) [-1, 1].forEach((s) => [0, 1, 2].forEach((q) => line([[DOOR + s * (44 + 10 * q), GY - 88 + q * 34], [DOOR + s * (70 + 14 * q), GY - 100 + q * 38]], "#FFF", 6)));
  }

  // ---------- two hundred doors ----------
  const CW = 50, CH = 56, X0 = 40, Y0 = 498, D0 = 109, DP = [X0 + 9.5 * CW, Y0 + 6 * CH]; // the first door is number 109
  const SWING = [at("vo02", 0) - 0.02, at("vo02", 1), at("vo02", 2)], swing = (t, a, d = 0.42) => { const k = clamp((t - a) / d); return Math.sin(k * Math.PI) ** 0.8 || 0; };
  function leaf(x, y, w, h, k, c, cs, dark = "#1C0B33") { // y = floor
    rect(x - w / 2 - w * 0.1, y - h - w * 0.1, w * 1.2, h + w * 0.1, C.cream, w * 0.04); rect(x - w / 2, y - h, w, h, dark); const q = w * (1 - 0.82 * k), d = h * 0.05 * k, L = x - w / 2; poly([[L, y - h], [L + q, y - h - d], [L + q, y + d], [L, y]], c);
    [[0.08, 0.46], [0.53, 0.92]].forEach(([a, b]) => poly([[L + q * 0.17, y - h + h * a], [L + q * 0.83, y - h + h * a - d * 0.7], [L + q * 0.83, y - h + h * b + d * 0.5], [L + q * 0.17, y - h + h * b]], cs)); circ(L + q * 0.9, y - h * 0.47, w * 0.05, C.yel);
  }
  function doors(t) {
    const k = pr(t, ...Z.all, E.io), s = Math.exp(Math.log(7) * (1 - k)), wave = at("vo02", 3), P = [lerp(610, DP[0], k), lerp(1016, DP[1], k)];
    g.fillStyle = "#0E6E78"; g.fillRect(-20, -20, W + 40, H + 40); halo(540, 760, [1100, 860, 620], ["#117C84", "#158A90", "#1B9A9B"]);
    at2(P[0], P[1], () => { g.translate(-DP[0], -DP[1]);
      rect(X0 - 16, Y0 - 16, 20 * CW + 32, 10 * CH + 24, "#0A4F5E", 10); rect(X0 - 8, Y0 - 8, 20 * CW + 16, 10 * CH + 8, "#BDEDE3", 5);
      const c0 = k < 0.02 ? 7 : 0, c1 = k < 0.02 ? 12 : 20, r0 = k < 0.02 ? 4 : 0, r1 = k < 0.02 ? 8 : 10;
      for (let r = r0; r < r1; r++) { rect(X0 - 8, Y0 + r * CH, 20 * CW + 16, CH, r % 2 ? "#A9E3D8" : "#BDEDE3"); rect(X0 - 8, Y0 + (r + 1) * CH - 4, 20 * CW + 16, 4, "#5CB8AE"); }
      for (let r = r0; r < r1; r++) for (let c = c0; c < c1; c++) { const n = r * 20 + c, x = X0 + (c + 0.5) * CW, y = Y0 + (r + 1) * CH - 4, jam = JAM.includes(n), a = wave + 0.05 + (Math.abs(c - 9) + Math.abs(r - 5)) * 0.028, me = n === D0, op = me ? Math.max(...SWING.map((q) => swing(t, q))) : jam ? 0.12 * Math.abs(Math.sin(t * 30 + n)) * pr(t, a, 0.1) : swing(t, a, 0.36), done = me ? t > SWING[2] + 0.3 : t > a + 0.2;
        const col = !done ? [C.yel, C.yelS] : jam ? [C.coral, C.coralS] : [C.mint, C.mintS]; leaf(x, y, 32, 45, op, col[0], col[1]);
        if (me && op > 0.2 && k < 0.5) { g.save(); g.beginPath(); g.rect(x - 16 + 32 * (1 - 0.82 * op), y - 45, 32, 45); g.clip(); line([[x + 4, y - 40], [x + 10, y - 3]], "#8E7BB0", 1.4); poly([[x + 5, y - 8], [x + 14, y - 9], [x + 15, y - 1], [x + 6, y - 1]], "#CFC9EE"); g.restore(); }
        if (jam && done) { const q = pr(t, a + 0.2, 0.3, E.back); at2(x + 15, y + 2, () => pip(0, 0, { t, r: 7.4, i: n, f: -1, shock: 0.3 }), { s: q }); } }
      const b = 1 / 7; bird("hornbill", DP[0] - 41, DP[1] - 3, { t, s: 1.16 * b, look: [0.9, 0.1], w: -0.3 + 0.5 * Math.max(...SWING.map((q) => swing(t, q))), open: t > SWING[2] && t < SWING[2] + 0.4 ? 0.7 : 0 }); hat(DP[0] - 41, DP[1] - 3, 1.16 * b, 1, t);
      const tk = pr(t, SWING[2] + 0.3, 0.3, E.back); if (k < 0.6 && tk > 0) tick(DP[0], DP[1] - 26, 8.5, tk);
    }, { s });
    const up = 1 - pr(k, 0.12, 0.4); if (up > 0) { g.save(); g.globalAlpha *= up; g.save(); g.beginPath(); g.rect(-20, -20, W + 40, 656); g.clip(); g.fillStyle = "#0E6E78"; g.fillRect(-20, -20, W + 40, H + 40); halo(540, 760, [1100, 860, 620], ["#117C84", "#158A90", "#1B9A9B"]); g.restore(); rect(-20, 630, W + 40, 26, "#5CB8AE"); rect(-20, 652, W + 40, 6, "#3C948C"); g.restore(); }
    rect(-20, Y0 + 10 * CH + 8, W + 40, 1200, "#0A4F5E"); rect(-20, Y0 + 10 * CH + 8, W + 40, 14, "#2BB3A8"); under(t, 1340, "#0C5C6A", "#084552");
  }
  // the neighbour downstairs: part 1's sleeping goose, less and less asleep
  function under(t, y, m, d, up = 0, bangs = 0, sun = 0) {
    rect(-20, y - 18, W + 40, 18, "rgba(255,255,255,.22)"); rect(-20, y, W + 40, 620, m); rect(130, y + 90, 250, 220, "#24135A", 10); circ(300, y + 160, 26, "#FFE9B8"); circ(290, y + 153, 24, "#24135A"); [[170, 130], [215, 220], [340, 250], [180, 270]].forEach(([x, q]) => circ(x, y + q, 3.5, "#FFF6E3")); if (sun > 0) { g.save(); g.globalAlpha *= sun; rect(130, y + 90, 250, 220, "#8BE4FF", 10); circ(300, y + 160, 30, "#FFF6DC"); cloud(200, y + 230, 0.5, "#FFF"); g.restore(); } g.strokeStyle = C.cream; g.lineWidth = 14; box(130, y + 90, 250, 220, 10); g.stroke(); rect(-20, y + 500, W + 40, 120, d);
    glow(880, y + 220, 240, "#FFE9B8", 0.4); rect(873, y + 170, 14, 330, C.creamS); poly([[820, y + 230], [940, y + 230], [908, y + 140], [852, y + 140]], C.yel); rect(470, y + 350, 330, 90, C.coralS, 26); rect(450, y + 410, 370, 92, C.coral, 22);
    if (up > 0.5) { const q = Math.max(0, Math.sin(bangs)) * 26; line([[590, y + 380], [560, y + 40 - q]], "#B8763A", 11); rect(520, y + 18 - q, 82, 30, C.yelS, 6); }
    bird("goose", 640, y + 424 - 10 * up, { t, s: 0.95, look: up > 0.1 ? [-0.2, -1] : [0.3, 0.6], lid: up > 0.1 ? 0.15 : 0.8, shock: 0, open: up > 0.5 ? 0.5 : 0, w: up > 0.5 ? -1.1 : 1.9, legs: false }); if (up < 0.1) [0, 1, 2].forEach((i) => { const q = mod(t * 0.45 + i / 3, 1); at2(720 + q * 50, y + 220 - q * 110, () => text("z", 0, 0, 34 + q * 26, C.cream), { a: Math.sin(q * Math.PI) }); });
  }

  // ---------- ten strips of wall ----------
  const YES = at("vo03", 4), SEV = at("vo03", 5), FAILD = at("vo03", 10), WY = 540, WB = 1046;
  function wall(t) {
    g.fillStyle = "#4A2A9E"; g.fillRect(-20, -20, W + 40, H + 40); halo(540, 800, [1100, 860, 640], ["#5532B0", "#6240C2", "#7050D2"]); rect(-20, WB, W + 40, 900, "#3A1F86"); rect(-20, WB - 2, W + 40, 22, "#FFF6E3"); rect(-20, WB + 14, W + 40, 8, "#CDBEF0"); rect(-20, 1190, W + 40, 900, "#2E1872"); [[60, 1420], [420, 1420], [780, 1420], [-120, 1560], [240, 1560], [600, 1560], [960, 1560], [60, 1700], [420, 1700], [780, 1700]].forEach(([x, y]) => rect(x, y, 330, 118, "#371E82", 10)); [[395, 1478, 0], [935, 1618, 1.1], [215, 1760, 2]].forEach(([x, y, d]) => { rect(x - 34, y - 26, 68, 52, "#1C0F52", 12); [-1, 1].forEach((q) => eye(x + q * 13, y, 11, { look: [Math.sin(t * 2.2 + d), -0.8], shock: 0, lid: 0, blink: blink(t, d) }, "#1C0F52")); });
    const show = (i) => (i === 1 ? at("vo03", 0) : i === 3 ? at("vo03", 2) : YES + 0.04 + i * 0.05);
    for (let i = 0; i < 10; i++) { const x = 24 + i * 103.2, w = 100, bad = BAD.indexOf(i), p = bad < 0 ? 0 : pr(t, show(i), 0.3, E.back), cx = x + w / 2;
      rect(x, WY, w, WB - WY, i % 2 ? "#FFD25C" : "#FFCB45", 6); rect(x, WY, 9, WB - WY, "#FFE08A", 5); 
      clip(() => box(x, WY, w, WB - WY, 6), () => { if (p <= 0) return;
        if (i === 1) { at2(cx + 2, 642, () => { circ(0, 0, 36, "#9A5B22"); circ(0, 0, 27, "#FFCB45"); circ(30, 24, 11, "#9A5B22"); circ(-26, 34, 7, "#9A5B22"); }, { s: p }); }
        if (i === 3) { const d = 175 * pr(t, show(i), 1.2, E.out); rect(cx - 30, WY - 6, 60, 26, "#C9781A", 12); [[-22, 0.6, 13], [0, 1, 17], [22, 0.42, 12]].forEach(([q, h, r]) => { rect(cx + q - r / 2, WY, r, d * h + 20, "#C9781A", r / 2); circ(cx + q, WY + d * h + 20, r * 0.75, "#C9781A"); }); }
        if (i === 0) at2(cx, 648, () => { rect(-34, -40, 66, 78, "#F2A01E", 6); rect(-22, 22, 66, 42, "#E8931A", 6); }, { s: p }); if (i === 4) for (let q = 0; q < 16; q++) circ(x + 14 + rnd(q + 3) * 74, 590 + rnd(q * 3 + 1) * 125, (3 + rnd(q) * 4) * p, "#B8620A");
        if (i === 6) [0, 1, 2, 3].forEach((q) => line([[x + 16 + q * 20, 588], [x + 24 + q * 20, 588 + 135 * p]], "#E8931A", 6)); if (i === 7) at2(cx, 662, () => { ell(0, 14, 25, 28, "#5A3AB8"); [[-24, -14, -0.5], [-10, -28, -0.15], [6, -30, 0.1], [21, -20, 0.35], [32, 8, 1.1]].forEach(([a, b, r]) => ell(a, b, 7.5, 18, "#5A3AB8", r)); }, { s: p }); if (i === 9) { rect(x, 575, w, 75 * p, "#FFE9A8"); rect(x, 675, w, 62 * p, "#F0AE2C"); }
      }); }
    // the ones they were hiding: peeled corners
    [[0, 0.1], [4, 0.2], [6, 0.32], [9, 0.45]].forEach(([i, d], n) => { const x = 24 + i * 103.2, q = pr(t, YES + d, 0.35, E.back) - pr(t, FAILD + 0.25, 0.25, E.in); if (q <= 0) return; g.save(); g.beginPath(); g.rect(x - 30, WY - 90, 160, 90); g.clip(); pip(x + 50, WY + 66 - 52 * q, { t, i: i + 2, r: 24, look: [Math.sin(t * 6 + n), 0.5], shock: 0.3 * hit(t, SEV, 1) }); g.restore(); });
    BAD.forEach((i, n) => { const a = SEV + n * ((FAILD - SEV + 0.05) / 6), q = pr(t, a - 0.05, 0.2, E.back); if (q > 0) at2(24 + i * 103.2 + 50, 806, () => { circ(0, 5, 44, "rgba(27,17,71,.35)"); circ(0, 0, 44, "#FFF"); circ(0, 0, 38, C.coral); line([[-15, -15], [15, 15]], "#FFF", 10); line([[15, -15], [-15, 15]], "#FFF", 10); }, { s: q * (1 + 0.25 * hit(t, a, 0.25)), r: (rnd(i) - 0.5) * 0.3 }); });
    [2, 5, 8].forEach((i, n) => { const q = pr(t, FAILD + 0.02 + n * 0.05, 0.25, E.back); if (q > 0) tick(24 + i * 103.2 + 50, 806, 40, q); });
    const ey = clamp((t - SEV) / (FAILD - SEV)), wk = lerp(790, 930, pr(t, SEV, 1, E.io)); bird("goose", 150, WB + 40, { t, s: 0.88, look: [0.4, t > YES ? 0.9 : -0.5], lid: t > YES ? 0.4 : 0, w: t > YES ? 1.9 : 0.4 + Math.sin(t * 12) * 0.2, sq: t > YES ? 0.08 : 0 }); rect(226, WB - 4, 66, 48, C.navyL, 6); rect(219, WB - 10, 80, 13, C.yel, 5); line([[262, WB - 6], [286, WB - 66]], "#B8763A", 9); rect(270, WB - 96, 42, 34, C.coral, 6);
    bird("hornbill", wk, WB + 40, { t, s: 1.0, f: -1, look: [0.9, lerp(-0.8, -0.3, ey)], w: 0.1 + Math.sin(t * 16) * 0.25 * (t > SEV ? 1 : 0.2), open: t > YES && t < YES + 0.35 ? 0.8 : hit(t, FAILD, 0.8) }); hat(wk, WB + 40, 1.0, -1, t);
  }

  // ---------- a hundred tiles ----------
  const HOL = pick(HOLLOW - 1, 100, 5); { HOL.delete(42); while (HOL.size < HOLLOW - 1) HOL.add([...Array(100).keys()].find((i) => i !== 42 && i !== 40 && i !== 41 && !HOL.has(i))); [40, 41].forEach((q) => { if (HOL.delete(q)) HOL.add([...Array(100).keys()].find((i) => ![40, 41, 42].includes(i) && !HOL.has(i))); }); HOL.add(42); }
  const TAPS = [at("vo04", 0) + 0.02, at("vo04", 1) + 0.02, at("vo04", 2)], MORE = at("vo04", 3), VH = -401, yv = (v) => VH + 1 / (1 / 963 + (1 / 1487 - 1 / 963) * (v / 10)), FP = (u, v) => [540 + (u - 5) * 102 * ((yv(v) - VH) / 1487), yv(v)];
  function floor(t) {
    g.fillStyle = "#C2476A"; g.fillRect(-20, -20, W + 40, H + 40); halo(540, 600, [1000, 760, 540], ["#CC5273", "#D65F7D", "#E06E88"]); rect(-20, 534, W + 40, 28, "#FFF6E3"); rect(-20, 554, W + 40, 8, "#E9C9C4"); rect(-20, 562, W + 40, 540, "#8E2F58");
    const all = (i) => MORE + 0.05 + (Math.hypot((i % 10) - 2, Math.floor(i / 10) - 4) / 9) * (at("vo04", 7) - MORE);
    for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) { const i = r * 10 + c, m = 0.035, A = [[c + m, r + m], [c + 1 - m, r + m], [c + 1 - m, r + 1 - m], [c + m, r + 1 - m]].map(([u, v]) => FP(u, v)), hol = HOL.has(i), on = hol ? (i === 42 ? pr(t, TAPS[2], 0.18, E.back) : pr(t, all(i), 0.25, E.back)) : 0, jig = hol && t > at("vo04", 7) ? 5 * Math.max(0, Math.sin((t - at("vo04", 7)) * 20 + i)) * hit(t, at("vo04", 7), 1.6) : 0;
      poly(A, on > 0.4 ? "#3A0F36" : (r + c) % 2 ? "#FFF6E3" : "#F5E2D2"); if (!on) { poly([A[0], [lerp(A[0][0], A[1][0], 0.3), A[0][1]], [lerp(A[0][0], A[3][0], 0.3), lerp(A[0][1], A[3][1], 0.3)]], "rgba(255,255,255,.7)"); }
      if (on > 0) { const cx = (A[0][0] + A[2][0]) / 2, cy = (A[0][1] + A[2][1]) / 2, w = A[1][0] - A[0][0], h = A[2][1] - A[1][1]; at2(cx, cy - jig, () => { rect(-w * 0.47, -h * 0.45, w * 0.94, h * 0.9, C.coralS, 7); rect(-w * 0.42, -h * 0.39, w * 0.84, h * 0.78, "#5A0F3A", 6); if (i === 42 || i % 3 === 1) { const o = { look: [Math.sin(t * 4 + i) * 0.8, -0.5], shock: 0.2, lid: 0, blink: blink(t, i * 0.7) }; [-1, 1].forEach((s) => eye(s * w * 0.14, 0, h * 0.2, o, C.coralS)); } }, { s: on }); } }
    // front edge and the flat below
    rect(-20, 1100, W + 40, 90, "#7A2450"); rect(-20, 1098, W + 40, 14, "#FFB7A8"); const up = pr(t, TAPS[1], 0.3), u2 = t > TAPS[2] + 0.25 ? 1 : up * 0.3; rect(-20, 1190, W + 40, 160, "#5E1A42"); under(t, 1340, "#7E2A58", "#561740", u2, (t - TAPS[2]) * 13);
    // tap, tap, tock
    const n = t < TAPS[1] - 0.12 ? 0 : t < TAPS[2] - 0.14 ? 1 : 2, go = keys(t, [[0, 0], [TAPS[1] - 0.16, 1, 0.14], [TAPS[2] - 0.2, 2, 0.16]]), up2 = TAPS.reduce((m, a) => m * (1 - Math.max(0, 1 - Math.abs(t - a) / 0.13)), 1) * (t < TAPS[2] + 0.1 ? 1 : 0.2), tip = FP(0.5 + go, 4.5); tip[1] -= 44 * up2; if (t < TAPS[2] + 0.6) TAPS.forEach((a, i) => { const q = (t - a) / 0.35; if (q > 0 && q < 1) { const p = FP(0.5 + i, 4.5); g.beginPath(); g.ellipse(p[0], p[1], 20 + 60 * q, 9 + 28 * q, 0, 0, TAU); g.lineWidth = 7 * (1 - q); g.strokeStyle = i === 2 ? C.coral : "#5AA2F2"; g.stroke(); } });
    const lab = ["TAP", "TAP", "TOCK"][n], lt = TAPS[n], ls = t > MORE + 0.2 ? 0 : pr(t, lt - 0.02, 0.18, E.back); const hy = 756; line([[92, hy - 74], [lerp(92, tip[0], 0.985), tip[1] - 4]], C.navyL, 9); circ(tip[0], tip[1] - 6, 11, C.yel); bird("hornbill", 58, hy, { t, s: 1.02, look: [0.9, 0.7], w: 0.25 - 0.3 * (1 - up2), open: n === 2 ? 0.7 * hit(t, TAPS[2], 1.4) : 0, shock: n === 2 ? 0.5 * hit(t, TAPS[2], 2) : 0 }); hat(58, hy, 1.02, 1, t);
    if (ls > 0) { const p = FP(0.5 + n, 4.5); tag(lab, p[0] + 34, p[1] - 118, n === 2 ? 58 : 44, n === 2 ? C.coral : C.ink, "#FFF", { s: ls, r: n === 2 ? -0.08 : 0.04 }); }
  }

  // ---------- six hundred rooms ----------
  const TC = 35, TR = 50, PX = 12, PY = 10.1, TX = [92, 568], TT = 494, ROOM = (i) => { const w = i >= TC * TR ? 1 : 0, j = i - w * TC * TR; return [TX[w] + (j % TC) * PX, TT + 6 + Math.floor(j / TC) * PY]; };
  const MINE = TC * TR + 22 * TC + 9, ORDER = [...Array(ROOMS).keys()].filter((i) => i !== MINE).sort((a, b) => rnd(a * 1.37 + 2) - rnd(b * 1.37 + 2)), RANK = new Int32Array(ROOMS).fill(9999); ORDER.forEach((v, k) => (RANK[v] = k));
  const lit = (t) => Math.round(SEEN * pr(t, at("vo06", 6), at("vo06", 9) + 0.12 - at("vo06", 6), E.io));
  function towers(t) {
    g.fillStyle = "#140B45"; g.fillRect(-20, -20, W + 40, H + 40); halo(540, 860, [1100, 880, 660, 460], ["#1A1056", "#211468", "#2A1A7C", "#352290"]); stars(60, 20, 900, t, 3); glow(880, 330, 170, "#FFE9B8", 0.35); [[90, 150], [430, 130], [990, 180]].forEach(([x, h]) => rect(x - 45, GY - h, 90, h + 20, "#2A1A7C", 6));
    const n = lit(t), rise = (w) => pr(t, Z.tower[0] + 0.12 + w * 0.16, 0.8, E.back);
    [0, 1].forEach((w) => { const up = rise(w), dy = (1 - up) * 560; g.save(); g.beginPath(); g.rect(0, 0, W, GY + 4); g.clip(); g.translate(0, dy); const x = TX[w] - 10, bw = TC * PX + 16; rect(x, TT - 8, bw, 540, "#5A49C8", 8); rect(x + bw - 0, TT + 4, 14, 530, "#3A2C9A", 4); rect(x + 60, TT - 26, 90, 22, "#4536A6", 4); rect(x + bw - 130, TT - 18, 60, 14, "#4536A6", 4);
      for (let j = 0; j < TC * TR; j++) { const i = j + w * TC * TR, [a, b] = ROOM(i), on = RANK[i] < n; g.fillStyle = on ? "#FFD84D" : "#2A1C7A"; g.fillRect(a, b, 8.4, 6.6); } g.restore(); });
    soil(t, ["#2C8C7A", "#1C6660", "#2F1A74", "#22115A"]); [[36, 0.8], [540, 0.72], [1052, 0.85]].forEach(([x, s]) => tree(x, GY + 4, s, "#237A66", "#175A50"));
    const q = pr(t, at("vo06", 3), 0.5, E.back), hx = 540 + 0; if (q > 0) { bird("hornbill", hx, GY + 92, { t, s: 0.86 * q, f: Math.sin(t * 3.1) > 0 ? 1 : -1, look: [0.5, -1], w: 0.2 + Math.sin(t * 14) * 0.2, open: 0.3 + 0.3 * Math.sin(t * 15) }); hat(hx, GY + 92, 0.86 * q, Math.sin(t * 3.1) > 0 ? 1 : -1, t); }
  }

  // ---------- the flat nobody looked at, then key day ----------
  const KEY = at("vo08", 2) - 0.03, GIVE = at("vo08", 4) - 0.05, WEAR = at("vo08", 6), KT = [at("vo08", 8), at("vo08", 9) + 0.08, at("vo08", 10)], KD = [at("vo08", 11), at("vo08", 14), at("vo08", 16)], FL = 1006, TW = 106;
  const hatOn = (x, y, s, f, r = 0) => at2(x, y, () => at2(0, 0, () => { rect(-50, -8, 96, 13, C.yelS, 6); g.beginPath(); g.arc(-4, -4, 38, Math.PI, 0); g.closePath(); fill(C.yel); g.beginPath(); g.arc(-4, -4, 38, -Math.PI / 2.6, 0); g.lineTo(8, -4); g.closePath(); fill(C.yelS); rect(-11, -46, 14, 40, C.yelL, 6); }, { r }), { sx: s * f, sy: s });
  function flat(t, dim = true) {
    const on = pr(t, KEY, 0.16), dayk = pr(t, KEY, 0.5, E.io);
    g.fillStyle = "#1787B8"; g.fillRect(-20, -20, W + 40, H + 40); halo(420, 700, [1000, 780, 560, 360], ["#2093C2", "#2BA0CC", "#38AED6", "#48BCE0"]);
    // window
    rect(96, 560, 286, 262, C.cream, 14); clip(() => box(112, 576, 254, 230, 6), () => { rect(112, 576, 254, 230, mix("#24135A", "#8BE4FF", dayk)); if (dayk < 0.9) { g.save(); g.globalAlpha *= 1 - dayk; [[140, 610], [210, 650], [330, 600], [300, 680], [160, 700]].forEach(([x, y]) => circ(x, y, 3.5, C.cream)); g.restore(); } circ(300, lerp(900, 640, dayk), 32, "#FFF6DC"); [[112, 90], [176, 130], [250, 70], [310, 116]].forEach(([x, h], i) => rect(x, 806 - h, 58, h, mix("#1A0D4A", i % 2 ? "#5FA8F0" : "#7663E0", dayk), 4)); }); rect(234, 576, 10, 230, C.cream); rect(80, 816, 318, 20, C.creamS, 6);
    rect(-20, -20, W + 40, 520, "#0F5F86"); rect(-20, 484, W + 40, 18, "#7FD0EE"); rect(-20, 500, W + 40, 6, "#1787B8"); line([[540, 500], [540, 522]], C.navyS, 7); // the lamp
    if (on > 0.5) glow(540, 600, 320, "#FFE9B8", 0.5); poly([[484, 570], [596, 570], [566, 522], [514, 522]], C.yel); ell(540, 571, 42, 10, on > 0.5 ? "#FFF6DC" : "#6A5A2A");
    // the door on the right: open, shut, three times
    const op = Math.max(...KD.map((a) => swing(t, a, 0.34))); leaf(842, FL, 214, 330, op, C.coral, "#FF7A6B", "#1C0B33");
    // the floor is cut open
    rect(-20, FL, W + 40, 1000, "#0F5F86"); rect(-20, FL + 34, W + 40, 60, "#BFD3E6"); const HT = 5, bump = pr(t, KT[2], 0.16, E.out) * (1 - pr(t, KT[2] + 0.75, 0.2, E.in)); at2(HT * TW + 14 + TW / 2, 0, () => { rect(-44, FL + 34, 88, 56, "#3A0F36", 12); });
    const jump = t - KT[2]; if (jump < 0.05) pip(HT * TW + 14 + TW / 2, FL + 88, { t, r: 17, i: 2, look: [0, -1], shock: 0.4 });
    for (let c = -1; c < 11; c++) { const x = c * TW + 14, me = c === HT; at2(x + (me ? 4 : 0), FL, () => { rect(2, 0, TW - 5, 34, me && jump > 0 ? C.coral : c % 2 ? "#FFF6E3" : "#F1E1CC", 5); rect(2, 0, TW - 5, 9, "#FFF", 5); }, { r: me ? -0.42 * bump : 0 }); }
    rect(-20, FL + 90, W + 40, 6, "#8FA9C4"); rect(-20, 1190, W + 40, 160, "#0C4A6E"); under(t, 1340, "#12658F", "#0A3F5E", t > KT[2] + 0.3 ? 1 : 0, (t - KT[2]) * 13, dayk);
    // cast
    const kx = keys(t, [[0, 470], [KT[1] - 0.14, 520, 0.14], [KT[2] - 0.16, 560, 0.16], [KD[0] - 0.42, 690, 0.36]]), hop = [KT[1] - 0.14, KT[2] - 0.16].reduce((m, a) => m + (t > a && t < a + 0.16 ? Math.sin(((t - a) / 0.16) * Math.PI) : 0), 0) + (t > KD[0] - 0.42 && t < KD[0] - 0.06 ? Math.abs(Math.sin(((t - KD[0] + 0.42) / 0.36) * TAU)) : 0), tapk = KT.reduce((m, a) => Math.max(m, 1 - Math.abs(t - a) / 0.11), 0), wear = t >= WEAR, KS = 1.35, dn = Math.max(0, tapk);
    const HB = 236, hin = pr(t, KEY + 0.05, 0.4, E.back); if (on > 0) { bird("hornbill", lerp(-160, HB, hin), FL + 4, { t, s: 1.08, look: [0.9, t > KT[0] ? 0.4 : -0.1], w: t > GIVE - 0.1 && t < GIVE + 0.3 ? -0.9 : 1.8, open: t > KT[2] && t < KT[2] + 0.5 ? 0.7 : t > GIVE && t < WEAR ? 0.4 : 0 }); hat(lerp(-160, HB, hin), FL + 4, 1.08, 1, t); }
    const hk = clamp((t - GIVE) / (WEAR - GIVE)), HXY = [kx + 4 * KS, FL + 4 - 122 * KS - 26 * hop + 20 * dn];
    const kb = { t, s: KS, look: t < KEY ? [0.5, -0.3] : t < KT[0] - 0.2 ? [-0.9, -0.3] : t < KD[0] - 0.4 ? [0.8, 0.9] : [0.9, 0.1], shock: t < KEY ? 0.15 : 0.5 * hit(t, KEY, 0.8) + 0.4 * hit(t, KT[2], 0.8), air: 26 * hop, sq: 0.14 * dn, w: t < KT[0] - 0.2 ? 0.7 : t < KD[0] - 0.4 ? 0.7 - 0.5 * dn : -0.1 - 0.5 * op, open: t < KEY ? 0 : 0.6 * hit(t, KEY, 0.8) };
    bird("king", kx, FL + 4, kb); if (t < KT[0] - 0.25) at2(kx + 74, FL - 62 + Math.sin(t * 7) * 3, () => { g.beginPath(); g.arc(0, 0, 13, 0, TAU); g.lineWidth = 6; g.strokeStyle = C.yel; g.stroke(); line([[0, 13], [-7, 44]], C.yel, 7); line([[-7, 44], [4, 45]], C.yel, 6); line([[4, 12], [13, 40]], C.yelS, 7); line([[13, 40], [22, 36]], C.yelS, 6); }, { r: Math.sin(t * 9) * 0.16 }); else if (t < KD[0] - 0.42) { circ(kx + 92, FL - 14 - 34 * (1 - dn), 15, C.yelS); circ(kx + 90, FL - 16 - 34 * (1 - dn), 13, C.yel); }
    if (hk > 0) hatOn(lerp(HB + 60, HXY[0], hk), lerp(FL - 190, HXY[1], hk) - 150 * Math.sin(hk * Math.PI), lerp(1, 0.86, hk) * (1 + 0.2 * hit(t, WEAR, 0.3)), 1, hk < 1 ? hk * TAU : -0.16);
    KT.forEach((a, i) => { const q = (t - a) / (i === 2 ? 0.7 : 0.4); if (q > 0 && q < 1 && (i > 1 || t < KT[2])) { const X = [562, 612, 652][i]; g.beginPath(); g.ellipse(X, FL, 20 + 60 * q, 6 + 16 * q, 0, 0, TAU); g.lineWidth = 7 * (1 - q); g.strokeStyle = i === 2 ? C.coral : "#FFF"; g.stroke(); at2(i === 2 ? 640 : X + 40, FL - (i === 2 ? 262 : 150) - 30 * q, () => text(i === 2 ? "TOCK!" : "tap", 0, 0, i === 2 ? 58 : 42, i === 2 ? C.yel : "#FFF", { sh: C.ink }), { a: clamp((1 - q) * 3), r: i === 2 ? -0.1 : 0.05 }); } });
    if (jump >= 0.05) { const k = clamp(jump / 0.75), x = lerp(HT * TW + 14 + TW / 2, 372, k), y = FL + 4 - 300 * 4 * k * (1 - k) * 0.62; pip(x, y, { t, r: 24, i: 2, rot: -k * TAU, dizzy: k >= 1 ? 1 : 0, shock: 0.6, sq: 0.25 * hit(jump, 0.75, 0.4) }); if (k >= 1) [0, 1, 2].forEach((q) => { const a = t * 6 + q * TAU / 3; circ(x + Math.cos(a) * 34, y - 76 + Math.sin(a) * 9, 6, C.yelL); }); }
    KD.forEach((a, i) => { const q = pr(t, a + 0.06, 0.22, E.back); if (q > 0) at2(764 + i * 78, FL - 414, () => { circ(0, 5, 35, "rgba(27,17,71,.35)"); circ(0, 0, 35, "#FFF"); circ(0, 0, 30, C.mintS); text(String(i + 1), 0, 16, 46, "#FFF"); }, { s: q * (1 + 0.2 * hit(t, a + 0.1, 0.3)) }); });
    // lights off: only the eyes
    if (dim && on < 1) { g.save(); g.globalAlpha *= 0.9 * (1 - on); g.fillStyle = "#120A3C"; g.fillRect(-20, -20, W + 40, H + 40); g.restore(); if (on < 0.5) { const sh = Math.sin(t * 2) * 0.5; eye(kx + 20 * KS, FL + 4 - 100 * KS, 13 * KS, { look: [sh, -0.1], shock: 0.35, lid: 0, blink: blink(t, 0.4) }, "#120A3C"); [[HT * TW + 67, FL + 60]].forEach(([x, y]) => [-1, 1].forEach((s) => eye(x + s * 7, y, 6, { look: [-0.4, -0.8], shock: 0, lid: 0, blink: blink(t, 1.6) }, "#120A3C"))); } }
  }

  // ---------- fixed on screen: titles, small print, the ask ----------
  function button(t) {
    const f = at("vo10", 0), n = at("vo10", 1), m = at("vo10", 2), tap = fin("vo10") + 0.04, gone = 1 - pr(t, F - 0.5, 0.2, E.in), k = pr(t, f - 0.05, 0.4, E.back) * gone, p1 = hit(t, tap, 0.35); if (k <= 0) return;
    at2(540, 366, () => { rect(-352, -62, 704, 142, "#8E2340", 44); at2(0, 12 * p1, () => { rect(-352, -74, 704, 138, C.coral, 44); rect(-328, -65, 656, 18, "rgba(255,255,255,.22)", 9); text("Follow senanghomes", 0, 20, 66, "#FFF", { sh: C.coralS }); }); }, { s: k * (1 + 0.04 * hit(t, n, 0.4)) });
    const q = pr(t, m - 0.05, 0.35, E.back) * gone; if (q > 0) at2(540, 492, () => text("for more information like this", 0, 14, 48, C.cream, { sh: C.ink }), { s: q });
  }
  function heads(t) {
    const one = (a, b, s, size, c, sub, sc, { p = 0, ss = 50 } = {}) => { if (t < a - 0.05 || t >= b) return; const k = a <= 0 ? 1 : pr(t, a - 0.05, 0.3, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in); at2(540, ss > 80 ? 334 : 352, () => text(s, 0, 28, size, c, { sh: C.ink }), { s: k * o * (1 + 0.16 * p) }); if (sub) at2(540, ss > 80 ? 458 : 440, () => text(sub, 0, 14, ss, sc, { sh: C.ink }), { s: k * o }); };
    const w = (v, i) => at(v, i) - 0.02, n = lit(t);
    if (t > F - 0.36) return one(F - 0.31, 99, "WHERE DID", 100, C.cream, "14 POINTS GO?", C.yel, { ss: 96 });
    one(0, Z.in[0] + 0.15, "WHERE DID", 100, C.cream, "14 POINTS GO?", C.yel, { ss: 96, p: 0.25 * hit(t, at("vo01", 9), 0.4) });
    one(Z.in[0] + 0.28, w("vo02", 3), "BROKEN DOORS?", 108, C.cream); one(w("vo02", 3) + 0.03, Z.wall[0] + 0.12, "98.5% WORKED", 116, C.yel, "door checks, 2018", C.cream);
    one(Z.wall[0] + 0.25, SEV - 0.02, "STAINS + BAD PAINT?", 88, C.cream); one(SEV + 0.01, Z.floor[0] + 0.12, "7 IN 10 FAILED", 122, C.yel, "wall finish checks, 2018", C.cream, { p: hit(t, FAILD, 0.4) });
    one(Z.floor[0] + 0.25, MORE - 0.02, "HOLLOW FLOORS?", 98, C.cream); one(MORE + 0.01, Z.out[0] + 0.12, "37 IN 100 FAILED", 106, C.yel, "the floor tap test, 2018", C.cream, { p: hit(t, at("vo04", 7), 0.4) });
    one(Z.out[0] + 0.28, w("vo05", 3), "FIXED LATER?", 116, C.cream); one(w("vo05", 3) + 0.03, Z.tower[0] + 0.15, "SAME SCORE", 124, C.yel, "only the first visit counts", C.cream, { p: hit(t, at("vo05", 7), 0.4) });
    one(Z.tower[0] + 0.3, w("vo06", 6), "THE TWIST", 124, C.cream); one(w("vo06", 6) + 0.03, Z.win[0] + 0.12, `${n} ROOMS`, 124, C.yel, n < SEEN ? "in one condo project" : "at most, in one condo project", C.cream, { p: hit(t, at("vo06", 12), 0.4) });
    one(at("vo07", 0) + 0.02, KEY - 0.04, "YOURS?", 140, C.cream);
    one(KEY, KT[0] - 0.05, "ON KEY DAY", 116, C.cream, t < at("vo08", 4) - 0.05 ? null : "do their test yourself", C.yel); one(KT[0], KD[0] - 0.05, "1. TAP THE TILES", 104, C.yel); one(KD[0], Z.home[0] + 0.12, "2. TEST EVERY DOOR", 90, C.yel, "open and shut, 3 times", C.cream);
    one(at("vo09", 0) + 0.02, at("vo10", 0) - 0.08, "A HOME,", 124, C.cream, t < at("vo09", 5) - 0.05 ? null : "NOT A SCORE", C.yel, { ss: 92 });
  }
  const NOTES = [
    [0.25, Z.in[0], ["Example building. The score is QLASSIC,", "CIDB's workmanship score out of 100."]],
    [Z.in[0] + 0.45, Z.wall[0], ["All building types, 2018, the newest breakdown we found.", "Source: CIDB Technical Report 206."]],
    [Z.wall[0] + 0.4, Z.floor[0], ["All building types, 2018 (CIDB). One stain or", "patchy spot is enough to fail that check."]],
    [Z.floor[0] + 0.4, Z.out[0], ["All building types, 2018 (CIDB). The test listens", "for a hollow sound under the floor finish."]],
    [Z.out[0] + 0.45, Z.tower[0], ["Defects should still be repaired.", "Only the score does not change."]],
    [at("vo06", 3), Z.win[0], ["CIS 7:2021, inside checks, lobbies and corridors included.", "Example project: 500 homes with 7 rooms each."]],
    [KT[0], Z.home[0], ["Tap gently with a knuckle or a coin.", "Inspectors use a tapping rod."]],
  ];
  function note(t) { NOTES.forEach(([a, b, ls]) => { if (t < a || t > b + 0.1) return; g.save(); g.globalAlpha *= pr(t, a, 0.25) * (1 - pr(t, b, 0.1)); ls.forEach((s, i) => text(s, 540, 1230 + i * 34, 27, C.cream, { sh: "rgba(10,2,40,.75)", d: 2 })); g.restore(); }); }

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  function world(t) {
    const R = { x: DOOR - 24 * (BW / 250), y: GY - 80 * (BW / 250), w: 48 * (BW / 250) };
    if (t < Z.in[0]) return street(t, "open");
    if (inside(t, Z.in)) { const k = pr(t, ...Z.in, E.io); return nest(() => street(t, "open"), () => doors(t), R, k, pr(k, 0, 0.3), 4); }
    if (t < Z.wall[0]) return doors(t);
    if (inside(t, Z.wall)) return push(() => doors(t), () => wall(t), pr(t, ...Z.wall, E.io), 1, 0);
    if (t < Z.floor[0]) return wall(t);
    if (inside(t, Z.floor)) return push(() => wall(t), () => floor(t), pr(t, ...Z.floor, E.io), 0, 1);
    if (t < Z.out[0]) return floor(t);
    if (inside(t, Z.out)) { const k = 1 - pr(t, ...Z.out, E.io); return nest(() => street(t, "fix"), () => floor(t), R, k, pr(k, 0, 0.3), 4); }
    if (t < Z.tower[0]) return street(t, "fix");
    if (inside(t, Z.tower)) { const k = 1 - pr(t, ...Z.tower, E.io); return nest(() => towers(t), () => street(t, "fix"), { x: 500, y: GY - 74, w: 80 }, k, pr(k, 0, 0.45), 6); }
    if (t < Z.win[0]) return towers(t);
    if (inside(t, Z.win)) { const k = pr(t, ...Z.win, E.io), [a, b] = ROOM(MINE); return nest(() => towers(t), () => flat(t), { x: a, y: b - 3.2, w: 8.4 }, k, clamp((k - 0.62) / 0.25), 0.6); }
    if (t < Z.home[0]) return flat(t);
    if (inside(t, Z.home)) { const k = 1 - pr(t, ...Z.home, E.io); return nest(() => street(t - F, "end"), () => flat(t), R, k, pr(k, 0, 0.3), 4); }
    return street(t - F, "end"); // time below zero runs into the first frame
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
