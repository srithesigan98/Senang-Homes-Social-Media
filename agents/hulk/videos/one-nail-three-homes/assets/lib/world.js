// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best and the reels after it.
// A nail called Captain: one nail, three flooded homes -> pipes and wires behind the paint, 30 cm away -> the metal detector -> the treasure map in the office -> the bill -> ask first, hang it in the safe spot, loops.
// Every scene hangs as a picture on the wall of the scene before it (PIC). At a DIVE the camera flies into that picture, and the last picture is the first scene.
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
  // ---------- things ----------
  const WET = "#7FD8FF";
  const blinkAt = (t, sd) => { const c = mod(t + sd, 2.9); return c < 0.14 ? Math.sin((c / 0.14) * Math.PI) : 0; };
  const burst = (x, y, r, t, t0, c = "#FFFBE6", n = 10) => { const k = (t - t0) / 0.32; if (k < 0 || k > 1) return; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 0.2, p = r * (0.75 + 0.6 * E.out(k)), q = r * (0.75 + 1.05 * E.out(k)); line([[x + Math.cos(a) * p, y + Math.sin(a) * p], [x + Math.cos(a) * q, y + Math.sin(a) * q]], c, 13 * (1 - k)); } };
  const drop = (x, y, s, c = WET) => at2(x, y, () => { g.beginPath(); g.moveTo(0, -18); g.quadraticCurveTo(16, 4, 0, 14); g.quadraticCurveTo(-16, 4, 0, -18); fill(c); }, { s });
  const limb = (a, b, bx, by, c, w) => { g.beginPath(); g.moveTo(...a); g.quadraticCurveTo((a[0] + b[0]) / 2 + bx, (a[1] + b[1]) / 2 + by, ...b); g.strokeStyle = c; g.lineWidth = w; g.lineCap = "round"; g.stroke(); };
  const heart = (x, y, s, c, r = 0) => at2(x, y, () => { g.beginPath(); g.moveTo(0, 32); g.bezierCurveTo(-54, -4, -32, -44, 0, -16); g.bezierCurveTo(32, -44, 54, -4, 0, 32); fill(c); }, { s, r });
  const say = (s, x, y, size, k, { tx = 1, tip = null, bg = "#FFFFFF", fg = "#E8364F" } = {}) => { if (k > 0) at2(x, y, () => { g.font = `800 ${size}px Outfit`; const w = g.measureText(s).width + size * 0.9, h = size * 1.5; poly(tip ? [[-26, h * 0.3], [26, h * 0.3], tip] : [[tx * w * 0.24, h * 0.3], [tx * w * 0.44, h * 0.3], [tx * (w * 0.5 + 34), h * 0.5 + 36]], bg); rect(-w / 2, -h / 2 + 8, w, h, "rgba(27,17,71,.3)", h * 0.4); rect(-w / 2, -h / 2, w, h, bg, h * 0.4); text(s, 0, size * 0.35, size, fg); }, { s: k }); };
  const who = (kind, x, y, o, hat) => { bird(kind, x, y, o); if (hat) at2(x, y - (o.air || 0), hat, { sx: (o.s || 1) * (o.f || 1) * (1 + (o.sq || 0) * 0.7), sy: (o.s || 1) * (1 - (o.sq || 0)), r: o.rot || 0 }); };
  const guard = () => { rect(2, -238, 58, 30, C.navy, 12); rect(-2, -216, 66, 13, C.navyL, 6); poly([[46, -208], [86, -200], [50, -197]], C.ink); circ(31, -225, 8, C.yel); };
  const hard = () => { g.beginPath(); g.arc(30, -200, 37, Math.PI, 0); g.closePath(); fill(C.yel); rect(-14, -206, 92, 12, C.yelS, 6); circ(58, -218, 11, "#FFF"); };
  const band = (c) => () => { line([[-18, -158], [12, -172], [46, -160]], c, 13); };
  const shades = (dy = 0) => () => { line([[-16, -146 + dy], [10, -142 + dy]], C.ink, 6); rect(4, -152 + dy, 48, 27, C.ink, 9); line([[14, -146 + dy], [24, -146 + dy]], "#7C86C8", 5); };
  const SLAB = "#1E1450";
  // ---------- the cut list: one picture. Every scene hangs in a picture inside the scene before it, and the camera dives in ----------
  const F = Q.film, FL = 960, w1 = (v, i) => at(v, i), DL = 0.66;
  const DIVE = [at("vo02", 0) - 0.78, fin("vo03") + 0.34, fin("vo06") + 0.42, fin("vo07") + 0.22, fin("vo08") + 0.22, F - 1.36]; // when the camera leaves scene k through its picture
  const PIC = [ // where that picture hangs: middle, width (always 9:16), tilt
    () => ({ x: 190, y: 648, w: 140, r: 0 }), (t) => ({ x: 156, y: 826, w: 130, r: swing(t, w1("vo03", 9) + 0.02) }), () => ({ x: 170, y: 690, w: 150, r: 0.03 }),
    () => ({ x: 938, y: 626, w: 118, r: -0.02 }), (t) => ({ x: 900, y: 690, w: 150, r: 0.02 - 0.15 * pr(t, w1("vo08", 2) + 0.05, 0.4, E.spring) }), (t) => ({ x: 540, y: 800, w: 150, r: swing(t, HUNG) }),
  ];
  const swing = (t, a) => (t < a ? 0 : 0.2 * Math.sin((t - a) * 9) * Math.exp(-(t - a) * 2.2));
  let EFF = 1; // how big the scene being drawn is on the screen: pictures in pictures stop when they are too small to see
  const TINT = ["#3A2A86", "#B43678", "#1F9DAF", "#5B2F1E", "#23398F", "#1C8468"];
  function hang(k, t, o = {}) {
    const p = PIC[k](t), h = (p.w * 16) / 9, n = (k + 1) % 6, b = o.b ?? p.w * 0.075, sh = o.y || 0;
    at2(p.x, p.y + sh, () => {
      if (o.cord) line([[-p.w * 0.36, -h / 2 - b], [0, -h / 2 - b - o.cord], [p.w * 0.36, -h / 2 - b]], C.ink, 5);
      rect(-p.w / 2 - b, -h / 2 - b + 9, p.w + 2 * b, h + 2 * b, "rgba(12,6,44,.3)", b * 0.6); rect(-p.w / 2 - b, -h / 2 - b, p.w + 2 * b, h + 2 * b, o.c || C.yelS, b * 0.6); if (!o.c) rect(-p.w / 2 - b, -h / 2 - b, p.w + 2 * b, b * 0.45, C.yelL, b * 0.3);
      if (EFF * p.w < 15) return rect(-p.w / 2, -h / 2, p.w, h, TINT[n]);
      const e = EFF; EFF *= p.w / W; clip(() => { g.beginPath(); g.rect(-p.w / 2, -h / 2, p.w, h); }, () => { g.translate(-p.w / 2, -h / 2); g.scale(p.w / W, p.w / W); room(n, t); }); EFF = e;
    }, { r: p.r });
  }
  // ---------- the hero: a nail with a captain's hat. It stands on its tip and hops like a pogo stick ----------
  const ST = "#A9B8DC", STD = "#7484B6", STL = "#E4ECFF";
  function nail(x, y, t, o = {}) {
    const p = { s: 1, r: 0, sq: 0, look: [0.6, 0], shock: 0, lid: 0, joy: 0, open: 0, air: 0, hat: 1, L: null, R: null, sh: 1, scope: 0, ...o };
    if (p.sh) ell(x, y + 4, 44 * p.s * (1 - clamp(p.air / 300, 0, 0.6)), 8 * p.s, "rgba(12,6,44,.3)");
    at2(x, y - p.air, () => {
      const w = 6 * Math.sin(t * 5), hand = (h, sx) => { limb([sx, -118], h, sx < 0 ? -10 : 10, 14, STD, 11); circ(h[0], h[1], 11, C.cream); };
      if (!p.L || p.L[1] > -100) hand(p.L || [-62, -78 + w], -24);
      const body = () => { g.beginPath(); g.moveTo(-29, -216); g.lineTo(-29, -48); g.lineTo(0, 0); g.lineTo(29, -48); g.lineTo(29, -216); g.closePath(); }; body(); fill(ST);
      clip(body, () => { rect(-29, -220, 13, 230, STL); rect(15, -220, 16, 230, STD); [-82, -66, -50].forEach((q) => line([[-30, q], [30, q - 7]], STD, 5)); rect(-32, -116, 64, 19, C.coral); rect(-32, -116, 64, 6, C.coralL); });
      at2(28, -106, () => { poly([[0, -6], [40, 6 + w], [32, 24 + w], [0, 8]], C.coralS); circ(2, 0, 9, C.coral); });
      rect(-60, -238, 120, 27, STD, 11); rect(-60, -238, 120, 19, ST, 9); rect(-54, -236, 108, 7, STL, 4);
      const e = { look: p.look, shock: p.shock, lid: p.lid, blink: p.shock > 0.3 ? 0 : blinkAt(t, 0.4) }; [-14, 17].forEach((q) => (p.joy ? smileUp(q, -176, 13) : eye(q, -178, 15.5, e, STD)));
      ell(-21, -152, 8, 5, "#F5A7A7"); ell(25, -152, 8, 5, "#F5A7A7"); if (p.open > 0.05) ell(2, -146, 9, 3 + 11 * p.open, "#4A1C48"); else { g.beginPath(); g.arc(2, -154, 10, 0.3, Math.PI - 0.3); g.lineWidth = 4.5; g.strokeStyle = C.ink; g.lineCap = "round"; g.stroke(); }
      if (p.L && p.L[1] <= -100) hand(p.L, -24); hand(p.R || [62, -78 - w], 24);
      if (p.hat) at2(0, -236 - 16 * p.shock, () => { g.beginPath(); g.moveTo(-86, 4); g.quadraticCurveTo(-82, -34, -46, -42); g.quadraticCurveTo(0, -104, 46, -42); g.quadraticCurveTo(82, -34, 86, 4); g.quadraticCurveTo(0, -26, -86, 4); fill(C.ink); g.lineWidth = 7; g.strokeStyle = C.yel; g.lineJoin = "round"; g.stroke(); line([[-13, -56], [13, -34]], C.coral, 9); line([[13, -56], [-13, -34]], C.coral, 9); }, { r: 0.04 * Math.sin(t * 3) });
      if (p.scope) at2(17, -178, () => { rect(0, -17, 40, 34, C.yelS, 5); rect(36, -21, 40, 42, C.yel, 5); rect(72, -24, 10, 48, C.yelS, 4); });
    }, { sx: p.s * (1 + 0.7 * p.sq), sy: p.s * (1 - p.sq), r: p.r });
  }
  const pogo = (t, h, f = 2) => { const q = mod(t * f, 1); return { air: h * 4 * q * (1 - q), sq: 0.12 * Math.max(0, 1 - Math.min(q, 1 - q) * 9) }; };
  const smileUp = (x, y, r) => { g.beginPath(); g.arc(x, y + r * 0.35, r * 0.8, Math.PI + 0.2, TAU - 0.2); g.lineWidth = r * 0.4; g.strokeStyle = C.ink; g.lineCap = "round"; g.stroke(); };
  // ---------- the ones behind the paint ----------
  const CU = "#E58A4E", CUL = "#FFC08A", CUD = "#A9522B", PL = "#DCE3F5", PLL = "#FFFFFF", PLD = "#A9B3D6";
  function tube(x, y0, y1, w, c, l, d, joints = []) { rect(x - w / 2, y0, w, y1 - y0, c); rect(x - w * 0.34, y0, w * 0.17, y1 - y0, l); rect(x + w * 0.24, y0, w * 0.26, y1 - y0, d); joints.forEach((q) => { rect(x - w * 0.64, q - 17, w * 1.28, 34, d, 9); rect(x - w * 0.64, q - 17, w * 1.28, 20, c, 9); rect(x - w * 0.5, q - 13, w * 0.9, 6, l, 3); }); }
  function pface(x, y, s, t, o = {}) { // a face for any pipe
    const p = { look: [0, 0], shock: 0, lid: 0, open: 0, mad: 0, cool: 0, whistle: 0, joy: 0, c: CUD, ...o };
    at2(x, y, () => {
      const e = { look: p.look, shock: p.shock, lid: p.lid, blink: p.shock > 0.3 || p.lid > 0.7 ? 0 : blinkAt(t, 1.7) }; [-20, 20].forEach((q) => (p.joy ? smileUp(q, 2, 17) : eye(q, 0, 19, e, p.c)));
      if (p.mad) [-1, 1].forEach((q) => line([[38 * q, -30], [9 * q, -17]], C.ink, 9)); if (p.cool) { rect(-46, -17, 42, 32, C.ink, 9); rect(4, -17, 42, 32, C.ink, 9); line([[-10, -9], [10, -9]], C.ink, 8); line([[-34, -8], [-24, -8]], "#7C86C8", 5); line([[16, -8], [26, -8]], "#7C86C8", 5); }
      if (p.whistle) { circ(4, 40, 9, "#4A1C48"); circ(4, 40, 13 + 2 * Math.sin(t * 20), "rgba(255,255,255,.25)"); } else if (p.open > 0.05) ell(0, 42, 15, 4 + 16 * p.open, "#4A1C48"); else { g.beginPath(); g.arc(0, 28, 15, 0.3, Math.PI - 0.3); g.lineWidth = 6; g.strokeStyle = C.ink; g.lineCap = "round"; g.stroke(); }
    }, { s });
  }
  const WIRES = [[C.yel, C.yelS], [C.coral, C.coralS], [C.mint, C.mintS]];
  function wires(x, y, t, up, o = {}) { // three wires in one conduit, like flowers in a vase
    WIRES.forEach(([c, d], i) => { const k = clamp(up - i * 0.12, 0, 1), h = (150 + 34 * (i === 1)) * k, sw = 16 * Math.sin(t * 4 + i * 2), hx = x + (i - 1) * 62 * k + sw * k, hy = y - h; if (k <= 0.02) return; g.beginPath(); g.moveTo(x + (i - 1) * 13, y + 20); g.bezierCurveTo(x + (i - 1) * 13, y - h * 0.5, hx - sw * 1.6, hy + h * 0.5, hx, hy + 10); g.lineWidth = 17; g.strokeStyle = c; g.lineCap = "round"; g.stroke();
      at2(hx, hy, () => { rect(-24, -30, 48, 46, d, 13); rect(-24, -30, 48, 32, c, 13); [-10, 10].forEach((q) => rect(q - 4, -50, 8, 22, STL, 3)); const e = { look: o.look || [-0.5, 0.2], shock: o.shock || 0, lid: 0, blink: o.shock > 0.3 ? 0 : blinkAt(t, i) }; [-10, 11].forEach((q) => eye(q, -8, 10, e, d)); }, { r: 0.02 * sw });
      const z = mod(t * 1.3 + i * 0.37, 1); if (z < 0.16 && k > 0.9) [[-14, -62], [0, -72], [14, -62]].forEach(([a, b]) => line([[hx + a, hy + b], [hx + a * 1.7, hy + b - 18]], C.yelL, 6)); });
    rect(x - 38, y, 76, 26, "#5A6BA8", 9);
  }
  const bricks = (c, l, y0, y1, x0 = -200, x1 = 1300) => { rect(x0, y0, x1 - x0, y1 - y0, c); g.fillStyle = l; g.beginPath(); for (let j = 0; j * 62 + y0 < y1; j++) for (let x = x0 + (j % 2) * 70; x < x1; x += 140) g.roundRect(x + 4, y0 + j * 62 + 4, 132, 54, 7); g.fill(); };
  // ---------- 0: one nail, three homes. Its clock runs through the loop ----------
  const HA = 880, HB = 1400, HC = 1836, BUST = w1("vo01", 3) - 0.1, FALL1 = w1("vo01", 4) - 0.1, FALL2 = w1("vo01", 5) - 0.1;
  const waves = (y, x0, x1, t, c = "rgba(63,176,240,.74)", y1 = y) => { const n = Math.ceil((x1 - x0) / 24), dx = (x1 - x0) / n, f = (x) => y + 7 * Math.sin(x / 46 + t * 5) + 4 * Math.sin(x / 21 - t * 7); g.beginPath(); g.moveTo(x0, y1); for (let i = 0; i <= n; i++) g.lineTo(x0 + i * dx, f(x0 + i * dx)); g.lineTo(x1, y1); g.closePath(); fill(c); g.beginPath(); for (let i = 0; i <= n; i++) g.lineTo(x0 + i * dx, f(x0 + i * dx)); g.lineWidth = 9; g.strokeStyle = "#D9F3FF"; g.lineCap = "butt"; g.stroke(); };
  const fallw = (x, y0, y1, t, a, w = 58) => { const k = pr(t, a, 0.22, E.in); if (k <= 0) return; const y = lerp(y0, y1, k); rect(x - w / 2, y0, w, y - y0, "rgba(63,176,240,.85)", 10); for (let i = 0; i < 6; i++) { const q = mod(t * 2.6 + i / 6, 1); rect(x - w / 2 + 6 + (i * 17) % (w - 14), y0 + q * (y - y0 - 40), 7, 38, "#D9F3FF", 4); } if (k >= 1) for (let i = 0; i < 5; i++) { const q = mod(t * 2.2 + i / 5, 1); circ(x + (i - 2) * 26 * (0.5 + q), y1 - 34 * Math.sin(Math.PI * q), 9 * (1 - q), "#D9F3FF"); } };
  const hammer = (x, y, r, s = 1) => at2(x, y, () => { rect(-9, -132, 18, 150, "#C98E4C", 8); rect(-58, -168, 92, 50, "#5E6796", 9); rect(-58, -168, 92, 16, "#8E9ACB", 8); poly([[34, -164], [68, -140], [34, -124]], "#5E6796"); }, { r, s });
  function three(u) {
    rect(-300, -300, 1700, 2600, "#3A2A86"); circ(890, 250, 330, "#4533A0"); circ(890, 250, 210, "#5341B5"); for (let i = 0; i < 12; i++) circ(40 + rnd(i) * 1000, 40 + rnd(i + 9) * 420, 3 + 2 * rnd(i + 3), "#B9A9FF");
    rect(20, 470, 1040, 1700, "#1E1450", 10); rect(-10, 462, 1100, 36, "#5A46A8", 8);
    rect(50, 498, 980, HA - 498, "#D9566A"); for (let i = 0; i < 11; i++) rect(70 + i * 90, 498, 40, HA - 498, "#E26A79"); rect(50, HB - 488, 980, 488, "#2D8F9E"); for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) circ(120 + i * 160 + (j % 2) * 80, HB - 420 + j * 130, 15, "#3AA3B1"); rect(50, HC - 404, 980, 404, "#6C4AB8"); for (let i = 0; i < 11; i++) rect(50 + i * 92, HC - 404, 10, 404, "#7A58C6");
    const lA = 88 * pr(u, BUST + 0.05, 1.5), lB = 128 * pr(u, FALL1 + 0.2, 1.5), lC = 120 * pr(u, FALL2 + 0.2, 1.4), hx = 470, hy = 652, bust = u > BUST, bob = 7 * Math.sin(u * 4);
    // downstairs: a goose sleeps, then rows. Below: somebody has an umbrella
    rect(850, HB - 420, 130, 190, C.ink, 8); rect(860, HB - 410, 110, 170, "#FFE08A", 5); circ(935, HB - 350, 24, C.cream);
    const by = HB - lB * 0.86 + (lB > 10 ? bob : 0), up = pr(u, FALL1 + 0.28, 0.3, E.back); at2(196, by, () => { rect(-126, -70, 20, 74, "#8A4B2B", 6); rect(118, -50, 18, 54, "#8A4B2B", 6); rect(-116, -44, 240, 40, C.cream, 12); if (up < 0.5) { bird("goose", -30, 2, { t: u, s: 1.02, legs: false, lid: 1, look: [0, 0], open: 0.1, air: 1, w: 1.4 }); rect(-90, -66, 216, 60, C.yel, 18); rect(-90, -66, 216, 16, C.yelL, 9); } else { bird("goose", -10, -18, { t: u, s: 1.2, f: 1, legs: false, look: [0.6, -0.4], shock: 0.5 * hit(u, FALL1 + 0.4, 2), open: 0.6, air: 1 + 20 * hit(u, FALL1 + 0.3, 0.6), w: 0.3 + 0.5 * Math.sin(u * 9) }); const a = 0.5 * Math.sin(u * 9); line([[40 + 40 * a, -110], [110 - 60 * a, 40]], "#C98E4C", 13); ell(112 - 62 * a, 46, 16, 28, C.cream); rect(-90, -40, 216, 36, C.yel, 14); } }, { r: 0.03 * Math.sin(u * 3) * (lB > 10 ? 1 : 0) });
    if (up < 0.5) [0, 1].forEach((i) => { const q = mod(u * 0.5 + i / 2, 1); at2(260 + q * 40, HB - 210 - q * 70, () => text("z", 0, 0, 44, C.cream), { a: Math.sin(q * Math.PI) }); });
    at2(900, HB - lB + 6 + bob, () => { if (lB < 12) return; ell(0, -20, 40, 26, C.yel); circ(26, -56, 24, C.yel); poly([[46, -58], [72, -50], [46, -44]], C.bill); circ(32, -60, 5, C.ink); }, { r: 0.1 * Math.sin(u * 5) });
    rect(250, HC - 96, 210, 16, "#C98E4C", 6); [270, 440].forEach((x) => rect(x - 7, HC - 82, 14, 82, "#8A4B2B")); const um = pr(u, FALL2 + 0.16, 0.24, E.back), kx = 740, ky = HC - lC * 0.5; bird("king", kx, ky, { t: u, s: 1.55, f: -1, look: um > 0.5 ? [0.3, -0.8] : [0.8, 0.3], shock: 0.8 * hit(u, FALL2 + 0.1, 1.2), open: 0.2, w: um > 0 ? -1.2 : 1.8, air: lC > 10 ? 1 : 0 });
    if (um > 0) at2(kx, ky - 232, () => { line([[0, 0], [0, 126]], C.cream, 8); g.beginPath(); g.moveTo(-122, 14); g.quadraticCurveTo(-104, -84, 0, -88); g.quadraticCurveTo(104, -84, 122, 14); for (let i = 0; i < 4; i++) g.quadraticCurveTo(91 - i * 61, -12, 61 - i * 61, 14); g.closePath(); fill(C.coral); poly([[-30, 0], [0, -86], [30, 0]], C.coralL); }, { sx: um });
    const fishy = lC > 60 ? pr(u, FALL2 + 0.75, 0.4) : 0, fx = lerp(355, 480 + 60 * Math.sin(u * 1.6), fishy), fy = lerp(HC - 146, HC - 56, fishy) - 90 * Math.sin(Math.PI * fishy); ell(355, HC - 140, 58, 50, "rgba(217,243,255,.5)"); rect(318, HC - 194, 74, 14, "#D9F3FF", 6); at2(fx, fy, () => { ell(0, 0, 25, 16, C.bill); poly([[-20, 0], [-44, -15], [-44, 15]], C.billS); circ(11, -4, 4, C.ink); }, { f: 1, r: 0.2 * Math.sin(u * 8) });
    fallw(330, HA + 30, HB - lB, u, FALL1); fallw(kx, HB + 30, um > 0.5 ? ky - 312 : HC - lC, u, FALL2); if (um > 0.5) [-1, 1].forEach((q) => fallw(kx + q * 128, ky - 214, HC - lC, u, FALL2 + 0.3, 24));
    if (lB > 4) waves(HB - lB, 50, 1030, u, undefined, HB); if (lC > 4) waves(HC - lC, 50, 1030, u + 2, undefined, HC);
    rect(20, HA, 1040, 32, "#1E1450"); rect(20, HB, 1040, 32, "#1E1450"); rect(20, HC, 1040, 400, "#160E3E"); [[330, HA, FALL1], [kx, HB, FALL2]].forEach(([x, y, a]) => { if (u > a - 0.1) { rect(x - 30, y - 2, 60, 36, "rgba(63,176,240,.95)"); [-1, 1].forEach((q) => line([[x + 32 * q, y + 3], [x + 54 * q, y + 14], [x + 82 * q, y + 8]], "#5A46A8", 5)); } });
    // upstairs: the hit, the drop, the jet
    hang(0, u); line([[190, 500], [190, 524]], C.ink, 5);
    if (u > -0.02) { const c = pr(u, 0, 0.12); [0.3, 1.1, 2.2, 3.4, 4.3, 5.4].forEach((a, i) => line([[hx, hy], [hx + Math.cos(a) * 34 * c, hy + Math.sin(a) * 34 * c], [hx + Math.cos(a + 0.35) * (62 + 14 * (i % 2)) * c, hy + Math.sin(a + 0.35) * (62 + 14 * (i % 2)) * c]], "#7E2140", 6)); }
    const push = pr(u, BUST + 0.04, 0.4), ox = lerp(742, 902, push), wind = u < -0.36 ? 0.1 * Math.sin(u * 4.2) : -0.35 * pr(u, -0.36, 0.22, E.io), hitk = pr(u, -0.1, 0.1, E.in), ang = u < 0 ? lerp(0.72 - wind, -0.62, hitk) : lerp(-0.62, 0.9, pr(u, 0.22, 0.3)), swim = lA > 8;
    if (!bust) { nail(hx, hy + 2, u, { s: 0.52, r: 0.46, sh: 0, shock: u < 0 ? 0.75 + 0.25 * Math.sin(u * 9) : hit(u, 0, 0.8), look: [0.9, -0.4], open: u < 0 ? 0.35 : 0.8 * hit(u, 0, 0.5), sq: 0.2 * hit(u, 0, 0.2), L: [-56, -170], R: [70, -170] }); if (u > 0.3) { const q = mod((u - 0.3) * 2.6, 1); drop(hx + 4, hy + 16 + 200 * q * q, 1.1 * (1 - q * 0.4)); } }
    const oy = HA + 2 - (swim ? lA * 0.62 - bob : 0); who("hornbill", ox, oy, { t: u, s: 1.42, f: -1, legs: !swim, air: swim ? 1 : 0, look: [0.8, bust ? 0.1 : -0.2], shock: bust ? 0.9 : hit(u, 0.42, 0.7) * 0.6, open: bust ? 0.7 : 0.1, w: bust ? -1.7 + 0.5 * Math.sin(u * 24) : -0.55 - 0.2 * ang, rot: bust ? 0.2 * push * (1 - pr(u, BUST + 0.6, 0.5)) : 0.06 * hit(u, 0, 0.3) }, band(C.mint));
    if (!bust) hammer(652, 742, ang, 1); else at2(lerp(652, 610, pr(u, BUST, 0.5)), HA - 62 - lA * 0.7 + (lA > 8 ? bob : 0), () => hammer(0, 0, 1.45, 0.9));
    if (bust) { // the jet and the nail that comes with it
      const k = pr(u, BUST, 0.12, E.in), q = (u - BUST) / 0.7, wob = 9 * Math.sin(u * 30), end = lerp(hx + 40, ox - 70, k); g.beginPath(); g.moveTo(hx - 6, hy - 22); g.quadraticCurveTo(hx + 170, hy - 74 + wob, end, 700); g.lineTo(end + 6, 770); g.quadraticCurveTo(hx + 150, hy + 4 + wob, hx - 6, hy + 20); g.closePath(); fill("#5CC4F5"); g.beginPath(); g.moveTo(hx, hy - 6); g.quadraticCurveTo(hx + 165, hy - 40 + wob, end, 730); g.lineWidth = 13; g.strokeStyle = "#D9F3FF"; g.stroke(); circ(hx, hy, 32, "#7E2140"); circ(hx, hy, 21, "#5CC4F5"); for (let i = 0; i < 8; i++) { const z = mod(u * 2.4 + i / 8, 1); circ(end - 10 - 130 * z * rnd(i), 730 - 150 * Math.sin(Math.PI * z) * (0.4 + rnd(i + 5)), 12 * (1 - z), "#D9F3FF"); }
      if (q < 1) nail(hx + 560 * q, 560 - 260 * q + 300 * q * q, u, { s: 0.55, r: 11 * q, sh: 0, shock: 1, open: 1, L: [-60, -190], R: [66, -190] }); else { const z = pr(u, BUST + 0.7, 0.3, E.back); nail(596, HA - lA * 0.72 + bob - 14, u, { s: 0.5 * z, sh: 0, joy: 0, look: [-0.7, 0.2], L: [-60, -80], R: [50, -190 + 10 * Math.sin(u * 9)] }); } }
    if (lA > 4) waves(HA - lA, 50, 1030, u + 1, undefined, HA); burst(hx, hy, 92, u, 0, "#FFFBE6", 12); burst(hx, hy, 80, u, BUST, "#D9F3FF", 12);
  }
  // ---------- 1: behind the paint, and the 30 centimetres. One centimetre is 13.4 pixels here, for the ruler and the red zone ----------
  const PEEL = w1("vo02", 2) - 0.04, PIPES = w1("vo02", 3) - 0.02, WIRE = w1("vo02", 5) - 0.04, HIDE = w1("vo02", 7) - 0.04, LAW = w1("vo03", 2) - 0.02, GO = w1("vo03", 3) - 0.1, STOP = w1("vo03", 5) - 0.02, AWAY = w1("vo03", 9) + 0.02, PX = 700, CX = 880, CM = 13.4, ZONE = 30 * CM, ZL = PX - 48 - ZONE;
  function behind(t) {
    const paint = (x0) => { rect(x0, -300, 1500 - x0, 2600, "#B43678"); for (let i = 0; i < 14; i++) rect(-40 + i * 96, -300, 34, 2600, "#C24688"); };
    bricks("#241A57", "#33277A", -20, 1960); const wake = t > PIPES ? 1 : 0, hush = pr(t, HIDE, 0.25, E.back), see = t > GO ? 1 : 0, nx = t < GO ? 240 : t < STOP ? lerp(240, 560, pr(t, GO, STOP - GO, E.lin)) : lerp(560, 156, pr(t, STOP, 0.5, E.out));
    // the red zone: 30 cm to both sides of the pipe and of the wires
    const zk = pr(t, LAW, 0.4, E.back); if (zk > 0) clip(() => { g.beginPath(); g.rect(lerp(PX, ZL, zk), -40, lerp(0, CX + 38 + ZONE - ZL, zk), 2040); }, () => { rect(-100, -40, 1500, 2040, "rgba(255,94,91,.34)"); g.save(); g.globalAlpha *= 0.16 + 0.12 * Math.sin(t * 9); for (let i = -4; i < 22; i++) poly([[i * 110, 2000], [i * 110 + 46, 2000], [i * 110 + 846, -40], [i * 110 + 800, -40]], C.coral); g.restore(); rect(ZL - 6, -40, 12, 2040, C.coral); });
    tube(60, 1240, 2000, 64, PL, PLL, PLD, [1420]); rect(28, 1210, 320, 64, PL, 30); rect(40, 1222, 290, 11, PLL, 5); tube(300, 1210, 2000, 64, PL, PLL, PLD, [1600]);
    tube(PX, -40, 2000, 96, CU, CUL, CUD, [500, 1010]);
    // a window in the pipe: the water is waiting for its turn
    rect(PX - 56, 1330, 112, 420, CUD, 26); rect(PX - 40, 1346, 80, 388, "#2C8FD0", 20); [0, 1, 2, 3].forEach((i) => { const h = 8 * Math.abs(Math.sin(t * 5 + i)); at2(PX, 1410 + i * 90 - h, () => { g.beginPath(); g.moveTo(0, -44); g.quadraticCurveTo(36, 6, 0, 32); g.quadraticCurveTo(-36, 6, 0, -44); fill("#BFEAFF"); g.beginPath(); g.ellipse(0, 14, 29, 10, 0, 0, TAU); g.lineWidth = 10; g.strokeStyle = [C.coral, C.yel, C.mint, "#FF9CC8"][i]; g.stroke(); [-8, 9].forEach((q) => circ(q, -8, 5, C.ink)); }); });
    tube(CX, 830, 2000, 60, "#5A6BA8", "#8EA0DA", "#3F4E86", [1040, 1500]); wires(CX, 826, t, clamp((t - WIRE + 0.1) / 0.3) * (1 - 0.55 * hush * (1 - see)), { look: see ? [-0.9, 0.2] : hush > 0 ? [-0.7, 0.4] : [0, 0], shock: see && t < STOP + 0.3 ? 0.8 : 0 });
    const fy = 660; pface(PX, fy, 1.12, t, { lid: wake ? 0 : 1, shock: hit(t, PIPES, 1) + (see && t < STOP ? 0.8 : 0), look: see ? [-1, 0.2] : [-0.8, 0.3], open: see && t < STOP ? 0.5 : 0, joy: t > STOP + 0.4 && t < AWAY + 2 ? 1 : 0 });
    if (hush > 0 && !see) { line([[PX + 70, 800], [PX + 60, 742], [PX + 6, 716]], CUD, 16); line([[PX + 6, 722], [PX + 5, 694]], C.cream, 17); circ(PX + 6, 724, 17, C.cream); }
    say("SHH!", PX - 190, 560, 56, hush * (1 - pr(t, fin("vo02") + 0.36, 0.12)), { tx: 1, fg: C.violet });
    const sh = g.createLinearGradient(0, 200, 0, 560); sh.addColorStop(0, "rgba(20,10,60,.78)"); sh.addColorStop(0.75, "rgba(20,10,60,.7)"); sh.addColorStop(1, "rgba(20,10,60,0)"); g.fillStyle = sh; g.fillRect(-200, -200, 1500, 760); // so that the title can be read on the pipe
    // the paint comes off like a blind
    const pk = pr(t, PEEL, 0.62, E.io), ex = lerp(1180, 100, pk), rr = 60 * clamp(pk * 5) * (1 - 0.35 * pk); if (pk < 1 || ex > 0) { clip(() => { g.beginPath(); g.rect(-300, -300, ex + 300, 2600); }, () => paint(-300)); if (pk > 0) { const q = g.createLinearGradient(ex - rr, 0, ex + rr, 0); q.addColorStop(0, "#8E2459"); q.addColorStop(0.35, "#FFF3D0"); q.addColorStop(0.7, "#F3D9A0"); q.addColorStop(1, "#B98A3E"); rect(ex + rr, -300, 26, 2600, "rgba(8,4,30,.35)"); g.fillStyle = q; g.fillRect(ex - rr, -300, 2 * rr, 2600); } }
    // the shelf, the ruler, the captain
    rect(-300, 960, 1700, 26, "#C98E4C"); rect(-300, 960, 1700, 8, "#F0C080"); rect(-300, 986, 1700, 12, "rgba(8,4,30,.35)");
    const out = pr(t, STOP - 0.02, 0.3, E.out), len = ZONE * clamp(out), shown = pr(t, STOP + 0.12, w1("vo03", 8) - STOP - 0.1, E.lin); if (out > 0) { const x0 = PX - 48 - len; rect(x0, 836, len, 92, "rgba(8,4,30,.3)", 8); rect(x0, 826, len, 92, C.yel, 8); rect(x0, 826, len, 14, C.yelL, 6); clip(() => { g.beginPath(); g.rect(x0, 826, len, 92); }, () => { for (let i = 0; i <= 30; i++) { const x = PX - 48 - i * CM; line([[x, 918], [x, i % 10 === 0 ? 878 : i % 5 === 0 ? 892 : 903]], C.ink, i % 5 === 0 ? 5 : 3); } }); [10, 20].forEach((n) => { if (shown * 30 >= n - 0.5) text(String(n), PX - 48 - n * CM, 872, 32, C.ink); });
      if (out > 0.9) { const e = { look: [-1, 0], shock: 0, lid: 0.25, blink: blinkAt(t, 1) }; [-15, 15].forEach((q) => eye(PX - 48 - 15 * CM + q, 858, 14, e, C.yelS)); [-1, 1].forEach((q) => line([[PX - 48 - 15 * CM + 30 * q, 836], [PX - 48 - 15 * CM + 7 * q, 843]], C.ink, 6)); } }
    const k30 = pr(t, w1("vo03", 7) - 0.02, 0.25, E.back); tag("30 CM", PX - 48 - ZONE / 2, 772, 58, C.coral, "#FFF", { s: k30 * (1 + 0.06 * hit(t, AWAY, 0.4)) });
    const run = t > GO && t < STOP, hopk = t > STOP + 0.45 ? pogo(t, 14, 1.6) : run ? pogo(t - GO, 70, 3.4) : t < PEEL ? pogo(t, 18, 1.4) : { air: 0, sq: 0 }, shove = clamp((t - STOP) / 0.5), jump = pr(t, AWAY - 0.14, 0.16, E.out), stuck = t > AWAY;
    if (!stuck) nail(nx, 962, t, { s: 0.98, ...hopk, air: shove > 0 && shove < 1 ? 80 * Math.sin(Math.PI * shove) : jump > 0 ? 170 * jump : hopk.air, r: run ? 0.16 : shove > 0 && shove < 1 ? -0.7 * Math.sin(Math.PI * shove) : 0, look: t < PEEL ? [0.3, 0] : [0.9, -0.1], shock: t > PEEL && t < GO ? 0.75 * hit(t, PEEL + 0.1, 3) : shove > 0 && shove < 1 ? 1 : 0, joy: t < PEEL - 0.2 ? 1 : run ? 1 : 0, open: run ? 0.6 : shove > 0 && shove < 1 ? 1 : t < PEEL && t > 0 ? 0 : 0.3 * hit(t, PEEL, 3), L: run ? [-60, -170] : null, R: run ? [80, -150] : t < PEEL ? [66, -170 + 14 * Math.sin(t * 9)] : t > STOP + 0.6 ? [44, -196] : null });
    burst(ZL + 20, 870, 70, t, STOP + 0.1, "#FFFBE6", 10);
    // a safe spot: he does what a nail is for
    if (stuck) { const d = pr(t, AWAY, 0.24, E.back); nail(156, 676, t, { s: 0.6, r: 0.62, sh: 0, joy: 1, sq: 0.25 * hit(t, AWAY, 0.25), L: [-56, -170], R: [66, -176] }); hang(1, t, { cord: 26, y: 40 * (1 - d) }); [0.4, 1.7, 3, 4.4].forEach((a) => line([[156 + 10 * Math.cos(a), 676 + 10 * Math.sin(a)], [156 + 32 * Math.cos(a), 676 + 32 * Math.sin(a)]], "#120B38", 5)); burst(156, 676, 60, t, AWAY, "#FFFBE6", 10); }
  }
  // ---------- 2: the living room is a beach. Step one ----------
  const KNOCK = w1("vo04", 4) - 0.04, NOB = w1("vo04", 9) - 0.02, STEP1 = w1("vo05", 1) - 0.04, SWEEP = w1("vo05", 3), BEEP = w1("vo05", 6) - 0.02, XM = w1("vo05", 9) - 0.02, PLAS = w1("vo06", 1), DUD = w1("vo06", 4) - 0.02, MX = 600, PXX = 752;
  const downstairs = (wall, wallS, fn) => { rect(-300, FL, 1700, 70, SLAB); rect(-300, FL, 1700, 9, "#5A46A8"); rect(-300, FL + 70, 1700, 740, wall); rect(-300, 1736, 1700, 44, wallS); fn(); rect(-300, 1780, 1700, 60, SLAB); rect(-300, 1840, 1700, 700, "#140C3A"); };
  const ring = (x, y, s, c = C.coral) => at2(x, y, () => { g.beginPath(); g.ellipse(0, 0, 74, 26, 0, 0, TAU); g.lineWidth = 34; g.strokeStyle = "#FFF"; g.stroke(); g.setLineDash([42, 38]); g.strokeStyle = c; g.lineCap = "butt"; g.stroke(); g.setLineDash([]); }, { s });
  const snork = () => { rect(2, -118, 42, 34, "rgba(191,234,255,.85)", 10); g.lineWidth = 6; g.strokeStyle = C.coral; box(2, -118, 42, 34, 10); g.stroke(); line([[-16, -84], [-20, -168]], C.coral, 10); };
  function beach(t) {
    rect(-300, -300, 1700, 1300, "#1F9DAF"); for (let i = 0; i < 15; i++) rect(-60 + i * 84, -300, 38, 1300, "#25A9BA"); rect(-300, 900, 1700, 60, "#F2C879"); for (let i = 0; i < 26; i++) circ(-40 + i * 46, 922 + 24 * rnd(i), 3 + 2 * rnd(i + 2), "#D9A653");
    // whoever is behind the paper: two pipes, seen through the plate of the detector only
    const X = t < STEP1 ? 0 : t < PLAS ? lerp(lerp(480, 740, 0.5 + 0.5 * Math.sin((t - STEP1) * 4.2 - 1.2)), MX, pr(t, BEEP - 0.34, 0.34, E.io)) : lerp(MX, PXX, pr(t, PLAS, 0.4, E.io)), Y = 648 + (t < BEEP - 0.3 ? 26 * Math.sin(t * 6) : 0), R = 100 * pr(t, STEP1 + 0.12, 0.25, E.back), on = t > BEEP && t < PLAS + 0.1, near = t < PLAS ? clamp(1 - Math.abs(X - MX) / 170) : 0;
    hang(2, t); const xk = t < PLAS ? pr(t, XM, 0.16) : 0;
    if (R > 0) { at2(X, Y + 8, () => circ(0, 0, R + 16, "rgba(8,40,60,.3)")); circ(X, Y, R + 15, "#4E578F"); circ(X, Y, R + 15 - 6, on ? C.coral : "#8E9ACB"); clip(() => { g.beginPath(); g.arc(X, Y, R, 0, TAU); }, () => { bricks("#241A57", "#33277A", 440, 900); tube(MX, 400, 960, 92, CU, CUL, CUD, [560]); pface(MX, 616, 0.86, t, { look: [-0.3, -0.2], shock: on ? 1 : 0, open: on ? 0.8 : 0, lid: 0 }); tube(PXX, 400, 960, 92, PL, PLL, PLD, [548]); pface(PXX, 648, 1, t, { cool: 1, whistle: t < DUD ? 1 : 0, open: t >= DUD ? 0.35 : 0, c: PLD }); }); g.beginPath(); g.arc(X - R * 0.36, Y - R * 0.4, R * 0.34, 3.4, 4.9); g.lineWidth = 9; g.strokeStyle = "rgba(255,255,255,.5)"; g.lineCap = "round"; g.stroke(); }
    if (on) [0, 1, 2].forEach((i) => { const q = mod((t - BEEP) * 1.9 + i / 3, 1); g.save(); g.globalAlpha *= 1 - q; g.beginPath(); g.arc(X, Y, R + 20 + 70 * q, 0, TAU); g.lineWidth = 11 * (1 - q); g.strokeStyle = C.yel; g.stroke(); g.restore(); });
    if (xk > 0) at2(MX, 704, () => { line([[-27, -27], [-27 + 54 * xk, -27 + 54 * xk]], "#FFF", 31); const q = pr(t, XM + 0.12, 0.14); if (q > 0) line([[27, -27], [27 - 54 * q, -27 + 54 * q]], "#FFF", 31); line([[-27, -27], [-27 + 54 * xk, -27 + 54 * xk]], C.coral, 19); if (q > 0) line([[27, -27], [27 - 54 * q, -27 + 54 * q]], C.coral, 19); });
    // the owner is on holiday, in his own living room
    const lift = t > BEEP - 0.5 && t < PLAS ? pr(t, BEEP - 0.5, 0.2) : 0; g.save(); g.translate(26, 0); line([[1040, 560], [1040, 950]], C.cream, 12); g.beginPath(); g.moveTo(890, 580); g.quadraticCurveTo(920, 486, 1040, 480); g.quadraticCurveTo(1160, 486, 1190, 580); g.closePath(); fill(C.coral); poly([[985, 580], [1040, 481], [1095, 580]], C.cream);
    poly([[868, 946], [884, 946], [1010, 800], [996, 790]], "#8A4B2B"); poly([[1000, 946], [984, 946], [900, 866], [912, 856]], "#8A4B2B"); poly([[862, 868], [956, 884], [1064, 738], [1036, 724], [940, 846], [866, 836]], C.yel);
    who("hornbill", 946, 898, { t, s: 1.04, f: -1, legs: false, air: 1, rot: 0.42, look: [0.8, -0.3], w: 1.1 - 1.5 * lift, open: lift ? 0.4 : 0.05 }, () => shades(-26 * lift)()); at2(850, 812 + 4 * Math.sin(t * 2), () => { poly([[-24, -36], [24, -36], [17, 26], [-17, 26]], C.mint); line([[6, -30], [20, -72]], C.coral, 7); circ(-22, -38, 13, C.yel); }); g.restore();
    // the contractor: ear on the wall, then the machine
    const gx = t < STEP1 ? 380 : X - 262, kn = t > KNOCK && t < KNOCK + 0.75 ? Math.max(0, Math.sin((t - KNOCK) * 25)) : 0, lean = t < STEP1 ? pr(t, DIVE[1] + 0.5, 0.3) : 0, sad = t > DUD - 0.25;
    if (t < STEP1) { if (kn > 0.3) burst(562, 770, 34, KNOCK + 0.06 + mod(t - KNOCK, 0.25), KNOCK + 0.05, C.cream, 7); }
    who("goose", gx, FL - 6, { t, s: 1.52, look: t < STEP1 ? [0.9, 0.2] : [0.9, sad ? 0.6 : -0.3], rot: 0.16 * lean, w: t < STEP1 ? -0.35 - 0.35 * kn : -0.42, open: t > KNOCK - 0.4 && t < KNOCK + 0.2 ? 0.7 : on ? 0.7 : 0.05, shock: Math.max(hit(t, BEEP, 1.4), hit(t, NOB + 0.1, 0.6)), air: on && t < BEEP + 0.8 ? 1 + 26 * Math.abs(Math.sin((t - BEEP) * 9)) : 0, lid: sad ? 0.3 : 0 }, () => { hard(); if (t > STEP1) { g.beginPath(); g.arc(30, -196, 46, Math.PI * 1.02, -0.06); g.lineWidth = 9; g.strokeStyle = C.ink; g.stroke(); ell(-10, -182, 13, 22, C.coral); } });
    if (R > 5) { line([[gx + 92, 852], [X - R * 0.6, Y + R * 0.72]], "#4E578F", 17); line([[gx + 92, 852], [X - R * 0.6, Y + R * 0.72]], "#8E9ACB", 7); at2(gx + 96, 846, () => { rect(-34, -30, 68, 56, C.ink, 10); for (let i = 0; i < 4; i++) rect(-25 + i * 13, 12 - 8 - i * 7, 9, 10 + i * 7, (on ? 1 : near) * 4 > i ? [C.mint, C.yel, C.yelS, C.coral][i] : "#4E578F", 2); }, { r: -0.2 }); }
    say("HELLO?", 696, 566, 50, t < STEP1 ? pr(t, KNOCK - 0.34, 0.2, E.back) * (1 - pr(t, NOB - 0.1, 0.1)) : 0, { tx: -1, fg: C.violet }); const nb = pr(t, NOB, 0.2, E.back) * (1 - pr(t, STEP1 - 0.06, 0.1)); if (nb > 0) { [-24, 24].forEach((q) => { circ(MX + q, 760, 25, "#157E8E"); circ(MX + q, 760, 18, "#FFF"); circ(MX + q - 6, 757, 9, C.ink); }); say("NOBODY HERE!", 752, 618, 46, nb, { tip: [-104, 104], bg: CUL, fg: C.ink }); }
    say("BEEP!", X + 176, Y - 118, 58, on ? pr(t, BEEP, 0.16, E.back) * (1 + 0.08 * Math.sin(t * 26)) : 0, { tx: -1, bg: C.yel, fg: C.ink }); const dots = t > PLAS + 0.4 && t < DUD ? pr(t, PLAS + 0.42, 0.15, E.back) : 0; say(". . .", X - 186, Y - 104, 60, dots, { tx: 1, fg: C.violet }); say("NOT METAL!", 652, 520, 50, pr(t, DUD, 0.2, E.back), { tx: 1, bg: "#FFF", fg: C.navy });
    // the home below has learned something
    downstairs("#7A3B8E", "#5C2A6E", () => {
      rect(140, 1330, 190, 150, "#5C2A6E", 8); rect(150, 1340, 170, 130, C.yelL, 5); at2(235, 1440, () => { ell(0, 0, 40, 26, "#5CC4F5"); text("!", 0, -34, 70, C.coral); }); rect(740, 1560, 250, 176, C.coralS, 26); rect(720, 1640, 290, 96, C.coral, 26);
      const alarm = Math.max(hit(t, KNOCK, 1.6), hit(t, BEEP, 1.6)); who("king", 545, 1738, { t, s: 2.1, look: [0.2, -0.9], shock: 0.3 + 0.6 * alarm, w: -1.3 + 0.1 * Math.sin(t * 6), air: 60 * alarm * Math.abs(Math.sin(t * 11)) + 1, open: 0.2 + 0.5 * alarm }, () => { ring(2, -46, 0.72); snork(); }); at2(700, 1500 - 40 * alarm, () => { poly([[-52, -40], [52, -40], [38, 48], [-38, 48]], "#8E9ACB"); ell(0, -40, 52, 13, "#5E6796"); });
      if (alarm < 0.4) { const q = mod(t * 0.8, 1); drop(700, lerp(1034, 1450, q * q), 1); }
    });
  }
  // ---------- 3: the treasure map. The office is a ship's cabin, the treasure is the building's plans ----------
  const CHEST = w1("vo07", 3) - 0.08, ROLL = w1("vo07", 4) - 0.06, INK = w1("vo07", 5) - 0.05, MARK = w1("vo07", 7) - 0.04, OFFICE = w1("vo07", 10) - 0.04, PAPER = "#F3DDA8", PAPERS = "#D9B26C", BROWN = "#7A4420";
  const cross = (x, y, s, k, c = C.coral, w = 13) => { if (k > 0) at2(x, y, () => { line([[-s, -s], [s, s]], c, w); line([[s, -s], [-s, s]], c, w); }, { s: k }); };
  function plan(t, ink, x0) { // a floor plan as a treasure map, 360 wide and 330 high
    const p = (q, c, w, dash) => { if (dash) g.setLineDash(dash); line(q, c, w); g.setLineDash([]); };
    clip(() => { g.beginPath(); g.rect(-190, 0, 380 * ink, 340); }, () => {
      p([[-150, 40], [150, 40], [150, 290], [-150, 290], [-150, 40]], BROWN, 11); p([[-10, 40], [-10, 104]], BROWN, 8); p([[-150, 164], [-60, 164]], BROWN, 8); p([[-14, 164], [150, 164]], BROWN, 8); p([[60, 164], [60, 230]], BROWN, 8);
      p([[-112, 44], [-112, 286]], CU, 13); p([[-112, 206], [20, 206], [20, 286]], CU, 13); p([[108, 44], [108, 128], [30, 128], [30, 60]], C.mintS, 9, [2, 17]); p([[108, 128], [108, 286]], C.mintS, 9, [2, 17]);
      at2(-52, 92, () => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, r = i % 2 ? 9 : 26; i ? g.lineTo(Math.sin(a) * r, -Math.cos(a) * r) : g.moveTo(0, -r); } g.closePath(); fill(BROWN); }, { r: 0.2 * Math.sin(t * 2) });
    });
    [[-112, 124], [-112, 246], [20, 244], [108, 212]].forEach(([a, b], i) => cross(a, b, 17, pr(t, x0 + i * 0.17, 0.2, E.back), "#D8303F", 12));
  }
  function office(t) {
    rect(-300, -300, 1700, 1300, "#5B2F1E"); for (let j = 0; j < 14; j++) { rect(-300, -20 + j * 72, 1700, 6, "#47220F"); rect(-300, -14 + j * 72, 1700, 10, "#6E3B27"); } rect(-300, 486, 1700, 20, "#3B1B0C"); rect(-300, 926, 1700, 34, "#8A4B2B");
    circ(150, 626, 84, C.yelS); circ(150, 626, 66, "#7FD8FF"); clip(() => { g.beginPath(); g.arc(150, 626, 66, 0, TAU); }, () => { circ(178, 594, 17, C.yelL); [[96, 60], [124, 92], [156, 50], [184, 74]].forEach(([x, h]) => rect(x, 690 - h, 24, h, "#3F6FB5", 3)); waves(664 + 5 * Math.sin(t * 2), 70, 230, t, "#2C8FD0", 720); }); for (let i = 0; i < 6; i++) circ(150 + 75 * Math.cos(i * 1.047 + 0.5), 626 + 75 * Math.sin(i * 1.047 + 0.5), 5, "#A9631A");
    const op = pr(t, CHEST, 0.3, E.back), roll = pr(t, ROLL, 0.42, E.back), shake = t > w1("vo07", 0) - 0.1 && t < CHEST ? 7 * Math.sin(t * 60) : 0, top = lerp(876, 520, clamp(roll, 0, 1.03)), cx = 540;
    if (op > 0) { g.save(); g.globalAlpha *= 0.5 * clamp(op); poly([[380, 866], [700, 866], [930, 500], [150, 500]], "#FFE08A"); g.restore(); glow(cx, 820, 330, "#FFE08A", 0.7 * clamp(op)); }
    at2(cx + shake, 866, () => { const h = lerp(34, -92, clamp(op, 0, 1.1)); g.beginPath(); g.moveTo(-200, 0); g.lineTo(200, 0); g.lineTo(200 - 14 * op, h); g.quadraticCurveTo(0, h - 34, -200 + 14 * op, h); g.closePath(); if (op > 0.05) { fill("#8A4B2B"); line([[-190, h * 0.9], [190, h * 0.9]], C.yelS, 12); } });
    if (roll > 0.02) { // the map climbs out of the chest
      at2(cx, top, () => { rect(-184, 12, 380, 900 - top, "rgba(20,6,10,.35)"); rect(-190, 6, 380, 890 - top, PAPER); clip(() => { g.beginPath(); g.rect(-190, 0, 380, 890 - top); }, () => { [[-150, 30, 44], [160, 250, 60], [40, 320, 40]].forEach(([a, b, r]) => circ(a, b, r, "rgba(217,178,108,.45)")); plan(t, pr(t, INK, 0.7, E.io), MARK); }); rect(-204, -16, 408, 32, PAPERS, 16); rect(-204, -16, 408, 13, PAPER, 7); [-204, 204].forEach((q) => circ(q, 0, 17, "#B98A3E")); });
    }
    at2(cx + shake, 960, () => { rect(-206, -98, 412, 100, "#8A4B2B", 10); [-1, 1].forEach((q) => rect(q * 150 - 18, -98, 36, 100, C.yelS)); rect(-206, -98, 412, 20, C.yelS, 8); if (op <= 0.05) { rect(-206, -150, 412, 60, "#A5673A", [44, 44, 6, 6]); [-1, 1].forEach((q) => rect(q * 150 - 18, -148, 36, 58, C.yelS)); } rect(-26, -88, 52, 54, C.yel, 8); circ(0, -66, 9, C.ink); rect(-4, -64, 8, 20, C.ink); [[-90, 8], [84, 6]].forEach(([q]) => { if (op > 0.3) { circ(q, -104, 17, C.yel); circ(q + 24, -100, 14, C.yelL); circ(q - 22, -100, 13, C.yelS); } }); });
    [0, 1, 2, 3].forEach((i) => burst(cx + [-112, -112, 20, 108][i], top + [124, 246, 244, 212][i], 26, t, MARK + i * 0.17, C.coral, 7)); if (op > 0.5) for (let i = 0; i < 7; i++) { const q = mod(t * 0.8 + i / 7, 1); at2(330 + 420 * rnd(i + 4), 850 - 330 * q, () => poly([[0, -11], [3, -3], [11, 0], [3, 3], [0, 11], [-3, 3], [-11, 0], [-3, -3]], "#FFF6C8"), { s: Math.sin(q * Math.PI) * 1.2 }); }
    hang(3, t); // the picture over the counter
    // the owner, the captain, and the office
    const awe = t > CHEST ? 1 : 0; who("hornbill", 142, FL + 2, { t, s: 1.42, look: [0.9, awe ? -0.3 : 0.5], shock: 0.8 * hit(t, CHEST, 2) + 0.5 * hit(t, MARK, 1), open: awe ? 0.5 * hit(t, CHEST, 2.6) : 0.05, w: awe ? -0.9 * hit(t, CHEST, 1.6) + 1.2 : 1.7, sq: 0.12 * hit(t, CHEST, 0.4) }, band(C.coral));
    const k = pr(t, OFFICE, 0.3, E.back), hop = 34 * Math.abs(Math.sin((t - OFFICE) * 8)) * (t > OFFICE ? Math.exp(-(t - OFFICE) * 1.4) : 0); who("king", 1000, FL + 12, { t, s: 1.62, f: -1, look: [0.8, 0.1], open: t > OFFICE ? 0.5 * Math.abs(Math.sin(t * 14)) : 0.05, w: t > OFFICE ? -1.2 + 0.2 * Math.sin(t * 10) : 1.6, air: 1 + hop, shock: 0.2 }, () => at2(-10, 78, guard, { s: 0.94 }));
    at2(960, 850, () => { rect(-150, 0, 320, 112, "#7A3D1F"); rect(-162, -16, 340, 26, C.yelS, 8); rect(-162, -16, 340, 9, C.yelL, 5); at2(4, 60, () => { rect(-118, -34, 236, 74, C.cream, 10); text("OFFICE", 0, 20, 50, C.coralS); }, { s: 1 + 0.22 * hit(t, OFFICE + 0.5, 0.4) }); });
    nail(748, 862, t, { s: 0.52, ...pogo(t, t > MARK ? 40 : 12, 1.9), look: [-0.9, -0.1], joy: t > OFFICE ? 1 : 0, shock: 0.6 * hit(t, CHEST, 1.5), L: t > MARK ? [-66, -190 + 8 * Math.sin(t * 9)] : [-60, -80], R: [56, -84] });
    // below deck: the archive
    downstairs("#3E1F5C", "#2C1444", () => {
      rect(90, 1290, 560, 446, "#7A4420", 10); for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { const x = 102 + i * 109, y = 1302 + j * 107; rect(x, y, 100, 98, "#4A2512", 6); [[-22, 74], [22, 74], [0, 40]].forEach(([a, b], n) => { if ((i * 3 + j * 5 + n) % 7 === 3) return; circ(x + 50 + a, y + b, 20, PAPERS); circ(x + 50 + a, y + b, 13, PAPER); circ(x + 50 + a, y + b, 5, PAPERS); }); }
      line([[690, 1290], [760, 1738]], "#C98E4C", 13); line([[770, 1290], [840, 1738]], "#C98E4C", 13); for (let i = 1; i < 7; i++) line([[690 + i * 10, 1290 + i * 64], [770 + i * 10, 1290 + i * 64]], "#C98E4C", 11);
      who("goose", 752, 1622, { t, s: 1.36, f: -1, look: [0.9, 0.2 * Math.sin(t * 3)], w: -0.4 - 0.4 * Math.sin(t * 5), air: 1, legs: true }, hard); [0, 1].forEach((i) => { const q = mod(t * 0.62 + i / 2, 1); if (q < 0.8) at2(700 + 320 * q, 1500 - 420 * q * (0.62 - q) * 1.6 + 170 * q, () => { rect(-62, -15, 124, 30, PAPER, 8); rect(-62, 3, 124, 12, PAPERS, 6); rect(-10, -16, 20, 32, C.coral, 4); }, { r: q * 7 + i }); });
      [[880, 1716, 0], [960, 1716, 1], [1040, 1716, 2], [920, 1682, 1], [1000, 1682, 0]].forEach(([x, y, i]) => { circ(x, y, 22, PAPERS); circ(x, y, 15, PAPER); circ(x, y, 6, [C.coral, C.mint, C.yel][i]); });
    });
  }
  // ---------- 4: the pipe sends the bill ----------
  const HITP = w1("vo08", 2) - 0.02, PLUG = w1("vo08", 5) - 0.24, BILL = w1("vo08", 6) - 0.06, YOURS = w1("vo08", 9) - 0.02, HX = 560;
  function repair(t) {
    rect(-300, -300, 1700, 1300, "#23398F"); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const x = -20 + i * 150 + (j % 2) * 75, y = 470 + j * 66; poly([[x, y - 15], [x + 15, y], [x, y + 15], [x - 15, y]], "#2F48A6"); }
    rect(-300, 480, 640, 480, "#F2A6B8"); for (let i = 0; i < 5; i++) rect(330 - 14 * rnd(i), 480 + i * 96, 20 + 22 * rnd(i + 3), 92, "#F2A6B8", 10); rect(-300, 926, 1700, 34, "#1A2C73"); // half painted
    hang(4, t); const open = pr(t, HITP, 0.16, E.back), wet = open * (1 - pr(t, PLUG, 0.12)), drill = t < HITP + 0.1 ? 1 : 0, mad = t > PLUG + 0.1 ? 1 : 0;
    if (open > 0) { const hole = () => { g.beginPath(); [[-126, -120], [-40, -164], [54, -140], [128, -150], [142, -30], [116, 70], [136, 168], [20, 206], [-70, 176], [-140, 120], [-112, 10]].forEach(([a, b], i) => (i ? g.lineTo(HX + a * open, 706 + b * open) : g.moveTo(HX + a * open, 706 + b * open))); g.closePath(); }; hole(); g.lineWidth = 20; g.strokeStyle = "#DCE3F5"; g.lineJoin = "round"; g.stroke(); clip(hole, () => { bricks("#4A1C3C", "#6B2B52", 500, 960, 380); tube(HX, 480, 960, 116, CU, CUL, CUD, [574]); }); }
    else { const j = 4 * Math.sin(t * 90); [0.4, 1.5, 2.6, 3.7, 4.9].forEach((a, i) => { const k = clamp((t - DIVE[3] - DL) * 2.4); line([[484, 836], [484 + 46 * k * Math.cos(a), 836 + 46 * k * Math.sin(a)], [484 + 84 * k * Math.cos(a + 0.4), 836 + 84 * k * Math.sin(a + 0.4)]], "#14205C", 6); }); for (let i = 0; i < 6; i++) { const q = mod(t * 3 + i / 6, 1); circ(476 - 90 * q, 836 + j - 60 * q * (rnd(i) - 0.2) + 90 * q * q, 9 * (1 - q), "#DCE3F5"); } }
    if (open > 0.5) { pface(HX, 660, 1.16, t, { look: mad ? [-0.9, 0] : [-0.6, 0.2], shock: mad ? 0 : 1, open: t > BILL ? 0.7 : mad ? 0 : 0.8, mad, lid: mad ? 0.2 : 0 }); }
    for (let i = 0; i < 8; i++) { const q = (t - HITP) / 0.7; if (q > 0 && q < 1) at2(HX - 60 + (rnd(i) - 0.7) * 420 * q, 700 + (rnd(i + 5) - 0.8) * 340 * q + 460 * q * q, () => poly([[-20, -14], [16, -18], [22, 12], [-10, 18]], i % 2 ? "#DCE3F5" : "#F2A6B8"), { r: q * 6 + i, s: 0.7 + 0.6 * rnd(i) }); }
    // the owner drills, and gets a shower
    const push = pr(t, HITP + 0.05, 0.4), bx = 214 - 44 * push, jig = drill ? 5 * Math.sin(t * 95) : 0; who("hornbill", bx + jig * 0.4, FL + 2, { t, s: 1.45, look: [0.9, mad ? 0.4 : 0.1], shock: drill ? 0 : 0.9 * (1 - 0.5 * mad), lid: drill ? 0.25 : 0, open: drill ? 0.15 : 0.6, w: drill ? -0.1 : wet > 0 ? -1.8 + 0.5 * Math.sin(t * 26) : t > YOURS ? 2 : 0.9, rot: drill ? 0.06 : -0.16 * wet, sq: 0.12 * hit(t, YOURS, 0.4) }, band(C.mint));
    const machine = () => { rect(-124, -30, 112, 58, C.mint, 14); rect(-124, -30, 112, 16, "#9BF2D6", 8); rect(-100, 24, 40, 70, C.mintS, 10); rect(-14, -20, 26, 38, C.ink, 5); line([[12, 0], [82, 0]], STL, 11); [24, 44, 64].forEach((q) => line([[q, -7], [q + 10, 7]], STD, 5)); }; const dk = pr(t, HITP + 0.05, 0.5, E.lin); if (dk < 1) at2(400 - 144 * dk + jig, 836 + 86 * dk * dk - 90 * Math.sin(Math.PI * dk) + jig * 0.5, machine, { r: -2.4 * dk }); else at2(256, 922, machine, { r: -0.12 });
    if (wet > 0.05) { const w = 10 * Math.sin(t * 32), ex = lerp(HX - 70, bx + 92, pr(t, HITP, 0.12)); g.beginPath(); g.moveTo(HX - 46, 586); g.quadraticCurveTo(HX - 160, 560 + w, ex, 752); g.lineTo(ex - 8, 812); g.quadraticCurveTo(HX - 170, 640 + w, HX - 46, 586 + 42 * wet); g.closePath(); fill("#5CC4F5"); g.beginPath(); g.moveTo(HX - 50, 604); g.quadraticCurveTo(HX - 164, 596 + w, ex, 780); g.lineWidth = 11; g.strokeStyle = "#D9F3FF"; g.stroke(); for (let i = 0; i < 9; i++) { const z = mod(t * 2.5 + i / 9, 1); circ(ex + (rnd(i) - 0.55) * 190 * z, 780 - 150 * Math.sin(Math.PI * z) * rnd(i + 4) + 90 * z, 12 * (1 - z), "#D9F3FF"); } }
    const pud = 26 * pr(t, HITP + 0.2, 0.9); if (pud > 1) waves(FL - pud, -300, 1400, t, undefined, FL); if (mad) [0, 1].forEach((i) => { const u = mod(t * 1.5 + i / 2, 1); drop(bx + 70 + 40 * i, 790 + 150 * u, 0.8 * Math.sin(u * Math.PI)); });
    // the captain has a plaster with him
    const pk = pr(t, PLUG, 0.14, E.back); if (pk > 0) at2(HX - 40, 590, () => { rect(-92, -27, 184, 54, "#F6CFA6", 27); rect(-34, -27, 68, 54, "#FFE9CF"); [-10, 10].forEach((a) => [-11, 11].forEach((b) => circ(a, b, 4, "#D9A373"))); [-1, 1].forEach((q) => [-10, 10].forEach((b) => circ(q * 62, b, 4, "#D9A373"))); }, { r: -0.28, s: 0.3 + 0.7 * pk }); burst(HX - 40, 590, 100, t, PLUG, "#FFFBE6", 10);
    const fly = pr(t, PLUG - 0.34, 0.34, E.io), nx = lerp(760, 716, fly), cheer = t > YOURS ? 1 : 0; nail(nx, FL + 2, t, { s: 0.72, f: -1, air: t < PLUG - 0.34 ? 0 : t < PLUG + 0.3 ? 210 * Math.sin(Math.PI * clamp((t - PLUG + 0.34) / 0.64)) : 0, look: [-0.8, t > BILL ? 0.6 : -0.3], shock: 0.9 * hit(t, HITP, 1.8) + 0.6 * hit(t, YOURS, 1), L: fly > 0 && t < PLUG + 0.3 ? [-76, -190] : [-60, -80], R: cheer ? [40, -196] : null });
    downstairs("#1F7A6B", "#155C50", () => {
      rect(120, 1330, 210, 160, "#155C50", 8); rect(130, 1340, 190, 140, "#FFE08A", 5); at2(225, 1420, () => { rect(-34, -6, 68, 30, C.coral, 6); poly([[-46, -4], [0, -44], [46, -4]], C.coralS); }); [0, 1, 2].forEach((i) => { const q = mod(t * 1.1 + i / 3, 1); if (t > HITP + 0.4) drop(250 + i * 50, lerp(1040, 1720, q * q), 1); });
      who("king", 880, 1738, { t, s: 2.05, f: -1, look: [0.9, t > YOURS ? 0 : -0.7], shock: 0.3 + 0.6 * hit(t, BILL + 0.4, 1.4), w: t > YOURS ? -0.3 : 1.7, open: t > YOURS ? 0.4 + 0.3 * Math.sin(t * 20) : 0.05, rot: t > YOURS ? 0.05 * Math.sin(t * 16) : 0 }, () => { ring(2, -46, 0.72); snork(); }); say("NOT MINE!", 884, 1326, 50, pr(t, YOURS + 0.22, 0.2, E.back), { tip: [-8, 104], bg: "#FFF", fg: C.navy });
    });
    // the bill: out of the pipe's mouth, over the floor, down to the neighbours
    const bk = pr(t, BILL, 0.72, E.io); if (bk > 0) { const y0 = 712, y1 = lerp(740, 1672, bk), wv = (y) => 5 * Math.sin(y / 90 - t * 5); clip(() => { g.beginPath(); g.rect(-100, y0, 1300, 1400); }, () => {
      g.beginPath(); g.moveTo(HX - 84, y0 - 10); for (let y = y0; y <= y1; y += 30) g.lineTo(HX - 84 + wv(y), y); for (let y = y1; y >= y0; y -= 30) g.lineTo(HX + 84 + wv(y), y); g.closePath(); g.save(); g.translate(10, 8); fill("rgba(8,4,30,.35)"); g.restore(); fill("#FFFFFF");
      clip(() => { g.beginPath(); g.rect(HX - 90, y0, 184, y1 - y0); }, () => { [796, 1296].forEach((y) => text("BILL", HX + wv(y), y + 14, 58, C.navy)); [866, 936, 1006, 1366, 1436, 1506, 1576, 1646].forEach((y, i) => { const x = HX - 48 + wv(y); if (i % 4 === 0) { rect(x - 9, y - 24, 18, 46, CU); rect(x - 15, y - 14, 30, 12, CUD, 4); } else if (i % 4 === 1) { rect(x - 21, y - 20, 42, 40, C.coral, 4); line([[x - 21, y], [x + 21, y]], "#FFF", 4); line([[x, y - 20], [x, y]], "#FFF", 4); } else if (i % 4 === 2) { poly([[x - 20, y - 12], [x + 20, y - 12], [x + 15, y + 22], [x - 15, y + 22]], C.mintS); rect(x - 22, y - 18, 44, 9, C.mint, 4); } else { rect(x - 24, y - 4, 48, 22, C.yelS, 6); rect(x - 18, y - 20, 36, 20, C.yel, 6); } rect(x + 36, y - 9, 66 - (i % 3) * 12, 9, "#C5CBE8", 4); rect(x + 36, y + 7, 40 + (i % 2) * 18, 9, "#DDE2F5", 4); }); });
      ell(HX + wv(y1), y1, 88, 15, "#D5DAEE"); ell(HX + wv(y1), y1 - 4, 88, 12, "#FFFFFF"); });
      rect(HX - 60, 704, 120, 14, "#4A1C48", 7); }
    const sk = t > YOURS - 0.12 ? clamp((t - YOURS + 0.12) / 0.12) : 0; if (sk > 0) at2(HX, 1466, () => { rect(-196, -74, 392, 148, "#FFFFFF", 22); g.lineWidth = 13; g.strokeStyle = C.coralS; box(-182, -60, 364, 120, 14); g.stroke(); text("YOURS", 0, 37, 104, C.coralS); }, { r: -0.14, s: lerp(2.4, 1, sk * sk) * (1 + 0.05 * hit(t, YOURS, 0.3)), a: sk }); burst(HX, 1466, 230, t, YOURS, "#FFFBE6", 14);
  }
  // ---------- 5: ask first, then hang it. The hall is new, everybody is dry ----------
  const ASK = w1("vo09", 2) - 0.04, MAPS = w1("vo09", 5) - 0.06, AIM = w1("vo09", 8) - 0.12, HUNG = w1("vo09", 9) + 0.06;
  const carton = (x, y, w, h, s) => { rect(x - w / 2, y - h, w, h, "#D9A05B", 6); rect(x - w / 2, y - h, w, 16, "#EDBB7A", 5); rect(x - 13, y - h, 26, h * 0.42, "#F6E0B8"); if (s) text(s, x, y - h * 0.26, 30, "#8A5A24"); };
  function movein(t) {
    rect(-300, -300, 1700, 1300, "#1C8468"); for (let i = 0; i < 13; i++) rect(-50 + i * 98, -300, 48, 1300, "#22967A"); rect(-300, 920, 1700, 40, "#F6E7C8"); const see = pr(t, MAPS + 0.08, 0.36, E.back), danger = see * (1 - pr(t, HUNG + 0.1, 0.4)), party = t > HUNG + 0.25 ? 1 : 0, beat = Math.abs(Math.sin(t * Math.PI));
    // what the map tells: the pipe on the left, the wires on the right, and where not to nail
    if (see > 0) { [[104, 300], [976, 780]].forEach(([x, e], i) => { const lo = i ? lerp(x, 756, see) : -300, hi = i ? 1400 : lerp(x, 324, see); g.save(); g.globalAlpha *= clamp(danger); rect(lo, 480, hi - lo, 440, "rgba(255,94,91,.72)"); clip(() => { g.beginPath(); g.rect(lo, 480, hi - lo, 440); }, () => { for (let j = -2; j < 22; j++) poly([[j * 80, 920], [j * 80 + 30, 920], [j * 80 + 330, 480], [j * 80 + 300, 480]], "rgba(216,48,63,.55)"); }); rect(i ? lo : hi - 10, 480, 10, 440, "#FFF"); g.restore(); });
      clip(() => { g.beginPath(); g.roundRect(34, 700 - 200 * see, 140, 400 * see, 34); g.roundRect(866, 700 - 200 * see, 300, 400 * see, 34); }, () => { bricks("#241A57", "#33277A", 480, 920); tube(104, 470, 930, 92, CU, CUL, CUD, [522]); tube(990, 830, 930, 60, "#5A6BA8", "#8EA0DA", "#3F4E86"); wires(990, 822 - 10 * party * beat, t * (party ? 1.6 : 1), 1, { look: [-0.8, 0.2] }); pface(104, 600 - 9 * party * beat, 0.98, t, { joy: party, look: [0.8, 0.1], shock: t > AIM && !party ? 0.7 : 0 }); }); }
    // the owner arrives with a box; the captain sits on it
    const come = DIVE[4] + DL, ax = lerp(140, 232, pr(t, come + 0.05, 0.6, E.io)), put = pr(t, ASK - 0.1, 0.3, E.io), swingH = t > AIM ? (t < HUNG ? lerp(0.2, -0.75, pr(t, AIM, HUNG - AIM - 0.09, E.io)) + 1.35 * pr(t, HUNG - 0.09, 0.09, E.in) : lerp(0.6, 1.3, pr(t, HUNG + 0.1, 0.3))) : 0, bob = party ? 0.09 * beat : 0;
    carton(1006, 962, 170, 96); carton(1030, 866, 120, 74);
    if (put >= 1) carton(118, 962, 160, 108, "HOME");
    who("hornbill", ax, FL + 2, { t, s: 1.4, look: t < ASK ? [0.8, 0] : t < AIM ? [0.9, -0.1] : [0.9, -0.5], open: t > ASK && t < MAPS ? 0.5 * Math.abs(Math.sin(t * 15)) : 0.08 + 0.3 * party * beat, w: put < 1 ? -0.2 : t > AIM && t < HUNG + 0.3 ? -0.7 : party ? -1.3 + 0.7 * beat : 1.5, sq: bob, rot: party ? 0.05 * Math.sin(t * Math.PI) : 0, shock: 0.4 * hit(t, MAPS, 1) }, band(C.mint)); if (put < 1) carton(lerp(ax + 96, 118, put), lerp(890, 962, put), 160, 108, "HOME");
    if (t > AIM - 0.2 && t < HUNG + 0.5) hammer(lerp(392, 420, pr(t, AIM, 0.2)), 742, swingH - 0.1, 0.92 * pr(t, AIM - 0.2, 0.15) * (1 - pr(t, HUNG + 0.32, 0.15)));
    const mk = pr(t, MAPS, 0.3, E.back) * (1 - pr(t, AIM - 0.16, 0.16, E.in)), held = t > ASK - 0.3 && t < AIM + 0.1; who("goose", 852, FL + 2, { t, s: 1.36, f: -1, look: [0.8, -0.1], w: held ? -0.5 : party ? -1.2 + 0.7 * beat : 1.6, open: t > MAPS && t < AIM ? 0.4 : 0.05, sq: bob, rot: party ? -0.05 * Math.sin(t * Math.PI) : 0 }, guard);
    if (mk > 0) at2(545, 566, () => { rect(-184, 12, 380 * 1, 330 * mk, "rgba(8,30,24,.35)"); rect(-190, 6, 380, 330 * mk, PAPER); clip(() => { g.beginPath(); g.rect(-190, 0, 380, 330 * mk); }, () => plan(t, 1, -9)); [0, 330 * mk].forEach((y) => { rect(-204, y - 10, 408, 28, PAPERS, 14); rect(-204, y - 10, 408, 11, PAPER, 6); }); }, { s: 0.8 }); else if (held && t < MAPS) at2(738, 800, () => { rect(-80, -20, 160, 40, PAPER, 12); rect(-80, 4, 160, 16, PAPERS, 8); rect(-13, -22, 26, 44, C.coral, 5); }, { r: -0.3 });
    if (party) for (let i = 0; i < 16; i++) { const q = mod(t * 0.42 + rnd(i), 1); at2(60 + 960 * rnd(i + 7), 500 + 420 * q, () => rect(-8, -5, 16, 10, [C.yel, C.coral, C.mint, "#FF9CC8"][i % 4], 3), { r: t * 5 + i, sy: Math.sin(t * 7 + i), a: Math.sin(q * Math.PI) }); }
    // the first nail, in the right place
    const nx = 540, ny = 634, jump = pr(t, AIM - 0.02, 0.24, E.io), hung = t >= HUNG; if (!hung) { const sit = t < ASK ? lerp(ax + 96, 118, put) : 118; if (put >= 1 || t < ASK) nail(lerp(put >= 1 ? 118 : ax + 96, nx, jump), lerp(put >= 1 ? 856 : 782, ny + 4, jump), t, { s: 0.6 - 0.08 * jump, r: 0.5 * jump, sh: 0, ...(jump > 0 ? { air: 50 * Math.sin(Math.PI * jump) } : pogo(t, 20, 2)), look: [0.8, 0], joy: t < ASK ? 1 : 0, shock: 0, L: jump > 0 ? [-56, -170] : null, R: jump > 0 ? [66, -176] : [62, -186] }); else nail(lerp(ax + 96, 118, put), lerp(782, 856, put), t, { s: 0.6, sh: 0, look: [0.8, 0], sq: 0.1 }); }
    else { nail(nx, ny, t, { s: 0.52, r: 0.5, sh: 0, joy: 1, sq: 0.25 * hit(t, HUNG, 0.25), L: [-56, -170 - 14 * party * beat], R: [66, -176 - 14 * party * beat] }); const d = pr(t, HUNG + 0.02, 0.24, E.back); hang(5, t, { cord: 22, y: 46 * (1 - d) }); burst(nx, ny, 70, t, HUNG, "#FFFBE6", 12); }
    downstairs("#2F6FB0", "#24568C", () => { // dry at last
      at2(160, 1420, () => { ring(0, 0, 0.9); line([[0, -110], [0, -40]], C.cream, 5); }); rect(700, 1320, 230, 170, "#24568C", 8); rect(710, 1330, 210, 150, C.yelL, 5); circ(860, 1376, 24, C.coral); g.beginPath(); g.moveTo(710, 1480); g.lineTo(770, 1410); g.lineTo(830, 1480); g.closePath(); fill(C.mintS);
      const s = 0.06 * Math.sin(t * 1.6); [[250, 1300], [880, 1560]].forEach(([x]) => line([[x, 1300], [x, 1738]], "#8A4B2B", 20)); at2(565, 1330, () => { g.beginPath(); g.moveTo(-315, 90); g.quadraticCurveTo(0, 400, 315, 90); g.lineWidth = 9; g.strokeStyle = C.cream; g.stroke(); bird("king", -20, 254, { t, s: 1.9, legs: false, air: 1, lid: 1, look: [0, 0], w: 1.8, rot: -0.35, open: 0.12 }); g.beginPath(); g.moveTo(-250, 142); g.quadraticCurveTo(0, 220, 250, 142); g.quadraticCurveTo(0, 380, -250, 142); g.closePath(); fill(C.coral); g.beginPath(); g.moveTo(-250, 142); g.quadraticCurveTo(0, 220, 250, 142); g.lineWidth = 12; g.strokeStyle = C.coralL; g.stroke(); }, { r: s });
      [0, 1].forEach((i) => { const q = mod(t * 0.4 + i / 2, 1); at2(650 + 50 * q, 1430 - 110 * q, () => text("z", 0, 0, 58, C.cream), { a: Math.sin(q * Math.PI) }); });
    });
  }
  // ---------- the call to action (senanghomes, as a button) and the titles ----------
  function button(t) {
    const f = at("vo10", 0), n = at("vo10", 1), m = at("vo10", 2), tap = fin("vo10") + 0.04, gone = 1 - pr(t, F - 0.52, 0.2, E.in), k = pr(t, f - 0.05, 0.4, E.back) * gone, p1 = hit(t, tap, 0.35); if (k <= 0) return;
    at2(540, 331, () => { rect(-352, -62, 704, 142, "#8E2340", 44); at2(0, 12 * p1, () => { rect(-352, -74, 704, 138, C.coral, 44); rect(-328, -65, 656, 18, "rgba(255,255,255,.22)", 9); text("Follow senanghomes", 0, 20, 66, "#FFF", { sh: C.coralS }); }); }, { s: 0.88 * k * (1 + 0.04 * hit(t, n, 0.4)) });
    const q = pr(t, m - 0.05, 0.35, E.back) * gone; if (q > 0) at2(540, 426, () => text("for more information like this", 0, 12, 42, C.cream, { sh: C.ink }), { s: q });
  }
  function heads(t) {
    const fit = (s, z) => { g.font = `800 ${z}px Outfit`; return Math.min(z, (z * 800) / g.measureText(s).width); }, one = (a, b, s, size, c, sub, sc, { ss = 50, sa = a } = {}) => { if (b < 90) b -= 0.05; if (t < a - 0.05 || t >= b) return; size = fit(s, size); if (sub) ss = fit(sub, ss); const k = a <= 0 ? 1 : pr(t, a - 0.05, 0.3, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in), u = a <= 0 ? 1 : pr(t, sa - 0.05, 0.3, E.back); at2(512, 322, () => text(s, 0, 28, size, c, { sh: C.ink }), { s: k * o }); if (sub && u > 0) at2(512, 446, () => text(sub, 0, 14, ss, sc, { sh: C.ink }), { s: u * o }); };
    const w = (v, i) => at(v, i) - 0.02, A = C.cream, Y = C.yel, T1 = ["ONE NAIL CAN FLOOD", 104, A, "THREE HOMES", Y, { ss: 124 }];
    if (t > F - 0.38) return one(F - 0.33, 99, ...T1);
    one(0, DIVE[0] + 0.04, ...T1);
    one(w("vo02", 0), w("vo03", 0) - 0.1, "BEHIND YOUR PAINT", 104, A, "PIPES AND WIRES", Y, { ss: 104, sa: w("vo02", 3) });
    one(w("vo03", 0), DIVE[1] + 0.04, "KEEP EVERY NAIL", 104, A, "30 CM AWAY", Y, { ss: 124, sa: w("vo03", 7) });
    one(w("vo04", 0), w("vo05", 0) - 0.1, "HOW DO YOU FIND", 104, A, "A HIDDEN PIPE?", Y, { ss: 110, sa: w("vo04", 6) });
    one(w("vo05", 0), w("vo06", 0) - 0.1, "STEP 1", 116, A, "METAL DETECTOR", Y, { ss: 104, sa: w("vo05", 3) });
    one(w("vo06", 0), DIVE[2] + 0.04, "PLASTIC PIPES", 108, A, "DON'T BEEP", Y, { ss: 118, sa: w("vo06", 3) });
    one(w("vo07", 0), w("vo07", 5) - 0.06, "STEP 2", 116, A, "THE TREASURE MAP", Y, { ss: 100, sa: w("vo07", 3) }); one(w("vo07", 5), DIVE[3] + 0.04, "YOUR BUILDING'S PLANS", 90, A, "MANAGEMENT OFFICE", Y, { ss: 100, sa: w("vo07", 10) });
    one(w("vo08", 0), DIVE[4] + 0.04, "HIT A PIPE?", 116, A, "THE BILL IS YOURS", Y, { ss: 104, sa: w("vo08", 5) });
    one(w("vo09", 0), w("vo10", 0) - 0.1, "MOVING IN?", 116, A, "ASK FOR THE MAP", Y, { ss: 104, sa: w("vo09", 2) });
  }
  const NOTES = [
    [1.45, DIVE[0] - 0.05, ["An example. Strata homes, Peninsular Malaysia."]],
    [at("vo02", 0) - 0.05, at("vo03", 0) - 0.3, ["\u201cConcealed or embedded pipes and electrical conduits\u201d.", "Strata by-law 29(1), P.U.(A) 107/2015."]],
    [at("vo03", 0) - 0.05, DIVE[1] - 0.05, ["No hacking, drilling, nails or screws \u201cwithin", "300 mm\u201d of pipes and conduits. By-law 29(1)."]],
    [at("vo04", 0) + 0.05, at("vo06", 0) - 0.3, ["The owner must make sure that all contractors", "use a metal detector first. By-law 29(1)."]],
    [at("vo06", 0) + 0.05, DIVE[2] - 0.05, ["A metal detector finds metal only."]],
    [at("vo07", 0) + 0.05, DIVE[3] - 0.05, ["\u201cAs-built building plans and drawings\u201d, which", "contractors must check too. By-law 29(1)."]],
    [at("vo08", 0) + 0.05, DIVE[4] - 0.05, ["Damage by renovation or repair works: the owner", "\u201cshall bear all cost\u201d. Strata by-law 27(8)."]],
    [at("vo09", 0) + 0.05, at("vo10", 0) - 0.3, ["Our own tip, not a rule."]],
  ];
  function small(t) { NOTES.forEach(([a, b, ls]) => { if (t < a || t > b + 0.1) return; g.save(); g.globalAlpha *= pr(t, a, 0.25) * (1 - pr(t, b, 0.1)); rect(180, 1174, 720, 20 + ls.length * 32, "rgba(20,10,56,.72)", 16); ls.forEach((s, i) => text(s, 540, 1207 + i * 32, 27, C.cream, { sh: "rgba(10,2,40,.75)", d: 2 })); g.restore(); }); }

  // ---------- order ----------
  const ROOM = [three, behind, beach, office, repair, movein];
  function room(k, t) { ROOM[k](k === 0 && t > 20 ? t - F : t); }
  const roomAt = (t) => DIVE.filter((a) => t >= a + DL).length % 6;
  const view = (t, k, a) => { const x = clamp((t - a) / DL), e = x * x * (3 - 2 * x), p = PIC[k](t), w = W * (p.w / W) ** e, f = (1 - w / W) / (1 - p.w / W); return { w, x: lerp(W / 2, p.x, f), y: lerp(H / 2, p.y, f), r: p.r * f }; }; // the part of the wall that the camera sees: from the whole wall to the picture alone
  function scene(t) {
    const k = DIVE.findIndex((a) => t >= a && t < a + DL); rect(0, 0, W, H, SLAB); EFF = 1;
    if (k < 0) room(roomAt(t), t); else { const v = view(t, k, DIVE[k]); g.save(); g.translate(W / 2, H / 2); EFF = W / v.w; g.scale(EFF, EFF); g.rotate(-v.r); g.translate(-v.x, -v.y); room(k, t); g.restore(); EFF = 1; }
    heads(t); small(t); button(t);
  }
  // motion blur as long as the camera is fast: more sub-frames, the faster it moves
  const speed = (t) => { const k = DIVE.findIndex((a) => t >= a && t < a + DL); return k < 0 ? 0 : 640 * Math.log(view(t, k, DIVE[k]).w / view(t + 1 / 60, k, DIVE[k]).w); };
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
