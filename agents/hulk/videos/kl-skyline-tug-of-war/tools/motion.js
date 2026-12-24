    // Two clocks: the camera (tl) runs smooth at 30 fps, the paper cut-outs (P) hold 12 poses a second like stop-motion.
    const tl = gsap.timeline({ paused: true }), P = gsap.timeline({ paused: true });
    tl.to(P, { time: FILM, duration: FILM, ease: `steps(${Math.round(FILM * 12)})` }, 0);
    const $ = (s) => "#" + s, W12 = 1 / 12, RAD = Math.PI / 180, NECK = "50% 96%";
    const at = (s, o, t) => (t <= 0 ? gsap.set($(s), o) : P.set($(s), o, t));  // a pose at 0 is the starting pose, so frame 0 has it
    const show = (s, ...w) => { gsap.set($(s), { opacity: w[0][0] === 0 ? 1 : 0 }); w.forEach(([a, b]) => { if (a > 0) tl.set($(s), { opacity: 1 }, a); if (b < 90) tl.set($(s), { opacity: 0 }, b); }); };
    // a cut-out slapped onto the page: big, too small, home
    const slap = (s, t, r = 0) => { gsap.set($(s), { opacity: 0, rotation: r }); [[1.5, r - 6], [0.94, r + 2], [1.03, r - 1], [1, r]].forEach(([sc, ro], i) => P.set($(s), { opacity: 1, scale: sc, rotation: ro, transformOrigin: "50% 50%" }, t + i * W12)); };
    const punch = (s, t, a = 0.14) => [1 + a, 1 - a / 3, 1 + a / 5, 1].forEach((k, i) => P.set($(s), { scale: k, transformOrigin: "50% 50%" }, t + i * W12));
    const slide = (s, t, from, r = 0, d = 0.42) => { gsap.set($(s), { opacity: 0, rotation: r }); P.set($(s), { opacity: 1 }, t); P.fromTo($(s), { x: 0, y: 0, ...from }, { x: 0, y: 0, rotation: r, duration: d, ease: "back.out(1.5)", immediateRender: false }, t); };
    const off = (s, t, to, d = 0.17) => { P.to($(s), { ...to, duration: d, ease: "power2.in" }, t); P.set($(s), { opacity: 0 }, t + d); };
    const jolt = (s, t, a = 14) => [[-a, a * 0.6], [a * 0.7, -a * 0.5], [-a * 0.3, a * 0.2], [0, 0]].forEach(([x, y], i) => tl.set($(s), { x, y, scale: x || y ? 1.03 : 1, transformOrigin: "50% 50%" }, t + i / 15));
    const turn = (s, o, ...list) => list.forEach(([t, r]) => at(s, { rotation: r, transformOrigin: o }, t));
    // a tower stands up out of the ground
    const grow = (s, t) => { gsap.set($(s), { opacity: 0 }); [[0.3], [1.22], [0.92], [1]].forEach(([k], i) => P.set($(s), { opacity: 1, scaleY: k, transformOrigin: "50% 100%" }, t + i * W12)); };
    // the paper itself: grain changes 8 times a second, the sheets shift by a hair
    [0, 1, 2].forEach((k) => gsap.set($("gn" + k), { opacity: k ? 0 : 0.75 }));
    for (let i = 0; i < FILM * 8; i++) [0, 1, 2].forEach((k) => tl.set($("gn" + k), { opacity: i % 3 === k ? 0.75 : 0 }, i / 8));
    ["s1-bg", "s2-bg", "m2-bg", "s3-bg", "s8-bg"].forEach((b, n) => { for (let i = 0; i < FILM * 4; i++) P.set($(b), { x: [0, 2, -1][(i + n) % 3], y: [0, -2, 1][(i + n) % 3], scale: 0.988 }, i / 4); });

    // who holds the rope. side -1 is offices (pulls left), +1 is homes (pulls right) ------------------------------------
    const foot = (c) => `${215 * c.k}px ${1268 * c.k}px`, wrap = (r) => ((r + 540) % 360) - 180;
    // o: x, y = where the feet moved; lean in degrees; rope = height of the rope, or aim = [left, right] arm angles against the page
    const hold = (p, side, t, o) => { const c = CAST[p], { x = 0, y = 0, lean = 0 } = o, q = lean * RAD; at(p, { x, y, rotation: lean, transformOrigin: foot(c) }, t);
      ["l", "r"].forEach((h, n) => { let a = o.aim && o.aim[n]; if (a === undefined || a === null) { const sx = (c[h][0] - 215) * c.k, sy = (c[h][1] - 1268) * c.k, wy = c.y + y + sx * Math.sin(q) + sy * Math.cos(q); a = (side * Math.acos(Math.max(-1, Math.min(1, (o.rope - wy) / (c.k * c.L))))) / RAD; }
        at(p + "-a" + h, { rotation: wrap(a - lean) }, t); }); };
    const open = (p, t, v) => { at(p + "-ho", { opacity: v }, t); at(p + "-hc", { opacity: v ? 0 : 1 }, t); };
    ["a1", "a2", "e2", "h2", "h1"].forEach((p) => open(p, 0, 0));

    // scenes ------------------------------------------------------------------------------------------------------------
    show("s1", [0, 3.7], [23.94, 99]); show("s2", [3.3, 6.5], [8.6, 20.8]); show("s3", [6.05, 9.0]); show("s8", [20.32, 24.4]);
    Object.entries({ s1: 0, s2: 1, s3: 2, s8: 3 }).forEach(([s, z]) => gsap.set($(s), { zIndex: z })); tl.set("#s1", { zIndex: 9 }, 5);
    const from = { r: { x: 1240 }, l: { x: -1240 }, t: { y: -2080 }, b: { y: 2080 } };
    [["s2", 3.3, "r"], ["s3", 6.05, "b"], ["s8", 20.32, "r"], ["s1", 23.94, "l"]].forEach(([s, t, d]) => tl.fromTo($(s + "-in"), { x: 0, y: 0, ...from[d] }, { x: 0, y: 0, duration: 0.34, ease: "power3.out", immediateRender: false }, t));
    tl.to("#s3-in", { x: -1300, duration: 0.3, ease: "power2.in" }, 8.68);

    // 1. hook, and the way back to it ---------------------------------------------------------------------------------------
    const tug1 = (t, u) => { const jerk = (a, d) => (u >= a && u < a + 0.6 ? d * Math.exp(-(u - a) * 5) : 0), i = Math.round(u * 12), s = u === 0 ? 0 : Math.sin(u * 7.1) * 12 + [0, 5, -4][((i % 3) + 3) % 3], d = s + jerk(1.92, -60) + jerk(2.75, 64), y = [0, 5, -4, 3][((i % 4) + 4) % 4] * (u === 0 ? 0 : 1), rp = R1 + y;
      at("r1l", { x: d, y, rotation: 0 }, t); at("r1r", { x: d, y, rotation: 0 }, t); at("f1", { x: d, y, rotation: -d * 0.25 }, t);
      const w = d * 0.08; hold("a1", -1, t, { x: d * 0.8, lean: -13 + w, rope: rp }); hold("h1", 1, t, { x: d * 0.8, lean: 13 + w, rope: rp }); hold("b1", -1, t, { x: d * 0.7, lean: -10 + w, rope: rp }); hold("i1", 1, t, { x: d * 0.7, lean: 9 + w, rope: rp });
      ["a1", "h1", "b1", "i1"].forEach((p, n) => at(p + "-head", { rotation: (n % 2 ? 1 : -1) * 4 + [0, 3, -2, 2][(((i + n) % 4) + 4) % 4] * (u === 0 ? 0 : 1), transformOrigin: NECK }, t)); };
    for (let i = 0; i <= 3.6 * 12; i++) tug1(i * W12, i * W12);
    [["h1a", -1.8], ["h1b", 1.4]].forEach(([s, r]) => gsap.set($(s), { rotation: r, transformOrigin: "50% 50%" })); punch("h1a", 1.92, 0.06); punch("h1b", 2.75, 0.06); tl.fromTo("#s1", { scale: 1 }, { scale: 1.045, duration: 3.5, ease: "none", transformOrigin: "50% 14%" }, 0).set("#s1", { scale: 1 }, 5);
    // goodbye: they let go of the rope and wave
    ["c1a", "c1b", "c1n"].forEach((s) => gsap.set($(s), { opacity: 0 })); tl.set("#h1a,#h1b", { opacity: 0 }, 5); slap("c1a", 24.36, -1.8); slap("c1b", 24.78, 1.2); slap("c1n", 25.8, -1); punch("c1b", 26.4, 0.06);
    for (let i = 0, t = 23.94; t < 27.2; i++, t += W12) { const s = Math.sin(i * 0.9), u = Math.floor(i / 2) % 2; ["r1l", "r1r"].forEach((r, n) => at(r, { x: 0, y: 392, rotation: 0 }, t)); at("f1", { x: 0, y: 392, rotation: 0 }, t);
      [["a1", -1, 158, 12], ["h1", 1, -12, -158], ["b1", -1, 150, 10], ["i1", 1, -10, -150]].forEach(([p, side, l, r], n) => { const k = n % 2 ? 1 : -1, v = (u ? 14 : -12) * k; hold(p, side, t, { x: n < 2 ? 0 : side * 6, y: (i + n * 3) % 6 < 2 ? -26 : 0, lean: s * 3 * k, aim: [side < 0 ? l + v : l, side < 0 ? r : r + v] }); at(p + "-head", { rotation: s * 5 * k, transformOrigin: NECK }, t); }); }
    open("h1", 24.36, 1); open("h1", 27.2, 0);
    ["c1a", "c1b", "c1n"].forEach((s, n) => off(s, 27.3 + n * 0.04, { x: n % 2 ? 1100 : -1100 })); [["h1a", -1.8, 27.52], ["h1b", 1.4, 27.68]].forEach(([s, r, t]) => { P.set($(s), { scale: 1.4, rotation: r - 5 }, t).set($(s), { scale: 0.95, rotation: r + 2 }, t + W12).set($(s), { scale: 1, rotation: r }, t + 2 * W12); tl.set($(s), { opacity: 1 }, t); });
    [[27.2, 300], [27.28, 150], [27.37, 40]].forEach(([t, y]) => { ["r1l", "r1r", "f1"].forEach((s) => at(s, { y }, t)); ["a1", "h1", "b1", "i1"].forEach((p, n) => hold(p, n % 2 ? 1 : -1, t, { lean: (n % 2 ? 1 : -1) * (300 - y) / 30, rope: R1 + y })); });
    for (let t = 27.45; t < FILM + 0.01; t += W12) tug1(t, Math.min(0, Math.round((t - FILM) * 12) / 12));

    // 2, 4 to 7. the field --------------------------------------------------------------------------------------------------
    const lead = (y) => COUNT[y][0] - COUNT[y][1];  // homes ahead is to the right
    const Y0 = 9.2, YD = 0.12, when = (y) => (y < 2023 ? Y0 + (y - 2000) * YD : { 2023: 14.3, 2024: 17.85, 2025: 18.25, 2026: 18.62 }[y]);
    // every counted tower stands up in its own year
    for (let n = 0; n < 25; n++) grow("uL" + n, 3.95 + n * 0.033); grow("uR0", 5.52);
    for (let y = 2000; y <= 2026; y++) [["R", 0], ["L", 1]].forEach(([s, k]) => { const a = COUNT[y - 1][k], b = COUNT[y][k], d = y < 2023 ? YD : 0.4; for (let n = a; n < b; n++) grow("u" + s + n, when(y) + (d * (n - a)) / Math.max(b - a, 1)); });
    const word = (s, v, t) => at(s + "-t", { textContent: v }, t);
    [["yr2", "START OF 2000"], ["nL2", "25"], ["nR2", "1"]].forEach(([s, v]) => word(s, v, 0));
    slap("yr2", 3.72, -1.2); slap("lL2", 4.5, -1); slap("nL2", 4.7, 1); slap("lR2", 5.3, 1); slap("nR2", 5.52, -1.5); jolt("s2-in", 5.56, 12);
    for (let y = 2000; y <= 2022; y++) { const t = when(y); word("yr2", "END OF " + y, t); word("nL2", COUNT[y][1], t); word("nR2", COUNT[y][0], t); }
    [["nL2", 2005], ["nL2", 2010], ["nL2", 2015], ["nR2", 2017], ["nR2", 2020], ["nR2", 2022]].forEach(([s, y]) => punch(s, when(y), 0.1));
    // the flag. During the count it stands exactly on the lead of that year
    const flagAt = (t) => { if (t < 3.8) return -4; if (t < 5.2) return -4 - 20 * Math.min(1, Math.floor((t - 3.8) / 0.28 + 1) / 5); if (t < Y0) return lead(1999); if (t < 14.25) { const y = Math.min(2022, 2000 + Math.floor((t - Y0) / YD + 0.001)); return lead(y); }
      if (t < 14.33) return 1; if (t < 14.41) return 6; if (t < 14.5) return 12; if (t < 14.58) return 10; if (t < 17.8) return lead(2023); for (const y of [2026, 2025, 2024]) if (t >= when(y) + 0.1) return lead(y); return lead(2023); };
    gsap.set("#m2", { x: 1300 }); gsap.set(["#e2", "#b2"].join(), { opacity: 1 }); const joins = { i2: 10.35, j2: 11.55 }; Object.keys(joins).forEach((p) => { gsap.set($(p), { opacity: 0 }); P.set($(p), { opacity: 1 }, joins[p]); });
    let fx = flagAt(3.3) * STEP;
    for (let i = Math.round(3.3 * 12); i < 20.8 * 12; i++) { const t = i * W12; if (t > 6.5 && t < 8.5) continue; const goal = flagAt(t) * STEP, frozen = t > 12.3 && t < 14.25, sway = frozen ? [0, 3, -2][i % 3] : [0, 4, -3, 2][i % 4]; fx += (goal - fx) * (t > 14.2 && t < 14.7 ? 1 : 0.75); const X = fx + sway;
      const won = t >= 14.25, y = won && t < 15.7 ? 0 : [0, 3, -2][i % 3];
      P.set("#w2", { x: -fx * 0.7 }, t).set("#f2", { x: X, y, rotation: frozen ? sway * 2 : -sway * 2 }, t).set("#r2r", { x: X, y }, t).set("#r2l", { x: X, y, rotation: won ? -31 : 0 }, t);
      const pull = Math.sin(i * 0.8), stepUp = (n) => ((i + n) % 6 < 2 ? -9 : 0);
      // offices: pull, then get dragged on their bellies
      if (!won) { ["a2", "b2", "e2"].forEach((p, n) => { hold(p, -1, t, { x: X, y: frozen ? 0 : stepUp(n * 2), lean: -12 - (frozen ? 5 : pull * 3), rope: R2 + y }); at(p + "-head", { rotation: frozen ? [6, 8, 5][i % 3] : pull * 4, transformOrigin: NECK }, t); }); }
      else { const e = Math.min(1, (t - 14.25) / 0.42), L = Math.sin(i * 1.7) * 2; hold("a2", -1, t, { x: X - 540 * e, y: -70 * Math.sin(e * 3.14) + 14 * e, lean: -12 + 90 * e + L, aim: [-90 + 14 * e, -84 + 8 * e] }); hold("b2", -1, t, { x: X - 330 * e, y: -330 * Math.sin(e * 3.14) - 118 * e, lean: -12 + 95 * e - L, aim: [-60 + pull * 16, -120 + pull * 20] }); hold("e2", -1, t, { x: X - 700 * e, lean: -12 + 70 * e, aim: [-90, -90] }); }
      // homes: hang on, then win
      ["h2", "i2", "j2"].forEach((p, n) => { if (joins[p] && t < joins[p]) return; const late = joins[p] ? Math.max(0, 1 - (t - joins[p]) / 0.34) * 420 : 0;
        if (won && t < 17.62) { const up = (i + n * 2) % 6 < 3; hold(p, 1, t, { x: X, y: up ? -24 : 0, lean: pull * 4 * (n % 2 ? 1 : -1), aim: [158 + (up ? 14 : -10), -158 - (up ? 14 : -10)] }); at(p + "-head", { rotation: pull * 8 * (n % 2 ? 1 : -1), transformOrigin: NECK }, t); }
        else { const drag = t < Y0 && !joins[p]; hold(p, 1, t, { x: X + late, y: late ? 0 : drag ? [0, -7][i % 2] : frozen ? 0 : stepUp(n * 2 + 1), lean: drag ? 19 + pull * 5 : 12 + (frozen ? 5 : pull * 3), rope: R2 + y }); at(p + "-head", { rotation: frozen ? [-6, -8, -5][i % 3] : drag ? pull * 12 : pull * 4, transformOrigin: NECK }, t); } }); }
    open("h2", 14.33, 1); open("h2", 17.62, 0); open("a2", 14.42, 1);
    for (let n = 0; n < 8; n++) { const p = "pa" + n; gsap.set($(p), { opacity: 0 }); for (let k = 0; k <= 13; k++) { const u = k / 13; P.set($(p), { opacity: 1, x: -170 + ((n - 3.5) * 74 + ((n * 53) % 70) - 35) * u * 1.5, y: 40 - (520 + (n % 3) * 130) * u * (1 - u) * 2.1 + (190 + ((n * 37) % 90)) * u, rotation: (n % 2 ? 1 : -1) * (40 + n * 9) * u * 6 }, 14.42 + k * W12); } }
    // freeze: what year?
    ["yr2", "lL2", "nL2", "lR2", "nR2"].forEach((s, n) => off(s, 12.52 + n * 0.02, { y: -760 })); tl.to("#z2", { scale: 1.34, duration: 1.95, ease: "power1.inOut", transformOrigin: "50% 78%" }, 12.28); slap("q2a", 12.72, -1.8); slap("q2b", 13.06, 1.4); [["q2a", -1300], ["q2b", 1300]].forEach(([s, x]) => off(s, 14.1, { x }, 0.13));
    // 2023: the rope snaps over, the sky behind them changes
    tl.set("#z2", { scale: 1 }, 14.27); tl.to("#m2", { x: 0, duration: 0.24, ease: "power3.out" }, 14.25); jolt("s2-in", 14.34, 34); slap("y23", 14.27, -3); punch("y23", 14.75, 0.08);
    tl.fromTo("#ry2", { rotation: 0, transformOrigin: "50% 51%" }, { rotation: 38, duration: 6.6, ease: "none", immediateRender: false }, 14.25);
    // the giant year shrinks into the date line, the new score lands under it
    [[15.42, 0.7, -50], [15.5, 0.34, -128], [15.59, 0.28, -136]].forEach(([t, scale, y]) => P.set("#y23", { scale, y, rotation: -1.2, transformOrigin: "50% 50%" }, t)); const back = (s, t, r) => { P.set($(s), { opacity: 1, y: 0, scale: 1.5, rotation: r - 6 }, t).set($(s), { scale: 0.94, rotation: r + 2 }, t + W12).set($(s), { scale: 1, rotation: r }, t + 2 * W12); };
    word("nR2", COUNT[2023][0], 14.3); word("nL2", COUNT[2023][1], 14.3); back("lR2", 15.5, 1); back("nR2", 15.54, -1.5); back("lL2", 15.66, -1); back("nL2", 15.7, 1); jolt("s2-in", 15.58, 10);
    // 22 in one year: 14 homes, 5 mixed, 3 offices and hotels
    ["y23", "lL2", "nL2", "lR2", "nR2"].forEach((s) => off(s, 16.36, { y: -760 }, 0.13)); for (let n = 0; n < 22; n++) grow("n" + n, 16.44 + n * 0.028); slap("t22", 16.42, -1.4); punch("t22", 17.0, 0.08);
    off("t22", 17.64, { y: -600 }, 0.13); for (let n = 0; n < 22; n++) { P.to($("n" + n), { y: 420, duration: 0.17, ease: "power2.in" }, 17.5 + (n % 11) * 0.012).set($("n" + n), { opacity: 0 }, 17.7 + (n % 11) * 0.012); }
    // today
    word("yr2", "TODAY", 17.6); back("yr2", 17.74, -1.2); ["lR2", "lL2"].forEach((s, n) => back(s, 17.82, n ? -1 : 1)); back("nR2", 17.82, -1.5); back("nL2", 17.86, 1); [2024, 2025, 2026].forEach((y) => { word("nR2", COUNT[y][0], when(y) + 0.1); word("nL2", COUNT[y][1], when(y) + 0.1); }); punch("nR2", 18.72, 0.16); jolt("s2-in", 18.74, 14); punch("nL2", 19.36, 0.1);
    tl.fromTo("#z2", { scale: 1 }, { scale: 1.05, duration: 2.6, ease: "none", transformOrigin: "50% 70%", immediateRender: false }, 17.7);

    // 3. the pop-up book ---------------------------------------------------------------------------------------------------
    const T3 = 178, order = [...Array(T3).keys()].sort((a, b) => ((a * 67) % 178) - ((b * 67) % 178)), rise = (n) => 6.5 + 1.62 * Math.pow(n / T3, 0.8);
    order.forEach((id, n) => grow("p" + id, rise(n) - W12)); word("h3a", "0", 0); for (let i = 0; i < 24; i++) { const t = 6.45 + i * W12; word("h3a", order.filter((_, n) => rise(n) <= t).length, t); } word("h3a", 178, 8.2);
    slap("h3a", 6.38, -2); slap("h3b", 7.5, 1.2); punch("h3a", 8.2, 0.12); jolt("s3-in", 8.22, 16); tl.fromTo("#z3", { scale: 1, y: 30 }, { scale: 1.07, y: -10, duration: 2.9, ease: "none", transformOrigin: "50% 80%" }, 6.05);

    // 8. the view, for now --------------------------------------------------------------------------------------------------
    gsap.set("#dk8", { opacity: 0 }); gsap.set("#tw8", { y: 1300 });
    slap("h8a", 20.9, -1.6); slap("h8b", 21.42, 1.4); [[20.95, 0.94], [21.03, 0.8], [21.12, 0.6], [21.2, 0.4], [21.28, 0.2], [21.37, 0.25], [21.45, 0.22]].forEach(([t, k]) => ["cu8l", "cu8r"].forEach((s) => P.set($(s), { scaleX: k }, t)));
    for (let i = Math.round(20.3 * 12); i < 24.4 * 12; i++) { const t = i * W12, s = Math.sin(i * 0.8), up = i % 6 < 3; if (t < 21.45) hold("y8", 1, t, { lean: s * 2, aim: t < 20.95 ? [20, -20] : [20 + (t - 20.95) * 270, -20 - (t - 20.95) * 270] }); else if (t < 22.75) hold("y8", 1, t, { y: up ? -30 : 0, lean: s * 4, aim: [156 + (up ? 12 : -8), -156 - (up ? 12 : -8)] }); else if (t < 23.12) hold("y8", 1, t, { lean: 0, aim: [150 - (t - 22.75) * 300, -150 + (t - 22.75) * 300] }); else hold("y8", 1, t, { x: t < 23.4 ? [0, 8, -8][i % 3] : 0, y: 26, lean: 3, aim: [10, -10] });
      at("y8-head", { rotation: t < 22.75 ? s * 6 : t < 23.12 ? -12 : t < 23.4 ? [14, -10][i % 2] : 13, transformOrigin: NECK }, t); }
    [[22.42, 1060], [22.5, 1000], [22.58, 900], [22.67, 860], [22.75, 740], [22.83, 690], [22.92, 540], [23.0, 470], [23.08, 300], [23.17, 120], [23.25, -14], [23.33, 6], [23.42, 0]].forEach(([t, y]) => P.set("#tw8", { y }, t)); [[22.92, 0.12], [23.08, 0.26], [23.17, 0.42], [23.25, 0.55]].forEach(([t, o]) => P.set("#dk8", { opacity: o * 0.55 }, t)); jolt("s8-in", 23.24, 26);
    off("h8a", 22.3, { x: -1000 }); off("h8b", 22.34, { x: 1000 }); slap("h8c", 22.56, -1.6); slap("h8d", 23.0, 1.4); [22.42, 22.58, 22.75, 22.92, 23.08].forEach((t, n) => tl.set("#v8", { x: n % 2 ? 3 : -3 }, t).set("#v8", { x: 0 }, t + 0.06));
