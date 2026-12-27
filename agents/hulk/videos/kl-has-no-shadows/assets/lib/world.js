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

  // ==================== The day KL has no shadows ====================
  // The shadows are on holiday under the street -> the sun climbs on top -> the date -> half the year from the north -> which side cooks -> east and west -> the roof -> view at four -> the street again, loops.
  const F = Q.film, ASK = "vo09";
  const Z = { top: [at("vo02", 0) - 0.34, 0.45], date: [at("vo03", 0) - 0.32, 0.45], north: [at("vo04", 0) - 0.34, 0.45], side: [at("vo05", 0) - 0.32, 0.45], rooms: [at("vo06", 0) - 0.3, 0.42], roof: [at("vo07", 0) - 0.34, 0.45], view: [at("vo08", 0) - 0.3, 0.42], home: [at("vo09", 0) - 0.36, 0.45] };
  const w = (v, i) => at(v, i) - 0.02;
  const sky = (a, b, y = 800) => { g.fillStyle = a; g.fillRect(-40, -40, W + 80, H + 80); halo(540, y, [1200, 940, 720, 520, 340], [0.12, 0.24, 0.38, 0.54, 0.72].map((q) => mix(a, b, q))); };
  const NS = { air: 0.001 }; // a bird without its shadow
  function sun(x, y, r, t, o = {}) {
    glow(x, y, r * 3.4, "#FFF0B0", 0.55); at2(x, y, () => { for (let i = 0; i < 12; i++) at2(0, 0, () => poly([[r * 1.12, -r * 0.13], [r * (1.44 + 0.07 * Math.sin(t * 5 + i * 2)), 0], [r * 1.12, r * 0.13]], C.yel), { r: (i / 12) * TAU + t * 0.35 }); circ(0, 0, r, C.yelS); circ(-r * 0.05, -r * 0.05, r * 0.94, C.yel); ell(-r * 0.36, -r * 0.46, r * 0.34, r * 0.18, C.yelL, -0.6); at2(0, r * 0.06, () => face({ skin: C.yelS, look: o.look || [0, 0.7], open: o.open || 0, mood: o.mood == null ? 1 : o.mood, shock: o.shock || 0, blink: blink(t, 0.9) }), { s: r / 74 });
      if (o.shades) at2(0, -r * 0.1, () => { [-1, 1].forEach((q) => { box(q * r * 0.37 - r * 0.3, -r * 0.2, r * 0.6, r * 0.4, r * 0.14); fill("#120A34"); line([[q * r * 0.37 - r * 0.14, -r * 0.1], [q * r * 0.37 - r * 0.04, r * 0.06]], "rgba(255,255,255,.55)", r * 0.06); }); rect(-r * 0.12, -r * 0.12, r * 0.24, r * 0.08, "#120A34"); }); }, { s: o.s || 1 });
  }
  // shadows are people too. kinds: goose, hornbill, flats
  const DK = "#1B1147", DK2 = "#2A1C63";
  function shade(kind, x, y, s, t, o = {}) {
    at2(x, y, () => { const c = o.c || DK;
      if (kind === "goose") { ell(0, -46, 62, 44, c); g.beginPath(); g.moveTo(22, -60); g.quadraticCurveTo(38, -110, 30, -158); g.lineWidth = 36; g.lineCap = "round"; g.strokeStyle = c; g.stroke(); circ(34, -162, 32, c); poly([[54, -176], [104, -156], [54, -146]], c); poly([[-40, -58], [-94, -72], [-84, -30]], c); }
      else if (kind === "hornbill") { g.beginPath(); g.moveTo(-50, -52); g.bezierCurveTo(-52, -110, -28, -164, 14, -164); g.bezierCurveTo(52, -164, 58, -120, 54, -76); g.bezierCurveTo(50, -24, 26, -4, 0, -4); g.bezierCurveTo(-30, -4, -48, -22, -50, -52); g.closePath(); fill(c); g.beginPath(); g.moveTo(30, -150); g.quadraticCurveTo(110, -176, 132, -88); g.quadraticCurveTo(90, -120, 40, -112); g.closePath(); fill(c); poly([[-34, -52], [-98, -24], [-20, -20]], c); }
      else { rect(-70, -210, 140, 210, c, 14); rect(-30, -236, 60, 34, c, 8); }
      const [ex, ey] = kind === "goose" ? [34, -166] : kind === "hornbill" ? [18, -124] : [0, -158]; [-13, 13].forEach((q) => eye(ex + q, ey, 11, { look: o.look || [0.4, 0], shock: 0, lid: o.lid == null ? 0.3 : o.lid, blink: blink(t, x * 0.01) }, c));
      if (kind === "flats") { g.beginPath(); g.arc(0, -130, 16, 0.2, Math.PI - 0.2); g.strokeStyle = "#8F7FE0"; g.lineWidth = 5; g.stroke(); }
    }, { sx: s * (o.f || 1), sy: s, r: o.r || 0 });
  }
  const chair = (x, y, s, c, f = 1) => at2(x, y, () => { line([[-96, 0], [58, -66]], "#C98A4B", 11); line([[-60, -66], [66, 0]], "#A9692F", 11); line([[-150, -176], [-62, -58], [96, -52]], "#C98A4B", 12); g.beginPath(); g.moveTo(-146, -168); g.quadraticCurveTo(-84, -44, -40, -52); g.lineTo(92, -50); g.strokeStyle = c; g.lineWidth = 20; g.lineJoin = "round"; g.stroke(); }, { sx: s * f, sy: s });
  const umbrella = (x, y, s, t, c = C.coral) => at2(x, y, () => { rect(-6, -300, 12, 300, C.cream, 5); for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0, -330); g.arc(0, -262, 190, Math.PI + (i / 6) * Math.PI, Math.PI + ((i + 1) / 6) * Math.PI); g.closePath(); fill(i % 2 ? C.cream : c); } circ(0, -452, 9, C.yel); }, { s, r: 0.02 * Math.sin(t * 1.4) });
  const juice = (x, y, s, t) => at2(x, y, () => { poly([[-24, -66], [24, -66], [17, 0], [-17, 0]], "#CDEBFF"); poly([[-22, -48], [22, -48], [17, 0], [-17, 0]], C.bill); line([[4, -40], [22, -100]], C.coral, 7); circ(-22, -66, 15, C.yel); }, { s });
  const lamp = (x, s) => at2(x, GY + 8, () => { rect(-7, -270, 14, 270, C.navy, 5); rect(-16, -14, 32, 14, C.navyS, 4); rect(-6, -276, 74, 12, C.navy, 6); poly([[36, -264], [92, -264], [82, -240], [46, -240]], C.yel); }, { s });

  // ---------- 1. the street without shadows ----------
  function street(t) { // below zero it is the end of the film
    sky("#1A7FE0", "#A6ECFF", 660); [[120, 650, 0.5, 8], [980, 600, 0.5, -7]].forEach(([x, y, s, v]) => cloud(x + v * t, y, s, "rgba(255,255,255,.92)")); skyline(GY, "#7FA5F5", "#6A8FE6", "#FFF0B8", 12); const no = t > 0 ? hit(t, at("vo01", 5), 0.9) : 0;
    flats(150, GY + 2, 220, 380, { k: "cream", look: [0.6, 0.9], blink: blink(t, 0.4), mood: 0.4, shock: 0.5 * no }); flats(936, GY + 2, 214, 340, { k: "mint", look: [-0.6, 0.9], blink: blink(t, 1.6), mood: 0.4, shock: 0.5 * no });
    ground(["#FFD88A", "#EFB75A", "#4A2A9C", "#371C7C"]); lamp(306, 1); sun(540, 650, 92, t, { shades: 1, look: [0, 0.8], open: 0.4 + 0.3 * no });
    bird("goose", 432, GY + 40, { t, ...NS, s: 1.12, look: [0.3, 0.9], shock: 0.8 * no, open: 0.6 * no }); bird("hornbill", 742, GY + 40, { t, ...NS, f: -1, s: 1.12, look: [0.5, 0.9], shock: 0.8 * no });
    // the shadows' holiday
    rect(-40, 1290, W + 80, 700, "#2D7FD0"); circ(200, 1420, 60, "#FFF6DC"); rect(-40, 1500, W + 80, 60, "#2468B8"); wave(-40, W + 40, 1504, 6, 160, t * 1.5, "#A6E3FF", 9); wave(-40, W + 40, 1538, 5, 210, -t * 1.2, "rgba(255,255,255,.35)", 6); g.beginPath(); g.moveTo(-40, 1590); g.quadraticCurveTo(540, 1540, W + 40, 1586); g.lineTo(W + 40, H + 40); g.lineTo(-40, H + 40); g.closePath(); fill("#F6D28B"); for (let i = 0; i < 26; i++) ell(rnd(i + 3) * W, 1620 + rnd(i * 3) * 290, 6 + rnd(i) * 7, 3, "#E2B563"); g.beginPath(); g.moveTo(-40, 1240); g.lineTo(W + 40, 1240); g.lineTo(W + 40, 1296); g.quadraticCurveTo(820, 1330, 560, 1294); g.quadraticCurveTo(280, 1262, -40, 1304); g.closePath(); fill("#4A2A9C");
    umbrella(300, 1830, 0.95, t); chair(300, 1840, 1.05, C.mint); shade("goose", 268, 1788, 0.98, t, { r: -0.42 + 0.02 * Math.sin(t * 1.6), look: [0.4, -0.2] }); chair(806, 1850, 1.05, C.yel, -1); shade("hornbill", 838, 1798, 0.98, t, { f: -1, r: 0.38 + 0.02 * Math.sin(t * 1.5 + 1), look: [0.5, -0.2] }); juice(520, 1850, 1.1, t); shade("flats", 610, 1700, 0.62, t, { look: [Math.sin(t * 1.1), 0], lid: 0.1 });
    at2(850, 1420, () => { rect(-8, 0, 16, 190, "#7A3B12", 4); rect(-150, -56, 300, 104, "#7A3B12", 14); rect(-150, -62, 300, 104, "#A9572A", 14); text("ON LEAVE", 0, 10, 54, C.cream); }, { r: 0.03 * Math.sin(t * 1.7) });
  }

  // ---------- 2. the sun climbs, the shadow shrinks ----------
  function climb(t) {
    const A = "vo02", on = w(A, 6), sh = w(A, 12), fe = w(A, 16), k = pr(t, Z.top[0] + 0.1, on - Z.top[0], E.io), a = lerp(62, 0, k) * DEG; sky("#1766C4", "#9FE6FF", 700); cloud(900 - 6 * t, 600, 0.55, "rgba(255,255,255,.9)"); skyline(GY, "#7FA5F5", "#6A8FE6", "#FFF0B8", 12); ground(["#FFD88A", "#EFB75A", "#24135A", "#1B0D49"]);
    const R = 400, cx = 540, cy = GY + 40, sx = cx - Math.sin(a) * (R + 60), sy = cy + 60 - Math.cos(a) * (R + 60); g.setLineDash([16, 18]); g.beginPath(); g.arc(cx, cy + 60, R + 60, -Math.PI / 2 - 62 * DEG, -Math.PI / 2 + 62 * DEG); g.strokeStyle = "rgba(255,246,227,.55)"; g.lineWidth = 6; g.stroke(); if (k > 0.98) { line([[cx, sy + 96], [cx, cy - 250]], C.yelL, 7); } g.setLineDash([]);
    // the shadow on the pavement: exactly as long as the angle makes it
    const len = 190 * Math.tan(a), duck = pr(t, sh, 0.4, E.back); if (len > 4) { g.beginPath(); g.moveTo(cx - 46, cy + 4); g.lineTo(cx + 46, cy + 4); g.quadraticCurveTo(cx + 60 + len, cy + 8, cx + 40 + len, cy + 34); g.quadraticCurveTo(cx + len * 0.4, cy + 40, cx - 46, cy + 14); g.closePath(); fill(DK); if (len > 60) [-14, 14].forEach((q) => eye(cx + len + 12 + q, cy + 17, 9, { look: [-0.7, -0.4], shock: 0, lid: 0, blink: blink(t, 0.5) }, DK)); }
    if (duck > 0) { ell(cx, cy + 8, 66 * duck, 17, DK); [-18, 18].forEach((q) => eye(cx + q, cy + 9, 10 * duck, { look: [Math.sin(t * 5) * 0.8, 0], shock: 0.3, lid: 0, blink: 0 }, DK)); }
    bird("hornbill", cx - 6, cy + 2, { t, ...NS, s: 1.35, look: [k < 1 ? -0.4 : 0.2, t > sh ? 0.9 : -0.9], shock: 0.7 * hit(t, sh, 0.6), rot: 0 }); sun(sx, sy, 84, t, { look: [0.2 + 0.4 * (1 - k), 0.8], mood: 1, s: 1 + 0.15 * hit(t, on, 0.4) });
    // two days out of 365
    const M = "JFMAMJJASOND", tw = w(A, 0); for (let i = 0; i < 12; i++) { const c = i % 4, r = Math.floor(i / 4), x = 210 + c * 220, y = 1390 + r * 180, hot = (i === 2 && t > tw + 0.1) || (i === 8 && t > w(A, 2)), z = 1 + 0.18 * hit(t, i === 2 ? tw + 0.1 : i === 8 ? w(A, 2) : 99, 0.4); at2(x, y, () => { rect(-92, -72, 184, 152, "rgba(0,0,0,.3)", 20); rect(-92, -78, 184, 152, hot ? C.yel : "#3A2A86", 20); rect(-92, -78, 184, 34, hot ? C.coral : "#4C3AA6", 20); rect(-92, -58, 184, 14, hot ? C.coral : "#4C3AA6"); text(["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"][i], 0, 36, 60, hot ? C.ink : "#8C7CE0"); }, { s: z }); }
  }

  // ---------- 3. the date ----------
  function date(t) {
    const A = "vo03", dt = w(A, 3), cl = w(A, 7), k = clamp((t - Z.date[0] - 0.1) / (dt + 0.25 - Z.date[0])), days = Math.round(lerp(1, 88, E.io(k))); sky("#C8371F", "#FFC25A", 760); for (let i = 0; i < 12; i++) at2(540, 760, () => poly([[0, 0], [-70, -1300], [70, -1300]], "rgba(255,246,200,.10)"), { r: (i / 12) * TAU + t * 0.16 }); rect(-40, GY + 14, W + 80, H, "#7A1B2E"); rect(-40, GY + 14, W + 80, 16, "#FF9C7A"); const ML = [["JAN", 31], ["FEB", 28], ["MAR", 31]]; let m = 0, d = days; while (d > ML[m][1]) { d -= ML[m][1]; m++; } const done = days >= 88, z = done ? 1 + 0.08 * hit(t, dt + 0.25, 0.4) : 1;
    // flying pages
    if (k > 0 && k < 1) for (let i = 0; i < 7; i++) { const u = mod(t * 2.6 + i / 7, 1); at2(540 + (200 + 420 * u) * (i % 2 ? 1 : -1), 760 - 260 * Math.sin(u * 3) + 260 * u, () => rect(-70, -84, 140, 168, C.cream, 10), { r: u * 5 * (i % 2 ? 1 : -1), a: 1 - u, s: 1 - 0.4 * u }); }
    at2(540, 762, () => { rect(-236, -206, 472, 460, "rgba(40,5,20,.35)", 30); rect(-236, -220, 472, 460, C.cream, 30); rect(-236, -220, 472, 118, C.coral, 30); rect(-236, -140, 472, 38, C.coral); [-120, 120].forEach((x) => rect(x - 12, -252, 24, 66, C.navy, 10)); text(ML[m][0], 0, -126, 88, "#FFF", { sh: C.coralS }); text(String(d), 0, 172, 280, C.ink); if (done) { g.beginPath(); g.ellipse(4, 72, 198, 146, -0.08, 0, TAU * pr(t, dt + 0.25, 0.35)); g.strokeStyle = C.coral; g.lineWidth = 14; g.lineCap = "round"; g.stroke(); } }, { s: z });
    bird("goose", 150, GY + 30, { t, s: 1.12, look: [0.8, -0.5], open: 0.6 * hit(t, dt + 0.25, 0.6) }); bird("king", 936, GY + 30, { t, f: -1, s: 1.35, look: [0.8, -0.6] });
    // the clock
    const cx = 540, cy = 1590, R = 250, go = pr(t, Z.date[0] + 0.3, cl - Z.date[0] - 0.1, E.io), min = lerp(9 * 60, 13 * 60 + 18, go); circ(cx, cy + 14, R + 18, "rgba(40,5,20,.4)"); circ(cx, cy, R + 16, C.yel); circ(cx, cy, R, C.cream); for (let i = 0; i < 12; i++) at2(cx, cy, () => rect(-6, -R + 16, 12, i % 3 ? 24 : 44, C.ink, 5), { r: (i / 12) * TAU }); at2(cx, cy, () => rect(-10, -126, 20, 140, C.ink, 10), { r: (min / 720) * TAU }); at2(cx, cy, () => rect(-7, -196, 14, 216, C.coral, 7), { r: (min / 60) * TAU }); circ(cx, cy, 17, C.ink); const tk = pr(t, cl, 0.35, E.back); if (tk > 0) tag("1.18 PM", cx, cy + 116, 76, C.ink, C.yel, { s: tk });
  }

  // ---------- 4. from the north ----------
  function north(t) {
    const A = "vo04", ha = w(A, 5), no = w(A, 15), y0 = Z.north[0]; sky("#0C6E8E", "#B4F4E0", 700); skyline(GY, "#4FA9B8", "#3E93A4", "#FFF0B8", 23); ground(["#4CC98C", "#2F9E6C", "#1B3A6B", "#142C55"]);
    // south in December (26.5 degrees), over the top in March, north in June (20.3 degrees). Drawn with the true angles
    const a = keys(t, [[0, -26.5], [y0 + 0.5, 0, ha - y0 - 0.5], [ha + 0.1, 20.3, 1.2]], E.io) * DEG, cx = 540, cy = GY - 60, R = 412, P = (q) => [cx - Math.sin(q) * R * 1.5, cy + 50 - Math.cos(q) * R]; g.beginPath(); for (let i = 0; i <= 30; i++) { const [x, y] = P(lerp(-26.5, 20.3, i / 30) * DEG); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.strokeStyle = "rgba(255,246,227,.6)"; g.setLineDash([14, 16]); g.lineWidth = 7; g.stroke(); g.setLineDash([]);
    const [sx, sy] = P(a), L = Math.tan(a) * 330; g.beginPath(); g.moveTo(cx - 105, GY + 8); g.lineTo(cx + 105, GY + 8); g.lineTo(cx + 105 + L * 1.5, GY + 56); g.lineTo(cx - 105 + L * 1.5, GY + 56); g.closePath(); fill("rgba(20,12,60,.5)");
    flats(cx, GY + 6, 200, 280, { k: "cream", look: [clamp((sx - cx) / 160, -1, 1), -0.8], mood: 0.5, blink: blink(t, 0.3), shock: 0.5 * hit(t, no, 0.6) }); sun(sx, sy, 72, t, { look: [clamp((cx - sx) / 200, -1, 1), 0.7] });
    [["N", 130, C.coral, no], ["S", 950, C.navy, 99]].forEach(([s, x, c, h]) => { rect(x - 9, GY - 120, 18, 150, "#7A3B12", 5); at2(x, GY - 160, () => { circ(0, 8, 78, "rgba(10,20,50,.35)"); circ(0, 0, 78, C.cream); circ(0, 0, 66, c); text(s, 0, 34, 98, C.cream); }, { s: 1 + 0.25 * hit(t, h, 0.5) }); }); bird("goose", 268, GY + 42, { t, s: 0.95, look: [0.6, -0.8] });
    // the year: 365 days, 170 of them lit from the north
    const lit = pr(t, ha - 0.1, 1.5, E.io) * 170; for (let i = 0; i < 365; i++) { const c = i % 25, r = Math.floor(i / 25), x = 112 + c * 35.7, y = 1310 + r * 31, on = i >= 87 && i < 87 + lit; rect(x - 13, y - 13, 26, 26, on ? C.yel : "#2E5290", 7); if (on && i > 87 + lit - 3 && lit < 170) circ(x, y, 22, "rgba(255,240,180,.5)"); }
    const k = pr(t, ha + 0.9, 0.35, E.back); if (k > 0) tag("170 DAYS", 540, 1850, 78, C.yel, C.ink, { s: k * (1 + 0.1 * hit(t, no, 0.4)) });
  }

  // ---------- the sun meter: our own clear-sky sums for KL, kWh on each square metre a day ----------
  const VAL = { NORTH: 1.0, SOUTH: 1.3, EAST: 2.4, WEST: 2.4, ROOF: 6.3 }, ORD = ["NORTH", "SOUTH", "EAST", "WEST", "ROOF"];
  const when = { NORTH: w("vo05", 9), SOUTH: w("vo05", 11), EAST: w("vo06", 0), WEST: w("vo06", 4), ROOF: w("vo07", 2) };
  function meter(t, bg1, bg2) {
    rect(-40, GY + 14, W + 80, H, bg1); g.fillStyle = bg2; g.fillRect(-40, 1270, W + 80, 800); ORD.forEach((n, i) => { const x = 140 + i * 200, k = pr(t, when[n] - 0.05, n === "ROOF" ? 0.7 : 0.45, E.back), h = VAL[n] * 78 * k, hot = VAL[n] / 6.3; rect(x - 68, 1310, 136, 500, "rgba(255,255,255,.07)", 22); if (k <= 0) { const b = Math.abs(Math.sin(t * 3.2 + i * 0.7)); at2(x, 1740 - 210 * b, () => { circ(0, 0, 52, "rgba(255,255,255,.16)"); text("?", 0, 30, 88, "#FFC93C"); }, { r: 0.12 * Math.sin(t * 3 + i) }); } if (k > 0) { rect(x - 68, 1810 - Math.max(h, 30), 136, Math.max(h, 30), mix("#FFC93C", "#E8203C", hot * 1.15 - 0.15), 22); if (h > 60) rect(x - 56, 1810 - h + 10, 26, Math.max(h - 40, 0), "rgba(255,255,255,.22)", 12); [-1, 1].forEach((q) => eye(x + q * 22, 1810 - Math.max(h, 40) + 34, 13, { look: [0, n === "ROOF" ? 0.5 : -0.6], shock: 0, lid: 0, blink: blink(t, i * 0.5) }, C.yelS)); if (n === "ROOF") for (let j = 0; j < 4; j++) { const u = mod(t * 1.1 + j / 4, 1); circ(x - 40 + j * 27, 1810 - h - 80 * u, 10 * (1 - u), "rgba(255,200,120,.8)"); } } text(n, x, 1872, 46, k > 0 ? C.cream : "rgba(255,255,255,.4)"); });
  }

  // ---------- 5. not north, not south ----------
  const cool = (x, y, s, t) => at2(x, y, () => { for (let i = 0; i < 3; i++) at2(0, 0, () => ell(0, -46, 20, 44, "#CDEBFF"), { r: t * 12 + (i / 3) * TAU }); circ(0, 0, 13, C.navy); circ(0, 0, 100, "rgba(255,255,255,.12)"); }, { s });
  function side(t) {
    const A = "vo05", ck = w(A, 7), n = w(A, 9), s = w(A, 11); sky("#A32E12", "#FFB65C", 740); skyline(GY, "#C25A2A", "#A9481C", "#FFD98A", 31); const sm = pr(t, n - 0.35, 0.35, E.io), jig = t > ck && t < n - 0.3 ? 0.03 * Math.sin(t * 40) : 0;
    if (sm < 1) { flats(540, GY + 12, 250 * (1 - 0.2 * sm), 400, { k: "cream", r: jig, look: [Math.sin(t * 6), 0], shock: t > ck ? 0.9 : 0, mood: -0.6, open: t > ck ? 0.7 : 0, blink: 0 }); for (let i = 0; i < 6; i++) { const u = mod(t * 0.8 + i / 6, 1); line([[380 + i * 64, 600 - 40 * u], [396 + i * 64, 576 - 40 * u], [380 + i * 64, 552 - 40 * u]], `rgba(255,240,200,${0.8 * (1 - u) * (1 - sm)})`, 9); } }
    if (sm > 0) [["NORTH", 270, "mint", n], ["SOUTH", 810, "cream", s]].forEach(([q, x, k, a]) => { flats(x, GY + 12 + 500 * (1 - sm), 270, 380, { k, look: [0, 0.2], mood: 1, blink: blink(t, x), lid: t > a ? 0.35 : 0 }); if (t > a) { cool(x + 170, 840, 0.7, t); cross(x - 128, 640, 58, pr(t, a, 0.3, E.back)); } tag(q, x, 958 + 500 * (1 - sm), 62, C.cream, C.ink); });
    meter(t, "#5E1410", "#4A0E0C");
  }

  // ---------- 6. two rooms, one sun that walks from left to right ----------
  const table = (x, y) => { rect(x - 62, y - 66, 124, 14, "#A9572A", 5); rect(x - 48, y - 54, 12, 54, "#7A3B12"); rect(x + 36, y - 54, 12, 54, "#7A3B12"); };
  function rooms(t) {
    const A = "vo06", an = w(A, 3), we = w(A, 4), ho = w(A, 12), k = pr(t, an - 0.1, 0.75, E.io), pm = clamp(k * 1.6 - 0.6); sky(mix("#3A7BD0", "#B8341E", pm), mix("#FFE0A8", "#FFB04A", pm), 760); const a = lerp(-78, 78, k) * DEG, sx = 540 + Math.sin(a) * 560, sy = 960 - Math.cos(a) * 520;
    sun(clamp(sx, 40, 1040), sy, 78, t, { look: [a < 0 ? 0.8 : -0.8, 0.2], mood: 1, open: 0.3 }); const x0 = 190, x1 = 890, y0 = 640, y1 = GY + 14; rect(x0 - 26, y0 - 34, x1 - x0 + 52, 40, "#EFD3AE", 8); rect(x0 - 26, y0 - 34, x1 - x0 + 52, 14, "#FFFDF4", 8);
    [[x0, 540, "E", "#BFE6FF", "#FFE9A8", 1 - k * 2.2], [540, x1, "W", "#BFE6FF", "#FF8A4A", pm]].forEach(([a0, a1, n, c, h, q], i) => { rect(a0, y0, a1 - a0, y1 - y0, mix(c, h, clamp(q) * 0.85)); rect(a0, y1 - 20, a1 - a0, 20, "#A9572A"); }); rect(532, y0, 16, y1 - y0, "#EFD3AE"); rect(x0 - 26, y0, 26, y1 - y0, "#EFD3AE"); rect(x1, y0, 26, y1 - y0, "#EFD3AE"); [[x0 - 26, 0], [x1, 1]].forEach(([x]) => rect(x, 700, 26, 190, "#8FE2FF"));
    // the low sun walks straight in
    const be = clamp(1 - k * 2.2); if (be > 0) { g.save(); g.globalAlpha *= 0.55 * be; poly([[x0, 700], [x0, 890], [510, y1 - 20], [530, 830]], "#FFF3B8"); g.restore(); } if (pm > 0) { g.save(); g.globalAlpha *= 0.6 * pm; poly([[x1, 700], [x1, 890], [570, y1 - 20], [550, 830]], "#FFE27A"); g.restore(); }
    table(330, y1 - 20); at2(330, y1 - 86, () => { rect(-30, -24, 60, 24, "#E2A765", 8); rect(-24, -30, 48, 12, "#FFE9A8", 5); }); bird("goose", 446, y1 - 18, { t, f: -1, s: 0.92, look: [0.6, be > 0.5 ? -0.2 : 0.4], blink: be > 0.5 ? 0.6 : 0, open: 0.4 * Math.abs(Math.sin(t * 7)) * (be > 0 ? 1 : 0) });
    table(740, y1 - 20); at2(740, y1 - 86, () => { rect(-22, -34, 44, 34, C.cream, 8); g.beginPath(); g.arc(26, -18, 11, 0, TAU); g.strokeStyle = C.cream; g.lineWidth = 7; g.stroke(); for (let i = 0; i < 2; i++) wave(-12 + i * 18, -4 + i * 18, -58, 6, 20, t * 5, "rgba(255,255,255,.7)", 5); }); const melt = pr(t, we + 0.4, 0.9, E.io); bird("hornbill", 630, y1 - 18, { t, s: 0.95, sq: 0.16 * melt, look: [0.8, 0.2], lid: 0.4 * melt, open: 0.7 * melt, w: lerp(1.9, 0.4 + 0.4 * Math.sin(t * 16), melt) }); if (melt > 0.3) for (let i = 0; i < 3; i++) { const u = mod(t * 1.3 + i / 3, 1); at2(600 + i * 34, 830 + 120 * u, () => { ell(0, 0, 7, 11, "#7FD8FF"); }, { a: 1 - u }); }
    tag("EAST", 330, 694, 56, C.cream, C.ink, { s: pr(t, w(A, 0), 0.3, E.back) || 0.001 }); tag("WEST", 740, 694, 56, C.yel, C.ink, { s: pr(t, we, 0.3, E.back) || 0.001 }); const hk = pr(t, ho, 0.3, E.back);
    meter(t, "#5E1410", "#4A0E0C");
  }

  // ---------- 7. the roof ----------
  function roof(t) {
    const A = "vo07", ro = w(A, 2), al = w(A, 7), he = w(A, 8), p = 0.5 + 0.5 * Math.sin(t * 6); sky("#D9480F", "#FFD15C", 640); const press = hit(t, ro, 0.6); sun(540, 604, 92, t, { look: [0, 0.9], mood: 1, open: 0.5, shades: 1, s: 1 + 0.12 * press }); [-260, -130, 0, 130, 260].forEach((d, i) => { const u = mod(t * 1.5 + i * 0.21, 1); if (Math.abs(d) > 0) poly([[540 + d - 15, 640 + 80 * u], [540 + d + 15, 640 + 80 * u], [540 + d, 676 + 80 * u]], `rgba(255,246,200,${1 - u})`); });
    rect(110, 764, 860, 44, mix("#E8503C", "#FF9C3C", p), 10); rect(110, 764, 860, 14, C.yelL, 8); rect(150, 808, 780, GY - 794, "#FFC99A"); for (let i = 0; i < 8; i++) wave(190 + i * 92, 240 + i * 92, 836 + 8 * Math.sin(t * 3 + i), 7, 28, t * 7, "rgba(232,60,40,.65)", 8); rect(150, GY - 4, 780, 20, "#A9572A"); [[176, 1], [830, 1]].forEach(([x]) => { rect(x, 860, 76, 90, "#8FE2FF", 6); rect(x + 34, 860, 8, 90, C.cream); });
    const m = 0.5 + 0.5 * Math.sin(t * 2); bird("king", 470, GY, { t, s: 1.25, sq: 0.12 + 0.04 * m, look: [0.1, -0.9], lid: 0.25, open: 0.6, w: 0.5 + 0.5 * Math.sin(t * 18) }); at2(478, GY - 168, () => { rect(-40, -22, 80, 36, "#BFE6FF", 14); rect(-14, -36, 28, 18, C.coral, 6); }, { r: -0.1 }); at2(690, GY - 4, () => { rect(-44, -96, 88, 96, C.cream, 10); for (let i = 0; i < 4; i++) rect(-32, -84 + i * 20, 64, 8, "#C6CEF0", 4); wave(-30, 30, -120, 5, 30, t * 9, "#BFE6FF", 6); }); const hk = pr(t, he, 0.3, E.back); if (hk > 0) at2(330, 886, () => { circ(0, 0, 62, "#FFF"); poly([[30, 34], [84, 50], [48, 10]], "#FFF"); text("HI", 0, 20, 56, C.coralS); }, { s: hk });
    meter(t, "#5E1410", "#4A0E0C"); if (t > al - 0.1) tag("ALMOST 5X SOUTH", 470, 1420, 56, C.yel, C.ink, { s: pr(t, al - 0.1, 0.35, E.back), r: -0.05 });
  }

  // ---------- 8. four o'clock ----------
  function view(t) {
    const A = "vo08", fo = w(A, 5), to = w(A, 9), wl = w(A, 10) + 0.18; sky("#8E2C6B", "#FFB067", 760); const y1 = GY + 14; rect(-40, 540, W + 80, y1 - 540, "#FFD9B0"); rect(-40, 540, W + 80, 18, "#EFB98A"); rect(700, 620, 300, 260, C.cream, 12); clip(() => box(716, 636, 268, 228, 6), () => { rect(716, 636, 268, 228, "#FF9E5C"); circ(880, 770, 118, "#FFB878"); sun(880, 780, 52, t, { look: [-0.7, 0.3] }); rect(716, 836, 268, 40, "#B5502E"); }); rect(844, 636, 12, 228, C.cream);
    g.save(); g.globalAlpha *= 0.4; poly([[716, 864], [984, 864], [560, y1], [180, y1]], "#FFF0A0"); g.restore(); rect(-40, y1 - 10, W + 80, 26, "#A9572A"); // the clock on the wall
    const cx = 200, cy = 720, m = lerp(13 * 60 + 18, 16 * 60, pr(t, Z.view[0] + 0.3, fo - Z.view[0] - 0.2, E.io)); circ(cx, cy, 106, C.navy); circ(cx, cy, 92, C.cream); for (let i = 0; i < 12; i++) at2(cx, cy, () => rect(-3, -84, 6, 14, C.ink), { r: (i / 12) * TAU }); at2(cx, cy, () => rect(-6, -50, 12, 58, C.ink, 5), { r: (m / 720) * TAU }); at2(cx, cy, () => rect(-4, -74, 8, 84, C.coral, 4), { r: (m / 60) * TAU }); circ(cx, cy, 9, C.ink); if (t > fo) tag("4 PM", cx, cy + 156, 64, C.yel, C.ink, { s: pr(t, fo, 0.3, E.back) });
    bird("king", 968, y1, { t, f: -1, s: 1.25, look: [0.7, -0.2], w: 0.3 }); bird("goose", 700, y1, { t, s: 1.05, look: [0.6, -0.3] }); const sz = hit(t, wl, 0.9); bird("hornbill", 500, y1, { t, f: -1, s: 1.12, look: [0.8, -0.1], shock: sz, open: sz, air: 40 * Math.max(0, Math.sin(clamp((t - wl) / 0.4) * Math.PI)) || 0 });
    // below: a wing on a hot wall
    rect(-40, y1 + 16, W + 80, H, "#7A2A3C"); const heat = 0.5 + 0.5 * Math.sin(t * 5); rect(60, 1290, 960, 560, mix("#E8503C", "#FF7A3C", heat * 0.6), 30); clip(() => box(60, 1290, 960, 560, 30), () => { for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) rect(76 + c * 158 + (r % 2 ? -79 : 0), 1306 + r * 107, 146, 95, "rgba(255,220,160,.16)", 10); }); const push2 = pr(t, to - 0.1, 0.4, E.back), hx = lerp(1300, 700, push2) + (sz > 0.05 ? 90 * (1 - sz) * clamp((t - wl) / 0.2) : 0) * 0.6; halo(560, 1570, [230, 170, 110], ["rgba(255,240,160,.14)", "rgba(255,240,160,.2)", "rgba(255,240,160,.3)"]); for (let i = 0; i < 5; i++) { const u = mod(t * 0.8 + i / 5, 1); wave(330 + i * 100, 400 + i * 100, 1480 - 150 * u, 9, 40, t * 6, `rgba(255,246,227,${0.85 * (1 - u)})`, 10); }
    at2(hx, 1640, () => { rect(60, -86, 700, 172, C.navy, 80); rect(60, -86, 700, 70, C.navyL, 60); [[-0.5, 190], [-0.18, 226], [0.14, 220], [0.46, 180]].forEach(([r, l]) => at2(110, 0, () => { rect(-l, -34, l, 68, C.navyS, 34); rect(-l, -34, l, 50, C.navyL, 28); }, { r })); }); if (t > wl) at2(300, 1420, () => { const z = []; for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU, r = i % 2 ? 150 : 108; z.push([Math.cos(a) * r * 1.25, Math.sin(a) * r * 0.8]); } poly(z, C.yel); text("HOT!", 0, 28, 82, C.coralS); }, { s: pr(t, wl, 0.3, E.back), r: -0.1 });
  }

  // ---------- fixed on screen ----------
  function heads(t) {
    const o = (...a) => one(t, ...a);
    if (t > F - 0.33) return o(F - 0.28, 99, "KL HAS", 112, C.cream, "NO SHADOWS", C.yel, { ss: 108 });
    o(0, Z.top[0] + 0.12, "KL HAS", 112, C.cream, "NO SHADOWS", C.yel, { ss: 108, p: 0.2 * hit(t, at("vo01", 5), 0.4) });
    o(Z.top[0] + 0.3, w("vo02", 6) - 0.03, "TWICE A YEAR", 112, C.cream); o(w("vo02", 6), Z.date[0] + 0.1, "SUN ON TOP", 112, C.cream, t < w("vo02", 12) ? null : "SHADOW UNDER YOU", C.yel, { ss: 82 });
    o(Z.date[0] + 0.28, w("vo03", 6) - 0.03, "NEXT ONE?", 108, C.cream, t < w("vo03", 3) ? null : "29 MARCH", C.yel, { ss: 108 }); o(w("vo03", 6), Z.north[0] + 0.12, "29 MARCH", 108, C.cream, t < w("vo03", 7) ? null : "1.18 PM", C.yel, { ss: 108 });
    o(Z.north[0] + 0.3, w("vo04", 5) - 0.03, "NOW IT\u2019S STRANGE", 96, C.cream); o(w("vo04", 5), w("vo04", 9) - 0.03, "HALF THE YEAR", 104, C.cream); o(w("vo04", 9), Z.side[0] + 0.1, "THE NOON SUN", 104, C.cream, t < w("vo04", 13) ? null : "IS IN THE NORTH", C.yel, { ss: 88 });
    o(Z.side[0] + 0.28, w("vo05", 8) - 0.03, "WHICH SIDE", 104, C.cream, t < w("vo05", 6) ? null : "GETS COOKED?", C.yel, { ss: 96 }); o(w("vo05", 8), Z.rooms[0] + 0.1, "NOT NORTH", 104, C.cream, t < w("vo05", 10) ? null : "NOT SOUTH", C.cream, { ss: 104 });
    o(Z.rooms[0] + 0.26, w("vo06", 3) - 0.03, "EAST", 116, C.cream, t < w("vo06", 2) ? null : "AT BREAKFAST", C.yel, { ss: 92 }); o(w("vo06", 3), Z.roof[0] + 0.12, "WEST", 116, C.cream, t < w("vo06", 6) ? null : "AT TEATIME", C.yel, { ss: 96 });
    o(Z.roof[0] + 0.3, w("vo07", 8) - 0.03, "THE ROOF", 112, C.cream, t < w("vo07", 5) ? null : "GETS THE MOST", C.yel, { ss: 90 }); o(w("vo07", 8), Z.view[0] + 0.1, "HELLO,", 112, C.cream, t < w("vo07", 9) ? null : "TOP FLOOR", C.yel, { ss: 108 });
    o(Z.view[0] + 0.28, w("vo08", 9) - 0.03, "VIEW THE UNIT", 104, C.cream, t < w("vo08", 4) ? null : "AT 4 PM", C.yel, { ss: 112 }); o(w("vo08", 9), at("vo09", 0) - 0.1, "TOUCH", 112, C.cream, t < w("vo08", 11) ? null : "THE WALL", C.yel, { ss: 112 });
  }
  const NOTES = [
    [w("vo03", 3), Z.north[0], ["KL, 2027. Again on 15 September, 1.08 pm."]],
    [w("vo04", 6), Z.side[0], ["KL: about 170 days, late March to mid September."]],
    [w("vo05", 9), Z.rooms[0], ["Clear-sky sun on each side. Our own sums for KL."]],
    [w("vo06", 0), Z.roof[0], ["Clear-sky sun on each side. Our own sums for KL."]],
    [w("vo07", 2), Z.view[0], ["Clear-sky sun on each side. Our own sums for KL."]],
  ];

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  function world(t) {
    const S = [[Z.top, street, climb, 0, -1], [Z.date, climb, date, 1, 0], [Z.north, date, north, 1, 0], [Z.side, north, side, 0, 1], [Z.rooms, side, rooms, 1, 0], [Z.roof, rooms, roof, 0, -1], [Z.view, roof, view, 1, 0], [Z.home, view, (q) => street(q - F), 0, 1]];
    for (const [z, a, b, dx, dy] of S) { if (t < z[0]) return a(t); if (inside(t, z)) return push(() => a(t), () => b(t), pr(t, ...z, E.io), dx, dy); }
    return street(t - F); // time below zero runs into the first frame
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
