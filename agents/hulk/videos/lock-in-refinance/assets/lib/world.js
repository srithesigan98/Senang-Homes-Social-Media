// The whole film as one function of time, drawn flat on a canvas: frame(t). Drawing kit from ../late-keys.
// Site (house, phone line, bank) -> Space (the lock-in is a force field) -> Pit (100 coins deep) -> Clock (three starting days) -> Space -> Site.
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
  const coin = (x, y, r, spin = 0) => at2(x, y, () => { circ(0, 0, r, C.yelS); circ(0, -r * 0.08, r * 0.84, C.yel); rect(-r * 0.13, -r * 0.48, r * 0.26, r * 0.86, C.yelS, r * 0.1); }, { sx: 0.25 + 0.75 * Math.abs(Math.cos(spin)), sy: 1 });
  const burst = (t, a, x, y, n, { r = 17, vx = 420, vy = 900, gy = 2100, life = 0.95, seed = 0 } = {}) => {
    const u = t - a; if (u < 0 || u > life) return;
    for (let i = 0; i < n; i++) { const p = rnd(i + seed) * 2 - 1, q = 0.55 + rnd(i * 5 + seed) * 0.6; coin(x + p * vx * u, y - vy * q * u + 0.5 * gy * u * u, r * (0.7 + rnd(i * 9 + seed) * 0.6) * clamp((life - u) * 5), u * 9 + i); }
  };

  // ---------- cast (own designs: a hornbill, a goose, an owl in glasses) ----------
  const wing = (x, y, ang, len, c, cs, tip) => at2(x, y, () => { ell(len * 0.46, 0, len * 0.54, len * 0.27, cs); ell(len * 0.44, -len * 0.05, len * 0.5, len * 0.21, c); if (tip) ell(len * 0.86, 0, len * 0.16, len * 0.13, tip); }, { r: ang });
  const eye = (x, y, r, b, body) => {
    const k = 1 + 0.35 * b.shock; circ(x, y, r * k, "#FFFFFF"); const px = clamp(b.look[0], -1, 1) * r * 0.36, py = clamp(b.look[1], -1, 1) * r * 0.36;
    circ(x + px, y + py, r * (0.56 - 0.14 * b.shock), C.ink); circ(x + px + r * 0.16, y + py - r * 0.2, r * 0.17, "#FFF");
    const bl = Math.max(b.lid, b.blink); if (bl > 0) clip(() => { g.beginPath(); g.arc(x, y, r * k + 1, 0, TAU); }, () => rect(x - r * 2, y - r * k - 2, r * 4, (r * k * 2 + 4) * bl, body));
  };
  const legs = (c, x1 = -14, x2 = 16) => [x1, x2].forEach((x) => { line([[x, -24], [x, -4]], c, 7); line([[x - 5, -2], [x + 15, -2]], c, 7); });
  function bird(kind, x, y, o = {}) {
    const t = o.t || 0, seed = { hornbill: 1.3, goose: 0, owl: 2.1 }[kind], c = (t * 1 + seed * 1.7) % 3.1;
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
        if (b.beard > 0) { g.beginPath(); g.moveTo(34, -112); g.quadraticCurveTo(58, -100, 74, -98); g.quadraticCurveTo(66, -96 + 44 * b.beard, 62 + Math.sin(t * 3) * 3, -104 + 108 * b.beard); g.quadraticCurveTo(34, -96 + 40 * b.beard, 34, -112); fill("#B9B2E3"); [0.25, 0.5, 0.75].forEach((q) => line([[lerp(38, 66, q), -98], [lerp(50, 62, q), -100 + 74 * b.beard]], "#DAD5F3", 4)); }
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
        if (b.hat) { g.beginPath(); g.arc(nx + 1, ny - 22, 32, Math.PI, 0); fill(C.yel); g.beginPath(); g.arc(nx + 1, ny - 22, 32, Math.PI, Math.PI * 1.36); g.lineTo(nx + 1, ny - 22); fill(C.yelS); rect(nx - 36, ny - 28, 84, 10, C.yelS, 5); rect(nx - 5, ny - 57, 13, 32, C.yelL, 6); }
        const f = Math.sin(t * 5) * 5; at2(27, -112, () => { g.beginPath(); g.moveTo(-14, 2); g.quadraticCurveTo(-44, 4 + f, -72, -8 - f); g.lineTo(-68, 18 - f); g.quadraticCurveTo(-38, 26 + f, -10, 16); g.closePath(); fill(C.coralS); rect(-25, -11, 52, 25, C.coral, 12); }, { r: -0.1 });
        wing(-16, -78, b.w, 78, C.goose, C.gooseS, C.ink);
      } else { // the banker
        if (b.legs) legs(C.billS, -16, 14); const W1 = "#B5713D", W2 = "#93562B", W3 = "#F6D9B0";
        poly([[-46, -146], [-56, -194], [-16, -166]], W2); poly([[46, -146], [58, -194], [18, -166]], W1);
        const body = () => { g.beginPath(); g.moveTo(-54, -70); g.bezierCurveTo(-58, -132, -42, -168, 0, -168); g.bezierCurveTo(42, -168, 58, -132, 54, -70); g.bezierCurveTo(52, -24, 28, -12, 0, -12); g.bezierCurveTo(-28, -12, -52, -24, -54, -70); };
        body(); fill(W1); clip(body, () => { ell(-48, -60, 34, 100, W2); ell(8, -44, 38, 46, W3); });
        poly([[-24, -86], [6, -74], [-20, -60]], C.coral); poly([[36, -86], [6, -74], [32, -60]], C.coralS); circ(6, -73, 7, C.yel);
        [-17, 29].forEach((x) => circ(x, -122, 27, W3)); const op = b.open * 13; poly([[-3, -110], [15, -110], [6, -92 + op]], C.billS); poly([[-5, -114], [17, -114], [6, -94]], C.bill);
        [-17, 29].forEach((x) => { eye(x, -122, 15, b, W2); g.beginPath(); g.arc(x, -122, 23, 0, TAU); g.lineWidth = 5; g.strokeStyle = C.yel; g.stroke(); }); wing(-22, -84, b.w, 66, W2, "#7A4420");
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

  // ---------- the money, checked on load ----------
  const LOAN = 500000, FEE = LOAN * 0.03, pay = (r, n = 420) => (LOAN * r) / 12 / (1 - (1 + r / 12) ** -n), SAVE = 150;
  console.assert(FEE === 15000 && Math.abs(pay(0.043) - pay(0.038) - SAVE) < 1 && FEE / SAVE === 100, "money does not add up");
  const rm = (n) => "RM" + Math.round(n).toLocaleString("en-US");

  // ---------- lettering and props ----------
  const big = (s, y, size, c, sh, { k = 1, w = 880 } = {}) => { if (k <= 0) return; g.font = `800 ${size}px Outfit`; const z = Math.min(size, (size * w) / g.measureText(s).width); at2(540, y - z * 0.35, () => text(s, 0, z * 0.35, z, c, { sh }), { s: k }); };
  const note = (s, y) => { const L = s.split("|"); g.font = "800 30px Outfit"; const w = Math.max(...L.map((l) => g.measureText(l).width)) + 44; rect(540 - w / 2, y - 37, w, L.length * 38 + 14, "rgba(21,6,38,.72)", 16); L.forEach((l, i) => text(l, 540, y + i * 38, 30, C.cream)); };
  const pop = (t, a, d = 0.35) => pr(t, a, d, E.back);
  const talk = (t, a, b) => (t > a && t < b ? 0.35 + 0.35 * Math.sin(t * 19) : 0);
  const handset = (x, y, s, f = 1, r = 0) => at2(x, y, () => { g.beginPath(); g.moveTo(4, -46); g.quadraticCurveTo(-30, 0, 4, 46); g.lineWidth = 21; g.lineCap = "round"; g.strokeStyle = C.coral; g.stroke(); [-46, 46].forEach((q) => { rect(-6, q - 18, 28, 36, C.coralS, 10); rect(-10, q - 17, 20, 34, C.coral, 9); }); }, { sx: s * f, sy: s, r });
  const curl = (a, b, sag, c, t) => { const p = []; for (let i = 0; i <= 90; i++) { const k = i / 90, x = lerp(a[0], b[0], k), y = lerp(a[1], b[1], k) + Math.sin(k * Math.PI) * sag; p.push([x + Math.cos(k * 90) * 7, y + Math.sin(k * 90) * 7 + Math.sin(t * 5 + k * 6) * 2]); } line(p, c, 5); };
  const lock = (x, y, s, { c = C.yel, cs = C.yelS, open = 0, q = 0, r = 0 } = {}) => at2(x, y, () => {
    at2(38, -34, () => { g.beginPath(); g.moveTo(-76, 6); g.lineTo(-76, -28); g.arc(-38, -28, 38, Math.PI, 0); g.lineTo(0, 6); g.lineWidth = 21; g.lineCap = "round"; g.strokeStyle = "#CFC9EE"; g.stroke(); g.lineWidth = 7; g.strokeStyle = "#FFFDF6"; g.stroke(); }, { r: open * 0.55 });
    rect(-66, -30, 132, 104, cs, 22); rect(-66, -36, 132, 100, c, 22); rect(-54, -28, 108, 9, "rgba(255,255,255,.35)", 5);
    if (q) text("?", 0, 41, 78, C.ink); else { circ(0, 4, 14, C.ink); rect(-6, 8, 12, 32, C.ink, 5); }
  }, { s, r });
  const bankMini = (x, y, s, c, cs) => at2(x, y, () => { rect(-62, -12, 124, 12, cs, 3); [-44, -8, 28].forEach((d) => { rect(d, -62, 18, 52, C.cream, 3); rect(d + 11, -62, 7, 52, C.creamS); }); rect(-58, -72, 116, 12, cs, 3); poly([[-66, -72], [0, -110], [66, -72]], c); circ(0, -84, 8, C.yel); }, { s });
  const card = (x, y, s, r, t, ring) => at2(x, y, () => { // the page with the end date on it
    rect(-92, -96, 200, 226, "rgba(20,8,60,.4)", 18); rect(-100, -110, 200, 226, C.cream, 18); box(-100, -110, 200, 62, [18, 18, 0, 0]); fill(C.coral); [-52, 52].forEach((d) => rect(d - 6, -128, 12, 34, C.ink, 6)); text("LOCK-IN", 0, -64, 38, "#FFF");
    for (let i = 0; i < 20; i++) rect(-80 + (i % 5) * 34, -34 + Math.floor(i / 5) * 35, 24, 24, i === 13 ? C.yel : "#EAD6C6", 6);
    if (ring > 0) { g.beginPath(); g.ellipse(34, 48, 34, 30, -0.2, -1.2, -1.2 + TAU * ring); g.lineWidth = 9; g.lineCap = "round"; g.strokeStyle = C.coral; g.stroke(); }
  }, { s, r });

  // ---------- Site: a house and a bank joined by the phone line ----------
  const G = 1060, TX = 150, UX = 965, DY = 1400, bend = (x, y, r, a, b) => Array.from({ length: 13 }, (_, i) => { const q = ((a + ((b - a) * i) / 12) * Math.PI) / 180; return [x + Math.cos(q) * r, y + Math.sin(q) * r]; }); // the glass tube: down from the savings, across, up into the bank
  const TUBE = [[TX, G], ...bend(TX + 90, DY - 90, 90, 180, 90), ...bend(UX - 90, DY - 90, 90, 90, 0), ...bend(UX - 34, 806, 34, 0, -180)], LEN = [0];
  for (let i = 1; i < TUBE.length; i++) LEN.push(LEN[i - 1] + Math.hypot(TUBE[i][0] - TUBE[i - 1][0], TUBE[i][1] - TUBE[i - 1][1]));
  const tube = (k) => { const d = clamp(k) * LEN[LEN.length - 1]; let i = 1; while (LEN[i] < d && i < LEN.length - 1) i++; const q = (d - LEN[i - 1]) / (LEN[i] - LEN[i - 1]); return [lerp(TUBE[i - 1][0], TUBE[i][0], q), lerp(TUBE[i - 1][1], TUBE[i][1], q)]; };
  function soil(t) {
    rect(-400, G, 1900, 1300, "#6B2350"); g.beginPath(); g.moveTo(-400, 1270); g.quadraticCurveTo(200, 1220, 560, 1280); g.quadraticCurveTo(900, 1330, 1500, 1240); g.lineTo(1500, 2400); g.lineTo(-400, 2400); fill("#541A47");
    g.beginPath(); g.moveTo(-400, 1560); g.quadraticCurveTo(300, 1630, 640, 1550); g.quadraticCurveTo(980, 1480, 1500, 1580); g.lineTo(1500, 2400); g.lineTo(-400, 2400); fill("#3E133C"); g.beginPath(); g.moveTo(-400, 1790); g.quadraticCurveTo(300, 1730, 700, 1800); g.quadraticCurveTo(1000, 1850, 1500, 1760); g.lineTo(1500, 2400); g.lineTo(-400, 2400); fill("#2C0D31");
    for (let i = 0; i < 40; i++) ell(rnd(i + 60) * 1080, 1090 + rnd(i * 3 + 5) * 800, 7 + rnd(i) * 15, 5 + rnd(i * 2) * 8, "rgba(255,190,190,.12)", rnd(i) * 3);
    at2(330, 1660, () => { ell(0, 0, 76, 50, "#F3DCC4"); poly([[40, -34], [150, 4], [146, 30], [40, 40]], "#F3DCC4"); circ(18, -12, 16, "#3E133C"); circ(118, 4, 6, "#3E133C"); for (let i = 0; i < 6; i++) poly([[56 + i * 15, 32], [68 + i * 15, 31], [62 + i * 15, 48]], "#FFF6E3"); }, { r: 0.12 });
    [[760, 1640, "#7FD8FF", "#3FA9DC"], [830, 1690, C.mint, C.mintS], [700, 1700, "#C79BFF", "#8E6BE0"]].forEach(([x, y, a, b]) => { poly([[x - 34, y], [x, y - 44], [x + 34, y], [x, y + 60]], a); poly([[x, y - 44], [x + 34, y], [x, y + 60]], b); });
    rect(-400, G, 1900, 24, C.mintS); rect(-400, G, 1900, 11, C.mint);
  }
  function site(t, end) {
    const ask = end ? at("vo08", 8) : 0, ans = end ? fin("vo08") + 0.02 : 0, zero = end ? at("vo09", 4) : 0, hook = at("vo01", 4), flow = end ? 0 : 1;
    g.fillStyle = "#3A1572"; g.fillRect(-20, -20, W + 40, H + 40); halo(545, 960, [860, 650, 470, 310], ["#4C1B80", "#6E248C", "#9A3192", "#CB4B8C"]); stars(40, 20, 640, t); circ(545, 850, 104, "#FFD08A"); circ(545, 850, 84, "#FFE3AE");
    [[-20, 180, 90], [500, 250, 60], [566, 330, 26], [1010, 220, 90]].forEach(([x, h, w]) => rect(x, G - h, w, h, "#5E2184", 6)); cloud(520 + t * 6, 640, 0.6, "#8A3096"); cloud(-30 + t * 5, 610, 0.6, "#5E2184");
    // the house, cut open
    rect(58, 672, 444, G - 672, "#7A2E8E", 10); rect(76, 690, 408, G - 690, "#FF9C74"); rect(76, 690, 408, 120, "#FFB489"); g.beginPath(); g.ellipse(300, 720, 200, 330, 0, 0, Math.PI); fill("#FFC79C"); poly([[22, 690], [280, 568], [538, 690]], C.coralS); poly([[22, 680], [280, 558], [538, 680]], C.coral); circ(280, 634, 22, "#FFE9B8"); circ(280, 634, 15, "#7FD8FF");
    rect(270, 712, 92, 78, C.cream, 6); rect(278, 720, 76, 62, "#2B8FC4", 4); poly([[278, 782], [308, 744], [328, 766], [342, 752], [354, 782]], C.mint); line([[430, 690], [430, 742]], C.ink, 4); poly([[404, 772], [456, 772], [442, 738], [418, 738]], C.yel); glow(430, 790, 110, "#FFE08A", 0.55); rect(76, G - 14, 408, 14, "#B5476A");
    // savings tank with the phone on it
    const lvl = end ? 1 : 1 - 0.72 * pr(t, 0, 3.1, E.lin); rect(TX - 58, 868, 116, 178, "rgba(43,20,90,.28)", 16); clip(() => box(TX - 54, 872, 108, 170, 13), () => { const top = 1042 - 164 * lvl; for (let r = 0; r < 9; r++) for (let c = 0; c < 4; c++) { const y = 1032 - r * 21; if (y > top - 6) coin(TX - 42 + c * 28 + (r % 2) * 9, y, 15, 0); } }); box(TX - 58, 868, 116, 178, 16); g.lineWidth = 6; g.strokeStyle = "rgba(255,246,227,.85)"; g.stroke(); rect(TX - 42, 884, 9, 120, "rgba(255,255,255,.55)", 5); tag("SAVINGS", TX, 966, 23, C.ink, C.cream, { px: 9, h: 34 });
    const ring = end ? hit(t, at("vo08", 1), 1) : hit(t, 0, 0.9), sk = Math.sin(t * 70) * 4 * ring; at2(TX + sk, 866, () => { poly([[-52, 0], [-34, -52], [34, -52], [52, 0]], C.coralS); poly([[-52, -6], [-33, -56], [33, -56], [52, -6]], C.coral); circ(0, -28, 21, C.cream); circ(0, -28, 9, C.coral); [-38, 38].forEach((x) => rect(x - 9, -70, 18, 18, C.coralS, 5)); });
    // the bank, cut open
    rect(612, 722, 416, G - 722, "#2B2F73"); rect(634, 736, 372, G - 736, "#1B6E7A"); g.beginPath(); g.ellipse(800, 740, 190, 300, 0, 0, Math.PI); fill("#23909A"); [612, 700, 912, 996].forEach((x, i) => { if (i === 1 || i === 2) return; rect(x - 6, 740, 44, G - 740, C.cream); rect(x + 20, 740, 18, G - 740, C.creamS); }); poly([[584, 728], [820, 596], [1056, 728]], "#474DA3"); poly([[640, 716], [820, 616], [1000, 716]], C.navy); text("BANK", 820, 706, 52, C.yel); rect(590, 722, 460, 22, "#6A70C8", 5); rect(590, G - 14, 460, 14, "#474DA3");
    soil(t);
    // coins on the bank's side, then the tube over them
    const got = end ? 0 : pr(t, 0, 3.1, E.lin); for (let i = 0; i < 30; i++) if (i < got * 30 + 3 * flow) { const r = i < 9 ? 0 : i < 17 ? 1 : i < 23 ? 2 : i < 27 ? 3 : 4, a = [0, 9, 17, 23, 27][r], n = [9, 8, 6, 4, 3][r]; coin(900 + (i - a - (n - 1) / 2) * 19, G - 14 - r * 20, 15, 0); }
    g.beginPath(); TUBE.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineJoin = g.lineCap = "round"; g.lineWidth = 58; g.strokeStyle = "rgba(255,246,227,.8)"; g.stroke(); g.lineWidth = 47; g.strokeStyle = "#341049"; g.stroke();
    if (flow) for (let i = 0; i < 26; i++) { const k = (i / 26 + t * 0.34) % 1, [x, y] = tube(k); coin(x, y, 19, t * 5 + i); }
    if (end) { const cap = (k, back) => { if (k <= 0 || k >= 1) return; const [x, y] = tube(back ? 1 - k : k); circ(x, y, 25, back ? C.mint : C.yel); back ? line([[x - 10, y], [x - 2, y + 9], [x + 12, y - 9]], C.ink, 6) : text("?", x, y + 14, 40, C.ink); }; cap(pr(t, ask, 0.95, E.io)); cap(pr(t, ans, 0.8, E.io), true); }
    line([[TX - 13, G], [TX - 13, DY - 90]], "rgba(255,255,255,.4)", 6); line([[TX + 90, DY - 13], [UX - 90, DY - 13]], "rgba(255,255,255,.4)", 6); line([[UX - 13, DY - 90], [UX - 13, 812]], "rgba(255,255,255,.4)", 6); rect(TX - 40, G - 16, 80, 30, C.ink, 8); rect(UX - 40, G - 4, 80, 24, C.ink, 8);
    // cast, both on the phone
    const joy = end && t > zero, sad = !end && t > hook, hop = joy ? Math.abs(Math.sin((t - zero) * 7)) * 22 * (1 - pr(t, zero + 1.3, 0.4)) : 0, hx = 342;
    curl([TX + 44, 846], [hx - 14, G - 128 - hop], 50, C.coralS, t);
    bird("hornbill", hx, G - 14, { t, s: 1.28, air: hop, look: end ? [0.8, joy ? -0.6 : 0] : sad ? [0.5, 0.2] : [0.8, 0], w: 4.15 + Math.sin(t * 3) * 0.05, shock: sad ? hit(t, hook, 3.2) : 0, open: end ? (joy ? 0.7 : talk(t, at("vo08", 1), fin("vo08"))) : sad ? 0.75 : talk(t, 0, hook) }); handset(hx - 30, G - 162 - hop, 1.02, 1, -0.24);
    const ot = end ? talk(t, ans + 0.6, fin("vo09")) : talk(t, hook + 0.1, 3.4); curl([706, G - 74], [778, G - 116], 26, C.coralS, t); rect(664, G - 78, 66, 66, "#8A4A22", 6); rect(654, G - 86, 86, 14, "#C9702F", 5); poly([[672, G - 86], [682, G - 118], [712, G - 118], [722, G - 86]], C.coral);
    bird("owl", 800, G - 14, { t, s: 1.14, f: -1, look: [0.8, 0.1], w: end ? 1.9 : 0.4 + Math.sin(t * 12) * 0.25, open: ot }); handset(846, G - 146, 0.92, -1, 0.1);
    const sh = "#2A0B4E";
    if (!end) { big("THIS PHONE CALL COSTS", 344, 80, C.cream, sh); big("RM15,000", 486, 172, C.yel, "#B3541E", { k: 1 + 0.1 * hit(t, hook, 0.6) }); return; }
    const c = pop(t, ans + 0.62, 0.4); if (c > 0) card(574, 904, c * 0.86, 0.05 + Math.sin(t * 2.4) * 0.015, t, pr(t, ans + 0.95, 0.4));
    if (t < ask - 0.05) { big("CALL YOUR BANK", 350, 96, C.cream, sh, { k: pop(t, at("vo08", 1)) }); big("ASK ONE THING", 470, 116, C.yel, "#B3541E", { k: pop(t, at("vo08", 5)) }); }
    else if (t < at("vo09", 1) - 0.05) { big("WHAT DATE DOES", 350, 96, C.cream, sh, { k: pop(t, ask) }); big("MY LOCK-IN END?", 470, 116, C.yel, "#B3541E", { k: pop(t, at("vo08", 11)) }); }
    else { big("THIS PHONE CALL COSTS", 344, 80, C.cream, sh, { k: pop(t, at("vo09", 1)) }); big("RM0", 492, 190, C.mint, "#0B5A4C", { k: pop(t, zero) }); }
    const q = pop(t, fin("vo09") + 0.31, 0.4); if (q > 0) at2(540, 1204, () => { rect(-318, -62, 636, 134, C.coralS, 40); rect(-318, -72, 636, 134, C.coral, 40); text("Comment \u201CLOCK\u201D", 0, 24, 72, "#FFF"); }, { s: q, r: -0.02 });
    g.globalAlpha = pr(t, fin("vo09") + 0.5, 0.3); note("General information. Check your loan agreement.", 1322); g.globalAlpha = 1;
  }

  // ---------- Space: the lock-in is a force field round your bank ----------
  const O = { x: 345, y: 815, R: 250 }, P = { x: 228, y: 838, r: 92 }, N = { x: 892, y: 800, r: 102 };
  const edge = (y) => O.x + Math.sqrt(O.R ** 2 - (y - O.y) ** 2);
  const saturn = (x, y, r, a, b, c) => { at2(x, y, () => { circ(0, 0, r, a); clip(() => { g.beginPath(); g.arc(0, 0, r, 0, TAU); }, () => { rect(-r, -r * 0.1, r * 2, r * 0.34, b); rect(-r, r * 0.46, r * 2, r * 0.7, b); }); if (c) { g.beginPath(); g.ellipse(0, 0, r * 1.75, r * 0.42, 0, 0.15 * Math.PI * -1, 1.15 * Math.PI); g.lineWidth = r * 0.2; g.strokeStyle = c; g.stroke(); } }, { r: -0.35 }); };
  const planet = (x, y, r, c, cs, cl) => { circ(x, y, r, c); clip(() => { g.beginPath(); g.arc(x, y, r, 0, TAU); }, () => { circ(x - r * 0.35, y + r * 0.4, r * 1.05, cs); circ(x + r * 0.25, y - r * 0.2, r * 0.95, c); [[0.4, -0.3, 0.16], [-0.3, 0.1, 0.2], [0.25, 0.45, 0.12]].forEach(([a, b, q]) => circ(x + a * r, y + b * r, q * r, cs)); circ(x + r * 0.5, y - r * 0.62, r * 0.2, cl); }); };
  const lunge = (t, a) => (t < a - 0.35 ? 0 : t < a ? E.in((t - a + 0.35) / 0.35) : 1 - pr(t, a, 0.7, E.out) - 0.12 * Math.sin(clamp((t - a) / 0.7) * TAU));
  function ship(x, y, s, r, who, f, t, c, cs) {
    at2(x, y, () => {
      const q = f * (1 + 0.25 * Math.sin(t * 40)); if (f > 0.02) { ell(-72 - 26 * q, 6, 40 * q, 17, C.coral); ell(-70 - 18 * q, 6, 28 * q, 11, C.yel); } rect(-74, -14, 26, 40, C.navyS, 7);
      rect(-54, -34, 112, 76, C.creamS, 8); rect(-54, -34, 94, 76, C.cream, 8); poly([[-72, -28], [2, -84], [76, -28]], cs); poly([[-72, -32], [2, -88], [50, -50], [30, -32]], c); rect(26, -92, 16, 32, cs, 3); circ(4, 4, 33, C.ink); circ(4, 4, 28, "#7FD8FF");
      clip(() => { g.beginPath(); g.arc(4, 4, 28, 0, TAU); }, () => bird(who, who === "goose" ? -14 : -4, who === "goose" ? 87 : 62, { t, s: who === "goose" ? 0.46 : 0.42, legs: false, air: 0.01, look: [0.9, 0], shock: hit(t, at("vo02", 11), 1) + hit(t, at("vo04", 0), 0.8) }));
    }, { s, r });
  }
  const shield = (t, a, hits) => { if (a <= 0) return; g.save(); g.globalAlpha *= a; const q = g.createRadialGradient(O.x, O.y, O.R * 0.55, O.x, O.y, O.R); q.addColorStop(0, "rgba(255,94,91,0)"); q.addColorStop(1, "rgba(255,94,91,.42)"); circ(O.x, O.y, O.R, q);
    clip(() => { g.beginPath(); g.arc(O.x, O.y, O.R, 0, TAU); }, () => hits.forEach(([h, y]) => { const u = (t - h) / 0.8; if (u > 0 && u < 1) for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(edge(y), y, 30 + (u + i * 0.16) * 210, 0, TAU); g.lineWidth = 14 * (1 - u); g.strokeStyle = `rgba(255,224,138,${0.9 * (1 - u)})`; g.stroke(); } }));
    g.beginPath(); g.arc(O.x, O.y, O.R, 0, TAU); g.lineWidth = 9; g.strokeStyle = C.coralL; g.stroke(); g.beginPath(); g.arc(O.x, O.y, O.R - 20, Math.PI * 1.08, Math.PI * 1.32); g.lineWidth = 10; g.lineCap = "round"; g.strokeStyle = "rgba(255,255,255,.6)"; g.stroke(); g.restore(); };
  function space(t) {
    const free = t > Z.c[0], fee = at("vo02", 11), pct = at("vo02", 15), nm = at("vo03", 3), yr = at("vo03", 13), cheap = at("vo02", 3), ref = at("vo04", 0) + 0.12, sell = at("vo04", 2) + 0.12, rate = at("vo04", 12), burstT = at("vo07", 4), nv = "#07102F", Y1 = 724, Y2 = 896;
    g.fillStyle = "#0A1540"; g.fillRect(-20, -20, W + 40, H + 40); halo(540, 815, [1000, 800, 610, 430], ["#101E57", "#18296F", "#223889", "#2F4AA5"]); stars(100, 20, 1900, t, 3);
    saturn(930, 1500, 70, "#7FE8DC", "#22B08C", "#FFF6E3"); saturn(170, 1420, 54, "#C79BFF", "#8E6BE0"); saturn(500, 1690, 104, "#FFB35C", "#E87511", "#FF8A7D");
    [[930, 1500, 160], [170, 1420, 92], [500, 1690, 226]].forEach(([x, y, r], i) => { const k = free ? 0 : pop(t, at("vo03", 4) + i * 0.22, 0.4); if (k > 0) { circ(x, y, r * k, "rgba(255,94,91,.16)"); g.beginPath(); g.arc(x, y, r * k, 0, TAU); g.lineWidth = 6; g.strokeStyle = C.coralL; g.stroke(); lock(x + r * 0.72, y - r * 0.68, 0.42 * k); } }); // most loans have one
    { const q = (t * 0.17) % 1; line([[1100 - q * 900, 1240 + q * 200], [1200 - q * 900, 1218 + q * 200]], "rgba(255,246,227,.55)", 7); circ(1100 - q * 900, 1240 + q * 200, 9, C.cream); }
    // the two banks
    const wob = Math.sin(t * 1.3) * 5, nk = free ? 1 : pop(t, cheap, 0.45); if (nk > 0) at2(N.x, N.y + wob, () => { glow(0, 0, 230, "#4CE0B3", 0.45); bankMini(0, -N.r + 6, 0.92, C.mint, C.mintS); planet(0, 0, N.r, C.mint, C.mintS, "#A8F5DC"); tag("CHEAPER", 0, 16, 36, C.ink, C.mint); }, { s: nk });
    bankMini(P.x, P.y - P.r + 6, 0.92, C.coral, C.coralS); planet(P.x, P.y, P.r, "#8E6BE0", "#6A44BE", "#B79CF5"); tag("YOUR BANK", P.x, P.y + 22, 32, C.ink, C.cream);
    // the houses that want to leave
    const run = free ? pr(t, burstT + 0.08, 1, E.in) : 0, hits = [[fee, 790], [ref, Y1], [sell, Y2]], X1 = edge(Y1) - 104, XF = edge(790) - 106, X2 = edge(Y2) - 112;
    const two = free ? 1 : pr(t, ref - 0.75, 0.4, E.io), s1 = lerp(1.24, 0.92, two), Y0 = 790;
    let x1, x2, f1 = 0.55, k2 = free ? 1 : pop(t, sell - 0.75, 0.35), y1 = lerp(Y0, Y1, two) + Math.sin(t * 2.1) * 6;
    if (free) { x1 = X1 - 44 + run * 900; x2 = X2 - 44 + pr(t, burstT + 0.22, 1, E.in) * 900; f1 = 0.5 + run * 1.6; }
    else if (t < fee) { const q = pr(t, cheap - 0.25, fee - cheap + 0.25, E.in); x1 = lerp(P.x + 60, XF, q); y1 = lerp(P.y - 150, Y0, pr(t, cheap - 0.25, 1.2, E.io)); f1 = 0.4 + q; }
    else { x1 = lerp(XF - 60 + 60 * (1 - pr(t, fee, 0.7, E.out)), X1 - 44, two) + 44 * lunge(t, ref); } x2 = free ? x2 : X2 - 44 + 44 * lunge(t, sell);
    const sg = free ? 1 - pr(t, burstT, 0.12) : 0.3 + 0.7 * pr(t, fee - 0.1, 0.12); shield(t, free ? sg : t < cheap ? 0.15 : sg, hits);
    if (k2 > 0) { ship(x2, Y2 + Math.sin(t * 1.9 + 2) * 6, 0.86 * Math.max(k2, 0), hit(t, sell, 0.6) * -0.2, "goose", free ? 0.5 + run * 1.4 : 0.5, t, C.mint, C.mintS); if (!free) tag("SELL", x2, Y2 + 66, 30, C.mint, C.ink, { s: k2 }); }
    ship(x1, y1, s1, hit(t, fee, 0.6) * -0.25 + hit(t, ref, 0.6) * -0.2, "hornbill", f1, t, C.coral, C.coralS); if (!free && t > ref - 0.5) tag("REFINANCE", x1, y1 + 70, 30, C.yel, C.ink, { s: pop(t, ref - 0.5) });
    if (!free) hits.forEach(([h, y], j) => { const u = (t - h) / 0.5; if (u > 0 && u < 1) for (let i = 0; i < 9; i++) { const b = -1.2 + i * 0.3, r0 = 20 + 90 * E.out(u); line([[edge(y) + Math.cos(b) * r0, y + Math.sin(b) * r0], [edge(y) + Math.cos(b) * (r0 + 34 * (1 - u)), y + Math.sin(b) * (r0 + 34 * (1 - u))]], C.yel, 9 * (1 - u)); } });
    if (free && t > burstT) for (let i = 0; i < 26; i++) { const u = (t - burstT) / 0.9, a = (i / 26) * TAU, r = O.R + 130 * E.out(clamp(u)); if (u < 1) at2(O.x + Math.cos(a) * r, O.y + Math.sin(a) * r + 90 * u * u, () => poly([[-15, -9], [16, -4], [-4, 14]], C.coralL), { r: a + u * 5, a: 1 - u }); }
    // the fee: 15 coins, back to the bank
    if (!free) [[pct, 15, x1, y1], [rate - 0.1, 15, x1, y1], [rate + 0.05, 15, x2, Y2]].forEach(([a, n, x, y], j) => { for (let i = 0; i < n; i++) { const u = (t - a - i * 0.09) / 0.6; if (u > 0 && u < 1) coin(lerp(x - 30, P.x, u), lerp(y, P.y - P.r - 60, u) - Math.sin(u * Math.PI) * (j === 2 ? -30 : 90), 17, u * 7 + i); } });
    // ring of years
    const n = free ? 0 : 3 * pr(t, at("vo03", 10), yr - at("vo03", 10) + 0.05, E.io) + 2 * pr(t, at("vo03", 14), 0.45, E.io);
    for (let i = 0; i < 5; i++) { const v = clamp(n - i); if (v <= 0) continue; const a = (q) => ((q * 72 - 144) * Math.PI) / 180; g.beginPath(); g.arc(O.x, O.y, O.R + 6, a(i + 0.02), a(i + 0.02 + 0.96 * v)); g.lineCap = "butt"; g.lineWidth = 50; g.strokeStyle = nv; g.stroke(); g.lineWidth = 40; g.strokeStyle = i < 3 ? C.yel : C.yelL; g.globalAlpha = i < 3 ? 1 : 0.8; g.stroke(); g.globalAlpha = 1; if (v > 0.9) { const m = a(i + 0.5), up = Math.sin(m) > 0.3 ? Math.PI : 0; at2(O.x + Math.cos(m) * (O.R + 6), O.y + Math.sin(m) * (O.R + 6), () => text(`YEAR ${i + 1}`, 0, 11, 31, C.ink), { r: m + Math.PI / 2 + up }); } }
    const lk = free ? 1 : pop(t, nm, 0.4), fall = free ? pr(t, burstT, 1, E.in) : 0; if (lk > 0 && fall < 1) lock(O.x + O.R + 4, O.y + 6 + fall * 900 - hit(t, burstT, 1) * 40 * (free ? 1 : 0), 0.74 * lk + 0.1 * hit(t, nm, 0.5), { open: free ? pr(t, burstT - 0.12, 0.15) : 0, r: fall * 1.6 });
    if (free) { big("SOME LOANS HAVE", 350, 88, C.cream, nv, { k: pop(t, at("vo07", 1)) }); big("NO LOCK-IN", 472, 146, C.mint, "#0B5A4C", { k: pop(t, burstT) }); return; }
    const yl = "#9A5310";
    if (t < fee - 0.05) { big("YOU FOUND A", 350, 84, C.cream, nv, { k: pop(t, at("vo02", 1)) }); big("CHEAPER LOAN", 470, 128, C.mint, "#0B5A4C", { k: pop(t, cheap) }); }
    else if (t < pct - 0.05) { big("LEAVE EARLY?", 350, 92, C.cream, nv, { k: pop(t, fee) }); big("PAY A FEE", 474, 146, C.coralL, "#6B1634", { k: pop(t, fee + 0.12) }); }
    else if (t < at("vo03", 1) - 0.05) { big("3% OF RM500,000", 350, 92, C.cream, nv, { k: pop(t, pct) }); big("= RM15,000", 476, 142, C.yel, yl, { k: pop(t, at("vo02", 17) + 0.5) }); }
    else if (t < at("vo03", 10) - 0.05) { big("IT\u2019S CALLED", 350, 84, C.cream, nv, { k: pop(t, at("vo03", 1)) }); big("THE LOCK-IN", 474, 146, C.yel, yl, { k: pop(t, nm) }); }
    else if (t < ref - 0.17) { big("LOCKED FOR", 350, 84, C.cream, nv, { k: pop(t, at("vo03", 10)) }); big("3 TO 5 YEARS", 470, 136, C.yel, yl, { k: pop(t, yr) }); }
    else if (t < at("vo04", 11) - 0.05) { big("MOVE THE LOAN", 350, 92, C.cream, nv, { k: pop(t, ref - 0.12) }); big("OR SELL EARLY?", 466, 116, C.yel, yl, { k: pop(t, sell - 0.12) }); }
    else { big("USUAL FEE", 350, 84, C.cream, nv, { k: pop(t, at("vo04", 11)) }); big("2% TO 3%", 480, 156, C.yel, yl, { k: pop(t, rate) }); }
    if (t > fee && t < at("vo03", 1)) { g.globalAlpha = pr(t, fee + 0.2, 0.3); note("Example loan. Fees and lock-ins differ by bank.", 1248); g.globalAlpha = 1; }
  }

  // ---------- Pit: RM15,000 deep, climbed on RM150 coins ----------
  let now = 0;
  const CH = 26, DEEP = 100 * CH, FY = 1000; // a coin is a month; the camera stays with the bird, feet at FY
  const GROW = () => [at("vo05", 13) + 0.12, at("vo05", 22) + 0.1];
  function pit(t) {
    const c1 = at("vo05", 11), c2 = at("vo05", 12) + 0.12, [a, b] = GROW(), months = (t) => pr(t, c1 + 0.12, 0.2, E.back) + pr(t, c2 + 0.12, 0.2, E.back) + 98 * pr(t, a, b - a, (x) => x * x * (3 - 2 * x)), m = months(t), M = Math.round(months(now)), top = m * CH, Y = (w) => FY + w - (DEEP - top), out = m > 99.9, sky = Y(0);
    g.fillStyle = "#153A6E"; g.fillRect(-20, -20, W + 40, H + 40); if (sky > -900) { halo(540, sky - 260, [980, 760, 560, 380], ["#1C4C86", "#2A66A4", "#4A8EC4", "#8CC6E4"]); circ(540, sky - 300, 130, "#FFE3AE"); circ(540, sky - 300, 106, "#FFF1CC"); cloud(170 + t * 5, sky - 470, 0.8, "#6FAFD8"); cloud(900 - t * 4, sky - 380, 0.9, "#6FAFD8"); cloud(930, sky - 160, 0.6, "#B8DFF2"); [[60, 150], [990, 190], [900, 120]].forEach(([x, h]) => { rect(x - 9, sky - h * 0.5, 18, h * 0.5, "#8A4A22"); circ(x, sky - h * 0.75, h * 0.34, C.mintS); circ(x - 8, sky - h * 0.8, h * 0.28, C.mint); }); }
    // walls
    const lay = [[0, "#7A2E5B"], [420, "#6B2350"], [900, "#5B2145"], [1420, "#48173D"], [1980, "#371033"], [2420, "#2A0B2B"]]; lay.forEach(([w, c], i) => { const y = Y(w); if (y > H + 60) return; g.beginPath(); g.moveTo(-20, y); if (i) { g.quadraticCurveTo(200, y - 50, 420, y + 6); g.quadraticCurveTo(760, y + 60, 1100, y - 20); } else g.lineTo(1100, y); g.lineTo(1100, H + 20); g.lineTo(-20, H + 20); fill(c); });
    if (sky > -60) { rect(-20, sky, W + 40, 26, C.mintS); rect(-20, sky, W + 40, 12, C.mint); }
    for (let i = 0; i < 90; i++) { const w = 60 + rnd(i * 3 + 2) * (DEEP + 700), y = Y(w); if (y > -30 && y < H + 30) ell(rnd(i + 11) * 1080, y, 8 + rnd(i) * 16, 6 + rnd(i * 2) * 9, "rgba(255,190,190,.13)", rnd(i) * 3); }
    const show = (w, fn) => { const y = Y(w); if (y > -160 && y < H + 160) at2(0, y, fn); };
    show(2470, () => { g.beginPath(); for (let q = 0; q < 15; q += 0.2) { const r = 6 + q * 4.6; g[q ? "lineTo" : "moveTo"](160 + Math.cos(q) * r, Math.sin(q) * r); } g.lineWidth = 15; g.lineCap = "round"; g.strokeStyle = "#D9A58F"; g.stroke(); });
    show(2190, () => at2(910, 0, () => { line([[-64, 0], [64, 0]], "#F3DCC4", 20); [[-70, -13], [-70, 13], [70, -13], [70, 13]].forEach(([x, y]) => circ(x, y, 17, "#F3DCC4")); }, { r: -0.35 }));
    { const y = Y(DEEP + 520); if (y < H + 80) { [[0, C.coralS], [46, C.coral], [110, C.bill], [190, C.yel]].forEach(([d, c], i) => { g.beginPath(); g.moveTo(-20, H + 40); for (let x = -20; x <= 1100; x += 40) g.lineTo(x, y + d + Math.sin(x / 90 + t * (1.4 - i * 0.2) + i * 2) * 15); g.lineTo(1100, H + 40); fill(c); }); for (let i = 0; i < 9; i++) { const u = (t * 0.35 + rnd(i)) % 1; circ(80 + i * 118, y + 60 - u * 190, 13 * (1 - u), C.bill); } } }
    show(2830, () => { [[860, "#7FD8FF", "#3FA9DC"], [940, C.mint, C.mintS]].forEach(([x, p, q], i) => { poly([[x - 34, i * 30], [x, -44 + i * 30], [x + 34, i * 30], [x, 60 + i * 30]], p); poly([[x, -44 + i * 30], [x + 34, i * 30], [x, 60 + i * 30]], q); }); at2(190, 40, () => { rect(-84, -40, 168, 92, "#A8582A", 12); rect(-92, -78, 184, 50, "#C9702F", 18); rect(-16, -46, 32, 40, C.yel, 6); }); });
    show(1640, () => at2(900, 0, () => { ell(0, 0, 76, 50, "#F3DCC4"); poly([[-40, -34], [-150, 4], [-146, 30], [-40, 40]], "#F3DCC4"); circ(-18, -12, 16, "#48173D"); }, { s: 0.9 }));
    show(1130, () => { for (let i = 0; i < 6; i++) circ(860 + i * 26, Math.sin(t * 3 - i * 0.9) * 12, 19, i % 2 ? "#F78CA0" : "#FFA6B5"); circ(853, -4 + Math.sin(t * 3) * 12, 6, "#FFF"); circ(851, -4 + Math.sin(t * 3) * 12, 3, C.ink); });
    show(560, () => { [[880, "#C79BFF", "#8E6BE0"], [950, "#7FD8FF", "#3FA9DC"]].forEach(([x, p, q], i) => { poly([[x - 28, i * 24], [x, -40 + i * 24], [x + 28, i * 24], [x, 50 + i * 24]], p); poly([[x, -40 + i * 24], [x + 28, i * 24], [x, 50 + i * 24]], q); }); });
    show(20, () => [[60, 90], [250, 130], [830, 120], [1000, 80]].forEach(([x, l]) => line([[x, 0], [x + 14, l * 0.5], [x - 4, l]], "#A8582A", 9)));
    // the hole
    const L = [], Rr = [], w0 = Math.max(0, DEEP - top - FY - 80), w1 = Math.min(DEEP, w0 + H + 240); for (let w = Math.floor(w0 / 70) * 70; w < w1; w += 70) { L.push([336 + rnd(w) * 22, Y(w)]); Rr.push([744 - rnd(w + 9) * 22, Y(w)]); } L.push([350, Y(w1)]); Rr.push([730, Y(w1)]);
    poly([...L.map(([x, y]) => [x - 16, y]), ...Rr.map(([x, y]) => [x + 16, y]).reverse()], "rgba(20,6,34,.45)"); poly([...L, ...Rr.reverse()], "#1C0A33"); clip(() => { g.beginPath(); [...L, ...Rr].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); }, () => { const q = g.createLinearGradient(0, Y(0), 0, Y(1500)); q.addColorStop(0, "rgba(140,198,228,.55)"); q.addColorStop(1, "rgba(140,198,228,0)"); rect(300, Y(0), 480, 1500, q); }); glow(540, FY - 90, 330, "#FFC93C", 0.26);
    for (let y = 1; y <= 8; y++) { const q = Y(DEEP - y * 12 * CH); if (q > 480 && q < H) { line([[300, q], [366, q]], C.cream, 6); tag(`YEAR ${y}`, 218, q, 34, C.ink, C.cream, { px: 14 }); } }
    // the coins under the bird
    const n = Math.floor(m), y0 = FY; for (let i = Math.max(0, n - 40); i < n + (m % 1 > 0.02 ? 1 : 0); i++) { const y = y0 + (m - i - 1) * CH, wx = 540 + (rnd(i + 3) - 0.5) * 16; ell(wx, y + CH, 96, 17, C.yelS); rect(wx - 96, y + 7, 192, CH - 7, C.yelS); for (let j = -4; j <= 4; j++) rect(wx + j * 21 - 2, y + 12, 4, CH - 8, "#D9820F"); ell(wx, y + 7, 96, 17, C.yel); }
    [[c1, 1], [c2, -1]].forEach(([q, s]) => { const u = (t - q + 0.33) / 0.42; if (u > 0 && u < 1) { const x = 540 + s * 120 * (1 - u), y = lerp(520, FY - 10, E.in(u)); at2(x, y, () => { circ(0, 5, 62, C.yelS); circ(0, 0, 60, C.yel); circ(0, 0, 47, C.yelL); text("RM150", 0, 11, 31, "#7A3B12"); }, { r: s * (1 - u) * 1.2 }); } });
    if (m > 2.5 && m < 98) for (let i = 0; i < 12; i++) { const u = (t * 2.6 + rnd(i)) % 1, x = 385 + rnd(i * 5) * 310; coin(x, lerp(430, FY + 20, u * u), 20, t * 9 + i); }
    const hop = Math.max(hit(t, c1 + 0.08, 0.5), hit(t, c2 + 0.08, 0.5)) * 26; ell(540, FY + 8, 62, 10, "rgba(120,60,10,.35)");
    bird("hornbill", 540, FY + 6, { t, s: 1.12, legs: true, air: hop, look: out ? [0.7, 0.1] : [0.35, -0.95], lid: out ? 0.42 : m > 60 ? 0.25 : 0, w: out ? 1.9 : m > 2.5 ? 3.3 + Math.sin(t * 9) * 0.3 : 1.9, open: out ? 0.25 + 0.2 * Math.sin(t * 6) : 0, beard: clamp((m - 6) / 94), shock: hit(t, Z.b[0] + 0.4, 1) });
    if (m < 40) { const y = Y(DEEP - 215); if (y < H) tag("THE FEE:", 910, y - 28, 32, C.coral, "#FFF"); if (y < H) tag("RM15,000", 910, y + 26, 38, C.coral, "#FFF", { px: 14 }); }
    const sh = "#150626", yl = "#9A5310";
    if (t < c1 - 0.15) { big("THE NEW LOAN IS", 350, 84, C.cream, sh, { k: pop(t, at("vo05", 2)) }); big("0.5% CHEAPER", 470, 126, C.mint, "#0B5A4C", { k: pop(t, at("vo05", 5)) }); }
    else if (t < a - 0.02) { big("SAVES YOU ABOUT", 350, 84, C.cream, sh, { k: pop(t, c1 - 0.12) }); big("RM150 A MONTH", 470, 120, C.yel, yl, { k: pop(t, c1) }); }
    else { const done = pop(t, b, 0.4); big(`MONTH ${M}`, 356, 104, out ? C.yel : C.cream, sh, { k: out ? 1 + 0.12 * hit(t, b, 0.6) : 1 }); if (done > 0) big("THAT\u2019S OVER 8 YEARS", 462, 90, C.cream, sh, { k: done }); else big(`${rm(M * SAVE)} BACK`, 470, 104, C.yel, yl); }
    if (t > c1) { g.globalAlpha = pr(t, c1 + 0.2, 0.3); note("RM500,000 over 35 years, 4.3% down to 3.8%.|Legal fees and stamp duty not counted.", 1248); g.globalAlpha = 1; }
  }

  // ---------- Clock: the same three years, from three starting days ----------
  const YR = 128, X0 = 128, ROWS = [[0, 610, C.yel, C.yelS, "OFFER LETTER", 18], [0.6, 716, C.coralL, C.coralS, "FIRST PAYOUT", 23], [3.4, 822, C.mint, C.mintS, "LAST PAYOUT", 27]];
  function clock(t) {
    const split = at("vo06", 6), end3 = fin("vo06") - 0.05, sh = "#06263A", yl = "#9A5310", go = (i) => at("vo06", ROWS[i][5]) - 0.05;
    g.fillStyle = "#0C3350"; g.fillRect(-20, -20, W + 40, H + 40); halo(540, 800, [960, 760, 570, 400], ["#10405F", "#165573", "#1D6E87", "#26899B"]); stars(40, 20, 560, t, 7); cloud(120 + t * 5, 560, 0.6, "#1D6E87"); cloud(960 - t * 4, 590, 0.7, "#1D6E87");
    [[-10, 160], [90, 110], [180, 190], [700, 150], [790, 220], [900, 130], [1000, 190]].forEach(([x, h]) => rect(x, G - h, 80, h, "#17607A", 6));
    // the home going up, left to right
    [[0.6, 1], [1.5, 3], [2.45, 5], [3.4, 8]].forEach(([y, f], i) => { const x = X0 + y * YR - 34, k = pop(t, go(0) + 0.3 + i * 0.12, 0.3); if (k <= 0) return; at2(x + 34, G, () => { rect(-40, -10, 80, 10, "#B79CF5", 3); for (let j = 0; j < f; j++) { const yy = -10 - (j + 1) * 17; if (i === 0) { [-30, 0, 24].forEach((d) => rect(d, -34, 6, 24, "#9C7BEA")); continue; } rect(-34, yy, 68, 17, "#6A44BE"); rect(22, yy, 12, 17, "#4A2C96"); for (let q = 0; q < 3; q++) rect(-27 + q * 17, yy + 4, 11, 9, i === 3 ? C.yel : "#4A2C96", 2); } if (i === 1 || i === 2) { line([[44, 0], [44, -150]], C.yelS, 6); line([[-10, -150], [62, -150]], C.yelS, 6); line([[0, -150], [0, -10 - f * 17 - 10]], C.cream, 3); } if (i === 3) rect(-38, -154, 76, 9, C.coral, 3); }, { sx: 1, sy: k }); });
    rect(-20, G, W + 40, 900, "#5B2145"); rect(-20, G, W + 40, 24, C.mintS); rect(-20, G, W + 40, 11, C.mint); [[1290, "#48173D"], [1560, "#371033"], [1790, "#2A0B2B"]].forEach(([y, c], i) => { g.beginPath(); g.moveTo(-20, y); g.quadraticCurveTo(300, y - 60 + i * 50, 620, y + 10); g.quadraticCurveTo(880, y + 50 - i * 30, 1110, y - 20); g.lineTo(1110, 2000); g.lineTo(-20, 2000); fill(c); }); for (let i = 0; i < 34; i++) ell(rnd(i + 80) * 1080, 1120 + rnd(i * 3 + 4) * 780, 7 + rnd(i) * 15, 5 + rnd(i * 2) * 8, "rgba(255,190,190,.12)", rnd(i) * 3);
    for (let i = 0; i < 9; i++) at2(130 + i * 105, 1470 + Math.sin(i * 2.2) * 60, () => { circ(0, 0, 40, "#6B2350"); circ(0, 0, 32, "#48173D"); line([[0, 0], [0, -20]], "#B5476A", 6); line([[0, 0], [15, 6]], "#B5476A", 6); }, { r: t * (i % 2 ? 0.5 : -0.4) + i }); // buried clocks
    const ax = pr(t, go(0) - 0.1, 0.4); if (ax > 0) { g.globalAlpha = ax; for (let y = 1; y <= 6; y++) { rect(X0 + y * YR - 3, G - 2, 6, 26, C.cream, 3); text(`YR ${y}`, X0 + y * YR, G + 54, 28, C.cream); } g.globalAlpha = 1; }
    ROWS.forEach(([y, ry, c, cs, name, w], i) => {
      const a = go(i), k = pr(t, a, 0.3, E.back), n = pr(t, a + 0.12, 0.75, E.io), sx = X0 + y * YR, L = 3 * YR * n; // the padlock rides the end of its bar
      const home = [[260, 800], [540, 800], [820, 800]][i], wait = pr(t, go(0) - 0.3, 0.4, E.io), rest = [260, 730, 890][i], q1 = pr(t, split, 0.45, E.back), fly = pr(t, a - 0.3, 0.4, E.io), s0 = t < split ? 1.9 * pop(t, at("vo06", 1), 0.4) : lerp(lerp(1.9, 1.15, clamp(q1)), 0.8, wait), px = lerp(lerp(540, home[0], q1), rest, wait), pyy = lerp(lerp(724, home[1], clamp(q1)), 650, wait) + (t < split ? 0 : Math.sin(t * 3 + i * 1.4) * 8);
      if (k > 0) { g.setLineDash([4, 13]); line([[sx, ry + 30], [sx, G]], "rgba(255,246,227,.55)", 5); g.setLineDash([]); rect(sx - 26, ry - 27, L + 52, 62, "rgba(6,38,58,.55)", 28); if (L > 1) { rect(sx - 26, ry - 32, L + 52, 60, cs, 28); rect(sx - 26, ry - 32, L + 52, 54, c, 28); } if (n > 0.65) { g.globalAlpha = (n - 0.65) / 0.35; text(name, sx + 192, ry + 6, 37, C.ink); g.globalAlpha = 1; } at2(sx, ry - 4, () => { circ(0, 0, 39, C.ink); circ(0, 0, 33, C.cream); if (i === 0) { rect(-15, -19, 30, 38, "#FFF", 4); [0, 1, 2].forEach((j) => rect(-10, -12 + j * 9, 20 - j * 4, 4, "#8E6BE0", 2)); } else { coin(i === 1 ? 0 : -7, 0, 18); if (i === 2) { coin(4, -5, 16); coin(8, 7, 15); } } }, { s: k }); }
      if (t < split && i !== 1) return; lock(lerp(px, sx + L, fly), lerp(pyy, ry - 6, fly), lerp(s0, 0.6, fly) + 0.12 * hit(t, a + 0.87, 0.5), { c: t < split ? C.yel : c, cs: t < split ? C.yelS : cs, q: fly < 0.5 ? 1 : 0 });
    });
    [[at("vo06", 6), 260, 1], [at("vo06", 7), 540, 0], [at("vo06", 8), 820, -1]].forEach(([a, x], i) => { const k = pop(t, a, 0.35) * (1 - pr(t, go(0) - 0.12, 0.2)); if (k > 0) bird("owl", x, G, { t: t + i * 0.7, s: 0.96 * k, look: [i === 0 ? 0.8 : i === 1 ? 0 : -0.8, -0.8], w: 3.4 + Math.sin(t * 6 + i) * 0.2, open: talk(t, a, a + 0.8) }); });
    if (t > go(0)) bird("hornbill", 866, G, { t, s: 0.92 * pop(t, go(0) + 0.1, 0.35), f: -1, look: [0.7, -0.9], shock: hit(t, end3, 2.4), w: t > end3 ? 3.3 + Math.sin(t * 9) * 0.3 : 1.9 }); else if (t < split) bird("hornbill", 540, G, { t, s: 0.92, look: [0.1, -1], w: 1.9 });
    if (t < split) { big("WHEN DOES", 350, 92, C.cream, sh, { k: pop(t, at("vo06", 1)) }); big("THE LOCK-IN END?", 466, 112, C.yel, yl, { k: pop(t, at("vo06", 4)) }); }
    else if (t < go(0)) { big("NOT EVERY BANK", 350, 92, C.cream, sh, { k: pop(t, split) }); big("COUNTS THE SAME", 466, 112, C.yel, yl, { k: pop(t, at("vo06", 9)) }); }
    else if (t < end3) { big("CLOCK STARTS AT THE", 344, 80, C.cream, sh, { k: pop(t, go(0)) }); const i = t < go(1) ? 0 : t < go(2) ? 1 : 2; big(ROWS[i][4], 466, 124, ROWS[i][2], sh, { k: pop(t, go(i)) }); }
    else { big("SAME 3 YEARS", 350, 92, C.cream, sh, { k: pop(t, end3) }); big("3 END DATES", 474, 140, C.yel, yl, { k: pop(t, end3 + 0.1) }); }
    if (t > go(0)) { g.globalAlpha = pr(t, go(0), 0.3); note("Example: a home still being built, 3-year lock-in", 1248); g.globalAlpha = 1; }
  }

  // ---------- the cut list: always the same zoom, in or out of something small ----------
  const Z = { a: [at("vo02", 0) - 0.35, 0.75], b: [at("vo05", 0) - 0.42, 0.65], c0: [at("vo06", 0) - 0.42, 0.6], c: [at("vo07", 0) - 0.4, 0.55], e: [at("vo08", 0) - 0.45, 0.6] };
  const RP = { x: P.x - 29, y: P.y - 40, w: 58 }, RN = { x: N.x - 29, y: N.y - 40, w: 58 }, RH = { x: 540 - 34, y: G - 124, w: 68 };
  const inside = (t, [a, d]) => t >= a && t < a + d, prog = (t, [a, d]) => pr(t, a, d, E.io);
  function scene(t) {
    const go = (z, outer, inner, R, into) => { const k = prog(t, z); return into ? nest(outer, inner, R, k, pr(k, 0, 0.25)) : nest(outer, inner, R, 1 - k, 1 - pr(k, 0.72, 0.28)); }, sp = () => space(t);
    if (t < Z.a[0]) return site(t);
    if (inside(t, Z.a)) return go(Z.a, sp, () => site(t), RP, false);
    if (inside(t, Z.b)) return go(Z.b, () => space(Math.min(t, Z.c[0] - 0.01)), () => pit(t), RN, true);
    if (inside(t, Z.c0)) return go(Z.c0, () => clock(t), () => pit(t), RH, false);
    if (inside(t, Z.c)) return go(Z.c, () => space(t + 1e-6), () => clock(t), RN, false);
    if (inside(t, Z.e)) return go(Z.e, sp, () => site(t, true), RP, true);
    return t < Z.b[0] ? space(t) : t < Z.c0[0] ? pit(t) : t < Z.c[0] ? clock(t) : t < Z.e[0] ? space(t) : site(t, true);
  }
  // motion blur only while the camera travels, between worlds or up the pit: 16 sub-frames over a 180-degree shutter
  const buf = document.createElement("canvas"); buf.width = W; buf.height = H; const bg = buf.getContext("2d");
  function draw(t) {
    now = t;
    const climb = t > GROW()[0] + 0.2 && t < GROW()[1] - 0.2, fast = climb || Object.values(Z).some((z) => inside(t, z)), n = fast ? 16 : 1;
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
