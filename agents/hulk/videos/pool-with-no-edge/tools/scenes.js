
  // ==================== This pool is falling off the building ====================
  // Water pours off the roof -> on purpose, one wall is a few millimetres low -> the wall disappears -> a gutter catches it -> tank, pump, round and round -> ten friends jump in -> the pump stops and the wall comes back -> walk to the edge at the viewing -> it pours again, loops.
  const F = Q.film, ASK = "vo09";
  const Z = { low: [at("vo02", 0) - 0.34, 0.45], eyes: [at("vo03", 0) - 0.32, 0.45], gut: [at("vo04", 0) - 0.34, 0.45], sys: [at("vo05", 0) - 0.32, 0.45], stop: [at("vo07", 0) - 0.32, 0.45], view: [at("vo08", 0) - 0.32, 0.45], home: [at("vo09", 0) - 0.34, 0.45] };
  const w = (v, i) => at(v, i) - 0.02;
  const sky = (a, b, y = 800) => { g.fillStyle = a; g.fillRect(-40, -40, W + 80, H + 80); halo(540, y, [1200, 940, 720, 520, 340], [0.12, 0.24, 0.38, 0.54, 0.72].map((q) => mix(a, b, q))); };
  const AQ = ["#38C6E8", "#1F9FD0", "#9BEBFF", "#1579AC"]; // water: light, shade, foam, deep

  // ---------- the cast: a drop of water ----------
  function drop(x, y, s, t, o = {}) { // x, y = its feet
    const sd = o.seed || 0, b = { look: [0.3, 0], shock: 0, lid: 0, blink: blink(t, sd), ...o }, rn = o.run ? Math.sin(t * 22 + sd) : 0; if (o.legs !== 0 && !o.air) ell(x, y + 2, 40 * s, 7 * s, "rgba(20,10,60,.25)");
    at2(x, y - (o.air || 0) - Math.abs(rn) * 7 * s, () => { if (o.legs !== 0) [-1, 1].forEach((q) => { const k = rn * q * 14; line([[q * 15, -26], [q * 15 + k, -4]], "#0F5E8C", 8); line([[q * 15 + k, -4], [q * 15 + k + 10, -4]], "#0F5E8C", 8); }); if (o.arms) [-1, 1].forEach((q) => line([[q * 40, -62], [q * 64, -72 - 44 * o.arms + 6 * Math.sin(t * 13 + q + sd)]], AQ[1], 11));
      const D = (k) => { g.beginPath(); g.moveTo(0, -142 * k); g.bezierCurveTo(12 * k, -112 * k, 48 * k, -88 * k, 48 * k, -56 * k); g.arc(0, -56 * k, 48 * k, 0, Math.PI); g.bezierCurveTo(-48 * k, -88 * k, -12 * k, -112 * k, 0, -142 * k); g.closePath(); }; g.translate(0, -12); D(1); fill(AQ[1]); clip(() => D(1), () => { circ(-8, -64, 46, AQ[0]); poly([[-40, -70], [0, -150], [16, -90]], AQ[0]); ell(-22, -84, 9, 17, "rgba(255,255,255,.75)", 0.5); });
      at2(0, -56, () => face({ skin: AQ[1], mood: 1, ...b }), { s: 0.62 }); if (o.goggles) { [-1, 1].forEach((q) => { g.beginPath(); g.arc(q * 17, -65, 16, 0, TAU); g.strokeStyle = C.coral; g.lineWidth = 6; g.stroke(); }); line([[-34, -66], [-46, -70]], C.coral, 7); line([[34, -66], [46, -70]], C.coral, 7); }
    }, { s, r: o.r || 0 });
  }
  // falling water between two edges
  const fall = (x0, x1, y0, y1, t, k = 1) => { if (k <= 0) return; g.save(); g.globalAlpha *= clamp(k); rect(x0, y0, x1 - x0, y1 - y0, AQ[0]); clip(() => { g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); }, () => { const n = Math.ceil((x1 - x0) / 17); for (let i = 0; i < n; i++) { const x = x0 + 8 + i * 17, L = 90 + rnd(i) * 150, v = 620 + rnd(i * 3) * 260; for (let j = -1; j < (y1 - y0) / 330 + 1; j++) { const y = y0 + mod(t * v + rnd(i * 7) * 330, 330) + j * 330; line([[x, y], [x, y + L]], i % 3 ? "rgba(255,255,255,.42)" : AQ[1], i % 2 ? 7 : 5); } } }); g.restore(); };
  const foam = (x0, x1, y, t, s = 1) => { const n = Math.ceil((x1 - x0) / (34 * s)); for (let i = 0; i <= n; i++) circ(lerp(x0, x1, i / n), y + 6 * Math.sin(t * 9 + i * 1.7), (19 + 7 * Math.sin(t * 7 + i * 2.3)) * s, i % 2 ? "#FFF" : "#D8F7FF"); };
  // rubber ring with a duck head
  const ring = (x, y, s, t) => at2(x, y, () => { ell(0, 0, 104, 30, "#D93A7A"); ell(0, -8, 104, 28, "#FF6FA5"); ell(0, -10, 58, 13, "#B32A62"); g.beginPath(); g.moveTo(78, -12); g.quadraticCurveTo(126, -30, 104, -84); g.strokeStyle = "#FF6FA5"; g.lineWidth = 25; g.lineCap = "round"; g.stroke(); circ(100, -92, 21, "#FF6FA5"); poly([[114, -100], [146, -88], [114, -80]], C.ink); circ(104, -97, 5.5, C.ink); }, { s, r: 0.05 * Math.sin(t * 2.3) });
  const win = (x, y, a, b, c, fn) => { rect(x - 10, y - 10, a + 20, b + 20, "#FFF1D6", 10); rect(x, y, a, b, c, 5); clip(() => box(x, y, a, b, 5), fn); };

  // ---------- 1. it falls off the building ----------
  function roof(t) { // below zero it is the end of the film
    sky("#1A5FC0", "#A8ECFF", 820); [[830, 610, 0.75, 7], [980, 1360, 1, -7], [930, 1700, 0.85, 6]].forEach(([x, y, s, v]) => cloud(x + v * t, y, s, "rgba(255,255,255,.88)")); skyline(1560, "#4C86DC", "#3E74C8", "#FFF1C9", 12, 7); rect(-40, 1560, W + 80, H, "#3E74C8");
    const BX = 690, SY = 772; rect(-40, SY + 30, BX + 40, H, "#F0805A"); rect(BX - 60, SY + 30, 60, H, "#D4633F"); rect(-40, 1070, BX + 40, 20, "#FFF1D6"); // the building
    // the pool, cut open
    rect(-40, SY + 18, BX + 40, 260, "#FFF1D6"); rect(-40, SY, BX + 16, 250, AQ[1]); for (let i = 0; i < 5; i++) rect(-40, SY + 58 + i * 46, BX + 12, 4, "rgba(255,255,255,.14)"); for (let i = 0; i < 9; i++) rect(20 + i * 82, SY, 4, 250, "rgba(255,255,255,.12)"); wave(-40, BX - 20, SY + 4, 7, 210, -t * 5, AQ[2], 14); rect(BX - 28, SY + 14, 30, 256, "#FFF1D6", 6);
    // the bend over the lip, then straight down
    fall(BX, BX + 118, SY + 38, H + 40, t); g.beginPath(); g.moveTo(BX - 60, SY + 4); g.quadraticCurveTo(BX + 60, SY - 6, BX + 112, SY + 58); g.strokeStyle = AQ[0]; g.lineWidth = 34; g.lineCap = "round"; g.stroke(); g.beginPath(); g.moveTo(BX - 60, SY - 6); g.quadraticCurveTo(BX + 64, SY - 18, BX + 124, SY + 62); g.strokeStyle = "#FFF"; g.lineWidth = 9; g.stroke();
    for (let i = 0; i < 4; i++) { const u = mod(t * 0.46 + i / 4, 1), y = lerp(SY + 40, H + 190, u * u * 0.55 + u * 0.45); drop(BX + 66 + 16 * Math.sin(t * 4 + i), y, 0.86, t, { seed: i, air: 1, legs: 0, arms: 1, open: 0.8, look: [Math.sin(t * 2 + i) * 0.6, 0.7], r: 0.16 * Math.sin(t * 5 + i * 2), goggles: i % 2 }); }
    // the passenger, holding on
    const gx = 498 + 14 * Math.sin(t * 1.7), gy = SY + 8 + 6 * Math.sin(t * 3); bird("goose", gx - 10, gy + 12, { t, s: 1.12, legs: false, air: 1, look: [0.9, 0.7], shock: 0.9, open: 0.9, w: 1.3 + 0.8 * Math.sin(t * 17), rot: 0.06 * Math.sin(t * 3) }); ring(gx, gy + 6, 1.02, t); bird("hornbill", 150, SY + 40, { t, s: 1.02, legs: false, air: 1, look: [0.8, 0], w: 1.8, lid: 0.1 }); rect(60, SY + 6, 190, 60, AQ[1]); wave(56, 256, SY + 5, 6, 210, -t * 5, AQ[2], 14);
    // the neighbours
    win(56, 1216, 220, 190, "#FFD98A", () => { bird("king", 150, 1420, { t, s: 1.35, look: [0.9, 0.2], shock: 0.5, legs: false, air: 1, open: 0.4 }); }); win(356, 1216, 220, 190, "#8FD8FF", () => { rect(356, 1366, 220, 60, "#8A4DE8", 14); tree(466, 1370, 1.8); }); win(56, 1530, 220, 190, "#D9C6FF", () => { rect(86, 1640, 160, 90, "#A9572A", 8); rect(106, 1570, 120, 74, C.ink, 6); rect(112, 1576, 108, 62, "#7FD8FF", 4); }); win(356, 1530, 220, 190, "#FFC2B0", () => { bird("hornbill", 440, 1736, { t, s: 1.1, look: [0.9, -0.3], shock: 0.4, legs: false, air: 1 }); });
  }

  // ---------- 2. a few millimetres ----------
  function lowScene(t) {
    const A = "vo02", os = w(A, 2), fw = w(A, 6), lo = w(A, 8), k = pr(t, os, 0.4, E.back); sky("#6A2BB8", "#FFA3C4", 760); [[170, 610, 0.65, 6], [900, 600, 0.65, -6]].forEach(([x, y, s, v]) => cloud(x + v * t, y, s, "rgba(255,240,250,.75)")); rect(-40, GY + 8, W + 80, 240, "#3B1A7C"); rect(-40, GY + 8, W + 80, 14, "#7A4FD0");
    rect(170, 748, 740, 266, "#FFF1D6", 10); rect(206, 774, 668, 214, AQ[1], 4); for (let i = 0; i < 8; i++) rect(270 + i * 82, 774, 4, 214, "rgba(255,255,255,.14)"); rect(170, 716, 40, 60, "#FFF1D6", 8); rect(872, 760, 38, 40, k > 0 ? C.yel : "#FFF1D6", 6); wave(212, 880, 772, 4, 190, -t * 4, AQ[2], 11); fall(908, 940, 776, GY + 8, t);
    bird("hornbill", 186, 720, { t, s: 0.92, look: [0.9, 0.3], w: 0.9 }); hat(186, 720, 0.92, 1, t); bird("king", 560, 806, { t, s: 1.0, legs: false, air: 1, look: [0.9, 0], w: 1.7 }); rect(500, 778, 124, 42, AQ[1]); if (k > 0) at2(892, 640, () => { poly([[-34, 0], [34, 0], [0, 52]], C.yel); rect(-13, -56, 26, 62, C.yel, 6); }, { s: k * (1 + 0.08 * Math.sin(t * 8)) });
    // the top of that wall, very close
    const top = 1530, wl = 1470; rect(-40, 1262, W + 80, H, "#1B0E52"); rect(-40, 1262, W + 80, 10, "#7A4FD0"); circ(860, 1420, 210, "#26166A"); circ(860, 1420, 140, "#30207F"); rect(-40, wl, 580, H, AQ[1]); halo(180, 1960, [420, 300], [AQ[3], "#0F6696"]); poly([[520, top], [790, top], [790, H + 40], [520, H + 40]], "#FFF1D6"); poly([[720, top], [790, top], [790, H + 40], [720, H + 40]], "#E0C6A0"); for (let i = 0; i < 4; i++) rect(520, 1610 + i * 90, 270, 5, "#E0C6A0");
    g.beginPath(); g.moveTo(-40, wl); g.lineTo(560, wl); g.quadraticCurveTo(810, wl - 4, 846, 1610); g.lineTo(846, H + 40); g.lineTo(790, H + 40); g.lineTo(790, top); g.lineTo(-40, top + 20); g.closePath(); fill(AQ[0]); g.beginPath(); g.moveTo(-40, wl); g.lineTo(560, wl); g.quadraticCurveTo(810, wl - 4, 846, 1610); g.lineTo(846, H + 40); g.strokeStyle = "#FFF"; g.lineWidth = 9; g.stroke();
    for (let i = 0; i < 4; i++) { const u = mod(t * 0.42 + i / 4, 1); if (u < 0.72) drop(lerp(-60, 740, u / 0.72), wl + 6, 1, t, { run: 1, seed: i, look: [0.9, 0.1], arms: 0.6, goggles: i % 2 }); else { const q = (u - 0.72) / 0.28; drop(lerp(740, 850, E.out(q)), wl + 6 + 520 * q * q, 1, t, { seed: i, look: [0.4, 0.9], arms: 1, open: 0.8, air: 1, goggles: i % 2, r: 0.5 * q }); } }
    const m = pr(t, fw - 0.1, 0.35, E.back); if (m > 0) { at2(655, 1500, () => { line([[-150, -30], [-150, 30]], C.coral, 9); [[-1, -30], [1, 30]].forEach(([q, y]) => { line([[-184, y], [-116, y]], C.coral, 9); }); }, { a: clamp(m) }); tag("2 TO 6 MM", 300, 1672, 84, C.yel, C.ink, { s: m * (1 + 0.08 * hit(t, lo, 0.4)) }); line([[420, 1610], [494, 1540]], C.yel, 10); }
  }

  // ---------- 3 and 7. the wall your eyes cannot find ----------
  const pumpGuy = (x, y, s, t, o = {}) => at2(x, y, () => { const off = o.off || 0, sh = off ? 0 : 3 * Math.sin(t * 60); g.translate(sh, 0); ell(0, 6, 180, 16, "rgba(10,4,40,.35)"); [-90, 90].forEach((q) => rect(q - 24, -40, 48, 46, C.navyS, 8)); rect(-250, -190, 110, 70, "#8E97C8", 10); rect(140, -190, 110, 70, "#8E97C8", 10); rect(-262, -206, 30, 102, "#6E77AE", 8); rect(232, -206, 30, 102, "#6E77AE", 8); circ(0, -160, 146, C.coralS); circ(0, -168, 142, C.coral); circ(0, -168, 104, "#FFF1D6"); at2(0, -168, () => { for (let i = 0; i < 6; i++) at2(0, 0, () => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(48, -18, 92, 8); g.quadraticCurveTo(50, 26, 0, 14); g.closePath(); fill("#E9C8A0"); }, { r: (i / 6) * TAU }); }, { r: o.spin == null ? t * 9 : o.spin }); at2(0, -168, () => face({ skin: C.creamS, mood: off ? 0 : 1, blink: off ? 0.96 : blink(t, 0.5), look: o.look || [0, 0], open: o.open || 0 }), { s: 1.35 }); rect(-46, -330, 92, 32, off ? "#6E77AE" : C.mint, 10); }, { s });
  function edgeView(t, k, wall) { // k 0 = the wall is easy to see, 1 = gone
    sky("#1E6FD0", "#FFF0C4", 800); circ(800, 640, 74, "#FFF6DC"); [[170, 600, 0.7, 7], [520, 640, 0.5, -5]].forEach(([x, y, s, v]) => cloud(x + v * t, y, s, "rgba(255,255,255,.9)")); skyline(884, "#7AA9E8", "#6A98DA", "#FFF6DC", 22); rect(-40, 850, W + 80, H, "#38C6E8"); g.fillStyle = "rgba(255,255,255,.35)"; for (let i = 0; i < 13; i++) { const y = 872 + i * i * 6.4, n = 5; for (let j = 0; j < n; j++) { const x = mod(j * 260 + rnd(i * 5 + j) * 200 + t * (18 + i * 5), W + 260) - 130; rect(x, y, 70 + i * 9, 4 + i * 0.7, "rgba(255,255,255,.34)", 4); } }
    if (k < 1) { g.save(); g.globalAlpha = 1 - k; rect(-40, 846, W + 80, 60, "#FFF1D6"); for (let i = 0; i < 15; i++) rect(-20 + i * 78, 846, 5, 60, "#E0C6A0"); rect(-40, 902, W + 80, 12, "#D9B78F"); g.restore(); }
    if (wall) wall();
  }
  function eyesScene(t) {
    const A = "vo03", ey = w(A, 6), fd = w(A, 9), k = pr(t, w(A, 3) - 0.1, 0.9, E.io); edgeView(t, k); if (t > fd) { g.setLineDash([26, 20]); g.lineDashOffset = -t * 60; line([[60, 876], [1020, 876]], C.coral, 9); g.setLineDash([]); [[210, 0], [540, 0.3], [870, 0.6]].forEach(([x, d]) => { const q = pr(t, fd + 0.05 + d * 0.3, 0.3, E.back); if (q > 0) at2(x, 800 - 14 * Math.abs(Math.sin(t * 5 + d * 9)), () => text("?", 0, 0, 150, C.coral, { sh: "#8E2340" }), { s: q }); }); }
    const bob = (i) => 9 * Math.sin(t * 2.6 + i); bird("king", 830, 1770 + bob(0), { t, s: 2.5, f: -1, legs: false, air: 1, look: [0.5, -0.9], shock: t > ey ? 0.6 : 0, w: 1.8 }); ell(830, 1772, 230, 52, "#38C6E8"); ell(830, 1756 + bob(0) * 0.4, 190, 13, "rgba(255,255,255,.6)"); bird("goose", 286, 1690 + bob(2), { t, s: 1.9, legs: false, air: 1, look: [0.5, -0.8], shock: t > ey ? 0.6 : 0, w: 1.8 }); ring(300, 1690 + bob(2), 1.86, t); ell(300, 1752 + bob(2), 220, 11, "rgba(255,255,255,.6)"); rect(-40, 1840, W + 80, 120, "#1F9FD0"); wave(-40, W + 40, 1840, 9, 260, t * 2, AQ[2], 12);
  }

  // ---------- 4. the gutter ----------
  function gutScene(t) {
    const A = "vo04", bl = w(A, 2), gu = w(A, 5), ca = w(A, 8), P = pr(t, bl - 0.25, 0.6, E.io), k = pr(t, gu - 0.05, 0.35, E.back); sky("#0F5FA8", "#8FE3F5", 800); [[960, 650, 0.6, -6], [960, 1400, 0.9, 7]].forEach(([x, y, s, v]) => cloud(x + v * t, y - 90 * P, s, "rgba(255,255,255,.75)")); g.save(); g.translate(0, 80 + 230 * (1 - P)); // the pool wall seen from outside
    rect(-40, 640, W + 80, 32, AQ[2]); rect(-40, 660, W + 80, 700, "#F0805A"); for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) rect(-30 + c * 130 + (r % 2) * 65, 700 + r * 76, 118, 64, "#E67048", 6); fall(90, 990, 662, 1430, t, 0.94); [[250, "goose"], [820, "hornbill"]].forEach(([x, q], i) => { bird(q, x, 668, { t, s: 0.8, legs: false, air: 1, f: i ? -1 : 1, look: [0.3, 1], shock: 0.4 }); }); rect(-40, 636, W + 80, 40, AQ[0]); wave(-40, W + 40, 640, 5, 180, t * 4, "#FFF", 9);
    g.restore(); // the drops dive
    for (let i = 0; i < 6; i++) { const u = mod(t * 0.72 + i / 6 + rnd(i) * 0.1, 1), y = lerp(800 + 240 * (1 - P), 1500, u * u * 0.6 + u * 0.4); drop(170 + i * 148, y, 0.95, t, { seed: i, air: 1, legs: 0, arms: 1, open: 0.7, goggles: 1, look: [0, 1], r: Math.PI * (i % 2 ? 0 : 1) * 0 + 0.14 * Math.sin(t * 6 + i) }); }
    // the gutter has been waiting with its mouth open
    const gy = 1470 + 300 * (1 - P); rect(-40, gy + 330, W + 80, 400, "#0B3F78"); rect(20, gy, 1040, 340, "#2A3F8F", 60); rect(20, gy, 1040, 330, "#4C66C8", 60); rect(70, gy - 14, 940, 170, "#16245E", 46); clip(() => box(70, gy - 14, 940, 170, 46), () => { rect(70, gy + 52, 940, 130, AQ[1]); foam(80, 1000, gy + 58, t, 1.1); }); rect(20, gy - 26, 60, 60, "#6F88E4", 18); rect(1000, gy - 26, 60, 60, "#6F88E4", 18);
    [-1, 1].forEach((q) => { circ(540 + q * 330, gy - 8, 62, "#4C66C8"); eye(540 + q * 330, gy - 12, 46, { look: [-q * 0.3, -0.9], shock: 0.3 * k, lid: 0, blink: blink(t, 1) }, "#4C66C8"); }); if (k > 0) tag("GUTTER", 540, gy + 244, 104, C.yel, C.ink, { s: k * (1 + 0.1 * hit(t, ca, 0.4)) });
  }

  // ---------- 5 and 6. round and round, then ten friends ----------
  const LOOP = [[200, 716], [742, 716], [800, 742], [800, 1056], [800, 1250], [800, 1560], [420, 1640], [250, 1640], [92, 1640], [92, 900], [200, 860], [200, 716]], LS = LOOP.map((p, i) => (i ? Math.hypot(p[0] - LOOP[i - 1][0], p[1] - LOOP[i - 1][1]) : 0)), LT = LS.reduce((a, b) => a + b, 0);
  const onLoop = (u) => { let s = mod(u, 1) * LT, i = 1; while (i < LOOP.length - 1 && s > LS[i]) { s -= LS[i]; i++; } const k = clamp(s / LS[i]); return [lerp(LOOP[i - 1][0], LOOP[i][0], k), lerp(LOOP[i - 1][1], LOOP[i][1], k)]; };
  const pipe = (p, wd = 62) => { line(p, "#5E6AA8", wd + 12); line(p, "#8E9AD8", wd); line(p.map(([a, b]) => [a - wd * 0.2, b]), "#B4BEF0", wd * 0.16); };
  function sysScene(t) {
    const A = "vo05", B = "vo06", tk = w(A, 6), pu = w(A, 9), rr = w(A, 13), j0 = w(B, 1), sp = w(B, 4), ex = w(B, 6), so = w(B, 11), rm = w(B, 15), S = pr(t, sp - 0.05, 0.3), lv = lerp(1600, 1486, pr(t, ex, 1.4, E.io)); sky("#1450A8", "#9DE6FA", 760); [[930, 620, 0.6, -6]].forEach(([x, y, s, v]) => cloud(x + v * t, y, s, "rgba(255,255,255,.85)")); rect(-40, GY, W + 80, H, "#E8795A"); rect(-40, GY, W + 80, 16, "#FFF1D6"); for (let r = 0; r < 12; r++) for (let c = 0; c < 9; c++) rect(-30 + c * 130 + (r % 2) * 65, 1036 + r * 76, 118, 64, "#DE6C4C", 6);
    pipe([[800, 1070], [800, 1330]]); pipe([[430, 1640], [92, 1640], [92, 880], [190, 880]]);
    // the pool
    rect(150, 668, 46, 350, "#FFF1D6", 8); rect(180, 720, 590, 270, AQ[1]); rect(150, 976, 640, 42, "#FFF1D6", 6); rect(742, 730, 36, 260, "#FFF1D6", 6); for (let i = 0; i < 6; i++) rect(270 + i * 82, 722, 4, 254, "rgba(255,255,255,.13)"); const big = hit(t, sp, 1.2) + 0.5 * S * (1 - pr(t, so, 0.6)); wave(196, 752, 718 - 10 * big, 6 + 12 * big, 170, -t * 5, AQ[2], 12); fall(772, 812 + 26 * big, 738, 1030, t); g.beginPath(); g.moveTo(730, 716); g.quadraticCurveTo(784, 712, 800, 758); g.strokeStyle = AQ[0]; g.lineWidth = 26 + 14 * big; g.lineCap = "round"; g.stroke();
    // gutter and tank
    rect(748, 1010, 150, 84, "#2A3F8F", 16); rect(762, 1010, 122, 60, "#16245E", 10); rect(766, 1036, 114, 36, AQ[1], 8); foam(772, 876, 1036, t, 0.7); rect(404, 1296, 584, 470, "#2A3F8F", 34); rect(430, 1322, 532, 418, "#111B4E", 20); clip(() => box(430, 1322, 532, 418, 20), () => { rect(430, lv, 532, 400, AQ[1]); wave(420, 970, lv, 8, 190, t * 4, AQ[2], 13); fall(776, 824, 1310, lv, t); foam(764, 836, lv, t, 0.9); });
    const kt = pr(t, tk - 0.05, 0.35, E.back), kr = pr(t, rm - 0.15, 0.35, E.back); if (kt > 0) tag("TANK", 600, 1682, 82, C.yel, C.ink, { s: kt }); if (kr > 0) { g.setLineDash([22, 16]); line([[440, 1340], [740, 1340], [740, lv - 26], [440, lv - 26], [440, 1340]], C.mint, 8); g.setLineDash([]); at2(590, (1340 + lv) / 2 - 8, () => text("ROOM", 0, 22, 72, C.mint), { s: kr }); } else if (kt > 0) at2(590, 1470, () => { [-1, 1].forEach((q) => eye(q * 44, 0, 32, { look: [0.4, 0.6], shock: 0, lid: 0, blink: blink(t, 0.4) }, "#111B4E")); });
    pumpGuy(232, 1792, 0.72, t, { look: [0.5, -0.3], open: 0.4 * Math.abs(Math.sin(t * 6)) }); const kp = pr(t, pu - 0.05, 0.35, E.back); if (kp > 0) tag("PUMP", 232, 1840, 74, C.yel, C.ink, { s: kp * (1 + 0.1 * hit(t, rr, 0.4)) });
    for (let i = 0; i < 9; i++) { const u = mod(t * (t > rr && t < Z.sys[0] + 5.2 ? 0.2 : 0.2) + i / 9, 1), [x, y] = onLoop(u); if (y > 1590 && x > 420) continue; drop(x, y + 34, 0.62, t, { seed: i, legs: 0, air: 1, arms: 1, look: [y < 800 ? 0.9 : 0, y > 800 && x > 500 ? 0.9 : 0], goggles: i % 3 === 0, open: 0.5 }); }
    // ten friends
    for (let i = 0; i < 10; i++) { const a = j0 - 0.1 + i * 0.05, x = 236 + (i % 10) * 53, u = clamp((t - a) / (sp - a + 0.04 * (i % 3))); if (t < a) continue; const kd = ["goose", "hornbill", "king"][i % 3], y = u < 1 ? lerp(590, 730, E.in(u)) : 742 + 8 * Math.sin(t * 5 + i) - 40 * hit(t, sp + 0.1, 0.4); bird(kd, x, y, { t: t + i, s: 0.6 * E.back(clamp((t - a) / 0.22)), f: i % 2 ? -1 : 1, legs: false, air: 1, look: [0.2, u < 1 ? 1 : 0], shock: u < 1 ? 0.6 : 0, open: 0.7, w: u < 1 ? 0.9 + Math.sin(t * 20 + i) : 1.6 }); }
    if (S > 0) { rect(198, 742, 546, 46, AQ[1]); wave(196, 752, 730, 8 + 8 * big, 150, -t * 6, AQ[2], 12); for (let i = 0; i < 22; i++) { const u = (t - sp) / 0.9; if (u > 0 && u < 1) { const p = rnd(i) * 2 - 1; circ(470 + p * 330 * u + p * 200, 716 - (330 + rnd(i * 3) * 160) * u + 560 * u * u, 20 * (1 - u) + 5, i % 2 ? AQ[2] : AQ[0]); } } }
  }

  // ---------- 7. the pump stops ----------
  function stopScene(t) {
    const A = "vo07", st = w(A, 4), dr = w(A, 7), wa = w(A, 10), cb = w(A, 11), D = pr(t, dr - 0.1, 0.8, E.io), k = pr(t, wa - 0.05, 0.4, E.back); edgeView(t, 1, () => { if (D > 0) { rect(-40, 850, W + 80, 150 * D, "#FFF1D6"); for (let i = 0; i < 15; i++) rect(-20 + i * 78, 850, 5, 150 * D, "#E0C6A0"); rect(-40, 850, W + 80, 12, "#D9B78F"); rect(-40, 850 + 150 * D - 12, W + 80, 12, "#D9B78F"); if (D > 0.6) at2(540, 926, () => face({ skin: "#E0C6A0", look: [0, 0.3], mood: 1, open: 0.8 * hit(t, cb, 0.8), blink: blink(t, 0.2) }), { sx: 1.7, sy: 1.25 * E.back(clamp((D - 0.6) * 2.5)) }); } });
    bird("goose", 200, 1070 + 110 * D * 0.3 + 6 * Math.sin(t * 2), { t, s: 1.05, legs: false, air: 1, look: [0.9, -0.5], shock: 0.7 * D, w: 1.8 }); ring(208, 1072 + 33 * D + 6 * Math.sin(t * 2), 1.05, t);
    // the pump room
    const off = t > st, sp = off ? st * 9 + 3 * (1 - Math.exp(-(t - st) * 3)) : t * 9; rect(-40, 1240, W + 80, H, "#241A5E"); rect(-40, 1240, W + 80, 16, "#FFF1D6"); for (let i = 0; i < 6; i++) rect(-40, 1340 + i * 96, W + 80, 4, "rgba(255,255,255,.05)"); pipe([[-40, 1652], [260, 1652]]); pipe([[660, 1652], [1120, 1652]]); rect(-40, 1836, W + 80, 120, "#16104A"); pumpGuy(460, 1836, 1.24, t, { off, spin: sp }); if (off) for (let i = 0; i < 3; i++) { const u = mod(t * 0.5 + i / 3, 1); at2(600 + 60 * u, 1500 - 160 * u, () => text("Z", 0, 0, 50 + 46 * u, C.cream), { a: Math.sin(u * Math.PI), r: 0.2 }); }
    const s = pr(t, st - 0.05, 0.12); rect(800, 1330, 190, 250, "#FFF", 24); rect(822, 1352, 146, 150, off ? "#D93A55" : C.mintS, 16); rect(838, off ? 1420 : 1366, 114, 68, "#FFF", 12); text(off ? "OFF" : "ON", 895, 1562, 60, off ? C.coralS : C.mintS); if (s > 0 && s < 1) circ(895, 1430, 110 * s, "rgba(255,255,255,.4)");
  }

  // ---------- 8. walk to the edge ----------
  function viewScene(t) {
    const A = "vo08", wk = w(A, 3), ed = w(A, 6), rn = w(A, 10), M = pr(t, wk - 0.1, 0.9, E.io); sky("#C23F6E", "#FFD08F", 940); circ(850, 660, 80, "#FFF1C9"); skyline(GY + 120, "#A8456E", "#93385F", "#FFE9A8", 71); [[180, 610, 0.65, 7]].forEach(([x, y, s, v]) => cloud(x + v * t, y, s, "rgba(255,240,230,.7)"));
    // the deck, the pool edge in glass, the two of them looking over
    rect(-40, 930, 700, 90, AQ[1]); wave(-40, 660, 930, 6, 190, -t * 4, AQ[2], 12); rect(-40, 1012, 720, 40, "#FFF1D6"); const x = lerp(160, 470, M), st = M > 0 && M < 1 ? Math.abs(Math.sin(t * 13)) * 14 : 0; bird("goose", x - 190, 934 - st, { t, s: 1.3, look: [0.9, lerp(0, 0.9, M)], w: 1.8 }); bird("hornbill", x + 40, 934 - st * 0.6, { t, s: 1.36, look: [0.9, lerp(0, 1, M)], w: 1.8, rot: 0.14 * pr(t, ed, 0.3) }); g.save(); g.globalAlpha = 0.35; rect(-40, 902, 700, 34, AQ[0]); g.restore();
    // below the lip: running on one side, dry on the other
    rect(-40, 1050, 720, H, "#F0805A"); for (let r = 0; r < 12; r++) for (let c = 0; c < 6; c++) rect(-30 + c * 130 + (r % 2) * 65, 1070 + r * 76, 118, 64, "#E67048", 6); rect(680, 1050, W, H, "#3B1A5C"); rect(-40, 1244, W + 80, H, "#2A1458"); const q1 = pr(t, ed + 0.05, 0.35, E.back), q2 = pr(t, ed + 0.3, 0.35, E.back);
    [[60, 1], [555, 0]].forEach(([X, on]) => { const q = on ? q1 : q2; if (q <= 0) return at2(X + 232, 1566, () => { rect(-232, -290, 464, 590, "#3D2170", 36); at2(0, -26 * Math.abs(Math.sin(t * 4 + X)), () => text("?", 0, 90, 260, C.yel), { r: 0.1 * Math.sin(t * 3 + X) }); }); at2(X + 232, 1566, () => { rect(-232, -290, 464, 590, on ? "#14619C" : "#5A2A48", 36); clip(() => box(-232, -290, 464, 590, 36), () => { rect(-240, -290, 480, 66, on ? AQ[1] : "#8A5A78"); rect(-240, -226, 480, 40, "#FFF1D6"); for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) rect(-250 + c * 116 + (r % 2) * 58, -176 + r * 68, 104, 56, on ? "#1A72B4" : "#6B3656", 5); if (on) { fall(-190, 190, -238, 320, t, 0.95); drop(0, 60 + 14 * Math.sin(t * 5), 1.5, t, { legs: 0, air: 1, arms: 1, open: 0.7, seed: 1 }); } else { [[-120, -80], [40, -20], [120, 60], [-60, 70]].forEach(([a, b], i) => { line([[a, b], [a + 22, b + 34], [a + 6, b + 64]], "#4A2038", 6); }); drop(0, 70, 1.3, t, { legs: 1, look: [Math.sin(t * 2), 0.2], mood: -1, seed: 2 }); } }); text(on ? "RUNNING" : "DRY", 0, 262, 80, on ? "#FFF" : "#F3C6D8", { sh: "rgba(20,5,40,.6)" }); }, { s: q }); if (t > rn && on) tick(X + 400, 1300, 56, pr(t, rn, 0.3, E.back)); });
  }

  // ---------- fixed on screen ----------
  function heads(t) {
    const o = (...a) => one(t, ...a);
    if (t > F - 0.33) return o(F - 0.28, 99, "THIS POOL IS", 116, C.cream, "FALLING OFF", C.yel, { ss: 120 });
    o(0, w("vo01", 7) - 0.03, "THIS POOL IS", 116, C.cream, "FALLING OFF", C.yel, { ss: 120, p: 0.2 * hit(t, at("vo01", 3), 0.4) }); o(w("vo01", 7), Z.low[0] + 0.12, "ALL DAY", 124, C.cream, t < w("vo01", 9) ? null : "LONG", C.yel, { ss: 124 });
    o(Z.low[0] + 0.28, w("vo02", 2) - 0.03, "ON PURPOSE", 124, C.yel); o(w("vo02", 2), Z.eyes[0] + 0.1, "ONE SIDE IS", 108, C.cream, t < w("vo02", 6) ? null : "A FEW MM LOWER", C.yel, { ss: 94 });
    o(Z.eyes[0] + 0.26, w("vo03", 5) - 0.03, "THE WATER", 108, C.cream, t < w("vo03", 3) ? null : "SLIPS OVER", C.yel, { ss: 112 }); o(w("vo03", 5), Z.gut[0] + 0.12, "YOUR EYES CAN\u2019T", 100, C.cream, t < w("vo03", 9) ? null : "FIND THE WALL", C.yel, { ss: 100 });
    o(Z.gut[0] + 0.3, w("vo04", 3) - 0.03, "BUT LOOK", 112, C.cream, t < w("vo04", 2) ? null : "BELOW", C.yel, { ss: 124 }); o(w("vo04", 3), Z.sys[0] + 0.1, "A GUTTER", 116, C.yel, t < w("vo04", 8) ? null : "CATCHES IT", C.cream, { ss: 108 });
    o(Z.sys[0] + 0.26, w("vo05", 7) - 0.03, "INTO A", 108, C.cream, t < w("vo05", 5) ? null : "HIDDEN TANK", C.yel, { ss: 108 }); o(w("vo05", 7), w("vo05", 13) - 0.03, "A PUMP", 116, C.yel, t < w("vo05", 10) ? null : "SENDS IT BACK", C.cream, { ss: 96 }); o(w("vo05", 13), w("vo06", 0) - 0.06, "ROUND", 116, C.cream, t < w("vo05", 14) ? null : "AND ROUND", C.yel, { ss: 112 });
    o(w("vo06", 0), w("vo06", 4) - 0.03, "10 FRIENDS", 116, C.yel, t < w("vo06", 2) ? null : "JUMP IN?", C.cream, { ss: 112 }); o(w("vo06", 4), w("vo06", 5) - 0.05, "SPLASH!", 150, C.yel); o(w("vo06", 5), w("vo06", 11) - 0.03, "EXTRA WATER", 108, C.cream, t < w("vo06", 8) ? null : "GOES OVER TOO", C.yel, { ss: 94 }); o(w("vo06", 11), Z.stop[0] + 0.1, "THE TANK", 112, C.cream, t < w("vo06", 14) ? null : "KEEPS ROOM", C.yel, { ss: 108 });
    o(Z.stop[0] + 0.26, w("vo07", 8) - 0.03, "PUMP STOPS?", 108, C.cream, t < w("vo07", 6) ? null : "WATER DROPS", C.yel, { ss: 104 }); o(w("vo07", 8), Z.view[0] + 0.1, "THE WALL", 112, C.cream, t < w("vo07", 11) ? null : "COMES BACK", C.yel, { ss: 108 });
    o(Z.view[0] + 0.28, w("vo08", 7) - 0.03, "AT THE VIEWING", 104, C.cream, t < w("vo08", 4) ? null : "WALK TO THE EDGE", C.yel, { ss: 88 }); o(w("vo08", 7), at("vo09", 0) - 0.1, "IS THE WATER", 104, C.cream, t < w("vo08", 10) ? null : "STILL RUNNING?", C.yel, { ss: 96 });
  }
  const NOTES = [
    [w("vo02", 7), Z.eyes[0], ["A sixteenth to a quarter of an inch, says Wikipedia."]],
    [w("vo08", 7), at("vo09", 0) - 0.1, ["Dry? Ask what hours the pump runs."]],
  ];

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  function world(t) {
    const S = [[Z.low, roof, lowScene, 1, 0], [Z.eyes, lowScene, eyesScene, 1, 0], [Z.gut, eyesScene, gutScene, 0, 1], [Z.sys, gutScene, sysScene, 1, 0], [Z.stop, sysScene, stopScene, 1, 0], [Z.view, stopScene, viewScene, 1, 0], [Z.home, viewScene, (q) => roof(q - F), 0, -1]];
    for (const [z, a, b, dx, dy] of S) { if (t < z[0]) return a(t); if (inside(t, z)) return push(() => a(t), () => b(t), pr(t, ...z, E.io), dx, dy); }
    return roof(t - F); // time below zero runs into the first frame
  }
