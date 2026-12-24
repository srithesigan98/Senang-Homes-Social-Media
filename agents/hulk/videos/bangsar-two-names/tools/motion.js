    // Two clocks: the camera (tl) runs smooth at 30 fps, the paper cut-outs (P) hold 12 poses a second like stop-motion.
    const tl = gsap.timeline({ paused: true }), P = gsap.timeline({ paused: true });
    tl.to(P, { time: FILM, duration: FILM, ease: `steps(${Math.round(FILM * 12)})` }, 0);
    const $ = (s) => "#" + s, W12 = 1 / 12;
    const show = (s, ...w) => { gsap.set($(s), { opacity: w[0][0] === 0 ? 1 : 0 }); w.forEach(([a, b]) => { if (a > 0) tl.set($(s), { opacity: 1 }, a); if (b < 90) tl.set($(s), { opacity: 0 }, b); }); };
    const rot = (o) => Object.entries(o).forEach(([k, r]) => gsap.set($(k), { rotation: r, transformOrigin: "50% 50%" }));
    // a cut-out slapped onto the page: big, too small, home
    const slap = (s, t, r = 0, T = P) => { gsap.set($(s), { opacity: 0, rotation: r }); [[1.5, r - 6], [0.94, r + 2], [1.03, r - 1], [1, r]].forEach(([sc, ro], i) => T.set($(s), { opacity: 1, scale: sc, rotation: ro, transformOrigin: "50% 50%" }, t + i * W12)); };
    const punch = (s, t) => [1.14, 0.95, 1.03, 1].forEach((k, i) => P.set($(s), { scale: k, transformOrigin: "50% 50%", display: "inline-block" }, t + i * W12));
    const slide = (s, t, from, r = 0, d = 0.42) => { gsap.set($(s), { opacity: 0, rotation: r }); P.set($(s), { opacity: 1 }, t); P.fromTo($(s), { x: 0, y: 0, ...from }, { x: 0, y: 0, rotation: r, duration: d, ease: "back.out(1.5)", immediateRender: false }, t); };
    const off = (s, t, to, d = 0.25) => { P.to($(s), { ...to, duration: d, ease: "power2.in" }, t); P.set($(s), { opacity: 0 }, t + d); };
    const wob = (s, t, list, o = "50% 100%") => list.forEach((r, i) => P.set($(s), { rotation: r, transformOrigin: o }, t + i * W12));
    const draw = (s, t, d) => { const n = document.querySelector($(s)), l = Math.ceil(n.getTotalLength()) + 4; gsap.set(n, { strokeDasharray: l, strokeDashoffset: l }); P.to(n, { strokeDashoffset: 0, duration: d, ease: "none" }, t); };
    const jolt = (s, t, a = 14) => [[-a, a * 0.6], [a * 0.7, -a * 0.5], [-a * 0.3, a * 0.2], [0, 0]].forEach(([x, y], i) => tl.set($(s), { x, y, scale: x || y ? 1.035 : 1, transformOrigin: "50% 50%" }, t + i / 15));
    // the paper itself: grain changes 8 times a second, the ground sheet shifts by a hair
    [0, 1, 2].forEach((k) => gsap.set($("gn" + k), { opacity: k ? 0 : 0.75 }));
    for (let i = 0; i < FILM * 8; i++) [0, 1, 2].forEach((k) => tl.set($("gn" + k), { opacity: i % 3 === k ? 0.75 : 0 }, i / 8));
    // each scene is a torn sheet that slides over the last one: [scene, starts moving, side it comes from]
    const from = { r: { x: 1240 }, l: { x: -1240 }, t: { y: -2080 }, b: { y: 2080 } };
    const IN = [["s2", 3.42, "r"], ["s3", 7.5, "b"], ["s4", 11.08, "r"], ["s5", 15.28, "t"], ["s6", 17.92, "r"], ["s8", 25.46, "b"], ["s9", 30.16, "r"], ["s1", 32.02, "r"]];
    IN.forEach(([s, t, d], n) => { const e = n < IN.length - 1 ? IN[n + 1][1] + 0.36 : 99;
      if (s === "s1") show(s, [0, 3.8], [t, 99]); else show(s, [t, e]);
      tl.fromTo($(s + "-in"), { x: 0, y: 0, ...from[d] }, { x: 0, y: 0, duration: 0.34, ease: "power3.out", immediateRender: false }, t); });
    gsap.set("#s1", { zIndex: 0 }); tl.set("#s1", { zIndex: 9 }, 5);
    IN.forEach(([b], n) => { for (let i = 0; i < FILM * 4; i++) P.set($(b + "-bg"), { x: [0, 2, -1][(i + n) % 3], y: [0, -2, 1][(i + n) % 3], scale: 0.988 }, i / 4); });

    // paper dolls: sleeves turn at the shoulder (the origin is in the HTML), eyes look about, hats tip
    const at = (s, o, t) => (t <= 0 ? gsap.set($(s), o) : P.set($(s), o, t)); // a pose at 0 is the starting pose, so frame 0 has it
    const arm = (s, ...l) => l.forEach(([t, r]) => at(s, { rotation: r }, t));
    const turn = (s, o, ...l) => l.forEach(([t, r]) => at(s, { rotation: r, transformOrigin: o }, t));
    const NECK = "50% 98%", HAT = "50% 92%";
    const look = (p, ...l) => l.forEach(([t, x, y, lid = 0.25]) => [0, 1].forEach((n) => { at(p + "-e" + n + "p", { x, y }, t); at(p + "-e" + n + "l", { scaleY: lid, transformOrigin: "50% 0%" }, t); }));
    const blink = (p, ...l) => l.forEach((t) => { [0, 1].forEach((n) => { P.set($(p + "-e" + n + "l"), { scaleY: 2 }, t).set($(p + "-e" + n + "l"), { scaleY: 0.25 }, t + 0.12); }); });
    const hat = (p, t, a = -16, y = -70) => [[0, y * 0.6, a * 0.5], [1, y, a], [2, y * 1.05, a * 1.1], [4, y, a * 0.8], [6, y * 0.4, a * 0.4], [7, 0, 0]].forEach(([i, dy, r]) => P.set($(p + "-hat"), { y: dy, rotation: r, transformOrigin: HAT }, t + i * W12));
    const hop = (s, t, n, h = 46, d = 0.17) => { for (let i = 0; i < n; i++) P.set($(s), { y: -h }, t + i * 2 * d).set($(s), { y: 0 }, t + (i * 2 + 1) * d); };
    const swap = (list, t) => list.forEach((s, i) => off(s, t + i * 0.04, { x: i % 2 ? 1100 : -1100, rotation: i % 2 ? -8 : 8 }, 0.17));

    // 1. hook: the word tears into two names. Everything is back in its first pose before the film returns here
    rot({ h1a: -2, h1b: 1.4 }); [["b1", 12, -10], ["g1m", 10, -12]].forEach(([p, l, r]) => { arm(p + "-al", [0, l]); arm(p + "-ar", [0, r]); });
    const first = (t) => { ["b1", "g1m", "sg1", "sg2"].forEach((s) => at(s, { x: 0, y: 0, rotation: 0 }, t)); look("b1", [t, 0, 6]); look("g1m", [t, 0, 6]); arm("b1-al", [t, 12]); arm("b1-ar", [t, -10]); arm("g1m-al", [t, 10]); arm("g1m-ar", [t, -12]); turn("b1-head", NECK, [t, 0]); turn("g1m-head", NECK, [t, 0]); };
    first(0); turn("b1-head", NECK, [0.17, -4], [0.42, 3], [0.67, -2]); turn("g1m-head", NECK, [0.25, 4], [0.5, -3], [0.75, 2]);
    [[0.92, -14, -2, 12, 2], [1.0, -52, -6, 46, 6], [1.09, -38, -3, 32, 3], [1.17, -44, -4, 38, 4]].forEach(([t, x, r, x2, r2]) => { ["b1", "sg1"].forEach((s) => P.set($(s), { x, rotation: r, transformOrigin: "50% 60%" }, t)); ["g1m", "sg2"].forEach((s) => P.set($(s), { x: x2, rotation: r2, transformOrigin: "50% 60%" }, t)); });
    jolt("s1-in", 0.94, 24); look("b1", [1.0, 9, 2, 0]); look("g1m", [1.0, -9, 2, 0]); arm("b1-al", [1.0, 120], [1.17, 140], [1.34, 126]); arm("g1m-ar", [1.0, -120], [1.17, -140], [1.34, -126]); punch("h1b-t", 1.17);
    hat("b1", 1.5, -14); hat("g1m", 1.67, 14); arm("b1-al", [2.0, 14]); arm("g1m-ar", [2.0, -14]);
    swap(["h1a", "h1b"], 2.1); slap("h1c", 2.25, -2); slap("h1d", 2.75, 1.6); jolt("s1-in", 2.79, 16); look("b1", [2.4, -8, -4], [2.9, 9, 0]); look("g1m", [2.4, 8, -4], [2.9, -9, 0]); hop("b1-head", 2.8, 1, 18); hop("g1m-head", 2.9, 1, 18);
    tl.fromTo("#s1", { scale: 1 }, { scale: 1.05, duration: 3.4, ease: "none" }, 0).set("#s1", { scale: 1 }, 5);
    [4, 5].forEach(() => 0); P.set(["#h1c", "#h1d"], { opacity: 0 }, 4.2); first(4.2);
    slap("h1e", 32.3, -2); slap("h1f", 32.72, 1.4); turn("b1-head", NECK, [32.5, -4], [32.9, 4], [33.3, 0]); turn("g1m-head", NECK, [32.6, 4], [33.0, -4], [33.4, 0]); hat("b1", 33.3, -14); hat("g1m", 33.45, 14);
    swap(["h1e", "h1f"], 33.86); P.set(["#h1a", "#h1b"], { x: 0, y: 0 }, 5); [["h1a", -2], ["h1b", 1.4]].forEach(([s, r], n) => [[1.5, r - 6], [0.94, r + 2], [1.03, r - 1], [1, r]].forEach(([k, q], i) => P.set($(s), { opacity: 1, scale: k, rotation: q, transformOrigin: "50% 50%" }, 34.0 + n * 0.09 + i * W12))); first(34.2);

    // 2. 1906. The two near wheels are their own cut-outs, so they turn
    slap("h2a", 3.72, -2.4); jolt("s2-in", 3.78, 18); gsap.set("#car2", { x: -1000 }); P.to("#car2", { x: 0, duration: 1.3, ease: "power2.out" }, 4.6); for (let i = 0; i < 38; i++) { const t = 4.6 + i * W12, v = i < 14 ? 1 : 0.45; ["wr2", "wf2"].forEach((w) => P.set($(w), { rotation: (i < 14 ? i * 34 : 14 * 34 + (i - 14) * 14), transformOrigin: "50% 50%" }, t)); P.set("#car2b", { y: i % 2 ? -5 * v : 0 }, t); }
    P.to("#car2", { x: 40, duration: 1.8, ease: "none" }, 5.95); [0, 1, 2].forEach((n) => { gsap.set($("ty2" + n), { x: 1300 }); P.to($("ty2" + n), { x: 0, duration: 0.75, ease: "power2.out" }, 6.1 + n * 0.17); for (let i = 0; i < 18; i++) P.set($("ty2" + n), { rotation: -(i < 10 ? i * 38 : 380 + (i - 10) * 6), transformOrigin: "50% 50%" }, 6.1 + n * 0.17 + i * W12); });
    swap(["h2a"], 5.86); slap("h2b", 6.05, -1.8); slap("h2c", 6.95, 2); jolt("s2-in", 7.0, 18);

    // 3. London to Kuala Lumpur by ship, then trees around the dot
    slap("h3l", 7.76, -3); slap("h3a", 7.95, -1.8); slide("sp3", 7.8, { x: -400 }, -3, 0.25); draw("rt3", 8.2, 1.15);
    [[8.2, 0, 10], [8.37, -20, 60], [8.54, -30, 120], [8.7, -20, 170], [8.87, 20, 200], [9.04, 80, 214], [9.2, 140, 218], [9.37, 196, 218]].forEach(([t, x, y], i) => P.set("#sp3", { x, y, rotation: i % 2 ? 4 : -4, scale: 1 - i * 0.03 }, t)); slap("dot3", 9.42, 0); slap("h3k", 9.9, 2);
    slap("h3b", 8.9, 1.4); [0, 1, 2, 3, 4, 5, 6, 7].forEach((n) => { const s = "t3" + n, t = 9.3 + n * 0.13; gsap.set($(s), { opacity: 0 }); [[0.3, 8], [1.2, -5], [0.94, 3], [1, 0]].forEach(([k, r], i) => P.set($(s), { opacity: 1, scale: k, rotation: r, transformOrigin: "50% 96%" }, t + i * W12)); }); jolt("s3-in", 10.25, 12); punch("h3k-t", 10.3);

    // 4. the board
    slap("h4a", 11.36, -1.8); slap("pp4", 11.5, -2); slap("h4b", 12.0, 1.4); [["b4", 12.9, 12, -10], ["g4m", 14.05, 10, -12]].forEach(([p, t, l, r]) => { arm(p + "-al", [0, l]); arm(p + "-ar", [0, r]); gsap.set($(p), { y: 620 }); P.to($(p), { y: 0, duration: 0.42, ease: "back.out(1.5)" }, t); look(p, [0, 0, 4]); });
    slap("n4b", 13.2, -2); hat("b4", 13.6, -16); jolt("s4-in", 13.62, 12); blink("b4", 13.4, 14.5); look("b4", [14.2, 9, 0]); slap("n4g", 14.34, 2); hat("g4m", 14.7, 16); jolt("s4-in", 14.72, 12); look("g4m", [14.9, -9, 0]); blink("g4m", 14.6);

    // 5. the estate board drops from its beam and swings
    slap("h5", 15.6, -1.6); gsap.set("#bd5", { y: -900 }); P.to("#bd5", { y: 0, duration: 0.25, ease: "power2.in" }, 16.5); wob("bd5", 16.75, [7, -6, 5, -4, 3, -2.4, 1.6, -1, 0], "50% 0%"); jolt("s5-in", 16.75, 24); [0, 1, 2, 3, 4, 5].forEach((n) => wob("t5" + n, 15.7 + n * 0.09, [3, -2, 2, -1, 0], "50% 96%")); ["t5b0", "t5b1"].forEach((s, n) => wob(s, 16.8 + n * 0.09, [4, -3, 2, -1, 0], "50% 96%"));

    // (#wd moves on tl, #wd-in on P: one element on both clocks would depend on the order frames are reached in)
    // 6. the word rides in with the workers' sheet, in its own layer. Scissors take out E-GRI
    show("wd", [17.92, 99]); tl.fromTo("#wd", { x: 1240 }, { x: 0, duration: 0.34, ease: "power3.out", immediateRender: false }, 17.92); gsap.set("#wA", { opacity: 0 }); show("w0", [0, 21.45]); ["wB", "wU", "wN", "wE", "wS"].forEach((s) => { gsap.set($(s), { opacity: 0 }); P.set($(s), { opacity: 1 }, 21.44); });
    slap("h6a", 18.3, -1.8); slap("h6b", 18.75, 1.2); slide("wk6", 18.35, { x: -700 }, 0, 0.34); draw("la6", 19.0, 0.75); [[18.85, 0, 0], [19.0, 60, 20], [19.17, 130, 46], [19.34, 200, 70], [19.5, 270, 96], [19.67, 300, 106], [19.9, 40, 10]].forEach(([t, x, y]) => P.set("#wk6", { x, y }, t));
    swap(["h6a", "h6b"], 20.2); slap("h6c", 20.4, -2.4); jolt("s6-in", 20.68, 14); punch("h6c-t", 20.68); wob("wd-in", 20.45, [-2, 2, -2, 1, 0], "50% 50%"); off("wk6", 20.95, { x: -900 }, 0.25);
    const CUT1 = 75 + 30 + 1.935 * 165, CUT2 = 75 + 30 + 3.846 * 165; gsap.set(["#sn", "#snc"], { opacity: 0 }); // the blades meet on the seam, left of E and right of I
    P.set("#sn", { opacity: 1, x: CUT1 - 130, y: 1150 }, 21.1).to("#sn", { y: 700, duration: 0.25, ease: "power2.out" }, 21.12).to("#sn", { y: 560, duration: 0.17, ease: "none" }, 21.37).set("#sn", { x: CUT2 - 130, y: 790 }, 21.6).to("#sn", { y: 560, duration: 0.25, ease: "none" }, 21.62); for (let k = 0; k < 9; k++) P.set("#sno", { opacity: k % 2 ? 0 : 1 }, 21.12 + k * W12).set("#snc", { opacity: k % 2 ? 1 : 0 }, 21.12 + k * W12); off("sn", 21.9, { y: 2000 }, 0.25);
    swap(["h6c"], 21.16); slap("h6d", 21.36, -1.6); P.set("#wE", { rotation: 3 }, 21.45).set("#wE", { rotation: -2 }, 21.62).set("#wE", { rotation: 4 }, 21.86).to("#wE", { y: 1500, rotation: 40, duration: 0.5, ease: "power2.in" }, 21.95).set("#wE", { opacity: 0 }, 22.46);
    const GAP = 1.911 * 165, HALF = GAP / 2; ["wB", "wU", "wN"].forEach((s) => P.to($(s), { x: HALF, duration: 0.25, ease: "power2.in" }, 22.0)); P.to("#wS", { x: -HALF, duration: 0.25, ease: "power2.in" }, 22.0); jolt("wd", 22.27, 20); jolt("s6-in", 22.27, 16);

    // 7. one letter changes: the U is pulled off, a red A goes on
    swap(["h6d"], 22.72); slap("h7a", 22.92, -2); slap("h7b", 23.3, 1.4); const UX = 75 + HALF + 30 + 0.715 * 165; gsap.set("#pl", { opacity: 0 });
    P.set("#pl", { opacity: 1, x: UX - 115, y: 1500 }, 23.2).to("#pl", { y: 790, duration: 0.34, ease: "power2.out" }, 23.22); [[23.64, 0, 0], [23.72, -8, 22], [23.8, -20, 50]].forEach(([t, x, y], i) => { P.set("#wU", { x: HALF + x, y, rotation: 4 * i, transformOrigin: "26% 50%" }, t).set("#pl", { x: UX - 115 + x, y: 790 + y }, t); });
    P.to("#wU", { x: HALF - 160, y: 1200, rotation: 30, duration: 0.34, ease: "power2.in" }, 23.9).to("#pl", { x: UX - 260, y: 1940, duration: 0.34, ease: "power2.in" }, 23.9).set(["#wU", "#pl"], { opacity: 0 }, 24.24);
    P.set("#wA", { x: HALF }, 5); [[1.7, -12], [0.92, 5], [1.05, 1], [1, 3]].forEach(([k, r], i) => P.set("#wA", { opacity: 1, x: HALF, scale: k, rotation: r, transformOrigin: "50% 50%" }, 24.36 + i * W12)); jolt("wd", 24.46, 14); [[1.16, -2], [1.06, 1], [1.1, -1], [1.08, 0]].forEach(([k, r], i) => P.set("#wd-in", { scale: k, rotation: r }, 24.78 + i * W12)); jolt("s6-in", 24.8, 22); swap(["h7a", "h7b"], 24.62);

    // 8. the trees fall, the condos rise, the word does not move. Then the nine projects
    [0, 1, 2, 3, 4].forEach((n) => { const t = 26.2 + n * 0.09, r = n % 2 ? 1 : -1; [[4 * r, 0], [-3 * r, 0], [26 * r, 0], [62 * r, 20], [86 * r, 40], [82 * r, 40], [84 * r, 40]].forEach(([q, y], i) => P.set($("t8" + n), { rotation: q, y, transformOrigin: "50% 96%" }, t + i * W12)); P.to($("t8" + n), { y: 1100, duration: 0.34, ease: "power2.in" }, t + 0.75).set($("t8" + n), { opacity: 0 }, t + 1.1); });
    slap("h8a", 25.8, -1.8); slap("h8b", 26.42, 1.6); jolt("s8-in", 26.7, 22); swap(["h8a", "h8b"], 26.98); slap("h8c", 27.08, -1.8); slap("h8d", 27.42, 1.6); punch("wd-in", 27.42);
    [0, 1, 2, 3, 4, 5].forEach((n) => { gsap.set($("bl" + n), { y: 1000 }); P.to($("bl" + n), { y: 0, duration: 0.42, ease: "back.out(1.3)" }, 26.85 + n * 0.08); });
    swap(["h8c", "h8d"], 27.98); slap("h8e", 28.2, -1.4); P.to("#wd-in", { y: -248, scale: 1, duration: 0.25, ease: "power2.out" }, 28.1); for (let n = 0; n < 9; n++) slap("pj" + n, 28.6 + n * 0.13, [-1.5, 1.2, 1, -1.2][n % 4]);

    // 9. comment: the word is what you type
    P.to("#wd-in", { y: 0, scale: 1.05, duration: 0.25, ease: "power2.out" }, 30.2); slap("c9a", 30.4, -2); gsap.set("#hand9", { y: 800 }); P.to("#hand9", { y: 0, duration: 0.34, ease: "back.out(1.3)" }, 30.6); [30.92, 31.34, 31.76].forEach((t) => P.set("#hand9", { y: -46 }, t).set("#hand9", { y: 0 }, t + 2 * W12)); [[1.14, -1], [1.02, 1], [1.08, 0]].forEach(([k, r], i) => P.set("#wd-in", { scale: k, rotation: r }, 30.92 + i * W12)); slap("c9n", 30.72, -2); show("wd", [17.92, 32.38]);
