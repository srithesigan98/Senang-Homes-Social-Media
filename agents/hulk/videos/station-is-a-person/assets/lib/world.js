// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best and the reels after it.
// A station is a person: the station with a songkok -> level seven of a car park -> a boat from Sumatra -> land and a village -> one name, handed on twice -> the towers -> a house labelled, taken apart, asleep -> built again on top -> look up -> loops.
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
    [-9, 540, 760, station1], [w1("vo01", 7) - 0.2, 540, 1010, climb], [w1("vo02", 0) - 0.34, 540, 760, sail], [w1("vo03", 0) - 0.32, 300, 900, village],
    [w1("vo04", 0) - 0.32, 540, 700, names], [w1("vo05", 0) - 0.32, 540, 1000, towers], [w1("vo06", 0) - 0.34, 640, 860, apart], [w1("vo07", 0) - 0.34, 540, 860, again],
    [w1("vo08", 0) - 0.36, 240, 800, lookup], [w1("vo09", 0) - 0.42, 760, 700, wave], [F - 1.55, 540, 760, (t) => station1(t - F)],
  ];
  const IRIS = 0.42;

  // ---------- things of this film ----------
  const SKIN = "#B9774A", SKINS = "#9A5E38", BLACK = "#231B3E", WOOD = ["#C9793F", "#B96A34", "#D58A4C"], WOODD = "#8A4A26", ROOF = ["#A5483A", "#8F3A31"];
  const songkok = (x, y, s, k = 1) => at2(x, y, () => { poly([[-58, 0], [-50, -58], [50, -58], [58, 0]], BLACK); ell(0, -58, 50, 10, "#3A3060"); ell(0, 0, 58, 9, BLACK); line([[-30, -48], [-36, -8]], "rgba(255,255,255,.16)", 7); }, { s: s * k });
  // people: the boy, his dad, the village head. Plain and friendly, no jokes at their cost
  const person = (x, y, t, o = {}) => { const p = { s: 1, f: 1, c: "#4CE0B3", cs: "#22B08C", sar: "#8E4FB8", h: 1, hat: 0, beard: 0, look: [0.3, 0], joy: 0, open: 0, arm: 1.2, arm2: 1.2, hop: 0, ...o };
    ell(x, y + 2, 56 * p.s, 9 * p.s, "rgba(20,10,60,.28)");
    at2(x, y - p.hop, () => {
      const H0 = 190 * p.h; [-18, 20].forEach((q) => { line([[q, -30], [q, -8]], SKINS, 14); ell(q + 6, -5, 19, 8, SKINS); });
      const body = () => { g.beginPath(); g.moveTo(-46, -24); g.quadraticCurveTo(-54, -H0 * 0.72, -26, -H0 * 0.86); g.lineTo(26, -H0 * 0.86); g.quadraticCurveTo(54, -H0 * 0.72, 46, -24); g.closePath(); };
      body(); fill(p.c); clip(body, () => { rect(-60, -H0, 34, H0, p.cs); rect(-60, -78, 120, 80, p.sar); for (let i = 0; i < 5; i++) rect(-52 + i * 24, -78, 6, 80, "rgba(255,255,255,.18)"); });
      [[-1, p.arm2], [1, p.arm]].forEach(([q, a]) => at2(q * 34, -H0 * 0.74, () => { line([[0, 0], [58, 0]], q > 0 ? p.c : p.cs, 24); circ(68, 0, 13, SKIN); }, { r: q > 0 ? a : Math.PI - a }));
      const hy = -H0 * 0.86 - 44; circ(-50, hy + 4, 11, SKINS); circ(50, hy + 4, 11, SKIN); circ(0, hy, 52, SKIN);
      face(20, hy - 2, 12, hy + 26, t, SKINS, { o: { look: p.look }, open: p.open, mouth: 1, joy: p.joy, sd: p.h });
      if (p.beard) { g.beginPath(); g.moveTo(-38, hy + 32); g.quadraticCurveTo(0, hy + 92, 38, hy + 32); g.quadraticCurveTo(0, hy + 58, -38, hy + 32); fill("#F3EEFF"); }
      if (p.hat) songkok(0, hy - 24, 0.9, p.hat); else { g.beginPath(); g.arc(0, hy, 53, Math.PI + 0.25, TAU - 0.25); g.quadraticCurveTo(10, hy - 22, -51, hy - 14); g.closePath(); fill(BLACK); }
    }, { sx: p.s * p.f, sy: p.s });
  };
  // the station: a face, a name board, a songkok
  const board = (x, y, s, k = 1, bg = C.ink) => at2(x, y, () => { rect(-206, -34, 412, 74, "rgba(20,10,56,.4)", 16); rect(-206, -40, 412, 74, C.cream, 16); rect(-197, -31, 394, 56, bg, 11); text("ABDULLAH HUKUM", 0, 14, 41, C.yel); }, { s: s * k });
  const station = (x, y, t, o = {}) => { const p = { s: 1, o: {}, open: 0, joy: 0, cap: 1, name: 1, sq: 0, c: "#4CE0B3", cs: "#22B08C", ...o };
    at2(x, y, () => {
      [-190, 150].forEach((q) => { rect(q, -150, 44, 152, C.navyS); rect(q, -150, 34, 152, C.navyL); });
      rect(-300, -172, 600, 44, C.creamS, 10); rect(-300, -178, 600, 34, C.cream, 10); for (let i = 0; i < 12; i++) rect(-290 + i * 49, -152, 26, 8, C.yel, 3);
      rect(-232, -438, 464, 262, p.cs, 34); rect(-232, -438, 442, 262, p.c, 34);
      g.beginPath(); g.moveTo(-284, -420); g.quadraticCurveTo(0, -566, 284, -420); g.quadraticCurveTo(0, -492, -284, -420); fill(C.coralS); g.beginPath(); g.moveTo(-284, -430); g.quadraticCurveTo(0, -578, 284, -430); g.quadraticCurveTo(0, -510, -284, -430); fill(C.coral);
      face(78, -356, 42, -278, t, p.cs, { o: p.o, open: p.open, joy: p.joy, sd: 0.8 }); [-1, 1].forEach((q) => ell(q * 150, -300, 26, 15, "rgba(255,94,91,.45)"));
      if (p.cap) songkok(0, -494, 1.75, p.cap); if (p.name) board(0, -206, 1, p.name);
    }, { sx: p.s * (1 + p.sq * 0.6), sy: p.s * (1 - p.sq) });
  };
  const PAX = ["#FF8A7D", "#FFC93C", "#7FA8FF", "#FF9CC8", "#B79CFF", "#4CE0B3"];
  const blob = (x, y, r, c, t, sd, o = {}) => { ell(x, y + r * 0.9, r * 1.12, r * 0.9, mix(c, C.ink, 0.25)); circ(x, y, r, c); at2(x, y, () => mood(r * 0.42, -r * 0.12, r * 0.3, r * 0.42, t, mix(c, C.ink, 0.3), { sd, joy: 0, mouth: 1, open: 0, o: { look: [0.2, -0.6] }, ...o })); };
  const train = (x, y, t, o = {}) => { const p = { s: 1, f: 1, o: {}, open: 0, joy: 0, hb: 0, ...o };
    at2(x, y, () => {
      for (let c = 1; c >= 0; c--) { const X = -c * 560; rect(X - 520, -214, 536, 188, "#C9C3EE", c ? 18 : [18, 70, 40, 18]); rect(X - 520, -222, 536, 184, "#FFFDF6", c ? 18 : [18, 90, 44, 18]); rect(X - 520, -92, 536, 24, C.coral); [0, 1, 2].forEach((i) => { rect(X - 490 + i * 122, -196, 98, 88, "#2B2F73", 14); if (!(c === 0 && i === 2 && p.hb)) clip(() => box(X - 490 + i * 122, -196, 98, 88, 14), () => blob(X - 441 + i * 122, -130, 31, PAX[(i + c * 3) % 6], t, i + c, { joy: p.joy })); }); [-430, -110].forEach((q) => { circ(X + q, -26, 26, C.ink); circ(X + q, -26, 11, "#8C86C9"); }); }
      at2(-78, -138, () => face(30, -22, 21, 26, t, "#C9C3EE", { o: { look: [0.7, 0], ...p.o }, open: p.open, joy: p.joy, sd: 2 }));
    }, { sx: p.s * p.f, sy: p.s });
  };
  // a car, seen from the front: headlights are eyes
  const car = (x, y, t, o = {}) => { const p = { s: 1, c: C.coral, o: {}, joy: 0, zz: 0, hop: 0, beam: 0, sd: 0, ...o };
    ell(x, y + 1, 76 * p.s, 8 * p.s, "rgba(20,10,60,.35)");
    at2(x, y - p.hop, () => { [-54, 32].forEach((q) => rect(q, -24, 24, 25, C.ink, 7)); poly([[-46, -78], [-34, -122], [34, -122], [46, -78]], mix(p.c, C.ink, 0.3)); poly([[-36, -80], [-27, -112], [27, -112], [36, -80]], "#BFE9FF"); rect(-72, -86, 144, 68, mix(p.c, C.ink, 0.25), 24); rect(-72, -88, 144, 60, p.c, 24);
      if (p.beam > 0) [-44, 44].forEach((q) => glow(q, -60, 74, "#FFF3B0", 0.9 * p.beam)); eyes(44, -60, 20, t, mix(p.c, C.ink, 0.25), { o: p.o, joy: p.joy, zz: p.zz, sd: p.sd }); if (p.zz) ell(0, -40, 7, 6, "#6E1B38"); else smile(0, -42, 15, 1, 6); }, { s: p.s });
  };
  const CARC = ["#FF5E5B", "#FFC93C", "#4CE0B3", "#7FA8FF", "#FF9CC8", "#B79CFF", "#FF9F1C"];

  // ---------- the lower half of the picture ----------
  // car park levels. L = the level the camera stands on: 7 is the top, where the house is
  const decks = (t, L, { n = 0, beam = 0, joy = 0, look = [0, -1] } = {}) => { rect(-20, FL + 84 + (L - 7) * 212, W + 40, H + 2000, "#2A2166");
    // under level one: the ground, with fifteen stones that nobody asked
    { const y = 1282 + (L - 1) * 212 - 188; if (y < H + 20) { rect(-20, y, W + 40, H + 2000, "#5A3320"); rect(-20, y, W + 40, 46, "#2F9A6B"); rect(-20, y, W + 40, 12, "#4CC98B"); for (let i = 0; i < 26; i++) circ(20 + 1060 * rnd(i + 5), y + 80 + 800 * rnd(i + 70), 6 + 9 * rnd(i), "#7A4A2A"); for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { const q = j * 5 + i, r = 46 + 14 * rnd(q + 3), X = 130 + i * 205 + 30 * (rnd(q) - 0.5), Y = y + 160 + j * 196; ell(X, Y + 5, r * 1.15, r, "#3E2114"); ell(X, Y, r * 1.12, r * 0.95, ["#9C8A7A", "#B39E8B", "#8A7768"][q % 3]); at2(X, Y, () => mood(r * 0.4, -8, r * 0.28, 18, t, "#6E5D50", { sd: q, o: { look: [(2 - i) * 0.25, -0.9], shock: n } })); } } }
    for (let l = 6; l >= 1; l--) { const y = 1282 + (L - 1 - l) * 212 - 188; if (y > H + 20 || y < -230) continue; const no = String(l);
      rect(-20, y, W + 40, 190, l % 2 ? "#352B7E" : "#3B3088"); rect(-20, y + 188, W + 40, 26, "#5F54B8"); rect(-20, y + 188, W + 40, 8, "#8379DA");
      for (let i = 0; i < 6; i++) line([[24 + i * 206, y + 150], [12 + i * 206, y + 186]], "rgba(255,246,227,.5)", 6);
      [0, 5].forEach((i) => { const X = i ? 1022 : 0; rect(X, y, 58, 190, "#4E44A6"); rect(X, y + 62, 58, 60, C.yel); text(no, X + 29, y + 106, no.length > 1 ? 32 : 44, C.ink); });
      for (let i = 0; i < 5; i++) { const q = mod(l * 5 + i, 35), hop = (n * 16 + joy * 14) * Math.abs(Math.sin(t * (joy ? TAU : 13) + q)); car(152 + i * 194, y + 184, t, { s: 1.1, c: CARC[(q * 3) % 7], hop, beam: beam * (0.5 + 0.5 * Math.sin(t * 14 + q)), joy: joy && q % 2, sd: q * 0.6, o: { look: [look[0] + (2 - i) * 0.2, look[1]], shock: n * 0.7 } }); }
    }
  };
  const rows = (fn) => { for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) fn(130 + i * 205, 1282 + j * 212, j * 5 + i, i, j); };
  const trains = (t, { n = 0, joy = 0, look = [0, -1] } = {}) => { rect(-20, FL + 84, W + 40, H, "#1E2157"); for (let j = 0; j < 3; j++) { const y = 1282 + j * 212; rect(-20, y + 170, W + 40, 10, "#6A63B8"); rect(-20, y - 4, W + 40, 172, j % 2 ? "#D8D2F5" : "#FFFDF6"); rect(-20, y + 134, W + 40, 18, [C.coral, C.mint, C.yel][j]); }
    rows((x, y, q, i) => { rect(x - 84, y + 14, 168, 110, "#2B2F73", 18); const u = n * 12 * Math.abs(Math.sin(t * 13 + q)) + joy * 10 * Math.abs(Math.sin(t * Math.PI + q)); clip(() => box(x - 84, y + 14, 168, 110, 18), () => blob(x, y + 82 - u, 40, PAX[(q * 5 + 1) % 6], t, q * 0.7, { joy: joy && q % 2, o: { look: [look[0] + (2 - i) * 0.2, look[1]], shock: n * 0.8 }, open: n * 0.8 })); }); };
  const fish = (x, y, s, f, c, t, sd, o = {}) => at2(x, y, () => { const w = Math.sin(t * 6 + sd) * 0.3; at2(-46, 0, () => poly([[0, 0], [-40, -30], [-40, 30]], mix(c, C.ink, 0.2)), { r: w }); ell(0, 0, 56, 38, c); ell(-6, 12, 40, 20, mix(c, "#FFFFFF", 0.35)); poly([[-12, -34], [16, -58], [22, -30]], mix(c, C.ink, 0.2)); eye(24, -8, 14, { look: [0.4, -0.6], shock: 0, lid: 0, blink: blinkAt(t, sd), ...o }, mix(c, C.ink, 0.2)); smile(38, 12, 9, 1, 5); }, { sx: s * f, sy: s });
  const sea = (t, k = 0) => { const gr = g.createLinearGradient(0, FL, 0, H); gr.addColorStop(0, "#1D8FC4"); gr.addColorStop(1, "#1A3C86"); g.fillStyle = gr; g.fillRect(-20, FL + 20, W + 40, H);
    for (let i = 0; i < 14; i++) { const q = mod(t * 0.16 + i * 0.137, 1); circ(60 + 74 * i + 12 * Math.sin(t + i), H - q * 800, 5 + 7 * rnd(i), "rgba(255,255,255,.28)"); }
    rows((x, y, q, i, j) => { const f = j % 2 ? -1 : 1, X = mod(x + f * t * (46 + 10 * j) + 100, 1280) - 100; fish(X, y + 92 + 14 * Math.sin(t * 1.7 + q), 1.02, f, ["#FF9F1C", "#FF9CC8", "#FFC93C", "#4CE0B3", "#FF8A7D"][(q * 2 + j) % 5], t, q, { shock: 0.5 * k }); }); };
  // fifteen things of a kampung
  const KAM = [
    (t, q) => { const p = Math.max(0, Math.sin(t * 5 + q)) * 0.5; ell(0, -44, 46, 40, "#FFFDF6"); poly([[-40, -50], [-76, -84], [-60, -34]], "#CFC9EE"); at2(30, -66, () => { circ(8, -14, 25, "#FFFDF6"); [-4, 8, 20].forEach((u) => circ(u, -40, 9, C.coral)); poly([[30, -18], [54, -8], [30, -2]], C.bill); eye(14, -18, 9, { look: [0.4, -0.4], shock: 0, lid: 0, blink: blinkAt(t, q) }, "#CFC9EE"); }, { r: p }); line([[-8, -6], [-8, 0]], C.bill, 6); line([[12, -6], [12, 0]], C.bill, 6); },
    (t, q) => { circ(0, -52, 50, "#7A4A2A"); circ(-6, -56, 43, "#96603A"); for (let i = 0; i < 6; i++) line([[-34 + i * 13, -90], [-30 + i * 11, -74]], "#7A4A2A", 4); mood(18, -60, 14, -32, t, "#7A4A2A", { sd: q, o: { look: [0, -0.8] } }); },
    (t, q) => { for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; poly([[Math.cos(a - 0.16) * 44, -54 + Math.sin(a - 0.16) * 44], [Math.cos(a) * 68, -54 + Math.sin(a) * 62], [Math.cos(a + 0.16) * 44, -54 + Math.sin(a + 0.16) * 44]], "#7FA82E"); } circ(0, -54, 48, "#A8C93C"); rect(-6, -124, 12, 26, "#6B5A1E", 4); mood(18, -62, 14, -32, t, "#7FA82E", { sd: q, o: { look: [0, -0.8] } }); },
    (t, q) => { [-26, 0, 26].forEach((u, i) => at2(u, -4, () => { g.beginPath(); g.moveTo(-14, 0); g.quadraticCurveTo(-40, -60, -4, -112); g.quadraticCurveTo(10, -110, 8, -98); g.quadraticCurveTo(-8, -52, 22, -6); g.closePath(); fill(i % 2 ? "#FFD85E" : C.yel); }, { r: (i - 1) * 0.22 })); mood(15, -50, 13, -24, t, C.yelS, { sd: q, o: { look: [0, -0.8] } }); },
    (t, q) => { rect(-46, -92, 92, 92, "#C65A3A", [14, 14, 34, 34]); rect(-46, -92, 80, 92, "#E37449", [14, 14, 34, 34]); rect(-54, -106, 108, 22, "#F2A07A", 10); mood(18, -54, 14, -26, t, "#C65A3A", { sd: q, o: { look: [0, -0.8] } }); },
  ];
  const kampung = (t, { n = 0, joy = 0 } = {}) => { rect(-20, FL + 84, W + 40, H, "#1E6B4C"); for (let j = 0; j < 3; j++) { const y = 1282 + j * 212; rect(-20, y + 172, W + 40, 60, j % 2 ? "#2A8A60" : "#2F9A6B"); for (let i = 0; i < 18; i++) poly([[i * 62 - 10, y + 174], [i * 62 + 6, y + 150], [i * 62 + 18, y + 174]], j % 2 ? "#2A8A60" : "#2F9A6B"); }
    rows((x, y, q, i, j) => { const u = (n * 30 + joy * 20) * Math.abs(Math.sin(t * (n ? 11 : TAU) + q)); ell(x, y + 178, 52, 7, "rgba(10,30,30,.35)"); at2(x, y + 178 - u, () => KAM[(i + j * 2) % 5](t, q), { s: 1.12, r: n * 0.12 * Math.sin(t * 13 + q) }); }); };
  // the store: crates on shelves
  const crate = (x, y, t, o = {}) => { const p = { s: 1, zz: 0, no: "", sd: 0, o: {}, lid: 0, c: 0, ...o }; ell(x, y + 1, 86 * p.s, 8 * p.s, "rgba(20,10,60,.35)"); at2(x, y, () => { rect(-80, -128, 160, 128, WOODD, 8); [0, 1, 2].forEach((i) => rect(-74, -122 + i * 41, 148, 36, WOOD[(i + p.c) % 3], 5)); [-74, 58].forEach((q) => rect(q, -128, 16, 128, "#A65C2E", 4)); if (!p.lid) rect(-86, -140, 172, 20, "#A65C2E", 6); if (p.no) { rect(28, -116, 40, 32, C.yel, 6); text(p.no, 48, -91, 24, C.ink); } mood(26, -74, 18, -38, t, "#A65C2E", { zz: p.zz, sd: p.sd, o: p.o }); }, { s: p.s }); };
  const zees = (x, y, t, n = 3, s = 1) => { for (let i = 0; i < n; i++) { const q = mod(t * 0.5 + i / n, 1); g.save(); g.globalAlpha *= Math.min(1, 5 * q * (1 - q)); text("z", x + 34 * s * q + 12 * Math.sin(q * 6), y - 120 * s * q, (34 + 30 * q) * s, C.cream, { sh: C.ink }); g.restore(); } };
  const shelves = (t, zz) => { rect(-20, FL + 84, W + 40, H, "#231A5C"); for (let j = 0; j < 3; j++) { const y = 1282 + j * 212; rect(-20, y + 178, W + 40, 18, "#6E56CC"); rect(-20, y + 178, W + 40, 6, "#9A86F0"); } [-4, 1052].forEach((x) => rect(x, FL + 84, 32, H, "#5B45B8"));
    rows((x, y, q, i) => crate(x, y + 178, t, { s: 1.02, no: String(q + 12), c: q, zz, sd: q * 0.7, o: { look: [(2 - i) * 0.25, -0.9] } })); if (zz) [[270, 1330], [690, 1540], [900, 1330], [480, 1752]].forEach(([x, y], i) => zees(x, y, t + i * 0.7, 2, 0.9)); };

  // ---------- the house, built from pieces so it can come apart ----------
  const PARTS = (() => { const p = [], P = (x, y, fn, ex, ey, er = 0) => p.push({ x, y, fn, ex, ey, er });
    [-140, -48, 48, 140].forEach((x, i) => P(x, -42, () => { rect(-12, -44, 24, 88, WOODD, 4); rect(-12, -44, 9, 88, "#A65C2E", 4); }, x * 2.35, 6, (i - 1.5) * 0.12));
    P(0, -92, () => rect(-178, -11, 356, 22, WOODD, 5), 0, -92, 0.03);
    for (let i = 0; i < 8; i++) P(-147 + i * 42, -170, () => { rect(-21.5, -70, 43, 140, WOOD[i % 3]); line([[-6, -56], [-8, 50]], "rgba(90,40,10,.18)", 3); }, (-147 + i * 42) * 2.9, -196 + (i % 2 ? 44 : -44), (i % 2 ? 1 : -1) * 0.1);
    P(0, -32, () => [0, 1, 2].forEach((i) => { rect(-34 - i * 12, -34 + i * 22, 68 + i * 24, 24, i % 2 ? "#B9B3DC" : "#D3CEF0", 5); }), -30, 84, -0.05);
    P(0, -138, (o) => { rect(-34, -44, 68, 88, WOODD, 8); const h = 14 + 48 * o.open; rect(-22, 32 - h, 44, h, "#6E1B38", [14, 14, 6, 6]); if (o.open > 0.3) ell(0, 26, 16, 9, "#FF8A7D"); }, 24, -96, 0.12);
    [-1, 1].forEach((q) => P(q * 96, -178, (o, t) => { rect(-44, -44, 88, 88, WOODD, 10); rect(-38, -38, 76, 76, C.cream, 8); if (o.zz) shutEyes(0, 2, 24); else if (o.joy) { g.beginPath(); g.arc(0, 10, 21, Math.PI + 0.2, TAU - 0.2); g.lineWidth = 10; g.strokeStyle = C.ink; g.lineCap = "round"; g.stroke(); } else eye(0, 0, 28, { look: [0, 0], shock: 0, lid: 0, blink: o.o.shock > 0.3 ? 0 : blinkAt(t, 0.5), ...o.o }, "#C9793F"); }, q * 196, -330, q * 0.16));
    for (let i = 0; i < 6; i++) { const f = (u, y) => lerp(-216, 216, u) * (y ? 0.58 : 1), a = i / 6, b = (i + 1) / 6, cx = (f(a, 0) + f(b, 0)) / 2; P(cx, -292, () => { poly([[f(a, 0) - cx, 60], [f(b, 0) - cx + 1, 60], [f(b, 1) - cx + 1, -60], [f(a, 1) - cx, -60]], ROOF[i % 2]); [0, 1, 2].forEach((k) => line([[lerp(f(a, 0), f(a, 1), 0.15 + k * 0.3) - cx + 6, 42 - k * 36], [lerp(f(b, 0), f(b, 1), 0.15 + k * 0.3) - cx - 6, 42 - k * 36]], "rgba(40,10,20,.2)", 4)); }, cx * 2.35, -440 - (i % 2 ? 46 : 0), (i - 2.5) * 0.08); }
    P(0, -354, () => { rect(-136, -11, 272, 22, WOODD, 8); [-1, 1].forEach((q) => poly([[q * 128, -8], [q * 156, -38], [q * 140, 8]], WOODD)); }, 0, -532, 0);
    return p; })();
  const NP = PARTS.length;
  // ap: 0 whole, 1 floating apart. pk(i): 0..1, the way into (or out of) the crate at `to`. tags(i): size of its label
  function house(x, y, t, o = {}) { const p = { s: 1, ap: 0, pk: null, to: [0, 0], tags: null, o: {}, open: 0, joy: 0, zz: 0, hop: 0, sq: 0, r: 0, ...o };
    if (!p.ap && !p.pk) ell(x, y + 2, 190 * p.s, 12 * p.s, "rgba(20,10,60,.28)");
    at2(x, y - p.hop, () => PARTS.forEach((q, i) => { const w = p.ap * 5 * Math.sin(t * 2.4 + i * 1.7), k = p.pk ? p.pk(i) : 0; if (k >= 1) return; const X = lerp(lerp(q.x, q.ex, p.ap), (p.to[0] - x) / p.s, k), Y = lerp(lerp(q.y, q.ey, p.ap) + w, (p.to[1] - y) / p.s, k) - 260 * Math.sin(Math.PI * k) * 0.6; at2(X, Y, () => { q.fn(p, t); const u = p.tags ? p.tags(i) : 0; if (u > 0) at2(i > 4 && i < 13 ? 0 : 12, i > 4 && i < 13 ? 52 : i > 13 && i < 16 ? -46 : -22, () => { rect(-25, -17, 50, 36, "rgba(16,8,48,.4)", 7); rect(-25, -20, 50, 36, C.yel, 7); text(String(i + 1), 0, 8, 28, C.ink); }, { s: u / Math.max(p.s, 0.5) * 0.9, r: 0.12 * Math.sin(i * 3) }); }, { r: q.er * p.ap + k * 4 * (i % 2 ? 1 : -1), s: 1 - 0.78 * k }); }), { sx: p.s * (1 + p.sq * 0.6), sy: p.s * (1 - p.sq), r: p.r });
  }
  const hut = (x, y, t, s, c, o = {}) => at2(x, y, () => { ell(0, 2, 104, 9, "rgba(20,10,60,.25)"); [-70, 70].forEach((q) => rect(q - 8, -44, 16, 46, WOODD, 3)); rect(-92, -138, 184, 98, mix(c, C.ink, 0.2), 6); rect(-92, -138, 168, 98, c, 6); poly([[-116, -132], [116, -132], [66, -204], [-66, -204]], "#7A5A2E"); poly([[-116, -132], [98, -132], [50, -204], [-66, -204]], "#96703A"); mood(36, -98, 20, -62, t, mix(c, C.ink, 0.25), { sd: s * 7, ...o }); }, { s, r: o.r || 0 });
  const palm = (x, y, s, t, sd) => at2(x, y, () => { const w = Math.sin(t * 1.4 + sd) * 0.05; g.beginPath(); g.moveTo(-12, 0); g.quadraticCurveTo(-6, -150, 24 + 60 * w, -290); g.lineTo(40 + 60 * w, -288); g.quadraticCurveTo(18, -150, 16, 0); g.closePath(); fill("#8A5A34"); for (let i = 0; i < 7; i++) at2(32 + 60 * w, -290, () => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(70, -46, 136, 26); g.quadraticCurveTo(66, -8, 0, 0); fill(i % 2 ? "#22A06B" : "#2FBF82"); }, { r: -2.9 + i * 0.52 + w }); circ(24, -276, 14, "#7A4A2A"); circ(46, -272, 13, "#96603A"); }, { s });
  const tower = (x, y, w, h, c, t, o = {}) => { const p = { o: {}, cool: 0, k: 1, sd: 0, ...o }; if (p.k <= 0) return; const Y = y + h * (1 - p.k); clip(() => { g.beginPath(); g.rect(-20, -20, W + 40, y + 20); }, () => { rect(x - w / 2, Y - h, w, h + 40, mix(c, C.ink, 0.3), [16, 16, 0, 0]); rect(x - w / 2, Y - h, w * 0.9, h + 40, c, [16, 16, 0, 0]); for (let j = 0; j < Math.floor(h / 44); j++) for (let i = 0; i < 4; i++) { if (j > 0 && j < 4) continue; rect(x - w / 2 + w * (0.1 + i * 0.2), Y - h + 24 + j * 44, w * 0.12, 26, (i * 3 + j * 5) % 7 < 2 ? "#FFE9A8" : "rgba(255,255,255,.28)", 3); }
      at2(x - w * 0.05, Y - h + 128, () => { if (p.cool) { rect(-w * 0.4, -26, w * 0.8, 9, C.ink); [-1, 1].forEach((q) => rect(q * w * 0.2 - w * 0.17, -26, w * 0.34, 38, C.ink, 10)); line([[-w * 0.3, -16], [-w * 0.2, 2]], "rgba(255,255,255,.5)", 6); smile(0, 40, w * 0.13, 1, 7); } else face(w * 0.2, -8, w * 0.13, 38, t, mix(c, C.ink, 0.3), { o: p.o, sd: p.sd }); }); }); };
  // the mosque: drawn plainly, no face, nothing funny
  const mosque = (x, y, s, k = 1) => at2(x, y, () => { ell(0, 2, 190, 12, "rgba(20,10,60,.28)"); rect(126, -430, 44, 430, "#E9E3FF", 6); rect(126, -430, 32, 430, "#FFFDF6", 6); rect(116, -330, 64, 14, C.mintS, 5); g.beginPath(); g.moveTo(120, -430); g.quadraticCurveTo(148, -500, 176, -430); fill(C.mintS); line([[148, -468], [148, -496]], C.yel, 6);
    rect(-172, -176, 296, 176, "#DCD5F7", 8); rect(-172, -176, 280, 176, "#FFFDF6", 8); rect(-184, -190, 320, 22, C.mintS, 6); [-126, -56, 14, 84].forEach((q) => { g.beginPath(); g.moveTo(q - 24, 0); g.lineTo(q - 24, -84); g.quadraticCurveTo(q, -132, q + 24, -84); g.lineTo(q + 24, 0); fill("#2B8F7A"); });
    g.beginPath(); g.moveTo(-110, -190); g.bezierCurveTo(-138, -286, -60, -300, -24, -352); g.bezierCurveTo(12, -300, 90, -286, 62, -190); fill(C.mintS); g.beginPath(); g.moveTo(-110, -190); g.bezierCurveTo(-138, -286, -60, -300, -24, -352); g.bezierCurveTo(-8, -300, 56, -286, 34, -190); fill(C.mint); line([[-24, -350], [-24, -380]], C.yel, 7); g.beginPath(); g.arc(-24, -396, 15, 0.9, TAU - 0.6); g.lineWidth = 7; g.strokeStyle = C.yel; g.stroke(); }, { s: s * k });

  // ---------- backdrops ----------
  const back = ([w, l], y = 760) => { rect(-20, -20, W + 40, FL + 130, w); halo(540, y, [980, 760, 540, 350], [0.12, 0.26, 0.42, 0.58].map((q) => mix(w, l, q))); };
  const ground = (c, l = "rgba(255,255,255,.22)") => { rect(-20, FL, W + 40, 86, c); rect(-20, FL, W + 40, 9, l); };
  const cloud = (x, y, s, c = "rgba(255,255,255,.5)") => [[-46, 8, 30], [0, -8, 42], [46, 10, 28], [84, 16, 18]].forEach(([u, v, r]) => circ(x + u * s, y + v * s, r * s, c));
  const clouds = (t, c, n = 5, y0 = 520, dy = 74) => { for (let i = 0; i < n; i++) cloud(mod(120 + i * 290 + t * 16, 1300) - 120, y0 + dy * (i % 3), 0.8 + 0.4 * rnd(i), c); };
  const skyline = (c, y = FL, k = 1) => { for (let i = 0; i < 13; i++) { const h = (150 + 260 * rnd(i + 40)) * k; rect(-20 + i * 88, y - h, 78, h, c, [8, 8, 0, 0]); } };
  const helmet = (kind, x, y, s, f, r = 0) => { const [hx, hy] = { hornbill: [14, -166], goose: [30, -204], king: [10, -122] }[kind]; at2(x, y, () => at2(hx, hy, () => { g.beginPath(); g.arc(0, 4, 36, Math.PI, 0); fill(C.yelS); g.beginPath(); g.arc(-4, 4, 31, Math.PI, 0); fill(C.yel); rect(-44, -1, 94, 11, C.yelS, 5); rect(-6, -34, 10, 30, C.yelL, 4); }), { sx: s * f, sy: s, r }); };
  const worker = (kind, x, y, s, f, t, o = {}) => { bird(kind, x, y, { s, f, t, ...o }); helmet(kind, x, y - (o.air || 0), s, f, o.rot || 0); };

  // ---------- 1. this train station is a person ----------
  function station1(t) {
    const P1 = w1("vo01", 5), arr = pr(t, -1.5, 1.7, E.out), bob = 0.02 * hit(t, 0.2, 0.4) + 0.05 * hit(t, P1, 0.4);
    back(["#3B1E8F", "#FF9F6B"], 700); clouds(t, "rgba(255,246,227,.35)"); skyline("rgba(35,20,95,.55)"); ground("#2B2F73");
    trains(t, { joy: t > P1 ? 1 : 0, n: hit(t, P1, 0.5) });
    station(560, FL + 2, t, { s: 0.88, cap: 1 + 0.18 * hit(t, P1, 0.4), sq: bob, open: t > P1 - 0.05 ? 0.75 * (1 - pr(t, P1 + 0.7, 0.3)) : 0, joy: t > P1 + 0.2, o: { look: [-0.7, t > 0.9 ? 0.2 : 0], shock: 0 } });
    // the train rolls in along the platform, behind the hornbill
    train(lerp(-700, 330, arr), FL + 60, t, { s: 0.92, o: { look: [0.8, -0.7], shock: 0.6 * hit(t, P1, 0.8) }, open: t > P1 ? 0.5 * (1 - pr(t, P1 + 0.6, 0.2)) : 0 });
    const hop = 46 * Math.abs(Math.sin(Math.PI * pr(t, P1 - 0.05, 0.4, E.lin)));
    bird("hornbill", 884, FL + 60, { t, s: 1.28, f: -1, look: [0.7, -0.4], open: t > 0.25 && t < P1 + 0.6 ? 0.5 + 0.5 * Math.sin(t * 17) : 0, w: 1.9 - 1.5 * pr(t, 0.95, 0.25, E.back), air: hop }); conductor(884, FL + 60 - hop, 1.28, -1);
    burst(560, 720, 250, t, P1); if (t > P1 && t < P1 + 1.2) for (let i = 0; i < 6; i++) { const k = pr(t, P1, 1.1); spark(560 + Math.cos(i * 1.05) * 330 * k, 720 + Math.sin(i * 1.05) * 210 * k, 26 * (1 - k), C.yelL); }
  }
  const conductor = (x, y, s, f) => at2(x, y, () => { g.beginPath(); g.moveTo(-24, -166); g.quadraticCurveTo(-22, -204, 14, -204); g.quadraticCurveTo(48, -202, 46, -168); g.closePath(); fill(C.coral); rect(-28, -176, 80, 13, C.ink, 6); circ(16, -188, 8, C.yel); }, { sx: s * f, sy: s });

  // ---------- 1b. his house is on level seven. Of a car park ----------
  function top(t, L, o = {}) { // everything on level seven, moved up when the camera is lower
    const y = (L - 7) * 212; back(o.pal || ["#22308F", "#7FC4FF"], 640); clouds(t, "rgba(255,255,255,.5)"); skyline("rgba(30,40,130,.5)", FL + 60, 1.1); decks(t, L, o);
    at2(0, y, () => { rect(-20, FL, W + 40, 96, "#8379DA"); rect(-20, FL, W + 40, 12, "#B0A7F5"); rect(0, FL + 26, 58, 60, C.yel); text("7", 29, FL + 72, 46, C.ink); rect(1022, FL + 26, 58, 60, C.yel); text("7", 1051, FL + 72, 46, C.ink); for (let i = 0; i < 9; i++) rect(76 + i * 106, FL + 46, 70, 9, "rgba(255,246,227,.55)", 4); o.on && o.on(); });
  }
  function climb(t) {
    const a = w1("vo01", 7) - 0.15, L = lerp(1, 7, E.io(clamp((t - a) / 1.4))), cp = w1("vo01", 14), ap = w1("vo01", 12);
    top(t, L, { n: hit(t, cp, 0.9), beam: t > cp - 0.05 ? 1 - pr(t, cp + 0.75, 0.3) : 0, on: () => {
      const land = pr(t, a + 1.22, 0.45, E.back); house(500, FL + 6, t, { s: 1.12, hop: 30 * (1 - land), o: { look: [0.2, t > ap ? 0.95 : 0.2], shock: 0.5 * hit(t, cp, 0.7) }, open: t > cp ? 0.7 : 0.2 });
      bird("hornbill", 880, FL + 10, { t, s: 1.24, f: -1, look: [0.6, t > ap ? 0.9 : 0], open: t > cp ? 0.7 : 0, w: 0.5, shock: t > cp ? 0.6 : 0, air: 40 * Math.abs(Math.sin(Math.PI * pr(t, cp, 0.35, E.lin))) }); conductor(880, FL + 10 - 40 * Math.abs(Math.sin(Math.PI * pr(t, cp, 0.35, E.lin))), 1.24, -1);
    } });
    const sh = clamp((7 - L) * 1.2) * pr(t, a - 0.1, 0.2); if (sh > 0) { g.save(); g.globalAlpha *= 0.72 * sh; rect(-20, 160, W + 40, 340, C.ink); g.restore(); }
    const u = 1 - pr(t, a + 1.75, 0.2, E.in); if (u > 0) at2(176, 640, () => { circ(0, 8, 142, "rgba(16,8,48,.4)"); circ(0, 0, 142, C.ink); circ(0, 0, 124, "#3A1028"); text(String(Math.round(L)), 0, 66, 190, C.yel); }, { s: 0.86 * u * pr(t, a, 0.25, E.back) * (1 + 0.12 * hit(t, a + 1.36, 0.3)) });
    if (t > cp - 0.05) say("BEEP!", 262, 1330, 54, pr(t, cp + 0.12, 0.2, E.back) * (1 - pr(t, cp + 0.72, 0.15)), { bg: C.yel, fg: C.ink, tx: -1 });
  }

  // ---------- 2. from Sumatra, with his dad ----------
  function sail(t) {
    const a = w1("vo02", 0), k = (t - a + 0.4) / 4.4, x = lerp(310, 560, E.io(clamp(k))), y = FL + 30 + 12 * Math.sin(t * 2.3), r = 0.05 * Math.sin(t * 2.3 + 0.8), ag = w1("vo02", 10);
    back(["#A8336F", "#FFB86B"], 700); circ(800, 690, 120, "#FFF3B0"); clouds(t * 2, "rgba(255,255,255,.6)");
    // the far shore: where he goes
    at2(1010, FL + 34, () => { ell(0, 0, 210, 90, "#1F8F5C"); ell(-90, 10, 130, 56, "#2FBF82"); palm(-60, -60, 0.5, t, 1); palm(30, -76, 0.62, t, 3); }, {});
    for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-40, H); for (let q = 0; q <= 24; q++) g.lineTo(-40 + q * 50, FL - 16 + i * 16 + 10 * Math.sin(q * 0.9 + t * (1.6 + i * 0.5) + i * 2)); g.lineTo(W + 80, H); g.closePath(); if (i < 1) fill("#4DB8E8"); }
    at2(x, y, () => {
      line([[60, -60], [60, -366]], WOODD, 16); g.beginPath(); g.moveTo(74, -352); g.quadraticCurveTo(300 + 16 * Math.sin(t * 3), -240, 266, -112); g.lineTo(74, -100); g.closePath(); fill(C.creamS); g.beginPath(); g.moveTo(74, -352); g.quadraticCurveTo(270 + 16 * Math.sin(t * 3), -240, 238, -114); g.lineTo(74, -106); g.closePath(); fill(C.cream); for (let i = 0; i < 3; i++) line([[80, -300 + i * 66], [150 + i * 28, -288 + i * 66]], C.coralL, 10);
      person(-150, -44, t, { s: 1.02, h: 1.12, c: "#7FA8FF", cs: "#5B7FD8", sar: "#C6453E", hat: 1, look: [0.8, 0], arm: -0.15, arm2: 1.3 });
      const up = t > ag - 0.1; person(-24, -44, t, { s: 0.86, h: 0.86, look: [0.8, -0.3], joy: up, arm: up ? -1.1 : 0.2, arm2: up ? -1.1 : 1.2, hop: up ? 26 * Math.abs(Math.sin((t - ag) * 7)) : 0 });
      g.beginPath(); g.moveTo(-270, -84); g.quadraticCurveTo(-240, 62, -110, 66); g.lineTo(130, 66); g.quadraticCurveTo(236, 50, 270, -96); g.quadraticCurveTo(120, -52, -270, -84); fill(WOODD); g.beginPath(); g.moveTo(-262, -72); g.quadraticCurveTo(120, -40, 260, -82); g.lineTo(248, -46); g.quadraticCurveTo(110, -10, -250, -38); fill(WOOD[0]); eye(206, -44, 14, { look: [0.7, 0], shock: 0, lid: 0, blink: blinkAt(t, 1) }, WOOD[1]);
      bird("hornbill", 60, -362, { t, s: 0.8, look: [1, 0], w: 1.9 + 0.7 * Math.sin(t * 5), legs: true });
    }, { r });
    sea(t, hit(t, ag, 0.8));
    g.beginPath(); g.moveTo(-40, FL + 150); for (let q = 0; q <= 24; q++) g.lineTo(-40 + q * 50, FL + 42 + 9 * Math.sin(q * 1.1 + t * 2.4)); g.lineTo(W + 80, FL + 150); g.closePath(); g.save(); g.globalAlpha *= 0.55; fill("#7FD8FF"); g.restore();
    const n = pr(t, ag, 0.3, E.back); if (n > 0) at2(x + 156, 822, () => { star(0, 0, 92, C.coral, 0.1 * Math.sin(t * 6)); text("15", 0, 26, 74, "#FFF", { sh: C.coralS }); }, { s: n * (1 - pr(t, w1("vo03", 0) - 0.5, 0.15)) });
  }

  // ---------- 3. some land by the river, and a village ----------
  function village(t) {
    const L = w1("vo03", 3), R = w1("vo03", 6), V = [w1("vo03", 8) - 0.05, w1("vo03", 8) + 0.27, w1("vo03", 10) - 0.05];
    back(["#1B8F8A", "#BFF2C6"], 640); clouds(t, "rgba(255,255,255,.55)"); [[60, 0.86], [1010, 1.0]].forEach(([x, s], i) => palm(x, FL + 6, s, t, i * 2)); for (let i = 0; i < 9; i++) ell(40 + i * 130, FL + 4, 110, 60 + 34 * rnd(i), i % 2 ? "#1F8F5C" : "#23A06A");
    ground("#2F9A6B"); kampung(t, { joy: t > V[0] ? 1 : 0 });
    // the river runs through the lower half and the hill
    const riv = pr(t, R - 0.12, 0.5); if (riv > 0) { g.save(); g.globalAlpha *= riv; g.beginPath(); g.moveTo(-20, FL + 40); for (let q = 0; q <= 22; q++) g.lineTo(-20 + q * 52, FL + 38 + 8 * Math.sin(q * 0.8 + t * 3)); g.lineTo(W + 20, FL + 92); g.lineTo(-20, FL + 92); g.closePath(); fill("#4DB8E8"); for (let i = 0; i < 6; i++) line([[mod(i * 210 + t * 120, 1200) - 80, FL + 66], [mod(i * 210 + t * 120, 1200) - 20, FL + 66]], "rgba(255,255,255,.6)", 6); g.restore(); }
    [[300, 0.98, "#FFC93C"], [560, 1.24, "#FF9CC8"], [830, 1.05, "#7FA8FF"]].forEach(([x, s, c], i) => { const k = pr(t, V[i], 0.4, E.spring); if (k > 0) hut(x, FL + 14, t, s * k, c, { joy: 1 }); poof(x, FL - 60, 110, t, V[i]); });
    const post = pr(t, L - 0.05, 0.2, E.in); if (post > 0) at2(180, FL + 14 - 300 * (1 - post), () => { rect(-8, -170, 16, 170, WOODD, 4); rect(-70, -196, 150, 66, C.creamS, 10); rect(-70, -200, 150, 66, C.cream, 10); text("HIS", 5, -152, 46, C.ink); }, { r: 0.06 * hit(t, L + 0.15, 0.5) * Math.sin(t * 40) });
    burst(180, FL, 60, t, L + 0.14);
    person(400, FL + 18, t, { s: 1.12, h: 1.04, hat: 1, look: [t > V[0] ? 0.8 : -0.7, -0.2], arm: t > V[0] ? -0.7 : 1.1, arm2: t > V[0] ? 1.2 : 0.2, joy: t > V[2] });
    const bx = lerp(1180, 700, pr(t, w1("vo03", 0), 1.2)); bird("hornbill", bx, 690 + 22 * Math.sin(t * 4), { t, s: 1.05, f: -1, legs: false, w: 1.1 + 1.1 * Math.sin(t * 16), air: 0, look: [0.6, 0.8], rot: 0.08 });
  }

  // ---------- 4. the village took his name. The station took the village's ----------
  function names(t) {
    const A = w1("vo04", 2), B = w1("vo04", 8), X = [186, 540, 872], Y = [FL - 420, FL - 330, FL - 300];
    back(["#5A2BB8", "#FFB3D1"], 660); clouds(t, "rgba(255,255,255,.4)"); ground("#2F9A6B"); kampung(t, { joy: 1 });
    person(X[0], FL + 20, t, { s: 1.24, h: 1.08, hat: 1, look: [0.8, 0], arm: t > A - 0.1 && t < A + 0.5 ? -0.6 : 1.1, joy: t > A + 0.3 });
    // the village gate
    at2(X[1], FL + 18, () => { [[-96, 0.62, "#FFC93C"], [100, 0.66, "#7FA8FF"]].forEach(([x, s, c]) => hut(x, -4, t, s, c, { joy: t > A + 0.35 })); [-148, 126].forEach((q) => { rect(q, -300, 24, 302, WOODD, 4); rect(q, -300, 14, 302, WOOD[0], 4); }); g.beginPath(); g.moveTo(-176, -290); g.quadraticCurveTo(0, -396, 176, -290); g.quadraticCurveTo(0, -336, -176, -290); fill(ROOF[0]); });
    station(X[2], FL + 18, t, { s: 0.62, cap: 0, name: 0, joy: t > B + 0.45, o: { look: [-0.9, -0.3] }, sq: 0.06 * hit(t, B + 0.42, 0.4) });
    const fly = (a, i) => { const k = pr(t, a, 0.45, E.io); return [lerp(X[i], X[i + 1], k), lerp(Y[i], Y[i + 1], k) - 130 * Math.sin(Math.PI * k), 1 + 0.25 * Math.sin(Math.PI * k), k]; };
    board(X[0] + 8, Y[0], 0.76 * pr(t, w1("vo04", 0) - 0.1, 0.3, E.back), 1, C.ink); if (t > A) { const [x, y, s] = fly(A, 0); board(x, y, 0.76 * s); } if (t > B) { const [x, y, s] = fly(B, 1); board(x, y, 0.74 * s); }
    burst(X[1], Y[1], 170, t, A + 0.44); burst(X[2], Y[2], 170, t, B + 0.44);
    const h = t > B ? pr(t, B, 0.5, E.io) : 0; bird("hornbill", lerp(360, 716, h), FL + 60 - 160 * Math.sin(Math.PI * h), { t, s: 0.98, look: [0.6, -0.9], w: 1.4 + 0.7 * Math.sin(t * 13), open: 0.5 + 0.4 * Math.sin(t * 13), f: 1 });
  }

  // ---------- 5. the towers came. But not this house ----------
  function towers(t) {
    const C1 = w1("vo05", 2), G = w1("vo05", 10), N = w1("vo05", 11), H1 = w1("vo05", 13), go = pr(t, G - 0.35, 0.75, E.in);
    const sh = 7 * (hit(t, C1, 0.7) + hit(t, C1 + 0.34, 0.5)) * Math.sin(t * 85); g.save(); g.translate(sh, 0);
    back(["#1F2A7A", "#FF9F6B"], 680); clouds(t, "rgba(255,255,255,.35)"); skyline("rgba(25,20,90,.45)");
    [[120, 190, 470, "#6E7FE8"], [330, 200, 600, "#4DB8E8"], [548, 180, 690, "#B79CFF"], [752, 196, 560, "#5FD0C0"], [962, 200, 640, "#7FA8FF"]].forEach(([x, w, h, c], i) => tower(x, FL + 4, w, h * 0.69, c, t, { k: pr(t, C1 - 0.1 + i * 0.09, 0.55, E.back), cool: t < N, sd: i, o: { look: [(540 - x) / 500, 0.9], shock: t > N ? 0.5 : 0 } }));
    ground("#2F9A6B"); kampung(t, { n: t > C1 && t < N ? 0.9 : 0, joy: t > H1 ? 1 : 0 });
    [[160, 0.92, "#FFC93C", -1], [880, 0.98, "#7FA8FF", 1], [1010, 0.7, "#FF9CC8", 1]].forEach(([x, s, c, d], i) => { const X = x + d * 700 * go; hut(X, FL + 22 - 44 * go * Math.abs(Math.sin(t * 13 + i)), t, s, c, { o: { shock: t > C1 ? 0.8 : 0, look: [0, -1] }, open: t > C1 ? 0.6 : 0, r: d * 0.12 * (go > 0 ? 1 : 0) }); if (go > 0) { rect(X + d * 84 * s - 26, FL - 26 - 30 * go, 52, 42, C.coral, 8); rect(X + d * 84 * s - 10, FL - 38 - 30 * go, 20, 14, C.coralS, 5); } });
    const st = hit(t, H1, 0.5); house(540, FL + 26, t, { s: 1.0 + 0.06 * pr(t, N, 0.3, E.back), sq: 0.1 * st, o: { look: [0, t > C1 && t < N ? -1 : 0], shock: t > C1 && t < N ? 0.8 : 0, lid: t > N ? 0.34 : 0 }, open: t > C1 && t < N ? 0.6 : 0 });
    if (t > N) [0, 1].forEach((q) => at2(540 + (q ? 1 : -1) * 104, FL - 226, () => line([[-34, q ? 8 : -12], [34, q ? -12 : 8]], C.ink, 12), { s: pr(t, N, 0.2, E.back) }));
    const hx = lerp(-160, 236, pr(t, N - 0.4, 0.45)); bird("hornbill", hx, FL + 64, { t, s: 1.3, look: [0.4, -0.9], w: t > N ? -1.15 + 0.1 * Math.sin(t * 20) : 1.9, open: t > N ? 0.8 : 0 });
    g.restore(); if (t > N) say("NOT THIS ONE!", 330, 676, 58, pr(t, H1 - 0.12, 0.25, E.back) * (1 - pr(t, w1("vo06", 0) - 0.5, 0.12)), { tx: -0.6, fg: C.coralS });
  }

  // ---------- 6. labelled, taken apart, asleep for three years ----------
  function apart(t) {
    const T0 = w1("vo06", 1), T1 = w1("vo06", 5) + 0.2, A = w1("vo06", 8) - 0.05, P0 = w1("vo06", 10), Z0 = w1("vo06", 13) - 0.05, YR = w1("vo06", 14), nite = pr(t, P0, 0.6);
    back([mix("#7A2E8E", "#1A1250", nite), mix("#FFB86B", "#4A3BB0", nite)], 700); ground(mix("#4E2A86", "#2A1F6E", nite)); shelves(t, t > Z0 ? 1 : 0);
    const cx = 796, cy = FL + 40, all = t > Z0 - 0.05;
    crate(cx, cy, t, { s: 1.75, lid: all ? 0 : 1, zz: t > Z0 + 0.05 ? 1 : 0, no: all ? "" : "", o: { look: [-0.7, -0.6] } });
    const ap = pr(t, A, 0.5, E.back), tag1 = (i) => pr(t, lerp(T0, T1, i / NP), 0.18, E.back);
    if (!all) house(400, FL + 14, t, { s: lerp(1.04, 0.92, pr(t, A, 0.5)), ap, tags: tag1, pk: t > P0 ? (i) => pr(t, P0 + (i / NP) * 0.42, 0.3, E.in) : null, to: [cx, cy - 200], o: { look: [t < A ? 0.9 : 0, 0.2], shock: t > A ? 0.7 : 0.2 }, open: t > A ? 0.8 : 0.1, sq: 0.02 * Math.sin(t * 24) * (t < T1 ? 1 : 0) });
    burst(440, 800, 260, t, A); poof(cx, cy - 240, 90, t, Z0 - 0.05);
    const hx = t < A ? lerp(150, 640, E.io(clamp((t - T0) / (T1 - T0)))) : lerp(640, 250, pr(t, A + 0.2, 0.8, E.io)), hy = t < A ? 716 + 18 * Math.sin(t * 9) : lerp(716, FL + 60, pr(t, A + 0.2, 0.8)), fly = t < A + 0.9;
    bird("hornbill", hx, hy, { t, s: 0.96, f: 1, legs: !fly, w: fly ? 1.1 + Math.sin(t * 18) : t > Z0 ? -0.5 : 1.9, look: [0.6, 0.6], lid: t > Z0 ? 0.35 : 0 });
    if (t < A) at2(hx + 82, hy - 82, () => { rect(-20, -18, 74, 40, C.coral, 10); rect(-8, 14, 24, 40, C.coralS, 7); rect(50, -10, 22, 24, C.yel, 4); }, { r: 0.5 + 0.12 * Math.sin(t * 24) });
    if (t > Z0) { at2(cx - 60, cy - 268, () => { g.beginPath(); g.moveTo(-86, 26); g.quadraticCurveTo(-20, -84, 126, -92); g.quadraticCurveTo(80, -20, 96, 26); g.closePath(); fill("#7FA8FF"); rect(-100, 14, 210, 28, C.cream, 14); circ(132, -92, 22, C.cream); }, { s: pr(t, Z0, 0.3, E.back) }); zees(cx + 90, cy - 330, t, 3, 1.4);
      for (let i = 0; i < 3; i++) { const k = pr(t, YR + i * 0.17, 0.25, E.back); if (k > 0) at2(214 + i * 158, 640, () => { rect(-66, -66, 132, 150, "rgba(16,8,48,.4)", 14); rect(-66, -74, 132, 150, C.cream, 14); rect(-66, -74, 132, 40, C.coral, [14, 14, 0, 0]); text("YEAR", 0, -44, 28, "#FFF"); text(String(i + 1), 0, 52, 88, C.ink); }, { s: k, r: (i - 1) * 0.06 }); } }
  }

  // ---------- 7. built again, on top. With a mosque that has his name ----------
  function again(t) {
    const B0 = w1("vo07", 3), BT = w1("vo07", 8) + 0.1, M = w1("vo07", 11) - 0.05, NM = w1("vo07", 15), sl = pr(t, M - 0.35, 0.5, E.io), hx = lerp(540, 282, sl), hs = lerp(1.08, 0.86, sl), done = t > BT;
    top(t, 7, { joy: done ? 1 : 0, pal: ["#0E6E8C", "#FFE08A"], on: () => {
      const mk = pr(t, M, 0.45, E.back); if (mk > 0) mosque(770, FL + 14, 1.06, mk); if (t > NM - 0.05) board(752, FL + 50, 0.72 * pr(t, NM - 0.05, 0.3, E.back));
      if (!done) crate(150, FL + 50, t, { s: 1.0, lid: 1, joy: 1, o: { look: [0.8, -0.6] } });
      const inn = (i) => 1 - pr(t, lerp(B0 - 0.6, BT - 0.35, i / NP), 0.34, E.out); house(hx, FL + 14, t, { s: hs, pk: done ? null : inn, to: [150, FL - 90], sq: 0.08 * hit(t, BT, 0.5), joy: done, open: done ? 0.5 : 0, tags: done ? null : () => 0.8 }); burst(hx, 830, 250, t, BT);
      const j = done ? Math.abs(Math.sin((t - BT) * 6)) * 24 * (1 - sl * 0.6) : 0, wk = 1.2 + 1.0 * Math.sin(t * 16);
      worker("hornbill", lerp(330, 100, sl), FL + 60, 0.98, 1, t, { w: done ? -0.9 : wk, look: [0.8, -0.5], air: j }); worker("king", lerp(800, 470, sl), FL + 62, 1.0, -1, t + 1, { w: done ? -0.8 : wk, look: [0.7, -0.6], air: j }); if (sl < 1) worker("goose", 940 + 260 * sl, FL + 58, 0.98, -1, t + 2, { w: done ? -0.8 : wk, look: [0.6, -0.4], air: j });
    } });
  }

  // ---------- 8. when the train says it, look up ----------
  function lookup(t) {
    const Y0 = w1("vo08", 5), LK = w1("vo08", 7), x = lerp(-500, 400, pr(t, w1("vo08", 0) - 0.3, 0.9));
    back(["#2B1E8F", "#FF8FB0"], 640); clouds(t, "rgba(255,255,255,.4)"); skyline("rgba(30,20,100,.45)"); ground("#2B2F73"); trains(t, { joy: t > LK ? 1 : 0 });
    // the car park, far away, with the house on top
    at2(822, FL + 2, () => { for (let l = 0; l < 6; l++) { rect(-150, -54 - l * 50, 300, 52, l % 2 ? "#4E44A6" : "#5B50B8"); rect(-158, -58 - l * 50, 316, 11, "#8379DA"); for (let i = 0; i < 3; i++) at2(-92 + i * 92, -5 - l * 50, () => car(0, 0, t, { c: CARC[(l * 3 + i) % 7], sd: l + i, o: { look: [-0.6, 0] } }), { s: 0.33 }); } rect(-158, -58 - 6 * 50 + 2, 316, 11, "#B0A7F5"); });
    const w = t > LK - 0.1; house(806, FL - 304, t, { s: 0.56, joy: w, open: w ? 0.6 : 0, hop: w ? 16 * Math.abs(Math.sin(t * 7)) : 0, o: { look: [-0.7, 0.8] } });
    train(x, FL + 62, t, { s: 0.98, open: t > Y0 && t < LK - 0.1 ? 0.5 + 0.5 * Math.sin(t * 19) : 0, hb: 1, o: { look: [w ? 0.6 : 0.8, w ? -1 : 0] } });
    // the hornbill rides in the front window and leans out
    at2(x - 224, FL - 36, () => { bird("hornbill", 0, 0, { t, s: 0.98, legs: false, look: [0.6, w ? -1 : 0.1], rot: w ? -0.3 * pr(t, LK - 0.05, 0.3, E.back) : 0, shock: 0.5 * hit(t, LK, 0.9), open: w ? 0.6 : 0, w: 1.9 }); }); at2(x, FL + 62, () => { rect(-250 - 34, -112, 104, 20, "#FFFDF6", 6); rect(-520, -92, 480, 24, C.coral); rect(-520, -70, 480, 32, "#FFFDF6"); }, { s: 0.98 });
    const k = pr(t, Y0 - 0.05, 0.25, E.back) * (1 - pr(t, w1("vo09", 0) - 0.55, 0.15)); say("ABDULLAH HUKUM", 330, 640, 58, k, { tx: 0.2, bg: C.cream, fg: C.ink });
    if (w) [0, 1, 2].forEach((i) => { const u = mod((t - LK) * 1.6 + i / 3, 1); g.save(); g.globalAlpha *= Math.sin(Math.PI * u); at2(560, 900 - 150 * u, () => poly([[-34, 20], [0, -18], [34, 20], [34, 40], [0, 4], [-34, 40]], C.yel)); g.restore(); });
  }

  // ---------- 9. the house waves, then all the way down again ----------
  function wave(t) {
    const D = fin("vo09") + 0.1, L = lerp(7, 1.0, E.in(clamp((t - D) / 1.1)));
    top(t, L, { joy: t < D ? 1 : 0, n: t > D ? 0.6 : 0, pal: ["#3B1E8F", "#FF9F6B"], on: () => {
      mosque(842, FL + 14, 0.74); house(430, FL + 14, t, { s: 1.12, joy: t < D, open: 0.4, hop: 10 * Math.abs(Math.sin(t * Math.PI * 2)), o: { look: [0, 1], shock: 0.5 } }); person(690, FL + 40, t, { s: 1.0, h: 1.08, hat: 1, beard: 1, c: "#FFFDF6", cs: "#DCD5F7", joy: 1, arm: -0.9 + 0.25 * Math.sin(t * 9), look: [0, 0] });
      const h = 20 * Math.abs(Math.sin(t * Math.PI * 2)); bird("hornbill", 150, FL + 56, { t, s: 1.24, w: -0.8 + 0.35 * Math.sin(t * 9), look: [0.6, -0.2], open: 0.4, air: h }); conductor(150, FL + 56 - h, 1.24, 1);
    } });
  }

  // ---------- the call to action (senanghomes, as a button) and the titles ----------
  function button(t) {
    const f = at("vo09", 0), n = at("vo09", 1), m = at("vo09", 2), tap = fin("vo09") + 0.04, gone = 1 - pr(t, fin("vo09") + 0.42, 0.2, E.in), k = pr(t, f - 0.05, 0.4, E.back) * gone, p1 = hit(t, tap, 0.35); if (k <= 0) return;
    at2(540, 341, () => { rect(-352, -62, 704, 142, "#8E2340", 44); at2(0, 12 * p1, () => { rect(-352, -74, 704, 138, C.coral, 44); rect(-328, -65, 656, 18, "rgba(255,255,255,.22)", 9); text("Follow senanghomes", 0, 20, 66, "#FFF", { sh: C.coralS }); }); }, { s: 0.88 * k * (1 + 0.04 * hit(t, n, 0.4)) });
    const q = pr(t, m - 0.05, 0.35, E.back) * gone; if (q > 0) at2(540, 440, () => text("for more information like this", 0, 12, 42, C.cream, { sh: C.ink }), { s: q });
  }
  function heads(t) {
    const fit = (s, z) => { g.font = `800 ${z}px Outfit`; return Math.min(z, (z * 860) / g.measureText(s).width); }, one = (a, b, s, size, c, sub, sc, { ss = 50, sa = a } = {}) => { if (b < 90) b -= 0.05; if (t < a - 0.05 || t >= b) return; size = fit(s, size); if (sub) ss = fit(sub, ss); const k = a <= 0 ? 1 : pr(t, a - 0.05, 0.3, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in), u = a <= 0 ? 1 : pr(t, sa - 0.05, 0.3, E.back); at2(520, 330, () => text(s, 0, 28, size, c, { sh: C.ink }), { s: k * o }); if (sub && u > 0) at2(520, 446, () => text(sub, 0, 14, ss, sc, { sh: C.ink }), { s: u * o }); };
    const w = (v, i) => at(v, i) - 0.02, A = C.cream, Y = C.yel, T1 = ["THIS TRAIN STATION", 100, A, "IS A PERSON", Y, { ss: 124 }];
    if (t > F - 1.2) return one(F - 1.12, 99, ...T1);
    one(0, w("vo01", 6) - 0.02, ...T1); one(w("vo01", 6), w("vo01", 12) - 0.04, "HIS HOUSE IS ON", 104, A, "LEVEL 7", Y, { ss: 128, sa: w("vo01", 10) }); one(w("vo01", 12), w("vo02", 0) - 0.2, "OF A", 104, A, "CAR PARK", Y, { ss: 128, sa: w("vo01", 14) });
    one(w("vo02", 0), w("vo02", 8) - 0.04, "HE CAME FROM", 104, A, "SUMATRA", Y, { ss: 124, sa: w("vo02", 4) }); one(w("vo02", 8), w("vo03", 0) - 0.2, "HE WAS", 108, A, "FIFTEEN", Y, { ss: 124, sa: w("vo02", 10) });
    one(w("vo03", 0), w("vo03", 7) - 0.04, "HE GOT SOME LAND", 104, A, "BY THE RIVER", Y, { ss: 108, sa: w("vo03", 4) }); one(w("vo03", 7), w("vo04", 0) - 0.2, "AND STARTED", 104, A, "A VILLAGE", Y, { ss: 120, sa: w("vo03", 10) });
    one(w("vo04", 0), w("vo04", 5) - 0.04, "THE VILLAGE", 108, A, "TOOK HIS NAME", Y, { ss: 108, sa: w("vo04", 2) }); one(w("vo04", 5), w("vo05", 0) - 0.2, "THE STATION TOOK", 104, A, "THE VILLAGE\u2019S NAME", Y, { ss: 104, sa: w("vo04", 9) });
    one(w("vo05", 0), w("vo05", 4) - 0.04, "THEN CAME", 104, A, "THE TOWERS", Y, { ss: 116, sa: w("vo05", 1) }); one(w("vo05", 4), w("vo05", 10) - 0.04, "THE VILLAGE", 108, A, "HAD TO GO", Y, { ss: 116, sa: w("vo05", 7) }); one(w("vo05", 10), w("vo06", 0) - 0.2, "BUT NOT", 108, A, "THIS HOUSE", Y, { ss: 120, sa: w("vo05", 12) });
    one(w("vo06", 0), w("vo06", 6) - 0.04, "EVERY PIECE", 108, A, "GOT A LABEL", Y, { ss: 116, sa: w("vo06", 3) }); one(w("vo06", 6), w("vo06", 9) - 0.04, "TAKEN", 112, A, "APART", Y, { ss: 128, sa: w("vo06", 8) }); one(w("vo06", 9), w("vo07", 0) - 0.2, "ASLEEP FOR", 108, A, "3 YEARS", Y, { ss: 128, sa: w("vo06", 14) });
    one(w("vo07", 0), w("vo07", 9) - 0.04, "BUILT AGAIN", 112, A, "ON TOP", Y, { ss: 128, sa: w("vo07", 7) }); one(w("vo07", 9), w("vo08", 0) - 0.2, "THE MOSQUE UP THERE", 104, A, "HAS HIS NAME TOO", Y, { ss: 104, sa: w("vo07", 14) });
    one(w("vo08", 0), w("vo08", 7) - 0.04, "WHEN THE TRAIN", 104, A, "SAYS HIS NAME", Y, { ss: 108, sa: w("vo08", 4) }); one(w("vo08", 7), w("vo09", 0) - 0.3, "LOOK", 116, A, "UP", Y, { ss: 136, sa: w("vo08", 8) });
  }
  const NOTES = [
    [0.25, w1("vo01", 6) - 0.1, ["Abdullah Hukum LRT and KTM station, Kuala Lumpur."]],
    [w1("vo01", 10), w1("vo02", 0) - 0.4, ["On top of a seven-storey car park at KL Eco City,", "as reported in 2016."]],
    [w1("vo02", 0) + 0.1, w1("vo03", 0) - 0.4, ["News reports: he came in 1850, aged 15.", "Accounts of his life differ."]],
    [w1("vo03", 0) + 0.1, w1("vo04", 0) - 0.4, ["Kampung Sungai Putih, between today\u2019s", "Jalan Bangsar and the Klang River."]],
    [w1("vo04", 0) + 0.1, w1("vo05", 0) - 0.4, ["Later called Kampung Haji Abdullah Hukum.", "The LRT station opened in 1998."]],
    [w1("vo05", 0) + 0.1, w1("vo06", 0) - 0.4, ["The village made way for KL Eco City."]],
    [w1("vo06", 0) + 0.1, w1("vo07", 0) - 0.4, ["Wood repaired in Melaka, then kept in a store", "for 3 years and 2 months."]],
    [w1("vo07", 0) + 0.1, w1("vo08", 0) - 0.4, ["Rebuilt in 2016 in about three months,", "with a new roof. Drawings are not to scale."]],
    [w1("vo08", 0) + 0.1, w1("vo09", 0) - 0.5, ["Want to visit? Ask the building first."]],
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
