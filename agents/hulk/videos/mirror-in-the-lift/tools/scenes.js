  // ==================== The lift mirror isn't for your hair ====================
  // A goose combs its hair in the lift mirror -> a wheelchair rolls in, no room to turn -> out backwards, blind -> a mirror goes up: the door, the little one, stop -> the bumps -> the voice -> one day you -> check the lift -> back to the hair, loops.
  const F = Q.film, ASK = "vo09";
  const Z = { roll: [at("vo02", 0) - 0.34, 0.45], back: [at("vo03", 0) - 0.32, 0.45], bump: [at("vo05", 0) - 0.32, 0.45], voice: [at("vo06", 0) - 0.32, 0.45], you: [at("vo07", 0) - 0.32, 0.45], check: [at("vo08", 0) - 0.32, 0.45], home: [at("vo09", 0) - 0.34, 0.45] };
  const w = (v, i) => at(v, i) - 0.02;
  const sky = (a, b, y = 800) => { g.fillStyle = a; g.fillRect(-40, -40, W + 80, H + 80); halo(540, y, [1200, 940, 720, 520, 340], [0.12, 0.24, 0.38, 0.54, 0.72].map((q) => mix(a, b, q))); };
  const dash = (p, c, wd, d = [20, 16], o = 0) => { g.save(); g.setLineDash(d); g.lineDashOffset = -o; line(p, c, wd); g.restore(); };
  const ring = (x, y, r, c, wd) => { g.beginPath(); g.arc(x, y, Math.max(r, 0), 0, TAU); g.strokeStyle = c; g.lineWidth = wd; g.stroke(); };
  const star = (x, y, r, k, c = C.yel) => at2(x, y, () => { for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.3; line([[Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5], [Math.cos(a) * r, Math.sin(a) * r]], c, r * 0.16); } }, { s: k });

  // ---------- the cast ----------
  const quiff = (x, y, s, f, o = 0) => at2(x, y, () => at2(26, -206, () => { g.beginPath(); g.moveTo(-26, 12); g.bezierCurveTo(-34, -30, -4, -52, 30, -44); g.bezierCurveTo(56, -38, 58, -14, 40, -6); g.bezierCurveTo(44, -22, 26, -24, 16, -10); g.bezierCurveTo(8, 2, -6, 8, -26, 12); g.closePath(); fill("#8A4DE8"); g.beginPath(); g.moveTo(-14, -2); g.bezierCurveTo(-14, -26, 6, -38, 30, -34); g.strokeStyle = "#B58BFF"; g.lineWidth = 6; g.lineCap = "round"; g.stroke(); }, { r: o }), { sx: s * f, sy: s });
  const comb = (x, y, s, r) => at2(x, y, () => { rect(-12, -46, 13, 92, C.coral, 5); for (let i = 0; i < 8; i++) rect(0, -44 + i * 11.4, 20, 5.5, C.coralL, 2); }, { s, r });
  const shades = (x, y, s, f) => at2(x, y, () => { line([[-16, -104], [10, -102]], "#120A34", 6); rect(4, -115, 36, 28, "#120A34", 10); line([[13, -108], [20, -98]], "rgba(255,255,255,.55)", 4); }, { sx: s * f, sy: s });
  const cane = (x0, y0, x1, y1, wd = 11) => { line([[x0, y0], [x1, y1]], "#FFF", wd); const k = 0.82; line([[lerp(x0, x1, k), lerp(y0, y1, k)], [x1, y1]], C.coral, wd); circ(x1, y1, wd * 0.8, "#FFF"); };
  // a wheelchair with somebody in it. x, y = floor under the big wheel; a = how far the wheel has rolled
  function chair(kind, x, y, s, f, t, a, o = {}) {
    const wh = (cx, cy, r, sp) => { circ(cx, cy, r, C.ink); circ(cx, cy, r - 9, o.wc || "#BDEBFF"); ring(cx, cy, r - 18, C.ink, 3); for (let i = 0; i < sp; i++) { const q = a / r + (i / sp) * TAU; line([[cx, cy], [cx + Math.cos(q) * (r - 9), cy + Math.sin(q) * (r - 9)]], "#5E6AA8", 4); } circ(cx, cy, r * 0.17, C.coral); };
    if (!o.flat) ell(x + 14 * s * f, y + 3, 118 * s, 11 * s, "rgba(20,10,60,.28)"); at2(x, y, () => {
      line([[-58, -150], [-46, -70], [-40, -52]], C.coralS, 13); line([[-58, -150], [-84, -154]], C.ink, 13); line([[-44, -66], [50, -66], [74, -20], [104, -20]], C.coralS, 12); rect(-46, -82, 100, 20, C.coral, 9);
      bird(kind, 6, -66, { t, s: 0.96, f: 1, legs: false, ...o }); line([[-20, -112], [46, -112]], C.coralS, 11); line([[40, -112], [46, -70]], C.coralS, 9);
      wh(-14, -64, 64, 8); wh(76, -20, 20, 4);
    }, { sx: s * f, sy: s, r: o.r || 0 });
  }
  // the same chair from above
  const topChair = (x, y, s, r) => at2(x, y, () => { ell(0, 8, 100, 82, "rgba(20,10,60,.25)"); rect(-76, -86, 118, 22, C.ink, 10); rect(-76, 64, 118, 22, C.ink, 10); rect(-70, -56, 112, 112, C.coral, 16); rect(-88, -58, 20, 116, C.coralS, 8); [-30, 30].forEach((q) => rect(44, q - 16, 52, 32, C.coralS, 8)); ell(-6, 0, 56, 48, C.navy); ell(-24, 0, 30, 30, C.navyL); circ(26, 0, 32, C.navy); poly([[44, -18], [104, 0], [44, 18]], C.yel); ell(38, 0, 22, 12, C.coral); [-1, 1].forEach((q) => { circ(34, q * 24, 9, "#FFF"); circ(37, q * 24, 5, C.ink); }); }, { s, r });
  const key = (x, y, r, s, on) => { circ(x, y + 5, r, "#8E97C8"); circ(x, y, r, on ? C.yel : "#FFF"); ring(x, y, r - 4, on ? C.yelS : "#CFC9EE", 6); if (s) text(s, x, y + r * 0.36, r * 1.05, C.ink); };
  const liftRoom = (m, l, d, fl, ce) => { rect(-40, -40, W + 80, H + 80, ce); poly([[-40, 380], [96, 500], [96, 1690], [-40, 1960]], d); poly([[W + 40, 380], [984, 500], [984, 1690], [W + 40, 1960]], d); rect(96, 500, 888, 1192, m); rect(96, 500, 888, 14, l); [318, 540, 762].forEach((x) => rect(x - 2, 514, 4, 1176, d)); poly([[96, 1690], [984, 1690], [W + 40, 1970], [-40, 1970]], fl); rect(96, 1682, 888, 14, d); };

  // ---------- 1. hair ----------
  function vain(t) { // below zero it is the end of the film
    const no = hit(t, w("vo01", 5), 1.1), hr = w("vo01", 8), c = 0.12 * Math.sin(t * 7), up = t > w("vo01", 5) - 0.05 ? 1 - no * 0.2 : 0; liftRoom("#7C55D8", "#A585F2", "#5A38B0", "#3E2486", "#43278F"); poly([[250, 380], [830, 380], [760, 500], [320, 500]], "rgba(255,240,200,.16)"); glow(540, 520, 420, "#FFE9B8", 0.3);
    const wob = 6 * no * Math.sin(t * 40); at2(540 + wob, 820, () => { rect(-352, -262, 704, 540, "#4A2C9C", 34); rect(-346, -272, 692, 540, C.cream, 34); rect(-326, -252, 652, 500, "#9ADCF7", 20);
      clip(() => box(-326, -252, 652, 500, 20), () => { rect(-326, -252, 652, 500, "#9ADCF7"); poly([[-250, -252], [-120, -252], [-330, 250], [-460, 250]], "rgba(255,255,255,.28)"); poly([[-80, -252], [-40, -252], [-250, 250], [-290, 250]], "rgba(255,255,255,.28)"); poly([[250, -252], [330, -252], [330, 30], [140, 250], [40, 250]], "rgba(255,255,255,.18)");
        const X = 70, Y = 470, s = 2.75; bird("goose", X, Y, { t, s, f: -1, look: [up ? -0.2 : 0.4, up ? -0.9 : -0.3], shock: 0.6 * no, w: 1.9, legs: false }); quiff(X, Y, s, -1, c * 0.5); comb(X + 26 + 60 * Math.sin(t * 3.5), Y - 236 * s + 16 * Math.cos(t * 7), 1.9, 1.2 + 0.3 * Math.sin(t * 3.5)); });
      [-1, 1].forEach((q) => { circ(q * 56, -262, 50, C.creamS); circ(q * 56, -268, 48, C.cream); eye(q * 56, -268, 36, { look: [0.1, 0.8], shock: 0, lid: 0.34 + 0.12 * no, blink: blink(t, 0.4) }, C.creamS); line([[q * 56 - 38, -318 + (q < 0 ? -4 : 16) + (q < 0 ? 0 : 6) * no], [q * 56 + 38, -318 + (q < 0 ? 16 : -4) + (q < 0 ? 6 : 0) * no]], C.ink, 11); });
    });
    rect(130, 1246, 660, 24, "#EFE6FF", 12); rect(130, 1262, 660, 10, "#A9A0D8", 5); [200, 720].forEach((x) => rect(x, 1256, 20, 40, "#A9A0D8", 6));
    rect(828, 1240, 124, 372, "#3E2486", 20); rect(822, 1230, 124, 372, "#DAD4F4", 20); rect(842, 1248, 84, 54, C.ink, 10); text("1", 884, 1290, 42, C.coral); for (let i = 0; i < 8; i++) key(858 + (i % 2) * 52, 1344 + Math.floor(i / 2) * 64, 21, null, i === 3);
    const X = 430, Y = 1812, s = 2.35; bird("goose", X, Y, { t, s, look: [0.5, -1], shock: 0.5 * no, w: -1.25 + c, open: 0.35 * no }); quiff(X, Y, s, 1, c * 0.4); comb(X + 8 + 34 * Math.sin(t * 3.5), Y - 228 * s + 12 * Math.cos(t * 7), 1.7, 0.9 + 0.3 * Math.sin(t * 3.5)); line([[X - 10, Y - 164 * s], [X - 6 + 34 * Math.sin(t * 3.5), Y - 216 * s]], C.goose, 30);
    for (let i = 0; i < 4; i++) { const k = 0.5 + 0.5 * Math.sin(t * 4 + i * 1.7); star([250, 640, 700, 210][i], [1400, 1360, 1540, 1580][i], 26, k * (1 - no), "#FFE08A"); }
  }

  // ---------- 2. in it rolls, and there is no room to turn ----------
  function car(x0, x1, y0, y1, c, l) { rect(x0 - 26, y0 - 26, x1 - x0 + 52, y1 - y0 + 26, "#5E6AA8", 14); rect(x0, y0, x1 - x0, y1 - y0, c); rect(x0, y0, x1 - x0, 26, l); rect(x0 - 28, y0 + 26, 34, y1 - y0 - 26, c); rect(x0 + 60, y0 + 6, x1 - x0 - 120, 12, "#FFF", 6); line([[(x0 + x1) / 2, y0 - 26], [(x0 + x1) / 2, Math.min(y0 - 30, 500)]], "#8E97C8", 10); }
  function rollScene(t) {
    const A = "vo02", go = w(A, 1) - 0.25, nr = w(A, 10), tn = w(A, 13), x = lerp(-140, 640, pr(t, go, w(A, 4) + 0.25 - go, E.io)), k = pr(t, nr, 0.35, E.back), tr = t > tn ? 1 : 0, R = tr * 0.13 * Math.sin((t - tn) * 15), J = Math.abs(Math.sin((t - tn) * 15));
    sky("#0E7C8E", "#A7F0DC", 780); rect(-40, GY, W + 80, 60, "#0A5566"); rect(-40, GY, W + 80, 12, "#5CD3C4"); at2(170, GY, () => { tree(0, 0, 2.4); rect(-34, -46, 68, 48, C.coral, 10); }); rect(56, 640, 150, 90, C.cream, 12); text("\u2192", 131, 706, 76, C.ink); car(470, 880, 560, GY, "#FFE9B8", "#FFD27A");
    rect(828, 760, 34, 90, "#CFC9EE", 6); [780, 806, 832].forEach((y) => circ(845, y, 7, C.coral)); const ix = x + 9 * Math.sin(t * 3.4); chair("hornbill", ix, GY, 1.28, 1, t, ix, { look: [0.8, tr ? -0.3 : 0], shock: 0.7 * tr, open: 0.6 * tr, r: R, w: 1.5 }); if (tr) { star(476, 800, 56, 0.6 + 0.6 * J); star(872, 860, 56, 1.2 - 0.6 * J); }
    // from above
    rect(-40, 1236, W + 80, H, "#143E78"); for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2) rect(-20 + i * 140, 1236 + j * 140, 140, 140, "#184887"); const cx = 610, cy = 1560, hw = 176; rect(cx - hw - 28, cy - hw - 28, hw * 2 + 56, hw * 2 + 56, "#5E6AA8", 18); rect(cx - hw, cy - hw, hw * 2, hw * 2, "#FFE9B8", 4); rect(cx - hw - 30, cy - 124, 34, 248, "#FFE9B8");
    if (k > 0) { g.save(); g.globalAlpha *= 0.3 * clamp(k); circ(cx, cy, 262 * k, C.coral); g.restore(); g.save(); g.setLineDash([26, 18]); g.lineDashOffset = -t * 60; ring(cx, cy, 262 * k, C.coral, 12); g.restore(); }
    topChair(lerp(-160, cx - 6, pr(t, go, w(A, 4) + 0.25 - go, E.io)) + 9 * Math.sin(t * 3.4), cy, 1.28, tr * 0.42 * Math.sin((t - tn) * 7.5)); if (tr) { const q = Math.sin((t - tn) * 7.5); if (Math.abs(q) > 0.7) { star(cx + 160, cy + q * 150, 58, 1); star(cx - 150, cy - q * 150, 58, 1); } } if (t > w(A, 12)) tag("NEEDS THIS MUCH ROOM", 610, 1862, 46, C.coral, "#FFF", { s: pr(t, w(A, 12), 0.3, E.back) }); at2(140, 1312, () => { text("FROM", 0, 0, 44, "#BDEBFF"); text("ABOVE", 0, 48, 44, "#BDEBFF"); });
  }

  // ---------- 3 and 4. backwards, first without a mirror and then with one ----------
  function backScene(t) {
    const A = "vo03", B = "vo04", bk = w(A, 5), wh = w(A, 7), mi = w(B, 3), M = pr(t, mi, 0.4, E.back), m = clamp(M), lk = w(B, 4), dr = w(B, 5), li = w(B, 8), st = w(B, 12), S = t > st ? 1 : 0;
    const x = (t < w(B, 12) ? 8 * Math.sin(t * 3.2) : 0) + keys(t, [[0, 770], [bk - 0.1, 716, 0.7], [wh, 690, 0.8], [dr, 600, 0.9], [st - 0.12, 574, 0.2]]), kx = lerp(-60, 214, pr(t, wh - 0.1, 0.9, E.out)), sh = 7 * hit(t, st, 0.4) * Math.sin(t * 70);
    sky(mix("#3C4270", "#1C6FD0", m), mix("#7D86B8", "#C9F2FF", m), 780); rect(-40, GY, W + 80, 60, "#2B2F73"); rect(-40, GY, W + 80, 12, mix("#8E97C8", "#7FD8FF", m)); car(430, 960, 540, GY, mix("#C9C6DE", "#FFF1D6", m), mix("#A9A5C8", "#FFD27A", m));
    // the little one, with a balloon
    const by = 640 + 12 * Math.sin(t * 2.2); line([[kx + 34, GY - 78], [kx + 46, by + 60]], C.cream, 4); ell(kx + 46, by, 46, 56, C.coral); ell(kx + 32, by - 18, 12, 18, C.coralL, 0.4); bird("king", kx, GY, { t, s: 0.95, look: [0.8, S ? -0.2 : -0.7], shock: S ? 0.9 : 0, w: S ? -0.6 : 1.2, open: S ? 0.7 : 0 });
    if (m > 0) { rect(926, 660, 30, 196 * M, C.cream, 8); rect(930, 668, 14, 180 * M, "#7FD8FF", 6); star(924, 700, 44, (1 - m) + 0.5 + 0.3 * Math.sin(t * 6)); }
    chair("hornbill", x + sh, GY, 1.32, 1, t, x, { look: [t > lk ? 0.9 : t > wh ? -0.9 : 0.6, t > lk ? -0.1 : t > wh ? -0.3 : 0], shock: S ? 0.8 : t > wh && t < mi ? 0.45 : 0, open: S ? 0.9 : 0.1, w: 1.5 }); if (t > wh && t < mi) { const q = pr(t, wh, 0.3, E.back); [0, 1].forEach((i) => text("?", x + 100 + i * 60, 668 - i * 34 + 8 * Math.sin(t * 5 + i), 92, C.yel, { sh: C.ink })); void q; }
    // how the look travels
    if (t > lk) { const e = [x + 176, GY - 246], p = [930, 748], d = [kx + 40, GY - 116], q = pr(t, lk, 0.25, E.out), r = pr(t, dr - 0.05, 0.4, E.out); dash([e, [lerp(e[0], p[0], q), lerp(e[1], p[1], q)]], C.yel, 9, [22, 14], t * 120); if (r > 0) dash([p, [lerp(p[0], d[0], r), lerp(p[1], d[1], r)]], C.yel, 9, [22, 14], t * 120); }
    if (S) { const q = pr(t, st, 0.2, E.out); [-1, 1].forEach((i) => star(x - 20 + i * 96, GY - 12, 40, q * (1 - pr(t, st + 0.35, 0.3)), C.cream)); }
    // what you see
    rect(56, 1246, 968, 640, "rgba(20,10,60,.4)", 40); rect(56, 1236, 968, 640, C.ink, 40); clip(() => box(76, 1256, 928, 600, 26), () => {
      rect(76, 1256, 928, 600, "#B9B5D0"); [76, 386, 696].forEach((X) => { rect(X + 306, 1256, 4, 600, "#9C97BA"); }); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const X = 100 + i * 296, Y = 1290 + j * 530; circ(X, Y, 11, "#8580A6"); line([[X - 6, Y - 6], [X + 6, Y + 6]], "#6A658C", 4); } if (m < 1) at2(540 + 5 * Math.sin(t * 2.6), 1560, () => { text(t > wh ? "?" : "JUST A WALL", 0, t > wh ? 60 : 24, t > wh ? 220 : 84, "#8580A6"); }, { s: 1 + 0.05 * Math.sin(t * 5) });
      if (m > 0) at2(540, 1556, () => clip(() => box(-440, -276, 880, 552, 30), () => { rect(-440, -276, 880, 552, "#FFE9B8"); // the doorway, seen in the mirror
        rect(-250, -210, 420, 500, "#1C6FD0"); halo(-40, 40, [230, 150], ["#3E8FE6", "#7FC4FF"]); rect(-250, 190, 420, 100, "#2B2F73"); rect(-286, -240, 40, 540, "#5E6AA8", 6); rect(168, -240, 40, 540, "#5E6AA8", 6); rect(-286, -254, 494, 46, "#5E6AA8", 8);
        const z = lerp(0.9, 1.5, pr(t, dr, 1.3, E.io)), kX = lerp(-330, -90, pr(t, wh - 0.1, 0.9, E.out)); line([[kX - 40, 214 - 90 * z], [kX - 52, -70]], C.cream, 5); ell(kX - 52, -110, 44, 54, C.coral); bird("king", kX, 236, { t, s: 1.35 * z, f: -1, look: [0.3, -0.2], shock: S ? 0.9 : 0, w: S ? -0.6 : 0.6 + 0.5 * Math.sin(t * 9), open: S ? 0.7 : 0.2 });
        if (t > dr && t < li) { const q = pr(t, dr, 0.3, E.back); g.strokeStyle = C.yel; g.lineWidth = 16; box(-292 - 12 * (1 - q), -258 - 12 * (1 - q), 506, 560, 14); g.stroke(); } if (t > li) { const q = pr(t, li, 0.3, E.back); ring(kX - 4, 128, 176 * q, C.yel, 16); }
        bird("hornbill", 330, 470, { t, s: 2.5, f: -1, legs: false, look: [t > dr ? 0.7 : 0.2, -0.2], shock: S ? 0.7 : 0, open: S ? 0.9 : 0.1 }); poly([[-440, -276], [-330, -276], [-440, 20]], "rgba(255,255,255,.4)"); }), { s: 0.7 + 0.3 * M }); g.strokeStyle = C.cream; g.lineWidth = 20 * m; if (m > 0) { const z = 0.7 + 0.3 * M; box(540 - 440 * z, 1556 - 276 * z, 880 * z, 552 * z, 30); g.stroke(); }
    }); tag("WHAT YOU SEE", 250, 1236, 40, C.coral, "#FFF");
  }

  // ---------- 5. the bumps ----------
  function bumpScene(t) {
    const A = "vo05", bp = w(A, 6), rd = w(A, 11), sw = clamp((t - rd) / (w(A, 17) + 0.05 - rd)), fx = lerp(520, 930, E.io(sw)); sky("#2A2F9E", "#8FA2FF", 780);
    rect(70, 546, 940, 512, "#1E2157", 40); rect(70, 530, 940, 512, "#DAD4F4", 40); rect(70, 530, 940, 14, "#FFF", 7); [[108, 568], [972, 568], [108, 1004], [972, 1004]].forEach(([x, y]) => { circ(x, y, 12, "#A9A0D8"); line([[x - 6, y - 6], [x + 6, y + 6]], "#7F76B4", 4); });
    const on = t > w(A, 9) ? 1 : 0; circ(310, 800, 178, "#A9A0D8"); circ(310, 786, 178, on ? C.yel : "#FFF"); ring(310, 786, 156 + 6 * Math.sin(t * 6), on ? C.yelS : "#CFC9EE", 14); text("8", 310, 880, 260, C.ink, { sh: "rgba(27,17,71,.2)", d: 10 });
    // 8 in braille: number sign (dots 3 4 5 6), then h (dots 1 2 5)
    [[590, [3, 4, 5, 6]], [812, [1, 2, 5]]].forEach(([x0, up], c) => { for (let d = 1; d <= 6; d++) { const X = x0 + (d > 3 ? 96 : 0), Y = 676 + ((d - 1) % 3) * 112, big = up.includes(d); if (!big) { circ(X, Y, 9, "#BDB4E2"); continue; } const p = pr(t, bp + 0.05 * d + c * 0.12, 0.35, E.back), near = sw > 0 && sw < 1 ? Math.exp(-(((X - fx + 40) / 70) ** 2)) : 0, wb = near * 7 * Math.sin(t * 50 + d); at2(X + wb, Y + 4 * Math.sin(t * 6 + d + c), () => { circ(0, 9, 42, "rgba(60,40,140,.35)"); circ(0, 0, 42, C.coralS); circ(0, -5, 41, C.coral); ell(-14, -24, 12, 7, C.coralL, -0.5); [-1, 1].forEach((q) => eye(q * 14, -4, 12.5, { look: [clamp((fx - X) / 200, -1, 1), 0.2], shock: 0, lid: 0, blink: near > 0.4 ? 0.8 : blink(t, d * 0.4 + c) }, C.coral)); g.beginPath(); g.arc(0, 11, 9, 0.2, Math.PI - 0.2); g.strokeStyle = C.ink; g.lineWidth = 4; g.lineCap = "round"; g.stroke(); }, { sx: (0.4 + 0.6 * p) * (1 + 0.14 * near), sy: (0.4 + 0.6 * p) * (1 - 0.18 * near) }); } });
    if (t > rd - 0.35) { const q = pr(t, rd - 0.35, 0.35, E.out), Y = lerp(1300, 812 + 60 * Math.sin(t * 9), q); at2(fx + 30, Y, () => { ell(20, 190, 96, 230, "#146E9E", -0.12); ell(8, 180, 82, 218, "#1B8CC4", -0.12); ell(-14, 40, 46, 70, "#35B7E8", -0.12); }); }
    // the reader
    rect(-40, 1420, W + 80, H, "#1E2157"); rect(-40, 1420, W + 80, 12, "#474DA3"); rect(716, 1246, 300, 620, "#14163F", 26); rect(706, 1236, 300, 620, "#DAD4F4", 26); for (let i = 0; i < 8; i++) { const X = 784 + (i % 2) * 144, Y = 1328 + Math.floor(i / 2) * 146, on2 = i === 7 && on; key(X, Y, 46, String(i + 1), on2); [[-14, 0], [0, 0], [14, 0]].forEach(([a]) => circ(X + a, Y + 64, 5, C.coral)); }
    const X = 330, Y = 1848; bird("king", X, Y, { t, s: 2.9, look: [0.6, 0], w: 1.9, open: sw > 0.9 ? 0.5 : 0, blink: 0, sq: 0.02 * Math.sin(t * 5) }); shades(X, Y, 2.9, 1); at2(X + 20, Y - 196, () => { ell(272, 0, 306, 52, "#146E9E"); ell(268, -8, 292, 42, "#1B8CC4"); circ(546, -6, 34, "#35B7E8"); }, { r: lerp(0.5, 0.2, pr(t, w(A, 8), 0.5, E.out)) }); if (t > w(A, 16)) tag("EIGHT!", 330, 1296, 74, C.yel, C.ink, { s: pr(t, w(A, 16), 0.3, E.back) });
  }

  // ---------- 6. the voice ----------
  function voiceScene(t) {
    const A = "vo06", ca = w(A, 1), op = pr(t, w(A, 5) - 0.1, 0.8, E.io), out = pr(t, w(A, 8), 1.6, E.io), sp = t > ca && t < w(A, 5) + 0.35 ? Math.abs(Math.sin(t * 13)) : 0; rect(-40, -40, W + 80, H + 80, "#B8375C"); rect(-40, 500, W + 80, 1300, "#E8576B"); [90, 990].forEach((x) => rect(x - 3, 500, 6, 1240, "#C9415F")); rect(-40, 1740, W + 80, 220, "#7A1F48"); rect(-40, 1740, W + 80, 14, "#A3325F");
    // number display and loudspeaker
    rect(180, 534, 250, 170, "#7A1F48", 24); rect(180, 524, 250, 170, C.ink, 24); g.save(); g.globalAlpha *= 0.9; [[-9, 0], [9, 4], [0, -7]].forEach(([a, b], i) => { g.globalAlpha = 0.45; text(i === 2 ? "8" : ["6", "3"][i], 305 + a * 1.6, 662 + b, 150, C.coral); }); g.restore(); at2(720, 614, () => { rect(-180, -80, 360, 170, "#7A1F48", 34); rect(-180, -92, 360, 170, C.cream, 34); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) circ(-146 + i * 16, -34 + j * 24 + 6, 5, C.creamS); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) circ(82 + i * 16, -34 + j * 24 + 6, 5, C.creamS); [-1, 1].forEach((q) => eye(q * 30, -40, 22, { look: [-0.4, 0.8], shock: 0, lid: 0, blink: blink(t, 0) }, C.creamS)); ell(0, 26, 36, 8 + 24 * sp, C.ink); ell(0, 32 + 12 * sp, 20, 10 * sp, C.coral); }, { r: 0.03 * sp * Math.sin(t * 40) });
    // the doors
    rect(170, 770, 740, 976, "#7A1F48", 16); clip(() => { g.beginPath(); g.rect(196, 796, 688, 944); }, () => { rect(196, 796, 688, 944, "#FFD98A"); halo(540, 1300, [430, 300, 190], ["#FFE3A6", "#FFEDC4", "#FFF6DE"]); rect(196, 1600, 688, 140, "#C97A45"); rect(196, 1600, 688, 12, "#E59A60"); rect(640, 1226, 190, 376, "#A9572A", 10); rect(656, 1242, 158, 360, "#C97A45", 8); circ(790, 1430, 12, C.yel); text("8-1", 735, 1330, 60, C.cream); tree(300, 1602, 3.4); rect(262, 1540, 76, 64, C.coral, 10); const o = 344 * op; rect(196 - o, 796, 344, 944, "#CFC9EE"); rect(540 + o, 796, 344, 944, "#CFC9EE"); rect(526 - o, 796, 14, 944, "#A9A0D8"); rect(540 + o, 796, 14, 944, "#A9A0D8"); });
    // sound
    for (let i = 0; i < 3; i++) { const u = mod(t * 1.3 + i / 3, 1); if (sp > 0 || (t > ca && t < w(A, 5) + 0.6)) { g.save(); g.globalAlpha *= 1 - u; g.beginPath(); g.arc(720, 640, 90 + 250 * u, 0.9, 2.5); g.strokeStyle = C.yel; g.lineWidth = 13; g.lineCap = "round"; g.stroke(); g.restore(); } } if (t > w(A, 3) - 0.1) at2(400, 940, () => { poly([[180, -40], [250, -120], [90, -60]], "#FFF"); rect(-216, -74, 452, 136, "#FFF", 40); text("EIGHTH FLOOR", 10, 18, 54, C.ink); }, { s: pr(t, w(A, 3) - 0.1, 0.3, E.back) * (1 - pr(t, w(A, 9), 0.25, E.in)) });
    const X = lerp(300, 560, out), Y = lerp(1868, 1700, out), s = lerp(2.9, 1.9, out), st2 = out > 0 && out < 1 ? 12 * Math.abs(Math.sin(t * 12)) : 0; cane(X + 60 * s, Y - 76 * s - st2, X + (132 + 20 * Math.sin(t * 6)) * s, Y - 4); bird("king", X, Y - st2, { t, s, look: [0.4, -0.4], w: 0.15, open: 0.15, blink: 0, legs: true }); shades(X, Y - st2, s, 1); if (out > 0.95) star(X + 40, Y - 170 * s, 40, pr(t, w(A, 8) + 1.5, 0.3, E.back));
  }

  // ---------- 7. one day, you ----------
  const pram = (x, y, s, t) => at2(x, y, () => { ell(0, 2, 84, 8, "rgba(20,10,60,.28)"); line([[-50, -58], [-110, -118]], C.ink, 9); [-42, 42].forEach((q) => { circ(q, -20, 22, C.ink); circ(q, -20, 10, "#CFC9EE"); }); g.beginPath(); g.moveTo(-72, -92); g.quadraticCurveTo(-66, -34, 0, -34); g.quadraticCurveTo(66, -34, 72, -92); g.closePath(); fill("#8A4DE8"); circ(-6, -104, 24, C.goose); eye(-10, -108, 8, { look: [-0.5, -0.4], shock: 0, lid: 0, blink: blink(t, 1.1) }, C.gooseS); poly([[-26, -104], [-46, -98], [-27, -94]], C.bill); g.beginPath(); g.moveTo(8, -92); g.lineTo(8, -156); g.quadraticCurveTo(72, -154, 74, -92); g.closePath(); fill("#6430BC"); rect(-76, -98, 152, 13, "#B58BFF", 6); }, { s });
  const sack = (x, y, s, r = 0) => at2(x, y, () => { ell(0, 2, 56, 8, "rgba(20,10,60,.25)"); g.beginPath(); g.moveTo(-46, 0); g.quadraticCurveTo(-62, -60, -34, -112); g.lineTo(34, -112); g.quadraticCurveTo(62, -60, 46, 0); g.closePath(); fill(C.cream); poly([[-34, -112], [-50, -136], [50, -136], [34, -112]], C.creamS); rect(-40, -118, 80, 10, C.coral, 4); rect(-42, -78, 84, 44, C.mintS, 8); text("RICE", 0, -44, 32, "#FFF"); }, { s, r });
  function youScene(t) {
    const A = "vo07", pm = w(A, 8), lg = w(A, 10), rc = w(A, 13); rect(-40, -40, W + 80, H + 80, "#0F6B5C"); halo(540, 800, [1100, 800, 540], ["#127766", "#168472", "#1B9480"]);
    const shaft = (x) => { rect(x - 158, 500, 316, 1460, "#0A3F3E", 8); rect(x - 150, 500, 10, 1460, "#1D7F74"); rect(x + 140, 500, 10, 1460, "#1D7F74"); };
    const cab2 = (x, y, c, l, fn) => { line([[x, 480], [x, y - 430]], "#8E97C8", 9); rect(x - 142, y - 436, 284, 452, "#5E6AA8", 18); rect(x - 126, y - 420, 252, 420, c, 8); rect(x - 126, y - 420, 252, 24, l, 6); rect(x - 70, y - 414, 140, 10, "#FFF", 5); clip(() => box(x - 126, y - 420, 252, 420, 8), fn); rect(x - 126, y - 10, 252, 12, "#5E6AA8"); };
    g.save(); g.beginPath(); g.rect(0, 500, W, H); g.clip(); [190, 540, 890].forEach(shaft); const u = 0.35 * Math.sin(t * 3), drop = (a) => pr(t, a - 0.18, 0.5, E.back);
    // already riding
    cab2(190, 1846 + 8 * Math.sin(t * 1.6), "#8FD8FF", "#C9F2FF", () => chair("hornbill", 176, 1838 + 8 * Math.sin(t * 1.6), 0.92, 1, t, 0, { look: [0.7, -0.6], w: 0.5 + u, open: 0.2 })); cab2(890, 1846 + 8 * Math.sin(t * 1.6 + 2), "#FFC2B0", "#FFE0D6", () => { const y = 1838 + 8 * Math.sin(t * 1.6 + 2); bird("king", 850, y, { t, s: 1.6, look: [0.4, -0.3], w: 1.6, blink: 0 }); shades(850, y, 1.6, 1); cane(930, y - 130, 996, y - 4, 9); });
    const y1 = lerp(480, 1010, drop(pm)), y3 = lerp(480, 1010, drop(rc)), y2 = lerp(2460, 1846, drop(lg));
    cab2(190, y1, "#FFD98A", "#FFF0C4", () => { bird("goose", 138, y1 - 8, { t, s: 1.2, look: [0.6, 0.5], w: 0.35 }); quiff(138, y1 - 8, 1.2, 1); pram(238, y1 - 6, 0.98, t); });
    cab2(540, y2, "#D9C6FF", "#F0E6FF", () => { const Y = y2 - 8, X = 510; line([[X + 106, Y - 196], [X + 92, Y]], "#CFA06A", 12); line([[X + 76, Y - 196], [X + 126, Y - 196]], "#A9572A", 16); bird("goose", X, Y, { t, s: 1.42, look: [0.5, 0.3], w: 0.4, lid: 0.25 }); quiff(X, Y, 1.42, 1); rect(X + 2, Y - 58, 42, 58, C.mint, 10); rect(X + 2, Y - 22, 66, 24, C.mint, 10); line([[X + 8, Y - 46], [X + 40, Y - 38]], "#FFF", 6); line([[X + 8, Y - 30], [X + 40, Y - 22]], "#FFF", 6); circ(X + 62, Y - 10, 7, C.bill); });
    cab2(890, y3, "#B7F0D4", "#DCFBEA", () => { bird("goose", 868, y3 - 8, { t, s: 1.2, look: [0.3, 0.6], w: 0.6, shock: 0.3, open: 0.3 }); quiff(868, y3 - 8, 1.2, 1); sack(806, y3 - 4, 0.92, -0.06); sack(970, y3 - 4, 0.92, 0.06); });
    const yk = pr(t, w(A, 1), 0.35, E.back), hop = hit(t, pm, 0.4) + hit(t, lg, 0.4) + hit(t, rc, 0.4); at2(540, 780, () => { rect(-126, -126, 252, 268, "#052B2B", 34); rect(-126, -136, 252, 268, C.cream, 34); text(t > w(A, 7) ? "YOU" : "WHO?", 0, t > w(A, 7) ? 34 : 28, t > w(A, 7) ? 92 : 74, C.coral, { sh: C.creamS }); poly([[-34, -72], [34, -72], [0, -114]], C.mintS); poly([[-34, 74], [34, 74], [0, 114]], C.yelS); }, { s: yk * (1 + 0.1 * hop), r: 0.04 * Math.sin(t * 5) }); g.restore();
  }

  // ---------- 8. at the viewing ----------
  function checkScene(t) {
    const A = "vo08", fg = w(A, 5), ck = w(A, 8), T = [w(A, 12), w(A, 13), w(A, 15)], k = (i) => pr(t, T[i], 0.3, E.back); sky("#7A2F8E", "#FFB1C8", 780); rect(-40, GY, W + 80, H, "#4A1A5E"); rect(-40, GY, W + 80, 14, "#C98AD6");
    // the lift, open
    rect(196, 540, 520, 474, "#3A1450", 16); rect(196, 530, 520, 480, "#5E6AA8", 16); rect(228, 562, 456, 448, "#FFE9B8"); poly([[228, 1010], [684, 1010], [640, 950], [272, 950]], "#E0B878"); rect(272, 562, 368, 388, "#FFF1D6"); rect(322, 640, 268, 210, C.cream, 12); rect(322, 640, 268, 210, "#A9A0D8", 12); rect(332, 650, 248, 190, "#9ADCF7", 8); poly([[372, 650], [430, 650], [370, 840], [332, 840], [332, 780]], "rgba(255,255,255,.4)"); [-1, 1].forEach((q) => { circ(456 + q * 26, 644, 25, C.creamS); circ(456 + q * 26, 641, 24, C.cream); eye(456 + q * 26, 641, 18, { look: [0.5, 0.8], shock: 0, lid: 0, blink: blink(t, 0.5) }, C.creamS); }); rect(290, 872, 332, 14, "#A9A0D8", 7);
    rect(400, 566, 112, 34, C.ink, 10); if (t > T[2]) for (let i = 0; i < 3; i++) { const u = mod(t * 1.6 + i / 3, 1); g.save(); g.globalAlpha *= 1 - u; g.beginPath(); g.arc(456, 590, 30 + 90 * u, 0.5, 2.64); g.strokeStyle = C.yel; g.lineWidth = 9; g.stroke(); g.restore(); }
    rect(764, 700, 170, 310, "#3A1450", 18); rect(758, 690, 170, 310, "#DAD4F4", 18); [0, 1, 2].forEach((i) => { key(812, 750 + i * 92, 32, String(8 - i), i === 0 && t > T[1]); [0, 1].forEach((a) => [0, 1, 2].forEach((b) => (a + b + i) % 3 && circ(872 + a * 20, 732 + i * 92 + b * 18, 7, C.coral))); });
    [[456, 746], [900, 700], [560, 580]].forEach(([x, y], i) => t > T[i] && tick(x, y, 44, k(i)));
    // the goose and the list
    const X = 236, Y = 1846, f = 1; bird("goose", X, Y, { t, s: 2.35, look: [t > ck ? 0.7 : 0.4, t > ck ? -0.8 : 0.2], w: t < fg ? -1.25 + 0.12 * Math.sin(t * 7) : 0.2, open: t > ck ? 0.4 * Math.abs(Math.sin(t * 9)) : 0 }); quiff(X, Y, 2.35, f); const q = clamp((t - fg) / 0.7), cX = X + 8 - 300 * q, cY = Y - 228 * 2.35 - 520 * q + 900 * q * q; if (q < 1) { comb(cX, cY, 1.7, 0.9 - 9 * q); if (t < fg) line([[X - 10, Y - 164 * 2.35], [X - 6, Y - 216 * 2.35]], C.goose, 30); }
    at2(752, 1560, () => { rect(-250, -292, 520, 600, "rgba(20,5,50,.4)", 30); rect(-260, -304, 520, 600, "#A9572A", 30); rect(-232, -268, 464, 536, C.cream, 14); rect(-80, -326, 160, 60, "#8E97C8", 14); [["MIRROR", 0], ["BUMPS", 1], ["VOICE", 2]].forEach(([s, i]) => { const y = -170 + i * 170; rect(-200, y - 46, 92, 92, "#FFF", 16); g.strokeStyle = C.creamS; g.lineWidth = 8; box(-200, y - 46, 92, 92, 16); g.stroke(); text(s, -78, y + 24, 68, C.ink, { al: "left" }); if (t > T[i]) tick(-154, y, 52, k(i)); }); }, { r: 0.02 + 0.01 * Math.sin(t * 2) });
  }

  // ---------- fixed on screen ----------
  function heads(t) {
    const o = (...a) => one(t, ...a);
    if (t > F - 0.33) return o(F - 0.28, 99, "NOT FOR", 116, C.cream, "YOUR HAIR", C.yel, { ss: 124 });
    o(0, Z.roll[0] + 0.12, "NOT FOR", 116, C.cream, "YOUR HAIR", C.yel, { ss: 124, p: 0.25 * hit(t, at("vo01", 5), 0.4) });
    o(Z.roll[0] + 0.28, w("vo02", 6) - 0.03, "A WHEELCHAIR", 108, C.cream, t < w("vo02", 3) ? null : "ROLLS IN", C.yel, { ss: 120 }); o(w("vo02", 6), Z.back[0] + 0.1, "NO ROOM", 116, C.cream, t < w("vo02", 13) ? null : "TO TURN", C.yel, { ss: 124 });
    o(Z.back[0] + 0.26, w("vo03", 7) - 0.03, "THE ONLY WAY OUT", 88, C.cream, t < w("vo03", 6) ? null : "BACKWARDS", C.yel, { ss: 116 }); o(w("vo03", 7), w("vo04", 0) - 0.05, "WHO\u2019S", 116, C.cream, t < w("vo03", 12) ? null : "BEHIND YOU?", C.yel, { ss: 112 });
    o(w("vo04", 0), w("vo04", 12) - 0.03, "NOW ADD", 116, C.cream, t < w("vo04", 3) ? null : "A MIRROR", C.yel, { ss: 124 }); o(w("vo04", 12), Z.bump[0] + 0.1, "STOP!", 150, C.yel);
    o(Z.bump[0] + 0.26, w("vo05", 11) - 0.03, "WHY THE", 116, C.cream, t < w("vo05", 7) ? null : "BUMPS?", C.yel, { ss: 124 }); o(w("vo05", 11), Z.voice[0] + 0.1, "READ WITH", 112, C.cream, t < w("vo05", 16) ? null : "A FINGER", C.yel, { ss: 120 });
    o(Z.voice[0] + 0.26, w("vo06", 6) - 0.03, "WHY THE", 116, C.cream, t < w("vo06", 1) ? null : "VOICE?", C.yel, { ss: 124 }); o(w("vo06", 6), Z.you[0] + 0.1, "CAN\u2019T SEE", 116, C.cream, t < w("vo06", 12) ? null : "THE NUMBER", C.yel, { ss: 112 });
    o(Z.you[0] + 0.28, Z.check[0] + 0.1, "ONE DAY", 116, C.cream, t < w("vo07", 5) ? null : "IT COULD BE YOU", C.yel, { ss: 92 });
    o(Z.check[0] + 0.26, w("vo08", 8) - 0.03, "FORGET", 116, C.cream, t < w("vo08", 6) ? null : "YOUR HAIR", C.yel, { ss: 124 }); o(w("vo08", 8), at("vo09", 0) - 0.1, "CHECK", 116, C.cream, "THE LIFT", C.yel, { ss: 124 });
  }
  const NOTES = [];

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  function world(t) {
    const S = [[Z.roll, vain, rollScene, 1, 0], [Z.back, rollScene, backScene, 1, 0], [Z.bump, backScene, bumpScene, 0, 1], [Z.voice, bumpScene, voiceScene, 1, 0], [Z.you, voiceScene, youScene, 0, -1], [Z.check, youScene, checkScene, 1, 0], [Z.home, checkScene, (q) => vain(q - F), 0, 1]];
    for (const [z, a, b, dx, dy] of S) { if (t < z[0]) return a(t); if (inside(t, z)) return push(() => a(t), () => b(t), pr(t, ...z, E.io), dx, dy); }
    return vain(t - F); // time below zero runs into the first frame
  }
