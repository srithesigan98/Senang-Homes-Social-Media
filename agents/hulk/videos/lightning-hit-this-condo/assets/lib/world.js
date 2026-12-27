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

  // ==================== Lightning just hit this condo ====================
  // The bolt lands on the roof, everyone sleeps on -> 294 days -> not through your bed -> the slide -> 30,000 against 13 -> a few sneak in -> plugs out before the storm -> the switch box -> the bolt lands again, loops.
  const F = Q.film, ASK = "vo09";
  const Z = { days: [at("vo02", 0) - 0.34, 0.45], bed: [at("vo03", 0) - 0.3, 0.42], slide: [at("vo04", 0) - 0.34, 0.45], amps: [at("vo05", 0) - 0.32, 0.45], sneak: [at("vo06", 0) - 0.3, 0.42], plug: [at("vo07", 0) - 0.32, 0.45], key: [at("vo08", 0) - 0.3, 0.42], home: [at("vo09", 0) - 0.34, 0.45] };
  const w = (v, i) => at(v, i) - 0.02;
  const sky = (a, b, y = 800) => { g.fillStyle = a; g.fillRect(-40, -40, W + 80, H + 80); halo(540, y, [1200, 940, 720, 520, 340], [0.12, 0.24, 0.38, 0.54, 0.72].map((q) => mix(a, b, q))); };
  const NIGHT = ["#1B1050", "#7A55DE"], SOIL = ["#5B4A2E", "#4A3A22", "#3A2230", "#2B1826"];
  const BOLT = [[-46, -178], [70, -178], [36, -74], [96, -74], [-34, 158], [2, 16], [-86, 16]];
  // the bolt is a person. x, y = its tip
  function bolt(x, y, s, t, o = {}) {
    const j = o.calm ? 0 : 1; glow(x, y - 160 * s, 260 * s, "#FFF0B0", o.glow == null ? 0.45 : o.glow); at2(x, y, () => { g.translate(34, -158); const A = o.arms == null ? 0.3 : o.arms;
      line([[-74, -20], [-124, -30 - 80 * A + 8 * Math.sin(t * 9)]], C.yelS, 17); line([[76, -60], [126, -56 - 80 * A - 8 * Math.sin(t * 9)]], C.yelS, 17); g.save(); g.translate(8, 9); poly(BOLT, C.yelS); g.restore(); g.lineJoin = "round"; poly(BOLT, C.yel); g.beginPath(); BOLT.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); g.strokeStyle = C.yel; g.lineWidth = 16; g.stroke(); line([[-30, -166], [-60, -10]], "rgba(255,255,255,.55)", 9);
      at2(2, -66, () => face({ skin: C.yelS, mood: 1, blink: blink(t, 0.7), ...o }), { s: 0.78 }); if (o.mask) { box(-48, -94, 100, 36, 14); fill("#1B1147"); [-1, 1].forEach((q) => { circ(2 + q * 21, -76, 11, "#FFF"); circ(2 + q * 21 + 4 * (o.look ? o.look[0] : 0), -76, 5.5, C.ink); }); }
      if (o.bed) { line([[-60, -196], [84, -196]], C.coral, 26); circ(98, -170, 17, "#FFF"); }
    }, { sx: s * (o.f || 1) * (1 + 0.02 * j * Math.sin(t * 31)), sy: s * (1 + 0.02 * j * Math.sin(t * 27)), r: o.r || 0 });
  }
  const jag = (x0, y0, x1, y1, sd, c, wd, n = 7) => { const p = []; for (let i = 0; i <= n; i++) { const u = i / n, k = i && i < n ? (rnd(sd + i * 3) - 0.5) * 2 : 0; p.push([lerp(x0, x1, u) + k * 34, lerp(y0, y1, u) + k * 10]); } line(p, c, wd); };
  const rain = (t, n, y1, c = "rgba(170,190,255,.35)") => { for (let i = 0; i < n; i++) { const u = mod(t * (1.5 + rnd(i) * 0.6) + rnd(i * 7), 1), x = rnd(i * 3 + 1) * (W + 160) - 40, y = -60 + u * (y1 + 60); line([[x, y], [x - 9, y + 38]], c, 5); } };
  const cloudy = (x, y, s, c) => at2(x, y, () => { [[-120, 0, 66], [-50, -44, 84], [44, -52, 92], [128, -6, 70]].forEach(([a, b, r]) => circ(a, b, r, c)); rect(-184, -8, 380, 76, c, 38); }, { s });
  const zzz = (x, y, t, c = C.cream) => { for (let i = 0; i < 3; i++) { const u = mod(t * 0.5 + i / 3, 1); at2(x + 34 * u + 8 * Math.sin(u * 7), y - 96 * u, () => text("Z", 0, 0, 30 + 26 * u, c), { a: Math.sin(u * Math.PI), r: 0.2 }); } };
  const bedOf = (x, y, s, t, kind, o = {}) => at2(x, y, () => { rect(-170, -120, 22, 120, "#7A3B12", 6); rect(-160, -44, 340, 34, "#A9572A", 8); rect(160, -70, 20, 70, "#7A3B12", 6); rect(-146, -66, 320, 28, C.cream, 10); rect(-142, -92, 90, 34, "#FFF", 14); bird(kind, -78, -30, { t, s: 0.72, w: 0, legs: false, air: 1, lid: o.up ? 0 : 0.95, look: o.up ? [0.1, -0.9] : [0.4, 0.3], rot: -0.12 }); g.beginPath(); g.moveTo(-104, -40); g.quadraticCurveTo(-96, -86 - 4 * Math.sin(t * 2), -20, -88 - 5 * Math.sin(t * 2)); g.lineTo(158, -74); g.lineTo(164, -24); g.lineTo(-104, -24); g.closePath(); fill(o.c || C.coral); for (let i = 0; i < 3; i++) circ(-40 + i * 66, -52, 11, "rgba(255,255,255,.4)"); }, { s });
  const worm = (x, y, s, t, fr = 0) => at2(x, y, () => { g.beginPath(); for (let i = 0; i <= 20; i++) { const u = i / 20, X = -90 + 180 * u, Y = -18 * Math.sin(u * 6 + t * 3); i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.strokeStyle = "#FF9C8E"; g.lineWidth = 36; g.lineCap = "round"; g.stroke(); const hy = -18 * Math.sin(6 + t * 3) - 10; if (fr) for (let i = 0; i < 7; i++) { const a = -2.7 + i * 0.36; line([[92 + Math.cos(a) * 16, hy - 6 + Math.sin(a) * 16], [92 + Math.cos(a) * (52 + 5 * Math.sin(t * 20 + i)), hy - 6 + Math.sin(a) * (52 + 5 * Math.sin(t * 20 + i))]], "#7A2A3C", 6); } circ(92, hy, 25, "#FF9C8E"); [-10, 12].forEach((q) => eye(94 + q, hy - 4, 10, { look: [0.4, -0.6], shock: fr, lid: 0, blink: fr ? 0 : blink(t, 1.3) }, "#FF9C8E")); }, { s });
  // sparks that run into the soil and fade
  const roots = (x, y, t, k, sd = 3) => { [[-330, 330], [-190, 420], [0, 470], [190, 420], [330, 330]].forEach(([dx, dy], i) => { const p = []; for (let j = 0; j <= 8; j++) { const u = (j / 8) * k; p.push([x + dx * u + (j ? (rnd(sd + i * 9 + j + Math.floor(t * 12) * 17) - 0.5) * 40 : 0), y + dy * u]); } line(p, "rgba(255,201,60,.35)", 26); line(p, C.yel, 11); line(p, "#FFF8DC", 4); }); };
  const room = (x, y, a, b, c, fn) => { rect(x, y, a, b, c, 8); clip(() => box(x, y, a, b, 8), fn); };

  // ---------- 1. the hit ----------
  function hitScene(t) { // below zero it is the end of the film
    const f = 0.5 + 0.5 * Math.sin(t * 23) * Math.sin(t * 7.3); sky(NIGHT[0], mix(NIGHT[1], "#B79CFF", 0.35 * f), 620); cloudy(150, 640, 0.8, "#3A2A86"); cloudy(950, 620, 0.85, "#3A2A86"); skyline(GY, "#33227E", "#281A66", "#FFE9A8", 9); rain(t, 46, GY); ground(["#4CC98C", "#2F9E6C", SOIL[2], SOIL[3]]);
    const x = 540, top = 826, GB = 1080; jag(x - 330, -20, x - 20, 540, 5 + Math.floor(t * 9), "rgba(255,240,180,.4)", 20, 9); jag(x - 330, -20, x - 20, 540, 5 + Math.floor(t * 9), "rgba(255,248,220,.75)", 7, 9);
    // the block, cut open
    rect(x - 330, top, 660, GB - top, "#FFF1D6", 10); rect(x + 290, top, 40, GB - top, "#EFD3AE", 6); rect(x - 350, top - 22, 700, 32, C.coral, 8); rect(x - 5, top - 74, 10, 60, "#C98A4B", 3); circ(x, top - 76, 9, "#E9A15A");
    room(x - 306, top + 24, 280, 226, "#8FB4FF", () => { rect(x - 306, top + 232, 280, 20, "#A9572A"); bedOf(x - 164, top + 234, 0.72, t, "goose"); zzz(x - 200, top + 128, t); });
    room(x - 6, top + 24, 276, 226, "#FFD9A0", () => { rect(x - 6, top + 232, 280, 20, "#A9572A"); rect(x + 176, top + 128, 74, 54, C.ink, 6); rect(x + 181, top + 133, 64, 44, mix("#7FD8FF", "#FF9AC8", 0.5 + 0.5 * Math.sin(t * 5)), 4); rect(x + 168, top + 184, 92, 50, "#7A3B12", 5); rect(x + 20, top + 176, 100, 58, "#8A4DE8", 16); bird("hornbill", x + 76, top + 226, { t, s: 0.74, look: [0.8, 0.1], legs: false, air: 1, open: 0.3 * Math.max(0, Math.sin(t * 6)) }); rect(x + 12, top + 206, 116, 30, "#A46BF5", 12); });
    // the metal strip carries it down the outside
    const px = x + 344; line([[x, top - 24], [px, top - 24], [px, GY + 200], [540, 1300]], "#C98A4B", 13); for (let i = 0; i < 9; i++) { const u = mod(t * 1.5 + i / 9, 1), P = [[x, top - 24], [px, top - 24], [px, GY + 200], [540, 1300]], L = [344, 408, 356], S = u * 1108; let a = 0, q = S; while (a < 2 && q > L[a]) { q -= L[a]; a++; } const m = clamp(q / L[a]); circ(lerp(P[a][0], P[a + 1][0], m), lerp(P[a][1], P[a + 1][1], m), 13, "#FFF3B8"); }
    roots(540, 1300, t, 0.8 + 0.2 * f); worm(230, 1520, 1.05, t, 1); worm(860, 1700, 0.9, t + 2, 1); bone(200, 1770, 1); gem(850, 1450, 1.1);
    bolt(x, top - 78, 0.6, t, { look: [Math.sin(t * 1.4) * 0.5, 0.6], arms: 0.9, open: 0.6 });
  }

  // ---------- 2. 294 days ----------
  function daysScene(t) {
    const A = "vo02", n0 = w(A, 4), nd = w(A, 5), k = pr(t, n0 - 0.05, nd - n0 + 0.1, E.io), n = Math.round(294 * k); sky("#20115E", "#8D63F0", 700); [[180, 610, 0.8, 6], [900, 640, 0.85, -7], [560, 560, 0.9, 4]].forEach(([x, y, s, v]) => cloudy(x + v * t, y, s, "#4A37A0")); skyline(GY, "#33227E", "#281A66", "#FFE9A8", 33); rain(t, 40, GY); ground(["#4CC98C", "#2F9E6C", "#1A1050", "#140B40"]);
    letter("SUBANG", 540, GY + 14, { t, k: 1, c: "coral", s: 0.92, look: [0.2 * Math.sin(t * 2), -0.9], shock: t > n0 ? 0.7 : 0.1, sq: 0.1 * hit(t, w(A, 2), 0.4), seed: 3 });
    [[150, 0], [930, 1.6]].forEach(([x, q], i) => { const b = mod(t * 1.9 + q, 1), y = lerp(560, GY + 26, E.in(clamp(b * 2))); bolt(x, y, 0.5, t, { open: 0.5, arms: 1, glow: 0.3, a: 1 }); if (b > 0.5) halo(x, GY + 26, [70, 44], ["rgba(255,230,140,.25)", "rgba(255,240,180,.4)"]); });
    // one year, a square a day
    for (let i = 0; i < 365; i++) { const c = i % 25, r = Math.floor(i / 25), x = 112 + c * 35.7, y = 1276 + r * 33, j = (i * 173) % 365, on = j < n; rect(x - 15, y - 15, 30, 30, on ? C.yel : "#2F2378", 7); if (on) poly([[x - 1, y - 11], [x + 7, y - 11], [x + 2, y - 3], [x + 8, y - 3], [x - 5, y + 12], [x - 1, y + 2], [x - 8, y + 2]], C.ink); }
    tag(n + " OF 365", 540, 1838, 84, C.yel, C.ink, { s: 1 + 0.1 * hit(t, nd, 0.4) });
  }

  // ---------- 3. not through your bed ----------
  function bedScene(t) {
    const A = "vo03", go = w(A, 4), no = w(A, 5), bd = w(A, 8), up = w(A, 9), U = t > up; rect(-40, -40, W + 80, H + 80, "#2A1C6E"); halo(540, 760, [900, 660, 440], ["#33247F", "#3D2C92", "#4836A6"]); rect(-40, 540, W + 80, 26, "#1B1050"); rect(-40, GY + 6, W + 80, 46, "#A9572A"); rect(-40, GY + 6, W + 80, 12, "#C97A45");
    const fl = 0.5 + 0.5 * Math.sin(t * 19) * Math.sin(t * 6); rect(730, 610, 250, 230, C.cream, 12); room(746, 626, 218, 198, mix("#33227E", "#C9B4FF", 0.5 * fl), () => { jag(900, 600, 830, 840, 11 + Math.floor(t * 6), C.yel, 9, 5); }); rect(850, 626, 10, 198, C.cream); bedOf(400, GY + 8, 1.75, t, "goose", { up: U }); if (!U) zzz(330, 800, t);
    // the wrong way: from the ceiling, through the mattress, to the floor
    const q = pr(t, go - 0.1, 0.35), x = pr(t, no, 0.3, E.back); g.setLineDash([26, 18]); g.lineDashOffset = -t * 90; if (q > 0 && !U) line([[560, 570], [560, lerp(570, GY - 6, q)]], C.yel, 14); g.setLineDash([]); if (x > 0 && !U) cross(560, 770, 78 * (1 + 0.2 * hit(t, bd, 0.4)), x);
    if (U) [0, 1, 2].forEach((i) => { const u = mod(t * 1.9 + i / 3, 1); line([[500, 800 - 170 * u], [560, 740 - 170 * u], [620, 800 - 170 * u]], `rgba(255,201,60,${Math.sin(u * Math.PI)})`, 26); });
    // the neighbour below, in the bath
    rect(-40, 1052, W + 80, H, "#0F7F8C"); for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) rect(-20 + c * 128, 1230 + r * 80, 120, 72, "rgba(255,255,255,.06)", 6); rect(-40, 1840, W + 80, 120, "#0A5B65"); bird("king", 560, 1668, { t, s: 2.1, look: U ? [0, -0.9] : [0.5, 0.1], legs: false, air: 1, lid: U ? 0 : 0.35, shock: U ? 0.5 : 0, w: 0.4 }); g.beginPath(); g.moveTo(180, 1610); g.lineTo(900, 1610); g.quadraticCurveTo(890, 1850, 740, 1856); g.lineTo(340, 1856); g.quadraticCurveTo(190, 1850, 180, 1610); g.closePath(); fill("#FFF"); rect(150, 1590, 780, 40, "#DDE3FA", 20); for (let i = 0; i < 13; i++) circ(200 + i * 58, 1588 - 12 * Math.abs(Math.sin(t * 1.5 + i)), 26 + rnd(i) * 20, "#F4F8FF"); for (let i = 0; i < 8; i++) { const u = mod(t * 0.3 + rnd(i), 1); circ(220 + rnd(i * 3) * 640, 1560 - 280 * u, 9 + rnd(i) * 12, `rgba(255,255,255,${0.5 * (1 - u)})`); } rect(846, 1460, 18, 140, "#C6CEF0", 6); rect(800, 1452, 64, 18, "#C6CEF0", 8);
  }

  // ---------- 4. the slide ----------
  const PATH = [[330, 560], [330, 660], [604, 660], [604, 1420]], PL = [100, 274, 760], onPath = (u) => { let s = clamp(u) * 1134, a = 0; while (a < 2 && s > PL[a]) { s -= PL[a]; a++; } const m = clamp(s / PL[a]); return [lerp(PATH[a][0], PATH[a + 1][0], m), lerp(PATH[a][1], PATH[a + 1][1], m)]; };
  function slideScene(t) {
    const A = "vo04", rf = w(A, 3), sd = w(A, 7), gr = w(A, 11), sl = w(A, 14), f = 0.5 + 0.5 * Math.sin(t * 21) * Math.sin(t * 6); sky(NIGHT[0], mix(NIGHT[1], "#B79CFF", 0.3 * f), 640); cloudy(880, 610, 0.8, "#3A2A86"); skyline(GY, "#33227E", "#281A66", "#FFE9A8", 14); rain(t, 40, GY); ground(["#4CC98C", "#2F9E6C", SOIL[2], SOIL[3]]);
    flats(330, GY + 6, 420, 356, { k: "cream", look: [t > sd ? 0.8 : 0.1, t < sd ? -0.9 : t > gr ? 0.9 : 0], blink: blink(t, 0.5), mood: 0.7 }); rect(110, 650, 480, 22, C.coral, 8);
    const k1 = pr(t, rf - 0.3, 0.35), k2 = pr(t, sd - 0.35, 0.4), k3 = pr(t, gr - 0.4, 0.45); // the metal appears as it is named
    line([PATH[0], PATH[1], [lerp(330, 604, k1), 660]], "#8A5228", 30); line([PATH[0], PATH[1], [lerp(330, 604, k1), 660]], "#E9A15A", 20); if (k2 > 0) { line([[604, 660], [604, lerp(660, GY + 20, k2)]], "#8A5228", 30); line([[604, 660], [604, lerp(660, GY + 20, k2)]], "#E9A15A", 20); } if (k3 > 0) { line([[604, GY + 20], [604, lerp(GY + 20, 1420, k3)]], "#8A5228", 30); line([[604, GY + 20], [604, lerp(GY + 20, 1420, k3)]], "#E9A15A", 20); [[-210, 330], [0, 400], [210, 330]].forEach(([a, b]) => { line([[604, 1420], [604 + a * k3, 1420], [604 + a * k3, 1420 + b * k3]], "#8A5228", 26); line([[604, 1420], [604 + a * k3, 1420], [604 + a * k3, 1420 + b * k3]], "#C98A4B", 16); }); } circ(330, 556, 15, "#E9A15A");
    // the bolt rides it: roof, side, ground, then the others follow
    const u = keys(t, [[0, 0.0], [rf - 0.3, 0.3, 0.4], [sd - 0.35, 0.56, 0.45], [gr - 0.4, 1, 0.5]], E.io), [x, y] = onPath(u), wh = clamp((u - 0.05) * 9), land = pr(t, gr + 0.05, 0.4); if (land > 0) roots(604, 1500, t, land * (0.75 + 0.15 * f), 21);
    if (t > gr + 0.2) for (let i = 0; i < 4; i++) { const q = mod((t - gr) * 0.85 + i / 4, 1), [a, b] = onPath(q); bolt(a + 6, b + 24, 0.3, t + i, { open: 0.8, arms: 1, glow: 0.2 }); }
    worm(230, 1700, 1.05, t, t > gr ? 1 : 0); bone(900, 1780, 1); gem(890, 1360, 1); bolt(x + 14 * wh, y + (u > 0.35 ? 60 : 6), lerp(0.46, 0.7, clamp((u - 0.32) * 5)), t, { look: [0.3, u > 0.3 ? 0.9 : 0.2], open: 0.8 * wh, arms: 0.4 + 0.6 * wh, r: u > 0.05 && u < 0.33 ? 0.25 : 0 });
    [["METAL ROD", 206, 590, w(A, 0)], ["METAL STRIP", 868, 800, w(A, 4)], ["THE GROUND", 300, 1350, w(A, 9)]].forEach(([s, a, b, q], i) => { const k = pr(t, q, 0.3, E.back); if (k > 0 && !(i === 0 && u > 0.98 && false)) tag(s, i ? a : 170, i ? b : 600, i === 0 ? 40 : 54, i === 2 ? C.yel : C.cream, C.ink, { s: k }); });
  }

  // ---------- 5. 30,000 against 13 ----------
  const socket = (x, y, s, t, o = {}) => at2(x, y, () => { rect(-92, -176, 184, 184, "rgba(20,10,60,.3)", 26); rect(-92, -184, 184, 184, "#FFF", 26); rect(-78, -170, 156, 156, "#EEF1FB", 18); rect(-9, -70, 18, 34, C.ink, 4); rect(-52, -44, 32, 15, C.ink, 4); rect(20, -44, 32, 15, C.ink, 4); [-1, 1].forEach((q) => eye(q * 25, -118, 18, { look: [0, 0], shock: 0, lid: 0, blink: blink(t, 0.4), ...o }, "#EEF1FB")); }, { s });
  function ampsScene(t) {
    const A = "vo05", th = w(A, 1), so = w(A, 5), tn = w(A, 6); sky("#A3230F", "#FFB24A", 740); rect(-40, GY + 14, W + 80, H, "#3A0D1E"); rect(-40, GY + 14, W + 80, 16, "#FF9C7A"); for (let i = 0; i < 12; i++) at2(330, 800, () => poly([[0, 0], [-60, -1300], [60, -1300]], "rgba(255,255,255,.06)"), { r: (i / 12) * TAU + t * 0.14 });
    const fx = hit(t, th, 0.7), pump = 0.5 + 0.5 * Math.sin(t * 8); ell(330, GY + 24, 190, 20, "rgba(40,5,20,.35)"); bolt(306, GY + 16, 1.42 * (1 + 0.08 * fx), t, { look: [t > so ? 0.9 : 0, t > so ? 0.6 : 0], arms: 0.9 + 0.3 * pump, open: 0.4 + 0.5 * fx, glow: 0.4 }); const k1 = pr(t, th, 0.3, E.back), k2 = pr(t, so - 0.15, 0.35, E.back), k3 = pr(t, tn, 0.3, E.back);
    if (k2 > 0) { ell(830, GY + 18, 90, 12, "rgba(40,5,20,.35)"); socket(830, GY + 18, 0.92 * k2, t, { look: [-0.9, -0.7], shock: 0.8 }); } if (k1 > 0) tag("30,000 A", 322, 968, 82, C.ink, C.yel, { s: k1 }); if (k3 > 0) tag("13 A", 830, 780, 74, C.cream, C.ink, { s: k3 });
    // 2,304 little sockets: the same amps as one bolt
    const k = pr(t, tn - 0.95, 1.35, E.io); for (let i = 0; i < 2304; i++) { const c = i % 64, r = Math.floor(i / 64), on = i < 2304 * k; g.fillStyle = on ? (i === 0 ? "#FF5E5B" : (c + r) % 2 ? "#FFF6E3" : "#FFE08A") : "rgba(255,255,255,.08)"; g.fillRect(56 + c * 15.2, 1262 + r * 14.6, 11.5, 11.5); }
    if (k > 0) tag("= " + (Math.round((2300 * k) / 50) * 50).toLocaleString("en-US") + " SOCKETS", 540, 1846, 74, C.yel, C.ink, { s: 1 + 0.1 * hit(t, tn + 0.4, 0.3) });
  }

  // ---------- 6. some sneak in ----------
  const router = (x, y, s, t, o = {}) => at2(x, y, () => { const d = o.dead || 0; [-1, 1].forEach((q) => at2(q * 96, -100, () => { rect(-8, -150, 16, 156, C.navyS, 8); circ(0, -152, 13, d ? "#6A6FA8" : C.mint); }, { r: q * (0.14 + 1.15 * d) })); rect(-150, -122, 300, 122, C.navyS, 26); rect(-150, -128, 300, 116, C.navy, 26); for (let i = 0; i < 4; i++) circ(-102 + i * 68, -30, 8, d ? "#4A4F88" : Math.sin(t * 9 + i * 2) > 0 ? C.mint : "#2C7A6A"); if (d > 0.4) { [-1, 1].forEach((q) => { line([[q * 36 - 15, -92], [q * 36 + 15, -62]], C.cream, 8); line([[q * 36 + 15, -92], [q * 36 - 15, -62]], C.cream, 8); }); } else at2(0, -74, () => { [-1, 1].forEach((q) => eye(q * 30, 0, 19, { look: o.look || [0, 0], shock: o.shock || 0, lid: 0, blink: blink(t, 0.3) }, C.navy)); }); }, { s, r: 0.05 * d_(o) * Math.sin(t * 50) });
  const d_ = (o) => (o.dead && o.dead < 1 ? 1 : 0);
  const WIRE = [[-60, 1300], [900, 1300], [900, 1460], [180, 1460], [180, 1620], [900, 1620], [900, 1780], [-60, 1780]];
  function sneakScene(t) {
    const A = "vo06", sn = w(A, 4), wi = w(A, 8), by = w(A, 9), ro = w(A, 10); rect(-40, -40, W + 80, H + 80, "#153A7A"); halo(540, 780, [900, 660, 440], ["#1B4790", "#2256A8", "#2B67C2"]); rect(-40, GY + 6, W + 80, 26, "#C97A45"); rect(-40, GY + 30, W + 80, H, "#0E2654");
    const dead = pr(t, ro - 0.05, 0.4), y = 860; rect(560, GY - 80, 440, 24, "#A9572A", 8); rect(590, GY - 56, 22, 66, "#7A3B12"); rect(948, GY - 56, 22, 66, "#7A3B12"); rect(-40, y - 8, 620, 16, C.ink, 8); line([[560, y], [620, GY - 104]], C.ink, 16); router(790, GY - 80, 0.92, t, { dead, look: [-0.9, t > by ? 0.4 : 0], shock: clamp((t - by) * 4) }); if (dead > 0) for (let i = 0; i < 6; i++) { const u = mod(t * 0.7 + i / 6, 1); circ(790 + 50 * Math.sin(i * 2 + u * 4), GY - 210 - 190 * u, 20 + 34 * u, `rgba(200,205,240,${0.7 * (1 - u) * dead})`); }
    for (let i = 0; i < 4; i++) { const q = t < by ? lerp(-140, 500, pr(t, Z.sneak[0] + 0.1, by - Z.sneak[0], (z) => z)) - i * 118 : lerp(500 - i * 118, 720, pr(t, by + i * 0.09, 0.4, E.in)); if (q < 690) at2(0, 0, () => bolt(q, y - 6 - 16 * Math.abs(Math.sin(t * 9 + i * 1.4)), 0.46, t + i, { mask: 1, look: [i % 2 ? 0.8 : -0.4, 0], arms: 0.1, glow: 0.12, r: 0.1 * Math.sin(t * 9 + i) })); } if (dead > 0 && dead < 1) roots(790, GY - 140, t, 0.3, 7);
    // inside the wall: the same wires, more visitors
    line(WIRE, "#091A3C", 34); line(WIRE, "#3E63B0", 14); const len = [960, 160, 720, 160, 720, 160, 960], tot = 3840; for (let i = 0; i < 11; i++) { let s = mod((t - Z.sneak[0]) * 430 + i * (tot / 11), tot), a = 0; while (a < 6 && s > len[a]) { s -= len[a]; a++; } const m = clamp(s / len[a]), x = lerp(WIRE[a][0], WIRE[a + 1][0], m), yy = lerp(WIRE[a][1], WIRE[a + 1][1], m), f = WIRE[a + 1][0] < WIRE[a][0] ? -1 : 1; if (x > -40) bolt(x, yy + 4, 0.34, t + i, { mask: 1, f, look: [0.8, 0], arms: 0.2, glow: 0.15 }); }
    [["TV", 540, 1380, wi], ["FRIDGE", 540, 1540, wi + 0.12], ["AIRCON", 540, 1700, wi + 0.24]].forEach(([n, x, yy, q], i) => { const k = pr(t, q - 0.4, 0.35, E.back); if (k > 0) letter(n, x, yy + 52, { t, k: 1, c: ["coral", "mint", "org"][i], s: 0.62 * k, seed: i, look: [Math.sin(t * 4 + i), 0], shock: 0.8 }); });
  }

  // ---------- 7. before the storm, never during ----------
  const plug = (x, y, s, r = 0, al = 1, pins = 1) => at2(x, y, () => { rect(-46, -30, 92, 78, C.navyS, 16); rect(-46, -36, 92, 74, C.navy, 16); if (pins) { rect(-7, -74, 14, 42, "#E9C46A", 3); rect(-34, -60, 12, 28, "#E9C46A", 3); rect(22, -60, 12, 28, "#E9C46A", 3); } }, { s, r, a: al });
  function plugScene(t) {
    const A = "vo07", pl = w(A, 1), st = w(A, 6), nv = w(A, 8), dr = w(A, 9), N = pr(t, nv - 0.3, 0.45, E.io), out = pr(t, pl, 0.45, E.back); sky(mix("#2F6FD0", "#1B1050", N), mix("#FFE3A0", "#7A55DE", N), 700);
    // the cloud comes in from the right
    const cx = lerp(1180, 760, pr(t, st - 0.35, 0.6, E.out)) - 120 * N, gw = hit(t, nv, 0.8); if (N < 1) at2(200, 640 + 300 * N, () => { circ(0, 0, 74, "#FFF6DC"); circ(0, 0, 60, C.yelL); }, { a: 1 - N }); rain(t, Math.round(44 * N), GY); skyline(GY, mix("#7FA5F5", "#33227E", N), mix("#6A8FE6", "#281A66", N), "#FFE9A8", 25); rect(-40, GY + 8, W + 80, 30, "#C97A45"); cloudy(cx, 660, 1.35, mix("#8E86C8", "#3A2A86", N)); at2(cx, 660, () => face({ skin: mix("#8E86C8", "#3A2A86", N), look: [-0.7, 0.6], mood: -1, open: gw, shock: 0 }), { s: 1.5 });
    // the hornbill pulls, then keeps its wings off
    const px = lerp(330, 520, out); socket(230, GY - 6, 0.9, t, { look: [0.8, 0.2] }); if (N < 0.5) { line([[px + 30, GY - 60], [px + 110, GY - 20], [px + 260, GY + 4], [1120, GY + 4]], C.ink, 13); plug(px, GY - 62, 0.9, -Math.PI / 2 - 0.1 * out); } else { line([[640, GY - 6], [760, GY + 4], [1120, GY + 4]], C.ink, 13); plug(606, GY - 12, 0.9, -Math.PI / 2); } const hx = lerp(690, 820, N); bird("hornbill", hx + 60 * out * (1 - N), GY + 8, { t, f: -1, s: 1.2, look: [0.9, N > 0.5 ? -0.7 : 0.1], shock: 0.7 * gw, w: N > 0.5 ? 1.9 : 1.1, rot: N > 0.5 ? 0 : -0.16 * (1 - out) });
    // below: yes and no
    rect(-40, GY + 38, W + 80, H, "#1A1050"); [[285, 0], [795, 1]].forEach(([x, i]) => { const q = i ? pr(t, nv - 0.1, 0.35, E.back) : pr(t, Z.plug[0] + 0.45, 0.35, E.back); rect(x - 235, 1252, 470, 620, "rgba(255,255,255,.07)", 34); if (q <= 0) at2(x, 1590 - 26 * Math.abs(Math.sin(t * 4)), () => text("?", 0, 60, 190, C.yel), { r: 0.1 * Math.sin(t * 3) }); if (q > 0) at2(x, 1562, () => { rect(-235, -310, 470, 620, i ? "#3A1550" : "#0F6F7C", 34); clip(() => box(-235, -310, 470, 620, 34), () => { if (!i) { circ(120, -190, 60, "#FFE9A8"); cloud(-90, -170, 0.5, "rgba(255,255,255,.7)"); at2(-70, 150, () => socket(0, 0, 0.95, t, { look: [0.8, 0] })); const b = 12 * Math.sin(t * 4); line([[120, 60 + b], [170, 130], [260, 150]], C.ink, 13); plug(110, 30 + b, 0.95, -0.3); } else { cloudy(20, -190, 0.9, "#24135A"); rain(t + 3, 0, 0); jag(40, -130, -40, 30, 31 + Math.floor(t * 9), C.yel, 14, 5); at2(-70, 150, () => { socket(0, 0, 0.95, t, { look: [0.8, 0], shock: 0.8 }); plug(0, -50, 0.95, 0, 1, 0); }); for (let z = 0; z < 6; z++) { const a = (z / 6) * TAU + t * 3; line([[-70 + Math.cos(a) * 108, 60 + Math.sin(a) * 108], [-70 + Math.cos(a) * (140 + 10 * Math.sin(t * 30)), 60 + Math.sin(a) * (140 + 10 * Math.sin(t * 30))]], C.yel, 10); } line([[250, 20], [130, 44]], C.navyL, 62); [-0.5, 0, 0.5].forEach((r) => at2(140, 42, () => rect(-74, -13, 78, 26, C.navy, 13), { r })); } }); text(i ? "DURING" : "BEFORE", 0, 266, 78, C.cream); }, { s: q }); if (i ? t > dr : t > w(A, 4)) (i ? cross : tick)(x + 170, 1310, 62, pr(t, i ? dr : w(A, 4), 0.3, E.back)); });
  }

  // ---------- 8. the switch box ----------
  function keyScene(t) {
    const A = "vo08", kd = w(A, 2), ask = w(A, 4), su = w(A, 8), pt = w(A, 9), bx = w(A, 12); sky("#1489B8", "#FFF0B8", 720); skyline(GY, "#5FB9D6", "#4BA7C6", "#FFF6D0", 41); rect(-40, GY + 12, W + 80, H, "#0B4A66"); rect(-40, GY + 12, W + 80, 18, "#FFFDF4"); rect(700, 590, 270, GY - 576, "#7A3B12", 10); rect(718, 608, 234, GY - 594, "#C97A45", 8); rect(748, 650, 174, 110, "#A9572A", 8); rect(748, 790, 174, 160, "#A9572A", 8); circ(740, 812, 14, C.yel); text("8-8", 835, 724, 56, C.yelL);
    const kk = pr(t, kd - 0.15, 0.4, E.back); bird("goose", 330, GY + 20, { t, s: 1.4, look: [0.7, t > ask ? 0.5 : -0.4], open: t > ask && t < w(A, 13) + 0.2 ? 0.5 * Math.abs(Math.sin(t * 9)) : 0 }); if (kk > 0) at2(520, 800, () => { circ(0, -50, 46, C.yel); circ(0, -50, 20, "#7FC9DC"); rect(-13, -8, 26, 150, C.yel, 6); rect(8, 92, 44, 20, C.yel, 4); rect(8, 58, 32, 20, C.yel, 4); circ(-14, -66, 9, C.yelL); }, { s: kk * 1.1, r: 0.3 + 0.12 * Math.sin(t * 5) }); bird("king", 160, GY + 20, { t, s: 1.15, look: [0.8, -0.2] });
    // the box, open
    const z = 1 + 0.03 * hit(t, bx, 0.5); at2(540, 1560, () => { rect(-462, -280, 924, 596, "rgba(60,30,20,.3)", 40); rect(-462, -300, 924, 596, "#C6CEF0", 40); rect(-430, -268, 860, 532, "#F4F6FF", 28); text("SWITCH BOX", 0, -190, 62, C.ink); rect(-400, -30, 800, 12, "#C6CEF0", 6); const sp = pr(t, su - 0.05, 0.4, E.back); for (let i = 0; i < 7; i++) { const x = -346 + i * 115.5, S = i === 0; if (S) { g.setLineDash([16, 12]); g.lineDashOffset = -t * 30; box(x - 50, -140, 100, 300, 14); g.strokeStyle = C.coral; g.lineWidth = 6; g.stroke(); g.setLineDash([]); if (sp < 0.5) text("?", x, 40 + 8 * Math.sin(t * 6), 120, C.coral); } else { rect(x - 46, -132, 92, 292, "#2B2F73", 12); rect(x - 46, -132, 92, 280, "#474DA3", 12); rect(x - 18, -40 + 6 * Math.sin(t * 3 + i), 36, 84, C.cream, 8); [-1, 1].forEach((q) => eye(x + q * 18, -92, 13, { look: [sp > 0.5 ? -0.9 : 0.4 * Math.sin(t * 2 + i), 0], shock: 0, lid: 0, blink: blink(t, i * 0.4) }, "#474DA3")); } }
      if (sp > 0) at2(-346, 160, () => { rect(-56, -324, 112, 324, C.coralS, 14); rect(-56, -324, 112, 312, C.coral, 14); line([[-52, -196], [-86, -120], [-60, -70]], C.coralS, 16); [-1, 1].forEach((q) => { box(q * 25 - 22, -270, 44, 32, 9); fill("#120A34"); line([[q * 25 - 12, -262], [q * 25 - 5, -250]], "rgba(255,255,255,.6)", 5); }); rect(-10, -262, 20, 7, "#120A34"); line([[-16, -212], [16, -212]], "#7A1428", 7); at2(0, -90, () => text("SPD", 0, 0, 52, "#FFF", { sh: C.coralS })); }, { s: sp }); }, { s: z });
    // a spark tries its luck and bounces off
    const h = bx - 0.02, u = clamp((t - pt) / (h - pt)), b = clamp((t - h) / 0.75); if (t > pt) { const x = b > 0 ? lerp(104, -160, b) : lerp(-120, 104, u), y = b > 0 ? 1560 - 420 * Math.sin(b * 2.4) * 0.6 : 1560; bolt(x, y, 0.5, t, { mask: b > 0 ? 0 : 1, look: [0.8, 0], shock: b > 0 ? 1 : 0, open: b, r: -b * 5, glow: 0.2 }); if (b > 0 && b < 0.4) halo(130, 1500, [110, 70], ["rgba(255,230,140,.4)", "rgba(255,250,220,.7)"]); }
  }

  // ---------- fixed on screen ----------
  function heads(t) {
    const o = (...a) => one(t, ...a);
    if (t > F - 0.33) return o(F - 0.28, 99, "LIGHTNING JUST", 104, C.cream, "HIT THIS CONDO", C.yel, { ss: 100 });
    o(0, w("vo01", 5) - 0.03, "LIGHTNING JUST", 104, C.cream, "HIT THIS CONDO", C.yel, { ss: 100, p: 0.2 * hit(t, at("vo01", 2), 0.4) }); o(w("vo01", 5), Z.days[0] + 0.12, "AND NOBODY", 108, C.cream, t < w("vo01", 7) ? null : "NOTICED", C.yel, { ss: 108 });
    o(Z.days[0] + 0.3, w("vo02", 6) - 0.03, "LIGHTNING ON", 104, C.cream, t < w("vo02", 5) - 0.2 ? null : "294 DAYS", C.yel, { ss: 112 }); o(w("vo02", 6), Z.bed[0] + 0.1, "294 DAYS", 112, C.yel, "IN ONE YEAR", C.cream, { ss: 96 });
    o(Z.bed[0] + 0.26, w("vo03", 5) - 0.03, "WHERE DOES", 108, C.cream, t < w("vo03", 3) ? null : "IT GO?", C.yel, { ss: 112 }); o(w("vo03", 5), w("vo03", 9) - 0.03, "NOT THROUGH", 104, C.cream, t < w("vo03", 7) ? null : "YOUR BED", C.yel, { ss: 112 }); o(w("vo03", 9), Z.slide[0] + 0.12, "LOOK UP", 132, C.yel);
    o(Z.slide[0] + 0.3, w("vo04", 8) - 0.03, "METAL ON TOP", 104, C.cream, t < w("vo04", 5) ? null : "METAL DOWN", C.yel, { ss: 100 }); o(w("vo04", 8), w("vo04", 12) - 0.03, "INTO", 112, C.cream, t < w("vo04", 10) ? null : "THE GROUND", C.yel, { ss: 104 }); o(w("vo04", 12), Z.amps[0] + 0.1, "IT\u2019S A SLIDE", 124, C.yel);
    o(Z.amps[0] + 0.28, w("vo05", 3) - 0.03, "THAT\u2019S", 104, C.cream, t < w("vo05", 1) ? null : "30,000 AMPS", C.yel, { ss: 108 }); o(w("vo05", 3), Z.sneak[0] + 0.1, "WALL SOCKET?", 104, C.cream, t < w("vo05", 6) ? null : "13", C.yel, { ss: 124 });
    o(Z.sneak[0] + 0.26, w("vo06", 9) - 0.03, "SOME SNEAK IN", 104, C.cream, t < w("vo06", 6) ? null : "THROUGH THE WIRES", C.yel, { ss: 82 }); o(w("vo06", 9), Z.plug[0] + 0.12, "GOODBYE,", 108, C.cream, t < w("vo06", 10) ? null : "ROUTER", C.yel, { ss: 116 });
    o(Z.plug[0] + 0.3, w("vo07", 8) - 0.03, "PULL THE PLUGS", 104, C.cream, t < w("vo07", 4) ? null : "BEFORE THE STORM", C.yel, { ss: 86 }); o(w("vo07", 8), Z.key[0] + 0.1, "NEVER", 120, C.yel, t < w("vo07", 9) ? null : "DURING IT", C.cream, { ss: 108 });
    o(Z.key[0] + 0.26, w("vo08", 5) - 0.03, "ON KEY DAY", 108, C.cream, t < w("vo08", 4) ? null : "ASK THIS", C.yel, { ss: 112 }); o(w("vo08", 5), at("vo09", 0) - 0.1, "IS THERE A", 100, C.cream, t < w("vo08", 8) ? null : "SURGE PROTECTOR?", C.yel, { ss: 88 });
  }
  const NOTES = [
    [w("vo02", 4), Z.bed[0], ["Subang weather station, 2025."]],
    [w("vo05", 1), Z.sneak[0], ["An average bolt, next to a normal 13-amp socket."]],
    [w("vo07", 8), Z.key[0], ["If you can hear thunder, leave the plugs alone."]],
    [w("vo08", 8), at("vo09", 0) - 0.1, ["It softens surges. It can\u2019t stop a direct hit."]],
  ];

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  function world(t) {
    const S = [[Z.days, hitScene, daysScene, 1, 0], [Z.bed, daysScene, bedScene, 1, 0], [Z.slide, bedScene, slideScene, 0, -1], [Z.amps, slideScene, ampsScene, 0, 1], [Z.sneak, ampsScene, sneakScene, 1, 0], [Z.plug, sneakScene, plugScene, 1, 0], [Z.key, plugScene, keyScene, 1, 0], [Z.home, keyScene, (q) => hitScene(q - F), 0, -1]];
    for (const [z, a, b, dx, dy] of S) { if (t < z[0]) return a(t); if (inside(t, z)) return push(() => a(t), () => b(t), pr(t, ...z, E.io), dx, dy); }
    return hitScene(t - F); // time below zero runs into the first frame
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
