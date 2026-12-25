  // ==================== He wants his own lift rope cut ====================
  // A man on a hoist, an axe over his rope -> Rome: the top floor is the cheap one -> every jug walks up -> lifts are for boxes, ropes snap -> New York, 1854, a crowd -> chop: inches, and the brake holds -> people ride, the cheap floor turns into the penthouse -> in a power cut, which lift still runs -> the axe again, loops.
  const PICS = ["bowler", "topper", "girl", "box", "sofa", "lamp", "rays", "candle", "boy", "dog"];
  const PAPERS = ["mustard", "sky", "red", "kraft", "forest", "teal", "ink", "blue", "leaf", "navy"];
  const A = (v, i, d = 0) => at(v, i) + d;
  const SK = "#e2ad84", COAT = "#2f3c5c";

  function props() {
    // Elisha Otis, cut from three pieces
    cut("o_body", [-118, -336, 118, 4], () => { shape("M-66 -330C-104 -318 -110 -260 -104 -190L-116 0H-16L0 -96L16 0H116L104 -190C110 -260 104 -318 66 -330L0 -306Z", COAT); shape("M-40 -322L0 -176L40 -322L0 -306Z", C.must); poly([[-62, -330], [-34, -324], [0, -172], [-30, -214]], "#222c46"); poly([[62, -330], [34, -324], [0, -172], [30, -214]], "#222c46"); [-250, -222].forEach((y) => circ(0, y, 5, C.ink)); poly([[0, -306], [-34, -324], [-34, -288]], C.red); poly([[0, -306], [34, -324], [34, -288]], C.red); circ(0, -306, 9, C.redS); }, { vol: 0.5, dots: 0.35 });
    cut("o_head", [-92, -112, 92, 104], () => { ell(-80, -6, 17, 24, "#c78f68"); ell(80, -6, 17, 24, "#c78f68"); shape("M-78 -40C-78 -110 78 -110 78 -40V20C78 70 40 96 0 96C-40 96 -78 70 -78 20Z", SK); shape("M-82 -44C-86 -100 -60 -112 0 -112C60 -112 86 -100 82 -44L66 -58C40 -84 -40 -84 -66 -58Z", "#4a2f21"); shape("M-82 2C-80 80 -44 104 0 104C44 104 80 80 82 2C66 22 56 34 34 30C14 24 -14 24 -34 30C-56 34 -66 22 -82 2Z", "#4a2f21"); ell(0, 14, 15, 19, "#cf9468"); }, { edge: 8 });
    cut("o_hat", [-100, -136, 100, 14], () => { rect(-64, -134, 128, 136, C.ink, 8); rect(-64, -34, 128, 24, C.red); ell(0, 0, 98, 13, C.ink); }, { edge: 7, vol: 0.4 });
    cut("fist", [-26, -26, 26, 26], () => circ(0, 0, 24, SK), { edge: 5, vol: 0.5 });
    cut("boot", [-24, -26, 56, 12], () => { shape("M-20 10V-24H18C20 -8 54 -12 54 10Z", C.ink); }, { edge: 5, vol: 0.3 });
    // the hoist
    cut("rail", [-34, 0, 34, 1330], () => { rect(-30, 0, 44, 1330, "#8b6239"); for (let j = 0; j < 27; j++) poly([[12, j * 49 + 6], [34, j * 49 + 40], [12, j * 49 + 44]], "#5d3f22"); for (let j = 0; j < 9; j++) rect(-24, 40 + j * 146, 30, 5, "#6f4c2a"); }, { ss: 1.1, dots: 0.25, vol: 0.35 });
    cut("beam", [-380, -36, 380, 36], () => { rect(-380, -36, 760, 72, "#8b6239", 6); for (let i = 0; i < 7; i++) rect(-350 + i * 104, -16 + (i % 3) * 12, 72, 5, "#6f4c2a"); [-350, 350].forEach((x) => circ(x, 0, 11, C.ink)); }, { dots: 0.3 });
    cut("plat", [-236, -8, 236, 40], () => { rect(-234, -6, 468, 44, "#b98549", 4); for (let i = 0; i < 6; i++) rect(-234 + i * 78, -6, 4, 44, "#7f5930"); }, { dots: 0.3 });
    cut("yoke", [-216, -24, 216, 24], () => rect(-214, -20, 428, 40, C.greyD, 8), { dots: 0.3 });
    cut("wheel", [-66, -66, 66, 66], () => { circ(0, 0, 64, C.greyD); circ(0, 0, 50, C.grey); for (let i = 0; i < 6; i++) at2(0, 0, () => rect(-5, 0, 10, 56, C.greyD), { r: (i / 6) * TAU }); circ(0, 0, 14, C.ink); });
    cut("axe", [-60, -330, 96, 40], () => { rect(-13, -300, 26, 336, "#b98549", 10); shape("M-20 -322H24L30 -310C60 -330 84 -318 92 -270C80 -226 58 -222 30 -234L24 -226H-20Z", C.grey); shape("M72 -316C94 -300 96 -250 72 -228C84 -258 84 -288 72 -316Z", "#e9e6de"); });
    ["teal", "must", "red", "blue", "leaf", "kraft"].forEach((k, i) => cut("fan" + i, [-92, -210, 92, 60], () => { shape("M-92 60C-92 -46 -52 -70 -28 -78H28C52 -70 92 -46 92 60Z", C[k]); ell(0, -130, 56, 66, [SK, "#8a5a38", "#c98a5c"][i % 3]); shape("M-58 -132C-62 -210 62 -210 58 -132C44 -96 -44 -96 -58 -132Z", ["#2b211c", "#4a2f21", "#7a4a25"][i % 3]); }, { edge: 8 }));
    // Rome
    cut("insula", [-330, -1000, 330, 6], () => {
      const W1 = "#d98e5f", D = "#a9603a"; rect(-300, -900, 600, 906, W1); for (let f = 0; f < 5; f++) rect(-308, -190 - f * 160, 616, 12, "#efd0ac"); poly([[-330, -896], [330, -896], [272, -1000], [-272, -1000]], "#a9432a"); for (let i = 0; i < 17; i++) line([[-262 + i * 33, -996], [-316 + i * 39.5, -900]], "#7f2e1b", 6);
      for (let f = 0; f < 5; f++) for (let i = 0; i < 4; i++) { const x = -234 + i * 156, y = -230 - f * 156; rect(x - 40, y - 78, 80, 100, D); rect(x - 32, y - 70, 64, 92, (f * 4 + i) % 3 ? "#3a2a26" : "#f4c65a"); if ((f + i) % 2) { rect(x - 58, y - 72, 26, 92, C.tealS); rect(x + 32, y - 72, 26, 92, C.tealS); } }
      [-205, 0, 205].forEach((x) => { shape(`M${x - 72} 6V-100C${x - 72} -190 ${x + 72} -190 ${x + 72} -100V6Z`, "#efd0ac"); shape(`M${x - 56} 6V-98C${x - 56} -168 ${x + 56} -168 ${x + 56} -98V6Z`, "#3a2a26"); });
    }, { dots: 0.28, vol: 0.35, ss: 1.2 });
    cut("jug", [-120, -330, 120, 0], () => { shape("M-34 -318H34V-300L26 -286V-250C92 -226 116 -160 104 -100C92 -40 56 -6 0 -4C-56 -6 -92 -40 -104 -100C-116 -160 -92 -226 -26 -250V-286L-34 -300Z", "#c9673e"); g.strokeStyle = "#a94f2b"; g.lineWidth = 20; [-1, 1].forEach((q) => { g.beginPath(); g.moveTo(q * 28, -290); g.quadraticCurveTo(q * 118, -290, q * 84, -206); g.stroke(); }); rect(-40, -324, 80, 20, "#a94f2b", 6); for (let i = 0; i < 9; i++) rect(-90 + i * 21, -62 + (i % 2) * 10, 14, 10, C.cream); });
    cut("dropS", [-20, -32, 20, 22], () => shape("M0 -31C6 -17 20 -7 20 4A20 19 0 0 1 -20 4C-20 -7 -6 -17 0 -31Z", C.blue), { edge: 5, vol: 0.4 });
    // later: a tower with a lift in its middle, and a home on top
    cut("tower", [-340, -1000, 340, 4], () => {
      rect(-320, -780, 640, 784, "#3d7f79"); for (let f = 0; f < 5; f++) { rect(-320, -160 - f * 152, 640, 12, "#fbf6ea"); [-262, -160, 92, 194].forEach((x, i) => { rect(x, -130 - f * 152, 72, 96, "#fbf6ea"); rect(x + 7, -123 - f * 152, 58, 82, (f + i) % 3 ? "#f4c65a" : "#23365c"); }); } rect(-66, -780, 132, 784, "#23272b"); rect(-74, -780, 8, 784, "#fbf6ea"); rect(66, -780, 8, 784, "#fbf6ea");
      rect(-340, -796, 680, 20, "#fbf6ea"); rect(-250, -1000, 500, 206, "#fbf6ea"); rect(-234, -984, 468, 190, "#8fc7c0"); }, { dots: 0.25, vol: 0.3, ss: 1.2 });
    cut("car", [-62, -146, 62, 4], () => { rect(-60, -146, 120, 150, C.must, 6); rect(-50, -136, 100, 130, "#fbf1d3", 4); }, { edge: 4, dots: 0.2 });
    cut("palm", [-70, -190, 70, 4], () => { rect(-6, -110, 12, 90, "#7a4a25"); for (let i = 0; i < 7; i++) at2(0, -110, () => ell(44, 0, 46, 13, i % 2 ? C.leaf : C.leafS), { r: -Math.PI * (i / 6) }); poly([[-34, -30], [34, -30], [26, 4], [-26, 4]], C.red); }, { edge: 6 });
    // the night the power goes
    cut("condo", [-330, -1010, 330, 4], () => { rect(-310, -960, 620, 964, "#566a92"); rect(-60, -1010, 120, 60, "#45567a"); for (let f = 0; f < 8; f++) { rect(-318, -112 - f * 118, 250, 10, "#8ea0c4"); rect(68, -112 - f * 118, 250, 10, "#8ea0c4"); [-280, -178, 100, 202].forEach((x) => rect(x, -96 - f * 118 + 8, 78, 78, "#1b2740", 4)); } [[-56, 50], [6, 50]].forEach(([x, w]) => rect(x, -950, w, 954, "#141c2f")); }, { dots: 0.25, vol: 0.35, ss: 1.2 });
    cut("lcar", [-24, -70, 24, 4], () => { rect(-22, -70, 44, 74, "#f4c65a", 4); rect(-2, -66, 4, 66, "#a97a1c"); }, { edge: 3, dots: 0.15, sh: 0.6 });
    // papers
    sheet("floor", "ink", rag(-60, 1640, 1140, 2040, 3)); sheet("ground", "forest", rag(-60, 1600, 1140, 2040, 4)); sheet("street", "kraft", rag(-60, 1620, 1140, 2040, 8)); sheet("sand", "kraft", rag(-60, 1640, 1140, 2040, 9));
    // words
    label("a1", "THIS MAN WANTS", 116, "cream"); label("a2", "HIS OWN ROPE CUT.", 126, "red", C.cream);
    label("b1", "ANCIENT ROME:", 122, "cream"); label("b2", "TOP FLOOR = CHEAP", 116, "red", C.cream); label("tc", "CHEAPEST", 62, "mustard", C.ink, { al: 0.5 }); label("td", "BEST", 62, "cream", C.ink, { al: 0.5 });
    label("c1", "EVERY JUG OF WATER.", 108, "cream"); label("c2", "UP THE STAIRS.", 132, "ink", C.cream);
    label("d1", "LIFTS? FOR BOXES.", 118, "cream"); label("d2", "ROPES SNAP.", 164, "red", C.cream);
    label("e1", "NEW YORK,", 120, "cream"); label("e2", "1854", 190, "mustard"); label("e3", "CUT IT!", 220, "red", C.cream); label("nm", "ELISHA OTIS", 74, "ink", C.cream, { al: 0.5 });
    label("f1", "CHOP!", 230, "ink", C.cream); label("f2", "A FEW INCHES.", 128, "cream"); label("f3", "THEN IT STOPS.", 128, "mustard"); label("f4", "THE BRAKE HELD.", 128, "red", C.cream);
    label("g1", "PEOPLE RODE LIFTS.", 112, "cream"); label("g2", "THE CHEAP FLOOR", 116, "ink", C.cream); label("g3", "WENT UP IN LIFE.", 116, "mustard"); label("s1", "CHEAP", 84, "cream", C.ink, { al: 0.5 }); label("s2", "PENTHOUSE", 92, "red", C.cream, { al: 0.5 });
    label("h1", "LOVE THE VIEW? ASK:", 104, "cream"); label("h2", "WHICH LIFT", 140, "ink", C.cream); label("h3", "STILL RUNS?", 140, "red", C.cream);
    label("z1", "FOLLOW", 132, "ink", C.cream); label("z2", "SENANGHOMES", 132, "red", C.cream); label("z3", "for more information like this", 66, "cream", C.ink, { f: "CaveatBrush" });
  }

  // x, y is where his boots stand
  function otis(x, y, s, t, o = {}) {
    const T = on2(t), b = { L: [-150, -120], R: [150, -120], look: [0, 0], open: 0, m: 1, hat: 0, hr: 0, r: 0, lid: 0, ...o };
    at2(x, y, () => {
      [-38, 38].forEach((q) => { strip([[q, -190], [q, -14]], "#3b3f49", 44); put("boot", q - 10, -8); });
      const arm = (q, [a, c]) => { strip(limb(q * 82, -470, a, c - 330, -q * 34), COAT, 46); put("fist", a, c - 330); };
      if (!b.front) { arm(-1, b.L); arm(1, b.R); } put("o_body", 0, -170); if (b.front) { arm(-1, b.L); arm(1, b.R); }
      at2(0, -560, () => { put("o_head", 0, 0); [-1, 1].forEach((q) => { eye(q * 34, -26, 26, b.look, { lid: Math.max(b.lid, blink(t, 0.3)), sk: SK }); line([[q * 14, -62], [q * 56, -60 - 8 * (b.brow || 0)]], "#4a2f21", 11); }); if (b.open > 0.08) mouth(0, 52, 44, b.open); else mouth(0, 50, 40, 0, b.m, "#fbf4e4"); put("o_hat", 0, -78 - b.hat, { r: b.hr }); }, { r: 0.02 * Math.sin(T * 4) + b.r });
    }, { s });
  }
  // the hoist: posts with teeth, a rope over a beam, a floor that slides between them. y = the floor; snapped 0..1 = the spring has let go
  function rig(t, y, { rope = 1, sn = 0, top = 610, who = null, swing = 0, sag = 0 } = {}) {
    const T = on2(t); [-1, 1].forEach((q) => put("rail", 540 + q * 262, top, { sx: -q })); const Y = y - 640;
    if (rope) line([[540, top + 20], [540 + swing, Y - 84 + 26 * sn]], "rgba(22,14,8,.3)", 20), line([[540, top + 20], [540 + swing, Y - 84 + 26 * sn]], "#e8cf9c", 14); else { const k = 1; line([[540, top + 20], [540 + 14 * Math.sin(T * 9), top + 110]], "#e8cf9c", 14); [-10, 0, 10].forEach((d) => line([[540 + 14 * Math.sin(T * 9), top + 104], [540 + 14 * Math.sin(T * 9) + d, top + 134]], "#c9a968", 5)); line([[540, Y - 80 + 40 * sn], [580, Y - 118 + 30 * sn], [610, Y - 90 + 40 * sn]], "#e8cf9c", 14); }
    strip([[340, y + 10], [340, Y]], C.greyD, 22); strip([[740, y + 10], [740, Y]], C.greyD, 22); put("yoke", 540, Y);
    const w = lerp(176, 238, sn), h = lerp(74, 8, sn), P = []; for (let i = 0; i <= 14; i++) { const u = i / 7 - 1; P.push([540 + u * w, Y - 30 - h * (1 - u * u)]); } strip(P, C.red, 20, 4); [-1, 1].forEach((q) => circ(540 + q * w, Y - 30, 14, C.ink));
    if (who) who(540, y); put("plat", 540, y, { r: sag }); put("beam", 540, top);
  }
  const crowd = (t, y, up = 0, n = 6) => { const T = on2(t); for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) { const k = (i * 2 + r * 3) % 6, x = 60 + r * 90 + i * 192, b = 10 * Math.sin(T * 7 + i * 2 + r) * (0.4 + up); at2(x, y + r * 120 + b, () => { if (up > 0.5 && (i + r) % 2) { strip([[-70, 10], [-92, -120]], [C.teal, C.must, C.red, C.blue, C.leaf, C.kraft][k], 30); circ(-94, -134, 19, SK); } put("fan" + k, 0, 0); if ((i + r) % 3 === 0) pic("bowler", 0, -146, 158, {}); else if ((i + r) % 3 === 1) pic("topper", 4, -146, 160, {}); }, {}); } };
  const chopper = (t, r, x = 806, y = 756) => { strip([[1180, y + 190], [x + 120, y + 120], [x + 10, y - 6]], C.must, 54); at2(x, y, () => { put("axe", 0, 0); put("fist", 0, 0, { s: 1.25 }); }, { r }); };

  // 1 and 9: the axe goes up
  function hook(u, t) {
    const T = on2(u), w = (T / F) * TAU; bgd("teal"); put("floor", 0, 0); const z = u < 0 ? 0 : pr(t, A("vo01", 8), 0.3, E.back) * (1 - pr(t, A("vo02", 0) - 0.36, 0.05));
    at2(540, 1000, () => { g.translate(-540, -1000);
      const sw = 4 * Math.sin(w * 14); rig(u, 1560 + sw, { who: (x, y) => otis(x, y, 0.92, u, { L: [-168, -60 + 2 * sw], R: [150, u >= 0 && t > A("vo01", 7) && t < 3 ? -330 : -80], look: u >= 0 && t > A("vo01", 5) ? [0.4, -0.9] : [0.1, 0], m: 1.3, brow: 1, front: 0 }) });
      const up = u < 0 ? 0 : keys(t, [[0, 0], [A("vo01", 7) - 0.05, 1, 0.3], [A("vo02", 0) - 0.3, 0, 0.1]]); chopper(t, 0.12 + 0.34 * up + 0.06 * Math.sin(w * 22));
      crowd(u, 1800, 0);
    }, { s: 1 + 0.1 * z });
  }
  const SC = [
    { at: 0, draw: (t) => { hook(t, t); heads(t, [["a1", -1, 99, -0.018], ["a2", -1, 99, 0.012]]); } },
    { at: A("vo02", 0) - 0.3, from: "r", jolt: [A("vo02", 9)], draw: (t) => {
      const T = on2(t); bgd("sky"); circ(930, 760, 0, C.must); at2(900, 700, () => { for (let i = 0; i < 12; i++) at2(0, 0, () => poly([[86, -14], [124, 0], [86, 14]], C.red), { r: (i / 12) * TAU + T * 0.4 }); circ(0, 0, 84, C.cream); circ(0, 0, 76, C.must); }); put("sand", 0, 0);
      put("insula", 440, 1700, { sy: 1 + 0.004 * Math.sin(T * 9) });
      const k = A("vo02", 5), c = A("vo02", 9); if (T > k) { clip(() => { g.beginPath(); g.rect(320, 700, 240, 232); }, () => pic("boy", 440, 1130, 250, { r: 0.05 * Math.sin(T * 7) })); }
      put("td", 860, 1590, { s: drop(t, A("vo02", 3)), r: 0.03 }); arrow(800, 1600, 640, 1630, pr(t, A("vo02", 3), 0.25), C.ink, 10, 0.2);
      put("tc", 870, 985, { s: drop(t, c) * 1.2, r: -0.05 + 0.03 * Math.sin(T * 8) }); if (T > c) arrow(870, 930, 680, 850, pr(t, c + 0.05, 0.25), C.red, 14, -0.3);
      heads(t, [["b1", A("vo02", 2), 99, -0.018], ["b2", A("vo02", 5), 99, 0.012]]);
    } },
    { at: A("vo03", 0) - 0.3, from: "b", draw: (t) => {
      const T = on2(t), sp = 2.05, u = (T - A("vo03", 0)) * sp, n = Math.floor(u), f = u - n; bgd("red"); const sw = 210, sh = 128;
      const P = [[-200, 2100]]; for (let i = -3; i < 9; i++) { const x = 40 + (i - f) * sw, y = 1950 - (i - f) * sh; P.push([x, y], [x + sw, y]); } P.push([1500, 2100]);
      at2(0, 0, () => { g.save(); g.globalAlpha = 0.2; for (let i = 0; i < 6; i++) { const x = mod(i * 260 - u * 90, 1560) - 200; rect(x, 640 + (i % 2) * 260, 120, 170, "#7d1f08", 60); } g.restore(); });
      papr(P, "kraft", { x: -f * sw, y: f * sh }); for (let i = -3; i < 9; i++) { const x = 40 + (i - f) * sw, y = 1950 - (i - f) * sh; rect(x, y + 6, sw, 12, "rgba(60,30,8,.35)"); }
      const st = (i, h) => { const p = clamp(f * 1.6), hop = -70 * Math.sin(p * Math.PI); return [40 + (i + 0.5 + E.io(p) - f) * sw, 1950 - (i + E.io(p) - f) * sh + hop * h]; };
      const [jx, jy] = st(2, 1); at2(jx, jy, () => { [-44, 44].forEach((q, i) => { strip([[q, -90], [q + (i ? 16 : -4), -14 - 30 * Math.sin(f * Math.PI) * i]], C.ink, 20); put("boot", q - 4, -8 - 34 * Math.sin(f * Math.PI) * i); }); at2(0, -72, () => { put("jug", 0, 0, { s: 1.45 }); [-1, 1].forEach((q) => { eye(q * 58, -240, 46, [0.3, -0.7], { lid: 0.24, sk: "#c9673e" }); line([[q * 24, -304], [q * 88, -288]], C.ink, 12); }); mouth(0, -140, 66, 0.55 + 0.3 * Math.sin(T * 12)); }, { r: 0.06 * Math.sin(f * TAU) }); for (let i = 0; i < 4; i++) { const v = mod(T * 1.3 + i / 4, 1); put("dropS", [-170, 170, 140, -130][i], -520 + v * 130 + [0, 30, -50, -40][i], { s: 1.3, a: 1 - v * v }); } });
      const by = A("vo03", 7); if (T > by) { const [x, y] = st(0, 0.8); pic("boy", x - 20 - 500 * (1 - pr(T, by, 0.35)), y + 6, 330, { r: 0.06 * Math.sin(f * TAU + 1) }); }
      heads(t, [["c1", A("vo03", 0), 99, -0.018], ["c2", A("vo03", 5), 99, 0.012]]);
    } },
    { at: A("vo04", 0) - 0.3, from: "l", jolt: [A("vo04", 8)], draw: (t) => {
      const T = on2(t), k = A("vo04", 8), fall = clamp((T - k) / 0.42), fr = clamp((T - A("vo04", 5)) / 0.8); bgd("forest"); put("floor", 0, 0); const y = lerp(1560, 1375, pr(t, A("vo04", 1), 1.3, E.io)) + 900 * fall * fall, sw = 8 * Math.sin(T * 4);
      put("beam", 540, 700); put("wheel", 540, 740, { r: -T * (fall ? 6 : 1.4) }); if (!fall) { line([[566, 760], [540 + sw, y - 330]], "#e8cf9c", 18); if (fr > 0) { const q = lerp(760, y - 330, 0.36); [-1, 1].forEach((d) => { for (let i = 0; i < Math.ceil(fr * 4); i++) line([[553, q + i * 14], [553 + d * (18 + 12 * Math.sin(T * 14 + i)), q - 18 + i * 22]], "#c9a968", 6); }); line([[553, q - 14], [553, q + 60]], "#e8cf9c", 18 - 10 * fr); } } else { line([[566, 760], [556 + 30 * Math.sin(T * 12), 930]], "#e8cf9c", 18); }
      at2(540 + sw, y, () => { strip([[0, -330], [-218, -4]], "#e8cf9c", 12, 3); strip([[0, -330], [218, -4]], "#e8cf9c", 12, 3); [[-104, 0, 0], [104, 0, 1], [0, -164, 2]].forEach(([x, yy, i]) => { pic("box", x, yy + 4, 200, { r: 0.02 * Math.sin(T * 6 + i) }); [-1, 1].forEach((q) => eye(x + q * 34, yy - 104, 25, fr > 0 || fall ? [0, -0.9] : [Math.sin(T * 2 + i), 0.2])); mouth(x, yy - 56, 34, fall ? 1 : fr > 0 ? 0.5 : 0, 1); }); put("plat", 0, 0); }, { r: fall ? 0.25 * fall : 0 });
      if (T > k + 0.42) { const q = clamp((T - k - 0.42) / 0.5); for (let i = 0; i < 8; i++) at2(540 + (i - 3.5) * 110 * (0.6 + 0.6 * q), 1760 - 90 * Math.sin(q * 2.4) * (0.5 + rnd(i)), () => { circ(0, 0, 66, "#fbf4e4"); circ(0, 0, 58, "#cfc6b2"); }, { s: (0.6 + rnd(i * 3) * 0.7) * (1 - 0.35 * q) }); }
      heads(t, [["d1", A("vo04", 0), k - 0.05, -0.018]]); heads(t, [["d2", k, 99, 0.014]]);
    } },
    { at: A("vo05", 0) - 0.36, from: "r", draw: (t) => {
      const T = on2(t), y = lerp(1590, 1385, pr(t, A("vo05", 3), 1.8, E.io)), c = A("vo05", 11), big = pr(t, c - 0.05, 0.25, E.back); bgd("blue"); for (let i = 0; i < 9; i++) at2(540, 620, () => poly([[0, 0], [-60, 1500], [60, 1500]], "rgba(251,246,234,.07)"), { r: -0.9 + i * 0.225 }); put("floor", 0, 0);
      at2(540, 1200, () => { g.translate(-540, -1200); rig(t, y, { top: 690, who: (x, yy) => otis(x, yy, 0.84, t, { L: [-190, big > 0 ? -330 : -200 + 16 * Math.sin(T * 7)], R: [190, -40], look: big > 0 ? [0.4, -0.8] : [0, 0.2], open: big > 0 ? 1 : 0, m: 1.3, brow: 1 }) }); }, { s: 0.94 });
      crowd(t, 1770, big > 0 ? 0 : 0.8); if (T > A("vo05", 3) && T < c) put("nm", 540, 1370, { s: drop(t, A("vo05", 3)), r: -0.02 });
      if (big > 0) { chopper(t, lerp(0.5, 0.7, big), 850, 800); }
      heads(t, [["e1", A("vo05", 0), c, -0.018], ["e2", A("vo05", 2), c, 0.012]]); heads(t, [["e3", c, 99, -0.03]]);
    } },
    { at: A("vo06", 0) - 0.16, from: "r", jolt: [A("vo06", 0), A("vo06", 6)], draw: (t) => {
      const T = on2(t), c = A("vo06", 0), st = A("vo06", 6) - 0.02, d = clamp((T - A("vo06", 2)) / (st - A("vo06", 2))), y = 1440 + 120 * E.in(d) - (T > st ? 10 * Math.sin((T - st) * 30) * hit(T, st, 0.4) : 0), cut = T >= c, sn = pr(T, st - 0.12, 0.12), zb = pr(t, A("vo06", 7), 0.35, E.io); bgd("red"); put("floor", 0, 0);
      const Yk = y - 670; at2(540, 1000, () => { g.translate(-lerp(540, 690, zb), -lerp(1000, Yk + 40, zb));
        rig(t, y, { rope: cut ? 0 : 1, sn, top: 610, who: (x, yy) => otis(x, yy, 0.92, t, { L: d > 0 && T < st + 0.2 ? [-190, -330] : [-165, -70], R: T > st + 0.3 ? [120, -350] : d > 0 ? [190, -330] : [165, -70], look: d > 0 && T < st ? [0, 0.9] : [0, 0.1], open: d > 0 && T < st + 0.2 ? 0.9 : 0, m: 1.5, hat: d > 0 ? 90 * Math.sin(clamp((T - A("vo06", 2)) / 0.75) * Math.PI) : 0, hr: d > 0 ? 0.4 * Math.sin(clamp((T - A("vo06", 2)) / 0.75) * Math.PI) : 0, brow: 1 }) });
        if (T > st && T < st + 1.6) [-1, 1].forEach((q) => { for (let i = 0; i < 4; i++) { const e = clamp((T - st) / 0.35); if (e < 1) line([[540 + q * 250, Yk - 4], [540 + q * (250 + 60 * e), Yk - 40 + i * 28]], C.must, 9 * (1 - e) + 1); } });
        const r = keys(t, [[c - 0.4, 0.5], [c - 0.06, -1.5, 0.1], [c + 0.35, 0.3, 0.4]], E.lin); if (T < st - 0.1) chopper(t, r);
      }, { s: lerp(1, 1.7, zb) });
      if (zb < 0.5) crowd(t, 1800, T > st ? 1 : 0); if (zb > 0.8) { arrow(980, 700, 742, 890, pr(t, A("vo06", 9), 0.25), C.cream, 16, 0.25); }
      heads(t, [["f1", c, A("vo06", 3) - 0.02, -0.03]]); heads(t, [["f2", A("vo06", 3), A("vo06", 7), 0.012], ["f3", A("vo06", 5), A("vo06", 7), -0.012]]); heads(t, [["f4", A("vo06", 7), 99, -0.012]]);
    } },
    { at: A("vo07", 0) - 0.34, from: "b", draw: (t) => {
      const T = on2(t), go = pr(t, A("vo07", 1), 2.0, E.io), c = A("vo07", 9), yes = T >= c - 0.03; bgd("mustard"); put("street", 0, 0); if (yes) pic("rays", 540, 760, 980, { ay: 0.5, r: T * 0.3 });
      put("tower", 540, 1720, { sx: 1.12 }); at2(540, 1720 - 794, () => { pic("sofa", yes ? -110 : 1000, 0, 230); pic("lamp", yes ? 60 : 1000, 0, 110); if (yes) { put("palm", 190, 0, { s: 0.75 }); } });
      const y = lerp(1712, 1720 - 640, go); line([[540, 940], [540, y - 140]], "#8d8a82", 6); at2(540, y, () => { put("car", 0, 0); clip(() => rect(-48, -134, 96, 126, "rgba(0,0,0,0)"), () => { pic("boy", -20, 60, 84); pic("girl", 26, 70, 84); }); });
      if (!yes) { put("s1", 540, 830, { r: -0.03 + 0.02 * Math.sin(T * 5) }); } else { put("s2", 540, 768, { s: drop(t, c), r: 0.02 }); }
      [[150, 300, "boy", 1], [930, 290, "girl", 2]].forEach(([x, w, n, i]) => { const q = pr(T, A("vo07", i), 0.3, E.back) * (1 - 0); if (n === "girl" || T < A("vo07", 4)) pic(n, x, 1880 + 500 * (1 - q), w, { r: 0.03 * Math.sin(T * 6 + i) }); });
      const m = A("vo07", 5) - 0.03; heads(t, [["g1", A("vo07", 1), m, -0.018]]); heads(t, [["g2", m, 99, 0.012], ["g3", A("vo07", 8), 99, -0.012]]);
    } },
    { at: A("vo08", 0) - 0.3, from: "l", jolt: [A("vo08", 10)], draw: (t) => {
      const T = on2(t), k = A("vo08", 10), off = T >= k, y0 = 1740, m = off && T > A("vo08", 11); bgd(off ? "navy" : "blue"); for (let i = 0; i < 26; i++) circ(rnd(i) * 1080, 580 + rnd(i * 3) * 900, 3 + 3 * rnd(i * 7), "rgba(251,246,234,.8)"); circ(160, 740, 74, "#fbf4e4"); circ(160, 740, 66, "#f0dca0"); put("ground", 0, 0); put("condo", 540, y0, { s: 1.06 });
      at2(540, y0, () => { for (let f = 0; f < 8; f++) [-280, -178, 100, 202].forEach((x, i) => { const lit = !off || (f === 7 && i === 0); if (lit && (rnd(f * 9 + i) > 0.2 || off)) { rect(x + 3, -96 - f * 118 + 11, 72, 72, off ? "#e2a53a" : "#f4c65a", 3); } });
        if (off) { const bx = -241, by = -96 - 7 * 118 + 8; clip(() => rect(bx - 36, by + 3, 72, 72, "rgba(0,0,0,0)"), () => { pic("boy", bx - 8, by + 190, 110); pic("candle", bx + 26, by + 76, 14); }); }
        const ry = (v) => -20 - 860 * v; put("lcar", -31, ry(off ? 0.38 : 0.5 + 0.4 * Math.sin(t * 1.3)), {}); put("lcar", 31, ry(off ? 0.28 + 0.6 * pr(t, A("vo08", 11), 1.8, E.io) : 0.5 - 0.4 * Math.sin(t * 1.3)), {}); if (off) { const q = ry(0.38); rect(-55, q - 72, 48, 78, "rgba(16,22,38,.82)", 4); word("?", -31, q - 14, 50, C.must); } }, { s: 1.06 });
      if (m) arrow(960, 1390, 610, 1740 + 1.06 * (-20 - 860 * 0.5), pr(t, A("vo08", 12), 0.3), C.must, 14, 0.25);
      heads(t, [["h1", A("vo08", 2), A("vo08", 11) - 0.03, -0.012]]); heads(t, [["h2", A("vo08", 11), 99, -0.016], ["h3", A("vo08", 13), 99, 0.012]]);
    } },
    { at: A("vo09", 0) - 0.3, from: "r", draw: (t) => {
      hook(t - F, t); const b = F - 0.36; heads(t, [["z1", A("vo09", 0), b, -0.02], ["z2", A("vo09", 1), b, 0.012], ["z3", A("vo09", 2), b, -0.012]]); heads(t, [["a1", b, 99, -0.018], ["a2", b + 0.02, 99, 0.012]]);
    } },
  ];
