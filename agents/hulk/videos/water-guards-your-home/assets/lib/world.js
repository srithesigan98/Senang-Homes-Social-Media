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
  // ==================== A cup of water guards your home ====================
  // The guard in the bend under the sink -> sink, shower, floor -> the smell comes up and is told no -> a watchmaker's bend, 1775 -> an empty home, the guard dries up -> the smell walks in -> not broken, thirsty -> sniff the bathroom -> back to the guard, loops.
  const F = Q.film, ASK = "vo09";
  const Z = { where: [at("vo02", 0) - 0.34, 0.45], smell: [at("vo03", 0) - 0.32, 0.45], maker: [at("vo04", 0) - 0.32, 0.45], empty: [at("vo05", 0) - 0.32, 0.45], thirst: [at("vo07", 0) - 0.32, 0.45], sniff: [at("vo08", 0) - 0.32, 0.45], home: [at("vo09", 0) - 0.34, 0.45] };
  const w = (v, i) => at(v, i) - 0.02;
  const sky = (a, b, y = 800) => { g.fillStyle = a; g.fillRect(-40, -40, W + 80, H + 80); halo(540, y, [1200, 940, 720, 520, 340], [0.12, 0.24, 0.38, 0.54, 0.72].map((q) => mix(a, b, q))); };
  const AQ = ["#2FA9F2", "#7FD8FF", "#1B7FCB"], SM = ["#A4CF3E", "#7DA82B", "#CDEB76"];

  // ---------- the cast ----------
  // a bad smell: a small green cloud with a grin
  const stink = (x, y, r, t, o = {}) => at2(x, y + r * 0.08 * Math.sin(t * 4 + (o.seed || 0)), () => { const s = o.seed || 0; [[-0.62, 0.18, 0.5], [0.6, 0.2, 0.52], [-0.3, -0.38, 0.55], [0.36, -0.36, 0.5], [0, 0.34, 0.62]].forEach(([a, b, c], i) => circ(a * r, b * r + r * 0.06, r * (c + 0.05 * Math.sin(t * 5 + i + s)), SM[1])); [[-0.6, 0.12, 0.44], [0.56, 0.14, 0.46], [-0.28, -0.42, 0.48], [0.34, -0.4, 0.44], [0, 0.18, 0.62]].forEach(([a, b, c], i) => circ(a * r, b * r, r * (c + 0.05 * Math.sin(t * 5 + i + s)), SM[0])); ell(-r * 0.34, -r * 0.62, r * 0.2, r * 0.1, SM[2], -0.5);
    const e = { look: [0, 0], shock: 0, lid: 0, blink: blink(t, s), ...o }; [-1, 1].forEach((q) => { eye(q * r * 0.28, -r * 0.08, r * 0.21, e, SM[1]); if (!e.shock) line([[q * r * 0.52, -r * 0.42], [q * r * 0.12, -r * 0.28]], C.ink, r * 0.09); }); if (e.shock > 0.3) ell(0, r * 0.4, r * 0.14, r * 0.18, C.ink); else { g.beginPath(); g.moveTo(-r * 0.3, r * 0.26); g.quadraticCurveTo(0, r * 0.62, r * 0.3, r * 0.26); g.closePath(); fill(C.ink); rect(-r * 0.12, r * 0.27, r * 0.11, r * 0.1, "#FFF", 2); } }, { s: o.s == null ? 1 : o.s, r: o.r || 0 });
  // the middle line of the bend: down from the sink, round, up, out and (if drop) down to the sewer
  const R = 210, HW = 78;
  const tube = (p, c, wd) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokeStyle = c; g.lineWidth = wd; g.lineCap = "butt"; g.lineJoin = "round"; g.stroke(); };
  const middle = (o) => { const p = [[-R, -o.up], [-R, 0]]; for (let i = 1; i <= 16; i++) { const a = Math.PI - (i / 16) * Math.PI; p.push([Math.cos(a) * R, Math.sin(a) * R]); } for (let i = 0; i <= 8; i++) { const a = Math.PI + (i / 8) * (Math.PI / 2); p.push([R + 100 + Math.cos(a) * 100, -50 + Math.sin(a) * 100]); } if (o.drop) { for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + (i / 8) * (Math.PI / 2); p.push([o.out - 100 + Math.cos(a) * 100, -50 + Math.sin(a) * 100]); } p.push([o.out, o.drop]); } else p.push([o.out, -150]); return p; };
  const along = (p, u) => { let L = 0; const d = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1])), S = d.reduce((a, b) => a + b, 0) * clamp(u); for (let i = 0; i < d.length; i++) { if (L + d[i] >= S) { const k = (S - L) / (d[i] || 1); return [lerp(p[i][0], p[i + 1][0], k), lerp(p[i][1], p[i + 1][1], k)]; } L += d[i]; } return p[p.length - 1]; };
  // x, y = middle of the bend. lv = how full it is, 1 = right
  function bend(x, y, s, t, o = {}) {
    const { up = 690, out = 580, drop = 0, lv = 1, f = 1, cap = 1, look = [0.5, -0.4], mouth = 0, mood = 1, shock = 0, lid = 0, inside2 = null, c = ["#4A5688", "#8E9AD8", "#B4BEF0"], quiet = 0 } = o, p = middle({ up, out, drop }), Y = lerp(286, -66, lv);
    at2(x, y, () => {
      tube(p.map(([a, b]) => [a, b + 10]), "rgba(10,4,40,.3)", 2 * HW + 52); tube(p, c[0], 2 * HW + 52); tube(p, c[1], 2 * HW + 38); tube(p, c[2], 2 * HW + 22); tube(p, "#1D1450", 2 * HW); if (!o.bare) { rect(-R - HW - 40, -up - 4, 2 * HW + 80, 40, c[0], 10); rect(-R - HW - 40, -up - 4, 2 * HW + 80, 28, c[2], 10); }
      if (lv > 0.01) { const A = o.amp == null ? 7 : o.amp; const lim = () => { g.beginPath(); g.moveTo(-R - 100, Y); for (let i = 0; i <= 24; i++) { const X = -R - 100 + i * ((2 * R + 200) / 24); g.lineTo(X, Y + A * Math.sin(X * 0.05 + t * 4)); } g.lineTo(R + 100, 330); g.lineTo(-R - 100, 330); g.closePath(); }; const q = p.slice(0, 19); q.push([R, -70]); clip(lim, () => { tube(q, AQ[0], 2 * HW); line(q.map(([a, b]) => [a * 0.88, b * 0.9 - 8]), "rgba(127,216,255,.55)", 26); for (let i = 0; i < 7; i++) { const u = mod(t * 0.35 + i / 7, 1), a = rnd(i) * Math.PI; circ(Math.cos(a) * (R + 30), Math.sin(a) * (R + 30) - u * 60, 5 + rnd(i * 3) * 6, `rgba(255,255,255,${0.5 * (1 - u)})`); } });
        clip(lim, () => { g.beginPath(); g.moveTo(-R - HW, Y + 4); for (let i = 0; i <= 8; i++) { const X = -R - HW + i * (HW / 4); g.lineTo(X, Y + 6 + A * Math.sin(X * 0.05 + t * 4)); } g.strokeStyle = "#D8F7FF"; g.lineWidth = 9; if (lv > 0.45) g.stroke(); g.beginPath(); for (let i = 0; i <= 8; i++) { const X = R - HW + i * (HW / 4); i ? g.lineTo(X, Y + 6 + A * Math.sin(X * 0.05 + t * 4)) : g.moveTo(X, Y + 6 + A * Math.sin(X * 0.05 + t * 4)); } if (lv > 0.45) g.stroke(); }); }
      if (inside2) inside2(p, Y);
    }, { sx: s * f, sy: s });
    // the face does not mirror
    if (!quiet) at2(x, y, () => { const k = clamp(0.35 + lv * 0.9), ey = lerp(262, 190, clamp(lv * 2.2)); [-1, 1].forEach((q) => { circ(q * 52, ey, 45 * k, "#D8F7FF"); eye(q * 52, ey, 40 * k, { look, shock, lid, blink: blink(t, 0.7) }, AQ[1]); if (mood < 0.4 && lv > 0.5) line([[q * 96, ey - 62], [q * 20, ey - 40]], C.ink, 11); }); if (lv > 0.3) { if (mouth > 0.04) { ell(0, ey + 56, 26, 8 + 22 * mouth, C.ink); ell(0, ey + 64 + 10 * mouth, 14, 9 * mouth, C.coral); } else { g.beginPath(); g.moveTo(-24, ey + 54 - 4 * mood); g.quadraticCurveTo(0, ey + 54 + 16 * mood, 24, ey + 54 - 4 * mood); g.strokeStyle = C.ink; g.lineWidth = 8; g.lineCap = "round"; g.stroke(); } }
      if (cap) at2(o.capX || 0, 104 + (o.capY || 0), () => { g.beginPath(); g.moveTo(-92, -34); g.quadraticCurveTo(-128, -96, -64, -112); g.quadraticCurveTo(0, -140, 64, -112); g.quadraticCurveTo(128, -96, 92, -34); g.closePath(); fill(C.navy); g.beginPath(); g.moveTo(-104, -82); g.quadraticCurveTo(0, -112, 104, -82); g.strokeStyle = C.navyL; g.lineWidth = 9; g.stroke(); rect(-94, -44, 188, 34, C.navyS, 10); g.beginPath(); g.moveTo(-88, -14); g.quadraticCurveTo(0, 26, 88, -14); g.quadraticCurveTo(0, -2, -88, -14); g.closePath(); fill(C.ink); circ(0, -62, 24, C.yelS); circ(0, -65, 22, C.yel); ell(0, -58, 9, 11, AQ[0]); poly([[-7, -62], [7, -62], [0, -78]], AQ[0]); }, { r: o.capR || 0 }); }, { s });
  }
  const tap = (x, y, s, o = {}) => at2(x, y, () => { rect(-22, -150, 44, 150, "#CFC9EE", 14); rect(-22, -150, 16, 150, "#FFF", 8); g.beginPath(); g.moveTo(0, -140); g.quadraticCurveTo(0, -214, 70, -214); g.quadraticCurveTo(132, -214, 132, -150); g.strokeStyle = "#B4BEF0"; g.lineWidth = 42; g.lineCap = "butt"; g.stroke(); g.beginPath(); g.moveTo(-8, -150); g.quadraticCurveTo(-6, -222, 70, -222); g.strokeStyle = "#FFF"; g.lineWidth = 12; g.lineCap = "round"; g.stroke(); rect(106, -156, 52, 20, "#8E9AD8", 6); at2(0, -214, () => { rect(-46, -14, 92, 22, C.coral, 11); rect(-9, -4, 18, 30, "#8E9AD8", 4); }, { r: o.turn || 0 }); }, { s });
  const jet = (x, y0, y1, wd, t) => { if (y1 <= y0) return; rect(x - wd / 2, y0, wd, y1 - y0, AQ[0]); for (let i = 0; i < 3; i++) for (let y = y0 - 80 + mod(t * 900 + i * 60, 160); y < y1; y += 160) { const a = Math.max(y, y0), b = Math.min(y + 74, y1 - 6); if (b > a) line([[x - wd * 0.3 + i * wd * 0.3, a], [x - wd * 0.3 + i * wd * 0.3, b]], i === 1 ? "#D8F7FF" : AQ[1], wd * 0.12); } [-1, 0, 1].forEach((q) => circ(x + q * wd * 0.6, y1 - 4 + 5 * Math.sin(t * 12 + q), wd * 0.34, "#FFF")); };
  const grate = (x, y, wd) => { rect(x - wd / 2, y - 6, wd, 16, "#B4BEF0", 6); for (let i = 0; i < 5; i++) rect(x - wd / 2 + 10 + i * ((wd - 14) / 5), y - 3, (wd - 14) / 9, 10, C.ink, 3); };
  const tiles = (x, y, a, b, c, d, n = 90) => clip(() => { g.beginPath(); g.rect(x, y, a, b); }, () => { rect(x, y, a, b, c); for (let i = 0; i <= a / n; i++) rect(x + i * n, y, 5, b, d); for (let j = 0; j <= b / n; j++) rect(x, y + j * n, a, 5, d); });

  // ---------- 1. the guard under the sink ----------
  function kitchen(t, o = {}) {
    const dk = o.dark || 0; rect(-40, -40, W + 80, H + 80, mix("#2450B0", "#343A6C", dk)); halo(540, 740, [820, 600, 400], ["#2C60C8", "#3B76DE", "#5290F2"].map((c) => mix(c, "#4A5088", dk))); rect(716, 536, 280, 190, mix(C.cream, "#8A8FB8", dk), 14); rect(730, 550, 252, 162, mix("#7FD8FF", "#59618F", dk), 6); if (!dk) { circ(800, 610, 32, "#FFF6DC"); cloud(900, 690, 0.42, "#FFF"); } rect(852, 550, 8, 162, mix(C.cream, "#8A8FB8", dk));
  }
  const counter = (dk = 0) => { // with the cupboard under it, open
    rect(-40, 806, W + 80, H, mix("#C24A5A", "#262A55", dk)); rect(-40, 846, W + 80, 60, "rgba(20,5,50,.18)"); rect(40, 880, 1000, 1100, mix("#7A2747", "#181B3C", dk), 24);
    rect(-40, 756, W + 80, 62, mix(C.cream, "#8A8FB8", dk)); rect(-40, 800, W + 80, 18, mix(C.creamS, "#6A6F9C", dk)); g.beginPath(); g.moveTo(176, 756); g.lineTo(484, 756); g.lineTo(440, 850); g.lineTo(220, 850); g.closePath(); fill(mix("#DAD4F4", "#7F86B4", dk)); rect(160, 744, 340, 20, mix("#FFF", "#A9AED2", dk), 10); };
  function guard(t) { // below zero it is the end of the film
    const gd = hit(t, w("vo01", 5), 0.8), hm = 0.2 * Math.sin(t * 3); kitchen(t); bird("goose", 690, 930, { t, s: 1.85, look: [0.4, -0.2], w: 0.55 + hm, open: 0.35 * Math.max(0, Math.sin(t * 6)) }); at2(842, 762 + 60 * hm, () => { circ(0, 0, 60, "#CFC9EE"); circ(0, -4, 58, "#FFF"); circ(0, -4, 36, "#E8E4FA"); }, {}); for (let i = 0; i < 2; i++) { const u = mod(t * 0.5 + i / 2, 1); at2(870 + 60 * u + i * 20, 580 - 60 * u, () => { ell(0, 0, 13, 10, C.cream, -0.3); line([[11, -2], [11, -46]], C.cream, 6); line([[11, -46], [30, -36]], C.cream, 6); }, { a: Math.sin(u * Math.PI) }); }
    counter(); tap(206, 750, 0.86); const d = mod(t, 1.2); if (d < 0.5) ell(320, 624 + 400 * d * d, 9, 13, AQ[1]);
    bend(540, 1490, 1, t, { up: 644, look: [0.75, -0.55 + 0.1 * Math.sin(t * 2)], mood: 0.2, capY: -22 * gd - 3 * Math.abs(Math.sin(t * 3)), inside2: (p) => { for (let i = 0; i < 2; i++) { const [a, b] = [[470, -150], [350, -146]][i], push = 14 * Math.sin(t * 5 + i * 2); stink(a + push, b, 56, t, { look: [-0.8, 0.3], seed: i * 1.7 }); } } });
    at2(906, 1660, () => { rect(-116, -76, 232, 168, "rgba(20,5,50,.35)", 22); rect(-120, -86, 240, 168, C.yel, 22); text("ON", 0, -8, 64, C.ink); text("GUARD", 0, 52, 54, C.ink); }, { r: 0.05, s: 1 + 0.12 * gd }); line([[906, 1580], [906, 1540]], C.ink, 8);
  }

  // ---------- 2. under the sink, the shower and the floor ----------
  function whereScene(t) {
    const A = "vo02", T = [w(A, 8), w(A, 11), w(A, 14)], be = w(A, 4), on = (i) => pr(t, T[i], 0.35, E.back); tiles(-40, -40, W + 80, 1060, "#2BB7B0", "#25A39D"); rect(-40, -40, W + 80, 540, "#1A8D8C"); glow(540, 700, 520, "#B8FFF0", 0.35);
    // under the floor
    rect(-40, GY, W + 80, H, "#5A3B8E"); rect(-40, GY, W + 80, 62, "#EAF7F4"); rect(-40, GY + 48, W + 80, 14, "#B9D8D4"); for (let i = 0; i < 22; i++) ell(rnd(i + 5) * W, 1120 + rnd(i * 3) * 640, 16, 9, "rgba(255,255,255,.07)", rnd(i) * 3); rect(-40, 1772, W + 80, 200, "#3B2466"); rect(-40, 1790, W + 80, 200, "#241447"); rect(-40, 1840, W + 80, 200, "#5B7A22"); wave(-40, W + 40, 1842, 8, 190, t * 3, SM[1], 16); [120, 470, 700, 980].forEach((x, i) => stink(x + 20 * Math.sin(t * 1.4 + i), 1830, 54, t, { seed: i, look: [0, -0.8] }));
    // the shower
    rect(568, 540, 478, 476, "rgba(255,255,255,.22)", 10); rect(568, 540, 12, 476, "#EAF7F4", 5); line([[1010, 1000], [1010, 566], [900, 566]], "#CFC9EE", 16); rect(846, 556, 110, 24, "#B4BEF0", 10); for (let i = 0; i < 9; i++) { const y = 590 + mod(t * 700 + rnd(i) * 420, 400); line([[858 + i * 11, y], [858 + i * 11, y + 34]], "rgba(216,247,255,.85)", 5); } bird("hornbill", 830, GY, { t, s: 1.5, look: [0.3, -0.8], w: 0.4 + 0.5 * Math.sin(t * 8), open: 0.5 * Math.abs(Math.sin(t * 5)) }); for (let i = 0; i < 6; i++) circ(800 + i * 16, 728 + 10 * Math.sin(i * 2 + t * 3), 20, "#FFF");
    // the sink, with its bend in the open
    rect(52, 780, 264, 26, "#FFF", 12); g.beginPath(); g.moveTo(70, 804); g.lineTo(298, 804); g.quadraticCurveTo(280, 876, 210, 880); g.lineTo(158, 880); g.quadraticCurveTo(88, 876, 70, 804); g.closePath(); fill("#DAD4F4"); tap(118, 784, 0.62);
    const k = (i) => (t > T[i] ? 1 : 0), pop = (i) => 1 + 0.12 * hit(t, T[i], 0.4), hi = t > be && t < T[0] ? 0.5 + 0.5 * Math.sin((t - be) * 9) : 0;
    bend(226, 950, 0.2 * 1, t, { up: 350, out: 640, quiet: 1, cap: 0, amp: 14, c: ["#5E6AA8", "#8E9AD8", "#B4BEF0"] });
    bend(755, 1470, 0.58, t, { up: 776, bare: 1, out: 430, drop: 620, lv: 1, look: [0.2, -0.6], mood: 1, cap: k(1), capY: -60 * (1 - on(1)), mouth: 0.3 * hit(t, T[1], 0.6) }); bend(325, 1470, 0.58, t, { f: -1, up: 776, bare: 1, out: 430, drop: 620, lv: 1, look: [-0.2, -0.6], mood: 1, cap: k(2), capY: -60 * (1 - on(2)), mouth: 0.3 * hit(t, T[2], 0.6) }); grate(447, GY + 4, 124); grate(633, GY + 4, 124);
    if (hi > 0) [[325, 1470], [755, 1470]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 122, 0.12, Math.PI - 0.12); g.strokeStyle = `rgba(255,201,60,${0.35 + 0.65 * hi})`; g.lineWidth = 22; g.lineCap = "round"; g.stroke(); });
    // the little one under the sink, looked at closely
    if (t > T[0] - 0.05) { const q = pr(t, T[0] - 0.05, 0.35, E.back); at2(400, 700, () => { poly([[-90, 90], [-60, 130], [-150, 214]], C.cream); circ(0, 0, 158, C.cream); clip(() => { g.beginPath(); g.arc(0, 0, 144, 0, TAU); }, () => { rect(-150, -150, 300, 300, "#2A78D0"); bend(0, 0, 0.4, t, { up: 500, bare: 1, out: 580, look: [0.2, -0.5], mood: 1, mouth: 0.3 * hit(t, T[0], 0.6) }); }); }, { s: q * pop(0) }); }
  }

  // ---------- 3. the smell is told no ----------
  function smellScene(t) {
    const A = "vo03", up = w(A, 1) - 0.4, wt = w(A, 7), no = w(A, 11), K = hit(t, no, 1.2), N = pr(t, no - 0.03, 0.3, E.back); tiles(-40, -40, W + 80, 1060, "#8A55D8", "#7C48C8", 120); rect(-40, -40, W + 80, 540, "#5E2FA6"); glow(420, 760, 460, "#E9C8FF", 0.35);
    // upstairs, all is well
    rect(-40, GY, W + 80, H, "#2B1A5C"); rect(-40, GY, W + 80, 60, "#F3E9FF"); rect(-40, GY + 46, W + 80, 14, "#C4AEE6"); const cal = bird; cal("goose", 230, GY, { t, s: 1.75, look: [0.9, 0], w: 1.9, lid: t < no ? 0.35 : 0, mood: 1 }); at2(392, GY, () => { line([[0, 0], [0, -210]], C.mintS, 11); ell(24, -90, 30, 13, C.mint, -0.5); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + t * 0.4; circ(Math.cos(a) * 34, -240 + Math.sin(a) * 34, 25, C.coral); } circ(0, -240, 24, C.yel); rect(-42, -64, 84, 64, C.yelS, 10); });
    // the pipe down to the sewer
    rect(-40, 1840, W + 80, 200, "#1A0F3D"); const bump = 26 * K * Math.abs(Math.sin((t - no) * 16)); bend(470, 1450, 0.98, t, { up: 440, bare: 1, out: 520, drop: 600, look: [0.85, t > wt ? -0.1 : -0.3], mood: 0.1, mouth: t > w(A, 10) - 0.05 ? 0.75 * clamp(0.3 + K) : 0, shock: 0, capY: -30 * K, amp: 7 + 16 * K, inside2: (p) => { for (let i = 0; i < 5; i++) { const lim = 0.545 + i * 0.105, u = Math.max(lim, 1.25 + i * 0.12 - (t - up) * 0.62), v = u + (i < 3 ? 0.012 * Math.sin(t * 9 + i) : 0) + bump * 0.0022; if (v < 1.02) { const [a, b] = along(p, v); stink(a, b, 62, t, { seed: i * 1.3, look: [v > 0.8 ? 0 : -0.8, v > 0.8 ? -0.8 : 0.2], shock: t > no ? 0.8 * clamp(K * 2) : 0 }); } } } });
    grate(264, GY + 4, 170); if (N > 0) at2(690, 760, () => { g.beginPath(); for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU, r = i % 2 ? 176 : 228; i ? g.lineTo(Math.cos(a) * r * 1.2, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r * 1.2, Math.sin(a) * r); } g.closePath(); fill("rgba(20,5,50,.35)"); g.translate(0, -12); g.beginPath(); for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU, r = i % 2 ? 176 : 228; i ? g.lineTo(Math.cos(a) * r * 1.2, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r * 1.2, Math.sin(a) * r); } g.closePath(); fill(AQ[0]); text("NO.", 0, 64, 190, "#FFF", { sh: AQ[2] }); }, { s: N * (1 + 0.04 * Math.sin(t * 9)), r: -0.06 });
  }

  // ---------- 4. the watchmaker ----------
  const clock = (x, y, r, t, i) => { circ(x, y + 8, r + 14, "rgba(20,5,30,.35)"); circ(x, y, r + 14, i % 2 ? C.yelS : "#A9572A"); circ(x, y, r, C.cream); for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; line([[x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78], [x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9]], C.ink, r * 0.05); } const s = Math.floor(t * 2 + i * 0.3) * (TAU / 12); line([[x, y], [x + Math.cos(s) * r * 0.7, y + Math.sin(s) * r * 0.7]], C.coral, r * 0.06); line([[x, y], [x + Math.cos(i * 1.7) * r * 0.5, y + Math.sin(i * 1.7) * r * 0.5]], C.ink, r * 0.1); circ(x, y, r * 0.08, C.ink); };
  function makerScene(t) {
    const A = "vo04", wm = w(A, 5), yr = w(A, 7), K = pr(t, wm - 0.05, 0.4, E.back); rect(-40, -40, W + 80, H + 80, "#6B3420"); halo(560, 800, [900, 660, 440], ["#7A3F27", "#8C4C30", "#A05D3C"]); for (let i = 0; i < 9; i++) rect(-40 + i * 140, 500, 5, 600, "rgba(40,10,10,.2)"); [[130, 640, 78], [330, 590, 58], [964, 640, 84], [1000, 930, 50], [110, 850, 52]].forEach(([x, y, r], i) => clock(x, y, r, t, i)); glow(560, 780, 330, "#FFE0A0", 0.4);
    // the maker, with a wig and an eyeglass
    const X = 520, Y = 1090; bird("hornbill", X, Y, { t, s: 2.05, look: [0.8, 0.5], w: -0.35 + 0.1 * Math.sin(t * 6), legs: false, open: t > wm ? 0.25 : 0 }); at2(X, Y, () => { [[-36, -150, 24], [-44, -118, 23], [-40, -86, 21], [-10, -176, 26], [22, -188, 22]].forEach(([a, b, r]) => { circ(a, b + 3, r, "#C9C2E6"); circ(a, b, r, "#FFF"); ring2(a, b, r * 0.5); }); circ(26, -136, 24, "transparent"); g.beginPath(); g.arc(28, -136, 24, 0, TAU); g.strokeStyle = C.yel; g.lineWidth = 7; g.stroke(); line([[44, -118], [60, -70]], C.yel, 3); }, { s: 2.05 });
    at2(X + 210, Y - 230, () => bend(0, 0, 0.24 * (0.9 + 0.1 * K), t, { bare: 1, up: 330, out: 460, quiet: 1, cap: 0, lv: 0, c: ["#7A3B12", "#C97A45", "#EBC08C"] }), { r: 0.08 * Math.sin(t * 3) });
    // the bench and the drawing
    rect(-40, 1086, W + 80, 60, "#C97A45"); rect(-40, 1086, W + 80, 12, "#E59A60"); rect(-40, 1146, W + 80, H, "#4A2015"); at2(540, 1540, () => { rect(-420, -290, 860, 610, "rgba(20,5,20,.45)", 12); rect(-430, -306, 860, 610, "#F3DFB4", 12); rect(-430, -306, 860, 26, "#E4C88F", 8); rect(-430, 278, 860, 26, "#E4C88F", 8); bend(-158, 20, 0.8, t, { bare: 1, up: 250, out: 330, quiet: 1, cap: 0, lv: pr(t, wm, 0.8, E.io), c: ["#7A3B12", "#A9572A", "#C97A45"] }); if (t > yr - 0.03) { at2(276, -20, () => { circ(0, 0, 124, C.coralS); circ(0, 0, 112, C.coral); circ(0, 0, 100, C.coralS); circ(0, 0, 95, C.coral); text("1775", 0, 26, 78, "#FFF", { sh: C.coralS }); }, { s: pr(t, yr - 0.03, 0.3, E.back), r: -0.12 }); } else text("?", 276, 40, 190, "#C9A566"); text("PATENT", 262, -196, 74, "#7A3B12"); }, { r: -0.015 });
  }
  const ring2 = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU * 0.8); g.strokeStyle = "#C9C2E6"; g.lineWidth = 4; g.stroke(); };

  // ---------- 5 and 6. an empty home, and the smell walks in ----------
  function emptyScene(t) {
    const A = "vo05", B = "vo06", em = w(A, 8), sl = w(A, 13), dr = w(A, 15), sm = w(B, 2), lv = 1 - 0.55 * pr(t, em - 0.1, dr - em, E.lin) - 0.41 * pr(t, dr, 0.6, E.io), D = pr(t, em - 0.35, 0.5, E.io), U = (t - sm + 0.75) * 0.52; kitchen(t, { dark: D });
    // the calendar flies by
    const n = t < em ? 0 : Math.floor((t - em) * 2.6), M = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP"][Math.min(n, 8)], fl = t > em && n < 9 ? mod((t - em) * 2.6, 1) : 1; at2(600, 636, () => { rect(-92, -92, 190, 214, "rgba(10,4,40,.4)", 16); rect(-96, -100, 190, 214, C.cream, 16); rect(-96, -100, 190, 52, C.coral, 16); rect(-96, -66, 190, 18, C.coral); text(M, 0, 50, 74, C.ink); if (fl < 1) at2(0, -48, () => { rect(-96, 0, 190, 160, "#FFF", 10); }, { sy: 1 - fl, r: 0.3 * fl, a: 1 - fl * 0.6 }); }, { s: pr(t, em - 0.2, 0.3, E.back) });
    if (D < 0.5) { bird("goose", lerp(690, 1240, pr(t, em - 0.5, 0.5, E.in)), 930, { t, s: 1.85, look: [0.6, 0], w: 0.9 + 0.5 * Math.sin(t * 13) }); } counter(D); tap(206, 750, 0.86); if (D > 0.5) { g.strokeStyle = `rgba(255,255,255,${0.35 * D})`; g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(206, 586 + i * 26); g.quadraticCurveTo(110 - i * 8, 610 + i * 34, 40, 540 + i * 60); g.stroke(); } }
    const gone = lv < 0.12; bend(540, 1490, 1, t, { up: 644, lv, look: [gone ? 0 : 0.6, gone ? -0.5 : -0.4 + 0.5 * pr(t, em, 1)], mood: 1 - 2.2 * pr(t, sl - 0.3, 0.4), lid: 0.5 * pr(t, sl, 1.2), shock: 0, capR: 0.5 * pr(t, dr, 0.4), capY: 20 * pr(t, dr, 0.4), amp: 6 * lv, inside2: (p) => { for (let i = 0; i < 6; i++) { const v = t < sm - 0.7 ? 1.02 - 0.16 * pr(t, em, 1.5) + i * 0.09 + 0.01 * Math.sin(t * 5 + i) : 0.9 + i * 0.13 - U; if (v > 0.03 && v < 1) { const [a, b] = along(p, v); stink(a, b, 60, t, { seed: i * 1.4, look: [-0.7, v > 0.5 ? 0.5 : -0.7] }); } } } });
    for (let i = 0; i < 3; i++) { const u = mod(t * 0.7 + i / 3, 1); if (D > 0.3 && lv > 0.05) ell(330 + 20 * Math.sin(u * 7 + i), lerp(1380, 940, u), 9 * (1 - u), 13 * (1 - u), `rgba(127,216,255,${0.8 * (1 - u)})`); }
    // out of the sink they come
    for (let i = 0; i < 4; i++) { const s0 = sm + 0.32 + i * 0.3, u = pr(t, s0, 0.75, E.out); if (t < s0) continue; const tx = [330, 520, 760, 940][i], ty = [650, 640, 700, 620][i]; stink(lerp(330, tx, u), lerp(760, ty, u) - 90 * Math.sin(u * Math.PI), [96, 84, 100, 88][i], t, { seed: i * 2, s: 0.4 + 0.6 * u, r: 0.12 * Math.sin(t * 7 + i), look: [0.4, 0] }); }
  }

  // ---------- 7. thirsty, not broken ----------
  const jug = (x, y, s, tilt, P) => at2(x, y, () => { g.beginPath(); g.moveTo(-52, -70); g.lineTo(52, -70); g.lineTo(64, 60); g.quadraticCurveTo(0, 82, -64, 60); g.closePath(); fill("#CDEFFF"); rect(-58, -74, 116, 16, "#FFF", 8); rect(-50, lerp(-40, 40, P), 100, lerp(92, 18, P), AQ[0], 8); g.beginPath(); g.arc(66, -4, 36, -1.4, 1.4); g.strokeStyle = "#FFF"; g.lineWidth = 13; g.stroke(); }, { r: tilt, s });
  function thirstScene(t) {
    const A = "vo07", nb = w(A, 6), th = w(A, 13), po = w(A, 14), P = pr(t, po, 0.9, E.io), away = pr(t, po + 0.3, 0.7, E.in); sky("#1C6FD0", "#C9F2FF", 780); rect(-40, GY + 6, W + 80, H, "#2FA36F"); rect(-40, GY + 6, W + 80, 18, "#5CD39A"); cloud(120, 640, 0.6, "#FFF"); cloud(960, 600, 0.5, "#FFF"); tree(90, GY + 14, 1.8); tree(990, GY + 12, 1.5);
    const X = 420, tired = t < po + 0.4; flats(X, GY + 14, 330, 452, { k: "cream", look: [0, tired ? 0.3 : -0.2], lid: tired ? 0.35 : 0, mood: tired ? -0.8 : 1.5, open: 0, blink: blink(t, 0.2), sq: 0.07 * hit(t, po + 0.4, 0.5) }); if (t > th - 0.1 && tired) at2(X, GY + 14 - 452 + 146, () => { rect(-17, 0, 34, 52, C.coral, 16); line([[0, 4], [0, 34]], C.coralS, 4); }, { sy: pr(t, th - 0.1, 0.3, E.back) });
    [[X - 170, 700, 58], [X + 190, 760, 66], [X - 150, 900, 52], [X + 150, 590, 50]].forEach(([x, y, r], i) => { if (away < 1) stink(x + (i % 2 ? 1 : -1) * 520 * away, y - 160 * away, r * (0.9 + 0.1 * Math.sin(t * 4 + i)), t, { seed: i, shock: away > 0 ? 0.8 : 0 }); });
    // the man with the hammer goes, the goose with the jug comes
    const W1 = pr(t, w(A, 5) - 0.3, 0.4, E.back) * (1 - pr(t, th - 0.4, 0.25, E.in)), G = pr(t, th - 0.15, 0.4, E.back); if (W1 > 0) { at2(840, GY + 24, () => { line([[40, -90], [84, -214]], "#7A3B12", 15); at2(88, -226, () => rect(-48, -24, 96, 46, "#8E97C8", 8), { r: 0.35 }); bird("hornbill", 0, 0, { t, s: 1.5, f: -1, look: [0.9, -0.2], w: 1.0 }); hat(0, 0, 1.5, -1, t); }, { s: W1 }); if (t > nb) cross(690, 620, 62, pr(t, nb, 0.3, E.back)); }
    if (G > 0) at2(880, GY + 24, () => { bird("goose", 0, 0, { t, s: 1.55, f: -1, look: [0.8, t > po ? 0.5 : 0], w: 0.3, open: t > po ? 0.3 : 0 }); jug(-150, -120, 0.86, -lerp(0.1, 0.8, pr(t, po - 0.3, 0.35, E.io)), 0.25 + 0.6 * P); circ(-104, -122, 20, C.goose); }, { s: G });
    // the cut below the bathroom floor
    rect(40, 1250, 1000, 640, "rgba(10,50,40,.4)", 36); rect(40, 1236, 1000, 640, C.cream, 36); clip(() => box(60, 1256, 960, 600, 24), () => { rect(60, 1256, 960, 160, "#2BB7B0"); rect(60, 1400, 960, 480, "#5A3B8E"); rect(60, 1400, 960, 34, "#EAF7F4"); const tilt = lerp(0.15, 1.05, pr(t, po - 0.35, 0.4, E.io));
      if (t > po && t < po + 1.2) jet(330, 1310, 1404, 30, t); bend(420, 1600, 0.6, t, { up: 330, bare: 1, out: 1100, lv: lerp(0.05, 1, P), look: [t < po ? 0 : 0.2, -0.7], mood: P > 0.6 ? 1.3 : -1, lid: P > 0.5 ? 0 : 0.45, mouth: P > 0.85 ? 0.4 : 0, capR: 0.5 * (1 - P), capY: lerp(30, 0, P), amp: 5 + 12 * hit(t, po + 0.9, 0.8), inside2: (p) => { for (let i = 0; i < 3; i++) { const v = lerp(0.42 + i * 0.12, 1.2, away); if (v < 1) { const [a, b] = along(p, v); stink(a, b, 60, t, { seed: i, shock: away > 0 ? 0.8 : 0, look: [-0.6, 0] }); } } } }); grate(294, 1404, 100);
      bird("goose", 566, 1404, { t, s: 0.62, f: -1, look: [0.8, 0.4], w: 0.2, legs: true }); jug(424, 1326, 0.86, -tilt, P); line([[530, 1356], [492, 1330]], C.goose, 18); circ(490, 1328, 15, C.goose); });
  }

  // ---------- 8. sniff, then ask ----------
  function sniffScene(t) {
    const A = "vo08", sn = w(A, 5), ak = w(A, 8), rn = w(A, 14), S = t > sn && t < ak ? Math.abs(Math.sin((t - sn) * 9)) : 0, Rn = t > rn; tiles(-40, -40, W + 80, 1060, "#FF9EB5", "#F58AA6", 110); rect(-40, -40, W + 80, 540, "#D9567E"); glow(400, 780, 460, "#FFF0DC", 0.45); rect(-40, GY, W + 80, 70, "#FFF6E3"); rect(-40, GY + 56, W + 80, 14, "#E9C3B8"); rect(-40, GY + 70, W + 80, H, "#5B2A86"); halo(540, 1600, [480, 330], ["#66319A", "#7238AC"]);
    // goose, nose down at the floor drain; the agent waits
    const dn = pr(t, sn - 0.3, 0.35, E.io) * (1 - pr(t, ak - 0.15, 0.3, E.io)); at2(330, GY, () => bird("goose", 0, 0, { t, s: 1.72, look: [0.7, dn > 0.5 ? 0.9 : -0.2], w: 1.9, sq: -0.05 * S, open: t > ak ? 0.5 * Math.abs(Math.sin(t * 9)) : 0 }), { r: 0.5 * dn }); if (dn > 0.5) clip(() => { g.beginPath(); g.rect(0, 0, W, GY); }, () => stink(560, GY + 30 - 66 * dn, 50, t, { seed: 1, look: [-0.8, -0.5] })); grate(560, GY + 4, 130); if (dn > 0.5) for (let i = 0; i < 3; i++) { const u = mod(t * 1.8 + i / 3, 1); wave(530 + i * 28, 531 + i * 28, 0, 0, 1, 0, "rgba(0,0,0,0)", 1); g.save(); g.globalAlpha *= 1 - u; line([[532 + i * 28, GY - 20 - 70 * u], [540 + i * 28, GY - 50 - 70 * u], [532 + i * 28, GY - 80 - 70 * u]], SM[1], 9); g.restore(); }
    bird("king", 890, GY, { t, s: 1.75, f: -1, look: [0.7, 0], w: 1.2, shock: t > ak ? 0.5 : 0 }); at2(890, GY, () => { poly([[-34, -56], [-16, -58], [-20, -20], [-34, -8], [-44, -24]], C.coral); rect(-40, -66, 28, 14, C.coralS, 4); }, { s: 1.75 }); if (t > ak) at2(700, 612, () => { rect(-164, -74, 328, 148, "#FFF", 40); poly([[-120, 50], [-50, 60], [-150, 130]], "#FFF"); text("WHEN?", 0, 27, 80, C.ink); }, { s: pr(t, ak, 0.3, E.back) });
    // the tap itself
    const sh = Rn ? 3 * Math.sin(t * 60) : 0; at2(440 + sh, 1700, () => { rect(-72, -330, 144, 620, "#CFC9EE", 40); rect(-72, -330, 40, 620, "#FFF", 20); g.beginPath(); g.moveTo(0, -270); g.quadraticCurveTo(10, -366, 150, -366); g.quadraticCurveTo(310, -366, 310, -200); g.strokeStyle = "#B4BEF0"; g.lineWidth = 124; g.lineCap = "butt"; g.stroke(); g.beginPath(); g.moveTo(-20, -300); g.quadraticCurveTo(0, -400, 150, -402); g.strokeStyle = "#FFF"; g.lineWidth = 24; g.lineCap = "round"; g.stroke(); rect(238, -214, 144, 40, "#8E9AD8", 12); at2(0, -350, () => { rect(-130, -30, 260, 46, C.coral, 23); rect(-130, -30, 260, 16, C.coralL, 8); }, { r: Rn ? 0.5 * pr(t, rn, 0.25) : 0 }); [-1, 1].forEach((q) => { eye(q * 40 + 4, -200, 37, { look: [0.5, Rn ? 0.7 : -0.7], shock: Rn ? 0.4 : 0, lid: Rn ? 0 : 0.35, blink: blink(t, 0.6) }, "#A9A0D8"); }); if (Rn) { ell(4, -128, 26, 20, C.ink); } else { g.beginPath(); g.moveTo(-22, -122); g.quadraticCurveTo(4, -136, 30, -122); g.strokeStyle = C.ink; g.lineWidth = 8; g.lineCap = "round"; g.stroke(); } if (!Rn) { g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 4; [[-72, -300, -200, -240], [-72, -240, -200, -240], [-72, -160, -200, -240]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c - 120, d + (b + 240) * 0.6); g.stroke(); }); [0, 1, 2].forEach((i) => { g.beginPath(); g.moveTo(-120 - i * 60, -286 + i * 4); g.quadraticCurveTo(-104 - i * 60, -230, -120 - i * 60, -176 - i * 6); g.stroke(); }); } });
    if (Rn) jet(750, 1526, lerp(1526, 1900, pr(t, rn, 0.25, E.in)), 100, t);
  }

  // ---------- fixed on screen ----------
  function heads(t) {
    const o = (...a) => one(t, ...a);
    if (t > F - 0.33) return o(F - 0.28, 99, "A CUP OF WATER", 104, C.cream, "GUARDS YOUR HOME", C.yel, { ss: 88 });
    o(0, Z.where[0] + 0.12, "A CUP OF WATER", 104, C.cream, "GUARDS YOUR HOME", C.yel, { ss: 88, p: 0.2 * hit(t, at("vo01", 5), 0.4) });
    o(Z.where[0] + 0.28, w("vo02", 8) - 0.03, "IT SITS IN", 112, C.cream, t < w("vo02", 4) ? null : "A BEND", C.yel, { ss: 124 }); o(w("vo02", 8), Z.smell[0] + 0.1, "SINK. SHOWER.", 100, C.cream, t < w("vo02", 14) ? null : "FLOOR.", C.yel, { ss: 124 });
    o(Z.smell[0] + 0.26, w("vo03", 7) - 0.03, "SEWER SMELL", 108, C.cream, t < w("vo03", 5) ? null : "COMES UP", C.yel, { ss: 120 }); o(w("vo03", 7), Z.maker[0] + 0.1, "THE WATER", 112, C.cream, t < w("vo03", 11) ? null : "SAYS NO", C.yel, { ss: 124 });
    o(Z.maker[0] + 0.26, w("vo04", 5) - 0.03, "WHO MADE", 112, C.cream, t < w("vo04", 3) ? null : "THIS BEND?", C.yel, { ss: 116 }); o(w("vo04", 5), Z.empty[0] + 0.1, "A WATCHMAKER", 104, C.cream, t < w("vo04", 7) ? null : "IN 1775", C.yel, { ss: 124 });
    o(Z.empty[0] + 0.26, w("vo05", 6) - 0.03, "ONE", 116, C.cream, t < w("vo05", 5) ? null : "WEAKNESS", C.yel, { ss: 120 }); o(w("vo05", 6), w("vo06", 0) - 0.05, "EMPTY HOME?", 108, C.cream, t < w("vo05", 14) ? null : "IT DRIES UP", C.yel, { ss: 116 }); o(w("vo06", 0), Z.thirst[0] + 0.1, "THE SMELL", 112, C.cream, t < w("vo06", 4) ? null : "WALKS IN", C.yel, { ss: 124 });
    o(Z.thirst[0] + 0.28, w("vo07", 9) - 0.03, "SMELLY CONDO?", 98, C.cream, t < w("vo07", 6) ? null : "MAYBE NOT BROKEN", C.yel, { ss: 84 }); o(w("vo07", 9), w("vo07", 14) - 0.03, "MAYBE JUST", 108, C.cream, t < w("vo07", 13) ? null : "THIRSTY", C.yel, { ss: 124 }); o(w("vo07", 14), Z.sniff[0] + 0.1, "POUR IN", 116, C.cream, t < w("vo07", 16) ? null : "SOME WATER", C.yel, { ss: 112 });
    o(Z.sniff[0] + 0.26, w("vo08", 8) - 0.03, "SNIFF", 116, C.cream, t < w("vo08", 6) ? null : "THE BATHROOM", C.yel, { ss: 104 }); o(w("vo08", 8), at("vo09", 0) - 0.1, "THEN ASK", 112, C.cream, t < w("vo08", 12) ? null : "ABOUT THE TAP", C.yel, { ss: 104 });
  }
  const NOTES = [];

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  function world(t) {
    const S = [[Z.where, guard, whereScene, 0, 1], [Z.smell, whereScene, smellScene, 1, 0], [Z.maker, smellScene, makerScene, 1, 0], [Z.empty, makerScene, emptyScene, 1, 0], [Z.thirst, emptyScene, thirstScene, 0, -1], [Z.sniff, thirstScene, sniffScene, 1, 0], [Z.home, sniffScene, (q) => guard(q - F), 0, 1]];
    for (const [z, a, b, dx, dy] of S) { if (t < z[0]) return a(t); if (inside(t, z)) return push(() => a(t), () => b(t), pr(t, ...z, E.io), dx, dy); }
    return guard(t - F); // time below zero runs into the first frame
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
