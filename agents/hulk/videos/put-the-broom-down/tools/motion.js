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
    const IN = [["s2", 3.12, "t"], ["s3", 6.12, "r"], ["s4", 8.36, "l"], ["s5", 11.74, "r"], ["s6", 16.42, "b"], ["s7", 18.06, "r"], ["s8", 22.4, "t"], ["s9", 24.86, "r"], ["s10", 28.1, "b"], ["s1", 31.66, "l"]];
    IN.forEach(([s, t, d], n) => { const e = n < IN.length - 1 ? IN[n + 1][1] + 0.36 : 99;
      if (s === "s1") show(s, [0, 3.5], [t, 99]); else show(s, [t, e]);
      tl.fromTo($(s + "-in"), { x: 0, y: 0, ...from[d] }, { x: 0, y: 0, duration: 0.34, ease: "power3.out", immediateRender: false }, t); });
    gsap.set(IN.map(([s]) => "#" + s), { zIndex: 1 }); gsap.set("#s1", { zIndex: 0 }); tl.set("#s1", { zIndex: 9 }, 5);
    ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9", "s10"].forEach((b, n) => { for (let i = 0; i < FILM * 4; i++) P.set($(b + "-bg"), { x: [0, 2, -1][(i + n) % 3], y: [0, -2, 1][(i + n) % 3], scale: 0.988 }, i / 4); });

  
    const at = (s, o, t) => (t <= 0 ? gsap.set(s, o) : P.set(s, o, t));  // a pose at 0 is the starting pose, so frame 0 has it
    const look = (p, ...list) => list.forEach(([t, x, y, lid = 1]) => { at($(p + "-pu"), { x, y }, t); at($(p + "-lid"), { scaleY: lid, transformOrigin: "50% 0%" }, t); });
    const hop = (s, t, n, h = 60, d = 0.17) => { for (let i = 0; i < n; i++) P.set($(s), { y: -h }, t + i * 2 * d).set($(s), { y: 0 }, t + (i * 2 + 1) * d); };

    const mouth = (p, ...list) => list.forEach(([t, k]) => at($(p + "-mo"), { scaleY: k, scaleX: 0.6 + 0.4 * k, transformOrigin: "50% 50%" }, t));
    const eyes = (p, ...list) => { look(p + "a", ...list); look(p + "b", ...list); };

    const swap = (l, t) => l.forEach((s) => P.set($(s), { opacity: 0 }, t));
    const say = (p, t0, t1, a = 0.5, b = 1.3) => { for (let t = t0, i = 0; t < t1; t += 2 * W12, i++) mouth(p, [t, i % 2 ? a : b]); mouth(p, [t1, 0.5]); };
    const blink = (p, ...ts) => ts.forEach((t) => ["a", "b"].forEach((e) => { P.set($(p + e + "-lid"), { scaleY: 2.4 }, t); P.set($(p + e + "-lid"), { scaleY: 0.4 }, t + 2 * W12); }));
    const drop = (s, t, y = 260, r = 0) => { gsap.set($(s), { opacity: 0 }); [[-y, -6], [0, 2], [-10, -1], [0, r]].forEach(([dy, ro], i) => P.set($(s), { opacity: 1, y: dy, rotation: ro, transformOrigin: "50% 50%" }, t + i * W12)); };

    const big = (s, t, r = 0, o = "50% 100%") => { gsap.set($(s), { opacity: 0 }); [[0.2, r - 8], [1.16, r + 5], [0.93, r - 3], [1.03, r + 1], [1, r]].forEach(([k, q], i) => P.set($(s), { opacity: 1, scale: k, rotation: q, transformOrigin: o }, t + i * W12)); };

    // a cast member steps through poses: [time, x, y, turn, size, seen]
    const go = (s, ...list) => list.forEach(([t, x, y, r = 0, k = 1, o = 1]) => at($(s), { x, y, rotation: r, scale: k, opacity: o }, t));
    const steps = (t, d, list) => list.map((p, i) => [t + i * d, ...p]);
    // one stroke of the broom: back, through, and to rest. dir 1 sweeps to the right
    const sweep = (p, t, rest, dir = 1) => [[-3, 7], [-2, 9], [-1, 0], [0, -14], [1, -17], [2, -9], [3, 0]].forEach(([k, r]) => { at($(p), { rotation: rest + r * dir }, t + k * W12); at($(p + "h"), { rotation: [-3, -2].includes(k) ? -6 * dir : k < 2 ? 9 * dir : 0, scaleY: k === 0 ? 0.94 : 1 }, t + k * W12); });
    // a coin flicked along the floor
    const flick = (s, t, x, y, n = 6, h = 150) => { for (let i = 1; i <= n; i++) { const q = i / n; P.set($(s), { x: x * q, y: y * q - h * 4 * q * (1 - q), rotation: 70 * i, scale: 1 - 0.45 * q }, t + i * W12); } P.set($(s), { opacity: 0 }, t + (n + 1) * W12); };
    // Luck walks: legs swap, the diamond rocks
    const walk = (p, t0, t1) => { for (let t = t0, i = 0; t < t1; t += 2 * W12, i++) { at($(p + "l0"), { rotation: i % 2 ? 24 : -20 }, t); at($(p + "l1"), { rotation: i % 2 ? -20 : 24 }, t); } at($(p + "l0"), { rotation: 0 }, t1); at($(p + "l1"), { rotation: 0 }, t1); };
    const chew = (p, t0, t1) => { for (let t = t0, i = 0; t < t1; t += 2 * W12, i++) at($(p + "-j"), { rotation: i % 2 ? 0 : -13 }, t); at($(p + "-j"), { rotation: 0 }, t1); };
    const pair = (ids, o, t) => ids.forEach((e) => at($(e + "-eye"), { opacity: o }, t));

    // 1. hook. The first and last frames match: home() is that pose
    const home = (t) => { at("#b1", { rotation: -20, x: 0, y: 0 }, t); at("#b1h", { rotation: 0, scaleY: 1 }, t); go("k1", [t, 0, 0, 4]); eyes("b1", [t, 10, 14, 0.7]); mouth("b1", [t, 0.5]); eyes("k1", [t, -14, 4, 0]); eyes("g1", [t, 0, 0, 0]); pair(["g1a", "g1b"], 1, t); pair(["e1a", "e1b"], 0, t); [0, 1, 2, 3].forEach((n) => at("#co1" + n, { x: 0, y: 0, rotation: [0, 30, -20, 50][n], scale: 1, opacity: 1 }, t)); };
    rot({ h1a: -1.6, h1b: 1.2 }); home(0); swap(["h1c", "h1d", "h1e", "h1f"], 0); gsap.set(["#h1c", "#h1d", "#h1e", "#h1f"], { opacity: 0 });
    [0.42, 0.86].forEach((t, j) => { sweep("b1", t, -20); jolt("s1-in", t, 12); flick("co1" + (j ? 1 : 0), t, j ? 330 : 420, j ? -480 : -420); wob("k1", t + W12, [14, -4, 4], "50% 50%"); }); eyes("k1", [0.42, -10, 14, 0], [0.86, 8, 10, 0]); mouth("b1", [0.42, 1.2], [0.7, 0.5], [0.86, 1.2]); punch("h1b-t", 0.44);
    swap(["h1a", "h1b"], 1.2); slap("h1c", 1.24, -1.4); slap("h1d", 2.0, 1.2);
    sweep("b1", 1.5, -20); flick("co13", 1.5, 560, -520); go("k1", ...steps(1.5, W12, [[60, -40, 24], [90, -10, 16], [84, 0, 8]])); jolt("s1-in", 1.5, 14); eyes("k1", [1.5, 0, 0, 0], [1.75, -14, 4, 0]);
    sweep("b1", 2.04, -20); flick("co12", 2.04, 90, -480); go("k1", ...steps(2.04, W12, [[130, -70, 40, 0.96], [150, -30, 28, 0.94], [146, -14, 18, 0.94]])); jolt("s1-in", 2.04, 16);
    sweep("b1", 2.56, -20); go("k1", ...steps(2.56, W12, [[150, -120, 80, 0.8], [130, -190, 170, 0.6], [110, -220, 260, 0.42], [104, -210, 340, 0.28], [104, -210, 340, 0.28, 0]])); jolt("s1-in", 2.56, 26); eyes("b1", [0.86, 14, 10, 0.4], [2.56, 14, 0, 0]); mouth("b1", [2.56, 1.6]);
    eyes("g1", [1.5, 0, 0, 0], [2.3, -8, 6, 0], [2.9, -6, 10, 0]); blink("g1", 0.7); pair(["e1a", "e1b"], 1, 2.96); eyes("e1", [0, 0, 0, 0], [2.96, 8, -10, 0]);
    tl.fromTo("#s1", { scale: 1, transformOrigin: "40% 14%" }, { scale: 1.05, duration: 3.1, ease: "none" }, 0).set("#s1", { scale: 1 }, 5);
    home(5); swap(["h1c", "h1d"], 5); at("#b1", { x: -620, rotation: -20 }, 5);
    slap("h1e", 31.98, -1.6); slap("h1f", 32.42, 1.2); jolt("s1-in", 32.46, 12); [-420, -300, -300, -170, -170, -60, -60, 0].forEach((x, i) => P.set("#b1", { x, y: i % 2 ? 0 : -46, rotation: i % 2 ? -20 : -23 }, 32.0 + i * 1.5 * W12)); eyes("b1", [5, 14, 0, 0.3], [32.3, -14, 0, 0.3], [32.6, 14, 0, 0.3]); eyes("k1", [5, 0, 10, 1.6], [32.75, -14, 4, 0.8], [33.0, -14, 4, 0]); [31.9, 32.2].forEach((t) => wob("k1", t, [2, 4], "50% 50%"));
    swap(["h1e", "h1f"], 32.96); [["h1a", -1.6], ["h1b", 1.2]].forEach(([s, r], n) => [[1.5, r - 6], [0.94, r + 2], [1.03, r - 1], [1, r]].forEach(([k, q], i) => P.set($(s), { opacity: 1, scale: k, rotation: q, transformOrigin: "50% 50%" }, 33.0 + n * 0.02 + i * W12))); home(33.3);

    // 2. Luck moves in
    slap("h2a", 3.44, -1.4); slap("h2b", 3.86, 1.2); jolt("s2-in", 3.9, 16); drop("la2", 3.4, 600); drop("lb2", 3.56, 600); [0, 1].forEach((n) => { drop("or2" + n, 3.9 + n * 0.17, 900); wob("or2" + n, 4.24 + n * 0.17, [8, -5, 0]); });
    gsap.set("#do2", { opacity: 0 }); gsap.set("#kk2", { opacity: 0 }); P.set("#do2", { opacity: 1 }, 4.76).set("#dc2", { opacity: 0 }, 4.76); jolt("s2-in", 4.76, 18); swap(["h2a", "h2b"], 4.8); slap("h2c", 4.84, -1.4); slap("h2d", 5.46, 1.2);
    go("kk2", [0, 60, -230, 0, 0.5, 0], [4.8, 60, -230, 0, 0.5], [4.97, 60, -260, -5, 0.52], [5.14, 50, -190, 4, 0.6], [5.3, 36, -200, -5, 0.68], [5.46, 20, -90, 4, 0.8], [5.63, 0, -60, -3, 0.94], [5.79, 0, 20, 0, 1]); walk("k2", 4.8, 5.8); jolt("s2-in", 5.8, 16); eyes("k2", [0, 0, 6, 0.3], [5.2, -12, 4, 0.2], [5.5, 12, 4, 0.2], [5.8, 0, 0, 0]); wob("kk2", 5.8, [-4, 3, 0]); ["la2", "lb2"].forEach((s) => wob(s, 5.8, [5, -4, 2, 0], "50% 0%"));

    // 3. luck or dust
    [["d3", -500], ["k3", 500]].forEach(([s, x], n) => { gsap.set($(s), { x }); [x * 0.6, x * 0.2, -x * 0.04, 0].forEach((q, i) => P.set($(s), { x: q, y: i === 1 ? -50 : 0 }, 6.3 + n * 0.1 + i * W12)); }); eyes("d3", [0, 12, 0, 0.4], [7.86, 0, 0, 0]); mouth("d3", [0, 0.5], [7.86, 1.3]); eyes("k3", [0, -12, 0, 0.3], [7.38, 0, 0, 0]);
    eyes("b3", [0, 0, 10, 0.2], [6.6, -18, 12, 0.1], [7.0, 18, 12, 0.1], [7.38, 18, 14, 0], [7.86, -18, 14, 0], [8.1, 0, 0, 0]); mouth("b3", [0, 0.4], [7.0, 0.8], [8.1, 1.5]); [[6.6, 2.5], [7.0, -2.5], [7.38, -3], [7.86, 3], [8.1, 0]].forEach(([t, r]) => at("#b3", { rotation: r }, t)); slap("h3a", 7.38, -2); slap("h3b", 7.86, 1.6); hop("k3", 7.38, 1, 70, 0.1); hop("d3", 7.86, 1, 70, 0.1); jolt("s3-in", 7.4, 12); jolt("s3-in", 7.88, 12);
    sweep("b3", 8.26, 0, -1);

    // 4. nobody told the robot
    slap("h4a", 8.62, -1.4); slap("h4b", 9.2, 1.2); gsap.set("#rb4", { x: 980, y: 470 }); [[8.7, 700], [8.95, 520], [9.2, 380], [9.45, 240], [9.7, 60], [9.95, -90], [10.2, -170]].forEach(([t, x], i, l) => { const x0 = i ? l[i - 1][1] : 980; [0, 1, 2].forEach((k) => P.set("#rb4", { x: x0 + ((x - x0) * (k + 1)) / 3, y: 470 - (k === 1 ? 10 : 0), rotation: k === 1 ? -1.5 : 0 }, t + k * W12)); });
    [[3, 9.3], [2, 9.62], [1, 9.9], [0, 10.12]].forEach(([n, t]) => { P.set("#co4" + n, { scale: 0.6, rotation: 40 }, t).set("#co4" + n, { opacity: 0 }, t + W12); at("#r4-mo", { scaleY: 2.2, scaleX: 1.2, transformOrigin: "50% 50%" }, t - W12); at("#r4-mo", { scaleY: 0.5, scaleX: 0.8 }, t + W12); }); eyes("r4", [0, -14, 10, 0.3], [9.3, -14, 16, 0], [10.2, 0, 0, 0.6]);
    swap(["h4a", "h4b"], 10.36); slap("h4c", 10.6, -1.6); slap("h4d", 11.05, 1.2); jolt("s4-in", 11.09, 12);
    gsap.set("#hn4", { y: 700, x: -80, opacity: 0 }); P.set("#hn4", { opacity: 1 }, 10.3); [420, 180, 60, -60, -140, -20, 200, 600].forEach((y, i) => P.set("#hn4", { y }, 10.3 + i * W12)); gsap.set("#bl4", { opacity: 0 }); go("rb4", [10.64, -100, 380, 16], [10.72, 0, 180, 60]); P.set("#rb4", { opacity: 0 }, 10.8); go("bl4", [10.8, 0, -160, -50, 0.9], [10.88, 0, -60, -20, 1], [10.96, 0, 90, 10, 1.06], [11.05, 0, 40, -4, 1], [11.13, 0, 60, 0, 1]); jolt("s4-in", 10.96, 26); go("co41", [11.05, 260, -160, 0], [11.13, 270, -40, 60], [11.21, 280, 60, 120], [11.3, 284, 36, 140], [11.38, 286, 60, 150]);
    for (let i = 0; i < 40; i++) ["wh40", "wh41"].forEach((w) => P.set($(w), { rotation: 40 * i, transformOrigin: "50% 50%" }, 10.8 + i * W12)); eyes("q4", [0, 0, 0, 0], [11.05, -14, -14, 0], [11.25, 14, 0, 0], [11.45, -10, 14, 0], [11.65, 0, 0, 0.3]);

    // 5. day one to day five
    slap("h5a", 12.0, -1.6); slap("h5b", 13.36, 1.2); jolt("s5-in", 12.04, 12); jolt("s5-in", 13.4, 16); wob("cl5", 12.1, [2, -1.4, 0.6, 0], "50% 0%"); go("b5", [0, 380, -464, 4], [12.4, 400, -380, 18], [12.48, 440, -150, 40], [12.56, 500, 180, 66], [12.64, 533, 394, 88], [12.72, 533, 370, 82], [12.8, 533, 394, 84]); gsap.set("#cl5", { scale: 0.88 }); jolt("s5-in", 12.64, 16); eyes("b5", [0, 0, 0, 0], [12.7, 0, 10, 1.4], [13.2, 0, 10, 2.4]); mouth("b5", [0, 0.6], [12.7, 0.4], [13.4, 0.9], [13.8, 0.4], [14.2, 0.9], [14.6, 0.4], [15.0, 0.9]);
    gsap.set("#tg5", { opacity: 0 }); slap("tg5", 13.7, -5); [0, 1, 2].forEach((n) => { gsap.set("#z5" + n, { opacity: 0 }); P.set("#z5" + n, { opacity: 1 }, 13.0 + n * 0.25); P.set("#z5" + n, { y: -20, rotation: 8 }, 13.5 + n * 0.25).set("#z5" + n, { opacity: 0 }, 14.2 + n * 0.08); });
    swap(["h5a", "h5b"], 14.5); slap("h5c", 14.56, -1.6); slap("h5d", 15.22, 1.2); jolt("s5-in", 15.26, 12); go("g5", [0, 760, 0], [14.2, 520, 20], [14.29, 260, -20, -2], [14.37, 100, 10, 2], [14.45, 60, 0]); look("g5a", [0, -8, 0, 0.2]);
    [1, 2, 3, 4].forEach((n) => { const t = 14.7 + (n - 1) * 0.33; go("g5", [t - W12, -30, 30, -5], [t, 60, -20, 4], [t + W12, 80, 0, 2]); go("pg5" + n, [t, 150, 10, -14, 0.8], [t + W12, 330, 60, -40, 0.45], [t + 2 * W12, 330, 60, -40, 0.3, 0]); }); chew("g5", 14.6, 16.4); look("g5a", [15.95, 0, 0, 0], [16.2, -6, 0, 0.8]); jolt("s5-in", 15.95, 18); wob("cl5", 15.95, [3, -2, 1, 0], "50% 0%");

    // 6. so does the rubbish
    slap("h6a", 16.62, -1.4); slap("h6b", 17.02, 1.2); jolt("s6-in", 17.06, 12); [0.5, 0.56, 0.7, 0.76, 0.9, 1].forEach((k, i) => at("#bg6", { scale: k * 1.06, scaleY: k * 0.92 }, i ? 16.6 + i * 0.17 : 0)); at("#bg6", { scaleX: 1, scaleY: 1 }, 17.6); eyes("b6", [0, 0, 0, 1.2], [17.1, -22, 0, 0.6], [17.4, 22, 0, 0.6], [17.7, 0, 0, 0.9]); mouth("b6", [0, 0.3], [17.5, 1.4], [17.9, 0.4]); [0, 1].forEach((n) => { gsap.set("#bg6" + n, { opacity: 0 }); drop("bg6" + n, 17.1 + n * 0.3, 700); jolt("s6-in", 17.18 + n * 0.3, 14); });

    // 7. the loophole
    gsap.set(["#lh7", "#ar7", "#dc7"], { opacity: 0 }); at("#b7", { rotation: 4, x: -300, y: -60 }, 0); slap("h7a", 18.26, -1.6); for (let i = 0; i < 8; i++) P.set("#b7", { x: -300 + (i % 2 ? 14 : -14), rotation: i % 2 ? 5 : 2 }, 18.2 + i * W12); eyes("b7", [0, 0, 0, 0], [18.95, -18, -4, 0], [19.6, 16, 14, 0.2], [21.7, 14, -4, 0.5]); mouth("b7", [0, 1.4], [18.95, 0.6], [19.4, 1.4], [19.8, 0.5], [21.7, 1.5]); eyes("k7", [0, 14, 0, 0.1], [19.2, 0, -16, 0], [19.9, 14, 0, 0], [21.4, 0, 6, 0.8], [21.7, 14, -4, 0.2]); go("k7", ...steps(19.5, 0.1, [[90, -60, 6], [180, 0, -4], [250, -50, 5], [290, 0, 2]])); walk("k7", 19.5, 19.9);
    swap(["h7a"], 18.9); slap("h7b", 18.92, -1.4); slap("h7c", 19.2, 1.2); big("lh7", 19.18, 0, "50% 50%"); jolt("s7-in", 19.24, 18); eyes("g7", [0, 0, 0, 0], [19.6, 12, 0, 0.2]); blink("g7", 19.45); swap(["lh7"], 19.86);
    [[19.5, -150, -60, 6], [19.6, 40, -70, 12], [19.7, 210, -40, 16], [19.8, 260, 0, 16]].forEach(([t, x, y, r]) => at("#b7", { x, y, rotation: r }, t)); swap(["h7b", "h7c"], 19.84); slap("h7f", 19.88, -1.4);
    [20.0, 20.5, 21.0].forEach((t, j) => { sweep("b7", t, 16, -1); [0, 1, 2].forEach((k) => P.set("#b7", { x: 260 - (j * 100 + 34 * (k + 1)) }, t + k * W12)); go("k7", ...steps(t, W12, [[290 - (j * 105 + 60), -80, -24], [290 - (j * 105 + 95), -30, -12], [290 - (j * 105 + 105), 0, -3]])); jolt("s7-in", t, 14); [0, 1, 2].forEach((n) => [0, 1, 2].forEach((i) => P.set("#co7" + n, { x: -(j * 130 + 44 * (i + 1)) - n * 10, y: i === 1 ? -40 - n * 20 : 0, rotation: -50 * (j * 3 + i) }, t + i * W12))); });
    P.set("#ar7", { opacity: 1 }, 20.78); draw("ar7a", 20.8, 0.25); draw("ar7b", 21.05, 0.12); slap("h7d", 20.78, -1.6); slap("h7e", 21.62, 1.2); P.set("#dc7", { opacity: 1 }, 21.66).set("#do7", { opacity: 0 }, 21.66).set("#ar7", { opacity: 0 }, 21.66); jolt("s7-in", 21.68, 30);

    // 8. upside down
    drop("k8", 22.66, 1500); jolt("s8-in", 22.8, 18); eyes("k8", [0, 0, 0, 0.3], [23.3, 0, 0, 0], [24.2, 16, 0, 0.2], [24.6, 0, -10, 0.8]); [[23.16, -12, 0], [23.24, -8, 0], [23.32, 40, -60], [23.4, 96, -110], [23.48, 150, -80], [23.56, 196, 0], [23.64, 172, 0], [23.72, 186, 0], [23.8, 180, 0]].forEach(([t, r, y]) => at("#k8", { rotation: r, y }, t)); jolt("s8-in", 23.56, 24); at("#la8", { opacity: 1 }, 0); wob("la8", 23.56, [7, -5, 3, 0], "50% 0%"); [0, 1].forEach((n) => { for (let i = 0; i < 12; i++) P.set("#k8l" + n, { rotation: (i + n) % 2 ? 26 : -26 }, 23.6 + i * W12); P.set("#k8l" + n, { rotation: n ? -8 : 8 }, 24.6); });
    slap("h8a", 22.8, -1.4); slap("h8b", 23.4, 1.2); swap(["h8a", "h8b"], 24.3); gsap.set("#hn8", { x: 520 }); [380, 200, 60, 0, 0, -20, 0].forEach((x, i) => P.set("#hn8", { x }, 23.72 + i * W12)); slap("h8c", 24.34, -1.6); jolt("s8-in", 24.38, 20); [60, 220, 420, 560].forEach((x, i) => P.set("#hn8", { x, rotation: 8 * i }, 24.38 + i * W12));

    // 9. the same sound
    slap("h9a", 25.0, -1.4); gsap.set(["#t9a", "#t9b"], { opacity: 0 }); slap("t9a", 25.28, -2.4); jolt("s9-in", 25.32, 14); gsap.set(["#t9an", "#t9ap"], { opacity: 0 }); P.set(["#t9an", "#t9ap"], { opacity: 1 }, 26.15); punch("t9ap", 26.15); slap("h9b", 26.8, 1.2); slap("t9b", 27.38, 2.2); jolt("s9-in", 27.42, 20); [["t9an", 26.8], ["t9bn", 27.6]].forEach(([s, t]) => punch(s, t));
    go("kk9", [0, 900, 0], ...[700, 520, 380, 240, 120, 40, 0].map((x, i) => [25.4 + i * 1.5 * W12, x, i % 2 ? 0 : -44, i % 2 ? 3 : -3])); at("#k9", { rotation: 180 }, 0); eyes("k9", [0, 0, 0, 0.3], [27.4, 0, 0, 0]); for (let i = 0; i < 24; i++) [0, 1].forEach((n) => P.set("#k9l" + n, { rotation: (i + n) % 2 ? 20 : -20 }, 25.4 + i * W12)); hop("kk9", 27.42, 2, 70, 0.1);

    // 10. follow
    ["la10", "lb10"].forEach((s, n) => { drop(s, 28.34 + n * 0.1, 600); wob(s, 28.7 + n * 0.1, [6, -5, 3, 0], "50% 0%"); }); big("k10", 28.4, 0); hop("k10", 28.86, 2, 90, 0.1); eyes("k10", [0, 0, 0, 0], [29.1, -14, 10, 0]); go("k10", [29.28, 0, 40, 0], [29.36, 0, -160, 6], [29.44, 0, 200, 14], [29.52, 0, 1100, 30]); slap("h10a", 28.32, -1.6); slap("h10b", 28.74, 1.2); jolt("s10-in", 28.78, 18); [0, 1].forEach((n) => drop("or10" + n, 28.5 + n * 0.13, 1400));
    swap(["h10a", "h10b"], 29.5); slap("h10c", 29.54, -1.6);
    gsap.set("#cd10", { y: 1500 }); [900, 320, -30, 12, 0].forEach((y, i) => P.set("#cd10", { y, rotation: [6, 3, -2, 1, -1.4][i] }, 29.4 + i * W12)); gsap.set("#bf10", { opacity: 0 }); gsap.set("#cd10d", { opacity: 0 }); gsap.set("#hn10", { y: 1100 }); [700, 300, 0, -20, 0].forEach((y, i) => P.set("#hn10", { y }, 29.7 + i * W12)); P.set("#hn10", { y: -100 }, 30.2).set("#hn10", { y: 0 }, 30.4); P.set("#bf10", { opacity: 1 }, 30.2); [[0.92, 0], [1.08, -1], [0.98, 1], [1, 0]].forEach(([k, r], i) => P.set("#bt10", { scale: k, rotation: r }, 30.2 + i * W12)); jolt("s10-in", 30.22, 16); [200, 600, 1200].forEach((y, i) => P.set("#hn10", { y }, 30.5 + i * W12));
    go("g10", [0, 700, 60], [30.5, 420, 40], [30.58, 180, 0, -2], [30.67, 40, 20, 2], [30.8, 0, 0], [30.88, -30, 24, -5], [30.96, 50, -10, 5], [31.05, 40, 0, 2]); P.set("#cd10d", { opacity: 1 }, 30.92).set("#cd10c", { opacity: 0 }, 30.92); jolt("s10-in", 30.92, 16); wob("cd10", 30.92, [2, -3, -1.4]); chew("g10", 30.6, 31.8); look("g10a", [0, -8, 0, 0.1], [31.1, 0, 0, 0.6]);
