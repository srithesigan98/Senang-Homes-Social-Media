
  // ==================== The day KL has no shadows ====================
  // The shadows are on holiday under the street -> the sun climbs on top -> the date -> half the year from the north -> which side cooks -> east and west -> the roof -> view at four -> the street again, loops.
  const F = Q.film, ASK = "vo09";
  const Z = { top: [at("vo02", 0) - 0.34, 0.45], date: [at("vo03", 0) - 0.32, 0.45], north: [at("vo04", 0) - 0.34, 0.45], side: [at("vo05", 0) - 0.32, 0.45], rooms: [at("vo06", 0) - 0.3, 0.42], roof: [at("vo07", 0) - 0.34, 0.45], view: [at("vo08", 0) - 0.3, 0.42], home: [at("vo09", 0) - 0.36, 0.45] };
  const w = (v, i) => at(v, i) - 0.02;
  const sky = (a, b, y = 800) => { g.fillStyle = a; g.fillRect(-40, -40, W + 80, H + 80); halo(540, y, [1200, 940, 720, 520, 340], [0.12, 0.24, 0.38, 0.54, 0.72].map((q) => mix(a, b, q))); };
  const NS = { air: 0.001 }; // a bird without its shadow
  function sun(x, y, r, t, o = {}) {
    glow(x, y, r * 3.4, "#FFF0B0", 0.55); at2(x, y, () => { for (let i = 0; i < 12; i++) at2(0, 0, () => poly([[r * 1.12, -r * 0.13], [r * (1.44 + 0.07 * Math.sin(t * 5 + i * 2)), 0], [r * 1.12, r * 0.13]], C.yel), { r: (i / 12) * TAU + t * 0.35 }); circ(0, 0, r, C.yelS); circ(-r * 0.05, -r * 0.05, r * 0.94, C.yel); ell(-r * 0.36, -r * 0.46, r * 0.34, r * 0.18, C.yelL, -0.6); at2(0, r * 0.06, () => face({ skin: C.yelS, look: o.look || [0, 0.7], open: o.open || 0, mood: o.mood == null ? 1 : o.mood, shock: o.shock || 0, blink: blink(t, 0.9) }), { s: r / 74 });
      if (o.shades) at2(0, -r * 0.1, () => { [-1, 1].forEach((q) => { box(q * r * 0.37 - r * 0.3, -r * 0.2, r * 0.6, r * 0.4, r * 0.14); fill("#120A34"); line([[q * r * 0.37 - r * 0.14, -r * 0.1], [q * r * 0.37 - r * 0.04, r * 0.06]], "rgba(255,255,255,.55)", r * 0.06); }); rect(-r * 0.12, -r * 0.12, r * 0.24, r * 0.08, "#120A34"); }); }, { s: o.s || 1 });
  }
  // shadows are people too. kinds: goose, hornbill, flats
  const DK = "#1B1147", DK2 = "#2A1C63";
  function shade(kind, x, y, s, t, o = {}) {
    at2(x, y, () => { const c = o.c || DK;
      if (kind === "goose") { ell(0, -46, 62, 44, c); g.beginPath(); g.moveTo(22, -60); g.quadraticCurveTo(38, -110, 30, -158); g.lineWidth = 36; g.lineCap = "round"; g.strokeStyle = c; g.stroke(); circ(34, -162, 32, c); poly([[54, -176], [104, -156], [54, -146]], c); poly([[-40, -58], [-94, -72], [-84, -30]], c); }
      else if (kind === "hornbill") { g.beginPath(); g.moveTo(-50, -52); g.bezierCurveTo(-52, -110, -28, -164, 14, -164); g.bezierCurveTo(52, -164, 58, -120, 54, -76); g.bezierCurveTo(50, -24, 26, -4, 0, -4); g.bezierCurveTo(-30, -4, -48, -22, -50, -52); g.closePath(); fill(c); g.beginPath(); g.moveTo(30, -150); g.quadraticCurveTo(110, -176, 132, -88); g.quadraticCurveTo(90, -120, 40, -112); g.closePath(); fill(c); poly([[-34, -52], [-98, -24], [-20, -20]], c); }
      else { rect(-70, -210, 140, 210, c, 14); rect(-30, -236, 60, 34, c, 8); }
      const [ex, ey] = kind === "goose" ? [34, -166] : kind === "hornbill" ? [18, -124] : [0, -158]; [-13, 13].forEach((q) => eye(ex + q, ey, 11, { look: o.look || [0.4, 0], shock: 0, lid: o.lid == null ? 0.3 : o.lid, blink: blink(t, x * 0.01) }, c));
      if (kind === "flats") { g.beginPath(); g.arc(0, -130, 16, 0.2, Math.PI - 0.2); g.strokeStyle = "#8F7FE0"; g.lineWidth = 5; g.stroke(); }
    }, { sx: s * (o.f || 1), sy: s, r: o.r || 0 });
  }
  const chair = (x, y, s, c, f = 1) => at2(x, y, () => { line([[-96, 0], [58, -66]], "#C98A4B", 11); line([[-60, -66], [66, 0]], "#A9692F", 11); line([[-150, -176], [-62, -58], [96, -52]], "#C98A4B", 12); g.beginPath(); g.moveTo(-146, -168); g.quadraticCurveTo(-84, -44, -40, -52); g.lineTo(92, -50); g.strokeStyle = c; g.lineWidth = 20; g.lineJoin = "round"; g.stroke(); }, { sx: s * f, sy: s });
  const umbrella = (x, y, s, t, c = C.coral) => at2(x, y, () => { rect(-6, -300, 12, 300, C.cream, 5); for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0, -330); g.arc(0, -262, 190, Math.PI + (i / 6) * Math.PI, Math.PI + ((i + 1) / 6) * Math.PI); g.closePath(); fill(i % 2 ? C.cream : c); } circ(0, -452, 9, C.yel); }, { s, r: 0.02 * Math.sin(t * 1.4) });
  const juice = (x, y, s, t) => at2(x, y, () => { poly([[-24, -66], [24, -66], [17, 0], [-17, 0]], "#CDEBFF"); poly([[-22, -48], [22, -48], [17, 0], [-17, 0]], C.bill); line([[4, -40], [22, -100]], C.coral, 7); circ(-22, -66, 15, C.yel); }, { s });
  const lamp = (x, s) => at2(x, GY + 8, () => { rect(-7, -270, 14, 270, C.navy, 5); rect(-16, -14, 32, 14, C.navyS, 4); rect(-6, -276, 74, 12, C.navy, 6); poly([[36, -264], [92, -264], [82, -240], [46, -240]], C.yel); }, { s });

  // ---------- 1. the street without shadows ----------
  function street(t) { // below zero it is the end of the film
    sky("#1A7FE0", "#A6ECFF", 660); [[120, 650, 0.5, 8], [980, 600, 0.5, -7]].forEach(([x, y, s, v]) => cloud(x + v * t, y, s, "rgba(255,255,255,.92)")); skyline(GY, "#7FA5F5", "#6A8FE6", "#FFF0B8", 12); const no = t > 0 ? hit(t, at("vo01", 5), 0.9) : 0;
    flats(150, GY + 2, 220, 380, { k: "cream", look: [0.6, 0.9], blink: blink(t, 0.4), mood: 0.4, shock: 0.5 * no }); flats(936, GY + 2, 214, 340, { k: "mint", look: [-0.6, 0.9], blink: blink(t, 1.6), mood: 0.4, shock: 0.5 * no });
    ground(["#FFD88A", "#EFB75A", "#4A2A9C", "#371C7C"]); lamp(306, 1); sun(540, 650, 92, t, { shades: 1, look: [0, 0.8], open: 0.4 + 0.3 * no });
    bird("goose", 432, GY + 40, { t, ...NS, s: 1.12, look: [0.3, 0.9], shock: 0.8 * no, open: 0.6 * no }); bird("hornbill", 742, GY + 40, { t, ...NS, f: -1, s: 1.12, look: [0.5, 0.9], shock: 0.8 * no });
    // the shadows' holiday
    rect(-40, 1290, W + 80, 700, "#2D7FD0"); circ(200, 1420, 60, "#FFF6DC"); rect(-40, 1500, W + 80, 60, "#2468B8"); wave(-40, W + 40, 1504, 6, 160, t * 1.5, "#A6E3FF", 9); wave(-40, W + 40, 1538, 5, 210, -t * 1.2, "rgba(255,255,255,.35)", 6); g.beginPath(); g.moveTo(-40, 1590); g.quadraticCurveTo(540, 1540, W + 40, 1586); g.lineTo(W + 40, H + 40); g.lineTo(-40, H + 40); g.closePath(); fill("#F6D28B"); for (let i = 0; i < 26; i++) ell(rnd(i + 3) * W, 1620 + rnd(i * 3) * 290, 6 + rnd(i) * 7, 3, "#E2B563"); g.beginPath(); g.moveTo(-40, 1240); g.lineTo(W + 40, 1240); g.lineTo(W + 40, 1296); g.quadraticCurveTo(820, 1330, 560, 1294); g.quadraticCurveTo(280, 1262, -40, 1304); g.closePath(); fill("#4A2A9C");
    umbrella(300, 1830, 0.95, t); chair(300, 1840, 1.05, C.mint); shade("goose", 268, 1788, 0.98, t, { r: -0.42 + 0.02 * Math.sin(t * 1.6), look: [0.4, -0.2] }); chair(806, 1850, 1.05, C.yel, -1); shade("hornbill", 838, 1798, 0.98, t, { f: -1, r: 0.38 + 0.02 * Math.sin(t * 1.5 + 1), look: [0.5, -0.2] }); juice(520, 1850, 1.1, t); shade("flats", 610, 1700, 0.62, t, { look: [Math.sin(t * 1.1), 0], lid: 0.1 });
    at2(850, 1420, () => { rect(-8, 0, 16, 190, "#7A3B12", 4); rect(-150, -56, 300, 104, "#7A3B12", 14); rect(-150, -62, 300, 104, "#A9572A", 14); text("ON LEAVE", 0, 10, 54, C.cream); }, { r: 0.03 * Math.sin(t * 1.7) });
  }

  // ---------- 2. the sun climbs, the shadow shrinks ----------
  function climb(t) {
    const A = "vo02", on = w(A, 6), sh = w(A, 12), fe = w(A, 16), k = pr(t, Z.top[0] + 0.1, on - Z.top[0], E.io), a = lerp(62, 0, k) * DEG; sky("#1766C4", "#9FE6FF", 700); cloud(900 - 6 * t, 600, 0.55, "rgba(255,255,255,.9)"); skyline(GY, "#7FA5F5", "#6A8FE6", "#FFF0B8", 12); ground(["#FFD88A", "#EFB75A", "#24135A", "#1B0D49"]);
    const R = 400, cx = 540, cy = GY + 40, sx = cx - Math.sin(a) * (R + 60), sy = cy + 60 - Math.cos(a) * (R + 60); g.setLineDash([16, 18]); g.beginPath(); g.arc(cx, cy + 60, R + 60, -Math.PI / 2 - 62 * DEG, -Math.PI / 2 + 62 * DEG); g.strokeStyle = "rgba(255,246,227,.55)"; g.lineWidth = 6; g.stroke(); if (k > 0.98) { line([[cx, sy + 96], [cx, cy - 250]], C.yelL, 7); } g.setLineDash([]);
    // the shadow on the pavement: exactly as long as the angle makes it
    const len = 190 * Math.tan(a), duck = pr(t, sh, 0.4, E.back); if (len > 4) { g.beginPath(); g.moveTo(cx - 46, cy + 4); g.lineTo(cx + 46, cy + 4); g.quadraticCurveTo(cx + 60 + len, cy + 8, cx + 40 + len, cy + 34); g.quadraticCurveTo(cx + len * 0.4, cy + 40, cx - 46, cy + 14); g.closePath(); fill(DK); if (len > 60) [-14, 14].forEach((q) => eye(cx + len + 12 + q, cy + 17, 9, { look: [-0.7, -0.4], shock: 0, lid: 0, blink: blink(t, 0.5) }, DK)); }
    if (duck > 0) { ell(cx, cy + 8, 66 * duck, 17, DK); [-18, 18].forEach((q) => eye(cx + q, cy + 9, 10 * duck, { look: [Math.sin(t * 5) * 0.8, 0], shock: 0.3, lid: 0, blink: 0 }, DK)); }
    bird("hornbill", cx - 6, cy + 2, { t, ...NS, s: 1.35, look: [k < 1 ? -0.4 : 0.2, t > sh ? 0.9 : -0.9], shock: 0.7 * hit(t, sh, 0.6), rot: 0 }); sun(sx, sy, 84, t, { look: [0.2 + 0.4 * (1 - k), 0.8], mood: 1, s: 1 + 0.15 * hit(t, on, 0.4) });
    // two days out of 365
    const M = "JFMAMJJASOND", tw = w(A, 0); for (let i = 0; i < 12; i++) { const c = i % 4, r = Math.floor(i / 4), x = 210 + c * 220, y = 1390 + r * 180, hot = (i === 2 && t > tw + 0.1) || (i === 8 && t > w(A, 2)), z = 1 + 0.18 * hit(t, i === 2 ? tw + 0.1 : i === 8 ? w(A, 2) : 99, 0.4); at2(x, y, () => { rect(-92, -72, 184, 152, "rgba(0,0,0,.3)", 20); rect(-92, -78, 184, 152, hot ? C.yel : "#3A2A86", 20); rect(-92, -78, 184, 34, hot ? C.coral : "#4C3AA6", 20); rect(-92, -58, 184, 14, hot ? C.coral : "#4C3AA6"); text(["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"][i], 0, 36, 60, hot ? C.ink : "#8C7CE0"); }, { s: z }); }
  }

  // ---------- 3. the date ----------
  function date(t) {
    const A = "vo03", dt = w(A, 3), cl = w(A, 7), k = clamp((t - Z.date[0] - 0.1) / (dt + 0.25 - Z.date[0])), days = Math.round(lerp(1, 88, E.io(k))); sky("#C8371F", "#FFC25A", 760); for (let i = 0; i < 12; i++) at2(540, 760, () => poly([[0, 0], [-70, -1300], [70, -1300]], "rgba(255,246,200,.10)"), { r: (i / 12) * TAU + t * 0.16 }); rect(-40, GY + 14, W + 80, H, "#7A1B2E"); rect(-40, GY + 14, W + 80, 16, "#FF9C7A"); const ML = [["JAN", 31], ["FEB", 28], ["MAR", 31]]; let m = 0, d = days; while (d > ML[m][1]) { d -= ML[m][1]; m++; } const done = days >= 88, z = done ? 1 + 0.08 * hit(t, dt + 0.25, 0.4) : 1;
    // flying pages
    if (k > 0 && k < 1) for (let i = 0; i < 7; i++) { const u = mod(t * 2.6 + i / 7, 1); at2(540 + (200 + 420 * u) * (i % 2 ? 1 : -1), 760 - 260 * Math.sin(u * 3) + 260 * u, () => rect(-70, -84, 140, 168, C.cream, 10), { r: u * 5 * (i % 2 ? 1 : -1), a: 1 - u, s: 1 - 0.4 * u }); }
    at2(540, 762, () => { rect(-236, -206, 472, 460, "rgba(40,5,20,.35)", 30); rect(-236, -220, 472, 460, C.cream, 30); rect(-236, -220, 472, 118, C.coral, 30); rect(-236, -140, 472, 38, C.coral); [-120, 120].forEach((x) => rect(x - 12, -252, 24, 66, C.navy, 10)); text(ML[m][0], 0, -126, 88, "#FFF", { sh: C.coralS }); text(String(d), 0, 172, 280, C.ink); if (done) { g.beginPath(); g.ellipse(4, 72, 198, 146, -0.08, 0, TAU * pr(t, dt + 0.25, 0.35)); g.strokeStyle = C.coral; g.lineWidth = 14; g.lineCap = "round"; g.stroke(); } }, { s: z });
    bird("goose", 150, GY + 30, { t, s: 1.12, look: [0.8, -0.5], open: 0.6 * hit(t, dt + 0.25, 0.6) }); bird("king", 936, GY + 30, { t, f: -1, s: 1.35, look: [0.8, -0.6] });
    // the clock
    const cx = 540, cy = 1590, R = 250, go = pr(t, Z.date[0] + 0.3, cl - Z.date[0] - 0.1, E.io), min = lerp(9 * 60, 13 * 60 + 18, go); circ(cx, cy + 14, R + 18, "rgba(40,5,20,.4)"); circ(cx, cy, R + 16, C.yel); circ(cx, cy, R, C.cream); for (let i = 0; i < 12; i++) at2(cx, cy, () => rect(-6, -R + 16, 12, i % 3 ? 24 : 44, C.ink, 5), { r: (i / 12) * TAU }); at2(cx, cy, () => rect(-10, -126, 20, 140, C.ink, 10), { r: (min / 720) * TAU }); at2(cx, cy, () => rect(-7, -196, 14, 216, C.coral, 7), { r: (min / 60) * TAU }); circ(cx, cy, 17, C.ink); const tk = pr(t, cl, 0.35, E.back); if (tk > 0) tag("1.18 PM", cx, cy + 116, 76, C.ink, C.yel, { s: tk });
  }

  // ---------- 4. from the north ----------
  function north(t) {
    const A = "vo04", ha = w(A, 5), no = w(A, 15), y0 = Z.north[0]; sky("#0C6E8E", "#B4F4E0", 700); skyline(GY, "#4FA9B8", "#3E93A4", "#FFF0B8", 23); ground(["#4CC98C", "#2F9E6C", "#1B3A6B", "#142C55"]);
    // south in December (26.5 degrees), over the top in March, north in June (20.3 degrees). Drawn with the true angles
    const a = keys(t, [[0, -26.5], [y0 + 0.5, 0, ha - y0 - 0.5], [ha + 0.1, 20.3, 1.2]], E.io) * DEG, cx = 540, cy = GY - 60, R = 412, P = (q) => [cx - Math.sin(q) * R * 1.5, cy + 50 - Math.cos(q) * R]; g.beginPath(); for (let i = 0; i <= 30; i++) { const [x, y] = P(lerp(-26.5, 20.3, i / 30) * DEG); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.strokeStyle = "rgba(255,246,227,.6)"; g.setLineDash([14, 16]); g.lineWidth = 7; g.stroke(); g.setLineDash([]);
    const [sx, sy] = P(a), L = Math.tan(a) * 330; g.beginPath(); g.moveTo(cx - 105, GY + 8); g.lineTo(cx + 105, GY + 8); g.lineTo(cx + 105 + L * 1.5, GY + 56); g.lineTo(cx - 105 + L * 1.5, GY + 56); g.closePath(); fill("rgba(20,12,60,.5)");
    flats(cx, GY + 6, 200, 280, { k: "cream", look: [clamp((sx - cx) / 160, -1, 1), -0.8], mood: 0.5, blink: blink(t, 0.3), shock: 0.5 * hit(t, no, 0.6) }); sun(sx, sy, 72, t, { look: [clamp((cx - sx) / 200, -1, 1), 0.7] });
    [["N", 130, C.coral, no], ["S", 950, C.navy, 99]].forEach(([s, x, c, h]) => { rect(x - 9, GY - 120, 18, 150, "#7A3B12", 5); at2(x, GY - 160, () => { circ(0, 8, 78, "rgba(10,20,50,.35)"); circ(0, 0, 78, C.cream); circ(0, 0, 66, c); text(s, 0, 34, 98, C.cream); }, { s: 1 + 0.25 * hit(t, h, 0.5) }); }); bird("goose", 268, GY + 42, { t, s: 0.95, look: [0.6, -0.8] });
    // the year: 365 days, 170 of them lit from the north
    const lit = pr(t, ha - 0.1, 1.5, E.io) * 170; for (let i = 0; i < 365; i++) { const c = i % 25, r = Math.floor(i / 25), x = 112 + c * 35.7, y = 1310 + r * 31, on = i >= 87 && i < 87 + lit; rect(x - 13, y - 13, 26, 26, on ? C.yel : "#2E5290", 7); if (on && i > 87 + lit - 3 && lit < 170) circ(x, y, 22, "rgba(255,240,180,.5)"); }
    const k = pr(t, ha + 0.9, 0.35, E.back); if (k > 0) tag("170 DAYS", 540, 1850, 78, C.yel, C.ink, { s: k * (1 + 0.1 * hit(t, no, 0.4)) });
  }

  // ---------- the sun meter: our own clear-sky sums for KL, kWh on each square metre a day ----------
  const VAL = { NORTH: 1.0, SOUTH: 1.3, EAST: 2.4, WEST: 2.4, ROOF: 6.3 }, ORD = ["NORTH", "SOUTH", "EAST", "WEST", "ROOF"];
  const when = { NORTH: w("vo05", 9), SOUTH: w("vo05", 11), EAST: w("vo06", 0), WEST: w("vo06", 4), ROOF: w("vo07", 2) };
  function meter(t, bg1, bg2) {
    rect(-40, GY + 14, W + 80, H, bg1); g.fillStyle = bg2; g.fillRect(-40, 1270, W + 80, 800); ORD.forEach((n, i) => { const x = 140 + i * 200, k = pr(t, when[n] - 0.05, n === "ROOF" ? 0.7 : 0.45, E.back), h = VAL[n] * 78 * k, hot = VAL[n] / 6.3; rect(x - 68, 1310, 136, 500, "rgba(255,255,255,.07)", 22); if (k <= 0) { const b = Math.abs(Math.sin(t * 3.2 + i * 0.7)); at2(x, 1740 - 210 * b, () => { circ(0, 0, 52, "rgba(255,255,255,.16)"); text("?", 0, 30, 88, "#FFC93C"); }, { r: 0.12 * Math.sin(t * 3 + i) }); } if (k > 0) { rect(x - 68, 1810 - Math.max(h, 30), 136, Math.max(h, 30), mix("#FFC93C", "#E8203C", hot * 1.15 - 0.15), 22); if (h > 60) rect(x - 56, 1810 - h + 10, 26, Math.max(h - 40, 0), "rgba(255,255,255,.22)", 12); [-1, 1].forEach((q) => eye(x + q * 22, 1810 - Math.max(h, 40) + 34, 13, { look: [0, n === "ROOF" ? 0.5 : -0.6], shock: 0, lid: 0, blink: blink(t, i * 0.5) }, C.yelS)); if (n === "ROOF") for (let j = 0; j < 4; j++) { const u = mod(t * 1.1 + j / 4, 1); circ(x - 40 + j * 27, 1810 - h - 80 * u, 10 * (1 - u), "rgba(255,200,120,.8)"); } } text(n, x, 1872, 46, k > 0 ? C.cream : "rgba(255,255,255,.4)"); });
  }

  // ---------- 5. not north, not south ----------
  const cool = (x, y, s, t) => at2(x, y, () => { for (let i = 0; i < 3; i++) at2(0, 0, () => ell(0, -46, 20, 44, "#CDEBFF"), { r: t * 12 + (i / 3) * TAU }); circ(0, 0, 13, C.navy); circ(0, 0, 100, "rgba(255,255,255,.12)"); }, { s });
  function side(t) {
    const A = "vo05", ck = w(A, 7), n = w(A, 9), s = w(A, 11); sky("#A32E12", "#FFB65C", 740); skyline(GY, "#C25A2A", "#A9481C", "#FFD98A", 31); const sm = pr(t, n - 0.35, 0.35, E.io), jig = t > ck && t < n - 0.3 ? 0.03 * Math.sin(t * 40) : 0;
    if (sm < 1) { flats(540, GY + 12, 250 * (1 - 0.2 * sm), 400, { k: "cream", r: jig, look: [Math.sin(t * 6), 0], shock: t > ck ? 0.9 : 0, mood: -0.6, open: t > ck ? 0.7 : 0, blink: 0 }); for (let i = 0; i < 6; i++) { const u = mod(t * 0.8 + i / 6, 1); line([[380 + i * 64, 600 - 40 * u], [396 + i * 64, 576 - 40 * u], [380 + i * 64, 552 - 40 * u]], `rgba(255,240,200,${0.8 * (1 - u) * (1 - sm)})`, 9); } }
    if (sm > 0) [["NORTH", 270, "mint", n], ["SOUTH", 810, "cream", s]].forEach(([q, x, k, a]) => { flats(x, GY + 12 + 500 * (1 - sm), 270, 380, { k, look: [0, 0.2], mood: 1, blink: blink(t, x), lid: t > a ? 0.35 : 0 }); if (t > a) { cool(x + 170, 840, 0.7, t); cross(x - 128, 640, 58, pr(t, a, 0.3, E.back)); } tag(q, x, 958 + 500 * (1 - sm), 62, C.cream, C.ink); });
    meter(t, "#5E1410", "#4A0E0C");
  }

  // ---------- 6. two rooms, one sun that walks from left to right ----------
  const table = (x, y) => { rect(x - 62, y - 66, 124, 14, "#A9572A", 5); rect(x - 48, y - 54, 12, 54, "#7A3B12"); rect(x + 36, y - 54, 12, 54, "#7A3B12"); };
  function rooms(t) {
    const A = "vo06", an = w(A, 3), we = w(A, 4), ho = w(A, 12), k = pr(t, an - 0.1, 0.75, E.io), pm = clamp(k * 1.6 - 0.6); sky(mix("#3A7BD0", "#B8341E", pm), mix("#FFE0A8", "#FFB04A", pm), 760); const a = lerp(-78, 78, k) * DEG, sx = 540 + Math.sin(a) * 560, sy = 960 - Math.cos(a) * 520;
    sun(clamp(sx, 40, 1040), sy, 78, t, { look: [a < 0 ? 0.8 : -0.8, 0.2], mood: 1, open: 0.3 }); const x0 = 190, x1 = 890, y0 = 640, y1 = GY + 14; rect(x0 - 26, y0 - 34, x1 - x0 + 52, 40, "#EFD3AE", 8); rect(x0 - 26, y0 - 34, x1 - x0 + 52, 14, "#FFFDF4", 8);
    [[x0, 540, "E", "#BFE6FF", "#FFE9A8", 1 - k * 2.2], [540, x1, "W", "#BFE6FF", "#FF8A4A", pm]].forEach(([a0, a1, n, c, h, q], i) => { rect(a0, y0, a1 - a0, y1 - y0, mix(c, h, clamp(q) * 0.85)); rect(a0, y1 - 20, a1 - a0, 20, "#A9572A"); }); rect(532, y0, 16, y1 - y0, "#EFD3AE"); rect(x0 - 26, y0, 26, y1 - y0, "#EFD3AE"); rect(x1, y0, 26, y1 - y0, "#EFD3AE"); [[x0 - 26, 0], [x1, 1]].forEach(([x]) => rect(x, 700, 26, 190, "#8FE2FF"));
    // the low sun walks straight in
    const be = clamp(1 - k * 2.2); if (be > 0) { g.save(); g.globalAlpha *= 0.55 * be; poly([[x0, 700], [x0, 890], [510, y1 - 20], [530, 830]], "#FFF3B8"); g.restore(); } if (pm > 0) { g.save(); g.globalAlpha *= 0.6 * pm; poly([[x1, 700], [x1, 890], [570, y1 - 20], [550, 830]], "#FFE27A"); g.restore(); }
    table(330, y1 - 20); at2(330, y1 - 86, () => { rect(-30, -24, 60, 24, "#E2A765", 8); rect(-24, -30, 48, 12, "#FFE9A8", 5); }); bird("goose", 446, y1 - 18, { t, f: -1, s: 0.92, look: [0.6, be > 0.5 ? -0.2 : 0.4], blink: be > 0.5 ? 0.6 : 0, open: 0.4 * Math.abs(Math.sin(t * 7)) * (be > 0 ? 1 : 0) });
    table(740, y1 - 20); at2(740, y1 - 86, () => { rect(-22, -34, 44, 34, C.cream, 8); g.beginPath(); g.arc(26, -18, 11, 0, TAU); g.strokeStyle = C.cream; g.lineWidth = 7; g.stroke(); for (let i = 0; i < 2; i++) wave(-12 + i * 18, -4 + i * 18, -58, 6, 20, t * 5, "rgba(255,255,255,.7)", 5); }); const melt = pr(t, we + 0.4, 0.9, E.io); bird("hornbill", 630, y1 - 18, { t, s: 0.95, sq: 0.16 * melt, look: [0.8, 0.2], lid: 0.4 * melt, open: 0.7 * melt, w: lerp(1.9, 0.4 + 0.4 * Math.sin(t * 16), melt) }); if (melt > 0.3) for (let i = 0; i < 3; i++) { const u = mod(t * 1.3 + i / 3, 1); at2(600 + i * 34, 830 + 120 * u, () => { ell(0, 0, 7, 11, "#7FD8FF"); }, { a: 1 - u }); }
    tag("EAST", 330, 694, 56, C.cream, C.ink, { s: pr(t, w(A, 0), 0.3, E.back) || 0.001 }); tag("WEST", 740, 694, 56, C.yel, C.ink, { s: pr(t, we, 0.3, E.back) || 0.001 }); const hk = pr(t, ho, 0.3, E.back);
    meter(t, "#5E1410", "#4A0E0C");
  }

  // ---------- 7. the roof ----------
  function roof(t) {
    const A = "vo07", ro = w(A, 2), al = w(A, 7), he = w(A, 8), p = 0.5 + 0.5 * Math.sin(t * 6); sky("#D9480F", "#FFD15C", 640); const press = hit(t, ro, 0.6); sun(540, 604, 92, t, { look: [0, 0.9], mood: 1, open: 0.5, shades: 1, s: 1 + 0.12 * press }); [-260, -130, 0, 130, 260].forEach((d, i) => { const u = mod(t * 1.5 + i * 0.21, 1); if (Math.abs(d) > 0) poly([[540 + d - 15, 640 + 80 * u], [540 + d + 15, 640 + 80 * u], [540 + d, 676 + 80 * u]], `rgba(255,246,200,${1 - u})`); });
    rect(110, 764, 860, 44, mix("#E8503C", "#FF9C3C", p), 10); rect(110, 764, 860, 14, C.yelL, 8); rect(150, 808, 780, GY - 794, "#FFC99A"); for (let i = 0; i < 8; i++) wave(190 + i * 92, 240 + i * 92, 836 + 8 * Math.sin(t * 3 + i), 7, 28, t * 7, "rgba(232,60,40,.65)", 8); rect(150, GY - 4, 780, 20, "#A9572A"); [[176, 1], [830, 1]].forEach(([x]) => { rect(x, 860, 76, 90, "#8FE2FF", 6); rect(x + 34, 860, 8, 90, C.cream); });
    const m = 0.5 + 0.5 * Math.sin(t * 2); bird("king", 470, GY, { t, s: 1.25, sq: 0.12 + 0.04 * m, look: [0.1, -0.9], lid: 0.25, open: 0.6, w: 0.5 + 0.5 * Math.sin(t * 18) }); at2(478, GY - 168, () => { rect(-40, -22, 80, 36, "#BFE6FF", 14); rect(-14, -36, 28, 18, C.coral, 6); }, { r: -0.1 }); at2(690, GY - 4, () => { rect(-44, -96, 88, 96, C.cream, 10); for (let i = 0; i < 4; i++) rect(-32, -84 + i * 20, 64, 8, "#C6CEF0", 4); wave(-30, 30, -120, 5, 30, t * 9, "#BFE6FF", 6); }); const hk = pr(t, he, 0.3, E.back); if (hk > 0) at2(330, 886, () => { circ(0, 0, 62, "#FFF"); poly([[30, 34], [84, 50], [48, 10]], "#FFF"); text("HI", 0, 20, 56, C.coralS); }, { s: hk });
    meter(t, "#5E1410", "#4A0E0C"); if (t > al - 0.1) tag("ALMOST 5X SOUTH", 470, 1420, 56, C.yel, C.ink, { s: pr(t, al - 0.1, 0.35, E.back), r: -0.05 });
  }

  // ---------- 8. four o'clock ----------
  function view(t) {
    const A = "vo08", fo = w(A, 5), to = w(A, 9), wl = w(A, 10) + 0.18; sky("#8E2C6B", "#FFB067", 760); const y1 = GY + 14; rect(-40, 540, W + 80, y1 - 540, "#FFD9B0"); rect(-40, 540, W + 80, 18, "#EFB98A"); rect(700, 620, 300, 260, C.cream, 12); clip(() => box(716, 636, 268, 228, 6), () => { rect(716, 636, 268, 228, "#FF9E5C"); circ(880, 770, 118, "#FFB878"); sun(880, 780, 52, t, { look: [-0.7, 0.3] }); rect(716, 836, 268, 40, "#B5502E"); }); rect(844, 636, 12, 228, C.cream);
    g.save(); g.globalAlpha *= 0.4; poly([[716, 864], [984, 864], [560, y1], [180, y1]], "#FFF0A0"); g.restore(); rect(-40, y1 - 10, W + 80, 26, "#A9572A"); // the clock on the wall
    const cx = 200, cy = 720, m = lerp(13 * 60 + 18, 16 * 60, pr(t, Z.view[0] + 0.3, fo - Z.view[0] - 0.2, E.io)); circ(cx, cy, 106, C.navy); circ(cx, cy, 92, C.cream); for (let i = 0; i < 12; i++) at2(cx, cy, () => rect(-3, -84, 6, 14, C.ink), { r: (i / 12) * TAU }); at2(cx, cy, () => rect(-6, -50, 12, 58, C.ink, 5), { r: (m / 720) * TAU }); at2(cx, cy, () => rect(-4, -74, 8, 84, C.coral, 4), { r: (m / 60) * TAU }); circ(cx, cy, 9, C.ink); if (t > fo) tag("4 PM", cx, cy + 156, 64, C.yel, C.ink, { s: pr(t, fo, 0.3, E.back) });
    bird("king", 968, y1, { t, f: -1, s: 1.25, look: [0.7, -0.2], w: 0.3 }); bird("goose", 700, y1, { t, s: 1.05, look: [0.6, -0.3] }); const sz = hit(t, wl, 0.9); bird("hornbill", 500, y1, { t, f: -1, s: 1.12, look: [0.8, -0.1], shock: sz, open: sz, air: 40 * Math.max(0, Math.sin(clamp((t - wl) / 0.4) * Math.PI)) || 0 });
    // below: a wing on a hot wall
    rect(-40, y1 + 16, W + 80, H, "#7A2A3C"); const heat = 0.5 + 0.5 * Math.sin(t * 5); rect(60, 1290, 960, 560, mix("#E8503C", "#FF7A3C", heat * 0.6), 30); clip(() => box(60, 1290, 960, 560, 30), () => { for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) rect(76 + c * 158 + (r % 2 ? -79 : 0), 1306 + r * 107, 146, 95, "rgba(255,220,160,.16)", 10); }); const push2 = pr(t, to - 0.1, 0.4, E.back), hx = lerp(1300, 700, push2) + (sz > 0.05 ? 90 * (1 - sz) * clamp((t - wl) / 0.2) : 0) * 0.6; halo(560, 1570, [230, 170, 110], ["rgba(255,240,160,.14)", "rgba(255,240,160,.2)", "rgba(255,240,160,.3)"]); for (let i = 0; i < 5; i++) { const u = mod(t * 0.8 + i / 5, 1); wave(330 + i * 100, 400 + i * 100, 1480 - 150 * u, 9, 40, t * 6, `rgba(255,246,227,${0.85 * (1 - u)})`, 10); }
    at2(hx, 1640, () => { rect(60, -86, 700, 172, C.navy, 80); rect(60, -86, 700, 70, C.navyL, 60); [[-0.5, 190], [-0.18, 226], [0.14, 220], [0.46, 180]].forEach(([r, l]) => at2(110, 0, () => { rect(-l, -34, l, 68, C.navyS, 34); rect(-l, -34, l, 50, C.navyL, 28); }, { r })); }); if (t > wl) at2(300, 1420, () => { const z = []; for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU, r = i % 2 ? 150 : 108; z.push([Math.cos(a) * r * 1.25, Math.sin(a) * r * 0.8]); } poly(z, C.yel); text("HOT!", 0, 28, 82, C.coralS); }, { s: pr(t, wl, 0.3, E.back), r: -0.1 });
  }

  // ---------- fixed on screen ----------
  function heads(t) {
    const o = (...a) => one(t, ...a);
    if (t > F - 0.33) return o(F - 0.28, 99, "KL HAS", 112, C.cream, "NO SHADOWS", C.yel, { ss: 108 });
    o(0, Z.top[0] + 0.12, "KL HAS", 112, C.cream, "NO SHADOWS", C.yel, { ss: 108, p: 0.2 * hit(t, at("vo01", 5), 0.4) });
    o(Z.top[0] + 0.3, w("vo02", 6) - 0.03, "TWICE A YEAR", 112, C.cream); o(w("vo02", 6), Z.date[0] + 0.1, "SUN ON TOP", 112, C.cream, t < w("vo02", 12) ? null : "SHADOW UNDER YOU", C.yel, { ss: 82 });
    o(Z.date[0] + 0.28, w("vo03", 6) - 0.03, "NEXT ONE?", 108, C.cream, t < w("vo03", 3) ? null : "29 MARCH", C.yel, { ss: 108 }); o(w("vo03", 6), Z.north[0] + 0.12, "29 MARCH", 108, C.cream, t < w("vo03", 7) ? null : "1.18 PM", C.yel, { ss: 108 });
    o(Z.north[0] + 0.3, w("vo04", 5) - 0.03, "NOW IT\u2019S STRANGE", 96, C.cream); o(w("vo04", 5), w("vo04", 9) - 0.03, "HALF THE YEAR", 104, C.cream); o(w("vo04", 9), Z.side[0] + 0.1, "THE NOON SUN", 104, C.cream, t < w("vo04", 13) ? null : "IS IN THE NORTH", C.yel, { ss: 88 });
    o(Z.side[0] + 0.28, w("vo05", 8) - 0.03, "WHICH SIDE", 104, C.cream, t < w("vo05", 6) ? null : "GETS COOKED?", C.yel, { ss: 96 }); o(w("vo05", 8), Z.rooms[0] + 0.1, "NOT NORTH", 104, C.cream, t < w("vo05", 10) ? null : "NOT SOUTH", C.cream, { ss: 104 });
    o(Z.rooms[0] + 0.26, w("vo06", 3) - 0.03, "EAST", 116, C.cream, t < w("vo06", 2) ? null : "AT BREAKFAST", C.yel, { ss: 92 }); o(w("vo06", 3), Z.roof[0] + 0.12, "WEST", 116, C.cream, t < w("vo06", 6) ? null : "AT TEATIME", C.yel, { ss: 96 });
    o(Z.roof[0] + 0.3, w("vo07", 8) - 0.03, "THE ROOF", 112, C.cream, t < w("vo07", 5) ? null : "GETS THE MOST", C.yel, { ss: 90 }); o(w("vo07", 8), Z.view[0] + 0.1, "HELLO,", 112, C.cream, t < w("vo07", 9) ? null : "TOP FLOOR", C.yel, { ss: 108 });
    o(Z.view[0] + 0.28, w("vo08", 9) - 0.03, "VIEW THE UNIT", 104, C.cream, t < w("vo08", 4) ? null : "AT 4 PM", C.yel, { ss: 112 }); o(w("vo08", 9), at("vo09", 0) - 0.1, "TOUCH", 112, C.cream, t < w("vo08", 11) ? null : "THE WALL", C.yel, { ss: 112 });
  }
  const NOTES = [
    [w("vo03", 3), Z.north[0], ["KL, 2027. Again on 15 September, 1.08 pm."]],
    [w("vo04", 6), Z.side[0], ["KL: about 170 days, late March to mid September."]],
    [w("vo05", 9), Z.rooms[0], ["Clear-sky sun on each side. Our own sums for KL."]],
    [w("vo06", 0), Z.roof[0], ["Clear-sky sun on each side. Our own sums for KL."]],
    [w("vo07", 2), Z.view[0], ["Clear-sky sun on each side. Our own sums for KL."]],
  ];

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  function world(t) {
    const S = [[Z.top, street, climb, 0, -1], [Z.date, climb, date, 1, 0], [Z.north, date, north, 1, 0], [Z.side, north, side, 0, 1], [Z.rooms, side, rooms, 1, 0], [Z.roof, rooms, roof, 0, -1], [Z.view, roof, view, 1, 0], [Z.home, view, (q) => street(q - F), 0, 1]];
    for (const [z, a, b, dx, dy] of S) { if (t < z[0]) return a(t); if (inside(t, z)) return push(() => a(t), () => b(t), pr(t, ...z, E.io), dx, dy); }
    return street(t - F); // time below zero runs into the first frame
  }
