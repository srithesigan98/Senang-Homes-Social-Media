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
  // ==================== Floor 88 is really floor 46 ====================
  // A smug goose on "floor 88" above fake clouds -> the clouds drop, next door it says 46 -> Hong Kong, 2009: 68, then 88 -> over forty buttons fall off -> why four gets skipped -> in Malaysia it is 3A in a disguise -> the title counts the ground floor as one -> count the floors under you -> back on the balcony, loops.
  const F = Q.film, ASK = "vo08";
  const Z = { shaft: [at("vo02", 0) - 0.32, 0.45], panel: [at("vo03", 0) - 0.3, 0.42], four: [at("vo04", 0) - 0.32, 0.45], mask: [at("vo05", 0) - 0.32, 0.45], title: [at("vo06", 0) - 0.34, 0.45], cost: [at("vo07", 0) - 0.32, 0.45], under: [at("vo07", 9) - 0.2, 0.38], home: [at("vo08", 0) - 0.3, 0.42] };
  const w = (v, i) => at(v, i) - 0.02;
  const sky = (a, b, y = 800) => { g.fillStyle = a; g.fillRect(-40, -40, W + 80, H + 80); halo(540, y, [1200, 940, 720, 520, 340], [0.12, 0.24, 0.38, 0.54, 0.72].map((q) => mix(a, b, q))); };
  // a brass number plate on a wall. c = [face, edge, digits]
  const GOLD = ["#FFD24D", "#C97A12", "#5A2A08"], PLAIN = ["#FFF6E3", "#B9A7D6", "#2B2F73"];
  const plate = (s, x, y, size, c = PLAIN, o = {}) => at2(x, y, () => { g.font = `800 ${size}px Outfit`; const wd = g.measureText(s).width + size * 0.7, h = size * 1.34; rect(-wd / 2, -h / 2 + 8, wd, h, "rgba(20,10,60,.3)", size * 0.22); rect(-wd / 2, -h / 2, wd, h, c[1], size * 0.22); rect(-wd / 2 + 7, -h / 2 + 7, wd - 14, h - 16, c[0], size * 0.17); text(s, 0, size * 0.35, size, c[2]); }, o);
  // a number that is a person: tile, eyes on top, legs. Can be sad, and can wear a moustache with glasses
  const NC = { blue: LC.blue, mint: LC.mint, coral: LC.coral, plum: LC.plum, org: LC.org, yel: [C.yel, C.yelS, C.yelL] };
  function tile(s, x, y, o = {}) {
    const { t = 0, c = "blue", z = 1, look = [0, 0], shock = 0, sad = 0, mask = 0, sq = 0, r = 0, run = 0, air = 0, seed = 0, a = 1, wd = 168 } = o, [m, d, l] = NC[c], h = 172, L = 28, st = run ? Math.sin(t * 24 + seed) : 0, br = Math.sin(t * 2.6 + seed) * 0.012;
    at2(x, y - air - Math.abs(st) * 9, () => {
      if (!air) ell(0, 3, wd * 0.5, 10, "rgba(20,10,60,.28)");
      [-1, 1].forEach((q) => { const lx = q * 40, kx = st * q * 18; line([[lx, -L - 4], [lx + kx, -4]], C.ink, 11); line([[lx + kx, -4], [lx + kx + 14, -4]], C.ink, 11); });
      rect(-wd / 2, -L - h + 9, wd, h - 1, d, 34); rect(-wd / 2, -L - h, wd, h - 8, m, 34); clip(() => box(-wd / 2, -L - h, wd, h - 8, 34), () => rect(-wd / 2, -L - h, wd, 15, l)); text(s, 0, -L - h / 2 + 46 + 22 * mask, 138 - 30 * mask, C.cream, { sh: "rgba(15,8,50,.35)" });
      const ey = -L - h - 12, cc = (t + seed * 1.3) % 3.3, b = { look, shock, lid: sad * 0.42, blink: shock > 0.3 ? 0 : cc < 0.14 ? Math.sin((cc / 0.14) * Math.PI) : 0 };
      [-1, 1].forEach((q) => { circ(q * 29, ey + 3, 29, d); circ(q * 29, ey, 28, m); eye(q * 29, ey, 21, b, m); if (sad > 0.2) line([[q * 12, ey - 40 * sad], [q * 46, ey - 26]], C.ink, 7); });
      if (mask > 0) at2(0, ey - 70 * (1 - mask), () => { [-1, 1].forEach((q) => { g.beginPath(); g.arc(q * 30, 0, 29, 0, TAU); g.lineWidth = 9; g.strokeStyle = "#120A34"; g.stroke(); }); line([[-3, -4], [3, -4]], "#120A34", 9); at2(0, 24, () => { rect(-15, -10, 30, 34, "#FFB48A", 14); }); [-1, 1].forEach((q) => { g.beginPath(); g.moveTo(0, 46); g.quadraticCurveTo(q * 26, 34, q * 48, 54); g.quadraticCurveTo(q * 66, 62, q * 74, 40); g.quadraticCurveTo(q * 72, 82, q * 40, 78); g.quadraticCurveTo(q * 14, 76, 0, 60); fill("#120A34"); }); }, { a: clamp(mask * 3) });
    }, { sx: z * (1 + sq * 0.5 + br * 0.6), sy: z * (1 - sq - br), r, a });
  }

  // ---------- 1. the balcony on "88" ----------
  const PUFF = [[1010, 650, 1.0], [800, 700, 1.35], [985, 790, 1.5], [800, 850, 1.55], [960, 950, 1.7], [790, 1010, 1.4], [980, 1120, 1.7], [780, 1190, 1.5], [970, 1300, 1.8], [770, 1370, 1.5], [980, 1480, 1.8], [780, 1560, 1.7], [980, 1680, 1.9], [790, 1770, 1.8], [980, 1880, 1.9]];
  function toothbrush(x, y, t) { at2(x + 7 * Math.sin(t * 22), y, () => { rect(-10, -7, 118, 14, C.mint, 7); rect(-12, -24, 40, 18, "#FFF", 5); }, { r: 0.12 }); for (let i = 0; i < 5; i++) circ(x + 6 + i * 11 - 12, y + 4 + 6 * Math.sin(t * 6 + i), 11 - i, "#FFF"); }
  const TIP = 0.8; // one piece of scenery gives up early
  function deck(t) { // below zero it is the end of the film
    const iso = at("vo01", 6), num = at("vo01", 9) - 0.06, drop = t < 0 ? 1 - pr(t, -1.55, 0.95, E.io) : pr(t, iso, 0.55, E.in), flip = t < 0 ? 1 - pr(t, -0.95, 0.4, E.io) : pr(t, num, 0.34, E.io), saw2 = t < 0 ? drop : pr(t, iso + 0.25, 0.2);
    sky("#1557C0", "#A6E6FF", 760); [[300, 520, 0.5, 6], [640, 610, 0.42, -5]].forEach(([x, y, s, v]) => cloud(x + v * t, y, s, "rgba(255,255,255,.75)"));
    // far below: the street
    rect(560, 1820, W, H, "#2FA36F"); rect(560, 1850, W, 80, "#4A5688"); tree(620, 1826, 1.1);
    // next door, with an honest sign on every floor
    const NX = 700, NB = 1120; rect(NX, 588, NB - NX, H, "#F28C6B"); rect(NB - 90, 588, 90, H, "#D66F55"); rect(NX - 18, 566, NB - NX + 40, 36, C.cream, 8); rect(NX - 18, 594, NB - NX + 40, 9, "#D9BFA0", 4);
    [46, 45, 44].forEach((n, i) => { const y0 = 650 + i * 434; rect(NX + 34, y0, 300, 330, "#7A2A3E", 14); rect(NX + 44, y0 + 10, 280, 310, i ? "#FFD98A" : "#FFE9B0", 8); clip(() => box(NX + 44, y0 + 10, 280, 310, 8), () => { rect(NX + 44, y0 + 10, 280, 60, "rgba(255,255,255,.35)"); if (i === 1) { rect(NX + 90, y0 + 210, 190, 130, "#8A4DE8", 20); rect(NX + 120, y0 + 170, 130, 90, "#A66CF0", 20); } if (i === 2) tree(NX + 180, y0 + 330, 2.2); if (!i) { const wv = hit(t < 0 ? t + 3 : t, t < 0 ? 0.4 : num, 1.4); bird("hornbill", NX + 205, y0 + 332, { t, s: 1.35, f: -1, look: [0.7, 0], w: 1.9 - 1.9 * wv + 0.5 * wv * Math.sin(t * 18), legs: false, open: 0.25 }); toothbrush(NX + 40, y0 + 156, t); } }); rect(NX + 20, y0 + 326, 328, 22, C.cream, 6); plate(String(n), NX + 292, y0 + 28, i ? 56 : 74, PLAIN, { s: i ? 1 : 1 + 0.28 * hit(t, num, 0.5) }); });
    // the scenery: clouds on sticks
    const wob = t < 0 ? 0 : hit(t, at("vo01", 4), 0.9); PUFF.forEach(([x, y, s], i) => { const yy = y + 9 * Math.sin(t * 1.2 * (TAU / 7.68) * 5 + i) + drop * 1560 * (1 + 0.18 * rnd(i)), xx = x + 26 * wob * Math.sin(t * 26 + i * 2); if (yy > H + 260) return; if (i === 1 && t > TIP) return; line([[xx, yy], [xx, H + 260]], "#8A5A34", 13); cloud(xx, yy, s, i % 3 === 1 ? "#E6F3FF" : "#FFFFFF"); });
    if (t > TIP) { const u = t - TIP, [x, y, k] = PUFF[1]; at2(x + 26 * wob * Math.sin(t * 26 + 2) - 60 * E.in(clamp(u / 0.6)), y + 9 * Math.sin(t * 1.2 * (TAU / 7.68) * 5 + 1) + 1300 * Math.max(0, u - 0.35) ** 2, () => { line([[0, 0], [0, 1300]], "#8A5A34", 13); cloud(0, 0, k, "#D3E6FF"); }, { r: -0.42 * E.in(clamp(u / 0.6)) - 0.35 * u }); }
    // a toy plane on a string, to sell the height
    const px = 1010 - 205 * t, py = 640 + 10 * Math.sin(t * 3) - (t > 0 ? 1100 * pr(t, iso, 0.4, E.in) : 0); if (px < 1240 && py > -200) at2(px, py, () => { line([[0, -30], [30 * Math.sin(t * 1.6), -900]], "rgba(27,17,71,.55)", 4); poly([[78, -10], [126, -66], [138, -62], [118, 6]], C.coral); rect(-116, -32, 236, 58, "#FFFFFF", 29); rect(-116, 0, 236, 26, "#D6E4FF", 13); poly([[-18, 8], [52, 8], [92, 66], [62, 66]], C.coralS); for (let i = 0; i < 5; i++) circ(-54 + i * 32, -8, 8, "#3A8BE8"); poly([[-112, -14], [-84, -28], [-80, -8], [-113, -6]], "#1B1147"); }, { r: 0.05 * Math.sin(t * 2.2) });
    // our tower: top floor, then the one below
    const flat = (y, h, a, b) => { rect(-40, y, 600, h, a); rect(-40, y + h - 70, 600, 70, b); };
    flat(560, 450, "#7C4DDB", "#6438C4"); halo(210, 760, [260, 190], ["#8A5CE6", "#9A70F0"]); rect(-40, 528, 660, 36, C.cream, 6); rect(-40, 556, 660, 9, "#D9BFA0", 4);
    flat(1050, 430, "#31357F", "#262A68"); flat(1520, 430, "#31357F", "#262A68"); [1010, 1480].forEach((y) => { rect(-40, y, 690, 40, C.cream, 6); rect(-40, y + 30, 690, 10, "#D9BFA0", 4); }); plate("68", 230, 1330, 92, ["#8C84C9", "#4A3F9A", "#1E2157"]);
    rect(410, 1290, 90, 190, "#1E2157", 8); rect(420, 1300, 70, 180, "#4A3F9A", 6); rect(70, 1820, 300, 60, "#4A3F9A", 20);
    [560, 646].forEach((x) => rect(x - 6, 868, 12, 142, C.cream, 5)); rect(560, 900, 86, 100, "rgba(190,236,255,.45)"); rect(548, 860, 112, 16, C.yel, 8);
    // the plate: 88 swings away, 46 was under it
    plate("46", 210, 770, 176, PLAIN, { s: 1 + 0.16 * hit(t, num + 0.2, 0.5) }); if (flip < 1) at2(82, 664, () => plate("88", 128, 106, 176, GOLD), { r: 1.75 * E.in(flip), a: 1 - pr(flip, 0.75, 0.25, E.lin) }); if (flip === 0) { const q = mod(t, 1.92) / 0.5; if (q < 1) at2(300, 690, () => { line([[-26 * Math.sin(q * Math.PI), 0], [26 * Math.sin(q * Math.PI), 0]], "#FFF", 7); line([[0, -26 * Math.sin(q * Math.PI)], [0, 26 * Math.sin(q * Math.PI)]], "#FFF", 7); }); }
    const sh = Math.max(clamp(saw2), t > 0 ? 0.55 * hit(t, TIP + 0.12, 0.9) : 0); bird("goose", 452, GY, { t, s: 1.28, look: flip > 0.6 && t >= 0 ? [-0.9, -0.2] : [0.9, sh > 0.1 ? 0.6 - 0.5 * clamp(saw2) : -0.3], shock: sh, lid: 0.42 * (1 - sh), open: 0.75 * sh * (t < 0 ? 0.4 : 1), w: lerp(1.9, 0.5 + 0.25 * Math.sin(t * 16), sh * (t < 0 ? 0 : 1)), sq: -0.05 * hit(t, iso + 0.25, 0.4) });
  }

  // ---------- 2. Hong Kong, 2009 ----------
  function harbour(t) {
    sky("#2A1C78", "#FF9E8A", 900); poly([[-40, 1120], [120, 860], [300, 1000], [470, 800], [700, 980], [900, 820], [1120, 1040], [1120, 1500], [-40, 1500]], "#3A2A8C"); skyline(1470, "#4B3AA8", "#3C2D92", "#FFD27A", 7, 9); rect(-40, 1470, W + 80, H, "#1D3E9E"); for (let i = 0; i < 9; i++) wave(-40, W + 40, 1520 + i * 52, 7, 180 + i * 12, t * 2 + i, i % 2 ? "#2A55BE" : "#3467D6", 7);
    at2(930 - 14 * (t - Z.shaft[0]), 1700 + 6 * Math.sin(t * 2), () => { poly([[-100, 0], [110, 0], [80, 46], [-74, 46]], "#7A3B12"); [[-46, 150], [24, 190]].forEach(([x, h]) => { line([[x, 0], [x, -h]], "#3B2A1A", 9); g.beginPath(); g.moveTo(x, -h); g.quadraticCurveTo(x + 86, -h * 0.6, x + 62, -14); g.lineTo(x, -14); g.closePath(); fill(C.coral); line([[x, -h * 0.66], [x + 60, -h * 0.55]], C.coralS, 5); line([[x, -h * 0.34], [x + 70, -h * 0.3]], C.coralS, 5); }); }, { r: 0.03 * Math.sin(t * 1.7) });
  }
  function shaft(t) {
    const A = "vo02", t68 = at(A, 13), t88 = at(A, 16), P = 470, s = lerp(0, 9, pr(t, Z.shaft[0] - 0.2, t68 - Z.shaft[0] + 0.1, (x) => 1 - (1 - x) ** 2.2)) + pr(t, t88 - 0.5, 0.52, E.io), on88 = t > t88 - 0.05, on68 = t > t68 - 0.1; harbour(t);
    const X0 = 170, X1 = 910, S0 = 330, S1 = 640; rect(X0, -40, X1 - X0, H + 80, "#6A4BD0"); rect(X1 - 40, -40, 40, H + 80, "#5636BC");
    for (let k = Math.floor(s) - 3; k <= s + 3; k++) { const y = GY + 34 + (s - k) * P; if (y < -60 || y > H + P) continue; const a = k === 10 ? "#FFD98A" : k === 9 ? "#CDB8FF" : "#8E74E6"; rect(X0 + 16, y - P + 40, S0 - X0 - 32, P - 46, a, 6); rect(S1 + 16, y - P + 40, X1 - S1 - 72, P - 46, a, 6); rect(X0 + 16, y - 70, S0 - X0 - 32, 66, "rgba(27,17,71,.14)"); rect(S1 + 16, y - 70, X1 - S1 - 72, 66, "rgba(27,17,71,.14)"); rect(X0 - 14, y - 4, X1 - X0 + 28, 30, C.cream, 5); if (k === 9) plate("68", S1 + 118, y - 250, 104, PLAIN, { s: 1 + 0.2 * hit(t, t68, 0.4) }); if (k === 10) { plate("88", S1 + 118, y - 250, 104, GOLD, { s: 1 + 0.26 * hit(t, t88, 0.5) }); } if (k !== 9 && k !== 10) { rect(S1 + 60, y - 150, 110, 80, "rgba(27,17,71,.16)", 16); } const q = mod(k, 3); if (k === 9) bird("king", X0 + 84, y - 4, { t, s: 0.86, look: [0.9, on88 ? -0.9 : 0], w: 1.8, shock: on88 ? 0.5 : 0 }); else if (q === 0) tree(X0 + 80, y - 4, 1.5); else if (q === 1) { line([[X0 + 80, y - 6], [X0 + 80, y - 190]], C.ink, 8); poly([[X0 + 46, y - 180], [X0 + 114, y - 180], [X0 + 98, y - 240], [X0 + 62, y - 240]], C.yel); } else { rect(X0 + 34, y - 84, 100, 80, C.coral, 16); rect(X0 + 44, y - 130, 80, 70, C.coralL, 16); } }
    rect(S0, -40, S1 - S0, H + 80, "#1B1147"); for (let i = 0; i < 26; i++) rect(S0 + 10, mod(i * 80 + s * P, 2080) - 80, S1 - S0 - 20, 6, "#2B1F66"); line([[485, -40], [485, 600]], "#CFC9EE", 9);
    rect(S0 + 14, 592, S1 - S0 - 28, 448, "#8E97C8", 16); rect(S0 + 30, 690, S1 - S0 - 60, 326, "#FFE9B8", 8); rect(S0 + 30, 960, S1 - S0 - 60, 56, "#E9C987", 6); rect(S0 + 62, 604, S1 - S0 - 124, 78, "#120A34", 14); const led = on88 ? "88" : on68 ? "68" : null; if (led) text(led, 485, 668, 72, on88 ? C.yel : C.mint, {}); else for (let i = 0; i < 3; i++) poly([[455, 656 - i * 15 + 6], [485, 636 - i * 15 + 6], [515, 656 - i * 15 + 6], [515, 664 - i * 15 + 6], [485, 646 - i * 15 + 6], [455, 664 - i * 15 + 6]], `rgba(76,224,179,${0.35 + 0.65 * Math.abs(Math.sin(t * 8 - i))})`);
    bird("goose", 455, 1012, { t, s: 1.18, look: on88 ? [0.9, -0.2] : [0.5, -0.9], shock: on88 ? 1 : 0, open: on88 ? 0.7 : 0, w: on88 ? 0.5 + 0.2 * Math.sin(t * 18) : 1.9, sq: 0.08 * hit(t, t68, 0.3) + 0.08 * hit(t, t88, 0.3) });
    clip(() => box(-40, -40, W + 80, 560), () => { sky("#2A1C78", "#4A35A6", 420); }); [[-20, 1.5], [190, 1.9], [420, 1.6], [640, 2.0], [860, 1.7], [1070, 1.8]].forEach(([x, k], i) => cloud(x + 14 * Math.sin(t * 0.9 + i), 520, k * 0.9, i % 2 ? "#6A55C8" : "#5A46B8"));
    if (on88) tag("ONE FLOOR UP", 485, 1330, 40, C.yel, C.ink, { s: pr(t, t88 + 0.02, 0.3, E.back) }); if (on88) for (let i = 0; i < 2; i++) poly([[445, 1440 + i * 44], [485, 1404 + i * 44], [525, 1440 + i * 44], [525, 1456 + i * 44], [485, 1420 + i * 44], [445, 1456 + i * 44]], C.yel);
  }

  // ---------- 3. the lift panel loses its buttons ----------
  const GONE = [14, 24, 34, 64]; /* the numbers the source names */ for (let i = 40; i < 60; i++) GONE.push(i); for (let i = 69; i < 88; i++) GONE.push(i);
  function panel(t) {
    const a = at("vo03", 2) - 0.1; sky("#C2375A", "#FF9A7A", 780); rect(-40, 1800, W + 80, 200, "#8E2340"); rect(-40, 1800, W + 80, 14, "#D9566E");
    rect(84, 512, 912, 612, "rgba(60,8,50,.35)", 40); rect(84, 498, 912, 612, "#AEB6DE", 40); rect(100, 514, 880, 580, "#CFD6F4", 30); [[118, 532], [962, 532], [118, 1076], [962, 1076]].forEach(([x, y]) => circ(x, y, 8, "#8E97C8"));
    const pos = (n) => [162 + ((n - 1) % 10) * 84, 1050 - Math.floor((n - 1) / 10) * 61], knob = (n, x, y, r, face) => { circ(x, y + r * 0.13, r, "#1E2157"); circ(x, y, r, n === 88 ? C.yel : C.navy); circ(x, y - r * 0.08, r * 0.84, n === 88 ? C.yelL : C.navyL); if (face) { [-1, 1].forEach((q) => eye(x + q * r * 0.36, y - r * 0.86, r * 0.34, { look: [0, 0.8], shock: 0.7, lid: 0, blink: 0 }, C.navyL)); } text(String(n), x, y + r * 0.3, r * 0.92, n === 88 ? "#5A2A08" : C.cream); };
    for (let n = 1; n <= 88; n++) { const [x, y] = pos(n); circ(x, y + 2, 28, "#8E97C8"); if (!GONE.includes(n)) knob(n, x, y, 26); else { circ(x, y, 24, "#1B1147"); circ(x, y + 5, 20, "#0E0730"); } }
    GONE.forEach((n, i) => { const [x, y] = pos(n), t0 = a + rnd(n * 3) * 0.75, u = t - t0; if (u < 0) return knob(n, x + (t > a - 0.3 ? 2.5 * Math.sin(t * 60 + n) : 0), y, 26); const L = 1786 - rnd(n * 7) * 250, vx = (rnd(n) - 0.5) * 420, g0 = 3100, v0 = -330 - 260 * rnd(n * 5), T = (-v0 + Math.sqrt(v0 * v0 + 2 * g0 * (L - y))) / g0, r = lerp(26, 50, clamp(u * 5)); let yy, xx; if (u < T) { yy = y + v0 * u + (g0 * u * u) / 2; xx = x + vx * u; } else { const q = u - T, b = Math.exp(-q * 5); yy = L - Math.abs(Math.sin(q * 11)) * 120 * b; xx = x + vx * (T + 0.12 * (1 - b)); } knob(n, clamp(xx, 60, 1020), yy, r, true); });
    const mv = hit(t, a, 0.5); if (mv > 0.02) line([[100, 1094 + 6 * mv], [980, 1094 + 6 * mv]], "rgba(255,255,255,.4)", 4);
  }

  // ---------- 4. why four ----------
  function four(t) {
    const A = "vo04", un = at(A, 5), ch = at(A, 7), so = at(A, 8), de = at(A, 13), go = pr(t, un, 0.7, E.io); sky("#3B1E86", "#8A5CE6", 780); rect(-40, GY + 6, W + 80, H, "#2A1468"); g.beginPath(); g.moveTo(-40, GY + 8); g.quadraticCurveTo(540, GY - 16, W + 40, GY + 8); g.lineTo(W + 40, GY + 60); g.lineTo(-40, GY + 60); fill("#5B35B8");
    halo(540, 1490, [410, 300], ["#32197A", "#3B1E8C"]); const off = pr(t, so - 0.38, 0.35, E.in); if (off < 1) at2(540, 1470 + 700 * off, () => { rect(-440, -118, 880, 250, "rgba(10,4,40,.4)", 54); rect(-440, -130, 880, 250, "#CFD6F4", 54); ["2", "3", "4", "5", "6"].forEach((s, i) => { const x = -336 + i * 168, u = i === 2 ? Math.max(0, t - un - 0.1) : 0; if (i === 2) { circ(x, -2, 66, "#1B1147"); circ(x, 6, 58, "#0E0730"); } at2(x, -8 - 520 * u + 1500 * u * u, () => { circ(0, 9, 66, i === 2 ? C.coralS : "#1E2157"); circ(0, 0, 66, i === 2 ? C.coral : C.navyL); text(s, 0, 24, 68, C.cream, { sh: "rgba(15,8,50,.4)" }); }, { r: 2.4 * u }); }); });
    // everyone else moves over
    [["6", 110, "mint", 0], ["5", 300, "org", 1], ["3", 490, "blue", 2]].forEach(([s, x, c, i]) => tile(s, x - go * (150 - i * 15), GY, { t, c, z: 0.92, seed: i, look: [0.9, 0], shock: 0.6 * go, run: go > 0.02 && go < 0.98 }));
    const fx = lerp(770, 700, go); at2(fx, 0, () => { for (let i = 0; i < 12; i++) { const u = mod(t * 1.7 + rnd(i), 1); line([[-120 + i * 22, 650 + 350 * u], [-124 + i * 22, 676 + 350 * u]], `rgba(160,215,255,${t > un ? 0.85 : 0})`, 6); } });
    tile("4", fx, GY, { t, c: "coral", z: 1.12, seed: 3, sad: pr(t, un, 0.4), look: [t > so ? 0 : -0.8, t > so ? -0.8 : 0.3] }); at2(fx, 0, () => cloud(0, 640, pr(t, un - 0.1, 0.4, E.back) * 1.15, "#A9A3D6"));
    // the two words
    const bub = (x, y, k, c, a1, b1) => at2(x, y, () => { rect(-196, -118, 392, 246, "rgba(20,8,60,.4)", 46); rect(-196, -130, 392, 246, c, 46); text(a1, 0, -58, 48, C.ink); text(b1, 0, 76, 136, C.ink); }, { s: k });
    const k1 = pr(t, so - 0.05, 0.35, E.back), k2 = pr(t, de - 0.08, 0.35, E.back); if (k1 > 0) bub(296, 1470, k1, C.yelL, "four", "s\u00EC"); if (k2 > 0) { bub(784, 1470, k2 * (1 + 0.08 * hit(t, de, 0.4)), "#FFC2BB", "death", "s\u01D0"); circ(540, 1470, 50 * k2, C.ink); text("\u2248", 540, 1494, 74 * k2, C.cream); }
  }

  // ---------- 5. the disguise ----------
  function mask(t) {
    const A = "vo05", go = at(A, 5), di = at(A, 8), aa = at(A, 9) - 0.05, hid = pr(t, go, 0.5, E.io), out = pr(t, aa, 0.35, E.back); sky("#0E8C8A", "#B8F5D8", 780); halo(860, 620, [120, 92], ["#FFF3C4", "#FFFDF0"]);
    skyline(1060, "#3FBFAE", "#31A698", "#EAFFF2", 3, 10); [[250, 0], [360, 1]].forEach(([x]) => { rect(x - 36, 640, 72, 420, "#2C9C93", 10); rect(x - 26, 590, 52, 60, "#2C9C93", 8); rect(x - 15, 548, 30, 50, "#2C9C93", 6); line([[x, 552], [x, 490]], "#2C9C93", 9); for (let r = 0; r < 9; r++) rect(x - 26, 670 + r * 40, 52, 8, "#5CD6C3", 3); }); rect(250, 830, 110, 16, "#2C9C93");
    rect(-40, GY + 6, W + 80, H, "#0B5F66"); rect(-40, GY + 6, W + 80, 54, "#22B08C"); rect(-40, GY + 6, W + 80, 12, "#6FE3C2");
    // four walks behind the screen and somebody else comes out
    const sx = 640; if (out <= 0) tile("4", lerp(270, sx, hid), GY, { t, c: "coral", z: 1.05, seed: 3, sad: 0.4 * (1 - hid), look: [0.9, 0], run: hid > 0.02 && hid < 0.98 });
    const wob = t > go + 0.45 && t < aa ? Math.sin(t * 40) * 9 : 0; if (out > 0) tile("3A", lerp(sx, 310, pr(t, aa, 0.4, E.io)), GY, { t, c: "coral", z: 1.05 + 0.14 * hit(t, aa + 0.1, 0.5), seed: 3, wd: 232, look: [0.2, 0.1], mask: 1, sq: 0.12 * hit(t, aa + 0.35, 0.3), run: t < aa + 0.4 });
    at2(sx, GY, () => { [-1, 0, 1].forEach((q) => { const x = q * 128; poly([[x - 64, -330 + (q ? 0 : 14)], [x + 64, -330 + (q ? 14 : 0)], [x + 64, 4], [x - 64, 4]], q ? "#FFC93C" : "#FFE08A"); line([[x - 64, -330], [x - 64, 4]], "#C97A12", 10); line([[x + 64, -330], [x + 64, 4]], "#C97A12", 10); circ(x, -190, 30, "#FF8A2B"); ell(x, -96, 34, 10, "#22B08C"); line([[x, -160], [x, -100]], "#22B08C", 8); }); }, { r: wob * 0.004 });
    if (t > go + 0.45 && t < aa + 0.3) for (let i = 0; i < 7; i++) { const u = mod(t * 1.9 + i / 7, 1); circ(sx - 170 + i * 56, GY - 340 - 110 * u, 40 * (1 - u), "rgba(255,255,255,.85)"); }
    [[0.35, -90, 0], [0.75, 70, 1], [1.15, -20, 2]].forEach(([d, dx, k]) => { const u = t - go - d; if (u < 0 || u > 0.62 || t > aa) return; at2(sx + dx + 120 * u * (k === 1 ? -1 : 1), GY - 250 - 760 * u + 1220 * u * u, () => { if (k === 0) { circ(-26, 0, 24, "#120A34"); circ(26, 0, 24, "#120A34"); circ(-26, 0, 15, "#BDEBFF"); circ(26, 0, 15, "#BDEBFF"); } else if (k === 1) { rect(-46, 0, 92, 14, "#120A34", 7); rect(-28, -58, 56, 62, "#120A34", 8); rect(-28, -16, 56, 14, C.coral); } else { ell(-26, 0, 32, 14, "#120A34", 0.3); ell(26, 0, 32, 14, "#120A34", -0.3); } }, { r: 5 * u }); });
    bird("king", 940, GY, { t, s: 1.25, f: -1, look: [0.8, -0.1], shock: out > 0 ? 0.8 : 0, open: out, w: out > 0 ? 0.4 + 0.3 * Math.sin(t * 20) : 1.8 });
    // what it looks like in the lift
    const row = (y, L, sp) => { rect(110, y - 84, 860, 176, "#083E48", 40); rect(110, y - 92, 860, 176, "#CFD6F4", 40); L.forEach((s, i) => { const x = 210 + i * 165, hot = s === sp, k = hot ? pr(t, aa, 0.35, E.back) : 1, r = 66 * (hot && k > 0 ? 1 + 0.16 * hit(t, aa + 0.05, 0.5) : 1); circ(x, y + 5, r, "#1E2157"); circ(x, y - 4, r, hot ? C.coral : C.navyL); text(hot ? (k > 0 ? s : String(+L[i - 1] + 1)) : s, x, y + 16, hot && k > 0 && s.length > 2 ? 50 : 58, C.cream, { sh: "rgba(15,8,50,.4)" }); }); };
    row(1400, ["2", "3", "3A", "5", "6"], "3A"); row(1610, ["12", "13", "13A", "15", "16"], "13A");
  }

  // ---------- 6. the title counts the ground floor ----------
  function title(t) {
    const A = "vo06", ti = at(A, 2), gr = at(A, 8), o1 = at(A, 12), t10 = at(A, 14), t11 = at(A, 20), X0 = 380, X1 = 700, R0 = 88, base = 1096; sky("#12246B", "#3F7BE0", 800); stars(26, 480, 1080, t, 5); rect(-40, base, W + 80, H, "#0B1748"); rect(-40, base, W + 80, 12, "#2A4FB0");
    const Lf = ["G", "1", "2", null, "9", "10"], Rt = ["1", "2", "3", null, "10", "11"], kt = pr(t, ti - 0.05, 0.35, E.back); rect(X0 - 16, base - 6 * R0 - 20, X1 - X0 + 32, 24, C.cream, 7);
    tag("LIFT", 212, 536, 46, C.yel, C.ink); if (kt > 0) tag("TITLE", 866, 536, 46, C.mint, C.ink, { s: kt });
    for (let i = 0; i < 6; i++) { const y = base - (i + 1) * R0, hotG = i === 0 && t > gr, hot10 = i === 5 && t > t10, y2 = y + R0 / 2; if (i === 3) { rect(X0, y, X1 - X0, R0, "#4636A8"); for (let q = 0; q < 3; q++) [212, 540, 866].forEach((x) => circ(x, y + 22 + q * 22, 6, q < 3 && x === 866 && t < o1 + 0.5 ? "transparent" : C.cream)); continue; }
      rect(X0, y, X1 - X0, R0, hotG || hot10 ? "#8A6CF0" : "#5B4BC9"); rect(X0, y + R0 - 8, X1 - X0, 8, C.cream); if (i) for (let q = 0; q < 4; q++) rect(X0 + 26 + q * 72, y + 18, 50, 46, hot10 ? "#FFE08A" : (q + i) % 3 ? "#8FC7FF" : "#FFE08A", 6); else { rect(X0 + 126, y + 10, 68, 72, "#7A3B12", 6); rect(X0 + 36, y + 18, 62, 48, "#FFE08A", 6); rect(X0 + 222, y + 18, 62, 48, "#FFE08A", 6); poly([[X0 + 104, y + 14], [X0 + 216, y + 14], [X0 + 204, y], [X0 + 116, y]], C.coral); }
      const kl = 1 + 0.35 * hit(t, i === 0 ? gr : i === 5 ? t10 : 99, 0.5); at2(212, y2, () => text(Lf[i], 0, 23, 66, hotG || hot10 ? C.yel : C.cream, { sh: C.ink }), { s: kl }); line([[276, y2], [X0 - 26, y2]], hotG || hot10 ? C.yel : "rgba(255,246,227,.35)", 7);
      const a = i === 0 ? o1 - 0.05 : i === 5 ? t11 - 0.05 : o1 + 0.18 + i * 0.12, kr = pr(t, a, 0.3, E.back); if (kr > 0) { const hr = i === 0 || i === 5; line([[X1 + 26, y2], [X1 + 26 + 78 * clamp(kr), y2]], hr ? C.mint : "rgba(255,246,227,.35)", 7); at2(866, y2, () => text(Rt[i], 0, 23, 66, hr ? C.mint : C.cream, { sh: C.ink }), { s: kr * (1 + 0.35 * hit(t, a, 0.5) * (hr ? 1 : 0)) }); } }
    // the two answers
    const kd = pr(t, Z.title[0] + 0.2, 0.4, E.back) * (1 + 0.1 * hit(t, t10, 0.4)), kp = kt * (1 + 0.1 * hit(t, t11, 0.4)); if (kd > 0) at2(300, 1500, () => { rect(-150, -138, 300, 290, "rgba(4,8,40,.5)", 40); rect(-150, -150, 300, 290, "#8E97C8", 40); rect(-124, -124, 248, 238, "#120A34", 26); if (t > t10 - 0.05) text("10", 0, 62, 168, C.yel); else for (let i = 0; i < 3; i++) { const y = 46 - i * 46; poly([[-52, y], [0, y - 40], [52, y], [52, y + 20], [0, y - 20], [-52, y + 20]], `rgba(255,201,60,${0.3 + 0.7 * Math.abs(Math.sin(t * 6 - i))})`); } }, { s: kd });
    if (kp > 0) at2(770, 1500, () => { rect(-160, -170, 320, 350, "rgba(4,8,40,.5)", 16); rect(-160, -182, 320, 350, "#FFF6E3", 16); rect(-160, -182, 320, 62, C.mintS, 16); rect(-160, -146, 320, 26, C.mintS); text("STRATA TITLE", 0, -136, 36, "#FFF"); text("floor", 0, -66, 42, "#7A6BB0"); text(t > t11 - 0.05 ? "11" : "?", 0, 78, 164, t > t11 - 0.05 ? C.navy : "#CDBFE8"); [0, 1].forEach((i) => rect(-120, 108 + i * 24, 240 - i * 80, 10, "#D9CDB6", 5)); }, { s: kp, r: 0.04 }); const ke = pr(t, t11 + 0.05, 0.3, E.back); if (ke > 0) at2(540, 1500, () => { circ(0, 0, 46, C.cream); text("=", 0, 24, 72, C.ink); }, { s: ke });
    if (t > t11 + 0.4) tag("SAME HOME", 540, 1716, 48, C.yel, C.ink, { s: pr(t, t11 + 0.4, 0.3, E.back) });
  }

  // ---------- 7. high floors cost more, so count ----------
  function cost(t) {
    const A = "vo07", bt = at(A, 8), no = at(A, 5); sky("#A8233F", "#FF8A5C", 780); rect(-40, GY + 6, W + 80, H, "#6E1433"); rect(-40, GY + 6, W + 80, 14, "#FFB08A"); halo(540, 1510, [430, 310], ["#7F1B3E", "#90234A"]);
    // coins grow with the floor
    const cs = pr(t, at(A, 2) - 0.25, 0.8, E.out), lean = pr(t, no - 0.24, 0.4, E.io); at2(-760 * lean, 0, () => { [["10", 2], ["20", 4], ["30", 7], ["40", 11]].forEach(([s, n], i) => { const x = 180 + i * 240, m = Math.round(n * clamp(cs * 1.5 - i * 0.16)); ell(x, GY + 2, 86, 12, "rgba(60,10,20,.3)"); for (let q = 0; q < m; q++) { ell(x, GY - 14 - q * 34, 78, 25, "#C97A12"); rect(x - 78, GY - 30 - q * 34, 156, 16, "#F2A01E"); ell(x, GY - 30 - q * 34, 78, 25, C.yel); ell(x, GY - 31 - q * 34, 54, 16, C.yelL); } const on = m > 0; g.save(); g.translate(-500 * lean, 0); line([[x, 1244], [x, 1330]], on ? C.yel : "rgba(255,246,227,.25)", 8); circ(x, 1449, 92, "#3E0A20"); circ(x, 1438, 92, on ? C.yelS : "#1E2157"); circ(x, 1430, 82, on ? C.yel : C.navyL); text(s, x, 1458, 80, on ? "#5A2A08" : C.cream); text("floor", x, 1590, 40, C.cream); g.restore(); }); });
    // the shiny button
    at2(980 * (1 - lean), 0, () => { const p = pr(t, bt - 0.1, 0.16, E.io), bx = 660, by = 800; rect(bx - 230, by - 230, 460, 460, "rgba(80,16,20,.35)", 60); rect(bx - 230, by - 246, 460, 460, "#CFD6F4", 60); halo(bx, by - 16, [190, 172], ["#8E97C8", "#1E2157"]); circ(bx, by - 4, 156, C.yelS); circ(bx, by - 20 + 8 * p, 156, C.yel); circ(bx, by - 26 + 8 * p, 132, C.yelL); text("88", bx, by + 36 + 8 * p, 164, "#5A2A08");
      bird("goose", 290, GY, { t, s: 1.35, look: [0.9, -0.4], w: lerp(1.9, -0.5, clamp((t - no) * 4)), open: 0.3, shock: 0.8 * p }); bird("hornbill", 900, 1690, { t, s: 1.7, f: -1, look: [0.8, -0.5], open: 0.4 + 0.4 * Math.abs(Math.sin(t * 13)), w: 0.6 + 0.3 * Math.sin(t * 12) }); ell(900, 1694, 150, 14, "rgba(30,4,20,.4)"); const kb = pr(t, at(A, 4) + 0.06, 0.3, E.back); if (kb > 0) at2(372, 1470, () => { rect(-300, -160, 600, 330, C.cream, 54); poly([[280, 40], [350, 76], [270, 104]], C.cream); text("\u201C88\u201D", 0, -22, 150, C.ink); text("is just a name", 0, 96, 68, C.coralS); }, { s: kb }); cross(bx + 150, by - 190, 82, pr(t, bt - 0.04, 0.3, E.back)); });
  }
  function under(t) {
    const A = "vo07", a = at(A, 10), X0 = 250, X1 = 700, R0 = 700, P = 25, n = clamp((t - a) / 1.0) * 45, d = E.lin(n); sky("#0F5FC4", "#9BE3FF", 720); [[120, 640, 0.6, 7], [960, 900, 0.7, -8], [90, 1300, 0.8, 6], [980, 1520, 0.8, -6]].forEach(([x, y, s, v]) => cloud(x + v * (t - 30), y, s, "rgba(255,255,255,.85)"));
    rect(-40, 1862, W + 80, H, "#2FA36F"); rect(X0, R0, X1 - X0, 1166, "#4636A8"); for (let i = 0; i < 46; i++) { const y = R0 + 12 + i * P, on = i > 0 && i <= d; rect(X0 + 6, y, X1 - X0 - 12, P - 5, i ? (on ? (i % 2 ? "#FFD75E" : "#FFE699") : "#5B4BC9") : C.coral, 3); if (!i) for (let q = 0; q < 9; q++) rect(X0 + 22 + q * 46, y + 5, 32, 10, "#FFE9B0", 2); else if (!on) for (let q = 0; q < 9; q++) rect(X0 + 22 + q * 46, y + 5, 32, 11, "#7F6FE8", 2); else for (let q = 0; q < 9; q++) rect(X0 + 22 + q * 46, y + 5, 32, 11, "#C97A12", 2); } rect(X0 - 18, R0 - 14, X1 - X0 + 36, 28, C.cream, 7);
    if (n > 0) { const y = R0 + 9 + (d + 1) * P, y0 = R0 + 12 + P; line([[X1 + 44, y0], [X1 + 44, y]], C.yel, 10); line([[X1 + 24, y0], [X1 + 64, y0]], C.yel, 10); line([[X1 + 24, y], [X1 + 64, y]], C.yel, 10); }
    const cy = 900, k = pr(t, a - 0.05, 0.3, E.back) * (1 + 0.14 * hit(t, a + 1.0, 0.4)); if (k > 0) at2(884, cy, () => { rect(-116, -94, 232, 210, "rgba(10,8,60,.4)", 36); rect(-116, -106, 232, 210, C.ink, 36); text(String(Math.round(n)), 0, 42, 140, C.yel); text("floors", 0, 84, 36, C.cream); }, { s: k });
    bird("goose", 350, R0 - 12, { t, s: 0.98, f: -1, look: [0.5, 0.95], w: 1.8, open: t > at(A, 15) ? 0.4 : 0.15, rot: 0.05 }); bird("hornbill", 590, R0 - 12, { t, s: 0.94, f: 1, look: [0.4, 0.95], w: 0.9 + 0.2 * Math.sin(t * 9) });
  }

  // ---------- fixed on screen ----------
  function heads(t) {
    const o = (...a) => one(t, ...a);
    if (t > F - 0.33) return o(F - 0.28, 99, "THIS IS", 100, C.cream, "FLOOR 88", C.yel, { ss: 142 });
    o(0, w("vo01", 4) - 0.03, "THIS IS", 100, C.cream, "FLOOR 88", C.yel, { ss: 142, p: 0.25 * hit(t, at("vo01", 3), 0.4) }); o(w("vo01", 4), w("vo01", 7) - 0.03, "EXCEPT", 100, C.cream, t < w("vo01", 5) ? null : "IT ISN\u2019T", C.coralL, { ss: 142 }); o(w("vo01", 7), Z.shaft[0] + 0.1, "IT\u2019S REALLY", 100, C.cream, t < w("vo01", 9) ? null : "FLOOR 46", C.yel, { ss: 142 });
    o(Z.shaft[0] + 0.26, w("vo02", 7) - 0.03, "A REAL TOWER", 104, C.cream, t < w("vo02", 4) ? null : "IN HONG KONG", C.yel, { ss: 108 }); o(w("vo02", 7), w("vo02", 14) - 0.03, "IN 2009, AFTER", 96, C.cream, t < w("vo02", 13) ? null : "FLOOR 68", C.yel, { ss: 132 }); o(w("vo02", 14), Z.panel[0] + 0.1, "STRAIGHT TO", 100, C.cream, t < w("vo02", 16) ? null : "FLOOR 88", C.yel, { ss: 142 });
    o(Z.panel[0] + 0.24, Z.four[0] + 0.1, "40+ NUMBERS", 112, C.cream, t < w("vo03", 4) ? null : "JUST GONE", C.yel, { ss: 124 });
    o(Z.four[0] + 0.26, w("vo04", 6) - 0.03, "SOME ARE", 108, C.cream, t < w("vo04", 5) ? null : "UNLUCKY", C.yel, { ss: 130 }); o(w("vo04", 6), Z.mask[0] + 0.1, "FOUR SOUNDS", 104, C.cream, t < w("vo04", 13) ? null : "LIKE DEATH", C.yel, { ss: 118 });
    o(Z.mask[0] + 0.26, w("vo05", 9) - 0.08, "IN MALAYSIA", 108, C.cream, t < w("vo05", 6) ? null : "4 WEARS A DISGUISE", C.yel, { ss: 82 }); o(w("vo05", 9) - 0.05, Z.title[0] + 0.1, "4 IS NOW", 104, C.cream, "3A", C.yel, { ss: 124 });
    o(Z.title[0] + 0.26, w("vo06", 7) - 0.03, "YOUR TITLE", 108, C.cream, t < w("vo06", 3) ? null : "COUNTS ITS OWN WAY", C.yel, { ss: 82 }); o(w("vo06", 7), w("vo06", 13) - 0.03, "GROUND FLOOR", 104, C.cream, t < w("vo06", 12) - 0.25 ? null : "IS FLOOR 1", C.yel, { ss: 124 }); o(w("vo06", 13), Z.cost[0] + 0.1, "10 IN THE LIFT", 98, C.cream, t < w("vo06", 18) ? null : "CAN BE 11 ON PAPER", C.yel, { ss: 84 });
    o(Z.cost[0] + 0.26, w("vo07", 4) - 0.03, "HIGH FLOORS", 108, C.cream, t < w("vo07", 2) ? null : "COST MORE", C.yel, { ss: 124 }); o(w("vo07", 4), Z.under[0] + 0.1, "DON\u2019T TRUST", 108, C.cream, t < w("vo07", 7) ? null : "THE BUTTON", C.yel, { ss: 118 }); o(Z.under[0] + 0.24, at("vo08", 0) - 0.08, "HOW MANY FLOORS", 92, C.cream, t < w("vo07", 14) ? null : "ARE REALLY UNDER ME?", C.yel, { ss: 76 });
  }
  const NOTES = [
    [w("vo01", 9) + 0.1, Z.shaft[0], ["Sold as \u201c88\u201d. The tower has 46 floors."]],
    [w("vo03", 1), Z.four[0], ["A drawing, not the real lift panel."]],
    [w("vo06", 12), Z.cost[0], ["Floor 1 on a strata title: the lowest floor with a main entrance."]],
  ];

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  function world(t) {
    const S = [[Z.shaft, deck, shaft, 1, 0], [Z.panel, shaft, panel, 0, -1], [Z.four, panel, four, 1, 0], [Z.mask, four, mask, 1, 0], [Z.title, mask, title, 0, 1], [Z.cost, title, cost, 1, 0], [Z.under, cost, under, 0, -1], [Z.home, under, (q) => deck(q - F), 1, 0]];
    for (const [z, a, b, dx, dy] of S) { if (t < z[0]) return a(t); if (inside(t, z)) return push(() => a(t), () => b(t), pr(t, ...z, E.io), dx, dy); }
    return deck(t - F); // time below zero runs into the first frame
  }

  // ---------- fixed on screen: titles, small print, the ask (from the-other-14) ----------
  const one = (t, a, b, s, size, c, sub, sc, { p = 0, ss = 50 } = {}) => { if (t < a - 0.05 || t >= b) return; const k = a <= 0 ? 1 : pr(t, a - 0.05, 0.3, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in); at2(540, ss > 80 ? 334 : 352, () => text(s, 0, 28, size, c, { sh: C.ink }), { s: k * o * (1 + 0.16 * p) }); if (sub) at2(540, ss > 80 ? 458 : 440, () => text(sub, 0, 14, ss, sc, { sh: C.ink }), { s: k * o }); };
  function note(t) { NOTES.forEach(([a, b, ls]) => { if (t < a || t > b + 0.1) return; g.save(); g.globalAlpha *= pr(t, a, 0.25) * (1 - pr(t, b, 0.1)); ls.forEach((s, i) => { g.font = "800 34px Outfit"; const wd = g.measureText(s).width + 40; rect(540 - wd / 2, 1196 + i * 40, wd, 50, "rgba(27,17,71,.62)", 16); text(s, 540, 1232 + i * 40, 34, C.cream); }); g.restore(); }); }
  function button(t) {
    const f = at(ASK, 0), n = at(ASK, 1), m = at(ASK, 2), tap = fin(ASK) + 0.02, gone = 1 - pr(t, F - 0.52, 0.18, E.in), k = pr(t, f - 0.05, 0.4, E.back) * gone, p1 = hit(t, tap, 0.35); if (k <= 0) return;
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
