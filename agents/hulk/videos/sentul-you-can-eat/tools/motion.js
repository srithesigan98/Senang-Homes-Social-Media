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
    const IN = [["s2", 3.88, "r"], ["s3", 6.06, "b"], ["s4", 8.3, "r"], ["s5", 12.16, "t"], ["s6", 14.28, "l"], ["s7", 20.02, "b"], ["s8", 23.92, "l"], ["s9", 26.86, "r"], ["s10", 29.42, "b"], ["s1", 32.36, "r"]];
    IN.forEach(([s, t, d], n) => { const e = n < IN.length - 1 ? IN[n + 1][1] + 0.36 : 99;
      if (s === "s1") show(s, [0, 4.26], [t, 99]); else show(s, [t, e]);
      tl.fromTo($(s + "-in"), { x: 0, y: 0, ...from[d] }, { x: 0, y: 0, duration: 0.34, ease: "power3.out", immediateRender: false }, t); });
    gsap.set("#s1", { zIndex: 0 }); tl.set("#s1", { zIndex: 9 }, 5);
    ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9", "s10"].forEach((b, n) => { for (let i = 0; i < FILM * 4; i++) P.set($(b + "-bg"), { x: [0, 2, -1][(i + n) % 3], y: [0, -2, 1][(i + n) % 3], scale: 0.988 }, i / 4); });
    const turn = (s, o, ...list) => list.forEach(([t, r]) => P.set($(s), { rotation: r, transformOrigin: o }, t));
    const rm = (v) => String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, ",");
    const count = (s, t0, t1, v, step = 5) => { gsap.set($(s), { textContent: "0" }); for (let t = t0; t < t1; t += W12) P.set($(s), { textContent: rm(Math.round((v * (t - t0)) / (t1 - t0) / step) * step) }, t); P.set($(s), { textContent: rm(v) }, t1); };

    const NECK = "50% 96%";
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

    // 1. hook: the gentleman bites the station sign. The first and last frames match
    rot({ h1a: -2, h1b: 1.4, h1c: -2, h1d: 1.4, h1e: -1.2 });
    const jaw = (t, u, d, x = 0, r = 0) => { at("#ju1", { rotation: u }, t); at("#jd1", { rotation: -d }, t); at(["#ch1", "#cf1"], { x, rotation: r, transformOrigin: "50% 80%" }, t); };
    const LK = (t, x, y, lid) => { look("chk", [t, x, y, lid]); look("chm", [t, x, y, lid]); };
    const first = (t) => { jaw(t, 36, 26, 26, 0); LK(t, -13, 14, 0.1); at("#sg1", { rotation: -1.5 }, t); };
    const whole = (t) => { at("#sg1a", { opacity: 1 }, t); at("#sg1b", { opacity: 0 }, t); };
    first(0); whole(0); [[0.17, 40, 29, 34, 1], [0.34, 34, 25, 24, 0], [0.5, 42, 31, 48, 2], [0.67, 44, 33, 58, 3], [0.84, 38, 26, -30, -2], [0.92, 14, 10, -84, -4], [1.0, 0, 0, -96, -5], [1.09, 3, 2, -88, -4], [1.17, 0, 0, -92, -5], [1.34, 0, 0, -20, 1], [1.42, 0, 0, 34, 3], [1.5, 0, 0, 26, 1]].forEach((a) => jaw(...a));
    P.set("#sg1a", { opacity: 0 }, 1.0).set("#sg1b", { opacity: 1 }, 1.0); punch("h1b-t", 0.96); jolt("s1-in", 1.0, 24); [[1.0, 3], [1.09, -3], [1.17, 2], [1.25, -7], [1.34, 6], [1.42, -4], [1.5, 2], [1.59, -1.5]].forEach(([t, r]) => P.set("#sg1", { rotation: r }, t));
    LK(0.5, -13, 10, 0); LK(1.0, 0, 0, 2.3); LK(1.42, -12, 12, 0.3);
    for (let n = 0; n < 8; n++) { gsap.set("#cr1" + n, { opacity: 0 }); const vx = -230 + n * 62, vy = -300 - (n % 3) * 90; for (let i = 0; i < 9; i++) P.set("#cr1" + n, { opacity: i < 8 ? 1 : 0, x: vx * i * 0.17, y: (vy * i + 88 * i * i) * 0.24, rotation: (n % 2 ? 40 : -40) * i }, 1.0 + i * W12); }
    for (let t = 1.67, i = 0; t < 3.85; t += 2 * W12, i++) jaw(t, i % 2 ? 0 : 7, i % 2 ? 0 : 9, 30 + (i % 3) * 6, i % 2 ? 1 : -1);
    swap(["h1a", "h1b"], 1.76); slap("h1c", 1.92, -2); slap("h1d", 2.6, 1.4); slap("h1e", 3.42, -1.2); jolt("s1-in", 3.46, 12); LK(1.92, 0, -13, 0.1); LK(2.25, 12, -8, 0.2); LK(2.6, 0, 0, 2.3); [2.68, 2.76, 2.84, 2.92, 3.0, 3.08].forEach((t, i) => P.set("#cf1-hd", { rotation: i === 5 ? 0 : i % 2 ? 4 : -4, transformOrigin: "50% 60%" }, t)); LK(3.17, -8, 0, 0.8); LK(3.42, 0, -14, 0);
    tl.fromTo("#s1", { scale: 1, transformOrigin: "34% 14%" }, { scale: 1.05, duration: 3.86, ease: "none" }, 0).set("#s1", { scale: 1 }, 5);
    swap(["h1c", "h1d", "h1e"], 5); whole(5); jaw(5, 0, 0, 120, 2); LK(5, 0, 0, 0.6); P.set("#sg1", { rotation: -1.5 }, 5);
    slap("h1f", 32.6, -2); slap("h1g", 33.3, 1.4); jolt("s1-in", 33.34, 10); LK(32.75, -12, 12, 0.6); LK(33.1, 0, 0, 2.3); LK(33.25, -13, 12, 0); [[32.8, 3, 4, 110, 1], [32.97, 0, 0, 104, 0], [33.3, 10, 9, 84, -1], [33.47, 6, 8, 80, 0], [33.64, 18, 14, 64, 1], [33.8, 24, 18, 50, 0], [33.97, 32, 22, 36, 1], [34.14, 40, 29, 24, 0]].forEach((a) => jaw(...a));
    swap(["h1f", "h1g"], 34.02); [["h1a", -2], ["h1b", 1.4]].forEach(([s, r], n) => [[1.5, r - 6], [0.94, r + 2], [1.03, r - 1], [1, r]].forEach(([k, q], i) => P.set($(s), { opacity: 1, scale: k, rotation: q, transformOrigin: "50% 50%" }, 34.08 + n * 0.09 + i * W12))); first(34.32); LK(34.32, -13, 14, 0.1);

    // 2. it is a fruit
    slap("h2a", 4.12, -2); drop("f2", 4.2, 900); jolt("s2-in", 4.36, 14); eyes("f2", [0, 0, -14, 0.1], [4.6, 0, 0, 0.3], [5.0, 14, 2, 0.1], [5.6, 0, 0, 0.2]); mouth("f2", [0, 0.5], [4.94, 1.6], [5.4, 0.9]); blink("f2", 4.7, 5.75); hop("f2-i", 5.3, 1, 10);
    slap("h2b", 4.9, 1.4); jolt("s2-in", 4.94, 20); big("hf2", 4.94, 4, "50% 50%"); wob("hf2", 5.36, [7, 3, 5, 4], "50% 50%"); slap("n2", 5.14, -3); draw("ar2a", 5.24, 0.25);

    // 3. the tree against the block, floor by floor
    slap("h3a", 6.42, -2); [[0.12, 0.2], [0.34, 0.3], [0.58, 0.46], [0.8, 0.7], [1.02, 1.08], [0.97, 0.95], [1, 1]].forEach(([y, x], i) => P.set("#t3", { scaleY: y, scaleX: x }, 6.1 + i * 0.12)); for (let n = 0; n < 10; n++) { const t = 6.5 + n * 0.09; gsap.set("#fl3" + n, { opacity: 0 }); [[-120, 4], [6, -2], [0, 0]].forEach(([y, r], i) => P.set("#fl3" + n, { opacity: 1, y, rotation: r }, t + i * W12)); }
    slap("h3b", 7.22, 1.4); jolt("s3-in", 7.42, 22); wob("t3", 7.45, [3, -2.4, 1.6, -1, 0]); wob("t3", 7.95, [-1.2, 1, 0]);

    // 4. they grew here, and the name came off the branches. Probably.
    [0, 4, 1, 3, 2].forEach((n, i) => big("t4" + n, 8.42 + i * 0.1)); big("t45", 8.62); big("t46", 8.72); jolt("s4-in", 8.7, 12); [9.2, 9.6].forEach((t) => [0, 1, 2, 3, 4, 5, 6].forEach((n) => wob("t4" + n, t + n * 0.02, [n % 2 ? 2 : -2, n % 2 ? -1 : 1, 0])));
    slap("h4a", 9.78, -2); for (let k = 0; k < 6; k++) { const t = 9.95 + k * 0.12, r = [3, -3, 2, -2, 3, -2][k]; gsap.set("#w4" + k, { opacity: 0 }); [[-330, -20], [-150, 10], [0, 6], [-34, -4], [0, 0]].forEach(([y, q], i) => P.set("#w4" + k, { opacity: 1, y, rotation: r + q, transformOrigin: "50% 60%" }, t + i * W12)); gsap.set("#w9" + k, { rotation: r, transformOrigin: "50% 60%" }); [0, 1, 2, 3, 4].forEach((n) => n === (k * 2) % 5 && wob("t4" + n, t, [-4, 3, -1, 0])); }
    slap("h4b", 10.4, 1.4); jolt("s4-in", 10.44, 16); slap("st4", 11.46, -8); jolt("s4-in", 11.5, 26);

    // 5. the trains
    gsap.set("#lc5", { scale: 0.13, y: -330 }); slap("h5a", 12.44, -2); [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].forEach((i) => P.set("#lc5", { scale: 0.13 * Math.pow(1.19, i), y: -330 * (1 - i / 12) - (i % 2) * 8, rotation: i % 2 ? 1.2 : -1.2 }, 12.34 + i * W12)); for (let i = 1; i < 9; i++) P.set("#lc5", { scale: 1.05 + 0.012 * i, y: i % 2 ? -10 : 0, rotation: i % 2 ? 1 : -1 }, 13.34 + i * W12);
    eyes("lc5", [0, 0, 0, 0.7], [13.4, -10, 6, 0.4], [13.8, 0, 8, 0.2]); mouth("lc5", [0, 0.5], [13.3, 1.8], [13.9, 1.2]); slap("h5b", 13.2, 1.4); jolt("s5-in", 13.36, 26); [["t52", -1], ["t53", 1]].forEach(([s, q]) => wob(s, 13.2, [4 * q, 12 * q, 18 * q, 13 * q, 16 * q, 14 * q])); [["t50", -1], ["t51", 1]].forEach(([s, q]) => wob(s, 12.9, [3 * q, 9 * q, 6 * q, 7 * q]));
    [0, 1, 2].forEach((n) => { gsap.set("#cl5" + n, { opacity: 0 }); for (let i = 0; i < 13; i++) { const k = 0.13 * Math.pow(1.19, i), top = 1555 - 330 * (1 - i / 12) - 995 * k, q = ((i + n * 2) % 6) / 6; P.set("#cl5" + n, { opacity: 1, scale: k * (0.7 + 0.9 * q), x: (n - 1) * 70 * k + (n % 2 ? 150 : -150) * q * k, y: top - 75 - k * (40 + 300 * q), transformOrigin: "50% 50%" }, 12.34 + i * W12); } P.set("#cl5" + n, { opacity: 0 }, 13.42); });

    // 6. 1905: the workshops, the crowd, the dust
    slap("h6a", 14.56, -2); jolt("s6-in", 14.6, 16); gsap.set(["#lb6", "#la6", "#lc6"], { y: 900 }); P.to("#lb6", { y: 0, duration: 0.42, ease: "back.out(1.3)" }, 15.56); [["t60", -1], ["t61", 1]].forEach(([s, q]) => { wob(s, 14.9, [2 * q, -q, 0]); wob(s, 15.72, [6 * q, 12 * q, 9 * q]); P.to($(s), { y: 700, rotation: 40 * q, duration: 0.25, ease: "power2.in" }, 16.3); }); drop("sd6", 16.42, 900); jolt("s6-in", 16.6, 24); [["la6", 16.84], ["lc6", 17.02]].forEach(([s, t]) => P.to($(s), { y: 0, duration: 0.25, ease: "back.out(1.6)" }, t)); [["lb6", 16.0], ["lb6", 17.3], ["la6", 17.4], ["lc6", 17.5], ["lb6", 18.3]].forEach(([s, t]) => wob(s, t, [3, -3, 2, 0]));
    eyes("lb6", [0, 0, 0, 0.3], [16.5, 0, -10, 0], [17.4, -9, 12, 0.2], [18.2, 9, 12, 0.2], [19.3, 0, 0, 2.2]); eyes("la6", [0, 4, 3, 0.2]); eyes("lc6", [0, -4, 3, 0.2]); mouth("lb6", [0, 0.8], [16.5, 1.6], [17.4, 0.8], [19.3, 0.3]);
    swap(["h6a"], 17.86); slap("h6b", 17.98, -2); jolt("s6-in", 18.3, 18); document.querySelectorAll('#s6 [id^="pw"]').forEach((e, n) => { const s = "#" + e.id, q = (n * 17) % 45, t = q < 11 ? 14.72 + q * 0.17 : 17.44 + (q - 11) * 0.032; gsap.set(s, { opacity: 0 }); [90, -14, 0].forEach((y, i) => P.set(s, { opacity: 1, y }, t + i * W12)); [0, 1].forEach((k) => P.set(s, { y: -12 }, 18.9 + ((n * 7) % 9) * 0.05 + k * 0.5).set(s, { y: 0 }, 19.06 + ((n * 7) % 9) * 0.05 + k * 0.5)); });
    [0, 1, 2, 3, 4].forEach((n) => { const s = "#du6" + n; gsap.set(s, { opacity: 0 }); [0.25, 0.6, 0.9, 1.08, 1].forEach((k, i) => P.set(s, { opacity: 1, scale: k, transformOrigin: "50% 80%" }, 19.02 + n * 0.09 + i * W12)); for (let i = 0; i < 6; i++) P.set(s, { x: (n % 2 ? 14 : -14) * (i % 2) }, 19.5 + i * 2 * W12); }); slap("h6c", 19.0, 1.4); jolt("s6-in", 19.42, 16);

    // 7. or is it Tamil?
    slap("h7a", 20.36, -2); gsap.set("#rk7", { y: 760 }); P.to("#rk7", { y: 0, duration: 0.42, ease: "back.out(1.2)" }, 20.3); eyes("rk", [0, 0, -9, 0.2], [21.4, -8, -9, 0.1], [22.2, 8, -9, 0.1], [23.1, 0, 0, 0]); mouth("rk", [0, 0.4], [23.12, 1.7]); blink("rk", 20.9, 22.6);
    [0, 1, 2, 3].forEach((n) => { for (let i = 0; i < 24; i++) P.set("#cl7" + n, { x: (n % 2 ? -1 : 1) * i * 6, y: (i % 2) * 4 }, 20.02 + i * 2 * W12); }); slap("h7b", 21.24, 1.4); jolt("s7-in", 21.28, 16); drop("cd7", 21.86, 700, -2); jolt("s7-in", 22.02, 12); slap("n7a", 22.04, -2); slap("n7b", 22.62, -3); gsap.set("#rd7", { opacity: 0 }); slap("rd7", 23.1, 0); jolt("s7-in", 23.14, 24); hop("rk7", 23.14, 1, 40); wob("cd7", 23.2, [-4, 1, -2], "50% 50%");

    // 8. fruit against dust
    eyes("m8k", [0, 12, 0, 0.3], [25.3, 0, -10, 0.1], [26.2, 0, 0, 0]); eyes("d8k", [0, -12, 0, 0.6], [25.4, -12, -4, 0.4], [26.24, 0, 14, 1]); mouth("m8k", [0, 0.8], [26.2, 1.9]); mouth("d8k", [0, 0.8], [26.24, 0.3]);
    slap("h8a", 24.22, -2); jolt("s8-in", 24.26, 12); hop("m8", 24.24, 1, 60); slap("p8a", 24.3, -3); slap("h8b", 24.78, 1.4); jolt("s8-in", 24.82, 12); hop("d8", 24.8, 1, 60); slap("p8b", 24.86, 3);
    arm("m8-al", [0, 10], [25.44, 40], [25.6, 24], [26.16, 120], [26.3, 150], [26.46, 132], [26.62, 150]); arm("m8-ar", [0, -10], [24.3, -70], [24.6, -40], [25.2, -12], [26.16, -120], [26.3, -150], [26.46, -132], [26.62, -150]); arm("d8-al", [0, 10], [24.8, 70], [25.1, 40], [25.6, 12], [26.24, 4]); arm("d8-ar", [0, -10], [25.6, -12], [26.24, -4]);
    [0, 1].forEach((n) => { for (let i = 0; i < 17; i++) P.set("#cl8" + n, { x: i * 5 * (n ? -1 : 1), y: -i * 7, scale: 0.6 + i * 0.03, transformOrigin: "50% 60%" }, 23.92 + i * 2 * W12); });
    swap(["h8a", "h8b"], 25.32); slap("h8c", 25.42, -2); slap("h8d", 26.14, 1.4); jolt("s8-in", 26.18, 24); hop("m8", 26.2, 2, 70); wob("d8", 26.24, [2, 5, 8, 7, 7.5], "50% 100%"); swap(["cl80", "cl81"], 26.24);

    // 9. the word has its own layer: the doors are boarded up and the condos rise, and it does not move
    show("wd", [26.86, 32.73]); tl.fromTo("#wd", { x: 1240 }, { x: 0, duration: 0.34, ease: "power3.out", immediateRender: false }, 26.86);
    slap("h9a", 27.14, -2); slap("h9b", 27.74, 1.6); jolt("s9-in", 27.8, 22); [0, 1, 2].forEach((n) => { gsap.set("#dr9" + n, { opacity: 0 }); gsap.set("#xb9" + n, { opacity: 0 }); [[1.3, 6], [0.95, -2], [1, 0]].forEach(([k, r], i) => P.set("#dr9" + n, { opacity: 1, scale: k, rotation: r, transformOrigin: "50% 50%" }, 27.36 + n * 0.12 + i * W12)); P.set("#xb9" + n, { opacity: 1 }, 27.78 + n * 0.06); draw("xc9" + n, 27.78 + n * 0.06, 0.25); });
    swap(["h9a", "h9b"], 28.26); slap("h9c", 28.36, -2); slap("h9d", 28.86, 1.6); [[1.14, -1], [0.98, 1], [1.05, 0], [1, 0]].forEach(([k, r], i) => P.set("#wd-in", { scale: k, rotation: r }, 28.9 + i * W12)); [0, 1, 2, 3, 4].forEach((n) => { gsap.set("#b9" + n, { y: 1500 }); P.to("#b9" + n, { y: 0, duration: 0.42, ease: "back.out(1.2)" }, 28.24 + n * 0.08); });

    // 10. comment: the word is what you type
    P.to("#wd-in", { y: -62, scale: 0.96, duration: 0.25, ease: "power2.out" }, 29.48); slap("c10a", 29.62, -2); [[1.1, -1], [0.94, 1], [0.98, 0], [0.96, 0]].forEach(([k, r], i) => P.set("#wd-in", { scale: k, rotation: r }, 30.06 + i * W12)); slap("c10n", 30.8, -1.6); gsap.set("#hn10", { y: 900 }); P.to("#hn10", { y: 0, duration: 0.34, ease: "back.out(1.3)" }, 29.84); [30.2, 30.8, 31.4, 31.95].forEach((t) => P.set("#hn10", { y: -60 }, t).set("#hn10", { y: 0 }, t + 2 * W12));
    drop("k10", 29.84, 500); eyes("k10", [0, 8, -14, 0.3], [30.6, 0, 0, 0.3], [31.2, 10, -14, 0.2]); say("k10", 30.0, 32.2); blink("k10", 31.0); hop("k10", 31.4, 2, 30); punch("c10a-t", 31.4);
