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
    const IN = [["s2", 1.72, "r"], ["s3", 5.05, "b"], ["s4", 8.62, "r"], ["s5", 10.2, "t"], ["s6", 11.3, "r"], ["s7", 15.2, "b"], ["s8", 19.85, "r"], ["s9", 22.57, "l"], ["s10", 24.8, "t"], ["s1", 27.55, "r"]];
    IN.forEach(([s, t, d], n) => { const e = n < IN.length - 1 ? IN[n + 1][1] + 0.36 : 99;
      if (s === "s1") show(s, [0, 2.0], [t, 99]); else show(s, [t, e]);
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
    const jaw = (p, ...list) => list.forEach(([t, g, r = -g / 26]) => { at($(p + "-jaw"), { y: -g, rotation: r, transformOrigin: "92% 36%" }, t); at($(p + "-gap"), { y: -0.6 * g }, t); });
    const look = (p, ...list) => list.forEach(([t, x, y, lid = 1]) => { at($(p + "-pu"), { x, y }, t); at($(p + "-lid"), { scaleY: lid, transformOrigin: "50% 0%" }, t); });
    const purse = (p, ...list) => list.forEach(([t, open]) => { at($(p + "-ho"), { opacity: open ? 1 : 0 }, t); at($(p + "-hc"), { opacity: open ? 0 : 1 }, t); });
    const hop = (s, t, n, h = 60, d = 0.17) => { for (let i = 0; i < n; i++) P.set($(s), { y: -h }, t + i * 2 * d).set($(s), { y: 0 }, t + (i * 2 + 1) * d); };

    // flames, smoke and number candles are stacks of pictures; one of each stack shows at a time
    const pick = (p, keys, k, t) => keys.forEach((q) => at($(p + q), { opacity: q === k ? 1 : 0 }, t));
    const FK = ["0", "1", "2", "b"], burn = (p, t0, t1, n0 = 0) => { for (let t = t0, i = n0; t < t1; t += 2 * W12, i++) pick(p, FK, String(i % 3), t); };
    const wind = (p, t) => pick(p, FK, "b", t), snuff = (p, t) => pick(p, FK, "", t);
    const puff = (p, t0, t1, dx = 0) => { at($(p), { opacity: 0 }, 0); at($(p), { opacity: 1, x: 0, y: 0 }, t0); for (let t = t0, i = 0; t < t1; t += 2 * W12, i++) { pick(p, ["0", "1", "2"], String(i % 3), t); if (dx) at($(p), { x: dx * i, y: -Math.abs(dx) * 0.6 * i }, t + 0.001); } if (t1 < 90) at($(p), { opacity: 0 }, t1); };
    const D10 = [..."0123456789"], num = (p, v, t) => { const s = String(v).padStart(2, "0"); pick(p + "a", D10, s[0], t); pick(p + "b", D10, s[1], t); };
    const tick = (p, v0, v1, t0, t1) => { for (let t = t0; t < t1; t += W12) num(p, Math.round(v0 + ((v1 - v0) * (t - t0)) / (t1 - t0)), t); num(p, v1, t1); };
    const mouth = (p, ...list) => list.forEach(([t, blow]) => { at($(p + "-blow"), { opacity: blow ? 1 : 0 }, t); at($(p + "-shut"), { opacity: blow ? 0 : 1 }, t); });
    const eyes = (p, ...list) => { look(p + "a", ...list); look(p + "b", ...list); };

    // 1. hook: 20 of the 99 candles are out. The film comes back here at the end, so the first and last frames match
    rot({ h1a: -2, h1b: 1.4 }); const cake = (k, t) => ["0", "1", "2", "3"].forEach((q) => { at($("cb1" + q), { opacity: q === k ? 1 : 0 }, t); at($("cf1" + q), { opacity: q === k ? 1 : 0 }, t); });
    const first = (t) => { cake("0", t); eyes("t1", [t, -13, 6, 0.25]); ["#t1", "#t1-hat", "#sa1", "#sb1"].forEach((s) => at(s, { x: 0, y: 0, rotation: 0, transformOrigin: "50% 100%" }, t)); at("#t1-mo", { scaleX: 1, scaleY: 1, transformOrigin: "50% 50%" }, t); ["sa1", "sb1"].forEach((s, i) => pick(s, ["0", "1", "2"], String(i), t)); };
    const party = (t0, gust) => { [1, 2, 0].forEach((k, i) => cake(String(k), t0 + 0.17 * (i + 1))); for (let i = 1; i < 9; i++) if (t0 + i * 0.17 < FILM - 0.16) { pick("sa1", ["0", "1", "2"], String(i % 3), t0 + i * 0.17); pick("sb1", ["0", "1", "2"], String((i + 1) % 3), t0 + i * 0.17); }
      if (!gust) return; ["3", "3", "3", "1", "2", "0", "1"].forEach((k, i) => cake(k, t0 + 0.56 + i * 0.15)); };
    first(0); party(0, true); jolt("s1-in", 0.56, 12); [[0.17, 2, 0], [0.34, -2, 0], [0.56, 7, 8], [0.7, 9, 12], [0.86, 6, 8], [1.02, -4, -4], [1.18, 2, 0], [1.34, 0, 0]].forEach(([t, r, x]) => P.set("#t1", { rotation: r, x }, t)); [[0.56, -30, 12], [0.7, -74, 22], [0.86, -40, 14], [1.02, 6, -6], [1.18, 0, 0]].forEach(([t, y, r]) => P.set("#t1-hat", { y, rotation: r }, t));
    eyes("t1", [0.34, 13, 6, 0.25], [0.56, -16, 2, 0], [1.02, 0, 0, 0], [1.34, 14, 4, 0.3]); P.set("#t1-mo", { scaleX: 1.2, scaleY: 1.7 }, 0.56).set("#t1-mo", { scaleX: 1, scaleY: 1 }, 1.2); [0.56, 0.7, 0.86].forEach((t, i) => P.set("#sa1", { x: 26 * (i + 1) }, t).set("#sb1", { x: 30 * (i + 1) }, t)); P.set("#sa1", { x: 0 }, 1.02).set("#sb1", { x: 0 }, 1.02); punch("h1b-t", 0.72); first(2.4); party(27.6, false); cake("0", 28.25);
    tl.fromTo("#s1", { scale: 1 }, { scale: 1.05, duration: 1.72, ease: "none", transformOrigin: "34% 14%" }, 0).set("#s1", { scale: 1 }, 2.4);

    // 2. a brand-new home, and nobody in it
    gsap.set("#do2", { opacity: 0 }); ["e2a", "e2b", "e2c", "h2b"].forEach((s) => gsap.set($(s), { opacity: 0 })); slap("h2a", 2.0, -2); punch("h2a-t", 2.78); gsap.set("#hd2", { x: 700 }); P.to("#hd2", { x: 0, duration: 0.25, ease: "power2.out" }, 2.06);
    [2.4, 2.62, 2.84].forEach((t) => { P.set("#hd2", { x: 70 }, t - W12).set("#hd2", { x: -46 }, t).set("#dc2", { x: -7, rotation: -0.5 }, t).set("#hd2", { x: 20 }, t + W12).set("#dc2", { x: 0, rotation: 0 }, t + W12); jolt("s2-in", t, 8); }); P.to("#hd2", { x: 760, duration: 0.25, ease: "power2.in" }, 3.1);
    P.set("#dc2", { x: -5 }, 3.4).set("#dc2", { x: 4 }, 3.48).set("#dc2", { opacity: 0 }, 3.56).set("#do2", { opacity: 1 }, 3.56); jolt("s2-in", 3.58, 12); off("h2a", 3.38, { x: -1100, rotation: -10 }, 0.17); slap("h2b", 3.62, 1.4); punch("h2b-t", 4.44); slap("e2a", 3.8, -5); slap("e2b", 4.16, 3); slap("e2c", 4.5, -3); draw("cw2", 3.6, 0.5); wob("do2", 4.0, [0.4, -0.3, 0], "100% 100%");

    // 3. ninety-nine becomes seventy-nine
    num("n3", 99, 0); burn("n3fa", 5.05, 7.0); burn("n3fb", 5.05, 7.0, 1); slap("h3a", 5.4, -1.6); punch("h3a-t", 5.8); [["n3a", 5.12], ["n3b", 5.2], ["n3fa", 5.12], ["n3fb", 5.2]].forEach(([s, t]) => { P.set($(s), { y: -260 }, t).set($(s), { y: -60 }, t + W12).set($(s), { y: 0, scaleY: s.length > 3 ? 1 : 0.9, transformOrigin: "50% 100%" }, t + 2 * W12).set($(s), { scaleY: 1 }, t + 3 * W12); });
    [["n3a", -2], ["n3b", 2]].forEach(([s, r]) => [6.0, 6.25, 6.5, 6.75].forEach((t, i) => P.set($(s), { rotation: i % 2 ? 0 : r, transformOrigin: "50% 100%" }, t)));
    off("h3a", 6.86, { x: 1100, rotation: 8 }, 0.17); slap("h3b", 7.04, 1.2); jolt("s3-in", 7.08, 16); ["n3fa", "n3fb"].forEach((s) => wind(s, 7.05)); tick("n3", 99, 79, 7.12, 8.12); [7.12, 7.29, 7.46, 7.62, 7.79, 7.96].forEach((t, i) => ["n3a", "n3b"].forEach((s) => P.set($(s), { rotation: i % 2 ? 5 : 2, transformOrigin: "50% 100%" }, t))); ["n3a", "n3b"].forEach((s) => P.set($(s), { rotation: 0 }, 8.12)); burn("n3fa", 8.12, 9.0); burn("n3fb", 8.12, 9.0, 1); jolt("s3-in", 8.14, 14); punch("n3a", 8.16); punch("n3b", 8.16); punch("h3b-t", 8.2);

    // 4. the line-up: two of them point at the third
    slap("h4", 8.86, -1.8); [["p4a", 8.72], ["p4b", 8.82], ["p4c", 8.92]].forEach(([s, t]) => slide(s, t, { y: 1000 }, 0, 0.34)); purse("y4", [0, 0], [9.5, 1]); jaw("k4", [0, 0], [9.6, 36], [9.77, 0], [9.94, 30]); look("k4", [0, 0, 0, 0.7], [9.4, 14, 6, 0.2]); eyes("l4", [0, 0, 0, 0.6], [9.3, -14, 4, 0.5], [9.5, 0, 0, 0.2], [9.7, 14, -10, 0.3]); mouth("l4", [0, 0]); pose({ "y4-al": 8, "y4-ar": -8, "k4-al": 8, "k4-ar": -8, "l4-al": 8, "l4-ar": -8 });
    arm("y4-ar", [9.42, -60], [9.5, -96], [9.7, -90], [9.86, -97]); arm("k4-ar", [9.5, -60], [9.58, -100], [9.76, -92], [9.92, -100]); turn("l4-hat", "50% 100%", [0.01, 8], [9.42, 16], [9.58, 2], [9.76, 12], [9.92, 6]); turn("y4-head", NECK, [9.0, -5], [9.42, 9]); turn("k4-head", "50% 90%", [9.0, 5], [9.5, 8]); punch("h4-t", 9.5); jolt("s4-in", 9.58, 12);

    // 5. caught in the act
    mouth("l5", [0, 0], [10.72, 1]); eyes("l5", [0, 0, 0, 0.35], [10.4, -30, 8, 0.2], [10.72, -30, 10, 1.1], [11.1, 0, 0, 0]); burn("f5", 10.2, 10.7); wind("f5", 10.72); P.set("#f5", { scaleX: -1 }, 10.72).set("#f5", { scaleX: -1.2, scaleY: 0.7 }, 10.8); snuff("f5", 10.89); puff("sm5", 10.89, 99); slap("h5", 10.42, -2);
    [[10.4, 1.0, 0], [10.55, 1.06, 5], [10.72, 1.1, -5], [10.8, 1.04, -6], [10.89, 1.0, -4], [11.1, 1, 2], [11.26, 1, 0]].forEach(([t, s, r]) => P.set("#l5-head", { scale: s, rotation: r, transformOrigin: "50% 100%" }, t)); [["w5a", 10.72], ["w5b", 10.76], ["w5c", 10.8]].forEach(([s, t]) => draw(s, t, 0.2)); P.set("#ws5", { opacity: 0 }, 11.06); jolt("s5-in", 10.74, 20); turn("cn5", "50% 100%", [10.72, -5], [10.89, -3], [11.06, 0]); turn("l5-hat", "50% 100%", [10.2, 8], [10.72, 20], [10.89, 4], [11.1, 10]);

    // 6. the clock starts at the title, and 20 candles go before the keys arrive
    slap("wa6", 11.5, 0); slap("h6a", 11.72, -1.4); punch("h6a-t", 12.3); draw("ar6a", 12.36, 0.17); draw("ar6b", 12.53, 0.09); off("ar6", 14.2, { x: -400 }, 0.17); slide("tt6", 11.6, { y: 420 }, -2, 0.34); gsap.set("#st6", { opacity: 0 }); P.set("#rb6", { y: -900, opacity: 1 }, 0.01).to("#rb6", { y: -130, duration: 0.34, ease: "power2.out" }, 12.6).to("#rb6", { y: -190, duration: 0.17 }, 13.0).set("#rb6", { y: 84, scaleY: 0.92, transformOrigin: "50% 100%" }, 13.24).set("#rb6", { scaleY: 1 }, 13.32).set("#st6", { opacity: 1, rotation: -5 }, 13.3).to("#rb6", { y: -1000, duration: 0.34, ease: "power2.in" }, 13.42); jolt("s6-in", 13.24, 20); wob("tt6", 13.24, [-5, 0, -3, -2]);
    { const T0 = 13.4, T1 = 14.42; for (let i = 0; i < 20; i++) { const t = T0 + ((T1 - T0) * i) / 19, q = "c6" + i; gsap.set($(q + "s"), { opacity: 0 }); P.set($(q + "f"), { opacity: 0 }, t).set($(q + "s"), { opacity: 1 }, t).set($(q + "c"), { filter: "brightness(.58)" }, t).set($(q + "s"), { y: -14 }, t + 0.25); if (i % 2) P.set($(q + "s"), { opacity: 0 }, t + 0.8); }
      for (let i = 0; i < 9; i++) for (let j = 0; j < 20; j++) if (11.7 + i * 0.25 < T0) P.set($("c6" + j + "f"), { scaleX: (i + j) % 2 ? 1 : 0.8, rotation: (i + j) % 3 ? 5 : -5, transformOrigin: "50% 100%" }, 11.7 + i * 0.25);
      for (let t = T0 - 0.1, i = 0; t < T1 + 0.1; t += W12, i++) P.set("#wh6", { rotation: 30 * (i + 1) }, t); [13.4, 13.57, 13.74, 13.9, 14.07, 14.24].forEach((t, i) => P.set("#wa6", { rotation: i % 2 ? 5 : -5, transformOrigin: "50% 60%" }, t)); P.set("#wa6", { rotation: 0 }, 14.42); }
    gsap.set("#tw6i", { y: 440 }); P.to("#tw6i", { y: 0, duration: 0.85, ease: "none" }, 13.5); eyes("l6", [0, -20, -20, 0], [12.6, -26, -24, 0], [13.6, -10, -24, 0], [13.9, 8, -24, 0], [14.2, 24, -24, 0], [14.5, 28, -26, 0]); for (let i = 0; i < 6; i++) P.set("#l6-shut", { scale: i % 2 ? 1 : 1.35, transformOrigin: "50% 50%" }, 13.4 + i * 0.17);
    P.set("#ky6", { y: -900, opacity: 1 }, 0.01).to("#ky6", { y: 0, duration: 0.25, ease: "bounce.out" }, 14.2); off("h6a", 14.2, { x: -1100, rotation: 8 }, 0.17); slap("h6b", 14.42, 1.6); slap("h6y", 14.1, -2); draw("x6a", 14.5, 0.17); draw("x6b", 14.62, 0.17); jolt("s6-in", 14.56, 16);

    // 7. thirty-five more, one for every year of the loan
    num("n7", 79, 0); burn("n7fa", 15.2, 16.9); burn("n7fb", 15.2, 16.9, 1); slap("h7a", 15.56, -1.6); punch("h7a-t", 16.14); slap("h7y", 16.3, 2); pose({ "y7-al": 10, "y7-ar": -10 }); purse("y7", [0, 0]); gsap.set("#bd7", { opacity: 0 }); gsap.set("#cn7", { opacity: 0 }); slide("y7", 15.4, { y: 1000 }, 0, 0.34); arm("y7-ar", [15.9, -40], [16.1, -70], [16.4, -10]);
    { const T0 = 16.9, T1 = 18.5; ["n7fa", "n7fb"].forEach((s) => wind(s, T0)); for (let t = T0; t < T1; t += W12) { const y = Math.round((35 * (t - T0)) / (T1 - T0)); num("n7", 79 - y, t); P.set("#h7n", { textContent: "YEAR " + y }, t); } num("n7", 44, T1); P.set("#h7n", { textContent: "YEAR 35" }, T1);
      for (let i = 0; i < 10; i++) { const t = T0 + i * 0.16; P.set("#y7", { y: i % 2 ? 0 : -16 }, t); arm("y7-al", [t, i % 2 ? -14 : 22]); arm("y7-ar", [t, i % 2 ? 14 : -22]); ["n7a", "n7b"].forEach((s) => P.set($(s), { rotation: i % 2 ? 3 : 0, transformOrigin: "50% 100%" }, t)); } ["n7a", "n7b"].forEach((s) => P.set($(s), { rotation: 0 }, T1)); }
    [[17.45, 0.3], [17.62, 0.5], [17.8, 0.7], [18.0, 0.85], [18.2, 1]].forEach(([t, s]) => P.set("#bd7", { opacity: 1, scale: s }, t)); for (let i = 0; i < 10; i++) P.set("#bd7", { y: i % 2 ? 0 : -16 }, 16.9 + i * 0.16); P.set("#cn7", { opacity: 1, y: 300 }, 18.1).to("#cn7", { y: 0, duration: 0.25 }, 18.12); arm("y7-ar", [18.5, -22], [18.7, -22]); arm("y7-al", [18.5, 10]); P.set("#y7", { y: 0 }, 18.5).set("#bd7", { y: 0 }, 18.5);
    off("h7a", 18.36, { x: 1100, rotation: 8 }, 0.17); slap("h7b", 18.56, 1.4); jolt("s7-in", 18.6, 18); burn("n7fa", 18.5, 20.2); burn("n7fb", 18.5, 20.2, 1); punch("n7a", 18.62); punch("n7b", 18.62); purse("y7", [18.66, 1]); turn("y7-head", NECK, [15.9, 8], [16.4, 0], [18.66, 10], [18.84, 6], [19.3, 10]); punch("h7b-t", 19.42);

    // 8. the state has a say
    puff("sm8", 19.8, 99); slap("h8a", 20.16, -1.8); slap("h8b", 20.5, 1.6); punch("h8b-t", 20.88); burn("f8", 19.9, 23.0); ["#mt8", "#f8"].forEach((s) => { gsap.set(s, { x: 700, y: 60 }); P.to(s, { x: 40, y: 0, duration: 0.42, ease: "power2.out" }, 19.98).to(s, { x: -210, y: 62, duration: 0.75, ease: "none" }, 20.5).set(s, { x: -216, y: 50 }, 21.33).set(s, { x: -150, y: 40 }, 21.6).set(s, { x: -60, y: 0 }, 21.68).set(s, { x: -30, y: -10 }, 21.77); [21.95, 22.1, 22.26, 22.42].forEach((t, i) => P.set(s, { x: i % 2 ? -34 : -22, y: -8 }, t)); });
    gsap.set("#hs8", { x: 170, y: -760 }); P.to("#hs8", { y: 330, duration: 0.2, ease: "power3.in" }, 21.42); jolt("s8-in", 21.6, 22); [[21.95, 5], [22.12, -4], [22.28, 5], [22.45, -3], [22.6, 2]].forEach(([t, r]) => P.set("#hs8", { rotation: r, transformOrigin: "50% 20%" }, t)); off("h8a", 21.34, { x: -1100, rotation: -8 }, 0.17); off("h8b", 21.38, { x: -1100, rotation: 8 }, 0.17); slap("h8c", 21.56, -1.8); slap("h8d", 21.86, 1.4); punch("h8d-t", 22.14);

    // 9. three say yes, one says no
    slap("h9a", 22.66, -1.4); [[0, 22.86], [1, 23.0], [2, 23.14], [3, 23.62]].forEach(([n, t]) => { gsap.set($("d9" + n + "o"), { opacity: 0 }); gsap.set($("d9" + n + "q"), { y: 430 }); P.set($("d9" + n + "o"), { opacity: 1 }, t).set($("d9" + n + "c"), { opacity: 0 }, t).to($("d9" + n + "q"), { y: 0, duration: 0.2, ease: "back.out(1.6)" }, t + 0.06); if (n < 3) [0, 1, 2].forEach((i) => P.set($("d9" + n + "q"), { rotation: i % 2 ? -5 : 5, transformOrigin: "50% 90%" }, t + 0.34 + i * 0.17)); });
    off("h9a", 23.6, { x: -1100, rotation: 8 }, 0.17); slap("h9b", 23.84, 1.2); jolt("s9-in", 23.86, 22); [23.86, 23.98, 24.1, 24.22, 24.34, 24.5, 24.62, 24.74].forEach((t, i) => P.set("#d93q", { rotation: i % 2 ? -9 : 9, transformOrigin: "50% 90%" }, t)); [0, 1, 2].forEach((n) => P.to($("d9" + n + "q"), { y: 150, rotation: 14, duration: 0.25 }, 23.98));

    // 10. comment
    slap("c10a", 25.02, -2); slap("c10b", 25.14, 1.4); jolt("s10-in", 25.18, 14); slap("c10n", 25.6, -1.6); slide("dt10", 24.9, { y: 1300 }, -2, 0.42); gsap.set("#mg10", { x: 700, y: 300 }); P.to("#mg10", { x: 60, y: 60, duration: 0.42, ease: "power2.out" }, 25.4).to("#mg10", { x: -60, y: -20, duration: 0.42 }, 25.9).to("#mg10", { x: -170, y: 48, duration: 0.34 }, 26.35); [26.73, 26.9, 27.07, 27.24].forEach((t, i) => P.set("#mg10", { scale: i % 2 ? 1 : 1.07, rotation: i % 2 ? 0 : -3, transformOrigin: "50% 30%" }, t));
    slide("lp10", 25.3, { y: 500 }, 0, 0.34); mouth("l10", [0, 0]); eyes("l10", [0, -20, -16, 0.4], [25.4, 14, -22, 0], [26., 4, -24, 0], [26.4, -14, -24, 0], [26.9, 0, 0, 0.9], [27.07, 0, 0, 2.3], [27.24, 0, 0, 0.4]); turn("l10-hat", "50% 100%", [25.3, 8], [25.8, 14], [26.3, 6], [26.8, 12]); punch("c10b-t", 26.08); punch("c10b-t", 26.8);