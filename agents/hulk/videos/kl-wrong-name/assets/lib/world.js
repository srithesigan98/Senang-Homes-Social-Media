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
  // ==================== KL might have the wrong name ====================
  // A city with a name sticker -> lumpur is mud, a kuala is where rivers meet -> the small river gives the name -> so, Kuala Gombak -> a missing river -> hill, valley, swamp by bicycle -> an old sign that remembers -> where does the rain go? -> back to the sticker, loops.
  const F = Q.film, ASK = "vo09";
  const Z = { mud: [at("vo02", 0) - 0.34, 0.45], rule: [at("vo03", 0) - 0.32, 0.45], gombak: [at("vo04", 0) - 0.34, 0.45], lost: [at("vo05", 0) - 0.32, 0.45], ride: [at("vo06", 0) - 0.32, 0.45], old: [at("vo07", 0) - 0.32, 0.45], rain: [at("vo08", 0) - 0.32, 0.45], home: [at("vo09", 0) - 0.34, 0.45] };
  const w = (v, i) => at(v, i) - 0.02;
  const sky = (a, b, y = 800) => { g.fillStyle = a; g.fillRect(-40, -40, W + 80, H + 80); halo(540, y, [1200, 940, 720, 520, 340], [0.12, 0.24, 0.38, 0.54, 0.72].map((q) => mix(a, b, q))); };
  const dash = (p, c, wd, d = [20, 16], o = 0) => { g.save(); g.setLineDash(d); g.lineDashOffset = -o; line(p, c, wd); g.restore(); };
  const ring = (x, y, r, c, wd) => { g.beginPath(); g.arc(x, y, Math.max(r, 0), 0, TAU); g.strokeStyle = c; g.lineWidth = wd; g.stroke(); };
  const curve = (p, n = 14) => { const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(i - 1, 0)], b = p[i], c = p[i + 1], d = p[Math.min(i + 2, p.length - 1)]; for (let k = 0; k < n; k++) { const u = k / n, v = u * u, q = v * u; o.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * v + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * q))); } } o.push(p[p.length - 1]); return o; };
  const along = (p, u) => { const d = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1])), S = d.reduce((a, b) => a + b, 0) * clamp(u); let L = 0; for (let i = 0; i < d.length; i++) { if (L + d[i] >= S) { const k = (S - L) / (d[i] || 1); return [lerp(p[i][0], p[i + 1][0], k), lerp(p[i][1], p[i + 1][1], k), Math.atan2(p[i + 1][1] - p[i][1], p[i + 1][0] - p[i][0])]; } L += d[i]; } return [...p[p.length - 1], 0]; };
  const KLANG = ["#1B5FC2", "#2F86E8", "#8CC8FF"], GOM = ["#0F8FA6", "#2CC3D6", "#B2F5F5"], MUD = ["#5E3A1E", "#8A5A34", "#C08A56"];

  // ---------- the cast ----------
  const water = (p, wd, t, c) => { line(p, c[0], wd + 24); line(p, c[1], wd); dash(p, c[2], Math.max(7, wd * 0.07), [wd * 0.5, wd * 0.62], t * 190); const s = p.map(([x, y]) => [x + wd * 0.26, y + wd * 0.12]); dash(s, "rgba(255,255,255,.4)", Math.max(5, wd * 0.045), [wd * 0.24, wd * 0.8], t * 230 + 60); };
  const mug = (x, y, r, t, o = {}) => at2(x, y, () => face({ skin: o.skin || KLANG[1], look: [0, 0], blink: blink(t, o.seed || 0.4), ...o }), { s: (r / 100) * (o.s || 1), r: o.r || 0 });
  const boat = (x, y, s, t, o = {}) => at2(x, y + 5 * Math.sin(t * 5), () => { bird("goose", 0, -8, { t, s: 0.8, legs: false, look: [0.6, 0], w: 0.6, ...o }); poly([[-92, -34], [92, -34], [58, 26], [-58, 26]], "#E9E4FA"); poly([[-92, -34], [0, -34], [0, 26], [-58, 26]], "#FFF"); line([[-92, -34], [92, -34]], C.cream, 8); }, { s, r: 0.05 * Math.sin(t * 3.7) });
  const drop = (x, y, r, t, o = {}) => at2(x, y, () => { g.beginPath(); g.moveTo(0, -r * 1.62); g.bezierCurveTo(r * 0.36, -r * 0.94, r, -r * 0.5, r, 0.06 * r); g.arc(0, 0.06 * r, r, 0, Math.PI); g.bezierCurveTo(-r, -r * 0.5, -r * 0.36, -r * 0.94, 0, -r * 1.62); g.closePath(); fill("#2FA9F2"); ell(-r * 0.5, -r * 0.12, r * 0.13, r * 0.34, "rgba(255,255,255,.65)", 0.35); if (o.face) at2(0, r * 0.2, () => face({ skin: "#2FA9F2", blink: blink(t, 0.4), ...o.face }), { s: r / 78 }); }, { r: o.r || 0, sx: 1 + (o.sq || 0), sy: 1 - (o.sq || 0) });
  const board = (x, y, a, b, c, o = {}) => at2(x, y, () => { rect(-a / 2, -b / 2 + 14, a, b, "rgba(15,5,45,.35)", 30); rect(-a / 2, -b / 2, a, b, c, 30); g.beginPath(); g.roundRect(-a / 2 + 16, -b / 2 + 16, a - 32, b - 32, 20); g.strokeStyle = "#FFF"; g.lineWidth = 8; g.stroke(); if (o.fn) o.fn(); }, { r: o.r || 0, s: o.s == null ? 1 : o.s });

  // ---------- 1. the city and its sticker ----------
  function badge(t) { // below zero it is the end of the film
    const q = hit(t, w("vo01", 4), 0.8), sh = 5 * q * Math.sin(t * 50); sky("#3E1FA8", "#FF9FC0", 860); g.save(); g.globalAlpha *= 0.4; skyline(GY + 10, "#6B3FD0", "#4E2BB0", "#FFD98A", 4); g.restore(); cloud(150, 640, 0.6, "#FFD3E2"); cloud(950, 590, 0.5, "#FFD3E2"); ground(["#8E57E6", "#7A45D6", "#6A38C6", "#5B2DB4"]);
    // the city: two neighbours and one in the middle with spires
    flats(300, GY + 12, 236, 300, { k: "mint", look: [0.7, 0.75], mood: 0.6 - q, blink: blink(t, 1.2) }); flats(790, GY + 12, 236, 330, { k: "mint", look: [-0.7, 0.75], mood: 0.6 - q, blink: blink(t, 2.1) }); [-24, 24].forEach((x) => { line([[540 + x, 560], [540 + x, 522]], C.creamS, 12); circ(540 + x, 516, 9, C.yel); });
    flats(540, GY + 20, 330, 430, { k: "cream", look: [0.15 * Math.sin(t * 2), 1], shock: 0.7 * q, mood: -0.5, open: 0.6 * q, blink: blink(t, 0.4) });
    // hands and the sticker
    line([[382, 900], [226, 1010], [196, 1262]], C.creamS, 34); line([[698, 900], [860, 1010], [890, 1262]], C.creamS, 34);
    at2(540 + sh, 1500, () => { rect(-440, -246, 880, 520, "rgba(20,5,50,.4)", 44); rect(-440, -262, 880, 520, C.coral, 44); text("HELLO, MY NAME IS", 0, -170, 72, "#FFF", { sh: C.coralS }); rect(-408, -128, 816, 316, "#FFF", 14); text("Kuala Lumpur", 0, 62, 122, C.ink); line([[-344, 100], [-120, 92], [120, 104], [344, 94]], C.coral, 10);
      poly([[440, 258], [440, 258 - 130 - 14 * Math.sin(t * 3)], [310 - 14 * Math.sin(t * 3), 258]], mix("#5B2DB4", "#2A1260", 0.2)); poly([[440, 258 - 130 - 14 * Math.sin(t * 3)], [310 - 14 * Math.sin(t * 3), 258], [326, 146]], "#FFE3DE"); }, { r: -0.025 + 0.012 * Math.sin(t * 2.4), s: 1 + 0.03 * q });
    circ(196, 1262, 26, C.cream); circ(890, 1262, 26, C.cream); at2(900, 1330, () => { circ(0, 8, 92, "rgba(20,5,50,.4)"); circ(0, 0, 92, C.yel); text("?", 0, 48, 138, C.ink); }, { s: 1 + 0.07 * Math.sin(t * 5) + 0.25 * q, r: 0.14 * Math.sin(t * 3.3) });
  }

  // the two rivers from above; small = the one that joins
  const BIG = curve([[1130, 1250], [900, 1330], [690, 1480], [560, 1600], [470, 1740], [430, 1980]]), SMALL = curve([[-50, 1290], [150, 1330], [330, 1430], [560, 1600]]);
  const land = (y, c = ["#3FB57A", "#349C69", "#6BD79C"]) => { rect(-40, y, W + 80, H - y + 60, c[0]); for (let i = 0; i < 26; i++) { const x = rnd(i * 7 + 2) * W, q = y + 60 + rnd(i * 5 + 1) * (H - y); circ(x, q + 5, 24 + rnd(i) * 14, c[1]); circ(x - 4, q, 20 + rnd(i) * 12, c[2]); } };

  // ---------- 2. mud, and two rivers ----------
  function mudScene(t) {
    const A = "vo02", md = w(A, 2), ku = w(A, 5), tw = w(A, 8), me = w(A, 10), sp = hit(t, md, 0.9), dirty = t > md; sky("#F08A24", "#FFF0B8", 780); cloud(200, 600, 0.55, "#FFF6E3"); cloud(880, 560, 0.6, "#FFF6E3"); for (let i = 0; i < 7; i++) tree(40 + i * 170, 916 + 10 * (i % 2), 1.5 + rnd(i) * 0.5);
    // goose up to the belly
    at2(330, 1056 + 6 * Math.sin(t * 3), () => { bird("goose", 0, 0, { t, s: 1.72, legs: false, look: dirty ? [0.3, 0.8] : [0.8, 0.2], shock: dirty ? 0.9 * sp : 0, lid: dirty && sp < 0.2 ? 0.4 : 0, w: 0.4 + 0.5 * Math.sin(t * 9) }); if (dirty) [[30, -350, 24], [-6, -250, 20], [66, -316, 15], [-60, -150, 28], [24, -170, 20], [-18, -330, 13]].forEach(([x, y, r]) => { circ(x, y, r, MUD[1]); ell(x, y + r, r * 0.42, r * 0.9, MUD[1]); }); });
    // the mud itself, with a grin
    g.beginPath(); g.moveTo(-40, 960); for (let x = -40; x <= W + 40; x += 30) g.lineTo(x, 946 + 9 * Math.sin(x * 0.02 + t * 2)); g.lineTo(W + 40, 1240); g.lineTo(-40, 1240); g.closePath(); fill(MUD[1]); const ry = 900 - 34 * sp; g.beginPath(); g.moveTo(560, 960); g.bezierCurveTo(600, ry - 170, 960, ry - 190, 1010, 960); g.closePath(); fill(MUD[1]); ell(720, ry - 82, 44, 15, MUD[2], -0.3); mug(784, ry - 8, 122, t, { skin: MUD[1], look: [-0.8, 0.1], mood: 1.4, open: 0.8 * sp, seed: 1.3 }); for (let i = 0; i < 9; i++) { const u = mod(t * 0.7 + i / 9, 1); circ(60 + i * 122, 1010 + 30 * (i % 3), 15 * Math.sin(u * Math.PI), MUD[2]); }
    if (t > md && t < md + 0.8) for (let i = 0; i < 14; i++) { const u = t - md, a = -Math.PI * (0.1 + 0.8 * rnd(i)); circ(480 + Math.cos(a) * 620 * u, 900 + Math.sin(a) * 760 * u + 1100 * u * u, 9 + rnd(i * 3) * 15, MUD[1]); }
    if (t > w(A, 0) - 0.05) tag("LUMPUR = MUD", 760, 636, 66, C.cream, MUD[0], { s: pr(t, md - 0.05, 0.3, E.back), r: 0.03 });
    // from above
    land(1100); rect(-40, 1086, W + 80, 20, "#2C8759"); const n1 = pr(t, tw, 0.3, E.back), n2 = pr(t, tw + 0.24, 0.3, E.back), mk = pr(t, me - 0.03, 0.35, E.back); water(SMALL, 74, t, GOM); water(BIG, 132, t, KLANG); if (mk > 0) { ring(560, 1600, 118 * (1 + 0.5 * mod(t * 1.2, 1)), `rgba(255,201,60,${1 - mod(t * 1.2, 1)})`, 14); }
    [[170, 1326, n1, "1"], [880, 1352, n2, "2"]].forEach(([x, y, k, s]) => { if (k > 0) at2(x, y, () => { circ(0, 6, 62, "rgba(10,20,60,.35)"); circ(0, 0, 62, "#FFF"); text(s, 0, 29, 84, C.ink); }, { s: k }); });
    const kp = pr(t, ku, 0.35, E.back); if (kp > 0) at2(560, 1600, () => { poly([[-46, -64], [46, -64], [0, 0]], C.coralS); rect(-196, -190, 392, 138, C.coral, 34); text("KUALA", 0, -92, 104, "#FFF", { sh: C.coralS }); }, { s: kp * (1 + 0.14 * hit(t, me, 0.5)) }); else at2(560, 1600, () => { circ(0, 0, 40, C.yel); circ(0, 0, 18, "#FFF"); }, { s: 1 + 0.2 * Math.sin(t * 6) });
  }

  // ---------- 3. the small river gives the name ----------
  const B3 = curve([[1100, 470], [960, 640], [850, 860], [730, 1080], [610, 1330], [560, 1500], [500, 1700], [480, 1990]]), S3 = curve([[-60, 700], [130, 780], [230, 960], [250, 1160], [330, 1360], [560, 1500]]);
  function ruleScene(t) {
    const A = "vo03", nm = w(A, 6), sm = w(A, 9), jo = w(A, 14), on = w(A, 12), J = hit(t, jo, 0.9); land(-60, ["#2F9F74", "#278A63", "#58CF9A"]); rect(-40, -60, W + 80, 560, "rgba(10,40,60,.42)"); g.fillStyle = "rgba(10,40,60,.14)"; g.fillRect(-40, 500, W + 80, 40);
    water(S3, 104, t, GOM); water(B3, 230, t, KLANG); mug(872, 800, 200, t, { skin: KLANG[1], look: [t > sm ? -0.9 : -0.2, 0.1], mood: t > sm ? -0.9 : 0.8, lid: 0.35, seed: 0.9 }); at2(872, 838, () => { [-1, 1].forEach((q) => ell(q * 30, 0, 40, 15, "#FFF", q * 0.3)); });
    text("BIG", 872, 950, 74, "#FFF", { sh: KLANG[0] }); const hop = 1 + 0.35 * hit(t, sm, 0.5) + 0.05 * Math.sin(t * 7); mug(170, 850, 116 * hop, t, { skin: GOM[1], look: [0.8, 0.1], mood: 1.4, open: t > sm ? 0.6 : 0, seed: 0.2 }); if (t > sm - 0.05) tag("SMALL", 214, 700, 70, C.yel, C.ink, { s: pr(t, sm - 0.05, 0.3, E.back), r: -0.06 });
    // goose sails down the small one
    const u = clamp((t - Z.rule[0]) / (jo - Z.rule[0])), [bx, by] = along(S3, lerp(0.42, 0.97, E.io(u))), dr = t > jo ? 90 * pr(t, jo, 1, E.lin) : 0; boat(bx - dr * 0.3, by + dr, 1.05, t, { open: t > jo ? 0.6 : 0, w: t > jo ? -0.8 + 0.4 * Math.sin(t * 16) : 0.6 });
    if (J > 0.02) { ring(560, 1500, 90 + 240 * (1 - J), `rgba(255,255,255,${J})`, 16); for (let i = 0; i < 12; i++) { const k = t - jo, a = -Math.PI * (0.08 + 0.84 * (i / 11)); circ(560 + Math.cos(a) * 460 * k, 1500 + Math.sin(a) * 620 * k + 1000 * k * k, 12 * J + 3, "#D8F7FF"); } }
    // the signpost at the join
    const big = pr(t, nm, 0.3, E.back), sl = pr(t, sm + 0.3, 0.3, E.back); rect(806, 1660, 30, 280, "#7A3B12", 6); board(820, 1500, 440, 350, "#0E8A5F", { r: 0.02, s: 1 + 0.05 * hit(t, sm + 0.42, 0.4), fn: () => { text("KUALA", 0, -46, 108, "#FFF"); rect(-176, -6, 352, 132, "rgba(255,255,255,.2)", 18); if (sl < 0.5) text("?", 0, 100, 122, C.yel); if (sl > 0) at2(0, 60, () => { rect(-186, -72, 372, 144, C.yel, 18); text("SMALL ONE", 0, 22, 62, C.ink); }, { s: sl, r: -0.04 }); } });
  }

  // ---------- 4. so, Kuala Gombak ----------
  const G4 = curve([[-50, 690], [160, 740], [250, 850], [420, 930], [540, 1010]]), K4 = curve([[1130, 660], [930, 740], [830, 850], [670, 930], [540, 1010]]);
  function gombakScene(t) {
    const A = "vo04", go = w(A, 3), ci = w(A, 6), ku = w(A, 10), sl = w(A, 11), S = pr(t, sl - 0.06, 0.22, E.in), H1 = hit(t, sl + 0.12, 0.7); sky("#0C7FA8", "#C6FFF1", 760); [[150, 420], [500, 520], [900, 460]].forEach(([x, r], i) => circ(x, 700 + r * 0.55, r * 0.62, ["#2C9B86", "#35AE95", "#2C9B86"][i])); g.save(); g.beginPath(); g.rect(-40, 690, W + 80, 1300); g.clip(); land(690, ["#4CC08A", "#3DA876", "#7BE0AE"]); g.restore();
    water(curve([[540, 1010], [500, 1100], [560, 1240], [540, 1960]]), 220, t, KLANG); water(G4, 78, t, GOM); water(K4, 138, t, KLANG);
    // the city in the fork
    skyline(812, "#7FD6E8", "#5DBBD2", "#FFE08A", 7, 0); [[420, 820, 120, 210, "mint", 1.1], [668, 822, 120, 190, "mint", 2]].forEach(([x, y, a, b, k, s]) => flats(x, y, a, b, { k, look: [0, 0.4], mood: 1, blink: blink(t, s) })); flats(544, 866, 176, 286, { k: "cream", look: [0.2 * Math.sin(t * 3), 0.9], shock: 0.8 * H1, open: t > sl ? 0.7 : 0, mood: 0.6, blink: blink(t, 0.4), sq: 0.05 * H1 });
    mug(186, 790, 84 * (1 + 0.3 * hit(t, go, 0.5)), t, { skin: GOM[1], look: [0.6, 0.2], mood: 1.4, seed: 0.3 }); mug(890, 806, 104, t, { skin: KLANG[1], look: [-0.6, 0.2], lid: 0.3, mood: t > sl ? -0.6 : 0.7, seed: 1.8 });
    if (t > go - 0.05) tag("GOMBAK", 214, 640, 70, C.yel, C.ink, { s: pr(t, go - 0.05, 0.3, E.back), r: -0.04 }); tag("KLANG", 890, 632, 62, C.cream, KLANG[0], { r: 0.04 });
    // the road sign
    const wob = 0.03 * H1 * Math.sin(t * 40); [250, 830].forEach((x) => rect(x - 20, 1560, 40, 400, "#8E97C8", 6)); board(540, 1500, 900, 540, "#0E8A5F", { r: wob, s: 1 + 0.03 * hit(t, ci, 0.4), fn: () => { text("KUALA", 0, -62, 196, "#FFF"); text("LUMPUR", 0, 166, 196, "#FFF"); if (S > 0) at2(0, lerp(-900, 98, S), () => { rect(-404, -108, 808, 232, "rgba(10,5,40,.4)", 18); rect(-404, -120, 808, 232, C.yel, 18); rect(-404, -120, 808, 30, C.yelL, 14); text("GOMBAK", 0, 66, 180, C.ink); [[-376, -90], [376, -90], [-376, 82], [376, 82]].forEach(([x, y]) => circ(x, y, 13, C.yelS)); }, { r: -0.03 }); } });
    if (S >= 1 && H1 > 0.03) for (let i = 0; i < 16; i++) { const k = t - sl - 0.12, a = (i / 16) * TAU; circ(540 + Math.cos(a) * (420 + 260 * k), 1600 + Math.sin(a) * (120 + 260 * k), 20 * H1, "rgba(255,246,227,.8)"); }
  }

  // ---------- 5. a river nobody can find ----------
  function lostScene(t) {
    const A = "vo05", nb = w(A, 3), mb = w(A, 9), ri = w(A, 10), su = w(A, 12), R = pr(t, ri - 0.05, 0.45, E.back), N = pr(t, su - 0.03, 0.3, E.back); rect(-40, -40, W + 80, H + 80, "#17355E"); halo(540, 780, [860, 620, 400], ["#1E4474", "#28568E", "#3569A8"]); for (let i = 0; i < 6; i++) { const x = 90 + i * 180; rect(x, 520, 8, 560, "rgba(10,20,60,.18)"); } rect(-40, GY + 4, W + 80, H, "#0F2446"); rect(-40, GY + 4, W + 80, 16, "#3569A8"); poly([[540, 380], [240, GY + 4], [840, GY + 4]], "rgba(255,240,190,.10)");
    // the detective
    const lk = Math.sin(t * 2.2); bird("hornbill", 300, GY + 8, { t, s: 1.85, look: [0.8, 0.5 * lk], w: 0.2 }); at2(300, GY + 8, () => { at2(4, -176, () => { rect(-64, -10, 124, 18, "#7A4A22", 8); g.beginPath(); g.moveTo(-42, -8); g.quadraticCurveTo(-40, -58, 0, -58); g.quadraticCurveTo(38, -58, 40, -8); g.closePath(); fill("#A9693A"); rect(-42, -24, 82, 14, "#5E3A1E"); }, { r: -0.05 }); }, { s: 1.85 }); at2(560 + 26 * lk, 800 + 14 * Math.cos(t * 2.2), () => { rect(-13, 62, 26, 130, "#7A3B12", 12); circ(0, 0, 76, C.cream); circ(0, 0, 60, "#9ADCF7"); text("?", 0, 34, 96, C.ink); poly([[-40, -30], [-20, -48], [-46, 6]], "rgba(255,255,255,.7)"); }, { r: 0.5 + 0.1 * lk });
    // nobody knows
    const sg = pr(t, nb, 0.3, E.back); bird("king", 850, GY + 8, { t, s: 1.75, f: -1, look: [0.7, -0.2], w: lerp(1.9, 0.1 + 0.2 * Math.sin(t * 8), sg), mood: 0 }); [[700, 620, 90, -0.2], [856, 560, 120, 0.05], [990, 650, 84, 0.25]].forEach(([x, y, s, r], i) => { const k = pr(t, nb + i * 0.16, 0.3, E.back); if (k > 0) at2(x, y + 8 * Math.sin(t * 3 + i), () => text("?", 0, 0, s, C.yel, { sh: C.ink }), { s: k, r }); });
    // the poster
    at2(540, 1540, () => { rect(-330, -316, 676, 650, "rgba(5,10,40,.45)", 10); rect(-340, -330, 676, 650, "#F7E6C0", 10); [[-300, -330, -0.5], [300, -330, 0.5]].forEach(([x, y, r]) => at2(x, y, () => rect(-60, -20, 120, 40, "rgba(255,255,255,.55)", 4), { r })); text("MISSING", 0, -206, 126, C.coralS); rect(-290, -170, 576, 330, "#CFE8D8", 12); clip(() => box(-290, -170, 576, 330, 12), () => { const p = curve([[-330, -60], [-160, -120 + 14 * Math.sin(t * 2)], [0, 0], [150, 90 + 14 * Math.sin(t * 2 + 1)], [330, 20]]); if (R <= 0) { line(p, "#9FC4B0", 130); dash(p, "#6E9C86", 9, [30, 24], t * 60); text("?", 0, 58, 190, "#6E9C86"); } else { line(p, "#A9CDBA", 130); g.save(); g.globalAlpha *= clamp(R); water(p, 118 * Math.min(R, 1.1), t, MUD); g.restore(); mug(0, 0, 130 * R, t, { skin: MUD[1], look: [0.5 * Math.sin(t * 2.4), 0], mood: -0.6, open: 0.25, seed: 0.5 }); } });
      if (N > 0) at2(0, 238, () => text("SUNGAI LUMPUR?", 0, 26, 74, C.ink), { s: N }); else if (t > mb) text(".  .  .", 0, 256, 90, "#B99E6A"); else text("NAME?", 0, 264, 74, "#B99E6A"); }, { r: 0.02 + 0.012 * Math.sin(t * 2), s: 1 + 0.04 * hit(t, ri, 0.5) });
  }

  // ---------- 6. hill, valley, swamp ----------
  const PT = [[-900, 1130], [200, 1080], [1000, 880], [1960, 1590], [2560, 1470], [2700, 1500], [4200, 1500]], Yt = (x) => { for (let i = 0; i < PT.length - 1; i++) if (x <= PT[i + 1][0]) { const k = clamp((x - PT[i][0]) / (PT[i + 1][0] - PT[i][0])); return lerp(PT[i][1], PT[i + 1][1], (1 - Math.cos(k * Math.PI)) / 2); } return PT[PT.length - 1][1]; };
  const cycle = (x, y, s, r, t, o = {}) => at2(x, y, () => { const sp = o.sp || 0; [-66, 66].forEach((q) => { circ(q, -42, 42, C.ink); circ(q, -42, 32, "#CFC9EE"); for (let i = 0; i < 3; i++) { const a = sp + (i / 3) * Math.PI; line([[q - Math.cos(a) * 30, -42 - Math.sin(a) * 30], [q + Math.cos(a) * 30, -42 + Math.sin(a) * 30]], "#FFF", 4); } circ(q, -42, 8, C.ink); }); line([[-66, -42], [-24, -104], [42, -104], [66, -42]], C.coral, 12); line([[-24, -104], [4, -42], [42, -104]], C.coral, 12); line([[-66, -42], [4, -42]], C.coral, 12); line([[-24, -104], [-28, -124]], C.ink, 9); line([[42, -104], [38, -146], [58, -152]], C.ink, 9); bird("goose", -20, -92, { t, s: 1.12, legs: false, w: 0.7, ...o }); line([[-6, -98], [4 + 14 * Math.cos(sp), -42 + 14 * Math.sin(sp)]], C.bill, 9); }, { s, r });
  function rideScene(t) {
    const A = "vo06", tb = w(A, 6), th = w(A, 8), tl = w(A, 9), tv = w(A, 11), tp = w(A, 13), ts = w(A, 14), X = keys(t, [[0, 120], [Z.ride[0], 860, tb + 0.35 - Z.ride[0]], [tb + 0.4, 1000, th - tb - 0.2], [th + 0.12, 1980, tv - th - 0.02], [tv + 0.14, 2700, ts - tv - 0.1], [ts + 0.06, 2790, 0.5]], E.lin), wet = t > ts, S = hit(t, ts, 0.9), cam = X - 400, y0 = Yt(X), sl = (Yt(X + 40) - Yt(X - 40)) / 80; sky("#3A6FE0", "#D8F3FF", 900);
    for (let i = 0; i < 9; i++) cloud(mod(i * 420 - cam * 0.12, 3780) - 400, 540 + 130 * rnd(i * 3), 0.45 + 0.3 * rnd(i), "#FFF"); at2(-cam * 0.25, 0, () => { for (let i = 0; i < 10; i++) circ(i * 330 - 100, 1480 + 40 * (i % 2), 400 + 60 * (i % 3), i % 2 ? "#7FA8F0" : "#8DB6F6"); }); at2(-cam * 0.5, 0, () => { for (let i = 0; i < 12; i++) circ(i * 300 - 200, 1860 + 60 * (i % 2), 460 + 70 * (i % 3), i % 2 ? "#4FB7B8" : "#5CC6C2"); });
    at2(-cam, 0, () => { // the land
      const x0 = cam - 60, x1 = cam + W + 60, top = (d) => { g.beginPath(); g.moveTo(x0, H + 60); for (let x = x0; x <= x1; x += 20) g.lineTo(x, Yt(x) + d); g.lineTo(x1, H + 60); g.closePath(); };
      [[260, 1], [640, 1.4], [1330, 1.3], [1560, 1.6], [2330, 1.5], [2480, 1.2]].forEach(([x, s]) => tree(x, Yt(x) + 6, s * 1.3)); house(420, Yt(420) + 6, 1.5); house(1780, Yt(1780) + 8, 1.4, "#D6FFF0"); if (x0 < 2700) house(2210, Yt(2210) + 8, 1.5, "#FFE08A");
      top(0); fill("#5CD39A"); top(34); fill("#38B27A"); top(150); fill("#2C9468"); top(330); fill("#237A57"); for (let i = 0; i < 60; i++) { const x = -200 + i * 75; if (x > x0 && x < x1) ell(x, Yt(x) + 210 + rnd(i) * 420, 16, 9, "rgba(255,255,255,.10)", rnd(i) * 3); }
      // the swamp
      g.beginPath(); g.moveTo(2600, 1500); g.lineTo(4300, 1500); g.lineTo(4300, 1990); g.lineTo(2760, 1990); g.quadraticCurveTo(2640, 1640, 2600, 1500); g.closePath(); fill("#3E6B3A"); [3010, 3190, 3330].forEach((x, i) => { line([[x, 1520], [x - 10, 1330 - 30 * i]], "#2E7D4F", 11); ell(x - 11, 1316 - 30 * i, 13, 42, "#7A3B12"); line([[x + 16, 1520], [x + 34, 1390]], "#3FA36A", 9); });
      const sg = (s, x, k, h) => { if (k <= 0) return; const y = Yt(x); at2(x, y, () => { rect(-11, -h, 22, h + 10, "#7A3B12", 5); tag(s, 0, -h, 88, C.yel, C.ink, {}); }, { s: k }); };
      sg("BUKIT", 1262, pr(t, tb - 0.05, 0.3, E.back), 220); sg("LEMBAH", 2262, pr(t, tl - 0.05, 0.3, E.back), 250); sg("PAYA", 3130, pr(t, tp - 0.05, 0.3, E.back), 330);
      cycle(X, y0 + (wet ? 96 * pr(t, ts, 0.5, E.back) : 2), 1.42, Math.atan(sl) + (wet ? 0.12 : 0), t, { sp: X * 0.018, look: wet ? [0.2, -0.6] : [0.8, 0.1], shock: t > th + 0.1 && t < tv ? 0.8 : S, open: t > th && t < tv + 0.2 ? 0.8 : 0.9 * S, w: t > th && t < tv ? -0.9 + 0.3 * Math.sin(t * 22) : 0.7 });
      g.beginPath(); g.moveTo(2622, 1552); for (let x = 2622; x <= 4300; x += 24) g.lineTo(x, 1546 + 9 * Math.sin(x * 0.02 + t * 3) + 24 * S * Math.sin(x * 0.03 + t * 14)); g.lineTo(4300, 1990); g.lineTo(2770, 1990); g.quadraticCurveTo(2660, 1700, 2622, 1552); g.closePath(); fill("#6E9A3C"); [[2960, 1620, 1], [3080, 1790, 1.4], [3240, 1660, 1.1], [2860, 1800, 1]].forEach(([x, y, s], i) => { ell(x, y + 5 * Math.sin(t * 2 + i), 66 * s, 22 * s, "#4E7A2C"); ell(x, y - 4 + 5 * Math.sin(t * 2 + i), 62 * s, 19 * s, "#9CCB55"); });
      at2(3080, 1770 + 7 * Math.sin(t * 2 + 1) - 90 * S, () => { ell(0, 0, 58, 40, "#2FA36F"); [-1, 1].forEach((q) => { circ(q * 28, -40, 25, "#2FA36F"); eye(q * 28, -42, 19, { look: [-0.8, -0.4], shock: S, lid: 0, blink: blink(t, 0.8) }, "#2FA36F"); }); g.beginPath(); g.moveTo(-26, -2); g.quadraticCurveTo(0, 20, 26, -2); g.strokeStyle = C.ink; g.lineWidth = 6; g.lineCap = "round"; g.stroke(); });
      if (wet && S > 0.01) for (let i = 0; i < 18; i++) { const k = t - ts, a = -Math.PI * (0.06 + 0.88 * (i / 17)); circ(X + Math.cos(a) * 560 * k, 1530 + Math.sin(a) * (700 + 300 * rnd(i)) * k + 1200 * k * k, 9 + 13 * rnd(i * 3), i % 2 ? "#9CCB55" : "#6E9A3C"); }
    });
    const ad = pr(t, w(A, 1) - 0.05, 0.3, E.back) * (1 - pr(t, tb - 0.25, 0.2, E.in)); if (ad > 0) at2(790, 700, () => { rect(-196, -112, 400, 240, "rgba(15,5,45,.35)", 14); rect(-204, -126, 400, 240, "#FFF6E3", 14); line([[-196, -118], [-4, 12], [188, -118]], C.creamS, 9); rect(-170, 34, 210, 18, "#CDB894", 8); rect(-170, 66, 150, 18, "#CDB894", 8); at2(140, 60, () => { rect(-34, -40, 68, 76, C.coral, 6); house(0, 26, 0.5); }); }, { s: ad, r: 0.06 * Math.sin(t * 4) });
  }

  // ---------- 7. the old sign remembers ----------
  function oldScene(t) {
    const A = "vo07", od = w(A, 3), co = w(A, 6), re = w(A, 8), la = w(A, 10), M = pr(t, re - 0.05, 0.6, E.io), k = [Z.old[0] - 1, w(A, 1) + 0.12, od + 0.12, co]; sky("#B8407E", "#FFD7A8", 820); circ(180, 620, 74, "#FFF3C4"); cloud(870, 560, 0.6, "#FFE3D0");
    // the same spot, through the years
    const out = (i) => (i < 3 ? 1 - pr(t, k[i + 1] - 0.1, 0.18, E.in) : 1), G = [() => { [[600, 2.6], [760, 3.4], [930, 2.8]].forEach(([x, s]) => tree(x, 0, s, "#2FA36F", "#1F7F58")); }, () => { at2(770, 0, () => { [-120, 0, 120].forEach((x) => rect(x - 9, -70, 18, 72, "#7A3B12", 3)); rect(-160, -196, 320, 132, "#C97A45", 6); for (let i = 0; i < 5; i++) rect(-160, -180 + i * 25, 320, 4, "rgba(80,30,10,.25)"); poly([[-200, -190], [200, -190], [120, -300], [-120, -300]], "#7A3B12"); rect(-40, -160, 80, 96, "#5E2A10", 4); }, { s: 1.15 }); tree(570, 0, 2); }, () => { [0, 1, 2].forEach((i) => at2(610 + i * 160, 0, () => { const c = ["#FFE08A", "#8CEBCB", "#FFB3A1"][i]; rect(-78, -300, 156, 300, c, 4); rect(-78, -150, 156, 22, "#B5502F"); poly([[-86, -296], [86, -296], [70, -338], [-70, -338]], "#B5502F"); [-42, 0, 42].forEach((x) => rect(x - 15, -262, 30, 84, "#2B2F73", 12)); rect(-58, -122, 116, 122, "rgba(27,17,71,.65)", 4); })); }, () => { flats(660, 0, 230, 340, { k: "mint", look: [-0.8, 0.2], mood: 1, blink: blink(t, 1.4) }); flats(890, 0, 250, 430, { k: "cream", look: [-0.8, 0.2], mood: 1, open: 0.2, blink: blink(t, 0.4) }); }];
    rect(-40, GY, W + 80, H, "#4B2A63"); rect(-40, GY, W + 80, 30, "#5CD39A"); rect(-40, GY + 28, W + 80, 14, "#38B27A"); G.forEach((f, i) => { const a = pr(t, k[i], 0.3, E.back) * out(i); if (a > 0.01) at2(770, GY + 6, () => at2(-770, 0, f), { sx: 0.7 + 0.3 * a, sy: a }); });
    // down there: what was here first
    rect(-40, 1200, W + 80, 120, "#5B3676"); for (let i = 0; i < 24; i++) ell(rnd(i + 3) * W, 1080 + rnd(i * 5) * 260, 18, 11, "rgba(255,255,255,.09)", rnd(i) * 3); g.beginPath(); g.moveTo(-40, 1420); for (let x = -40; x <= W + 40; x += 30) g.lineTo(x, 1400 + 26 * Math.sin(x * 0.008 + 1)); g.lineTo(W + 40, H + 40); g.lineTo(-40, H + 40); g.closePath(); fill("#38204F"); const wc = mix("#4C3C70", "#6E9A3C", M), wl = mix("#5E4C86", "#9CCB55", M); g.beginPath(); g.ellipse(620, 1660, 430, 190, 0, 0, TAU); fill(mix("#2C1840", "#28522F", M)); clip(() => { g.beginPath(); g.ellipse(620, 1660, 408, 170, 0, 0, TAU); }, () => { if (M > 0) glow(620, 1560, 420, "#E9FF9A", 0.45 * M); wave(180, 1060, 1690, 9, 170, t * 2.4, wc, 8); rect(180, 1692, 900, 240, wc); [[430, 1740, 1.1], [840, 1764, 1.2]].forEach(([x, y, s]) => ell(x, y + 4 * Math.sin(t * 2 + x), 64 * s, 20 * s, wl)); [340, 910, 950].forEach((x, i) => { line([[x, 1700], [x + 8 * Math.sin(t * 1.6 + i), 1560 + 20 * i]], wl, 10); ell(x + 8 * Math.sin(t * 1.6 + i), 1548 + 20 * i, 12, 34, mix("#6A4A7E", "#A9572A", M)); }); });
    const fy = 1690 - 22 * hit(t, la, 0.5); at2(620, fy, () => { const c = mix("#5E4C86", "#2FA36F", M); ell(0, 8, 100, 66, c); [-1, 1].forEach((q) => { circ(q * 48, -56, 42, c); eye(q * 48, -58, 32, { look: [-0.5, -0.7], shock: 0.5 * hit(t, la, 0.6), lid: 1 - M, blink: M < 0.5 ? 1 : blink(t, 0.7) }, c); }); g.beginPath(); g.moveTo(-46, 6); g.quadraticCurveTo(0, 6 + 30 * M, 46, 6); g.strokeStyle = C.ink; g.lineWidth = 9; g.lineCap = "round"; g.stroke(); }); if (M < 0.4) ["z", "z", "Z"].forEach((s, i) => { const u = mod(t * 0.6 + i / 3, 1); at2(740 + 40 * u, 1590 - 110 * u, () => text(s, 0, 0, 50 + 16 * i, "#B9A6DC"), { a: Math.sin(u * Math.PI) * (1 - M * 2) }); });
    // the sign, older than all of them
    const nod = 0.02 * Math.sin(t * 2.6) + 0.05 * hit(t, od, 0.6); g.beginPath(); g.moveTo(226, 900); g.lineTo(294, 900); g.lineTo(284, 1400); g.lineTo(236, 1400); g.closePath(); fill("#7A3B12"); rect(232, 900, 18, 480, "#A9572A"); [[-1, 150, 1500], [-1, 60, 1390], [1, 350, 1560], [1, 430, 1470]].forEach(([q, x, y]) => line(curve([[260, 1330], [260 + q * 40, 1400], [x, y]]), "#7A3B12", 20)); line(curve([[262, 1360], [290, 1500], [400, 1650]]), M > 0.3 ? "#9CCB55" : "#7A3B12", 18); at2(262, 830, () => { rect(-214, -196, 436, 380, "rgba(30,5,40,.35)", 26); rect(-220, -208, 436, 380, "#A9572A", 26); rect(-204, -192, 404, 348, "#C97A45", 18); rect(-204, -192, 404, 16, "#E59A60", 8); at2(0, -52, () => face({ skin: "#C97A45", look: M > 0.4 ? [0.6, 0.9] : [0.9, 0], lid: 0.3, blink: blink(t, 0.4), mood: 1 }), { s: 1.5 }); [-1, 1].forEach((q) => { ell(q * 44, -16, 52, 19, "#FFF", q * 0.32); line([[q * 66, -128], [q * 20, -112]], "#FFF", 15); }); text("PAYA", 0, 120, 112, C.cream, { sh: "#7A3B12" }); }, { r: nod });
  }

  // ---------- 8. read the name, ask about the rain ----------
  function rainScene(t) {
    const A = "vo08", rd = w(A, 5), nm = w(A, 7), ak = w(A, 10), ra = w(A, 14), go = w(A, 15), R = pr(t, ak, 0.5, E.io), Sl = pr(t, go + 0.12, 0.6, E.in); sky(mix("#1E8FD0", "#3C4E86", R), mix("#D8F9FF", "#9FB6DE", R), 760); [[150, 580, 0.7], [470, 540, 0.8], [830, 570, 0.75], [1010, 620, 0.6]].forEach(([x, y, s]) => cloud(x, lerp(y - 60, y, R), s * (1 + 0.25 * R), mix("#FFFFFF", "#6C7CAE", R)));
    flats(560, GY + 8, 260, 370, { k: "mint", look: [-0.5, 0.1], mood: 1 - R, blink: blink(t, 1.3) }); rect(-40, GY + 4, W + 80, 72, "#6B74A8"); rect(-40, GY + 4, W + 80, 12, "#98A2D2"); rect(-40, GY + 72, W + 80, H, "#2C8759"); rect(-40, GY + 72, W + 80, 22, "#5CD39A");
    // the street name
    rect(872, 760, 22, 260, "#8E97C8", 4); at2(880, 720, () => { rect(-168, -92, 344, 196, "rgba(15,5,45,.3)", 18); rect(-172, -102, 344, 196, "#0E8A5F", 18); g.beginPath(); g.roundRect(-160, -90, 320, 172, 12); g.strokeStyle = "#FFF"; g.lineWidth = 6; g.stroke(); text("JALAN", 0, -20, 56, "#FFF"); text("PAYA", 0, 62, 96, t > nm ? C.yel : "#FFF"); }, { s: 1 + 0.12 * hit(t, nm, 0.5) }); if (t > nm) { g.beginPath(); g.ellipse(880, 748, 176 * pr(t, nm, 0.3), 74 * pr(t, nm, 0.3), 0, 0, TAU); g.strokeStyle = C.coral; g.lineWidth = 12; g.stroke(); }
    // goose reads, then opens the umbrella
    bird("goose", 260, GY + 12, { t, s: 1.78, look: t > ak ? [0.2, -0.7] : [0.95, -0.35], w: 0.2 + 0.1 * Math.sin(t * 4), open: t > ak ? 0.5 * Math.abs(Math.sin(t * 8)) : 0 }); if (t > rd && R < 0.6) { const q = pr(t, rd, 0.3, E.back) * (1 - R); at2(420, 760, () => { rect(-9, 40, 18, 90, "#7A3B12", 8); circ(0, 0, 58, C.cream); circ(0, 0, 45, "#9ADCF7"); }, { s: q, r: -0.3 }); }
    if (R > 0) { line([[352, 900], [352, lerp(800, 590, R)]], "#7A3B12", 11); at2(352, lerp(800, 600, R), () => { g.beginPath(); g.moveTo(-226, 40); g.quadraticCurveTo(-190, -120, 0, -128); g.quadraticCurveTo(190, -120, 226, 40); [150, 75, 0, -75, -150].forEach((x, i) => g.quadraticCurveTo(x + 38, 4, x === -150 ? -226 : x - 0, 40)); g.closePath(); fill(C.coral); g.beginPath(); g.moveTo(-76, 40); g.quadraticCurveTo(-60, -90, 0, -128); g.quadraticCurveTo(60, -90, 76, 40); g.quadraticCurveTo(0, 4, -76, 40); fill(C.coralL); }, { sx: 0.15 + 0.85 * R, sy: R, s: 0.92 }); }
    if (t > ra - 0.6) for (let i = 0; i < 46; i++) { const x = rnd(i * 3 + 1) * 1160 - 40, y = 620 + mod(t * 1300 + rnd(i) * 900, 390), under = x > 150 && x < 555 && y > 600; if (!under) line([[x, y], [x - 9, y + 44]], `rgba(190,232,255,${0.9 * pr(t, ra - 0.6, 0.6)})`, 6); }
    // the traveller below: a raindrop with a suitcase
    rect(-40, 1230, W + 80, 760, "#1F6E4B"); halo(540, 1560, [520, 370], ["#247B54", "#2A895E"]); g.beginPath(); g.moveTo(-40, 1740); g.lineTo(640, 1740); g.quadraticCurveTo(820, 1750, 900, 1990); g.lineTo(-40, 1990); g.closePath(); fill("#8E97C8"); g.beginPath(); g.moveTo(-40, 1740); g.lineTo(640, 1740); g.quadraticCurveTo(820, 1750, 900, 1990); g.strokeStyle = "#C5CCEE"; g.lineWidth = 16; g.stroke(); if (R > 0.2) for (let i = 0; i < 9; i++) { const u = mod(t * 0.9 + i / 9, 1), x = lerp(-60, 700, u); drop(x, 1716 + (x > 640 ? (x - 640) * 0.5 : 0), 17, t, { r: -1.2 }); }
    line([[930, 1900], [930, 1330]], "#7A3B12", 26); [[-1, 1370, "LEFT?"], [1, 1500, "HERE?"]].forEach(([q, y, s], i) => { const k = pr(t, w(A, 11) + i * 0.16, 0.3, E.back); at2(930, y, () => { poly(q < 0 ? [[-150, 0], [-100, -52], [120, -52], [120, 52], [-100, 52]] : [[-120, -52], [100, -52], [150, 0], [100, 52], [-120, 52]], C.yel); text("?", 0, 34, 96, C.ink); }, { s: 0.8 + 0.2 * k + 0.1 * hit(t, w(A, 11) + i * 0.16, 0.4), r: q * 0.05 }); });
    const lx = Math.sin(t * 2.3), x = lerp(430, 760, Sl), y = 1586 + 420 * Sl * Sl, hop = Math.abs(Math.sin(t * 5)) * 14 * (1 - Sl); at2(x, y - hop, () => { ell(0, 152 + hop, 130, 14, "rgba(10,20,50,.3)"); drop(0, 0, 150, t, { face: { look: t > w(A, 11) ? [0.9 * lx, -0.3] : [0.2, -0.5], mood: Sl > 0 ? 1 : -0.5, open: t > ra ? 0.6 : 0.15, shock: Sl > 0 ? 0.8 : 0 }, sq: 0.03 * Math.sin(t * 5) }); at2(190, 92, () => { line([[-26, -46], [-26, -76], [26, -76], [26, -46]], "#5E2A10", 12); rect(-72, -50, 144, 106, "#A9572A", 14); rect(-72, -50, 144, 24, "#C97A45", 10); rect(-44, -50, 12, 106, C.yelS); rect(32, -50, 12, 106, C.yelS); }, { r: 0.05 * lx }); }, { r: 0.7 * Sl });
  }

  // ---------- fixed on screen ----------
  function heads(t) {
    const o = (...a) => one(t, ...a);
    if (t > F - 0.33) return o(F - 0.28, 99, "KL MIGHT HAVE", 104, C.cream, "THE WRONG NAME", C.yel, { ss: 96 });
    o(0, Z.mud[0] + 0.12, "KL MIGHT HAVE", 104, C.cream, "THE WRONG NAME", C.yel, { ss: 96, p: 0.2 * hit(t, at("vo01", 4), 0.4) });
    o(Z.mud[0] + 0.28, w("vo02", 4) - 0.03, "LUMPUR", 120, C.cream, t < w("vo02", 1) ? null : "MEANS MUD", C.yel, { ss: 116 }); o(w("vo02", 4), Z.rule[0] + 0.1, "KUALA MEANS", 104, C.cream, t < w("vo02", 8) ? null : "TWO RIVERS MEET", C.yel, { ss: 92 });
    o(Z.rule[0] + 0.26, w("vo03", 11) - 0.03, "THE SMALL RIVER", 96, C.cream, t < w("vo03", 4) ? null : "GIVES THE NAME", C.yel, { ss: 98 }); o(w("vo03", 11), Z.gombak[0] + 0.1, "THE ONE", 116, C.cream, t < w("vo03", 13) ? null : "THAT JOINS", C.yel, { ss: 116 });
    o(Z.gombak[0] + 0.26, w("vo04", 4) - 0.03, "HERE, THAT\u2019S", 108, C.cream, t < w("vo04", 2) ? null : "THE GOMBAK", C.yel, { ss: 114 }); o(w("vo04", 4), Z.lost[0] + 0.1, "SO IT SHOULD BE", 98, C.cream, t < w("vo04", 10) ? null : "KUALA GOMBAK", C.yel, { ss: 106 });
    o(Z.lost[0] + 0.26, w("vo05", 7) - 0.03, "WHY LUMPUR?", 108, C.cream, t < w("vo05", 3) ? null : "NOBODY KNOWS", C.yel, { ss: 106 }); o(w("vo05", 7), Z.ride[0] + 0.1, "MAYBE", 116, C.cream, t < w("vo05", 9) ? null : "A LOST RIVER", C.yel, { ss: 110 });
    o(Z.ride[0] + 0.26, w("vo06", 6) - 0.03, "YOUR ADDRESS", 104, C.cream, t < w("vo06", 2) ? null : "HAS A STORY", C.yel, { ss: 110 }); o(w("vo06", 6), w("vo06", 9) - 0.03, "BUKIT", 120, C.cream, t < w("vo06", 8) ? null : "= HILL", C.yel, { ss: 124 }); o(w("vo06", 9), w("vo06", 12) - 0.03, "LEMBAH", 120, C.cream, t < w("vo06", 11) ? null : "= VALLEY", C.yel, { ss: 124 }); o(w("vo06", 12), Z.old[0] + 0.1, "PAYA", 120, C.cream, t < w("vo06", 14) ? null : "= SWAMP", C.yel, { ss: 124 });
    o(Z.old[0] + 0.26, w("vo07", 7) - 0.03, "OLDER THAN", 112, C.cream, t < w("vo07", 5) ? null : "THE CONDOS", C.yel, { ss: 114 }); o(w("vo07", 7), Z.rain[0] + 0.1, "THEY REMEMBER", 100, C.cream, t < w("vo07", 9) ? null : "THE LAND", C.yel, { ss: 120 });
    o(Z.rain[0] + 0.26, w("vo08", 9) - 0.03, "READ THE", 112, C.cream, t < w("vo08", 7) ? null : "NAME FIRST", C.yel, { ss: 116 }); o(w("vo08", 9), at("vo09", 0) - 0.1, "THEN ASK", 112, C.cream, t < w("vo08", 13) ? null : "ABOUT THE RAIN", C.yel, { ss: 100 });
  }
  const NOTES = [];

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  function world(t) {
    const S = [[Z.mud, badge, mudScene, 1, 0], [Z.rule, mudScene, ruleScene, 0, 1], [Z.gombak, ruleScene, gombakScene, 1, 0], [Z.lost, gombakScene, lostScene, 1, 0], [Z.ride, lostScene, rideScene, 0, -1], [Z.old, rideScene, oldScene, 1, 0], [Z.rain, oldScene, rainScene, 1, 0], [Z.home, rainScene, (q) => badge(q - F), 0, 1]];
    for (const [z, a, b, dx, dy] of S) { if (t < z[0]) return a(t); if (inside(t, z)) return push(() => a(t), () => b(t), pr(t, ...z, E.io), dx, dy); }
    return badge(t - F); // time below zero runs into the first frame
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
