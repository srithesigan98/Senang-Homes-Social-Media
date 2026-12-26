// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best and the reels after it.
// A clamp that is a yellow car-park creature: it bites your car -> three ways to get bitten -> no five minute rule -> scratches -> crying alarm, banned at the gate -> the law clamps the fee -> it guards your bay, loops.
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
  const mix = (a, b, k) => "#" + [1, 3, 5].map((i) => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), clamp(k))).toString(16).padStart(2, "0")).join("");
  const inside = (t, [a, d]) => t >= a && t < a + d;
  const mod = (a, n) => ((a % n) + n) % n;


  // ---------- the cut list ----------
  const F = Q.film, FL = 1010, GY = FL + 44;
  const Z = { map: [at("vo03", 0) - 0.42, 0.44], sorry: [at("vo04", 0) - 0.4, 0.4], scratch: [at("vo05", 0) - 0.42, 0.44], alarm: [at("vo06", 0) - 0.42, 0.44], gate: [at("vo06", 6) - 0.3, 0.38], limit: [at("vo07", 0) - 0.42, 0.44], guard: [at("vo08", 0) - 0.42, 0.44], home: [at("vo09", 0) - 0.42, 0.44] };
  // ---------- things ----------
  const TEAL = ["#0F7480", "#27A8A8", "#0B4654"], PLUM = ["#4A2A8C", "#7347C2", "#2E1B66"], NIGHT = ["#1F1D63", "#3A38A8", "#151346"], SKY = ["#2563D6", "#4C8FF2", "#1B3F9A"], ROSE = ["#A5307A", "#D2559A", "#5C1B55"], LEAF = ["#1E7A5E", "#3FB58A", "#124A3D"];
  const RED = [C.coral, C.coralS, C.coralL], BLUE = ["#4C8FF2", "#2563D6", "#9CC4FF"], MINT = [C.mint, C.mintS, "#A6F5DC"], GOLD = [C.yel, C.yelS, C.yelL], PUR = ["#9B6BFF", "#6B3FD4", "#C9B0FF"], IVO = ["#FFF3E0", "#D9C6EA", "#FFFFFF"], CARS = [BLUE, MINT, PUR, IVO, GOLD];
  const YC = [C.yel, C.yelS], LAW = [C.navyL, C.navyS], WX = 130, WY = 44; // where a car's wheels are
  const blinkAt = (t, sd) => { const c = mod(t + sd, 2.9); return c < 0.14 ? Math.sin((c / 0.14) * Math.PI) : 0; };
  const heart = (x, y, s, c) => at2(x, y, () => { g.beginPath(); g.moveTo(0, 26); g.bezierCurveTo(-44, -4, -26, -36, 0, -14); g.bezierCurveTo(26, -36, 44, -4, 0, 26); fill(c); }, { s });
  const house = (x, y, s, c) => at2(x, y, () => { poly([[-40, -4], [0, -40], [40, -4]], c); rect(-28, -8, 56, 40, c, 4); }, { s });
  const burst = (x, y, r, t, t0, c = "#FFFBE6", n = 10) => { const k = (t - t0) / 0.32; if (k < 0 || k > 1) return; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 0.2, p = r * (0.75 + 0.6 * E.out(k)), q = r * (0.75 + 1.05 * E.out(k)); line([[x + Math.cos(a) * p, y + Math.sin(a) * p], [x + Math.cos(a) * q, y + Math.sin(a) * q]], c, 13 * (1 - k)); } };
  const zigzag = (x, y, w, h, c1, c2, n) => { rect(x, y, w, h, c1); clip(() => { g.beginPath(); g.rect(x, y, w, h); }, () => { const d = Math.max(w, h) / n; for (let i = -n * 2; i < n * 3; i += 2) { const p = i * d; w > h ? poly([[x + p, y + h], [x + p + d, y + h], [x + p + d + h, y], [x + p + h, y]], c2) : poly([[x, y + p + w], [x, y + p + d + w], [x + w, y + p + d], [x + w, y + p]], c2); } }); };
  const book = (x, y, s, label, { sy = 1, r = 0 } = {}) => at2(x, y, () => { rect(-190, -104, 396, 112, "rgba(16,8,48,.3)", 16); rect(-198, -112, 396, 112, C.navyS, 16); rect(-184, -36, 384, 26, "#FFFDF6", 6); rect(-198, -112, 396, 76, C.navyL, 16); text(label, 0, -54, 56, "#FFF6E3"); }, { sx: s, sy: s * sy, r });

  // ---------- the car: headlight eyes on the bonnet, a mouth in the bumper ----------
  function car(x, y, s, t, { c = RED, o = {}, f = 1, roll = 0, mouth = 1, open = 0, sx = 1, sy = 1, r = 0, sd = 0, sh = 1, drv = null, scratch = 0, plaster = 0, shut = 0 } = {}) {
    const [a, b, l] = c, e = { look: [0, 0], shock: 0, lid: 0.05, ...o }; e.blink = e.shock > 0.3 ? 0 : blinkAt(t, sd);
    at2(x, y, () => {
      if (sh) ell(0, 2, 226, 13, "rgba(16,8,48,.34)");
      g.save(); g.scale(sx, sy); g.translate(0, -1.6 * Math.sin(t * 3 + sd));
      const body = () => { g.beginPath(); g.moveTo(-206, -32); g.bezierCurveTo(-226, -60, -224, -116, -194, -126); g.lineTo(-172, -130); g.bezierCurveTo(-152, -206, -112, -220, -62, -220); g.lineTo(10, -220); g.bezierCurveTo(52, -220, 78, -184, 104, -136); g.lineTo(176, -128); g.bezierCurveTo(216, -122, 224, -84, 219, -40); g.quadraticCurveTo(216, -30, 204, -30); g.closePath(); };
      body(); fill(a); clip(body, () => { rect(-240, -64, 480, 50, b); rect(-240, -226, 480, 14, l); ell(150, -122, 80, 12, l); });
      const glass = () => { g.beginPath(); g.moveTo(-148, -134); g.bezierCurveTo(-134, -186, -108, -202, -64, -202); g.lineTo(6, -202); g.bezierCurveTo(38, -202, 60, -172, 82, -134); g.closePath(); }; glass(); fill("#A8E4FA");
      clip(glass, () => { poly([[-120, -130], [-70, -210], [-44, -210], [-94, -130]], "rgba(255,255,255,.4)"); rect(-130, -168, 40, 44, "#3B2A7A", 14); if (drv) bird(drv.k, 14, -62, { t, s: 0.72, legs: false, look: [0.6, 0], ...drv }); }); rect(-52, -206, 15, 76, a);
      line([[-44, -128], [-44, -66], [70, -66], [92, -128]], b, 5); rect(-22, -112, 34, 9, b, 5); rect(-222, -112, 26, 30, C.yel, 8);
      if (scratch > 0) { const p = [[60, -92], [22, -104], [-14, -84], [-52, -106], [-92, -86], [-128, -102], [-168, -88]], n = scratch * (p.length - 1), q = p.slice(0, Math.floor(n) + 1), i = Math.floor(n); if (i < p.length - 1) q.push([lerp(p[i][0], p[i + 1][0], n - i), lerp(p[i][1], p[i + 1][1], n - i)]); if (q.length > 1) { line(q, "#FFFDF6", 11); line(q.map(([u, v]) => [u, v + 13]), "#FFFDF6", 6); } }
      if (plaster > 0) at2(-52, -96, () => { [0.75, -0.75].forEach((q) => at2(0, 0, () => { rect(-44, -14, 88, 28, "#FFD9A8", 14); rect(-15, -14, 30, 28, "#F2B777"); }, { r: q })); }, { s: plaster });
      [-1, 1].forEach((q) => { g.beginPath(); g.arc(q * WX, -WY, 57, Math.PI, TAU); g.closePath(); fill("#23135C"); rect(q * WX - 57, -WY, 114, 16, "#23135C"); });
      rect(158, -54, 72, 18, "#E4DCF7", 9); rect(-228, -54, 60, 18, "#E4DCF7", 9);
      // face
      const gy = open * 5; circ(134, -148, 29, b); eye(134, -148, 23, e, b); circ(180, -144, 34, b); eye(180, -144, 27, e, b);
      if (shut) [[134, -148, 23], [180, -144, 27]].forEach(([p, q, z]) => { circ(p, q, z, a); line([[p - z * 0.5, q - 6], [p + z * 0.4, q + 3], [p - z * 0.5, q + 12]], C.ink, 6); });
      if (open > 0.05) { ell(190, -88 + gy, 12 + 12 * open, 5 + 19 * open, "#6E1B38"); clip(() => { g.beginPath(); g.ellipse(190, -88 + gy, 12 + 12 * open, 5 + 19 * open, 0, 0, TAU); }, () => ell(190, -72 + gy * 2, 16, 13, "#FF8A7D")); }
      else { g.beginPath(); mouth > 0 ? g.arc(190, -98, 17, 0.25, Math.PI - 0.25) : g.arc(190, -72, 17, Math.PI + 0.3, TAU - 0.3); g.lineWidth = 6; g.strokeStyle = C.ink; g.lineCap = "round"; g.stroke(); }
      g.restore();
      [-1, 1].forEach((q) => { circ(q * WX, -WY, 46, "#1A1140"); circ(q * WX, -WY, 28, "#CFC9EE"); for (let i = 0; i < 5; i++) { const w = roll + (i / 5) * TAU; line([[q * WX, -WY], [q * WX + Math.cos(w) * 22, -WY + Math.sin(w) * 22]], "#8D86BF", 7); } circ(q * WX, -WY, 9, "#FFFDF6"); });
    }, { sx: s * f, sy: s, r });
  }
  // the same car from above, nose up
  const topcar = (x, y, s, r, { c = RED, o = {}, t = 0, sd = 0 } = {}) => at2(x, y, () => { const [a, b, l] = c; rect(-54, -96, 116, 206, "rgba(16,8,48,.34)", 36); [-1, 1].forEach((q) => [-62, 50].forEach((w) => rect(q * 52 - 9, w - 18, 18, 40, "#1A1140", 6))); rect(-54, -102, 108, 204, b, 36); rect(-49, -100, 98, 196, a, 32); poly([[-38, -46], [38, -46], [32, -14], [-32, -14]], "#A8E4FA"); rect(-36, -12, 72, 66, l, 14); poly([[-32, 58], [32, 58], [37, 80], [-37, 80]], "#A8E4FA"); const e = { look: [0, 0], shock: 0, lid: 0.05, blink: blinkAt(t, sd), ...o }; [-1, 1].forEach((q) => { circ(q * 27, -80, 22, b); eye(q * 27, -80, 18, e, b); }); }, { s, r });

  // ---------- the clamp: a creature with one eye, two jaws and a padlock for a nose ----------
  function crab(x, y, s, t, { open = 0, o = {}, legs = 0, walk = 0, c = YC, happy = 0, sleep = 0, mad = 0, wag = 0, collar = 0, wig = 0, r = 0, sh = 0, sd = 0.7 } = {}) {
    const [a, b] = c, e = { look: [0, 0], shock: 0, lid: 0.12, ...o }; e.blink = blinkAt(t, sd);
    at2(x, y, () => {
      if (sh) ell(0, 70, 78, 9, "rgba(16,8,48,.34)");
      if (wag) { const p = [0, 1, 2, 3].map((i) => [-46 - i * 21, 26 - i * 13 + Math.sin(t * 17 - i * 0.7) * i * 7]); p.forEach(([u, v], i) => { g.beginPath(); g.ellipse(u, v, 13, 8, -0.5 + (i % 2), 0, TAU); g.lineWidth = 6; g.strokeStyle = "#CFC9EE"; g.stroke(); }); }
      if (legs) [-40, -16, 16, 40].forEach((q, i) => { const k = walk ? Math.sin(t * 24 + i * 1.9) * 9 : 0; line([[q * 0.7, 26], [q * 1.25, 46], [q * 1.3 + k, 68 - Math.max(0, k)]], b, 10); });
      [-1, 1].forEach((q) => { g.save(); g.translate(0, -58); g.rotate(-q * open * 0.72); g.translate(0, 58);
        const arc = (w, cc, dash) => { g.beginPath(); q > 0 ? g.arc(0, 0, 61, -1.5, 0.92) : g.arc(0, 0, 61, Math.PI + 1.5, Math.PI - 0.92, true); g.lineWidth = w; g.strokeStyle = cc; g.lineCap = dash ? "butt" : "round"; if (dash) g.setLineDash([15, 19]); g.stroke(); g.setLineDash([]); };
        arc(31, b); arc(23, a); arc(23, "rgba(27,17,71,.88)", 1); [0.55, 0.92].forEach((w) => { const p = q > 0 ? w : Math.PI - w, u = Math.cos(p), v = Math.sin(p); poly([[u * 58 - v * 11, v * 58 + u * 11], [u * 58 + v * 11, v * 58 - u * 11], [u * 34, v * 34]], "#FFFDF6"); }); g.restore(); });
      circ(0, -61, 16, b); circ(0, -61, 7, C.ink); circ(0, 3, 45, b); circ(0, 0, 43, a);
      if (sleep) { circ(0, -8, 25, b); g.beginPath(); g.arc(0, -14, 24, 0.45, Math.PI - 0.45); g.lineWidth = 7; g.strokeStyle = C.ink; g.lineCap = "round"; g.stroke(); }
      else { eye(0, -8, 25, happy ? { ...e, lid: 0, look: [e.look[0], -0.5] } : e, b); if (happy) { clip(() => { g.beginPath(); g.arc(0, -8, 27, 0, TAU); }, () => ell(0, 30, 40, 27, a)); [-1, 1].forEach((q) => circ(q * 28, 12, 7, C.coralL)); } }
      if (mad && !happy && !sleep) line([[-27, -36], [24, -25]], C.ink, 9);
      if (wig) { [-1, 1].forEach((q) => [0, 1, 2].forEach((i) => circ(q * 45, -34 + i * 24, 15, "#F1ECFF"))); [-30, -10, 10, 30].forEach((q) => circ(q, -46, 17, "#FFFDF6")); }
      g.beginPath(); g.arc(0, 26, 10, Math.PI, TAU); g.lineWidth = 6; g.strokeStyle = "#E4DCF7"; g.stroke(); rect(-17, 26, 34, 27, C.coralS, 7); rect(-17, 26, 34, 22, C.coral, 7); circ(0, 36, 4.5, C.ink); rect(-2, 36, 4, 9, C.ink);
      if (collar) { rect(-36, 14, 26, 11, C.mint, 5); rect(10, 14, 26, 11, C.mint, 5); heart(29, 33, 0.42, C.mint); }
    }, { s, r });
  }

  // ---------- the car park, and the levels below it ----------
  const lamp = (x, y, w) => { rect(x - 4 - w * 0.3, y - 60, 5, 60, "rgba(255,255,255,.3)"); rect(x + w * 0.3, y - 60, 5, 60, "rgba(255,255,255,.3)"); poly([[x - w / 2, y + 12], [x + w / 2, y + 12], [x + w * 1.05, FL], [x - w * 1.05, FL]], "rgba(255,246,200,.07)"); rect(x - w / 2 - 8, y - 6, w + 16, 14, "rgba(27,17,71,.5)", 7); rect(x - w / 2, y, w, 14, "#FFF8D6", 7); };
  const below = (c, t) => { g.save(); g.globalAlpha *= 0.72; for (let j = 0; j < 3; j++) { const y = 1520 + j * 214, w = mix([C.violet, "#2A5FBF", "#A5307A"][j], c, 0.5); rect(-20, y - 192, W + 40, 192, w); rect(-20, y - 14, W + 40, 14, mix(w, C.ink, 0.35)); [180, 540, 900].forEach((x, i) => { rect(x - 80, y - 186, 160, 9, mix("#FFF8D6", w, 0.25), 4); poly([[x - 80, y - 177], [x + 80, y - 177], [x + 150, y - 14], [x - 150, y - 14]], "rgba(255,246,200,.06)"); if (i) { rect(x - 194, y - 192, 28, 178, mix(w, C.ink, 0.28)); rect(x - 194, y - 74, 28, 14, mix(C.yel, w, 0.3)); } const q = j * 3 + i; if (q === 4) { ell(x, y - 12, 62, 9, C.ink); crab(x, y - 52 + 8 * Math.sin(t * 1.6), 0.58, t, { o: { look: [Math.sin(t * 0.9), -0.4] } }); } else car(x, y - 8, 0.62, t, { c: CARS[(q * 2 + j) % 5], f: q % 2 ? -1 : 1, sd: q * 0.7, o: { look: [Math.sin(t * 0.7 + q) * 0.8, -0.3], lid: q % 3 === 2 ? 0.6 : 0.1 } }); }); text("B" + (j + 2), 44, y - 128, 44, mix("#FFFFFF", w, 0.35)); } g.restore(); };
  const under = (c, t) => { const b = mix(c, C.ink, 0.6); rect(-20, FL + 84, W + 40, H, b); rect(-20, FL + 84, W + 40, 12, mix(c, C.ink, 0.2)); [[1142, 9, 0.46], [1168, 9, 0.46], [1250, 20, 0.4], [1290, 12, 0.46]].forEach(([y, h, k]) => { rect(-20, y, W + 40, h, mix(c, C.ink, k)); for (let i = 0; i < 6; i++) rect(70 + i * 188 + (y % 3) * 24, y - 5, 16, h + 10, mix(c, C.ink, k - 0.14), 4); }); below(c, t); };
  const floor = (f, bays = []) => { rect(-20, FL, W + 40, 84, f); rect(-20, FL, W + 40, 9, "rgba(255,255,255,.22)"); bays.forEach((x) => { const v = 540 + (x - 540) * 1.1; poly([[x - 6, FL + 9], [x + 6, FL + 9], [v + 10, FL + 84], [v - 10, FL + 84]], "#FFFDF6"); }); };
  const park = ([w, l, f], t, bays, n = "B1") => { rect(-20, -20, W + 40, FL + 30, w); halo(540, 760, [980, 760, 540, 350], [0.12, 0.26, 0.42, 0.58].map((q) => mix(w, l, q))); [40, 78].forEach((y, i) => { rect(-20, y, W + 40, 18 - i * 4, mix(w, C.ink, 0.28)); for (let k = 0; k < 6; k++) rect(80 + k * 190 + i * 50, y - 5, 18, 28 - i * 4, mix(w, C.ink, 0.42), 4); });
    [20, 1060].forEach((x) => { rect(x - 52, -20, 104, FL + 30, mix(w, C.ink, 0.22)); rect(x - 52, -20, 12, FL + 30, "rgba(255,255,255,.08)"); zigzag(x - 52, FL - 130, 104, 118, C.yel, C.ink, 5); }); text(n, 42, 560, 50, "rgba(255,255,255,.55)"); lamp(300, 508, 210); lamp(790, 508, 210); rect(-20, FL - 12, W + 40, 14, mix(w, C.ink, 0.4)); under(f, t); floor(mix(f, l, 0.12), bays); };
  const cap = (x, y, s, f) => at2(x, y, () => { g.beginPath(); g.moveTo(-6, -192); g.quadraticCurveTo(-6, -232, 32, -232); g.quadraticCurveTo(64, -230, 64, -196); g.closePath(); fill(C.navy); rect(-8, -202, 98, 14, C.ink, 7); circ(38, -213, 8, C.yel); }, { sx: s * f, sy: s });
  const guardGoose = (x, y, s, f, o) => { bird("goose", x, y, { s, f, ...o }); cap(x, y - (o.air || 0), s, f); };
  const paper = (x, y, s, r, l1, l2) => at2(x, y, () => { rect(-84, -100, 180, 220, "rgba(16,8,48,.3)", 10); rect(-90, -108, 180, 220, "#FFFDF6", 10); rect(-90, -108, 180, 54, C.coral, 10); text(l1, 0, -68, 38, "#FFF"); text(l2, 0, -14, 40, C.ink); [0, 1, 2].forEach((i) => rect(-64, 12 + i * 28, 128 - i * 26, 12, "#DCD6F0", 6)); }, { s, r });

  // ---------- 1 and 2. the bite, then the law lands on the roof ----------
  const BITE = at("vo01", 3), WARN = at("vo02", 1), NEED = at("vo02", 2), LAWT = at("vo02", 6);
  function bay1(t) { // time below zero runs into the first frame
    const run = t < 0, k = run ? pr(t, -0.72, 0.68, E.io) : 1, roll = run ? pr(t, -1.25, 0.4, E.io) : 1, s = lerp(1.68, 1.94, k), x = lerp(432 + 22 * roll, 520, k), b = hit(t, BITE, 0.6), sh = 7 * b * Math.sin(t * 75);
    const land = run ? 0 : pr(t, LAWT - 0.3, 0.3, E.in), sq = 0.13 * hit(t, LAWT, 0.5) * Math.cos((t - LAWT) * 22), pull = !run && t > BITE + 0.35 ? 0.05 * Math.max(0, Math.sin((t - BITE - 0.35) * 5.2)) * (1 - pr(t, LAWT - 0.4, 0.2)) : 0;
    g.save(); g.translate(sh, 0); park(TEAL, t, [96, 905]);
    if (!run) { const up = pr(t, WARN - 0.08, 0.28, E.back), dn = pr(t, NEED + 0.06, 0.5, E.in); if (up > 0 && dn < 1) at2(884, GY - 60, () => { rect(-7, -330, 14, 330, "#CFC9EE", 6); g.lineJoin = "round"; poly([[-86, -300], [86, -300], [0, -452]], C.coral); line([[-86, -300], [86, -300], [0, -452], [-86, -300]], C.coral, 26); poly([[-64, -308], [64, -308], [0, -422]], "#FFFDF6"); rect(-8, -390, 16, 46, C.ink, 7); circ(0, -326, 9, C.ink); }, { sx: up, sy: up, r: 1.75 * dn }); }
    const look = run ? (t < -1 ? [0, 0] : [0.55, 0.95 * pr(t, -0.9, 0.25)]) : t < BITE ? [0.55, 0.95] : t < WARN ? [0.5 * Math.sin(t * 16) * b, 0.9] : t < NEED + 0.3 ? [0.85, -0.6] : [-0.8, -0.75];
    car(x + (run ? 0 : 5 * b), GY, s, t, { roll: (x - 520) / (46 * s), sx: 1 + pull, sy: 1 - (sq > 0 ? sq : sq * 0.4) - 0.05 * b, o: { look, shock: run ? 0.4 * pr(t, -0.5, 0.4) : Math.max(0.4 * (1 - pr(t, BITE, 0.1)), b, 0.8 * hit(t, LAWT, 0.8)), lid: run ? lerp(0.62, 0.02, pr(t, -1, 0.2)) : 0.02 }, mouth: run && t < -0.6 ? 1 : -1, open: run ? 0 : Math.max(0.95 * b, 0.6 * hit(t, LAWT, 0.7)) });
    if (land > 0) book(x - 26 * s, lerp(-60, GY - 214 * s * (1 - (sq > 0 ? sq : sq * 0.4)), land), 0.86, "BY-LAW 25");
    // the clamp: asleep by the car, then up and on the wheel
    const wx = x + WX * s, wy = GY - WY * s, j = run ? pr(t, -0.62, 0.5, E.io) : 1, cs = lerp(1.5, 1.94, j), cx = lerp(926, wx, j), cy = lerp(GY - 68 * 1.5 + 8, wy, j) - 210 * Math.sin(j * Math.PI), aw = run ? pr(t, -0.95, 0.12) : 1;
    crab(cx, cy, cs, t, { sh: run && j < 0.02 ? 1 : 0, legs: j < 0.9 ? 1 : 0, sleep: aw < 0.5 ? 1 : 0, wag: run && j < 0.02 ? 1 : 0, collar: run && j < 0.5 ? 1 : 0, r: run ? -0.5 * Math.sin(j * Math.PI) : 0, open: run ? pr(t, -0.5, 0.42, E.back) : t < BITE - 0.09 ? 1 + 0.06 * Math.sin(t * 40) : 1 - pr(t, BITE - 0.09, 0.09, E.in), mad: j > 0.5 ? 1 : 0, o: { look: run && j < 0.5 ? [-0.8, -0.2] : [0.1, -0.9], lid: t > BITE + 0.4 ? 0.34 : 0.1 } });
    if (run && t < -1) [0, 1].forEach((i) => { const q = mod(t * 0.55 + i / 2, 1); at2(972 - q * 34, 830 - q * 120, () => text("z", 0, 0, 62, "#E9FBFF"), { s: Math.sin(q * Math.PI), r: 0.2 }); });
    burst(wx, wy, 128, t, BITE); if (!run) [-1, 1].forEach((q) => [0, 1].forEach((i) => { const u = (t - LAWT) / 0.35; if (u > 0 && u < 1) { const X = x - 26 * s + q * (196 + 70 * E.out(u)), Y = GY - 214 * s - 14 - i * 52; line([[X, Y], [X + q * 34, Y - 10 * i]], "#FFFBE6", 13 * (1 - u)); } })); g.restore();
  }

  // ---------- 3. three ways to get bitten, seen from above ----------
  const B0 = at("vo03", 1), LINES = at("vo03", 6), NB = at("vo03", 10), FIVE = at("vo03", 14);
  function map(t) {
    rect(-20, -20, W + 40, H + 40, "#30367F"); rect(-20, -20, W + 40, 540, "#262B69"); for (let i = 0; i < 16; i++) circ(20 + i * 70, 514, 20 + 5 * rnd(i), i % 2 ? "#2FA37E" : "#37B98F"); rect(-20, 514, W + 40, 16, "#4A52A8");
    const ED = [40, 210, 380, 550, 720, 890, 1060], bad = pr(t, LINES - 0.05, 0.2) * (1 - pr(t, at("vo03", 7), 0.3)); ED.forEach((x, i) => line([[x, 534], [x, 786]], i === 3 ? mix("#FFFDF6", C.coral, bad) : "#FFFDF6", 9 + (i === 3 ? 7 * bad : 0)));
    rect(728, 534, 154, 250, mix("#30367F", C.mint, 0.32), 6); house(805, 578, 0.95, "#FFFDF6"); text("NEIGHBOUR", 805, 640, 25, "#FFFDF6"); [0, 1, 2, 3, 5].forEach((i) => text(String(i + 8), ED[i] + 85, 772, 40, "rgba(255,255,255,.35)")); text("12", 805, 772, 40, "rgba(255,255,255,.6)");
    [[120, 1], [480, 1], [840, 1]].forEach(([x]) => { poly([[x, 868], [x + 74, 868], [x + 74, 846], [x + 118, 880], [x + 74, 914], [x + 74, 892], [x, 892]], "rgba(255,255,255,.13)"); });
    // rows further down, dimmed for the captions
    const row = (y0, dn, k) => { ED.forEach((x) => line([[x, y0], [x, y0 + 270]], "rgba(255,255,255,.35)", 8)); [0, 1, 2, 3, 4, 5].forEach((i) => { if ((i * 3 + k) % 5 !== 2) topcar(ED[i] + 85, y0 + 134, 1.1, dn ? 0 : Math.PI, { c: CARS[(i * 2 + k) % 5], t, sd: i + k, o: { lid: (i + k) % 3 ? 0.55 : 0.1, look: [Math.sin(t + i) * 0.7, -0.5] } }); }); };
    row(1000, 1, 1); row(1410, 0, 3); row(1690, 1, 0); g.save(); g.globalAlpha *= 0.5; g.fillStyle = "#170B3D"; g.fillRect(-20, 985, W + 40, H); g.restore();
    // holes in the road, and who lives in them
    const up = (a) => pr(t, a, 0.3, E.back);
    [[424, 892, B0 + 0.3], [664, 902, LINES + 0.05], [948, 898, NB + 0.35]].forEach(([x, y, a], i) => { ell(x, y + 24, 74, 26, "#141244"); const u = up(a); if (u > 0) clip(() => { g.beginPath(); g.rect(x - 130, y - 200, 260, 200); g.ellipse(x, y + 22, 72, 25, 0, 0, TAU); }, () => crab(x, y - 26 + 110 * (1 - u), 0.86, t, { open: 0.35 + 0.35 * Math.sin(t * 9 + i), mad: 1, sd: i, o: { look: [clamp((hero(t)[0] - x) / 160, -1, 1), -0.7], lid: 0.2 } })); });
    // whoever is parked properly
    const bump = t > B0 && t < at("vo03", 3) ? 1 : 0, honk = Math.max(0, Math.sin((t - B0) * 15)) * bump, sc = bump ? 0.5 : 0; topcar(125, 650 + 12 * honk, 1.18, Math.PI, { c: MINT, t, sd: 1, o: { look: [bump ? -0.5 : 0, bump ? -0.8 : 0], shock: sc } }); topcar(295, 650 + 12 * (bump - honk) * bump, 1.18, Math.PI, { c: BLUE, t, sd: 2, o: { look: [bump ? 0.4 : 0, bump ? -0.8 : 0], shock: sc } }); topcar(975, 650, 1.18, Math.PI, { c: PUR, t, sd: 0.4, o: { look: [t > NB ? 0.9 : 0, t > NB ? 0.4 : 0], lid: t > NB ? 0.4 : 0.1 } });
    const [hx, hy, hr] = hero(t); topcar(hx, hy, 1.18, hr, { c: RED, t, sd: 2.2, o: { look: [0.5 * Math.sin(t * 5), -0.6], shock: 0 } });
    if (bump) [[96, 634, 0.05, -0.1], [330, 556, 0.22, 0.1]].forEach(([x, y, d, r]) => tag("BEEP!", x + 30, y, 44, "#FFFDF6", C.coralS, { s: pr(t, B0 + d, 0.2, E.back) * (1 - pr(t, at("vo03", 3) - 0.14, 0.12)) * (1 + 0.06 * honk), r }));
    [[215, 880, B0 + 0.12, 150], [550, 655, LINES, 160], [805, 655, NB + 0.2, 160]].forEach(([x, y, a, r]) => { const q = (t - a) / 0.5; if (q > 0 && q < 1) { g.beginPath(); g.arc(x, y, r * (0.7 + 0.5 * E.out(q)), 0, TAU); g.lineWidth = 16 * (1 - q); g.strokeStyle = C.coral; g.stroke(); } });
    const fm = pr(t, FIVE - 0.06, 0.25, E.back); if (fm > 0) tag("5 MIN ONLY!", 760, 712, 46, C.yel, C.ink, { s: fm * (1 + 0.04 * Math.sin(t * 13)), r: -0.07 });
  }
  const KEY = () => { const p = at("vo03", 3), q = at("vo03", 7); return [[Z.map[0], -160, 880, Math.PI / 2], [B0 - 0.28, -160, 880, Math.PI / 2], [B0 + 0.12, 215, 880, Math.PI / 2], [p - 0.05, 215, 880, Math.PI / 2], [p + 0.45, 470, 850, 0.85], [LINES - 0.1, 550, 655, -0.26], [q - 0.06, 550, 655, -0.26], [q + 0.3, 690, 850, 0.5], [NB + 0.1, 805, 655, 0], [99, 805, 655, 0]]; };
  const hero = (t) => { const K = KEY(); let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++; const [a, ...p] = K[i], [b, ...q] = K[i + 1], k = E.io(clamp((t - a) / (b - a))); return p.map((v, n) => lerp(v, q[n], k)); };

  // ---------- 4. no five minute rule ----------
  const SOR = at("vo04", 0), NO5 = at("vo04", 4), RULE = at("vo04", 7);
  const cup = (x, y, s, r) => at2(x, y, () => { line([[4, -60], [14, -104]], C.coral, 8); poly([[-30, -58], [30, -58], [22, 28], [-22, 28]], "#E9C79B"); poly([[-29, -44], [29, -44], [22, 28], [-22, 28]], "#C98B5A"); [[-10, 16], [6, 18], [-2, 6], [13, 7], [-14, 4]].forEach(([p, q]) => circ(p, q, 5, "#3B1D12")); rect(-34, -66, 68, 12, "#FFFDF6", 6); }, { s, r });
  function sorry(t) {
    park(PLUM, t, [196, 818]); rect(400, 566, 240, 74, C.mintS, 14); rect(400, 566, 240, 66, C.mint, 14); house(436, 600, 0.55, "#0B4A3B"); text("BAY 12", 536, 615, 44, "#0B4A3B");
    const b = hit(t, NO5, 0.6), x = 476, s = 1.3, wx = x + WX * s, wy = GY - WY * s, go = pr(t, SOR + 0.42, NO5 - SOR - 0.46, E.io), run = pr(t, NO5 + 0.1, 0.5, E.out), dr = clamp((t - RULE + 0.05) / 0.4), fall = clamp((t - NO5) / 0.55);
    g.save(); g.translate(6 * b * Math.sin(t * 75), 0);
    car(x, GY, s, t, { o: { look: t < NO5 ? [0.9, 0.5] : [0.3, 0.9], shock: Math.max(b, t < NO5 ? 0.3 * go : 0), lid: 0.04 }, mouth: t < SOR + 0.5 ? 1 : -1, open: 0.8 * b, sy: 1 - 0.05 * b });
    if (fall < 1) at2(x - 34 + 330 * fall, GY - 218 * s + 500 * fall * fall, () => { rect(-6, -62, 12, 62, "#CFC9EE", 5); tag("5 MIN ONLY!", 0, -88, 42, C.yel, C.ink); }, { r: 0.05 * Math.sin(t * 7) * (1 - fall) + 2.4 * fall, a: 1 - clamp((fall - 0.75) / 0.25) });
    const ck = go >= 1 || t >= NO5 - 0.05; crab(ck ? wx : lerp(918, wx + 40, go), ck ? wy : GY - 68 * 1.2 - 5 * Math.abs(Math.sin(t * 24)) * (go > 0 ? 1 : 0) - (60 * Math.max(0, go - 0.75)) / 0.25, ck ? s : lerp(1.2, s, go), t, { legs: ck ? 0 : 1, walk: go > 0 && !ck ? 1 : 0, sh: go > 0 ? 0 : 1, happy: t < SOR + 0.42 ? 1 : 0, mad: ck ? 1 : 0, open: ck ? 1 - pr(t, NO5 - 0.05, 0.06, E.in) : 0.15 + 0.85 * pr(t, SOR + 0.6, 0.4), o: { look: ck ? [0.2, -0.9] : [-0.9, -0.1], lid: ck && t > NO5 + 0.3 ? 0.35 : 0.1 } });
    burst(wx, wy, 84, t, NO5);
    // the goose checks the book
    guardGoose(96, GY + 6, 1.46, 1, { t, look: [t > NO5 ? 0.7 : 0.5, t > NO5 ? -0.1 : 0.9], w: 0.35, lid: 0.25, open: t > NO5 ? 0.4 : 0 }); at2(186, GY - 102, () => { poly([[-74, -46], [0, -34], [74, -46], [74, 40], [0, 52], [-74, 40]], C.navyS); poly([[-66, -54], [0, -42], [0, 42], [-66, 30]], "#FFFDF6"); poly([[66, -54], [0, -42], [0, 42], [66, 30]], "#F1ECFF"); [0, 1, 2].forEach((i) => { rect(-54, -34 + i * 20, 42, 8, "#CFC6EA", 4); rect(12, -34 + i * 20, 42, 8, "#CFC6EA", 4); }); const fp = mod(t * 2.6, 1); if (t < NO5) poly([[0, -42], [66 * Math.cos(fp * Math.PI), -54 - 26 * Math.sin(fp * Math.PI)], [66 * Math.cos(fp * Math.PI), 30 - 26 * Math.sin(fp * Math.PI)], [0, 42]], "#FFF8D6"); }, { s: 1.12, r: -0.04 });
    if (run > 0) { const hx = lerp(1240, 968, run); bird("hornbill", hx, GY + 6, { t, s: 1.62, f: -1, air: run < 1 ? Math.abs(Math.sin(t * 16)) * 20 : 0, look: [0.8, 0.2], shock: hit(t, RULE, 1.6), open: t > RULE - 0.1 ? 0.8 : 0.3, w: t > RULE ? -0.6 + 0.25 * Math.sin(t * 20) : 0.7 }); cup(hx - 78 - 20 * dr, lerp(GY - 150, GY - 16, E.in(dr)), 1.15, -1.5 * dr); if (dr >= 1) { ell(hx - 120, GY + 6, 74 * pr(t, RULE + 0.35, 0.2), 10, "#C98B5A"); [0, 1, 2, 3].forEach((i) => circ(hx - 170 + i * 34, GY + 2 + (i % 2) * 7, 6, "#3B1D12")); } }
    g.restore();
  }

  // ---------- 5. scratched, and nobody pays ----------
  const SCR = at("vo05", 4), WHO = at("vo05", 7) - 0.25, DONT = at("vo05", 8), PAY = at("vo05", 11);
  function scratch(t) {
    park(SKY, t, [76, 770]); const x = 408, s = 1.5, k = pr(t, SCR - 0.03, 0.5, E.lin), wx = x + WX * s, wy = GY - WY * s, off = pr(t, SCR + 0.47, 0.35, E.in), lv = pr(t, SCR + 0.95, 0.9, E.lin), jit = k > 0 && k < 1 ? 5 * Math.sin(t * 90) : 0, st = hit(t, PAY, 0.5);
    car(x + jit, GY, s, t, { scratch: k, plaster: pr(t, at("vo05", 6) + 0.12, 0.25, E.back), o: { look: t < WHO ? [-0.9, 0.5] : [0.9, -0.2], shock: k > 0 && k < 1 ? 0.8 : 0.4 * st, lid: t > SCR + 0.6 ? 0.3 : 0.05 }, mouth: -1, open: k > 0 && k < 1 ? 0.9 : t > WHO - 0.1 && t < WHO + 0.12 ? 0.6 : 0, sd: 1.2 });
    if (t > SCR + 0.45) [0, 1].forEach((i) => { const q = mod(t * 1.25 + i / 2, 1); ell(x + (i ? 206 : 268) * s * 0.74 + 60, GY - 170 + q * 120, 9 * Math.sin(q * Math.PI) + 2, 13 * Math.sin(q * Math.PI) + 2, "#7FD8FF"); });
    // the clamp lets go, drags its teeth along the door, and walks off whistling
    const sx = x + lerp(60, -168, k) * s, sy = GY - 100 * s; if (lv < 1) { if (k <= 0) crab(wx, wy, s, t, { open: pr(t, SCR - 0.25, 0.2), mad: 1, o: { look: [-0.4, -0.9], lid: 0.25 } }); else crab(lerp(sx, 150, off) - 330 * lv, lerp(sy, GY - 88, off), 1.25, t, { open: k < 1 ? 0.55 : 0, r: k < 1 ? 0.35 + 0.1 * Math.sin(t * 60) : 0, legs: off > 0.6 ? 1 : 0, walk: lv > 0 ? 1 : 0, happy: off >= 1 ? 1 : 0, sh: off >= 1 ? 1 : 0, o: { look: [-0.7, 0], shock: 0.4 } }); }
    if (k > 0 && k < 1) for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.4; line([[sx + 40 + Math.cos(a) * 46, sy + Math.sin(a) * 46], [sx + 40 + Math.cos(a) * (84 + 24 * Math.sin(t * 50 + i)), sy + Math.sin(a) * (84 + 24 * Math.sin(t * 50 + i))]], C.yelL, 8); }
    // the repair bill goes over, and comes straight back
    guardGoose(930, GY + 6, 1.72, -1, { t, look: [0.8, -0.1], w: t > DONT - 0.12 && t < DONT + 0.3 ? 1.9 - 3.4 * Math.sin(pr(t, DONT - 0.12, 0.4, E.lin) * Math.PI) : 1.9, lid: t > DONT ? 0.5 : 0.15, open: t > DONT ? 0.35 : 0.05 });
    const go = pr(t, WHO - 0.08, DONT - WHO + 0.1, E.lin), bk = pr(t, DONT + 0.02, PAY - DONT - 0.04, E.lin), mx = x + 215 * s; if (go > 0) { const a = bk > 0; paper(a ? lerp(842, mx - 20, bk) : lerp(mx, 842, go), (a ? lerp(790, GY - 190, bk) : lerp(GY - 130, 790, go)) - 120 * Math.sin((a ? bk : go) * Math.PI), a ? lerp(0.95, 1.12, bk) : lerp(0.3, 0.95, go), a ? -TAU * bk - 0.1 * (bk >= 1 ? 1 : 0) + 0.05 * st * Math.sin(t * 40) : 0.6 * go, "REPAIR", "BILL"); }
  }

  // ---------- 6. the alarm that cries for nothing, and the gate ----------
  const CRY = at("vo06", 1) + 0.12, BAN = at("vo06", 8), HOME = at("vo06", 13);
  const wave = (x, y, t, c, n = 3) => { for (let i = 0; i < n; i++) { const q = mod(t * 1.5 + i / n, 1); g.save(); g.globalAlpha *= Math.sin(q * Math.PI) * 0.8; [[-0.75, 0.75], [Math.PI - 0.75, Math.PI + 0.75]].forEach(([a, b]) => { g.beginPath(); g.arc(x, y, 250 + q * 250, a, b); g.lineWidth = 13; g.strokeStyle = c; g.stroke(); }); g.restore(); } };
  function alarm(t) {
    park(NIGHT, t, [130, 925]); const on = t > CRY, fl = on ? 0.5 + 0.5 * Math.sin((t - CRY) * 20) : 0, x = 500, s = 1.46, k = pr(t, CRY - 0.85, 0.85, E.io);
    if (on) { glow(120, 640, 560, "#FF5E5B", 0.6 * fl); glow(960, 640, 560, "#FFC93C", 0.55 * (1 - fl)); wave(x, 850, t, C.yelL); }
    [[84, "king", 1, 1.9], [982, "goose", -1, 1.5]].forEach(([p, kd, f, z]) => bird(kd, p, GY - 6, { t, s: z, f, look: [0.8, 0], shock: hit(t, CRY, 1) * 0.8, lid: on ? 0.4 : 0.1, w: on ? -1.25 + 0.12 * Math.sin(t * 30) : 1.9, open: on ? 0.5 : 0 }));
    car(x + (on ? 5 * Math.sin(t * 60) : 0), GY, s, t, { shut: on ? 1 : 0, open: on ? 0.95 + 0.15 * Math.sin(t * 24) : 0, o: { look: [clamp(lerp(1, 0.2, k)), -1], lid: 0.1 }, mouth: 1, sy: on ? 1 + 0.025 * Math.sin(t * 24) : 1, sd: 0.3 });
    if (on) { [-1, 1].forEach((q) => [0, 1, 2].forEach((i) => { const p = mod((t - CRY) * 1.6 + i / 3, 1), a = q * (60 + 150 * p); ell(x + 158 * s + a, GY - 158 * s - 120 * Math.sin(p * Math.PI) + 90 * p, 12, 17, "#7FD8FF", q * 0.6); })); rect(x - 62 * s, GY - 238 * s, 66, 34, fl > 0.5 ? C.coral : C.yel, 12); }
    // the reason: one butterfly
    const bx = lerp(980, x + 118 * s, k) + 26 * Math.sin(t * 5) * (1 - k), by = lerp(560, GY - 134 * s, k) + 40 * Math.sin(t * 7) * (1 - k), fw = Math.abs(Math.cos(t * (k < 1 ? 20 : 5))); at2(bx, by, () => { [-1, 1].forEach((q) => { ell(q * 17 * fw, -14, 17 * fw, 20, "#FF9CD6", q * 0.4); ell(q * 13 * fw, 10, 12 * fw, 13, "#7FD8FF", -q * 0.3); }); rect(-3.5, -20, 7, 38, C.ink, 4); }, { s: 1.35 });
  }
  function gate(t) {
    rect(-20, -20, W + 40, H, NIGHT[0]); for (let i = 0; i < 22; i++) circ(rnd(i) * W, 60 + rnd(i + 40) * 380, 2 + 2 * rnd(i + 9), "rgba(255,246,227,.55)"); [[150, 530, 1], [420, 560, 0.75]].forEach(([x, y, q]) => at2(x + 10 * Math.sin(t + x), y, () => { circ(0, 0, 56, "#4A48B8"); circ(58, 12, 44, "#4A48B8"); circ(-56, 14, 40, "#4A48B8"); }, { s: q }));
    // home, warm and dry
    rect(690, 536, 420, FL - 526, "#5A3FA8"); rect(670, 524, 440, 24, C.coral, 8); [0, 1, 2].forEach((j) => [0, 1, 2].forEach((i) => { const h = i === 0 && j === 1; rect(722 + i * 122, 572 + j * 120, 84, 84, h ? "#FFC876" : (i + j) % 2 ? "#FFE08A" : "#3B2A7A", 8); if (h) { glow(764, 734, 130, "#FFE08A", 0.5); clip(() => box(722, 692, 84, 84, 8), () => bird("hornbill", 776, 822, { t, s: 0.62, f: -1, look: [0.8, 0.5], legs: false, w: t > HOME - 0.3 ? -0.8 + 0.4 * Math.sin(t * 14) : 1.9, open: 0.3 })); } }));
    under(NIGHT[2], t); floor("#2A2878", []); [60, 300].forEach((x) => rect(x, FL + 42, 130, 10, "rgba(255,255,255,.35)", 5));
    const d = pr(t, BAN - 0.12, 0.14, E.in), b = hit(t, BAN, 0.5), ang = lerp(1.25, 0, d) + 0.09 * b * Math.cos((t - BAN) * 26) * d;
    car(222, GY, 1.3, t, { o: { look: t > HOME - 0.4 ? [0.8, -0.7] : [0.9, 0], shock: b * 0.9, lid: t > BAN + 0.5 ? 0.35 : 0.08 }, mouth: t < BAN - 0.1 ? 1 : -1, open: 0.7 * b, roll: 0, sd: 0.9, sx: 1 - 0.06 * b });
    // the barrier
    at2(712, GY - 176, () => { g.save(); g.rotate(ang); zigzag(-196, -17, 210, 34, "#FFFDF6", C.coral, 7); g.restore(); circ(0, 0, 25, C.yelS); circ(0, -2, 20, C.yel); }, {}); rect(680, GY - 168, 66, 172, C.navyS, 10); rect(680, GY - 168, 66, 160, C.navyL, 10); circ(713, GY - 108, 13, d >= 1 ? C.coral : C.mint);
    const sg = pr(t, BAN + 0.06, 0.25, E.back); at2(566, 640, () => { circ(0, 6, 92, "rgba(16,8,48,.4)"); circ(0, 0, 90, C.coral); circ(0, 0, 70, "#FFFDF6"); car(2, 36, 0.27, 0, { sh: 0, c: RED, mouth: -1 }); line([[-52, -52], [52, 52]], C.coral, 18); }, { s: sg * 1.08 });
    if (t > BAN) for (let i = 0; i < 46; i++) { const q = mod(t * 2.3 + rnd(i), 1), x = rnd(i + 7) * 700 - 30 - q * 40, y = 480 + q * 560; line([[x, y], [x - 7, y + 30]], "rgba(160,215,255,.6)", 5); }
  }

  // ---------- 7. the law clamps the fee ----------
  const TOO = at("vo07", 5), THEM = at("vo07", 7), LIM = at("vo07", 14);
  function limit(t) {
    const [w, l, f] = ROSE; rect(-20, -20, W + 40, FL + 30, w); halo(540, 760, [980, 760, 540, 350], [0.12, 0.28, 0.46, 0.66].map((q) => mix(w, l, q))); rect(-20, FL - 20, W + 40, 22, mix(w, C.ink, 0.35)); under(f, t); floor(mix(f, l, 0.15));
    const T0 = 536, T1 = 986, yL = 726, pump = Math.sin(t * 13), b = hit(t, TOO, 0.6), lb = hit(t, LIM, 0.6), raw = pr(t, Z.limit[0] + 0.2, TOO - Z.limit[0] - 0.2, E.lin), press = 9 * Math.max(0, pump), lv = t < TOO ? lerp(T1 - 40, yL + 10, raw) : yL + 26 - press - 14 * lb;
    // the tube
    rect(438, T0 - 6, 204, T1 - T0 + 40, "rgba(16,8,48,.35)", 60); rect(446, T0, 188, T1 - T0 + 20, "#F1ECFF", 56); clip(() => box(460, T0 + 14, 160, T1 - T0, 46), () => { rect(460, T0, 160, 520, "#5C1B55"); rect(460, lv, 160, 600, C.yelS); rect(460, lv, 160, 14, C.yelL); for (let i = 0; i < 14; i++) { const y = lv + 40 + mod(rnd(i) * 300 - t * 26 * (t < TOO ? 1 : 0.4), 300), x = 484 + rnd(i + 5) * 112; circ(x, y, 19, "#D98512"); circ(x, y - 3, 18, C.yel); circ(x, y - 3, 10, C.yelL); } rect(478, T0, 16, 520, "rgba(255,255,255,.35)", 8); });
    // the pump and the goose behind the fee
    line([[270, GY - 40], [350, GY - 10], [446, GY - 40]], "#23135C", 16); rect(236, GY - 150, 44, 150, C.navyL, 10); rect(222, GY - 8, 74, 14, C.navyS, 6); const ph = GY - 232 + 30 * pump * (t > LIM ? 0.25 : 1); rect(253, ph, 12, 110, "#CFC9EE"); rect(218, ph - 10, 82, 20, C.coral, 10); guardGoose(132, GY + 6 - 8 * Math.max(0, pump), 1.62, 1, { t, look: [0.8, t > TOO ? -0.5 : 0.1], shock: Math.max(b, lb) * 0.9, w: 0.5 + 0.35 * pump, open: b > 0.2 ? 0.8 : 0.1 });
    bird("hornbill", 922, GY + 6, { t, s: 1.6, f: -1, look: [0.8, -0.3], air: t > LIM ? 34 * Math.abs(Math.sin((t - LIM) * 9)) : 0, open: t > TOO ? 0.6 : 0.05, w: t > TOO ? 0.2 + 0.6 * Math.sin(t * 15) : 1.9, lid: t < TOO ? 0.35 : 0 });
    // the law's own clamp
    const dn = pr(t, TOO - 0.36, 0.3, E.back); if (dn > 0) crab(540, yL + 6 * b * Math.sin(t * 70), 2 * dn, t, { c: LAW, wig: 1, open: 0.62 * (1 - pr(t, TOO - 0.05, 0.07, E.in)), o: { look: t < LIM - 0.4 ? [-0.8, 0.5] : [0, 0], lid: 0.3 } }); burst(540, yL, 150, t, TOO);
    const tg = pr(t, THEM - 0.05, 0.25, E.back) * (1 - pr(t, LIM - 0.16, 0.12)); tag("THE LAW", 540, 898, 56, C.navyL, "#FFF6E3", { s: tg }); const lm = pr(t, LIM - 0.04, 0.22, E.back); if (lm > 0) { line([[394, 890], [686, 890]], C.coral, 14 * lm); tag("LIMIT", 540, 890, 74, C.coral, "#FFF", { s: lm, r: -0.05 }); burst(540, 890, 170, t, LIM, C.yelL); }
  }

  // ---------- 8. now it guards your bay ----------
  const STR = at("vo08", 3), BAYT = at("vo08", 6), NOW = at("vo08", 7), CL8 = at("vo08", 9), YOU = at("vo08", 12);
  function guard(t) {
    park(LEAF, t, [330, 1000]); rect(486, 540, 330, 104, "rgba(16,8,48,.3)", 20); rect(480, 532, 330, 104, "#FFFDF6", 20); house(532, 588, 0.8, C.coral); text("YOUR BAY", 684, 600, 42, C.ink);
    const inn = pr(t, STR - 0.25, 0.7, E.out), mine = pr(t, BAYT - 0.3, 0.45, E.out), b = hit(t, CL8, 0.6), s = 1.42, px = lerp(1262, 668, inn), wx = px - WX * s, wy = GY - WY * s, up = pr(t, NOW - 0.05, 0.3, E.back), jp = pr(t, CL8 - 0.36, 0.32, E.io), on = t >= CL8 - 0.05;
    g.save(); g.translate(5 * b * Math.sin(t * 75), 0); ell(404, GY + 8, 78, 13, "#0A2A24");
    car(px, GY, s, t, { c: PUR, f: -1, roll: -(px - 668) / 65, sd: 1.7, drv: { k: "king", s: 0.98, look: [0.8, 0], shock: b, open: b > 0.2 ? 0.8 : 0.1 }, o: { look: t < CL8 ? [0.5, t > NOW ? 0.6 : 0] : [0.2, 0.9], shock: Math.max(b, 0.5 * hit(t, NOW, 0.8)), lid: t < NOW ? 0.42 : 0.04 }, mouth: t < NOW + 0.1 ? 1 : -1, open: 0.8 * b, sy: 1 - 0.05 * b });
    car(lerp(-420, 26, mine) + 4 * hit(t, YOU, 0.8) * Math.sin(t * 30), GY + 8, 1.42, t, { sd: 0.2, roll: mine * 5, o: { look: t > YOU - 0.2 ? [0.6, 0.6] : [0.9, 0], shock: 0.8 * hit(t, BAYT, 0.9), lid: t > NOW ? 0.02 : 0.1 }, mouth: t > CL8 ? 1 : -1, open: 0.5 * hit(t, BAYT, 0.7) });
    if (up > 0) crab(on ? wx : lerp(404, wx, jp), on ? wy : lerp(GY - 96 + 130 * (1 - up), wy, jp) - 130 * Math.sin(jp * Math.PI), on ? s : 1.36, t, { collar: 1, wag: 1, legs: on ? 0 : 1, happy: t > CL8 + 0.5 ? 1 : 0, open: on ? 1 - pr(t, CL8 - 0.05, 0.06, E.in) : 0.4 + 0.6 * jp, o: { look: on ? [0.3, -0.8] : [0.7, 0], lid: 0.1 } });
    burst(wx, wy, 88, t, CL8); if (t > YOU - 0.1) [0, 1, 2].forEach((i) => { const q = clamp((t - YOU + 0.1 - i * 0.16) / 0.9); if (q > 0 && q < 1) heart(wx - 60 + i * 56, wy - 130 - 150 * q, 0.9 * Math.sin(q * Math.PI), [C.coral, "#FF9CD6", C.yel][i]); }); g.restore();
  }

  // ---------- fixed on screen: titles, small print, the ask ----------
  function button(t) {
    const f = at("vo09", 0), n = at("vo09", 1), m = at("vo09", 2), tap = fin("vo09") + 0.04, gone = 1 - pr(t, F - 0.52, 0.2, E.in), k = pr(t, f - 0.05, 0.4, E.back) * gone, p1 = hit(t, tap, 0.35); if (k <= 0) return;
    at2(540, 331, () => { rect(-352, -62, 704, 142, "#8E2340", 44); at2(0, 12 * p1, () => { rect(-352, -74, 704, 138, C.coral, 44); rect(-328, -65, 656, 18, "rgba(255,255,255,.22)", 9); text("Follow senanghomes", 0, 20, 66, "#FFF", { sh: C.coralS }); }); }, { s: 0.88 * k * (1 + 0.04 * hit(t, n, 0.4)) });
    const q = pr(t, m - 0.05, 0.35, E.back) * gone; if (q > 0) at2(540, 426, () => text("for more information like this", 0, 12, 42, C.cream, { sh: C.ink }), { s: q });
  }
  function heads(t) {
    const fit = (s, z) => { g.font = `800 ${z}px Outfit`; return Math.min(z, (z * 800) / g.measureText(s).width); }, one = (a, b, s, size, c, sub, sc, { ss = 50, sa = a } = {}) => { if (b < 90) b -= 0.05; if (t < a - 0.05 || t >= b) return; size = fit(s, size); if (sub) ss = fit(sub, ss); const k = a <= 0 ? 1 : pr(t, a - 0.05, 0.3, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in), u = a <= 0 ? 1 : pr(t, sa - 0.05, 0.3, E.back); at2(512, 322, () => text(s, 0, 28, size, c, { sh: C.ink }), { s: k * o }); if (sub && u > 0) at2(512, 446, () => text(sub, 0, 14, ss, sc, { sh: C.ink }), { s: u * o }); };
    const w = (v, i) => at(v, i) - 0.02, A = C.cream, Y = C.yel, R = "#FFB3AE", M = "#8CF2D0"; const T1 = ["YOUR CONDO CAN", 100, A, "CLAMP YOUR CAR", Y, { ss: 104 }];
    if (t > F - 0.38) return one(F - 0.33, 99, ...T1);
    one(0, w("vo02", 0) - 0.02, ...T1);
    one(w("vo02", 0), w("vo02", 3) - 0.02, "NO WARNING", 112, A, "NEEDED", Y, { ss: 118, sa: w("vo02", 2) }); one(w("vo02", 3), Z.map[0] + 0.12, "IT'S IN", 108, A, "THE LAW", Y, { ss: 120, sa: w("vo02", 6) - 0.1 });
    one(w("vo03", 0), w("vo03", 3) - 0.04, "BLOCK", 100, A, "SOMEONE'S CAR", R, { ss: 106, sa: w("vo03", 1) }); one(w("vo03", 3), w("vo03", 7) - 0.04, "PARK OUTSIDE", 108, A, "THE LINES", R, { ss: 116, sa: w("vo03", 6) }); one(w("vo03", 8), w("vo03", 12) - 0.02, "BORROW YOUR", 104, A, "NEIGHBOUR'S BAY", R, { ss: 100, sa: w("vo03", 10) }); one(w("vo03", 12), Z.sorry[0] + 0.1, "FOR JUST", 106, A, "FIVE MINUTES", Y, { ss: 112, sa: w("vo03", 14) });
    one(w("vo04", 0), w("vo04", 1) + 0.1, "SORRY", 104, A); one(w("vo04", 2) - 0.05, Z.scratch[0] + 0.12, "THE LAW HAS NO", 100, A, "5-MINUTE RULE", Y, { ss: 108, sa: w("vo04", 5) });
    one(w("vo05", 2), w("vo05", 7) - 0.02, "THE CLAMP", 108, A, "SCRATCHES IT?", Y, { ss: 106, sa: w("vo05", 4) }); one(w("vo05", 7), Z.alarm[0] + 0.12, "THEY DON'T", 108, A, "HAVE TO PAY", R, { ss: 110, sa: w("vo05", 9) });
    one(w("vo06", 0), Z.gate[0] + 0.1, "ALARM CRYING", 106, A, "FOR NOTHING?", Y, { ss: 106, sa: w("vo06", 4) }); one(w("vo06", 6), Z.limit[0] + 0.12, "THEY CAN", 108, A, "BAN YOUR CAR", R, { ss: 108, sa: w("vo06", 8) });
    one(w("vo07", 1), w("vo07", 9) - 0.02, "THE LAW CLAMPS", 100, A, "THEM TOO", M, { ss: 118, sa: w("vo07", 7) }); one(w("vo07", 9), Z.guard[0] + 0.12, "THE CLAMP FEE", 104, A, "HAS A LIMIT", M, { ss: 112, sa: w("vo07", 12) });
    one(w("vo08", 2), w("vo08", 7) - 0.02, "A STRANGER TAKES", 96, A, "YOUR BAY?", Y, { ss: 116, sa: w("vo08", 5) }); one(w("vo08", 7), Z.home[0] + 0.12, "NOW THE CLAMP", 102, A, "WORKS FOR YOU", M, { ss: 104, sa: w("vo08", 10) });
  }
  const NOTES = [
    [0.25, Z.map[0], ["Strata Management Regulations 2015, by-law 25.", "Strata homes in Peninsular Malaysia."]],
    [Z.map[0] + 0.45, Z.sorry[0], ["By-law 25(1) and (2): clamped or towed away,", "\u201cwithout prior notice\u201d."]],
    [Z.sorry[0] + 0.45, Z.scratch[0], ["By-law 25 gives no waiting time."]],
    [Z.scratch[0] + 0.45, Z.alarm[0], ["By-law 25: not liable for \u201cany damage or loss\u201d", "caused by the clamping or towing."]],
    [Z.alarm[0] + 0.45, Z.limit[0], ["By-law 25(7): if the false alarms become", "\u201ca frequent nuisance\u201d to the other owners."]],
    [Z.limit[0] + 0.45, Z.guard[0], ["By-law 25 sets a maximum for the clamp charge.", "Real towing and holding costs come on top."]],
    [Z.guard[0] + 0.45, Z.home[0], ["Ask your management to do it. The by-law", "gives the clamp to them, not to you."]],
  ];
  function note(t) { NOTES.forEach(([a, b, ls]) => { if (t < a || t > b + 0.1) return; g.save(); g.globalAlpha *= pr(t, a, 0.25) * (1 - pr(t, b, 0.1)); rect(180, 1174, 720, 20 + ls.length * 32, "rgba(20,10,56,.72)", 16); ls.forEach((s, i) => text(s, 540, 1207 + i * 32, 27, C.cream, { sh: "rgba(10,2,40,.75)", d: 2 })); g.restore(); }); }

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  const SEQ = [["map", [0, 1], map], ["sorry", [1, 0], sorry], ["scratch", [1, 0], scratch], ["alarm", [0, -1], alarm], ["gate", [1, 0], gate], ["limit", [-1, 0], limit], ["guard", [1, 0], guard], ["home", [-1, 0], (t) => bay1(t - F)]];
  function world(t) {
    if (t < Z.map[0]) return bay1(t);
    let i = SEQ.length - 1; while (t < Z[SEQ[i][0]][0]) i--;
    const [n, d, fn] = SEQ[i]; if (inside(t, Z[n])) push(() => (i ? SEQ[i - 1][2](t) : bay1(t)), () => fn(t), pr(t, ...Z[n], E.io), ...d); else fn(t);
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
