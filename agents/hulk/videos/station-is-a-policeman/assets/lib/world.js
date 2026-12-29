// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best and the reels after it, and from station-is-a-person.
// This MRT station is a policeman: the station with a cap and a moustache -> a giant magnifying glass -> Conlay -> a ship to London -> a wall of drawers -> NO, THANK YOU -> home -> forty years -> a man, a road, a station -> mind your fingers -> loops.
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

  const mix = (a, b, k) => "#" + [1, 3, 5].map((i) => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), clamp(k))).toString(16).padStart(2, "0")).join("");
  const inside = (t, [a, d]) => t >= a && t < a + d;
  const mod = (a, n) => ((a % n) + n) % n;
  // ---------- things ----------
  const WET = "#7FD8FF";
  const blinkAt = (t, sd) => { const c = mod(t + sd, 2.9); return c < 0.14 ? Math.sin((c / 0.14) * Math.PI) : 0; };
  const burst = (x, y, r, t, t0, c = "#FFFBE6", n = 10) => { const k = (t - t0) / 0.32; if (k < 0 || k > 1) return; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 0.2, p = r * (0.75 + 0.6 * E.out(k)), q = r * (0.75 + 1.05 * E.out(k)); line([[x + Math.cos(a) * p, y + Math.sin(a) * p], [x + Math.cos(a) * q, y + Math.sin(a) * q]], c, 13 * (1 - k)); } };
  const drop = (x, y, s, c = WET) => at2(x, y, () => { g.beginPath(); g.moveTo(0, -18); g.quadraticCurveTo(16, 4, 0, 14); g.quadraticCurveTo(-16, 4, 0, -18); fill(c); }, { s });
  const badge = (x, y, r, ok, s = 1) => at2(x, y, () => { circ(0, 5, r, "rgba(16,8,48,.35)"); circ(0, 0, r, ok ? C.mint : C.coral); ok ? line([[-r * 0.42, 0], [-r * 0.1, r * 0.34], [r * 0.46, -r * 0.34]], "#FFF", r * 0.24) : [1, -1].forEach((q) => line([[-r * 0.34, -r * 0.34 * q], [r * 0.34, r * 0.34 * q]], "#FFF", r * 0.24)); }, { s });
  const smile = (x, y, r, m, w = 6) => { g.beginPath(); m > 0 ? g.arc(x, y - r * 0.6, r, 0.3, Math.PI - 0.3) : g.arc(x, y + r * 0.9, r, Math.PI + 0.35, TAU - 0.35); g.lineWidth = w; g.strokeStyle = C.ink; g.lineCap = "round"; g.stroke(); };
  const face = (dx, y, r, my, t, body, { o = {}, open = 0, mouth = 1, joy = 0, sd = 0 }) => {
    const e = { look: [0, 0], shock: 0, lid: 0.05, ...o }; e.blink = e.shock > 0.3 ? 0 : blinkAt(t, sd);
    [-dx, dx].forEach((x) => { if (joy) { g.beginPath(); g.arc(x, y + r * 0.35, r * 0.72, Math.PI + 0.2, TAU - 0.2); g.lineWidth = r * 0.34; g.strokeStyle = C.ink; g.lineCap = "round"; g.stroke(); } else eye(x, y, r, e, body); });
    if (open > 0.05) { const w = r * (0.5 + 0.5 * open), h = r * (0.2 + 0.75 * open); ell(0, my, w, h, "#6E1B38"); clip(() => { g.beginPath(); g.ellipse(0, my, w, h, 0, 0, TAU); }, () => ell(0, my + h * 0.7, w * 0.8, h * 0.6, "#FF8A7D")); } else smile(0, my, r * 0.62, mouth, r * 0.24);
  };
  const limb = (a, b, bx, by, c, w) => { g.beginPath(); g.moveTo(...a); g.quadraticCurveTo((a[0] + b[0]) / 2 + bx, (a[1] + b[1]) / 2 + by, ...b); g.strokeStyle = c; g.lineWidth = w; g.lineCap = "round"; g.stroke(); };
  const beat = (t, d = 0.5) => Math.exp(-mod(t, d) / 0.12);
  const star = (x, y, R, c, r = 0, q = 0.48) => at2(x, y, () => { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, k = i % 2 ? R * q : R; p.push([Math.cos(a) * k, Math.sin(a) * k]); } poly(p, c); g.strokeStyle = c; g.lineWidth = R * 0.16; g.lineJoin = "round"; g.stroke(); }, { r });
  const spark = (x, y, r, c = "#FFFBE6") => { if (r <= 0) return; g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, q = i % 2 ? r * 0.26 : r; i ? g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) : g.moveTo(x + q, y); } g.closePath(); fill(c); };
  const NC = [C.yel, C.mint, "#FFF6E3", "#7FD8FF", "#FF9CC8"];
  const poof = (x, y, r, t, t0) => { const k = (t - t0) / 0.5; if (k < 0 || k > 1) return; circ(x, y, r * 0.95 * (1 - k * k), "#FFF6E3"); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU, q = r * E.out(k) * 0.85; circ(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.8, r * 0.5 * (1 - k), "#FFF6E3"); } for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.4; spark(x + Math.cos(a) * r * 1.5 * E.out(k), y + Math.sin(a) * r * 1.3 * E.out(k), 26 * (1 - k), C.yelL); } };
  const shutEyes = (dx, y, r) => [-dx, dx].forEach((x) => { g.beginPath(); g.arc(x, y - r * 0.2, r * 0.8, 0.25, Math.PI - 0.25); g.lineWidth = r * 0.34; g.strokeStyle = C.ink; g.lineCap = "round"; g.stroke(); });
  const mood = (dx, y, r, my, t, body, p) => { if (p.zz) { shutEyes(dx, y, r); ell(0, my, r * 0.26, r * (0.24 + 0.1 * Math.sin(t * 3 + (p.sd || 0))), "#6E1B38"); } else face(dx, y, r, my, t, body, p); };
  const heart = (x, y, s, c, r = 0) => at2(x, y, () => { g.beginPath(); g.moveTo(0, 32); g.bezierCurveTo(-54, -4, -32, -44, 0, -16); g.bezierCurveTo(32, -44, 54, -4, 0, 32); fill(c); }, { s, r });
  const FIRE = ["#FF7A1A", "#FFC93C", "#FFF3B0"], BLUE = ["#3F8CFF", "#7FD8FF", "#E6FAFF"], DEEP = "#3A1028", RED = "#F0384B", REDS = "#B81F3C";
  const flame = (x, y, h, t, { w = h * 0.42, sd = 0, c = FIRE } = {}) => { if (h < 3) return; c.forEach((col, i) => { const k = [1, 0.66, 0.36][i], hh = h * k * (1 + 0.1 * Math.sin(t * 17 + sd * 3 + i)), ww = w * k, sx = Math.sin(t * 11 + sd + i * 0.6) * h * 0.09; g.beginPath(); g.moveTo(x - ww, y); g.bezierCurveTo(x - ww * 1.3, y - hh * 0.5, x + sx - ww * 0.1, y - hh * 0.55, x + sx, y - hh); g.bezierCurveTo(x + sx + ww * 0.25, y - hh * 0.6, x + ww * 1.3, y - hh * 0.5, x + ww, y); g.quadraticCurveTo(x, y + ww * 0.5, x - ww, y); fill(col); }); };
  const eyes = (dx, y, r, t, body, { o = {}, joy = 0, zz = 0, sd = 0 }) => { if (zz) return shutEyes(dx, y, r); const e = { look: [0, 0], shock: 0, lid: 0, ...o }; e.blink = e.shock > 0.3 ? 0 : blinkAt(t, sd); [-dx, dx].forEach((x) => { if (joy) { g.beginPath(); g.arc(x, y + r * 0.35, r * 0.72, Math.PI + 0.2, TAU - 0.2); g.lineWidth = r * 0.34; g.strokeStyle = C.ink; g.lineCap = "round"; g.stroke(); } else eye(x, y, r, e, body); }); };
  const steps = (t, sp, x, c, w = 20, h = 46) => [-1, 1].forEach((q) => { const u = sp ? Math.max(0, Math.sin(t * sp + (q > 0 ? Math.PI : 0))) * 20 : 0; line([[q * x, -h], [q * x, -14 - u]], c, w); ell(q * x + 7, -8 - u, 31, 14, C.cream); });
  const smoke = (x, y, t, n = 4, h = 200, c = "rgba(230,226,255,.75)", s = 1) => { for (let i = 0; i < n; i++) { const q = mod(t * 0.7 + i / n, 1); circ(x + Math.sin(q * 7 + i * 2) * 22 * s, y - q * h, (12 + 26 * q) * s * Math.min(1, (1 - q) * 3), c); } };
  const note = (x, y, s, c) => at2(x, y, () => { ell(-14, 24, 17, 12, c, -0.3); line([[1, 20], [1, -34], [26, -24]], c, 9); }, { s });
  const say = (s, x, y, size, k, { tx = 1, bg = "#FFFFFF", fg = "#E8364F" } = {}) => { if (k > 0) at2(x, y, () => { g.font = `800 ${size}px Outfit`; const w = g.measureText(s).width + size * 0.9, h = size * 1.5; poly([[tx * w * 0.24, h * 0.3], [tx * w * 0.44, h * 0.3], [tx * (w * 0.5 + 34), h * 0.5 + 36]], bg); rect(-w / 2, -h / 2 + 8, w, h, "rgba(27,17,71,.3)", h * 0.4); rect(-w / 2, -h / 2, w, h, bg, h * 0.4); text(s, 0, size * 0.35, size, fg); }, { s: k }); };
  // ---------- the cut list: every scene opens on a spoken word ----------
  const F = Q.film, FL = 1010, w1 = (v, i) => at(v, i);
  const S = [ // start, iris centre, scene
    [-9, 540, 760, tapIn], [w1("vo01", 6) - 0.28, 320, 820, glass], [w1("vo02", 0) - 0.34, 540, 800, chief], [w1("vo03", 0) - 0.34, 540, 900, voyage],
    [w1("vo04", 0) - 0.32, 540, 700, better], [w1("vo05", 0) - 0.34, 540, 820, nope], [w1("vo05", 5) - 0.26, 540, 700, home], [w1("vo06", 0) - 0.34, 700, 800, worked],
    [w1("vo07", 0) - 0.34, 200, 860, road], [w1("vo08", 0) - 0.34, 620, 760, mind], [w1("vo09", 0) - 0.4, 640, 760, bye], [F - 1.5, 540, 760, (t) => tapIn(t - F)],
  ];
  const IRIS = 0.42;

  // ---------- things of this film ----------
  const SKIN = "#B9774A", SKINS = "#9A5E38", BLACK = "#231B3E", WOOD = ["#C9793F", "#B96A34", "#D58A4C"], WOODD = "#8A4A26";
  const CAP = "#2F43A8", CAPD = "#1B2560", CAPL = "#4C63D2", TASH = "#5A3020", TASHL = "#8A5238", PRINT = "#3B3F9E";
  // a police cap, nobody's in particular. (0, 0) is where it sits on the head; side: 1 turns the peak to the right
  const cap = (x, y, s, { r = 0, k = 1, side = 0 } = {}) => at2(x, y, () => {
    const crown = () => { g.beginPath(); g.moveTo(-58, -20); g.bezierCurveTo(-116, -56, -88, -106, 0, -108); g.bezierCurveTo(88, -106, 116, -56, 58, -20); g.closePath(); };
    crown(); fill(CAP); clip(crown, () => { ell(-50, -84, 62, 26, CAPL, -0.25); ell(70, -40, 46, 50, "rgba(16,10,60,.22)"); });
    g.beginPath(); g.moveTo(-62 + side * 26, -6); g.quadraticCurveTo(side * 40, 10, 60 + side * 50, -6 + side * 8); g.quadraticCurveTo(side * 54, 42, -62 + side * 26, -6); fill(C.ink); g.beginPath(); g.moveTo(-30 + side * 46, 10); g.quadraticCurveTo(side * 48, 20, 22 + side * 50, 8); g.lineWidth = 5; g.strokeStyle = "rgba(255,255,255,.35)"; g.lineCap = "round"; g.stroke();
    rect(-62, -34, 124, 30, CAPD, 8); rect(-62, -13, 124, 6, C.yel, 3); circ(side * 18, -52, 23, CAPD); star(side * 18, -51, 15, C.yel);
  }, { r, s: s * k });
  const tash = (x, y, s, t, tw = 0, c = TASH, cl = TASHL) => at2(x, y, () => [1, -1].forEach((q) => at2(0, 0, () => {
    g.beginPath(); g.moveTo(-3, -12); g.bezierCurveTo(22, -36, 60, -28, 82, 2); g.bezierCurveTo(94, 14, 110, 4, 106, -18); g.bezierCurveTo(130, 14, 98, 46, 62, 34); g.bezierCurveTo(36, 26, 14, 28, -3, 14); g.closePath(); fill(c);
    g.beginPath(); g.moveTo(14, -10); g.bezierCurveTo(34, -20, 58, -10, 72, 8); g.lineWidth = 6; g.strokeStyle = cl; g.lineCap = "round"; g.stroke();
  }, { sx: q, sy: 1, r: q * (0.05 * Math.sin(t * 5) - tw) })), { s });
  // the hornbill in a cap one size too big. down: 0 on the head, 1 over the eyes. beard: 0..1
  const cop = (x, y, s, f, t, o = {}) => { const { down = 0, cr = 0, beard = 0, ck = 1, sal = 0, ...b } = o; bird("hornbill", x, y, { s, f, t, ...b });
    at2(x, y - (b.air || 0), () => {
      if (beard > 0) { const L = 30 + 104 * beard, w = Math.sin(t * 2.2) * 6 * beard; g.beginPath(); g.moveTo(18, -114); g.quadraticCurveTo(4, -114 + L * 0.6, 34 + w, -114 + L); g.quadraticCurveTo(46 + w, -114 + L * 0.7, 72, -106); g.closePath(); fill("#CFC9EE"); g.beginPath(); g.moveTo(22, -114); g.quadraticCurveTo(14, -114 + L * 0.5, 36 + w, -120 + L); g.quadraticCurveTo(42 + w, -114 + L * 0.5, 58, -110); g.closePath(); fill("#FFFDF6"); }
      cap(12, -157 + 30 * down, 0.7, { side: 1, r: -0.1 + 0.16 * down + cr, k: ck });
      if (sal > 0) wing(-32, -94, lerp(1.9, -1.28, sal), 84, "#5F66C4", C.navyS, "#FFFDF6");
    }, { sx: s * f, sy: s, r: b.rot || 0 }); };
  const bowler = (x, y, s, f, r = 0) => at2(x, y, () => at2(30, -203, () => { g.beginPath(); g.moveTo(-32, 0); g.bezierCurveTo(-34, -58, 34, -58, 32, 0); g.closePath(); fill(BLACK); rect(-33, -13, 66, 11, "#6A63B8", 3); ell(0, 0, 50, 9, BLACK); line([[-18, -34], [-20, -20]], "rgba(255,255,255,.25)", 6); }), { sx: s * f, sy: s, r });
  // a fingerprint: seven loops with gaps
  const fprint = (x, y, R, c, { r = 0, lw = 0.066, k = 1 } = {}) => at2(x, y, () => { g.strokeStyle = c; g.lineWidth = R * lw; g.lineCap = "round"; for (let i = 0; i < 7; i++) { const q = (i + 0.55) / 7, a = R * 0.78 * q, b = R * q, oy = R * 0.14 * (1 - q); (i % 2 ? [[0.5, 2.5], [2.95, 5.9]] : i % 3 ? [[-0.7, 1.9], [2.3, 5.2]] : [[-1.2, 2.2], [2.6, 4.7]]).forEach(([u, v]) => { if (k < q) return; g.beginPath(); g.ellipse(0, oy, a, b, 0, u, v); g.stroke(); }); } }, { r });
  const card = (x, y, s, { r = 0, c = "#FFFDF6", p = PRINT, k = 1, st = 0 } = {}) => at2(x, y, () => { rect(-62, -80, 124, 168, "rgba(16,8,48,.3)", 12); rect(-62, -84, 124, 168, c, 12); fprint(0, -20, 44, p); rect(-40, 40, 80, 10, "#CFC9EE", 5); rect(-40, 58, 52, 10, "#CFC9EE", 5); if (st) line([[-50, -72], [50, 72]], C.coral, 10); }, { s: s * k, r });
  const plate = (x, y, s, k = 1, txt = "CONLAY", w = 316) => at2(x, y, () => { rect(-w / 2, -42, w, 92, "rgba(20,10,56,.4)", 18); rect(-w / 2, -50, w, 92, C.cream, 18); rect(-w / 2 + 9, -41, w - 18, 74, C.ink, 12); text(txt, 0, 16, 56, C.yel); }, { s: s * k });
  // the station: a face, a moustache, a cap, a name board
  const stn = (x, y, t, o = {}) => { const p = { s: 1, look: [0, 0], shock: 0, lid: 0.05, wink: 0, open: 0, joy: 0, cap: 1, capy: 0, capr: 0, name: 1, sq: 0, lean: 0, tw: 0, ...o }, b0 = blinkAt(t, 0.8);
    at2(x, y, () => {
      [-190, 150].forEach((q) => { rect(q, -150, 44, 152, C.navyS); rect(q, -150, 34, 152, C.navyL); });
      rect(-300, -172, 600, 44, C.creamS, 10); rect(-300, -178, 600, 34, C.cream, 10); for (let i = 0; i < 12; i++) rect(-290 + i * 49, -152, 26, 8, C.coral, 3);
      at2(0, -176, () => {
        rect(-232, -262, 464, 264, C.yelS, 34); rect(-232, -262, 442, 264, C.yel, 34);
        g.beginPath(); g.moveTo(-284, -244); g.quadraticCurveTo(0, -390, 284, -244); g.quadraticCurveTo(0, -316, -284, -244); fill("#22809E"); g.beginPath(); g.moveTo(-284, -254); g.quadraticCurveTo(0, -402, 284, -254); g.quadraticCurveTo(0, -334, -284, -254); fill("#35B7D8");
        const e = { look: p.look, shock: p.shock, lid: p.lid, blink: p.shock > 0.3 ? 0 : b0 };
        if (p.joy) [-78, 78].forEach((q) => { g.beginPath(); g.arc(q, -164, 30, Math.PI + 0.2, TAU - 0.2); g.lineWidth = 15; g.strokeStyle = C.ink; g.lineCap = "round"; g.stroke(); });
        else { eye(-78, -180, 42, e, C.yelS); if (p.wink > 0.6) { g.beginPath(); g.arc(78, -192, 34, 0.35, Math.PI - 0.35); g.lineWidth = 13; g.strokeStyle = C.ink; g.lineCap = "round"; g.stroke(); } else eye(78, -180, 42, { ...e, lid: Math.max(p.lid, p.wink) }, C.yelS); }
        [-78, 78].forEach((q, i) => line([[q - 30, -238 + (i ? -6 : 4) - 14 * p.shock], [q + 30, -238 + (i ? 4 : -6) - 14 * p.shock]], TASH, 15));
        if (p.open > 0.05) ell(0, -82, 24 + 18 * p.open, 10 + 24 * p.open, "#6E1B38"); [-1, 1].forEach((q) => ell(q * 168, -132, 26, 15, "rgba(255,94,91,.5)")); tash(0, -112, 1.12, t, p.tw);
        if (p.cap) cap(0, -318 + p.capy, 1.75, { k: p.cap, r: p.capr }); if (p.name) plate(0, -16, 0.9, p.name);
      }, { r: p.lean });
    }, { sx: p.s * (1 + p.sq * 0.6), sy: p.s * (1 - p.sq) });
  };
  // a magnifying glass; ang points along the handle. Returns where the hand goes
  const lens = (x, y, R, ang, inside, c = "#C9F3FF") => { const u = Math.cos(ang), v = Math.sin(ang), h = [x + u * R * 1.85, y + v * R * 1.85];
    line([[x + u * R, y + v * R], [x + u * R * 2.2, y + v * R * 2.2]], WOODD, R * 0.3); line([[x + u * R, y + v * R], [x + u * R * 2.15, y + v * R * 2.15]], WOOD[0], R * 0.17);
    circ(x + R * 0.03, y + R * 0.07, R * 1.14, "rgba(16,8,48,.35)"); circ(x, y, R * 1.14, C.ink); circ(x, y, R * 1.06, "#8C86C9"); circ(x, y, R * 0.98, c); clip(() => { g.beginPath(); g.arc(x, y, R * 0.98, 0, TAU); }, inside);
    g.beginPath(); g.arc(x, y, R * 0.82, Math.PI + 0.25, Math.PI + 1.15); g.lineWidth = R * 0.09; g.strokeStyle = "rgba(255,255,255,.75)"; g.lineCap = "round"; g.stroke(); circ(x + Math.cos(Math.PI + 1.45) * R * 0.82, y + Math.sin(Math.PI + 1.45) * R * 0.82, R * 0.05, "rgba(255,255,255,.75)"); return h; };
  // a fingertip with a print and a small face
  const tip = (x, y, s, c, t, o = {}) => at2(x, y, () => { const cs = mix(c, C.ink, 0.22), w = 56; rect(-w - 2, -92, 2 * w + 4, 330, cs, [58, 58, 0, 0]); rect(-w - 2, -92, 2 * w - 8, 330, c, [58, 58, 0, 0]); fprint(-3, -34, 42, mix(c, C.ink, 0.42)); at2(-3, 0, () => mood(22, 34, 14, 62, t, cs, { sd: x * 0.01, ...o })); }, { s, r: o.r || 0 });
  // people who take the train: plain and friendly
  const pax = (x, y, t, o = {}) => { const p = { s: 1, f: 1, c: "#FF8A7D", cs: "#E0645F", h: 1, look: [0.3, 0], shock: 0, joy: 0, open: 0, mouth: 1, arm: 1.2, arm2: 1.2, hop: 0, ...o };
    ell(x, y + 2, 56 * p.s, 9 * p.s, "rgba(20,10,60,.28)");
    at2(x, y - p.hop, () => { const H0 = 190 * p.h; [-20, 22].forEach((q) => { line([[q, -84], [q, -14]], "#2B2F73", 26); ell(q + 7, -7, 23, 10, "#FFFDF6"); }); rect(-74, -H0 * 0.84, 44, 88, "#22B08C", 16);
      at2(-34, -H0 * 0.74, () => { line([[0, 0], [58, 0]], p.cs, 24); circ(68, 0, 13, SKIN); }, { r: Math.PI - p.arm2 });
      const body = () => { g.beginPath(); g.moveTo(-46, -62); g.quadraticCurveTo(-52, -H0 * 0.74, -26, -H0 * 0.86); g.lineTo(26, -H0 * 0.86); g.quadraticCurveTo(52, -H0 * 0.74, 46, -62); g.closePath(); }; body(); fill(p.c); clip(body, () => { rect(-60, -H0, 32, H0, p.cs); line([[-30, -H0 * 0.88], [-22, -60]], "#22B08C", 11); });
      const hy = -H0 * 0.86 - 44; circ(0, hy - 14, 60, BLACK); circ(-48, hy + 4, 11, SKINS); circ(48, hy + 4, 11, SKIN); circ(0, hy, 51, SKIN); face(20, hy - 2, 12, hy + 26, t, SKINS, { o: { look: p.look, shock: p.shock }, open: p.open, mouth: p.mouth, joy: p.joy, sd: p.h });
      g.beginPath(); g.arc(0, hy, 53, Math.PI + 0.2, TAU - 0.2); g.quadraticCurveTo(24, hy - 40, -51, hy - 12); g.closePath(); fill(BLACK);
      at2(34, -H0 * 0.74, () => { line([[0, 0], [58, 0]], p.c, 24); circ(68, 0, 13, SKIN); p.held && p.held(); }, { r: p.arm });
    }, { sx: p.s * p.f, sy: p.s }); };
  // the ticket gate, with a reader that looks up at your hand
  const gate = (x, y, s, t, o = {}) => at2(x, y, () => { const p = { ok: 0, look: [-0.4, -0.7], shock: 0, open: 0, ...o }; ell(0, 2, 86, 10, "rgba(20,10,60,.3)"); at2(64, -96, () => rect(0, -58, 74 * (1 - 0.8 * p.open), 110, "#FF8A7D", 20)); rect(-66, -216, 136, 216, "#8C86C9", 22); rect(-66, -216, 118, 216, "#D8D2F5", 22); rect(-52, -204, 90, 60, C.ink, 14); circ(-7, -174, 21, p.ok ? C.mint : "#7FD8FF"); circ(-7, -174, 11, C.cream); at2(-7, -90, () => face(20, 0, 15, 30, t, "#8C86C9", { o: { look: p.look, shock: p.shock }, sd: 1.7, open: p.shock })); }, { s });
  const PAX = ["#FF8A7D", "#FFC93C", "#7FA8FF", "#FF9CC8", "#B79CFF", "#4CE0B3"], CARC = ["#FF5E5B", "#FFC93C", "#4CE0B3", "#7FA8FF", "#FF9CC8", "#B79CFF", "#FF9F1C"];
  const blob = (x, y, r, c, t, sd, o = {}) => { ell(x, y + r * 0.9, r * 1.12, r * 0.9, mix(c, C.ink, 0.25)); circ(x, y, r, c); at2(x, y, () => mood(r * 0.42, -r * 0.12, r * 0.3, r * 0.42, t, mix(c, C.ink, 0.3), { sd, joy: 0, mouth: 1, open: 0, o: { look: [0.2, -0.6] }, ...o })); };
  const train = (x, y, t, o = {}) => { const p = { s: 1, f: 1, o: {}, open: 0, joy: 0, hb: 0, ...o };
    at2(x, y, () => {
      for (let c = 1; c >= 0; c--) { const X = -c * 560; rect(X - 520, -214, 536, 188, "#C9C3EE", c ? 18 : [18, 70, 40, 18]); rect(X - 520, -222, 536, 184, "#FFFDF6", c ? 18 : [18, 90, 44, 18]); rect(X - 520, -92, 536, 24, C.coral); [0, 1, 2].forEach((i) => { rect(X - 490 + i * 122, -196, 98, 88, "#2B2F73", 14); if (!(c === 0 && i === 2 && p.hb)) clip(() => box(X - 490 + i * 122, -196, 98, 88, 14), () => blob(X - 441 + i * 122, -130, 31, PAX[(i + c * 3) % 6], t, i + c, { joy: p.joy })); }); [-430, -110].forEach((q) => { circ(X + q, -26, 26, C.ink); circ(X + q, -26, 11, "#8C86C9"); }); }
      at2(-78, -138, () => face(30, -22, 21, 26, t, "#C9C3EE", { o: { look: [0.7, 0], ...p.o }, open: p.open, joy: p.joy, sd: 2 }));
    }, { sx: p.s * p.f, sy: p.s });
  };
  const car = (x, y, t, o = {}) => { const p = { s: 1, c: C.coral, o: {}, joy: 0, zz: 0, hop: 0, beam: 0, sd: 0, ...o };
    ell(x, y + 1, 76 * p.s, 8 * p.s, "rgba(20,10,60,.35)");
    at2(x, y - p.hop, () => { [-54, 32].forEach((q) => rect(q, -24, 24, 25, C.ink, 7)); poly([[-46, -78], [-34, -122], [34, -122], [46, -78]], mix(p.c, C.ink, 0.3)); poly([[-36, -80], [-27, -112], [27, -112], [36, -80]], "#BFE9FF"); rect(-72, -86, 144, 68, mix(p.c, C.ink, 0.25), 24); rect(-72, -88, 144, 60, p.c, 24);
      if (p.beam > 0) [-44, 44].forEach((q) => glow(q, -60, 74, "#FFF3B0", 0.9 * p.beam)); eyes(44, -60, 20, t, mix(p.c, C.ink, 0.25), { o: p.o, joy: p.joy, zz: p.zz, sd: p.sd }); if (p.zz) ell(0, -40, 7, 6, "#6E1B38"); else smile(0, -42, 15, 1, 6); }, { s: p.s });
  };
  const rows = (fn) => { for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) fn(130 + i * 205, 1282 + j * 212, j * 5 + i, i, j); };
  const trains = (t, { n = 0, joy = 0, look = [0, -1] } = {}) => { rect(-20, FL + 84, W + 40, H, "#1E2157"); for (let j = 0; j < 3; j++) { const y = 1282 + j * 212; rect(-20, y + 170, W + 40, 10, "#6A63B8"); rect(-20, y - 4, W + 40, 172, j % 2 ? "#D8D2F5" : "#FFFDF6"); rect(-20, y + 134, W + 40, 18, [C.coral, C.mint, C.yel][j]); }
    rows((x, y, q, i) => { rect(x - 84, y + 14, 168, 110, "#2B2F73", 18); const u = n * 12 * Math.abs(Math.sin(t * 13 + q)) + joy * 10 * Math.abs(Math.sin(t * Math.PI + q)); clip(() => box(x - 84, y + 14, 168, 110, 18), () => blob(x, y + 82 - u, 40, PAX[(q * 5 + 1) % 6], t, q * 0.7, { joy: joy && q % 2, o: { look: [look[0] + (2 - i) * 0.2, look[1]], shock: n * 0.8 }, open: n * 0.8 })); }); };
  const fish = (x, y, s, f, c, t, sd, o = {}) => at2(x, y, () => { const w = Math.sin(t * 6 + sd) * 0.3; at2(-46, 0, () => poly([[0, 0], [-40, -30], [-40, 30]], mix(c, C.ink, 0.2)), { r: w }); ell(0, 0, 56, 38, c); ell(-6, 12, 40, 20, mix(c, "#FFFFFF", 0.35)); poly([[-12, -34], [16, -58], [22, -30]], mix(c, C.ink, 0.2)); eye(24, -8, 14, { look: [0.4, -0.6], shock: 0, lid: 0, blink: blinkAt(t, sd), ...o }, mix(c, C.ink, 0.2)); smile(38, 12, 9, 1, 5); }, { sx: s * f, sy: s });
  const sea = (t, k = 0) => { const gr = g.createLinearGradient(0, FL, 0, H); gr.addColorStop(0, "#1D8FC4"); gr.addColorStop(1, "#1A3C86"); g.fillStyle = gr; g.fillRect(-20, FL + 20, W + 40, H);
    for (let i = 0; i < 14; i++) { const q = mod(t * 0.16 + i * 0.137, 1); circ(60 + 74 * i + 12 * Math.sin(t + i), H - q * 800, 5 + 7 * rnd(i), "rgba(255,255,255,.28)"); }
    rows((x, y, q, i, j) => { const f = j % 2 ? -1 : 1, X = mod(x + f * t * (46 + 10 * j) + 100, 1280) - 100; fish(X, y + 92 + 14 * Math.sin(t * 1.7 + q), 1.02, f, ["#FF9F1C", "#FF9CC8", "#FFC93C", "#4CE0B3", "#FF8A7D"][(q * 2 + j) % 5], t, q, { shock: 0.5 * k }); }); };
  const hut = (x, y, t, s, c, o = {}) => at2(x, y, () => { ell(0, 2, 104, 9, "rgba(20,10,60,.25)"); [-70, 70].forEach((q) => rect(q - 8, -44, 16, 46, WOODD, 3)); rect(-92, -138, 184, 98, mix(c, C.ink, 0.2), 6); rect(-92, -138, 168, 98, c, 6); poly([[-116, -132], [116, -132], [66, -204], [-66, -204]], "#7A5A2E"); poly([[-116, -132], [98, -132], [50, -204], [-66, -204]], "#96703A"); mood(36, -98, 20, -62, t, mix(c, C.ink, 0.25), { sd: s * 7, ...o }); }, { s, r: o.r || 0 });
  const palm = (x, y, s, t, sd) => at2(x, y, () => { const w = Math.sin(t * 1.4 + sd) * 0.05; g.beginPath(); g.moveTo(-12, 0); g.quadraticCurveTo(-6, -150, 24 + 60 * w, -290); g.lineTo(40 + 60 * w, -288); g.quadraticCurveTo(18, -150, 16, 0); g.closePath(); fill("#8A5A34"); for (let i = 0; i < 7; i++) at2(32 + 60 * w, -290, () => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(70, -46, 136, 26); g.quadraticCurveTo(66, -8, 0, 0); fill(i % 2 ? "#22A06B" : "#2FBF82"); }, { r: -2.9 + i * 0.52 + w }); circ(24, -276, 14, "#7A4A2A"); circ(46, -272, 13, "#96603A"); }, { s });
  const back = ([w, l], y = 760) => { rect(-20, -20, W + 40, FL + 130, w); halo(540, y, [980, 760, 540, 350], [0.12, 0.26, 0.42, 0.58].map((q) => mix(w, l, q))); };
  const ground = (c, l = "rgba(255,255,255,.22)") => { rect(-20, FL, W + 40, 86, c); rect(-20, FL, W + 40, 9, l); };
  const cloud = (x, y, s, c = "rgba(255,255,255,.5)") => [[-46, 8, 30], [0, -8, 42], [46, 10, 28], [84, 16, 18]].forEach(([u, v, r]) => circ(x + u * s, y + v * s, r * s, c));
  const clouds = (t, c, n = 5, y0 = 520, dy = 74) => { for (let i = 0; i < n; i++) cloud(mod(120 + i * 290 + t * 16, 1300) - 120, y0 + dy * (i % 3), 0.8 + 0.4 * rnd(i), c); };
  const skyline = (c, y = FL, k = 1) => { for (let i = 0; i < 13; i++) { const h = (150 + 260 * rnd(i + 40)) * k; rect(-20 + i * 88, y - h, 78, h, c, [8, 8, 0, 0]); } };
  // ---------- the lower half of the picture: fifteen of something ----------
  const lower = (c) => rect(-20, FL + 84, W + 40, H, c), hopAt = (t, q, n, joy, a = 1) => a * (n * 24 * Math.abs(Math.sin(t * 12 + q)) + joy * 18 * Math.abs(Math.sin(t * TAU + q)));
  const tips = (t, { n = 0, joy = 0, look = [0, -0.9] } = {}) => { lower("#1C4F8E"); for (let j = 0; j < 3; j++) { rect(-20, 1282 + j * 212 - 16, W + 40, 212, j % 2 ? "#1F5A9E" : "#1C4F8E"); rows((x, y, q, i, jj) => { if (jj !== j) return; clip(() => { g.beginPath(); g.rect(x - 110, y - 60, 220, 256); }, () => tip(x, y + 100 - hopAt(t, q, n, joy), 0.98, PAX[(q * 5 + 2) % 6], t, { sd: q, joy: joy && q % 2, o: { look: [look[0] + (2 - i) * 0.2, look[1]], shock: n * 0.8 }, open: n * 0.7, r: 0.05 * Math.sin(t * 2 + q) })); }); } };
  const cadets = (t, { n = 0, joy = 0, salute = 1 } = {}) => { lower("#7A3B22"); for (let j = 0; j < 3; j++) { const y = 1282 + j * 212; rect(-20, y - 16, W + 40, 214, j % 2 ? "#8E4A2A" : "#7A3B22"); rect(-20, y + 184, W + 40, 10, "rgba(255,220,160,.35)"); }
    rows((x, y, q, i) => { const u = hopAt(t, q, n, joy), c = ["#FFC93C", "#FF9CC8", "#7FD8FF", "#4CE0B3", "#FF9F6B"][(q * 3) % 5], cs = mix(c, C.ink, 0.25); ell(x, y + 186, 56, 8, "rgba(20,5,20,.4)"); at2(x, y + 186 - u, () => { [-16, 16].forEach((v) => line([[v, -14], [v, 0]], C.billS, 8)); ell(0, -56, 58, 52, cs); ell(-4, -58, 54, 49, c); ell(6, -36, 34, 26, "#FFF6E3"); at2(0, 0, () => { mood(20, -72, 13, -44, t, cs, { sd: q * 0.7, joy: joy && q % 2, o: { look: [(2 - i) * 0.2, -0.8], shock: n * 0.7 }, open: n * 0.6 }); poly([[-10, -58], [10, -58], [0, -44]], C.bill); }); const w = salute ? -0.95 + 0.06 * Math.sin(t * 9 + q) : 1.2; wing(44, -56, w, 52, c, cs); cap(0, -98, 0.56, { r: 0.06 * Math.sin(t * 3 + q) }); }); }); };
  const DRW = ["#2E9C93", "#288A86", "#36AB9C"];
  const drawer = (x, y, w, h, q, t, o = {}) => { const p = { pull: 0, joy: 0, n: 0, look: [0, -0.8], pal: DRW, faceless: 0, ...o }, c = p.pal[q % 3], cs = mix(c, C.ink, 0.3), P = 20 * p.pull; rect(x - w / 2, y, w, h, mix(c, C.ink, 0.55), 12); if (P > 1) [-0.24, 0, 0.24].forEach((u, i) => rect(x + u * w - 30, y - 34 * p.pull + 6 * i, 60, 70, i % 2 ? "#FFFDF6" : "#E4DEFA", 6)); rect(x - w / 2 + 4, y + 4 + P, w - 8, h - 8, cs, 12); rect(x - w / 2 + 4, y + 4 + P, w - 8, h - 16, c, 12); if (p.faceless) { rect(x - 24, y + h * 0.3 + P, 48, 22, C.cream, 4); rect(x - 20, y + h * 0.62 + P, 40, 9, C.yel, 4); return; } rect(x - 34, y + 20 + P, 68, 34, C.cream, 6); fprint(x - 17, y + 37 + P, 12, PRINT, { lw: 0.13 }); rect(x + 2, y + 28 + P, 24, 6, "#CFC9EE", 3); rect(x + 2, y + 40 + P, 18, 6, "#CFC9EE", 3); at2(x, y + P, () => mood(34, 92, 19, 138, t, cs, { sd: q * 0.7, joy: p.joy && q % 2, mouth: 1, open: p.n * 0.8, o: { look: p.look, shock: p.n * 0.8 } })); };
  const cabinet = (t, { n = 0, joy = 0, pull = () => 0, pal = DRW, bg = "#123F52" } = {}) => { lower(bg); rows((x, y, q, i) => drawer(x, y - 8 - hopAt(t, q, 0, joy, 0.35), 194, 200, q, t, { n, joy, pull: pull(q), pal, look: [(2 - i) * 0.22, -0.9] })); };
  const wall = (pal, bg, y0 = 500, n = 4) => { rect(-20, y0 - 16, W + 40, FL - y0 + 16, bg); for (let j = 0; j < n; j++) for (let i = 0; i < 9; i++) drawer(60 + i * 120, y0 + j * ((FL - y0) / n), 112, (FL - y0) / n - 8, i * 2 + j, 0, { pal, faceless: 1 }); };
  // London: pigeons in bowler hats. no: they shake their heads
  const pigeons = (t, { no = 0 } = {}) => { lower("#3E4C7E"); for (let j = 0; j < 3; j++) { const y = 1282 + j * 212; rect(-20, y - 16, W + 40, 214, j % 2 ? "#47568C" : "#3E4C7E"); rect(-20, y + 178, W + 40, 16, "#6A79B4"); }
    rows((x, y, q, i) => { const h = no * Math.sin(t * 15 + q * 0.4) * 13, c = ["#A9B4DC", "#C3CBE8", "#8F9BCB"][q % 3], cs = mix(c, C.ink, 0.25); at2(x, y + 178, () => { [-14, 14].forEach((v) => line([[v, -14], [v, 0]], C.coral, 8)); ell(-4, -50, 60, 44, cs); ell(-6, -54, 56, 40, c); ell(4, -36, 40, 22, "#E4E9FA"); at2(h, -96, () => { circ(0, 0, 40, c); [-1, 1].forEach((v) => eye(v * 16, -4, 13, { look: [clamp(h / 9 + (2 - i) * 0.1, -1, 1), -0.4], shock: 0, lid: no ? 0.3 : 0.1, blink: no ? 0 : blinkAt(t, q * 0.7) }, cs)); poly([[-9, 12], [9, 12], [h * 0.3, 28]], C.bill); g.beginPath(); g.moveTo(-32, -26); g.bezierCurveTo(-34, -80, 34, -80, 32, -26); g.closePath(); fill(BLACK); rect(-33, -39, 66, 10, "#6A63B8", 3); ell(0, -26, 48, 8, BLACK); }, { r: h * 0.004 }); }); }); };
  const traffic = (t, { joy = 0 } = {}) => { lower("#2A2F66"); rows((x, y, q, i, j) => { if (i) return; rect(-20, y + 176, W + 40, 14, "#4A5196"); for (let k = 0; k < 9; k++) rect(mod(k * 140 + (j % 2 ? -1 : 1) * t * 60, 1260) - 100, y + 180, 70, 6, C.cream, 3); }); for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const y = 1282 + j * 212, q = j * 6 + i, d = j % 2 ? -1 : 1, X = mod(i * 205 + d * t * 60 + 100, 1230) - 100; car(X, y + 176, t, { s: 1.18, c: CARC[(q * 3) % 7], hop: 3 * Math.abs(Math.sin(t * 9 + q)) + (joy ? 12 * Math.abs(Math.sin(t * TAU + q)) : 0), joy: joy && q % 2, sd: q * 0.6, o: { look: [d * 0.5, -0.5] } }); } };
  // fifteen things from the kuih stall
  const KUIH = [
    (t, q, m) => { circ(0, -56, 56, "#4E8E2C"); circ(-5, -60, 50, "#6DB33A"); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 12 + 34 * Math.sqrt(rnd(i + 3)); line([[Math.cos(a) * r - 5, -60 + Math.sin(a) * r], [Math.cos(a) * r + 5, -60 + Math.sin(a) * r + 4]], "#F3FBE6", 5); } m(18, -64, 14, -34, "#4E8E2C"); },
    (t, q, m) => { ["#FF7FB0", "#FFFDF6", "#FF9CC8", "#FFFDF6", "#FF7FB0"].forEach((c, i) => rect(-56, -112 + i * 22, 112, 24, c, i === 0 ? [12, 12, 0, 0] : i === 4 ? [0, 0, 12, 12] : 0)); m(20, -70, 15, -34, "#E86A9C"); },
    (t, q, m) => { g.beginPath(); g.moveTo(-68, -8); g.quadraticCurveTo(-58, -116, 0, -116); g.quadraticCurveTo(58, -116, 68, -8); g.closePath(); fill("#D98A2B"); g.beginPath(); g.moveTo(-54, -14); g.quadraticCurveTo(-46, -100, 0, -100); g.quadraticCurveTo(46, -100, 54, -14); g.closePath(); fill("#F2B04A"); for (let i = 0; i < 7; i++) circ(-63 + i * 21, -8, 12, "#D98A2B"); m(18, -58, 14, -30, "#D98A2B"); },
    (t, q, m) => { rect(-54, -104, 108, 104, "#E4DEFA", 10); rect(-54, -104, 108, 50, "#3E9C4A", [10, 10, 0, 0]); rect(-54, -104, 96, 50, "#58B85C", [10, 10, 0, 0]); m(20, -46, 14, -18, "#CFC9EE"); },
    (t, q, m) => { rect(-70, -78, 140, 78, "#4F9E3C", 36); rect(-70, -78, 132, 66, "#74C24E", 32); ell(64, -40, 17, 32, "#C9793F"); ell(64, -40, 9, 19, "#8A4A26"); m(18, -48, 14, -22, "#4F9E3C"); },
  ];
  const kuih = (t, { n = 0, joy = 0 } = {}) => { lower("#A8336F"); for (let j = 0; j < 3; j++) { const y = 1282 + j * 212; rect(-20, y - 16, W + 40, 214, j % 2 ? "#BB3F7E" : "#A8336F"); rect(-20, y + 178, W + 40, 16, "#FFB3D1"); }
    rows((x, y, q, i, j) => { ell(x, y + 180, 74, 10, "#3E9C4A"); at2(x, y + 178 - hopAt(t, q, n, joy), () => KUIH[(i * 2 + j) % 5](t, q, (dx, ey, r, my, c) => mood(dx, ey, r, my, t, c, { sd: q, joy: joy && q % 2, o: { look: [(2 - i) * 0.25, -0.9], shock: n * 0.8 }, open: n * 0.7 })), { s: 1.12, r: 0.03 * Math.sin(t * 2 + q) }); }); };
  const case_ = (x, y, s, r = 0, open = 0) => at2(x, y, () => { if (open > 0) { rect(-66, -84 - 62 * open, 132, 66, "#7A2E3A", 10); rect(-56, -76 - 60 * open, 112, 50, "#C98A5A", 6); } rect(-70, -86, 140, 88, "#7A2E3A", 14); rect(-70, -88, 140, 82, C.coral, 14); rect(-70, -54, 140, 12, C.coralS); [-44, 30].forEach((q) => rect(q, -64, 16, 28, C.yel, 4)); if (!open) { g.beginPath(); g.arc(0, -88, 20, Math.PI, 0); g.lineWidth = 9; g.strokeStyle = "#7A2E3A"; g.stroke(); } }, { s, r });
  const pad = (x, y, s, r = 0) => at2(x, y, () => { rect(-46, -28, 92, 60, "#1D2768", 10); rect(-46, -32, 92, 58, "#8C86C9", 10); rect(-36, -23, 72, 40, PRINT, 6); }, { s, r });
  // London far away: a clock tower, a dome, roofs. Drawn from imagination
  const london = (y, c, cl, t, k = 1) => { for (let i = 0; i < 12; i++) { const h = (110 + 90 * rnd(i + 9)) * k; rect(-20 + i * 94, y - h, 84, h, c); poly([[-24 + i * 94, y - h], [22 + i * 94, y - h - 50], [68 + i * 94, y - h]], c); rect(30 + i * 94, y - h - 66, 18, 50, c); } at2(212, y, () => { rect(-96, -230, 192, 230, c); g.beginPath(); g.arc(0, -230, 84, Math.PI, 0); fill(c); rect(-12, -346, 24, 50, c); rect(-3, -376, 6, 40, c); }, { s: k });
    at2(842, y, () => { rect(-56, -430, 112, 430, c); rect(-66, -446, 132, 26, c); poly([[-56, -446], [0, -590], [56, -446]], c); rect(-4, -630, 8, 60, c); circ(0, -372, 42, cl); circ(0, -372, 34, C.cream); line([[0, -372], [Math.cos(t * 3) * 24, -372 + Math.sin(t * 3) * 24]], C.ink, 6); line([[0, -372], [Math.cos(t * 0.5 - 1) * 16, -372 + Math.sin(t * 0.5 - 1) * 16]], C.ink, 7); }, { s: k }); };

  // ---------- 1. this MRT station is a policeman ----------
  function tapIn(t) { counter(t, w1("vo01", 5), 0); }
  // one set, twice: the opening and the goodbye. w: how far the wink has come
  function counter(t, P1, w, up = 1) {
    const hi = hit(t, P1, 0.5), jump = 46 * Math.abs(Math.sin(Math.PI * pr(t, P1 - 0.02, 0.42, E.lin)));
    back(["#3B1E8F", "#FF9F6B"], 700); clouds(t, "rgba(255,246,227,.35)"); skyline("rgba(35,20,95,.55)"); ground("#2B2F73"); trains(t, { joy: t > P1 && !w ? 1 : w ? 1 : 0, n: hit(t, P1, 0.5) });
    const lx = lerp(600, 318, up) + 10 * Math.sin(t * TAU / 3), ly = lerp(1010, 812, up) - 120 * Math.sin(Math.PI * clamp(up)) + 8 * Math.sin(t * TAU / 2.1);
    stn(664, FL + 2, t, { s: 0.755, lean: -0.055 + 0.012 * Math.sin(t * 3), look: w ? [lerp(-0.8, 0, w), lerp(0.8, 0.2, w)] : [-0.8, 0.8], capy: -jump * 0.7, cap: 1 + 0.12 * hi, tw: 0.3 * hi, open: t > P1 - 0.05 ? 0.7 * (1 - pr(t, P1 + 0.6, 0.25)) : 0.1, wink: w, sq: 0.05 * hi });
    gate(334, FL + 62, 0.94, t, { ok: t > 0.5, look: [-0.5, -0.8], open: t > 0.6 ? pr(t, 0.6, 0.3) : 0 });
    pax(150, FL + 64, t, { s: 1.16, look: [0.9, -0.8], shock: 0.35 + 0.5 * hi, open: 0.3 + 0.5 * hi, arm: -0.03 + 0.03 * Math.sin(t * 6), arm2: 1.25 });
    if (up > 0.02) { const h = lens(lx, ly, 104 * clamp(0.5 + up), 0.16, () => tip(lx - 6, ly + 10, 1.16, SKIN, t, { r: 0.5, o: { look: [0.7, -0.6], shock: 0.5 + 0.5 * hi }, open: 0.5 }));
    limb([h[0] + 96, h[1] + 60], h, 10, 36, C.yelS, 34); circ(h[0], h[1], 25, C.yel); [0, 1, 2].forEach((i) => circ(h[0] - 12 + i * 12, h[1] + 13, 10, C.yelS)); }
    burst(664, 640, 210, t, P1, C.yelL); if (t > P1 && t < P1 + 1.2) for (let i = 0; i < 6; i++) { const k = pr(t, P1, 1.1); spark(664 + Math.cos(i * 1.05) * 330 * k, 700 + Math.sin(i * 1.05) * 230 * k, 26 * (1 - k), C.yelL); }
    cop(966, FL + 62, 1.12, -1, t, { look: [0.7, -0.5], open: t > 0.2 && t < P1 + 0.5 ? 0.45 + 0.45 * Math.sin(t * 17) : 0, w: 1.9 - 0.6 * hi, air: jump * 0.5, down: 0.25 });
  }

  // ---------- 1b. and he likes your fingerprints ----------
  function glass(t) {
    const a = w1("vo01", 6), P = w1("vo01", 10), k = pr(t, a - 0.2, 0.7, E.back), R = 214 + 16 * hit(t, P, 0.5), x = lerp(150, 372, k), y = 742 + 10 * Math.sin(t * 2.4);
    back(["#0E6E8C", "#8FE8E0"], 720); for (let i = 0; i < 9; i++) fprint(120 + 118 * i, 560 + 300 * rnd(i + 2), 70 + 40 * rnd(i), "rgba(14,80,110,.22)", { r: i }); ground("#12506E"); tips(t, { n: hit(t, P, 0.8), joy: t > P + 0.4 ? 1 : 0 });
    stn(808, FL + 40, t, { s: 0.79, lean: -0.1 + 0.02 * Math.sin(t * 4), look: [-0.95, 0.3], shock: 0.25 + 0.5 * hit(t, P, 0.8), tw: 0.22 * Math.sin(t * 9) * (t > a + 0.4 ? 1 : 0), open: 0.25, cap: 1, name: 1 });
    const hand = 0.05 * Math.sin(t * 9); at2(x - 30, FL + 90, () => { rect(-46, -250, 92, 260, SKINS, [46, 46, 0, 0]); rect(-46, -250, 80, 260, SKIN, [46, 46, 0, 0]); }, { r: hand });
    const h = lens(x, y, R, 0.5, () => { tip(x, y + 60, 3.3, SKIN, t, { r: hand, o: { look: [0.8, -0.5], shock: 0.4 + 0.6 * hit(t, P, 0.8) }, open: 0.4 }); for (let i = 0; i < 3; i++) { const q = mod(t * 1.2 + i / 3, 1); g.save(); g.globalAlpha *= 0.6 * (1 - q); g.beginPath(); g.arc(x - 10, y - 52, 40 + 170 * q, 0, TAU); g.lineWidth = 9; g.strokeStyle = C.yel; g.stroke(); g.restore(); } });
    circ(h[0], h[1], 40, C.yelS); circ(h[0] - 3, h[1] - 4, 37, C.yel); [0, 1, 2].forEach((i) => circ(h[0] - 26 + i * 22, h[1] + 20, 15, C.yelS)); [[-1, 0.4], [-0.62, 0.7], [0.1, 0.3]].forEach(([u, d], i) => { const q = pr(t, P + d * 0.3, 0.3, E.back) * (1 - pr(t, P + 0.9, 0.2)); spark(x + Math.cos(u * 2.2 - 1.2) * (R + 60), y + Math.sin(u * 2.2 - 1.2) * (R + 40), 34 * q, C.yelL); });
  }

  // ---------- 2. his name was Conlay. He ran the police here ----------
  function chief(t) {
    const N = w1("vo02", 3), P = w1("vo02", 7), Y = w1("vo02", 11), dn = pr(t, Y - 0.12, 0.16, E.in), up = pr(t, Y + 0.62, 0.22, E.back), d = dn * (1 - up);
    back(["#C4622D", "#FFE3A0"], 680); clouds(t, "rgba(255,250,230,.5)");
    // an old office with arches
    at2(540, FL + 4, () => { rect(-430, -300, 860, 304, "#F3DDB2", 8); rect(-456, -324, 912, 34, "#FFF6E3", 8); poly([[-440, -322], [440, -322], [330, -424], [-330, -424]], "#B5503A"); rect(-120, -396, 240, 76, "#FFF6E3", 8); poly([[-140, -392], [140, -392], [0, -462]], "#C9614A"); for (let i = 0; i < 6; i++) { const x = -350 + i * 140; g.beginPath(); g.moveTo(x - 46, 0); g.lineTo(x - 46, -170); g.quadraticCurveTo(x, -262, x + 46, -170); g.lineTo(x + 46, 0); g.closePath(); fill("#C98A5A"); g.beginPath(); g.moveTo(x - 34, 0); g.lineTo(x - 34, -166); g.quadraticCurveTo(x, -240, x + 46, -166); g.lineTo(x + 46, 0); g.closePath(); fill("#8A4A3A"); } });
    [[40, 0.98, 0], [1034, 1.08, 2]].forEach(([x, s, sd]) => palm(x, FL + 14, s, t, sd)); ground("#A8552E", "rgba(255,240,200,.35)"); cadets(t, { salute: t > P ? 1 : 0, n: hit(t, Y, 0.7), joy: 0 });
    const sal = pr(t, P - 0.05, 0.22, E.back), sq = 0.05 * hit(t, Y, 0.4);
    ell(520, FL + 74, 190, 16, "rgba(60,20,20,.35)"); cop(520, FL + 70, 2.3, 1, t, { look: [0.7, -0.1], w: 1.9, sal, open: t > w1("vo02", 0) && t < Y ? 0.35 + 0.35 * Math.sin(t * 15) : d > 0.5 ? 0.7 : 0, down: d, cr: -0.12 * hit(t, P, 0.4), sq, shock: 0 });
    const k = pr(t, N - 0.06, 0.32, E.back); if (k > 0) plate(538, FL + 58, 1.12, k); burst(538, FL + 50, 190, t, N, "#FFFBE6", 14);
    // calendar pages blow away behind him, backwards
    const cal = t - w1("vo02", 9); if (cal > -0.1) for (let i = 0; i < 12; i++) { const q = clamp((cal - i * 0.05) / 1.2); if (q <= 0 || q >= 1) continue; at2(1120 - 1240 * q, 660 + 90 * Math.sin(q * 5 + i) + 12 * (i % 5), () => { rect(-34, -38, 68, 80, C.cream, 8); rect(-34, -38, 68, 22, C.coral, [8, 8, 0, 0]); rect(-20, -4, 40, 9, "#CFC9EE", 4); rect(-20, 14, 28, 9, "#CFC9EE", 4); }, { r: q * 7 + i, s: 0.9 }); }
  }

  // ---------- 3. to London, with a suitcase full of ink pads ----------
  function voyage(t) {
    const a = w1("vo03", 0), L = w1("vo03", 6), P = w1("vo03", 12), k = (t - a + 0.4) / 5, x = lerp(250, 520, E.io(clamp(k))), y = FL + 6 + 26 * Math.sin(t * 2.1), r = 0.13 * Math.sin(t * 2.1 + 0.9), far = pr(t, L - 0.2, 0.5, E.back);
    back(["#23306E", "#C9D3F5"], 700); clouds(t * 2, "rgba(255,255,255,.35)"); if (far > 0) { g.save(); g.translate(0, 330 * (1 - far)); clip(() => { g.beginPath(); g.rect(-20, -20, W + 40, FL + 40 - 330 * (1 - far)); }, () => at2(300, FL + 26, () => london(0, "#4E5C9A", "#2F3A72", t, 0.8), { s: 0.86 })); g.restore(); }
    for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(-40, H); for (let q = 0; q <= 40; q++) g.lineTo(-40 + q * 30, FL - 20 + i * 26 + 30 * Math.sin(q * 0.42 + t * (1.9 + i * 0.4) + i * 2)); g.lineTo(W + 80, H); g.closePath(); fill(i ? "#3E9AD0" : "#5DB6E4"); }
    at2(x, y, () => {
      smoke(-70, -230, t, 5, 190, "rgba(240,240,255,.8)", 0.9); rect(-100, -232, 60, 120, C.coral, 8); rect(-100, -232, 60, 30, C.ink, 8); rect(-150, -126, 200, 70, C.cream, 12); rect(-150, -126, 200, 16, "#C9C3EE", 8); [-116, -62, -8].forEach((q) => circ(q, -88, 15, C.navyL)); line([[96, -60], [96, -210]], WOODD, 10); poly([[100, -208], [164 + 8 * Math.sin(t * 9), -188], [100, -166]], C.yel);
      cop(74, -58, 0.98, 1, t, { look: [0.9, t > P ? 0.6 : -0.1], legs: true, w: t > P ? -0.9 : 1.6 + 0.4 * Math.sin(t * 6), shock: 0.7 * hit(t, P, 1), down: 0.3 + 0.3 * Math.sin(t * 2.1), open: t > P ? 0.6 : 0.1 });
      const o = pr(t, P - 0.05, 0.25, E.back); case_(-194, -58, 0.82, -0.05, o);
      g.beginPath(); g.moveTo(-272, -72); g.quadraticCurveTo(-250, 64, -160, 66); g.lineTo(150, 66); g.quadraticCurveTo(238, 40, 268, -92); g.quadraticCurveTo(130, -44, -272, -72); fill("#1D2768"); g.beginPath(); g.moveTo(-262, -10); g.quadraticCurveTo(-236, 64, -160, 66); g.lineTo(150, 66); g.quadraticCurveTo(212, 48, 244, -20); g.quadraticCurveTo(0, 8, -262, -10); fill(C.coralS); line([[-268, -68], [-60, -52], [120, -56], [258, -86]], C.cream, 10); eye(196, -46, 16, { look: [0.8, -0.2], shock: 0.4 * hit(t, P, 0.8), lid: 0, blink: blinkAt(t, 1) }, "#1D2768"); smile(224, -22, 12, 1, 5);
      if (t > P - 0.05) for (let i = 0; i < 9; i++) { const q = clamp((t - P - i * 0.045) / 1.05); if (q <= 0 || q >= 1) continue; const X = -194 + (i - 4) * 62 * q, Y = -110 - 330 * q + 330 * q * q; i % 3 ? card(X, Y, 0.42, { r: q * 5 + i }) : pad(X, Y, 0.62, q * 4 + i); }
    }, { r });
    sea(t, hit(t, P, 0.8)); g.beginPath(); g.moveTo(-40, FL + 170); for (let q = 0; q <= 40; q++) g.lineTo(-40 + q * 30, FL + 52 + 22 * Math.sin(q * 0.5 + t * 2.7)); g.lineTo(W + 80, FL + 170); g.closePath(); g.save(); g.globalAlpha *= 0.6; fill("#7FD8FF"); g.restore();
  }

  // ---------- 4. he learned it. Then he said: I can do better ----------
  const TEAL = ["#4B63B8", "#4157A8", "#566FC8"];
  function better(t) {
    const A = w1("vo04", 1), O = w1("vo04", 3), B = w1("vo04", 9), D = w1("vo04", 6) - 0.1;
    back(["#1B2560", "#6C86E8"], 700); wall(TEAL, "#1F2C70", 496, 4); ground("#33211A"); cabinet(t, { n: hit(t, D, 1.2), joy: t > B ? 1 : 0, pal: TEAL, bg: "#1B2560", pull: (q) => 0.9 * hit(t, D + q * 0.03, 1.6) });
    // a ladder on wheels
    at2(772, FL + 40, () => { [-44, 44].forEach((q) => line([[q, 0], [q, -520]], WOODD, 15)); for (let i = 0; i < 9; i++) line([[-40, -40 - i * 56], [40, -40 - i * 56]], WOOD[0], 13); }, { r: 0.05 });
    // the pile grows, then he comes up out of it
    const rise = pr(t, B - 0.3, 0.35, E.back), pile = pr(t, D + 0.15, 0.9, E.out), X = 440;
    if (t < D + 0.35) cop(X, FL + 62, 1.7, 1, t, { look: [0.7, -0.8], w: t > A ? -0.3 + 0.2 * Math.sin(t * 14) : 1.6, shock: 0.9 * pr(t, D - 0.05, 0.2), open: t > D ? 0.9 : 0.2, down: 0 });
    const pr0 = pr(t, D - 0.15, 0.25, E.back); if (pr0 > 0) { rect(X - 40, 548, 220, 118, "#141C4C", 10); rect(X - 40, 572 + 30 * pr0, 220, 112, TEAL[2], 12); rect(X + 34, 620 + 30 * pr0, 72, 16, C.yel, 6); }
    const him = () => cop(X, FL + 62 - 150 * rise + 60, 1.7, 1, t, { legs: false, look: [0.5, -0.4], w: -1.15 + 0.1 * Math.sin(t * 16), open: t < fin("vo04") ? 0.5 + 0.4 * Math.sin(t * 18) : 0.2, down: 0.1, air: 0 });
    const N = [...Array(46).keys()], front = (i) => rnd(i + 30) < 0.5; [N.filter((i) => !front(i)), 0, N.filter(front)].forEach((l) => { if (!l) { if (rise > 0) him(); return; } l.forEach((i) => { const px = X + 40 + 700 * (rnd(i + 1) - 0.5) * (0.55 + 0.45 * rnd(i + 60)), hh = 230 * (1 - Math.abs(px - X - 40) / 420), py = FL + 60 - Math.max(0, hh) * rnd(i + 30), t0 = D + 0.02 * i, q = clamp((t - t0) / 0.42); if (q <= 0) return; card(lerp(X + 70, px, q), lerp(600, py, q * q), 0.56, { r: lerp(rnd(i) * 9, (rnd(i + 5) - 0.5) * 2.2, q), c: i % 4 ? "#FFFDF6" : "#FFE9A8", p: i % 3 ? PRINT : C.coralS }); }); });
    const bl = pr(t, B - 0.12, 0.3, E.back); if (bl > 0) at2(796, 640, () => { glow(0, 0, 210, "#FFE08A", 0.8); circ(0, 0, 66, C.yel); circ(-10, -8, 50, C.yelL); rect(-26, 54, 52, 38, "#8C86C9", 8); line([[-18, 6], [0, -16], [18, 6]], C.yelS, 8); face(22, -8, 13, 24, t, C.yelS, { joy: 1 }); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + t; line([[Math.cos(a) * 92, Math.sin(a) * 92], [Math.cos(a) * 118, Math.sin(a) * 118]], C.yelL, 12); } }, { s: bl });
  }

  // ---------- 5. London said: no, thank you ----------
  function nope(t) {
    const N = w1("vo05", 2), k = pr(t, N - 0.16, 0.16, E.in), lift = pr(t, N + 0.22, 0.35, E.io), sh = 9 * hit(t, N, 0.45) * Math.sin(t * 90);
    g.save(); g.translate(sh, 0); back(["#3A4A86", "#C3CEF2"], 640); london(FL, "#5E6FAE", "#3A4A86", t, 0.82); clouds(t * 1.5, "rgba(230,236,255,.5)", 6, 560, 90); ground("#33407A"); pigeons(t, { no: t > N ? 1 : 0 });
    // his idea, on one big sheet
    at2(486, 716, () => { rect(-310, -176, 620, 366, "rgba(16,8,48,.35)", 20); rect(-310, -186, 620, 366, "#FFFDF6", 20); [-190, 0, 190].forEach((q, i) => { fprint(q, -60, 72, [PRINT, "#22809E", "#8E4FB8"][i]); rect(q - 60, 40, 120, 14, "#CFC9EE", 7); rect(q - 60, 66, 84, 14, "#CFC9EE", 7); });
      if (t > N) at2(0, 6, () => { box(-286, -74, 572, 148, 22); g.lineWidth = 15; g.strokeStyle = "#E0283F"; g.stroke(); g.save(); g.globalAlpha *= 0.9; text("NO, THANK YOU", 0, 25, 70, "#E0283F"); g.restore(); }, { r: -0.13, s: 1 + 0.08 * hit(t, N, 0.25) });
    }, { r: 0.02 + 0.03 * hit(t, N, 0.4) * Math.sin(t * 50) });
    // the stamp comes down and goes up again
    at2(486, lerp(lerp(400, 690, k), 280, lift), () => { rect(-250, -34, 500, 60, "#7A2E1A", 14); rect(-250, -38, 500, 48, WOOD[0], 14); rect(-44, -190, 88, 160, WOODD, 18); rect(-44, -190, 70, 160, WOOD[1], 18); circ(0, -206, 62, WOODD); circ(-6, -212, 55, WOOD[2]); }, { r: -0.13, a: 1 - pr(t, N + 0.42, 0.16) });
    burst(486, 716, 330, t, N, C.coralL, 14);
    bird("goose", 884, FL + 66, { t, s: 1.4, f: -1, look: [0.6, 0], w: t > N - 0.25 ? 0.2 : 1.9, open: t > w1("vo05", 0) ? 0.35 + 0.35 * Math.sin(t * 14) : 0, lid: 0.35, rot: 0.03 * Math.sin(t * 12) * (t > N ? 1 : 0) }); bowler(884, FL + 66, 1.4, -1, 0.03 * Math.sin(t * 12) * (t > N ? 1 : 0));
    cop(134, FL + 66, 1.16, 1, t, { look: [0.8, -0.4], down: 0.2 + 0.5 * pr(t, N, 0.3), w: 1.9, open: t > N ? 0.6 * (1 - pr(t, N + 0.5, 0.2)) : 0, sq: 0.07 * hit(t, N, 0.5), shock: 0.8 * hit(t, N, 1) }); g.restore();
  }

  // ---------- 5b. so he went home, and tried it here ----------
  function home(t) {
    const a = w1("vo05", 5), Hm = w1("vo05", 8), T1 = w1("vo05", 10), Hr = w1("vo05", 12), k = pr(t, a - 0.3, Hr - a + 0.2, E.io), x = lerp(-200, 520, k), y = lerp(620, FL + 58, E.in(clamp(k))), air = k < 0.98;
    back(["#0F8F8A", "#FFF0A8"], 640); circ(830, 640, 104, "#FFE08A"); glow(830, 640, 260, "#FFE08A", 0.7); clouds(t, "rgba(255,255,255,.65)"); g.beginPath(); g.moveTo(-20, FL + 10); g.quadraticCurveTo(200, 700, 460, FL - 60); g.quadraticCurveTo(740, 740, 1100, FL + 10); g.closePath(); fill("#1F9E72"); [[60, 1.1, 0], [980, 1.2, 2], [860, 0.86, 4]].forEach(([X, s, sd]) => palm(X, FL + 12, s, t, sd)); hut(250, FL + 8, t, 0.86, "#FFC93C", { joy: 1 }); hut(716, FL + 8, t, 0.72, "#FF9CC8", { joy: 1 });
    ground("#2F9A6B"); cadets(t, { salute: 0, joy: 1, n: 0 });
    const land = hit(t, Hr, 0.4); case_(x - 118, (air ? y - 20 : FL + 60) + 0, 0.86, air ? 0.25 + 0.1 * Math.sin(t * 9) : 0, pr(t, Hr + 0.05, 0.25, E.back));
    cop(x, y, 1.62, 1, t, { legs: !air, w: air ? 1.1 + 1.0 * Math.sin(t * 17) : -0.95 + 0.1 * Math.sin(t * 12), rot: air ? 0.16 : 0, look: [0.8, 0.2], open: 0.4 + 0.3 * Math.sin(t * 14), down: 0.05, sq: 0.1 * land });
    if (t > Hr) for (let i = 0; i < 8; i++) { const q = clamp((t - Hr - i * 0.03) / 0.9); if (q > 0 && q < 1) card(x - 118 + (i - 3.5) * 92 * q, FL - 30 - 420 * q + 330 * q * q, 0.5, { r: q * 4 + i }); } burst(x, FL + 40, 150, t, Hr);
    if (air && t > a) [0, 1, 2].forEach((i) => line([[x - 230 - i * 20, y - 150 + i * 60], [x - 330 - i * 30, y - 156 + i * 60]], "rgba(255,255,255,.7)", 9));
  }

  // ---------- 6. and it worked, for about forty years ----------
  const GRN = ["#C9793F", "#B96A34", "#D58A4C"];
  function worked(t) {
    const K = w1("vo06", 2), S0 = w1("vo06", 6), Y0 = w1("vo06", 10), Y1 = w1("vo06", 12), b = clamp((t - Y0 + 0.1) / (Y1 - Y0 + 0.2));
    back(["#5A2BB8", "#FFC98A"], 700); wall(GRN, "#7A3B22", 496, 4); ground("#4E2A17"); cabinet(t, { joy: t > K ? 1 : 0, pal: GRN, bg: "#5A2E17", pull: (q) => 0.9 * hit(t, S0 + 0.12 * (q % 5) + 0.05 * Math.floor(q / 5), 0.7) });
    const n = Math.round(lerp(0, 40, b)), X = 270; cop(X, FL + 66, 1.86, 1, t, { look: [0.9, -0.3], w: t > K - 0.1 ? -0.15 + 0.1 * Math.sin(t * 12) : 1.4, beard: t > Y0 - 0.1 ? 0.15 + 0.85 * b : 0, lid: 0.35 * b, open: t > Y1 ? 0.4 : 0.15, down: 0.1 + 0.3 * b, sq: 0.05 * hit(t, K, 0.4) });
    // two cards that are the same: found it
    const g0 = pr(t, w1("vo06", 0) - 0.05, 0.3, E.back), j = pr(t, K - 0.12, 0.22, E.io), ck = pr(t, K, 0.3, E.back);
    const ST = 0.46, m = clamp(Math.floor((t - S0 + 0.1) / ST) + 1, 0, 6), tm = m ? S0 - 0.1 + (m - 1) * ST : -9, gap = m ? 1 - pr(t, tm + 0.08, 0.16, E.io) : 0, hue = ["#3B3F9E", "#22809E", "#D93A55", "#8E4FB8", "#2E8B4A", "#C7651A", "#3B3F9E"][m], turn = (m % 2 ? 1 : -1) * 0.02;
    if (m && t < tm + 0.3) { const q = pr(t, tm, 0.3, E.in); at2(746 + 60 * q, 760 + 420 * q, () => { card(-90, 0, 2.05, { r: -0.07, p: "#8C86C9" }); card(90, 12, 2.05, { r: 0.08, c: "#FFE9A8", p: "#8C86C9" }); }, { r: 0.5 * q, a: 1 - q }); }
    at2(lerp(600, 656, j) - 110 * gap, 760 - 60 * gap, () => card(0, 0, 2.05, { r: -0.07 + turn - 0.2 * gap, p: hue }), { s: g0 }); at2(lerp(930, 836, j) + 110 * gap, 772 - 60 * gap, () => card(0, 0, 2.05, { r: 0.08 + turn + 0.2 * gap, c: "#FFE9A8", p: hue }), { s: g0 }); burst(746, 760, 230, t, K, "#FFFBE6", 14); if (m) burst(746, 760, 210, t, tm + 0.2, "#FFFBE6", 10); if (ck > 0) badge(748, 912, 66, true, (m ? pr(t, tm + 0.18, 0.2, E.back) : ck) * (1 + 0.06 * Math.sin(t * 8)));
    // the years
    const yk = pr(t, Y0 - 0.1, 0.28, E.back); if (yk > 0) at2(884, 596, () => { star(0, 0, 118, C.coral, 0.08 * Math.sin(t * 5), 0.62); text(String(n), 0, 30, 88, "#FFF", { sh: C.coralS }); }, { s: yk * (1 + 0.14 * hit(t, Y1 - 0.02, 0.4)) });
  }

  // ---------- 7. a man, a road, a station ----------
  function road(t) {
    const R = w1("vo07", 3), G = w1("vo07", 12), ST = w1("vo07", 17), X = [196, 530, 868], Y = [FL - 176, FL - 306, FL - 6];
    back(["#1B6FB8", "#FFE3A0"], 660); clouds(t, "rgba(255,255,255,.6)"); skyline("rgba(20,60,130,.4)", FL, 1.0); ground("#3B8F5A"); rect(-20, FL + 34, W + 40, 60, "#3A4080"); for (let i = 0; i < 9; i++) rect(mod(i * 140 - t * 80, 1260) - 100, FL + 60, 74, 9, C.cream, 4); traffic(t, { joy: t > ST ? 1 : 0 });
    // his desk
    at2(X[0], FL + 24, () => { rect(-150, -126, 300, 30, WOODD, 8); rect(-150, -132, 300, 28, WOOD[2], 8); [-132, 92].forEach((q) => rect(q, -104, 40, 104, WOODD, 6)); rect(-96, -104, 192, 70, WOOD[1], 4); cap(-84, -140, 0.66, { r: -0.08 + 0.02 * Math.sin(t * 3) }); card(104, -182, 0.42, { r: 0.12 }); });
    // the road sign
    const sg = pr(t, w1("vo07", 0) + 0.05, 0.35, E.back); at2(X[1], FL + 30, () => { rect(-11, -330, 22, 330, "#6A6FA8", 6); rect(-11, -330, 12, 330, "#9AA0D8", 6); circ(0, -336, 15, C.yel); rect(-150, -302, 300, 26, "#22809E", 8); text("JALAN", 0, -281, 26, "#FFF"); }, { sy: sg, sx: 1 });
    stn(X[2], FL + 26, t, { s: 0.6, name: 0, joy: t > ST ? 1 : 0, look: [-0.9, -0.2], capy: -40 * hit(t, ST, 0.5), sq: 0.07 * hit(t, ST - 0.1, 0.4), tw: 0.25 * hit(t, ST, 0.6), shock: t > G && t < ST ? 0.4 : 0 });
    const YR = w1("vo07", 9), yk = pr(t, w1("vo07", 7) - 0.05, 0.3, E.back) * (1 - pr(t, w1("vo08", 0) - 0.6, 0.15)); if (yk > 0) tag(String(Math.round(lerp(1924, 2023, pr(t, w1("vo07", 7), YR + 0.75 - w1("vo07", 7), E.io)))), 868, 570, 74, C.coral, "#FFF", { s: yk * (1 + 0.16 * hit(t, YR + 0.78, 0.4)) });
    if (t > w1("vo07", 7)) { const cut = pr(t, ST, 0.4, E.in), on = pr(t, YR + 0.1, 0.4, E.back); [-1, 1].forEach((q) => at2(X[2] + q * 190, FL - 40, () => { rect(q > 0 ? -190 * on : 0, -14, 190 * on, 28, C.coral); rect(q > 0 ? -190 * on : 0, 4, 190 * on, 10, C.coralS); }, { r: q * -1.35 * cut })); if (!cut && on > 0) at2(X[2], FL - 40, () => { ell(-34, -8, 34, 20, C.coral, 0.35); ell(34, -8, 34, 20, C.coral, -0.35); circ(0, -2, 15, C.coralS); }, { s: on }); }
    if (t > ST) for (let i = 0; i < 22; i++) { const q = clamp((t - ST - 0.01 * i) / 1.1); if (q > 0 && q < 1) at2(X[2] + (rnd(i) - 0.5) * 560 * E.out(q), FL - 120 - 420 * rnd(i + 9) * E.out(q) + 380 * q * q, () => rect(-9, -5, 18, 10, NC[i % 5], 3), { r: q * 9 + i, a: Math.min(1, 4 * (1 - q)) }); }
    const s0 = 0.72, fly = (a, i, d) => { const q = pr(t, a, d, E.io), P = [[X[0] + 4, FL - 44], [X[1], FL - 238], [X[2], FL - 88]]; return [lerp(P[i][0], P[i + 1][0], q), lerp(P[i][1], P[i + 1][1], q) - 170 * Math.sin(Math.PI * q), 1 + 0.35 * Math.sin(Math.PI * q)]; };
    plate(X[0] + 4, FL - 44, s0 * pr(t, w1("vo07", 0) - 0.15, 0.3, E.back)); if (t > R - 0.25) { const [x, y, s] = fly(R - 0.25, 0, 0.45); plate(x, y, 0.94 * s); } if (t > G - 0.12) { const [x, y, s] = fly(G - 0.12, 1, 0.55); plate(x, y, 0.62 * s); }
    burst(X[1], FL - 238, 180, t, R + 0.2); burst(X[2], FL - 88, 170, t, G + 0.43);
    const h = t > G - 0.2 ? pr(t, G - 0.2, 0.55, E.io) : 0; cop(lerp(356, 618, h), FL + 66 - 170 * Math.sin(Math.PI * h), 0.96, 1, t, { look: [0.6, -0.9], w: 1.4 + 0.7 * Math.sin(t * 13), open: 0.5 + 0.4 * Math.sin(t * 13), down: 0.1 });
  }

  // ---------- 8. mind your fingers ----------
  function mind(t) {
    const TP = w1("vo08", 4), M = w1("vo08", 8), FG = w1("vo08", 10), hid = pr(t, FG - 0.12, 0.2, E.io);
    back(["#8E2A7A", "#FFC98A"], 700); clouds(t, "rgba(255,246,227,.35)"); skyline("rgba(80,15,80,.4)"); ground("#4A1E5E"); kuih(t, { n: hit(t, M, 0.9), joy: t > FG ? 1 : 0 });
    stn(744, FL + 4, t, { s: 0.745, lean: -0.07 * pr(t, M - 0.2, 0.3, E.back), look: t > FG ? [-0.95, 0.35] : [-0.75, 0.9], shock: t > M - 0.05 ? 0.55 : 0, capy: -50 * hit(t, M, 0.45), tw: 0.3 * hit(t, M, 0.5), open: t > M ? 0.3 : 0, lid: t > FG + 0.1 ? 0.3 : 0.05 });
    // the gate, big, with a green print on it
    gate(420, FL + 66, 1.36, t, { ok: t > TP + 0.05 && t < M, look: [-0.6, -0.5], shock: t > M - 0.05 ? 0.7 : 0 }); const pk = pr(t, TP + 0.02, 0.12, E.back); if (pk > 0) { fprint(410, FL - 171, 44, "#6DB33A", { r: 0.2, k: pk, lw: 0.11 }); [0, 1, 2].forEach((i) => { const q = pr(t, TP + 0.2 + i * 0.12, 0.7, E.in); line([[388 + i * 22, FL - 140], [388 + i * 22, FL - 140 + (26 + 14 * i) * q]], "#6DB33A", 9); }); }
    const tap = pr(t, TP - 0.22, 0.2, E.in) * (1 - pr(t, TP + 0.18, 0.25)), ond = (s) => { if (s < 0.4) return; circ(84, 0, 25 * s, "#4E8E2C"); circ(82, -2, 21 * s, "#6DB33A"); for (let i = 0; i < 7; i++) line([[74 + i * 3, -10 + (i % 3) * 8], [80 + i * 3, -8 + (i % 3) * 8]], "#F3FBE6", 4); };
    pax(168, FL + 70, t, { s: 1.36, look: t > M ? [0.9, -0.7] : [0.7, -0.1], shock: t > M && t < FG ? 0.7 : 0, joy: 0, open: t > M && t < FG ? 0.6 : 0, mouth: 1, arm: t > FG - 0.12 ? lerp(-0.2, 1.9, hid) : lerp(-0.75, -0.1, tap) + 0.03 * Math.sin(t * 7), arm2: 1.2, held: () => ond(1 - hid) });
    if (t > FG + 0.05) [0, 1, 2].forEach((i) => { const q = mod(t * 1.3 + i / 3, 1); drop(236 + 16 * i, 690 + 70 * q, 0.8 * (1 - q)); });
    if (t > M - 0.05) { const h = lens(556 - 40 * pr(t, M, 0.3), 720, 78, -0.05, () => fprint(516, 726, 56, "#6DB33A", { lw: 0.1 })); circ(h[0], h[1], 22, C.yel); }
    cop(980, FL + 66, 1.06, -1, t, { look: [0.8, -0.2], down: 0.2, open: t > M ? 0.6 : 0, w: t > M ? -0.6 : 1.9, shock: 0.5 * hit(t, M, 0.9) });
  }

  // ---------- 9. a wink, and the glass comes up again ----------
  function bye(t) { const a = w1("vo09", 0), b = fin("vo09"), wk = (x, d) => clamp(Math.min((t - x) / 0.12, (x + d - t) / 0.12)); counter(t, -20, Math.max(wk(a + 0.3, 0.8), wk(b - 0.35, 0.5)), pr(t, w1("vo09", 2) + 0.1, 0.7, E.back)); }

  // ---------- the call to action (senanghomes, as a button) and the titles ----------
  function button(t) {
    const f = at("vo09", 0), n = at("vo09", 1), m = at("vo09", 2), tap = fin("vo09") + 0.04, gone = 1 - pr(t, fin("vo09") + 0.36, 0.2, E.in), k = pr(t, f - 0.05, 0.4, E.back) * gone, p1 = hit(t, tap, 0.35); if (k <= 0) return;
    at2(540, 341, () => { rect(-352, -62, 704, 142, "#8E2340", 44); at2(0, 12 * p1, () => { rect(-352, -74, 704, 138, C.coral, 44); rect(-328, -65, 656, 18, "rgba(255,255,255,.22)", 9); text("Follow senanghomes", 0, 20, 66, "#FFF", { sh: C.coralS }); }); }, { s: 0.88 * k * (1 + 0.04 * hit(t, n, 0.4)) });
    const q = pr(t, m - 0.05, 0.35, E.back) * gone; if (q > 0) at2(540, 440, () => text("for more information like this", 0, 12, 42, C.cream, { sh: C.ink }), { s: q });
  }
  function heads(t) {
    const fit = (s, z) => { g.font = `800 ${z}px Outfit`; return Math.min(z, (z * 860) / g.measureText(s).width); }, one = (a, b, s, size, c, sub, sc, { ss = 50, sa = a } = {}) => { if (b < 90) b -= 0.05; if (t < a - 0.05 || t >= b) return; size = fit(s, size); if (sub) ss = fit(sub, ss); const k = a <= 0 ? 1 : pr(t, a - 0.05, 0.3, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in), u = a <= 0 ? 1 : pr(t, sa - 0.05, 0.3, E.back); at2(520, 330, () => text(s, 0, 28, size, c, { sh: C.ink }), { s: k * o }); if (sub && u > 0) at2(520, 446, () => text(sub, 0, 14, ss, sc, { sh: C.ink }), { s: u * o }); };
    const w = (v, i) => at(v, i) - 0.02, A = C.cream, Y = C.yel, T1 = ["THIS MRT STATION", 104, A, "IS A POLICEMAN", Y, { ss: 116 }];
    if (t > F - 1.2) return one(F - 1.12, 99, ...T1);
    one(0, w("vo01", 6) - 0.02, ...T1); one(w("vo01", 6), w("vo02", 0) - 0.2, "HE LIKES YOUR", 108, A, "FINGERPRINTS", Y, { ss: 122, sa: w("vo01", 10) });
    one(w("vo02", 0), w("vo02", 4) - 0.04, "HIS NAME WAS", 108, A, "CONLAY", Y, { ss: 120, sa: w("vo02", 3) }); one(w("vo02", 4), w("vo03", 0) - 0.2, "POLICE CHIEF", 112, A, "ABOUT 100 YEARS AGO", Y, { ss: 104, sa: w("vo02", 9) });
    one(w("vo03", 0), w("vo03", 7) - 0.04, "1904: OFF TO", 108, A, "SCOTLAND YARD", Y, { ss: 116, sa: w("vo03", 3) }); one(w("vo03", 7), w("vo04", 0) - 0.2, "TO LEARN TO SORT", 104, A, "FINGERPRINTS", Y, { ss: 122, sa: w("vo03", 12) });
    one(w("vo04", 0), w("vo04", 3) - 0.02, "HE", 112, A, "LEARNED IT", Y, { ss: 122, sa: w("vo04", 1) }); one(w("vo04", 3), w("vo05", 0) - 0.2, "\u201CI CAN", 116, A, "DO BETTER\u201D", Y, { ss: 124, sa: w("vo04", 8) });
    one(w("vo05", 0), w("vo05", 5) - 0.04, "LONDON:", 116, A, "NO, THANK YOU", "#FF8A7D", { ss: 116, sa: w("vo05", 2) }); one(w("vo05", 5), w("vo06", 0) - 0.2, "SO HE TRIED IT", 108, A, "HERE", Y, { ss: 120, sa: w("vo05", 12) });
    one(w("vo06", 0), w("vo06", 3) - 0.04, "AND IT", 112, A, "WORKED", Y, { ss: 120, sa: w("vo06", 2) }); one(w("vo06", 3), w("vo07", 0) - 0.2, "HIS WAY,", 112, A, "FOR ABOUT 40 YEARS", Y, { ss: 100, sa: w("vo06", 10) });
    one(w("vo07", 0), w("vo07", 7) - 0.04, "A MAN.", 116, A, "A ROAD.", Y, { ss: 120, sa: w("vo07", 3) }); one(w("vo07", 7), w("vo08", 0) - 0.2, "A MAN. A ROAD.", 108, A, "A STATION.", Y, { ss: 120, sa: w("vo07", 17) });
    one(w("vo08", 0), w("vo08", 8) - 0.04, "TAP IN", 112, A, "AT CONLAY?", Y, { ss: 120, sa: w("vo08", 6) }); one(w("vo08", 8), w("vo09", 0) - 0.3, "MIND YOUR", 112, A, "FINGERS", Y, { ss: 120, sa: w("vo08", 10) });
  }
  const NOTES = [
    [0.25, w1("vo01", 6) - 0.1, ["Conlay MRT station, Kuala Lumpur."]],
    [w1("vo01", 6) + 0.2, w1("vo02", 0) - 0.4, ["The gate only reads your card, of course."]],
    [w1("vo02", 0) + 0.1, w1("vo03", 0) - 0.4, ["William Lance Conlay, Commissioner of Police,", "Federated Malay States. Sources differ on the years."]],
    [w1("vo03", 0) + 0.1, w1("vo04", 0) - 0.4, ["He was sent to study the system London used."]],
    [w1("vo04", 0) + 0.1, w1("vo05", 0) - 0.4, ["Story as told in The Police Journal, 1949."]],
    [w1("vo05", 0) + 0.1, w1("vo06", 0) - 0.4, ["London kept its own system. His was tried in Malaya."]],
    [w1("vo06", 0) + 0.1, w1("vo07", 0) - 0.4, ["The registry in Kuala Lumpur used it for about 42 years,", "as reported around 1950."]],
    [w1("vo07", 0) + 0.1, w1("vo08", 0) - 0.4, ["Jalan Conlay. The MRT station opened", "on 16 March 2023."]],
    [w1("vo08", 0) + 0.1, w1("vo09", 0) - 0.5, ["The gate reads your card, not your fingers."]],
  ];
  function small(t) { NOTES.forEach(([a, b, ls]) => { if (t < a || t > b + 0.1) return; g.save(); g.globalAlpha *= pr(t, a, 0.25) * (1 - pr(t, b, 0.1)); rect(180, 1174, 720, 20 + ls.length * 32, "rgba(20,10,56,.95)", 16); ls.forEach((s, i) => text(s, 540, 1207 + i * 32, 27, C.cream, { sh: "rgba(10,2,40,.75)", d: 2 })); g.restore(); }); }

  // ---------- order: every new scene opens as a growing circle ----------
  function draw(t) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; let i = S.length - 1; while (i > 0 && t < S[i][0]) i--;
    const [a, x, y, fn] = S[i], k = i ? (t - a) / IRIS : 1;
    if (k < 1) { g.save(); S[i - 1][3](t); g.restore(); const r = 1500 * E.in(clamp(k)) + 30 * Math.min(1, k * 8); circ(x, y, r + 34 * (1 - k), C.yel); g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); fn(t); g.restore(); } else { g.save(); fn(t); g.restore(); }
    heads(t); small(t); button(t);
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
