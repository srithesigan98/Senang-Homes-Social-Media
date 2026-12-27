// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best and the reels after it.
// One flat, 414 bays -> why? a bay is tied to its flat -> sell the flat, the bay goes too -> sell only the bay: no -> 2009, a company buys the lot and opens a car park -> court says no -> a higher court says yes -> look for the bay on your title, loops.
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

  const mix = (a, b, k) => "#" + [1, 3, 5].map((i) => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), clamp(k))).toString(16).padStart(2, "0")).join("");
  const inside = (t, [a, d]) => t >= a && t < a + d;
  const mod = (a, n) => ((a % n) + n) % n;


  function day(c, sun = [830, 640]) { g.fillStyle = c[0]; g.fillRect(-20, -20, W + 40, H + 40); halo(540, 800, [1200, 940, 720, 520, 340], [0.12, 0.24, 0.38, 0.54, 0.72].map((q) => mix(c[0], c[1], q * (c[2] || 1)))); glow(sun[0], sun[1], 250, "#FFE9B8", 0.5); circ(sun[0], sun[1], 84, "#FFE9B8"); circ(sun[0], sun[1], 66, "#FFF6DC"); }
  const tick = (x, y, r, k) => at2(x, y, () => { circ(0, 4, r, "rgba(27,17,71,.35)"); circ(0, 0, r, "#FFF"); circ(0, 0, r * 0.86, C.mintS); line([[-r * 0.38, r * 0.02], [-r * 0.08, r * 0.32], [r * 0.42, -r * 0.3]], "#FFF", r * 0.2); }, { s: k });
  // ---------- the cut list ----------
  const F = Q.film, FL = 1010, RT = 480;
  const Z = { tied: [at("vo03", 0) - 0.36, 0.42], fly: [at("vo04", 0) - 0.36, 0.4], law: [at("vo05", 0) - 0.36, 0.4], deal: [at("vo06", 0) - 0.38, 0.42], park: [at("vo06", 14) - 0.3, 0.4], court: [at("vo07", 0) - 0.38, 0.42], high: [at("vo08", 0) - 0.4, 0.5], paper: [at("vo09", 0) - 0.38, 0.42], home: [at("vo10", 0) - 0.48, 0.65] };
  // ---------- things ----------
  const CON = "#F3DFC2", CONS = "#DDC29C", TEAL = ["#2FB5A6", "#259C90"], PINK = ["#FF8FA6", "#F47690"], NIGHT = ["#33228A", "#2A1C78"], AMB = ["#FFB65C", "#F7A23E"], ICE = "#9BE7FF", ASP = "#3F3870", ASPD = "#28204F";
  const PAINT = [C.coral, C.yel, C.mint, "#7FD8FF", "#FFFDF6", "#B79CFF", C.bill];
  const sofa = (x, y, s, c, d, l) => at2(x, y, () => { [-76, 76].forEach((q) => rect(q - 7, -16, 14, 16, "#7A3B12", 3)); rect(-88, -112, 176, 84, d, 24); rect(-94, -64, 188, 50, c, 16); rect(-104, -84, 34, 72, d, 16); rect(70, -84, 34, 72, d, 16); rect(-66, -74, 64, 26, l, 10); rect(2, -74, 64, 26, l, 10); }, { s });
  const lamp = (x, y, len, t, s = 1) => { at2(x, y, () => { line([[0, 0], [0, len]], C.ink, 5); poly([[-20, len], [20, len], [46, len + 44], [-46, len + 44]], C.yel); poly([[4, len], [20, len], [46, len + 44], [14, len + 44]], C.yelS); circ(0, len + 48, 13, "#FFF6DC"); }, { r: Math.sin(t * 1.6 + x) * 0.03, s }); glow(x, y + (len + 60) * s, 150 * s, "#FFE9B8", 0.35); };
  const room = (x, y, [m, d], w, h, sk = true) => { rect(x, y, w, h, m); for (let i = 0; i < w / 60; i += 2) rect(x + i * 60, y, Math.min(60, w - i * 60), h, d); if (sk) rect(x, y + h - 18, w, 18, "rgba(255,255,255,.55)"); rect(x, y, w, 9, "rgba(0,0,0,.16)"); };
  const specks = (x, y, w, h, n, s, c = CONS) => { for (let i = 0; i < n; i++) ell(x + rnd(i + s) * w, y + rnd(i * 3 + s) * h, 4 + rnd(i) * 5, 3 + rnd(i * 5) * 3, c, rnd(i) * 3); };
  // the underground car park that runs under every scene, dimmed so the small print stays readable
  const levels = () => { g.save(); g.globalAlpha *= 0.5; for (let j = 0; j < 7; j++) { const y = 1316 + j * 84; rect(-20, y + 62, W + 40, 6, "#4B4286"); for (let i = 0; i < 15; i++) { const x = 36 + i * 72, q = rnd(i * 13 + j * 41 + 7); rect(x - 30, y - 6, 60, 62, ASP, 7); line([[x - 26, y + 52], [x - 26, y - 1], [x + 26, y - 1], [x + 26, y + 52]], "#8F7A3E", 4); if (q < 0.5) { rect(x - 15, y + 4, 30, 48, mix(PAINT[Math.floor(q * 14)], ASP, 0.45), 9); rect(x - 12, y + 15, 24, 11, "rgba(27,17,71,.55)", 4); } else text("P", x, y + 40, 36, "rgba(255,246,227,.4)"); } } g.restore(); };
  const inRoom = (p, dark = NIGHT) => { room(-20, -20, dark, W + 40, 480, false); rect(-20, RT - 30, W + 40, 30, CON); room(-20, RT, p, W + 40, FL - RT); rect(-20, FL, W + 40, 60, CON); specks(-20, FL + 4, W + 40, 50, 40, 3); room(-20, FL + 60, dark, W + 40, 1000, false); levels(); };
  const cross = (x, y, r, k) => at2(x, y, () => { circ(0, 4, r, "rgba(27,17,71,.35)"); circ(0, 0, r, "#FFF"); circ(0, 0, r * 0.86, C.coral); line([[-r * 0.32, -r * 0.32], [r * 0.32, r * 0.32]], "#FFF", r * 0.22); line([[r * 0.32, -r * 0.32], [-r * 0.32, r * 0.32]], "#FFF", r * 0.22); }, { s: k });
  const coin = (x, y, s) => at2(x, y, () => { circ(0, 0, 26, C.yelS); circ(0, -2, 22, C.yel); circ(0, -2, 13, C.yelL); }, { s });
  const desk = (x, y, w, h) => { rect(x - w / 2, y - h, w, h, "#8F4A20", 6); for (let i = 0; i < 3; i++) rect(x - w / 2 + 14 + i * ((w - 14) / 3), y - h + 34, (w - 14) / 3 - 14, h - 50, "#A9572A", 6); rect(x - w / 2 - 18, y - h - 16, w + 36, 26, "#C4723A", 8); };
  const gavel = (x, y, r, s = 1) => at2(x, y, () => { rect(-8, -96, 16, 100, "#A9572A", 7); rect(-44, -128, 88, 46, "#7A3B12", 9); rect(-50, -122, 11, 34, C.yel, 4); rect(39, -122, 11, 34, C.yel, 4); }, { r, s });
  const wig = (x, y, s, f) => at2(x, y, () => { for (let i = 0; i < 7; i++) { const a = Math.PI * (0.92 + i * 0.155); circ(14 + Math.cos(a) * 34, -100 + Math.sin(a) * 34, 13, i % 2 ? "#FFFDF6" : "#E3DEF5"); } [0, 1, 2].forEach((i) => circ(-24, -84 + i * 19, 12, i % 2 ? "#FFFDF6" : "#E3DEF5")); }, { sx: s * f, sy: s });
  const plate = (x, y, w, h) => rect(x - w / 2, y, w, h, "rgba(27,17,71,.95)", 16);
  // the two things the film is about: a bay (x, y is the middle of its front edge) and the flat it belongs to (x, y is the middle of its floor)
  const bay = (x, y, s, { r = 0, hot = 0 } = {}) => at2(x, y, () => { poly([[-116, -50], [116, -50], [150, 0], [-150, 0]], ASP); rect(-150, -2, 300, 18, ASPD, 5); if (hot) { g.save(); g.globalAlpha *= hot; poly([[-116, -50], [116, -50], [150, 0], [-150, 0]], C.coralL); g.restore(); } line([[-130, -6], [-102, -43], [102, -43], [130, -6]], C.yel, 8); at2(0, -11, () => text("P", 0, 0, 40, "#FFF6E3"), { sx: 1.7, sy: 0.85 }); }, { s, r });
  const car = (x, y, s, c, { f = 1, t = 0, r = 0 } = {}) => at2(x, y, () => { ell(0, 0, 94, 7, "rgba(20,10,60,.3)"); g.beginPath(); g.moveTo(-62, -48); g.quadraticCurveTo(-52, -98, -20, -98); g.lineTo(20, -98); g.quadraticCurveTo(48, -96, 66, -48); g.closePath(); fill(c); rect(-92, -56, 184, 42, c, 18); rect(-92, -32, 184, 18, "rgba(27,17,71,.16)", 9); poly([[-48, -56], [-40, -86], [-6, -86], [-6, -56]], ICE); poly([[6, -56], [6, -86], [20, -86], [44, -56]], ICE); circ(84, -42, 7, C.yelL); rect(-92, -46, 9, 12, C.coralS, 3); [-50, 50].forEach((q) => { circ(q, -15, 18, C.ink); circ(q, -15, 8, "#CFC9EE"); const a = t * 9; line([[q - Math.cos(a) * 6, -15 - Math.sin(a) * 6], [q + Math.cos(a) * 6, -15 + Math.sin(a) * 6]], C.ink, 3); }); }, { sx: s * f, sy: s, r });
  const TITLEDOC = (x, y, w) => at2(x, y, () => { rect(-50, -89, 100, 178, C.yelS, 4); rect(-42, -81, 84, 162, "#FFB65C", 2); rect(-26, -50, 60, 88, "#FFFDF6", 4); rect(-26, -50, 60, 15, C.mintS, 4); [0, 1, 2].forEach((i) => rect(-18, -26 + i * 18, 44 - i * 8, 7, i === 2 ? C.coral : "#CFC9EE", 3)); }, { s: w / 100 });
  const flat = (x, y, s, t, { k = "hornbill", o = {}, r = 0, sold = 0, pal = TEAL, extra = null } = {}) => at2(x, y, () => { rect(-204, -266, 408, 272, "rgba(27,17,71,.22)", 16); rect(-200, -270, 400, 270, CON, 14); clip(() => box(-186, -256, 372, 234, 8), () => { room(-186, -256, pal, 372, 234); TITLEDOC(-132, -166, 52); lamp(-46, -256, 22, t, 0.72); sofa(92, -22, 0.82, C.coral, C.coralS, C.coralL); if (extra) extra(); if (k) bird(k, 8, -22, { t, s: 0.98, look: [0.8, 0], ...o }); }); rect(-212, -22, 424, 24, CONS, 8); rect(-212, -22, 424, 8, "#FFF1DA", 4); circ(0, 2, 13, C.coralS); if (sold > 0) at2(118, -228, () => tag("SOLD", 0, 0, 44, C.coral, "#FFF"), { s: sold, r: 0.12 }); }, { s, r });
  const rope = (x0, y0, x1, y1, slack, { w = 13, h = 0 } = {}) => { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + slack, go = (c, q) => { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(mx, my, x1, y1); g.strokeStyle = c; g.lineWidth = q; g.lineCap = "round"; g.stroke(); }; go("#A3213F", w); go(mix("#FF5E5B", "#FFC93C", h), w * 0.62); [[x0, y0], [x1, y1]].forEach(([x, y]) => { circ(x, y, w * 1.05, "#A3213F"); circ(x, y, w * 0.68, C.coralL); }); };
  const skyline = (y, c, sd, hs = 1) => { let x = -30; for (let i = 0; x < W + 30; i++) { const w = 60 + rnd(i + sd) * 80, h = (120 + rnd(i * 3 + sd) * 260) * hs; rect(x, y - h, w, h + 10, c, 6); if (i % 3 === 1) rect(x + w / 2 - 3, y - h - 40, 6, 44, c); x += w + 6; } };
  const earth = (c = [ASP, "#2F2960", "#241D49"]) => { rect(-20, FL, W + 40, 1000, c[2]); rect(-20, FL, W + 40, 44, c[0]); rect(-20, FL, W + 40, 9, "#6A61A8"); levels(); };

  // ---------- 1. one flat and its 414 bays, every one of them drawn: 18 levels of 23 ----------
  const COLS = 23, ROWS = 18, CW = 46, RH = 54, GX = (W - COLS * CW) / 2, G0 = 806, N414 = at("vo01", 2), ASK = at("vo02", 0);
  function grid(t) {
    rect(-400, 770, W + 800, 1700, "#1D1547"); rect(-400, 766, W + 800, 12, "#6A61A8"); rect(-400, 778, W + 800, 22, ASP);
    line([[540, 772], [540, G0 + ROWS * RH - 40]], "#A3213F", 13); line([[540, 772], [540, G0 + ROWS * RH - 40]], C.coral, 8);
    for (let j = 0; j < ROWS; j++) { const y = G0 + j * RH, lit = 0.5 + 0.5 * Math.sin(t * 3.4 - j * 0.55); line([[GX + CW / 2, y + 4], [GX + (COLS - 0.5) * CW, y + 4]], mix("#C93A4C", "#FF9C7D", lit), 5); }
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
      const x = GX + (i + 0.5) * CW, y = G0 + j * RH + 30, d = Math.hypot(x - 540, y - 790), h = t < N414 ? 0 : hit(t, N414 + 0.08 + d * 0.00085, 0.5), q = rnd(i * 13 + j * 41 + 7);
      line([[x, y - 26], [x, y - 18]], C.coral, 4);
      at2(x, y, () => { rect(-20, -20, 40, 42, h > 0.03 ? mix(ASP, "#FFC93C", h * 0.8) : ASP, 5); line([[-17, 19], [-17, -17], [17, -17], [17, 19]], C.yel, 3); if (q < 0.5) { const c = PAINT[Math.floor(q * 2 * PAINT.length)]; rect(-10, -14, 20, 34, c, 7); rect(-8, -6, 16, 8, "rgba(27,17,71,.55)", 3); rect(-8, 9, 16, 5, "rgba(27,17,71,.4)", 2); } else text("P", 0, 11, 26, "rgba(255,246,227,.8)"); }, { s: 1 + 0.4 * h });
    }
  }
  const camZ = (t) => (t < 0 ? lerp(1, 2.04, pr(t, -1.45, 1.35, E.io)) : lerp(2.04, 1, pr(t, N414 - 0.12, 0.95, E.io)));
  const camAt = (t) => { const z = camZ(t), k = (z - 1) / 1.04, y = lerp(640, 742, k); return { z, y }; }; // the point (540, 640) of the drawing sits at (540, y) on the screen
  const FY = 770, FS = 1;
  function home(t) { // time below zero runs into the first frame
    const { z, y } = camAt(t), as = t > ASK - 0.15 && t < 8, k = as ? pr(t, ASK - 0.15, 0.4, E.back) : 0;
    g.save(); g.translate(540, y); g.scale(z, z); g.translate(-540, -640);
    g.fillStyle = "#1660CC"; g.fillRect(-20, -200, W + 40, 1000); halo(540, 700, [900, 700, 520, 360], ["#2470D6", "#3C8BE4", "#5CABF0", "#83CBFA"]); [[150, 560, 0.55], [930, 600, 0.62]].forEach(([x, q, s], i) => cloud(x + 6 * Math.sin(t * 0.52 + i * 2), q, s, "rgba(255,255,255,.9)"));
    skyline(772, "#2F78D8", 5, 0.42);
    grid(t);
    const proud = t > N414 && t < ASK; flat(540, FY, FS, t, { o: { look: [as ? 0.9 : 0.7, proud ? 0.8 : 0], open: t > 0 && t < 0.9 ? 0.3 + 0.3 * Math.sin(t * 16) : proud ? 0.35 : 0, w: proud ? 0.75 + 0.3 * Math.sin(t * 13) : 1.9, lid: 0.12 } });
    if (k > 0) { bird("goose", lerp(-90, 196, k), 768, { t, s: 1.02, look: [0.9, -0.1], open: 0.3 + 0.3 * Math.sin(t * 15), w: t > at("vo02", 3) ? -0.3 : 1.9 }); bird("king", lerp(1170, 900, k), 768, { t: t + 1, s: 1.42, f: -1, look: [0.9, -0.1], lid: 0.2 }); [[190, 520, 0], [894, 536, 1]].forEach(([x, q, i]) => at2(x, q + 6 * Math.sin(t * 4 + i * 2), () => text("?", 0, 34, 118, C.yel, { sh: C.ink }), { s: pr(t, at("vo02", 3 + i) - 0.05, 0.3, E.back), r: 0.1 - 0.2 * i })); }
    g.restore();
  }

  // ---------- 2. the bay is tied to a flat ----------
  const PULL = at("vo03", 3) - 0.1, SNAP = at("vo03", 7) + 0.05, TIED = at("vo03", 10);
  const tower = (x, y, h) => { rect(x - 170, y, 340, h, "#E3CDA8", 8); for (let i = 0; i < h / 74 - 0.5; i++) { rect(x - 180, y + i * 74 - 4, 360, 12, CONS, 5); [-110, 0, 110].forEach((q, j) => { rect(x + q - 34, y + 20 + i * 74, 68, 40, rnd(i * 3 + j) > 0.4 ? "#FFE08A" : "#7FB8E8", 5); }); } };
  function tied(t) {
    day(["#1660CC", "#93E2FF", 0.85], [170, 590]); cloud(420 + 5 * t, 560, 0.55, "rgba(255,255,255,.85)"); skyline(FL, "#5AA7EE", 9, 0.6); earth();
    const pull = pr(t, PULL, SNAP - PULL, E.out), sn = clamp((t - SNAP) / 0.22), wob = t > SNAP ? Math.exp(-(t - SNAP) * 4) * Math.sin((t - SNAP) * 26) : 0, bx = lerp(lerp(424, 296, pull), 424, E.in(sn)) + 26 * wob * (sn >= 1 ? 1 : 0), h = hit(t, TIED, 0.6);
    tower(770, 826, FL - 826); flat(770, 826, 0.92, t, { o: { look: [-0.9, 0.7], f: 1, shock: t > SNAP && t < SNAP + 0.7 ? 0.7 : 0 } });
    rope(770, 828, bx + 128, FL - 22, sn > 0 ? 34 - 40 * wob : lerp(64, 0, pull), { h, w: 14 + 6 * h });
    bay(bx, FL + 18, 1, { r: sn < 1 ? -0.05 * pull * (1 - sn) : 0.02 * wob });
    const gx = bx - 158, tum = clamp((t - SNAP) / 0.6); // the goose pulls, then the rope pulls the goose
    if (tum <= 0) { const st = t > PULL ? Math.abs(Math.sin(t * 15)) * 8 : 0; bird("goose", gx - 6, FL + 20, { t, s: 1.12, f: -1, look: [t > PULL ? 0.7 : -0.7, 0], rot: -0.32 * pull, air: st, w: 2.7, open: t > PULL ? 0.5 : 0.1, shock: t > PULL ? 0.3 : 0 }); }
    else { const u = E.out(tum); bird("goose", lerp(gx - 6, 250, u), FL + 20, { t, s: 1.12, f: tum > 0.6 ? 1 : -1, air: 250 * Math.sin(tum * Math.PI), rot: tum < 1 ? tum * TAU : 0, shock: tum < 1 ? 1 : 0.2, open: tum < 1 ? 1 : 0, look: [0.9, tum < 1 ? 0 : -0.4], lid: tum < 1 ? 0 : 0.3, w: tum < 1 ? 0.2 : 1.9 }); }
    const k = pr(t, TIED - 0.05, 0.3, E.back); if (k > 0) tag("TIED", 556, 800, 50, C.yel, C.ink, { s: k * (1 + 0.1 * h), r: -0.12 });
  }

  // ---------- 3. sell the flat and the bay goes too ----------
  const SOLD = at("vo04", 2), GO = at("vo04", 4) - 0.1;
  function fly(t) {
    const a = Z.fly[0], up = pr(t, GO, 0.75, E.io), d = t - a; day(["#1660CC", "#93E2FF", 0.85], [210, 600]);
    for (let i = 0; i < 5; i++) cloud(mod(i * 290 + 120 - (d * 60 + up * 520 + Math.max(0, t - GO) * 260), 1400) - 160, 560 + rnd(i + 3) * 380, 0.45 + rnd(i) * 0.4, "rgba(255,255,255,.85)");
    g.save(); g.translate(0, up * 560); skyline(FL, "#5AA7EE", 9, 0.6); earth(); tower(700, 826, FL - 826); g.restore();
    const sw = Math.sin((t - GO) * 5) * 0.16 * up * Math.exp(-Math.max(0, t - GO - 0.6) * 0.5), fx = lerp(700, 590, up), fy = lerp(826, 770, up) + 6 * Math.sin(t * 5) * up, bx = lerp(352, fx - 60 - 200 * sw * 2, up), by = lerp(FL + 18, 1012, up) + 16 * Math.sin(t * 6 + 1) * up;
    at2(fx, 0, () => { const top = fy - 270 * 0.92; line([[0, -40], [0, top - 74]], "#6F7FC2", 10); g.beginPath(); g.arc(0, top - 44, 30, -Math.PI / 2, Math.PI * 0.75); g.strokeStyle = C.yel; g.lineWidth = 15; g.lineCap = "round"; g.stroke(); circ(0, top - 80, 17, C.yelS); line([[-150, top + 6], [0, top - 26], [150, top + 6]], C.ink, 7); }, {});
    rope(fx, fy + 2, bx + lerp(128, 0, up), by - lerp(40, 50, up), lerp(34, 0, up) + 14 * sw, { w: 14 });
    bay(bx, by, 1, { r: sw * 1.3 }); at2(bx, by - 22, () => car(0, -Math.abs(Math.sin((t - GO) * 7)) * 14 * up, 0.92, C.yel, { t: 0 }), { r: sw * 1.3 });
    flat(fx, fy, 0.92, t, { sold: pr(t, SOLD, 0.25, E.back), r: sw * 0.3, o: { look: [0.2, up > 0 ? 0.9 : -0.9], shock: up > 0 ? 0.7 : 0, open: up > 0 ? 0.6 : 0, w: up > 0 ? 0.4 + 0.3 * Math.sin(t * 21) : 1.9 } });
    if (up > 0.02) { const gx = 178, u = pr(t, GO + 0.1, 0.4); bird("goose", gx, 1010 + 560 * up, { t, s: 1.1, look: [0.9, -1], shock: 1, open: 0.7 }); }
    else bird("goose", 120, FL + 20, { t, s: 1.1, look: [0.9, -0.6], open: 0.2 });
  }

  // ---------- 4. sell only the bay: the scissors meet the Act ----------
  const SNIP = at("vo05", 3), BOOK = at("vo05", 5), NOPE = at("vo05", 7);
  const blades = (x, y, s, r, op) => at2(x, y, () => { [1, -1].forEach((q) => at2(0, 0, () => { poly([[-9, 6], [9, 6], [3, -170], [-7, -150]], q > 0 ? "#DDE4FF" : "#A9B6E8"); g.beginPath(); g.ellipse(0, 54, 27, 40, 0, 0, TAU); g.lineWidth = 15; g.strokeStyle = C.coral; g.stroke(); }, { r: q * op, sx: q })); circ(0, 0, 11, C.navyS); }, { s, r });
  function law(t) {
    inRoom(["#8C6BFF", "#7D5BF2"]); const fall = clamp((t - BOOK) / 0.2), h = hit(t, BOOK + 0.2, 0.4), cl = 0.5 + 0.5 * Math.cos(Math.max(0, t - Z.law[0]) * 9), blown = clamp((t - BOOK - 0.16) / 0.55), sh = 8 * h * Math.sin(t * 70);
    at2(168, FL + 18 + sh * 0.4, () => { bay(0, 0, 0.94); const k = 1 - pr(t, NOPE - 0.05, 0.2, E.in); rect(-8, -190, 16, 160, "#7A3B12", 5); tag("FOR SALE", 0, -204, 44, k > 0.5 ? C.yel : C.coral, C.ink, { r: -0.05 }); });
    flat(890, 966 + sh * 0.3, 0.76, t, { k: "hornbill", o: { look: [-0.9, 0], f: 1, shock: fall >= 1 ? 0.6 : 0, lid: 0.1 } }); rect(730, 966, 320, 44, "#E3CDA8", 6);
    rope(890, 966, 304, FL - 14, fall >= 1 ? 16 * h * Math.sin(t * 40) : 26, { w: 15, h: hit(t, NOPE, 0.6) });
    if (blown <= 0) { bird("goose", 548, FL + 22, { t, s: 1.3, look: [0.6, 0.7], open: t > SNIP ? 0.5 : 0.2, w: 0.7, lid: 0.25 }); blades(676, 846 + 10 * cl, 0.88, 2.55, 0.1 + 0.34 * cl); }
    else { const u = blown; bird("goose", lerp(548, 392, E.out(u)), FL + 22, { t, s: 1.3, air: 190 * Math.sin(u * Math.PI), rot: -u * TAU * (u < 1 ? 1 : 0), shock: u < 1 ? 1 : 0.5, open: 0.8, look: [0.9, 0.1], w: 0.3 }); if (u < 1) { blades(lerp(676, 470, u), 846 - 520 * u + 640 * u * u, 0.88, 2.55 - 9 * u, 0.6); } }
    if (fall > 0) clip(() => { g.beginPath(); g.rect(-20, RT, W + 40, 900); }, () => at2(640 + sh, lerp(RT, FL + 8, E.in(fall)), () => { rect(-118, -350, 246, 350, "#0F5A4A", 12); rect(-124, -356, 246, 350, C.mintS, 12); rect(-124, -356, 34, 350, "#178A6B", 12); rect(-78, -322, 184, 6, C.yelL, 3); text("STRATA", 14, -262, 48, "#FFF6E3"); text("TITLES", 14, -212, 48, "#FFF6E3"); text("ACT 1985", 14, -160, 40, C.yelL); rect(-78, -40, 184, 6, C.yelL, 3); }, { r: 0.03 * h, sy: 1 - 0.08 * h, sx: 1 + 0.05 * h }));
    cross(654, 916, 74, pr(t, NOPE - 0.04, 0.28, E.back) * (1 + 0.12 * hit(t, NOPE, 0.4)));
  }

  // ---------- 5. 2009: one flat, and the bays keep coming ----------
  const BUY = at("vo06", 7), ALL = at("vo06", 11) - 0.15, HEAP = at("vo06", 13) + 0.35;
  function deal(t) {
    day(["#5B2BB8", "#FF9F7A", 0.8], [860, 610]); skyline(FL, "#7B46C9", 21, 0.95); skyline(FL, "#5F36B0", 4, 0.5); earth();
    const dn = pr(t, BUY - 0.2, 0.45, E.in), sq = hit(t, BUY + 0.25, 0.3), k9 = pr(t, at("vo06", 2) - 0.05, 0.35, E.back), n = clamp((t - ALL) / (HEAP - ALL)), HP = 34, cnt = Math.round(414 * n);
    if (k9 > 0) tag("2009", 170, 560, 74, C.yel, C.ink, { s: k9, r: -0.06 });
    // the heap: 34 slabs stand for all of them, the number says how many
    for (let i = 0; i < HP; i++) { const a = ALL + (i / HP) * (HEAP - ALL), u = clamp((t - a) / 0.26); if (u <= 0) continue; const y = FL + 16 - i * 12.6, x = 858 + (rnd(i + 5) - 0.5) * 16; at2(lerp(330, x, u), lerp(FL - 30, y, E.in(u)) - 330 * Math.sin(u * Math.PI) * (1 - i / 60), () => bay(0, 0, 0.98), { r: (1 - u) * 2.4 }); }
    if (n > 0) { rope(414, FL - 4, 742, FL + 6, 20, { w: 13 }); at2(858, FL - 16 - 34 * 12.6 * n - 96, () => { rect(-122, -62, 244, 116, C.ink, 22); text(String(cnt), 0, 26, 86, C.yel); }, { s: pr(t, ALL, 0.25, E.back) * (1 + 0.12 * hit(t, HEAP, 0.5)) }); }
    if (dn > 0) flat(300, lerp(200, FL, dn), 0.98 * (1 + 0.03 * sq), t, { k: null, sold: pr(t, BUY + 0.35, 0.25, E.back), pal: AMB });
    if (t < BUY + 0.1) bird("hornbill", 620, FL + 20, { t, s: 1.5, f: -1, look: [0.8, dn > 0 ? -0.9 : -0.3], open: 0.25 }); else { const y = clamp((t - ALL + 0.1) / 0.3); bird("hornbill", lerp(620, 604, y), FL + 20, { t, s: 1.5, f: n > 0 ? 1 : -1, look: [0.9, n > 0 ? -0.8 : 0], open: n > 0 ? 0.5 : 0.2, w: n > 0 && n < 1 ? 0.2 + 0.6 * Math.sin(t * 24) : 1.9, shock: n >= 1 ? 0.25 : 0 }); }
  }

  // ---------- 6. and opened a car park ----------
  const LIFT = at("vo06", 15);
  function park(t) {
    day(["#1660CC", "#93E2FF", 0.85], [870, 610]); cloud(300 + 8 * t, 640, 0.5, "rgba(255,255,255,.85)"); skyline(FL, "#5AA7EE", 9, 0.7); earth();
    const up = pr(t, LIFT - 0.05, 0.3, E.back), k = pr(t, at("vo06", 17) - 0.08, 0.3, E.back);
    at2(204, FL, () => { rect(-14, -330, 28, 330, "#6F7FC2", 6); at2(0, -370, () => { rect(-82, -82, 164, 164, "#1B4FB8", 26); rect(-72, -72, 144, 144, "#2C6BE0", 20); text("P", 0, 46, 132, "#FFF"); }, { s: 1 + 0.06 * hit(t, at("vo06", 17), 0.4) }); });
    for (let i = 0; i < 4; i++) { const u = t - LIFT - 0.08 - i * 0.4; if (u > -1.2) { const x = u < 0 ? 300 - 230 * i - 40 : 300 - 230 * i + 0; car(Math.min(260 - i * 260, 9999) + Math.max(0, t - LIFT - 0.1) * 760, FL + 34, 1.24, PAINT[i], { t, r: 0 }); } }
    rect(668, FL - 250, 210, 256, CON, 12); rect(684, FL - 232, 178, 122, ICE, 8); clip(() => box(684, FL - 232, 178, 122, 8), () => bird("hornbill", 764, FL - 58, { t, s: 0.98, f: -1, look: [0.8, 0.3], legs: false, open: 0.35, w: 1.9 })); rect(656, FL - 266, 234, 26, C.coral, 8); rect(676, FL - 104, 194, 12, CONS, 5);
    at2(652, FL - 66, () => { at2(0, 0, () => { rect(-330, -13, 330, 26, "#FFF6E3", 10); for (let i = 0; i < 4; i++) rect(-312 + i * 80, -13, 40, 26, C.coral, 3); }, { r: 1.25 * up }); rect(-20, -40, 40, 106, C.navyS, 8); circ(0, -18, 9, up > 0.5 ? C.mint : C.coral); });
    for (let i = 0; i < 4; i++) { const u = clamp((t - LIFT - 0.42 - i * 0.34) / 0.45); if (u > 0 && u < 1) coin(lerp(560, 770, u), lerp(FL - 120, FL - 150, u) - 230 * Math.sin(u * Math.PI), 1.2); }
  }

  // ---------- 7. court, 2022 ----------
  const NO22 = at("vo07", 10), Y22 = at("vo07", 6);
  const model = (x, y, s, t, h) => at2(x, y, () => { flat(0, -34, 0.62, t, { k: null }); rope(0, -34, 196, 34, 10, { w: 12, h }); bay(196, 46, 0.62); });
  function court(t) {
    inRoom(PINK, ["#5A0F3C", "#511037"]); const h = hit(t, NO22, 0.4), kx = 800;
    bird("king", kx, FL - 196, { t, s: 1.62, f: -1, look: [0.8, 0.5], open: t > at("vo07", 8) ? 0.4 : 0, w: t > NO22 - 0.22 ? 0.4 : 1.7, legs: false, lid: 0.12 });
    const sw = t < NO22 - 0.22 ? 0.1 : t < NO22 ? lerp(0.1, 0.7, pr(t, NO22 - 0.22, 0.12)) : 0.7; const bang = t < NO22 - 0.1 ? 0.35 : t < NO22 ? lerp(0.35, -1.35, pr(t, NO22 - 0.1, 0.1, E.in)) : lerp(-1.35, -1.2, pr(t, NO22, 0.2)); gavel(kx - 84, FL - 212, bang, 0.95);
    desk(kx, FL, 420, 192); const k = pr(t, Y22 - 0.05, 0.35, E.back); if (k > 0) tag("2022", kx, FL - 82, 76, C.yel, C.ink, { s: k * (1 + 0.06 * h) });
    model(434, FL + 6, 1, t, 0); cross(434, FL - 170, 82, pr(t, NO22 - 0.03, 0.26, E.back) * (1 + 0.14 * h));
    bird("hornbill", 118, FL + 20, { t, s: 1.26, look: [0.9, -0.5], shock: t > NO22 ? 0.9 : 0, open: t > NO22 ? 0.7 : 0.15 + 0.2 * Math.sin(t * 11), w: t > NO22 ? 0.5 + 0.3 * Math.sin(t * 21) : 1.9 });
  }

  // ---------- 8. a higher court, 2024 ----------
  const YES = at("vo08", 6), LET = at("vo08", 7), STAY = at("vo08", 9), LEAVE = at("vo08", 11) - 0.05, STILL = at("vo08", 13);
  function high(t) {
    inRoom(["#3FC79A", "#34B78B"], ["#0E4B45", "#0C433E"]); const kx = 838, dy = FL - 268, h = hit(t, YES, 0.4), rise = pr(t, Z.high[0] + 0.2, 0.7, E.io);
    const top = lerp(FL - 160, dy, rise); bird("goose", kx + 6, top - 4, { t, s: 1.02, f: -1, look: [0.8, 0.4], open: t > at("vo08", 5) && t < YES + 0.3 ? 0.5 : 0, legs: false, w: 1.8, lid: 0.12 });
    at2(kx + 6, top - 4, () => { for (let i = 0; i < 8; i++) { const a = Math.PI * (0.86 + i * 0.13); circ(28 + Math.cos(a) * 33, -184 + Math.sin(a) * 33, 12.5, i % 2 ? "#D9D2F2" : "#F1EDFF"); } [0, 1, 2, 3].forEach((i) => circ(-6 - i, -168 + i * 19, 12, i % 2 ? "#D9D2F2" : "#F1EDFF")); }, { sx: -1.02, sy: 1.02 });
    gavel(kx - 96, top - 16, t < YES - 0.1 ? 0.35 : t < YES ? lerp(0.35, -1.35, pr(t, YES - 0.1, 0.1, E.in)) : -1.25, 0.9);
    desk(kx, FL, 330, FL - top); const k = pr(t, at("vo08", 1) - 0.05, 0.35, E.back); if (k > 0) tag("2024", kx - 14, FL - 92, 74, C.yel, C.ink, { s: k });
    [0, 1, 2, 3].forEach((i) => { if (top < FL - 150) rect(kx - 214, FL - 60 - i * 62, 44, 12, "#C4723A", 4); }); line([[kx - 214, FL], [kx - 214, top + 10]], "#8F4A20", 10); 
    // below: a stranger's car comes, stays, goes; the bay is still tied to its flat
    const bx = 338, hh = hit(t, STILL, 0.6); flat(500, FL - 84, 0.68, t, { k: "hornbill", o: { look: [-0.8, 0.5], open: t > YES ? 0.3 : 0 } }); rect(362, FL - 84, 276, 84, "#E3CDA8", 6); rope(500, FL - 82, bx + 90, FL - 8, 12, { w: 14 + 5 * hh, h: hh }); bay(bx, FL + 30, 1.02, { hot: 0.35 * hh });
    const inn = pr(t, LET - 0.1, STAY - LET + 0.1, E.out), out = pr(t, LEAVE, 0.7, E.in), cx = lerp(-190, bx, inn) - 560 * out; if (t > LET - 0.15) car(cx, FL + 24, 1.12, "#7FD8FF", { t: out > 0 ? -t : t });
    tick(kx + 118, FL - 176, 50, pr(t, YES - 0.03, 0.28, E.back) * (1 + 0.14 * h));
    const s = pr(t, STILL - 0.05, 0.3, E.back); if (s > 0) tag("STILL TIED", 214, 800, 50, C.yel, C.ink, { s, r: -0.05 });
  }

  // ---------- 9. look for it on the title ----------
  const LOOK = at("vo09", 3), FIND = at("vo09", 6), GONE = at("vo09", 10), WHOSE = at("vo09", 12);
  function paper(t) {
    inRoom(AMB, ["#4A1F4F", "#421A47"]); const up = pr(t, Z.paper[0] + 0.15, 0.5, E.back), on = pr(t, FIND, 0.35, E.back), no = pr(t, GONE, 0.25), wh = pr(t, WHOSE - 0.05, 0.3, E.back), X = 694, Y = lerp(1500, 750, up), h = hit(t, FIND, 0.5);
    at2(X, Y, () => { rect(-262, -240, 540, 494, "rgba(90,40,10,.28)", 14); rect(-270, -250, 540, 494, "#FFFDF6", 14); rect(-270, -250, 540, 86, C.mintS, 14); rect(-270, -190, 540, 26, C.mintS); text("STRATA TITLE", 0, -188, 60, "#FFF");
      [["Parcel no.", "12-3"], ["Area of parcel", null]].forEach(([a, b], i) => { text(a, -240, -108 + i * 62, 36, "#6F64B8", { al: "left" }); if (b) text(b, 240, -108 + i * 62, 38, C.ink, { al: "right" }); else rect(150, -72, 90, 18, "#CFC9EE", 8); rect(-240, -90 + i * 62, 480, 4, "#EDE4F5", 2); });
      const hl = on * (1 + 0.03 * h); at2(0, 72, () => { rect(-256, -56, 512, 112, no > 0.5 ? "#FFD9D3" : "#FFE9A8", 16); if (on > 0) { box(-256, -56, 512, 112, 16); g.lineWidth = 8; g.strokeStyle = no > 0.5 ? C.coral : C.yelS; g.stroke(); } text("Accessory parcel", -236, 14, 40, C.ink, { al: "left" }); at2(168, 0, () => { if (no < 0.5) { rect(-56, -38, 116, 76, ASP, 8); line([[-44, 30], [-44, -28], [48, -28], [48, 30]], C.yel, 6); text("P", 2, 23, 52, "#FFF6E3"); } else { line([[-34, 0], [34, 0]], C.coral, 12); } }, { s: 1, sy: Math.max(0.02, Math.abs(1 - 2 * no)) }); }, { s: on > 0 ? hl * 0.06 + 0.94 : 0.94, a: 1 });
      [0, 1].forEach((i) => rect(-240, 156 + i * 34, 420 - i * 150, 14, "#E3DEF5", 6)); }, { r: 0.012 * Math.sin(t * 1.4) - 0.01 });
    const lk = pr(t, LOOK, 0.5, E.io), mx = lerp(lerp(392, 560, lk), 846, pr(t, FIND - 0.25, 0.35, E.io)), my = lerp(lerp(860, 660, lk), 822, pr(t, FIND - 0.25, 0.35, E.io)); if (wh < 0.5) at2(mx, my, () => { line([[-46, 46], [-112, 118]], "#A9572A", 24); circ(0, 0, 70, "rgba(155,231,255,.22)"); g.beginPath(); g.arc(0, 0, 70, 0, TAU); g.lineWidth = 15; g.strokeStyle = C.navy; g.stroke(); line([[-34, -30], [-10, -46]], "rgba(255,255,255,.9)", 9); }, { s: pr(t, LOOK - 0.15, 0.25, E.back) * (1 - pr(t, WHOSE - 0.15, 0.15, E.in)) });
    if (wh > 0) at2(856, 822, () => { circ(0, 5, 62, "rgba(27,17,71,.35)"); circ(0, 0, 62, C.yel); text("?", 0, 36, 104, C.ink); }, { s: wh * (1 + 0.05 * Math.sin(t * 8)) });
    bird("hornbill", 178, FL + 18, { t, s: 1.62, look: [0.9, t > LOOK ? -0.3 : 0.1], shock: no > 0.5 ? 0.8 : 0, open: no > 0.5 ? 0.5 : t > FIND ? 0.25 : 0, w: no > 0.5 ? 0.5 + Math.sin(t * 20) * 0.25 : 1.9 });
  }

  // ---------- fixed on screen: titles, small print, the ask ----------
  function button(t) {
    const f = at("vo10", 0), n = at("vo10", 1), m = at("vo10", 2), tap = fin("vo10") + 0.04, gone = 1 - pr(t, F - 0.5, 0.2, E.in), k = pr(t, f - 0.05, 0.4, E.back) * gone, p1 = hit(t, tap, 0.35); if (k <= 0) return;
    at2(540, 331, () => { rect(-352, -62, 704, 142, "#8E2340", 44); at2(0, 12 * p1, () => { rect(-352, -74, 704, 138, C.coral, 44); rect(-328, -65, 656, 18, "rgba(255,255,255,.22)", 9); text("Follow senanghomes", 0, 20, 66, "#FFF", { sh: C.coralS }); }); }, { s: 0.88 * k * (1 + 0.04 * hit(t, n, 0.4)) });
    const q = pr(t, m - 0.05, 0.35, E.back) * gone; if (q > 0) at2(540, 426, () => text("for more information like this", 0, 12, 42, C.cream, { sh: C.ink }), { s: q });
  }
  function heads(t) {
    const fit = (s, z) => { g.font = `800 ${z}px Outfit`; return Math.min(z, (z * 984) / g.measureText(s).width); }, one = (a, b, s, size, c, sub, sc, { ss = 50, sa = a } = {}) => { if (t < a - 0.05 || t >= b) return; size = fit(s, size); if (sub) ss = fit(sub, ss); const k = a <= 0 ? 1 : pr(t, a - 0.05, 0.3, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in), u = a <= 0 ? 1 : pr(t, sa - 0.05, 0.3, E.back); at2(540, 326, () => text(s, 0, 28, size, c, { sh: C.ink }), { s: k * o }); if (sub && u > 0) at2(540, 428, () => text(sub, 0, 14, ss, sc, { sh: C.ink }), { s: u * o }); };
    const w = (v, i) => at(v, i) - 0.02, A = C.cream, Y = C.yel, R = "#FFB3AE", M = "#8CF2D0"; const T1 = ["ONE FLAT", 112, A, "414 PARKING BAYS", Y, { ss: 104 }];
    if (t > F - 0.36) return one(F - 0.31, 99, ...T1);
    one(0, w("vo02", 0) - 0.02, ...T1);
    one(w("vo02", 0), Z.tied[0] + 0.12, "WHY WOULD ANYONE", 96, A, "BUY THAT?", Y, { ss: 108, sa: w("vo02", 3) });
    one(w("vo03", 1), w("vo03", 7) - 0.02, "YOU CAN'T BUY", 104, A, "JUST THE BAY", Y, { ss: 108, sa: w("vo03", 4) }); one(w("vo03", 9), Z.fly[0] + 0.12, "IT'S TIED", 108, A, "TO A FLAT", Y, { ss: 108, sa: w("vo03", 11) });
    one(w("vo04", 0), Z.law[0] + 0.12, "SELL THE FLAT", 104, A, "THE BAY GOES TOO", Y, { ss: 100, sa: w("vo04", 4) });
    one(w("vo05", 0), Z.deal[0] + 0.12, "SELL ONLY THE BAY?", 94, A, "THE LAW SAYS NO", R, { ss: 104, sa: w("vo05", 4) });
    one(w("vo06", 1), Z.park[0] + 0.12, "ONE COMPANY", 104, A, "BOUGHT THEM ALL", Y, { ss: 102, sa: w("vo06", 7) }); one(w("vo06", 14), Z.court[0] + 0.12, "AND OPENED", 104, A, "A CAR PARK", Y, { ss: 108, sa: w("vo06", 16) });
    one(w("vo07", 0), w("vo07", 5) - 0.02, "IT ENDED UP", 104, A, "IN COURT", Y, { ss: 108, sa: w("vo07", 3) }); one(w("vo07", 5), Z.high[0] + 0.12, "A JUDGE", 104, A, "SAID NO", R, { ss: 112, sa: w("vo07", 9) });
    one(w("vo08", 0), w("vo08", 7) - 0.02, "A HIGHER COURT", 104, A, "SAID YES", M, { ss: 112, sa: w("vo08", 5) }); one(w("vo08", 7), Z.paper[0] + 0.12, "LETTING PEOPLE PARK", 90, A, "ISN'T SELLING", M, { ss: 106, sa: w("vo08", 11) });
    one(w("vo09", 0), w("vo09", 10) - 0.02, "LOOK FOR THE BAY", 98, A, "ON THE TITLE", Y, { ss: 108, sa: w("vo09", 7) }); one(w("vo09", 10), Z.home[0] + 0.12, "NOT THERE?", 106, A, "ASK WHOSE IT IS", Y, { ss: 104, sa: w("vo09", 12) });
  }
  const NOTES = [
    [0.25, Z.tied[0], ["A real case in Kuala Lumpur.", "Every bay is drawn here: 23 across, 18 down."], 1],
    [Z.tied[0] + 0.45, Z.fly[0], ["For a bay that is an \u201caccessory parcel\u201d:", "written on the flat\u2019s own strata title."]],
    [Z.fly[0] + 0.45, Z.law[0], ["Strata Titles Act 1985, sections 34(2) and 69."]],
    [Z.law[0] + 0.45, Z.deal[0], ["Strata Titles Act 1985, sections 34(2) and 69."]],
    [Z.deal[0] + 0.45, Z.park[0], ["The company bought 420 bays with the flat.", "414 of them were tied to it on paper."]],
    [Z.court[0] + 0.45, Z.high[0], ["High Court, 2022: the bays had to be used", "together with the flat."]],
    [Z.high[0] + 0.5, LET - 0.1, ["Court of Appeal, October 2024."]],
    [LET, Z.paper[0], ["Renting out your own bay? Ask your management first.", "Lawyers still disagree on it."]],
    [Z.paper[0] + 0.45, GONE - 0.1, ["No strata title yet?", "Look in your sale and purchase agreement."]],
    [GONE, Z.home[0], ["A bay on nobody\u2019s title is shared property.", "Strata Titles Act 1985, section 4."]],
  ];
  function note(t) { NOTES.forEach(([a, b, ls, dark]) => { if (t < a || t > b + 0.1) return; g.save(); g.globalAlpha *= pr(t, a, 0.25) * (1 - pr(t, b, 0.1)); if (dark) plate(540, 1198, 700, 78); ls.forEach((s, i) => text(s, 540, 1230 + i * 34, 27, C.cream, { sh: "rgba(10,2,40,.75)", d: 2 })); g.restore(); }); }

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  const PIC = { x: 540 - 132 - 26 * 0.84, y: 640 - 640 + 770 - 166 - 46.3 * 0.84, w: 52 * 0.84 }; // the picture on the wall of the flat, camera at rest
  const SEQ = [["tied", [1, 0], tied], ["fly", [1, 0], fly], ["law", [1, 0], law], ["deal", [0, -1], deal], ["park", [1, 0], park], ["court", [1, 0], court], ["high", [0, -1], high], ["paper", [1, 0], paper]];
  function world(t) {
    if (t < Z.tied[0]) return home(t);
    if (t >= Z.home[0]) { const k = 1 - pr(t, ...Z.home, E.io), a = 1 - pr(t, Z.home[0] + 0.5, 0.15); return a > 0 ? nest(() => home(t - F), () => paper(t), PIC, k, a) : home(t - F); }
    let i = SEQ.length - 1; while (t < Z[SEQ[i][0]][0]) i--;
    const [n, d, fn] = SEQ[i]; if (inside(t, Z[n])) push(() => (i ? SEQ[i - 1][2](t) : home(t)), () => fn(t), pr(t, ...Z[n], E.io), ...d); else fn(t);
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
