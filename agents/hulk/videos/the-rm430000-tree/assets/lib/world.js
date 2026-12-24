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

  // ===================== THIS TREE COST RM430,000 =====================
  // the bill -> birthday, and a new neighbour -> the detour -> 17.5 hectares, 1 tree = 0.1 ha -> what was saved -> what sleeps under your view -> the map -> your window
  const SKY = ["#0C4A4E", "#12635F", "#1C7E70", "#3BA583", "#8FD19A"], SOIL = ["#5A3A2E", "#472C27", "#331E20"], TREES = 175, LEFT = 94; // 17.5 ha and about 9.4 ha
  const jel = (x, G, s, { t = 0, look = [0, 0], shock = 0, lid = 0, mouth = "smile", r = 0, hat = null, c = "#4CE0A0", cs = "#1FA87C" } = {}) => at2(x, G, () => {
    poly([[-120, 0], [-58, -70], [-50, 0]], "#93683F"); poly([[120, 0], [58, -70], [50, 0]], "#7D5633"); poly([[-66, 0], [66, 0], [44, -350], [-44, -350]], "#BE9068"); poly([[24, 0], [66, 0], [44, -350], [18, -350]], "#93683F"); [[-40, -40, 34], [-14, -90, 26], [-34, -300, 30], [4, -320, 22], [14, -50, 24]].forEach(([a, b, h]) => line([[a, b], [a + 2, b + h]], "#93683F", 6));
    line([[-20, -330], [-90, -400]], "#93683F", 26); line([[20, -330], [90, -400]], "#7D5633", 26); const sw = Math.sin(t * 1.4) * 5; [[-150, -396, 74, cs], [150, -398, 74, cs], [-60, -386, 78, cs], [66, -386, 78, cs], [-100, -446, 78, c], [98, -450, 80, c], [0, -430, 86, c], [-42, -494, 74, c], [48, -498, 72, c]].forEach(([a, b, q, k]) => circ(a + sw * (b < -430 ? 1 : 0.4), b, q, k)); [[-110, -470, 15], [30, -520, 17], [90, -470, 11]].forEach(([a, b, q]) => circ(a + sw, b, q, "rgba(255,255,255,.28)"));
    if (hat) at2(-6 + sw, -556, hat); const b = { look, shock, lid, blink: t % 3 < 0.12 ? 1 : 0 }; eye(-24, -216, 21, b, "#BE9068"); eye(26, -216, 21, b, "#BE9068"); [[-24, -0.18], [26, 0.18]].forEach(([d, q]) => at2(d, -250 - shock * 8, () => rect(-20, -6, 40, 12, "#E9F5D8", 6), { r: q })); // mossy brows and beard
    g.beginPath(); g.moveTo(-34, -186); g.quadraticCurveTo(0, -196, 36, -186); g.quadraticCurveTo(38, -128, 2, -104); g.quadraticCurveTo(-34, -128, -34, -186); fill("#E9F5D8"); mouth === "o" ? ell(1, -160, 9, 12, C.ink) : (g.beginPath(), mouth === "sad" ? g.arc(1, -146, 13, Math.PI + 0.2, -0.2) : g.arc(1, -168, 13, 0.1, Math.PI - 0.1), g.lineWidth = 7, g.lineCap = "round", g.strokeStyle = C.ink, g.stroke());
  }, { s, r });
  const stump = (x, y, s) => at2(x, y, () => { rect(-22, -30, 44, 30, "#8A4B2D", 5); ell(0, -30, 22, 9, "#E9C08E"); ell(0, -30, 12, 5, "#C98F5A"); }, { s });
  const pile = (x, G, n) => { for (let i = 0; i < n; i++) { const r = Math.floor((Math.sqrt(8 * i + 1) - 1) / 2), c = i - (r * (r + 1)) / 2; coin(x + (c - r / 2) * 1 * 0 + ((i * 37) % 9 - 4) * (34 - Math.floor(i / 9) * 5), G - 18 - Math.floor(i / 9) * 24, 27, (i % 5) * 0.25); } };
  const party = () => { poly([[-34, 12], [34, 12], [0, -70]], C.coral); poly([[-22, -18], [22, -18], [15, -34], [-15, -34]], C.yel); circ(0, -74, 13, C.cream); };

  function bill(t) {
    const G = 1060, w = at("vo01", 3); sky(SKY, 540, 1060, [1050, 800, 560, 340], t, 0); cloud(150 + t * 8, 620, 0.8, "#4DB08F"); cloud(950 - t * 8, 760, 0.7, "#6CC29A");
    [[90, 1], [230, 0.8], [900, 1.1], [1020, 0.8]].forEach(([x, s], i) => tree(x, G, s, "#2F9C7E", "#22806B", { sway: Math.sin(t * 1.6 + i) * 0.03 })); ground(G, [C.mint, C.mintS, ...SOIL], t, { seed: 2 });
    jel(520, G, 0.94, { t, look: [0.9, 0.1], shock: 0.5 * hit(t, 0.3, 1.4), mouth: t > w ? "o" : "smile" });
    at2(726, 690, () => { line([[-40, -34], [0, 30]], C.cream, 6); at2(0, 30, () => { poly([[0, -10], [70, 34], [70, 236], [-70, 236], [-70, 34]], "#FFF6E3"); circ(0, 26, 12, "#1C7E70"); text("1 TREE", 0, 106, 38, C.ink); for (let i = 0; i < 13; i++) rect(-50 + i * 8, 126, [5, 3, 6, 2][i % 4], 58, C.ink); text("NO REFUND", 0, 220, 24, C.coralS); }, { r: Math.sin(t * 3.2) * 0.1 + 0.4 * hit(t, 0.1, 1.2) * Math.sin(t * 14) }); });
    pile(540, G + 8, Math.min(26, Math.floor(6 + t * 9))); for (let i = 0; i < 20; i++) { const q = (t * 0.85 + rnd(i * 3)) % 1, x = 130 + rnd(i * 7) * 820; if (Math.abs(x - 500) < 130 || Math.abs(x - 740) < 90) continue; coin(x, lerp(540, G - 10, q * q), 24, t * 7 + i); }
    bird("hornbill", 170, G + 6, { t, s: 1.12, look: [0.8, -0.5], shock: 1, open: 0.7, w: 3 + Math.sin(t * 9) * 0.3 }); bird("goose", 930, G + 6, { t, s: 1.05, f: -1, look: [0.8, -0.4], shock: t > w ? 1 : 0 });
    big("THIS TREE COST", 350, 92, C.cream, "#07302F"); big("RM430,000", 478, 150, C.yel, "#07302F", { k: 1 + 0.1 * hit(t, w, 0.5) });
  }

  function neighbour(t) {
    const G = 1060, n = at("vo02", 7), up = pr(t, at("vo02", 10), 1.7, E.io), m = pr(t, n - 0.1, 0.6, E.io), X = lerp(540, 350, m), shy = pr(t, at("vo02", 13), 0.6);
    sky(["#1C5F8C", "#2A7CAB", "#46A0C6", "#7AC6DC", "#C8EBE4"], 540, 1060, [1050, 800, 560, 340], t, 0); cloud(180 + t * 6, 640, 0.8, "#A5DCE6"); cloud(880 - t * 6, 720, 0.8, "#A5DCE6"); [[70, 0.9], [980, 1], [880, 0.7]].forEach(([x, s]) => tree(x, G, s));
    if (up > 0) clip(() => box(-60, -60, W + 120, G + 64), () => { const y = G + 560 * (1 - up); kltower(760, y, { s: 0.74, face: { look: [-0.9, 0.2] }, t }); if (up < 1) for (let i = 0; i < 9; i++) { const u = (t * 2 + i / 9) % 1; circ(760 + (i - 4) * 24, G - u * 60, 12 + 24 * u, `rgba(190,150,120,${0.7 * (1 - u)})`); } });
    ground(G, [C.mint, C.mintS, ...SOIL], t, { seed: 4 }); jel(X, G, 0.84, { t, r: -0.09 * shy, look: [0.9 * m, -0.1], shock: shy, mouth: shy > 0.5 ? "o" : "smile", hat: party });
    const c = 1 - m; if (c > 0) { at2(830, G, () => { rect(-100, -96, 200, 96, C.coral, 12); rect(-100, -96, 200, 30, C.cream, 12); for (let i = 0; i < 5; i++) circ(-80 + i * 40, -66, 14, C.cream); ["1", "0", "0"].forEach((s, i) => { text(s, -56 + i * 56, -110, 74, C.yel); ell(-56 + i * 56, -184, 8, 14 + Math.sin(t * 15 + i) * 3, "#FF9A3C"); }); }, { s: c }); bird("hornbill", 200 - 200 * m, G + 6, { t, s: 0.95, top: () => at2(0, 0, party, { s: 0.7 }), open: 0.7, look: [0.8, -0.4], w: 3 }); for (let i = 0; i < 22; i++) { const q = (t * 0.45 + rnd(i)) % 1; at2(60 + rnd(i * 3) * 960 + Math.sin(q * 9 + i) * 20, lerp(520, G, q), () => rect(-8, -5, 16, 10, [C.coral, C.yel, "#9C7BFF", C.cream][i % 4]), { r: t * 4 + i, a: c }); } }
    bird("owl", lerp(1200, 975, m), G + 6, { t, s: 0.92, f: -1, top: helmet(), look: [0.8, -0.6], w: 2.5 });
    if (t < n - 0.1) two(t, at("vo02", 1) - 0.1, "A JELUTONG TREE", at("vo02", 3), "ABOUT 100 YEARS OLD", C.yel, 104, "#0C3A58"); else two(t, n - 0.1, "1990s: KL TOWER", at("vo02", 13), "COMES UP NEXT DOOR", C.yel, 104, "#0C3A58");
  }

  function around(t) {
    const G = 1060, a = at("vo03", 1), p = at("vo03", 6), k = pr(t, a - 0.1, p - a + 0.1, E.io), X = lerp(150, 880, k), mv = k > 0.02 && k < 0.98 ? 1 : 0, coins = pr(t, p, 2.2, E.lin);
    sky(SKY, 540, 1060, [1050, 800, 560, 340], t, 0); cloud(870 - t * 4, 640, 0.8, "#6CC29A"); [[60, 0.9], [1030, 0.9]].forEach(([x, s]) => tree(x, G, s, "#2F9C7E", "#22806B"));
    kltower(X, G - 30 * Math.sin(k * Math.PI), { s: 0.72, legs: mv ? 1 : 1 - pr(t, p - 0.1, 0.4), step: t * 12, r: mv * Math.sin(t * 6) * 0.045, face: { look: [k < 0.5 ? 0.8 : -0.8, 0.6], lid: 0.15 }, t });
    ground(G, [C.mint, C.mintS, ...SOIL], t, { seed: 6 }); jel(540, G, 0.82, { t, lid: 1, mouth: "smile", r: Math.sin(t * 1.5) * 0.01 }); zzz(670, 660, t);
    for (let i = 0; i < 6; i++) { const x = 360 + i * 72; rect(x - 7, G - 84, 14, 90, C.yelS, 5); circ(x, G - 88, 12, C.yel); if (i < 5) { g.beginPath(); g.moveTo(x, G - 66); g.quadraticCurveTo(x + 36, G - 30, x + 72, G - 66); g.lineWidth = 11; g.strokeStyle = C.coral; g.stroke(); } }
    if (coins > 0) pile(250, G + 8, Math.floor(coins * 34)); if (coins > 0 && coins < 1) for (let i = 0; i < 6; i++) { const q = (t * 1.6 + i / 6) % 1; coin(250 + (rnd(i) - 0.5) * 150, lerp(620, G - 40, q * q), 24, t * 8 + i); }
    bird("owl", 110, G + 6, { t, s: 0.95, top: helmet(), look: [0.8, coins > 0 ? 0.2 : -0.4], open: talk(t, at("vo03", 0), at("vo03", 5)), lid: coins > 0.3 ? 0.35 : 0, w: k < 1 ? 3.2 + Math.sin(t * 8) * 0.4 : 1.9 });
    if (t < p - 0.1) two(t, a - 0.1, "SO THE BUILDERS", at("vo03", 3), "WORKED AROUND IT", C.yel, 112, "#07302F"); else two(t, p - 0.1, "RM430,000 EXTRA", at("vo03", 12), "TO SAVE 1 TREE", C.yel, 138, "#07302F");
  }

  // 175 trees, each one 0.1 hectare. 81 of them go
  const CO = 16, CW = 52, CH = 44, order = [...Array(TREES)].map((_, i) => i).sort((a, b) => (b % CO) * 0.62 + rnd(b * 3 + 4) * 9 - ((a % CO) * 0.62 + rnd(a * 3 + 4) * 9)), rank = []; order.forEach((id, i) => (rank[id] = i));
  function forest(t) {
    const g0 = at("vo04", 9), a = at("vo04", 16), z = fin("vo04") + 0.1, gone = Math.round(pr(t, a - 0.1, z - a, E.io) * (TREES - LEFT)), ha = (TREES - gone) / 10;
    sky(["#12304F", "#184363", "#205A78", "#2C7689"], 540, 840, [900, 680, 460], t, 40); rect(86, 572, 908, 526, "#07302F", 40); rect(86, 560, 908, 526, "#23957A", 40); rect(100, 574, 880, 498, "#2BA886", 30);
    for (let i = 0; i < TREES; i++) { const c = i % CO, r = Math.floor(i / CO), x = 150 + c * CW + (r % 2) * 10, y = 632 + r * 42, k = pop(t, c0("vo04") + 0.2 + (c + r) * 0.03, 0.3), out = rank[i] < gone; if (k <= 0) continue; if (!out) tree(x, y, 0.36 * k, i % 3 ? C.mint : "#7BEFC0", C.mintS, { sway: Math.sin(t * 2 + i) * 0.05 }); else if (i % 3 === 0) { rect(x - 15, y - 44, 30, 44, ["#8C95D8", "#C9A0D8", "#F0A8A0"][i % 5 % 3], 3); for (let j = 0; j < 6; j++) rect(x - 10 + (j % 2) * 12, y - 39 + Math.floor(j / 2) * 13, 7, 8, "#2B2F73", 1); } else stump(x, y, 0.5); }
    kltower(890, 760, { s: 0.28 * pop(t, a - 0.1, 0.4) });
    g.beginPath(); g.ellipse(540, 2010, 860, 420, 0, 0, TAU); fill("#1C6E63"); g.beginPath(); g.ellipse(540, 2040, 860, 420, 0, 0, TAU); fill("#165A53"); bird("hornbill", 300, 1660, { t, s: 1.7, look: [0.5, -1], shock: t > a + 0.4 ? 1 : 0, open: t > a + 0.4 ? 0.6 : 0 }); bird("goose", 800, 1668, { t, s: 1.6, f: -1, look: [0.5, -1], shock: t > a + 0.4 ? 1 : 0 });
    if (t < g0 - 0.2) two(t, at("vo04", 1) - 0.1, "NOW LOOK AT", at("vo04", 4), "ITS FOREST", C.yel, 146, "#0A2238"); else if (t < a - 0.15) two(t, g0 - 0.2, "FIRST PROTECTED AT", at("vo04", 14) - 0.05, "17.5 HECTARES", C.yel, 138, "#0A2238"); else { big("TODAY", 350, 92, C.cream, "#0A2238"); big(gone < TREES - LEFT ? `${ha.toFixed(1)} HECTARES` : "ABOUT 9 HECTARES", 484, 130, C.yel, "#0A2238", { k: 1 + 0.08 * hit(t, z, 0.4) }); }
    note("1 tree here = 0.1 hectare", 1262, 540, pr(t, g0, 0.3));
  }

  function saved(t) {
    const G = 1060, h = at("vo05", 3), look = pr(t, h, 0.4); sky(["#12304F", "#184363", "#205A78", "#2C7689", "#4FA0A0"], 540, 1060, [1050, 800, 560, 340], t, 50);
    [[60, 1.2], [160, 0.9], [262, 1.1], [360, 0.8], [720, 0.8], [815, 1.1], [915, 0.9], [1020, 1.2]].forEach(([x, s], i) => { const f = i > 3 ? pr(t, h - 0.1 + (i - 4) * 0.14, 0.6, E.in) : 0; if (f >= 1) stump(x, G + 2, s * 1.1); else at2(x, G, () => tree(0, 0, s, "#2F9C7E", "#22806B"), { r: f * 1.5, a: 1 - pr(f, 0.8, 0.2) }); });
    ground(G, [C.mint, C.mintS, ...SOIL], t, { seed: 7 }); g.save(); g.globalAlpha = 0.14 * (1 - look * 0.6); poly([[430, 0], [650, 0], [800, G], [280, G]], C.yelL); g.restore();
    jel(540, G, 0.94, { t, look: [0.95 * look, 0], mouth: look > 0.5 ? "sad" : "smile", lid: 0 }); at2(540, G - 56, () => { poly([[-22, -34], [0, 0], [-30, 0]], C.coral); poly([[22, -34], [0, 0], [30, 0]], C.coral); circ(0, 16, 32, C.yelS); circ(0, 13, 27, C.yel); text("1", 0, 26, 36, C.ink); }, { s: pop(t, at("vo05", 2), 0.35) });
    if (t < h - 0.1) two(t, at("vo05", 0) - 0.1, "ONE TREE", at("vo05", 2) - 0.05, "SAVED", C.yel, 150, "#0A2238"); else two(t, h - 0.1, "NEARLY HALF ITS", at("vo05", 6) - 0.05, "FOREST GONE", C.coralL, 136, "#0A2238");
  }

  function under(t) {
    const G = 1000, a = at("vo06", 5), m = at("vo06", 10), l = at("vo06", 14), rv = pr(t, l - 0.1, 0.7, E.io), wake = pr(t, at("vo06", 17), 0.35);
    sky(["#F2786F", "#F78F74", "#FBA77B", "#FFC088", "#FFE0A3"], 700, 1000, [980, 740, 500, 300], t, 0); cloud(620 + t * 3, 610, 0.8, "#FFE3C2"); [[470, 1.5], [570, 2], [690, 1.6], [800, 2.2], [920, 1.7], [1030, 2]].forEach(([x, s], i) => tree(x, G + 2, s, i % 2 ? C.mint : "#7BEFC0", C.mintS, { sway: Math.sin(t * 1.5 + i) * 0.03 }));
    ground(G, [C.mint, C.mintS, ...SOIL], t, { seed: 5, junk: 0 }); if (rv < 1) { vase(880, 1390, 1); ant(620, 1520, t); snail(480, 1690, 0.9, "rgba(255,214,190,.45)"); } bone(140, 1420, 0.9, 0.5, "rgba(255,236,214,.6)"); gem(130, 1690, 0.9, C.mint, C.mintS);
    condo(130, G, 330, 11, { fh: 40, c: "#7C60C9", cs: "#5B40AE", cols: 5 }); rect(280, 798, 180, 16, "#5B40AE", 6); bird("goose", 372, 800, { t, s: 0.95, look: [0.9, t > l ? 0.9 : 0.1], lid: t > l ? 0 : 0.3, shock: wake, w: 2.4 }); at2(440, 724, () => { rect(-17, -16, 34, 28, C.cream, 6); circ(20, -2, 9, C.cream); circ(20, -2, 5, "#F78F74"); for (let i = 0; i < 2; i++) line([[-6 + i * 12, -24], [-3 + i * 12 + Math.sin(t * 4) * 4, -42]], "rgba(255,255,255,.7)", 4); }); for (let i = 0; i < 6; i++) rect(284 + i * 33, 764, 7, 38, C.cream); rect(280, 758, 180, 9, C.cream, 4);
    at2(560, 640, () => { poly([[-120, 0], [-84, -42], [128, -42], [128, 42], [-84, 42]], C.cream); circ(-84, 0, 9, "#F78F74"); text("+ extra", 26, 17, 48, C.coralS); }, { s: pop(t, a) * (1 - pr(t, m, 0.25)), r: -0.06 });
    if (t > m) { const q = pr(t, m, 0.4, E.back), px = lerp(500, 880, pr(t, m + 0.2, 1.2, E.io)), py = lerp(840, 1540, rv); at2(rv > 0 ? lerp(px, 960, rv) : px, py, () => { line([[56, 56], [108, 108]], C.ink, 24); circ(0, 0, 70, "rgba(235,250,255,.5)"); g.beginPath(); g.arc(0, 0, 70, 0, TAU); g.lineWidth = 16; g.strokeStyle = C.ink; g.stroke(); line([[-34, -22], [-14, -40]], "#FFF", 9); }, { s: q * (1 - pr(t, l + 0.5, 0.3)) }); }
    if (rv > 0) { clip(() => { g.beginPath(); g.ellipse(560, 1480, 440 * rv, 250 * rv, 0, 0, TAU); }, () => { rect(0, 1100, 1100, 800, "#1E1016"); at2(290, 1500, () => guy(0, 0, 290, 540, { t: 1, face: { lid: 1 - wake, look: [0.1, -0.6], shock: 0 }, mouth: "smile", c: "#6CA8F0", cs: "#3F76CC", lit: 0 }), { r: Math.PI / 2 + Math.sin(t * 2) * 0.008 }); }); g.beginPath(); g.ellipse(560, 1480, 440 * rv, 250 * rv, 0, 0, TAU); g.lineWidth = 12; g.strokeStyle = C.yel; g.stroke(); if (wake < 0.5) zzz(760, 1400, t); }
    if (t < l - 0.15) two(t, at("vo06", 2) - 0.1, "PAYING EXTRA FOR", at("vo06", 7), "A GREEN VIEW?", C.cream, 140, "#8F1E4D"); else two(t, l - 0.1, "CHECK THE LAND", at("vo06", 17), "UNDER THE TREES", C.cream, 124, "#8F1E4D");
  }

  function map(t) {
    const m = at("vo07", 3), p = at("vo07", 8), n = at("vo07", 13), d = at("vo07", 17), op = pr(t, c0("vo07") + 0.25, 0.8, E.out), Z = { P: "#5FD6A0", H: "#FFC95C", S: "#7FA8FF", M: "#FF9A8C" };
    rect(-60, -60, W + 120, H + 120, "#5B3A8E"); [[1000, "#6A47A2"], [760, "#7B57B6"], [540, "#8E6BCA"]].forEach(([r, c]) => circ(540, 830, r, c));
    const cells = [[0, 0, 2, 1, "P"], [2, 0, 1, 1, "H"], [3, 0, 2, 1, "S"], [5, 0, 1, 2, "H"], [0, 1, 1, 2, "H"], [1, 1, 1, 1, "S"], [2, 1, 1, 1, "H"], [3, 1, 2, 1, "M"], [1, 2, 2, 1, "P"], [3, 2, 1, 1, "H"], [4, 2, 2, 1, "S"]];
    at2(540, 810, () => { for (let f = 0; f < 6; f++) { const x = (f - 3) * 146 * op, w = 146 * op; rect(x, -240 + (f % 2) * 8, w + 1, 480, f % 2 ? "#F1E6CF" : C.cream); } clip(() => box(-438 * op, -236, 876 * op, 476), () => at2(0, 0, () => { cells.forEach(([c, r, w, h, z]) => rect(-424 + c * 142, -222 + r * 150, w * 142 - 10, h * 150 - 10, Z[z], 10)); line([[-424, 100], [-200, 60], [60, 90], [430, 40]].map(([x, y]) => [x, y - 24]), "#6EC6F5", 16); for (let f = 1; f < 6; f++) rect(-438 + f * 146, -240, 3, 486, "rgba(90,58,142,.25)"); }, { sx: op, sy: 1 })); });
    // you, and the plot next door
    const yx = 540 - 424 + 2 * 142 + 66, yy = 810 - 222 + 150 + 70, nx = 540 - 424 + 3 * 142 + 137; at2(yx, yy, () => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-52, -58, -46, -116, 0, -118); g.bezierCurveTo(46, -116, 52, -58, 0, 0); fill(C.coral); circ(0, -72, 24, C.cream); }, { s: pop(t, p + 0.2, 0.4) }); tag("YOU", yx, yy + 34, 34, C.ink, C.cream, { s: pop(t, p + 0.3) });
    if (op >= 1) for (let i = 0; i < 9; i++) tree(nx - 108 + (i % 5) * 54 - (i > 4 ? -27 : 0), yy - 2 + (i > 4 ? 56 : 0), 0.42 * (1 - pr(t, d - 0.25, 0.2)) + 0.001, C.mint, C.mintS); // green today, but the plan says something else
    if (t > n - 0.2) { const q = 0.5 + 0.5 * Math.sin(t * 9); box(nx - 141, yy - 74, 282, 148, 12); g.lineWidth = 9 + 5 * q; g.strokeStyle = C.coral; g.stroke(); text("?", nx, yy + 38, 110, "#FFF", { sh: "#8F1E4D" }); } const up = pop(t, d - 0.1, 0.5); if (up > 0) { rect(nx - 134, yy - 68, 268, 136, Z.M, 8); at2(nx, yy + 60, () => guy(0, 0, 150, 250, { t, c: "#6CA8F0", cs: "#3F76CC", face: { look: [-0.9, 0.2] } }), { sx: 1, sy: up }); }
    [["Park", Z.P], ["Homes", Z.H], ["Shops, offices", Z.S], ["Mixed", Z.M]].forEach(([s, c], i) => { const x = 170 + (i % 2) * 350, y = 1345 + Math.floor(i / 2) * 66; rect(x, y - 30, 42, 42, c, 8); text(s, x + 58, y + 4, 38, C.cream, { al: "left" }); });
    rect(-60, 1790, W + 120, 400, "#3F2768"); rect(-60, 1790, W + 120, 22, "#52358A"); bird("hornbill", 230, 1796, { t, s: 1.5, look: [0.6, -1], open: talk(t, at("vo07", 0), fin("vo07")), w: 2.8 }); bird("owl", 830, 1796, { t, s: 1.5, f: -1, look: [0.5, -1], shock: t > d ? 1 : 0 });
    if (t < n - 0.3) two(t, m - 0.3, "KL HAS A PUBLIC MAP", p, "LOCAL PLAN 2040", C.yel, 128, "#33205A"); else two(t, n - 0.25, "IT SHOWS WHAT CAN", at("vo07", 15), "BE BUILT NEXT DOOR", C.yel, 108, "#33205A"); note("Drawing only, not the real map. The real one is from DBKL", 1262, 540, pr(t, p, 0.3));
  }

  function pane(t) {
    const a = at("vo08", 1), e = fin("vo08"), up = pr(t, at("vo08", 3) - 0.1, 0.5, E.back), sp = t > at("vo08", 3) + 0.15;
    rect(-60, -60, W + 120, H + 120, "#5A2F6E"); circ(540, 800, 900, "#663879"); circ(540, 800, 640, "#744286"); rect(-60, 1500, W + 120, 600, "#8A4B2D"); rect(-60, 1500, W + 120, 24, "#A85C2A"); for (let i = 0; i < 6; i++) rect(-60, 1580 + i * 74, W + 120, 5, "#7A3E1C"); ell(540, 1800, 440, 86, "#C94F7C"); ell(540, 1800, 370, 66, "#E56C92");
    rect(150, 556, 780, 500, "#FFF6E3", 14); clip(() => box(172, 578, 736, 456, 6), () => { rect(172, 578, 736, 456, "#8FDCF0"); circ(540, 1040, 420, "#B4ECF2"); cloud(330 + t % 60 * 4, 660, 0.6, "#FFF"); for (let i = 0; i < 9; i++) tree(200 + i * 88, 1046, 1.7 + (i % 3) * 0.3, i % 2 ? C.mint : "#7BEFC0", C.mintS, { sway: Math.sin(t * 1.5 + i) * 0.03 }); if (up > 0) at2(540, 1046 + 440 * (1 - up), () => { guy(0, 0, 400, 424, { t, c: "#6CA8F0", cs: "#3F76CC", face: { look: [-0.2, 0.7] }, mouth: "smile" }); }); for (let i = 0; i < 8; i++) if (i < 3 || i > 5) tree(190 + i * 100, 1056, 1.05); });
    rect(530, 578, 20, 456, "#FFF6E3"); rect(172, 800, 736, 18, "#FFF6E3"); rect(130, 1046, 820, 30, "#E4D5C0", 8); [[104, 1], [976, -1]].forEach(([x, f]) => { g.beginPath(); g.moveTo(x - 60 * f, 530); g.lineTo(x + 90 * f, 530); g.quadraticCurveTo(x + 70 * f, 820, x - 10 * f, 1090); g.lineTo(x - 60 * f, 1090); g.closePath(); fill(C.coral); }); rect(30, 520, 1020, 20, C.yelS, 10);
    at2(320, 1790, () => { rect(-150, -300, 90, 290, C.mintS, 34); bird("goose", 10, -76, { t, s: 1.6, legs: false, look: [0.7, -0.9], shock: sp ? 1 : 0, open: sp ? 0.8 : 0 }); rect(-150, -120, 290, 112, C.mint, 30); rect(90, -170, 66, 164, C.mintS, 28); rect(-120, -14, 26, 34, "#5A2A1A"); rect(94, -14, 26, 34, "#5A2A1A"); }); if (sp) for (let i = 0; i < 9; i++) { const u = (t - at("vo08", 3) - 0.15) * 1.5; if (u < 1) circ(440 + u * (120 + rnd(i) * 260), 1510 - Math.sin(u * 2.6) * 120 * rnd(i * 3 + 1) + u * u * 180, 10, "#C98042"); } bird("hornbill", 860, 1800, { t, s: 1.45, f: -1, look: [0.6, -0.9], shock: sp ? 1 : 0 });
    if (t < at("vo09", 0) - 0.1) two(t, a - 0.1, "WHAT’S OUTSIDE", at("vo08", 3), "YOUR WINDOW?", C.yel, 140, "#33163F"); else follow(t, "vo09", "#33163F", 1294);
  }

  function c0(v, d = 0.4) { return at(v, 0) - d; }
  run([[bill, 0], [neighbour, c0("vo02"), "in", small(740, 850, 60)], [around, c0("vo03"), "in", small(350, 850, 50)], [forest, c0("vo04"), "out", small(540, 830, 50)], [saved, c0("vo05"), "in", small(410, 860, 50)], [under, c0("vo06"), "out", small(690, 900, 60)], [map, c0("vo07"), "in", small(620, 1480, 120)], [pane, c0("vo08", 0.35), "in", small(540 - 424 + 3 * 142 + 137, 760, 90)]]);
})();
