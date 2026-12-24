// The whole film as one function of time, drawn flat on a canvas: frame(t). Drawing kit from ../lock-in-refinance.
// Tower (600 windows) -> landing -> lift shaft -> the sum, to scale -> one breaks -> no fixed rule -> the viewing.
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

  // ---------- the sum, checked on load ----------
  const HOMES = 600, LIFTS = 2, FLOORS = 30, PER = 20, ROW = [25, 50, HOMES / LIFTS]; // homes per lift: high-end 20 to 30, mid-range 40 to 60, this one
  console.assert(FLOORS * PER === HOMES && ROW[2] === 300, "homes do not add up");

  // ---------- lettering ----------
  const big = (s, y, size, c, sh, { k = 1, w = 880 } = {}) => { if (k <= 0) return; g.font = `800 ${size}px Outfit`; const z = Math.min(size, (size * w) / g.measureText(s).width); at2(540, y - z * 0.35, () => text(s, 0, z * 0.35, z, c, { sh }), { s: k }); };
  const note = (s, y, x = 540) => { const L = s.split("|"); g.font = "800 30px Outfit"; const w = Math.max(...L.map((l) => g.measureText(l).width)) + 44; rect(x - w / 2, y - 37, w, L.length * 38 + 14, "rgba(21,6,38,.72)", 16); L.forEach((l, i) => text(l, x, y + i * 38, 30, C.cream)); };
  const pop = (t, a, d = 0.35) => pr(t, a, d, E.back);
  const talk = (t, a, b) => (t > a && t < b ? 0.35 + 0.35 * Math.sin(t * 19) : 0);
  const sky = (cs, x, y, rs, t, n = 60) => { rect(-60, -60, W + 120, H + 120, cs[0]); rs.forEach((r, i) => circ(x, y, r, cs[i + 1])); if (n) stars(n, 0, 1000, t); };
  const two = (t, a, l1, b, l2, c2 = C.yel, s2 = 132, sh = "#1B0C46") => { big(l1, 350, 92, C.cream, sh, { k: pop(t, a) }); big(l2, 350 + s2 * 0.96, s2, c2, sh, { k: pop(t, b) }); };

  // ---------- props ----------
  // a lift seen from the landing: (x, y) is the middle of the floor line. open 0..1, off = out of order
  const lift = (x, y, w, h, { open = 0, num = "", off = 0, up = 0, inside = null, t = 0 } = {}) => {
    const fr = w * 0.1; rect(x - w / 2 - fr, y - h - fr, w + 2 * fr, h + fr, off ? "#4A3E6B" : "#8E86C9", 12); rect(x - w / 2 - fr, y - h - fr, w + 2 * fr, fr * 0.6, off ? "#5C4F80" : "#B7B0E6", 12);
    clip(() => box(x - w / 2, y - h, w, h), () => {
      rect(x - w / 2, y - h, w, h, off ? "#150B33" : "#FFD98A"); if (!off) { rect(x - w / 2, y - h, w, h * 0.12, "#FFF1C9"); rect(x - w / 2, y - h * 0.32, w, 8, "#D99A3A"); } if (inside) inside();
      const o = open * w * 0.46; [-1, 1].forEach((s) => { const X = s < 0 ? x - w / 2 - o : x + o; rect(X, y - h, w / 2, h, off ? "#6B6189" : "#C9C3EF"); rect(X + (s < 0 ? w / 2 - 10 : 0), y - h, 10, h, off ? "#4A3E6B" : "#9D95D6"); rect(X + w * 0.1, y - h * 0.94, w * 0.08, h * 0.88, off ? "#7A7098" : "#E2DEFA", 6); });
    });
    const pw = Math.min(w * 0.62, 150), ph = pw * 0.46; rect(x - pw / 2, y - h - fr - ph - 14, pw, ph, C.ink, 14); text(off ? "—" : num, x, y - h - fr - 14 - ph * 0.22, ph * 0.76, off ? "#6B6189" : C.yel);
    if (up && !off) poly([[x + pw * 0.33, y - h - fr - 14 - ph * 0.7], [x + pw * 0.43, y - h - fr - 14 - ph * 0.34], [x + pw * 0.23, y - h - fr - 14 - ph * 0.34]], C.coral);
  };
  const cross = (x, y, s, k) => at2(x, y, () => { [[1, "#8F1E3D", 9], [1, C.coral, 0]].forEach(([, c, d]) => { line([[-60, -60 + d], [60, 60 + d]], c, 34); line([[60, -60 + d], [-60, 60 + d]], c, 34); }); }, { s: s * k, r: (1 - clamp(k)) * 1.2 });
  const face = (x, y, r, hr, mn, t = 0, ring = 0) => at2(x, y, () => { circ(0, 8, r * 1.14, "rgba(27,12,70,.4)"); circ(0, 0, r * 1.14, C.coral); circ(0, 0, r, C.cream); for (let i = 0; i < 12; i++) at2(0, 0, () => rect(-r * 0.03, -r * 0.92, r * 0.06, r * 0.15, "#C7B49A", 3), { r: (i * TAU) / 12 });
    line([[0, 0], [Math.sin((hr / 12) * TAU) * r * 0.48, -Math.cos((hr / 12) * TAU) * r * 0.48]], C.ink, r * 0.11); line([[0, 0], [Math.sin((mn / 60) * TAU) * r * 0.74, -Math.cos((mn / 60) * TAU) * r * 0.74]], C.ink, r * 0.075); circ(0, 0, r * 0.08, C.coral);
  }, { r: ring * Math.sin(t * 48) * 0.09 });
  const home = (x, y, s, c = C.cream, r = C.coral) => { rect(x - 14 * s, y - 17 * s, 28 * s, 17 * s, c, 2); poly([[x - 18 * s, y - 16 * s], [x, y - 31 * s], [x + 18 * s, y - 16 * s]], r); rect(x - 4 * s, y - 11 * s, 8 * s, 11 * s, "#7A3B8F", 1); };
  const plant = (x, y, k) => { const h = 40 + 330 * k, n = 2 + Math.floor(k * 9); line([[x, y - 70], [x + Math.sin(k * 5) * 14, y - 70 - h]], C.mintS, 11); for (let i = 0; i < n; i++) { const q = (i + 1) / n; ell(x + (i % 2 ? 1 : -1) * (34 + 14 * k), y - 70 - h * q, 40, 17, i % 2 ? C.mint : C.mintS, (i % 2 ? -1 : 1) * 0.5); } poly([[x - 48, y - 78], [x + 48, y - 78], [x + 34, y], [x - 34, y]], C.coralS); rect(x - 54, y - 90, 108, 24, C.coral, 6); };
  const KIND = ["goose", "owl", "hornbill"];

  const gear = (x, y, r, a, c, cs) => at2(x, y, () => { for (let i = 0; i < 10; i++) at2(0, 0, () => rect(-r * 0.15, -r * 1.2, r * 0.3, r * 0.4, c, r * 0.06), { r: (i * TAU) / 10 }); circ(0, 0, r, c); circ(0, 0, r * 0.72, cs); [0, 1, 2].forEach((i) => at2(0, 0, () => rect(-r * 0.75, -r * 0.09, r * 1.5, r * 0.18, c), { r: (i * TAU) / 6 })); circ(0, 0, r * 0.25, c); circ(0, 0, r * 0.11, C.ink); }, { r: a });
  const motor = (x, G, w, r, a, off, t) => { rect(x - w / 2, G + 18, w, 900, "#24093A"); [-1, 1].forEach((s) => line([[x + s * w * 0.3, G + 18], [x + s * w * 0.3, 1600]], off ? "#5C4F80" : "#8E86C9", w * 0.03)); const y = 1600; gear(x, y, r * 0.8, a, off ? "#5C4F80" : C.yelS, off ? "#3A2A55" : "#C97A12"); if (off) { for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i / 3) % 1; circ(x + r * 0.5 + u * 20, y - r * (0.8 + u), r * (0.12 + 0.25 * u), `rgba(255,246,227,${0.28 * (1 - u)})`); } } }; // the machine under each lift stops with it
  const soil = (G, t) => { rect(-60, G + 330, W + 120, 900, "#35195A"); rect(-60, G + 620, W + 120, 900, "#2B134C"); [[150, 300, 30], [905, 250, 40], [300, 560, 46], [720, 700, 36], [980, 560, 26], [90, 760, 34]].forEach(([x, y, r]) => { circ(x, G + y, r, "#532B80"); circ(x - r * 0.25, G + y - r * 0.25, r * 0.5, "#653A95"); });
    at2(820, G + 460, () => { line([[-60, 0], [60, 0]], "#CFC0E8", 20); [[-66, -14], [-66, 14], [66, -14], [66, 14]].forEach(([x, y]) => circ(x, y, 17, "#CFC0E8")); }, { r: -0.35 }); const p = []; for (let i = 0; i <= 30; i++) p.push([420 + i * 6 + Math.sin(t * 1.4) * 26, G + 440 + Math.sin(i * 0.42 - t * 5) * 15]); line(p, C.coralL, 26); const [hx, hy] = p[30]; circ(hx, hy, 18, C.coralL); circ(hx + 4, hy - 5, 7, "#FFF"); circ(hx + 6, hy - 5, 3.5, C.ink); };
  const car = (x, y, c, cs, f = 1) => at2(x, y, () => { box(-62, -78, 118, 50, [30, 34, 6, 6]); fill(c); rect(-88, -46, 184, 34, c, 14); rect(-88, -26, 184, 14, cs, 7); rect(-46, -68, 42, 24, "#CFF1FF", 8); rect(4, -68, 40, 24, "#CFF1FF", 8); [-50, 52].forEach((d) => { circ(d, -12, 18, C.ink); circ(d, -12, 8, "#CFC9EE"); }); rect(84, -42, 12, 12, C.yelL, 4); }, { sx: f });
  const carpark = (y0, t) => [0, 1].forEach((r) => { const y = y0 + r * 330 + 20; rect(-60, y, W + 120, 300, "#5B2470"); rect(-60, y + 250, W + 120, 80, "#3B1450"); for (let i = 0; i < 6; i++) rect(-20 + i * 210, y, 30, 250, "#4A1A5B"); for (let i = 0; i < 5; i++) rect(70 + i * 210, y + 14, 90, 10, "#FFE9AE", 5); text(r ? "B2" : "B1", 1010, y + 220, 60, "#7A3B8F"); [[[180, C.coral, C.coralS, 1], [410, C.mint, C.mintS, 1], [820, C.yel, C.yelS, -1]], [[300, C.navyL, C.navyS, -1], [620, C.cream, C.creamS, 1], [850, C.coral, C.coralS, 1]]][r].forEach(([x, c, cs, f]) => car(x + (f > 0 ? 9 : -9) * (t - 44), y + 262, c, cs, f)); });

  // ---------- 1. the tower: 30 floors x 20 homes = 600 windows, two lift shafts ----------
  const TW = { x: 140, y: 548, c: 34, f: 38, core: 120 }, TB = TW.y + FLOORS * TW.f;
  const WIN = Array.from({ length: HOMES }, (_, i) => { const f = Math.floor(i / PER), c = i % PER; return { x: TW.x + c * TW.c + (c >= 10 ? TW.core : 0) + 4, y: TW.y + f * TW.f + 6, a: rnd(i * 1.7 + 3) }; });
  const LV = 20; // the row of the tower that the camera dives into: level 10
  function tower(t, end = false) {
    const a6 = at("vo01", 2), a2 = at("vo01", 4), T0 = end ? at("vo09", 0) - 0.6 : 0;
    sky(["#3A1572", "#5B2390", "#8A2F98", "#C94A8C", "#F27E72"], 540, 1500, [1180, 900, 640, 400], t);
    circ(850, 700 - 60 * Math.min(t, 6) * 0.2, 92, "#FFD98A"); circ(850, 700 - 60 * Math.min(t, 6) * 0.2, 70, "#FFEDB8");
    [[-20, 1270, 170], [70, 1390, 130], [930, 1330, 190], [860, 1450, 110]].forEach(([x, y, w]) => rect(x, y, w, 500, "#6A2A8C", 8)); cloud(170 + t * 9, 640, 0.7, "#7B2F96"); cloud(990 - t * 7, 940, 0.8, "#A03A93");
    rect(-20, TB, W + 40, 60, C.mint); rect(-20, TB + 22, W + 40, 400, C.mintS); rect(-20, TB + 60, W + 40, 300, "#5B2047");
    rect(TW.x - 22, TW.y - 14, 844, FLOORS * TW.f + 14, C.navyS, 10); rect(TW.x - 14, TW.y - 14, 828, FLOORS * TW.f + 14, C.navyL, 10); rect(TW.x + 10, TW.y - 40, 300, 28, C.navyS, 6); rect(TW.x + 520, TW.y - 58, 170, 46, C.navyS, 6);
    WIN.forEach((w, i) => { const k = end ? 1 : clamp((t + 0.75 - w.a * (a6 + 0.95)) * 7), h = hit(t, a6 + 0.12 + w.a * 0.3, 0.8); rect(w.x, w.y, 26, 27, k > 0 ? (i % 9 === 4 ? "#FFB45E" : i % 5 === 2 ? "#FFE9AE" : C.yel) : C.navyS, 5); if (k > 0) { const b = Math.sin(t * 5 + i) * 1.6, q = i % 3, X = w.x + 12 + (rnd(i) - 0.5) * 6; clip(() => box(w.x, w.y, 26, 27, 5), () => { ell(X, w.y + 24 + b, 9 * k, 14 * k, [C.goose, "#B5713D", C.navy][q]); poly([[X + 5, w.y + 13 + b], [X + 15, w.y + 17 + b], [X + 5, w.y + 20 + b]], [C.bill, C.billS, C.yelS][q]); circ(X + 3, w.y + 14 + b, 2.4, C.ink); }); if (h > 0.05) { g.globalAlpha = h * 0.6; rect(w.x, w.y, 26, 27, "#FFF", 5); g.globalAlpha = 1; } } });
    [0, 1].forEach((n) => { const X = TW.x + 340 + 6 + n * 56, p = pop(t, a2 + n * 0.16, 0.4), lv = 14 + 13 * Math.sin(t * (0.62 + n * 0.2) + n * 2.2 + 0.6); rect(X, TW.y, 50, FLOORS * TW.f, "#120A36", 4); if (p > 0) { g.globalAlpha = 0.55 * clamp(p) * (0.6 + 0.4 * Math.sin(t * 8)); rect(X, TW.y, 50, FLOORS * TW.f, C.coral, 4); g.globalAlpha = 1; } line([[X + 25, TW.y], [X + 25, TW.y + lv * TW.f]], "#5A50A8", 3); const s = 1 + 0.25 * clamp(p); at2(X + 25, TW.y + lv * TW.f + 19, () => { rect(-21, -17, 42, 34, C.yelS, 6); rect(-17, -13, 34, 26, C.yelL, 4); line([[0, -13], [0, 13]], C.yelS, 3); }, { s }); });
    if (!end) {
      if (t < a2) two(t, -1, "IT’S 8AM.", a6, "600 HOMES.", C.yel, 146); else two(t, -1, "600 HOMES.", a2, "2 LIFTS.", C.coralL, 138);
    }
  }

  // ---------- 2. the landing: you press, you wait ----------
  const G2 = 1062;
  function hall(t) {
    const press = at("vo02", 1), wait = at("vo02", 6), kl = at("vo02", 7), ten = at("vo02", 15), w = pr(t, wait - 0.1, ten - wait + 0.9, E.lin); // w runs the time-lapse: 8:00 to 8:12
    rect(-60, -60, W + 120, H + 120, "#FF9E7A"); rect(-60, 0, W + 120, 560, "#F2806F"); for (let i = 0; i < 12; i++) rect(-40 + i * 100, 560, 50, 500, "#FFAA88"); rect(-60, 556, W + 120, 12, "#D9605F");
    rect(-60, G2, W + 120, 900, "#8C3A6B"); rect(-60, G2, W + 120, 18, "#B14E7C"); for (let r = 0; r < 6; r++) for (let i = -3; i < 9; i++) if ((i + r) % 2) poly([[540 + (i * 150 - 450) * (1 + r * 0.28), G2 + 18 + r * 140], [540 + (i * 150 - 300) * (1 + r * 0.28), G2 + 18 + r * 140], [540 + (i * 150 - 300) * (1.28 + r * 0.28), G2 + 158 + r * 140], [540 + (i * 150 - 450) * (1.28 + r * 0.28), G2 + 158 + r * 140]], "#7C3062");
    // the window: the sun races past
    const sx = 1000, sy = 760; rect(sx - 82, sy - 130, 164, 260, "#FFF6E3", 14); clip(() => box(sx - 70, sy - 118, 140, 236, 8), () => { rect(sx - 70, sy - 118, 140, 236, "#7FD6FF"); circ(sx - 40 + 70 * w, sy + 70 - 150 * w, 32, C.yel); cloud(sx - 150 + ((t * (w > 0 && w < 1 ? 260 : 20)) % 330), sy + 30, 0.4, "#FFF"); });
    const n1 = Math.round(keys(t, [[0, 14], [wait - 0.2, 30, 0.8], [kl, 27, 1.6]], E.lin)), n2 = Math.round(keys(t, [[0, 3], [wait, 18, 1], [kl, 30, 1.6]], E.lin));
    lift(300, G2, 262, 372, { num: n1, t }); lift(760, G2, 262, 372, { num: n2, t });
    face(530, 640, 62, 8 + (12 / 60) * w, 12 * w); plant(80, G2, w);
    const lit = t > press + 0.15; rect(496, 800, 68, 116, "#5A4C92", 16); rect(496, 796, 68, 116, "#8E86C9", 16); circ(530, 854, 23, lit ? C.coral : C.cream); if (lit) glow(530, 854, 90, C.coral, 0.5 + 0.3 * Math.sin(t * 7)); poly([[530, 866], [518, 846], [542, 846]], lit ? "#FFF" : C.ink);
    const crowd = [["goose", 270, 1], ["owl", 790, -1], ["goose", 160, 1], ["owl", 380, 1], ["goose", 900, -1], ["owl", 990, -1]];
    crowd.forEach(([k, x, f], i) => { const a = wait + 0.1 + i * 0.42, p = pop(t, a, 0.4); if (p > 0) bird(k, x + (i % 2 ? 14 : -6), G2 + 34 + (i % 3) * 26, { t: t + i, s: 1.02 * p, f, look: [0.4, -0.8], lid: 0.45 * w, hat: 0, open: talk(t, kl + i * 0.3, kl + 0.5 + i * 0.3) }); });
    const reach = pr(t, press - 0.12, 0.2) * (1 - pr(t, press + 0.35, 0.3)); bird("hornbill", 610, G2 + 64, { t, s: 1.3, f: -1, look: [0.4, -0.7], lid: 0.62 * w, w: lerp(1.9, 3.7, reach), sq: 0.05 * hit(t, press, 0.4), beard: 0 });
    rect(-60, 1336, W + 120, 34, "#5B1B46"); rect(-60, 1370, W + 120, 560, "#B9566B"); for (let i = 0; i < 12; i++) rect(-40 + i * 100, 1370, 50, 390, "#C4606F"); rect(-60, 1760, W + 120, 300, "#5B1B46"); rect(-60, 1760, W + 120, 14, "#8C3A6B");
    [300, 760].forEach((x, i) => { rect(x - 100, 1500, 200, 260, "#7F76B5", 10); rect(x - 88, 1512, 86, 248, "#A79FD6"); rect(x + 2, 1512, 86, 248, "#A79FD6"); rect(x - 46, 1440, 92, 44, C.ink, 10); text(String([n1, n2][i]), x, 1473, 34, C.yelS); }); tag("LEVEL 9", 540, 1424, 34, C.ink, C.cream);
    [["owl", 110, 1], ["goose", 250, 1], ["owl", 420, 1], ["goose", 580, 1], ["hornbill", 700, -1], ["owl", 850, -1], ["goose", 980, -1]].forEach(([k, x, f], i) => { const p = pop(t, wait - 0.3 + i * 0.4, 0.4); if (p > 0) bird(k, x, 1778 + (i % 2) * 22, { t: t + i * 1.3, s: 0.98 * p, f, look: [0.3, -0.8], lid: 0.55 * w }); });
    if (w > 0.55) { const q = (w - 0.55) / 0.45; g.globalAlpha = q; [[0, 0], [22, -14], [44, 2]].forEach(([dx, dy], i) => text("Z", 650 + dx * 1.3, 826 - i * 48 + dy + Math.sin(t * 3 + i) * 5, 40 + i * 14, C.ink)); g.globalAlpha = 1; }
    if (t < wait) two(t, at("vo02", 0), "YOU PRESS", press + 0.1, "THE BUTTON.", C.yel, 124, "#5B1B46"); else if (t < kl) two(t, wait - 0.1, "AND YOU", wait, "WAIT…", C.yel, 170, "#5B1B46"); else two(t, kl, "SOME KL CONDOS:", ten - 0.25, "OVER 10 MINUTES", C.yel, 132, "#5B1B46");
    if (t > kl) { g.globalAlpha = pr(t, kl, 0.3); note("Reported by residents, StarProperty", 1262); g.globalAlpha = 1; }
  }

  // ---------- 3. the shaft, cut open: it fills from the top ----------
  const FH = 330, SX = 350, CW = 330;
  const stops = () => { const a = at("vo03", 7); return [30, 29, 28, 27].map((l, i) => [l, a + i * 0.47]); };
  function shaft(t) {
    const S = stops(), t0 = S[3][1] + 0.36, past = at("vo03", 23) - 0.1, full = at("vo03", 19);
    const lv = t < t0 ? keys(t, [[0, 30.0], [S[1][1] - 0.26, 29, 0.26], [S[2][1] - 0.26, 28, 0.26], [S[3][1] - 0.26, 27, 0.26]]) : t < past ? lerp(27, 10.4, clamp((t - t0) / (past - t0)) ** 1.35) : 10.4 - (t - past) * 13;
    const ck = pr(t, past - 1.5, 1.1, E.io), cl = lerp(t < past ? lv : 10.4, 10, ck), cam = (l) => 1010 + (cl - l) * FH;
    rect(-60, -60, W + 120, H + 120, "#123A5E"); rect(SX - CW / 2 - 40, -60, CW + 80, H + 120, "#0B2440"); rect(SX - CW / 2 - 14, -60, 10, H + 120, "#2F6C93"); rect(SX + CW / 2 + 4, -60, 10, H + 120, "#2F6C93"); line([[SX - 30, -60], [SX - 30, cam(lv) - 290]], "#6FA6C7", 6); line([[SX + 30, -60], [SX + 30, cam(lv) - 290]], "#6FA6C7", 6);
    for (let l = Math.floor(cl - 4); l <= Math.ceil(cl + 4); l++) { if (l < 1 || l > 31) continue; const y = cam(l), me = l === 10, X = SX + CW / 2 + 40;
      if (l < 31) { rect(X, y - FH + 26, W, FH - 26, me ? "#FF9E7A" : l % 2 ? "#1E5C80" : "#23688E"); for (let i = 0; i < 3; i++) rect(X + 150 + i * 150, y - FH + 80, 74, 100, me ? "#FFD98A" : "#4FA3C4", 8); }
      rect(-60, y, SX - CW / 2 + 20, 26, "#2F6C93"); rect(X - 40, y, W, 26, me ? C.coralS : "#2F6C93"); const ty = y - FH + 62; if (l < 31 && (ty < 250 || ty > 560)) { tag(l === 30 ? "TOP FLOOR" : `LEVEL ${l}`, 905, y - FH + 62, 34, me ? C.coral : C.ink, C.cream); } }
    // waiting birds step in, two on each floor
    const slot = (n) => [SX + [-112, 112, -40, 44, -76, 78, 0, -124][n], n < 4 ? 0 : -84 - (n % 2) * 14];
    const draw1 = (n, y) => { const s = S[Math.floor(n / 2)], a = s[1] - 0.1 + (n % 2) * 0.1, k = pr(t, a, 0.26, E.io), wy = cam(s[0]); const wx = 640 + (n % 2) * 105, [ix, iy] = slot(n); const x = lerp(wx, ix, k), yy = k < 1 ? lerp(wy, y + iy, k) - Math.sin(k * Math.PI) * 60 : y + iy; if (yy < -300 || yy > H + 300) return; bird(KIND[n % 3 === 2 ? 1 : n % 3], x, yy, { t: t + n, s: k > 0.5 ? 0.78 : 0.9, f: k > 0.5 ? (n % 2 ? 1 : -1) : -1, look: [k > 0.5 ? 0.2 : 0.7, k > 0.5 ? 0.5 : -0.4], legs: iy === 0, shock: t > full ? 0.7 * hit(t, full, 1.5) : 0, sq: k >= 1 && n < 4 ? 0.05 + 0.05 * clamp((t - S[3][1]) * 2) : 0 }); };
    const y = cam(lv), sh = hit(t, full, 0.3) * Math.sin(t * 60) * 5; at2(sh, 0, () => { rect(SX - CW / 2, y - 300, CW, 306, C.yelS, 16); rect(SX - CW / 2 + 12, y - 288, CW - 24, 288, "#FFE7AE", 8); rect(SX - 60, y - 318, 120, 24, C.yelS, 8); });
    clip(() => box(-60, -60, W + 120, H + 120), () => { [6, 7, 4, 5, 0, 1, 2, 3].forEach((n) => draw1(n, y)); });
    const got = S.reduce((q, s) => q + (t > s[1] + 0.05) + (t > s[1] + 0.15), 0); at2(SX, y - 338, () => { rect(-104, -34, 208, 62, got >= 8 ? C.coral : C.ink, 18); text(got >= 8 ? "FULL" : `${got} OF 8`, 0, 14, 42, got >= 8 ? "#FFF" : C.yel); }, { s: 1 + 0.35 * hit(t, full, 0.6) });
    if (t > past - 1.6) { const j = clamp(hit(t, past + 0.05, 1.4)); [["owl", 940], ["goose", 830]].forEach(([k, x], i) => bird(k, x, cam(10), { t: t + i, s: 0.95, f: -1, look: [0.8, t < past ? -0.9 : 0.9], shock: j })); bird("hornbill", 690, cam(10), { t, s: 1.15, f: -1, look: [0.7, t < past ? -1 : 1], shock: j, w: t < past ? 3.2 + Math.sin(t * 10) * 0.2 : 1.7, open: t < past ? 0.5 : 0.9 * j }); }
    if (t > past) for (let i = 0; i < 9; i++) { const u = clamp((t - past) * 1.4 - i * 0.03); if (u < 1) line([[SX - 140 + i * 35, 300 + 1500 * u], [SX - 140 + i * 35, 520 + 1500 * u]], `rgba(255,246,227,${0.5 * (1 - u)})`, 6); }
    if (t < at("vo03", 12)) { if (t < at("vo03", 6) - 0.1) two(t, at("vo03", 0), "HERE’S", at("vo03", 1), "WHY", C.yel, 170, "#06182E"); else two(t, at("vo03", 6) - 0.1, "IT FILLS UP", at("vo03", 9), "FROM THE TOP", C.yel, 140, "#06182E"); }
    else if (t < at("vo03", 20)) two(t, at("vo03", 12), "WHEN IT REACHES YOU", full, "IT’S FULL", C.coralL, 168, "#06182E"); else two(t, at("vo03", 20), "SO IT GOES", at("vo03", 23), "STRAIGHT PAST", C.yel, 140, "#06182E");
  }

  // ---------- 4. the sum, to scale: one house = one home ----------
  const G4 = 1052, HS = 34, RW = 5;
  function sums(t) {
    const a1 = at("vo05", 0) - 0.12, a2 = at("vo05", 9), a3 = at("vo06", 0) - 0.05, up = pr(t, a3 + 0.05, 1.15, E.io), top = 86 + (ROW[2] / RW) * HS, cam = up * (top - 170);
    rect(-60, -60, W + 120, H + 120, "#1C2C78"); at2(0, cam * 0.35, () => { circ(540, 900, 940, "#24388E"); circ(540, 900, 680, "#2C46A4"); circ(540, 900, 430, "#3657BA"); });
    stars(110, -200, 1100, t, 4); at2(0, cam * 0.5, () => { circ(850, -262, 140, "#FFE9AE"); circ(800, -310, 26, "#F2D58A"); circ(905, -330, 18, "#F2D58A"); }); at2(0, cam, () => { [[180, 480, 0.9], [900, 330, 0.8], [130, -220, 1.1], [930, -420, 1], [220, -900, 1.2]].forEach(([x, y, s], i) => cloud(x + Math.sin(t * 0.7 + i) * 14, y, s, i < 2 ? "#3F62C8" : "#33509F")); });
    at2(0, cam, () => {
      rect(-60, G4, W + 120, 26, C.mint); rect(-60, G4 + 26, W + 120, 900, C.mintS); rect(-60, G4 + 64, W + 120, 900, "#3E2064"); soil(G4, t);
      if (t > a1 - 0.3) ROW.forEach((n, i) => {
        const a = [a1, a2, a3][i], x = [210, 540, 870][i], k = pop(t, a - 0.1, 0.35), m = Math.floor(n * pr(t, a + 0.08, [0.7, 0.8, 1.1][i], i === 2 ? E.io : E.out)); if (k <= 0) return;
        at2(x, G4, () => { rect(-104, -80, 208, 80, C.yelS, 14); rect(-94, -72, 188, 66, C.yelL, 8); line([[0, -72], [0, -6]], C.yelS, 6); [-46, 46].forEach((q) => rect(q - 8, -58, 16, 40, "#FFF6E3", 5)); }, { sx: k, sy: k });
        for (let q = 0; q < m; q++) { const hy = G4 - 82 - Math.floor(q / RW) * HS; if (hy + cam > -40 && hy + cam < H + 40) home(x + ((q % RW) - 2) * 39, hy, 1.02, i === 2 ? "#FFE2D6" : C.cream, [C.mint, C.yel, C.coral][i]); }
        const lab = [at("vo05", 8), at("vo05", 12), 1e9][i], K = pop(t, lab, 0.35); if (K > 0) tag(["LUXURY", "NORMAL"][i], x, G4 - 128 - Math.ceil(n / RW) * HS - 62, 40, [C.mint, C.yel][i], C.ink, { s: K });
        if (i < 2) text(["20–30", "40–60"][i], x, G4 - 128 - Math.ceil(n / RW) * HS + 24, 56, C.cream, { sh: "#14205C" });
      });
      if (up > 0.5) { // breakfast on the 60th row
        const y = G4 - 82 - (ROW[2] / RW) * HS + 4, k = pop(t, at("vo06", 1), 0.35); bird("goose", 850, y, { t, s: 1.05 * pop(t, a3 + 0.75, 0.35), look: [-0.4, 0.5], f: -1, open: talk(t, at("vo06", 1), fin("vo06") + 0.2) });
        if (k > 0) at2(690, y + 2, () => { rect(-6, -52, 12, 60, "#7A4420"); rect(-92, -62, 184, 14, "#B5713D", 6); ell(-34, -66, 52, 12, "#4C9A5B"); g.beginPath(); g.arc(-40, -70, 28, Math.PI, 0); fill("#FFFDF6"); circ(-8, -76, 12, "#FFFDF6"); circ(-8, -76, 6, C.yel); ell(-62, -72, 14, 6, C.coral); rect(38, -108, 34, 46, "#D98A4A", 5); rect(38, -108, 34, 13, "#FFE9CF", 5); const s = Math.sin(t * 4) * 4; line([[50, -118], [46 + s, -132], [54 - s, -146]], "rgba(255,255,255,.7)", 5); line([[64, -118], [60 + s, -130], [68 - s, -142]], "rgba(255,255,255,.7)", 5); }, { s: k * 1.15 });
      }
    });
    if (t < a1) { // homes ÷ lifts
      const h = pop(t, at("vo04", 7), 0.35), d = pop(t, at("vo04", 8), 0.3), l = pop(t, at("vo04", 10), 0.35);
      at2(250, 740, () => { rect(-150, -190, 300, 330, "rgba(10,14,60,.45)", 36); rect(-150, -200, 300, 330, C.cream, 36); home(0, 40, 6.2, "#FFE2D6"); text("HOMES", 0, 100, 60, C.ink); }, { s: h }); at2(540, 712, () => { rect(-60, -10, 120, 24, C.yel, 12); circ(0, -48, 19, C.yel); circ(0, 52, 19, C.yel); }, { s: d * 1.1 });
      at2(830, 740, () => { rect(-150, -190, 300, 330, "rgba(10,14,60,.45)", 36); rect(-150, -200, 300, 330, C.cream, 36); rect(-72, -160, 144, 200, "#8E86C9", 10); rect(-60, -148, 58, 188, "#C9C3EF"); rect(2, -148, 58, 188, "#C9C3EF"); poly([[0, -96], [-20, -66], [20, -66]], C.coral); poly([[0, -8], [-20, -38], [20, -38]], C.coral); text("LIFTS", 0, 100, 60, C.ink); }, { s: l });
      bird("hornbill", 540, G4, { t, s: 1.12, look: [Math.sin(t * 2) * 0.8, -0.6], open: talk(t, at("vo04", 4), fin("vo04")) }); two(t, at("vo04", 1), "BEFORE YOU BUY", at("vo04", 4), "DO ONE SUM", C.yel, 150, "#0F1A54");
    } else if (t < a3) { two(t, a1, "HOMES PER LIFT", t < a2 ? at("vo05", 8) : at("vo05", 12), t < a2 ? "LUXURY: 20 TO 30" : "NORMAL: 40 TO 60", t < a2 ? C.mint : C.yel, 116, "#0F1A54"); note("1 house = 1 home, drawn to scale|Rule of thumb, StarProperty", 1262); }
    else { two(t, a3, "600 ÷ 2 =", a3 + 0.12, "300 HOMES A LIFT", C.coralL, 120, "#0F1A54"); note("1 house = 1 home,|drawn to scale", 1262, 400); }
  }

  // ---------- 5. one breaks ----------
  const G5 = 1062;
  function broke(t) {
    const away = at("vo07", 2), pj = at("vo07", 8), three = at("vo07", 12), stop = at("vo07", 16), min = at("vo07", 20), s = pr(t, pj - 0.3, 0.55, E.io);
    rect(-60, -60, W + 120, H + 120, "#5B1F5E"); circ(540, 820, 860, "#6E2768"); circ(540, 820, 600, "#833070"); circ(540, 820, 360, "#9A3A78"); rect(-60, G5, W + 120, 900, "#3B1450"); rect(-60, G5, W + 120, 18, "#B14E7C");
    at2(-1150 * s, 0, () => { // two lifts, then one
      const off = t > away + 0.35; [290, 790].forEach((x, i) => motor(x, G5, 280, 150, i && off ? away * 3 : t * 3, i && off, t)); const k = clamp((t - away - 0.35) / 0.18), wob = hit(t, away + 0.35, 1) * Math.sin(t * 45) * 7;
      lift(290, G5, 280, 380, { num: Math.round(12 + 9 * Math.sin(t * 1.6)), t }); at2(790 + wob, G5, () => lift(0, 0, 280, 380, { num: 17, off }), { r: 0.05 * k });
      if (off) { cross(790, G5 - 190, 1.7, pop(t, away + 0.35, 0.3)); for (let i = 0; i < 7; i++) { const u = (t * 0.55 + i / 7) % 1; circ(790 + Math.sin(i * 9) * 90 + u * 30, G5 - 380 - u * 190, 16 + 36 * u, `rgba(255,246,227,${0.3 * (1 - u)})`); } }
      bird("hornbill", 540, G5 + 40, { t, s: 1.22, f: t > away ? 1 : -1, look: [0.8, -0.4], shock: hit(t, away + 0.4, 2.4), open: hit(t, away + 0.4, 1.8) });
    });
    if (s > 0) at2(1150 * (1 - s), 0, () => {
      const m = 30 * pr(t, at("vo07", 18), min + 0.45 - at("vo07", 18), E.io);
      [0, 1, 2, 3, 4, 5].forEach((i) => { const n = [1, 3, 4].indexOf(i), a = [three, three + 0.28, stop][n], off = n >= 0 && t > a, x = 115 + i * 170; lift(x, G5 - 130, 122, 230, { num: off ? "" : Math.round(8 + 6 * Math.sin(t * 1.3 + i)), off }); if (off) cross(x, G5 - 245, 0.82, pop(t, a, 0.3)); });
      rect(-60, G5 - 130, W + 120, 14, "#B14E7C"); rect(-60, G5 - 118, W + 120, 120, "#4A1A5B"); [0, 1, 2, 3, 4, 5].forEach((i) => { const n = [1, 3, 4].indexOf(i), a = [three, three + 0.28, stop][n], off = n >= 0 && t > a; motor(115 + i * 170, G5, 122, 70, off ? a * 3 : t * 3 + i, off, t); });
      for (let i = 0; i < 13; i++) { const p = pop(t, pj + 0.5 + i * (0.18 + 0.02 * i), 0.3); if (p > 0) bird(KIND[i % 3], 70 + i * 78 + (i % 2) * 10, G5 + 18 + (i % 3) * 18, { t: t + i, s: 0.74 * p, f: i % 4 === 3 ? -1 : 1, look: [0.5, -0.9], lid: 0.5 * pr(t, at("vo07", 18), 1.4), shock: hit(t, stop, 1.2) }); }
      if (t > at("vo07", 18) - 0.05) at2(540, 700, () => { const r = 132; circ(0, 8, r * 1.1, "rgba(27,12,70,.45)"); circ(0, 0, r * 1.1, C.ink); circ(0, 0, r, C.cream); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r * 0.94, -Math.PI / 2, -Math.PI / 2 + (m / 60) * TAU); g.closePath(); fill(C.coral); line([[0, 0], [Math.sin((m / 60) * TAU) * r * 0.86, -Math.cos((m / 60) * TAU) * r * 0.86]], C.ink, 10); circ(0, 0, 12, C.ink); }, { s: pop(t, at("vo07", 18) - 0.05, 0.35) });
    });
    if (t < pj - 0.12) two(t, at("vo07", 0), "600 HOMES.", away + 0.35, "ONE LIFT.", C.coralL, 170, "#2B0D3A"); else if (t < at("vo07", 18) - 0.05) two(t, pj - 0.1, "ONE PJ BUILDING:", three, "3 OF 6 STOPPED", C.coralL, 136, "#2B0D3A"); else two(t, at("vo07", 18) - 0.05, "PEOPLE WAITED", min, "30 MINUTES", C.yel, 150, "#2B0D3A");
    if (t > pj) { g.globalAlpha = pr(t, pj, 0.3); note("Petaling Jaya, over 1,000 units. Malay Mail, 2024", 1262); g.globalAlpha = 1; }
  }

  // ---------- 6. no fixed rule: the page is empty ----------
  function book(t) {
    const no = at("vo08", 3), nob = at("vo08", 9), op = pr(t, at("vo08", 2), 0.6, E.io);
    rect(-60, -60, W + 120, H + 120, "#0F4C4A"); circ(540, 860, 860, "#135E59"); circ(540, 860, 600, "#19736B"); circ(540, 860, 370, "#218A7E"); for (let i = 0; i < 16; i++) circ(rnd(i) * W, 500 + ((rnd(i + 40) * 900 - t * 22) % 900 + 900) % 900, 4 + rnd(i * 3) * 5, "rgba(255,246,227,.28)");
    const x = 540, y = 1010; [["#7A2E6B", "#99407F", 980, 0], ["#C98A1B", "#F2B33A", 880, 26], ["#2B2F73", "#474DA3", 1010, -14], ["#1C7F74", "#2FA796", 900, 18], ["#8F1E3D", "#C23A55", 1000, -8]].forEach(([d, c, w, o], i) => { const Y = 1094 + i * 172; rect(x - w / 2 + o, Y, w, 172, d, 18); rect(x - w / 2 + o, Y, w, 148, c, 18); [80, w - 130].forEach((q) => rect(x - w / 2 + o + q, Y, 22, 148, d)); });
    [-1, 1].forEach((s) => { const w = 400 * (s < 0 ? op : 1); if (s < 0 && op < 0.02) return; poly([[x, y + 10], [x + s * (w + 18), y - 16], [x + s * (w + 18), y - 400], [x, y - 372]], C.coralS); for (let i = 3; i >= 0; i--) poly([[x, y - 4 - i * 3], [x + s * (w - i * 6), y - 32 - i * 3], [x + s * (w - i * 6), y - 408 + i], [x, y - 380 + i]], i ? "#E3CDAE" : C.cream); if (s < 0 && op > 0.95) { const cx = x - w + 4, cy = y - 404; [[1, 0.06], [0.8, 0.5], [0.42, 0.86], [0.04, 1]].forEach(([a, b]) => line([[cx, cy], [cx + 190 * a, cy + 170 * b]], "#CDB692", 4)); [60, 110, 160].forEach((q) => { g.beginPath(); g.moveTo(cx + q, cy + q * 0.05); g.quadraticCurveTo(cx + q * 0.55, cy + q * 0.4, cx + q * 0.04, cy + q * 0.9); g.strokeStyle = "#CDB692"; g.lineWidth = 4; g.stroke(); }); } });
    if (op < 0.98) { const w = 400 * (1 - op); poly([[x, y + 10], [x + w + 18, y - 16], [x + w + 18, y - 400], [x, y - 372]], C.coral); if (op < 0.4) { g.globalAlpha = 1 - op / 0.4; at2(x + w / 2, y - 200, () => { text("HOMES", 0, -60, 82, C.cream); text("PER LIFT", 0, 20, 82, C.cream); rect(-120, 46, 240, 8, C.yel, 4); text("The rule", 0, 110, 50, C.yel); }, { sx: w / 400, sy: 1 }); g.globalAlpha = 1; } }
    if (op > 0.9) { const k = pop(t, no + 0.1, 0.35); at2(x + 200, y - 200, () => text("?", 0, 70, 220, "#DCC6A6"), { s: k }); const u = clamp((t - no) / 2.4), mx = x - 190 + 260 * u + Math.sin(t * 5) * 40, my = y - 170 - 240 * u + Math.cos(t * 6) * 22; if (t > no) at2(mx, my, () => { const f = Math.abs(Math.sin(t * 16)); ell(-17 * f - 4, -4, 20 * f + 5, 26, C.creamS, 0.4); ell(17 * f + 4, -4, 20 * f + 5, 26, C.cream, -0.4); ell(0, 0, 5, 19, "#7A4420"); }, { s: 1.25 }); }
    bird("owl", 905, 1094, { t, s: 1.3, f: -1, look: [0.8, t > no ? -0.4 : 0.5], shock: hit(t, no + 0.15, 1.8), open: talk(t, at("vo08", 0), fin("vo08")), w: t > nob ? 3.2 : 1.9 }); bird("hornbill", 165, 1094, { t, s: 1.2, look: [0.8, 0.2], shock: hit(t, nob, 1.6), lid: 0 });
    if (t < nob) two(t, at("vo08", 1), "MALAYSIA HAS", no, "NO FIXED RULE", C.yel, 142, "#062C30"); else two(t, nob - 0.05, "SO YOU DO", at("vo08", 12), "THE SUM", C.yel, 180, "#062C30");
  }

  // ---------- 7. at the viewing ----------
  function view(t) {
    const q1 = at("vo09", 6), q2 = at("vo09", 9), go = at("vo10", 3), end = fin("vo10") + 0.3, dawn = pr(t, at("vo10", 0) - 0.1, 0.8, E.io);
    sky(["#2B2580", "#3F329B", "#5B40AE", "#8A52B8", "#C76AB0"], 540, 1120, [900, 680, 470, 280], t, 70); at2(540, lerp(1240, 816, dawn), () => { circ(0, 0, 226, "#FF9E5E"); circ(0, 0, 184, C.yelS); circ(0, 0, 140, C.yel); }, { a: dawn });
    [[-30, 760, 190, "#4C3AA0"], [130, 880, 130, "#5A43AC"], [800, 820, 150, "#5A43AC"], [910, 700, 200, "#4C3AA0"]].forEach(([x, y, w, c]) => { rect(x, y, w, 500, c, 8); for (let r = 0; r < 9; r++) for (let q = 0; q * 38 < w - 40; q++) rect(x + 18 + q * 38, y + 26 + r * 44, 20, 24, (r * 7 + q * 3 + Math.round(x)) % 4 ? "#7C60C9" : C.yel, 3); });
    rect(-60, 1062, W + 120, 26, C.mint); rect(-60, 1088, W + 120, 60, C.mintS); rect(-60, 1130, W + 120, 900, "#4A1A5B"); carpark(1130, t);
    if (t < go - 0.12) {
      [[q1, 606, "HOW MANY HOMES?", C.coral, 1], [q2, 756, "HOW MANY LIFTS?", C.yel, 2]].forEach(([a, y, s, c, n]) => { const k = pop(t, a, 0.38); at2(540, y, () => { rect(-390, -55, 780, 128, "rgba(20,10,60,.45)", 34); rect(-390, -65, 780, 128, C.cream, 34); circ(-322, -1, 44, c); text(String(n), -322, 20, 58, n === 1 ? "#FFF" : C.ink); text(s, 48, 21, 61, C.ink); }, { s: k }); });
      two(t, at("vo09", 2), "AT THE VIEWING", at("vo09", 4), "ASK 2 QUESTIONS", C.yel, 130, "#171257");
      bird("hornbill", 330, 1064, { t, s: 1.25, look: [0.9, -0.1], open: talk(t, q1, fin("vo09")), w: t > q1 ? 3.3 : 1.9 }); bird("goose", 760, 1064, { t, s: 1.08, f: -1, hat: 1, look: [0.6, 0.1], shock: hit(t, q2, 1.8) });
    } else {
      const ring = clamp(1 - (t - go - 0.9) / 0.4), k = pop(t, go - 0.1, 0.4), mv = pr(t, end, 0.45, E.io); at2(540, lerp(836, 760, mv), () => { [-1, 1].forEach((s) => { at2(s * 104, -128, () => { ell(0, 0, 62, 46, C.coralS); ell(0, -6, 56, 40, C.coral); }, { r: s * 0.6 }); line([[s * 96, 118], [s * 128, 160]], C.ink, 20); }); face(0, 0, 146, 8, 0, t, ring); }, { s: k * lerp(1, 0.78, mv), r: ring * Math.sin(t * 40) * 0.05 });
      bird("hornbill", 175, 1064, { t, s: 1.25, look: [0.9, -0.6], shock: hit(t, go, 1.6), w: 3.2 + Math.sin(t * 8) * 0.2 }); bird("goose", 905, 1064, { t, s: 1.2, f: -1, hat: 1, look: [0.6, -0.4], w: t > end ? 3.2 : 1.9 });
      if (t < end) two(t, go - 0.1, "AND GO AT", go + 0.02, "8AM", C.yel, 210, "#171257"); else { two(t, end, "HOMES ÷ LIFTS", end + 0.15, "WHAT’S YOURS?", C.yel, 146, "#171257"); tag("Tell us in the comments", 540, 1000, 44, C.coral, "#FFF", { s: pop(t, end + 0.45, 0.4), r: -0.02 }); note("Rules of thumb. Ask the developer or the management.", 1262); }
    }
  }

  // ---------- the cut list: always the same zoom, in or out of something small ----------
  const cut0 = (v, d = 0.6) => [at(v, 0) - 0.4, d];
  const Z = { hall: cut0("vo02"), shaft: cut0("vo03"), sums: cut0("vo04"), broke: cut0("vo07"), book: cut0("vo08"), view: cut0("vo09") };
  const small = (x, y, w = 60) => ({ x: x - w / 2, y: y - (w * H) / W / 2, w });
  const inside = (t, [a, d]) => t >= a && t < a + d, prog = (t, [a, d]) => pr(t, a, d, E.io);
  const into = (t, z, outer, inner, R) => { const k = prog(t, z); nest(outer, inner, R, k, pr(k, 0, 0.25)); }, out = (t, z, outer, inner, R) => { const k = prog(t, z); nest(outer, inner, R, 1 - k, 1 - pr(k, 0.72, 0.28)); };
  function scene(t) {
    if (inside(t, Z.hall)) return into(t, Z.hall, () => tower(t), () => hall(t), small(TW.x + 9.4 * TW.c, TW.y + (LV + 0.5) * TW.f, 34));
    if (inside(t, Z.shaft)) return into(t, Z.shaft, () => hall(t), () => shaft(t), small(300, 880, 90));
    if (inside(t, Z.sums)) return out(t, Z.sums, () => sums(t), () => shaft(t), small(540, 940, 60));
    if (inside(t, Z.broke)) return into(t, Z.broke, () => sums(t), () => broke(t), small(870, 1000, 60));
    if (inside(t, Z.book)) return out(t, Z.book, () => book(t), () => broke(t), small(740, 800, 90));
    if (inside(t, Z.view)) return into(t, Z.view, () => book(t), () => view(t), small(740, 800, 90));
    ([[Z.hall, tower], [Z.shaft, hall], [Z.sums, shaft], [Z.broke, sums], [Z.book, broke], [Z.view, book]].find(([z]) => t < z[0]) || [0, view])[1](t);
  }
  // motion blur only while something races: between worlds, the lift past your floor, the climb up the 300 homes
  const buf = document.createElement("canvas"); buf.width = W; buf.height = H; const bg = buf.getContext("2d");
  function draw(t) {
    const run = [stops()[3][1] + 0.4, at("vo03", 23) + 0.3], up = [at("vo06", 0), at("vo06", 0) + 1.2], fast = Object.values(Z).some((z) => inside(t, z)) || [run, up].some(([a, b]) => t > a && t < b), n = fast ? 16 : 1;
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
