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
    const t = o.t || 0, seed = { hornbill: 1.3, goose: 0, king: 2.1 }[kind], c = (t * 1 + seed * 1.7) % 3.1;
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

  // ==================== KL lost 30 minutes ====================
  // The last half hour of 1981 runs away -> 11.30, then midnight -> 11.31 to 11.59 never happened -> two clocks, one country -> seven jumps -> 73 minutes ahead of the sun -> bright at 6.30 all year -> view the home after work -> it runs away again, loops.
  const F = Q.film, ASK = "vo09";
  const Z = { eve: [at("vo02", 0) - 0.34, 0.45], pit: [at("vo03", 0) - 0.32, 0.45], map: [at("vo04", 0) - 0.34, 0.45], seven: [at("vo05", 0) - 0.32, 0.45], race: [at("vo06", 0) - 0.32, 0.45], bright: [at("vo07", 0) - 0.32, 0.45], view: [at("vo08", 0) - 0.32, 0.45], home: [at("vo09", 0) - 0.34, 0.45] };
  const w = (v, i) => at(v, i) - 0.02;
  const sky = (a, b, y = 800) => { g.fillStyle = a; g.fillRect(-40, -40, W + 80, H + 80); halo(540, y, [1200, 940, 720, 520, 340], [0.12, 0.24, 0.38, 0.54, 0.72].map((q) => mix(a, b, q))); };
  const NIGHT = ["#1B1050", "#7A3FC4"];

  // ---------- the cast: a clock, and the half hour that got away ----------
  const hands = (R, h, m, c = C.ink) => { const a = ((h % 12) + m / 60) * 30 * DEG - Math.PI / 2, b = m * 6 * DEG - Math.PI / 2; line([[0, 0], [Math.cos(a) * R * 0.46, Math.sin(a) * R * 0.46]], c, R * 0.1); line([[0, 0], [Math.cos(b) * R * 0.7, Math.sin(b) * R * 0.7]], C.coral, R * 0.075); circ(0, 0, R * 0.085, c); };
  const dial = (R, from = 0, to = 12) => { for (let i = from; i <= to; i++) { const a = i * 30 * DEG - Math.PI / 2, r0 = i % 3 ? 0.8 : 0.72; line([[Math.cos(a) * R * r0, Math.sin(a) * R * r0], [Math.cos(a) * R * 0.88, Math.sin(a) * R * 0.88]], C.ink, R * (i % 3 ? 0.035 : 0.06)); } };
  // x, y = between its feet. o.hm = [hour, minute]
  function clk(x, y, R, t, o = {}) {
    const b = { look: [0, 0], shock: 0, lid: 0, blink: blink(t, o.seed || 0), ...o }, L = R * 0.34, rn = o.run ? Math.sin(t * 22) : 0, [m, d] = o.c || [C.yel, C.yelS]; if (!o.air) ell(x, y + 3, R * 0.8, R * 0.09, "rgba(20,10,60,.28)");
    at2(x, y - (o.air || 0) - (o.run ? Math.abs(rn) * R * 0.08 : 0), () => {
      [-1, 1].forEach((q) => { const kx = o.run ? rn * q * R * 0.32 : 0; line([[q * R * 0.36, -L * 1.4], [q * R * 0.36 + kx, -6]], C.ink, R * 0.085); line([[q * R * 0.36 + kx, -6], [q * R * 0.36 + kx + R * 0.15, -6]], C.ink, R * 0.085); if (o.arms != null) line([[q * R * 0.92, -L - R], [q * R * 1.24, -L - R * (0.9 + 0.6 * o.arms) + 8 * Math.sin(t * 9 + q)]], d, R * 0.1); });
      g.translate(0, -L - R); [-1, 1].forEach((q) => { circ(q * R * 0.3, -R * 0.98 + 5, R * 0.27, d); circ(q * R * 0.3, -R * 0.98, R * 0.26, m); }); circ(0, R * 0.05, R, d); circ(0, 0, R, m); circ(0, 0, R * 0.86, C.cream); dial(R * 0.96); if (o.hm) hands(R, ...o.hm); [-1, 1].forEach((q) => eye(q * R * 0.3, -R * 0.98, R * 0.19, b, m)); if (o.sweat) [0, 1, 2].forEach((i) => { const u = mod(t * 1.6 + i / 3, 1); ell(-R * (1 + 0.5 * u), -R * (0.6 + 0.3 * i) + 40 * u, R * 0.06, R * 0.1, `rgba(127,216,255,${1 - u})`, 0.6); });
    }, { sx: (o.f || 1) * (1 + (o.sq || 0) * 0.5), sy: 1 - (o.sq || 0), r: (o.r || 0) });
  }
  // the lost half hour: the left half of a clock, 6 round to 12
  function half(x, y, R, t, o = {}) {
    const rn = o.run ? Math.sin(t * 22 + 1) : 0, L = R * 0.34; if (!o.air) ell(x, y + 3, R * 0.6, R * 0.09, "rgba(20,10,60,.28)");
    at2(x, y - (o.air || 0) - Math.abs(rn) * R * 0.1, () => {
      [-0.16, 0.2].forEach((q, i) => { const kx = rn * (i ? 1 : -1) * R * 0.34; line([[q * R, -L * 1.3], [q * R + kx, -6]], C.ink, R * 0.085); line([[q * R + kx, -6], [q * R + kx - R * 0.15, -6]], C.ink, R * 0.085); }); g.translate(R * 0.42, -L - R);
      const hd = (r, c, dy = 0) => { g.beginPath(); g.arc(0, dy, r, Math.PI / 2, Math.PI * 1.5); g.closePath(); fill(c); }; hd(R, C.coralS, R * 0.05); hd(R, C.coral); g.beginPath(); g.moveTo(-R * 0.1, -R * 0.85); g.arc(-R * 0.1, 0, R * 0.8, Math.PI * 1.5, Math.PI / 2, true); g.closePath(); fill(C.cream); g.save(); g.translate(-R * 0.06, 0); dial(R * 0.88, 6.5, 11.5); g.restore();
      [-1, 1].forEach((q) => eye(-R * 0.42 + q * R * 0.19, -R * 0.3, R * 0.16, { look: [-0.8, 0], shock: 0, lid: 0, blink: blink(t, 1.1), ...o }, C.creamS)); const op = o.open || 0; if (op > 0.05) ell(-R * 0.44, R * 0.02, R * 0.1, R * 0.1 * op, C.ink); text("30", -R * 0.42, R * 0.46, R * 0.42, C.ink); text("MIN", -R * 0.38, R * 0.66, R * 0.19, C.coralS);
      if (o.sack) at2(R * 0.18, -R * 0.1, () => { circ(0, 0, R * 0.34, "#A9572A"); circ(-R * 0.05, -R * 0.05, R * 0.27, "#C97A45"); rect(-R * 0.1, -R * 0.42, R * 0.2, R * 0.14, "#7A3B12", 6); });
    }, { sx: o.f || 1, sy: 1 - (o.sq || 0), r: o.r || 0 });
  }
  const party = (x, y, s, f, t, c) => at2(x, y, () => at2(4, -164, () => { poly([[-28, 4], [28, 4], [0, -72]], c); [[-10, -14], [8, -34], [2, -8]].forEach(([a, b]) => circ(a, b, 5, C.cream)); circ(0, -74, 11, C.yelL); }, { r: -0.16 }), { sx: s * f, sy: s });
  const burst = (t, a, x, y, R, c) => { const u = (t - a) / 1.1; if (u < 0 || u > 1) return; const k = E.out(u); for (let i = 0; i < 16; i++) { const q = (i / 16) * TAU, r = R * k; line([[x + Math.cos(q) * r * 0.62, y + Math.sin(q) * r * 0.62 + 50 * u * u], [x + Math.cos(q) * r, y + Math.sin(q) * r + 60 * u * u]], c, 11 * (1 - u) + 1); circ(x + Math.cos(q) * r, y + Math.sin(q) * r + 60 * u * u, 9 * (1 - u), "#FFF"); } };
  const paving = (c0, c1) => { rect(-40, GY + 6, W + 80, H, c0); rect(-40, GY + 6, W + 80, 14, c1); };

  // ---------- 1. it runs away ----------
  function tower(x, t, o) { // our own small clock tower with a copper dome
    rect(x - 176, 640, 352, GY - 632, "#C75A3A", 4); for (let i = 0; i < 7; i++) rect(x - 176, 660 + i * 52, 352, 16, "#F3D9B8"); rect(x + 128, 640, 48, GY - 632, "rgba(60,10,60,.2)"); rect(x - 200, 616, 400, 34, C.cream, 6); [-1, 1].forEach((q) => { rect(x + q * 172 - 16, 566, 32, 60, C.cream, 4); at2(x + q * 172, 566, () => { g.beginPath(); g.arc(0, 0, 22, Math.PI, 0); g.closePath(); fill("#3FA58E"); }); });
    g.beginPath(); g.moveTo(x - 116, 620); g.bezierCurveTo(x - 140, 560, x - 50, 546, x, 512); g.bezierCurveTo(x + 50, 546, x + 140, 560, x + 116, 620); g.closePath(); fill("#4CC2A4"); g.beginPath(); g.moveTo(x + 20, 526); g.bezierCurveTo(x + 60, 550, x + 140, 560, x + 116, 620); g.lineTo(x + 40, 620); g.closePath(); fill("#3FA58E");
    const R = 158, y = 812; circ(x, y + 8, R + 14, "#7A2A22"); circ(x, y, R + 12, C.yel); circ(x, y, R, "#2A1256"); // the empty half shows the works
    clip(() => { g.beginPath(); g.arc(x, y, R - 2, 0, TAU); }, () => { [[-92, 40, 52, 1], [-50, -66, 44, -1], [-128, -34, 34, -1]].forEach(([a, b, r, d]) => at2(x + a, y + b, () => { for (let i = 0; i < 8; i++) at2(0, 0, () => rect(-9, -r - 11, 18, 24, "#8A6BD6", 3), { r: (i / 8) * TAU }); circ(0, 0, r, "#8A6BD6"); circ(0, 0, r * 0.4, "#2A1256"); }, { r: d * t * 1.6 })); });
    g.beginPath(); g.arc(x, y, R, -Math.PI / 2, Math.PI / 2); g.closePath(); fill(C.cream); g.save(); g.translate(x, y); dial(R, 0.5, 5.5); line([[0, 0], [0, R * 0.62]], C.coral, 13); line([[0, 0], [38, -56]], C.ink, 17); circ(0, 0, 14, C.ink); g.restore();
    eye(x + 40, y - 66 + 34, 30, { look: o.look, shock: o.shock, lid: 0, blink: blink(t, 0.6) }, C.creamS); eye(x + 104, y - 66 + 34, 30, { look: o.look, shock: o.shock, lid: 0, blink: blink(t, 0.6) }, C.creamS); ell(x + 74, y + 40, 17, 24, C.ink);
  }
  function away(t) { // below zero it is the end of the film
    sky(NIGHT[0], NIGHT[1], 780); stars(46, 40, 900, t, 3); skyline(GY, "#3A2486", "#2C1A6C", "#FFE9A8", 6); burst(mod(t + 6, 2.2), 0.1, 150, 640, 120, C.yel); burst(mod(t + 7, 2.6), 0.2, 960, 600, 110, C.mint); paving("#43308F", "#6A52C4"); tower(690, t, { look: [-1, 0.5], shock: 0.8 });
    const x = 262 + 26 * Math.sin(t * 1.9); half(x, GY + 26, 168, t, { run: 1, sack: 0, look: [0.7 * Math.sin(t * 1.4), -0.1], open: 0.8 }); [0, 1, 2].forEach((i) => { const u = mod(t * 2.4 + i / 3, 1); line([[x + 120 + 60 * u, GY - 60 - i * 66], [x + 180 + 70 * u, GY - 60 - i * 66]], `rgba(255,246,227,${0.8 * (1 - u)})`, 9); circ(x + 90 + 90 * u, GY + 8, 20 * (1 - u) + 4, `rgba(255,255,255,${0.35 * (1 - u)})`); });
    // the crowd
    for (let r = 0; r < 4; r++) rect(-40, 1250 + r * 170, W + 80, 5, "rgba(255,255,255,.08)"); [["goose", 178, 2.0, 1, C.mint], ["hornbill", 500, 2.05, 1, C.yel], ["king", 846, 2.4, 1, C.coral]].forEach(([k, X, s, f, c], i) => { const j = 12 * Math.abs(Math.sin(t * 5 + i)); bird(k, X, 1836 - j, { t, s, f, look: [-0.2, -0.95], shock: 0.75, open: 0.8, w: 0.9 + 0.6 * Math.sin(t * 9 + i), rot: -0.05 * f }); party(X + (k === "king" ? f * 30 : f * (k === "goose" ? 64 : 50)), 1836 - j + (k === "king" ? 110 : k === "goose" ? -90 : 4), s, f, t, c); });
  }

  // ---------- 2. 11.30, then midnight ----------
  function eveScene(t) {
    const A = "vo02", yr = w(A, 3), hf = w(A, 4), mid = w(A, 6), nw = w(A, 8), k = pr(t, mid - 0.05, 0.42, E.io), m = lerp(690, 720, k) + (k >= 1 ? 0 : 0); sky(mix("#241469", "#5B1B8F", k), mix("#5E43C8", "#FF7A9E", k), 780); stars(34, 60, 900, t, 9); [[230, 620, C.yel], [860, 600, C.mint], [160, 860, C.coral], [930, 850, "#7FD8FF"]].forEach(([x, y, c], i) => { burst(t, nw - 0.1 + i * 0.12, x, y, 170, c); burst(t, nw + 0.6 + i * 0.1, x + 60, y - 30, 130, c); });
    paving("#2B1C76", "#5A45B8"); clk(540, GY + 14, 184, t, { hm: [Math.floor(m / 60), m % 60], shock: 0.9 * pr(t, mid, 0.15), arms: 0.3 + 0.7 * k, look: [0, t > mid ? 0.3 : 0.6], sq: 0.12 * hit(t, nw, 0.4) }); if (k > 0 && k < 1) for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(540, GY - 232, 120 + i * 10, Math.PI * 0.6, Math.PI * (0.6 + 0.9 * k)); g.strokeStyle = "rgba(255,94,91,.35)"; g.lineWidth = 8; g.stroke(); }
    bird("goose", 170, GY + 16, { t, s: 1.1, look: [0.8, -0.4], shock: 0.8 * pr(t, nw, 0.2), w: 0.7 + k * Math.abs(Math.sin(t * 12)), open: 0.7 * k }); party(196, GY - 20, 1.1, 1, t, C.mint); bird("hornbill", 916, GY + 16, { t, s: 1.05, f: -1, look: [0.8, -0.4], shock: 0.8 * pr(t, nw, 0.2), w: 0.7 + k * Math.abs(Math.sin(t * 12 + 1)), open: 0.7 * k }); party(892, GY + 16, 1.05, -1, t, C.yel);
    // the calendar leaf
    const L = pr(t, mid + 0.05, 0.55, E.in); const leaf = (a, b, c, hd) => { rect(-330, 0, 660, 560, "#FFF", 24); rect(-330, 0, 660, 130, hd, 24); rect(-330, 70, 660, 60, hd); text(a, 0, 96, 84, "#FFF"); text(b, 0, 390, 280, C.ink); text(c, 0, 510, 96, hd); };
    rect(196, 1300, 700, 580, "rgba(10,4,40,.35)", 28); at2(540, 1286, () => leaf("JANUARY", "1", "1982", C.mintS)); if (L < 1) at2(540 - 200 * L, 1286 + 520 * L, () => leaf("DECEMBER", "31", t > yr - 0.05 ? "1981" : "19..", C.coral), { r: -0.7 * L, a: 1 - L * L }); [-1, 1].forEach((q) => { rect(540 + q * 180 - 13, 1256, 26, 66, "#CFC9EE", 12); }); confetti(t, nw, 540, 1300, 30, { vx: 560, vy: 900 });
  }

  // ---------- 3. 11.31 to 11.59 ----------
  function pitScene(t) {
    const A = "vo03", no = w(A, 3), la = w(A, 6); sky("#5B1B8F", "#FF7A9E", 760); [[170, 610, C.yel], [900, 600, C.mint], [540, 560, "#7FD8FF"]].forEach(([x, y, c], i) => { burst(t, Z.pit[0] + 0.25 + i * 0.2, x, y, 170, c); burst(t, Z.pit[0] + 1.3 + i * 0.25, x + 40, y + 60, 150, c); }); paving("#2B1C76", "#5A45B8");
    const dn = t > no ? 0 : 1; [["goose", 170, 1.4, 1, C.mint], ["hornbill", 500, 1.42, 1, C.yel], ["king", 900, 1.6, -1, C.coral]].forEach(([k, x, s, f, c], i) => { const j = dn * 46 * Math.abs(Math.sin(t * 7 + i)); bird(k, x, GY + 14 - j, { t, s, f, w: dn ? 0.9 + 0.8 * Math.sin(t * 14 + i) : 1.9, open: dn * 0.8, look: dn ? [0.3, -0.6] : [0.1, 1], shock: dn ? 0 : 0.5, rot: dn * 0.08 * Math.sin(t * 7 + i) }); party(x + (k === "king" ? f * 18 : f * (k === "goose" ? 40 : 30)), GY + 14 - j + (k === "king" ? 70 : k === "goose" ? -56 : 2), s, f, t, c); });
    // twenty-nine minutes that never happened
    for (let i = 0; i < 29; i++) { const c = i % 6, r = Math.floor(i / 6), x = 125 + c * 166 + (r === 4 ? 83 : 0), y = 1320 + r * 126, a = no - 0.05 + i * 0.03, k = pr(t, a, 0.28, E.back), fade = clamp(k); at2(x, y, () => { rect(-74, -50, 148, 100, mix("#4B38A8", "#33247F", fade), 20); text("11." + (31 + i), 0, 19, 52, mix(C.cream, "#8577C9", fade)); if (k > 0) line([[-58, 26], [58, -26]], C.coral, 13 * k); }, { r: 0.05 * fade * (rnd(i) - 0.5) }); }
    const hx = lerp(1240, -260, clamp((t - la + 0.35) / 1.5)); half(hx, 1890, 150, t, { run: 1, look: [-0.6, -0.2], open: 0.7 });
  }

  // ---------- 4. one country, one time ----------
  const PEN = [[100.1, 6.45], [100.35, 5.5], [100.6, 4.3], [101.3, 3.0], [102.2, 2.2], [103.4, 1.35], [104.2, 1.4], [103.5, 2.6], [103.4, 3.8], [103.1, 4.9], [102.1, 6.2], [101.1, 5.75]], BOR = [[109.6, 2.0], [110.4, 1.7], [111.2, 2.5], [112.4, 3.0], [113.3, 3.6], [114.0, 4.5], [115.0, 5.0], [115.7, 5.8], [116.8, 7.0], [117.6, 6.2], [119.1, 5.2], [118.2, 4.3], [116.2, 4.3], [115.5, 3.2], [114.8, 2.1], [113.6, 1.4], [112.1, 1.4], [110.8, 0.95], [109.8, 1.2]];
  const land = (P, dx, dy, c, o = 0) => { const q = P.map(([a, b]) => [40 + (a - 99.9) * 51.5 + dx, 990 - b * 52 + dy]); g.beginPath(); for (let i = 0; i <= q.length; i++) { const a = q[i % q.length], b = q[(i + 1) % q.length], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; i ? g.quadraticCurveTo(a[0], a[1], m[0], m[1]) : g.moveTo(m[0], m[1]); } g.closePath(); if (o) { g.strokeStyle = c; g.lineWidth = o; g.lineJoin = "round"; g.stroke(); } fill(c); };
  function mapScene(t) {
    const A = "vo04", jp = w(A, 3), one1 = w(A, 9), sb = w(A, 12), sw = w(A, 14), k = pr(t, jp + 0.1, 0.5, E.io), m = lerp(690, 720, k); sky("#0E4C8F", "#4FC1E8", 780); for (let i = 0; i < 7; i++) wave(-40, W + 40, 560 + i * 74, 6, 170, t * 1.4 + i * 2, "rgba(255,255,255,.12)", 7);
    land(PEN, 0, 12, "#0A3A70", 26); land(PEN, 0, 0, C.cream, 26); land(PEN, 0, 0, C.mint, 10); land(BOR, 0, 12, "#0A3A70", 26); land(BOR, 0, 0, C.cream, 26); land(BOR, 0, 0, t > sb ? C.yel : "#FFB573", 10); circ(144, 827, 15, "#FFF"); circ(144, 827, 10, C.coral); text("KL", 196, 842, 44, C.ink); ell(40 + 14.75 * 51.5, 990 - 4.62 * 52, 20, 12, "#CFC9EE", -0.5); if (t > sb) { const q = pr(t, sb, 0.3, E.back); tag("SABAH", 880, 640, 46, C.ink, C.yel, { s: q }); } if (t > sw - 0.05) tag("SARAWAK", 640, 780, 46, C.ink, C.yel, { s: pr(t, sw - 0.05, 0.3, E.back) });
    // the two clocks
    rect(-40, 1246, W + 80, H, "#123B78"); rect(-40, 1246, W + 80, 12, "#4FC1E8"); rect(530, 1290, 20, 520, "rgba(255,255,255,.1)", 10); const jump = 170 * Math.sin(clamp((t - jp + 0.05) / 0.62) * Math.PI), same = t > one1;
    [[285, 0], [795, 1]].forEach(([x, i]) => { clk(x, 1752, 158, t, { seed: i, hm: i ? [12, 0] : [Math.floor(m / 60), m % 60], air: i ? 0 : jump, look: [i ? -0.8 : 0.8, 0.1], arms: same ? 1 : 0.2, c: i ? [C.yel, C.yelS] : [C.mint, C.mintS], sq: i ? 0 : 0.14 * hit(t, jp + 0.57, 0.3) }); if (!i && jump > 0) ell(x, 1755, 90, 12, "rgba(20,10,60,.28)"); tag(i ? "12.00" : k > 0.5 ? "12.00" : "11.30", x, 1824, 78, i || k > 0.5 ? C.yel : C.cream, C.ink, { s: 1 + (i ? 0 : 0.15 * hit(t, jp + 0.4, 0.4)) }); });
    if (same) { const q = pr(t, one1, 0.3, E.back); tick(540, 1480, 62, q); }
  }

  // ---------- 5. seven jumps: how far the clock runs ahead of the KL sun ----------
  const YR = [["1901", 9, "+9"], ["1905", 13, "+5"], ["1933", 33, "+20"], ["1941", 43, "+10"], ["1942", 133, "+90"], ["1945", 43, "\u221290"], ["1982", 73, "+30"]];
  function sevenScene(t) {
    const A = "vo05", a0 = w(A, 1), a1 = w(A, 10), st = (a1 - a0) / 6.4, BY = 1790, top = (i) => BY - 90 - YR[i][1] * 5.4; sky("#7A1F6B", "#FF9A6E", 800); text("Number: minutes the clock moved", 540, 590, 38, C.cream, { sh: "rgba(60,5,50,.6)", d: 2 }); text("Height: how far ahead of the KL sun", 540, 640, 38, C.cream, { sh: "rgba(60,5,50,.6)", d: 2 }); rect(-40, BY, W + 80, H, "#3A0F46"); rect(-40, BY, W + 80, 12, "#C24E86");
    const u = clamp((t - a0) / st, 0, 6), n = Math.floor(u), f = E.io(clamp((u - n) * 1.25)), nx = Math.min(n + 1, 6), X = (i) => 108 + i * 144; for (let i = 0; i < 7; i++) { const on = u >= i - 0.35, y = top(i), hh = BY - y; rect(X(i) - 64, y, 128, hh, on ? (i === 6 ? C.yelS : C.coralS) : "#5E1F5E", 16); rect(X(i) - 64, y, 108, hh, on ? (i === 6 ? C.yel : C.coral) : "#6E2A6C", 16); text(YR[i][0], X(i), BY + 62, 50, on ? C.cream : "#9A5E94"); if (on) text(YR[i][2], X(i), BY - 28, 54, i === 6 ? C.ink : "#FFF"); }
    const x = lerp(X(n), X(nx), f), y0 = n === nx ? top(n) : lerp(top(n), top(nx), f), hop = n === nx ? 0 : 120 * Math.sin(f * Math.PI); clk(x, y0 - hop + 4, 78, t, { hm: [Math.floor(mod(7 + u * 3.1, 12)), mod(u * 170, 60)], air: hop > 4 ? 1 : 0, look: [0.7, n === 4 ? 1 : 0], shock: n >= 4 && n < 6 ? 0.8 : 0.1, arms: 1, sq: 0.1 * hit(t, a0 + n * st, 0.25), r: 0.12 * Math.sin(f * Math.PI) }); if (u >= 6) confetti(t, a0 + 6 * st, x, y0 - 120, 20, { vx: 380, vy: 620 });
  }

  // ---------- 6. ahead of the sun ----------
  const sun = (x, y, R, t, o = {}) => { glow(x, y, R * 2.3, "#FFE9A0", 0.6); for (let i = 0; i < 12; i++) at2(x, y, () => poly([[-R * 0.17, -R * 1.08], [R * 0.17, -R * 1.08], [0, -R * 1.42]], C.yelS), { r: (i / 12) * TAU + t * 0.5 }); circ(x, y, R, C.yelS); circ(x, y, R * 0.93, C.yel); at2(x, y + R * 0.06, () => face({ skin: C.yelS, blink: blink(t, 0.3), ...o }), { s: R / 82 }); };
  function raceScene(t) {
    const A = "vo06", mn = w(A, 4), ah = w(A, 6), k = pr(t, mn, 0.35, E.back), so = w(A, 8); sky("#2F7FD8", "#BDF0FF", 760); const sc = t * 420; for (let i = 0; i < 5; i++) cloud(mod(i * 330 - sc * 0.25, W + 500) - 220, 590 + (i % 2) * 60, 0.7, "rgba(255,255,255,.85)"); for (let i = 0; i < 9; i++) tree(mod(i * 190 - sc * 0.6, W + 340) - 150, GY - 20, 1.5 + rnd(i) * 0.8); rect(-40, GY - 26, W + 80, H, "#2FA36F"); rect(-40, GY - 4, W + 80, 96, "#E07A4B"); for (let i = 0; i < 9; i++) rect(mod(i * 170 - sc, W + 340) - 170, GY + 36, 90, 10, "#FFF", 5);
    const b = Math.abs(Math.sin(t * 11)) * 16; sun(212, GY - 74 - b, 88, t, { look: [0.9, 0], open: 0.6 + 0.4 * Math.sin(t * 9), shock: 0.2 }); [-1, 1].forEach((q) => { const kx = Math.sin(t * 22) * q * 30; line([[212 + q * 28, GY + 10 - b], [212 + q * 28 + kx, GY + 62]], C.ink, 12); line([[212 + q * 28 + kx, GY + 62], [212 + q * 28 + kx + 18, GY + 62]], C.ink, 12); }); for (let i = 0; i < 3; i++) { const u = mod(t * 1.7 + i / 3, 1); ell(120 - 60 * u, GY - 150 - i * 24 + 40 * u, 9, 14, `rgba(79,184,232,${1 - u})`, 0.7); }
    clk(862, GY + 66, 116, t, { run: 1, hm: [12, 0], look: [-0.9, 0.1], arms: 0.9 }); if (k > 0) { const X0 = 326, X1 = 716, Y = GY - 170; line([[X0, Y], [lerp(X0, X1, clamp(k)), Y]], C.ink, 12); line([[X0 + 26, Y - 24], [X0, Y], [X0 + 26, Y + 24]], C.ink, 12); line([[X1 - 26, Y - 24], [X1, Y], [X1 - 26, Y + 24]], C.ink, 12); tag("73 MIN", 521, Y, 76, C.yel, C.ink, { s: k * (1 + 0.1 * hit(t, ah, 0.4)) }); }
    // the two readings
    rect(-40, 1246, W + 80, H, "#17336E"); [["YOUR CLOCK", "12.00", C.mint, 1296, w(A, 1)], ["THE KL SUN", "10.47", C.yel, 1582, so - 0.1]].forEach(([a, b2, c, y, z], i) => { const q = pr(t, z - 0.2, 0.32, E.back), on = i ? t > z - 0.2 : 1; rect(90, y, 900, 256, "#0C1D47", 36); text(a, 330, y + 148, 62, c); if (i) sun(168, y + 52, 0.01, t); const v = on ? b2 : "--.--"; at2(765, y + 128, () => text(v, 0, 48, 142, C.cream), { s: i ? (on ? q : 1) : 1 }); });
  }

  // ---------- 7. bright at 6.30, all year ----------
  const SET = [["J", 50], ["F", 58], ["M", 55], ["A", 48], ["M", 47], ["J", 52], ["J", 57], ["A", 54], ["S", 42], ["O", 30], ["N", 27], ["D", 36]]; // minutes after 6.30 pm that the sun sets in KL, middle of each month 2027
  function brightScene(t) {
    const A = "vo07", hp = w(A, 2), sh = pr(t, hp - 0.1, 0.3, E.back); sky("#A92C5E", "#FFC27A", 960); sun(780, 690 + 6 * Math.sin(t), 100, t, { look: [-0.6, 0.1], mood: 1 }); skyline(GY + 110, "#D9655F", "#C24F55", "#FFF1C9", 51); rect(-40, GY - 6, W + 80, 60, "#7A2A50"); rect(-40, GY - 30, W + 80, 26, "#FFF1D6", 8); [0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => rect(30 + i * 146, GY - 210, 12, 190, "#FFF1D6", 5)); rect(-40, GY - 226, W + 80, 24, "#FFF1D6", 10);
    bird("hornbill", 250, GY - 12, { t, s: 1.45, look: [0.9, -0.2], w: 1.8 }); if (sh > 0) at2(300, 610, () => { rect(-190, -74, 380, 148, C.ink, 30); rect(-174, -58, 348, 116, "#2B1C76", 20); text("6.30", -22, 38, 104, C.yel); text("PM", 128, 38, 50, C.yel); }, { s: sh });
    // twelve months: the sun is still over the line
    rect(-40, 1270, W + 80, H, "#4A1546"); const LY = 1672; for (let i = 0; i < 12; i++) { const x = 90 + i * 82, k = pr(t, Z.bright[0] + 0.45 + i * 0.2, 0.4, E.back), y = LY - SET[i][1] * 5.2; if (k > 0) { rect(x - 26, lerp(LY, y, k), 52, (LY - y) * k, "rgba(255,201,60,.4)", 20); at2(x, lerp(LY, y, k), () => { circ(0, 0, 33, C.yelS); circ(0, -2, 30, C.yel); [-1, 1].forEach((q) => circ(q * 10, -5, 4.5, C.ink)); g.beginPath(); g.arc(0, 3, 9, 0.2, Math.PI - 0.2); g.strokeStyle = C.ink; g.lineWidth = 4; g.stroke(); }, { s: k }); } text(SET[i][0], x, 1750, 54, C.cream); } line([[50, LY], [1030, LY]], C.coral, 9); tag("6.30 PM", 540, 1826, 60, C.coral, "#FFF");
  }

  // ---------- 8. view it after work ----------
  function viewScene(t) {
    const A = "vo08", th = w(A, 5), wk = w(A, 7), li = w(A, 10), G = pr(t, th - 0.2, 0.8, E.io), sw = Math.sin(t * 1.2) * 14; g.fillStyle = mix("#4A52A8", "#A83E63", G); g.fillRect(-40, -40, W + 80, H + 80); halo(540, 1000, [980, 740, 520], [0.15, 0.3, 0.45].map((q) => mix(mix("#4A52A8", "#A83E63", G), mix("#8C95E0", "#FFC08A", G), q)));
    rect(500, 540, 500, 470, C.cream, 12); clip(() => box(520, 560, 460, 430, 6), () => { g.fillStyle = mix("#7FB8F5", "#FF9A6E", G); g.fillRect(500, 540, 520, 480); const sy = lerp(640, 800, G); glow(780, sy, 260, "#FFF3C8", 0.9); circ(780, sy, 74, "#FFF1C9"); skyline(1000, "#C2566E", "#A8455F", "#FFE9A8", 61, 8); }); rect(744, 560, 14, 430, C.cream); rect(520, 770, 460, 12, C.cream);
    rect(-40, GY - 4, W + 80, H, mix("#6E4A8C", "#B8623F", G)); for (let i = 0; i < 6; i++) rect(-40, GY + 130 + i * 150, W + 80, 6, "rgba(40,10,50,.16)"); // the light on the floor
    g.save(); g.globalAlpha = 0.25 + 0.6 * G; [[520, 744], [758, 980]].forEach(([a, b]) => poly([[a, GY - 2], [b, GY - 2], [b - 330 + sw, 1880], [a - 420 + sw, 1880]], "#FFD98A")); g.restore();
    bird("goose", 330, GY + 40, { t, s: 1.55, look: [0.9, -0.1], w: 1.8 }); at2(196, GY + 38, () => { rect(-62, -88, 124, 88, "#7A3B12", 12); rect(-62, -56, 124, 10, "#5A2A0C"); rect(-24, -110, 48, 30, "transparent"); g.strokeStyle = "#7A3B12"; g.lineWidth = 11; g.strokeRect(-24, -108, 48, 26); rect(-10, -62, 20, 22, C.yel, 4); }, { s: pr(t, wk, 0.3, E.back) });
    // a viewing slip and a stretching pair in the light
    const n = pr(t, Z.view[0] + 0.4, 0.4, E.back); at2(262, 1520, () => { rect(-206, -210, 420, 440, "rgba(40,10,50,.3)", 26); rect(-214, -220, 420, 440, "#FFF", 26); rect(-214, -220, 420, 108, C.coral, 26); rect(-214, -160, 420, 48, C.coral); text("VIEWING", -4, -140, 76, "#FFF"); text(t < th ? "2.00" : "6.30", -4, 36, 158, t < th ? "#B9B4DA" : C.ink, {}); text("PM", -4, 118, 70, t < th ? "#B9B4DA" : C.coral); if (t < th && t > th - 0.5) line([[-140, 30], [130, -60]], C.coral, 16); if (t > th) tick(140, 170, 50, pr(t, th + 0.15, 0.3, E.back)); }, { s: n, r: -0.05 }); bird("hornbill", 800, 1826, { t, s: 2.05, f: -1, look: [-0.7, -0.8], w: t > li ? 1.2 + 0.5 * Math.sin(t * 6) : 1.9, open: 0.6 * hit(t, li, 0.9), lid: 0.12 });
  }

  // ---------- fixed on screen ----------
  function heads(t) {
    const o = (...a) => one(t, ...a);
    if (t > F - 0.33) return o(F - 0.28, 99, "KL LOST", 124, C.cream, "30 MINUTES", C.yel, { ss: 124 });
    o(0, Z.eve[0] + 0.12, "KL LOST", 124, C.cream, "30 MINUTES", C.yel, { ss: 124, p: 0.2 * hit(t, at("vo01", 3), 0.4) });
    o(Z.eve[0] + 0.3, w("vo02", 4) - 0.03, "NEW YEAR\u2019S EVE", 104, C.cream, t < w("vo02", 3) ? null : "1981", C.yel, { ss: 124 }); o(w("vo02", 4), w("vo02", 6) - 0.05, "11.30 PM", 124, C.yel); o(w("vo02", 6), Z.pit[0] + 0.1, "SUDDENLY", 112, C.cream, t < w("vo02", 8) ? null : "MIDNIGHT", C.yel, { ss: 120 });
    o(Z.pit[0] + 0.26, w("vo03", 3) - 0.03, "HAPPY", 112, C.cream, "NEW YEAR!", C.yel, { ss: 116 }); o(w("vo03", 3), Z.map[0] + 0.1, "NOBODY GOT THE", 96, C.cream, t < w("vo03", 6) ? null : "LAST HALF HOUR", C.yel, { ss: 96 });
    o(Z.map[0] + 0.28, w("vo04", 5) - 0.03, "THE CLOCKS", 108, C.cream, t < w("vo04", 3) ? null : "JUMPED", C.yel, { ss: 120 }); o(w("vo04", 5), Z.seven[0] + 0.1, "ONE COUNTRY", 108, C.cream, t < w("vo04", 9) ? null : "ONE TIME", C.yel, { ss: 120 });
    o(Z.seven[0] + 0.26, w("vo05", 5) - 0.03, "NOT THE", 108, C.cream, t < w("vo05", 3) ? null : "FIRST JUMP", C.yel, { ss: 112 }); o(w("vo05", 5), Z.race[0] + 0.1, "OUR CLOCK MOVED", 92, C.cream, t < w("vo05", 9) ? null : "7 TIMES", C.yel, { ss: 124 });
    o(Z.race[0] + 0.28, w("vo06", 6) - 0.03, "TODAY IT RUNS", 100, C.cream, t < w("vo06", 4) ? null : "73 MINUTES", C.yel, { ss: 112 }); o(w("vo06", 6), Z.bright[0] + 0.1, "73 MINUTES", 108, C.yel, "AHEAD OF THE SUN", C.cream, { ss: 90 });
    o(Z.bright[0] + 0.26, w("vo07", 9) - 0.03, "HALF PAST SIX", 104, C.cream, t < w("vo07", 5) ? null : "STILL BRIGHT", C.yel, { ss: 104 }); o(w("vo07", 9), Z.view[0] + 0.1, "ALL YEAR", 116, C.cream, t < w("vo07", 11) ? null : "ROUND", C.yel, { ss: 124 });
    o(Z.view[0] + 0.28, w("vo08", 8) - 0.03, "VIEW YOUR HOME", 98, C.cream, t < w("vo08", 6) ? null : "AFTER WORK", C.yel, { ss: 108 }); o(w("vo08", 8), at("vo09", 0) - 0.1, "THE LIGHT", 112, C.cream, t < w("vo08", 11) ? null : "YOU\u2019LL LIVE IN", C.yel, { ss: 100 });
  }
  const NOTES = [
    [w("vo06", 4), Z.bright[0], ["KL\u2019s own sun time is GMT+6:46:46. The clock is GMT+8."]],
    [w("vo07", 5), Z.view[0], ["KL sunset: from 6.56 pm in November to 7.28 pm in February."]],
  ];

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  function world(t) {
    const S = [[Z.eve, away, eveScene, -1, 0], [Z.pit, eveScene, pitScene, 1, 0], [Z.map, pitScene, mapScene, 0, 1], [Z.seven, mapScene, sevenScene, 1, 0], [Z.race, sevenScene, raceScene, 1, 0], [Z.bright, raceScene, brightScene, 1, 0], [Z.view, brightScene, viewScene, 0, 1], [Z.home, viewScene, (q) => away(q - F), 0, -1]];
    for (const [z, a, b, dx, dy] of S) { if (t < z[0]) return a(t); if (inside(t, z)) return push(() => a(t), () => b(t), pr(t, ...z, E.io), dx, dy); }
    return away(t - F); // time below zero runs into the first frame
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
