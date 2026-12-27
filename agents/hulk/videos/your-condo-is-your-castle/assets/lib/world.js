// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best and the reels after it.
// A walk through one home that thinks it is a castle: moat in the corridor -> what the law lets you add -> locks, a screen, a gate for a small prince -> inside your walls, fitted properly, like the rest of the building -> ask first -> before you buy -> the moat again, loops.
// cam(t) is the room the camera is in, STEP pixels apart. Rooms 0-6, then the whole building, then 8, 9 and room 0 again.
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
    const t = o.t || 0, seed = { hornbill: 1.3, goose: 0, king: 2.1 }[kind], c = mod(t + seed * 1.7, 3.1);
    const b = { look: [0.6, 0], shock: 0, lid: 0, open: 0, sq: 0, rot: 0, w: 1.9, s: 1, f: 1, air: 0, legs: true, blink: c < 0.14 ? Math.sin((c / 0.14) * Math.PI) : 0, ...o };
    if (b.shock > 0.3) b.blink = 0;
    const br = Math.sin(t * 2.6 + seed * 5) * 0.012, sq = b.sq + br;
    if (!b.air && b.legs) ell(x, y + 2, 58 * b.s, 9 * b.s, "rgba(20,10,60,.28)");
    at2(x, y - b.air, () => {
      if (kind === "hornbill") {
        if (b.legs) legs(C.billS);
        poly([[-34, -62], [-98, -34], [-86, -12], [-20, -30]], "#FFFDF6"); poly([[-72, -46], [-98, -34], [-92, -23], [-66, -34]], C.navyS);
        const body = () => { g.beginPath(); g.moveTo(-50, -62); g.bezierCurveTo(-52, -120, -28, -174, 14, -174); g.bezierCurveTo(52, -174, 58, -130, 54, -86); g.bezierCurveTo(50, -34, 26, -14, 0, -14); g.bezierCurveTo(-30, -14, -48, -32, -50, -62); };
        body(); fill(C.navy); clip(body, () => { ell(-46, -60, 44, 90, C.navyS, 0.2); ell(30, -52, 36, 50, "#FFFDF6"); ell(26, -168, 40, 14, C.navyL, -0.1); if (b.suit) b.suit(); });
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
  // ---------- the cut list: a walk through one home. The camera is a number of rooms from the corridor; room 10 is the corridor again ----------
  const F = Q.film, FL = 960, STEP = 1160, w1 = (v, i) => at(v, i);
  const UP = fin("vo10") + 0.12, ZOOM = [fin("vo07") + 0.3, 0.55], DROP = [fin("vo08") + 0.5, 0.5];
  const PANS = [[fin("vo01") + 0.04, 0, 1], [fin("vo02") + 0.08, 1, 2], [w1("vo04", 0) - 0.44, 2, 3], [w1("vo05", 0) - 0.5, 3, 4], [w1("vo06", 0) - 0.48, 4, 5], [fin("vo06") + 0.12, 5, 6], [fin("vo09") + 0.1, 8, 9], [UP, 9, 10]];
  const cam = (t) => { if (t >= DROP[0] && t < PANS[6][0]) return 8; let c = 0; for (const [a, p, q] of PANS) if (t >= a) c = lerp(p, q, pr(t, a, 0.48, E.io)); return c; };
  // ---------- things ----------
  const WET = "#7FD8FF";
  const blinkAt = (t, sd) => { const c = mod(t + sd, 2.9); return c < 0.14 ? Math.sin((c / 0.14) * Math.PI) : 0; };
  const burst = (x, y, r, t, t0, c = "#FFFBE6", n = 10) => { const k = (t - t0) / 0.32; if (k < 0 || k > 1) return; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 0.2, p = r * (0.75 + 0.6 * E.out(k)), q = r * (0.75 + 1.05 * E.out(k)); line([[x + Math.cos(a) * p, y + Math.sin(a) * p], [x + Math.cos(a) * q, y + Math.sin(a) * q]], c, 13 * (1 - k)); } };
  const drop = (x, y, s, c = WET) => at2(x, y, () => { g.beginPath(); g.moveTo(0, -18); g.quadraticCurveTo(16, 4, 0, 14); g.quadraticCurveTo(-16, 4, 0, -18); fill(c); }, { s });
  const badge = (x, y, r, ok, s = 1) => at2(x, y, () => { circ(0, 5, r, "rgba(16,8,48,.35)"); circ(0, 0, r, ok ? C.mint : C.coral); ok ? line([[-r * 0.42, 0], [-r * 0.1, r * 0.34], [r * 0.46, -r * 0.34]], "#FFF", r * 0.24) : [1, -1].forEach((q) => line([[-r * 0.34, -r * 0.34 * q], [r * 0.34, r * 0.34 * q]], "#FFF", r * 0.24)); }, { s });
  const limb = (a, b, bx, by, c, w) => { g.beginPath(); g.moveTo(...a); g.quadraticCurveTo((a[0] + b[0]) / 2 + bx, (a[1] + b[1]) / 2 + by, ...b); g.strokeStyle = c; g.lineWidth = w; g.lineCap = "round"; g.stroke(); };
  const heart = (x, y, s, c, r = 0) => at2(x, y, () => { g.beginPath(); g.moveTo(0, 32); g.bezierCurveTo(-54, -4, -32, -44, 0, -16); g.bezierCurveTo(32, -44, 54, -4, 0, 32); fill(c); }, { s, r });
  const say = (s, x, y, size, k, { tx = 1, bg = "#FFFFFF", fg = "#E8364F" } = {}) => { if (k > 0) at2(x, y, () => { g.font = `800 ${size}px Outfit`; const w = g.measureText(s).width + size * 0.9, h = size * 1.5; poly([[tx * w * 0.24, h * 0.3], [tx * w * 0.44, h * 0.3], [tx * (w * 0.5 + 34), h * 0.5 + 36]], bg); rect(-w / 2, -h / 2 + 8, w, h, "rgba(27,17,71,.3)", h * 0.4); rect(-w / 2, -h / 2, w, h, bg, h * 0.4); text(s, 0, size * 0.35, size, fg); }, { s: k }); };
  const tent = (a, c1, c2, b, w0, w1, c, dots) => {
    const P = (u) => { const v = 1 - u; return [0, 1].map((k) => v * v * v * a[k] + 3 * v * v * u * c1[k] + 3 * v * u * u * c2[k] + u * u * u * b[k]); }, L = [], R = [], D = [];
    for (let i = 0; i <= 16; i++) { const u = i / 16, p = P(u), q = P(Math.min(1, u + 0.02)), r = P(Math.max(0, u - 0.02)), d = Math.hypot(q[0] - r[0], q[1] - r[1]) || 1, nx = -(q[1] - r[1]) / d, ny = (q[0] - r[0]) / d, w = lerp(w0, w1, u) / 2; L.push([p[0] + nx * w, p[1] + ny * w]); R.unshift([p[0] - nx * w, p[1] - ny * w]); if (dots && i > 4 && i % 2) D.push([p[0] + nx * w * 0.42, p[1] + ny * w * 0.42, w * 0.34]); }
    poly([...L, ...R], c); circ(a[0], a[1], w0 / 2, c); circ(b[0], b[1], w1 / 2, c); 
  };
  // ---------- castle parts ----------
  const ST = "#9A92D6", SD = "#756CB8", SL = "#BDB6EC";
  const stone = (x, y, w, h, c = ST, d = SD, l = SL, b = 46) => clip(() => { g.beginPath(); g.rect(x, y, w, h); }, () => { rect(x, y, w, h, d); for (let j = 0; j * b < h + b; j++) for (let i = -1; i * b * 1.9 < w + b * 2; i++) { const q = rnd(i * 7 + j * 13 + Math.round(x)); rect(x + i * b * 1.9 + (j % 2 ? b * 0.95 : 0) + 3, y + j * b + 3, b * 1.9 - 6, b - 6, q > 0.82 ? l : q < 0.14 ? mix(c, d, 0.45) : c, 7); } });
  const merlons = (x, y, w, n, h, c = ST, l = SL) => { const p = w / (n * 2 - 1); for (let i = 0; i < n; i++) { rect(x + i * 2 * p, y - h, p, h + 2, c, [6, 6, 0, 0]); rect(x + i * 2 * p, y - h, p, 9, l, [6, 6, 0, 0]); } };
  const flag = (x, y, s, t, c, f = 1) => at2(x, y, () => { rect(-4, -96, 8, 98, C.cream, 4); circ(0, -98, 8, C.yel); g.beginPath(); g.moveTo(4, -92); for (let i = 1; i <= 8; i++) g.lineTo(4 + i * 11, -92 + 7 * Math.sin(t * 6 - i * 0.8) * (i / 8)); g.lineTo(70, -66 + 6 * Math.sin(t * 6 - 5)); for (let i = 8; i >= 0; i--) g.lineTo(4 + i * 11, -44 + 7 * Math.sin(t * 6 - i * 0.8) * (i / 8)); g.closePath(); fill(c); }, { sx: s * f, sy: s });
  const crown = (x, y, s, r = 0) => at2(x, y, () => { poly([[-34, 0], [-40, -40], [-18, -20], [0, -50], [18, -20], [40, -40], [34, 0]], C.yel); rect(-36, -9, 72, 15, C.yelS, 6); circ(0, -50, 7, C.coral); [-40, 40].forEach((q) => circ(q, -40, 6, C.mint)); circ(0, -2, 5, C.coral); }, { s, r });
  const pan = (x, y, s, r = 0) => at2(x, y, () => { rect(-52, -14, 104, 12, "#5E6796", 6); g.beginPath(); g.arc(0, -10, 44, Math.PI, 0); g.closePath(); fill("#8E9ACB"); g.beginPath(); g.arc(-8, -12, 32, Math.PI, Math.PI * 1.5); g.lineWidth = 7; g.strokeStyle = "#C7D0F2"; g.lineCap = "round"; g.stroke(); rect(-128, -20, 82, 15, "#5E6796", 7); circ(-116, -12, 4, C.ink); }, { s, r }); // a saucepan is a helmet
  const who = (kind, x, y, o, hat) => { bird(kind, x, y, o); if (hat) at2(x, y - (o.air || 0), hat, { sx: (o.s || 1) * (o.f || 1) * (1 + (o.sq || 0) * 0.7), sy: (o.s || 1) * (1 - (o.sq || 0)), r: o.rot || 0 }); };
  const kingHat = (r = -0.06) => () => crown(4, -168, 0.86, r), panHat = () => pan(0, -152, 0.98, -0.08);
  const guard = () => { rect(2, -238, 58, 30, C.navy, 12); rect(-2, -216, 66, 13, C.navyL, 6); poly([[46, -208], [86, -200], [50, -197]], C.ink); circ(31, -225, 8, C.yel); };
  const padlock = (x, y, s, c, open = 0) => at2(x, y, () => { g.beginPath(); g.arc(0, -26 - 12 * open, 22, Math.PI, 0); g.lineTo(22, -8); g.moveTo(-22, -26 - 12 * open); g.lineTo(-22, -8 - 12 * open); g.lineWidth = 12; g.strokeStyle = "#D9DEF2"; g.lineCap = "butt"; g.stroke(); rect(-36, -14, 72, 58, c, 14); rect(-36, -14, 72, 14, "rgba(255,255,255,.28)", [14, 14, 0, 0]); circ(0, 12, 9, C.ink); rect(-4, 12, 8, 20, C.ink, 4); }, { s });
  // ---------- new cast: the prince, the burglar, the crocodile, the lancers, the macaque ----------
  function prince(x, y, t, o = {}) { // a very small king on a very fast horse
    const p = { s: 1, f: 1, r: 0, sq: 0, look: [0.5, 0], shock: 0, joy: 0, horse: 1, tilt: 0, open: 0, cape: 1, sh: 1, ...o };
    if (p.sh) ell(x, y + 3, 62 * p.s, 9 * p.s, "rgba(20,10,60,.28)");
    at2(x, y, () => {
      if (p.cape) { const q = 10 * Math.sin(t * 11); poly([[-24, -92], [-104, -58 + q], [-96, -14 + q * 0.6], [-34, -22]], C.coralS); poly([[-24, -92], [-92, -66 + q], [-86, -34 + q * 0.6], [-30, -40]], C.coral); }
      if (p.horse) at2(26, -30, () => { rect(-62, -7, 150, 13, "#A5673A", 6); circ(-62, 0, 14, C.ink); circ(-62, 0, 6, C.cream); at2(92, -10, () => { poly([[-26, 20], [-12, -44], [18, -50], [52, -14], [40, 6], [10, -4], [8, 24]], "#FF9CC8"); line([[-22, 8], [-10, -40], [8, -56]], "#7A3FA8", 13); circ(18, -30, 6, C.ink); rect(34, -12, 14, 9, C.coral, 4); }, { r: 0.08 * Math.sin(t * 13) }); }, { r: -0.42 });
      [-14, 14].forEach((q) => line([[q, -14], [q + 3, -2], [q + 14, -2]], C.bill, 6));
      circ(0, -60, 50, "#FFD84D"); clip(() => { g.beginPath(); g.arc(0, -60, 50, 0, TAU); }, () => { ell(-30, -34, 48, 34, "#F2B632", 0.3); ell(16, -34, 26, 24, "#FFEFA8"); });
      const e = { look: p.look, shock: p.shock, lid: 0, blink: p.shock > 0.3 ? 0 : blinkAt(t, 1.1) }; [2, 32].forEach((q) => p.joy ? smileUp(q, -72, 10) : eye(q, -74, 12, e, "#F2B632"));
      ell(-12, -54, 8, 5, "#FFA04D"); poly([[14, -66], [42, -58], [14, -50]], C.bill); if (p.open) poly([[14, -54], [34, -48], [14, -42 + 8 * p.open]], C.billS);
      ell(-8, -48, 20, 13, "#F2B632", 0.5 + 0.3 * Math.sin(t * 9)); crown(6 + 10 * p.tilt, -104 + 14 * p.tilt, 0.72, 0.5 * p.tilt - 0.05);
    }, { sx: p.s * p.f * (1 + 0.7 * p.sq), sy: p.s * (1 - p.sq), r: p.r });
  }
  const smileUp = (x, y, r) => { g.beginPath(); g.arc(x, y + r * 0.35, r * 0.8, Math.PI + 0.2, TAU - 0.2); g.lineWidth = r * 0.4; g.strokeStyle = C.ink; g.lineCap = "round"; g.stroke(); };
  const FU = "#8E8078", FD = "#3A3038", FB = "#E3D6C6";
  function musang(x, y, t, o = {}) { // a civet: born with a mask
    const p = { s: 1, f: 1, r: 0, sq: 0, look: [0.7, 0], shock: 0, lid: 0.2, dizzy: 0, arm: [58, -96], sack: 1, step: 0, ...o }, a = Math.sin(p.step) * 16;
    ell(x, y + 3, 66 * p.s, 9 * p.s, "rgba(10,5,40,.4)");
    at2(x, y, () => {
      const w = 12 * Math.sin(t * 3); tent([-20, -36], [-110, -10], [-150, -90 + w], [-104, -150 + w], 30, 20, FU, 0); [[-70, -30, 0.5], [-112, -58, 1.1], [-126, -100, 1.5]].forEach(([u, v, r]) => ell(u, v + w * 0.4, 8, 16, FD, r)); circ(-104, -150 + w, 13, FD);
      if (p.sack) { circ(-52, -112, 46, "#C99A5B"); circ(-60, -120, 32, "#DDB277"); line([[-22, -146], [8, -128]], "#A87A3E", 12); }
      line([[-14, -30], [-14 + a, -4], [4 + a, -3]], FD, 15); line([[16, -30], [16 - a, -4], [34 - a, -3]], FD, 15);
      const body = () => { g.beginPath(); g.ellipse(0, -84, 42, 62, 0, 0, TAU); }; body(); fill(C.cream); clip(body, () => { for (let i = 0; i < 6; i++) rect(-60, -146 + i * 26, 120, 13, C.ink); });
      limb([10, -112], p.arm, 6, 18, FU, 17); circ(p.arm[0], p.arm[1], 13, FD);
      at2(10, -160, () => {
        circ(-26, -40, 16, FD); circ(20, -44, 16, FD); circ(20, -42, 8, "#C48A8A"); ell(0, -12, 50, 40, FU); ell(42, 2, 34, 20, FB, 0.12); circ(72, -4, 9, C.ink); ell(16, -16, 46, 17, FD, 0.08); ell(-20, 6, 18, 14, FB, 0.3); line([[-14, -44], [-6, -34]], FB, 9);
        line([[44, 14], [58, 13]], FD, 5); g.beginPath(); g.moveTo(-48, -22); g.bezierCurveTo(-46, -66, 40, -70, 44, -30); g.quadraticCurveTo(0, -40, -48, -22); fill(C.ink); circ(-4, -62, 10, C.ink);
        const e = { look: p.look, shock: p.shock, lid: p.lid, blink: p.shock > 0.3 ? 0 : blinkAt(t, 0.7) }; p.dizzy ? [6, 34].forEach((q) => [1, -1].forEach((k) => line([[q - 8, -18 - 8 * k], [q + 8, -18 + 8 * k]], C.cream, 6))) : [6, 34].forEach((q) => eye(q, -18, 12, e, FD));
      }, { r: 0.05 * Math.sin(t * 2.2) });
    }, { sx: p.s * p.f * (1 + 0.7 * p.sq), sy: p.s * (1 - p.sq), r: p.r });
  }
  const CG = "#3FB56B", CD = "#2A8A56", CL = "#A6E39A";
  function croc(x, y, s, f, t, { open = 0, look = [0.5, 0], shock = 0, sad = 0 } = {}) {
    at2(x, y, () => {
      const w = 8 * Math.sin(t * 3); poly([[-120, 26], [-300, 40 + w], [-330, 18 + w * 1.6], [-120, 74]], CD); [-90, -10].forEach((q) => { ell(q, 76, 26, 16, CD); });
      ell(-60, 44, 128, 42, CG); ell(-60, 62, 112, 24, CL); for (let i = 0; i < 6; i++) poly([[-164 + i * 34, 14 - (i > 0 && i < 5 ? 6 : 0)], [-148 + i * 34, -12], [-130 + i * 34, 12]], CD);
      at2(46, 26, () => { poly([[-10, 4], [150, 12], [146, 30], [-10, 34]], CD); for (let i = 0; i < 5; i++) poly([[24 + i * 24, 12], [32 + i * 24, -4], [40 + i * 24, 13]], "#FFFFFF"); }, { r: 0.05 + 0.34 * open });
      ell(44, 16, 56, 38, CG); rect(40, -8, 156, 34, CG, 17); circ(182, -10, 14, CG); circ(186, -14, 5, CD); for (let i = 0; i < 5; i++) poly([[78 + i * 24, 24], [86 + i * 24, 40], [94 + i * 24, 24]], "#FFFFFF");
      [[20, -26], [52, -24]].forEach(([a, b]) => { circ(a, b, 23, CG); eye(a + 2, b - 3, 15, { look, shock, lid: sad ? 0.35 : 0, blink: shock > 0.3 ? 0 : blinkAt(t, 1.9) }, CD); }); ell(76, 12, 10, 6, "#FF9CB8");
    }, { sx: s * f, sy: s });
  }
  function lancer(x, y, s, t, hitAt, sd) { // a mosquito in full armour, seen from the front
    const h = t >= hitAt ? 1 : 0, j = h ? hit(t, hitAt, 0.7) * Math.sin((t - hitAt) * 60) * 9 : 0;
    at2(x + j, y, () => {
      [-1, 1].forEach((q) => at2(q * 14, -26, () => { g.save(); g.globalAlpha *= 0.62; ell(52, -18, 58, 20, "#DDF4FF", -0.3); g.restore(); }, { sx: q, sy: h ? 1 - 0.4 * Math.abs(Math.sin(t * 9 + sd)) : Math.sin(t * 74 + sd) * 0.9 }));
      [-1, 1].forEach((q) => [0, 1, 2].forEach((k) => line([[q * 14, 14 + k * 6], [q * (50 + k * 8), 4 + k * 22], [q * (42 + k * 14), 50 + k * 20]], "#4A3A78", 5)));
      ell(0, 30, 21, 42, "#6B57A8"); [12, 30, 48].forEach((q) => rect(-19, q, 38, 7, "#CDBBFF", 3)); circ(0, -18, 33, "#8E9ACB"); g.beginPath(); g.arc(-6, -24, 22, Math.PI, Math.PI * 1.45); g.lineWidth = 6; g.strokeStyle = "#D9E0FA"; g.lineCap = "round"; g.stroke(); rect(-27, -26, 54, 20, C.ink, 9);
      h ? [-12, 12].forEach((q) => [1, -1].forEach((k) => line([[q - 6, -16 - 6 * k], [q + 6, -16 + 6 * k]], "#FFF", 4))) : [-12, 12].forEach((q) => { circ(q, -16, 8, "#FFFFFF"); circ(q, -14, 4, C.coralS); });
      at2(0, -50, () => { ell(0, -16, 9, 24, [C.coral, C.yel, C.mint][sd % 3], 0.3 * Math.sin(t * 8 + sd)); });
      if (!h) { poly([[-9, 0], [9, 0], [3, 74], [-3, 74]], C.cream); [14, 38, 58].forEach((q) => rect(-7 + q * 0.07, q, 14 - q * 0.14, 9, C.coral)); circ(0, 0, 13, C.yel); } else { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(34, 16, -34, 34, 10, 50); g.bezierCurveTo(44, 62, 60, 40, 44, 28); g.lineWidth = 10; g.strokeStyle = C.cream; g.lineCap = "round"; g.stroke(); circ(0, 0, 13, C.yel); }
    }, { sx: s * (1 + 0.25 * hit(t, hitAt, 0.3)), sy: s * (1 - 0.2 * hit(t, hitAt, 0.3)), r: h ? 0.5 * (sd % 2 ? 1 : -1) * pr(t, hitAt + 0.2, 0.5) : 0.1 * Math.sin(t * 9 + sd) });
  }
  function macaque(x, y, s, t, k) { // flat on the screen; k = how flat
    const B = "#A8764A", BD = "#7E5231", FC = "#F6C9A4", PL = "#E9A982";
    at2(x, y, () => {
      const hand = (u, v, r) => at2(u, v, () => { [-30, -10, 10, 30].forEach((q) => rect(q - 8, -62 + Math.abs(q) * 0.3, 16, 52, PL, 8)); ell(0, 0, 36, 30, PL); ell(0, 2, 22, 17, FC); }, { r }); limb([-90, 70], [-190, -50], -30, 30, B, 42); limb([90, 70], [190, -50], 30, 30, B, 42); hand(-196, -66, -0.25); hand(196, -66, 0.25);
      ell(0, 130, 108, 100, B); ell(0, 140, 72, 76, "#D9AE84"); [-1, 1].forEach((q) => { circ(q * 122, -10, 34, B); circ(q * 122, -10, 21, FC); }); circ(0, -16, 116, B); poly([[-22, -128], [0, -168], [22, -128]], BD); ell(0, -112, 44, 18, BD);
      ell(-38, -28, 48, 50, FC); ell(38, -28, 48, 50, FC); ell(0, 32, 84, 58, FC);
      const e = { look: [-0.9, 0.7], shock: k, lid: 0, blink: k > 0.3 ? 0 : blinkAt(t, 0.3) }; [-38, 38].forEach((q) => eye(q, -30, 27, e, "#E0A880")); ell(0, 8, 30 + 10 * k, 16, "#E58F78"); ell(-10, 8, 5, 6, BD); ell(10, 8, 5, 6, BD);
      ell(12, 52, 46 + 8 * k, 20, "#7A2436"); ell(16, 60, 34, 11, "#FF7E8E"); rect(-26, 34, 70, 11, "#FFFFFF", 4);
    }, { sx: s * (1 + 0.16 * k), sy: s * (1 - 0.12 * k) });
  }
  // ---------- 0: the corridor, with a moat. Its clock runs through the loop ----------
  const PIT = 1084, DRAIN = w1("vo01", 7) + 0.16, POP = w1("vo01", 5) - 0.02;
  const level = (u) => (u < 0 ? lerp(PIT + 4, 990, pr(u, -4.5, 2.9, E.io)) : lerp(990, PIT + 4, pr(u, DRAIN, 0.75, E.in)));
  function duck(x, y, t, s = 1) { at2(x, y, () => { ell(0, 0, 34, 22, C.yel); circ(20, -24, 19, C.yel); poly([[34, -28], [54, -22], [34, -16]], C.bill); circ(26, -29, 4, C.ink); ell(-8, -4, 16, 9, C.yelS); }, { r: 0.08 * Math.sin(t * 3), s }); }
  function boat(x, y, t, r, shock) { // the neighbour comes home with the shopping, by sea
    at2(x, y, () => {
      const q = Math.sin(t * 5); rect(-104, -92, 62, 76, "#E9C08A", 6); [[-90, C.coral], [-68, C.mint]].forEach(([a, c]) => circ(a, -98, 15, c)); line([[-54, -96], [-42, -140]], "#F4E3B0", 13); bird("king", 2, 4, { t, s: 1.12, legs: false, air: 0.01, look: [0.7, -0.2], shock, open: shock * 0.7, w: shock ? -1.9 : 1.1 + 0.4 * q });
      if (!shock) line([[44 + 20 * q, -52], [92 + 34 * q, 52]], "#C98A4B", 10);
      g.beginPath(); g.moveTo(-136, -26); g.lineTo(136, -26); g.quadraticCurveTo(118, 36, 72, 38); g.lineTo(-86, 38); g.quadraticCurveTo(-126, 30, -136, -26); fill(C.coralS); g.beginPath(); g.moveTo(-136, -26); g.lineTo(136, -26); g.lineTo(128, -4); g.lineTo(-130, -4); g.closePath(); fill(C.coral); rect(-142, -34, 284, 13, C.cream, 6);
    }, { r, s: 0.94 });
  }
  function corridor(u, t) {
    rect(-40, 0, STEP, FL, "#5C49B4"); rect(-40, 520, STEP, 440, "#6D59C8"); rect(-40, FL - 44, STEP, 44, "#4A3A9A"); [160, 920].forEach((x) => { rect(x - 24, 520, 48, 20, C.yel, 8); glow(x, 560, 190, "#FFE9A8", 0.42); });
    [[-10, "12-02"], [886, "12-04"]].forEach(([x, n]) => { rect(x, 628, 200, FL - 628, "#3F3088"); rect(x + 14, 642, 172, FL - 642, "#8A74DE"); rect(x + 32, 668, 136, 110, "#7C66D0", 8); rect(x + 32, 800, 136, 130, "#7C66D0", 8); circ(x + 158, 806, 9, C.yel); tag(n, x + 100, 604, 24, C.cream, C.ink, { h: 34 }); });
    const cs = at("vo01", 4), up = u < 0 ? 0 : pr(u, cs - 0.04, 0.45, E.spring), kick = hit(u, cs, 0.5);
    [[352, -1], [728, 1]].forEach(([x, f]) => { const y = lerp(646, 562, up); stone(x - 46, y, 92, FL - y); merlons(x - 54, y, 108, 3, 24); if (up > 0.02) flag(x, y - 22, 0.62 * up, t, f < 0 ? C.coral : C.mint, f); rect(x - 13, y + 60, 26, 52, C.ink, 13); });
    at2(540, FL, () => { stone(-150, -340, 300, 340); merlons(-158, -340, 316, 5, 30); g.beginPath(); g.moveTo(-104, 0); g.lineTo(-104, -196); g.arc(0, -196, 104, Math.PI, 0); g.lineTo(104, 0); g.closePath(); fill(C.ink); clip(() => { g.beginPath(); g.rect(-96, -300, 192, 300); }, () => { glow(0, -90, 190, "#FFB35C", 0.8); }); tag("12-03", 0, -318, 30, C.yel, C.ink, { h: 42 }); }, { sy: 1 + 0.03 * kick });
    // the pit
    rect(-40, FL, STEP, PIT - FL, "#2A5F9E"); for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) rect(-34 + i * 74, FL + 8 + j * 60, 66, 52, (i + j) % 2 ? "#3C7CC0" : "#3672B4", 6); rect(-40, FL - 6, STEP, 14, C.cream);
    const L = level(u), full = clamp((PIT - L) / 94), dry = 1 - full, bob = 5 * Math.sin(t * 2.6) * full;
    clip(() => { g.beginPath(); g.rect(-60, 0, STEP + 60, PIT); }, () => {
      duck(352 + 30 * Math.sin(t * 0.9) * full, Math.min(L + 2, PIT - 22) + bob * 0.6, t);
      const ci = u < 0 ? pr(u, -2.7, 1.5) : 1; croc(lerp(1600, 978, ci) + 10 * Math.sin(t * 1.4) * full, Math.min(L - 4, PIT - 92) + bob, 0.98, -1, t, { open: u > 0 ? (dry > 0.7 ? 0.1 : 0.45 + 0.45 * Math.sin(t * 5)) : 0.3 + 0.3 * Math.sin(t * 5), shock: u > DRAIN ? pr(u, DRAIN + 0.2, 0.3) : 0, look: dry > 0.6 ? [0.2, 0.9] : [0.8, 0] });
    });
    // the drawbridge and its king
    const kx = 512, ky = 1046; line([[446, 704], [398, 1040]], "#D9DEF2", 9); line([[634, 704], [682, 1040]], "#D9DEF2", 9); poly([[438, FL - 8], [642, FL - 8], [700, 1056], [380, 1056]], "#8A5526"); for (let i = 0; i < 5; i++) { const a = i / 5, b = (i + 0.86) / 5; poly([[438 + 204 * a, FL - 8], [438 + 204 * b, FL - 8], [380 + 320 * b, 1050], [380 + 320 * a, 1050]], "#C98A4B"); } rect(376, 1048, 328, 14, "#6B3B1C", 6);
    if (u < -0.5) { // refilling the moat with a garden hose
      const inn = pr(u, -5.5, 0.6), on = u > -4.6 && u < -1.6, drop = pr(u, -1.55, 0.35, E.in); who("hornbill", kx - 14, ky - 60 * (1 - inn) + (u > -0.62 ? -26 * Math.sin(Math.PI * clamp((u + 0.62) / 0.12)) : 0), { t, s: 1.62 * lerp(0.82, 1, inn), look: on ? [0.5, 0.8] : u < -4.6 ? [Math.sin(u * 5) > 0 ? 1 : -1, 0] : [0.6, 0], w: on ? 0.5 : 1.9, a: 1 }, kingHat());
      if (drop < 1) { limb([kx - 10, 960], [kx + 92, 898 + 200 * drop], 30, 60, C.mintS, 17); rect(kx + 84, 884 + 200 * drop, 44, 24, C.yel, 7); if (on) { g.beginPath(); g.moveTo(kx + 126, 896); g.quadraticCurveTo(kx + 220, 860, kx + 250, L); g.lineWidth = 17 + 3 * Math.sin(t * 40); g.strokeStyle = "#9FE3FF"; g.lineCap = "round"; g.stroke(); [0, 1, 2].forEach((i) => { const q = mod(t * 3 + i / 3, 1); circ(kx + 250 + (i - 1) * 46 * q, L - 40 * Math.sin(Math.PI * q), 9 * (1 - q), "#D6F4FF"); }); } }
    } else { const sh = u > DRAIN ? pr(u, DRAIN + 0.15, 0.25) : 0, pr2 = u > cs - 0.05 && u < w1("vo01", 5) ? 1 : 0; who("hornbill", kx - 14, ky - 34 * kick, { t, s: 1.62, look: sh ? [-0.8, 0.9] : u > POP ? [-1, 0.5] : [0.6, 0], shock: sh, open: sh * 0.9 + pr2 * 0.6, w: sh ? -1.9 + 0.3 * Math.sin(t * 18) : pr2 ? -1.75 : 1.9 }, kingHat()); }
    const wat = () => { g.beginPath(); g.moveTo(-60, PIT); for (let x = -60; x <= STEP; x += 30) g.lineTo(x, L + 6 * full * Math.sin(x * 0.017 + t * 3)); g.lineTo(STEP, PIT); g.closePath(); };
    const bx = u < 0 ? lerp(-330, 176, pr(u, -2.3, 1.9, E.out)) : 176; boat(bx, Math.min(L + 2, PIT - 40) + bob, t, u > 0 ? -0.17 * pr(u, DRAIN + 0.6, 0.2, E.back) : 0.03 * Math.sin(t * 2.4) * full, u > DRAIN + 0.3 ? 1 : 0);
    // the management pulls the plug
    if (u > POP && u < 5) { const k = pr(u, POP, 0.32, E.back), y = lerp(PIT + 340, PIT, k), up2 = pr(u, w1("vo01", 7) - 0.08, 0.22, E.back); clip(() => { g.beginPath(); g.rect(-60, 0, STEP + 60, PIT); }, () => who("goose", 838, y, { t, s: 1.42, f: -1, look: [0.6, 0], open: up2 * 0.5, w: lerp(1.2, -2.1, up2), sq: -0.05 * hit(u, POP + 0.1) }, guard)); if (up2 > 0) at2(930, lerp(980, 872, up2), () => { for (let i = 0; i < 6; i++) circ(3 * Math.sin(i + t * 9), 40 + i * 22, 8, "#D9DEF2"); rect(-44, -12, 88, 34, C.ink, 9); rect(-34, -30, 68, 22, "#3B3270", 9); circ(0, -36, 9, "#D9DEF2"); }); burst(838, 960, 130, u, POP + 0.05, "#CFF1FF", 9); }
    if (full > 0.02) { g.save(); g.globalAlpha *= 0.6; wat(); fill("#3FA9F0"); g.restore(); g.save(); g.globalAlpha *= 0.85; g.beginPath(); for (let x = -60; x <= STEP; x += 30) g[x < -30 ? "moveTo" : "lineTo"](x, L + 6 * full * Math.sin(x * 0.017 + t * 3)); g.lineWidth = 7; g.strokeStyle = "#D6F4FF"; g.stroke(); g.restore(); if (u > DRAIN) [54, 34, 16].forEach((r, i) => { g.beginPath(); g.ellipse(330, L + 12, r * 1.5, r * 0.34, 0, t * 14 + i, t * 14 + i + 4.6); g.lineWidth = 6; g.strokeStyle = "#D6F4FF"; g.stroke(); }); }
    if (u > DRAIN + 0.55 && u < 6) say("MY MOAT!", 236, 592, 46, pr(u, DRAIN + 0.55, 0.22, E.back), { tx: 1 });
  }
  // ---------- 1: the great hall. What the law lets you add ----------
  function hall(t) {
    const DEF = w1("vo02", 4), W3 = [w1("vo02", 6) - 0.12, w1("vo02", 7) - 0.1, w1("vo02", 8) - 0.06], roll = pr(t, w1("vo02", 1) - 0.1, 0.45, E.out);
    rect(-40, 0, STEP, FL, "#1D5E80"); stone(-40, 500, STEP, 460, "#2D7B9C", "#1D5E80", "#4397B7", 58); [70, 1010].forEach((x, i) => { rect(x - 42, 520, 84, 250, i ? C.mintS : C.coralS); poly([[x - 42, 770], [x, 812], [x + 42, 770]], i ? C.mintS : C.coralS); crown(x, 662, 0.7); });
    rect(-40, FL - 12, STEP, 12, C.coral);
    at2(606, 520, () => { const h = 146 * roll; rect(-322, 4, 644, h, "#D9B98A", 4); rect(-314, 0, 628, h, C.cream, 4); if (roll > 0.8) { text("BY-LAW 22(3)", 0, 60, 44, C.coralS); text("\u201cA proprietor may install\u2026\u201d", 0, 116, 41, C.ink); } [0, h].forEach((y) => { rect(-346, y - 15, 692, 30, "#A5673A", 15); circ(-346, y, 21, C.yel); circ(346, y, 21, C.yel); }); });
    const arm = t >= DEF, sq = 0.16 * hit(t, DEF + 0.16, 0.5) * Math.cos((t - DEF) * 24); at2(196, FL, () => { rect(-124, -250, 248, 214, C.coralS, 40); rect(-104, -232, 208, 180, C.coral, 34); rect(-140, -128, 44, 128, C.coralS, 18); rect(96, -128, 44, 128, C.coralS, 18); rect(-110, -92, 220, 74, "#FF7C72", 18); }, { s: 1 });
    who("hornbill", 190, FL - 34, { t, s: 1.42, look: arm ? [1, 0.3] : [0.7, -0.6], w: arm ? 0.42 : 1.9, open: arm ? 0.5 : 0, sq }, arm && t > DEF + 0.14 ? panHat : kingHat()); if (arm) { const y = lerp(300, 0, pr(t, DEF - 0.02, 0.18, E.in)); if (t < DEF + 0.16) pan(190, 706 - y, 1.4, 0.4); at2(272, FL - 170, () => { line([[-20, 90], [24, -76]], "#C98A4B", 13); at2(30, -98, () => { poly([[-34, -52], [34, -52], [18, 14], [-18, 14]], C.yelS); [-16, 0, 16].forEach((q) => line([[q * 1.5, -48], [q * 0.7, 8]], C.yel, 6)); }, { r: 0.26 }); }, { s: pr(t, DEF + 0.1, 0.25, E.back) }); }
    [[466, 0], [688, 1], [910, 2]].forEach(([x, i]) => { const a = W3[i], y = lerp(-420, 0, pr(t, a, 0.2, E.in)), q = 0.18 * hit(t, a + 0.2, 0.4) * Math.cos((t - a - 0.2) * 26); if (t < a) return; shield(x, FL - 104 + y, i, 1, q, t); if (t > a + 0.2) burst(x, FL - 16, 90, t, a + 0.2, "#FFFBE6", 7); });
  }
  function shield(x, y, i, s, q, t) { at2(x, y, () => { const p = (k) => { g.beginPath(); g.moveTo(-88 * k, -96 * k); g.quadraticCurveTo(0, -112 * k, 88 * k, -96 * k); g.lineTo(88 * k, 6 * k); g.quadraticCurveTo(80 * k, 70 * k, 0, 104 * k); g.quadraticCurveTo(-80 * k, 70 * k, -88 * k, 6 * k); g.closePath(); }; p(1); fill(C.cream); p(0.88); fill([C.violet, "#1C6E8F", C.mintS][i]); at2(0, -8, () => { if (i === 0) padlock(0, 0, 1.25, C.yel); if (i === 1) { clip(() => { g.beginPath(); g.arc(0, 0, 58, 0, TAU); }, () => { rect(-60, -60, 120, 120, "#8FD9FF"); for (let k = -3; k < 4; k++) { rect(k * 18 - 2, -60, 4, 120, "#FFFFFF"); rect(-60, k * 18 - 2, 120, 4, "#FFFFFF"); } }); g.beginPath(); g.arc(0, 0, 58, 0, TAU); g.lineWidth = 10; g.strokeStyle = C.cream; g.stroke(); } if (i === 2) { circ(0, 14, 40, "#FFD84D"); [-13, 15].forEach((k) => { circ(k, 6, 9, "#FFF"); circ(k + 1, 6, 5, C.ink); }); poly([[-9, 18], [11, 18], [1, 30]], C.bill); crown(0, -20, 0.86); } }); }, { sx: s * (1 + q), sy: s * (1 - q) }); }
  // ---------- 2: night. A burglar with a mask he was born with ----------
  function night(t) {
    const LK = w1("vo03", 1), BG = w1("vo03", 5) + 0.12, WX = 470;
    rect(-40, 0, STEP, FL, "#171448"); rect(-40, 500, WX + 40, 460, "#2A2470"); rect(WX, 500, 700, 460, "#26306F"); rect(150, 516, 90, 18, C.yel, 7); glow(195, 560, 210, "#FFE9A8", 0.5); rect(-40, FL - 30, WX + 40, 30, "#1D1858");
    // his side: a chair, a blanket, a king asleep
    rect(640, 560, 190, 150, "#0F1546", 12); rect(652, 572, 166, 126, "#1C3A86", 8); circ(778, 608, 20, "#FFF2B8"); circ(768, 602, 18, "#1C3A86"); [[680, 600], [712, 640], [690, 672]].forEach(([a, b]) => circ(a, b, 3.5, "#FFF"));
    rect(1010, 520, 14, 440, "#4A3A9A", 6); at2(1017, 560, () => crown(0, 0, 0.9, 0.5)); at2(840, FL, () => { rect(-134, -262, 268, 236, "#7A3FA8", 46); rect(-112, -240, 224, 190, "#9A58C8", 38); }); const sn = Math.sin(t * 2.2);
    who("hornbill", 846, FL - 30, { t: 1.2, s: 1.4 * (1 + 0.012 * sn), look: [0, 0], lid: t > BG + 0.55 && t < BG + 1.1 ? 0.55 : 1, blink: 0, open: 0.15 + 0.1 * sn, w: 1.9, f: -1, rot: 0.1 }, panHat); at2(840, FL, () => { g.beginPath(); g.moveTo(-124, -108 - 6 * sn); g.quadraticCurveTo(0, -150 - 6 * sn, 124, -108); g.lineTo(132, -10); g.lineTo(-132, -10); g.closePath(); fill(C.coral); [-80, -20, 40, 96].forEach((q, i) => rect(q, -112 - 5 * sn, 18, 104, i % 2 ? C.coralS : "#FF8A7D")); rect(-154, -132, 46, 132, "#7A3FA8", 18); rect(108, -132, 46, 132, "#7A3FA8", 18); });
    [0, 1, 2].forEach((i) => { const q = mod(t * 0.55 + i / 3, 1); text("z", 700 - 34 * q + i * 6, 780 - 200 * q, 34 + 34 * q, `rgba(255,246,227,${(Math.sin(Math.PI * q) * 0.9).toFixed(2)})`); });
    // the wall, the door seen from its edge, and five locks
    const bang = hit(t, BG, 0.5) * Math.sin((t - BG) * 70) * 5; stone(WX - 34, 500, 74, 136); rect(WX - 34, 634, 74, 14, SD); rect(WX - 24 + bang, 648, 52, FL - 648, "#A5673A", 5); rect(WX - 24 + bang, 648, 13, FL - 648, "#C98A4B", 5); circ(WX - 34 + bang, 812, 13, C.yel);
    [C.yel, C.mint, C.coral, "#7FD8FF", "#FF9CC8"].forEach((c, i) => { const a = LK - 0.05 + i * 0.12, k = pr(t, a, 0.2, E.back); if (k <= 0) return; rect(WX + 22 + bang, 676 + i * 60, 30 * k, 14, "#D9DEF2", 5); padlock(WX + 80 + bang, 686 + i * 60, 0.62 * k, c, 1 - pr(t, a + 0.12, 0.1)); });
    const al = pr(t, BG - 0.02, 0.15, E.back); at2(WX - 90, 600, () => { rect(-38, 6, 76, 16, "#D9DEF2", 6); g.beginPath(); g.arc(0, 8, 28, Math.PI, 0); g.closePath(); const on = al > 0 && Math.sin((t - BG) * 22) > -0.2; fill(on ? "#FF5E5B" : "#7C2A4A"); if (on) glow(0, 0, 210, "#FF5E5B", 0.55); });
    // he sneaks, he runs, he learns
    const sneak = pr(t, 7.1, 0.95, E.lin), back = pr(t, LK + 0.75, 0.3, E.io), run = pr(t, BG - 0.3, 0.3, E.in), fall = pr(t, BG + 0.05, 0.35, E.out), hitt = t >= BG;
    const mx = hitt ? lerp(366, 236, fall) : t > BG - 0.3 ? lerp(180, 366, run) : lerp(lerp(-60, 318, sneak), 180, back), sit = hitt ? 1 : 0;
    musang(mx, FL - (hitt ? 60 * Math.sin(Math.PI * clamp((t - BG) / 0.35)) : 0), t, { s: 1.62, r: hitt ? -0.3 * Math.sin(Math.PI * clamp((t - BG) / 0.5)) - 0.06 : t > BG - 0.3 ? 0.24 : 0.06 * Math.sin(t * 9) * (1 - sneak), sq: sit ? 0.2 * hit(t, BG, 0.5) * Math.cos((t - BG) * 24) + 0.12 : 0, step: hitt ? 0 : t * (t > BG - 0.3 ? 34 : 11), look: hitt ? [0, 0] : t > LK ? [1, -0.4] : [0.9, 0], shock: t > LK + 0.1 && !hitt ? pr(t, LK + 0.1, 0.2) : 0, lid: t > LK ? 0 : 0.35, dizzy: hitt && t < BG + 1.05 ? 1 : 0, arm: hitt ? [40, -40] : [64, -100], sack: 1 });
    if (hitt) { burst(438, 800, 110, t, BG, "#FFFBE6", 12); [0, 1, 2, 3].forEach((i) => { const a = t * 5 + (i * TAU) / 4; at2(mx + 14 + 92 * Math.cos(a), FL - 410 + 22 * Math.sin(a), () => poly([[0, -17], [5, -5], [17, 0], [5, 5], [0, 17], [-5, 5], [-17, 0], [-5, -5]], C.yel)); }); }
  }
  // ---------- 3: a window under attack ----------
  const LAN = [[236, 640, 0.92], [800, 620, 0.98], [370, 800, 0.86], [660, 800, 0.94], [520, 630, 1.02]];
  function windowS(t) {
    const SC = w1("vo04", 1) - 0.04, MQ = w1("vo04", 3), MK = w1("vo04", 5) - 0.06, X = 120, Y = 500, WW = 840, HH = 396;
    rect(-40, 0, STEP, FL, "#A83E63"); rect(-40, 500, STEP, 460, "#BC4D70"); for (let i = 0; i < 12; i++) rect(-40 + i * 100, 500, 40, 460, "#B24568"); rect(-40, FL - 34, STEP, 34, "#8A2F52");
    rect(X - 26, Y - 26, WW + 52, HH + 52, C.creamS, 14); rect(X - 26, Y - 26, WW + 52, HH + 40, C.cream, 14);
    const sh = 0.012 * hit(t, MK, 0.6) * Math.sin((t - MK) * 50);
    clip(() => { g.beginPath(); g.rect(X, Y, WW, HH); }, () => {
      rect(X, Y, WW, HH, "#58B7F2"); circ(840, 560, 46, "#FFE98A"); [[230, 560], [620, 540]].forEach(([a, b]) => [[-46, 8, 26], [0, -6, 38], [46, 8, 26]].forEach(([u, v, r]) => circ(mod(a + u + t * 12, 1000) + 60, b + v, r, "#CBEBFF"))); [[150, 210, 96], [270, 290, 80], [380, 170, 110], [640, 250, 90], [760, 330, 84], [870, 200, 100]].forEach(([x, h, w], i) => { rect(x, Y + HH - h, w, h, ["#4A7FD6", "#5B8FE0", "#3F6FC4"][i % 3]); for (let r = 0; r * 34 < h - 30; r++) for (let q = 0; q < 3; q++) rect(x + 12 + (q * (w - 24)) / 3, Y + HH - h + 14 + r * 34, 14, 18, "rgba(255,240,190,.75)"); }); for (let i = 0; i < 9; i++) circ(140 + i * 104, Y + HH + 6, 58, i % 2 ? "#2FA56C" : "#25925D");
      const go = (i) => MQ - 0.05 + [0, 0.13, 0.26, 0.38, 0.5][i]; LAN.forEach(([x, y, s], i) => { const a = go(i), k = pr(t, a - 1.75 + 0.1 * i, 1.75 - 0.1 * i, E.in), dn = pr(t, a + 0.55, 0.9, E.in); if (t < a - 1.75 + 0.1 * i) return; lancer(lerp(540 + (x - 540) * 0.4, x, k) + (t < a ? 18 * Math.sin(t * 5 + i) * (1 - k) : 0), lerp(640, y, k) + 560 * dn, lerp(0.16, s, k), t, a, i); });
      if (t > MK - 0.4) { const k = pr(t, MK - 0.4, 0.4, E.in), slide = pr(t, MK + 0.45, 1.5, E.in); at2(478, lerp(1050, 690, k) + 150 * slide, () => macaque(0, 0, lerp(0.35, 1.02, k), t, t > MK ? 0.25 + 0.75 * hit(t, MK, 0.7) : 0)); if (slide > 0) [-200, 200].forEach((q) => [-24, 0, 24].forEach((v) => { g.save(); g.globalAlpha *= 0.5; line([[478 + q + v, 600], [478 + q + v, 600 + 150 * slide]], "#FFFFFF", 7); g.restore(); })); }
    });
    // the screen comes down
    const d = pr(t, SC, 0.32, E.out), sy = Y + (HH + 10) * d; if (d > 0) clip(() => { g.beginPath(); g.rect(X, Y, WW, HH); }, () => { g.save(); g.globalAlpha *= 0.62; g.beginPath(); for (let x = X; x <= X + WW; x += 26) { g.moveTo(x, Y); g.lineTo(x + 900 * sh, sy); } for (let y = sy; y > Y; y -= 26) { g.moveTo(X, y); g.lineTo(X + WW, y + 700 * sh); } g.lineWidth = 3; g.strokeStyle = "#FFFFFF"; g.stroke(); g.restore(); rect(X, sy - 18, WW, 18, C.mint); });
    LAN.forEach(([x, y], i) => burst(x, y, 60, t, MQ - 0.05 + [0, 0.13, 0.26, 0.38, 0.5][i], "#FFFBE6", 8)); burst(478, 690, 250, t, MK, "#FFFBE6", 14);
    rect(X - 26, Y + HH, WW + 52, 26, C.cream, 6); rect(X - 26, Y + HH + 20, WW + 52, 8, C.creamS, 4);
    // the prize, just out of reach
    at2(196, FL, () => { ell(0, -10, 112, 12, "rgba(40,5,40,.3)"); poly([[-96, -70], [96, -70], [58, -8], [-58, -8]], "#7FD8FF"); rect(-104, -82, 208, 20, "#BDEBFF", 10); circ(-46, -96, 30, "#7A2C6E"); circ(46, -94, 28, C.coral); [-0.5, -0.1, 0.3].forEach((r) => at2(0, -92, () => { g.beginPath(); g.moveTo(-50, -26); g.quadraticCurveTo(0, 26, 56, -30); g.quadraticCurveTo(2, 0, -50, -26); fill(C.yel); }, { r })); });
    const bite = t > MK ? 0.4 + 0.4 * Math.sin(t * 13) : 0; who("hornbill", 936, FL + 6, { t, s: 1.42, f: -1, look: t > MK ? [0.7, -0.6] : [0.7, -0.7], shock: hit(t, MK, 0.6), open: bite, w: t > MK ? 0.35 : 1.9 }, panHat); if (t > MK + 0.1) at2(806, 880, () => { g.beginPath(); g.moveTo(-10, 40); g.quadraticCurveTo(-22, -10, 4, -46); g.quadraticCurveTo(18, -8, 14, 40); fill("#FFF3C4"); [[-26, 0.6], [24, -0.6]].forEach(([q, r]) => at2(q * 0.5, 14, () => { g.beginPath(); g.moveTo(-8, 0); g.quadraticCurveTo(q, 10, q * 1.1, 46); g.quadraticCurveTo(q * 0.4, 30, 8, 0); fill(C.yel); }, { r: r * 0.2 })); rect(-12, 26, 28, 44, C.yelS, 9); }, { s: pr(t, MK + 0.1, 0.2, E.back) });
  }
  // ---------- 4: the little prince rides out ----------
  function nursery(t) {
    const GT = w1("vo05", 2) + 0.05, HIT = w1("vo05", 7) - 0.02, GX = 742;
    rect(-40, 0, STEP, FL, "#1F7F78"); rect(-40, 500, STEP, 460, "#2B958C"); for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) at2(20 + i * 128 + (j % 2) * 64, 540 + j * 88, () => crown(0, 0, 0.36), { a: 0.35 }); rect(-40, FL - 30, STEP, 30, "#176660");
    rect(GX - 22, 520, 330, FL - 520, C.creamS, 10); clip(() => { g.beginPath(); g.rect(GX, 542, 286, FL - 542); }, () => { rect(GX, 542, 286, 420, "#7CC8F7"); [[830, 640], [980, 700]].forEach(([a, b], i) => [[-40, 8, 24], [0, -6, 34], [40, 8, 24]].forEach(([u, v, r]) => circ(a + u + 14 * Math.sin(t * 0.4 + i), b + v, r, "#E4F5FF"))); rect(GX, 800, 286, 12, "#E9ECFF", 6); for (let i = 0; i < 9; i++) rect(GX + 6 + i * 34, 806, 7, 150, "#E9ECFF"); at2(984, FL, () => { rect(-32, -64, 64, 60, C.coralS, 8); [-0.5, 0, 0.5].forEach((r) => at2(0, -64, () => ell(0, -40, 13, 44, "#2FA56C"), { r })); }); });
    // toys, and the king with his tea
    at2(120, FL, () => { stone(-70, -110, 140, 110, "#FFB35C", "#D9822E", "#FFD08F", 34); merlons(-76, -110, 152, 3, 24, "#FFB35C", "#FFD08F"); rect(-18, -58, 36, 58, C.violet, [18, 18, 0, 0]); }); const boing = t > HIT ? hit(t, HIT, 0.8) : 0;
    who("hornbill", 272, FL, { t, s: 1.42, look: t < HIT ? [clamp((t - 15.8) * 0.9, -0.6, 1), 0.3] : [0.8, 0.4], shock: 0.6 * boing, w: 0.35 }, kingHat()); at2(392, 818, () => { rect(-26, -30, 52, 40, C.cream, [4, 4, 18, 18]); rect(-34, 12, 68, 8, C.creamS, 4); circ(30, -10, 10, C.cream); [0, 1].forEach((i) => { const q = mod(t * 0.7 + i / 2, 1); g.save(); g.globalAlpha *= Math.sin(Math.PI * q) * 0.7; circ(-8 + i * 16 + 5 * Math.sin(t * 4 + i), -44 - 46 * q, 8 + 6 * q, "#FFFFFF"); g.restore(); }); });
    // a cushion for hard landings
    const LANDT = HIT + 0.5, sq = t > LANDT ? 0.3 * hit(t, LANDT, 0.5) * Math.cos((t - LANDT) * 20) : 0; at2(560, FL, () => { ell(0, -28, 128, 34, "#7A3FA8"); ell(0, -36, 118, 28, "#A868D8"); circ(0, -44, 8, C.yel); }, { sx: 1 + sq * 0.4, sy: 1 - sq });
    const go = pr(t, w1("vo05", 0) - 0.2, HIT - w1("vo05", 0) + 0.2, (x) => x ** 1.35), bk = clamp((t - HIT) / 0.5), x = t < HIT ? lerp(-150, 660, go) : lerp(660, 556, bk), hop = t < HIT ? Math.abs(Math.sin(t * 13)) * 26 : 210 * Math.sin(Math.PI * bk) + 60 * bk;
    prince(x, FL - hop, t, { s: 1.5, r: 0, sh: t < HIT ? 1 : 0, shock: t > HIT ? 1 - pr(t, LANDT, 0.2) : 0, joy: t > LANDT + 0.12 ? 1 : 0, open: t < HIT || t > LANDT + 0.12 ? 0.8 : 0.2, horse: t < HIT ? 1 : 0, tilt: t > LANDT ? 1 : 0, look: [0.8, 0], cape: 1, sq: t > LANDT ? sq * 0.6 : 0 }); if (t > HIT) at2(lerp(716, 690, pr(t, HIT, 0.4)), FL - 14, () => { rect(-90, -7, 180, 13, "#A5673A", 6); circ(-90, 0, 14, C.ink); circ(-90, 0, 6, C.cream); at2(92, -6, () => { poly([[-26, 20], [-12, -44], [18, -50], [52, -14], [40, 6], [10, -4], [8, 24]], "#FF9CC8"); line([[-22, 8], [-10, -40], [8, -56]], "#7A3FA8", 13); circ(18, -30, 6, C.ink); }, { r: 0.4 }); }, { r: lerp(-0.5, 0, pr(t, HIT, 0.4, E.in)) });
    // the gate
    const d = pr(t, GT, 0.34, E.back), y = lerp(FL + 20, 716, d), wob = 7 * hit(t, HIT, 0.6) * Math.sin((t - HIT) * 60); if (d > 0) clip(() => { g.beginPath(); g.rect(0, 0, 1090, FL); }, () => { for (let i = 0; i < 6; i++) rect(GX + 8 + i * 52 + wob * (1 - Math.abs(i - 1) / 5), y + 6, 18, 300, i % 2 ? "#FFFFFF" : "#FFE9CF", 8); rect(GX - 12, y, 312, 26, C.yel, 10); rect(GX - 12, y + 170, 312, 20, C.yelS, 8); padlock(GX + 146, y + 66, 0.7, C.coral, 1 - pr(t, GT + 0.4, 0.12)); }); burst(GX - 6, 850, 110, t, HIT, "#FFFBE6", 11);
    if (t > LANDT + 0.12) say("AGAIN!", 520, 632, 54, pr(t, LANDT + 0.12, 0.2, E.back), { tx: 0.3 });
  }
  // ---------- 5: inside your walls ----------
  function walls(t) {
    const IN = w1("vo06", 2) - 0.06, END = fin("vo06") - 0.12, WX = 560, k = pr(t, IN, END - IN, E.io);
    rect(-40, 0, STEP, FL, "#5C49B4"); rect(-40, 500, WX + 40, 460, "#6D59C8"); rect(WX, 500, 560, 460, "#C96F3E"); for (let i = 0; i < 6; i++) rect(WX + 30 + i * 96, 500, 34, 460, "#BF6536"); rect(-40, FL - 40, WX + 40, 40, "#4A3A9A"); rect(WX, FL - 30, 560, 30, "#8E4320"); rect(84, 516, 90, 18, C.yel, 7); glow(130, 556, 180, "#FFE9A8", 0.45);
    rect(168, 668, 212, 92, C.cream, 12); rect(176, 676, 196, 76, C.violet, 8); text("SHARED", 274, 726, 42, C.yel);
    const x0 = lerp(236, WX + 46, k), puff = 0.03 * hit(t, END, 0.6) * Math.sin((t - END) * 40); // the tower: 330 long, leaning out of the front door
    const sqz = 1 - 0.42 * pr(t, END - 0.25, 0.3, E.io); who("hornbill", lerp(1000, 994, k), FL, { t, s: 1.42, sq: 0, look: [-0.8, 0], shock: k > 0.6 ? 1 : 0, open: k > 0.6 ? 0.8 : 0.1, w: k > 0.6 ? -0.8 : 1.6, f: -sqz }, kingHat());
    at2(x0, FL, () => { stone(0, -304, 306, 304, "#A79FE0", SD, "#CBC5F2", 50); merlons(-10, -304, 326, 5, 34, "#A79FE0", "#CBC5F2"); [74, 214].forEach((q) => { rect(q - 22, -214, 44, 78, C.ink, 22); glow(q, -176, 60, "#FFB35C", 0.7); }); rect(0, -76, 306, 14, SD); [56, 250].forEach((q) => { circ(q, -8, 34, "#6B3B1C"); circ(q, -8, 22, "#A5673A"); circ(q, -8, 8, C.yel); }); flag(40, -334, 0.7, t, C.coral); }, { sx: 1 + puff, sy: 1 - puff });
    // the wall in front of it, and the line on the floor
    stone(WX - 40, 500, 80, 84); rect(WX - 44, 578, 88, 16, SD); g.save(); g.setLineDash([26, 18]); g.lineDashOffset = 0; g.beginPath(); g.moveTo(WX, 600); g.lineTo(WX, FL + 60); g.lineWidth = 11; g.strokeStyle = k > 0.97 ? C.mint : C.yel; g.stroke(); g.restore();
    const push = t > IN - 0.25, gx = lerp(lerp(-130, 90, pr(t, w1("vo06", 0) - 0.3, 0.5)), x0 - 92, pr(t, IN - 0.3, 0.3, E.io)); who("goose", gx, FL + 6, { t, s: 1.6, look: [0.9, 0], w: push ? -0.12 : 1.4, rot: push && k < 1 ? 0.16 : 0, open: k >= 1 ? 0.6 : 0.1, air: k > 0 && k < 1 ? 9 * Math.abs(Math.sin(t * 22)) : 0 }, guard); if (k > 0 && k < 1) [0, 1, 2].forEach((i) => { const q = mod(t * 3 + i / 3, 1); circ(gx - 60 - 90 * q, FL - 14 - 40 * q, 15 * (1 - q), "#CFC6F2"); });
    if (t > END) badge(WX, 548, 40, true, pr(t, END, 0.25, E.back)); burst(WX, 548, 60, t, END, "#FFFBE6", 9);
  }
  // ---------- 6: fit it properly. Seen again, small, through a window of the building ----------
  function proper(t) {
    const FT = w1("vo07", 0) - 0.02, OK = w1("vo07", 2) + 0.12, off = t < OK ? 1 : 0;
    rect(-40, 0, STEP, FL, "#9C4A2C"); rect(-40, 400, STEP, 560, "#C0643A"); for (let i = 0; i < 12; i++) rect(-20 + i * 96, 400, 34, 560, "#B65C34"); rect(-40, FL - 30, STEP, 30, "#7E371D");
    rect(300, 520, 480, 400, C.creamS, 12); clip(() => { g.beginPath(); g.rect(322, 542, 436, 356); }, () => { rect(322, 542, 436, 356, "#7CC8F7"); [[400, 640], [650, 700]].forEach(([a, b]) => [[-40, 8, 24], [0, -6, 34], [40, 8, 24]].forEach(([u, v, r]) => circ(a + u + t * 8 - 170, b + v, r, "#E4F5FF"))); rect(322, 850, 436, 60, "#2FA56C"); });
    const r = off ? 0.13 + 0.05 * Math.sin(t * 5) + 0.3 * pr(t, FT + 0.1, 0.35, E.spring) : 0.03 * hit(t, OK, 0.5) * Math.cos((t - OK) * 40);
    at2(330, 548, () => at2(210, 172, () => { rect(-214, -174, 428, 26, C.cream, 6); rect(-214, 150, 428, 26, C.cream, 6); for (let i = 0; i < 9; i++) rect(-214 + i * 51.7, -174, 15, 350, C.cream, 6); rect(-214, -20, 428, 16, C.cream, 6); if (!off) [[-200, -161], [200, -161], [-200, 163], [200, 163]].forEach(([a, b], i) => { const q = pr(t, OK + i * 0.05, 0.2, E.back); circ(a, b, 14 * q, C.yel); at2(a, b, () => { rect(-9, -2.5, 18, 5, C.yelS); rect(-2.5, -9, 5, 18, C.yelS); }, { s: q, r: t < OK + 0.4 ? t * 12 : 0.3 }); }); }), { r });
    if (off) { at2(338, 556, () => { rect(-58, -19, 116, 38, "#FFD9B8", 18); rect(-18, -19, 36, 38, "#F2B78E"); }, { r: -0.7 }); const f = pr(t, FT + 0.1, 0.4, E.in); at2(740 + 30 * f, 560 + 420 * f, () => { rect(-58, -19, 116, 38, "#FFD9B8", 18); rect(-18, -19, 36, 38, "#F2B78E"); }, { r: 0.6 + 3 * f }); }
    if (!off) at2(540, 500, () => { rect(-120, -18, 240, 36, C.mint, 10); rect(-40, -12, 80, 24, "#EFFFC2", 12); circ(14 * hit(t, OK, 0.9) * Math.cos((t - OK) * 14), 0, 9, "#8CCB3F"); [-14, 14].forEach((q) => rect(q - 1.5, -12, 3, 24, C.ink)); }, { s: pr(t, OK, 0.22, E.back) });
    who("hornbill", 170, FL, { t, s: 1.42, look: off ? [0.9, -0.5] : [0.9, -0.3], shock: off ? pr(t, FT + 0.15, 0.2) : 0, open: off ? 0.5 * pr(t, FT + 0.15, 0.2) : 0, w: off ? 1.6 : -0.9 }, panHat); const dr = t > OK - 0.28 ? 1 : 0;
    who("king", 916, FL + 4, { t, s: 1.75, f: -1, look: [0.8, -0.4], w: dr ? 0.1 + 0.05 * Math.sin(t * 60) : 1.5, joy: 0 }, () => { rect(-24, -132, 92, 12, C.yelS, 6); g.beginPath(); g.arc(18, -130, 38, Math.PI, 0); g.closePath(); fill(C.yel); rect(10, -168, 16, 38, "#FFE08A", 6); }); if (dr) at2(806 + 3 * Math.sin(t * 90), 830, () => { rect(-10, -20, 86, 40, C.coral, 10); rect(40, 10, 26, 54, C.coralS, 8); rect(-54, -6, 46, 12, "#D9DEF2", 4); }); burst(540, 720, 270, t, OK, "#FFFBE6", 14);
  }
  // ---------- the whole building ----------
  const WINS = [290, 540, 790], ROWS = [610, 790, 970], WWN = 216, WHN = 130;
  function facade(t) {
    const Z = 5 * Math.exp(-Math.log(5) * pr(t, ZOOM[0], ZOOM[1], E.io)), MT = w1("vo08", 3) - 0.04, BD = MT + 0.32, dy = -H * pr(t, DROP[0], DROP[1], E.io), fold = 1 - pr(t, MT, 0.4, E.back), uni = pr(t, BD, 0.25, E.back);
    at2(540, lerp(790, 725, (Z - 1) / 4) + dy, () => at2(-540, -790, () => {
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#2A66C9"); gr.addColorStop(1, "#7FC4F5"); g.fillStyle = gr; g.fillRect(-600, -400, 2300, 2900); [[230, 120, 1], [1120, 420, 0.8], [1240, 1500, 1]].forEach(([a, b, s]) => [[-60, 10, 38], [0, -10, 54], [60, 12, 36]].forEach(([u, v, r]) => circ(a + u * s + t * 10 - 240, b + v * s, r * s, "#A9D6F8")));
      rect(120, 512, 840, 1500, "#C9B6EE"); rect(120, 512, 26, 1500, "#E3D6FA"); rect(920, 512, 40, 1500, "#A891DA"); rect(100, 490, 880, 34, C.cream, 8);
      for (let j = 0; j < 7; j++) { const y = 610 + j * 180; rect(120, y + 78, 840, 12, "#A891DA"); WINS.forEach((x, i) => { if (i === 1 && j === 1) return; frameW(x, y, () => { rect(-108, -65, 216, 130, ["#FFD08F", "#8FD9FF", "#FFB3C7", "#BFEFD9"][(i * 3 + j * 5) % 4]); const q = (i + j * 2) % 5, up = pr(t, BD + 0.1 + 0.05 * i, 0.3, E.back); if (q === 1) bird("king", -10, 92 - 30 * up, { t: t + i, s: 0.82, legs: false, look: [i === 0 ? 0.9 : -0.5, 0.2], open: 0.4 * up, w: up ? -1.9 + 0.4 * Math.sin(t * 14) : 1.9 }); else if (q === 3) bird("goose", -14, 118 - 34 * up, { t: t + j, s: 0.72, legs: false, look: [0.6, 0.2], open: 0.4 * up, w: up ? -1.9 + 0.4 * Math.sin(t * 14 + 1) : 1.9 }); else { rect(-108, -65, 60 + 14 * q, 130, C.coral); rect(-94, -65, 12, 130, C.coralS); rect(-66, -65, 12, 130, C.coralS); } }); }); }
      // ours: from castle to neighbour
      at2(540, 790, () => {
        const f = Math.max(0, fold); if (f > 0.01) at2(0, 86, () => { stone(-150, -196, 300, 214, "#FF8FC0", "#C9508E", "#FFC2DC", 32); merlons(-160, -196, 320, 6, 24, "#FF8FC0", "#FFC2DC"); [-1, 1].forEach((q) => { stone(q * 160 - 34, -236, 68, 254, "#FF8FC0", "#C9508E", "#FFC2DC", 32); merlons(q * 160 - 40, -236, 80, 2, 22, "#FF8FC0", "#FFC2DC"); flag(q * 160, -254, 0.5, t, q < 0 ? C.yel : C.mint, q); }); }, { sy: f, sx: 0.6 + 0.4 * f });
        clip(() => { g.beginPath(); g.rect(-108, -65, 216, 130); }, () => at2(0, 0, () => at2(-540, -725, () => proper(t)), { s: 0.2 })); if (Z < 2.2) { const kk = clamp((2.2 - Z) / 0.8); if (f > 0.4) at2(0, 0, () => { for (let i = 0; i < 6; i++) { rect(-100 + i * 37, -65, 13, 118, C.ink); poly([[-104 + i * 37, 50], [-83 + i * 37, 50], [-93.5 + i * 37, 74]], C.ink); } [-30, 14].forEach((y) => rect(-108, y, 216, 11, C.ink)); }, { a: kk }); }
        rect(-116, -73, 232, 10, C.cream); rect(-116, 63, 232, 12, C.cream); rect(-116, -73, 10, 146, C.cream); rect(106, -73, 10, 146, C.cream); if (uni > 0) at2(0, 0, () => bars(), { sy: uni });
      });
      burst(540, 790, 170, t, BD, "#FFFBE6", 14); if (uni > 0) badge(676, 716, 36, true, pr(t, BD + 0.1, 0.25, E.back));
    }), { s: Z });
  }
  const bars = () => { for (let i = 0; i < 7; i++) rect(-106 + i * 34, -65, 7, 130, C.cream); rect(-108, -4, 216, 8, C.cream); };
  function frameW(x, y, fn) { at2(x, y, () => { clip(() => { g.beginPath(); g.rect(-108, -65, 216, 130); }, fn); bars(); rect(-116, -73, 232, 10, C.cream); rect(-116, 63, 232, 12, C.cream); rect(-116, -73, 10, 146, C.cream); rect(106, -73, 10, 146, C.cream); }); }
  // ---------- 8: the office. Ask first ----------
  function office(t) {
    const NT = w1("vo09", 1) - 0.1, LK = w1("vo09", 4) - 0.04, YES = w1("vo09", 9) - 0.02;
    rect(-40, 0, STEP, FL, "#2F3E96"); rect(-40, 500, STEP, 460, "#3E50B4"); for (let i = 0; i < 12; i++) rect(-30 + i * 100, 500, 4, 460, "#364699"); rect(-40, FL - 26, STEP, 26, "#26327C"); rect(392, 500, 316, 60, C.cream, 12); text("MANAGEMENT", 550, 544, 40, C.ink);
    [[70, 640], [70, 740]].forEach(([x, y], j) => { rect(x - 60, y, 190, 12, C.creamS, 4); [0, 1, 2, 3, 4].forEach((i) => rect(x - 52 + i * 34, y - 66, 27, 66, [C.coral, C.mint, C.yel, "#7FD8FF", "#FF9CC8"][(i + j * 2) % 5], 4)); });
    const slam = pr(t, YES - 0.16, 0.16, E.in), hs = hit(t, YES, 0.5); who("goose", 838, 906, { t, s: 1.62, f: -1, look: t > YES ? [0.7, 0.4] : [0.8, 0], w: t > YES - 0.5 ? (t < YES ? lerp(0.2, -1.1, pr(t, YES - 0.5, 0.3)) + 1.3 * slam : 0.2) : 1.5, open: t > YES ? 0.7 : 0.1, legs: false, air: 0.01, sq: 0.05 * hs }, guard);
    rect(480, 836, 660, 126, "#A5673A"); rect(462, 812, 700, 30, "#C98A4B", 8); [540, 700, 860, 1020].forEach((x) => rect(x, 862, 120, 80, "#8F5529", 8));
    // the form
    const sh = 0.05 * hs * Math.sin((t - YES) * 50); at2(588, 812, () => { rect(-96, -226, 192, 226, "rgba(16,8,48,.3)", 8); rect(-100, -232, 192, 228, "#FFFFFF", 8); text("PLEASE?", -4, -190, 34, C.ink); clip(() => { g.beginPath(); g.rect(-84, -172, 74, 60); }, () => { rect(-84, -172, 74, 60, "#CFEBFF"); for (let i = 0; i < 8; i++) { line([[-84 + i * 12, -172], [-84 + i * 12, -112]], "#4A7FD6", 2.5); line([[-84, -172 + i * 12], [-10, -172 + i * 12]], "#4A7FD6", 2.5); } }); rect(2, -172, 74, 60, "#FFD3E4"); for (let i = 0; i < 4; i++) rect(8 + i * 18, -168, 7, 52, C.coralS); [0, 1, 2].forEach((i) => rect(-84, -92 + i * 26, i === 2 ? 90 : 160, 10, "#C9C3E6", 5)); if (t >= YES) at2(-2, -84, () => { rect(-84, -46, 168, 92, "#12946F", 14); rect(-75, -37, 150, 74, "#FFFFFF", 9); text("YES", 0, 26, 74, "#12946F"); }, { r: -0.16, s: 1 + 0.35 * hs }); }, { r: -0.03 + sh });
    if (t > YES - 0.5 && t < YES + 0.5) { const o = pr(t, YES + 0.12, 0.25, E.io), y = lerp(-64, 0, slam) - 40 * o; at2(620 + 30 * o, 660 + y, () => { rect(-17, -110, 34, 76, "#A5673A", 14); circ(0, -122, 32, C.coral); rect(-70, -42, 140, 42, C.ink, 10); }, { r: -0.1, a: 1 - o }); } burst(588, 730, 120, t, YES, "#EFFFF7", 12);
    // the king, caught in his own net, then in his own taste
    const nk = pr(t, NT, 0.22, E.in), hk = pr(t, LK, 0.18, E.in), jo = t > YES ? 46 * Math.abs(Math.sin((t - YES) * 9)) * Math.exp(-(t - YES) * 1.6) : 0, hx = 262; who("hornbill", hx, FL - jo, { t, s: 1.6, look: t > YES ? [0.8, 0.1] : t > LK ? [0.7, 0.2] : [0.7, 0], shock: hit(t, NT + 0.2, 0.9), open: t > YES ? 0.8 : 0.1, w: t > YES ? -1.8 + 0.3 * Math.sin(t * 18) : 1.9, sq: 0.1 * hit(t, NT + 0.2, 0.4) + 0.12 * hit(t, LK + 0.16, 0.4) }, t < LK + 0.16 ? kingHat() : null);
    if (nk > 0) at2(hx, FL - jo - 760 * (1 - nk), () => { const hem = (x) => 5 * Math.sin(x * 0.08 + t * 4); const p = () => { g.beginPath(); g.moveTo(10, -326); g.bezierCurveTo(150, -300, 160, -140, 178, -14); for (let i = 10; i >= -10; i--) g.lineTo(i * 17, -10 + hem(i * 17)); g.bezierCurveTo(-150, -150, -120, -300, 10, -326); g.closePath(); }; clip(p, () => { g.beginPath(); for (let i = -24; i < 24; i++) { g.moveTo(i * 26 - 200, -340); g.lineTo(i * 26 + 140, 10); g.moveTo(i * 26 + 200, -340); g.lineTo(i * 26 - 140, 10); } g.lineWidth = 4; g.strokeStyle = "rgba(200,240,255,.72)"; g.stroke(); }); p(); g.lineWidth = 9; g.strokeStyle = "#BDEBFF"; g.stroke(); });
    if (hk > 0) at2(hx + 8, FL - 246 - jo - 520 * (1 - hk), () => { [[0, 40, C.coralS], [-3, 26, C.coral]].forEach(([d, w, c]) => { g.beginPath(); g.arc(-6, -14 + d, 86, Math.PI * 0.94 + 0.03 * Math.sin(t * 7), Math.PI * 1.78); g.lineWidth = w; g.strokeStyle = c; g.lineCap = "round"; g.stroke(); }); g.beginPath(); g.moveTo(-66, 40); g.lineTo(-66, -14); g.arc(0, -14, 66, Math.PI, 0); g.lineTo(66, 10); g.lineTo(-10, 40); g.closePath(); fill("#FFC93C"); rect(-72, 24, 80, 20, C.yelS, 8); g.beginPath(); g.arc(-8, -18, 48, Math.PI, Math.PI * 1.5); g.lineWidth = 9; g.strokeStyle = "#FFEFB0"; g.lineCap = "round"; g.stroke(); circ(30, -36, 9, C.coral); circ(0, -48, 9, C.mint); }, { r: -0.08 });
  }
  // ---------- 9: before you buy ----------
  function viewing(t) {
    const KID = w1("vo10", 2), ASK = w1("vo10", 4), GR = w1("vo10", 6), OK = w1("vo10", 8) + 0.06;
    rect(-40, 0, STEP, FL, "#6D2F78"); rect(-40, 480, STEP, 480, "#84408F"); rect(-40, FL - 30, STEP, 30, "#54215E"); rect(40, 500, 1000, 16, "#D9DEF2", 8);
    [448, 616, 784, 952].forEach((x, i) => { const a = GR - 0.12 + i * 0.06, k = pr(t, ASK - 0.1 + i * 0.09, 0.3, E.back), ok = i === 2 && t > OK, dim = t > OK && i !== 2, sw = 0.05 * Math.sin(t * 2.4 + i * 1.4) * (1 - 0.6 * (t > OK ? 1 : 0)); if (k <= 0) return; if (ok) glow(x, 610, 220, "#FFF2B8", 0.75); at2(x, 512, () => { line([[-60, 0], [-60, 34]], "#D9DEF2", 6); line([[60, 0], [60, 34]], "#D9DEF2", 6); at2(0, 30, () => { rect(-100, 0, 200, 196, "rgba(27,17,71,.35)", 10); design(i, t); }, { s: 1 + 0.08 * hit(t, a, 0.3) + (ok ? 0.06 * hit(t, OK, 0.5) : 0) }); if (dim) { g.save(); g.globalAlpha *= 0.5 * pr(t, OK, 0.25); rect(-104, 26, 208, 204, "#54215E", 10); g.restore(); } }, { s: 0.8 * k, r: sw }); });
    if (t > OK) { badge(858, 552, 40, true, pr(t, OK, 0.22, E.back)); burst(784, 620, 130, t, OK, "#FFFBE6", 14); }
    // the agent, the king, and the smallest buyer
    who("king", 884, FL + 4, { t, s: 1.72, f: -1, look: t > ASK ? [0.4, -0.9] : [0.8, 0], w: t > ASK - 0.1 ? -1.85 + 0.2 * Math.sin(t * 7) : 1.5, open: t > OK ? 0.6 : 0.15, shock: 0 }, () => { poly([[24, -68], [44, -70], [40, -30], [32, -22], [25, -31]], C.coral); }); at2(612, FL, () => { rect(-34, -128, 68, 96, C.cream, 6); rect(-26, -118, 52, 60, "#7FD8FF", 3); poly([[-20, -62], [0, -90], [20, -62]], C.coral); text("SALE", 0, -40, 21, C.ink); line([[0, -32], [0, 0]], C.creamS, 9); });
    const hop = t > KID - 0.05 ? 34 * Math.abs(Math.sin((t - KID) * 8)) * Math.exp(-Math.max(0, t - KID) * 1.4) : 0; who("hornbill", 206, FL, { t, s: 1.5, look: t > ASK ? [0.6, -0.9] : [0.9, 0], open: t > ASK && t < GR + 0.4 ? 0.4 + 0.3 * Math.sin(t * 15) : 0, w: 1.9 });
    prince(210, FL - 258 - hop, t, { s: 0.98, horse: 0, sh: 0, look: t > ASK ? [0.8, -0.9] : [0.8, 0.2], joy: t > OK + 0.1 || (t > KID && t < ASK) ? 1 : 0, open: 0.4 });
  }
  function design(i, t) {
    rect(-96, 4, 192, 188, "#7CC8F7", 6); const fr = (c) => { g.beginPath(); g.roundRect(-94, 6, 188, 184, 6); g.lineWidth = 13; g.strokeStyle = c; g.stroke(); };
    if (i === 0) { fr(C.yel); for (let k = 0; k < 5; k++) { rect(-70 + k * 33, 20, 9, 160, C.yel); poly([[-78 + k * 33, 30], [-65.5 + k * 33, -8], [-53 + k * 33, 30]], C.yelS); } circ(0, 100, 38, C.yelS); circ(0, 100, 28, C.yel); crown(0, 116, 0.6); }
    if (i === 1) { fr("#FF9CC8"); [[-48, 56], [0, 56], [48, 56], [-24, 100], [24, 100], [-48, 144], [0, 144], [48, 144]].forEach(([a, b]) => { heart(a, b, 0.66, C.coral); heart(a, b, 0.36, "#7CC8F7"); }); }
    if (i === 2) { fr(C.cream); for (let k = 0; k < 6; k++) rect(-70 + k * 26, 10, 10, 178, C.cream); rect(-92, 92, 184, 11, C.cream); }
    if (i === 3) { fr(C.ink); for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; line([[0, 98], [clamp(Math.cos(a) * 130, -92, 92), 98 + clamp(Math.sin(a) * 130, -90, 90)]], C.ink, 5); } [26, 54, 82].forEach((r) => { g.beginPath(); for (let k = 0; k <= 8; k++) { const a = (k / 8) * TAU, x = Math.cos(a) * r, y = 98 + Math.sin(a) * r; k ? g.quadraticCurveTo(Math.cos(a - TAU / 16) * r * 0.8, 98 + Math.sin(a - TAU / 16) * r * 0.8, x, y) : g.moveTo(x, y); } g.lineWidth = 4; g.strokeStyle = C.ink; g.stroke(); }); circ(30, 98 + 10 * Math.sin(t * 3), 15, "#7A3FA8"); [-6, 5].forEach((q) => circ(30 + q, 95 + 10 * Math.sin(t * 3), 4, "#FFF")); }
  }
  // ---------- the floor below: the neighbours, who have not been asked ----------
  function below(k, t) {
    const T = 1262, B = 1800; rect(-40, FL, STEP + 40, T - FL, "#2B1E66"); rect(-40, k === 0 ? PIT : FL, STEP + 40, 12, "#5B49A8"); rect(-40, T, STEP + 40, B - T, ["#3C5AA8", "#7A4E9E", "#24285E", "#2E7F8C", "#A2586E", "#3C5AA8", "#5C7A3E", "#7A4E9E", "#2A3170", "#9C5A34"][k]); rect(-40, B, STEP + 40, H - B, "#2B1E66"); rect(-40, B, STEP + 40, 12, "#5B49A8");
    const lamp = (x, s, on = 1) => at2(x, T, () => { line([[0, 0], [0, 84]], C.ink, 6); poly([[-44, 118], [44, 118], [24, 78], [-24, 78]], C.yel); if (on) glow(0, 126, 230, "#FFE9A8", 0.45); }, { r: s }), sofa = (x, c, d) => { rect(x - 170, B - 150, 340, 120, d, 34); rect(x - 190, B - 104, 60, 90, c, 20); rect(x + 130, B - 104, 60, 90, c, 20); rect(x - 140, B - 90, 280, 66, c, 16); };
    if (k === 0) { lamp(880, 0.04 * Math.sin(t * 2)); sofa(520, "#4CC39A", "#2E9A77"); const L = level(t), wet = L < PIT; bird("king", 470, B - 84, { t, s: 1.62, legs: false, look: [0.2, -1], lid: 0.35, w: 0.25 }); at2(536, B - 420, () => { line([[0, 0], [0, 270]], C.cream, 9); g.beginPath(); g.moveTo(-190, 20); g.quadraticCurveTo(-150, -120, 0, -126); g.quadraticCurveTo(150, -120, 190, 20); for (let i = 3; i >= -4; i--) g.quadraticCurveTo(i * 47.5 + 24, -16, i * 47.5, 20); g.closePath(); fill(C.coral); poly([[-48, 18], [0, -126], [48, 18]], "#FF8A7D"); }); if (wet) [[430, 0], [560, 0.4], [690, 0.75], [250, 0.2]].forEach(([x, s]) => { const q = mod(t * 1.25 + s, 1); drop(x, lerp(T + 20, x === 250 ? B - 70 : B - 480, q * q), 1.15); }); at2(250, B, () => { poly([[-58, -80], [58, -80], [44, 0], [-44, 0]], "#7FD8FF"); rect(-64, -88, 128, 16, "#BDEBFF", 8); }); }
    if (k === 1) { lamp(200, 0.03 * Math.sin(t * 2)); sofa(600, "#E07A4F", "#B95A34"); bird("goose", 590, B - 80, { t, s: 1.4, legs: false, look: [0.3, 0.6], lid: 0.3 }); at2(664, B - 170, () => { rect(-100, -70, 200, 130, C.cream, 6); text("NEWS", 0, -28, 38, C.ink); [0, 20, 40].forEach((q) => rect(-80, -8 + q, 160, 8, "#B9B0D8", 4)); }, { r: 0.05 }); }
    if (k === 2) { rect(260, B - 120, 620, 90, "#6A5AC0", 20); rect(240, B - 210, 40, 210, "#4A3A9A", 12); bird("king", 390, B - 90, { t: 1, s: 1.2, legs: false, lid: 1, rot: -0.5, look: [0, 0], w: 1.9 }); rect(430, B - 176, 450, 120, "#7FD8FF", 40); rect(430, B - 176, 450, 40, "#BDEBFF", 20); }
    if (k === 3) { lamp(540, 0.05 * Math.sin(t * 2)); rect(300, B - 170, 480, 24, C.creamS, 8); [350, 730].forEach((x) => rect(x - 10, B - 150, 20, 150, C.creamS)); circ(470, B - 196, 30, C.mint); circ(610, B - 200, 34, C.coral); }
    if (k === 4) { const th = 0.16 * Math.sin(t * 13); lamp(540, th); sofa(300, "#4CC39A", "#2E9A77"); bird("goose", 300, B - 80, { t, s: 1.4, legs: false, look: [0.2, -1], shock: 0.6, open: 0.2, w: 1.6 }); for (let i = 0; i < 5; i++) { const q = mod(t * 1.6 + i / 5, 1); circ(420 + i * 100, T + 20 + 220 * q, 6 * (1 - q), "#E8C6D2"); } }
    if (k === 5) { sofa(700, "#E07A4F", "#B95A34"); const p = Math.abs(Math.sin(t * 7)); bird("king", 380, B, { t, s: 1.9, look: [0.2, -1], lid: 0.3, w: -1.9, open: 0.6 * p }); at2(322, T + 40 - 26 * p, () => { rect(-8, 10, 16, 300, "#C98A4B", 8); poly([[-60, -36], [60, -36], [34, 24], [-34, 24]], C.yel); }); }
    if (k === 6) { lamp(300, 0); rect(520, B - 300, 360, 220, C.ink, 14); rect(536, B - 284, 328, 188, "#58B7F2", 8); circ(700, B - 190, 50, C.yel); }
    if (k === 8) { [230, 760].forEach((x, i) => at2(x, B, () => { const c = [C.coral, C.mint][i], d = [C.coralS, C.mintS][i]; poly([[-120, -100], [-80, -176], [70, -176], [120, -100]], d); rect(-68, -164, 60, 58, "#CDEFFF", 8); rect(4, -164, 60, 58, "#CDEFFF", 8); rect(-190, -108, 380, 82, c, 30); [-110, 110].forEach((q) => { circ(q, -26, 40, C.ink); circ(q, -26, 18, "#D9DEF2"); }); })); text("P", 500, T + 150, 130, C.yel); }
    if (k === 9) { lamp(780, 0.03 * Math.sin(t * 2)); sofa(400, "#7A6BE0", "#5546B8"); at2(840, B, () => { rect(-46, -90, 92, 90, C.coralS, 10); [-0.6, -0.2, 0.2, 0.6].forEach((r) => at2(0, -90, () => ell(0, -80, 20, 84, "#2FA56C"), { r })); }); }
  }

  // ---------- the call to action (senanghomes, as a button) and the titles ----------
  function button(t) {
    const f = at("vo11", 0), n = at("vo11", 1), m = at("vo11", 2), tap = fin("vo11") + 0.04, gone = 1 - pr(t, F - 0.52, 0.2, E.in), k = pr(t, f - 0.05, 0.4, E.back) * gone, p1 = hit(t, tap, 0.35); if (k <= 0) return;
    at2(540, 331, () => { rect(-352, -62, 704, 142, "#8E2340", 44); at2(0, 12 * p1, () => { rect(-352, -74, 704, 138, C.coral, 44); rect(-328, -65, 656, 18, "rgba(255,255,255,.22)", 9); text("Follow senanghomes", 0, 20, 66, "#FFF", { sh: C.coralS }); }); }, { s: 0.88 * k * (1 + 0.04 * hit(t, n, 0.4)) });
    const q = pr(t, m - 0.05, 0.35, E.back) * gone; if (q > 0) at2(540, 426, () => text("for more information like this", 0, 12, 42, C.cream, { sh: C.ink }), { s: q });
  }
  function heads(t) {
    const fit = (s, z) => { g.font = `800 ${z}px Outfit`; return Math.min(z, (z * 800) / g.measureText(s).width); }, one = (a, b, s, size, c, sub, sc, { ss = 50, sa = a } = {}) => { if (b < 90) b -= 0.05; if (t < a - 0.05 || t >= b) return; size = fit(s, size); if (sub) ss = fit(sub, ss); const k = a <= 0 ? 1 : pr(t, a - 0.05, 0.3, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in), u = a <= 0 ? 1 : pr(t, sa - 0.05, 0.3, E.back); at2(512, 322, () => text(s, 0, 28, size, c, { sh: C.ink }), { s: k * o }); if (sub && u > 0) at2(512, 446, () => text(sub, 0, 14, ss, sc, { sh: C.ink }), { s: u * o }); };
    const w = (v, i) => at(v, i) - 0.02, A = C.cream, Y = C.yel, T1 = ["CONDO CASTLE", 110, A, "NO MOAT ALLOWED", Y, { ss: 104 }];
    if (t > F - 0.38) return one(F - 0.33, 99, ...T1);
    one(0, w("vo02", 0) - 0.1, ...T1);
    one(w("vo02", 0), w("vo03", 0) - 0.1, "DEFEND IT", 112, A, "IN 3 WAYS", Y, { ss: 114, sa: w("vo02", 6) });
    one(w("vo03", 0), w("vo04", 0) - 0.1, "1. LOCKS", 112, A, "BURGLARS OUT", Y, { ss: 108, sa: w("vo03", 5) });
    one(w("vo04", 0), w("vo05", 0) - 0.1, "2. SCREENS", 112, A); one(w("vo04", 3), w("vo04", 5) - 0.06, "", 1, A, "MOSQUITOES OUT", Y, { ss: 104 }); one(w("vo04", 5), w("vo05", 0) - 0.1, "", 1, A, "MONKEYS TOO", Y, { ss: 108 });
    one(w("vo05", 0), w("vo06", 0) - 0.1, "3. CHILD SAFETY", 100, A, "KEEP THE PRINCE IN", Y, { ss: 96, sa: w("vo05", 4) });
    one(w("vo06", 0), w("vo07", 0) - 0.08, "STAY INSIDE", 110, A, "YOUR WALLS", Y, { ss: 112, sa: w("vo06", 3) }); one(w("vo07", 0), w("vo08", 0) - 0.1, "FIT IT", 112, A, "PROPERLY", Y, { ss: 114, sa: w("vo07", 2) }); one(w("vo08", 0), w("vo09", 0) - 0.1, "MATCH", 112, A, "THE BUILDING", Y, { ss: 108, sa: w("vo08", 2) });
    one(w("vo09", 0), w("vo09", 3) - 0.04, "A NET?", 112, A); one(w("vo09", 3), w("vo10", 0) - 0.1, "A NEW LOOK?", 110, A, "GET A YES FIRST", Y, { ss: 104, sa: w("vo09", 7) });
    one(w("vo10", 0), UP + 0.2, "BUYING WITH KIDS?", 100, A, "ASK WHICH GRILLE", Y, { ss: 100, sa: w("vo10", 4) });
  }
  const NOTES = [
    [0.25, at("vo02", 0) - 0.5, ["Strata by-laws 2015, by-law 22. The moat is our joke.", "Strata homes in Peninsular Malaysia."]],
    [at("vo02", 0) + 0.1, at("vo03", 0) - 0.5, ["By-law 22(3): what an owner \u201cmay install\u201d."]],
    [at("vo03", 0) + 0.1, at("vo04", 0) - 0.5, ["\u201cAny locking or safety device for protection of his", "parcel against intruders\u201d. By-law 22(3)(a)."]],
    [at("vo04", 0) + 0.1, at("vo05", 0) - 0.5, ["\u201cAny screen or other device to prevent entry of", "animals or insects\u201d. By-law 22(3)(b)."]],
    [at("vo05", 0) + 0.1, at("vo06", 0) - 0.5, ["\u201cAny safety structure or device to prevent children", "from harm\u201d. By-law 22(3)(c)."]],
    [at("vo06", 0) + 0.1, DROP[0] - 0.05, ["By-law 22(3): not on common property, \u201ccompetent", "and proper\u201d, in keeping with the building."]],
    [at("vo09", 0) + 0.1, at("vo10", 0) - 0.5, ["Netting: by-law 13. The look of the outside:", "by-law 11, in writing."]],
    [at("vo10", 0) + 0.1, UP - 0.1, ["Our own tip, not a rule."]],
  ];
  function small(t) { NOTES.forEach(([a, b, ls]) => { if (t < a || t > b + 0.1) return; g.save(); g.globalAlpha *= pr(t, a, 0.25) * (1 - pr(t, b, 0.1)); rect(180, 1174, 720, 20 + ls.length * 32, "rgba(20,10,56,.72)", 16); ls.forEach((s, i) => text(s, 540, 1207 + i * 32, 27, C.cream, { sh: "rgba(10,2,40,.75)", d: 2 })); g.restore(); }); }

  // ---------- order ----------
  const ROOM = { 0: corridor, 1: hall, 2: night, 3: windowS, 4: nursery, 5: walls, 6: proper, 8: office, 9: viewing };
  function room(k, t) { const q = k === 10 ? 0 : k, u = k === 10 ? t - F : t; below(q, u); q ? ROOM[q](t) : corridor(u, t > UP ? t - F : t); stone(1080, -20, STEP - 1080, H + 40); }
  function scene(t) {
    if (t >= ZOOM[0] && t < DROP[0] + DROP[1]) { rect(0, 0, W, H, "#7FC4F5"); facade(t); const k = pr(t, DROP[0], DROP[1], E.io); if (k > 0) at2(0, H * (1 - k), () => room(8, t)); }
    else { const c = cam(t); for (let k = Math.floor(c); k <= Math.ceil(c); k++) at2((k - c) * STEP, 0, () => { room(k, t); if (k === Math.floor(c)) stone(-80, -20, 80, H + 40); }); }
    heads(t); small(t); button(t);
  }
  // motion blur as long as the camera is fast: more sub-frames, the faster it moves
  const speed = (t) => Math.max(Math.abs(cam(t + 1 / 60) - cam(t)) * STEP * (t > DROP[0] - 0.1 && t < PANS[6][0] - 0.1 ? 0 : 1), inside(t, ZOOM) ? 40 : 0, H * Math.abs(pr(t + 1 / 60, ...DROP, E.io) - pr(t, ...DROP, E.io)));
  const buf = document.createElement("canvas"); buf.width = W; buf.height = H; const bg = buf.getContext("2d");
  function draw(t) {
    const n = Math.round(clamp(speed(t) / 4, 1, 20));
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
