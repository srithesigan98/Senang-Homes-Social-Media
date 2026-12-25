
  // ==================== You bought floor 20 for the quiet ====================
  // A motorbike on the sofa, twenty floors up -> sound skips the lift and flies -> down low walls and trees block it, up high nothing does -> two towers, loudest on the third and the sixth -> higher up: many roads, far away -> less vroom, more hum -> trust your ears -> six in the evening, one minute -> back on the sofa, loops.
  const F = Q.film, ASK = "vo09";
  const Z = { fly: [at("vo02", 0) - 0.34, 0.45], low: [at("vo03", 0) - 0.32, 0.45], study: [at("vo04", 0) - 0.32, 0.45], far: [at("vo05", 0) - 0.32, 0.45], mix: [at("vo06", 0) - 0.32, 0.45], ears: [at("vo07", 0) - 0.32, 0.45], six: [at("vo08", 0) - 0.32, 0.45], home: [at("vo09", 0) - 0.34, 0.45] };
  const w = (v, i) => at(v, i) - 0.02;
  const sky = (a, b, y = 800) => { g.fillStyle = a; g.fillRect(-40, -40, W + 80, H + 80); halo(540, y, [1200, 940, 720, 520, 340], [0.12, 0.24, 0.38, 0.54, 0.72].map((q) => mix(a, b, q))); };
  const room = (x, y, a, b, c, fn) => { rect(x, y, a, b, c, 8); clip(() => box(x, y, a, b, 8), fn); };

  // ---------- the cast ----------
  // a sound: vroom is spiky and red, hum is round and blue
  function snd(kind, x, y, s, t, o = {}) {
    const v = kind === "vroom", [m, d] = v ? [C.coral, C.coralS] : ["#7C8CFF", "#4F5CD6"], seed = o.seed || 0; at2(x, y, () => {
      if (o.wings) [-1, 1].forEach((q) => at2(q * 52, -14, () => ell(q * 34, 0, 38, 17, "rgba(255,255,255,.92)", 0.1 * q), { r: q * (-0.45 + 0.6 * Math.sin(t * 26 + seed)) }));
      const shape = (R, c, oy) => { g.beginPath(); const n = v ? 13 : 40; for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2)) * TAU, r = v ? R * (i % 2 ? 0.8 : 1.08 + 0.1 * Math.sin(t * 30 + i * 2.1 + seed)) : R * (0.96 + 0.05 * 0.4 * Math.sin(a * 9 + t * 5 + seed)); const X = Math.cos(a) * r, Y = oy + Math.sin(a) * r; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.closePath(); fill(c); }; shape(62, d, 7); shape(62, m, 0);
      [-1, 1].forEach((q) => eye(q * 21, -12, 18, { look: o.look || [0, 0], shock: o.shock || 0, lid: o.lid == null ? (v ? 0 : 0.35) : o.lid, blink: blink(t, seed) }, m)); const op = o.open == null ? (v ? 0.75 + 0.25 * Math.sin(t * 24 + seed) : 0) : o.open; if (op > 0.05) ell(0, 24, 17, 5 + 13 * op, C.ink); else { g.beginPath(); g.moveTo(-14, 22); g.quadraticCurveTo(0, 22 + 12 * (o.mood == null ? 1 : o.mood), 14, 22); g.strokeStyle = C.ink; g.lineWidth = 5; g.lineCap = "round"; g.stroke(); }
    }, { s, r: (o.r || 0) + (v ? 0.05 * Math.sin(t * 40 + seed) : 0.06 * Math.sin(t * 2 + seed)), a: o.a == null ? 1 : o.a });
  }
  const arcs = (x, y, r0, n, gap, a0, a1, c, wd, t, sp = 1.6) => { for (let i = 0; i < n; i++) { const u = mod(t * sp + i, n) / n; g.beginPath(); g.arc(x, y, r0 + u * n * gap, a0, a1); g.globalAlpha *= 1; g.strokeStyle = c; g.lineWidth = wd * (1 - u * 0.6); g.lineCap = "round"; g.save(); g.globalAlpha *= Math.sin(Math.PI * Math.min(1, u * 1.05)); g.stroke(); g.restore(); } };
  // a small motorbike with a face, facing right. x, y = where the wheels stand
  function bike(x, y, s, t, o = {}) { const rev = o.rev || 0; at2(x, y + rev * 3 * Math.sin(t * 70), () => {
    [-112, 112].forEach((X) => { circ(X, -52, 52, C.ink); circ(X, -52, 31, "#CFC9EE"); circ(X, -52, 9, C.ink); for (let i = 0; i < 3; i++) { const a = t * (o.spin == null ? 9 : o.spin) + (i * TAU) / 3; line([[X, -52], [X + 29 * Math.cos(a), -52 + 29 * Math.sin(a)]], "#8E97C8", 5); } });
    line([[-112, -52], [-20, -64], [40, -64]], "#8E97C8", 16); rect(-190, -66, 96, 22, "#B9B2E2", 11); rect(-204, -68, 26, 26, "#8E97C8", 8);
    line([[112, -52], [84, -168]], "#CFC9EE", 14); poly([[-140, -122], [-40, -138], [40, -150], [92, -150], [66, -74], [-30, -60], [-84, -78]], C.coral); poly([[-30, -60], [66, -74], [74, -100], [-60, -84]], C.coralS); rect(-150, -150, 138, 30, "#2A1D6E", 15);
    line([[84, -168], [64, -212], [38, -216]], C.ink, 11); circ(118, -170, 42, C.coral); circ(122, -170, 31, C.yelL);
    [-1, 1].forEach((q) => eye(120 + q * 20, -176, 19, { look: o.look || [0.4, 0], shock: o.shock || 0, lid: o.lid || 0, blink: blink(t, 1.3) }, C.coral)); const op = o.open || 0; if (op > 0.05) ell(122, -140, 12, 4 + 9 * op, C.ink); else { g.beginPath(); g.moveTo(108, -144); g.quadraticCurveTo(121, -131, 134, -144); g.strokeStyle = C.ink; g.lineWidth = 5; g.lineCap = "round"; g.stroke(); }
    if (rev > 0.05) for (let i = 0; i < 4; i++) { const u = mod(t * 2.2 + i / 4, 1); circ(-214 - 120 * u, -56 - 46 * u - 8 * Math.sin(i * 3 + t * 5), 13 + 24 * u, `rgba(255,246,227,${0.6 * (1 - u) * rev})`); }
  }, { s, r: o.r || 0 }); }
  const sofa = (x, y, s, c = "#8A4DE8", d = "#6430BC") => at2(x, y, () => { rect(-330, -236, 660, 190, d, 44); rect(-330, -126, 660, 96, c, 26); [-1, 1].forEach((q) => { rect(q * 334 - 46, -172, 92, 146, c, 34); rect(q * 270 - 16, -34, 32, 34, C.ink, 6); }); line([[0, -118], [0, -40]], d, 7); }, { s });
  // a high tower, floors counted from the ground up. yf(1) is the lowest
  const winC = (n, seed) => (rnd(n * 7 + seed) > 0.4 ? "#FFE08A" : "#8FC7FF");

  // ---------- 1. a motorbike on the sofa ----------
  function sofaScene(t) { // below zero it is the end of the film
    const rv = 0.55 + 0.45 * hit(t, w("vo01", 7), 1.1) + (t < 0.7 ? 0.45 * (1 - clamp(t / 0.7)) : 0), k = clamp(rv);
    sky("#3A1E8F", "#8D6BFF", 760); rect(-40, 560, W + 80, 460, "#5A3BC4"); rect(-40, 1000, W + 80, 26, "#3A238F");
    // window: high up, the moon and the tops of other towers
    rect(566, 566, 446, 262, "#FFF1D6", 14); room(582, 582, 414, 230, "#1B1147", () => { stars(16, 582, 720, t, 4); circ(900, 648, 36, "#FFF3C4"); [[610, 90], [690, 60], [770, 104], [860, 70], [940, 92]].forEach(([x, h], i) => { rect(x - 34, 812 - h, 68, h, i % 2 ? "#3B2C8E" : "#4A38A8"); rect(x - 16, 824 - h + 8, 12, 14, C.yelL, 2); rect(x + 6, 824 - h + 30, 12, 14, C.yelL, 2); }); }); rect(782, 582, 12, 230, "#FFF1D6");
    tag("20", 128, 640, 66, C.yel, C.ink, {}); ell(540, 1012, 440, 18, "rgba(20,8,60,.35)"); sofa(540, 1012, 1.3, "#22B8A0", "#14785E");
    at2(0, 0, () => { crewGoose(t, k); bike(690, 884, 0.98, t, { rev: k, spin: 16, look: [-0.8, 0.1 + 0.3 * Math.sin(t * 3)], open: 0.25 + 0.6 * k }); });
    for (let i = 0; i < 3; i++) { const u = mod(t * 0.9 + i / 3, 1), a = 1 - u; at2([600, 960, 780][i], [650, 640, 600][i] - 60 * u, () => text("VROOM", 0, 0, 44 + 26 * u, `rgba(255,201,56,${Math.min(1, a * 1.6)})`), { r: 0.14 * Math.sin(i * 3 + t * 3) }); }
    // the floors below shake too
    rect(-40, 1026, W + 80, H, "#2A1A72"); const cs = ["#FFC2B0", "#B7F0D4", "#FFD98A", "#8FD8FF"]; for (let r = 0; r < 3; r++) for (let q = 0; q < 2; q++) { const x = 40 + q * 510, y = 1052 + r * 296, sh = 5 * k * Math.sin(t * 60 + r + q * 2); room(x, y, 490, 262, cs[(r * 3 + q) % 4], () => { const yb = y + 258; if ((r + q) % 2 === 0) { sofa(x + 180, yb, 0.44, "#FF8A7D", "#D65A4E"); bird(r ? "king" : "hornbill", x + 372, yb, { t, s: 0.94, f: -1, look: [-0.2, -0.95], shock: 0.8, w: 1.5 + 0.2 * Math.sin(t * 20) }); } else { rect(x + 60, yb - 88, 190, 88, "#A9572A", 8); rect(x + 84, yb - 176 + sh, 142, 88, C.ink, 8); rect(x + 92, yb - 168 + sh, 126, 72, "#7FD8FF", 5); bird(r === 1 ? "goose" : "king", x + 380, yb, { t, s: r === 1 ? 0.84 : 1.02, f: -1, look: [-0.2, -0.95], shock: 0.8, w: 1.5 + 0.2 * Math.sin(t * 20 + 2) }); } const lx = x + 290; line([[lx, y], [lx + sh * 2, y + 52]], C.ink, 5); poly([[lx - 34 + sh * 2, y + 84], [lx + 34 + sh * 2, y + 84], [lx + 16 + sh * 2, y + 50], [lx - 16 + sh * 2, y + 50]], C.coralS); }); }
  }
  const crewGoose = (t, k) => { bird("goose", 330, 884, { t, s: 1.18, f: 1, look: [0.9, -0.1], shock: 0.75, w: 1.7 + 0.18 * Math.sin(t * 26) * k, open: 0.5 * k }); };

  // ---------- 2. it doesn't take the lift ----------
  function flyScene(t) {
    const A = "vo02", sk = w(A, 1), fl = w(A, 5), q = pr(t, fl + 0.05, 1.5, E.io); rect(-40, -40, W + 80, H + 80, "#C2457A"); halo(540, 780, [960, 700, 460], ["#CC5486", "#D86795", "#E57CA5"]); rect(-40, GY + 6, W + 80, H, "#6E1F52"); rect(-40, GY + 6, W + 80, 14, "#FFC2D6");
    // outside: the wall of the building, with the way up
    const up = lerp(0, 1, q); rect(-40, GY + 40, W + 80, H, "#2B6FD0"); halo(640, 1560, [560, 380], ["#3A80E0", "#4E94F0"]); rect(40, GY + 40, 300, H, "#FFD0B5"); rect(294, GY + 40, 46, H, "#E3A588"); for (let r = 0; r < 6; r++) for (let c = 0; c < 2; c++) { rect(76 + c * 112, 1092 + r * 140, 84, 86, "#C98668", 8); rect(82 + c * 112, 1098 + r * 140, 72, 74, winC(r * 3 + c, 5), 5); } [[930, 1360, 0.7, 6], [820, 1640, 0.8, -6]].forEach(([x, y, s, v]) => cloud(x + v * t, y, s, "rgba(255,255,255,.85)"));
    // the lift lobby
    rect(560, 540, 410, 476, "#5E6AA8", 12); rect(588, 568, 354, 448, "#1B1147", 6); const op = pr(t, sk, 0.4, E.out) * (1 - pr(t, fl, 0.3, E.io)); rect(600, 580, 330, 436, "#FFE9B8"); if (op > 0.02) bird("king", 765, GY + 4, { t, s: 1.16, f: -1, look: [0.8, 0], shock: 0.4, w: 1.6 + 0.4 * Math.sin(t * 9) }); [[-1, 588], [1, 765]].forEach(([d, x]) => { const wd = 177 * (1 - 0.8 * op); rect(d < 0 ? 588 : 942 - wd, 568, wd, 448, d < 0 ? "#CFC9EE" : "#B9B2E2"); }); tag(t < fl ? "20" : "20", 765, 566, 42, C.ink, C.yel, {});
    const goX = keys(t, [[fl - 0.1, 300], [fl + 0.45, 250], [fl + 0.9, 250]]), n = 5;
    if (t < fl + 0.1) { snd("vroom", 300 + 10 * Math.sin(t * 6), 860 - 14 * Math.abs(Math.sin(t * 7)), 1.75, t, { look: [t < sk ? 0.9 : 0.5, -0.1], open: 0.35 }); if (t > sk) cross(765, 800, 86, pr(t, w(A, 2), 0.3, E.back)); }
    // and off it goes, with friends, up the outside
    const gone = pr(t, fl + 0.05, 0.4, E.in); if (t >= fl + 0.1) at2(0, -900 * gone, () => snd("vroom", 300, 860, 1.75, t, { wings: true, look: [0, -0.9] })); if (t > fl + 0.25) for (let i = 0; i < 5; i++) { const u = (t - fl - 0.25 - i * 0.17) * 1.25; if (u > 0 && u < 1) snd("vroom", [180, 430, 300, 130, 470][i], lerp(1040, 380, u), 0.95 * Math.min(1, u * 6) * (u > 0.8 ? (1 - u) * 5 : 1), t, { wings: true, seed: i + 20, look: [0, -0.9] }); } for (let i = 0; i < 9; i++) { const u = mod(t * 0.62 + i / 9, 1), a = t > fl - 0.3 ? 1 : 0.0; const x = 470 + (i % 3) * 200 + 34 * Math.sin(t * 3 + i), y = H + 80 - 960 * u; const early = t < fl - 0.3; if (y > GY + 90) snd("vroom", x, y, (early ? 0.62 : 0.86) * (0.85 + 0.2 * rnd(i)), t, { wings: true, seed: i, look: [0, -0.9] }); }
  }

  // ---------- 3. down low things block it, up high nothing does ----------
  function lowScene(t) {
    const A = "vo03", wl = w(A, 2), hi = w(A, 9), no = w(A, 12); sky("#0B7A8F", "#A8F0E0", 760); [[170, 600, 0.7, 6], [360, 820, 0.55, -5]].forEach(([x, y, s, v]) => cloud(x + v * t, y, s, "rgba(255,255,255,.85)"));
    // the tower, top to bottom of the frame
    const X = 730, fl = [[600, 20], [800, 19], [1000, 0], [1200, 0], [1400, 3], [1600, 2]]; rect(X, 548, 330, H, "#FFF1D6"); rect(X + 284, 548, 46, H, "#E0C6A0"); rect(X - 18, 540, 366, 30, C.coral, 8); fl.forEach(([y, n], i) => { room(X + 26, y, 236, 158, winC(i, 3), () => { if (i === 0) bird("goose", X + 160, y + 160, { t, s: 0.7, f: -1, look: [0.9, 0.3], shock: t > hi ? 0.9 : 0.1, w: 1.7 + (t > hi ? 0.4 * Math.sin(t * 22) : 0) }); if (i === 1) bird("hornbill", X + 160, y + 160, { t, s: 0.72, f: -1, look: [0.9, 0.3], shock: t > hi ? 0.9 : 0.1, w: 1.6 + (t > hi ? 0.4 * Math.sin(t * 22 + 1) : 0) }); if (i === 4) { sofa(X + 130, y + 160, 0.34, "#22B8A0", "#14785E"); bird("king", X + 130, y + 120, { t, s: 0.72, f: -1, look: [0.2, 0.4], lid: 0.6, w: 0.2 }); } if (i === 5) bird("king", X + 150, y + 160, { t, s: 0.8, f: -1, look: [0.8, 0], lid: 0.3, w: 0.3 }); }); });
    // the street
    rect(-40, 1762, W + 80, H, "#4A5688"); rect(-40, 1762, W + 80, 10, "#7C88C0"); rect(X - 30, 1744, 420, H, "#2FA36F"); for (let i = 0; i < 6; i++) rect(-20 + i * 140, 1836, 80, 9, "#FFE08A", 4); bike(210, 1812, 0.94, t, { rev: 0.9, spin: 14, look: [0.6, -0.6], open: 0.8 });
    const wk = 1 + 0.05 * hit(t, wl, 0.4); at2(520, 1764, () => { rect(-34, -250, 68, 250, "#E8795A", 6); for (let r = 0; r < 6; r++) line([[-34, -r * 42 - 20], [34, -r * 42 - 20]], "#C95B40", 5); rect(-42, -264, 84, 20, C.cream, 6); at2(0, -150, () => face({ skin: "#C95B40", look: [-0.7, 0], mood: 1.3, blink: blink(t, 0.4) }), { s: 0.62 }); }, { s: wk }); tree(622, 1768, 2.5 + 0.14 * hit(t, w(A, 4), 0.4)); tree(690, 1768, 1.9 + 0.14 * hit(t, w(A, 4), 0.4));
    // low sounds bump into the wall and slide off
    for (let i = 0; i < 4; i++) { const u = mod(t * 0.8 + i / 4, 1), a = clamp(u / 0.5), b = clamp((u - 0.5) / 0.5); const x = lerp(300, 436, a) - 80 * b, y = lerp(1650, 1560 + 40 * (i % 2), a) + 170 * b * b; if (u < 0.97) snd("vroom", x, y, 0.56 * (1 - 0.6 * b), t, { seed: i, wings: b === 0, look: b > 0 ? [0, 1] : [0.8, 0], shock: b > 0 ? 0.8 : 0, a: 1 - b, r: b * 2 }); }
    // high ones have a free way
    if (t > hi - 0.25) for (let i = 0; i < 6; i++) { const u = mod((t - hi + 0.25) * 0.62 - i * 0.16, 1), born = t - hi + 0.25 > i * 0.26; if (!born) continue; const X2 = 730, yT = i % 2 ? 880 : 690, x = lerp(260, X2, u), y = lerp(1560, yT, E.out(u)); snd("vroom", x, y, 0.66 + 0.34 * u, t, { seed: i + 5, wings: true, look: [0.8, -0.7] }); } else for (let i = 0; i < 2; i++) snd("vroom", 230 + i * 110, 1540 - i * 30 - 20 * Math.abs(Math.sin(t * 5 + i)), 0.6, t, { seed: i + 9, wings: true, look: [0.8, -0.8] });
  }

  // ---------- 4. two towers, one study ----------
  function studyScene(t) {
    const A = "vo04", tw = w(A, 4), ld = w(A, 7), th = w(A, 11), sx = w(A, 14); sky("#4B2A9E", "#FFA0B4", 1000); rect(-40, 1822, W + 80, H, "#4A5688"); rect(-40, 1822, W + 80, 10, "#7C88C0"); for (let i = 0; i < 9; i++) rect(mod(i * 150 - t * 160, 1350) - 130, 1862, 84, 9, "#FFE08A", 4);
    // each floor has a bar: longer = louder. shapes only, not measured values
    const shape = [[0.52, 0.74, 1, 0.9, 0.8, 0.7, 0.62, 0.55, 0.48, 0.42], [0.42, 0.55, 0.68, 0.8, 0.9, 1, 0.86, 0.74, 0.64, 0.55]], pk = [2, 5], when = [th, sx], bx = [44, 566], cols = [["#FFF1D6", "#E0C6A0"], ["#8CEBCB", "#4FC9A2"]];
    [0, 1].forEach((b) => { const k = pr(t, Z.study[0] + 0.25 + b * 0.18, 0.55, E.back), x0 = bx[b], bh = 134, yb = 1822, hh = 9 * bh + 80; at2(x0 + 112, yb, () => { rect(-112, -hh, 224, hh, cols[b][0], 12); rect(74, -hh, 38, hh, cols[b][1], 10); at2(-18, -hh + 52, () => face({ skin: cols[b][1], look: [b ? -0.5 : 0.5, 0.5], mood: 1, open: 0.5 * hit(t, when[b], 0.6), blink: blink(t, b) }), { s: 0.94 });
        for (let i = 0; i < 9; i++) { const y = -(i + 1) * bh + 12, big = i === pk[b] && t > when[b]; rect(-92, y, 96, 92, big ? C.coral : "#B99BD8", 8); rect(-86, y + 6, 84, 80, big ? "#FFD9D0" : winC(i, b + 11), 5); text(String(i + 1), 40, y + 62, 46, big ? C.coralS : C.ink); if (big) bird(b ? "goose" : "hornbill", -44, y + 88, { t, s: 0.42, f: 1, look: [0.8, 0], shock: 0.9, w: 1.7 + 0.4 * Math.sin(t * 24) }); }
      }, { sx: 1, sy: k });
      for (let i = 0; i < 9; i++) { const y = 1822 - (i + 1) * 134 + 58, g0 = pr(t, tw + 0.1 + i * 0.07 + b * 0.1, 0.4, E.out), pkd = i === pk[b], on = pkd && t > when[b], L = 236 * shape[b][i] * g0 * (1 + 0.05 * Math.sin(t * 15 + i * 2)); if (L < 6) continue; rect(x0 + 238, y - 25, L, 50, on ? C.coral : "rgba(255,246,227,.42)", 25); if (on) { const s = 0.95 + 0.2 * hit(t, when[b], 0.5); snd("vroom", x0 + 238 + L - 26, y, s, t, { seed: b, look: [-0.7, 0] }); } else circ(x0 + 238 + L - 25, y, 17, "rgba(255,246,227,.8)"); } });
    if (t > th) tag("3RD FLOOR", 396, 1822 - 3 * 134 - 32, 44, C.coral, "#FFF", { s: pr(t, th, 0.3, E.back) }); if (t > sx) tag("6TH FLOOR", 918, 1822 - 6 * 134 - 32, 44, C.coral, "#FFF", { s: pr(t, sx, 0.3, E.back) });
    [[0, "#FFC938"], [420, C.coral], [860, "#4FA3FF"]].forEach(([d, c], i) => { const x = mod(t * 210 + d, 1400) - 160; rect(x - 62, 1838, 124, 34, c, 12); rect(x - 38, 1814, 72, 30, c, 12); rect(x - 28, 1820, 52, 18, "#BDEBFF", 5); circ(x - 34, 1874, 14, C.ink); circ(x + 34, 1874, 14, C.ink); });
  }

  // ---------- 5. more roads, far away ----------
  function farScene(t) {
    const A = "vo05", fd = w(A, 3), mr = w(A, 8), fr = w(A, 10); sky("#1D2F8F", "#FF9E8A", 1000); circ(790, 700, 74, "#FFE3A0"); skyline(1040, "#4A3AA8", "#3B2C8E", "#FFE9A8", 81);
    // the land below, seen from high up
    rect(-40, 1012, W + 80, H, "#1F8A6B"); rect(-40, 1012, W + 80, 10, "#43C79A"); const roads = [[540, 1012, 120, H, 0], [300, 1012, -260, 1560, 1], [760, 1012, 1360, 1520, 2], [420, 1012, -40, H, 3], [640, 1012, 980, H, 4], [150, 1012, -300, 1260, 5], [930, 1012, 1380, 1230, 6]]; roads.forEach(([x0, y0, x1, y1, i]) => { const k = i < 1 ? 1 : pr(t, i < 3 ? mr - 0.5 + i * 0.12 : mr - 0.2 + i * 0.13, 0.5, E.out); if (k <= 0) return; const X = lerp(x0, x1, k), Y = lerp(y0, y1, k), w0 = 7, w1 = lerp(w0, 100 + (i < 1 ? 60 : 0), k), a = Math.atan2(Y - y0, X - x0) + Math.PI / 2, c = Math.cos(a), s = Math.sin(a); poly([[x0 - c * w0, y0 - s * w0], [x0 + c * w0, y0 + s * w0], [X + c * w1 / 1, Y + s * w1], [X - c * w1, Y - s * w1]], "#4A5688"); line([[x0, y0], [X, Y]], "rgba(255,224,138,.75)", 5); for (let j = 0; j < 4; j++) { const u = mod(t * 0.22 + j / 4 + i * 0.13, 1), v = u * u; if (v > k) continue; const cx = lerp(x0, x1, v), cy = lerp(y0, y1, v), sz = 5 + 52 * v; at2(cx + c * (w0 + v * 90) * 0.42, cy + s * (w0 + v * 90) * 0.42, () => { rect(-sz * 0.5, -sz * 0.9, sz, sz * 1.5, [C.yel, C.coral, "#FFF", "#8FD8FF"][(i + j) % 4], sz * 0.25); rect(-sz * 0.38, -sz * 0.5, sz * 0.76, sz * 0.4, "#1B1147", sz * 0.12); }); } });
    [[330, 1330, 0.8], [905, 1360, 0.75], [60, 1500, 1.1], [720, 1640, 1.2], [1010, 1700, 1.3], [250, 1180, 0.4], [850, 1130, 0.35], [480, 1500, 0.8]].forEach(([x, y, s], i) => (i % 2 ? house(x, y, s * 0.9, "#FFF1D6", i % 3 ? C.coral : "#8A4DE8") : tree(x, y, s)));
    // the near one gets smaller, the far ones come in many
    const f1 = pr(t, fd, 0.8, E.io); if (t < mr + 0.8) snd("vroom", 300 - 40 * f1, 1560 + 60 * f1, 1.9 - 1.2 * f1, t, { look: [0.5, -0.8], a: 1 - 0.75 * f1, shock: f1 * 0.7, open: 0.7 * (1 - f1) }); for (let i = 0; i < 12; i++) { const a = mr - 0.3 + i * 0.09; if (t < a) continue; const u = mod((t - a) * 0.34, 1), sx = [120, 960, 300, 760, 540, 40, 1040, 420, 660, 220, 860, 560][i], sy = [1150, 1190, 1240, 1290, 1130, 1380, 1440, 1420, 1500, 1600, 1620, 1740][i]; snd("hum", lerp(sx, 330 + (i % 5) * 46, u * u), lerp(sy, 900, u), (0.72 - 0.3 * u) * pr(t, a, 0.3, E.back), t, { seed: i, wings: true, look: [0, -0.6], a: u > 0.85 ? (1 - u) / 0.15 : 1 }); }
    // the balcony, high up
    rect(-40, 960, 640, 60, "#FFF1D6"); rect(-40, 1006, 640, 14, "#E0C6A0"); bird("goose", 270, 964, { t, s: 1.32, f: 1, look: [t > fr ? 0.9 : 0.4, t > fr ? 0.1 : 0.7], shock: 0.15, w: t > mr ? 2.2 + 0.08 * Math.sin(t * 5) : 0.3 }); for (let i = 0; i < 9; i++) line([[-10 + i * 76, 806], [-10 + i * 76, 960]], "#CFC9EE", 9); rect(-40, 794, 640, 20, "#FFF", 8);
  }

  // ---------- 6. less vroom, more hum ----------
  function mixScene(t) {
    const A = "vo06", ns = w(A, 3), lv = w(A, 9), mh = w(A, 11), a = pr(t, lv, 0.7, E.io), b = pr(t, mh, 0.6, E.io); sky("#0F5FB8", "#8DE6FF", 780); rect(-40, GY + 4, W + 80, H, "#2A1A72"); rect(-40, GY + 4, W + 80, 16, "#7F6FE8");
    // on top: the two sounds side by side
    const vs = lerp(2.1, 0.9, a), hs = lerp(1.0, 2.5, b); snd("vroom", 270, 990 - 62 * vs - 10 * Math.abs(Math.sin(t * 8)), vs, t, { look: [0.8, 0.1 + 0.5 * b], shock: 0.6 * a, open: lerp(0.8, 0.1, a) }); snd("hum", 780, 990 - 62 * hs, hs, t, { look: [-0.8, 0.2 * b], lid: 0.3 }); if (b > 0.2) for (let i = 0; i < 3; i++) { const u = mod(t * 0.5 + i / 3, 1); at2(860 + 60 * Math.sin(t + i * 2), 700 - 120 * u, () => text("HMM", 0, 0, 44, `rgba(255,255,255,${1 - u})`)); }
    // below: a mixing desk
    rect(60, 1250, 960, 640, "#3F2C9C", 36); rect(60, 1250, 960, 24, "#6A55D8", 12); [[250, "VROOM", C.coral, lerp(0.86, 0.24, a)], [780, "HUM", "#7C8CFF", lerp(0.26, 0.9, b)]].forEach(([x, s, c, v], q) => { rect(x - 13, 1330, 26, 420, C.ink, 13); const y = 1750 - 420 * v; rect(x - 13, y, 26, 1750 - y, c, 13); for (let i = 0; i < 8; i++) rect(x - 92, 1338 + i * 57, 44, 6, "rgba(255,255,255,.35)", 3); rect(x - 82, y - 34, 164, 68, "#FFF", 16); rect(x - 82, y - 6, 164, 12, c, 4); tag(s, x, 1826, 54, c, "#FFF", {}); });
    for (let i = 0; i < 12; i++) { const lv0 = lerp(0.8, 0.62, a) * (0.62 + 0.38 * Math.sin(t * (6 + (i % 4)) + i * 1.7)), n = Math.round(lv0 * 9); for (let j = 0; j < 9; j++) rect(396 + i * 20, 1712 - j * 42, 15, 32, j < n ? (j > 6 ? C.coral : j > 4 ? C.yel : C.mint) : "#2A1A72", 4); } bird("king", 516, GY + 8, { t, s: 1.02, f: 1, look: [t > mh ? 0.9 : -0.9, -0.3], shock: 0.2, w: t > ns ? 1.3 + 0.3 * Math.sin(t * 8) : 0.3 });
  }

  // ---------- 7. trust your ears ----------
  function earsScene(t) {
    const A = "vo07", dn = w(A, 1), er = w(A, 6), k = pr(t, w(A, 8) - 0.25, 0.4, E.back); sky("#B8325E", "#FFB46E", 800); rect(-40, GY + 4, W + 80, H, "#5B1D48"); rect(-40, GY + 4, W + 80, 14, "#FFB9A0"); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU + t * 0.18; poly([[540, 830], [540 + 900 * Math.cos(a - 0.07), 830 + 900 * Math.sin(a - 0.07)], [540 + 900 * Math.cos(a + 0.07), 830 + 900 * Math.sin(a + 0.07)]], "rgba(255,240,200,.10)"); } rect(-40, GY + 4, W + 80, H, "#5B1D48"); rect(-40, GY + 4, W + 80, 14, "#FFB9A0");
    // a goose has no ears to show, so it borrows a pair
    const S = 1.62, X = 500, bob = 6 * Math.sin(t * 4); if (k > 0) [-1, 1].forEach((q) => at2(X + 52 + q * 26, GY - 306 + bob, () => { ell(q * 78, -10, 96, 122, "#7A1D45", q * 0.2); ell(q * 78, -10, 84, 110, "#FFD3C2", q * 0.2); ell(q * 80, -6, 56, 80, "#F08F86", q * 0.2); g.beginPath(); g.arc(q * 76, 6, 28, q > 0 ? -2.2 : -0.9, q > 0 ? 1.4 : 4.1); g.strokeStyle = "#FFD3C2"; g.lineWidth = 15; g.lineCap = "round"; g.stroke(); }, { s: k * (1 + 0.05 * Math.sin(t * 9)), r: q * 0.06 * Math.sin(t * 7) })); bird("goose", X, GY + 6 + bob * 0, { t, s: S, f: 1, look: [t > er ? 0 : 0.2, t > er ? 0 : 0.9], shock: 0.1, w: t > er ? 1.5 + 0.2 * Math.sin(t * 6) : 0.3 }); if (k > 0) [[130, 700, "vroom", 0], [960, 720, "hum", 1], [150, 920, "hum", 2], [950, 930, "vroom", 3]].forEach(([x, y, s, i]) => snd(s, x + (x < 540 ? 1 : -1) * 26 * Math.sin(t * 3 + i), y, 0.9 * k, t, { wings: true, seed: i, look: [x < 540 ? 0.9 : -0.9, 0] }));
    // the lift buttons: twenty shows off
    rect(120, 1262, 840, 620, "#8E97C8", 40); rect(144, 1286, 792, 572, "#5E6AA8", 30); const nums = ["15", "16", "17", "18", "19", "20", "21", "22"]; nums.forEach((n, i) => { const x = 252 + (i % 4) * 192, y = 1440 + Math.floor(i / 4) * 262, me = n === "20", no = me ? pr(t, dn, 0.35, E.back) : 0, big = me ? 1 + 0.14 * Math.abs(Math.sin(t * 5)) * (1 - no) : 1; circ(x, y + 8, 82 * big, "#3A2F86"); circ(x, y, 80 * big, me ? (no > 0.5 ? "#CFC9EE" : C.yel) : "#FFF1D6"); text(n, x, y + (me ? 44 : 24), 66 * big, C.ink); if (me) [-1, 1].forEach((q) => eye(x + q * 22, y - 30, 17, { look: [0, -0.7], shock: no * 0.7, lid: no ? 0 : 0.3, blink: blink(t, 2) }, C.yel)); if (no > 0) cross(x + 62, y - 66, 40, no); });
  }

  // ---------- 8. six in the evening, one minute ----------
  function sixScene(t) {
    const A = "vo08", op = pr(t, w(A, 6), 0.55, E.io), sh = w(A, 10), c0 = w(A, 13); sky("#7A2F8E", "#FFB070", 900); rect(-40, 540, W + 80, 480, "#8E3A78");
    // the window, opening
    rect(330, 540, 700, 440, "#FFF1D6", 14); room(350, 560, 660, 400, "#FF9A66", () => { halo(680, 860, [360, 240, 150], ["#FFAA70", "#FFC07E", "#FFD892"]); circ(680, 850 + 6 * Math.sin(t), 58, "#FFF0B8"); skyline(970, "#B5477A", "#9A3868", "#FFE9A8", 81); if (op > 0.3) for (let i = 0; i < 5; i++) { const u = mod(t * 0.4 + i / 5, 1); snd(i % 2 ? "hum" : "vroom", 690 + (i - 2) * 118 * (0.4 + u), 830 - 60 * u + 30 * Math.sin(i * 2), 0.3 + 0.55 * u, t, { wings: true, seed: i, a: clamp(u * 4), look: [-0.4, 0.4] }); } }); [[-1, 350], [1, 1010]].forEach(([d, x]) => { const wd = 330 * (1 - 0.86 * op); rect(d < 0 ? 350 : 1010 - wd, 560, wd, 400, "rgba(189,235,255,.55)"); rect(d < 0 ? 350 + wd - 14 : 1010 - wd, 560, 14, 400, "#FFF1D6"); }); rect(310, 972, 740, 26, "#FFF1D6", 8);
    rect(-40, 1012, W + 80, H, "#3A1552"); rect(-40, 1012, W + 80, 14, "#FFC2A0"); at2(0, 0, () => { bird("hornbill", 180, 1016, { t, s: 1.42, f: 1, look: [0.8, 0], lid: t > sh ? 0.5 : 0, w: t > sh ? 0.2 : 0.4 + 0.5 * Math.abs(Math.sin(t * 6)) * (1 - op) }); bird("goose", 900, 1016, { t, s: 1.16, f: -1, look: [0.7, 0], lid: t > sh ? 0.5 : 0, w: 0.2 }); if (t > sh) tag("SHHH", 306, 706, 50, "#FFF", C.ink, { s: pr(t, sh, 0.3, E.back), r: -0.06 }); });
    // a stopwatch that wants you to be quiet
    const cy = 1580, R = 264, k = clamp((t - c0) / 1.0), jump = 8 * hit(t, w(A, 2), 0.4); [[150, 1420, 0.9], [930, 1420, 0.9], [150, 1740, 1.1], [930, 1740, 1.1]].forEach(([x, y, s], i) => snd(i % 3 ? "hum" : "vroom", x, y + 12 * Math.sin(t * 2.6 + i), s, t, { seed: i + 3, look: [x < 540 ? 0.8 : -0.8, 0], open: t > sh ? 0 : null, lid: t > sh ? 0.5 : 0.1 })); at2(540, cy - jump, () => { rect(-34, -R - 74, 68, 60, "#CFC9EE", 12); rect(-54, -R - 92, 108, 32, C.coral, 12); circ(0, 10, R + 26, C.yelS); circ(0, 0, R + 26, C.yel); circ(0, 0, R, "#FFF9EA"); if (k > 0) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R - 12, -Math.PI / 2, -Math.PI / 2 + TAU * k); g.closePath(); fill("#FFC2B0"); } for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; line([[(R - 20) * Math.sin(a), -(R - 20) * Math.cos(a)], [(R - (i % 3 ? 40 : 56)) * Math.sin(a), -(R - (i % 3 ? 40 : 56)) * Math.cos(a)]], C.ink, i % 3 ? 7 : 12); } at2(0, 138, () => face({ skin: "#FFD98A", look: [0, -0.4], mood: 1, blink: blink(t, 0.7) }), { s: 1.4 }); if (t < c0 - 0.05) { [[0, 150, 13], [Math.PI, 104, 20]].forEach(([a, l, wd]) => line([[0, 0], [l * Math.sin(a), -l * Math.cos(a)]], C.ink, wd)); } else { const a = TAU * k; line([[0, 0], [(R - 46) * Math.sin(a), -(R - 46) * Math.cos(a)]], C.coralS, 12); } circ(0, 0, 17, C.ink); });
    tag(t < w(A, 6) ? "6.00 PM" : t < c0 - 0.05 ? "OPEN" : "1 MINUTE", 540, 1880, 50, C.coral, "#FFF", {});
  }

  // ---------- fixed on screen ----------
  function heads(t) {
    const o = (...a) => one(t, ...a);
    { const [n0, n1] = NOTES[0], a = clamp((t - n0) / 0.3) * clamp((n1 - t) / 0.3); if (a > 0) rect(150, 1200, 780, 54, `rgba(27,17,71,${0.9 * a})`, 16); }
    if (t > F - 0.33) return o(F - 0.28, 99, "FLOOR 20,", 124, C.cream, "FOR THE QUIET?", C.yel, { ss: 100 });
    o(0, w("vo01", 7) - 0.05, "FLOOR 20,", 124, C.cream, "FOR THE QUIET?", C.yel, { ss: 100 }); o(w("vo01", 7), Z.fly[0] + 0.12, "THE MOTORBIKE", 106, C.cream, t < w("vo01", 9) ? null : "CAME TOO", C.yel, { ss: 120 });
    o(Z.fly[0] + 0.28, w("vo02", 5) - 0.03, "SOUND DOESN\u2019T", 106, C.cream, t < w("vo02", 2) ? null : "TAKE THE LIFT", C.yel, { ss: 104 }); o(w("vo02", 5), Z.low[0] + 0.1, "IT JUST", 116, C.cream, t < w("vo02", 7) ? null : "FLIES", C.yel, { ss: 128 });
    o(Z.low[0] + 0.26, w("vo03", 9) - 0.03, "DOWN LOW,", 116, C.cream, t < w("vo03", 5) ? null : "THINGS BLOCK IT", C.yel, { ss: 94 }); o(w("vo03", 9), Z.study[0] + 0.1, "UP HIGH,", 116, C.cream, t < w("vo03", 12) ? null : "NOTHING DOES", C.yel, { ss: 108 });
    o(Z.study[0] + 0.26, w("vo04", 6) - 0.03, "ONE STUDY,", 112, C.cream, t < w("vo04", 4) ? null : "TWO TOWERS", C.yel, { ss: 112 }); o(w("vo04", 6), Z.far[0] + 0.1, "THE LOUDEST", 108, C.cream, t < w("vo04", 8) ? null : "FLOORS", C.yel, { ss: 120 });
    o(Z.far[0] + 0.26, w("vo05", 4) - 0.03, "ABOVE THAT,", 108, C.cream, t < w("vo05", 3) ? null : "IT FADES", C.yel, { ss: 120 }); o(w("vo05", 4), Z.mix[0] + 0.1, "BUT YOU HEAR", 104, C.cream, t < w("vo05", 8) ? null : "MORE ROADS", C.yel, { ss: 116 });
    o(Z.mix[0] + 0.26, w("vo06", 5) - 0.03, "FLOOR 20", 118, C.cream, t < w("vo06", 3) ? null : "ISN\u2019T SILENT", C.yel, { ss: 110 }); o(w("vo06", 5), w("vo06", 9) - 0.03, "A DIFFERENT", 112, C.cream, t < w("vo06", 8) ? null : "SOUND", C.yel, { ss: 124 }); o(w("vo06", 9), Z.ears[0] + 0.1, "LESS VROOM", 112, C.cream, t < w("vo06", 11) ? null : "MORE HUM", C.yel, { ss: 120 });
    o(Z.ears[0] + 0.26, w("vo07", 6) - 0.03, "DON\u2019T TRUST", 110, C.cream, t < w("vo07", 4) ? null : "THE NUMBER", C.yel, { ss: 112 }); o(w("vo07", 6), Z.six[0] + 0.1, "TRUST", 116, C.cream, t < w("vo07", 7) ? null : "YOUR EARS", C.yel, { ss: 120 });
    o(Z.six[0] + 0.26, w("vo08", 6) - 0.03, "GO AT 6", 118, C.cream, t < w("vo08", 4) ? null : "IN THE EVENING", C.yel, { ss: 98 }); o(w("vo08", 6), w("vo08", 9) - 0.03, "OPEN", 116, C.cream, t < w("vo08", 7) ? null : "THE WINDOW", C.yel, { ss: 114 }); o(w("vo08", 9), at("vo09", 0) - 0.1, "SAY NOTHING", 108, C.cream, t < w("vo08", 12) ? null : "FOR 1 MINUTE", C.yel, { ss: 104 });
  }
  const NOTES = [
    [w("vo04", 1), Z.far[0], ["Varanasi, India, 2024. Other studies differ."]],
  ];

  // ---------- order ----------
  const push = (a, b, k, dx, dy) => { const x = W * k * dx, y = H * k * dy; g.save(); g.translate(-x, -y); a(); g.restore(); g.save(); g.translate(W * dx - x, H * dy - y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); b(); g.restore(); };
  function world(t) {
    const S = [[Z.fly, sofaScene, flyScene, 0, 1], [Z.low, flyScene, lowScene, 1, 0], [Z.study, lowScene, studyScene, 1, 0], [Z.far, studyScene, farScene, 0, -1], [Z.mix, farScene, mixScene, 1, 0], [Z.ears, mixScene, earsScene, 1, 0], [Z.six, earsScene, sixScene, 1, 0], [Z.home, sixScene, (q) => sofaScene(q - F), 0, -1]];
    for (const [z, a, b, dx, dy] of S) { if (t < z[0]) return a(t); if (inside(t, z)) return push(() => a(t), () => b(t), pr(t, ...z, E.io), dx, dy); }
    return sofaScene(t - F); // time below zero runs into the first frame
  }
