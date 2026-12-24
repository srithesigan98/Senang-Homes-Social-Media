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

  // ===================== PLANES USED TO LAND HERE =====================
  // landing -> planet (Sungai Besi to Subang) -> air force years -> 486 acres in football pitches -> 50 years in 4 seconds -> today vs the drawing -> three condos
  const G = 1060, PITCH = { cols: 25, rows: 11 }, ACRES = 486;
  console.assert(Math.round((ACRES * 4046.86) / (105 * 68)) === PITCH.cols * PITCH.rows, "pitches do not add up"); // a full-size pitch is 105 x 68 m
  const DUSK = ["#2B1D6B", "#5B2F9A", "#A8449A", "#EE7570", "#FFB36B"], SOIL = ["#5B2145", "#48173D", "#371033"];
  const runway = () => { rect(-60, G - 14, W + 120, 60, "#3A3560"); rect(-60, G - 14, W + 120, 8, "#544D85"); for (let i = -1; i < 9; i++) rect(-30 + i * 140, G + 14, 80, 9, "#FFF6E3", 4); };
  const suitcase = (x, y, c, cs, s = 1) => at2(x, y, () => { g.beginPath(); g.arc(0, -52, 14, Math.PI, 0); g.lineWidth = 7; g.strokeStyle = cs; g.stroke(); rect(-30, -52, 60, 48, c, 9); rect(-30, -34, 60, 9, cs); }, { s });

  function landing(t) {
    const td = 1.02, x = lerp(330, 640, E.out(clamp(t / 1.6))) + Math.max(0, t - 1.3) * 420, y = lerp(792, G - 10, E.io(clamp((t + 0.25) / (td + 0.25)))), shake = hit(t, td, 0.7) * Math.sin(t * 70) * 7;
    at2(0, shake, () => {
      sky(DUSK, 540, 1060, [1050, 800, 560, 340], t, 46); circ(540, 1040, 210, "#FFD98A");
      cloud(150 + t * 12, 640, 0.9, "#8E3F9C"); cloud(980 - t * 10, 800, 1, "#C95A93");
      [[60, 190, 9, 0], [900, 170, 11, 1], [1030, 150, 8, 2], [205, 130, 6, 3]].forEach(([a, w, n, i]) => condo(a, G, w, n, { c: ["#4A2C96", "#53329F"][i % 2], cs: "#33207A", on: "#FFC97F", off: "#33207A", fh: 42 }));
      ground(G, ["#544D85", "#3A3560", ...SOIL], t); runway();
      const s = 1.12, gear = 1; if (t > td) for (let i = 0; i < 12; i++) { const u = (t - td) * 1.3 - i * 0.05; if (u > 0 && u < 1) circ(560 - i * 22 - u * 60, G - 12 - u * 60 - rnd(i) * 20, 12 + 38 * u, `rgba(255,246,227,${0.6 * (1 - u)})`); }
      plane(x, y, { t, s, r: lerp(-0.13, 0, pr(t, td - 0.1, 0.5)), gear });
      const duck = 1 - pr(t, 1.3, 0.5); bird("hornbill", 150, G + 6, { t, s: 1.05, look: [0.9, -0.9], shock: duck, sq: 0.28 * duck, w: 3.4, open: 0.8 * duck }); bird("owl", 905, G + 6, { t, s: 0.95, f: -1, look: [0.9, -0.7], shock: duck, sq: 0.22 * duck });
    });
    big("PLANES USED TO", 350, 92, C.cream, "#2A1150"); big("LAND HERE", 478, 158, C.yel, "#7A1F4E", { k: 1 + 0.1 * hit(t, td, 0.5) });
  }

  // two airports on one small planet (the distance is not to scale)
  const PL = { x: 540, y: 1560, r: 660 }, on = (a, fn, up = 0, o = {}) => at2(PL.x, PL.y, () => at2(0, -PL.r - up, fn, o), { r: a });
  const terminal = (lit, name) => { rect(60, -190, 34, 190, "#CFC9F2"); poly([[42, -190], [112, -190], [122, -246], [32, -246]], "#8FE0FF"); rect(30, -262, 94, 18, C.coral, 6); rect(-150, -92, 220, 92, C.cream, 6); rect(-162, -108, 244, 22, C.coral, 8); for (let i = 0; i < 5; i++) rect(-138 + i * 41, -70, 29, 46, lit ? C.yel : "#8E86C9", 5); };
  function planet(t) {
    const go = at("vo02", 9) - 0.15, arr = fin("vo02") - 0.1, k = pr(t, go, arr - go, E.io), y65 = at("vo02", 5);
    rect(-60, -60, W + 120, H + 120, "#101B52"); [[900, "#15246A"], [660, "#1B2F83"], [470, "#223B9C"]].forEach(([r, c]) => circ(540, 860, r, c)); stars(90, 20, 1900, t, 5); saturn(960, 640, 46, "#FF8A7D", "#E4576B", "#FFD9A8"); circ(104, 590, 38, "#FFE9B8"); circ(94, 580, 9, "#F6D08E");
    circ(PL.x, PL.y, PL.r + 46, "rgba(143,224,255,.16)"); circ(PL.x, PL.y, PL.r, C.mintS); circ(PL.x, PL.y + 12, PL.r, C.mint); circ(PL.x, PL.y + 40, PL.r, "#7A2E5B"); circ(PL.x, PL.y + 190, PL.r, "#5B2145"); circ(PL.x, PL.y + 400, PL.r, "#48173D"); [[300, 1330], [780, 1300], [560, 1450], [200, 1620], [900, 1580], [520, 1700]].forEach(([x, y], i) => ell(x, y, 26 + (i % 3) * 10, 14, "rgba(255,220,210,.13)", 0.3)); bone(720, 1500, 0.9, -0.4, "rgba(255,236,214,.7)"); snail(330, 1540, 0.8, "rgba(255,214,190,.5)");
    [-0.62, -0.1, 0.02, 0.12, 0.64].forEach((a, i) => on(a, () => tree(0, 4, 0.9 + (i % 3) * 0.2, C.mint, C.mintS, { sway: Math.sin(t * 2.2 + i) * 0.06 })));
    on(-0.38, () => { terminal(k < 0.6); }); on(0.4, () => at2(0, 0, () => terminal(true), { s: 0.4 + 0.6 * pop(t, arr - 0.5, 0.4), a: pr(t, arr - 0.6, 0.2) }));
    const a = lerp(-0.24, 0.27, k), up = Math.sin(k * Math.PI) * 190; if (k > 0 && k < 1) for (let i = 1; i < 14; i++) { const q = k - i * 0.035; if (q > 0) on(lerp(-0.24, 0.27, q), () => circ(0, 0, 6, "rgba(255,246,227,.7)"), Math.sin(q * Math.PI) * 190 + 44); }
    on(a, () => plane(0, 0, { t, s: 0.5, prop: 1, r: -Math.cos(k * Math.PI) * 0.4 * Math.sin(clamp(k * 6, 0, 1) * Math.PI / 2) * (k < 1 ? 1 : 0), gear: k > 0.05 && k < 0.95 ? 0 : 1 }), up + (t > y65 - 0.2 && k <= 0 ? Math.sin(t * 60) * 1.6 : 0));
    // two passengers hurry from the terminal to the plane
    [["goose", 0.5, C.mint, C.mintS], ["owl", 1.45, C.yel, C.yelS]].forEach(([n, d, c, cs], i) => { const s0 = at("vo02", 3) + d, w = pr(t, s0, 1.5, E.lin); on(lerp(-0.46, -0.27, w), () => { bird(n, 0, 2, { t: t + i, s: 0.62, look: [0.8, 0], w: 3 + Math.sin(t * 16 + i) * 0.4, rot: Math.sin(t * 16 + i) * 0.05 }); suitcase(-44, 2, c, cs, 0.6); }, w > 0 && w < 1 ? Math.abs(Math.sin(t * 9 + i)) * 12 : 0, { a: pr(t, s0, 0.15) * (1 - pr(t, s0 + 1.35, 0.15)) }); });
    tag("SUNGAI BESI", 285, 632 + 52, 38, C.ink, C.cream, { s: pop(t, at("vo02", 1)) }); tag("SUBANG", 805, 684, 38, C.coral, "#FFF", { s: pop(t, arr - 0.35) });
    if (t < y65) two(t, at("vo02", 0) - 0.1, "THIS WAS KL’S", at("vo02", 3), "MAIN AIRPORT", C.yel, 132, "#0A1238"); else two(t, y65, "1965: FLIGHTS", at("vo02", 10), "MOVE TO SUBANG", C.yel, 124, "#0A1238");
  }

  function force(t) {
    const y18 = at("vo03", 5), quiet = at("vo03", 6), yr = Math.round(lerp(1965, 2018, pr(t, at("vo03", 0) - 0.2, y18 - at("vo03", 0) + 0.2, E.lin))), q = pr(t, quiet - 0.1, 1.6, E.out), fly = pr(t, y18 - 0.25, 1.2, E.in);
    sky(["#0F4C5E", "#14606F", "#1B7681", "#279093", "#45AFA0"], 540, 1060, [1050, 800, 560, 340], t, 0); circ(830, lerp(720, 860, q), 74, "#FFE9AE");
    cloud(200 + t * 9, 640, 1, "#3AA39C"); cloud(620 + t * 6, 760, 0.8, "#33958F");
    g.beginPath(); g.moveTo(-60, G); g.quadraticCurveTo(240, 830, 560, G - 40); g.quadraticCurveTo(860, 880, 1140, G); g.closePath(); fill("#17686E");
    at2(210, G, () => { g.beginPath(); g.moveTo(-190, 0); g.lineTo(-190, -120); g.quadraticCurveTo(0, -300, 190, -120); g.lineTo(190, 0); g.closePath(); fill("#5E8F74"); g.beginPath(); g.moveTo(-150, 0); g.lineTo(-150, -110); g.quadraticCurveTo(0, -240, 150, -110); g.lineTo(150, 0); g.closePath(); fill("#12353F"); rect(-150, -118, 300 * q, 118, "#4C7A5E"); for (let i = 1; i < 7; i++) if (i * 44 < 300 * q) rect(-150 + i * 44, -118, 5, 118, "#3B624A"); });
    ground(G, ["#4E8F80", "#35706A", "#1C4A4F", "#153B42", "#0F2D35"], t, { seed: 5 }); runway();
    if (q > 0) for (let i = 0; i < 16; i++) { const k = pr(t, quiet + rnd(i) * 1.2, 0.6, E.back), x = 40 + i * 68 + rnd(i * 3) * 30; [-1, 0, 1].forEach((d) => line([[x, G + 4], [x + d * 12, G + 4 - (34 + rnd(i * 5) * 30) * k]], d ? C.mintS : C.mint, 7)); if (i % 4 === 1) circ(x, G + 4 - 52 * k, 8 * k, C.yel); }
    at2(960, G, () => { rect(-5, -220, 10, 220, C.cream, 4); at2(0, -212, () => [0, 1, 2, 3].forEach((i) => rect(-i * 34 - 36, -14 + i * 2.5, 35, 34 - i * 5, i % 2 ? C.cream : C.coral)), { r: lerp(0.04 + Math.sin(t * 7) * 0.05, -1.35, q) }); });
    if (fly < 1) plane(560 + fly * 900, G - 6 - 420 * fly ** 1.4, { t, s: 0.92, c: "#8DB79A", cs: "#6E9C80", a: "#4C7A5E", as: "#3B624A", prop: 1, win: 3, r: -0.28 * clamp(fly * 4), gear: 1 - clamp(fly * 5), pilot: "owl" });
    const cap = () => { poly([[-34, -2], [40, -2], [46, -26], [-30, -30]], "#3B624A"); rect(-30, -8, 74, 11, C.yel, 4); poly([[30, 0], [62, 6], [44, -8]], C.ink); };
    bird("goose", 330, G + 8, { t, s: 1.08, top: cap, look: [0.9, t < y18 ? 0 : -0.5], w: t < quiet ? 4.4 : 1.9, lid: 0.9 * pr(t, quiet + 0.5, 0.8) }); if (q > 0.6) zzz(420, 800, t);
    at2(540, 620, () => { rect(-120, -46, 240, 92, C.ink, 22); text(String(yr), 0, 26, 74, C.yel); }, { s: 1 + 0.18 * hit(t, y18, 0.6), a: 1 - pr(t, quiet - 0.15, 0.2) });
    if (t < quiet - 0.1) two(t, at("vo03", 0) - 0.1, "THE AIR FORCE", at("vo03", 3), "STAYED ON", C.yel, 146, "#0B2F38"); else two(t, quiet - 0.1, "THEN THE RUNWAY", at("vo03", 9), "WENT QUIET", C.yel, 146, "#0B2F38");
  }

  // the site from above: 25 x 11 = 275 pitches, each 105 x 68 m at the scale of the site
  const LA = { x: 142, y: 566, cw: 31.8, ch: 49.1 }, LW = LA.cw * PITCH.cols, LH = LA.ch * PITCH.rows;
  function acres(t) {
    const a = at("vo04", 2), b = at("vo04", 7), c = at("vo04", 8);
    rect(-60, -60, W + 120, H + 120, "#23306F"); for (let r = 0; r < 17; r++) for (let q = 0; q < 10; q++) { const x = -30 + q * 118 + (r % 2) * 30, y = -20 + r * 118; rect(x, y, 98, 98, (r + q) % 3 ? "#2F3F8C" : "#2A387E", 12); const n = Math.floor(rnd(r * 11 + q) * 3) + 1; for (let i = 0; i < n; i++) rect(x + 12 + i * 28, y + 14 + rnd(i + q + r * 3) * 20, 22, 30 + rnd(q + i * 7) * 26, ["#5A6CC4", "#7C60C9", "#C9718F", "#4A5AB0"][Math.floor(rnd(r * 5 + q * 3 + i) * 4)], 4); if (rnd(r * 7 + q * 13) > 0.72) { circ(x + 74, y + 74, 15, C.mintS); circ(x + 71, y + 70, 11, C.mint); } }
    g.beginPath(); g.moveTo(-60, 1500); g.bezierCurveTo(300, 1400, 640, 1700, 1140, 1480); g.lineWidth = 62; g.strokeStyle = "#3D8FD6"; g.stroke(); g.lineWidth = 12; g.strokeStyle = "#7CC4F5"; g.setLineDash([60, 80]); g.lineDashOffset = -t * 60; g.stroke(); g.setLineDash([]); g.lineDashOffset = 0;
    [[1282, 1], [1812, -1]].forEach(([y, f], j) => { rect(-60, y - 30, W + 120, 60, "#1B2458"); for (let i = 0; i < 10; i++) rect(i * 130 - 30, y - 3, 70, 6, "#FFE9AE", 3); for (let i = 0; i < 5; i++) { const x = (((i * 270 + t * 130 * f) % 1300) + 1300) % 1300 - 100; rect(x, y + (f > 0 ? 8 : -24), 40, 17, [C.coral, C.yel, C.mint, C.cream][(i + j) % 4], 6); } });
    rect(LA.x - 26, LA.y - 16, LW + 52, LH + 50, "rgba(10,14,50,.5)", 26); rect(LA.x - 26, LA.y - 26, LW + 52, LH + 52, "#3FBF8E", 26); if (t < c + 1.6) { clip(() => box(LA.x - 26, LA.y - 26, LW + 52, LH + 52, 26), () => { for (let i = 0; i < 60; i++) ell(LA.x + rnd(i) * LW, LA.y + rnd(i * 3) * LH, 16, 8, "#35A97C"); at2(540, LA.y + LH / 2, () => { rect(-520, -44, 1040, 88, "#544D85"); for (let i = -6; i < 7; i++) rect(i * 80 - 24, -4, 48, 8, C.cream); text("04", -330, 24, 60, C.cream); }, { r: -0.42 }); }); }
    const o = pr(t, a - 0.1, 0.9, E.io); if (o > 0) { const P = 2 * (LW + LH + 104); g.setLineDash([P * o, P]); box(LA.x - 26, LA.y - 26, LW + 52, LH + 52, 26); g.lineWidth = 12; g.strokeStyle = C.yel; g.stroke(); g.setLineDash([]); }
    if (t < b) at2(540, LA.y + LH / 2, () => { rect(-232, -70, 464, 146, C.ink, 34); text("486 acres", 0, 30, 88, C.yel); }, { s: pop(t, a), r: -0.04 });
    for (let i = 0; i < 275; i++) { const q = i % PITCH.cols, r = Math.floor(i / PITCH.cols), k = pop(t, c - 0.1 + (q + r * 0.8) * 0.045, 0.3); if (k <= 0) continue; at2(LA.x + (q + 0.5) * LA.cw, LA.y + (r + 0.5) * LA.ch, () => { rect(-14.6, -23, 29.2, 46, (q + r) % 2 ? "#22A06F" : "#2BB57F", 2); g.lineWidth = 1.8; g.strokeStyle = "rgba(255,255,255,.85)"; g.strokeRect(-12, -20.5, 24, 41); line([[-12, 0], [12, 0]], "rgba(255,255,255,.85)", 1.8); g.beginPath(); g.arc(0, 0, 4.6, 0, TAU); g.stroke(); }, { s: k }); }
    if (t > c + 1.2) [[3, 2, "goose"], [20, 7, "hornbill"], [12, 9, "owl"], [8, 5, "hornbill"], [17, 1, "goose"]].forEach(([q, r, n], i) => { const X = LA.x + q * LA.cw + Math.sin(t * 2 + i) * 16, Y = LA.y + r * LA.ch + 40; bird(n, X, Y - Math.abs(Math.sin(t * 6 + i)) * 16, { t: t + i, s: 0.5 * pop(t, c + 1.2 + i * 0.12, 0.3), look: [0.9, 0.3] }); circ(X + 44 + Math.sin(t * 5 + i) * 14, Y - 8 - Math.abs(Math.sin(t * 5 + i)) * 40, 9, "#FFF"); });
    if (t < b) two(t, at("vo04", 0) - 0.1, "THAT LEFT", at("vo04", 4), "A HUGE GAP", C.yel, 146, "#10184A"); else two(t, b, "THAT’S ABOUT", c, "275 PITCHES", C.yel, 146, "#10184A");
    note("1 rectangle = 1 football pitch, to scale", 1262, 540, pr(t, c, 0.3));
  }

  // fifty years in four seconds: the district fills in, the chick grows old
  const T50 = () => [at("vo05", 19) - 0.1, at("vo06", 6) + 0.1];
  function fifty(t) {
    const [a, b] = T50(), u = pr(t, a, b - a, E.lin), yr = Math.round(50 * u), plan = at("vo05", 2), day = u * 5.5, n = 0.5 - 0.5 * Math.cos(day * TAU), mix = (p, q) => `rgb(${p.map((v, i) => Math.round(lerp(v, q[i], n))).join()})`;
    rect(-60, -60, W + 120, H + 120, mix([43, 95, 190], [28, 22, 84])); [[920, [58, 116, 210], [40, 32, 110]], [660, [80, 142, 226], [56, 46, 138]], [420, [116, 172, 240], [78, 64, 168]]].forEach(([r, p, q]) => circ(540, 1000, r, mix(p, q)));
    if (n > 0.3) { g.globalAlpha = clamp((n - 0.3) * 2); stars(50, 20, 900, t, 9); g.globalAlpha = 1; } [0, 0.5].forEach((o, i) => { const q = ((day + o + 0.28) % 1) * Math.PI; circ(540 - Math.cos(q) * 620, 1020 - Math.sin(q) * 400, i ? 48 : 66, i ? "#FFF1C9" : C.yel); });
    cloud(170 + ((t * 14) % 200), 640, 0.9, "rgba(255,255,255,.22)"); cloud(930 - ((t * 10) % 200), 720, 0.8, "rgba(255,255,255,.18)");
    // the plan: ghosts first, then floors
    [[150, 170, 11], [330, 130, 8], [745, 150, 9], [905, 150, 12], [1030, 120, 7]].forEach(([x, w, m], i) => { const k = pop(t, plan + i * 0.16, 0.4), h = m * 38, f = clamp(u * 1.12 - i * 0.05) * m; if (k > 0) at2(x, G, () => { g.setLineDash([12, 9]); g.lineWidth = 5; g.strokeStyle = "#BFF0FF"; rect(-w / 2, -h, w, h, "rgba(191,240,255,.14)", 6); g.strokeRect(-w / 2, -h, w, h); for (let j = 1; j < m; j++) line([[-w / 2 + 10, -j * 38], [w / 2 - 10, -j * 38]], "rgba(191,240,255,.5)", 2); g.setLineDash([]); }, { sx: 1, sy: k }); if (f > 0) condo(x, G, w, Math.floor(f), { fh: 38, c: ["#7C60C9", "#4F74D6", "#C9718F", "#5A6CC4", "#3FA7A0"][i], cs: ["#5B40AE", "#3657BA", "#A34F78", "#4553A8", "#2B827F"][i], on: C.yelL, off: "#2B2F73", lit: 0.35 + 0.5 * n }); if (f > 0 && f < m) at2(x + w * 0.3, G - Math.floor(f) * 38, () => { rect(-6, -110, 12, 110, C.yelS); rect(-90, -118, 150, 12, C.yelS); line([[-70, -106], [-70, -60 + Math.sin(t * 9) * 14]], C.cream, 4); }); });
    ground(G, [C.mint, C.mintS, ...SOIL], t, { seed: 2 });
    // the chick
    const s = lerp(0.52, 1.24, E.out(clamp(u * 2.2))), old = clamp((u - 0.62) / 0.35), egg = () => { g.beginPath(); g.moveTo(-34, 4); [[-24, -8], [-12, 4], [0, -8], [12, 4], [24, -8], [34, 4]].forEach(([x, y]) => g.lineTo(x, y)); g.bezierCurveTo(34, -34, 16, -52, 0, -52); g.bezierCurveTo(-16, -52, -34, -34, -34, 4); fill(C.cream); }, hatk = u > 0.04 ? null : egg;
    ell(540, G + 2, 100, 16, "#B5713D"); for (let i = 0; i < 11; i++) line([[448 + i * 17, G + 6 - (i % 2) * 12], [474 + i * 17, G - 12 + (i % 3) * 8]], i % 2 ? "#D98A4A" : "#8A4B2D", 7);
    bird("hornbill", 540, G - 4, { t: t * (1 - 0.5 * old), s, top: hatk, beard: old, look: u > 0 && u < 1 ? [0.4, -0.8] : [0.5, -0.3], open: talk(t, at("vo05", 13), at("vo05", 17)), lid: 0.4 * old, rot: 0.1 * old, w: lerp(1.9, 1.2, old) });
    if (old > 0) at2(664, G + 2, () => { line([[0, 0], [0, -118]], "#8A4B2D", 12); g.beginPath(); g.arc(-16, -118, 16, Math.PI, 0); g.lineWidth = 12; g.strokeStyle = "#8A4B2D"; g.lineCap = "round"; g.stroke(); }, { s: pop(t, lerp(a, b, 0.7), 0.3) });
    if (t < at("vo05", 11)) two(t, plan - 0.1, "THE PLAN:", at("vo05", 6), "A NEW DISTRICT", C.yel, 132, "#1A1858"); else if (t < at("vo06", 0) - 0.05) two(t, at("vo05", 11), "FINISHING IT COULD", at("vo05", 18), "TAKE 50 YEARS", C.yel, 132, "#1A1858"); else { big("YEAR", 350, 92, C.cream, "#1A1858"); big(String(yr), 520, 200, C.yel, "#1A1858", { k: 1 + 0.15 * hit(t, b, 0.5) }); }
    note("Finance Ministry estimate, 2025 (Malay Mail)", 1262, 540, pr(t, at("vo05", 13), 0.3) * (1 - pr(t, at("vo06", 0) - 0.2, 0.2)));
  }

  function today(t) {
    const now = at("vo07", 5), td = at("vo07", 9), no = at("vo07", 10), dr = at("vo07", 13), gone = pr(t, dr, 0.9, E.in);
    sky(["#F2786F", "#F78F74", "#FBA77B", "#FFC088", "#FFD79B"], 540, 1000, [980, 740, 500, 300], t, 0); cloud(180 + t * 6, 640, 0.9, "#FFE3C2"); cloud(900 - t * 5, 700, 1, "#FFE3C2");
    [[40, 150, 7], [190, 120, 9], [330, 140, 6], [720, 130, 8], [1010, 170, 10]].forEach(([x, w, m], i) => condo(x, G, w, m, { fh: 40, c: "#D9688A", cs: "#B94E7C", on: "#FFE9AE", off: "#A8447A", lit: 0.4, seed: i }));
    // the train that already runs
    rect(-60, 866, W + 120, 20, "#8C3A6B"); [90, 390, 690, 990].forEach((x) => rect(x - 13, 880, 26, G - 880, "#8C3A6B")); const tx = (((t * 260) % 1700) + 1700) % 1700 - 420; for (let i = 0; i < 3; i++) { rect(tx + i * 150, 792, 144, 74, C.cream, i === 2 ? 26 : 10); rect(tx + i * 150, 838, 144, 14, C.coral); [0, 1, 2].forEach((j) => rect(tx + 14 + i * 150 + j * 42, 804, 32, 26, "#2B4F8C", 6)); }
    ground(G, [C.mint, C.mintS, ...SOIL], t, { seed: 8 });
    [[130, "KOPITIAM", C.coral, C.coralS], [340, "KLINIK", "#4F74D6", "#3657BA"]].forEach(([x, s, c, cs], i) => { rect(x - 98, G - 176, 196, 176, C.cream, 6); rect(x - 98, G - 184, 196, 46, cs, 6); text(s, x, G - 150, 33, "#FFF"); for (let j = 0; j < 7; j++) rect(x - 98 + j * 28, G - 138, 28, 30, j % 2 ? C.cream : c, 0); rect(x - 82, G - 96, 92, 68, "#8FE0FF", 6); rect(x + 28, G - 96, 54, 96, "#8A4B2D", 6); });
    tree(470, G, 1.15, C.mint, C.mintS, { sway: Math.sin(t * 2) * 0.05 });
    [[390, 742, 0], [130, 832, 1], [340, 832, 2]].forEach(([x, y, i]) => { const k = pop(t, now + 0.35 + i * 0.28, 0.35); at2(x, y, () => { circ(0, 5, 44, "rgba(60,10,60,.35)"); circ(0, 0, 44, C.cream); }, { s: k }); mark(x, y, 0.72, k, true); });
    // the drawing
    at2(870 + gone * 420, 850 - gone * 420, () => { if (gone <= 0) { line([[-90, 210], [-20, -150]], "#8A4B2D", 14); line([[90, 210], [20, -150]], "#8A4B2D", 14); } rect(-140, -160, 280, 230, "rgba(60,10,60,.3)", 8); rect(-146, -172, 292, 234, "#2B5FBE", 8); g.lineWidth = 3; for (let i = 1; i < 8; i++) { line([[-146 + i * 36, -170], [-146 + i * 36, 60]], "rgba(255,255,255,.14)", 2); if (i < 6) line([[-144, -172 + i * 38], [144, -172 + i * 38]], "rgba(255,255,255,.14)", 2); } [[-92, 56, 150], [-28, 50, 190], [40, 56, 120], [102, 46, 168]].forEach(([x, w, h]) => { g.setLineDash([8, 6]); g.lineWidth = 4; g.strokeStyle = "#DFF6FF"; g.strokeRect(x - w / 2, 44 - h, w, h); g.setLineDash([]); }); }, { r: 0.03 + gone * 2.6 + 0.05 * hit(t, no, 0.6) * Math.sin(t * 50), s: 1 - 0.4 * gone });
    if (gone <= 0) mark(870, 800, 2.1, pop(t, no + 0.1, 0.35), false);
    bird("hornbill", 610, G + 6, { t, s: 1.22, f: t < no ? -1 : 1, look: [0.9, -0.3], open: talk(t, now, fin("vo07")), w: t > td - 0.1 && t < no ? 3.3 : 1.9 });
    if (t < no - 0.05) two(t, at("vo07", 1), "BUY FOR WHAT’S", at("vo07", 7), "THERE TODAY", C.cream, 142, "#8F1E4D"); else two(t, no - 0.05, "NOT FOR", dr - 0.1, "THE DRAWING", C.cream, 142, "#8F1E4D");
  }

  function list(t) {
    const e = fin("vo08"), n = at("vo08", 2);
    sky(DUSK, 540, 1060, [1050, 800, 560, 340], t, 46); circ(540, 1040, 210, "#FFD98A"); cloud(120 + (t - 34) * 12, 610, 0.8, "#8E3F9C");
    const px = lerp(-420, 1500, clamp((t - at("vo08", 0) + 0.2) / 4.2)); plane(px, 640, { t, s: 0.44, gear: 0, r: -0.05 });
    [[190, "AMBIENCE", "RESIDENCE", "Freehold", "Due Q4 2027", 8], [540, "ARICIA", "RESIDENCES", "Freehold", "Due Q3 2029", 9], [890, "ONE", "RESIDENCES", "Leasehold", "Completed", 7]].forEach(([x, a, b, c, d, m], i) => {
      const k = pop(t, n + i * 0.22, 0.45); condo(x, G, 190, m, { k: clamp(k, 0, 1.08), fh: 32, c: ["#5E4BC0", "#4F74D6", "#7C60C9"][i], cs: ["#4636A0", "#3657BA", "#5B40AE"][i], on: C.yel, off: "#2B1D6B", lit: 0.75 });
      card(x, 718 - (m - 8) * 6, 312, 188, () => { text(a, 0, -42, 44, C.ink); text(b, 0, 0, 44, C.ink); rect(-122, 18, 244, 52, i < 2 ? C.mint : C.yelL, 14); text(c, 0, 55, 34, C.ink); }, { s: pop(t, n + 0.25 + i * 0.22, 0.4) }); if (t > n + 0.4) tag(d, x, G - 60, 30, C.ink, C.cream, { s: pop(t, n + 0.5 + i * 0.22, 0.35) });
    });
    ground(G, [C.mint, C.mintS, ...SOIL], t, { seed: 4, junk: 2 });
    bird("hornbill", 365, G + 6, { t, s: 0.86, look: [0.4, -0.9], open: talk(t, at("vo08", 0), e), w: 3.1 + Math.sin(t * 7) * 0.2 }); bird("goose", 715, G + 6, { t, s: 0.8, f: -1, look: [0.4, -0.9] });
    const f = at("vo09", 0) - 0.1; if (t > f) follow(t, "vo09", "#7A1F4E", 1498); else two(t, at("vo08", 0) - 0.1, "3 CONDOS AROUND", at("vo08", 5), "SUNGAI BESI", C.yel, 146, "#7A1F4E");
    cta("Comment “RUNWAY”", t, e + 0.3, 1310); note("In the Sungai Besi area, not on the old airfield", 1446, 540, pr(t, n, 0.3) * (1 - pr(t, f - 0.2, 0.2)));
  }

  const c0 = (v, d = 0.4) => at(v, 0) - d;
  run([[landing, 0], [planet, c0("vo02"), "out", small(330, 930, 60)], [force, c0("vo03"), "in", small(300, 900, 70)], [acres, c0("vo04"), "out", small(540, 836, 60)], [fifty, c0("vo05"), "in", small(LA.x + 12.5 * LA.cw, LA.y + 5.5 * LA.ch, 30)], [today, c0("vo07"), "out", small(870, 790, 80)], [list, c0("vo08"), "in", small(720, 900, 70)]], [[1.25, 2]]);
})();
