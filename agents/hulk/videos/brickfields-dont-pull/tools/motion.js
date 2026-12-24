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
    const IN = [["s2", 3.72, "r"], ["s3", 9.12, "b"], ["s4", 11.42, "r"], ["s5", 13.68, "t"], ["s6", 17.2, "r"], ["s7", 20.18, "b"], ["s8", 22.12, "l"], ["s9", 26.6, "r"], ["s10", 29.08, "b"], ["s1", 32.08, "r"]];
    IN.forEach(([s, t, d], n) => { const e = n < IN.length - 1 ? IN[n + 1][1] + 0.36 : 99;
      if (s === "s1") show(s, [0, 4.1], [t, 99]); else show(s, [t, e]);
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

    // 1. hook: the whole building stands on one brick. First and last frames match
    rot({ h1a: -2, h1b: 1.4 });
    const tug = (t, x, lean) => { at("#k1", { x, rotation: x / 40 }, t); at("#hd1", { x, rotation: x / 30 }, t); at("#t1", { rotation: lean, x: x * 0.16, transformOrigin: "50% 100%" }, t); };
    const first = (t) => { tug(t, 96, -4); eyes("t1", [t, 12, 14, 0.2]); mouth("t1", [t, 1.2]); eyes("k1", [t, 6, -12, 0.3]); mouth("k1", [t, 1]); };
    first(0); [[0.17, 104, -5], [0.34, 96, -3.4], [0.5, 122, -6], [0.67, 114, -4.6], [0.75, 140, -7.4], [0.92, 134, -5.6], [1.09, 142, -7.6], [1.25, 136, -6]].forEach(([t, x, l]) => tug(t, x, l)); punch("h1b-t", 0.96); jolt("s1-in", 0.96, 16);
    swap(["h1a", "h1b"], 1.42); slap("h1c", 1.58, -2); slap("h1d", 2.46, 1.4); jolt("s1-in", 2.5, 12); eyes("t1", [1.5, -12, 12, 0.2], [2.1, 12, 14, 0.2], [2.9, 0, -14, 0.1], [3.3, 13, 12, 0]); say("k1", 1.6, 3.6); eyes("k1", [1.5, 0, -14, 0.2], [2.4, 13, -4, 0.4], [3.1, 4, -14, 0]);
    [[1.5, 120, -3], [1.67, 92, 2], [1.84, 78, 4.4], [2.0, 74, 5.4], [2.17, 80, 3], [2.34, 88, 0], [2.5, 100, -3], [2.67, 112, -5.4], [2.84, 120, -6.4], [3.0, 128, -5], [3.17, 146, -8], [3.34, 160, -9.6], [3.5, 172, -11.4], [3.67, 184, -13], [3.84, 196, -15]].forEach(([t, x, l]) => tug(t, x, l)); mouth("t1", [1.5, 0.6], [1.84, 1.2], [2.34, 0.6], [2.67, 1.3], [3.3, 1.9]);
    tl.fromTo("#s1", { scale: 1, transformOrigin: "34% 14%" }, { scale: 1.05, duration: 3.7, ease: "none" }, 0).set("#s1", { scale: 1 }, 5);
    first(5); swap(["h1c", "h1d"], 5);
    slap("h1e", 32.36, -2); slap("h1f", 32.86, 1.4); jolt("s1-in", 32.9, 10); [[32.5, 88, -2.6], [32.75, 100, -5], [33.0, 90, -2.6], [33.25, 102, -5.2], [33.5, 92, -3], [33.75, 100, -4.6]].forEach(([t, x, l]) => tug(t, x, l)); eyes("t1", [32.5, -10, -10, 0.1], [33.0, 0, 0, 2.2], [33.2, 0, -14, 0.1], [33.6, 10, 12, 0.2]); say("k1", 32.4, 33.6);
    swap(["h1e", "h1f"], 33.62); P.set(["#h1a", "#h1b"], { x: 0, y: 0 }, 5); [["h1a", -2], ["h1b", 1.4]].forEach(([s, r], n) => [[1.5, r - 6], [0.94, r + 2], [1.03, r - 1], [1, r]].forEach(([k, q], i) => P.set($(s), { opacity: 1, scale: k, rotation: q, transformOrigin: "50% 50%" }, 33.7 + n * 0.09 + i * W12))); first(34.0);

    // 2. the town goes up hut by hut, the lamp tips over, the roofs burn, the river comes
    slap("h2a", 3.98, -2); jolt("s2-in", 4.02, 16); [0, 2, 1, 4, 3].forEach((n, i) => drop("u2" + n, 4.15 + i * 0.17, 300)); gsap.set(["#rd2", "#fd2", "#ra2", "#rb2"], { opacity: 0 });
    slap("n2a", 5.75, -4); draw("ar2a", 5.85, 0.34); slap("n2b", 6.15, 3); draw("ar2b", 6.35, 0.25); [0, 1, 2, 3, 4].forEach((n) => wob("u2" + n, 6.5 + n * 0.06, [2, -2, 1, 0]));
    drop("ol2", 6.95, 500); swap(["n2a", "n2b", "ar2"], 7.02); turn("ol2", "50% 90%", [7.25, -8], [7.33, 10], [7.42, 28], [7.5, 52]); P.to("#ol2", { x: 90, y: 260, rotation: 120, duration: 0.25, ease: "power2.in" }, 7.52); P.set("#ol2", { opacity: 0 }, 7.78);
    const FL = ["fc2", "fd2x", "fb2", "fa2", "fg2", "ff2", "fh2", "fe2"]; FL.forEach((f, n) => { gsap.set($(f), { opacity: 0 }); const t = 7.72 + n * 0.075; [[0.3, 0], [1.25, 0], [0.92, 0], [1, 0]].forEach(([k], i) => P.set($(f), { opacity: 1, scale: k, transformOrigin: "50% 100%" }, t + i * W12)); burn(f, t, 8.8, n); });
    P.set("#rd2", { opacity: 1 }, 7.8); swap(["h2a"], 7.68); slap("h2b", 7.82, -2); jolt("s2-in", 7.86, 26); [0, 1, 2, 3, 4].forEach((n) => wob("u2" + n, 7.9 + n * 0.05, [3, -3, 2, -2, 2, -1, 1, 0]));
    P.set("#rd2", { opacity: 0 }, 8.5).set("#fd2", { opacity: 1 }, 8.5); swap(["h2b"], 8.46); slap("h2c", 8.5, -2); slap("h2d", 8.72, 1.4); jolt("s2-in", 8.76, 22);
    for (let t = 8.5, i = 0; t < 9.5; t += W12, i++) P.set("#ra2", { opacity: i % 2 ? 0 : 1 }, t).set("#rb2", { opacity: i % 2 ? 1 : 0 }, t); [["sa2", 0], ["sb2", 1], ["sc2", 2]].forEach(([s, n]) => puff(s, 8.72 + n * 0.08, 9.6, 3));
    gsap.set("#wa2", { y: 900 }); gsap.set("#wb2", { y: 900 }); P.to("#wa2", { y: 0, duration: 0.42, ease: "back.out(1.2)" }, 8.42).to("#wb2", { y: -120, duration: 0.42, ease: "back.out(1.2)" }, 8.5); for (let i = 0; i < 14; i++) P.set("#wa2", { x: (i % 6) * 30 }, 8.42 + i * W12).set("#wb2", { x: -(i % 6) * 34 }, 8.42 + i * W12);
    FL.forEach((f, n) => P.set($(f), { opacity: 0 }, 8.62 + (n % 4) * 0.05)); [0, 1, 2, 3, 4].forEach((n) => { P.to($("u2" + n), { y: n > 2 ? -40 : 34, duration: 0.42, ease: "power1.out" }, 8.62); [6, -4, 7, -6, 5, -3, 6].forEach((r, i) => P.set($("u2" + n), { rotation: n % 2 ? r : -r, transformOrigin: "50% 70%" }, 8.66 + i * 0.12)); });

    // 3. the order
    P.fromTo("#or3", { scaleY: 0.05, opacity: 1 }, { scaleY: 1, duration: 0.34, ease: "back.out(1.4)", transformOrigin: "50% 0%", immediateRender: false }, 9.5); gsap.set("#or3", { opacity: 0, rotation: 2 }); wob("or3", 9.86, [4, 1, 3, 2], "50% 0%"); gsap.set("#x3a", { opacity: 0 }); gsap.set("#x3b", { opacity: 0 }); gsap.set("#x3c", { opacity: 0 }); [["x3a", 10.0], ["x3b", 10.25], ["x3c", 11.02]].forEach(([s, t]) => { P.set($(s), { opacity: 1 }, t); draw(s, t, 0.17); });
    arm("m3-al", [0, 10], [10.55, 26], [10.8, 10]); arm("m3-ar", [0, -10], [9.5, -96], [9.67, -118], [10.0, -108], [10.17, -114], [10.25, -92], [10.42, -98], [10.9, -70], [11.02, -76]); eyes("m3k", [0, 12, 0, 0.7], [10.55, 0, 6, 0.4], [11.0, 13, 6, 0.5]); say("m3k", 9.4, 11.4, 0.4, 1.2); slap("n3", 9.62, -2); hop("m3-head", 10.55, 2, 16);
    slap("h3", 10.55, -2); jolt("s3-in", 10.6, 18); [0, 1, 2].forEach((n) => drop("s3" + n, 10.62 + n * 0.17, 700, [-2, 2, 1][n])); punch("h3-t", 11.06); jolt("s3-in", 11.08, 14);

    // 4. one brick looks up at a town drawn in chalk
    ["tn4g", "tn40", "tn41", "tn42", "tn43", "tn44", "tn45", "tn46", "tn47"].forEach((n, i) => draw(n, 11.62 + i * 0.12, 0.34)); drop("k4", 11.75, 700); jolt("s4-in", 11.86, 14); slap("n4", 12.05, -6); eyes("k4", [0, 0, 0, 0.4], [12.1, 0, 14, 0.3], [12.4, -12, -14, 0.1], [12.75, 0, -18, 0], [13.05, 12, -14, 0], [13.35, 0, 2, 0.9]); mouth("k4", [0, 0.5], [12.4, 0.8], [12.75, 1.5], [13.3, 0.4]);
    slap("h4a", 12.1, -2); slap("h4b", 12.95, 1.4); jolt("s4-in", 13.0, 14); blink("k4", 13.42); hop("k4-i", 13.0, 1, 14);

    // 5. he buys the land outside town
    slap("n5", 13.98, -2); arm("m5-al", [0, 10], [14.9, 40], [15.3, 8]); arm("m5-ar", [0, -10], [15.05, -60], [15.22, -96], [15.6, -84], [15.75, -40], [15.92, -60], [16.1, -24]); eyes("m5k", [0, 0, 0, 0.5], [14.5, 12, -6, 0.3], [15.2, 13, 2, 0.2], [15.9, 13, 10, 0.2], [16.6, 0, 0, 0.4]); blink("m5k", 14.3, 16.8); say("m5k", 14.6, 16.4, 0.4, 1);
    drop("tw5", 14.15, 500); slap("tl5", 14.4, 2); slap("h5", 15.05, -2); jolt("s5-in", 15.1, 14); draw("ar5a", 15.35, 0.34); gsap.set("#ar5b", { opacity: 0 }); P.set("#ar5b", { opacity: 1 }, 15.68); drop("pl5", 15.62, 260); jolt("s5-in", 15.75, 12); drop("sd5", 16.05, 420); jolt("s5-in", 16.15, 18); wob("sd5", 16.35, [-7, 5, -3, 2, 0]); wob("tw5", 16.2, [3, -2, 1, 0]); drop("sp5", 16.5, 420, 8); jolt("s5-in", 16.6, 12); wob("sp5", 16.84, [14, 4, 10, 8], "50% 90%");

    // 6. the kiln bakes, the field fills up
    slap("h6a", 17.86, -2); jolt("s6-in", 17.9, 16); [[17.5, 1.05, 0.94], [17.67, 0.97, 1.04], [17.9, 1.08, 0.9], [18.0, 0.94, 1.08], [18.17, 1.02, 0.98], [18.34, 1, 1], [18.67, 1.05, 0.95], [18.84, 0.98, 1.03], [19.0, 1, 1], [19.3, 1.05, 0.95], [19.46, 1, 1]].forEach(([t, a, b]) => P.set("#kl6", { scaleX: a, scaleY: b }, t)); burn("fl6", 17.2, 20.6); puff("sa6", 17.4, 20.6); puff("sb6", 17.7, 20.6);
    arm("m6-al", [0, 10], [17.9, 120], [18.1, 140], [18.3, 124], [18.6, 20]); arm("m6-ar", [0, -10], [18.6, -60], [18.8, -110], [19.2, -124], [19.6, -112]); eyes("m6k", [0, 12, 2, 0.3], [18.8, 8, 14, 0.2]); mouth("m6k", [0, 0.6], [17.9, 1.3], [18.4, 0.6], [19.2, 1.2]);
    [0, 1, 2].forEach((n) => { const s = $("b6" + n), t0 = 17.95 + n * 0.34; gsap.set(s, { opacity: 0 }); [[0, 0, 0], [-70, -60, -30], [-150, -40, -70], [-210, 60, -120], [-240, 200, -170], [-250, 330, -180]].forEach(([x, y, r], i) => P.set(s, { opacity: 1, x: n % 2 ? -x * 0.9 : x, y, rotation: n % 2 ? -r : r }, t0 + i * W12)); P.set(s, { opacity: 0 }, t0 + 0.52); });
    for (let n = 0; n < 26; n++) { const t = n < 7 ? 18.0 + n * 0.13 : 18.92 + (n - 7) * 0.05; gsap.set($("y6" + n), { opacity: 0 }); [[-160, 8], [0, -3], [-8, 1], [0, 0]].forEach(([y, r], i) => P.set($("y6" + n), { opacity: 1, y, rotation: r }, t + i * W12)); }
    swap(["h6a"], 18.8); slap("h6b", 18.92, -1.8); jolt("s6-in", 19.7, 20); punch("h6b-t", 19.72);

    // 7. the name, one letter to a brick
    slap("h7", 20.42, -2); for (let k = 0; k < 11; k++) { const t = k < 5 ? 20.86 + k * 0.085 : 21.34 + (k - 5) * 0.085, r = [2, -2, 1, -1, 2, -1, 1, -2, 2, -1, 1][k]; gsap.set($("w7" + k), { opacity: 0 }); [[1.7, r - 9], [0.92, r + 3], [1.05, r - 1], [1, r]].forEach(([c, q], i) => P.set($("w7" + k), { opacity: 1, scale: c, rotation: q, transformOrigin: "50% 50%" }, t + i * W12)); gsap.set($("w9" + k), { rotation: r, transformOrigin: "50% 50%" }); }
    jolt("s7-in", 20.92, 12); jolt("s7-in", 21.42, 16); slap("n7", 21.86, -4); for (let n = 0; n < 26; n += 3) hop("y7" + n, 21.0 + (n % 5) * 0.06, 1, 16);

    // 8. bricks fly into a wall, then the building stands where the wall was
    slap("h8a", 22.36, -2); [0, 1, 2].forEach((n) => puff("s8" + n, 22.2 + n * 0.1, 27)); for (let n = 0; n < 30; n++) { const t = 22.5 + n * 0.055; gsap.set($("v8" + n), { opacity: 0 }); [[(n % 3 - 1) * 200, 420, 60], [(n % 3 - 1) * 90, 120, 24], [0, -10, -4], [0, 0, 0]].forEach(([x, y, r], i) => P.set($("v8" + n), { opacity: 1, x, y, rotation: r }, t + i * W12)); P.set($("v8" + n), { opacity: 0 }, 24.6); if (n % 3 === 0) punch("k8" + ((n / 3) % 3), t); }
    gsap.set("#t8", { y: 760 }); P.to("#t8", { y: 0, duration: 0.42, ease: "back.out(1.4)" }, 24.24); jolt("s8-in", 24.5, 24); wob("t8", 24.66, [-3, 3, -2, 1, 0]); swap(["h8a"], 24.2); eyes("t8", [0, 0, -10, 0.2], [24.9, -12, -8, 0.2], [25.4, 12, -14, 0], [26.0, 0, -16, 0]); mouth("t8", [0, 0.6], [25.2, 1], [25.9, 1.8]); blink("t8", 24.8);
    slap("h8b", 24.94, -2); count("h8n", 25.0, 25.75, 4000000, 1000); slap("h8c", 25.3, 1.6); jolt("s8-in", 25.8, 24); punch("h8b-t", 25.8); hop("t8", 25.8, 1, 26);

    // 9. the word has its own layer: the kilns drop out and the condos rise, and it does not move
    show("wd", [26.6, 32.45]); tl.fromTo("#wd", { x: 1240 }, { x: 0, duration: 0.34, ease: "power3.out", immediateRender: false }, 26.6);
    slap("h9a", 26.92, -2); slap("h9b", 27.55, 1.6); jolt("s9-in", 27.6, 22); [0, 1, 2].forEach((n) => { const r = [-1, 1, 1][n]; [[4 * r, 0], [-4 * r, 0], [16 * r, 0], [44 * r, 30], [80 * r, 60]].forEach(([q, y], i) => P.set($("k9" + n), { rotation: q, y, transformOrigin: "50% 96%" }, 27.38 + n * 0.09 + i * W12)); P.to($("k9" + n), { y: 1000, duration: 0.25, ease: "power2.in" }, 27.84 + n * 0.09).set($("k9" + n), { opacity: 0 }, 28.1 + n * 0.09); });
    swap(["h9a", "h9b"], 28.02); slap("h9c", 28.12, -2); slap("h9d", 28.52, 1.6); [[1.14, -1], [0.98, 1], [1.05, 0], [1, 0]].forEach(([k, r], i) => P.set("#wd-in", { scale: k, rotation: r }, 28.56 + i * W12)); [0, 1, 2, 3, 4].forEach((n) => { gsap.set($("b9" + n), { y: 1400 }); P.to($("b9" + n), { y: 0, duration: 0.42, ease: "back.out(1.2)" }, 27.9 + n * 0.08); }); slap("kls", 28.4, -2);

    // 10. comment: the word is what you type
    P.to("#wd-in", { y: -62, scale: 0.96, duration: 0.25, ease: "power2.out" }, 29.14); slap("c10a", 29.3, -2); [[1.1, -1], [0.94, 1], [0.98, 0], [0.96, 0]].forEach(([k, r], i) => P.set("#wd-in", { scale: k, rotation: r }, 29.72 + i * W12)); slap("c10n", 30.5, -1.6); gsap.set("#hn10", { y: 900 }); P.to("#hn10", { y: 0, duration: 0.34, ease: "back.out(1.3)" }, 29.5); [29.9, 30.5, 31.1, 31.6].forEach((t) => P.set("#hn10", { y: -60 }, t).set("#hn10", { y: 0 }, t + 2 * W12));
    drop("k10", 29.5, 500); eyes("k10", [0, 8, -14, 0.3], [30.3, 0, 0, 0.4], [30.9, 10, -14, 0.2]); say("k10", 29.8, 31.9); blink("k10", 30.7); hop("k10", 31.1, 2, 30); punch("c10a-t", 31.1);
