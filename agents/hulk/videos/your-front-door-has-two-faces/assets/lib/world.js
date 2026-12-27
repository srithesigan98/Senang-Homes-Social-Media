// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best and the reels after it.
// A front door is a pupil in uniform: four colours and one whistle -> assembly -> the by-law in chalk -> up the outside of the building -> surprise, you fix it -> the door turns round and its other face is yours -> the fancy door and its approval letter -> the painter tiptoes back in, loops.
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
  const Z = { school: cut("vo02"), board: cut("vo03"), crane: cut("vo04"), broke: cut("vo05"), flip: cut("vo06"), fancy: cut("vo07"), home: cut("vo08") };
  // ---------- things ----------
  const PLUM = ["#5B34B0", "#8B63DE", "#2E1B66"], TEAL = ["#0F6C80", "#27A8A8", "#0B4654"];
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
  const cloud = (x, y, s, c = "rgba(255,255,255,.85)") => at2(x, y, () => { circ(-50, 0, 34, c); circ(0, -18, 48, c); circ(54, 0, 36, c); rect(-84, -2, 174, 36, c, 18); }, { s });
  const confetti = (x, y, t, t0, n = 26, R = 420) => { const k = t - t0; if (k < 0 || k > 1.5) return; for (let i = 0; i < n; i++) { const a = -Math.PI * (0.12 + 0.76 * rnd(i + 4)), v = R * (0.6 + 0.8 * rnd(i * 3 + 1)), q = E.out(clamp(k / 0.7)); at2(x + Math.cos(a) * v * q, y + Math.sin(a) * v * q + 520 * k * k, () => rect(-8, -5, 16, 10, NC[i % 5], 3), { r: k * 8 + i, s: 1.2 * (1 - clamp((k - 1) / 0.5)) }); } };
  const envelope = (x, y, s, r = 0) => at2(x, y, () => { rect(-62, -38, 124, 84, "rgba(16,8,48,.3)", 10); rect(-62, -44, 124, 84, "#FFFDF6", 10); line([[-56, -38], [0, 8], [56, -38]], "#CFC9EE", 6); circ(0, 6, 13, C.coral); }, { s, r });

  // ---------- the skins of a door ----------
  const grid = (dx, dy, fn) => { for (let j = 0, y = -480 + dy / 2; y < 20; j++, y += dy) for (let i = -2; i < 3; i++) fn(i * dx + (j % 2 ? dx / 2 : 0), y, i + j * 5); };
  const RB = ["#FF5E5B", "#FF9F1C", "#FFC93C", "#4CE0B3", "#4C9BFF", "#A06BFF"];
  const SKIN = {
    uni: ["#8A97C9", "#6473B0", () => {}],
    pink: ["#FF4F9A", "#D12F78", () => grid(96, 86, (x, y, i) => heart(x, y, 0.62, "#FF9CC8", 0.2 * Math.sin(i)))],
    tiger: ["#FFA227", "#E0700F", () => { for (let j = 0; j < 8; j++) [-1, 1].forEach((q) => poly([[q * 142, -462 + j * 60], [q * (56 + 18 * (j % 2)), -440 + j * 60], [q * 142, -434 + j * 60]], C.ink)); }],
    rain: ["#FF5E5B", "#C93A6A", () => { for (let i = 0; i < 14; i++) { const y = -640 + i * 58; poly([[-140, y + 90], [140, y - 60], [140, y - 2], [-140, y + 148]], RB[i % 6]); } }],
    dots: ["#4CE0B3", "#1F9C79", () => grid(88, 80, (x, y) => circ(x, y, 20, C.cream))],
    space: ["#4A2BA8", "#2E1B66", (t) => { grid(74, 66, (x, y, i) => spark(x + 16 * Math.sin(i * 7), y, 9 + 6 * Math.sin(t * 4 + i), "#FFE08A")); circ(-84, -120, 34, "#FF9F1C"); line([[-134, -106], [-34, -134]], "#FFE08A", 9); }],
    cow: ["#FFFDF6", "#CFC9EE", () => [[-110, -450, 62, 44], [96, -400, 54, 66], [-96, -250, 52, 40], [84, -190, 66, 48], [-60, -70, 78, 46], [118, -40, 44, 40]].forEach(([x, y, a, b]) => ell(x, y, a, b, C.ink, 0.4))],
    gold: ["#FFC93C", "#D98A12", (t) => grid(84, 74, (x, y, i) => spark(x, y, 17 + 5 * Math.sin(t * 5 + i), "#FFF1B8"))],
  };
  const WILD = ["pink", "tiger", "rain", "dots", "space", "cow", "gold"], UN = "#AEB9E6";

  // the star: a front door. Origin at the ground, 480 high, 270 wide. b rolls over a (k: how far, up: from the bottom)
  function door(x, y, s, t, p = {}) {
    const { a = "uni", b = null, k = 0, up = 0, sx = 1, r = 0, hop = 0, sq = 0, leg = 0, hair = 0, tie = 1, arms = null, knob = 1, ov = null } = p, A = SKIN[a], B = b && SKIN[b], e = up ? -480 * k : -480 + 480 * k, top = B && k > (up ? 0.8 : 0.24) ? B : A;
    if (leg) ell(x, y + 2, 128 * s, 11 * s, "rgba(16,8,48,.3)");
    at2(x, y - hop, () => {
      if (leg) [[-62, 0], [50, 1]].forEach(([q, i]) => { const l = leg > 1 ? Math.max(0, Math.sin(t * 16 + i * Math.PI)) * 26 : 0; limb([q, -60], [q, -16 - l], 0, 0, C.ink, 17); at2(q, -l, () => { rect(-20, -26, 58, 26, "#FFFFFF", 11); rect(-20, -8, 60, 9, "#C9BDEB", 4); }); });
      at2(0, leg ? -44 : 0, () => {
        if (hair > 0.02) for (let i = 0; i < 6; i++) { const q = -90 + i * 36, h = (92 - 9 * Math.abs(i - 2.5) * 2) * hair; poly([[q - 24, -470], [q + 10 * Math.sin(t * 6 + i), -480 - h], [q + 24, -470]], i % 2 ? top[0] : top[1]); }
        const body = () => box(-135, -480, 270, 480, [22, 22, 4, 4]);
        body(); fill(A[0]);
        clip(body, () => {
          A[2](t); if (B && k > 0) clip(() => { g.beginPath(); up ? g.rect(-140, e, 280, 500) : g.rect(-140, -490, 280, e + 490); if (!up && k < 0.99) for (let i = 0; i < 6; i++) g.roundRect(-126 + i * 45, e - 20, 24, 30 + 44 * rnd(i + 2), 12); }, () => { rect(-140, -490, 280, 500, B[0]); B[2](t); });
          rect(110, -490, 30, 500, "rgba(20,10,60,.17)"); rect(-135, -490, 11, 500, "rgba(255,255,255,.25)");
          [-101, 11].forEach((q) => { box(q, -186, 88, 150, 12); g.lineWidth = 8; g.strokeStyle = "rgba(20,10,60,.2)"; g.stroke(); });
        });
        if (hair <= 0.02 && hair >= 0) { g.beginPath(); g.moveTo(-139, -436); g.quadraticCurveTo(-146, -512, -66, -512); g.lineTo(76, -512); g.quadraticCurveTo(146, -512, 139, -430); g.quadraticCurveTo(116, -474, 40, -470); g.quadraticCurveTo(-30, -466, -62, -484); g.quadraticCurveTo(-118, -478, -139, -436); g.closePath(); fill(C.navyS); line([[-60, -510], [-56, -488]], UN, 6); }
        if (knob) { rect(89, -250, 26, 72, C.yelS, 11); circ(102, -214, 19, C.yelS); circ(101, -217, 17, C.yel); circ(96, -222, 5, "#FFF6E3"); }
        if (tie > 0.02) at2(0, -256, () => { poly([[-13, 10], [13, 10], [25, 96], [0, 122], [-25, 96]], C.coral); poly([[2, 10], [13, 10], [25, 96], [0, 122]], C.coralS); poly([[-17, -10], [17, -10], [11, 18], [-11, 18]], C.coral); [-1, 1].forEach((q) => { poly([[0, -2], [q * 74, -18], [q * 62, 28], [q * 30, 32]], "#FFFFFF"); line([[q * 62, 28], [q * 30, 32]], "#CFC9EE", 5); }); }, { s: tie });
        [-94, 94].forEach((q) => ell(q, -318, 20, 12, "rgba(255,94,120,.35)"));
        mood(47, -372, 37, -300, t, top[1], p); if (ov) ov();
        if (arms) arms.forEach((h, i) => { limb([i ? 132 : -132, -236], h, (i ? 1 : -1) * 14, 16, top[1], 21); circ(h[0], h[1], 21, "#FFFFFF"); circ(h[0], h[1] + 3, 15, "#EDE8FF"); });
      });
    }, { sx: s * sx * (1 + sq * 0.6), sy: s * (1 - sq), r });
  }
  const frame = (x, y, s, c = "#F6E7C8", cs = "#CDB07F") => at2(x, y, () => { rect(-170, -516, 346, 516, cs, [20, 20, 0, 0]); rect(-170, -520, 338, 520, c, [20, 20, 0, 0]); rect(-142, -487, 284, 487, "#1A0F45", [22, 22, 0, 0]); }, { s });
  const mat = (x, c = C.coral) => { poly([[x - 128, FL + 16], [x + 128, FL + 16], [x + 150, FL + 56], [x - 150, FL + 56]], mix(c, C.ink, 0.35)); poly([[x - 128, FL + 12], [x + 128, FL + 12], [x + 150, FL + 50], [x - 150, FL + 50]], c); };
  // fifteen more doors on the floors below: they look up at everything, and one day they all turn round
  const below = (c, t, { n = 0, w = () => 0, look = [0, -1], hop = 0, joy = 0 } = {}) => {
    const b = mix(c, C.ink, 0.62); rect(-20, FL + 84, W + 40, H, b); rect(-20, FL + 84, W + 40, 12, mix(c, C.ink, 0.2));
    for (let j = 0; j < 3; j++) { const y = 1282 + j * 212; rect(27, y, 1026, 194, mix(b, c, 0.5), 22); rect(27, y + 176, 1026, 18, mix(b, C.ink, 0.35), [0, 0, 22, 22]);
      for (let i = 0; i < 5; i++) { const q = j * 5 + i, f = clamp(w(q)), wild = f > 0.5; door(130 + i * 205, y + 182, 0.345, t, { a: wild ? WILD[(q * 3 + 2) % 7] : "uni", sx: Math.max(0.05, Math.abs(Math.cos(f * Math.PI))), hop: hop * beat(t + 0.03 * j) + (wild ? 12 * beat(t + q * 0.07) : 0) + n * 9 * Math.abs(Math.sin(t * 13 + q)), hair: wild ? 0.7 : 0, tie: wild ? 0 : 1, sd: q * 0.7, joy: wild ? 1 : joy, open: wild ? 0.7 : n * 0.6, mouth: n > 0.3 ? -1 : 1, o: { look: [look[0] + (2 - i) * 0.25, look[1]], shock: n * 0.7 } }); } }
  };
  // a paint roller as wide as a door; the pole ends in the painter's wing
  const rollr = (x, y, hx, hy, c) => { line([[x - 126, y], [x - 158, y], [x - 158, y + 58], [hx, hy]], C.ink, 17); line([[x - 126, y], [x - 158, y], [x - 158, y + 58], [hx, hy]], "#E9E4FF", 9); rect(x - 126, y - 27, 252, 58, mix(c, C.ink, 0.25), 24); rect(x - 126, y - 30, 252, 54, c, 24); rect(x - 100, y - 20, 176, 11, "rgba(255,255,255,.45)", 6); };
  const pail = (x, y, s, c) => at2(x, y, () => { poly([[-36, -62], [36, -62], [29, 0], [-29, 0]], "#CFC9EE"); poly([[8, -62], [36, -62], [29, 0], [8, 0]], "#A79FDB"); ell(0, -62, 37, 11, "#8F86C9"); ell(0, -62, 31, 8, c); rect(-22, -60, 13, 34, c, 6); }, { s });

  const cap = (x, y, s, f) => at2(x, y, () => { g.beginPath(); g.moveTo(-6, -192); g.quadraticCurveTo(-6, -232, 32, -232); g.quadraticCurveTo(64, -230, 64, -196); g.closePath(); fill(C.navy); rect(-8, -202, 98, 14, C.ink, 7); circ(38, -213, 8, C.yel); }, { sx: s * f, sy: s });
  const guard = (x, y, s, f, o) => { bird("goose", x, y, { s, f, ...o }); if (!o.sq && !o.rot) cap(x, y - (o.air || 0), s, f); };
  const coil = (x0, y0, x1, y1, n = 9) => { const p = [], dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1; for (let i = 0; i <= n * 2; i++) { const k = i / (n * 2), q = i === 0 || i === n * 2 ? 0 : (i % 2 ? 1 : -1) * 15; p.push([x0 + dx * k - (dy / L) * q, y0 + dy * k + (dx / L) * q]); } line(p, "#7D74B8", 9); line(p, "#E4DFFA", 5); };
  const say = (s, x, y, size, k, { tx = 1, bg = "#FFFFFF", fg = "#E8364F" } = {}) => { if (k > 0) at2(x, y, () => { g.font = `800 ${size}px Outfit`; const w = g.measureText(s).width + size * 0.9, h = size * 1.5; poly([[tx * w * 0.24, h * 0.3], [tx * w * 0.44, h * 0.3], [tx * (w * 0.5 + 34), h * 0.5 + 36]], bg); rect(-w / 2, -h / 2 + 8, w, h, "rgba(27,17,71,.3)", h * 0.4); rect(-w / 2, -h / 2, w, h, bg, h * 0.4); text(s, 0, size * 0.35, size, fg); }, { s: k }); };
  const party = (x, y, s, f, dy = -204, dx = 28) => at2(x, y, () => { poly([[dx - 30, dy], [dx + 30, dy], [dx + 2, dy - 76]], "#FF4F9A"); line([[dx - 18, dy - 24], [dx + 22, dy - 14]], C.yel, 8); circ(dx + 2, dy - 78, 13, C.yel); }, { sx: s * f, sy: s });

  // ---------- places ----------
  const back = ([w, l], y = 760) => { rect(-20, -20, W + 40, FL + 60, w); halo(540, y, [980, 760, 540, 350], [0.12, 0.26, 0.42, 0.58].map((q) => mix(w, l, q))); };
  const floor = (c) => { rect(-20, FL, W + 40, 84, c); rect(-20, FL, W + 40, 9, "rgba(255,255,255,.22)"); for (let i = 0; i < 7; i++) { const x = 60 + i * 160; line([[x, FL + 12], [540 + (x - 540) * 1.1, FL + 82]], "rgba(255,255,255,.08)", 4); } };
  const lamp = (x, c = "#FFE08A") => { glow(x, 610, 130, c, 0.55); poly([[x - 24, 600], [x + 24, 600], [x + 14, 652], [x - 14, 652]], "#FFF6E3"); rect(x - 9, 652, 18, 16, C.yelS, 4); };
  const hall = (pal, t, o, bg = null) => { back(pal, 740); if (bg) bg(); [DX - 212, DX + 212].forEach((x) => lamp(x)); [DX - 424, DX + 424].forEach((x, i) => { frame(x, FL, DS); door(x, FL, DS, t, { sd: 1 + i, ...o(i) }); }); floor(pal[2]); [DX - 424, DX + 424].forEach((x) => mat(x, mix(pal[1], C.ink, 0.25))); };

  // ---------- 1. four colours, one whistle ----------
  const DX = 560, DS = 0.93, WHI = at("vo01", 7), SLAM = at("vo01", 8) + 0.08, COATS = [[-0.35, 0.62, "pink", 0], [0.36, 0.4, "tiger", 1], [0.84, 0.4, "rain", 0], [1.3, 0.4, "dots", 1]];
  function paint(t) { // time below zero runs into the first frame
    const run = t < 0, on = t > -0.3 && t < WHI, done = t > SLAM, sl = pr(t, SLAM, 0.13, E.in), hs = hit(t, SLAM + 0.1, 0.9) * (done ? 1 : 0), jit = 9 * hs * Math.sin(t * 70);
    let a = "uni", b = null, k = 0, up = 0; for (const [t0, d, sk, u] of COATS) if (t >= t0) { if (b) a = b; b = sk; k = pr(t, t0, d, E.io); up = u; } const col = b ? SKIN[b][0] : SKIN.pink[0]; if (done) { a = b; b = "uni"; k = sl; up = 0; }
    const gx = run ? lerp(905, 1290, pr(t, -3.9, 1.2, E.in)) : lerp(1290, 905, pr(t, WHI - 0.26, 0.26, E.back)), hx = run ? lerp(-420, 176, pr(t, -2.7, 1.45, E.lin)) : 176;
    hall(TEAL, t, (i) => ({ o: { look: [i ? -0.9 : 0.9, on ? -0.1 : 0], shock: on ? 0.55 : hs }, open: on ? 0.5 : 0, mouth: on || done ? -1 : 1, lid: 0 }));
    frame(DX, FL, DS); mat(DX);
    door(DX + jit, FL, DS, t, { a, b, k, up, sq: 0.1 * hs, hop: on ? 12 * beat(t) : 0, hair: run ? pr(t, -0.2, 0.3, E.back) : done && sl > 0.2 ? 0 : 1, tie: run ? 1 - pr(t, -0.2, 0.12) : done ? pr(t, SLAM + 0.1, 0.2, E.back) : 0, joy: on ? 1 : 0, open: on ? 0.8 : t > WHI && !done ? 0.7 : 0, mouth: run ? (t > -2.3 ? 1 : 0.5) : -1, o: { look: run ? [t < -2.6 ? 0.9 : -0.9, 0.15] : done ? [0, 0.1] : [1, 0], shock: t > WHI && !done ? 0.9 : 0, lid: done ? 0.36 : 0.05 } });
    // paint that flies
    COATS.forEach(([t0, d, sk], j) => { const q = (t - t0 - 0.05) / 0.55; if (q > 0 && q < 1 && t < WHI) for (let i = 0; i < 9; i++) { const f = i % 2 ? 1 : -1; circ(DX + f * (120 + 190 * q * (0.4 + rnd(i + j * 9))), lerp(560, 900, rnd(i * 3 + j)) - 120 * q + 330 * q * q, (9 + 12 * rnd(i + 5)) * (1 - q * 0.8) * Math.min(1, q * 5), SKIN[sk][0]); } });
    const ey = FL + DS * (up ? -480 * k : -480 + 480 * k), lift = pr(t, -0.95, 0.5, E.io), fall = pr(t, WHI + 0.06, 0.34, E.in);
    const rx = run ? lerp(hx + 190, DX, lift) : lerp(DX, 330, fall), ry = run && t < -0.35 ? lerp(FL + 24, FL - DS * 480, lift) : t < WHI ? ey : lerp(FL - DS * 480, FL + 40, fall);
    const tip = run && t < -1.25 ? 10 * Math.abs(Math.sin(t * 9)) : on ? 9 * beat(t) : 0;
    [[-86, C.yel], [-22, C.mint]].forEach(([q, c]) => pail(hx + q - 20, GY + 44, 0.9, c));
    bird("hornbill", hx, GY, { t, s: 1.36, air: tip, look: t > WHI ? [1, -0.1] : run && t < -1.2 ? [1, 0.2] : [0.7, clamp((ry - 760) / 240, -1, 1)], shock: t > WHI && t < SLAM + 0.5 ? 0.9 : 0, lid: t > SLAM + 0.5 ? 0.4 : 0, open: on ? 0.6 : t > WHI && t < SLAM + 0.4 ? 0.8 : 0, w: t > WHI ? 1.7 : lerp(0.5, -0.12, clamp((FL - ry) / 460)) });
    rollr(rx, ry, hx + 52, GY - 96, col); if (done) [[-30, -190, 12], [22, -150, 9], [-6, -96, 14], [34, -214, 8], [8, -58, 10]].forEach(([x, y, r], i) => circ(hx + x, GY + y, r * pr(t, SLAM + 0.04 + i * 0.02, 0.12), i % 2 ? SKIN.dots[0] : C.cream));
    if (gx < 1280) { const f = run ? 1 : -1, wk = run && t > -3.9 ? 12 * Math.abs(Math.sin(t * 10)) : 0; guard(gx, GY, 1.34, run && t < -3.9 ? -1 : f, { t, air: wk, look: run ? [0.6, 0.2] : [0.8, -0.1], lid: run ? 0.2 : 0, w: !run && !done ? -0.7 : 1.8, open: 0 });
      if (!run) { const wx = gx - 134, wy = GY - 232; at2(wx, wy, () => { rect(-34, -13, 52, 22, C.coral, 6); circ(-24, 6, 20, C.coral); circ(-24, 6, 8, C.ink); }); if (t < SLAM + 0.35) for (let i = 0; i < 3; i++) { const q = mod(t * 3.2 + i / 3, 1); g.beginPath(); g.arc(wx - 30, wy - 8, 34 + 66 * q, Math.PI * 1.02, Math.PI * 1.42); g.lineWidth = 11 * (1 - q); g.strokeStyle = "#FFFFFF"; g.lineCap = "round"; g.stroke(); } } }
    if (!run) { say("TWEEET!", 838, 574, 58, pr(t, WHI - 0.06, 0.2, E.back) * (1 - pr(t, SLAM + 0.55, 0.15, E.in)) * (t > WHI - 0.06 ? 1 : 0)); if (done) { [-1, 1].forEach((q) => poof(DX + q * 150, 960, 74, t, SLAM + 0.1)); } }
    below(TEAL[1], t, { n: hs, joy: on ? 1 : 0, hop: on ? 10 : 0 });
  }

  // ---------- 2. assembly ----------
  const SCH = at("vo02", 6), MOH = at("vo02", 8), UNI = at("vo02", 11);
  function school(t) {
    back(["#1C4A96", "#5FB0EE"], 800); cloud(mod(140 + t * 14, 1300) - 100, 560, 0.8); cloud(mod(900 + t * 10, 1300) - 100, 530, 1);
    const k = t > SCH - 0.08 ? pr(t, SCH - 0.08, 0.32, E.back) : 0, fl = pr(t, SCH - 0.14, 0.24, E.io), bell = hit(t, SCH, 2);
    at2(452, FL, () => { if (k > 0) at2(0, -392, () => { poly([[-128, 8], [0, -104], [128, 8]], "#B5475E"); circ(0, -34, 36, C.cream); line([[0, -34], [0, -58]], C.ink, 6); line([[0, -34], [16, -30]], C.ink, 6); }, { s: k });
      rect(-300, -396, 612, 400, "#BFA06C", 12); rect(-300, -400, 600, 400, "#F3DDB0", 12); rect(-318, -410, 636, 26, "#B5475E", 10); for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) rect(-272 + i * 80, -290 + j * 70, 52, 42, (i + j) % 3 ? "#7FA8DC" : "#FFE08A", 7);
      at2(0, -334, () => { const w = fl > 0.5; rect(-128, -32, 256, 68, C.ink, 16); rect(-120, -26, 240, 54, w ? "#2C8C5F" : "#474DA3", 12); text(w ? "SCHOOL" : "CONDO", 0, 17, 44, "#FFF"); }, { sy: Math.max(0.04, Math.abs(Math.cos(fl * Math.PI))) }); });
    if (k > 0) at2(790, 560, () => { line([[0, -30], [0, -60]], C.ink, 8); g.beginPath(); g.moveTo(-40, 26); g.quadraticCurveTo(-30, -36, 0, -36); g.quadraticCurveTo(30, -36, 40, 26); g.closePath(); fill(C.yel); rect(-48, 22, 96, 14, C.yelS, 7); circ(0, 42, 11, C.yelS); }, { s: k * 1.1, r: 0.5 * bell * Math.sin(t * 26) });
    floor("#C4663F"); rect(-20, FL + 40, W + 40, 7, "rgba(255,255,255,.5)");
    const sal = t > UNI - 0.02 ? pr(t, UNI, 0.16, E.back) : 0, arms = [[-164, -110], [lerp(164, 104, sal), lerp(-110, -414, sal)]], hop = 14 * beat(t), wild = t > MOH - 0.04 && t < UNI ? pr(t, MOH - 0.04, 0.26, E.back) : 0;
    for (let i = 0; i < 6; i++) door(66 + i * 156, FL + 18, 0.36, t, { leg: 1, hop, arms, sd: i * 0.9, mouth: 1, o: { look: wild ? [(2 - i) * 0.4, 0.4] : [0.5, 0] } });
    [136, 664].forEach((x, i) => door(x, GY + 26, 0.58, t, { leg: 1, hop: hop * 1.2, arms, sd: 2 + i, mouth: wild ? -1 : 1, o: { look: wild ? [i ? -1 : 1, -0.2] : [0.6, 0], shock: wild * 0.5 } }));
    door(400, GY + 34, 0.62, t, { leg: 1, hop: wild ? 16 * Math.abs(Math.sin(t * 9)) : hop * 1.2, hair: wild, b: wild ? "pink" : null, k: wild * 0.3, arms: wild ? [[-196, -330], [196, -330]] : arms, joy: wild > 0.3 ? 1 : 0, open: wild ? 0.7 : 0, sq: 0.12 * hit(t, UNI, 0.6), o: { look: [0.6, 0], lid: t > UNI ? 0.3 : 0.05 }, mouth: t > UNI ? -1 : 1 }); poof(400, 760, 90, t, UNI - 0.02);
    rect(836, 954, 200, 130, "#6B3F2A", 12); rect(826, 942, 220, 26, "#A9683F", 9); guard(944, 944, 1.24, -1, { t, look: wild ? [1, 0.6] : [0.7, 0.2], shock: wild * 0.8, open: wild ? 0.6 : 0, w: t > UNI - 0.2 ? -0.5 : 1.8 });
    if (t > UNI - 0.24) { const q = pr(t, UNI - 0.24, 0.24, E.in); if (q < 1) at2(lerp(860, 430, q), lerp(800, 700, q) - 90 * Math.sin(q * Math.PI), () => { rect(-40, -10, 80, 16, C.ink, 5); for (let i = 0; i < 9; i++) rect(-38 + i * 9, 0, 5, 26, C.ink, 2); }, { r: q * 9 }); }
    below("#3E7CC4", t, { hop: 12, n: 0 });
  }

  // ---------- 3. the by-law, in chalk ----------
  const BYL = at("vo03", 2), LOOK = at("vo03", 4), COL = at("vo03", 7), ASK = at("vo03", 9), WRT = at("vo03", 12);
  const wide = (s, z) => { g.font = `800 ${z}px Outfit`; return g.measureText(s).width; };
  const chalk = (s, y, z, c, k) => { if (k <= 0) return; const w = wide(s, z); clip(() => { g.beginPath(); g.rect(540 - w / 2 - 10, y - z * 1.1, (w + 20) * k, z * 1.7); }, () => text(s, 540, y, z, c)); };
  const rub = (s, a, b, y, z, c, k) => { if (k <= 0) return; const x0 = 540 - wide(s, z) / 2, p = wide(s.slice(0, a), z), q = wide(s.slice(0, b), z); g.beginPath(); for (let i = 0; i <= 20 * k; i++) { const x = x0 + lerp(p, q, i / 20); i ? g.lineTo(x, y + 4 * Math.sin(i * 0.9)) : g.moveTo(x, y); } g.lineWidth = 9; g.strokeStyle = c; g.lineCap = "round"; g.stroke(); };
  function board(t) {
    back(PLUM, 760); floor(PLUM[2]); const W2 = "#F4FFF9", L2 = "\u201cappearance, colour code", L5 = "\u201cprior written approval\u201d";
    rect(50, 492, 980, 440, "#7E4A22", 20); rect(50, 486, 980, 440, "#C78A52", 20); rect(74, 508, 932, 394, "#1C5C4C", 12); [[210, 600, 120], [760, 820, 150], [500, 700, 90]].forEach(([x, y, r]) => ell(x, y, r * 1.4, r * 0.4, "rgba(255,255,255,.05)", -0.3)); rect(74, 902, 932, 14, "#A9683F"); [[330, C.cream], [420, "#FF9CC8"], [690, "#7FD8FF"]].forEach(([x, c]) => rect(x, 890, 46, 13, c, 5));
    chalk("BY-LAW 11, OUTSIDE YOUR HOME:", 566, 38, C.yelL, pr(t, BYL - 0.1, 0.4, E.lin)); chalk("don\u2019t change the", 622, 38, "#BFE8DA", pr(t, BYL + 0.2, 0.25, E.lin)); chalk(L2, 694, 66, W2, pr(t, BYL + 0.36, 0.4, E.lin)); chalk("and fa\u00e7ade\u201d", 764, 66, W2, pr(t, BYL + 0.72, 0.25, E.lin));
    rub(L2, 1, 11, 712, 66, "#FF9CC8", pr(t, LOOK - 0.02, 0.24, E.lin)); rub(L2, 13, 24, 712, 66, C.yel, pr(t, COL - 0.02, 0.24, E.lin)); chalk("without the", 816, 38, "#BFE8DA", pr(t, ASK - 0.1, 0.2, E.lin)); chalk(L5, 866, 50, C.yel, pr(t, ASK + 0.06, 0.4, E.lin)); rub(L5, 1, L5.length - 1, 884, 50, C.coralL, pr(t, WRT - 0.05, 0.3, E.lin));
    const T = [[BYL - 0.4, 700, 590], [LOOK - 0.2, 470, 730], [COL - 0.24, 830, 730], [ASK - 0.2, 640, 830], [WRT - 0.2, 780, 900]]; let tx = 820, ty = 640; T.forEach(([a, x, y]) => { const q = pr(t, a, 0.22, E.io); tx = lerp(tx, x, q); ty = lerp(ty, y, q); });
    line([[894, GY - 128], [tx, ty]], C.ink, 15); line([[894, GY - 128], [tx, ty]], "#E9C48F", 8); circ(tx, ty, 10, C.coral);
    guard(960, GY + 8, 1.2, -1, { t, look: [0.9, -0.5], open: 0.5 * Math.abs(Math.sin(t * 11)) * (t < fin("vo03") ? 1 : 0), w: 0.25 });
    const up = pr(t, ASK - 0.1, 0.26, E.back), lt = pr(t, WRT - 0.1, 0.28, E.back), hy = -560 + 14 * Math.sin(t * 12) * (1 - lt); door(128, GY + 26, 0.5, t, { leg: 1, hop: 16 * hit(t, ASK - 0.04, 0.7), arms: [[-164, -110], [lerp(164, 168, up), lerp(-110, hy, up)]], open: up * 0.5 * (1 - lt), o: { look: [0.9, -0.5], shock: 0.3 * hit(t, ASK, 1) }, sd: 0.4 }); if (lt > 0) envelope(218, GY + 26 - 22 + hy * 0.5 - 14, 0.86 * lt, -0.1);
    below(PLUM[1], t, { n: 0 });
  }

  // ---------- 4. up the outside of the building ----------
  const GRI = at("vo04", 6), WIN = at("vo04", 8), BAL = at("vo04", 10), EVE = at("vo04", 11), PIP = at("vo04", 14), HAV = at("vo04", 15), MAT = at("vo04", 17);
  const FH = 600, WALL = ["#4F5FA6", "#3F4D90", "#6072BD"], IX = 425, SN = [GRI + 0.3, WIN + 0.44, BAL + 0.48, MAT - 0.02];
  const lift = (t) => pr(t, WIN - 0.3, 0.4, E.io) + pr(t, BAL - 0.24, 0.4, E.io) + pr(t, EVE - 0.08, 0.42, E.io);
  const mist = (x0, y0, x1, y1, t, t0) => { const k = (t - t0 + 0.16) / 0.42; if (k < 0 || k > 1) return; for (let i = 0; i < 9; i++) { const q = clamp(k * 1.7 - i * 0.06); circ(lerp(x0, x1, q) + 26 * Math.sin(i * 5), lerp(y0, y1, q) + 80 * q * Math.sin(i * 2.4), (10 + 58 * q) * (1 - k), i % 2 ? UN : "#DCE3FF"); } };
  const grille = (y, t, wild) => { const c = wild ? C.yel : UN, cs = wild ? C.yelS : "#7F8CC4", x = IX - 420 * (1 - pr(t, GRI - 0.36, 0.2, E.in)); at2(x, y, () => { const bar = (p, w) => { line(p, cs, w + 5); line(p, c, w); }; for (let i = -2; i < 3; i++) bar([[i * 54, -470], [i * 54, -8]], 9); bar([[-140, -486], [140, -486], [140, -6], [-140, -6], [-140, -486]], 15); bar([[-140, -238], [140, -238]], 11); if (wild) { [[-81, -170], [27, -100], [81, -190], [-27, -60]].forEach(([a, b], i) => heart(a, b, 0.8 + 0.1 * Math.sin(t * 9 + i), "#FF4F9A")); for (let i = -2; i < 3; i++) poly([[i * 54 - 16, -486], [i * 54, -526], [i * 54 + 16, -486]], C.yel); } }, { s: 0.95, r: 0 }); };
  const winface = (y, t, wild) => at2(IX, y, () => { rect(-262, -186, 528, 384, "#2F3A78", 26); rect(-262, -194, 520, 384, wild ? "#FF4F9A" : UN, 26); if (wild) clip(() => box(-262, -194, 520, 384, 26), () => { for (let i = 0; i < 12; i++) poly([[-300 + i * 60, -200], [-270 + i * 60, -200], [-330 + i * 60, 200], [-360 + i * 60, 200]], C.ink); });
    [-236, 14].forEach((q, j) => { rect(q, -168, 222, 332, wild ? (j ? "#8E3BD6" : "#A64BEA") : "#BFE6FF", 14); clip(() => box(q, -168, 222, 332, 14), () => { poly([[q + 20, 170], [q + 120, -170], [q + 170, -170], [q + 70, 170]], "rgba(255,255,255,.28)"); if (wild) for (let i = 0; i < 5; i++) spark(q + 30 + 44 * i, -140 + 260 * rnd(i + j * 5), 15 + 6 * Math.sin(t * 8 + i), C.yel); }); });
    if (wild) { line([[-90, -30], [90, -30]], C.ink, 14); [-125, 125].forEach((q) => { star(q, -24, 74, C.yel); star(q, -22, 48, C.ink); spark(q - 16, -40, 14, "#FFF"); }); smile(0, 116, 40, 1, 12); } else face(125, -30, 54, 116, t, "#7FB4DC", { sd: 0.6, o: { look: [0.8, 0.2], shock: 0.3 * hit(t, SN[1], 1) }, mouth: -1 }); });
  const balcony = (y, t, wild) => at2(IX, y, () => { rect(-250, -470, 500, 470, "#26306E", 14); rect(-226, -446, 452, 440, "#8FC6F2", 10); rect(-6, -446, 12, 440, "#26306E"); poly([[-200, 0], [-60, -446], [10, -446], [-130, 0]], "rgba(255,255,255,.25)");
    const aw = 1 - pr(t, SN[2] - 0.02, 0.2, E.io); if (wild) { ell(120, -190, 66, 24, "#FF9CC8"); limb([150, -196], [176, -286], 34, 0, "#FF7FB2", 22); circ(172, -292, 20, "#FF7FB2"); poly([[186, -300], [214, -286], [186, -280]], C.ink); circ(176, -296, 4, C.ink); }
    at2(0, -470, () => { for (let i = 0; i < 9; i++) { const c = i % 2 ? "#FFFDF6" : "#FF5E5B", q = -288 + i * 64; rect(q, 0, 64, 118, c); g.beginPath(); g.arc(q + 32, 118, 32, 0, Math.PI); fill(c); } }, { sy: Math.max(0.03, aw) }); rect(-296, -488, 592, 30, aw > 0.5 ? "#D93A55" : UN, 12);
    if (wild) for (let i = 0; i < 9; i++) { const q = -256 + i * 64; circ(q, -286 + 16 * Math.sin((i / 8) * Math.PI), 13, NC[(i + Math.floor(t * 6)) % 5]); }
    rect(-300, -222, 608, 222, "#2F3A78", 20); rect(-300, -230, 600, 222, wild ? "#FFA227" : UN, 20); if (wild) for (let j = 0; j < 7; j++) [0, 1].forEach((q) => poly([[-286 + j * 92, q ? -8 : -230], [-262 + j * 92, q ? -72 : -166], [-240 + j * 92, q ? -8 : -230]], C.ink)); rect(-314, -246, 628, 30, wild ? "#D93A55" : "#DCE3FF", 14); face(66, -140, 42, -66, t, wild ? "#E0700F" : "#7F8CC4", { sd: 1.4, joy: wild ? 1 : 0, open: wild ? 0.6 : 0, o: { look: [0.8, 0] }, mouth: -1 }); });
  const aircon = (y, t, w) => at2(IX, y, () => { [-120, 120].forEach((q) => rect(q - 9, 0, 18, 44, "#2F3A78", 4)); rect(-190, -290, 388, 296, "#2F3A78", 26); rect(-190, -298, 380, 296, "#EEF1FF", 26); circ(0, -98, 86, "#C3CCF0"); circ(0, -98, 74, C.ink); for (let i = 0; i < 5; i++) at2(0, -98, () => ell(34, 0, 34, 13, "#7F8CC4", 0.3), { r: t * 11 + (i * TAU) / 5 }); circ(0, -98, 15, "#C3CCF0"); [-1, 1].forEach((q) => line([[0, -98 - 74 * q], [0, -98 + 74 * q]], "rgba(195,204,240,.5)", 5)); [-66, 66].forEach((q) => eye(q, -236, 38, { look: [-0.9, 0.5], shock: 0.2 * w, lid: 0.1, blink: blinkAt(t, 0.3) }, "#C3CCF0")); });
  function crane(t) {
    const c = lift(t), z0 = pr(t, HAV - 0.12, 0.5, E.io), wy = lerp(760 - c * FH, -140, z0), sy = lerp(760, 1200, z0), z = lerp(1, 0.58, z0);
    rect(-20, -20, W + 40, H + 40, "#173F86"); halo(540, 900, [1150, 860, 600], ["#1F539F", "#2E70BE", "#4A93DA"]); [[80, 700, 1], [990, 860, 1.2], [40, 1300, 1.2], [1010, 1500, 1]].forEach(([x, y, s], i) => cloud(x, mod(y + c * 260 * s + 240, 1900) - 60, s, "rgba(255,255,255,.7)"));
    if (z0 > 0) [[-30, 190], [890, 210]].forEach(([x, w], i) => { const y = lerp(1950, 900 + i * 130, z0); rect(x, y, w, 1200, "#3A78C6", 10); for (let j = 0; j < 9; j++) for (let k = 0; k < 3; k++) rect(x + 24 + k * 56, y + 30 + j * 84, 34, 46, "#6FA9E6", 6); });
    at2(540, sy, () => { g.translate(-540, -wy);
      rect(90, -1350, 912, 4200, WALL[1], 14); rect(90, -1350, 900, 4200, WALL[0], 14); rect(66, -1376, 948, 44, WALL[2], 12); for (let i = -3; i < 4; i++) { rect(90, 1044 - i * FH, 900, 20, WALL[1]); rect(90, 1044 - i * FH, 900, 5, "rgba(255,255,255,.2)"); }
      for (let i = -3; i < 0; i++) for (let j = 0; j < 4; j++) door(212 + j * 218, 1044 - i * FH, 0.62, t, { sd: j + i * 2, hair: 0, o: { look: [0, -1] } });
      const D = 1044; { frame(IX, D, 0.95, "#DCE3FF", "#7F8CC4"); door(IX, D, 0.95, t, { mouth: t > GRI - 0.3 && t < SN[0] ? 1 : -1, joy: t > GRI - 0.14 && t < SN[0] ? 1 : 0, o: { look: t > GRI - 0.3 ? [0, 0] : [0.7, 0.1] } }); if (t > GRI - 0.36) grille(D, t, t < SN[0]); }
      if (t > WIN - 0.4) winface(760 - FH + 20, t, t < SN[1]); if (t > BAL - 0.4) balcony(D - 2 * FH, t, t < SN[2]); if (t > EVE - 0.2) aircon(D - 3 * FH - 90, t, 1);
      // the pipe: a snake in party colours, until it matches the wall
      if (t > EVE - 0.2) { const y0 = D - 3 * FH - 190, ye = lerp(y0 + 60, 930, pr(t, PIP - 0.2, 0.85, E.io)), ym = lerp(y0 - 60, 1010, pr(t, MAT - 0.12, 0.4, E.io)), sx = (y) => 164 + 24 * Math.sin(y * 0.014 + t * 4) * (1 - clamp((ym - y) / 60 + 0.5)); line([[IX - 190, y0], [164, y0]], ym > y0 ? WALL[1] : "#1B1147", 54); line([[IX - 190, y0], [164, y0]], ym > y0 ? "#5868B2" : RB[mod(-Math.floor(t * 9), 6)], 42);
        for (let pass = 0; pass < 2; pass++) for (let y = y0, i = 0; y < ye; y += 44, i++) { const y2 = Math.min(y + 46, ye), m = y < ym; line([[sx(y), y], [sx(y2), y2]], pass ? (m ? "#5868B2" : RB[mod(i - Math.floor(t * 9), 6)]) : m ? WALL[1] : "#1B1147", pass ? 42 : 54); }
        const m = ye < ym, hx = sx(ye); circ(hx, ye + 20, 62, m ? WALL[1] : "#1B1147"); circ(hx, ye + 20, 55, m ? "#5868B2" : RB[mod(-Math.floor(t * 9), 6)]); [-26, 26].forEach((q) => eye(hx + q, ye + 4, 24, { look: [0.5, m ? 0 : 0.8], shock: 0.3, lid: 0, blink: blinkAt(t, 1) }, m ? WALL[1] : "#C93A6A")); smile(hx, ye + 46, 17, 1, 7); }
      // the goose in the window cleaner's cradle
      const cg = lift(t - 0.07), gy = 960 - cg * FH + 5 * Math.sin(t * 3); [752, 948].forEach((x) => line([[x, -1376], [x, gy]], "#DCE3FF", 6)); const tg = [[IX + 130, 800], [IX + 200, 780 - FH], [IX + 200, 900 - 2 * FH], [230, 700 - 3 * FH]], j = SN.findIndex((q) => t < q + 0.24); guard(866, gy + 14, 1.3, -1, { t, legs: false, look: [0.9, -0.1], w: -0.15, open: 0, lid: 0.12 }); at2(742, gy - 122, () => { rect(-46, -12, 72, 24, "#C3CCF0", 8); rect(-62, -7, 20, 14, C.ink, 4); rect(0, 6, 20, 40, C.ink, 6); rect(-2, -46, 34, 38, C.coral, 9); });
      rect(736, gy - 52, 234, 96, C.yelS, 14); rect(736, gy - 58, 228, 94, C.yel, 14); for (let i = 0; i < 4; i++) poly([[748 + i * 58, gy + 36], [776 + i * 58, gy + 36], [796 + i * 58, gy - 8], [768 + i * 58, gy - 8]], C.ink); rect(724, gy - 72, 254, 22, "#FFE08A", 10);
      SN.forEach((q, i) => { mist(676, gy - 122, tg[i][0], tg[i][1], t, q); if (i < 3) burst(IX, tg[i][1] - 20, 250, t, q + 0.02, "#FFFFFF", 14); });
    }, { s: z });
    const sh = g.createLinearGradient(0, 430, 0, 540); sh.addColorStop(0, "rgba(28,34,96,.86)"); sh.addColorStop(1, "rgba(28,34,96,0)"); g.fillStyle = sh; g.fillRect(-20, -20, W + 40, 560); // keeps the titles readable while floors fly past
  }

  // ---------- 5. surprise ----------
  const BRK = at("vo05", 6), SUR = at("vo05", 7), YOU = at("vo05", 8);
  const hammer = (x, y, s, r) => at2(x, y, () => { rect(-9, -20, 18, 132, "#C78A52", 7); rect(-52, -56, 104, 44, "#CFC9EE", 9); rect(-52, -30, 104, 18, "#A79FDB", 9); poly([[52, -56], [84, -34], [52, -14]], "#A79FDB"); }, { s, r });
  function broke(t) {
    const b = t > BRK, s = t > SUR - 0.04, y = pr(t, YOU - 0.06, 0.16), ang = b ? 0.17 * (1 - Math.exp(-5 * (t - BRK)) * Math.cos(13 * (t - BRK))) : 0.012 * Math.sin(t * 34) * clamp((t - Z.broke[0]) * 1.4);
    hall(["#7A2A62", "#C2508F", "#4A1748"], t, (i) => ({ o: { look: y > 0.5 ? [-0.9, 0.3] : [i ? -0.9 : 0.9, 0], shock: hit(t, BRK, 1.4) * 0.9 }, open: 0.6 * hit(t, BRK, 1.4), mouth: b && !s ? -1 : 1, joy: s ? 1 : 0 }));
    frame(DX, FL, DS); mat(DX); at2(DX - 126, FL - 410, () => door(126, 410, DS, t, { knob: b ? 0 : 1, hair: 0, mouth: -1, open: b ? 0.4 : 0, o: { look: b ? [Math.cos(t * 9), Math.sin(t * 9)] : [0.4, -0.3], shock: b ? 0.4 : 0.1 }, ov: b ? () => { line([[-96, -470], [-60, -430], [-84, -410], [-44, -380]], C.ink, 7); line([[60, -60], [90, -100], [70, -120], [108, -160]], C.ink, 7); at2(72, -424, () => { rect(-44, -13, 88, 28, "#FFD9B8", 13); rect(-14, -13, 28, 28, "#F0B88C"); }, { r: 0.5 }); } : null }), { r: ang });
    if (b) { const q = t - BRK; at2(DX + 100 + 190 * q, Math.min(FL - 200 - 260 * q + 1500 * q * q, GY + 18), () => { circ(0, 0, 19, C.yelS); circ(-1, -3, 17, C.yel); }, {}); for (let i = 0; i < 5; i++) if (q < 0.8) at2(DX - 130 + (i - 2) * 190 * q, FL - 60 - (380 + 60 * i) * q + 1300 * q * q, () => rect(-5, -14, 10, 28, "#CFC9EE", 3), { r: q * 14 + i }); burst(DX - 118, FL - 60, 60, t, BRK, "#FFFFFF", 10); }
    const up = 34 * Math.abs(Math.sin((t - SUR) * 8)) * hit(t, SUR, 2.4) * (s ? 1 : 0); confetti(900, 800, t, SUR, 26, 520); confetti(300, 860, t, SUR + 0.05, 22, 420);
    bird("king", 770, GY + 16, { t, s: 1.5, f: -1, air: up, look: s ? [0.9, 0.1] : [0.5, -0.8], open: 0, w: y > 0.5 ? 0.02 : s ? -2.3 : 1.7 }); guard(938, GY, 1.32, -1, { t, air: up * 1.2, look: s ? [0.9, 0.1] : [0.2, -1], open: s ? 0.6 * (1 - y) : 0.25, w: y > 0.5 ? 0.02 : s ? -2.3 + 0.2 * Math.sin(t * 14) : 1.8 });
    if (s) { const q = pr(t, SUR, 0.22, E.back); at2(938, GY - up * 1.2, () => party(0, 0, q, -1, -232, 30), { s: 1.32 }); at2(770, GY + 16 - up, () => party(0, 0, q, -1, -118, 24), { s: 1.5 }); }
    // the present for whoever owns the door
    const gb = 366, ph = pr(t, SUR + 0.12, 0.5, E.spring), hx = 150; if (s) { const h = 176 * ph; if (h > 4) { coil(gb, GY - 60, gb - 26 * y, GY - 78 - h, 7); hammer(gb - 30 * y, GY - 128 - h, 1.08, -0.35 * Math.sin(t * 9) * hit(t, SUR + 0.1, 2.6) - 0.2); } } rect(gb - 76, GY - 98, 156, 124, "#1F9C79", 10); rect(gb - 76, GY - 102, 150, 122, C.mint, 10); rect(gb - 14, GY - 102, 28, 122, C.yel); const lq = s ? clamp((t - SUR) / 0.7) : 0; at2(gb - 170 * lq, GY - 108 - 330 * lq + 420 * lq * lq, () => { rect(-88, -22, 176, 36, "#2BC08F", 9); rect(-14, -22, 28, 36, C.yelS); [-1, 1].forEach((i) => ell(i * 26, -34, 26, 14, C.yel, i * -0.4)); }, { r: -2.6 * lq });
    bird("hornbill", hx, GY, { t, s: 1.5, look: y > 0.5 ? [0.3, 0] : [0.9, b ? -0.2 : -0.5], shock: Math.max(hit(t, BRK, 1.2), hit(t, SUR, 1), y * 0.9), open: Math.max(0.7 * hit(t, BRK, 1.5), y * 0.6), w: y > 0.5 ? -0.1 : 1.8, air: 34 * hit(t, SUR + 0.05, 0.6) * (s ? 1 : 0) });
    if (y > 0) { g.save(); g.globalAlpha *= 0.62 * y; g.beginPath(); g.rect(-20, -20, W + 40, FL + 104); g.ellipse(178, GY - 130, 250, 232, 0, 0, TAU); g.fillStyle = "#1A0B3C"; g.fill("evenodd"); g.restore(); }
    below("#C2508F", t, { n: 0.8 * hit(t, BRK, 1.2), look: y > 0.5 ? [-0.7, -1] : [0, -1], joy: y > 0.5 ? 1 : 0 });
  }

  // ---------- 6. the other face ----------
  const NEW = at("vo06", 2), TWO = at("vo06", 6), INS = at("vo06", 9), YRS = at("vo06", 12);
  function flip(t) {
    const th = Math.PI * (E.io(clamp((t - TWO + 0.1) / 0.3)) - E.io(clamp((t - TWO - 0.52) / 0.3)) + E.io(clamp((t - INS + 0.14) / 0.44))), cs = Math.cos(th), wild = cs < 0, inn = pr(t, INS + 0.02, 0.36, E.io), yr = t > YRS - 0.04, jj = Math.floor((t - YRS + 0.04) / 0.25), hb = beat(t);
    const outside = () => { hall(TEAL, t, (i) => ({ o: { look: [i ? -0.9 : 0.9, 0], shock: t > TWO ? 0.5 : 0 }, open: t > TWO ? 0.4 : 0 })); frame(DX, FL, DS); mat(DX); };
    const home = () => { back(["#5B1E86", "#E0559B"], 740); for (let i = 0; i < 8; i++) { const a = t * 0.7 + (i * TAU) / 8; poly([[DX, 760], [DX + Math.cos(a - 0.14) * 1300, 760 + Math.sin(a - 0.14) * 1300], [DX + Math.cos(a + 0.14) * 1300, 760 + Math.sin(a + 0.14) * 1300]], "rgba(255,240,180,.13)"); } line([[-20, 500], [270, 540], [540, 505], [810, 540], [1100, 500]], C.cream, 5); for (let i = 0; i < 13; i++) { const x = 30 + i * 84, y = 512 + 22 * Math.sin(i * 1.1); poly([[x - 26, y], [x + 26, y], [x, y + 50]], NC[i % 5]); } [[150, 640, "space"], [960, 640, "dots"]].forEach(([x, y, k], i) => { rect(x - 78, y - 58, 156, 128, C.yelS, 10); rect(x - 66, y - 46, 132, 104, SKIN[k][0], 6); i ? heart(x, y + 4, 1.1, "#FF4F9A") : star(x, y + 6, 36, C.yel); }); floor("#4A1260"); mat(DX, C.yel); frame(DX, FL, DS, "#FFE08A", "#E0A020"); };
    outside(); if (inn > 0) clip(() => { g.beginPath(); g.rect(0, -20, W, FL + 104); g.clip(); g.beginPath(); g.arc(DX, 780, 1100 * inn, 0, TAU); }, home);
    const near = pr(t, NEW - 0.3, 0.3, E.io), hop = inn * 10 * hb; if (inn < 0.6) guard(910, GY, 1.32, t > NEW + 0.3 ? 1 : -1, { t, look: [0.5, 0.1], lid: 0.2 }); else { const q = pr(t, INS + 0.24, 0.3, E.back); bird("king", 906, GY + 16, { t, s: 1.6 * q, f: -1, air: hop * 1.6, w: -2.3 + 0.3 * Math.sin(t * 13), look: [0.8, -0.3], open: 0.4 }); }
    [[-86, C.yel], [-22, "#FF4F9A"]].forEach(([q, c]) => inn > 0.5 && pail(150 + q - 6, GY + 44, 0.9 * pr(t, INS + 0.24, 0.3, E.back), c));
    bird("hornbill", 176, GY, { t, s: 1.4, air: hop, look: [0.9, -0.3], lid: t < NEW ? 0.4 : 0, shock: t > TWO && inn < 0.5 ? 0.7 : 0, open: t > TWO ? 0.6 : 0, w: inn > 0.5 ? -2.3 + 0.3 * Math.sin(t * 12) : 1.8 });
    const sk = yr ? WILD[mod(jj, 5)] : "pink"; door(DX, FL, DS, t, { a: wild ? sk : "uni", sx: Math.max(0.04, Math.abs(cs)), hop: inn * 14 * hb, hair: wild ? 1 : 0, tie: wild ? 0 : 1, joy: wild ? 1 : 0, open: wild ? 0.9 : 0, mouth: t > NEW - 0.1 ? 1 : -1, arms: inn > 0.9 ? [[-196, -350 + 30 * Math.sin(t * 12.6)], [196, -350 - 30 * Math.sin(t * 12.6)]] : null, knob: 1, o: { look: t < TWO ? [-0.9, 0.1] : [0, 0], lid: t < NEW - 0.1 ? 0.36 : 0.05 } });
    if (yr) { burst(DX, 770, 170, t, YRS - 0.02, C.yelL, 14); for (let i = 0; i < 9; i++) { const k = mod(t * 0.8 + i / 9, 1); heart(DX + (i - 4) * 100 + 20 * Math.sin(k * 8 + i), 980 - 420 * k, 0.8 * Math.sin(k * Math.PI), NC[i % 5], 0.3 * Math.sin(k * 6 + i)); } }
    below(mix(TEAL[1], "#E0559B", inn), t, { w: (q) => E.io(clamp((t - YRS + 0.1 - q * 0.035) / 0.34)), n: t > TWO && t < INS ? 0.35 : 0 });
  }

  // ---------- 7. the fancy door ----------
  const FAN = at("vo07", 5), ASK7 = at("vo07", 7), APP = at("vo07", 12), LET = at("vo07", 13);
  function fancy(t) {
    const op = pr(t, FAN - 0.16, 0.44, E.io), ask = t > ASK7 - 0.1, lk = pr(t, APP - 0.05, 0.55, E.io), st = pr(t, LET + 0.1, 0.2, E.back), swe = ask && t < LET ? 1 : 0;
    hall(["#1E3F6E", "#3F7FB8", "#122A50"], t, (i) => ({ o: { look: [i ? -0.9 : 0.9, -0.1], shock: op * 0.6 }, open: op * 0.4 }), () => { if (op <= 0) return; glow(DX, 760, 470, "#FFE08A", 0.6 * op); for (let i = 0; i < 10; i++) { const a = t * 0.8 + (i * TAU) / 10; g.save(); g.globalAlpha *= 0.12 * op; poly([[DX, 760], [DX + Math.cos(a - 0.12) * 1300, 760 + Math.sin(a - 0.12) * 1300], [DX + Math.cos(a + 0.12) * 1300, 760 + Math.sin(a + 0.12) * 1300]], "#FFF1B8"); g.restore(); } });
    poly([[DX - 150, FL + 4], [DX + 150, FL + 4], [DX + 230, FL + 84], [DX - 230, FL + 84]], "#C2264B"); frame(DX, FL, DS, "#FFE08A", "#C98A1A");
    door(DX, FL, DS, t, { a: "gold", hair: -1, tie: 0, hop: 6 * beat(t), open: lk > 0 ? 0.95 : 0, mouth: 1, o: { look: ask ? [-0.7, 0.1] : [0, 0], lid: ask ? 0.05 : 0.3 }, ov: () => {
      at2(0, 40, () => { poly([[-92, -466], [-104, -548], [-52, -506], [0, -566], [52, -506], [104, -548], [92, -466]], "#FF5E9A"); rect(-98, -484, 196, 24, "#D12F78", 10); [[-104, -548], [0, -566], [104, -548]].forEach(([x, y]) => circ(x, y, 11, C.cream)); [-56, 0, 56].forEach((x, i) => circ(x, -472, 9, NC[i + 1])); });
      g.beginPath(); g.arc(47, -372, 46, 0, TAU); g.lineWidth = 8; g.strokeStyle = C.ink; g.stroke(); limb([90, -356], [112, -270], 14, 6, C.ink, 5);
      if (lk > 0) { clip(() => { g.beginPath(); g.rect(-100, -300, 200, 330); }, () => at2(0, -300 - 220 * (1 - lk), () => { rect(-82, 0, 168, 226, "rgba(16,8,48,.3)", 8); rect(-84, -6, 168, 226, "#FFFDF6", 8); rect(-62, 26, 124, 14, C.ink, 6); [58, 82, 106].forEach((y, i) => rect(-62, y, 124 - 22 * i, 9, "#CFC9EE", 4)); if (st > 0) at2(0, 164, () => { rect(-76, -26, 152, 52, "#1F9C79", 9); rect(-70, -20, 140, 40, "#FFFDF6", 6); text("APPROVED", 0, 9, 25, "#1F9C79"); }, { s: st, r: -0.1 }); })); }
      [-1, 1].forEach((q) => { g.beginPath(); g.moveTo(0, -326); g.quadraticCurveTo(q * 34, -352, q * 66, -322); g.quadraticCurveTo(q * 88, -308, q * 92, -334); g.quadraticCurveTo(q * 98, -290, q * 58, -298); g.quadraticCurveTo(q * 26, -304, 0, -316); g.closePath(); fill("#5A2E17"); }); } });
    if (op < 1) [-1, 1].forEach((q) => { const w = 178 * (1 - op) + 4; for (let i = 0; i < 5; i++) rect(DX + (q > 0 ? 178 - (i + 1) * (w / 5) : -178 + i * (w / 5)), 498, w / 5 + 1, FL - 490 + 5 * Math.sin(i * 2 + t * 5), i % 2 ? "#D9345E" : "#B01F48", 4); }); rect(DX - 214, 480, 428, 24, C.yelS, 12); [-222, 222].forEach((q) => circ(DX + q, 492, 18, C.yel));
    const kj = swe * 3 * Math.sin(t * 60); bird("king", 912 + kj, GY + 16, { t, s: 1.72, f: -1, look: ask ? [0.9, 0.2] : [0.7, -0.2], shock: swe * 0.7, w: t < ASK7 ? -2.4 + 0.2 * Math.sin(t * 8) : t > LET ? -2.2 : 1.7, open: 0 }); poly([[892, GY - 134], [908, GY - 134], [916, GY - 72], [900, GY - 56], [884, GY - 72]], C.coral); if (t < ASK7) tag("FOR SALE", 900, 800, 36, C.coral, "#FFF", { s: pr(t, Z.fancy[0] + 0.2, 0.3, E.back) }); if (swe) for (let i = 0; i < 3; i++) { const q = mod(t * 1.5 + i / 3, 1); drop(930 + 34 * i, GY - 224 - 50 * Math.sin(q * Math.PI) + 60 * q, 1.1 * (1 - q)); }
    const mg = pr(t, Z.fancy[0] + 0.3, 0.4, E.back); bird("hornbill", 170, GY, { t, s: 1.5, look: [0.9, lk > 0.3 ? 0 : -0.4], shock: 0.8 * hit(t, FAN, 1.2), open: ask && t < APP ? 0.5 * Math.abs(Math.sin(t * 12)) : st * 0.5, w: ask ? 0 : 0.2 }); if (!ask && mg > 0) at2(312, GY - 122, () => { line([[-4, 44], [-22, 100]], C.ink, 15); circ(0, 0, 48, C.ink); circ(0, 0, 38, "#CDEBFF"); ell(-12, -14, 13, 8, "#FFF", -0.6); }, { s: mg, r: 0.2 * Math.sin(t * 4) });
    if (st > 0) { badge(DX + 158, 830, 46, true, st); burst(DX + 158, 830, 60, t, LET + 0.12, C.mint, 10); }
    below("#3F7FB8", t, { n: 0.5 * hit(t, FAN, 1.6), joy: st > 0.5 ? 1 : 0 });
  }

  // ---------- the call to action (senanghomes, as a button) and the titles ----------
  function button(t) {
    const f = at("vo08", 0), n = at("vo08", 1), m = at("vo08", 2), tap = fin("vo08") + 0.04, gone = 1 - pr(t, F - 0.52, 0.2, E.in), k = pr(t, f - 0.05, 0.4, E.back) * gone, p1 = hit(t, tap, 0.35); if (k <= 0) return;
    at2(540, 331, () => { rect(-352, -62, 704, 142, "#8E2340", 44); at2(0, 12 * p1, () => { rect(-352, -74, 704, 138, C.coral, 44); rect(-328, -65, 656, 18, "rgba(255,255,255,.22)", 9); text("Follow senanghomes", 0, 20, 66, "#FFF", { sh: C.coralS }); }); }, { s: 0.88 * k * (1 + 0.04 * hit(t, n, 0.4)) });
    const q = pr(t, m - 0.05, 0.35, E.back) * gone; if (q > 0) at2(540, 426, () => text("for more information like this", 0, 12, 42, C.cream, { sh: C.ink }), { s: q });
  }
  function heads(t) {
    const fit = (s, z) => { g.font = `800 ${z}px Outfit`; return Math.min(z, (z * 800) / g.measureText(s).width); }, one = (a, b, s, size, c, sub, sc, { ss = 50, sa = a } = {}) => { if (b < 90) b -= 0.05; if (t < a - 0.05 || t >= b) return; size = fit(s, size); if (sub) ss = fit(sub, ss); const k = a <= 0 ? 1 : pr(t, a - 0.05, 0.3, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in), u = a <= 0 ? 1 : pr(t, sa - 0.05, 0.3, E.back); at2(512, 322, () => text(s, 0, 28, size, c, { sh: C.ink }), { s: k * o }); if (sub && u > 0) at2(512, 446, () => text(sub, 0, 14, ss, sc, { sh: C.ink }), { s: u * o }); };
    const w = (v, i) => at(v, i) - 0.02, A = C.cream, Y = C.yel, R = "#FFC2BD", M = "#A6F7DC"; const T1 = ["YOU CAN\u2019T PICK", 112, A, "YOUR DOOR\u2019S COLOUR", Y, { ss: 100 }];
    if (t > F - 0.38) return one(F - 0.33, 99, ...T1);
    one(0, w("vo02", 0) - 0.02, ...T1);
    one(w("vo02", 0), w("vo02", 7) - 0.04, "YOUR CONDO", 112, A, "IS A SCHOOL", Y, { ss: 112, sa: w("vo02", 4) }); one(w("vo02", 7), Z.board[0] + 0.12, "YOUR DOOR WEARS", 104, A, "THE UNIFORM", Y, { ss: 112, sa: w("vo02", 10) });
    one(w("vo03", 0), w("vo03", 3) - 0.02, "IT\u2019S A BY-LAW", 108, Y); one(w("vo03", 3), w("vo03", 9) - 0.04, "NEW LOOK OUTSIDE?", 104, A, "NEW COLOUR?", Y, { ss: 112, sa: w("vo03", 6) }); one(w("vo03", 9), Z.crane[0] + 0.12, "ASK FIRST", 112, A, "IN WRITING", Y, { ss: 116, sa: w("vo03", 11) });
    one(w("vo04", 0), w("vo04", 5) - 0.04, "AND NOT JUST", 104, A, "THE DOOR", Y, { ss: 116, sa: w("vo04", 3) }); [["THE GRILLE", 5, 7], ["THE WINDOWS", 7, 9], ["THE BALCONY", 9, 11]].forEach(([s, a, b]) => one(w("vo04", a), w("vo04", b) - 0.02, s, 116, Y)); one(w("vo04", 11), Z.broke[0] + 0.12, "EVEN AIRCON PIPES", 104, A, "HAVE TO MATCH", Y, { ss: 108, sa: w("vo04", 15) });
    one(w("vo05", 0), w("vo05", 7) - 0.04, "AND WHO FIXES IT", 104, A, "WHEN IT BREAKS?", R, { ss: 104, sa: w("vo05", 4) }); one(w("vo05", 7), Z.flip[0] + 0.12, "SURPRISE!", 116, A, "YOU", Y, { ss: 130, sa: w("vo05", 8) });
    one(w("vo06", 0), w("vo06", 3) - 0.02, "THE GOOD NEWS?", 108, M); one(w("vo06", 3), w("vo06", 8) - 0.04, "YOUR DOOR HAS", 104, A, "TWO FACES", Y, { ss: 116, sa: w("vo06", 6) }); one(w("vo06", 8), Z.fancy[0] + 0.12, "THE INSIDE ONE", 104, A, "IS YOURS", Y, { ss: 120, sa: w("vo06", 11) });
    one(w("vo07", 0), w("vo07", 7) - 0.04, "BUYING A HOME WITH", 104, A, "A FANCY DOOR?", Y, { ss: 112, sa: w("vo07", 4) }); one(w("vo07", 7), Z.home[0] + 0.12, "ASK THE SELLER FOR", 104, A, "THE APPROVAL LETTER", Y, { ss: 104, sa: w("vo07", 11) });
  }
  const NOTES = [
    [0.25, Z.board[0], ["Strata by-laws 2015, by-law 11: the outside of", "your home. Strata homes in Peninsular Malaysia."]],
    [Z.board[0] + 0.45, Z.crane[0], ["Ask the building\u2019s management. Some changes", "need the authorities\u2019 approval too."]],
    [Z.crane[0] + 0.45, Z.broke[0], ["By-law 29(2): fittings, windows, balconies.", "29(4): exposed aircon pipes, in the fa\u00e7ade\u2019s colour."]],
    [Z.broke[0] + 0.45, Z.flip[0], ["By-law 8(5): owners \u201crepair and maintain\u201d their", "home, \u201cincluding doors and windows\u201d."]],
    [Z.flip[0] + 0.45, Z.fancy[0], ["By-law 11 covers the outside only. Renovation", "inside still needs approval (by-law 27)."]],
    [Z.fancy[0] + 0.45, Z.home[0], ["Our own tip, not a rule. The by-laws bind the", "next owner too (paragraph 1 of the by-laws)."]],
  ];
  function small(t) { NOTES.forEach(([a, b, ls]) => { if (t < a || t > b + 0.1) return; g.save(); g.globalAlpha *= pr(t, a, 0.25) * (1 - pr(t, b, 0.1)); rect(180, 1174, 720, 20 + ls.length * 32, "rgba(20,10,56,.72)", 16); ls.forEach((s, i) => text(s, 540, 1207 + i * 32, 27, C.cream, { sh: "rgba(10,2,40,.75)", d: 2 })); g.restore(); }); }

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  const irisBy = (path) => (a, b, k) => { a(); if (k > 0) clip(() => path(k), b); };
  const round = irisBy((k) => { g.beginPath(); g.arc(560, 760, 1700 * k * k, 0, TAU); }), starry = irisBy((k) => { const R = 3300 * k * k, r0 = 2 * k; g.beginPath(); for (let i = 0; i < 10; i++) { const a = r0 - Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? R * 0.5 : R; g.lineTo(560 + Math.cos(a) * q, 760 + Math.sin(a) * q); } g.closePath(); });
  // two door leaves slide apart and the next scene stands behind them
  const gate = (a, b, k) => { if (k <= 0) return a(); b(); [-1, 1].forEach((q) => { g.save(); g.translate(q * 560 * k, 0); g.beginPath(); g.rect(q < 0 ? 0 : 540, 0, 540, H); g.clip(); a(); rect(q < 0 ? 526 : 540, 0, 14, H, C.cream); g.restore(); }); };
  const SEQ = [["school", round, school], ["board", [0, -1], board], ["crane", [1, 0], crane], ["broke", gate, broke], ["flip", starry, flip], ["fancy", [-1, 0], fancy], ["home", round, (t) => paint(t - F)]];
  function world(t) {
    if (t < Z.school[0]) return paint(t);
    let i = SEQ.length - 1; while (t < Z[SEQ[i][0]][0]) i--;
    const [n, d, fn] = SEQ[i], a = () => (i ? SEQ[i - 1][2](t) : paint(t)), b = () => fn(t), k = pr(t, ...Z[n], E.io); if (!inside(t, Z[n])) b(); else if (typeof d === "function") d(a, b, k); else push(a, b, k, ...d);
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
