
  // ==================== Damansara used to be a harbour ====================
  // The name DAMANSARA is a person. It stands on a jetty -> last stop -> a road is cut -> it was huge -> it packs and walks north -> it multiplies -> PJ or KL? -> which one? -> the jetty again, loops.
  const F = Q.film, ASK = "vo09";
  const Z = { stop: [at("vo02", 0) - 0.34, 0.45], road: [at("vo03", 0) - 0.34, 0.45], big: [at("vo04", 0) - 0.34, 0.45], many: [at("vo06", 0) - 0.3, 0.4], split: [at("vo07", 0) - 0.32, 0.45], ad: [at("vo08", 0) - 0.32, 0.45], home: [at("vo09", 0) - 0.36, 0.45] };
  const w = (v, i) => at(v, i) - 0.02;
  const sky = (a, b, y = 800) => { g.fillStyle = a; g.fillRect(-40, -40, W + 80, H + 80); halo(540, y, [1200, 940, 720, 520, 340], [0.12, 0.24, 0.38, 0.54, 0.72].map((q) => mix(a, b, q))); };
  const name = (x, y, o) => letter("DAMANSARA", x, y, { k: 1, c: "coral", ...o });
  const captain = (x, y, s, t) => at2(x, y, () => { rect(-46, -30, 92, 30, "#FFF", 8); ell(0, -34, 62, 24, "#FFF"); ell(12, -32, 46, 20, "#DDE3FA"); rect(-48, -12, 96, 16, C.navy, 5); circ(0, -20, 10, C.yel); g.beginPath(); g.ellipse(0, 6, 50, 12, 0, 0, Math.PI); fill(C.ink); }, { s, r: 0.05 + 0.03 * Math.sin(t * 2) });
  const palm = (x, y, s, t = 0) => at2(x, y, () => { g.beginPath(); g.moveTo(-9, 0); g.quadraticCurveTo(-4, -90, 16, -170); g.lineTo(28, -166); g.quadraticCurveTo(14, -80, 12, 0); g.closePath(); fill("#7A4A1E"); [-2.75, -2.15, -1.5, -0.85, -0.3, 0.25].forEach((a, i) => at2(22, -170, () => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(50, -34, 112, 8); g.quadraticCurveTo(52, -2, 0, 8); g.closePath(); fill(i % 2 ? "#2FA36F" : "#1F7F58"); }, { r: a + 0.04 * Math.sin(t * 1.6 + i + x) })); }, { s });
  // a paddle steamer. x, y = middle of the waterline
  function boat(x, y, s, t, o = {}) {
    const b = 5 * Math.sin(t * 2.1), tl = 0.018 * Math.sin(t * 1.7) + (o.tilt || 0);
    for (let i = 0; i < 6; i++) { const u = mod(t * 0.42 + i / 6, 1); circ(x + s * (-26 - 150 * u + (o.f === -1 ? 300 * u : 0)), y - s * (262 + 150 * u), s * (18 + 34 * u), `rgba(255,255,255,${0.8 * (1 - u)})`); }
    at2(x, y + b, () => {
      rect(-44, -262, 40, 120, C.ink, 6); rect(-44, -240, 40, 26, C.coral); rect(-52, -270, 56, 16, C.ink, 5);
      rect(-120, -168, 210, 84, C.cream, 8); rect(-134, -180, 238, 18, C.coralS, 8); [-90, -34, 22].forEach((q) => { circ(q + 12, -124, 20, C.navy); circ(q + 12, -124, 14, "#8FE2FF"); });
      g.beginPath(); g.moveTo(-200, -88); g.lineTo(214, -88); g.quadraticCurveTo(196, -10, 130, 26); g.lineTo(-150, 26); g.quadraticCurveTo(-196, 0, -200, -88); g.closePath(); fill("#A33A2A"); g.beginPath(); g.moveTo(-200, -88); g.lineTo(214, -88); g.lineTo(208, -62); g.lineTo(-199, -62); g.closePath(); fill(C.cream);
      circ(-96, -16, 62, "#5A1D18"); circ(-96, -16, 54, "#E9B25A"); for (let i = 0; i < 8; i++) at2(-96, -16, () => rect(-6, -54, 12, 54, "#8A4B23", 3), { r: (o.run === 0 ? 0 : t * 2.4) + (i / 8) * TAU }); circ(-96, -16, 13, "#5A1D18");
      if (o.crew !== 0) { bird("goose", 146, -86, { t, s: 0.8, legs: false, air: 1, look: o.look || [0.8, -0.2], open: o.open || 0, shock: o.shock || 0 }); }
    }, { sx: s * (o.f || 1), sy: s, r: tl });
  }
  const fish = (x, y, s, c, t, f = 1) => at2(x, y + Math.sin(t * 2 + x) * 6, () => { poly([[-34, 0], [-64, -22 + 5 * Math.sin(t * 9)], [-64, 22 - 5 * Math.sin(t * 9)]], c); ell(0, 0, 42, 25, c); ell(4, 9, 30, 13, "rgba(255,255,255,.28)"); circ(20, -6, 8, "#FFF"); circ(22, -6, 4.5, C.ink); }, { sx: s * f, sy: s });
  const croc = (x, y, s, t, f = 1, o = {}) => at2(x, y + 7 * Math.sin(t * 1.5), () => { const q = Math.sin(t * 3) * 14;
    g.beginPath(); g.moveTo(-90, -34); g.quadraticCurveTo(-210, -30, -290, q); g.quadraticCurveTo(-200, 26, -90, 34); g.closePath(); fill("#3E9A4B"); for (let i = 0; i < 7; i++) poly([[-200 + i * 42, -30 - (i > 2 ? 10 : 0)], [-182 + i * 42, -56 - (i > 2 ? 6 : 0)], [-164 + i * 42, -30 - (i > 2 ? 10 : 0)]], "#2C7A3A");
    ell(-10, 0, 130, 46, "#4DB45A"); ell(0, 20, 116, 24, "#BFE59A"); const op = 0.05 + 0.1 * (o.open || 0) + 0.02 * Math.sin(t * 2); at2(100, 6, () => { rect(-20, 0, 180, 24, "#3E9A4B", 12); for (let i = 0; i < 7; i++) poly([[8 + i * 21, 2], [16 + i * 21, -11], [24 + i * 21, 2]], "#FFF"); }, { r: op }); at2(100, 0, () => { rect(-30, -34, 194, 36, "#4DB45A", 16); for (let i = 0; i < 7; i++) poly([[14 + i * 21, 0], [22 + i * 21, 13], [30 + i * 21, 0]], "#FFF"); circ(150, -28, 8, "#2C7A3A"); }, { r: -op });
    circ(86, -42, 25, "#4DB45A"); eye(88, -44, 17, { look: o.look || [0.6, -0.5], shock: 0, lid: 0.15, blink: blink(t, 1) }, "#3E9A4B"); [[-70, 34], [40, 36]].forEach(([a, b], i) => line([[a, b - 8], [a - 8 + 10 * Math.sin(t * 3 + i), b + 24]], "#3E9A4B", 20)); }, { sx: s * f, sy: s });
  function water(t) { // everything under y = GY
    rect(-40, GY, W + 80, H, "#1E86C4"); rect(-40, 1290, W + 80, H, "#1870AE"); rect(-40, 1570, W + 80, H, "#125A95"); wave(-40, W + 40, GY + 4, 8, 180, t * 1.6, "#9BE4FF", 14); wave(-40, W + 40, GY + 44, 6, 230, -t * 1.2, "rgba(255,255,255,.22)", 7);
    g.beginPath(); g.moveTo(-40, 1810); g.quadraticCurveTo(300, 1760, 560, 1812); g.quadraticCurveTo(820, 1860, W + 40, 1800); g.lineTo(W + 40, H + 40); g.lineTo(-40, H + 40); fill("#C9A15A"); for (let i = 0; i < 6; i++) { const x = 60 + i * 200, k = Math.sin(t * 1.6 + i) * 16; g.beginPath(); g.moveTo(x, 1830); g.quadraticCurveTo(x + k, 1750, x + k * 1.6, 1690 - rnd(i) * 60); g.strokeStyle = i % 2 ? "#2FA36F" : "#1F7F58"; g.lineWidth = 16; g.lineCap = "round"; g.stroke(); }
    for (let i = 0; i < 9; i++) { const u = mod(t * 0.16 + rnd(i), 1); circ(80 + rnd(i * 5) * 920 + Math.sin(t * 2 + i) * 8, 1780 - 700 * u, 5 + rnd(i) * 9, `rgba(255,255,255,${0.3 * (1 - u)})`); }
  }
  const far = (t, x = 0) => { for (let i = 0; i < 11; i++) tree(-20 + i * 112 + x, GY + 8, 3.0 + rnd(i + 4) * 1.4, i % 2 ? "#2E9A78" : "#38A985", "#22775F"); };
  const jetty = (x0, x1) => { for (let x = x0 + 34; x < x1; x += 128) { rect(x - 13, 930, 26, 330, "#6B3A1A", 5); rect(x - 13, 930, 9, 330, "#8A5228", 4); } rect(x0, 916, x1 - x0, 30, "#A9692F", 6); for (let x = x0 + 8; x < x1 - 10; x += 62) rect(x, 916, 54, 13, "#D29552", 4); };

  // ---------- 1. the harbour ----------
  function harbour(t) { // below zero it is the end of the film
    sky("#0F7E92", "#FFDDA3", 760); glow(250, 640, 300, "#FFF1C8", 0.6); circ(250, 640, 78, "#FFF6DC"); cloud(900 - 7 * t, 610, 0.6, "rgba(255,255,255,.8)"); far(t); water(t);
    const honk = t > 0 ? hit(t, at("vo01", 7), 1) : 0; croc(330, 1570, 0.95, t, 1, { look: [0.5, -0.9] }); [[790, 1420, 0.9, "#FFC93C", -1], [900, 1500, 0.7, "#FF8A7D", -1], [170, 1330, 0.8, "#FF8A7D", 1], [640, 1700, 0.8, "#8CEBCB", 1]].forEach(([x, y, s, c, f]) => fish(x + 24 * Math.sin(t * 0.7 + x), y, s, c, t, f));
    boat(276 + 20 * Math.sin(t * 0.55), GY + 14, 0.98, t, { open: honk, look: [0.9, -0.1] }); if (honk > 0.05) [0, 1, 2].forEach((i) => { g.beginPath(); g.arc(236, 740, 40 + i * 30 + 26 * (1 - honk), -2.5, -0.65); g.strokeStyle = `rgba(255,255,255,${0.85 * honk})`; g.lineWidth = 9; g.lineCap = "round"; g.stroke(); });
    jetty(540, 1130); name(796, 918, { t, s: 0.55, look: [-0.8, 0.1], arms: 0.8 + 0.2 * Math.sin(t * 5), seed: 1 }); captain(796, 782, 0.64, t);
  }

  // ---------- 2. last stop ----------
  function stop(t) {
    sky("#0F7E92", "#FFDDA3", 760); cloud(260 + 6 * t, 600, 0.55, "rgba(255,255,255,.8)"); far(t, 50); [[960, 2.0], [1050, 1.7], [880, 1.5]].forEach(([x, s]) => palm(x, GY + 10, s, t)); water(t);
    const A = "vo02", ar = w(A, 7), no = w(A, 11), x = lerp(-240, 330, pr(t, Z.stop[0] + 0.1, ar - Z.stop[0], E.out)) + 46 * pr(t, no - 0.35, 0.3, E.in) - 60 * pr(t, no - 0.05, 0.5, E.out), bump = hit(t, no - 0.05, 0.7);
    // the last-stop board stands in the river
    [660, 1010].forEach((q) => { rect(q - 13, 700, 26, 560, "#6B3A1A", 5); rect(q - 13, 700, 9, 560, "#8A5228", 4); }); at2(835, 762, () => { rect(-222, -82, 444, 164, "rgba(20,10,60,.3)", 18); rect(-222, -90, 444, 164, C.coral, 18); box(-208, -76, 416, 136, 12); g.strokeStyle = C.cream; g.lineWidth = 6; g.stroke(); text("LAST STOP", 0, 14, 74, C.cream, { sh: C.coralS }); }, { s: 1 + 0.08 * hit(t, w(A, 8), 0.4), r: 0.05 * bump * Math.sin(t * 40) }); rect(620, 940, 430, 24, C.yel, 10); for (let i = 0; i < 6; i++) rect(640 + i * 72, 940, 36, 24, C.ink, 0);
    boat(x, GY + 14, 1.05, t, { tilt: 0.09 * bump * Math.sin(t * 22), open: bump, shock: bump, run: t < ar || (t > no - 0.35 && t < no) ? 1 : 0 });
    if (bump > 0.1) [0, 1, 2, 3].forEach((i) => { const a = -2.5 + i * 0.55; line([[590 + Math.cos(a) * 40, 930 + Math.sin(a) * 40], [590 + Math.cos(a) * (60 + 50 * bump), 930 + Math.sin(a) * (60 + 50 * bump)]], C.yelL, 9 * bump); });
    // two signs under water: where the boat came from, where it wanted to go
    croc(700, 1690, 0.95, t, -1, { open: bump, look: [0.4, -0.9] }); [[200, 1640, 0.8, "#FFC93C", 1], [330, 1720, 0.6, "#8CEBCB", 1]].forEach(([a, b, s, c, f]) => fish(a + 24 * Math.sin(t * 0.7 + a), b, s, c, t, f));
    const kk = pr(t, w(A, 5), 0.35, E.back), kl = pr(t, no, 0.35, E.back); line([[150, 1430], [930, 1430]], "rgba(255,255,255,.35)", 12); line([[150, 1430], [lerp(150, 620, pr(t, w(A, 5), ar - w(A, 5))), 1430]], C.yel, 12); at2(150, 1430, () => { circ(0, 0, 24, C.yel); tag("KLANG", 34, -72, 60, C.cream, C.ink); }, { s: kk }); at2(930, 1430, () => { circ(0, 0, 24, "#9BB8D8"); tag("KL", 0, -72, 60, C.cream, C.ink); }, { s: kl || 0.001 }); if (t > ar) cross(620, 1430, 40, pr(t, w(A, 8), 0.3, E.back));
  }

  // ---------- 3. the road ----------
  function road(t) {
    sky("#157A55", "#FFF0A8", 760); glow(860, 620, 260, "#FFF6D0", 0.6); circ(860, 620, 70, "#FFF6DC"); const A = "vo03", cut = w(A, 4), kl = w(A, 6), nm = w(A, 10), run = clamp((t - Z.road[0] - 0.2) / (kl - Z.road[0] - 0.1)), rx = lerp(-60, 1150, E.io(run)); for (let i = 0; i < 10; i++) tree(i * 124, GY - 40, 3.8 + rnd(i + 7) * 1.2, "#1F9168", "#176B4D");
    ground(["#54C27E", "#37A066", "#7A4A24", "#5E3618"]); [100, 260, 420, 580, 740, 900, 1050].forEach((x, i) => { const u = clamp((rx - x + 60) / 220); if (u < 1) at2(x, GY + 24, () => tree(0, 0, 4.0 + rnd(i) * 0.8, "#2FA36F", "#1F7F58"), { r: 1.5 * E.in(u), a: 1 - clamp((u - 0.75) * 4) }); else { rect(x - 17, GY - 12, 34, 40, "#8A4B23", 6); ell(x, GY - 12, 17, 7, "#E2A765"); } });
    // the road itself comes out behind the workers
    g.beginPath(); g.moveTo(-40, GY + 34); g.lineTo(Math.max(rx - 60, -40), GY + 34); g.lineTo(Math.max(rx - 80, -40), GY + 86); g.lineTo(-40, GY + 86); g.closePath(); fill("#E9B36A"); for (let x = 0; x < rx - 170; x += 120) rect(x, GY + 56, 60, 9, "#FFE3B0", 4);
    if (run < 1) { const ch = Math.sin(t * 22); bird("hornbill", rx, GY + 78, { t, s: 1.12, w: 0.4 + 0.5 * ch, open: 0.3 }); hat(rx, GY + 78, 1.12, 1, t); at2(rx + 62, GY - 30, () => { rect(-6, -10, 12, 96, "#7A3B12", 5); poly([[-6, -14], [46, -34], [50, 16], [-6, 12]], "#C6CEF0"); }, { r: 0.5 * ch + 0.2 }); }
    // the sign with the name on it
    const k = pr(t, nm - 0.1, 0.4, E.back); if (k > 0) { rect(526, 760, 28, 290 * k, "#7A3B12", 5); at2(540, 760, () => { rect(-388, -72, 776, 160, "rgba(20,10,60,.3)", 24); rect(-388, -80, 776, 160, "#2459C9", 24); box(-374, -66, 748, 132, 16); g.strokeStyle = C.cream; g.lineWidth = 6; g.stroke(); text("DAMANSARA ROAD", 0, 26, 74, C.cream, { sh: "#163C8E" }); }, { s: k * (1 + 0.05 * hit(t, w(A, 11), 0.4)) }); }
    if (t > kl + 0.1) { const gx = lerp(-120, 230, pr(t, kl + 0.1, 0.7)); bird("goose", gx, GY + 78, { t, s: 1.05, look: [0.7, -0.7] }); const px = lerp(1200, 880, pr(t, kl + 0.25, 0.7)); name(px, GY + 80, { t, s: 0.0001 }); bird("hornbill", px, GY + 78, { t, f: -1, s: 1.05, look: [0.7, -0.6] }); hat(px, GY + 78, 1.05, -1, t); }
    // how long it was: milestones under the ground
    const y = 1560, x0 = 130, x1 = 950, m = E.io(run); rect(x0 - 40, y - 26, x1 - x0 + 80, 52, "#3E2210", 26); rect(x0 - 26, y - 12, (x1 - x0 + 52) * m, 24, C.yel, 12); for (let i = 0; i <= 15; i++) { const x = lerp(x0, x1, i / 15.5), on = m > i / 15.5; at2(x, y - 26, () => { rect(-13, -58, 26, 58, on ? C.cream : "#8A6A4A", 11); rect(-13, -12, 26, 12, on ? C.coral : "#6B4E33", 3); }, { s: on ? 1 + 0.4 * hit(m * 15.5, i, 1.2) : 0.9 }); }
    at2(x0 + 84, y + 96, () => tag("HARBOUR", 0, 0, 52, C.cream, C.ink)); at2(x1 - 20, y + 96, () => tag("KL", 0, 0, 52, C.yel, C.ink), { s: pr(t, kl, 0.35, E.back) || 0.001 }); const d = 15.5 * m; at2(540, y + 210, () => text(d.toFixed(1) + " MILES", 0, 36, 104, C.yelL, { sh: "#2A1408" }), { s: 1 + 0.12 * hit(t, kl, 0.4) });
  }

  // ---------- 4 + 5. it was huge, then it walks north: one tall map, the camera goes up ----------
  const blob = (x, y, rx, ry, c, sd = 0) => { g.beginPath(); for (let i = 0; i <= 80; i++) { const a = (i / 80) * TAU, r = 1 + 0.07 * Math.sin(a * 3 + sd) + 0.045 * Math.sin(a * 5 + sd * 2); const X = x + Math.cos(a) * rx * r, Y = y + Math.sin(a) * ry * r; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.closePath(); fill(c); };
  const bag = (x, y, s, r = 0) => at2(x, y, () => { g.beginPath(); g.roundRect(-20, -84, 40, 26, 10); g.strokeStyle = "#5A2A12"; g.lineWidth = 9; g.stroke(); rect(-52, -70, 104, 70, "#A9572A", 12); rect(-52, -70, 104, 16, "#C97A45", 10); [-30, 22].forEach((q) => rect(q, -70, 10, 70, C.yel, 2)); }, { s, r });
  const UP = 1450; // how far north the camera goes
  function map(t) {
    const A = "vo04", hu = w(A, 4), B = "vo05", pk = w(B, 3), mv = w(B, 7), go = pr(t, mv - 0.12, 0.95, E.io), cam = UP * go; rect(-40, -40, W + 80, H + 80, "#2FA874"); g.save(); g.translate(0, cam);
    for (let i = 0; i < 46; i++) ell(rnd(i + 2) * W, -UP + rnd(i * 3 + 5) * (H + UP), 60 + rnd(i) * 90, 26 + rnd(i * 2) * 26, "rgba(20,110,80,.28)"); // fields
    g.beginPath(); g.moveTo(-60, 1880); g.bezierCurveTo(260, 1700, 300, 1560, 520, 1560); g.bezierCurveTo(800, 1560, 860, 1240, 1160, 1190); g.strokeStyle = "#2B8CE6"; g.lineWidth = 78; g.stroke(); g.strokeStyle = "#49B4FF"; g.lineWidth = 58; g.stroke(); g.beginPath(); g.moveTo(440, 1560); g.bezierCurveTo(420, 1200, 560, 900, 500, 500); g.bezierCurveTo(470, 200, 620, -300, 560, -900); g.lineWidth = 34; g.stroke();
    const k = pr(t, hu - 0.12, 0.5, E.back); if (k > 0) { blob(540, 1230, 500 * k, 560 * k, "rgba(255,94,91,.34)", 1); g.setLineDash([30, 22]); g.lineDashOffset = -t * 30; g.strokeStyle = C.cream; g.lineWidth = 9; g.stroke(); g.setLineDash([]); }
    [[150, 700], [930, 780], [120, 1620], [960, 1560], [820, 640], [250, 1760]].forEach(([x, y], i) => tree(x, y, 1.9, i % 2 ? "#2FA36F" : "#38B07C")); const town = (x, y, s, i) => { if (s <= 0) return; at2(x, y, () => { [[-120, 0, "#FFF1D6", C.coral], [0, 0, "#D6FFF0", "#8A4DE8"], [120, 0, "#FFF1D6", C.org || "#FF8A2B"]].forEach(([a, b, c, d]) => house(a, b, 1.15, c, d)); }, { s }); };
    [["SHAH ALAM", 280, 972, 5], ["SUBANG JAYA", 640, 1420, 7], ["SUNWAY", 780, 1690, 10]].forEach(([n, x, y, i], j) => { const p = pr(t, w(A, i) - 0.05, 0.35, E.back); town(x, y - 58, p, j); if (p > 0) tag(n, x, y, 62, C.cream, C.ink, { s: p }); });
    boat(lerp(40, 330, clamp((t - Z.big[0]) / 8)), 1772 - 150 * clamp((t - Z.big[0]) / 8), 0.36, t, { crew: 0 }); [[200, 820], [760, 1180], [420, 1500], [900, -200], [240, -700]].forEach(([x, y], i) => cloud(mod(x + (26 + 8 * i) * t, W + 400) - 200, y - 60, 0.7, "rgba(255,255,255,.2)")); // something always moves
    // the compass in the north
    at2(880, -UP + 700, () => { circ(0, 8, 108, "rgba(20,10,60,.35)"); circ(0, 0, 104, C.yel); circ(0, 0, 90, C.cream); poly([[0, -72], [18, 0], [-18, 0]], C.coral); poly([[0, 72], [18, 0], [-18, 0]], C.navy); circ(0, 0, 10, C.yel); }); at2(880, -UP + 562, () => text("N", 0, 0, 74, C.cream, { sh: C.ink })); [[140, 700], [230, 1500], [860, 1580], [560, 1720], [120, 1180], [960, 1260]].forEach(([a, b], i) => tree(a, -UP + b, 2.3, i % 2 ? "#2FA36F" : "#38B07C")); const dots = 9; for (let i = 0; i < dots; i++) { const q = i / dots; circ(540, lerp(640, -UP + 1060, q), 9, "rgba(255,246,227,.7)"); }
    // the name: big in the middle, then it packs and walks
    const s = lerp(0.62, 0.98, k) - 0.3 * pr(t, pk - 0.1, 0.3, E.io), x = lerp(540, 540, go), y = lerp(lerp(760, 690, 0), -UP + 1010, go); if (t > pk - 0.4) { const b = pr(t, pk - 0.1, 0.3, E.back); bag(x + 352, y + 4, 0.95 * b, go > 0 && go < 1 ? 0.2 * Math.sin(t * 20) : 0); }
    name(x, y, { t, s, run: go > 0.02 && go < 0.98 ? 1 : 0, look: [0, go > 0 ? -0.9 : 0.5], sq: 0.14 * hit(t, hu, 0.4) + 0.1 * hit(t, pk, 0.3), arms: t > hu && t < pk - 0.2 ? 1 : 0, seed: 1 });
    g.restore();
  }

  // ---------- 6. it multiplies ----------
  const BIG = [["JAYA", 250, 690, "mint"], ["UTAMA", 760, 690, "blue"], ["KOTA", 201, 900, "org"], ["ARA", 487, 900, "plum"], ["MUTIARA", 832, 900, "coral"]];
  const SML = ["PERDANA", "KIM", "DAMAI", "IDAMAN", "EMAS", "IMPIAN", "SRI", "LAGENDA", "PELANGI", "SUTERA", "SAUJANA"], SP = [[190, 1370], [450, 1370], [690, 1370], [930, 1370], [170, 1560], [430, 1560], [650, 1560], [900, 1560], [210, 1750], [540, 1750], [870, 1750]], LCs = ["coral", "mint", "blue", "org", "plum"];
  function many(t) {
    sky("#B8324F", "#FFC46B", 760); const A = "vo06", mu = w(A, 2), mo = w(A, 8); rect(-40, GY + 14, W + 80, H, "#7A1F45"); rect(-40, GY + 14, W + 80, 16, "#FF9C7A"); for (let i = 0; i < 12; i++) at2(540, 780, () => poly([[0, 0], [-70, -1300], [70, -1300]], "rgba(255,255,255,.05)"), { r: (i / 12) * TAU + t * 0.1 });
    const gone = pr(t, w(A, 3) - 0.18, 0.2, E.in), sh = t > mu ? 0.07 * Math.sin(t * 60) * (1 - gone) : 0; if (gone < 1) { name(540, 960, { t, s: 0.98 * (1 - gone), sq: sh, shock: t > mu ? 1 : 0, look: [0, 0], seed: 1 }); bag(170, 966, 0.95 * (1 - gone)); }
    BIG.forEach(([n, x, y, c], i) => { const a = w(A, 3 + i) - 0.06, k = pr(t, a, 0.34, E.back); if (k > 0) { const u = clamp((t - a) / 0.3); letter(n, lerp(540, x, E.out(u)), lerp(900, y, E.out(u)), { t, k: 1, c, s: 0.76 * k, size: n.length > 6 ? 96 : 116, seed: i, sq: 0.12 * hit(t, a + 0.28, 0.3), look: [0, t > mo ? 0.8 : 0], air: 0 }); } });
    SML.forEach((n, i) => { const a = mo - 0.08 + i * 0.062, k = pr(t, a, 0.3, E.back); if (k > 0) { const [x, y] = SP[i]; letter(n, x, y - 200 * (1 - E.out(clamp((t - a) / 0.26))), { t, k: 1, c: LCs[(i * 2 + 1) % 5], s: 0.5 * k, size: 100, seed: i + 5, look: [0, -0.5] }); } });
    // eyes in the dark until they come out
    SP.forEach(([x, y], i) => { const a = mo - 0.08 + i * 0.062; if (t < a) [-1, 1].forEach((q) => eye(x + q * 15, y - 60, 11, { look: [0.4 * Math.sin(t * 2 + i), -0.6], shock: 0, lid: 0, blink: blink(t, i * 0.37) }, "#5A1433")); });
  }

  // ---------- 7. PJ or KL ----------
  const towers = (x, y, s) => at2(x, y, () => { [-62, 62].forEach((q) => { poly([[q - 34, 0], [q - 34, -250], [q - 24, -300], [q - 12, -340], [q, -410], [q + 12, -340], [q + 24, -300], [q + 34, -250], [q + 34, 0]], "#C6CEF0"); poly([[q + 8, 0], [q + 8, -350], [q + 24, -300], [q + 34, -250], [q + 34, 0]], "#96A2DC"); for (let i = 0; i < 9; i++) rect(q - 30, -240 + i * 26, 60, 6, "#7B88CC"); }); rect(-34, -178, 68, 16, "#96A2DC", 4); }, { s });
  const env = (x, y, s, r, q) => at2(x, y, () => { rect(-62, -40, 124, 84, "rgba(20,10,60,.3)", 8); rect(-62, -44, 124, 84, C.cream, 8); line([[-58, -38], [0, 6], [58, -38]], "#D9BC8E", 7); if (q) text("?", 0, 34, 50, C.coralS); }, { s, r });
  function split(t) {
    const A = "vo07", pj = w(A, 3), he = w(A, 5), kl = w(A, 8), dv = 560; rect(-40, -40, dv + 40, H + 80, "#0F7F8C"); rect(dv, -40, W - dv + 40, H + 80, "#4B2BA8"); clip(() => { g.beginPath(); g.rect(-40, -40, dv + 40, GY + 60); }, () => halo(280, 800, [560, 420, 280], ["#1A93A0", "#28A7B2", "#3CBCC5"])); clip(() => { g.beginPath(); g.rect(dv, -40, W, GY + 60); }, () => { halo(820, 800, [560, 420, 280], ["#5A38BC", "#6C48D0", "#8160E2"]); });
    rect(-40, GY + 10, dv + 40, H, "#0B5F69"); rect(-40, GY + 10, dv + 40, 18, "#4CE0B3"); rect(dv, GY + 10, W, H, "#351C80"); rect(dv, GY + 10, W, 18, "#B58BFF"); towers(948, GY + 10, 0.92);
    // the crowd on the PJ side
    [["JAYA", 130, 1012, "mint"], ["UTAMA", 390, 1012, "blue"], ["KOTA", 150, 880, "org"], ["ARA", 380, 880, "plum"], ["MUTIARA", 262, 748, "coral"]].forEach(([n, x, y, c], i) => letter(n, x, y - 60 * Math.abs(Math.sin(clamp((t - pj - i * 0.04) / 0.4) * Math.PI)) * 0.5, { t, k: 1, c, s: 0.55, size: n.length > 6 ? 100 : 116, seed: i, look: [t > he ? 0.9 : 0, 0], legs: 1 })); 
    // a hill with one name on it
    const h = pr(t, he - 0.08, 0.4, E.back); clip(() => { g.beginPath(); g.rect(dv, 300, W, GY - 288); }, () => { ell(740, GY + 40, 230, 250 * Math.max(h, 0.05), "#2FA874"); ell(720, GY + 46, 190, 220 * Math.max(h, 0.05), "#48C58C"); }); if (h > 0) letter("HEIGHTS", 742, GY - 206 * h, { t, k: 1, c: "coral", s: 0.56 * h, size: 100, seed: 7, look: [t > kl ? 0.6 : -0.6, 0], arms: t > kl ? 1 : 0, shock: 0.6 * hit(t, he, 0.6) });
    for (let y = 560; y < H; y += 74) rect(dv - 7, y, 14, 44, C.yel, 4); const p1 = pr(t, pj - 0.05, 0.35, E.back), p2 = pr(t, kl - 0.05, 0.35, E.back); 
    // the postman underneath, with letters that only say Damansara
    for (let i = 0; i < 9; i++) { const u = mod(t * 0.22 + rnd(i * 3), 1); env(80 + rnd(i * 7 + 2) * 920, 1260 + 720 * u, 0.62, 0.5 * Math.sin(t * 1.4 + i * 2), 1); }
    if (p1 > 0) at2(270, 1410, () => { rect(-150, -86, 300, 172, "rgba(10,5,40,.3)", 36); rect(-150, -94, 300, 172, C.mint, 36); text("PJ", 0, 40, 142, C.ink); }, { s: p1 }); if (p2 > 0) at2(818, 1410, () => { rect(-150, -86, 300, 172, "rgba(10,5,40,.3)", 36); rect(-150, -94, 300, 172, C.yel, 36); text("KL", 0, 40, 142, C.ink); }, { s: p2 });
    bird("goose", 540, 1900, { t, s: 1.5, look: [Math.sin(t * 2.6), -0.6], shock: 0.3, w: 1.9 }); bag(650, 1900, 1.0);
  }

  // ---------- 8. which one? ----------
  function ad(t) {
    sky("#24135A", "#7A4DE0", 780); stars(44, 20, 640, t, 5); skyline(GY, "#3B2390", "#2E1A78", "#FFE9A8", 21); ground(["#4CC98C", "#2F9E6C", "#2C1668", "#221055"]); const A = "vo08", ds = w(A, 6), ask = w(A, 7), wh = w(A, 8), one1 = w(A, 9);
    // the billboard
    [250, 830].forEach((x) => rect(x - 14, 840, 28, 180, "#8A93D6", 5)); at2(540, 726, () => { rect(-420, -164, 840, 336, "rgba(10,5,40,.45)", 22); rect(-420, -176, 840, 336, C.cream, 22); rect(-420, -176, 840, 92, C.coral, 22); rect(-420, -120, 840, 36, C.coral); text("HOME FOR SALE", 0, -106, 58, "#FFF", { sh: C.coralS }); at2(0, 40, () => text("DAMANSARA", 0, 34, 122, C.ink), { s: pr(t, ds - 0.05, 0.3, E.back) || 0.001 }); if (t < ds - 0.05) rect(-300, 30, 600, 26, "#EBD6B4", 13); }, { r: 0.012 * Math.sin(t * 2) });
    bird("king", 208, GY + 34, { t, s: 1.35, look: [0.8, -0.4], w: 0.3 }); const q = pr(t, ask, 0.3, E.back); bird("goose", 902, GY + 40, { t, f: -1, s: 1.12, look: [0.8, t > ask ? -0.1 : -0.7], open: 0.8 * hit(t, wh, 0.6) }); if (q > 0) at2(720, GY - 96, () => { circ(0, 0, 58, "#FFF"); poly([[36, 34], [92, 56], [48, 8]], "#FFF"); text("?", 0, 34, 96, C.coralS); }, { s: q * (1 + 0.15 * hit(t, one1, 0.4)) });
    // below: every pin says yes
    const N = [["HEIGHTS", 230, 1450, C.yel], ["JAYA", 540, 1390, C.mint], ["KOTA", 850, 1450, "#FF8A2B"], ["ARA", 300, 1740, "#B58BFF"], ["PERDANA", 780, 1740, "#7FD8FF"]]; N.forEach(([n, x, y, c], i) => { const a0 = Z.ad[0] + 0.3 + i * 0.1, a = wh - 0.05 + i * 0.07, on = pr(t, a, 0.3, E.back), k = pr(t, a0, 0.34, E.back), jump = 26 * Math.abs(Math.sin((t - a) * 5 + i)) * (t > a ? 1 : 0); ell(x, y + 92, 46 * (1 - jump / 60), 10, "rgba(0,0,0,.35)"); if (k > 0) at2(x, y + 90 - jump, () => { const cc = mix("#5B4A9E", c.length === 7 ? c : "#4CE0B3", on); poly([[-44, -84], [0, 0], [44, -84]], cc); circ(0, -110, 62, cc); [-1, 1].forEach((z) => eye(z * 22, -114, 17, { look: [0, -0.6], shock: 0, lid: 0, blink: blink(t, i * 0.6) }, cc)); if (on > 0) tag(n, 0, -212, 48, C.cream, C.ink, { s: on }); }, { s: k }); });
  }

  // ---------- fixed on screen ----------
  function heads(t) {
    const o = (...a) => one(t, ...a);
    if (t > F - 0.33) return o(F - 0.28, 99, "DAMANSARA WAS", 104, C.cream, "A HARBOUR", C.yel, { ss: 108 });
    o(0, Z.stop[0] + 0.12, "DAMANSARA WAS", 104, C.cream, "A HARBOUR", C.yel, { ss: 108, p: 0.2 * hit(t, at("vo01", 7), 0.4) });
    o(Z.stop[0] + 0.3, w("vo02", 7) - 0.03, "THE 1870s", 116, C.cream); o(w("vo02", 7), Z.road[0] + 0.12, "BOATS FROM KLANG", 94, C.cream, t < w("vo02", 11) ? null : "HAD TO STOP HERE", C.yel, { ss: 84 });
    o(Z.road[0] + 0.3, w("vo03", 7) - 0.03, "SO THEY CUT", 104, C.cream, t < w("vo03", 5) ? null : "A ROAD TO KL", C.yel, { ss: 96 }); o(w("vo03", 7), Z.big[0] + 0.12, "ITS NAME?", 116, C.cream);
    o(Z.big[0] + 0.3, at("vo05", 0) - 0.12, "OLD DAMANSARA", 100, C.cream, t < w("vo04", 4) ? null : "WAS HUGE", C.yel, { ss: 104 });
    o(at("vo05", 0) - 0.05, w("vo05", 7) - 0.03, "THE NAME", 108, C.cream, t < w("vo05", 3) ? null : "PACKED ITS BAGS", C.yel, { ss: 90 }); o(w("vo05", 7), Z.many[0] + 0.1, "AND MOVED", 104, C.cream, t < w("vo05", 8) ? null : "NORTH", C.yel, { ss: 112 });
    o(Z.many[0] + 0.28, w("vo06", 8) - 0.03, "IT MULTIPLIED", 112, C.cream); o(w("vo06", 8), Z.split[0] + 0.12, "MORE THAN 20", 116, C.yel, null, null, { p: 0.4 * hit(t, w("vo06", 10), 0.4) });
    o(Z.split[0] + 0.3, w("vo07", 4) - 0.03, "MOST ARE IN PJ", 104, C.cream); o(w("vo07", 4), Z.ad[0] + 0.12, "BUT HEIGHTS?", 104, C.cream, t < w("vo07", 7) ? null : "THAT\u2019S KL", C.yel, { ss: 104 });
    o(Z.ad[0] + 0.3, w("vo08", 7) - 0.03, "THE AD SAYS", 104, C.cream); o(w("vo08", 7), at("vo09", 0) - 0.1, "ASK:", 104, C.cream, t < w("vo08", 8) ? null : "WHICH ONE?", C.yel, { ss: 112 });
  }
  const NOTES = [
    [w("vo03", 6), Z.big[0], ["About 15.5 miles, ending at Brickfields."]],
    [w("vo04", 5), at("vo05", 0) - 0.1, ["The old sub-district (mukim) of Damansara."]],
    [w("vo06", 8), Z.split[0], ["Names with Damansara in them, around PJ."]],
  ];

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  function world(t) {
    const S = [[Z.stop, harbour, stop, 1, 0], [Z.road, stop, road, 1, 0], [Z.big, road, map, 0, 1], [Z.many, map, many, 0, -1], [Z.split, many, split, 1, 0], [Z.ad, split, ad, 0, -1], [Z.home, ad, (q) => harbour(q - F), 1, 0]];
    for (const [z, a, b, dx, dy] of S) { if (t < z[0]) return a(t); if (inside(t, z)) return push(() => a(t), () => b(t), pr(t, ...z, E.io), dx, dy); }
    return harbour(t - F); // time below zero runs into the first frame
  }
