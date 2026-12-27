// Shared drawing kit: helpers, birds and block of flats come from the-other-14. tools/build.py joins kit.js + scenes.js + kit-end.js into assets/lib/world.js.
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
  function day(c, sun = [830, 640]) { g.fillStyle = c[0]; g.fillRect(-20, -20, W + 40, H + 40); halo(540, 800, [1200, 940, 720, 520, 340], [0.12, 0.24, 0.38, 0.54, 0.72].map((q) => mix(c[0], c[1], q * (c[2] || 1)))); glow(sun[0], sun[1], 250, "#FFE9B8", 0.5); circ(sun[0], sun[1], 84, "#FFE9B8"); circ(sun[0], sun[1], 66, "#FFF6DC"); }
  const hat = (x, y, s, f, t, air = 0) => at2(x, y - air, () => at2(2, -168, () => { rect(-50, -8, 96, 13, C.yelS, 6); g.beginPath(); g.arc(-4, -4, 38, Math.PI, 0); g.closePath(); fill(C.yel); g.beginPath(); g.arc(-4, -4, 38, -Math.PI / 2.6, 0); g.lineTo(8, -4); g.closePath(); fill(C.yelS); rect(-11, -46, 14, 40, C.yelL, 6); }, { r: -0.2 }), { sx: s * f * (1 + Math.sin(t * 2.6 + 6.5) * 0.012 * 0.7), sy: s * (1 - Math.sin(t * 2.6 + 6.5) * 0.012) });
  const tick = (x, y, r, k) => at2(x, y, () => { circ(0, 4, r, "rgba(27,17,71,.35)"); circ(0, 0, r, "#FFF"); circ(0, 0, r * 0.86, C.mintS); line([[-r * 0.38, r * 0.02], [-r * 0.08, r * 0.32], [r * 0.42, -r * 0.3]], "#FFF", r * 0.2); }, { s: k });
  // ---------- new in this pair of videos ----------
  // wavy layers under the pavement. c = [grass, grass shade, soil, deeper soil]
  function ground(c, o = {}) {
    const y = o.y || GY; rect(-40, y + 6, W + 80, H, c[1]);
    g.beginPath(); g.moveTo(-40, y + 6); g.quadraticCurveTo(540, y - 20, W + 40, y + 6); g.lineTo(W + 40, y + 62); g.lineTo(-40, y + 62); fill(c[0]);
    g.beginPath(); g.moveTo(-40, y + 190); g.quadraticCurveTo(300, y + 150, 560, y + 196); g.quadraticCurveTo(820, y + 240, W + 40, y + 180); g.lineTo(W + 40, H + 40); g.lineTo(-40, H + 40); fill(c[2]);
    g.beginPath(); g.moveTo(-40, y + 520); g.quadraticCurveTo(340, y + 570, 640, y + 510); g.quadraticCurveTo(860, y + 470, W + 40, y + 530); g.lineTo(W + 40, H + 40); g.lineTo(-40, H + 40); fill(c[3]);
    for (let i = 0; i < 30; i++) ell(rnd(i + 40) * W, y + 250 + rnd(i * 3 + 9) * 640, 9 + rnd(i) * 15, 6 + rnd(i * 2) * 8, "rgba(255,255,255,.07)", rnd(i) * 3);
  }
  const bone = (x, y, r, c = "#EFDDFB") => at2(x, y, () => { line([[-46, 0], [46, 0]], c, 15); [[-52, -10], [-52, 10], [52, -10], [52, 10]].forEach(([a, b]) => circ(a, b, 12, c)); }, { r });
  const gem = (x, y, s = 1, c = C.mint, d = C.mintS) => at2(x, y, () => { poly([[-40, 0], [0, -54], [40, 0], [0, 72]], c); poly([[0, -54], [40, 0], [0, 72]], d); poly([[-40, 0], [0, -54], [0, 0]], "rgba(255,255,255,.25)"); }, { s });
  // a strip of city far away
  const skyline = (y, m, s, lit, seed = 1, n = 9) => { for (let i = 0; i < n; i++) { const w = 92 + rnd(i + seed) * 60, h = 130 + rnd(i * 3 + seed) * 230, x = (i + 0.5) * (W / n); rect(x - w / 2, y - h, w, h + 20, m, 8); rect(x + w / 2 - w * 0.24, y - h, w * 0.24, h + 20, s, 8); for (let r = 0; r < Math.floor((h - 50) / 40); r++) for (let c = 0; c < 3; c++) if (rnd(i * 31 + r * 7 + c + seed) > 0.45) rect(x - w * 0.36 + c * w * 0.22, y - h + 34 + r * 40, w * 0.13, 20, lit, 2); } };
  // a letter that is a person: a tile with legs and eyes on top. It can stretch into a whole word, first letter in yellow.
  const LC = { blue: ["#3D7BFF", "#2657C9", "#7FA9FF"], mint: ["#22B58E", "#15876A", "#6FE3C2"], coral: [C.coral, C.coralS, C.coralL], navy: [C.navy, C.navyS, C.navyL], plum: ["#8A4DE8", "#6430BC", "#B58BFF"], org: ["#FF8A2B", "#D8640F", "#FFB573"] };
  function letter(word, x, y, o = {}) { // x, y = between its feet. o.k 0 = only the first letter, 1 = the whole word. o.al "left": x is the left edge
    const { t = 0, s = 1, c = "blue", k = 0, look = [0, 0], hat: hh = 0, shades = 0, shock = 0, sq = 0, r = 0, run = 0, al = "mid", legs: lg = 1, air = 0, seed = 0, eyes = 1, a = 1, size = 124, arms = 0, helmet = 0, fr = 1 } = o, [m, d, l] = LC[c], h = 156, LEG = lg ? 26 : 0;
    g.font = `800 ${size}px Outfit`; const w1 = g.measureText(word[0]).width, ww = g.measureText(word).width, w = lerp(156, ww + 74, clamp(k)) , st = run ? Math.sin(t * 24 + seed) : 0;
    at2(x + (al === "left" ? (w * s) / 2 : 0), y - air - (run ? Math.abs(st) * 8 : 0), () => {
      if (!air && lg) ell(0, 3, w * 0.5, 9, "rgba(20,10,60,.28)");
      if (lg) [-1, 1].forEach((q) => { const lx = q * Math.min(w * 0.28, 70), kx = run ? st * q * 16 : 0; line([[lx, -LEG - 4], [lx + kx, -4]], C.ink, 10); line([[lx + kx, -4], [lx + kx + 13, -4]], C.ink, 10); });
      if (arms) [-1, 1].forEach((q) => line([[q * (w / 2 - 6), -LEG - 80], [q * (w / 2 + 28), -LEG - 80 - 44 * arms + 6 * Math.sin(t * 14 + q)]], d, 14));
      rect(-w / 2, -LEG - h + 9, w, h - 1, d, 32); rect(-w / 2, -LEG - h, w, h - 8, m, 32); clip(() => box(-w / 2, -LEG - h, w, h - 8, 32), () => { rect(-w / 2, -LEG - h, w, 14, l); });
      clip(() => box(-w / 2 + 8, -LEG - h, w - 16, h, 26), () => { const X = lerp(-w1 / 2, -w / 2 + 37, clamp(k)), Y = -LEG - h / 2 + size * 0.345; g.font = `800 ${size}px Outfit`; g.textAlign = "left"; g.textBaseline = "alphabetic"; g.fillStyle = "rgba(15,8,50,.35)"; if (k > 0.02) g.fillText(word, X, Y + 6); else g.fillText(word[0], X, Y + 6); if (k > 0.02) { g.fillStyle = C.cream; g.fillText(word, X, Y); } g.fillStyle = k > 0.02 ? C.yel : C.cream; g.fillText(word[0], X, Y); });
      if (eyes) { const ey = -LEG - h - 10, cc = (t + seed * 1.3) % 3.3, b = { look, shock, lid: 0, blink: shock > 0.3 ? 0 : cc < 0.14 ? Math.sin((cc / 0.14) * Math.PI) : 0 }; [-1, 1].forEach((q) => { circ(q * 25, ey + 3, 25, d); circ(q * 25, ey, 24, m); eye(q * 25, ey, 18, b, m); });
        if (shades > 0) at2(0, ey - 60 * (1 - shades), () => { [-1, 1].forEach((q) => { box(q * 26 - 25, -14, 50, 32, 12); fill("#120A34"); line([[q * 26 - 12, -6], [q * 26 - 4, 6]], "rgba(255,255,255,.55)", 5); }); rect(-10, -9, 20, 7, "#120A34"); }, { a: clamp(shades * 3) });
        if (hh > 0) at2(0, ey - 14 - 90 * (1 - hh), () => { ell(0, 0, 74, 13, "#3B2A1A"); g.beginPath(); g.moveTo(-44, 0); g.quadraticCurveTo(-46, -54, -20, -54); g.quadraticCurveTo(0, -44, 20, -54); g.quadraticCurveTo(46, -54, 44, 0); g.closePath(); fill("#5A4028"); rect(-45, -18, 90, 15, C.coral, 3); }, { a: clamp(hh * 3), r: 0.05 });
        if (helmet > 0) at2(0, ey - 12 - 90 * (1 - helmet), () => { rect(-54, -8, 108, 13, C.yelS, 6); g.beginPath(); g.arc(0, -4, 42, Math.PI, 0); g.closePath(); fill(C.yel); rect(-8, -50, 16, 44, C.yelL, 6); }, { a: clamp(helmet * 3) }); }
    }, { sx: s * fr * (1 + sq * 0.5), sy: s * (1 - sq), r, a });
  }
  const cross = (x, y, r, k) => at2(x, y, () => { circ(0, 5, r, "rgba(27,17,71,.35)"); circ(0, 0, r, "#FFF"); circ(0, 0, r * 0.86, C.coral); const q = r * 0.36; line([[-q, -q], [q, q]], "#FFF", r * 0.22); line([[q, -q], [-q, q]], "#FFF", r * 0.22); }, { s: k });
  const house = (x, y, s, c = "#FFF1D6", ro = C.coral, o = {}) => at2(x, y, () => { ell(0, 2, 60, 8, "rgba(20,10,60,.22)"); rect(-46, -62, 92, 62, c, 6); rect(18, -62, 28, 62, "rgba(60,20,90,.14)", 6); poly([[-60, -58], [0, -108], [60, -58]], ro); poly([[0, -108], [60, -58], [22, -58]], "rgba(60,10,60,.18)"); rect(-14, -36, 28, 36, "#7A3B12", 4); rect(-38, -46, 18, 18, C.yelL, 3); rect(22, -46, 18, 18, C.yelL, 3); }, { s, sy: s * (1 - (o.sq || 0)), sx: s * (1 + (o.sq || 0) * 0.5) });
  const glass = (x, y, r, inside2, { rot = 0.7, s = 1 } = {}) => at2(x, y, () => { at2(0, 0, () => { rect(r - 4, -15, r * 1.15, 30, "#7A3B12", 14); rect(r - 4, -15, r * 1.15, 12, "#A9572A", 8); }, { r: rot }); circ(0, 0, r + 14, C.ink); circ(0, 0, r + 9, C.yel); clip(() => { g.beginPath(); g.arc(0, 0, r, 0, TAU); }, () => { rect(-r, -r, 2 * r, 2 * r, "#CDEBFF"); inside2(); ell(-r * 0.4, -r * 0.45, r * 0.34, r * 0.16, "rgba(255,255,255,.4)", -0.7); }); }, { s });
  const wave = (x0, x1, y, amp, len, ph, c, w) => { g.beginPath(); for (let x = x0; x <= x1; x += 8) { const Y = y + Math.sin((x / len) * TAU + ph) * amp; x === x0 ? g.moveTo(x, Y) : g.lineTo(x, Y); } g.strokeStyle = c; g.lineWidth = w; g.lineCap = "round"; g.stroke(); };
  // ==================== This bridge can slide ====================
  // Two birds on a bridge that slides -> between KL's Twin Towers, 170 metres up -> tall towers sway, each on its own -> held tight, something gives -> let go, in and out -> two long legs on joints that turn -> a tiny version in your condo -> straight strip or crooked crack -> back on the bridge, loops.
  const F = Q.film, ASK = "vo09";
  const Z = { high: [at("vo02", 0) - 0.34, 0.45], sway: [at("vo03", 0) - 0.32, 0.45], tight: [at("vo04", 0) - 0.32, 0.45], slide: [at("vo05", 0) - 0.32, 0.45], legs: [at("vo06", 0) - 0.32, 0.45], strip: [at("vo07", 0) - 0.32, 0.45], look: [at("vo08", 0) - 0.32, 0.45], home: [at("vo09", 0) - 0.34, 0.45] };
  const w = (v, i) => at(v, i) - 0.02;
  const sky = (a, b, y = 800) => { g.fillStyle = a; g.fillRect(-40, -40, W + 80, H + 80); halo(540, y, [1200, 940, 720, 520, 340], [0.12, 0.24, 0.38, 0.54, 0.72].map((q) => mix(a, b, q))); };
  const dash = (p, c, wd, d = [20, 16], o = 0) => { g.save(); g.setLineDash(d); g.lineDashOffset = -o; line(p, c, wd); g.restore(); };
  const ring = (x, y, r, c, wd) => { g.beginPath(); g.arc(x, y, Math.max(r, 0), 0, TAU); g.strokeStyle = c; g.lineWidth = wd; g.stroke(); };
  const S1 = "#D5DAF8", S2 = "#A6AEE3", S3 = "#F4F6FF", ST = "#7E88CC", GL = "#30357F";
  const arrow = (x, y, len, f, c = C.yel, s = 1) => at2(x, y, () => { rect(0, -17, len - 40, 34, c, 8); poly([[len - 58, -52], [len, 0], [len - 58, 52]], c); }, { sx: f * s, sy: s });

  // ---------- the cast ----------
  // a round, stepped tower. x = middle of its foot. A = how far the top leans
  const STEP = [[0, 1], [0.6, 0.87], [0.72, 0.74], [0.82, 0.56], [0.89, 0.34], [0.935, 0.08]];
  const lean = (A, k) => A * k * k;
  function tower(x, base, h, wd, t, o = {}) {
    const { A = 0, n = 26, lit = 1, face: f = null, fk = 0.5 } = o, m = Math.ceil(h / n), wAt = (k) => { let v = 1; STEP.forEach(([a, b]) => { if (k >= a) v = b; }); return v; };
    for (let i = 0; i < m; i++) { const k = i / m, y = base - i * n; if (y < -80 || y - n > H + 40) continue; const q = (wAt(k) * wd) / 2, cx = x + lean(A, k + 0.5 / m); rect(cx - q, y - n - 1, q * 2, n + 2, S1); rect(cx + q * 0.45, y - n - 1, q * 0.55, n + 2, S2); rect(cx - q, y - n - 1, q * 0.16, n + 2, S3); if (k < 0.93) { rect(cx - q * 0.92, y - n * 0.78, q * 1.84, n * 0.5, GL); if (lit) for (let j = 0; j < 5; j++) if (rnd(i * 5 + j + x) > 0.5) rect(cx - q * 0.86 + j * q * 0.36, y - n * 0.74, q * 0.26, n * 0.42, C.yelL); } }
    circ(x + lean(A, 1), base - h, Math.max(5, wd * 0.045), C.yel); if (f) at2(x + lean(A, fk), base - h * fk, () => { circ(0, 0, 78, S1); face({ skin: S2, blink: blink(t, o.seed || 0), ...f }); }, { s: o.fs || wd / 210 });
  }
  // the bridge. x, y = middle of its roof
  function bridge(x, y, L, h, t, o = {}) { const n = Math.round(L / (h * 0.62)), d = L / n; at2(x, y, () => { rect(-L / 2, 8, L, h, "rgba(10,5,45,.3)", 6); rect(-L / 2, 0, L, h, o.c || S3, 6); rect(-L / 2, h * 0.16, L, h * 0.36, o.win || "#7FD8FF"); for (let i = 0; i <= n; i++) { const a = -L / 2 + i * d; line([[a, h * 0.16], [a, h * 0.52]], S2, Math.max(4, h * 0.05)); } rect(-L / 2, h * 0.52, L, h * 0.12, ST); for (let i = 0; i < n; i++) { const a = -L / 2 + i * d; line([[a, h * 0.94], [a + d / 2, h * 0.68], [a + d, h * 0.94]], S2, Math.max(3, h * 0.045)); } rect(-L / 2, h * 0.92, L, h * 0.12, ST, 4); if (o.face) at2(0, h * 0.5, () => { circ(0, 0, 88, S3); face({ skin: S2, blink: blink(t, 0.3), ...o.face }); }, { s: h / 175 }); }, { r: o.r || 0 }); }
  const bolt = (x, y, s, r = 0) => at2(x, y, () => { const p = []; for (let i = 0; i < 6; i++) p.push([Math.cos((i / 6) * TAU) * 62, Math.sin((i / 6) * TAU) * 62]); poly(p.map(([a, b]) => [a, b + 9]), "rgba(10,5,45,.4)"); poly(p, C.yelS); poly(p.map(([a, b]) => [a * 0.84, b * 0.84]), C.yel); circ(0, 0, 26, C.yelS); }, { s, r });
  const city = (y, t, c = "#2B2470", d = "#231C5E") => { for (let i = 0; i < 15; i++) { const a = 46 + rnd(i * 3) * 44, b = 60 + rnd(i * 7) * 120, x = -30 + i * 78; rect(x, y - b, a, b + 400, i % 2 ? c : d, 5); for (let j = 0; j < 3; j++) if (rnd(i * 9 + j) > 0.4) rect(x + 10 + (j % 2) * 24, y - b + 16 + j * 24, 12, 12, C.yelL, 2); } };
  const joint = (x, y, r, a, c = C.coral) => at2(x, y, () => { circ(0, 7, r + 8, "rgba(10,5,45,.35)"); circ(0, 0, r + 8, C.ink); circ(0, 0, r, S1); at2(0, 0, () => { for (let i = 0; i < 6; i++) { const q = (i / 6) * TAU; circ(Math.cos(q) * r * 0.66, Math.sin(q) * r * 0.66, r * 0.19, i ? ST : C.yel); } }, { r: a }); circ(0, 0, r * 0.38, c); circ(-r * 0.1, -r * 0.12, r * 0.13, "rgba(255,255,255,.6)"); });
  const helmetGoose = (x, y, s, t, o) => { bird("goose", x, y, { t, s, ...o }); };

  const shade = (c, y1, a = 0.94) => { const q = g.createLinearGradient(0, 0, 0, y1); q.addColorStop(0, c); q.addColorStop(0.8, c); q.addColorStop(1, c + "00"); g.save(); g.globalAlpha *= a; g.fillStyle = q; g.fillRect(-40, -40, W + 80, y1 + 40); g.restore(); };

  // ---------- 1. on the bridge ----------
  const night = (t, y = 820) => { sky("#17125C", "#8A6BFF", y); stars(40, 20, 900, t, 3); };
  function onIt(t) { // below zero it is the end of the film
    const k = hit(t, w("vo01", 3), 0.9), dx = 58 * Math.sin(t * 2.1) + 14 * k * Math.sin(t * 40), yo = hit(t, w("vo01", 6), 0.8); night(t); 
    // far below
    city(1800, t); for (let i = 0; i < 4; i++) cloud(mod(i * 330 + t * 26, 1400) - 160, 1690 + 60 * (i % 2), 0.7 + 0.2 * (i % 2), i % 2 ? "#6E5AD6" : "#8472E6"); rect(-40, 1860, W + 80, 100, "#1A1450");
    // two legs under it, and the bridge with two floors
    const X = 540 + dx; [[214, -1], [866, 1]].forEach(([x]) => { line([[X, 1062], [x, 1690]], ST, 46); line([[X - 6, 1062], [x - 6, 1690]], S1, 26); }); joint(X, 1066, 44, dx * 0.03);
    rect(X - 500, 706, 1000, 330, "rgba(10,5,45,.35)", 8); rect(X - 500, 690, 1000, 340, "#2A2C78"); rect(X - 500, 690, 1000, 26, S3); for (let i = -6; i <= 6; i++) { rect(X + i * 160 - 74, 726, 148, 180, i % 2 ? "#55B7F0" : "#66C6FA", 6); } rect(X - 500, 910, 1000, 30, S1); rect(X - 500, 936, 1000, 10, S2); for (let i = -12; i <= 12; i++) rect(X + i * 80 - 32, 958, 64, 48, rnd(i + 20) > 0.45 ? C.yelL : "#4B4FA8", 5); rect(X - 500, 1016, 1000, 26, ST);
    bird("goose", X - 92, 912, { t, s: 0.88, look: [0.2, 0.9], shock: 0.5 + 0.5 * yo, open: 0.5 + 0.3 * Math.sin(t * 9), w: -0.7 + 0.3 * Math.sin(t * 15) }); bird("hornbill", X + 118, 912, { t, s: 0.88, f: -1, look: [0.3, 0.9], shock: 0.9 * yo, w: 0.2 + 0.3 * Math.sin(t * 13) });
    // the towers in front, so the ends go in and come out
    tower(30, 2060, 3400, 420, t, { n: 58 }); tower(1050, 2060, 3400, 420, t, { n: 58 }); shade("#1D1668", 640); [[238, 1], [842, -1]].forEach(([x, f]) => { rect(x - 13, 672, 26, 388, C.ink, 6); rect(x - 7, 672, 14, 388, C.coral, 6); }); [[116, 0.8, 0.5], [964, -0.8, 1.6]].forEach(([x, l, s]) => at2(x, 800, () => { circ(0, 0, 104, S1); face({ skin: S2, look: [l, 0.2], mood: 1, blink: blink(t, s) }); }, { s: 1.02 }));
    [[204, 1690], [876, 1690]].forEach(([x, y]) => joint(x, y, 40, dx * 0.03)); const p = 1 + 0.08 * Math.sin(t * 8) + 0.2 * k; arrow(540 + 24 + 20 * Math.sin(t * 4.2), 604, 200, 1, C.yel, p); arrow(540 - 24 - 20 * Math.sin(t * 4.2), 604, 200, -1, C.yel, p);
  }

  // ---------- 2. 170 metres up ----------
  function highScene(t) {
    const A = "vo02", tw = w(A, 3), up = w(A, 4) + 0.2, m = w(A, 6), k = pr(t, up, m - up + 0.1, E.io), G = 1800, by = G - 490; sky("#0D6FA8", "#C9FFF4", 1000); [[140, 620, 0.6], [930, 660, 0.7], [180, 980, 0.5], [960, 1060, 0.6]].forEach(([x, y, s], i) => cloud(x + 26 * Math.sin(t * 0.7 + i), y, s, "#FFF")); at2(0, 0, () => city(1790, t, "#3D9FC4", "#338FB4")); rect(-40, G, W + 80, 300, "#2FA36F"); rect(-40, G, W + 80, 20, "#5CD39A");
    const hp = 1 + 0.03 * hit(t, tw, 0.5); at2(0, G, () => at2(0, -G, () => { tower(390, G, 1300, 196, t, { face: { look: [0.8, 0.2], mood: 1.2 }, fk: 0.69, seed: 0.4, lit: 0 }); tower(690, G, 1300, 196, t, { face: { look: [-0.8, 0.2], mood: 1.2 }, fk: 0.69, seed: 1.7, lit: 0 }); }), { sy: hp }); [450, 630].forEach((x) => line([[540, by + 44], [x + (x > 540 ? -20 : 20), by + 210]], ST, 13)); bridge(540, by - 24, 150, 66, t, { c: "#FFF" }); ring(540, by + 10, 112 + 8 * Math.sin(t * 6), C.coral, 13);
    // the goose carries the tape up
    const y = lerp(G, by, k); rect(872, by, 14, G - by, "rgba(255,255,255,.35)", 5); rect(872, y, 14, G - y, C.coral, 5); for (let i = 0; i <= 17; i++) { const q = G - (i / 17) * 490; if (q >= y - 2) line([[854, q], [886, q]], C.coral, i % 5 ? 5 : 9); } line([[846, G], [912, G]], C.ink, 10); bird("goose", 960, y + 60, { t, s: 0.98, f: -1, legs: false, air: 1, look: [0.7, -0.5], w: 0.2 + 1.1 * Math.sin(t * 18), open: k < 1 ? 0.3 : 0 }); const n = Math.round(170 * k); if (t > up - 0.1) tag(n + " M", 164, by + 10, 72, C.yel, C.ink, { s: pr(t, up - 0.1, 0.3, E.back) * (1 + 0.16 * hit(t, m, 0.5)) }); if (k >= 0.98) { dash([[640, by + 10], [860, by + 10]], C.coral, 8, [22, 16], t * 60); dash([[440, by + 10], [300, by + 10]], C.coral, 8, [22, 16], t * 60); }
  }

  // ---------- 3. towers sway ----------
  function swayScene(t) {
    const A = "vo03", sw = w(A, 3), ow = w(A, 7), on = w(A, 12), G = 1870, U = pr(t, sw - 0.5, 0.6, E.io), ph = 2.6 * pr(t, ow, 0.7, E.io), A1 = 118 * U * Math.sin((t - sw) * 3.4), A2 = 118 * U * Math.sin((t - sw) * 3.4 + ph); sky("#5A2A8E", "#FFB3A8", 1000); [[860, 610, 0.7], [140, 1180, 0.6], [960, 1300, 0.6]].forEach(([x, y, s], i) => cloud(mod(x + t * 60 + 160, 1400) - 160, y, s, "#FFD3D9")); city(1840, t, "#7A3FA6", "#6C3598"); rect(-40, G, W + 80, 200, "#3B1C63");
    const X1 = 370, X2 = 730, hh = 1350, kb = 0.38, by = G - hh * kb, a = X1 + lean(A1, kb), b = X2 + lean(A2, kb), sad = pr(t, ow, 0.3); tower(X1, G, hh, 210, t, { A: A1, fk: 0.62, seed: 0.3, lit: 0, face: { look: [0.8, 0], shock: 0.5 * U, open: 0.4 * U } }); tower(X2, G, hh, 210, t, { A: A2, fk: 0.62, seed: 1.9, lit: 0, face: { look: [-0.8, 0], shock: 0.5 * sad, mood: 1, open: 0.3 * sad } });
    bridge((a + b) / 2, by - 40, b - a - 170, 84, t, { c: "#FFF", r: 0.02 * Math.sin(t * 7) }); bird("goose", (a + b) / 2, by - 40, { t, s: 0.62, look: [Math.sin(t * 5), 0.2], shock: 0.8 * U, w: -0.8 + 0.4 * Math.sin(t * 17) });
    // the wind
    const pf = 0.5 + 0.5 * Math.sin(t * 5); at2(172, 760, () => { cloud(0, 10, 1.05, "#FFF6E3"); [-1, 1].forEach((q) => circ(q * 52, 12, 21 + 7 * pf, "#FFB3BE")); face({ skin: "#EFD9BD", look: [0.9, 0.2], open: 0.35 + 0.35 * pf, blink: blink(t, 0.2) }); }, { s: 1 + 0.05 * pf }); for (let i = 0; i < 5; i++) { const u = mod(t * 1.1 + i / 5, 1), y = 700 + i * 46, x = 320 + 700 * u; g.save(); g.globalAlpha *= Math.sin(u * Math.PI) * (0.35 + 0.65 * U); g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 60, y - 26, x + 110, y + 26, x + 180, y); g.strokeStyle = "#FFF"; g.lineWidth = 11; g.lineCap = "round"; g.stroke(); g.restore(); }
    if (t > sw + 0.2) tag("Sway drawn bigger than real life", 550, 1640, 40, C.ink, C.cream, { s: pr(t, sw + 0.2, 0.3) });
    if (t > on - 0.4) [[X1 + lean(A1, 1), A1, 0], [X2 + lean(A2, 1), A2, 1]].forEach(([x, q, i]) => { const f = Math.cos((t - sw) * 3.4 + (i ? ph : 0)) > 0 ? 1 : -1; arrow(x + f * 26, G - hh * 0.8, 130, f, C.yel, 0.8 * pr(t, on - 0.4, 0.3, E.back)); });
  }

  // ---------- 4. held tight ----------
  function tightScene(t) {
    const A = "vo04", ti = w(A, 3), so = w(A, 8), gi = w(A, 11), P = pr(t, ti - 0.3, gi - ti, E.lin), B = t > gi, k = t - gi, sh = (3 + 9 * P) * Math.sin(t * 58) * (B ? 0 : 1); sky("#0E8A7A", "#D9FFE9", 780); ground(["#1FA38C", "#178A76", "#137565", "#0F6456"]);
    // tug of war with a loaf
    const pull = 34 * P + (B ? 90 * pr(t, gi, 0.35, E.out) : 0), fall = B ? 0.55 * pr(t, gi, 0.3, E.out) : 0; [[-1, "goose"], [1, "hornbill"]].forEach(([q, n]) => at2(540 + q * (330 + pull), GY + 6, () => bird(n, 0, 0, { t, s: 1.6, f: -q, look: [0.9, 0.2], w: 0.05, open: B ? 0.8 : 0.3 * P, shock: B ? 0.9 : 0 }), { r: q * (0.2 + 0.12 * P + fall) })); const L = 350 + 1.5 * pull, bread = (a, b) => { g.save(); g.beginPath(); g.rect(a, -90, b - a, 180); g.clip(); ell(0, 8, L * 0.66, 66, "#A9572A"); ell(0, 0, L * 0.66, 64, "#E0964E"); for (let i = -3; i <= 3; i++) line([[i * L * 0.17 - 16, 30], [i * L * 0.17 + 16, -34]], "#FFE0AE", 15); g.restore(); };
    if (!B) at2(540 + sh, 800, () => { bread(-400, 400); if (P > 0.5) line([[0, -64], [14, -30], [-12, 4], [10, 34], [0, 62]], "#7A3B12", 8 * P); }); else [[-1], [1]].forEach(([q]) => at2(540 + q * (40 + 60 * pr(t, gi, 0.3)), 800 + 260 * Math.max(0, k - 0.15) ** 2 * 4, () => (q < 0 ? bread(-400, 0) : bread(0, 400)), { r: q * 0.35 * pr(t, gi, 0.4) })); if (B) for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; circ(540 + Math.cos(a) * 520 * k, 800 + Math.sin(a) * 420 * k + 900 * k * k, 10 + 8 * rnd(i), "#E0964E"); }
    // the same with a bridge, bolted down
    rect(40, 1226, 1000, 640, "rgba(5,40,40,.45)", 36); rect(40, 1212, 1000, 640, C.cream, 36); clip(() => box(58, 1230, 964, 604, 24), () => { rect(58, 1230, 964, 604, "#3B2A9E"); halo(540, 1540, [420, 280], ["#4633B4", "#5440C8"]); const d = 40 * P + (B ? 34 : 0) * pr(t, gi, 0.25, E.out), red = mix("#F4F6FF", "#FF8A7D", P); [[-1, 100 - d], [1, 980 + d]].forEach(([q, x]) => { rect(x - 130, 1200, 260, 700, S1); rect(q < 0 ? x + 80 : x - 130, 1200, 50, 700, q < 0 ? S2 : S3); for (let i = 0; i < 9; i++) rect(x - 112, 1240 + i * 72, 190, 26, GL); });
      const half = (q) => { bridge(0, 0, 660 + d * 1.6, 190, t, { c: red, win: mix("#7FD8FF", "#C2456A", P), face: { shock: 0.4 + 0.6 * P, open: P > 0.4 ? 0.8 : 0.3, look: [0.6 * Math.sin(t * 9), 0], mood: -1, skin: red } }); }; if (!B) { at2(540 + sh, 1420, () => half()); if (t > so) [[430, 1420], [664, 1460]].forEach(([x, y], i) => line([[x, y], [x + 16, y + 44], [x - 10, y + 84], [x + 14, y + 130]], C.ink, 8 * pr(t, so + i * 0.2, 0.3))); } else [-1, 1].forEach((q) => at2(540 + q * 20, 1420, () => clip(() => { g.beginPath(); if (q < 0) { g.moveTo(-600, -60); g.lineTo(-10, -60); g.lineTo(26, 40); g.lineTo(-24, 90); g.lineTo(18, 150); g.lineTo(-6, 260); g.lineTo(-600, 260); } else { g.moveTo(600, -60); g.lineTo(-10, -60); g.lineTo(26, 40); g.lineTo(-24, 90); g.lineTo(18, 150); g.lineTo(-6, 260); g.lineTo(600, 260); } g.closePath(); }, () => half()), { r: q * -0.13 * pr(t, gi, 0.4, E.back) })); [[-1, 226 - d], [1, 854 + d]].forEach(([q, x]) => { [1452, 1572].forEach((y, i) => bolt(x + (B && i === 0 ? -q * 260 * k : 0), y + (B && i === 0 ? -500 * k + 1300 * k * k : 0), 0.72 * (1 + 0.12 * hit(t, ti + i * 0.12, 0.4)), t * (B && i === 0 ? 12 : 0) + sh * 0.02)); });
      if (!B) for (let i = 0; i < 4; i++) { const u = mod(t * 1.6 + i / 4, 1); if (P > 0.3) ell(540 + (i % 2 ? 1 : -1) * (110 + 60 * u), 1440 - 90 * Math.sin(u * 2.4), 10, 15, "#7FD8FF"); } });
  }

  // ---------- 5. let go ----------
  function slideScene(t) {
    const A = "vo05", go = w(A, 4), mv = w(A, 7), sl = w(A, 11), i1 = w(A, 12), o1 = w(A, 14), k = t - go, X = keys(t, [[0, 0], [mv - 0.2, -50, 0.5], [sl - 0.1, 40, 0.45], [i1 - 0.06, -170, 0.38], [o1 - 0.06, 130, 0.38]]) + 8 * Math.sin(t * 3); sky("#1E63D6", "#CFF3FF", 780); cloud(180, 610, 0.6, "#FFF"); cloud(900, 580, 0.6, "#FFF"); ground(["#2F86E8", "#2776D2", "#2067BC", "#1A58A4"]);
    // the engineer takes the bolts out
    const tn = t < go ? Math.sin(t * 13) * 0.35 : 0; bird("hornbill", 270, GY + 8, { t, s: 1.68, look: [0.9, t > go ? -0.4 : 0.1], w: 0.1 + 0.2 * tn, open: t > go ? 0.6 : 0 }); hat(270, GY + 8, 1.68, 1, t); at2(490, 792, () => { rect(-150, -16, 190, 32, "#8E97C8", 14); circ(62, 0, 50, "#8E97C8"); poly([[62, -26], [130, -26], [130, 26], [62, 26]], t < go ? C.yel : "#A8D8F8"); }, { r: tn + (t > go ? -0.5 * pr(t, go, 0.3) : 0) }); if (t < go) bolt(600, 792, 0.95, t * 7); else { [[600, 792, 1, 300, -900], [760, 850, 0.8, 120, -700], [820, 760, 0.7, 420, -1000]].forEach(([x, y, s, vx, vy], i) => bolt(x + vx * k, y + vy * k + 1700 * k * k, s, k * (9 + i * 3))); }
    bird("goose", 868, GY + 8, { t, s: 1.6, f: -1, look: [0.8, t > go && k < 0.8 ? -0.8 : 0.5], w: t > go ? -0.6 + 0.4 * Math.sin(t * 14) : 1.4, open: t > go ? 0.5 : 0, air: 60 * Math.max(0, Math.sin(clamp(k / 0.5) * Math.PI)) });
    // close up: the end of the bridge in the side of the tower
    rect(40, 1226, 1000, 640, "rgba(5,20,60,.45)", 36); rect(40, 1212, 1000, 640, C.cream, 36); clip(() => box(58, 1230, 964, 604, 24), () => { rect(58, 1230, 964, 604, "#3B2A9E"); halo(760, 1520, [420, 280], ["#4633B4", "#5440C8"]); const ty = 5 * Math.sin(t * 3); at2(ty, 0, () => { rect(20, 1200, 450, 700, S1); rect(420, 1200, 50, 700, S2); [1216, 1756].forEach((y) => { for (let i = 0; i < 2; i++) rect(80, y + i * 40, 320, 22, GL); }); rect(110, 1420, 360, 240, C.ink, 10); rect(126, 1436, 344, 208, "#262A6B", 6); }); clip(() => { g.beginPath(); g.rect(126 + ty, 1400, 1000, 300); }, () => { [180, 280, 380].forEach((x) => at2(x + ty, 1632, () => { circ(0, 0, 25, C.yelS); circ(0, 0, 20, C.yel); line([[-14, 0], [14, 0]], C.ink, 6); line([[0, -14], [0, 14]], C.ink, 6); }, { r: X * 0.04 })); at2(X, 0, () => { bridge(800, 1452, 1020, 146, t, { face: null }); rect(290, 1444, 26, 170, C.coral, 6); at2(740, 1528, () => { circ(0, 0, 92, S3); face({ skin: S2, look: [t > i1 && t < o1 ? -0.9 : 0.7, 0], mood: 1.5, open: t > sl ? 0.5 : 0, blink: blink(t, 0.8) }); }, { s: 0.98 }); }); });
      [[i1, o1 - 0.1, "IN", -1], [o1, 99, "OUT", 1]].forEach(([a, b, s, f]) => { if (t < a - 0.05 || t > b) return; const q = pr(t, a - 0.05, 0.25, E.back); arrow(f < 0 ? 960 : 600, 1346, 360, f, C.yel, q); at2(760, 1780, () => text(s, 0, 0, 132, C.yel, { sh: C.ink }), { s: q }); }); if (t < i1 - 0.05) { arrow(790 + 14, 1356, 150, 1, C.yel, 0.8 + 0.06 * Math.sin(t * 9)); arrow(790 - 14, 1356, 150, -1, C.yel, 0.8 + 0.06 * Math.sin(t * 9)); } });
  }

  // ---------- 6. two long legs ----------
  function legsScene(t) {
    const A = "vo06", lg = w(A, 3), be = w(A, 8), jo = w(A, 10), tu = w(A, 12), a = 26 * Math.sin(t * 2.4), T = t > tu ? (t - tu) * 5 : 0, rk = 0.5 * Math.sin(t * 2.4) + T; sky("#B23A78", "#FFD9B0", 760); cloud(300, 1010, 0.6, "#FFE9DA"); cloud(840, 1290, 0.6, "#FFE9DA"); city(1880, t, "#8E2F6E", "#7E2862"); rect(-40, 1880, W + 80, 80, "#5E1C52");
    const X = 540 + a; bridge(X, 700, 860, 176, t, { face: { look: [0.3 * Math.sin(t * 2), 0.8], mood: 1.3, open: t > lg && t < be ? 0.6 : 0 } });
    tower(10, 2100, 3400, 330, t, { n: 48, lit: 0 }); tower(1070, 2100, 3400, 330, t, { n: 48, lit: 0 }); shade("#8E2C68", 640); [[0, 1690], [860, 1690]].forEach(([x, y]) => { rect(x, y, 226, 40, C.ink, 8); rect(x, y - 6, 226, 32, C.coral, 8); });
    // legs first, then the body on top
    const g0 = pr(t, lg - 0.35, 0.55, E.back); [-1, 1].forEach((q) => { const hx = X + q * 40, hy = 884, fx = 540 + q * 352, fy = 1630, ex = lerp(hx, fx, g0), ey = lerp(hy, fy, g0); line([[hx, hy], [ex, ey]], C.ink, 74); line([[hx, hy], [ex, ey]], S1, 56); const st = 9; for (let i = 0; i < st; i++) { const u = 0.62 + i * 0.036; line([[lerp(hx, ex, u), lerp(hy, ey, u)], [lerp(hx, ex, u + 0.014), lerp(hy, ey, u + 0.014)]], i % 2 ? "#FFF" : C.coral, 56); } if (g0 > 0.6) at2(fx, fy + 28, () => { g.beginPath(); g.moveTo(-44, -44); g.lineTo(40, -44); g.lineTo(44, -14); g.quadraticCurveTo(104, -10, 104, 30); g.lineTo(-48, 30); g.closePath(); fill(C.navy); rect(-50, 24, 158, 14, "#FFF", 6); line([[10, -28], [44, -16]], "#FFF", 7); }, { sx: q * 0.95, sy: 0.95 }); });
    bird("goose", X - 6, 700, { t, s: 0.74, look: [0.5, 0.7], w: 0.5 + 0.4 * Math.sin(t * 7), open: t > lg ? 0.4 : 0 }); const hp = 1 + 0.3 * hit(t, jo, 0.5); joint(X, 892, 50 * hp, rk);
    // the joint, close up
    const J = pr(t, jo - 0.1, 0.4, E.back), r = lerp(0.78, 1, J); at2(540, 1520, () => { circ(0, 14, 236, "rgba(40,5,50,.4)"); circ(0, 0, 236, C.cream); circ(0, 0, 214, "#3B2A9E"); at2(0, 0, () => { rect(-30, -214, 60, 160, S1); rect(12, -214, 18, 160, S2); }, { r: 0.42 * Math.sin(t * 2.4) }); joint(0, 0, 128, rk); if (t > tu - 0.05) { const q = pr(t, tu - 0.05, 0.3, E.back); [0, Math.PI].forEach((b) => at2(0, 0, () => { g.beginPath(); g.arc(0, 0, 176, -0.9, 0.7); g.strokeStyle = C.yel; g.lineWidth = 26 * q; g.lineCap = "butt"; g.stroke(); at2(Math.cos(0.7) * 176, Math.sin(0.7) * 176, () => poly([[-44, -6], [44, -6], [0, 54]], C.yel), { r: 0.7, s: q }); }, { r: b + T * 0.7 })); } }, { s: r });
  }

  // ---------- 7. a tiny version at home ----------
  function stripScene(t) {
    const A = "vo07", ti = w(A, 5), se = w(A, 7), st = w(A, 10), hi = w(A, 15), ga = w(A, 17), mv = w(A, 19), M = pr(t, mv, 0.5, E.io), op = 26 * Math.sin((t - mv) * 4.2) * M, L = pr(t, hi - 0.05, 0.45, E.back) * (1 - pr(t, mv - 0.1, 0.35, E.io)); sky("#1597A8", "#E4FFF2", 780); cloud(150, 580, 0.5, "#FFF"); cloud(960, 600, 0.5, "#FFF"); rect(-40, GY + 6, W + 80, H, "#5B3FA8"); [[-1, "#FFE7BE", "#E9C893"], [1, "#B9F2DD", "#86D3B8"]].forEach(([q, c, d]) => { const x = q < 0 ? -40 : 548; rect(x + op * q * 0.4, GY + 6, 572, 56, c); rect(x + op * q * 0.4, GY + 50, 572, 12, d); });
    // two blocks, and a goose on the line between them
    [[232, "cream", -1, 0.4], [848, "mint", 1, 1.7]].forEach(([x, k, q, s]) => flats(x + q * op * 0.7, GY + 8, 330, 440, { k, look: [-q * 0.7, t > se ? 0.6 : 0], mood: 1 + 0.4 * M, open: M > 0.5 ? 0.4 : 0, blink: blink(t, s), r: q * op * 0.0011 })); rect(496, GY - 2, 88, 14, "#8E97C8", 4); rect(496, GY - 2, 88, 6, "#E8EBFF", 3); bird("goose", 540, GY - 4, { t, s: 1.18, look: t > se ? [0.5, 0.9] : [0.7, 0], w: 0.6 + 0.4 * Math.sin(t * 6), open: t > ti && t < se ? 0.4 : 0 }); if (t > st) ring(540, GY + 2, 74 + 10 * Math.sin(t * 7), C.coral, 11);
    // close up
    line([[540, GY + 78], [540, 1110]], "#FFF", 8); line([[540, 1186], [540, 1250]], "#FFF", 8); at2(540, 1550, () => { circ(0, 14, 330, "rgba(20,5,50,.4)"); circ(0, 0, 330, C.cream); clip(() => { g.beginPath(); g.arc(0, 0, 308, 0, TAU); }, () => { rect(-320, -320, 640, 640, "#27356E"); const z = 58 + op * 1.6; rect(-420 - op * 0.8, -20, 420 - z / 1, 150, "#E9C893"); rect(-420 - op * 0.8, -40, 420 - z, 34, "#FFE7BE"); rect(z + op * 0.8, -20, 420, 150, "#86D3B8"); rect(z + op * 0.8, -40, 420, 34, "#B9F2DD"); for (let i = 0; i < 10; i++) { const x = (i < 5 ? -300 + i * 44 : 120 + (i - 5) * 46); ell(x + (i < 5 ? -1 : 1) * op * 0.8, 40 + 60 * (i % 2), 12, 8, "rgba(60,20,40,.18)"); }
        // somebody lives in the gap
        const pk = pr(t, ga - 0.2, 0.3, E.back) * (1 - pr(t, mv, 0.25)); if (pk > 0) at2(0, lerp(150, 56, pk), () => { circ(0, 0, 50, "#8CCB4B"); [-1, 1].forEach((q) => { circ(q * 25, -40, 24, "#8CCB4B"); eye(q * 25, -41, 18, { look: [0.6 * Math.sin(t * 5), -0.6], shock: 0.3, lid: 0, blink: blink(t, 0.5) }, "#8CCB4B"); }); g.beginPath(); g.moveTo(-20, 0); g.quadraticCurveTo(0, 20, 20, 0); g.strokeStyle = C.ink; g.lineWidth = 7; g.lineCap = "round"; g.stroke(); });
        // the plate
        const gl = mod(t * 0.8, 1.6); at2(-150, -44, () => { rect(0, -34, 300, 34, ST, 6); rect(0, -34, 300, 14, S3, 6); clip(() => box(0, -34, 300, 34, 6), () => poly([[gl * 300 - 40, 0], [gl * 300, 0], [gl * 300 + 30, -34], [gl * 300 - 10, -34]], "rgba(255,255,255,.8)")); [30, 270].forEach((x) => circ(x, -17, 8, GL)); }, { r: -0.62 * L }); });
      if (L > 0.4) tag("GAP", 0, 204, 88, C.yel, C.ink, { s: L }); if (M > 0.3) { arrow(-60 - 10 * Math.sin(t * 8), 206, 170, -1, C.yel, M); arrow(60 + 10 * Math.sin(t * 8), 206, 170, 1, C.yel, M); } if (t > st - 0.05 && t < hi) tag("METAL STRIP", 0, 200, 62, C.yel, C.ink, { s: pr(t, st - 0.05, 0.3, E.back) }); });
  }

  // ---------- 8. straight, or crooked ----------
  function lookScene(t) {
    const A = "vo08", dn = w(A, 5), s1 = w(A, 8), pl = w(A, 11), c1 = w(A, 13), ak = w(A, 15), K = pr(t, dn - 0.1, 0.3, E.io), gr = pr(t, c1 - 0.05, 0.7, E.out); rect(-40, -40, W + 80, H + 80, "#C2416B"); halo(540, 790, [820, 600, 400], ["#CE4E77", "#DA5E85", "#E77295"]); rect(120, 560, 250, 300, "#FFF1D6", 12); rect(136, 576, 218, 268, "#7FD8FF", 6); cloud(236, 730, 0.5, "#FFF"); rect(240, 576, 10, 268, "#FFF1D6"); rect(-40, GY + 6, W + 80, H, "#3E1B4E"); rect(-40, GY + 6, W + 80, 62, "#FFE7BE"); rect(-40, GY + 54, W + 80, 14, "#E2BE93");
    bird("goose", 400, GY + 8, { t, s: 1.76, look: [0.5, 0.95 * K], w: 1.5 + 0.2 * Math.sin(t * 3), open: t > ak ? 0.7 * Math.abs(Math.sin(t * 9)) : 0, sq: 0.05 * K }); bird("king", 820, GY + 8, { t, s: 1.8, f: -1, look: [0.7, t > ak ? 0 : 0.8 * K], shock: t > ak ? 0.7 : 0, w: 1.3 }); at2(820, GY + 8, () => { poly([[34, -56], [16, -58], [20, -20], [34, -8], [44, -24]].map(([x, y]) => [-x, y]), C.coral); }, { s: 1.8, sx: 1 }); if (t > ak - 0.05) at2(620, 616, () => { rect(-136, -76, 272, 146, "#FFF", 42); poly([[-96, 50], [-36, 60], [-122, 126]], "#FFF"); text("WHY?", 0, 28, 82, C.ink); }, { s: pr(t, ak - 0.05, 0.3, E.back) });
    // two floors seen from above
    [[288, s1, "PLANNED", 0], [792, c1, "ASK", 1]].forEach(([x, a, s, bad]) => { const on = t > a - 0.1, k = pr(t, a - 0.1, 0.35, E.back); at2(x, 1540, () => { rect(-232, -286, 464, 600, "rgba(20,5,40,.45)", 30); rect(-236, -300, 464, 600, on ? C.cream : "#BFA9C8", 30); clip(() => box(-220, -284, 432, 568, 18), () => { rect(-220, -284, 432, 568, on ? (bad ? "#FFD2C2" : "#CFF3E4") : "#9C86A8"); for (let i = 0; i <= 4; i++) rect(-220 + i * 108, -284, 5, 568, "rgba(60,20,60,.14)"); for (let j = 0; j <= 5; j++) rect(-220, -284 + j * 108, 432, 5, "rgba(60,20,60,.14)");
          if (!bad) { rect(-44, -284, 88, 568, on ? ST : "#7A6A92"); rect(-44, -284, 26, 568, on ? S3 : "#9C8CB2"); if (on) { const u = mod(t * 0.9, 1.4); rect(-44, -284 + u * 568, 88, 46, "rgba(255,255,255,.7)"); for (let i = 0; i < 6; i++) [-30, 30].forEach((q) => circ(q, -240 + i * 96, 7, GL)); at2(0, -90, () => { circ(0, 0, 96, S1); face({ skin: S2, mood: 1.4, look: [0.4, -0.6], blink: blink(t, 0.4) }); }, { s: 0.98 * k }); } }
          else { const p = [[-60, -290], [-10, -220], [-84, -150], [10, -70], [-40, 10], [70, 80], [0, 160], [66, 230], [20, 300]]; if (on) { clip(() => { g.beginPath(); g.rect(-240, -300, 480, 620 * gr); }, () => { line(p, "#7A2338", 34); line(p, C.ink, 20); line([[10, -70], [90, -110], [130, -90]], C.ink, 11); line([[-40, 10], [-120, 60], [-150, 40]], C.ink, 11); line([[70, 80], [150, 110]], C.ink, 11); }); if (gr > 0.5) at2(4, -26, () => { [-1, 1].forEach((q) => { circ(q * 46, 0, 45, C.ink); eye(q * 46, 0, 38, { look: [0.8 * Math.sin(t * 6), -0.3], shock: 0.4, lid: 0.15, blink: blink(t, 0.9) }, "#7A2338"); }); }, { s: pr(t, c1 + 0.3, 0.3, E.back) }); } }
        }); }, { s: 1 + 0.05 * hit(t, a, 0.4) }); if (!bad && t > pl - 0.05) { tag(s, x, 1742, 72, C.mintS, "#FFF", { s: pr(t, pl - 0.05, 0.3, E.back) }); tick(x + 176, 1262, 58, pr(t, pl - 0.05, 0.3, E.back)); } if (bad && t > ak - 0.05) tag("ASK!", x, 1742, 92, C.coral, "#FFF", { s: pr(t, ak - 0.05, 0.3, E.back) * (1 + 0.05 * Math.sin(t * 9)) }); if (!on) text("?", x, 1590, 190, "#6C5A84"); });
  }

  // ---------- fixed on screen ----------
  function heads(t) {
    const o = (...a) => one(t, ...a);
    if (t > F - 0.33) return o(F - 0.28, 99, "THIS BRIDGE", 116, C.cream, "CAN SLIDE", C.yel, { ss: 124 });
    o(0, Z.high[0] + 0.12, "THIS BRIDGE", 116, C.cream, "CAN SLIDE", C.yel, { ss: 124, p: 0.2 * hit(t, at("vo01", 3), 0.4) });
    o(Z.high[0] + 0.28, Z.sway[0] + 0.1, "KL\u2019S TWIN TOWERS", 92, C.cream, t < w("vo02", 5) ? null : "170 METRES UP", C.yel, { ss: 104 });
    o(Z.sway[0] + 0.26, w("vo03", 7) - 0.03, "TALL TOWERS", 108, C.cream, t < w("vo03", 3) ? null : "SWAY", C.yel, { ss: 124 }); o(w("vo03", 7), Z.tight[0] + 0.1, "EACH ONE", 112, C.cream, t < w("vo03", 11) ? null : "ON ITS OWN", C.yel, { ss: 112 });
    o(Z.tight[0] + 0.26, w("vo04", 7) - 0.03, "HOLD IT TIGHT", 104, C.cream, t < w("vo04", 4) ? null : "AT BOTH ENDS", C.yel, { ss: 106 }); o(w("vo04", 7), Z.slide[0] + 0.1, "SOMETHING", 112, C.cream, t < w("vo04", 9) ? null : "HAS TO GIVE", C.yel, { ss: 112 });
    o(Z.slide[0] + 0.26, w("vo05", 5) - 0.03, "SO THEY", 116, C.cream, t < w("vo05", 3) ? null : "LET GO", C.yel, { ss: 124 }); o(w("vo05", 5), Z.legs[0] + 0.1, "THE ENDS SLIDE", 98, C.cream, t < w("vo05", 12) ? null : (t < w("vo05", 14) ? "IN" : "IN AND OUT"), C.yel, { ss: 116 });
    o(Z.legs[0] + 0.26, w("vo06", 9) - 0.03, "TWO LONG LEGS", 98, C.cream, t < w("vo06", 4) ? null : "HOLD IT UP", C.yel, { ss: 114 }); o(w("vo06", 9), Z.strip[0] + 0.1, "ON JOINTS", 112, C.cream, t < w("vo06", 11) ? null : "THAT TURN", C.yel, { ss: 114 });
    o(Z.strip[0] + 0.26, w("vo07", 7) - 0.03, "YOUR CONDO?", 104, C.cream, t < w("vo07", 4) ? null : "A TINY VERSION", C.yel, { ss: 98 }); o(w("vo07", 7), w("vo07", 18) - 0.03, "THIS STRIP", 112, C.cream, t < w("vo07", 15) ? null : "HIDES A GAP", C.yel, { ss: 112 }); o(w("vo07", 18), Z.look[0] + 0.1, "SO TWO BLOCKS", 98, C.cream, t < w("vo07", 21) ? null : "CAN MOVE", C.yel, { ss: 120 });
    o(Z.look[0] + 0.26, w("vo08", 7) - 0.03, "LOOK", 120, C.cream, t < w("vo08", 6) ? null : "DOWN", C.yel, { ss: 124 }); o(w("vo08", 7), w("vo08", 12) - 0.03, "STRAIGHT?", 112, C.cream, t < w("vo08", 11) ? null : "PLANNED", C.yel, { ss: 120 }); o(w("vo08", 12), at("vo09", 0) - 0.1, "CROOKED?", 112, C.cream, t < w("vo08", 15) ? null : "ASK", C.yel, { ss: 124 });
  }
  const NOTES = [];

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  function world(t) {
    const S = [[Z.high, onIt, highScene, 0, 1], [Z.sway, highScene, swayScene, 1, 0], [Z.tight, swayScene, tightScene, 1, 0], [Z.slide, tightScene, slideScene, 1, 0], [Z.legs, slideScene, legsScene, 0, 1], [Z.strip, legsScene, stripScene, 1, 0], [Z.look, stripScene, lookScene, 1, 0], [Z.home, lookScene, (q) => onIt(q - F), 0, -1]];
    for (const [z, a, b, dx, dy] of S) { if (t < z[0]) return a(t); if (inside(t, z)) return push(() => a(t), () => b(t), pr(t, ...z, E.io), dx, dy); }
    return onIt(t - F); // time below zero runs into the first frame
  }

  // ---------- fixed on screen: titles, small print, the ask (from the-other-14) ----------
  const one = (t, a, b, s, size, c, sub, sc, { p = 0, ss = 50 } = {}) => { if (t < a - 0.05 || t >= b) return; const k = a <= 0 ? 1 : pr(t, a - 0.05, 0.3, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in); at2(540, ss > 80 ? 334 : 352, () => text(s, 0, 28, size, c, { sh: C.ink }), { s: k * o * (1 + 0.16 * p) }); if (sub) at2(540, ss > 80 ? 458 : 440, () => text(sub, 0, 14, ss, sc, { sh: C.ink }), { s: k * o }); };
  function note(t) { NOTES.forEach(([a, b, ls]) => { if (t < a || t > b + 0.1) return; g.save(); g.globalAlpha *= pr(t, a, 0.25) * (1 - pr(t, b, 0.1)); ls.forEach((s, i) => text(s, 540, 1230 + i * 40, 34, C.cream, { sh: "rgba(10,2,40,.75)", d: 2 })); g.restore(); }); }
  function button(t) {
    const f = at(ASK, 0), n = at(ASK, 1), m = at(ASK, 2), tap = fin(ASK) + 0.02, gone = 1 - pr(t, F - 0.42, 0.18, E.in), k = pr(t, f - 0.05, 0.4, E.back) * gone, p1 = hit(t, tap, 0.35); if (k <= 0) return;
    at2(540, 350, () => { rect(-352, -62, 704, 142, "#8E2340", 44); at2(0, 12 * p1, () => { rect(-352, -74, 704, 138, C.coral, 44); rect(-328, -65, 656, 18, "rgba(255,255,255,.22)", 9); text("Follow senanghomes", 0, 20, 66, "#FFF", { sh: C.coralS }); }); }, { s: k * (1 + 0.04 * hit(t, n, 0.4)) });
    const q = pr(t, m - 0.05, 0.35, E.back) * gone; if (q > 0) at2(540, 474, () => text("for more information like this", 0, 14, 46, C.cream, { sh: C.ink }), { s: q });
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
