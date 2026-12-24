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

  // ===================== THEY MOVED THE TWIN TOWERS 60 METRES =====================
  // the giant hand -> it was a drawing -> the hidden cliff -> what if -> slide the plan -> 120 m down -> a condo upside down -> what is yours standing on
  const DUSK = ["#3A0F4F", "#6B1B6B", "#A62B78", "#DB4C76", "#FF8F7A"], SOIL = ["#4A1550", "#3B1044", "#2C0B36"], FLOORS = 35, DEEP = 120;
  console.assert(Math.abs(FLOORS * 3.4 - DEEP) < 2, "a 3.4 m floor, 35 times, is not 120 m");

  function hook(t) {
    const G = 1060, td = at("vo01", 5), s = 0.7, k = pr(t, 0.15, td - 0.35, E.io), x = lerp(330, 700, k), up = t < td ? 62 + 26 * Math.sin(k * Math.PI) - pr(t, td - 0.16, 0.16, E.in) * 62 : 0, sh = hit(t, td, 0.7), wob = t < td ? Math.sin(t * 9) * 0.03 : 0, off = pr(t, td + 0.55, 0.6, E.in);
    at2(0, Math.sin(t * 70) * 11 * sh, () => {
      sky(DUSK, 540, 1060, [1050, 800, 560, 340], t, 40); circ(540, 1050, 200, "#FFD98A"); cloud(170 + t * 8, 640, 0.8, "#8E2A78"); [[60, 150, 6], [190, 110, 8], [960, 140, 7], [1060, 90, 10]].forEach(([X, w, n], i) => condo(X, G, w, n, { c: "#7A2470", cs: "#5E1A60", on: "#FFC97F", off: "#4A1550", seed: i }));
      ground(G, [C.mint, C.mintS, ...SOIL], t, { seed: 1, junk: 2 });
      // where they stood
      rect(200, G - 6, 260, 26, "#2C0B36", 10); g.setLineDash([14, 11]); g.lineWidth = 6; g.strokeStyle = "rgba(255,246,227,.6)"; g.strokeRect(214, G - 300, 232, 294); g.setLineDash([]);
      const by = G - up, hy = by - 214 * s, hx = off * 760; at2(x + hx, hy, () => { rect(170, -78, 1100, 170, C.coral); rect(170, 40, 1100, 52, C.coralS); rect(-176, -92, 330, 52, "#E4DCF5", 26); rect(-186, -36, 340, 52, "#E4DCF5", 26); rect(-176, 20, 330, 52, "#E4DCF5", 26); rect(120, -104, 130, 204, "#FFF6E3", 60); rect(214, -96, 50, 204, C.cream, 12); });
      twin(x, by, { s, r: wob }); if (t < td) for (let i = 0; i < 7; i++) poly([[x - 128 + i * 42, by], [x - 98 + i * 42, by], [x - 116 + i * 42 + Math.sin(t * 9 + i) * 5, by + 26 + (i % 3) * 14]], "#4A1550");
      at2(x + hx, hy, () => { rect(-120, -30, 320, 66, "rgba(60,10,60,.25)", 33); rect(-120, -40, 330, 66, "#FFF6E3", 33); rect(120, -40, 100, 66, "#FFF6E3", 30); rect(-108, -30, 46, 40, "#FFE3D0", 18); });
      for (let i = 0; i < 16; i++) { const u = (t - td) * 1.5 - rnd(i) * 0.1; if (u > 0 && u < 1) circ(x + (i % 2 ? 1 : -1) * (120 + u * 190 * (0.4 + rnd(i * 3))), G - 14 - u * 80 * rnd(i * 5), 14 + 34 * u, `rgba(255,220,190,${0.7 * (1 - u)})`); }
      bird("goose", 100, G + 6, { t, s: 1, top: helmet(), look: [0.9, -0.6], shock: 1 - pr(t, td + 0.6, 0.3), open: 0.8 }); const hop = Math.sin(clamp((t - td + 0.2) / 0.5) * Math.PI) * 90; bird("owl", 960, G + 6 - hop, { t, s: 0.92, f: -1, look: [0.9, -0.4], shock: t < td + 0.7 ? 1 : 0, w: hop > 0 ? 4 : 1.8 });
      const rk = pr(t, td - 0.05, 0.4, E.out); if (rk > 0) { line([[330, G + 104], [330 + 370 * rk, G + 104]], C.yel, 9); [330, 330 + 370 * rk].forEach((X) => line([[X, G + 82], [X, G + 126]], C.yel, 9)); for (let i = 1; i < 6; i++) if (i / 6 < rk) line([[330 + i * 61.6, G + 94], [330 + i * 61.6, G + 114]], C.yel, 6); }
    });
    big("THEY MOVED", 350, 92, C.cream, "#2C0B36"); big("THE TWIN TOWERS", 474, 118, C.yel, "#5E1440"); const m = pop(t, td, 0.3); if (m > 0) at2(515, 1330, () => { rect(-170, -66, 340, 142, C.coralS, 34); rect(-170, -76, 340, 142, C.coral, 34); text("60 m", 0, 26, 96, "#FFF"); }, { s: m, r: -0.05 });
  }

  function desk(t) {
    const rx = at("vo02", 0), dr = at("vo02", 4), k = pr(t, dr, 1.1, E.io);
    sky(["#0F4C5E", "#14606F", "#1B7681", "#279093"], 540, 860, [900, 660, 440], t, 0); at2(140, 560, () => { line([[0, 560], [0, 0], [120, -40]], "#0B3A48", 16); poly([[90, -70], [180, -34], [170, 40], [60, 0]], C.coral); }); g.save(); g.globalAlpha = 0.16; poly([[215, 575], [330, 610], [700, 1090], [190, 1090]], C.yelL); g.restore();
    rect(-60, 1080, W + 120, 34, "#C98042"); rect(-60, 1114, W + 120, 900, "#8A4B2D"); [["PLAN A", 0], ["PLAN B", 1], ["PLAN C", 2], ["SNACKS", 3]].forEach(([s, i]) => { const x = 60 + (i % 2) * 490, y = 1250 + Math.floor(i / 2) * 220, o = i === 3 ? pr(t, rx + 0.9, 0.5, E.back) * 26 : 0; rect(x, y, 470, 196, "#6E3920", 14); if (o) { ell(x + 170, y + 20, 60, 40, "#F0A860"); ell(x + 300, y + 16, 52, 34, C.coral); } rect(x + 8, y + 8 + o, 454, 180 - o * 0.5, "#A35A34", 12); rect(x + 145, y + 60 + o, 180, 60, C.cream, 8); text(s, x + 235, y + 102 + o, 38, "#6E3920"); });
    // the paper
    rect(372, 520, 336, 568, "rgba(5,30,40,.4)", 10); rect(366, 512, 336, 566, C.cream, 8); rect(384, 530, 300, 530, "#2B5FBE", 4); for (let i = 1; i < 10; i++) { if (i < 6) line([[384 + i * 50, 532], [384 + i * 50, 1058]], "rgba(255,255,255,.14)", 2); line([[386, 530 + i * 53], [682, 530 + i * 53]], "rgba(255,255,255,.14)", 2); }
    clip(() => box(384, 530 + 530 * (1 - k), 300, 530 * k), () => twin(534, 1010, { s: 0.66, plan: "#E6F6FF" })); line([[400, 1010], [668, 1010]], "#E6F6FF", 5); [[366, 512], [686, 512]].forEach(([x, y]) => { circ(x + 8, y + 10, 14, C.coral); });
    if (k > 0 && k < 1) at2(534 + Math.sin(t * 22) * 110, 530 + 530 * (1 - k), () => { poly([[0, 0], [22, -34], [130, -150], [156, -128], [48, -12]], C.yel); poly([[0, 0], [22, -34], [48, -12]], C.cream); poly([[0, 0], [9, -13], [18, -5]], C.ink); }, { r: 1.35 * k });
    bird("owl", 170, 1090, { t, s: 1.45, look: [0.8, -0.2], open: talk(t, rx, fin("vo02")), w: 2.4 + 0.5 * Math.sin(t * 5) }); bird("goose", 890, 1090, { t, s: 1.4, f: -1, top: helmet(), look: [0.7, -0.2], lid: t > rx + 0.4 ? 0.3 : 0, shock: t < rx + 0.3 ? 1 : 0 }); const sw = pr(t, rx + 0.3, 0.9, E.in); if (sw < 1) at2(862 - sw * 20, 790 + sw * 150, () => drop(0, 0, 0.3, { t }));
    if (t < dr - 0.15) two(t, rx - 0.1, "RELAX.", at("vo02", 1), "NOBODY LIFTED IT", C.yel, 116, "#0B2F38"); else two(t, dr - 0.1, "THEY WERE STILL", at("vo02", 8), "A DRAWING", C.yel, 150, "#0B2F38");
  }

  // the ground under both sites: decayed limestone to the left of x = 540, soft rock to the right. cam slides the whole world left
  const G2 = 800, CL = [[540, G2 + 50], [498, G2 + 190], [566, G2 + 380], [506, G2 + 560], [586, G2 + 760], [540, 2000]], LIME = "#CFC3EA", ROCK = "#E58B5E";
  function earth(t, cam, rev, { squash = 0, worry = 0, tags = [0, 0] } = {}) {
    sky(DUSK, 540, G2, [1000, 740, 500, 300], t, 40); cloud(200 - cam * 0.2, 620, 0.7, "#8E2A78"); cloud(1150 - cam * 0.2, 680, 0.8, "#C23A78");
    at2(-cam, 0, () => { for (let i = 0; i < 12; i++) if (i < 1 || i > 3) if (i < 6 || i > 9) condo(-20 + i * 160, G2, 110 + (i % 3) * 20, 3 + ((i * 5) % 4), { c: "#7A2470", cs: "#5E1A60", on: "#FFC97F", off: "#4A1550", seed: i, fh: 34 });
      rect(-80, G2, 1900, 1300, SOIL[0]); clip(() => box(-80, G2, 1900, 1200 * rev), () => { rect(-80, G2, 1900, 1300, LIME);
        for (let i = 0; i < 26; i++) ell(-40 + rnd(i * 3 + 2) * 580, G2 + 110 + rnd(i * 7) * 1000, 16 + rnd(i) * 44, 12 + rnd(i * 5) * 26, i % 3 ? "#A99AD2" : "#7D6CB4", rnd(i) * 2); for (let i = 0; i < 9; i++) { const x = rnd(i * 11 + 1) * 480, y = G2 + 120 + i * 118; line([[x, y], [x + 34, y + 36], [x + 20, y + 74], [x + 62, y + 112]], "#8C7CC0", 6); }
        poly([...CL, [1900, 2000], [1900, G2]], ROCK); clip(() => { g.beginPath(); CL.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineTo(1900, 2000); g.lineTo(1900, G2); g.closePath(); }, () => { for (let j = 0; j < 9; j++) { g.beginPath(); g.moveTo(400, G2 + 150 + j * 130); for (let x = 400; x < 1900; x += 40) g.lineTo(x, G2 + 150 + j * 130 + Math.sin(x * 0.008 + j) * 22); g.lineWidth = 26; g.strokeStyle = j % 2 ? "#D67649" : "#F3A477"; g.stroke(); } for (let i = 0; i < 24; i++) ell(600 + rnd(i * 5) * 1200, G2 + 120 + rnd(i * 3) * 1000, 12 + rnd(i) * 16, 8, "#C4643B", rnd(i)); });
        line(CL, "#5A2A5E", 13); line(CL.map(([x, y]) => [x + 7, y]), "#FFD9B8", 5);
        const b = t % 2.6 < 0.12 ? 1 : 0; face(210, 1400 + squash * 14, 1.5, LIME, { shock: worry, look: [0.3, -0.7], blink: b }, worry ? "o" : "wave"); at2(120, 1332, () => { rect(-44, -12, 88, 24, "#FFE3C2", 10); rect(-12, -44, 24, 88, "#FFE3C2", 10); }, { r: 0.6 }); [830, 1440].forEach((x, i) => face(x, 1400, 1.5, ROCK, { look: [i ? 0 : -0.3, -0.5], lid: 0.25, blink: b })); if (worry) for (let i = 0; i < 8; i++) { const q = (t * 0.9 + i / 8) % 1; rect(60 + rnd(i) * 420, G2 + 120 + q * 620, 20, 18, "#8C7CC0", 5); }
      });
      if (rev > 0 && rev < 1) rect(-80, G2 + 1200 * rev - 8, 1900, 16, C.yel); rect(-80, G2, 1900, 54, "#7A2E5B"); rect(-80, G2, 1900, 34, C.mintS); rect(-80, G2, 1900, 18, C.mint); });
    tag("SOFT ROCK", 830 - cam, 1010, 50, C.ink, C.cream, { s: pop(t, tags[0]), r: 0.03 }); tag("LIMESTONE", 230 - cam, 1010, 50, C.ink, C.cream, { s: pop(t, tags[1]), r: -0.03 });
  }
  function cliff(t) {
    const f = at("vo03", 6), a = at("vo03", 10), b = at("vo03", 15), rev = pr(t, f - 0.1, 1.2, E.io); earth(t, 0, rev, { tags: [a, b] });
    if (t > b) for (let i = 0; i < 14; i++) { const q = (t - b) * 0.75 - i * 0.07; if (q > 0) { const u = q % 1, x = 60 + rnd(i * 3 + 5) * 420, y = 1050 + rnd(i * 5 + 2) * 420, s = 9 + rnd(i * 7 + 1) * 13; g.save(); g.globalAlpha = 1 - u; at2(x + u * 30, y + u * u * 520, () => poly([[-s, -s * 0.6], [s * 0.7, -s], [s, s * 0.5], [-s * 0.4, s]], i % 2 ? "#7F73BE" : "#A79BD8"), { r: u * 5 }); g.restore(); } } // the limestone crumbles
    twin(540, G2, { s: 0.4, plan: "#FFF6E3" }); for (let i = 0; i < 3; i++) { const q = ((t * 1.1 + i / 3) % 1); if (rev < 1 && t > at("vo03", 1) - 0.3) { g.save(); g.globalAlpha = 1 - q; g.beginPath(); g.arc(250, G2, 60 + q * 420, 0.15, Math.PI - 0.15); g.lineWidth = 9; g.strokeStyle = C.yel; g.stroke(); g.restore(); } }
    at2(250, G2, () => { rect(-34, -20, 68, 24, C.yel, 8); line([[0, -20], [-26, -120]], "#EDE8FF", 10); }); bird("goose", 176, G2 + 4, { t, s: 0.92, top: helmet(), look: [0.5, 0.9], shock: rev > 0.4 && t < a + 0.6 ? 1 : 0, w: 2.6 }); bird("owl", 890, G2 + 4, { t, s: 0.92, f: -1, look: [0.5, 0.9], shock: rev > 0.4 && t < a + 0.6 ? 1 : 0 });
    if (t < f - 0.15) two(t, at("vo03", 1) - 0.1, "UNDER THE", at("vo03", 3), "FIRST SITE", C.yel, 146, "#2C0B36"); else two(t, f - 0.1, "THEY FOUND A", at("vo03", 8), "HIDDEN CLIFF", C.yel, 140, "#2C0B36");
  }
  function whatif(t) {
    const a = at("vo04", 0), s = at("vo04", 6), k = pr(t, s, 1, E.back), wob = t > s ? hit(t, s, 1.2) * Math.sin(t * 26) * 0.012 : 0; earth(t, 0, 1, { tags: [0, 0], worry: t > s ? 1 : 0, squash: k });
    g.save(); g.globalAlpha = pop(t, a - 0.2) > 0.9 ? 1 : clamp(pr(t, a - 0.2, 0.3)); at2(540 + 78 * k * 0.2, G2 + 14 * k, () => twin(0, 0, { s: 0.42 }), { r: -0.15 * k + wob }); g.restore();
    if (t > s) for (let i = 0; i < 10; i++) { const u = (t - s) * 1.2 - rnd(i) * 0.3; if (u > 0 && u < 1) circ(440 - rnd(i * 3) * 120 * u, G2 - 10 - u * 70 * rnd(i * 5), 10 + 26 * u, `rgba(255,220,190,${0.7 * (1 - u)})`); }
    bird("goose", 170 - 30 * k, G2 + 4, { t, s: 0.92, top: helmet(), look: [0.9, -0.5], shock: k > 0.3 ? 1 : 0, w: k > 0.3 ? 4 : 2, open: 0.8 * clamp(k) }); bird("owl", 900, G2 + 4, { t, s: 0.92, f: -1, look: [0.9, -0.5], shock: k > 0.3 ? 1 : 0 });
    two(t, a - 0.1, "BUILD ACROSS THAT", s - 0.05, "ONE SIDE SINKS", C.yel, 130, "#2C0B36"); note("What could happen. The towers were never built here", 1262, 540, pr(t, s, 0.3));
  }
  function slidePlan(t) {
    const a = at("vo05", 2), b = at("vo05", 9), z = at("vo05", 14), k = pr(t, a - 0.1, at("vo05", 7) + 0.3 - a, E.io), cam = 640 * k, x = 540 + 46 * Math.sin(k * Math.PI), set = pop(t, b, 0.4); earth(t, cam, 1, {});
    if (set <= 0) twin(x, G2, { s: 0.42, plan: "#FFF6E3", r: 0.04 * Math.sin(k * Math.PI) }); else at2(540, G2, () => twin(0, 0, { s: 0.42 }), { sx: 1, sy: set }); const walk = k > 0 && k < 1 ? Math.abs(Math.sin(t * 13)) * 10 : 0;
    bird("goose", lerp(300, 270, set) + (x - 540), G2 + 4 - walk, { t: t * (k > 0 && k < 1 ? 3 : 1), s: 0.95, top: helmet(), rot: k > 0.02 && k < 0.98 ? 0.2 : 0, look: [0.9, 0], lid: k > 0 && k < 1 ? 0.3 : 0 }); bird("owl", lerp(180, 830, set > 0 ? 1 : 0) + (x - 540), G2 + 4 - (set > 0 ? Math.abs(Math.sin(t * 7)) * 16 : walk * 0.8), { t, s: 0.92, f: set > 0 ? -1 : 1, rot: k > 0.02 && k < 0.98 ? 0.16 : 0, look: [0.8, -0.3], open: set > 0 ? 0.7 : 0 });
    const q = k > 0.05 ? 1 : 0; if (q) { const x0 = Math.max(540 - cam, -30); line([[x0, G2 + 84], [540, G2 + 84]], C.yel, 9); [x0, 540].forEach((X) => line([[X, G2 + 64], [X, G2 + 104]], C.yel, 9)); tag("about 60 m", 330, G2 + 142, 46, C.yel, C.ink, { s: pop(t, a + 0.5) }); }
    mark(860, 1130 + 160, 1.5, pop(t, z, 0.35), true); two(t, a - 0.1, "SO THEY SLID THE", at("vo05", 5), "WHOLE PLAN OVER", C.yel, 116, "#2C0B36");
  }

  const PX = 15, Y0 = 690;
  function deep(t) {
    const a = at("vo06", 1), b = at("vo06", 5), k = pr(t, a, b + 0.1 - a, E.io), d = DEEP * k, tip = Y0 + d * PX, cam = Math.max(0, tip - 1010), sh = k > 0 && k < 1 ? 3 : 0, end = pop(t, b + 0.1, 0.4), hy = (y) => y - cam;
    rect(-60, -60, W + 120, H + 120, "#C4643B"); [["#E58B5E", 0], ["#D67649", 380], ["#B9583F", 860], ["#96444A", 1340], ["#733350", 1800], ["#54264F", 2260], ["#3B1B45", 2700]].forEach(([c, y], i) => { g.beginPath(); g.moveTo(-60, hy(Y0 + y)); for (let x = -60; x <= 1140; x += 40) g.lineTo(x, hy(Y0 + y) + (i ? Math.sin(x * 0.007 + i * 2) * 26 : 0)); g.lineTo(1140, 5000); g.lineTo(-60, 5000); fill(c); });
    for (let i = 0; i < 70; i++) { const y = hy(Y0 + 80 + rnd(i * 3) * 2800); if (y > -40 && y < 1960) ell(rnd(i * 7 + 1) * W, y, 8 + rnd(i) * 18, 6 + rnd(i * 2) * 8, "rgba(255,230,200,.14)", rnd(i) * 3); }
    [[90, 520, bone], [840, 960, bone]].forEach(([x, y, f]) => f(x, hy(Y0 + y), 0.9, 0.7, "rgba(255,236,214,.8)")); skull(180, hy(Y0 + 640), 1.1); vase(96, hy(Y0 + 860), 1); snail(100, hy(Y0 + 1200), 0.9, "rgba(255,214,190,.5)"); gem(800, hy(Y0 + 1330), 1, C.mint, C.mintS); gem(90, hy(Y0 + 1700), 1.1, "#7FD8FF", "#3FA9DC"); gem(150, hy(Y0 + 1790), 0.7, C.mint, C.mintS); worm(650, hy(Y0 + 1680), t); ant(160, hy(Y0 + 1480), t); skull(200, hy(Y0 + 2140), 1.1); gem(860, hy(Y0 + 2120), 1.2, C.yel, C.yelS); snail(560, hy(Y0 + 2330), 0.9, "rgba(255,214,190,.35)");
    if (hy(Y0) > -700) at2(0, hy(Y0) - 0, () => { clip(() => box(-60, -900, W + 120, 902), () => { rect(-60, -900, W + 120, 902, DUSK[1]); circ(540, 0, 760, DUSK[2]); circ(540, 0, 500, DUSK[3]); circ(540, 0, 300, DUSK[4]); }); rect(-60, 0, W + 120, 26, C.mint); rect(-60, 18, W + 120, 22, C.mintS); [[100, 130, 3], [230, 100, 4], [1000, 130, 4]].forEach(([x, w, n], i) => condo(x, 0, w, n, { c: "#7A2470", cs: "#5E1A60", on: "#FFC97F", off: "#4A1550", seed: i, fh: 34 })); });
    [250, 395, 685, 830].forEach((x, i) => { const y = Y0 + d * PX * (0.55 + i * 0.05); rect(x - 32, hy(Y0) + 30, 64, y - Y0, "#DAD3F7", 6); rect(x + 10, hy(Y0) + 30, 22, y - Y0, "#B4A9E6", 6); });
    const sx = Math.sin(t * 60) * sh; rect(496 + sx, hy(Y0) + 30, 88, tip - Y0, "#EDE8FF", 6); rect(554 + sx, hy(Y0) + 30, 30, tip - Y0, "#C3B8EA", 6); at2(540 + sx, hy(tip) + 30, () => { poly([[-56, 0], [56, 0], [0, 86]], "#8E86C9"); for (let i = 0; i < 4; i++) { const q = ((t * 5 + i / 4) % 1) * 76; line([[-50 + q * 0.62, q], [50 - q * 0.62, q + 10]], "#EDE8FF", 7); } rect(-72, -26, 144, 30, C.yel, 10); });
    if (sh) for (let i = 0; i < 8; i++) { const u = (t * 2.4 + i / 8) % 1; circ(540 + (i % 2 ? 1 : -1) * (40 + u * 90), hy(tip) + 80 - u * 70, 12 * (1 - u) + 4, "#FFD9B8"); }
    // the depth gauge
    rect(946, hy(Y0) + 30, 10, DEEP * PX, "rgba(255,246,227,.35)"); for (let m = 0; m <= DEEP; m += 10) { const y = hy(Y0 + m * PX) + 30; if (y < 540 || y > 1900) continue; line([[m % 20 ? 924 : 906, y], [956, y]], C.cream, 7); if (m && m % 20 === 0) text(m + " m", 1010, y + 13, 36, C.cream); }
    const gy = hy(tip) + 4; at2(sx, 0, () => { bird("goose", 540, gy, { t, s: 0.95, legs: false, top: helmet(), look: [0.3, 0.9], shock: k > 0.1 && k < 0.95 ? 1 : 0, w: k > 0.1 && k < 0.95 ? 4 : 2 }); });
    if (end > 0) at2(280, 780, () => { for (let i = 0; i < 12; i++) poly([[0, 0], [170, -18], [170, 18]].map(([x, y]) => { const a2 = (i / 12) * TAU + t * 0.4; return [x * Math.cos(a2) - y * Math.sin(a2), x * Math.sin(a2) + y * Math.cos(a2)]; }), "rgba(255,201,60,.45)"); poly([[-40, 60], [40, 60], [70, 190], [30, 160], [0, 190], [-30, 160], [-70, 190]], C.coral); circ(0, 0, 104, C.yelS); circ(0, -6, 92, C.yel); text("No. 1", 0, 16, 58, C.ink); }, { s: end, r: -0.08 });
    const sh2 = clamp(cam / 260) * 0.86; if (sh2 > 0) { const q = g.createLinearGradient(0, 0, 0, 600); q.addColorStop(0, `rgba(44,11,54,${sh2})`); q.addColorStop(0.72, `rgba(44,11,54,${sh2})`); q.addColorStop(1, "rgba(44,11,54,0)"); g.fillStyle = q; g.fillRect(-60, -60, W + 120, 660); }
    if (t < at("vo06", 6) - 0.05) { big("THEY WENT DOWN", 350, 92, C.cream, "#2C0B36", { k: pop(t, a - 0.1) }); big(`${Math.round(d)} METRES`, 490, 148, C.yel, "#2C0B36", { k: 1 + 0.12 * hit(t, b + 0.1, 0.4) }); } else two(t, at("vo06", 6), "DEEPEST FOUNDATIONS", at("vo06", 10), "OF ANY BUILDING", C.yel, 124, "#2C0B36");
    note("Guinness World Records: 120 m", 1262, 540, pr(t, at("vo06", 6), 0.3));
  }

  function upside(t) {
    const G = 640, a = at("vo07", 2), k = pr(t, a - 0.1, 1.5, E.io), fh = 31, h = FLOORS * fh, n = Math.round(FLOORS * k);
    sky(["#6B1B6B", "#A62B78", "#DB4C76", "#FF8F7A"], 540, G, [900, 620, 360], t, 0); ground(G, [C.mint, C.mintS, ...SOIL], t, { seed: 5, junk: 0 }); snail(120, 1000, 0.9, "rgba(255,214,190,.4)"); bone(950, 1560, 0.9, 0.4, "rgba(255,236,214,.6)"); gem(130, 1560, 1, C.mint, C.mintS); vase(960, 960, 1); worm(60, 1330, t);
    const y1 = G + 24 + h * k; if (k > 0) { rect(318, G + 24, 444, y1 - G - 24, "#7C60C9"); rect(690, G + 24, 72, y1 - G - 24, "#5B40AE"); clip(() => box(318, G + 24, 444, Math.max(1, y1 - G - 24)), () => { for (let f = 0; f < FLOORS; f++) for (let i = 0; i < 6; i++) rect(340 + i * 57, G + 32 + f * fh, 42, 18, rnd(f * 7 + i) < 0.7 ? C.yel : "#3B2A86", 4); [[11, 0, "goose"], [21, 2, "owl"], [27, 0, "hornbill"]].forEach(([f, i, b], j) => { const x = 345 + i * 57, y = G + 24 + f * fh; rect(x - 8, y, 164, fh * 4, "#FFE9AE", 8); at2(x + 74, y + 8, () => bird(b, 0, 0, { t: t + j, s: 0.62, shock: 1, w: 3 + Math.sin(t * 9) })
      , { sy: -1 }); }); }); rect(304, y1 - 6, 472, 24, "#5B40AE", 8); }
    rect(300, G - 2, 480, 28, "#7A2E5B"); if (k > 0) at2(860, 0, () => { line([[0, G + 24], [0, y1]], C.yel, 8); [G + 24, y1].forEach((y) => line([[-22, y], [22, y]], C.yel, 8)); }); tag(`${n} floors`, 905, 1440, 48, C.yel, C.ink, { s: pop(t, a + 0.3), r: 0.04 });
    bird("goose", 170, G + 4, { t, s: 0.6, top: helmet(), look: [0.7, 0.9] });
    two(t, at("vo07", 1) - 0.1, "LIKE BURYING A", at("vo07", 4) - 0.05, "35 STOREY CONDO", C.cream, 112, "#4A1550"); note("Our sum: 120 m at about 3.4 m a floor", 1770, 540, pr(t, at("vo07", 4), 0.3));
  }

  function question(t) {
    const G = 900, b = at("vo08", 5), q = at("vo08", 12), dn = pr(t, q - 0.1, 0.5, E.io);
    sky(["#1D3F91", "#2A57B3", "#3E77CF", "#5E9BE6"], 540, 900, [900, 660, 420], t, 20); cloud(180 + t * 5, 640, 0.8, "#7FB2EE"); cloud(900 - t * 5, 700, 0.8, "#7FB2EE");
    ground(G, [C.mint, C.mintS, ...SOIL], t, { seed: 8, junk: 0 }); const hole = pop(t, q - 0.1, 0.5); if (hole < 1) { snail(230, 1330, 0.9, "rgba(255,214,190,.5)"); bone(840, 1420, 0.95, -0.35, "rgba(255,236,214,.7)"); worm(420, 1560, t); } if (hole > 0) { ell(540, 1330, 330 * hole, 250 * hole, "#1D0726"); ell(540, 1330, 290 * hole, 214 * hole, "#120418"); }
    guy(540, G - 26 * dn, 280, 360 - 40 * dn, { t, face: { look: [0, lerp(0, 1, dn)], shock: dn * 0.6 }, mouth: dn > 0.5 ? "o" : "smile", c: "#FF8A7D", cs: C.coralS }); [-70, 60].forEach((d) => { line([[540 + d, G - 26 * dn], [540 + d, G - 4]], "#8E86C9", 16); ell(540 + d + 10, G, 30, 12, C.navy); });
    const p = pop(t, q, 0.45); if (p > 0) at2(540, 1330, () => { text("?", 0, 130, 380, C.yel, { sh: "#8A5A00" }); }, { s: p, r: Math.sin(t * 3) * 0.06 });
    bird("hornbill", 170, G + 6, { t, s: 1.1, look: [0.8, lerp(-0.2, 0.9, dn)], open: talk(t, at("vo08", 0), fin("vo08")) }); bird("owl", 920, G + 6, { t, s: 1, f: -1, look: [0.8, lerp(-0.2, 0.9, dn)] });
    if (t < b - 0.1) two(t, at("vo08", 0) - 0.1, "YOUR CONDO DOESN’T", at("vo08", 3), "NEED 120 METRES", C.yel, 112, "#10255C"); else if (t < q - 0.1) two(t, b - 0.05, "BUT BEFORE YOU BUY", at("vo08", 10), "ASK 1 QUESTION", C.yel, 124, "#10255C"); else two(t, q - 0.1, "WHAT’S YOUR CONDO", at("vo08", 14), "STANDING ON?", C.yel, 132, "#10255C");
  }

  function three(t) {
    const G = 860, a = at("vo09", 1), b = at("vo09", 4), c = at("vo09", 6), e = fin("vo09");
    [[0, ["#1B5A78", "#256E8C"], "#5B2145"], [360, ["#6B3A7E", "#7E4A92"], "#48173D"], [720, ["#1D7A66", "#279079"], "#8E86C9"]].forEach(([x, [s1, s2], so], i) => { rect(x - (i ? 0 : 60), -60, 420, H + 120, s1); clip(() => box(x, -60, 361, H + 120), () => { circ(x + 180, G, 330, s2); }); });
    clip(() => box(-10, 500, 370, 1500), () => { rect(-10, G, 370, 1200, "#5B2145"); rect(-10, G, 370, 30, C.mintS); rect(-10, G, 370, 16, C.mint); g.beginPath(); g.moveTo(30, 1560); g.lineTo(40, 1010); g.quadraticCurveTo(180, 890, 320, 1010); g.lineTo(334, 1560); g.closePath(); fill("#1D0726"); [70, 270].forEach((x) => rect(x, 1010, 22, 550, "#A85C2A")); rect(58, 1000, 246, 24, "#C98042", 6); rect(120, 1470, 120, 66, "#8E86C9", 10); circ(146, 1540, 18, C.ink); circ(214, 1540, 18, C.ink); for (let i = 0; i < 5; i++) circ(136 + i * 22, 1466 - (i % 2) * 12, 16, i % 2 ? "#C9CFE8" : "#9AA3C9"); [-14, 14].forEach((d) => circ(180 + d, 1240, 9, C.cream)); });
    clip(() => box(360, 500, 360, 1500), () => { poly([[360, G - 60], [720, G + 170], [720, 2000], [360, 2000]], "#5B2145"); poly([[360, G - 60], [720, G + 170], [720, G + 202], [360, G - 28]], C.mint); for (let i = 0; i < 5; i++) { const q = (t * 0.5 + i / 5) % 1; circ(380 + q * 360, G - 66 + q * 230 - Math.abs(Math.sin(q * 14)) * 24, 15 + (i % 3) * 5, "#A97A8E"); } vase(470, 1500, 1); snail(630, 1400, 0.7, "rgba(255,214,190,.5)"); });
    clip(() => box(720, 500, 420, 1500), () => { rect(720, G, 420, 1200, "#8E86C9"); for (let r = 0; r < 9; r++) for (let i = 0; i < 4; i++) rect(706 + i * 122 + (r % 2) * 60, G + 44 + r * 104, 112, 94, (r + i) % 2 ? "#9C95D6" : "#B4ADE6", 18); rect(720, G, 420, 30, C.mintS); rect(720, G, 420, 16, C.mint); face(900, 1330, 1.25, "#9C95D6", { blink: t % 2.4 < 0.12 ? 1 : 0 }); });
    rect(355, 545, 10, H, C.cream); rect(715, 545, 10, H, C.cream);
    const ka = pop(t, a - 0.1, 0.4), kb = pop(t, b - 0.1, 0.4), kc = pop(t, c - 0.1, 0.4); if (ka > 0) at2(180, G, () => guy(0, 0, 150, 230, { t, face: { shock: 1, look: [0, 1] }, mouth: "o", c: "#FF8A7D", cs: C.coralS, r: Math.sin(t * 17) * 0.02 }), { s: ka }); if (kb > 0) at2(530, G + 46, () => guy(0, 0, 150, 230, { t: t + 1, face: { shock: 0.8, look: [0.9, 0.6] }, mouth: "sad", c: C.yel, cs: C.yelS, on: C.cream, r: 0.24 + Math.sin(t * 9) * 0.02 }), { s: kb }); if (kc > 0) at2(900, G, () => guy(0, 0, 150, 230, { t: t + 2, mouth: "smile", c: C.mint, cs: C.mintS }), { s: kc });
    [["OLD MINE?", 180, a, C.coral, "#FFF"], ["SLOPE?", 540, b, C.yel, C.ink], ["SOLID?", 900, c, C.mint, C.ink]].forEach(([s, x, q, bg, fg]) => tag(s, x, 1010, 44, bg, fg, { s: pop(t, q) }));
    if (t < at("vo10", 0) - 0.1) two(t, at("vo09", 0) - 0.3, "OLD MINE? SLOPE?", c, "SOLID GROUND?", C.yel, 128, "#1D0726"); else follow(t, "vo10", "#1D0726", 1420);
  }

  const c0 = (v, d = 0.4) => at(v, 0) - d;
  run([[hook, 0], [desk, c0("vo02"), "out", { x: 384, y: 530, w: 298 }], [cliff, c0("vo03"), "in", small(534, 900, 60)], [whatif, c0("vo04"), "in", small(540, 760, 120)], [slidePlan, c0("vo05"), "in", small(540, 690, 120)], [deep, c0("vo06"), "in", small(540, 830, 60)], [upside, c0("vo07"), "out", small(520, 900, 60)], [question, c0("vo08"), "out", small(540, 1330, 60)], [three, c0("vo09", 0.35), "in", small(540, 1330, 100)]], [[at("vo06", 2), at("vo06", 5)]]);
})();
