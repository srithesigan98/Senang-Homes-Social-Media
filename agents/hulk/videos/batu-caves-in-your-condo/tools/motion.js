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
    const hang = (o) => Object.entries(o).forEach(([k, r]) => gsap.set($(k), { rotation: r, transformOrigin: "50% 24px" }));
    const lit = (s, t, v = 0.85) => { P.set($(s), { opacity: v }, t).set($(s), { opacity: v * 0.4 }, t + W12).set($(s), { opacity: v }, t + 2 * W12); };
    const jolt = (s, t, a = 14) => [[-a, a * 0.6], [a * 0.7, -a * 0.5], [-a * 0.3, a * 0.2], [0, 0]].forEach(([x, y], i) => tl.set($(s), { x, y, scale: x || y ? 1.035 : 1, transformOrigin: "50% 50%" }, t + i / 15));
    // the paper itself: grain changes 8 times a second, the ground sheet shifts by a hair
    [0, 1, 2].forEach((k) => gsap.set($("gn" + k), { opacity: k ? 0 : 0.75 }));
    for (let i = 0; i < FILM * 8; i++) [0, 1, 2].forEach((k) => tl.set($("gn" + k), { opacity: i % 3 === k ? 0.75 : 0 }, i / 8));
    // each scene is a torn sheet that slides over the last one: [scene, starts moving, side it comes from]
    const from = { r: { x: 1240 }, l: { x: -1240 }, t: { y: -2080 }, b: { y: 2080 } };
    const IN = [["s2", 2.72, "r"], ["s3", 6.58, "t"], ["s4", 10.62, "l"], ["s5", 15.32, "b"], ["s6", 18.22, "r"], ["s7", 21.84, "l"], ["s8", 26.04, "r"], ["s11", 29.96, "b"], ["s9", 31.68, "l"], ["s10", 35.28, "b"], ["s3", 39.06, "t"], ["s1", 42.2, "r"]];
    const ends = (n) => (n < IN.length - 1 ? IN[n + 1][1] + 0.36 : 99), WIN = { s1: [[0, 3.08]] };
    IN.forEach(([s, t, d], n) => { (WIN[s] = WIN[s] || []).push([t, ends(n)]); tl.set($(s), { zIndex: n + 1 }, t - 0.04); tl.fromTo($(s + "-in"), { x: 0, y: 0, ...from[d] }, { x: 0, y: 0, duration: 0.34, ease: "power3.out", immediateRender: false }, t); });
    Object.entries(WIN).forEach(([s, w]) => { gsap.set($(s), { zIndex: 0 }); show(s, ...w); });
    Object.keys(WIN).forEach((b, n) => { for (let i = 0; i < FILM * 4; i++) P.set($(b + "-bg"), { x: [0, 2, -1][(i + n) % 3], y: [0, -2, 1][(i + n) % 3], scale: 0.988 }, i / 4); });
    const turn = (s, o, ...list) => list.forEach(([t, r]) => P.set($(s), { rotation: r, transformOrigin: o }, t));
    const rm = (v) => String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, ",");
    const count = (s, t0, t1, v, step = 5) => { gsap.set($(s), { textContent: "0" }); for (let t = t0; t < t1; t += W12) P.set($(s), { textContent: rm(Math.round((v * (t - t0)) / (t1 - t0) / step) * step) }, t); P.set($(s), { textContent: rm(v) }, t1); };

    // paper dolls: arms turn at the shoulder brad (the origin is in the HTML), the bank's roof is its upper jaw, the roundel is its eye
    const at = (s, o, t) => (t <= 0 ? gsap.set(s, o) : P.set(s, o, t));  // a pose at 0 is the starting pose, so frame 0 has it
    const arm = (s, ...list) => list.forEach(([t, r]) => at($(s), { rotation: r }, t));
    const pose = (o) => Object.entries(o).forEach(([k, r]) => gsap.set($(k), { rotation: r }));
    const look = (p, ...list) => list.forEach(([t, x, y, lid = 1]) => { at($(p + "-pu"), { x, y }, t); at($(p + "-lid"), { scaleY: lid, transformOrigin: "50% 0%" }, t); });
    const hop = (s, t, n, h = 60, d = 0.17) => { for (let i = 0; i < n; i++) P.set($(s), { y: -h }, t + i * 2 * d).set($(s), { y: 0 }, t + (i * 2 + 1) * d); };

    // flames and smoke are stacks of pictures; one of each stack shows at a time
    const pick = (p, keys, k, t) => keys.forEach((q) => at($(p + q), { opacity: q === k ? 1 : 0 }, t));
    const FK = ["0", "1", "2", "b"], burn = (p, t0, t1, n0 = 0) => { for (let t = t0, i = n0; t < t1; t += 2 * W12, i++) pick(p, FK, String(i % 3), t); };
    const wind = (p, t) => pick(p, FK, "b", t), snuff = (p, t) => pick(p, FK, "", t);
    const puff = (p, t0, t1, dx = 0) => { at($(p), { opacity: 0 }, 0); at($(p), { opacity: 1, x: 0, y: 0 }, t0); for (let t = t0, i = 0; t < t1; t += 2 * W12, i++) { pick(p, ["0", "1", "2"], String(i % 3), t); if (dx) at($(p), { x: dx * i, y: -Math.abs(dx) * 0.6 * i }, t + 0.001); } if (t1 < 90) at($(p), { opacity: 0 }, t1); };
    const mouth = (p, ...list) => list.forEach(([t, k]) => at($(p + "-mo"), { scaleY: k, scaleX: 0.6 + 0.4 * k, transformOrigin: "50% 50%" }, t));
    const eyes = (p, ...list) => { look(p + "a", ...list); look(p + "b", ...list); };

    const swap = (l, t) => l.forEach((s) => P.set($(s), { opacity: 0 }, t));
    const say = (p, t0, t1, a = 0.5, b = 1.3) => { for (let t = t0, i = 0; t < t1; t += 2 * W12, i++) mouth(p, [t, i % 2 ? a : b]); mouth(p, [t1, 0.5]); };
    const blink = (p, ...ts) => ts.forEach((t) => ["a", "b"].forEach((e) => { P.set($(p + e + "-lid"), { scaleY: 2.4 }, t); P.set($(p + e + "-lid"), { scaleY: 0.4 }, t + 2 * W12); }));
    const drop = (s, t, y = 260, r = 0) => { gsap.set($(s), { opacity: 0 }); [[-y, -6], [0, 2], [-10, -1], [0, r]].forEach(([dy, ro], i) => P.set($(s), { opacity: 1, y: dy, rotation: ro, transformOrigin: "50% 50%" }, t + i * W12)); };

    const big = (s, t, r = 0, o = "50% 100%") => { gsap.set($(s), { opacity: 0 }); [[0.2, r - 8], [1.16, r + 5], [0.93, r - 3], [1.03, r + 1], [1, r]].forEach(([k, q], i) => P.set($(s), { opacity: 1, scale: k, rotation: q, transformOrigin: o }, t + i * W12)); };

    const pose3 = (p, list, k, t) => list.forEach((q) => at($(p + "-" + q), { opacity: q === k ? 1 : 0 }, t));
    const pop = (s, t, o = "50% 100%") => [[0.6, 1.3], [1.18, 0.86], [0.94, 1.07], [1.02, 0.98], [1, 1]].forEach(([x, y], i) => P.set($(s), { opacity: 1, scaleX: x, scaleY: y, transformOrigin: o }, t + i * W12));
    const squash = (s, t, a = 0.12, o = "50% 100%") => [[1 + a, 1 - a], [1 - a * 0.5, 1 + a * 0.6], [1 + a * 0.25, 1 - a * 0.25], [1, 1]].forEach(([x, y], i) => P.set($(s), { scaleX: x, scaleY: y, transformOrigin: o }, t + i * W12));

    // 1. hook: a hand pulls the front off a condo, and Batu Caves is in it. The first and last frames match
    const M1 = ["wave", "cheer"], face1 = (t, x, r) => { at("#fc1", { x, rotation: r, transformOrigin: "50% 60%" }, t); at("#hd1", { x, y: r * 4, rotation: r }, t); };
    const LK1 = (t, x, y, l) => eyes("mk1", [t, x, y, l]);
    rot({ h1a: -2, h1b: 1.2, h1c: -1.2 });
    const first = (t) => { face1(t, 92, 2.4); at("#hl1", { scaleX: 0.9, scaleY: 0.92 }, t); at("#mk1", { opacity: 0 }, t); };
    first(0); [[0.08, 80, 2], [0.17, 74, 1.6], [0.25, 190, 4], [0.34, 400, 7], [0.42, 690, 10], [0.5, 1010, 13], [0.58, 1400, 15]].forEach((a) => face1(...a));
    [[0.96, 0.94], [1.1, 1.08], [1.03, 0.96], [0.97, 1.03], [1.01, 0.99], [1, 1]].forEach(([x, y], i) => P.set("#hl1", { scaleX: x, scaleY: y }, 0.34 + i * W12)); jolt("s1-in", 0.42, 26); wob("tw1", 0.34, [3, -2, 1.2, -0.6, 0]); punch("h1b-t", 0.34);
    P.set("#mk1", { opacity: 1, y: 150 }, 0.75).set("#mk1", { y: 60 }, 0.84).set("#mk1", { y: -14 }, 0.92).set("#mk1", { y: 0 }, 1.0); LK1(0.7, 0, 0, 0.1); pose3("mk1", M1, "wave", 0); pose3("mk1", M1, "cheer", 1.42); pose3("mk1", M1, "wave", 2.0); mouth("mk1", [0, 0.6], [1.42, 1.5], [2.0, 0.8]); LK1(1.42, 0, 0, 0); blink("mk1", 1.2, 2.5); wob("mk1", 2.0, [5, -5, 5, -5, 4, -4, 0]);
    punch("h1c-t", 1.42); squash("hl1", 1.42, 0.09); wob("tw1", 1.42, [-2.6, 2, -1, 0]); jolt("s1-in", 1.44, 18); hop("mk1", 1.5, 2, 26);
    tl.fromTo("#s1", { scale: 1, transformOrigin: "50% 70%" }, { scale: 1.05, duration: 2.7, ease: "none" }, 0).set("#s1", { scale: 1 }, 5);
    face1(5, 1300, 6); P.set("#mk1", { opacity: 1, y: 0 }, 5); LK1(5, 13, 6, 0.1); [[42.42, 900, 7], [42.5, 500, 5], [42.59, 180, 2], [42.67, -16, -1.4], [42.75, 6, 0.6], [42.84, 0, 0], [42.92, 0, 0], [43.0, 24, 0.8], [43.09, 60, 1.6]].forEach((a) => face1(...a)); wob("tw1", 42.67, [-2, 1.2, 0]); P.set("#mk1", { opacity: 0 }, 42.67); P.set("#hl1", { scaleX: 0.9, scaleY: 0.92 }, 42.67); first(43.13);

    // 2. the real one: the steps are painted from the bottom up, 272 of them
    slap("h2a", 3.36, -2); eyes("mk2", [0, 0, 0, 0.4], [3.4, 13, -8, 0.1], [4.34, 13, 8, 0.1], [4.9, 13, -4, 0.1], [5.4, 13, -13, 0], [5.9, 0, 0, 0]); const M2 = ["stand", "up", "point"]; pose3("mk2", M2, "stand", 0); pose3("mk2", M2, "point", 3.42); pose3("mk2", M2, "up", 5.3); pose3("mk2", M2, "point", 6.1); mouth("mk2", [0, 0.6], [3.42, 1.2], [4.0, 0.6], [5.3, 1.5]); hop("mk2", 5.86, 2, 34); blink("mk2", 3.9, 6.3);
    slap("h2b", 4.3, -2); count("h2b-t", 4.34, 5.82, 272, 1); for (let i = 0; i <= 18; i++) P.set("#hl2-s", { clipPath: `inset(${(100 * (1 - i / 18)).toFixed(1)}% -10% 0% -10%)` }, 4.34 + i * W12); gsap.set("#hl2-s", { clipPath: "inset(100% -10% 0% -10%)" });
    slap("h2c", 5.84, 2); jolt("s2-in", 5.88, 24); punch("h2b-t", 5.84); squash("hl2", 5.86, 0.03);
    const stairY = (f) => 1652 - 520 * (1 - Math.pow(1 - f, 1.35)) / 1, stairK = (f) => 1.15 - 0.72 * f, CXS = 540;
    for (let n = 0; n < 9; n++) for (let i = 0; i <= 50; i++) { const f = (n / 9 + i * 0.012) % 1, lane = (n % 3) - 1, k = stairK(f); P.set("#pn2" + n, { x: lane * 118 * k, y: stairY(f) - 1600 - 40 * k - (i % 2) * 7, scale: k, opacity: f > 0.96 ? 0 : 1, transformOrigin: "50% 100%" }, 2.72 + i * W12); if (i === 0) gsap.set("#pn2" + n, { x: lane * 118 * k, y: stairY(f) - 1600 - 40 * k, scale: k }); }

    // 3. Thaipusam: the moon rises, the lamps are lit from the bottom up, and the crowd keeps climbing. It comes back at 39 s
    const crowd = (t0, t1) => { for (let i = 0, t = t0; t < t1; i++, t += W12) for (let r = 0; r < 13; r++) for (let l = 0; l < 3; l++) { const u = (r + (i % 12) / 12) / 13, k = 1.5 - 1.12 * Math.pow(u, 0.8), y = 1800 - 660 * (1 - Math.pow(1 - u, 1.5)), id = `#cr3_${r}_${l}`; P.set(id, { x: CXS - 30 + (l - 1) * 112 * k * 0.86 + (r % 2 ? 5 : -5) * k, y: y - 75 * k * 0.5 - ((i + r + l) % 4 < 2 ? 5 * k : 0), scale: k, opacity: u > 0.97 ? 0 : 1, transformOrigin: "50% 50%" }, t); } };
    crowd(6.5, 11.0); crowd(39.0, 42.6); P.fromTo("#mn3", { y: 380 }, { y: 0, duration: 1.5, ease: "power2.out" }, 6.7);
    for (let i = 0; i < 14; i++) { gsap.set("#lp3" + i, { opacity: 0 }); big("lp3" + i, 7.0 + Math.floor(i / 2) * 0.17, 0, "50% 90%"); for (let t = 8.6 + (i % 5) * 0.07; t < 42.5; t += 0.34) if (t < 11 || t > 39) P.set(`#lp3${i}i`, { scaleY: 1.05, scaleX: 0.98, transformOrigin: "50% 90%" }, t).set(`#lp3${i}i`, { scaleY: 0.98, scaleX: 1.01 }, t + 0.17); }
    slap("h3a", 8.14, -1.6); slap("h3b", 9.34, 1.4); jolt("s3-in", 9.38, 10); swap(["h3a", "h3b"], 12); slap("h3c", 39.4, -2); slap("h3d", 39.72, 1.2); slap("h3e", 40.74, -1.2); tl.fromTo("#s3", { scale: 1, transformOrigin: "50% 15%" }, { scale: 1.06, duration: 4.2, ease: "none" }, 6.58).fromTo("#s3", { scale: 1.06 }, { scale: 1, duration: 3.2, ease: "none", immediateRender: false }, 39.06);

    // 4. one step, by law: it grows, and a fist brings it down to 18 cm
    const M4 = ["stand", "cheer", "point"], st = (t, cm) => { at("#sp4", { scaleY: 1, y: (30 - cm) * 24 }, t); }; st(0, 4); gsap.set("#st4", { opacity: 0 }); slap("h4a", 12.42, -2); big("cd4", 11.12, 0); pose3("mk4", M4, "stand", 0);
    [[11.2, 9], [11.29, 8], [11.5, 17], [11.59, 15.6], [11.8, 27], [11.89, 24.6], [11.97, 25.4]].forEach(([t, c]) => st(t, c)); [11.2, 11.5, 11.8].forEach((t) => jolt("s4-in", t, 12)); eyes("mk4", [0, 13, 8, 0.3], [11.2, 13, 6, 0.1], [11.5, 13, -4, 0], [11.8, 13, -13, 0], [12.5, 0, 0, 1], [13.6, 6, -13, 0], [14.1, 0, 0, 0], [14.5, 13, 0, 0.4]); mouth("mk4", [0, 0.6], [11.5, 1.1], [11.8, 1.7], [12.5, 0.4], [13.6, 1.9], [14.5, 0.8]); blink("mk4", 12.9);
    slap("st4", 12.05, -7); jolt("s4-in", 12.1, 22); swap(["st4"], 13.94); gsap.set("#fs4", { y: -330 }); [[13.45, 120], [13.53, 300], [13.62, 360], [13.7, 330], [13.78, 310], [13.86, 560], [13.95, 0]].forEach(([t, y], i) => P.set("#fs4", { y: i === 6 ? 1090 : y }, t));
    [[13.95, 15.2], [14.03, 18.9], [14.12, 17.6], [14.2, 18]].forEach(([t, c]) => st(t, c)); [[14.03, 1000], [14.12, 1030], [14.2, 1022], [14.7, 850], [14.78, 450], [14.87, -330]].forEach(([t, y]) => P.set("#fs4", { y }, t)); jolt("s4-in", 13.96, 34); wob("rl4", 13.96, [5, -4, 2, -1, 0]); [[0, 0], [-90, -8], [-120, 6], [-60, -3], [0, 0]].forEach(([y, r], i) => P.set("#mk4", { y, rotation: r }, 13.95 + i * W12));
    slap("h4b", 13.95, 1.4); draw("ln4a", 14.36, 0.25); pose3("mk4", M4, "cheer", 13.95); pose3("mk4", M4, "point", 14.45); blink("mk4", 14.9);

    // 5. one floor: seventeen steps
    const M5 = ["run0", "run1", "cheer"]; slap("h5a", 15.62, -2); [[-60, -4], [8, 2], [0, 0]].forEach(([y, r], i) => P.set("#sl5", { y, rotation: r, opacity: 1 }, 15.7 + i * W12)); gsap.set("#sl5", { opacity: 0 }); draw("dm5a", 15.9, 0.42); slap("t5", 16.2, 3);
    for (let n = 0; n < 17; n++) { const t = 15.72 + n * 0.093; gsap.set("#ba5" + n, { scaleY: 0 }); [0.5, 1.16, 0.94, 1].forEach((k, i) => P.set("#ba5" + n, { scaleY: k }, t + i * W12)); }
    pose3("mk5", M5, "run0", 0); eyes("mk5", [0, 10, -8, 0.1], [17.3, 0, 0, 0]); mouth("mk5", [0, 0.8], [17.3, 1.6]); for (let n = 0; n <= 17; n++) { const t = 15.78 + n * 0.093, x = n * 45, y = -n * 36; P.set("#mk5", { x: x - 22, y: y - 34, rotation: n % 2 ? 6 : -6 }, t).set("#mk5", { x, y, rotation: 0 }, t + 0.05); pose3("mk5", M5, n % 2 ? "run1" : "run0", t); }
    P.set("#mk5", { x: 17 * 45 + 20, y: -17 * 36, rotation: 0 }, 17.44); pose3("mk5", M5, "cheer", 17.44); hop("mk5-cheer", 17.5, 2, 0); slap("h5b", 17.26, 1.4); jolt("s5-in", 17.32, 24); wob("mk5", 17.55, [8, -8, 8, -8, 0]);

    // 6. the bands of the hill become the floors of a condo, and it comes to the same number
    const M6 = ["run0", "run1", "cheer", "stand"], T6 = (n) => 18.7 + n * 0.104; slap("h6a", 18.66, -2); slap("h6b", 18.78, -1.4); gsap.set("#h6b-t", { textContent: "0" }); pose3("mk6", M6, "run0", 0); eyes("mk6", [0, -10, 8, 0.2], [20.4, 0, 0, 0], [20.9, 0, 6, 1.6]); mouth("mk6", [0, 0.8], [20.4, 1.6], [20.9, 1.9]);
    gsap.set("#hl6", { x: -640, opacity: 0 }); P.set("#hl6", { opacity: 1 }, 20.45); const BW6 = [[1653, 74], [1580, 72], [1509, 70], [1439, 68], [1372, 67], [1306, 65], [1242, 63], [1180, 61], [1120, 59], [1062, 57], [1006, 55], [952, 53], [899, 52], [849, 50], [800, 48], [753, 46]];
    for (let n = 0; n < 16; n++) { const t = T6(n), [by, bh] = BW6[n], ty = 1690 - n * 60 - 30; for (let i = 1; i <= 3; i++) { const f = i / 4; P.set("#bn6" + n, { x: 460 * f, y: (ty - by) * f - 150 * Math.sin(Math.PI * f), rotation: 24 * Math.sin(Math.PI * f), scaleX: 1 + 0.5 * f }, t + i * W12); } P.set("#bn6" + n, { opacity: 0 }, t + 4 * W12); gsap.set("#fr6" + n, { opacity: 0 });
      [[1.1, 0.5], [0.97, 1.15], [1, 1]].forEach(([x, y], i) => P.set("#fr6" + n, { opacity: 1, scaleX: x, scaleY: y }, t + (4 + i) * W12)); P.set("#h6b-t", { textContent: String(17 * (n + 1)) }, t + 4 * W12); P.set("#mk6", { y: -(n + 1) * 60 - 46, rotation: n % 2 ? 9 : -9 }, t + 4 * W12).set("#mk6", { y: -(n + 1) * 60, rotation: 0 }, t + 4.7 * W12); pose3("mk6", M6, n % 2 ? "run1" : "run0", t + 4 * W12); }
    pose3("mk6", M6, "cheer", 20.66); punch("h6b-t", 20.62); jolt("s6-in", 20.64, 24); [-520, -200, 30, -8, 0].forEach((x, i) => P.set("#hl6", { x }, 20.5 + i * W12)); slap("h6c", 21.04, 2); jolt("s6-in", 21.1, 14); pose3("mk6", M6, "stand", 21.12); [[0, 20], [0, 62], [0, 94], [0, 86], [0, 90]].forEach(([y, r], i) => P.set("#mk6", { rotation: r, y: -960 + 14 * (i > 1), transformOrigin: "50% 92%" }, 21.12 + i * W12));

    // 7. the fire staircase; and then the lift stops
    const door = (s, t, k) => at($(s), { scaleX: k, skewY: (1 - k) * -9 }, t); door("dr7", 0, 1); slap("h7a", 22.3, -2); [[22.62, 0.92], [22.7, 0.6], [22.78, 0.3], [22.87, 0.14], [22.95, 0.2], [23.03, 0.17]].forEach(([t, k]) => door("dr7", t, k)); slap("h7b", 22.7, 1.4); jolt("s7-in", 22.8, 16);
    wob("ex7", 22.87, [3, -2, 1, 0], "50% 0%"); gsap.set("#oo7", { opacity: 0 }); swap(["h7a", "h7b"], 23.84); slap("h7c", 23.96, -2); ["15", "14", "13", "--"].forEach((x, i) => P.set("#dp7t", { textContent: x }, 23.0 + i * 0.3)); gsap.set("#dp7t", { textContent: "16" }); slap("oo7", 24.24, -5); jolt("s7-in", 24.28, 26); lit("dp7", 24.2, 1);
    eyes("mk7", [0, -12, -10, 0.2], [22.9, 12, -6, 0.1], [23.4, -12, -10, 0.3], [24.26, -12, -4, 0], [24.8, 0, 0, 1.4], [25.15, 13, 0, 0.9]); mouth("mk7", [0, 0.6], [24.26, 1.9], [24.8, 0.4]); blink("mk7", 23.2, 24.95); [[-30, -5], [8, 3], [0, 0]].forEach(([y, r], i) => P.set("#mk7", { y, rotation: r }, 24.26 + i * W12));
    slap("h7d", 25.18, 1.4); for (let i = 1; i <= 7; i++) P.set("#mk7", { x: 42 * i, y: -10 * i - (i % 2) * 14, scale: 1 - 0.05 * i, rotation: i % 2 ? 4 : -4 }, 25.2 + i * W12);

    // 8. first check: open the door, let it go, and it shuts by itself
    const M8 = ["point", "cheer", "stand"]; door("dr8", 0, 1); slap("h8a", 26.4, -2); slap("h8b", 27.3, 1.4); [[27.38, 0.94], [27.46, 0.7], [27.55, 0.38], [27.63, 0.16], [27.71, 0.1], [27.8, 0.14]].forEach(([t, k]) => door("dr8", t, k)); jolt("s8-in", 27.66, 14); swap(["h8a", "h8b"], 28.4); slap("h8c", 28.52, -2); [[28.62, 0.18], [28.7, 0.28], [28.79, 0.4], [28.87, 0.52], [28.95, 0.64], [29.04, 0.74], [29.12, 0.83], [29.2, 0.9], [29.29, 1.02], [29.37, 1]].forEach(([t, k]) => door("dr8", t, k)); slap("h8d", 29.3, 1.4); jolt("s8-in", 29.32, 24); draw("tk8", 29.5, 0.2);
    gsap.set("#mk8-point", { scaleX: -1, transformOrigin: "48% 50%" }); pose3("mk8", M8, "stand", 0); pose3("mk8", M8, "point", 27.3); pose3("mk8", M8, "stand", 27.9); pose3("mk8", M8, "cheer", 29.3); eyes("mk8", [0, -13, -4, 0.2], [27.7, -13, 4, 0], [28.6, -13, 0, 0.6], [29.3, 0, 0, 0], [29.7, 0, 0, 0.3]); mouth("mk8", [0, 0.6], [27.6, 1.4], [28.6, 0.4], [29.3, 1.8]); blink("mk8", 26.9, 28.2); [[-40, 6], [-14, -4], [0, 0]].forEach(([y, r], i) => P.set("#mk8", { y, rotation: r }, 29.3 + i * W12));

    // second check: nothing on the stairs
    slap("h11a", 30.24, -2); [0, 1, 2, 3].forEach((n) => { wob("jk" + n, 30.34 + n * 0.06, [5, -4, 2, 0], "50% 90%"); }); gsap.set("#sw11", { x: 500 }); [[30.7, 420], [30.78, 340], [30.87, 80], [30.95, -260], [31.04, -620], [31.12, -960], [31.2, -900], [31.29, -500], [31.37, 0], [31.46, 500]].forEach(([t, x]) => P.set("#sw11", { x, y: -x * 0.0 }, t));
    [[3, 30.87], [2, 30.95], [1, 31.04], [0, 31.12]].forEach(([n, t]) => { for (let i = 1; i <= 7; i++) P.set("#jk" + n, { x: -190 * i, y: -260 * i * 0.6 + 26 * i * i, rotation: -38 * i }, t + i * W12); P.set("#jk" + n, { opacity: 0 }, t + 8 * W12); }); jolt("s11-in", 30.95, 26); slap("h11b", 31.0, 1.4); draw("tk11", 31.24, 0.2);

    // 9. the train to the hill
    slap("h9a", 31.98, -2); slap("h9b", 32.56, 1.4); swap(["h9a", "h9b"], 33.44); slap("h9c", 33.52, -2); slap("h9d", 34.7, 1.4); jolt("s9-in", 34.76, 16); drop("rt9", 32.1, 300, -1); wob("sg9", 32.4, [2, -1.5, 0.6, 0], "50% 0%");
    gsap.set("#tr9", { x: -1300 }); [...Array(25)].forEach((_, i) => { const f = (i + 1) / 25; P.set("#tr9", { x: -1300 * Math.pow(1 - f, 2.1), y: i % 2 ? -4 : 0 }, 31.95 + i * W12); }); [1, 2, 3, 4].forEach((n) => P.to("#rd9", { x: 192 * n, duration: 0.16, ease: "power2.inOut" }, 32.35 + (n - 1) * 0.42)); wob("tr9", 34.02, [0.8, -0.5, 0]); [1.35, 0.9, 1.1, 1].forEach((k, i) => P.set("#rd9", { scale: k }, 33.8 + i * W12));
    eyes("mk9", [0, 3, 0, 0.1], [34.2, 0, -3, 0.1], [34.8, 0, 0, 0]); hop("mk9", 34.76, 2, 8); squash("hl9", 34.76, 0.05);

    // 10. comment BATU
    const M10 = ["wave", "stand", "cheer"]; slap("c10a", 35.46, -2); [0, 1, 2, 3].forEach((n) => { gsap.set("#lt10" + n, { opacity: 0 }); [[0.2, 0], [1.2, 0], [0.92, 0], [1, 0]].forEach(([k], i) => P.set("#lt10" + n, { opacity: 1, scaleY: k }, 35.82 + n * 0.09 + i * W12)); [38.35, 37.0].forEach((t) => P.set("#lt10" + n, { y: -22 }, t + n * W12).set("#lt10" + n, { y: 0 }, t + (n + 2) * W12)); }); jolt("s10-in", 36.2, 18);
    slap("n10a", 36.74, -1.4); slap("n10b", 37.7, -1.4); pose3("mk10", M10, "stand", 0); pose3("mk10", M10, "wave", 35.9); pose3("mk10", M10, "cheer", 38.3); eyes("mk10", [0, 0, 0, 0.3], [35.9, 8, -13, 0.1], [36.8, 0, 0, 0.1], [37.7, 8, -13, 0.2], [38.3, 0, 0, 0]); say("mk10", 35.5, 38.7); blink("mk10", 36.6, 37.5); wob("mk10", 36.0, [5, -5, 5, -5, 5, -5, 0]); hop("mk10", 38.3, 2, 30);
    gsap.set("#hn10", { y: 900 }); P.to("#hn10", { y: 0, duration: 0.34, ease: "back.out(1.3)" }, 35.7); [36.2, 36.9, 37.6, 38.3].forEach((t) => P.set("#hn10", { y: -60 }, t).set("#hn10", { y: 0 }, t + 2 * W12));
