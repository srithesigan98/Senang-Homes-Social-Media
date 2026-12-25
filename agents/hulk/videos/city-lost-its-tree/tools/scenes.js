
  // ==================== This city lost its own tree ====================
  // A MISSING poster -> the name on the city and on the tree -> the trees go, the city comes -> clue 1, the wood -> clue 2, the name -> a street that leads back to a tree -> the forest, found -> the gap in the garden -> the poster again, loops.
  const F = Q.film, ASK = "vo09";
  const Z = { in: [at("vo02", 0) - 0.4, 0.5], time: [at("vo03", 0) - 0.32, 0.45], wood: [at("vo04", 0) - 0.32, 0.45], name: [at("vo05", 0) - 0.32, 0.45], gate: [at("vo06", 0) - 0.34, 0.45], find: [at("vo07", 0) - 0.36, 0.5], gap: [at("vo08", 0) - 0.32, 0.45], home: [at("vo09", 0) - 0.42, 0.5] };
  const w = (v, i) => at(v, i) - 0.02;
  const sky = (a, b, y = 800) => { g.fillStyle = a; g.fillRect(-40, -40, W + 80, H + 80); halo(540, y, [1200, 940, 720, 520, 340], [0.12, 0.24, 0.38, 0.54, 0.72].map((q) => mix(a, b, q))); };
  const jump = (t, a, d, h) => h * Math.abs(Math.sin(clamp((t - a) / d) * Math.PI));

  // ---------- the petaling tree ----------
  const crownP = (R, k = 1) => { g.beginPath(); for (let i = 0; i <= 70; i++) { const a = (i / 70) * TAU, r = R * (1 + k * (0.06 * Math.cos(a * 8) + 0.03 * Math.sin(a * 3))); const X = Math.cos(a) * r * 1.14, Y = Math.sin(a) * r * 0.94; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.closePath(); };
  const PT = { live: ["#22A66E", "#137A50", "#54D597", "#8A4B23", "#643214"], poster: ["#B98A4E", "#94682F", "#D9B074", "#7A5226", "#5C3B18"] };
  const FR = [[-96, -258], [-62, -150], [84, -278], [108, -196], [-116, -200], [30, -128], [-20, -306]];
  function pet(x, y, s, o = {}) { // x, y = foot of the trunk
    const { t = 0, pal = "live", look = [0, 0], shock = 0, mood = 0.4, open = 0, fruit = 0, sq = 0, r = 0, a = 1, seed = 0, face: fc = 1, sway = 1, blush = 0 } = o, [m, d, l, k, k2] = PT[pal], q = Math.sin(t * 1.9 + seed) * 0.018 * sway;
    at2(x, y, () => {
      if (o.shadow !== 0) ell(0, 4, 96, 12, "rgba(20,10,60,.28)");
      poly([[-40, 4], [-18, -34], [-15, -150], [15, -150], [18, -34], [40, 4]], k); poly([[4, 4], [6, -150], [15, -150], [18, -34], [40, 4]], k2); line([[0, -120], [-46, -164]], k, 13); line([[4, -112], [48, -158]], k2, 11);
      at2(0, -212, () => { at2(0, 12, () => { crownP(122); fill(d); }); crownP(118); fill(m); clip(() => crownP(118), () => { ell(-34, -54, 92, 46, l, -0.35); ell(-34, -40, 92, 46, m, -0.35); for (let i = 0; i < 16; i++) { const X = (rnd(i + 3) - 0.5) * 240, Y = (rnd(i * 3 + 1) - 0.5) * 190; if (Math.abs(X) < 62 && Math.abs(Y) < 50) continue; ell(X, Y, 12, 6, i % 2 ? d : l, rnd(i) * 3); } });
        if (fc) at2(0, 6, () => face({ skin: d, look, shock, mood, open, blink: blink(t, seed), lid: 0 }), { s: 1.35 }); }, { r: q });
      if (fruit > 0) FR.forEach(([X, Y], i) => { const z = E.back(clamp(fruit * 1.6 - i * 0.09)); if (z > 0) at2(X, Y, () => { line([[0, -20], [0, -6]], k2, 4); circ(0, 5, 17, C.yelS); circ(-1, 3, 15, C.yel); circ(-5, -2, 5, C.yelL); }, { s: z }); });
    }, { sx: s * (1 + sq * 0.6), sy: s * (1 - sq), r, a });
  }
  const ghost = (x, y, s, c, t, a = 1) => at2(x, y, () => { g.setLineDash([22, 16]); g.lineDashOffset = -t * 26; g.strokeStyle = c; g.lineWidth = 8; g.lineCap = "round"; at2(0, -212, () => { crownP(120); g.stroke(); }); g.beginPath(); g.moveTo(-38, 0); g.lineTo(-17, -34); g.lineTo(-15, -98); g.moveTo(15, -98); g.lineTo(17, -34); g.lineTo(38, 0); g.stroke(); g.setLineDash([]); }, { s, a });
  // roots under the pavement, drawn or only dotted
  const ROOTS = [[[0, 0], [-20, 120], [-130, 220], [-190, 380]], [[-20, 120], [-30, 300], [-90, 470]], [[0, 0], [26, 130], [150, 210], [230, 360]], [[26, 130], [40, 320], [110, 500]], [[-130, 220], [-270, 270], [-350, 380]], [[150, 210], [290, 250], [370, 350]]];
  const roots = (x, y, c, wd, dash, t = 0, k = 1) => ROOTS.forEach((p, i) => { g.save(); if (dash) { g.setLineDash([20, 18]); g.lineDashOffset = -t * 22; } const n = p.length - 1, e = clamp(k * 1.5 - i * 0.1) * n, q = [p[0]]; for (let j = 0; j < n; j++) { const f = clamp(e - j); if (f <= 0) break; q.push([lerp(p[j][0], p[j + 1][0], f), lerp(p[j][1], p[j + 1][1], f)]); } if (q.length > 1) { const z = q.map(([a, b]) => [x + a, y + b]); g.beginPath(); g.moveTo(...z[0]); for (let j = 1; j < z.length; j++) { const mx = (z[j - 1][0] + z[j][0]) / 2, my = (z[j - 1][1] + z[j][1]) / 2; j < z.length - 1 || z.length === 2 ? g.quadraticCurveTo(...z[j - 1], mx, my) : g.quadraticCurveTo(...z[j - 1], ...z[j]); } g.strokeStyle = c; g.lineWidth = wd * (i > 3 ? 0.6 : 1); g.lineCap = "round"; g.stroke(); } g.restore(); });
  const fedora = (x, y, s, f, t) => at2(x, y, () => at2(6, -166, () => { ell(0, 0, 64, 11, "#3B2A1A"); g.beginPath(); g.moveTo(-38, 0); g.quadraticCurveTo(-40, -50, -18, -50); g.quadraticCurveTo(0, -40, 18, -50); g.quadraticCurveTo(40, -50, 38, 0); g.closePath(); fill("#6B4C2E"); rect(-39, -16, 78, 14, C.coral, 3); }, { r: -0.12 }), { sx: s * f, sy: s * (1 - Math.sin(t * 2.6 + 6.5) * 0.012) });
  const sleuth = (x, y, s, f, t, o = {}) => { bird("hornbill", x, y, { t, s, f, w: 0.25, look: [0.8, -0.3], ...o }); fedora(x, y, s, f, t); };
  const lens = (x, y, r, t, rot = 2.1, f = 1) => at2(x, y + Math.sin(t * 2.1) * 5, () => glass(0, 0, r, () => { circ(0, 0, 90, C.navyL); eye(3, 2, r * 0.8, { look: [0.6, -0.4], shock: 0, lid: 0, blink: blink(t, 1.2) }, C.navyL); }, { rot }), { sx: f, sy: 1 });
  const worm = (x, y, t, c = "#FF8FA8", f = 1) => at2(x, y, () => { const p = []; for (let i = 0; i < 9; i++) p.push([i * 15 - 60, Math.sin(t * 4 + i * 0.8) * 7 - (i > 6 ? (i - 6) * 16 : 0)]); line(p, "#D95F80", 30); line(p, c, 23); const [a, b] = p[8]; eye(a - 8, b - 4, 9, { look: [0.4, -0.4], shock: 0, lid: 0, blink: blink(t, 0.8) }, c); eye(a + 12, b - 4, 9, { look: [0.4, -0.4], shock: 0, lid: 0, blink: blink(t, 0.8) }, c); }, { sx: f, sy: 1 });
  const DUSK = ["#4CC98C", "#2F9E6C", "#4B2A9C", "#371C7C"];

  // ---------- 1. the poster ----------
  const PO = [540, 742], PW = 452, PH = 470; // middle, size
  function poster(t, gasp) {
    const [x, y] = PO; [-1, 1].forEach((s) => { rect(x + s * 262 - 14, 520, 28, GY - 512, "#7A3B12", 5); rect(x + s * 262 - 14, 520, 11, GY - 512, "#A9572A", 5); }); rect(x - 292, 512, 584, 26, "#A9572A", 8); rect(x - 278, 538, 556, 440, "#C98A4B", 6); for (let i = 1; i < 5; i++) rect(x - 278, 538 + i * 88, 556, 5, "#A86E35");
    at2(x, y, () => { rect(-PW / 2 + 8, -PH / 2 + 12, PW, PH, "rgba(40,15,30,.4)", 6); rect(-PW / 2, -PH / 2, PW, PH, "#FFF1D6", 6); const f = 5 + 4 * Math.sin(t * 3); poly([[PW / 2 - 60, PH / 2], [PW / 2, PH / 2 - 60], [PW / 2 - 44 - f, PH / 2 - 44 - f]], "#D9BC8E"); poly([[PW / 2 - 60, PH / 2 + 1], [PW / 2 + 1, PH / 2 + 1], [PW / 2 + 1, PH / 2 - 60]], "#C98A4B");
      rect(-PW / 2, -PH / 2, PW, 112, C.coralS, 6); at2(0, -PH / 2 + 56, () => text("MISSING", 0, 32, 92, "#FFF", { sh: "#8E2340" }), { s: 1 + 0.12 * gasp });
      rect(-176, -100, 352, 306, "#E9CF9F", 4); clip(() => box(-176, -100, 352, 306, 4), () => { circ(0, 40, 190, "#F3DFB6"); rect(-176, 176, 352, 40, "#C9A468"); pet(0, 196, 0.86, { t: 0, pal: "poster", shadow: 0, sway: 0, mood: 0.8, look: [Math.sin(t * 1.3) * 0.8, 0] }); });
      [[-PW / 2 + 22, -PH / 2 + 18], [PW / 2 - 22, -PH / 2 + 18]].forEach(([a, b]) => { circ(a, b + 3, 12, "rgba(40,15,30,.4)"); circ(a, b, 11, C.yel); circ(a - 3, b - 3, 4, "#FFF"); });
    }, { r: -0.02 + 0.006 * Math.sin(t * 2.2) + 0.03 * gasp * Math.sin(t * 34) });
  }
  function street(t) { // below zero it is the end of the film
    sky("#4A2AA8", "#FF9A76", 780); [[140, 560, 0.6, 8], [960, 545, 0.55, -8]].forEach(([x, y, s, v]) => cloud(x + v * t, y, s, "rgba(255,236,220,.75)")); skyline(GY, "#7A4FC9", "#6439B0", "#FFE9A8", 3);
    ground(DUSK); const gasp = t > 0 ? hit(t, at("vo01", 11), 0.9) : 0, sh = t > 0 ? pr(t, at("vo01", 11), 0.12) * (1 - pr(t, Z.in[0] - 0.05, 0.2)) : 0;
    flats(132, GY + 2, 210, 390, { k: "cream", look: [0.9, 0.2], shock: sh, open: sh * 0.7, mood: -0.5, blink: blink(t, 0.3), sq: 0.03 * gasp }); flats(952, GY + 2, 204, 340, { k: "mint", look: [-0.9, 0.2], shock: sh, open: sh * 0.7, mood: -0.5, blink: blink(t, 1.7), sq: 0.03 * gasp });
    poster(t, gasp);
    // where it used to stand
    roots(540, GY + 178, "#FFE08A", 12, true, t); ell(540, GY + 20, 96, 15, "#1F7F58"); worm(236, 1800, t); bone(884, 1770, -0.35); gem(934, 1400, 0.62, "#7FD8FF", "#3AA0DD"); gem(120, 1440, 0.72); at2(540, 1420, () => { circ(0, 0, 92, "rgba(255,224,138,.16)"); text("?", 0, 52, 150, C.yelL); }, { s: 1 + 0.05 * Math.sin(t * 3) });
    sleuth(196, GY + 40, 1.12, 1, t, { open: sh * 0.6, shock: sh * 0.4 }); lens(290, GY - 100, 62, t);
    bird("goose", 884, GY + 42, { t, f: -1, s: 1.05, look: [0.8, -0.5], shock: sh * 0.6, w: 1.8 });
  }

  // ---------- 2. one name, two owners ----------
  function names(t) {
    sky("#1E6FD9", "#8BE4FF"); [[150, 560, 0.6, 9], [930, 540, 0.6, -8]].forEach(([x, y, s, v]) => cloud(x + v * (t - 4), y, s, "rgba(255,255,255,.9)")); skyline(GY, "#6D86EE", "#5570DB", "#FFF0B8", 5); rect(0, GY, W, 24, "#4CC98C");
    const A = "vo02", c = w(A, 3), tr = w(A, 6), nm = w(A, 9), up = clamp((t - nm - 0.2) / 0.42);
    [[128, 190, 330, "mint", 1.1], [952, 190, 360, "mint", 0.4], [330, 210, 420, "cream", 1.9], [750, 210, 390, "cream", 0.9]].forEach(([x, wd, h, k, s], i) => flats(x, GY + 2, wd, h, { k, look: [(540 - x) / 400, t > tr ? 0.9 : 0.1], mood: 0.8, blink: blink(t, s), sq: 0.05 * hit(t, c + i * 0.05, 0.35) }));
    at2(540, 902, () => { rect(-392, -80, 784, 168, "rgba(20,10,60,.35)", 26); rect(-392, -88, 784, 168, "#1E8E5A", 26); box(-378, -74, 756, 140, 18); g.strokeStyle = C.cream; g.lineWidth = 6; g.stroke(); g.font = "800 92px Outfit"; const a = g.measureText("PETALING").width, b = g.measureText("JAYA").width, x0 = -(a + b + 30) / 2; const hot = pr(t, nm + 0.58, 0.12); text("PETALING", x0, 28, 92, hot > 0.5 ? C.yel : C.cream, { al: "left", sh: "#0F5A38" }); text("JAYA", x0 + a + 30, 28, 92, C.cream, { al: "left", sh: "#0F5A38" }); }, { s: pr(t, c - 0.05, 0.35, E.back) * (1 + 0.08 * hit(t, nm + 0.6, 0.4)) });
    // the other owner of the name, in the lower half
    rect(-40, GY + 24, W + 80, H, "#12573F"); circ(540, 1640, 470, "#176B4C"); circ(540, 1640, 330, "#1E8059"); [[70, 0.9], [230, 1.2], [860, 1.2], [1015, 0.95]].forEach(([x, s], i) => { tree(x, 1810, 2.5 * s, "#1B7A54", "#125C3E"); }); rect(-40, 1800, W + 80, 200, "#0E4531"); ell(540, 1804, 500, 26, "#1F8F62");
    pet(540, 1812, 1.42, { t, look: [0, t > nm ? -0.9 : 0], mood: 0.9, open: 0.6 * hit(t, tr, 0.6), sq: 0.12 * hit(t, tr, 0.4) - 0.06 * hit(t, nm, 0.4) });
    if (up <= 0) { /* not named yet */ } else { const e = E.io(up), k = pr(t, nm, 0.25, E.back); tag("PETALING", 540, 1740, 84, C.yel, C.ink, { s: k }); if (up < 1) at2(lerp(540, 420, e), lerp(1740, 902, e) , () => text("PETALING", 0, 28, 92, C.yel, { sh: C.ink }), { a: 0.95, r: 0.2 * Math.sin(up * Math.PI) }); }
    confetti(t, nm + 0.6, 420, 850, 16, { seed: 3, vy: 600 });
  }

  // ---------- 3. the trees go, the city comes ----------
  const SPOTS = [[96, 0.8], [246, 1.0], [404, 0.86], [548, 1.06], [700, 0.88], [846, 1.0], [992, 0.82]];
  function lapse(t) {
    const A = "vo03", now = w(A, 7), end = w(A, 12), nk = pr(t, now, 0.7, E.io); sky(mix("#1C7C6A", "#C2532F", nk), mix("#B6F0B0", "#FFCF7A", nk), 760);
    if (nk > 0) { g.save(); g.globalAlpha *= nk; skyline(GY, "#E58A4B", "#CF6F35", "#FFE9A8", 8); g.restore(); } ground([mix("#4CC98C", "#A9B4C9", nk), mix("#2F9E6C", "#8290AC", nk), "#7A3324", "#5B2219"]);
    SPOTS.forEach(([x, s], i) => { const a = now + 0.04 + ((i * 3) % 7) * 0.13, up = pr(t, a + 0.1, 0.4, E.back), go = clamp((t - a) / 0.5), grow = pr(t, Z.time[0] + 0.05 + i * 0.06, 0.35, E.back);
      if (up > 0) { const h = [300, 390, 330, 450, 340, 410, 300][i]; clip(() => g.rect ? (g.beginPath(), g.rect(-40, -40, W + 80, GY + 44)) : 0, () => flats(x, GY + 2 + (h + 60) * (1 - up), 138, h, { k: i % 2 ? "cream" : "mint", look: [0, 0.1], mood: 0.6, blink: blink(t, i * 0.7) })); }
      if (go < 1) pet(x, GY + 4 - 620 * E.in(go) - 60 * Math.sin(go * 3), s * grow * (1 - 0.35 * go), { t, seed: i, look: [Math.sin(t + i), 0], mood: 0.9, shock: go > 0 ? 1 : 0, r: go * (i % 2 ? 1 : -1) * 0.9, a: 1 - clamp((go - 0.75) / 0.25), shadow: go > 0 ? 0 : 1, open: go > 0 ? 0.8 : 0 }); });
    // the land office looks for one
    const see = t > now + 0.3, pan = Math.sin((t - now) * 1.5) * 260; [[318, 1560], [762, 1560]].forEach(([x, y]) => { circ(x, y + 12, 232, "rgba(20,5,20,.4)"); circ(x, y, 228, C.ink); circ(x, y, 206, "#3A3F8C"); clip(() => { g.beginPath(); g.arc(x, y, 190, 0, TAU); }, () => { rect(x - 200, y - 200, 400, 400, mix("#A7EFC0", "#FFD9A0", nk)); rect(x - 200, y + 96, 400, 120, mix("#2F9E6C", "#8290AC", nk)); if (!see) [[-90, 0.7], [70, 0.8]].forEach(([d, s], i) => pet(x + d, y + 122, s, { t, seed: i, mood: 0.9, shadow: 0 })); else for (let i = -3; i < 5; i++) flats(x + i * 190 + pan, y + 104, 130, 230 + rnd(i + 9) * 90, { k: i & 1 ? "cream" : "mint", mood: 0.3, blink: blink(t, i) }); if (t > end) text("?", x, y + 70, 220, C.coralS); ell(x - 70, y - 100, 60, 26, "rgba(255,255,255,.35)", -0.6); }); });
    rect(500, 1520, 80, 74, C.ink, 14); rect(500, 1530, 80, 22, "#3A3F8C", 8); at2(0, 0, () => { bird("king", 540, 1938, { t, s: 1.15, look: [Math.sin(t * 2.4), -0.8], shock: 0.6 * hit(t, end, 0.8) }); });
  }

  // ---------- 4. clue one, the wood ----------
  const log = (x, y, L2, r, rot = 0) => at2(x, y, () => { rect(-L2 / 2, -r, L2, 2 * r, "#8A4B23", r * 0.5); rect(-L2 / 2, r * 0.25, L2, r * 0.75, "#643214", r * 0.4); [-0.3, 0.1].forEach((q, i) => line([[-L2 * 0.36, r * q], [L2 * (0.1 + i * 0.12), r * q]], "#6F3A19", 5)); ell(L2 / 2 - 4, 0, r * 0.42, r, "#E2A765"); [0.74, 0.48, 0.2].forEach((q) => { g.beginPath(); g.ellipse(L2 / 2 - 4, 0, r * 0.42 * q, r * q, 0, 0, TAU); g.strokeStyle = "#B87838"; g.lineWidth = 4; g.stroke(); }); }, { r: rot });
  function wood(t) {
    sky("#7A2E12", "#FFB45C", 760); const A = "vo04", hard = w(A, 4), heavy = w(A, 5), ppl = w(A, 7), bl = w(A, 8), ho = w(A, 9); skyline(GY, "#B5521F", "#9C4216", "#FFD98A", 14); ground(["#F2B441", "#C9811F", "#5E2A14", "#481D0C"]);
    const b = pr(t, ppl, 0.4, E.io);
    if (t < ppl + 0.4) { // the log: a hammer bounces off, then it lands on the seesaw
      const drop = t < heavy ? 0 : E.in(clamp((t - heavy) / 0.2)), lift = pr(t, hard + 0.32, 0.22, E.io) * (1 - drop), tilt = lerp(0.12, -0.17, drop), y = GY - 128 - 210 * lift + 44 * drop, sc = 1 - b;
      at2(540, GY + 4, () => { poly([[-60, 0], [0, -96], [60, 0]], C.navy); poly([[0, -96], [60, 0], [14, 0]], C.navyS); at2(0, -96, () => { rect(-400, -13, 800, 26, C.coralS, 12); rect(-400, -13, 800, 11, C.coral, 6); }, { r: tilt }); }, { s: Math.max(sc, 0.001) });
      if (sc > 0) { log(310, y, 330 * sc, 74 * sc, 0.05 * Math.sin(t * 30) * hit(t, hard, 0.35) + tilt * drop); const k = drop > 0 ? clamp((t - heavy - 0.16) / 0.7) : 0; bird("goose", 860 + 20 * k, GY - 60 - 90 * (1 - drop) * 0 - 470 * Math.sin(k * Math.PI), { t, f: -1, s: 0.98, look: [0.8, 0], shock: k > 0 ? 1 : 0, open: k > 0 ? 0.9 : 0, rot: k * TAU, w: k > 0 ? -1 : 1.8 });
        const h = t < hard ? pr(t, hard - 0.42, 0.42, E.in) : 1 - pr(t, hard, 0.24); at2(560, GY - 330, () => { rect(-14, -10, 28, 220, "#E2A765", 10); rect(-62, 172, 124, 74, "#9AA5D1", 10); rect(-62, 172, 124, 24, "#C6CEF0", 8); }, { r: lerp(-0.9, 0.62, h), a: 1 - pr(t, heavy - 0.05, 0.15) });
        const q = (t - hard) / 0.35; if (q > 0 && q < 1) { [0, 1, 2, 3, 4, 5].forEach((i) => { const a = -2.6 + i * 0.5; line([[430 + Math.cos(a) * (50 + 60 * q), GY - 210 + Math.sin(a) * (50 + 60 * q)], [430 + Math.cos(a) * (80 + 90 * q), GY - 210 + Math.sin(a) * (80 + 90 * q)]], C.yelL, 9 * (1 - q)); }); } }
    }
    if (t > ppl) { // posts, floor, house
      [-240, -80, 80, 240].forEach((d, i) => { const k = pr(t, ppl + 0.05 + i * 0.07, 0.3, E.back); rect(540 + d - 20, GY + 4 - 190 * k, 40, 190 * k, "#8A4B23", 6); rect(540 + d + 4, GY + 4 - 190 * k, 16, 190 * k, "#643214", 6); });
      const f = pr(t, bl, 0.26, E.in), sq = 0.12 * hit(t, bl + 0.26, 0.4); if (f > 0) at2(540, GY - 182 - 420 * (1 - f), () => { rect(-300, -22, 600, 28, "#A9572A", 6); rect(-250, -160, 500, 140, "#E2A765", 6); for (let i = 0; i < 9; i++) rect(-250 + i * 56, -160, 5, 140, "#C98A4B"); rect(-44, -128, 88, 108, "#643214", 6); [-180, 116].forEach((x) => { rect(x, -122, 66, 58, "#643214", 6); rect(x + 6, -116, 54, 46, C.yelL, 4); }); }, { sx: 1 + sq * 0.5, sy: 1 - sq });
      const rf = pr(t, ho - 0.02, 0.26, E.in); if (rf > 0) at2(540, GY - 338 - 420 * (1 - rf), () => { poly([[-322, 10], [-150, -120], [150, -120], [322, 10]], "#B5402C"); poly([[-322, 10], [-300, -6], [300, -6], [322, 10]], "#8E2A1E"); poly([[-150, -120], [150, -120], [166, -108], [-166, -108]], "#D9634B"); });
      bird("goose", 948, GY + 14, { t, f: -1, s: 1.05, look: [0.6, -0.5], open: 0.6 * hit(t, ho + 0.2, 0.6) });
    }
    sleuth(104, GY + 34, 1.0, 1, t, { look: [0.8, 0], shock: 0.8 * hit(t, heavy + 0.18, 0.5) });
    // evidence: rings like a fingerprint
    const X = 540, Y = 1580; circ(X, Y + 14, 268, "rgba(20,5,0,.4)"); circ(X, Y, 262, "#643214"); circ(X, Y, 238, "#E2A765"); g.save(); clip(() => { g.beginPath(); g.arc(X, Y, 236, 0, TAU); }, () => { for (let i = 0; i < 11; i++) { g.beginPath(); for (let j = 0; j <= 60; j++) { const a = (j / 60) * TAU, r = 16 + i * 21 + 7 * Math.sin(a * 3 + i * 0.6) + 4 * Math.sin(a * 5 + i); const p = [X - 14 + Math.cos(a) * r, Y + 8 + Math.sin(a) * r * 0.96]; j ? g.lineTo(...p) : g.moveTo(...p); } g.strokeStyle = i % 3 ? "#B87838" : "#9A5E26"; g.lineWidth = i % 3 ? 6 : 9; g.stroke(); } }); g.restore();
    const lx = 540 + 150 * Math.sin(t * 1.15), ly = 1570 + 70 * Math.sin(t * 1.9 + 1); at2(lx, ly, () => glass(0, 0, 104, () => { rect(-110, -110, 220, 220, "#F0BE80"); for (let i = 0; i < 8; i++) { g.beginPath(); g.arc((X - lx) * 1.7, (Y - ly) * 1.7, 30 + i * 42, 0, TAU); g.strokeStyle = i % 3 ? "#B87838" : "#8E5420"; g.lineWidth = 14; g.stroke(); } }, { rot: 0.8 }));
  }

  // ---------- 5. clue two, the name ----------
  const cup = (x, y, s) => at2(x, y, () => { [-1, 1].forEach((q) => { g.beginPath(); g.ellipse(q * 44, -96, 24, 28, 0, 0, TAU); g.lineWidth = 11; g.strokeStyle = C.yelS; g.stroke(); }); g.beginPath(); g.moveTo(-46, -138); g.lineTo(46, -138); g.quadraticCurveTo(44, -58, 0, -48); g.quadraticCurveTo(-44, -58, -46, -138); g.closePath(); fill(C.yel); g.beginPath(); g.moveTo(14, -138); g.lineTo(46, -138); g.quadraticCurveTo(44, -58, 0, -48); g.closePath(); fill(C.yelS); rect(-9, -52, 18, 26, C.yelS); rect(-36, -28, 72, 28, "#7A3B12", 5); }, { s });
  function clue2(t) {
    sky("#5A1E9E", "#FF7DB0", 760); const A = "vo05", ja = w(A, 2), su = w(A, 6), won = w(A, 10), did = w(A, 13);
    for (let i = 0; i < 14; i++) at2(540, 780, () => poly([[0, 0], [-60, -1300], [60, -1300]], "rgba(255,255,255,.05)"), { r: (i / 14) * TAU + t * 0.08 }); rect(-40, GY, W + 80, H, "#2C0F5E"); rect(-40, GY, W + 80, 14, "#FF9CC4");
    const flip = t < su ? 0 : clamp((t - su) / 0.26), fs = Math.abs(Math.cos(flip * Math.PI)), one2 = pr(t, ja - 0.02, 0.35, E.back) * (1 - pr(t, won - 0.45, 0.2, E.in)); if (one2 > 0) at2(540, 770, () => at2(0, 100, () => letter(flip > 0.5 ? "SUCCESS" : "JAYA", 0, 0, { t, s: 1.25, size: 118, c: flip > 0.5 ? "org" : "mint", k: 1, look: [0, 0.3], arms: flip > 0.5 ? 1 : 0, seed: 1 })), { sx: one2, sy: one2 * Math.max(fs, 0.03) });
    // the podium
    const p = pr(t, won - 0.32, 0.36, E.back); if (p > 0) { [[330, 212, "1", C.yel, C.yelS], [748, 130, "2", "#B9C0FF", "#7E88E6"]].forEach(([x, h, n, c, d]) => { rect(x - 178, GY + 2 - h * p, 356, h * p, c, 10); rect(x + 96, GY + 2 - h * p, 82, h * p, d, 10); if (p > 0.6) text(n, x - 20, GY - h / 2 + 34, 100, "rgba(27,17,71,.75)"); });
      flats(330, GY + 4 - 212 * p, 200, 252 * p, { k: "cream", mood: 1, open: pr(t, won, 0.15) * 0.8, look: [t > did ? 0.9 : 0, 0], sq: 0.12 * hit(t, won, 0.45), blink: blink(t, 0.5) }); cup(486, GY - 206, 0.95 * pr(t, won, 0.3, E.back)); ghost(748, GY - 126, 0.92 * p, "#FFE08A", t, 0.35 + 0.65 * pr(t, did, 0.2)); if (t > did - 0.1) text("?", 748, GY - 280, 130, C.yelL); }
    confetti(t, won, 330, 700, 34, { seed: 9 }); confetti(t, won + 0.25, 330, 640, 24, { seed: 19 });
    // the trophy room underneath
    [1540, 1800].forEach((y) => { rect(70, y, 940, 26, "#C98A2B", 8); rect(70, y, 940, 10, C.yel, 5); }); [0, 1, 2, 3].forEach((i) => cup(190 + i * 233, 1540, 1.12)); [0, 1, 3].forEach((i) => cup(190 + i * 233, 1800, 1.12)); line([[590, 1660], [656, 1740], [722, 1660]], "rgba(255,255,255,.5)", 4); line([[656, 1650], [656, 1800]], "rgba(255,255,255,.5)", 4); line([[610, 1686], [656, 1716], [702, 1686]], "rgba(255,255,255,.5)", 4); eye(646, 1772, 10, { look: [0.3, -0.5], shock: 0, lid: 0, blink: blink(t, 0.2) }, "#2C0F5E"); eye(670, 1772, 10, { look: [0.3, -0.5], shock: 0, lid: 0, blink: blink(t, 0.2) }, "#2C0F5E"); circ(658, 1790, 0, C.ink);
    sleuth(112, GY + 30, 1.0, 1, t, { look: [0.8, -0.2] });
  }

  // ---------- 6. the street that goes back to a tree ----------
  function gate(t) {
    sky("#7D1230", "#FF9A5C", 760); const A = "vo06", st = w(A, 2), go = w(A, 5), sm = w(A, 9), tr = w(A, 10); skyline(GY, "#A3283F", "#8A1D35", "#FFD98A", 17); ground(["#C9B48E", "#A08A64", "#4A1A3A", "#35102B"]);
    [[90, 250, "#3E8FB0", "#2F7391"], [990, 250, "#D98B2B", "#B56D18"]].forEach(([x, h, c, d], q) => { rect(x - 130, GY - h, 260, h + 4, c, 6); rect(x - 130, GY - h, 260, 16, d, 6); [0, 1].forEach((i) => rect(x - 96 + i * 110, GY - h + 44, 80, 70, "#FFE9A8", 6)); poly([[x - 140, GY - 96], [x + 140, GY - 96], [x + 160, GY - 56], [x - 160, GY - 56]], "#FFF6E3"); for (let i = 0; i < 5; i++) poly([[x - 140 + i * 56, GY - 96], [x - 112 + i * 56, GY - 96], [x - 128 + i * 64 + 4, GY - 56], [x - 160 + i * 64, GY - 56]], C.coral); });
    // the gate
    [250, 830].forEach((x) => { rect(x - 28, 640, 56, GY - 634, "#B3202F", 6); rect(x + 6, 640, 22, GY - 634, "#8A1524", 6); rect(x - 40, GY - 30, 80, 34, "#5A3A28", 5); });
    const rf = (y, wd, h) => { g.beginPath(); g.moveTo(540 - wd, y); g.quadraticCurveTo(540 - wd * 0.72, y - 8, 540 - wd * 0.6, y - h); g.lineTo(540 + wd * 0.6, y - h); g.quadraticCurveTo(540 + wd * 0.72, y - 8, 540 + wd, y); g.quadraticCurveTo(540, y + 26, 540 - wd, y); g.closePath(); fill("#1E8E5A"); rect(540 - wd * 0.6, y - h - 8, wd * 1.2, 16, C.yel, 8); }; rf(640, 400, 74);
    at2(540, 716, () => { rect(-330, -52, 660, 116, "#6B0F1E", 14); rect(-330, -60, 660, 116, "#C62B3C", 14); box(-318, -48, 636, 92, 10); g.strokeStyle = C.yel; g.lineWidth = 5; g.stroke(); text("PETALING STREET", 0, 22, 68, C.yelL, { sh: "#6B0F1E" }); }, { s: 1 + 0.07 * hit(t, st, 0.4) });
    [330, 435, 645, 750].forEach((x, i) => at2(x, 772, () => { line([[0, 0], [0, 26]], C.yel, 5); ell(0, 62, 34, 38, "#E23B3B"); ell(-10, 58, 14, 32, "#FF7A6B"); rect(-16, 22, 32, 10, C.yel, 4); rect(-16, 94, 32, 10, C.yel, 4); line([[0, 104], [0, 126]], C.yel, 5); }, { r: 0.09 * Math.sin(t * 2.4 + i) }));
    bird("goose", 410, GY + 26, { t, s: 1.05, look: [0.4, t > go ? 0.9 : -0.6] }); sleuth(660, GY + 28, 1.05, -1, t, { look: [0.5, t > go ? 0.9 : -0.4] });
    // down the root: street, village, river, tree
    const k = pr(t, go - 0.1, tr - go + 0.15, E.io), P = [[540, GY + 40], [936, 1090], [936, 1310], [300, 1388], [420, 1480], [760, 1520], [650, 1640], [540, 1720]], n = P.length - 1, q = [P[0]]; for (let j = 0; j < n; j++) { const f = clamp(k * n - j); if (f <= 0) break; q.push([lerp(P[j][0], P[j + 1][0], f), lerp(P[j][1], P[j + 1][1], f)]); }
    line(P, "rgba(255,255,255,.10)", 26); if (k > 0) { line(q, "#8A4B23", 30); line(q, C.yel, 12); circ(...q[q.length - 1], 20, C.yelL); }
    const pop = (at0) => pr(t, lerp(go - 0.1, tr + 0.05, at0), 0.3, E.back); at2(250, 1408, () => { house(0, -6, 1.25, "#E2A765", "#B5402C"); tag("VILLAGE", 0, 46, 50, C.cream, C.ink); }, { s: pop(0.5) }); at2(822, 1500, () => { ell(0, -40, 118, 44, "#2B8CE6"); ell(0, -46, 104, 34, "#49B4FF"); wave(-70, 70, -46 , 6, 46, t * 5, "#D5F3FF", 6); tag("RIVER", 0, 46, 50, C.cream, C.ink); }, { s: pop(0.72) });
    const f2 = pr(t, tr - 0.02, 0.35, E.back); if (f2 > 0) { glow(540, 1700, 330, "#FFE08A", 0.4 * f2); pet(540, 1890, 0.98 * f2, { t, mood: 1, look: [0, -0.8], open: 0.5 * hit(t, tr, 0.7), shadow: 0 }); }
  }

  // ---------- 7. the forest ----------
  function forest(t) {
    const A = "vo07", still = w(A, 5), fo = w(A, 8), fr = w(A, 11), on = pr(t, fo - 0.05, 0.3), day2 = 0.55 * on; sky(mix("#0B1F4A", "#14706A", day2), mix("#2E6E8E", "#B6F0B0", day2), 780); stars(40, 20, 600, t, 7); circ(170, 560, 56, "#FFF6DC"); circ(192, 546, 46, mix("#1B3E66", "#4B9C8C", day2));
    for (let i = 0; i < 9; i++) tree(30 + i * 128, GY + 4, 3.5 + rnd(i) * 1.1, "#145C52", "#0E4640"); ground([mix("#1E7A5A", "#3BB57E", day2), mix("#155A44", "#2A8C62", day2), "#2A1B52", "#1D123D"]);
    const pk = pr(t, still, 0.35, E.back), px = 640, up = 1; pet(px, GY + 6, 1.42 * lerp(0.86, 1, pk), { t, look: [on > 0.5 ? 0 : -0.9, on > 0.5 ? 0 : 0.1], shock: 0.9 * hit(t, fo - 0.1, 0.8), mood: on, open: 0.7 * hit(t, fr, 0.7), fruit: pr(t, fr - 0.05, 0.6, E.lin), sq: 0.1 * hit(t, fo, 0.4) - 0.05 * hit(t, fr, 0.4), a: up });
    // it hides behind the others until the torch finds it
    const op = pr(t, fo - 0.12, 0.4, E.io); [[530, -350], [768, 380]].forEach(([x, d], i) => tree(x + d * op, GY + 14, 5.0, "#1B7A66", "#125C4E")); tree(80, GY + 16, 4.4, "#1B7A66", "#125C4E"); tree(1040, GY + 18, 4.2, "#1B7A66", "#125C4E");
    const bx = 214, ang = t < fo - 0.1 ? -0.22 + 0.24 * Math.sin((t - Z.find[0]) * 3.6) : -0.52, wide = 1; if (on < 1 || true) { g.save(); g.globalAlpha *= 0.3 * (1 - on); at2(bx + 96, GY - 92, () => poly([[0, -8], [1000, -190], [1000, 190], [0, 8]], "#FFF3B8"), { r: ang * wide }); g.restore(); }
    sleuth(bx, GY + 32, 1.15, 1, t, { look: [0.8, -0.4], open: 0.7 * hit(t, fo, 0.6), shock: 0.7 * hit(t, fo, 0.7) }); at2(bx + 84, GY - 88, () => { rect(-34, -13, 62, 26, C.coralS, 8); rect(20, -21, 26, 42, C.yel, 7); }, { r: ang });
    roots(px, GY + 70, "#8A4B23", 30, false, t); roots(px, GY + 70, "#A9683A", 12, false, t); worm(200, 1500, t); worm(300, 1790, t + 1, "#FFB08F"); worm(870, 1800, t + 2, "#C79BFF", -1); gem(120, 1690, 0.6); bone(900, 1420, 0.3);
    [[430, 0], [760, 0.18], [900, 0.36]].forEach(([x, d], i) => { const u = t - fr - 0.3 - d; if (u > 0) { const y = Math.min(GY - 200 + 1300 * u * u, GY + 14 - Math.abs(Math.sin(u * 7)) * 40 * Math.exp(-u * 4)); circ(x, y, 24, C.yelS); circ(x - 2, y - 3, 21, C.yel); circ(x - 8, y - 9, 7, C.yelL); } });
  }

  // ---------- 8. the gap in the garden ----------
  function garden(t) {
    sky("#1E6FD9", "#8BE4FF"); glow(200, 600, 250, "#FFE9B8", 0.5); circ(200, 600, 70, "#FFF6DC"); [[420, 560, 0.55, 8], [950, 545, 0.6, -8]].forEach(([x, y, s, v]) => cloud(x + v * (t - 28), y, s, "rgba(255,255,255,.9)")); skyline(GY, "#7FA5F5", "#6A8FE6", "#FFF0B8", 9);
    const A = "vo08", con = w(A, 3), gar = w(A, 6), nk = w(A, 7), mis = w(A, 11); flats(170, GY + 2, 250, 470, { k: "cream", look: [0.9, 0.2], mood: 0.6, blink: blink(t, 0.8), sq: 0.06 * hit(t, con, 0.4) }); flats(912, GY + 2, 240, 420, { k: "mint", look: [-0.9, 0.2], mood: 0.6, blink: blink(t, 0.1), sq: 0.06 * hit(t, con + 0.08, 0.4) });
    ground(["#4CC98C", "#2F9E6C", "#4B2A9C", "#371C7C"]); [[340, 1.5], [752, 1.5]].forEach(([x, s], i) => tree(x, GY + 10, s * (1 + 0.1 * hit(t, gar + i * 0.08, 0.35)))); for (let i = 0; i < 6; i++) { const x = [300, 372, 420, 668, 712, 790][i]; circ(x, GY + 6, 26, "#1F7F58"); circ(x - 3, GY + 1, 22, "#2FA36F"); }
    const k = pr(t, nk - 0.1, 0.35, E.back), gl = hit(t, mis, 1.2); glow(540, 800, 330, "#FFE08A", 0.35 * k + 0.4 * gl); ghost(540, GY + 8, 1.24 * Math.max(k, 0.001), C.yelL, t, clamp(k)); at2(540, 748, () => text("?", 0, 60, 180, C.yelL, { sh: C.ink }), { s: k * (1 + 0.25 * gl) }); ell(540, GY + 16, 90, 14, "#1F7F58");
    roots(540, GY + 178, "#FFE08A", 12, true, t, k); worm(236, 1800, t); bone(884, 1770, -0.35); gem(934, 1400, 0.62, "#7FD8FF", "#3AA0DD"); gem(120, 1440, 0.72);
    const sx = lerp(1180, 772, pr(t, Z.gap[0] + 0.3, 0.7, E.out)); bird("king", sx, GY + 34, { t, f: -1, s: 1.2, look: [0.7, k > 0.5 ? -0.5 : 0], w: 0.3 }); at2(sx - 92, GY - 40, () => { poly([[-34, 0], [34, 0], [24, 52], [-24, 52]], "#D96B3A"); rect(-40, -10, 80, 18, "#F08A55", 5); line([[0, -8], [0, -54]], "#137A50", 8); ell(-20, -56, 24, 12, "#22A66E", 0.5); ell(20, -66, 24, 12, "#54D597", -0.5); }, { r: 0.05 * Math.sin(t * 5), s: 1 + 0.15 * gl });
    sleuth(290, GY + 40, 1.1, 1, t, { look: [0.8, -0.3] });
  }

  // ---------- fixed on screen ----------
  function heads(t) {
    const o = (...a) => one(t, ...a);
    if (t > F - 0.33) return o(F - 0.28, 99, "THIS CITY LOST", 100, C.cream, "ITS OWN TREE", C.yel, { ss: 96 });
    o(0, Z.in[0] + 0.12, "THIS CITY LOST", 100, C.cream, "ITS OWN TREE", C.yel, { ss: 96, p: 0.2 * hit(t, at("vo01", 11), 0.4) });
    o(Z.in[0] + 0.3, w("vo02", 5) - 0.03, "THE CITY", 124, C.cream); o(w("vo02", 5), Z.time[0] + 0.1, "THE TREE", 124, C.yel);
    o(Z.time[0] + 0.28, w("vo03", 7) - 0.03, "IT GREW", 104, C.cream, t < w("vo03", 3) ? null : "ALL OVER HERE", C.yel, { ss: 92 }); o(w("vo03", 7), Z.wood[0] + 0.1, "NOW IT\u2019S", 104, C.cream, t < w("vo03", 12) ? null : "HARD TO FIND", C.yel, { ss: 96 });
    o(Z.wood[0] + 0.28, w("vo04", 4) - 0.03, "CLUE 1", 100, C.cream, t < w("vo04", 3) ? null : "THE WOOD", C.yel, { ss: 100 }); o(w("vo04", 4), w("vo04", 7) - 0.03, "THE WOOD IS", 100, C.cream, t < w("vo04", 5) ? "HARD" : "HARD + HEAVY", C.yel, { ss: 100 }); o(w("vo04", 7), Z.name[0] + 0.1, "PEOPLE BUILT", 100, C.cream, t < w("vo04", 9) ? null : "HOUSES WITH IT", C.yel, { ss: 92 });
    o(Z.name[0] + 0.28, w("vo05", 4) - 0.03, "CLUE 2", 100, C.cream, t < w("vo05", 3) ? null : "THE NAME", C.yel, { ss: 100 }); o(w("vo05", 4), w("vo05", 7) - 0.03, "JAYA MEANS", 104, C.cream, t < w("vo05", 6) ? null : "SUCCESS", C.yel, { ss: 100 }); o(w("vo05", 7), Z.gate[0] + 0.1, "THE CITY WON", 104, C.cream, t < w("vo05", 11) ? null : "THE TREE DIDN\u2019T", C.yel, { ss: 88 });
    o(Z.gate[0] + 0.28, w("vo06", 5) - 0.03, "EVEN THIS STREET", 96, C.cream); o(w("vo06", 5), Z.find[0] + 0.12, "GOES BACK TO", 96, C.cream, t < w("vo06", 9) ? null : "THE SAME TREE", C.yel, { ss: 92 });
    o(Z.find[0] + 0.3, w("vo07", 5) - 0.03, "SO WHERE IS IT?", 104, C.cream); o(w("vo07", 5), Z.gap[0] + 0.1, "STILL IN", 104, C.cream, t < w("vo07", 8) ? null : "THE FOREST", C.yel, { ss: 100 });
    o(Z.gap[0] + 0.28, w("vo08", 7) - 0.03, "YOUR CONDO", 104, C.cream, t < w("vo08", 6) ? null : "GARDEN", C.yel, { ss: 100 }); o(w("vo08", 7), at("vo09", 0) - 0.1, "NOW YOU KNOW", 100, C.cream, t < w("vo08", 10) ? null : "WHAT\u2019S MISSING", C.yel, { ss: 88 });
  }
  const NOTES = [
    [w("vo02", 6), Z.time[0], ["Scientific name: Ochanostachys amentacea."]],
    [w("vo03", 8), Z.wood[0], ["Source: Petaling District and Land Office."]],
    [w("vo06", 5), Z.find[0], ["As told in the book Kuala Lumpur Street Names."]],
  ];

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  function world(t) {
    if (t < Z.in[0]) return street(t);
    if (inside(t, Z.in)) { const k = pr(t, ...Z.in, E.io); return nest(() => street(t), () => names(t), { x: PO[0] - 84, y: PO[1] - 98, w: 168 }, k, pr(k, 0, 0.3), 6); }
    const S = [[Z.time, names, lapse, 0, 1], [Z.wood, lapse, wood, 1, 0], [Z.name, wood, clue2, 1, 0], [Z.gate, clue2, gate, 0, -1], [Z.find, gate, forest, 0, 1], [Z.gap, forest, garden, 1, 0], [Z.home, garden, (q) => street(q - F), 1, 0]];
    for (const [z, a, b, dx, dy] of S) { if (t < z[0]) return a(t); if (inside(t, z)) return push(() => a(t), () => b(t), pr(t, ...z, E.io), dx, dy); }
    return street(t - F); // time below zero runs into the first frame
  }
