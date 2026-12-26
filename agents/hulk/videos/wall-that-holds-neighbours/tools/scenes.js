  // ==================== Don't knock down this wall ====================
  // A hammer hits a wall and the neighbours upstairs jump -> a new condo, a dream of one big room -> two walls, same-same -> one is a divider and walks off -> the other goes down to the ground with every floor on it -> don't guess -> ask for the plans, a yes in writing -> ask before you sign -> the hammer again, loops.
  const PICS = ["mum", "boy", "girl", "tenant", "agent", "agent_oops", "nbsing", "noodles", "steam", "lamp", "sofa", "me_up", "me_tada", "me_pick", "me_worry", "me_tea", "me_slide", "dog", "pot", "mag", "key", "rubber", "pen", "hold", "st_tok"];
  const PAPERS = ["red", "kraft", "teal", "mustard", "sky", "forest", "blue", "ink", "leaf", "cream", "navy"];
  const A = (v, i, d = 0) => at(v, i) + d;
  const WH = "#fbf6ea", CR = "#f3e4c0";

  function props() {
    cut("wallp", [-96, -800, 96, 6], () => { rect(-84, -796, 168, 800, CR); rect(-84, -36, 168, 40, "#c9a877"); rect(-84, -796, 168, 18, "#d9c396"); }, { dots: 0.26, vol: 0.38 });
    cut("wallb", [-96, -800, 96, 6], () => { rect(-84, -796, 168, 800, "#e9a07c"); for (let r = 0; r < 16; r++) for (let c = -1; c < 2; c++) { const x = -84 + c * 84 + (r % 2) * 42, y = -790 + r * 50; rect(x + 4, y, 76, 42, "#d9825a", 4); [16, 38, 60].forEach((d) => ell(x + 4 + d, y + 21, 8, 12, "#8a4326")); } }, { dots: 0.22, vol: 0.34 });
    const conc = (x, y, w, h, n) => { rect(x, y, w, h, "#8d8f94"); for (let i = 0; i < n; i++) circ(x + rnd(i) * w, y + rnd(i * 3 + 1) * h, 4 + 8 * rnd(i * 7), "rgba(60,62,68,.35)"); [0.2, 0.5, 0.8].forEach((q) => rect(x + w * q - 4, y, 8, h, "#5a3a2c")); };
    cut("wallc", [-96, -800, 96, 6], () => conc(-84, -796, 168, 800, 60), { dots: 0.3, vol: 0.4 });
    cut("spine", [-66, -1190, 66, 6], () => conc(-54, -1186, 108, 1190, 70), { dots: 0.3, vol: 0.4 });
    cut("foot", [-330, -10, 330, 130], () => { shape("M-150 0H150L310 118H-310Z", "#8d8f94"); for (let i = 0; i < 26; i++) circ(-230 + rnd(i) * 460, 30 + rnd(i * 5) * 80, 5 + 7 * rnd(i * 3), "rgba(60,62,68,.35)"); }, { dots: 0.35 });
    cut("fl", [-470, -16, 470, 16], () => { rect(-460, -13, 920, 26, "#b9b2a4"); rect(-460, -13, 920, 7, WH); }, { edge: 6, dots: 0.25 });
    cut("slab", [-640, -40, 640, 40], () => { rect(-630, -34, 1260, 68, "#b9b2a4"); rect(-630, -34, 1260, 12, WH); }, { dots: 0.3, ss: 1.1 });
    cut("shoeB", [-30, -30, 70, 14], () => { shape("M-26 12V-28H22C24 -6 66 -12 66 12Z", C.ink); }, { edge: 5, vol: 0.3 });
    cut("hammer", [-90, -300, 110, 20], () => { rect(-13, -250, 26, 262, "#a9632f", 8); rect(-13, -40, 26, 52, C.ink, 8); rect(-78, -292, 176, 92, "#6d7076", 10); rect(-78, -292, 34, 92, "#4c4e54", 8); rect(66, -292, 34, 92, "#4c4e54", 8); }, { dots: 0.35, vol: 0.5 });
    cut("helm", [-120, -110, 120, 20], () => { shape("M-92 0C-92 -120 92 -120 92 0Z", C.must); rect(-116, -10, 232, 24, C.mustS, 12); rect(-14, -96, 28, 92, C.mustS, 10); }, { edge: 6 });
    cut("cloud", [-470, -210, 470, 190], () => { [[-330, 40, 130, 96], [-240, -70, 150, 110], [-40, -110, 190, 92], [190, -84, 170, 106], [330, 30, 130, 104], [150, 100, 200, 84], [-130, 104, 210, 80]].forEach(([x, y, a, b]) => ell(x, y, a, b, WH)); rect(-330, -90, 660, 200, WH, 60); }, { dots: 0.16, vol: 0.3 });
    cut("win", [-160, -130, 160, 130], () => { rect(-150, -120, 300, 240, WH); rect(-136, -106, 272, 212, "#8fc7c0"); shape("M-136 106V40C-70 0 -20 60 40 20C80 0 110 20 136 10V106Z", C.leaf); circ(70, -50, 34, C.must); rect(-5, -120, 10, 240, WH); }, { edge: 5, dots: 0.2 });
    cut("desk", [-520, -330, 520, 10], () => { rect(-500, -300, 1000, 306, "#a9632f"); rect(-516, -326, 1032, 46, "#8a5a2c", 8); rect(-420, -230, 840, 150, "#c68a4c", 8); word("MANAGEMENT", 0, -122, 108, WH); }, { dots: 0.28 });
    const plan = () => { const L = (p, c, w) => line(p, c, w, "butt"); L([[-300, -190], [300, -190], [300, 190], [-300, 190], [-300, -204]], C.ink, 26); L([[-90, -190], [-90, 100]], "rgba(29,32,35,.75)", 7); L([[-104, -190], [-104, 100]], "rgba(29,32,35,.75)", 7); L([[110, -190], [110, 190]], C.red, 30); L([[-300, 40], [-220, 40]], "rgba(29,32,35,.75)", 7); g.strokeStyle = "rgba(29,32,35,.6)"; g.lineWidth = 5; [[-240, -110, 90, 120], [190, -110, 90, 120], [0, 60, 130, 60]].forEach(([x, y, a, b]) => { box(x - a / 2, y - b / 2, a, b, 8); g.stroke(); }); };
    sheet("plan", "cream", rag(-370, -260, 370, 260, 12, 7), { then: plan });
    sheet("yes", "cream", rag(-250, -330, 250, 330, 5, 7), { then: () => { word("YES", 0, -110, 190, C.tealS); word("you may take out wall 1", 0, -36, 44, C.ink, { f: "CaveatBrush" }); [0, 1].forEach((i) => rect(-180, 6 + i * 40, 360 - 90 * i, 12, "rgba(30,34,38,.25)", 6)); rect(-180, 236, 230, 6, C.ink); } });
    sheet("spa", "cream", rag(-330, -440, 330, 440, 7, 8), { then: () => { word("AGREEMENT", 0, -300, 116, C.ink); for (let i = 0; i < 8; i++) rect(-250, -240 + i * 52, 500 - 120 * (i % 3 === 2), 15, "rgba(30,34,38,.22)", 7); rect(-250, 330, 320, 7, C.ink); word("sign here", -90, 384, 48, C.red, { f: "CaveatBrush" }); } });
    sheet("floor", "ink", rag(-60, 1764, 1140, 2040, 8)); sheet("ground", "kraft", rag(-60, 1776, 1140, 2040, 3));
    label("a1", "DON'T KNOCK DOWN", 126, "cream"); label("a2", "THIS WALL.", 164, "red", C.cream); label("a3", "IT'S HOLDING UP", 140, "cream"); label("a4", "YOUR NEIGHBOURS.", 130, "mustard"); label("k1", "NEW CONDO!", 160, "cream"); label("k2", "ONE BIG ROOM?", 142, "mustard");
    label("c1", "TWO WALLS.", 164, "cream"); label("c2", "SAME-SAME?", 164, "red", C.cream); label("w1", "WALL 1", 60, "ink", C.cream, { al: 0.5 }); label("w2", "WALL 2", 60, "ink", C.cream, { al: 0.5 });
    label("d1", "JUST A DIVIDER.", 142, "cream"); label("d2", "NOTHING MOVES.", 142, "teal", C.cream);
    label("e1", "THIS ONE GOES", 134, "cream"); label("e2", "TO THE GROUND.", 134, "red", C.cream); label("e3", "EVERY FLOOR", 142, "cream"); label("e4", "SITS ON IT.", 142, "mustard");
    label("f1", "CAN'T TELL.", 170, "cream"); label("f2", "DON'T GUESS.", 158, "ink", C.cream); label("q", "?", 170, "red", C.cream, { al: 0.5 });
    label("g1", "ASK FOR", 150, "cream"); label("g2", "THE BUILDING PLANS.", 108, "red", C.cream); label("g3", "GET A YES,", 150, "cream"); label("g4", "IN WRITING.", 158, "mustard"); label("ok", "CAN GO", 46, "teal", C.cream, { al: 0.5 }); label("no", "STAYS", 46, "red", C.cream, { al: 0.5 });
    label("h1", "BUYING TO RENOVATE?", 106, "cream"); label("h2", "WHICH WALLS CAN GO?", 106, "red", C.cream); label("h3", "ASK BEFORE", 146, "cream"); label("h4", "YOU SIGN.", 170, "mustard");
    label("z1", "FOLLOW", 132, "ink", C.cream); label("z2", "SENANGHOMES", 132, "red", C.cream); label("z3", "for more information like this", 66, "cream", C.ink, { f: "CaveatBrush" });
  }

  const UP = 1012, DN = 1772; // the floor upstairs, the floor down here
  function room(col, wall) { bgd(col); rect(-20, UP + 20, 1120, 800, wall); rect(-20, UP + 600, 1120, 220, "rgba(120,70,20,.14)"); put("floor", 0, 0); }
  // a wall with a face; kind: p painted, b bricks, c concrete; peel 0..1 shows the inside
  function wall(x, y, t, o = {}) { const T = on2(t); at2(x, y, () => { put("wallp", 0, 0); if (o.peel) clip(() => { g.beginPath(); g.rect(-140, -840, 280, 860 * o.peel); }, () => put(o.kind, 0, 0)); if (o.face !== 0) { const k = o.pop ?? 1; [-1, 1].forEach((q) => { at2(q * 40, -404, () => eye(0, 0, 37, o.look || [0, 0], { lid: Math.max(o.lid || 0, blink(t, o.bl ?? 0.7)), sk: "#d9c396" }), { s: k }); if (o.brow) line([[q * 12, -458 - 8 * o.brow], [q * 70, -458 + 12 * o.brow]], C.ink, 11); }); if (o.open) mouth(0, -320, 56, o.open); else mouth(0, -322, 56, 0, o.m ?? 1); } if (o.feet) [-1, 1].forEach((q, i) => put("shoeB", q * 42 - 8, 18 + (o.walk ? 12 * Math.sin(T * 14 + i * 3.1) : 0), { s: 1.35, sx: o.feet * 1.35 })); }, { r: o.r || 0, sx: o.sx || 1 }); }
  // who lives upstairs; j 0..1 how high they jump
  function upstairs(t, j = 0, o = {}) { const T = on2(t), tl = o.tilt || 0; at2(540, UP, () => { put("slab", 0, 0); const h = (k) => -34 - 105 * j * k; pic("sofa", 250, -30 - 26 * j, 400, { r: 0.05 * j }); pic("nbsing", -380, h(1), 176, { r: 0.05 * Math.sin(T * 6) - 0.14 * j }); pic("mum", 180, h(0.9) - 34, 178, { r: 0.03 * Math.sin(T * 5) + 0.12 * j }); pic("boy", 330, h(1.15) - 30, 180, { r: 0.04 * Math.sin(T * 6 + 1) - 0.1 * j }); at2(-130, -34 - 60 * j, () => { pic("lamp", 0, 0, 190); }, { r: -0.16 * j }); }, { r: tl }); }

  const PER = 1.5;
  function hook(u, t) {
    const T = on2(u), q = mod(u, PER) / PER, h = Math.exp(-q * 9), j = q < 0.34 ? Math.sin((q / 0.34) * Math.PI) * 0.9 + 0.12 * (1 - q / 0.34) : 0, bk = q < 0.12 ? 0 : q < 0.5 ? E.io((q - 0.12) / 0.38) : q < 0.88 ? 1 : 1 - E.in((q - 0.88) / 0.12); room("blue", "#f0c987");
    upstairs(u, on2(j * 12) / 1 ? j : 0, { tilt: 0.022 * h }); const sq = 1 - 0.05 * h;
    wall(700 + 10 * h, DN, u, { look: q < 0.5 ? [-0.9, -0.1] : [-0.8, -0.5], open: 0.45 + 0.5 * h, brow: -1, r: 0.02 * h, bl: 0.35 });
    [[[620, 1532], [678, 1552], [666, 1600], [724, 1640]], [[620, 1540], [650, 1590], [640, 1640]], [[622, 1532], [664, 1530], [700, 1546]]].forEach((p) => line(p, C.ink, 7));
    const gx = 262, gy = DN + 26; pic("me_up", gx, gy, 330, { r: 0.05 * (1 - 2 * bk), f: 1 }); put("helm", gx + 2, gy - 486, { s: 0.92, r: 0.05 * (1 - 2 * bk) });
    at2(gx + 142, gy - 390, () => put("hammer", 0, 0, { s: 1.12 }), { r: lerp(1.16, -0.35, bk) + (bk === 1 ? 0.035 * Math.sin(T * 22) : 0) });
    if (q < 0.3) { pic("st_tok", 520, 1668, 230, { ay: 0.5, s: 0.8 + 0.4 * h, r: -0.1 }); for (let i = 0; i < 6; i++) { const a = -2.6 + i * 0.5, d = 90 + 620 * q; rect(618 + Math.cos(a) * d - 13, 1520 + Math.sin(a) * d + 700 * q * q - 10, 26, 20, i % 2 ? CR : "#c9b48a", 3); } }
  }
  const nbs = (t, x, y, n, w, f = 1, k = 0) => pic(n, x, y, w, { f, r: 0.03 * Math.sin(on2(t) * 5 + k) });

  const SC = [
    { at: 0, draw: (t) => { const b = A("vo01", 5) - 0.12; hook(t, t); heads(t, [["a1", -1, b, -0.018], ["a2", -1, b, 0.012]]); heads(t, [["a3", b, 99, -0.018], ["a4", A("vo01", 8), 99, 0.012]]); } },
    { at: A("vo02", 0) - 0.34, from: "r", draw: (t) => {
      const T = on2(t), d = A("vo02", 7) - 0.15, u = pr(t, d, 0.35, E.back); bgd("teal"); rect(-20, UP + 20, 1120, 800, "#f0c987"); put("floor", 0, 0); put("slab", 540, UP); pic("sofa", 540, 1782, 400); wall(214, DN, t, { face: 0 }); wall(866, DN, t, { face: 0 });
      pic("me_tada", 520, 1810 - 10 * Math.abs(Math.sin(T * 9)), 330, { r: 0.03 * Math.sin(T * 7) }); pic("key", 694, 1566 - 10 * Math.abs(Math.sin(T * 9)), 190, { ax: 0.14, ay: 0.5, r: 1.2 + 0.3 * Math.sin(T * 9) });
      if (u > 0) { [[620, 1310, 24], [640, 1130, 34]].forEach(([x, y, r], i) => { if (T > d - 0.1 + i * 0.06) { circ(x, y, r + 6, WH); } }); at2(540, 770, () => { put("cloud", 0, 0, { s: 1.08 }); put("win", -30, -86, { s: 0.92 }); pic("sofa", -30, 166, 290); pic("lamp", -260, 158, 120); pic("pot", 250, 158, 110); pic("dog", 180, 170, 110, { r: 0.05 * Math.sin(T * 9) }); }, { s: u }); }
      heads(t, [["k1", A("vo02", 0), d, -0.018]]); heads(t, [["k2", d, 99, 0.012]]);
    } },
    { at: A("vo03", 0) - 0.32, from: "l", jolt: [A("vo03", 9)], draw: (t) => {
      const T = on2(t), a = A("vo03", 0), s = A("vo03", 6) - 0.1, k = Math.sin(T * 3.2) > 0 ? 1 : -1; bgd("mustard"); rect(-20, UP + 20, 1120, 800, "#bfdcd8"); put("floor", 0, 0); put("slab", 540, UP); [[220, 0], [860, 1]].forEach(([x, i]) => { wall(x, DN, t, { pop: drop(t, a + 0.1 + i * 0.12), look: T > s ? [0, 0] : [i ? -0.9 : 0.9, 0.2], m: 1.3, bl: 0.9 }); if (T > s) put("w" + (i + 1), x, 1704, { s: drop(t, s + i * 0.14), r: i ? 0.04 : -0.04 }); });
      const L = T < s ? 1 : k; pic("me_pick", 540, 1816, 330, { f: L, r: 0.02 * Math.sin(T * 7) }); pic("mag", 540 + 170 * L, 1600 + 10 * Math.sin(T * 6), 150, { ay: 0.4, r: -0.5 * L });
      heads(t, [["c1", A("vo03", 0), 99, -0.018], ["c2", s, 99, 0.012]]);
    } },
    { at: A("vo04", 0) - 0.34, from: "r", draw: (t) => {
      const T = on2(t), p = pr(t, A("vo04", 2), 0.5, E.io), go = A("vo04", 6) - 0.1, end = A("vo04", 9), x = lerp(330, -190, pr(t, go, end - go + 0.1, E.io)), wk = T > go && T < end; room("sky", "#f0c987"); upstairs(t, 0); put("slab", 540, UP);
      wall(860, DN, t, { look: [-0.9, 0.1], bl: 1.6, m: 0.4 }); wall(x, DN - (wk ? 12 * Math.abs(Math.sin(T * 14)) : 0), t, { kind: "wallb", peel: p, feet: T > go - 0.15 ? -1 : 0, walk: wk, look: wk ? [-0.8, 0] : [0.6, 0.1], m: 1.3, r: wk ? 0.04 * Math.sin(T * 14) : 0 });
      pic(T > go ? "me_slide" : "me_pick", 590, 1816, T > go ? 330 : 300, { r: 0.03 * Math.sin(T * 7) });
      heads(t, [["d1", A("vo04", 2), 99, -0.018], ["d2", A("vo04", 9), 99, 0.012]]);
    } },
    { at: A("vo05", 0) - 0.34, from: "b", jolt: [A("vo05", 9)], draw: (t) => {
      const T = on2(t), dn = pr(t, A("vo05", 2), A("vo05", 9) - A("vo05", 2), E.io), s = A("vo05", 10) - 0.15; bgd("forest"); put("ground", 0, 0); const Y0 = 632, HH = 190, n = 6; rect(80, Y0, 920, HH * n, "#24364f"); for (let f = 0; f < n; f++) { rect(86, Y0 + f * HH + 12, 908, HH - 22, ["#f0c987", "#bfdcd8", "#eca58f"][f % 3]); }
      if (dn >= 1) put("foot", 540, Y0 + HH * n - 2); clip(() => { g.beginPath(); g.rect(300, Y0 - 60, 480, 60 + (HH * n + 30) * dn); }, () => put("spine", 540, Y0 + HH * n + 10, { sx: 1.1 }));
      const who = [["nbsing", "sofa"], ["mum", "boy"], ["noodles", "me_tea"], ["lamp", "tenant"], ["agent", "girl"], ["dog", "pot"]], wd = { nbsing: 104, sofa: 210, mum: 104, boy: 118, noodles: 120, me_tea: 122, lamp: 120, tenant: 104, agent: 116, girl: 112, dog: 130, pot: 100 };
      for (let f = 0; f < n; f++) { const c = s + (n - 1 - f) * 0.13, b = 12 * hit(T, c, 0.3); put("fl", 540, Y0 + (f + 1) * HH - 6 + b); who[f].forEach((m, i) => nbs(t, i ? 790 : 250, Y0 + (f + 1) * HH - 18 - 26 * hit(T, c + 0.05, 0.4) + b, m, wd[m], 1, f + i)); } put("fl", 540, Y0);
      const pu = T > s ? 1 : 0; [-1, 1].forEach((q) => { eye(540 + q * 27, 760, 27, [0, pu ? -0.8 : 0.9], { lid: pu ? 0.35 : blink(t, 0.5), sk: "#8d8f94" }); line([[540 + q * 8, 722 + 8 * pu], [540 + q * 50, 718 - 6 * pu]], C.ink, 9); }); mouth(540, 828, 46, 0, pu ? -1 : 1);
      if (pu) for (let i = 0; i < 4; i++) { const v = mod(T * 1.5 + i / 4, 1), q = i % 2 ? 1 : -1; at2(540 + q * (66 + 44 * v), 730 + 26 * i - 50 * Math.sin(v * Math.PI), () => shape("M0 -18C4 -9 12 -4 12 3A12 11 0 0 1 -12 3C-12 -4 -4 -9 0 -18Z", "#2c62b8"), { a: 1 - v }); }
      heads(t, [["e1", A("vo05", 0), s, -0.018], ["e2", A("vo05", 5), s, 0.012]]); heads(t, [["e3", s, 99, -0.018], ["e4", A("vo05", 13), 99, 0.012]]);
    } },
    { at: A("vo06", 0) - 0.32, from: "l", jolt: [A("vo06", 6)], draw: (t) => {
      const T = on2(t), k = A("vo06", 6) - 0.05; bgd("red"); put("floor", 0, 0); [[230, 0], [850, 1]].forEach(([x, i]) => { wall(x, DN, t, { sx: 1.35, look: [0.8 * Math.sin(T * 4), 0], bl: 1.2, m: 1.4 }); if (T > A("vo06", 1) + i * 0.15) put("q", x, 1130, { s: drop(t, A("vo06", 1) + i * 0.15), r: (i ? 0.1 : -0.1) + 0.04 * Math.sin(T * 6) }); });
      pic("me_pick", 540, 1826, 420, { r: T > k ? 0.03 * Math.sin(T * 20) : 0.04 * Math.sin(T * 5) });
      heads(t, [["f1", A("vo06", 0), 99, -0.018], ["f2", k, 99, 0.012]]);
    } },
    { at: A("vo07", 0) - 0.36, from: "r", jolt: [A("vo07", 10)], draw: (t) => {
      const T = on2(t), a = A("vo07", 4) - 0.1, y = A("vo07", 7) - 0.12, k = A("vo07", 10), u = pr(t, a, 0.4, E.out) * (1 - pr(t, y, 0.3, E.in)), v = pr(t, y + 0.05, 0.4, E.back); bgd("teal"); put("floor", 0, 0); pic("agent", 190, 1768, 420, { r: 0.02 * Math.sin(T * 6) }); pic("me_pick", 930, 1742, 320, { r: 0.02 * Math.sin(T * 6 + 2) }); put("desk", 540, 1800);
      if (u > 0) at2(540, 862 - 900 * (1 - u), () => { put("plan", 0, 0, { s: 1.06 }); const b = A("vo07", 5); if (T > b) { put("ok", -110, 170, { s: drop(t, b), r: -0.05 }); put("no", 126, 60, { s: drop(t, b + 0.25), r: 0.05 }); } }, { r: 0.02 * Math.sin(T * 4) });
      if (v > 0) at2(570, 1066 - 1300 * (1 - v), () => { put("yes", 0, 0, { s: 1.2 }); const w = pr(t, A("vo07", 12), 0.45, E.lin); if (w > 0) { const P = []; for (let i = 0; i <= 26 * w; i++) P.push([-200 + i * 9.4, 240 - 34 * Math.sin(i * 1.15) * (1 - i / 40)]); if (P.length > 1) line(P, C.blue, 9); const e = P[P.length - 1]; pic("pen", e[0], e[1], 46, { r: 0.45 }); } }, { r: -0.04 });
      heads(t, [["g1", A("vo07", 0), y, -0.018], ["g2", A("vo07", 5), y, 0.012]]); heads(t, [["g3", y, 99, -0.018], ["g4", A("vo07", 11), 99, 0.012]]);
    } },
    { at: A("vo08", 0) - 0.36, from: "b", jolt: [A("vo08", 10)], draw: (t) => {
      const T = on2(t), a = A("vo08", 5) - 0.1, b = A("vo08", 10) - 0.08; bgd("mustard"); put("floor", 0, 0); [[-10, 0], [1090, 1]].forEach(([x, i]) => { const q = pr(t, a + i * 0.1, 0.3, E.back); if (q > 0) wall(x + (i ? 1 : -1) * 190 * (1 - q), DN, t, { sx: 1.3, look: [i ? -0.9 : 0.9, 0.5], bl: 0.4 + i }); });
      put("spa", 520, 1330, { s: 1.12, r: -0.03 }); const w = T < a ? 0.5 + 0.5 * Math.sin(T * 7) : T < b ? 0.5 : pr(t, b, 0.3); const px = T < a ? 330 + 60 * w : 470, py = T < a ? 1690 - 26 * w : 1560; at2(px + 20, py + 8, () => { pic("pen", 0, 0, 74, { r: 0.55 }); pic("hold", 142, -150, 200, { ay: 0.5, r: 0.3 }); });
      pic(T > a ? "agent_oops" : "agent", 900, 1850, 330, { f: -1, r: T > a ? 0.03 * Math.sin(T * 22) : 0.02 * Math.sin(T * 6) }); pic(T > a ? "me_tada" : "me_pick", 170, 1850, 270);
      heads(t, [["h1", A("vo08", 0), a, -0.018]]); heads(t, [["h2", a, b, -0.018]]); heads(t, [["h3", b, 99, -0.018], ["h4", b + 0.3, 99, 0.012]]);
    } },
    { at: A("vo09", 0) - 0.3, from: "l", draw: (t) => {
      hook(t - F, t); const b = F - 0.36; heads(t, [["z1", A("vo09", 0), b, -0.02], ["z2", A("vo09", 1), b, 0.012], ["z3", A("vo09", 2), b, -0.012]]); heads(t, [["a1", b, 99, -0.018], ["a2", b + 0.02, 99, 0.012]]);
    } },
  ];
