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
    const IN = [["s2", 3.55, "t"], ["s3", 5.2, "r"], ["s4", 9.85, "l"], ["s5", 14.9, "r"], ["s6", 17.9, "b"], ["s7", 20.25, "r"], ["s8", 24.5, "t"], ["s9", 27.6, "r"], ["s1", 30.1, "b"]];
    IN.forEach(([s, t, d], n) => { const e = n < IN.length - 1 ? IN[n + 1][1] + 0.36 : 99;
      if (s === "s1") show(s, [0, 3.92], [t, 99]); else show(s, [t, e]);
      tl.fromTo($(s + "-in"), { x: 0, y: 0, ...from[d] }, { x: 0, y: 0, duration: 0.34, ease: "power3.out", immediateRender: false }, t); });
    gsap.set(IN.map(([s]) => "#" + s), { zIndex: 1 }); gsap.set("#s1", { zIndex: 0 }); tl.set("#s1", { zIndex: 9 }, 5);
    ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9"].forEach((b, n) => { for (let i = 0; i < FILM * 4; i++) P.set($(b + "-bg"), { x: [0, 2, -1][(i + n) % 3], y: [0, -2, 1][(i + n) % 3], scale: 0.988 }, i / 4); });
    const turn = (s, o, ...list) => list.forEach(([t, r]) => P.set($(s), { rotation: r, transformOrigin: o }, t));
    const rm = (v) => String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, ",");
    const count = (s, t0, t1, v, step = 5) => { gsap.set($(s), { textContent: "0" }); for (let t = t0; t < t1; t += W12) P.set($(s), { textContent: rm(Math.round((v * (t - t0)) / (t1 - t0) / step) * step) }, t); P.set($(s), { textContent: rm(v) }, t1); };

    const NECK = "50% 96%";
  
    const at = (s, o, t) => (t <= 0 ? gsap.set(s, o) : P.set(s, o, t));  // a pose at 0 is the starting pose, so frame 0 has it
    const look = (p, ...list) => list.forEach(([t, x, y, lid = 1]) => { at($(p + "-pu"), { x, y }, t); at($(p + "-lid"), { scaleY: lid, transformOrigin: "50% 0%" }, t); });
    const hop = (s, t, n, h = 60, d = 0.17) => { for (let i = 0; i < n; i++) P.set($(s), { y: -h }, t + i * 2 * d).set($(s), { y: 0 }, t + (i * 2 + 1) * d); };

    const pick = (p, keys, k, t) => keys.forEach((q) => at($(p + q), { opacity: q === k ? 1 : 0 }, t));
    const mouth = (p, ...list) => list.forEach(([t, k]) => at($(p + "-mo"), { scaleY: k, scaleX: 0.6 + 0.4 * k, transformOrigin: "50% 50%" }, t));
    const eyes = (p, ...list) => { look(p + "a", ...list); look(p + "b", ...list); };

    const swap = (l, t) => l.forEach((s) => P.set($(s), { opacity: 0 }, t));
    const say = (p, t0, t1, a = 0.5, b = 1.3) => { for (let t = t0, i = 0; t < t1; t += 2 * W12, i++) mouth(p, [t, i % 2 ? a : b]); mouth(p, [t1, 0.5]); };
    const blink = (p, ...ts) => ts.forEach((t) => ["a", "b"].forEach((e) => { P.set($(p + e + "-lid"), { scaleY: 2.4 }, t); P.set($(p + e + "-lid"), { scaleY: 0.4 }, t + 2 * W12); }));
    const drop = (s, t, y = 260, r = 0) => { gsap.set($(s), { opacity: 0 }); [[-y, -6], [0, 2], [-10, -1], [0, r]].forEach(([dy, ro], i) => P.set($(s), { opacity: 1, y: dy, rotation: ro, transformOrigin: "50% 50%" }, t + i * W12)); };

    const big = (s, t, r = 0, o = "50% 100%") => { gsap.set($(s), { opacity: 0 }); [[0.2, r - 8], [1.16, r + 5], [0.93, r - 3], [1.03, r + 1], [1, r]].forEach(([k, q], i) => P.set($(s), { opacity: 1, scale: k, rotation: q, transformOrigin: o }, t + i * W12)); };

    // paper dolls: arms turn at the shoulder; the hat is the bucket's lid
    const arm = (s, ...list) => list.forEach(([t, r]) => at($(s), { rotation: r }, t));
    const lid = (p, L) => [[-3, 25], [-2, 55], [1, 60], [3, 22], [4, 0]].forEach(([k, r]) => at($(p + "-hat"), { rotation: r }, L + k * W12));
    // a drop swells for half a second, falls h in a third of one, and lands at L
    const drip = (p, L, h) => { for (let i = 0; i < 6; i++) at($(p), { opacity: 1, y: 0, scale: 0.25 + 0.15 * i, transformOrigin: "50% 0%" }, L + (i - 10) * W12); [0, .07, .26, .58].forEach((q, i) => at($(p), { opacity: 1, scale: 1, y: q * h, transformOrigin: "50% 0%" }, L + (i - 4) * W12)); at($(p), { opacity: 0 }, L); };
    const splat = (p, t, w = 1) => { for (let n = 0; n < 6; n++) { const s = $(p + n), vx = (-250 + n * 100) * w, vy = -330 - (n % 3) * 90; if (t < 1) gsap.set(s, { opacity: 0 }); for (let i = 0; i < 5; i++) at(s, { opacity: i < 4 ? 1 : 0, x: vx * i * .13, y: (vy * i + 95 * i * i) * .16 * w, rotation: n < 3 ? 30 : -30 }, t + i * W12); } };

    // 1. hook: every drop lands in the detective's head. The first and last frames match
    rot({ h1a: -1.6, h1b: 1.2 }); pose1();
    function pose1() { gsap.set("#d1-al", { rotation: 12 }); gsap.set("#d1-ar", { rotation: -14 }); }
    const land = (L, k = 1) => { drip("dr10", L, 290); splat("sp1", L); lid("d1k", L); [[0, 26, 3], [1, -8, -2], [2, 0, 0]].forEach(([i, y, r]) => at("#d1k", { y, rotation: r }, L + i * W12)); };
    [2 * W12, 1.0, 1.84, 2.68, 3.52].forEach((L) => land(L)); eyes("d1k", [0, 0, -20, 0.1], [0.34, 0, 6, 0.8], [0.6, 0, -20, 0.1], [1.0, 0, 0, 0], [1.34, 0, -20, 0.1], [2.1, 16, -14, 0.3], [2.84, 0, 0, 0], [3.1, 0, -20, 0.1]); mouth("d1k", [0, 0.5], [0.17, 1.6], [0.34, 0.4], [1.0, 1.8], [1.25, 0.5], [1.84, 1.5], [2.1, 0.4], [2.68, 1.7], [2.95, 0.6]);
    arm("d1-ar", [1.76, -60], [1.84, -110], [1.92, -170], [2.0, -158], [2.5, -164], [2.84, -158], [3.2, -164]); arm("d1-al", [1.76, 20], [2.84, 60], [2.92, 96], [3.0, 88], [3.34, 96]);
    swap(["h1a", "h1b"], 1.76); punch("h1b-t", 0.92); jolt("s1-in", 1.0, 12); slap("h1c", 1.84, -1.6); slap("h1d", 2.76, 1.2); jolt("s1-in", 2.84, 20); wob("st1", 1.0, [2, -2, 0], "50% 0%");
    tl.fromTo("#s1", { scale: 1, transformOrigin: "44% 14%" }, { scale: 1.05, duration: 3.55, ease: "none" }, 0).set("#s1", { scale: 1 }, 5);
    swap(["h1c", "h1d", "st1"], 5); arm("d1-ar", [5, -14]); arm("d1-al", [5, 12]); eyes("d1k", [5, 0, 0, 0.4]); mouth("d1k", [5, 0.4]);
    slap("h1e", 30.5, -1.6); slap("h1f", 31.06, 1.2); jolt("s1-in", 31.1, 12); blink("d1k", 30.75); eyes("d1k", [31.0, 14, 0, 0.3], [31.5, 0, -20, 0.1], [32.2, 0, -20, 0]); arm("d1-ar", [30.6, -22], [30.7, -30], [30.8, -26], [31.5, -18], [31.6, -14]);
    [0.15, 0.4, 0.62, 0.84, 1.05, 1].forEach((k, i) => P.set("#st1", { opacity: 1, scale: k, transformOrigin: "50% 0%" }, 31.5 + i * W12)); mouth("d1k", [31.6, 1.4], [32.0, 0.8], [32.6, 0.5]);
    swap(["h1e", "h1f"], 32.14); [["h1a", -1.6], ["h1b", 1.2]].forEach(([s, r], n) => [[1.5, r - 6], [0.94, r + 2], [1.03, r - 1], [1, r]].forEach(([k, q], i) => P.set($(s), { opacity: 1, scale: k, rotation: q, transformOrigin: "50% 50%" }, 32.2 + n * 0.09 + i * W12)));
    land(FILM + 2 * W12); eyes("d1k", [32.6, 0, -20, 0.1]);

    // 2. up one floor
    slap("h2a", 3.82, -1.6); eyes("d2", [0, 0, 0, 0.3], [4.1, -14, 14, 0.2], [4.35, 14, 14, 0.2], [4.6, 0, 20, 0], [4.95, 0, 0, 0]); mouth("d2", [0, 0.5], [4.27, 1.7], [4.9, 0.6]); hop("d2", 4.27, 1, 50, 0.11); jolt("s2-in", 4.49, 18); wob("d2", 4.5, [2, -2, 1, 0]);
    gsap.set("#hn2", { y: 700, opacity: 0 }); P.set("#hn2", { opacity: 1 }, 4.0); P.to("#hn2", { y: 0, duration: 0.34, ease: "back.out(1.3)" }, 4.0); [4.35, 4.75].forEach((t) => P.set("#hn2", { y: -50 }, t).set("#hn2", { y: 0 }, t + 2 * W12)); [0, 1, 2].forEach((n) => { gsap.set("#sw2" + n, { opacity: 0 }); for (let i = 0; i < 9; i++) P.set("#sw2" + n, { opacity: i < 8 ? 1 : 0, y: i * i * 3, x: n === 1 ? i * 3 : -i * 2 }, 4.3 + n * 0.16 + i * W12); });

    // 3. the line-up
    slap("h3a", 5.44, -1.4); drop("sl3", 5.66, 500, -2); jolt("s3-in", 5.8, 14); eyes("d3", [0, 0, 0, 0.6], [5.9, -12, 0, 0.3], [6.2, 12, 0, 0.3], [6.44, 0, 0, 0], [7.9, 0, -10, 0.1], [8.3, 12, -4, 0.2], [9.3, 12, 14, 0.1]); mouth("d3", [0, 0.5], [6.44, 1.8], [7.0, 0.7], [8.3, 0.5], [9.3, 1.2]); blink("d3", 7.3);
    gsap.set("#sm3", { opacity: 0 }); slap("sm3", 6.42, -7); jolt("s3-in", 6.46, 28); wob("d3", 6.5, [-4, 3, -2, 0]); swap(["h3a"], 7.92); slap("h3b", 8.0, -1.6); slap("h3c", 8.72, 1.2); jolt("s3-in", 8.76, 16); P.to("#sm3", { y: 1300, rotation: 24, duration: 0.42, ease: "power2.in" }, 8.8); hop("d3", 9.0, 2, 40, 0.11);
    gsap.set("#pk3", { x: 520 }); [420, 300, 160, 40, 0].forEach((x, i) => P.set("#pk3", { x, y: i % 2 ? -10 : 0 }, 7.0 + i * 2 * W12)); eyes("p3", [0, -12, 0, 0.6], [8.0, 0, -12, 0.1], [9.0, -12, -4, 0.2], [9.35, 0, 0, 0]); mouth("p3", [0, 0.8]); for (let i = 0; i < 6; i++) P.set("#p3-mo", { scale: i % 2 ? 1.3 : 0.8 }, 8.1 + i * 2 * W12); [9.35, 9.5].forEach((t, i) => P.set("#pk3", { x: i ? 180 : 60 }, t));

    // 4. behind the wallpaper: the shared pipe
    slap("h4a", 10.12, -1.6); slap("h4b", 11.0, 1.2); jolt("s4-in", 11.04, 16); eyes("w4", [0, 0, 0, 2.4], [10.36, 0, 0, 0.9], [10.5, -16, 0, 0.3], [10.74, 16, 0, 0.3], [11.04, 0, 0, 0], [11.3, 0, 14, 0]); [10.36, 10.74, 11.04].forEach((t, n) => [[1.03, n % 2 ? 1.4 : -1.4], [0.99, 0.5], [1, 0]].forEach(([k, r], i) => P.set("#pp4", { scale: k, rotation: r }, t + i * W12))); swap(["h4a", "h4b"], 11.78); [[0, 0], [1, -3], [2, 2]].forEach(([i, r]) => P.set("#pp4", { rotation: r }, 11.3 + i * W12)); [[8, 0], [22, 60], [46, 220], [74, 560], [100, 1100]].forEach(([r, y], i) => P.set("#pp4", { rotation: r, y }, 11.6 + i * W12)); P.set("#pp4", { opacity: 0 }, 12.02); jolt("s4-in", 11.68, 20);
    eyes("p4", [0, 0, 0, 2.4], [11.84, 0, 0, 0], [12.3, -16, 0, 0.1], [12.7, 16, 0, 0.1], [13.2, 0, 0, 0.2], [13.6, 14, 12, 0.1], [14.4, 0, 0, 0.6]); mouth("p4", [0, 0.6], [11.84, 1.9], [12.4, 0.7], [13.5, 1.6], [14.3, 0.4]); slap("h4c", 12.06, -1.6); jolt("s4-in", 12.1, 18); wob("p4", 11.86, [-3, 2, -1, 0], "30% 20%"); wob("p4", 12.75, [1.6, -1.2, 0], "30% 20%");
    gsap.set(["#dr40", "#dr41"], { opacity: 0 }); [12.5, 13.34].forEach((L) => { drip("dr40", L, 440); splat("sp4", L, 0.8); }); [0, 1, 2, 3, 4, 5].forEach((n) => gsap.set("#sp4" + n, { opacity: 0 })); gsap.set("#pu4", { scaleX: 0.25, scaleY: 0.5, transformOrigin: "50% 50%" }); [[12.5, 0.6], [13.34, 1]].forEach(([t, k]) => P.set("#pu4", { scaleX: k * 1.1, scaleY: k }, t).set("#pu4", { scaleX: k }, t + W12));
    swap(["h4c"], 13.2); slap("h4d", 13.28, -1.4); jolt("s4-in", 13.32, 14); gsap.set("#hn4", { x: 420 }); P.to("#hn4", { x: 0, duration: 0.25, ease: "power2.out" }, 13.4); [0, 1, 2].forEach((n) => { gsap.set("#tp4" + n, { opacity: 0 }); const t = 13.7 + n * 0.2; [[1.4, 8], [0.95, -3], [1, [-3, 2, -2][n]]].forEach(([k, r], i) => P.set("#tp4" + n, { opacity: 1, scale: k, rotation: r, transformOrigin: "50% 50%" }, t + i * W12)); P.set("#hn4", { x: 0, y: -30 + n * 46 }, t).set("#hn4", { x: 60 }, t + W12); }); P.to("#hn4", { x: 420, duration: 0.25, ease: "power2.in" }, 14.36); wob("p4", 14.3, [2, -1.4, 0], "30% 20%");

    // 5. put the broom down, pick a pen up
    slap("h5a", 15.16, -1.6); eyes("d5", [0, 0, 0, 0.8], [15.34, 0, 10, 0], [16.1, -8, 10, 0.9]); mouth("d5", [0, 0.4], [15.34, 1.6], [15.7, 0.8]); gsap.set("#br5", { y: 200 }); [15.32, 15.6, 15.88].forEach((t, j) => { P.set("#br5", { y: 110, rotation: 1 }, t - W12).set("#br5", { y: 26, rotation: -1 }, t).set("#br5", { y: 70, rotation: 0 }, t + W12); jolt("s5-in", t, 18); hop("d5", t, 1, 30, 0.09); [0, 1].forEach((k) => { const s = "#ch5" + (j * 2 + k); gsap.set(s, { opacity: 0 }); for (let i = 0; i < 6; i++) P.set(s, { opacity: i < 5 ? 1 : 0, x: (k ? 90 : -90) * i * .5, y: 30 * i * i, rotation: 60 * i }, t + i * W12); }); });
    ["a", "b", "c", "d"].forEach((k, i) => draw("x5" + k, 15.98 + (k === "b" || k === "d" ? 0.09 : 0), 0.09)); jolt("s5-in", 16.12, 22); swap(["h5a"], 16.46); slap("h5b", 16.54, -1.6);
    gsap.set("#lt5", { y: 1500 }); P.to("#lt5", { y: 0, duration: 0.34, ease: "power3.out" }, 16.4); wob("lt5", 16.75, [2, -1.4, 0.6]); [["lt5a", 16.62], ["lt5b", 16.86], ["lt5d", 17.1], ["lt5e", 17.44]].forEach(([s, t]) => { gsap.set($(s), { clipPath: "inset(-20% 100% -20% 0%)" }); [70, 40, 15, -5].forEach((k, i) => P.set($(s), { clipPath: `inset(-20% ${k}% -20% 0%)` }, t + i * W12)); });
    gsap.set("#hn5", { x: 300, y: 1100 }); swap(["br5", "x5"], 16.72); [[16.62, -300, -330], [16.86, -340, -210], [17.1, -300, 130], [17.44, -360, 300]].forEach(([t, x, y]) => [0, 1, 2].forEach((i) => P.set("#hn5", { x: x + i * 130, y: y + (i % 2) * 26 }, t + i * W12))); P.set("#hn5", { x: -40, y: 420 }, 17.7);

    // 6. seven days
    slap("h6a", 18.14, -1.4); jolt("s6-in", 18.18, 14); wob("cl6", 18.24, [2, -1.4, 0.6, 0], "50% 0%"); [1, 2, 3, 4, 5, 6].forEach((n) => { const t = 18.3 + n * 0.12, d = n % 2 ? 1 : -1; [[-14, 0, 0], [-40, 60, -90], [-70, 260, -60], [-110, 620, 200], [-150, 1000, 700]].forEach(([r, x, y], i) => P.set("#pg6" + n, { rotation: r * -d, x: x * d, y }, t + i * W12)); P.set("#pg6" + n, { opacity: 0 }, t + 5 * W12); }); [[1.1, -2], [0.97, 1], [1, 0]].forEach(([k, r], i) => P.set("#cl6", { scale: k, rotation: r }, 19.16 + i * W12)); jolt("s6-in", 19.16, 16);
    gsap.set("#mv6", { y: 760 }); [560, 300, 60, -20, 0].forEach((y, i) => P.set("#mv6", { y }, 19.0 + i * W12)); arm("d6-al", [0, 14]); arm("d6-ar", [0, -20], [19.2, -80], [19.3, -130], [19.4, -150], [19.5, -140], [19.75, -150], [19.9, -140]); eyes("d6k", [0, 0, -16, 0.2], [19.4, 10, -16, 0.1], [19.75, 0, 0, 0]); mouth("d6k", [0, 0.6], [19.7, 1.5]); [19.4, 19.75].forEach((t) => wob("d6k", t, [-5, 4, 0], "52% 96%"));

    // 7. on paper
    slap("h7a", 20.52, -1.6); jolt("s7-in", 20.56, 14); wob("ct7", 20.7, [1.6, -1, 0.5, 0]); ["tk7ap", "tk7bp"].forEach((s, n) => draw(s, [22.16, 23.4][n], 0.17)); [["n7a", 22.3], ["n7b", 23.55]].forEach(([s, t]) => { gsap.set($(s), { clipPath: "inset(-20% 100% -20% 0%)" }); [70, 40, 15, -5].forEach((k, i) => P.set($(s), { clipPath: `inset(-20% ${k}% -20% 0%)` }, t + i * W12)); }); gsap.set("#sm7", { opacity: 0 }); slap("sm7", 23.98, -8); jolt("s7-in", 24.02, 22);

    // 8. photos, and a bucket
    slap("h8a", 25.0, -1.6); gsap.set("#ph8", { y: 1200 }); P.to("#ph8", { y: 0, duration: 0.42, ease: "back.out(1.2)" }, 24.72); gsap.set("#fs8", { opacity: 0 }); [25.42, 25.88].forEach((t) => { [0.92, 0.6, 0.3, 0].forEach((o, i) => tl.set("#fs8", { opacity: o }, t + i / 15)); P.set("#ph8", { rotation: -4 }, t).set("#ph8", { rotation: 0 }, t + 2 * W12); P.set("#ps8d", { y: 0 }, t).set("#ps8d", { y: 120 }, t + 0.25); });
    gsap.set(["#dr80", "#dr81"], { opacity: 0 }); [0, 1, 2, 3, 4, 5].forEach((n) => gsap.set("#sp8" + n, { opacity: 0 })); P.to("#ph8", { y: 1300, duration: 0.25, ease: "power2.in" }, 26.2); swap(["h8a"], 26.32); slap("h8b", 26.44, -1.6); drop("bk8", 26.42, 900); jolt("s8-in", 26.58, 18); eyes("k8", [0, 0, 0, 0.6], [26.7, -18, 4, 0.3], [26.86, 18, 4, 0.3], [27.02, 0, -20, 0], [27.3, 0, 0, 0]); mouth("k8", [0, 0.4], [27.02, 1.4], [27.3, 0.3]); drip("dr80", 27.24, 520); splat("sp8", 27.24); wob("bk8", 27.24, [3, -2, 0]);

    // 9. follow
    slap("h9a", 27.78, -1.6); wob("cd9", 27.86, [1.6, -1, 0.5, 0]); gsap.set("#bf9", { opacity: 0 }); gsap.set("#hn9", { y: 900 }); P.to("#hn9", { y: 0, duration: 0.34, ease: "back.out(1.2)" }, 28.0); P.set("#hn9", { y: -90 }, 28.6).set("#hn9", { y: 0 }, 28.85); P.set("#bf9", { opacity: 1 }, 28.62); [[0.92, 0], [1.08, -1], [0.98, 1], [1, 0]].forEach(([k, r], i) => P.set("#bt9", { scale: k, rotation: r }, 28.6 + i * W12)); jolt("s9-in", 28.62, 16);
    arm("d9-al", [0, 14]); arm("d9-ar", [0, -20], ...[28.7, 28.9, 29.1, 29.3, 29.5, 29.7].map((t, i) => [t, i % 2 ? -174 : -154])); eyes("d9k", [0, 12, -12, 0.2], [28.7, 0, 0, 0.2]); blink("d9k", 29.3); say("d9k", 27.8, 29.9); lid("d9k", 28.95); gsap.set("#mv9", { y: 700 }); [480, 200, -30, 0].forEach((y, i) => P.set("#mv9", { y }, 27.8 + i * W12));
