
  // ==================== This mosquito lives on floor 21 ====================
  // She lounges on floor 21 -> nine buildings searched -> floors 1 to 3 are a party -> up the tower to 21 -> one building where the top floor had the most -> a plant tray is enough -> a week -> look down at the viewing -> back to the lounger, loops.
  const F = Q.film, ASK = "vo09";
  const Z = { nine: [at("vo02", 0) - 0.34, 0.45], low: [at("vo03", 0) - 0.32, 0.45], top: [at("vo05", 0) - 0.32, 0.45], tray: [at("vo06", 0) - 0.32, 0.45], week: [at("vo07", 0) - 0.32, 0.45], look: [at("vo08", 0) - 0.32, 0.45], home: [at("vo09", 0) - 0.34, 0.45] };
  const w = (v, i) => at(v, i) - 0.02;
  const sky = (a, b, y = 800) => { g.fillStyle = a; g.fillRect(-40, -40, W + 80, H + 80); halo(540, y, [1200, 940, 720, 520, 340], [0.12, 0.24, 0.38, 0.54, 0.72].map((q) => mix(a, b, q))); };
  const room = (x, y, a, b, c, fn) => { rect(x, y, a, b, c, 8); clip(() => box(x, y, a, b, 8), fn); };
  const bites = (x, y, s, n, t) => { for (let i = 0; i < n; i++) { const X = x + (rnd(i + 4) - 0.5) * 70 * s, Y = y + (rnd(i * 3 + 2) - 0.5) * 56 * s; circ(X, Y, 9 * s, "#FF5E5B"); circ(X, Y, 4.5 * s, "#FFB0A5"); } };

  // ---------- the mosquito. x, y = her feet, about 210 units tall ----------
  const MB = "#3D2C8D", MD = "#2A1D66", ML = "#6A56C8";
  function moz(x, y, s, t, o = {}) {
    const b = { look: [0.5, 0], shock: 0, lid: 0, blink: blink(t, o.seed || 0), ...o }, fl = Math.sin(t * 46 + (o.seed || 0)), air = o.air || 0; if (!air && o.legs !== 0) ell(x, y + 2, 66 * s, 9 * s, "rgba(20,10,60,.25)");
    at2(x, y - air, () => {
      [[-14, -128, -2.35], [2, -132, -1.85]].forEach(([a, c, r], i) => at2(a, c, () => { g.beginPath(); g.ellipse(72, 0, 76, 25, 0, 0, TAU); g.fillStyle = "rgba(225,240,255,.78)"; g.fill(); line([[8, 0], [128, 0]], "rgba(120,130,210,.55)", 4); line([[50, -2], [96, -13]], "rgba(120,130,210,.45)", 3); }, { r: r + (o.fly ? 0.32 * fl : 0.05 * Math.sin(t * 3 + i)) }));
      if (o.legs !== 0) [[-34, -56, -78, 0], [-10, -64, -30, 0], [16, -62, 40, 0]].forEach(([a, k, c, d], i) => { const q = o.dance ? 9 * Math.sin(t * 11 + i * 2) : 0, P = [[a * 0.4, -92], [c * 1.15 + q, k - 12], [c + q * 0.5, d]]; line(P, MD, 8); [0.35, 0.72].forEach((u) => { const X = lerp(P[1][0], P[2][0], u), Y = lerp(P[1][1], P[2][1], u), X2 = lerp(P[1][0], P[2][0], u + 0.13), Y2 = lerp(P[1][1], P[2][1], u + 0.13); line([[X, Y], [X2, Y2]], "#FFF", 8); }); });
      at2(-22, -96, () => { g.beginPath(); g.moveTo(12, -22); g.quadraticCurveTo(-52, -34, -98, 26); g.quadraticCurveTo(-54, 40, 10, 24); g.closePath(); fill(MB); clip(() => { g.beginPath(); g.moveTo(12, -22); g.quadraticCurveTo(-52, -34, -98, 26); g.quadraticCurveTo(-54, 40, 10, 24); g.closePath(); }, () => { [-20, -44, -68].forEach((X) => rect(X, -40, 10, 90, "#FFF")); if (o.full) ell(-36, 14, 50, 24, "rgba(255,70,90,.75)"); }); }, { r: -0.42 + 0.03 * Math.sin(t * 3) });
      ell(0, -104, 33, 30, MB); line([[-12, -124], [-12, -90]], "#FFF", 5); line([[4, -126], [4, -90]], "#FFF", 5);
      const A = o.arms || 0; [[-1, 0], [1, 1]].forEach(([q, i]) => { const e = A * (0.7 + 0.3 * Math.sin(t * 8 + i * 2)); line([[q * 20, -104], [q * 58, -96 - 34 * e], [q * 74, -92 - 82 * e]], MD, 8); circ(q * 74, -92 - 82 * e, 7, "#FFF"); });
      at2(6, -158, () => {
        [-1, 1].forEach((q) => { line([[q * 12, -34], [q * 26, -62], [q * 46, -76]], MD, 6); [0.4, 0.7].forEach((u) => line([[lerp(q * 26, q * 46, u), lerp(-62, -76, u)], [lerp(q * 26, q * 46, u) + q * 2, lerp(-62, -76, u) - 13]], MD, 4)); });
        at2(20, 16, () => { line([[0, 0], [84, 0]], MD, 11); line([[4, -2], [78, -2]], ML, 4); poly([[80, -6], [104, 0], [80, 6]], MD); }, { r: o.nose == null ? 0.42 : o.nose });
        circ(0, 0, 42, MB); clip(() => { g.beginPath(); g.arc(0, 0, 42, 0, TAU); }, () => ell(-14, -24, 34, 18, ML, -0.4)); [-1, 1].forEach((q) => ell(q * 27, 16, 9, 6, "rgba(255,110,140,.6)"));
        [-1, 1].forEach((q) => eye(q * 17 + 2, -8, 17, b, ML)); const op = o.open || 0; if (op > 0.05) ell(0, 22, 9, 9 * op + 2, C.ink); else { g.beginPath(); g.moveTo(-10, 18); g.quadraticCurveTo(0, 27, 10, 18); g.strokeStyle = C.ink; g.lineWidth = 5; g.lineCap = "round"; g.stroke(); }
        if (o.shades) at2(2, -8 - 50 * (1 - o.shades), () => { [-1, 1].forEach((q) => { box(q * 19 - 18, -14, 36, 29, 10); fill("#120A34"); line([[q * 19 - 9, -7], [q * 19 - 3, 3]], "rgba(255,255,255,.6)", 4); }); rect(-6, -10, 12, 6, "#120A34"); }, { a: clamp(o.shades * 3) });
        if (o.lash) [-1, 1].forEach((q) => [0, 1, 2].forEach((i) => line([[2 + q * (24 + i * 5), -24 + i * 6], [2 + q * (32 + i * 7), -34 + i * 7]], C.ink, 4)));
      }, { r: 0.05 * Math.sin(t * 2.4 + (o.seed || 0)) + (o.tilt || 0) });
    }, { sx: s * (o.f || 1) * (1 + (o.sq || 0) * 0.5), sy: s * (1 - (o.sq || 0)), r: o.r || 0 });
  }
  // a wriggler: the young one, hanging from the water surface
  const wrig = (x, y, s, t, sd = 0) => at2(x, y, () => { const P = []; for (let i = 0; i <= 9; i++) P.push([Math.sin(t * 7 + i * 0.6 + sd) * (4 + i * 1.6), i * 13 - 110]); line(P, "#5B4320", 21); line(P, "#9C7A3C", 14); circ(P[9][0], 14, 26, "#9C7A3C"); [-1, 1].forEach((q) => eye(P[9][0] + q * 11, 12, 9.5, { look: [Math.sin(t + sd), -0.3], shock: 0, lid: 0, blink: blink(t, sd) }, "#9C7A3C")); }, { s, r: 0.12 * Math.sin(t * 2 + sd) });
  const plant = (x, y, s, t) => at2(x, y, () => { [[-1.05, 150], [-0.55, 205], [0, 230], [0.55, 205], [1.05, 150]].forEach(([r, l], i) => at2(0, -118, () => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-46, -l * 0.5, 0, -l); g.quadraticCurveTo(46, -l * 0.5, 0, 0); fill(i % 2 ? "#2FA36F" : "#1F7F58"); line([[0, -10], [0, -l + 24]], "rgba(255,255,255,.28)", 5); }, { r: r + 0.03 * Math.sin(t * 1.8 + i) })); poly([[-86, -130], [86, -130], [66, 0], [-66, 0]], "#E8743B"); poly([[24, -130], [86, -130], [66, 0], [18, 0]], "#C4551F"); rect(-98, -152, 196, 34, "#FF8F55", 9); }, { s });

  // ---------- 1. floor 21 ----------
  function penthouse(t) { // below zero it is the end of the film
    sky("#B82F6A", "#FFC27A", 1000); glow(850, 640, 300, "#FFF3C8", 0.6); circ(850, 640, 86, "#FFF1C9"); [[120, 610, 0.85, 9], [1000, 880, 0.9, -8], [960, 1330, 1.15, 7], [1010, 1700, 0.95, -6]].forEach(([x, y, s, v]) => cloud(x + v * t, y, s, "rgba(255,250,240,.85)"));
    // the tower: floors 21, 20, 19, 18 seen from outside
    const X0 = 70, WW = 800; rect(X0, 548, WW, H, "#7A56D8"); rect(X0 + WW - 60, 548, 60, H, "#5E3CB8"); rect(X0 - 26, 520, WW + 52, 36, C.cream, 10); rect(X0 - 26, 546, WW + 52, 12, "#D9BFA0", 4);
    [0, 1, 2].forEach((i) => { const y = GY + 178 + i * 296, n = 20 - i; rect(X0 + 30, y, WW - 120, 196, "#2C1C74", 12); room(X0 + 40, y + 8, WW - 140, 180, ["#FFD98A", "#8FD8FF", "#FFC2B0"][i], () => { rect(X0 + 40, y + 160, WW, 40, "rgba(60,20,90,.18)"); if (i === 0) { bird("hornbill", 330, y + 186, { t, s: 0.92, look: [0.5, -0.9], legs: false, air: 1, w: 0.6 + 1.1 * Math.abs(Math.sin(t * 9)), shock: 0.3 }); bites(352, y + 84, 0.9, 4); line([[560, y + 188], [560, y + 74]], "#A9572A", 9); poly([[516, y + 88], [604, y + 88], [586, y + 30], [534, y + 30]], C.coral); } if (i === 1) { bird("king", 520, y + 188, { t, s: 0.98, f: -1, look: [0.2, -0.8], legs: false, air: 1 }); tree(260, y + 190, 1.7); } if (i === 2) { rect(210, y + 118, 300, 70, "#8A4DE8", 20); rect(190, y + 90, 60, 98, "#A46BF5", 18); rect(470, y + 90, 60, 98, "#A46BF5", 18); } }); tag(String(n), X0 + WW - 92, y + 40, 50, C.cream, C.ink); });
    // floor 21: glass door, balcony slab, her
    rect(X0 + 36, 588, WW - 132, GY - 588, "#2C1C74", 12); room(X0 + 48, 600, WW - 156, GY - 600, "#FFD98A", () => { rect(X0 + 48, 600, WW, 60, "#FFE9B8"); rect(116, 800, 30, 210, "#7A3B12"); rect(116, 900, 330, 110, "#A9572A", 10); rect(140, 864, 100, 48, "#FFF", 16); bird("goose", 236, 918, { t, s: 0.92, legs: false, air: 1, w: 0.2, look: [0.9, 0.3], shock: 0.55, rot: -0.06 }); bites(270, 758, 0.8, 5); rect(134, 896, 320, 60, C.coral, 20); });
    line([[470, 600], [470, GY]], "#2C1C74", 10); g.save(); g.globalAlpha = 0.22; poly([[300, 600], [380, 600], [250, GY], [170, GY]], "#FFF"); g.restore();
    rect(20, GY, 920, 34, C.cream, 8); rect(20, GY + 30, 920, 12, "#C9A98C", 4); tag("21", 812, 660, 92, C.yel, C.ink);
    // the lounger and the drink
    const bob = Math.sin(t * 2.2) * 4; line([[446, GY - 4], [476, GY - 64]], "#C98A4B", 13); line([[806, GY - 4], [786, GY - 58]], "#C98A4B", 13); line([[396, GY - 190], [492, GY - 66], [838, GY - 58]], "#FFF", 30); line([[396, GY - 190], [492, GY - 66], [838, GY - 58]], C.mint, 18);
    moz(570, GY - 30 + bob * 0.3, 1.62, t, { legs: 0, shades: 1, look: [0.6, 0.1], arms: 0.18, r: -0.16, full: 1, nose: 0.3, fly: Math.sin(t * 1.3) > 0.55 }); line([[600, GY - 86], [706, GY - 124], [806, GY - 72]], MD, 13); line([[590, GY - 74], [676, GY - 92], [768, GY - 66]], MD, 13); [[738, GY - 108], [716, GY - 80]].forEach(([a, b]) => line([[a - 9, b - 3], [a + 9, b + 5]], "#FFF", 13));
    at2(792, GY - 128 + bob * 0.4, () => { poly([[-34, -74], [34, -74], [26, 0], [-26, 0]], "rgba(255,255,255,.6)"); poly([[-31, -52], [31, -52], [26, 0], [-26, 0]], "#FF4F63"); line([[10, -20], [34, -112]], "#FFF", 7); circ(-30, -76, 15, C.yel); circ(-30, -76, 9, C.yelL); });
  }

  // ---------- 2. nine buildings ----------
  function nineScene(t) {
    const A = "vo02", nn = w(A, 7); sky("#1D7FC4", "#B8F1E4", 760); [[190, 590, 0.7, 7], [900, 610, 0.75, -6]].forEach(([x, y, s, v]) => cloud(x + v * t, y, s, "rgba(255,255,255,.85)")); rect(-40, GY + 6, W + 80, H, "#2FA36F"); rect(-40, GY + 6, W + 80, 18, "#5CD39A"); rect(-40, 1500, W + 80, 14, "#26915F"); rect(-40, 1836, W + 80, 100, "#1F7F58");
    const lx = keys(t, [[0, 200], [Z.nine[0] + 0.5, 300, 0.7], [w(A, 2), 560, 0.7], [w(A, 5), 840, 0.8]], E.io), up = (i) => pr(t, nn - 0.1 + i * 0.07, 0.3, E.back);
    [[220, 1], [540, 0], [860, 1]].forEach(([x, m], i) => flats(x, GY + 10, 236, 330 + (m ? 0 : 40), { k: i % 2 ? "cream" : "mint", look: [clamp((lx - x) / 200, -1, 1), 0.2], shock: Math.abs(lx - x) < 120 ? 0.6 : 0, blink: blink(t, i), sq: 0.08 * hit(t, nn + i * 0.07, 0.4) }));
    [1500, 1836].forEach((y, r) => [200, 540, 880].forEach((x, i) => flats(x, y + 4, 226, 226, { k: (i + r) % 2 ? "mint" : "cream", look: [0, -0.8], shock: t > nn ? 0.3 : 0, blink: blink(t, i + r * 1.7), sq: 0.1 * hit(t, nn + (i + 3 + r * 3) * 0.07, 0.4) })));
    [[220, 640], [540, 600], [860, 640], [200, 1278], [540, 1278], [880, 1278], [200, 1614], [540, 1614], [880, 1614]].forEach(([x, y], i) => { const k = up(i); if (k > 0) tag(String(i + 1), x + 84, y + (i < 3 ? 60 : 16), 50, C.yel, C.ink, { s: k }); });
    // the scientist and the one being looked for
    bird("hornbill", lx - 116, GY + 14, { t, s: 1.25, look: [0.9, -0.2], w: 0.9, rot: 0.04 * Math.sin(t * 9) }); hat(lx - 116, GY + 14, 1.25, 1, t); glass(lx + 66, GY - 150 + 8 * Math.sin(t * 3), 78, () => { circ(0, 0, 90, "#DDF3FF"); moz(-6, 62, 0.62, t, { seed: 2, shock: 0.8, look: [Math.sin(t * 5), 0], arms: 0.8 }); }, { rot: 2.3 });
  }

  // ---------- 3 and 4. up the tower ----------
  const FH = 212, COL = ["#FFD98A", "#8FD8FF", "#FFC2B0", "#B7F0D4", "#D9C6FF"];
  const CROWD = { 1: 6, 2: 7, 3: 6, 4: 3, 5: 2, 6: 2, 8: 1, 9: 1, 12: 1, 15: 1 };
  function towerScene(t) {
    const A = "vo03", B = "vo04", up = w(B, 0), z0 = w(B, 6), th = w(B, 9), base = keys(t, [[0, 1866], [up - 0.12, 1866 + 5 * FH, 0.9], [w(B, 3), 1010 + 20 * FH, 1.5]], E.io), sc = pr(t, w(B, 3), 1.5, E.io), k21 = pr(t, z0, 0.4, E.back), pt = pr(t, w(A, 3) - 0.1, 0.35, E.back);
    const s0 = mix("#1E63B8", "#4A2AA8", sc), s1 = mix("#A8E6FF", "#FF9A9E", sc); sky(s0, s1, 840); for (let i = 0; i < 7; i++) { const y = mod(300 + i * 340 + (base - 1866) * 0.55, 2300) - 200; if (y > 560) cloud(i % 2 ? 40 : 1040, y, 0.9, "rgba(255,255,255,.7)"); }
    if (base < 2400) { rect(-40, base, W + 80, H, "#2FA36F"); rect(-40, base, W + 80, 16, "#5CD39A"); }
    const X0 = 130, WW = 820; for (let n = 1; n <= 24; n++) {
      const y = base - (n - 1) * FH; if (y < 380 || y - FH > H + 40) continue; rect(X0, y - FH, WW, FH, "#6E4ED0"); rect(X0 + WW - 34, y - FH, 34, FH, "#5535B0"); rect(X0 - 14, y - 16, WW + 28, 20, C.cream, 5);
      room(X0 + 150, y - FH + 14, WW - 200, FH - 32, COL[n % 5], () => { const c = CROWD[n] || 0, yb = y - 20, party = n <= 3 ? pt : 1; if (n <= 3) { for (let i = 0; i < 7; i++) at2(590, y - FH + 14, () => poly([[0, 0], [-34, 260], [34, 260]], "rgba(255,255,255,.22)"), { r: (i - 3) * 0.42 + 0.2 * Math.sin(t * 3 + n) }); }
        if (n === 4) bird("king", 820, yb, { t, s: 0.8, f: -1, look: [0.6, 0.7], legs: false, air: 1 }); if (n === 5) bird("goose", 400, yb, { t, s: 0.66, look: [0.4, 0.9], legs: false, air: 1 }); if (n === 7) bird("hornbill", 420, yb, { t, s: 0.8, look: [0.5, 0], legs: false, air: 1 }); if (n === 10 || n === 17) bird("goose", 720, yb, { t, s: 0.66, f: -1, legs: false, air: 1 }); if (n === 13 || n === 19) { bird("king", 440, yb, { t, s: 0.86, look: [0.5, -0.7], legs: false, air: 1 }); tree(780, yb, 1.6); } if (n === 20) { bird("hornbill", 470, yb, { t, s: 0.88, look: [0.5, -0.9], legs: false, air: 1, shock: t > z0 ? 0.6 : 0 }); rect(690, yb - 60, 180, 60, "#8A4DE8", 16); } if (n === 18) { rect(360, yb - 58, 220, 58, "#FF8A2B", 16); tree(800, yb, 1.5); } if (n === 11 || n === 14 || n === 16) { rect(420, yb - 58, 240, 58, C.mintS, 16); }
        for (let i = 0; i < c; i++) { const u = c === 1 ? 0.5 : i / (c - 1), jump = n <= 3 ? Math.abs(Math.sin(t * 6.4 + i * 1.3 + n)) * 26 : 0; moz(lerp(350, 850, u) - 10, yb - jump, 0.62 * (n <= 3 ? party : 1), t, { seed: i + n * 3, f: i % 2 ? -1 : 1, dance: 1, arms: n <= 3 ? 1 : 0.2, air: n <= 3 ? 1 : 0, fly: n <= 3, look: [Math.sin(t * 3 + i), -0.2] }); }
        if (n === 21) { rect(290, y - FH + 14, 620, FH, mix(COL[1], "#FFF3B0", clamp(k21))); at2(600, yb + 6, () => { for (let i = 0; i < 12; i++) at2(0, -80, () => poly([[0, 0], [-36, -420], [36, -420]], "rgba(255,190,60,.35)"), { r: (i / 12) * TAU + t * 0.5 }); }, { a: clamp(k21) }); }
      }); tag(String(n), X0 + 76, y - FH / 2 + 4, n === 21 ? 78 : 62, n <= 3 && t > w(A, 3) ? C.yel : n === 21 ? C.yel : C.cream, C.ink, { s: n <= 3 ? 1 + 0.12 * hit(t, w(A, 3) + n * 0.09, 0.4) : n === 21 ? 1 + 0.2 * hit(t, z0, 0.5) : 1 });
    }
    if (k21 > 0) { const y = base - 20 * FH; at2(600, y - 170, () => { for (let i = 0; i < 14; i++) at2(0, 0, () => poly([[0, 0], [-30, -270], [30, -270]], "rgba(255,201,60,.55)"), { r: (i / 14) * TAU + t * 0.5 }); circ(0, 0, 200, "#FFE08A"); circ(0, 0, 168, "#FFF3C8"); }, { s: k21 }); moz(600, y - 18, 1.5 * k21, t, { seed: 5, lash: 1, arms: t > th ? 1 : 0.3, look: [0, 0.1], open: t > th ? 0.7 : 0, fly: 1, sq: 0.1 * hit(t, th, 0.4) }); }
    const q = g.createLinearGradient(0, 520, 0, 700); q.addColorStop(0, s0); q.addColorStop(1, s0 + "00"); g.fillStyle = q; g.fillRect(-40, -40, W + 80, 742); g.fillStyle = s0; g.fillRect(-40, -40, W + 80, 562);
  }

  // ---------- 5. the building where the top floor had the most ----------
  function topScene(t) {
    const A = "vo05", tp = w(A, 5), mo = w(A, 8), k = pr(t, tp - 0.1, 0.4, E.back); sky("#2A1470", "#B04BD8", 760); stars(40, 60, 900, t, 5); cloud(40, 900, 0.9, "rgba(200,170,255,.4)"); cloud(1040, 1300, 0.9, "rgba(200,170,255,.4)");
    const X0 = 110, WW = 860; rect(X0, 580, WW, H, "#6E4ED0"); rect(X0 + WW - 34, 580, 34, H, "#5535B0"); rect(X0 - 24, 556, WW + 48, 34, C.cream, 9);
    room(X0 + 24, 600, WW - 74, GY - 612, mix("#3A2392", "#FF4F8B", 0.5 + 0.5 * Math.sin(t * 6.3)), () => { const cs = ["#FFC93C", "#4CE0B3", "#7FD8FF", "#FF8A7D"]; for (let i = 0; i < 9; i++) at2(530, 660, () => poly([[0, 0], [-44, 620], [44, 620]], cs[i % 4] + "66"), { r: (i - 4) * 0.36 + 0.25 * Math.sin(t * 2.1) }); rect(134, GY - 50, 800, 60, "#24135A"); for (let i = 0; i < 10; i++) rect(134 + i * 80, GY - 50, 76, 40, cs[(i + Math.floor(t * 4)) % 4], 4);
      for (let r = 0; r < 2; r++) for (let i = 0; i < (r ? 6 : 7); i++) { const jp = Math.abs(Math.sin(t * 6.4 + i * 1.1 + r)) * 46, e = r ? 1 : pr(t, tp + i * 0.04, 0.3, E.back); moz((r ? 215 : 160) + i * 122, GY - (r ? 34 : 128) - jp, (r ? 0.86 : 0.66) * e, t, { seed: i * 2 + r, f: (i + r) % 2 ? -1 : 1, dance: 1, air: 1, arms: 1, fly: 1, open: 0.6 * Math.abs(Math.sin(t * 6 + i)), look: [Math.sin(t * 2 + i), 0], shades: (i + r) % 3 === 1 ? 1 : 0 }); } });
    line([[530, 590], [530, 628]], C.cream, 6); circ(530, 656, 36, "#DDE3FA"); for (let i = 0; i < 9; i++) circ(530 + ((i % 3) - 1) * 21, 656 + (Math.floor(i / 3) - 1) * 21, 7, ["#FFC93C", "#FFF", "#7FD8FF"][(i + Math.floor(t * 6)) % 3]);
    tag("TOP FLOOR", 540, GY + 32, 60, C.yel, C.ink, { s: 1 + 0.12 * hit(t, tp, 0.4) });
    [0, 1, 2].forEach((i) => { const y = 1270 + i * 218; rect(X0 - 12, y - 22, WW + 24, 20, C.cream, 5); room(X0 + 24, y, WW - 74, 190, ["#8FA8F0", "#7C93E4", "#6C80D8"][i], () => { const yb = y + 188; if (i === 0) { bird("goose", 330, yb, { t, s: 0.8, look: [0.3, -0.95], legs: false, air: 1, open: 0.5 * Math.abs(Math.sin(t * 5)) }); rect(610, yb - 62, 230, 62, C.coral, 18); } if (i === 1) { bird("hornbill", 700, yb, { t, s: 0.92, f: -1, look: [0.3, -0.9], legs: false, air: 1 }); tree(300, yb, 1.7); } if (i === 2) { bird("king", 420, yb, { t, s: 0.95, look: [0.4, -0.9], legs: false, air: 1 }); rect(620, yb - 70, 200, 70, "#A9572A", 8); rect(640, yb - 150, 160, 84, C.ink, 8); rect(648, yb - 142, 144, 68, "#7FD8FF", 5); } }); });
    confetti(t, mo, 540, 760, 26, { vx: 460, vy: 760 }); confetti(t, tp, 540, 760, 18, { seed: 9 });
  }

  // ---------- 6. a plant tray will do ----------
  function trayScene(t) {
    const A = "vo06", sw = w(A, 4), pl = w(A, 6), go = pr(t, pl - 0.3, 0.45, E.io); sky(mix("#2E6B4E", "#0F6C8C", go), mix("#C9E48A", "#FFF0B8", go), 760);
    if (go < 1) { g.save(); g.translate(-W * go, 0); // the swamp
      for (let i = 0; i < 6; i++) tree(90 + i * 180, 830, 2 + rnd(i) * 1.1, "#3E7F4F", "#2B5E3C"); rect(-40, 820, W + 80, H, "#3C7A5A"); for (let i = 0; i < 9; i++) wave(-40, W + 40, 880 + i * 118, 9, 230, t * 1.6 + i, i % 2 ? "#4C9270" : "#336B4E", 14); [[190, 940], [880, 980], [300, 1420], [780, 1560], [180, 1760]].forEach(([x, y], i) => { ell(x, y, 96, 30, "#5CB36E"); ell(x - 6, y - 5, 84, 24, "#7BD08A"); poly([[x, y], [x + 96, y - 22], [x + 96, y + 14]], "#3C7A5A"); if (i === 1 || i === 2) circ(x - 20, y - 22, 17, "#FF9AC8"); }); [120, 170, 940, 1000].forEach((x, i) => { line([[x, 1010], [x + 6 * Math.sin(t * 2 + i), 790]], "#4F8F3E", 10); rect(x - 13 + 6 * Math.sin(t * 2 + i), 730, 26, 74, "#7A3B12", 13); });
      moz(540, 990, 1.5, t, { seed: 1, air: 30 + 14 * Math.sin(t * 3), fly: 1, legs: 1, look: [t < sw ? 0.2 : -0.2, 0.3], lash: 1, tilt: 0.1 * Math.sin(t * 6) * (t > w(A, 1) ? 1 : 0) }); cross(540, 1500, 150, pr(t, w(A, 1), 0.3, E.back)); g.restore(); }
    if (go > 0) { g.save(); g.translate(W * (1 - go), 0); g.beginPath(); g.rect(0, 0, W + 60, H); g.clip(); // the tray, cut open
      sky("#0F6C8C", "#FFE9A8", 780); [0, 1, 2, 3, 4, 5, 6].forEach((i) => rect(40 + i * 166, 640, 14, 380, "#0B4F66", 6)); rect(-40, 620, W + 80, 26, "#0B4F66", 8); plant(600, 1040, 1.36, t);
      rect(-40, 1770, W + 80, 200, "#C98A4B"); rect(-40, 1770, W + 80, 18, "#E9B071"); rect(60, 1020, 960, 760, "#B4481C", 46); rect(96, 1006, 888, 734, "#4FB8E8", 30); clip(() => box(96, 1040, 888, 700, 30), () => { rect(96, 1040, 888, 700, "#3AA6DC"); halo(540, 1700, [620, 440, 260], ["#3298CE", "#2B8AC0", "#247CB2"]); for (let i = 0; i < 9; i++) { const u = mod(t * 0.35 + rnd(i), 1); circ(150 + rnd(i * 3) * 780, 1730 - 660 * u, 6 + rnd(i) * 9, `rgba(255,255,255,${0.5 * (1 - u)})`); } [[210, 1330, 1.25], [390, 1500, 1.5], [600, 1370, 1.3], [780, 1560, 1.6], [890, 1340, 1.15], [230, 1660, 1.2], [580, 1680, 1.25]].forEach(([x, y, s], i) => wrig(x + 14 * Math.sin(t * 1.3 + i), y + 18 * Math.sin(t * 1.7 + i * 2), s, t, i * 1.4)); }); wave(100, 980, 1040, 7, 180, t * 3, "#C8F1FF", 12); rect(60, 1006, 40, 60, "#E8743B", 14); rect(980, 1006, 40, 60, "#E8743B", 14);
      moz(238, 1030, 1.24, t, { seed: 1, lash: 1, arms: 0.7, look: [0.5, 0.8], fly: Math.sin(t * 2) > 0, open: 0.4 }); g.restore(); }
  }

  // ---------- 7. a week ----------
  function weekScene(t) {
    const A = "vo07", ab = w(A, 3), tp = w(A, 7), ev = w(A, 11), T = pr(t, tp - 0.15, 0.4, E.back), n = clamp((t - (Z.week[0] + 0.35)) / (w(A, 5) + 0.1 - Z.week[0] - 0.35)) * 7; sky("#3A56D8", "#A8D8FF", 740); [[170, 600, 0.7, 6], [930, 620, 0.7, -6]].forEach(([x, y, s, v]) => cloud(x + v * t, y, s, "rgba(255,255,255,.8)")); rect(-40, GY + 8, W + 80, 34, "#C98A4B"); rect(-40, GY + 38, W + 80, H, "#241A6E");
    // the hornbill and the tray
    const rx = 620, ry = GY - 140; bird("hornbill", 330, GY + 10, { t, s: 1.5, look: [0.9, 0.2], w: 1.0 - 0.6 * T, open: 0.5 * hit(t, tp, 0.6) }); at2(rx, ry, () => { rect(-170, -20, 340, 62, "#B4481C", 22); rect(-176, -30, 352, 26, "#E8743B", 12); if (T < 0.5) { rect(-156, -26, 312, 14, "#7FD8FF", 7); [-70, 10, 90].forEach((x, i) => circ(x, -26 + 4 * Math.sin(t * 5 + i), 10, "#9C7A3C")); } }, { r: 0.95 * T }); line([[400, GY - 150], [470, ry + 6]], C.navyL, 24);
    if (T > 0.3) { const u = clamp((t - tp - 0.05) / 0.5); for (let i = 0; i < 26; i++) { const q = mod(t * 1.7 + rnd(i), 1), k = 1 - pr(t, w(A, 10) + 0.3, 0.5); if (q > u * 1.6) continue; circ(rx + 90 + 60 * q + (rnd(i * 3) - 0.5) * 70, ry + 130 + q * 170, (12 + rnd(i) * 14) * k, i % 3 ? "#7FD8FF" : "#C8F1FF"); } }
    // seven days, egg to wings
    const wash = pr(t, w(A, 10) - 0.35, 0.7, E.io); for (let i = 0; i < 7; i++) { const x = 60 + (i % 4) * 246 + (i > 3 ? 123 : 0), y = 1272 + (i > 3 ? 300 : 0), on = pr(t, Z.week[0] + 0.35 + i * ((w(A, 5) - Z.week[0] - 0.25) / 7), 0.25, E.back), gone = clamp(wash * 1.6 - i * 0.09); rect(x, y, 222, 270, "#372A92", 26); rect(x, y, 222, 62, i === 6 ? C.coral : "#4E3FBE", 26); rect(x, y + 34, 222, 28, i === 6 ? C.coral : "#4E3FBE"); text("DAY " + (i + 1), x + 111, y + 46, 40, C.cream); const cx = x + 111, cy = y + 172; if (gone < 1 && on > 0) at2(cx, cy, () => { circ(0, 0, 88, i === 6 ? "#FFE08A" : "#4FB8E8"); if (i < 2) { [[-34, 10], [0, -14], [34, 12], [-8, 34]].forEach(([a, b]) => ell(a, b, 17, 10, "#120A34", 0.5)); [[-34, 10], [0, -14], [34, 12], [-8, 34]].forEach(([a, b]) => ell(a - 4, b - 4, 6, 3, "#8C86C8", 0.5)); } else if (i < 5) wrig(0, 46, 0.72 + 0.12 * (i - 2), t, i); else if (i === 5) { circ(0, 0, 44, "#9C7A3C"); circ(-2, -4, 36, "#C09A56"); [-1, 1].forEach((q) => eye(q * 15, -8, 11, { look: [0, 0], shock: 0, lid: 0, blink: blink(t, 1) }, "#C09A56")); line([[26, 32], [50, 62], [26, 72]], "#9C7A3C", 17); } else moz(2, 84, 0.8, t, { seed: 6, arms: 1, fly: 1, air: 6 + 6 * Math.sin(t * 6), open: 0.6 }); }, { s: on * (1 - gone) }); if (gone > 0.4) tick(cx, cy, 58, E.back(clamp((gone - 0.4) / 0.5))); }
    if (wash > 0 && wash < 1) { const X = lerp(-300, W + 300, wash); g.save(); g.globalAlpha = 0.85; g.beginPath(); g.moveTo(X - 300, 1250); for (let y = 1250; y <= 1900; y += 20) g.lineTo(X + 40 * Math.sin(y / 60 + t * 9), y); g.lineTo(X - 300, 1900); fill("#4FB8E8"); g.restore(); }
  }

  // ---------- 8. look down ----------
  function lookScene(t) {
    const A = "vo08", ld = w(A, 5), wa = w(A, 9), D = pr(t, ld, 0.35, E.io); sky("#2456B8", "#FFD7A0", 780); skyline(860, "#5C7FD8", "#4A6BC4", "#FFE9A8", 41); rect(-40, 850, W + 80, 170, "#3F62C0"); [0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => rect(20 + i * 146, 770, 12, 240, "#E8ECFF", 5)); rect(-40, 748, W + 80, 26, "#FFF", 10);
    rect(-40, 1000, W + 80, H, "#E7D3B8"); for (let r = 0; r < 6; r++) for (let c = 0; c < 5; c++) { const q = r / 6, x = 540 + (c - 2) * (230 + r * 26), yy = 1010 + r * 156; poly([[x - 106 - r * 11, yy], [x + 106 + r * 11, yy], [x + 114 + r * 13, yy + 146], [x - 114 - r * 13, yy + 146]], (r + c) % 2 ? "#F4E4CC" : "#EBD7BC"); }
    // the puddle round the drain
    const k = pr(t, wa - 0.35, 0.45, E.back), b = 1 + 0.02 * Math.sin(t * 3); ell(540, 1550, 440 * b, 236, "#8FB8D8"); ell(540, 1544, 420 * b, 220, "#4FB8E8"); ell(540, 1552, 330, 160, "#3AA6DC"); circ(760, 1640, 52, "#6B7486"); circ(760, 1640, 44, "#4A5266"); for (let i = 0; i < 4; i++) rect(728, 1612 + i * 16, 64, 7, "#1B1147", 3); [0, 1].forEach((i) => { const u = mod(t * 0.6 + i * 0.5, 1); g.beginPath(); g.ellipse(420, 1560, 60 + 190 * u, 24 + 80 * u, 0, 0, TAU); g.strokeStyle = `rgba(255,255,255,${0.6 * (1 - u)})`; g.lineWidth = 7; g.stroke(); });
    [[330, 1620, 1.0], [600, 1480, 0.85], [470, 1700, 0.9]].forEach(([x, y, s], i) => wrig(x, y, s, t, i * 2)); if (k > 0) { moz(430, 1660, 1.5 * k, t, { seed: 3, lash: 1, arms: 0.9, look: [0.2, -0.8], open: 0.7, fly: 1 }); }
    plant(930, 1096, 0.92, t); bird("goose", 300, 1100, { t, s: 1.42, look: [lerp(0.9, 0.3, D), lerp(-0.5, 1, D)], shock: 0.7 * pr(t, wa, 0.2), w: 1.8, open: 0.6 * hit(t, wa, 0.7) }); bird("hornbill", 640, 1096, { t, s: 1.42, f: -1, look: [lerp(-0.7, 0.4, D), lerp(-0.5, 1, D)], shock: 0.7 * pr(t, wa, 0.2), w: 1.9 });
    if (D > 0 && t < wa) [0, 1].forEach((i) => { const u = mod(t * 1.9 + i / 2, 1); line([[480, 1230 + 90 * u], [540, 1290 + 90 * u], [600, 1230 + 90 * u]], `rgba(255,94,91,${Math.sin(u * Math.PI)})`, 26); });
  }

  // ---------- fixed on screen ----------
  function heads(t) {
    const o = (...a) => one(t, ...a);
    if (t > F - 0.33) return o(F - 0.28, 99, "THIS MOSQUITO", 108, C.cream, "LIVES ON FLOOR 21", C.yel, { ss: 88 });
    o(0, Z.nine[0] + 0.12, "THIS MOSQUITO", 108, C.cream, "LIVES ON FLOOR 21", C.yel, { ss: 88, p: 0.25 * hit(t, at("vo01", 5), 0.4) });
    o(Z.nine[0] + 0.3, w("vo02", 7) - 0.03, "SCIENTISTS", 112, C.cream, t < w("vo02", 2) ? null : "WENT LOOKING", C.yel, { ss: 96 }); o(w("vo02", 7), Z.low[0] + 0.1, "IN NINE", 112, C.cream, t < w("vo02", 8) ? null : "HIGH-RISES", C.yel, { ss: 112 });
    o(Z.low[0] + 0.26, w("vo04", 0) - 0.05, "BUSIEST FLOORS?", 104, C.cream, t < w("vo03", 3) ? null : "THE FIRST 3", C.yel, { ss: 112 });
    o(w("vo04", 0), w("vo04", 3) - 0.03, "HIGHER UP", 112, C.cream, t < w("vo04", 2) ? null : "FEWER", C.yel, { ss: 120 }); o(w("vo04", 3), w("vo04", 6) - 0.03, "BUT", 112, C.cream, t < w("vo04", 4) ? null : "NOT ZERO", C.yel, { ss: 120 }); o(w("vo04", 6), Z.top[0] + 0.1, "FLOOR 21", 124, C.yel, t < w("vo04", 9) ? null : "THERE SHE WAS", C.cream, { ss: 92 });
    o(Z.top[0] + 0.28, w("vo05", 4) - 0.02, "IN ONE BUILDING", 100, C.cream); o(w("vo05", 4), Z.tray[0] + 0.1, "THE TOP FLOOR", 108, C.cream, t < w("vo05", 7) ? null : "HAD THE MOST", C.yel, { ss: 100 });
    o(Z.tray[0] + 0.26, w("vo06", 5) - 0.03, "SHE DOESN\u2019T", 108, C.cream, t < w("vo06", 2) ? null : "NEED A SWAMP", C.yel, { ss: 100 }); o(w("vo06", 5), Z.week[0] + 0.1, "A PLANT TRAY", 112, C.yel, t < w("vo06", 8) ? null : "WILL DO", C.cream, { ss: 108 });
    o(Z.week[0] + 0.28, w("vo07", 6) - 0.03, "EGG TO MOSQUITO?", 96, C.cream, t < w("vo07", 3) ? null : "ABOUT A WEEK", C.yel, { ss: 104 }); o(w("vo07", 6), Z.look[0] + 0.1, "TIP IT OUT", 116, C.yel, t < w("vo07", 11) ? null : "EVERY WEEK", C.cream, { ss: 108 });
    o(Z.look[0] + 0.26, w("vo08", 7) - 0.03, "AT THE VIEWING", 104, C.cream, t < w("vo08", 5) ? null : "LOOK DOWN", C.yel, { ss: 116 }); o(w("vo08", 7), at("vo09", 0) - 0.1, "WATER ON", 112, C.cream, t < w("vo08", 11) ? null : "THE BALCONY?", C.yel, { ss: 108 });
  }
  const NOTES = [
    [w("vo02", 6), Z.low[0], ["Study of nine sites in KL, Selangor and Johor, 2020."]],
    [w("vo07", 3), Z.look[0], ["7 to 10 days. Scrub the tray too: eggs stick to the sides."]],
  ];

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  function world(t) {
    const S = [[Z.nine, penthouse, nineScene, 0, 1], [Z.low, nineScene, towerScene, 1, 0], [Z.top, towerScene, topScene, 1, 0], [Z.tray, topScene, trayScene, 0, 1], [Z.week, trayScene, weekScene, 1, 0], [Z.look, weekScene, lookScene, 1, 0], [Z.home, lookScene, (q) => penthouse(q - F), 0, -1]];
    for (const [z, a, b, dx, dy] of S) { if (t < z[0]) return a(t); if (inside(t, z)) return push(() => a(t), () => b(t), pr(t, ...z, E.io), dx, dy); }
    return penthouse(t - F); // time below zero runs into the first frame
  }
