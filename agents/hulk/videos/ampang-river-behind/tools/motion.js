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
    const IN = [["s2", 3.66, "r"], ["s3", 8.56, "t"], ["s4", 12.06, "b"], ["s5", 15.26, "r"], ["s6", 17.72, "l"], ["s7", 26.2, "r"], ["s8", 28.6, "b"], ["s1", 31.3, "r"]];
    IN.forEach(([s, t, d], n) => { const e = n < IN.length - 1 ? IN[n + 1][1] + 0.36 : 99;
      if (s === "s1") show(s, [0, 4.04], [t, 99]); else show(s, [t, e]);
      tl.fromTo($(s + "-in"), { x: 0, y: 0, ...from[d] }, { x: 0, y: 0, duration: 0.34, ease: "power3.out", immediateRender: false }, t); });
    gsap.set("#s1", { zIndex: 0 }); tl.set("#s1", { zIndex: 9 }, 5);
    ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"].forEach((b, n) => { for (let i = 0; i < FILM * 4; i++) P.set($(b + "-bg"), { x: [0, 2, -1][(i + n) % 3], y: [0, -2, 1][(i + n) % 3], scale: 0.988 }, i / 4); });
    const turn = (s, o, ...list) => list.forEach(([t, r]) => P.set($(s), { rotation: r, transformOrigin: o }, t));
    const rm = (v) => String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, ",");
    const count = (s, t0, t1, v, step = 5) => { gsap.set($(s), { textContent: "0" }); for (let t = t0; t < t1; t += W12) P.set($(s), { textContent: rm(Math.round((v * (t - t0)) / (t1 - t0) / step) * step) }, t); P.set($(s), { textContent: rm(v) }, t1); };

    const NECK = "50% 96%";
    // paper dolls: arms turn at the shoulder
    const at = (s, o, t) => (t <= 0 ? gsap.set(s, o) : P.set(s, o, t));  // a pose at 0 is the starting pose, so frame 0 has it
    const arm = (s, ...list) => list.forEach(([t, r]) => at($(s), { rotation: r }, t));
    const pose = (o) => Object.entries(o).forEach(([k, r]) => gsap.set($(k), { rotation: r }));
    const look = (p, ...list) => list.forEach(([t, x, y, lid = 1]) => { at($(p + "-pu"), { x, y }, t); at($(p + "-lid"), { scaleY: lid, transformOrigin: "50% 0%" }, t); });
    const hop = (s, t, n, h = 60, d = 0.17) => { for (let i = 0; i < n; i++) P.set($(s), { y: -h }, t + i * 2 * d).set($(s), { y: 0 }, t + (i * 2 + 1) * d); };

    // a jet of water is a stack of three drawings; one shows at a time. It grows out of its hole, then runs until t1
    const pick = (p, k, t) => [0, 1, 2].forEach((q) => at($(p + q), { opacity: q === k ? 1 : 0 }, t));
    const jet = (p, t0, t1) => { if (t0 > 0) { [[0.14, 0.5], [0.45, 0.8], [0.85, 1.1], [1, 1]].forEach(([y, x], i) => at($(p), { opacity: 1, scaleY: y, scaleX: x }, t0 + i * W12)); } else at($(p), { opacity: 1, scaleY: 1, scaleX: 1 }, t0); for (let t = t0, i = 0; t < t1; t += W12, i++) pick(p, i % 3, t); if (t1 < 90) at($(p), { opacity: 0 }, t1); };
    // the river behind the wall: two sheets of paper rocking against each other
    const wave = (p, t0, t1) => { for (let t = t0, i = 0; t < t1; t += 2 * W12, i++) { const q = i * 0.9; at($(p + "a"), { x: 34 * Math.sin(q), y: 7 * Math.sin(q * 0.7) }, t); at($(p + "b"), { x: -40 * Math.sin(q), y: 9 * Math.sin(q * 0.6) }, t); at($(p + "f"), { x: 22 * Math.sin(q) }, t); } };
    const mouth = (p, ...list) => list.forEach(([t, k]) => at($(p + "-mo"), { scaleY: k, scaleX: 0.6 + 0.4 * k, transformOrigin: "50% 50%" }, t));
    const eyes = (p, ...list) => { look(p + "a", ...list); look(p + "b", ...list); };

    const swap = (l, t) => l.forEach((s) => P.set($(s), { opacity: 0 }, t));
    const say = (p, t0, t1, a = 0.5, b = 1.3) => { for (let t = t0, i = 0; t < t1; t += 2 * W12, i++) mouth(p, [t, i % 2 ? a : b]); mouth(p, [t1, 0.5]); };
    const blink = (p, ...ts) => ts.forEach((t) => ["a", "b"].forEach((e) => { P.set($(p + e + "-lid"), { scaleY: 2.4 }, t); P.set($(p + e + "-lid"), { scaleY: 0.4 }, t + 2 * W12); }));
    const drop = (s, t, y = 260, r = 0) => { gsap.set($(s), { opacity: 0 }); [[-y, -6], [0, 2], [-10, -1], [0, r]].forEach(([dy, ro], i) => P.set($(s), { opacity: 1, y: dy, rotation: ro, transformOrigin: "50% 50%" }, t + i * W12)); };

    const big = (s, t, r = 0, o = "50% 100%") => { gsap.set($(s), { opacity: 0 }); [[0.2, r - 8], [1.16, r + 5], [0.93, r - 3], [1.03, r + 1], [1, r]].forEach(([k, q], i) => P.set($(s), { opacity: 1, scale: k, rotation: q, transformOrigin: o }, t + i * W12)); };

    // 1. hook: the word is a dam and it leaks. The first and last frames match
    rot({ h1a: -2, h1b: 1.4 });
    const wall = (t, ...r) => r.forEach(([k, q], i) => at("#wl1", { scaleX: k, scaleY: 1 + (k - 1) * 0.7, rotation: q }, t + i * W12)), HIT = [[1.05, 0.8], [0.985, -0.5], [1.02, 0.3], [1, 0]];
    const FI = (t, x, y, r, a, b, lid) => { at("#fs1", { x, y, rotation: r }, t); at("#fs1a-pu", { x: a, y: b }, t); at("#fs1a-lid", { scaleY: lid, transformOrigin: "50% 0%" }, t); };
    const first = (t) => { wall(t, [1, 0]); FI(t, 0, 0, -9, -7, 9, 0.1); at("#fs1-mo", { scaleY: 1.4, scaleX: 1.1, transformOrigin: "50% 50%" }, t); };
    first(0); wave("wa1", 0, 3.8); jet("je1", 0, 2.6); [["jb1", 0.98, 2.76], ["jc1", 1.98, 3.05], ["jd1", 3.42, 5]].forEach((a) => jet(...a)); at(["#jb1", "#jc1", "#jd1"], { opacity: 0 }, 0);
    [[0.25, 0, -8, -11, 0.2], [0.5, 0, 4, -7, 0.1], [0.75, 0, 26, -3, 0], [1.0, 0, -22, -16, 0], [1.17, 0, -26, -18, 0], [1.34, 0, -14, -9, 0], [1.98, 0, -22, -14, 0], [2.15, 0, -8, -8, 0], [2.3, 0, 10, -4, 0.8], [2.6, 0, -14, -8, 0.4], [2.9, 0, 6, -4, 1.2], [3.2, 0, 0, -6, 1.3], [3.42, 0, -26, -17, 0]].forEach(([t, x, y, r, l]) => FI(t, x, y, r, t > 2.1 && t < 3.3 ? 0 : -7, t > 2.1 && t < 3.3 ? 0 : 9, l));
    wall(0.98, ...HIT); wall(1.98, ...HIT); jolt("s1-in", 0.98, 16); jolt("s1-in", 1.98, 22); punch("h1b-t", 1.6); wall(2.6, [0.98, 0], [1.01, 0], [1, 0]); wall(2.76, [0.98, 0], [1.01, 0], [1, 0]); wall(3.42, ...HIT); jolt("s1-in", 3.42, 18);
    swap(["h1a", "h1b"], 2.16); slap("h1c", 2.24, -2); slap("h1d", 3.0, 1.4); jolt("s1-in", 3.05, 12);
    [["ck1", 2.5, -8], ["ck2", 2.68, 10]].forEach(([s, t, r]) => { gsap.set($(s), { opacity: 0 }); [[2.6, -60, r * 3], [1.5, -20, r * 2], [0.86, 0, r], [1.06, 0, r], [1, 0, r]].forEach(([k, y, q], i) => P.set($(s), { opacity: 1, scale: k, y, rotation: q, transformOrigin: "50% 50%" }, t + (i - 1) * W12)); });
    gsap.set("#hn1", { y: 1100 }); [[2.8, 620], [2.88, 220], [2.97, 30], [3.05, -14], [3.13, 0], [3.3, 6], [3.42, 26], [3.5, 0]].forEach(([t, y]) => P.set("#hn1", { y }, t));
    [0, 1, 2, 3, 4, 5, 6].forEach((n) => { for (let i = 0; i < 23; i++) P.set("#ca" + n, { y: (i + n) % 2 ? -4 : 0 }, 0.17 + i * 2 * W12); });
    tl.fromTo("#s1", { scale: 1, transformOrigin: "34% 14%" }, { scale: 1.05, duration: 3.66, ease: "none" }, 0).set("#s1", { scale: 1 }, 5);
    // ...and again: the same wall, from inside the traffic
    swap(["h1c", "h1d", "ck1", "ck2", "jb1", "jc1", "jd1", "je1"], 5); P.set("#hn1", { y: 1100 }, 5); P.set(["#ca0", "#ca1", "#ca2", "#ca3", "#ca4", "#ca5", "#ca6"], { y: 0 }, 5); wall(5, [1, 0]); FI(5, 0, 150, 0, 0, 0, 0.6);
    slap("h1e", 32.5, -2); slap("h1f", 33.0, 1.4); jolt("s1-in", 33.05, 10); wave("wa1", 31.3, 34.45);
    [[31.9, 5], [32.6, 6], [33.1, 4], [33.3, 6], [33.6, 5]].forEach(([t, n]) => [[-34, -2], [0, 1], [-20, -1], [0, 0]].forEach(([y, r], i) => P.set("#ca" + n, { y, rotation: r }, t + i * W12)));
    swap(["h1e", "h1f"], 33.92); slap("h1g", 33.98, -2); jolt("s1-in", 34.02, 12); [[33.75, 150, 0], [33.92, 60, -4], [34.0, -20, -14], [34.09, -28, -12], [34.17, -10, -8], [34.25, 0, -9]].forEach(([t, y, r]) => FI(t, 0, y, r, -7, 9, 0.1));
    swap(["h1g"], 34.42); [["h1a", -2], ["h1b", 1.4]].forEach(([s, r], n) => [[1.5, r - 6], [0.94, r + 2], [1.03, r - 1], [1, r]].forEach(([k, q], i) => P.set($(s), { opacity: 1, scale: k, rotation: q, transformOrigin: "50% 50%" }, 34.46 + n * 0.06 + i * W12))); wall(34.2, ...HIT); jet("je1", 34.2, 34.7); first(34.72); P.set("#je1", { opacity: 1 }, 34.72); pick("je1", 0, 34.72); at(["#wa1a", "#wa1b"], { x: 0, y: 0 }, 34.72); at("#wa1f", { x: 0 }, 34.72);

    // 2. 87 men come up the river: eight boats of ten and one of seven
    const RV = [[450, -260], [460, -40], [560, 230], [590, 500], [510, 780], [460, 1060], [540, 1340], [580, 1600], [500, 1880], [460, 2160], [460, 9000]];
    const rx = (y) => { for (let i = 0; i < RV.length - 1; i++) if (y >= RV[i][1] && y <= RV[i + 1][1]) { let q = (y - RV[i][1]) / (RV[i + 1][1] - RV[i][1]); q = q * q * (3 - 2 * q); return RV[i][0] + (RV[i + 1][0] - RV[i][0]) * q; } return RV[0][0]; };
    for (let n = 0; n < 9; n++) { const row = Math.floor(n / 2), sx = n === 8 ? 0 : n % 2 ? 100 : -100; for (let i = 0; i < 61; i++) { const y = 1080 + row * 330 + (n % 2) * 90 - i * 16.5, q = Math.max(y, -250), a = (Math.atan2(rx(q - 60) - rx(q + 60), 120) * 180) / Math.PI; P.set("#bo" + n, { x: rx(q) + sx, y, rotation: a * 0.8 + (i % 4 < 2 ? 1.5 : -1.5) }, 3.6 + i * W12); } }
    slap("h2a", 4.02, -2); jolt("s2-in", 4.06, 16); swap(["h2a"], 5.14); slap("h2b", 5.2, 1.4); jolt("s2-in", 5.25, 24); slap("h2c", 7.56, -1.4); big("cn2", 8.1, 6, "50% 50%"); jolt("s2-in", 8.2, 24);
    [0, 1, 2, 3, 4, 5].forEach((n) => [4.4, 5.3, 6.6, 7.7].forEach((t) => wob("t2" + n, t + n * 0.05, [n % 2 ? 2 : -2, n % 2 ? -1 : 1, 0], "50% 96%")));

    // 3. two rivers meet, then the trees close over the picture
    [["b30", 0, -640, 30], ["b31", 120, -650, 14], ["b32", 78, -420, 6]].forEach(([s, dx, dy, r], n) => { for (let i = 0; i <= 12; i++) { const q = 1 - Math.pow(1 - i / 12, 2); P.set($(s), { x: dx * q, y: dy * q, rotation: r * q + (i % 2 ? 2 : -2) * (i < 12) }, 8.7 + n * 0.12 + i * W12); } });
    slap("h3a", 9.3, -2); slap("h3b", 9.95, 1.4); jolt("s3-in", 10.0, 18); draw("ci3a", 10.0, 0.42); slap("n3a", 9.1, 30); slap("n3b", 9.6, -22);
    gsap.set("#jf3", { y: 1300 }); P.to("#jf3", { y: 0, duration: 0.34, ease: "back.out(1.1)" }, 10.86); swap(["h3a", "h3b"], 10.86); [0, 1, 2, 3, 4, 5].forEach((n) => { gsap.set("#j3" + n, { opacity: 0 }); [[0.1, 0.5], [0.6, 0.8], [1.12, 0.95], [0.97, 1.03], [1, 1]].forEach(([y, x], i) => P.set("#j3" + n, { opacity: 1, scaleY: y, scaleX: x }, 10.96 + ((n * 2) % 5) * 0.07 + i * W12)); wob("j3" + n, 11.7, [n % 2 ? 2 : -2, 0, n % 2 ? -1 : 1, 0], "50% 96%"); });
    [0, 1].forEach((n) => { gsap.set("#k3" + n, { x: n ? 700 : -700 }); P.to("#k3" + n, { x: 0, duration: 0.34, ease: "back.out(1.2)" }, 11.0); }); gsap.set("#lf3", { y: 500 }); P.to("#lf3", { y: 0, duration: 0.3, ease: "power2.out" }, 10.9);
    for (let n = 0; n < 9; n++) { gsap.set("#mn3" + n, { opacity: 0 }); for (let i = 0; i < 17; i++) P.set("#mn3" + n, { opacity: 1, x: -60 + n * 122 + i * 15, y: (i + n) % 2 ? -14 : 0, rotation: (i + n) % 2 ? 2 : -2 }, 10.96 + i * W12); }
    slap("h3c", 11.1, -2); slap("h3d", 11.52, 1.4); jolt("s3-in", 11.57, 20);

    // 4. within a month: the hats go out one by one, quietly
    slap("h4a", 12.34, -2); slap("h4b", 13.16, 0); const GO = [...document.querySelectorAll('#s4 [id^="ht"]')].map((e, n) => n).filter((n) => !KEEP.includes(n)); GO.sort((a, b) => ((a * 37) % 87) - ((b * 37) % 87)).forEach((n, i) => { const t = 12.95 + (i / GO.length) * 1.75; [0.66, 0.33, 0].forEach((o, k) => P.set("#ht" + n, { opacity: o }, t + k * W12)); });
    for (let i = 0; i < 38; i++) P.set("#mz4", { x: 1060 - i * 34, y: 900 - 160 * Math.sin(i / 7) - i * 5, rotation: 12 + (i % 2 ? 5 : -5), scale: 1 }, 12.06 + i * W12);

    // 5. more men, and the tin
    for (let n = 0; n < 24; n++) for (let i = 0; i < 32; i++) { const y = 700 + Math.floor(n / 3) * 330 + (n % 3) * 96 + ((n * 7) % 5) * 14 - i * 44; P.set("#bm" + n, { x: 300 + (n % 3) * 240 + ((n * 11) % 7) * 9 - 27 + (i % 4 < 2 ? 3 : -3), y, rotation: i % 4 < 2 ? 2 : -2 }, 15.2 + i * W12); }
    slap("h5a", 15.6, -2); jolt("s5-in", 15.7, 16); swap(["h5a"], 16.72); slap("h5b", 16.78, -2); big("dl5", 16.98, -4, "50% 50%"); jolt("s5-in", 17.06, 30); slap("h5c", 17.02, 1.4); wob("dl5", 17.4, [-1, -4, -2, -3], "50% 50%"); slap("n5", 17.2, -3); draw("ar5a", 17.24, 0.2);

    // 6. washing, then dams
    gsap.set("#po6", { opacity: 0 }); jet("po6", 18.2, 20.42); [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].forEach((i) => P.set("#dl6", { rotation: i % 2 ? 5 : -5, x: i % 2 ? 14 : -14 }, 17.9 + i * W12));
    gsap.set("#wt6", { y: 760 }); wave("wa6", 17.7, 26.3); for (let i = 0; i <= 9; i++) P.set("#wt6", { y: 760 - 350 * Math.sin((i / 9) * 1.5708) }, 19.2 + i * W12); for (let i = 0; i < 14; i++) P.set("#dl6", { rotation: 6 * Math.sin(i * 0.9), x: 0, y: -Math.min(i, 9) * 13 + 12 * Math.sin(i * 1.2) }, 19.1 + i * W12);
    slap("h6a", 18.02, -2); slap("h6b", 19.3, 1.4); jolt("s6-in", 19.35, 16); off("dl6", 20.42, { x: 1200, rotation: 40 }, 0.3); swap(["h6a", "h6b"], 20.66); for (let i = 1; i <= 4; i++) P.set("#wt6", { y: 410 + i * 78 }, 20.42 + i * W12);
    gsap.set("#g6", { y: 700 }); P.to("#g6", { y: 0, duration: 0.3, ease: "power2.out" }, 20.42); [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16].forEach((n) => { gsap.set("#mn6" + n, { opacity: 0 }); [120, -16, 0].forEach((y, i) => P.set("#mn6" + n, { opacity: 1, y }, 20.6 + ((n * 5) % 9) * 0.03 + i * W12)); [20.98, 21.26, 21.54, 23.36, 25.76].forEach((t) => P.set("#mn6" + n, { y: -26 }, t + (n % 3) * 0.04).set("#mn6" + n, { y: 0 }, t + 0.18 + (n % 3) * 0.04)); });
    [20.94, 21.22, 21.5].forEach((t, n) => { gsap.set("#dm6" + n, { opacity: 0 }); [[-900, -5], [-300, 3], [24, 0], [-10, 1], [0, 0]].forEach(([y, r], i) => P.set("#dm6" + n, { opacity: 1, y, rotation: r }, t + (i - 2) * W12)); jolt("s6-in", t, 20 + n * 5); }); for (let i = 0; i <= 6; i++) P.set("#wt6", { y: 720 * (1 - i / 6) }, 21.5 + i * W12);
    slap("h6c", 21.46, -2); swap(["h6c"], 22.16); slap("h6e", 22.26, -2); slap("h6f", 22.66, 1.4); for (let k = 0; k < 8; k++) { gsap.set("#e6" + k, { opacity: 0 }); const r = [2, -2, 1.5, -2, 2, -1.5, 2, -2][k]; [[1.8, r - 14], [0.9, r + 4], [1.04, r - 1], [1, r]].forEach(([s, q], i) => P.set("#e6" + k, { opacity: 1, scale: s, rotation: q, transformOrigin: "50% 50%" }, 23.2 + k * 0.06 + i * W12)); }
    jolt("s6-in", 23.36, 14); swap(["h6e", "h6f"], 24.12); slap("h6g", 24.2, -2); slap("h6h", 24.6, 1.4); [6, 7].forEach((k, n) => { [[8, 14], [-6, 22], [30, 40], [160, 70], [420, 100], [800, 130]].forEach(([y, r], i) => P.set("#e6" + k, { y, rotation: n ? r : -r, x: i * (n ? 8 : -6), opacity: i < 5 ? 1 : 0 }, 24.76 + n * 0.12 + i * W12)); });
    [[-30, -16], [-120, -50], [-300, -90], [-620, -140]].forEach(([x, r], i) => P.set("#e60", { x: x * 0.5, y: x * 0.7, rotation: r, opacity: i < 3 ? 1 : 0 }, 25.12 + i * W12)); gsap.set("#a60", { opacity: 0 }); [[1.8, -14], [0.9, 4], [1.04, 1], [1, 2]].forEach(([s, q], i) => P.set("#a60", { opacity: 1, scale: s, rotation: q, transformOrigin: "50% 50%" }, 25.2 + i * W12));
    swap(["a60", "e61", "e62", "e63", "e64", "e65"], 25.76); show("wd", [25.76, 31.62]); [[0.84, 0], [1.1, -1], [0.97, 1], [1.03, 0], [1, 0]].forEach(([k, r], i) => P.set("#wd-in", { scale: k, rotation: r }, 25.76 + i * W12)); jolt("s6-in", 25.8, 24); [0, 1, 2, 3, 4, 5].forEach((k) => ["#w9", "#w1"].forEach((w) => gsap.set(w + k, { rotation: [1.5, -1.5, 2, -2, 1.5, -2][k], transformOrigin: "50% 50%" })));

    // 7. the word has its own layer: the wall falls away behind it, the river drains, the condos rise, and it does not move
    wave("wa7", 26.2, 27.6); slap("h7a", 26.5, -2); slap("h7b", 27.08, 1.6); jolt("s7-in", 27.13, 22); [1, 0, 2].forEach((n, i) => { P.to("#dm7" + n, { y: 1300, rotation: [9, -7, 12][i], duration: 0.42, ease: "power2.in" }, 27.13 + i * 0.09); }); P.to("#wt7", { y: 1300, duration: 0.5, ease: "power2.in" }, 27.2); ["dl7", "hs70", "hs71", "hs72"].forEach((s, i) => P.to($(s), { y: 700, rotation: i % 2 ? 30 : -30, duration: 0.3, ease: "power2.in" }, 27.2 + i * 0.06)); P.to("#m7g", { y: 800, duration: 0.34, ease: "power2.in" }, 27.3);
    swap(["h7a", "h7b"], 27.7); slap("h7c", 27.78, -2); slap("h7d", 28.12, 1.6); [[1.12, -1], [0.98, 1], [1.04, 0], [1, 0]].forEach(([k, r], i) => P.set("#wd-in", { scale: k, rotation: r }, 28.16 + i * W12)); [0, 1, 2, 3, 4].forEach((n) => { gsap.set("#b7" + n, { y: 1500 }); P.to("#b7" + n, { y: 0, duration: 0.4, ease: "back.out(1.2)" }, 27.44 + n * 0.08); });

    // 8. comment: the word is what you type
    P.to("#wd-in", { y: -110, duration: 0.25, ease: "power2.out" }, 28.66); slap("c8a", 28.86, -2); [[1.12, -1], [0.95, 1], [1.02, 0], [1, 0]].forEach(([k, r], i) => P.set("#wd-in", { scale: k, rotation: r }, 29.3 + i * W12)); slap("c8n", 29.84, -1.6); gsap.set("#hn8", { y: 900 }); P.to("#hn8", { y: 0, duration: 0.34, ease: "back.out(1.3)" }, 29.0); [29.36, 29.95, 30.5, 31.0].forEach((t) => P.set("#hn8", { y: -60 }, t).set("#hn8", { y: 0 }, t + 2 * W12));
    drop("k8", 29.0, 500); eyes("k8", [0, 8, -14, 0.3], [29.9, 0, 0, 0.3], [30.5, 10, -14, 0.2]); say("k8", 29.1, 31.1); blink("k8", 30.2); hop("k8", 30.5, 2, 30); punch("c8a-t", 30.5);
