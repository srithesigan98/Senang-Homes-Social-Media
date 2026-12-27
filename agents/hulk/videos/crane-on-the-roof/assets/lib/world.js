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

  // ==================== How does the crane get down? ====================
  // A crane stuck on a roof -> not in the lift, not from the ground -> one last job: it lifts a smaller crane -> the small one takes it apart -> an even smaller one does the same -> by hand, down the lift shaft -> the tallest towers -> your condo: smile, but the inside takes time -> back on the roof, loops.
  const F = Q.film, ASK = "vo09";
  const Z = { lift: [at("vo02", 0) - 0.34, 0.45], last: [at("vo03", 0) - 0.32, 0.45], again: [at("vo05", 0) - 0.32, 0.45], hand: [at("vo06", 0) - 0.32, 0.45], tall: [at("vo07", 0) - 0.32, 0.45], condo: [at("vo08", 0) - 0.32, 0.45], home: [at("vo09", 0) - 0.34, 0.45] };
  const w = (v, i) => at(v, i) - 0.02;
  const sky = (a, b, y = 800) => { g.fillStyle = a; g.fillRect(-40, -40, W + 80, H + 80); halo(540, y, [1200, 940, 720, 520, 340], [0.12, 0.24, 0.38, 0.54, 0.72].map((q) => mix(a, b, q))); };
  const room = (x, y, a, b, c, fn) => { rect(x, y, a, b, c, 8); clip(() => box(x, y, a, b, 8), fn); };

  // ---------- the cast: tower cranes with eyes ----------
  const PALC = { big: [C.yel, C.yelS, "#C97A12"], mid: ["#4FA3FF", "#2C6FD1", "#1E4FA0"], tiny: [C.mint, C.mintS, "#14785E"] };
  const lattice = (x0, y0, x1, y1, wd, c, cs, n) => { const L = Math.hypot(x1 - x0, y1 - y0); if (L < 4) return; at2(x0, y0, () => { line([[0, -wd / 2], [L, -wd / 2]], cs, wd * 0.2); line([[0, wd / 2], [L, wd / 2]], cs, wd * 0.2); const k = Math.max(1, Math.round(n || L / wd)); for (let i = 0; i < k; i++) { const a = (i / k) * L, b = ((i + 1) / k) * L; line([[a, i % 2 ? wd / 2 : -wd / 2], [b, i % 2 ? -wd / 2 : wd / 2]], c, wd * 0.15); line([[b, -wd / 2], [b, wd / 2]], c, wd * 0.12); } line([[0, -wd / 2], [L, -wd / 2]], c, wd * 0.13); line([[0, wd / 2], [L, wd / 2]], c, wd * 0.13); }, { r: Math.atan2(y1 - y0, x1 - x0) }); };
  const cab = (x, y, u, t, p, o = {}) => at2(x, y, () => { const [m, d] = PALC[p]; rect(-46, -84, 92, 90, d, 18); rect(-46, -90, 92, 88, m, 18); rect(-36, -40, 72, 30, C.navy, 8); rect(-32, -36, 64, 22, "#BDEBFF", 6); [-1, 1].forEach((q) => { circ(q * 25, -92 + 3, 25, d); circ(q * 25, -92, 24, m); eye(q * 25, -92, 18.5, { look: [0, 0.5], shock: 0, lid: 0, blink: blink(t, o.seed || 0), ...o }, m); }); const op = o.open || 0; if (op > 0.05) ell(0, -54, 11, 4 + 11 * op, C.ink); else { g.beginPath(); g.moveTo(-13, -58); g.quadraticCurveTo(0, -58 + 14 * (o.mood == null ? 1 : o.mood), 13, -58); g.strokeStyle = C.ink; g.lineWidth = 5.5; g.lineCap = "round"; g.stroke(); } }, { s: u });
  const hook = (x, y, u, c = C.ink) => { rect(x - 15 * u, y - 12 * u, 30 * u, 24 * u, C.coral, 6 * u); g.beginPath(); g.arc(x, y + 26 * u, 14 * u, -Math.PI / 2, Math.PI * 0.85); g.strokeStyle = c; g.lineWidth = 7 * u; g.lineCap = "round"; g.stroke(); };
  // x, y = foot. o: p palette, u size, h mast, j jib to the right, cj counter-jib, hx where the hook hangs, hl cable length
  function crane(x, y, t, o = {}) {
    const { p = "big", u = 1, h = 300, j = 400, cj = 130, hx = null, hl = 80, f = 1, sway = 0.006 } = o, [m, d, dd] = PALC[p], wd = 46 * u;
    at2(x, y, () => { rect(-52 * u, -16 * u, 104 * u, 18 * u, dd, 5 * u); if (h > 4) lattice(0, 0, 0, -h, wd, m, d);
      if (o.head === 0) return; at2(0, -h, () => { const top = -168 * u; if (j > 6) { line([[0, top], [j * 0.62, -118 * u]], dd, 5 * u); lattice(20 * u, -108 * u, j, -108 * u, 28 * u, m, d); } if (cj > 6) { line([[0, top], [-cj * 0.8, -112 * u]], dd, 5 * u); lattice(-20 * u, -108 * u, -cj, -108 * u, 28 * u, m, d); rect(-cj - 6 * u, -112 * u, 58 * u, 66 * u, "#8E97C8", 6 * u); rect(-cj - 6 * u, -112 * u, 58 * u, 14 * u, "#B4BEF0", 6 * u); } poly([[-16 * u, -100 * u], [16 * u, -100 * u], [0, top]], d); if (hx != null && j > 6) { rect(hx - 16 * u, -104 * u, 32 * u, 14 * u, C.ink, 4 * u); line([[hx, -92 * u], [hx, -92 * u + hl]], C.ink, 5 * u); if (!o.nohook) hook(hx, -92 * u + hl, u); } cab(0, 0, u, t, p, o); }, { r: sway * Math.sin(t * 1.7 + (o.seed || 0)) }); }, { sx: f, sy: 1, a: o.a == null ? 1 : o.a });
  }
  const helmet = (kind, x, y, s, f, t, air = 0) => { if (kind === "hornbill") return hat(x, y, s, f, t, air); const [a, b] = kind === "goose" ? [30, -204] : [20, -114]; at2(x, y - air, () => at2(a, b, () => { rect(-40, -8, 80, 12, C.yelS, 6); g.beginPath(); g.arc(0, -4, 31, Math.PI, 0); g.closePath(); fill(C.yel); rect(-6, -39, 12, 34, C.yelL, 5); }, { r: -0.06 }), { sx: s * f, sy: s }); };
  const crew = (kind, x, y, s, f, t, o = {}) => { bird(kind, x, y, { t, s, f, ...o }); helmet(kind, x, y, s, f, t, (o.air || 0) > 1 ? o.air : 0); };
  // the tower seen from outside, roof at y
  function block(x0, x1, y, t, c = ["#5B4BC9", "#4636A8", "#7F6FE8"]) { const wd = x1 - x0; rect(x0, y, wd, H, c[0]); rect(x1 - 46, y, 46, H, c[1]); rect(x0 - 16, y - 4, wd + 32, 34, C.cream, 8); rect(x0 - 16, y + 22, wd + 32, 10, "#D9BFA0", 4); for (let r = 0; r < 12; r++) for (let q = 0; q < Math.floor((wd - 90) / 118); q++) { const on = rnd(r * 13 + q * 7 + 2) > 0.42; rect(x0 + 34 + q * 118, y + 76 + r * 100, 88, 62, c[1], 8); rect(x0 + 39 + q * 118, y + 81 + r * 100, 78, 52, on ? "#FFE08A" : "#8FC7FF", 5); if (!on) poly([[x0 + 44 + q * 118, y + 130 + r * 100], [x0 + 74 + q * 118, y + 83 + r * 100], [x0 + 92 + q * 118, y + 83 + r * 100], [x0 + 62 + q * 118, y + 130 + r * 100]], "rgba(255,255,255,.35)"); } }
  // a lorry. x, y = middle of the wheels on the road
  function lorry(x, y, s, t, c, cs, load) { at2(x, y, () => { ell(0, 4, 250, 12, "rgba(10,4,40,.3)"); rect(-250, -66, 380, 26, "#5E6AA8", 6); rect(136, -150, 116, 112, c, 18); rect(220, -150, 32, 112, cs, 12); rect(176, -134, 60, 48, "#BDEBFF", 8); [-196, -120, 60, 192].forEach((X) => { circ(X, -26, 31, C.ink); circ(X, -26, 14, "#CFC9EE"); line([[X, -26], [X + 11 * Math.cos(t * 14), -26 + 11 * Math.sin(t * 14)]], C.ink, 5); }); if (load) load(); }, { s }); }

  // ---------- 1. stuck on the roof ----------
  function stuck(t) { // below zero it is the end of the film
    sky("#1557C0", "#A6E6FF", 760); [[960, 640, 0.6, -7], [880, 1240, 0.8, 7], [1000, 1480, 0.7, -8]].forEach(([x, y, s, v]) => cloud(x + v * t, y, s, "rgba(255,255,255,.9)"));
    rect(-40, 1700, W + 80, H, "#2FA36F"); rect(-40, 1760, W + 80, 60, "#4A5688"); for (let i = 0; i < 7; i++) rect(640 + i * 90, 1787, 50, 7, "#FFE08A", 3); [[700, 1712, 0.62], [800, 1716, 0.5], [1010, 1712, 0.6]].forEach(([x, y, s], i) => house(x, y, s, "#FFF1D6", i % 2 ? "#8A4DE8" : C.coral)); tree(890, 1716, 0.9); tree(950, 1716, 0.7);
    block(60, 610, GY, t); const lk = Math.sin(t * 1.5); crane(300, GY, t, { u: 1.12, h: 262, j: 640, cj: 190, hx: 590, hl: 560 + 26 * Math.sin(t * 1.3), look: [0.55 + 0.4 * lk, 0.95], shock: 0.75, open: 0.8, sway: 0.012 }); for (let i = 0; i < 3; i++) { const u = mod(t * 1.3 + i / 3, 1); ell(238 - 40 * u, 650 + 60 * u, 9, 15, `rgba(191,236,255,${1 - u})`, 0.5); }
    crew("goose", 480, GY, 0.82, 1, t, { look: [0.8, -0.9], w: 1.8 }); crew("king", 150, GY, 0.95, 1, t, { look: [0.6, -0.9], w: 1.7 });
    for (let i = 0; i < 4; i++) at2(890, 1330 + i * 92 + 14 * Math.sin(t * 4), () => line([[-30, -16], [0, 14], [30, -16]], `rgba(255,246,227,${0.35 + 0.5 * Math.abs(Math.sin(t * 3 - i * 0.7))})`, 15));
  }

  // ---------- 2. not in the lift, not from the ground ----------
  function liftScene(t) {
    const A = "vo02", li = w(A, 5), no = w(A, 6), rc = w(A, 12), J = pr(t, Z.lift[0] + 0.3, 0.5, E.out), k = pr(t, no, 0.8, E.out), jam = hit(t, li, 0.6); rect(-40, -40, W + 80, H + 80, "#7A2F8E"); halo(540, 780, [960, 700, 460], ["#893A9C", "#9A48AB", "#AD59BB"]); rect(-40, GY + 6, W + 80, 60, "#4A1A5E"); rect(-40, GY + 6, W + 80, 12, "#C98AD6");
    // the lift, much too small
    rect(560, 560, 380, 450, "#5E6AA8", 12); rect(586, 586, 328, 424, "#1B1147", 6); rect(600, 600, 300, 410, "#FFE08A"); for (let i = 0; i < 3; i++) rect(650 + i * 72, 610, 50, 10, "#FFF"); const cl = 60 + 26 * Math.abs(Math.sin(t * 5)); rect(586, 586, cl, 424, "#CFC9EE"); rect(914 - cl, 586, cl, 424, "#B9B2E2"); rect(586 + cl - 8, 586, 8, 424, "#8E97C8"); rect(914 - cl, 586, 8, 424, "#8E97C8"); tag(Math.sin(t * 12) > 0 ? "TOO BIG" : "TOO BIG", 750, 566, 44, C.coral, "#FFF", { s: 1 + 0.1 * jam });
    at2(lerp(150, 330, J) + 8 * jam * Math.sin(t * 60), GY, () => { crane(0, 0, t, { u: 0.92, h: 210, j: 380, cj: 150, hx: 330, hl: 60, look: [0.9, 0], shock: 0.5 + 0.5 * jam, open: 0.6 * jam, mood: -0.6 }); }, { r: -0.03 * jam });
    // the ground crane reaches as far as it can
    rect(-40, 1240, W + 80, H, "#2A78D0"); halo(540, 1700, [620, 420], ["#3C8CE2", "#52A0F0"]); rect(-40, 1808, W + 80, 160, "#4A5688"); rect(-40, 1808, W + 80, 12, "#7C88C0"); block(760, 1130, 1130, t); rect(740, 1240, 400, 8, "#2A78D0"); const tip = [lerp(420, 610, k), lerp(1640, 1376, k)], b0 = [300, 1700]; lattice(b0[0], b0[1], tip[0], tip[1], 34, C.coralL, C.coralS); line([tip, [tip[0], tip[1] + 60 + 10 * Math.sin(t * 5)]], C.ink, 6); hook(tip[0], tip[1] + 66 + 10 * Math.sin(t * 5), 0.9);
    lorry(300, 1812, 0.98, 0, C.coral, C.coralS, () => { rect(-110, -132, 150, 76, C.coral, 14); [-1, 1].forEach((q) => { circ(-34 + q * 30, -140, 29, C.coral); eye(-34 + q * 30, -140, 22, { look: [0.6, -0.9], shock: 0.4 * k, lid: 0, blink: blink(t, 1) }, C.coral); }); }); if (t > rc - 0.2) { const q = pr(t, rc - 0.2, 0.3, E.back); g.setLineDash([20, 16]); line([[tip[0] + 10, tip[1] - 26], [tip[0] + 10, 1262]], C.yel, 9); g.setLineDash([]); cross(tip[0] + 10, 1316, 48, q); }
  }

  // ---------- 3, 4 and 5. a crane lifts a smaller crane, which takes it apart ----------
  // o: big and small palettes and sizes, a = lift starts, b = it stands, c = it starts taking apart, d = seconds between pieces
  function job(t, o) {
    const X1 = 292, X2 = 566, XD = 884, U = o.U, V = o.V, n = clamp(Math.floor((t - o.c) / o.d) + 1, 0, 6), up = pr(t, o.a, o.b - o.a - 0.5, E.io), sw = pr(t, o.b - 0.5, 0.5, E.io), stand = t >= o.b;
    // pieces off, one at a time: jib, counter-jib, head, mast, mast, mast
    const f = (i) => (t < o.c ? 1 : n > i ? 0 : 1), mast = n < 4 ? o.H : o.H * (1 - (n - 3) / 3), jib = f(0) * (XD - X1); if (n < 6) crane(X1, GY, t, { p: o.p, u: U, h: mast, j: jib, cj: f(1) * 175 * U, head: f(2), hx: stand ? (XD - X1) * 0.4 : lerp(XD - X1, X2 - X1, sw), hl: stand ? 50 : lerp(1150, 0, up) + (GY - (GY - o.H - 92 * U) - o.K - 168 * V - 26), nohook: !stand, look: stand ? [0.8, 0.2] : [0.9, lerp(0.9, 0.3, up)], shock: t > o.c ? 0.3 : 0, mood: 1, open: t > o.c ? 0.3 : 0 });
    // the small one, on the cable and then on its feet
    const y = stand ? GY : lerp(GY + 1150, GY, up) - 6, x = lerp(XD, X2, sw); crane(x, y, t, { p: o.q, u: V, h: o.K, j: stand ? (XD - X2) * pr(t, o.b, 0.35, E.back) : 90 * V, cj: 110 * V, hx: stand ? XD - X2 : null, hl: 60, nohook: t > o.c, look: stand ? [t > o.c ? -0.8 : 0.4, 0.2] : [-0.4, -0.8], shock: stand ? 0 : 0.5, open: stand ? 0 : 0.6, sway: stand ? 0.006 : 0.05, seed: 2 }); if (Math.abs(t - o.b - 0.2) < 0.3 && stand) { const q = (t - o.b) / 0.5; [-1, 1].forEach((s) => circ(X2 + s * (40 + 90 * q), GY - 8, 24 * (1 - q), "rgba(255,255,255,.6)")); }
    // what goes down
    if (t > o.c) { const top = GY - o.K - 92 * V, last = Math.max(0, n - 1); line([[XD, top], [XD, H + 40]], C.ink, 5); for (let i = 0; i < 7; i++) { const a = o.c + i * o.d; if (t < a) continue; const q = t - a, yy = top + 60 + 150 * E.out(clamp(q / 0.3)) + (178 / o.d) * q; if (yy > H + 220) continue; const k = i % 6; at2(XD, yy, () => { hook(0, -84, 0.7); line([[0, -56], [-60, 0]], C.ink, 5); line([[0, -56], [60, 0]], C.ink, 5); if (k === 2) { cab(0, 96, U * 0.92, t, o.p, { look: [0, -0.9], open: 0.5, mood: 1 }); line([[44 * U, 40], [92 * U, 0 - 24 * Math.sin(t * 12)]], PALC[o.p][1], 12); } else if (k === 1) { lattice(-70, 14, 70, 14, 30, PALC[o.p][0], PALC[o.p][1]); rect(-32, 26, 64, 58, "#8E97C8", 6); } else lattice(-92 * U, 20, 92 * U, 20, 44 * U, PALC[o.p][0], PALC[o.p][1], 5); }, { r: 0.05 * Math.sin(t * 2.4 + i) }); } }
  }
  const roofBack = (t, a, b) => { sky(a, b, 760); [[990, 610, 0.6, -6], [940, 1330, 0.7, 6], [1020, 1660, 0.8, -6]].forEach(([x, y, s, v]) => cloud(x + v * t, y, s, "rgba(255,255,255,.7)")); };
  function lastScene(t) {
    const A = "vo03", B = "vo04", ap = w(B, 3); roofBack(t, "#0E7C8E", "#B8F5DC"); block(60, 690, GY, t, ["#E8795A", "#C95B40", "#FF9C7A"]); job(t, { p: "big", q: "mid", U: 1.22, V: 0.9, H: 226, K: 136, a: Z.last[0] + 0.35, b: w(A, 10) + 0.42, c: ap, d: 0.52 });
    crew("king", 432, GY + 2, 0.86, 1, t, { look: [0.7, -0.7], w: 1.2 + 0.5 * Math.sin(t * 8) }); }
  function againScene(t) {
    const A = "vo05"; roofBack(t, "#8E2F7E", "#FFC2A0"); block(60, 690, GY, t, ["#3F6FD8", "#2C53B0", "#6E95F0"]); job(t, { p: "mid", q: "tiny", U: 1.0, V: 0.68, H: 186, K: 112, a: Z.again[0] + 0.1, b: w(A, 5) + 0.42, c: w(A, 8), d: 0.24 }); crew("hornbill", 434, GY + 2, 0.72, 1, t, { look: [0.7, -0.7], w: 1.2 + 0.5 * Math.sin(t * 8) });
  }

  // ---------- 6. by hand, and down inside ----------
  function handScene(t) {
    const A = "vo06", hd = w(A, 11), dn = w(A, 13), ins = w(A, 16), T = clamp((t - w(A, 6)) / (dn - w(A, 6) - 0.2)), n = Math.floor(T * 5), D = pr(t, dn - 0.1, 2.0, E.io); sky("#3A2AA8", "#FFB59E", 780); [[150, 620, 0.6, 6], [930, 600, 0.6, -6]].forEach(([x, y, s, v]) => cloud(x + v * t, y, s, "rgba(255,230,220,.55)"));
    // the shaft, cut open
    rect(-40, GY, W + 80, H, "#5B4BC9"); rect(-40, GY, W + 80, 32, C.cream); const cs = ["#FFD98A", "#8FD8FF", "#FFC2B0", "#B7F0D4", "#D9C6FF", "#FFD98A"]; for (let r = 0; r < 4; r++) [[-40, 372], [748, 372]].forEach(([x, wd], q) => { const y = 1080 + r * 216; room(x, y, wd, 180, cs[(r * 2 + q) % 6], () => { if ((r + q) % 3 === 0) { rect(x + 80, y + 118, 200, 70, "#8A4DE8", 18); } else if ((r + q) % 3 === 1) tree(x + 190, y + 184, 1.7); else { rect(x + 90, y + 120, 170, 70, "#A9572A", 8); rect(x + 112, y + 46, 126, 78, C.ink, 6); rect(x + 119, y + 53, 112, 64, "#7FD8FF", 4); } }); });
    rect(352, GY + 32, 376, H, "#160F3E"); [372, 700].forEach((x) => rect(x, GY + 32, 10, H, "#3A2F86")); const cy = lerp(1500, 1870, D); line([[540, GY + 30], [540, cy - 296]], "#8E97C8", 9); rect(386, cy - 300, 308, 306, "#5E6AA8", 14); rect(402, cy - 284, 276, 274, "#FFE9B8", 6); rect(402, cy - 284, 276, 24, "#FFF");
    // who is on the roof, who is in the lift
    const inCar = t > dn - 0.12, mt = 1 - n / 5; if (!inCar) { crane(540, GY, t, { p: "tiny", u: 0.98, h: 128 * Math.min(1, mt * 1.25), j: n > 0 ? 0 : 230, cj: n > 1 ? 0 : 120, head: n > 3 ? 0 : 1, look: [Math.sin(t * 5) * 0.8, 0.6], open: 0.4, mood: 1 }); [["hornbill", 300, 1, 1.12], ["goose", 800, -1, 1.08]].forEach(([k, x, f, s], i) => { const a = 0.6 * Math.sin(t * 13 + i * 2); crew(k, x, GY + 2, s, f, t, { look: [0.9, -0.2], w: 0.5 + 0.35 * Math.sin(t * 13 + i * 2) }); at2(x + f * 104, GY - 96, () => { line([[0, 0], [f * 66, -30]], "#CFC9EE", 15); g.beginPath(); g.arc(f * 78, -36, 20, f > 0 ? 0.6 : 0.6 + Math.PI * 0.4, f > 0 ? 0.6 + Math.PI * 1.55 : 0.6 + Math.PI * 1.95); g.strokeStyle = "#CFC9EE"; g.lineWidth = 12; g.stroke(); }, { r: a * f }); }); }
    for (let i = 0; i < Math.min(n, 5); i++) { const X = [150, 930, 180, 900, 164][i], q = pr(t, w(A, 6) + ((i + 1) / 5) * (dn - w(A, 6) - 0.2), 0.3, E.back); if (!inCar) at2(X, GY - 24 - Math.floor(i / 2) * 44, () => (i === 3 ? cab(0, 26, 0.7, t, "tiny", { look: [0, -0.5] }) : lattice(-66, 0, 66, 0, 34, C.mint, C.mintS, 4)), { s: q }); }
    if (inCar) { [0, 1, 2].forEach((i) => lattice(420, cy - 34 - i * 40, 560, cy - 34 - i * 40, 30, C.mint, C.mintS, 4)); cab(618, cy - 12, 0.86, t, "tiny", { look: [0, D > 0.9 ? -0.4 : 0.4], open: 0.3, mood: 1 }); crew("king", 478, cy - 134, 0.92, 1, t, { look: [0.6, 0], legs: true }); crew("hornbill", 220, GY + 2, 1.12, 1, t, { look: [0.6, 1], w: 1.2 + 0.5 * Math.sin(t * 9) }); crew("goose", 860, GY + 2, 1.08, -1, t, { look: [0.6, 1], w: 1.2 + 0.5 * Math.sin(t * 9 + 1) }); }
  }

  // ---------- 7. the tallest towers ----------
  function tallScene(t) {
    const A = "vo07", tl = w(A, 3), by = w(A, 6); sky("#7A2A86", "#FFB37A", 840); glow(540, 900, 460, "#FFE0A0", 0.5); skyline(GY + 20, "#8E3F92", "#7A327F", "#FFE9A8", 81); [[230, 330, 150, "#4FA3FF", "#2C6FD1", 0], [540, 440, 176, "#FFF1D6", "#E0C6A0", 1], [860, 360, 156, "#8CEBCB", "#4FC9A2", 2]].forEach(([x, h, wd, m, d, i]) => { const y = GY + 6, b = 8 * Math.abs(Math.sin(t * 4 + i)); poly([[x - wd / 2, y], [x + wd / 2, y], [x + wd * 0.36, y - h + 70 - b], [x - wd * 0.36, y - h + 70 - b]], m); poly([[x + wd * 0.2, y], [x + wd / 2, y], [x + wd * 0.36, y - h + 70 - b], [x + wd * 0.14, y - h + 70 - b]], d); poly([[x - wd * 0.36, y - h + 70 - b], [x + wd * 0.36, y - h + 70 - b], [x, y - h - b]], d); line([[x, y - h - b], [x, y - h - 34 - b]], d, 9); for (let r = 0; r < 5; r++) for (let q = -1; q < 2; q++) if (y - 40 - r * 40 > y - h + 200) rect(x + q * wd * 0.22 - 11, y - 46 - r * 40, 22, 24, C.yelL, 4); at2(x, y - h + 140 - b, () => face({ skin: d, look: [0, 0.8], mood: 1, open: 0.4 * hit(t, by, 0.7), blink: blink(t, i) }), { s: wd / 158 }); [-1, 1].forEach((q) => line([[x + q * wd * 0.42, y - h + 190], [x + q * wd * 0.68, y - h + 120 - 34 * Math.sin(t * 11 + i + q)]], d, 14)); });
    // three lorries go home, largest first
    rect(-40, GY + 6, W + 80, H, "#2FA36F"); rect(-40, GY + 6, W + 80, 16, "#5CD39A"); [[1486, "big", 1.0, C.coral, C.coralS], [1690, "mid", 0.78, "#8A4DE8", "#6430BC"], [1862, "tiny", 0.6, "#FF8A2B", "#D8640F"]].forEach(([y, p, s, c, cs], i) => { rect(-40, y - 30, W + 80, 60, "#4A5688"); rect(-40, y - 30, W + 80, 6, "#7C88C0"); for (let q = 0; q < 8; q++) rect(mod(q * 160 - t * 200, 1280) - 100, y + 6, 74, 7, "#FFE08A", 3); const x = lerp(260, 700, clamp((t - Z.tall[0]) / 3.1)) + i * 70 - 30; lorry(x, y, s, t, c, cs, () => { lattice(-240, -94, 100, -94, 44, PALC[p][0], PALC[p][1]); cab(-60, -116, 0.92, t, p, { look: [-0.7, -0.6], seed: i, open: 0.3 }); line([[-14, -170], [30, -214 - 20 * Math.sin(t * 12 + i)]], PALC[p][1], 13); line([[-106, -170], [-150, -214 + 20 * Math.sin(t * 12 + i)]], PALC[p][1], 13); }); });
  }

  // ---------- 8. your condo ----------
  function condoScene(t) {
    const A = "vo08", sm = w(A, 7), dp = w(A, 8), ins = w(A, 13), P = pr(t, dp, 0.3, E.back); sky("#1C6FD0", "#C9F2FF", 760); [[190, 600, 0.65, 7], [880, 620, 0.6, -6]].forEach(([x, y, s, v]) => cloud(x + v * t, y, s, "rgba(255,255,255,.9)")); rect(-40, GY + 6, W + 80, H, "#2FA36F"); rect(-40, GY + 6, W + 80, 18, "#5CD39A");
    lorry(lerp(620, 1420, pr(t, Z.condo[0] + 0.5, 2.1, E.io)), GY - 8, 0.62, t, C.coral, C.coralS, () => { lattice(-240, -94, 100, -94, 44, C.yel, C.yelS); cab(-60, -116, 1, t, "big", { look: [-0.8, -0.3], open: 0.4 }); line([[-14, -170], [34, -220 - 24 * Math.sin(t * 12)]], C.yelS, 14); });
    flats(420, GY + 12, 300, 446, { k: "cream", look: [t > dp ? -0.2 : 0.8, t > dp ? 0.9 : 0], mood: t > sm - 0.05 && t < dp ? 1.7 : 0.6, blink: blink(t, 0.3), sq: 0.08 * hit(t, sm, 0.4), open: t > dp ? 0.3 : 0 }); confetti(t, sm, 420, 560, 26, { vx: 420, vy: 520 });
    // the goose has packed already
    const j = t < dp && t > sm ? 40 * Math.abs(Math.sin(t * 8)) : 0; bird("goose", 850, GY + 34 - j, { t, s: 1.3, f: -1, look: [0.6, 0], shock: 0.7 * P, open: t > sm && t < dp ? 0.7 : 0.3 * P, w: t < dp && t > sm ? 0.9 + 0.8 * Math.sin(t * 15) : 1.8 }); [[1000, 0], [990, 84]].forEach(([x, y], i) => { rect(x - 58, GY - 50 - y, 116, 84, "#D9A066", 6); rect(x - 58, GY - 50 - y, 116, 18, "#B97F45", 6); rect(x - 12, GY - 50 - y, 24, 84, "#EBC08C"); }); if (P > 0) at2(664, GY - 206, () => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i + 0.5) * (TAU / 8); i ? g.lineTo(Math.cos(a) * 92, Math.sin(a) * 92) : g.moveTo(Math.cos(a) * 92, Math.sin(a) * 92); } g.closePath(); fill("#FFF"); g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i + 0.5) * (TAU / 8); i ? g.lineTo(Math.cos(a) * 80, Math.sin(a) * 80) : g.moveTo(Math.cos(a) * 80, Math.sin(a) * 80); } g.closePath(); fill(C.coralS); text("WAIT", 0, 19, 54, "#FFF"); }, { s: P, r: -0.08 });
    // inside, still busy
    rect(30, 1246, 1020, 660, "#FFF1D6", 16); const rm = [[52, 1268, "#FFD98A"], [552, 1268, "#8FD8FF"], [52, 1582, "#FFC2B0"], [552, 1582, "#B7F0D4"]]; rm.forEach(([x, y, c], i) => room(x, y, 476, 292, c, () => { const yb = y + 288;
      if (i === 0) { const k = clamp(0.5 + 0.5 * Math.sin(t * 2.2)); rect(x + 250, y, 230, 292, "#FF8A7D"); rect(x + 250, y, 230, 292 * 0.12, "#FF8A7D"); crew("hornbill", x + 120, yb, 1.05, 1, t, { look: [0.8, -0.6], w: 0.2 + 0.4 * k }); const ry = y + 60 + 130 * k; line([[x + 186, yb - 96], [x + 282, ry]], "#7A3B12", 11); rect(x + 250, ry - 26, 92, 44, "#FFF", 14); rect(x + 250, ry - 26, 92, 20, "#FF5E5B", 12); }
      if (i === 1) { for (let r = 0; r < 4; r++) for (let q = 0; q < 6; q++) if (q + r * 6 < 9 + Math.floor(mod(t * 2.4, 12))) rect(x + 214 + q * 44, y + 24 + r * 52, 40, 48, (q + r) % 2 ? "#FFF" : "#D6F2FF", 4); crew("king", x + 104, yb, 1.22, 1, t, { look: [0.8, -0.5], w: 0.5 + 0.4 * Math.sin(t * 9) }); }
      if (i === 2) { const on = Math.sin(t * 7) + Math.sin(t * 17) > 0; line([[x + 320, y], [x + 320, y + 70]], C.ink, 7); if (on) glow(x + 320, y + 110, 150, "#FFF3A0", 0.9); circ(x + 320, y + 104, 36, on ? C.yelL : "#CFC9EE"); rect(x + 304, y + 60, 32, 24, "#8E97C8", 5); line([[x + 470, y + 220], [x + 400, y + 240], [x + 420, y + 180], [x + 360, y + 200]], C.coral, 9); crew("goose", x + 130, yb, 0.96, 1, t, { look: [0.7, -0.9], w: 1.0, shock: on ? 0 : 0.4 }); }
      if (i === 3) { rect(x + 230, y + 60, 210, 232, "#A9572A", 8); rect(x + 244, y + 74, 182, 218, "#C97A45", 6); circ(x + 400, y + 190, 11, C.yel); const a = 0.4 * Math.sin(t * 10); crew("hornbill", x + 110, yb, 0.98, 1, t, { look: [0.9, -0.1], w: 0.7 + a }); at2(x + 196, yb - 96, () => { rect(-8, -64, 16, 70, "#7A3B12", 6); rect(-34, -86, 68, 30, "#8E97C8", 6); }, { r: 0.7 + a }); }
    })); if (t > ins) tag("NOT READY YET", 540, 1576, 62, C.yel, C.ink, { s: pr(t, ins, 0.3, E.back) });
  }

  // ---------- fixed on screen ----------
  function heads(t) {
    const o = (...a) => one(t, ...a);
    if (t > F - 0.33) return o(F - 0.28, 99, "HOW DOES THIS", 112, C.cream, "GET DOWN?", C.yel, { ss: 124 });
    o(0, Z.lift[0] + 0.12, "HOW DOES THIS", 112, C.cream, "GET DOWN?", C.yel, { ss: 124, p: 0.25 * hit(t, at("vo01", 6), 0.4) });
    o(Z.lift[0] + 0.28, w("vo02", 6) - 0.03, "IT WON\u2019T FIT", 112, C.cream, t < w("vo02", 3) ? null : "IN THE LIFT", C.yel, { ss: 112 }); o(w("vo02", 6), Z.last[0] + 0.1, "NO CRANE BELOW", 98, C.cream, t < w("vo02", 11) ? null : "CAN REACH IT", C.yel, { ss: 104 });
    o(Z.last[0] + 0.26, w("vo03", 6) - 0.03, "ONE LAST", 116, C.cream, t < w("vo03", 5) ? null : "JOB", C.yel, { ss: 124 }); o(w("vo03", 6), w("vo04", 0) - 0.05, "IT LIFTS UP", 112, C.cream, t < w("vo03", 9) ? null : "A SMALLER CRANE", C.yel, { ss: 92 });
    o(w("vo04", 0), w("vo04", 8) - 0.03, "THE SMALL ONE", 104, C.cream, t < w("vo04", 3) ? null : "UNDOES THE BIG ONE", C.yel, { ss: 80 }); o(w("vo04", 8), Z.again[0] + 0.1, "PIECE", 116, C.cream, t < w("vo04", 11) ? null : "BY PIECE", C.yel, { ss: 120 });
    o(Z.again[0] + 0.26, w("vo05", 6) - 0.03, "THEN AN EVEN", 104, C.cream, t < w("vo05", 4) ? null : "SMALLER ONE", C.yel, { ss: 108 }); o(w("vo05", 6), Z.hand[0] + 0.1, "THE SAME", 116, C.cream, t < w("vo05", 11) ? null : "AGAIN", C.yel, { ss: 124 });
    o(Z.hand[0] + 0.26, w("vo06", 6) - 0.03, "THE LAST ONE", 108, C.cream, t < w("vo06", 4) ? null : "IS SO SMALL", C.yel, { ss: 108 }); o(w("vo06", 6), w("vo06", 12) - 0.03, "TAKEN APART", 108, C.cream, t < w("vo06", 10) ? null : "BY HAND", C.yel, { ss: 120 }); o(w("vo06", 12), Z.tall[0] + 0.1, "DOWN IT GOES", 108, C.cream, t < w("vo06", 16) ? null : "INSIDE", C.yel, { ss: 124 });
    o(Z.tall[0] + 0.28, w("vo07", 5) - 0.03, "THE TALLEST", 112, C.cream, t < w("vo07", 4) ? null : "TOWERS", C.yel, { ss: 120 }); o(w("vo07", 5), Z.condo[0] + 0.1, "SAY", 112, C.cream, t < w("vo07", 6) ? null : "GOODBYE", C.yel, { ss: 124 });
    o(Z.condo[0] + 0.26, w("vo08", 8) - 0.03, "CRANE GONE?", 112, C.cream, t < w("vo08", 7) ? null : "SMILE", C.yel, { ss: 124 }); o(w("vo08", 8), w("vo08", 12) - 0.03, "BUT DON\u2019T", 112, C.cream, t < w("vo08", 10) ? null : "PACK YET", C.yel, { ss: 120 }); o(w("vo08", 12), at("vo09", 0) - 0.1, "THE INSIDE", 112, C.cream, t < w("vo08", 15) ? null : "TAKES TIME", C.yel, { ss: 116 });
  }
  const NOTES = [
    [w("vo07", 1), Z.condo[0], ["Very tall towers only. Others can climb down the side."]],
  ];

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  function world(t) {
    const S = [[Z.lift, stuck, liftScene, 1, 0], [Z.last, liftScene, lastScene, 0, -1], [Z.again, lastScene, againScene, 1, 0], [Z.hand, againScene, handScene, 1, 0], [Z.tall, handScene, tallScene, 0, 1], [Z.condo, tallScene, condoScene, 1, 0], [Z.home, condoScene, (q) => stuck(q - F), 0, -1]];
    for (const [z, a, b, dx, dy] of S) { if (t < z[0]) return a(t); if (inside(t, z)) return push(() => a(t), () => b(t), pr(t, ...z, E.io), dx, dy); }
    return stuck(t - F); // time below zero runs into the first frame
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
