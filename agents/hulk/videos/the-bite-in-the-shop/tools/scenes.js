  // ==================== Something took a bite out of this shop ====================
  // A shophouse with a bite in it, then the next, then the next -> the line-up: a rule, and the rain -> Raffles draws a town, 1822 -> a covered path, open to everyone -> KL, 1884, huts turn into brick shops -> upstairs stays, downstairs steps back -> kaki lima, but not that kind of feet -> the tape says it isn't five -> lobby to train, how much stays dry -> the bite again, loops.
  const PICS = ["hut0", "hut1", "hut2", "boy", "mum", "girl", "nurse", "monkey", "dog", "agent", "lobby", "train", "can", "pot", "frock_b", "frock_l", "frock_r", "tree0", "tree1", "hold"];
  const PAPERS = ["blue", "mustard", "red", "teal", "forest", "ink", "kraft", "sky", "cream", "leaf", "navy"];
  const A = (v, i, d = 0) => at(v, i) + d;
  const SK = "#e2ad84", WH = "#fbf6ea";
  const COL = [["#e8745a", "#b8452d", C.teal, "KEDAI KOPI"], [C.must, "#b97d14", C.red, "KEDAI KASUT"], ["#5fb0a6", "#2f7770", C.must, "KEDAI BUKU"], ["#8fb0dd", "#4a6fa8", C.red, "KEDAI UBAT"]];

  function props() {
    const front = ([c, d, sh, nm], bite) => {
      shape("M-300 6V-1010H-230L-190 -1070H-90C-80 -1130 80 -1130 90 -1070H190L230 -1010H300V6Z", c); rect(-300, -1016, 600, 22, WH); rect(-190, -1078, 380, 14, WH); circ(0, -1058, 26, WH); circ(0, -1058, 15, d);
      [-286, -98, 74, 262].forEach((x) => rect(x, -990, 24, 380, d)); [-180, 0, 180].forEach((x, i) => { shape(`M${x - 66} -664V-880C${x - 66} -976 ${x + 66} -976 ${x + 66} -880V-664Z`, WH); shape(`M${x - 54} -672V-878C${x - 54} -958 ${x + 54} -958 ${x + 54} -878V-672Z`, i === 1 ? sh : d); if (i === 1) { rect(x - 3, -950, 6, 278, WH); for (let k = 0; k < 11; k++) rect(x - 46, -868 + k * 17, 92, 5, "rgba(0,0,0,.22)"); } });
      rect(-300, -604, 600, 14, WH); rect(-300, -484, 600, 14, WH); rect(-250, -590, 500, 100, "#1f2327"); word(nm, 0, -512, 74, WH); for (let i = 0; i < 6; i++) { rect(-262 + i * 88, -456, 84, 456, i % 2 ? sh : d); rect(-250 + i * 88, -440, 60, 190, "rgba(0,0,0,.2)"); rect(-250 + i * 88, -230, 60, 200, "rgba(0,0,0,.14)"); } rect(-300, -470, 38, 476, c); rect(262, -470, 38, 476, c);
      if (bite) { g.save(); g.globalCompositeOperation = "destination-out"; ell(96, -96, 262, 262, "#000"); for (let i = 0; i < 9; i++) { const a = Math.PI * (0.98 + i * 0.112); circ(96 + Math.cos(a) * 262, -96 + Math.sin(a) * 262, 57, "#000"); } rect(-166, -100, 600, 200, "#000"); circ(-176, -40, 50, "#000"); g.restore(); }
    };
    COL.forEach((c, i) => { cut("s" + i, [-306, -1130, 306, 8], () => front(c, 1), { dots: 0.26, vol: 0.32, ss: 1.2, edge: 9 }); if (i === 1 || i === 2) cut("w" + i, [-306, -1130, 306, 8], () => front(c, 0), { dots: 0.26, vol: 0.32, ss: 1.2, edge: 9 }); });
    cut("in", [-296, -470, 296, 8], () => { rect(-294, -468, 588, 474, "#3b2c2a"); rect(-294, -468, 588, 60, "#251b1a"); rect(-60, -330, 130, 336, "#7a4a25"); rect(-46, -316, 102, 150, "#f4c65a"); rect(-46, -150, 102, 150, "#5d3518"); [-300, -210].forEach((y) => rect(108, y, 178, 12, "#a9774a")); [0, 1, 2, 3].forEach((i) => { rect(116 + i * 42, -350, 32, 50, [C.red, C.teal, C.must, WH][i], 4); rect(116 + i * 42, -260, 32, 50, [WH, C.must, C.red, C.teal][i], 4); }); circ(5, -420, 26, "#f4c65a"); }, { edge: 0, sh: 0, dots: 0.3, ss: 1.1 });
    [["crA", "#e8745a"], ["crB", C.must], ["crC", "#5fb0a6"]].forEach(([n, c], k) => cut(n, [-34, -30, 34, 30], () => poly([[-30, -6], [-10, -27], [22, -20], [31, 4], [10, 26], [-22, 20]], c), { edge: 5 }));
    // the jaws
    cut("jawU", [-330, -150, 330, 80], () => { shape("M-320 -140H320V-30H-320Z", C.red); for (let i = 0; i < 7; i++) shape(`M${-318 + i * 91} -34H${-232 + i * 91}V30C${-232 + i * 91} 78 ${-318 + i * 91} 78 ${-318 + i * 91} 30Z`, WH); }, { edge: 8 });
    // the suspects
    cut("rule", [-170, -470, 170, 10], () => { rect(-150, -440, 300, 430, "#fff9ea"); rect(-168, -466, 336, 52, "#e9d3a4", 26); rect(-168, -34, 336, 44, "#e9d3a4", 22); word("RULE", 0, -330, 104, C.red); [-290, -262, -90, -64].forEach((y, i) => rect(-110, y, i % 2 ? 160 : 220, 10, "rgba(30,34,38,.35)", 5)); circ(96, -78, 26, C.red); });
    cut("cloud", [-260, -250, 260, 20], () => { ell(-130, -70, 120, 80, "#c9d6e2"); ell(130, -70, 120, 80, "#c9d6e2"); ell(-50, -140, 120, 104, "#dfe8f0"); ell(80, -130, 104, 90, "#dfe8f0"); rect(-150, -100, 300, 110, "#c9d6e2", 40); });
    cut("shoe", [-30, -30, 70, 14], () => { shape("M-26 12V-28H22C24 -6 66 -12 66 12Z", C.red); rect(-26, 4, 92, 10, WH); }, { edge: 5, vol: 0.3 });
    cut("shoeB", [-30, -30, 70, 14], () => { shape("M-26 12V-28H22C24 -6 66 -12 66 12Z", C.ink); }, { edge: 5, vol: 0.3 });
    // Raffles
    cut("r_head", [-100, -130, 100, 110], () => { ell(-82, 0, 17, 24, "#c78f68"); ell(82, 0, 17, 24, "#c78f68"); shape("M-78 -40C-78 -110 78 -110 78 -40V24C78 74 40 100 0 100C-40 100 -78 74 -78 24Z", SK); shape("M-94 30C-104 -40 -104 -122 -20 -126C40 -136 104 -110 98 -40C98 0 96 20 88 36L76 -20C70 -70 20 -82 -10 -70C-40 -60 -66 -50 -74 -14Z", "#8a5a34"); ell(0, 22, 14, 18, "#cf9468"); }, { edge: 8 });
    cut("cravat", [-60, -30, 60, 80], () => { shape("M-56 -24H56V16H-56Z", WH); shape("M-30 10H30L18 76H-18Z", WH); }, { edge: 4 });
    cut("fist", [-26, -26, 26, 26], () => circ(0, 0, 24, SK), { edge: 5, vol: 0.5 });
    sheet("plan", "cream", rag(-300, -330, 300, 330, 12, 9), { then: () => { g.lineCap = "round"; shape("M-300 200C-160 120 -60 260 60 190C160 130 220 190 300 150V330H-300Z", "#8fc7c0"); for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { const x = -262 + c * 108, y = -290 + r * 104; rect(x, y, 90, 74, [C.red, C.must, "#d98e5f"][(r * 2 + c) % 3]); rect(x, y + 74, 90, 9, C.ink); } } });
    // the covered path
    cut("upper", [-600, -480, 600, 10], () => { for (let i = 0; i < 4; i++) { const x = -600 + i * 300, [c, d, sh] = COL[i]; rect(x, -470, 300, 480, c); rect(x, -470, 300, 20, WH); rect(x, -40, 300, 14, WH); [52, 166].forEach((q) => { shape(`M${x + q} -110V-330C${x + q} -410 ${x + q + 84} -410 ${x + q + 84} -330V-110Z`, WH); shape(`M${x + q + 9} -118V-330C${x + q + 9} -394 ${x + q + 75} -394 ${x + q + 75} -330V-118Z`, sh); rect(x + q + 39, -386, 6, 268, WH); }); rect(x + 292, -470, 8, 480, d); } }, { dots: 0.22, vol: 0.25, ss: 1.1 });
    cut("col", [-44, -700, 44, 6], () => { rect(-30, -700, 60, 700, WH); rect(-42, -700, 84, 34, "#e4d6b8"); rect(-42, -40, 84, 46, "#e4d6b8"); }, { dots: 0.3, vol: 0.45 });
    // a small brick shop for KL
    COL.forEach(([c, d, sh], i) => cut("k" + i, [-124, -470, 124, 6], () => { rect(-114, -400, 228, 406, c); poly([[-122, -396], [122, -396], [96, -466], [-96, -466]], "#a9432a"); [-60, 60].forEach((x) => { rect(x - 34, -360, 68, 116, WH); rect(x - 27, -353, 54, 102, sh); rect(x - 3, -353, 6, 102, WH); }); rect(-114, -214, 228, 12, WH); rect(-90, -190, 180, 196, "#33262a"); rect(-26, -130, 52, 136, d); rect(-114, -202, 22, 208, WH); rect(92, -202, 22, 208, WH); }, { dots: 0.25, vol: 0.35 }));
    cut("hand", [-40, -60, 40, 50], () => { rect(-34, -56, 68, 96, SK, 28); }, { edge: 5 });
    // the side view: two floors, one street
    cut("up", [-330, -420, 330, 8], () => { rect(-310, -330, 620, 336, "#e8745a"); poly([[-328, -324], [328, -324], [250, -414], [-250, -414]], "#a9432a"); rect(-310, -20, 620, 26, WH); rect(236, -250, 60, 150, WH); rect(244, -242, 44, 134, C.teal); }, { dots: 0.28, vol: 0.35, ss: 1.2 });
    cut("down", [-330, -430, 130, 8], () => { rect(-310, -424, 430, 430, C.must); rect(90, -424, 30, 430, "#b97d14"); rect(-310, -424, 430, 14, WH); }, { dots: 0.28, vol: 0.35, ss: 1.2 });
    cut("tapeb", [-84, -84, 84, 84], () => { rect(-80, -80, 160, 160, C.red, 34); circ(0, 0, 56, WH); }, {});
    // the way to the train
    cut("roof", [-420, -470, 420, 6], () => { [-360, -120, 120, 360].forEach((x) => rect(x - 12, -430, 24, 436, C.greyD)); shape("M-414 -424L-390 -466H390L414 -424Z", C.teal); rect(-414, -430, 828, 16, WH); }, { dots: 0.25, vol: 0.3, ss: 1.1 });
    cut("stn", [-300, -520, 300, 6], () => { rect(-280, -400, 560, 406, "#566a92"); rect(-300, -430, 600, 40, WH); rect(-150, -516, 300, 82, C.red); word("LRT", 0, -454, 70, WH); rect(-240, -350, 480, 200, "#23365c"); }, { dots: 0.25, vol: 0.3 });
    sheet("floor", "ink", rag(-60, 1700, 1140, 2040, 3)); sheet("ground", "forest", rag(-60, 1640, 1140, 2040, 4)); sheet("mud", "kraft", rag(-60, 1600, 1140, 2040, 8)); sheet("road", "ink", rag(-60, 1560, 1140, 2040, 6));
    label("a1", "SOMETHING BIT", 148, "cream"); label("a2", "THIS SHOP.", 148, "red", C.cream); label("a3", "AND THE NEXT ONE.", 122, "mustard"); label("a4", "AND THE NEXT.", 132, "ink", C.cream);
    label("b1", "WHO DID IT?", 160, "cream"); label("b2", "A RULE.", 172, "red", C.cream); label("b3", "AND THE RAIN.", 134, "mustard");
    label("c1", "1822", 180, "mustard"); label("c2", "RAFFLES HAS A PLAN.", 108, "cream"); label("nm", "STAMFORD RAFFLES", 62, "ink", C.cream, { al: 0.5 });
    label("d1", "A COVERED PATH,", 126, "cream"); label("d2", "OPEN TO EVERYONE.", 118, "red", C.cream);
    label("e1", "1884: KUALA LUMPUR", 108, "cream"); label("e2", "GETS THE SAME IDEA.", 110, "red", C.cream); label("cp", "COPIED!", 120, "mustard", C.ink, { al: 0.5 });
    label("f1", "UPSTAIRS STAYED.", 122, "cream"); label("f2", "DOWNSTAIRS", 132, "ink", C.cream); label("f3", "STEPPED BACK.", 132, "mustard");
    label("g1", "KAKI LIMA", 172, "cream"); label("g2", "= FIVE FEET", 150, "ink", C.cream); label("g3", "NOT THAT KIND.", 134, "cream");
    label("h1", "MEASURE ONE.", 140, "cream"); label("h2", "OFTEN NOT FIVE.", 132, "ink", C.cream);
    label("i1", "LOBBY TO TRAIN:", 126, "cream"); label("i2", "HOW MUCH", 132, "ink", C.cream); label("i3", "STAYS DRY?", 132, "red", C.cream); label("dry", "DRY", 54, "teal", C.cream, { al: 0.5 }); label("wet", "WET", 54, "red", C.cream, { al: 0.5 });
    label("z1", "FOLLOW", 132, "ink", C.cream); label("z2", "SENANGHOMES", 132, "red", C.cream); label("z3", "for more information like this", 66, "cream", C.ink, { f: "CaveatBrush" });
  }
  const rain = (T, x0, x1, y0, y1, n, sd = 1) => { for (let i = 0; i < n; i++) { const u = mod(T * (1.7 + 0.5 * rnd(i * 5 + sd)) + rnd(i * 3 + sd), 1), x = lerp(x0, x1, rnd(i * 7 + sd)), y = lerp(y0, y1 - 46, u); line([[x, y], [x - 10, y + 46]], "#2c62b8", 9); line([[x, y], [x - 10, y + 46]], "#cfe2f5", 4); } };

  // one shophouse; its two outer windows are eyes
  function shop(i, x, y, t, o = {}) { const T = on2(t); at2(x, y, () => { put("in", 0, 0); put((o.whole ? "w" : "s") + i, 0, 0); [-180, 180].forEach((q) => eye(q, -806, 47, o.look || [0.2, 0.95], { lid: Math.max(o.lid || 0, blink(t, 1.1 + i * 0.7)), sk: COL[i][1] })); [-180, 180].forEach((q) => line([[q - 46, -884 + (q < 0 ? -2 : -14)], [q + 46, -884 + (q < 0 ? -14 : -2)]], C.ink, 13)); }, { sy: 1 + (o.sq || 0), sx: 1 - (o.sq || 0) * 0.5 }); }
  function hook(u, t) {
    const T = on2(u), hm = u < 0; bgd("blue"); const c1 = A("vo01", 10), c2 = A("vo01", 14), cam = hm ? 0 : 616 * (pr(t, A("vo01", 8), 0.36, E.io) + pr(t, A("vo01", 12), 0.32, E.io));
    at2(0, 0, () => { for (let i = 0; i < 4; i++) pic(i % 2 ? "tree0" : "tree1", mod(i * 420 - cam * 0.5, 1680) - 260, 1720, 330); }, { a: 1 }); put("floor", 0, 0);
    g.save(); g.translate(-cam, 0); const cr = ["crA", "crB", "crC"];
    for (let k = -1; k < 4; k++) { const i = mod(k, 4), c = k === 1 ? c1 : k === 2 ? c2 : -9, whole = !hm && (k === 1 || k === 2) ? t < c + 0.06 : (hm && (k === 1 || k === 2)); shop(i, 540 + k * 616, 1720, u, { whole, look: whole ? [-0.8, 0.5] : [0.25, 0.9], sq: hm ? 0 : -0.05 * hit(t, c, 0.35) });
      if (!whole) { const x = 540 + k * 616; [[-70, 1770, 0.3, 1.2], [60, 1800, 1.4, 0.9], [170, 1764, 2.2, 1.3], [250, 1816, 0.8, 0.8]].forEach(([dx, y, r, s], j) => put(cr[i % 3], x + dx, y, { r, s })); const n = 3; for (let j = 0; j < n; j++) { const v = mod((T / F) * 24 + j / n, 1); put(cr[i % 3], x + [-120, 60, 240][j], 1420 + 330 * v * v + (j === 1 ? -90 : 0), { r: v * 5 + j, s: 0.7, a: clamp((1 - v) * 6) }); } }
      if (c > 0 && !hm) { const q = t - c; if (q > -0.2 && q < 0.42) { const sh = q < 0 ? 1 - E.in(clamp((q + 0.2) / 0.2)) : E.in(clamp((q - 0.14) / 0.28)); const x = 636 + k * 616; put("jawU", x, 1350 - 560 * sh * (q > 0 ? 0 : 1) + (q > 0 ? 560 * sh : 0)); put("jawU", x, 1640 + 420 * sh, { sy: -1 }); } }
    } g.restore();
  }
  // the side view: how far the ground floor stands back, in px
  const GX = 850; // the pillar and the edge of upstairs
  function side(t, back, o = {}) { const T = on2(t), y = 1640;
    const bob = o.walk ? 8 * Math.abs(Math.sin(T * 14)) : 0; at2(GX - 120 - back, y - bob, () => { put("down", 0, 0); [-1, 1].forEach((q) => eye(-90 + q * 62, -262, 46, o.look || [0.7, 0], { lid: blink(t, 0.8), sk: "#b97d14" })); mouth(-90, -168, 60, o.open || 0, o.m ?? 1); if (o.feet) [-230, -20].forEach((q, i) => put("shoeB", q, 10 + (i ? bob : -bob) * 0.8, { s: 1.6 })); });
    at2(GX - 310, 1210 - 0, () => { put("up", 0, 0); [-1, 1].forEach((q) => eye(-60 + q * 74, -196, 54, o.lookU || [0.3, 0.7], { lid: blink(t, 1.9), sk: "#b8452d" })); mouth(-60, -92, 74, o.openU || 0, o.mU ?? 1); }, { r: o.rU || 0 });
    if (o.pil !== 0) at2(GX - 26, y + 4, () => put("col", 0, 0, { sy: 0.62 * (o.pil ?? 1) }));
  }
  const person = (n, x, y, w, t, k = 0, f = 1) => pic(n, x, y - 10 * Math.abs(Math.sin(on2(t) * 8 + k)), w, { r: 0.05 * Math.sin(on2(t) * 8 + k), f });

  const SC = [
    { at: 0, jolt: [A("vo01", 10), A("vo01", 14)], draw: (t) => { hook(t, t); const b = A("vo01", 8), c = A("vo01", 12); heads(t, [["a1", -1, b, -0.018], ["a2", -1, b, 0.012]]); heads(t, [["a3", b, 99, 0.012], ["a4", c, 99, -0.014]]); } },
    { at: A("vo02", 0) - 0.34, from: "r", jolt: [A("vo02", 4)], draw: (t) => {
      const T = on2(t), a = A("vo02", 4), b = A("vo02", 7); bgd("cream"); for (let i = 0; i < 9; i++) { rect(0, 560 + i * 130, 1080, 7, "rgba(30,34,38,.32)"); rect(0, 625 + i * 130, 1080, 3, "rgba(30,34,38,.2)"); } put("floor", 0, 0);
      const h = 700 * (1 - pr(T, a, 0.3, E.back)); at2(310, 1730 + h, () => { [-60, 60].forEach((q) => { strip([[q, -150], [q, -12]], C.ink, 26); put("shoe", q - 6, -8); }); at2(0, -130, () => { put("rule", 0, 0, { s: 1.35 }); [-1, 1].forEach((q) => eye(q * 62, -306, 42, [0.7 * Math.sin(T * 5), 0], { sk: "#fff9ea", lid: blink(t, 0.4) })); mouth(0, -200, 62, 0, -1); }, { r: 0.03 * Math.sin(T * 5) }); });
      const v = pr(T, b, 0.35, E.back); if (v > 0) { at2(770, 1200 - 600 * (1 - v), () => { rain(T, -200, 210, 20, 540, 34, 4); put("cloud", 0, 0, { s: 1.1 }); [-1, 1].forEach((q) => eye(q * 72, -120, 46, [-0.8, 0.1], { sk: "#c9d6e2", lid: blink(t, 1.3) })); mouth(0, -46, 56, 0, -1); }); ell(770, 1746, 210 * v, 30, "#5b8fd6"); }
      heads(t, [["b1", A("vo02", 0), a, -0.018]]); heads(t, [["b2", a, 99, -0.018], ["b3", b, 99, 0.012]]);
    } },
    { at: A("vo03", 0) - 0.36, from: "l", draw: (t) => {
      const T = on2(t), u = pr(t, A("vo03", 2) - 0.05, 0.4, E.io); bgd("forest"); put("floor", 0, 0);
      if (u > 0) { at2(720, 960, () => { clip(() => { g.beginPath(); g.rect(-340, -360, 680, 720 * u + 20); }, () => put("plan", 0, 0)); }, { r: 0.03 }); }
      at2(310, 1790, () => { [-54, 54].forEach((q) => { strip([[q, -250], [q, -16]], "#e9dfc8", 60); put("shoeB", q - 14, -8, { s: 1.7 }); }); pic("frock_l", -118, -760, 118, { ay: 0.05, r: 0.08 }); pic("frock_b", 0, -210, 330); const r = lerp(-0.3, -1.45, u); if (u > 0) pic("frock_r", 104, -740, 120, { ay: 0.06, r }); else pic("frock_r", 118, -760, 118, { ay: 0.05, r: -0.08 }); if (u > 0) put("fist", 104 - Math.sin(r) * 350, -740 + Math.cos(r) * 350, { s: 1.4 }); put("cravat", 0, -770, { s: 1.1 }); at2(0, -880, () => { put("r_head", 0, 0, { s: 1.25 }); [-1, 1].forEach((q) => { eye(q * 42, -14, 30, [0.8, 0.15], { lid: blink(t, 0.6), sk: SK }); line([[q * 20, -60], [q * 68, -64]], "#6a4222", 12); }); mouth(0, 70, 44, 0, 1); }, { r: 0.02 * Math.sin(T * 4) }); });
      put("nm", 310, 1500, { s: drop(t, A("vo03", 1)), r: -0.03 }); heads(t, [["c1", A("vo03", 0), 99, -0.018], ["c2", A("vo03", 2), 99, 0.012]]);
    } },
    { at: A("vo03", 4) - 0.28, from: "r", draw: (t) => {
      const T = on2(t), sc = -26 * t; bgd("sky"); rect(-20, 1000, 1120, 720, "#4a352f"); for (let k = -1; k < 5; k++) { const x = mod(k * 300 + sc, 1500) - 250; rect(x + 50, 1200, 130, 520, ["#7a4a25", "#5d3f63", "#3d6a64"][mod(k, 3)]); rect(x + 64, 1216, 102, 200, "#f4c65a"); rect(x + 196, 1260, 80, 150, "#f4c65a"); }
      put("floor", 0, 0); const t0 = A("vo03", 4) - 0.6, go = [["mum", 0, 200, 190, 1, 0], ["boy", 0.5, 170, 250, 1, 1], ["agent", 0.3, -190, 230, -1, 2], ["girl", 1.2, 200, 240, 1, 3], ["nurse", 1.0, -150, 180, -1, 4], ["dog", 1.9, 330, 250, 1, 5], ["monkey", 2.2, 300, 280, 1, 6]];
      go.forEach(([n, d, v, w, f, k]) => { const s0 = v > 0 ? [260, -20, 0, -180, 0, -420, -460][k] : [0, 0, 900, 0, 1160][k]; person(n, s0 + v * (T - t0), 1745, w, t, k, f); });
      for (let k = 0; k < 5; k++) put("col", mod(k * 300 + sc, 1500) - 200, 1756); const X = mod(sc, 1200); put("upper", X - 600, 1010); put("upper", X + 600, 1010);
      rain(T, 0, 1100, 520, 1000, 26, 2); rain(T, 0, 1100, 1700, 1960, 16, 9);
      heads(t, [["d1", A("vo03", 9) - 0.1, 99, -0.018], ["d2", A("vo03", 11), 99, 0.012]]);
    } },
    { at: A("vo04", 0) - 0.32, from: "b", jolt: [A("vo04", 5, 0.3)], draw: (t) => {
      const T = on2(t); bgd("mustard"); [[90, 200], [860, 260], [520, 230]].forEach(([x, w], i) => pic(i % 2 ? "tree0" : "tree1", x, 1620, w)); at2(200 + 6 * T, 760, () => put("cloud", 0, 0, { s: 0.8 })); at2(1010 - 10 * T + 60, 900, () => put("cloud", 0, 0, { s: 0.55 })); at2(800, 730, () => { for (let i = 0; i < 12; i++) at2(0, 0, () => poly([[94, -16], [136, 0], [94, 16]], C.red), { r: (i / 12) * TAU + T * 0.4 }); circ(0, 0, 92, WH); circ(0, 0, 84, C.red); [-1, 1].forEach((q) => eye(q * 28, -8, 24, [-0.4, 0.8], { lid: blink(t, 1.2), sk: C.redS })); mouth(0, 38, 34, 0, 1); }); put("mud", 0, 0);
      [0, 1, 2, 3].forEach((i) => { const x = 146 + i * 263, c = A("vo04", 5) + i * 0.16, q = (T - c) / 0.2; if (q < 0) pic("hut" + (i % 3), x, 1712, 262, { r: 0.015 * Math.sin(T * 9 + i) + (q > -0.6 ? 0.05 * Math.sin(T * 40) : 0) }); else { const s = 1 + 0.25 * hit(T, c, 0.3); at2(x, 1720, () => { put("k" + i, 0, 0, { sx: 1.12, sy: 1.5 }); [-1, 1].forEach((e) => eye(e * 67, -452, 29, [0, 0.2], { lid: blink(t, i * 0.6), sk: COL[i][1] })); }, { sy: s, sx: 2 - s }); if (q < 2.2) for (let j = 0; j < 5; j++) at2(x + (j - 2) * 62 * (0.6 + q * 0.4), 1720 - 70 * rnd(j + i * 9) * q, () => { circ(0, 0, 40, WH); circ(0, 0, 34, "#d8c39a"); }, { s: clamp(1.4 - q * 0.6) }); } });
      const u = pr(t, A("vo04", 8) - 0.15, 0.35, E.out); if (u > 0) { at2(560, lerp(-300, 860, u), () => { put("plan", 0, 0, { s: 0.62 }); pic("hold", 170, -80, 170, { r: 0.4 }); }, { r: -0.06 + 0.02 * Math.sin(T * 5) }); }
      if (T > A("vo04", 10)) put("cp", 300, 1010, { s: drop(t, A("vo04", 10)), r: -0.12 });
      heads(t, [["e1", A("vo04", 0), 99, -0.018], ["e2", A("vo04", 6), 99, 0.012]]);
    } },
    { at: A("vo05", 0) - 0.3, from: "r", draw: (t) => {
      const T = on2(t), a = A("vo05", 5), b = lerp(0, 330, pr(t, a, 0.9, E.io)), mv = T > a && T < a + 0.9, d = T > a + 0.8; bgd("sky"); put("ground", 0, 0); 
      at2(620, 1640, () => { g.translate(-620, -1640); rain(T, GX + 40, 1100, 620, 1660, 26, 3); side(t, b, { walk: mv, feet: T > a - 0.1, look: mv ? [-0.8, 0] : [0.8, -0.3], open: mv ? 0.5 : 0, lookU: T > a ? [-0.1, 0.9] : [0.8, 0.1], openU: T > A("vo05", 2) && T < a ? 0.5 : 0, pil: pr(t, a + 0.5, 0.3, E.back) });
      if (d) person("boy", lerp(1250, 672, pr(t, a + 0.7, 0.55, E.out)), 1650, 210, t, 0, -1); }, { s: 1.16 });
      heads(t, [["f1", A("vo05", 1), a, -0.018]]); heads(t, [["f2", a, 99, 0.012], ["f3", A("vo05", 6), 99, -0.012]]);
    } },
    { at: A("vo06", 0) - 0.36, from: "l", jolt: [A("vo06", 8)], draw: (t) => {
      const T = on2(t), k = A("vo06", 5), n = A("vo06", 7), up = pr(T, k, 0.3, E.back); bgd("red"); for (let i = 0; i < 14; i++) at2(540, 1200, () => poly([[0, 0], [-70, 1500], [70, 1500]], "rgba(255,220,180,.13)"), { r: (i / 14) * TAU + T * 0.1 }); put("floor", 0, -70);
      const sad = T > n, y = 1690 - 150 * up; const hp = sad ? 0 : 16 * Math.abs(Math.sin(T * 9)); for (let i = 0; i < 5; i++) { const x = 540 + (i - 2) * 104, ph = sad ? 0 : Math.sin(T * 9 + i * 1.3); if (up > 0.1) { strip([[x, y - 60 - hp], [x + 14 * ph, y + 70], [x, 1740 - 34 * Math.max(0, ph)]], ["#e2ad84", "#8a5a38", "#c98a5c"][i % 3], 40); put(i % 2 ? "shoe" : "shoeB", x - 10, 1744 - 34 * Math.max(0, ph), { s: 1.35 }); } }
      at2(540, y - hp, () => { at2(0, 0, () => { put("k1", 0, 0, { s: 2.05 }); [-1, 1].forEach((e) => { eye(e * 123, -612, 58, sad ? [0, 0.9] : [0.3 * Math.sin(T * 6), 0.1], { lid: sad ? 0.3 : blink(t, 0.9), sk: "#b97d14" }); }); mouth(0, -478, 80, 0, sad ? -1 : 1.4); }, { r: sad ? 0 : 0.03 * Math.sin(T * 9) }); });
      if (T > n) { const q = pr(t, n, 0.16), q2 = pr(t, n + 0.14, 0.16); [[[180, 760], [900, 1700], q], [[900, 760], [180, 1700], q2]].forEach(([a, b, u]) => { if (u > 0) { const e = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; line([a, e], WH, 62); line([a, e], C.ink, 42); } }); }
      heads(t, [["g1", A("vo06", 3), n, -0.018], ["g2", k, n, 0.012]]); heads(t, [["g3", n, 99, -0.02]]);
    } },
    { at: A("vo07", 0) - 0.36, from: "b", draw: (t) => {
      const T = on2(t), a = A("vo07", 3), b = A("vo07", 7), U = 56, w = keys(t, [[0, 5], [a - 0.05, 5], [a + 0.3, 3.6, 0.3], [b - 0.1, 3.6], [b + 0.25, 7.2, 0.3]], E.io) * U, ex = pr(t, A("vo07", 1), 0.35, E.out); bgd("teal"); put("ground", 0, 0);
      at2(620, 1640, () => { g.translate(-620, -1640); side(t, w + 52, { look: [0.9, 0.7], open: T > b ? 0.6 : 0, feet: 1, walk: (T > a && T < a + 0.3) || (T > b && T < b + 0.3), lookU: [0.1, 1], mU: T > a ? -1 : 1, pil: 1 });
      const wx = GX - 52 - w + 52, y = 1560; if (ex > 0) { const x0 = GX - 52, L = Math.min(9 * U, w + 0.62 * U) * ex; clip(() => { g.beginPath(); g.rect(x0 - L, y - 80, L + 60, 170); }, () => { rect(x0 - 9 * U, y - 34, 9 * U, 68, "#fbf4e4"); rect(x0 - 9 * U, y - 28, 9 * U, 56, C.must); for (let i = 0; i <= 18; i++) rect(x0 - i * U / 2 - 2, y - 28, 4, i % 2 ? 16 : 28, C.ink); for (let i = 1; i < 9; i++) { if (i === 5) circ(x0 - i * U + 0, y + 6, 26, C.red); word(String(i), x0 - i * U, y + 20, 36, i === 5 ? WH : C.ink); } }); at2(x0 + 86, y, () => { put("tapeb", 0, 0); [-1, 1].forEach((q) => eye(q * 24, -8, 21, [-0.8, 0])); mouth(0, 26, 26, 0, T > a ? -1 : 1); }); } }, { s: 1.16 });
      heads(t, [["h1", A("vo07", 1), 99, -0.018], ["h2", A("vo07", 7), 99, 0.012]]);
    } },
    { at: A("vo08", 0) - 0.36, from: "r", draw: (t) => {
      const T = on2(t), a = A("vo08", 5), u = clamp((T - a) / (fin("vo08") - a)), X = lerp(250, 2750, E.io(u)), cx = clamp(X, 250, 2620), wet = (x) => (x > 1290 && x < 2010 ? 1 : 0); bgd("sky"); rain(T, 0, 1100, 760, 1180, 44, 5); [[230, 700, 1], [800, 760, 0.86]].forEach(([x, y, k], i) => at2(x + 16 * Math.sin(T * 1.5 + i), y, () => { put("cloud", 0, 0, { s: k }); [-1, 1].forEach((q) => eye(q * 62 * k, -112 * k, 38 * k, [0, 0.9], { lid: blink(t, i), sk: "#c9d6e2" })); mouth(0, -44 * k, 50 * k, 0, 1.3); })); put("road", 0, 40);
      g.save(); g.translate(420, 1660); g.scale(1.2, 1.2); g.translate(-cx, -1610); rain(T, 1320, 2000, 1120, 1600, 44, 8); pic("tree0", 1520, 1600, 330); pic("tree1", 1880, 1600, 300); pic("lobby", 250, 1610, 640); put("roof", 880, 1610, { s: 1 }); put("roof", 2430, 1610); at2(2900, 1610, () => { put("stn", 0, 0); pic("train", 0, -4, 640); });
      person("boy", X, 1630, 230, u > 0 && u < 1 ? t : 0, 0); if (wet(X)) { for (let i = 0; i < 5; i++) { const v = mod(T * 2.4 + i / 5, 1); circ(X + (i - 2) * 46 * (0.5 + v), 1290 - 60 * Math.sin(v * Math.PI), 9, "#2c62b8"); } } g.restore();
      // the strip fills as they walk
      if (u > 0) { const px = (x) => 100 + ((x - 250) / 2500) * 880, y = 1784; rect(92, y - 38, 896, 76, WH, 12); const seg = (p, q, c, n) => { const e = Math.min(px(X), px(q)); if (e > px(p)) { rect(px(p), y - 30, e - px(p), 60, c, 6); if (e - px(p) > 130) put(n, (px(p) + e) / 2, y + 2); } }; seg(250, 1290, C.teal, "dry"); seg(1290, 2010, C.red, "wet"); seg(2010, 2750, C.teal, "dry"); }
      const m = A("vo08", 12) - 0.03; heads(t, [["i1", a, m, -0.018]]); heads(t, [["i2", m, 99, -0.016], ["i3", A("vo08", 16), 99, 0.012]]);
    } },
    { at: A("vo09", 0) - 0.3, from: "l", draw: (t) => {
      hook(t - F, t); const b = F - 0.36; heads(t, [["z1", A("vo09", 0), b, -0.02], ["z2", A("vo09", 1), b, 0.012], ["z3", A("vo09", 2), b, -0.012]]); heads(t, [["a1", b, 99, -0.018], ["a2", b + 0.02, 99, 0.012]]);
    } },
  ];
