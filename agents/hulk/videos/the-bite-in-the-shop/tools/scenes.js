  // ==================== Something took a bite out of this shop ====================
  // A shoplot with a bite in it, then the next, then the next -> you may be buying the hole -> kaki lima, the covered path -> inside your lot, but no wall -> no boxes, racks or stock -> tables need a permit -> measure to the pillars, then to the door -> the bit in between is for feet -> the bite again, loops.
  const PICS = ["boy", "mum", "girl", "nurse", "monkey", "dog", "agent", "tree0", "tree1", "me_tada", "me_pick", "me_worry", "me_grump", "me_up", "box", "rack", "sack", "can", "brick0", "brick1", "noodles", "steam", "clip", "rubber", "cup", "tape"];
  const PAPERS = ["blue", "mustard", "red", "teal", "forest", "ink", "kraft", "sky", "cream", "leaf", "navy"];
  const A = (v, i, d = 0) => at(v, i) + d;
  const SK = "#e2ad84", WH = "#fbf6ea";
  const SKS = ["#c98a5c", "#8a5a38", "#e2ad84", "#a86e44"], TRO = ["#23365c", C.teal, "#7a3b2a", "#3b3f49", C.leaf, "#8b6239"];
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
    for (let k = 0; k < 6; k++) cut("leg" + k, [-30, -8, 62, 310], () => { rect(-24, -6, 48, 196, TRO[k], 8); rect(-16, 184, 32, 96, SKS[k % 4]); shape("M-18 270H20C24 286 54 284 56 304H-20Z", SKS[k % 4]); rect(-22, 296, 80, 11, [C.red, C.ink, C.blue][k % 3], 5); line([[14, 274], [26, 296]], [C.red, C.ink, C.blue][k % 3], 7); }, { edge: 5, dots: 0.3, vol: 0.4 });
    // the shop cut open from the side: 0 is the back wall, 560 the door, 860 the pillars
    cut("sect", [-20, -850, 890, 8], () => { rect(0, -400, 560, 406, "#4a352f"); rect(0, -400, 560, 44, "#33241f"); [-270, -170].forEach((y) => { rect(40, y, 300, 12, "#a9774a"); for (let i = 0; i < 6; i++) rect(50 + i * 48, y - 58, 36, 58, [C.red, C.teal, C.must, WH, C.blue, C.pink][(i + (y < -200 ? 2 : 0)) % 6], 4); }); rect(40, -84, 300, 90, "#7a4a25"); circ(420, -352, 24, "#f4c65a"); rect(536, -400, 26, 406, C.teal); rect(548, -330, 14, 330, C.tealS);
      rect(0, -800, 870, 404, "#e8745a"); rect(0, -430, 870, 34, WH); poly([[-18, -796], [888, -796], [820, -846], [40, -846]], "#a9432a"); rect(0, -430, 14, 436, "#b8452d"); rect(818, -400, 50, 406, WH); rect(806, -400, 74, 26, "#e4d6b8"); rect(806, -26, 74, 32, "#e4d6b8"); [[90, 0], [700, 0]].forEach(([x]) => { rect(x, -730, 96, 170, WH); rect(x + 10, -720, 76, 150, C.teal); rect(x + 44, -720, 8, 150, WH); }); }, { dots: 0.26, vol: 0.32, ss: 1.2 });
    cut("table", [-230, -300, 230, 10], () => { rect(-22, -250, 44, 220, "#4c4a47"); rect(-110, -34, 220, 36, "#4c4a47", 14); rect(-220, -292, 440, 52, WH, 24); rect(-220, -262, 440, 16, "#d8c9aa", 8); }, { dots: 0.3 });
    cut("para", [-430, -780, 430, 6], () => { rect(-12, -700, 24, 706, "#6b4420"); shape("M-420 -430C-400 -640 -200 -770 0 -770C200 -770 400 -640 420 -430Z", C.must); [[-420, -260, -60], [-100, 100, 0], [260, 420, 60]].forEach(([a, b, c]) => shape(`M${a} -430C${a * 0.9} -640 ${c * 1.2 - 40} -770 0 -770C${c * 1.2 + 40} -770 ${b * 0.9} -640 ${b} -430Z`, WH)); for (let i = 0; i < 7; i++) shape(`M${-420 + i * 120} -434H${-300 + i * 120}C${-306 + i * 120} -384 ${-414 + i * 120} -384 ${-420 + i * 120} -434Z`, i % 2 ? WH : C.must); }, { ss: 1.1, dots: 0.26, vol: 0.4 });
    cut("stool", [-90, -190, 90, 8], () => { shape("M-66 -176H66L82 4H54L44 -120H-44L-54 4H-82Z", C.red); rect(-76, -186, 152, 34, "#f0684a", 12); }, { dots: 0.3 });
    cut("shoe", [-30, -30, 70, 14], () => { shape("M-26 12V-28H22C24 -6 66 -12 66 12Z", C.red); rect(-26, 4, 92, 10, WH); }, { edge: 5, vol: 0.3 });
    cut("sale", [-150, -74, 150, 74], () => { rect(-146, -70, 292, 140, C.must, 14); word("FOR SALE", 0, 26, 72, C.ink); }, { edge: 7 });
    cut("lulus", [-140, -60, 140, 60], () => { g.strokeStyle = C.tealS; g.lineWidth = 11; box(-128, -48, 256, 96, 14); g.stroke(); word("LULUS", 0, 31, 84, C.tealS); }, { edge: 0, sh: 0, dots: 0, vol: 0, tex: 0 });
    // the covered path
    cut("upper", [-600, -480, 600, 10], () => { for (let i = 0; i < 4; i++) { const x = -600 + i * 300, [c, d, sh] = COL[i]; rect(x, -470, 300, 480, c); rect(x, -470, 300, 20, WH); rect(x, -40, 300, 14, WH); [52, 166].forEach((q) => { shape(`M${x + q} -110V-330C${x + q} -410 ${x + q + 84} -410 ${x + q + 84} -330V-110Z`, WH); shape(`M${x + q + 9} -118V-330C${x + q + 9} -394 ${x + q + 75} -394 ${x + q + 75} -330V-118Z`, sh); rect(x + q + 39, -386, 6, 268, WH); }); rect(x + 292, -470, 8, 480, d); } }, { dots: 0.22, vol: 0.25, ss: 1.1 });
    cut("col", [-44, -700, 44, 6], () => { rect(-30, -700, 60, 700, WH); rect(-42, -700, 84, 34, "#e4d6b8"); rect(-42, -40, 84, 46, "#e4d6b8"); }, { dots: 0.3, vol: 0.45 });
    sheet("floor", "ink", rag(-60, 1700, 1140, 2040, 3)); sheet("ground", "forest", rag(-60, 1640, 1140, 2040, 4));
    label("a1", "SOMETHING BIT", 148, "cream"); label("a2", "THIS SHOP.", 148, "red", C.cream); label("a3", "AND THE NEXT ONE.", 122, "mustard"); label("a4", "AND THE NEXT.", 132, "ink", C.cream);
    label("b1", "BUYING A SHOPLOT?", 122, "cream"); label("b2", "YOU MAY BUY", 146, "ink", C.cream); label("b3", "THIS HOLE, TOO.", 136, "red", C.cream);
    label("c1", "KAKI LIMA", 184, "mustard"); label("c2", "THE COVERED PATH", 122, "cream");
    label("d1", "OFTEN, YOUR LOT.", 134, "cream"); label("d2", "BUT NO WALL HERE.", 118, "red", C.cream); label("lot", "YOUR LOT", 58, "teal", C.cream, { al: 0.5 });
    label("e1", "NO BOXES.", 140, "cream"); label("e2", "NO RACKS.", 140, "mustard"); label("e3", "NO STOCK.", 140, "red", C.cream); label("e4", "BY LAW:", 140, "ink", C.cream); label("e5", "LET PEOPLE THROUGH.", 104, "mustard");
    label("f1", "TABLES OUTSIDE?", 132, "cream"); label("f2", "ASK THE COUNCIL.", 122, "red", C.cream); label("pm", "PERMIT", 74, "ink", C.cream, { al: 0.5 });
    label("g1", "MEASURE IT TWICE.", 124, "cream"); label("g2", "1. TO THE PILLARS", 112, "red", C.cream); label("g3", "2. TO THE DOOR", 112, "mustard");
    label("h1", "THE BIT IN BETWEEN?", 106, "cream"); label("h2", "FOR EVERYBODY'S", 118, "ink", C.cream); label("h3", "FEET.", 190, "mustard");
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
  const person = (n, x, y, w, t, k = 0, f = 1) => pic(n, x, y - 10 * Math.abs(Math.sin(on2(t) * 8 + k)), w, { r: 0.05 * Math.sin(on2(t) * 8 + k), f });

  function legs(t, x0, x1, y, n, { s = 1.2, walk = 1, sp = 8, seed = 0 } = {}) { const T = on2(t); for (let r = 0; r < 3; r++) for (let i = 0; i < n; i++) { const k = i + r * 5 + seed, x = lerp(x0, x1, (i + 0.5 + (r - 1) * 0.33) / n), a = walk * 0.42 * Math.sin(T * sp + k * 1.9); at2(x, y - 22 + r * 14, () => put("leg" + (k % 6), 0, 0), { r: a, s, sy: s * (1 - 0.05 * Math.abs(a)) }); } }
  // under the arches, seen from the street
  function arch(t, sc, fn) { const T = on2(t); bgd("sky"); rect(-20, 1000, 1120, 720, "#4a352f"); for (let k = -1; k < 5; k++) { const x = mod(k * 300 + sc, 1500) - 250; rect(x + 50, 1200, 130, 520, ["#7a4a25", "#5d3f63", "#3d6a64"][mod(k, 3)]); rect(x + 64, 1216, 102, 200, "#f4c65a"); rect(x + 196, 1260, 80, 150, "#f4c65a"); } put("floor", 0, 0); fn(T); for (let k = 0; k < 5; k++) put("col", mod(k * 300 + sc, 1500) - 200, 1756); const X = mod(sc, 1200); put("upper", X - 600, 1010); put("upper", X + 600, 1010); if (X > 480) put("upper", X - 1800, 1010); }
  const cross = (t, a, x, y, w = 150) => { if (t < a) return; const q = pr(t, a, 0.14), q2 = pr(t, a + 0.1, 0.14); [[[-w, -w], [w, w], q], [[w, -w], [-w, w], q2]].forEach(([p, r, u]) => { if (u > 0) { const e = [x + lerp(p[0], r[0], u), y + lerp(p[1], r[1], u)], s0 = [x + p[0], y + p[1]]; line([s0, e], WH, w * 0.36); line([s0, e], C.red, w * 0.23); } }); };
  // the shop from the side, with a face upstairs
  const SX = 104, SY = 1704;
  function sect(t, o = {}) { at2(SX, SY, () => { put("sect", 0, 0); [-1, 1].forEach((q) => eye(442 + q * 82, -706, 58, o.look || [0.4, 0.9], { lid: blink(t, 0.8), sk: "#b8452d" })); if (o.open) mouth(442, -606, 74, o.open); else mouth(442, -604, 74, 0, o.m ?? 1); }); }

  const SC = [
    { at: 0, jolt: [A("vo01", 10), A("vo01", 14)], draw: (t) => { hook(t, t); const b = A("vo01", 8), c = A("vo01", 12); heads(t, [["a1", -1, b, -0.018], ["a2", -1, b, 0.012]]); heads(t, [["a3", b, 99, 0.012], ["a4", c, 99, -0.014]]); } },
    { at: A("vo02", 0) - 0.34, from: "r", jolt: [A("vo02", 7)], draw: (t) => {
      const T = on2(t), a = A("vo02", 5) - 0.1, h = A("vo02", 7); bgd("teal"); put("floor", 0, 0); shop(0, 690, 1730, t, { look: T > a ? [0.2, 0.95] : [-0.9, 0.3] });
      if (T > A("vo02", 2) - 0.1) at2(690, 1010, () => put("sale", 0, 0, { s: drop(t, A("vo02", 2) - 0.1) * 1.05, r: 0.05 * Math.sin(T * 5) - 0.04 }));
      pic("agent", 190, 1790 - 8 * Math.abs(Math.sin(T * 8)), 330); if (T < a) pic("me_tada", 470, 1810, 250, { f: -1, r: 0.03 * Math.sin(T * 7) }); else { const u = pr(t, a, 0.35, E.out); pic("me_pick", lerp(470, 770, u), 1760, 176, { r: T > h ? 0.04 * Math.sin(T * 9) : 0 }); }
      const u = pr(t, h - 0.05, 0.5, E.io); if (u > 0) { g.save(); g.setLineDash([34, 22]); g.beginPath(); g.arc(786, 1634, 292, Math.PI, Math.PI * (1 + 0.7 * u)); g.strokeStyle = WH; g.lineWidth = 26; g.stroke(); g.strokeStyle = C.red; g.lineWidth = 14; g.stroke(); g.restore(); }
      heads(t, [["b1", A("vo02", 0), a, -0.018]]); heads(t, [["b2", a, 99, -0.018], ["b3", h, 99, 0.012]]);
    } },
    { at: A("vo03", 0) - 0.34, from: "l", draw: (t) => {
      const t0 = A("vo03", 0) - 0.5, go = [["mum", 0, 200, 190, 1, 0], ["boy", 0.5, 170, 250, 1, 1], ["agent", 0.3, -190, 230, -1, 2], ["girl", 1.2, 200, 240, 1, 3], ["nurse", 1.0, -150, 180, -1, 4], ["dog", 1.9, 330, 250, 1, 5], ["monkey", 2.2, 300, 280, 1, 6]];
      arch(t, -26 * t, (T) => go.forEach(([n, d, v, w, f, k]) => { const s0 = v > 0 ? [260, -20, 0, -180, 0, -420, -460][k] : [0, 0, 900, 0, 1160][k]; person(n, s0 + v * (T - t0), 1745, w, t, k, f); })); const T = on2(t); rain(T, 0, 1100, 520, 1000, 26, 2); rain(T, 0, 1100, 1770, 1960, 16, 9);
      heads(t, [["c1", A("vo03", 2) - 0.1, 99, -0.018], ["c2", A("vo03", 5), 99, 0.012]]);
    } },
    { at: A("vo04", 0) - 0.32, from: "b", jolt: [A("vo04", 10)], draw: (t) => {
      const T = on2(t), a = A("vo04", 1) - 0.05, b = A("vo04", 5) - 0.15, x = A("vo04", 10), u = pr(t, a, 0.9, E.io); bgd("mustard"); put("floor", 0, 0); sect(t, { look: T > b ? [0.9, 0.9] : [0.1, 0.95], open: T > x ? 0.7 : 0 });
      if (u > 0) { const P = [[SX - 34, SY + 34], [SX + 906, SY + 34], [SX + 906, SY - 890], [SX - 34, SY - 890], [SX - 34, SY + 34]], L = [0, 940, 1864, 2804, 3728], d = u * 3728, Q2 = []; P.forEach((p, i) => { if (L[i] <= d) Q2.push(p); else if (L[i - 1] <= d) { const k = (d - L[i - 1]) / (L[i] - L[i - 1]); Q2.push([lerp(P[i - 1][0], p[0], k), lerp(P[i - 1][1], p[1], k)]); } }); g.save(); g.setLineDash([40, 24]); line(Q2, WH, 24, "butt"); line(Q2, C.red, 13, "butt"); g.restore(); if (T > A("vo04", 4)) put("lot", 300, SY + 40, { s: drop(t, A("vo04", 4)), r: -0.03 }); }
      for (let i = 0; i < 8; i++) { const c = b + i * 0.1, y = SY - 4 - i * 48; if (T < c) continue; const q = clamp((T - c) / 0.12), fl = T > x + 0.14 ? T - x - 0.14 : 0, dx = fl * (420 + 130 * i), dy = -620 * fl + 2600 * fl * fl; if (y + dy < 2300) pic("brick" + (i % 2), SX + 842 + (i % 2 ? 9 : -9) + dx, y - 260 * (1 - q) + dy, 128, { r: fl * (3 + i) }); }
      if (T < x + 0.5) cross(t, x - 0.02, SX + 842, SY - 200, 150); pic(T > x ? "me_pick" : "me_up", 790 - 60, 1712, 132, { r: 0.03 * Math.sin(T * 8) });
      heads(t, [["d1", A("vo04", 0), 99, -0.018], ["d2", A("vo04", 6), 99, 0.012]]);
    } },
    { at: A("vo05", 0) - 0.3, from: "r", jolt: [A("vo05", 0) + 0.06, A("vo05", 2) + 0.06, A("vo05", 4) + 0.06], draw: (t) => {
      const L = A("vo05", 6), go = A("vo05", 6) + 0.12, sw = pr(t, L, 0.4, E.in), it = [["box", 0, 200, 250, 0], ["box", 0, 210, 210, 1], ["rack", 2, 540, 330, 0], ["sack", 4, 830, 200, 0], ["can", 4, 960, 130, 0]];
      arch(t, 40, (T) => { if (T > go) [["mum", 0, 230, 190, 1, 0], ["boy", 0.35, 250, 250, 1, 1], ["agent", 0.1, -300, 240, -1, 2], ["nurse", 0.5, -240, 180, -1, 4], ["dog", 0.75, 420, 250, 1, 5]].forEach(([n, d, v, w, f, k]) => person(n, (v > 0 ? -140 : 1230) + v * 1.5 * (T - go - d * 0.6), 1750, w, t, k, f));
        it.forEach(([n, i, x, w, up], j) => { const c = A("vo05", i) - 0.02; if (T < c) return; const s = drop(t, c); pic(n, x + 1500 * sw, 1772 - up * 196, w, { s, r: sw * 0.5 * (j % 2 ? 1 : -1) }); }); });
      if (on2(t) < L) [["box", 0, 205], ["rack", 2, 540], ["stock", 4, 880]].forEach(([, i, x]) => cross(t, A("vo05", i + 1) - 0.02, x, 1590, 112));
      heads(t, [["e1", A("vo05", 0), L, -0.018], ["e2", A("vo05", 2), L, 0.012], ["e3", A("vo05", 4), L, -0.012]]); heads(t, [["e4", L, 99, -0.018], ["e5", A("vo05", 8), 99, 0.012]]);
    } },
    { at: A("vo06", 0) - 0.34, from: "l", jolt: [A("vo06", 7)], draw: (t) => {
      const T = on2(t), a = A("vo06", 3) - 0.1, k = A("vo06", 7), u = pr(t, a, 0.35, E.back), ok = T > k; bgd("red"); put("floor", 0, 0); const dx = -210 * u;
      at2(540 + dx, 1770, () => { put("para", 0, 0, { s: 1.34, r: 0.012 * Math.sin(T * 3) }); [-270, 270].forEach((x) => put("stool", x, 0, { s: 1.15 })); put("table", 0, 0, { s: 1.35 }); pic("steam", -70, -510, 150); pic("noodles", -70, -368, 210); pic("cup", 150, -376, 100); [-1, 1].forEach((q) => eye(q * 70, -190, 40, u > 0.5 ? [0.9, -0.3] : [0.2, -0.7], { lid: blink(t, 0.7), sk: "#d8c9aa" })); }, { r: ok ? 0.02 * Math.sin(T * 12) : 0 });
      if (u > 0) at2(790, 1500 + 900 * (1 - u), () => { pic("clip", 0, 330, 500); put("pm", 0, -150); for (let i = 0; i < 3; i++) rect(-150, -70 + i * 38, 300 - 60 * (i === 2), 13, "rgba(30,34,38,.28)", 6); if (ok) put("lulus", 0, 130, { r: -0.14, s: 1.35 }); const d = T < k - 0.35 ? 1 : T < k ? (k - T) / 0.35 : pr(T, k + 0.12, 0.35, E.out); pic("rubber", 0 + 90 * (ok ? d : 0), 200 - 420 * d, 330, { a: T > k - 0.5 ? 1 : 0, r: ok ? 0.3 * d : 0 }); }, { r: 0.04 });
      heads(t, [["f1", A("vo06", 0), 99, -0.018], ["f2", A("vo06", 3), 99, 0.012]]);
    } },
    { at: A("vo07", 0) - 0.36, from: "b", draw: (t) => {
      const T = on2(t), a = A("vo07", 5), b = A("vo07", 9), u = pr(t, a, 0.55, E.out), v = pr(t, b, 0.45, E.out); bgd("blue"); put("floor", 0, 0); sect(t, { look: T > b ? [0, 1] : [0.9, 0.9] });
      const tp = (x0, y, len, c) => { rect(x0, y - 36, len, 72, WH, 5); rect(x0, y - 30, len, 60, c, 4); clip(() => { g.beginPath(); g.rect(x0, y - 30, len, 60); }, () => { for (let i = 0; i < 40; i++) rect(x0 + i * 26, y - 30, 4, i % 2 ? 16 : 30, C.ink); }); };
      if (u > 0) { tp(SX, 1500, 868 * u, C.must); pic("tape", SX + 868 * u + 26, 1572, 140, { r: 0.02 }); } if (v > 0) { tp(SX, 1640, 560 * v, "#f0684a"); pic("tape", SX + 560 * v + 26, 1712, 140); }
      pic("me_tada", 700, 872, 190, { r: 0.03 * Math.sin(T * 7) }); heads(t, [["g1", A("vo07", 0), a, -0.018]]); heads(t, [["g2", a, 99, -0.018], ["g3", b, 99, 0.012]]);
    } },
    { at: A("vo08", 0) - 0.36, from: "r", draw: (t) => {
      const T = on2(t), n = A("vo08", 4) - 0.1, f = A("vo08", 8) - 0.1, z = pr(t, n - 0.05, 0.5, E.io);
      if (z < 1) { bgd("teal"); put("floor", 0, 0); sect(t, { look: [0.9, 1] }); const q = 0.5 + 0.5 * Math.sin(T * 10); g.save(); g.globalAlpha = 0.35 + 0.25 * q; rect(SX + 566, SY - 396, 250, 396, C.must); g.restore(); arrow(SX + 690, SY - 520, SX + 690, SY - 230, pr(t, A("vo08", 1), 0.3), C.red, 18, 0.12); }
      if (z > 0) { g.save(); g.beginPath(); g.arc(794, 1500, 1500 * z, 0, TAU); g.clip(); arch(t, -30 * t, () => {}); legs(t, -120, 1200, 1250, 9, { s: 1.62, sp: 7, seed: 1 }); const X = 1250 - 330 * (T - n); pic("dog", X, 1840, 300, { f: -1, r: 0.05 * Math.sin(T * 12) }); g.restore(); }
      heads(t, [["h1", A("vo08", 0), n, -0.018]]); heads(t, [["h2", n, 99, -0.016], ["h3", f, 99, 0.012]]);
    } },
    { at: A("vo09", 0) - 0.3, from: "l", draw: (t) => {
      hook(t - F, t); const b = F - 0.36; heads(t, [["z1", A("vo09", 0), b, -0.02], ["z2", A("vo09", 1), b, 0.012], ["z3", A("vo09", 2), b, -0.012]]); heads(t, [["a1", b, 99, -0.018], ["a2", b + 0.02, 99, 0.012]]);
    } },
  ];
