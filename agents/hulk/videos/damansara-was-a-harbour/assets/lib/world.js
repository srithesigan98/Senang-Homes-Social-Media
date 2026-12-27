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

  // ==================== Damansara used to be a harbour ====================
  // The name DAMANSARA is a person. It stands on a jetty -> last stop -> a road is cut -> it was huge -> it packs and walks north -> it multiplies -> PJ or KL? -> which one? -> the jetty again, loops.
  const F = Q.film, ASK = "vo09";
  const Z = { stop: [at("vo02", 0) - 0.34, 0.45], road: [at("vo03", 0) - 0.34, 0.45], big: [at("vo04", 0) - 0.34, 0.45], many: [at("vo06", 0) - 0.3, 0.4], split: [at("vo07", 0) - 0.32, 0.45], ad: [at("vo08", 0) - 0.32, 0.45], home: [at("vo09", 0) - 0.36, 0.45] };
  const w = (v, i) => at(v, i) - 0.02;
  const sky = (a, b, y = 800) => { g.fillStyle = a; g.fillRect(-40, -40, W + 80, H + 80); halo(540, y, [1200, 940, 720, 520, 340], [0.12, 0.24, 0.38, 0.54, 0.72].map((q) => mix(a, b, q))); };
  const name = (x, y, o) => letter("DAMANSARA", x, y, { k: 1, c: "coral", ...o });
  const captain = (x, y, s, t) => at2(x, y, () => { rect(-46, -30, 92, 30, "#FFF", 8); ell(0, -34, 62, 24, "#FFF"); ell(12, -32, 46, 20, "#DDE3FA"); rect(-48, -12, 96, 16, C.navy, 5); circ(0, -20, 10, C.yel); g.beginPath(); g.ellipse(0, 6, 50, 12, 0, 0, Math.PI); fill(C.ink); }, { s, r: 0.05 + 0.03 * Math.sin(t * 2) });
  const palm = (x, y, s, t = 0) => at2(x, y, () => { g.beginPath(); g.moveTo(-9, 0); g.quadraticCurveTo(-4, -90, 16, -170); g.lineTo(28, -166); g.quadraticCurveTo(14, -80, 12, 0); g.closePath(); fill("#7A4A1E"); [-2.75, -2.15, -1.5, -0.85, -0.3, 0.25].forEach((a, i) => at2(22, -170, () => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(50, -34, 112, 8); g.quadraticCurveTo(52, -2, 0, 8); g.closePath(); fill(i % 2 ? "#2FA36F" : "#1F7F58"); }, { r: a + 0.04 * Math.sin(t * 1.6 + i + x) })); }, { s });
  // a paddle steamer. x, y = middle of the waterline
  function boat(x, y, s, t, o = {}) {
    const b = 5 * Math.sin(t * 2.1), tl = 0.018 * Math.sin(t * 1.7) + (o.tilt || 0);
    for (let i = 0; i < 6; i++) { const u = mod(t * 0.42 + i / 6, 1); circ(x + s * (-26 - 150 * u + (o.f === -1 ? 300 * u : 0)), y - s * (262 + 150 * u), s * (18 + 34 * u), `rgba(255,255,255,${0.8 * (1 - u)})`); }
    at2(x, y + b, () => {
      rect(-44, -262, 40, 120, C.ink, 6); rect(-44, -240, 40, 26, C.coral); rect(-52, -270, 56, 16, C.ink, 5);
      rect(-120, -168, 210, 84, C.cream, 8); rect(-134, -180, 238, 18, C.coralS, 8); [-90, -34, 22].forEach((q) => { circ(q + 12, -124, 20, C.navy); circ(q + 12, -124, 14, "#8FE2FF"); });
      g.beginPath(); g.moveTo(-200, -88); g.lineTo(214, -88); g.quadraticCurveTo(196, -10, 130, 26); g.lineTo(-150, 26); g.quadraticCurveTo(-196, 0, -200, -88); g.closePath(); fill("#A33A2A"); g.beginPath(); g.moveTo(-200, -88); g.lineTo(214, -88); g.lineTo(208, -62); g.lineTo(-199, -62); g.closePath(); fill(C.cream);
      circ(-96, -16, 62, "#5A1D18"); circ(-96, -16, 54, "#E9B25A"); for (let i = 0; i < 8; i++) at2(-96, -16, () => rect(-6, -54, 12, 54, "#8A4B23", 3), { r: (o.run === 0 ? 0 : t * 2.4) + (i / 8) * TAU }); circ(-96, -16, 13, "#5A1D18");
      if (o.crew !== 0) { bird("goose", 146, -86, { t, s: 0.8, legs: false, air: 1, look: o.look || [0.8, -0.2], open: o.open || 0, shock: o.shock || 0 }); }
    }, { sx: s * (o.f || 1), sy: s, r: tl });
  }
  const fish = (x, y, s, c, t, f = 1) => at2(x, y + Math.sin(t * 2 + x) * 6, () => { poly([[-34, 0], [-64, -22 + 5 * Math.sin(t * 9)], [-64, 22 - 5 * Math.sin(t * 9)]], c); ell(0, 0, 42, 25, c); ell(4, 9, 30, 13, "rgba(255,255,255,.28)"); circ(20, -6, 8, "#FFF"); circ(22, -6, 4.5, C.ink); }, { sx: s * f, sy: s });
  const croc = (x, y, s, t, f = 1, o = {}) => at2(x, y + 7 * Math.sin(t * 1.5), () => { const q = Math.sin(t * 3) * 14;
    g.beginPath(); g.moveTo(-90, -34); g.quadraticCurveTo(-210, -30, -290, q); g.quadraticCurveTo(-200, 26, -90, 34); g.closePath(); fill("#3E9A4B"); for (let i = 0; i < 7; i++) poly([[-200 + i * 42, -30 - (i > 2 ? 10 : 0)], [-182 + i * 42, -56 - (i > 2 ? 6 : 0)], [-164 + i * 42, -30 - (i > 2 ? 10 : 0)]], "#2C7A3A");
    ell(-10, 0, 130, 46, "#4DB45A"); ell(0, 20, 116, 24, "#BFE59A"); const op = 0.05 + 0.1 * (o.open || 0) + 0.02 * Math.sin(t * 2); at2(100, 6, () => { rect(-20, 0, 180, 24, "#3E9A4B", 12); for (let i = 0; i < 7; i++) poly([[8 + i * 21, 2], [16 + i * 21, -11], [24 + i * 21, 2]], "#FFF"); }, { r: op }); at2(100, 0, () => { rect(-30, -34, 194, 36, "#4DB45A", 16); for (let i = 0; i < 7; i++) poly([[14 + i * 21, 0], [22 + i * 21, 13], [30 + i * 21, 0]], "#FFF"); circ(150, -28, 8, "#2C7A3A"); }, { r: -op });
    circ(86, -42, 25, "#4DB45A"); eye(88, -44, 17, { look: o.look || [0.6, -0.5], shock: 0, lid: 0.15, blink: blink(t, 1) }, "#3E9A4B"); [[-70, 34], [40, 36]].forEach(([a, b], i) => line([[a, b - 8], [a - 8 + 10 * Math.sin(t * 3 + i), b + 24]], "#3E9A4B", 20)); }, { sx: s * f, sy: s });
  function water(t) { // everything under y = GY
    rect(-40, GY, W + 80, H, "#1E86C4"); rect(-40, 1290, W + 80, H, "#1870AE"); rect(-40, 1570, W + 80, H, "#125A95"); wave(-40, W + 40, GY + 4, 8, 180, t * 1.6, "#9BE4FF", 14); wave(-40, W + 40, GY + 44, 6, 230, -t * 1.2, "rgba(255,255,255,.22)", 7);
    g.beginPath(); g.moveTo(-40, 1810); g.quadraticCurveTo(300, 1760, 560, 1812); g.quadraticCurveTo(820, 1860, W + 40, 1800); g.lineTo(W + 40, H + 40); g.lineTo(-40, H + 40); fill("#C9A15A"); for (let i = 0; i < 6; i++) { const x = 60 + i * 200, k = Math.sin(t * 1.6 + i) * 16; g.beginPath(); g.moveTo(x, 1830); g.quadraticCurveTo(x + k, 1750, x + k * 1.6, 1690 - rnd(i) * 60); g.strokeStyle = i % 2 ? "#2FA36F" : "#1F7F58"; g.lineWidth = 16; g.lineCap = "round"; g.stroke(); }
    for (let i = 0; i < 9; i++) { const u = mod(t * 0.16 + rnd(i), 1); circ(80 + rnd(i * 5) * 920 + Math.sin(t * 2 + i) * 8, 1780 - 700 * u, 5 + rnd(i) * 9, `rgba(255,255,255,${0.3 * (1 - u)})`); }
  }
  const far = (t, x = 0) => { for (let i = 0; i < 11; i++) tree(-20 + i * 112 + x, GY + 8, 3.0 + rnd(i + 4) * 1.4, i % 2 ? "#2E9A78" : "#38A985", "#22775F"); };
  const jetty = (x0, x1) => { for (let x = x0 + 34; x < x1; x += 128) { rect(x - 13, 930, 26, 330, "#6B3A1A", 5); rect(x - 13, 930, 9, 330, "#8A5228", 4); } rect(x0, 916, x1 - x0, 30, "#A9692F", 6); for (let x = x0 + 8; x < x1 - 10; x += 62) rect(x, 916, 54, 13, "#D29552", 4); };

  // ---------- 1. the harbour ----------
  function harbour(t) { // below zero it is the end of the film
    sky("#0F7E92", "#FFDDA3", 760); glow(250, 640, 300, "#FFF1C8", 0.6); circ(250, 640, 78, "#FFF6DC"); cloud(900 - 7 * t, 610, 0.6, "rgba(255,255,255,.8)"); far(t); water(t);
    const honk = t > 0 ? hit(t, at("vo01", 7), 1) : 0; croc(330, 1570, 0.95, t, 1, { look: [0.5, -0.9] }); [[790, 1420, 0.9, "#FFC93C", -1], [900, 1500, 0.7, "#FF8A7D", -1], [170, 1330, 0.8, "#FF8A7D", 1], [640, 1700, 0.8, "#8CEBCB", 1]].forEach(([x, y, s, c, f]) => fish(x + 24 * Math.sin(t * 0.7 + x), y, s, c, t, f));
    boat(276 + 20 * Math.sin(t * 0.55), GY + 14, 0.98, t, { open: honk, look: [0.9, -0.1] }); if (honk > 0.05) [0, 1, 2].forEach((i) => { g.beginPath(); g.arc(236, 740, 40 + i * 30 + 26 * (1 - honk), -2.5, -0.65); g.strokeStyle = `rgba(255,255,255,${0.85 * honk})`; g.lineWidth = 9; g.lineCap = "round"; g.stroke(); });
    jetty(540, 1130); name(796, 918, { t, s: 0.55, look: [-0.8, 0.1], arms: 0.8 + 0.2 * Math.sin(t * 5), seed: 1 }); captain(796, 782, 0.64, t);
  }

  // ---------- 2. last stop ----------
  function stop(t) {
    sky("#0F7E92", "#FFDDA3", 760); cloud(260 + 6 * t, 600, 0.55, "rgba(255,255,255,.8)"); far(t, 50); [[960, 2.0], [1050, 1.7], [880, 1.5]].forEach(([x, s]) => palm(x, GY + 10, s, t)); water(t);
    const A = "vo02", ar = w(A, 7), no = w(A, 11), x = lerp(-240, 330, pr(t, Z.stop[0] + 0.1, ar - Z.stop[0], E.out)) + 46 * pr(t, no - 0.35, 0.3, E.in) - 60 * pr(t, no - 0.05, 0.5, E.out), bump = hit(t, no - 0.05, 0.7);
    // the last-stop board stands in the river
    [660, 1010].forEach((q) => { rect(q - 13, 700, 26, 560, "#6B3A1A", 5); rect(q - 13, 700, 9, 560, "#8A5228", 4); }); at2(835, 762, () => { rect(-222, -82, 444, 164, "rgba(20,10,60,.3)", 18); rect(-222, -90, 444, 164, C.coral, 18); box(-208, -76, 416, 136, 12); g.strokeStyle = C.cream; g.lineWidth = 6; g.stroke(); text("LAST STOP", 0, 14, 74, C.cream, { sh: C.coralS }); }, { s: 1 + 0.08 * hit(t, w(A, 8), 0.4), r: 0.05 * bump * Math.sin(t * 40) }); rect(620, 940, 430, 24, C.yel, 10); for (let i = 0; i < 6; i++) rect(640 + i * 72, 940, 36, 24, C.ink, 0);
    boat(x, GY + 14, 1.05, t, { tilt: 0.09 * bump * Math.sin(t * 22), open: bump, shock: bump, run: t < ar || (t > no - 0.35 && t < no) ? 1 : 0 });
    if (bump > 0.1) [0, 1, 2, 3].forEach((i) => { const a = -2.5 + i * 0.55; line([[590 + Math.cos(a) * 40, 930 + Math.sin(a) * 40], [590 + Math.cos(a) * (60 + 50 * bump), 930 + Math.sin(a) * (60 + 50 * bump)]], C.yelL, 9 * bump); });
    // two signs under water: where the boat came from, where it wanted to go
    croc(700, 1690, 0.95, t, -1, { open: bump, look: [0.4, -0.9] }); [[200, 1640, 0.8, "#FFC93C", 1], [330, 1720, 0.6, "#8CEBCB", 1]].forEach(([a, b, s, c, f]) => fish(a + 24 * Math.sin(t * 0.7 + a), b, s, c, t, f));
    const kk = pr(t, w(A, 5), 0.35, E.back), kl = pr(t, no, 0.35, E.back); line([[150, 1430], [930, 1430]], "rgba(255,255,255,.35)", 12); line([[150, 1430], [lerp(150, 620, pr(t, w(A, 5), ar - w(A, 5))), 1430]], C.yel, 12); at2(150, 1430, () => { circ(0, 0, 24, C.yel); tag("KLANG", 34, -72, 60, C.cream, C.ink); }, { s: kk }); at2(930, 1430, () => { circ(0, 0, 24, "#9BB8D8"); tag("KL", 0, -72, 60, C.cream, C.ink); }, { s: kl || 0.001 }); if (t > ar) cross(620, 1430, 40, pr(t, w(A, 8), 0.3, E.back));
  }

  // ---------- 3. the road ----------
  function road(t) {
    sky("#157A55", "#FFF0A8", 760); glow(860, 620, 260, "#FFF6D0", 0.6); circ(860, 620, 70, "#FFF6DC"); const A = "vo03", cut = w(A, 4), kl = w(A, 6), nm = w(A, 10), run = clamp((t - Z.road[0] - 0.2) / (kl - Z.road[0] - 0.1)), rx = lerp(-60, 1150, E.io(run)); for (let i = 0; i < 10; i++) tree(i * 124, GY - 40, 3.8 + rnd(i + 7) * 1.2, "#1F9168", "#176B4D");
    ground(["#54C27E", "#37A066", "#7A4A24", "#5E3618"]); [100, 260, 420, 580, 740, 900, 1050].forEach((x, i) => { const u = clamp((rx - x + 60) / 220); if (u < 1) at2(x, GY + 24, () => tree(0, 0, 4.0 + rnd(i) * 0.8, "#2FA36F", "#1F7F58"), { r: 1.5 * E.in(u), a: 1 - clamp((u - 0.75) * 4) }); else { rect(x - 17, GY - 12, 34, 40, "#8A4B23", 6); ell(x, GY - 12, 17, 7, "#E2A765"); } });
    // the road itself comes out behind the workers
    g.beginPath(); g.moveTo(-40, GY + 34); g.lineTo(Math.max(rx - 60, -40), GY + 34); g.lineTo(Math.max(rx - 80, -40), GY + 86); g.lineTo(-40, GY + 86); g.closePath(); fill("#E9B36A"); for (let x = 0; x < rx - 170; x += 120) rect(x, GY + 56, 60, 9, "#FFE3B0", 4);
    if (run < 1) { const ch = Math.sin(t * 22); bird("hornbill", rx, GY + 78, { t, s: 1.12, w: 0.4 + 0.5 * ch, open: 0.3 }); hat(rx, GY + 78, 1.12, 1, t); at2(rx + 62, GY - 30, () => { rect(-6, -10, 12, 96, "#7A3B12", 5); poly([[-6, -14], [46, -34], [50, 16], [-6, 12]], "#C6CEF0"); }, { r: 0.5 * ch + 0.2 }); }
    // the sign with the name on it
    const k = pr(t, nm - 0.1, 0.4, E.back); if (k > 0) { rect(526, 760, 28, 290 * k, "#7A3B12", 5); at2(540, 760, () => { rect(-388, -72, 776, 160, "rgba(20,10,60,.3)", 24); rect(-388, -80, 776, 160, "#2459C9", 24); box(-374, -66, 748, 132, 16); g.strokeStyle = C.cream; g.lineWidth = 6; g.stroke(); text("DAMANSARA ROAD", 0, 26, 74, C.cream, { sh: "#163C8E" }); }, { s: k * (1 + 0.05 * hit(t, w(A, 11), 0.4)) }); }
    if (t > kl + 0.1) { const gx = lerp(-120, 230, pr(t, kl + 0.1, 0.7)); bird("goose", gx, GY + 78, { t, s: 1.05, look: [0.7, -0.7] }); const px = lerp(1200, 880, pr(t, kl + 0.25, 0.7)); name(px, GY + 80, { t, s: 0.0001 }); bird("hornbill", px, GY + 78, { t, f: -1, s: 1.05, look: [0.7, -0.6] }); hat(px, GY + 78, 1.05, -1, t); }
    // how long it was: milestones under the ground
    const y = 1560, x0 = 130, x1 = 950, m = E.io(run); rect(x0 - 40, y - 26, x1 - x0 + 80, 52, "#3E2210", 26); rect(x0 - 26, y - 12, (x1 - x0 + 52) * m, 24, C.yel, 12); for (let i = 0; i <= 15; i++) { const x = lerp(x0, x1, i / 15.5), on = m > i / 15.5; at2(x, y - 26, () => { rect(-13, -58, 26, 58, on ? C.cream : "#8A6A4A", 11); rect(-13, -12, 26, 12, on ? C.coral : "#6B4E33", 3); }, { s: on ? 1 + 0.4 * hit(m * 15.5, i, 1.2) : 0.9 }); }
    at2(x0 + 84, y + 96, () => tag("HARBOUR", 0, 0, 52, C.cream, C.ink)); at2(x1 - 20, y + 96, () => tag("KL", 0, 0, 52, C.yel, C.ink), { s: pr(t, kl, 0.35, E.back) || 0.001 }); const d = 15.5 * m; at2(540, y + 210, () => text(d.toFixed(1) + " MILES", 0, 36, 104, C.yelL, { sh: "#2A1408" }), { s: 1 + 0.12 * hit(t, kl, 0.4) });
  }

  // ---------- 4 + 5. it was huge, then it walks north: one tall map, the camera goes up ----------
  const blob = (x, y, rx, ry, c, sd = 0) => { g.beginPath(); for (let i = 0; i <= 80; i++) { const a = (i / 80) * TAU, r = 1 + 0.07 * Math.sin(a * 3 + sd) + 0.045 * Math.sin(a * 5 + sd * 2); const X = x + Math.cos(a) * rx * r, Y = y + Math.sin(a) * ry * r; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.closePath(); fill(c); };
  const bag = (x, y, s, r = 0) => at2(x, y, () => { g.beginPath(); g.roundRect(-20, -84, 40, 26, 10); g.strokeStyle = "#5A2A12"; g.lineWidth = 9; g.stroke(); rect(-52, -70, 104, 70, "#A9572A", 12); rect(-52, -70, 104, 16, "#C97A45", 10); [-30, 22].forEach((q) => rect(q, -70, 10, 70, C.yel, 2)); }, { s, r });
  const UP = 1450; // how far north the camera goes
  function map(t) {
    const A = "vo04", hu = w(A, 4), B = "vo05", pk = w(B, 3), mv = w(B, 7), go = pr(t, mv - 0.12, 0.95, E.io), cam = UP * go; rect(-40, -40, W + 80, H + 80, "#2FA874"); g.save(); g.translate(0, cam);
    for (let i = 0; i < 46; i++) ell(rnd(i + 2) * W, -UP + rnd(i * 3 + 5) * (H + UP), 60 + rnd(i) * 90, 26 + rnd(i * 2) * 26, "rgba(20,110,80,.28)"); // fields
    g.beginPath(); g.moveTo(-60, 1880); g.bezierCurveTo(260, 1700, 300, 1560, 520, 1560); g.bezierCurveTo(800, 1560, 860, 1240, 1160, 1190); g.strokeStyle = "#2B8CE6"; g.lineWidth = 78; g.stroke(); g.strokeStyle = "#49B4FF"; g.lineWidth = 58; g.stroke(); g.beginPath(); g.moveTo(440, 1560); g.bezierCurveTo(420, 1200, 560, 900, 500, 500); g.bezierCurveTo(470, 200, 620, -300, 560, -900); g.lineWidth = 34; g.stroke();
    const k = pr(t, hu - 0.12, 0.5, E.back); if (k > 0) { blob(540, 1230, 500 * k, 560 * k, "rgba(255,94,91,.34)", 1); g.setLineDash([30, 22]); g.lineDashOffset = -t * 30; g.strokeStyle = C.cream; g.lineWidth = 9; g.stroke(); g.setLineDash([]); }
    [[150, 700], [930, 780], [120, 1620], [960, 1560], [820, 640], [250, 1760]].forEach(([x, y], i) => tree(x, y, 1.9, i % 2 ? "#2FA36F" : "#38B07C")); const town = (x, y, s, i) => { if (s <= 0) return; at2(x, y, () => { [[-120, 0, "#FFF1D6", C.coral], [0, 0, "#D6FFF0", "#8A4DE8"], [120, 0, "#FFF1D6", C.org || "#FF8A2B"]].forEach(([a, b, c, d]) => house(a, b, 1.15, c, d)); }, { s }); };
    [["SHAH ALAM", 280, 972, 5], ["SUBANG JAYA", 640, 1420, 7], ["SUNWAY", 780, 1690, 10]].forEach(([n, x, y, i], j) => { const p = pr(t, w(A, i) - 0.05, 0.35, E.back); town(x, y - 58, p, j); if (p > 0) tag(n, x, y, 62, C.cream, C.ink, { s: p }); });
    boat(lerp(40, 330, clamp((t - Z.big[0]) / 8)), 1772 - 150 * clamp((t - Z.big[0]) / 8), 0.36, t, { crew: 0 }); [[200, 820], [760, 1180], [420, 1500], [900, -200], [240, -700]].forEach(([x, y], i) => cloud(mod(x + (26 + 8 * i) * t, W + 400) - 200, y - 60, 0.7, "rgba(255,255,255,.2)")); // something always moves
    // the compass in the north
    at2(880, -UP + 700, () => { circ(0, 8, 108, "rgba(20,10,60,.35)"); circ(0, 0, 104, C.yel); circ(0, 0, 90, C.cream); poly([[0, -72], [18, 0], [-18, 0]], C.coral); poly([[0, 72], [18, 0], [-18, 0]], C.navy); circ(0, 0, 10, C.yel); }); at2(880, -UP + 562, () => text("N", 0, 0, 74, C.cream, { sh: C.ink })); [[140, 700], [230, 1500], [860, 1580], [560, 1720], [120, 1180], [960, 1260]].forEach(([a, b], i) => tree(a, -UP + b, 2.3, i % 2 ? "#2FA36F" : "#38B07C")); const dots = 9; for (let i = 0; i < dots; i++) { const q = i / dots; circ(540, lerp(640, -UP + 1060, q), 9, "rgba(255,246,227,.7)"); }
    // the name: big in the middle, then it packs and walks
    const s = lerp(0.62, 0.98, k) - 0.3 * pr(t, pk - 0.1, 0.3, E.io), x = lerp(540, 540, go), y = lerp(lerp(760, 690, 0), -UP + 1010, go); if (t > pk - 0.4) { const b = pr(t, pk - 0.1, 0.3, E.back); bag(x + 352, y + 4, 0.95 * b, go > 0 && go < 1 ? 0.2 * Math.sin(t * 20) : 0); }
    name(x, y, { t, s, run: go > 0.02 && go < 0.98 ? 1 : 0, look: [0, go > 0 ? -0.9 : 0.5], sq: 0.14 * hit(t, hu, 0.4) + 0.1 * hit(t, pk, 0.3), arms: t > hu && t < pk - 0.2 ? 1 : 0, seed: 1 });
    g.restore();
  }

  // ---------- 6. it multiplies ----------
  const BIG = [["JAYA", 250, 690, "mint"], ["UTAMA", 760, 690, "blue"], ["KOTA", 201, 900, "org"], ["ARA", 487, 900, "plum"], ["MUTIARA", 832, 900, "coral"]];
  const SML = ["PERDANA", "KIM", "DAMAI", "IDAMAN", "EMAS", "IMPIAN", "SRI", "LAGENDA", "PELANGI", "SUTERA", "SAUJANA"], SP = [[190, 1370], [450, 1370], [690, 1370], [930, 1370], [170, 1560], [430, 1560], [650, 1560], [900, 1560], [210, 1750], [540, 1750], [870, 1750]], LCs = ["coral", "mint", "blue", "org", "plum"];
  function many(t) {
    sky("#B8324F", "#FFC46B", 760); const A = "vo06", mu = w(A, 2), mo = w(A, 8); rect(-40, GY + 14, W + 80, H, "#7A1F45"); rect(-40, GY + 14, W + 80, 16, "#FF9C7A"); for (let i = 0; i < 12; i++) at2(540, 780, () => poly([[0, 0], [-70, -1300], [70, -1300]], "rgba(255,255,255,.05)"), { r: (i / 12) * TAU + t * 0.1 });
    const gone = pr(t, w(A, 3) - 0.18, 0.2, E.in), sh = t > mu ? 0.07 * Math.sin(t * 60) * (1 - gone) : 0; if (gone < 1) { name(540, 960, { t, s: 0.98 * (1 - gone), sq: sh, shock: t > mu ? 1 : 0, look: [0, 0], seed: 1 }); bag(170, 966, 0.95 * (1 - gone)); }
    BIG.forEach(([n, x, y, c], i) => { const a = w(A, 3 + i) - 0.06, k = pr(t, a, 0.34, E.back); if (k > 0) { const u = clamp((t - a) / 0.3); letter(n, lerp(540, x, E.out(u)), lerp(900, y, E.out(u)), { t, k: 1, c, s: 0.76 * k, size: n.length > 6 ? 96 : 116, seed: i, sq: 0.12 * hit(t, a + 0.28, 0.3), look: [0, t > mo ? 0.8 : 0], air: 0 }); } });
    SML.forEach((n, i) => { const a = mo - 0.08 + i * 0.062, k = pr(t, a, 0.3, E.back); if (k > 0) { const [x, y] = SP[i]; letter(n, x, y - 200 * (1 - E.out(clamp((t - a) / 0.26))), { t, k: 1, c: LCs[(i * 2 + 1) % 5], s: 0.5 * k, size: 100, seed: i + 5, look: [0, -0.5] }); } });
    // eyes in the dark until they come out
    SP.forEach(([x, y], i) => { const a = mo - 0.08 + i * 0.062; if (t < a) [-1, 1].forEach((q) => eye(x + q * 15, y - 60, 11, { look: [0.4 * Math.sin(t * 2 + i), -0.6], shock: 0, lid: 0, blink: blink(t, i * 0.37) }, "#5A1433")); });
  }

  // ---------- 7. PJ or KL ----------
  const towers = (x, y, s) => at2(x, y, () => { [-62, 62].forEach((q) => { poly([[q - 34, 0], [q - 34, -250], [q - 24, -300], [q - 12, -340], [q, -410], [q + 12, -340], [q + 24, -300], [q + 34, -250], [q + 34, 0]], "#C6CEF0"); poly([[q + 8, 0], [q + 8, -350], [q + 24, -300], [q + 34, -250], [q + 34, 0]], "#96A2DC"); for (let i = 0; i < 9; i++) rect(q - 30, -240 + i * 26, 60, 6, "#7B88CC"); }); rect(-34, -178, 68, 16, "#96A2DC", 4); }, { s });
  const env = (x, y, s, r, q) => at2(x, y, () => { rect(-62, -40, 124, 84, "rgba(20,10,60,.3)", 8); rect(-62, -44, 124, 84, C.cream, 8); line([[-58, -38], [0, 6], [58, -38]], "#D9BC8E", 7); if (q) text("?", 0, 34, 50, C.coralS); }, { s, r });
  function split(t) {
    const A = "vo07", pj = w(A, 3), he = w(A, 5), kl = w(A, 8), dv = 560; rect(-40, -40, dv + 40, H + 80, "#0F7F8C"); rect(dv, -40, W - dv + 40, H + 80, "#4B2BA8"); clip(() => { g.beginPath(); g.rect(-40, -40, dv + 40, GY + 60); }, () => halo(280, 800, [560, 420, 280], ["#1A93A0", "#28A7B2", "#3CBCC5"])); clip(() => { g.beginPath(); g.rect(dv, -40, W, GY + 60); }, () => { halo(820, 800, [560, 420, 280], ["#5A38BC", "#6C48D0", "#8160E2"]); });
    rect(-40, GY + 10, dv + 40, H, "#0B5F69"); rect(-40, GY + 10, dv + 40, 18, "#4CE0B3"); rect(dv, GY + 10, W, H, "#351C80"); rect(dv, GY + 10, W, 18, "#B58BFF"); towers(948, GY + 10, 0.92);
    // the crowd on the PJ side
    [["JAYA", 130, 1012, "mint"], ["UTAMA", 390, 1012, "blue"], ["KOTA", 150, 880, "org"], ["ARA", 380, 880, "plum"], ["MUTIARA", 262, 748, "coral"]].forEach(([n, x, y, c], i) => letter(n, x, y - 60 * Math.abs(Math.sin(clamp((t - pj - i * 0.04) / 0.4) * Math.PI)) * 0.5, { t, k: 1, c, s: 0.55, size: n.length > 6 ? 100 : 116, seed: i, look: [t > he ? 0.9 : 0, 0], legs: 1 })); 
    // a hill with one name on it
    const h = pr(t, he - 0.08, 0.4, E.back); clip(() => { g.beginPath(); g.rect(dv, 300, W, GY - 288); }, () => { ell(740, GY + 40, 230, 250 * Math.max(h, 0.05), "#2FA874"); ell(720, GY + 46, 190, 220 * Math.max(h, 0.05), "#48C58C"); }); if (h > 0) letter("HEIGHTS", 742, GY - 206 * h, { t, k: 1, c: "coral", s: 0.56 * h, size: 100, seed: 7, look: [t > kl ? 0.6 : -0.6, 0], arms: t > kl ? 1 : 0, shock: 0.6 * hit(t, he, 0.6) });
    for (let y = 560; y < H; y += 74) rect(dv - 7, y, 14, 44, C.yel, 4); const p1 = pr(t, pj - 0.05, 0.35, E.back), p2 = pr(t, kl - 0.05, 0.35, E.back); 
    // the postman underneath, with letters that only say Damansara
    for (let i = 0; i < 9; i++) { const u = mod(t * 0.22 + rnd(i * 3), 1); env(80 + rnd(i * 7 + 2) * 920, 1260 + 720 * u, 0.62, 0.5 * Math.sin(t * 1.4 + i * 2), 1); }
    if (p1 > 0) at2(270, 1410, () => { rect(-150, -86, 300, 172, "rgba(10,5,40,.3)", 36); rect(-150, -94, 300, 172, C.mint, 36); text("PJ", 0, 40, 142, C.ink); }, { s: p1 }); if (p2 > 0) at2(818, 1410, () => { rect(-150, -86, 300, 172, "rgba(10,5,40,.3)", 36); rect(-150, -94, 300, 172, C.yel, 36); text("KL", 0, 40, 142, C.ink); }, { s: p2 });
    bird("goose", 540, 1900, { t, s: 1.5, look: [Math.sin(t * 2.6), -0.6], shock: 0.3, w: 1.9 }); bag(650, 1900, 1.0);
  }

  // ---------- 8. which one? ----------
  function ad(t) {
    sky("#24135A", "#7A4DE0", 780); stars(44, 20, 640, t, 5); skyline(GY, "#3B2390", "#2E1A78", "#FFE9A8", 21); ground(["#4CC98C", "#2F9E6C", "#2C1668", "#221055"]); const A = "vo08", ds = w(A, 6), ask = w(A, 7), wh = w(A, 8), one1 = w(A, 9);
    // the billboard
    [250, 830].forEach((x) => rect(x - 14, 840, 28, 180, "#8A93D6", 5)); at2(540, 726, () => { rect(-420, -164, 840, 336, "rgba(10,5,40,.45)", 22); rect(-420, -176, 840, 336, C.cream, 22); rect(-420, -176, 840, 92, C.coral, 22); rect(-420, -120, 840, 36, C.coral); text("HOME FOR SALE", 0, -106, 58, "#FFF", { sh: C.coralS }); at2(0, 40, () => text("DAMANSARA", 0, 34, 122, C.ink), { s: pr(t, ds - 0.05, 0.3, E.back) || 0.001 }); if (t < ds - 0.05) rect(-300, 30, 600, 26, "#EBD6B4", 13); }, { r: 0.012 * Math.sin(t * 2) });
    bird("king", 208, GY + 34, { t, s: 1.35, look: [0.8, -0.4], w: 0.3 }); const q = pr(t, ask, 0.3, E.back); bird("goose", 902, GY + 40, { t, f: -1, s: 1.12, look: [0.8, t > ask ? -0.1 : -0.7], open: 0.8 * hit(t, wh, 0.6) }); if (q > 0) at2(720, GY - 96, () => { circ(0, 0, 58, "#FFF"); poly([[36, 34], [92, 56], [48, 8]], "#FFF"); text("?", 0, 34, 96, C.coralS); }, { s: q * (1 + 0.15 * hit(t, one1, 0.4)) });
    // below: every pin says yes
    const N = [["HEIGHTS", 230, 1450, C.yel], ["JAYA", 540, 1390, C.mint], ["KOTA", 850, 1450, "#FF8A2B"], ["ARA", 300, 1740, "#B58BFF"], ["PERDANA", 780, 1740, "#7FD8FF"]]; N.forEach(([n, x, y, c], i) => { const a0 = Z.ad[0] + 0.3 + i * 0.1, a = wh - 0.05 + i * 0.07, on = pr(t, a, 0.3, E.back), k = pr(t, a0, 0.34, E.back), jump = 26 * Math.abs(Math.sin((t - a) * 5 + i)) * (t > a ? 1 : 0); ell(x, y + 92, 46 * (1 - jump / 60), 10, "rgba(0,0,0,.35)"); if (k > 0) at2(x, y + 90 - jump, () => { const cc = mix("#5B4A9E", c.length === 7 ? c : "#4CE0B3", on); poly([[-44, -84], [0, 0], [44, -84]], cc); circ(0, -110, 62, cc); [-1, 1].forEach((z) => eye(z * 22, -114, 17, { look: [0, -0.6], shock: 0, lid: 0, blink: blink(t, i * 0.6) }, cc)); if (on > 0) tag(n, 0, -212, 48, C.cream, C.ink, { s: on }); }, { s: k }); });
  }

  // ---------- fixed on screen ----------
  function heads(t) {
    const o = (...a) => one(t, ...a);
    if (t > F - 0.33) return o(F - 0.28, 99, "DAMANSARA WAS", 104, C.cream, "A HARBOUR", C.yel, { ss: 108 });
    o(0, Z.stop[0] + 0.12, "DAMANSARA WAS", 104, C.cream, "A HARBOUR", C.yel, { ss: 108, p: 0.2 * hit(t, at("vo01", 7), 0.4) });
    o(Z.stop[0] + 0.3, w("vo02", 7) - 0.03, "THE 1870s", 116, C.cream); o(w("vo02", 7), Z.road[0] + 0.12, "BOATS FROM KLANG", 94, C.cream, t < w("vo02", 11) ? null : "HAD TO STOP HERE", C.yel, { ss: 84 });
    o(Z.road[0] + 0.3, w("vo03", 7) - 0.03, "SO THEY CUT", 104, C.cream, t < w("vo03", 5) ? null : "A ROAD TO KL", C.yel, { ss: 96 }); o(w("vo03", 7), Z.big[0] + 0.12, "ITS NAME?", 116, C.cream);
    o(Z.big[0] + 0.3, at("vo05", 0) - 0.12, "OLD DAMANSARA", 100, C.cream, t < w("vo04", 4) ? null : "WAS HUGE", C.yel, { ss: 104 });
    o(at("vo05", 0) - 0.05, w("vo05", 7) - 0.03, "THE NAME", 108, C.cream, t < w("vo05", 3) ? null : "PACKED ITS BAGS", C.yel, { ss: 90 }); o(w("vo05", 7), Z.many[0] + 0.1, "AND MOVED", 104, C.cream, t < w("vo05", 8) ? null : "NORTH", C.yel, { ss: 112 });
    o(Z.many[0] + 0.28, w("vo06", 8) - 0.03, "IT MULTIPLIED", 112, C.cream); o(w("vo06", 8), Z.split[0] + 0.12, "MORE THAN 20", 116, C.yel, null, null, { p: 0.4 * hit(t, w("vo06", 10), 0.4) });
    o(Z.split[0] + 0.3, w("vo07", 4) - 0.03, "MOST ARE IN PJ", 104, C.cream); o(w("vo07", 4), Z.ad[0] + 0.12, "BUT HEIGHTS?", 104, C.cream, t < w("vo07", 7) ? null : "THAT\u2019S KL", C.yel, { ss: 104 });
    o(Z.ad[0] + 0.3, w("vo08", 7) - 0.03, "THE AD SAYS", 104, C.cream); o(w("vo08", 7), at("vo09", 0) - 0.1, "ASK:", 104, C.cream, t < w("vo08", 8) ? null : "WHICH ONE?", C.yel, { ss: 112 });
  }
  const NOTES = [
    [w("vo03", 6), Z.big[0], ["About 15.5 miles, ending at Brickfields."]],
    [w("vo04", 5), at("vo05", 0) - 0.1, ["The old sub-district (mukim) of Damansara."]],
    [w("vo06", 8), Z.split[0], ["Names with Damansara in them, around PJ."]],
  ];

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  function world(t) {
    const S = [[Z.stop, harbour, stop, 1, 0], [Z.road, stop, road, 1, 0], [Z.big, road, map, 0, 1], [Z.many, map, many, 0, -1], [Z.split, many, split, 1, 0], [Z.ad, split, ad, 0, -1], [Z.home, ad, (q) => harbour(q - F), 1, 0]];
    for (const [z, a, b, dx, dy] of S) { if (t < z[0]) return a(t); if (inside(t, z)) return push(() => a(t), () => b(t), pr(t, ...z, E.io), dx, dy); }
    return harbour(t - F); // time below zero runs into the first frame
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
