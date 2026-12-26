// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best and the reels after it.
// The line-up -> it is your front door -> your home stops there -> no shoes, plants, shelves -> they can take them -> 14 days, then the bin -> in a fire this is your way out -> look down the corridor, loops.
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
  const Z = { stop: [at("vo03", 0) - 0.4, 0.44], nope: [at("vo04", 0) - 0.4, 0.44], take: [at("vo05", 0) - 0.4, 0.42], store: [at("vo06", 0) - 0.4, 0.44], fire: [at("vo07", 0) - 0.42, 0.44], bring: [at("vo08", 0) - 0.4, 0.42], look: [at("vo08", 4) - 0.32, 0.42], home: [at("vo09", 0) - 0.4, 0.44] };
  // ---------- things ----------
  const CON = "#F3DFC2", CONS = "#DDC29C", BLUE = ["#2450C4", "#3F74E6", "#1B2F86"], TEALW = ["#0F7F83", "#23A9A0", "#0C4A57"], ROSE = ["#A5307A", "#D2559A", "#5C1B55"], INDI = ["#2C2478", "#4438A6", "#1C1650"];
  const cross = (x, y, r, k) => at2(x, y, () => { circ(0, 4, r, "rgba(27,17,71,.35)"); circ(0, 0, r, "#FFF"); circ(0, 0, r * 0.86, C.coral); line([[-r * 0.32, -r * 0.32], [r * 0.32, r * 0.32]], "#FFF", r * 0.22); line([[r * 0.32, -r * 0.32], [-r * 0.32, r * 0.32]], "#FFF", r * 0.22); }, { s: k });
  const coin = (x, y, s) => at2(x, y, () => { circ(0, 0, 26, C.yelS); circ(0, -2, 22, C.yel); circ(0, -2, 13, C.yelL); }, { s });
  const sofa = (x, y, s, c, d, l) => at2(x, y, () => { [-76, 76].forEach((q) => rect(q - 7, -16, 14, 16, "#7A3B12", 3)); rect(-88, -112, 176, 84, d, 24); rect(-94, -64, 188, 50, c, 16); rect(-104, -84, 34, 72, d, 16); rect(70, -84, 34, 72, d, 16); rect(-66, -74, 64, 26, l, 10); rect(2, -74, 64, 26, l, 10); }, { s });
  const strip = (c, x0 = -20, w = W + 40, vx = 540) => { rect(x0, FL, w, 84, c); clip(() => { g.beginPath(); g.rect(x0, FL, w, 84); }, () => { for (let i = -9; i <= 9; i++) line([[vx + i * 110, FL], [vx + i * 150, FL + 90]], "rgba(255,255,255,.1)", 4); line([[x0, FL + 34], [x0 + w, FL + 34]], "rgba(255,255,255,.1)", 4); }); rect(x0, FL, w, 9, "rgba(255,255,255,.25)"); };
  // the floors below: the same things outside every door, dimmed so the small print stays readable
  const PAINT = [C.coral, C.yel, C.mint, "#7FD8FF", "#B79CFF"];
  const under = (c) => { const b = mix(c, C.ink, 0.6); rect(-20, FL + 84, W + 40, H, b); rect(-20, FL + 84, W + 40, 12, mix(c, C.ink, 0.2)); [[1142, 9, 0.46], [1168, 9, 0.46], [1250, 20, 0.4], [1290, 12, 0.46]].forEach(([y, h, k]) => { rect(-20, y, W + 40, h, mix(c, C.ink, k)); for (let i = 0; i < 6; i++) rect(70 + i * 188 + (y % 3) * 24, y - 5, 16, h + 10, mix(c, C.ink, k - 0.14), 4); }); g.save(); g.globalAlpha *= 0.62; for (let j = 0; j < 3; j++) { const y = 1486 + j * 206; rect(-20, y - 166, W + 40, 166, mix(c, "#FFFFFF", 0.08)); rect(-20, y, W + 40, 10, mix(c, "#FFFFFF", 0.3)); for (let i = 0; i < 7; i++) { const x = 60 + i * 160, q = rnd(i * 7 + j * 29 + 3), d = mix(PAINT[(i * 2 + j) % 5], c, 0.45); rect(x - 48, y - 134, 96, 134, mix(CON, c, 0.4), 5); rect(x - 41, y - 127, 82, 127, d, 3); circ(x + 28, y - 60, 5, mix(C.yel, c, 0.2)); const k = mix(C.coral, c, 0.2); if (q < 0.42) [-13, 13].forEach((o) => { rect(x + o - 10, y - 44, 20, 46, k, 10); line([[x + o - 8, y - 26], [x + o, y - 37], [x + o + 8, y - 26]], mix(C.mint, c, 0.2), 4); }); else if (q < 0.62) { [-0.5, 0, 0.5].forEach((a) => at2(x, y - 28, () => ell(0, -20, 8, 24, mix(C.mintS, c, 0.15)), { r: a })); poly([[x - 18, y - 32], [x + 18, y - 32], [x + 13, y], [x - 13, y]], mix("#D9772B", c, 0.2)); } else if (q < 0.8) { rect(x - 30, y - 60, 60, 60, mix("#A9572A", c, 0.2), 4); [-44, -18].forEach((o) => rect(x - 24, y + o - 8, 48, 14, mix(CON, c, 0.3), 5)); } } } g.restore(); };
  const hall = ([w, l, f]) => { rect(-20, -20, W + 40, FL + 30, w); halo(540, 760, [980, 760, 540, 350], [0.12, 0.28, 0.46, 0.66].map((q) => mix(w, l, q))); rect(-20, FL - 26, W + 40, 26, mix(w, C.ink, 0.35)); under(f); strip(f); };
  const doorway = (x, y, w, h, c, cs, { num = "", open = 0, inside = null, s = 1 } = {}) => at2(x, y, () => {
    rect(-w / 2 - 22, -h - 22, w + 44, h + 22, CON, 10); rect(-w / 2 - 22, -h - 22, w + 44, 10, "#FFF1DA", 5);
    if (open > 0.01) clip(() => { g.beginPath(); g.rect(-w / 2, -h, w, h); }, () => { rect(-w / 2, -h, w, h, "#FFC876"); glow(0, -h * 0.62, w * 0.9, "#FFF3C4", 0.8); if (inside) inside(); });
    const e = w / 2 - open * w * 0.82, k = open * 34; poly([[-w / 2, -h], [e, -h - k * 0.5], [e, k], [-w / 2, 0]], open > 0.5 ? cs : c);
    if (open < 0.5) { const q = 1 - open * 1.6; [[-h + 34, h * 0.36], [-h * 0.5 + 12, h * 0.36]].forEach(([yy, hh]) => { rect(-w / 2 + 30 * q, yy, (w - 60) * q, hh, cs, 12); rect(-w / 2 + 38 * q, yy + 8, (w - 76) * q, hh - 8, mix(c, cs, 0.4), 10); }); circ(e - 26 * q, -h * 0.46, 13, C.yel); circ(e - 28 * q, -h * 0.46 - 3, 5, C.yelL); if (num) tag(num, -w / 2 + (w / 2) * q, -h + 66, 38, C.yel, C.ink, { s: q }); }
    else circ(e - 12, -h * 0.46, 10, C.yel);
  }, { s });
  // ---------- the suspects: a pair of slippers that can stand up, a potted plant, a shoe rack ----------
  const face = (x, y, r, gap, t, sd, o) => { const c = mod(t + sd, 2.7), b = { look: [0, 0], shock: 0, lid: 0.08, ...o }; b.blink = b.shock > 0.3 ? 0 : c < 0.14 ? Math.sin((c / 0.14) * Math.PI) : 0; eye(x - gap, y, r, b, o.body); eye(x + gap, y, r, b, o.body); const m = b.open || 0; if (m > 0.05) ell(x, y + r * 1.9, r * 0.5, r * 0.62 * m, C.ink); else { g.beginPath(); g.arc(x, y + r * 2.35, r * 0.6, Math.PI * 1.15, Math.PI * 1.85); g.lineWidth = r * 0.22; g.strokeStyle = C.ink; g.lineCap = "round"; g.stroke(); } };
  const SOLE = () => { g.beginPath(); g.moveTo(0, -250); g.bezierCurveTo(44, -250, 60, -214, 56, -170); g.bezierCurveTo(53, -130, 40, -110, 44, -66); g.bezierCurveTo(48, -22, 30, 0, 0, 0); g.bezierCurveTo(-30, 0, -48, -22, -44, -66); g.bezierCurveTo(-40, -110, -53, -130, -56, -170); g.bezierCurveTo(-60, -214, -44, -250, 0, -250); };
  const slipper = (x, y, s, t, { up = 1, sd = 0, r = 0, o = {} } = {}) => at2(x, y, () => {
    at2(9, 5, () => { SOLE(); fill("#9E2340"); }); SOLE(); fill(C.coral); clip(SOLE, () => { ell(0, -128, 42, 112, C.coralL); ell(0, -30, 40, 30, "rgba(158,35,64,.16)"); });
    const st = (c, w) => { g.beginPath(); g.moveTo(-52, -146); g.quadraticCurveTo(-30, -196, 0, -212); g.quadraticCurveTo(30, -196, 52, -146); g.strokeStyle = c; g.lineWidth = w; g.lineCap = "round"; g.stroke(); }; st("#1E8F78", 27); st(C.mint, 18); circ(0, -214, 11, "#FFF6E3");
    if (up > 0.6) face(0, -122, 19, 22, t, sd, { body: C.coralL, ...o });
  }, { sx: s, sy: s * lerp(0.34, 1, up), r });
  const pair = (x, y, s, t, { up = 1, air = 0, gap = 63, hop = 0, r = 0, o = {} } = {}) => { if (!air) ell(x, y + 3, 128 * s, 12 * s, "rgba(16,8,48,.34)"); [-1, 1].forEach((q, i) => slipper(x + q * gap * s, y - air - Math.abs(Math.sin(hop + i * 1.57)) * (hop ? 34 * s : 0), s, t, { up, sd: 1.3, r: r + q * 0.035, o })); };
  const plant = (x, y, s, t, { r = 0, o = {}, sy = 1 } = {}) => at2(x, y, () => { ell(0, 2, 84, 10, "rgba(16,8,48,.3)"); const w = Math.sin(t * 2) * 0.05; [[-0.95, 128, C.mintS], [0.95, 128, C.mintS], [-0.5, 168, "#36C79E"], [0.5, 168, "#36C79E"], [0, 188, C.mint]].forEach(([a, l, c]) => at2(0, -128, () => { ell(0, -l * 0.5, 27, l * 0.52, c); line([[0, 0], [0, -l * 0.8]], "rgba(15,90,74,.35)", 5); }, { r: a + w })); poly([[-74, -132], [74, -132], [54, 0], [-54, 0]], "#D9772B"); poly([[20, -132], [74, -132], [54, 0], [16, 0]], "#B85D1C"); rect(-84, -152, 168, 34, "#F0923F", 10); face(0, -82, 17, 24, t, 1.1, { body: "#D9772B", ...o }); }, { s, sy: s * sy, r });
  const rack = (x, y, s, t, { r = 0, o = {}, sy = 1 } = {}) => at2(x, y, () => { ell(0, 2, 124, 10, "rgba(16,8,48,.3)"); rect(-116, -252, 232, 252, "#7A3B12", 10); rect(-102, -238, 204, 224, "#5C2A0C", 6); [-168, -92].forEach((q) => rect(-102, q, 204, 12, "#A9572A")); [["#7FD8FF", -54, -170], [C.yel, 48, -170], ["#B79CFF", -50, -18], ["#FFFDF6", 52, -18]].forEach(([c, a, b]) => { [-19, 19].forEach((q) => { rect(a + q - 16, b - 42, 32, 42, c, 13); rect(a + q - 16, b - 12, 32, 12, "rgba(27,17,71,.25)", 5); }); }); rect(-128, -270, 256, 24, "#C4723A", 8); face(0, -132, 17, 34, t, 1.9, { body: "#A9572A", ...o }); }, { s, sy: s * sy, r });
  const mat = (x, y, s) => at2(x, y, () => { poly([[-150, -34], [150, -34], [186, 26], [-186, 26]], "#C98A2E"); poly([[-138, -28], [138, -28], [168, 18], [-168, 18]], "#E9AE4A"); }, { s });
  const wallLight = (x, y, on = 1) => { glow(x, y, 190, "#FFE9B8", 0.55 * on); rect(x - 24, y - 34, 48, 68, C.yelS, 14); rect(x - 18, y - 28, 36, 56, on > 0.5 ? "#FFF6DC" : "#8D86B8", 11); };
  const exitSign = (x, y, s, k = 1) => at2(x, y, () => { if (k > 0.3) glow(0, 0, 210, "#4CE0B3", 0.5 * k); rect(-118, -40, 236, 80, "#0B5A48", 12); rect(-110, -33, 220, 66, mix("#1C5F52", "#22B08C", k), 8); text("KELUAR", 0, 18, 50, mix("#7FA79C", "#FFFFFF", k)); }, { s });

  // ---------- 1 and 2. the line-up, which is really your front door ----------
  const YES = at("vo02", 0), OUT = at("vo02", 3), FLASH = 0.42;
  const chart = (b) => { if (b <= 0) return; const top = 470, h = (FL - top) * b; clip(() => { g.beginPath(); g.rect(270, top, 540, h); }, () => { rect(270, top, 540, FL - top, "#5B3FD0"); for (let i = 0; i < 13; i++) { const y = FL - 42 - i * 42, m = i % 2; rect(270, y, 540, m ? 3 : 6, m ? "#7B60E6" : "#A48DFF"); if (!m && i < 4) { [334, 746].forEach((x) => text(String((i + 1) * 10), x, y - 7, 22, "#D9CEFF")); } } }); rect(262, top - 14, 556, 26, "#2B1C74", 13); rect(266, top + h - 8, 548, 14, "#2B1C74", 7); };
  function door1(t) { // time below zero runs into the first frame
    const run = t < 0, z = run ? lerp(1, 2.3, pr(t, -0.78, 0.74, E.io)) : lerp(2.3, 1, pr(t, YES - 0.12, 0.85, E.io)), k = (z - 1) / 1.3, b = run ? pr(t, -1.02, 0.3, E.out) : 1 - pr(t, YES - 0.02, 0.42, E.io);
    const op = run ? 0.75 * pr(t, -2.05, 0.28, E.back) * (1 - pr(t, -1.36, 0.22, E.in)) : pr(t, OUT - 0.08, 0.32, E.back), fl = t >= FLASH ? hit(t, FLASH, 0.55) : 0;
    g.save(); g.translate(540, FL - 62 * k); g.scale(z, z); g.translate(-540, -FL);
    hall(BLUE); wallLight(214, 640); wallLight(866, 640);
    doorway(540, FL, 290, 500, "#FF8A5C", "#E0643C", { num: "12-3", open: op, inside: run ? null : () => bird("hornbill", 34, -2, { t, s: 1.5, look: [-0.5, 0.9], shock: 0.8, open: 0.5 + 0.3 * Math.sin(t * 14), w: 0.6 }) });
    mat(540, FL + 40, 1); chart(b);
    const hop = run ? clamp((t + 1.88) / 0.62) : 1, scared = t > FLASH && t < YES, after = t >= YES;
    if (hop > 0) pair(540, lerp(FL - 6, FL + 44, hop), 0.8 * lerp(0.72, 1, hop), t, { hop: hop < 1 ? hop * TAU + 0.01 : 0, up: 1, o: { look: run ? [Math.sin(t * 5) * 0.9, 0] : after ? [0.25, t > OUT ? -0.9 : 0] : [0.9 * Math.sin(t * 5), 0.1], shock: scared ? Math.max(0.35, fl) : after && t > OUT ? 0.4 : 0, open: scared && t < FLASH + 0.5 ? 0.9 : 0 } });
    const bk = run ? pr(t, -0.36, 0.26, E.back) : 1 - pr(t, YES - 0.05, 0.18, E.in); if (bk > 0) at2(540, FL + 20, () => { rect(-116, -31, 232, 70, "rgba(16,8,48,.35)", 9); rect(-116, -37, 232, 70, C.ink, 9); rect(-110, -31, 220, 58, "#F7F0FF", 6); text("BY-LAW 22(4)", 0, 10, 31, C.ink); }, { s: bk });
    g.restore();
    if (fl > 0.02) { g.save(); g.globalAlpha = 0.9 * fl; g.fillStyle = "#FFF"; g.fillRect(0, 0, W, H); g.restore(); }
  }

  // ---------- 3. your home stops at the door, seen from the side ----------
  const HOMEW = at("vo03", 4), DOORW = at("vo03", 8), COR = at("vo03", 10), ALLW = at("vo03", 13);
  function stop(t) {
    const pan = 640 * pr(t, COR - 0.18, 0.6, E.io), roll = pr(t, HOMEW - 0.2, DOORW + 0.06 - HOMEW + 0.2, E.lin), h = hit(t, DOORW + 0.06, 0.4), rx = lerp(120, 588, roll) - 10 * h;
    under(TEALW[2]); g.save(); g.translate(-pan, 0);
    rect(-20, -20, 660, FL + 30, "#F08A3C"); for (let i = 0; i < 11; i += 2) rect(-20 + i * 60, -20, 60, FL + 30, "#E67C2E"); rect(-20, FL - 24, 660, 24, "#FFD9A6");
    rect(640, -20, 1200, FL + 30, TEALW[0]); clip(() => { g.beginPath(); g.rect(640, -20, 1200, FL + 30); }, () => halo(1180, 760, [760, 560, 380], [0.14, 0.32, 0.52].map((q) => mix(TEALW[0], TEALW[1], q)))); rect(640, FL - 26, 1200, 26, mix(TEALW[0], C.ink, 0.35));
    strip("#8A4A1C", -20, 660, 300); strip(TEALW[2], 640, 1200, 1180);
    rect(70, 600, 130, 160, C.yelS, 6); rect(80, 610, 110, 140, "#9BE7FF", 4); poly([[80, 750], [120, 680], [150, 716], [170, 690], [190, 750]], C.mintS); sofa(170, FL, 1.5, C.mintS, "#178A6B", C.mint);
    rect(-20, FL + 4, rx + 20, 44, C.yelS, 0); rect(-20, FL + 2, rx + 20, 36, C.yel, 0); // the paint shows how far "yours" goes
    const ev = pr(t, COR, 0.5, E.out); if (ev > 0) { rect(652, FL + 4, 1180 * ev, 44, "#1E8F78"); rect(652, FL + 2, 1180 * ev, 36, C.mint); }
    [[900, "goose", C.coral, C.coralS, 11], [1190, "king", C.yel, C.yelS, 12], [1480, "goose", "#B79CFF", "#8C6BFF", 13]].forEach(([x, k, c, cs, w], i) => { const u = pr(t, at("vo03", w) - 0.12, 0.35, E.back); doorway(x, FL, 210, 430, c, cs, { num: "12-" + (4 + i), open: u }); if (u > 0.1) bird(k, x + 20, FL + 40, { t: t + i, s: (k === "king" ? 1.7 : 1.3) * clamp(u, 0.2, 1.1), f: i === 0 ? 1 : -1, look: [0.8, 0], open: t > ALLW ? 0.4 + 0.3 * Math.sin(t * 13 + i) : 0.1, w: t > ALLW ? 0.3 + 0.4 * Math.sin(t * 12 + i * 2) : 1.9 }); });
    rect(622, -20, 40, 566, "#7E3F5E"); rect(622, 546, 40, 16, "#5E2B49"); rect(658, 562, 14, FL - 562, "#FF8A5C", 4); // the wall cut through, the door swung out against it
    rect(622, FL - 4, 40, 60, C.coral, 6);
    const st = roll > 0 && roll < 1 ? Math.abs(Math.sin(t * 13)) * 9 : 0; bird("hornbill", rx - 196, FL + 26, { t, s: 1.5, look: [0.8, pan > 0 ? -0.3 : 0.5], air: st, rot: 0.06 * roll - 0.1 * h, shock: h > 0.3 ? 0.8 : 0, open: h > 0.2 ? 0.7 : 0.15, w: 0.35 });
    line([[rx - 116, FL - 118], [rx - 40, FL - 74], [rx - 14, FL - 30]], "#CFC9EE", 9); ell(rx - 14, FL - 6, 27, 34, C.yelS); ell(rx - 18, FL - 6, 24, 30, C.yel);
    if (h > 0.02) for (let i = 0; i < 7; i++) { const a = -2.6 + i * 0.32, d = 150 * (1 - h); circ(620 + Math.cos(a) * d, FL - 20 + Math.sin(a) * d, 12 * h, C.yel); }
    tag("YOURS", 300, FL - 400, 66, C.yel, C.ink, { s: pr(t, HOMEW - 0.05, 0.3, E.back), r: -0.05 }); 
    g.restore();
  }

  // ---------- 4. no shoes, no plants, no shelves, unless it is in writing ----------
  const N1 = at("vo04", 2), N2 = at("vo04", 6), N3 = at("vo04", 8), UNL = at("vo04", 9), OKY = at("vo04", 13), WRT = at("vo04", 15);
  function nope(t) {
    hall(ROSE); const q = [N1, N2, N3].map((a) => hit(t, a, 0.4)), sad = [N1, N2, N3].map((a) => (t > a ? 1 : 0)), dim = pr(t, UNL - 0.05, 0.4);
    [[185, C.mint, C.mintS, "12-3"], [540, C.yel, C.yelS, "12-4"], [895, "#7FD8FF", "#4BA8DB", "12-5"]].forEach(([x, c, cs, n]) => doorway(x, FL, 236, 450, c, cs, { num: n }));
    const o = (i) => ({ look: sad[i] ? [0, 0.9] : [0.5 * Math.sin(t * 3 + i), -0.2], shock: q[i] > 0.4 ? 1 : 0, lid: sad[i] ? 0.35 : 0, open: q[i] > 0.3 ? 0.8 : 0 }), sq = (i) => 1 - 0.3 * q[i];
    at2(185, FL + 50, () => pair(0, 0, 0.86, t, { o: o(0) }), { sx: 1 + 0.15 * q[0], sy: sq(0) }); plant(540, FL + 50, 0.95, t, { o: o(1), sy: sq(1) }); rack(895, FL + 50, 0.86, t, { o: o(2), sy: sq(2) });
    [[185, FL - 262, N1], [540, FL - 372, N2], [895, FL - 268, N3]].forEach(([x, y, a], i) => cross(x + (i - 1) * -14, y, 78, pr(t, a - 0.05, 0.22, E.back) * (1 + 0.15 * q[i]) * (1 - dim)));
    if (dim > 0) { g.save(); g.globalAlpha *= 0.5 * dim; g.fillStyle = "#2A0D3C"; g.fillRect(-20, -20, W + 40, H + 40); g.restore(); }
    const dn = pr(t, UNL - 0.1, 0.45, E.back); if (dn > 0) at2(540, lerp(-420, 762, dn), () => {
      rect(-222, -272, 460, 572, "rgba(16,8,48,.35)", 16); rect(-230, -284, 460, 572, "#FFFDF6", 16); rect(-230, -284, 460, 92, C.navy, 16); rect(-230, -220, 460, 28, C.navy); text("MANAGEMENT", 0, -220, 52, "#FFF6E3"); [0, 1, 2].forEach((i) => rect(-190, -156 + i * 38, 380 - i * 60, 16, "#DCD6F0", 8));
      const ok = pr(t, OKY - 0.05, 0.22, E.back); at2(0, 44, () => { box(-128, -66, 256, 126, 20); g.lineWidth = 13; g.strokeStyle = C.mintS; g.stroke(); text("YES", 0, 36, 108, C.mintS); }, { s: ok > 0 ? ok * (1 + 0.6 * (1 - ok)) : 0, r: -0.1 });
      rect(-170, 238, 340, 6, "#B9B0DC", 3); const w = pr(t, WRT - 0.06, 0.5, E.io); if (w > 0) { g.beginPath(); const n = Math.round(60 * w); let px = 0, py = 0; for (let i = 0; i <= n; i++) { px = -130 + i * 4.3; py = 214 - Math.sin(i * 0.62) * (26 - i * 0.28) - (i % 17 < 4 ? 14 : 0); i ? g.lineTo(px, py) : g.moveTo(px, py); } g.strokeStyle = C.navy; g.lineWidth = 7; g.lineCap = g.lineJoin = "round"; g.stroke(); at2(px, py, () => { poly([[0, 0], [12, -30], [30, -18]], "#FFF6E3"); poly([[12, -30], [30, -18], [92, -112], [74, -124]], C.coral); }); }
    }, { r: 0.03 * Math.sin(t * 2) * dn });
  }

  // ---------- 5. block the way out and they can take it ----------
  const WAY = at("vo05", 4), TAKE = at("vo05", 8) - 0.12, NOW = at("vo05", 11);
  const cap = (x, y, s, f) => at2(x, y, () => { g.beginPath(); g.moveTo(-6, -192); g.quadraticCurveTo(-6, -232, 32, -232); g.quadraticCurveTo(64, -230, 64, -196); g.closePath(); fill(C.navy); rect(-8, -202, 98, 14, C.ink, 7); circ(38, -213, 8, C.yel); }, { sx: s * f, sy: s });
  const trolley = (x, y, s, t, load) => at2(x, y, () => { ell(0, 2, 250, 12, "rgba(16,8,48,.3)"); line([[-226, -44], [-252, -250]], "#CFC9EE", 14); line([[-262, -250], [-236, -250]], C.coral, 18); if (load) load(); rect(-240, -58, 480, 26, C.navyL, 8); rect(-240, -40, 480, 8, C.navyS, 4); [-180, 180].forEach((q) => { circ(q, -20, 22, C.ink); circ(q, -20, 9, "#CFC9EE"); const a = t * 13; line([[q - Math.cos(a) * 9, -20 - Math.sin(a) * 9], [q + Math.cos(a) * 9, -20 + Math.sin(a) * 9]], C.ink, 3); }); }, { s });
  function take(t) {
    hall(TEALW); const go = pr(t, TAKE - 0.1, 1.15, E.lin), off = pr(t, NOW - 0.12, 0.6, E.in), tx = lerp(-420, 610, E.io(go)) + 1100 * off, bl = t > WAY - 0.05 && t < TAKE ? 0.5 + 0.5 * Math.sin((t - WAY) * 22) : go >= 0.8 ? 1 : 0.35;
    doorway(880, FL, 236, 430, "#2FA98C", "#1E8F78", { open: 0 }); exitSign(880, 508, 0.94, bl); at2(880, FL - 220, () => rect(-86, -8, 172, 18, "#CFF7EA", 9)); wallLight(560, 640); doorway(200, FL, 236, 430, C.coral, C.coralS, { num: "12-3", open: pr(t, NOW - 0.05, 0.25, E.back), inside: () => bird("hornbill", 30, 0, { t, s: 1.4, look: [0.9, 0.3], shock: 1, open: 0.8, w: 0.4 + 0.4 * Math.sin(t * 22) }) });
    const items = [[420, (x, y, s, o) => pair(x, y, 0.8 * s, t, { o, air: o.air })], [600, (x, y, s, o) => plant(x, y, 0.86 * s, t, { o })], [800, (x, y, s, o) => rack(x, y, 0.78 * s, t, { o })]], slot = [-150, 0, 142];
    const on = items.map(([x], i) => clamp((tx + 190 - x) / 210)), red = t > WAY - 0.05 && t < TAKE + 0.1 ? 0.5 + 0.5 * Math.sin((t - WAY) * 22) : 0;
    if (red > 0) { g.save(); g.globalAlpha *= 0.55 * red; rect(320, FL + 26, 700, 40, C.coral, 20); g.restore(); }
    items.forEach(([x, fn], i) => { if (on[i] < 1) { const u = on[i]; at2(lerp(x, tx + slot[2 - i], E.io(u)), lerp(FL + 48, FL - 6, u) - 170 * Math.sin(u * Math.PI), () => fn(0, 0, 1, { look: [u > 0 ? 0 : -0.8, 0], shock: go > 0 ? 1 : 0, open: go > 0 ? 0.8 : 0 }), { r: Math.sin(u * Math.PI) * 0.4 }); } });
    if (go > 0 && tx < 1500) { trolley(tx, FL + 54, 1, t, () => items.forEach(([, fn], i) => { if (on[i] >= 1) fn(slot[2 - i], -58 - Math.abs(Math.sin(t * 17 + i)) * 6, 1, { look: [-0.9, 0], shock: 0.8, open: 0.7, air: 0 }); })); const gx = tx - 330; bird("goose", gx, FL + 54, { t, s: 1.45, look: [0.8, 0], air: Math.abs(Math.sin(t * 15)) * 14, rot: 0.1, w: 0.5, lid: 0.3 }); at2(gx, FL + 54 - Math.abs(Math.sin(t * 15)) * 14, () => cap(0, 0, 1.45, 1), { r: 0.1 }); }
  }

  // ---------- 6. fourteen days behind bars, then the bin ----------
  const D14 = at("vo06", 2), CLM = at("vo06", 5), PAY = at("vo06", 11), AFT = at("vo06", 12), THR = at("vo06", 16), AWY = at("vo06", 18);
  function store(t) {
    hall(INDI); const n = clamp((t - D14 + 0.1) / (CLM + 0.35 - D14)), day = Math.max(1, Math.min(14, Math.ceil(n * 14))), over = t > AFT, sw = pr(t, AFT - 0.1, 0.4, E.io), u = clamp((t - THR + 0.05) / 0.6), lid = t < THR - 0.3 ? 0 : u < 1 ? pr(t, THR - 0.3, 0.2) : 1 - pr(t, THR + 0.55, 0.14, E.in), bang = hit(t, THR + 0.69, 0.4);
    // the cage
    const cx = 292, cw = 440, ct = 560; rect(cx - cw / 2, ct, cw, FL - ct + 40, "#150F3E", 10); glow(cx, 720, 230, "#FFC93C", 0.22);
    rect(cx - cw / 2 + 20, FL - 14, cw - 40, 54, "#3A2F8C", 6);
    const o = { look: over ? [0.9, 0] : [0.7 * Math.sin(t * 2.4), 0], shock: over ? 0.8 : 0, lid: over ? 0 : 0.3, open: over ? 0.7 : 0 };
    if (u <= 0) pair(cx, FL + 4, 1.12, t, { o });
    const sl = sw * 400; clip(() => { g.beginPath(); g.rect(cx - cw / 2 - 10, ct - 20, cw + 20, 600); }, () => { for (let i = 0; i < 7; i++) rect(cx - cw / 2 + 26 + i * 62 - sl, ct, 15, FL - ct + 40, "#9A93CF", 6); rect(cx - cw / 2 - sl, ct + 150, cw, 14, "#7D76B8"); }); rect(cx - cw / 2 - 12, ct - 22, cw + 24, 30, "#6A61A8", 10); rect(cx - cw / 2 - 12, FL + 26, cw + 24, 26, "#6A61A8", 10);
    // the calendar
    const f = (n * 14) % 1, aw = pr(t, AFT + 0.5, 0.25, E.in), X = 786, Y = 700; at2(X, Y, () => { rect(-168, -148, 352, 350, "rgba(16,8,48,.4)", 26); rect(-176, -160, 352, 350, "#FFFDF6", 26); rect(-176, -160, 352, 84, C.coral, 26); rect(-176, -110, 352, 34, C.coral); [-96, 96].forEach((q) => rect(q - 10, -186, 20, 56, C.ink, 10)); text(over ? "TIME'S UP" : "DAY", 0, -96, 52, "#FFF6E3"); text(String(day), 0, 128, 212, over ? C.coral : C.ink); if (n < 1 && n > 0) at2(0, -76, () => { rect(-176, 0, 352, 266, "#F1EBFF", 10); text(String(day), 0, 204, 212, C.ink); }, { sy: Math.max(0.02, 1 - f * 1.6 > 0 ? 1 - f * 1.6 : 0.02), a: f < 0.6 ? 1 : 0 }); }, { s: (1 + 0.05 * hit(t, CLM + 0.35, 0.4)) * (1 - aw), r: 0.02 * Math.sin(t * 40) * hit(t, AFT, 0.5) });
    // the charge, then the bin
    const pk = pr(t, PAY - 0.28, 0.25, E.back) * (1 - pr(t, AFT - 0.12, 0.15, E.in)); if (pk > 0) { at2(cx + 136, 790, () => { rect(-62, -58, 124, 128, C.yelS, 18); rect(-62, -66, 124, 128, C.yel, 18); g.beginPath(); g.arc(0, -66, 36, Math.PI, 0); g.lineWidth = 16; g.strokeStyle = "#CFC9EE"; g.stroke(); rect(-34, -22, 68, 14, C.ink, 7); }, { s: pk }); const cu = clamp((t - PAY + 0.12) / 0.34); if (cu > 0 && cu < 1) coin(lerp(640, cx + 136, cu), 774 - 260 * Math.sin(cu * Math.PI) + 0 * cu, 1.5); }
    const bk = pr(t, AFT + 0.4, 0.4, E.back); if (bk > 0) at2(786 + 520 * (1 - bk), FL + 56, () => { const back = () => rect(-124, -236, 248, 30, "#0F5A4A", 10); back(); if (u > 0 && u < 1) at2(lerp(cx - 786, 0, u), lerp(-54, -70, u) - 520 * Math.sin(u * Math.PI * 0.86), () => pair(0, 0, 1.12 * lerp(1, 0.72, u), t, { air: 1, o: { shock: 1, open: 1, look: [0, 0.4] } }), { r: u * 5.6 }); poly([[-118, -226], [118, -226], [94, 0], [-94, 0]], C.mintS); poly([[30, -226], [118, -226], [94, 0], [24, 0]], "#178A6B"); [-58, 0, 58].forEach((q) => rect(q - 7, -184, 14, 150, "rgba(15,90,74,.45)", 7)); at2(124, -236, () => { rect(-256, -20, 262, 30, C.mint, 12); rect(-152, -40, 54, 24, C.mintS, 9); }, { r: 1.3 * lid - 0.03 * bang }); }, { sy: 1 - 0.07 * bang, sx: 1 + 0.05 * bang });
  }

  // ---------- 7 and 8b. down the corridor: x -1..1, floor 2.37, ceiling -1.18, z is the distance from the eye ----------
  const VX = 540, VY = 640, P = (x, y, z) => [VX + (x * 540) / z, VY + (y * 540) / z], quad = (a, b, c, d, col) => poly([P(...a), P(...b), P(...c), P(...d)], col);
  function tunnel(t, cam, END, o) {
    const ze = Math.max(0.5, END - cam), near = 0.42, far = (z) => clamp(z / 9), col = (c, z) => mix(c, o.fog, o.fogK * far(z)); g.fillStyle = o.fog; g.fillRect(-20, -20, W + 40, H + 40);
    const [ex, ey] = P(-1, -1.18, ze), [fx, fy] = P(1, 2.37, ze); rect(ex, ey, fx - ex, fy - ey, col(o.wall, ze));
    const sc = 540 / ze; at2(VX, VY + 2.37 * sc, () => { doorway(0, 0, 250, 500, "#2FA98C", "#1E8F78", { open: o.exit || 0 }); exitSign(0, -604, 1.1, o.sign); if (o.exit > 0) glow(0, -250, 620, "#FFF6C8", 0.95 * o.exit); }, { s: (sc * 2.0) / 560 });
    for (let k = Math.ceil((cam + ze) / 0.75); k >= 0; k--) { const a = Math.max(near, k * 0.75 - cam), b = Math.min(ze, (k + 1) * 0.75 - cam); if (b <= near || a >= ze) continue; const alt = k % 2;
      quad([-1, 2.37, a], [1, 2.37, a], [1, 2.37, b], [-1, 2.37, b], col(alt ? o.floor : mix(o.floor, "#FFFFFF", 0.07), a)); quad([-1, -1.18, a], [1, -1.18, a], [1, -1.18, b], [-1, -1.18, b], col(o.ceil, a)); [-1, 1].forEach((s) => { quad([s, -1.18, a], [s, 2.37, a], [s, 2.37, b], [s, -1.18, b], col(s < 0 ? o.wall : mix(o.wall, C.ink, 0.12), a)); quad([s, 2.2, a], [s, 2.37, a], [s, 2.37, b], [s, 2.2, b], col(mix(o.wall, C.ink, 0.45), a)); }); }
    for (let k = 6; k >= 0; k--) { const a = Math.max(near, 0.9 + k * 1.5 - cam), b = 0.9 + k * 1.5 + 0.8 - cam; if (b > near && a < ze) { [-1, 1].forEach((s, i) => { const c = [C.coral, C.yel, "#7FD8FF", "#B79CFF"][(k * 2 + i) % 4]; quad([s * 0.995, 0.1, a], [s * 0.995, 2.37, a], [s * 0.995, 2.37, b], [s * 0.995, 0.1, b], col(CON, a)); quad([s * 0.99, 0.2, a + 0.07], [s * 0.99, 2.37, a + 0.07], [s * 0.99, 2.37, b - 0.07], [s * 0.99, 0.2, b - 0.07], col(mix(c, C.ink, s > 0 ? 0.14 : 0), a)); }); }
      const la = Math.max(near, 0.6 + k * 1.5 - cam), lb = 1.2 + k * 1.5 - cam; if (lb > near && la < ze) { const ty = P(0, -1.17, (la + lb) / 2)[1], on = o.light(k) * lerp(1, 0.2, clamp((150 - Math.abs(ty - 370)) / 40)); quad([-0.3, -1.17, la], [0.3, -1.17, la], [0.3, -1.17, lb], [-0.3, -1.17, lb], mix(col("#57508F", la), "#FFF6DC", on)); if (on > 0.4 && la > 0.7) { const [, y] = P(0, -1.17, (la + lb) / 2); glow(VX, y, 420 / la, "#FFF3C4", 0.28 * on); } } }
    if (o.arrows > 0) for (let k = 0; k < 9; k++) { const z = k * 0.9 + 0.8 - cam + 0.0, on = o.arrows * (0.45 + 0.55 * Math.sin(t * 9 - k * 1.1)); if (z - 0.26 > near && z + 0.45 < ze && on > 0) { g.save(); g.globalAlpha *= clamp(on); poly([P(-0.3, 2.36, z), P(0, 2.36, z + 0.45), P(0.3, 2.36, z), P(0.3, 2.36, z - 0.26), P(0, 2.36, z + 0.19), P(-0.3, 2.36, z - 0.26)], C.mint); g.restore(); } }
    (o.items || []).slice().sort((a, b) => b[2] - a[2]).forEach(([k, x, z, s = 1, e = {}]) => { const d = z - cam; if (d < near + 0.1 || d > ze) return; const [px, py] = P(x, 2.3, d), q = (1.75 * s) / d, eo = { o: { look: [0, 0], ...e } }; if (k === "shoes") pair(px, py, q, t, { ...eo, up: e.up === undefined ? 1 : e.up }); else (k === "plant" ? plant : rack)(px, py, q * 1.25, t, eo); });
  }
  const STR = at("vo07", 2), FIR = at("vo07", 6), WOUT = at("vo07", 10);
  function fire(t) {
    const a = Z.fire[0], cam = 0.25 * (t - a) + 6.6 * pr(t, FIR - 0.35, 2.0, E.io), off = clamp((t - STR + 0.2) / 0.25), clr = pr(t, at("vo07", 7) - 0.1, 0.5, E.io), sk = t > FIR ? 5 * hit(t, FIR, 0.8) : 0, sd = clr * 1.7;
    g.save(); g.translate(sk * Math.sin(t * 61), sk * Math.cos(t * 53));
    tunnel(t, cam, 8.6, { wall: mix("#9C3B52", "#57204A", off * 0.55), floor: mix("#6B2A4A", "#3A1740", off * 0.5), ceil: "#4A1C46", fog: "#1E0D33", fogK: 0.75, sign: 0.55 + 0.45 * Math.sin(t * 8), light: (k) => (off < 1 ? (rnd(Math.floor(t * 22) + k) > off ? 1 : 0) : 0), exit: pr(t, WOUT - 0.1, 0.4, E.back) * 0.98, arrows: clr, items: [["shoes", -0.42 - sd, 2.7, 1.1, { shock: 0.8, open: 0.5 }], ["plant", 0.42 + sd, 3.7, 1, { shock: 0.8, open: 0.5 }], ["rack", -0.3 - sd, 4.8, 1, { shock: 0.8, open: 0.5 }]] });
    g.restore(); glow(20, 1100, 640, "#FF7A2E", (0.4 + 0.12 * Math.sin(t * 19)) * off); glow(1060, 900, 560, "#FF5E3B", (0.32 + 0.12 * Math.sin(t * 23 + 1)) * off);
    const lv = lerp(-260, 500, pr(t, STR - 0.2, 1.5, E.io)) - 90 * pr(t, WOUT, 0.6); [["#2B1A42", 0.92, 0, 230], ["#3D2858", 0.85, 1.7, 190], ["#523A6E", 0.7, 3.1, 150]].forEach(([c, al, p, r], j) => { g.save(); g.globalAlpha *= al; rect(-60, -80, W + 120, Math.max(0, lv - 60 - j * 70 + 80), c); for (let i = 0; i < 9; i++) circ(i * 145 - 50 + 60 * Math.sin(t * 0.9 + i * 1.3 + p), lv - 90 - j * 74 + 26 * Math.sin(t * 1.7 + i * 2.1 + p), r * (0.8 + 0.3 * rnd(i + j * 9)), c); g.restore(); });
  }

  // ---------- 8a. bring them in ----------
  const INN = at("vo08", 3);
  function bring(t) {
    hall(BLUE); wallLight(214, 640); wallLight(866, 640); const u = clamp((t - INN + 0.35) / 0.55);
    doorway(540, FL, 290, 500, "#FF8A5C", "#E0643C", { num: "12-3", open: 1, inside: () => { if (u >= 1) pair(16, 6, 0.6, t, { o: { look: [0, -0.3], lid: 0.45 } }); else if (u > 0.62) pair(16 * u, 10, 0.6, t, { hop: u * 9 }); } });
    mat(540, FL + 40, 1); if (u <= 0.62) pair(540, lerp(FL + 44, FL + 6, u / 0.62), 0.8 * lerp(1, 0.8, u), t, { hop: u > 0 ? u * 9 : 0, o: { look: [0, -0.8] } });
    bird("hornbill", 868, FL + 44, { t, s: 1.55, f: -1, look: [0.8, 0.5], open: 0.2, w: 0.2 + 0.25 * Math.sin(t * 9) });
  }
  const LOOKW = at("vo08", 10), TELL = at("vo08", 14), HOW = at("vo08", 17);
  function look(t) {
    const cam = 0.22 * (t - Z.look[0]) + 0.35 * pr(t, LOOKW, 0.7, E.io), k = pr(t, TELL - 0.1, 0.75, E.io);
    const bad = () => tunnel(t, cam, 8, { wall: "#8A7F66", floor: "#5A5148", ceil: "#6B624F", fog: "#3A3340", fogK: 0.7, sign: rnd(Math.floor(t * 9)) > 0.5 ? 0.9 : 0.1, light: (i) => (i % 3 === 1 ? (rnd(Math.floor(t * 14) + i) > 0.45 ? 0.9 : 0.1) : i % 3 ? 0.15 : 0.75), items: [["shoes", 0.5, 2.1, 0.9], ["rack", -0.62, 2.7, 0.9], ["plant", 0.62, 3.3, 0.9], ["shoes", -0.2, 4, 0.9], ["rack", 0.6, 5, 0.9], ["plant", -0.6, 5.8, 0.9]] });
    const good = () => tunnel(t, cam, 8, { wall: "#2FB5A6", floor: "#1F5E8A", ceil: "#1C8C86", fog: "#0F5A6B", fogK: 0.55, sign: 1, light: () => 1, items: [] });
    if (k < 1) bad(); if (k > 0) { const x = lerp(W + 160, -160, k), e = (y) => x + (H / 2 - y) * 0.14; clip(() => { g.beginPath(); g.moveTo(e(0), 0); g.lineTo(W + 20, 0); g.lineTo(W + 20, H); g.lineTo(e(H), H); g.closePath(); }, good); if (k < 1) line([[e(-20), -20], [e(H + 20), H + 20]], "#FFF6E3", 14); }
    const j = pr(t, Z.look[0] + 0.25, 0.5, E.back); bird("hornbill", lerp(-160, 150, j), 1100, { t, s: 2.3, look: [0.8, -0.2], open: k > 0.5 ? 0.4 : 0.1, shock: k < 0.5 && t > LOOKW ? 0.5 : 0, w: k > 0.6 ? 0.2 + 0.3 * Math.sin(t * 12) : 1.9 }); bird("king", lerp(1260, 930, j), 1100, { t: t + 1, s: 2.2, f: -1, look: [0.8, -0.2], lid: k < 0.5 ? 0.45 : 0.1 });
    if (k > 0.9) [[300, 560, 0], [790, 640, 0.25], [560, 860, 0.5]].forEach(([x, y, d]) => { const s = Math.max(0, Math.sin((t - TELL - d) * 5)); at2(x, y, () => { poly([[0, -46], [9, -9], [46, 0], [9, 9], [0, 46], [-9, 9], [-46, 0], [-9, -9]], "#FFFBE6"); }, { s }); });
  }

  // ---------- fixed on screen: titles, small print, the ask ----------
  function button(t) {
    const f = at("vo09", 0), n = at("vo09", 1), m = at("vo09", 2), tap = fin("vo09") + 0.04, gone = 1 - pr(t, F - 0.52, 0.2, E.in), k = pr(t, f - 0.05, 0.4, E.back) * gone, p1 = hit(t, tap, 0.35); if (k <= 0) return;
    at2(540, 331, () => { rect(-352, -62, 704, 142, "#8E2340", 44); at2(0, 12 * p1, () => { rect(-352, -74, 704, 138, C.coral, 44); rect(-328, -65, 656, 18, "rgba(255,255,255,.22)", 9); text("Follow senanghomes", 0, 20, 66, "#FFF", { sh: C.coralS }); }); }, { s: 0.88 * k * (1 + 0.04 * hit(t, n, 0.4)) });
    const q = pr(t, m - 0.05, 0.35, E.back) * gone; if (q > 0) at2(540, 426, () => text("for more information like this", 0, 12, 42, C.cream, { sh: C.ink }), { s: q });
  }
  function heads(t) {
    const fit = (s, z) => { g.font = `800 ${z}px Outfit`; return Math.min(z, (z * 984) / g.measureText(s).width); }, one = (a, b, s, size, c, sub, sc, { ss = 50, sa = a } = {}) => { if (t < a - 0.05 || t >= b) return; size = fit(s, size); if (sub) ss = fit(sub, ss); const k = a <= 0 ? 1 : pr(t, a - 0.05, 0.3, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in), u = a <= 0 ? 1 : pr(t, sa - 0.05, 0.3, E.back); at2(540, 326, () => text(s, 0, 28, size, c, { sh: C.ink }), { s: k * o }); if (sub && u > 0) at2(540, 428, () => text(sub, 0, 14, ss, sc, { sh: C.ink }), { s: u * o }); };
    const w = (v, i) => at(v, i) - 0.02, A = C.cream, Y = C.yel, R = "#FFB3AE", M = "#8CF2D0"; const T1 = ["YOUR SHOES ARE", 108, A, "BREAKING THE RULES", Y, { ss: 104 }];
    if (t > F - 0.38) return one(F - 0.33, 99, ...T1);
    one(0, w("vo02", 0) - 0.02, ...T1);
    one(w("vo02", 0), Z.stop[0] + 0.12, "YES, THE ONES", 104, A, "OUTSIDE YOUR DOOR", Y, { ss: 104, sa: w("vo02", 3) });
    one(w("vo03", 3), w("vo03", 9) - 0.02, "YOUR HOME STOPS", 104, A, "AT THE DOOR", Y, { ss: 108, sa: w("vo03", 6) }); one(w("vo03", 9), Z.nope[0] + 0.12, "THE CORRIDOR", 106, A, "IS EVERYONE'S", M, { ss: 108, sa: w("vo03", 11) });
    one(w("vo04", 1), w("vo04", 5) - 0.02, "NO SHOES", 112, A); one(w("vo04", 5), w("vo04", 9) - 0.02, "NO PLANTS", 112, A, "NO SHELVES", A, { ss: 112, sa: w("vo04", 7) }); one(w("vo04", 9), Z.take[0] + 0.12, "UNLESS THEY SAY YES", 96, A, "IN WRITING", M, { ss: 110, sa: w("vo04", 14) });
    one(w("vo05", 2), w("vo05", 6) - 0.02, "BLOCK THE WAY OUT", 100, A); one(w("vo05", 6), Z.store[0] + 0.12, "THEY CAN TAKE IT", 104, A, "NO WARNING", R, { ss: 110, sa: w("vo05", 11) });
    one(w("vo06", 0), w("vo06", 7) - 0.02, "YOU GET 14 DAYS", 106, A, "TO CLAIM THEM", Y, { ss: 104, sa: w("vo06", 4) }); one(w("vo06", 7), w("vo06", 12) - 0.02, "YOU MAY HAVE", 104, A, "TO PAY", Y, { ss: 110, sa: w("vo06", 10) }); one(w("vo06", 12), Z.fire[0] + 0.12, "AFTER THAT", 106, A, "INTO THE BIN", R, { ss: 108, sa: w("vo06", 16) });
    one(w("vo07", 0), w("vo07", 3) - 0.02, "WHY SO STRICT?", 108, A); one(w("vo07", 4), Z.bring[0] + 0.12, "IN A FIRE, THIS IS", 100, A, "YOUR WAY OUT", M, { ss: 110, sa: w("vo07", 9) });
    one(w("vo08", 0), Z.look[0] + 0.12, "SO BRING", 108, A, "THEM IN", Y, { ss: 112, sa: w("vo08", 2) }); one(w("vo08", 5), w("vo08", 10) - 0.02, "VIEWING A CONDO?", 104, A); one(w("vo08", 10), w("vo08", 14) - 0.02, "LOOK DOWN", 108, A, "THE CORRIDOR", Y, { ss: 108, sa: w("vo08", 12) }); one(w("vo08", 14), Z.home[0] + 0.12, "IT SHOWS HOW", 104, A, "THE PLACE IS RUN", M, { ss: 104, sa: w("vo08", 18) });
  }
  const NOTES = [
    [0.25, Z.stop[0], ["Strata Management Regulations 2015, by-law 22(4).", "Strata homes in Peninsular Malaysia. Tenants too."]],
    [Z.stop[0] + 0.45, Z.nope[0], ["The law calls it \u201ccommon property\u201d:", "shared by two homes or more."]],
    [Z.nope[0] + 0.45, Z.take[0], ["By-law 22(4): \u201cshoes, potted plants and flowers,", "cabinets, shelves, vehicles and the like\u201d."]],
    [Z.take[0] + 0.45, Z.store[0], ["By-law 20: fire escape routes must stay clear.", "Things can be removed \u201cwithout prior notice\u201d."]],
    [Z.store[0] + 0.45, Z.fire[0], ["By-law 20(2): 14 days from the date on the notice.", "The law sets a limit on the charge."]],
    [Z.fire[0] + 0.45, Z.bring[0], ["Fire escape routes include stairways,", "landings and passageways. By-law 20(1)."]],
    [Z.look[0] + 0.45, Z.home[0], ["This one is our tip, not a rule."]],
  ];
  function note(t) { NOTES.forEach(([a, b, ls]) => { if (t < a || t > b + 0.1) return; g.save(); g.globalAlpha *= pr(t, a, 0.25) * (1 - pr(t, b, 0.1)); rect(180, 1200, 720, 28 + ls.length * 34, "rgba(20,10,56,.72)", 16); ls.forEach((s, i) => text(s, 540, 1234 + i * 34, 27, C.cream, { sh: "rgba(10,2,40,.75)", d: 2 })); g.restore(); }); }

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  const SEQ = [["stop", [1, 0], stop], ["nope", [1, 0], nope], ["take", [1, 0], take], ["store", [0, 1], store], ["fire", [0, -1], fire], ["bring", [1, 0], bring], ["look", [1, 0], look], ["home", [-1, 0], (t) => door1(t - F)]];
  function world(t) {
    if (t < Z.stop[0]) return door1(t);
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
