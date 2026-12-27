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

  // ==================== This pool is falling off the building ====================
  // Water pours off the roof -> on purpose, one wall is a few millimetres low -> the wall disappears -> a gutter catches it -> tank, pump, round and round -> ten friends jump in -> the pump stops and the wall comes back -> walk to the edge at the viewing -> it pours again, loops.
  const F = Q.film, ASK = "vo09";
  const Z = { low: [at("vo02", 0) - 0.34, 0.45], eyes: [at("vo03", 0) - 0.32, 0.45], gut: [at("vo04", 0) - 0.34, 0.45], sys: [at("vo05", 0) - 0.32, 0.45], stop: [at("vo07", 0) - 0.32, 0.45], view: [at("vo08", 0) - 0.32, 0.45], home: [at("vo09", 0) - 0.34, 0.45] };
  const w = (v, i) => at(v, i) - 0.02;
  const sky = (a, b, y = 800) => { g.fillStyle = a; g.fillRect(-40, -40, W + 80, H + 80); halo(540, y, [1200, 940, 720, 520, 340], [0.12, 0.24, 0.38, 0.54, 0.72].map((q) => mix(a, b, q))); };
  const AQ = ["#38C6E8", "#1F9FD0", "#9BEBFF", "#1579AC"]; // water: light, shade, foam, deep

  // ---------- the cast: a drop of water ----------
  function drop(x, y, s, t, o = {}) { // x, y = its feet
    const sd = o.seed || 0, b = { look: [0.3, 0], shock: 0, lid: 0, blink: blink(t, sd), ...o }, rn = o.run ? Math.sin(t * 22 + sd) : 0; if (o.legs !== 0 && !o.air) ell(x, y + 2, 40 * s, 7 * s, "rgba(20,10,60,.25)");
    at2(x, y - (o.air || 0) - Math.abs(rn) * 7 * s, () => { if (o.legs !== 0) [-1, 1].forEach((q) => { const k = rn * q * 14; line([[q * 15, -26], [q * 15 + k, -4]], "#0F5E8C", 8); line([[q * 15 + k, -4], [q * 15 + k + 10, -4]], "#0F5E8C", 8); }); if (o.arms) [-1, 1].forEach((q) => line([[q * 40, -62], [q * 64, -72 - 44 * o.arms + 6 * Math.sin(t * 13 + q + sd)]], AQ[1], 11));
      const D = (k) => { g.beginPath(); g.moveTo(0, -142 * k); g.bezierCurveTo(12 * k, -112 * k, 48 * k, -88 * k, 48 * k, -56 * k); g.arc(0, -56 * k, 48 * k, 0, Math.PI); g.bezierCurveTo(-48 * k, -88 * k, -12 * k, -112 * k, 0, -142 * k); g.closePath(); }; g.translate(0, -12); D(1); fill(AQ[1]); clip(() => D(1), () => { circ(-8, -64, 46, AQ[0]); poly([[-40, -70], [0, -150], [16, -90]], AQ[0]); ell(-22, -84, 9, 17, "rgba(255,255,255,.75)", 0.5); });
      at2(0, -56, () => face({ skin: AQ[1], mood: 1, ...b }), { s: 0.62 }); if (o.goggles) { [-1, 1].forEach((q) => { g.beginPath(); g.arc(q * 17, -65, 16, 0, TAU); g.strokeStyle = C.coral; g.lineWidth = 6; g.stroke(); }); line([[-34, -66], [-46, -70]], C.coral, 7); line([[34, -66], [46, -70]], C.coral, 7); }
    }, { s, r: o.r || 0 });
  }
  // falling water between two edges
  const fall = (x0, x1, y0, y1, t, k = 1) => { if (k <= 0) return; g.save(); g.globalAlpha *= clamp(k); rect(x0, y0, x1 - x0, y1 - y0, AQ[0]); clip(() => { g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); }, () => { const n = Math.ceil((x1 - x0) / 17); for (let i = 0; i < n; i++) { const x = x0 + 8 + i * 17, L = 90 + rnd(i) * 150, v = 620 + rnd(i * 3) * 260; for (let j = -1; j < (y1 - y0) / 330 + 1; j++) { const y = y0 + mod(t * v + rnd(i * 7) * 330, 330) + j * 330; line([[x, y], [x, y + L]], i % 3 ? "rgba(255,255,255,.42)" : AQ[1], i % 2 ? 7 : 5); } } }); g.restore(); };
  const foam = (x0, x1, y, t, s = 1) => { const n = Math.ceil((x1 - x0) / (34 * s)); for (let i = 0; i <= n; i++) circ(lerp(x0, x1, i / n), y + 6 * Math.sin(t * 9 + i * 1.7), (19 + 7 * Math.sin(t * 7 + i * 2.3)) * s, i % 2 ? "#FFF" : "#D8F7FF"); };
  // rubber ring with a duck head
  const ring = (x, y, s, t) => at2(x, y, () => { ell(0, 0, 104, 30, "#D93A7A"); ell(0, -8, 104, 28, "#FF6FA5"); ell(0, -10, 58, 13, "#B32A62"); g.beginPath(); g.moveTo(78, -12); g.quadraticCurveTo(126, -30, 104, -84); g.strokeStyle = "#FF6FA5"; g.lineWidth = 25; g.lineCap = "round"; g.stroke(); circ(100, -92, 21, "#FF6FA5"); poly([[114, -100], [146, -88], [114, -80]], C.ink); circ(104, -97, 5.5, C.ink); }, { s, r: 0.05 * Math.sin(t * 2.3) });
  const win = (x, y, a, b, c, fn) => { rect(x - 10, y - 10, a + 20, b + 20, "#FFF1D6", 10); rect(x, y, a, b, c, 5); clip(() => box(x, y, a, b, 5), fn); };

  // ---------- 1. it falls off the building ----------
  function roof(t) { // below zero it is the end of the film
    sky("#1A5FC0", "#A8ECFF", 820); [[830, 610, 0.75, 7], [980, 1360, 1, -7], [930, 1700, 0.85, 6]].forEach(([x, y, s, v]) => cloud(x + v * t, y, s, "rgba(255,255,255,.88)")); skyline(1560, "#4C86DC", "#3E74C8", "#FFF1C9", 12, 7); rect(-40, 1560, W + 80, H, "#3E74C8");
    const BX = 690, SY = 772; rect(-40, SY + 30, BX + 40, H, "#F0805A"); rect(BX - 60, SY + 30, 60, H, "#D4633F"); rect(-40, 1070, BX + 40, 20, "#FFF1D6"); // the building
    // the pool, cut open
    rect(-40, SY + 18, BX + 40, 260, "#FFF1D6"); rect(-40, SY, BX + 16, 250, AQ[1]); for (let i = 0; i < 5; i++) rect(-40, SY + 58 + i * 46, BX + 12, 4, "rgba(255,255,255,.14)"); for (let i = 0; i < 9; i++) rect(20 + i * 82, SY, 4, 250, "rgba(255,255,255,.12)"); wave(-40, BX - 20, SY + 4, 7, 210, -t * 5, AQ[2], 14); rect(BX - 28, SY + 14, 30, 256, "#FFF1D6", 6);
    // the bend over the lip, then straight down
    fall(BX, BX + 118, SY + 38, H + 40, t); g.beginPath(); g.moveTo(BX - 60, SY + 4); g.quadraticCurveTo(BX + 60, SY - 6, BX + 112, SY + 58); g.strokeStyle = AQ[0]; g.lineWidth = 34; g.lineCap = "round"; g.stroke(); g.beginPath(); g.moveTo(BX - 60, SY - 6); g.quadraticCurveTo(BX + 64, SY - 18, BX + 124, SY + 62); g.strokeStyle = "#FFF"; g.lineWidth = 9; g.stroke();
    for (let i = 0; i < 4; i++) { const u = mod(t * 0.46 + i / 4, 1), y = lerp(SY + 40, H + 190, u * u * 0.55 + u * 0.45); drop(BX + 66 + 16 * Math.sin(t * 4 + i), y, 0.86, t, { seed: i, air: 1, legs: 0, arms: 1, open: 0.8, look: [Math.sin(t * 2 + i) * 0.6, 0.7], r: 0.16 * Math.sin(t * 5 + i * 2), goggles: i % 2 }); }
    // the passenger, holding on
    const gx = 498 + 14 * Math.sin(t * 1.7), gy = SY + 8 + 6 * Math.sin(t * 3); bird("goose", gx - 10, gy + 12, { t, s: 1.12, legs: false, air: 1, look: [0.9, 0.7], shock: 0.9, open: 0.9, w: 1.3 + 0.8 * Math.sin(t * 17), rot: 0.06 * Math.sin(t * 3) }); ring(gx, gy + 6, 1.02, t); bird("hornbill", 150, SY + 40, { t, s: 1.02, legs: false, air: 1, look: [0.8, 0], w: 1.8, lid: 0.1 }); rect(60, SY + 6, 190, 60, AQ[1]); wave(56, 256, SY + 5, 6, 210, -t * 5, AQ[2], 14);
    // the neighbours
    win(56, 1216, 220, 190, "#FFD98A", () => { bird("king", 150, 1420, { t, s: 1.35, look: [0.9, 0.2], shock: 0.5, legs: false, air: 1, open: 0.4 }); }); win(356, 1216, 220, 190, "#8FD8FF", () => { rect(356, 1366, 220, 60, "#8A4DE8", 14); tree(466, 1370, 1.8); }); win(56, 1530, 220, 190, "#D9C6FF", () => { rect(86, 1640, 160, 90, "#A9572A", 8); rect(106, 1570, 120, 74, C.ink, 6); rect(112, 1576, 108, 62, "#7FD8FF", 4); }); win(356, 1530, 220, 190, "#FFC2B0", () => { bird("hornbill", 440, 1736, { t, s: 1.1, look: [0.9, -0.3], shock: 0.4, legs: false, air: 1 }); });
  }

  // ---------- 2. a few millimetres ----------
  function lowScene(t) {
    const A = "vo02", os = w(A, 2), fw = w(A, 6), lo = w(A, 8), k = pr(t, os, 0.4, E.back); sky("#6A2BB8", "#FFA3C4", 760); [[170, 610, 0.65, 6], [900, 600, 0.65, -6]].forEach(([x, y, s, v]) => cloud(x + v * t, y, s, "rgba(255,240,250,.75)")); rect(-40, GY + 8, W + 80, 240, "#3B1A7C"); rect(-40, GY + 8, W + 80, 14, "#7A4FD0");
    rect(170, 748, 740, 266, "#FFF1D6", 10); rect(206, 774, 668, 214, AQ[1], 4); for (let i = 0; i < 8; i++) rect(270 + i * 82, 774, 4, 214, "rgba(255,255,255,.14)"); rect(170, 716, 40, 60, "#FFF1D6", 8); rect(872, 760, 38, 40, k > 0 ? C.yel : "#FFF1D6", 6); wave(212, 880, 772, 4, 190, -t * 4, AQ[2], 11); fall(908, 940, 776, GY + 8, t);
    bird("hornbill", 186, 720, { t, s: 0.92, look: [0.9, 0.3], w: 0.9 }); hat(186, 720, 0.92, 1, t); bird("king", 560, 806, { t, s: 1.0, legs: false, air: 1, look: [0.9, 0], w: 1.7 }); rect(500, 778, 124, 42, AQ[1]); if (k > 0) at2(892, 640, () => { poly([[-34, 0], [34, 0], [0, 52]], C.yel); rect(-13, -56, 26, 62, C.yel, 6); }, { s: k * (1 + 0.08 * Math.sin(t * 8)) });
    // the top of that wall, very close
    const top = 1530, wl = 1470; rect(-40, 1262, W + 80, H, "#1B0E52"); rect(-40, 1262, W + 80, 10, "#7A4FD0"); circ(860, 1420, 210, "#26166A"); circ(860, 1420, 140, "#30207F"); rect(-40, wl, 580, H, AQ[1]); halo(180, 1960, [420, 300], [AQ[3], "#0F6696"]); poly([[520, top], [790, top], [790, H + 40], [520, H + 40]], "#FFF1D6"); poly([[720, top], [790, top], [790, H + 40], [720, H + 40]], "#E0C6A0"); for (let i = 0; i < 4; i++) rect(520, 1610 + i * 90, 270, 5, "#E0C6A0");
    g.beginPath(); g.moveTo(-40, wl); g.lineTo(560, wl); g.quadraticCurveTo(810, wl - 4, 846, 1610); g.lineTo(846, H + 40); g.lineTo(790, H + 40); g.lineTo(790, top); g.lineTo(-40, top + 20); g.closePath(); fill(AQ[0]); g.beginPath(); g.moveTo(-40, wl); g.lineTo(560, wl); g.quadraticCurveTo(810, wl - 4, 846, 1610); g.lineTo(846, H + 40); g.strokeStyle = "#FFF"; g.lineWidth = 9; g.stroke();
    for (let i = 0; i < 4; i++) { const u = mod(t * 0.42 + i / 4, 1); if (u < 0.72) drop(lerp(-60, 740, u / 0.72), wl + 6, 1, t, { run: 1, seed: i, look: [0.9, 0.1], arms: 0.6, goggles: i % 2 }); else { const q = (u - 0.72) / 0.28; drop(lerp(740, 850, E.out(q)), wl + 6 + 520 * q * q, 1, t, { seed: i, look: [0.4, 0.9], arms: 1, open: 0.8, air: 1, goggles: i % 2, r: 0.5 * q }); } }
    const m = pr(t, fw - 0.1, 0.35, E.back); if (m > 0) { at2(655, 1500, () => { line([[-150, -30], [-150, 30]], C.coral, 9); [[-1, -30], [1, 30]].forEach(([q, y]) => { line([[-184, y], [-116, y]], C.coral, 9); }); }, { a: clamp(m) }); tag("2 TO 6 MM", 300, 1672, 84, C.yel, C.ink, { s: m * (1 + 0.08 * hit(t, lo, 0.4)) }); line([[420, 1610], [494, 1540]], C.yel, 10); }
  }

  // ---------- 3 and 7. the wall your eyes cannot find ----------
  const pumpGuy = (x, y, s, t, o = {}) => at2(x, y, () => { const off = o.off || 0, sh = off ? 0 : 3 * Math.sin(t * 60); g.translate(sh, 0); ell(0, 6, 180, 16, "rgba(10,4,40,.35)"); [-90, 90].forEach((q) => rect(q - 24, -40, 48, 46, C.navyS, 8)); rect(-250, -190, 110, 70, "#8E97C8", 10); rect(140, -190, 110, 70, "#8E97C8", 10); rect(-262, -206, 30, 102, "#6E77AE", 8); rect(232, -206, 30, 102, "#6E77AE", 8); circ(0, -160, 146, C.coralS); circ(0, -168, 142, C.coral); circ(0, -168, 104, "#FFF1D6"); at2(0, -168, () => { for (let i = 0; i < 6; i++) at2(0, 0, () => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(48, -18, 92, 8); g.quadraticCurveTo(50, 26, 0, 14); g.closePath(); fill("#E9C8A0"); }, { r: (i / 6) * TAU }); }, { r: o.spin == null ? t * 9 : o.spin }); at2(0, -168, () => face({ skin: C.creamS, mood: off ? 0 : 1, blink: off ? 0.96 : blink(t, 0.5), look: o.look || [0, 0], open: o.open || 0 }), { s: 1.35 }); rect(-46, -330, 92, 32, off ? "#6E77AE" : C.mint, 10); }, { s });
  function edgeView(t, k, wall) { // k 0 = the wall is easy to see, 1 = gone
    sky("#1E6FD0", "#FFF0C4", 800); circ(800, 640, 74, "#FFF6DC"); [[170, 600, 0.7, 7], [520, 640, 0.5, -5]].forEach(([x, y, s, v]) => cloud(x + v * t, y, s, "rgba(255,255,255,.9)")); skyline(884, "#7AA9E8", "#6A98DA", "#FFF6DC", 22); rect(-40, 850, W + 80, H, "#38C6E8"); g.fillStyle = "rgba(255,255,255,.35)"; for (let i = 0; i < 13; i++) { const y = 872 + i * i * 6.4, n = 5; for (let j = 0; j < n; j++) { const x = mod(j * 260 + rnd(i * 5 + j) * 200 + t * (18 + i * 5), W + 260) - 130; rect(x, y, 70 + i * 9, 4 + i * 0.7, "rgba(255,255,255,.34)", 4); } }
    if (k < 1) { g.save(); g.globalAlpha = 1 - k; rect(-40, 846, W + 80, 60, "#FFF1D6"); for (let i = 0; i < 15; i++) rect(-20 + i * 78, 846, 5, 60, "#E0C6A0"); rect(-40, 902, W + 80, 12, "#D9B78F"); g.restore(); }
    if (wall) wall();
  }
  function eyesScene(t) {
    const A = "vo03", ey = w(A, 6), fd = w(A, 9), k = pr(t, w(A, 3) - 0.1, 0.9, E.io); edgeView(t, k); if (t > fd) { g.setLineDash([26, 20]); g.lineDashOffset = -t * 60; line([[60, 876], [1020, 876]], C.coral, 9); g.setLineDash([]); [[210, 0], [540, 0.3], [870, 0.6]].forEach(([x, d]) => { const q = pr(t, fd + 0.05 + d * 0.3, 0.3, E.back); if (q > 0) at2(x, 800 - 14 * Math.abs(Math.sin(t * 5 + d * 9)), () => text("?", 0, 0, 150, C.coral, { sh: "#8E2340" }), { s: q }); }); }
    const bob = (i) => 9 * Math.sin(t * 2.6 + i); bird("king", 830, 1770 + bob(0), { t, s: 2.5, f: -1, legs: false, air: 1, look: [0.5, -0.9], shock: t > ey ? 0.6 : 0, w: 1.8 }); ell(830, 1772, 230, 52, "#38C6E8"); ell(830, 1756 + bob(0) * 0.4, 190, 13, "rgba(255,255,255,.6)"); bird("goose", 286, 1690 + bob(2), { t, s: 1.9, legs: false, air: 1, look: [0.5, -0.8], shock: t > ey ? 0.6 : 0, w: 1.8 }); ring(300, 1690 + bob(2), 1.86, t); ell(300, 1752 + bob(2), 220, 11, "rgba(255,255,255,.6)"); rect(-40, 1840, W + 80, 120, "#1F9FD0"); wave(-40, W + 40, 1840, 9, 260, t * 2, AQ[2], 12);
  }

  // ---------- 4. the gutter ----------
  function gutScene(t) {
    const A = "vo04", bl = w(A, 2), gu = w(A, 5), ca = w(A, 8), P = pr(t, bl - 0.25, 0.6, E.io), k = pr(t, gu - 0.05, 0.35, E.back); sky("#0F5FA8", "#8FE3F5", 800); [[960, 650, 0.6, -6], [960, 1400, 0.9, 7]].forEach(([x, y, s, v]) => cloud(x + v * t, y - 90 * P, s, "rgba(255,255,255,.75)")); g.save(); g.translate(0, 80 + 230 * (1 - P)); // the pool wall seen from outside
    rect(-40, 640, W + 80, 32, AQ[2]); rect(-40, 660, W + 80, 700, "#F0805A"); for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) rect(-30 + c * 130 + (r % 2) * 65, 700 + r * 76, 118, 64, "#E67048", 6); fall(90, 990, 662, 1430, t, 0.94); [[250, "goose"], [820, "hornbill"]].forEach(([x, q], i) => { bird(q, x, 668, { t, s: 0.8, legs: false, air: 1, f: i ? -1 : 1, look: [0.3, 1], shock: 0.4 }); }); rect(-40, 636, W + 80, 40, AQ[0]); wave(-40, W + 40, 640, 5, 180, t * 4, "#FFF", 9);
    g.restore(); // the drops dive
    for (let i = 0; i < 6; i++) { const u = mod(t * 0.72 + i / 6 + rnd(i) * 0.1, 1), y = lerp(800 + 240 * (1 - P), 1500, u * u * 0.6 + u * 0.4); drop(170 + i * 148, y, 0.95, t, { seed: i, air: 1, legs: 0, arms: 1, open: 0.7, goggles: 1, look: [0, 1], r: Math.PI * (i % 2 ? 0 : 1) * 0 + 0.14 * Math.sin(t * 6 + i) }); }
    // the gutter has been waiting with its mouth open
    const gy = 1470 + 300 * (1 - P); rect(-40, gy + 330, W + 80, 400, "#0B3F78"); rect(20, gy, 1040, 340, "#2A3F8F", 60); rect(20, gy, 1040, 330, "#4C66C8", 60); rect(70, gy - 14, 940, 170, "#16245E", 46); clip(() => box(70, gy - 14, 940, 170, 46), () => { rect(70, gy + 52, 940, 130, AQ[1]); foam(80, 1000, gy + 58, t, 1.1); }); rect(20, gy - 26, 60, 60, "#6F88E4", 18); rect(1000, gy - 26, 60, 60, "#6F88E4", 18);
    [-1, 1].forEach((q) => { circ(540 + q * 330, gy - 8, 62, "#4C66C8"); eye(540 + q * 330, gy - 12, 46, { look: [-q * 0.3, -0.9], shock: 0.3 * k, lid: 0, blink: blink(t, 1) }, "#4C66C8"); }); if (k > 0) tag("GUTTER", 540, gy + 244, 104, C.yel, C.ink, { s: k * (1 + 0.1 * hit(t, ca, 0.4)) });
  }

  // ---------- 5 and 6. round and round, then ten friends ----------
  const LOOP = [[200, 716], [742, 716], [800, 742], [800, 1056], [800, 1250], [800, 1560], [420, 1640], [250, 1640], [92, 1640], [92, 900], [200, 860], [200, 716]], LS = LOOP.map((p, i) => (i ? Math.hypot(p[0] - LOOP[i - 1][0], p[1] - LOOP[i - 1][1]) : 0)), LT = LS.reduce((a, b) => a + b, 0);
  const onLoop = (u) => { let s = mod(u, 1) * LT, i = 1; while (i < LOOP.length - 1 && s > LS[i]) { s -= LS[i]; i++; } const k = clamp(s / LS[i]); return [lerp(LOOP[i - 1][0], LOOP[i][0], k), lerp(LOOP[i - 1][1], LOOP[i][1], k)]; };
  const pipe = (p, wd = 62) => { line(p, "#5E6AA8", wd + 12); line(p, "#8E9AD8", wd); line(p.map(([a, b]) => [a - wd * 0.2, b]), "#B4BEF0", wd * 0.16); };
  function sysScene(t) {
    const A = "vo05", B = "vo06", tk = w(A, 6), pu = w(A, 9), rr = w(A, 13), j0 = w(B, 1), sp = w(B, 4), ex = w(B, 6), so = w(B, 11), rm = w(B, 15), S = pr(t, sp - 0.05, 0.3), lv = lerp(1600, 1486, pr(t, ex, 1.4, E.io)); sky("#1450A8", "#9DE6FA", 760); [[930, 620, 0.6, -6]].forEach(([x, y, s, v]) => cloud(x + v * t, y, s, "rgba(255,255,255,.85)")); rect(-40, GY, W + 80, H, "#E8795A"); rect(-40, GY, W + 80, 16, "#FFF1D6"); for (let r = 0; r < 12; r++) for (let c = 0; c < 9; c++) rect(-30 + c * 130 + (r % 2) * 65, 1036 + r * 76, 118, 64, "#DE6C4C", 6);
    pipe([[800, 1070], [800, 1330]]); pipe([[430, 1640], [92, 1640], [92, 880], [190, 880]]);
    // the pool
    rect(150, 668, 46, 350, "#FFF1D6", 8); rect(180, 720, 590, 270, AQ[1]); rect(150, 976, 640, 42, "#FFF1D6", 6); rect(742, 730, 36, 260, "#FFF1D6", 6); for (let i = 0; i < 6; i++) rect(270 + i * 82, 722, 4, 254, "rgba(255,255,255,.13)"); const big = hit(t, sp, 1.2) + 0.5 * S * (1 - pr(t, so, 0.6)); wave(196, 752, 718 - 10 * big, 6 + 12 * big, 170, -t * 5, AQ[2], 12); fall(772, 812 + 26 * big, 738, 1030, t); g.beginPath(); g.moveTo(730, 716); g.quadraticCurveTo(784, 712, 800, 758); g.strokeStyle = AQ[0]; g.lineWidth = 26 + 14 * big; g.lineCap = "round"; g.stroke();
    // gutter and tank
    rect(748, 1010, 150, 84, "#2A3F8F", 16); rect(762, 1010, 122, 60, "#16245E", 10); rect(766, 1036, 114, 36, AQ[1], 8); foam(772, 876, 1036, t, 0.7); rect(404, 1296, 584, 470, "#2A3F8F", 34); rect(430, 1322, 532, 418, "#111B4E", 20); clip(() => box(430, 1322, 532, 418, 20), () => { rect(430, lv, 532, 400, AQ[1]); wave(420, 970, lv, 8, 190, t * 4, AQ[2], 13); fall(776, 824, 1310, lv, t); foam(764, 836, lv, t, 0.9); });
    const kt = pr(t, tk - 0.05, 0.35, E.back), kr = pr(t, rm - 0.15, 0.35, E.back); if (kt > 0) tag("TANK", 600, 1682, 82, C.yel, C.ink, { s: kt }); if (kr > 0) { g.setLineDash([22, 16]); line([[440, 1340], [740, 1340], [740, lv - 26], [440, lv - 26], [440, 1340]], C.mint, 8); g.setLineDash([]); at2(590, (1340 + lv) / 2 - 8, () => text("ROOM", 0, 22, 72, C.mint), { s: kr }); } else if (kt > 0) at2(590, 1470, () => { [-1, 1].forEach((q) => eye(q * 44, 0, 32, { look: [0.4, 0.6], shock: 0, lid: 0, blink: blink(t, 0.4) }, "#111B4E")); });
    pumpGuy(232, 1792, 0.72, t, { look: [0.5, -0.3], open: 0.4 * Math.abs(Math.sin(t * 6)) }); const kp = pr(t, pu - 0.05, 0.35, E.back); if (kp > 0) tag("PUMP", 232, 1840, 74, C.yel, C.ink, { s: kp * (1 + 0.1 * hit(t, rr, 0.4)) });
    for (let i = 0; i < 9; i++) { const u = mod(t * (t > rr && t < Z.sys[0] + 5.2 ? 0.2 : 0.2) + i / 9, 1), [x, y] = onLoop(u); if (y > 1590 && x > 420) continue; drop(x, y + 34, 0.62, t, { seed: i, legs: 0, air: 1, arms: 1, look: [y < 800 ? 0.9 : 0, y > 800 && x > 500 ? 0.9 : 0], goggles: i % 3 === 0, open: 0.5 }); }
    // ten friends
    for (let i = 0; i < 10; i++) { const a = j0 - 0.1 + i * 0.05, x = 236 + (i % 10) * 53, u = clamp((t - a) / (sp - a + 0.04 * (i % 3))); if (t < a) continue; const kd = ["goose", "hornbill", "king"][i % 3], y = u < 1 ? lerp(590, 730, E.in(u)) : 742 + 8 * Math.sin(t * 5 + i) - 40 * hit(t, sp + 0.1, 0.4); bird(kd, x, y, { t: t + i, s: 0.6 * E.back(clamp((t - a) / 0.22)), f: i % 2 ? -1 : 1, legs: false, air: 1, look: [0.2, u < 1 ? 1 : 0], shock: u < 1 ? 0.6 : 0, open: 0.7, w: u < 1 ? 0.9 + Math.sin(t * 20 + i) : 1.6 }); }
    if (S > 0) { rect(198, 742, 546, 46, AQ[1]); wave(196, 752, 730, 8 + 8 * big, 150, -t * 6, AQ[2], 12); for (let i = 0; i < 22; i++) { const u = (t - sp) / 0.9; if (u > 0 && u < 1) { const p = rnd(i) * 2 - 1; circ(470 + p * 330 * u + p * 200, 716 - (330 + rnd(i * 3) * 160) * u + 560 * u * u, 20 * (1 - u) + 5, i % 2 ? AQ[2] : AQ[0]); } } }
  }

  // ---------- 7. the pump stops ----------
  function stopScene(t) {
    const A = "vo07", st = w(A, 4), dr = w(A, 7), wa = w(A, 10), cb = w(A, 11), D = pr(t, dr - 0.1, 0.8, E.io), k = pr(t, wa - 0.05, 0.4, E.back); edgeView(t, 1, () => { if (D > 0) { rect(-40, 850, W + 80, 150 * D, "#FFF1D6"); for (let i = 0; i < 15; i++) rect(-20 + i * 78, 850, 5, 150 * D, "#E0C6A0"); rect(-40, 850, W + 80, 12, "#D9B78F"); rect(-40, 850 + 150 * D - 12, W + 80, 12, "#D9B78F"); if (D > 0.6) at2(540, 926, () => face({ skin: "#E0C6A0", look: [0, 0.3], mood: 1, open: 0.8 * hit(t, cb, 0.8), blink: blink(t, 0.2) }), { sx: 1.7, sy: 1.25 * E.back(clamp((D - 0.6) * 2.5)) }); } });
    bird("goose", 200, 1070 + 110 * D * 0.3 + 6 * Math.sin(t * 2), { t, s: 1.05, legs: false, air: 1, look: [0.9, -0.5], shock: 0.7 * D, w: 1.8 }); ring(208, 1072 + 33 * D + 6 * Math.sin(t * 2), 1.05, t);
    // the pump room
    const off = t > st, sp = off ? st * 9 + 3 * (1 - Math.exp(-(t - st) * 3)) : t * 9; rect(-40, 1240, W + 80, H, "#241A5E"); rect(-40, 1240, W + 80, 16, "#FFF1D6"); for (let i = 0; i < 6; i++) rect(-40, 1340 + i * 96, W + 80, 4, "rgba(255,255,255,.05)"); pipe([[-40, 1652], [260, 1652]]); pipe([[660, 1652], [1120, 1652]]); rect(-40, 1836, W + 80, 120, "#16104A"); pumpGuy(460, 1836, 1.24, t, { off, spin: sp }); if (off) for (let i = 0; i < 3; i++) { const u = mod(t * 0.5 + i / 3, 1); at2(600 + 60 * u, 1500 - 160 * u, () => text("Z", 0, 0, 50 + 46 * u, C.cream), { a: Math.sin(u * Math.PI), r: 0.2 }); }
    const s = pr(t, st - 0.05, 0.12); rect(800, 1330, 190, 250, "#FFF", 24); rect(822, 1352, 146, 150, off ? "#D93A55" : C.mintS, 16); rect(838, off ? 1420 : 1366, 114, 68, "#FFF", 12); text(off ? "OFF" : "ON", 895, 1562, 60, off ? C.coralS : C.mintS); if (s > 0 && s < 1) circ(895, 1430, 110 * s, "rgba(255,255,255,.4)");
  }

  // ---------- 8. walk to the edge ----------
  function viewScene(t) {
    const A = "vo08", wk = w(A, 3), ed = w(A, 6), rn = w(A, 10), M = pr(t, wk - 0.1, 0.9, E.io); sky("#C23F6E", "#FFD08F", 940); circ(850, 660, 80, "#FFF1C9"); skyline(GY + 120, "#A8456E", "#93385F", "#FFE9A8", 71); [[180, 610, 0.65, 7]].forEach(([x, y, s, v]) => cloud(x + v * t, y, s, "rgba(255,240,230,.7)"));
    // the deck, the pool edge in glass, the two of them looking over
    rect(-40, 930, 700, 90, AQ[1]); wave(-40, 660, 930, 6, 190, -t * 4, AQ[2], 12); rect(-40, 1012, 720, 40, "#FFF1D6"); const x = lerp(160, 470, M), st = M > 0 && M < 1 ? Math.abs(Math.sin(t * 13)) * 14 : 0; bird("goose", x - 190, 934 - st, { t, s: 1.3, look: [0.9, lerp(0, 0.9, M)], w: 1.8 }); bird("hornbill", x + 40, 934 - st * 0.6, { t, s: 1.36, look: [0.9, lerp(0, 1, M)], w: 1.8, rot: 0.14 * pr(t, ed, 0.3) }); g.save(); g.globalAlpha = 0.35; rect(-40, 902, 700, 34, AQ[0]); g.restore();
    // below the lip: running on one side, dry on the other
    rect(-40, 1050, 720, H, "#F0805A"); for (let r = 0; r < 12; r++) for (let c = 0; c < 6; c++) rect(-30 + c * 130 + (r % 2) * 65, 1070 + r * 76, 118, 64, "#E67048", 6); rect(680, 1050, W, H, "#3B1A5C"); rect(-40, 1244, W + 80, H, "#2A1458"); const q1 = pr(t, ed + 0.05, 0.35, E.back), q2 = pr(t, ed + 0.3, 0.35, E.back);
    [[60, 1], [555, 0]].forEach(([X, on]) => { const q = on ? q1 : q2; if (q <= 0) return at2(X + 232, 1566, () => { rect(-232, -290, 464, 590, "#3D2170", 36); at2(0, -26 * Math.abs(Math.sin(t * 4 + X)), () => text("?", 0, 90, 260, C.yel), { r: 0.1 * Math.sin(t * 3 + X) }); }); at2(X + 232, 1566, () => { rect(-232, -290, 464, 590, on ? "#14619C" : "#5A2A48", 36); clip(() => box(-232, -290, 464, 590, 36), () => { rect(-240, -290, 480, 66, on ? AQ[1] : "#8A5A78"); rect(-240, -226, 480, 40, "#FFF1D6"); for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) rect(-250 + c * 116 + (r % 2) * 58, -176 + r * 68, 104, 56, on ? "#1A72B4" : "#6B3656", 5); if (on) { fall(-190, 190, -238, 320, t, 0.95); drop(0, 60 + 14 * Math.sin(t * 5), 1.5, t, { legs: 0, air: 1, arms: 1, open: 0.7, seed: 1 }); } else { [[-120, -80], [40, -20], [120, 60], [-60, 70]].forEach(([a, b], i) => { line([[a, b], [a + 22, b + 34], [a + 6, b + 64]], "#4A2038", 6); }); drop(0, 70, 1.3, t, { legs: 1, look: [Math.sin(t * 2), 0.2], mood: -1, seed: 2 }); } }); text(on ? "RUNNING" : "DRY", 0, 262, 80, on ? "#FFF" : "#F3C6D8", { sh: "rgba(20,5,40,.6)" }); }, { s: q }); if (t > rn && on) tick(X + 400, 1300, 56, pr(t, rn, 0.3, E.back)); });
  }

  // ---------- fixed on screen ----------
  function heads(t) {
    const o = (...a) => one(t, ...a);
    if (t > F - 0.33) return o(F - 0.28, 99, "THIS POOL IS", 116, C.cream, "FALLING OFF", C.yel, { ss: 120 });
    o(0, w("vo01", 7) - 0.03, "THIS POOL IS", 116, C.cream, "FALLING OFF", C.yel, { ss: 120, p: 0.2 * hit(t, at("vo01", 3), 0.4) }); o(w("vo01", 7), Z.low[0] + 0.12, "ALL DAY", 124, C.cream, t < w("vo01", 9) ? null : "LONG", C.yel, { ss: 124 });
    o(Z.low[0] + 0.28, w("vo02", 2) - 0.03, "ON PURPOSE", 124, C.yel); o(w("vo02", 2), Z.eyes[0] + 0.1, "ONE SIDE IS", 108, C.cream, t < w("vo02", 6) ? null : "A FEW MM LOWER", C.yel, { ss: 94 });
    o(Z.eyes[0] + 0.26, w("vo03", 5) - 0.03, "THE WATER", 108, C.cream, t < w("vo03", 3) ? null : "SLIPS OVER", C.yel, { ss: 112 }); o(w("vo03", 5), Z.gut[0] + 0.12, "YOUR EYES CAN\u2019T", 100, C.cream, t < w("vo03", 9) ? null : "FIND THE WALL", C.yel, { ss: 100 });
    o(Z.gut[0] + 0.3, w("vo04", 3) - 0.03, "BUT LOOK", 112, C.cream, t < w("vo04", 2) ? null : "BELOW", C.yel, { ss: 124 }); o(w("vo04", 3), Z.sys[0] + 0.1, "A GUTTER", 116, C.yel, t < w("vo04", 8) ? null : "CATCHES IT", C.cream, { ss: 108 });
    o(Z.sys[0] + 0.26, w("vo05", 7) - 0.03, "INTO A", 108, C.cream, t < w("vo05", 5) ? null : "HIDDEN TANK", C.yel, { ss: 108 }); o(w("vo05", 7), w("vo05", 13) - 0.03, "A PUMP", 116, C.yel, t < w("vo05", 10) ? null : "SENDS IT BACK", C.cream, { ss: 96 }); o(w("vo05", 13), w("vo06", 0) - 0.06, "ROUND", 116, C.cream, t < w("vo05", 14) ? null : "AND ROUND", C.yel, { ss: 112 });
    o(w("vo06", 0), w("vo06", 4) - 0.03, "10 FRIENDS", 116, C.yel, t < w("vo06", 2) ? null : "JUMP IN?", C.cream, { ss: 112 }); o(w("vo06", 4), w("vo06", 5) - 0.05, "SPLASH!", 150, C.yel); o(w("vo06", 5), w("vo06", 11) - 0.03, "EXTRA WATER", 108, C.cream, t < w("vo06", 8) ? null : "GOES OVER TOO", C.yel, { ss: 94 }); o(w("vo06", 11), Z.stop[0] + 0.1, "THE TANK", 112, C.cream, t < w("vo06", 14) ? null : "KEEPS ROOM", C.yel, { ss: 108 });
    o(Z.stop[0] + 0.26, w("vo07", 8) - 0.03, "PUMP STOPS?", 108, C.cream, t < w("vo07", 6) ? null : "WATER DROPS", C.yel, { ss: 104 }); o(w("vo07", 8), Z.view[0] + 0.1, "THE WALL", 112, C.cream, t < w("vo07", 11) ? null : "COMES BACK", C.yel, { ss: 108 });
    o(Z.view[0] + 0.28, w("vo08", 7) - 0.03, "AT THE VIEWING", 104, C.cream, t < w("vo08", 4) ? null : "WALK TO THE EDGE", C.yel, { ss: 88 }); o(w("vo08", 7), at("vo09", 0) - 0.1, "IS THE WATER", 104, C.cream, t < w("vo08", 10) ? null : "STILL RUNNING?", C.yel, { ss: 96 });
  }
  const NOTES = [
    [w("vo02", 7), Z.eyes[0], ["A sixteenth to a quarter of an inch, says Wikipedia."]],
    [w("vo08", 7), at("vo09", 0) - 0.1, ["Dry? Ask what hours the pump runs."]],
  ];

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  function world(t) {
    const S = [[Z.low, roof, lowScene, 1, 0], [Z.eyes, lowScene, eyesScene, 1, 0], [Z.gut, eyesScene, gutScene, 0, 1], [Z.sys, gutScene, sysScene, 1, 0], [Z.stop, sysScene, stopScene, 1, 0], [Z.view, stopScene, viewScene, 1, 0], [Z.home, viewScene, (q) => roof(q - F), 0, -1]];
    for (const [z, a, b, dx, dy] of S) { if (t < z[0]) return a(t); if (inside(t, z)) return push(() => a(t), () => b(t), pr(t, ...z, E.io), dx, dy); }
    return roof(t - F); // time below zero runs into the first frame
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
