  // ---------- the stolen land, part 2 ----------
  const TT = ["He didn't know", "he owned this land"];
  const sway = (t, a = 1) => a * loop(t, .28);
  const Yl = 420;  // the line where the lettering sits
  // picture 1: the field floats (540,800), the man (540,1380) looks up, breathes, and the envelope trembles
  const w1 = (t) => { const f = 13 * loop(t, .16); return [{ x: 540, y: 800, rx: 330, ry: 470, dy: f, r: .012 * loop(t, .12, .2), hard: .72, px: 540, py: 800 }, { x: 540, y: 560, rx: 270, ry: 220, r: .014 * loop(t, .3, .1), px: 580, py: 760 }, { x: 538, y: 1390, rx: 95, ry: 115, r: .03 * loop(t, .35), px: 538, py: 1480 }, { x: 540, y: 1600, rx: 150, ry: 110, dy: 4 * loop(t, .9), r: .02 * loop(t, .55), px: 540, py: 1600 }]; };
  const o1 = (t) => { crumbs(t, 540, 1000, 14); motes(t, 14, [80, 900, 1000, 1750]); };
  // crumbs of soil that keep falling from the roots
  function crumbs(t, x, y, n) { g.save(); g.fillStyle = "#6b4426"; g.strokeStyle = "rgba(40,22,12,.8)"; g.lineWidth = 2; for (let i = 0; i < n; i++) { const k = mod(hash(i * 5 + 1) + Math.max(1, Math.round(F / (2.2 + 1.6 * hash(i)))) * on2(t) / F, 1), [sx, sy] = S(x + 420 * (hash(i + 40) - .5), y + 330 * k * k, .4), r = (4 + 6 * hash(i + 9)) * V.z; g.globalAlpha = Math.min(1, 5 * k) * Math.min(1, 6 * (1 - k)); g.beginPath(); g.ellipse(sx, sy, r, r * .8, i, 0, TAU); g.fill(); g.stroke(); } g.restore(); }
  // white grass seeds on the wind
  function seeds(t, n = 26, y0 = 500, y1 = 1700, sl = 1) { lit(() => { for (let i = 0; i < n; i++) { const tr = 4 + 4 * hash(i * 9 + 1), k = mod(hash(i * 9 + 2) + Math.max(1, Math.round(F / (tr * sl))) * t / F, 1), x = lerp(-40, 1140, k), y = lerp(y0, y1, hash(i * 9 + 3)) - 220 * k + 40 * Math.sin(k * 13 + i * 2); blob(x, y, 7 + 9 * hash(i + 4), "255,255,240", .85); } }); }
  // lightning far away: two short flashes of light over the whole picture
  const flash = (t, a) => { const k = bump(t, a, .12) + .7 * bump(t, a + .19, .22); if (k > .01) lit(() => { g.fillStyle = `rgba(190,214,255,${(.42 * k).toFixed(3)})`; g.fillRect(0, 0, W, H); }); };
  // a forged signature that ends where the pen is painted; the hand follows it
  const PEN = [560, 1520], SIG = Array.from({ length: 61 }, (_, i) => { const u = i / 60, a = i < 14 ? 34 : [15, 10, 24, 9, 13, 20][Math.floor(i / 8) % 6], e = Math.min(1, 7 * (1 - u)); return [PEN[0] - 110 * (1 - u) + 9 * Math.sin(i * .8) * e, PEN[1] - 6 * (1 - u) + a * Math.cos(i * .8 + .4) * e]; });
  const sigK = (t) => pr(t, at("vo03", 2) - .1, 1.5, E.lin);
  const SC = [
    { v: "vo01", img: "m_land01", cam: { c: [[540, 948], [540, 985]], z: [1.035, 1.13], p: [[-10, 0], [10, 0]], zp: [0, .03] }, still: [[540, 1560, 190, 380], [540, 950, 230, 160]], sky: 7,
      warp: w1, over: (t) => { o1(t); title(t, TT, { y: 322, px: 96, lh: 1.12, out: at("vo02") - .7 }); } },
    { v: "vo02", img: "m_land02", cam: { c: [[540, 900], [560, 1080]], z: [1.07, 1.30], p: [[-7, 0], [7, 0]], zp: [0, .025] }, wind: 1.3, still: [[540, 1450, 260, 460]], sky: 12,
      warp: (t) => { const n = bump(t, at("vo02", 3) - .2, .7), k = hold(t, at("vo02", 6) - .15, 99, .4); return [{ x: 540, y: 1200, rx: 110, ry: 110, r: .012 * sway(t) + .04 * n, px: 540, py: 1300 }, { x: 760, y: 1400, rx: 150, ry: 110, dy: -12 * k + 4 * loop(t, .9), px: 700, py: 1400 }]; },
      over: (t) => { flash(t, at("vo02", 1) + .62); leaves(t, { n: 9, cols: ["#6f8f3a", "#93a94c", "#4f6f2f"], sz: 14, y0: 500, y1: 1500, slow: .7 }); gust(t, at("vo02") - .1, at("vo03") - 1, { n: 6, y0: 500, y1: 1500, al: .32, w: 3 }); birds(t, at("vo02") - .3, 200, 640, 4, 70, 14, "rgba(30,34,44,.8)"); label(t, "Kuantan, 1985", 540, Yl, at("vo02", 0) - .05, at("vo02", 3) - .05, { px: 104 }); label(t, "A letter from the bank", 540, Yl, at("vo02", 3) + .02, at("vo03") - .35, { px: 84 }); } },
    { v: "vo03", img: "m_land03", cam: { c: [[540, 1280], [545, 930]], z: [1.55, 1.10], p: [[10, 0], [-10, 0]], zp: [.05, .01], e: "io", w: () => [at("vo03", 5) - .1, at("vo03", 9)] }, wind: 0, sky: 0,
      warp: (t) => { const k = sigK(t), n = Math.round(60 * k), dx = SIG[n][0] - PEN[0], dy = SIG[n][1] - PEN[1]; return [{ x: 760, y: 1420, rx: 420, ry: 300, dx: k < 1 ? dx : 0, dy: k < 1 ? dy * .6 : 0, px: 760, py: 1420, hard: .58 }, { x: 540, y: 700, rx: 240, ry: 160, r: .03 * Math.sin(TAU * .5 * on2(t)), px: 540, py: 850 }]; },
      over: (t) => { glow(t, 250, 1050, 330, .42, "255,238,160", .7); motes(t, 12, [60, 1000, 700, 1500], "255,240,180");
        g.save(); g.globalCompositeOperation = "multiply"; g.strokeStyle = "#1b2a5e"; g.lineWidth = 4.2 * V.z; g.lineCap = g.lineJoin = "round"; g.beginPath(); const N = Math.round(60 * sigK(t)); for (let i = 0; i <= N; i++) { const [x, y] = S(SIG[i][0], SIG[i][1], .72); i ? g.lineTo(x, y) : g.moveTo(x, y); } if (N) g.stroke(); g.restore();
        label(t, "A forged paper", 540, Yl, at("vo03", 2) - .1, at("vo03", 6) - .02, { px: 104 }); label(t, "A loan he never took", 540, Yl, at("vo03", 7) - .05, at("vo04") - .35, { px: 88 }); } },
    { v: "vo04", img: "m_land04", cam: { c: [[540, 1000], [540, 1080]], z: [1.05, 1.34], p: [[-6, 0], [6, 0]], zp: [0, .02], e: "io", w: () => [at("vo04", 6), at("vo04", 14) + .3] }, wind: 1.2, still: [[540, 1350, 220, 520], [540, 1050, 420, 380]], sky: 9, tint: [.98, 1, 1.05],
      warp: (t) => { const a = at("vo04", 14) + .1, j = t > a && t < a + .8 ? Math.sin((t - a) * 34) * Math.exp(-(t - a) * 6) : 0; return [{ x: 540, y: 1000, rx: 80, ry: 100, r: .07 * j, px: 540, py: 930 }]; },
      over: (t) => { flash(t, at("vo04") - .05); rain(t, 150, .40, .14); plips(t, [80, 1500, 1000, 1880], 20, .7); label(t, "The old rule", 540, Yl, at("vo04", 4), at("vo05") - .35, { px: 104, sub: "the one who didn't know, wins", spx: 58 }); } },
    { v: "vo05", img: "m_land05", cam: { c: [[540, 900], [540, 1060]], z: [1.05, 1.28], p: [[-5, 0], [5, 0]], zp: [0, .02] }, wind: .4, sky: 7, still: [[540, 1200, 200, 330]],
      dark: (t) => .16 * pr(t, at("vo05", 2) - .05, .25, E.sine) + .22 * pr(t, at("vo05", 6) - .1, .25, E.sine),
      warp: (t) => { const w = Math.sin(TAU * 1.1 * on2(t)); return [{ x: 540, y: 1150, rx: 130, ry: 260, dy: 5 * Math.abs(w), r: .014 * w, px: 540, py: 1350 }]; },
      over: (t) => { motes(t, 12, [80, 700, 1000, 1500], "255,214,150", .5); label(t, "Two courts", 540, Yl, at("vo05", 0), at("vo06") - .35, { px: 104, sub: "said no", spx: 74 }); } },
    { v: "vo06", img: "m_land06", cam: { c: [[540, 1200], [540, 960]], z: [1.40, 1.10], p: [[0, 10], [0, -10]], zp: [.03, .01], e: "io", w: () => [at("vo06") + .2, at("vo06", 7)] }, wind: .4, sky: 6,
      warp: (t) => [{ x: 540, y: 1200, rx: 80, ry: 90, r: .04 * loop(t, .33), px: 540, py: 1260 }],
      over: (t) => { glow(t, 540, 1000, 520, .34, "255,232,160", .1); rays(t, 540, 900, 1.57, 7, 1500, .15, "255,240,190", 1.4); motes(t, 24, [200, 800, 900, 1700], "255,240,190"); label(t, "The same court", 540, Yl, at("vo06", 5) - .1, at("vo07") - .35, { px: 104 }); } },
    { v: "vo07", img: "m_land07", cam: { c: [[540, 1220], [540, 960]], z: [1.45, 1.10], p: [[0, 8], [0, -8]], zp: [.03, .01], e: "io", w: () => [at("vo07", 3), at("vo07", 8)] }, wind: 0, sky: 0,
      warp: (t) => [],
      over: (t) => { const k = pr(t, at("vo07", 6), 1.4, E.sine); glow(t, 540, 1150, 420, .14 + .34 * k, "255,228,140", .3); motes(t, 34, [250, 500, 830, 1250], "255,232,150", .85, 8); label(t, "21 January 2010", 540, Yl, at("vo07", 0) - .05, at("vo07", 7) - .02, { px: 100 }); label(t, "“So obvious and blatant”", 540, Yl, at("vo07", 8) - .05, at("vo08") - .35, { px: 78, sub: "an error", spx: 70 }); } },
    { v: "vo08", img: "m_land08", cam: { c: [[540, 1150], [540, 960]], z: [1.40, 1.06], p: [[-10, 0], [10, 0]], zp: [.05, 0], e: "io" }, wind: 1.5, still: [[540, 1250, 330, 420]], sky: 10,
      warp: (t) => [{ x: 540, y: 1100, rx: 330, ry: 160, r: .012 * loop(t, .4), px: 540, py: 1250 }],
      over: (t) => { seeds(t); gust(t, at("vo08") - .2, at("vo09") - 1.2, { n: 9, y0: 700, y1: 1700, al: .42 }); birds(t, at("vo08"), 260, 620, 5, 70, 15, "rgba(40,50,80,.75)"); label(t, "1985 to 2010", 540, Yl, at("vo08", 0), at("vo09") - .35, { px: 116 }); } },
    { v: "vo09", img: "m_land09", cam: { c: [[540, 1300], [540, 860]], z: [1.42, 1.16], p: [[0, 8], [0, -8]], zp: [.03, .01], e: "io", w: () => [at("vo09", 7) - .3, at("vo09", 12)] }, wind: .8, sky: 0, water: [[[0, 700], [1080, 700], [1080, 1920], [0, 1920]]],
      warp: (t) => { const k = pr(t, at("vo09", 3), 3, E.sine); return [{ x: 540, y: 1500, rx: 260, ry: 200, dy: 26 * k, r: .06 * k + .012 * loop(t, .4), px: 540, py: 1550 }]; },
      over: (t) => { flies(t, 14, [60, 500, 1020, 1300]); sparkle(t, [100, 700, 980, 1500], 14, "255,236,190"); label(t, "Safer now", 540, Yl, at("vo09", 0), at("vo09", 7) - .05, { px: 116 }); label(t, "Not perfectly safe", 540, Yl, at("vo09", 7) + .02, at("vo10") - .35, { px: 98 }); } },
    { v: "vo10", img: "m_land10", cam: { c: [[540, 900], [540, 1180]], z: [1.05, 1.34], p: [[-6, 0], [6, 0]], zp: [0, .02], e: "io", w: () => [at("vo10", 4), at("vo10", 10)] }, wind: .8, sky: 6,
      warp: (t) => [{ x: 540, y: 900, rx: 120, ry: 120, r: .02 * loop(t, .3), px: 540, py: 1000 }],
      over: (t) => { motes(t, 22, [80, 900, 1000, 1750], "255,232,180"); label(t, "Check what is", 540, Yl, at("vo10", 0) - .05, at("vo10", 6) - .1, { px: 100, sub: "in your name", spx: 84 }); label(t, "Follow senanghomes", 540, Yl, at("vo10", 6) - .03, F - 1.1, { px: 92, sub: "for more information like this", spx: 56 }); } },
    { v: "vo10", from: F - 1.3, img: "m_land01", loop: 1, cam: { c: [[540, 947], [540, 948]], z: [1.03, 1.035], p: [[-14, 0], [-10, 0]], zp: [0, 0] }, still: [[540, 1560, 190, 380], [540, 950, 230, 160]], sky: 7,
      warp: w1, over: (t) => { o1(t); title(t, TT, { y: 322, px: 96, lh: 1.12, out: 0 }); } },
  ];
