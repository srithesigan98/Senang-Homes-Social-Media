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

  // ==================== This mosquito lives on floor 21 ====================
  // She lounges on floor 21 -> nine buildings searched -> floors 1 to 3 are a party -> up the tower to 21 -> one building where the top floor had the most -> a plant tray is enough -> a week -> look down at the viewing -> back to the lounger, loops.
  const F = Q.film, ASK = "vo09";
  const Z = { nine: [at("vo02", 0) - 0.34, 0.45], low: [at("vo03", 0) - 0.32, 0.45], top: [at("vo05", 0) - 0.32, 0.45], tray: [at("vo06", 0) - 0.32, 0.45], week: [at("vo07", 0) - 0.32, 0.45], look: [at("vo08", 0) - 0.32, 0.45], home: [at("vo09", 0) - 0.34, 0.45] };
  const w = (v, i) => at(v, i) - 0.02;
  const sky = (a, b, y = 800) => { g.fillStyle = a; g.fillRect(-40, -40, W + 80, H + 80); halo(540, y, [1200, 940, 720, 520, 340], [0.12, 0.24, 0.38, 0.54, 0.72].map((q) => mix(a, b, q))); };
  const room = (x, y, a, b, c, fn) => { rect(x, y, a, b, c, 8); clip(() => box(x, y, a, b, 8), fn); };
  const bites = (x, y, s, n, t) => { for (let i = 0; i < n; i++) { const X = x + (rnd(i + 4) - 0.5) * 70 * s, Y = y + (rnd(i * 3 + 2) - 0.5) * 56 * s; circ(X, Y, 9 * s, "#FF5E5B"); circ(X, Y, 4.5 * s, "#FFB0A5"); } };

  // ---------- the mosquito. x, y = her feet, about 210 units tall ----------
  const MB = "#3D2C8D", MD = "#2A1D66", ML = "#6A56C8";
  function moz(x, y, s, t, o = {}) {
    const b = { look: [0.5, 0], shock: 0, lid: 0, blink: blink(t, o.seed || 0), ...o }, fl = Math.sin(t * 46 + (o.seed || 0)), air = o.air || 0; if (!air && o.legs !== 0) ell(x, y + 2, 66 * s, 9 * s, "rgba(20,10,60,.25)");
    at2(x, y - air, () => {
      [[-14, -128, -2.35], [2, -132, -1.85]].forEach(([a, c, r], i) => at2(a, c, () => { g.beginPath(); g.ellipse(72, 0, 76, 25, 0, 0, TAU); g.fillStyle = "rgba(225,240,255,.78)"; g.fill(); line([[8, 0], [128, 0]], "rgba(120,130,210,.55)", 4); line([[50, -2], [96, -13]], "rgba(120,130,210,.45)", 3); }, { r: r + (o.fly ? 0.32 * fl : 0.05 * Math.sin(t * 3 + i)) }));
      if (o.legs !== 0) [[-34, -56, -78, 0], [-10, -64, -30, 0], [16, -62, 40, 0]].forEach(([a, k, c, d], i) => { const q = o.dance ? 9 * Math.sin(t * 11 + i * 2) : 0, P = [[a * 0.4, -92], [c * 1.15 + q, k - 12], [c + q * 0.5, d]]; line(P, MD, 8); [0.35, 0.72].forEach((u) => { const X = lerp(P[1][0], P[2][0], u), Y = lerp(P[1][1], P[2][1], u), X2 = lerp(P[1][0], P[2][0], u + 0.13), Y2 = lerp(P[1][1], P[2][1], u + 0.13); line([[X, Y], [X2, Y2]], "#FFF", 8); }); });
      at2(-22, -96, () => { g.beginPath(); g.moveTo(12, -22); g.quadraticCurveTo(-52, -34, -98, 26); g.quadraticCurveTo(-54, 40, 10, 24); g.closePath(); fill(MB); clip(() => { g.beginPath(); g.moveTo(12, -22); g.quadraticCurveTo(-52, -34, -98, 26); g.quadraticCurveTo(-54, 40, 10, 24); g.closePath(); }, () => { [-20, -44, -68].forEach((X) => rect(X, -40, 10, 90, "#FFF")); if (o.full) ell(-36, 14, 50, 24, "rgba(255,70,90,.75)"); }); }, { r: -0.42 + 0.03 * Math.sin(t * 3) });
      ell(0, -104, 33, 30, MB); line([[-12, -124], [-12, -90]], "#FFF", 5); line([[4, -126], [4, -90]], "#FFF", 5);
      const A = o.arms || 0; [[-1, 0], [1, 1]].forEach(([q, i]) => { const e = A * (0.7 + 0.3 * Math.sin(t * 8 + i * 2)); line([[q * 20, -104], [q * 58, -96 - 34 * e], [q * 74, -92 - 82 * e]], MD, 8); circ(q * 74, -92 - 82 * e, 7, "#FFF"); });
      at2(6, -158, () => {
        [-1, 1].forEach((q) => { line([[q * 12, -34], [q * 26, -62], [q * 46, -76]], MD, 6); [0.4, 0.7].forEach((u) => line([[lerp(q * 26, q * 46, u), lerp(-62, -76, u)], [lerp(q * 26, q * 46, u) + q * 2, lerp(-62, -76, u) - 13]], MD, 4)); });
        at2(20, 16, () => { line([[0, 0], [84, 0]], MD, 11); line([[4, -2], [78, -2]], ML, 4); poly([[80, -6], [104, 0], [80, 6]], MD); }, { r: o.nose == null ? 0.42 : o.nose });
        circ(0, 0, 42, MB); clip(() => { g.beginPath(); g.arc(0, 0, 42, 0, TAU); }, () => ell(-14, -24, 34, 18, ML, -0.4)); [-1, 1].forEach((q) => ell(q * 27, 16, 9, 6, "rgba(255,110,140,.6)"));
        [-1, 1].forEach((q) => eye(q * 17 + 2, -8, 17, b, ML)); const op = o.open || 0; if (op > 0.05) ell(0, 22, 9, 9 * op + 2, C.ink); else { g.beginPath(); g.moveTo(-10, 18); g.quadraticCurveTo(0, 27, 10, 18); g.strokeStyle = C.ink; g.lineWidth = 5; g.lineCap = "round"; g.stroke(); }
        if (o.shades) at2(2, -8 - 50 * (1 - o.shades), () => { [-1, 1].forEach((q) => { box(q * 19 - 18, -14, 36, 29, 10); fill("#120A34"); line([[q * 19 - 9, -7], [q * 19 - 3, 3]], "rgba(255,255,255,.6)", 4); }); rect(-6, -10, 12, 6, "#120A34"); }, { a: clamp(o.shades * 3) });
        if (o.lash) [-1, 1].forEach((q) => [0, 1, 2].forEach((i) => line([[2 + q * (24 + i * 5), -24 + i * 6], [2 + q * (32 + i * 7), -34 + i * 7]], C.ink, 4)));
      }, { r: 0.05 * Math.sin(t * 2.4 + (o.seed || 0)) + (o.tilt || 0) });
    }, { sx: s * (o.f || 1) * (1 + (o.sq || 0) * 0.5), sy: s * (1 - (o.sq || 0)), r: o.r || 0 });
  }
  // a wriggler: the young one, hanging from the water surface
  const wrig = (x, y, s, t, sd = 0) => at2(x, y, () => { const P = []; for (let i = 0; i <= 9; i++) P.push([Math.sin(t * 7 + i * 0.6 + sd) * (4 + i * 1.6), i * 13 - 110]); line(P, "#5B4320", 21); line(P, "#9C7A3C", 14); circ(P[9][0], 14, 26, "#9C7A3C"); [-1, 1].forEach((q) => eye(P[9][0] + q * 11, 12, 9.5, { look: [Math.sin(t + sd), -0.3], shock: 0, lid: 0, blink: blink(t, sd) }, "#9C7A3C")); }, { s, r: 0.12 * Math.sin(t * 2 + sd) });
  const plant = (x, y, s, t) => at2(x, y, () => { [[-1.05, 150], [-0.55, 205], [0, 230], [0.55, 205], [1.05, 150]].forEach(([r, l], i) => at2(0, -118, () => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-46, -l * 0.5, 0, -l); g.quadraticCurveTo(46, -l * 0.5, 0, 0); fill(i % 2 ? "#2FA36F" : "#1F7F58"); line([[0, -10], [0, -l + 24]], "rgba(255,255,255,.28)", 5); }, { r: r + 0.03 * Math.sin(t * 1.8 + i) })); poly([[-86, -130], [86, -130], [66, 0], [-66, 0]], "#E8743B"); poly([[24, -130], [86, -130], [66, 0], [18, 0]], "#C4551F"); rect(-98, -152, 196, 34, "#FF8F55", 9); }, { s });

  // ---------- 1. floor 21 ----------
  function penthouse(t) { // below zero it is the end of the film
    sky("#B82F6A", "#FFC27A", 1000); glow(850, 640, 300, "#FFF3C8", 0.6); circ(850, 640, 86, "#FFF1C9"); [[120, 610, 0.85, 9], [1000, 880, 0.9, -8], [960, 1330, 1.15, 7], [1010, 1700, 0.95, -6]].forEach(([x, y, s, v]) => cloud(x + v * t, y, s, "rgba(255,250,240,.85)"));
    // the tower: floors 21, 20, 19, 18 seen from outside
    const X0 = 70, WW = 800; rect(X0, 548, WW, H, "#7A56D8"); rect(X0 + WW - 60, 548, 60, H, "#5E3CB8"); rect(X0 - 26, 520, WW + 52, 36, C.cream, 10); rect(X0 - 26, 546, WW + 52, 12, "#D9BFA0", 4);
    [0, 1, 2].forEach((i) => { const y = GY + 178 + i * 296, n = 20 - i; rect(X0 + 30, y, WW - 120, 196, "#2C1C74", 12); room(X0 + 40, y + 8, WW - 140, 180, ["#FFD98A", "#8FD8FF", "#FFC2B0"][i], () => { rect(X0 + 40, y + 160, WW, 40, "rgba(60,20,90,.18)"); if (i === 0) { bird("hornbill", 330, y + 186, { t, s: 0.92, look: [0.5, -0.9], legs: false, air: 1, w: 0.6 + 1.1 * Math.abs(Math.sin(t * 9)), shock: 0.3 }); bites(352, y + 84, 0.9, 4); line([[560, y + 188], [560, y + 74]], "#A9572A", 9); poly([[516, y + 88], [604, y + 88], [586, y + 30], [534, y + 30]], C.coral); } if (i === 1) { bird("king", 520, y + 188, { t, s: 0.98, f: -1, look: [0.2, -0.8], legs: false, air: 1 }); tree(260, y + 190, 1.7); } if (i === 2) { rect(210, y + 118, 300, 70, "#8A4DE8", 20); rect(190, y + 90, 60, 98, "#A46BF5", 18); rect(470, y + 90, 60, 98, "#A46BF5", 18); } }); tag(String(n), X0 + WW - 92, y + 40, 50, C.cream, C.ink); });
    // floor 21: glass door, balcony slab, her
    rect(X0 + 36, 588, WW - 132, GY - 588, "#2C1C74", 12); room(X0 + 48, 600, WW - 156, GY - 600, "#FFD98A", () => { rect(X0 + 48, 600, WW, 60, "#FFE9B8"); rect(116, 800, 30, 210, "#7A3B12"); rect(116, 900, 330, 110, "#A9572A", 10); rect(140, 864, 100, 48, "#FFF", 16); bird("goose", 236, 918, { t, s: 0.92, legs: false, air: 1, w: 0.2, look: [0.9, 0.3], shock: 0.55, rot: -0.06 }); bites(270, 758, 0.8, 5); rect(134, 896, 320, 60, C.coral, 20); });
    line([[470, 600], [470, GY]], "#2C1C74", 10); g.save(); g.globalAlpha = 0.22; poly([[300, 600], [380, 600], [250, GY], [170, GY]], "#FFF"); g.restore();
    rect(20, GY, 920, 34, C.cream, 8); rect(20, GY + 30, 920, 12, "#C9A98C", 4); tag("21", 812, 660, 92, C.yel, C.ink);
    // the lounger and the drink
    const bob = Math.sin(t * 2.2) * 4; line([[446, GY - 4], [476, GY - 64]], "#C98A4B", 13); line([[806, GY - 4], [786, GY - 58]], "#C98A4B", 13); line([[396, GY - 190], [492, GY - 66], [838, GY - 58]], "#FFF", 30); line([[396, GY - 190], [492, GY - 66], [838, GY - 58]], C.mint, 18);
    moz(570, GY - 30 + bob * 0.3, 1.62, t, { legs: 0, shades: 1, look: [0.6, 0.1], arms: 0.18, r: -0.16, full: 1, nose: 0.3, fly: Math.sin(t * 1.3) > 0.55 }); line([[600, GY - 86], [706, GY - 124], [806, GY - 72]], MD, 13); line([[590, GY - 74], [676, GY - 92], [768, GY - 66]], MD, 13); [[738, GY - 108], [716, GY - 80]].forEach(([a, b]) => line([[a - 9, b - 3], [a + 9, b + 5]], "#FFF", 13));
    at2(792, GY - 128 + bob * 0.4, () => { poly([[-34, -74], [34, -74], [26, 0], [-26, 0]], "rgba(255,255,255,.6)"); poly([[-31, -52], [31, -52], [26, 0], [-26, 0]], "#FF4F63"); line([[10, -20], [34, -112]], "#FFF", 7); circ(-30, -76, 15, C.yel); circ(-30, -76, 9, C.yelL); });
  }

  // ---------- 2. nine buildings ----------
  function nineScene(t) {
    const A = "vo02", nn = w(A, 7); sky("#1D7FC4", "#B8F1E4", 760); [[190, 590, 0.7, 7], [900, 610, 0.75, -6]].forEach(([x, y, s, v]) => cloud(x + v * t, y, s, "rgba(255,255,255,.85)")); rect(-40, GY + 6, W + 80, H, "#2FA36F"); rect(-40, GY + 6, W + 80, 18, "#5CD39A"); rect(-40, 1500, W + 80, 14, "#26915F"); rect(-40, 1836, W + 80, 100, "#1F7F58");
    const lx = keys(t, [[0, 200], [Z.nine[0] + 0.5, 300, 0.7], [w(A, 2), 560, 0.7], [w(A, 5), 840, 0.8]], E.io), up = (i) => pr(t, nn - 0.1 + i * 0.07, 0.3, E.back);
    [[220, 1], [540, 0], [860, 1]].forEach(([x, m], i) => flats(x, GY + 10, 236, 330 + (m ? 0 : 40), { k: i % 2 ? "cream" : "mint", look: [clamp((lx - x) / 200, -1, 1), 0.2], shock: Math.abs(lx - x) < 120 ? 0.6 : 0, blink: blink(t, i), sq: 0.08 * hit(t, nn + i * 0.07, 0.4) }));
    [1500, 1836].forEach((y, r) => [200, 540, 880].forEach((x, i) => flats(x, y + 4, 226, 226, { k: (i + r) % 2 ? "mint" : "cream", look: [0, -0.8], shock: t > nn ? 0.3 : 0, blink: blink(t, i + r * 1.7), sq: 0.1 * hit(t, nn + (i + 3 + r * 3) * 0.07, 0.4) })));
    [[220, 640], [540, 600], [860, 640], [200, 1278], [540, 1278], [880, 1278], [200, 1614], [540, 1614], [880, 1614]].forEach(([x, y], i) => { const k = up(i); if (k > 0) tag(String(i + 1), x + 84, y + (i < 3 ? 60 : 16), 50, C.yel, C.ink, { s: k }); });
    // the scientist and the one being looked for
    bird("hornbill", lx - 116, GY + 14, { t, s: 1.25, look: [0.9, -0.2], w: 0.9, rot: 0.04 * Math.sin(t * 9) }); hat(lx - 116, GY + 14, 1.25, 1, t); glass(lx + 66, GY - 150 + 8 * Math.sin(t * 3), 78, () => { circ(0, 0, 90, "#DDF3FF"); moz(-6, 62, 0.62, t, { seed: 2, shock: 0.8, look: [Math.sin(t * 5), 0], arms: 0.8 }); }, { rot: 2.3 });
  }

  // ---------- 3 and 4. up the tower ----------
  const FH = 212, COL = ["#FFD98A", "#8FD8FF", "#FFC2B0", "#B7F0D4", "#D9C6FF"];
  const CROWD = { 1: 6, 2: 7, 3: 6, 4: 3, 5: 2, 6: 2, 8: 1, 9: 1, 12: 1, 15: 1 };
  function towerScene(t) {
    const A = "vo03", B = "vo04", up = w(B, 0), z0 = w(B, 6), th = w(B, 9), base = keys(t, [[0, 1866], [up - 0.12, 1866 + 5 * FH, 0.9], [w(B, 3), 1010 + 20 * FH, 1.5]], E.io), sc = pr(t, w(B, 3), 1.5, E.io), k21 = pr(t, z0, 0.4, E.back), pt = pr(t, w(A, 3) - 0.1, 0.35, E.back);
    const s0 = mix("#1E63B8", "#4A2AA8", sc), s1 = mix("#A8E6FF", "#FF9A9E", sc); sky(s0, s1, 840); for (let i = 0; i < 7; i++) { const y = mod(300 + i * 340 + (base - 1866) * 0.55, 2300) - 200; if (y > 560) cloud(i % 2 ? 40 : 1040, y, 0.9, "rgba(255,255,255,.7)"); }
    if (base < 2400) { rect(-40, base, W + 80, H, "#2FA36F"); rect(-40, base, W + 80, 16, "#5CD39A"); }
    const X0 = 130, WW = 820; for (let n = 1; n <= 24; n++) {
      const y = base - (n - 1) * FH; if (y < 380 || y - FH > H + 40) continue; rect(X0, y - FH, WW, FH, "#6E4ED0"); rect(X0 + WW - 34, y - FH, 34, FH, "#5535B0"); rect(X0 - 14, y - 16, WW + 28, 20, C.cream, 5);
      room(X0 + 150, y - FH + 14, WW - 200, FH - 32, COL[n % 5], () => { const c = CROWD[n] || 0, yb = y - 20, party = n <= 3 ? pt : 1; if (n <= 3) { for (let i = 0; i < 7; i++) at2(590, y - FH + 14, () => poly([[0, 0], [-34, 260], [34, 260]], "rgba(255,255,255,.22)"), { r: (i - 3) * 0.42 + 0.2 * Math.sin(t * 3 + n) }); }
        if (n === 4) bird("king", 820, yb, { t, s: 0.8, f: -1, look: [0.6, 0.7], legs: false, air: 1 }); if (n === 5) bird("goose", 400, yb, { t, s: 0.66, look: [0.4, 0.9], legs: false, air: 1 }); if (n === 7) bird("hornbill", 420, yb, { t, s: 0.8, look: [0.5, 0], legs: false, air: 1 }); if (n === 10 || n === 17) bird("goose", 720, yb, { t, s: 0.66, f: -1, legs: false, air: 1 }); if (n === 13 || n === 19) { bird("king", 440, yb, { t, s: 0.86, look: [0.5, -0.7], legs: false, air: 1 }); tree(780, yb, 1.6); } if (n === 20) { bird("hornbill", 470, yb, { t, s: 0.88, look: [0.5, -0.9], legs: false, air: 1, shock: t > z0 ? 0.6 : 0 }); rect(690, yb - 60, 180, 60, "#8A4DE8", 16); } if (n === 18) { rect(360, yb - 58, 220, 58, "#FF8A2B", 16); tree(800, yb, 1.5); } if (n === 11 || n === 14 || n === 16) { rect(420, yb - 58, 240, 58, C.mintS, 16); }
        for (let i = 0; i < c; i++) { const u = c === 1 ? 0.5 : i / (c - 1), jump = n <= 3 ? Math.abs(Math.sin(t * 6.4 + i * 1.3 + n)) * 26 : 0; moz(lerp(350, 850, u) - 10, yb - jump, 0.62 * (n <= 3 ? party : 1), t, { seed: i + n * 3, f: i % 2 ? -1 : 1, dance: 1, arms: n <= 3 ? 1 : 0.2, air: n <= 3 ? 1 : 0, fly: n <= 3, look: [Math.sin(t * 3 + i), -0.2] }); }
        if (n === 21) { rect(290, y - FH + 14, 620, FH, mix(COL[1], "#FFF3B0", clamp(k21))); at2(600, yb + 6, () => { for (let i = 0; i < 12; i++) at2(0, -80, () => poly([[0, 0], [-36, -420], [36, -420]], "rgba(255,190,60,.35)"), { r: (i / 12) * TAU + t * 0.5 }); }, { a: clamp(k21) }); }
      }); tag(String(n), X0 + 76, y - FH / 2 + 4, n === 21 ? 78 : 62, n <= 3 && t > w(A, 3) ? C.yel : n === 21 ? C.yel : C.cream, C.ink, { s: n <= 3 ? 1 + 0.12 * hit(t, w(A, 3) + n * 0.09, 0.4) : n === 21 ? 1 + 0.2 * hit(t, z0, 0.5) : 1 });
    }
    if (k21 > 0) { const y = base - 20 * FH; at2(600, y - 170, () => { for (let i = 0; i < 14; i++) at2(0, 0, () => poly([[0, 0], [-30, -270], [30, -270]], "rgba(255,201,60,.55)"), { r: (i / 14) * TAU + t * 0.5 }); circ(0, 0, 200, "#FFE08A"); circ(0, 0, 168, "#FFF3C8"); }, { s: k21 }); moz(600, y - 18, 1.5 * k21, t, { seed: 5, lash: 1, arms: t > th ? 1 : 0.3, look: [0, 0.1], open: t > th ? 0.7 : 0, fly: 1, sq: 0.1 * hit(t, th, 0.4) }); }
    const q = g.createLinearGradient(0, 520, 0, 700); q.addColorStop(0, s0); q.addColorStop(1, s0 + "00"); g.fillStyle = q; g.fillRect(-40, -40, W + 80, 742); g.fillStyle = s0; g.fillRect(-40, -40, W + 80, 562);
  }

  // ---------- 5. the building where the top floor had the most ----------
  function topScene(t) {
    const A = "vo05", tp = w(A, 5), mo = w(A, 8), k = pr(t, tp - 0.1, 0.4, E.back); sky("#2A1470", "#B04BD8", 760); stars(40, 60, 900, t, 5); cloud(40, 900, 0.9, "rgba(200,170,255,.4)"); cloud(1040, 1300, 0.9, "rgba(200,170,255,.4)");
    const X0 = 110, WW = 860; rect(X0, 580, WW, H, "#6E4ED0"); rect(X0 + WW - 34, 580, 34, H, "#5535B0"); rect(X0 - 24, 556, WW + 48, 34, C.cream, 9);
    room(X0 + 24, 600, WW - 74, GY - 612, mix("#3A2392", "#FF4F8B", 0.5 + 0.5 * Math.sin(t * 6.3)), () => { const cs = ["#FFC93C", "#4CE0B3", "#7FD8FF", "#FF8A7D"]; for (let i = 0; i < 9; i++) at2(530, 660, () => poly([[0, 0], [-44, 620], [44, 620]], cs[i % 4] + "66"), { r: (i - 4) * 0.36 + 0.25 * Math.sin(t * 2.1) }); rect(134, GY - 50, 800, 60, "#24135A"); for (let i = 0; i < 10; i++) rect(134 + i * 80, GY - 50, 76, 40, cs[(i + Math.floor(t * 4)) % 4], 4);
      for (let r = 0; r < 2; r++) for (let i = 0; i < (r ? 6 : 7); i++) { const jp = Math.abs(Math.sin(t * 6.4 + i * 1.1 + r)) * 46, e = r ? 1 : pr(t, tp + i * 0.04, 0.3, E.back); moz((r ? 215 : 160) + i * 122, GY - (r ? 34 : 128) - jp, (r ? 0.86 : 0.66) * e, t, { seed: i * 2 + r, f: (i + r) % 2 ? -1 : 1, dance: 1, air: 1, arms: 1, fly: 1, open: 0.6 * Math.abs(Math.sin(t * 6 + i)), look: [Math.sin(t * 2 + i), 0], shades: (i + r) % 3 === 1 ? 1 : 0 }); } });
    line([[530, 590], [530, 628]], C.cream, 6); circ(530, 656, 36, "#DDE3FA"); for (let i = 0; i < 9; i++) circ(530 + ((i % 3) - 1) * 21, 656 + (Math.floor(i / 3) - 1) * 21, 7, ["#FFC93C", "#FFF", "#7FD8FF"][(i + Math.floor(t * 6)) % 3]);
    tag("TOP FLOOR", 540, GY + 32, 60, C.yel, C.ink, { s: 1 + 0.12 * hit(t, tp, 0.4) });
    [0, 1, 2].forEach((i) => { const y = 1270 + i * 218; rect(X0 - 12, y - 22, WW + 24, 20, C.cream, 5); room(X0 + 24, y, WW - 74, 190, ["#8FA8F0", "#7C93E4", "#6C80D8"][i], () => { const yb = y + 188; if (i === 0) { bird("goose", 330, yb, { t, s: 0.8, look: [0.3, -0.95], legs: false, air: 1, open: 0.5 * Math.abs(Math.sin(t * 5)) }); rect(610, yb - 62, 230, 62, C.coral, 18); } if (i === 1) { bird("hornbill", 700, yb, { t, s: 0.92, f: -1, look: [0.3, -0.9], legs: false, air: 1 }); tree(300, yb, 1.7); } if (i === 2) { bird("king", 420, yb, { t, s: 0.95, look: [0.4, -0.9], legs: false, air: 1 }); rect(620, yb - 70, 200, 70, "#A9572A", 8); rect(640, yb - 150, 160, 84, C.ink, 8); rect(648, yb - 142, 144, 68, "#7FD8FF", 5); } }); });
    confetti(t, mo, 540, 760, 26, { vx: 460, vy: 760 }); confetti(t, tp, 540, 760, 18, { seed: 9 });
  }

  // ---------- 6. a plant tray will do ----------
  function trayScene(t) {
    const A = "vo06", sw = w(A, 4), pl = w(A, 6), go = pr(t, pl - 0.3, 0.45, E.io); sky(mix("#2E6B4E", "#0F6C8C", go), mix("#C9E48A", "#FFF0B8", go), 760);
    if (go < 1) { g.save(); g.translate(-W * go, 0); // the swamp
      for (let i = 0; i < 6; i++) tree(90 + i * 180, 830, 2 + rnd(i) * 1.1, "#3E7F4F", "#2B5E3C"); rect(-40, 820, W + 80, H, "#3C7A5A"); for (let i = 0; i < 9; i++) wave(-40, W + 40, 880 + i * 118, 9, 230, t * 1.6 + i, i % 2 ? "#4C9270" : "#336B4E", 14); [[190, 940], [880, 980], [300, 1420], [780, 1560], [180, 1760]].forEach(([x, y], i) => { ell(x, y, 96, 30, "#5CB36E"); ell(x - 6, y - 5, 84, 24, "#7BD08A"); poly([[x, y], [x + 96, y - 22], [x + 96, y + 14]], "#3C7A5A"); if (i === 1 || i === 2) circ(x - 20, y - 22, 17, "#FF9AC8"); }); [120, 170, 940, 1000].forEach((x, i) => { line([[x, 1010], [x + 6 * Math.sin(t * 2 + i), 790]], "#4F8F3E", 10); rect(x - 13 + 6 * Math.sin(t * 2 + i), 730, 26, 74, "#7A3B12", 13); });
      moz(540, 990, 1.5, t, { seed: 1, air: 30 + 14 * Math.sin(t * 3), fly: 1, legs: 1, look: [t < sw ? 0.2 : -0.2, 0.3], lash: 1, tilt: 0.1 * Math.sin(t * 6) * (t > w(A, 1) ? 1 : 0) }); cross(540, 1500, 150, pr(t, w(A, 1), 0.3, E.back)); g.restore(); }
    if (go > 0) { g.save(); g.translate(W * (1 - go), 0); g.beginPath(); g.rect(0, 0, W + 60, H); g.clip(); // the tray, cut open
      sky("#0F6C8C", "#FFE9A8", 780); [0, 1, 2, 3, 4, 5, 6].forEach((i) => rect(40 + i * 166, 640, 14, 380, "#0B4F66", 6)); rect(-40, 620, W + 80, 26, "#0B4F66", 8); plant(600, 1040, 1.36, t);
      rect(-40, 1770, W + 80, 200, "#C98A4B"); rect(-40, 1770, W + 80, 18, "#E9B071"); rect(60, 1020, 960, 760, "#B4481C", 46); rect(96, 1006, 888, 734, "#4FB8E8", 30); clip(() => box(96, 1040, 888, 700, 30), () => { rect(96, 1040, 888, 700, "#3AA6DC"); halo(540, 1700, [620, 440, 260], ["#3298CE", "#2B8AC0", "#247CB2"]); for (let i = 0; i < 9; i++) { const u = mod(t * 0.35 + rnd(i), 1); circ(150 + rnd(i * 3) * 780, 1730 - 660 * u, 6 + rnd(i) * 9, `rgba(255,255,255,${0.5 * (1 - u)})`); } [[210, 1330, 1.25], [390, 1500, 1.5], [600, 1370, 1.3], [780, 1560, 1.6], [890, 1340, 1.15], [230, 1660, 1.2], [580, 1680, 1.25]].forEach(([x, y, s], i) => wrig(x + 14 * Math.sin(t * 1.3 + i), y + 18 * Math.sin(t * 1.7 + i * 2), s, t, i * 1.4)); }); wave(100, 980, 1040, 7, 180, t * 3, "#C8F1FF", 12); rect(60, 1006, 40, 60, "#E8743B", 14); rect(980, 1006, 40, 60, "#E8743B", 14);
      moz(238, 1030, 1.24, t, { seed: 1, lash: 1, arms: 0.7, look: [0.5, 0.8], fly: Math.sin(t * 2) > 0, open: 0.4 }); g.restore(); }
  }

  // ---------- 7. a week ----------
  function weekScene(t) {
    const A = "vo07", ab = w(A, 3), tp = w(A, 7), ev = w(A, 11), T = pr(t, tp - 0.15, 0.4, E.back), n = clamp((t - (Z.week[0] + 0.35)) / (w(A, 5) + 0.1 - Z.week[0] - 0.35)) * 7; sky("#3A56D8", "#A8D8FF", 740); [[170, 600, 0.7, 6], [930, 620, 0.7, -6]].forEach(([x, y, s, v]) => cloud(x + v * t, y, s, "rgba(255,255,255,.8)")); rect(-40, GY + 8, W + 80, 34, "#C98A4B"); rect(-40, GY + 38, W + 80, H, "#241A6E");
    // the hornbill and the tray
    const rx = 620, ry = GY - 140; bird("hornbill", 330, GY + 10, { t, s: 1.5, look: [0.9, 0.2], w: 1.0 - 0.6 * T, open: 0.5 * hit(t, tp, 0.6) }); at2(rx, ry, () => { rect(-170, -20, 340, 62, "#B4481C", 22); rect(-176, -30, 352, 26, "#E8743B", 12); if (T < 0.5) { rect(-156, -26, 312, 14, "#7FD8FF", 7); [-70, 10, 90].forEach((x, i) => circ(x, -26 + 4 * Math.sin(t * 5 + i), 10, "#9C7A3C")); } }, { r: 0.95 * T }); line([[400, GY - 150], [470, ry + 6]], C.navyL, 24);
    if (T > 0.3) { const u = clamp((t - tp - 0.05) / 0.5); for (let i = 0; i < 26; i++) { const q = mod(t * 1.7 + rnd(i), 1), k = 1 - pr(t, w(A, 10) + 0.3, 0.5); if (q > u * 1.6) continue; circ(rx + 90 + 60 * q + (rnd(i * 3) - 0.5) * 70, ry + 130 + q * 170, (12 + rnd(i) * 14) * k, i % 3 ? "#7FD8FF" : "#C8F1FF"); } }
    // seven days, egg to wings
    const wash = pr(t, w(A, 10) - 0.35, 0.7, E.io); for (let i = 0; i < 7; i++) { const x = 60 + (i % 4) * 246 + (i > 3 ? 123 : 0), y = 1272 + (i > 3 ? 300 : 0), on = pr(t, Z.week[0] + 0.35 + i * ((w(A, 5) - Z.week[0] - 0.25) / 7), 0.25, E.back), gone = clamp(wash * 1.6 - i * 0.09); rect(x, y, 222, 270, "#372A92", 26); rect(x, y, 222, 62, i === 6 ? C.coral : "#4E3FBE", 26); rect(x, y + 34, 222, 28, i === 6 ? C.coral : "#4E3FBE"); text("DAY " + (i + 1), x + 111, y + 46, 40, C.cream); const cx = x + 111, cy = y + 172; if (gone < 1 && on > 0) at2(cx, cy, () => { circ(0, 0, 88, i === 6 ? "#FFE08A" : "#4FB8E8"); if (i < 2) { [[-34, 10], [0, -14], [34, 12], [-8, 34]].forEach(([a, b]) => ell(a, b, 17, 10, "#120A34", 0.5)); [[-34, 10], [0, -14], [34, 12], [-8, 34]].forEach(([a, b]) => ell(a - 4, b - 4, 6, 3, "#8C86C8", 0.5)); } else if (i < 5) wrig(0, 46, 0.72 + 0.12 * (i - 2), t, i); else if (i === 5) { circ(0, 0, 44, "#9C7A3C"); circ(-2, -4, 36, "#C09A56"); [-1, 1].forEach((q) => eye(q * 15, -8, 11, { look: [0, 0], shock: 0, lid: 0, blink: blink(t, 1) }, "#C09A56")); line([[26, 32], [50, 62], [26, 72]], "#9C7A3C", 17); } else moz(2, 84, 0.8, t, { seed: 6, arms: 1, fly: 1, air: 6 + 6 * Math.sin(t * 6), open: 0.6 }); }, { s: on * (1 - gone) }); if (gone > 0.4) tick(cx, cy, 58, E.back(clamp((gone - 0.4) / 0.5))); }
    if (wash > 0 && wash < 1) { const X = lerp(-300, W + 300, wash); g.save(); g.globalAlpha = 0.85; g.beginPath(); g.moveTo(X - 300, 1250); for (let y = 1250; y <= 1900; y += 20) g.lineTo(X + 40 * Math.sin(y / 60 + t * 9), y); g.lineTo(X - 300, 1900); fill("#4FB8E8"); g.restore(); }
  }

  // ---------- 8. look down ----------
  function lookScene(t) {
    const A = "vo08", ld = w(A, 5), wa = w(A, 9), D = pr(t, ld, 0.35, E.io); sky("#2456B8", "#FFD7A0", 780); skyline(860, "#5C7FD8", "#4A6BC4", "#FFE9A8", 41); rect(-40, 850, W + 80, 170, "#3F62C0"); [0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => rect(20 + i * 146, 770, 12, 240, "#E8ECFF", 5)); rect(-40, 748, W + 80, 26, "#FFF", 10);
    rect(-40, 1000, W + 80, H, "#E7D3B8"); for (let r = 0; r < 6; r++) for (let c = 0; c < 5; c++) { const q = r / 6, x = 540 + (c - 2) * (230 + r * 26), yy = 1010 + r * 156; poly([[x - 106 - r * 11, yy], [x + 106 + r * 11, yy], [x + 114 + r * 13, yy + 146], [x - 114 - r * 13, yy + 146]], (r + c) % 2 ? "#F4E4CC" : "#EBD7BC"); }
    // the puddle round the drain
    const k = pr(t, wa - 0.35, 0.45, E.back), b = 1 + 0.02 * Math.sin(t * 3); ell(540, 1550, 440 * b, 236, "#8FB8D8"); ell(540, 1544, 420 * b, 220, "#4FB8E8"); ell(540, 1552, 330, 160, "#3AA6DC"); circ(760, 1640, 52, "#6B7486"); circ(760, 1640, 44, "#4A5266"); for (let i = 0; i < 4; i++) rect(728, 1612 + i * 16, 64, 7, "#1B1147", 3); [0, 1].forEach((i) => { const u = mod(t * 0.6 + i * 0.5, 1); g.beginPath(); g.ellipse(420, 1560, 60 + 190 * u, 24 + 80 * u, 0, 0, TAU); g.strokeStyle = `rgba(255,255,255,${0.6 * (1 - u)})`; g.lineWidth = 7; g.stroke(); });
    [[330, 1620, 1.0], [600, 1480, 0.85], [470, 1700, 0.9]].forEach(([x, y, s], i) => wrig(x, y, s, t, i * 2)); if (k > 0) { moz(430, 1660, 1.5 * k, t, { seed: 3, lash: 1, arms: 0.9, look: [0.2, -0.8], open: 0.7, fly: 1 }); }
    plant(930, 1096, 0.92, t); bird("goose", 300, 1100, { t, s: 1.42, look: [lerp(0.9, 0.3, D), lerp(-0.5, 1, D)], shock: 0.7 * pr(t, wa, 0.2), w: 1.8, open: 0.6 * hit(t, wa, 0.7) }); bird("hornbill", 640, 1096, { t, s: 1.42, f: -1, look: [lerp(-0.7, 0.4, D), lerp(-0.5, 1, D)], shock: 0.7 * pr(t, wa, 0.2), w: 1.9 });
    if (D > 0 && t < wa) [0, 1].forEach((i) => { const u = mod(t * 1.9 + i / 2, 1); line([[480, 1230 + 90 * u], [540, 1290 + 90 * u], [600, 1230 + 90 * u]], `rgba(255,94,91,${Math.sin(u * Math.PI)})`, 26); });
  }

  // ---------- fixed on screen ----------
  function heads(t) {
    const o = (...a) => one(t, ...a);
    if (t > F - 0.33) return o(F - 0.28, 99, "THIS MOSQUITO", 108, C.cream, "LIVES ON FLOOR 21", C.yel, { ss: 88 });
    o(0, Z.nine[0] + 0.12, "THIS MOSQUITO", 108, C.cream, "LIVES ON FLOOR 21", C.yel, { ss: 88, p: 0.25 * hit(t, at("vo01", 5), 0.4) });
    o(Z.nine[0] + 0.3, w("vo02", 7) - 0.03, "SCIENTISTS", 112, C.cream, t < w("vo02", 2) ? null : "WENT LOOKING", C.yel, { ss: 96 }); o(w("vo02", 7), Z.low[0] + 0.1, "IN NINE", 112, C.cream, t < w("vo02", 8) ? null : "HIGH-RISES", C.yel, { ss: 112 });
    o(Z.low[0] + 0.26, w("vo04", 0) - 0.05, "BUSIEST FLOORS?", 104, C.cream, t < w("vo03", 3) ? null : "THE FIRST 3", C.yel, { ss: 112 });
    o(w("vo04", 0), w("vo04", 3) - 0.03, "HIGHER UP", 112, C.cream, t < w("vo04", 2) ? null : "FEWER", C.yel, { ss: 120 }); o(w("vo04", 3), w("vo04", 6) - 0.03, "BUT", 112, C.cream, t < w("vo04", 4) ? null : "NOT ZERO", C.yel, { ss: 120 }); o(w("vo04", 6), Z.top[0] + 0.1, "FLOOR 21", 124, C.yel, t < w("vo04", 9) ? null : "THERE SHE WAS", C.cream, { ss: 92 });
    o(Z.top[0] + 0.28, w("vo05", 4) - 0.02, "IN ONE BUILDING", 100, C.cream); o(w("vo05", 4), Z.tray[0] + 0.1, "THE TOP FLOOR", 108, C.cream, t < w("vo05", 7) ? null : "HAD THE MOST", C.yel, { ss: 100 });
    o(Z.tray[0] + 0.26, w("vo06", 5) - 0.03, "SHE DOESN\u2019T", 108, C.cream, t < w("vo06", 2) ? null : "NEED A SWAMP", C.yel, { ss: 100 }); o(w("vo06", 5), Z.week[0] + 0.1, "A PLANT TRAY", 112, C.yel, t < w("vo06", 8) ? null : "WILL DO", C.cream, { ss: 108 });
    o(Z.week[0] + 0.28, w("vo07", 6) - 0.03, "EGG TO MOSQUITO?", 96, C.cream, t < w("vo07", 3) ? null : "ABOUT A WEEK", C.yel, { ss: 104 }); o(w("vo07", 6), Z.look[0] + 0.1, "TIP IT OUT", 116, C.yel, t < w("vo07", 11) ? null : "EVERY WEEK", C.cream, { ss: 108 });
    o(Z.look[0] + 0.26, w("vo08", 7) - 0.03, "AT THE VIEWING", 104, C.cream, t < w("vo08", 5) ? null : "LOOK DOWN", C.yel, { ss: 116 }); o(w("vo08", 7), at("vo09", 0) - 0.1, "WATER ON", 112, C.cream, t < w("vo08", 11) ? null : "THE BALCONY?", C.yel, { ss: 108 });
  }
  const NOTES = [
    [w("vo02", 6), Z.low[0], ["Study of nine sites in KL, Selangor and Johor, 2020."]],
    [w("vo07", 3), Z.look[0], ["7 to 10 days. Scrub the tray too: eggs stick to the sides."]],
  ];

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  function world(t) {
    const S = [[Z.nine, penthouse, nineScene, 0, 1], [Z.low, nineScene, towerScene, 1, 0], [Z.top, towerScene, topScene, 1, 0], [Z.tray, topScene, trayScene, 0, 1], [Z.week, trayScene, weekScene, 1, 0], [Z.look, weekScene, lookScene, 1, 0], [Z.home, lookScene, (q) => penthouse(q - F), 0, -1]];
    for (const [z, a, b, dx, dy] of S) { if (t < z[0]) return a(t); if (inside(t, z)) return push(() => a(t), () => b(t), pr(t, ...z, E.io), dx, dy); }
    return penthouse(t - F); // time below zero runs into the first frame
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
