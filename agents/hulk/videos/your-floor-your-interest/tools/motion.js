    // Two clocks: the camera (tl) runs smooth at 30 fps, the paper cut-outs (P) hold 12 poses a second like stop-motion.
    const tl = gsap.timeline({ paused: true }), P = gsap.timeline({ paused: true });
    tl.to(P, { time: FILM, duration: FILM, ease: `steps(${Math.round(FILM * 12)})` }, 0);
    const $ = (s) => "#" + s, W = 1 / 12;
    const show = (s, ...w) => { gsap.set($(s), { opacity: w[0][0] === 0 ? 1 : 0 }); w.forEach(([a, b]) => { if (a > 0) tl.set($(s), { opacity: 1 }, a); if (b < 90) tl.set($(s), { opacity: 0 }, b); }); };
    const rot = (o) => Object.entries(o).forEach(([k, r]) => gsap.set($(k), { rotation: r, transformOrigin: "50% 50%" }));
    // a cut-out slapped onto the page: big, too small, home
    const slap = (s, t, r = 0, T = P) => { gsap.set($(s), { opacity: 0, rotation: r }); [[1.5, r - 6], [0.94, r + 2], [1.03, r - 1], [1, r]].forEach(([sc, ro], i) => T.set($(s), { opacity: 1, scale: sc, rotation: ro, transformOrigin: "50% 50%" }, t + i * W)); };
    const punch = (s, t) => [1.35, 0.94, 1.04, 1].forEach((k, i) => P.set($(s), { scale: k, transformOrigin: "50% 50%", display: "inline-block" }, t + i * W));
    const slide = (s, t, from, r = 0, d = 0.42) => { gsap.set($(s), { opacity: 0, rotation: r }); P.set($(s), { opacity: 1 }, t); P.fromTo($(s), { x: 0, y: 0, ...from }, { x: 0, y: 0, rotation: r, duration: d, ease: "back.out(1.5)", immediateRender: false }, t); };
    const off = (s, t, to, d = 0.25) => { P.to($(s), { ...to, duration: d, ease: "power2.in" }, t); P.set($(s), { opacity: 0 }, t + d); };
    const wob = (s, t, list, o = "50% 100%") => list.forEach((r, i) => P.set($(s), { rotation: r, transformOrigin: o }, t + i * W));
    const draw = (s, t, d) => { const n = document.querySelector($(s)), l = Math.ceil(n.getTotalLength()) + 4; gsap.set(n, { strokeDasharray: l, strokeDashoffset: l }); P.to(n, { strokeDashoffset: 0, duration: d, ease: "none" }, t); };
    const lit = (s, t, v = 0.85) => { P.set($(s), { opacity: v }, t).set($(s), { opacity: v * 0.4 }, t + W).set($(s), { opacity: v }, t + 2 * W); };
    const jolt = (s, t, a = 14) => [[-a, a * 0.6], [a * 0.7, -a * 0.5], [-a * 0.3, a * 0.2], [0, 0]].forEach(([x, y], i) => tl.set($(s), { x, y, scale: x || y ? 1.035 : 1, transformOrigin: "50% 50%" }, t + i / 15));
    const doors = (shut, open) => { tl.fromTo("#dl", { x: -580 }, { x: 0, duration: 0.17, ease: "power3.in", immediateRender: false }, shut).fromTo("#dr", { x: 580 }, { x: 0, duration: 0.17, ease: "power3.in", immediateRender: false }, shut).to("#dl", { x: -580, duration: 0.32, ease: "power2.inOut" }, open).to("#dr", { x: 580, duration: 0.32, ease: "power2.inOut" }, open); };
    gsap.set("#dl", { x: -580 }); gsap.set("#dr", { x: 580 });
    show("s1", [0, 1.9], [27.4, 99]); show("s2", [1.9, 7.14]); show("s3", [7.14, 17.36]); show("s6", [17.36, 24.62]); show("s7", [24.16, 27.4]);
    // the paper itself: grain changes 8 times a second, the ground sheet shifts by a hair
    [0, 1, 2].forEach((k) => gsap.set($("gn" + k), { opacity: k ? 0 : 0.75 }));
    for (let i = 0; i < FILM * 8; i++) [0, 1, 2].forEach((k) => tl.set($("gn" + k), { opacity: i % 3 === k ? 0.75 : 0 }, i / 8));
    ["bg1", "bg2", "bg3"].forEach((b, n) => { for (let i = 0; i < FILM * 4; i++) P.set($(b), { x: [0, 2, -1][(i + n) % 3], y: [0, -2, 1][(i + n) % 3] }, i / 4); });

    // 1. hook: which button?
    rot({ panel1: -1.5, k3: -4, k38: 3, h1a: -2, h1b: 1.2 });
    const HOME = { x: 66, y: 20, rotation: 0 }, AT3 = { x: -55, y: -40, rotation: -7 }, AT38 = { x: 236, y: -40, rotation: 5 };
    gsap.set("#hand1", { ...HOME, transformOrigin: "50% 80%" });
    P.to("#hand1", { ...AT3, duration: 0.25, ease: "power2.inOut" }, 0.12).to("#hand1", { y: -78, duration: 0.08 }, 0.4).set("#k3", { scale: 0.93, transformOrigin: "50% 50%" }, 0.46).set("#k3", { scale: 1 }, 0.66).to("#hand1", { y: -30, duration: 0.1 }, 0.62);
    lit("k3-lit", 0.46); P.set("#k3-lit", { opacity: 0 }, 1.0);
    P.to("#hand1", { ...AT38, duration: 0.3, ease: "power2.inOut" }, 0.76).to("#hand1", { y: -78, duration: 0.08 }, 1.08).set("#k38", { scale: 0.93, transformOrigin: "50% 50%" }, 1.14).set("#k38", { scale: 1 }, 1.36).to("#hand1", { y: -30, duration: 0.1 }, 1.3);
    lit("k38-lit", 1.14); P.set("#k38-lit", { opacity: 0 }, 1.9);
    [[-90, -330], [-30, -420], [20, -380], [110, -300], [-150, -250], [150, -400]].forEach(([x, y], k) => { gsap.set($("c1" + k), { opacity: 0 }); P.set($("c1" + k), { opacity: 1 }, 1.24 + (k % 3) * W); P.to($("c1" + k), { x, y, rotation: x, duration: 0.34, ease: "power2.out" }, 1.24 + (k % 3) * W); P.set($("c1" + k), { opacity: 0, x: 0, y: 0 }, 2.2); });
    P.set("#hand1", { ...HOME }, 2.3); tl.fromTo("#s1", { scale: 1 }, { scale: 1.05, duration: 1.7, ease: "none" }, 0); tl.set("#s1", { scale: 1 }, 2);
    doors(1.72, 1.98);

    // 2. same price, same loan, one pays more
    rot({ "a2-hl": 12, "a2-hr": -14, "b2-hl": 30, "b2-hr": -30, eq: -6, h2b: 1.4 });
    tl.fromTo("#s2", { scale: 1.07 }, { scale: 1, duration: 2.4, ease: "power2.out" }, 1.9);
    slap("h2a", 2.06, -1.6); slap("tap", 2.3, -4); slap("tbp", 2.42, 3); slap("h2b", 2.78, 1.4); slap("tal", 3.0, 3); slap("tbl", 3.12, -3); slap("eq", 3.34, -6);
    wob("a2", 2.3, [-1.5, 1.5, 0]); wob("b2", 2.42, [1.5, -1.5, 0]); wob("a2", 3.0, [1.5, -1, 0]); wob("b2", 3.12, [-1.5, 1, 0]);
    P.set("#a2-head", { rotation: 6, transformOrigin: "50% 100%" }, 3.8).set("#b2-head", { rotation: -6, transformOrigin: "50% 100%" }, 3.96);
    ["h2a", "h2b"].forEach((s, i) => off(s, 4.2 + i * W, { x: -900, rotation: -12 })); off("eq", 4.3, { y: -300, rotation: 40 });
    slap("h2c", 4.5, -2.5); slap("h2d", 5.18, 5); jolt("s2", 4.52, 18);
    P.set("#a2-head", { rotation: -5, y: -14 }, 4.55).set("#a2-head", { rotation: 0, y: 0 }, 4.8).set("#b2-head", { rotation: 5, y: -14 }, 4.6).set("#b2-head", { rotation: 0, y: 0 }, 4.85);
    slap("n2", 5.44, -3); slide("key2", 5.66, { y: -700, rotation: 60 }, 74);
    ["tap", "tal", "tbp", "tbl"].forEach((s, i) => off(s, 6.3 + (i % 2) * W, { y: 200, rotation: 20 }, 0.17)); slap("q3", 6.5, -8); slap("q38", 6.62, 8);
    for (let i = 0; i < 6; i++) { P.set("#a2-head", { rotation: i % 2 ? 7 : -3 }, 6.5 + i * W).set("#b2-head", { rotation: i % 2 ? -7 : 3 }, 6.5 + i * W); P.set("#a2-lit", { opacity: i % 2 ? 0.8 : 0 }, 6.5 + i * W).set("#b2-lit", { opacity: i % 2 ? 0 : 0.8 }, 6.5 + i * W); }
    doors(6.96, 7.24);

    // 3 to 5. the site. cam(x, y, s): where the foot of the tower sits in the frame, and how big
    const cam = (t, d, x, y, s, up, gy, e = "power3.inOut") => { tl.to("#w", { x, y, scale: s, duration: d, ease: e }, t).to("#gr", { y: gy, duration: d, ease: e }, t).to(["#up", "#s3o"], { y: (i) => (i ? up : up - 2600), duration: d, ease: e }, t).to("#cl", { y: up * 0.55, duration: d, ease: e }, t); };
    gsap.set("#w", { x: 494, y: 1640, scale: 0.8, transformOrigin: "0 0" }); gsap.set("#gr", { y: 1640 }); gsap.set("#up", { y: -2600 }); gsap.set("#hot", { opacity: 0 }); gsap.set("#s5o", { opacity: 0 });
    let top = 0; gsap.set("#crane", { x: 560, y: 60 });
    const build = (t, fin, sk) => { P.set("#sk", { clipPath: `inset(${1800 - sk * 180}px 0 0 0)` }, t); P.set("#crane", { y: -sk * 180 + 34 }, t).set("#crane", { y: -sk * 180 + 60 }, t + W); P.set("#fin", { clipPath: `inset(${1800 - fin * 180}px 0 0 0)` }, t + 2 * W); };
    rot({ bank: -2, h3: -1.4, h3b: 2, n3: -4, i3: -3, pinch: 0 });
    slap("h3", 7.5, -1.4); slap("h3b", 7.66, 2); gsap.set("#stack3", { y: 0 }); gsap.set("#loan", { opacity: 0 }); gsap.set("#coin3", { opacity: 0 });
    [[7.62, 170, 0, 1], [8.52, 350, 1, 2], [9.62, 545, 2, 3]].forEach(([t, h, f, s], i) => { // the bank's hand drops a coin, the pile grows, so does the tower
      P.set("#coin3", { opacity: 1, x: -230, y: 0, rotation: -20 }, t - 0.1).fromTo("#pinch", { x: -330, y: -60 }, { x: 0, y: 0, duration: 0.25, ease: "power2.out", immediateRender: false }, t - 0.1).to("#coin3", { x: 0, y: 160, rotation: 0, duration: 0.25, ease: "power2.out" }, t - 0.1);
      P.to("#coin3", { y: 1640 - h - 700 - 20, duration: 0.17, ease: "power2.in" }, t + 0.24).set("#coin3", { opacity: 0 }, t + 0.42).set("#stack3", { y: -h + 16, x: 4 }, t + 0.42).set("#stack3", { y: -h, x: 0 }, t + 0.5).to("#pinch", { x: -330, y: -60, duration: 0.25, ease: "power2.in" }, t + 0.42);
      build(t + 0.5, f, s); });
    gsap.set("#pinch", { x: -330 }); slap("i3", 9.0, -3); P.set("#loan", { opacity: 1 }, 9.24); slap("n3", 9.32, -4);
    // 4. up to where floor 38 will be
    cam(11.12, 0.42, 494, 4240, 0.8, 2600, 4240); tl.to(["#h3", "#h3b"], { y: 1700, duration: 0.42, ease: "power3.inOut" }, 11.12);
    rot({ "b4-hl": 30, "b4-hr": -30 });
    slap("w0", 11.5, -7); slap("w1", 11.62, 3); slap("w2", 11.74, -4); slap("w3", 11.9, 9); slap("f38", 12.1, -2);
    P.set("#b4-lit", { opacity: 0.8 }, 12.1); wob("b4", 11.6, [-3, -3, 3, 3, -2, -2, 2, 2, 0]); P.set("#b4-head", { rotation: 8, transformOrigin: "50% 100%" }, 12.3).set("#b4-head", { rotation: -8 }, 12.55).set("#b4-head", { rotation: 0 }, 12.8);
    // 5. back down: floor 3 is reached first, so it is billed first
    cam(12.82, 0.44, -420, 1330, 1, 0, 1330); tl.set("#s3o", { opacity: 0 }, 12.82); tl.set("#s5o", { opacity: 1 }, 13.1);
    rot({ h5: 1.2, u5: -3, "pk-l": 8, "pk-r": -8 }); gsap.set("#slot", { opacity: 0 });
    [0, 1, 2, 3].forEach((i) => P.set("#slot", { opacity: i % 2 ? 0 : 1 }, 13.2 + i * W)); P.set("#slot", { opacity: 1 }, 13.55); slap("u5", 13.24, -3); slap("h5", 14.0, 1.2);
    P.to("#crane", { y: -540 - 20, duration: 0.3 }, 14.2); build(14.62, 2, 4); P.set("#fin", { clipPath: "inset(1260px 0 0 0)" }, 15.1);
    P.set("#slot", { opacity: 0 }, 15.4); P.set("#hot", { opacity: 0.85 }, 15.5).set("#hot", { opacity: 0.2 }, 15.6).set("#hot", { opacity: 0.8 }, 15.7); off("u5", 15.3, { x: -700, rotation: -20 }, 0.17); jolt("s3", 15.52, 12);
    gsap.set("#peek", { y: 420 }); P.to("#peek", { y: 0, duration: 0.34, ease: "back.out(1.6)" }, 15.6); ["pk-l", "pk-r"].forEach((s, i) => { gsap.set($(s), { opacity: 0 }); P.set($(s), { opacity: 1 }, 15.85 + i * W); }); lit("pk-lit", 15.9);
    slide("bill", 15.95, { x: -330, y: 260, scale: 0.2, rotation: -80 }, 6, 0.34); P.to("#bill", { scale: 1, duration: 0.3 }, 15.95); slap("stamp", 16.42, -9); jolt("s3", 16.44, 16); wob("peek", 16.44, [-6, 6, -4, 4, 0]);

    // 6. pull back: the tower goes up while both receipts print, to scale
    tl.to("#s5o", { opacity: 0, duration: 0.08 }, 16.98); cam(16.98, 0.38, 397.7, 1500, 0.12222, 0, 1500, "power2.in");
    ["shL", "shR"].forEach((s, i) => tl.fromTo($(s), { x: i ? 640 : -640 }, { x: 0, duration: 0.3, ease: "power3.out", immediateRender: false }, 17.36)); gsap.set("#shL", { x: -640 }); gsap.set("#shR", { x: 640 });
    const TOP = 880, fl = 22, lvl = (t, n) => { const s = Math.min(n + 2, 40); P.set("#fin6", { clipPath: `inset(${TOP - n * fl}px 0 0 0)` }, t).set("#sk6", { clipPath: `inset(${TOP - s * fl}px 0 0 0)` }, t).set("#crane6", { y: -s * fl }, t); };
    gsap.set("#fin6", { clipPath: `inset(${TOP - 66}px 0 0 0)` }); gsap.set("#sk6", { clipPath: `inset(${TOP - 88}px 0 0 0)` }); gsap.set("#crane6", { y: -88 });
    for (let i = 0; i <= 37; i++) lvl(17.5 + (i * 2.8) / 37, 3 + i);
    P.set("#crane6", { opacity: 0 }, 21.0); lit("b6a", 17.5, 0.95); lit("b6b", 20.2, 0.95);
    rot({ hd3: -5, hd38: 5 }); gsap.set("#lead", { opacity: 1 }); draw("ld3", 17.66, 0.25); draw("ld38", 20.24, 0.25);
    slap("hd3", 17.5, -5); slap("hd38", 17.62, 5); lit("hd3-lit", 17.7, 0.7); lit("hd38-lit", 20.3, 0.7);
    const rm = (v) => "RM" + String(Math.round(v / 100) * 100).replace(/\B(?=(\d{3})+$)/g, ",");
    const print = (r, n, st, L, A, keys) => { gsap.set($(r), { y: -L - 20 }); gsap.set($(st), { y: 0 }); gsap.set($(n), { textContent: "RM0" }); const end = keys[keys.length - 1]; // keys: [time, share of the total printed]
      for (let t = keys[0][0]; t <= end[0] + 0.001; t += W) { const k = keys.findIndex((q, i) => i && t <= q[0] + 0.001), a = keys[k - 1], b = keys[k], s = Math.min(a[1] + ((t - a[0]) / (b[0] - a[0])) * (b[1] - a[1]), 1); P.set($(r), { y: -L * (1 - s) - (s < 0.02 ? 20 : 0) }, t).set($(n), { textContent: rm(A * s) }, t).set($(st), { y: -(A / 23100) * 430 * s }, t); }
      P.set($(r), { y: 0 }, end[0] + W).set($(n), { textContent: rm(A) }, end[0] + W); };
    slap("n3t", 17.6, -2); slap("n38t", 17.72, 2);
    print("r3", "n3t-t", "st6a", L3, A3, [[17.7, 0], [19.3, 1]]); print("r38", "n38t-t", "st6b", L38, A38, [[17.8, 0], [20.2, 0.35], [21.4, 1]]);
    punch("n3t-t", 19.42); wob("hd3", 19.42, [-14, 6, -9, -5], "50% 50%"); punch("n38t-t", 21.5); wob("hd38", 21.5, [14, -6, 9, 5], "50% 50%");
    draw("ring6", 21.66, 0.34); slap("d6", 21.9, -3); jolt("s6", 21.94, 16);
    // 7. but the price
    gsap.set("#tag6", { opacity: 0 }); P.set("#tag6", { opacity: 1 }, 22.7).fromTo("#tag6", { y: -800, rotation: -20 }, { y: 0, rotation: 6, duration: 0.42, ease: "back.out(1.4)", immediateRender: false }, 22.7); wob("tag6", 23.16, [10, 2, 8, 4, 6], "50% 0%");
    // 8. compare both, comment
    gsap.set("#s7", { y: 2000 }); tl.fromTo("#s7", { y: 2000 }, { y: 0, duration: 0.36, ease: "power3.inOut", immediateRender: false }, 24.16);
    slap("h7", 24.42, -2); slap("hd7a", 24.5, -6); slap("hd7b", 24.6, 6); P.set("#hd7a-lit", { opacity: 0.75 }, 24.6).set("#hd7b-lit", { opacity: 0.75 }, 24.7); slap("vs7", 24.74, -6);
    slap("c7a", 24.98, -2); slap("c7b", 25.14, 1.5); jolt("s7", 25.16, 14); slap("c7n", 25.4, -2);
    gsap.set("#hand7", { y: 900 }); P.to("#hand7", { y: 0, rotation: -14, duration: 0.42, ease: "back.out(1.3)" }, 25.3); [25.84, 26.1, 26.76].forEach((t) => P.set("#hand7", { y: -34 }, t).set("#hand7", { y: 0 }, t + W));
    doors(27.24, 27.5);
