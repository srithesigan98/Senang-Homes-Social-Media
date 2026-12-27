// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and the hornbill come from who-builds-best and the reels after it.
// One auntie, one question: glasses -> three Rayas -> three hiding places -> a green packet -> RM10 -> ten slices of a condo -> 5,000 packets -> the year 6877 -> the second one -> glasses, loops.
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
  const mod = (a, n) => ((a % n) + n) % n, F = Q.film, FL = 1030, w1 = (v, i) => at(v, i);
  const limb = (a, b, bx, by, c, w) => { g.beginPath(); g.moveTo(...a); g.quadraticCurveTo((a[0] + b[0]) / 2 + bx, (a[1] + b[1]) / 2 + by, ...b); g.strokeStyle = c; g.lineWidth = w; g.lineCap = "round"; g.stroke(); };
  const blinkAt = (t, sd) => { const c = mod(t + sd, 2.9); return c < 0.14 ? Math.sin((c / 0.14) * Math.PI) : 0; };
  const talk = (t, v) => { const w = Q[v].find((q) => t >= q[1] - 0.02 && t < q[2]); return w ? 0.3 + 0.6 * Math.abs(Math.sin((t - w[1]) * 15 + 0.6)) : 0; };
  const rays = (x, y, r, t, c, a, n = 12) => { g.save(); g.globalAlpha *= a; for (let i = 0; i < n; i++) { const q = (i / n) * TAU + t * 0.22; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, q, q + TAU / n / 2); g.closePath(); fill(c); } g.restore(); };
  const burst = (x, y, r, t, t0, c = "#FFFBE6", n = 10) => { const k = (t - t0) / 0.32; if (k < 0 || k > 1) return; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 0.2, p = r * (0.75 + 0.6 * E.out(k)), q = r * (0.75 + 1.05 * E.out(k)); line([[x + Math.cos(a) * p, y + Math.sin(a) * p], [x + Math.cos(a) * q, y + Math.sin(a) * q]], c, 13 * (1 - k)); } };
  // ---------- when: every cut is a spoken word ----------
  const ZOOM = fin("vo01") + 0.12, KET = w1("vo03", 3) - 0.12, TAB = w1("vo03", 6) - 0.12, REN = w1("vo03", 9) - 0.12, FOUND = w1("vo04", 0) + 0.02, EVERY = w1("vo04", 3) - 0.06, GIVE = w1("vo04", 5) - 0.1,
    OPEN = w1("vo06", 0) - 0.22, NOTE = w1("vo06", 1) - 0.04, HOME = w1("vo07", 0) - 0.16, TEN = w1("vo07", 7) - 0.04, FIVE = w1("vo07", 10) - 0.02, ONE = w1("vo08", 0) - 0.16, FOUR = w1("vo08", 2) - 0.06, YEARS = w1("vo09", 0) - 0.2, KEYS = w1("vo09", 5) - 0.1, YR = w1("vo09", 11) - 0.05, UFO = w1("vo10", 0) - 0.5, ASK2 = w1("vo10", 0), CTA = w1("vo11", 0) - 0.12, PUSH = F - 1.75;
  // ---------- the auntie: a hen with very good glasses. She does not age ----------
  const HB = "#F4698D", HS = "#C63F6A", HL = "#FFC4D3", GOLD = "#FFC93C", GOLDS = "#E08A12", SH = "#12805F", SHL = "#22B083";
  const flower = (x, y, r, c, m) => { for (let a = 0; a < 5; a++) circ(x + Math.cos((a / 5) * TAU) * r * 0.62, y + Math.sin((a / 5) * TAU) * r * 0.62, r * 0.46, c); circ(x, y, r * 0.34, m); };
  const bag = (x, y, r = 0) => at2(x, y, () => { g.beginPath(); g.arc(0, 4, 26, Math.PI, 0); g.lineWidth = 8; g.strokeStyle = GOLDS; g.stroke(); poly([[-44, 4], [44, 4], [52, 72], [-52, 72]], "#5B2FA8"); poly([[-44, 4], [26, 4], [30, 72], [-52, 72]], "#7C48D6"); rect(-46, 0, 92, 14, GOLD, 6); circ(0, 24, 10, GOLD); }, { r });
  function auntie(x, y, t, o = {}) {
    const p = { s: 1, f: 1, r: 0, look: [0, 0], open: 0, lid: 0, joy: 0, brow: 0, lw: null, rw: null, hold: null, bag: 1, body: 1, sh: 1, legs: 1, pupil: null, sq: 0, tilt: 0, blink: 1, ...o }, br = Math.sin(t * 2.4) * 0.01 + p.sq;
    if (p.sh && p.body) ell(x, y + 3, 120 * p.s, 11 * p.s, "rgba(20,10,60,.28)");
    const hand = ([hx, hy, bend = 30], q, item) => { limb([q * 92, -186], [hx, hy], q * bend, bend * 0.5, HS, 50); limb([q * 92, -190], [hx, hy - 3], q * bend, bend * 0.5, HB, 42); const a = Math.atan2(hy + 186, hx - q * 92); [0.62, 0.74].forEach((k) => at2(lerp(q * 92, hx, k) + q * bend * 2 * k * (1 - k), lerp(-186, hy, k) + bend * k * (1 - k), () => rect(-6, -25, 11, 50, GOLD, 5), { r: a })); if (item) at2(hx, hy, item); [-14, 0, 14].forEach((k) => circ(hx + k * Math.sin(a) + 12 * Math.cos(a), hy - k * Math.cos(a) + 12 * Math.sin(a), 12, HS)); };
    at2(x, y, () => {
      if (p.body) {
        if (p.legs) [-34, 34].forEach((q) => { line([[q, -34], [q, -6]], C.bill, 13); [-16, 0, 16].forEach((k) => line([[q, -8], [q + k, 0]], C.bill, 9)); });
        [-1, 1].forEach((q) => { g.beginPath(); g.moveTo(q * 88, -120); g.quadraticCurveTo(q * 170, -190, q * 158, -96); g.quadraticCurveTo(q * 150, -50, q * 84, -52); fill(q > 0 ? HS : HB); });
        const body = () => { g.beginPath(); g.moveTo(-62, -262); g.bezierCurveTo(-120, -220, -148, -132, -118, -66); g.bezierCurveTo(-92, -14, 92, -14, 118, -66); g.bezierCurveTo(148, -132, 120, -220, 62, -262); g.closePath(); };
        body(); fill(HB); clip(body, () => { ell(112, -110, 58, 140, HS, 0.12); ell(-6, -62, 84, 70, HL); for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(-66 + (i % 4) * 40 + (i > 3 ? 20 : 0), -74 + (i > 3 ? 34 : 0), 13, 0.2, Math.PI - 0.2); g.lineWidth = 5; g.strokeStyle = "#F79CB4"; g.stroke(); } });
        // the good shawl, only for Raya
        const shawl = () => { g.beginPath(); g.moveTo(-58, -262); g.bezierCurveTo(-120, -226, -140, -180, -134, -138); g.quadraticCurveTo(-70, -166, 0, -112); g.quadraticCurveTo(70, -166, 134, -138); g.bezierCurveTo(140, -180, 120, -226, 58, -262); g.closePath(); };
        shawl(); fill(SHL); clip(shawl, () => { ell(110, -180, 56, 90, SH); [[-92, -190], [-44, -216], [-60, -164], [0, -150], [46, -212], [92, -186], [62, -166], [0, -204]].forEach(([a, b], i) => flower(a, b, 17, i % 2 ? "#FFF6E3" : GOLD, i % 2 ? GOLD : "#E8364F")); });
        g.beginPath(); g.moveTo(-134, -138); g.quadraticCurveTo(-70, -166, 0, -112); g.quadraticCurveTo(70, -166, 134, -138); g.lineWidth = 8; g.strokeStyle = GOLD; g.stroke();
        circ(0, -112, 15, GOLDS); circ(0, -114, 11, GOLD);
      }
      if (p.body) { if (p.bag) { hand([-128, -96, -16], -1); bag(-134, -84, 0.05 * Math.sin(t * 2.2)); } else if (p.lw) hand(p.lw, -1); if (p.rw) hand(p.rw, 1, p.hold); else hand([122, -96, 16], 1); }
      at2(0, -262, () => {
        const hx = p.look[0] * 5, hy = p.look[1] * 4;
        [[-30, -128, 25], [4, -146, 32], [38, -126, 24]].forEach(([a, b, r]) => ell(a, b, r, r * 1.15, "#D42E48")); [[-32, -131, 19], [1, -150, 25], [35, -129, 18]].forEach(([a, b, r]) => ell(a, b, r, r * 1.1, "#F2475E"));
        const head = () => { g.beginPath(); g.ellipse(0, -54, 84, 82, 0, 0, TAU); }; head(); fill(HB); clip(head, () => { ell(74, -40, 40, 84, HS); ell(-34, -112, 40, 20, "#FF93AE", -0.4); [-54, 54].forEach((q) => ell(q, -14, 18, 12, "#FF8FA9")); });
        [-1, 1].forEach((q) => { ell(q * 13, 22, 14, 21, "#D42E48", q * 0.2); });
        const op = p.open * 26; if (op > 1) { ell(hx, -3 + op * 0.45, 22, 8 + op * 0.7, "#7A1838"); ell(hx, 3 + op * 0.9, 12, 5 + op * 0.16, "#FF7E9E"); }
        g.beginPath(); g.moveTo(hx - 24, 0 + op); g.quadraticCurveTo(hx, 26 + op * 1.25, hx + 24, 0 + op); g.quadraticCurveTo(hx, 9 + op * 0.8, hx - 24, 0 + op); fill(C.billS);
        g.beginPath(); g.moveTo(hx, -36); g.quadraticCurveTo(hx + 34, -14, hx + 30, 0); g.quadraticCurveTo(hx, 13, hx - 30, 0); g.quadraticCurveTo(hx - 34, -14, hx, -36); fill(C.bill); ell(hx - 9, -17, 7, 10, "#FFC46B", 0.5);
        // glasses like two aquariums
        const bl = Math.max(p.lid, p.blink ? blinkAt(t, 1.1) : 0);
        [-1, 1].forEach((q) => { const ex = q * 45, ey = -62; circ(ex, ey, 47, GOLDS); circ(ex, ey - 1.5, 46, GOLD); circ(ex, ey, 38, "#EAFBFF"); if (p.joy) { g.beginPath(); g.arc(ex, ey + 12, 21, Math.PI + 0.25, TAU - 0.25); g.lineWidth = 9; g.strokeStyle = C.ink; g.lineCap = "round"; g.stroke(); }
          else { const px = ex + clamp(p.look[0], -1, 1) * 11, py = ey + clamp(p.look[1], -1, 1) * 11; circ(px, py, 24, C.ink); if (p.pupil) clip(() => { g.beginPath(); g.arc(px, py, 23, 0, TAU); }, () => at2(px, py, p.pupil)); circ(px + 8, py - 10, 6, "#FFF"); circ(px - 9, py + 9, 3, "rgba(255,255,255,.7)"); if (bl > 0) clip(() => { g.beginPath(); g.arc(ex, ey, 38.5, 0, TAU); }, () => { rect(ex - 40, ey - 40, 80, 80 * bl, "#F28BA6"); rect(ex - 40, ey - 44 + 80 * bl, 80, 6, HS); }); }
          clip(() => { g.beginPath(); g.arc(ex, ey, 38, 0, TAU); }, () => { g.save(); g.globalAlpha *= 0.28; poly([[ex - 34, ey + 8], [ex + 2, ey - 40], [ex + 18, ey - 40], [ex - 26, ey + 24]], "#FFF"); g.restore(); });
          line([[ex - 24, -121 - 7 * p.brow - (q < 0 ? 0 : 4 * p.brow)], [ex, -127 - 13 * p.brow], [ex + 24, -121 - 7 * p.brow - (q > 0 ? 0 : 4 * p.brow)]], "#8E2340", 9); });
        rect(-7, -70, 14, 9, GOLDS, 4);
        [-1, 1].forEach((q) => { circ(q * 85, -34, 8, GOLD); circ(q * 85, -20, 6, "#FFF6E3"); });
      }, { r: p.tilt });
    }, { sx: p.s * p.f * (1 + br * 0.6), sy: p.s * (1 - br), r: p.r });
  }
  const HEAD = 262 + 58; // middle of her glasses above her feet
  // ---------- the hornbill in its Raya best, and what is left of it in 6877 ----------
  function horn(x, y, o = {}) {
    const q = { s: 1.7, f: 1, t: 0, air: 0, sq: 0, rot: 0, beard: 0, hat: 1, ...o };
    q.suit = () => { rect(-70, -96, 140, 100, "#17A67B"); ell(-46, -56, 30, 60, "#0F7F5E", 0.2); rect(-70, -56, 140, 26, GOLD); for (let i = 0; i < 8; i++) poly([[-62 + i * 18, -52], [-54 + i * 18, -43], [-62 + i * 18, -34], [-70 + i * 18, -43]], "#E8364F"); [-88, -72].forEach((v) => circ(26, v, 4.5, GOLD)); };
    bird("hornbill", x, y, q); const br = Math.sin(q.t * 2.6 + 6.5) * 0.012, sq = q.sq + br;
    at2(x, y - q.air, () => { if (q.hat) at2(-6, -166, () => { poly([[-36, 4], [-32, -34], [26, -38], [32, 0]], "#15102F"); poly([[-32, -34], [26, -38], [20, -44], [-26, -41]], "#3A3370"); line([[-34, -5], [30, -9]], GOLD, 4); }, { r: -0.08 });
      if (q.beard > 0) { const L = 30 + 80 * q.beard, sw = 6 * Math.sin(q.t * 1.7); g.beginPath(); g.moveTo(16, -112); g.quadraticCurveTo(12 + sw, -112 + L * 0.9, 44 + sw, -112 + L); g.quadraticCurveTo(66 + sw, -112 + L * 0.7, 62, -104); g.closePath(); fill("#FFFDF6"); line([[36, -98], [44 + sw * 0.7, -112 + L * 0.8]], "#D5D0EE", 4); line([[52, -98], [53 + sw * 0.7, -112 + L * 0.6]], "#D5D0EE", 4); line([[10, -164], [34, -160]], "#FFFDF6", 9); }
      if (q.on) q.on(); }, { sx: q.s * q.f * (1 + sq * 0.7), sy: q.s * (1 - sq), r: q.rot });
  }
  // ---------- Raya things ----------
  const weave = (n, c) => { const d = 2 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = -1 + i * d, b = -1 + j * d, m = (i + j) % 2; g.fillStyle = c[m ? 1 : 0]; g.fillRect(a, b, d + 0.004, d + 0.004); g.fillStyle = c[2]; if (m) g.fillRect(a, b + d * 0.8, d, d * 0.12); else g.fillRect(a + d * 0.8, b, d * 0.12, d); } };
  const ketupat = (x, y, s, r = 0, n = 4, c = ["#8FDB4A", "#4FAF38", "#D8F58A"], top = 1) => at2(x, y, () => { if (top) line([[0, -900], [0, -130]], "#4FAF38", 9); [[-34, 126, -70, 230], [30, 126, 74, 214], [-6, 128, 8, 258]].forEach(([a, b, u, v]) => limb([a, b - 30], [u, v], 14, 0, "#6CC63F", 17)); [-1, 1].forEach((q) => limb([0, -128], [q * 46, -178], q * 26, -6, "#8FDB4A", 15)); at2(0, 0, () => { rect(-1.07, -1.07, 2.14, 2.14, "#2F8C2E", 0.24); clip(() => { g.beginPath(); g.roundRect(-1, -1, 2, 2, 0.18); }, () => weave(n, c)); }, { s: 96, r: Math.PI / 4 }); }, { s, r });
  const flame = (x, y, s, t, sd) => { const w = Math.sin(t * 9 + sd * 3) * 4; at2(x, y, () => { glow(0, -20, 120, "#FFC65C", 0.5); g.beginPath(); g.moveTo(-15, 0); g.quadraticCurveTo(-22, -26, w, -58); g.quadraticCurveTo(22, -26, 15, 0); g.quadraticCurveTo(0, 12, -15, 0); fill("#FF9F1C"); g.beginPath(); g.moveTo(-8, 0); g.quadraticCurveTo(-10, -16, w * 0.5, -34); g.quadraticCurveTo(10, -16, 8, 0); g.quadraticCurveTo(0, 6, -8, 0); fill("#FFF0B0"); }, { s }); };
  const pelita = (x, y, s, t, sd) => { flame(x, y - 96 * s, s, t, sd); at2(x, y, () => { rect(-8, -98, 16, 24, "#B87817", 4); poly([[-20, -76], [20, -76], [36, -22], [-36, -22]], "#E2A52B"); poly([[-20, -76], [4, -76], [8, -22], [-36, -22]], "#FFD15C"); rect(-42, -24, 84, 24, "#B87817", 8); rect(-42, -24, 60, 10, "#FFD15C", 5); }, { s }); };
  const jar = (x, y, s, k, t) => at2(x, y, () => { rect(-62, -150, 124, 150, "rgba(230,250,255,.42)", 26); clip(() => box(-56, -120, 112, 114, 22), () => { for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) { const u = -44 + i * 30 + (r % 2) * 12, v = -18 - r * 27; k === 0 ? (ell(u, v, 17, 13, "#F2B441"), circ(u, v - 3, 8, "#C4552A")) : k === 1 ? (ell(u, v, 18, 12, "#8A4B22"), ell(u, v - 4, 9, 5, "#FFE9C2")) : k === 2 ? (circ(u, v, 14, "#8FDB4A"), circ(u - 3, v - 4, 5, "#D8F58A")) : rect(u - 15, v - 10, 30, 20, i % 2 ? "#FF9CB8" : "#FFF6E3", 5); } }); rect(-50, -140, 12, 122, "rgba(255,255,255,.55)", 6); rect(-68, -186, 136, 46, "#C22740", 14); rect(-68, -186, 136, 30, "#F0384B", 14); rect(-56, -180, 70, 8, "#FF8A7D", 4); }, { s });
  // the green packet: pattern is ours, no bank on it
  const packet = (x, y, s, { r = 0, a = 1, lid = 0, tick = 0 } = {}) => at2(x, y, () => { rect(-60, -86, 120, 176, "rgba(16,8,48,.3)", 12); rect(-60, -92, 120, 176, "#15A06F", 12); rect(-60, -92, 92, 176, "#22BF86", 12); g.lineWidth = 4; g.strokeStyle = GOLD; box(-48, -80, 96, 152, 8); g.stroke(); at2(0, 4, () => { rect(-30, -30, 60, 60, GOLD, 6); weave2(); }, { r: Math.PI / 4 }); if (!lid) poly([[-60, -88], [60, -88], [0, -44]], "#0F7F5E"); if (tick) at2(0, 0, () => { circ(0, 0, 58, "#FFF6E3"); circ(0, 0, 48, "#FF5E5B"); line([[-22, 2], [-5, 20], [26, -18]], "#FFF", 13); }, { s: tick }); }, { s, r, a });
  const weave2 = () => at2(0, 0, () => weave(3, ["#1B9C6B", "#FFE08A", "#0F7F5E"]), { s: 24 });
  const note10 = (x, y, s, r = 0) => at2(x, y, () => { rect(-150, -70, 300, 148, "rgba(16,8,48,.3)", 10); rect(-150, -76, 300, 148, "#E4485B", 10); rect(-138, -64, 276, 124, "#FF8A8F", 8); rect(-130, -56, 260, 108, "#F4606F", 6); circ(74, -2, 40, "#FFB7B4"); at2(74, -2, () => flower(0, 0, 30, "#FF8A8F", "#FFF6E3")); text("RM", -84, 14, 42, "#FFF6E3"); text("10", -20, 26, 76, "#FFF6E3", { sh: "#C92F48" }); }, { s, r });
  const spark = (x, y, r, c) => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU - Math.PI / 2, q = i % 2 ? r * 0.28 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); fill(c); };
  // ---------- her cousin's living room, any Raya ----------
  const ROOM = [["#0C5B5F", "#1E9E8E"], ["#4A2A9A", "#8358D8"], ["#94305F", "#DD6586"]];
  function table(t, y = 1400) { rect(-200, y, W + 400, 900, "#0F6E57"); rect(-200, y, W + 400, 30, "#25B588"); for (let r = 0; r < 4; r++) for (let i = -1; i < 9; i++) at2(30 + i * 146 + (r % 2) * 73, y + 120 + r * 124, () => { at2(0, 0, () => { rect(-24, -24, 48, 48, r % 2 ? "#E0A52B" : "#1C9C74", 6); rect(-11, -11, 22, 22, r % 2 ? "#0F6E57" : "#FFD15C", 3); }, { r: Math.PI / 4 }); }); [[110, 0], [290, 1], [796, 2], [976, 3]].forEach(([x, k]) => jar(x, y + 14, 0.98, k, t)); at2(545, y + 12, () => { ell(0, -8, 140, 26, "#D8D3F2"); ell(0, -16, 128, 20, "#FFF"); [[-62, -56, -0.1], [58, -54, 0.12], [0, -66, 0]].forEach(([a, b, r]) => ketupat(a, b, 0.52, r, 4, undefined, 0)); }); }
  function room(t, k, { fg = 1, d = 1 } = {}) {
    const [a, b] = ROOM[k]; rect(-600, -600, W + 1200, H + 1200, a); halo(560, 720, [820, 640, 470, 310], [0.16, 0.34, 0.54, 0.76].map((q) => mix(a, b, q)));
    // window: a night with fireworks
    at2(196, 690, () => { rect(-146, -176, 292, 356, C.cream, 16); clip(() => box(-126, -156, 252, 316, 8), () => { const s = g.createLinearGradient(0, -156, 0, 160); s.addColorStop(0, "#1A1052"); s.addColorStop(1, "#5A3BB0"); g.fillStyle = s; g.fillRect(-126, -156, 252, 316); circ(62, -92, 34, "#FFE9A8"); circ(48, -100, 30, "#22145F"); for (let i = 0; i < 9; i++) circ(-110 + 214 * rnd(i + 2), -140 + 170 * rnd(i + 31), 2.6, "#FFF"); for (let i = 0; i < 3; i++) { const q = mod(t * 0.62 + i * 0.37, 1), fx = [-62, 44, -16][i], fy = [-54, 4, -110][i]; for (let j = 0; j < 12; j++) { const z = (j / 12) * TAU, r1 = 58 * E.out(q); g.save(); g.globalAlpha *= 1 - q; line([[fx + Math.cos(z) * r1 * 0.55, fy + Math.sin(z) * r1 * 0.55], [fx + Math.cos(z) * r1, fy + Math.sin(z) * r1]], [GOLD, "#FF9CC8", "#7FD8FF"][i], 5); g.restore(); } } for (let i = 0; i < 6; i++) { const h = 50 + 70 * rnd(i + 8); rect(-130 + i * 46, 160 - h, 40, h, "#2B1C74"); for (let j = 0; j < 3; j++) rect(-120 + i * 46, 172 - h + j * 24, 9, 11, "#FFD879"); } }); rect(-5, -156, 10, 316, C.cream); rect(-126, -6, 252, 10, C.cream); rect(-162, 176, 324, 26, C.creamS, 8); [-96, 0, 96].forEach((x, i) => pelita(x, 178, 0.5, t, i)); });
    [[60, 40, 0.62], [330, 96, 0.72], [598, 34, 0.6], [1010, 330, 0.66]].forEach(([x, y, s], i) => ketupat(x, y, s, 0.05 * Math.sin(t * 1.3 + i * 2), 4, i % 2 ? ["#FFD15C", "#E79B22", "#FFF0B0"] : undefined));
    rect(-600, FL, W + 1200, 1500, mix(a, "#1B1147", 0.45)); rect(-600, FL, W + 1200, 12, mix(b, "#FFF6E3", 0.3)); ell(540, FL + 96, 620, 84, mix(b, "#FFC93C", 0.45)); ell(540, FL + 96, 580, 70, mix(b, "#FFC93C", 0.2)); ell(540, FL + 96, 520, 54, mix(a, b, 0.5));
  }
  const AX = 700, AS = 1.36, HX = 296;
  const view = (x, y, z, fn) => at2(540, 830, () => at2(-x, -y, fn), { s: z });
  const inPupil = (u) => () => { rect(-30, -30, 60, 60, "#2B1C74"); circ(0, 12, 20, "#3E2A92"); horn(-3, 22, { t: u, s: 0.24, shock: 1, open: 0.8, look: [0.4, -0.4] }); };
  // the first frame and the last: nothing but glasses
  const FACE = { x: AX, y: FL - HEAD * AS + 26, z: 3.5 };
  function ask(t, u) { // u: seconds after the first frame, negative at the end of the film
    const k = u < ZOOM ? 0 : pr(u, ZOOM, 0.55, E.io), z = lerp(FACE.z * (1 + 0.035 * Math.max(u, 0)), 1, k), p2 = w1("vo02", 2) - 0.05, p3 = w1("vo02", 4) - 0.05, n = u < p2 ? 0 : u < p3 ? 1 : 2, pop = Math.max(hit(u, p2, 0.4), hit(u, p3, 0.4)) * (u > 1 ? 1 : 0), droop = clamp(k * (0.25 + 0.3 * n));
    view(lerp(FACE.x, 540, k), lerp(FACE.y, 830, k), z * (1 + 0.03 * pop), () => {
      room(t, n); auntie(AX, FL, t, { s: AS, look: k > 0.4 ? [-0.7, 0.15] : [0, 0.04 * Math.sin(u * 2)], open: talk(u, "vo01") + (k > 0.5 && u < fin("vo02") + 0.2 ? 0.35 + 0.35 * Math.abs(Math.sin(u * 13)) : 0), brow: 0.4 + 0.6 * hit(u, w1("vo01", 3), 1.2) + 0.5 * pop, pupil: k < 0.7 ? inPupil(u) : null, blink: u > 2.6, tilt: 0.05 * Math.sin(Math.max(u, 0) * 2.2) * (u > 0 ? 1 : 0), rw: k > 0.3 ? [150 - 330 * E.out(clamp(k * 1.4 - 0.4)), -150, -60] : null });
      if (k > 0) { horn(HX - 24 * n, FL + 6, { t, s: 1.75, look: [0.8, -0.6], shock: 0.9 * pop, open: 0.15, sq: 0.07 * n + 0.1 * pop, rot: -0.05 * n, lid: droop }); [0, 1].forEach((i) => { const q = mod(t * 0.8 + i * 0.5, 1); at2(HX + 40 - 24 * n, FL - 330 - 40 * q, () => { g.beginPath(); g.moveTo(0, -18); g.quadraticCurveTo(15, 5, 0, 14); g.quadraticCurveTo(-15, 5, 0, -18); fill("#8FE3FF"); }, { s: k * Math.sin(q * Math.PI) }); }); }
      if (k > 0.5) { const s = pr(u, ZOOM + 0.3, 0.3, E.back) * (1 + 0.16 * pop); at2(452, 566, () => { line([[-70, -60], [-40, -96], [40, -96], [70, -60]], C.cream, 6); rect(-128, -52, 256, 104, "rgba(16,8,48,.3)", 18); rect(-128, -60, 256, 104, C.cream, 18); text("RAYA", 0, -18, 32, "#E8364F"); text(String(2025 + n), 0, 32, 56, C.ink); }, { s: s * 0.86, r: -0.04 + 0.03 * Math.sin(t * 2) }); }
      table(t);
    });
    if (pop > 0.35 && u > 1) { g.save(); g.globalAlpha *= (pop - 0.35) * 0.7; rect(0, 0, W, H, "#FFFFFF"); g.restore(); }
  }
  const alarm = (x, y, k) => k > 0 && at2(x, y, () => { circ(0, 5, 54, "rgba(16,8,48,.35)"); circ(0, 0, 54, "#FF5E5B"); rect(-8, -34, 16, 42, "#FFF", 8); circ(0, 24, 10, "#FFF"); }, { s: k });
  // ---------- three hiding places ----------
  function behind(t) { // behind the ketupat
    const f = KET + 0.74, k = pr(t, f, 0.22, E.back), a = "#1C6A3C", b = "#58B848"; rect(0, 0, W, H, a); halo(540, 760, [860, 680, 500, 330], [0.18, 0.36, 0.56, 0.78].map((q) => mix(a, b, q)));
    [[70, 250, 0.9], [1010, 420, 1], [960, 1330, 1.5], [90, 1420, 1.6], [560, 1660, 1.9]].forEach(([x, y, s], i) => { g.save(); g.globalAlpha *= 0.55; ketupat(x, y, s, 0.06 * Math.sin(t * 1.5 + i), 4, i % 2 ? ["#FFD15C", "#E79B22", "#FFF0B0"] : ["#6CC63F", "#3E9A33", "#A7E067"]); g.restore(); });
    rect(0, FL + 14, W, 10, "rgba(16,50,30,.35)"); const sh = Math.sin(t * 46) * 4 * (1 - k) + 14 * k;
    horn(560 + sh, FL + 14, { t, s: 2.35, look: [k > 0.4 ? -1 : 0.4, -0.2], shock: 0.6 + 0.4 * k, open: 0.7 * k, w: 2.2 });
    if (k > 0) auntie(lerp(-160, 206, k), FL + 40, t, { s: 1.5, r: 0.16, look: [1, -0.05], brow: 1, bag: 0, joy: 0, open: 0.4, blink: 0 });
    ketupat(540, 806, 2.12, 0.035 * Math.sin(t * 3.4), 5); if (k > 0) { alarm(286, 508, pr(t, f + 0.05, 0.2, E.back)); burst(286, 508, 74, t, f + 0.05); }
  }
  function under(t) { // under the table
    const f = TAB + 0.62, on = t > f ? 1 : 0, k = pr(t, f, 0.18, E.back), dark = "#150C40"; rect(0, 0, W, H, dark); halo(540, 800, [760, 560], [mix(dark, "#3A2688", 0.25), mix(dark, "#3A2688", 0.5)]);
    if (on) { g.save(); g.globalAlpha *= 0.9; poly([[770, 1000], [560, 520], [180, 470], [120, FL], [900, FL + 20]], "#4A3298"); g.restore(); glow(740, 800, 420, "#FFE08A", 0.55); }
    [120, 940].forEach((x) => { rect(x - 28, 380, 56, FL - 360, "#4A2A6E"); rect(x - 28, 380, 20, FL - 360, "#6A3F96"); }); rect(0, FL + 14, W, H, "#0E0730");
    if (on) { horn(318, FL + 16, { t, s: 1.72, look: [1, -0.2], shock: 1, open: 0.9, air: 40 * Math.sin(Math.PI * clamp((t - f) / 0.25)), w: -0.6 }); auntie(740, FL + 34, t, { s: 1.2, look: [-0.8, -0.1], brow: 1, open: 0.35, bag: 0, lw: [-70, -150, -20], blink: 0 }); at2(662, 868, () => { rect(-20, -6, 40, 70, "#8E2340", 8); poly([[-34, -34], [34, -34], [20, 0], [-20, 0]], "#F0384B"); ell(0, -34, 34, 10, "#FFF6C9"); }, { s: k }); alarm(540, 606, pr(t, f + 0.05, 0.2, E.back)); burst(540, 606, 74, t, f + 0.05); }
    else { const q = blinkAt(t * 2.2, 0); [[346, 704, 44], [440, 704, 44]].forEach(([x, y, r]) => { circ(x, y, r, "#FFF"); circ(x + 13 * Math.sin(t * 9), y, r * 0.5, C.ink); if (q > 0) rect(x - r, y - r, 2 * r, 2 * r * q, dark); }); }
    for (let i = 0; i < 13; i++) { const x = mod(i * 104 + t * 120, W + 200) - 100, y = 1395 + 26 * Math.sin(x * 0.011), h = i % 3; [-13, 0, 14].forEach((q, j) => circ(x + q, y, [9, 8, 11][j], "#7A5FD0")); [-10, 0, 10].forEach((q, j) => line([[x + q, y + 5], [x + q + 6 * Math.sin(t * 22 + i + j * 2), y + 20]], "#7A5FD0", 4)); line([[x + 20, y - 7], [x + 29, y - 20]], "#7A5FD0", 3); h === 0 ? (ell(x, y - 26, 25, 17, "#F2B441"), circ(x, y - 30, 10, "#C4552A")) : h === 1 ? ketupat(x, y - 34, 0.2, 0, 3, undefined, 0) : (rect(x - 19, y - 42, 38, 26, "#FF9CB8", 6), rect(x - 19, y - 42, 38, 9, "#FFF6E3", 5)); }
    [[210, 1640, -0.2, "#F0384B"], [330, 1662, 0.12, "#F0384B"], [760, 1620, 0.1, "#22B083"], [884, 1650, -0.15, "#22B083"]].forEach(([x, y, q, c]) => at2(x, y, () => { ell(0, 6, 46, 92, "rgba(0,0,0,.4)"); ell(0, 0, 44, 90, mix(c, "#150C40", 0.5)); ell(0, 14, 30, 62, mix(c, "#150C40", 0.72)); g.beginPath(); g.moveTo(-42, -14); g.quadraticCurveTo(0, -84, 42, -14); g.lineWidth = 17; g.strokeStyle = mix(c, "#150C40", 0.25); g.stroke(); }, { r: q }));
    // the cloth hangs in front
    poly([[0, 0], [W, 0], [W, 500], [0, 500]], "#0F6E57"); for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(60 + i * 120, 496, 60, 0, Math.PI); fill("#0F6E57"); g.beginPath(); g.arc(60 + i * 120, 496, 50, 0, Math.PI); g.lineWidth = 7; g.strokeStyle = GOLD; g.stroke(); circ(60 + i * 120, 524, 10, "#FFD15C"); }
  }
  function pot(t, d) { // inside the rendang. d: how far the lid is up
    at2(540, FL, () => { ell(0, 6, 330, 24, "rgba(20,5,30,.35)"); [-1, 1].forEach((q) => { g.beginPath(); g.arc(q * 306, -200, 46, 0, TAU); g.lineWidth = 24; g.strokeStyle = "#55606F"; g.stroke(); }); g.beginPath(); g.moveTo(-310, -290); g.lineTo(310, -290); g.quadraticCurveTo(330, -20, 180, 0); g.lineTo(-180, 0); g.quadraticCurveTo(-330, -20, -310, -290); fill("#77859A"); clip(() => { g.beginPath(); g.moveTo(-310, -290); g.lineTo(310, -290); g.quadraticCurveTo(330, -20, 180, 0); g.lineTo(-180, 0); g.quadraticCurveTo(-330, -20, -310, -290); }, () => { ell(230, -120, 130, 230, "#55606F"); rect(-262, -260, 34, 200, "rgba(255,255,255,.35)", 17); }); rect(-326, -312, 652, 38, "#A9B6C8", 19); rect(-326, -312, 470, 14, "#D5DEEA", 7); });
  }
  function rendang(t) {
    const a = "#7A2B12", b = "#E2742B"; rect(0, 0, W, H, a); halo(540, 760, [860, 680, 500, 330], [0.18, 0.36, 0.56, 0.78].map((q) => mix(a, b, q)));
    rect(0, FL, W, H, "#6B2417"); for (let j = 0; j < 9; j++) for (let i = -1; i < 6; i++) rect(i * 200 + (j % 2) * 100 + 5, FL + 20 + j * 104, 190, 94, ["#8E3520", "#9C3D25", "#82301C"][(i * 2 + j + 9) % 3], 12); rect(0, FL, W, 18, "#F2A25C");
    g.beginPath(); g.moveTo(170, H); g.lineTo(170, 1420); g.quadraticCurveTo(540, 1130, 910, 1420); g.lineTo(910, H); g.closePath(); fill("#2A0A0C"); glow(540, 1640, 520, "#FF8A2B", 0.85); [[300, 1750, 0.1], [700, 1760, -0.12], [500, 1800, 0.03]].forEach(([x, y, q]) => at2(x, y, () => { rect(-230, -36, 460, 72, "#5B2A16", 34); circ(226, 0, 34, "#D98B4A"); circ(226, 0, 18, "#B5652F"); }, { r: q })); for (let i = 0; i < 7; i++) flame(270 + i * 90, 1716 + 16 * (i % 2), 2.7 + 0.8 * (i % 3), t, i); for (let i = 0; i < 5; i++) { const q = mod(t * 0.5 + i / 5, 1); g.save(); g.globalAlpha *= 0.3 * Math.sin(q * Math.PI); circ(180 + i * 180 + 26 * Math.sin(t * 2 + i), 640 - 260 * q, 44 + 40 * q, "#FFF"); g.restore(); }
    const u = pr(t, REN + 0.2, 0.3, E.back), f = FOUND, k = pr(t, f, 0.3, E.back), rim = FL - 296;
    clip(() => { g.beginPath(); g.rect(0, 0, W, rim + 4); }, () => {
      if (k > 0) auntie(718, lerp(rim + 460, rim + 250, k), t, { s: 1.24, look: [-0.8, 0.1], brow: 1, open: talk(t, "vo04") * 0, bag: 0, sh: 0, legs: 0, joy: 0, blink: 0 });
      horn(lerp(500, 392, k), lerp(rim + 420, rim + 196, u), { t, s: 1.9, look: [k > 0.3 ? 1 : 0.2 + Math.sin(t * 6), -0.1], shock: k, open: 0.8 * k, legs: false, hat: 0, w: 2.3, on: () => { ell(-4, -178, 48, 20, "#8A3A17"); ell(-16, -190, 30, 14, "#B2521F"); limb([-20, -180], [-34, -138], 0, 0, "#8A3A17", 13); line([[-30, -200], [14, -214]], "#3F8F3A", 8); } });
      if (k > 0) { limb([806, rim - 190], [846, rim - 330], 40, 20, "#FFC93C", 18); circ(846, rim - 336, 13, "#FF5E5B"); }
    });
    ell(540, rim + 2, 300, 26, "#8A3A17"); for (let i = 0; i < 7; i++) ell(300 + i * 80, rim - 2 + 5 * Math.sin(t * 5 + i), 30, 11, i % 2 ? "#B2521F" : "#6E2B10"); pot(t);
    const lx = lerp(500, 392, k); at2(lerp(540, lx - 10, u), lerp(rim - 10, rim - 214, u) - 26 * hit(t, REN + 0.35, 0.4), () => { ell(0, 0, 190, 34, "#A9B6C8"); g.beginPath(); g.ellipse(0, -4, 180, 74, 0, Math.PI, 0); fill("#8E9BB0"); g.beginPath(); g.ellipse(-20, -6, 130, 60, 0, Math.PI, 0); fill("#B7C3D4"); circ(0, -86, 20, "#2B2F73"); }, { r: -0.1 - 0.1 * k + 0.03 * Math.sin(t * 9), s: lerp(1.5, 0.92, u) });
    if (k > 0) { alarm(548, 470, pr(t, f + 0.05, 0.2, E.back)); burst(548, 470, 74, t, f + 0.05); }
  }
  function every(t) { // the evidence, in three strips
    rect(0, 0, W, H, "#C22740"); rays(540, 960, 1300, t, "#FF7A6B", 0.6, 14); const B = [[behind, KET + 1.05, 520, 500, 280], [under, TAB + 0.9, 560, 796, 280], [rendang, FOUND + 0.6, 440, 1186, 440]];
    B.forEach(([fn, at_, src, y, h], i) => { const k = pr(t, EVERY + i * 0.17, 0.2, E.out); if (k <= 0) return; const dx = (i % 2 ? 1 : -1) * (1 - k) * W; clip(() => { g.beginPath(); g.rect(24 + dx, y, W - 48, h); }, () => at2(dx, y - src, () => fn(at_ + 0.12 * Math.sin(t * 5)))); g.beginPath(); g.rect(24 + dx, y, W - 48, h); g.lineWidth = 14; g.strokeStyle = C.cream; g.stroke(); });
  }
  // ---------- the packet ----------
  function gift(t) {
    const g0 = w1("vo04", 7), sh = pr(t, GIVE + 0.1, 0.35, E.back), dep = w1("vo05", 0), joy = t > dep + 0.3, px = 510, py = 700;
    view(540, 830 - 20 * pr(t, dep, 0.3), 1 + 0.12 * pr(t, dep, 0.4, E.io), () => {
      room(t, 2); rays(px, py, 900, t, "#FFE08A", 0.24 * sh); glow(px, py, 420, "#FFE9A8", 0.7 * sh);
      auntie(790, FL, t, { s: AS, look: [-0.9, 0.2], open: talk(t, "vo05"), brow: 0.8, joy: t > dep && t < dep + 0.0, bag: 0, lw: [lerp(-128, -214, sh), lerp(-96, -232, sh), -20], rw: null });
      horn(262, FL + 6, { t, s: 1.8, look: [0.9, -0.5], shock: 0, lid: 0, open: joy ? 0.5 : 0.15, air: joy ? 34 * Math.abs(Math.sin((t - dep) * 8)) : 0, w: joy ? -0.9 + 0.5 * Math.sin(t * 16) : 1.2 });
      packet(px - 2, py + 5 * Math.sin(t * 4), 1.16 * (0.3 + 0.7 * sh), { r: -0.08 + 0.05 * Math.sin(t * 3) }); [[-120, -90, 0], [116, -120, 1], [-96, 96, 2], [128, 74, 3]].forEach(([a, b, i]) => spark(px + a, py + b, 30 * Math.abs(Math.sin(t * 3 + i * 1.7)) * sh, "#FFFBE6"));
      if (joy) for (let i = 0; i < 26; i++) { const q = t - dep - 0.3 + 0.2 * rnd(i), x = 540 + (rnd(i + 5) - 0.5) * 1000, y = 380 + 520 * q * (0.6 + rnd(i + 9)) - 60; at2(x, y, () => rect(-9, -15, 18, 30, [GOLD, "#4CE0B3", "#FF9CC8", "#7FD8FF"][i % 4], 4), { r: t * 4 + i }); }
      table(t);
    });
  }
  function inside(t) {
    const a = "#0C5B5F", b = "#23A98F", k = pr(t, OPEN + 0.12, 0.3, E.io), n = pr(t, NOTE, 0.4, E.back), sad = pr(t, NOTE + 0.45, 0.25), fall = pr(t, NOTE + 0.9, 0.4); rect(0, 0, W, H, a); halo(540, 760, [860, 680, 500, 330], [0.18, 0.36, 0.56, 0.78].map((q) => mix(a, b, q))); rays(540, 760, 1100, t, "#FFE08A", 0.2 * (1 - sad));
    horn(440, 1130, { t, s: 3.1, look: [0.5, sad ? 0.35 : 0.1], shock: 0, lid: 0.5 * sad, open: sad ? 0 : 0.35 });
    at2(590, 1130, () => { packet(0, 0, 2.7, { lid: k > 0 }); if (k > 0) { g.save(); rect(-162, -254, 324, 20, "#0B5F46"); poly([[-162, -249], [162, -249], [0, lerp(-130, -366, k)]], k > 0.5 ? "#2FD69B" : "#0F7F5E"); g.restore(); } });
    if (n > 0) { clip(() => { g.beginPath(); g.rect(0, 0, W, 884); }, () => note10(590, lerp(1010, 812, n), 1.02, -0.03 + 0.02 * Math.sin(t * 5))); }
    if (n > 0) { const q = t - NOTE; at2(760 + 60 * q + 40 * Math.sin(t * 5), 740 - 90 * q, () => { [-1, 1].forEach((s) => at2(0, 0, () => ell(s * 17, -4, 17, 12, "#E9DFFF", s * -0.4), { sy: 0.45 + 0.55 * Math.abs(Math.sin(t * 16)) })); rect(-4, -14, 8, 26, "#8A78C0", 4); }, { s: 1.35 * Math.min(1, q * 5) }); }
  }
  // ---------- half a million, ten slices ----------
  function condo(t, slide, face) { // ten floors, own zero at the ground. The lowest one is the deposit
    const BW = 380, HH = 62; for (let i = 0; i < 10; i++) { const y = -HH * (i + 1), d = i === 0 ? slide : 0; at2(-d * 250, y - 0, () => { rect(-BW / 2, 0, BW, HH - 4, i === 0 && slide > 0 ? "#E89B1E" : "#E6D3F5", 8); rect(-BW / 2, 0, BW * 0.68, HH - 4, i === 0 && slide > 0 ? "#FFC93C" : "#FFF6E3", 8); for (let j = 0; j < 5; j++) if (!(face && j > 0 && j < 4 && (i === 6 || i === 7))) rect(-BW / 2 + 24 + j * 70, 12, 48, 34, i === 0 && slide > 0 ? "#8A5A00" : (i * 3 + j) % 4 ? "#7FD8FF" : "#FFD879", 6); }); }
    poly([[-BW / 2 - 14, -HH * 10], [BW / 2 + 14, -HH * 10], [BW / 2 - 24, -HH * 10 - 46], [-BW / 2 + 24, -HH * 10 - 46]], "#F0384B"); rect(-8, -HH * 10 - 110, 16, 70, C.cream, 6); circ(0, -HH * 10 - 118, 13, GOLD);
  }
  const N = 100, M = 50, GW = 900, GX = 90, GY = 540, CW = GW / N, CH = 10.4;
  const cell = (i) => [GX + (i % N) * CW + CW / 2, GY + Math.floor(i / N) * CH + CH / 2];
  const HOT = 24 * N + 49;
  function wall(n, one = 0) { // 5,000 packets, really: 100 across, 50 down
    for (let i = 0; i < n; i++) { const [x, y] = cell(i), w = CW * 0.74, h = CH * 0.78; g.fillStyle = one && i !== HOT ? ((i + Math.floor(i / N)) % 2 ? "#2A5F86" : "#2F6B95") : (i + Math.floor(i / N)) % 2 ? "#22BF86" : "#2FD69B"; g.fillRect(x - w / 2, y - h / 2, w, h); g.fillStyle = one && i !== HOT ? "#3F82AF" : GOLD; g.fillRect(x - 1.3, y - 1.3, 2.6, 2.6); }
  }
  const blueRoom = () => { const a = "#122A6B", b = "#2F6FD0"; rect(-900, -900, W + 1800, H + 1800, a); halo(540, 800, [900, 700, 500, 320], [0.18, 0.36, 0.56, 0.78].map((q) => mix(a, b, q))); };
  const soil = (c, l) => { rect(0, FL, W, H, c); rect(0, FL, W, 14, l); const d = mix(c, l, 0.16), e = mix(c, l, 0.3); for (let i = 0; i < 17; i++) { const x = W * rnd(i + 21), y = FL + 290 + 560 * rnd(i + 50); ell(x, y, 34 + 46 * rnd(i), 15 + 17 * rnd(i + 7), i % 3 ? d : e, 0.5 * (rnd(i + 3) - 0.5)); } at2(250, 1560, () => { rect(-70, -11, 140, 22, C.creamS, 10); [-1, 1].forEach((q) => [-1, 1].forEach((w) => circ(q * 72, w * 14, 19, C.creamS))); }, { r: -0.35 }); at2(830, 1500, () => ketupat(0, 0, 0.55, 0.5, 4, [mix("#8FDB4A", c, 0.35), mix("#4FAF38", c, 0.35), mix("#D8F58A", c, 0.35)], 0)); };
  function home(t) {
    blueRoom(); for (let i = 0; i < 6; i++) { const x = mod(i * 230 + t * 18, W + 240) - 120, y = 560 + 90 * rnd(i) + 60 * (i % 3); [[-40, 6, 26], [0, -8, 38], [42, 8, 26]].forEach(([u, v, r]) => circ(x + u, y + v, r, "rgba(255,255,255,.14)")); }
    soil("#0F2360", "#5EA2F0"); const s = pr(t, HOME, 0.45, E.back), sl = pr(t, TEN, 0.45, E.back), out = pr(t, FIVE - 0.14, 0.16, E.in);
    if (out < 1) { at2(560, FL, () => condo(t, sl, 1), { sx: s * 0.74, sy: s * 0.74, a: 1 - out }); g.save(); g.globalAlpha *= 1 - out; if (sl > 0) tag("10%", 330, FL - 116, 74, "#FF5E5B", "#FFF", { s: sl }); horn(880, FL + 6, { t, s: 1.6, f: -1, look: [0.9, -0.7], shock: sl * 0.8, open: 0.4 * sl }); g.restore(); }
    if (t > FIVE - 0.15) { const n = Math.min(N * M, Math.floor(N * M * E.io(clamp((t - FIVE + 0.05) / 1.25)))); rect(GX - 22, GY - 22, GW + 44, M * CH + 44, "rgba(10,20,70,.75)", 18); wall(n); if (n < N * M) for (let i = 0; i < 26; i++) { const q = mod(t * 2.6 + rnd(i), 1), [x, y] = cell(Math.min(N * M - 1, n + Math.floor(300 * rnd(i + 4)))); packet(lerp(120 + 840 * rnd(i + 17), x, E.in(q)), lerp(1500, y, E.in(q)), lerp(0.55, 0.1, q), { r: 5 * (1 - q) * (rnd(i) - 0.5) }); } }
  }
  function onedown(t) {
    const [x, y] = cell(HOT), k = pr(t, FOUR, 1.25, E.io), z = Math.exp(lerp(Math.log(34), 0, k)), tk = pr(t, ONE + 0.22, 0.25, E.back);
    at2(lerp(540, x, k), lerp(790, y, k), () => at2(-x, -y, () => { blueRoom(); rect(GX - 22, GY - 22, GW + 44, M * CH + 44, "rgba(10,20,70,.75)", 18); if (z > 6) { const [cx, cy] = [HOT % N, Math.floor(HOT / N)]; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const [a, b] = cell((cy + j) * N + cx + i); if (i || j) { rect(a - CW * 0.37, b - CH * 0.39, CW * 0.74, CH * 0.78, "#2F6B95", 0.6); rect(a - CW * 0.29, b - CH * 0.31, CW * 0.58, CH * 0.62, "#2A5F86", 0.4); rect(a - 1.3, b - 1.3, 2.6, 2.6, "#4C93C2", 0.3); } } } else wall(N * M, 1); packet(x, y + 0.1, 0.046, { tick: tk }); }), { s: z });
    const q = pr(t, FOUR + 0.85, 0.35, E.back); if (q > 0) { const pu = 1 + 0.12 * Math.sin(t * 7); g.lineWidth = 7; g.strokeStyle = "#FF5E5B"; g.beginPath(); g.arc(x, y, 30 * q * pu, 0, TAU); g.stroke(); line([[x + 24, y - 24], [x + 70, y - 66]], "#FF5E5B", 7); tag("this one", x + 128, y - 92, 38, "#FF5E5B", "#FFF", { s: q }); }
    const h = pr(t, FOUR + 0.5, 0.4, E.out); if (h > 0) { ell(540, 1960 + 500 * (1 - h), 900, 330, "#0F2360"); horn(300, 1716 + 500 * (1 - h), { t, s: 1.75, look: [0.5, -1], shock: 0.8, open: 0.6 }); auntie(770, 1716 + 500 * (1 - h), t, { s: 1, look: [-0.7, 0], joy: 1, bag: 1, rw: [150, -290 + 26 * Math.sin(t * 11), 20], blink: 0 }); }
  }
  // ---------- 4,999 Rayas later ----------
  const planet = (x, y, r, c, cs, ring) => { circ(x, y, r, cs); clip(() => { g.beginPath(); g.arc(x, y, r, 0, TAU); }, () => { circ(x - r * 0.18, y - r * 0.16, r * 0.98, c); [[-0.3, -0.2, 0.2], [0.3, 0.25, 0.26], [0.1, -0.55, 0.13]].forEach(([a, b, q]) => circ(x + a * r, y + b * r, q * r, cs)); }); if (ring) { g.beginPath(); g.ellipse(x, y, r * 1.7, r * 0.42, -0.25, -0.35, Math.PI + 0.35); g.lineWidth = r * 0.14; g.strokeStyle = ring; g.stroke(); } };
  const yearAt = (t) => { const k = clamp((t - YEARS - 0.35) / (YR - YEARS - 0.35)); return Math.round(lerp(2027, 6877, E.io(k))); };
  function space(t) {
    const a = "#120A3C", b = "#4B2FA6"; rect(0, 0, W, H, a); halo(540, 900, [1000, 780, 560, 360], [0.14, 0.3, 0.48, 0.66].map((q) => mix(a, b, q)));
    for (let i = 0; i < 60; i++) { const s = 2 + 3.5 * rnd(i + 3), x = mod(W * rnd(i) - t * (8 + 10 * rnd(i + 70)), W), y = 1000 * rnd(i + 40); g.save(); g.globalAlpha *= 0.5 + 0.5 * Math.sin(t * 2.5 + i); circ(x, y, s, "#FFF"); g.restore(); }
    planet(912, 566, 74, "#FF9F6B", "#D96A45", "#FFE08A"); planet(120, 610, 48, "#5CB8F2", "#2F7FC8"); [[106, 594, 14], [132, 622, 18], [118, 640, 8]].forEach(([x, y, r]) => circ(x, y, r, "#58C98B"));
    const G = (x) => FL + 26 + ((x - 540) ** 2) / 5200; g.beginPath(); g.moveTo(-60, G(-60)); for (let x = -60; x <= W + 60; x += 40) g.lineTo(x, G(x)); g.lineTo(W + 60, H + 10); g.lineTo(-60, H + 10); g.closePath(); fill("#7C5AD0"); g.beginPath(); for (let x = -60; x <= W + 60; x += 40) g.lineTo(x, G(x)); g.lineWidth = 16; g.strokeStyle = "#B79AF5"; g.lineCap = "butt"; g.stroke(); [[180, 1330, 90, 26], [820, 1420, 130, 36], [430, 1600, 170, 44], [930, 1740, 110, 30], [90, 1700, 90, 26]].forEach(([x, y, u, v]) => { ell(x, y, u, v, "#6342B4"); ell(x, y + 7, u * 0.86, v * 0.7, "#543599"); });
  }
  function later(t) {
    const run = 1 - pr(t, KEYS + 0.1, 0.35), y = yearAt(t), age = clamp((y - 2027) / 4300), warp = t < KEYS;
    if (warp) { // the years go by, he does not get far
      const a = mix("#0C5B5F", "#2A1470", age), b = mix("#23A98F", "#8358D8", age); rect(0, 0, W, H, a); halo(540, 800, [860, 680, 500, 330], [0.18, 0.36, 0.56, 0.78].map((q) => mix(a, b, q)));
      for (let i = 0; i < 7; i++) { const q = mod(i * 190 - (t - YEARS) * 900 * E.io(clamp((t - YEARS) / 0.6)), 1330) - 130, y2 = y + i * 3; g.save(); g.globalAlpha *= 0.5; rect(q - 74, 520 + 40 * (i % 3), 148, 120, C.cream, 14); rect(q - 74, 520 + 40 * (i % 3), 148, 34, "#F0384B", 14); text("RAYA", q, 547 + 40 * (i % 3), 25, "#FFF"); text(String(y2), q, 612 + 40 * (i % 3), 46, C.ink); g.restore(); }
      soil(mix("#0A4A4E", "#2A1766", age), mix("#4CE0B3", "#B79AF5", age));
      const st = Math.floor(3 + 26 * clamp((t - YEARS) / 1.3)); for (let i = 0; i < st; i++) packet(760 + 13 * Math.sin(i * 2.4), FL - 26 - i * 15, 0.5, { r: Math.PI / 2 + 0.06 * Math.sin(i * 3) }); horn(400, FL + 6, { t, s: 2.1, look: [0.8, 0], lid: 0.15 + 0.35 * age, beard: age, w: 0.5 + 0.7 * Math.abs(Math.sin(t * 9)) });
      return;
    }
    space(t); const u = pr(t, UFO, 0.5, E.out), as = t > ASK2, k = pr(t, KEYS, 0.4, E.back), low = CTA + 0.2;
    at2(300, FL + 22, () => { condo(t, 0, 0); }, { sx: 0.74 * k, sy: 0.74 * k }); g.save(); g.globalAlpha *= 0.2 * k; circ(300, FL - 210, 344, "#BFEFFF"); g.restore(); g.beginPath(); g.arc(300, FL - 210, 344 * k, 0, TAU); g.lineWidth = 7; g.strokeStyle = "rgba(210,245,255,.75)"; g.stroke(); [[-170, -210], [-210, -140]].forEach(([p, q]) => circ(300 + p, FL - 210 + q, 13, "rgba(255,255,255,.7)"));
    rect(0, 0, 0, 0, "#000"); { const G = FL + 26; ell(300, G + 14, 330, 26, "#8E6BE0"); }
    const faint = pr(t, fin("vo10") + 0.02, 0.35, E.in), hx = 548; tag("SOLD", 300, FL - 510, 54, "#4CE0B3", C.ink, { s: pr(t, KEYS + 0.3, 0.3, E.back), r: -0.05 });
    horn(hx, FL + 34, { t, s: 1.4, look: [0.4, u > 0.4 ? -1 : 0], beard: 1, lid: faint > 0.5 ? 0.9 : u > 0.4 ? 0 : 0.3, shock: as && faint < 0.5 ? 0.9 : 0, open: as ? 0.7 * (1 - faint) : 0.4, rot: -1.45 * faint, w: u > 0.3 ? 1.9 : -0.5, on: u > 0.3 ? null : () => at2(66, -118, () => { circ(0, 0, 20, GOLD); circ(0, 0, 9, "#4B2FA6"); rect(14, -6, 58, 12, GOLD, 4); rect(52, 0, 9, 20, GOLD, 3); rect(36, 0, 9, 16, GOLD, 3); }, { r: -0.5 }) });
    if (faint > 0.9) [0, 1, 2].forEach((i) => { const q = t * 4 + (i * TAU) / 3; spark(hx - 188 + 44 * Math.cos(q), FL - 70 + 14 * Math.sin(q), 17, GOLD); });
    if (u > 0) saucer(t, lerp(1300, 800, u), lerp(420, SY, u) + 9 * Math.sin(t * 3), as && t < fin("vo10") ? talk(t, "vo10") : 0);
  }
  const SS = 0.88, SY = 768;
  function saucer(t, x0, y0, op) { // same auntie, same bag, same question
    const x = 0, y = 0; at2(x0, y0, () => {
    clip(() => { g.beginPath(); g.rect(x - 400, y - 600, 800, 616); }, () => auntie(x, y + 186, t, { s: 0.98, look: [-0.55, 0.3], brow: 1, open: op, bag: 0, sh: 0, legs: 0, tilt: 0.05 * Math.sin(t * 2) }));
    g.save(); g.globalAlpha *= 0.2; ell(x, y - 150, 190, 190, "#BFEFFF"); g.restore(); g.beginPath(); g.ellipse(x, y - 150, 190, 190, 0, Math.PI * 0.86, Math.PI * 0.14); g.lineWidth = 7; g.strokeStyle = "rgba(220,247,255,.8)"; g.stroke(); limb([x - 140, y - 220], [x - 96, y - 300], -14, -10, "rgba(255,255,255,.75)", 13);
    ell(x, y + 40, 262, 60, "#0F6E57"); ell(x, y + 26, 262, 56, "#22B083"); ell(x, y + 14, 190, 30, "#0F7F5E"); for (let i = 0; i < 7; i++) { const a = -1.15 + i * 0.383; circ(x + 236 * Math.sin(a), y + 34 + 34 * Math.cos(a), 13, (i + Math.floor(t * 6)) % 2 ? GOLD : "#FFF6E3"); }
    }, { s: SS });
  }
  // ---------- push into her glasses: the last frame is the first ----------
  const buf = document.createElement("canvas"); buf.width = W; buf.height = H; const bg = buf.getContext("2d");
  function last(t) {
    const k = pr(t, PUSH, 1.35, E.io); if (k <= 0) return later(t);
    const sx = 800, sy = SY + 9 * Math.sin(t * 3), HS2 = 0.98 * SS, hy = sy + (186 - HEAD * 0.98) * SS, z = Math.exp(lerp(0, Math.log((FACE.z * AS) / HS2), k)), cx = lerp(sx, 540, k), cy = lerp(hy, 830 - (FACE.y - (FL - HEAD * AS)) * FACE.z, k), q = pr(t, PUSH + 0.72, 0.36, E.io);
    if (q < 1) at2(cx, cy, () => at2(-sx, -hy, () => later(t)), { s: z });
    if (q > 0) { const u = t - F; g = q < 1 ? bg : main; g.setTransform(1, 0, 0, 1, 0, 0); view(FACE.x, FACE.y, FACE.z, () => { room(u + F, 0); auntie(AX, FL, t, { s: AS, look: [0, 0.04 * Math.sin(u * 2)], open: 0, brow: 0.4, pupil: inPupil(u), blink: 0 }); table(u + F); }); if (q < 1) { g = main; g.save(); g.globalAlpha = q; g.drawImage(buf, 0, 0); g.restore(); } } // whole pictures are blended, so nothing turns to glass
  }
  // ---------- the call to action (senanghomes, as a button) and the titles ----------
  function button(t) {
    const f = at("vo11", 0), n = at("vo11", 1), m = at("vo11", 2), tap = w1("vo11", 5), gone = 1 - pr(t, F - 0.62, 0.2, E.in), k = pr(t, f - 0.05, 0.4, E.back) * gone, p1 = hit(t, tap, 0.35); if (k <= 0) return;
    at2(540, 331, () => { rect(-352, -62, 704, 142, "#8E2340", 44); at2(0, 12 * p1, () => { rect(-352, -74, 704, 138, C.coral, 44); rect(-328, -65, 656, 18, "rgba(255,255,255,.22)", 9); text("Follow senanghomes", 0, 20, 66, "#FFF", { sh: C.coralS }); }); }, { s: 0.88 * k * (1 + 0.04 * hit(t, n, 0.4)) });
    const q = pr(t, m - 0.05, 0.35, E.back) * gone; if (q > 0) at2(540, 426, () => text("for more information like this", 0, 12, 42, C.cream, { sh: C.ink }), { s: q });
  }
  function wish(t) { // the wish, as big as a headline, on the empty ground
    const o = 1 - pr(t, PUSH + 0.05, 0.25, E.in), a = pr(t, CTA + 0.12, 0.35, E.back) * o, b = pr(t, CTA + 0.45, 0.35, E.back) * o;
    if (a > 0) at2(512, 1296, () => text("SELAMAT HARI RAYA", 0, 26, 86, C.yel, { sh: C.ink }), { s: a }); if (b > 0) at2(512, 1396, () => text("Maaf zahir dan batin", 0, 18, 60, C.cream, { sh: C.ink }), { s: b });
  }
  function heads(t) {
    const fit = (s, z) => { g.font = `800 ${z}px Outfit`; return Math.min(z, (z * 800) / g.measureText(s).width); }, one = (a, b, s, size, c, sub, sc, { ss = 50, sa = a } = {}) => { if (b < 90) b -= 0.05; if (t < a - 0.05 || t >= b) return; size = fit(s, size); if (sub) ss = fit(sub, ss); const k = a <= 0 ? 1 : pr(t, a - 0.05, 0.3, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in), u = a <= 0 ? 1 : pr(t, sa - 0.05, 0.3, E.back); at2(512, 322, () => text(s, 0, 28, size, c, { sh: C.ink }), { s: k * o }); if (sub && u > 0) at2(512, 446, () => text(sub, 0, 14, ss, sc, { sh: C.ink }), { s: u * o }); };
    const w = (v, i) => at(v, i) - 0.02, A = C.cream, Y = C.yel, T1 = ["WHEN ARE YOU", 116, A, "BUYING A HOUSE?", Y, { ss: 108 }];
    if (t > F - 0.4) return one(F - 0.35, 99, ...T1);
    one(0, ZOOM + 0.1, ...T1);
    one(w("vo02", 0), w("vo02", 4) - 0.02, "EVERY RAYA", 112, A, "SAME AUNTIE", Y, { ss: 108, sa: w("vo02", 2) }); one(w("vo02", 4), w("vo03", 0) - 0.04, "EVERY RAYA", 112, A, "SAME QUESTION", Y, { ss: 108 });
    one(w("vo03", 0), KET - 0.02, "SO HE HIDES", 112, A); one(KET, TAB, "BEHIND", 104, A, "THE KETUPAT", Y, { ss: 108, sa: w("vo03", 5) }); one(TAB, REN, "UNDER", 104, A, "THE TABLE", Y, { ss: 108, sa: w("vo03", 8) }); one(REN, w("vo04", 0) - 0.04, "INSIDE", 104, A, "THE RENDANG", Y, { ss: 108, sa: w("vo03", 11) });
    one(w("vo04", 0), EVERY + 0.02, "SHE FINDS HIM", 108, A); one(EVERY + 0.04, GIVE + 0.04, "EVERY TIME", 112, A); one(GIVE + 0.1, w("vo05", 0) - 0.04, "A GREEN PACKET", 104, A); one(w("vo05", 0), OPEN, "FOR YOUR", 104, A, "DEPOSIT!", Y, { ss: 116, sa: w("vo05", 2) });
    one(w("vo06", 0), HOME, "INSIDE", 104, A, "RM10", Y, { ss: 122, sa: NOTE }); one(w("vo07", 1), w("vo07", 5) - 0.04, "A HALF-MILLION", 104, A, "HOME", Y, { ss: 116, sa: w("vo07", 4) }); one(w("vo07", 5), w("vo07", 10) - 0.06, "USUALLY NEEDS", 104, A, "10% DOWN", Y, { ss: 116, sa: w("vo07", 7) }); one(w("vo07", 10), ONE + 0.02, "THAT\u2019S 5,000", 108, A, "GREEN PACKETS", Y, { ss: 104, sa: w("vo07", 13) });
    one(w("vo08", 0), YEARS, "1 DOWN", 116, A, "4,999 TO GO", Y, { ss: 116, sa: w("vo08", 2) });
    if (t > w("vo09", 0) && t < UFO + 0.1) { const y = yearAt(t), k = pr(t, w("vo09", 0), 0.3, E.back) * (1 - pr(t, UFO - 0.05, 0.12)); at2(512, 322, () => text(t < KEYS ? "ONE A RAYA" : "MOVE-IN YEAR", 0, 28, 100, A, { sh: C.ink }), { s: k }); at2(512, 446, () => text(String(y), 0, 24, 132, Y, { sh: C.ink }), { s: k * (1 + 0.18 * hit(t, YR, 0.5)) }); }
    one(w("vo10", 0), CTA, "WHEN ARE YOU BUYING", 100, A, "THE SECOND ONE?", Y, { ss: 104, sa: w("vo10", 4) });
  }
  const NOTES = [
    [w1("vo02", 0) + 0.3, KET - 0.2, ["Selamat Hari Raya Aidilfitri!"]],
    [HOME + 0.2, FIVE - 0.25, ["Our own example: a RM500,000 home with a 90% loan.", "Fees and stamp duty come on top."]],
    [FIVE - 0.05, YEARS - 0.1, ["10% of RM500,000 is RM50,000: 5,000 packets of RM10.", "All 5,000 are drawn here."]],
    [YEARS + 0.1, UFO - 0.05, ["Our own sum: 4,999 more Rayas,", "one about every 354 days."]],
  ];
  function small(t) { NOTES.forEach(([a, b, ls]) => { if (t < a || t > b + 0.1) return; g.save(); g.globalAlpha *= pr(t, a, 0.25) * (1 - pr(t, b, 0.1)); rect(150, 1174, 780, 20 + ls.length * 32, "rgba(20,10,56,.72)", 16); ls.forEach((s, i) => text(s, 540, 1207 + i * 32, 27, C.cream, { sh: "rgba(10,2,40,.75)", d: 2 })); g.restore(); }); }
  // ---------- order ----------
  const CUTS = [[KET, (t) => ask(t, t)], [TAB, behind], [REN, under], [EVERY, rendang], [GIVE, every], [OPEN, gift], [HOME, inside], [ONE, home], [YEARS, onedown], [F + 1, last]];
  function scene(t) {
    rect(0, 0, W, H, C.ink); const i = CUTS.findIndex(([b]) => t < b), a = i ? CUTS[i - 1][0] : -9; CUTS[i][1](t);
    const w = 1 - pr(t, a, 0.16, E.out); if (w > 0 && i) { const c = [GOLD, "#4CE0B3", "#FF5E5B"][i % 3]; g.save(); g.translate(W * 1.5 * (1 - w), 0); poly([[-W * 0.5, 0], [W * 0.9 * w + 80, 0], [W * 0.9 * w - 120, H], [-W * 0.7, H]], c); g.restore(); } // a colour runs through on every cut
    heads(t); small(t); wish(t); button(t);
  }
  function draw(t) { g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; scene(t); }
  const ready = (async () => {
    document.fonts.add(await new FontFace("Outfit", "url(assets/fonts/Outfit-ExtraBold.ttf)", { weight: "800" }).load());
    const o = { _t: 0, get t() { return this._t; }, set t(x) { this._t = x; draw(x); } }; window.__draw = draw; draw(0);
    if (!window.gsap) return;
    const tl = gsap.timeline({ paused: true }); tl.to(o, { t: Q.film, duration: Q.film, ease: "none" }, 0);
    window.__timelines = window.__timelines || {}; window.__timelines.world = tl;
  })();
  window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {}; window.__hf.buildReady.world = ready; window.__ready = ready;
})();
