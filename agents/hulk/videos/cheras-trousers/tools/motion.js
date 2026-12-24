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
    const IN = [["s2", 2.72, "r"], ["s3", 5.0, "b"], ["s4", 10.06, "t"], ["s5", 15.7, "r"], ["s6", 23.3, "l"], ["s7", 27.52, "r"], ["s1", 30.42, "b"]];
    IN.forEach(([s, t, d], n) => { const e = n < IN.length - 1 ? IN[n + 1][1] + 0.36 : 99;
      if (s === "s1") show(s, [0, 3.1], [t, 99]); else show(s, [t, e]);
      tl.fromTo($(s + "-in"), { x: 0, y: 0, ...from[d] }, { x: 0, y: 0, duration: 0.34, ease: "power3.out", immediateRender: false }, t); });
    gsap.set("#s1", { zIndex: 0 }); tl.set("#s1", { zIndex: 9 }, 4);
    ["s1", "s2", "s3", "s4", "s5", "s6", "s7"].forEach((b, n) => { for (let i = 0; i < FILM * 4; i++) P.set($(b + "-bg"), { x: [0, 2, -1][(i + n) % 3], y: [0, -2, 1][(i + n) % 3], scale: 0.988 }, i / 4); });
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

    const mouth = (p, ...list) => list.forEach(([t, k]) => at($(p + "-mo"), { scaleY: k, scaleX: 0.6 + 0.4 * k, transformOrigin: "50% 50%" }, t));
    const eyes = (p, ...list) => { look(p + "a", ...list); look(p + "b", ...list); };

    const swap = (l, t) => l.forEach((s) => P.set($(s), { opacity: 0 }, t));
    const say = (p, t0, t1, a = 0.5, b = 1.3) => { for (let t = t0, i = 0; t < t1; t += 2 * W12, i++) mouth(p, [t, i % 2 ? a : b]); mouth(p, [t1, 0.5]); };
    const blink = (p, ...ts) => ts.forEach((t) => ["a", "b"].forEach((e) => { P.set($(p + e + "-lid"), { scaleY: 2.4 }, t); P.set($(p + e + "-lid"), { scaleY: 0.4 }, t + 2 * W12); }));
    const drop = (s, t, y = 260, r = 0) => { gsap.set($(s), { opacity: 0 }); [[-y, -6], [0, 2], [-10, -1], [0, r]].forEach(([dy, ro], i) => P.set($(s), { opacity: 1, y: dy, rotation: ro, transformOrigin: "50% 50%" }, t + i * W12)); };

    const big = (s, t, r = 0, o = "50% 100%") => { gsap.set($(s), { opacity: 0 }); [[0.2, r - 8], [1.16, r + 5], [0.93, r - 3], [1.03, r + 1], [1, r]].forEach(([k, q], i) => P.set($(s), { opacity: 1, scale: k, rotation: q, transformOrigin: o }, t + i * W12)); };

    // the trousers: eight running poses, a standing one (8), one shows at a time. A run is one pose to every twelfth of a second
    const UP = [0, 14, -14, -52], pose8 = (p, k, t) => [0, 1, 2, 3, 4, 5, 6, 7, "s"].forEach((q) => { if (q !== "s" || document.querySelector("#" + p + "s")) at($(p + q), { opacity: q === k ? 1 : 0 }, t); });
    const run = (p, t0, t1, k0 = 0, X = () => 0, Y = () => 0, hold = 1) => { for (let i = 0, t = t0; t < t1 - 0.01; i++, t = t0 + i * hold * W12) { const k = (k0 + i) % 8; pose8(p, k, t); at($(p), { opacity: 1, x: X(i), y: UP[k % 4] + Y(i), rotation: [0, 2, 0, -2][k % 4] }, t); } };
    // whatever goes past behind him, in the same steps; it repeats every `span` px
    const roll = (s, t0, t1, v, span, n0 = 0) => { for (let i = 0, t = t0; t < t1 - 0.01; i++, t = t0 + i * W12) at($(s), { x: -((((i + n0) * v) % span) + span) % span }, t); };
    const dust = (p, t0, t1, k0 = 0) => { for (let i = 0, t = t0; t < t1 - 0.01; i++, t = t0 + i * W12) { const q = (k0 + i) % 4; at($(p), { opacity: [1, 0.95, 0.6, 0][q], scale: [0.55, 0.9, 1.15, 1.2][q], x: [90, 20, -60, -120][q], y: [0, -8, -26, -34][q] }, t); } at($(p), { opacity: 0 }, t1); };
    const dart = (s, t0, t1) => { for (let i = 0, t = t0; t < t1 - 0.01; i++, t = t0 + i * W12) at($(s), { opacity: 1, x: [0, -70, -140, 60][i % 4], y: [0, 24, -18, 10][i % 4] }, t); at($(s), { opacity: 0 }, t1); };
    // a word lands tile by tile
    const spell = (p, n, t, gap = 0.05) => { for (let k = 0; k < n; k++) { const r = [2, -2, 1.5, -2, 2, -1.5][k]; gsap.set("#" + p + k, { opacity: 0 }); [[1.8, r - 14], [0.9, r + 4], [1.04, r - 1], [1, r]].forEach(([c, q], i) => P.set("#" + p + k, { opacity: 1, scale: c, rotation: q, transformOrigin: "50% 50%" }, t + k * gap + i * W12)); } };
    const eye2 = (p, ...l) => l.forEach(([t, x, y, lid]) => ["a", "b"].forEach((e) => { at("#" + p + e + "-pu", { x, y }, t); at("#" + p + e + "-lid", { scaleY: lid, transformOrigin: "50% 0%" }, t); }));

    // 1. hook: 33 steps down a street at night. The step after the last frame of the film is the first one here
    const V = 44, SPAN = 392 * 4, N0 = 6, BACK = 408 / 12;  // the last six steps of the film lead back into step 0
    rot({ h1a: -2, h1b: 1.4 }); [0, 1, 2, 3, 4, 5].forEach((k) => gsap.set("#w1" + k, { rotation: [2, -2, 1.5, -2, 2, -1.5][k], transformOrigin: "50% 50%" }));
    const LEAP = { 15: -60, 16: -150, 17: -190, 18: -170, 19: -90 }, OUT = { 29: 90, 30: 300, 31: 640, 32: 1080 };
    run("tr1", 0, 33 / 12, 0, (i) => OUT[i] || [0, 14, 26, 14][i % 16 >> 2] || 0, (i) => LEAP[i] || 0); [15, 16, 17, 18, 19].forEach((i) => pose8("tr1", 0, i / 12));
    roll("st1", 0, 33 / 12, V, SPAN); roll("ln1", 0, 33 / 12, 80, 270); dust("pf1", 0, 1.25); dust("pf1", 20 / 12, 2.5); dart("sp1", 0, 2.6); eye2("ey1", [0, 0, 0, 0.6]);
    for (let i = 0; i < 33; i++) [0, 1, 2, 3, 4, 5].forEach((k) => { if (i) P.set("#w1" + k, { y: (i + k) % 4 === 3 ? -9 : 0 }, i * W12); });
    jolt("s1-in", 20 / 12, 22); punch("h1b-t", 2.42); jolt("s1-in", 2.42, 16); punch("h1a-t", 1.0);
    // ...and again: the same street, empty. Someone is awake in a doorway
    at("#tr1", { opacity: 0 }, 4); at("#sp1", { opacity: 0 }, 4); at("#pf1", { opacity: 0 }, 4); at("#st1", { x: -(SPAN - N0 * V) }, 4); at("#ln1", { x: -(270 * 2 - N0 * 80) }, 4); swap(["h1a", "h1b", "w10", "w11", "w12", "w13", "w14", "w15"], 4);
    slap("h1e", 30.72, -2); slap("h1f", 31.06, 1.4); swap(["h1e", "h1f"], 32.55); slap("h1g", 32.62, -2); jolt("s1-in", 32.66, 10); swap(["h1g"], BACK);
    eye2("ey1", [30.5, 0, 0, 0.9], [31.2, 9, 0, 0.6], [31.8, -9, 0, 0.6], [32.05, 9, 0, 0.6], [32.3, 9, 0, 0.2], [32.7, -9, 2, 0.1]); P.set(["#ey1a-lid", "#ey1b-lid"], { scaleY: 2.4 }, 31.5).set(["#ey1a-lid", "#ey1b-lid"], { scaleY: 0.6 }, 31.62); eye2("ey1", [33.4, -10, 0, 0]);
    [["n1a", 33.06, -8], ["n1b", 33.29, 4], ["n1c", 33.52, -6]].forEach(([s, t, r]) => slap(s, t, r)); swap(["n1a", "n1b", "n1c"], BACK);
    const INX = [-900, -520, -230, -70, 10, 14]; run("tr1", BACK, FILM - 0.02, 2, (i) => INX[i]); roll("st1", BACK, FILM - 0.02, V, SPAN, -N0); roll("ln1", BACK, FILM - 0.02, 80, 270, -N0); dust("pf1", 34.25, 34.6, 3); dart("sp1", 34.17, 34.6); jolt("s1-in", BACK + W12, 18);
    [0, 1, 2, 3, 4, 5].forEach((k) => { const r = [2, -2, 1.5, -2, 2, -1.5][k]; [[1.6, r - 10], [0.92, r + 3], [1.03, r], [1, r]].forEach(([c, q], i) => P.set("#w1" + k, { opacity: 1, y: 0, scale: c, rotation: q }, BACK + 0.01 + (k >> 1) * 0.03 + i * W12)); });
    [["h1a", -2], ["h1b", 1.4]].forEach(([s, r], n) => [[1.5, r - 6], [0.94, r + 2], [1.03, r - 1], [1, r]].forEach(([k, q], i) => P.set($(s), { opacity: 1, scale: k, rotation: q, transformOrigin: "50% 50%" }, BACK + 0.09 + n * 0.04 + i * W12)));

    // 2. the line-up
    const flash = (s, t) => { tl.set($(s), { opacity: 0.8 }, t).set($(s), { opacity: 0.35 }, t + 1 / 15).set($(s), { opacity: 0 }, t + 2 / 15); };
    pose8("tz2", "s", 0); drop("sa2", 3.04, 900, -1); drop("lo2", 3.2, 900, 1); drop("tz2", 3.38, 900, 0); [3.12, 3.28, 3.46].forEach((t, n) => jolt("s2-in", t, 10 + n * 4)); slap("h2a", 3.38, -2); slap("pa2", 3.72, -4); slap("pb2", 3.82, 3); slap("pc2", 3.92, -3);
    eye2("sa2", [0, 0, 0, 0.8], [3.7, 12, 0, 0.5], [4.1, -12, 0, 0.5], [4.5, 0, 0, 0]); eye2("lo2", [0, 0, 0, 0.8], [3.8, -12, 0, 0.6], [4.2, 12, 0, 0.6], [4.5, 0, 0, 0]); mouth("sa2", [0, 0.5], [4.5, 1.3]); mouth("lo2", [0, 0.4], [4.5, 1.2]);
    slap("h2b", 4.5, 1.4); jolt("s2-in", 4.56, 18); flash("fl2", 4.6); flash("fl2", 4.8); hop("tz2", 4.17, 1, 26);

    // 3. rice: one sound off
    slap("h3a", 5.26, -2); drop("sa3", 5.4, 1000, 0); jolt("s3-in", 5.6, 16); slap("h3b", 5.68, 1.4); slap("pa3", 5.95, 6); eye2("sa3", [0, 0, 0, 0.8], [5.7, 0, 0, 0.2], [6.6, -12, 6, 0.3], [7.0, 12, 6, 0.3], [7.5, 0, 0, 0.5], [8.6, 0, -10, 0.1], [9.36, 0, -12, 0], [9.75, -12, 0, 0.7]); mouth("sa3", [0, 0.5], [9.36, 1.3], [9.8, 0.4]); say("sa3", 8.6, 9.05);
    for (let n = 0; n < 13; n++) { const s = "#pd" + n, t = 6.58 + ((n * 5) % 13) * 0.055; gsap.set(s, { opacity: 0 }); [[0.1, 0.5], [0.6, 0.8], [1.15, 0.94], [0.96, 1.03], [1, 1]].forEach(([y, x], i) => P.set(s, { opacity: 1, scaleY: y, scaleX: x }, t + i * W12)); for (let i = 0; i < 9; i++) P.set(s, { rotation: [0, 3, 0, -3][(i + n) % 4] }, 7.8 + i * 0.25); }
    swap(["h3a", "h3b"], 7.48); slap("h3c", 7.54, -2); slap("h3d", 7.98, 1.4); spell("e3", 5, 8.58); jolt("s3-in", 8.66, 16); P.set("#sa3", { scaleY: 0.94, scaleX: 1.04 }, 8.75).set("#sa3", { scaleY: 1, scaleX: 1 }, 8.92);
    swap(["h3c", "h3d"], 9.18); slap("h3e", 9.24, -2); jolt("s3-in", 9.3, 20); draw("ri3p", 9.26, 0.25); slap("n3", 9.38, -3); wob("e30", 9.32, [-8, 10, -6, 4, 2], "50% 50%");

    // 4. a tree that will not move, and the word for its heart
    slap("h4a", 10.22, -2); slap("pb4", 10.6, 6); slap("h4b", 10.98, 1.4); jolt("s4-in", 11.04, 18); eye2("lg4", [0, -10, 8, 0.7], [11.0, 0, 0, 0.5], [11.7, 0, 0, 1.3], [12.0, -4, 12, 0.2]); mouth("lg4", [0, 0.4], [12.0, 1.3]);
    for (let i = 0; i < 22; i++) { const q = i % 6, k = q < 3 ? 1 : 0; P.set("#pw4", { rotation: k ? 3 : -1.5, y: k ? 26 : 0 }, 10.16 + i * W12); P.set("#lg4", { x: k ? (i % 2 ? 7 : -7) : 0, y: k ? 8 : 0, rotation: k ? 0.8 : 0 }, 10.16 + i * W12); P.set("#ro4", { x: k && i % 2 ? 4 : 0, y: k ? 8 : 0 }, 10.16 + i * W12); }
    swap(["ro4"], 12.0); jolt("s4-in", 12.0, 16); [0, 1, 2, 3, 4, 5, 6].forEach((n) => [[-30, -10], [-10, 34], [30, 62], [60, 78]].forEach(([y, r], i) => P.set("#mn4" + n, { y, rotation: n % 2 ? r : -r, x: (n % 2 ? 1 : -1) * i * 12 }, 12.0 + i * W12)));
    swap(["h4a", "h4b", "pb4"], 12.48); off("pw4", 12.4, { y: 1000 }, 0.2); off("lg4", 12.42, { y: -1500 }, 0.22); big("sl4", 12.56, 0, "50% 50%"); jolt("s4-in", 12.64, 22); slap("h4c", 12.62, -2); slap("h4d", 13.14, 1.4);
    [12.98, 13.5].forEach((t) => [1.14, 0.97, 1.05, 1].forEach((k, i) => P.set("#sl4h", { scale: k, transformOrigin: "50% 50%" }, t + i * W12))); for (let i = 0; i < 30; i++) P.set("#sl4i", { rotation: i * 0.7, transformOrigin: "50% 50%" }, 13.0 + i * W12);
    spell("e4", 5, 13.84); jolt("s4-in", 13.92, 16); swap(["h4c", "h4d"], 14.5); slap("h4e", 14.56, -2); slap("h4f", 14.86, 1.4); jolt("s4-in", 14.92, 20); draw("ri4p", 14.9, 0.3); slap("n4", 14.98, -3); wob("e40", 14.94, [-8, 10, -6, 4, 2], "50% 50%");

    // 5. Tok Perimbun: he stands, he kicks, he is gone, and then we run beside him and listen
    slap("h5a", 15.9, -2); pose8("tr5", "s", 0); gsap.set("#tr5", { opacity: 0 }); drop("tr5", 16.66, 1100, 0); jolt("s5-in", 16.84, 24); slap("h5b", 16.82, 1.4); slap("pc5", 17.1, 6); slap("h5c", 17.62, -1.4); at("#sp5", { opacity: 0 }, 0); at("#pf5", { opacity: 0 }, 0);
    [[17.5, 6, -4, 0], [17.67, 0, -26, -40], [17.92, 2, 0, 0], [18.08, 4, 22, -60], [18.33, "s", 0, 0]].forEach(([t, k, r, y]) => { pose8("tr5", k, t); P.set("#tr5", { rotation: r, y }, t); }); jolt("s5-in", 17.67, 12); jolt("s5-in", 18.08, 12);
    swap(["h5a", "h5b", "h5c", "pc5"], 18.76); run("tr5", 18.75, 19.17, 0, (i) => i * i * 70); run("tr5", 19.25, 19.59, 1, (i) => -1150 + i * 760); run("tr5", 19.67, 20.01, 2, (i) => -1150 + i * 760); slap("h5d", 19.42, -2); jolt("s5-in", 19.46, 16);
    [19.0, 19.42, 19.84].forEach((t) => [0, 1, 2, 3].forEach((n) => wob("t5" + n, t + n * 0.05, [10, 16, 8, -6, 3, 0], "50% 96%"))); [18.83, 19.25, 19.67].forEach((t) => dart("sp5", t, t + 0.33));
    const S5 = 20.25, E5 = 23.67; run("tr5", S5, E5, 0, (i) => [-1000, -520, -200, -50, 20][i] || [0, 14, 0, -10][i % 16 >> 2]); roll("tl5", S5 + 0.25, E5, 62, 1080); roll("ln5", S5 + 0.25, E5, 80, 270); dust("pf5", S5 + 0.42, E5, 1); dart("sp5", S5 + 0.25, E5);
    swap(["h5d"], 21.08); slap("h5e", 21.12, -2); spell("c5", 6, 21.64, 0.03); slap("h5f", 22.28, 1.4); spell("d5", 6, 22.74, 0.03); [[21.18, 10], [21.7, 16], [22.34, 14], [22.82, 28]].forEach(([t, a]) => jolt("s5-in", t, a));

    // 6. who did it? Only one of them says the whole name, and he knows it
    pose8("tz6", "s", 0); slap("h6a", 23.54, -2); slap("h6b", 24.36, 1.4); ["sa6", "lo6", "tz6"].forEach((s, n) => hop(s, 24.42 + n * 0.08, 1, 40)); jolt("s6-in", 24.42, 14); swap(["h6a", "h6b"], 25.42); slap("h6c", 25.52, -2); slap("h6d", 26.62, 1.4); jolt("s6-in", 26.9, 18);
    eye2("sa6", [0, 0, 0, 0.5], [23.6, 12, 0, 0.4], [24.36, 0, -12, 0.2], [25.5, 0, 0, 0.5], [26.4, 14, 0, 0.3], [26.95, 14, 0, 0]); eye2("lo6", [0, 0, 0, 0.5], [23.6, -12, 0, 0.4], [24.0, 12, 0, 0.4], [24.36, 0, -12, 0.2], [25.5, 0, 0, 0.5], [26.5, 14, 0, 0.3], [26.95, 14, 0, 0]);
    mouth("sa6", [0, 0.4], [24.36, 1.0], [25.4, 0.4], [26.95, 1.4]); mouth("lo6", [0, 0.4], [24.36, 1.0], [25.4, 0.4], [26.95, 1.3]); big("b61", 25.56, -3); big("b62", 25.76, 2); big("b63", 25.96, -2);
    [["b61", 26.84, -30], ["b62", 26.9, 26]].forEach(([s, t, r]) => P.to($(s), { y: 420, rotation: r, opacity: 0, duration: 0.3, ease: "power2.in" }, t)); [1.3, 1.12, 1.24, 1.18].forEach((k, i) => P.set("#b63", { scale: k, x: -46, transformOrigin: "50% 100%" }, 26.86 + i * W12));
    [[27.0, 2, 10], [27.09, 3, 40], [27.17, 6, 90], [27.25, 7, 230], [27.34, 0, 480], [27.42, 1, 760], [27.5, 2, 900]].forEach(([t, k, x]) => { pose8("tz6", k, t); P.set("#tz6", { x, y: UP[k % 4] }, t); });

    // 7. he got away, with a banner
    slap("h7a", 27.8, -2); punch("h7a-t", 28.1); const A7 = 27.58, B7 = 30.83, X7 = [-1300, -760, -330, -90, 24, -8, 0], G7 = (i) => (X7[i] === undefined ? [0, 6, 0, -6][i % 16 >> 2] : X7[i]);
    run("tr7", A7, B7, 0, G7); for (let i = 0; i < 39; i++) { P.set("#ba7", { x: G7(i), y: [0, -10, 0, 8][i % 4], rotation: [0, 1.2, 0, -1.2][(i + 1) % 4] }, A7 + i * W12); P.set("#rp7", { x: G7(i), y: [0, 6, -8, -22][i % 4] }, A7 + i * W12); }
    gsap.set(["#ba7", "#rp7", "#tr7"], { x: -1300 }); roll("tl7", A7, B7, 40, 690); roll("ln7", A7, B7, 80, 270); dust("pf7", A7 + 0.42, B7, 1); dart("sp7", A7 + 0.42, B7); at("#pf7", { opacity: 0 }, 0); at("#sp7", { opacity: 0 }, 0);
    spell("w7", 6, 28.44, 0.03); jolt("s7-in", 28.52, 18); slap("n7", 29.04, -1.4);
