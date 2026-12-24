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
    const lit = (s, t, v = 0.85) => { P.set($(s), { opacity: v }, t).set($(s), { opacity: v * 0.4 }, t + W12).set($(s), { opacity: v }, t + 2 * W12); };
    const jolt = (s, t, a = 14) => [[-a, a * 0.6], [a * 0.7, -a * 0.5], [-a * 0.3, a * 0.2], [0, 0]].forEach(([x, y], i) => tl.set($(s), { x, y, scale: x || y ? 1.035 : 1, transformOrigin: "50% 50%" }, t + i / 15));
    // the paper itself: grain changes 8 times a second, the ground sheet shifts by a hair
    [0, 1, 2].forEach((k) => gsap.set($("gn" + k), { opacity: k ? 0 : 0.75 }));
    for (let i = 0; i < FILM * 8; i++) [0, 1, 2].forEach((k) => tl.set($("gn" + k), { opacity: i % 3 === k ? 0.75 : 0 }, i / 8));
    // each scene is a torn sheet that slides over the last one: [scene, starts moving, side it comes from]
    const from = { r: { x: 1240 }, l: { x: -1240 }, t: { y: -2080 }, b: { y: 2080 } };
    const IN = [["s2", 1.74, "r"], ["s3", 4.72, "r"], ["s4", 9.06, "b"], ["s5", 11.5, "r"], ["s6", 14.28, "t"], ["s7", 16.6, "b"], ["s8", 18.02, "r"], ["s9", 23.84, "t"], ["s1", 26.74, "r"]];
    IN.forEach(([s, t, d], n) => { const e = n < IN.length - 1 ? IN[n + 1][1] + 0.36 : 99;
      if (s === "s1") show(s, [0, 2.12], [t, 99]); else show(s, [t, e]);
      tl.fromTo($(s + "-in"), { x: 0, y: 0, ...from[d] }, { x: 0, y: 0, duration: 0.34, ease: "power3.out", immediateRender: false }, t); });
    gsap.set("#s1", { zIndex: 0 }); tl.set("#s1", { zIndex: 9 }, 5);
    ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9"].forEach((b, n) => { for (let i = 0; i < FILM * 4; i++) P.set($(b + "-bg"), { x: [0, 2, -1][(i + n) % 3], y: [0, -2, 1][(i + n) % 3], scale: 0.988 }, i / 4); });
    const turn = (s, o, ...list) => list.forEach(([t, r]) => P.set($(s), { rotation: r, transformOrigin: o }, t));
    const rm = (v) => String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, ",");
    const count = (s, t0, t1, v, step = 5) => { gsap.set($(s), { textContent: "0" }); for (let t = t0; t < t1; t += W12) P.set($(s), { textContent: rm(Math.round((v * (t - t0)) / (t1 - t0) / step) * step) }, t); P.set($(s), { textContent: rm(v) }, t1); };

    // 1. hook: a home that is far too small
    rot({ h1a: -2, h1b: 1.6, y1home: 2 }); gsap.set("#bl1", { clipPath: "inset(0px 702px 0px 374px)" });
    const NECK = "50% 84%";
    [[0, 3], [0.17, -2], [0.34, 4], [0.5, -3], [0.67, 5], [0.84, -1], [1.0, 3], [1.17, 2]].forEach(([t, r]) => P.set("#y1home", { rotation: r, transformOrigin: "50% 60%" }, 0.12 + t));
    [[0, -14], [0.17, 0], [0.34, -20], [0.5, 0], [0.67, -14], [0.84, 0]].forEach(([t, y]) => P.set("#you1", { y }, 0.12 + t));
    turn("y1h", NECK, [0.2, -5], [0.45, 5], [0.7, -6], [0.95, 4], [1.2, -8], [1.34, 0]);
    turn("y1a", "50% 0%", [0.2, 24], [0.45, 4], [0.7, 26], [0.95, 0]); turn("y1b", "50% 0%", [0.2, -4], [0.45, -26], [0.7, -2], [0.95, -20]);
    P.to("#bl1", { clipPath: "inset(0px 702px 0px 0px)", duration: 0.25, ease: "power3.out" }, 1.32); jolt("s1", 1.36, 14);
    P.set("#bl1", { clipPath: "inset(0px 702px 0px 374px)" }, 2.3); P.set("#y1home", { rotation: 2 }, 2.3).set("#you1", { y: 0 }, 2.3); turn("y1h", NECK, [2.3, 0]); turn("y1a", "50% 0%", [2.3, 0]); turn("y1b", "50% 0%", [2.3, 0]);
    tl.fromTo("#s1", { scale: 1 }, { scale: 1.05, duration: 1.7, ease: "none" }, 0).set("#s1", { scale: 1 }, 2.5);

    // 2. six places
    rot({ h2a: -1.6, h2b: 1.4, h2c: 1.4, map: -1 }); slap("h2a", 1.98, -1.6); slap("h2b", 2.74, 1.4);
    for (let k = 0; k < 6; k++) { const t = 2.72 + k * 0.1; gsap.set($("pn" + k), { opacity: 0 }); P.set($("pn" + k), { opacity: 1 }, t).fromTo($("pn" + k), { y: -520 }, { y: 0, duration: 0.17, ease: "power2.in", immediateRender: false }, t); slap("pl" + k, t + 0.17, [-2, 2, -1.5, 2, -2, 1.5][k]);
      wob("pn" + k, 3.8 + k * 0.085, [-14, 12, -8, 6, 0]); P.set($("pl" + k), { opacity: 0.25 }, 3.86 + ((k * 5) % 6) * 0.13).set($("pl" + k), { opacity: 1 }, 3.99 + ((k * 5) % 6) * 0.13); }
    off("h2b", 3.72, { x: -900, rotation: -10 }, 0.17); slap("h2c", 3.88, 1.4); jolt("s2", 4.42, 14); wob("h2c", 4.42, [5, -2, 3, 1.4], "50% 50%");
    tl.fromTo("#map", { scale: 0.96 }, { scale: 1.03, duration: 3, ease: "none", transformOrigin: "50% 60%" }, 1.8);

    // 3 to 5, and the winner: the buyer walks backwards, the tape runs out, the floor opens behind it
    const measure = (s, r, t, d, body, head) => { const w = W[r], full = 10.6 * 69, start = 16; gsap.set($(s + "r"), { clipPath: "inset(0% 100% 0% 0%)" }); gsap.set($(s + "b"), { clipPath: `inset(-4px ${full - start}px -4px 0px)` }); [body, head].forEach((q) => gsap.set($(q), { x: start - w }));
      P.to([$(body), $(head)], { x: 0, duration: d, ease: "power2.inOut" }, t).to($(s + "b"), { clipPath: `inset(-4px ${full - w}px -4px 0px)`, duration: d, ease: "power2.inOut" }, t).to($(s + "r"), { clipPath: "inset(0% 0% 0% 0%)", duration: d, ease: "power2.inOut" }, t);
      for (let k = 0; k < d * 6; k++) P.set($(body), { y: k % 2 ? 0 : -12 }, t + k / 6); P.set($(body), { y: 0 }, t + d); turn(head, "50% 90%", [t, -7], [t + d * 0.5, -4], [t + d, 5], [t + d + 0.17, 0]); };
    const nod = (h, t) => turn(h, "50% 90%", [t, 6], [t + 0.17, -4], [t + 0.34, 0]);
    // KLCC
    slap("s3n", 5.02, -1.6); gsap.set("#s3k", { y: 1300 }); P.to("#s3k", { y: 0, duration: 0.42, ease: "back.out(1.2)" }, 5.3); measure("s3", "r1", 6.36, 0.6, "s3y", "s3h2");
    slap("s3q", 7.3, 1.4); count("s3q-n", 7.42, 8.17, 425); punch("s3q-t", 8.17); nod("s3h2", 8.17); wob("s3r", 8.17, [-1, 1, 0], "0% 100%");
    // Bangsar
    slap("s4n", 9.32, 1.4); slide("s4k", 9.42, { x: 500, rotation: 40 }, 6); measure("s4", "r2", 9.96, 0.5, "s4y", "s4h2"); slap("s4q", 10.62, -1.6); count("s4q-n", 10.72, 11.17, 580); punch("s4q-t", 11.17); nod("s4h2", 11.17); wob("s4r", 11.17, [-1, 1, 0], "0% 100%");
    // Bukit Jalil
    slap("s5n", 11.78, -1.4); slide("s5k", 11.98, { y: -700 }, 4); measure("s5", "r3", 12.32, 0.5, "s5y", "s5h2"); slide("s5p", 12.68, { x: -520 }, 0, 0.34); turn("s5p-head", "50% 95%", [13.0, -8], [13.17, 6], [13.34, 0]);
    slap("s5q", 13.36, 1.4); count("s5q-n", 13.46, 13.92, 850); punch("s5q-t", 13.92); nod("s5h2", 13.92); wob("s5r", 13.92, [-1, 1, 0], "0% 100%");
    // 6. Mont Kiara: the budget bounces off
    slap("h6a", 14.6, -1.6); gsap.set("#tw6", { y: 1300 }); P.to("#tw6", { y: 0, duration: 0.42, ease: "power2.out" }, 14.6); gsap.set("#o6", { opacity: 0 }); [0, 1, 2, 3].forEach((i) => P.set("#o6", { opacity: i % 2 ? 0 : 1 }, 14.75 + i * W12)); P.set("#o6", { opacity: 1 }, 15.1);
    slap("t6", 14.72, -8); P.to("#t6", { x: 330, y: -80, rotation: 14, duration: 0.25, ease: "power2.in" }, 15.02).to("#t6", { x: 150, y: 80, rotation: -60, duration: 0.17, ease: "power1.out" }, 15.28).to("#t6", { x: 190, y: 800, rotation: -190, duration: 0.42, ease: "power1.in" }, 15.46); wob("tw6", 15.27, [1.6, -1.2, 0.6, 0]);
    slap("h6b", 15.54, 1.6); jolt("s6", 15.58, 18); slap("n6", 15.84, -5); turn("you6-head", "50% 90%", [14.9, 8], [15.27, -6], [15.6, 0], [15.75, 12], [15.92, -12], [16.08, 12], [16.25, -12], [16.42, 0]);
    turn("you6-hl", "60% 0%", [15.62, 70]); turn("you6-hr", "40% 0%", [15.62, -70]); P.set("#you6", { y: -16 }, 15.62).set("#you6", { y: 0 }, 15.92);
    // 7. who is number one?
    ["o0", "o1", "o2", "o3"].forEach((o, k) => slap(o, [16.92, 17.04, 17.4, 17.56][k], [-6, 4, -3, 9][k])); turn("you7-head", "50% 50%", [16.7, 0], [16.84, 45], [16.92, 90]); gsap.set("#bl7", { clipPath: "inset(-4px 1311px -4px 0px)" }); P.to("#bl7", { clipPath: "inset(-4px 0px -4px 0px)", duration: 0.92, ease: "power1.in" }, 16.95);
    for (let k = 0; k < 10; k++) P.set("#you7", { x: k % 2 ? 5 : -5 }, 17 + k * W12); jolt("s7", 17.42, 12);

    // 8. a tie, and the biggest floor covers the others
    measure("s8", "r4", 20.62, 0.7, "s8y", "s8h2"); ["s8o0", "s8o1", "s8o2"].forEach((o, k) => { gsap.set($(o), { opacity: 0 }); P.set($(o), { opacity: 1 }, 20.62); P.set(`#${o} .lb`, { opacity: 0 }, 22.5); });
    slap("h8t", 18.64, -4); jolt("s8", 18.68, 18); slap("h8a", 19.28, -2); gsap.set("#tr8", { x: 700, y: -330 }); P.to("#tr8", { x: 0, y: 0, duration: 0.84, ease: "power2.out" }, 19.2);
    gsap.set("#hl1", { y: 760 }); gsap.set("#hl2", { y: 640 }); P.to("#hl1", { y: 0, duration: 0.42, ease: "back.out(1.2)" }, 19.94).to("#hl2", { y: 0, duration: 0.42, ease: "back.out(1.2)" }, 20.06); slap("h8b", 19.94, 1.6); off("h8t", 20.42, { x: 1100, rotation: 20 }, 0.17);
    slap("s8q", 20.8, -1.4); count("s8q-n", 20.92, 21.42, 1050); punch("s8q-t", 21.42); nod("s8h2", 21.42); wob("s8r", 21.42, [-1, 1, 0], "0% 100%"); jolt("s8", 21.44, 14);
    [22.56, 22.73, 22.9].forEach((t, k) => slap("bd" + k, t, 0)); slide("s8p", 22.56, { x: -520 }, 0, 0.34); slide("s8c", 23.14, { y: 700 }, 0, 0.34); [0, 1, 2, 3].forEach((k) => P.set("#s8c", { y: k % 2 ? 0 : -40 }, 23.5 + k * W12)); turn("s8p-head", "50% 95%", [22.9, -8], [23.07, 6], [23.24, -4], [23.4, 0]); turn("s8c-head", "50% 50%", [23.5, 40], [23.58, 80], [23.67, 120], [23.75, 160]);
    // 9. compare, comment
    rot({ m1: -2, m4: 1.5, "hand9-i": -8 }); slap("h9", 24.08, -1.6); slap("m1", 24.22, -2); slap("m4", 24.32, 1.5); slap("m1t", 24.4, -3); slap("m4t", 24.5, 3); slap("c9a", 24.62, -2); slap("c9b", 24.74, 1.5); jolt("s9", 24.76, 14); slap("c9n", 24.98, -2);
    gsap.set("#hand9", { y: 900 }); P.to("#hand9", { y: 0, duration: 0.42, ease: "back.out(1.3)" }, 24.9); [25.5, 25.76, 26.4].forEach((t) => P.set("#hand9", { y: -34 }, t).set("#hand9", { y: 0 }, t + W12));
