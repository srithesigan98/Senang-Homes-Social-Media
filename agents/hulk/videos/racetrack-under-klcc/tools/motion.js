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
    const IN = [["s2", 2.87, "r"], ["s3", 5.72, "b"], ["s4", 12.95, "r"], ["s5", 16.7, "l"], ["s6", 19.78, "b"], ["s7", 24.55, "r"], ["s8", 27.0, "t"], ["s9", 29.5, "r"], ["s1", 32.5, "b"]];
    IN.forEach(([s, t, d], n) => { const e = n < IN.length - 1 ? IN[n + 1][1] + 0.36 : 99;
      if (s === "s1") show(s, [0, 3.25], [t, 99]); else show(s, [t, e]);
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

    // Muybridge's ten photos of one stride, fifteen a second. Every horse runs off the film's own clock, so the last frame meets the first
    const EX = [.005, -.02, -.013, -.013, 0, 0, .005, .024, .052, .067], EY = [.01, .015, -.02, 0, 0, -.012, 0, 0, -.002, -.015];
    const gallop = (p, t0, t1, ph = 0, rate = 15) => { const w = parseFloat(document.querySelector($(p)).style.width); let was = -1;
      for (let i = Math.round(t0 * rate); i < t1 * rate; i++) { const n = (i + ph) % 10, q = i / rate; if (was < 0) for (let k = 0; k < 10; k++) at($(p + k), { opacity: k === n ? 1 : 0 }, q); else { at($(p + was), { opacity: 0 }, q); at($(p + n), { opacity: 1 }, q); } at($(p + "e-eye"), { x: EX[n] * w, y: EY[n] * w * .771 }, q); was = n; } };
    // rail posts run past: laps is how many gaps go by in the whole film, a round number for the loop
    const posts = (s, gap, laps, t0, t1) => { for (let i = Math.round(t0 * 15); i < t1 * 15; i++) at($(s + "p"), { x: -(((i / 15) * laps * gap / FILM) % gap) }, i / 15); };
    const go = (s, t, d, a, b, ease = "none") => P.fromTo($(s), a, { ...b, duration: d, ease, immediateRender: false }, t);

    // 1. hook: a hand has picked up the Twin Towers, and there is a race under them. The first and last frames match
    rot({ h1a: -1.2, h1b: 0.8, h1b2: -1 });
    const lift = (...l) => l.forEach(([t, y, r]) => at("#ld1", { y, rotation: r }, t));
    gallop("a1", 0, 3.25); gallop("b1", 0, 3.25, 4); gallop("a1", 34.9, FILM); gallop("b1", 34.9, FILM, 4); posts("k1r", 240, 135, 0, 3.25); posts("k1r", 240, 135, 34.9, FILM); posts("f1", 300, 132, 0, 3.25); posts("f1", 300, 132, 34.9, FILM); at("#gr1", { y: 760 }, 0);
    lift([0, -150, -8], [0.17, -156, -9], [0.34, -148, -7], [0.59, -160, -9.5], [0.84, -150, -8], [1.09, -158, -9], [1.42, -150, -7], [1.76, -186, -13], [1.84, -160, -8], [1.92, -176, -11], [2.17, -166, -9], [2.42, -174, -11], [2.67, -164, -9]);
    go("a1", 0, 2.9, { x: 0 }, { x: 150 }); go("b1", 0, 2.9, { x: 0 }, { x: 60 }); eyes("t1", [0, -4, 16, 0.1], [0.59, -9, 15, 0.1], [1.26, 9, 15, 0], [1.76, 0, 17, 0], [2.42, 0, 0, 0]);
    punch("h1a-t", 0.6); jolt("s1-in", 1.76, 16); punch("h1b2-t", 1.76); tl.fromTo("#s1", { scale: 1, transformOrigin: "50% 14%" }, { scale: 1.05, duration: 2.87, ease: "none" }, 0).set("#s1", { scale: 1 }, 5);
    swap(["h1a", "h1b", "h1b2", "a1", "b1"], 5); lift([5, 0, 0]); P.set("#gr1", { y: 0 }, 5).set("#hd1-in", { x: 420, y: 60 }, 5); eyes("t1", [5, 0, 0, 0.7]); swap(["sl1b", "k1r", "k1g"], 5); P.set(["#sl1b", "#k1r", "#k1g"], { opacity: 1 }, 34.92);
    slap("h1c", 32.78, -2); slap("h1d", 33.3, 1.4); [33.46, 33.8, 34.14, 34.48].forEach((t, i) => { jolt("s1-in", t, 7 + i * 3); hop("t1", t, 1, 16 + i * 7, 0.09); [0, 1, 2, 3].forEach((n) => wob("t1" + n, t + n * 0.03, [n % 2 ? 3 : -3, n % 2 ? -1.5 : 1.5, 0])); }); eyes("t1", [33.0, 0, -9, 0.5], [33.5, -10, 0, 0], [33.84, 10, 0, 0], [34.2, 0, 17, 0]); blink("t1", 32.95);
    P.to("#hd1-in", { x: 0, y: 0, duration: 0.34, ease: "back.out(1.2)" }, 34.38); swap(["h1c", "h1d"], 34.86); [["h1a", -1.2], ["h1b", 0.8], ["h1b2", -1]].forEach(([s, r], n) => [[1.5, r - 6], [0.94, r + 2], [1.03, r - 1], [1, r]].forEach(([k, q], i) => P.set($(s), { opacity: 1, scale: k, rotation: q, transformOrigin: "50% 50%" }, 34.92 + n * 0.09 + i * W12)));
    lift([34.8, 14, 1], [34.92, -60, -3], [35.0, -150, -10], [35.09, -176, -12], [35.17, -140, -6], [35.34, -158, -9], [35.5, -146, -7], [35.67, -154, -9], [35.84, -150, -8]); eyes("t1", [35.3, -4, 16, 0.1]); jolt("s1-in", 35.0, 16);
    P.to("#gr1", { y: 760, duration: 0.25, ease: "power2.in" }, 34.92); [["a1", 34.92, -900], ["b1", 34.92, -1150]].forEach(([s, t, x]) => { P.set($(s), { opacity: 1 }, t); go(s, t, 0.75, { x }, { x: 0 }, "power2.out"); });

    // 2. 1896: past the grandstand
    [["m2", 3, 2.87, 3.4, -1500, 420], ["b2", 6, 2.87, 3.4, -1150, 760], ["a2", 0, 2.87, 3.4, -1150, 420]].forEach(([p, ph, t, d, a, b]) => { gallop(p, 2.87, 6.1, ph); go(p, t, d, { x: a }, { x: b }); });
    slap("h2a", 3.16, -2); jolt("s2-in", 3.2, 20); swap(["h2a"], 4.24); slap("h2b", 4.32, 1.4); jolt("s2-in", 4.36, 14);
    document.querySelectorAll('#s2 [id^="pw"]').forEach((e, n) => { const r = Math.floor(n / 12), k = n % 12; for (let j = 0; j < 4; j++) { const t = 3.1 + k * 0.05 + r * 0.07 + j * 0.7; P.set("#" + e.id, { y: -26, rotation: n % 2 ? 5 : -5, transformOrigin: "50% 100%" }, t).set("#" + e.id, { y: 0, rotation: 0 }, t + 0.17); } });

    // 3. the field from above, then the city round it
    const lap = (n) => { for (let i = Math.round(5.72 * 12); i < 13.31 * 12; i++) { const t = i / 12, a = -1.9 + n * 0.55 + (t - 5.72) * (1.9 + n * 0.08), dx = -Math.sin(a); at("#c3" + n, { x: 540 + 430 * Math.cos(a) - 95, y: 1220 + 320 * Math.sin(a) - 96, scaleX: dx < 0 ? -1 : 1, rotation: Math.cos(a) * 24 * (dx < 0 ? -1 : 1), transformOrigin: "50% 50%" }, i === Math.round(5.72 * 12) ? 0 : t); } };
    [0, 1, 2].forEach((n) => { gallop("c3" + n, 5.72, 13.3, n * 3); lap(n); });
    slap("h3a", 6.0, -2); gsap.set("#ac3", { opacity: 0 }); slap("ac3", 6.15, 0); count("ac3n", 6.15, 6.7, 100, 5); jolt("s3-in", 6.7, 12); gsap.set("#rn3", { opacity: 0 }); slap("rn3", 8.24, -1.5); jolt("s3-in", 8.28, 12); [0, 1, 2, 3, 4, 5, 6, 7].forEach((n) => { big("t3" + n, 6.9 + n * 0.09); [7.9, 9.3, 10.5].forEach((t) => wob("t3" + n, t + n * 0.05, [2, -1.4, 0])); });
    swap(["h3a"], 11.12); slap("h3b", 11.2, -2); slap("h3c", 11.44, 1.4); jolt("s3-in", 11.48, 18); [0, 3, 1, 4, 2, 7, 5, 8, 6].forEach((n, i) => { gsap.set("#b3" + n, { y: 1500 }); P.to("#b3" + n, { y: 0, duration: 0.34, ease: "back.out(1.3)" }, 11.4 + i * 0.12); wob("b3" + n, 11.74 + i * 0.12, [1.6, -1, 0]); }); [0, 1, 2, 3, 4, 5, 6, 7].forEach((n) => { wob("t3" + n, 11.4 + n * 0.08, [8, 20, 40]); P.set("#t3" + n, { opacity: 0 }, 11.65 + n * 0.08); });

    // 4. the last race
    gallop("a4", 12.95, 17.06); go("a4", 12.95, 2.95, { x: -1100 }, { x: 40 }); go("a4", 15.9, 1.1, { x: 40 }, { x: 760 }, "power1.in"); wob("bn4", 13.4, [3, -2, 1, 0], "50% 0%"); [14.2, 15.0].forEach((t) => wob("bn4", t, [1.4, -1, 0], "50% 0%"));
    slap("h4a", 13.4, -2); slap("h4b", 13.8, 1.6); jolt("s4-in", 13.84, 18); jolt("s4-in", 15.92, 24); [[8, -6], [34, -30], [70, -62], [58, -50], [66, -56]].forEach(([r, q], i) => { P.set("#rb4", { rotation: r }, 15.92 + i * W12); P.set("#rc4", { rotation: q }, 15.92 + i * W12); });
    for (let n = 0; n < 16; n++) { gsap.set("#cf4" + n, { opacity: 0 }); const vx = -420 + n * 56, vy = -520 - (n % 4) * 110; for (let i = 0; i < 11; i++) P.set("#cf4" + n, { opacity: i < 10 ? 1 : 0, x: vx * i * 0.1, y: (vy * i + 62 * i * i) * 0.16, rotation: (n % 2 ? 50 : -50) * i }, 15.94 + i * W12); }

    document.querySelectorAll('#s4 [id^="pf4"]').forEach((e, n) => { for (let j = 0; j < 7; j++) { const t = 13.2 + ((n * 5) % 7) * 0.06 + j * 0.5, h = t > 15.6 ? 54 : 20; P.set("#" + e.id, { y: -h, rotation: n % 2 ? 4 : -4, transformOrigin: "50% 100%" }, t).set("#" + e.id, { y: 0, rotation: 0 }, t + 0.17); } });

    // 5. moving day
    gallop("a5", 16.7, 20.15, 0, 12); gallop("b5", 16.7, 20.15, 4, 12); gallop("m5", 16.7, 20.15, 7, 12); go("mv5", 16.8, 3.3, { x: -1050 }, { x: 60 }, "power1.out"); go("b5", 16.8, 3.3, { x: -1200 }, { x: -40 }, "power1.out"); go("m5", 16.8, 3.3, { x: -1300 }, { x: -60 }, "power1.out");
    for (let i = 0; i < 20; i++) P.set("#cs5", { rotation: i % 2 ? 5 : -5, y: i % 2 ? -14 : 0 }, 16.75 + i * 2 * W12); slap("h5a", 17.08, -2); jolt("s5-in", 17.12, 16); gsap.set("#sg5", { y: 1560 }); P.to("#sg5", { y: 0, duration: 0.42, ease: "power3.out" }, 18.3); jolt("s5-in", 18.68, 16); wob("sg5", 18.8, [3, -2, 1, 0]); [0, 1, 2, 3].forEach((n) => [17.0, 18.1, 19.1].forEach((t) => wob("t5" + n, t + n * 0.12, [2, -1.4, 0])));

    // 6. the digging, and what came up
    slap("h6a", 20.08, -2); slap("h6b", 20.4, 1.6); jolt("s6-in", 20.44, 14); gsap.set("#sp6", { opacity: 0 }); gsap.set("#ho6", { opacity: 0 }); const dig = (t, k) => { [[-260, 8], [40, 0], [40, -10], [-60, -34]].forEach(([y, r], i) => P.set("#sp6", { opacity: 1, y, rotation: r }, t + i * W12)); P.set("#ho6", { opacity: 1, scaleX: k, scaleY: 0.4 + k * 0.6, transformOrigin: "50% 50%" }, t + W12); jolt("s6-in", t + W12, 14); };
    [[20.96, 0.4], [21.4, 0.7], [21.82, 1]].forEach(([t, k], j) => { dig(t, k); [0, 1, 2, 3].forEach((n) => { const s = "#cl6" + (j * 4 + n), vx = [-300, -120, 160, 330][n]; gsap.set(s, { opacity: 0 }); for (let i = 0; i < 7; i++) P.set(s, { opacity: i < 6 ? 1 : 0, x: vx * i * 0.2, y: -150 * i + 27 * i * i, rotation: 40 * i }, t + 0.17 + i * W12); }); });
    P.set("#sp6", { opacity: 0 }, 22.24); gsap.set("#t6", { y: 1160 }); [1000, 820, 560, 260, -40, -18, 8, 0].forEach((y, i) => P.set("#t6", { y }, 22.3 + i * W12)); [22.38, 22.62].forEach((t) => jolt("s6-in", t, 18)); wob("t6", 22.97, [1.6, -1.2, 0.6, 0]); eyes("t6", [0, 0, 0, 2.4], [22.97, 0, 0, 0.2], [23.4, -14, 0, 0.1], [23.8, 14, 0, 0.1], [24.2, 0, -16, 0]);
    swap(["h6a", "h6b"], 22.34); slap("h6c", 22.86, -1.6); jolt("s6-in", 22.9, 24);

    // 7. the horses left, the address stayed
    [["a7", 0, 24.75, 1.25, 1150], ["b7", 5, 24.65, 1.15, 1050]].forEach(([p, ph, t, d, x]) => { gallop(p, 24.55, 26.1, ph); go(p, t, d, { x: 0 }, { x }, "power1.in"); P.set($(p), { opacity: 0 }, 26.1); });
    [0, 1, 2, 3].forEach((n) => { const s = "#du7" + n; gsap.set(s, { opacity: 0 }); [0.3, 0.7, 1, 1.1, 0.9, 0.6].forEach((k, i) => P.set(s, { opacity: 1, scale: k, transformOrigin: "50% 80%" }, 25.0 + n * 0.14 + i * W12)); P.set(s, { opacity: 0 }, 25.5 + n * 0.14); });
    slap("h7a", 24.82, -2); slap("h7b", 25.12, 1.6); jolt("s7-in", 25.16, 16); eyes("t7", [0, -10, 6, 0.3], [25.2, 0, 8, 0.2], [25.6, 12, 6, 0.2], [26.1, -12, -4, 0.2]); swap(["h7a", "h7b"], 25.72); slap("h7c", 25.8, -2); slap("h7d", 26.12, 1.6); jolt("s7-in", 26.16, 24); wob("sg7", 25.3, [4, -3, 2, -1, 0]); [[1.08, -1], [0.97, 1], [1.02, 0], [1, 0]].forEach(([k, r], i) => P.set("#sg7", { scale: k, rotation: r }, 26.16 + i * W12));

    // 8. the race card
    slap("h8a", 27.24, -2); wob("cd8", 27.3, [2, -1.4, 0.8, 0], "50% 0%"); for (let n = 0; n < 9; n++) { const s = "#rw" + n; gsap.set(s, { opacity: 0 }); [[-260, -3], [18, 1], [0, 0]].forEach(([x, r], i) => P.set(s, { opacity: 1, x, rotation: r }, 27.42 + n * 0.09 + i * W12)); } jolt("s8-in", 28.3, 16); for (let n = 0; n < 9; n++) punch("rw" + n + "c", 28.6 + n * 0.06); gallop("a8", 27.0, 29.86, 3); go("a8", 27.1, 2.7, { x: -1100 }, { x: 60 }, "power2.out"); [0, 1, 2, 3, 4, 5, 6, 7, 8].forEach((n) => { P.set("#rw" + n + "b", { rotation: n % 2 ? 1.6 : -1.6 }, 28.9 + n * 0.04).set("#rw" + n + "b", { rotation: 0 }, 29.07 + n * 0.04); });

    // 9. comment
    slap("c9a", 29.62, -2); [0, 1, 2, 3, 4].forEach((k) => { drop("lt9" + k, 29.98 + k * 0.08, 500, [-4, 3, -2, 4, -3][k]); }); jolt("s9-in", 30.36, 18); slap("c9n", 31.0, -2); gallop("a9", 29.5, 32.86, 2); go("pk9", 29.6, 0.9, { x: -900 }, { x: 0 }, "power2.out"); go("pk9", 30.5, 2.3, { x: 0 }, { x: 60 });
    gsap.set("#hn9", { y: 900 }); P.to("#hn9", { y: 0, duration: 0.34, ease: "back.out(1.3)" }, 30.5); [31.0, 31.5, 32.0].forEach((t) => P.set("#hn9", { y: -60 }, t).set("#hn9", { y: 0 }, t + 2 * W12)); [0, 1, 2, 3, 4].forEach((k) => wob("lt9" + k, 31.5 + k * 0.06, [8, -5, [-4, 3, -2, 4, -3][k]], "50% 50%"));
