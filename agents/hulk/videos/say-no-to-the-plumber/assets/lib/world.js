// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best and the reels after it.
// A plumber with eight arms at the door -> jail -> why: a leak is a tourist, it goes downstairs -> a letter and seven days -> a barricade, a judge, a beard -> an emergency: no letter, no door -> but not for tea -> an empty unit needs a phone number, loops.
// Two floors: the scenes change upstairs, the flat downstairs is one shot that fills up with water and drains again.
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
  // ---------- the cut list ----------
  const F = Q.film, FL = 1010, GY = FL + 44;
  const cut = (v, i = 0, d = 0.42, l = 0.44) => [at(v, i) - d, l];
  const Z = { leak: cut("vo02"), letter: cut("vo03"), refuse: cut("vo04"), court: cut("vo04", 4, 0.36, 0.34), cell: cut("vo04", 8, 0.3, 0.36), smash: cut("vo05"), tea: cut("vo06"), empty: cut("vo07"), home: cut("vo08") };
  // ---------- things ----------
  const WET = "#7FD8FF";
  const blinkAt = (t, sd) => { const c = mod(t + sd, 2.9); return c < 0.14 ? Math.sin((c / 0.14) * Math.PI) : 0; };
  const burst = (x, y, r, t, t0, c = "#FFFBE6", n = 10) => { const k = (t - t0) / 0.32; if (k < 0 || k > 1) return; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 0.2, p = r * (0.75 + 0.6 * E.out(k)), q = r * (0.75 + 1.05 * E.out(k)); line([[x + Math.cos(a) * p, y + Math.sin(a) * p], [x + Math.cos(a) * q, y + Math.sin(a) * q]], c, 13 * (1 - k)); } };
  const drop = (x, y, s, c = WET) => at2(x, y, () => { g.beginPath(); g.moveTo(0, -18); g.quadraticCurveTo(16, 4, 0, 14); g.quadraticCurveTo(-16, 4, 0, -18); fill(c); }, { s });
  const badge = (x, y, r, ok, s = 1) => at2(x, y, () => { circ(0, 5, r, "rgba(16,8,48,.35)"); circ(0, 0, r, ok ? C.mint : C.coral); ok ? line([[-r * 0.42, 0], [-r * 0.1, r * 0.34], [r * 0.46, -r * 0.34]], "#FFF", r * 0.24) : [1, -1].forEach((q) => line([[-r * 0.34, -r * 0.34 * q], [r * 0.34, r * 0.34 * q]], "#FFF", r * 0.24)); }, { s });
  const smile = (x, y, r, m, w = 6) => { g.beginPath(); m > 0 ? g.arc(x, y - r * 0.6, r, 0.3, Math.PI - 0.3) : g.arc(x, y + r * 0.9, r, Math.PI + 0.35, TAU - 0.35); g.lineWidth = w; g.strokeStyle = C.ink; g.lineCap = "round"; g.stroke(); };
  const limb = (a, b, bx, by, c, w) => { g.beginPath(); g.moveTo(...a); g.quadraticCurveTo((a[0] + b[0]) / 2 + bx, (a[1] + b[1]) / 2 + by, ...b); g.strokeStyle = c; g.lineWidth = w; g.lineCap = "round"; g.stroke(); };
  const NC = [C.yel, C.mint, "#FFF6E3", "#7FD8FF", "#FF9CC8"];
  const shutEyes = (dx, y, r) => [-dx, dx].forEach((x) => { g.beginPath(); g.arc(x, y - r * 0.2, r * 0.8, 0.25, Math.PI - 0.25); g.lineWidth = r * 0.34; g.strokeStyle = C.ink; g.lineCap = "round"; g.stroke(); });
  const heart = (x, y, s, c, r = 0) => at2(x, y, () => { g.beginPath(); g.moveTo(0, 32); g.bezierCurveTo(-54, -4, -32, -44, 0, -16); g.bezierCurveTo(32, -44, 54, -4, 0, 32); fill(c); }, { s, r });
  const eyes = (dx, y, r, t, body, { o = {}, joy = 0, zz = 0, sd = 0 }) => { if (zz) return shutEyes(dx, y, r); const e = { look: [0, 0], shock: 0, lid: 0, ...o }; e.blink = e.shock > 0.3 ? 0 : blinkAt(t, sd); [-dx, dx].forEach((x) => { if (joy) { g.beginPath(); g.arc(x, y + r * 0.35, r * 0.72, Math.PI + 0.2, TAU - 0.2); g.lineWidth = r * 0.34; g.strokeStyle = C.ink; g.lineCap = "round"; g.stroke(); } else eye(x, y, r, e, body); }); };
  const note = (x, y, s, c) => at2(x, y, () => { ell(-14, 24, 17, 12, c, -0.3); line([[1, 20], [1, -34], [26, -24]], c, 9); }, { s });
  const shades = (dx, y, r, k) => { if (k > 0) at2(0, y, () => { [-dx, dx].forEach((x) => rect(x - r * 1.15, -r * 0.85, r * 2.3, r * 1.7, C.ink, r * 0.5)); rect(-dx, -r * 0.75, dx * 2, r * 0.4, C.ink); [-dx, dx].forEach((x) => line([[x - r * 0.5, r * 0.3], [x + r * 0.2, -r * 0.4]], "rgba(255,255,255,.65)", r * 0.24)); }, { s: k }); };
  const say = (s, x, y, size, k, { tx = 1, bg = "#FFFFFF", fg = "#E8364F" } = {}) => { if (k > 0) at2(x, y, () => { g.font = `800 ${size}px Outfit`; const w = g.measureText(s).width + size * 0.9, h = size * 1.5; poly([[tx * w * 0.24, h * 0.3], [tx * w * 0.44, h * 0.3], [tx * (w * 0.5 + 34), h * 0.5 + 36]], bg); rect(-w / 2, -h / 2 + 8, w, h, "rgba(27,17,71,.3)", h * 0.4); rect(-w / 2, -h / 2, w, h, bg, h * 0.4); text(s, 0, size * 0.35, size, fg); }, { s: k }); };
  const back = ([w, l], y = 760) => { rect(-20, -20, W + 40, FL + 60, w); halo(540, y, [980, 760, 540, 350], [0.12, 0.26, 0.42, 0.58].map((q) => mix(w, l, q))); };
  const floor = (c) => { rect(-20, FL, W + 40, 84, c); rect(-20, FL, W + 40, 9, "rgba(255,255,255,.22)"); for (let i = 0; i < 7; i++) { const x = 60 + i * 160; line([[x, FL + 12], [540 + (x - 540) * 1.1, FL + 82]], "rgba(255,255,255,.08)", 4); } };
  // ---------- the plumber: an octopus, so there is an arm for every tool ----------
  const OC = "#FF8A3D", OS = "#D9601F", OL = "#FFD3A6", BLU = "#3F8CFF";
  const tent = (a, c1, c2, b, w0, w1, c, dots) => {
    const P = (u) => { const v = 1 - u; return [0, 1].map((k) => v * v * v * a[k] + 3 * v * v * u * c1[k] + 3 * v * u * u * c2[k] + u * u * u * b[k]); }, L = [], R = [], D = [];
    for (let i = 0; i <= 16; i++) { const u = i / 16, p = P(u), q = P(Math.min(1, u + 0.02)), r = P(Math.max(0, u - 0.02)), d = Math.hypot(q[0] - r[0], q[1] - r[1]) || 1, nx = -(q[1] - r[1]) / d, ny = (q[0] - r[0]) / d, w = lerp(w0, w1, u) / 2; L.push([p[0] + nx * w, p[1] + ny * w]); R.unshift([p[0] - nx * w, p[1] - ny * w]); if (dots && i > 4 && i % 2) D.push([p[0] + nx * w * 0.42, p[1] + ny * w * 0.42, w * 0.34]); }
    poly([...L, ...R], c); circ(a[0], a[1], w0 / 2, c); circ(b[0], b[1], w1 / 2, c); D.forEach(([x, y, r]) => circ(x, y, r, OL));
  };
  const arm = ([hx, hy, fn, r = 0, s = 1, bend = 0], c = OC, dots = 1) => { const q = hx < 0 ? -1 : 1; tent([q * 42, -104], [q * (96 + bend), -46], [hx + q * 34, hy + 92], [hx, hy], 44, 20, c, dots); if (fn) at2(hx, hy, fn, { r, s }); };
  const octoHead = () => { g.beginPath(); g.moveTo(-56, -56); g.bezierCurveTo(-66, -124, -118, -150, -114, -226); g.bezierCurveTo(-110, -304, -58, -338, 0, -338); g.bezierCurveTo(58, -338, 110, -304, 114, -226); g.bezierCurveTo(118, -150, 66, -124, 56, -56); g.quadraticCurveTo(0, -30, -56, -56); g.closePath(); };
  function octo(x, y, t, o = {}) {
    const p = { s: 1, f: 1, r: 0, sx: 1, sy: 1, air: 0, look: [0, 0], shock: 0, lid: 0, joy: 0, mouth: 1, open: 0, hat: 1, walk: 0, back: [], arms: [], flat: null, party: 0, ...o }, c = p.flat || OC, d = p.flat || OS;
    if (!p.flat) ell(x, y + 4, 150 * p.s * (1 - p.air / 700), 14 * p.s, "rgba(20,10,60,.3)");
    at2(x, y - p.air, () => {
      const u = (q, k) => (p.walk ? 22 * Math.sin(t * p.walk + q * 1.6 + k) : 7 * Math.sin(t * 3 + q + k));
      p.back.forEach((a) => arm(a, d, 0));
      [-1, 1].forEach((q) => tent([q * 34, -88], [q * 92, -78], [q * 92 + u(q, 0), -2], [q * 162 + u(q, 0), -26], 46, 17, d));
      octoHead(); fill(d); clip(octoHead, () => { at2(-9, 0, () => { octoHead(); fill(c); }); if (!p.flat) { [[-70, -262, 15], [-38, -296, 10], [70, -128, 12], [-60, -120, 9]].forEach(([a, b, r]) => circ(a, b, r, d)); ell(-52, -262, 14, 30, "rgba(255,255,255,.25)", 0.6); } });
      [-1, 1].forEach((q) => tent([q * 16, -78], [q * 34, -24], [q * 62 + u(q, 2), 6], [q * 92 + u(q, 2), -20], 46, 16, c, !p.flat));
      if (!p.flat) {
        [-1, 1].forEach((q) => ell(q * 78, -150, 17, 11, "#FF6A55")); eyes(39, -194, 33, t, d, { sd: 0.8, joy: p.joy, o: { look: p.look, shock: p.shock, lid: p.lid } });
        if (p.open > 0.05) { ell(0, -134, 24, 6 + 22 * p.open, "#6E1B38"); } else smile(0, -136, 21, p.mouth, 8);
        if (p.hat) at2(0, -286, () => { g.beginPath(); g.moveTo(-92, 6); g.bezierCurveTo(-92, -92, 92, -92, 92, 6); g.closePath(); fill("#1F5FC4"); g.beginPath(); g.moveTo(-92, 6); g.bezierCurveTo(-92, -92, 70, -96, 76, 6); g.closePath(); fill(BLU); rect(-98, -6, 232, 21, "#1F5FC4", 10); circ(0, -34, 22, C.cream); drop(0, -32, 1.0, BLU); }, { r: -0.05 });
        if (p.party) at2(0, -326, () => { poly([[-52, 0], [52, 0], [6, -118]], "#FF9CC8"); [[-22, -20, 9], [14, -44, 9], [4, -82, 7], [28, -14, 7]].forEach(([a, b, r]) => circ(a, b, r, C.cream)); circ(6, -122, 17, C.yel); }, { r: 0.12 * Math.sin(t * 5), s: p.party });
      }
      p.arms.forEach((a) => arm(a, c, !p.flat));
    }, { sx: p.s * p.f * p.sx, sy: p.s * p.sy, r: p.r });
  }
  // his toolbox
  const plunger = () => { line([[0, 40], [0, -80]], "#C98A4B", 15); g.beginPath(); g.moveTo(-50, -80); g.bezierCurveTo(-48, -138, 48, -138, 50, -80); g.closePath(); fill("#C9283F"); g.beginPath(); g.moveTo(-50, -80); g.bezierCurveTo(-48, -138, 20, -138, 24, -80); g.closePath(); fill("#F0384B"); rect(-58, -90, 116, 18, "#C9283F", 9); };
  const wrench = () => { line([[0, 40], [0, -58]], "#8F9AD8", 21); g.beginPath(); g.arc(0, -86, 30, -0.9, Math.PI + 0.9 - TAU + TAU); g.lineWidth = 21; g.strokeStyle = "#CFD6FF"; g.stroke(); };
  const torch = () => { rect(-16, -30, 32, 76, C.ink, 9); poly([[-30, -62], [30, -62], [16, -26], [-16, -26]], C.yel); };
  const pad = () => { rect(-48, -70, 96, 124, "#7A4B2A", 10); rect(-38, -52, 76, 98, C.cream, 4); [-30, -8, 14].forEach((q) => line([[-24, q], [24, q]], "#B9A98C", 7)); rect(-20, -80, 40, 22, "#8F9AD8", 7); };
  const teapot = () => { ell(0, 0, 66, 52, "#E86AA4"); ell(-8, -4, 54, 44, "#FF9CC8"); limb([-54, 6], [-112, -40], -10, 26, "#E86AA4", 21); g.beginPath(); g.arc(68, 0, 27, -1.6, 1.6); g.lineWidth = 13; g.strokeStyle = "#E86AA4"; g.stroke(); ell(0, -48, 36, 10, C.cream); circ(0, -62, 11, C.yel); };
  const cup = (c = C.cream) => () => { g.beginPath(); g.arc(34, -14, 17, -1.6, 1.6); g.lineWidth = 9; g.strokeStyle = c; g.stroke(); rect(-36, -40, 72, 54, c, [6, 6, 28, 28]); ell(0, -40, 36, 8, "#B8651F"); ell(0, 16, 52, 9, c); };
  const cake = () => { ell(0, 14, 84, 14, C.creamS); rect(-60, -46, 120, 58, "#C98A4B", 8); rect(-60, -50, 120, 26, "#FFC2DA", 10); [-40, -8, 26].forEach((q) => rect(q, -34, 17, 24, "#FFC2DA", 8)); circ(0, -62, 14, C.coral); };
  // a drop on holiday
  const trip = (x, y, t, { s = 1, i = 0, walk = 0, um = 0, bag = 1, r = 0, shock = 0, f = 1 } = {}) => at2(x, y, () => {
    if (um) { line([[0, -100], [0, -196]], C.ink, 7); g.beginPath(); g.arc(0, -186, 78, Math.PI, 0); g.closePath(); fill(NC[i % 5]); [-52, 0, 52].forEach((q) => circ(q, -184, 26, mix(NC[i % 5], "#FFFFFF", 0.35))); rect(-90, -186, 180, 30, "rgba(0,0,0,0)"); }
    [-1, 1].forEach((q) => { const w = walk ? Math.max(0, Math.sin(t * walk + i + (q > 0 ? Math.PI : 0))) * 14 : 0; line([[q * 16, -14], [q * 16, 14 - w]], "#1F7FC4", 9); ell(q * 16 + 5, 17 - w, 14, 7, C.cream); });
    const body = () => { g.beginPath(); g.moveTo(4, -126); g.bezierCurveTo(12, -92, 50, -70, 50, -38); g.bezierCurveTo(50, -8, 26, 4, 0, 4); g.bezierCurveTo(-26, 4, -50, -8, -50, -38); g.bezierCurveTo(-50, -70, -8, -92, 4, -126); }; body(); fill("#2E9BE6"); clip(body, () => ell(-8, -46, 46, 58, "#6FD0FF")); ell(-24, -60, 8, 15, "rgba(255,255,255,.7)", 0.5);
    if (i % 3 === 1) { eyes(17, -46, 13, t, "#2E9BE6", { sd: i, o: { look: [0.5, 0], shock } }); shades(17, -46, 15, 1); } else eyes(17, -46, 14, t, "#2E9BE6", { sd: i, o: { look: [0.6, 0.1], shock } }); shock > 0.5 ? ell(0, -19, 7, 9, "#1B1147") : smile(0, -20, 10, 1, 5);
    if (i % 3 === 0) { ell(4, -92, 48, 11, "#F2C879"); g.beginPath(); g.arc(4, -94, 25, Math.PI, 0); g.closePath(); fill("#FFDF9E"); rect(-21, -101, 50, 9, C.coral); }
    if (bag) { rect(-86, -34, 44, 42, [C.coral, "#7D5FE6", "#22B08C"][i % 3], 8); g.beginPath(); g.arc(-64, -34, 11, Math.PI, 0); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke(); limb([-46, -40], [-64, -42], 0, 6, "#2E9BE6", 8); }
  }, { sx: s * f, sy: s, r });
  const duck = (x, y, s, f = 1, r = 0, o = {}) => at2(x, y, () => { poly([[-56, -34], [-84, -62], [-40, -56]], "#FFC93C"); ell(0, -26, 62, 36, "#F2A01E"); ell(-3, -30, 58, 32, "#FFD43C"); circ(34, -76, 33, "#F2A01E"); circ(32, -78, 31, "#FFD43C"); poly([[56, -84], [92, -74], [56, -62]], "#FF7A3D"); eye(40, -84, 10, { look: [0.4, 0], shock: 0, lid: 0, blink: 0, ...o }, "#F2A01E"); ell(-10, -28, 24, 15, "#F2B81E", -0.3); }, { sx: s * f, sy: s, r });

  // ---------- rooms ----------
  const tub = (x, y, t, { s = 1, full = 0, foam = 1 } = {}, inside = null) => at2(x, y, () => {
    ell(0, -168, 186, 26, "#CFC9EE"); ell(0, -166, 170, 20, "#7FD8FF"); if (inside) inside();
    if (foam) for (let i = 0; i < 9; i++) circ(-150 + i * 38, -170 + 6 * Math.sin(t * 3 + i * 1.3), 25 + 9 * rnd(i), i % 2 ? "#FFFFFF" : "#E9F6FF");
    [-1, 1].forEach((q) => { poly([[q * 96, -34], [q * 140, -34], [q * 136, 0], [q * 112, 0]], C.yelS); });
    g.beginPath(); g.moveTo(-186, -160); g.bezierCurveTo(-180, -30, -120, -20, 0, -20); g.bezierCurveTo(120, -20, 180, -30, 186, -160); g.closePath(); fill("#CFC9EE"); g.beginPath(); g.moveTo(-186, -160); g.bezierCurveTo(-180, -34, -120, -30, -20, -30); g.bezierCurveTo(100, -30, 150, -40, 158, -160); g.closePath(); fill("#FFFDF6"); rect(-198, -176, 396, 22, "#FFFDF6", 11);
    if (full > 0) [[-120, 1], [-30, 0.8], [70, 1]].forEach(([q, k], i) => { const l = 150 * k * full; rect(q - 24, -166, 48, l, "rgba(111,208,255,.9)", 22); circ(q + 5 * Math.sin(t * 9 + i), -166 + l, 21, "rgba(111,208,255,.9)"); });
  }, { s });
  const puddle = (x0, x1, t, k = 1) => { if (k <= 0) return; g.beginPath(); g.moveTo(x0, 1096); for (let i = 0; i <= 12; i++) { const x = lerp(x0, lerp(x0, x1, k), i / 12); g.lineTo(x, 1070 + 5 * Math.sin(t * TAU + i * 1.1)); } g.lineTo(lerp(x0, x1, k), 1096); g.closePath(); fill("#6FD0FF"); };
  const doorway = (x, w, inner = "#170E3E") => { rect(x - 20, 538, w + 40, FL - 538, C.creamS, 10); rect(x, 558, w, FL - 558, inner); };
  const leaf = (x, w, c = ["#FF9F6B", "#F28246", "#FFC29A"]) => { rect(x, 558, w, FL - 558, c[0], 4); rect(x, 558, 9, FL - 558, c[2]); if (w > 90) { [582, 850].forEach((y) => rect(x + w * 0.16, y, w * 0.68, 136, c[1], 8)); circ(x + w * 0.88, 812, 12, C.yel); rect(x + w * 0.28, 756, w * 0.44, 46, C.ink, 8); rect(x + w * 0.28, 756, w * 0.44, 14, "#8F9AD8", 6); } };
  const cap2 = (x, y, s, f, c = "#FF9CC8") => at2(x, y, () => { ell(24, -186, 60, 34, c); [-24, 4, 32, 60].forEach((q, i) => circ(q + 4, -169 + Math.abs(i - 1.5) * 4, 14, mix(c, "#FFFFFF", 0.45))); circ(6, -200, 7, C.cream); circ(38, -204, 7, C.cream); }, { sx: s * f, sy: s });
  const stripes = () => { for (let i = 0; i < 6; i++) rect(-70, -180 + i * 34, 150, 17, "#EDEAFF"); }, jailcap = (x, y, s, f) => at2(x, y, () => { rect(-22, -196, 86, 36, "#EDEAFF", 12); rect(-22, -184, 86, 11, C.navyS); }, { sx: s * f, sy: s });
  const bars = (x0, x1, dy, w = 26, n = 6) => { for (let i = 0; i < n; i++) { const x = lerp(x0, x1, i / (n - 1)); rect(x - w / 2, 470 + dy, w, FL - 440, "#2A2F6E", w / 2); rect(x - w / 2, 470 + dy, w * 0.5, FL - 440, "#8F9AD8", w / 2); } [500, 968].forEach((y) => { rect(x0 - w, y + dy, x1 - x0 + 2 * w, 24, "#2A2F6E", 10); rect(x0 - w, y + dy, x1 - x0 + 2 * w, 11, "#8F9AD8", 6); }); };
  const cellwall = (x, w) => { rect(x, 470, w, FL - 470, "#4C568F"); for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) { const q = x + i * 130 - (j % 2) * 65; if (q < x + w) rect(q + 4, 476 + j * 60, Math.min(122, x + w - q - 4), 52, (i * 3 + j) % 4 ? "#5A65A3" : "#646FB0", 8); } };

  // ---------- 1. somebody at the door ----------
  const TEAL = ["#14507A", "#39A9D8", "#0D3654"], JL = at("vo01", 10) - 0.05;
  function knock(t) {
    const warn = t < JL ? 0.15 * pr(t, JL - 0.62, 0.3, E.back) : 0, jail = t > JL ? 0.15 + 0.85 * pr(t, JL, 0.12, E.in) : 0, sh = hit(t, JL + 0.11, 0.45), bell = t > -2.5 && t < -1.3 ? 1 : 0, d = pr(t, -0.92, 0.26, E.back);
    back(TEAL, 760); g.save(); g.translate(0, 13 * sh * Math.sin(t * 80));
    g.save(); g.globalAlpha *= 0.16; for (let i = 0; i < 10; i++) line([[i * 120, 486], [i * 120, FL]], "#FFF", 3); for (let j = 0; j < 5; j++) line([[-10, 500 + j * 106], [W + 10, 500 + j * 106]], "#FFF", 3); g.restore(); floor(TEAL[2]);
    // the bath, left running
    const over = clamp((t + 4.6) / 1.2), wet = t < -4.4 ? 0 : 1, intub = t < -1.95, hop = pr(t, -1.95, 0.5, E.lin), sing = Math.sin(t * TAU);
    if (jail < 0.5) { line([[300, FL - 6], [300, 720], [232, 720]], "#CFC9EE", 19); if (t > -5.9) rect(222, 726, 21, 140, "rgba(111,208,255,.95)", 10); tub(140, GY - 14, t, { s: 0.98, full: over }, intub ? () => { bird("hornbill", 0, -96 + 6 * sing, { t, s: 1.35, look: bell ? [1, -0.3] : [0.4, -0.5], shock: bell * 0.7, open: bell ? 0 : 0.5 + 0.5 * Math.sin(t * 9), w: -0.6 + 0.4 * Math.sin(t * 9), legs: false, air: 1 }); cap2(0, -96 + 6 * sing, 1.35, 1); } : null); duck(66, GY - 174 + 5 * Math.sin(t * 5), 0.62, 1, 0.08 * Math.sin(t * 4)); if (intub && !bell) [0, 1].forEach((i) => { const q = mod(t * 0.9 + i * 0.5, 1); note(330 + i * 70, 720 - 130 * q, 1.1 * Math.min(1, 4 * (1 - q)), NC[i]); }); }
    if (t < -1.2 && t > -7) for (let i = 0; i < 9; i++) { const q = mod(t * 0.34 + rnd(i), 1), x = 90 + 460 * rnd(i + 4) + 26 * Math.sin(t * 2 + i), r = (12 + 22 * rnd(i + 8)) * Math.min(1, q * 6); if (q < 0.94) { circ(x, 860 - 370 * q, r, "rgba(214,241,255,.3)"); g.beginPath(); g.arc(x, 860 - 370 * q, r, 0, TAU); g.lineWidth = 4; g.strokeStyle = "rgba(255,255,255,.75)"; g.stroke(); circ(x - r * 0.35, 860 - 370 * q - r * 0.35, r * 0.2, "#FFF"); } else burst(x, 860 - 370 * q, r * 0.6, q, 0.94, "#FFF", 7); }
    puddle(120, 975, t, clamp((t + 4) / 1.5) * wet);
    // the door, and who is behind it
    doorway(722, 268); if (d > 0) { glow(856, 780, 240, "#FFE08A", 0.45 * d); const wv = Math.sin(t * 9), sad = jail > 0.5; const go = () => octo(866, GY - 26, t, { s: 1.06, look: [-0.8, sad ? 0.1 : -0.1], shock: sad ? 0.9 : 0, joy: 0, open: sad ? 0.5 : 0.3 * Math.max(0, wv), air: 0, back: [[88, -338, wrench, 0.3], [-118, -342, pad, -0.12 + 0.05 * wv]], arms: d > 0.9 ? [[-196, sad ? -120 : -236 - 14 * wv, plunger, sad ? 0.9 : -0.28 + 0.16 * wv], [-164, -92, torch, -1.2]] : [] }); d < 0.9 ? clip(() => { g.beginPath(); g.rect(722, 558, 268, 560); }, go) : go(); }
    const lw = 268 * (1 - d) + 20 * d, q = bell * 4 * Math.sin(t * 60); leaf(990 - lw + q, lw); { const nk = pr(t, -4.9, 0.35, E.back) * (1 - pr(t, -2.95, 0.25, E.in)); if (nk > 0) tent([858, 782], [820, 760], [858 - 150 * nk, 700 - 30 * nk], [858 - 170 * nk + 16 * Math.sin(t * 5), 782 - 40 * nk + 26 * Math.sin(t * 3.3)], 36, 18, OC, 1); } if (bell) { say("DING DONG!", 830, 640, 52, pr(t, -2.5, 0.2, E.back) * (1 - pr(t, -1.42, 0.12, E.in)), { tx: 1, fg: "#5B34B0" }); [0, 1, 2].forEach((i) => { const a = -2.4 + i * 0.4; line([[700 + 6 * i, 800 - 60 * i], [660 - 8 * i, 790 - 70 * i]], C.cream, 9 * hit(t, a, 0.5)); }); }
    // somebody who does not want visitors
    const no = t > -0.24 && t < JL - 0.55, st = t > JL + 0.05, up = t > JL - 0.55 && t < JL + 0.05, hx = intub ? 0 : lerp(200, 446, hop) - 92 * pr(t, JL + 0.02, 0.12), hy = GY - (intub ? 0 : 230 * Math.sin(Math.PI * hop));
    if (jail > 0) { cellwall(-20, 680); rect(70, 560, 130, 110, "#1E2157", 12); circ(150, 604, 30, "#FFE08A"); [102, 135, 168].forEach((x) => line([[x, 560], [x, 670]], "#2A2F6E", 9)); rect(30, 880, 250, 26, "#7A4B2A", 8); [60, 240].forEach((x) => rect(x, 900, 20, 118, "#5F3920")); }
    if (!intub) { bird("hornbill", hx, hy + (GY - hy) * 1, { air: GY - hy, t, s: 1.74, look: st ? [0.9, -0.2] : up ? [0.3, -1] : [0.95, -0.15], shock: up ? 0.7 : st ? 0.5 + 0.5 * hit(t, JL, 0.9) : 0, lid: no ? 0.32 : 0, open: no ? 0.55 * Math.abs(Math.sin(t * 13)) : st ? 0.35 : 0, w: st ? -0.5 : no ? -0.42 + 0.16 * Math.sin(t * 16) : 1.7, rot: no ? -0.05 : 0, suit: st ? stripes : null, legs: true, sq: 0.22 * hit(t, -1.45, 0.3) * (t > -1.45 ? 1 : 0) }); st ? jailcap(hx, hy, 1.74, 1) : cap2(hx, hy, 1.74, 1); }
    if (st) { limb([330, GY - 12], [206, GY + 4], 0, 22, "#8F9AD8", 9); circ(180, GY - 14, 37, C.ink); circ(170, GY - 26, 9, "rgba(255,255,255,.5)"); }
    say(up ? "NO?" : "NO!", 232, 588, 108, (t > -0.26 && t < JL + 0.05 ? pr(t, -0.26, 0.2, E.back) : 0) * (1 + 0.05 * Math.sin(t * 16)), { tx: 1 });
    if (jail + warn > 0) { clip(() => { g.beginPath(); g.rect(-20, 484, W + 40, 700); }, () => bars(44, 640, -580 * (1 - jail - warn))); if (warn) [80, 300, 520].forEach((x, i) => { const q = mod(t * 2.2 + i * 0.3, 1); circ(x, 500 + 120 * q, 7 * (1 - q), "rgba(255,246,227,.7)"); }); if (jail >= 1) { rect(596, 858, 92, 80, C.yelS, 14); rect(596, 858, 92, 66, C.yel, 14); circ(642, 888, 12, C.ink); rect(637, 888, 10, 26, C.ink); } if (t > JL) burst(330, 800, 250, t, JL + 0.1, "#FFFBE6", 14); [60, 300, 560].forEach((x) => circ(x, GY - 20, 40 * sh, "rgba(255,246,227,.7)")); }
    g.restore();
  }

  // ---------- 2. a leak is a tourist: it goes downstairs ----------
  const PLUM = ["#3B2A8C", "#8A74F0", "#251863"], UPS = at("vo02", 3), FLO = at("vo02", 6), LAW = at("vo02", 10), LET = at("vo02", 12), LOO = at("vo02", 14) - 0.04, HX = 972;
  const T0 = Z.leak[0] - 0.8, GAP = 0.5, WALK = 1.35;
  function leak(t) {
    back(PLUM, 760); g.save(); g.globalAlpha *= 0.14; for (let i = 0; i < 10; i++) line([[40 + i * 120, 486], [40 + i * 120, FL]], "#FFF", 3); for (let j = 0; j < 5; j++) line([[-10, 520 + j * 106], [W + 10, 520 + j * 106]], "#FFF", 3); g.restore(); floor(PLUM[2]);
    const vis = pr(t, LAW - 0.1, 0.4, E.back), lk = pr(t, LOO - 0.05, 0.22, E.back), hid = lk;
    // departures
    at2(786, 584, () => { line([[-150, -140], [-150, -40]], "#8F9AD8", 9); line([[150, -140], [150, -40]], "#8F9AD8", 9); rect(-240, -52, 480, 112, C.ink, 20); rect(-230, -42, 460, 92, C.yel, 14); text("DOWNSTAIRS", -32, 22, 54, C.ink); at2(192, 4 + 7 * Math.sin(t * TAU), () => { line([[0, -26], [0, 20]], C.ink, 13); line([[-19, 4], [0, 24], [19, 4]], C.ink, 13); }); }, { r: 0.02 * Math.sin(t * 3), s: 1 - vis });
    puddle(150, HX, t); ell(HX, 1086, 62, 14, "#120A38");
    line([[70, FL - 6], [70, 640], [150, 640]], "#CFC9EE", 23); rect(140, 648, 25, 190, "rgba(111,208,255,.95)", 12);
    tub(330, GY - 8, t, { s: 1.34, full: 1 }, () => { const y = -112 + 96 * hid + 7 * Math.sin(t * TAU), sg = 1 - vis; bird("hornbill", -10, y, { t, s: 1.26, look: vis ? [0.95, -0.2] : [0.3, -0.6], shock: hid, lid: 0, open: sg > 0.5 ? 0.5 + 0.5 * Math.sin(t * 12) : 0, w: hid ? -1.2 : -0.9 + 0.3 * Math.sin(t * 12), legs: false, air: 1 }); cap2(-10, y, 1.26, 1); if (sg > 0.5) at2(82, y - 104, () => { line([[0, 40], [0, -10]], "#C98A4B", 13); rect(-19, -50, 38, 46, C.cream, 10); [-10, 0, 10].forEach((q) => line([[q, -50], [q, -64]], "#7FD8FF", 6)); }, { r: 0.2 * Math.sin(t * 6) }); });
    duck(150, GY - 232 + 6 * Math.sin(t * 5), 0.8, -1, 0.08 * Math.sin(t * 4));
    if (vis < 0.5) [0, 1].forEach((i) => { const q = mod(t * 0.9 + i * 0.5, 1); note(470 + i * 60, 740 - 90 * q, 1.2 * Math.min(1, 4 * (1 - q)), NC[i + 1]); });
    if (vis > 0) { const ox = lerp(1330, 800, vis); octo(ox, GY - 4, t, { s: 1.14, look: [-0.9, 0.15], shock: 0, joy: 0, walk: vis < 1 ? 16 : 0, back: [[112, -300, wrench, 0.3]], arms: [[96, -110, pad, 0.1]] });
      if (lk > 0) { const mx = lerp(ox - 120, 560, lk), my = lerp(840, 756, lk) + 6 * Math.sin(t * 5); tent([ox - 60, GY - 120], [ox - 90, GY - 20], [mx + 150, my + 260], [mx + 86, my + 116], 50, 26, OC, 1); line([[mx + 66, my + 90], [mx + 104, my + 142]], "#7A4B2A", 30); circ(mx, my, 126 * lk, C.ink); circ(mx, my, 108 * lk, "#D6F1FF"); clip(() => { g.beginPath(); g.arc(mx, my, 108 * lk, 0, TAU); }, () => { rect(mx - 120, my - 120, 240, 240, OC); eye(mx, my + 6, 86 * lk, { look: [-0.75 + 0.35 * Math.sin(t * 7), 0.1], shock: 0, lid: 0.1, blink: 0 }, OS); }); ell(mx - 52, my - 56, 26, 13, "rgba(255,255,255,.75)", -0.7); } }
    // the tour group, one by one, to the hole in the floor
    for (let i = 0; i < 9; i++) { const u = (t - T0 - i * GAP) / WALK; if (u <= 0 || u > 1.25 || T0 + i * GAP > LAW - 0.6) continue; if (u < 1) trip(lerp(480, HX - 96, u), 1070 - 16 * Math.abs(Math.sin(t * 9 + i)), t, { s: 1.24, i, walk: 18 }); else { const q = (u - 1) / 0.25; if (q < 1) clip(() => { g.beginPath(); g.rect(-20, 0, W + 40, 1090); }, () => trip(lerp(HX - 96, HX, q), 1070 - 190 * q * (1 - q) * 2 + 210 * q * q * q, t, { s: 1.24 * (1 - 0.3 * q), i, r: q * 0.5 })); } }
  }

  // ---------- 3. a letter first, then seven days ----------
  const MINT = ["#0E6A5E", "#3FC7A4", "#0A463F"], WRI = at("vo03", 2) - 0.05, SEV = at("vo03", 8) - 0.12, DAY = (i) => SEV + i * 0.13;
  function letter(t) {
    back(MINT, 760); floor(MINT[2]); doorway(752, 250); leaf(752, 250);
    const inn = pr(t, WRI - 0.55, 0.3, E.out), out = pr(t, WRI + 0.28, 0.3, E.in), a = inn * (1 - out), ex = lerp(876, 596, a), ey = lerp(780, 690, a), open = pr(t, WRI - 0.08, 0.32, E.back), rd = t > WRI ? 1 : 0;
    bird("hornbill", 846, GY, { t, s: 1.5, f: -1, look: [0.9, rd ? -0.3 + 0.3 * Math.sin(t * 5) : -0.4], shock: t > DAY(0) ? 0.5 * hit(t, DAY(0), 1.4) : 0, open: 0, w: rd ? -0.2 : 1.7 }); [[-39, -204]].forEach(([x, y]) => { g.beginPath(); g.arc(846 + x, GY + y, 34, 0, TAU); g.lineWidth = 9; g.strokeStyle = C.ink; g.stroke(); line([[846 + x + 34, GY + y], [846 + x + 74, GY + y - 10]], C.ink, 8); });
    if (a > 0) { clip(() => { g.beginPath(); g.rect(-20, 480, 926, 640); }, () => tent([890, 780], [800, 760], [ex + 90, ey - 70], [ex, ey], 40, 22, OC, 1)); if (open <= 0) at2(ex - 30, ey, () => { rect(-70, -46, 140, 92, C.creamS, 8); poly([[-70, -46], [70, -46], [0, 16]], "#FFFDF6"); circ(0, 10, 21, BLU); drop(0, 11, 0.8, C.cream); }, { r: 0.08 * Math.sin(t * 9) }); }
    if (open > 0) at2(lerp(560, 368, open), lerp(690, 762, open), () => {
      rect(-280, -238, 568, 494, "rgba(20,10,60,.28)", 16); rect(-284, -248, 568, 494, "#FFF6D6", 16); rect(-284, -248, 568, 26, C.coral, [16, 16, 0, 0]);
      const L = [["TO THE OWNER", -168, 46, "#C9283F"], ["We need to come in and", -106, 42, C.ink], ["look for a leak.", -56, 42, C.ink], ["YOU HAVE 7 DAYS", 24, 56, "#C9283F"]]; L.forEach(([s, y, z, c], i) => { const k = pr(t, i < 3 ? WRI + 0.1 + i * 0.12 : at("vo03", 6) - 0.1, 0.2, E.back); if (k > 0) at2(0, y, () => text(s, 0, 0, z, c), { s: k }); });
      for (let i = 0; i < 7; i++) { const x = -222 + i * 74, k = pr(t, DAY(i), 0.16, E.back); rect(x - 32, 58, 64, 72, "#E9D9AE", 10); rect(x - 32, 58, 64, 17, "#C9B98A", [10, 10, 0, 0]); text(String(i + 1), x, 118, 38, "#9A8757"); if (k > 0) badge(x, 98, 31, true, k); }
      text("The management", 0, 200, 36, "#7A6A45"); at2(214, 190, () => { [0, 1, 2, 3, 4].forEach((i) => circ(Math.cos(i * 1.256) * 20, Math.sin(i * 1.256) * 20, 10, "rgba(217,96,31,.55)")); });
    }, { s: 0.25 + 0.75 * open, r: -0.02 + 0.5 * (1 - open) });
  }

  // ---------- 4. still no: a barricade, a judge, a beard ----------
  const RUST = ["#8A3B1E", "#F0934A", "#5C2412"], OFF = at("vo04", 4) - 0.02, FIN = at("vo04", 7) - 0.02, YR = [at("vo04", 11) - 0.03, at("vo04", 12) + 0.06, at("vo04", 14) - 0.03];
  const JUNK = [
    [860, 0, () => { rect(-150, -100, 300, 100, "#7D3BC9", 26); rect(-150, -190, 300, 120, "#9A5BE8", 30); [-150, 104].forEach((x) => rect(x, -140, 46, 140, "#7D3BC9", 18)); }, 0],
    [780, 0, () => { rect(-62, -270, 124, 270, "#A9BFE8", 16); rect(-62, -270, 108, 270, "#D9E6FF", 16); line([[-62, -172], [62, -172]], "#8FA8D8", 6); rect(30, -238, 9, 44, C.ink, 4); rect(30, -146, 9, 60, C.ink, 4); }, -0.12],
    [930, 180, () => { rect(-84, -118, 168, 118, "#1E1830", 14); rect(-70, -104, 140, 88, "#4C9BFF", 8); line([[-20, -118], [-50, -160]], "#8F9AD8", 6); line([[20, -118], [50, -160]], "#8F9AD8", 6); }, 0.1],
    [846, 268, () => { rect(-44, -64, 88, 64, "#C9582E", [6, 6, 20, 20]); for (let i = 0; i < 5; i++) limb([0, -60], [-70 + i * 35, -150 + Math.abs(i - 2) * 26], 0, -20, "#2CC58A", 17); }, -0.06],
    [700, 0, () => { rect(-52, -100, 104, 100, "#C98A4B", 6); rect(-10, -100, 20, 100, "#E8B27A"); }, 0.05],
  ];
  function refuse(t) {
    const z = Z.refuse[0] + 0.24, sh = JUNK.reduce((a, _, i) => a + hit(t, z + i * 0.15 + 0.16, 0.25), 0), push = 5 * Math.sin(t * 50);
    back(RUST, 760); floor(RUST[2]); g.save(); g.translate(0, 5 * sh * Math.sin(t * 80)); doorway(722, 268); leaf(722 + 3 * Math.sin(t * 60) * (sh > 0.1 ? 1 : 0), 268);
    tent([850, 780], [780, 740], [700, 640], [640 + 20 * Math.sin(t * 8), 690 + 14 * Math.sin(t * 7)], 34, 18, OC, 1);
    JUNK.forEach(([x, h, fn, r], i) => { const a = z + i * 0.15, k = pr(t, a, 0.18, E.in); if (t < a) return; at2(x + push * 0.3, lerp(200, GY + 4 - h, k), fn, { s: 1.06, r: r + (1 - k) * 0.7 * (i % 2 ? 1 : -1), }); });
    bird("hornbill", 520 + push, GY, { t, s: 1.74, f: -1, look: [0.2, -0.3], shock: 0.3, lid: 0.1, w: 1.5, rot: 0.26 }); cap2(520 + push + 40, GY + 6, 1.7, -1); [0, 1, 2].forEach((i) => { const q = mod(t * 1.8 + i / 3, 1); drop(430 - 60 * q, 760 + 40 * i - 60 * Math.sin(q * 3), 1.4 * (1 - q)); });
    say("STILL NO!", 230, 600, 64, pr(t, at("vo04", 1) - 0.05, 0.2, E.back), { tx: 1 }); g.restore();
  }
  const gavel = (x, y, r, s = 1) => at2(x, y, () => { line([[0, 0], [0, -210]], "#7A4B2A", 25); rect(-104, -290, 208, 106, "#8F5526", 18); rect(-104, -290, 208, 70, "#B9743A", 18); [-104, 78].forEach((q) => rect(q, -298, 28, 122, C.yel, 8)); }, { r, s });
  const COURT = ["#1E2A66", "#5566C8", "#141B47"];
  const swing = (t, a) => (t < a - 0.3 ? 0 : t < a - 0.08 ? -0.35 * pr(t, a - 0.3, 0.2) : t < a ? lerp(-0.35, 1.36, pr(t, a - 0.08, 0.08, E.in)) : 1.36 * (1 - pr(t, a + 0.16, 0.26, E.io)));
  function court(t) {
    const h1 = hit(t, OFF, 0.4), h2 = hit(t, FIN, 0.4), j = h1 + h2; back(COURT, 700); floor(COURT[2]); g.save(); g.translate(0, 14 * j * Math.sin(t * 85));
    [110, 990].forEach((x) => { rect(x - 46, 500, 92, FL - 500, "#EDE3CF", 8); [-24, 0, 24].forEach((q) => line([[x + q, 540], [x + q, FL - 30]], "#CDBF9E", 7)); rect(x - 62, 490, 124, 34, C.cream, 6); rect(x - 62, FL - 34, 124, 34, C.cream, 6); });
    // a goose with a wig has the last word
    const fr = 0.7 * (h1 + h2); bird("goose", 500, 850, { t, s: 1.62, f: 1, look: [0.8, 0.4], lid: 0.38 * (1 - fr), open: hit(t, OFF, 0.9), w: 1.6, legs: false, air: 1 });
    at2(500, 850, () => { [[-2, -196, 27], [24, -208, 27], [50, -194, 23], [-16, -168, 21], [-20, -140, 19], [-14, -116, 16]].forEach(([x, y, r]) => { circ(x, y + 3, r, "#C9C2B4"); circ(x, y, r, "#F4EFE3"); circ(x, y, r * 0.45, "#D8D1C2"); }); }, { s: 1.62 });
    rect(372, 838, 640, 176, "#6B3B1C", 12); rect(372, 838, 640, 30, "#9A5A2C", 10); rect(408, 886, 568, 104, "#7E4824", 10); at2(692, 938, () => { circ(0, 0, 40, C.yel); line([[0, -24], [0, 22]], C.ink, 6); line([[-26, -14], [26, -14]], C.ink, 6); [-24, 24].forEach((q) => { g.beginPath(); g.arc(q, 0, 12, 0, Math.PI); g.closePath(); fill(C.ink); }); });
    // the piggy bank has seen better days
    const pk = t > FIN ? 1 - 0.62 * pr(t, FIN, 0.06) : 1, px = 914 + 3 * Math.sin(t * 60) * (t < FIN ? 1 : 0); at2(px, 838 - (t < FIN ? 46 * Math.abs(Math.sin(clamp((t - OFF) / 0.35) * Math.PI)) : 0), () => { ell(0, -46, 70, 48, "#E86AA4"); ell(-6, -50, 62, 42, "#FF9CC8"); [-34, 30].forEach((q) => rect(q - 10, -14, 20, 16, "#E86AA4", 4)); poly([[-44, -84], [-30, -112], [-14, -88]], "#E86AA4"); ell(-64, -46, 15, 20, "#E86AA4"); eye(-34, -62, 11, { look: [-0.4, t > OFF ? -0.8 : 0], shock: t > OFF ? 0.8 : 0, lid: 0, blink: 0 }, "#E86AA4"); rect(-10, -94, 34, 8, C.ink, 4); }, { sx: 1 + (1 - pk) * 0.7, sy: pk, s: 1 });
    const cg = t - FIN; if (cg > 0) for (let i = 0; i < 14; i++) { const a = -0.3 - rnd(i) * 2.5, v = 420 + 330 * rnd(i + 20), x = px + Math.cos(a) * v * cg, y = 790 + Math.sin(a) * v * cg * 1.4 + 1500 * cg * cg; circ(x, y, 24, C.yelS); circ(x - 3, y - 3, 19, C.yel); }
    // and the one it is about gets shorter with every knock
    const sink = 66 * pr(t, OFF, 0.07) + 62 * pr(t, FIN, 0.07); clip(() => { g.beginPath(); g.rect(-20, 480, 420, GY - 474); }, () => { bird("hornbill", 226, GY + sink, { t, s: 1.62, look: [0.8, -0.8], shock: 0.35 + 0.65 * j, open: 0, w: 1.75, sq: 0.25 * j }); cap2(226, GY + sink, 1.62, 1); }); ell(226, GY + 6, 96, 13, "rgba(10,8,40,.5)");
    const r = t < FIN - 0.3 ? swing(t, OFF) : swing(t, FIN), gx = t < FIN - 0.3 ? 560 : lerp(560, 690, pr(t, FIN - 0.34, 0.14)); limb([540, 800], [gx, 800], 0, -26, C.goose, 30); gavel(gx, 800, r + 0.14, 0.9); burst(775, 812, 110, t, OFF, "#FFFBE6", 12); burst(px, 790, 130, t, FIN, C.yelL, 12); g.restore();
  }
  function cell(t) {
    const y = YR.filter((a) => t >= a).length, bk = y ? hit(t, YR[y - 1], 0.4) : 0; back(["#333B78", "#5A65A3"], 700); cellwall(-20, W + 40); floor("#2A2F5E"); rect(770, 540, 180, 150, "#1E2157", 14); circ(890 - 30 * y, 612, 36, "#FFE08A"); [820, 860, 900].forEach((x) => line([[x, 540], [x, 690]], "#2A2F6E", 11));
    // the calendar turns its own pages
    at2(218, 690, () => { rect(-128, -128, 262, 280, "rgba(20,10,60,.35)", 14); rect(-134, -136, 262, 280, "#FFF6D6", 14); rect(-134, -136, 262, 66, C.coral, [14, 14, 0, 0]); text("YEAR", 0, -86, 50, "#FFF"); text(String(Math.max(1, y)), 0, 104, 190, C.ink); }, { r: -0.03 + 0.09 * bk * Math.sin(t * 40), s: 1 + 0.1 * bk }); for (let i = 0; i < y; i++) for (let k = 0; k < 4; k++) line([[90 + i * 92 + k * 17, 880], [90 + i * 92 + k * 17, 940]], "#C9D0FF", 7), k === 3 && line([[82 + i * 92, 928], [150 + i * 92, 892]], "#C9D0FF", 7);
    const bl = [0, 60, 150, 262].reduce((a, v, i) => (i <= y ? v : a), 0), pre = [0, 0, 60, 150][y] || 0, L = lerp(pre, bl, y ? pr(t, YR[y - 1], 0.25, E.back) : 0), hx = 560, s = 2.0;
    bird("hornbill", hx, GY, { t, s, look: [0.5, y > 1 ? -0.2 : 0.2], lid: 0.14 * y, shock: bk * 0.8, w: 1.75, suit: stripes }); jailcap(hx, GY, s, 1);
    if (L > 0) at2(hx + 88, GY - 212, () => { g.beginPath(); g.moveTo(-56, -14); g.quadraticCurveTo(-70, L * 0.6, -18 + 8 * Math.sin(t * 3), L + 24); g.quadraticCurveTo(58, L * 0.7, 48, -6); g.closePath(); fill("#CFC9EE"); g.beginPath(); g.moveTo(-46, -14); g.quadraticCurveTo(-52, L * 0.55, -18 + 8 * Math.sin(t * 3), L + 6); g.quadraticCurveTo(36, L * 0.6, 34, -6); g.closePath(); fill("#FFFDF6"); });
    // the mouse has a family by now
    const mouse = (x, k, i) => at2(x, GY + 2 - 8 * Math.abs(Math.sin(t * 7 + i)), () => { limb([-34, -14], [-78, -30], 0, 26, "#E8A0B8", 7); ell(0, -30, 40, 31, "#9AA3C8"); circ(26, -50, 24, "#9AA3C8"); [12, 38].forEach((q) => { circ(q, -74, 14, "#7E88B4"); circ(q, -74, 8, "#E8A0B8"); }); circ(32, -52, 5, C.ink); circ(50, -44, 5, "#E8707A"); }, { sx: -k, sy: k }); [[930, 1.25, 1], [830, 1.1, 2], [1010, 0.7, 3], [886, 0.62, 3], [764, 0.66, 3]].forEach(([x, k, n], i) => { if (y >= n) mouse(x, k * pr(t, YR[n - 1] + 0.05 * i, 0.2, E.back), i); });
    bars(60, 1020, 0, 20, 7);
  }

  // ---------- 5. an emergency: no letter, no door ----------
  const RED = ["#7A1430", "#E8455A", "#520C20"], EMR = at("vo05", 2), NOL = at("vo05", 3) - 0.03, BRK = at("vo05", 7) + 0.02, DOR = at("vo05", 10) - 0.02;
  function smash(t) {
    const gone = t > BRK + 0.1, dk = pr(t, DOR, 0.2, E.in), sh = hit(t, BRK + 0.08, 0.4) + hit(t, DOR + 0.19, 0.45), p = 0.5 + 0.5 * Math.sin(t * TAU * 1.5);
    back(RED, 760); g.save(); g.globalAlpha *= 0.2 + 0.18 * p; glow(930, 560, 620, "#FFB3A8", 1); g.restore(); floor(RED[2]); g.save(); g.translate(7 * sh * Math.sin(t * 95), 12 * sh * Math.sin(t * 80));
    at2(960, 566, () => { rect(-44, 26, 88, 22, C.ink, 8); g.beginPath(); g.arc(0, 28, 38, Math.PI, 0); g.closePath(); fill(mix("#C9283F", "#FFD0C8", p)); });
    const X = 560, w = 290; doorway(X, w, "#123A5C"); clip(() => { g.beginPath(); g.rect(X, 558, w, FL - 558); }, () => { rect(X, 700, w, 330, "#3F9BE0"); for (let i = 0; i < 4; i++) ell(X + 40 + i * 74, 700, 46, 11 + 4 * Math.sin(t * 9 + i), "#8FD8FF"); duck(X + 74, 716 + 6 * Math.sin(t * 6), 0.7); });
    const wd = 1 - dk * 0; // the door, with a very clear idea of who came through it
    if (gone && dk < 1) clip(() => { g.beginPath(); g.rect(X, 558, w, 520); }, () => octo(X + w / 2 + 6, GY - 30, t, { s: 0.92, look: [-0.2, 0.1], joy: 1, open: 0.5, arms: [[-96, -300, plunger, 0]], back: [[96, -300, wrench, 0.2]] }));
    if (dk < 1) at2(X, FL, () => { leaf0(0, w, gone ? t : 0); }, { sy: 1 - 0.94 * dk, sx: 1 + 0.1 * dk }); else { rect(X - 20, GY - 22, w + 50, 20, "#C9622E", 8); octo(X + w / 2 + 6, GY - 28, t, { s: 1.04, look: [-0.3, 0], joy: 1, open: 0.6, air: 26 * Math.abs(Math.sin(t * 8)), arms: [[-150, -300, plunger, -0.2 + 0.2 * Math.sin(t * 12)], [150, -300, wrench, 0.2]], back: [[-110, -390, torch, -0.3], [112, -390, pad, 0.2]] }); }
    // water under pressure
    const jets = t < BRK + 0.6 ? 1 : 1 - pr(t, DOR + 0.2, 0.3); if (jets > 0) { [[X + 146, 779, 1], [X + 20, 1000, 0.8], [X + 250, 1000, 0.8]].forEach(([x, y, k], i) => { if (i === 0 && gone) return; for (let q = 0; q < 9; q++) { const u = mod(t * 2.6 + q / 9 + i * 0.3, 1), dr = i === 2 ? 1 : -1; drop(x + dr * 190 * u * k, y - 120 * u * (1 - u) * 2 + 80 * u * u, 1.7 * (1 - 0.6 * u) * jets, "#8FD8FF"); } }); }
    if (sh > 0.05) for (let i = 0; i < 12; i++) { const a = rnd(i) * TAU, q = 1 - sh; at2(X + 140 + Math.cos(a) * 330 * q, 780 + Math.sin(a) * 260 * q + 200 * q * q, () => rect(-22, -8, 44, 16, i % 2 ? "#FF9F6B" : "#F28246", 3), { r: a + q * 8, s: 1 - q * 0.7 }); }
    puddle(-20, 1100, t); at2(X + 146, 640, () => { rect(-116, -46, 232, 92, C.cream, 12); text("ON HOLIDAY", 0, 13, 37, "#C9283F"); }, { r: 0.05 * Math.sin(t * 5), s: gone ? 0 : 1 }); if (gone) { const k = t - BRK - 0.1; at2(X + 146 - 420 * k, 640 - 500 * k + 1500 * k * k, () => { rect(-116, -46, 232, 92, C.cream, 12); text("ON HOLIDAY", 0, 13, 37, "#C9283F"); }, { r: -k * 7 }); }
    // eight arms, one plan
    if (!gone) { const wind = pr(t, BRK - 0.42, 0.26), run = pr(t, BRK - 0.1, 0.2, E.in), ox = lerp(250 - 70 * wind, X + 130, run), nl = t > NOL ? 1 : 0; octo(ox, GY, t, { s: 1.08, sx: 1 - 0.14 * wind + 0.24 * run, r: -0.12 * wind + 0.34 * run, walk: run > 0 ? 30 : 0, look: [0.9, 0], lid: wind > 0.2 ? 0.34 : 0, shock: nl ? 0 : 0.8, mouth: nl ? 0.5 : -1, back: [[126, -330, wrench, 0.4], [-124, -330, plunger, -0.3]], arms: [[-150, -120, torch, -1.4], [150, -180, nl ? null : pad, 0.15]] }); }
    if (t > NOL && t < NOL + 0.7) { const k = (t - NOL) / 0.7; at2(420 + 60 * k, 760 - 330 * k + 420 * k * k, () => { rect(-70, -46, 140, 92, C.creamS, 8); poly([[-70, -46], [70, -46], [0, 16]], "#FFFDF6"); badge(0, 0, 40, false, pr(t, NOL + 0.04, 0.16, E.back)); }, { r: k * 3 }); }
    if (!gone && t > BRK - 0.42) say("STAND BACK!", 300, 560, 50, pr(t, BRK - 0.4, 0.15, E.back), { tx: -1 });
    burst(X + 146, 800, 230, t, BRK + 0.08, "#FFFBE6", 14); if (dk >= 1) [-1, 1].forEach((q) => circ(X + 146 + q * (190 + 90 * (1 - sh)), GY - 14, 46 * sh, "rgba(255,246,227,.8)")); g.restore();
  }
  const leaf0 = (x, w, hole) => { g.save(); g.translate(x, -FL); leaf(0, w); if (hole) clip(() => { g.beginPath(); g.rect(0, 558, w, FL - 558); }, () => { [["#FFE3C2", 0.86, 0], ["#0F3352", 0.79, -8]].forEach(([c, s, y]) => octo(w / 2, GY - 44 + y, 0, { s, flat: c, arms: [[-148, -344, null], [148, -344, null], [-158, -190, null], [158, -190, null]] })); });
    if (hole) at2(w / 2, GY - 52, () => { const b = blinkAt(hole, 1.3); [-31, 31].forEach((x) => { eye(x, -154, 25, { look: [0.4 * Math.sin(hole * 2), 0], shock: 0, lid: 0, blink: b }, "#0F3352"); }); }); g.restore(); };

  // ---------- 6. not for tea ----------
  const NITE = ["#141A4E", "#3A4699", "#0C1033"], DAYS = ["#2E8FD6", "#9ADBFF", "#1B5E96"], CNT = at("vo06", 2), TEA = at("vo06", 7), REA = at("vo06", 11) - 0.05, DEC = at("vo06", 15) - 0.15;
  function tea(t) {
    const day = pr(t, DEC, 0.4, E.io), P = NITE.map((c, i) => mix(c, DAYS[i], day)), k1 = pr(t, REA, 0.24, E.back), no = t > CNT && t < at("vo06", 8) + 0.05; back(P, 720);
    g.save(); g.globalAlpha *= 1 - day; for (let i = 0; i < 16; i++) circ(40 + rnd(i) * 1000, 490 + rnd(i + 30) * 250, 3 + 3 * Math.abs(Math.sin(t * 2 + i)), "#FFF6E3"); g.restore();
    const an = Math.PI * day, orb = (a, fn) => { const x = 560 + 340 * Math.cos(a), y = 960 - 380 * Math.sin(a); if (y < 900) fn(x, y); }; orb(0.95 + an, (x, y) => { circ(x, y, 56, "#FFF3C4"); circ(x - 22, y - 10, 46, P[1]); }); orb(-0.95 + an * 0.62 , (x, y) => { glow(x, y, 190, "#FFE08A", 0.7); circ(x, y, 62, C.yel); });
    for (let i = 0; i < 8; i++) { const x = 330 + i * 100, h = 90 + 130 * rnd(i + 4); rect(x, 930 - h, 78, h, mix("#232C6E", "#5FB4E8", day), 6); for (let q = 0; q < 6; q++) rect(x + 14 + (q % 2) * 30, 945 - h + Math.floor(q / 2) * 34, 17, 19, mix(rnd(q + i * 6) > 0.5 ? "#FFE08A" : "#39448F", "#CDEEFF", day), 3); }
    rect(300, 900, 800, 20, mix("#5B65B8", "#FFFDF6", day), 8); for (let i = 0; i < 12; i++) rect(330 + i * 66, 910, 11, 106, mix("#5B65B8", "#FFFDF6", day), 4); floor(P[2]);
    // his door, his nightcap
    rect(-20, 480, 350, FL - 480, mix("#4A3A86", "#F2C9A0", day)); doorway(56, 230, mix("#2A1E5C", "#FFE9B0", day)); const ok = t > DEC + 0.3; bird("hornbill", 176, GY, { t, s: 1.56, look: [0.9, 0], lid: ok ? 0 : 0.42 + 0.05 * Math.sin(t * 3), open: no ? 0.4 * Math.abs(Math.sin(t * 12)) : 0, w: ok ? -0.6 + 0.4 * Math.sin(t * 14) : no ? -0.35 + 0.1 * Math.sin(t * 14) : 1.7 });
    const nc = t - DEC - 0.2; if (nc < 0.7) at2(214 + (nc > 0 ? 300 * nc : 0), GY - 270 - (nc > 0 ? 700 * nc - 1200 * nc * nc : 0), () => { g.beginPath(); g.moveTo(-54, 6); g.quadraticCurveTo(-20, -112, 66, -30); g.quadraticCurveTo(28, -34, 50, 6); g.closePath(); fill("#7FA8FF"); rect(-60, -6, 118, 24, C.cream, 12); circ(68, -22 + 6 * Math.sin(t * 5), 17, C.cream); }, { r: nc > 0 ? nc * 8 : 0 });
    // the guest: first with a teapot, then with a reason
    const ox = 740, wv = Math.sin(t * 6), po = pr(t, TEA - 0.35, 0.3), cg = k1 > 0; octo(ox, GY, t, { s: 1.12, look: [-0.8, cg ? 0 : -0.1], joy: ok ? 1 : 0, open: cg ? 0 : 0.35 * Math.max(0, wv), mouth: 1, hat: cg ? 1 : 0, party: cg ? 0 : 1, sy: 1 + 0.03 * wv, back: cg ? [[132, -310, wrench, 0.3]] : [[136, -300, cake, 0.05 * wv], [-150, -210, null]], arms: cg ? [[-176, -120, null], [150, -120, torch, 1.2]] : [[-128, -286 + 20 * po, teapot, -0.45 * po], [-176, -120, cup(C.cream), 0], [170, -130, cup("#FFC2DA"), 0.04 * wv]] });
    if (!cg && po > 0.7) { const y0 = GY - 286, y1 = GY - 180; line([[ox - 268, y0 - 18], [ox - 204, y1 + 4]], "#B8651F", 11); }
    if (cg) at2(ox - 222, GY - 196, () => { rect(-128, -96, 256, 180, "rgba(20,10,60,.3)", 18); rect(-132, -104, 256, 180, C.cream, 18); line([[-90, -40], [90, -40]], "#8F9AD8", 38); line([[-90, -48], [90, -48]], "#CFD6FF", 13); rect(-18, -66, 40, 52, "#6B77C4", 8); [0, 1].forEach((i) => { const q = mod(t * 1.6 + i * 0.5, 1); drop(2, -4 + 62 * q, 1.7 * (1 - q * 0.5)); }); }, { s: k1, r: -0.04 });
    if (cg) badge(ox - 112, GY - 296, 46, true, pr(t, REA + 0.16, 0.22, E.back));
    // what time do you call this?
    const cx = 480, cy = 602, hr = lerp(3, 10, day); circ(cx, cy + 5, 88, "rgba(20,10,60,.35)"); circ(cx, cy, 86, C.ink); circ(cx, cy, 74, C.cream); for (let i = 0; i < 12; i++) circ(cx + Math.sin((i / 12) * TAU) * 60, cy - Math.cos((i / 12) * TAU) * 60, i % 3 ? 4 : 7, C.ink); const ha = (hr / 12) * TAU, ma = day * 7 * TAU; line([[cx, cy], [cx + Math.sin(ha) * 34, cy - Math.cos(ha) * 34]], C.ink, 12); line([[cx, cy], [cx + Math.sin(ma) * 54, cy - Math.cos(ma) * 54]], C.coral, 8); circ(cx, cy, 8, C.ink); tag(day > 0.8 ? "10 AM" : "3 AM", cx, cy + 112, 36, day > 0.8 ? C.mint : C.coral, day > 0.8 ? C.ink : "#FFF"); if (day > 0.9) badge(cx + 76, cy - 52, 36, true, pr(t, DEC + 0.36, 0.2, E.back));
    if (no) at2(ox - 10, GY - 200, () => { const r = 190; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.lineWidth = 34; g.strokeStyle = "rgba(240,56,75,.95)"; g.stroke(); line([[-r * 0.7, -r * 0.7], [r * 0.7, r * 0.7]], "rgba(240,56,75,.95)", 34); }, { s: pr(t, CNT, 0.18, E.back), r: 0.05 * hit(t, CNT, 0.5) * Math.sin(t * 50), a: 1 - pr(t, at("vo06", 5), 0.16) });
  }

  // ---------- 7. nobody home: a number is cheaper than a door ----------
  const DUST = ["#4B4470", "#A79BD8", "#322C50"], LEV = at("vo07", 4) - 0.05, NUM = at("vo07", 7), CHP = at("vo07", 8) - 0.05, NEW = at("vo07", 12) - 0.03;
  const sheet = (x, w, h, t, o) => at2(x, GY, () => { const top = () => { g.beginPath(); g.moveTo(-w / 2, 0); g.bezierCurveTo(-w / 2 + 10, -h * 0.7, -w * 0.44, -h, -w * 0.2, -h); g.lineTo(w * 0.2, -h); g.bezierCurveTo(w * 0.44, -h, w / 2 - 10, -h * 0.7, w / 2, 0); for (let i = 0; i < 6; i++) g.quadraticCurveTo(w / 2 - ((i + 0.5) * w) / 6, -26, w / 2 - ((i + 1) * w) / 6, 0); g.closePath(); }; top(); fill("#CFC9EE"); clip(top, () => at2(-14, 0, () => { top(); fill("#F4F1FF"); })); eyes(26, -h * 0.62, 17, t, "#CFC9EE", { sd: w, ...o }); smile(0, -h * 0.62 + 34, 11, 1, 6); }, { sy: 1 + 0.02 * Math.sin(t * 3 + w) });
  function empty(t) {
    back(DUST, 760); floor(DUST[2]); const ph = pr(t, LEV - 0.12, 0.3, E.back), sl = pr(t, CHP, 0.36, E.io), ring = t > NUM - 0.1 && t < CHP + 0.1, nw = pr(t, NEW, 0.22, E.back);
    [[70, 500], [1010, 500]].forEach(([x, y], q) => { const d = q ? -1 : 1; for (let i = 0; i < 4; i++) line([[x - d * 90, y - 30], [x + d * (120 - i * 38), y + i * 62 - 20]], "rgba(255,255,255,.35)", 3); for (let i = 1; i < 4; i++) limb([x + d * (120 - 90 * (i / 4)) * (i / 3.4) - d * 20, y - 24 + 6 * i], [x - d * 70, y + 56 * i], d * 14, 6, "rgba(255,255,255,.3)", 3); });
    const lk = [ph > 0.5 ? (sl > 0.5 ? 0.9 : 0.7) : Math.sin(t * 2.2), ph > 0.5 ? -0.4 : -0.1], jo = ring ? 1 : 0; sheet(178, 270, 230, t, { o: { look: lk }, joy: jo }); sheet(396, 160, 330, t + 1, { o: { look: lk }, joy: jo });
    const sy = 600 + 70 * Math.sin(t * 2.4); line([[540, 470], [540, sy]], "#EDEAFF", 4); at2(540, sy + 26, () => { [-1, 1].forEach((q) => [0, 1, 2, 3].forEach((i) => limb([q * 16, -6 + i * 7], [q * 54, -30 + i * 24 + 5 * Math.sin(t * 9 + i)], q * 6, -20, C.ink, 6))); circ(0, 0, 32, "#2A2050"); eyes(12, -4, 11, t, "#2A2050", { sd: 3, o: { look: [0, 0.6] } }); }, { s: 1 - ph });
    // the door that was
    doorway(730, 250, "#6FB6E8"); at2(730, FL, () => { leaf0(0, 250, t); }, {}); [[770, 690, 0.5], [930, 870, -0.6], [800, 930, 0.2]].forEach(([x, y, r]) => at2(x, y, () => { rect(-54, -17, 108, 34, "#F2C9A0", 14); rect(-18, -17, 36, 34, "#E0A56A", 4); [-8, 0, 8].forEach((q) => circ(q, 0, 2.5, C.ink)); }, { r }));
    if (nw > 0) at2(856, 588, () => { limb([0, -46], [0, -20], 8, -6, C.cream, 7); poly([[-128, 0], [-94, -46], [128, -46], [128, 46], [-94, 46]], C.coralS); poly([[-122, 0], [-90, -40], [122, -40], [122, 40], [-90, 40]], C.coral); circ(-92, 0, 10, C.cream); text("OUCH!", 22, 19, 56, "#FFF"); }, { s: nw, r: 0.1 * Math.sin(t * 6) });
    if (nw > 0) at2(620, 790, () => { circ(0, 5, 58, "rgba(16,8,48,.35)"); circ(0, 0, 58, C.yel); line([[19, -27], [-21, 0], [19, 27]], C.ink, 15); }, { s: nw });
    // the phone, and where he really is
    if (ph > 0) { const px = lerp(560, 372, sl), py = lerp(1340, 770, ph) + (ring ? 7 * Math.sin(t * 70) : 0), hap = t < CHP; tent([px + 330, 1130], [px + 330, 960], [px + 240, 960], [px + 116, py + 120], 60, 34, OC, 1); at2(px, py, () => {
      rect(-140, -262, 280, 524, C.ink, 40); clip(() => box(-124, -240, 248, 480, 26), () => { rect(-124, -240, 248, 480, "#7FD8FF"); circ(70, -176, 34, C.yel); rect(-124, -10, 248, 60, "#3F9BE0"); rect(-124, 36, 248, 210, "#FFE0A0"); at2(-4, 66, () => { bird("hornbill", 0, 0, { t, s: 0.94, look: [0.5, 0], shock: hap ? 0 : 0.8, open: hap ? 0.4 * Math.abs(Math.sin(t * 9)) : 0.5, w: hap ? -0.7 + 0.4 * Math.sin(t * 10) : 1.7 }); if (hap) at2(28, -128, () => { rect(-22, -12, 58, 24, C.ink, 9); }); ell(16, -162, 52, 12, "#F2C879"); }); rect(-124, 78, 248, 164, C.cream); text("OWNER", 0, 126, 46, C.ink); rect(-96, 148, 192, 68, C.mint, 34); text("CALL ME", 0, 197, 38, C.ink); }); }, { r: -0.06 + 0.04 * Math.sin(t * 3), s: 1.04 });
      if (ring) [-1, 1].forEach((q) => [0, 1].forEach((i) => { g.beginPath(); g.arc(px, py - 30, 200 + i * 44, q > 0 ? -0.5 : Math.PI - 0.5, q > 0 ? 0.5 : Math.PI + 0.5); g.lineWidth = 13; g.strokeStyle = i ? "rgba(76,224,179,.55)" : C.mint; g.stroke(); })); badge(px + 134, py - 236, 44, true, pr(t, NUM, 0.22, E.back)); }
  }

  // ---------- the flat downstairs: it never cuts, the water only rises ----------
  const C1 = 1262, C2 = 1884, DRY = at("vo06", 13), BURST = EMR - 0.05;
  const LV = [[Z.leak[0] + 1.3, 0], [Z.letter[0] + 0.2, 62], ...[...Array(7)].flatMap((_, i) => [[DAY(i), 62 + i * 20], [DAY(i) + 0.1, 82 + i * 20]]), [Z.refuse[0], 206], [Z.smash[0], 252], [BURST, 256], [BURST + 0.8, 350], [DOR + 0.2, 368], [DOR + 0.7, 352], [DRY, 0]];
  const level = (t) => { let i = 0; while (i < LV.length && t >= LV[i][0]) i++; if (!i) return 0; if (i === LV.length) return 0; const [a, x] = LV[i - 1], [b, y] = LV[i]; return lerp(x, y, E.io(clamp((t - a) / (b - a)))); };
  function slab(t) {
    rect(-20, FL + 84, W + 40, C1 - FL - 84, "#2B1D5C"); rect(-20, FL + 84, W + 40, 11, "#4A379A"); for (let i = 0; i < 34; i++) ell(rnd(i) * 1080, 1112 + rnd(i + 50) * 140, 7 + 12 * rnd(i + 9), 5 + 7 * rnd(i + 3), i % 3 ? "#3A2A78" : "#22164C", rnd(i) * 3); rect(-20, C1 - 14, W + 40, 14, "#1A1040");
    rect(HX - 40, FL + 84, 80, C1 - FL - 84, "#140B38"); rect(HX - 40, FL + 84, 9, C1 - FL - 84, "#0D0728");
  }
  function downstairs(T) {
    const t = T > Z.home[0] + 0.5 ? T - F : T, lv = level(T), Y = C2 - lv, wet = lv > 4, em = pr(T, BURST, 0.3) * (1 - pr(T, DOR + 0.2, 0.4)), draining = T > DOR + 0.4 && wet, fl = clamp((lv - 58) / 60), bob = fl * 9 * Math.sin(T * 3.1), calm = T > Z.empty[0] && T < Z.home[0] + 0.5;
    rect(-20, C1, W + 40, H - C1, "#7A2F5C"); for (let i = 0; i < 10; i++) rect(-10 + i * 120, C1, 60, C2 - C1, "#8A3A69"); rect(-20, C1, W + 40, 10, "rgba(20,8,40,.4)");
    const on = !(lv > 340 || (T > BURST && T < Z.empty[0])) ? 1 : 0.15; glow(935, 1476, 330, "#FFD58A", 0.6 * on);
    // the stain that started it all
    const st = T > Z.empty[0] ? lerp(1, 0.6, pr(T, Z.home[0], 2.5, E.io)) : clamp(0.6 + Math.max(0, T - 3) / 14); [[HX, 1.25], [640, 0.7], [250, 0.9]].forEach(([x, k], i) => { const q = st; ell(x, C1 + 2, 128 * k * q, 30 * k * q, "#5C2147"); ell(x, C1, 92 * k * q, 19 * k * q, "#48183A"); });
    // a family portrait
    at2(196, 1420, () => { rect(-78, -78, 156, 156, C.yelS, 10); rect(-64, -64, 128, 128, "#FFE9C4", 5); clip(() => box(-64, -64, 128, 128, 5), () => bird("king", -8, 62, { t: 0.5, s: 0.86, look: [0.3, -0.2] })); }, { r: 0.05 * Math.sin(T * 2.2) * (0.3 + fl * 2) + 0.12 * em });
    rect(-20, C2, W + 40, 60, "#4A1A3C"); rect(-20, C2, W + 40, 9, "#5F2850");
    // lamp
    line([[935, C2], [935, 1500]], C.ink, 13); ell(935, C2, 58, 11, C.ink); poly([[872, 1512], [998, 1512], [966, 1408], [904, 1408]], on > 0.5 ? "#FFE08A" : "#8A7A9E"); if (on > 0.5) poly([[886, 1506], [930, 1506], [932, 1414], [912, 1414]], "#FFF3C4");
    // a bucket that does its best
    const bk = fl > 0.05 ? [lerp(742, 700, fl), Y + 34 + bob, 0.16 * Math.sin(T * 2.4)] : [742, C2, 0], pail = () => at2(bk[0], bk[1], () => { poly([[-58, -92], [58, -92], [44, 0], [-44, 0]], "#5A63A8"); poly([[-58, -92], [34, -92], [26, 0], [-44, 0]], "#7C86CF"); ell(0, -92, 58, 11, "#2A2F6E"); ell(0, -90, 48, 8, "#6FD0FF"); g.beginPath(); g.arc(0, -92, 56, 0.2, Math.PI - 0.2); g.lineWidth = 5; g.strokeStyle = "#CFD6FF"; g.stroke(); }, { r: bk[2] }); pail();
    // everybody who came down through the hole
    for (let i = 0; i < 9; i++) { const a = T0 + i * GAP + WALK * 1.25 + 0.1, u = (T - a) / 1.35; if (T0 + i * GAP > LAW - 0.6 || u < 0 || u > 1) continue; const ty = Y - 20; if (u < 0.12) continue; const x = HX - 40 - (120 + (i % 4) * 150) * u + 22 * Math.sin(T * 5 + i); trip(x, lerp(C1 + 190, ty + 60, E.lin((u - 0.12) / 0.88)), T, { s: 0.92, i, um: 1, r: 0.16 * Math.sin(T * 5 + i) }); }
    // the sofa is a boat now
    const sx = 470 + fl * 26 * Math.sin(T * 0.9), sy = Math.min(C2, Y + 62) + bob, sr = fl * 0.05 * Math.sin(T * 2.3) + 0.05 * em * Math.sin(T * 9), duckd = em * 0.18, land = hit(T, DRY - 0.35, 0.4);
    at2(sx, sy, () => {
      rect(-214, -196, 428, 170, "#C98A1E", 40); rect(-214, -196, 428, 150, "#F2B33D", 40); const kx = -20, ky = -104;
      const zz = calm && T > Z.empty[0] + 0.7, npp = T < Z.leak[0] + 1.2 || T > Z.home[0] + 0.4;
      bird("king", kx, ky + 12 + (em > 0.2 ? 16 : 0), { t, s: 1.5 - duckd, look: em ? [0.4, -1] : npp ? [0.6, 0.5] : [0.7, T > Z.letter[0] ? -0.1 : -0.8], shock: em, lid: zz ? 1 : 0, open: 0, sq: em * 0.16 + 0.2 * land, w: draining ? -1.7 + 0.5 * Math.sin(T * 9) : npp ? 0.35 : T > Z.letter[0] && T < Z.smash[0] ? -0.35 : 1.7, legs: false, air: 0.01 });
      if (npp) at2(kx + 98, ky - 64, () => { rect(-10, -66, 128, 140, C.creamS, 5); rect(-16, -70, 66, 146, C.cream, 5); rect(-6, -58, 46, 17, C.ink, 3); [-28, -12, 4, 20, 36, 52].forEach((q) => line([[-4, q], [38, q]], "#B9A98C", 5)); [-50, -30, -10, 10, 30, 50].forEach((q) => line([[62, q], [104, q]], "#B9A98C", 5)); }, { r: 0.04 * Math.sin(T * 3) });
      rect(-236, -132, 66, 116, "#D99A2A", 26); rect(170, -132, 66, 116, "#D99A2A", 26); rect(-190, -78, 380, 62, "#FFC95C", 22); [-150, 150].forEach((x) => rect(x - 9, -20, 18, 20, C.ink, 4));
      // umbrella: first against the rain, then as a sail
      const um = pr(T, Z.leak[0] + 1.3, 0.3, E.back) * (1 - pr(T, BURST + 0.1, 0.2)); if (um > 0) at2(-104, -118, () => { line([[0, 40], [0, -190]], C.ink, 10); g.beginPath(); g.arc(0, -150, 124, Math.PI, 0); g.closePath(); fill("#F0384B"); [-93, -31, 31, 93].forEach((q, i) => ell(q, -150, 31, 15, i % 2 ? "#F0384B" : "#FFFDF6")); g.beginPath(); g.moveTo(-31, -150); g.quadraticCurveTo(-22, -250, 0, -274); g.quadraticCurveTo(22, -250, 31, -150); g.closePath(); fill("#FFFDF6"); }, { s: um * (1 - 0.3 * em), r: -0.16 + 0.05 * Math.sin(T * 3) });
      // gone fishing
      const rod = pr(T, Z.letter[0] + 0.5, 0.3, E.back) * (1 - pr(T, BURST, 0.12)); if (rod > 0) { const tx = 196, ty = -250, caught = pr(T, OFF, 0.2, E.back) * (1 - pr(T, Z.cell[0] + 0.2, 0.2)); line([[34, -150], [tx, ty]], "#C98A4B", 9); line([[tx, ty], [tx + 24, lerp(-50, -150, caught)]], "#FFF6E3", 4); if (caught > 0) at2(tx + 24, -146, () => { rect(-20, 0, 42, 74, "#2A2F6E", 8); rect(-20, 52, 84, 34, "#2A2F6E", 14); rect(-22, 82, 88, 10, C.cream, 4); }, { r: 0.35 * Math.sin(T * 7), s: caught }); }
      const sn = pr(T, BURST + 0.15, 0.2, E.back) * (1 - pr(T, DRY + 0.5, 0.2)); if (sn > 0) at2(kx + 30, ky - 130 + 16 * (em > 0.2 ? 1 : 0), () => { g.beginPath(); g.moveTo(-34, 20); g.quadraticCurveTo(-62, 0, -58, -78); g.lineWidth = 13; g.strokeStyle = C.yel; g.lineCap = "round"; g.stroke(); line([[-58, -62], [-58, -84]], C.coral, 14); box(-34, -30, 70, 58, 24); g.lineWidth = 11; g.strokeStyle = C.coral; g.stroke(); g.fillStyle = "rgba(200,240,255,.28)"; g.fill(); }, { s: sn });
      if (zz) for (let i = 0; i < 3; i++) { const q = mod(T * 0.5 + i / 3, 1); g.save(); g.globalAlpha *= Math.min(1, 4 * q * (1 - q)); text("z", kx + 90 + 40 * q + i * 14, ky - 130 - 90 * q, 34 + 22 * q, C.cream); g.restore(); }
    }, { r: sr, sy: 1 - 0.1 * land });
    // rain, inside
    const drip = (x, ph, T1, T2) => { if (T < T1 || T > T2) return; const u = mod(t + ph, 1), y1 = Y - (x === 742 && !wet ? 92 : 0), k = u / 0.55; if (u < 0.55) drop(x, lerp(C1 + 14, y1, k * k), 1.35 * Math.min(1, u * 8)); else { const q = (u - 0.55) / 0.35; if (q < 1) { g.save(); g.globalAlpha *= 1 - q; ell(x, y1, 60 * q, 13 * q, "rgba(191,236,255,.9)"); [-1, 1].forEach((s) => drop(x + s * 50 * q, y1 - 70 * q * (1 - q) * 2, 0.7 * (1 - q))); g.restore(); } } };
    drip(742, 0, -9, DOR + 0.3); drip(742, 0, F - 3, F + 1); drip(250, 0.35, Z.leak[0] + 0.6, DOR + 0.3); drip(610, 0.7, Z.leak[0] + 1.4, DOR + 0.3); drip(345, 0.1, Z.letter[0], DOR + 0.3); drip(860, 0.5, Z.refuse[0], DOR + 0.3); drip(120, 0.8, Z.cell[0], DOR + 0.3);
    if (em > 0) [[HX, 92], [250, 54]].forEach(([x, w], i) => { const ww = w * em * (1 + 0.06 * Math.sin(T * 40 + i)); rect(x - ww / 2, C1, ww, Y - C1, "#4FB8F0"); rect(x - ww * 0.3, C1, ww * 0.34, Y - C1, "#BFEAFF"); for (let q = 0; q < 6; q++) circ(x + (q - 2.5) * ww * 0.34, Y + 5 * Math.sin(T * 14 + q), 24 * em, "#E6F8FF"); });
    // the water itself, with guests
    if (wet) {
      const surf = (o, a) => { g.beginPath(); g.moveTo(-20, H + 20); for (let i = 0; i <= 22; i++) g.lineTo(-20 + i * 52, Y + o + (a + 9 * em) * Math.sin(i * 0.9 + T * (3 + o * 0.1))); g.lineTo(W + 20, H + 20); g.closePath(); };
      surf(-7, 6); fill("rgba(150,226,255,.3)"); surf(7, 6); fill("rgba(38,132,220,.5)");
      if (lv > 150) [[0, 1690, 1, "#FF8A5E"], [1, 1790, -1, "#FFD95E"], [2, 1745, 1, "#7DF0C0"]].forEach(([i, y, d, c]) => { const x = mod(d * T * (120 + 40 * i) + i * 400, 1300) - 110; if (y > Y + 60) at2(x, y + 12 * Math.sin(T * 2 + i), () => { g.globalAlpha *= 0.85; poly([[-34, 0], [-74, -28 + 8 * Math.sin(T * 14)], [-74, 28 - 8 * Math.sin(T * 14)]], c); ell(0, 0, 46, 28, c); circ(22, -6, 8, "#FFF"); circ(24, -6, 4.5, C.ink); }, { sx: d }); });
      for (let i = 0; i < 8; i++) { const q = mod(T * 0.3 + i / 8, 1); if (lv > 70) circ(60 + i * 140 + 14 * Math.sin(T * 2 + i), C2 - (lv - 24) * q, 7 + 5 * rnd(i), "rgba(230,248,255,.5)"); }
      // rubber ducks arrive uninvited and leave through the plug hole
      [[850, 0.9, Z.letter[0] + 1.2, 0], [130, 0.8, Z.letter[0] + 2.0, 1], [1000, 0.7, Z.refuse[0] + 0.4, 2]].forEach(([x, s, a, i]) => { const k = pr(T, a, 0.9), out = clamp((T - (DRY - 1.25 + i * 0.3)) / 0.8); if (k <= 0 || out >= 1) return; const X0 = lerp(i === 1 ? -120 : 1220, x + 20 * Math.sin(T + i), k), r = out > 0 ? (1 - out) : 1; duck(lerp(X0, 800, E.io(out)) + (out > 0 ? 60 * Math.sin(T * 12) * r : 0), Y + 14 + 6 * Math.sin(T * 3 + i * 2), s * (1 - 0.75 * out * out), i === 1 ? 1 : -1, 0.1 * Math.sin(T * 2.6 + i) + out * 9, { shock: em }); });
      if (draining && lv < 260) { for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(800, Y + 6, 120 - i * 36, 24 - i * 7, 0, T * 9 + i, T * 9 + i + 4.4); g.lineWidth = 8; g.strokeStyle = "rgba(230,248,255,.8)"; g.stroke(); } }
    }
    if (T > DRY - 0.3 && T < DRY + 0.5) { burst(800, C2 - 10, 60, T, DRY - 0.1, "#BFEAFF", 8); }
    if (T > DRY && T < Z.home[0] + 1.2) { const q = 1 - pr(T, Z.home[0], 1); ell(300, C2 + 14, 150 * q, 11 * q, "rgba(111,208,255,.6)"); ell(840, C2 + 18, 110 * q, 9 * q, "rgba(111,208,255,.6)"); }
  }
  // ---------- the call to action (senanghomes, as a button) and the titles ----------
  function button(t) {
    const f = at("vo08", 0), n = at("vo08", 1), m = at("vo08", 2), tap = fin("vo08") + 0.04, gone = 1 - pr(t, F - 0.52, 0.2, E.in), k = pr(t, f - 0.05, 0.4, E.back) * gone, p1 = hit(t, tap, 0.35); if (k <= 0) return;
    at2(540, 331, () => { rect(-352, -62, 704, 142, "#8E2340", 44); at2(0, 12 * p1, () => { rect(-352, -74, 704, 138, C.coral, 44); rect(-328, -65, 656, 18, "rgba(255,255,255,.22)", 9); text("Follow senanghomes", 0, 20, 66, "#FFF", { sh: C.coralS }); }); }, { s: 0.88 * k * (1 + 0.04 * hit(t, n, 0.4)) });
    const q = pr(t, m - 0.05, 0.35, E.back) * gone; if (q > 0) at2(540, 426, () => text("for more information like this", 0, 12, 42, C.cream, { sh: C.ink }), { s: q });
  }
  function heads(t) {
    const fit = (s, z) => { g.font = `800 ${z}px Outfit`; return Math.min(z, (z * 800) / g.measureText(s).width); }, one = (a, b, s, size, c, sub, sc, { ss = 50, sa = a } = {}) => { if (b < 90) b -= 0.05; if (t < a - 0.05 || t >= b) return; size = fit(s, size); if (sub) ss = fit(sub, ss); const k = a <= 0 ? 1 : pr(t, a - 0.05, 0.3, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in), u = a <= 0 ? 1 : pr(t, sa - 0.05, 0.3, E.back); at2(512, 322, () => text(s, 0, 28, size, c, { sh: C.ink }), { s: k * o }); if (sub && u > 0) at2(512, 446, () => text(sub, 0, 14, ss, sc, { sh: C.ink }), { s: u * o }); };
    const w = (v, i) => at(v, i) - 0.02, A = C.cream, Y = C.yel, R = "#FFC2BD"; const T1 = ["SAY NO TO HIM", 116, A, "AND RISK JAIL", Y, { ss: 116 }];
    if (t > F - 0.38) return one(F - 0.33, 99, ...T1);
    one(0, w("vo02", 0) - 0.02, ...T1);
    one(w("vo02", 0), w("vo02", 8) - 0.04, "A LEAK UPSTAIRS", 108, A, "IS A FLOOD DOWNSTAIRS", Y, { ss: 104, sa: w("vo02", 4) }); one(w("vo02", 8), Z.letter[0] + 0.12, "THE LAW SAYS", 108, A, "LET THEM LOOK", Y, { ss: 116, sa: w("vo02", 12) });
    one(w("vo03", 0), w("vo03", 6) - 0.04, "THEY MUST WRITE", 108, A, "TO YOU FIRST", Y, { ss: 112, sa: w("vo03", 3) }); one(w("vo03", 6), Z.refuse[0] + 0.12, "YOU GET", 108, A, "7 DAYS", Y, { ss: 132, sa: w("vo03", 8) });
    one(w("vo04", 0), w("vo04", 2) - 0.04, "STILL NO?", 124, A); one(w("vo04", 2), w("vo04", 5) - 0.04, "THAT\u2019S AN", 104, A, "OFFENCE", Y, { ss: 124, sa: w("vo04", 4) }); one(w("vo04", 5), w("vo04", 8) - 0.04, "A BIG", 104, A, "FINE", Y, { ss: 132, sa: w("vo04", 7) }); one(w("vo04", 8), Z.smash[0] + 0.12, "OR UP TO 3 YEARS", 104, A, "IN JAIL", Y, { ss: 132, sa: w("vo04", 13) });
    one(w("vo05", 0), w("vo05", 5) - 0.04, "EMERGENCY?", 116, R, "NO LETTER", A, { ss: 112, sa: w("vo05", 3) }); one(w("vo05", 5), Z.tea[0] + 0.12, "THEY CAN BREAK", 104, A, "DOWN THE DOOR", Y, { ss: 112, sa: w("vo05", 8) });
    one(w("vo06", 0), w("vo06", 8) - 0.04, "THEY CAN\u2019T JUST", 104, A, "DROP IN FOR TEA", Y, { ss: 108, sa: w("vo06", 4) }); one(w("vo06", 8), w("vo06", 13) - 0.04, "THEY NEED A", 104, A, "REAL REASON", Y, { ss: 116, sa: w("vo06", 11) }); one(w("vo06", 13), Z.empty[0] + 0.12, "AND A", 104, A, "DECENT HOUR", Y, { ss: 116, sa: w("vo06", 15) });
    one(w("vo07", 0), w("vo07", 4) - 0.04, "OWN AN", 104, A, "EMPTY UNIT?", Y, { ss: 116, sa: w("vo07", 2) }); one(w("vo07", 4), w("vo07", 8) - 0.04, "LEAVE THEM", 104, A, "YOUR NUMBER", Y, { ss: 112, sa: w("vo07", 6) }); one(w("vo07", 8), Z.home[0] + 0.12, "IT\u2019S CHEAPER", 104, A, "THAN A NEW DOOR", Y, { ss: 108, sa: w("vo07", 10) });
  }
  const NOTES = [
    [0.25, Z.leak[0], ["When the management checks a leak between floors,", "after 7 days\u2019 written notice. Regulation 63."]],
    [Z.leak[0] + 0.45, Z.letter[0], ["Strata Regulations 2015, regulation 63.", "Strata homes in Peninsular Malaysia."]],
    [Z.letter[0] + 0.45, Z.refuse[0], ["\u201cOn seven days\u2019 written notice.\u201d", "Our own example of a letter."]],
    [Z.refuse[0] + 0.45, Z.smash[0], ["Not letting them in to check a leak: a fine, jail up", "to 3 years, or both, if convicted. Reg. 63(2)."]],
    [Z.smash[0] + 0.45, Z.tea[0], ["Here: a leak that could flood the place or", "endanger life or property. Reg. 63(3) and (4)."]],
    [Z.tea[0] + 0.45, Z.empty[0], ["By-law 8(3): \u201creasonable times\u201d and \u201cnotice\u201d, for", "leaks, repairs and the management\u2019s duties."]],
    [Z.empty[0] + 0.45, Z.home[0], ["Our own tip, not a rule."]],
  ];
  function small(t) { NOTES.forEach(([a, b, ls]) => { if (t < a || t > b + 0.1) return; g.save(); g.globalAlpha *= pr(t, a, 0.25) * (1 - pr(t, b, 0.1)); rect(180, 1174, 720, 20 + ls.length * 32, "rgba(20,10,56,.72)", 16); ls.forEach((s, i) => text(s, 540, 1207 + i * 32, 27, C.cream, { sh: "rgba(10,2,40,.75)", d: 2 })); g.restore(); }); }

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const TH = FL + 84, x = W * k * dx, y = TH * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, TH * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  const irisBy = (path) => (a, b, k) => { a(); if (k > 0) clip(() => path(k), b); };
  const round = irisBy((k) => { g.beginPath(); g.arc(560, 760, 1300 * k * k, 0, TAU); }), dropBy = irisBy((k) => { const R = 1500 * k * k; g.beginPath(); g.moveTo(540, 760 - R * 1.7); g.bezierCurveTo(540 + R * 0.2, 760 - R * 0.9, 540 + R, 760 - R * 0.6, 540 + R, 760 + R * 0.1); g.bezierCurveTo(540 + R, 760 + R, 540 - R, 760 + R, 540 - R, 760 + R * 0.1); g.bezierCurveTo(540 - R, 760 - R * 0.6, 540 - R * 0.2, 760 - R * 0.9, 540, 760 - R * 1.7); g.closePath(); });
  const SEQ = [["leak", dropBy, leak], ["letter", [1, 0], letter], ["refuse", [1, 0], refuse], ["court", [0, -1], court], ["cell", [1, 0], cell], ["smash", dropBy, smash], ["tea", [1, 0], tea], ["empty", [1, 0], empty], ["home", round, (t) => knock(t - F)]];
  function world(t) {
    if (t < Z.leak[0]) return knock(t);
    let i = SEQ.length - 1; while (t < Z[SEQ[i][0]][0]) i--;
    const [n, d, fn] = SEQ[i], a = () => (i ? SEQ[i - 1][2](t) : knock(t)), b = () => fn(t), k = pr(t, ...Z[n], E.io); if (!inside(t, Z[n])) b(); else if (typeof d === "function") d(a, b, k); else push(a, b, k, ...d);
  }
  const scene = (t) => { clip(() => { g.beginPath(); g.rect(0, 0, W, FL + 84); }, () => world(t)); slab(t); clip(() => { g.beginPath(); g.rect(0, C1, W, H - C1); }, () => downstairs(t)); tunnel(t); heads(t); small(t); button(t); };
  // guests on their way through the floor
  const tunnel = (t) => clip(() => { g.beginPath(); g.rect(HX - 40, FL + 78, 80, C1 - FL + 60); }, () => { for (let i = 0; i < 9; i++) { const u = (t - T0 - i * GAP - WALK * 1.25) / 0.28; if (T0 + i * GAP > LAW - 0.6 || u < 0 || u > 1) continue; trip(HX, lerp(FL + 80, C1 + 190, u), t, { s: 0.8, i, bag: 0, r: 0.1 * Math.sin(t * 20) }); } if (t < Z.leak[0] || (t > Z.letter[0] && t < DOR + 0.3) || t > F - 2.5) for (let i = 0; i < 2; i++) { const u = mod(t * 1.5 + i / 2, 1); drop(HX - 12 + i * 22, lerp(FL + 90, C1 + 30, u), 1.4); } });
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
