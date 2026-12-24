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

  // ===================== THIS ROAD TURNS INTO A RIVER =====================
  // the wave -> KL from outside -> slice through the tunnel -> storm drill -> 11 times -> the slide -> 2,000 pools -> the street it can't reach -> three questions -> lights out
  const SEA = ["#0B2440", "#0F3557", "#144A70", "#1B648C"], SOIL = ["#3A2A5E", "#2E2050", "#231741"], SKYC = "#4FC3FF";
  const TIMES = 11, POOLS = { cols: 40, rows: 50 }; console.assert(5e6 / 2500 === POOLS.cols * POOLS.rows, "pools do not add up"); // an Olympic pool, 50 x 25 x 2 m, holds 2,500 cubic metres
  const fuse = (x, y, s, t, { on = 1, shock = 0 } = {}) => at2(x, y, () => { rect(-74, -190, 148, 190, on ? "#8E9BE0" : "#4A5088", 14); rect(-62, -178, 124, 166, on ? "#B9C2F2" : "#5C6299", 10); const b = { look: [0, 0.2], blink: (t % 2.4) < 0.12 ? 1 : 0, lid: 0, shock }; eye(-24, -128, 17, b, "#8E9BE0"); eye(24, -128, 17, b, "#8E9BE0"); g.beginPath(); shock ? g.ellipse(0, -90, 11, 14, 0, 0, TAU) : g.arc(0, -98, 13, 0, Math.PI); shock ? fill(C.ink) : (g.lineWidth = 7, g.lineCap = "round", g.strokeStyle = C.ink, g.stroke()); poly([[4, -70], [24, -70], [10, -46], [26, -46], [-12, -14], [0, -38], [-16, -38]], on ? C.yel : "#2B2F66"); }, { s, r: shock ? Math.sin(t * 60) * 0.03 : 0 });
  const city = (G, t, { rows = [[60, 150, 7], [205, 120, 10], [345, 130, 6], [820, 130, 8], [960, 130, 11], [1060, 110, 6]], on = C.yel, lit = 0.6, c = ["#3B4E9E", "#46409A"], cs = "#2A2E74" } = {}) => rows.forEach(([x, w, n], i) => condo(x, G, w, n, { fh: 36, c: c[i % 2], cs, on, lit, seed: i }));

  function wave(t) {
    const G = 1060, v = 900, x0 = lerp(150, 1500, clamp(t / 2.4)), pull = pr(t, at("vo01", 6) - 0.12, 0.3, E.back), seen = pr(t, at("vo01", 6) - 0.2, 0.15);
    rect(-60, -60, W + 120, H + 120, "#241A52"); for (let i = 0; i < 4; i++) rect(-60, i * 160 - 20, W + 120, 70, "#2B2060"); for (let i = 0; i < 26; i++) ell(rnd(i + 3) * W, rnd(i * 3 + 1) * 560, 16, 9, "rgba(190,170,255,.10)", rnd(i));
    rect(-60, 560, W + 120, G - 520, "#8FA0E6"); rect(-60, 590, W + 120, G - 590, "#3A4AA0"); rect(-60, 590, W + 120, 60, "#33428F"); rect(-60, 930, W + 120, 130, "#33428F");
    for (let i = -1; i < 7; i++) { const x = ((((i * 270 - t * v) % 1890) + 1890) % 1890) - 270; rect(x, 590, 22, G - 590, "#4C5DB8"); rect(x + 90, 612, 120, 20, C.yelL, 10); g.save(); g.globalAlpha = 0.16; poly([[x + 90, 632], [x + 210, 632], [x + 270, G], [x + 30, G]], C.yelL); g.restore(); }
    rect(-60, G - 8, W + 120, 68, "#241F4F"); for (let i = -1; i < 8; i++) { const x = ((((i * 180 - t * v) % 1440) + 1440) % 1440) - 180; rect(x, G + 20, 100, 10, C.cream, 5); }
    const go = Math.max(0, t - 0.1) ** 2 * 420; [[560, C.coral, C.coralS, "goose"], [880, C.yel, C.yelS, "hornbill"]].forEach(([x, c, cs, n], i) => { const X = x + go * (1.6 + i * 0.15); car(X, G + 8 + Math.sin(t * 30 + i) * 3, c, cs, 1, 1.75, n, t); for (let j = 0; j < 3; j++) line([[X - 200 - j * 26, G - 40 - j * 34], [X - 290 - j * 26, G - 40 - j * 34]], "rgba(255,255,255,.5)", 7); });
    clip(() => box(-60, 590, W + 120, G - 530), () => { [["#2596E0", 60, 0], [SKYC, 0, 1.4]].forEach(([c, d, ph]) => { const X = x0 + d, y = 680; g.beginPath(); g.moveTo(-60, G + 60); g.lineTo(-60, y + 24); for (let q = -60; q < X - 150; q += 14) g.lineTo(q, y + 24 + Math.sin(q * 0.02 - t * 9 + ph) * 16); g.bezierCurveTo(X - 60, y - 60, X + 76, y - 34, X + 84, y + 66); g.bezierCurveTo(X + 30, y + 10, X - 26, y + 60, X - 14, y + 170); g.bezierCurveTo(X - 6, y + 290, X + 60, G - 30, X + 130, G + 60); g.closePath(); fill(c); }); for (let i = 0; i < 9; i++) circ(x0 + 74 - i * 34, 704 + Math.sin(t * 12 + i) * 9 - (i < 3 ? 10 : 0), 20 - i, "#E8F8FF"); [[-130, 800, 1.35], [-330, 860, 1.1], [-520, 790, 1.25], [-720, 880, 1.2], [-240, 990, 1], [-900, 800, 1.2], [-1080, 890, 1.1]].forEach(([d, y, s], i) => drop(x0 + d, y + Math.sin(t * 7 + i) * 18, s, { t: t + i, look: [0.8, 0], r: 0.18, open: 0.7 })); });
    // the control room underneath
    rect(-60, G + 60, W + 120, 900, "#1D1440"); ground(G + 60, ["#3A2F78", "#2B225F", ...SOIL], t, { seed: 3, junk: 0 });
    const D = 1 - seen; rect(150, 1258, 780, 420, "#120C2E", 30); rect(168, 1276, 744, 384, D > 0.5 ? "#1A1238" : "#F2B45C", 20); if (seen > 0) { rect(168, 1276, 744, 384, "#F6C16C", 20); clip(() => box(168, 1276, 744, 384, 20), () => circ(540, 1290, 250, "rgba(255,240,200,.35)")); rect(540 - 40, 1276, 80, 22, C.cream, 6); [[220, 0], [330, 1], [220, 2], [330, 3]].forEach(([x, i]) => { rect(x, 1330 + (i > 1) * 92, 96, 76, "#2B2060", 10); water(1376 + (i > 1) * 92 + 10, t, SKYC, { x0: x + 8, x1: x + 88, y1: 1398 + (i > 1) * 92, amp: 4, len: 40 }); }); rect(168, 1612, 744, 48, "#B9762C"); rect(690, 1510, 170, 110, "#5B4BB8", 14); rect(690, 1510, 170, 22, "#7A68DC", 10); circ(735, 1572, 15, C.coral); circ(815, 1572, 15, C.mint); at2(775, 1514, () => { line([[0, 0], [0, -120]], C.cream, 15); circ(0, -126, 24, C.coral); }, { r: lerp(0.75, -0.75, pull) }); bird("owl", 580, 1620, { t, s: 1.5, top: helmet(), look: [0.8, -0.1], lid: pull * 0.35, open: 0.5 * pull, w: lerp(2.2, 2.6, pull) }); }
    if (D > 0.5) { circ(560, 1450, 17, "#FFF6E3"); circ(620, 1450, 17, "#FFF6E3"); circ(563, 1450, 9, C.ink); circ(623, 1450, 9, C.ink); }
    big("THIS ROAD TURNS", 350, 92, C.cream, "#120C2E"); big("INTO A RIVER", 478, 146, SKYC, "#0A3A66"); if (seen > 0) tag("ON PURPOSE", 250, 1290, 46, C.coral, "#FFF", { s: pop(t, at("vo01", 7) - 0.1), r: -0.07 });
  }

  function outside(t) {
    const G = 860; sky(["#2A1E66", "#40308C", "#5A45B0", "#7C63CC"], 540, 860, [900, 660, 420], t, 50); cloud(170 + t * 8, 640, 0.8, "#6B57C2"); circ(890, 610, 46, "#FFE9B8");
    city(G, t); twin(610, G, { s: 0.5 }); kltower(440, G, { s: 0.56, face: { look: [0, 0.9] }, t });
    ground(G, [C.mint, C.mintS, "#5B2145", "#48173D", "#371033"], t, { seed: 6, junk: 0 }); bone(170, 1500, 0.9, 0.3, "rgba(255,236,214,.7)"); gem(900, 1560, 0.8, C.mint, C.mintS); worm(160, 1330, t);
    circ(540, 1430, 176, "#DAD3F7"); clip(() => { g.beginPath(); g.arc(540, 1430, 156, 0, TAU); }, () => slice(t, 540, 1430, 156 / 440));
    for (let i = 0; i < 3; i++) { const q = (t * 0.7 + i / 3) % 1; g.save(); g.globalAlpha = (1 - q) * 0.6; g.beginPath(); g.arc(540, 1430, 180 + q * 90, 0, TAU); g.lineWidth = 7; g.strokeStyle = C.yel; g.stroke(); g.restore(); }
    two(t, at("vo02", 1) - 0.1, "THE SMART TUNNEL", at("vo02", 4), "UNDER KL", C.yel, 150);
  }
  // the inside of the tunnel, 880 wide: two road decks on top, the water channel below
  function slice(t, x, y, s) {
    at2(x, y, () => { rect(-440, -440, 880, 880, "#3A4AA0"); rect(-440, -440, 880, 130, "#33428F"); rect(-440, -160, 880, 44, "#DAD3F7"); rect(-440, -160, 880, 14, "#B4A9E6"); rect(-440, 100, 880, 130, "#DAD3F7"); rect(-440, 100, 880, 14, "#B4A9E6"); rect(-440, 216, 880, 14, "#B4A9E6"); rect(-440, 230, 880, 220, "#1C2A6B");
      [[-150, -340], [150, -340], [-180, -104], [180, -104]].forEach(([a, b]) => { rect(a - 54, b, 108, 16, C.yelL, 8); g.save(); g.globalAlpha = 0.12; poly([[a - 50, b + 16], [a + 50, b + 16], [a + 120, b + 180], [a - 120, b + 180]], C.yelL); g.restore(); });
      const bob = (i) => Math.abs(Math.sin(t * 11 + i)) * 5; carFront(-135, -160 - bob(0), C.coral, C.coralS, "goose", t, 1.12); carFront(125, -160 - bob(1), C.mint, C.mintS, "owl", t + 1, 1.12); carFront(-190, 100 - bob(2), C.yel, C.yelS, "hornbill", t + 2, 1.2); carFront(60, 100 - bob(3), "#9C7BFF", "#7455D6", "goose", t + 3, 1.2); carFront(270, 100 - bob(4), C.coral, C.coralS, "owl", t + 4, 1.1);
      water(308, t, "#2596E0", { x0: -440, x1: 440, y1: 450, amp: 9 }); [-190, -20, 160].forEach((d, i) => drop(d, 350 + Math.sin(t * 4 + i * 2) * 10, 1.15, { t: t + i, look: [0, -0.9], open: 0.6 })); water(366, t + 1, SKYC, { x0: -440, x1: 440, y1: 450, amp: 9 }); }, { s });
  }
  function inside(t) {
    rect(-60, -60, W + 120, H + 120, "#48173D"); [[1000, "#511B45"], [760, "#5B2145"], [590, "#6B2A50"]].forEach(([r, c]) => circ(540, 1000, r, c)); for (let i = 0; i < 40; i++) { const a = rnd(i) * TAU, r = 540 + rnd(i * 3) * 620; ell(540 + Math.cos(a) * r, 1000 + Math.sin(a) * r, 9 + rnd(i * 5) * 16, 7, "rgba(255,220,210,.14)", a); }
    bone(150, 1590, 1, 0.4, "rgba(255,236,214,.75)"); gem(930, 1600, 0.9, C.mint, C.mintS); snail(540, 1660, 0.9, "rgba(255,214,190,.5)");
    circ(540, 1000, 478, "#EDE8FF"); circ(540, 1000, 440, "#B4A9E6"); clip(() => { g.beginPath(); g.arc(540, 1000, 440, 0, TAU); }, () => slice(t, 540, 1000, 1));
    const a = at("vo02", 10), b = at("vo02", 13); tag("CARS", 870, 700, 58, C.coral, "#FFF", { s: pop(t, a), r: 0.05 }); tag("WATER", 830, 1320, 58, "#0F6FC0", "#FFF", { s: pop(t, b), r: -0.05 });
    two(t, at("vo02", 6) - 0.1, "A NORMAL DAY", 99, "", C.yel, 146, "#2A0E26");
    if (t > a - 0.1) big("CARS ON TOP", 454, 84, C.yel, "#2A0E26", { k: pop(t, a - 0.05) * (t < b - 0.05 ? 1 : 0) }); if (t > b - 0.05) big("WATER BELOW", 454, 84, SKYC, "#2A0E26", { k: pop(t, b - 0.05) });
  }

  // the storm drill, seen from the side
  function drill(t) {
    const G = 830, T = 900, F = 1012, B = 1300, st = at("vo03", 3), out = at("vo03", 7), shut = at("vo03", 11), inn = at("vo03", 13) + 0.12, wet = pr(t, st - 0.1, 0.5), fl = pr(t, inn, 1.5, E.io), fx = lerp(-300, 1300, pr(t, inn - 0.05, 1.1, E.in)), flash = [st + 0.25, st + 1.1, out + 0.9, shut + 0.7].some((a) => t > a && t < a + 0.14);
    sky(flash ? ["#3A4390", "#4650A4", "#535EB6", "#6571C9"] : ["#1B2350", "#263066", "#32407E", "#40529A"], 540, 820, [900, 660, 420], t, 0); storm(300 + Math.sin(t) * 12, 640, 0.95, t, { flash }); storm(800 - Math.sin(t * 0.8) * 12, 664, 0.8, t + 1, {});
    city(G, t, { rows: [[60, 130, 3], [190, 110, 4], [560, 130, 3], [980, 130, 4]] }); ground(G, ["#3FA58A", "#2D7F72", ...SOIL], t, { seed: 1, junk: 2 }); rain(t, wet, -60, G, 110);
    // river at the surface, wanting in
    rect(300, G - 4, 190, 60, "#231741"); water(G + lerp(34, 4, wet) - 6 * fl, t, SKYC, { x0: 306, x1: 484, y1: G + 56, amp: 7, len: 90 }); for (let i = 0; i < 2; i++) drop(350 + i * 84, G + 6 - Math.abs(Math.sin(t * 5 + i)) * 26, 0.62, { t: t + i, look: [0, 0.9] });
    // the tunnel
    rect(-60, T - 26, W + 120, B - T + 52, "#DAD3F7"); rect(-60, T, W + 120, B - T, "#33428F"); for (let i = 0; i < 6; i++) rect(i * 200 - 10, T, 16, B - T, "#3E4FA6"); for (let i = 0; i < 5; i++) rect(i * 220 + 40, T + 10, 100, 12, C.yelL, 6);
    rect(-60, F + 100, W + 120, 118, "#DAD3F7"); rect(-60, F + 100, W + 120, 12, "#B4A9E6"); water(1268, t, "#2596E0", { y1: B, amp: 7 });
    const dr = pr(t, out - 0.25, 1.1, E.in); [[150, C.coral, C.coralS, "goose"], [450, C.yel, C.yelS, "hornbill"], [760, C.mint, C.mintS, "owl"]].forEach(([x, c, cs, n], i) => { const X = x + dr * 1300; if (X < 1300) car(X, F + 100, c, cs, 1, 1.28, n, t); });
    if (t > inn - 0.1) { clip(() => box(-60, T, W + 120, B - T), () => { const y = lerp(F + 60, T + 12, fl); g.save(); g.globalAlpha = 0.94; clip(() => { g.beginPath(); g.moveTo(-60, B); g.lineTo(-60, T - 30); g.lineTo(fx - 90, T - 30); g.quadraticCurveTo(fx + 40, y, fx + 130, B); g.closePath(); }, () => { water(y, t, "#2596E0", { y1: B, amp: 13, sp: 9 }); water(y + 22, t + 2, SKYC, { y1: B, amp: 11, sp: 8 }); }); g.restore(); for (let i = 0; i < 9; i++) { const X = fx - 70 - i * 135; if (X > -80 && X < 1010) drop(X, y + 74 + (i % 2) * 44 + Math.sin(t * 7 + i) * 12, 0.86, { t: t + i, look: [0.9, 0], r: 0.14 }); } }); }
    // gates: they close the road, the flood stays inside
    [[60, 0], [1020, 0.12]].forEach(([x, d]) => { const k = pr(t, shut - 0.12 + d, 0.3, E.in), y = lerp(T - 230, T, k), j = hit(t, shut + 0.18 + d, 0.3) * 6; rect(x - 34, y - j, 68, F + 100 - T, C.yel, 6); for (let i = 0; i < 4; i++) poly([[x - 34, y - j + 20 + i * 54], [x + 34, y - j - 8 + i * 54 + 6], [x + 34, y - j + 22 + i * 54 + 6], [x - 34, y - j + 48 + i * 54]], C.ink); });
    const L1 = t < inn - 0.1 ? "WHEN A STORM HITS" : "THEN THEY LET"; big(L1, 350, 88, C.cream, "#0E1434", { k: pop(t, t < inn - 0.1 ? st - 0.3 : inn - 0.1) });
    if (t >= out - 0.1 && t < shut - 0.05) big("CARS OUT", 490, 146, C.mint, "#0E1434", { k: pop(t, out - 0.1) }); else if (t >= shut - 0.05 && t < inn - 0.1) big("GATES SHUT", 490, 146, C.yel, "#0E1434", { k: pop(t, shut - 0.05) }); else if (t >= inn - 0.1) big("THE FLOOD IN", 490, 146, SKYC, "#0E1434", { k: pop(t, at("vo03", 17) - 0.1) });
  }

  function eleven(t) {
    const G = 1090, a = at("vo04", 0), z = at("vo04", 4) + 0.25, n = clamp(Math.floor(((t - a) / (z - a)) * TIMES) + 1, 0, TIMES);
    sky(["#0F6E8C", "#1688A2", "#23A3B8", "#3BBFCB", "#63D9DB"], 540, 1090, [1050, 800, 560, 330], t, 0); cloud(160 + t * 6, 610, 0.8, "#5FD0D6"); cloud(930 - t * 5, 720, 0.7, "#5FD0D6");
    g.beginPath(); g.arc(540, G, 190, Math.PI, 0); fill("#EDE8FF"); g.beginPath(); g.arc(540, G, 152, Math.PI, 0); fill("#1C2A6B"); clip(() => { g.beginPath(); g.arc(540, G, 152, Math.PI, 0); }, () => water(G - 60, t, "#2596E0", { y1: G + 10, amp: 9 }));
    for (let i = 0; i < TIMES; i++) { const q = a + (i / TIMES) * (z - a) - 0.05, k = pr(t, q, 0.45, E.out); if (k <= 0) continue; const r = Math.floor(i / 4), c = i % 4, w = r < 2 ? 4 : 3, X = 540 + (c - (w - 1) / 2) * 212, Y = 660 + r * 158, x = lerp(540, X, k), y = lerp(G - 30, Y, k) - Math.sin(k * Math.PI) * 190; drop(x, y + (k >= 1 ? Math.abs(Math.sin(t * 5 + i)) * -8 : 0), 1.08, { t: t + i * 0.7, r: (1 - k) * 2.4, open: 0.7, look: [i % 2 ? 0.4 : -0.4, 0.2] }); if (k > 0.9) { circ(x + 48, y + 22, 25, C.ink); text(String(i + 1), x + 48, y + 33, 30, C.yel); } }
    ground(G, [C.mint, C.mintS, "#17606F", "#114F5F", "#0C404F"], t, { seed: 2, junk: 2 }); bird("owl", 130, G + 6, { t, s: 1.05, top: helmet(), look: [0.8, -0.8], open: 0.4 }); bird("goose", 930, G + 6, { t, s: 1.05, f: -1, look: [0.8, -0.8] });
    big(`${n} TIME${n > 1 ? "S" : ""}`, 402, 160, C.yel, "#0A4457", { k: 1 + 0.06 * Math.max(0, 1 - (((t - a) / (z - a)) * TIMES % 1) * 2) * (t < z ? 1 : 0) }); big("SINCE 2007", 510, 92, C.cream, "#0A4457", { k: pop(t, at("vo04", 5)) });
    note("Road decks opened to floodwater, 2007 to Oct 2026|Source: Malay Mail", 1296, 540, pr(t, a + 0.3, 0.3));
  }

  function slide(t) {
    const G = 760, a = at("vo05", 0), n = pr(t, at("vo05", 3), at("vo05", 9) - at("vo05", 3), E.lin), P = (u) => [lerp(-160, 1240, u), 1010 + Math.sin(u * 7.2 + 0.6) * 170 + u * 260], pts = [...Array(60)].map((_, i) => P(i / 59));
    sky(["#1B2350", "#263066", "#32407E", "#40529A"], 540, 760, [900, 640, 400], t, 0); storm(820, 610, 0.72, t, { mad: 1 }); city(G, t, { rows: [[70, 130, 4], [200, 100, 6], [330, 110, 3], [1000, 130, 3]] }); rain(t, 1, -60, G, 90);
    [["hornbill", 480, C.coral, C.coralS, 1], ["goose", 660, C.yel, C.yelS, -1]].forEach(([b, x, c, cs, f], i) => { bird(b, x, G + 4, { t: t + i, s: 0.72, f, look: [0.5, 0.9] }); umbrella(x + f * -28, G - 60, 0.86, c, cs, f * -0.06); });
    ground(G, ["#3FA58A", "#2D7F72", ...SOIL], t, { seed: 7, junk: 0 }); bone(850, 900, 0.8, 0.3, "rgba(255,236,214,.6)"); gem(180, 1690, 0.9, C.mint, C.mintS); snail(420, 1600, 0.8, "rgba(255,214,190,.45)");
    line(pts, "#EDE8FF", 236); line(pts, "#1C2A6B", 200); line(pts, "#2596E0", 184); line(pts.map(([x, y]) => [x, y + 16]), SKYC, 132); g.setLineDash([90, 120]); g.lineDashOffset = -t * 900; line(pts.map(([x, y]) => [x, y + 52]), "#A6E4FF", 9); line(pts.map(([x, y]) => [x, y - 44]), "#7FD3FF", 9); g.setLineDash([]); g.lineDashOffset = 0;
    for (let i = 0; i < 7; i++) { const u = (t * 0.42 + i / 7) % 1, [x, y] = P(u), [x2, y2] = P(u + 0.01); drop(x, y + 14, 1.05, { t: t + i, look: [0.8, 0.2], open: 0.9, r: Math.atan2(y2 - y, x2 - x) * 0.8 + 0.1 }); }
    big("DECEMBER 2021", 350, 92, C.cream, "#0E1434", { k: pop(t, a - 0.1) }); if (n > 0) { big(n >= 1 ? "5 MILLION m³" : `${(Math.floor(n * 50) / 10).toFixed(1)} MILLION m³`, 484, 124, SKYC, "#0E1434", { k: 1 + 0.1 * hit(t, at("vo05", 9), 0.4) }); }
  }

  const PO = { x: 140, y: 556, w: 20, h: 10 };
  function pools(t) {
    const a = at("vo05", 11), k = pr(t, a - 0.1, 0.9, E.io), s = lerp(26, 1, k), i0 = 19, j0 = 24, cx = PO.x + (i0 + 0.5) * PO.w, cy = PO.y + (j0 + 0.5) * PO.h, X = lerp(540, cx, k), Y = lerp(790, cy, k);
    sky(["#F2786F", "#F78F74", "#FBA77B", "#FFC088"], 540, 806, [980, 740, 520], t, 0); rect(-60, 1100, W + 120, 900, "#C95A66"); rect(-60, 1100, W + 120, 20, "#E9806F");
    for (let i = 0; i < 8; i++) for (let j = 0; j < 7; j++) rect(i * 150 - 40 + (j % 2) * 75, 1140 + j * 116, 138, 104, "#D16770", 8);
    rect(PO.x - 18, PO.y - 14, 836, 536, "#FFF6E3", 14); clip(() => box(PO.x - 18, PO.y - 14, 836, 536, 14), () => at2(X, Y, () => { rect(-9000, -6000, 18000, 12000, "#FFF6E3"); for (let i = 0; i < POOLS.cols; i++) for (let j = 0; j < POOLS.rows; j++) { const x = (i - i0 - 0.5) * PO.w, y = (j - j0 - 0.5) * PO.h; if (Math.abs(x * s) > 1000 || Math.abs(y * s) > 1000) continue; rect(x + 1, y + 1, 18, 8, "#2BA6EE"); if (s > 5) { for (let l = 1; l < 8; l++) line([[x + 1.4, y + 1 + l], [x + 18.6, y + 1 + l]], l % 2 ? "#FFF6E3" : C.coral, 0.12); } else rect(x + 1, y + 4.2, 18, 1.4, "#8FDCFF"); } }, { s }));
    if (k < 0.25) { const z = 1 - k * 4; [["hornbill", 0, 2.35], ["goose", 1, 4.4]].forEach(([b, i, l]) => { const q = Math.sin(t * 1.3 + i * 2), X1 = 540 + q * 150, f = Math.cos(t * 1.3 + i * 2) > 0 ? 1 : -1; at2(X1, 790 + (l - 4) * 26, () => { bird(b, 0, 40, { t: t * 2 + i, s: 0.62, f, legs: false, w: 2.4 + Math.sin(t * 9) }); for (let j = -2; j < 3; j++) circ(j * 30, 24 + (j % 2) * 5, 21, "#8FDCFF"); }, { a: z }); }); }
    two(t, at("vo05", 10) - 0.3, "THAT’S 2,000", at("vo05", 12), "OLYMPIC POOLS", C.cream, 132, "#8F1E4D");
    bird("owl", 240, 1420, { t, s: 1.15, look: [0.6, -0.9], shock: k > 0.6 ? 1 : 0 }); rect(400, 1300, 500, 116, "rgba(90,20,60,.55)", 24); text("1 blue box = 1 pool", 650, 1350, 42, C.cream); text("2,500 m³ each", 650, 1396, 34, C.yelL);
  }

  function reach(t) {
    const G = 1090, a = at("vo06", 1), k = pr(t, a - 0.1, 1.2, E.out), y22 = at("vo06", 7), st = Math.sin(t * 24) * 4 * (k > 0.9 ? 1 : 0), tip = lerp(60, 440, k) + st, wy = lerp(G + 10, 1000, pr(t, c0("vo06"), 2.4));
    sky(["#1B2350", "#263066", "#32407E", "#40529A"], 540, 820, [900, 660, 420], t, 0); storm(790, 610, 0.95, t, { flash: (t > y22 && t < y22 + 0.14) || (t > y22 + 1.2 && t < y22 + 1.32) });
    [[650, "KEDAI", C.coral, C.coralS], [850, "DOBI", "#4F74D6", "#3657BA"], [1050, "GUNTING", "#3FA7A0", "#2B827F"]].forEach(([x, s, c, cs], i) => { rect(x - 98, G - 330, 196, 330, ["#F3D9A8", "#E9C5C0", "#CFD6F5"][i], 6); rect(x - 98, G - 338, 196, 16, cs); [0, 1].forEach((j) => rect(x - 74 + j * 84, G - 300, 60, 66, i === 1 ? C.yel : "#7FB6E6", 6)); rect(x - 98, G - 214, 196, 48, cs, 6); text(s, x, G - 179, 34, "#FFF"); for (let j = 0; j < 7; j++) rect(x - 98 + j * 28, G - 168, 28, 28, j % 2 ? C.cream : c); rect(x - 80, G - 126, 160, 126, "#5A6186", 4); });
    rain(t, 1, -60, G, 100); const cy = wy - 4 + Math.sin(t * 2.4) * 7; at2(740, cy, () => { car(0, 24, C.yel, C.yelS, -1, 1.35); bird("owl", 6, -76, { t, s: 0.92, shock: 1, look: [-0.8, 0.2], w: 3 + Math.sin(t * 12) * 0.4 }); }, { r: Math.sin(t * 2) * 0.05 }); at2(960, wy + 14, () => rect(-40, -34, 80, 60, "#A85C2A", 6), { r: Math.sin(t * 2.2) * 0.14 });
    water(wy, t, "#2596E0", { x0: 520, y1: G + 60, amp: 9 }); water(wy + 26, t + 1, SKYC, { x0: 520, y1: G + 60, amp: 9 }); [600, 900, 1030].forEach((x, i) => drop(x, wy + 34 + Math.sin(t * 3 + i) * 8, 0.8, { t: t + i, open: 0.8, look: [-0.5, -0.4] })); water(wy + 66, t + 2, "#58CBFF", { x0: 520, y1: G + 60, amp: 8 });
    rect(-60, G - 4, 580, 60, "#3FA58A"); rect(-60, G, 580, 60, "#2D7F72"); rect(508, G - 60, 22, 120, "#8E86C9", 4);
    // the tunnel, stretching
    line([[-80, 760], [tip - 120, 760 + st]], "#B4A9E6", 236); for (let i = 0; i < 4; i++) line([[tip - 170 - i * 84, 652], [tip - 170 - i * 84, 868]], "#9A8ED6", 9); ell(tip - 30, 760 + st, 62, 122, "#EDE8FF"); ell(tip - 20, 760 + st, 44, 98, "#1C2A6B"); const b = { look: [0.95, 0.35], blink: 0, lid: 0.35, shock: 0 }; eye(tip - 170, 716, 30, b, "#9A8ED6"); eye(tip - 100, 716, 30, b, "#9A8ED6"); g.beginPath(); g.arc(tip - 134, 806, 20, Math.PI, 0); g.lineWidth = 10; g.lineCap = "round"; g.strokeStyle = C.ink; g.stroke();
    line([[tip - 100, 850], [tip - 20, 880], [tip + 50, 850 + st * 2]], "#B4A9E6", 24); circ(tip + 58, 848 + st * 2, 22, "#EDE8FF"); if (k > 0.9) [0, 1, 2].forEach((i) => { const q = (t * 1.6 + i / 3) % 1; g.save(); g.globalAlpha = 1 - q; drop(tip - 200 + i * 30, 640 - q * 60, 0.26, { t }); g.restore(); });
    rect(-60, G + 56, W + 120, 900, "#2E2050"); ground(G + 56, ["#3A2A5E", "#3A2A5E", ...SOIL], t, { seed: 3, junk: 2 });
    if (t < y22 - 0.2) two(t, a - 0.1, "BUT IT CAN’T REACH", at("vo06", 4), "EVERY STREET", C.yel, 136, "#0E1434"); else two(t, y22 - 0.1, "2022: FLOODS HIT", at("vo06", 11), "OUTSIDE ITS AREA", "#FF9A8C", 118, "#0E1434");
    note("SMART operator, March 2022. Source: The Vibes", 1296, 540, pr(t, y22, 0.3));
  }

  // the condo, cut open: street, car park below, electrical room at the very bottom
  const CG = 860; function block(t, { lights = () => 1, flood = 0, dark = 0 } = {}) {
    rect(360, 540, 640, CG - 540, dark ? "#2A2660" : "#6A54C8", 10); rect(880, 540, 120, CG - 540, dark ? "#211D50" : "#5440AE"); rect(346, 528, 668, 22, dark ? "#3A3478" : "#8A74E6", 8);
    for (let f = 0; f < 3; f++) for (let i = 0; i < 4; i++) { const x = 392 + i * 122, y = 572 + f * 96, on = lights(f, i); rect(x, y, 92, 68, on ? C.yel : "#151038", 8); const n = ["owl", "goose", "hornbill"][(f * 2 + i) % 3]; if ((f + i * 2) % 3 !== 1) { if (on) clip(() => box(x, y, 92, 68, 8), () => bird(n, x + 42, y + 104, { t: t + f + i, s: 0.5, legs: false, f: i % 2 ? -1 : 1 })); else { const bl = (t + f * 0.7 + i * 0.4) % 1.9 < 0.13; [-13, 13].forEach((d) => { if (bl) rect(x + 46 + d - 9, y + 33, 18, 4, "#FFF6E3"); else { circ(x + 46 + d, y + 34, 11, "#FFF6E3"); circ(x + 46 + d, y + 34, 5.5, C.ink); } }); } } }
    ground(CG, [C.mint, C.mintS, "#5B2145", "#48173D", "#371033"], t, { seed: 9, junk: 0 }); gem(120, 1600, 0.9, C.mint, C.mintS); bone(140, 1330, 0.9, 0.5, "rgba(255,236,214,.6)");
    poly([[150, CG], [300, CG], [430, CG + 220], [280, CG + 220]], "#3A3560"); rect(270, CG + 16, 750, 214, "#DAD3F7"); rect(290, CG + 30, 712, 190, dark ? "#1B1A48" : "#33428F"); rect(270, CG + 220, 750, 130, "#DAD3F7"); rect(290, CG + 350, 712, 290, dark ? "#1B1A48" : "#33428F"); rect(270, CG + 640, 750, 26, "#DAD3F7"); rect(270, CG + 340, 20, 320, "#DAD3F7"); rect(1000, CG + 16, 20, 650, "#DAD3F7");
    if (!dark) [400, 620, 860].forEach((x) => { rect(x - 40, CG + 34, 80, 10, C.yelL, 5); rect(x - 40, CG + 354, 80, 10, C.yelL, 5); });
    poly([[150, CG + 40], [300, CG + 6], [300, CG], [150, CG]], "#3A3560");
    car(480, CG + 220, C.coral, C.coralS, 1, 1.15); car(740, CG + 220, C.mint, C.mintS, 1, 1.15); if (!flood) { car(420, CG + 640, C.yel, C.yelS, 1, 1.15); } else car(420, CG + 640 - Math.max(0, flood * 210 - 30), C.yel, C.yelS, 1, 1.15);
    rect(640, CG + 372, 330, 268, dark ? "#2B2860" : "#F6C16C", 8); rect(640, CG + 372, 330, 40, C.coral, 8); text("ELECTRICAL ROOM", 826, CG + 402, 28, "#FFF");
  }
  function ask(t) {
    const one = at("vo07", 7), twoA = at("vo07", 11), three = at("vo07", 16);
    sky(["#2E63C9", "#4078DA", "#5A93EA", "#7CB2F5"], 300, 860, [980, 720, 440], t, 0); cloud(180 + t * 5, 610, 0.8, "#A9CDFA"); block(t); fuse(805, CG + 640, 1, t);
    rect(196, CG - 250, 12, 250, "#2B2F66"); rect(196, CG - 262, 70, 16, "#2B2F66", 6); circ(258, CG - 240, 14, C.yel);     bird("hornbill", 96, CG + 8, { t, s: 1.05, look: t > three ? [0.6, 0.9] : t > twoA ? [0.6, 0.7] : [0.7, 0.2], open: talk(t, at("vo07", 0), fin("vo07")), w: 2.6 });
    if (t > one - 0.1) { const q = pop(t, one, 0.6), y = CG - 96 * q; g.save(); g.globalAlpha = (t > twoA ? 0.35 : 0.72) * clamp(q); water(y, t, SKYC, { x1: 346, y1: CG, amp: 7 }); g.setLineDash([18, 14]); line([[-20, y - 4], [346, y - 4]], "#FFF", 8); g.setLineDash([]); g.restore(); }
    const ring = (x, y, rx, ry, a, b) => { const k = pop(t, a); if (k <= 0) return; g.save(); g.globalAlpha = t > b ? 0.35 : 1; g.beginPath(); g.ellipse(x, y, rx * k, ry * k, 0, 0, TAU); g.lineWidth = 13; g.strokeStyle = C.yel; g.stroke(); g.restore(); };
    ring(620, CG + 130, 330, 120, twoA + 0.2, three); ring(805, CG + 520, 210, 170, three + 0.2, 99);
    [[one, 250, CG - 96, 1], [twoA, 330, CG + 60, 2], [three, 640, CG + 395, 3]].forEach(([a, x, y, n]) => at2(x, y, () => { circ(0, 6, 42, C.coralS); circ(0, 0, 42, C.coral); text(String(n), 0, 19, 54, "#FFF"); }, { s: pop(t, a) }));
    if (t < one - 0.1) two(t, at("vo07", 0) - 0.1, "BEFORE YOU BUY", at("vo07", 4), "ASK 3 THINGS", C.yel, 136, "#152A66"); else if (t < twoA - 0.1) two(t, one - 0.1, "HAS THIS STREET", at("vo07", 10), "FLOODED?", C.yel, 146, "#152A66"); else if (t < three - 0.1) two(t, twoA - 0.1, "IS THE CAR PARK", at("vo07", 15), "UNDERGROUND?", C.yel, 132, "#152A66"); else two(t, three - 0.1, "WHERE’S THE", at("vo07", 19), "ELECTRICAL ROOM?", C.yel, 112, "#152A66");
  }
  function lights(t) {
    const a = at("vo08", 2), b = at("vo08", 5), e = fin("vo08"), fl = pr(t, a - 0.5, 1.5, E.io), off = b - 0.1, dk = pr(t, off, 0.5);
    sky(dk > 0.5 ? ["#0D0B2A", "#131038", "#1A1648", "#221D59"] : ["#231C66", "#33298A", "#4839AA", "#6350C6"], 300, 860, [980, 720, 440], t, 46); block(t, { lights: (f, i) => t < off + 0.08 + (f * 4 + i) * 0.045, flood: fl, dark: dk > 0.5 }); fuse(805, CG + 640, 1, t, { on: t < off, shock: t > a ? 1 : 0 });
    clip(() => box(290, CG + 350, 712, 290), () => { const y = CG + 640 - fl * 226; if (fl > 0) { g.save(); g.globalAlpha = 0.5; water(y, t, "#2596E0", { y1: CG + 640, amp: 9 }); g.restore(); [360, 560, 955].forEach((x, i) => drop(x, y + 70 + Math.sin(t * 3 + i) * 10, 0.85, { t: t + i, open: 0.8, look: [i === 2 ? -0.8 : 0.8, 0] })); g.save(); g.globalAlpha = 0.3; water(y + 80, t + 1, SKYC, { y1: CG + 640, amp: 9 }); g.restore(); } });
    if (t > a && t < off + 0.4) for (let i = 0; i < 8; i++) { const q = ((t * 3 + i / 8) % 1), r = 90 + q * 70, an = i * 0.8; line([[805 + Math.cos(an) * r, CG + 530 + Math.sin(an) * r], [805 + Math.cos(an) * (r + 34), CG + 530 + Math.sin(an) * (r + 34)]], C.yel, 8); }
    if (dk > 0.5) { const bl = t % 2.1 < 0.13; [-22, 22].forEach((d) => bl ? rect(104 + d - 15, CG - 126, 30, 6, C.cream) : (circ(104 + d, CG - 124, 18, C.cream), circ(107 + d, CG - 124, 9, C.ink))); } else bird("hornbill", 96, CG + 8, { t, s: 1.05, look: [0.6, 0.9], shock: t > a ? 1 : 0 });
    if (t < at("vo09", 0) - 0.1) two(t, at("vo08", 0) - 0.1, "IF THAT ONE FLOODS", b, "LIGHTS OUT", C.yel, 150, "#0A0822"); else follow(t, "vo09", "#0A0822", 1420);
  }

  const c0 = (v, d = 0.4) => at(v, 0) - d;
  run([[wave, 0], [outside, c0("vo02"), "out", small(540, 1450, 70)], [inside, at("vo02", 6) - 0.45, "in", small(540, 1430, 380)], [drill, c0("vo03"), "out", small(560, 1180, 60)], [eleven, c0("vo04"), "in", small(700, 990, 80)], [slide, c0("vo05"), "in", small(540, 1040, 100)], [pools, at("vo05", 10) - 0.45, "in", small(540, 1010, 90)], [reach, c0("vo06"), "out", small(930, 860, 70)], [ask, c0("vo07"), "in", small(850, 822, 50)], [lights, c0("vo08"), "in", small(805, 1430, 90)]]);
})();
