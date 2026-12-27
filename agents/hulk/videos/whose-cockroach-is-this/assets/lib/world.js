// The whole film as one function of time, drawn flat on a canvas: frame(t). Helpers and birds come from who-builds-best and the reels after it.
// One walk of one cockroach: the doorstep (shared or yours?) -> all necessary steps -> not on the guest list -> wrap it, wipe it -> the shared pipes -> under the sink -> the doorstep again, loops.
// At a corner the world rolls a quarter turn (TURNS): left of the corner the old room, right of it the new one. DROP is the fall down the drain.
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
  const say = (s, x, y, size, k, { tx = 1, bg = "#FFFFFF", fg = "#E8364F" } = {}) => { if (k > 0) at2(x, y, () => { g.font = `800 ${size}px Outfit`; const w = g.measureText(s).width + size * 0.9, h = size * 1.5; poly([[tx * w * 0.24, h * 0.3], [tx * w * 0.44, h * 0.3], [tx * (w * 0.5 + 34), h * 0.5 + 36]], bg); rect(-w / 2, -h / 2 + 8, w, h, "rgba(27,17,71,.3)", h * 0.4); rect(-w / 2, -h / 2, w, h, bg, h * 0.4); text(s, 0, size * 0.35, size, fg); }, { s: k }); };
  // ---------- the cut list: one walk. At every corner the world rolls a quarter turn, because a cockroach just keeps walking ----------
  const F = Q.film, FL = 960, STEP = 1160, w1 = (v, i) => at(v, i);
  const KICK = w1("vo04", 9) + 0.02, SINKIN = w1("vo06", 10) + 0.06, DROP = [fin("vo06") + 0.16, 0.5], UP = fin("vo08") + 0.14;
  const TURNS = [[fin("vo03") + 0.1, 0.62, 0, 1, 660, 880], [KICK + 0.5, 0.62, 1, 2], [fin("vo05") + 0.22, 0.6, 2, 3, 196, 600], [fin("vo07") + 0.16, 0.6, 4, 5, 920, 540], [UP, 0.62, 5, 6]]; // start, length, from, to, where the hero is before and after
  const roomAt = (t) => { let k = 0; for (const [a, d, , q] of TURNS) if (t >= a + d) k = q; return k === 3 && t >= DROP[0] + DROP[1] ? 4 : k; };
  // ---------- the hero ----------
  const RB = "#C4622D", RD = "#7C3518", RL = "#F0A060", RC = "#F6CF94";
  const smileUp = (x, y, r) => { g.beginPath(); g.arc(x, y + r * 0.35, r * 0.8, Math.PI + 0.2, TAU - 0.2); g.lineWidth = r * 0.4; g.strokeStyle = C.ink; g.lineCap = "round"; g.stroke(); };
  const suitcase = (x, y, s = 1, r = 0) => at2(x, y, () => { line([[-10, 0], [-10, -9], [10, -9], [10, 0]], C.ink, 5); rect(-31, 0, 62, 44, C.coral, 8); rect(-31, 0, 62, 11, C.coralL, [8, 8, 0, 0]); [-18, 14].forEach((q) => rect(q, 0, 6, 44, C.coralS)); circ(2, 26, 8, C.yel); }, { s, r });
  function roach(x, y, t, o = {}) {
    const p = { s: 1.15, f: 1, r: 0, sq: 0, look: [0.6, 0], shock: 0, lid: 0.12, joy: 0, run: 0, hat: 1, bag: 1, tie: 1, arm: null, open: 0, air: 0, mo: 0, sh: 1, sd: 0, party: 0, c: RB, ...o }, ph = t * 24 + p.sd;
    if (p.sh) ell(x, y + 3, 84 * p.s * (1 - clamp(p.air / 400, 0, 0.6)), 9 * p.s, "rgba(12,6,44,.32)");
    at2(x, y - p.air - (p.run ? 6 * Math.abs(Math.sin(ph)) : 0), () => {
      const leg = (hx, hy, i, c) => { const a = p.run ? 20 * Math.sin(ph + i * 2.1) : p.air > 8 ? 14 * Math.sin(t * 30 + i) : 0, u = p.run ? 10 * Math.max(0, Math.cos(ph + i * 2.1)) : 0, fx = hx + (i % 3 - 1) * 22 + a; line([[hx, hy], [(hx + fx) / 2 + (i % 3 - 1) * 12, hy + 4], [fx, -3 - u], [fx + 9, -3 - u]], c, 7); };
      [[-52, -36], [-20, -34], [12, -38]].forEach(([a, b], i) => leg(a + 10, b, i + 4, "#5E2712"));
      at2(0, -52, () => { ell(-24, 8, 72, 31, RD); ell(-28, -3, 76, 32, p.c); clip(() => { g.beginPath(); g.ellipse(-28, -3, 76, 32, 0, 0, TAU); }, () => { ell(-30, -24, 58, 11, RL); line([[-106, 6], [-30, -2], [46, -14]], RD, 4); [-84, -66].forEach((q) => line([[q, -30], [q - 8, 34]], "rgba(90,36,14,.4)", 4)); }); }, { r: -0.2 });
      ell(34, -78, 33, 27, RC, -0.55); ell(28, -80, 12, 9, RD, -0.55);
      [0, 1].forEach((i) => { const w = 9 * Math.sin(t * (p.run ? 15 : 3.4) + i * 1.3 + p.sd), l = p.shock * 26; g.beginPath(); g.moveTo(56 + i * 16, -114); g.bezierCurveTo(60 + i * 26, -168 - l, 96 + i * 24, -176 + w - l, 118 + i * 26 + w, -140 + w - l * 1.6); g.lineWidth = 5; g.strokeStyle = RD; g.lineCap = "round"; g.stroke(); });
      circ(64, -94, 31, p.c); ell(56, -110, 18, 8, RL, -0.4); ell(74, -74, 17, 11, RC, 0.2);
      if (p.open > 0.05) ell(80, -74, 9, 4 + 9 * p.open, "#5A1530"); else { g.beginPath(); g.arc(76, -82, 11, 0.2, Math.PI * 0.75); g.lineWidth = 4; g.strokeStyle = RD; g.lineCap = "round"; g.stroke(); }
      const e = { look: p.look, shock: p.shock, lid: p.lid, blink: p.shock > 0.3 ? 0 : blinkAt(t, 0.9 + p.sd) }; [50, 80].forEach((q) => p.joy ? smileUp(q, -100, 12) : eye(q, -102, 14.5, e, RD));
      if (p.mo) at2(0, 0, () => { [50, 82].forEach((q) => { g.beginPath(); g.arc(q, -101, 19, 0, TAU); g.lineWidth = 6; g.strokeStyle = C.ink; g.stroke(); }); ell(78, -84, 13, 11, "#F3A6A0"); [-1, 1].forEach((q) => ell(78 + q * 15, -70, 19, 8, C.ink, q * 0.35)); }, { a: clamp(p.mo) });
      if (p.tie) { poly([[48, -60], [26, -72], [28, -46]], C.mint); poly([[48, -60], [68, -74], [70, -46]], C.mint); circ(48, -60, 6, C.mintS); }
      [[-58, -34], [-24, -30], [8, -34]].forEach(([a, b], i) => leg(a, b, i, RD));
      const h = p.arm || (p.bag ? [84, -46 + (p.run ? 5 * Math.sin(ph) : 0)] : [70, -36]); limb([36, -52], h, 4, 12, RD, 8); if (p.bag) suitcase(h[0] + 2, h[1] + 3, 0.86, p.run ? 0.25 * Math.sin(ph) : 0.05 * Math.sin(t * 3)); if (p.arm2) limb([30, -56], p.arm2, 0, 6, RD, 8);
      if (p.hat) at2(58, -122, () => { ell(0, 0, 37, 8, C.yelS); rect(-23, -26, 46, 26, C.yel, [8, 8, 0, 0]); rect(-23, -11, 46, 9, C.coral); }, { r: -0.16 - 0.2 * p.shock });
      if (p.party) at2(58, -120, () => { poly([[-19, 2], [19, 2], [0, -46]], [C.mint, C.yel, "#FF9CC8"][p.party % 3]); circ(0, -46, 7, C.cream); }, { r: -0.15 });
    }, { sx: p.s * p.f * (1 + 0.7 * p.sq), sy: p.s * (1 - p.sq), r: p.r });
  }
  const mini = (x, y, t, o) => roach(x, y, t, { s: 0.62, hat: 0, bag: 0, tie: 0, sh: 0, ...o });
  // ---------- the other uninvited ----------
  function rat(x, y, s, t, o = {}) {
    const p = { f: 1, shock: 0, cool: 1, open: 0, sq: 0, ...o }; ell(x, y + 3, 56 * s, 9 * s, "rgba(10,5,40,.4)");
    at2(x, y, () => {
      const w = 12 * Math.sin(t * 2.6); g.beginPath(); g.moveTo(-34, -14); g.bezierCurveTo(-96, 0, -78, -70 + w, -118, -58 + w); g.lineWidth = 10; g.strokeStyle = "#F29BAE"; g.lineCap = "round"; g.stroke();
      [-18, 16].forEach((q) => ell(q + 6, -5, 19, 8, "#F29BAE")); const body = () => { g.beginPath(); g.ellipse(-2, -58, 46, 56, 0, 0, TAU); }; body(); fill("#8D92B8"); clip(body, () => ell(14, -46, 32, 48, "#C9CDE6"));
      circ(-4, -146, 23, "#8D92B8"); circ(-4, -146, 13, "#F29BAE"); circ(36, -150, 23, "#7B80A8"); circ(36, -150, 13, "#F29BAE"); circ(18, -114, 37, "#8D92B8"); poly([[26, -140], [86, -102], [80, -92], [22, -82]], "#8D92B8"); circ(86, -99, 9, "#F29BAE"); if (p.open) ell(56, -84, 12, 4 + 9 * p.open, "#5A1530"); rect(60, -92, 9, 12, "#FFF", 2);
      const e = { look: [0.6, 0], shock: p.shock, lid: 0, blink: 0 }; [18, 46].forEach((q) => eye(q, -124, 12, e, "#7B80A8")); at2(0, -34 * p.shock, () => { rect(2, -136, 60, 9, C.ink, 4); [6, 36].forEach((q) => rect(q, -135, 26, 22, C.ink, 7)); }, { a: p.cool });
      g.beginPath(); g.arc(10, -88, 28, 0.15, Math.PI - 0.15); g.lineWidth = 8; g.strokeStyle = C.yel; g.stroke(); circ(12, -54, 12, C.yel); circ(8, -57, 3, C.yelS); circ(17, -51, 3, C.yelS); limb([-24, -74], [-8 + 4 * Math.sin(t * 6), -40], -16, 6, "#7B80A8", 13);
    }, { sx: s * p.f * (1 + 0.7 * p.sq), sy: s * (1 - p.sq) });
  }
  function termite(x, y, s, t, o = {}) {
    const p = { f: 1, shock: 0, open: 0, sq: 0, ...o }; ell(x, y + 3, 60 * s, 9 * s, "rgba(10,5,40,.4)");
    at2(x, y, () => {
      [-40, -14, 12].forEach((q, i) => line([[q, -30], [q - 12 + i * 8, -14], [q - 14 + i * 12, -2]], "#C98E4C", 8)); ell(-34, -50, 44, 33, "#F7E3BE"); [-52, -34, -16].forEach((q) => line([[q, -78], [q - 5, -22]], "#E3C692", 5)); ell(12, -66, 25, 27, "#F0D3A0"); circ(30, -106, 35, "#E89A45"); ell(20, -124, 16, 8, "#FFC480", -0.4);
      const j = 0.16 * Math.abs(Math.sin(t * 9)) + 0.3 * p.open; [1, -1].forEach((q) => at2(56, -92, () => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(26, -14 * q, 34, 4 * q); g.lineWidth = 9; g.strokeStyle = RD; g.lineCap = "round"; g.stroke(); }, { r: -j * q }));
      const e = { look: [0.6, 0], shock: p.shock, lid: 0.15 * (1 - p.shock), blink: blinkAt(t, 2) }; [24, 50].forEach((q) => eye(q, -114, 12, e, "#B8701F")); [0, 1].forEach((i) => line([[24 + i * 18, -136], [30 + i * 26, -160 + 5 * Math.sin(t * 4 + i)]], RD, 5));
      poly([[4, -78], [48, -74], [38, -34], [10, -38]], C.cream); [[16, -62], [30, -52], [20, -46]].forEach(([a, b]) => circ(a, b, 3.5, C.coral)); limb([20, -56], [66, -52], 0, 10, "#C98E4C", 8); line([[66, -40], [66, -100]], "#D9DEF2", 6); [-9, 0, 9].forEach((q) => line([[66 + q, -98], [66 + q, -120]], "#D9DEF2", 5)); line([[57, -98], [75, -98]], "#D9DEF2", 6);
    }, { sx: s * p.f * (1 + 0.7 * p.sq), sy: s * (1 - p.sq) });
  }
  function mozzie(x, y, s, t, o = {}) {
    const p = { f: 1, shock: 0, ...o }, h = 9 * Math.sin(t * 4); ell(x, y + 3, 40 * s, 7 * s, "rgba(10,5,40,.35)");
    at2(x, y - 34 - h, () => {
      [0.5, 0.95].forEach((r) => at2(-10, -86, () => { g.save(); g.globalAlpha *= 0.6; ell(-44, -20, 52, 17, "#DDF4FF", 0.5); g.restore(); }, { r: r - 0.7, sy: 0.5 + 0.5 * Math.sin(t * 70 + r * 5) }));
      [0, 1, 2].forEach((i) => line([[-4 + i * 8, -52], [-26 + i * 24, -40], [-30 + i * 28, -4]], "#4A3A78", 5)); ell(-22, -40, 17, 44, "#6B57A8", 0.5); [0, 1, 2].forEach((i) => line([[-28 - i * 9, -54 + i * 17], [-8 - i * 9, -44 + i * 17]], "#CDBBFF", 6)); circ(8, -78, 24, "#7C68B8"); circ(24, -110, 27, "#6B57A8"); line([[46, -104], [92, -84]], C.ink, 7);
      const e = { look: [0.6, 0.1], shock: p.shock, lid: 0.3 * (1 - p.shock), blink: 0 }; [16, 40].forEach((q) => eye(q, -116, 11, e, "#4A3A78")); at2(20, -134, () => { ell(0, 0, 30, 7, C.coralS); rect(-18, -24, 36, 24, C.coral, 7); }, { r: -0.15 });
    }, { sx: s * p.f, sy: s });
  }
  // ---------- hats for the birds ----------
  const who = (kind, x, y, o, hat) => { bird(kind, x, y, o); if (hat) at2(x, y - (o.air || 0), hat, { sx: (o.s || 1) * (o.f || 1) * (1 + (o.sq || 0) * 0.7), sy: (o.s || 1) * (1 - (o.sq || 0)), r: o.rot || 0 }); };
  const guard = () => { rect(2, -238, 58, 30, C.navy, 12); rect(-2, -216, 66, 13, C.navyL, 6); poly([[46, -208], [86, -200], [50, -197]], C.ink); circ(31, -225, 8, C.yel); };
  const hard = () => { g.beginPath(); g.arc(30, -200, 37, Math.PI, 0); g.closePath(); fill(C.yel); rect(-14, -206, 92, 12, C.yelS, 6); circ(58, -218, 11, "#FFF"); };
  const band = (c) => () => { line([[-18, -158], [12, -172], [46, -160]], c, 13); };
  const shades = (dy = 0) => () => { line([[-16, -146 + dy], [10, -142 + dy]], C.ink, 6); rect(4, -152 + dy, 48, 27, C.ink, 9); line([[14, -146 + dy], [24, -146 + dy]], "#7C86C8", 5); };
  const slipper = (x, y, s, r) => at2(x, y, () => { rect(-20, -72, 40, 100, "#FF6FA3", 20); rect(-14, -66, 28, 88, "#FF9CC8", 14); line([[-15, -22], [0, -44], [15, -22]], C.cream, 8); }, { s, r });
  // ---------- floors: the neighbours below never pay rent ----------
  const SLAB = "#2B1C64", SLABD = "#1B1046";
  const back = (top, b, sk, x0 = -1800, x1 = 3000) => { rect(x0, -1800, x1 - x0, FL + 1800, top); rect(x0, 500, x1 - x0, FL - 500, b); rect(x0, FL - 34, x1 - x0, 34, sk); };
  const DOWN = {
    tv: (t) => { rect(-120, -46, 116, 46, C.mintS, 12); rect(-126, -76, 22, 76, C.mint, 10); mini(-58, -34, t, { sd: 2, look: [1, -0.2] }); rect(66, -78, 74, 58, C.ink, 8); rect(72, -72, 62, 46, ["#7FD8FF", "#FFE08A", "#FF9CC8"][mod(Math.floor(t * 2.3), 3)], 5); rect(94, -20, 18, 20, C.ink); glow(100, -50, 120, "#BFE9FF", 0.4); },
    nap: (t) => { rect(-120, -34, 200, 34, C.coralS, 10); rect(-126, -70, 14, 70, "#A5673A", 5); mini(-24, -30, t, { lid: 1, look: [0, 0], sd: 3 }); [0, 1].forEach((i) => { const q = mod(t * 0.5 + i / 2, 1); at2(60 + q * 40, -80 - q * 60, () => text("z", 0, 0, 40, C.cream), { a: Math.sin(q * Math.PI) }); }); },
    gym: (t) => { const q = 0.5 + 0.5 * Math.sin(t * 5); mini(-10, 0, t, { sd: 4, shock: 0.4 * q, arm: [56, -70 - 60 * q], arm2: [20, -70 - 60 * q] }); at2(14, -48 - 38 * q, () => { rect(-74, -4, 148, 8, "#A5673A", 4); [-74, 74].forEach((u) => { rect(u - 12, -24, 24, 48, C.coral, 8); }); }); },
    dj: (t) => { rect(-70, -56, 150, 56, C.ink, 8); [-32, 42].forEach((q) => at2(q, -58, () => { ell(0, 0, 30, 8, "#554A9A"); circ(16 * Math.cos(t * 9), 3 * Math.sin(t * 9), 4, C.yel); })); mini(-60, -8 - 10 * Math.abs(Math.sin(t * TAU)), t, { sd: 1, joy: 1, arm: [74, -80 + 10 * Math.sin(t * 12)] }); [0, 1].forEach((i) => { const q = mod(t * 0.8 + i / 2, 1); at2(80 + 30 * i, -90 - 50 * q, () => { circ(0, 0, 8, C.mint); line([[7, 0], [7, -26], [20, -20]], C.mint, 5); }, { a: Math.sin(q * Math.PI) }); }); },
    cook: (t) => { rect(20, -64, 90, 52, "#8E9ACB", 10); rect(10, -70, 110, 10, "#5E6796", 5); poly([[34, -12], [46, -30 + 6 * Math.sin(t * 20)], [60, -10], [76, -32 + 6 * Math.sin(t * 23)], [92, -12]], C.yelS); mini(-62, 0, t, { sd: 5, arm: [92 + 10 * Math.sin(t * 6), -112], look: [0.7, 0.4] }); [0, 1].forEach((i) => { const q = mod(t * 0.6 + i / 2, 1); at2(64 + 12 * Math.sin(q * 6 + i), -84 - 70 * q, () => circ(0, 0, 9 + 8 * q, "#FFF"), { a: 0.4 * (1 - q) }); }); },
  };
  const LIFE = [["tv", "nap"], ["dj", "gym"], ["nap", "tv"], ["cook", "dj"], ["gym", "cook"], ["tv", "nap"], ["tv", "nap"]];
  function under(k, t) {
    rect(-1800, FL, 4800, 2900, SLAB); rect(-1800, FL, 4800, 9, "#5A46A8"); const T = (x) => 1560 + 34 * Math.sin(x / 150 + k);
    g.beginPath(); for (let x = -240; x <= 1320; x += 40) x < -200 ? g.moveTo(x, T(x)) : g.lineTo(x, T(x)); g.lineWidth = 76; g.strokeStyle = SLABD; g.lineCap = "round"; g.stroke();
    [[270, 1484, 330, 176, "#5B3A8E", 0], [k === 3 ? 600 : 800, 1800, 330, 176, "#2F5E8C", 1]].forEach(([x, y, w, h, c, i]) => { line([[x + (i ? -60 : 90), i ? 1580 : 1540], [x, y - 30]], SLABD, 70); rect(x - w / 2 - 14, y - h - 14, w + 28, h + 28, SLABD, 44); clip(() => box(x - w / 2, y - h, w, h, 32), () => { rect(x - w / 2, y - h, w, h, c); glow(x + 40, y - h, 200, "#FFD98A", 0.4); rect(x - w / 2, y - 12, w, 14, "rgba(16,8,48,.45)"); at2(x, y - 12, () => DOWN[LIFE[k][i]](t)); }); });
    const q = mod(t * 0.22 + k * 0.3, 1), x = lerp(-160, 1240, q); mini(x, T(x) + 32, t, { s: 0.5, run: 1, bag: 1, sd: 6, r: Math.cos(x / 150 + k) * 0.2 });
  }
  // ---------- 0: the doorstep. Left is shared, right is somebody's home. Its clock runs through the loop ----------
  const HOPS = [[1.72, 0.2, -138], [w1("vo01", 6) - 0.1, 0.2, 116], [w1("vo01", 8) - 0.04, 0.22, -138], [3.22, 0.26, 0], [w1("vo02", 1) - 0.1, 0.34, -160], [w1("vo03", 1) - 0.06, 0.42, 120]];
  const SIDE = [[1.86, -1], [w1("vo01", 6) + 0.06, 1], [w1("vo01", 8) + 0.14, -1], [3.3, 0], [w1("vo02", 4) - 0.06, -1], [w1("vo03", 1), 0], [w1("vo03", 5) - 0.06, 1]];
  const sideAt = (u) => { let s = 0, a = -99; for (const [q, v] of SIDE) if (u >= q) { s = v; a = q; } return [s, a]; };
  function doorstep(u) {
    back("#4F3DA6", "#6552C4", "#43328F", -1800, 540); back("#8F2A52", "#B53D62", "#6E1C40", 540, 3000);
    rect(60, 516, 90, 16, C.yel, 7); glow(105, 552, 170, "#FFE9A8", 0.4); rect(-330, 610, 250, 350, "#7F6CDB", 10); // the corridor
    rect(956, 560, 180, 150, "#7A2246", 10); rect(966, 570, 160, 130, "#7FD8FF", 6); circ(1040, 620, 24, "#FFE98A"); ell(1050, 700, 90, 34, C.mintS); // the home
    rect(508, 500, 64, 96, SLAB); rect(498, 590, 84, 16, "#5A46A8", 5); g.save(); g.setLineDash([24, 18]); line([[540, 622], [540, FL + 62]], C.yel, 10); g.restore();
    tag("CORRIDOR", 398, 556, 32, "#3A2A86", C.cream); tag("HOME", 664, 556, 32, "#7A1F42", C.cream);
    const [sd, sa] = sideAt(u), deal = u < -2.2, jump = pr(u, -1.62, 0.34, E.io), gx = lerp(352, 156, jump), hx = lerp(738, 975, jump), up = jump > 0 && jump < 1 ? 70 * Math.sin(Math.PI * jump) : 0;
    const gs = sd === -1 ? hit(u, sa, 1.3) : 0, hs = sd === 1 ? hit(u, sa, 1.3) : 0, land = jump >= 1 || jump === 0, pt = u > -0.62;
    const shake = deal ? 0.16 * Math.sin(u * 13) : 0, gl = u > -1.7 && u < -0.6, joy = (s) => (sd === s && u - sa < 1.4 ? 30 * Math.abs(Math.sin((u - sa) * 10)) : 0);
    who("goose", gx, FL + 4, { t: u, s: 1.55, look: sd ? [0.9, 0.5] : deal ? [0.9, 0] : [0.8, 0.5], w: deal ? -0.3 + shake : sd === -1 ? 0.9 : sd === 1 ? -2 + 0.3 * Math.sin(u * 20) : pt ? -0.12 + 0.06 * Math.sin(u * 16) : 1.5, open: gs > 0.1 || joy(1) ? 0.8 : u < 0.72 && pt ? 0.7 : 0.05, shock: Math.max(gs, gl ? 0.9 : 0), sq: 0.08 * gs, air: Math.max(up, joy(1)) || (land ? 0 : 1) }, guard);
    who("hornbill", hx, FL + 4, { t: u, s: 1.42, f: -1, look: sd ? [0.9, 0.5] : deal ? [0.9, 0] : [0.8, 0.5], w: deal ? -0.3 + shake : sd === 1 ? 0.9 : sd === -1 ? -2 + 0.3 * Math.sin(u * 20) : pt ? -0.12 + 0.06 * Math.sin(u * 16 + 1) : 1.5, open: hs > 0.1 || joy(-1) ? 0.8 : u > 0.72 && u < 1.6 ? 0.8 : 0.05, shock: Math.max(hs, gl ? 0.9 : 0), sq: 0.08 * hs, air: Math.max(up, joy(-1)) || (land ? 0 : 1) });
    if (deal) { burst(545, 780, 74, u, -4.75, C.yel, 9); [0, 1, 2].forEach((i) => { const q = mod(u * 0.7 + i / 3, 1); heart(545 + 26 * Math.sin(q * 7 + i), 730 - 170 * q, 0.34 * Math.sin(q * Math.PI), i % 2 ? C.coral : "#FF9CC8"); }); }
    // the hero: arrives by umbrella, hops across the line
    let x = 0, a = 0, sq = 0; HOPS.forEach(([q, d, to], i) => { const k = pr(u, q, d, E.io), from = i ? HOPS[i - 1][2] : 0; if (u >= q) { x = lerp(from, to, k); a = k < 1 ? (i > 2 ? 34 : 64) * Math.sin(Math.PI * k) : 0; sq = 0.16 * hit(u, q + d, 0.25); } });
    if (u > -2.25 && u < TURNS[0][0]) { const fl = pr(u, -2.2, 1.05, (q) => 1 - (1 - q) ** 1.6), sw = fl < 1 ? 0.13 * Math.sin(u * 5) : 0, y = fl < 1 ? lerp(1040, 0, fl) : 0, um = 1 - pr(u, -1.12, 0.22);
      if (um > 0) at2(540 + 40 * sw * 4 + 10, FL - y - 236, () => { line([[0, 0], [0, 150]], C.cream, 7); g.beginPath(); g.moveTo(-104, 14); g.quadraticCurveTo(-88, -72, 0, -76); g.quadraticCurveTo(88, -72, 104, 14); for (let i = 0; i < 4; i++) g.quadraticCurveTo(78 - i * 52, -10, 52 - i * 52, 14); g.closePath(); fill(C.mint); poly([[-26, 0], [0, -74], [26, 0]], "#A6F2DA"); }, { sx: um, r: sw });
      const say0 = sd ? 0 : Math.sin(u * 5.5); roach(540 + x + 40 * sw * 4, FL + 4, u, { r: sw, air: y + a, sq: sq + 0.2 * hit(u, -1.15, 0.3), look: sd ? [0.6, -0.4] : [say0 > 0 ? 0.9 : -0.9, -0.5], joy: sd && u - sa > 0.12 && u - sa < 0.9 ? 1 : 0, shock: hit(u, 0.02, 0.5) * 0.5, run: u > HOPS[4][0] && u < HOPS[4][0] + 0.34 ? 1 : 0, f: u > 3.9 && u < HOPS[5][0] ? 1 : 1, open: u > -1.02 && u < -0.62 ? 0.7 : 0, arm2: um > 0 ? [52, -150] : u < -0.62 ? [30, -130 + 14 * Math.sin(u * 18)] : null });
      say("HI!", 676, 742, 40, pr(u, -1, 0.18, E.back) * (1 - pr(u, -0.62, 0.1)), { tx: -1, fg: C.violet }); }
    say("YOURS!", 454, 660, 44, pr(u, -0.5, 0.2, E.back) * (1 - pr(u, 0.72, 0.1)), { tx: -1 }); say("NO, YOURS!", 742, 660, 44, pr(u, 0.76, 0.2, E.back) * (1 - pr(u, 1.66, 0.1)), { tx: 1 });
    const kt = pr(u, sa, 0.22, E.back); if (sd) { tag(sd < 0 ? "MANAGEMENT" : "OWNER", 540 + (sd < 0 ? -104 : 116), 722 - 6 * Math.sin(u * 6), 33, sd < 0 ? C.yel : C.mint, C.ink, { s: kt }); at2(540 + (sd < 0 ? -104 : 116), 754 - 6 * Math.sin(u * 6), () => poly([[-16, 0], [16, 0], [0, 20]], sd < 0 ? C.yel : C.mint), { s: kt }); }
  }
  // ---------- 1: all necessary steps ----------
  const T13 = w1("vo04", 0), STEPS = w1("vo04", 5) - 0.02;
  function dance(t) {
    back("#45207A", "#5B2C97", "#3A1968"); const b = (t - T13) / 0.5, on = Math.floor(b);
    [[170, C.yel, 0], [560, C.coral, 1.4], [930, C.mint, 2.8]].forEach(([x, c, p]) => at2(x, 500, () => { g.save(); g.globalAlpha *= 0.16; poly([[-14, 0], [14, 0], [120, 460], [-120, 460]], c); g.restore(); rect(-20, -8, 40, 26, C.ink, 7); }, { r: 0.24 * Math.sin(t * 2.1 + p) }));
    at2(540, 508, () => { rect(-226, 4, 452, 182, "rgba(16,8,48,.4)", 16); rect(-226, -4, 452, 182, C.cream, 16); text("BY-LAW 13", 0, 54, 50, C.coralS); [[-150, 0], [-52, 1], [52, 2], [150, 3]].forEach(([x, i]) => { const k = pr(t, w1("vo04", 2 + i) - 0.04, 0.22, E.back); if (k > 0) at2(x, 122, () => { ell(0, -16, 15, 24, C.violet); ell(0, 24, 11, 13, C.violet); }, { s: k, r: i % 2 ? 0.25 : -0.25 }); }); });
    for (let i = 0; i < 6; i++) rect(-20 + i * 188, FL + 6, 180, 44, [C.coral, C.yel, C.mint, "#7FD8FF", "#FF9CC8", "#B79CFF"][mod(i + on, 6)], 8); // the floor lights up on the beat
    const spin = pr(t, STEPS - 0.06, 0.52, E.io), flip = Math.cos(TAU * spin), mv = (p) => { const s = Math.sin(Math.PI * (b + p)); return { sq: 0.05 * Math.cos(TAU * (b + p)), rot: 0.11 * s, air: 1 + 30 * Math.abs(s) + 70 * Math.sin(Math.PI * spin) * (spin < 1 ? 1 : 0), w: s > 0 ? -2.1 : 1.1 }; };
    const kick = pr(t, KICK - 0.16, 0.16, E.in), fly = t > KICK;
    const m1 = mv(0), m2 = mv(0.5); who("goose", 160, FL + 4, { t, s: 1.45, f: flip || 0.01, look: [0.8, 0.2], open: 0.5 + 0.4 * Math.sin(t * 9), ...m1, w: m1.w }, band(C.coral));
    const sk = kick > 0 ? Math.PI * (1.12 + 0.86 * kick) : 0, hide = 8 * Math.sin(Math.PI * b); if (kick <= 0) slipper(396 + hide, 806 - 20 * Math.abs(Math.sin(Math.PI * b)), 0.95, -0.5 + 0.1 * Math.sin(Math.PI * b)); who("hornbill", 500, FL + 4, { t, s: 1.62, f: fly || kick > 0 ? 1 : flip || 0.01, look: [0.9, kick > 0 ? 0.5 : 0], open: fly ? 0.7 : 0.3, ...(kick > 0 ? { rot: -0.16 + 0.42 * kick - 0.26 * pr(t, KICK + 0.1, 0.3), air: 0, sq: 0 } : m2), w: kick > 0 ? lerp(1.6, -0.5, kick) : m2.w }, band(C.mint));
    if (kick > 0) slipper(560 + 215 * Math.cos(sk), 850 + 230 * Math.sin(sk), 1, sk + Math.PI / 2 - 0.2);
    if (!fly) { if (t < TURNS[0][0] + TURNS[0][1]) return; const m = mv(0.25), arrive = pr(t, TURNS[0][0] + TURNS[0][1], 0.3); roach(880, FL + 4, t, { f: spin > 0 && spin < 1 ? flip || 0.01 : -1, ...m, r: m.rot * 1.4, air: (m.air - 1) * arrive, joy: 1, bag: 0, arm: [70, -60 - 50 * Math.max(0, Math.sin(Math.PI * b))], arm2: [52, -60 - 50 * Math.max(0, -Math.sin(Math.PI * b))] }); suitcase(1032, FL - 50, 1); }
    else { const k = (t - KICK) / 0.62; at2(860 + 420 * k, FL - 60 - 620 * k + 200 * k * k, () => roach(0, 60, t, { sh: 0, shock: 1, open: 1, hat: 0, bag: 0, arm: [74, -120], arm2: [10, -130], sd: 1 }), { r: 9 * k }); at2(858 + 330 * k, FL - 170 - 520 * k + 420 * k * k, () => { ell(0, 0, 40, 9, C.yelS); rect(-25, -28, 50, 28, C.yel, 8); rect(-25, -12, 50, 10, C.coral); }, { r: 5 * k }); }
    burst(800, 880, 90, t, KICK, "#FFFBE6", 11);
  }
  // ---------- 2: the door. Not on the list ----------
  const LAND = TURNS[1][0] + 0.86, LIST = w1("vo05", 6) - 0.02;
  function door2(t) {
    back("#131C4D", "#1D2A6B", "#111842"); for (let i = 0; i < 9; i++) circ(40 + i * 127, 524 + 60 * rnd(i), 3 + 2 * rnd(i + 4), "#8FA0E8");
    rect(930, 610, 200, 350, "#0E1440", 8); rect(944, 624, 180, 336, "#B53D62", 6); circ(966, 800, 10, C.yel); const nb = 0.75 + 0.25 * Math.sin(t * 17) * (rnd(Math.floor(t * 7)) > 0.8 ? 1 : 0.1); glow(800, 560, 150, "#FF7FB0", 0.5 * nb); tag("HOME", 800, 560, 46, "#2A1140", "#FF9CC8");
    at2(430, 506, () => { rect(-196, 6, 392, 226, "rgba(8,4,32,.5)", 14); rect(-196, -2, 392, 226, C.cream, 14); rect(-60, -16, 120, 30, "#8E9ACB", 8); text("GUEST LIST", 0, 54, 42, C.ink); [["TERMITES", 0], ["RATS", 1], ["INSECTS", 2]].forEach(([s, i]) => { const k = pr(t, w1("vo05", i) + 0.1, 0.18), y = 102 + i * 48; text(s, -150, y, 40, "#6A5F98", { al: "left" }); if (k > 0) line([[-158, y - 13], [-158 + 300 * k, y - 15]], C.coralS, 9); }); }, { r: -0.02 + 0.03 * hit(t, LIST, 0.5) * Math.sin(t * 40) });
    const no = pr(t, LIST, 0.18, E.in); if (t > LIST - 0.18) at2(470, 640, () => { rect(-140, -56, 280, 112, "rgba(255,246,227,.9)", 16); g.lineWidth = 10; g.strokeStyle = C.coralS; box(-134, -50, 268, 100, 14); g.stroke(); text("SORRY!", 0, 27, 72, C.coralS); }, { s: lerp(2.4, 1, no), a: no, r: -0.13 }); burst(470, 640, 170, t, LIST, "#FFFBE6", 12);
    [[116, 0], [806, 1]].forEach(([x]) => { rect(x - 7, 836, 14, 124, C.yelS, 5); circ(x, 830, 13, C.yel); ell(x, FL - 2, 30, 8, C.yelS); }); const sad = t > LIST ? 1 : 0, sh = (i) => hit(t, w1("vo05", i) + 0.08, 0.7);
    const jig = (p) => 10 * Math.abs(Math.sin(t * 7 + p)) * (1 - sad); termite(630, FL + 2 - jig(0), 1.06, t, { shock: Math.max(sh(0), 0.8 * sad), open: sh(0) }); rat(470, FL + 2 - jig(1), 1.02, t, { shock: Math.max(sh(1), 0.8 * sad), open: Math.max(sh(1), 0.5 * sad) }); mozzie(318, FL + 2, 1.05, t, { shock: Math.max(sh(2), 0.8 * sad) });
    g.beginPath(); g.moveTo(116, 846); g.bezierCurveTo(300, 930, 620, 930, 806, 846); g.lineWidth = 17; g.strokeStyle = C.coralS; g.stroke(); g.lineWidth = 7; g.strokeStyle = C.coral; g.stroke();
    if (t < TURNS[2][0]) { const f = clamp((t - LAND + 0.5) / 0.5), y = lerp(760, 0, E.in(f)), bo = t > LAND ? 60 * Math.abs(Math.sin((t - LAND) * 8)) * Math.exp(-(t - LAND) * 7) : 0, mo = pr(t, w1("vo05", 3) - 0.2, 0.2, E.back); if (f > 0) roach(196, FL + 4, t, { air: y + bo, r: f < 1 ? 7 * (1 - f) : 0, sq: 0.3 * hit(t, LAND, 0.35), hat: 0, bag: 0, mo, shock: f < 1 ? 1 : 0.5 * sad, look: [0.9, -0.3], lid: 0.2, arm: mo && !sad ? [66, -70] : null }); burst(196, FL - 20, 80, t, LAND, "#8FA0E8", 8); }
    const nod = hit(t, LIST, 0.5); who("hornbill", 938, FL + 4, { t, s: 1.56, f: -1, look: [0.8, 0], w: t > LIST - 0.3 ? -0.2 + 0.3 * nod : 0.5, open: t > LIST ? 0.6 : 0.05, sq: 0.06 * nod }, shades(-3 * nod));
  }
  // ---------- 3: the kitchen. Wrap it, then wipe up ----------
  const WRAP = w1("vo06", 1) - 0.02, TIGHT = w1("vo06", 4) + 0.02, MOP = w1("vo06", 6) - 0.05, BX = 392, HOLE = 920;
  function kitchen(t) {
    back("#0F5A58", "#177A74", "#0C4A48"); for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) rect(-60 + i * 104, 640 + j * 92, 96, 84, (i + j) % 2 ? "#1B8780" : "#19807A", 6);
    rect(640, 516, 330, 104, "#F0D3A0", 10); [0, 1, 2].forEach((i) => rect(652 + i * 106, 528, 98, 80, "#D9B273", 7)); [0, 1, 2].forEach((i) => circ(688 + i * 106 + 40, 596, 6, C.ink)); rect(150, 540, 220, 14, "#F0D3A0", 5); [[180, C.coral], [240, C.yel], [300, C.mint]].forEach(([x, c]) => rect(x - 20, 496 + 6, 40, 38, c, 8));
    const ph = clamp((t - WRAP) / (TIGHT - WRAP)), an = ph * TAU * 2.25 + 0.3, k = pr(t, TIGHT - 0.04, 0.22, E.back), beh = Math.sin(an) < 0 && ph > 0 && ph < 1, moved = pr(t, TIGHT + 0.12, 0.4, E.io);
    const mk = pr(t, MOP + 0.1, w1("vo06", 10) - MOP - 0.05, E.io), hx = ph <= 0 ? 760 : ph < 1 ? BX + 268 * Math.cos(an) : lerp(BX + 268 * Math.cos(0.3 + TAU * 2.25), lerp(560, 800, mk), moved), dir = ph > 0 && ph < 1 ? (Math.sin(an) > 0 ? -1 : 1) : t > TIGHT + 0.1 ? 1 : -1;
    const owner = () => who("hornbill", hx, FL + (beh ? -8 : 6), { t, s: beh ? 1.36 : 1.55, f: dir, look: [0.8, 0.4], w: t > MOP - 0.1 ? 0.25 + 0.2 * Math.sin(t * 14) : ph > 0 && ph < 1 ? -0.1 : 0.4, open: ph > 0 && ph < 1 ? 0.5 : 0.15, air: ph > 0 && ph < 1 ? 1 + 20 * Math.abs(Math.sin(t * 20)) : t > MOP ? 1 + 10 * Math.abs(Math.sin(t * 16)) : 0, rot: ph > 0 && ph < 1 ? 0.1 * dir : 0 }, band(C.yel)); if (beh) owner();
    // the leak is soaked up before the drain: refuse may not go down a drain, by-law 26(6)(a). The guests jump in by themselves
    const pud = pr(t, 17.4, 1.6, E.io), L = lerp(BX + 60, HOLE - 90, mk), R = lerp(BX + 60, HOLE - 90, pud); if (R - L > 6) { ell((L + R) / 2, FL + 2, (R - L) / 2 + 24, 15, "#9BC53D"); ell((L + R) / 2 - 20, FL - 3, (R - L) / 3, 6, "#C8E86B"); }
    // the bag, before and after
    at2(BX, FL, () => {
      const sq = k > 0 ? 1 : 1 + 0.03 * Math.sin(t * 9); if (k <= 0) { const junk = (x, y, r, fn) => at2(x, y, fn, { r }); junk(-70, -262, -0.3, () => { g.beginPath(); g.arc(0, 0, 46, 0.3, Math.PI - 0.1); g.lineWidth = 20; g.strokeStyle = C.yel; g.stroke(); }); junk(64, -280, 0.4, () => { line([[-50, 0], [40, 0]], C.cream, 8); [-28, -8, 12].forEach((q) => line([[q, -16], [q + 6, 16]], C.cream, 6)); poly([[40, 0], [66, -18], [66, 18]], C.cream); circ(-58, 0, 15, C.cream); }); junk(-4, -266, 0.1, () => { rect(-26, -40, 52, 66, C.coral, 8); rect(-26, -24, 52, 16, C.cream); }); }
      const bag = () => { g.beginPath(); if (k <= 0) { g.moveTo(-122, -236); g.bezierCurveTo(-178, -150, -168, -10, -120, 0); g.lineTo(120, 0); g.bezierCurveTo(168, -10, 178, -150, 122, -236); g.quadraticCurveTo(60, -206, 0, -226); g.quadraticCurveTo(-60, -206, -122, -236); } else { const n = lerp(120, 26, k); g.moveTo(-n, -232); g.bezierCurveTo(-150, -190, -150, -10, -108, 0); g.lineTo(108, 0); g.bezierCurveTo(150, -10, 150, -190, n, -232); g.closePath(); } }; bag(); fill("#3B4270"); clip(bag, () => { ell(-60, -120, 40, 110, "#4E578F", 0.15); ell(96, -90, 40, 120, "#2A2F55", -0.1); const n = k > 0 ? 5 : Math.floor(ph * 4.5); for (let i = 0; i < n; i++) { line([[-180, -34 - i * 42], [180, -52 - i * 42]], C.mint, 15); line([[-180, -38 - i * 42], [180, -56 - i * 42]], "#A6F2DA", 4); } });
      if (k > 0) { [[-1], [1]].forEach(([q]) => at2(0, -240, () => { ell(44, -22, 44, 26, C.coral, -0.4); ell(44, -22, 24, 12, C.coralS, -0.4); poly([[0, 0], [58, 34], [38, 50]], C.coral); }, { sx: q * k, sy: k })); circ(0, -240, 18 * k, C.coralL); }
    }, { sx: 1 - 0.1 * hit(t, TIGHT, 0.3), sy: 1 + 0.08 * hit(t, TIGHT, 0.3) });
    // the party on top gets thrown out of its own buffet
    [[-86, 1, 700], [10, 2, 800], [92, 0, 860]].forEach(([dx, i, tx]) => { const f = clamp((t - TIGHT - 0.02 - i * 0.03) / 0.5), slide = pr(t, MOP + 0.32 + i * 0.12, 0.62, E.in), hero = i === 0, arr = TURNS[2][0] + TURNS[2][1]; if (hero && t < arr) return; const gone = pr(t, SINKIN + (hero ? 0.06 : -0.3 + 0.1 * i), 0.2, E.in);
      const x = f <= 0 ? (hero ? lerp(600, BX + dx, pr(t, arr, 0.24)) : BX + dx) : lerp(lerp(BX + dx, tx, f), HOLE, slide), y = f <= 0 ? (hero ? 270 * pr(t, arr, 0.24, E.back) : 262) + 9 * Math.abs(Math.sin(t * 9 + i * 2)) : f < 1 ? 262 * (1 - f) + 190 * Math.sin(Math.PI * f) : slide > 0.8 ? 46 * Math.sin(Math.PI * clamp((slide - 0.8) / 0.2)) : 0;
      clip(() => { g.beginPath(); g.rect(-400, -600, 2000, FL + 600 + 3); }, () => roach(x, FL + 2 + 150 * gone, t, { s: hero ? 1.15 : 0.8, air: y, hat: 0, party: hero ? 0 : i, bag: 0, tie: hero, joy: f <= 0 ? 1 : 0, shock: f > 0 ? 1 : 0, open: f > 0 ? 0.8 : 0.4, r: f > 0 && f < 1 ? 8 * f : 0, run: slide > 0 && gone <= 0 ? 1 : 0, sd: i, f: hero && f <= 0 ? -1 : 1, arm: f <= 0 ? [72, -84 + 12 * Math.sin(t * 13 + i)] : [70, -110], arm2: f > 0 ? [10, -118] : null })); });
    [HOLE].forEach((x) => { rect(x - 58, FL - 3, 116, 13, "#8E9ACB", 5); for (let i = 0; i < 5; i++) rect(x - 48 + i * 21, FL - 1, 12, 9, C.ink, 3); });
    if (!beh) owner(); if (t > MOP - 0.1) { const mx = hx + 118 + 16 * Math.sin(t * 15); line([[hx + 40, 760], [mx, FL - 26]], "#C98E4C", 13); [-34, -17, 0, 17, 34].forEach((q) => line([[mx, FL - 32], [mx + q + 6 * Math.sin(t * 15 + q), FL - 2]], C.cream, 14)); [0, 1, 2, 3].forEach((i) => { const q = mod(t * 2 + i / 4, 1); circ(mx + 40 + i * 18 * q, FL - 20 - 70 * q, 11 * (1 - q), "#E8FBFF"); }); }
    burst(BX, FL - 240, 130, t, TIGHT, "#FFFBE6", 12);
  }
  // ---------- down the drain: one fall through two rooms ----------
  const FALL = [SINKIN + 0.12, 0.86], fallY = (t) => lerp(-960, FL, clamp((t - FALL[0]) / FALL[1]) ** 1.7), GLASS = "rgba(127,216,255,.24)";
  const shaft = (y0, y1) => { rect(HOLE - 66, y0, 132, y1 - y0, "#16305A"); rect(HOLE - 66, y0, 14, y1 - y0, "#8E9ACB"); rect(HOLE + 52, y0, 14, y1 - y0, "#5E6796"); rect(HOLE - 40, y0, 12, y1 - y0, GLASS); };
  const faller = (t, dy) => { if (t > FALL[0] && t < FALL[0] + FALL[1]) roach(HOLE, fallY(t) + dy, t, { sh: 0, hat: 0, bag: 0, shock: 1, open: 1, r: 0.5 * Math.sin(t * 12), arm: [70, -130], arm2: [8, -136] }); };
  // ---------- 4: the pipe line. Shared, so the management's ----------
  const MGMT = w1("vo07", 6) - 0.06, SHUT = w1("vo07", 7) + 0.02, SPL = FALL[0] + FALL[1];
  function pipes(t) {
    back("#35265F", "#3F2E70", "#2A1D4E"); for (let j = 0; j < 9; j++) for (let i = -8; i < 14; i++) if (rnd(i * 5 + j * 11) > 0.72) rect(i * 130 + (j % 2) * 65, 20 + j * 56, 118, 44, "#44337A", 6);
    shaft(-1800, 580); rect(-1800, 548, 4800, FL - 548, "#C9713A"); rect(-1800, 574, 4800, FL - 574, "#0F2C4C"); rect(-1800, 574, 4800, 20, "#0A1F38"); for (let i = -12; i < 24; i++) rect(i * 128, 596, 4, FL - 596, "#17395F"); rect(-1800, FL - 26, 4800, 26, "#2B6F96"); rect(-1800, FL - 26, 4800, 6, "#7FD8FF");
    [-560, 24, 1090].forEach((x) => { rect(x - 24, 530, 48, FL - 516, "#8F4A22", 8); rect(x - 24, 530, 14, FL - 516, "#E59A5E", 8); [560, 700, 840].forEach((y) => circ(x + 6, y, 7, "#5E2D12")); }); rect(HOLE - 66, 540, 132, 46, "#0F2C4C"); // the shaft opens into the pipe
    tag("SHARED PIPES", 300, 640, 40, C.cream, C.violet, {}); circ(116, 640, 26, C.coral); rect(84, 632, 64, 16, C.violet, 4);
    const lit = pr(t, MGMT, 0.16), away = pr(t, SHUT + 0.12, 0.7, E.in), tx = lerp(-760, 330, pr(t, 21.55, 0.95, E.out)) - 1300 * away, mv = t < 22.4 || away > 0 ? 1 : 0, sk = lit > 0 ? 1 : 0;
    at2(tx, FL - 24 + (mv ? 3 * Math.sin(t * 50) : 0), () => { // the train
      [-250, -170, 170, 250].forEach((q) => { circ(q, -12, 22, C.ink); circ(q + 9 * Math.cos(tx / 22), -12 + 9 * Math.sin(tx / 22), 5, "#8E9ACB"); }); rect(-326, -238, 652, 218, C.coral, [44, 78, 16, 16]); rect(-326, -74, 652, 20, C.cream); text("PIPE LINE", -40, -32, 32, "#FFF"); rect(286, -106, 46, 30, C.yel, 12); if (mv && !away) glow(380, -90, 160, "#FFE9A8", 0.6);
      [[-226, 1], [-66, 2], [94, 3], [240, 4]].forEach(([x, i]) => { const ww = i === 4 ? 96 : 136; clip(() => box(x - ww / 2, -212, ww, 122, 16), () => { rect(x - ww / 2, -212, ww, 122, "#FFE3A3"); if (i === 2) at2(x - 6, -84, () => rat(0, 40, 0.62, t, { shock: sk })); else roach(x - 26, -78, t, { s: 0.68, sh: 0, bag: 0, hat: i === 4 ? 1 : 0, party: 0, tie: i === 3, sd: i, shock: sk, open: sk * 0.7, look: sk ? [0.9, -0.6] : [0.3, 0.2 * i - 0.4], lid: i === 1 && !sk ? 0.55 : 0.1, arm: [58 + 3 * Math.sin(t * 5), -150] }); }); if (i !== 4) line([[x + 14, -212], [x + 14, -186]], C.ink, 6); });
    });
    // the inspector comes in from above
    const dn = pr(t, MGMT - 0.12, 0.26, E.back), hx = 640; rect(hx - 74, 536, 148, 44, dn > 0 ? "#0A1F38" : "#8F4A22", 6);
    if (dn > 0) clip(() => { g.beginPath(); g.rect(-1800, 556, 4800, 1000); }, () => { g.save(); g.globalAlpha *= 0.42 * lit; const lx = hx - 46, ly = lerp(400, 758, dn); poly([[lx, ly - 14], [lx, ly + 22], [-700, FL + 60], [-700, 610]], "#FFF3B8"); g.restore(); who("goose", hx, lerp(140, 432, dn), { t, s: 1.62, rot: Math.PI, legs: false, air: 0.01, look: [0.9, -0.3], open: t > MGMT + 0.05 && t < MGMT + 0.7 ? 0.4 + 0.5 * Math.abs(Math.sin(t * 17)) : 0.1, w: 1.2 }, hard); });
    say("TICKETS?", 812, 690, 46, pr(t, MGMT + 0.12, 0.2, E.back) * (1 - pr(t, SHUT - 0.04, 0.1)), { tx: -1 });
    const sh = pr(t, SHUT, 0.16, E.in), bn = 14 * hit(t, SHUT + 0.16, 0.4) * Math.abs(Math.sin((t - SHUT) * 26)); if (sh > 0) clip(() => { g.beginPath(); g.rect(-1800, 574, 4800, FL - 574); }, () => at2(736, lerp(200, 0, sh) * -2 - bn, () => { for (let i = 0; i < 4; i++) rect(-60 + i * 36, 574, 15, FL - 574, "#8E9ACB", 5); [640, 890].forEach((y) => rect(-70, y, 146, 18, "#5E6796", 6)); tag("CLOSED", 14, 692, 44, C.coral, "#FFF"); })); burst(736, FL - 10, 110, t, SHUT + 0.16, "#FFFBE6", 9);
    // the hero lands, then his hat, then his luggage
    faller(t, 0); if (t >= SPL && t < TURNS[3][0]) { const hat = t > SPL + 0.36, bag = t > SPL + 0.62; roach(HOLE, FL + 2, t, { sq: 0.32 * hit(t, SPL, 0.4) + 0.12 * hit(t, SPL + 0.36, 0.25), hat: hat ? 1 : 0, bag: bag ? 1 : 0, f: t > SPL + 0.75 ? -1 : 1, look: lit > 0 ? [0.9, -0.6] : [0.7, 0], shock: lit > 0 ? 0.7 * (1 - pr(t, SHUT + 0.2, 0.3)) : hit(t, SPL, 0.5), joy: 0 }); }
    if (t > SPL - 0.1 && t < SPL + 0.36) at2(HOLE + 50, lerp(540, FL - 158, pr(t, SPL - 0.1, 0.46, E.in)), () => { ell(0, 0, 40, 9, C.yelS); rect(-25, -28, 50, 28, C.yel, 8); rect(-25, -12, 50, 10, C.coral); }, { r: (SPL + 0.36 - t) * 8 }); if (t > SPL + 0.16 && t < SPL + 0.62) suitcase(HOLE + 84, lerp(560, FL - 60, pr(t, SPL + 0.16, 0.46, E.in)), 1, (SPL + 0.62 - t) * 6);
    for (let i = 0; i < 9; i++) { const q = (t - SPL) / 0.6; if (q > 0 && q < 1) drop(HOLE + (i - 4) * 44 * q, FL - 16 - 190 * Math.sin(Math.PI * q) * (0.5 + 0.5 * rnd(i)), 1 - q); }
  }
  // ---------- 5: before you buy, look under the sink ----------
  const OPEN = w1("vo08", 4) + 0.02, EAT = w1("vo08", 8) + 0.02, SLAM = w1("vo08", 13) + 0.12;
  function viewing(t) {
    back("#8A3F1B", "#A9532A", "#6E3012"); for (let i = 0; i < 9; i++) rect(-20 + i * 128, 500, 44, FL - 534, "#B25B30"); const arr = TURNS[3][0] + TURNS[3][1];
    rect(516, 540, 20, 76, "#D9DEF2", 8); g.beginPath(); g.arc(566, 548, 40, Math.PI, 0); g.lineWidth = 20; g.strokeStyle = "#D9DEF2"; g.stroke(); rect(596, 546, 20, 26, "#D9DEF2", 6); [486, 566].forEach((x) => rect(x - 16, 596, 32, 18, C.coral, 6)); // the tap
    rect(236, 640, 608, FL - 640, "#5B2410", 10); const q = t < SLAM - 0.12 ? 0.07 * (t > arr ? 1 : 0) + 0.93 * pr(t, OPEN, 0.36, E.back) : 1 - pr(t, SLAM - 0.12, 0.12, E.in), bump = hit(t, SLAM, 0.5);
    clip(() => { g.beginPath(); g.rect(256, 660, 568, 280); }, () => {
      rect(256, 660, 568, 280, "#7A3FA8"); for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) circ(280 + i * 50 + (j % 2) * 25, 684 + j * 56, 6, "#8E55BA"); rect(256, 912, 568, 30, "#4A2470"); g.beginPath(); g.moveTo(770, 650); g.lineTo(770, 760); g.bezierCurveTo(770, 840, 700, 840, 700, 770); g.lineTo(700, 740); g.lineTo(840, 740); g.lineWidth = 24; g.strokeStyle = "#B9C1E6"; g.lineJoin = "round"; g.stroke();
      line([[540, 650], [540, 690]], C.yelS, 5); poly([[512, 716], [568, 716], [554, 688], [526, 688]], C.yel); glow(540, 730, 240, "#FFE08A", 0.75); rect(312, 684, 84, 62, C.yelS, 5); rect(320, 692, 68, 46, C.cream, 3); mini(346, 740, 0.5, { s: 0.3 }); // a family portrait
      const wave = t > EAT ? 1 : 0, up = 10 * Math.abs(Math.sin(t * 9)) * wave; roach(396, 916 - up, t, { s: 0.84, bag: 0, hat: 0, sd: 1, shock: t > OPEN + 0.1 && !wave ? 0.8 : 0, open: wave ? 0.4 + 0.5 * Math.abs(Math.sin(t * 15)) : 0, lid: wave ? 0.35 : 0.1, arm: wave ? [80, -130 + 14 * Math.sin(t * 20)] : [76, -52], look: [0.7, -0.3] });
      roach(690, 916, t, { s: 0.84, f: -1, bag: 0, hat: 0, tie: 0, sd: 2, shock: t > OPEN + 0.1 ? 0.7 : 0, open: 0.2, arm: [76, -52] }); at2(640, 806, () => { [-1, 1].forEach((k) => poly([[0, 0], [22 * k, -14], [22 * k, 14]], "#FF9CC8")); circ(0, 0, 7, C.coral); }); // her bow
      if (t > arr + 0.3) roach(302, 922, t, { s: 0.74, sd: 0, joy: t < EAT ? 1 : 0, look: [0.8, 0] });
      [500, 580].forEach((x, i) => mini(x - 18, 884 - 12 * Math.abs(Math.sin(t * 8 + i)), t, { s: 0.46, sd: 3 + i, shock: t > OPEN + 0.1 ? 0.5 : 0, f: i ? -1 : 1, party: i + 1 }));
      rect(436, 858, 208, 14, C.cream, 5); poly([[440, 866], [640, 866], [628, 906], [612, 880], [580, 908], [548, 880], [516, 908], [484, 880], [456, 906]], C.coral); [470, 540, 610].forEach((x) => ell(x, 856, 24, 6, "#D9DEF2")); at2(540, 846, () => { circ(0, -8, 17, "#C98E4C"); circ(-8, -14, 3, C.cream); circ(6, -4, 3, C.cream); }); [470, 610].forEach((x) => ell(x, 850, 13, 7, C.yel));
    });
    [[256, 1], [824, -1]].forEach(([x, d]) => at2(x, 660, () => { rect(0, 0, 284, 280, q > 0.76 ? "#C98E4C" : "#E0A867", 8); rect(26, 26, 232, 228, q > 0.76 ? "#B87C3C" : "#CE934F", 6); circ(258, 140, 11, C.ink); }, { sx: d * lerp(1, -0.32, q), sy: 1 + 0.02 * bump }));
    rect(212, 612, 656, 34, C.cream, 8); rect(212, 640, 656, 8, C.creamS); const sg = pr(t, SLAM + 0.08, 0.22, E.back); if (sg > 0) at2(540, 700, () => { line([[-60, 34], [0, 0], [60, 34]], C.cream, 6); rect(-122, 34, 244, 104, C.coralS, 14); rect(-114, 42, 228, 88, C.coral, 10); text("SOLD", 0, 112, 74, "#FFF"); }, { s: sg, r: 0.16 * Math.sin((t - SLAM) * 11) * Math.exp(-(t - SLAM) * 2.5) }); burst(540, 800, 260, t, SLAM, "#FFFBE6", 14);
    // the hero slips in between the doors
    if (t >= arr && t < arr + 0.32) { const k = pr(t, arr, 0.3, E.io); roach(540, lerp(FL + 4, 932, k), t, { s: lerp(1.15, 0.74, k), run: 1 }); }
    const see = t > OPEN + 0.12 ? 1 : 0, bl = t > SLAM ? 1 : 0, look = pr(t, w1("vo08", 3) - 0.1, 0.4, E.io), back2 = 14 * bump;
    who("hornbill", 118 - back2, FL + 4, { t, s: 1.48, rot: 0.14 * look * (1 - see), look: bl ? [0.9, 0.1] : [0.8, 0.6], shock: see && !bl ? 0.9 * hit(t, OPEN + 0.12, 2.4) : hit(t, SLAM, 0.8), open: see ? 0.4 : 0.05, w: bl ? 1.6 : 0.1 }); if (!bl) at2(222, 800 + 6 * Math.sin(t * 3), () => { line([[0, 34], [-22, 84]], "#A5673A", 15); circ(0, 0, 42, C.ink); circ(0, 0, 33, "#BFE9FF"); ell(-10, -12, 12, 7, "#FFF", -0.6); }, { r: 0.1 });
    who("king", 968 + back2, FL + 4, { t, s: 1.72, f: -1, look: see ? [0.8, 0.4] : [0.8, -0.3], shock: see ? 0.8 * (1 - 0.6 * bl) : 0, w: bl ? -1.9 + 0.12 * Math.sin(t * 9) : 0.4, open: 0.2 }, () => { poly([[24, -68], [44, -70], [40, -30], [32, -22], [25, -31]], C.coral); }); if (see) [0, 1].forEach((i) => { const u = mod(t * 1.4 + i / 2, 1); drop(990 + 34 * i, 730 + 60 * u, 0.8 * Math.sin(u * Math.PI)); });
    say("WE'RE EATING!", 520, 566, 46, pr(t, EAT, 0.2, E.back) * (1 - pr(t, SLAM - 0.14, 0.1)), { tx: -1 });
  }
  // ---------- the call to action (senanghomes, as a button) and the titles ----------
  function button(t) {
    const f = at("vo09", 0), n = at("vo09", 1), m = at("vo09", 2), tap = fin("vo09") + 0.04, gone = 1 - pr(t, F - 0.52, 0.2, E.in), k = pr(t, f - 0.05, 0.4, E.back) * gone, p1 = hit(t, tap, 0.35); if (k <= 0) return;
    at2(540, 331, () => { rect(-352, -62, 704, 142, "#8E2340", 44); at2(0, 12 * p1, () => { rect(-352, -74, 704, 138, C.coral, 44); rect(-328, -65, 656, 18, "rgba(255,255,255,.22)", 9); text("Follow senanghomes", 0, 20, 66, "#FFF", { sh: C.coralS }); }); }, { s: 0.88 * k * (1 + 0.04 * hit(t, n, 0.4)) });
    const q = pr(t, m - 0.05, 0.35, E.back) * gone; if (q > 0) at2(540, 426, () => text("for more information like this", 0, 12, 42, C.cream, { sh: C.ink }), { s: q });
  }
  function heads(t) {
    const fit = (s, z) => { g.font = `800 ${z}px Outfit`; return Math.min(z, (z * 800) / g.measureText(s).width); }, one = (a, b, s, size, c, sub, sc, { ss = 50, sa = a } = {}) => { if (b < 90) b -= 0.05; if (t < a - 0.05 || t >= b) return; size = fit(s, size); if (sub) ss = fit(sub, ss); const k = a <= 0 ? 1 : pr(t, a - 0.05, 0.3, E.back), o = 1 - pr(t, b - 0.12, 0.12, E.in), u = a <= 0 ? 1 : pr(t, sa - 0.05, 0.3, E.back); at2(512, 322, () => text(s, 0, 28, size, c, { sh: C.ink }), { s: k * o }); if (sub && u > 0) at2(512, 446, () => text(sub, 0, 14, ss, sc, { sh: C.ink }), { s: u * o }); };
    const w = (v, i) => at(v, i) - 0.02, A = C.cream, Y = C.yel, T1 = ["WHOSE COCKROACH", 104, A, "IS THIS?", Y, { ss: 114 }];
    if (t > F - 0.38) return one(F - 0.33, 99, ...T1);
    one(0, w("vo02", 0) - 0.1, ...T1);
    one(w("vo02", 0), w("vo03", 0) - 0.1, "IN THE CORRIDOR", 104, A, "MANAGEMENT'S JOB", Y, { ss: 104, sa: w("vo02", 4) });
    one(w("vo03", 0), TURNS[0][0] + 0.02, "ONE STEP INSIDE", 104, A, "YOUR JOB", Y, { ss: 114, sa: w("vo03", 5) });
    one(w("vo04", 0), TURNS[1][0] + 0.02, "TAKE ALL", 112, A, "NECESSARY STEPS", Y, { ss: 104, sa: w("vo04", 4) });
    one(w("vo05", 0), TURNS[2][0] + 0.02, "PESTS?", 112, A, "NOT TONIGHT", Y, { ss: 110, sa: w("vo05", 3) });
    one(w("vo06", 0), w("vo06", 5) - 0.1, "WRAP YOUR", 112, A, "RUBBISH", Y, { ss: 114, sa: w("vo06", 3) }); one(w("vo06", 5), DROP[0] + 0.02, "CLEAN UP", 112, A, "THE LEAKS", Y, { ss: 114, sa: w("vo06", 9) });
    one(w("vo07", 0), TURNS[3][0] + 0.02, "SHARED PIPES?", 108, A, "MANAGEMENT'S JOB", Y, { ss: 104, sa: w("vo07", 6) });
    one(w("vo08", 0), UP + 0.1, "VIEWING A CONDO?", 104, A, "LOOK UNDER THE SINK", Y, { ss: 100, sa: w("vo08", 3) });
  }
  const NOTES = [
    [0.25, at("vo02", 0) - 0.3, ["Strata homes in Peninsular Malaysia.", "Act 757 and the strata by-laws of 2015."]],
    [at("vo02", 0) - 0.05, at("vo03", 0) - 0.3, ["The management must \u201cproperly maintain and manage\u201d", "the common property. Act 757, section 59."]],
    [at("vo03", 0) - 0.05, TURNS[0][0] - 0.05, ["By-law 13: the owner must \u201cprevent his parcel", "from infestation\u201d. Tenants too: by-law 2(3)."]],
    [at("vo04", 0) + 0.05, TURNS[1][0] - 0.05, ["\u201cA proprietor shall take all necessary steps\u201d.", "Strata by-law 13."]],
    [at("vo05", 0) + 0.05, TURNS[2][0] - 0.05, ["\u201cTermites, vermin, rodents, pests and insects\u201d.", "Strata by-law 13."]],
    [at("vo06", 0) + 0.05, DROP[0] - 0.02, ["By-law 26: rubbish \u201csecurely wrapped\u201d,", "spills \u201cpromptly removed and cleaned up\u201d."]],
    [at("vo07", 0) + 0.05, TURNS[3][0] - 0.05, ["By-law 3(2): the management maintains", "pipes used for more than one home."]],
    [at("vo08", 0) + 0.05, UP - 0.05, ["Our own tip, not a rule."]],
  ];
  function small(t) { NOTES.forEach(([a, b, ls]) => { if (t < a || t > b + 0.1) return; g.save(); g.globalAlpha *= pr(t, a, 0.25) * (1 - pr(t, b, 0.1)); rect(180, 1174, 720, 20 + ls.length * 32, "rgba(20,10,56,.72)", 16); ls.forEach((s, i) => text(s, 540, 1207 + i * 32, 27, C.cream, { sh: "rgba(10,2,40,.75)", d: 2 })); g.restore(); }); }

  // ---------- order ----------
  const ROOM = [doorstep, dance, door2, kitchen, pipes, viewing];
  function room(k, t) { const u = k === 6 || (k === 0 && t > 20) ? t - F : t; k %= 6; ROOM[k](u); under(k, u); if (k === 3) { shaft(FL + 8, 3000); faller(t, H); } }
  const rollK = (t, [a, d]) => { const x = clamp((t - a) / d); return x * x * (3 - 2 * x); };
  function roll(t, T) { // the corner travels from right to left while both rooms turn around it, at the height that keeps the floor under the hero
    const [, , A, B, xa, xb] = T, p = rollK(t, T), th = (p * Math.PI) / 2, cx = lerp(STEP, -80, p), cy = FL + (p < 0.5 ? (cx - 540) * Math.tan(th) : (540 - cx) * Math.tan(Math.PI / 2 - th));
    clip(() => { g.beginPath(); g.rect(-10, -10, cx + 10, H + 20); }, () => { g.translate(cx, cy); g.rotate(th); g.translate(-STEP, -FL); room(A, t); });
    clip(() => { g.beginPath(); g.rect(cx, -10, W + 90, H + 20); }, () => { g.translate(cx, cy); g.rotate(th - Math.PI / 2); g.translate(80, -FL); room(B, t); });
    if (xa) { const x = lerp(xa, xb, E.io(p)), y = x < cx ? cy - (cx - x) * Math.tan(th) : cy - (x - cx) * Math.tan(Math.PI / 2 - th), k = clamp((x - cx + 60) / 120); roach(x, y + 3, t, { run: 1, joy: 1, r: th - (Math.PI / 2) * k, air: 50 * Math.sin(Math.PI * k), hat: A === 2 ? 0 : 1, bag: A === 2 ? 0 : 1, sh: 0 }); }
  }
  function scene(t) {
    const T = TURNS.find((q) => inside(t, q)); rect(0, 0, W, H, SLAB);
    if (T) roll(t, T); else if (inside(t, DROP)) { const k = pr(t, ...DROP, E.io); at2(0, -H * k, () => room(3, t)); clip(() => { g.beginPath(); g.rect(0, H * (1 - k), W, H); }, () => { g.translate(0, H * (1 - k)); room(4, t); }); }
    else room(roomAt(t), t);
    heads(t); small(t); button(t);
  }
  // motion blur as long as the camera is fast: more sub-frames, the faster it moves
  const speed = (t) => { const T = TURNS.find((q) => inside(t, q)); return Math.max(T ? 1900 * (rollK(t + 1 / 60, T) - rollK(t, T)) : 0, H * Math.abs(pr(t + 1 / 60, ...DROP, E.io) - pr(t, ...DROP, E.io))); };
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
