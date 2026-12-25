// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best and the reels after it.
// No chimney -> the guard house -> nine reindeer, one bay -> the lift says no -> 38 floors of stairs -> a light -> the door opens -> three windows -> the tower becomes a Christmas tree, loops.
// Every cue is a spoken word (cues.js, written by tools/build.py).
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
  const RED = "#E8383F", REDS = "#B8243B";
  const santaHat = (nx, ny, t) => { const sw = Math.sin(t * 5) * 4; g.beginPath(); g.moveTo(nx - 30, ny - 28); g.quadraticCurveTo(nx - 14, ny - 84, nx - 58, ny - 78 + sw); g.quadraticCurveTo(nx + 16, ny - 108, nx + 34, ny - 30); g.closePath(); fill(RED); g.beginPath(); g.moveTo(nx + 4, ny - 30); g.quadraticCurveTo(nx + 8, ny - 78, nx - 14, ny - 89); g.quadraticCurveTo(nx + 24, ny - 82, nx + 34, ny - 30); g.closePath(); fill(REDS); circ(nx - 58, ny - 74 + sw, 12, "#FFF"); at2(nx + 2, ny - 30, () => { rect(-38, -11, 76, 22, "#D9D3F2", 11); rect(-38, -13, 76, 20, "#FFF", 10); }, { r: 0.1 }); };
  const sack = (x, y) => { [[-26, -38, C.mint, 0.2], [8, -46, C.yel, -0.15]].forEach(([a, b, c, r]) => at2(x + a, y + b, () => { rect(-20, -22, 40, 40, c, 5); rect(-5, -22, 10, 40, "#FFF"); }, { r })); circ(x - 4, y + 6, 52, "#8F4A20"); circ(x, y, 50, "#B5713A"); ell(x - 14, y - 12, 18, 26, "#C98A4B", 0.4); rect(x - 34, y - 48, 70, 14, C.yel, 7); };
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
        const body = () => { g.beginPath(); g.ellipse(0, -62, 56, 49, -0.12, 0, TAU); }; if (b.sack) sack(-62, -92);
        body(); fill(b.santa ? RED : C.goose); clip(body, () => { ell(-30, -34, 62, 44, b.santa ? REDS : C.gooseS, 0.3); if (b.santa) { at2(0, -58, () => { rect(-70, -7, 140, 15, C.ink); rect(22, -13, 28, 27, C.yel, 6); rect(29, -6, 14, 13, C.ink, 3); }, { r: -0.1 }); ell(4, -10, 62, 13, "#FFF"); } });
        const nx = 26 + b.look[0] * 3, ny = -178;
        g.beginPath(); g.moveTo(18, -74); g.quadraticCurveTo(30, -120, nx, ny); g.lineWidth = 40; g.lineCap = "round"; g.strokeStyle = C.gooseS; g.stroke();
        g.beginPath(); g.moveTo(23, -74); g.quadraticCurveTo(35, -120, nx + 5, ny); g.lineWidth = 31; g.strokeStyle = C.goose; g.stroke();
        const op = b.open * 0.4;
        at2(nx + 18, ny + 2, () => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(34, 6, 50, 10); g.quadraticCurveTo(28, 20, 0, 16); g.closePath(); fill(C.billS); }, { r: op });
        circ(nx + 2, ny - 4, 31, C.goose);
        at2(nx + 18, ny, () => { g.beginPath(); g.moveTo(2, -17); g.quadraticCurveTo(34, -10, 56, 6); g.quadraticCurveTo(30, 12, 2, 8); g.closePath(); fill(C.bill); }, { r: -op * 0.6 });
        if (b.santa) { [[4, 30, 17], [20, 34, 15], [-8, 40, 15], [10, 47, 17]].forEach(([x, y, r]) => circ(nx + x, ny + y + 3, r, "#D9D3F2")); [[4, 28, 17], [20, 31, 14], [-8, 37, 14], [10, 44, 16]].forEach(([x, y, r]) => circ(nx + x, ny + y, r, "#FFF")); santaHat(nx, ny, t); }
        eye(nx + 9, ny - 12, 13.5, b, C.gooseS);
        if (!b.santa) { const f = Math.sin(t * 5) * 5; at2(27, -112, () => { g.beginPath(); g.moveTo(-14, 2); g.quadraticCurveTo(-44, 4 + f, -72, -8 - f); g.lineTo(-68, 18 - f); g.quadraticCurveTo(-38, 26 + f, -10, 16); g.closePath(); fill(C.coralS); rect(-25, -11, 52, 25, C.coral, 12); }, { r: -0.1 }); }
        wing(-16, -78, b.w, 78, b.santa ? "#F4504F" : C.goose, b.santa ? REDS : C.gooseS, b.santa ? "#FFF" : C.ink);
      } else {
        if (b.legs) legs(C.billS, -8, 12);
        poly([[-30, -40], [-80, -26], [-70, -8], [-18, -20]], "#1B7FB5"); const body = () => { g.beginPath(); g.moveTo(-42, -48); g.bezierCurveTo(-42, -104, -16, -128, 12, -128); g.bezierCurveTo(44, -128, 48, -96, 46, -64); g.bezierCurveTo(42, -26, 20, -12, 0, -12); g.bezierCurveTo(-26, -12, -42, -26, -42, -48); };
        body(); fill("#35B7E8"); clip(body, () => { ell(-40, -44, 36, 64, "#1B8CC4", 0.2); ell(26, -40, 32, 40, "#FFB35C"); });
        g.beginPath(); g.moveTo(38, -108); g.quadraticCurveTo(78, -104, 104, -86); g.quadraticCurveTo(70, -84, 38, -88); g.closePath(); fill(C.ink); circ(40, -80, 9, "#FFF6E3"); eye(20, -100, 13, b, "#1B8CC4"); wing(-12, -72, b.w, 60, "#1B8CC4", "#146E9E");
        if (b.deer) { [[2, -1], [24, 1]].forEach(([x, d]) => { line([[x, -124], [x + d * 7, -146], [x + d * 5, -168]], "#C98A4B", 7); line([[x + d * 7, -146], [x + d * 24, -158]], "#C98A4B", 6); }); if (b.nose) { glow(104, -87, 46, "#FF5E5B", 0.8); circ(102, -87, 10, C.coral); circ(99, -90, 3, "#FFD0C6"); } }
      }
    }, { sx: b.s * b.f * (1 + sq * 0.7), sy: b.s * (1 - sq), r: b.rot });
  }

  // ---------- transitions ----------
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

  const tick = (x, y, r, k) => at2(x, y, () => { circ(0, 4, r, "rgba(27,17,71,.35)"); circ(0, 0, r, "#FFF"); circ(0, 0, r * 0.86, C.mintS); line([[-r * 0.38, r * 0.02], [-r * 0.08, r * 0.32], [r * 0.42, -r * 0.3]], "#FFF", r * 0.2); }, { s: k });
  // ---------- the cut list ----------
  const F = Q.film, FL = 1010, RT = 480; let NOW = 0;
  const Z = { guard: [at("vo02", 0) - 0.42, 0.42], park: [at("vo03", 0) - 0.38, 0.4], lift: [at("vo04", 0) - 0.38, 0.4], stairs: [at("vo05", 0) - 0.38, 0.4], door: [at("vo06", 0) - 0.42, 0.45], own: [at("vo08", 0) - 0.4, 0.42] };
  const MERRY = at("vo09", 0), XMAS = at("vo09", 1), OUT = [MERRY - 0.2, 1.25], BACK = [F - 1.2, 1.05], WHIP = [at("vo05", 4) + 0.15, 1.05];

  // ---------- things ----------
  const CON = "#F3DFC2", CONS = "#DDC29C", TEAL = ["#2FB5A6", "#259C90"], NIGHT = ["#33228A", "#2A1C78"];
  const room = (x, y, [m, d], w, h, sk = true) => { rect(x, y, w, h, m); for (let i = 0; i < w / 60; i += 2) rect(x + i * 60, y, 60, h, d); if (sk) rect(x, y + h - 18, w, 18, "rgba(255,255,255,.55)"); rect(x, y, w, 9, "rgba(0,0,0,.16)"); };
  const specks = (x, y, w, h, n, s, c = CONS) => { for (let i = 0; i < n; i++) ell(x + rnd(i + s) * w, y + rnd(i * 3 + s) * h, 4 + rnd(i) * 5, 3 + rnd(i * 5) * 3, c, rnd(i) * 3); };
  const nap = (t, dark, f = 1) => { const c = mix(dark[0], "#FFFFFF", 0.1), d = mix(dark[0], "#FFFFFF", 0.055); at2(540, 1690, () => { rect(-600, 0, 1200, 14, d); // the neighbour downstairs, fast asleep
      rect(-420, -330, 190, 190, d, 10); rect(-406, -316, 162, 162, mix(dark[0], "#000000", 0.25), 4); circ(-352, -258, 30, mix(dark[0], "#FFE9B8", 0.4)); [[0, 118, 104], [78, 96, 96], [148, 72, 88]].forEach(([o, w, h]) => poly([[330 - w, -30 - o], [330 + w, -30 - o], [330, -30 - o - h]], c)); rect(318, -34, 24, 34, d);
      [[-70, -46], [-20, -58], [46, -48], [-40, -124], [28, -128], [-10, -190], [0, -270]].forEach(([a, b], i) => { const q = [C.yel, C.coral, "#7FD8FF", C.mint][i % 4], on = 0.5 + 0.5 * Math.sin(t * 2.2 + i * 2.1); glow(330 + a, b, 34, q, 0.5 * on); circ(330 + a, b, 8, mix(c, q, 0.35 + 0.6 * on)); });
      rect(-170, -130, 330, 96, d, 30); rect(-190, -78, 370, 66, c, 24); rect(-206, -100, 52, 100, d, 20); rect(144, -100, 52, 100, d, 20); const br = 3 * Math.sin(t * 1.8); ell(0, -92 - br * 0.5, 104, 40 + br, mix(dark[0], C.coral, 0.45)); circ(-92, -104, 32, mix(dark[0], "#7FD8FF", 0.42)); poly([[-118, -110], [-170, -98], [-116, -92]], mix(dark[0], C.yel, 0.45)); line([[-104, -106], [-90, -102]], C.ink, 5);
      for (let i = 0; i < 3; i++) { const u = mod(t * 0.4 + i / 3, 1); g.save(); g.globalAlpha *= 0.6 * Math.sin(u * Math.PI); at2(-110 - 60 * u, -150 - 120 * u, () => text("z", 0, 0, 30 + 26 * u, C.cream), { sx: f }); g.restore(); } }, { sx: f, sy: 1 }); };
  const slab = (dark, f = 1) => { rect(-20, FL, W + 40, 60, CON); specks(-20, FL + 4, W + 40, 50, 40, 3); room(-20, FL + 60, dark, W + 40, 1000, false); if (f) nap(NOW, dark, f); };
  const fairy = (y, t, n = 13) => { const P = (q) => [q * W, y + 26 * Math.abs(Math.sin(q * Math.PI * 4))]; g.beginPath(); for (let i = 0; i <= 80; i++) { const [a, b] = P(i / 80); i ? g.lineTo(a, b) : g.moveTo(a, b); } g.strokeStyle = C.ink; g.lineWidth = 4; g.stroke(); for (let i = 0; i <= n * 2; i++) { const [a, b] = P(i / (n * 2)), c = [C.yel, C.coral, C.mint, "#7FD8FF"][i % 4], on = Math.sin(t * 5 + i * 1.7) > -0.2; if (on) glow(a, b + 10, 34, c, 0.5); circ(a, b + 10, 9, on ? c : mix(c, C.ink, 0.45)); } };
  const inRoom = (p, dark = NIGHT, t = null, f = 1) => { room(-20, -20, dark, W + 40, 480, false); rect(-20, RT - 30, W + 40, 30, CON); room(-20, RT, p, W + 40, FL - RT); slab(dark, f); if (t !== null) fairy(RT + 6, t); };
  const plant = (x, y, s) => at2(x, y, () => { [[-0.7, 60], [0, 84], [0.7, 60], [-0.35, 76], [0.35, 76]].forEach(([r, l]) => at2(0, -40, () => ell(0, -l / 2, 13, l / 2, r ? "#2FA36F" : "#5CD39A"), { r })); poly([[-28, -46], [28, -46], [20, 0], [-20, 0]], C.coral); rect(-32, -52, 64, 14, C.coralS, 5); }, { s });
  const starP = (x, y, r, c, k = 1, rot = 0) => at2(x, y, () => { const P = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.46 : r; P.push([Math.cos(a) * q, Math.sin(a) * q]); } poly(P, c); g.lineJoin = "round"; g.lineWidth = r * 0.18; g.strokeStyle = c; g.stroke(); }, { s: k, r: rot });
  const gift = (x, y, w, h, c, r, rot = 0) => at2(x, y, () => { rect(-w / 2, -h, w, h, c, 6); rect(w * 0.18, -h, w * 0.32, h, "rgba(27,17,71,.14)", 6); rect(-w * 0.09, -h, w * 0.18, h, r); rect(-w / 2 - 4, -h - 4, w + 8, h * 0.24, c, 5); rect(-w * 0.09, -h - 4, w * 0.18, h * 0.24, r); [-1, 1].forEach((q) => ell(q * w * 0.14, -h - 12, w * 0.15, w * 0.085, r, q * -0.5)); }, { r: rot });
  const xtree = (x, y, s, t) => at2(x, y, () => { rect(-13, -34, 26, 34, "#7A3B12", 4); [[0, 118, 104], [78, 96, 96], [148, 72, 88]].forEach(([o, w, h]) => { poly([[-w, -30 - o], [w, -30 - o], [0, -30 - o - h]], "#1F7F58"); poly([[-w, -30 - o], [w * 0.25, -30 - o], [0, -30 - o - h]], "#2FA36F"); }); [[-70, -46, 0], [-20, -58, 1], [46, -48, 2], [-40, -124, 3], [28, -128, 0], [-10, -190, 2], [80, -38, 1], [6, -92, 1]].forEach(([a, b, c], i) => { const q = [C.yel, C.coral, "#7FD8FF", "#FFF6E3"][c]; if (Math.sin(t * 4 + i * 2) > 0) glow(a, b, 30, q, 0.6); circ(a, b, 9, q); }); glow(0, -274, 70, "#FFE08A", 0.7); starP(0, -272, 26, C.yel, 1, 0.08 * Math.sin(t * 3)); }, { s });
  const reader = (x, y, dead, h) => at2(x, y, () => { rect(-36, -54, 72, 108, C.ink, 14); circ(0, -22, 15, dead ? C.coral : C.mint); if (dead) glow(0, -22, 70, "#FF5E5B", 0.4 + 0.4 * h); [0, 1, 2].forEach((i) => rect(-18, 8 + i * 13, 36, 6, "#6F64B8", 3)); }, { s: 1 + 0.15 * h });
  const cross = (x, y, r, k) => at2(x, y, () => { circ(0, 4, r, "rgba(27,17,71,.35)"); circ(0, 0, r, "#FFF"); circ(0, 0, r * 0.86, C.coral); line([[-r * 0.32, -r * 0.32], [r * 0.32, r * 0.32]], "#FFF", r * 0.22); line([[r * 0.32, -r * 0.32], [-r * 0.32, r * 0.32]], "#FFF", r * 0.22); }, { s: k });
  const cane = (x, y, s, r) => at2(x, y, () => { const P = () => { g.beginPath(); g.moveTo(0, 60); g.lineTo(0, -30); g.arc(24, -30, 24, Math.PI, 0); }; P(); g.lineCap = "round"; g.lineWidth = 21; g.strokeStyle = "#FFF"; g.stroke(); P(); g.setLineDash([13, 15]); g.lineCap = "butt"; g.lineWidth = 21; g.strokeStyle = RED; g.stroke(); g.setLineDash([]); }, { s, r });
  const cap = (x, y, s, f) => at2(x, y, () => { const [a, b] = [16, -124]; rect(a - 26, b - 38, 50, 34, "#2C63C8", 10); rect(a - 28, b - 12, 74, 11, C.ink, 5); circ(a + 6, b - 24, 6, C.yel); }, { sx: s * f, sy: s });
  const santa = (x, y, o) => bird("goose", x, y, { santa: true, ...o });
  const chimney = (x, y, s) => at2(x, y, () => { rect(-44, -120, 88, 120, "#D2603F", 4); for (let j = 0; j < 5; j++) for (let i = -1; i < 3; i++) rect(-44 + i * 34 + (j % 2) * 17, -112 + j * 23, 28, 17, j % 2 ? "#B94C33" : "#E3764F", 3); rect(-54, -138, 108, 24, CON, 6); }, { s });
  const puffs = (t, a, x, y, n = 9, c = "#FFFDF6") => { const u = (t - a) / 0.45; if (u > 0 && u < 1) for (let i = 0; i < n; i++) { const q = (i / n) * TAU; circ(x + Math.cos(q) * 110 * E.out(u), y + Math.sin(q) * 90 * E.out(u), 30 * (1 - u), c); } };

  // ---------- the night outside ----------
  function sky(t, rise = 0, MOON = [600, 672]) {
    g.fillStyle = "#170B48"; g.fillRect(-20, -20, W + 40, H + 40); halo(MOON[0], MOON[1], [1180, 940, 720, 530, 370, 262], ["#1D0F55", "#261465", "#331B7B", "#432593", "#5933AB", "#7547C2"]); stars(90, 0, 1300, t, 5);
    circ(MOON[0], MOON[1], 192, "#FFE3A3"); circ(MOON[0], MOON[1], 180, "#FFF1CB"); [[-70, -50, 34], [60, 40, 26], [-20, 86, 20], [84, -70, 16], [-104, 40, 14]].forEach(([x, y, r]) => circ(MOON[0] + x, MOON[1] + y, r, "#FBE0A6"));
    const b = (x, w, y, c) => rect(x, y + rise, w, 2600, c), far = "#3A2290", near = "#2B1872";
    [[-30, 120, 1010], [96, 80, 900], [190, 110, 980], [820, 90, 950], [905, 70, 880], [985, 130, 990]].forEach(([x, w, y]) => b(x, w, y, far)); // generic towers, one with a needle
    at2(140, 900 + rise, () => { rect(-4, -120, 8, 130, far); ell(0, -52, 26, 18, far); }); [[-20, 74, 1080], [60, 96, 1040], [170, 60, 1110], [860, 80, 1060], [950, 150, 1100]].forEach(([x, w, y]) => b(x, w, y, near));
    for (let i = 0; i < 46; i++) { const l = i % 2, x = l ? rnd(i) * 220 : 850 + rnd(i) * 210, y = 1000 + rnd(i * 3) * 700 + rise; rect(x, y, 9, 12, rnd(i * 7) > 0.5 ? "#FFD27A" : "#8E6FE0", 2); }
  }
  // the tower: x as on screen, y 0 is the roof, one window is a 82 x 84 cell
  const COL = 82, ROW = 84, TREE = [0, 1, 2, 1, 2, 3, 2, 3, 4, 3, 4, 5, 1, 1], inTree = (c, r) => r < TREE.length && Math.abs(c - 5) <= TREE[r];
  const wx = (c) => 540 + (c - 5) * COL, wy = (r) => 78 + r * ROW, TRIO = 2;
  function tower(t, { tree: k = 0, wave = 9, star = 0, trio = null } = {}) {
    rect(62, 0, 956, 5200, "#43309F"); rect(62, 0, 60, 5200, "#5440B8"); rect(958, 0, 60, 5200, "#33237F"); 
    for (let r = 0; r < 34; r++) { rect(62, wy(r) + 39, 956, 6, "#5A46BE"); for (let c = 0; c < 11; c++) {
      const x = wx(c), y = wy(r), on = !(trio && r === TRIO && Math.abs(c - 5) < 2) && rnd(c * 13 + r * 31 + 4) < 0.27, tr = inTree(c, r), d = Math.hypot(c - 5, (r - TRIO) * 1.1), q = tr ? clamp((wave - d * 0.085) / 0.16) * k : 0, h = rnd(c * 7 + r * 17), base = on ? "#FFD27A" : "#22155E";
      const tw = 0.82 + 0.18 * Math.sin(t * (2.5 + h * 3) + h * 20), col = r > 11 ? "#C98A4B" : h < 0.2 ? C.yel : h < 0.4 ? C.coral : h < 0.5 ? "#7FD8FF" : C.mint;
      let f = tr ? mix(base, mix("#1B5E4A", col, tw), q) : mix(base, "#22155E", k * clamp(wave / 0.5) * 0.85);
      rect(x - 36, y - 36, 72, 70, "#2A1A6E", 5); rect(x - 33, y - 33, 66, 64, f, 3);
      if (trio && r === TRIO && Math.abs(c - 5) < 2) trio(c - 4, x, y); else { rect(x - 1.5, y - 33, 3, 64, "rgba(27,17,71,.35)"); }
    } }
    rect(44, -22, 992, 30, CON, 8); rect(44, -4, 992, 12, CONS, 6);
    rect(150, -104, 132, 84, "#8FA0D8", 10); rect(150, -104, 132, 16, "#C3CCF0", 8); rect(168, -20, 12, 6, C.ink); [0, 1, 2].forEach((i) => rect(166 + i * 36, -78, 24, 46, "#7384C4", 4)); // water tank
    rect(536, -96, 8, 78, "#C3CCF0", 3); if (star <= 0.02) circ(540, -98, 7, Math.sin(t * 4) > 0 ? C.coral : "#8E2340");
    if (star > 0) { glow(540, -128, 330, "#FFE08A", 0.75 * star); starP(540, -124, 76, C.yelS, star, 0.05 * Math.sin(t * 2.4)); starP(540, -128, 70, C.yel, star, 0.05 * Math.sin(t * 2.4)); starP(536, -132, 34, C.yelL, star, 0.05 * Math.sin(t * 2.4)); }
  }
  const cam = (cx, cy, z, sy, fn) => { g.save(); g.translate(540, sy); g.scale(z, z); g.translate(-cx, -cy); fn(); g.restore(); };

  // ---------- the sleigh and its nine ----------
  function sleigh(x, y, s, r, t, o = {}) {
    at2(x, y, () => {
      line([[-128, 34], [96, 34]], C.yel, 11); g.beginPath(); g.moveTo(96, 34); g.quadraticCurveTo(142, 32, 134, -8); g.lineWidth = 11; g.strokeStyle = C.yel; g.stroke(); [-70, 50].forEach((q) => line([[q, 4], [q, 32]], C.yelS, 9));
      at2(-68, -34, () => sack(0, -22), { s: 0.95 }); if (!o.empty) santa(26, 14, { t, s: 0.92, legs: false, look: o.look || [0.7, 0.8], shock: o.shock || 0, open: o.open || 0, w: o.w === undefined ? 0.2 : o.w });
      g.beginPath(); g.moveTo(-138, -70); g.quadraticCurveTo(-116, -22, -40, -26); g.quadraticCurveTo(24, -28, 60, -8); g.quadraticCurveTo(92, -2, 104, -44); g.quadraticCurveTo(122, 4, 84, 14); g.lineTo(-92, 14); g.quadraticCurveTo(-142, 8, -138, -70); g.closePath(); fill(RED);
      g.beginPath(); g.moveTo(-132, -40); g.quadraticCurveTo(-112, 0, -40, -2); g.lineTo(90, 8); g.lineTo(84, 14); g.lineTo(-92, 14); g.quadraticCurveTo(-130, 8, -132, -40); g.closePath(); fill(REDS); line([[-138, -70], [-118, -36], [-84, -26], [-30, -26]], C.yel, 7);
    }, { s, r });
  }
  function rig(t, x, y, s, o = {}) { // x, y is the sleigh; the team runs out ahead of it to the right
    const P = (d) => [x + d * s, y - 0.1 * d * s + 12 * s * Math.sin(t * 3.1 - d * 0.011)], [hx, hy] = P(120), L = [];
    for (let i = 0; i < 5; i++) { const d = 218 + i * 116; if (i === 4) L.push([d, 0, 8]); else { L.push([d + 22, -34, i * 2]); L.push([d, 20, i * 2 + 1]); } }
    g.beginPath(); g.moveTo(hx, hy - 20 * s); for (let i = 0; i < 5; i++) { const [a, b] = P(218 + i * 116); g.lineTo(a, b + 8 * s); } g.lineWidth = 5 * s; g.strokeStyle = "#C98A4B"; g.stroke();
    L.forEach(([d, dy, i]) => { const [a, b] = P(d); bird("king", a, b + (dy + 66) * s, { t: t + i * 0.37, s: 0.82 * s, legs: false, air: 0.1, deer: true, nose: i === 8, w: -0.35 + 0.85 * Math.sin(t * 15 + i * 1.3), look: [0.8, o.down || 0], shock: o.shock2 || 0 }); });
    const [sx, sy] = P(0); sleigh(sx, sy, s, -0.08 + 0.03 * Math.sin(t * 3.1), t, o);
  }

  // ---------- 1. no chimney ----------
  const NO = at("vo01", 8), CH = at("vo01", 9);
  const rigX = (t) => lerp(-840, 186, pr(t + 1.25, 0, 2.15, E.out)) + 5 * Math.sin(t * 2);
  function roof(t) { // time below zero runs into the first frame
    sky(t); cam(540, 0, 1, 930, () => { tower(t); const k = pr(t, at("vo01", 7) - 0.1, 0.35, E.back), h = hit(t, CH, 0.4); if (k > 0) at2(806, -22, () => { g.setLineDash([16, 12]); g.lineDashOffset = -t * 30; g.lineWidth = 7; g.strokeStyle = C.cream; g.lineCap = "butt"; box(-46, -124, 92, 124, 4); g.stroke(); box(-58, -146, 116, 26, 6); g.stroke(); g.setLineDash([]); text("?", 0, -34, 86, C.yel); cross(0, -74, 62, pr(t, CH - 0.02, 0.25, E.back)); }, { s: k * (1 + 0.08 * h) }); });
    const sad = t > CH - 0.05; rig(t, rigX(t), 724, 0.93, { look: sad ? [0.9, 0.9] : [0.8, t < 1.2 ? 0.2 : 0.9], shock: sad ? 0.9 : 0, open: sad ? 0.7 : t > 0.2 && t < 2 ? 0.25 + 0.2 * Math.sin(t * 13) : 0, w: sad ? -0.5 + 0.3 * Math.sin(t * 18) : 0.2, down: t > 1.2 ? 0.7 : 0 });
  }

  // ---------- 2. the guard house ----------
  const NAME = at("vo02", 4), UNIT = at("vo02", 5), WHY = at("vo02", 7), OK = fin("vo02") - 0.12;
  function guard(t) {
    sky(t, -60); [[36, 0.9], [1010, 1.1], [930, 0.8]].forEach(([x, s], i) => at2(x, FL + 6, () => { line([[0, 0], [8, -150], [2, -290]], "#5A2A6E", 20); for (let j = 0; j < 7; j++) at2(2, -290, () => ell(66, 0, 72, 15, j % 2 ? "#1F7F58" : "#2FA36F"), { r: -Math.PI + (j / 6) * Math.PI * 1.0 + 0.05 * Math.sin(t * 1.5 + i + j) }); }, { s }));
    rect(-20, FL, W + 40, 1000, "#2A1A6E"); rect(-20, FL, W + 40, 20, "#8E7BE6"); rect(-20, FL + 20, W + 40, 90, "#3C2A92"); for (let i = 0; i < 8; i++) rect(-40 + i * 160, FL + 170, 92, 14, "#FFE08A", 5); rect(-20, FL + 270, W + 40, 16, "#8E7BE6");
    const h = hit(t, OK, 0.4), up = pr(t, OK + 0.05, 0.45, E.back);
    at2(168, FL, () => { rect(-142, -372, 292, 372, CON, 10); rect(120, -372, 30, 372, CONS, 6); rect(-172, -404, 356, 44, C.coral, 12); rect(-172, -374, 356, 14, C.coralS, 7); rect(-110, -316, 216, 172, "#FFE7A8", 8); clip(() => box(-110, -316, 216, 172, 8), () => { glow(0, -310, 200, "#FFFFFF", 0.5); const wr = t > NAME && t < OK; bird("king", -18, -88, { t, s: 1.28, legs: false, look: [0.9, wr ? 0.4 : -0.2], lid: 0.25, open: t > NAME - 0.1 && t < OK ? 0.2 + 0.25 * Math.abs(Math.sin(t * 13)) : 0, w: 0.3 + (wr ? 0.12 * Math.sin(t * 22) : 0) }); cap(-18, -78, 1.28, 1); }); rect(-122, -148, 240, 16, "#A9572A", 6); rect(-110, -120, 216, 120, "#E6CFAD", 6); tag("GUARD", -2, -58, 46, C.navy, "#FFF"); });
    fairyAt(-4, 340, FL - 362, t);
    santa(906, FL + 4, { t, s: 1.38, f: -1, sack: true, look: [0.9, t > OK ? -0.5 : t > NAME ? -0.4 : 0], open: t > NAME && t < OK ? 0.25 + 0.25 * Math.sin(t * 15) : 0, w: t > OK ? -0.5 : 1.7, lid: t > UNIT && t < OK ? 0.3 : 0 });
    at2(348, FL - 128, () => { rect(-22, -34, 44, 162, C.navy, 8); at2(0, -8, () => { rect(0, -13, 400, 26, "#FFF", 13); for (let i = 0; i < 5; i++) rect(34 + i * 78, -13, 40, 26, RED); circ(0, 0, 21, C.yel); }, { r: -1.25 * up }); });
    const k = pr(t, NAME - 0.42, 0.4, E.back); at2(548, 650, () => { rect(-196, -150, 404, 322, "rgba(10,5,50,.35)", 16); rect(-202, -160, 404, 322, "#A9572A", 16); rect(-184, -138, 368, 284, "#FFFDF6", 6); rect(-52, -178, 104, 36, "#C3CCF0", 10); text("VISITOR", 0, -90, 50, C.ink); rect(-160, -76, 320, 5, "#CFC9EE");
      [["Name", "SANTA", NAME], ["Unit no.", "ALL OF THEM", UNIT], ["Purpose", "HO HO HO", WHY]].forEach(([a, b, c], i) => { const y = -38 + i * 66; text(a, -162, y, 25, "#8C82B8", { al: "left" }); const n = Math.floor(clamp((t - c - 0.12) / 0.45) * b.length + 0.001); text(b.slice(0, n), -162, y + 34, 38, i === 2 ? C.coralS : C.ink, { al: "left" }); });
      const o = pr(t, OK, 0.18, E.in); if (o > 0) at2(108, 78, () => { g.lineWidth = 9; g.strokeStyle = C.mintS; box(-66, -46, 132, 88, 14); g.stroke(); text("OK", 0, 25, 70, C.mintS); }, { s: lerp(2, 1, o), a: o, r: -0.18 }); }, { s: 0.94 * k, r: -0.02 + 0.03 * h });
    [[70, 1.2], [330, 0.9], [600, 1.25], [860, 0.95], [1050, 1.2]].forEach(([x, z], i) => at2(x, 1740, () => { [[-90, 0, 70], [-20, -40, 92], [66, -6, 76]].forEach(([a, b, q]) => circ(a, b, q, i % 2 ? "#23407A" : "#1F4F78")); rect(-160, 0, 320, 300, i % 2 ? "#23407A" : "#1F4F78"); for (let j = 0; j < 7; j++) { const a = -110 + j * 36, b = -20 - 38 * Math.sin((j / 6) * Math.PI) + 12 * (j % 2), q = [C.yel, C.coral, C.mint, "#7FD8FF"][(i + j) % 4], on = Math.sin(t * 4 + j * 1.9 + i) > -0.3; if (on) glow(a, b, 34, q, 0.5); circ(a, b, 9, on ? q : mix(q, C.ink, 0.5)); } }, { s: z }));
  }
  const fairyAt = (x0, x1, y, t) => { for (let i = 0; i <= 9; i++) { const q = i / 9, c = [C.yel, C.coral, C.mint, "#7FD8FF"][i % 4], on = Math.sin(t * 5 + i * 1.7) > -0.2, x = lerp(x0, x1, q), y0 = y + 7 * Math.sin(q * Math.PI * 3); if (on) glow(x, y0, 30, c, 0.5); circ(x, y0, 8, on ? c : mix(c, C.ink, 0.45)); } };

  // ---------- 3. nine reindeer, one bay ----------
  const NINE = at("vo03", 2) - 0.06, STEP = 0.165, BAY = at("vo03", 6);
  const car = (x, y, s, c, d, t, on) => at2(x, y, () => { ell(0, 2, 190, 12, "rgba(10,5,40,.35)"); g.beginPath(); g.moveTo(-180, -34); g.quadraticCurveTo(-184, -96, -128, -102); g.quadraticCurveTo(-90, -170, -30, -172); g.lineTo(40, -172); g.quadraticCurveTo(92, -168, 122, -104); g.quadraticCurveTo(184, -96, 182, -34); g.closePath(); fill(c); poly([[-104, -102], [-76, -150], [-14, -154], [-14, -102]], "#BDEBFF"); poly([[4, -102], [4, -154], [44, -154], [92, -102]], "#BDEBFF"); rect(-182, -54, 364, 26, d, 12); [-104, 104].forEach((q) => { circ(q, -30, 34, C.ink); circ(q, -30, 15, "#CFC9EE"); }); [-172, 172].forEach((q) => { if (on) glow(q, -76, 80, "#FFC93C", 0.9); rect(q - 13, -86, 26, 20, on ? C.yel : "#FFF1C4", 7); }); }, { s });
  function park(t) {
    inRoom(["#7A6BD8", "#6F60CC"], ["#24135A", "#1F0F50"], t, 0); g.save(); g.globalAlpha *= 0.2; rect(-20, 1690, W + 40, 14, "#A79BEF"); [150, 540, 930].forEach((x, i) => { rect(x - 200, 1330, 10, 360, "#A79BEF"); car(x + 5, 1690, 0.86, ["#B79CFF", "#7FD8FF", "#FF9CC0"][i], "#5B4BC0", t, false); }); g.restore(); [[40, 0], [1040, 0]].forEach(([x]) => { rect(x - 44, RT, 88, FL - RT, "#A79BEF"); rect(x - 44, FL - 150, 88, 34, C.yel); [0, 1, 2].forEach((i) => poly([[x - 44 + i * 32, FL - 116], [x - 28 + i * 32, FL - 116], [x - 12 + i * 32, FL - 150], [x - 28 + i * 32, FL - 150]], C.ink)); });
    const n = Math.floor((t - NINE) / STEP) + 1, last = NINE + 8 * STEP, h = hit(t, last + 0.1, 0.5), jam = pr(t, last + 0.05, 0.25, E.back), bl = t > last + 0.1 && Math.sin((t - last) * 26) > 0;
    poly([[262, FL], [280, FL], [214, FL + 60], [190, FL + 60]], "#FFF"); poly([[800, FL], [818, FL], [890, FL + 60], [866, FL + 60]], "#FFF"); 
    at2(540, 560, () => { rect(-6, -90, 12, 60, C.ink); rect(-150, -40, 300, 78, C.navy, 14); g.lineWidth = 5; g.strokeStyle = "#FFF"; box(-141, -31, 282, 60, 9); g.stroke(); text("VISITOR", 0, 20, 54, "#FFF"); }, { r: 0.13 * jam + 0.02 * Math.sin(t * 40) * h });
    car(66 - 26 * jam, FL + 2, 1.04, "#35B7E8", "#1B8CC4", t, bl); car(1014 + 26 * jam, FL + 2, 1.04, C.yel, C.yelS, t, !bl && t > last + 0.1);
    const S = [[338, 0], [474, 0], [610, 0], [746, 0], [406, 1], [542, 1], [678, 1], [474, 2], [610, 2]], inn = 1 - pr(t, Z.park[0], 0.01);
    clip(() => box(-20, RT, W + 40, FL - RT + 60), () => S.forEach(([x, l], i) => { const a = NINE + i * STEP, u = clamp((t - a + 0.1) / 0.2); if (u <= 0 || inn > 0.5) return; const sq = hit(t, a + 0.1, 0.35) * 0.18 + 0.05 * hit(t, last + 0.1, 0.3); bird("king", x + 4 * Math.sin(t * 30 + i) * h, FL + 2 - l * 116 - 420 * (1 - E.in(u)), { t: t + i, s: 1.12, f: l === 2 ? (i === 7 ? -1 : 1) : x > 545 ? -1 : 1, deer: true, nose: i === 8, legs: l === 0, look: [[0.8, -0.3], [-0.6, 0.2], [0.8, -0.6]][i % 3], w: u < 1 ? -0.6 : i % 2 ? 1.9 : 1.5, sq, shock: i === n - 1 && t < a + 0.4 ? 0.8 : 0, lid: t > last + 0.3 && i % 3 === 1 ? 0.45 : 0 }); }));
    if (n > 0) tag(String(clamp(n, 1, 9)), 882, 616, 96, n >= 9 ? RED : C.cream, n >= 9 ? "#FFF" : C.ink, { s: 1 + 0.18 * hit(t, NINE + clamp(n - 1, 0, 8) * STEP, 0.25), r: 0.06 });
  }

  // ---------- 4. the lift says no ----------
  const DENY = at("vo04", 2), SWIPE = at("vo04", 1);
  function lift(t) {
    inRoom(["#F2766B", "#E86A60"], ["#4A1F4F", "#421A47"], t, -1); xtree(956, FL, 1.12, t); gift(866, FL + 2, 70, 58, C.yel, RED); gift(1030, FL + 6, 82, 70, "#7FD8FF", "#FFF");
    rect(452, 560, 356, 456, CON, 12); rect(478, 590, 304, 424, "#5D6CB4"); [0, 1].forEach((i) => { rect(480 + i * 152, 592, 148, 420, i ? "#AEB9E8" : "#C3CCF0", 3); rect(494 + i * 152, 606, 18, 392, "rgba(255,255,255,.4)", 6); }); rect(564, 512, 132, 58, C.ink, 12); text("38", 630, 556, 48, C.coral);
    const dead = t > DENY - 0.03, h = hit(t, DENY, 0.45), a = pr(t, SWIPE - 0.1, 0.3, E.io) - 0.5 * pr(t, DENY + 0.05, 0.3, E.back); reader(402, 764, dead, h); if (dead) cross(402, 632, 54, pr(t, DENY, 0.25, E.back));
    const X = 196 - 14 * pr(t, DENY, 0.25, E.back); santa(X, FL, { t, s: 1.5, sack: true, look: [0.9, 0], shock: dead ? 0.85 : 0, open: dead ? 0.6 : 0, w: a > 0.3 ? -0.15 : 0.3 }); cane(lerp(X + 70, 356, a), lerp(860, 790, a), 0.95, 0.35 - 0.2 * a);
  }

  // ---------- 5. thirty-eight floors ----------
  const FH = 300, L38 = at("vo05", 7), CLIMB = at("vo05", 1);
  const level = (t) => 1 + 1.25 * clamp((t - CLIMB) / (WHIP[0] - CLIMB)) + 34.6 * pr(t, WHIP[0], WHIP[1], E.io) + 1.15 * pr(t, WHIP[0] + WHIP[1] * 0.8, L38 + 0.1 - WHIP[0] - WHIP[1] * 0.8, E.out);
  function stairs(t) {
    const L = level(t), wh = pr(t, WHIP[0] + 0.1, 0.25) * (1 - pr(t, WHIP[0] + 0.72, 0.25)), base = 900, tri = (l) => { const n = Math.floor(l), q = l - n; return n % 2 ? lerp(250, 830, q) : lerp(830, 250, q); };
    room(-20, -20, ["#1E2157", "#1A1C4C"], W + 40, 480, false); slab(["#1E2157", "#1A1C4C"]);
    clip(() => box(-20, RT, W + 40, FL - RT), () => { rect(-20, RT, W + 40, FL - RT, "#3E8FD8"); const o = (L - 1) * FH; for (let n = Math.floor(L) - 3; n <= Math.floor(L) + 4; n++) { const y = base - (n - 1) * FH + o, odd = mod(n, 2) === 1, a = odd ? 250 : 830, b = odd ? 830 : 250; rect(-20, y - FH, W + 40, FH / 2, n % 2 ? "#4A9BE4" : "#3684CC"); if (n >= 1 && n <= 38) { at2(odd ? 940 : 140, y - 96, () => { circ(0, 0, 50, "#FFF6E3"); text(String(n), 0, 19, 54, C.ink); }); }
        if (n >= 38) { rect(-20, y, W + 40, 34, CON); continue; } const N = 9; for (let i = 0; i < N; i++) { const x0 = lerp(a, b, i / N), x1 = lerp(a, b, (i + 1) / N), ys = y - ((i + 1) / N) * FH; rect(Math.min(x0, x1) - 1, ys, Math.abs(x1 - x0) + 2, 58, "#2B5FA8"); rect(Math.min(x0, x1) - 1, ys, Math.abs(x1 - x0) + 2, 14, CON); }
        const px = odd ? -20 : 830; if (n >= 0) { rect(px, y, 270, 30, CON); rect(px, y + 22, 270, 12, CONS); } }
      const x = lerp(L >= 37.99 ? 830 : tri(L), 540, wh), dir = Math.floor(L) % 2 && L < 38 ? 1 : -1, mv = t > CLIMB && L < 37.98, tired = t > L38 + 0.05; santa(x, base + (wh > 0.5 ? 60 : 0), { t, s: 1.0, f: dir, sack: true, air: mv ? Math.abs(Math.sin(t * 15)) * 16 : 0, look: [0.8, -0.5], lid: tired ? 0.45 : 0, open: tired ? 0.35 + 0.3 * Math.sin(t * 14) : mv ? 0.3 : 0, w: mv ? 0.6 + 0.6 * Math.sin(t * 15) : 1.9, sq: tired ? 0.06 + 0.03 * Math.sin(t * 14) : 0 });
      if (mv || tired) for (let i = 0; i < 4; i++) { const u = mod(t * 1.7 + i * 0.25, 1); g.save(); g.globalAlpha *= 1 - u; ell(x - dir * (6 + 70 * u) + i * 8, base - 190 - 60 * Math.sin(u * 2.6), 7, 10, "#CFF1FF", 0.5); g.restore(); }
      if (wh > 0) for (let i = 0; i < 16; i++) { const lx = rnd(i + 3) * W; g.save(); g.globalAlpha *= 0.4 * wh; rect(lx, RT + mod(rnd(i * 3) * 900 + t * 3600, 900) - 300, 7, 220, "#FFF", 4); g.restore(); } });
    rect(-20, RT - 30, W + 40, 30, CON); const n = clamp(Math.floor(L + 0.02), 1, 38), h = hit(t, L38, 0.4); tag("LEVEL " + n, 540, 536, 64, n === 38 ? C.yel : C.ink, n === 38 ? C.ink : C.yel, { s: 1 + 0.2 * h });
  }

  // ---------- 6, 7. a light, and who opens the door ----------
  const LIGHT = at("vo06", 6), CHIM = at("vo07", 7), PUFF = at("vo07", 8) - 0.05, OPEN = at("vo07", 11);
  function door(t) {
    const op = pr(t, OPEN - 0.06, 0.4, E.back), lit = pr(t, LIGHT - 0.04, 0.18), DX = 724; const fl = lit > 0 && t < LIGHT + 0.3 ? 0.65 + 0.35 * Math.sin(t * 60) : 1;
    inRoom([mix("#2C2270", "#5A48B8", lit * 0.8 + op * 0.2), mix("#271D66", "#5140AC", lit * 0.8 + op * 0.2)], ["#1B1147", "#180E40"]); 
    if (lit > 0) clip(() => box(-20, RT, W + 40, FL - RT + 60), () => { glow(462, 690, 330, "#FFD98A", 0.75 * lit * fl); glow(DX, FL - 10, 320, "#FFD98A", 0.4 * lit); });
    rect(DX - 196, 540, 392, 476, CON, 12); rect(DX - 172, 562, 344, 454, "#FFCB6B"); clip(() => box(DX - 172, 562, 344, 454), () => { for (let i = 0; i < 6; i += 2) rect(DX - 172 + i * 60, 562, 60, 454, "#FFC05A"); glow(DX, 700, 330, "#FFF6DC", 0.7); xtree(DX + 62, FL - 30, 1.3, t); const j = t > OPEN ? Math.abs(Math.sin(t * 9)) * 16 : 0; bird("king", DX + 122, FL + 2, { t: t + 1, s: 0.98, f: -1, look: [0.8, -0.2], air: t > OPEN ? Math.abs(Math.sin(t * 9 + 1)) * 14 : 0, open: 0.5, w: -0.4 + 0.4 * Math.sin(t * 16) }); bird("hornbill", DX + 14, FL, { t, s: 1.22, f: -1, look: [0.9, 0], open: t > OPEN ? 0.45 + 0.2 * Math.sin(t * 13) : 0, w: -0.55 + 0.35 * Math.sin(t * 14) }); bird("hornbill", DX - 90, FL + 2, { t: t + 0.7, s: 0.62, f: -1, look: [0.9, -0.5], air: j, open: 0.6, w: -0.3 + 0.5 * Math.sin(t * 18) }); });
    if (op > 0) { poly([[DX - 172, FL], [DX + 172, FL], [DX + 210, FL + 58], [DX - 560 * op - 100, FL + 58]], "rgba(255,217,138,.55)"); poly([[DX - 172, 562], [DX - 172, FL], [DX - 720 * op, FL], [DX - 560 * op, 562]], "rgba(255,233,184,.16)"); }
    at2(DX + 172, 562, () => { rect(-344, 0, 344, 454, RED, 6); rect(-318, 28, 292, 170, REDS, 8); rect(-318, 224, 292, 206, REDS, 8); if (op < 0.6) { [...Array(12)].forEach((_, i) => { const q = (i / 12) * TAU; circ(-172 + Math.cos(q) * 56, 116 + Math.sin(q) * 56, 21, i % 2 ? "#2FA36F" : "#1F7F58"); }); [0, 2, 5, 8, 10].forEach((i) => circ(-172 + Math.cos(i * 0.55) * 58, 116 + Math.sin(i * 0.55) * 58, 7, C.yel)); at2(-172, 176, () => [-1, 1].forEach((q) => ell(q * 20, 0, 22, 12, C.yel, q * 0.4))); tag("38-2", -172, 262, 40, C.cream, C.ink); } circ(-314, 236, 14, C.yel); }, { sx: 1 - 0.86 * clamp(op, 0, 1.05) });
    if (op <= 0) rect(DX - 170, FL - 7, 340, 9, mix("#3A2A8C", "#FFE9B8", lit * (1 - op))); // light under the door
    at2(462, 690, () => { rect(-9, -64, 18, 40, C.ink, 5); poly([[-34, -28], [34, -28], [24, 30], [-24, 30]], mix("#4B3E99", "#FFE08A", lit * fl)); rect(-40, -40, 80, 16, C.ink, 7); rect(-28, 28, 56, 11, C.ink, 5); });
    const arr = pr(t, Z.door[0] + 0.2, 0.7, E.out), hap = t > OPEN; santa(lerp(-160, 214, arr), FL + 4, { t, s: 1.36, sack: true, look: [0.9, hap ? 0 : t > LIGHT ? -0.4 : t > CHIM - 1.6 ? -0.8 : 0.3], shock: hap ? 0.5 * (1 - pr(t, OPEN + 0.5, 0.3)) : hit(t, LIGHT, 0.8), lid: t < LIGHT - 0.1 ? 0.5 : 0, open: hap ? 0.4 + 0.25 * Math.sin(t * 12) : t < LIGHT ? 0.3 + 0.25 * Math.sin(t * 13) : 0, w: hap ? -0.7 + 0.3 * Math.sin(t * 14) : 1.9, air: arr < 1 ? Math.abs(Math.sin(t * 12)) * 8 : hap ? Math.abs(Math.sin(t * 8)) * 12 : 0 });
    const b = pr(t, at("vo07", 1) - 0.05, 0.4, E.back) * (t < PUFF ? 1 : 0); if (b > 0) { [[322, 706, 10], [340, 676, 15]].forEach(([x, y, r]) => circ(x, y, r * b, "#FFFDF6")); at2(346, 574, () => { [[-60, 10, 48], [60, 10, 48], [0, -16, 72], [0, 22, 62]].forEach(([x, y, r]) => circ(x, y, r, "#FFFDF6")); chimney(0, 62, 0.86); }, { s: b * (1 + 0.1 * hit(t, CHIM, 0.4)) }); } puffs(t, PUFF, 346, 574);
    confetti(t, OPEN + 0.02, 640, 800, 46, { vx: 620, vy: 980, life: 1.35, seed: 9 });
  }

  // ---------- 8, 9. three windows, then the whole tower ----------
  const OWN = at("vo08", 3), RENT = at("vo08", 4), LOOK = at("vo08", 8), ZIN = 3.75, ZO = 0.55;
  function trio(t, dim) { // three homes in the tower, each lights up on its word; drawn big, shown through 58 x 56 windows
    return (i, x, y) => { const a = [at("vo08", 1) + 0.1, RENT, LOOK][i], k = pr(t, a - 0.08, 0.2), pop = pr(t, a - 0.05, 0.35, E.back), z = 1 / ZIN; if (k <= 0 || dim >= 1) return;
      clip(() => box(x - 33, y - 33, 66, 64, 3), () => at2(x, y + 31, () => { const p = [["#FF9C8A", "#FF8C79"], ["#FFD27A", "#FFC65C"], ["#7FC9FF", "#6BBDF8"]][i]; room(-112, -216, p, 224, 218); glow(0, -190, 170, "#FFF6DC", 0.5);
        if (i === 0) { xtree(58, 0, 0.58, t); bird("hornbill", -34, 60 - 60 * pop, { t, s: 0.94, look: [0.7, -0.2], open: 0.45, w: -0.5 }); at2(-72, -138, () => { circ(0, -14, 17, C.yel); circ(0, -14, 7, p[0]); rect(-5, 0, 10, 42, C.yel, 3); rect(4, 24, 13, 8, C.yel, 2); rect(4, 36, 10, 7, C.yel, 2); }, { r: 0.35 + 0.2 * Math.sin(t * 7), s: pop }); }
        if (i === 1) { [[62, 0, 88, 66], [70, -66, 66, 52]].forEach(([q, w, a1, b1]) => { rect(q - a1 / 2, w - b1, a1, b1, "#C98A4B", 4); rect(q - 7, w - b1, 14, b1, "#E9C08A"); }); starP(70, -138, 17, RED, pop); bird("goose", -36, 60 - 60 * pop, { t, s: 0.86, look: [0.7, 0], open: 0.4, w: -0.3 + 0.35 * Math.sin(t * 13) }); }
        if (i === 2) { [[-74, -150, "#FFF6E3"], [66, -166, C.yelL]].forEach(([q, w, c], j) => at2(q, w, () => { rect(-24, -28, 48, 56, c, 4); poly([[-14, 2], [14, 2], [14, 18], [-14, 18]], C.coral); poly([[-19, 3], [19, 3], [0, -15]], C.navy); }, { r: j ? 0.12 : -0.1 })); bird("king", -22, 60 - 60 * pop, { t, s: 1.22, look: [0.7, 0], w: 0.1 }); at2(26 + 16 * Math.sin(t * 2.4), -96, () => { line([[22, 26], [50, 60]], "#8F4A20", 15); circ(0, 0, 45, C.ink); circ(0, 0, 36, "#D8F3FF"); circ(-2, 0, 26, "#FFF"); circ(5, 1, 15, C.ink); circ(10, -5, 5, "#FFF"); }, { s: pop }); }
      }, { s: z * 1.13 })); };
  }
  const flash = (t) => 1 - pr(t, MERRY + 0.75, 0.4);
  function finale(t) {
    const o = pr(t, ...OUT, E.io), b = pr(t, ...BACK, E.io), z = b > 0 ? lerp(ZO, 1, b) : Math.exp(lerp(Math.log(ZIN), Math.log(ZO), o)), cy = b > 0 ? 0 : lerp(wy(TRIO) - 1, 0, (1 / z - 1 / ZIN) / (1 / ZO - 1 / ZIN)), sy = b > 0 ? lerp(664, 930, b) : lerp(762, 664, (1 / z - 1 / ZIN) / (1 / ZO - 1 / ZIN)), away = 1 - pr(t, BACK[0] + 0.05, 0.6);
    sky(t, 0, [lerp(838, 600, b), lerp(890, 672, b)]); cam(540, cy, z, sy, () => tower(t, { tree: t > MERRY - 0.1 ? away : 0, wave: t - MERRY - 0.25, star: pr(t, XMAS + 0.12, 0.5, E.back) * away, trio: t < MERRY + 1.4 ? trio(t, 0) : null }));
    if (t < MERRY + 1.4 && t > MERRY) { /* the three homes melt into the lights */ g.save(); g.globalAlpha *= 1 - flash(t); cam(540, cy, z, sy, () => [4, 5, 6].forEach((c) => rect(wx(c) - 33, wy(TRIO) - 33, 66, 64, [C.coral, C.yel, C.mint][c - 4], 3))); g.restore(); }
    confetti(t, XMAS + 0.2, 540, 560, 60, { vx: 820, vy: 760, life: 1.6, gy: 900, seed: 21 });
    if (t > XMAS + 0.9 && t < F - 1.0) { const u = clamp((t - XMAS - 0.9) / 2.5); rig(t, lerp(-520, 1240, u), 1622 - 50 * Math.sin(u * 3), 0.56, { look: [0.8, 0], open: 0.5, w: -0.6 + 0.35 * Math.sin(t * 12) }); }
    if (t > F - 1.3) roofRig(t - F);
  }
  const roofRig = (t) => rig(t, rigX(t), 724, 0.93, { look: [0.8, 0.2], w: 0.2 });

  // ---------- fixed on screen: titles ----------
  function heads(t) {
    const fit = (s, z) => { g.font = `800 ${z}px Outfit`; return Math.min(z, (z * 984) / g.measureText(s).width); }, one = (a, b, s, size, c, sub, sc, { p = 0, ss = 50, sa = a } = {}) => { if (t < a - 0.05 || t >= b) return; size = fit(s, size); if (sub) ss = fit(sub, ss); const k = a <= 0 ? 1 : pr(t, a - 0.05, 0.3, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in), u = a <= 0 ? 1 : pr(t, sa - 0.05, 0.3, E.back); at2(540, ss > 70 ? 326 : 346, () => text(s, 0, 28, size, c, { sh: C.ink }), { s: k * o * (1 + 0.16 * p) }); if (sub && u > 0) at2(540, ss > 70 ? 428 : 430, () => text(sub, 0, 14, ss, sc, { sh: C.ink }), { s: u * o }); };
    const w = (v, i) => at(v, i) - 0.02, A = C.cream, Y = C.yel, R = "#FF9C9C", M = C.mint; const T1 = ["HOW DOES SANTA", 104, A, "GET INTO A CONDO?", Y, { ss: 100 }];
    if (t > F - 0.4) return one(F - 0.35, 99, ...T1);
    one(0, w("vo01", 7) - 0.02, ...T1); one(w("vo01", 7), Z.guard[0] + 0.12, "THERE\u2019S NO", 104, A, "CHIMNEY", R, { ss: 112, sa: w("vo01", 9) });
    one(w("vo02", 0), Z.park[0] + 0.12, "FIRST,", 100, A, "THE GUARD HOUSE", Y, { ss: 100, sa: w("vo02", 2) });
    one(w("vo03", 0), w("vo03", 2) - 0.02, "THEN,", 104, A, "PARKING", Y, { ss: 112, sa: w("vo03", 1) }); one(w("vo03", 2), Z.lift[0] + 0.12, "NINE REINDEER", 104, A, "ONE VISITOR BAY", Y, { ss: 102, sa: w("vo03", 4) });
    one(w("vo04", 0), Z.stairs[0] + 0.12, "THE LIFT?", 108, A, "ACCESS CARD ONLY", R, { ss: 98, sa: w("vo04", 2) });
    one(w("vo05", 0), Z.door[0] + 0.12, "HE TAKES THE STAIRS", 88, A, "TO LEVEL 38", Y, { ss: 108, sa: w("vo05", 5) });
    one(w("vo06", 3), w("vo07", 0), "SOMEONE LEFT", 104, A, "A LIGHT ON", Y, { ss: 108, sa: w("vo06", 5) });
    one(w("vo07", 1), w("vo07", 8) - 0.02, "A HOME WAS NEVER", 98, A, "ABOUT THE CHIMNEY", A, { ss: 92, sa: w("vo07", 5) }); one(w("vo07", 8), Z.own[0] + 0.12, "IT\u2019S ABOUT WHO", 104, A, "OPENS THE DOOR", Y, { ss: 104, sa: w("vo07", 11) });
    one(w("vo08", 2), OUT[0] + 0.15, "OWN, RENT", 108, A, "OR STILL LOOKING", M, { ss: 100, sa: w("vo08", 5) });
    if (t > MERRY - 0.05 && t < F - 0.38) { const o = 1 - pr(t, F - 0.62, 0.2, E.in), k = pr(t, MERRY - 0.02, 0.4, E.back), m = pr(t, XMAS - 0.04, 0.4, E.back), n = pr(t, at("vo09", 2) - 0.05, 0.35, E.back), beat = 1 + 0.02 * Math.sin((t - MERRY) * TAU);
      at2(540, 338, () => text("MERRY", 0, 28, 104, C.cream, { sh: C.ink }), { s: k * o }); at2(540, 466, () => text("CHRISTMAS", 0, 24, fit("CHRISTMAS", 142), C.yel, { sh: "#8E2340" }), { s: m * o * beat }); at2(540, 1404, () => { g.font = "800 46px Outfit"; const s = "from all of us at senanghomes", q = g.measureText(s).width / 2 + 34; rect(-q, -46, q * 2, 84, "rgba(27,17,71,.92)", 30); text(s, 0, 12, 46, C.cream); }, { s: n * o }); }
  }

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  const SEQ = [["guard", [0, 1], guard], ["park", [1, 0], park], ["lift", [1, 0], lift], ["stairs", [1, 0], stairs], ["door", [0, -1], door], ["own", [1, 0], finale]];
  function world(t) {
    if (t < Z.guard[0]) return roof(t);
    let i = SEQ.length - 1; while (t < Z[SEQ[i][0]][0]) i--;
    const [n, d, fn] = SEQ[i]; if (inside(t, Z[n])) push(() => (i ? SEQ[i - 1][2](t) : roof(t)), () => fn(t), pr(t, ...Z[n], E.io), ...d); else fn(t);
  }
  const scene = (t) => { NOW = t; world(t); heads(t); };
  // motion blur only while the camera travels: 16 sub-frames over a 180-degree shutter
  const FAST = [...Object.values(Z), OUT, BACK, WHIP];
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
