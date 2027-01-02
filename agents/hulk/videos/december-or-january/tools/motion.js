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
    const IN = [["s2", 1.66, "r"], ["s3", 7.3, "r"], ["s4", 10.08, "b"], ["s5", 15.8, "t"], ["s6", 17.24, "r"], ["s7", 21.48, "b"], ["s8", 26.1, "r"], ["s1", 29.1, "r"]];
    IN.forEach(([s, t, d], n) => { const e = n < IN.length - 1 ? IN[n + 1][1] + 0.36 : 99;
      if (s === "s1") show(s, [0, 2.04], [t, 99]); else show(s, [t, e]);
      tl.fromTo($(s + "-in"), { x: 0, y: 0, ...from[d] }, { x: 0, y: 0, duration: 0.34, ease: "power3.out", immediateRender: false }, t); });
    gsap.set("#s1", { zIndex: 0 }); tl.set("#s1", { zIndex: 9 }, 5);
    ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"].forEach((b, n) => { for (let i = 0; i < FILM * 4; i++) P.set($(b + "-bg"), { x: [0, 2, -1][(i + n) % 3], y: [0, -2, 1][(i + n) % 3], scale: 0.988 }, i / 4); });
    const turn = (s, o, ...list) => list.forEach(([t, r]) => P.set($(s), { rotation: r, transformOrigin: o }, t));
    const rm = (v) => String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, ",");
    const count = (s, t0, t1, v, step = 5) => { gsap.set($(s), { textContent: "0" }); for (let t = t0; t < t1; t += W12) P.set($(s), { textContent: rm(Math.round((v * (t - t0)) / (t1 - t0) / step) * step) }, t); P.set($(s), { textContent: rm(v) }, t1); };

    const NECK = "50% 96%", ARM = "50% 24px";

    // 1. hook: tug of war over one agreement
    rot({ h1a: -2, h1b: 1.6, spa1: -3 }); hang({ t1n: -62, t1m: 60 });
    [[0.17, -26], [0.34, 14], [0.5, -34], [0.67, 26], [0.84, -12], [1.0, 40], [1.17, 10], [1.34, 30], [1.5, 0]].forEach(([t, x], i) => { P.set("#tug", { x }, t).set("#spa1", { rotation: -3 + x / 5 }, t); turn("t1n", ARM, [t, -62 + x / 6]); turn("t1m", ARM, [t, 60 + x / 6]); });
    turn("d1-head", NECK, [0.17, -9], [0.34, 4], [0.5, -11], [0.67, 6], [0.84, -5], [1.0, 9], [1.17, 0]); turn("j1-head", NECK, [0.17, -5], [0.34, 7], [0.5, -8], [0.67, 10], [0.84, -3], [1.0, 12], [1.17, 0]);
    P.set("#tug", { x: 0 }, 2.3).set("#spa1", { rotation: -3 }, 2.3); turn("t1n", ARM, [2.3, -62]); turn("t1m", ARM, [2.3, 60]);
    tl.fromTo("#s1", { scale: 1 }, { scale: 1.05, duration: 1.7, ease: "none" }, 0).set("#s1", { scale: 1 }, 2.5);

    // 2. one home, two dates, one bigger bill
    hang({ "d2-al": 8, "d2-ar": -8, "j2-al": 8, "j2-ar": -8 }); gsap.set("#tw2", { y: 1300 }); P.to("#tw2", { y: 0, duration: 0.42, ease: "back.out(1.1)" }, 1.92); gsap.set("#win2", { opacity: 0 }); [3.2, 3.37, 3.54].forEach((t) => P.set("#win2", { opacity: 1 }, t).set("#win2", { opacity: 0 }, t + W12)); P.set("#win2", { opacity: 1 }, 3.7);
    slide("d2", 2.0, { x: -600 }, 0, 0.34); slide("j2", 2.14, { x: 600 }, 0, 0.34); slap("h2a", 2.72, -1.6); turn("d2-head", NECK, [2.42, 8], [2.6, 0], [3.2, 10], [4.3, 6]); turn("j2-head", NECK, [2.55, -8], [2.7, 0], [3.2, -10], [4.3, -6]);
    slap("sg2", 3.98, -2); slap("h2b", 4.12, 1.4); slide("pen2", 4.1, { x: 500, y: -500 }, 14, 0.17); draw("sig2", 4.28, 0.42); P.to("#pen2", { x: 232, duration: 0.42, ease: "none" }, 4.28); for (let k = 0; k < 5; k++) P.set("#pen2i", { y: k % 2 ? 0 : -26 }, 4.28 + k * W12); off("pen2", 4.72, { x: 900, y: -500 }, 0.17);
    slap("q2a", 5.12, -6); slap("q2b", 5.28, 6); turn("d2-head", NECK, [5.12, -8], [5.4, 0], [5.6, -10], [5.8, 4], [6.3, -6], [6.7, 0]); turn("j2-head", NECK, [5.28, 8], [5.5, 0], [5.6, 10], [5.8, -4], [6.3, 6], [6.7, 0]);
    off("h2b", 5.5, { x: -1000, rotation: -10 }, 0.17); slap("h2c", 5.66, -1.4); jolt("s2", 5.7, 18); punch("h2c-t", 6.86);
    for (let k = 0; k < 8; k++) { P.set("#q2a", { y: k % 2 ? 0 : -26 }, 5.7 + k * 0.17).set("#q2b", { y: k % 2 ? -26 : 0 }, 5.7 + k * 0.17); }
    [["d2-ar", -8, -120], ["j2-al", 8, 120]].forEach(([a, r0, r1]) => turn(a, ARM, [5.7, r1], [5.87, r1 * 0.85], [6.04, r1], [6.2, r1 * 0.85], [6.6, r0]));

    // 3. December: RM500 a stamp, 24 stamps
    hang({ "d3-al": 8, "d3-ar": -8 }); slap("h3a", 7.52, -1.6); slap("h3b", 7.62, 1.2); slap("n3", 8.36, -4); gsap.set("#rb3", { opacity: 0 }); P.set("#rb3", { opacity: 1 }, 7.56);
    for (let k = 0; k < 24; k++) { gsap.set("#a" + k, { opacity: 0 }); }
    let k3 = 0; for (let i = 0; k3 < 24; i++) { const n = i < 6 ? 1 : 2, t = 7.7 + i * W12; for (let j = 0; j < n; j++, k3++) P.set("#a" + ((3 - Math.floor(k3 / 6)) * 6 + (k3 % 6)), { opacity: 1, rotation: [-2, 1.5, -1, 2][k3 % 4], transformOrigin: "50% 50%" }, t);
      const c = (k3 - 1) % 6, r = 3 - Math.floor((k3 - 1) / 6); P.set("#rb3", { x: c * 119, y: r * 142 + (i % 2 ? -46 : 0), rotation: i % 2 ? 5 : -2 }, t); P.set("#h3n", { textContent: "RM" + rm(k3 * 500) }, t); if (i % 3 === 2) jolt("s3", t, 5); }
    off("rb3", 9.02, { x: 1000, y: 100 }, 0.17); punch("h3b-t", 8.94); jolt("s3", 8.96, 16); turn("d3-head", NECK, [7.8, 6], [8.0, -6], [8.2, 6], [8.4, -6], [8.6, 6], [8.94, -12], [9.1, 8], [9.27, -8], [9.44, 0]); P.set("#d3", { y: -20 }, 8.94).set("#d3", { y: 0 }, 9.2);

    // 4. January: the first RM500K goes, half the rest goes, three stamps stay
    hang({ "j4-al": 8, "j4-ar": -8 }); slap("h4a", 10.38, 1.4); slap("h4b", 11.3, -1.2); jolt("s4", 11.34, 16); turn("j4-al", ARM, [14.56, 150], [14.77, 158], [14.93, 146], [15.1, 158], [15.27, 146], [15.36, 60], [15.52, 8]); turn("j4-head", NECK, [10.6, -6], [10.9, 6], [11.3, -12], [11.46, 10], [11.63, -10], [11.8, 0], [12.9, -8], [14.1, 10], [14.27, -10], [14.44, 0], [15.3, 10], [15.47, 0]); P.set("#j4", { y: -24 }, 11.3).set("#j4", { y: 0 }, 11.6);
    slap("f4a", 12.92, -2); wob("rip4", 13.6, [0.6, -0.8, 1.2, -1.4], "0% 60%"); P.to("#rip4", { x: 260, y: -1900, rotation: 26, duration: 0.42, ease: "power2.in" }, 13.94); P.set("#rip4", { opacity: 0 }, 14.38); slap("f4b", 14.08, 2); jolt("s4", 14.12, 16);
    gsap.set("#sc4", { opacity: 0 }); gsap.set("#sc4c", { opacity: 0 }); P.set("#sc4", { opacity: 1, y: 420 }, 14.56).to("#sc4", { y: 10, duration: 0.34, ease: "none" }, 14.6); for (let k = 0; k < 9; k++) P.set("#sc4o", { opacity: k % 2 ? 0 : 1 }, 14.6 + k * W12).set("#sc4c", { opacity: k % 2 ? 1 : 0 }, 14.6 + k * W12); off("sc4", 15.34, { y: 900 }, 0.17);
    P.to("#cut4", { x: 170, y: 1100, rotation: 24, duration: 0.42, ease: "power2.in" }, 15.12).set("#cut4", { opacity: 0 }, 15.56); slap("f4c", 15.3, -2); [18, 19, 20].forEach((k) => { P.set("#b" + k, { y: -18 }, 15.34 + (k - 18) * W12).set("#b" + k, { y: 0 }, 15.5 + (k - 18) * W12); }); punch("h4b-t", 15.4);

    // 5. the catch
    slap("h5", 16.12, -2); gsap.set("#tr5s", { opacity: 0 }); slide("tr5", 15.96, { y: 500 }, -3, 0.25); gsap.set("#hd5", { y: 860 }); P.to("#hd5", { y: -80, duration: 0.42, ease: "none" }, 16.16); P.set("#tr5o", { opacity: 0 }, 16.72).set("#tr5s", { opacity: 1 }, 16.72).set("#hd5", { y: 200, rotation: 8, transformOrigin: "50% 100%" }, 16.72).set("#hd5", { y: 320, rotation: -5 }, 16.8).set("#hd5", { y: 260, rotation: 5 }, 16.88).set("#hd5", { y: 420, rotation: 0 }, 16.96);
    jolt("s5", 16.74, 26); [[0, -4, -70], [1, -1, -20], [2, -3, 0]].forEach(([k, r, y]) => P.set("#tr5", { rotation: r, y }, 16.72 + k * W12));

    // 6. who gets it
    hang({ "j6-al": 8, "j6-ar": -8 }); slap("h6", 17.5, -1.6); slide("cb6", 17.44, { y: 1500 }, 1, 0.34); [["r60", 18.18, 18.5], ["r61", 18.98, 19.6], ["r62", 20.22, 20.9]].forEach(([r, a, b], k) => { slap(r, a, 0); draw("tk6" + k, b, 0.17); turn("j6-head", NECK, [b, 10], [b + 0.17, -4], [b + 0.34, 0]); wob("cb6", b + 0.1, [0.2, 1.6, 1], "50% 0%"); });
    slide("d6", 17.62, { y: 900 }, 0, 0.34); slide("j6", 17.76, { y: 900 }, 0, 0.34); hang({ "d6-al": 8, "d6-ar": -8 }); [[18.2, 6], [19.1, 12], [19.6, 18], [20.2, 24]].forEach(([t, r]) => turn("d6-head", NECK, [t, r])); P.to("#d6", { x: -900, duration: 0.84, ease: "power1.in" }, 20.5); for (let k = 0; k < 6; k++) P.set("#d6", { y: k % 2 ? 0 : -12 }, 20.5 + k * 0.14); turn("j6-ar", ARM, [20.98, -140], [21.15, -120], [21.32, -140], [21.48, -120]); turn("j6-al", ARM, [20.98, 140], [21.15, 120], [21.32, 140], [21.48, 120]);

    // 7. the title
    slap("h7a", 21.92, -1.4); gsap.set("#tw7", { y: 1300 }); P.to("#tw7", { y: 0, duration: 0.42, ease: "back.out(1.1)" }, 21.6); slide("l7", 21.8, { x: 700 }, 0, 0.42); slap("tt7", 22.3, -4); slap("h7b", 23.02, 1.4); slap("u7", 23.5, -4);
    for (let k = 0; k < 6; k++) P.set("#l7", { x: [0, -14, -26, -26, -14, 0][k], y: k % 2 ? -10 : 0 }, 22.6 + k * 0.17); turn("l7-head", "50% 90%", [22.6, -6], [22.9, -14], [23.4, -9], [23.7, -16], [24.0, -12], [24.4, 6], [24.57, -4], [24.74, 0], [25.56, 10], [25.73, -4], [25.9, 0]);
    off("h7a", 24.16, { x: -1000, rotation: 8 }, 0.17); off("h7b", 24.24, { x: -1000, rotation: -8 }, 0.17); slap("h7c", 24.38, 1.2); slap("h7d", 24.84, -1.4); jolt("s7", 24.46, 14); [24.9, 25.24, 25.58].forEach((t) => punch("u7", t)); wob("tt7", 25.58, [-8, 0, -6, -4], "50% 50%");

    // 8. comment, title first, then the date
    rot({ "hand8-i": -8 }); slap("c8a", 26.34, -2); slap("c8b", 26.46, 1.5); jolt("s8", 26.5, 14); slap("c8n", 26.78, -2); slap("one8", 27.1, -4); slap("two8", 28.0, 4); jolt("s8", 28.04, 12); punch("tt8", 27.78);
    gsap.set("#hand8", { y: 900 }); P.to("#hand8", { y: 0, duration: 0.42, ease: "back.out(1.3)" }, 26.6); [27.1, 27.36, 28.5, 28.76].forEach((t) => P.set("#hand8", { y: -34 }, t).set("#hand8", { y: 0 }, t + W12));
