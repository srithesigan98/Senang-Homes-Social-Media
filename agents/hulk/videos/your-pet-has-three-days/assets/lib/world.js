// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best and the reels after it.
// The cat with a clock on its collar -> the letter -> not "no pets" but "not this pet" -> loud, biting, illegal -> they can remove it -> neighbours vote on pet rules -> read the house rules first, loops.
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
  const F = Q.film, FL = 1010;
  const Z = { twist: [at("vo03", 0) - 0.42, 0.44], loud: [at("vo04", 0) - 0.42, 0.44], bite: [at("vo04", 6) - 0.26, 0.34], wild: [at("vo04", 10) - 0.26, 0.34], away: [at("vo05", 0) - 0.44, 0.44], vote: [at("vo06", 0) - 0.42, 0.44], buy: [at("vo07", 0) - 0.42, 0.44], read: [at("vo07", 10) - 0.3, 0.42], home: [at("vo08", 0) - 0.42, 0.44] };
  // ---------- things ----------
  const TEAL = ["#0F7480", "#27A8A8", "#0B4654"], PLUM = ["#4A2A8C", "#7347C2", "#2E1B66"], NIGHT = ["#1B1A5C", "#34329A", "#141244"], SKY = ["#2563D6", "#4C8FF2", "#1B3F9A"], ROSE = ["#A5307A", "#D2559A", "#5C1B55"];
  const PAINT = [C.coral, C.yel, C.mint, "#7FD8FF", "#B79CFF"], GIN = ["#FF9838", "#E2701A"], GREY = ["#A6AFD6", "#7A83B4"], SNOW = ["#F4EEFF", "#CFC6EA"], HAM = ["#F6C27A", "#D9973F"], TIG = ["#FF8A1F", "#1B1147"];
  const paw = (x, y, s, c, r = 0) => at2(x, y, () => { ell(0, 16, 31, 25, c); [[-36, -12, -0.4], [-13, -34, -0.12], [13, -34, 0.12], [36, -12, 0.4]].forEach(([a, b, q]) => ell(a, b, 11, 15, c, q)); }, { s, r });
  const heart = (x, y, s, c) => at2(x, y, () => { g.beginPath(); g.moveTo(0, 26); g.bezierCurveTo(-44, -4, -26, -36, 0, -14); g.bezierCurveTo(26, -36, 44, -4, 0, 26); fill(c); }, { s });
  // the clock on the collar: n days, p = how much of the ring is gone; n = "" shows a heart
  const clock = (x, y, s, n, p, { r = 0, flip = 1, hot = 0 } = {}) => at2(x, y, () => { circ(0, 4, 47, "rgba(27,17,71,.45)"); circ(0, 0, 46, C.yelS); circ(0, -1, 43, C.yel); circ(0, 0, 36, "#FFFDF6");
    if (p > 0) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 36, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(p)); g.closePath(); fill(mix("#FFD3C9", C.coral, hot)); }
    if (n === "") heart(0, 1, 0.78, C.coral); else { text(String(n), 0, 9, 40, C.ink); text(n === 1 ? "DAY" : "DAYS", 0, 25, 14, C.coralS); }
    if (n !== "") { const a = -Math.PI / 2 + TAU * p; line([[Math.cos(a) * 26, Math.sin(a) * 26], [Math.cos(a) * 36, Math.sin(a) * 36]], C.coralS, 5); } }, { sx: s * flip, sy: s, r });
  // ---------- pets: one body, different ears, coats and habits ----------
  function critter(kind, x, y, s, t, { c = GIN, o = {}, r = 0, sy = 1, ck = null, glass = 0, sd = 0, wag = 1, sh = 1, f = 1, bow = 0 } = {}) {
    at2(x, y, () => {
      const [a, b] = c, tig = kind === "tiger", br = Math.sin(t * 2.6 + sd * 3) * 0.012, m = o.open || 0, bl = mod(t + sd, 2.9), e = { look: [0, 0], shock: 0, lid: 0, ...o }; e.blink = e.shock > 0.3 ? 0 : bl < 0.14 ? Math.sin((bl / 0.14) * Math.PI) : 0;
      if (sh) ell(0, 2, 112, 11, "rgba(16,8,48,.32)");
      g.scale(1 - br, 1 + br);
      if (kind === "rabbit") circ(70, -30, 24, "#FFFFFF");
      else if (kind !== "hamster") { const w = Math.sin(t * 3 * wag + sd) * 16 * wag; const tail = (q, z) => { g.beginPath(); g.moveTo(48, -22); g.bezierCurveTo(120, -10, 142, -62, 116 + w, -128); g.strokeStyle = q; g.lineWidth = z; g.lineCap = "round"; g.stroke(); }; tail(b, 34); if (!tig) tail(a, 25); else { tail(a, 28); [[112, -40], [126, -72], [120 + w * 0.6, -104]].forEach(([p, q]) => line([[p - 13, q], [p + 13, q + 3]], C.ink, 9)); } }
      const body = () => { g.beginPath(); g.moveTo(-76, 0); g.bezierCurveTo(-104, -64, -62, -138, 0, -138); g.bezierCurveTo(62, -138, 104, -64, 76, 0); g.closePath(); };
      body(); fill(a); clip(body, () => { ell(0, -30, 46, 66, "#FFF3E0"); if (kind === "cat" || tig) [-1, 1].forEach((q) => [[-34, 26], [-62, 22], [-90, 17]].forEach(([yy, l]) => line([[q * 92, yy], [q * (92 - l * 1.2), yy - 4]], b, tig ? 12 : 10))); });
      [-1, 1].forEach((q) => { ell(q * 30, -9, 28, 16, b); ell(q * 30, -11, 27, 15, "#FFF3E0"); });
      // ears
      [-1, 1].forEach((q) => { if (kind === "rabbit") at2(q * 34, -232, () => { ell(0, -62, 23, 74, b); ell(0, -60, 20, 70, a); ell(0, -56, 10, 50, "#FFB3C1"); }, { r: q * (0.16 + 0.05 * Math.sin(t * 2 + q)) }); else if (kind === "hamster" || tig) { circ(q * 62, -238, 27, b); circ(q * 62, -238, tig ? 22 : 23, a); circ(q * 62, -236, 13, tig ? "#FFF3E0" : "#FFB3C1"); } else { poly([[q * 84, -196], [q * 76, -282], [q * 18, -244]], b); poly([[q * 80, -200], [q * 73, -272], [q * 22, -240]], a); poly([[q * 68, -214], [q * 66, -256], [q * 34, -238]], "#FFB3C1"); } });
      const hd = () => { g.beginPath(); g.ellipse(0, -186, 88, 72, 0, 0, TAU); }; hd(); fill(a);
      clip(hd, () => { if (kind === "cat" || tig) { [[-24, 26], [0, 34], [24, 26]].forEach(([p, l]) => line([[p, -262], [p * 0.8, -262 + l]], b, 11)); [-1, 1].forEach((q) => [[-186, 26], [-162, 22]].forEach(([yy, l]) => line([[q * 94, yy], [q * (94 - l), yy + 3]], b, 9))); } if (tig || kind === "hamster") [-1, 1].forEach((q) => circ(q * 50, -146, 34, "#FFF3E0")); ell(0, -142, 46, 28, "#FFF3E0"); });
      [-1, 1].forEach((q) => { eye(q * 35, -194, 21, e, a); [-160, -148].forEach((yy, i) => line([[q * 48, yy], [q * 104, yy - 6 + i * 12]], "rgba(27,17,71,.38)", 3)); });
      if (m > 0.05) { ell(0, -137 + 6 * m, 12 + 9 * m, 5 + 21 * m, "#6E1B38"); clip(() => { g.beginPath(); g.ellipse(0, -137 + 6 * m, 12 + 9 * m, 5 + 21 * m, 0, 0, TAU); }, () => { ell(0, -120 + 14 * m, 13, 13, C.coralL); [-1, 1].forEach((q) => poly([[q * 14, -168], [q * 4, -168], [q * 9, -146]], "#FFF")); }); }
      else [-1, 1].forEach((q) => { g.beginPath(); g.arc(q * 9, -154, 9, 0.1, Math.PI - 0.1); g.lineWidth = 4.5; g.strokeStyle = C.ink; g.lineCap = "round"; g.stroke(); });
      poly([[-10, -170], [10, -170], [0, -158]], "#E8637A");
      if (kind === "rabbit" && m <= 0.05) rect(-7, -147, 14, 13, "#FFF", 3);
      if (glass > 0) at2(0, -192 - 90 * (1 - glass), () => { [-37, 37].forEach((q) => { circ(q, 0, 33, "rgba(190,240,255,.28)"); g.beginPath(); g.arc(q, 0, 33, 0, TAU); g.lineWidth = 7; g.strokeStyle = C.ink; g.stroke(); }); line([[-5, -4], [5, -4]], C.ink, 7); line([[-70, -6], [-88, -14]], C.ink, 7); line([[70, -6], [88, -14]], C.ink, 7); }, { a: clamp(glass * 2) });
      if (ck || bow) { rect(-52, -128, 104, 19, "#1E8F78", 9); rect(-52, -128, 104, 13, C.mint, 7); }
      if (ck) clock(0, -90, 0.86, ...ck);
    }, { sx: s * f, sy: s * sy, r });
  }
  const tortoise = (x, y, s, t, o = {}) => at2(x, y, () => { ell(0, 2, 116, 10, "rgba(16,8,48,.32)"); [-52, 46].forEach((q) => rect(q - 18, -28, 36, 30, C.mintS, 12)); const n = 6 * Math.sin(t * 2); rect(56, -80 + n, 70, 40, "#36C79E", 20); circ(126, -78 + n, 36, "#36C79E"); face(128, -84 + n, 11, 14, t, 2.2, { body: "#36C79E", ...o }); const d = () => { g.beginPath(); g.moveTo(-104, -26); g.bezierCurveTo(-104, -150, 88, -150, 88, -26); g.closePath(); }; d(); fill("#B8672A"); clip(d, () => [[-60, -56], [-6, -56], [48, -56], [-34, -96], [20, -96]].forEach(([p, q]) => ell(p, q, 23, 17, "#D98B45"))); rect(-112, -36, 208, 16, "#8A4A1C", 8); }, { s });
  const bowl = (x, y, s, t, o = {}) => at2(x, y, () => { ell(0, 2, 90, 10, "rgba(16,8,48,.32)"); circ(0, -96, 100, "rgba(214,245,255,.42)"); clip(() => { g.beginPath(); g.arc(0, -96, 92, 0, TAU); }, () => { rect(-100, -128, 200, 140, "#4FB9F0"); rect(-100, -128, 200, 8, "#BDEBFF"); rect(-100, -22, 200, 30, C.yelL); at2(16 * Math.sin(t * 1.4), -70, () => { poly([[-34, 0], [-70, -26 + 6 * Math.sin(t * 9)], [-70, 26 - 6 * Math.sin(t * 9)]], C.coralS); ell(0, 0, 44, 30, C.coral); eye(16, -6, 12, { look: [0.4, 0], shock: 0, lid: 0, blink: 0, ...o }, C.coral); }); }); rect(-62, -198, 124, 14, "#E9FAFF", 7); g.beginPath(); g.arc(0, -96, 78, 3.6, 4.4); g.lineWidth = 9; g.strokeStyle = "rgba(255,255,255,.75)"; g.lineCap = "round"; g.stroke(); }, { s });
  const face = (x, y, r, gap, t, sd, o) => { const c = mod(t + sd, 2.7), b = { look: [0, 0], shock: 0, lid: 0.08, ...o }; b.blink = b.shock > 0.3 ? 0 : c < 0.14 ? Math.sin((c / 0.14) * Math.PI) : 0; eye(x - gap, y, r, b, o.body); eye(x + gap, y, r, b, o.body); g.beginPath(); g.arc(x, y + r * 1.3, r * 0.6, 0.3, Math.PI - 0.3); g.lineWidth = r * 0.24; g.strokeStyle = C.ink; g.lineCap = "round"; g.stroke(); };
  const sofa = (x, y, s, c, d, l) => at2(x, y, () => { [-76, 76].forEach((q) => rect(q - 7, -16, 14, 16, "#7A3B12", 3)); rect(-88, -112, 176, 84, d, 24); rect(-94, -64, 188, 50, c, 16); rect(-104, -84, 34, 72, d, 16); rect(70, -84, 34, 72, d, 16); rect(-66, -74, 64, 26, l, 10); rect(2, -74, 64, 26, l, 10); }, { s });
  // the homes below: other people's pets, dimmed so captions and small print stay readable
  const ZOO = [["cat", GREY], ["rabbit", SNOW], ["bowl"], ["hamster", HAM], ["cat", ["#5B4A8A", "#3C2F66"]], ["tortoise"], ["cat", SNOW], ["bowl"], ["rabbit", HAM]];
  const under = (c, t, homes = true) => { const b = mix(c, C.ink, 0.6); rect(-20, FL + 84, W + 40, H, b); rect(-20, FL + 84, W + 40, 12, mix(c, C.ink, 0.2)); [[1142, 9, 0.46], [1168, 9, 0.46], [1250, 20, 0.4], [1290, 12, 0.46]].forEach(([y, h, k]) => { rect(-20, y, W + 40, h, mix(c, C.ink, k)); for (let i = 0; i < 6; i++) rect(70 + i * 188 + (y % 3) * 24, y - 5, 16, h + 10, mix(c, C.ink, k - 0.14), 4); }); if (homes) below(c, t); };
  const below = (c, t) => { g.save(); g.globalAlpha *= 0.7; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const x = 180 + i * 360, y = 1520 + j * 214, q = j * 3 + i, w = mix(PAINT[(q * 2 + j) % 5], c, 0.52); rect(x - 172, y - 192, 344, 192, w, 10); rect(x - 172, y - 14, 344, 14, mix(w, C.ink, 0.3)); rect(x - 146, y - 160, 84, 92, mix("#BDEBFF", w, 0.35), 8); rect(x - 107, y - 160, 6, 92, w); rect(x - 146, y - 117, 84, 6, w); line([[x + 86, y - 192], [x + 86, y - 158]], mix(w, C.ink, 0.4), 4); poly([[x + 64, y - 134], [x + 108, y - 134], [x + 96, y - 160], [x + 76, y - 160]], mix(C.yel, w, 0.15)); const [k, cc] = ZOO[q]; g.save(); g.globalAlpha *= 0.85; if (k === "bowl") bowl(x + 34, y - 8, 0.52, t + q); else if (k === "tortoise") tortoise(x + 20, y - 8, 0.62, t + q); else critter(k, x + 40, y - 8, 0.48, t, { c: cc, sd: q * 0.7, o: { look: [Math.sin(t * 0.8 + q) * 0.8, -0.3] } }); g.restore(); } g.restore(); };
  const strip = (c, x0 = -20, w = W + 40) => { rect(x0, FL, w, 84, c); clip(() => { g.beginPath(); g.rect(x0, FL, w, 84); }, () => { for (let i = -9; i <= 9; i++) line([[540 + i * 110, FL], [540 + i * 150, FL + 90]], "rgba(255,255,255,.1)", 4); line([[x0, FL + 34], [x0 + w, FL + 34]], "rgba(255,255,255,.1)", 4); }); rect(x0, FL, w, 9, "rgba(255,255,255,.25)"); };
  const wall = ([w, l, f], t, homes) => { rect(-20, -20, W + 40, FL + 30, w); halo(540, 760, [980, 760, 540, 350], [0.12, 0.28, 0.46, 0.66].map((q) => mix(w, l, q))); rect(-20, FL - 26, W + 40, 26, mix(w, C.ink, 0.35)); under(f, t, homes); strip(f); };
  const doorIn = (x, open, inside) => { const w = 210, h = 440; rect(x - w / 2 - 20, FL - h - 20, w + 40, h + 20, "#F3DFC2", 10); if (open > 0.01) clip(() => { g.beginPath(); g.rect(x - w / 2, FL - h, w, h); }, () => { rect(x - w / 2, FL - h, w, h, "#FFC876"); glow(x, FL - h * 0.6, w, "#FFF3C4", 0.8); if (inside) inside(); }); const e = x - w / 2 + w * (1 - open * 0.84), k = open * 30; poly([[x - w / 2, FL - h], [e, FL - h - k * 0.5], [e, FL + k], [x - w / 2, FL]], open > 0.5 ? "#C99A5B" : "#E9B872"); if (open < 0.5) { rect(x - w / 2 + 26, FL - h + 30, (w - 52) * (1 - open), h * 0.36, "#D9A45C", 10); rect(x - w / 2 + 26, FL - h * 0.5, (w - 52) * (1 - open), h * 0.36, "#D9A45C", 10); } circ(e - 22 * (1 - open * 0.5), FL - h * 0.46, 11, C.yelS); };
  const windowIn = (x, y, w, h, sky, moon) => { rect(x - w / 2 - 12, y - h / 2 - 12, w + 24, h + 24, "#FFF6E3", 12); clip(() => box(x - w / 2, y - h / 2, w, h, 6), () => { rect(x - w / 2, y - h / 2, w, h, sky); circ(x + w * 0.24, y - h * 0.2, 24, moon); [[-0.42, 0.5, 40], [-0.18, 0.3, 54], [0.1, 0.42, 38], [0.32, 0.26, 50]].forEach(([p, q, z]) => rect(x + p * w, y + h / 2 - q * h, z, q * h, mix(sky, C.ink, 0.35))); }); rect(x - 4, y - h / 2, 8, h, "#FFF6E3"); rect(x - w / 2 - 22, y + h / 2 + 8, w + 44, 16, "#EFD9BD", 6); };
  const suitcase = (x, y, s, k) => at2(x, y, () => { ell(0, 2, 84, 9, "rgba(16,8,48,.32)"); g.beginPath(); g.roundRect(-26, -142, 52, 40, 12); g.lineWidth = 11; g.strokeStyle = "#7A3B12"; g.stroke(); rect(-78, -118, 156, 116, C.coralS, 16); rect(-78, -118, 156, 104, C.coral, 16); rect(-54, -118, 14, 104, C.yel); rect(40, -118, 14, 104, C.yel); paw(0, -64, 0.62, "#FFF6E3"); }, { s: s * k });
  const letter = (x, y, s, t, { r = 0, stamp = 1 } = {}) => at2(x, y, () => { rect(-168, -212, 352, 452, "rgba(16,8,48,.38)", 16); rect(-176, -224, 352, 452, "#FFFDF6", 16); rect(-176, -224, 352, 84, C.navy, 16); rect(-176, -164, 352, 24, C.navy); text("NOTICE", 0, -164, 52, "#FFF6E3"); rect(-66, -122, 132, 132, "#FFE1D6", 14); clip(() => box(-66, -122, 132, 132, 14), () => critter("cat", 0, 104, 0.78, 1.0, { sh: 0, o: { look: [0, 0.1], lid: 0.3 } })); [0, 1].forEach((i) => rect(-138, 34 + i * 30, 276 - i * 80, 14, "#DCD6F0", 7)); if (stamp > 0) at2(0, 158, () => { box(-146, -50, 292, 94, 16); g.lineWidth = 11; g.strokeStyle = C.coral; g.stroke(); text("3 DAYS", 0, 22, 68, C.coral); }, { s: stamp * (1 + 0.6 * (1 - Math.min(1, stamp))), r: -0.07 }); }, { s, r });

  // ---------- 1 and 2. the cat with a clock on its collar, then the letter ----------
  const CX = 690, CY = FL + 44, PULL = at("vo02", 0), MOVE = at("vo02", 3), LET = at("vo02", 10), RING = at("vo01", 3);
  const living = (t, op, homes) => { wall(TEAL, t, homes); windowIn(392, 650, 160, 240, "#1B4F92", "#FFF3C4"); doorIn(158, op); sofa(890, FL, 1.7, C.coral, C.coralS, C.coralL); ell(CX - 30, FL + 48, 300, 26, "rgba(255,255,255,.13)"); };
  function door1(t) { // time below zero runs into the first frame
    const run = t < 0, k = run ? pr(t, -0.8, 0.76, E.io) : 1 - pr(t, PULL - 0.14, 0.8, E.io), z = lerp(1, 2.35 + (run ? 0 : 0.05 * t), k), ring = hit(t, RING, 0.7), late = t > PULL;
    const sl = pr(t, LET - 0.62, 0.3, E.out), up = pr(t, LET - 0.32, 0.45, E.back), suit = pr(t, MOVE - 0.05, 0.3, E.back);
    g.save(); g.translate(lerp(CX, 540, k), CY + 178 * k); g.scale(z, z); g.translate(-CX, -CY);
    living(t, 0, false);
    const fr = run && t < -0.62, look = run ? (t < -1.5 ? [0, 0] : [0.1, 0.9]) : late ? (t > LET - 0.6 ? [-0.9, -0.2 + 0.5 * (1 - up)] : t > MOVE - 0.1 ? [-0.9, 0.7] : [-0.2, -0.1]) : t < RING ? [0.25 * Math.sin(t * 5), 0.95] : [0, 0.1];
    const fl = run ? clamp((t + 0.62) / 0.3) : 1, sq = run ? Math.cos(Math.PI * fl) : 1; // the heart flips to three days
    critter("cat", CX, CY, 1.12, t, { o: { look, shock: Math.max(late ? 0.55 * hit(t, MOVE, 1.4) + 0.7 * hit(t, LET, 1.6) : 0, ring), lid: run && t < -1.5 ? 0.62 : t < RING && !run ? 0.12 : 0, open: ring > 0.25 ? 0.75 : 0 }, r: 0.02 * Math.sin(t * 60) * ring, ck: [fr || (run && sq > 0) ? "" : 3, run ? 0 : clamp((Math.floor(t * 2) + pr(t % 0.5, 0, 0.14)) / 16), { r: 0.13 * Math.sin(t * 70) * ring, flip: run ? Math.max(0.06, Math.abs(sq)) : 1, hot: 0.35 }] });
    if (!run && suit > 0) suitcase(CX - 172, CY + 4, 1.0, suit);
    if (!run && sl > 0) { if (up <= 0) poly([[96 + 70 * sl, FL + 26], [230 + 110 * sl, FL + 26], [260 + 110 * sl, FL + 56], [110 + 70 * sl, FL + 56]], "#FFFDF6"); else letter(lerp(250, 250, up), lerp(FL, 768, up), lerp(0.2, 1, up), t, { r: -0.05 + 0.3 * (1 - up), stamp: pr(t, LET + 0.28, 0.2, E.back) }); }
    g.restore(); below(TEAL[2], t);
    if (ring > 0.02) [0, 1, 2].forEach((i) => { const q = clamp((t - RING - i * 0.09) / 0.5); if (q > 0 && q < 1) { g.beginPath(); g.arc(540, CY + 178 - 90 * 0.86 * 1.12 * 2.35 - 36, 120 + 330 * q, 0, TAU); g.lineWidth = 14 * (1 - q); g.strokeStyle = `rgba(255,224,138,${0.75 * (1 - q)})`; g.stroke(); } });
  }

  // ---------- 3. not "no pets", but "not this pet" ----------
  const TW = at("vo03", 3), NEV = at("vo03", 6), NOP = at("vo03", 8), SAYS = at("vo03", 10), NOTW = at("vo03", 12), THIS = at("vo03", 13);
  function twist(t) {
    wall(PLUM, t); const go = pr(t, SAYS - 0.12, 0.42, E.io), spin = pr(t, TW - 0.1, 0.7, E.io), drop = clamp((t - NOP + 0.02) / 0.75), ok = drop > 0 ? 1 : 0, sk = 0.03 * Math.sin(t * 50) * hit(t, NEV, 0.5), y = 760 - 900 * go;
    line([[540, -40], [540, y - 190]], "#CFC9EE", 9);
    if (go < 1) at2(540, y, () => { circ(0, 10, 226, "rgba(16,8,48,.35)"); circ(0, 0, 222, mix(C.coral, C.mint, pr(t, NOP + 0.05, 0.3))); circ(0, 0, 176, "#FFFDF6"); paw(0, 6, 2.5, C.ink); if (!ok) line([[-138, -138], [138, 138]], C.coral, 44); }, { sx: Math.max(0.05, Math.abs(Math.cos(spin * TAU))), sy: 1, r: sk });
    if (ok && drop < 1) at2(540 + 150 * drop, y + 60 * drop + 900 * drop * drop, () => line([[-138, -138], [138, 138]], C.coral, 44), { r: 2.2 * drop });
    if (go > 0) { const pt = pr(t, THIS - 0.12, 0.2, E.back), dk = pr(t, NOTW - 0.05, 0.25);
      const row = [[118, "rabbit", SNOW, 0.86], [318, "bowl", 0, 0.9], [540, "cat", GIN, 1.18], [794, "hamster", HAM, 0.8], [950, "tortoise", 0, 0.7]];
      const draw = (hero) => row.forEach(([x, k, c, s], i) => { if ((i === 2) !== hero) return; const u = pr(t, SAYS - 0.05 + i * 0.06, 0.4, E.back), yy = FL + 50 + 420 * (1 - u), lk = t > THIS - 0.1 ? [Math.sign(540 - x) * 0.95, 0] : [0.4 * Math.sin(t * 2 + i), 0]; if (k === "bowl") bowl(x, yy, s, t, { look: lk }); else if (k === "tortoise") tortoise(x, yy, s, t, { look: lk }); else critter(k, x, yy, s, t, { c, sd: i, o: i === 2 ? { look: t > THIS ? [0.7 * Math.sin((t - THIS) * 9), -0.5] : [0, 0], shock: hit(t, THIS, 1.4) } : { look: lk }, bow: i === 2 }); });
      draw(false); if (dk > 0) { g.save(); g.globalAlpha *= 0.62 * dk; g.fillStyle = "#170B3D"; g.fillRect(-20, -20, W + 40, FL + 114); g.restore(); g.save(); g.globalAlpha *= 0.5 * dk; poly([[500, -20], [580, -20], [760, FL + 60], [320, FL + 60]], "#FFF3C4"); ell(540, FL + 56, 220, 22, "#FFF3C4"); g.restore(); } draw(true);
      if (pt > 0) at2(540, lerp(300, 592, pt) + 10 * Math.sin(t * 9), () => { poly([[-34, -92], [34, -92], [34, -22], [76, -22], [0, 56], [-76, -22], [-34, -22]], "#8E2340"); poly([[-34, -100], [34, -100], [34, -30], [76, -30], [0, 48], [-76, -30], [-34, -30]], C.coral); }, { s: 0.95 }); }
  }

  // ---------- 4. loud, biting, illegal ----------
  const UP = at("vo04", 3), EVR = at("vo04", 4), BIT = at("vo04", 9), ILL = at("vo04", 13);
  const note8 = (x, y, s, c, r) => at2(x, y, () => { ell(-10, 0, 15, 11, c, -0.3); line([[3, -2], [3, -52]], c, 6); line([[3, -52], [24, -40]], c, 8); }, { s, r });
  function loud(t) {
    rect(-20, -20, W + 40, H, NIGHT[0]); for (let i = 0; i < 26; i++) circ(rnd(i) * W, 60 + rnd(i + 40) * 420, 2 + 2 * rnd(i + 9), "rgba(255,246,227,.7)"); glow(540, 700, 480, "#FFF3C4", 0.35); circ(540, 700, 196, "#FFF3C4"); circ(478, 640, 26, "#F4DFA0"); circ(610, 760, 34, "#F4DFA0"); circ(600, 610, 16, "#F4DFA0");
    [[-30, 330], [750, 360]].forEach(([x, w]) => { rect(x, 480, w, FL - 470, NIGHT[1]); rect(x, 480, w, 14, mix(NIGHT[1], "#FFFFFF", 0.25)); });
    [[172, 640, "hornbill", 1, 0], [908, 640, "king", -1, 1], [172, 872, "king", 1, 2], [908, 872, "goose", -1, 3]].forEach(([x, y, k, f, i]) => { const on = t > EVR - 0.05 + i * 0.13 ? 1 : 0, j = pr(t, EVR - 0.05 + i * 0.13, 0.25, E.back); rect(x - 112, y - 100, 224, 196, "#141244", 10); rect(x - 102, y - 90, 204, 176, on ? "#FFC876" : "#0E0C38", 6); if (on) { glow(x, y, 170, "#FFE08A", 0.4); clip(() => box(x - 102, y - 90, 204, 176, 6), () => bird(k, x - 14 * f, y + { goose: 178, king: 112, hornbill: 142 }[k] + 60 * (1 - j), { t: t + i, s: k === "king" ? 1.5 : 1.25, f, lid: 0.45, look: [0.8, 0.4], open: 0.4 + 0.4 * Math.sin(t * 16 + i), w: 0.4 + 0.5 * Math.sin(t * 15 + i * 2), legs: false })); } rect(x - 118, y + 88, 236, 14, mix(NIGHT[1], "#FFFFFF", 0.3), 6); });
    under(NIGHT[2], t); rect(-20, FL, W + 40, 84, NIGHT[2]); rect(330, FL - 6, 420, 24, "#F3DFC2", 8); rect(-20, FL + 18, W + 40, 10, "rgba(255,255,255,.12)");
    const h = t > UP - 0.25 ? 0.65 + 0.35 * Math.sin(t * 11) : pr(t, Z.loud[0] + 0.2, 0.3) * 0.3; critter("cat", 540, FL - 4, 1.32, t, { o: { lid: 0.92, open: h, look: [0, -1] }, r: 0.04 * Math.sin(t * 6), bow: 1, sh: 0 });
    for (let i = 0; i < 4; i++) { const q = mod(t * 0.9 + i * 0.25, 1); if (t > UP - 0.2) { g.save(); g.globalAlpha *= Math.sin(q * Math.PI) * 0.7; g.beginPath(); g.arc(540, 820, 120 + q * 300, -0.7, 0.35); g.moveTo(540 + (120 + q * 300) * Math.cos(Math.PI - 0.35), 820 + (120 + q * 300) * Math.sin(Math.PI - 0.35)); g.arc(540, 820, 120 + q * 300, Math.PI - 0.35, Math.PI + 0.7); g.lineWidth = 11; g.strokeStyle = C.yel; g.stroke(); g.restore(); const s = i % 2 ? 1 : -1; note8(540 + s * (110 + q * 170), 720 - q * 170 + i * 14, 1.3 * Math.sin(q * Math.PI), [C.coral, C.mint, "#7FD8FF", C.yel][i], 0.3 * Math.sin(t * 5 + i)); } }
  }
  function bite(t) {
    rect(-20, -20, W + 40, FL + 30, "#C2497F"); for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) rect(-14 + i * 124, 6 + j * 116, 116, 108, (i + j) % 2 ? "#DB6A99" : "#D55F92", 8); halo(540, 760, [470], ["rgba(255,255,255,.12)"]); rect(-20, FL - 26, W + 40, 26, "#B8487A"); under("#7E2A5E", t); strip("#9E3A73");
    const k = t < BIT - 0.02 ? pr(t, Z.bite[0] + 0.25, 0.45, E.io) : 0, snap = hit(t, BIT, 0.5), jy = 14 * snap, bob = 6 * Math.sin(t * 3);
    rect(900, 560, 26, 190, "#CFC9EE", 12); rect(812, 560, 114, 26, "#CFC9EE", 12); circ(824, 604, 9, "#7FD8FF");
    // duck, then not duck
    const du = clamp((t - BIT) / 0.6); if (t < BIT) at2(800, 796 + bob, () => { ell(0, 0, 52, 34, C.yel); poly([[-40, -8], [-72, -30], [-44, 12]], C.yelS); circ(26, -38, 27, C.yel); poly([[48, -44], [78, -34], [48, -26]], C.bill); circ(34, -44, 5, C.ink); });
    // the crocodile
    at2(330 + 70 * k + 60 * snap, 776 + bob + jy, () => { const op = 0.62 * k; ell(-70, 20, 150, 90, C.mintS); at2(-10, 8, () => { g.beginPath(); g.moveTo(-60, -10); g.lineTo(300, 2); g.quadraticCurveTo(336, 10, 300, 32); g.lineTo(-40, 50); g.closePath(); fill("#178A6B"); for (let i = 0; i < 7; i++) poly([[96 + i * 30, 2], [120 + i * 30, 3], [108 + i * 30, -20]], "#FFF"); }, { r: op * 0.45 });
      at2(-10, -4, () => { g.beginPath(); g.moveTo(-120, 30); g.bezierCurveTo(-150, -70, -60, -104, 10, -76); g.bezierCurveTo(80, -48, 200, -50, 300, -34); g.quadraticCurveTo(344, -22, 318, 6); g.lineTo(-30, 14); g.closePath(); fill(C.mint); circ(298, -30, 15, C.mint); circ(300, -33, 5, C.ink); for (let i = 0; i < 7; i++) poly([[84 + i * 32, 6], [108 + i * 32, 5], [96 + i * 32, 30]], "#FFF"); circ(20, -78, 38, C.mint); eye(24, -80, 27, { look: [0.8, 0.3], shock: k * 0.6, lid: t > BIT ? 0.55 : 0.1, blink: 0 }, C.mintS); at2(-62, -72, () => { g.beginPath(); g.arc(0, 0, 74, Math.PI * 0.95, Math.PI * 1.98); g.closePath(); fill(C.coral); [[-34, -30], [6, -46], [34, -18], [-6, -14]].forEach(([p, q]) => circ(p, q, 9, "#FFF6E3")); rect(-80, -10, 156, 20, C.coralL, 10); }, { r: -0.16 }); }, { r: -op });
    }, { s: 1.22 });
    if (du > 0 && du < 1) for (let i = 0; i < 8; i++) { const a = -2.7 + i * 0.34; ell(780 + Math.cos(a) * 220 * E.out(du), 790 + Math.sin(a) * 200 * E.out(du) + 160 * du * du, 13, 6, i % 2 ? C.yel : "#FFF", a + du * 6); }
    g.beginPath(); g.moveTo(170, 850); g.lineTo(910, 850); g.bezierCurveTo(900, 1000, 850, 1040, 760, 1040); g.lineTo(320, 1040); g.bezierCurveTo(230, 1040, 180, 1000, 170, 850); fill("#FFFDF6"); g.save(); g.globalAlpha *= 0.5; ell(300, 960, 26, 60, "#E4DCF7", 0.2); g.restore(); [330, 750].forEach((x) => ell(x, 1050, 34, 20, C.yelS)); rect(146, 832, 788, 34, "#FFFFFF", 17); rect(146, 852, 788, 14, "#D9D0EE", 7);
    for (let i = 0; i < 11; i++) circ(200 + i * 68, 836 + 6 * Math.sin(t * 2 + i * 1.7), 30 + 12 * rnd(i + 3), i % 3 ? "#FFFFFF" : "#F1ECFF");
  }
  function wild(t) {
    wall(SKY, t); windowIn(540, 620, 700, 230, "#8EE3D6", "#FFF3C4"); sofa(540, FL + 16, 3.5, C.yel, C.yelS, C.yelL); const dn = pr(t, ILL - 0.06, 0.24, E.back), al = t > ILL ? 0.5 + 0.5 * Math.sin((t - ILL) * 17) : 0;
    critter("tiger", 540, FL - 74, 1.46, t, { c: TIG, bow: 1, o: { look: t > ILL ? [0.8 * Math.sin((t - ILL) * 7), 0.1] : [0.5 * Math.sin(t * 4), 0], shock: hit(t, ILL, 0.9), open: 0 }, sh: 0 });
    // a cat mask on a stick
    at2(540 + 20 * dn, lerp(FL - 74 - 186 * 1.46, FL - 40, dn), () => { line([[0, 40], [30, 250]], "#C4723A", 15); [-1, 1].forEach((q) => { poly([[q * 118, -40], [q * 104, -146], [q * 22, -96]], GREY[0]); poly([[q * 98, -58], [q * 94, -118], [q * 44, -90]], "#FFB3C1"); }); ell(0, 0, 126, 104, "#FFFDF6"); ell(0, 0, 118, 96, GREY[0]); ell(0, 44, 60, 36, "#FFF3E0"); [-1, 1].forEach((q) => { circ(q * 48, -12, 24, C.ink); circ(q * 48 + 7, -20, 8, "#FFF"); line([[q * 58, 34], [q * 132, 26]], C.ink, 4); line([[q * 58, 48], [q * 130, 56]], C.ink, 4); }); poly([[-13, 12], [13, 12], [0, 28]], "#E8637A"); [-1, 1].forEach((q) => { g.beginPath(); g.arc(q * 12, 32, 12, 0.1, Math.PI - 0.1); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke(); }); }, { r: 0.05 * Math.sin(t * 5) + 0.45 * dn, s: 1.04 });
    if (dn < 0.9) tag("MEOW", 846, 640, 60, "#FFFDF6", C.ink, { s: pr(t, Z.wild[0] + 0.3, 0.25, E.back) * (1 - dn), r: 0.08 });
    if (al > 0) { glow(0, 640, 620, "#FF4A4A", 0.75 * al); glow(W, 640, 620, "#4A7BFF", 0.75 * (1 - al)); }
  }

  // ---------- 5. ignore the letter and they can remove it, and send the bill ----------
  const IGN = at("vo05", 0), THEY = at("vo05", 4), REM = at("vo05", 6), SELF = at("vo05", 8), SEND = at("vo05", 10), BILL = at("vo05", 13);
  const cap = (x, y, s, f) => at2(x, y, () => { g.beginPath(); g.moveTo(-6, -192); g.quadraticCurveTo(-6, -232, 32, -232); g.quadraticCurveTo(64, -230, 64, -196); g.closePath(); fill(C.navy); rect(-8, -202, 98, 14, C.ink, 7); circ(38, -213, 8, C.yel); }, { sx: s * f, sy: s });
  const crate = (x, y, s, fn) => at2(x, y, () => { ell(0, 2, 190, 13, "rgba(16,8,48,.34)"); rect(-172, -300, 344, 300, "#23135C", 26); clip(() => box(-160, -290, 320, 282, 18), fn); [-120, -72, -24, 24, 72, 120].forEach((q) => rect(q - 7, -262, 14, 232, "#CFC9EE", 6)); g.beginPath(); g.roundRect(-172, -300, 344, 300, 26); g.lineWidth = 24; g.strokeStyle = C.mint; g.stroke(); rect(-184, -44, 368, 44, C.mintS, 14); g.beginPath(); g.roundRect(-60, -352, 120, 60, 22); g.lineWidth = 18; g.strokeStyle = C.mintS; g.stroke(); }, { s });
  function away(t) {
    const op = pr(t, THEY - 0.1, 0.22, E.back), fall = pr(t, REM - 0.28, 0.28, E.in), bang = hit(t, REM, 0.45), out = pr(t, SELF + 0.05, 0.85, E.io), pay = pr(t, SEND - 0.05, 0.3), dayn = t < IGN + 0.35 ? 2 : t < THEY - 0.25 ? 1 : 0, ox = -1000 * out, sk = 6 * bang * Math.sin(t * 70);
    g.save(); g.translate(sk, 0); living(t, op);
    const cat = () => critter("cat", 0, 0, 1.12, t, { sy: t < REM ? 0.9 : 1, o: { lid: t < THEY ? 0.95 : 0.35, look: t < REM ? [-0.9, 0] : [0.5, 0], shock: hit(t, THEY, 0.6) }, sh: 0, ck: [dayn, 0.3 + 0.7 * (t < THEY ? mod(t * 1.4, 1) : 1), { hot: dayn ? 0.4 : 1, r: dayn ? 0 : 0.14 * Math.sin(t * 60) * hit(t, THEY - 0.25, 0.8) }] });
    if (out <= 0) at2(556, FL + 52, () => { poly([[-190, -16], [150, -20], [186, 8], [-170, 14]], "#FFFDF6"); poly([[-190, -16], [-60, -18], [-52, 10], [-170, 14]], C.navy); });
    if (fall < 1) at2(556, FL + 44, cat); else crate(556 + ox, FL + 54 - 12 * Math.abs(Math.sin(out * 24)) * (out < 1 ? 1 : 0), 1 + 0.03 * bang, () => at2(0, -6, cat, { s: 0.98 }));
    if (fall > 0 && fall < 1) crate(556, lerp(180, FL + 54, fall), 1, () => {});
    if (t < THEY) [0, 1, 2].forEach((i) => { const q = mod(t * 0.6 + i / 3, 1); at2(646 + q * 80, 700 - q * 140, () => text("z", 0, 0, 74, "#E9FBFF"), { s: Math.sin(q * Math.PI), r: 0.2 }); });
    const gx = lerp(158, 318, pr(t, THEY, 0.35, E.out)) + ox * 1.02; if (op > 0.1 && gx > -400) { const air = Math.abs(Math.sin(t * 14)) * (out > 0 ? 14 : 0), f = out > 0 ? -1 : 1; bird("goose", gx, FL + 52, { t, s: 1.62, f, look: [0.8, 0], air, w: 0.4, lid: 0.25, open: t < REM + 0.2 ? 0.5 : 0.1 }); at2(gx, FL + 52 - air, () => cap(0, 0, 1.62, f)); }
    bird("hornbill", 944, FL + 50, { t, s: 1.55, f: -1, look: [0.8, pay > 0 ? -0.7 : 0], shock: Math.max(hit(t, REM, 1.6), pay * 0.7, hit(t, THEY, 1)), open: t > REM - 0.05 ? 0.6 : 0.1, w: t > REM ? 0.3 + 0.4 * Math.sin(t * 16) : 1.9 });
    g.restore();
    if (pay > 0) { const L = lerp(60, 540, pr(t, SEND, 0.75, E.io)), sw = 0.02 * Math.sin(t * 3); at2(430, 530, () => { rect(-170, 6, 356, L, "rgba(16,8,48,.35)", 6); poly([[-178, 0], [178, 0], [178, L], ...Array.from({ length: 13 }, (_, i) => [178 - (i + 0.5) * (356 / 13), L + (i % 2 ? 0 : 20)]), [-178, L]], "#FFFDF6"); clip(() => { g.beginPath(); g.rect(-178, 0, 356, L); }, () => { text("BILL", 0, 84, 84, C.ink); for (let i = 0; i < 6; i++) { rect(-140, 116 + i * 41, 150 - (i % 3) * 26, 16, "#DCD6F0", 8); rect(82, 116 + i * 41, 58, 16, "#FFC2B8", 8); } line([[-140, 368], [140, 368]], "#B9B0DC", 5); }); rect(-196, -20, 392, 40, C.coralS, 20); rect(-196, -26, 392, 36, C.coral, 18); const st = pr(t, BILL - 0.05, 0.22, E.back); at2(0, 446, () => { box(-128, -56, 256, 104, 18); g.lineWidth = 12; g.strokeStyle = C.coral; g.stroke(); text("YOURS", 0, 24, 70, C.coral); }, { s: st > 0 ? st * (1 + 0.6 * (1 - Math.min(1, st))) : 0, r: -0.08 }); }, { r: sw, s: pay }); }
  }

  // ---------- 6. the building adds its own rules, by vote ----------
  const ADD = at("vo06", 4), RUL = at("vo06", 8), NEI = at("vo06", 10), VOT = at("vo06", 11);
  function vote(t) {
    rect(-20, -20, W + 40, H, SKY[1]); [[150, 560, 1], [900, 520, 0.8]].forEach(([x, y, s]) => at2(x + 14 * Math.sin(t * 0.7 + x), y, () => { circ(0, 0, 60, "#BFE0FF"); circ(60, 14, 46, "#BFE0FF"); circ(-58, 16, 42, "#BFE0FF"); }, { s }));
    rect(110, 500, 860, FL - 480, "#FFE3B8"); rect(90, 484, 900, 30, C.coral, 12); rect(110, 514, 860, 10, "rgba(27,17,71,.14)"); under("#B4682F", t); strip("#C98A2E");
    const WHO = ["goose", "king", "hornbill", "king", "goose", "hornbill"], YES = [1, 0, 1, 1, 0, 1];
    [0, 1, 2, 3, 4, 5].forEach((i) => { const x = 250 + (i % 3) * 290, y = i < 3 ? 640 : 864, j = pr(t, NEI - 0.1 + i * 0.05, 0.3, E.back), v = pr(t, VOT - 0.06 + (i % 4) * 0.07, 0.28, E.back); rect(x - 118, y - 92, 236, 186, "#E8B878", 12); rect(x - 106, y - 80, 212, 164, j > 0 ? "#2E3C9E" : "#5B79C9", 8); clip(() => box(x - 106, y - 80, 212, 164, 8), () => bird(WHO[i], x - 58, y + { goose: 176, king: 98, hornbill: 142 }[WHO[i]] + 70 * (1 - j), { t: t + i, s: 1.15, look: [0.6, -0.4], open: v > 0.5 ? 0.4 + 0.3 * Math.sin(t * 12 + i) : 0, legs: false, w: v > 0 ? 0.2 : 1.9 })); rect(x - 126, y + 84, 252, 18, C.coral, 8);
      if (v > 0) at2(x + 66, y + 82, () => { rect(-7, -40, 14, 50, "#7A3B12", 6); circ(0, -62, 48, "rgba(27,17,71,.3)"); circ(0, -68, 48, YES[i] ? C.mint : C.coral); circ(0, -68, 39, "#FFFDF6"); paw(0, -70, 0.66, YES[i] ? C.mintS : C.coralS); if (!YES[i]) line([[-26, -94], [26, -42]], C.coral, 10); }, { sx: v, sy: v, r: 0.12 * Math.sin(t * 9 + i) }); });
    // two rule books: the law, and on top of it the house rules
    const sl = pr(t, ADD - 0.32, 0.32, E.in), h = hit(t, ADD, 0.45), gone = pr(t, NEI - 0.32, 0.4, E.in), bk = (y, c, d, s, w, pw) => { rect(540 - w / 2 + 8, y + 10, w, 116, "rgba(16,8,48,.3)", 16); rect(540 - w / 2, y, w, 116, d, 16); rect(540 - w / 2 + 14, y + 74, w - 20, 28, "#FFFDF6", 6); rect(540 - w / 2, y, w, 78, c, 16); text(s, 540 - (pw ? 34 : 0), y + 60, 58, "#FFF6E3"); if (pw) paw(540 + w / 2 - 66, y + 38, 0.62, C.yel); };
    if (gone < 1) { g.save(); g.translate(0, 520 * gone); g.globalAlpha *= 0.66 * (1 - gone); g.fillStyle = "#170B3D"; g.fillRect(-20, -540, W + 40, FL + 634); g.restore(); g.save(); g.translate(0, 700 * gone); at2(540, FL + 60, () => { g.translate(-540, -(FL + 60)); bk(FL - 60, C.navyL, C.navyS, "THE LAW", 560, 0); if (sl > 0) { g.save(); g.translate(0, lerp(-900, 0, sl)); bk(FL - 180, C.coral, C.coralS, "HOUSE RULES", 600, 1); g.restore(); } }, { s: 1.12, sy: 1.12 * (1 - 0.07 * h) }); const pb = pr(t, at("vo06", 7) - 0.05, 0.3, E.back); if (pb > 0) critter("cat", 540, FL - 202, 0.98 * pb, t, { bow: 1, o: { look: [0, 0.9], lid: 0.1 } }); g.restore(); }
  }

  // ---------- 7. before you buy: do not just ask, read ----------
  const ASK = at("vo07", 6), OKQ = at("vo07", 9), RD = at("vo07", 12), HR = at("vo07", 14);
  const bubble = (x, y, w, h, s, c, fn, side) => at2(x, y, () => { poly([[side * 30, h / 2 - 6], [side * 92, h / 2 - 6], [side * 96, h / 2 + 52]], c); rect(-w / 2, -h / 2, w, h, c, 40); fn(); }, { s });
  function buy(t) {
    wall(["#D9632B", "#F7A04B", "#8A3A1C"], t); windowIn(540, 700, 380, 300, "#9BE7FF", "#FFF3C4"); rect(300, 520, 480, 18, "#7A3B12", 9); [[322, 1], [758, -1]].forEach(([x, q]) => poly([[x - 26 * q, 530], [x + 50 * q, 530], [x + 14 * q, 880], [x - 26 * q, 880]], C.yel));
    const j = pr(t, Z.buy[0] + 0.25, 0.45, E.back), a = pr(t, ASK + 0.18, 0.28, E.back), b = pr(t, OKQ - 0.02, 0.24, E.back);
    bird("king", lerp(-160, 206, j), FL + 50, { t, s: 2.05, look: [0.8, -0.1], open: t > ASK && t < OKQ + 0.4 ? 0.3 + 0.4 * Math.abs(Math.sin(t * 12)) : 0.05, w: a > 0 ? 0.3 : 1.9 }); bird("goose", lerp(1240, 846, j), FL + 50, { t, s: 1.62, f: -1, look: [0.8, 0], open: b > 0 ? 0.5 + 0.3 * Math.sin(t * 15) : 0.05, w: b > 0 ? 0.2 + 0.3 * Math.sin(t * 13) : 1.9, lid: b > 0 ? 0.35 : 0 });
    critter("cat", 548, FL + 56, 0.86, t, { bow: 1, o: { look: b > 0 ? [0.8, -0.4] : [-0.6, -0.3], lid: b > 0 ? 0.45 : 0 } });
    if (a > 0) bubble(300, 620, 270, 160, a, "#FFFDF6", () => { paw(-52, 4, 1.1, C.ink); text("?", 66, 44, 120, C.coral); }, -1);
    if (b > 0) bubble(776, 612, 300, 150, b * (1 + 0.04 * Math.sin(t * 16)), C.mint, () => text("SURE!", 0, 28, 82, "#0B4A3B"), 1);
  }
  function read(t) {
    wall(["#1D2A6E", "#3B52B8", "#141C52"], t); const u = pr(t, Z.read[0] + 0.12, 0.4, E.back), sc = clamp((t - RD) / 1.3), G = pr(t, at("vo07", 10) - 0.02, 0.35, E.back), row = Math.min(3, Math.floor(sc * 4.4));
    glow(540, 760, 520, "#FFE9B8", 0.4);
    critter("cat", 540, FL - 66 + 200 * (1 - u), 1.3, t, { glass: G, bow: 1, o: { look: [0.7 * Math.sin(t * 7), 0.95], lid: 0.12 } });
    at2(540, FL + 74 + 400 * (1 - u), () => { // the open book
      poly([[-424, -300], [424, -300], [448, 6], [-448, 6]], "#8E2340"); poly([[-408, -304], [0, -286], [0, -10], [-428, -10]], "#FFFDF6"); poly([[408, -304], [0, -286], [0, -10], [428, -10]], "#F6EFFF"); line([[0, -286], [0, -10]], "#CDBFEA", 6);
      text("HOUSE RULES", -212, -224, 50, C.ink); paw(-212, -112, 1.5, C.coral);
      [0, 1, 2, 3].forEach((i) => { const y = -252 + i * 62, on = sc > 0 && i <= row, w = [210, 170, 230, 150][i]; if (on && i === row && sc < 1) rect(30, y - 22, 370, 50, C.yelL, 12); rect(122, y - 6, w, 18, on ? "#8C7FC0" : "#DCD6F0", 9); circ(74, y + 3, 21, on ? (i === 1 ? C.coral : C.mint) : "#DCD6F0"); if (on) { if (i === 1) { line([[66, y - 5], [82, y + 11]], "#FFF", 6); line([[82, y - 5], [66, y + 11]], "#FFF", 6); } else line([[64, y + 3], [72, y + 11], [85, y - 5]], "#FFF", 6); } });
    });
    if (sc > 0) { const mx = lerp(600, 880, mod(sc * 4.4, 1)), my = FL + 74 - 250 + row * 62; at2(sc < 1 ? mx : 880, sc < 1 ? my : FL + 60, () => { line([[34, 34], [92, 92]], "#7A3B12", 22); circ(0, 0, 50, "rgba(190,240,255,.3)"); g.beginPath(); g.arc(0, 0, 50, 0, TAU); g.lineWidth = 13; g.strokeStyle = C.yel; g.stroke(); }, { s: pr(t, RD, 0.2, E.back) }); }
    if (t > HR) [[180, 620, 0], [900, 600, 0.2], [830, 760, 0.4]].forEach(([x, y, d]) => at2(x, y, () => poly([[0, -46], [9, -9], [46, 0], [9, 9], [0, 46], [-9, 9], [-46, 0], [-9, -9]], "#FFFBE6"), { s: Math.max(0, Math.sin((t - HR - d) * 5)) }));
  }

  // ---------- fixed on screen: titles, small print, the ask ----------
  function button(t) {
    const f = at("vo08", 0), n = at("vo08", 1), m = at("vo08", 2), tap = fin("vo08") + 0.04, gone = 1 - pr(t, F - 0.52, 0.2, E.in), k = pr(t, f - 0.05, 0.4, E.back) * gone, p1 = hit(t, tap, 0.35); if (k <= 0) return;
    at2(540, 331, () => { rect(-352, -62, 704, 142, "#8E2340", 44); at2(0, 12 * p1, () => { rect(-352, -74, 704, 138, C.coral, 44); rect(-328, -65, 656, 18, "rgba(255,255,255,.22)", 9); text("Follow senanghomes", 0, 20, 66, "#FFF", { sh: C.coralS }); }); }, { s: 0.88 * k * (1 + 0.04 * hit(t, n, 0.4)) });
    const q = pr(t, m - 0.05, 0.35, E.back) * gone; if (q > 0) at2(540, 426, () => text("for more information like this", 0, 12, 42, C.cream, { sh: C.ink }), { s: q });
  }
  function heads(t) {
    const fit = (s, z) => { g.font = `800 ${z}px Outfit`; return Math.min(z, (z * 800) / g.measureText(s).width); }, one = (a, b, s, size, c, sub, sc, { ss = 50, sa = a } = {}) => { if (t < a - 0.05 || t >= b) return; size = fit(s, size); if (sub) ss = fit(sub, ss); const k = a <= 0 ? 1 : pr(t, a - 0.05, 0.3, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in), u = a <= 0 ? 1 : pr(t, sa - 0.05, 0.3, E.back); at2(512, 322, () => text(s, 0, 28, size, c, { sh: C.ink }), { s: k * o }); if (sub && u > 0) at2(512, 446, () => text(sub, 0, 14, ss, sc, { sh: C.ink }), { s: u * o }); };
    const w = (v, i) => at(v, i) - 0.02, A = C.cream, Y = C.yel, R = "#FFB3AE", M = "#8CF2D0"; const T1 = ["YOUR PET HAS", 112, A, "THREE DAYS", Y, { ss: 118 }];
    if (t > F - 0.38) return one(F - 0.33, 99, ...T1);
    one(0, w("vo02", 0) - 0.02, ...T1);
    one(w("vo02", 0), w("vo02", 8) - 0.02, "THREE DAYS TO", 106, A, "MOVE OUT", Y, { ss: 116, sa: w("vo02", 3) }); one(w("vo02", 8), Z.twist[0] + 0.12, "ONCE THIS", 108, A, "LETTER COMES", Y, { ss: 108, sa: w("vo02", 10) });
    one(w("vo03", 1), w("vo03", 4) - 0.02, "HERE'S THE TWIST", 104, A); one(w("vo03", 4), w("vo03", 10) - 0.02, "THE LAW NEVER SAYS", 96, A, "NO PETS", M, { ss: 118, sa: w("vo03", 8) }); one(w("vo03", 10), Z.loud[0] + 0.12, "IT SAYS, NOT", 106, A, "THIS PET", Y, { ss: 118, sa: w("vo03", 13) });
    one(w("vo04", 1), Z.bite[0] + 0.1, "THE ONE THAT KEEPS", 96, A, "EVERYONE UP", Y, { ss: 112, sa: w("vo04", 4) }); one(w("vo04", 7), Z.wild[0] + 0.1, "THE ONE", 104, A, "THAT BITES", Y, { ss: 116, sa: w("vo04", 9) - 0.05 }); one(w("vo04", 11), Z.away[0] + 0.12, "THE ONE", 104, A, "THAT'S ILLEGAL", R, { ss: 112, sa: w("vo04", 13) });
    one(w("vo05", 0), w("vo05", 3) + 0.1, "IGNORE THE LETTER", 100, A); one(w("vo05", 4), w("vo05", 9) - 0.02, "THEY CAN", 108, A, "REMOVE IT", Y, { ss: 116, sa: w("vo05", 6) }); one(w("vo05", 9), Z.vote[0] + 0.12, "AND SEND YOU", 106, A, "THE BILL", R, { ss: 118, sa: w("vo05", 13) });
    one(w("vo06", 1), w("vo06", 9) - 0.02, "YOUR BUILDING CAN ADD", 92, A, "ITS OWN PET RULES", Y, { ss: 94, sa: w("vo06", 5) }); one(w("vo06", 9), Z.buy[0] + 0.12, "YOUR NEIGHBOURS", 100, A, "VOTE ON THEM", M, { ss: 106, sa: w("vo06", 11) });
    one(w("vo07", 1), w("vo07", 4) - 0.02, "BEFORE YOU BUY", 106, A); one(w("vo07", 4), w("vo07", 10) - 0.06, "DON'T JUST ASK", 104, A, "ARE PETS OKAY?", Y, { ss: 104, sa: w("vo07", 7) }); one(w("vo07", 10), Z.home[0] + 0.12, "ASK TO READ", 108, A, "THE HOUSE RULES", M, { ss: 100, sa: w("vo07", 14) });
  }
  const NOTES = [
    [0.25, Z.twist[0], ["Strata Management Regulations 2015, by-law 14.", "Strata homes in Peninsular Malaysia."]],
    [Z.twist[0] + 0.45, Z.loud[0], ["By-law 14(1): not \u201cany particular animal\u201d", "that may annoy or endanger the other owners."]],
    [Z.loud[0] + 0.45, Z.away[0], ["By-law 14(1): \u201cannoyance or nuisance\u201d, danger to", "\u201csafety or health\u201d, or against a written law."]],
    [Z.away[0] + 0.45, Z.vote[0], ["By-law 14(2). They don't pay for reasonable", "damage to your home while doing it, either."]],
    [Z.vote[0] + 0.45, Z.buy[0], ["Strata Management Act 2013, sections 32 and 70.", "It takes a special resolution of the owners."]],
    [Z.read[0] + 0.35, Z.home[0], ["The Act lets anyone with a \u201cproper interest\u201d", "see a building's additional by-laws."]],
  ];
  function note(t) { NOTES.forEach(([a, b, ls]) => { if (t < a || t > b + 0.1) return; g.save(); g.globalAlpha *= pr(t, a, 0.25) * (1 - pr(t, b, 0.1)); rect(180, 1174, 720, 20 + ls.length * 32, "rgba(20,10,56,.72)", 16); ls.forEach((s, i) => text(s, 540, 1207 + i * 32, 27, C.cream, { sh: "rgba(10,2,40,.75)", d: 2 })); g.restore(); }); }

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  const SEQ = [["twist", [1, 0], twist], ["loud", [0, -1], loud], ["bite", [1, 0], bite], ["wild", [1, 0], wild], ["away", [-1, 0], away], ["vote", [0, 1], vote], ["buy", [1, 0], buy], ["read", [0, 1], read], ["home", [-1, 0], (t) => door1(t - F)]];
  function world(t) {
    if (t < Z.twist[0]) return door1(t);
    let i = SEQ.length - 1; while (t < Z[SEQ[i][0]][0]) i--;
    const [n, d, fn] = SEQ[i]; if (inside(t, Z[n])) push(() => (i ? SEQ[i - 1][2](t) : door1(t)), () => fn(t), pr(t, ...Z[n], E.io), ...d); else fn(t);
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
