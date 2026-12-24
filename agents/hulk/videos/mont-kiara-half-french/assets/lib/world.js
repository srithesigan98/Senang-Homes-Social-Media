// The whole film as one function of time, drawn flat on a canvas. Drawing kit first, then the scenes, then the list of camera moves.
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
  const stars = (n, y0, y1, t, seed = 1) => { for (let i = 0; i < n; i++) { const x = rnd(i + seed) * W, y = lerp(y0, y1, rnd(i * 3 + seed)), r = 1.5 + rnd(i * 7 + seed) * 3.2, a = 0.45 + 0.4 * Math.sin(t * (1 + rnd(i) * 2) + i * 2); if (y > 262 && y < 505 && x > 80 && x < 1000) continue; g.globalAlpha = clamp(a, 0.1, 1); if (i % 7 === 0) { line([[x - r * 2.4, y], [x + r * 2.4, y]], "#FFF6E3", 2); line([[x, y - r * 2.4], [x, y + r * 2.4]], "#FFF6E3", 2); } else circ(x, y, r, "#FFE9C4"); } g.globalAlpha = 1; };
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
        if (b.beard > 0) { g.beginPath(); g.moveTo(34, -112); g.quadraticCurveTo(58, -100, 74, -98); g.quadraticCurveTo(66, -96 + 44 * b.beard, 50 + Math.sin(t * 3) * 3, -104 + 92 * b.beard); g.quadraticCurveTo(34, -96 + 40 * b.beard, 34, -112); fill(C.goose); }
        eye(26, -136, 16, b, C.navyL); if (b.top) at2(8, -168, b.top); if (b.lip) at2(62, -112, b.lip); wing(-14, -98, b.w, 74, C.navyL, C.navyS);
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
        if (b.top) at2(nx + 2, ny - 30, b.top); if (b.lip) at2(nx + 40, ny + 8, b.lip); const f = Math.sin(t * 5) * 5; at2(27, -112, () => { g.beginPath(); g.moveTo(-14, 2); g.quadraticCurveTo(-44, 4 + f, -72, -8 - f); g.lineTo(-68, 18 - f); g.quadraticCurveTo(-38, 26 + f, -10, 16); g.closePath(); fill(C.coralS); rect(-25, -11, 52, 25, C.coral, 12); }, { r: -0.1 });
        wing(-16, -78, b.w, 78, C.goose, C.gooseS, C.ink);
      } else { // the banker
        if (b.legs) legs(C.billS, -16, 14); const W1 = "#B5713D", W2 = "#93562B", W3 = "#F6D9B0";
        poly([[-46, -146], [-56, -194], [-16, -166]], W2); poly([[46, -146], [58, -194], [18, -166]], W1);
        const body = () => { g.beginPath(); g.moveTo(-54, -70); g.bezierCurveTo(-58, -132, -42, -168, 0, -168); g.bezierCurveTo(42, -168, 58, -132, 54, -70); g.bezierCurveTo(52, -24, 28, -12, 0, -12); g.bezierCurveTo(-28, -12, -52, -24, -54, -70); };
        body(); fill(W1); clip(body, () => { ell(-48, -60, 34, 100, W2); ell(8, -44, 38, 46, W3); });
        poly([[-24, -86], [6, -74], [-20, -60]], C.coral); poly([[36, -86], [6, -74], [32, -60]], C.coralS); circ(6, -73, 7, C.yel);
        [-17, 29].forEach((x) => circ(x, -122, 27, W3)); const op = b.open * 13; poly([[-3, -110], [15, -110], [6, -92 + op]], C.billS); poly([[-5, -114], [17, -114], [6, -94]], C.bill);
        [-17, 29].forEach((x) => { eye(x, -122, 15, b, W2); g.beginPath(); g.arc(x, -122, 23, 0, TAU); g.lineWidth = 5; g.strokeStyle = C.yel; g.stroke(); }); wing(-22, -84, b.w, 66, W2, "#7A4420"); if (b.top) at2(0, -160, b.top); if (b.lip) at2(6, -92, b.lip);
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

  // ---------- lettering ----------
  const big = (s, y, size, c, sh, { k = 1, w = 880 } = {}) => { if (k <= 0) return; g.font = `800 ${size}px Outfit`; const z = Math.min(size, (size * w) / g.measureText(s).width); at2(540, y - z * 0.35, () => text(s, 0, z * 0.35, z, c, { sh }), { s: k }); };
  const note = (s, y = 1262, x = 540, a = 1) => { if (a <= 0) return; const L = s.split("|"); g.font = "800 30px Outfit"; const w = Math.max(...L.map((l) => g.measureText(l).width)) + 44; at2(0, 0, () => { rect(x - w / 2, y - 37, w, L.length * 38 + 14, "rgba(21,6,38,.86)", 16); L.forEach((l, i) => text(l, x, y + i * 38, 30, C.cream)); }, { a }); };
  const pop = (t, a, d = 0.35) => pr(t, a, d, E.back);
  const talk = (t, a, b) => (t > a && t < b ? 0.35 + 0.35 * Math.sin(t * 19) : 0);
  const sky = (cs, x, y, rs, t, n = 60) => { rect(-60, -60, W + 120, H + 120, cs[0]); rs.forEach((r, i) => circ(x, y, r, cs[i + 1])); if (n) stars(n, 0, 1000, t); };
  const two = (t, a, l1, b, l2, c2 = C.yel, s2 = 132, sh = "#1B0C46") => { big(l1, 350, 92, C.cream, sh, { k: pop(t, a) }); big(l2, 350 + s2 * 0.96, s2, c2, sh, { k: pop(t, b) }); };
  const cta = (s, t, a, y = 1290) => { const c = pop(t, a, 0.4); g.font = "800 72px Outfit"; const w = g.measureText(s).width + 110; at2(540, y, () => { rect(-w / 2, -62, w, 134, C.coralS, 40); rect(-w / 2, -72, w, 134, C.coral, 40); text(s, 0, 21, 72, "#FFF"); }, { s: c * (1 + 0.02 * Math.sin(t * 6)), r: -0.02 }); };
  const card = (x, y, w, h, fn, { s = 1, r = 0, c = C.cream, rd = 30 } = {}) => at2(x, y, () => { rect(-w / 2, -h / 2 + 12, w, h, "rgba(20,8,50,.42)", rd); rect(-w / 2, -h / 2, w, h, c, rd); fn(); }, { s, r });

  // ---------- props ----------
  const saturn = (x, y, r, a, b, c) => { at2(x, y, () => { circ(0, 0, r, a); clip(() => { g.beginPath(); g.arc(0, 0, r, 0, TAU); }, () => { rect(-r, -r * 0.1, r * 2, r * 0.34, b); rect(-r, r * 0.46, r * 2, r * 0.7, b); }); if (c) { g.beginPath(); g.ellipse(0, 0, r * 1.75, r * 0.42, 0, 0.15 * Math.PI * -1, 1.15 * Math.PI); g.lineWidth = r * 0.2; g.strokeStyle = c; g.stroke(); } }, { r: -0.35 }); };
  const bone = (x, y, s, r, c) => at2(x, y, () => { line([[-64, 0], [64, 0]], c, 20); [[-70, -13], [-70, 13], [70, -13], [70, 13]].forEach(([a, b]) => circ(a, b, 17, c)); }, { s, r });
  const snail = (x, y, s, c) => at2(x, y, () => { g.beginPath(); for (let a = 0; a < 15; a += 0.2) { const r = 6 + a * 4.6; g[a ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } g.lineWidth = 15; g.lineCap = "round"; g.strokeStyle = c; g.stroke(); }, { s });
  const worm = (x, y, t, c = "#FF9DB0", cs = "#F78CA0") => { const wx = x + Math.sin(t * 0.8) * 24; for (let i = 0; i < 7; i++) circ(wx + i * 22, y + Math.sin(t * 3 - i * 0.9) * 10, 17, i % 2 ? cs : c); circ(wx - 5, y - 6 + Math.sin(t * 3) * 10, 6, "#FFF"); circ(wx - 7, y - 6 + Math.sin(t * 3) * 10, 3, C.ink); };
  const gem = (x, y, s, c, cs) => at2(x, y, () => { poly([[-40, 0], [0, -50], [40, 0], [0, 70]], c); poly([[0, -50], [40, 0], [0, 70]], cs); }, { s });
  const vase = (x, y, s) => at2(x, y, () => { g.beginPath(); g.moveTo(-18, -52); g.lineTo(18, -52); g.bezierCurveTo(12, -30, 48, -20, 46, 12); g.bezierCurveTo(44, 38, 26, 48, 18, 54); g.lineTo(-18, 54); g.bezierCurveTo(-26, 48, -44, 38, -46, 12); g.bezierCurveTo(-48, -20, -12, -30, -18, -52); fill("#D98A4A"); rect(-45, -2, 90, 12, "#A85C2A"); rect(-24, -62, 48, 14, "#F0A860", 6); line([[-10, 54], [2, 34], [-8, 20]], "#7A3E1C", 4); }, { s, r: 0.25 });
  const ant = (x, y, t) => { for (let i = 0; i < 4; i++) { const q = ((t * 26 + i * 62) % 250) - 125, f = 1; at2(x + q, y + Math.sin(q * 0.05) * 6, () => { [-1, 0, 1].forEach((d) => line([[d * 9, 0], [d * 13 + Math.sin(t * 16 + d + i) * 4, 13]], "#F0A860", 3)); circ(-15, -3, 11, "#D9793A"); circ(0, -2, 8, "#D9793A"); circ(14, -5, 10, "#F0A860"); circ(17, -7, 3, C.ink); }, { a: Math.min(1, (125 - Math.abs(q)) / 25) }); } };
  const skull = (x, y, s) => at2(x, y, () => { const c = "rgba(255,236,214,.78)"; g.beginPath(); g.moveTo(-70, 6); g.quadraticCurveTo(-60, -46, -6, -46); g.quadraticCurveTo(44, -46, 78, 4); g.lineTo(78, 22); g.lineTo(-50, 34); g.closePath(); fill(c); circ(-14, -14, 13, "#48173D"); ell(58, 0, 5, 4, "#48173D"); for (let i = 0; i < 8; i++) poly([[-34 + i * 14, 28 - i], [-24 + i * 14, 28 - i], [-29 + i * 14, 42 - i]], "#FFF6E3"); }, { s, r: -0.12 });
  // three layers of soil with things buried in it. cs: grass, grass shade, soil 1, 2, 3
  const ground = (G, cs, t, { seed = 0, junk = 1 } = {}) => {
    rect(-60, G, W + 120, H, cs[2]); rect(-60, G, W + 120, 40, cs[1]); rect(-60, G, W + 120, 20, cs[0]);
    g.beginPath(); g.moveTo(-60, G + 250); g.quadraticCurveTo(300, G + 180, 700, G + 250); g.quadraticCurveTo(980, G + 300, 1140, G + 220); g.lineTo(1140, H + 900); g.lineTo(-60, H + 900); fill(cs[3]);
    g.beginPath(); g.moveTo(-60, G + 560); g.quadraticCurveTo(260, G + 640, 620, G + 550); g.quadraticCurveTo(960, G + 490, 1140, G + 600); g.lineTo(1140, H + 900); g.lineTo(-60, H + 900); fill(cs[4]);
    for (let i = 0; i < 34; i++) ell(rnd(i + 40 + seed) * 1080, G + 60 + rnd(i * 3 + 9 + seed) * 800, 7 + rnd(i) * 15, 5 + rnd(i * 2) * 8, "rgba(255,220,210,.12)", rnd(i) * 3);
    // buried treasure: a different handful for every seed. junk 2 = only the deep ones, when a sign hangs over the upper soil
    const J = [(x, y) => snail(x, y, 0.95, "rgba(255,214,190,.5)"), (x, y) => bone(x, y, 0.95, -0.35, "rgba(255,236,214,.75)"), (x, y) => vase(x, y, 1), (x, y) => worm(x - 60, y, t), (x, y) => gem(x, y, 0.8, C.mint, C.mintS), (x, y) => gem(x, y, 0.75, "#7FD8FF", "#3FA9DC"), (x, y) => ant(x, y, t), (x, y) => skull(x, y, 0.9)];
    if (junk) [[200, 390], [860, 372], [320, 660], [620, 716], [905, 640]].forEach(([x, y], i) => (junk < 2 || i > 1) && J[(i * 3 + seed * 5) % 8](x, G + y));
  };
  // a passenger plane, side view, nose to the right; (x, y) is where its wheels touch
  const plane = (x, y, { s = 1, r = 0, f = 1, c = "#FFFDF6", cs = "#D9D3F2", a = C.coral, as = C.coralS, gear = 1, prop = 0, t = 0, pilot = "goose", win = 7 } = {}) => at2(x, y, () => {
    poly([[-232, -128], [-318, -262], [-246, -262], [-140, -150]], a); poly([[-232, -128], [-318, -262], [-296, -262], [-196, -138]], as);
    if (gear > 0) [[-60, 1], [160, 0.8]].forEach(([X, q]) => { line([[X, -60], [X, -60 + 40 * gear]], "#8E86C9", 12); circ(X - 14 * q, -60 + 42 * gear, 20 * q, C.ink); circ(X + 16 * q, -60 + 42 * gear, 20 * q, C.ink); circ(X - 14 * q, -60 + 42 * gear, 8 * q, "#CFC9EE"); circ(X + 16 * q, -60 + 42 * gear, 8 * q, "#CFC9EE"); });
    const body = () => { g.beginPath(); g.moveTo(-296, -140); g.quadraticCurveTo(-140, -196, 90, -192); g.bezierCurveTo(212, -190, 282, -146, 282, -106); g.bezierCurveTo(282, -66, 200, -50, 90, -50); g.lineTo(-100, -54); g.quadraticCurveTo(-230, -74, -296, -140); g.closePath(); };
    body(); fill(c); clip(body, () => { rect(-320, -92, 640, 60, cs); rect(-320, -106, 640, 14, a); });
    for (let i = 0; i < win; i++) { const X = -146 + i * 46; rect(X - 12, -152, 24, 30, "#2B4F8C", 9); circ(X + (i % 2 ? 2 : -1), -128, 8, [C.goose, "#B5713D", C.navy][i % 3]); }
    clip(() => { g.beginPath(); g.moveTo(190, -174); g.quadraticCurveTo(250, -158, 272, -124); g.lineTo(196, -124); g.closePath(); }, () => { rect(180, -190, 110, 80, "#8FE0FF"); if (pilot) bird(pilot, 214, -66, { s: 0.42, legs: false, t, look: [0.9, 0.1] }); });
    poly([[-150, -120], [-316, -132], [-330, -112], [-210, -96]], as); // tailplane
    poly([[60, -92], [-56, -92], [-196, -18], [-150, -12]], "#B9B0E6"); poly([[60, -92], [20, -92], [-178, -15], [-150, -12]], "#9D95D6"); rect(-74, -56, 104, 40, a, 20); ell(28, -36, 9, 20, C.ink); // wing, engine
    if (prop) { circ(288, -106, 13, as); ell(296, -106, 7 + 3 * Math.abs(Math.sin(t * 40)), 66, "rgba(255,255,255,.5)"); }
  }, { sx: s * f, sy: s, r });
  const condo = (x, G, w, n, { c = C.navyL, cs = C.navyS, fh = 40, lit = 0.6, on = C.yel, off = "#2C1869", top = null, k = 1, seed = x, cols = Math.max(2, Math.round(w / 44)) } = {}) => { // (x, G) middle of the base, n floors
    const h = n * fh * k, y = G - h; if (h <= 0) return; rect(x - w / 2, y, w, h, c, 6); rect(x + w * 0.32, y, w * 0.18, h, cs); const q = (w * 0.76) / cols;
    clip(() => box(x - w / 2, y, w, h), () => { for (let f = 0; f < n; f++) for (let i = 0; i < cols; i++) rect(x - w * 0.42 + i * q, y + 10 + f * fh, q * 0.62, fh * 0.52, rnd(f * 13 + i * 5 + seed) < lit ? on : off, 4); }); rect(x - w / 2 - 8, y - 12, w + 16, 16, top || cs, 5);
  };
  // the Twin Towers: (x, y) is the middle of the ground line, 620 high. plan = drawn as a blueprint
  const TT = [[70, 0], [70, 268], [60, 268], [60, 356], [50, 356], [50, 420], [38, 420], [38, 466], [24, 466], [24, 498], [11, 498], [11, 522]];
  const twinOne = (x, y, plan, t) => at2(x, y, () => {
    const p = [...TT.map(([a, b]) => [a, -b]), ...[...TT].reverse().map(([a, b]) => [-a, -b])], path = () => { g.beginPath(); p.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); };
    if (plan) { path(); g.fillStyle = "rgba(255,255,255,.10)"; g.fill(); g.setLineDash([12, 9]); g.lineWidth = 5; g.strokeStyle = plan; g.lineJoin = "round"; g.stroke(); g.setLineDash([]); for (let i = 1; i < 11; i++) line([[-60 + (i > 6 ? 14 : 0), -i * 42], [60 - (i > 6 ? 14 : 0), -i * 42]], plan, 2); line([[0, -522], [0, -612]], plan, 5); circ(0, -540, 9, plan); return; }
    line([[0, -510], [0, -616]], "#EFEAFF", 7); circ(0, -546, 11, "#EFEAFF"); path(); fill("#CFC9F2"); clip(path, () => { for (let i = 0; i < 32; i++) rect(-80, -14 - i * 17, 160, 8, i % 4 === 1 ? "#FFE9AE" : "#7F78BE"); rect(26, -560, 60, 580, "rgba(43,30,110,.28)"); rect(-52, -560, 12, 580, "rgba(255,255,255,.35)"); });
  });
  const twin = (x, y, { s = 1, r = 0, plan = null, t = 0, gap = 112 } = {}) => at2(x, y, () => { twinOne(-gap, 0, plan, t); twinOne(gap, 0, plan, t); if (plan) { line([[-gap + 60, -214], [gap - 60, -214]], plan, 5); line([[-gap + 60, -230], [gap - 60, -230]], plan, 5); } else { rect(-gap + 58, -236, 2 * gap - 116, 22, "#EFEAFF", 4); line([[0, -214], [-gap + 66, -140]], "#B7B0E6", 7); line([[0, -214], [gap - 66, -140]], "#B7B0E6", 7); } }, { s, r });
  // KL Tower, 640 high. legs: 0..1 lifts it onto two little feet
  const kltower = (x, y, { s = 1, r = 0, legs = 0, step = 0, face = null, t = 0 } = {}) => at2(x, y, () => {
    if (legs > 0) [-1, 1].forEach((d) => { const u = Math.max(0, Math.sin(step + (d > 0 ? 0 : Math.PI))) * 26; line([[d * 20, -60 * legs - 4], [d * 24, -10 - u]], "#8E86C9", 14); ell(d * 24 + 10, -8 - u, 26, 11, C.coral); });
    at2(0, -56 * legs, () => { poly([[-34, 0], [34, 0], [20, -420], [-20, -420]], "#EFE6FF"); poly([[10, 0], [34, 0], [20, -420], [6, -420]], "#C3B8EA"); for (let i = 1; i < 9; i++) rect(-26, -i * 46, 52, 5, "#D5CBF3");
      poly([[-20, -412], [20, -412], [74, -462], [-74, -462]], "#C3B8EA"); rect(-86, -486, 172, 26, C.coral, 10); rect(-86, -470, 172, 10, C.coralS, 5); poly([[-78, -486], [78, -486], [50, -530], [-50, -530]], "#EFE6FF"); for (let i = 0; i < 7; i++) rect(-58 + i * 17, -515, 11, 18, C.yel, 3); poly([[-50, -530], [50, -530], [16, -556], [-16, -556]], "#C3B8EA"); line([[0, -550], [0, -660]], C.cream, 9); line([[0, -600], [0, -660]], C.coral, 9);
      if (face) { const b = { shock: 0, lid: 0, blink: (t % 2.9) < 0.12 ? 1 : 0, look: [0, 0], ...face }; eye(-19, -330, 15, b, "#D5CBF3"); eye(19, -330, 15, b, "#D5CBF3"); g.beginPath(); g.arc(0, -300, 9, 0, Math.PI); g.lineWidth = 6; g.strokeStyle = C.ink; g.lineCap = "round"; g.stroke(); } });
  }, { s, r });
  const tree = (x, y, s, c = C.mint, cs = C.mintS, { tc = "#8A4B2D", sway = 0, k = 1, tall = 0 } = {}) => at2(x, y, () => { const h = 60 + tall * 70; poly([[-9, 0], [9, 0], [6, -h], [-6, -h]], tc); at2(0, -h, () => { circ(-26, -14, 32, cs); circ(28, -10, 30, cs); circ(0, -40, 40, c); circ(-20, -22, 28, c); circ(22, -24, 24, c); circ(-10, -52, 9, "rgba(255,255,255,.25)"); }, { r: sway }); }, { s: s * k });
  const palm = (x, y, s, t, c = C.mint, cs = C.mintS) => at2(x, y, () => { line([[0, 0], [10, -70], [6, -140]], "#A8582A", 14); for (let i = 0; i < 6; i++) at2(6, -140, () => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(48, -34, 92, 14); g.quadraticCurveTo(44, -6, 0, 10); fill(i % 2 ? c : cs); }, { r: -2.9 + i * 0.62 + Math.sin(t * 1.6 + i) * 0.05 }); }, { s });
  const car = (x, y, c, cs, f = 1, s = 1, who = null, t = 0) => at2(x, y, () => { box(-62, -78, 118, 50, [30, 34, 6, 6]); fill(c); rect(-88, -46, 184, 34, c, 14); rect(-88, -26, 184, 14, cs, 7); rect(-46, -68, 42, 24, "#CFF1FF", 8); clip(() => box(4, -68, 40, 24, 8), () => { rect(4, -68, 40, 24, "#CFF1FF"); if (who) bird(who, 18, -20, { s: 0.26, legs: false, t }); }); [-50, 52].forEach((d) => { circ(d, -12, 18, C.ink); circ(d, -12, 8, "#CFC9EE"); }); rect(84, -42, 12, 12, C.yelL, 4); }, { sx: f * s, sy: s });
  const carFront = (x, y, c, cs, who, t, s = 1) => at2(x, y, () => { ell(0, 2, 86, 9, "rgba(10,8,40,.35)"); rect(-72, -26, 30, 30, C.ink, 8); rect(42, -26, 30, 30, C.ink, 8); box(-62, -128, 124, 70, [34, 34, 8, 8]); fill(cs); clip(() => box(-52, -118, 104, 52, [26, 26, 6, 6]), () => { rect(-52, -118, 104, 52, "#CFF1FF"); if (who) bird(who, -6, -34, { s: 0.42, legs: false, t }); }); rect(-80, -74, 160, 56, c, 18); rect(-80, -34, 160, 16, cs, 8); [-56, 56].forEach((d) => { circ(d, -54, 13, C.cream); circ(d, -54, 8, C.yel); }); rect(-24, -48, 48, 16, C.cream, 4); }, { s });
  const umbrella = (x, y, s, c = C.coral, cs = C.coralS, r = 0) => at2(x, y, () => { line([[0, 0], [0, -150]], C.cream, 7); g.beginPath(); g.arc(-9, 0, 9, 0, Math.PI); g.lineWidth = 7; g.strokeStyle = C.cream; g.stroke(); g.beginPath(); g.moveTo(-96, -128); g.quadraticCurveTo(-80, -216, 0, -218); g.quadraticCurveTo(80, -216, 96, -128); for (let i = 0; i < 4; i++) g.quadraticCurveTo(96 - i * 48 - 24, -150, 96 - (i + 1) * 48, -128); fill(c); g.beginPath(); g.moveTo(-48, -128); g.quadraticCurveTo(-42, -204, 0, -218); g.quadraticCurveTo(42, -204, 48, -128); g.quadraticCurveTo(24, -150, 0, -128); g.quadraticCurveTo(-24, -150, -48, -128); fill(cs); circ(0, -222, 7, cs); }, { s, r });
  const storm = (x, y, s, t, { flash = 0, mad = 1 } = {}) => at2(x, y, () => { rect(-190, -34, 380, 84, "#5C5FA8", 42); circ(-90, -48, 74, "#5C5FA8"); circ(20, -72, 96, "#5C5FA8"); circ(112, -28, 62, "#5C5FA8"); rect(-180, 14, 360, 36, "#45488C", 18); const b = { look: [0.1, 0.4], blink: (t % 2.7) < 0.12 ? 1 : 0, lid: 0.42 * mad, shock: 0 }; eye(-34, -34, 21, b, "#45488C"); eye(28, -34, 21, b, "#45488C"); g.beginPath(); mad ? g.arc(-2, 12, 16, Math.PI, 0) : g.arc(-2, 0, 16, 0, Math.PI); g.lineWidth = 9; g.lineCap = "round"; g.strokeStyle = C.ink; g.stroke(); if (flash > 0) poly([[40, 50], [92, 50], [66, 116], [104, 116], [20, 232], [46, 142], [10, 142]], C.yel); }, { s });
  // water with a face
  const drop = (x, y, s, o = {}) => at2(x, y, () => { const b = { look: [0.3, 0], shock: 0, lid: 0, blink: (o.t || 0) % 3.1 < 0.12 ? 1 : 0, open: 0.6, c: "#4FC3FF", cs: "#2596E0", ...o }; g.beginPath(); g.moveTo(0, -112); g.bezierCurveTo(12, -78, 52, -58, 52, -20); g.bezierCurveTo(52, 14, 28, 34, 0, 34); g.bezierCurveTo(-28, 34, -52, 14, -52, -20); g.bezierCurveTo(-52, -58, -12, -78, 0, -112); fill(b.cs); at2(-4, -4, () => { g.beginPath(); g.moveTo(2, -98); g.bezierCurveTo(12, -70, 46, -52, 46, -18); g.bezierCurveTo(46, 10, 24, 28, 0, 28); g.bezierCurveTo(-24, 28, -46, 10, -46, -18); g.bezierCurveTo(-46, -52, -8, -70, 2, -98); fill(b.c); }); ell(-24, -44, 8, 16, "rgba(255,255,255,.55)", 0.5); eye(-15, -18, 13, b, b.c); eye(19, -18, 13, b, b.c); if (b.open > 0) { g.beginPath(); g.arc(2, 2, 13, 0, Math.PI); g.closePath(); fill(C.ink); ell(2, 11 , 7, 4 * b.open, C.coral); } }, { s, r: o.r || 0 });
  const water = (y, t, c, { x0 = -60, x1 = W + 60, y1 = H + 60, amp = 12, len = 150, sp = 3 } = {}) => { g.beginPath(); g.moveTo(x0, y1); for (let x = x0; x <= x1 + 1; x += 12) g.lineTo(Math.min(x, x1), y + Math.sin((x / len) * TAU + t * sp) * amp); g.lineTo(x1, y1); g.closePath(); fill(c); };
  const rain = (t, a, y0 = -60, y1 = 1060, n = 90) => { if (a <= 0) return; g.save(); g.globalAlpha *= a; for (let i = 0; i < n; i++) { const u = (rnd(i + 5) + t * (1.5 + rnd(i * 3) * 0.7)) % 1, x = rnd(i * 7 + 2) * (W + 240) - 60 - u * 90, y = lerp(y0, y1, u); const q = y > 230 && y < 505 && x > 70 && x < 1010; line([[x, y], [x - 9, y + 52]], q ? "rgba(143,216,255,.22)" : i % 3 ? "#8FD8FF" : "#D6F3FF", 5); } g.restore(); };
  // the end of an educational film: "Follow Senang Homes for more info", and a pointer that taps the button
  const follow = (t, v, sh, y = 1310) => {
    const a = at(v, 0) - 0.1, tap = fin(v) + 0.45, on = pr(t, tap, 0.3, E.back), c = pop(t, a + 0.1, 0.4), press = hit(t, tap, 0.25); two(t, a, "FOLLOW SENANG HOMES", at(v, 3) - 0.05, "FOR MORE INFO", C.yel, 132, sh);
    at2(540, y, () => { rect(-250, -72, 500, 154, t > tap ? C.mintS : C.coralS, 77); rect(-250, -84, 500, 154, t > tap ? C.mint : C.coral, 77); if (t > tap) { text("Following", -34, 18, 74, C.ink); at2(186, -8, () => { circ(0, 0, 34, "#FFF"); line([[-15, 1], [-4, 13], [16, -11]], C.mintS, 9); }, { s: on }); } else text("Follow", 0, 18, 80, "#FFF"); }, { s: c * (1 - 0.07 * press + 0.02 * Math.sin(t * 6)) });
    const m = pr(t, a + 0.5, tap - a - 0.55, E.io); if (t > a + 0.5) at2(lerp(1130, 690, m), y + lerp(330, 34, m), () => { if (press > 0) { g.beginPath(); g.arc(0, 0, 90 * (1 - press) + 20, 0, TAU); g.lineWidth = 9 * press; g.strokeStyle = "#FFF"; g.stroke(); } poly([[0, 0], [0, 104], [27, 80], [46, 122], [68, 112], [49, 71], [84, 68]], C.ink); poly([[9, 21], [9, 83], [29, 65], [49, 108], [56, 105], [36, 61], [62, 59]], "#FFF"); }, { s: 1 - 0.12 * press });
  };
  const mark = (x, y, s, k, ok) => at2(x, y, () => { if (ok) { line([[-34, 2], [-8, 30], [40, -30]], "#138A68", 26); line([[-34, -4], [-8, 24], [40, -36]], C.mint, 22); } else [[1, "#8F1E3D", 6], [1, C.coral, 0]].forEach(([, c, d]) => { line([[-32, -32 + d], [32, 32 + d]], c, 22); line([[32, -32 + d], [-32, 32 + d]], c, 22); }); }, { s: s * k });
  const arrow = (x0, y0, x1, y1, k, c, w = 14, bend = 0) => { if (k <= 0) return; const mx = (x0 + x1) / 2 + (y1 - y0) * bend, my = (y0 + y1) / 2 - (x1 - x0) * bend, P = (u) => [(1 - u) ** 2 * x0 + 2 * u * (1 - u) * mx + u * u * x1, (1 - u) ** 2 * y0 + 2 * u * (1 - u) * my + u * u * y1], pts = []; for (let i = 0; i <= 24; i++) pts.push(P((i / 24) * k)); line(pts, c, w); const [ex, ey] = P(k), [px, py] = P(Math.max(0, k - 0.06)); at2(ex, ey, () => poly([[w * 2.1, 0], [-w * 0.8, -w * 1.7], [-w * 0.8, w * 1.7]], c), { r: Math.atan2(ey - py, ex - px) }); };
  const zzz = (x, y, t, c = C.cream) => { for (let i = 0; i < 3; i++) { const q = (t * 0.55 + i / 3) % 1; g.save(); g.globalAlpha *= Math.sin(q * Math.PI); text("z", x + q * 60 + Math.sin(q * 7) * 8, y - q * 110, 34 + q * 30, c); g.restore(); } };
  const beret = (c = C.coral, cs = C.coralS) => () => { ell(-4, -6, 50, 20, cs, -0.12); ell(-6, -12, 48, 19, c, -0.12); line([[-4, -28], [2, -40]], cs, 7); };
  const tash = (c = C.ink) => () => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(12, -14, 30, -6, 40, -16); g.bezierCurveTo(36, 8, 12, 14, 0, 4); g.bezierCurveTo(-12, 14, -36, 8, -40, -16); g.bezierCurveTo(-30, -6, -12, -14, 0, 0); fill(c); };

  // a condo with a face. (x, G) middle of the base
  const guy = (x, G, w, h, { c = "#7C60C9", cs = "#5B40AE", t = 0, face = {}, mouth = "smile", r = 0, on = C.yel, lit = 0.65, hat = null } = {}) => at2(x, G, () => { rect(-w / 2, -h, w, h, c, 12); rect(w * 0.3, -h, w * 0.2, h, cs, 8); rect(-w / 2 - 9, -h - 12, w + 18, 20, cs, 7); if (hat) at2(-w * 0.05, -h - 10, hat, { s: w / 120 });
    const q = (w * 0.74) / 3, fy = -h * 0.62, b = { look: [0, 0.2], shock: 0, lid: 0, blink: (t + x * 0.01) % 2.9 < 0.12 ? 1 : 0, ...face }, R = w * 0.115; for (let f = 0; f < Math.floor((h - 30) / 46); f++) for (let i = 0; i < 3; i++) { const y = -h + 22 + f * 46; if (y > fy - R * 2.2 && y < fy + R * 3.4) continue; rect(-w * 0.41 + i * q, y, q * 0.66, 28, rnd(f * 7 + i * 3 + x) < lit ? on : "rgba(30,15,80,.55)", 4); }
    eye(-w * 0.2, fy, R, b, cs); eye(w * 0.1, fy, R, b, cs); g.beginPath(); g.lineWidth = w * 0.045; g.lineCap = "round"; g.strokeStyle = C.ink; const mx = -w * 0.05, my = fy + R * 1.75; mouth === "smile" ? g.arc(mx, my, R * 0.75, 0.1, Math.PI - 0.1) : mouth === "sad" ? g.arc(mx, my + R, R * 0.75, Math.PI + 0.2, -0.2) : g.ellipse(mx, my + R * 0.5, R * 0.45, R * 0.62, 0, 0, TAU); mouth === "o" ? fill(C.ink) : g.stroke(); }, { r });
  const face = (x, y, s, c, o = {}, mouth = "smile") => at2(x, y, () => { const b = { look: [0, 0], shock: 0, lid: 0, blink: 0, ...o }; eye(-34, 0, 24, b, c); eye(34, 0, 24, b, c); g.beginPath(); g.lineWidth = 10; g.lineCap = "round"; g.strokeStyle = C.ink; mouth === "smile" ? g.arc(0, 32, 18, 0.1, Math.PI - 0.1) : mouth === "sad" ? g.arc(0, 62, 18, Math.PI + 0.2, -0.2) : mouth === "wave" ? (g.moveTo(-26, 50), g.quadraticCurveTo(-13, 38, 0, 50), g.quadraticCurveTo(13, 62, 26, 50)) : g.ellipse(0, 50, 11, 15, 0, 0, TAU); mouth === "o" ? fill(C.ink) : g.stroke(); }, { s });
  const helmet = (c = C.yel, cs = C.yelS) => () => { g.beginPath(); g.arc(-2, 2, 44, Math.PI, 0); g.closePath(); fill(c); rect(-54, -4, 112, 13, cs, 6); rect(-9, -44, 14, 42, cs, 6); };

  // ---------- the camera ----------
  // `list`: [scene, start, move, R]. "in" dives into R of the scene before, "out" pulls back until the scene before sits in R of this one, "down"/"right"/"up" pans.
  const small = (x, y, w = 60) => ({ x: x - w / 2, y: y - (w * H) / W / 2, w }), MOVE = 0.6;
  const run = (list, busy = []) => {
    const paint = (t) => {
      let i = 0; while (i + 1 < list.length && t >= list[i + 1][1]) i++; const [cur, a, how, R] = list[i], prev = i && list[i - 1][0], k = i ? pr(t, a, MOVE, E.io) : 1; if (k >= 1) return cur(t);
      if (how === "in") return nest(() => prev(t), () => cur(t), R, k, pr(k, 0, 0.25)); if (how === "out") return nest(() => cur(t), () => prev(t), R, 1 - k, 1 - pr(k, 0.72, 0.28));
      const [dx, dy] = { down: [0, -H], up: [0, H], right: [-W, 0] }[how]; [[prev, dx * k, dy * k], [cur, dx * (k - 1), dy * (k - 1)]].forEach(([f, x, y]) => at2(x, y, () => clip(() => box(-1, -1, W + 2, H + 2), () => f(t))));
    };
    const buf = document.createElement("canvas"); buf.width = W; buf.height = H; const bg = buf.getContext("2d");
    // motion blur only while something races: between scenes, and in `busy` stretches
    const draw = (t) => { const fast = list.some(([, a], i) => i && t >= a && t < a + MOVE) || busy.some(([a, b]) => t > a && t < b), n = fast ? 16 : 1; for (let i = 0; i < n; i++) { g = n > 1 ? bg : main; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.lineCap = g.lineJoin = "round"; paint(t + (i / n) * (1 / 60)); if (n > 1) { main.setTransform(1, 0, 0, 1, 0, 0); main.globalAlpha = 1 / (i + 1); main.drawImage(buf, 0, 0); main.globalAlpha = 1; } } };
    const ready = (async () => {
      document.fonts.add(await new FontFace("Outfit", "url(assets/fonts/Outfit-ExtraBold.ttf)", { weight: "800" }).load());
      const o = { _t: 0, get t() { return this._t; }, set t(x) { this._t = x; draw(x); } }; window.__draw = draw; draw(0);
      if (!window.gsap) return; const tl = gsap.timeline({ paused: true }); tl.to(o, { t: Q.film, duration: Q.film, ease: "none" }, 0); window.__timelines = window.__timelines || {}; window.__timelines.world = tl;
    })();
    window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {}; window.__hf.buildReady.world = ready; window.__ready = ready;
  };

  // ===================== MONT KIARA IS HALF FRENCH =====================
  // the sign -> a mountain and the hill next door -> the French machine -> the rubber estate -> the new name -> one condo, then all of them -> behind the famous name -> two condos
  const LILAC = ["#3A1B66", "#5A2F93", "#8449B8", "#C06AC4", "#F4A6BE"], SOIL = ["#4B2A5E", "#3B1F4E", "#2B153B"], FR = ["#2B5FD9", "#FFF6E3", "#F0475A"];
  const baguette = (x, y, s, r) => at2(x, y, () => { rect(-110, -22, 220, 44, "#C98035", 24); rect(-106, -22, 212, 34, "#E9AE5E", 20); [-62, -20, 22, 64].forEach((d) => line([[d - 10, 8], [d + 14, -14]], "#FFE3B0", 9)); }, { s, r });
  const flag = (x, y, s, t) => at2(x, y, () => { rect(-5, -200, 10, 200, C.cream, 5); circ(0, -204, 9, C.yel); FR.forEach((c, i) => at2(5 + i * 40, 0, () => rect(0, -192 + Math.sin(t * 5 + i) * 4, 41, 78, c))); }, { s });
  const board = (x, y, w, h, s, { bg = "#1F7A5A", bs = "#155C43", c = C.cream, size = 90, r = 0, sx = 1, sy = 1 } = {}) => at2(x, y, () => { rect(-w / 2, -h / 2 + 10, w, h, bs, 22); rect(-w / 2, -h / 2, w, h, bg, 22); box(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24, 14); g.lineWidth = 5; g.strokeStyle = c; g.stroke(); text(s, 0, size * 0.35, size, c, { max: w - 96 }); }, { sx, sy, r });
  const hill = (x, G, w, h, { c = "#4FD39B", cs = "#2AA77A", t = 0, face: f = {}, mouth = "smile", trees = 1, top = null, lip = null } = {}) => at2(x, G, () => { const p = () => { g.beginPath(); g.moveTo(-w / 2, 4); g.bezierCurveTo(-w * 0.3, -h * 0.5, -w * 0.24, -h, 0, -h); g.bezierCurveTo(w * 0.24, -h, w * 0.3, -h * 0.5, w / 2, 4); g.closePath(); }; if (trees) [[-0.2, 0.8], [0.19, 0.82], [-0.29, 0.52], [0.3, 0.5]].forEach(([a, b], i) => tree(a * w, -h * b + 8, 0.62 + (i % 2) * 0.12, "#7BEFC0", "#2F9C7E", { sway: Math.sin(t * 2 + i) * 0.05 })); p(); fill(c); clip(p, () => { g.beginPath(); g.ellipse(w * 0.32, -h * 0.2, w * 0.3, h * 0.9, 0.2, 0, TAU); fill(cs); }); if (top) at2(-8, -h - 2, top, { s: w / 230 }); face(0, -h * 0.55, w / 420, c, { blink: t % 2.8 < 0.12 ? 1 : 0, ...f }, mouth); if (lip) at2(0, -h * 0.55 + (26 * w) / 420, lip, { s: w / 250 }); });
  const mount = (x, G, w, h, { t = 0, f = {}, hat = 0, k = 1 } = {}) => at2(x, G, () => { const p = () => { g.beginPath(); g.moveTo(-w / 2, 4); g.lineTo(-w * 0.2, -h * 0.62); g.lineTo(-w * 0.12, -h * 0.56); g.lineTo(0, -h); g.lineTo(w * 0.14, -h * 0.66); g.lineTo(w * 0.2, -h * 0.7); g.lineTo(w / 2, 4); g.closePath(); }; p(); fill("#8E86D9"); clip(p, () => { poly([[0, -h], [w / 2, 4], [w * 0.08, 4], [w * 0.05, -h * 0.4]], "#6F66BE"); poly([[-w * 0.3, -h * 0.66], [-w * 0.14, -h * 0.6], [-w * 0.08, -h * 0.7], [0, -h * 0.62], [w * 0.07, -h * 0.72], [w * 0.13, -h * 0.6], [w * 0.3, -h * 0.68], [w * 0.2, -h * 1.1], [-w * 0.2, -h * 1.1]], "#FFFDF6"); }); face(0, -h * 0.42, w / 420, "#8E86D9", { blink: (t + 1) % 2.8 < 0.12 ? 1 : 0, ...f }, "smile"); if (hat > 0) { at2(-6, -h + 10, beret(), { s: (w / 250) * hat }); at2(0, -h * 0.42 + (24 * w) / 420, tash(), { s: (w / 250) * hat }); } }, { sx: 1, sy: k });
  const cog = (x, y, r, n, a, c, cs) => at2(x, y, () => { for (let i = 0; i < n; i++) at2(0, 0, () => rect(-r * 0.16, -r * 1.2, r * 0.32, r * 0.5, cs, 5), { r: (i / n) * TAU }); circ(0, 0, r, cs); circ(0, 0, r * 0.82, c); circ(0, 0, r * 0.3, "#2B153B"); }, { r: a });
  const rubber = (x, G, s, t, { hat = 0, fall = 0, i = 0 } = {}) => at2(x, G, () => { poly([[-40, 0], [40, 0], [28, -430], [-28, -430]], "#A88C9E"); poly([[14, 0], [40, 0], [28, -430], [10, -430]], "#86697F"); [[-70, -440, 66], [70, -440, 66], [0, -470, 88], [-40, -500, 56], [46, -500, 56]].forEach(([a, b, q], j) => circ(a + Math.sin(t * 1.4 + i) * 4, b, q, j < 2 ? "#1F8F6B" : "#35C08F")); for (let j = 0; j < 4; j++) line([[-26, -232 + j * 17], [22, -206 + j * 17]], j < 3 ? "#D9C4D2" : "#FFFDF6", 7); line([[22, -156], [22, -122]], "#FFFDF6", 6); const q = (t * 0.8 + i * 0.37) % 1; circ(22, -122 + q * 26, 5, "#FFFDF6"); rect(-6, -98, 56, 34, "#B5533C", 8); ell(22, -98, 28, 8, "#FFFDF6"); line([[-34, -86], [-6, -86]], C.ink, 4); }, { s });

  const c0 = (v, d = 0.4) => at(v, 0) - d;

  function sign(t) {
    const G = 1060, f = at("vo01", 4), d = pr(t, 0.05, 0.4, E.in), hatY = lerp(-46, 0, d), sq = hit(t, 0.45, 0.4);
    sky(LILAC, 540, 1060, [1050, 800, 560, 340], t, 40); circ(540, 1050, 190, "#FFE0A8"); cloud(140 + t * 9, 620, 0.7, "#7340A8"); cloud(960 - t * 9, 780, 0.8, "#A95CBE");
    [[70, 130, 8], [205, 110, 10], [870, 120, 9], [1010, 130, 11]].forEach(([x, w, n], i) => { condo(x, G, w, n, { c: ["#5E3AA6", "#6B45B4"][i % 2], cs: "#43277E", on: "#FFD08A", off: "#43277E", seed: i, fh: 38 }); const k = pop(t, f - 0.05 + i * 0.07, 0.35); if (k > 0) at2(x, G - n * 38 - 8, beret([C.coral, "#2B5FD9"][i % 2], [C.coralS, "#1D47AE"][i % 2]), { s: 1.35 * k }); });
    [340, 740].forEach((x) => rect(x - 13, 700, 26, G - 690, "#CFC9F2", 4)); at2(540, 760 + sq * 9, () => { rect(-330, -122, 660, 256, "#155C43", 28); rect(-330, -134, 660, 256, "#1F7A5A", 28); clip(() => box(-330, -134, 660, 256, 28), () => { rect(-330, -134, 330, 256, "#2B5FD9"); rect(-26, -134, 26, 256, FR[1]); rect(0, -134, 26, 256, FR[2]); }); box(-314, -118, 628, 224, 18); g.lineWidth = 6; g.strokeStyle = C.cream; g.stroke(); text("MONT", -170, 14, 80, C.cream); text("KIARA", 170, 28, 80, C.cream); at2(-170, 56, tash(), { s: 1.9 }); at2(-196, -128 + hatY, beret(), { s: 2.5 }); }, { r: sq * 0.02 * Math.sin(t * 40) });
    ground(G, [C.mint, C.mintS, ...SOIL], t, { seed: 3 });
    const bk = pop(t, f, 0.35); bird("goose", 126, G + 6, { t, s: 1.05, look: [0.8, -0.4], top: bk > 0.05 ? () => at2(0, 0, beret(), { s: bk }) : null, lip: bk > 0.05 ? () => at2(0, 0, tash(), { s: 0.8 * bk }) : null }); if (bk > 0) baguette(214, G - 66, 0.75 * bk, -0.9); bird("hornbill", 955, G + 6, { t, s: 1, f: -1, look: [0.8, -0.3], shock: t < f + 0.3 ? 0.8 : 0, open: 0.5 * bk });
    big("MONT KIARA IS", 350, 92, C.cream, "#26104A"); big("HALF FRENCH", 480, 146, C.yel, "#26104A", { k: 1 + 0.1 * hit(t, f, 0.5) });
  }

  function hills(t) {
    const G = 1060, k0 = at("vo02", 5), m = pr(t, k0 - 0.1, 0.7, E.io), h = pop(t, at("vo02", 10) - 0.1, 0.5), nm = pop(t, at("vo02", 13), 0.4);
    sky(["#1F5FA8", "#2F7CC4", "#4B9DDC", "#7CC0EC", "#BFE4F5"], 540, 1060, [1050, 800, 560, 340], t, 0); cloud(180 + t * 8, 620, 0.8, "#D6EEFA"); cloud(900 - t * 7, 680, 0.9, "#D6EEFA");
    const X = lerp(540, 330, m); mount(X, G, lerp(720, 560, m), lerp(450, 420, m), { t, hat: pop(t, at("vo02", 2), 0.4), f: { look: [0.9 * m, 0] } }); if (m < 1) at2(X + 235, G - 110, () => flag(0, 110, 0.9, t), { a: 1 - m });
    if (h > 0) at2(790, G, () => hill(0, 0, 460, 290, { t, face: { look: [-0.8, -0.3] } }), { sx: 1, sy: h });
    ground(G, [C.mint, C.mintS, ...SOIL], t, { seed: 5, junk: 2 }); board(X, 1315, 330, 120, "MONT", { bg: "#2B5FD9", bs: "#1D47AE", size: 72, sx: pop(t, at("vo02", 0) - 0.05), sy: pop(t, at("vo02", 0) - 0.05) }); if (nm > 0) board(790, 1315, 440, 120, "BUKIT KIARA", { size: 52, sx: nm, sy: nm });
    bird("hornbill", lerp(120, 560, m), G + 6, { t, s: 0.8, f: m > 0.5 ? 1 : 1, look: [0.8, -0.6], w: 2.4 });
    if (t < k0 - 0.1) two(t, at("vo02", 0) - 0.1, "“MONT” IS FRENCH", at("vo02", 3), "FOR MOUNTAIN", C.yel, 136, "#123A70"); else two(t, k0 - 0.1, "“KIARA” IS", at("vo02", 9), "THE HILL NEXT DOOR", C.yel, 104, "#123A70");
  }

  function machine(t) {
    const B = 1000, inn = at("vo03", 6), out = at("vo03", 10), go2 = at("vo03", 4) + 0.1, run1 = 0.5 * pr(t, c0("vo03"), 1, E.out) + 0.5 * pr(t, go2, inn + 0.5 - go2, E.io), run2 = pr(t, out - 0.15, 0.95, E.out), work = t > inn + 0.2 && t < out + 0.1, sh = work ? Math.sin(t * 70) * 5 : 0;
    rect(-60, -60, W + 120, H + 120, "#3A1B66"); [[1000, "#43217A"], [760, "#522B90"], [540, "#6538A6"]].forEach(([r, c]) => circ(540, 800, r, c)); stars(20, 540, 980, t, 4);
    rect(-60, B + 40, W + 120, 1000, "#2B153B"); rect(-60, B + 40, W + 120, 14, "#4B2A5E"); rect(150, 1270, 780, 420, "#1D0E2B", 28); cog(360, 1480, 118, 10, t * 1.6, C.yel, C.yelS); cog(580, 1436, 92, 8, -t * 1.6 * (118 / 92) + 0.2, C.coral, C.coralS); cog(762, 1530, 104, 9, t * 1.6 * (118 / 104) + 0.1, "#7FA8FF", "#4F74D6"); [[230, 1340], [860, 1330], [880, 1640], [220, 1640]].forEach(([x, y]) => circ(x, y, 13, "#4B2A5E"));
    rect(-60, B, W + 120, 46, "#8E86C9", 8); for (let i = 0; i < 13; i++) { const x = (((i * 96 + t * 150) % 1248) + 1248) % 1248 - 90; circ(x, B + 23, 17, "#4B3F8C"); circ(x, B + 23, 7, "#CFC9F2"); }
    const X1 = lerp(-190, 540, run1), X2 = lerp(540, 896, run2); if (run1 < 1) { hill(X1, B, 300, 190, { t, face: { look: [0.9, 0], shock: run1 > 0.6 ? 0.8 : 0 }, mouth: run1 > 0.6 ? "o" : "smile", trees: 1 }); board(X1, B - 262, 290, 82, "BUKIT KIARA", { size: 36 }); }
    if (run2 > 0) { hill(X2, B, 300, 190, { t, trees: 0, top: beret(), lip: tash(), face: { look: [-0.6, -0.2], lid: 0.3 } }); }
    at2(540 + sh, B, () => { rect(-120, -470, 70, 110, "#CFC9F2", 10); rect(60, -440, 54, 90, "#CFC9F2", 10); rect(-185, -372, 370, 384, "#CFC9F2", 34); rect(-185, -384, 370, 384, "#F3EEFF", 34); FR.forEach((c, i) => rect(-150 + i * 100, -352, 100, 60, c)); rect(-150, -352, 300, 60, "rgba(0,0,0,0)"); circ(-86, -210, 50, C.ink); circ(-86, -210, 40, C.cream); at2(-86, -210, () => line([[0, 0], [0, -30]], C.coral, 9), { r: work ? Math.sin(t * 20) * 1.1 : -0.9 }); face(58, -222, 1.15, "#F3EEFF", { look: [work ? Math.sin(t * 14) : t > out ? 0.9 : -0.9, 0], shock: work ? 0.6 : 0 }, "smile"); at2(58, -172, tash(), { s: 1.7 }); rect(-185, -124, 60, 124, "#5B4BB8", 10); rect(125, -124, 60, 124, "#5B4BB8", 10); text("FRANÇAIS", 0, -62, 42, "#5B4BB8"); at2(185, -260, () => { line([[0, 0], [56, -52]], "#8E86C9", 14); circ(60, -56, 22, C.coral); }, { r: work ? 0.7 : 0 }); });
    if (run2 > 0.25) board(X2, B - 268, 290, 82, "MONT KIARA", { bg: "#2B5FD9", bs: "#1D47AE", size: 36, sx: pop(t, out + 0.15), sy: pop(t, out + 0.15) });
    if (work || (t > out && t < out + 0.5)) for (let i = 0; i < 9; i++) { const u = (t * 1.5 + i / 9) % 1; circ(455 + Math.sin(i * 3) * 20 + u * 24, B - 470 - u * 60, 12 + 24 * u, `rgba(255,246,227,${0.6 * (1 - u)})`); }
    if (t < out - 0.15) two(t, at("vo03", 1) - 0.1, "PUT IN", at("vo03", 2), "BUKIT KIARA", C.yel, 140, "#1D0E2B"); else two(t, out - 0.1, "OUT COMES", at("vo03", 11) - 0.05, "MONT KIARA", C.yel, 146, "#1D0E2B");
  }

  function estate(t) {
    const G = 1060, n = at("vo04", 3), r = at("vo04", 9), fall = pr(t, n, 0.7, E.in); sky(["#0F5548", "#17705B", "#24906F", "#4CB588", "#A6DDA6"], 540, 1060, [1050, 800, 560, 340], t, 0);
    [[60, 0.6], [200, 0.62], [340, 0.6], [470, 0.62], [610, 0.6], [750, 0.62], [880, 0.6], [1010, 0.62]].forEach(([x, s], i) => at2(x, G - 60, () => { rect(-13, -270, 26, 270, "#5C8472"); circ(0, -290, 58, "#2C9C78"); circ(-38, -262, 40, "#278B6B"); circ(38, -262, 40, "#278B6B"); }, { s: s * 1.5 })); rect(-60, G - 64, W + 120, 70, "#37B386");
    [[110, 1], [390, 1], [690, 1], [980, 1]].forEach(([x, s], i) => rubber(x, G, 0.93, t, { i })); ground(G, [C.mint, C.mintS, ...SOIL], t, { seed: 1 });
    at2(690 - fall * 130, lerp(584, G - 6, fall), beret(), { s: 1.5, r: fall * 2.8 + (fall < 1 ? 0 : 0) });
    bird("hornbill", 250, G + 6, { t, s: 1.05, look: [0.9, 0], w: 2.2, top: () => { rect(-46, -12, 92, 14, C.ink, 7); circ(16, -6, 13, C.yelL); } }); at2(332, G, () => { poly([[-36, -58], [36, -58], [28, 0], [-28, 0]], "#CFC9F2"); ell(0, -58, 36, 10, "#FFFDF6"); }); g.save(); g.globalAlpha = 0.2; poly([[276, 900], [560, 820], [560, 1000]], C.yelL); g.restore(); bird("goose", 850, G + 6, { t, s: 1, f: -1, look: [0.8, 0.3], shock: t > n && t < n + 1 ? 1 : 0, open: 0.4 });
    two(t, at("vo04", 1) - 0.1, "NOTHING FRENCH HERE", r - 0.05, "JUST RUBBER TREES", C.yel, 112, "#0A3A31");
  }

  function rename(t) {
    const G = 1060, b = at("vo05", 6), a = at("vo05", 8), c = at("vo05", 12), k = pr(t, b, 1.3, E.io), fl = pr(t, c - 0.05, 0.5, E.io), neu = fl > 0.5;
    sky(["#2A1E66", "#43308F", "#6547B4", "#9A66C9", "#F0A6B4"], 540, 1060, [1050, 800, 560, 340], t, 40); circ(540, 1040, 170, "#FFD9A0"); for (let i = 0; i < 9; i++) at2(20 + i * 132, G - 50, () => { rect(-11, -210, 22, 210, "#4B3580"); circ(0, -224, 50, "#3C5FA0"); circ(-34, -200, 34, "#35548F"); circ(34, -200, 34, "#35548F"); }); rect(-60, G - 54, W + 120, 60, "#35548F");
    // 100 acres, seen from above in the soil below
    ground(G, [C.mint, C.mintS, ...SOIL], t, { seed: 8, junk: 0 }); at2(540, 1530, () => { rect(-370, -210, 740, 430, "#155C43", 26); rect(-370, -220, 740, 430, "#1F7A5A", 26); for (let r = 0; r < 6; r++) for (let q = 0; q < 12; q++) { circ(-325 + q * 59, -178 + r * 70, 20, "#2AA77A"); circ(-328 + q * 59, -183 + r * 70, 14, "#4FD39B"); } const P = 2 * (740 + 430); g.setLineDash([P * k, P]); box(-370, -220, 740, 430, 26); g.lineWidth = 14; g.strokeStyle = C.yel; g.stroke(); g.setLineDash([]); tag("100 acres", 0, 0, 78, C.ink, C.yel, { s: pop(t, a - 0.15), r: -0.04 }); });
    [320, 760].forEach((x) => rect(x - 13, 760, 26, G - 750, "#CFC9F2", 4)); board(540, 740, 620, 210, neu ? "MONT KIARA" : "RUBBER ESTATE", { size: neu ? 92 : 74, bg: neu ? "#2B5FD9" : "#8A4B2D", bs: neu ? "#1D47AE" : "#6E3920", sy: Math.max(0.02, Math.abs(Math.cos(fl * Math.PI))) }); if (neu) at2(350, 634, beret(), { s: 2 * pop(t, c + 0.45, 0.35) });
    bird("goose", 150, G + 6, { t, s: 1.15, look: [0.8, -0.4], open: talk(t, at("vo05", 4), at("vo05", 8)) }); at2(236, G, () => { g.beginPath(); g.arc(0, -66, 16, Math.PI, 0); g.lineWidth = 8; g.strokeStyle = "#5A2A1A"; g.stroke(); rect(-46, -66, 92, 64, "#A8582A", 10); rect(-46, -42, 92, 9, "#5A2A1A"); circ(0, -38, 8, C.yel); }); bird("owl", 930, G + 6, { t, s: 1.08, f: -1, look: [0.8, -0.5], top: helmet(), w: t > c - 0.4 && t < c + 0.6 ? 4 : 1.9 }); if (t > c - 0.5) at2(842, G - 90 - fl * 120, () => { line([[40, 60], [0, 0]], "#A8582A", 12); rect(-34, -26, 60, 34, "#2B5FD9", 8); }, { r: -0.3 });
    if (t < c - 0.25) two(t, at("vo05", 0) - 0.1, "A DEVELOPER BUYS", a - 0.05, "100 ACRES", C.yel, 150, "#1A1246"); else two(t, c - 0.2, "AND CHANGES", at("vo05", 14) - 0.05, "THE NAME", C.yel, 150, "#1A1246");
  }

  function first(t) {
    const G = 1060, a = at("vo06", 2), y = at("vo06", 6), o = at("vo06", 7); sky(LILAC, 540, 1060, [1050, 800, 560, 340], t, 40); circ(540, 1050, 190, "#FFE0A8");
    const B = [[60, 130, 8], [190, 120, 11], [320, 116, 7], [435, 112, 9], [668, 116, 10], [790, 118, 8], [905, 116, 12], [1026, 120, 9]], ord = [4, 1, 6, 3, 0, 7, 2, 5]; B.forEach(([x, w, n], i) => { const q = o + 0.05 + ord[i] * 0.19, k = pr(t, q, 0.45, E.back); if (k < 0.9) { tree(x - 24, G, 1.25 * (1 - pr(t, q - 0.05, 0.15)) + 0.001, "#35C08F", "#1F8F6B"); tree(x + 30, G, 0.95 * (1 - pr(t, q - 0.05, 0.15)) + 0.001, "#35C08F", "#1F8F6B"); } if (k > 0) { condo(x, G, w, n, { k, fh: 38, c: ["#5E4BC0", "#4F74D6", "#C9718F", "#3FA7A0"][i % 4], cs: ["#4636A0", "#3657BA", "#A34F78", "#2B827F"][i % 4], on: C.yelL, off: "#2B1D6B", seed: i }); at2(x - 6, G - n * 38 * k - 10, beret([C.coral, "#2B5FD9", C.yel][i % 3], [C.coralS, "#1D47AE", C.yelS][i % 3]), { s: 1.25 * pop(t, q + 0.25, 0.3) }); } });
    const k = pr(t, a - 0.2, 0.6, E.back); if (k > 0) at2(551, G, () => guy(0, 0, 150, 420, { t, c: "#FF8A7D", cs: C.coralS, hat: beret("#2B5FD9", "#1D47AE"), face: { look: [t > o + 0.5 ? Math.sin(t * 5) : 0, 0], shock: t > o + 0.6 ? 0.7 : 0 }, mouth: t > o + 0.6 ? "o" : "smile" }), { sx: 1, sy: k });
    ground(G, [C.mint, C.mintS, ...SOIL], t, { seed: 6, junk: t < y ? 2 : 2 }); at2(551, 1320, () => { rect(-140, -56, 280, 124, C.coralS, 28); rect(-140, -66, 280, 124, C.coral, 28); text("1993", 0, 22, 84, "#FFF"); }, { s: pop(t, y - 0.05), r: -0.04 });
    if (t < o - 0.1) two(t, a - 0.2, "THE FIRST CONDO", y - 0.05, "1993", C.yel, 170, "#26104A"); else two(t, o - 0.1, "THEN CAME", at("vo06", 9), "ALL THE OTHERS", C.yel, 124, "#26104A");
  }

  function behind(t) {
    const G = 1060, l = at("vo07", 7), c = at("vo07", 10), f = at("vo07", 15), h = at("vo07", 16), op = pr(t, l, 0.8, E.io), rowF = pop(t, f - 0.05, 0.35), rowL = pop(t, h + 0.1, 0.35);
    sky(["#1F5FA8", "#2F7CC4", "#4B9DDC", "#7CC0EC", "#BFE4F5"], 540, 1060, [1050, 800, 560, 340], t, 0); cloud(150 + t * 4, 600, 0.7, "#D6EEFA"); [[50, 110, 6], [1030, 110, 7]].forEach(([x, w, n], i) => condo(x, G, w, n, { c: "#5E4BC0", cs: "#4636A0", seed: i }));
    ground(G, [C.mint, C.mintS, ...SOIL], t, { seed: 4 });
    // the title deed behind the sign
    if (op > 0.2) at2(610, 790, () => { rect(-330, -236, 660, 490, "rgba(18,58,112,.4)", 22); rect(-330, -250, 660, 490, C.cream, 22); rect(-330, -250, 660, 92, "#1F7A5A", 22); rect(-330, -190, 660, 32, "#1F7A5A"); text("LAND TITLE", 0, -186, 58, C.cream); [["FREEHOLD", "no end date", rowF, C.mint, -58], ["LEASEHOLD", "the years run out", rowL, C.yel, 104]].forEach(([s, q, k, col, y], i) => { rect(-300, y - 68, 600, 142, k > 0 ? col : "#EADFC6", 20); circ(-226, y + 2, 48, "#FFFDF6"); if (i) at2(-226, y + 2, () => { poly([[-22, -30], [22, -30], [0, 0]], C.yelS); poly([[-22, 30], [22, 30], [0, 0]], "#E9AE5E"); line([[-26, -32], [26, -32]], C.ink, 7); line([[-26, 32], [26, 32]], C.ink, 7); }, { r: k > 0 ? Math.floor(t / 1.2) * Math.PI + pr(t % 1.2, 0.8, 0.4) * Math.PI : 0 }); else { g.beginPath(); for (let a = 0; a <= TAU + 0.1; a += 0.1) { const d = 1 + Math.sin(a) ** 2, x = -226 + (34 * Math.cos(a)) / d, yy = y + 2 + (34 * Math.sin(a) * Math.cos(a)) / d; a ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.lineWidth = 9; g.strokeStyle = C.mintS; g.stroke(); } text(s, -160, y + 4, 60, C.ink, { al: "left" }); text(q, -160, y + 48, 34, "#5A4B7A", { al: "left" }); }); }, { s: 0.9 + 0.1 * op });
    // the famous name swings open like a door
    const sx = Math.cos(op * 1.46); [130, 950].forEach((x) => rect(x - 16, 540, 32, G - 530, "#8A4B2D", 6)); at2(146, 760, () => { rect(0, -170, 788, 340, "#8F1E4D", 18); rect(0, -182, 788, 340, "#E8447A", 18); text("FAMOUS", 394, -34, 118, C.cream); text("NAME", 394, 96, 118, C.yel); for (let i = 0; i < 15; i++) [[28 + i * 52, -160], [28 + i * 52, 136]].forEach(([x, y], j) => circ(x, y, 10, Math.floor(t * 5 + i + j) % 2 ? C.yel : "#FFF6E3")); }, { sx, sy: 1 });
    bird("hornbill", lerp(300, 120, op), G + 6, { t, s: 1.1, look: [0.8, -0.6], w: op > 0 && op < 1 ? 4 : 2.2, open: talk(t, at("vo07", 0), fin("vo07")) }); bird("owl", lerp(880, 1010, op), G + 6, { t, s: 1, f: -1, look: [0.6, -0.7], shock: op > 0.4 && t < c ? 1 : 0 });
    if (t < l - 0.1) two(t, at("vo07", 2) - 0.1, "BUYING A", at("vo07", 5), "FAMOUS NAME?", C.yel, 136, "#123A70"); else if (t < c - 0.1) big("LOOK BEHIND IT", 430, 124, C.yel, "#123A70", { k: pop(t, l - 0.05) }); else two(t, c - 0.1, "CHECK THE TITLE", 99, ""); if (t > f - 0.1) big("FREEHOLD, OR LEASEHOLD?", 452, 80, C.yel, "#123A70", { k: pop(t, f - 0.05) });
  }

  function list(t) {
    const G = 1060, e = fin("vo08"), n = at("vo08", 2); sky(LILAC, 540, 1060, [1050, 800, 560, 340], t, 46); circ(540, 1050, 190, "#FFE0A8"); cloud(130 + (t - 33) * 10, 600, 0.6, "#7340A8");
    [[300, "AOSIS", "MONT’ KIARA", "Due Q3 2029", 9, "#4F74D6", "#3657BA", beret()], [780, "THE MINH", "MONT KIARA", "Due Q4 2027", 9, "#C9718F", "#A34F78", beret("#2B5FD9", "#1D47AE")]].forEach(([x, a, b, d, m, c, cs, hat], i) => { const k = pop(t, n + i * 0.3, 0.45); condo(x, G, 250, m, { k, fh: 32, c, cs, on: C.yelL, off: "#2B1D6B", lit: 0.7, cols: 5 }); card(x, 690, 430, 236, () => { text(a, 0, -40, 70, C.ink); text(b, 0, 12, 40, "#5A4B7A"); rect(-150, 36, 300, 62, pop(t, at("vo08", 7) + i * 0.12) > 0 ? C.mint : "#EADFC6", 18); if (t > at("vo08", 7) + i * 0.12 - 0.02) text("Freehold", 0, 81, 44, C.ink); }, { s: pop(t, n + 0.25 + i * 0.3, 0.4) }); if (k > 0) at2(x - 150, 572, hat, { s: 1.3 * pop(t, n + 0.6 + i * 0.3, 0.35), r: -0.15 }); tag(d, x, G - 90, 36, C.ink, C.cream, { s: pop(t, n + 0.5 + i * 0.3, 0.35) }); });
    ground(G, [C.mint, C.mintS, ...SOIL], t, { seed: 4, junk: 2 }); bird("hornbill", 540, G + 6, { t, s: 0.95, look: [0.4, -0.9], open: talk(t, at("vo08", 0), e), top: beret(), lip: tash(), w: 3.1 + Math.sin(t * 7) * 0.2 });
    if (t > at("vo09", 0) - 0.1) follow(t, "vo09", "#26104A", 1498); else two(t, at("vo08", 0) - 0.1, "2 NEW CONDOS IN", at("vo08", 5) - 0.1, "MONT KIARA", C.yel, 146, "#26104A"); cta("Comment “KIARA”", t, e + 0.3, 1310);
  }

  run([[sign, 0], [hills, c0("vo02"), "in", small(360, 770, 60)], [machine, c0("vo03"), "in", small(790, 900, 60)], [estate, c0("vo04"), "in", small(896, 890, 60)], [rename, c0("vo05"), "out", small(540, 740, 60)], [first, c0("vo06"), "in", small(540, 1500, 90)], [behind, c0("vo07"), "out", small(540, 830, 60)], [list, c0("vo08"), "in", small(540, 760, 60)]]);
})();
