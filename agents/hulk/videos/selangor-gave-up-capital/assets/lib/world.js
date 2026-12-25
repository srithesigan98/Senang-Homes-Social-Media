// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best.
// Selangor and its capital star -> 1880 -> 1974, KL leaves -> a hole -> Shah Alam -> the arch on the line -> 1 February -> two condos -> Cheras -> the land title -> rewind, loops.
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

  // ---------- transitions ----------
  // `inner` is a full 1080x1920 scene that lives inside rect R of `outer`; k 1 = inner fills the frame, 0 = outer at rest
  function nest(outer, inner, R, k, a = 1, r = 6) {
    const s0 = R.w / W, z = Math.exp(Math.log(1 / s0) * k), fx = R.x / (1 - s0), fy = R.y / (1 - s0);
    g.save(); g.translate(fx, fy); g.scale(z, z); g.translate(-fx, -fy); outer();
    if (a > 0) { g.save(); box(R.x, R.y, R.w, H * s0, r * (1 - k)); g.clip(); g.translate(R.x, R.y); g.scale(s0, s0); g.globalAlpha = a; inner(); g.restore(); }
    g.restore();
  }

  const confetti = (t, a, x, y, n, { vx = 520, vy = 900, gy = 1700, life = 1.1, seed = 0 } = {}) => {
    const u = t - a; if (u < 0 || u > life) return; const cs = [C.yel, C.coral, C.mint, C.cream, "#7FD8FF"];
    for (let i = 0; i < n; i++) { const p = rnd(i + seed) * 2 - 1, q = 0.5 + rnd(i * 5 + seed) * 0.65; at2(x + p * vx * u, y - vy * q * u + 0.5 * gy * u * u, () => rect(-9, -6, 18, 12, cs[i % 5], 3), { r: u * (6 + rnd(i) * 8) + i, a: clamp((life - u) * 4), sy: Math.cos(u * 9 + i) }); }
  };
  const mix = (a, b, k) => "#" + [1, 3, 5].map((i) => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), clamp(k))).toString(16).padStart(2, "0")).join("");
  const tree = (x, y, s, c = "#2FA36F", d = "#1F7F58") => at2(x, y, () => { rect(-5, -26, 10, 28, "#7A3B12", 3); circ(0, -48, 28, d); circ(-6, -54, 23, c); circ(-13, -62, 8, "#5CD39A"); }, { s });
  const inside = (t, [a, d]) => t >= a && t < a + d;
  const blink = (t, s) => { const c = (t + s) % 2.9; return c > 0 && c < 0.14 ? Math.sin((c / 0.14) * Math.PI) : 0; };
  const mod = (a, n) => ((a % n) + n) % n;
  const DEG = Math.PI / 180;

  function face(o) { // r = 100 units, looks at the crown by itself
    const b = { look: [0, 0], shock: 0, lid: 0, blink: 0, ...o }, op = o.open || 0, m = o.mood || 0;
    [-1, 1].forEach((s) => eye(s * 27 + (o.gap || 0) * s, -14, 17, b, o.skin)); if (o.gap) return;
    [-1, 1].forEach((s) => ell(s * 50, 12, 12, 8, "rgba(255,90,110,.35)")); g.strokeStyle = C.ink; g.lineCap = "round"; g.lineWidth = 5.5;
    if (op > 0.05) { ell(0, 24, 11, 11 * (0.45 + op * 0.75), C.ink); ell(0, 24 + 6 * op, 7, 5 * op, C.coral); } else { g.beginPath(); g.moveTo(-15, 20 - m * 4); g.quadraticCurveTo(0, 20 + m * 13, 15, 20 - m * 4); g.stroke(); }
  }
  // a block of flats with a face. o.k = palette, o.look and so on go to the face
  const PAL = { cream: ["#FFF1D6", "#EFD3AE", "#FFFDF4", C.coral, C.coralS], mint: ["#8CEBCB", "#4FC9A2", "#D6FFF0", C.coral, C.coralS] };
  function flats(x, y, w, h, o = {}) {
    const [m, s, l, a, as] = PAL[o.k || "cream"], u = w / 250;
    ell(x, y + 3, w * 0.62, 12, "rgba(20,10,60,.25)"); at2(x, y, () => {
      rect(-w * 0.2, -h - 34 * u, w * 0.4, 40 * u, s, 8 * u); rect(-w * 0.2, -h - 34 * u, w * 0.3, 40 * u, m, 8 * u);
      rect(-w / 2, -h, w, h, m, 14 * u); clip(() => box(-w / 2, -h, w, h, 14 * u), () => { rect(w / 2 - 44 * u, -h, 44 * u, h, s); rect(-w / 2, -h, w, 12 * u, l); rect(-w / 2, -h, 12 * u, h, l); });
      const f0 = -h + 156 * u; for (let r = 0; f0 + r * 74 * u < -70 * u; r++) [-1, 0, 1].forEach((c) => { const wx = c * 74 * u - 24 * u, wy = f0 + r * 74 * u; if (r && !c) return; rect(wx, wy, 48 * u, 42 * u, C.navy, 5 * u); rect(wx + 4 * u, wy + 4 * u, 40 * u, 34 * u, (c + r) % 2 ? "#7FD8FF" : C.yelL, 3 * u); rect(wx - 5 * u, wy + 40 * u, 58 * u, 8 * u, a, 3 * u); });
      rect(-30 * u, -84 * u, 60 * u, 84 * u, "#7A3B12", 8 * u); rect(-24 * u, -78 * u, 48 * u, 78 * u, "#A9572A", 6 * u); circ(14 * u, -38 * u, 4 * u, C.yel); poly([[-46 * u, -88 * u], [46 * u, -88 * u], [36 * u, -108 * u], [-36 * u, -108 * u]], a); rect(-46 * u, -90 * u, 92 * u, 9 * u, as, 3);
      at2(0, -h + 84 * u, () => face({ skin: s, ...o }), { s: u * 1.0 });
    }, { sx: 1 + (o.sq || 0) * 0.6, sy: 1 - (o.sq || 0), r: o.r || 0 });
  }
  const hat = (x, y, s, f, t, air = 0) => at2(x, y - air, () => at2(2, -168, () => { rect(-50, -8, 96, 13, C.yelS, 6); g.beginPath(); g.arc(-4, -4, 38, Math.PI, 0); g.closePath(); fill(C.yel); g.beginPath(); g.arc(-4, -4, 38, -Math.PI / 2.6, 0); g.lineTo(8, -4); g.closePath(); fill(C.yelS); rect(-11, -46, 14, 40, C.yelL, 6); }, { r: -0.2 }), { sx: s * f * (1 + Math.sin(t * 2.6 + 6.5) * 0.012 * 0.7), sy: s * (1 - Math.sin(t * 2.6 + 6.5) * 0.012) });
  // ---------- the map: Natural Earth 10m outlines (public domain), 500 px to a degree, KL at 0,0 ----------
  const SEL = [[15.6,267.1],[-8.2,251.4],[-35.8,246.5],[-73.8,234.4],[-93.6,220.3],[-129.9,168.8],[-145.4,155.5],[-189.7,148.2],[-201.8,140.2],[-193.3,117.6],[-204.5,116.1],[-203.5,109.4],[-178.6,78.8],[-158.6,63.8],[-162.5,26.8],[-183.3,2.8],[-196.2,-72.3],[-220.6,-95.0],[-227.2,-107.1],[-246.2,-114.7],[-275.2,-156.4],[-290.8,-172.0],[-307.9,-202.2],[-316.4,-235.3],[-324.7,-246.0],[-378.2,-279.6],[-401.8,-313.2],[-410.2,-319.0],[-433.5,-323.0],[-438.9,-328.3],[-433.1,-348.5],[-424.7,-356.4],[-375.3,-365.5],[-372.3,-361.9],[-373.3,-351.6],[-356.9,-338.1],[-362.3,-328.2],[-360.8,-321.6],[-353.3,-321.6],[-348.1,-331.4],[-335.1,-335.1],[-327.5,-327.1],[-315.8,-327.9],[-314.1,-311.6],[-298.8,-323.2],[-292.8,-310.3],[-304.1,-309.0],[-304.7,-300.2],[-297.9,-303.6],[-290.3,-301.7],[-278.6,-311.3],[-272.2,-300.1],[-265.6,-303.0],[-257.5,-292.6],[-246.6,-296.4],[-237.4,-289.7],[-224.8,-293.3],[-220.3,-290.5],[-220.2,-277.1],[-214.0,-269.7],[-187.0,-273.4],[-171.5,-286.7],[-174.7,-304.1],[-182.5,-318.1],[-174.3,-330.7],[-154.8,-329.5],[-147.5,-318.6],[-124.0,-308.4],[-114.2,-292.8],[-87.8,-272.5],[-73.4,-279.4],[-42.0,-317.0],[-31.6,-320.9],[-10.9,-292.9],[20.8,-281.9],[40.8,-269.5],[61.7,-233.8],[57.7,-211.6],[48.1,-205.6],[37.8,-184.8],[48.0,-147.9],[37.5,-121.6],[70.2,-79.6],[97.0,-67.6],[116.1,-65.0],[121.7,-59.5],[127.9,-45.6],[127.7,-24.7],[135.9,-6.3],[133.0,20.3],[137.3,46.5],[126.0,56.2],[120.7,82.0],[106.3,95.3],[99.2,124.6],[95.0,129.5],[82.6,136.6],[46.9,131.9],[34.8,133.6],[41.3,195.9],[25.0,229.6],[15.6,267.1]];
  const ISL = [[[-209.4,41.8],[-211.3,47.3],[-215.2,49.9],[-223.1,51.9],[-226.5,47.5],[-222.8,40.5],[-213.6,36.8],[-209.4,41.8]],[[-176.2,39.1],[-176.8,42.6],[-176.0,49.0],[-177.4,60.5],[-184.3,66.9],[-193.9,70.7],[-201.4,75.9],[-204.3,78.8],[-207.2,81.1],[-211.0,82.4],[-211.8,79.2],[-211.0,73.9],[-198.8,43.5],[-192.0,33.0],[-183.3,29.4],[-176.9,32.5],[-176.2,39.1]]];
  const KLP = [[-10.8,-51.1],[-2.6,-43.9],[9.2,-38.5],[16.8,-38.9],[24.1,-42.9],[28.1,-42.3],[36.1,-25.9],[36.1,-20.8],[30.8,-14.1],[30.1,-7.0],[26.2,-1.5],[25.9,1.8],[31.1,36.1],[30.3,41.0],[23.7,43.4],[18.9,51.5],[15.0,46.5],[10.1,45.6],[-6.7,47.5],[-14.0,44.6],[-17.0,34.1],[-12.7,26.8],[-12.3,22.1],[-16.0,16.2],[-18.1,8.0],[-27.5,1.3],[-32.6,-7.0],[-33.8,-26.0],[-24.7,-42.7],[-10.8,-51.1]];
  const BIG = 1.6; // KL is drawn 1.6 times its size, so there is room for its face
  const pth = (ps, k = 1) => { const p = new Path2D(); ps.forEach(([x, y], i) => (i ? p.lineTo(x * k, y * k) : p.moveTo(x * k, y * k))); p.closePath(); return p; };
  const LAND = [SEL, ...ISL].map((p) => pth(p)), PIECE = pth(KLP, BIG), HOLE = pth(KLP, BIG * 1.05);
  const edgeX = (y, side) => { const xs = []; KLP.forEach(([x0, y0], i) => { const [x1, y1] = KLP[(i + 1) % KLP.length]; if ((y0 - y / BIG) * (y1 - y / BIG) <= 0 && y0 !== y1) xs.push(x0 + ((x1 - x0) * (y / BIG - y0)) / (y1 - y0)); }); return BIG * (side < 0 ? Math.min(...xs) : Math.max(...xs)); };
  const ARCHP = [edgeX(16, -1), 16], CHER = [edgeX(48, 1), 48], KLANG = [-124, 40], SHAH = [-84, 22];
  const RED = C.coral, REDS = C.coralS, BLU = "#35B7E8", BLUS = "#1B7FB5", BLUL = "#8BE4FF";
  const AY = 870, HOME = [1.3, -88, -58], F = Q.film, w = (v, i) => at(v, i);

  // ---------- the cut list ----------
  const Z = { arch: [w("vo06", 0) - 0.35, 0.7], out: [w("vo09", 0) - 0.4, 0.6], deed: [w("vo10", 0) - 0.35, 0.45], home: [w("vo11", 0) - 0.45, 0.6] };

  // ---------- the capital star ----------
  const star5 = (r, k = 0.46) => [...Array(10).keys()].map((i) => { const a = (i / 10) * TAU - Math.PI / 2, q = i % 2 ? r * k : r; return [Math.cos(a) * q, Math.sin(a) * q]; });
  function star(x, y, { s = 1, r = 0, t = 0, sq = 0, a = 1 } = {}) { // sits on its lowest points
    at2(x, y, () => { g.translate(0, -26); g.rotate(r); const P = star5(34); poly(P.map(([a, b]) => [a * 1.2, b * 1.2]), C.ink); poly(P, C.yelS); clip(() => { g.beginPath(); P.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); }, () => { poly([[-40, -40], [6, -40], [-6, 40], [-40, 40]], C.yel); poly([[-40, -40], [-6, -40], [-22, 20], [-40, 20]], C.yelL); });
      const f = mod(t * 0.8, 1); if (f < 0.25) at2(-12, -12, () => poly([[0, -15], [3, -3], [15, 0], [3, 3], [0, 15], [-3, 3], [-15, 0], [-3, -3]], "#FFF"), { s: Math.sin((f / 0.25) * Math.PI), r: f * 3 });
    }, { sx: s * (1 + sq * 0.7), sy: s * (1 - sq), a });
  }

  // ---------- KL, the piece ----------
  function skyline(e, c, d) { // 0 = huts, 1 = 1974, 2 = now; stands on y = 0
    if (e === 0) { [[-30, 20], [-6, 24], [20, 20]].forEach(([x, q]) => { rect(x - q / 2, -15, q, 15, "#C98A4B"); poly([[x - q / 2 - 4, -14], [x + q / 2 + 4, -14], [x, -29]], "#8A5426"); rect(x - 3, -9, 6, 9, "#5A3116"); }); return; }
    if (e === 1) { [[-34, 16, 30], [-15, 18, 44], [6, 20, 34], [28, 16, 24]].forEach(([x, q, h], i) => { rect(x - q / 2, -h, q, h, i % 2 ? c : d, 2); for (let y = -h + 6; y < -6; y += 8) rect(x - q / 2 + 3, y, q - 6, 3, C.yelL); }); return; }
    rect(-39, -26, 14, 26, d, 2); line([[-20, 0], [-20, -58]], c, 4); ell(-20, -58, 8, 5, C.cream); line([[-20, -62], [-20, -80]], C.cream, 2);
    [0, 19].forEach((x) => { poly([[x - 7, 0], [x + 7, 0], [x + 6, -54], [x + 3, -68], [x, -84], [x - 3, -68], [x - 6, -54]], C.cream); poly([[x + 1, 0], [x + 7, 0], [x + 6, -54], [x + 3, -68], [x, -84]], "#CFC9EE"); }); rect(5, -36, 10, 4, "#CFC9EE");
    poly([[30, 0], [44, 0], [41, -58], [38, -92], [35, -58]], d);
  }
  function piece(t, o) { // drawn at its middle, in map units
    const { x = 0, y = 0, s = 1, r = 0, blue = 0, era = 2, legs = 0, wave = 0, look = [0, 0], shock = 0, open = 0, lift = 0, lid = 0, bag = 0 } = o, m = mix(RED, BLU, blue), d = mix(REDS, BLUS, blue);
    if (lift > 0.02) { g.save(); g.translate(0, 6); g.globalAlpha *= 0.28 * clamp(1.3 - lift * 0.5); g.scale(1 - 0.12 * lift, 1 - 0.12 * lift); g.fillStyle = "#12083A"; g.fill(PIECE); g.restore(); }
    at2(x, y, () => {
      if (legs > 0) [-1, 1].forEach((q) => { const k = Math.sin(t * 13 + q) * 5 * legs; line([[q * 18, 80], [q * 18 + k, 80 + 34 * legs]], C.ink, 6); line([[q * 18 + k, 80 + 34 * legs], [q * 18 + k + 11, 80 + 34 * legs]], C.ink, 6); });
      const th = 16; for (let i = th; i > 0; i -= 2) { g.save(); g.translate(0, i); g.fillStyle = d; g.fill(PIECE); g.restore(); }
      at2(-4, -52, () => skyline(era, mix(C.coralL, BLUL, blue), d), { s: 1.15 });
      g.fillStyle = m; g.fill(PIECE); g.save(); g.clip(PIECE); ell(-34, -10, 34, 90, "rgba(255,255,255,.18)", 0.1); g.restore();
      if (blue > 0.5 || lift > 0.02) { g.save(); g.strokeStyle = C.cream; g.lineWidth = 4; g.lineJoin = "round"; g.globalAlpha *= clamp(Math.max(blue * 2 - 1, lift * 6)); g.stroke(PIECE); g.restore(); }
      if (wave) line([[wave * 46, 4], [wave * 70, -22 - Math.sin(t * 13) * 13]], d, 9); if (bag > 0) at2(66, 44, () => { g.beginPath(); g.arc(0, -17, 10, Math.PI, 0); g.lineWidth = 5; g.strokeStyle = "#7A3B12"; g.stroke(); rect(-25, -17, 50, 36, "#A9572A", 6); rect(-25, -4, 50, 7, C.yel); rect(-5, -7, 10, 12, C.cream, 2); }, { s: bag }); if (bag > 0) line([[42, 6], [64, 20]], d, 9);
      const b = { look, shock, lid, blink: blink(t, 1.1) }; [-1, 1].forEach((q) => eye(q * 19 - 2, 0, 14, b, d)); [-1, 1].forEach((q) => ell(q * 33 - 2, 20, 8, 5, "rgba(255,90,140,.4)"));
      if (open > 0.05) ell(-2, 30, 9, 10 * open, C.ink); else { g.beginPath(); g.moveTo(-14, 25); g.quadraticCurveTo(-2, 36, 10, 25); g.lineWidth = 4.5; g.lineCap = "round"; g.strokeStyle = C.ink; g.stroke(); }
    }, { s, r });
  }

  // ---------- the map scene ----------
  const POP = w("vo01", 1), BACK = w("vo02", 0) - 0.42, HOP = w("vo02", 1) + 0.1, SIT = w("vo02", 5), GO = w("vo03", 3), FED = w("vo03", 6), TER = w("vo03", 7), FALL = w("vo04", 4), SPR = w("vo05", 1), MID = w("vo05", 4) + 0.05, SA = w("vo05", 6) + 0.05, DROP = w("vo06", 0) - 1.0, RW = w("vo11", 1);
  const ease3 = (t, a, d) => pr(t, a, d, E.io);
  function cam(t) { // [scale, map x, map y] shown at screen 540,AY
    if (t < 0) return HOME;
    const ks = (i, r) => keys(t, r.map(([a, v, d]) => [a, v[i], d]));
    const R = [[0, HOME], [HOP - 0.15, [1.95, -52, 0], 0.7], [GO - 0.25, [1.5, -40, -42], 0.6], [w("vo04", 0) - 0.1, [2.3, 0, -34], 0.7], [SPR - 0.15, [2.1, -64, -10], 0.6], [w("vo09", 0) - 0.1, [4.6, CHER[0], CHER[1] + 6], 0.95], [Z.deed[0] + 0.5, HOME, 0.01]];
    return [Math.exp(ks(0, R.map(([a, v, d]) => [a, [Math.log(v[0])], d]))), ks(1, R), ks(2, R)];
  }
  const toScr = (t, x, y) => { const [s, cx, cy] = cam(t); return [540 + (x - cx) * s, AY + (y - cy) * s]; };
  const bob = (t) => Math.sin(t * 3.4) * 5;
  function pieceAt(t) { // t below zero: the last seconds before the loop
    const up = (a, h, s) => { const q = pr(t, a, 0.45, E.back); return [-h * q + bob(t) * clamp(q), 1 + (s - 1) * q, q]; };
    if (t < BACK + 0.4) { // the hook: already on its way out at frame zero
      const q0 = clamp((t + 0.26) / 0.26), a = 0.3 * E.out(q0), q = lerp(a, 1, pr(t, POP - 0.06, 0.42, E.back)), dn = pr(t, BACK, 0.36, E.in), k = q * (1 - dn);
      return { y: 6 * k - 210 * k * (1 - Math.min(k, 1)) + bob(t) * clamp(k), x: 172 * k, s: 1 + 0.75 * k, r: (t < POP && t > -0.26 ? Math.sin(t * 44) * 0.05 * q0 : 0.05 * Math.sin(t * 2.4) * k), lift: k, blue: 1 - dn * 0.999, era: dn > 0.6 ? 0 : 2, look: k > 0.8 ? [-0.8, -0.2] : [0.2, -0.8], shock: 0.4 * hit(t, POP, 0.6), open: k > 0.05 && k < 0.9 ? 0.7 : 0, legs: 0, wave: k > 0.9 && dn <= 0 ? 1 : 0 };
    }
    if (t < GO - 0.1) return { blue: 0, era: t < w("vo03", 0) + 0.2 ? 0 : 1, look: t < SIT ? [-0.9, 0.1] : t < SIT + 0.9 ? [0, -0.9] : [Math.sin(t * 2) * 0.5, 0.2], shock: 0.5 * hit(t, SIT, 0.5), sq: 0 };
    if (t < Z.arch[0] + 1 && t < DROP) { const q = pr(t, GO - 0.05, 0.5, E.back), leave = pr(t, TER + 0.05, FALL - TER - 0.25, E.in); return { x: 140 * q + 330 * leave, y: 4 * q - 190 * q * (1 - Math.min(q, 1)) + bob(t) * clamp(q), s: 1 + 0.3 * q, lift: q, blue: pr(t, FED - 0.02, 0.07), era: 1, legs: pr(t, GO + 0.1, 0.3), bag: pr(t, FED + 0.2, 0.25, E.back), look: t < FED ? [-0.3, 0.9] : [-0.9, 0.1], open: 0.7 * hit(t, GO, 0.9), wave: t > FED + 0.35 ? -1 : 0, r: 0.05 * Math.sin(t * (leave > 0 ? 12 : 3)) }; }
    if (t < Z.arch[0] + 1) { const k = pr(t, DROP, 0.4, E.in); return { x: lerp(300, 0, k), y: lerp(-90, 0, k) - 130 * Math.sin(k * Math.PI), s: lerp(1.3, 1, k), lift: 1 - k, blue: 1, era: k > 0.6 ? 2 : 1, legs: 1 - k, look: [-0.8, 0.2] }; }
    return { blue: 1, era: 2, look: t > F - 3 ? [-0.7, -0.2] : [0.6, 0.3] };
  }
  const arcTo = (t, a, d, A, B, h) => { const k = clamp((t - a) / d); return [lerp(A[0], B[0], k), lerp(A[1], B[1], k) - 4 * h * k * (1 - k), k]; };
  function starAt(t, p) { // map units; returns x, y, s, r, squash, on top of the piece?
    const top = [(p.x || 0) + 8 * (p.s || 1), (p.y || 0) - 92 * (p.s || 1)], sit = [4, -72], ss = 0.8;
    if (t < BACK) return [top[0], top[1] - 30 * (p.s || 1), ss * (p.s || 1), 0.12 * Math.sin(t * 3), 0];
    if (t < HOP) { const [x, y, k] = arcTo(t, BACK, 0.5, [40, -330], KLANG, 60); return [x, y, lerp(1.3, 0.62, k), -k * TAU, hit(t, BACK + 0.5, 0.3) * 0.25]; }
    if (t < GO + 0.05) { const [x, y, k] = arcTo(t, HOP, SIT - HOP, KLANG, sit, 78); return [x, y, 0.62, k * TAU, 0.28 * hit(t, SIT, 0.35)]; }
    const T1 = TER + 0.1; if (t < T1) return [top[0] - 4, top[1] + 8, 0.62 * (p.s || 1), 0, 0];
    if (t < SPR) { const pp = pieceAt(T1), A = [(pp.x || 0) + 8 * pp.s, pp.y - 84 * pp.s], k = clamp((t - T1) / (FALL - T1)); return [lerp(A[0], 0, E.out(k)), lerp(A[1], 34, k * k) - 60 * Math.sin(k * Math.PI) * (1 - k), lerp(0.86, 0.34, k), k * TAU * 1.5, 0, 1 - pr(t, FALL - 0.08, 0.12)]; }
    if (t < MID) { const [x, y, k] = arcTo(t, SPR, MID - SPR, [0, 34], KLANG, 120); return [x, y, lerp(0.34, 0.62, k), k * TAU, 0.3 * hit(t, MID, 0.3)]; }
    if (t < RW) { const [x, y, k] = arcTo(t, MID + 0.12, SA - MID - 0.12, KLANG, SHAH, 60); return [x, y, 0.62, k * TAU, 0.3 * hit(t, SA, 0.35)]; }
    const [x, y, k] = arcTo(t, RW, 0.75, SHAH, [top[0], top[1] - 30], 110); return [x, y, lerp(0.62, ss, k), -k * TAU, 0.28 * hit(t, RW + 0.75, 0.35)];
  }
  const dot = (x, y, s, on) => { circ(x, y + 2, 9 * s, "rgba(27,17,71,.4)"); circ(x, y, 9 * s, C.cream); circ(x, y, 5.5 * s, on ? C.yelS : C.ink); };
  const label = (s, x, y, size, a, c = C.ink) => a > 0 && at2(x, y, () => tag(s, 0, 0, size, c, C.cream), { s: a });
  function sea(t) { const lp = (n) => (TAU * n) / F; // whole turns per film, so the sea loops
    g.fillStyle = "#1D4FB8"; g.fillRect(-20, -20, W + 40, H + 40); halo(540, 800, [1150, 900, 680, 480], ["#235CC6", "#2B6BD2", "#357BDD", "#4189E6"]); for (let i = 0; i < 26; i++) { const x = mod(rnd(i) * 1300 + (t * 1260) / F, 1260) - 90, y = 250 + rnd(i * 5 + 2) * 1600; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 17, y - 13, x + 34, y); g.quadraticCurveTo(x + 51, y - 13, x + 68, y); g.lineWidth = 5; g.lineCap = "round"; g.strokeStyle = "rgba(190,225,255,.35)"; g.stroke(); }
    const bx = 150 + Math.sin(t * lp(2)) * 40; at2(bx, 1395 + Math.sin(t * lp(11)) * 5, () => { poly([[-86, 0], [92, 0], [70, 36], [-66, 36]], C.navyS); rect(-86, -6, 178, 10, C.coral, 3); [[-58, C.yel], [-22, C.mint], [14, C.cream]].forEach(([x, c]) => rect(x, -34, 32, 28, c, 3)); rect(52, -48, 26, 42, C.cream, 3); rect(57, -40, 16, 9, C.navy, 2); g.beginPath(); g.moveTo(-104, 38); g.quadraticCurveTo(0, 54, 108, 38); g.lineWidth = 7; g.lineCap = "round"; g.strokeStyle = "rgba(220,240,255,.6)"; g.stroke(); }, { r: 0.02 * Math.sin(t * lp(9)) });
    const wq = mod(t / F, 1) * F, wx = 780 - 60 * Math.sin(t * lp(1)), sp = mod(wq, 5); at2(wx, 1560 + Math.sin(t * lp(7)) * 7, () => { g.beginPath(); g.moveTo(-130, 14); g.bezierCurveTo(-130, -66, -10, -84, 74, -20); g.quadraticCurveTo(112, 2, 132, -44); g.quadraticCurveTo(142, -18, 172, -30); g.quadraticCurveTo(152, 26, 92, 36); g.bezierCurveTo(20, 60, -120, 62, -130, 14); fill("#173F9C"); g.beginPath(); g.moveTo(-126, 22); g.quadraticCurveTo(-60, 44, 30, 34); g.quadraticCurveTo(-50, 62, -112, 42); g.closePath(); fill("#8FB4F0"); eye(-84, 0, 8, { look: [-0.6, -0.6], shock: 0, lid: 0, blink: blink(t, 0.3) }, "#173F9C"); if (sp < 1.2) [-1, 0, 1].forEach((q) => line([[-46, -62], [-46 + q * 20, -92 - 26 * Math.sin((sp / 1.2) * Math.PI)]], "rgba(220,240,255,.8)", 6)); }); }
  function map(t0) {
    const t = t0, tl = t > F - 0.3 ? t - F : t, p = pieceAt(tl < 0 ? tl : t), [s, cx, cy] = cam(t > Z.home[0] ? -1 : t), out = p.lift > 0.02;
    sea(t0 > F - 0.3 ? t0 - F : t0); g.save(); g.translate(540, AY); g.scale(s, s); g.translate(-cx, -cy);
    for (let i = 26; i > 0; i -= 2) { g.save(); g.translate(0, i); g.fillStyle = i > 18 ? "#A3264A" : REDS; LAND.forEach((l) => g.fill(l)); g.restore(); }
    g.fillStyle = RED; LAND.forEach((l) => g.fill(l)); g.save(); LAND.slice(0, 1).forEach((l) => g.clip(l)); ell(-260, -190, 210, 70, "rgba(255,255,255,.13)", 0.55); ell(60, 160, 170, 90, "rgba(160,30,80,.16)", 0.2);
    [[104, -40, 0.75], [112, 0, 0.6]].forEach(([x, y, q]) => { poly([[x - 26 * q, y + 18 * q], [x, y - 24 * q], [x + 26 * q, y + 18 * q]], "#D93A55"); poly([[x - 26 * q, y + 18 * q], [x, y - 24 * q], [x + 2 * q, y + 18 * q]], "#FF8A7D"); });
    line([KLANG, SHAH, [ARCHP[0] - 14, ARCHP[1] + 2], [ARCHP[0], ARCHP[1]]], "#FFD9B0", 5); g.restore();
    [[-250, -200], [-222, -190], [-190, -250], [-176, -152], [-30, 150], [0, 176], [-70, 130], [100, 60], [-120, -214], [-10, -258]].forEach(([x, y], i) => tree(x, y, 0.32 + rnd(i) * 0.12));
    // the hole
    g.save(); g.clip(HOLE); g.fillStyle = "#A3264A"; g.fill(HOLE); g.translate(0, 22); g.fillStyle = "#160A3E"; g.fill(HOLE); g.restore(); if (p.blue > 0.5 && !out) { g.save(); g.strokeStyle = C.cream; g.lineWidth = 5; g.lineJoin = "round"; g.stroke(HOLE); g.restore(); }
    // Selangor watches
    const st = starAt(tl < 0 ? tl : t, p), tgt = t < GO ? (t > BACK && t < SIT + 0.2 ? st : [p.x || 0, (p.y || 0)]) : t < FALL + 0.1 ? (t > TER ? st : [p.x, p.y]) : t < SPR ? [0, 60] : t < DROP ? st : t > RW ? st : [0, 0], ex = -104, ey = -150, dx = tgt[0] - ex, dy = tgt[1] - ey, dl = Math.hypot(dx, dy) || 1, look = [dx / dl, dy / dl], happy = t > SA && t < DROP + 0.4 ? pr(t, SA, 0.2) : 0;
    const sh = Math.max(0.75 * (t < BACK ? pr(t, POP, 0.1) * (1 - pr(t, POP + 1.1, 0.4)) : 0), 0.8 * hit(t, GO, 1), 0.6 * (t > FALL - 0.4 && t < SPR ? 1 : 0)); [-1, 1].forEach((q) => { eye(ex + q * 27, ey, 21, { look, shock: sh, lid: 0, blink: sh > 0.2 ? 0 : blink(t, 2.2) }, REDS); ell(ex + q * 50, ey + 26, 11, 6, "rgba(200,30,90,.35)"); if (sh > 0.3 || (t > TER && t < SPR)) line([[ex + q * 14, ey - 36 - 4 * sh], [ex + q * 40, ey - 31 + (t > TER ? 6 : 0)]], C.ink, 5); });
    if (happy > 0 || (t > Z.home[0] && !out) || (t > SIT && t < GO)) { g.beginPath(); g.moveTo(ex - 15, ey + 32); g.quadraticCurveTo(ex, ey + 46, ex + 15, ey + 32); g.lineWidth = 5; g.lineCap = "round"; g.strokeStyle = C.ink; g.stroke(); }
    // capitals so far
    const lk = pr(t, HOP - 0.45, 0.25, E.back) * (1 - pr(t, GO - 0.2, 0.2)) + pr(t, MID - 0.05, 0.2) * (1 - pr(t, SA + 0.1, 0.2)); if (lk > 0) { dot(...KLANG, lk, 0); label("KLANG", KLANG[0] - 6, KLANG[1] + 26, 17, lk); }
    const kk = pr(t, SIT - 0.05, 0.25, E.back) * (1 - pr(t, GO - 0.25, 0.15)), sk = pr(t, SA - 0.05, 0.25, E.back) * (1 - pr(t, DROP + 0.2, 0.2)) + (t > Z.home[0] ? 1 - pr(t, RW, 0.2) : 0); if (sk > 0) { dot(...SHAH, sk, 1); label("SHAH ALAM", SHAH[0] - 22, SHAH[1] + 29, 17, sk); }
    const hideStar = t > SPR && t < RW ? 0 : 1, under = t >= TER + 0.1 && t < SPR; if (st[5] !== 0 && under) { g.save(); star(st[0], st[1], { s: st[2], r: st[3], t, a: st[5] === undefined ? 1 : st[5] }); g.restore(); }
    // looking down the hole
    const pk = pr(t, w("vo04", 2), 0.35, E.back) * (1 - pr(t, SPR + 0.05, 0.3, E.in)); if (pk > 0) { bird("hornbill", -92 - 90 * (1 - pk), -6, { t, s: 0.46, look: [0.9, 0.8], rot: 0.16 * pk, w: 1.2, shock: 0.4 * hit(t, FALL, 0.8) }); hat(-92 - 90 * (1 - pk), -6, 0.46, 1, t); bird("king", 96 + 90 * (1 - pk), 26, { t, s: 0.5, f: -1, look: [0.9, 0.9], rot: 0.14 * pk, shock: 0.5 * hit(t, FALL, 0.8), open: 0 }); for (let i = 0; i < 3; i++) { const q = mod((t - FALL) * 1.1 + i / 3, 1); if (t > FALL - 0.1) { g.save(); g.globalAlpha *= Math.sin(q * Math.PI) * 0.8 * pk; g.beginPath(); g.moveTo(-22 + i * 20, -8 - q * 58); g.quadraticCurveTo(-12 + i * 20, -22 - q * 58, -22 + i * 20, -34 - q * 58); g.lineWidth = 4; g.lineCap = "round"; g.strokeStyle = "#CDBEF0"; g.stroke(); g.restore(); } } }
    piece(t, p); if (kk > 0) label("KUALA LUMPUR", 6, 100, 17, kk);
    if (!under && hideStar + 1) star(st[0], st[1], { s: st[2], r: st[3], sq: st[4], t });
    if (t > SIT && t < SIT + 1) confetti(t, SIT, 4, -90, 22, { vx: 120, vy: 210, gy: 420, seed: 3, life: 0.9 }); if (t > SA && t < SA + 1.1) confetti(t, SA, SHAH[0], SHAH[1] - 30, 26, { vx: 120, vy: 200, gy: 400, seed: 8, life: 1 });
    [POP, GO].forEach((a) => { const q = (t - a) / 0.4; if (q > 0 && q < 1) for (let i = 0; i < 12; i++) { const an = (i / 12) * TAU; circ(Math.cos(an) * (52 + 60 * q), Math.sin(an) * (84 + 60 * q), 7 * (1 - q), "#FFC2A8"); } }); // crumbs
    if (t > Z.out[0] && t < Z.home[0]) cheras(t);
    g.restore();
  }
  // ---------- Cheras, on both sides (map units, camera at 4.6) ----------
  function cheras(t) {
    const D = w("vo09", 3), B = w("vo09", 6), q = pr(t, D - 0.16, 0.2, E.in), k = 1 / 4.6, on = pr(t, B - 0.02, 0.22), tug = t > B ? Math.sin(t * 9) * 5 * clamp((t - B) * 5) : 0; if (t < D - 0.3) return;
    at2(CHER[0], CHER[1] + 6, () => {
      const x0 = 0; g.save(); g.setLineDash([22, 18]); g.lineDashOffset = 0; g.restore();
      const walk = pr(t, D + 0.1, 0.4, E.out); bird("king", -330 - 260 * (1 - walk) - tug, 196, { t, s: 1.25, f: 1, look: [0.9, -0.2], rot: -0.12 * on, w: -0.3, open: t > B ? 0.5 : 0 }); bird("goose", 340 + 260 * (1 - walk) - tug, 196, { t, s: 1.15, f: -1, look: [0.9, -0.2], rot: 0.1 * on, w: -0.3, open: t > B ? 0.4 : 0 });
      at2(x0 + tug, 170, () => { if (q <= 0) return; g.translate(0, -620 * (1 - q)); [-120, 120].forEach((x) => { rect(x - 9, -110, 18, 112, "#8E93B8", 4); rect(x - 9, -110, 7, 112, "#C5C9E6", 4); }); ell(0, 6, 190, 13, "rgba(20,10,60,.25)");
        rect(-236, -286, 472, 190, "rgba(20,10,60,.3)", 26); rect(-236, -296, 472, 190, C.cream, 26); const G = "#12805C"; clip(() => box(-224, -284, 448, 166, 18), () => { rect(-224, -284, 224, 166, mix(G, BLUS, on)); rect(0, -284, 224, 166, mix(G, C.coralS, on)); if (on > 0) { g.save(); g.setLineDash([18, 13]); g.lineWidth = 7; g.strokeStyle = C.cream; g.globalAlpha *= on; g.beginPath(); g.moveTo(0, -290); g.lineTo(0, -110); g.stroke(); g.restore(); } });
        text("CHERAS", 0, -178, 92, "#FFF", { sh: "rgba(10,5,40,.45)" }); if (on > 0) { g.save(); g.globalAlpha *= on; text("KL", -112, -134, 34, "#FFF"); text("SELANGOR", 112, -134, 34, "#FFF"); g.restore(); }
      }, { r: 0.03 * Math.sin(t * 40) * hit(t, D + 0.04, 0.5) + tug * 0.004 });
    }, { s: k });
  }

  // ---------- the arch, on the line ----------
  const GY = 1000, UP = w("vo06", 4), ARCH = w("vo06", 7), BYE = w("vo06", 9), LINE = w("vo07", 1), FEB = w("vo07", 5), ZZZ = w("vo07", 10), WORK = w("vo07", 13), JOB = w("vo07", 16), HOMES = w("vo08", 2), LO = w("vo08", 7), CO = w("vo08", 11), BILL = w("vo08", 14);
  function arch(x, y, s) { // simplified: two pointed arches, two small side arches, domes at the corners, name band
    at2(x, y, () => { const m = "#FFF9EC", d = "#D8CDEB", dd = "#B7A8D6";
      const open = (cx, bw, h, sp) => { g.moveTo(cx - bw / 2, 4); g.lineTo(cx - bw / 2, -h); g.quadraticCurveTo(cx - bw / 2, -h - sp * 0.62, cx, -h - sp); g.quadraticCurveTo(cx + bw / 2, -h - sp * 0.62, cx + bw / 2, -h); g.lineTo(cx + bw / 2, 4); g.closePath(); };
      const dome = (cx, cy, q) => { rect(cx - 15 * q, cy - 8 * q, 30 * q, 10 * q, d); g.beginPath(); g.moveTo(cx - 13 * q, cy - 8 * q); g.bezierCurveTo(cx - 27 * q, cy - 26 * q, cx - 10 * q, cy - 36 * q, cx, cy - 50 * q); g.bezierCurveTo(cx + 10 * q, cy - 36 * q, cx + 27 * q, cy - 26 * q, cx + 13 * q, cy - 8 * q); g.closePath(); fill(m); g.beginPath(); g.moveTo(cx + 2 * q, cy - 8 * q); g.lineTo(cx + 2 * q, cy - 47 * q); g.bezierCurveTo(cx + 11 * q, cy - 36 * q, cx + 27 * q, cy - 26 * q, cx + 13 * q, cy - 8 * q); g.closePath(); fill(d); line([[cx, cy - 49 * q], [cx, cy - 62 * q]], C.yel, 3.5 * q); };
      const body = (c, o) => { g.beginPath(); g.rect(-292, -352, 584, 356); open(-108, 168, 150, 92); open(108, 168, 150, 92); open(-244, 58, 150, 40); open(244, 58, 150, 40); g.fillStyle = c; g.save(); g.translate(o, 0); g.fill("evenodd"); g.restore(); };
      g.save(); g.beginPath(); g.rect(-302, -352, 612, 356); g.clip(); body(dd, 9); body(m, 0); g.restore();
      rect(-304, -366, 608, 18, d, 4); rect(-304, -366, 608, 9, m, 4); rect(-292, -330, 584, 54, "#EFE6F7"); rect(-292, -330, 584, 5, dd); rect(-292, -281, 584, 5, dd); text("KOTA DARUL EHSAN", 0, -291, 40, C.navy);
      for (let i = 0; i < 14; i++) { const q = -273 + i * 42; poly([[q - 11, -262], [q, -273], [q + 11, -262], [q, -251]], dd); }
      [[-280, 1.25], [280, 1.25]].forEach(([q, k]) => dome(q, -366, k)); [-236, 236].forEach((q) => { [-18, 18].forEach((e) => rect(q + e - 3, -396, 6, 30, d)); rect(q - 26, -400, 52, 7, m, 2); dome(q, -398, 0.8); });
      [-1, 1].forEach((q) => at2(q * 306, 0, () => { line([[0, -17], [q * 38, -27]], C.navyS, 13); circ(0, -8, 11, "#7A3B12"); }));
    }, { s });
  }
  function car(x, y, o = {}) { const { c = C.yel, cs = C.yelS, f = -1, s = 1, t = 0, who, look = [0.8, 0], lid = 0 } = o; at2(x, y + Math.sin(t * 17 + x * 0.01) * 1.2, () => { ell(0, 2, 92, 9, "rgba(20,10,60,.3)"); g.beginPath(); g.moveTo(-46, -46); g.quadraticCurveTo(-38, -92, -6, -92); g.lineTo(28, -92); g.quadraticCurveTo(50, -92, 60, -46); g.closePath(); fill(cs); clip(() => { g.beginPath(); g.moveTo(-35, -48); g.quadraticCurveTo(-29, -83, -4, -83); g.lineTo(26, -83); g.quadraticCurveTo(41, -83, 49, -48); g.closePath(); }, () => { rect(-60, -100, 130, 60, "#BFEFFF"); if (who) bird(who, 0, 6, { t, s: 0.5, f: 1, look, lid, legs: false, open: o.open || 0 }); else circ(6, -62, 13, C.navyS); }); rect(-88, -52, 176, 40, c, 16); rect(-88, -30, 176, 18, cs, 9); rect(74, -46, 14, 12, "#FFF6DC", 5); rect(-88, -46, 10, 12, C.coral, 4); [-46, 48].forEach((q) => { circ(q, -10, 18, C.ink); circ(q, -10, 8, C.creamS); }); }, { sx: s * f, sy: s }); }
  const palm = (x, y, s, t) => at2(x, y, () => { g.beginPath(); g.moveTo(-8, 0); g.quadraticCurveTo(6, -90, 0, -196); g.lineTo(10, -196); g.quadraticCurveTo(20, -90, 12, 0); g.closePath(); fill("#A9693A"); [-2.7, -2.1, -1.2, -0.5, 0.1, 3.1].forEach((a, i) => at2(5, -196, () => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(46, -28, 92, 14); g.quadraticCurveTo(46, 2, 0, 9); g.closePath(); fill(i % 2 ? "#2FA36F" : "#3CC487"); }, { r: a + Math.sin(t * 1.4 + i) * 0.05 })); circ(-3, -186, 8, "#7A3B12"); circ(14, -184, 8, "#8A4A1A"); }, { s });
  const hatOn2 = (x, y, s) => at2(x, y, () => { rect(-50, -8, 96, 13, C.yelS, 6); g.beginPath(); g.arc(-4, -4, 38, Math.PI, 0); g.closePath(); fill(C.yel); circ(-4, -26, 9, C.cream); }, { s });
  function road(t) {
    const nz = pr(t, LINE + 0.7, 0.3) * (1 - pr(t, FEB - 0.1, 0.3)), sun = t < LINE + 0.7 ? [540, 330] : [lerp(-140, 300, pr(t, FEB - 0.2, 0.8)), lerp(900, 560, pr(t, FEB - 0.2, 0.8))];
    g.fillStyle = "#1E6FD9"; g.fillRect(-20, -20, W + 40, H + 40); halo(540, 800, [1200, 940, 720, 520, 340], [0.12, 0.24, 0.38, 0.54, 0.72].map((q) => mix("#1E6FD9", "#8BE4FF", q))); if (t > LINE + 0.7) { glow(sun[0], sun[1], 220, "#FFE9B8", 0.5); circ(sun[0], sun[1], 66, "#FFF6DC"); }
    [[120, 600, 0.6, 9], [930, 560, 0.55, -8], [420, 520, 0.4, 6]].forEach(([x, y, s, v]) => cloud(x + v * (t - 20), y, s, "rgba(255,255,255,.85)"));
    // left Selangor, right KL
    [[30, 120, 90], [130, 170, 96], [240, 110, 90], [345, 150, 84]].forEach(([x, h, q], i) => { rect(x - q / 2, GY - h, q, h + 10, i % 2 ? "#E57F9C" : "#EF93A6", 6); for (let r = 0; r < (h - 40) / 30; r++) [-1, 0, 1].forEach((c) => rect(x + c * 24 - 7, GY - h + 18 + r * 30, 14, 15, "#FFD9C9", 2)); });
    [[740, 150, 84], [1050, 170, 90]].forEach(([x, h, q], i) => rect(x - q / 2, GY - h, q, h + 10, "#5E8FE8", 6)); at2(880, GY + 4, () => skyline(2, "#7FB4F5", "#5E8FE8"), { s: 3.4 });
    const pulse = hit(t, LINE, 0.9) + 0.5 * hit(t, w("vo08", 4), 0.8);
    rect(-20, GY - 6, 562, 1000, RED); rect(538, GY - 6, 562, 1000, BLU); rect(-20, GY + 110, 560, 900, REDS); rect(540, GY + 110, 560, 900, BLUS); rect(-20, GY + 330, 560, 700, "#A3264A"); rect(540, GY + 330, 560, 700, "#155F8C"); for (let i = 0; i < 26; i++) ell(rnd(i + 40) * W, GY + 180 + rnd(i * 3 + 9) * 700, 9 + rnd(i) * 15, 6 + rnd(i * 2) * 8, "rgba(255,255,255,.13)", rnd(i) * 3);
    rect(-20, GY - 2, W + 40, 46, "#3B3470"); rect(-20, GY - 2, W + 40, 5, "#575099"); for (let x = -40; x < W; x += 92) rect(x + 20, GY + 19, 46, 5, "#D9D3F5", 2);
    if (pulse > 0.02) { g.save(); g.globalAlpha *= clamp(pulse); rect(540 - 26, GY + 44, 52, 900, "rgba(255,246,227,.45)", 20); g.restore(); } g.save(); g.setLineDash([34, 24]); g.lineWidth = 12 + 9 * pulse; g.strokeStyle = C.cream; g.beginPath(); g.moveTo(540, GY + 48); g.lineTo(540, H + 20); g.stroke(); g.restore();
    const tg = 1; tag("SELANGOR", 200, GY + 75, 37, C.ink, "#FFB3A6", { s: tg }); tag("KUALA LUMPUR", 860, GY + 75, 37, C.ink, BLUL, { s: tg });
    // a mole that does not care about the line
    const mx = 250 + 640 * mod(t * 0.045 - 0.6, 1); rect(-40, GY + 556, mx + 60, 96, "rgba(27,17,71,.5)", 48); at2(mx, GY + 648, () => { ell(-26, -34, 52, 34, "#4A3A78"); ell(10, -34, 34, 30, "#5C4A90"); ell(40, -30, 15, 10, "#FF9DB0"); circ(50, -32, 7, C.coral); eye(16, -46, 7, { look: [0.7, 0], shock: 0, lid: 0, blink: blink(t, 0.9) }, "#4A3A78"); const dg = Math.sin(t * 9) * 9; [0, 18].forEach((q) => ell(30 + q * 0.6 + dg, -10 - q * 0.4, 12, 7, "#FF9DB0", 0.4)); hatOn2(6, -58, 0.52); });
    const rise = pr(t, UP - 0.1, ARCH + 0.12 - UP, E.back), as = keys(t, [[0, 1.02], [FEB - 0.2, 0.74, 0.5]]), shake = t > UP - 0.1 && t < ARCH + 0.1 ? Math.sin(t * 60) * 3 : 0;
    const traffic = (y, dir, sp, n, off, cs) => { if (t < ARCH + 0.3 || t > FEB) return; for (let i = 0; i < n; i++) { const x = -160 + (t - ARCH - 0.3) * sp - i * off; if (x < W + 160) car(dir > 0 ? x : W - x, y, { f: dir, s: 0.62, t, c: cs[i % 2][0], cs: cs[i % 2][1] }); } }; traffic(GY + 14, -1, 430, 3, 300, [[C.mint, C.mintS], [C.cream, C.creamS]]);
    g.save(); g.beginPath(); g.rect(-20, -20, W + 40, GY + 22); g.clip(); arch(540 + shake, GY + 18 + 470 * (1 - rise), as); g.restore(); if (rise > 0 && t < ARCH + 0.6) for (let i = 0; i < 16; i++) { const q = clamp((t - UP - rnd(i) * 0.5) / 0.7); if (q > 0 && q < 1) circ(540 + (rnd(i * 3) * 2 - 1) * 330, GY + 14 - q * 50, 26 * Math.sin(q * Math.PI), "rgba(255,230,205,.85)"); }
    traffic(GY + 40, 1, 460, 3, 340, [[C.yel, C.yelS], [C.coral, C.coralS]]);
    // goodbye
    const off = pr(t, LINE + 0.6, 0.35, E.in), byeW = t > BYE - 0.1 ? -0.9 + Math.sin(t * 15) * 0.5 : 1.7;
    if (off < 1) { bird("goose", 118 - 330 * off, GY + 10, { t, s: 1.0, look: t < ARCH ? [0.8, -0.6] : [0.9, 0], w: byeW, open: t > BYE ? 0.4 : 0, lid: t > BYE ? 0.25 : 0, shock: 0.5 * hit(t, UP, 0.8) }); if (t > BYE + 0.15) { const q = mod((t - BYE) * 1.1, 1); at2(164 - 330 * off, GY - 176 + 90 * q, () => { g.beginPath(); g.moveTo(0, -14); g.quadraticCurveTo(12, 4, 0, 9); g.quadraticCurveTo(-12, 4, 0, -14); fill(BLUL); }, { a: 1 - q }); }
      bird("king", 960 + 330 * off, GY + 10, { t, s: 1.15, f: -1, look: t < ARCH ? [0.8, -0.6] : [0.9, 0], w: byeW, open: t > BYE ? 0.4 : 0, shock: 0.5 * hit(t, UP, 0.8) }); at2(1034 + 330 * off, GY + 4, () => { g.beginPath(); g.arc(0, -52, 14, Math.PI, 0); g.lineWidth = 7; g.strokeStyle = "#7A3B12"; g.stroke(); rect(-32, -52, 64, 54, "#A9572A", 8); rect(-32, -34, 64, 9, C.yel); }); }
    // the first of February
    const cal = pr(t, FEB - 0.5, 0.35, E.back) * (1 - pr(t, w("vo08", 0) - 0.15, 0.25, E.in)); if (cal > 0) at2(540, 604, () => { const fl = pr(t, FEB, 0.22, E.in); rect(-84, -86, 168, 176, "rgba(20,10,60,.3)", 18); rect(-84, -94, 168, 176, "#FFF", 18); rect(-84, -94, 168, 52, C.coral, 16); rect(-84, -60, 168, 18, C.coral); const pg = (m, d) => { text(m, 0, -54, 36, "#FFF"); text(d, 0, 58, 110, C.ink); }; pg("FEB", "1"); if (fl < 1) at2(0, -94, () => { rect(-84, 0, 168, 176, "#FFF", 18); rect(-84, 0, 168, 52, C.coral, 16); rect(-84, 34, 168, 18, C.coral); text("JAN", 0, 40, 36, "#FFF"); text("31", 0, 152, 110, C.ink); }, { sy: 1 - fl }); [-46, 46].forEach((x) => rect(x - 5, -108, 10, 30, C.navyL, 5)); }, { s: cal, r: 0.05 * Math.sin(t * 16) * hit(t, FEB + 0.2, 0.6) });
    const hs = pr(t, FEB + 0.05, 0.45, E.back) * (1 - pr(t, w("vo08", 0) - 0.1, 0.3, E.in)); if (hs > 0) { g.save(); g.translate(0, 420 * (1 - hs)); g.beginPath(); g.rect(520, -400, 600, GY + 400 - 420 * (1 - hs) + 16); g.clip(); palm(742, GY + 14, 1.1, t); palm(1010, GY + 14, 1.18, t); const sw = Math.sin(t * 2) * 7; g.beginPath(); g.moveTo(750, GY - 128); g.quadraticCurveTo(880 + sw, GY + 40, 1012, GY - 132); g.quadraticCurveTo(880 + sw, GY - 14, 750, GY - 128); fill(C.yel); g.beginPath(); g.moveTo(750, GY - 128); g.quadraticCurveTo(880 + sw, GY + 40, 1012, GY - 132); g.lineWidth = 6; g.strokeStyle = C.yelS; g.stroke();
        const zz = pr(t, ZZZ - 0.05, 0.3); bird("king", 932 + sw, GY - 62, { t, s: 1.02, f: -1, rot: -1.15, look: [0.2, 0.2], lid: 0.45 + 0.55 * zz, blink: 0, legs: false, w: 1.5 }); g.beginPath(); g.moveTo(790, GY - 92); g.quadraticCurveTo(880 + sw, GY + 34, 976, GY - 92); g.quadraticCurveTo(880 + sw, GY - 2, 790, GY - 92); fill("#FFD866"); g.restore(); if (zz > 0) [0, 1, 2].forEach((i) => { const q = mod(t * 0.5 + i / 3, 1); at2(842 - q * 40, GY - 158 - q * 120, () => text("z", 0, 0, 40 + q * 30, C.cream, { sh: C.ink }), { a: Math.sin(q * Math.PI) * zz * hs }); }); }
    const go = t - (WORK - 0.15), gone = pr(t, w("vo08", 0) - 0.05, 0.45, E.in); if (go > 0 && gone < 1) { const q = E.out(clamp(go / 0.6)); [[402, 0], [218, 1], [40, 2]].forEach(([x, i]) => { const X = x + 560 * 0 - 620 * gone - (1 - q) * -0 + (q - 1) * 0 + Math.sin(t * 8 + i) * 3, en = pr(t, WORK - 0.15 + i * 0.05, 0.4, E.back); at2(X, GY + 38, () => car(0, 0, { f: -1, s: 0.98, t, c: [C.yel, C.mint, C.cream][i], cs: [C.yelS, C.mintS, C.creamS][i], who: i === 1 ? null : "goose", look: [0.4, 0.3], lid: 0.45, open: i === 0 && Math.sin(t * 14) > 0.3 ? 0.5 : 0 }), { s: en }); if (Math.sin(t * 11 + i * 2) > 0.4 && en > 0.9) [-0.5, 0, 0.5].forEach((a) => line([[X - 100 + Math.cos(Math.PI + a) * 6, GY - 6 + Math.sin(a) * 18], [X - 104 + Math.cos(Math.PI + a) * 16, GY - 6 + Math.sin(a) * 40]], C.cream, 5)); }); }
    const tagIn = (s, x, a, bg) => { const k = pr(t, a - 0.04, 0.25, E.back) * (1 - pr(t, w("vo08", 0) - 0.15, 0.2, E.in)); if (k > 0) tag(s, x, 560, 58, bg, "#FFF", { s: k, r: x < 540 ? -0.04 : 0.04 }); }; tagIn("HOLIDAY", 850, ZZZ, BLUS); tagIn("WORK", 215, JOB, REDS);
    // the same condo, twice
    const hb = pr(t, HOMES - 0.25, 0.5, E.back); if (hb > 0) { g.save(); g.beginPath(); g.rect(-20, -20, W + 40, GY + 30); g.clip(); [[192, 1], [888, -1]].forEach(([x, q], i) => { const rec = hit(t, BILL + 0.02, 0.5); flats(x, GY + 10 + 420 * (1 - hb), 226, 300, { k: "cream", look: t < LO ? [q * 0.8, 0] : t < BILL ? [0, -0.9] : [q * 0.3, 0.9], shock: 0.6 * rec, open: 0.8 * rec, mood: 0.6, sq: 0.06 * rec, blink: blink(t, i) }); }); g.restore(); }
    const board = (x, y, a, h, l, bg, bs) => { const k = pr(t, a - 0.08, 0.3, E.back); if (k <= 0) return; at2(x, y - 260 * (1 - k), () => { rect(-152, -40, 304, 90, "rgba(20,10,60,.3)", 16); rect(-152, -46, 304, 90, C.cream, 16); rect(-145, -39, 290, 76, bg, 11); text(h, 0, -6, 33, "#FFF", { sh: bs }); text(l, 0, 26, 27, "#FFF6E3"); }, { a: clamp(k * 2) }); };
    board(206, 546, LO, "SELANGOR", "land office", RED, REDS); board(874, 546, LO + 0.12, "KUALA LUMPUR", "land office", "#2A9FD2", BLUS); board(206, 648, CO, "ITS COUNCIL", "for example, MBPJ", RED, REDS); board(874, 648, CO + 0.12, "ITS COUNCIL", "DBKL", "#2A9FD2", BLUS);
    if (t > BILL - 0.35) [[192, 0], [888, 1]].forEach(([x, i]) => { const q = clamp((t - BILL + 0.35 - i * 0.05) / 0.4); if (q < 1) at2(x + (i ? -1 : 1) * 120 * Math.sin(q * Math.PI), lerp(690, GY - 30, q), () => { rect(-34, -23, 68, 46, "#FFF", 6); line([[-32, -20], [0, 5], [32, -20]], C.creamS, 5); circ(20, 12, 7, C.coral); }, { r: q * TAU * 0.5, s: 1 - 0.45 * q }); });
  }

  // ---------- the land title ----------
  const CHK = w("vo10", 4), TTL = w("vo10", 6), KLw = w("vo10", 7), SEw = w("vo10", 9);
  function deed(t) {
    const paper = () => {
    g.fillStyle = "#0E6E78"; g.fillRect(-20, -20, W + 40, H + 40); halo(540, 800, [1100, 860, 640], ["#117C84", "#158A90", "#1B9A9B"]); rect(-20, 1010, W + 40, 1000, "#0A4F5E"); rect(-20, 1010, W + 40, 14, "#2BB3A8"); for (let i = 0; i < 7; i++) rect(-20, 1120 + i * 118, W + 40, 6, "rgba(0,0,0,.14)");
    at2(540, 800, () => { rect(-306, -282, 612, 590, "rgba(5,30,45,.35)", 18); rect(-306, -296, 612, 590, "#FFFDF4", 16); rect(-306, -296, 612, 92, "#EADFC6", 16); rect(-306, -230, 612, 26, "#EADFC6"); text("LAND TITLE", 0, -232, 56, C.ink); [[-180, 420], [-146, 520], [-112, 470]].forEach(([y, q]) => rect(-262, y, q, 15, "#DCD3EC", 7));
      const vis = pr(t, CHK, 0.3); rect(-270, -72, 540, 150, mix("#EFE8D6", C.yel, vis), 14); rect(-262, -64, 524, 134, "#FFF", 10); text("STATE", -238, -26, 34, "#7A6BA8", { al: "left" });
      const S1 = pr(t, KLw - 0.06, 0.22, E.back), S2 = pr(t, SEw - 0.06, 0.25, E.back); clip(() => box(-262, -18, 524, 86, 8), () => { const c = t > KLw ? null : 1; if (S1 < 1) text("? ? ?", 0, 48 - 110 * S1, 64, "#B7A8D6"); if (S1 > 0 && S2 < 1) text("KUALA LUMPUR", 0, 48 + 110 * (1 - S1) - 110 * S2, 58, BLUS); if (S2 > 0) text("SELANGOR", 0, 48 + 110 * (1 - S2), 66, REDS); });
      [[104, 500], [136, 440]].forEach(([y, q]) => rect(-262, y, q, 15, "#DCD3EC", 7)); line([[-20, 240], [262, 240]], C.ink, 5); text("SIGN HERE", 121, 276, 26, "#7A6BA8"); text("x", -4, 234, 40, C.coral);
    }, { r: -0.025 });
    }; paper();
    // on the desk: a mug and the keys to the new home
    at2(236, 1500, () => { ell(0, 66, 104, 24, "rgba(5,30,45,.4)"); g.beginPath(); g.ellipse(82, -6, 34, 36, 0, 0, TAU); g.lineWidth = 17; g.strokeStyle = C.coralS; g.stroke(); rect(-78, -72, 156, 136, C.coral, 24); rect(40, -72, 38, 136, C.coralS, 20); ell(0, -70, 78, 20, "#FFB3A6"); ell(0, -67, 64, 14, "#5A3116"); [-20, 16].forEach((x, i) => { g.beginPath(); for (let q = 0; q <= 12; q++) { const y = -96 - q * 8, X = x + Math.sin(q * 0.7 + t * 2.4 + i) * 9; q ? g.lineTo(X, y) : g.moveTo(X, y); } g.lineWidth = 8; g.lineCap = "round"; g.strokeStyle = "rgba(255,255,255,.28)"; g.stroke(); }); });
    at2(790, 1520, () => { ell(6, 58, 190, 20, "rgba(5,30,45,.4)"); g.beginPath(); g.arc(0, 0, 46, 0, TAU); g.lineWidth = 13; g.strokeStyle = "#C5C9E6"; g.stroke(); [[0.25, C.yel, C.yelS], [0.75, "#C5C9E6", "#8E93B8"]].forEach(([a, c, d]) => at2(Math.cos(a) * 46, Math.sin(a) * 46, () => { rect(24, -9, 120, 18, c, 6); rect(96, 5, 14, 20, d, 3); rect(122, 5, 14, 26, d, 3); g.beginPath(); g.arc(14, 0, 25, 0, TAU); g.lineWidth = 15; g.strokeStyle = c; g.stroke(); }, { r: a * 0.7 })); at2(-46, 6, () => { poly([[-120, -18], [-68, -62], [-16, -18]], C.coralS); rect(-108, -20, 80, 62, C.cream, 6); rect(-78, 4, 22, 38, C.navyL, 4); line([[-28, 6], [0, 0]], "#C5C9E6", 7); }, { r: -0.12 }); });
    const back = pr(t, CHK - 0.1, 0.18), write = 1 - back, wr = Math.sin(t * 15) * 9 * write, gxx = 1000 + 34 * back, tip = [lerp(720, 812, back) + 60 * write * pr(t, w("vo10", 1), 0.7, E.lin) + wr, lerp(1030, 978, back) + Math.cos(t * 19) * 5 * write];
    bird("goose", gxx, 1168, { t, s: 1.5, f: -1, look: back > 0.5 ? [0.9, -0.4] : [0.8, 0.8], shock: 0.6 * hit(t, CHK, 1), w: 1.6, legs: false }); { const bk = [gxx - 122, 1168 - 256], an = Math.atan2(bk[0] - tip[0], tip[1] - bk[1]), L = Math.hypot(bk[0] - tip[0], bk[1] - tip[1]) + 34; at2(tip[0], tip[1], () => { poly([[0, 0], [-12, -36], [12, -36]], C.ink); rect(-13, -L, 26, L - 34, C.navyL, 9); rect(-13, -L, 9, L - 34, "#8E96E0", 6); rect(-13, -66, 26, 11, C.yel); }, { r: an }); }
    const hk = pr(t, CHK - 0.2, 0.4, E.back), gx = keys(t, [[0, 352], [KLw - 0.1, 470, 0.3], [SEw - 0.1, 590, 0.35]]); if (hk > 0) { bird("hornbill", lerp(-160, 96, hk), 1150, { t, s: 1.45, look: [0.9, -0.6], w: -0.6, open: t < CHK + 0.5 ? 0.7 : 0, legs: false }); hat(lerp(-160, 96, hk), 1150, 1.45, 1, t);
      const LX = lerp(-300, gx, hk), LY = keys(t, [[0, 778], [KLw - 0.1, 826, 0.3]]) + 260 * (1 - hk); g.save(); g.beginPath(); g.arc(LX, LY, 84, 0, TAU); g.clip(); g.translate(LX, LY); g.scale(1.35, 1.35); g.translate(-LX, -LY); paper(); g.restore();
      at2(LX, LY, () => { line([[-66, 66], [-150, 150]], "#7A3B12", 24); g.save(); g.beginPath(); g.arc(0, 0, 92, 0, TAU); g.lineWidth = 18; g.strokeStyle = C.yel; g.stroke();  g.beginPath(); g.arc(0, 0, 66, Math.PI * 1.1, Math.PI * 1.45); g.lineWidth = 9; g.lineCap = "round"; g.strokeStyle = "rgba(255,255,255,.75)"; g.stroke(); g.restore(); }); }
  }

  // ---------- fixed on screen: titles, small print, the ask ----------
  function button(t) {
    const f = w("vo11", 0), n = w("vo11", 1), m = w("vo11", 2), tap = fin("vo11") - 0.1, gone = 1 - pr(t, F - 0.34, 0.16, E.in), k = pr(t, f - 0.05, 0.4, E.back) * gone, p1 = hit(t, tap, 0.35); if (k <= 0) return;
    at2(540, 366, () => { rect(-352, -62, 704, 142, "#8E2340", 44); at2(0, 12 * p1, () => { rect(-352, -74, 704, 138, C.coral, 44); rect(-328, -65, 656, 18, "rgba(255,255,255,.22)", 9); text("Follow senanghomes", 0, 20, 66, "#FFF", { sh: C.coralS }); }); }, { s: k * (1 + 0.04 * hit(t, n, 0.4)) });
    const q = pr(t, m - 0.05, 0.35, E.back) * gone; if (q > 0) at2(540, 494, () => text("for more info", 0, 14, 56, C.cream, { sh: C.ink }), { s: q });
  }
  const big = (s, x, y, size, c) => { g.font = `800 ${size}px Outfit`; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.lineJoin = "round"; g.lineWidth = Math.max(10, size * 0.15); g.strokeStyle = C.ink; g.strokeText(s, x, y); g.strokeText(s, x, y + size * 0.05); g.fillStyle = c; g.fillText(s, x, y); };
  function heads(t) {
    const one = (a, b, s, size, c, sub, sc, { p = 0, ss = 54, d = 0.3 } = {}) => { if (t < a - 0.05 || t >= b) return; const k = a <= 0 ? 1 : pr(t, a - 0.05, d, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in); at2(540, ss > 80 ? 338 : 352, () => big(s, 0, 28, size, c), { s: k * o * (1 + 0.16 * p) }); if (sub) at2(540, ss > 80 ? 452 : 444, () => big(sub, 0, 14, ss, sc), { s: k * o }); };
    if (t > F - 0.2) return one(F - 0.15, 99, "SELANGOR GAVE UP", 98, C.cream, "ITS OWN CAPITAL", C.yel, { ss: 104, d: 0.16 });
    one(0, BACK + 0.15, "SELANGOR GAVE UP", 98, C.cream, "ITS OWN CAPITAL", C.yel, { ss: 104 });
    one(HOP - 0.35, w("vo03", 0) - 0.05, "1880", 150, C.yel, t < SIT ? null : "Kuala Lumpur is the capital", C.cream, { p: hit(t, SIT, 0.4) });
    one(w("vo03", 1), w("vo04", 0) - 0.05, String(Math.round(lerp(1880, 1974, pr(t, w("vo03", 1), w("vo03", 3) - 0.45 - w("vo03", 1), E.io)))), 150, C.yel, t < FED - 0.05 ? null : "KL becomes a federal territory", C.cream, { p: hit(t, GO, 0.4) });
    one(w("vo04", 3), w("vo05", 0) - 0.08, "A HOLE", 140, C.cream, "in the middle of Selangor", C.yel, { p: hit(t, FALL, 0.4) });
    one(w("vo05", 0), Z.arch[0] + 0.15, "NEW CAPITAL", 122, C.cream, t < SA - 0.02 ? null : "Shah Alam, 1978", C.yel, { ss: 66 });
    one(Z.arch[0] + 0.62, UP + 0.02, "ON THE BORDER", 116, C.cream);
    one(UP + 0.05, LINE - 0.35, "THIS ARCH", 130, C.yel, t < BYE - 0.05 ? null : "Selangor's goodbye to KL", C.cream);
    one(LINE - 0.05, FEB - 0.32, "THE LINE", 130, C.cream, "still matters", C.yel, { ss: 66 });
    one(FEB - 0.25, w("vo08", 0) - 0.08, "1 FEBRUARY", 128, C.yel, "same road, same morning", C.cream);
    one(w("vo08", 0), LO - 0.12, "BUYING A HOME?", 112, C.cream); one(LO - 0.05, Z.out[0] + 0.15, "SAME CONDO?", 124, C.yel, t < CO ? "different land office" : "different council bill", C.cream);
    one(Z.out[0] + 0.3, w("vo09", 3) - 0.1, "THE TRICKY PART", 108, C.cream); one(w("vo09", 3) - 0.02, Z.deed[0] + 0.12, "CHERAS", 140, C.yel, t < w("vo09", 6) - 0.05 ? null : "is on both sides", C.cream, { ss: 66 });
    one(Z.deed[0] + 0.3, CHK - 0.08, "BEFORE YOU SIGN", 104, C.cream); one(CHK, Z.home[0] + 0.12, "CHECK THE TITLE", 106, C.yel, "KL or Selangor?", C.cream, { ss: 66 });
  }
  const NOTES = [
    [0.25, BACK, ["Map simplified. Kuala Lumpur is drawn larger."]],
    [HOP, w("vo03", 0) - 0.1, ["Before 1880, the capital was Klang."]],
    [FED, w("vo04", 0) - 0.1, ["Federal Territory of Kuala Lumpur, 1 February 1974."]],
    [MID, Z.arch[0], ["Klang filled in from 1974.", "Shah Alam took over on 7 December 1978."]],
    [ARCH, LINE - 0.3, ["Kota Darul Ehsan, on the Federal Highway.", "Opened 3 January 1982. Drawing simplified."]],
    [FEB, w("vo08", 0) - 0.1, ["Federal Territory Day is a public holiday in", "KL, Putrajaya and Labuan, but not in Selangor."]],
    [CO, Z.out[0], ["The council bill is the assessment tax (cukai taksiran).", "Your Selangor council depends on the address."]],
    [w("vo09", 6), Z.deed[0], ["The Selangor side is run by the Kajang", "or Ampang Jaya council, the KL side by DBKL."]],
    [TTL, Z.home[0], ["Buying new, with no title yet?", "Look for the state in the sale agreement."]],
  ];
  function note(t) { NOTES.forEach(([a, b, ls]) => { if (t < a || t > b + 0.1) return; g.save(); g.globalAlpha *= pr(t, a, 0.25) * (1 - pr(t, b, 0.1)); g.font = "800 28px Outfit"; const nw = Math.max(...ls.map((s) => g.measureText(s).width)) + 44; rect(540 - nw / 2, 1200, nw, 10 + ls.length * 35, "rgba(27,17,71,.62)", 16); ls.forEach((s, i) => text(s, 540, 1232 + i * 35, 28, C.cream)); g.restore(); }); }

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  const spotR = (t, x, y, q) => { const [a, b] = toScr(t, x, y); return { x: a - q / 2, y: b - (q * H) / W / 2, w: q }; };
  function world(t) {
    if (t < Z.arch[0]) return map(t);
    if (inside(t, Z.arch)) { const k = pr(t, ...Z.arch, E.io); return nest(() => map(t), () => road(t), spotR(t, ...ARCHP, 22), k, pr(k, 0, 0.3), 8); }
    if (t < Z.out[0]) return road(t);
    if (inside(t, Z.out)) { const k = 1 - pr(t, ...Z.out, E.io); return nest(() => map(t), () => road(t), spotR(t, ...ARCHP, 22), k, pr(k, 0, 0.3), 8); }
    if (t < Z.deed[0]) return map(t);
    if (inside(t, Z.deed)) return push(() => map(t), () => deed(t), pr(t, ...Z.deed, E.io), 0, 1);
    if (t < Z.home[0]) return deed(t);
    if (inside(t, Z.home)) { const k = 1 - pr(t, ...Z.home, E.io), q = 30; return nest(() => map(t), () => deed(t), { x: 540 - HOME[1] * HOME[0] - q / 2, y: AY - HOME[2] * HOME[0] - (q * H) / W / 2, w: q }, k, pr(k, 0, 0.3), 8); }
    return map(t);
  }
  const scene = (t) => { world(t); heads(t); note(t); button(t); };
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
