// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best and the reels after it.
// The microphone is a star until eleven: the living-room stadium shrinks to a whisper -> Cinderella had midnight -> the dial goes from 11 to 1 -> the midnight band -> no free pass in the afternoon -> guests in line -> the management as fairy godmother -> go back at night and listen -> the clock runs to 10:59 again, loops.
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
    const t = o.t || 0, seed = { hornbill: 1.3, goose: 0, king: 2.1 }[kind], c = (((t + seed * 1.7) % 3.1) + 3.1) % 3.1; // t is below zero in the closing scene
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

  // ---------- transitions ----------
  const mix = (a, b, k) => "#" + [1, 3, 5].map((i) => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), clamp(k))).toString(16).padStart(2, "0")).join("");
  const inside = (t, [a, d]) => t >= a && t < a + d;
  const mod = (a, n) => ((a % n) + n) % n;

  // ---------- the cut list ----------
  const F = Q.film, FL = 1010, GY = FL + 44;
  const cut = (v, d = 0.42) => [at(v, 0) - d, 0.44];
  const Z = { cinder: cut("vo02"), law: cut("vo03"), band: cut("vo04"), day: cut("vo05"), conga: [at("vo05", 13) - 0.3, 0.36], wand: cut("vo06"), visit: cut("vo07"), home: cut("vo08") };
  // ---------- things ----------
  const PLUM = ["#5B34B0", "#8B63DE", "#2E1B66"], TEAL = ["#0F7480", "#27A8A8", "#0B4654"], NIGHT = ["#1D1B57", "#3B3C96", "#14123F"];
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
  const shoe = (x, y, c, f = 1) => at2(x, y, () => { rect(-15, -22, 44, 22, c, 10); rect(-15, -7, 46, 8, "#FFF", 4); }, { sx: f, sy: 1 });
  const washer = (x, y, s, t, p = {}) => { ell(x, y + 2, 118 * s, 11 * s, "rgba(16,8,48,.34)"); at2(x + (p.jit || 0) * Math.sin(t * 60), y, () => { rect(-104, -250, 208, 250, "#C9BDEB", 20); rect(-104, -256, 208, 248, "#F6F1FF", 20); rect(-104, -256, 208, 50, "#DDD3F6", 20); circ(-68, -231, 13, C.coral); circ(-30, -231, 13, C.yel); rect(12, -242, 74, 22, C.navy, 8); circ(0, -106, 88, "#C9BDEB"); circ(0, -108, 82, C.navy); clip(() => { g.beginPath(); g.arc(0, -108, 68, 0, TAU); }, () => { rect(-80, -190, 160, 170, "#5FB4F0"); for (let i = 0; i < 3; i++) at2(0, -108, () => ell(30, 26, 40, 22, "rgba(255,255,255,.28)"), { r: t * 3 + i * 2.1 }); }); face(26, -118, 20, -82, t, "#3B86C9", { sd: 1.7, ...p }); }, { s }); };
  const beat = (t, d = 0.5) => Math.exp(-mod(t, d) / 0.12);
  const star = (x, y, R, c, r = 0, q = 0.48) => at2(x, y, () => { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, k = i % 2 ? R * q : R; p.push([Math.cos(a) * k, Math.sin(a) * k]); } poly(p, c); g.strokeStyle = c; g.lineWidth = R * 0.16; g.lineJoin = "round"; g.stroke(); }, { r });
  const spark = (x, y, r, c = "#FFFBE6") => { if (r <= 0) return; g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, q = i % 2 ? r * 0.26 : r; i ? g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) : g.moveTo(x + q, y); } g.closePath(); fill(c); };
  const note = (x, y, s, c, r = 0, two = 0) => at2(x, y, () => { ell(0, 0, 17, 13, c, -0.35); rect(10, -62, 7, 62, c, 3); if (two) { ell(46, -8, 17, 13, c, -0.35); rect(56, -70, 7, 62, c, 3); poly([[10, -62], [63, -70], [63, -52], [10, -44]], c); } else { g.beginPath(); g.moveTo(13, -62); g.quadraticCurveTo(22, -40, 38, -34); g.quadraticCurveTo(32, -48, 17, -46); g.closePath(); fill(c); } }, { s, r });
  const NC = [C.yel, C.mint, "#FFF6E3", "#7FD8FF", "#FF9CC8"];
  // notes that stream out of (x, y); a: how loud
  const stream = (x, y, t, a, { dx = 1, n = 5, len = 250, up = 210, sp = 0.75, s = 1 } = {}) => { if (a > 0.02) for (let i = 0; i < n; i++) { const k = mod(t * sp + i / n, 1), id = Math.floor(t * sp + i / n) * 3 + i; note(x + dx * (20 + len * k), y - up * k - 26 * Math.sin(k * 9 + i), s * (0.55 + 0.75 * k) * a * Math.min(1, k * 8, (1 - k) * 5), NC[mod(id, 5)], 0.25 * Math.sin(k * 7 + i), mod(id, 2)); } };
  const poof = (x, y, r, t, t0) => { const k = (t - t0) / 0.5; if (k < 0 || k > 1) return; circ(x, y, r * 0.95 * (1 - k * k), "#FFF6E3"); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU, q = r * E.out(k) * 0.85; circ(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.8, r * 0.5 * (1 - k), "#FFF6E3"); } for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.4; spark(x + Math.cos(a) * r * 1.5 * E.out(k), y + Math.sin(a) * r * 1.3 * E.out(k), 26 * (1 - k), C.yelL); } };
  const nightcap = (x, y, s, c = ["#4C8FF2", "#2563D6"], r = 0) => at2(x, y, () => { g.beginPath(); g.moveTo(-46, 6); g.quadraticCurveTo(-34, -74, 34, -66); g.quadraticCurveTo(88, -56, 96, -6); g.quadraticCurveTo(72, -30, 46, 6); g.closePath(); fill(c[0]); g.beginPath(); g.moveTo(34, -66); g.quadraticCurveTo(88, -56, 96, -6); g.quadraticCurveTo(66, -40, 30, -30); g.closePath(); fill(c[1]); rect(-54, -8, 108, 24, C.cream, 12); circ(97, 0, 15, C.cream); }, { s, r });
  const zzz = (x, y, t, sd = 0, s = 1, c = "#FFF6E3") => { for (let i = 0; i < 3; i++) { const k = mod(t * 0.55 + i / 3 + sd * 0.37, 1); g.save(); g.globalAlpha *= Math.sin(k * Math.PI); text("z", x + s * (46 * k + 8 * Math.sin(k * 8)), y - s * 78 * k, s * (24 + 22 * k), c); g.restore(); } };
  const shutEyes = (dx, y, r) => [-dx, dx].forEach((x) => { g.beginPath(); g.arc(x, y - r * 0.2, r * 0.8, 0.25, Math.PI - 0.25); g.lineWidth = r * 0.34; g.strokeStyle = C.ink; g.lineCap = "round"; g.stroke(); });
  // a face that can also sleep
  const mood = (dx, y, r, my, t, body, p) => { if (p.zz) { shutEyes(dx, y, r); ell(0, my, r * 0.26, r * (0.24 + 0.1 * Math.sin(t * 3 + (p.sd || 0))), "#6E1B38"); } else face(dx, y, r, my, t, body, p); };

  // the star of the show. Origin at the ground, 376 high
  const PINK = ["#FF4F9A", "#D12F78", "#FF9CC8"];
  function mic(x, y, s, t, p = {}) {
    const { r = 0, air = 0, sq = 0, walk = 0, sh = 1, f = 1, aL = [-104, -96], aR = [104, -96], cape = 1, sg = null, tilt = 0, boots = [1, 1], c = PINK, hat = 0 } = p;
    if (sh) ell(x, y + 2, 96 * s * (1 - air / 900), 11 * s, "rgba(16,8,48,.34)");
    at2(x, y - air, () => {
      const w = 10 * Math.sin(t * 5);
      if (cape) { g.beginPath(); g.moveTo(-46, -200); g.lineTo(46, -200); g.quadraticCurveTo(84, -120, 122 + w, -34); g.quadraticCurveTo(92 + w, -58, 62 + w, -30); g.quadraticCurveTo(32, -58, 0, -30); g.quadraticCurveTo(-32, -58, -62 + w, -30); g.quadraticCurveTo(-92 + w, -58, -122 + w, -34); g.quadraticCurveTo(-84, -120, -46, -200); g.closePath(); fill(C.yelS); [[-78, -78], [80, -84], [-58, -124], [62, -132], [96, -56]].forEach(([a, b], i) => spark(a + w * 0.5, b, 11 + 5 * Math.sin(t * 6 + i * 2), "#FFF1B8")); }
      [[-24, 0], [24, 1]].forEach(([q, i]) => { const k = walk ? Math.max(0, Math.sin(t * 16 + i * Math.PI)) * 24 : 0; limb([q, -62], [q, -26 - k], 0, 0, C.ink, 13); if (boots[i]) at2(q, -k, () => { rect(-18, -40, 40, 30, "#8B63DE", 9); rect(-20, -14, 54, 14, C.cream, 6); }); else ell(q + 4, -12 - k, 17, 10, C.ink); });
      g.beginPath(); g.moveTo(-45, -204); g.lineTo(45, -204); g.lineTo(33, -56); g.lineTo(-33, -56); g.closePath(); fill(c[0]); g.strokeStyle = c[0]; g.lineWidth = 14; g.lineJoin = "round"; g.stroke(); poly([[22, -204], [51, -204], [39, -52], [15, -52]], c[1]); rect(-27, -168, 11, 88, c[2], 5); star(0, -122, 21, C.yel);
      rect(-58, -222, 116, 30, C.yelS, 13); rect(-58, -224, 116, 24, C.yel, 12);
      at2(0, -288, () => { circ(4, 5, 88, "#A79FDB"); circ(0, 0, 87, "#DCD6F8"); clip(() => { g.beginPath(); g.arc(0, 0, 87, 0, TAU); }, () => { for (let i = -7; i < 8; i++) { line([[i * 25 - 90, -90], [i * 25 + 90, 90]], "rgba(104,88,178,.2)", 4); line([[i * 25 + 90, -90], [i * 25 - 90, 90]], "rgba(104,88,178,.2)", 4); } ell(62, 26, 50, 92, "rgba(104,88,178,.2)"); }); ell(-40, -52, 24, 13, "rgba(255,255,255,.75)", -0.6);
        mood(33, -10, 25, 42, t, "#A79FDB", p); if (sg !== null) { const u = -10 - 66 * sg; line([[-84, u - 4], [84, u - 4]], "#C22C6C", 7); [-1, 1].forEach((k) => { star(k * 37, u, 42, C.yel); star(k * 37, u + 1, 26, C.ink); rect(k * 37 - 14, u - 10, 13, 7, "rgba(255,255,255,.6)", 3); }); } if (hat) nightcap(0, -66, 1.15 * hat, undefined, 0.02); }, { r: tilt });
      [[aL, -1], [aR, 1]].forEach(([h, q]) => { limb([q * 40, -176], h, q * 12, 18, c[1], 19); circ(h[0], h[1], 18, "#FFFFFF"); circ(h[0], h[1] + 3, 13, "#EDE8FF"); });
    }, { sx: s * f * (1 + sq * 0.6), sy: s * (1 - sq), r });
  }
  // a speaker: tweeters for eyes, a woofer for a mouth. 300 high
  function speaker(x, y, s, t, { pump = 0, wheels = 0, r = 0, hop = 0, ...p } = {}) {
    ell(x, y + 2, 112 * s, 11 * s, "rgba(16,8,48,.34)");
    at2(x, y - hop, () => { if (wheels) [-58, 58].forEach((q) => { circ(q, 14, 30, C.ink); circ(q, 14, 18, C.yel); circ(q, 14, 6, C.ink); });
      rect(-98, -300, 204, 300, "#241A5E", 24); rect(-98, -304, 194, 300, "#4537A0", 24); rect(-84, -290, 166, 272, "#33287F", 18);
      circ(0, -108, 74 + 3 * pump, C.ink); circ(0, -108, 62 + 4 * pump, "#7A67E6"); circ(0, -108, 44 + 9 * pump, PINK[0]); circ(0, -108, 20 + 8 * pump, "#6E1B38"); g.beginPath(); g.arc(0, -108, 54, 3.5, 4.5); g.lineWidth = 7; g.strokeStyle = "rgba(255,255,255,.45)"; g.lineCap = "round"; g.stroke();
      if (p.zz) shutEyes(38, -236, 24); else face(38, -236, 25, -4000, t, "#241A5E", p); }, { sx: s * (1 + 0.04 * pump), sy: s * (1 - 0.03 * pump + 0.03 * pump * 2), r });
  }
  // ---------- the goose: guard, and the bird in the cuckoo clock ----------
  const cap = (x, y, s, f) => at2(x, y, () => { g.beginPath(); g.moveTo(-6, -192); g.quadraticCurveTo(-6, -232, 32, -232); g.quadraticCurveTo(64, -230, 64, -196); g.closePath(); fill(C.navy); rect(-8, -202, 98, 14, C.ink, 7); circ(38, -213, 8, C.yel); }, { sx: s * f, sy: s });
  const guard = (x, y, s, f, o) => { bird("goose", x, y, { s, f, ...o }); if (!o.sq && !o.rot) cap(x, y - (o.air || 0), s, f); };
  const hover = (x, y, s, f, t, o = {}) => guard(x, y + 12 * Math.sin(t * 5), s, f, { t, legs: false, air: 1, w: -0.5 + 0.9 * Math.sin(t * 17), ...o });
  const digits = (m) => { const h = Math.floor(mod(m, 1440) / 60) % 12 || 12, q = Math.floor(mod(m, 60)); return `${h}:${String(q).padStart(2, "0")}`; };
  const cuckoo = (x, y, s, t, { open = 0, m = 0, red = 0, shake = 0 }) => at2(x, y, () => {
    const a = 0.35 * Math.sin(t * Math.PI); line([[0, 80], [Math.sin(a) * 120, 80 + Math.cos(a) * 92]], "#7A4B2A", 8); circ(Math.sin(a) * 120, 80 + Math.cos(a) * 92, 24, C.yelS); circ(Math.sin(a) * 120 - 3, 77 + Math.cos(a) * 92, 19, C.yel);
    rect(-100, -66, 206, 164, "#7E3F22", 14); rect(-100, -70, 198, 162, "#C07A3E", 14);
    rect(-41, -70, 82, 80, "#7E3F22", 12); rect(-34, -64, 68, 70, C.ink, 8); [-1, 1].forEach((q) => at2(q * 34, 0, () => { rect(q > 0 ? -34 : 0, -64, 34, 70, "#FFD868", 6); circ(q > 0 ? -26 : 26, -28, 4, "#7E3F22"); }, { sx: Math.max(0.12, 1 - open * 0.95), sy: 1 }));
    g.beginPath(); g.moveTo(-134, -62); g.lineTo(0, -156); g.lineTo(134, -62); g.closePath(); fill("#8E2B5C"); g.strokeStyle = "#8E2B5C"; g.lineWidth = 18; g.lineJoin = "round"; g.stroke(); line([[-134, -66], [0, -160], [134, -66]], "#D9497F", 11); star(0, -100, 17, C.yel);
    rect(-86, 22, 170, 62, C.ink, 12); text(digits(m), 0, 72, 56, red ? "#FF8A7D" : "#7DF5C6");
  }, { s, r: shake * Math.sin(t * 60) * 0.05 });
  const coil = (x0, y0, x1, y1, n = 9) => { const p = [], dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1; for (let i = 0; i <= n * 2; i++) { const k = i / (n * 2), q = i === 0 || i === n * 2 ? 0 : (i % 2 ? 1 : -1) * 15; p.push([x0 + dx * k - (dy / L) * q, y0 + dy * k + (dx / L) * q]); } line(p, "#7D74B8", 9); line(p, "#E4DFFA", 5); };
  const say = (s, x, y, size, k, { tx = 1, bg = "#FFFFFF", fg = "#E8364F" } = {}) => { if (k > 0) at2(x, y, () => { g.font = `800 ${size}px Outfit`; const w = g.measureText(s).width + size * 0.9, h = size * 1.5; poly([[tx * w * 0.24, h * 0.3], [tx * w * 0.44, h * 0.3], [tx * (w * 0.5 + 34), h * 0.5 + 36]], bg); rect(-w / 2, -h / 2 + 8, w, h, "rgba(27,17,71,.3)", h * 0.4); rect(-w / 2, -h / 2, w, h, bg, h * 0.4); text(s, 0, size * 0.35, size, fg); }, { s: k }); };

  // ---------- the neighbours, in bed ----------
  const WHO = [["#FFA071", "#DE7342", "#4C8FF2"], ["#7CCBF7", "#4297CF", "#FF8A7D"], ["#C79BFF", "#9566E0", "#FFC93C"], ["#8BE3B5", "#4DB487", "#FF9CC8"], ["#FFD36B", "#E0A32B", "#8B63DE"], ["#FF9CC0", "#DB668F", "#4CE0B3"]];
  // y is the floor. n: 0 sleeps, 1 wide awake
  const sleeper = (x, y, s, t, { c = WHO[0], n = 0, sd = 0, crown = 0 }) => at2(x, y, () => {
    const up = n > 0.45, j = n * 15 * beat(t + sd * 0.06); rect(-152, -128, 24, 128, "#6B3F86", 9); rect(-146, -34, 298, 26, "#6B3F86", 9); rect(-138, -62, 290, 36, "#EDE4FF", 14); ell(-74, -72, 62, 27, "#FFFFFF", -0.08);
    at2(-62, -94 - j, () => { circ(3, 4, 46, c[1]); circ(0, 0, 45, c[0]); mood(18, -4, 15, up ? 24 : 18, t, c[1], up ? { sd, o: { look: [0.15, -1], shock: 0.35 }, mouth: -1 } : { zz: 1, sd }); if (up) [-18, 18].forEach((q) => { g.beginPath(); g.arc(q, 6, 15, 0.7, Math.PI - 0.7); g.lineWidth = 4; g.strokeStyle = c[1]; g.stroke(); }); crown ? poly([[-28, -34], [-32, -66], [-14, -50], [0, -72], [14, -50], [32, -66], [28, -34]], C.yel) : nightcap(2, -36, 0.62, [c[2], mix(c[2], C.ink, 0.25)], -0.1); }, { r: up ? 0 : -0.14 });
    rect(-34, -102 - j * 0.6, 188, 80 + j * 0.6, c[2], 30); rect(-34, -102 - j * 0.6, 188, 22, C.cream, 11); [40, 86, 130].forEach((q, i) => circ(q, -50 - j * 0.4 + (i % 2) * 12, 7, "rgba(255,255,255,.45)")); if (!up) zzz(-26, -146, t, sd, 0.9);
  }, { s });
  const reader = (x, y, s, t, { c = WHO[0], n = 0, sd = 0 }) => at2(x, y, () => {
    const up = n > 0.45, j = n * 13 * beat(t + sd * 0.06); rect(-58, -96 - j, 116, 110, c[2], 40); circ(3, -108 - j, 46, c[1]); circ(0, -112 - j, 45, c[0]); at2(0, -112 - j, () => { mood(18, -4, 15, up ? 23 : 18, t, c[1], up ? { sd, o: { look: [0.1, -1], shock: 0.35 }, mouth: -1 } : { sd, o: { look: [0.3 * Math.sin(t * 1.4 + sd), 0.9], lid: 0.3 }, mouth: 1 }); });
    rect(-146, -30, 292, 40, "#8E5A34", 10); rect(-146, -34, 292, 16, "#C78A52", 8); const b = -34 - j * 0.5; poly([[0, b - 8], [-70, b - 22], [-70, b - 62], [0, b - 48]], c[1]); poly([[0, b - 8], [70, b - 22], [70, b - 62], [0, b - 48]], c[1]); poly([[0, b - 12], [-62, b - 25], [-62, b - 60], [0, b - 47]], "#FFFDF6"); poly([[0, b - 12], [62, b - 25], [62, b - 60], [0, b - 47]], "#EDE4FF"); rect(100, -66, 26, 34, "#FFFDF6", 6);
  }, { s });
  const under = (c, t, n, crown = 0, day = 0) => {
    const b = mix(c, C.ink, 0.62); rect(-20, FL + 84, W + 40, H, b); rect(-20, FL + 84, W + 40, 12, mix(c, C.ink, 0.2));
    for (let q = 0; q < 9; q++) { const x = 190 + (q % 3) * 350, y = 1282 + Math.floor(q / 3) * 212, e = clamp(n * 1.5 - 0.5 * rnd(q + 3)), wall = day ? mix(mix(c, "#FFE3B0", 0.5), "#FF8A5C", 0.3 * e) : mix(mix(b, "#4A50B8", 0.34), "#FFA45C", 0.42 * e);
      rect(x - 163, y, 326, 194, wall, 22); clip(() => box(x - 163, y, 326, 194, 22), () => { if (!day) circ(x + 96, y + 34, 90, `rgba(255,222,140,${0.3 * e})`); line([[x + 96, y - 4], [x + 96, y + 22]], C.ink, 5); poly([[x + 84, y + 20], [x + 108, y + 20], [x + 126, y + 46], [x + 66, y + 46]], e > 0.4 ? "#FFE08A" : mix(wall, "#FFFFFF", 0.16)); (day ? reader : sleeper)(x + 2, y + 188, 0.86, t, { c: WHO[(q * 5 + 1) % 6], n: e, sd: q, crown }); }); }
  };

  // ---------- places ----------
  const back = ([w, l], y = 760) => { rect(-20, -20, W + 40, FL + 60, w); halo(540, y, [980, 760, 540, 350], [0.12, 0.26, 0.42, 0.58].map((q) => mix(w, l, q))); };
  const floor = (c) => { rect(-20, FL, W + 40, 84, c); rect(-20, FL, W + 40, 9, "rgba(255,255,255,.22)"); for (let i = 0; i < 7; i++) { const x = 60 + i * 160; line([[x, FL + 12], [540 + (x - 540) * 1.1, FL + 82]], "rgba(255,255,255,.08)", 4); } };
  const HOURS = [[0, "#171A52"], [5, "#2A2F7E"], [7, "#FFB07C"], [9, "#6CCBF2"], [17, "#6CCBF2"], [19, "#FF8A6B"], [20.5, "#3A2F86"], [24, "#171A52"]];
  const sky = (h) => { let i = 0; while (i < HOURS.length - 2 && h >= HOURS[i + 1][0]) i++; return mix(HOURS[i][1], HOURS[i + 1][1], (h - HOURS[i][0]) / (HOURS[i + 1][0] - HOURS[i][0])); };
  const moon = (x, y, r) => { circ(x, y, r * 1.5, "rgba(255,246,227,.1)"); circ(x, y, r, "#FFF1C9"); [[-0.35, -0.2, 0.2], [0.25, 0.3, 0.26], [0.3, -0.4, 0.13]].forEach(([a, b, q]) => circ(x + a * r, y + b * r, q * r, "#F0DDA8")); };
  const stars = (t, n, y0, y1, sd = 0) => { for (let i = 0; i < n; i++) spark(1080 * rnd(i * 3 + sd), lerp(y0, y1, rnd(i * 5 + 1 + sd)), 5 + 7 * rnd(i + 9) * (0.6 + 0.4 * Math.sin(t * 3 + i * 2)), "rgba(255,246,227,.75)"); };
  const skyline = (x, y, w, c, lit, n = 6, sd = 0) => { for (let i = 0; i < n; i++) { const h = 70 + 130 * rnd(i * 7 + sd), bw = w / n; rect(x + i * bw, y - h, bw - 5, h + 6, c, 5); for (let j = 0; j < 4; j++) for (let k = 0; k < 2; k++) if (j * 32 < h - 30) rect(x + i * bw + 8 + k * (bw - 14) * 0.5, y - h + 14 + j * 32, 12, 15, rnd(i * 13 + j * 5 + k + sd) < lit ? "#FFE08A" : mix(c, "#FFFFFF", 0.14), 3); } };
  const windowPane = (x, y, w, h, hr, bars = 1) => { rect(x - 14, y - 14, w + 28, h + 28, "#FFFDF6", 16); clip(() => box(x, y, w, h, 8), () => { const c = sky(hr), nt = hr < 6 || hr > 19.5 ? 1 : 0; rect(x, y, w, h, c); const sd = (hr - 6) / 13, md = mod(hr - 18.5, 24) / 11.5; if (sd > -0.1 && sd < 1.1) { circ(x + w * sd, y + h * (0.9 - 0.7 * Math.sin(clamp(sd) * Math.PI)), w * 0.14, "#FFD868"); } if (md < 1.1) moon(x + w * (0.1 + md * 0.95), y + h * (0.86 - 0.62 * Math.sin(clamp(md) * Math.PI)), w * 0.11); skyline(x, y + h, w, mix(c, C.ink, 0.45), nt ? 0.6 : 0, Math.round(w / 44), 3); }); if (bars) rect(x + w / 2 - 5, y, 10, h, "#FFFDF6"); };

  // ---------- 1. the living room is a stadium until eleven ----------
  const ELEVEN = at("vo01", 1), WHIS = at("vo01", 6), MX = 480;
  function gig(t) { // time below zero runs into the first frame
    const run = t < 0, SP = -2.55, UP = -1.12, L = run ? pr(t, UP, 0.4) : 1 - pr(t, WHIS - 0.08, 0.24, E.io), big = run ? pr(t, UP, 0.55, E.back) : 1 - pr(t, WHIS - 0.08, 0.4, E.back), spin = run ? E.io(clamp((t - SP) / 1.42)) : 0;
    const m = run ? lerp(1380, 2819, spin) : t < ELEVEN - 0.02 ? 1379 : 1380, stop = !run && t > ELEVEN - 0.02 ? 1 : 0, b = beat(t) * L * (1 - stop), hush = (run && t < UP) || (!run && t > WHIS - 0.08) ? 1 : 0;
    const wall = mix(NIGHT[0], "#A3226E", L), lt = mix(NIGHT[1], "#FF6FA8", L); back([wall, lt], 740);
    if (L > 0.02) for (let i = 0; i < 6; i++) { const a = (stop ? ELEVEN : t) * 0.9 + (i * TAU) / 6; poly([[318, 548], [318 + Math.cos(a - 0.13) * 1400, 548 + Math.sin(a - 0.13) * 1400], [318 + Math.cos(a + 0.13) * 1400, 548 + Math.sin(a + 0.13) * 1400]], `rgba(255,${i % 2 ? 224 : 240},${i % 2 ? 138 : 255},${0.15 * L})`); }
    windowPane(44, 516, 196, 220, mod(m / 60, 24));
    line([[318, 480], [318, 520]], "#FFFFFF", 4); circ(318, 550, 42, mix("#4A4C9E", "#E9E4FF", L)); clip(() => { g.beginPath(); g.arc(318, 550, 42, 0, TAU); }, () => { for (let i = -3; i < 4; i++) { rect(318 + i * 15 + mod((stop ? 0 : t) * 24, 15) - 1, 500, 3, 100, "rgba(70,50,140,.4)"); rect(270, 550 + i * 14, 100, 3, "rgba(70,50,140,.4)"); } }); if (L > 0.3) spark(304, 536, 20 * (0.6 + 0.4 * Math.sin(t * 9)), "#FFFFFF");
    const out = run ? 1 - pr(t, SP - 0.3, 0.26, E.in) : pr(t, ELEVEN + 0.1, 0.34, E.back), dr = run ? 1 - pr(t, SP - 0.08, 0.16) : pr(t, ELEVEN - 0.02, 0.12);
    cuckoo(888, 650, 0.88, t, { open: dr, m, red: m === 1380, shake: hit(t, ELEVEN, 1.2) * (run ? 0 : 1) + (spin > 0 && spin < 1 ? 0.5 : 0) });
    floor(mix("#12103A", "#6E1650", L));
    const ss = lerp(0.46, 0.88, big); [[132, 0], [930, 0.25]].forEach(([x, d], i) => speaker(x, FL + 6, ss, t, { pump: beat(t + d) * L * (1 - stop), hop: 14 * b, zz: hush && !(run && t > SP), sd: i, o: { look: [i ? -0.8 : 0.8, stop ? -0.6 : 0], shock: stop * 0.8 } }));
    const pw = 300, py = 948; rect(MX - pw / 2, py + 6, pw, FL - py + 10, mix("#241A5E", "#7A1D5C", L), 16); rect(MX - pw / 2 - 12, py - 6, pw + 24, 26, mix("#4A4C9E", "#FFD868", L), 13); for (let i = 0; i < 7; i++) circ(MX - 126 + i * 42, py + 40, 9, (i + Math.floor(t * 4)) % 2 && L > 0.4 ? "#FFF6E3" : mix("#33348A", C.yelS, L));
    const sing = run ? (t > UP + 0.2 ? 1 : 0) : 1 - stop, sway = Math.sin(t * TAU), ms = lerp(0.42, 1.02, big), wh = 0.5 + 0.5 * Math.sin(t * 9);
    if (!stop) { stream(170, 780, t, L, { dx: 1, len: 150, up: 190 }); stream(880, 846, t + 0.4, L, { dx: -1, len: 170, up: 24, n: 4 }); }
    mic(MX, py - 4, ms, t, { cape: L > 0.3 ? 1 : 0, sg: L > 0.3 ? (stop ? pr(t, ELEVEN, 0.16, E.back) : 0) : null, tilt: sing * 0.12 * sway + (hush ? 0.1 : 0), r: sing * 0.05 * sway, air: sing * 16 * Math.abs(Math.sin(t * TAU)), sq: hit(t, WHIS + 0.12, 0.6) * (run ? 0 : 0.16),
      aR: hush ? [36, -224] : stop ? [122, -190] : [118 + 14 * sway, -352 - 14 * sway], aL: stop && !hush ? [-122, -190] : hush ? [-88, -90] : [-128, -150 + 16 * sway], o: { look: hush ? [run && t > SP - 0.1 ? 0.9 : 0.7, -0.5] : stop ? [1, -0.5] : [0, 0], shock: stop && !hush ? 0.9 : 0 }, open: hush ? 0.12 + 0.16 * wh : stop ? 0.5 : 0.6 + 0.4 * Math.abs(Math.sin(t * TAU)) });
    if (hush) { const k = mod(t * 0.9, 1); note(MX + 40 + 60 * k, 800 - 44 * k, 0.5 * Math.sin(k * Math.PI), C.mint, 0.2); }
    if (!run) poof(MX, 880, 96, t, WHIS - 0.02); else burst(MX, 770, 220, t, UP + 0.18, "#FFE08A", 14);
    if (out > 0.02) { const gx = lerp(888, 716, out), gy = lerp(660, 776, out); coil(888, 626, gx + 20, gy - 66 * out); guard(gx, gy, lerp(0.34, 0.96, out), -1, { t, legs: false, air: 1, w: 1.6 + 0.3 * Math.sin(t * 6), open: !run && t < WHIS + 0.4 ? 0.8 : 0.15, look: [0.8, 0.3], lid: run ? 0.35 : 0 }); }
    if (!run) say("SHHH!", 424, 596, 78, pr(t, WHIS - 0.12, 0.22, E.back) );
    under(mix(NIGHT[1], "#B8327C", L), t, L);
  }

  // ---------- 2. two staircases: the palace has midnight, the condo has eleven ----------
  const YC = at("vo02", 4), MID = at("vo02", 3), EL2 = at("vo02", 8);
  const steps = (c, x0) => { for (let i = 0; i < 6; i++) { rect(x0 + i * 92, 826 + i * 32, 1200, 260, i % 2 ? c[0] : c[1]); rect(x0 + i * 92, 826 + i * 32, 1200, 7, "rgba(255,255,255,.3)"); } };
  const stepY = (x, x0) => 826 + clamp(Math.floor((x - x0) / 92), 0, 5) * 32;
  function cinder(t) {
    const P = pr(t, YC - 0.36, 0.62, E.io); back(["#1B2069", "#5560C8"], 700); stars(t, 26, 40, 700); moon(840 - 190 * P, 596, 74);
    if (P < 1) at2(-1080 * P, 0, () => {
      const v = ["#8E7FE8", "#7566D2", "#B7ABFA"]; [[34, 630, 96], [430, 650, 92]].forEach(([x, y, w]) => { rect(x, y, w, 420, v[1]); poly([[x - 16, y], [x + w / 2, y - 104], [x + w + 16, y]], PINK[1]); rect(x + w / 2 - 15, y + 40, 30, 52, "#FFE08A", 15); }); rect(138, 590, 284, 460, v[0]); rect(376, 590, 46, 460, v[1]); for (let i = 0; i < 6; i++) rect(132 + i * 51, 566, 36, 34, v[0], 5);
      circ(280, 692, 86, C.yelS); circ(280, 692, 74, "#FFFDF6"); for (let i = 0; i < 12; i++) at2(280, 692, () => rect(-3, -66, 6, i % 3 ? 10 : 18, C.ink, 3), { r: (i / 12) * TAU }); const mh = -0.62 * (1 - pr(t, MID - 0.75, 0.7, E.io)); at2(280, 692, () => rect(-5, -40, 10, 44, C.ink, 5), { r: mh / 6 }); at2(280, 692, () => rect(-4, -60, 8, 64, C.coral, 4), { r: mh }); circ(280, 692, 8, C.ink); burst(280, 692, 100, t, MID, C.yelL, 12);
      rect(222, 830, 116, 200, "#5B4BB8", 58); rect(232, 842, 96, 190, "#FFD868", 48); steps(["#C9BFFF", "#AFA2F5"], 330);
      const k = clamp((t - Z.cinder[0] - 0.1) / (MID + 0.25 - Z.cinder[0])), x = lerp(340, 780, k), y = stepY(x, 330), sh = pr(t, MID - 0.62, 0.3);
      if (sh > 0) at2(560, 922 - 30 * Math.sin(sh * Math.PI), () => { g.beginPath(); g.moveTo(-34, -40); g.quadraticCurveTo(-20, -12, 34, -10); g.lineTo(38, 0); g.lineTo(-6, 0); g.quadraticCurveTo(-22, -4, -26, 0); g.lineTo(-36, 0); g.closePath(); fill("#C9F1FF"); spark(-8, -40, 20 * (0.6 + 0.4 * Math.sin(t * 8)), "#FFFFFF"); }, { s: 1.2 });
      const hop = 16 * Math.abs(Math.sin(t * 11)); bird("hornbill", x, y - hop, { t, s: 1.12, look: [-0.8, -0.4], shock: 0.6, open: 0.6, w: -1.9 + 0.2 * Math.sin(t * 20), legs: true, air: 1 }); at2(x - 4, y - hop - 1, () => { g.beginPath(); g.moveTo(-46, -92); g.quadraticCurveTo(0, -78, 48, -92); g.quadraticCurveTo(78, -50, 96, -16); for (let i = 0; i < 6; i++) g.quadraticCurveTo(80 - i * 32, 6, 64 - i * 32, -16); g.quadraticCurveTo(-80, -50, -46, -92); g.closePath(); fill("#FFD868"); [[-60, -40], [-10, -46], [44, -40], [16, -66], [-34, -68]].forEach(([a, c], i) => spark(a, c, 10 + 4 * Math.sin(t * 7 + i), "#FFFFFF")); rect(-46, -100, 94, 16, PINK[0], 8); poly([[4, -166], [0, -200], [16, -184], [26, -210], [36, -184], [52, -200], [46, -166]], C.yel); }, { s: 1.12 });
      const pk = pr(t, MID - 0.02, 0.2, E.back), ps = lerp(1, 0.42, pk); at2(944, 1036, () => { if (pk < 0.5) [-62, 62].forEach((q) => { circ(q, 0, 32, C.yelS); circ(q, 0, 18, "#7E3F22"); for (let i = 0; i < 6; i++) at2(q, 0, () => rect(-2, -30, 4, 30, C.yel), { r: (i / 6) * TAU - t * 3 }); }); [[-52, "#E87511"], [52, "#D8650B"], [0, "#FF9F1C"]].forEach(([q, c]) => ell(q, -88, 58, 78, c)); rect(-8, -190, 18, 34, "#2F9E6B", 7); face(26, -100, 17, -62, t, "#D8650B", { sd: 2, o: { look: [-1, -0.3], shock: pk ? 0.7 : 0 }, mouth: -1, open: pk ? 0.4 : 0 }); }, { s: ps }); poof(944, 960, 120, t, MID);
      under("#5560C8", t, hit(t, MID, 1.4) * 0.95, 1);
    });
    if (P > 0) at2(1080 - 1080 * P, 0, () => {
      const c = "#3546A8"; rect(44, 500, 440, 560, c); rect(410, 500, 74, 560, "#2B3990"); for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) rect(70 + i * 86, 668 + j * 60, 58, 38, rnd(i * 5 + j * 11) > 0.5 && t < EL2 + 0.1 + 0.3 * rnd(i + j * 4) ? "#FFE08A" : "#5667CB", 7);
      const n = t > EL2 - 0.04; rect(78, 524, 330, 118, C.ink, 20); at2(243, 584, () => text(n ? "11:00" : "10:59", 0, 33, 102, n ? "#FF8A7D" : "#7DF5C6"), { s: 1 + 0.16 * hit(t, EL2 - 0.04, 0.6) });
      rect(204, 816, 160, 220, "#22307F", 14); rect(218, 830, 132, 210, "#FFD868", 10); rect(184, 800, 200, 26, C.coral, 10); steps(["#7D8BE6", "#6675D8"], 330);
      const k = clamp((t - YC + 0.1) / (EL2 + 0.2 - YC)), x = lerp(350, 760, k), y = stepY(x, 330), bt = pr(t, EL2 - 0.75, 0.3); if (bt > 0) at2(540, 890 - 30 * Math.sin(bt * Math.PI), () => { rect(-24, -54, 54, 42, "#8B63DE", 11); rect(-26, -18, 72, 18, C.cream, 7); spark(30, -58, 18 * (0.6 + 0.4 * Math.sin(t * 8)), "#FFFFFF"); });
      mic(x, y, 0.82, t, { walk: 1, air: 14 * Math.abs(Math.sin(t * 11)), r: 0.12, sg: 1, tilt: -0.08, boots: [bt > 0 ? 0 : 1, 1], aL: [-118, -200], aR: [112, -210 + 20 * Math.sin(t * 14)], o: { look: [-0.9, -0.6], shock: 0.8 }, open: 0.7 });
      const pk = pr(t, EL2 - 0.02, 0.2, E.back); speaker(944, 1026 + 14 * pk, lerp(0.8, 0.36, pk), t, { wheels: pk < 0.5, pump: beat(t) * (1 - pk), sd: 3, o: { look: [-1, -0.4], shock: 0.5 } }); poof(944, 930, 120, t, EL2);
      under("#5560C8", t, 1 - pr(t, EL2 + 0.05, 0.3));
    });
  }

  // ---------- 3. the dial goes to 11, and then the goose turns it down ----------
  const BY = at("vo03", 2), LOW = at("vo03", 7), SLP = at("vo03", 12);
  function law(t) {
    const d = pr(t, LOW - 0.34, 0.44, E.io), n = 1 - pr(t, LOW + 0.05, 0.5), v = lerp(11, 1, d) + (d <= 0 ? 0.1 * Math.sin(t * 40) : 0), slp = t > SLP - 0.1 ? 1 : 0; back([mix(TEAL[2], TEAL[0], 0.3 + 0.7 * n), TEAL[1]], 760);
    if (n > 0.05) [0, 1, 2, 3].forEach((i) => { const k = mod(t * 1.4 + i / 4, 1); g.beginPath(); g.arc(390, 760, 250 + 460 * k, 0, TAU); g.lineWidth = 26 * (1 - k) * n; g.strokeStyle = "rgba(255,246,227,.22)"; g.stroke(); });
    floor(mix(TEAL[2], C.ink, 0.2)); const sh = n * 5 * Math.sin(t * 55); ell(390, FL + 30, 380, 16, "rgba(10,10,40,.4)");
    at2(390 + sh, 0, () => { rect(-338, 506, 688, 520, "#1A1450", 40); rect(-338, 500, 672, 516, "#33287F", 40); rect(-316, 522, 628, 472, "#4537A0", 28); for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) circ(-288 + i * 72, 548 + j * 26, 0, C.ink);
      const cy = 730, R = 118; for (let i = 0; i <= 10; i++) { const a = (-220 + i * 26) * (Math.PI / 180), on = i + 1 <= v + 0.4; text(String(i + 1), Math.cos(a) * 184, cy + Math.sin(a) * 184 + 16, i === 10 || i === 0 ? 56 : 42, on ? (i > 7 ? "#FF8A7D" : "#FFE08A") : "#7D70D8"); }
      circ(0, cy + 8, R + 8, "#1A1450"); circ(0, cy, R + 6, "#DDD3F6"); circ(0, cy, R - 6, "#F6F1FF"); const a = (-220 + (v - 1) * 26 + 90) * (Math.PI / 180); at2(0, cy, () => { rect(-10, -R - 2, 20, 62, PINK[0], 9); }, { r: a });
      mood(38, cy - 8, 27, cy + 42, t, "#C9BDEB", slp ? { zz: 1 } : { o: { look: [0.8, -0.2], shock: n * 0.4 }, open: n * 0.8, mouth: 1 }); if (slp) nightcap(0, cy - 92, 1.5 * pr(t, SLP - 0.1, 0.22, E.back));
      rect(-300, 900, 596, 84, "#C9BDEB", 18); rect(-300, 896, 596, 82, C.cream, 18); g.font = "800 37px Outfit"; const hl = pr(t, BY + 0.1, 0.3); const w = g.measureText("\u201c\u2026at a ").width, w2 = g.measureText("low volume").width, full = g.measureText("\u201c\u2026at a low volume after 11.00 p.m.\u201d").width, x0 = -2 - full / 2; rect(x0 + w - 7, 914, (w2 + 14) * hl, 48, C.yel, 9); text("\u201c\u2026at a low volume after 11.00 p.m.\u201d", x0, 951, 37, C.ink, { al: "left" }); });
    // the rope goes from the dial to the goose
    const a = (-220 + (v - 1) * 26) * (Math.PI / 180), hx = 390 + Math.cos(a) * 118, hy = 730 + Math.sin(a) * 118, pull = d > 0 && d < 1 ? 1 : 0, gx = lerp(884, 912, d), come = pr(t, Z.law[0] + 0.3, 0.4, E.back), gg = lerp(1300, gx, come);
    circ(hx, hy, 17, C.yelS); line([[hx, hy], [gg - 92, GY - 150]], "#7E3F22", 12); line([[hx, hy], [gg - 92, GY - 150]], "#E9B872", 7); guard(gg, GY, 1.5, -1, { t, look: [slp ? 0.3 : 0.8, slp ? 0.6 : -0.2], w: 0.35 - 0.3 * pull, shock: pull * 0.3, lid: slp ? 0.3 : pull * 0.3, open: pull * 0.4 });
    under(TEAL[1], t, n);
  }

  // ---------- 4. the midnight band ----------
  const BT = [5, 7, 9, 11].map((i) => at("vo04", i)), GTR = at("vo04", 13);
  const telly = (x, y, s, t, p) => { const { loud = 0 } = p; ell(x, y + 2, 120 * s, 11 * s, "rgba(16,8,48,.34)"); at2(x, y, () => { line([[-50, -40], [-72, -4]], C.ink, 13); line([[50, -40], [72, -4]], C.ink, 13); line([[-8, -250], [-60, -318]], "#DDD3F6", 7); line([[8, -250], [58, -326]], "#DDD3F6", 7); circ(-60, -318, 10, C.yel); circ(58, -326, 10, C.yel); rect(-124, -256, 254, 226, "#B83A50", 30); rect(-124, -260, 246, 222, C.coral, 30); rect(-106, -242, 172, 186, C.ink, 24); clip(() => box(-98, -234, 156, 170, 18), () => { if (loud) ["#FFC93C", "#4CE0B3", "#7FD8FF", "#FF9CC8", "#FFF6E3"].forEach((c, i) => rect(-98 + mod(i * 32 + t * 160, 160), -234, 33, 170, c)); else rect(-98, -234, 156, 170, p.zz ? "#5A55B0" : "#9BE8FF"); }); at2(-20, 0, () => mood(32, -164, 23, -108, t, "#6AB7DA", p)); circ(94, -214, 17, C.cream); circ(94, -166, 17, C.yel); [0, 1, 2].forEach((i) => rect(80, -128 + i * 18, 28, 8, "#B83A50", 4)); }, { s }); };
  const blender = (x, y, s, t, p) => { const { loud = 0 } = p; ell(x, y + 2, 92 * s, 11 * s, "rgba(16,8,48,.34)"); at2(x + loud * 7 * Math.sin(t * 70), y, () => { poly([[-62, -84], [62, -84], [84, -4], [-84, -4]], C.mintS); g.strokeStyle = C.mintS; g.lineWidth = 12; g.lineJoin = "round"; g.stroke(); poly([[-62, -86], [44, -86], [62, -8], [-84, -8]], C.mint); circ(0, -42, 19, C.cream); at2(0, -42, () => rect(-3, -17, 6, 18, C.coral, 3), { r: loud ? 2 : -0.8 }); const J = () => { g.beginPath(); g.moveTo(-84, -326); g.lineTo(84, -326); g.lineTo(62, -90); g.lineTo(-62, -90); g.closePath(); }; J(); fill("rgba(214,240,255,.35)"); clip(J, () => { const lv = -262; g.beginPath(); g.moveTo(-100, 0); for (let i = 0; i <= 10; i++) g.lineTo(-100 + i * 20, lv + (loud ? 26 : 4) * Math.sin(i * 1.1 + t * (loud ? 26 : 3))); g.lineTo(100, 0); g.closePath(); fill("#FF9CC8"); if (loud) for (let i = 0; i < 6; i++) circ(-60 + 120 * rnd(i + Math.floor(t * 12)), -110 - 130 * rnd(i * 3 + Math.floor(t * 12)), 11, "#FF5E9C"); rect(-74, -330, 14, 250, "rgba(255,255,255,.5)", 7); }); rect(-92, -348, 184, 30, C.navy, 12); rect(-26, -372, 52, 30, C.navy, 10); line([[84, -290], [122, -270], [112, -160], [70, -150]], "#CFE9F7", 14); mood(30, -196, 23, -138, t, "#E86FA5", p); }, { s }); };
  const guitar = (x, y, s, t, p) => { const { loud = 0 } = p; ell(x, y + 2, 92 * s, 11 * s, "rgba(16,8,48,.34)"); at2(x, y, () => { limb([-30, -20], [-34, -8], 0, 0, C.ink, 12); shoe(-34, 0, C.mint); limb([30, -20], [26, -8], 0, 0, C.ink, 12); shoe(26, 0, C.mint); rect(-15, -412, 30, 200, "#7E3F22", 7); rect(-24, -446, 48, 58, "#5E2D17", 12); [-1, 1].forEach((q) => [0, 1].forEach((i) => circ(q * 30, -430 + i * 24, 8, C.yel))); circ(5, -114, 96, "#D8650B"); circ(5, -224, 70, "#D8650B"); circ(0, -116, 94, "#FF9F1C"); circ(0, -226, 68, "#FF9F1C"); rect(-66, -196, 132, 60, "#FF9F1C"); circ(0, -104, 36, "#7E3F22"); circ(0, -104, 27, "#3A1530"); const wv = loud ? 5 * Math.sin(t * 90) : 0; [-8, 0, 8].forEach((q) => { g.beginPath(); g.moveTo(q, -390); g.quadraticCurveTo(q + wv * 2, -200, q, -44); g.lineWidth = 2.5; g.strokeStyle = "rgba(255,246,227,.75)"; g.stroke(); }); rect(-34, -50, 68, 13, "#7E3F22", 6); mood(32, -206, 24, -4000, t, "#D8650B", p); }, { s, r: loud ? 0.09 * Math.sin(t * 13) : 0 }); };
  function band(t) {
    let n = -1; BT.forEach((x, i) => { if (t > x - 0.05) n = i; }); const end = pr(t, GTR + 0.42, 0.2), L = n >= 0 ? 1 - end : 0; back(["#20235F", "#4D55B5"], 700);
    windowPane(402, 520, 276, 250, 23.2); stars(t, 10, 500, 760, 4); floor("#141542"); const X = [146, 394, 652, 916], S = [0.98, 0.9, 1.08, 0.86], CO = ["#FF8A7D", "#4CE0B3", "#8FD0FF", "#FFC93C"];
    if (n >= 0 && end < 1) { g.save(); g.globalAlpha *= 0.34 * (1 - end); poly([[X[n] - 52, 506], [X[n] + 52, 506], [X[n] + 176, FL + 70], [X[n] - 176, FL + 70]], CO[n]); g.restore(); ell(X[n], FL + 60, 176 * (1 - end), 20, CO[n] + "66"); }
    [telly, blender, (x, y, s, q, p) => washer(x, y, s, q * (p.loud ? 5 : 1), { ...p, jit: p.loud ? 7 : 0 }), guitar].forEach((fn, i) => {
      const on = n === i && end <= 0 ? 1 : 0, done = n > i || (i === 3 && end > 0), hop = on ? 34 * Math.abs(Math.sin((t - BT[i] + 0.05) * TAU)) : 0; g.save(); if (!on && !done && n >= 0) g.globalAlpha *= 0.72; fn(X[i], GY - hop, S[i], t, { loud: on, zz: done && i !== 2 ? 1 : 0, sd: i * 1.1, joy: 0, o: { look: on ? [0, 0] : [(X[Math.max(n, 0)] - X[i]) / 500, -0.1], lid: i === 2 && done ? 0.95 : on || n < 0 ? 0 : 0.35 }, open: on ? 0.9 : 0, mouth: done ? 1 : -1 }); g.restore();
      const k = done ? pr(t, (i < 3 ? BT[i + 1] : GTR + 0.42) - 0.04, 0.24, E.back) : 0, hy = [250, 366, 250, 288][i]; if (k > 0) { nightcap(X[i] - 6, GY - hy * S[i] - 90 * (1 - k), 1.25 * Math.min(1, k + 0.3), [["#4C8FF2", "#2563D6"], ["#FF8A7D", "#D93A55"], ["#8B63DE", "#5B34B0"], ["#4CE0B3", "#22B08C"]][i]); zzz(X[i] + 60, GY - hy * S[i] - 40, t, i, 1.1); }
      if (on) { stream(X[i] + 60, GY - 240, t, 1, { dx: i === 3 ? -1.1 : 1, len: 130, up: 170, sp: 1.3, n: 4 }); stream(X[i] - 60, GY - 240, t + 0.3, 1, { dx: i === 0 ? 0.2 : -1, len: 110, up: 170, sp: 1.3, n: 4 }); burst(X[i], GY - 170, 190, t, BT[i], CO[i], 14); }
    });
    under("#4D55B5", t, L);
  }

  // ---------- 5. three in the afternoon, and still a nuisance ----------
  const PASS = at("vo05", 6), NUI = at("vo05", 9), NEV = at("vo05", 11), GST = at("vo05", 16), LIN = at("vo05", 18);
  const ticket = (s, half = 0) => { const p = () => { g.beginPath(); if (half < 0) { g.moveTo(-150, -56); g.lineTo(6, -56); g.lineTo(-10, -28); g.lineTo(10, 0); g.lineTo(-10, 28); g.lineTo(6, 56); g.lineTo(-150, 56); } else if (half > 0) { g.moveTo(150, -56); g.lineTo(6, -56); g.lineTo(-10, -28); g.lineTo(10, 0); g.lineTo(-10, 28); g.lineTo(6, 56); g.lineTo(150, 56); } else { g.roundRect(-150, -56, 300, 112, 14); } g.closePath(); }; g.save(); g.scale(s, s); p(); fill(C.yelS); g.translate(0, -5); p(); fill(C.yel); clip(p, () => { rect(-138, -44, 276, 88, C.yelL, 10); text("FREE PASS", 0, 17, 46, "#8E2340"); [-1, 1].forEach((q) => circ(q * 150, 5, 15, "#F6A93A")); }); g.restore(); };
  function day(t) {
    const rip = t - PASS + 0.08, bad = pr(t, NUI - 0.12, 0.2), stop = t > NEV - 0.05 ? 1 : 0, L = 1 - pr(t, NEV - 0.05, 0.25); back(["#F08A2C", "#FFD06B"], 700); const WX = 604;
    rect(-20, -20, W + 40, 500, "#7A2A4E"); for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) rect(-60 + i * 140 + (j % 2) * 70, -10 + j * 70, 128, 58, "#86325A", 8); rect(WX, 480, 520, FL - 480, "#3FA7A0"); circ(860, 760, 230, "#5CBEB4"); rect(WX - 14, 470, 30, FL - 460, "#FFF6E3"); rect(-20, 470, W + 40, 18, "#FFF6E3"); windowPane(640, 520, 140, 150, 15); at2(92, 566, () => { circ(0, 0, 54, "#8E2340"); circ(0, 0, 45, "#FFFDF6"); rect(-4, -36, 8, 40, C.ink, 4); rect(0, -4, 27, 8, C.coral, 4); circ(0, 0, 6, C.ink); });
    floor("#A9551C"); rect(WX + 16, FL, 500, 84, "#236E6B"); rect(WX - 14, FL - 4, 30, 90, "#FFF6E3");
    const p = beat(t, 0.25) * L; if (L > 0.05) [0, 1, 2, 3].forEach((i) => { const k = mod(t * 1.7 + i / 4, 1); g.beginPath(); g.arc(486, 880, 60 + 420 * k, -0.62, 0.42); g.lineWidth = 22 * (1 - k) * L; g.strokeStyle = "rgba(255,255,255,.55)"; g.lineCap = "round"; g.stroke(); });
    speaker(486, GY, 0.86, t, { pump: p, hop: 8 * p, zz: 0, o: { look: [1, 0], shock: 0, lid: stop ? 0.55 : 0 } });
    // the neighbour next door
    const nb = L * (0.4 + 0.6 * bad), jx = nb * 6 * Math.sin(t * 60); at2(880 + jx, GY, () => { rect(-128, -180, 256, 180, "#C22C6C", 44); rect(-104, -226, 208, 150, "#E0508C", 48); }); bird("king", 872 + jx, GY - 66, { t, s: 1.5, f: -1, look: [0.9, 0.1], shock: 0.7 * nb, lid: stop ? 0.2 : 0.1, legs: false, w: lerp(1.7, -1.9, bad * L), air: 1, open: 0 }); at2(880 + jx, GY, () => { rect(-146, -118, 58, 118, "#D23F7D", 26); rect(88, -118, 58, 118, "#D23F7D", 26); rect(-120, -70, 240, 70, "#E0508C", 24); });
    if (bad > 0 && L > 0.1) { [[836, 676, -0.3], [906, 640, 0], [976, 676, 0.3]].forEach(([x, y, r], i) => at2(x, y, () => text("!", 0, 0, 84 * bad, C.coral), { r: r + 0.1 * Math.sin(t * 30 + i) })); }
    const sway = Math.sin(t * TAU) * L; mic(214, GY, 0.98, t, { sg: 0, tilt: 0.1 * sway, air: 12 * Math.abs(sway) * (rip < 0 ? 1 : 0), aL: rip > 0 ? [-116, -210] : [-112, -100], aR: rip > 0 ? [120, -210] : [96, -318], o: { look: rip > 0 ? [0.3, -0.7] : [0, 0], shock: rip > 0 && t < NUI ? 0.7 : 0 }, open: rip > 0 ? (t < NUI ? 0.7 : 0) : 0.8, mouth: rip > 0 ? -1 : 1 });
    const TX = 268, TY = 634; if (rip < 0) { const k = pr(t, Z.day[0] + 0.3, 0.3, E.back); at2(TX, TY - 10 * Math.abs(sway), () => ticket(1), { r: -0.08 + 0.04 * Math.sin(t * 5), s: k }); for (let i = 0; i < 4; i++) spark(TX - 130 + i * 90, TY - 66 + (i % 2) * 130, 22 * k * (0.5 + 0.5 * Math.sin(t * 7 + i * 2)), "#FFFFFF"); } else if (rip < 0.9) [-1, 1].forEach((q) => at2(TX + q * (26 + 150 * rip), TY - 120 * rip + 760 * rip * rip, () => ticket(1, q), { r: q * 1.5 * rip }));
    const gk = pr(t, PASS - 0.42, 0.3); if (gk > 0) { const gy = lerp(200, GY - 262 - 8 * p, gk); guard(490, gy, 1.02, -1, { t, look: [0.8, rip < 0.4 ? 0.2 : 0.5], open: rip < 0 ? 0.9 : 0.05, w: gk < 0.95 ? -0.8 + 0.5 * Math.sin(t * 24) : 1.9, air: 1 }); }
    if (stop) badge(486, GY - 92, 58, 0, pr(t, NEV - 0.02, 0.22, E.back)); burst(486, GY - 92, 84, t, NEV, C.cream);
    under("#E0813A", t, L * 0.95, 0, 1);
  }
  // the guests come as a conga, and the goose puts them in line
  function conga(t) {
    const k = pr(t, LIN - 0.06, 0.24, E.back), wild = 1 - clamp(k), go = 60 * (t - Z.conga[0]); back(["#2F8F6B", "#7ED8A4"], 740); for (let i = 0; i < 4; i++) { const x = 120 + i * 280 - 40; rect(x - 80, 596, 160, FL - 590, "#1E6B50", 14); rect(x - 68, 610, 136, FL - 606, ["#FF8A7D", "#FFC93C", "#7FD8FF", "#C79BFF"][i], 10); circ(x + 46, 816, 9, C.ink); rect(x - 26, 660, 52, 34, "#FFFDF6", 7); text(["7", "8", "9", "10"][i], x, 688, 28, C.ink); }
    floor("#17543F"); rect(-20, GY + 4, W + 40, 9, C.yel);
    const hats = [["#FF4F9A", "#FFC93C"], ["#4C8FF2", "#FFF6E3"], ["#FFC93C", "#D93A55"], ["#8B63DE", "#4CE0B3"]], KD = ["king", "hornbill", "king", "hornbill"], HY = [128, 174, 128, 174], HX = [14, 18, 14, 18];
    [0, 1, 2, 3].forEach((i) => { const s = [1.3, 1.06, 1.3, 1.06][i], x = 48 + i * 186 + go * 0.4 + wild * 34 * Math.sin(t * 9 + i * 2), hop = wild * 74 * Math.abs(Math.sin(t * 8 + i * 1.7)) + (1 - wild) * 9 * Math.abs(Math.sin(t * 10 + i * Math.PI * 0.5)), r = wild * 0.34 * Math.sin(t * 9 + i * 1.9), y = GY - hop; bird(KD[i], x, y, { t: t + i, s, rot: r, look: wild > 0.5 ? [Math.sin(t * 9 + i), -0.4] : [0.8, 0], open: wild > 0.5 && KD[i] === "hornbill" ? 0.9 : 0, w: wild > 0.5 ? -0.9 + 0.6 * Math.sin(t * 16 + i) : 0.15, lid: wild > 0.5 ? 0 : 0.25, air: 1 }); at2(x, y, () => at2(HX[i], -HY[i] - 2, () => { poly([[-26, 4], [26, 4], [0, -62]], hats[i][0]); line([[-15, -20], [15, -20]], hats[i][1], 9); circ(0, -64, 11, hats[i][1]); }), { s, r }); });
    if (wild > 0.4) { stream(120, 760, t, 1, { n: 4, up: 190, sp: 1.1 }); stream(420, 740, t + 0.5, 1, { n: 4, up: 170, sp: 1.1 }); for (let i = 0; i < 22; i++) { const q = mod(t * 0.7 + rnd(i), 1); at2(40 + 800 * rnd(i * 3), 500 + 520 * q, () => rect(-8, -5, 16, 10, NC[i % 5], 3), { r: t * 5 + i }); } }
    guard(946, GY, 1.46, -1, { t, look: [0.9, 0.1], open: wild > 0.5 ? 0.8 : 0.1, w: wild > 0.5 ? 1.2 : -1.4, sq: 0 }); if (t > LIN - 0.1) { say("SHHH!", 700, 590, 62, pr(t, LIN - 0.1, 0.2, E.back)); }
    under("#4FB588", t, 0.95 * wild, 0, 1);
  }

  // ---------- 6. the management is the fairy godmother ----------
  const ASK6 = at("vo06", 3), WRI = at("vo06", 6), WHA = at("vo06", 7), HOW = at("vo06", 11), YES = fin("vo06") + 0.12;
  function wand(t) {
    const y1 = pr(t, YES, 0.3, E.back), on = t > YES ? 1 : 0; back([on ? "#7A2A9A" : PLUM[0], on ? "#E070C0" : PLUM[1]], 740); stars(t, 22, 480, 1000, 11); floor("#3A2180"); const MX6 = 172;
    if (on) for (let i = 0; i < 5; i++) { const a = t * 0.9 + (i * TAU) / 5; poly([[MX6, 780], [MX6 + Math.cos(a - 0.14) * 1200, 780 + Math.sin(a - 0.14) * 1200], [MX6 + Math.cos(a + 0.14) * 1200, 780 + Math.sin(a + 0.14) * 1200]], `rgba(255,230,150,${0.16 * clamp(y1)})`); }
    const lk = pr(t, ASK6 - 0.1, 0.36, E.back); if (lk > 0) at2(500, 770 + 500 * (1 - lk), () => { rect(-168, -238, 352, 486, "rgba(20,8,60,.35)", 24); rect(-176, -246, 352, 486, C.cream, 24); const wr = pr(t, WRI - 0.35, 0.5, E.lin), ln = (y, x0, x1, a) => { const k = clamp(wr * 3 - a); if (k > 0) line([[x0, y], [lerp(x0, x1, k), y]], "#B9A9E8", 9); };
      text("DEAR MANAGEMENT", -146, -188, 29, C.ink, { al: "left" }); ln(-152, -142, 140, 0); ln(-122, -142, 140, 1); ln(-92, -142, 20, 2);
      [[-36, "WHAT", WHA], [120, "HOW LONG", HOW]].forEach(([y, s, at0], i) => { rect(-150, y - 20, 300, 134, i ? "#DDF7EC" : "#FFE6F1", 18); text(s, -132, y + 16, 28, i ? "#17805F" : "#C22C6C", { al: "left" }); const k = pr(t, at0 - 0.05, 0.28, E.back); if (k > 0) at2(74, y + 52, () => { if (!i) { rect(-56, -14, 112, 50, "#FF9CC8", 10); rect(-56, -14, 112, 18, "#FFFFFF", 8); [-32, 0, 32].forEach((q) => { rect(q - 4, -42, 8, 30, ["#4C8FF2", "#4CE0B3", "#8B63DE"][(q + 32) / 32], 3); ell(q, -50 + 2 * Math.sin(t * 20 + q), 6, 10, C.yelS); }); } else { circ(0, 0, 54, "#17805F"); circ(0, 0, 45, "#FFFFFF"); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 40, -Math.PI / 2 - 1.9, -Math.PI / 2 - 1.9 + 2.6 * pr(t, HOW, 0.5, E.io)); g.closePath(); fill(C.mint); at2(0, 0, () => rect(-3.5, -40, 7, 42, C.ink, 3), { r: -1.9 + 2.6 * pr(t, HOW, 0.5, E.io) }); circ(0, 0, 6, C.ink); } }, { s: k }); });
      if (y1 > 0) at2(84, -112, () => { rect(-92, -44, 184, 88, "#FFFFFF", 16); g.lineWidth = 9; g.strokeStyle = C.mintS; box(-86, -38, 172, 76, 12); g.stroke(); text("YES", 0, 25, 68, C.mintS); }, { s: lerp(1.6, 0.86, clamp(y1)), r: -0.12, a: clamp(y1 * 2) }); }, { r: -0.03 + 0.012 * Math.sin(t * 2) });
    burst(560, 600, 120, t, YES + 0.02, C.yelL, 14); const w = t < WRI + 0.2 && t > ASK6 ? 1 : 0;
    mic(MX6, GY, on ? lerp(0.7, 0.98, clamp(y1)) : 0.7, t, { cape: on, sg: on ? 0 : null, c: on ? PINK : ["#B58FB5", "#94709A", "#D3B5D3"], tilt: on ? 0.12 * Math.sin(t * TAU) : 0.06, air: on ? 30 * Math.abs(Math.sin(t * TAU)) : 0, aR: on ? [118, -350] : w ? [128, -210 + 12 * Math.sin(t * 22)] : [110, -130], aL: on ? [-122, -300] : [-90, -120], o: { look: on ? [0, 0] : [0.8, -0.4] }, open: on ? 0.9 : 0, mouth: t < ASK6 ? -1 : 1 }); if (w) at2(MX6 + 92, GY - 158 + 8 * Math.sin(t * 22), () => { rect(-7, -78, 14, 70, C.yel, 4); poly([[-7, -10], [7, -10], [0, 10]], "#7E3F22"); }, { r: -0.7 });
    poof(MX6, 930, 104, t, YES); const gx = 880, gy = 936, tap = hit(t, YES - 0.08, 0.7) * (t > YES - 0.1 ? 1 : 0), wr = -0.95 + 0.1 * Math.sin(t * 4) - 0.45 * tap; hover(gx, gy, 1.36, -1, t, { look: [0.8, 0.1], open: on * 0.7, lid: 0.1 }); const gyy = gy + 12 * Math.sin(t * 5);
    at2(gx - 66, gyy - 56, () => { rect(-6, -128, 12, 140, "#FFFFFF", 6); star(0, -146, 40, C.yel, t * 1.5); circ(0, 6, 15, C.goose); }, { r: wr }); for (let i = 0; i < 7; i++) { const k = mod(t * 0.9 + i / 7, 1); spark(gx - 66 + Math.sin(wr) * 146 - 70 * k + 40 * Math.sin(i * 5), gyy - 56 - Math.cos(wr) * 146 + 170 * k, 17 * (1 - k), NC[i % 5]); }
    under(on ? "#B14FB0" : PLUM[1], t, 0);
  }

  // ---------- 7. go back at night and listen ----------
  const BK = at("vo07", 4), NGT = at("vo07", 6), LIS = at("vo07", 9);
  function visit(t) {
    const k = pr(t, NGT - 0.34, 0.5, E.io), hr = lerp(14, 23, k), ear = pr(t, at("vo07", 7) - 0.1, 0.34, E.io), rv = pr(t, LIS - 0.06, 0.34, E.back); back([mix("#B4532F", "#232462", k), mix("#F0A05C", "#454AA6", k)], 700); windowPane(560, 520, 420, 300, hr); tag("FOR SALE", 770, 512, 34, C.coral, "#FFF", {});
    floor(mix("#7A3524", "#17163F", k)); if (k < 1) { g.save(); g.globalAlpha *= 0.35 * (1 - k); poly([[560, FL], [980, FL], [900, FL + 84], [420, FL + 84]], "#FFFFFF"); g.restore(); }
    line([[330, 480], [330, 520]], mix("#FFE3B8", "#9A97D8", k), 6); poly([[306, 520], [354, 520], [382, 562], [278, 562]], mix("#FFE3B8", "#FFD868", k * (1 - rv)));
    // what is behind the wall
    if (rv > 0) { circ(206, 742, 208 * rv, "#FFFFFF"); clip(() => { g.beginPath(); g.arc(206, 742, 194 * Math.max(rv, 0), 0, TAU); }, () => { rect(0, 500, 460, 500, "#C22C6C"); halo(206, 720, [230, 150], ["#E0508C", "#FF7FB2"]); for (let i = 0; i < 5; i++) { const a = t * 1.5 + (i * TAU) / 5; poly([[206, 600], [206 + Math.cos(a - 0.15) * 500, 600 + Math.sin(a - 0.15) * 500], [206 + Math.cos(a + 0.15) * 500, 600 + Math.sin(a + 0.15) * 500]], "rgba(255,240,180,.2)"); } rect(0, 896, 460, 80, "#6E1650"); const b = beat(t); speaker(84, 906, 0.5, t, { pump: b, hop: 10 * b, sd: 1 }); speaker(330, 906, 0.5, t, { pump: b, hop: 10 * b, sd: 2 }); mic(206, 908, 0.62, t, { sg: 0, tilt: 0.14 * Math.sin(t * TAU), air: 14 * Math.abs(Math.sin(t * TAU)), aR: [116, -350], aL: [-124, -170], open: 0.95 }); }); }
    const hx = lerp(pr(t, Z.visit[0] + 0.1, 0.5) * 560 - 200, 566, ear), wv = rv > 0 ? 1 : 0; if (wv) [0, 1, 2].forEach((i) => { const q = mod(t * 1.8 + i / 3, 1); g.beginPath(); g.arc(206, 742, 214 + 120 * q, -0.95, -0.35); g.lineWidth = 15 * (1 - q); g.strokeStyle = "#FFFFFF"; g.lineCap = "round"; g.stroke(); });
    bird("hornbill", hx, GY, { t, s: 1.62, f: ear > 0.5 ? -1 : 1, look: ear > 0.5 ? [0.9, wv ? 0 : -0.4] : [0.8, -0.3], shock: wv * 0.8, rot: ear * -0.1, w: ear > 0.5 ? -1.5 : 1.9, open: wv * 0.4 });
    const kx = 900; bird("king", kx, GY, { t, s: 1.62, f: -1, look: wv ? [0.2, 0.9] : [0.8, 0], shock: wv * 0.4, w: wv ? -0.9 : k < 0.2 ? -1.3 + 0.25 * Math.sin(t * 7) : 1.7 }); at2(kx - 30, GY - 78, () => poly([[-9, -14], [9, -14], [14, 34], [0, 48], [-14, 34]], C.coral), {}); if (wv) [0, 1, 2].forEach((i) => { const q = mod(t * 1.2 + i / 3, 1); drop(kx + 20 + i * 26, GY - 214 + 90 * q * q, 0.9 * (1 - q)); });
    under(mix("#D0713C", "#3B3C96", k), t, 0.95 * clamp(rv), 0, k < 0.5);
  }

  // ---------- the call to action (senanghomes, as a button) and the titles ----------
  function button(t) {
    const f = at("vo08", 0), n = at("vo08", 1), m = at("vo08", 2), tap = fin("vo08") + 0.04, gone = 1 - pr(t, F - 0.52, 0.2, E.in), k = pr(t, f - 0.05, 0.4, E.back) * gone, p1 = hit(t, tap, 0.35); if (k <= 0) return;
    at2(540, 331, () => { rect(-352, -62, 704, 142, "#8E2340", 44); at2(0, 12 * p1, () => { rect(-352, -74, 704, 138, C.coral, 44); rect(-328, -65, 656, 18, "rgba(255,255,255,.22)", 9); text("Follow senanghomes", 0, 20, 66, "#FFF", { sh: C.coralS }); }); }, { s: 0.88 * k * (1 + 0.04 * hit(t, n, 0.4)) });
    const q = pr(t, m - 0.05, 0.35, E.back) * gone; if (q > 0) at2(540, 426, () => text("for more information like this", 0, 12, 42, C.cream, { sh: C.ink }), { s: q });
  }
  function heads(t) {
    const fit = (s, z) => { g.font = `800 ${z}px Outfit`; return Math.min(z, (z * 800) / g.measureText(s).width); }, one = (a, b, s, size, c, sub, sc, { ss = 50, sa = a } = {}) => { if (b < 90) b -= 0.05; if (t < a - 0.05 || t >= b) return; size = fit(s, size); if (sub) ss = fit(sub, ss); const k = a <= 0 ? 1 : pr(t, a - 0.05, 0.3, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in), u = a <= 0 ? 1 : pr(t, sa - 0.05, 0.3, E.back); at2(512, 322, () => text(s, 0, 28, size, c, { sh: C.ink }), { s: k * o }); if (sub && u > 0) at2(512, 446, () => text(sub, 0, 14, ss, sc, { sh: C.ink }), { s: u * o }); };
    const w = (v, i) => at(v, i) - 0.02, A = C.cream, Y = C.yel, R = "#FFC2BD", M = "#A6F7DC"; const T1 = ["AT 11PM YOUR KARAOKE", 104, A, "HAS TO WHISPER", Y, { ss: 110 }];
    if (t > F - 0.38) return one(F - 0.33, 99, ...T1);
    one(0, w("vo02", 0) - 0.02, ...T1);
    one(w("vo02", 0), w("vo02", 4) - 0.04, "CINDERELLA GOT", 100, A, "UNTIL MIDNIGHT", Y, { ss: 106, sa: w("vo02", 2) }); one(w("vo02", 4), Z.law[0] + 0.12, "YOUR CONDO GETS", 100, A, "UNTIL 11", Y, { ss: 124, sa: w("vo02", 7) });
    one(w("vo03", 0), w("vo03", 3) - 0.02, "IT\u2019S A BY-LAW", 108, Y); one(w("vo03", 3), w("vo03", 8) - 0.04, "AFTER 11PM", 106, A, "KEEP IT LOW", Y, { ss: 116, sa: w("vo03", 5) }); one(w("vo03", 8), Z.band[0] + 0.12, "SO YOUR NEIGHBOURS", 100, A, "CAN SLEEP", M, { ss: 116, sa: w("vo03", 11) });
    one(w("vo04", 0), w("vo04", 4) - 0.04, "AND NOT JUST", 100, A, "KARAOKE", Y, { ss: 116, sa: w("vo04", 3) }); [["THE TV"], ["THE BLENDER"], ["THE WASHING", "MACHINE", 10], ["EVEN", "YOUR GUITAR", 12]].forEach(([s, u, q], i) => one(w("vo04", [4, 6, 8, 11][i]), i < 3 ? w("vo04", [6, 8, 11][i]) - 0.02 : Z.day[0] + 0.12, s, 116, i < 3 ? Y : A, u, Y, { ss: 116, sa: w("vo04", q || 0) }));
    one(w("vo05", 0), w("vo05", 7) - 0.04, "BEFORE 11PM?", 104, A, "STILL NOT A FREE PASS", R, { ss: 100, sa: w("vo05", 2) }); one(w("vo05", 7), Z.conga[0] + 0.1, "BEING A NUISANCE", 100, A, "IS NEVER OK", R, { ss: 112, sa: w("vo05", 10) }); one(w("vo05", 13) + 0.06, Z.wand[0] + 0.12, "KEEP YOUR GUESTS", 100, A, "IN LINE TOO", Y, { ss: 112, sa: w("vo05", 17) });
    one(w("vo06", 0), w("vo06", 3) - 0.02, "ONE BIG NIGHT?", 108, Y); one(w("vo06", 3), w("vo06", 7) - 0.04, "ASK FIRST", 108, A, "IN WRITING", Y, { ss: 112, sa: w("vo06", 5) }); one(w("vo06", 7), Z.visit[0] + 0.12, "WHAT IT IS", 104, A, "AND HOW LONG", Y, { ss: 108, sa: w("vo06", 10) });
    one(w("vo07", 0), w("vo07", 7) - 0.02, "VIEWING A CONDO?", 104, A, "GO BACK AT NIGHT", Y, { ss: 104, sa: w("vo07", 3) }); one(w("vo07", 7), Z.home[0] + 0.12, "THEN JUST", 104, A, "LISTEN", Y, { ss: 124, sa: w("vo07", 9) });
  }
  const NOTES = [
    [0.25, Z.law[0], ["Strata by-laws 2015, by-law 10(3): \u201clow volume\u201d.", "Strata homes in Peninsular Malaysia."]],
    [Z.law[0] + 0.45, Z.band[0], ["By-law 10(3), for your neighbours\u2019 \u201cquiet rest", "or peaceful sleep\u201d."]],
    [Z.band[0] + 0.45, Z.day[0], ["By-law 10(3): \u201cany electrical and electronic", "equipment\u201d and \u201cany musical instrument\u201d."]],
    [Z.day[0] + 0.45, Z.wand[0], ["By-law 10(1) and (2), at any hour: no nuisance", "to other owners, from you or your guests."]],
    [Z.wand[0] + 0.45, Z.visit[0], ["By-law 10(3): \u201cprior written approval for a", "specific function and specific duration\u201d."]],
    [Z.visit[0] + 0.45, Z.home[0], ["Our own tip, not a rule: a home that is quiet", "at 3pm can be loud at 11pm."]],
  ];
  function small(t) { NOTES.forEach(([a, b, ls]) => { if (t < a || t > b + 0.1) return; g.save(); g.globalAlpha *= pr(t, a, 0.25) * (1 - pr(t, b, 0.1)); rect(180, 1174, 720, 20 + ls.length * 32, "rgba(20,10,56,.72)", 16); ls.forEach((s, i) => text(s, 540, 1207 + i * 32, 27, C.cream, { sh: "rgba(10,2,40,.75)", d: 2 })); g.restore(); }); }

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  const irisBy = (path) => (a, b, k) => { a(); if (k > 0) clip(() => path(k), b); };
  // the hand of a clock wipes the old scene away
  const clock = (a, b, k) => { const e = -Math.PI / 2 + TAU * k; irisBy(() => { g.beginPath(); g.moveTo(540, 760); g.arc(540, 760, 1500, -Math.PI / 2, e); g.closePath(); })(a, b, k); if (k > 0.01 && k < 0.99) { line([[540, 760], [540 + Math.cos(e) * 1500, 760 + Math.sin(e) * 1500]], C.cream, 22); circ(540, 760, 34, C.cream); circ(540, 760, 16, C.coral); } };
  const round = irisBy((k) => { g.beginPath(); g.arc(720, 620, 1700 * k * k, 0, TAU); }), starry = irisBy((k) => { const R = 3300 * k * k, r0 = 2 * k; g.beginPath(); for (let i = 0; i < 10; i++) { const a = r0 - Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? R * 0.5 : R; g.lineTo(790 + Math.cos(a) * q, 760 + Math.sin(a) * q); } g.closePath(); });
  const SEQ = [["cinder", clock, cinder], ["law", [0, -1], law], ["band", [1, 0], band], ["day", round, day], ["conga", [1, 0], conga], ["wand", starry, wand], ["visit", [-1, 0], visit], ["home", clock, (t) => gig(t - F)]];
  function world(t) {
    if (t < Z.cinder[0]) return gig(t);
    let i = SEQ.length - 1; while (t < Z[SEQ[i][0]][0]) i--;
    const [n, d, fn] = SEQ[i], a = () => (i ? SEQ[i - 1][2](t) : gig(t)), b = () => fn(t), k = pr(t, ...Z[n], E.io); if (!inside(t, Z[n])) b(); else if (typeof d === "function") d(a, b, k); else push(a, b, k, ...d);
  }
  const scene = (t) => { world(t); heads(t); small(t); button(t); };
  // motion blur only while the camera travels: 16 sub-frames over a 180-degree shutter
  const FAST = Object.values(Z);
  const buf = document.createElement("canvas"); buf.width = W; buf.height = H; const bg = buf.getContext("2d");
  function draw(t) {
    const n = FAST.some((z) => inside(t, z)) ? 16 : 1;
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
