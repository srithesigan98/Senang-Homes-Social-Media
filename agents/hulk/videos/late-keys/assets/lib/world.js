// The whole film as one function of time, drawn flat on a canvas: frame(t). Drawing kit and cast from ../foreigner-stamp-duty.
// Site (the late key) -> Planet (a 36-month ring) -> Money (a tenth, cut into 365 days) -> Planet -> Court -> Planet -> Site.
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
        if (b.hat) { g.beginPath(); g.arc(nx + 1, ny - 22, 32, Math.PI, 0); fill(C.yel); g.beginPath(); g.arc(nx + 1, ny - 22, 32, Math.PI, Math.PI * 1.36); g.lineTo(nx + 1, ny - 22); fill(C.yelS); rect(nx - 36, ny - 28, 84, 10, C.yelS, 5); rect(nx - 5, ny - 57, 13, 32, C.yelL, 6); }
        const f = Math.sin(t * 5) * 5; at2(27, -112, () => { g.beginPath(); g.moveTo(-14, 2); g.quadraticCurveTo(-44, 4 + f, -72, -8 - f); g.lineTo(-68, 18 - f); g.quadraticCurveTo(-38, 26 + f, -10, 16); g.closePath(); fill(C.coralS); rect(-25, -11, 52, 25, C.coral, 12); }, { r: -0.1 });
        wing(-16, -78, b.w, 78, C.goose, C.gooseS, C.ink);
      } else {
        if (b.legs) legs(C.billS, -8, 12);
        poly([[-30, -40], [-80, -26], [-70, -8], [-18, -20]], "#1B7FB5"); const body = () => { g.beginPath(); g.moveTo(-42, -48); g.bezierCurveTo(-42, -104, -16, -128, 12, -128); g.bezierCurveTo(44, -128, 48, -96, 46, -64); g.bezierCurveTo(42, -26, 20, -12, 0, -12); g.bezierCurveTo(-26, -12, -42, -26, -42, -48); };
        body(); fill("#35B7E8"); clip(body, () => { ell(-40, -44, 36, 64, "#1B8CC4", 0.2); ell(26, -40, 32, 40, "#FFB35C"); });
        g.beginPath(); g.moveTo(38, -108); g.quadraticCurveTo(78, -104, 104, -86); g.quadraticCurveTo(70, -84, 38, -88); g.closePath(); fill(C.ink); circ(40, -80, 9, "#FFF6E3"); if (b.wig) { [[-34, -58, 15], [-40, -80, 16], [-32, -102, 17], [-16, -122, 18], [8, -132, 18], [30, -126, 13]].forEach(([x, y, q]) => { circ(x, y + 3, q, C.gooseS); circ(x, y, q - 1, C.goose); circ(x, y, q * 0.42, C.gooseS); }); } eye(20, -100, 13, b, "#1B8CC4"); wing(-12, -72, b.w, 60, "#1B8CC4", "#146E9E");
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
  const DAY = (600000 * 0.1) / 365, LATE = 181;
  console.assert(Math.round(DAY) === 164 && Math.round(DAY * LATE) === 29753 && Math.round(DAY * 90) === 14795, "money does not add up");
  const rm = (n) => "RM" + Math.round(n).toLocaleString("en-US");

  // ---------- lettering and props ----------
  const big = (s, y, size, c, sh, { k = 1, w = 880 } = {}) => { if (k <= 0) return; g.font = `800 ${size}px Outfit`; const z = Math.min(size, (size * w) / g.measureText(s).width); at2(540, y - z * 0.35, () => text(s, 0, z * 0.35, z, c, { sh }), { s: k }); };
  const note = (s, y) => s.split("|").forEach((l, i) => text(l, 540, y + i * 38, 30, C.cream));
  const cheer = (t, a, y, seed) => [110, 970].forEach((x, i) => burst(t, a, x, y, 11, { vx: 420, vy: 900, r: 19, seed: seed + i })); // coins from both sides, never over the figure
  const pop = (t, a, d = 0.35) => pr(t, a, d, E.back);
  function key(x, y, s, r = 0, sw = 0) { // x, y: the top of the ring
    at2(x, y, () => {
      const draw = (c, d) => { g.beginPath(); g.arc(d, 62 + d * 0.4, 62, 0, TAU); g.moveTo(d + 27, 62); g.arc(d, 62, 27, 0, TAU, true); fill(c); rect(-15 + d, 112, 30, 132, c, 8); rect(6 + d, 176, 44, 24, c, 6); rect(6 + d, 216, 34, 24, c, 6); };
      draw(C.yelS, 7); draw(C.yel, 0); g.beginPath(); g.arc(0, 62, 48, Math.PI * 1.05, Math.PI * 1.5); g.lineWidth = 9; g.lineCap = "round"; g.strokeStyle = C.yelL; g.stroke();
      at2(-34, 98, () => { line([[0, 0], [0, 30]], C.cream, 5); rect(-66, 28, 132, 52, C.coralS, 13); rect(-66, 24, 132, 50, C.coral, 13); text("YOURS", 0, 61, 34, "#FFF"); }, { r: 0.24 + sw });
    }, { s, r });
  }
  const bill = (x, y, r = 0, s = 1) => at2(x, y, () => { rect(-62, -28, 124, 62, "#138A68", 12); rect(-62, -32, 124, 60, C.mint, 12); box(-54, -25, 108, 46, 8); g.lineWidth = 3; g.strokeStyle = "#138A68"; g.stroke(); text("RM164", 0, 10, 31, "#0B4A3A"); }, { r, s });
  function receiptCard(x, y, s, r) {
    at2(x, y, () => {
      const zz = [[-130, -170], [130, -170], [130, 150]]; for (let i = 1; i <= 12; i++) zz.push([130 - (i * 260) / 12, i % 2 ? 170 : 150]);
      poly(zz.map(([a, b]) => [a + 10, b + 12]), "rgba(20,8,60,.4)"); poly(zz, C.cream); text("BOOKING", 0, -112, 46, C.ink); text("RECEIPT", 0, -66, 46, C.ink); line([[-104, -44], [104, -44]], "#E3CDB4", 6);
      [[-104, 130, -22], [-104, 96, 4], [-104, 116, 30]].forEach(([a, w, b]) => rect(a, b, w, 11, "#DCC3C6", 5)); at2(68, 10, () => { circ(0, 0, 42, C.coral); circ(0, 0, 35, C.cream); circ(0, 0, 31, C.coral); text("PAID", 0, 8, 23, "#FFF"); }, { r: -0.2 });
      rect(-112, 64, 224, 56, "#FFE08A", 12); text("Date: keep!", 0, 102, 34, C.ink);
    }, { s, r });
  }

  // ---------- Site: the key is late ----------
  const G = 1060, HX = 318;
  function strata(t) {
    const G = 1060; rect(-400, G, 1900, 1200, "#5B2145"); rect(-400, G, 1900, 26, C.mintS); rect(-400, G, 1900, 12, C.mint);
    g.beginPath(); g.moveTo(-400, 1290); g.quadraticCurveTo(300, 1230, 700, 1300); g.quadraticCurveTo(1000, 1350, 1500, 1270); g.lineTo(1500, 2300); g.lineTo(-400, 2300); fill("#48173D");
    g.beginPath(); g.moveTo(-400, 1610); g.quadraticCurveTo(260, 1690, 620, 1600); g.quadraticCurveTo(1000, 1530, 1500, 1640); g.lineTo(1500, 2300); g.lineTo(-400, 2300); fill("#371033");
    for (let i = 0; i < 34; i++) ell(rnd(i + 40) * 1080, 1080 + rnd(i * 3 + 9) * 800, 7 + rnd(i) * 15, 5 + rnd(i * 2) * 8, "rgba(255,190,190,.13)", rnd(i) * 3);
    at2(226, 1440, () => { g.beginPath(); for (let a = 0; a < 15; a += 0.2) { const r = 6 + a * 4.6; g[a ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } g.lineWidth = 15; g.lineCap = "round"; g.strokeStyle = "#D9A58F"; g.stroke(); });
    at2(820, 1430, () => { line([[-64, 0], [64, 0]], "#F3DCC4", 20); [[-70, -13], [-70, 13], [70, -13], [70, 13]].forEach(([x, y]) => circ(x, y, 17, "#F3DCC4")); }, { r: -0.35 });
    at2(520, 1500, () => { rect(-84, -40, 168, 92, "#A8582A", 12); rect(-92, -78, 184, 50, "#C9702F", 18); rect(-16, -46, 32, 40, C.yel, 6); for (let i = 0; i < 6; i++) coin(-96 + i * 40, 60 + (i % 2) * 12, 18, 0); });
    poly([[300, 1720], [340, 1670], [380, 1720], [340, 1790]], C.mint); poly([[340, 1670], [380, 1720], [340, 1790]], C.mintS); poly([[866, 1700], [900, 1656], [934, 1700], [900, 1762]], "#7FD8FF"); poly([[900, 1656], [934, 1700], [900, 1762]], "#3FA9DC");
    const wx = 640 + Math.sin(t * 0.8) * 24; for (let i = 0; i < 7; i++) circ(wx + i * 22, 1762 + Math.sin(t * 3 - i * 0.9) * 10, 17, i % 2 ? "#F78CA0" : "#FFA6B5"); circ(wx - 5, 1756 + Math.sin(t * 3) * 10, 6, "#FFF"); circ(wx - 7, 1756 + Math.sin(t * 3) * 10, 3, C.ink);
  }
  function site(t, end) {
    const pay = at("vo02", 5), num = at("vo01", 5), e0 = at("vo09", 0), got = at("vo09", 5) + 0.12;
    g.fillStyle = C.violet; g.fillRect(-20, -20, W + 40, H + 40); halo(430, 800, [980, 760, 560, 380], ["#2C1869", "#381F7E", "#492994", "#5E36AC"]); stars(44, 20, 720, t);
    circ(150, 720, 78, "#FFE9B8"); circ(128, 704, 15, "#F6D08E"); circ(178, 742, 21, "#F6D08E"); circ(168, 688, 9, "#F6D08E");
    [[-10, 210], [70, 150], [440, 230], [520, 300], [590, 180]].forEach(([x, h], i) => rect(x, G - h, 92, h, i % 2 ? "#2E1A6B" : "#33207A", 6)); at2(210, G, () => [-34, 34].forEach((d) => { rect(d - 20, -190, 40, 190, "#3B2584"); rect(d - 15, -235, 30, 50, "#3B2584"); poly([[d - 11, -235], [d + 11, -235], [d, -300]], "#3B2584"); }), { s: 0.95 }); rect(178, G - 112, 64, 8, "#3B2584"); cloud(560 + t * 5, 700, 0.8, "#4A2C96"); cloud(20 + t * 4, 860, 0.7, "#40258A");
    const J = 0.98, u = ((t + 0.3) % J) / J, jump = Math.sin(Math.PI * clamp(u / 0.6)), tease = Math.pow(clamp(1 - Math.abs(u - 0.4) / 0.3), 0.7), away = end ? 1 - pr(t, e0 + 0.1, got - e0 - 0.25, E.out) : pr(t, at("vo02", 0) - 0.1, 0.6, E.in);
    const ky = end ? 640 + pr(t, got - 0.12, 0.25, E.in) * 92 : 640 - tease * 34, tx = HX - away * 520, kx = tx + 4 + (end ? pr(t, got - 0.12, 0.25) * 34 : Math.sin(t * 2.2) * 9 + away * 60), win = end ? hit(t, got, 1.4) : 0, up = end && t > got ? Math.sin(clamp((t - got) / 0.5) * Math.PI) * 44 : 0;
    // crane behind the tower
    const lat = (x, y, w, h, n, up) => { rect(x, y, w, h, C.yelS, 4); for (let i = 0; i < n; i++) up ? rect(x + 9, y + 8 + (i * h) / n, w - 18, h / n - 10, "#492994", 3) : rect(x + 8 + (i * w) / n, y + 8, w / n - 11, h - 16, "#381F7E", 3); };
    lat(985, 600, 46, G - 600, 11, true); lat(180, 588, 950, 36, 22, false); rect(966, 624, 84, 70, C.coralS, 12); rect(976, 634, 44, 36, "#BDEBFF", 6); rect(tx - 32, 618, 64, 20, C.coral, 8);
    // tower: four floors done, three bare, the rest missing (until the ending)
    for (let f = 0; f < 9; f++) { const y = G - (f + 1) * 46, done = end || f < 4; if (!end && f > 6) break; if (done) { rect(640, y, 300, 46, "#4A2C96"); rect(908, y, 32, 46, "#382079"); for (let i = 0; i < 5; i++) { const lit = end || rnd(f * 5 + i) > 0.6; rect(656 + i * 50, y + 12, 36, 27, lit ? "#FFC97F" : "#2C1869", 5); if (lit) rect(676 + i * 50, y + 12, 16, 27, "#FFB45E", 4); } } else [652, 742, 832, 916].forEach((x) => rect(x, y, 13, 46, "#9C7BEA")); rect(630, y - 2, 320, 10, done ? "#6A44BE" : "#B79CF5", 4); }
    if (!end) [652, 742, 832].forEach((x, i) => rect(x + 3, G - 7 * 46 - 30 - i * 4, 6, 34, "#FF8A7D", 3)); else { rect(622, G - 9 * 46 - 14, 336, 18, C.coral, 7); }
    strata(t);
    // key
    if (end) burst(t, got, HX, 740, 24, { vx: 620, vy: 900, r: 17, seed: 41 });
    if (!(end && t > got)) { line([[tx, 634], [kx, ky + 6]], C.cream, 5); } key(kx, ky - up, 0.78, Math.sin(t * 2.2 + 0.4) * 0.05, Math.sin(t * 4) * 0.12);
    // cast
    const wake = end ? 1 : pr(t, at("vo02", 6) - 0.1, 0.2), rich = !end && t > pay;
    if (!end) { rect(724, G - 44, 150, 44, "#B5476A", 8); rect(724, G - 44, 150, 12, "#D05C82", 6); } // the crate the developer dozes on
    bird("goose", end ? 584 : 800, end ? G : G - 44, { t: t + 1, s: 1.06, f: -1, hat: true, lid: 1 - wake, look: [0.9, 0.1], shock: end ? 0 : hit(t, at("vo02", 6), 1), open: rich ? 0.5 : 0, rot: end ? 0 : lerp(0.1, 0, wake), w: rich ? 0.3 + Math.sin(t * 16) * 0.25 : end ? 0.2 + Math.sin(t * 6) * 0.2 : 1.9 });
    if (wake < 0.5) for (let i = 0; i < 3; i++) { const q = (t * 0.55 + i / 3) % 1; g.globalAlpha = Math.sin(q * Math.PI); text("z", 760 - q * 60 + Math.sin(q * 7) * 8, 806 - q * 110, 34 + q * 30, C.cream); g.globalAlpha = 1; }
    bird("hornbill", HX, G - (end ? up : t < at("vo02", 0) ? jump * 42 : 0), { t, s: 1.02, look: end ? (t > got ? [0.4, -0.8] : [0.2, -1]) : t < at("vo02", 0) ? [0.2, -1] : [1, t > pay ? 0.2 : 0], w: end ? (t > got ? 4.1 + Math.sin(t * 7) * 0.25 : 3.3 + Math.sin(t * 9) * 0.35) : t < at("vo02", 0) ? 3.1 + jump * 1.1 : rich ? 3.6 + Math.sin(t * 13) * 0.55 : 1.9, open: end ? clamp(win * 1.5) : t < num ? 0.2 + jump * 0.4 : rich ? 0.8 : 0.1, shock: rich ? hit(t, pay, 1) : 0 });
    if (!end) for (let i = 0; i < 13; i++) { const a = at("vo02", 6) + i * 0.13, k = clamp((t - a) / 0.62); if (k > 0) { const lx = 150 + rnd(i) * 300, ly = G - 12 - Math.floor(i / 3) * 16; bill(lerp(740, lx, k), lerp(900, ly, k) - Math.sin(k * Math.PI) * (190 + rnd(i + 4) * 130), k < 1 ? k * 7 : (rnd(i + 7) - 0.5) * 0.5, 0.78); } }
    if (end) {
      receiptCard(826, 916, pop(t, e0 + 0.1) * 0.94, 0.05 + Math.sin(t * 2.4) * 0.015);
      big("KEEP THE", 350, 74, C.cream, C.ink, { k: pop(t, at("vo09", 2)) }); big("RECEIPT", 478, 140, C.yel, "#B3541E", { k: pop(t, at("vo09", 4)) });
      const c = pop(t, fin("vo09") + 0.31, 0.4); if (c > 0) at2(540, 1204, () => { rect(-318, -62, 636, 134, C.coralS, 40); rect(-318, -72, 636, 134, C.coral, 40); text("Comment \u201CKEYS\u201D", 0, 24, 72, "#FFF"); }, { s: c, r: -0.02 });
      g.globalAlpha = pr(t, fin("vo09") + 0.5, 0.3); note("General information, not legal advice", 1330); g.globalAlpha = 1;
    } else if (t < at("vo02", 0) - 0.08) {
      big("YOUR KEYS ARE LATE", 344, 80, C.cream, C.ink); cheer(t, num, 520, 1); big("RM164 A DAY", 470, 140, C.yel, "#B3541E", { k: 1 + 0.12 * hit(t, num, 0.5) }); at2(540, 538, () => { rect(-196, -28, 392, 56, C.ink, 18); text("on a RM600,000 condo", 0, 11, 34, C.cream); });
    } else if (t < pay - 0.05) { big("YOU DON\u2019T", 350, 84, C.cream, C.ink, { k: pop(t, at("vo02", 1)) }); big("PAY IT", 478, 140, C.coralL, "#6B1634", { k: pop(t, at("vo02", 3)) }); }
    else { big("THE DEVELOPER", 350, 84, C.cream, C.ink, { k: pop(t, pay) }); big("PAYS YOU", 478, 140, C.mint, "#0B5A4C", { k: pop(t, at("vo02", 7)) }); }
  }

  // ---------- Planet: the 36 months are a ring; one cell is one month ----------
  const PX = 540, PY = 822, RR = 246, CELL = 7.2, A0 = -20; // degrees clockwise from the top; cell 0 = booked, 3 = signed, 42 + 3 = keys
  const pol = (cell, r) => { const a = ((A0 + cell * CELL - 90) * Math.PI) / 180; return [PX + Math.cos(a) * r, PY + Math.sin(a) * r]; };
  const cellArc = (i, c, w = 50, r = RR) => { const a = (j) => ((A0 + j * CELL - 90) * Math.PI) / 180; g.beginPath(); g.arc(PX, PY, r, a(i + 0.08), a(i + 0.92)); g.lineCap = "butt"; g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
  const flag = (s, cell, dx, dy, bg, fg, k) => { if (k <= 0) return; const p = pol(cell, RR - 30), q = pol(cell, RR + 40); line([p, q], C.cream, 7); circ(...p, 9, C.cream); line([q, [q[0] + dx * 0.4, q[1] + dy]], C.cream, 5); tag(s, q[0] + dx, q[1] + dy, 34, bg, fg, { s: k }); };
  const saturn = (x, y, r, a, b, c) => { at2(x, y, () => { circ(0, 0, r, a); clip(() => { g.beginPath(); g.arc(0, 0, r, 0, TAU); }, () => { rect(-r, -r * 0.1, r * 2, r * 0.34, b); rect(-r, r * 0.46, r * 2, r * 0.7, b); }); if (c) { g.beginPath(); g.ellipse(0, 0, r * 1.75, r * 0.42, 0, 0.15 * Math.PI * -1, 1.15 * Math.PI); g.lineWidth = r * 0.2; g.strokeStyle = c; g.stroke(); } }, { r: -0.35 }); };
  function planet(t) {
    const ph = t < Z.b[0] + Z.b[1] + 0.3 ? 1 : t < Z.d[0] + Z.d[1] + 0.3 ? 2 : 3, m36 = at("vo03", 14), doc = at("vo03", 9), slide = at("vo08", 6), sign = at("vo06", 5);
    g.fillStyle = "#0B1744"; g.fillRect(-20, -20, W + 40, H + 40); halo(PX, PY, [1000, 790, 600, 440], ["#0F1F57", "#14296B", "#1A3681", "#214697"]); stars(90, 20, 1900, t, 3);
    saturn(940, 1420, 74, "#FF8A7D", "#E4576B", "#FFD9A8"); saturn(150, 1520, 46, "#7FE8DC", "#22B08C"); saturn(610, 1720, 96, "#8E6BE0", "#6A44BE", "#FFC93C"); { const q = (t * 0.16) % 1; line([[1100 - q * 900, 1260 + q * 240], [1190 - q * 900, 1236 + q * 240]], "rgba(255,246,227,.55)", 7); circ(1100 - q * 900, 1260 + q * 240, 9, C.cream); }
    // ring
    g.beginPath(); g.arc(PX, PY, RR, 0, TAU); g.lineCap = "butt"; g.lineWidth = 66; g.strokeStyle = "#0A1238"; g.stroke(); g.lineWidth = 50; g.strokeStyle = "#1B2A6B"; g.stroke();
    const fillT = pr(t, m36 - 0.45, 1.7, E.io), n = ph === 1 ? fillT * 36 : 36, st = ph === 3 ? 3 * (1 - pr(t, slide, 1.1, E.io)) : 3, red = ph === 1 ? pr(t, at("vo04", 0) - 0.35, 0.35) * 6 : 45 - 36 - st;
    for (let i = 0; i < n; i++) cellArc(st + i, [C.cream, "#BFE3FF", C.cream][Math.floor(i / 12)], 50); const s0 = st + 36;
    for (let i = 44; i >= 36; i--) { const v = clamp(i + 1 - s0); if (v > 0 && (ph > 1 || i - 39 < red)) { const nw = ph === 3 && i < 39; g.globalAlpha = v; cellArc(i, nw ? C.yel : C.coral, 50 + (nw ? 26 * hit(t, slide + 1 + (38 - i) * 0.08, 0.5) : 0)); g.globalAlpha = 1; } }
    if (n >= 11.9) [0, 1, 2].forEach((y) => { if (n >= y * 12 + 11.9) { const a = ((A0 + (st + y * 12 + 6) * CELL) * Math.PI) / 180, [x, yy] = pol(st + y * 12 + 6, RR), fl = Math.cos(a) < 0 ? Math.PI : 0; at2(x, yy, () => { rect(-66, -19, 132, 38, C.ink, 12); text(`YEAR ${y + 1}`, 0, 11, 30, C.yelL); }, { r: a + fl }); } });
    if (ph === 1 && fillT > 0 && fillT < 1) { const p = pol(st + n, RR); circ(...p, 40, "#FFE9B8"); circ(p[0] - 11, p[1] - 9, 8, "#F6D08E"); circ(p[0] + 13, p[1] + 11, 11, "#F6D08E"); } // a moon carries the months round
    // the little world inside
    const gy = PY + 66, tw = ph === 1 ? fillT : 1; circ(PX, gy + 118, 0, C.mint); clip(() => { g.beginPath(); g.arc(PX, PY, RR - 36, 0, TAU); }, () => {
      rect(PX - 260, PY - 260, 520, 520, "#123A78"); halo(PX, PY + 40, [215, 160], ["#1A4F92", "#2467A8"]); circ(PX, gy + 330, 344, C.mintS); circ(PX, gy + 340, 344, C.mint); circ(PX, gy + 366, 344, "#7A2E5B"); circ(PX, gy + 410, 344, "#5B2145"); [[-90, 88], [60, 70], [130, 100], [-20, 110]].forEach(([x, y]) => ell(PX + x, gy + y, 11, 7, "rgba(255,190,190,.25)")); cloud(PX - 120 + Math.sin(t * 0.4) * 14, PY - 74, 0.42, "#3E86C2"); cloud(PX + 150 - Math.sin(t * 0.4) * 14, PY - 130, 0.34, "#3E86C2");
      for (let f = 0; f < 9; f++) { const v = clamp(tw * 9 - f), y = gy - 4 - (f + 1) * 19; g.setLineDash([7, 6]); if (v < 1) { box(PX + 34, y, 84, 19, 0); g.lineWidth = 2.5; g.strokeStyle = "rgba(255,246,227,.55)"; g.stroke(); } g.setLineDash([]); if (v > 0) { g.globalAlpha = v; const o = (1 - E.back(v)) * -26; rect(PX + 34, y + o, 84, 19, "#6A44BE"); rect(PX + 102, y + o, 16, 19, "#4A2C96"); for (let i = 0; i < 3; i++) rect(PX + 41 + i * 20, y + 4 + o, 13, 11, C.yel, 2); g.globalAlpha = 1; } }
      const q = ph === 2 ? pr(t, at("vo06", 3), 0.25) : 0; bird("hornbill", PX - 62, gy - 2, { t, s: 0.72, look: ph === 1 ? [0.9, -0.5] : ph === 2 ? [0.3, -0.9] : [-0.6, -0.8], w: ph === 3 && t > at("vo08", 11) ? 3.6 + Math.sin(t * 13) * 0.55 : 1.9, open: ph === 3 && t > at("vo08", 11) ? 0.8 : 0, shock: ph === 2 ? hit(t, sign, 1) * 0.6 : ph === 3 ? hit(t, slide + 0.9, 1) : 0 });
      if (q > 0) at2(PX - 120, gy - 140, () => text("?", 0, 30, 92, C.yel, { sh: "#9A5310" }), { s: q, r: Math.sin(t * 5) * 0.12 });
    });
    // flags
    flag("SIGNED", 3, 92, -14, C.ink, C.cream, ph === 1 ? pop(t, m36 - 0.7) : 1 + 0.3 * hit(t, at("vo06", 8), 0.7)); if (ph > 1) flag("BOOKED", 0, -78, -10, C.yel, C.ink, ph === 3 ? 1 : 0);
    flag("KEYS DUE", s0, ph === 1 ? -84 : lerp(-84, -76, 3 - st), 0, C.ink, C.cream, ph === 1 ? pop(t, at("vo03", 20) - 0.05) : 1); if (ph > 1) flag("KEYS", 45, -62, 0, C.coral, "#FFF", 1);
    // the contract
    const dk = ph === 1 ? pop(t, doc) : 0; if (dk > 0) at2(912, 640, () => { rect(-92, -112, 200, 256, "rgba(8,10,40,.45)", 16); rect(-100, -124, 200, 256, C.cream, 16); text("STANDARD", 0, -80, 32, C.ink); text("CONTRACT", 0, -46, 32, C.ink); [0, 1].forEach((i) => rect(-78, -26 + i * 20, 156 - i * 40, 9, "#E3CDB4", 4)); rect(-84, 22, 168, 62, pr(t, m36, 0.2) > 0 ? C.yelL : "#FBE3C0", 12); text("36 months", 0, 63, 31, C.ink); line([[-70, 112], [-44, 98], [-30, 114], [-8, 96], [10, 112], [34, 102]], "#19B7B0", 5); }, { s: dk, r: 0.07 });
    // words
    const nv = "#081030";
    if (ph === 1) {
      if (t < m36 - 0.1) { big("RM600,000 CONDO", 350, 88, C.cream, nv, { k: pop(t, at("vo03", 2) + 0.2) }); big("OFF THE PLAN", 452, 88, C.yel, "#9A5310", { k: pop(t, at("vo03", 5)) }); } else { big("36 MONTHS", 390, 140, C.yel, "#9A5310", { k: pop(t, m36 - 0.05) }); big("TO HAND OVER THE KEYS", 466, 56, C.cream, nv, { k: pop(t, m36 + 0.3) }); }
      g.globalAlpha = pr(t, at("vo03", 2), 0.3); note("Example price, not a listing. Standard condo|contract (Schedule H), Peninsular Malaysia", 1240); g.globalAlpha = 1;
    } else if (ph === 2) { big("36 MONTHS", 350, 92, C.cream, nv, { k: pop(t, at("vo06", 1)) }); big("FROM WHEN?", 468, 124, C.yel, "#9A5310", { k: pop(t, at("vo06", 3)) }); }
    else if (t < slide) { big("BOOKED", 350, 92, C.cream, nv, { k: pop(t, at("vo08", 0)) }); big("3 MONTHS EARLIER", 456, 100, C.yel, "#9A5310", { k: pop(t, at("vo08", 1)) }); }
    else { const c = at("vo08", 11); if (t < c) big("+90 DAYS", 430, 150, C.yel, "#9A5310", { k: pop(t, slide + 0.1) }); else { big("+90 DAYS", 340, 76, C.cream, nv); cheer(t, c, 520, 5); big("+RM14,800", 462, 136, C.yel, "#9A5310", { k: pop(t, c) }); } g.globalAlpha = pr(t, at("vo08", 10), 0.3); note("90 days \u00D7 RM164.38 = RM14,795|on a RM600,000 condo", 1240); g.globalAlpha = 1; }
  }

  // ---------- Money: ten bars of price; one becomes a year of days ----------
  const MON = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], NAME = "JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC".split(" "), DAYS = [];
  MON.forEach((d, m) => { for (let i = 0; i < d; i++) DAYS.push([176 + (m % 4) * 187 + (i % 7) * 24, 630 + Math.floor(m / 4) * 152 + Math.floor(i / 7) * 22]); });
  console.assert(DAYS.length === 365 && MON.slice(0, 6).reduce((a, b) => a + b) === LATE, "calendar");
  function money(t) {
    const ten = at("vo04", 5), cut = at("vo04", 11) - 0.12, day = at("vo04", 14) - 0.4, six = at("vo05", 0), tot = at("vo05", 5), FL = 1086;
    g.fillStyle = "#4B1259"; g.fillRect(-20, -20, W + 40, H + 40); halo(540, 800, [920, 720, 550, 390], ["#5C186A", "#73207D", "#8E2C90", "#AC3CA2"]); stars(30, 20, 900, t, 11);
    rect(-20, FL - 16, W + 40, 900, "#2B0C45"); g.beginPath(); g.ellipse(540, FL, 760, 44, 0, 0, TAU); fill("#3A1259"); [[1360, 60, "#241040"], [1580, -50, "#1D0C36"], [1780, 40, "#160929"]].forEach(([y, d, c]) => { g.beginPath(); g.moveTo(-20, y); g.quadraticCurveTo(320, y - d * 1.6, 620, y); g.quadraticCurveTo(860, y + d * 1.2, 1110, y - d); g.lineTo(1110, 2000); g.lineTo(-20, 2000); fill(c); });
    for (let i = 0; i < 26; i++) coin(60 + rnd(i) * 960, 1330 + rnd(i * 3 + 1) * 480, 15 + rnd(i * 7) * 15, i * 0.5 + t * 0.4);
    const sw = pr(t, cut, 0.45, E.io), lift = pop(t, ten, 0.4);
    if (sw < 1) { // the price, in ten bars
      for (let i = 0; i < 9; i++) { const y = FL - 8 - (i + 1) * 40 + sw * 900; rect(330, y, 420, 38, i % 2 ? "#FFD45E" : C.yel, 7); rect(700, y, 50, 38, C.yelS, 7); rect(336, y + 3, 360, 6, C.yelL, 3); } if (sw < 0.4) text("RM600,000", 516, FL - 164 + sw * 900, 60, "#7A3B12");
    }
    const by = FL - 8 - 400 - lift * 62, bx = lerp(330, 146, sw), bw = lerp(420, 788, sw), bh = lerp(38, 500, sw), byy = lerp(by, 562, sw);
    rect(bx + 8, byy + 14, bw, bh, "rgba(20,8,60,.4)", lerp(7, 30, sw)); rect(bx, byy, bw, bh, sw > 0.5 ? C.ink : C.coral, lerp(7, 30, sw)); if (sw < 0.5) { rect(bx + bw - 50, byy, 50, bh, C.coralS, 7); if (lift > 0) text("10%", 520, byy + 31, 34, "#FFF"); }
    if (sw > 0.6) { g.globalAlpha = clamp((sw - 0.6) * 2.5);
      const n = t < six ? clamp(Math.floor((t - day) / 0.14) + 1, 0, 3) : lerp(3, LATE, pr(t, six + 0.1, tot - six + 0.35, E.io));
      NAME.forEach((s, m) => text(s, 166 + (m % 4) * 187, 612 + Math.floor(m / 4) * 152, 24, n >= DAYS.length ? C.cream : "#B9A6E8", { al: "left" }));
      DAYS.forEach(([x, y], i) => { if (i < n) { circ(x, y + 2, 9.5, C.yelS); circ(x, y, 8.5, C.yel); } else circ(x, y, 7.5, "#3B2A78"); });
      if (t < six + 0.25) for (let i = 0; i < 3; i++) { const k = pop(t, day + i * 0.14, 0.3) * (1 - pr(t, six, 0.25)); if (k > 0) bill(330 + i * 210, 860 + (i % 2) * 34, (i - 1) * 0.1, k * 1.45); } g.globalAlpha = 1; }
    const joy = t > tot; bird("hornbill", lerp(206, 96, sw), FL + 6, { t, s: 0.98, look: [0.9, -0.8], w: joy ? 3.6 + Math.sin(t * 13) * 0.55 : 1.9, open: joy ? 0.7 : 0, air: joy ? Math.abs(Math.sin((t - tot) * 7)) * 26 : 0 });
    bird("goose", lerp(872, 972, sw), FL + 6, { t: t + 0.6, s: 0.98, f: -1, hat: true, look: [0.9, -0.7], shock: Math.max(hit(t, ten, 1.2), t > six ? pr(t, six + 0.3, 0.6) : 0), open: Math.max(hit(t, ten, 0.8), t > six ? pr(t, six + 0.3, 0.6) * 0.8 : 0), w: joy ? 0.4 : 1.9 });
    const sh = "#2A0838";
    if (t < cut) { big("10%", 440, 190, C.yel, "#B3541E", { k: pop(t, ten) }); big("OF THE PRICE, A YEAR", 520, 58, C.cream, sh, { k: pop(t, ten + 0.45) }); }
    else if (t < six) { big("RM60,000 \u00F7 365 DAYS", 356, 72, C.cream, sh, { k: pop(t, cut + 0.1) }); big("= RM164 A DAY", 482, 124, C.yel, "#B3541E", { k: pop(t, day) }); }
    else { cheer(t, tot + 0.3, 520, 9); big("6 MONTHS LATE", 350, 80, C.cream, sh, { k: pop(t, six) }); big(rm(DAY * lerp(3, LATE, pr(t, six + 0.1, tot - six + 0.35, E.io))), 486, 156, C.yel, "#B3541E", { k: 1 + 0.12 * hit(t, tot + 0.35, 0.5) }); g.globalAlpha = pr(t, at("vo05", 2), 0.3); note("181 days \u00D7 RM164.38, on a RM600,000 condo", 1240); g.globalAlpha = 1; }
  }

  // ---------- Court ----------
  function court(t) {
    const no = at("vo07", 0) + 0.06, clk = at("vo07", 5), rc = at("vo07", 9), sk = hit(t, no, 0.4) * Math.sin(t * 90) * 9;
    g.fillStyle = "#7A1F3D"; g.fillRect(-20, -20, W + 40, H + 40); halo(540, 760, [940, 740, 560, 400], ["#8E2747", "#A83252", "#C6425C", "#E25A66"]);
    g.save(); g.translate(0, sk);
    [90, 238, 842, 990].forEach((x) => { rect(x - 42, 590, 84, 520, "#F6D9C6"); rect(x + 14, 590, 28, 520, "#E3B7A6"); [-22, -4].forEach((d) => rect(x + d, 610, 7, 480, "#E3B7A6", 3)); rect(x - 58, 566, 116, 30, C.cream, 6); });
    bird("king", 540, 846, { t, s: 1.95, wig: true, look: t > rc ? [0.2, 0.9] : [0.4, 0.5], open: 0, w: 1.7, legs: false, air: 0.01, shock: hit(t, no, 0.5) * 0.4 });
    rect(214, 826, 652, 300, "#5A1E45", 16); rect(190, 800, 700, 40, "#7A2E5B", 14); rect(190, 800, 700, 12, "#9C4374", 6); rect(262, 872, 556, 92, C.ink, 18); rect(270, 880, 540, 76, C.yel, 13); text("FEDERAL COURT", 540, 936, 56, C.ink); [250, 806].forEach((x) => rect(x, 988, 24, 110, "#7A2E5B", 8));
    rect(-20, 1096, W + 40, 900, "#4A1030"); rect(-20, 1096, W + 40, 14, "#6B1C45"); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const x = -60 + j * 340 + (i % 2) * 170, y = 1190 + i * 130; rect(x, y, 300, 100, "#551538", 14); } 
    // gavel: hits its block on "No"
    rect(664, 778, 130, 26, "#8A4A22", 8); const sw = pr(t, no - 0.22, 0.22, E.in), a = lerp(0.95, 0, sw) + Math.abs(Math.sin(clamp((t - no) / 0.4) * Math.PI)) * 0.25; at2(900, 770, () => { rect(-190, -13, 210, 26, "#C9702F", 12); rect(-236, -66, 92, 118, "#A8582A", 16); rect(-236, -52, 92, 14, C.yel); rect(-236, 24, 92, 14, C.yel); }, { r: a });
    if (t > no) for (let i = 0; i < 12; i++) { const u = (t - no) / 0.45; if (u < 1) { const b = (i / 12) * TAU, r0 = 80 + 120 * E.out(u); line([[728 + Math.cos(b) * r0, 790 + Math.sin(b) * r0], [728 + Math.cos(b) * (r0 + 40 * (1 - u)), 790 + Math.sin(b) * (r0 + 40 * (1 - u))]], C.yel, 9 * (1 - u)); } }
    const h = hit(t, no, 0.8); bird("goose", 960, 1106, { t, s: 0.95, f: -1, hat: true, look: [0.9, -0.6], shock: clamp(h * 1.4 + (t > rc ? 0.6 : 0)), open: clamp(h + (t > rc ? 0.4 : 0)) }); bird("hornbill", 118, 1106, { t, s: 0.95, look: [0.9, t > rc ? -0.1 : -0.7], w: t > rc ? 3.4 + Math.sin(t * 10) * 0.4 : 1.9, air: t > rc ? Math.abs(Math.sin((t - rc) * 6)) * 20 : 0 });
    const k = pop(t, rc, 0.4); receiptCard(540, lerp(1250, 900, clamp(k)), k * 1.06, -0.05 + Math.sin(t * 2.2) * 0.015);
    g.restore(); const sh = "#4A1030";
    if (t < clk - 0.1) big("NO.", 478, 230, C.cream, sh, { k: 1 + 0.2 * h }); else { big("THE CLOCK STARTS", 350, 84, C.cream, sh, { k: pop(t, clk) }); big("WHEN YOU BOOK", 474, 116, C.yel, "#7A3B12", { k: pop(t, at("vo07", 10)) }); }
    note("Federal Court, PJD Regency, January 2021", 1240);
  }

  // ---------- the cut list: always the same zoom, in or out of something small ----------
  const Z = { a: [at("vo03", 0) - 0.4, 0.8], b: [at("vo04", 0) - 0.12, 0.65], c: [at("vo06", 0) - 0.42, 0.6], d: [at("vo07", 0) - 0.48, 0.45], e: [at("vo08", 0) - 0.42, 0.55], f: [at("vo09", 0) - 0.42, 0.6] };
  const RW = { x: PX - 98, y: PY - 38, w: 58 }, RL = (() => { const [x, y] = pol(42, RR); return { x: x - 27, y: y - 48, w: 54 }; })(), RS = (() => { const [x, y] = pol(3, RR); return { x: x - 27, y: y - 48, w: 54 }; })();
  const inside = (t, [a, d]) => t >= a && t < a + d, prog = (t, [a, d]) => pr(t, a, d, E.io);
  function scene(t) {
    const go = (z, inner, R, into) => { const k = prog(t, z); return into ? nest(() => planet(t), inner, R, k, pr(k, 0, 0.25)) : nest(() => planet(t), inner, R, 1 - k, 1 - pr(k, 0.72, 0.28)); };
    if (t < Z.a[0]) return site(t);
    if (inside(t, Z.a)) return go(Z.a, () => site(t), RW, false);
    if (inside(t, Z.b)) return go(Z.b, () => money(t), RL, true);
    if (inside(t, Z.c)) return go(Z.c, () => money(t), RL, false);
    if (inside(t, Z.d)) return go(Z.d, () => court(t), RS, true);
    if (inside(t, Z.e)) return go(Z.e, () => court(t), RS, false);
    if (inside(t, Z.f)) return go(Z.f, () => site(t, true), RW, true);
    return t < Z.b[0] ? planet(t) : t < Z.c[0] ? money(t) : t < Z.d[0] ? planet(t) : t < Z.e[0] ? court(t) : t < Z.f[0] ? planet(t) : site(t, true);
  }
  // motion blur only while the camera travels between worlds: 16 sub-frames over a 180-degree shutter
  const buf = document.createElement("canvas"); buf.width = W; buf.height = H; const bg = buf.getContext("2d");
  function draw(t) {
    const fast = Object.values(Z).some((z) => inside(t, z)), n = fast ? 16 : 1;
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
