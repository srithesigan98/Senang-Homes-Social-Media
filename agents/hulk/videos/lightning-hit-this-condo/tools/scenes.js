
  // ==================== Lightning just hit this condo ====================
  // The bolt lands on the roof, everyone sleeps on -> 294 days -> not through your bed -> the slide -> 30,000 against 13 -> a few sneak in -> plugs out before the storm -> the switch box -> the bolt lands again, loops.
  const F = Q.film, ASK = "vo09";
  const Z = { days: [at("vo02", 0) - 0.34, 0.45], bed: [at("vo03", 0) - 0.3, 0.42], slide: [at("vo04", 0) - 0.34, 0.45], amps: [at("vo05", 0) - 0.32, 0.45], sneak: [at("vo06", 0) - 0.3, 0.42], plug: [at("vo07", 0) - 0.32, 0.45], key: [at("vo08", 0) - 0.3, 0.42], home: [at("vo09", 0) - 0.34, 0.45] };
  const w = (v, i) => at(v, i) - 0.02;
  const sky = (a, b, y = 800) => { g.fillStyle = a; g.fillRect(-40, -40, W + 80, H + 80); halo(540, y, [1200, 940, 720, 520, 340], [0.12, 0.24, 0.38, 0.54, 0.72].map((q) => mix(a, b, q))); };
  const NIGHT = ["#1B1050", "#7A55DE"], SOIL = ["#5B4A2E", "#4A3A22", "#3A2230", "#2B1826"];
  const BOLT = [[-46, -178], [70, -178], [36, -74], [96, -74], [-34, 158], [2, 16], [-86, 16]];
  // the bolt is a person. x, y = its tip
  function bolt(x, y, s, t, o = {}) {
    const j = o.calm ? 0 : 1; glow(x, y - 160 * s, 260 * s, "#FFF0B0", o.glow == null ? 0.45 : o.glow); at2(x, y, () => { g.translate(34, -158); const A = o.arms == null ? 0.3 : o.arms;
      line([[-74, -20], [-124, -30 - 80 * A + 8 * Math.sin(t * 9)]], C.yelS, 17); line([[76, -60], [126, -56 - 80 * A - 8 * Math.sin(t * 9)]], C.yelS, 17); g.save(); g.translate(8, 9); poly(BOLT, C.yelS); g.restore(); g.lineJoin = "round"; poly(BOLT, C.yel); g.beginPath(); BOLT.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); g.strokeStyle = C.yel; g.lineWidth = 16; g.stroke(); line([[-30, -166], [-60, -10]], "rgba(255,255,255,.55)", 9);
      at2(2, -66, () => face({ skin: C.yelS, mood: 1, blink: blink(t, 0.7), ...o }), { s: 0.78 }); if (o.mask) { box(-48, -94, 100, 36, 14); fill("#1B1147"); [-1, 1].forEach((q) => { circ(2 + q * 21, -76, 11, "#FFF"); circ(2 + q * 21 + 4 * (o.look ? o.look[0] : 0), -76, 5.5, C.ink); }); }
      if (o.bed) { line([[-60, -196], [84, -196]], C.coral, 26); circ(98, -170, 17, "#FFF"); }
    }, { sx: s * (o.f || 1) * (1 + 0.02 * j * Math.sin(t * 31)), sy: s * (1 + 0.02 * j * Math.sin(t * 27)), r: o.r || 0 });
  }
  const jag = (x0, y0, x1, y1, sd, c, wd, n = 7) => { const p = []; for (let i = 0; i <= n; i++) { const u = i / n, k = i && i < n ? (rnd(sd + i * 3) - 0.5) * 2 : 0; p.push([lerp(x0, x1, u) + k * 34, lerp(y0, y1, u) + k * 10]); } line(p, c, wd); };
  const rain = (t, n, y1, c = "rgba(170,190,255,.35)") => { for (let i = 0; i < n; i++) { const u = mod(t * (1.5 + rnd(i) * 0.6) + rnd(i * 7), 1), x = rnd(i * 3 + 1) * (W + 160) - 40, y = -60 + u * (y1 + 60); line([[x, y], [x - 9, y + 38]], c, 5); } };
  const cloudy = (x, y, s, c) => at2(x, y, () => { [[-120, 0, 66], [-50, -44, 84], [44, -52, 92], [128, -6, 70]].forEach(([a, b, r]) => circ(a, b, r, c)); rect(-184, -8, 380, 76, c, 38); }, { s });
  const zzz = (x, y, t, c = C.cream) => { for (let i = 0; i < 3; i++) { const u = mod(t * 0.5 + i / 3, 1); at2(x + 34 * u + 8 * Math.sin(u * 7), y - 96 * u, () => text("Z", 0, 0, 30 + 26 * u, c), { a: Math.sin(u * Math.PI), r: 0.2 }); } };
  const bedOf = (x, y, s, t, kind, o = {}) => at2(x, y, () => { rect(-170, -120, 22, 120, "#7A3B12", 6); rect(-160, -44, 340, 34, "#A9572A", 8); rect(160, -70, 20, 70, "#7A3B12", 6); rect(-146, -66, 320, 28, C.cream, 10); rect(-142, -92, 90, 34, "#FFF", 14); bird(kind, -78, -30, { t, s: 0.72, w: 0, legs: false, air: 1, lid: o.up ? 0 : 0.95, look: o.up ? [0.1, -0.9] : [0.4, 0.3], rot: -0.12 }); g.beginPath(); g.moveTo(-104, -40); g.quadraticCurveTo(-96, -86 - 4 * Math.sin(t * 2), -20, -88 - 5 * Math.sin(t * 2)); g.lineTo(158, -74); g.lineTo(164, -24); g.lineTo(-104, -24); g.closePath(); fill(o.c || C.coral); for (let i = 0; i < 3; i++) circ(-40 + i * 66, -52, 11, "rgba(255,255,255,.4)"); }, { s });
  const worm = (x, y, s, t, fr = 0) => at2(x, y, () => { g.beginPath(); for (let i = 0; i <= 20; i++) { const u = i / 20, X = -90 + 180 * u, Y = -18 * Math.sin(u * 6 + t * 3); i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.strokeStyle = "#FF9C8E"; g.lineWidth = 36; g.lineCap = "round"; g.stroke(); const hy = -18 * Math.sin(6 + t * 3) - 10; if (fr) for (let i = 0; i < 7; i++) { const a = -2.7 + i * 0.36; line([[92 + Math.cos(a) * 16, hy - 6 + Math.sin(a) * 16], [92 + Math.cos(a) * (52 + 5 * Math.sin(t * 20 + i)), hy - 6 + Math.sin(a) * (52 + 5 * Math.sin(t * 20 + i))]], "#7A2A3C", 6); } circ(92, hy, 25, "#FF9C8E"); [-10, 12].forEach((q) => eye(94 + q, hy - 4, 10, { look: [0.4, -0.6], shock: fr, lid: 0, blink: fr ? 0 : blink(t, 1.3) }, "#FF9C8E")); }, { s });
  // sparks that run into the soil and fade
  const roots = (x, y, t, k, sd = 3) => { [[-330, 330], [-190, 420], [0, 470], [190, 420], [330, 330]].forEach(([dx, dy], i) => { const p = []; for (let j = 0; j <= 8; j++) { const u = (j / 8) * k; p.push([x + dx * u + (j ? (rnd(sd + i * 9 + j + Math.floor(t * 12) * 17) - 0.5) * 40 : 0), y + dy * u]); } line(p, "rgba(255,201,60,.35)", 26); line(p, C.yel, 11); line(p, "#FFF8DC", 4); }); };
  const room = (x, y, a, b, c, fn) => { rect(x, y, a, b, c, 8); clip(() => box(x, y, a, b, 8), fn); };

  // ---------- 1. the hit ----------
  function hitScene(t) { // below zero it is the end of the film
    const f = 0.5 + 0.5 * Math.sin(t * 23) * Math.sin(t * 7.3); sky(NIGHT[0], mix(NIGHT[1], "#B79CFF", 0.35 * f), 620); cloudy(150, 640, 0.8, "#3A2A86"); cloudy(950, 620, 0.85, "#3A2A86"); skyline(GY, "#33227E", "#281A66", "#FFE9A8", 9); rain(t, 46, GY); ground(["#4CC98C", "#2F9E6C", SOIL[2], SOIL[3]]);
    const x = 540, top = 826, GB = 1080; jag(x - 330, -20, x - 20, 540, 5 + Math.floor(t * 9), "rgba(255,240,180,.4)", 20, 9); jag(x - 330, -20, x - 20, 540, 5 + Math.floor(t * 9), "rgba(255,248,220,.75)", 7, 9);
    // the block, cut open
    rect(x - 330, top, 660, GB - top, "#FFF1D6", 10); rect(x + 290, top, 40, GB - top, "#EFD3AE", 6); rect(x - 350, top - 22, 700, 32, C.coral, 8); rect(x - 5, top - 74, 10, 60, "#C98A4B", 3); circ(x, top - 76, 9, "#E9A15A");
    room(x - 306, top + 24, 280, 226, "#8FB4FF", () => { rect(x - 306, top + 232, 280, 20, "#A9572A"); bedOf(x - 164, top + 234, 0.72, t, "goose"); zzz(x - 200, top + 128, t); });
    room(x - 6, top + 24, 276, 226, "#FFD9A0", () => { rect(x - 6, top + 232, 280, 20, "#A9572A"); rect(x + 176, top + 128, 74, 54, C.ink, 6); rect(x + 181, top + 133, 64, 44, mix("#7FD8FF", "#FF9AC8", 0.5 + 0.5 * Math.sin(t * 5)), 4); rect(x + 168, top + 184, 92, 50, "#7A3B12", 5); rect(x + 20, top + 176, 100, 58, "#8A4DE8", 16); bird("hornbill", x + 76, top + 226, { t, s: 0.74, look: [0.8, 0.1], legs: false, air: 1, open: 0.3 * Math.max(0, Math.sin(t * 6)) }); rect(x + 12, top + 206, 116, 30, "#A46BF5", 12); });
    // the metal strip carries it down the outside
    const px = x + 344; line([[x, top - 24], [px, top - 24], [px, GY + 200], [540, 1300]], "#C98A4B", 13); for (let i = 0; i < 9; i++) { const u = mod(t * 1.5 + i / 9, 1), P = [[x, top - 24], [px, top - 24], [px, GY + 200], [540, 1300]], L = [344, 408, 356], S = u * 1108; let a = 0, q = S; while (a < 2 && q > L[a]) { q -= L[a]; a++; } const m = clamp(q / L[a]); circ(lerp(P[a][0], P[a + 1][0], m), lerp(P[a][1], P[a + 1][1], m), 13, "#FFF3B8"); }
    roots(540, 1300, t, 0.8 + 0.2 * f); worm(230, 1520, 1.05, t, 1); worm(860, 1700, 0.9, t + 2, 1); bone(200, 1770, 1); gem(850, 1450, 1.1);
    bolt(x, top - 78, 0.6, t, { look: [Math.sin(t * 1.4) * 0.5, 0.6], arms: 0.9, open: 0.6 });
  }

  // ---------- 2. 294 days ----------
  function daysScene(t) {
    const A = "vo02", n0 = w(A, 4), nd = w(A, 5), k = pr(t, n0 - 0.05, nd - n0 + 0.1, E.io), n = Math.round(294 * k); sky("#20115E", "#8D63F0", 700); [[180, 610, 0.8, 6], [900, 640, 0.85, -7], [560, 560, 0.9, 4]].forEach(([x, y, s, v]) => cloudy(x + v * t, y, s, "#4A37A0")); skyline(GY, "#33227E", "#281A66", "#FFE9A8", 33); rain(t, 40, GY); ground(["#4CC98C", "#2F9E6C", "#1A1050", "#140B40"]);
    letter("SUBANG", 540, GY + 14, { t, k: 1, c: "coral", s: 0.92, look: [0.2 * Math.sin(t * 2), -0.9], shock: t > n0 ? 0.7 : 0.1, sq: 0.1 * hit(t, w(A, 2), 0.4), seed: 3 });
    [[150, 0], [930, 1.6]].forEach(([x, q], i) => { const b = mod(t * 1.9 + q, 1), y = lerp(560, GY + 26, E.in(clamp(b * 2))); bolt(x, y, 0.5, t, { open: 0.5, arms: 1, glow: 0.3, a: 1 }); if (b > 0.5) halo(x, GY + 26, [70, 44], ["rgba(255,230,140,.25)", "rgba(255,240,180,.4)"]); });
    // one year, a square a day
    for (let i = 0; i < 365; i++) { const c = i % 25, r = Math.floor(i / 25), x = 112 + c * 35.7, y = 1276 + r * 33, j = (i * 173) % 365, on = j < n; rect(x - 15, y - 15, 30, 30, on ? C.yel : "#2F2378", 7); if (on) poly([[x - 1, y - 11], [x + 7, y - 11], [x + 2, y - 3], [x + 8, y - 3], [x - 5, y + 12], [x - 1, y + 2], [x - 8, y + 2]], C.ink); }
    tag(n + " OF 365", 540, 1838, 84, C.yel, C.ink, { s: 1 + 0.1 * hit(t, nd, 0.4) });
  }

  // ---------- 3. not through your bed ----------
  function bedScene(t) {
    const A = "vo03", go = w(A, 4), no = w(A, 5), bd = w(A, 8), up = w(A, 9), U = t > up; rect(-40, -40, W + 80, H + 80, "#2A1C6E"); halo(540, 760, [900, 660, 440], ["#33247F", "#3D2C92", "#4836A6"]); rect(-40, 540, W + 80, 26, "#1B1050"); rect(-40, GY + 6, W + 80, 46, "#A9572A"); rect(-40, GY + 6, W + 80, 12, "#C97A45");
    const fl = 0.5 + 0.5 * Math.sin(t * 19) * Math.sin(t * 6); rect(730, 610, 250, 230, C.cream, 12); room(746, 626, 218, 198, mix("#33227E", "#C9B4FF", 0.5 * fl), () => { jag(900, 600, 830, 840, 11 + Math.floor(t * 6), C.yel, 9, 5); }); rect(850, 626, 10, 198, C.cream); bedOf(400, GY + 8, 1.75, t, "goose", { up: U }); if (!U) zzz(330, 800, t);
    // the wrong way: from the ceiling, through the mattress, to the floor
    const q = pr(t, go - 0.1, 0.35), x = pr(t, no, 0.3, E.back); g.setLineDash([26, 18]); g.lineDashOffset = -t * 90; if (q > 0 && !U) line([[560, 570], [560, lerp(570, GY - 6, q)]], C.yel, 14); g.setLineDash([]); if (x > 0 && !U) cross(560, 770, 78 * (1 + 0.2 * hit(t, bd, 0.4)), x);
    if (U) [0, 1, 2].forEach((i) => { const u = mod(t * 1.9 + i / 3, 1); line([[500, 800 - 170 * u], [560, 740 - 170 * u], [620, 800 - 170 * u]], `rgba(255,201,60,${Math.sin(u * Math.PI)})`, 26); });
    // the neighbour below, in the bath
    rect(-40, 1052, W + 80, H, "#0F7F8C"); for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) rect(-20 + c * 128, 1230 + r * 80, 120, 72, "rgba(255,255,255,.06)", 6); rect(-40, 1840, W + 80, 120, "#0A5B65"); bird("king", 560, 1668, { t, s: 2.1, look: U ? [0, -0.9] : [0.5, 0.1], legs: false, air: 1, lid: U ? 0 : 0.35, shock: U ? 0.5 : 0, w: 0.4 }); g.beginPath(); g.moveTo(180, 1610); g.lineTo(900, 1610); g.quadraticCurveTo(890, 1850, 740, 1856); g.lineTo(340, 1856); g.quadraticCurveTo(190, 1850, 180, 1610); g.closePath(); fill("#FFF"); rect(150, 1590, 780, 40, "#DDE3FA", 20); for (let i = 0; i < 13; i++) circ(200 + i * 58, 1588 - 12 * Math.abs(Math.sin(t * 1.5 + i)), 26 + rnd(i) * 20, "#F4F8FF"); for (let i = 0; i < 8; i++) { const u = mod(t * 0.3 + rnd(i), 1); circ(220 + rnd(i * 3) * 640, 1560 - 280 * u, 9 + rnd(i) * 12, `rgba(255,255,255,${0.5 * (1 - u)})`); } rect(846, 1460, 18, 140, "#C6CEF0", 6); rect(800, 1452, 64, 18, "#C6CEF0", 8);
  }

  // ---------- 4. the slide ----------
  const PATH = [[330, 560], [330, 660], [604, 660], [604, 1420]], PL = [100, 274, 760], onPath = (u) => { let s = clamp(u) * 1134, a = 0; while (a < 2 && s > PL[a]) { s -= PL[a]; a++; } const m = clamp(s / PL[a]); return [lerp(PATH[a][0], PATH[a + 1][0], m), lerp(PATH[a][1], PATH[a + 1][1], m)]; };
  function slideScene(t) {
    const A = "vo04", rf = w(A, 3), sd = w(A, 7), gr = w(A, 11), sl = w(A, 14), f = 0.5 + 0.5 * Math.sin(t * 21) * Math.sin(t * 6); sky(NIGHT[0], mix(NIGHT[1], "#B79CFF", 0.3 * f), 640); cloudy(880, 610, 0.8, "#3A2A86"); skyline(GY, "#33227E", "#281A66", "#FFE9A8", 14); rain(t, 40, GY); ground(["#4CC98C", "#2F9E6C", SOIL[2], SOIL[3]]);
    flats(330, GY + 6, 420, 356, { k: "cream", look: [t > sd ? 0.8 : 0.1, t < sd ? -0.9 : t > gr ? 0.9 : 0], blink: blink(t, 0.5), mood: 0.7 }); rect(110, 650, 480, 22, C.coral, 8);
    const k1 = pr(t, rf - 0.3, 0.35), k2 = pr(t, sd - 0.35, 0.4), k3 = pr(t, gr - 0.4, 0.45); // the metal appears as it is named
    line([PATH[0], PATH[1], [lerp(330, 604, k1), 660]], "#8A5228", 30); line([PATH[0], PATH[1], [lerp(330, 604, k1), 660]], "#E9A15A", 20); if (k2 > 0) { line([[604, 660], [604, lerp(660, GY + 20, k2)]], "#8A5228", 30); line([[604, 660], [604, lerp(660, GY + 20, k2)]], "#E9A15A", 20); } if (k3 > 0) { line([[604, GY + 20], [604, lerp(GY + 20, 1420, k3)]], "#8A5228", 30); line([[604, GY + 20], [604, lerp(GY + 20, 1420, k3)]], "#E9A15A", 20); [[-210, 330], [0, 400], [210, 330]].forEach(([a, b]) => { line([[604, 1420], [604 + a * k3, 1420], [604 + a * k3, 1420 + b * k3]], "#8A5228", 26); line([[604, 1420], [604 + a * k3, 1420], [604 + a * k3, 1420 + b * k3]], "#C98A4B", 16); }); } circ(330, 556, 15, "#E9A15A");
    // the bolt rides it: roof, side, ground, then the others follow
    const u = keys(t, [[0, 0.0], [rf - 0.3, 0.3, 0.4], [sd - 0.35, 0.56, 0.45], [gr - 0.4, 1, 0.5]], E.io), [x, y] = onPath(u), wh = clamp((u - 0.05) * 9), land = pr(t, gr + 0.05, 0.4); if (land > 0) roots(604, 1500, t, land * (0.75 + 0.15 * f), 21);
    if (t > gr + 0.2) for (let i = 0; i < 4; i++) { const q = mod((t - gr) * 0.85 + i / 4, 1), [a, b] = onPath(q); bolt(a + 6, b + 24, 0.3, t + i, { open: 0.8, arms: 1, glow: 0.2 }); }
    worm(230, 1700, 1.05, t, t > gr ? 1 : 0); bone(900, 1780, 1); gem(890, 1360, 1); bolt(x + 14 * wh, y + (u > 0.35 ? 60 : 6), lerp(0.46, 0.7, clamp((u - 0.32) * 5)), t, { look: [0.3, u > 0.3 ? 0.9 : 0.2], open: 0.8 * wh, arms: 0.4 + 0.6 * wh, r: u > 0.05 && u < 0.33 ? 0.25 : 0 });
    [["METAL ROD", 206, 590, w(A, 0)], ["METAL STRIP", 868, 800, w(A, 4)], ["THE GROUND", 300, 1350, w(A, 9)]].forEach(([s, a, b, q], i) => { const k = pr(t, q, 0.3, E.back); if (k > 0 && !(i === 0 && u > 0.98 && false)) tag(s, i ? a : 170, i ? b : 600, i === 0 ? 40 : 54, i === 2 ? C.yel : C.cream, C.ink, { s: k }); });
  }

  // ---------- 5. 30,000 against 13 ----------
  const socket = (x, y, s, t, o = {}) => at2(x, y, () => { rect(-92, -176, 184, 184, "rgba(20,10,60,.3)", 26); rect(-92, -184, 184, 184, "#FFF", 26); rect(-78, -170, 156, 156, "#EEF1FB", 18); rect(-9, -70, 18, 34, C.ink, 4); rect(-52, -44, 32, 15, C.ink, 4); rect(20, -44, 32, 15, C.ink, 4); [-1, 1].forEach((q) => eye(q * 25, -118, 18, { look: [0, 0], shock: 0, lid: 0, blink: blink(t, 0.4), ...o }, "#EEF1FB")); }, { s });
  function ampsScene(t) {
    const A = "vo05", th = w(A, 1), so = w(A, 5), tn = w(A, 6); sky("#A3230F", "#FFB24A", 740); rect(-40, GY + 14, W + 80, H, "#3A0D1E"); rect(-40, GY + 14, W + 80, 16, "#FF9C7A"); for (let i = 0; i < 12; i++) at2(330, 800, () => poly([[0, 0], [-60, -1300], [60, -1300]], "rgba(255,255,255,.06)"), { r: (i / 12) * TAU + t * 0.14 });
    const fx = hit(t, th, 0.7), pump = 0.5 + 0.5 * Math.sin(t * 8); ell(330, GY + 24, 190, 20, "rgba(40,5,20,.35)"); bolt(306, GY + 16, 1.42 * (1 + 0.08 * fx), t, { look: [t > so ? 0.9 : 0, t > so ? 0.6 : 0], arms: 0.9 + 0.3 * pump, open: 0.4 + 0.5 * fx, glow: 0.4 }); const k1 = pr(t, th, 0.3, E.back), k2 = pr(t, so - 0.15, 0.35, E.back), k3 = pr(t, tn, 0.3, E.back);
    if (k2 > 0) { ell(830, GY + 18, 90, 12, "rgba(40,5,20,.35)"); socket(830, GY + 18, 0.92 * k2, t, { look: [-0.9, -0.7], shock: 0.8 }); } if (k1 > 0) tag("30,000 A", 322, 968, 82, C.ink, C.yel, { s: k1 }); if (k3 > 0) tag("13 A", 830, 780, 74, C.cream, C.ink, { s: k3 });
    // 2,304 little sockets: the same amps as one bolt
    const k = pr(t, tn - 0.95, 1.35, E.io); for (let i = 0; i < 2304; i++) { const c = i % 64, r = Math.floor(i / 64), on = i < 2304 * k; g.fillStyle = on ? (i === 0 ? "#FF5E5B" : (c + r) % 2 ? "#FFF6E3" : "#FFE08A") : "rgba(255,255,255,.08)"; g.fillRect(56 + c * 15.2, 1262 + r * 14.6, 11.5, 11.5); }
    if (k > 0) tag("= " + (Math.round((2300 * k) / 50) * 50).toLocaleString("en-US") + " SOCKETS", 540, 1846, 74, C.yel, C.ink, { s: 1 + 0.1 * hit(t, tn + 0.4, 0.3) });
  }

  // ---------- 6. some sneak in ----------
  const router = (x, y, s, t, o = {}) => at2(x, y, () => { const d = o.dead || 0; [-1, 1].forEach((q) => at2(q * 96, -100, () => { rect(-8, -150, 16, 156, C.navyS, 8); circ(0, -152, 13, d ? "#6A6FA8" : C.mint); }, { r: q * (0.14 + 1.15 * d) })); rect(-150, -122, 300, 122, C.navyS, 26); rect(-150, -128, 300, 116, C.navy, 26); for (let i = 0; i < 4; i++) circ(-102 + i * 68, -30, 8, d ? "#4A4F88" : Math.sin(t * 9 + i * 2) > 0 ? C.mint : "#2C7A6A"); if (d > 0.4) { [-1, 1].forEach((q) => { line([[q * 36 - 15, -92], [q * 36 + 15, -62]], C.cream, 8); line([[q * 36 + 15, -92], [q * 36 - 15, -62]], C.cream, 8); }); } else at2(0, -74, () => { [-1, 1].forEach((q) => eye(q * 30, 0, 19, { look: o.look || [0, 0], shock: o.shock || 0, lid: 0, blink: blink(t, 0.3) }, C.navy)); }); }, { s, r: 0.05 * d_(o) * Math.sin(t * 50) });
  const d_ = (o) => (o.dead && o.dead < 1 ? 1 : 0);
  const WIRE = [[-60, 1300], [900, 1300], [900, 1460], [180, 1460], [180, 1620], [900, 1620], [900, 1780], [-60, 1780]];
  function sneakScene(t) {
    const A = "vo06", sn = w(A, 4), wi = w(A, 8), by = w(A, 9), ro = w(A, 10); rect(-40, -40, W + 80, H + 80, "#153A7A"); halo(540, 780, [900, 660, 440], ["#1B4790", "#2256A8", "#2B67C2"]); rect(-40, GY + 6, W + 80, 26, "#C97A45"); rect(-40, GY + 30, W + 80, H, "#0E2654");
    const dead = pr(t, ro - 0.05, 0.4), y = 860; rect(560, GY - 80, 440, 24, "#A9572A", 8); rect(590, GY - 56, 22, 66, "#7A3B12"); rect(948, GY - 56, 22, 66, "#7A3B12"); rect(-40, y - 8, 620, 16, C.ink, 8); line([[560, y], [620, GY - 104]], C.ink, 16); router(790, GY - 80, 0.92, t, { dead, look: [-0.9, t > by ? 0.4 : 0], shock: clamp((t - by) * 4) }); if (dead > 0) for (let i = 0; i < 6; i++) { const u = mod(t * 0.7 + i / 6, 1); circ(790 + 50 * Math.sin(i * 2 + u * 4), GY - 210 - 190 * u, 20 + 34 * u, `rgba(200,205,240,${0.7 * (1 - u) * dead})`); }
    for (let i = 0; i < 4; i++) { const q = t < by ? lerp(-140, 500, pr(t, Z.sneak[0] + 0.1, by - Z.sneak[0], (z) => z)) - i * 118 : lerp(500 - i * 118, 720, pr(t, by + i * 0.09, 0.4, E.in)); if (q < 690) at2(0, 0, () => bolt(q, y - 6 - 16 * Math.abs(Math.sin(t * 9 + i * 1.4)), 0.46, t + i, { mask: 1, look: [i % 2 ? 0.8 : -0.4, 0], arms: 0.1, glow: 0.12, r: 0.1 * Math.sin(t * 9 + i) })); } if (dead > 0 && dead < 1) roots(790, GY - 140, t, 0.3, 7);
    // inside the wall: the same wires, more visitors
    line(WIRE, "#091A3C", 34); line(WIRE, "#3E63B0", 14); const len = [960, 160, 720, 160, 720, 160, 960], tot = 3840; for (let i = 0; i < 11; i++) { let s = mod((t - Z.sneak[0]) * 430 + i * (tot / 11), tot), a = 0; while (a < 6 && s > len[a]) { s -= len[a]; a++; } const m = clamp(s / len[a]), x = lerp(WIRE[a][0], WIRE[a + 1][0], m), yy = lerp(WIRE[a][1], WIRE[a + 1][1], m), f = WIRE[a + 1][0] < WIRE[a][0] ? -1 : 1; if (x > -40) bolt(x, yy + 4, 0.34, t + i, { mask: 1, f, look: [0.8, 0], arms: 0.2, glow: 0.15 }); }
    [["TV", 540, 1380, wi], ["FRIDGE", 540, 1540, wi + 0.12], ["AIRCON", 540, 1700, wi + 0.24]].forEach(([n, x, yy, q], i) => { const k = pr(t, q - 0.4, 0.35, E.back); if (k > 0) letter(n, x, yy + 52, { t, k: 1, c: ["coral", "mint", "org"][i], s: 0.62 * k, seed: i, look: [Math.sin(t * 4 + i), 0], shock: 0.8 }); });
  }

  // ---------- 7. before the storm, never during ----------
  const plug = (x, y, s, r = 0, al = 1, pins = 1) => at2(x, y, () => { rect(-46, -30, 92, 78, C.navyS, 16); rect(-46, -36, 92, 74, C.navy, 16); if (pins) { rect(-7, -74, 14, 42, "#E9C46A", 3); rect(-34, -60, 12, 28, "#E9C46A", 3); rect(22, -60, 12, 28, "#E9C46A", 3); } }, { s, r, a: al });
  function plugScene(t) {
    const A = "vo07", pl = w(A, 1), st = w(A, 6), nv = w(A, 8), dr = w(A, 9), N = pr(t, nv - 0.3, 0.45, E.io), out = pr(t, pl, 0.45, E.back); sky(mix("#2F6FD0", "#1B1050", N), mix("#FFE3A0", "#7A55DE", N), 700);
    // the cloud comes in from the right
    const cx = lerp(1180, 760, pr(t, st - 0.35, 0.6, E.out)) - 120 * N, gw = hit(t, nv, 0.8); if (N < 1) at2(200, 640 + 300 * N, () => { circ(0, 0, 74, "#FFF6DC"); circ(0, 0, 60, C.yelL); }, { a: 1 - N }); rain(t, Math.round(44 * N), GY); skyline(GY, mix("#7FA5F5", "#33227E", N), mix("#6A8FE6", "#281A66", N), "#FFE9A8", 25); rect(-40, GY + 8, W + 80, 30, "#C97A45"); cloudy(cx, 660, 1.35, mix("#8E86C8", "#3A2A86", N)); at2(cx, 660, () => face({ skin: mix("#8E86C8", "#3A2A86", N), look: [-0.7, 0.6], mood: -1, open: gw, shock: 0 }), { s: 1.5 });
    // the hornbill pulls, then keeps its wings off
    const px = lerp(330, 520, out); socket(230, GY - 6, 0.9, t, { look: [0.8, 0.2] }); if (N < 0.5) { line([[px + 30, GY - 60], [px + 110, GY - 20], [px + 260, GY + 4], [1120, GY + 4]], C.ink, 13); plug(px, GY - 62, 0.9, -Math.PI / 2 - 0.1 * out); } else { line([[640, GY - 6], [760, GY + 4], [1120, GY + 4]], C.ink, 13); plug(606, GY - 12, 0.9, -Math.PI / 2); } const hx = lerp(690, 820, N); bird("hornbill", hx + 60 * out * (1 - N), GY + 8, { t, f: -1, s: 1.2, look: [0.9, N > 0.5 ? -0.7 : 0.1], shock: 0.7 * gw, w: N > 0.5 ? 1.9 : 1.1, rot: N > 0.5 ? 0 : -0.16 * (1 - out) });
    // below: yes and no
    rect(-40, GY + 38, W + 80, H, "#1A1050"); [[285, 0], [795, 1]].forEach(([x, i]) => { const q = i ? pr(t, nv - 0.1, 0.35, E.back) : pr(t, Z.plug[0] + 0.45, 0.35, E.back); rect(x - 235, 1252, 470, 620, "rgba(255,255,255,.07)", 34); if (q <= 0) at2(x, 1590 - 26 * Math.abs(Math.sin(t * 4)), () => text("?", 0, 60, 190, C.yel), { r: 0.1 * Math.sin(t * 3) }); if (q > 0) at2(x, 1562, () => { rect(-235, -310, 470, 620, i ? "#3A1550" : "#0F6F7C", 34); clip(() => box(-235, -310, 470, 620, 34), () => { if (!i) { circ(120, -190, 60, "#FFE9A8"); cloud(-90, -170, 0.5, "rgba(255,255,255,.7)"); at2(-70, 150, () => socket(0, 0, 0.95, t, { look: [0.8, 0] })); const b = 12 * Math.sin(t * 4); line([[120, 60 + b], [170, 130], [260, 150]], C.ink, 13); plug(110, 30 + b, 0.95, -0.3); } else { cloudy(20, -190, 0.9, "#24135A"); rain(t + 3, 0, 0); jag(40, -130, -40, 30, 31 + Math.floor(t * 9), C.yel, 14, 5); at2(-70, 150, () => { socket(0, 0, 0.95, t, { look: [0.8, 0], shock: 0.8 }); plug(0, -50, 0.95, 0, 1, 0); }); for (let z = 0; z < 6; z++) { const a = (z / 6) * TAU + t * 3; line([[-70 + Math.cos(a) * 108, 60 + Math.sin(a) * 108], [-70 + Math.cos(a) * (140 + 10 * Math.sin(t * 30)), 60 + Math.sin(a) * (140 + 10 * Math.sin(t * 30))]], C.yel, 10); } line([[250, 20], [130, 44]], C.navyL, 62); [-0.5, 0, 0.5].forEach((r) => at2(140, 42, () => rect(-74, -13, 78, 26, C.navy, 13), { r })); } }); text(i ? "DURING" : "BEFORE", 0, 266, 78, C.cream); }, { s: q }); if (i ? t > dr : t > w(A, 4)) (i ? cross : tick)(x + 170, 1310, 62, pr(t, i ? dr : w(A, 4), 0.3, E.back)); });
  }

  // ---------- 8. the switch box ----------
  function keyScene(t) {
    const A = "vo08", kd = w(A, 2), ask = w(A, 4), su = w(A, 8), pt = w(A, 9), bx = w(A, 12); sky("#1489B8", "#FFF0B8", 720); skyline(GY, "#5FB9D6", "#4BA7C6", "#FFF6D0", 41); rect(-40, GY + 12, W + 80, H, "#0B4A66"); rect(-40, GY + 12, W + 80, 18, "#FFFDF4"); rect(700, 590, 270, GY - 576, "#7A3B12", 10); rect(718, 608, 234, GY - 594, "#C97A45", 8); rect(748, 650, 174, 110, "#A9572A", 8); rect(748, 790, 174, 160, "#A9572A", 8); circ(740, 812, 14, C.yel); text("8-8", 835, 724, 56, C.yelL);
    const kk = pr(t, kd - 0.15, 0.4, E.back); bird("goose", 330, GY + 20, { t, s: 1.4, look: [0.7, t > ask ? 0.5 : -0.4], open: t > ask && t < w(A, 13) + 0.2 ? 0.5 * Math.abs(Math.sin(t * 9)) : 0 }); if (kk > 0) at2(520, 800, () => { circ(0, -50, 46, C.yel); circ(0, -50, 20, "#7FC9DC"); rect(-13, -8, 26, 150, C.yel, 6); rect(8, 92, 44, 20, C.yel, 4); rect(8, 58, 32, 20, C.yel, 4); circ(-14, -66, 9, C.yelL); }, { s: kk * 1.1, r: 0.3 + 0.12 * Math.sin(t * 5) }); bird("king", 160, GY + 20, { t, s: 1.15, look: [0.8, -0.2] });
    // the box, open
    const z = 1 + 0.03 * hit(t, bx, 0.5); at2(540, 1560, () => { rect(-462, -280, 924, 596, "rgba(60,30,20,.3)", 40); rect(-462, -300, 924, 596, "#C6CEF0", 40); rect(-430, -268, 860, 532, "#F4F6FF", 28); text("SWITCH BOX", 0, -190, 62, C.ink); rect(-400, -30, 800, 12, "#C6CEF0", 6); const sp = pr(t, su - 0.05, 0.4, E.back); for (let i = 0; i < 7; i++) { const x = -346 + i * 115.5, S = i === 0; if (S) { g.setLineDash([16, 12]); g.lineDashOffset = -t * 30; box(x - 50, -140, 100, 300, 14); g.strokeStyle = C.coral; g.lineWidth = 6; g.stroke(); g.setLineDash([]); if (sp < 0.5) text("?", x, 40 + 8 * Math.sin(t * 6), 120, C.coral); } else { rect(x - 46, -132, 92, 292, "#2B2F73", 12); rect(x - 46, -132, 92, 280, "#474DA3", 12); rect(x - 18, -40 + 6 * Math.sin(t * 3 + i), 36, 84, C.cream, 8); [-1, 1].forEach((q) => eye(x + q * 18, -92, 13, { look: [sp > 0.5 ? -0.9 : 0.4 * Math.sin(t * 2 + i), 0], shock: 0, lid: 0, blink: blink(t, i * 0.4) }, "#474DA3")); } }
      if (sp > 0) at2(-346, 160, () => { rect(-56, -324, 112, 324, C.coralS, 14); rect(-56, -324, 112, 312, C.coral, 14); line([[-52, -196], [-86, -120], [-60, -70]], C.coralS, 16); [-1, 1].forEach((q) => { box(q * 25 - 22, -270, 44, 32, 9); fill("#120A34"); line([[q * 25 - 12, -262], [q * 25 - 5, -250]], "rgba(255,255,255,.6)", 5); }); rect(-10, -262, 20, 7, "#120A34"); line([[-16, -212], [16, -212]], "#7A1428", 7); at2(0, -90, () => text("SPD", 0, 0, 52, "#FFF", { sh: C.coralS })); }, { s: sp }); }, { s: z });
    // a spark tries its luck and bounces off
    const h = bx - 0.02, u = clamp((t - pt) / (h - pt)), b = clamp((t - h) / 0.75); if (t > pt) { const x = b > 0 ? lerp(104, -160, b) : lerp(-120, 104, u), y = b > 0 ? 1560 - 420 * Math.sin(b * 2.4) * 0.6 : 1560; bolt(x, y, 0.5, t, { mask: b > 0 ? 0 : 1, look: [0.8, 0], shock: b > 0 ? 1 : 0, open: b, r: -b * 5, glow: 0.2 }); if (b > 0 && b < 0.4) halo(130, 1500, [110, 70], ["rgba(255,230,140,.4)", "rgba(255,250,220,.7)"]); }
  }

  // ---------- fixed on screen ----------
  function heads(t) {
    const o = (...a) => one(t, ...a);
    if (t > F - 0.33) return o(F - 0.28, 99, "LIGHTNING JUST", 104, C.cream, "HIT THIS CONDO", C.yel, { ss: 100 });
    o(0, w("vo01", 5) - 0.03, "LIGHTNING JUST", 104, C.cream, "HIT THIS CONDO", C.yel, { ss: 100, p: 0.2 * hit(t, at("vo01", 2), 0.4) }); o(w("vo01", 5), Z.days[0] + 0.12, "AND NOBODY", 108, C.cream, t < w("vo01", 7) ? null : "NOTICED", C.yel, { ss: 108 });
    o(Z.days[0] + 0.3, w("vo02", 6) - 0.03, "LIGHTNING ON", 104, C.cream, t < w("vo02", 5) - 0.2 ? null : "294 DAYS", C.yel, { ss: 112 }); o(w("vo02", 6), Z.bed[0] + 0.1, "294 DAYS", 112, C.yel, "IN ONE YEAR", C.cream, { ss: 96 });
    o(Z.bed[0] + 0.26, w("vo03", 5) - 0.03, "WHERE DOES", 108, C.cream, t < w("vo03", 3) ? null : "IT GO?", C.yel, { ss: 112 }); o(w("vo03", 5), w("vo03", 9) - 0.03, "NOT THROUGH", 104, C.cream, t < w("vo03", 7) ? null : "YOUR BED", C.yel, { ss: 112 }); o(w("vo03", 9), Z.slide[0] + 0.12, "LOOK UP", 132, C.yel);
    o(Z.slide[0] + 0.3, w("vo04", 8) - 0.03, "METAL ON TOP", 104, C.cream, t < w("vo04", 5) ? null : "METAL DOWN", C.yel, { ss: 100 }); o(w("vo04", 8), w("vo04", 12) - 0.03, "INTO", 112, C.cream, t < w("vo04", 10) ? null : "THE GROUND", C.yel, { ss: 104 }); o(w("vo04", 12), Z.amps[0] + 0.1, "IT\u2019S A SLIDE", 124, C.yel);
    o(Z.amps[0] + 0.28, w("vo05", 3) - 0.03, "THAT\u2019S", 104, C.cream, t < w("vo05", 1) ? null : "30,000 AMPS", C.yel, { ss: 108 }); o(w("vo05", 3), Z.sneak[0] + 0.1, "WALL SOCKET?", 104, C.cream, t < w("vo05", 6) ? null : "13", C.yel, { ss: 124 });
    o(Z.sneak[0] + 0.26, w("vo06", 9) - 0.03, "SOME SNEAK IN", 104, C.cream, t < w("vo06", 6) ? null : "THROUGH THE WIRES", C.yel, { ss: 82 }); o(w("vo06", 9), Z.plug[0] + 0.12, "GOODBYE,", 108, C.cream, t < w("vo06", 10) ? null : "ROUTER", C.yel, { ss: 116 });
    o(Z.plug[0] + 0.3, w("vo07", 8) - 0.03, "PULL THE PLUGS", 104, C.cream, t < w("vo07", 4) ? null : "BEFORE THE STORM", C.yel, { ss: 86 }); o(w("vo07", 8), Z.key[0] + 0.1, "NEVER", 120, C.yel, t < w("vo07", 9) ? null : "DURING IT", C.cream, { ss: 108 });
    o(Z.key[0] + 0.26, w("vo08", 5) - 0.03, "ON KEY DAY", 108, C.cream, t < w("vo08", 4) ? null : "ASK THIS", C.yel, { ss: 112 }); o(w("vo08", 5), at("vo09", 0) - 0.1, "IS THERE A", 100, C.cream, t < w("vo08", 8) ? null : "SURGE PROTECTOR?", C.yel, { ss: 88 });
  }
  const NOTES = [
    [w("vo02", 4), Z.bed[0], ["Subang weather station, 2025."]],
    [w("vo05", 1), Z.sneak[0], ["An average bolt, next to a normal 13-amp socket."]],
    [w("vo07", 8), Z.key[0], ["If you can hear thunder, leave the plugs alone."]],
    [w("vo08", 8), at("vo09", 0) - 0.1, ["It softens surges. It can\u2019t stop a direct hit."]],
  ];

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  function world(t) {
    const S = [[Z.days, hitScene, daysScene, 1, 0], [Z.bed, daysScene, bedScene, 1, 0], [Z.slide, bedScene, slideScene, 0, -1], [Z.amps, slideScene, ampsScene, 0, 1], [Z.sneak, ampsScene, sneakScene, 1, 0], [Z.plug, sneakScene, plugScene, 1, 0], [Z.key, plugScene, keyScene, 1, 0], [Z.home, keyScene, (q) => hitScene(q - F), 0, -1]];
    for (const [z, a, b, dx, dy] of S) { if (t < z[0]) return a(t); if (inside(t, z)) return push(() => a(t), () => b(t), pr(t, ...z, E.io), dx, dy); }
    return hitScene(t - F); // time below zero runs into the first frame
  }
