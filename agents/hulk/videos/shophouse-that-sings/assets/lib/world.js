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
  // ==================== This shophouse sings all day ====================
  // A shophouse that sings, with nobody in it -> no windows, one small hole -> a recording, calling somebody home -> swiftlets come in before dark, steering by ear -> a nest of spit, a bowl of soup -> George Town, whole streets of it, and the neighbours -> the birds are told to go -> before you buy, look across the road and listen -> the song again, loops.
  const F = Q.film, ASK = "vo09";
  const Z = { closer: [at("vo02", 0) - 0.34, 0.45], tape: [at("vo03", 0) - 0.32, 0.45], dusk: [at("vo04", 0) - 0.32, 0.45], soup: [at("vo05", 0) - 0.32, 0.45], town: [at("vo06", 0) - 0.32, 0.45], move: [at("vo07", 0) - 0.32, 0.45], buy: [at("vo08", 0) - 0.32, 0.45], home: [at("vo09", 0) - 0.34, 0.45] };
  const w = (v, i) => at(v, i) - 0.02;
  const sky = (a, b, y = 800) => { g.fillStyle = a; g.fillRect(-40, -40, W + 80, H + 80); halo(540, y, [1200, 940, 720, 520, 340], [0.12, 0.24, 0.38, 0.54, 0.72].map((q) => mix(a, b, q))); };
  const ring = (x, y, r, c, wd) => { g.beginPath(); g.arc(x, y, Math.max(r, 0), 0, TAU); g.strokeStyle = c; g.lineWidth = wd; g.stroke(); };
  const arch = (x, y, a, b, c) => { g.beginPath(); g.moveTo(x - a / 2, y); g.lineTo(x - a / 2, y - b + a / 2); g.arc(x, y - b + a / 2, a / 2, Math.PI, 0); g.lineTo(x + a / 2, y); g.closePath(); fill(c); };

  // ---------- the cast ----------
  const note1 = (x, y, s, c = C.cream, r = 0, two = 0) => at2(x, y, () => { ell(0, 0, 15, 11, c, -0.35); line([[13, -3], [13, -58]], c, 7); if (two) { ell(44, -8, 15, 11, c, -0.35); line([[57, -11], [57, -66]], c, 7); line([[13, -58], [57, -66]], c, 13); } else line([[13, -58], [34, -44]], c, 9); }, { s, r });
  const tune = (x, y, dx, dy, t, n = 5, s = 1.4, o = {}) => { for (let i = 0; i < n; i++) { const u = mod(t * (o.v || 0.55) + i / n, 1), q = Math.sin(u * Math.PI); at2(0, 0, () => note1(x + dx * u + 34 * Math.sin(u * 7 + i * 2), y + dy * u + 26 * Math.sin(u * 5 + i), s * (0.5 + 0.7 * u), i % 2 ? o.c || C.yel : o.d || C.cream, 0.3 * Math.sin(u * 6 + i), i % 2), { a: Math.min(1, q * 2) }); } };
  // a swiftlet: small, brown, long curved wings
  function swift(x, y, s, t, o = {}) { const e = { look: [0.5, 0], shock: 0, lid: 0, blink: blink(t, o.seed || 0), ...o }, f = o.w == null ? 0.7 * Math.sin(t * 19 + (o.seed || 0) * 3) : o.w, D = "#5A3A33", B = "#7A5146", L = "#F0D8BE"; at2(x, y, () => {
    const wingS = (r, c) => at2(-14, -14, () => { g.beginPath(); g.moveTo(16, 16); g.quadraticCurveTo(-46, -66, -168, -44); g.quadraticCurveTo(-78, 0, -20, 30); g.closePath(); fill(c); }, { r }); if (!o.sit) wingS(-0.35 - f, "#48302B"); poly([[-36, -8], [-112, -30], [-84, -4], [-116, 18], [-36, 20]], D); ell(0, 0, 58, 45, B); clip(() => { g.beginPath(); g.ellipse(0, 0, 58, 45, 0, 0, TAU); }, () => ell(16, 32, 50, 34, L)); [0, 1].forEach((i) => { circ(8 + i * 36, -14, 21, B); eye(8 + i * 36, -14, 18, e, B); }); if (o.open > 0.1) { poly([[14, 6], [46, 6], [32, -4]], C.ink); poly([[16, 7], [44, 7], [31, 12 + 16 * o.open]], C.ink); ell(31, 10 + 5 * o.open, 6, 4 * o.open, C.coral); } else poly([[18, 4], [44, 4], [32, 17]], C.ink); if (o.sad) [[-6, -40, 14, -46], [62, -40, 42, -46]].forEach(([a, b, c, d]) => line([[a, b], [c, d]], C.ink, 6)); if (!o.sit) wingS(0.15 + f, D); else ell(-20, 4, 44, 22, D, 0.35); }, { s: 1, sx: s * (o.f || 1), sy: s, r: o.r || 0 }); }
  // a two-storey shophouse. x, y = middle of its foot; 300 units wide, 480 high. br = how bricked-up the windows are
  const PAL2 = [["#FFC56B", "#E89B3C", "#FFE3A8"], ["#5CC8BE", "#349C94", "#A6EFE6"], ["#FF9D8A", "#DB6B62", "#FFD0C2"], ["#8FA8F5", "#6478D0", "#C9D5FF"], ["#C99BEA", "#9A69C2", "#E9D2FB"]];
  const bricks = (x, y, a, b, k, c = "#B9654A", d = "#8E4433") => { if (k <= 0) return; rect(x, y + b * (1 - k), a, b * k, d); clip(() => { g.beginPath(); g.rect(x, y + b * (1 - k), a, b * k); }, () => { const h = 17, l = 30; for (let j = 0; j * h < b + h; j++) for (let i = -1; i * l < a; i++) rect(x + i * l + (j % 2) * 15 + 2, y + b - (j + 1) * h + 2, l - 4, h - 4, c, 2); }); };
  function shop(x, y, s, t, o = {}) { const [m, d, l] = PAL2[o.k || 0], br = o.br || 0; at2(x, y, () => {
    if (!o.flat) ell(0, 3, 176, 12, "rgba(20,10,60,.28)"); rect(-150, -480, 300, 480, m); rect(108, -480, 42, 480, d); rect(-150, -480, 12, 480, l);
    // roof
    poly([[-168, -478], [168, -478], [136, -560], [-136, -560]], "#8E3420"); for (let j = 0; j < 4; j++) { const q = 136 + j * 9; for (let i = 0; i < 12; i++) { const a = -q + (i + 0.5) * (q / 6); ell(a, -546 + j * 21, q / 12.5, 14, (i + j) % 2 ? "#D8603C" : "#C24E2F"); } } rect(-172, -484, 344, 14, l, 4); rect(-140, -568, 280, 12, "#8E3420", 5);
    if (!o.top) { circ(0, -440, 27, d); circ(0, -440, 22, o.hole === 0 ? m : C.ink); }
    if (o.face) { // the singing one
      [-1, 1].forEach((q) => { eye(q * 52, -386, 34, { look: [0, 0], shock: 0, lid: 0, blink: blink(t, 0.5), ...o.face }, m); ell(q * 96, -340, 22, 13, "rgba(255,90,110,.45)"); }); rect(-150, -304, 300, 40, d); rect(-150, -304, 300, 7, l); [-128, 128].forEach((q) => rect(q - 14, -264, 28, 264, d)); const op = o.face.open || 0, hh = 60 + 92 * op; at2(0, -146, () => { ell(0, 0, 84, hh * 0.72, d); ell(0, 0, 76, hh * 0.66, C.ink); clip(() => { g.beginPath(); g.ellipse(0, 0, 76, hh * 0.66, 0, 0, TAU); }, () => { ell(0, hh * 0.62, 56, 38 * (0.4 + op), C.coral); rect(-44, -hh * 0.66, 88, 14, "#FFF", 4); }); }); rect(-150, -14, 300, 14, d);
    } else { [-86, 0, 86].forEach((q, i) => { arch(q, -250, 66, 132, d); arch(q, -250, 54, 124, C.navy); if (br < 1) { arch(q, -254, 46, 114, o.lit ? C.yelL : "#7FD8FF"); rect(q - 3, -368, 6, 114, l); rect(q - 27, -308, 54, 6, l); } clip(() => { g.beginPath(); g.moveTo(q - 27, -250); g.lineTo(q - 27, -347); g.arc(q, -347, 27, Math.PI, 0); g.lineTo(q + 27, -250); g.closePath(); }, () => bricks(q - 28, -376, 56, 126, clamp(br * 1.5 - i * 0.2))); rect(q - 38, -252, 76, 10, l, 3); });
      rect(-150, -206, 300, 36, d); rect(-150, -206, 300, 7, l); rect(-128, -168, 256, 168, C.navy); for (let i = 0; i < 9; i++) rect(-122, -162 + i * 18, 244, 12, br > 0.5 ? "#8E97C8" : "#5F9BE0", 2); [-138, 138].forEach((q) => rect(q - 12, -170, 24, 170, l)); if (o.mug) { const e = { look: [0, 0], shock: 0, lid: 0, blink: blink(t, o.seed || 0), ...o.mug }; [-1, 1].forEach((q) => eye(q * 30, -106, 22, e, "#8E97C8")); if (e.open > 0.1) ell(0, -58, 16, 16 * e.open, C.ink); else { g.beginPath(); g.moveTo(-18, -58); g.quadraticCurveTo(0, -58 + 14 * (e.mood == null ? 1 : e.mood), 18, -58); g.strokeStyle = C.ink; g.lineWidth = 7; g.lineCap = "round"; g.stroke(); } } }
  }, { s: s * (o.sc || 1), r: o.r || 0 }); }
  const horn = (x, y, s, f, t, k = 1) => at2(x, y, () => { rect(-10, 0, 20, 76, "#8E97C8", 4); g.beginPath(); g.moveTo(-44, -24); g.lineTo(20, -30); g.quadraticCurveTo(60, -44, 84, -80); g.lineTo(84, 80); g.quadraticCurveTo(60, 44, 20, 30); g.lineTo(-44, 24); g.closePath(); fill("#E8EBFF"); rect(-66, -30, 34, 60, "#8E97C8", 8); ell(84, 0, 24, 82, C.coralS); ell(86, 0, 17, 68, C.ink); ell(80, 0, 8, 22, "#8E97C8"); for (let i = 0; i < 3; i++) { const u = mod(t * 1.2 + i / 3, 1); g.save(); g.globalAlpha *= (1 - u) * k; g.beginPath(); g.arc(70, 0, 80 + 170 * u, -0.6, 0.6); g.strokeStyle = C.yel; g.lineWidth = 13; g.lineCap = "round"; g.stroke(); g.restore(); } }, { sx: s * f, sy: s });
  const road = (y, c = "#4A4478", d = "#5C5690") => { rect(-40, y, W + 80, H, c); rect(-40, y, W + 80, 22, d); };

  // ---------- 1. it sings ----------
  function sing(t) { // below zero it is the end of the film
    const nb = pr(t, w("vo01", 5), 0.3) * (t < 2.6 ? 1 : 0), beat = 0.5 + 0.5 * Math.sin(t * 7.2), op = 0.35 + 0.65 * Math.abs(Math.sin(t * 3.6)); sky("#0B5A78", "#BDF7E6", 860); cloud(150 + 10 * Math.sin(t), 620, 0.55, "#E6FFF7"); cloud(960, 560, 0.5, "#E6FFF7"); road(1840);
    [[46, 1, 0.3], [1034, 4, 1.4]].forEach(([x, k, s], i) => shop(x, 1850, 1.72, t, { k, mug: { look: [i ? -0.9 : 0.9, -0.5], mood: -1, lid: 0.45 }, seed: s, r: (i ? -1 : 1) * 0.006 * Math.sin(t * 7.2) }));
    shop(540, 1862, 2.26, t, { k: 0, face: { look: [0.3 * Math.sin(t * 1.8), -0.4], lid: 0.12, open: op }, r: 0.018 * Math.sin(t * 3.6), sc: 1 + 0.012 * beat }); horn(700, 612 - 4 * beat, 0.86, 1, t); horn(380, 612 - 4 * beat, 0.86, -1, t);
    tune(600, 1420, 420, -620, t, 4, 1.7); tune(480, 1420, -420, -620, t + 0.4, 4, 1.7, { c: C.coralL });
    bird("goose", 176, 1872, { t, s: 1.12, look: [0.8, -0.7], w: -0.7 + 0.3 * Math.sin(t * 14), open: 0.3 * beat, shock: 0.6 * nb }); if (nb > 0) at2(850, 1700, () => { rect(-134, -70, 268, 140, "rgba(20,5,50,.4)", 18); rect(-138, -80, 268, 140, "#FFF", 18); text("NOBODY", -4, -14, 58, C.ink); text("HOME", -4, 40, 58, C.coralS); }, { s: pr(t, w("vo01", 5), 0.3, E.back), r: 0.05 });
  }

  // ---------- 2. no windows, one hole ----------
  function closerScene(t) {
    const A = "vo02", nw = w(A, 2), wi = w(A, 3), ho = w(A, 7), rf = w(A, 11), K = pr(t, nw - 0.1, 0.8, E.io), Hh = pr(t, ho, 0.4, E.back), zm = 1 + 0.03 * pr(t, Z.closer[0], 3); sky("#3A2A8C", "#FFC2D1", 700); rect(-40, 1800, W + 80, 200, "#2A1F66");
    // close to the front: gable, hole, and two rows where windows should be
    at2(540, 1100, () => at2(-540, -1100, () => {
      rect(90, 640, 900, 1300, "#FFC56B"); rect(900, 640, 90, 1300, "#E89B3C"); rect(90, 640, 26, 1300, "#FFE3A8"); poly([[40, 660], [1040, 660], [930, 526], [150, 526]], "#8E3420"); for (let j = 0; j < 4; j++) { const q = 400 + j * 30; for (let i = 0; i < 16; i++) ell(540 - q + (i + 0.5) * (q / 8), 546 + j * 33, q / 16.5, 24, (i + j) % 2 ? "#D8603C" : "#C24E2F"); } rect(30, 652, 1020, 24, "#FFE3A8", 6);
      circ(540, 786, 82, "#E89B3C"); circ(540, 786, 68, C.ink); const pe = t > rf - 0.1 ? 1 : 0.0; if (pe) at2(540, 786, () => { [-1, 1].forEach((q) => eye(q * 25, 0, 21, { look: [0.7 * Math.sin(t * 4), 0.2], shock: 0, lid: 0, blink: blink(t, 0.2) }, C.ink)); }, { s: pr(t, rf - 0.1, 0.25, E.back) });
      rect(90, 1200, 900, 34, "#E89B3C"); rect(90, 1200, 900, 8, "#FFE3A8"); [[880, 1086, 190], [1270, 1640, 370]].forEach(([y0, y1, hh], r) => [250, 540, 830].forEach((x, i) => { const a = 176, k = clamp(K * 1.7 - (r * 3 + i) * 0.13), b = y1 - y0; rect(x - a / 2 - 14, y0 - 14, a + 28, b + 26, "#E89B3C", 10); rect(x - a / 2, y0, a, b, "#7FD8FF", 4); poly([[x - a / 2, y0 + b * 0.7], [x - a / 2, y0 + b * 0.4], [x + a * 0.2, y0], [x + a * 0.5, y0]], "rgba(255,255,255,.45)"); rect(x - 5, y0, 10, b, "#FFE3A8"); rect(x - a / 2, y0 + b / 2 - 5, a, 10, "#FFE3A8"); if (k > 0) at2(x - a / 2, y0, () => bricks(0, 0, a / 1.6, b / 1.6, k), { s: 1.6 }); rect(x - a / 2 - 20, y1 + 2, a + 40, 16, "#FFE3A8", 4); if (r && t > wi - 0.05) cross(x, (y0 + y1) / 2, 62, pr(t, wi - 0.05 + i * 0.1, 0.3, E.back)); })); rect(90, 1700, 900, 300, "#5A3A33"); for (let i = 0; i < 9; i++) rect(110, 1712 + i * 26, 860, 17, "#8E97C8", 3);
    }), { s: zm });
    if (Hh > 0) { ring(540, 786, (106 + 8 * Math.sin(t * 8)) * Hh, C.coral, 16); at2(790, 786, () => { rect(-10, -17, 130, 34, C.coral, 8); poly([[-70, 0], [4, -52], [4, 52]], C.coral); }, { s: Hh, sx: 1 }); }
    const hy = 1690 + 6 * Math.sin(t * 3); bird("hornbill", 170, 1900, { t, s: 1.5, look: [0.6, -0.9], w: 0.2 + 0.2 * Math.sin(t * 5) }); at2(330, 1640 + 10 * Math.sin(t * 3), () => { rect(-10, 52, 20, 110, "#7A3B12", 9); circ(0, 0, 66, C.cream); circ(0, 0, 52, "#9ADCF7"); poly([[-34, -26], [-16, -42], [-38, 8]], "rgba(255,255,255,.7)"); }, { r: -0.35 + 0.1 * Math.sin(t * 3) }); if (t < nw + 0.3) tune(540, 760, 380, -200, t, 3, 1.3);
  }

  // ---------- 3. a recording ----------
  function tapeScene(t) {
    const A = "vo03", rc = w(A, 4), ca = w(A, 7), hm = w(A, 9), R = t * 3.4; sky("#C2446E", "#FFE0B0", 780); cloud(880, 600, 0.6, "#FFEBDD"); cloud(470, 560, 0.45, "#FFEBDD"); at2(0, 0, () => { rect(-40, 1010, W + 80, 300, "#8E3420"); for (let j = 0; j < 4; j++) for (let i = 0; i < 16; i++) ell(-10 + i * 74 + (j % 2) * 37, 1016 + j * 34, 35, 27, (i + j) % 2 ? "#D8603C" : "#C24E2F"); }); rect(-40, 1140, W + 80, 900, "#4A2342"); rect(-40, 1140, W + 80, 16, "#6E3860");
    horn(250, 840, 1.6, 1, t); tune(420, 830, 620, -170, t, 4, 1.7);
    // somebody hears it
    const c = pr(t, ca - 0.25, 0.9, E.out), sx = lerp(1220, 800, c), sy = lerp(560, 700, c) + 16 * Math.sin(t * 4); if (c > 0) { swift(sx, sy, 1.35, t, { f: -1, look: [0.8, 0.2], shock: 0.4 * hit(t, hm, 0.6), open: t > hm ? 0.7 : 0 }); } if (t > hm - 0.05) tag("COME HOME!", 560, 1010 - 30, 70, C.yel, C.ink, { s: pr(t, hm - 0.05, 0.3, E.back), r: -0.04 });
    // the tape
    line([[250, 1156], [250, 1210], [300, 1240]], C.ink, 14); at2(540, 1540, () => { rect(-430, -286, 876, 600, "rgba(20,0,30,.45)", 48); rect(-440, -304, 880, 600, "#3FB8B0", 48); rect(-440, -304, 880, 34, "#8EECE2", 30); rect(-390, -240, 780, 356, C.cream, 26); rect(-390, -240, 780, 92, C.coral, 26); rect(-390, -176, 780, 28, C.coral); text(t > rc - 0.05 ? "RECORDING" : "THE SINGER", 0, -170, 72, "#FFF", { sh: C.coralS }); rect(-270, -120, 540, 190, C.ink, 95); [-1, 1].forEach((q) => at2(q * 175, -25, () => { circ(0, 0, q < 0 ? 84 : 66, "#6E4A3A"); circ(0, 0, 56, "#FFF"); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; rect(Math.cos(a) * 44 - 7, Math.sin(a) * 44 - 7, 14, 14, C.ink, 3); } circ(0, 0, 27, C.ink); eye(0, 0, 24, { look: [Math.cos(t * 2) * 0.6, 0.3], shock: 0, lid: 0, blink: blink(t, 0.4) }, "#FFF"); }, { r: q < 0 || q > 0 ? Math.sin(R) * 0.16 : 0 })); [-1, 1].forEach((q) => at2(q * 175, -25, () => { for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; rect(Math.cos(a) * 44 - 7, Math.sin(a) * 44 - 7, 14, 14, C.ink, 3); } }, { r: R })); const op = 0.4 + 0.6 * Math.abs(Math.sin(t * 4)); ell(0, 0, 40, 10 + 26 * op, C.coralS); ell(0, 6 + 8 * op, 24, 12 * op, C.coralL);
      const bt = (x, c, f) => at2(x, 206, () => { rect(-92, -46, 184, 100, "#2A8C86", 22); rect(-92, -54, 184, 94, c, 22); f(); }); bt(-270, C.yel, () => poly([[-22, -34], [30, -6], [-22, 22]], C.ink)); bt(0, "#FFF", () => { [-1, 1].forEach((q) => { g.beginPath(); g.arc(q * 24, -6, 20, 0, TAU); g.strokeStyle = C.ink; g.lineWidth = 8; g.stroke(); }); line([[-24, 14], [24, 14]], C.ink, 8); }); bt(270, C.coral, () => circ(0, -7, 22 + 5 * (Math.sin(t * 8) > 0 ? 1 : 0), "#FFF")); }, { r: 0.012 * Math.sin(t * 7), s: 1 + 0.04 * hit(t, rc, 0.5) });
  }

  // ---------- 4. in they come ----------
  function duskScene(t) {
    const A = "vo04", inn = w(A, 2), sf = w(A, 5), fi = w(A, 7), ls = w(A, 14), k = pr(t, Z.dusk[0], 3.4, E.lin); rect(-40, -40, W + 80, 1200, mix("#8E3B6E", "#2A1A5C", k)); halo(300, 1000, [900, 680, 460, 280], ["#FF7E6B", "#FF9A6B", "#FFB97A", "#FFD99A"].map((c, i) => mix(mix("#8E3B6E", c, 0.3 + i * 0.2), "#3A2470", k * 0.75))); circ(300, lerp(880, 1120, k), 90, "#FFF0B8"); at2(0, 0, () => skyline(1100, mix("#6B2E66", "#2A1A5C", k), mix("#5A2458", "#221450", k), "#FFD98A", 5)); rect(-40, 1090, W + 80, H, "#1E1244");
    shop(870, 1096, 0.98, t, { k: 0, br: 1, flat: 1, mug: { look: [-0.7, -0.5], open: 0.7 * Math.abs(Math.sin(t * 5)), blink: 0 } }); horn(770, 590, 0.55, -1, t);
    // the flock heads for the hole
    const HX = 870, HY = 665; for (let i = 0; i < 14; i++) { const s0 = inn - 0.75 + i * 0.3, u = clamp((t - s0) / 1.25); if (t < s0 || u >= 1) { if (t < s0) { const q = mod(t * 0.3 + rnd(i), 1); swift(70 + 118 * (i % 5) + 50 * rnd(i * 3 + 1) + 30 * Math.sin(t * 3 + i), 620 + 100 * (Math.floor(i / 5)) + 50 * rnd(i * 5 + 2) + 20 * Math.sin(t * 4 + i * 2), 0.5 + 0.2 * rnd(i), t, { seed: i, look: [0.9, -0.2] }); } continue; } const x0 = 70 + 118 * (i % 5) + 50 * rnd(i * 3 + 1), y0 = 620 + 100 * (Math.floor(i / 5)) + 50 * rnd(i * 5 + 2), e = E.io(u); swift(lerp(x0, HX, e), lerp(y0, HY, e) - 50 * Math.sin(u * Math.PI), lerp(0.5 + 0.2 * rnd(i), 0.12, clamp(u * 1.5 - 0.6)), t, { seed: i, look: [0.9, 0], r: 0.2 * Math.sin(u * 6) }); }
    // inside, in the dark
    rect(40, 1226, 1000, 640, "rgba(5,0,30,.5)", 36); rect(40, 1212, 1000, 640, C.cream, 36); clip(() => box(58, 1230, 964, 604, 24), () => { rect(58, 1230, 964, 604, "#120B33"); const R = [0, 1, 2].map((i) => mod((t - fi) * 0.75 + i / 3, 1)), on = pr(t, fi - 0.2, 0.4), X = 400 + 50 * Math.sin(t * 1.5), Y = 1560 + 34 * Math.sin(t * 2.7), lit = (x, y) => (on ? Math.max(...R.map((u) => { const d = Math.hypot(x - X, y - Y); return Math.max(0, 1 - Math.abs(d - 60 - 720 * u) / 120) * (1 - u * 0.4); })) * on : 0), col = (q, c = "#7FE8FF") => mix("#1D1450", c, clamp(q));
      [[560, 1230, 60, 200], [760, 1230, 60, 300], [940, 1230, 60, 200]].forEach(([x, y, a, b]) => { for (let j = 0; j < b; j += 20) rect(x, y + j, a, 21, col(lit(x + 30, y + j) * 0.85)); }); for (let i = 0; i < 48; i++) { const x = 58 + i * 20.1; rect(x, 1770 + 8 * (i % 2), 21, 80, col(lit(x, 1780) * 0.8)); rect(x, 1230, 21, 28, col(lit(x, 1240) * 0.8)); } [[590, 1452], [790, 1552], [968, 1452]].forEach(([x, y]) => { const q = lit(x, y); g.beginPath(); g.moveTo(x - 62, y - 16); g.quadraticCurveTo(x, y + 62, x + 62, y - 16); g.closePath(); fill(col(0.12 + q, "#FFF6E3")); });
      if (on > 0) R.forEach((u) => { g.save(); g.globalAlpha *= on * (1 - u) * 0.9; ring(X + 30, Y, 60 + 720 * u, "#7FE8FF", 12); g.restore(); }); if (t > ls - 0.1) [0, 1].forEach((i) => { const u = mod((t - ls) * 1.3 + i / 2, 1); g.save(); g.globalAlpha *= u * 0.9; g.beginPath(); g.arc(790, 1540, 480 * u + 40, Math.PI - 0.5, Math.PI + 0.5); g.strokeStyle = C.yel; g.lineWidth = 12; g.stroke(); g.restore(); });
      glow(X, Y, 190, "#6B5BE0", 0.4); swift(X, Y, 1.5, t, { look: [0.8, 0], open: t > fi ? 0.4 + 0.4 * Math.sin(t * 22) : 0, shock: 0.2 }); if (t > fi && t < ls + 9) ["CLICK", "CLICK"].forEach((s, i) => at2(X - 150 + i * 170, Y - 150 - i * 70, () => text(s, 0, 0, 58, "#7FE8FF"), { s: mod(t * 3 + i * 0.5, 1) < 0.6 ? 1 : 0.86, r: -0.1 })); [[190, 1330, 1], [470, 1330, 2.2], [900, 1690, 0.4]].forEach(([x, y, s]) => [-1, 1].forEach((q) => circ(x + q * 15, y, 9 * (1 - blink(t, s)), "#FFF6E3"))); });
    if (t > sf - 0.05 && t < fi + 0.4) tag("SWIFTLETS", 320, 960, 84, C.yel, C.ink, { s: pr(t, sf - 0.05, 0.3, E.back) * (1 - pr(t, fi + 0.2, 0.2, E.in)), r: -0.03 });
  }

  // ---------- 5. spit, then soup ----------
  const nestOf = (x, y, s, k, c = "#FFFDF4", d = "#DCCDB0") => at2(x, y, () => { if (k <= 0) return; const cup = (q) => { g.beginPath(); g.moveTo(-122 + q, -22); g.bezierCurveTo(-116 + q, 92 - q, 116 - q, 92 - q, 122 - q, -22); g.closePath(); }; clip(() => { g.beginPath(); g.rect(-140, 70 - 118 * k, 280, 160); }, () => { cup(0); fill(d); clip(() => cup(8), () => { rect(-130, -40, 260, 140, c); for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(-126, -34 + i * 15); g.quadraticCurveTo(0, 14 + i * 15 + (i % 2) * 8, 126, -34 + i * 15); g.strokeStyle = i % 2 ? d : "#F1E6CF"; g.lineWidth = 5; g.stroke(); } }); }); if (k > 0.85) { ell(0, -22, 122, 25, d); ell(0, -19, 104, 17, "#B9A57E"); } }, { s });
  function soupScene(t) {
    const A = "vo05", bu = w(A, 2), sp = w(A, 7), tr = w(A, 10), so = w(A, 14), K = pr(t, bu, sp - bu + 0.3, E.lin), L = pr(t, so - 0.12, 0.5, E.back), dk = hit(t, sp, 0.9); rect(-40, -40, W + 80, H + 80, "#26407E"); halo(540, 760, [820, 600, 400], ["#2D4C94", "#365BAE", "#416BC6"]); rect(-40, 940, W + 80, 74, "#8A5A34"); rect(-40, 940, W + 80, 16, "#B9824E"); for (let i = 0; i < 8; i++) line([[i * 150, 984], [i * 150 + 80, 980]], "#6E4426", 6);
    // the builder
    const hd = 9 * Math.sin(t * 9); nestOf(706, 868, 1.4, Math.max(0.12, K)); swift(400 + hd, 850 + 5 * Math.sin(t * 5), 2.5, t, { sit: 1, look: [0.9, 0.3 - 0.6 * dk], shock: 0.8 * dk, open: t < sp + 0.4 ? 0.35 + 0.25 * Math.sin(t * 12) : 0.1 }); if (t < sp + 0.6) for (let i = 0; i < 3; i++) { const u = mod(t * 1.4 + i / 3, 1); g.beginPath(); g.moveTo(486 + hd, 868); g.quadraticCurveTo(560 + 20 * i, 800 - 30 * i + 60 * u, 610 + 30 * i, 870); g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 7 - i; g.lineCap = "round"; g.stroke(); circ(lerp(490, 620 + i * 40, u), 868 - 50 * Math.sin(u * Math.PI), 8, "#FFF"); } if (t > sp - 0.05) tag("SPIT!", 720, 640, 104, C.cream, "#26407E", { s: pr(t, sp - 0.05, 0.3, E.back) * (1 + 0.1 * dk) * (1 - pr(t, tr - 0.35, 0.2, E.in)), r: 0.06 });
    // the table
    rect(-40, 1210, W + 80, 800, "#8E2F4E"); rect(-40, 1210, W + 80, 18, "#B54768"); halo(560, 1560, [430, 300], ["#9C3859", "#AB4365"]); const gx = 170, sy2 = Math.sin(t * 5); bird("goose", gx, 1860, { t, s: 1.75, look: [0.9, t > so ? 0.1 : 0], shock: t > so ? 0.9 * hit(t, so, 1.6) : 0, open: t > so ? 0.5 : 0, w: 0.4 + 0.1 * sy2 }); at2(640, 1640, () => { ell(0, 176, 330, 34, "rgba(40,0,30,.4)"); g.beginPath(); g.moveTo(-290, -30); g.quadraticCurveTo(-240, 170, -100, 176); g.lineTo(100, 176); g.quadraticCurveTo(240, 170, 290, -30); g.closePath(); fill("#F4F6FF"); clip(() => { g.beginPath(); g.rect(60, -60, 300, 260); }, () => { g.beginPath(); g.moveTo(-290, -30); g.quadraticCurveTo(-240, 170, -100, 176); g.lineTo(100, 176); g.quadraticCurveTo(240, 170, 290, -30); g.closePath(); fill("#D3DAF6"); }); for (let i = 0; i < 5; i++) { const x = -190 + i * 95; ring(x, 70, 20, "#4A7BE0", 7); circ(x, 70, 7, "#4A7BE0"); } ell(0, -30, 290, 62, "#4A7BE0"); ell(0, -30, 268, 52, "#FFF"); ell(0, -24, 246, 42, "#F2B04A"); ell(-60, -34, 120, 14, "#FFD58A"); nestOf(20, -34 + 4 * Math.sin(t * 3), 0.95, 1, "#FFFDF4", "#EBD9B0"); ell(0, -8, 200, 16, "rgba(242,176,74,.75)");
      for (let i = 0; i < 4; i++) { const u = mod(t * 0.6 + i / 4, 1); if (L > 0.5) { g.save(); g.globalAlpha *= Math.sin(u * Math.PI) * 0.75; g.beginPath(); const x = -150 + i * 100; g.moveTo(x, -80 - 170 * u); g.quadraticCurveTo(x + 40, -110 - 170 * u, x, -150 - 170 * u); g.quadraticCurveTo(x - 40, -190 - 170 * u, x, -230 - 170 * u); g.strokeStyle = "#FFF"; g.lineWidth = 15; g.lineCap = "round"; g.stroke(); g.restore(); } }
      const rat = t > tr && t < so ? 5 * Math.sin(t * 46) : 0; at2(300 * L + rat, -30 - 180 * L, () => { const lid = () => { g.beginPath(); g.moveTo(-296, -4); g.bezierCurveTo(-286, -270, 286, -270, 296, -4); g.bezierCurveTo(230, 72, -230, 72, -296, -4); g.closePath(); }; ell(0, 6, 306, 66, "#8E97C8"); lid(); fill("#E8EBFF"); clip(lid, () => { g.beginPath(); g.moveTo(130, 80); g.bezierCurveTo(170, -90, 120, -180, 30, -215); g.lineTo(320, -215); g.lineTo(320, 80); g.closePath(); fill("#B9C3EC"); }); g.beginPath(); g.moveTo(-230, -40); g.quadraticCurveTo(-200, -150, -100, -180); g.strokeStyle = "#FFF"; g.lineWidth = 18; g.lineCap = "round"; g.stroke();  circ(0, -218, 28, C.yel); if (L < 0.1) text("?", 0, -56, 130, "#8E97C8"); }, { r: 0.7 * L, a: 1 - pr(t, so + 0.25, 0.3) }); });
  }

  // ---------- 6. George Town ----------
  function townScene(t) {
    const A = "vo06", gt = w(A, 1), hu = w(A, 3), bh = w(A, 8), ne = w(A, 11), no = w(A, 13), al = w(A, 15); sky("#1C2F7A", "#FFB79A", 800); circ(900, 600, 50, "#FFF3C4"); cloud(190, 590, 0.55, "#8D86C9"); road(1062, "#3A3670", "#4F4A8C");
    // a whole street changes over, one by one
    const pan = lerp(0, -520, pr(t, hu - 0.4, bh - hu + 1, E.io)); for (let i = 0; i < 9; i++) { const x = 130 + i * 206 + pan, s0 = hu + i * 0.21 - 0.1, k = pr(t, s0, 0.35, E.io); if (x < -160 || x > W + 160) continue; shop(x, 1072, 0.68, t, { k: i % 5, br: k, hole: k > 0.1 ? 1 : 0, lit: 1, flat: 1, sc: 1 + 0.08 * hit(t, s0 + 0.2, 0.35), mug: { look: [0.5 * Math.sin(t * 2 + i), k > 0.5 ? -0.5 : 0], open: k > 0.6 ? 0.8 * Math.abs(Math.sin(t * 5 + i)) : 0 }, seed: i * 0.7 }); if (k > 0.5) { note1(x - 20 + 16 * Math.sin(t * 3 + i), 640 - 40 * mod(t * 0.9 + i * 0.3, 1), 0.9, i % 2 ? C.yel : C.cream, 0.2 * Math.sin(t * 4 + i), i % 2); } } if (t > gt - 0.3 && t < ne - 0.2) tag("GEORGE TOWN", 540, 1040, 64, C.cream, C.ink, { s: pr(t, gt - 0.3, 0.3, E.back) });
    // next door, in bed
    const an = pr(t, ne - 0.2, 0.3), sh = an * 5 * Math.sin(t * 44); rect(40, 1226, 1000, 640, "rgba(5,0,40,.5)", 36); rect(40, 1212, 1000, 640, C.cream, 36); clip(() => box(58, 1230, 964, 604, 24), () => { rect(58, 1230, 964, 604, "#2E2A78"); for (let i = 0; i < 9; i++) rect(58 + i * 120, 1230, 60, 604, "rgba(255,255,255,.04)"); rect(110, 1270, 210, 220, "#C9CFF2", 10); rect(124, 1284, 182, 192, "#151046", 6); circ(250, 1340, 26, "#FFF3C4"); rect(210, 1284, 10, 192, "#C9CFF2"); rect(58, 1780, 964, 60, "#1E1A5A"); tune(230, 1390, 560, 130, t, 5, 1.5, { v: 0.7 });
      at2(sh, 0, () => { rect(300, 1500, 40, 310, "#7A3B12", 8); rect(960, 1560, 40, 250, "#7A3B12", 8); rect(320, 1660, 660, 90, "#A9572A", 10); rect(330, 1620, 640, 60, "#FFF", 24); const up = an * (0.5 + 0.5 * Math.sin(t * 9)); at2(470, 1690, () => bird("goose", 0, 0, { t, s: 1.25, legs: false, look: [0.4, -0.6], lid: an ? 0.35 : 0.7, shock: 0, w: 0.2, open: an * 0.8 }), { r: -0.15 }); rect(410, 1384 - 6 * up, 170, 64, "#FFF", 30); rect(410, 1420 - 6 * up, 170, 28, "#D3DAF6", 14); [-1, 1].forEach((q) => line([[495 + q * 60, 1580], [495 + q * 98, 1500], [495 + q * 74, 1424 - 6 * up]], C.goose, 22)); g.beginPath(); g.moveTo(400, 1750); g.quadraticCurveTo(400, 1590, 540, 1596); g.quadraticCurveTo(700, 1560 + 10 * Math.sin(t * 3), 980, 1640); g.lineTo(980, 1750); g.closePath(); fill(C.coral); for (let i = 0; i < 4; i++) circ(500 + i * 130, 1680 + 14 * (i % 2), 20, C.coralL); });
      if (t > no - 0.05) at2(800, 1420, () => { rect(-170, -86, 340, 168, "#FFF", 40); poly([[-140, 40], [-70, 70], [-210, 120]], "#FFF"); text(t > al - 0.05 ? "3 A.M.!" : "QUIET!", 0, 28, 84, C.coralS); }, { s: pr(t, no - 0.05, 0.3, E.back) * (1 + 0.05 * Math.sin(t * 11)) }); });
  }

  // ---------- 7. told to go ----------
  function moveScene(t) {
    const A = "vo07", tl = w(A, 4), mo = w(A, 6), nb = w(A, 12), as = w(A, 13), bd = w(A, 15); sky("#0E7F86", "#FFF0C2", 800); cloud(170, 600, 0.55, "#FFF"); road(1040, "#3B8F6A", "#54B588"); [[1010, 2], [812, 3]].forEach(([x, k], i) => shop(x, 1050, 0.66, t, { k, br: 1, flat: 1, mug: { look: [-0.8, 0], mood: -1 }, seed: i }));
    // the one with the board
    const p = pr(t, tl - 0.05, 0.3, E.back); bird("king", 640, 1050, { t, s: 1.5, f: -1, look: [0.9, 0], w: 0.2 + 0.2 * Math.sin(t * 6), open: 0 }); hat(640, 1050, 1.32, -1, t, -22); line([[560, 960], [500, 800]], "#7A3B12", 16); at2(470, 730, () => { rect(-196, -84, 392, 176, "rgba(20,5,50,.35)", 22); rect(-200, -96, 392, 176, C.coral, 22); text("MOVE", -4, -14, 78, "#FFF", { sh: C.coralS }); text("OUT", -4, 60, 78, "#FFF", { sh: C.coralS }); }, { s: 0.5 + 0.5 * p, r: 0.05 * Math.sin(t * 9) });
    // the flock leaves with its luggage
    for (let i = 0; i < 5; i++) { const s0 = mo + i * 0.2, u = pr(t, s0, 2.2, E.in), x = 90 + i * 74, y = 960 - (i % 2) * 70; swift(lerp(x, -260, u) + 8 * Math.sin(t * 3 + i), lerp(y, 560 + i * 20, u) + 9 * Math.sin(t * 5 + i), 0.66, t, { f: t > s0 ? -1 : 1, seed: i, look: [t > s0 ? 0.3 : 0.8, -0.2], sad: 1 }); const X = lerp(x, -260, u) + 8 * Math.sin(t * 3 + i), Y = lerp(y, 560 + i * 20, u) + 44 + 9 * Math.sin(t * 5 + i); if (t > tl) { line([[X, Y - 16], [X, Y]], "#5E2A10", 5); rect(X - 25, Y, 50, 36, ["#A9572A", "#4A7BE0", C.coralS][i % 3], 7); rect(X - 25, Y + 14, 50, 6, C.yelS); } }
    // the form
    rect(-40, 1210, W + 80, 800, "#1D4F6E"); rect(-40, 1210, W + 80, 16, "#2F739A"); halo(420, 1560, [440, 300], ["#235B7D", "#2A698F"]); const q = pr(t, as - 0.05, 0.3, E.back), zz = pr(t, bd - 0.05, 0.3, E.back); swift(215, 1610 + 8 * Math.sin(t * 3), 2.9, t, { sit: 1, look: [0.8, -0.2 + 0.2 * Math.sin(t * 2)], sad: 1, open: t > nb ? 0.25 : 0, seed: 0.6 }); [150, 440].forEach((x, i) => { const u = mod(t * 0.7 + i * 0.5, 1); if (t > nb) ell(i ? 372 : 214, 1610 + 180 * u, 13 * (1 - u * 0.5), 20 * (1 - u * 0.5), "#7FD8FF"); });
    at2(750, 1530, () => { rect(-256, -290, 526, 620, "rgba(5,10,40,.4)", 24); rect(-264, -304, 526, 620, "#A9572A", 24); rect(-232, -260, 462, 544, "#FFF6E3", 10); rect(-90, -330, 180, 64, "#8E97C8", 16); circ(0, -330, 24, "#8E97C8"); text("ASK FIRST:", 0, -160, 72, C.ink); ["NEIGHBOURS", "SHOPS", "BIRDS"].forEach((s, i) => { const y = -78 + i * 122; rect(-210, y - 6, 74, 74, "#FFF", 10); g.beginPath(); g.roundRect(-210, y - 6, 74, 74, 10); g.strokeStyle = C.ink; g.lineWidth = 7; g.stroke(); text(s, -118, y + 50, 47, C.ink, { al: "left" }); if (i < 2) { const m = pr(t, Z.move[0] + 0.5 + i * 0.4, 0.25, E.back); if (m > 0) at2(-173, y + 30, () => line([[-24, 0], [-6, 20], [34, -30]], C.mintS, 15), { s: m }); } }); if (zz > 0) { ring(-173, 197, 52 * zz + 3 * Math.sin(t * 8), C.coral, 12); at2(120, 190, () => text("?", 0, 34, 150, C.coral), { s: zz, r: 0.15 }); } else if (q > 0) ring(-173, 197, 52 * q, C.coral, 12); }, { r: 0.03 + 0.012 * Math.sin(t * 2.4) });
  }

  // ---------- 8. look across the road, then listen ----------
  function buyScene(t) {
    const A = "vo08", ab = w(A, 4), lk = w(A, 7), nw = w(A, 11), li = w(A, 13), L = t > li ? 1 : 0, K = pr(t, lk - 0.15, 0.4, E.back); sky("#5A35B0", "#FFD0B8", 780); cloud(560, 600, 0.5, "#FFE9DF"); road(1040, "#3A3670", "#5C5690"); for (let i = 0; i < 6; i++) rect(420 + mod(i * 90 - 0, 540), 1064, 50, 10, C.yelL, 4);
    // home above the shops, with a balcony; across the road a house with no windows
    rect(-40, 520, 380, 526, "#8CEBCB"); rect(300, 520, 40, 526, "#4FC9A2"); rect(-40, 520, 380, 16, "#D6FFF0"); rect(20, 880, 280, 166, C.navy, 6); rect(-40, 850, 420, 34, C.coral, 6); for (let i = 0; i < 7; i++) rect(-40 + i * 60, 884, 30, 22, i % 2 ? "#FFF" : C.coralL, 4); rect(50, 560, 150, 210, "#2A8C7A", 6); shop(870, 1050, 0.92, t, { k: 0, br: 1, flat: 1, mug: { look: [-0.8, -0.4], open: L ? 0.6 + 0.4 * Math.sin(t * 12) : 0.1, mood: 0 }, sc: 1 + 0.02 * L * Math.sin(t * 12) }); horn(780, 500 + 36, 0.5, -1, t, L);
    bird("goose", 236, 842, { t, s: 1.12, look: [0.9, t > li ? -0.2 : 0.3], w: L ? 1.1 : 0.9, sq: 0.03 * Math.sin(t * 3), open: 0 }); for (let i = 0; i < 7; i++) rect(-20 + i * 62, 776, 10, 78, "#FFF6E3"); rect(-40, 766, 420, 16, "#FFF6E3", 6); if (K > 0.1 && !L) at2(306, 634, () => { rect(-34, -22, 74, 44, C.ink, 10); rect(34, -28, 26, 56, "#8E97C8", 8); }, { s: K }); if (L) { for (let i = 0; i < 3; i++) { const u = mod(t * 1.3 + i / 3, 1); g.save(); g.globalAlpha *= 1 - u; g.beginPath(); g.arc(310, 620, 40 + 90 * (1 - u), -0.7, 0.7); g.strokeStyle = C.yel; g.lineWidth = 11; g.lineCap = "round"; g.stroke(); g.restore(); } tune(760, 640, -360, -30, t, 4, 1.3); }
    // through the glasses
    rect(-40, 1210, W + 80, 800, "#191048"); const vx = lerp(-300, 0, pr(t, lk - 0.1, 0.7, E.io)); const eyes2 = () => { g.beginPath(); g.arc(340, 1550, 280, 0, TAU); g.moveTo(1020, 1550); g.arc(740, 1550, 280, 0, TAU); }; at2(0, 0, () => { circ(340, 1550, 300, "#8E97C8"); circ(740, 1550, 300, "#8E97C8"); circ(340, 1550, 284, C.ink); circ(740, 1550, 284, C.ink); }); clip(eyes2, () => { rect(0, 1200, W, 800, "#8E6BE0"); halo(540, 1500, [500, 340], ["#9C7BEA", "#AD8DF3"]); const sw = 12 * Math.sin(t * 1.6); at2(540 + sw - vx, 2140, () => { shop(0, 0, 1.62, t, { k: 0, br: 1, flat: 1 }); shop(-490, 0, 1.62, t, { k: 1, flat: 1, lit: 1 }); shop(490, 0, 1.62, t, { k: 2, flat: 1, lit: 1 }); }); if (t > nw - 0.05) { [-139, 0, 139].forEach((x, i) => cross(540 + sw + x, 1638, 48, pr(t, nw - 0.05 + i * 0.1, 0.3, E.back))); } if (L) { ring(540 + sw, 1427, 74 + 8 * Math.sin(t * 9), C.coral, 13); tune(540 + sw, 1420, 330, -100, t, 3, 1.7); tune(540 + sw, 1420, -330, -100, t + 0.3, 3, 1.7); [-1, 1].forEach((q) => circ(540 + sw + q * 13, 1427, 8 * (1 - blink(t, 0.6)), "#FFF")); } });
    if (t > li - 0.05) tag("LISTEN!", 540, 1812, 92, C.yel, C.ink, { s: pr(t, li - 0.05, 0.3, E.back) * (1 + 0.05 * Math.sin(t * 12)), r: -0.03 }); else if (t > lk) tag("ACROSS THE ROAD", 540, 1812, 60, C.cream, C.ink, { s: pr(t, lk, 0.3, E.back) });
  }

  // ---------- fixed on screen ----------
  function heads(t) {
    const o = (...a) => one(t, ...a);
    if (t > F - 0.33) return o(F - 0.28, 99, "THIS SHOPHOUSE", 98, C.cream, "SINGS ALL DAY", C.yel, { ss: 106 });
    o(0, Z.closer[0] + 0.12, "THIS SHOPHOUSE", 98, C.cream, "SINGS ALL DAY", C.yel, { ss: 106, p: 0.2 * hit(t, at("vo01", 2), 0.4) });
    o(Z.closer[0] + 0.26, w("vo02", 4) - 0.03, "LOOK CLOSER", 108, C.cream, t < w("vo02", 2) ? null : "NO WINDOWS", C.yel, { ss: 112 }); o(w("vo02", 4), Z.tape[0] + 0.1, "JUST A HOLE", 108, C.cream, t < w("vo02", 9) ? null : "NEAR THE ROOF", C.yel, { ss: 100 });
    o(Z.tape[0] + 0.26, w("vo03", 5) - 0.03, "THE SINGING?", 104, C.cream, t < w("vo03", 3) ? null : "A RECORDING", C.yel, { ss: 106 }); o(w("vo03", 5), Z.dusk[0] + 0.1, "IT\u2019S CALLING", 108, C.cream, t < w("vo03", 8) ? null : "SOMEBODY HOME", C.yel, { ss: 96 });
    o(Z.dusk[0] + 0.26, w("vo04", 6) - 0.03, "BEFORE DARK", 104, C.cream, t < w("vo04", 2) ? null : "IN THEY COME", C.yel, { ss: 108 }); o(w("vo04", 6), Z.soup[0] + 0.1, "THEY FIND THE WAY", 88, C.cream, t < w("vo04", 13) ? null : "BY LISTENING", C.yel, { ss: 108 });
    o(Z.soup[0] + 0.26, w("vo05", 8) - 0.03, "A NEST", 116, C.cream, t < w("vo05", 5) ? null : "MADE OF SPIT", C.yel, { ss: 108 }); o(w("vo05", 8), Z.town[0] + 0.1, "AND PEOPLE?", 106, C.cream, t < w("vo05", 13) ? null : "MAKE SOUP", C.yel, { ss: 116 });
    o(Z.town[0] + 0.26, w("vo06", 10) - 0.03, "HUNDREDS OF", 104, C.cream, t < w("vo06", 8) ? null : "BIRD HOUSES", C.yel, { ss: 110 }); o(w("vo06", 10), Z.move[0] + 0.1, "THE NEIGHBOURS", 98, C.cream, t < w("vo06", 13) ? null : "DIDN\u2019T SING ALONG", C.yel, { ss: 84 });
    o(Z.move[0] + 0.26, w("vo07", 12) - 0.03, "SO THE BIRDS", 104, C.cream, t < w("vo07", 5) ? null : "HAD TO MOVE", C.yel, { ss: 108 }); o(w("vo07", 12), Z.buy[0] + 0.1, "NOBODY ASKED", 100, C.cream, t < w("vo07", 14) ? null : "THE BIRDS", C.yel, { ss: 116 });
    o(Z.buy[0] + 0.26, w("vo08", 7) - 0.03, "BUYING ABOVE", 102, C.cream, t < w("vo08", 5) ? null : "THE SHOPS?", C.yel, { ss: 112 }); o(w("vo08", 7), w("vo08", 11) - 0.03, "LOOK ACROSS", 104, C.cream, t < w("vo08", 9) ? null : "THE ROAD", C.yel, { ss: 116 }); o(w("vo08", 11), at("vo09", 0) - 0.1, "NO WINDOWS?", 104, C.cream, t < w("vo08", 13) ? null : "LISTEN", C.yel, { ss: 124 });
  }
  const NOTES = [];

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  function world(t) {
    const S = [[Z.closer, sing, closerScene, 0, -1], [Z.tape, closerScene, tapeScene, 0, -1], [Z.dusk, tapeScene, duskScene, 1, 0], [Z.soup, duskScene, soupScene, 1, 0], [Z.town, soupScene, townScene, 1, 0], [Z.move, townScene, moveScene, 1, 0], [Z.buy, moveScene, buyScene, 1, 0], [Z.home, buyScene, (q) => sing(q - F), 0, 1]];
    for (const [z, a, b, dx, dy] of S) { if (t < z[0]) return a(t); if (inside(t, z)) return push(() => a(t), () => b(t), pr(t, ...z, E.io), dx, dy); }
    return sing(t - F); // time below zero runs into the first frame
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
