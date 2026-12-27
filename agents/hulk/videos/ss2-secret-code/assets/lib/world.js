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

  // ==================== What does the SS in SS2 stand for? ====================
  // Two letters in disguise -> the vault where they are unmasked -> the river the town grew along -> a compass -> 26 signs on an island, 8 of them fall into the next city -> a company inside the U -> two city halls -> the street again, loops.
  const F = Q.film, ASK = "vo09";
  const Z = { in: [at("vo02", 0) - 0.4, 0.5], map: [at("vo03", 0) - 0.32, 0.45], comp: [at("vo04", 0) - 0.32, 0.45], isl: [at("vo05", 0) - 0.36, 0.5], usj: [at("vo07", 0) - 0.36, 0.5], buy: [at("vo08", 0) - 0.32, 0.45], home: [at("vo09", 0) - 0.42, 0.5] };
  const w = (v, i) => at(v, i) - 0.02;
  const sky = (a, b, y = 800) => { g.fillStyle = a; g.fillRect(-40, -40, W + 80, H + 80); halo(540, y, [1200, 940, 720, 520, 340], [0.12, 0.24, 0.38, 0.54, 0.72].map((q) => mix(a, b, q))); };

  // ---------- 1. the street: two letters in disguise ----------
  const VAULT = [540, 1560];
  function vaultDoor(t, open = 0) {
    const [x, y] = VAULT; circ(x, y + 12, 262, "rgba(10,2,40,.35)"); circ(x, y, 256, "#1A1450"); circ(x, y, 240, "#5A63C9"); circ(x, y - 6, 228, "#7E88E6"); circ(x, y, 196, "#4A52B4");
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; circ(x + Math.cos(a) * 212, y + Math.sin(a) * 212, 11, "#2B2F73"); circ(x + Math.cos(a) * 212 - 2, y + Math.sin(a) * 212 - 3, 7, "#B9C0FF"); }
    const st = Math.floor(t * 2.5), a = (st + pr(t * 2.5 - st, 0, 0.35, E.back)) * 0.42 + open * 5;
    at2(x, y, () => { for (let i = 0; i < 5; i++) at2(0, 0, () => { rect(-13, -178, 26, 110, C.yelS, 12); rect(-13, -178, 12, 110, C.yel, 8); circ(0, -178, 22, C.coralS); circ(-3, -182, 17, C.coral); }, { r: (i / 5) * TAU }); }, { r: a });
    circ(x, y, 108, "#1A1450"); circ(x, y, 98, C.yel); circ(x, y - 4, 88, C.yelL); text("?", x, y + 52, 150, C.ink);
  }
  const worm = (x, y, t, c = "#FF8FA8") => at2(x, y, () => { const p = []; for (let i = 0; i < 9; i++) p.push([i * 15 - 60, Math.sin(t * 4 + i * 0.8) * 7 - (i > 6 ? (i - 6) * 16 : 0)]); line(p, "#D95F80", 30); line(p, c, 23); const [a, b] = p[8]; rect(a - 24, b - 10, 22, 14, "#120A34", 6); rect(a + 2, b - 10, 22, 14, "#120A34", 6); rect(a - 6, b - 8, 10, 4, "#120A34"); });
  function street(t) { // below zero it is the end of the film
    sky("#1E6FD9", "#8BE4FF"); glow(850, 640, 250, "#FFE9B8", 0.5); circ(850, 640, 84, "#FFE9B8"); circ(850, 640, 66, "#FFF6DC");
    [[130, 560, 0.6, 9], [960, 520, 0.5, -8]].forEach(([x, y, s, v]) => cloud(x + v * t, y, s, "rgba(255,255,255,.9)"));
    skyline(GY, "#6D86EE", "#5570DB", "#FFF0B8", 3); ground(["#4CC98C", "#2F9E6C", "#5A2FB0", "#43208C"]);
    tree(44, GY + 4, 0.95); tree(1040, GY + 4, 0.85);
    // the sign goes a long way down
    rect(522, 940, 36, 420, "#C98A2B"); rect(522, 940, 14, 420, C.yel);
    vaultDoor(t); worm(215, 1770, t); bone(860, 1800, -0.4); gem(150, 1420, 0.8); gem(925, 1395, 0.62, "#7FD8FF", "#3AA0DD");
    rect(118, 912, 844, 30, "#C98A2B", 12); rect(118, 912, 844, 14, C.yel, 7); [210, 870].forEach((x) => { rect(x - 13, 940, 26, 76, "#C98A2B"); rect(x - 13, 940, 10, 76, C.yel); });
    const spook = t > 0 ? pr(t, at("vo01", 6), 0.12) : 0, hats = t < 0 ? pr(t, -0.75, 0.3, E.back) : 1, sh = t < 0 ? pr(t, -0.42, 0.24, E.back) : 1, whisper = t > 0 ? pr(t, at("vo01", 3), 0.2) * (1 - spook) : 0;
    const by = 916, j = (d) => (t > 0 ? 46 * Math.abs(Math.sin(clamp((t - at("vo01", 3) - d) / 0.36) * Math.PI)) : 0);
    letter("S", 278, by, { t, s: 1.5, c: "blue", hat: hats, shades: sh * (1 - 0.0 * spook), look: [0.8, 0], r: 0.07 * whisper + 0.03 * Math.sin(t * 2.2), seed: 1, air: j(0) + 26 * hit(t, at("vo01", 6), 0.3) * (t > 0), shock: spook });
    letter("S", 540, by, { t, s: 1.5, c: "coral", hat: hats, shades: sh, look: [-0.8, 0], r: -0.07 * whisper - 0.03 * Math.sin(t * 2.2 + 0.6), seed: 2, air: j(0.12) + 26 * hit(t, at("vo01", 6), 0.3) * (t > 0), shock: spook });
    letter("2", 802, by, { t, s: 1.5, c: "mint", look: [Math.sin(t * 2.4) > 0 ? -0.9 : -0.3, -0.2], seed: 3, air: t > 0 ? 40 * Math.abs(Math.sin(clamp((t - at("vo01", 5) - 0.25) / 0.36) * Math.PI)) : 0 });
    // the detective
    const bx = 104, lift = Math.sin(t * 2.1) * 5; bird("hornbill", bx, GY + 14, { t, s: 1.12, look: [0.9, -0.4], w: 0.2, open: spook * 0.6 });
    glass(bx + 92, GY - 128 + lift, 62, () => { const b = { look: [0.7, -0.5], shock: 0, lid: 0, blink: blink(t, 1.2) }; circ(0, 0, 80, C.navyL); eye(4, 2, 50, b, C.navyL); }, { rot: 2.1 });
    bird("king", 1002, GY + 14, { t, f: -1, s: 0.95, look: [0.8, -0.5], shock: spook * 0.7 });
  }

  // ---------- 2. the vault: unmasked ----------
  function vault(t) {
    sky("#3A1590", "#9B5BF2", 760);
    [[300, -0.16], [780, 0.16]].forEach(([x, r]) => at2(x, -40, () => { g.globalAlpha *= 0.16; poly([[-60, 0], [60, 0], [330, 1300], [-330, 1300]], "#FFE9B8"); }, { r }));
    const no = w("vo02", 1), no2 = w("vo02", 2), back = w("vo02", 3), a = w("vo02", 6), b = w("vo02", 9), wrong = t < back + 0.12, bad = pr(t, no2 + 0.36, 0.16, E.back) * (1 - pr(t, back - 0.02, 0.12)), sk = Math.sin(t * 60) * 9 * hit(t, no2 + 0.36, 0.4);
    rect(0, 1010, W, H, "#26105F"); rect(0, 1010, W, 16, "#C98A2B"); rect(90, 748, 900, 24, "#C98A2B", 8); rect(90, 748, 900, 10, C.yel, 5); [150, 906].forEach((x) => { poly([[x, 772], [x + 24, 772], [x + 24, 812]], "#A86E1E"); });
    const k1 = wrong ? pr(t, no, 0.26, E.back) * (1 - pr(t, back - 0.05, 0.15, E.in)) : pr(t, a, 0.4, E.back), k2 = wrong ? pr(t, no2, 0.26, E.back) * (1 - pr(t, back - 0.05, 0.15, E.in)) : pr(t, b, 0.4, E.back);
    const hop = (d) => 34 * Math.abs(Math.sin(clamp((t - w("vo02", 4) - d) / 0.34) * Math.PI));
    letter(wrong ? "SUB" : "SUNGAI WAY", 540 + sk, 752, { t, s: 1.06, size: 112, c: "blue", k: Math.max(k1, 0), look: [0, 0.5], seed: 1, air: hop(0), sq: 0.18 * hit(t, a + 0.1, 0.4), shock: bad > 0.3 ? 0.5 : 0, arms: pr(t, a, 0.2) });
    letter(wrong ? "SECTION" : "SUBANG", 540 - sk, 1014, { t, s: 1.06, size: 112, c: "coral", k: Math.max(k2, 0), look: [0, -0.5], seed: 2, air: hop(0.14), sq: 0.18 * hit(t, b + 0.1, 0.4), shock: bad > 0.3 ? 0.5 : 0, arms: pr(t, b, 0.2) });
    if (bad > 0) { cross(778, 634, 72, bad); cross(902, 898, 72, bad); }
    // the pictures on the lower wall: dark until they are named
    const frame = (x, on, name, fn) => { rect(x - 226, 1326, 452, 402, "#160845", 18); rect(x - 220, 1318, 440, 396, "#C98A2B", 16); rect(x - 220, 1318, 440, 14, C.yel, 7); rect(x - 200, 1340, 400, 352, "#1A0D4A", 6); clip(() => box(x - 200, 1340, 400, 352, 6), () => { g.save(); g.globalAlpha *= clamp(on); g.translate(x, 1692); fn(); g.restore(); if (on < 1) at2(x, 1540, () => text("?", 0, 0, 170, "#4A2FA0"), { a: 1 - clamp(on) }); }); if (on > 0) tag(name, x, 1752, 46, C.yel, C.ink, { s: E.back(clamp(on)) }); };
    frame(276, pr(t, a, 0.3, E.lin), "WAY RIVER", () => { rect(-210, -360, 420, 370, "#7FD8FF"); rect(-210, -170, 420, 180, "#3FBF7F"); poly([[-60, -170], [20, -170], [190, 10], [-120, 10]], "#2B8CE6"); poly([[-40, -170], [6, -170], [140, 10], [-80, 10]], "#49B4FF"); for (let i = 0; i < 4; i++) { const q = mod(t * 0.5 + i / 4, 1); line([[-20 + q * 30, -160 + q * 160], [-20 + q * 30 + 26 + q * 40, -160 + q * 160]], "#D5F3FF", 3 + 5 * q); } house(-140, -96, 0.95, "#FFF1D6", C.coral); house(132, -120, 0.8, "#FFE0A8", "#7B4DE0"); tree(-180, -10, 1.5); tree(182, -30, 1.3); circ(150, -300, 32, "#FFF6DC"); });
    frame(804, pr(t, b, 0.3, E.lin), "SUBANG", () => { rect(-210, -360, 420, 370, "#FFC58A"); circ(0, -190, 90, "#FFE9B8"); rect(-210, -150, 420, 160, "#3FBF7F"); rect(-210, -70, 420, 80, "#2F9E6C"); [[-150, -140, 0.8], [-52, -146, 0.8], [48, -146, 0.8], [146, -140, 0.8]].forEach(([x, y, s], i) => house(x, y + 14, s, i % 2 ? "#FFF1D6" : "#D6FFF0", i % 2 ? C.coral : "#2657C9")); [[-170, 0], [-80, -10], [90, -8], [174, 0]].forEach(([x, y]) => tree(x, y, 1.4)); });
    bird("king", 540, 1870, { t, s: 1.05, look: [t > b ? 0.8 : -0.8, -0.8], shock: 0.5 * hit(t, a, 0.7) }); rect(0, 1870, W, 80, "#1A0A45");
  }

  // ---------- 3. the town grows along the river ----------
  const RV = (u) => [540 + 250 * Math.sin(u * 6.6 + 0.5), -40 + u * 2000], RVY = (y) => RV((y + 40) / 2000)[0];
  const HUTS = []; for (let i = 0, n = 0; i < 90; i++) { const y = 560 + i * 15.5, sd = i % 2 ? 1 : -1, x = RVY(y) + sd * (150 + rnd(i + 3) * 190); if (x < 60 || x > 1020 || (x < 330 && y < 740) || (x > 640 && y > 1380 && y < 1580) || (y > 1085 && y < 1290) || (y > 820 && y < 1080 && x > 250 && x < 830)) continue; if (HUTS.some(([a, b]) => Math.hypot(a - x, (b - y) * 1.1) < 92)) continue; HUTS.push([x, y, n++]); }
  function map(t) {
    rect(-40, -40, W + 80, H + 80, "#2FA874"); for (let i = 0; i < 26; i++) ell(rnd(i + 5) * W, rnd(i * 3 + 2) * H, 90 + rnd(i) * 90, 40 + rnd(i * 2) * 40, i % 2 ? "#36B57E" : "#299A6A");
    const p = []; for (let u = 0; u <= 1.001; u += 0.02) p.push(RV(u)); line(p, "#1F7F58", 176); line(p, "#2B8CE6", 158); line(p, "#49B4FF", 120);
    for (let i = 0; i < 16; i++) { const u = mod(i / 16 + t * 0.05, 1), [x, y] = RV(u), [x2, y2] = RV(u + 0.012), o = (rnd(i) - 0.5) * 70; line([[x + o, y], [x2 + o, y2]], "#BFEBFF", 7); }
    const s0 = w("vo03", 1), s1 = w("vo03", 8) + 0.2, front = lerp(700, 1760, pr(t, s0, s1 - s0, E.lin));
    for (let i = 0; i < 24; i++) { const x = rnd(i * 7 + 1) * W, y = 520 + rnd(i * 5 + 8) * 1380; if (Math.abs(x - RVY(y)) > 130 && !HUTS.some(([a, b]) => Math.hypot(a - x, b - y) < 80) && !(y > 1080 && y < 1290)) tree(x, y, 1.05, "#1F9A66", "#17754E"); }
    HUTS.slice().sort((a, b) => a[1] - b[1]).forEach(([x, y, n]) => { const a = y < 700 ? -9 : s0 + ((y - 700) / 1100) * (s1 - s0), k = pr(t, a, 0.35, E.back); if (k > 0) house(x, y, 0.86 * k, ["#FFF1D6", "#D6FFF0", "#FFE0A8", "#E9DDFF"][n % 4], [C.coral, "#2657C9", "#7B4DE0", "#E8871A"][n % 4], { sq: 0.25 * hit(t, a + 0.1, 0.4) }); });
    // the goose rides the front
    const u = (clamp(front, 640, 1760) + 40) / 2000, [bx, byy] = RV(u); at2(bx, byy, () => { g.beginPath(); g.moveTo(-84, -18); g.lineTo(84, -18); g.quadraticCurveTo(64, 34, 34, 34); g.lineTo(-40, 34); g.quadraticCurveTo(-66, 30, -84, -18); g.closePath(); fill("#A9572A"); rect(-88, -26, 176, 14, C.yel, 6); }, { r: Math.sin(t * 3) * 0.05 }); bird("goose", bx - 6, byy - 16, { t, s: 0.82, legs: false, look: [0.7, 0.4], w: 1.6 });
    const k1 = pr(t, w("vo03", 0), 0.3, E.back), k2 = pr(t, w("vo03", 5), 0.35, E.back), k3 = pr(t, w("vo03", 8), 0.35, E.back), got = w("vo03", 13), nm = w("vo03", 15);
    tag("PJ", 180, 600, 96, C.navy, C.cream, { s: k1 }); const j1 = clamp((t - got) / 0.42), j2 = clamp((t - got - 0.1) / 0.42);
    tag("SUNGAI WAY", 300, 1010, 62, "#2657C9", "#FFF", { s: k2 * (1 - j1) || (t > got ? 0 : k2) }); tag("SUBANG", 838, 1500, 80, C.coralS, "#FFF", { s: k3 });
    if (t > got - 0.05) { const e1 = E.io(j1), e2 = E.io(j2); letter("S", lerp(300, 408, e1), lerp(1040, 1014, e1) - 160 * Math.sin(j1 * Math.PI), { t, s: lerp(0.5, 1.6, e1), c: "blue", look: [0.7, 0], seed: 1, sq: 0.25 * hit(t, got + 0.42, 0.4), arms: pr(t, nm, 0.2) }); letter("S", lerp(838, 672, e2), lerp(1530, 1014, e2) - 200 * Math.sin(j2 * Math.PI), { t, s: lerp(0.5, 1.6, e2), c: "coral", look: [-0.7, 0], seed: 2, sq: 0.25 * hit(t, got + 0.52, 0.4), arms: pr(t, nm, 0.2) }); confetti(t, nm, 540, 800, 30, { seed: 4 }); }
  }

  // ---------- 4. the compass ----------
  function compass(t) {
    sky("#0B5C6B", "#37C6BE", 780); rect(0, 1010, W, H, "#0A4353"); rect(0, 1010, W, 16, "#2FE0C8");
    const A = "vo04", s0 = w(A, 0), u0 = w(A, 4), fl = u0 + 0.04, north = t > fl + 0.1, back = 1 - pr(t, u0 - 0.1, 0.2, E.in), k = (i) => (north ? pr(t, [u0 + 0.34, u0 + 0.46, w(A, 5)][i], 0.34, E.back) : pr(t, w(A, 1 + i), 0.34, E.back) * back);
    const flip = Math.abs(Math.cos(clamp((t - fl) / 0.24) * Math.PI)), jm = (i) => 0.12 * hit(t, s0 + i * 0.22, 0.3);
    [["PETALING", 682, "blue"], ["JAYA", 846, "mint"], [north ? "UTARA" : "SELATAN", 1010, north ? "coral" : "org"]].forEach(([wd, y, c], i) => { const o = { t, s: 1, size: 118, c, k: Math.max(k(i), 0), al: "left", legs: 0, eyes: i ? 0 : 1, look: [0.6, i ? 0 : 0.7], sq: jm(i) + 0.14 * hit(t, w(A, north ? 5 : 3) + 0.08, 0.35) * (i === 2) }; if (i === 2) at2(0, y - 78, () => at2(0, 78, () => letter(wd, 110, 0, o)), { sy: Math.max(flip, 0.02) }); else letter(wd, 110, y, o); });
    bird("king", 966, 1014, { t, f: -1, s: 1.0, look: [0.8, t > w(A, 6) ? -0.9 : 0.5], shock: 0.5 * hit(t, w(A, 3), 0.6) });
    // the needle
    const X = 540, Y = 1580, R = 282, S1 = w(A, 3), N1 = w(A, 6), ang = keys(t, [[0, 0.9], [s0 - 0.2, 2.2, 0.9], [w(A, 1), 4.4, 0.9]], E.io), aS = lerp(ang, Math.PI, pr(t, S1 - 0.12, 0.7, E.spring)), a = lerp(aS, TAU, pr(t, N1 - 0.12, 0.8, E.spring));
    circ(X, Y + 14, R + 20, "rgba(5,20,40,.35)"); circ(X, Y, R + 18, "#C98A2B"); circ(X, Y - 4, R + 12, C.yel); circ(X, Y, R - 8, "#FFF6E3"); circ(X, Y, R - 40, "#FDE9C4");
    for (let i = 0; i < 24; i++) { const q = (i / 24) * TAU; line([[X + Math.sin(q) * (R - 20), Y - Math.cos(q) * (R - 20)], [X + Math.sin(q) * (R - (i % 6 ? 34 : 46)), Y - Math.cos(q) * (R - (i % 6 ? 34 : 46))]], "#B98B4E", i % 6 ? 4 : 8); }
    const lit = (at0) => pr(t, at0, 0.2) , big = (s, dx, dy, on) => at2(X + dx, Y + dy, () => { if (on > 0) circ(0, 0, 58 * on, C.coral); text(s, 0, 32, 92, on > 0.5 ? "#FFF" : C.ink); }, { s: 1 + 0.25 * on });
    big("N", 0, -R + 100, lit(N1)); big("S", 0, R - 100, lit(S1) * (1 - lit(u0))); text("W", X - R + 92, Y + 26, 70, "#B98B4E"); text("E", X + R - 92, Y + 26, 70, "#B98B4E");
    at2(X, Y, () => { poly([[-34, 0], [0, -138], [34, 0]], C.coral); poly([[0, -138], [34, 0], [0, 0]], C.coralS); poly([[-34, 0], [0, 138], [34, 0]], C.navyL); poly([[0, 138], [34, 0], [0, 0]], C.navy); }, { r: a }); circ(X, Y, 26, C.yelS); circ(X, Y - 3, 19, C.yelL);
    bird("goose", 170, 1880, { t, s: 1.05, look: [0.8, -0.6], shock: 0.6 * hit(t, S1, 0.5) + 0.6 * hit(t, N1, 0.5), rot: 0.05 * Math.sin(t * 9) }); rect(0, 1878, W, 80, "#073341");
  }

  // ---------- 5. 26 signs, and 8 of them are in the next city ----------
  const FIRST = 12, LAST = 19, TOTAL = 26; // SS1 to SS26; SS12 to SS19 come under Subang Jaya
  const T0 = 90, cells = []; for (let n = 1; n <= TOTAL; n++) { const grp = n < FIRST ? 0 : n <= LAST ? 1 : 2, i = n - [1, FIRST, LAST + 1][grp], cols = [4, 3, 3][grp]; cells.push({ n, grp, c: i % cols, r: Math.floor(i / cols) }); }
  const GX = [66, 452, 748];
  const slab = (x, y, wd, g1, g2) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + wd, y); g.lineTo(x + wd - 26, y + 62); g.lineTo(x + wd * 0.7, y + 84); g.lineTo(x + wd * 0.45, y + 70); g.lineTo(x + 34, y + 80); g.closePath(); fill("#7A3FA8"); g.beginPath(); g.moveTo(x + wd * 0.62, y); g.lineTo(x + wd, y); g.lineTo(x + wd - 26, y + 62); g.lineTo(x + wd * 0.7, y + 84); g.closePath(); fill("#63308F"); rect(x - 8, y - 12, wd + 16, 34, g2, 14); rect(x - 8, y - 14, wd + 16, 24, g1, 12); };
  function islands(t) {
    sky("#B23A86", "#FFB07C", 760); [[120, 560, 0.7, 10], [940, 640, 0.8, -9], [180, 1330, 0.9, -8], [930, 1380, 0.75, 9], [90, 1830, 1, 7], [1000, 1860, 1, -7]].forEach(([x, y, s, v]) => cloud(x + v * (t - 20), y, s, "rgba(255,246,227,.75)"));
    const two = w("vo05", 4), inpj = w("vo05", 7), fif = w("vo05", 8), isnt = w("vo05", 9), a = w("vo06", 1), b = w("vo06", 3), drop = w("vo06", 4), land = drop + 0.62, lab = w("vo06", 6);
    const top = 984, low = 1700, k = clamp((t - drop) / 0.62), dy = (low - top) * (t < land ? E.in(k) * 0.999 : 1) - (t > land ? 34 * Math.abs(Math.sin(clamp((t - land) / 0.34) * Math.PI)) * (1 - clamp((t - land) / 0.34)) : 0), crack = pr(t, isnt, 0.3), shake = (t > isnt && t < drop ? Math.sin(t * 55) * 4 : 0) + Math.sin(t * 60) * 7 * hit(t, isnt, 0.4);
    // Subang Jaya below, with a gap waiting
    slab(40, low, 380, "#52D79A", "#2F9E6C"); slab(730, low, 310, "#52D79A", "#2F9E6C"); [[110, 0], [230, 1], [350, 2], [800, 3], [930, 1]].forEach(([x, q]) => house(x, low - 10, 1.0, ["#FFF1D6", "#D6FFF0", "#FFE0A8", "#E9DDFF"][q], [C.coral, "#2657C9", "#7B4DE0", "#E8871A"][q]));
    tag("SUBANG JAYA", 540, 1830, 76, C.mintS, "#FFF", { s: pr(t, lab - 0.02, 0.35, E.back) * (1 + 0.08 * hit(t, w("vo06", 7), 0.4)) });
    // the island on top: 11 + 8 + 7 signs
    const grp = (i, ox, oy) => { const wd = [356, 266, 266][i]; slab(GX[i] - 6 + ox, top + oy, wd + 12, i === 1 && t > land ? "#52D79A" : "#8BE07A", "#4FA85B"); cells.filter((c) => c.grp === i).forEach((c) => { const x = GX[i] + c.c * T0 + 42 + ox, y = top - 14 - (2 - c.r) * T0 - 42 + oy, isTwo = c.n === 2, is15 = c.n === 15, on = i === 1 ? pr(t, a + ((c.n - FIRST) / (LAST - FIRST)) * (b - a + 0.2), 0.12) : 0, y2 = isTwo ? pr(t, two, 0.15) : 0, r15 = is15 ? pr(t, fif, 0.15) : 0, hot = Math.max(on, r15), col = t > land && i === 1 ? "#22B58E" : hot > 0.5 ? C.coral : isTwo && y2 > 0.5 ? C.yel : i === 1 ? "#4B6FE8" : "#3D62DD", p = isTwo ? hit(t, two, 0.5) : is15 ? hit(t, fif, 0.5) + 0.5 * hit(t, isnt, 0.4) : on > 0 ? 0.35 * hit(t, a + ((c.n - FIRST) / (LAST - FIRST)) * (b - a + 0.2), 0.3) : 0; c.draw = () => at2(x, y, () => { rect(-41, -36, 82, 82, "rgba(30,10,80,.35)", 18); rect(-41, -41, 82, 82, col, 18); rect(-41, -41, 82, 10, "rgba(255,255,255,.28)", 8); text(String(c.n), 0, 18, 52, isTwo && y2 > 0.5 ? C.ink : "#FFF"); }, { s: 1 + 0.5 * p, r: is15 ? 0.12 * Math.sin(t * 40) * hit(t, isnt, 0.5) : 0 }); c.hot = p >= 0.02; if (!c.hot) c.draw(); }); cells.filter((c) => c.grp === i && c.hot).forEach((c) => c.draw()); };
    grp(0, 0, 0); grp(2, 0, 0);
    if (crack > 0 && t < drop + 0.1) [434, 733].forEach((x) => line([[x, top - 280], [x - 9, top - 200], [x + 8, top - 130], [x - 7, top - 60], [x + 3, top + 70]].slice(0, 1 + Math.ceil(crack * 4)), "#FFF6E3", 8));
    grp(1, shake * (t < drop ? 1 : 0), dy);
    if (t > land) { for (let i = 0; i < 10; i++) { const u = (t - land) / 0.5; if (u < 1) circ(540 + (i - 4.5) * (36 + 40 * u), low + 24 - 30 * u, 26 * (1 - u), "#FFE9C4"); } }
    tick(GX[0] + T0 + 82, top - 14 - 2 * T0 - 84, 34, pr(t, inpj, 0.3, E.back)); if (t < drop) cross(GX[1] + 42 + 36, top - 14 - T0 - 84, 34, pr(t, isnt, 0.3, E.back));
    // passengers
    const gx = 585, gy = top - 14 - 3 * T0 + 4 + dy; bird("goose", gx, gy, { t, s: 0.68, look: [t < drop ? -0.6 : 0, t > drop && t < land ? 1 : 0], shock: t > isnt ? 0.9 : 0, w: t > drop && t < land ? -1.4 + Math.sin(t * 40) * 0.6 : 1.8, open: t > drop && t < land ? 0.9 : 0 });
    bird("hornbill", 130, top - 14 - 3 * T0 + 4, { t, s: 0.8, look: [0.8, t > drop ? 1 : 0], open: t > drop ? 0.6 : 0, shock: t > drop ? 0.6 : 0 }); rect(868, top - 3 * T0 - 70, 14, 58, C.navyS); tag("PJ", 875, top - 3 * T0 - 96, 78, C.navy, C.cream, { r: 0.03 });
  }

  // ---------- 6. a company inside the U ----------
  function usj(t) {
    sky("#D9480F", "#FFC857", 760); skyline(GY, "#F08A3C", "#E07428", "#FFE9A8", 11); ground(["#F2B441", "#C9811F", "#8C3A1E", "#6B2716"]);
    const A = "vo07", you = w(A, 2), hid = w(A, 4), rows = [w(A, 7), w(A, 8), w(A, 9)], dev = w(A, 10), away = pr(t, hid - 0.1, 0.45, E.io), op = pr(t, hid, 0.3, E.back);
    // houses go up on a site under the street
    const SY = 1800; rect(-40, SY, W + 80, 200, "#4CC98C"); rect(-40, SY + 26, W + 80, 200, "#2F9E6C"); clip(() => box(40, 1300, 1000, SY - 1300 + 4, 34), () => { rect(40, 1300, 1000, 600, "#FFB45C"); circ(540, 1800, 420, "#FFC983"); circ(540, 1800, 260, "#FFDDA6");
      rect(918, 1330, 20, SY - 1330, C.navy); rect(560, 1344, 440, 18, C.navy); [600, 700, 800].forEach((x) => line([[x, 1362], [x + 50, 1344]], C.navyL, 6)); rect(960, 1362, 40, 34, C.navyS, 4); const tr = 610 + 90 * Math.sin(t * 1.4); line([[tr, 1360], [tr, 1440]], C.ink, 5); rect(tr - 34, 1440, 68, 34, C.coralS, 5);
      [132, 312, 492, 672].forEach((x, i) => { const a = lerp(Z.usj[0] + 0.1, dev, i / 4), k = pr(t, a, 0.3, E.back), r = pr(t, a + 0.24, 0.3, E.in); if (k > 0) at2(x, SY + 2, () => { rect(-78, -118 * k, 156, 118 * k, ["#FFF1D6", "#D6FFF0", "#FFE0A8", "#E9DDFF", "#FFF1D6"][i], 6); if (k > 0.8) { rect(-20, -64, 42, 64, "#7A3B12", 4); rect(-62, -86, 32, 32, "#7FD8FF", 4); rect(34, -86, 32, 32, "#7FD8FF", 4); } if (r > 0) at2(0, -112 - 260 * (1 - r), () => { poly([[-98, 0], [0, -84], [98, 0]], [C.coral, "#2657C9", "#7B4DE0", "#E8871A", C.coral][i]); if (r < 1) line([[0, -84], [0, -500]], C.ink, 5); }); }); });
    });
    bird("hornbill", 880, SY + 6, { t, f: -1, s: 1.15, look: [0.7, -0.6], w: 1.7 + 0.5 * Math.sin(t * 6) }); hat(880, SY + 6, 1.15, -1, t);
    letter("S", lerp(540, 1290, away), 1012, { t, s: 1.55, c: "mint", look: [-0.7, 0], seed: 2, shock: op * 0.8, run: away > 0 && away < 1 ? 1 : 0, air: 30 * Math.abs(Math.sin(clamp((t - w(A, 1) - 0.18) / 0.32) * Math.PI)) });
    letter("J", lerp(810, 1560, away), 1012, { t, s: 1.55, c: "coral", look: [-0.7, 0], seed: 3, shock: op * 0.8, run: away > 0 && away < 1 ? 1 : 0, air: 30 * Math.abs(Math.sin(clamp((t - w(A, 1) - 0.34) / 0.32) * Math.PI)) });
    const ux = lerp(270, 168, away);
    ["UNITED", "ESTATES", "PROJECTS"].forEach((wd, i) => { const k0 = clamp((t - hid - i * 0.1) / 0.42), e = E.io(k0), y = [698, 856, 1012][i]; if (k0 <= 0) return; letter(wd, lerp(ux - 70, 326, e), lerp(980, y, e) - 230 * Math.sin(k0 * Math.PI) * (1 - i * 0.2), { t, s: lerp(0.3, 0.98, e), size: 106, c: ["plum", "navy", "blue"][i], k: Math.max(pr(t, rows[i], 0.32, E.back), 0), al: "left", legs: 0, eyes: i ? 0 : 1, arms: i ? 0 : pr(t, dev, 0.2), look: [-0.4, 0.4], seed: i, sq: 0.16 * hit(t, rows[i] + 0.06, 0.35) }); });
    letter("U", ux, 1012, { t, s: 1.55, c: "org", look: [away ? 0.8 : 0.5, away ? -0.4 : 0], seed: 1, shock: 0.9 * hit(t, hid, 0.8), sq: 0.2 * hit(t, you, 0.4) - 0.14 * hit(t, hid, 0.4), air: 30 * Math.abs(Math.sin(clamp((t - w(A, 1)) / 0.32) * Math.PI)) + 60 * Math.abs(Math.sin(clamp((t - you) / 0.36) * Math.PI)) });
  }

  // ---------- 7. two houses, two city halls ----------
  const hall = (x, y, c, cs, name, on) => at2(x, y, () => { ell(0, 4, 200, 14, "rgba(10,2,40,.4)"); rect(-180, -150, 360, 150, "#FFF1D6", 6); rect(-196, -20, 392, 22, "#EFD3AE", 6); for (let i = 0; i < 5; i++) { rect(-150 + i * 68, -136, 28, 118, "#FFFDF4", 6); rect(-134 + i * 68, -136, 12, 118, "#EFD3AE", 4); } rect(-24, -104, 48, 86, "#7A3B12", 6); poly([[-206, -146], [0, -244], [206, -146]], c); poly([[0, -244], [206, -146], [60, -146]], cs); circ(0, -184, 24, "#FFF6E3"); line([[0, -184], [0, -198]], C.ink, 5); line([[0, -184], [10, -180]], C.ink, 5); [-1, 1].forEach((q) => eye(q * 34, -86, 0, { look: [0, 0], shock: 0, lid: 0, blink: 0 }, "#FFF")); tag(name, 0, 62, 56, c, "#FFF", { s: 1 + 0.12 * on }); }, { s: 1 });
  function buy(t) {
    sky("#2A1A86", "#7F5BF0", 780); stars(40, 20, 900, t, 5); skyline(GY, "#5A49C8", "#4536A6", "#FFE9A8", 21); ground(["#4CC98C", "#2F9E6C", "#35208A", "#281568"]);
    const A = "vo08", bu = w(A, 3), city = w(A, 6), not = w(A, 7), k = pr(t, city - 0.06, 0.75, E.io);
    [[270, "SS2", C.coral, "#FFF1D6"], [810, "SS15", "#2657C9", "#D6FFF0"]].forEach(([x, n, ro, c], i) => { house(x, GY + 4, 3.5, c, ro, { sq: 0.04 * hit(t, bu + i * 0.12, 0.4) }); tag(n, x, 726, 84, C.ink, "#FFF", { s: 1 + 0.2 * hit(t, w(A, 9), 0.4), r: i ? 0.03 : -0.03 });
      const p = [[x, GY + 30], [x, 1290], [x + (i ? 30 : -30), 1330], [x, 1380], [x, 1530]]; line(p, "#160845", 40); line(p, "#7E88E6", 28); line(p.map(([a, b]) => [a - 6, b]), "#B9C0FF", 7);
      if (k > 0 && k < 1) { const yy = lerp(GY + 30, 1530, k); at2(x, yy, () => { rect(-34, -24, 68, 48, "#FFF6E3", 6); line([[-30, -20], [0, 6], [30, -20]], C.coral, 6); }, { r: 0.2 * Math.sin(t * 14) }); }
      hall(x, 1764, [C.coral, "#2657C9"][i], [C.coralS, "#1B3F96"][i], ["PJ", "SUBANG JAYA"][i], hit(t, city + 0.68, 0.6)); });
    bird("king", 492, GY + 8, { t, s: 1.15, look: [Math.sin(t * 5) > 0 ? 0.9 : -0.9, k > 0 ? 0.8 : -0.2], w: -0.7 + 0.1 * Math.sin(t * 7) }); at2(604, GY - 74, () => { circ(0, 0, 26, C.yel); circ(0, 0, 12, "#3B2A9A"); rect(20, -7, 66, 14, C.yel, 5); rect(62, 0, 12, 24, C.yel, 3); rect(42, 0, 12, 18, C.yel, 3); }, { r: 1.45 + 0.14 * Math.sin(t * 7) });
  }

  // ---------- fixed on screen ----------
  function heads(t) {
    const o = (...a) => one(t, ...a), V = "vo04";
    if (t > F - 0.33) return o(F - 0.28, 99, "WHAT DOES THE", 88, C.cream, "\u201CSS\u201D STAND FOR?", C.yel, { ss: 96 });
    o(0, Z.in[0] + 0.12, "WHAT DOES THE", 88, C.cream, "\u201CSS\u201D STAND FOR?", C.yel, { ss: 96, p: 0.2 * hit(t, at("vo01", 6), 0.4) });
    o(w("vo02", 0) + 0.02, w("vo02", 3) - 0.02, "NOT \u201CSUB SECTION\u201D", 90, C.cream); o(w("vo02", 3) + 0.03, Z.map[0] + 0.1, "IT\u2019S 2 PLACES", 116, C.yel, null, null, { p: hit(t, at("vo02", 4), 0.4) });
    o(Z.map[0] + 0.28, w("vo03", 9) - 0.04, "PJ KEPT GROWING", 100, C.cream, t < at("vo03", 3) ? null : "along the Way River", C.yel, { ss: 58 }); o(w("vo03", 9), Z.comp[0] + 0.1, "SO THEY GOT", 100, C.cream, t < at("vo03", 14) - 0.05 ? null : "BOTH NAMES", C.yel, { ss: 92 });
    o(Z.comp[0] + 0.28, w(V, 3) - 0.02, "PJS?", 130, C.cream); o(w(V, 3) + 0.01, w(V, 4) - 0.04, "PJS = SOUTH", 120, C.yel, null, null, { p: hit(t, w(V, 3), 0.4) }); o(w(V, 4), w(V, 6) - 0.02, "PJU?", 130, C.cream); o(w(V, 6) + 0.01, Z.isl[0] + 0.12, "PJU = NORTH", 120, C.yel, null, null, { p: hit(t, w(V, 6), 0.4) });
    o(Z.isl[0] + 0.3, w("vo05", 4) - 0.04, "NOW IT GETS", 100, C.cream, "STRANGE", C.yel, { ss: 96 }); o(w("vo05", 4), Z.usj[0] + 0.12, "SS2 IS IN PJ", 112, C.cream, t < w("vo05", 8) ? null : "SS15 ISN\u2019T", C.yel, { ss: 100, p: 0.6 * hit(t, w("vo05", 9), 0.4) });
    o(Z.usj[0] + 0.3, w("vo07", 2) - 0.04, "AND USJ?", 124, C.cream); o(w("vo07", 2), Z.buy[0] + 0.1, "THE U HIDES", 104, C.cream, t < w("vo07", 5) ? null : "A COMPANY", C.yel, { ss: 100, p: 0.6 * hit(t, w("vo07", 6), 0.4) });
    o(Z.buy[0] + 0.28, w("vo08", 4) - 0.03, "BUYING A HOME?", 104, C.cream); o(w("vo08", 4), at("vo09", 0) - 0.1, "CHECK THE CITY", 108, C.yel, t < w("vo08", 7) ? null : "not just the letters", C.cream, { ss: 58 });
  }
  const NOTES = [
    [w("vo02", 6), Z.map[0], ["Sungai means river in Malay."]],
    [Z.comp[0] + 0.4, Z.isl[0], ["Selatan is south in Malay. Utara is north."]],
    [w("vo06", 1), Z.usj[0], ["SS1 to SS26. SS12 to SS19 come under", "Subang Jaya City Council."]],
    [w("vo07", 5), Z.buy[0], ["USJ = UEP Subang Jaya.", "UEP was short for United Estates Projects."]],
    [w("vo08", 4), Z.home[0], ["The city council you pay and", "complain to can be different."]],
  ];

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  function world(t) {
    if (t < Z.in[0]) return street(t);
    if (inside(t, Z.in)) { const k = pr(t, ...Z.in, E.io); return nest(() => street(t), () => vault(t), { x: VAULT[0] - 50, y: VAULT[1] - 88, w: 100 }, k, pr(k, 0, 0.3), 40); }
    if (t < Z.map[0]) return vault(t);
    if (inside(t, Z.map)) return push(() => vault(t), () => map(t), pr(t, ...Z.map, E.io), 0, 1);
    if (t < Z.comp[0]) return map(t);
    if (inside(t, Z.comp)) return push(() => map(t), () => compass(t), pr(t, ...Z.comp, E.io), 1, 0);
    if (t < Z.isl[0]) return compass(t);
    if (inside(t, Z.isl)) return push(() => compass(t), () => islands(t), pr(t, ...Z.isl, E.io), 0, -1);
    if (t < Z.usj[0]) return islands(t);
    if (inside(t, Z.usj)) return push(() => islands(t), () => usj(t), pr(t, ...Z.usj, E.io), 0, 1);
    if (t < Z.buy[0]) return usj(t);
    if (inside(t, Z.buy)) return push(() => usj(t), () => buy(t), pr(t, ...Z.buy, E.io), 1, 0);
    if (t < Z.home[0]) return buy(t);
    if (inside(t, Z.home)) return push(() => buy(t), () => street(t - F), pr(t, ...Z.home, E.io), 1, 0);
    return street(t - F); // time below zero runs into the first frame
  }

  // ---------- fixed on screen: titles, small print, the ask (from the-other-14) ----------
  const one = (t, a, b, s, size, c, sub, sc, { p = 0, ss = 50 } = {}) => { if (t < a - 0.05 || t >= b) return; const k = a <= 0 ? 1 : pr(t, a - 0.05, 0.3, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in); at2(540, ss > 80 ? 334 : 352, () => text(s, 0, 28, size, c, { sh: C.ink }), { s: k * o * (1 + 0.16 * p) }); if (sub) at2(540, ss > 80 ? 458 : 440, () => text(sub, 0, 14, ss, sc, { sh: C.ink }), { s: k * o }); };
  function note(t) { NOTES.forEach(([a, b, ls]) => { if (t < a || t > b + 0.1) return; g.save(); g.globalAlpha *= pr(t, a, 0.25) * (1 - pr(t, b, 0.1)); ls.forEach((s, i) => text(s, 540, 1230 + i * 40, 34, C.cream, { sh: "rgba(10,2,40,.75)", d: 2 })); g.restore(); }); }
  function button(t) {
    const f = at(ASK, 0), n = at(ASK, 1), m = at(ASK, 2), tap = fin(ASK) + 0.02, gone = 1 - pr(t, F - 0.42, 0.18, E.in), k = pr(t, f - 0.05, 0.4, E.back) * gone, p1 = hit(t, tap, 0.35); if (k <= 0) return;
    at2(540, 366, () => { rect(-352, -62, 704, 142, "#8E2340", 44); at2(0, 12 * p1, () => { rect(-352, -74, 704, 138, C.coral, 44); rect(-328, -65, 656, 18, "rgba(255,255,255,.22)", 9); text("Follow senanghomes", 0, 20, 66, "#FFF", { sh: C.coralS }); }); }, { s: k * (1 + 0.04 * hit(t, n, 0.4)) });
    const q = pr(t, m - 0.05, 0.35, E.back) * gone; if (q > 0) at2(540, 492, () => text("for more information like this", 0, 14, 48, C.cream, { sh: C.ink }), { s: q });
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
