// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from foreigner-stamp-duty.
// City (hook, taller) -> land from above -> shopping bags -> deck above the clouds -> 2:2 -> TRX homes -> 118 plot -> City (follow).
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
  const TRXC = [C.mint, C.mintS, "#A9F7DC"], M118C = [C.yel, C.yelS, C.yelL];

  // ---------- the two towers, in metres, base at 0,0. Heights are real (454, 679); widths are drawn about 1.5x ----------
  function trx(t) {
    const [m, s, l] = TRXC;
    rect(-74, -24, 148, 26, "#157A68", 4); rect(-74, -24, 148, 7, s, 3);
    poly([[-46, -20], [46, -20], [42, -392], [-42, -392]], m); poly([[14, -20], [46, -20], [42, -392], [14, -392]], s); poly([[-46, -20], [-34, -20], [-31, -392], [-42, -392]], l);
    for (let i = 0; i < 15; i++) rect(-44, -44 - i * 24, 88, 3, "rgba(16,92,84,.45)");
    [-20, -4, 14, 28].forEach((x) => rect(x, -392, 2.4, 372, "rgba(16,92,84,.4)"));
    for (let i = 0; i < 60; i++) if (rnd(i + 5) > 0.42) { const c = i % 6, r = Math.floor(i / 6); rect(-31 + c * 11, -62 - r * 34 - (c % 2) * 12, 6, 8, Math.sin(t * 0.7 + i * 3) > -0.8 ? "#FFF3B0" : "#1C8F7C", 1); }
    glow(0, -424, 92, "#C9FFEC", 0.5); poly([[-42, -392], [42, -392], [38, -454], [-38, -454]], "#D9FFF1"); poly([[14, -392], [42, -392], [38, -454], [14, -454]], l);
    [-26, -12, 2, 16, 28].forEach((x) => rect(x, -454, 2, 62, "rgba(34,176,140,.6)")); [-412, -432].forEach((y) => rect(-41, y, 82, 2.4, "rgba(34,176,140,.6)")); rect(-39, -456, 78, 4, "#FFFFFF", 1);
  }
  const TIER = [[0, 62], [-176, 56], [-346, 47], [-500, 37]];
  function m118(t) {
    const [m, s, l] = M118C;
    rect(-96, -22, 192, 24, "#A8582A", 4); rect(-96, -22, 192, 7, "#E0862F", 3);
    for (let i = 0; i < 3; i++) { const [a, wa] = TIER[i], [b, wb] = TIER[i + 1];
      if (i % 2) { poly([[-wa, a], [wa, a], [0, b]], m); poly([[-wa, a], [0, b], [-wb, b]], l); poly([[0, b], [wa, a], [wb, b]], s); }
      else { poly([[0, a], [-wb, b], [wb, b]], m); poly([[-wa, a], [0, a], [-wb, b]], l); poly([[0, a], [wa, a], [wb, b]], s); } }
    poly([[-37, -500], [37, -500], [32, -518], [4, -530], [-30, -510]], "#FFF1C4"); poly([[4, -500], [37, -500], [32, -518], [4, -530]], l);
    for (let i = 0; i < 26; i++) { const y = -20 - i * 18.4, w = lerp(61, 37, -y / 500); rect(-w, y, w * 2, 1.8, "rgba(140,70,20,.28)"); }
    for (let i = 0; i < 66; i++) if (rnd(i + 90) > 0.5) { const c = i % 6, r = Math.floor(i / 6), y = -44 - r * 41, w = lerp(56, 34, -y / 500); rect(-w + 6 + c * ((w * 2 - 14) / 5) - (c === 5 ? 4 : 0), y, 6, 8, Math.sin(t * 0.8 + i * 2) > -0.8 ? "#FFFDF0" : "#C97A1A", 1); }
    poly([[-9, -520], [9, -520], [1.8, -679], [-1.8, -679]], "#FFF1C4"); poly([[0, -520], [9, -520], [1.8, -679], [0, -679]], C.yelS);
    const b = 0.5 + 0.5 * Math.sin(t * 5); glow(0, -676, 26 + 14 * b, "#FF5E5B", 0.7); circ(0, -677, 4.5, C.coral);
  }
  const house = (x, y, s, o = {}) => at2(x, y, () => { // base centre at 0,0; the door is DOOR
    rect(-92, -120, 184, 120, "#FFF6E3", 10); rect(40, -120, 52, 120, C.creamS, 8); rect(48, -190, 30, 60, C.coralS, 4);
    poly([[-122, -108], [0, -214], [122, -108]], C.coral); poly([[0, -214], [122, -108], [40, -108]], C.coralS); rect(-124, -118, 248, 20, "#A8325F", 10);
    rect(-70, -86, 52, 52, "#5A1E52", 8); rect(-64, -80, 40, 40, "#FFE08A", 5); rect(-47, -80, 6, 40, "#5A1E52"); rect(-64, -63, 40, 6, "#5A1E52");
    rect(4, -92, 52, 92, "#5A1E52", 8); if (!o.open) { rect(9, -87, 42, 87, "#19B7B0", 6); circ(43, -42, 5, C.yel); }
  }, { s, r: o.r || 0 });
  const tree = (x, y, s, c = "#2FA36F", d = "#1F7F58") => at2(x, y, () => { rect(-5, -26, 10, 28, "#7A3B12", 3); circ(0, -48, 28, d); circ(-6, -54, 23, c); circ(-13, -62, 8, "#5CD39A"); }, { s });

  // ---------- S1/S2/S9: the city on its little planet ----------
  const P = 0.84, TX = 330, MX = 730, GY = 1074, alt = (m) => GY - m * P;
  function sky(t, dy = 0) {
    g.fillStyle = C.violet; g.fillRect(-20, -20, W + 40, H + 40);
    halo(540, 1080 + dy * 0.4, [1060, 860, 670, 490], ["#2C1869", "#381F7E", "#492994", "#6238B4"]);
    g.save(); g.translate(0, dy * 0.25); stars(70, -500, 760, t); glow(196, 610, 220, "#FFE9B8", 0.35); circ(196, 610, 62, "#FFE9B8"); circ(178, 598, 12, "#F6D08E"); circ(216, 628, 17, "#F6D08E"); circ(212, 586, 7, "#F6D08E"); g.restore();
  }
  function city(t, o = {}) {
    const { z = 1, fx = 540, fy = 700, bg = true, k = 0, away = 0 } = o;
    if (bg) sky(t, (700 - fy) * 0.9);
    g.save(); g.translate(540, 700); g.scale(z, z); g.translate(-fx, -fy);
    [[-60, 180], [30, 260], [112, 150], [196, 210], [404, 170], [470, 236], [548, 130], [606, 200], [836, 230], [910, 150], [986, 270], [1080, 190]].forEach(([x, h], i) => { rect(x, 1100 - h, 74, h + 60, i % 2 ? "#4B2C9C" : "#41268C", 6); for (let j = 0; j < 6; j++) if (rnd(i * 7 + j) > 0.55) rect(x + 12 + (j % 3) * 20, 1120 - h + Math.floor(j / 3) * 34, 9, 12, "#8E6BE0", 2); });
    at2(TX, GY, () => trx(t), { s: P }); at2(MX, GY, () => m118(t), { s: P });
    [[210, 860, 0.34, 7], [610, 790, 0.4, -9], [430, 640, 0.36, 8], [880, 700, 0.42, -6], [250, 575, 0.3, 6]].forEach(([x, y, s, v]) => cloud(x + v * t, y, s, "rgba(220,205,255,.82)"));
    g.beginPath(); g.ellipse(540, 1710, 1000, 650, 0, 0, TAU); fill("#2F9E7C"); clip(() => { g.beginPath(); g.ellipse(540, 1710, 1000, 650, 0, 0, TAU); }, () => {
      g.beginPath(); g.ellipse(540, 1740, 1000, 650, 0, 0, TAU); fill("#238468"); g.beginPath(); g.ellipse(540, 1850, 980, 640, 0, 0, TAU); fill("#6B2A5B"); g.beginPath(); g.ellipse(540, 1990, 960, 640, 0, 0, TAU); fill("#551F4E");
      for (let i = 0; i < 26; i++) ell(rnd(i + 40) * 1080, 1290 + rnd(i * 3 + 9) * 560, 8 + rnd(i) * 17, 6 + rnd(i * 2) * 9, "rgba(255,190,190,.12)", rnd(i) * 3);
      at2(236, 1470, () => { g.beginPath(); for (let a = 0; a < 15; a += 0.2) { const r = 6 + a * 4.2; g[a ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } g.lineWidth = 14; g.lineCap = "round"; g.strokeStyle = "#D9A58F"; g.stroke(); });
      at2(800, 1480, () => { line([[-60, 0], [60, 0]], "#F3DCC4", 18); [[-66, -12], [-66, 12], [66, -12], [66, 12]].forEach(([x, y]) => circ(x, y, 15, "#F3DCC4")); }, { r: -0.3 });
      poly([[500, 1660], [540, 1606], [580, 1660], [540, 1730]], C.mint); poly([[540, 1606], [580, 1660], [540, 1730]], C.mintS);
    });
    [[130, 1090, 0.7], [196, 1080, 0.5], [900, 1090, 0.6], [958, 1098, 0.8], [452, 1064, 0.42], [640, 1064, 0.45]].forEach(([x, y, s]) => tree(x, y, s));
    if (o.cast) o.cast();
    g.restore();
  }
  function S1(t, bg = true) {
    const hm = at("vo01", 5), one = at("vo01", 1), a = at("vo02", 0) - 0.12, sw = Math.sin(t * 2.1) * (1 - pr(t, a, 0.3)), by = at("vo02", 3) - 0.12;
    const r0 = a + 0.38, rise = pr(t, r0, by - r0 - 0.06, E.io), z = keys(t, [[0, lerp(0.93, 1, clamp(t / a))], [a, 2.15, 0.45], [by, 1, 0.6]]), jump = (d) => [0.05, one, hm].reduce((h, q, i) => Math.max(h, (i === 2 ? 74 : 44) * Math.sin(clamp((t - q - d) / 0.46) * Math.PI)), 0), fx = keys(t, [[0, 540], [a, 532, 0.45], [by, 540, 0.6]]), fy = t < by ? lerp(keys(t, [[0, 700], [a, 960, 0.45]]), 545, rise) : lerp(545, 700, pr(t, by, 0.6, E.io));
    const wide = pr(t, by + 0.35, 0.35, E.back), hy = lerp(GY - 6, alt(679) + 40, rise), hx = lerp(lerp(622, 600, rise), 822, pr(t, by, 0.6, E.io)), fly = t > a + 0.3;
    city(t, { z, fx, fy, bg, cast: () => {
      const top = t > a + 0.2, kx = top ? TX : 432, ky = top ? alt(454) : GY - 6, pass = clamp((t - (r0 + (by - r0) * 0.52)) / 0.12);
      if (!top) bird("king", kx, ky, { t, s: 0.66, look: [0.8, -0.5 + sw * 0.4] , w: 1.9 - jump(0) / 46, air: jump(0) });
      else bird("king", kx, ky, { t, s: 0.42, look: [0.9, -0.9 * pass], shock: pass, open: pass, w: 1.9 - 0.9 * pass });
      bird("hornbill", hx, hy + (fly ? Math.sin(t * 6) * 5 : 0), { t, s: lerp(0.66, 0.5, rise), f: fly ? 1 : -1, legs: !fly, look: fly ? [0.7, -0.4] : [0.8, -0.5 - sw * 0.4], w: fly ? 0.6 + Math.sin(t * 24) * 1.1 : 1.9 - jump(0.09) / 46, open: 0.5 * hit(t, by + 0.4, 0.6), air: fly ? 0 : jump(0.09) });
      // the home everyone wants, on a balloon
      const up = pr(t, a - 0.1, 0.5, E.in); if (up < 1) { const x = 530 + sw * 84, y = 850 + Math.sin(t * 3) * 7 - up * 700, s = 0.62 * (1 + 0.2 * hit(t, hm, 0.5) + 0.08 * hit(t, one, 0.4)); line([[x, y - 118 * s * 1.6], [x + sw * 8, y - 250 * s]], "#FFF6E3", 3); glow(x, y - 70, 150, "#FFE9B8", 0.45); ell(x + sw * 10, y - 330 * s, 62 * s, 74 * s, C.coral); ell(x + sw * 10 - 20 * s, y - 356 * s, 13 * s, 20 * s, "#FFB3A8", 0.4); house(x, y, s, { r: Math.cos(t * 2.1) * 0.1 }); }
    } });
    if (t < a + 0.35) { const e = pr(t, a, 0.3, E.in); g.save(); g.translate(0, -520 * e); text("TRX OR 118?", 540, 408, 124, C.cream, { sh: C.ink }); at2(540, 462, () => text("WHICH ONE HAS HOMES?", 0, 20, 58, C.yel, { sh: "#8A3A1A" }), { s: 1 + 0.07 * hit(t, hm, 0.5) }); g.restore(); }
    else head(t, "TALLER?", a + 0.2);
    if (rise > 0.02 && t < by + 0.1) { const y = 700 + (hy - fy) * z; tag(Math.round(679 * rise) + " m", 540 + (hx - fx) * z + 6, y + 62, 58, C.ink, C.yel); }
    if (wide > 0) {
      const yT = alt(454), yM = alt(679), d = pr(t, by + 0.4, 0.4); tag("454 m", TX, 812, 46, C.ink, C.mint, { s: wide }); tag("679 m", MX, 812, 46, C.ink, C.yel, { s: wide });
      g.save(); g.setLineDash([12, 12]); line([[TX + 44, yT], [lerp(TX + 44, MX - 46, d), yT]], C.cream, 5); line([[610, yM], [lerp(610, MX - 8, d), yM]], C.cream, 5); g.restore();
      line([[610, yT - 8], [610, lerp(yT - 8, yM + 10, d)]], C.coral, 9); if (d > 0.9) poly([[592, yM + 24], [628, yM + 24], [610, yM - 2]], C.coral);
      tag("225 m more", 428, 556, 46, C.coral, "#FFF", { s: pr(t, at("vo02", 5) - 0.05, 0.35, E.back) });
    }
  }

  // ---------- S3: land, seen from above. 1 m = LP px, so the squares compare truly ----------
  const LP = 0.78, SIDE = (acres) => Math.sqrt(acres * 4046.86) * LP;
  const roof = (x, y, w, h, c, d, sh = 5) => { poly([[x + w, y], [x + w + sh, y + sh], [x + w + sh, y + h + sh], [x + sh, y + h + sh], [x, y + h]], "rgba(12,40,60,.35)"); rect(x, y, w, h, d, 2.4); rect(x + 1.6, y + 1.4, w - 4, h - 4, c, 2); rect(x + w * 0.25, y + h * 0.3, w * 0.22, h * 0.2, d, 1); };
  const crown = (x, y, r, c = "#2FA36F") => { circ(x + 1.4, y + 1.6, r, "rgba(12,60,50,.4)"); circ(x, y, r, c); circ(x - r * 0.3, y - r * 0.3, r * 0.45, "#6FE0A6"); };
  function tile(cx, by, side, c, draw) { const x = cx - side / 2, y = by - side; ell(cx, by + 82, side * 0.46, 20, "rgba(4,24,40,.35)"); rect(x, y + 34, side, side + 18, "#5B2145", 30); rect(x, y + 20, side, side + 8, "#8A3F4E", 30); rect(x, y, side, side + 8, "#1F7F58", 28); clip(() => box(x, y, side, side, 28), () => { g.translate(x, y); g.scale(side / 100, side / 100); rect(0, 0, 100, 100, c); draw(); }); }
  const road = (x, y, w, h) => { rect(x, y, w, h, "#3B3F78"); if (w > h) for (let i = 1; i < 100; i += 6) rect(i, y + h / 2 - 0.3, 3, 0.7, "#FFF6E3"); else for (let i = 1; i < 100; i += 6) rect(x + w / 2 - 0.3, i, 0.7, 3, "#FFF6E3"); };
  const car = (x, y, c, v) => { rect(x - (v ? 1 : 1.9), y - (v ? 1.9 : 1), v ? 2 : 3.8, v ? 3.8 : 2, c, 0.8); };
  function trxLand(t) {
    road(0, 31, 100, 5); road(62, 0, 5, 100); road(0, 78, 100, 5);
    rect(6, 41, 50, 32, "#34B27C", 9); g.beginPath(); g.moveTo(6, 60); g.bezierCurveTo(22, 40, 36, 76, 56, 52); g.strokeStyle = "#FFE9C4"; g.lineWidth = 2.6; g.stroke(); ell(42, 49, 7, 4.4, "#5FC9F5"); ell(40.6, 48, 3, 1.4, "#B8ECFF");
    [[12, 47], [20, 45], [28, 48], [14, 67], [24, 66], [33, 68], [42, 66], [50, 64], [52, 45]].forEach(([x, y], i) => crown(x, y, 3 + (i % 3) * 0.5));
    roof(6, 6, 19, 19, "#FFB48A", "#E07A5F"); roof(31, 6, 25, 19, "#C9B6F5", "#8E6BE0"); roof(73, 6, 21, 19, "#FFD98A", "#F2A01E"); roof(6, 87, 22, 9, "#C9B6F5", "#8E6BE0"); roof(34, 87, 22, 9, "#FFB48A", "#E07A5F"); roof(73, 62, 21, 12, "#FFB48A", "#E07A5F"); roof(73, 87, 21, 9, "#A9F7DC", C.mintS);
    poly([[94, 39], [124, 60], [124, 82], [74, 58]], "rgba(12,40,60,.3)"); rect(73, 39, 21, 20, C.mintS, 3); rect(74.6, 40.4, 16, 16, "#D9FFF1", 2); for (let i = 1; i < 4; i++) { rect(74.6 + i * 4, 40.4, 0.6, 16, C.mintS); rect(74.6, 40.4 + i * 4, 16, 0.6, C.mintS); }
    [[0, 32.2, C.coral, 14], [40, 34.8, C.yel, -11], [20, 79.4, "#FFF", 10], [70, 81.8, C.mint, -13]].forEach(([x, y, c, v]) => car((((x + v * t) % 104) + 104) % 104 - 2, y, c)); [[10, 63.4, C.yel, 12], [50, 65.6, C.coral, -10]].forEach(([y, x, c, v]) => car(x, (((y + v * t) % 104) + 104) % 104 - 2, c, 1));
  }
  function mLand(t) {
    road(0, 46, 100, 5.6); road(44, 0, 5.6, 48);
    ell(33.6, 77.4, 27, 18, "rgba(12,60,50,.4)"); ell(32, 75, 27, 18, "#FFF6E3"); ell(32, 75, 22.6, 14, "#FF8A7D"); ell(32, 75, 19, 11, "#FFF6E3"); ell(32, 75, 18, 10.2, "#34B27C"); rect(31.6, 65, 0.8, 20, "#FFF6E3"); g.beginPath(); g.arc(32, 75, 3.6, 0, TAU); g.strokeStyle = "#FFF6E3"; g.lineWidth = 0.8; g.stroke();
    circ(79.6, 77, 15.4, "rgba(12,60,50,.4)"); circ(78, 75, 15.4, "#E9DCFF"); circ(78, 75, 12.6, "#C9B6F5"); for (let i = 0; i < 8; i++) at2(78, 75, () => rect(-0.35, -12.6, 0.7, 12.6, "#8E6BE0"), { r: (i / 8) * TAU }); circ(78, 75, 3, "#FFF6E3");
    rect(55, 7, 40, 34, "#E0862F", 4); rect(56.4, 8.4, 36, 30, "#FFB45E", 3); poly([[88, 24], [120, 48], [106, 60], [70, 38]], "rgba(12,40,60,.28)"); poly([[74, 9], [89, 23], [74, 37], [59, 23]], C.yelS); poly([[74, 9], [74, 23], [59, 23]], C.yelL); poly([[74, 9], [89, 23], [74, 23]], C.yel); poly([[59, 23], [74, 23], [74, 37]], C.yel); circ(74, 23, 2.4, C.coral);
    [[8, 8], [18, 12], [30, 7], [10, 24], [24, 26], [35, 20], [10, 38], [22, 38], [35, 36], [60, 58], [94, 57], [6, 57], [94, 94], [60, 94]].forEach(([x, y], i) => crown(x, y, 3.6 + (i % 3) * 0.7, i % 2 ? "#2FA36F" : "#269268"));
    car((((30 + 11 * t) % 104) + 104) % 104 - 2, 47.6, "#FFF"); car((((80 - 13 * t) % 104) + 104) % 104 - 2, 50, C.coral);
  }
  function S3(t) {
    const w = at("vo03", 2), ag = at("vo03", 5), a = pr(t, w - 0.05, 0.4, E.back), b = pr(t, ag - 0.05, 0.4, E.back), s7 = SIDE(70), s4 = SIDE(40);
    g.fillStyle = "#0C4458"; g.fillRect(-20, -20, W + 40, H + 40); halo(540, 800, [960, 760, 570, 390], ["#0F5268", "#13647A", "#1A7A8C", "#25929D"]); stars(26, 20, 1900, t, 21);
    [[120, 1330, 1.1, 9], [900, 1480, 1.3, -8], [420, 1660, 1, 7]].forEach(([x, y, s, v]) => cloud(x + v * t, y, s, "#1A7A8C"));
    const f = Math.sin(t * 2) * 5;
    at2(322, 1002 + f, () => tile(0, 0, s7, "#5CC98A", () => trxLand(t)), { s: lerp(0.6, 1, pr(t, Z.b[0], 0.6)) * (1 + 0.05 * hit(t, w, 0.4)) });
    at2(726, 1002 - f, () => tile(0, 0, s4, "#8FD36B", () => mLand(t)), { s: lerp(0.6, 1, pr(t, Z.b[0], 0.6)) * (1 + 0.05 * hit(t, ag, 0.4)) });
    tag(Math.round(70 * pr(t, w, 0.8)) + " acres", 322, 1002 - s7 - 36 + f, 56, C.ink, C.mint, { s: a }); tag("40 acres", 726, 1002 - s4 - 36 - f, 56, C.ink, C.yel, { s: b });
    at2(0, 0, () => { bird("king", 190, 1002 - s7 + 372 + f, { t, s: 0.56, look: [0.9, 0], air: 40 * Math.abs(Math.sin(clamp((t - w) / 0.9) * TAU)), w: t > w && t < w + 0.9 ? 0.8 + Math.sin(t * 26) : 1.9 }); });
    bird("hornbill", 850, 996 - f, { t, s: 0.5, f: -1, look: [0.9, 0.2], shock: 0.6 * hit(t, ag, 1.4) });
    cloud(lerp(-200, 260, clamp((t - Z.b[0]) / 4.4)), 720, 0.6, "rgba(255,255,255,.35)"); cloud(lerp(1240, 900, clamp((t - Z.b[0]) / 4.4)), 840, 0.7, "rgba(255,255,255,.3)");
    head(t, "MORE LAND?", at("vo03", 0));
  }

  // ---------- S4: malls as shopping bags. Front area = shop space (1.3 : 0.8) ----------
  const BAG = [400, 400 * Math.sqrt(0.8 / 1.3)];
  const item = { // things sticking out of the bags; base at 0,0
    shoe: () => { g.beginPath(); g.moveTo(-40, 0); g.lineTo(-40, -58); g.quadraticCurveTo(-10, -60, 0, -34); g.quadraticCurveTo(44, -28, 46, 0); g.closePath(); fill(C.coral); rect(-42, -8, 90, 14, "#FFF6E3", 6); line([[-14, -46], [4, -34]], "#FFF", 5); },
    gift: () => { rect(-38, -80, 76, 90, "#7FD8FF", 8); rect(-7, -80, 14, 90, C.yel); rect(-44, -90, 88, 20, "#5FB9E6", 6); ell(-14, -98, 15, 10, C.yel, 0.5); ell(14, -98, 15, 10, C.yel, -0.5); },
    bread: () => { at2(0, 0, () => { rect(-19, -150, 38, 160, "#D98A3D", 19); for (let i = 0; i < 4; i++) line([[-9, -124 + i * 30], [9, -134 + i * 30]], "#FFD98A", 7); }, { r: 0.16 }); },
    plant: () => { [-0.5, 0, 0.5].forEach((r) => at2(0, -20, () => ell(0, -52, 15, 52, r ? C.mintS : C.mint), { r })); },
    ball: () => { circ(0, -40, 42, "#FFF6E3"); [[0, -40], [-28, -60], [28, -60], [0, -78]].forEach(([x, y]) => circ(x, y, 11, C.ink)); },
    phone: () => { at2(0, 0, () => { rect(-30, -118, 60, 130, C.ink, 12); rect(-24, -110, 48, 96, "#8E6BE0", 6); circ(0, -62, 15, C.yel); }, { r: -0.14 }); },
  };
  function bag(cx, by, side, col, big, small, pre, things, t, { sx = 1, sy = 1, r = 0, sq = 0, look = 0 } = {}) {
    ell(cx, by + 6, side * 0.56 * sx, 16, "rgba(60,8,50,.4)");
    at2(cx, by, () => {
      const [m, s, l] = col, h = side / 2; things.forEach(([n, x, k], i) => at2(x * side, -side + 16, item[n], { s: (k || 1) * side / 380, r: Math.sin(t * 5 + i) * 0.05 }));
      g.beginPath(); g.moveTo(-h * 0.42, -side); g.bezierCurveTo(-h * 0.42, -side * 1.34, h * 0.42, -side * 1.34, h * 0.42, -side); g.lineWidth = side * 0.035; g.strokeStyle = C.ink; g.lineCap = "round"; g.stroke();
      rect(-h, -side, side, side, m, side * 0.05); poly([[h, -side + 12], [h, -4], [h * 0.7, 0], [h * 0.7, -side]], s); rect(-h, -side, side, side * 0.06, l, side * 0.03);
      [-0.2, 0.2].forEach((x) => { circ(x * side, -side * 0.74, side * 0.066, "#FFF"); circ(x * side + look * side * 0.026, -side * 0.734, side * 0.036, C.ink); }); g.beginPath(); g.arc(0, -side * 0.7, side * 0.06, 0.15 * Math.PI, 0.85 * Math.PI, sq < 0); g.lineWidth = side * 0.02; g.strokeStyle = C.ink; g.stroke();
      text(big, 0, -side * 0.24, side * 0.34, C.ink); if (pre) text(pre, 0, -side * 0.505, side * 0.105, C.ink); text(small, 0, -side * 0.09, side * 0.105, C.ink);
    }, { sx, sy, r });
  }
  function S4(t) {
    const w = at("vo04", 2), k = pr(t, w - 0.03, 0.45, E.back), push = pr(t, w + 0.08, 0.35, E.back), s0 = BAG[1] / BAG[0], j = hit(t, at("vo04", 3), 0.5), G = 1062;
    g.fillStyle = "#7A1652"; g.fillRect(-20, -20, W + 40, H + 40); halo(540, 800, [980, 780, 590, 410], ["#8E1F5E", "#A62B69", "#C23C74", "#DD5580"]); stars(24, 20, 700, t, 31);
    for (let i = 0; i < 7; i++) { const x = i * 170 - 30; rect(x, 600 - (i % 2) * 40, 150, 480, i % 2 ? "#9C2464" : "#93205F", 12); rect(x - 8, 700, 166, 34, i % 2 ? "#C23C74" : "#B93570", 10); rect(x + 18, 760, 114, 150, "#B93570", 10); }
    rect(-20, G, W + 40, 900, "#4E0F42"); g.beginPath(); g.ellipse(540, G + 6, 760, 30, 0, 0, TAU); fill("#6B1A52"); for (let i = 0; i < 6; i++) rect(-20, 1280 + i * 120, W + 40, 8, "#5B1449");
    bag(716 + 6 * push, G, BAG[1], M118C, "0.8M", "SQ FT", "ABOUT", [["ball", -0.24], ["plant", 0.02], ["phone", 0.26, 0.9]], t, { r: 0.07 * push + 0.05 * Math.sin(t * 20) * hit(t, w + 0.1, 0.6), look: -1, sq: -1 });
    const s = lerp(s0, 1, k); bag(326, G, BAG[0], TRXC, "1.3M", "SQ FT", "", [["shoe", -0.3], ["bread", -0.06], ["gift", 0.18], ["phone", 0.38, 0.8]], t, { sx: s * (1 + 0.03 * j), sy: s * (1 - 0.04 * j + 0.03 * Math.sin(t * 14) * hit(t, w + 0.3, 0.8)), look: 1 });
    confetti(t, w + 0.1, 326, 640, 26, { seed: 3 }); confetti(t, at("vo04", 3), 326, 620, 18, { seed: 50 });
    bird("king", 548, G + 26, { t, s: 0.5, f: -1, look: [0.9, -0.6], air: 44 * Math.abs(Math.sin(clamp((t - w) / 1.2) * TAU * 1.5)), w: t > w && t < w + 1.2 ? 0.7 + Math.sin(t * 26) : 1.9 });
    head(t, "BIGGER MALL?", at("vo04", 0));
  }

  // ---------- S5: the deck, above the clouds. 1 m = VP px ----------
  const VP = 5.2, VY = (m) => 768 + (504 - m) * VP;
  function S5(t) {
    const w = at("vo05", 2), n5 = at("vo05", 5), up = at("vo05", 7), flash = hit(t, up, 0.35) + hit(t, w + 0.5, 0.3), bob = Math.sin(t * 1.4) * 4;
    g.fillStyle = "#10226E"; g.fillRect(-20, -20, W + 40, H + 40); halo(250, 760, [1150, 900, 680, 470, 290], ["#152C82", "#1B3A98", "#2350B4", "#3270CE", "#4C93E2"]); stars(46, 20, 700, t, 61);
    glow(250, 760, 330, "#FFE9B8", 0.5); circ(250, 760, 104, "#FFE9B8"); circ(222, 736, 20, "#F6D08E"); circ(286, 792, 28, "#F6D08E"); circ(280, 720, 12, "#F6D08E");
    // 118 up close, glass deck at the top
    at2(700, VY(0), () => { g.translate(0, 0); m118(t); }, { s: VP });
    const dy = VY(504); rect(496, dy - 92, 408, 104, "#7A3B12", 14); rect(504, dy - 86, 392, 92, "#FFE08A", 10); rect(504, dy - 86, 392, 30, "#FFF1C4", 10); for (let i = 1; i < 5; i++) rect(504 + i * 78, dy - 86, 5, 92, "rgba(122,59,18,.55)");
    clip(() => box(504, dy - 160, 392, 164), () => { bird("goose", 580, dy + 4, { t, s: 0.42, f: -1, look: [0.9, 0.9], w: 1.2, open: 0.5 * hit(t, up, 1) }); bird("hornbill", 664, dy + 4, { t, s: 0.44, f: -1, look: [0.9, 0.8], w: t > w ? 0.9 + Math.sin(t * 18) * 0.5 : 1.9, air: 10 * Math.abs(Math.sin(t * 6)) * (t > w ? 1 : 0) }); bird("goose", 760, dy + 4, { t: t + 1.2, s: 0.36, look: [0.8, 0.5] }); bird("king", 838, dy + 4, { t, s: 0.4, look: [0.8, -0.4] }); });
    rect(488, dy + 2, 424, 18, "#A8582A", 8); rect(496, dy - 34, 408, 5, "#FFFDF0"); if (flash > 0.02) { glow(566, dy - 60, 170, "#FFFFFF", clamp(flash)); at2(566, dy - 60, () => { for (let i = 0; i < 4; i++) at2(0, 0, () => poly([[-5, 0], [5, 0], [0, -60]], "#FFF"), { r: (i / 4) * TAU }); }, { s: clamp(flash) }); }
    // the top of TRX's tallest tower, on the same scale
    at2(262, VY(0), () => trx(t), { s: VP }); const yT = VY(454);
    bird("king", 330, yT - 4, { t, s: 0.56, look: [0.7, -1], shock: 0.8 * pr(t, w + 0.3, 0.2), open: 0.7 * hit(t, w + 0.4, 1.2) });
    // ruler
    const r = pr(t, Z.d[0] + 0.3, 0.5); if (r > 0) { g.globalAlpha = r; line([[136, yT], [136, VY(504)]], C.cream, 5); [454, 464, 474, 484, 494, 504].forEach((m) => line([[136, VY(m)], [m === 454 || m === 504 ? 172 : 156, VY(m)]], C.cream, 5)); g.globalAlpha = 1; }
    g.save(); g.setLineDash([12, 12]); line([[176, VY(504)], [lerp(176, 486, pr(t, w + 0.1, 0.5)), VY(504)]], C.cream, 5); g.restore();
    tag("500 m+", 268, VY(504) - 44, 54, C.ink, C.yel, { s: pr(t, n5 - 0.1, 0.35, E.back) }); tag("TRX tower: 454 m", 318, 900, 38, C.ink, C.mint, { s: pr(t, w + 0.55, 0.35, E.back) });
    [[60, 1190, 1.5, 8], [420, 1220, 1.7, -7], [800, 1180, 1.6, 9], [1040, 1230, 1.5, -8], [200, 1330, 1.9, 6], [680, 1360, 2, -6]].forEach(([x, y, s, v]) => cloud(x + v * t, y + bob, s, "#A9CDF7")); rect(-20, 1240, W + 40, 700, "#A9CDF7"); [[40, 1430, 1.7, 7], [480, 1470, 1.9, -8], [920, 1440, 1.8, 6]].forEach(([x, y, s, v]) => cloud(x + v * t, y + bob, s, "#C4DEFB")); rect(-20, 1500, W + 40, 500, "#C4DEFB"); [[180, 1660, 1.8, 6], [660, 1700, 2, -7], [1020, 1650, 1.6, 7]].forEach(([x, y, s, v]) => cloud(x + v * t, y + bob, s, "#DCEBFD")); rect(-20, 1730, W + 40, 300, "#DCEBFD");
    const h = pr(t, at("vo05", 0), 0.35, E.back); at2(320, 470, () => { text("HIGHER", 0, -10, 92, C.cream, { sh: "#0A1650" }); text("VIEW?", 0, 78, 92, C.cream, { sh: "#0A1650" }); }, { s: h });
  }

  // ---------- S6: two all ----------
  const HX = 540, HY = 1050, HS = 1.35, DOOR = { x: HX + 9 * HS, y: HY - (42 * HS * 16) / 9, w: 42 * HS };
  function S6(t) {
    const two = at("vo06", 0), all = at("vo06", 1), hm = at("vo06", 6), so = at("vo06", 2), d = pr(t, so - 0.1, 0.5, E.spring);
    g.fillStyle = "#3A1272"; g.fillRect(-20, -20, W + 40, H + 40); at2(540, 760, () => { for (let i = 0; i < 16; i += 2) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 1700, (i / 16) * TAU, ((i + 1) / 16) * TAU); g.closePath(); fill("#481A86"); } }, { r: t * 0.12 }); halo(540, 760, [560, 430], ["#5A259E", "#6F33B8"]);
    rect(-20, HY, W + 40, 1000, "#260B52"); [[1000, 520, "#2E0F62"], [780, 380, "#371472"], [560, 250, "#421A84"]].forEach(([a, b, c]) => { g.beginPath(); g.ellipse(540, HY, a, b, 0, 0, Math.PI); fill(c); }); for (let i = 0; i < 30; i++) at2(rnd(i + 9) * W, 1240 + rnd(i * 3 + 2) * 620, () => rect(-10, -5, 20, 10, [C.yel, C.coral, C.mint, "#7FD8FF"][i % 4], 3), { r: rnd(i) * 6, a: 0.55 });
    const card = (x, n, l, c, dk, k) => at2(x, 560, () => { rect(-118, -118, 236, 262, "rgba(20,6,50,.45)", 34); rect(-126, -130, 252, 262, C.ink, 34); rect(-116, -120, 232, 242, c, 28); rect(-116, 0, 232, 6, dk); text(l, 0, -62, 50, C.ink); text(n, 0, 92, 170, C.ink); }, { s: k, r: Math.sin(t * 3 + x) * 0.012 });
    card(390, "2", "TRX", C.mint, C.mintS, pr(t, Z.e[0] + 0.08, 0.35, E.back) * (1 + 0.08 * hit(t, all, 0.4))); card(690, "2", "118", C.yel, C.yelS, pr(t, Z.e[0] + 0.16, 0.35, E.back) * (1 + 0.08 * hit(t, all, 0.4))); rect(526, 545, 28, 28, C.cream, 9); rect(526, 605, 28, 28, C.cream, 9);
    bird("king", 236, HY, { t, s: 1.08, look: [0.9, t > so ? -0.1 : -0.7], shock: 0.6 * hit(t, so + 0.2, 0.7) }); bird("hornbill", 846, HY, { t, s: 1.0, f: -1, look: [0.9, t > so ? -0.1 : -0.7], shock: 0.6 * hit(t, so + 0.2, 0.7) });
    const y = lerp(-500, 0, pr(t, so - 0.1, 0.3, E.in)); if (t > so - 0.1) { ell(HX, HY + 2, 170 * d, 14, "rgba(10,2,40,.5)"); glow(HX, HY - 120, 300, "#FFE9B8", 0.4); at2(HX, HY + y, () => house(0, 0, HS, { open: t >= Z.f[0] }), { sx: 1 + 0.1 * hit(t, so + 0.2, 0.4), sy: 1 - 0.12 * hit(t, so + 0.2, 0.4) }); }
    const h = pr(t, hm - 0.05, 0.35, E.back); if (h <= 0) at2(540, 362, () => text("TWO ALL!", 0, 24, 96, C.cream, { sh: C.ink }), { s: pr(t, two, 0.3, E.back) }); else at2(540, 362, () => text("WHO HAS HOMES?", 0, 24, 82, C.yel, { sh: "#7A2E10" }), { s: h });
  }

  // ---------- S7: TRX homes ----------
  function apt(x, by, w, fl, [m, s, l], lit, t, seed) { // a condo block with balconies
    const h = fl * 46 + 40; rect(x - w / 2, by - h, w, h, m, 16); rect(x + w / 2 - w * 0.24, by - h, w * 0.24, h, s, 14); rect(x - w / 2 - 8, by - h - 12, w + 16, 22, l, 10); rect(x - 30, by - h - 40, 60, 30, s, 6);
    for (let f = 0; f < fl; f++) for (let c = 0; c < 3; c++) { const i = f * 3 + c, on = pr(lit, i * 0.032, 0.05), wx = x - w / 2 + 16 + c * ((w - 24) / 3), wy = by - h + 24 + f * 46, ww = (w - 48) / 3; rect(wx, wy, ww, 30, "#1D4F66", 5); if (on > 0) { g.globalAlpha = on; rect(wx, wy, ww, 30, i % 4 === 1 ? "#FFD98A" : "#FFF1B8", 5); if (rnd(i + seed) > 0.6) { circ(wx + ww * 0.55, wy + 17, 8, [C.coral, C.navy, "#35B7E8"][i % 3]); rect(wx + ww * 0.55 - 8, wy + 18, 16, 12, [C.coral, C.navy, "#35B7E8"][i % 3], 4); } g.globalAlpha = 1; } rect(wx - 3, wy + 26, ww + 6, 9, l, 4); }
    rect(x - 22, by - 34, 44, 34, "#5A1E52", 6); rect(x - 17, by - 29, 34, 29, "#FFE08A", 4);
  }
  const badge = (x, y, k) => at2(x, y, () => { circ(0, 6, 50, "rgba(6,30,50,.4)"); circ(0, 0, 50, "#FFF"); circ(0, 0, 42, C.mintS); line([[-19, 1], [-5, 16], [21, -14]], "#FFF", 12); }, { s: k });
  function S7(t) {
    const g0 = 1062, two = at("vo07", 1), fin2 = at("vo07", 3), one = at("vo07", 4), sell = at("vo07", 6);
    g.fillStyle = "#0E3B63"; g.fillRect(-20, -20, W + 40, H + 40); halo(540, 900, [1000, 790, 600, 420], ["#124A74", "#175C85", "#1F7597", "#2F93A8"]); stars(26, 20, 640, t, 71); cloud(180 + t * 5, 560, 0.7, "#2F93A8"); cloud(1010 - t * 5, 640, 0.8, "#2F93A8");
    [[-30, 240], [70, 320], [330, 380], [560, 300], [620, 420], [880, 340], [980, 260]].forEach(([x, h], i) => rect(x, g0 - h, 96, h, i % 2 ? "#1B6A8E" : "#18608A", 8)); at2(966, g0, () => { g.globalAlpha *= 0.5; trx(t); }, { s: 0.95 });
    rect(-20, g0, W + 40, 900, "#5B2145"); rect(-20, g0, W + 40, 30, C.mintS); rect(-20, g0, W + 40, 13, C.mint); for (let i = 0; i < 26; i++) ell(rnd(i + 40) * 1080, 1270 + rnd(i * 3 + 9) * 560, 8 + rnd(i) * 15, 6 + rnd(i * 2) * 8, "rgba(255,190,190,.13)", rnd(i) * 3);
    const lit = clamp((t - two) / 0.9), hop = (x) => hit(t, x, 0.35);
    apt(222, g0, 196, 10, ["#4CE0B3", "#22B08C", "#C9FFEC"], lit, t, 2); apt(452, g0, 196, 9, ["#7FD8FF", "#3FA9DC", "#D9F4FF"], lit, t + 1, 9);
    // the third is still going up
    const b = pr(t, one - 0.2, 1.1, E.io), fl = 10, bh = fl * 46, x = 716, w = 208; g.save(); g.setLineDash([16, 12]); box(x - w / 2, g0 - bh, w, bh, 14); g.lineWidth = 6; g.strokeStyle = "#FFF6E3"; g.stroke(); g.restore();
    const done = Math.floor(lerp(2, 7, b)); for (let f = 0; f < done; f++) { const y = g0 - (f + 1) * 46; rect(x - w / 2, y + 36, w, 10, "#FFC9A0"); [0, 1, 2, 3].forEach((c) => rect(x - w / 2 + 4 + c * ((w - 18) / 3), y, 10, 40, "#E58A5F")); }
    const cr = Math.sin(t * 1.2) * 0.5 + 0.5, top = g0 - bh - 66; rect(x + 118, top, 14, bh + 66, C.yelS); for (let i = 0; i < 9; i++) line([[x + 118, top + 30 + i * 60], [x + 132, top + 60 + i * 60]], "#A35B12", 4); rect(x - 130, top, 290, 14, C.yel, 5); poly([[x + 125, top - 44], [x + 40, top + 2], [x + 160, top + 2]], C.yelS); const hk = lerp(x - 100, x + 30, cr); line([[hk, top + 12], [hk, top + 96]], C.cream, 4); rect(hk - 34, top + 96, 68, 18, "#E58A5F", 4);
    badge(222, g0 - 520, pr(t, fin2 - 0.05, 0.35, E.back)); badge(452, g0 - 474, pr(t, fin2 + 0.1, 0.35, E.back)); confetti(t, fin2, 336, 640, 24, { seed: 8 });
    tag("2 finished", 336, 992, 52, C.ink, C.mint, { s: pr(t, fin2 + 0.02, 0.35, E.back), r: -0.03 }); tag("1 selling", 736, 992, 52, C.coral, "#FFF", { s: pr(t, sell - 0.05, 0.35, E.back), r: 0.03 });
    bird("king", 574, g0 + 4, { t, s: 0.46, f: -1, look: [0.7, -0.5], air: 46 * Math.abs(Math.sin(clamp((t - fin2) / 1.1) * TAU)), w: t > fin2 && t < fin2 + 1.1 ? 0.7 + Math.sin(t * 26) : 1.9 }); tree(90, g0 + 4, 1);
    const k = pr(t, at("vo07", 0), 0.35, E.back); at2(540, 440, () => text("TRX HAS HOMES", 0, 24, 90, C.mint, { sh: "#07304A" }), { s: k });
  }

  // ---------- S8: Merdeka 118, an empty plot and a date ----------
  function page(yr, sub, c) { rect(0, 0, 400, 330, C.cream, 22); clip(() => box(0, 0, 400, 330, 22), () => poly([[400, 0], [400, 330], [296, 330]], "#FBE7CB")); text(sub, 200, 78, 46, "#7A5A86"); line([[40, 104], [360, 104]], "#E3CDB4", 6); text(yr, 200, 248, 150, c); }
  function S8(t) {
    const g0 = 1062, none = at("vo08", 2), yet = at("vo08", 5), la = at("vo08", 6), yr = at("vo08", 8) + 0.1, q = 1.9;
    g.fillStyle = "#5A1A4E"; g.fillRect(-20, -20, W + 40, H + 40); halo(420, 980, [1060, 850, 650, 460, 290], ["#6E2154", "#8A2C5A", "#AC3D5E", "#D0585F", "#F07F62"]); stars(26, 20, 560, t, 81);
    [[-20, 150], [90, 210], [210, 130], [360, 190], [480, 120], [600, 170]].forEach(([x, h], i) => rect(x, g0 - h, 104, h, i % 2 ? "#9C3459" : "#8E2D57", 8)); cloud(150 + t * 4, 610, 0.6, "#C24D66"); cloud(560 - t * 4 + 100, 560, 0.55, "#C24D66");
    at2(838, g0, () => m118(t), { s: q });
    rect(-20, g0, W + 40, 900, "#4A1440"); rect(-20, g0, W + 40, 30, "#B0702F"); rect(-20, g0, W + 40, 13, "#D98A3D"); for (let i = 0; i < 26; i++) ell(rnd(i + 40) * 1080, 1270 + rnd(i * 3 + 9) * 560, 8 + rnd(i) * 15, 6 + rnd(i * 2) * 8, "rgba(255,200,170,.13)", rnd(i) * 3);
    // two planned towers, still only lines
    const dr = pr(t, at("vo08", 0) + 0.1, 0.8, E.io); [[236, 242], [460, 220]].forEach(([x, m], i) => { const h = m * q; g.save(); g.setLineDash([18, 14]); g.lineDashOffset = -t * 16; line([[x - 78, g0], [x - 78, lerp(g0, g0 - h, dr)]], C.cream, 6); line([[x + 78, g0], [x + 78, lerp(g0, g0 - h, dr)]], C.cream, 6); if (dr > 0.95) line([[x - 78, g0 - h], [x + 78, g0 - h]], C.cream, 6); g.restore(); if (dr > 0.95) for (let f = 1; f < 7; f++) rect(x - 58, g0 - h + f * (h / 7), 116, 4, "rgba(255,246,227,.28)", 2); });
    for (let i = 0; i < 9; i++) { rect(120 + i * 64, g0 - 62, 34, 62, i % 2 ? C.yel : "#FFF6E3", 6); } rect(108, g0 - 48, 570, 12, "#A35B12", 5);
    bird("hornbill", 640, g0, { t, s: 0.86, f: -1, look: [0.8, t > la ? -0.7 : -0.2], lid: t < la ? 0.35 : 0, shock: 0.6 * hit(t, yr, 0.8), open: 0.5 * hit(t, yr, 0.8) }); at2(622, g0 - 146, () => { g.beginPath(); g.arc(0, 0, 32, Math.PI, 0); g.closePath(); fill(C.yel); rect(-44, -5, 88, 11, C.yelS, 5); }, { r: 0.12 });
    // calendar
    const c = pr(t, la - 0.15, 0.45, E.back); if (c > 0) at2(150, lerp(-560, 612, clamp(c, 0, 1.06)), () => {
      rect(10, 20, 420, 420, "rgba(50,6,40,.4)", 28); rect(-10, -10, 420, 420, "#5A1E52", 28); rect(-10, -10, 420, 76, C.coral, 24); text("LAUNCH TARGET", 200, 46, 44, "#FFF"); g.translate(0, 70); page("2027", "FIRST HALF OF", C.coralS);
      const u = pr(t, yr - 0.1, 0.55, E.in); if (u < 1) at2(-160 * u, 1300 * u - 80 * Math.sin(u * Math.PI), () => page("?", "WHEN", "#8E6BB5"), { r: 0.5 * u }); g.translate(0, -70); [90, 310].forEach((x) => { rect(x - 11, -40, 22, 46, C.yel, 11); });
    });
    const two2 = (a, b, c, k) => at2(385, 470, () => { text(a, 0, -30, 84, c, { sh: "#3A0F33" }); text(b, 0, 52, 84, c, { sh: "#3A0F33" }); }, { s: k }), h = pr(t, none - 0.05, 0.35, E.back);
    if (h > 0) two2("NONE ON", "SALE YET", C.yel, h * (1 + 0.05 * hit(t, yet, 0.4))); else two2("MERDEKA", "118?", C.cream, pr(t, at("vo08", 0), 0.35, E.back));
  }

  // ---------- S9: follow ----------
  function S9(t) {
    const f = at("vo09", 0), n = at("vo09", 1), m = at("vo09", 2), end = fin("vo09"), tap = end + 0.15;
    city(t, { z: 0.9, fy: GY - 374 / 0.9, cast: () => {
      glow(470, 1000, 170, "#FFE9B8", 0.45); house(470, GY - 2, 0.66, { r: 0 }); const wv = (d) => 0.5 + Math.sin(t * 12 + d) * 0.7;
      bird("king", 604, GY - 4, { t, s: 0.62, look: [0.5, -0.9], w: wv(0), air: 22 * Math.abs(Math.sin(t * 5)) }); bird("hornbill", 868, GY + 12, { t, s: 0.6, f: -1, look: [0.6, -0.9], w: wv(2), air: 18 * Math.abs(Math.sin(t * 5 + 1)) }); bird("goose", 196, GY + 8, { t, s: 0.56, look: [0.7, -0.9], w: wv(1), air: 18 * Math.abs(Math.sin(t * 5 + 2)) });
    } });
    const k = pr(t, f - 0.05, 0.4, E.back), pr1 = hit(t, tap, 0.35);
    confetti(t, tap, 540, 420, 40, { vx: 900, vy: 900, seed: 21, life: 1.2 });
    at2(540, 366, () => { rect(-352, -62, 704, 142, "#8E2340", 44); at2(0, 12 * pr1, () => { rect(-352, -74, 704, 138, C.coral, 44); rect(-328, -65, 656, 18, "rgba(255,255,255,.22)", 9); text("Follow senanghomes", 0, 20, 66, "#FFF", { sh: C.coralS }); }); }, { s: k * (1 + 0.04 * hit(t, n, 0.4)) });
    const q = pr(t, m - 0.05, 0.35, E.back); if (q > 0) at2(540, 492, () => text("for more information like this", 0, 14, 48, C.cream, { sh: C.ink }), { s: q });
  }

  // ---------- fixed on screen: round question, score, small print ----------
  function head(t, s, a) { const k = pr(t, a - 0.05, 0.35, E.back); if (k > 0) at2(540, 440, () => text(s, 0, 24, 92, C.cream, { sh: C.ink }), { s: k }); }
  const WIN = [["m", at("vo02", 3)], ["t", at("vo03", 2) + 0.15], ["t", at("vo04", 2) + 0.15], ["m", at("vo05", 2) + 0.3], ["t", at("vo07", 3)]];
  function score(t) {
    const a = at("vo02", 0) + 0.3, k = pr(t, a, 0.35, E.back) * (1 - pr(t, Z.h[0] - 0.05, 0.25)); if (k <= 0) return;
    const in6 = pr(t, Z.e[0] + 0.05, 0.2) * (1 - pr(t, Z.f[0] + 0.38, 0.2)); if (in6 >= 1) return;
    const n = (w) => WIN.filter(([q, x]) => q === w && t > x).length, h = (w) => WIN.reduce((s, [q, x]) => s + (q === w ? hit(t, x, 0.45) : 0), 0);
    at2(400, 320, () => { // left of the logo's column, inside the apps' clear area
      const side = (x, l, w, c) => at2(x, 0, () => { rect(-130, -34, 260, 78, "rgba(20,6,50,.45)", 26); rect(-130, -40, 260, 78, c, 26); text(l, -46, 17, 48, C.ink); rect(30, -32, 84, 62, C.ink, 18); at2(72, 0, () => text(String(n(w)), 0, 19, 54, c), { s: 1 + 0.6 * h(w) }); }, { s: 1 + 0.12 * h(w) });
      side(-138, "TRX", "t", C.mint); side(138, "118", "m", C.yel);
    }, { s: k * (1 - in6) });
  }
  const NOTE = (t) => (t < at("vo02", 3) ? "" : t < Z.b[0] + 0.3 ? "Tower heights to scale." : t < Z.c[0] + 0.2 ? "Land to scale, layouts are sketches." : t < Z.d[0] + 0.2 ? "Bag fronts to scale." : t < Z.e[0] + 0.2 ? "Heights to scale." : t < Z.f[0] ? "" : t < Z.h[0] ? " " : "");
  function note(t) { const s = NOTE(t); if (s) text(("Public figures, Dec 2026. " + s).trim(), 540, 1234, 28, ...(t > Z.d[0] + 0.25 && t < Z.e[0] + 0.2 ? [C.ink] : [C.cream, { sh: "rgba(10,2,40,.7)", d: 2 }])); }

  // ---------- the cut list ----------
  const Z = { b: [at("vo03", 0) - 0.4, 0.6], c: [at("vo04", 0) - 0.28, 0.42], d: [at("vo05", 0) - 0.4, 0.5], e: [at("vo06", 0) - 0.32, 0.42], f: [at("vo07", 0) - 0.42, 0.55], g: [at("vo08", 0) - 0.3, 0.42], h: [at("vo09", 0) - 0.4, 0.5] };
  const inside = (t, [a, d]) => t >= a && t < a + d;
  const slide = (A, B, k, dx, dy) => { g.save(); g.translate(-dx * W * k, -dy * H * k); A(); g.restore(); g.save(); g.translate(dx * W * (1 - k), dy * H * (1 - k)); box(0, 0, W, H); g.clip(); B(); g.restore(); };
  function world(t) {
    if (t < Z.b[0]) return S1(t);
    if (inside(t, Z.b)) { // the camera swings overhead: the skyline folds flat, the land folds up
      const k = pr(t, ...Z.b, E.io), c = Math.cos(k * Math.PI / 2), s = Math.sin(k * Math.PI / 2);
      sky(t); g.save(); g.globalAlpha = pr(k, 0.15, 0.6, E.lin); g.save(); g.translate(0, 1000); g.scale(1, Math.max(s, 0.02)); g.translate(0, -1000); S3(t); g.restore(); g.restore();
      if (k < 0.8) { g.save(); g.globalAlpha = 1 - pr(k, 0.45, 0.35, E.lin); g.translate(0, 1000); g.scale(1, Math.max(c, 0.02)); g.translate(0, -1000); S1(t, false); g.restore(); } return;
    }
    if (t < Z.c[0]) return S3(t);
    if (inside(t, Z.c)) return slide(() => S3(t), () => S4(t), pr(t, ...Z.c, E.io), 1, 0);
    if (t < Z.d[0]) return S4(t);
    if (inside(t, Z.d)) return slide(() => S4(t), () => S5(t), pr(t, ...Z.d, E.io), 0, -1);
    if (t < Z.e[0]) return S5(t);
    if (inside(t, Z.e)) { S5(t); const k = pr(t, ...Z.e, E.io); clip(() => { g.beginPath(); g.arc(400, 320, 40 + 1800 * k, 0, TAU); }, () => S6(t)); return; }
    if (t < Z.f[0]) return S6(t);
    if (inside(t, Z.f)) { const k = pr(t, ...Z.f, E.io); return nest(() => S6(t), () => S7(t), DOOR, k, pr(k, 0, 0.35), 8); }
    if (t < Z.g[0]) return S7(t);
    if (inside(t, Z.g)) return slide(() => S7(t), () => S8(t), pr(t, ...Z.g, E.io), 1, 0);
    if (t < Z.h[0]) return S8(t);
    if (inside(t, Z.h)) return slide(() => S8(t), () => S9(t), pr(t, ...Z.h, E.io), 0, -1);
    return S9(t);
  }
  const scene = (t) => { world(t); score(t); note(t); };
  // motion blur only while the camera travels: 16 sub-frames over a 180-degree shutter
  const FAST = [...Object.values(Z), [at("vo02", 0) - 0.12, at("vo02", 3) + 0.5 - at("vo02", 0)]];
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
