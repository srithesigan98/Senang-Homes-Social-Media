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
    const IN = [["s2", 1.62, "r"], ["s3", 7.25, "b"], ["s4", 9.95, "r"], ["s5", 15.2, "t"], ["s6", 16.55, "r"], ["s7", 20.65, "b"], ["s8", 23.3, "r"], ["s9", 27.0, "t"], ["s1", 29.1, "r"]];
    IN.forEach(([s, t, d], n) => { const e = n < IN.length - 1 ? IN[n + 1][1] + 0.36 : 99;
      if (s === "s1") show(s, [0, 2.0], [t, 99]); else show(s, [t, e]);
      tl.fromTo($(s + "-in"), { x: 0, y: 0, ...from[d] }, { x: 0, y: 0, duration: 0.34, ease: "power3.out", immediateRender: false }, t); });
    gsap.set("#s1", { zIndex: 0 }); tl.set("#s1", { zIndex: 9 }, 5);
    ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9"].forEach((b, n) => { for (let i = 0; i < FILM * 4; i++) P.set($(b + "-bg"), { x: [0, 2, -1][(i + n) % 3], y: [0, -2, 1][(i + n) % 3], scale: 0.988 }, i / 4); });
    const turn = (s, o, ...list) => list.forEach(([t, r]) => P.set($(s), { rotation: r, transformOrigin: o }, t));
    const rm = (v) => String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, ",");
    const count = (s, t0, t1, v, step = 5) => { gsap.set($(s), { textContent: "0" }); for (let t = t0; t < t1; t += W12) P.set($(s), { textContent: rm(Math.round((v * (t - t0)) / (t1 - t0) / step) * step) }, t); P.set($(s), { textContent: rm(v) }, t1); };

    const NECK = "50% 96%";
    // paper dolls: arms turn at the shoulder brad (the origin is in the HTML), the bank's roof is its upper jaw, the roundel is its eye
    const at = (s, o, t) => (t <= 0 ? gsap.set(s, o) : P.set(s, o, t));  // a pose at 0 is the starting pose, so frame 0 has it
    const arm = (s, ...list) => list.forEach(([t, r]) => at($(s), { rotation: r }, t));
    const pose = (o) => Object.entries(o).forEach(([k, r]) => gsap.set($(k), { rotation: r }));
    const jaw = (p, ...list) => list.forEach(([t, g, r = -g / 26]) => { at($(p + "-jaw"), { y: -g, rotation: r, transformOrigin: "92% 36%" }, t); at($(p + "-gap"), { y: -0.6 * g }, t); });
    const look = (p, ...list) => list.forEach(([t, x, y, lid = 1]) => { at($(p + "-pu"), { x, y }, t); at($(p + "-lid"), { scaleY: lid, transformOrigin: "50% 0%" }, t); });
    const purse = (p, ...list) => list.forEach(([t, open]) => { at($(p + "-ho"), { opacity: open ? 1 : 0 }, t); at($(p + "-hc"), { opacity: open ? 0 : 1 }, t); });
    const hop = (s, t, n, h = 60, d = 0.17) => { for (let i = 0; i < n; i++) P.set($(s), { y: -h }, t + i * 2 * d).set($(s), { y: 0 }, t + (i * 2 + 1) * d); };

    // 1. hook: the bank bites the slip. Everything is back in its first pose before the film returns here
    rot({ h1a: -2, h1b: 1.6 }); pose({ "y1-al": 168, "y1-ar": -168, "k1-al": 12, "k1-ar": -10 });
    const first = (t) => { ["#k1", "#y1", "#a1", "#b1"].forEach((s) => at(s, { x: 0, y: 0, rotation: 0 }, t)); jaw("k1", [t, 150]); look("k1", [t, -13, 9, 0.7]); purse("y1", [t, 0]); arm("y1-al", [t, 168]); arm("y1-ar", [t, -168]); };
    first(0); [[0.17, 8, -3], [0.34, -6, 4], [0.5, 10, -4], [0.67, -4, 2]].forEach(([t, x, y]) => ["#k1", "#a1", "#y1"].forEach((s) => P.set(s, { x, y }, t))); jaw("k1", [0.17, 160], [0.34, 146], [0.5, 164]); arm("y1-al", [0.17, 160], [0.34, 172], [0.5, 164]);
    jaw("k1", [0.67, 70], [0.75, 8]); jolt("s1-in", 0.77, 22); look("k1", [0.75, 0, 0, 0.3]); purse("y1", [0.75, 1]);
    [[0.84, 30, 2], [0.92, 74, 4], [1.0, 60, 2], [1.09, 78, 3]].forEach(([t, x, r]) => P.set("#k1", { x, rotation: r, transformOrigin: "50% 60%" }, t)); [[0.84, -14, -6], [0.92, -34, -12], [1.09, -26, -7], [1.25, -30, -9]].forEach(([t, x, r]) => P.set("#a1", { x, y: 24, rotation: r, transformOrigin: "30% 90%" }, t).set("#y1", { x: x * 0.8, y: 16, rotation: r / 2, transformOrigin: "50% 100%" }, t));
    [1.09, 1.17, 1.25, 1.34, 1.42, 1.5, 1.59].forEach((t, i) => { P.set("#b1", { x: 60 * (i + 1) }, t); jaw("k1", [t, i % 2 ? 6 : 54]); }); look("k1", [1.17, 6, 4, 0.3]); first(2.4);
    tl.fromTo("#s1", { scale: 1 }, { scale: 1.05, duration: 1.7, ease: "none" }, 0).set("#s1", { scale: 1 }, 2.4);

    // 2. a quarter of it comes off the loan
    ["a2", "b2"].forEach((s) => slide(s, 1.78, { y: -900 }, 0, 0.42)); gsap.set("#t2", { opacity: 0 }); slap("h2a", 1.96, -2); slap("h2b", 2.42, 1); punch("h2b-t", 3.0);
    pose({ "y2-al": 10, "y2-ar": -10, "k2-al": 12, "k2-ar": -10 }); purse("y2", [0, 0]); slide("y2", 2.0, { y: 900 }, 0, 0.34); slide("k2", 2.14, { y: 900 }, 0, 0.34); jaw("k2", [0, 0], [2.7, 40], [2.87, 96], [3.04, 110], [3.2, 6], [3.29, 100], [3.45, 6], [3.54, 100], [3.7, 6], [3.79, 100], [3.95, 0], [4.12, 24], [4.29, 0]); look("k2", [0, -6, -8, 0.6], [2.7, -14, 6, 0], [4.0, 0, 8, 1], [4.3, -10, -10, 0.4], [5.7, 2, -12, 0]);
    // the month's money goes from the purse into the bank's mouth, one coin at a time
    purse("y2", [2.6, 1], [4.05, 0]); [0, 1, 2, 3].forEach((n) => { const c = "#co" + n, t = 2.86 + n * 0.25; gsap.set(c, { opacity: 0 }); [[-610, -110], [-440, -190], [-250, -190], [-90, -80], [0, 0]].forEach(([x, y], i) => P.set(c, { opacity: 1, x, y, rotation: i * 50 }, t + i * W12)); P.set(c, { opacity: 0 }, t + 5 * W12); });
    draw("ci2", 4.3, 0.3);
    turn("y2-head", NECK, [2.5, -6], [2.7, 4], [2.86, -5], [3.11, 5], [3.36, -5], [3.61, 5], [3.86, 0], [4.2, 8], [4.5, 0], [5.75, -8], [5.92, 8], [6.09, -6], [6.26, 0]);
    gsap.set("#sc2", { opacity: 0 }); gsap.set("#sc2c", { opacity: 0 }); P.set("#sc2", { opacity: 1, y: 700 }, 4.5).to("#sc2", { y: 120, duration: 0.42, ease: "power2.out" }, 4.54).to("#sc2", { y: -330, duration: 0.67, ease: "none" }, 5.02); for (let k = 0; k < 15; k++) P.set("#sc2o", { opacity: k % 2 ? 0 : 1 }, 4.54 + k * W12).set("#sc2c", { opacity: k % 2 ? 1 : 0 }, 4.54 + k * W12); off("sc2", 5.76, { y: 900 }, 0.25);
    P.set("#a2", { x: -22, rotation: -2, transformOrigin: "13% 50%" }, 5.7).set("#t2", { x: -22 }, 5.7).set("#b2", { x: 24, rotation: 1.4, transformOrigin: "60% 50%" }, 5.7); [[1.35, -6], [0.94, 0], [1.04, -3], [1, -2]].forEach(([sc, r], i) => P.set("#t2", { opacity: 1, scale: sc, rotation: r, transformOrigin: "13% 50%" }, 5.8 + i * W12)); jolt("s2-in", 5.84, 16);
    arm("y2-al", [5.84, 160], [6.01, 172], [6.18, 158], [6.35, 170]); arm("y2-ar", [5.84, -160], [6.01, -172], [6.18, -158], [6.35, -170]); arm("k2-ar", [6.4, -150]); arm("k2-al", [6.4, 158]); jaw("k2", [6.4, 40], [6.6, 90], [6.76, 60], [6.92, 100]); gsap.set("#q2", { opacity: 0 }); P.set("#q2", { opacity: 1 }, 6.4); [6.44, 6.8, 7.1].forEach((t) => punch("q2", t)); [[6.5, 40], [6.67, 30], [6.84, 52], [7.0, 40], [7.17, 60]].forEach(([t, y]) => P.set("#b2", { y }, t));

    // 3. the rest is interest
    pose({ "k3-al": 14, "k3-ar": -12 }); gsap.set("#b3", { x: -1000 }); jaw("k3", [0, 180]); look("k3", [0, -16, 6, 0.2], [8.0, -4, 12, 0], [8.42, 0, 0, 0.8]); slap("h3a", 7.52, -2);
    P.to("#b3", { x: 0, duration: 0.34, ease: "power2.out" }, 7.62); slap("h3b", 8.12, 1.2); jolt("s3-in", 8.16, 20); jaw("k3", [7.7, 206], [7.95, 196], [8.12, 206], [8.42, 70], [8.5, 0]); jolt("s3-in", 8.52, 12); for (let i = 0; i < 6; i++) jaw("k3", [8.67 + i * 0.13, i % 2 ? 0 : 34]); P.set("#b3", { opacity: 0 }, 8.6); arm("k3-ar", [8.6, -30], [8.76, -12]); arm("k3-al", [8.6, 32], [8.76, 14]);
    off("h3a", 8.62, { x: -1000, rotation: 8 }, 0.17); off("h3b", 8.66, { x: 1000, rotation: -8 }, 0.17); slap("h3c", 8.8, -1.6); gsap.set("#h3d", { opacity: 0 }); [[9.3, 180], [9.38, 180], [9.46, 120], [9.55, 60], [9.63, -8], [9.71, 4], [9.8, 1.4]].forEach(([t, r]) => P.set("#h3d", { opacity: 1, rotation: r, transformOrigin: "50% 50%" }, t)); look("k3", [9.3, 0, -8, 0], [9.46, 8, 0, 0], [9.55, 0, 8, 0], [9.63, -8, 0, 0], [9.71, 0, 0, 0.5]);

    // 4. the see-saw. One disc is RM100: 6 against 17 in month one, about equal in month 202, which is in year 17
    pose({ "y4-al": 10, "y4-ar": -10, "k4-al": 12, "k4-ar": -10 }); jaw("k4", [0, 0]); look("k4", [0, -6, -10, 0.7]); purse("y4", [0, 0]);
    const beam = (...l) => l.forEach(([t, r]) => P.set("#bm4", { rotation: r, transformOrigin: "50% 50%" }, t)); beam([0, 11]);
    for (let k = 6; k < 12; k++) gsap.set("#l" + k, { opacity: 0 }); slap("n4", 10.4, -3); gsap.set("#l11", { scaleY: 0.66, transformOrigin: "50% 100%" });
    const over = (r, l, t) => { P.to("#r" + r, { x: -230, y: -170, duration: 0.17, ease: "power2.out" }, t).set("#r" + r, { opacity: 0 }, t + 0.17); if (l !== null) { P.set("#l" + l, { opacity: 1, x: 230, y: -170 }, t + 0.17).to("#l" + l, { x: 0, y: 0, duration: 0.17, ease: "power2.in" }, t + 0.17); } };
    slap("h4a", 10.26, -1.8); over(16, 6, 10.55); P.set("#l7", { scaleY: 0.5, transformOrigin: "50% 100%" }, 10.5).set("#l7", { opacity: 1 }, 10.95); beam([10.9, 6], [10.98, 10], [11.06, 8.5]); slap("h4b", 10.98, 2); jolt("s4-in", 11.02, 18); look("k4", [11.0, 0, 0, 1.2]); turn("y4-head", NECK, [11.0, -14], [11.2, -10], [11.9, 0]);
    off("h4a", 11.72, { x: -1000, rotation: 8 }, 0.17); off("h4b", 11.76, { x: 1000 }, 0.17); slap("h4c", 11.97, -1.8); P.set("#l7", { scaleY: 1 }, 12.3); over(15, null, 12.0); over(14, 8, 12.1); beam([12.42, 2], [12.5, 7], [12.6, 5.5]); slap("h4d", 12.6, 2); jolt("s4-in", 12.64, 18); turn("y4-head", NECK, [12.6, -16], [12.9, -10], [13.4, 0]); look("k4", [12.6, 0, 0, 0.9]); hop("k4", 12.64, 2, 18);
    over(13, 9, 13.3); over(12, 10, 13.46); P.set("#r11", { scaleY: 0.64, transformOrigin: "50% 100%" }, 13.62).set("#l11", { opacity: 1 }, 13.7); beam([13.6, 3], [13.78, 1.4], [13.96, 0], [14.2, -4], [14.29, -14], [14.37, -8], [14.46, -11.5], [14.54, -10]);
    off("h4c", 13.86, { x: -1000 }, 0.17); off("h4d", 13.88, { x: 1000 }, 0.17); slap("h4e", 14.12, -2); jolt("s4-in", 14.3, 26); look("k4", [13.6, -10, -10, 0], [14.3, -12, -12, 0]); jaw("k4", [14.3, 80], [14.5, 60], [14.7, 76], [14.95, 60]); turn("k4-head", "50% 90%", [14.3, 14], [14.5, 9], [14.7, 13]); purse("y4", [14.3, 1]); hop("y4", 14.3, 3, 46, 0.14); arm("y4-al", [14.3, 164], [14.47, 150], [14.63, 166], [14.8, 150]); arm("y4-ar", [14.3, -164], [14.47, -150], [14.63, -166], [14.8, -150]);

    // 5. the trick up your sleeve
    gsap.set("#hd5", { y: 1300, rotation: 6 }); P.to("#hd5", { y: 0, rotation: -3, duration: 0.42, ease: "back.out(1.2)" }, 15.42); gsap.set("#cd5", { y: 420 }); P.to("#cd5", { y: 0, duration: 0.25, ease: "back.out(1.6)" }, 15.86); slap("h5", 15.6, -2); jolt("s5-in", 16.02, 22); [16.02, 16.19, 16.36].forEach((t, i) => P.set("#hd5", { rotation: [-7, 1, -4][i] }, t)); punch("h5-t", 16.03);

    // 6. RM200 more a month cuts the end off
    pose({ "y6-al": 10, "y6-ar": -10 }); purse("y6", [0, 0]); slap("h6a", 16.92, -1.6); slide("y6", 16.8, { y: 800 }, 0, 0.34);
    tl.to("#ro6", { y: -26 * 130, duration: 1.25, ease: "power2.inOut" }, 17.35); [17.4, 17.57, 17.74, 17.9, 18.07, 18.24, 18.4].forEach((t, i) => { arm("y6-ar", [t, i % 2 ? -120 : -70]); arm("y6-al", [t, i % 2 ? 60 : 110]); }); arm("y6-ar", [18.7, -10]); arm("y6-al", [18.7, 10]); turn("y6-head", NECK, [17.4, 10], [18.7, 0], [19.0, 8], [19.45, -10], [19.62, 8], [19.8, 0]);
    gsap.set("#sc6", { x: 760 }); gsap.set("#sc6c", { opacity: 0 }); P.to("#sc6", { x: 200, duration: 0.42, ease: "power2.out" }, 18.6).to("#sc6", { x: -170, duration: 0.42, ease: "none" }, 19.04); for (let k = 0; k < 11; k++) P.set("#sc6o", { opacity: k % 2 ? 0 : 1 }, 18.6 + k * W12).set("#sc6c", { opacity: k % 2 ? 1 : 0 }, 18.6 + k * W12); off("sc6", 19.6, { x: 800 }, 0.25);
    P.set("#rb6", { rotation: 2, transformOrigin: "0% 100%" }, 19.46).to("#rb6", { y: 1000, rotation: 9, duration: 0.5, ease: "power2.in" }, 19.54); jolt("s6-in", 19.48, 20); slap("h6b", 19.68, -2.4); slap("h6c", 20.2, 1.8); purse("y6", [19.68, 1]); arm("y6-al", [19.7, 164], [19.87, 150], [20.04, 166], [20.2, 150], [20.37, 164]); arm("y6-ar", [19.7, -164], [19.87, -150], [20.04, -166], [20.2, -150], [20.37, -164]);

    // 7. five years of interest the bank does not get
    pose({ "k7-al": 14, "k7-ar": -12, "y7-al": 166, "y7-ar": -166 }); purse("y7", [0, 1]); jaw("k7", [0, 120], [20.9, 140], [21.17, 150], [21.42, 0], [21.6, 110], [21.77, 0], [21.94, 90], [22.1, 0], [22.5, 40], [22.7, 24]); look("k7", [0, -14, 8, 0], [21.42, -12, 6, 0.2], [22.3, 0, 6, 1.1]);
    gsap.set("#st7", { rotation: -2 }); [[21.0, 20], [21.17, 40], [21.34, -60], [21.5, -84], [21.67, -60], [21.84, -90], [22.0, -66], [22.17, -80]].forEach(([t, x], i) => { P.set("#st7", { x, rotation: i % 2 ? -5 : 1, transformOrigin: "30% 50%" }, t).set("#y7", { x: x * 0.7, y: i % 2 ? -16 : 0 }, t); }); jolt("s7-in", 21.44, 20); [[21.17, -30], [21.42, -56], [21.6, -20], [21.77, -50], [21.94, -20], [22.1, -40], [22.4, 0]].forEach(([t, x]) => P.set("#k7", { x }, t)); turn("k7-head", "50% 90%", [22.4, 8], [22.6, 12], [22.8, 9]); hop("y7", 22.4, 3, 40, 0.14); arm("k7-al", [22.4, 4]); arm("k7-ar", [22.4, -2]);
    slap("h7o", 21.06, -2); slap("h7a", 21.36, 1.2); gsap.set("#h7n", { textContent: "RM0" }); { for (let t = 21.36; t < 22.3; t += W12) P.set("#h7n", { textContent: "RM" + rm(Math.round((74 * (t - 21.36)) / 0.94) * 1000) }, t + 0.001); P.set("#h7n", { textContent: "RM74,000" }, 22.301); } slap("h7b", 22.46, -1.4); punch("h7a-t", 22.34);

    // 8. tell the bank what it is for
    pose({ "y8-al": 10, "y8-ar": -10, "k8-al": 12, "k8-ar": -10 }); purse("y8", [0, 0]); jaw("k8", [0, 0]); look("k8", [0, -8, -10, 0.6], [25.5, 0, 0, 1.3], [26.6, 0, -8, 0]); slide("y8", 23.44, { y: 800 }, 0, 0.34); slide("k8", 23.56, { y: 800 }, 0, 0.34); slap("h8a", 23.72, -1.6); slap("lt8", 23.92, -1.2);
    slide("pen8", 24.3, { x: 500, y: -500 }, 14, 0.25); draw("tk8", 24.62, 0.25); P.set("#pen8", { x: 60, y: 50 }, 24.7).set("#pen8", { x: 130, y: -60 }, 24.87); off("pen8", 25.0, { x: 900, y: -500 }, 0.25); slap("h8b", 24.52, 1.2); jolt("s8-in", 24.6, 16); turn("y8-head", NECK, [24.7, 10], [24.87, -6], [25.04, 0], [25.6, -10], [26.2, 0]);
    off("h8a", 25.44, { x: -1000, rotation: 8 }, 0.17); off("h8b", 25.5, { x: 1000, rotation: -8 }, 0.17); slap("h8c", 25.6, -1.6); slap("n8", 25.62, -3); turn("k8-head", "50% 90%", [25.56, -8], [25.73, 8], [25.9, -8], [26.06, 0]); slap("h8d", 26.16, 1.2); draw("ln8", 26.2, 0.25); jolt("s8-in", 26.24, 14); jaw("k8", [26.2, 50], [26.4, 20], [26.6, 44], [26.8, 0]); arm("y8-ar", [26.2, -150], [26.37, -168], [26.54, -150], [26.7, -168]);

    // 9. comment
    slap("c9a", 27.24, -2); slap("c9b", 27.36, 1.5); jolt("s9-in", 27.4, 14); slap("c9n", 27.72, -2); slide("ca9", 27.2, { y: 1300 }, -3, 0.42); gsap.set("#ca9t", { opacity: 0 }); gsap.set("#hand9", { y: 800 }); P.to("#hand9", { y: 40, duration: 0.34, ease: "back.out(1.3)" }, 27.6); [27.94, 28.4, 28.7].forEach((t) => P.set("#hand9", { y: -8 }, t).set("#ca9", { scale: 0.985 }, t).set("#hand9", { y: 40 }, t + W12).set("#ca9", { scale: 1 }, t + W12)); P.set("#ca9t", { opacity: 1 }, 27.98); punch("ca9t", 28.02);
