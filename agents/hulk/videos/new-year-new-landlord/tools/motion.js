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
    const IN = [["s2", 2.12, "r"], ["s3", 4.88, "t"], ["s4", 9.42, "l"], ["s5", 18.0, "b"], ["s6", 23.52, "r"], ["s7", 28.46, "l"], ["s8", 37.32, "b"], ["s1", 40.62, "t"]];
    const ends = (n) => (n < IN.length - 1 ? IN[n + 1][1] + 0.36 : 99), WIN = { s1: [[0, 2.5]] };
    IN.forEach(([s, t, d], n) => { (WIN[s] = WIN[s] || []).push([t, ends(n)]); tl.set($(s), { zIndex: n + 1 }, t - 0.04); tl.fromTo($(s + "-in"), { x: 0, y: 0, ...from[d] }, { x: 0, y: 0, duration: 0.34, ease: "power3.out", immediateRender: false }, t); });
    Object.entries(WIN).forEach(([s, w]) => { gsap.set($(s), { zIndex: 0 }); show(s, ...w); });
    Object.keys(WIN).forEach((b, n) => { for (let i = 0; i < FILM * 4; i++) P.set($(b + "-bg"), { x: [0, 2, -1][(i + n) % 3], y: [0, -2, 1][(i + n) % 3], scale: 0.988 }, i / 4); });
    const turn = (s, o, ...list) => list.forEach(([t, r]) => P.set($(s), { rotation: r, transformOrigin: o }, t));
    const rm = (v) => String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, ",");
    const count = (s, t0, t1, v, step = 5) => { gsap.set($(s), { textContent: "0" }); for (let t = t0; t < t1; t += W12) P.set($(s), { textContent: rm(Math.round((v * (t - t0)) / (t1 - t0) / step) * step) }, t); P.set($(s), { textContent: rm(v) }, t1); };

    // paper dolls: arms turn at the shoulder brad (the origin is in the HTML), the bank's roof is its upper jaw, the roundel is its eye
    const at = (s, o, t) => (t <= 0 ? gsap.set(s, o) : P.set(s, o, t));  // a pose at 0 is the starting pose, so frame 0 has it
    const arm = (s, ...list) => list.forEach(([t, r]) => at($(s), { rotation: r }, t));
    const pose = (o) => Object.entries(o).forEach(([k, r]) => gsap.set($(k), { rotation: r }));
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

    const pose3 = (p, list, k, t) => list.forEach((q) => at($(p + "-" + q), { opacity: q === k ? 1 : 0 }, t));
    const pop = (s, t, o = "50% 100%") => [[0.6, 1.3], [1.18, 0.86], [0.94, 1.07], [1.02, 0.98], [1, 1]].forEach(([x, y], i) => P.set($(s), { opacity: 1, scaleX: x, scaleY: y, transformOrigin: o }, t + i * W12));
    const squash = (s, t, a = 0.12, o = "50% 100%") => [[1 + a, 1 - a], [1 - a * 0.5, 1 + a * 0.6], [1 + a * 0.25, 1 - a * 0.25], [1, 1]].forEach(([x, y], i) => P.set($(s), { scaleX: x, scaleY: y, transformOrigin: o }, t + i * W12));

    const thump = (s, t, r) => [[1.12, r + 1.5], [0.96, r - 1], [1.02, r], [1, r]].forEach(([k, q], i) => P.set($(s), { scale: k, rotation: q, transformOrigin: "50% 50%" }, t + i * W12));

    // 1. hook: a hand puts a house on the landlord's shoulders. The first and last frames match
    const L1 = ["stand", "up", "shrug"], hat = (t, x, y, r) => { at("#ll1-hd", { x, y, rotation: r }, t); at("#hd1", { x, y, rotation: r * 0.5 }, t); };
    rot({ h1a: -2, h1b: 1.2, h1c: -1.4 });
    const first = (t) => { hat(t, 222, -20, 13); at("#hd1", { opacity: 1 }, t); at("#ph1", { opacity: 1, scaleX: 1, scaleY: 1, y: 0 }, t); eyes("ph1", [t, 9, -4, 0]); eyes("ll1", [t, -14, 6, 0.5]); mouth("ll1", [t, 0.5]); pose3("ll1", L1, "stand", t); };
    first(0); [[0.17, 232, -40, 15], [0.34, 240, -60, 16], [0.42, 190, -150, 9], [0.5, 60, -200, 2], [0.59, 0, -120, -2], [0.67, 0, 26, 0], [0.75, 0, -8, 1], [0.84, 0, 0, 0]].forEach((q) => hat(...q)); eyes("ph1", [0.42, 4, -12, 0], [0.5, 0, -13, 0]);
    P.set("#ph1", { scaleY: 0.6, scaleX: 1.2, transformOrigin: "50% 100%" }, 0.67).set("#ph1", { opacity: 0 }, 0.75); [[1.14, 0.8], [0.93, 1.1], [1.03, 0.97], [1, 1]].forEach(([x, y], i) => P.set("#ll1-hd", { scaleX: x, scaleY: y }, 0.67 + i * W12)); [[1.06, 0.9], [0.98, 1.05], [1, 1]].forEach(([x, y], i) => P.set("#ll1", { scaleX: x, scaleY: y }, 0.67 + i * W12)); jolt("s1-in", 0.68, 30);
    [[0.92, 260], [1.0, 620], [1.09, 1100]].forEach(([t, x]) => P.set("#hd1", { x }, t)); eyes("ll1", [0.67, 0, 0, 2.4], [0.95, 0, 0, 0.1], [1.12, -13, 2, 0.1], [1.27, 0, 0, 0]); mouth("ll1", [0.67, 0.2], [1.27, 1.7], [1.9, 1.1]); pose3("ll1", L1, "up", 1.27); hop("ll1", 1.27, 3, 46, 0.13); thump("h1c", 1.27, -1.4); thump("h1b", 0.69, 1.2); jolt("s1-in", 1.3, 16);
    const bang = (n, t) => { [0.15, 0.7, 1.12, 1].forEach((k, i) => P.set("#fw1" + n, { opacity: 1, scale: k, rotation: i * 6 }, t + i * W12)); };
    [0, 1, 2, 3, 4].forEach((n) => gsap.set("#fw1" + n, { opacity: n < 4 ? 1 : 0, rotation: 18 })); const quiet = (t) => [0, 1, 2, 3, 4].forEach((n) => P.set("#fw1" + n, { opacity: n < 4 ? 1 : 0, scale: 1, rotation: 18 }, t)); bang(1, 0.67); bang(2, 0.8); bang(3, 1.0); bang(0, 1.27); bang(4, 1.4); bang(1, 1.7);
    // the end: Happy New Year, then the head comes off again
    ["h1d", "h1e"].forEach((s) => gsap.set($(s), { opacity: 0 })); P.set("#h1a, #h1b, #h1c", { opacity: 0 }, 5); slap("h1d", 41.0, -2); slap("h1e", 41.12, 1.2); hat(5, 0, 0, 0); P.set("#hd1", { x: 1100 }, 5); P.set("#ph1", { opacity: 0 }, 5); pose3("ll1", L1, "up", 5); eyes("ll1", [5, 0, 0, 0]); say("ll1", 40.9, 42.2, 0.6, 1.7); hop("ll1", 41.05, 3, 60, 0.15); [[1, 40.9], [2, 41.05], [0, 41.2], [4, 41.32], [3, 41.45], [1, 41.7], [2, 41.95]].forEach(([n, t]) => bang(n, t)); pose3("ll1", L1, "shrug", 42.05); eyes("ll1", [42.05, 13, -4, 0]);
    [[42.0, 640], [42.09, 260], [42.17, 0]].forEach(([t, x]) => P.set("#hd1", { x, y: 0, rotation: 0 }, t)); P.set("#ph1", { opacity: 1, scaleX: 1, scaleY: 1 }, 42.34); [[42.34, 0, -120, -2], [42.42, 60, -200, 2], [42.5, 190, -150, 9], [42.59, 262, -50, 15], [42.67, 246, -10, 12]].forEach((q) => hat(...q)); eyes("ph1", [42.34, 0, -12, 0], [42.5, 6, -8, 0]); swap(["h1d", "h1e"], 42.42); [["h1a", 42.42, -2], ["h1b", 42.5, 1.2], ["h1c", 42.59, -1.4]].forEach(([s, t, r]) => [[1.4, r - 5], [0.95, r + 2], [1.02, r - 1], [1, r]].forEach(([k, q], i) => P.set($(s), { opacity: 1, scale: k, rotation: q }, t + i * W12))); first(42.84); quiet(42.84);

    // 2. the dream
    slap("h2a", 2.4, -2); slap("h2b", 3.18, 1.3); jolt("s2-in", 3.2, 14); slap("h2c", 3.98, -1.2); for (let t = 2.12, i = 0; t < 5.3; t += 2 * W12, i++) { P.set("#sn2", { rotation: i * 5 }, t); P.set("#dk2", { rotation: [0, -0.7, 0, 0.7][i % 4] }, t); }
    [0, 1, 2, 3, 4, 5].forEach((n) => { const t0 = 2.3 + n * 0.32; gsap.set("#fl2" + n, { opacity: 0 }); for (let i = 0; i <= 10; i++) { const f = i / 10; P.set("#fl2" + n, { opacity: 1, x: 1060 * f, y: 40 * f - 780 * f * (1 - f) + (f > 0.8 ? 40 * (f - 0.8) * 5 : 0), rotation: -26 + 60 * f, scale: 1 - 0.55 * f }, t0 + i * W12); } P.set("#fl2" + n, { opacity: 0 }, t0 + 11 * W12); squash("bk2", t0 + 11 * W12, 0.08); });
    gsap.set("#ll2-hd", { rotation: -12 }); eyes("ll2", [0, 0, 0, 0.5], [4.2, 12, 0, 0.3]); eyes("bk2", [0, -9, -4, 0.2], [3.4, 0, 0, 0.8], [4.1, -9, 0, 0.1]); say("ll2", 2.35, 3.7, 0.4, 1.1); mouth("ll2", [3.97, 1.2], [4.3, 0.6]); wob("ll2-hd", 3.97, [-8, -15, -11, -12], "50% 96%"); [[4.14, 8], [4.22, 26], [4.3, 40], [4.38, 36]].forEach(([t, y]) => P.set("#sh2", { y, rotation: -4 }, t));

    // 3. the example
    slap("h3a", 5.12, -2); slap("h3b", 5.36, 1.4); jolt("s3-in", 5.4, 16); big("fc3", 5.62, 0); slap("tg3", 6.02, -4); wob("tg3", 6.4, [3, -6, -2, -4], "8% 50%"); jolt("s3-in", 6.06, 14); drop("sg3", 7.86, 420, 2); jolt("s3-in", 7.96, 18); punch("sg3a", 8.3);
    const L3 = ["point", "stand", "up"]; pose3("ll3", L3, "stand", 0); pose3("ll3", L3, "point", 6.05); gsap.set("#ll3-point", { scaleX: -1, transformOrigin: "48.2% 50%" }); pose3("ll3", L3, "stand", 7.3); pose3("ll3", L3, "up", 7.96); eyes("ll3", [0, 0, 0, 0.3], [5.7, -11, -8, 0], [7.4, 0, 0, 0.1], [7.9, 4, -12, 0], [8.6, 0, 0, 0]); say("ll3", 5.1, 5.6); mouth("ll3", [6.05, 1.2], [7.4, 0.6], [7.96, 1.7]); blink("ll3", 6.9, 8.9); hop("ll3", 7.96, 2, 30);

    // 4. twelve pages; one stays empty, three go on upkeep
    const L4 = ["stand", "up", "shrug"], page = (n, t) => { gsap.set("#pg4" + n, { opacity: 0 }); [[0, 0.3], [0, 1.18], [0, 0.94], [0, 1]].forEach(([, k], i) => P.set("#pg4" + n, { opacity: 1, scaleY: k, transformOrigin: "50% 0" }, t + i * W12)); };
    for (let n = 0; n < 12; n++) page(n, 9.72 + n * 0.085); slap("h4a", 9.76, -2); slap("h4b", 10.56, 1.3); for (let n = 0; n < 12; n++) wob("pg4" + n, 10.8 + (n % 4) * 0.05, [2.4, -1.6, 0.8, 0], "50% 0"); jolt("s4-in", 10.82, 14);
    pose3("ll4", L4, "stand", 0); pose3("ll4", L4, "up", 10.82); eyes("ll4", [0, 0, -13, 0], [11.7, 4, -13, 0], [12.65, 4, -13, 0.6], [13.4, -8, -12, 0], [14.1, 13, -11, 0], [16.0, 13, -6, 0.2], [17.3, 0, -13, 0]); mouth("ll4", [0, 0.6], [10.82, 1.6], [11.6, 0.8], [12.65, 0.3], [13.4, 1.2], [14.2, 0.4], [15.2, 1.0], [16.5, 1.5], [17.35, 0.5]); hop("ll4", 10.82, 2, 34); pose3("ll4", L4, "stand", 11.6); pose3("ll4", L4, "shrug", 13.42); pose3("ll4", L4, "stand", 14.2); pose3("ll4", L4, "shrug", 16.45); blink("ll4", 12.2, 17.0);
    swap(["h4a", "h4b"], 11.66); slap("h4c", 11.74, -1.6); wob("pg45", 11.9, [4, -4, 3, 0], "50% 0"); slap("em4", 12.6, 0); P.set("#pg45-n, #pg45-rm", { opacity: 0 }, 12.6); [[13.34, 8, 0, 4], [13.42, 26, -20, 14], [13.5, 90, -10, 30], [13.59, 190, 50, 62], [13.67, 330, 160, 100], [13.75, 520, 330, 150], [13.84, 760, 540, 200], [13.92, 1100, 800, 260]].forEach(([t, x, y, r]) => P.set("#pg45, #em4", { x, y, rotation: r, transformOrigin: "50% 0" }, t)); P.set("#pg45, #em4", { opacity: 0 }, 14.0);
    swap(["h4c"], 14.06); slap("h4d", 14.14, 1.2); [[0, 3, 14.94], [1, 7, 15.67], [2, 11, 16.36]].forEach(([k, n, t]) => { slap("lb4" + k, t, -7); jolt("s4-in", t + 0.03, 9); gsap.set("#hn4" + k, { x: 700 }); [[0.25, 420], [0.33, 120], [0.42, 0], [0.5, -6]].forEach(([d, x]) => P.set("#hn4" + k, { x }, t + d)); [[0.59, 60], [0.67, 230], [0.75, 520], [0.84, 900]].forEach(([d, x], i) => { P.set("#hn4" + k, { x: x - 6 }, t + d); P.set(`#pg4${n}, #lb4${k}`, { x, rotation: 3 + i * 3 }, t + d); }); P.set(`#pg4${n}, #lb4${k}`, { opacity: 0 }, t + 0.92); });
    swap(["h4d"], 17.24); slap("h4e", 17.32, -2); jolt("s4-in", 17.36, 22); [0, 1, 2, 4, 6, 8, 9, 10].forEach((n, i) => wob("pg4" + n, 17.4 + i * 0.04, [5, -4, 2, 0], "50% 0"));

    // 5. to scale: eight months of rent, and a loan that wants 11.6
    const L5 = ["stand", "shrug", "point"], chew = (t0, t1) => { for (let t = t0, i = 0; t < t1; t += 2 * W12, i++) { mouth("bk5", [t, i % 2 ? 0.35 : 1.15]); } }; for (let n = 0; n < 8; n++) drop("pg5" + n, 18.26 + n * 0.05, 120, 0); slap("h5a", 18.12, -2); slap("h5b", 18.92, 1.3); gsap.set("#ln5", { clipPath: "inset(-20px 100% -20px -20px)" }); for (let i = 1; i <= 12; i++) P.set("#ln5", { clipPath: `inset(-20px ${(100 - (100 * i) / 12).toFixed(1)}% -20px -20px)` }, 18.5 + i * 0.066); P.set("#ln5", { clipPath: "none" }, 19.36); jolt("s5-in", 19.34, 20); draw("br5a", 19.5, 0.3);
    eyes("bk5", [0, 0, -13, 0], [20.2, 12, -10, 0.2], [21.7, 12, 0, 0], [23.0, 0, 0, 0.8]); mouth("bk5", [0, 0.4]); chew(18.3, 19.6); mouth("bk5", [19.7, 0.7]); squash("bk5", 19.32, 0.08);
    pose3("ll5", L5, "stand", 0); eyes("ll5", [0, -4, -12, 0], [19.4, 0, 0, 0], [20.2, -4, -12, 0], [20.88, 0, 0, 0], [21.7, 8, 10, 0.2], [22.9, 0, 0, 0.8]); mouth("ll5", [0, 0.6], [19.4, 0.3], [20.88, 1.8], [21.7, 0.8], [22.9, 0.4]); pose3("ll5", L5, "shrug", 20.88); pose3("ll5", L5, "point", 21.75); blink("ll5", 19.9, 22.4); [[-34, -5], [6, 3], [0, 0]].forEach(([y, r], i) => P.set("#ll5", { y, rotation: r }, 20.88 + i * W12));
    swap(["h5a", "h5b"], 20.14); slap("h5c", 20.24, -2); gsap.set("#gp5", { opacity: 0 }); [[0.05, 1], [1.12, 0.9], [0.96, 1.05], [1, 1]].forEach(([x, y], i) => P.set("#gp5", { opacity: 1, scaleX: x, scaleY: y, transformOrigin: "0% 50%" }, 20.44 + i * W12)); punch("gp5t", 20.88); jolt("s5-in", 20.9, 22); slap("h5d", 21.78, 1.4);
    P.set("#gp5t", { opacity: 0 }, 21.72); for (let n = 0; n < 12; n++) { const dx = 924 - (704 + (n % 6) * 45), dy = 1520 - (672 + Math.floor(n / 6) * 72), t = 21.7 + n * 0.1; gsap.set("#cn5" + n, { opacity: 0 }); [0, 0.25, 0.5, 0.75, 1].forEach((f, i) => P.set("#cn5" + n, { opacity: 1, x: dx * (1 - f), y: dy * (1 - f) - 150 * Math.sin(Math.PI * f), rotation: f * 360, scale: 1 + 0.5 * Math.sin(Math.PI * f) }, t + i * W12)); if (n % 3 === 0) squash("pc5", t, 0.1); }

    // 6. the loan gets shorter
    const L6 = ["stand", "up", "shrug"]; drop("ls6", 23.72, 700, 0); P.set("#ct6", { opacity: 0 }, 0); slap("ct6", 24.9, 0); slap("h6a", 23.96, -2); swap(["h6a"], 25.72); slap("h6b", 26.1, -1.6); slap("h6c", 27.62, 1.2); draw("dl6a", 25.2, 0.4);
    gsap.set("#sc6", { x: 420, rotation: -90 }); const snip = (t, open) => { P.set("#sc6o", { opacity: open ? 1 : 0 }, t); P.set("#sc6c", { opacity: open ? 0 : 1 }, t); }; [[25.5, 300], [25.67, 180], [26.4, 150], [26.9, 120], [27.2, 60], [27.34, -40], [27.5, -120]].forEach(([t, x], i) => { P.set("#sc6", { x }, t); snip(t, i % 2 === 0); }); snip(27.6, true); snip(27.68, false); [[27.76, 0], [27.84, 200], [27.92, 460]].forEach(([t, x]) => P.set("#sc6", { x }, t)); P.set("#dl6a", { opacity: 0 }, 27.6);
    [[27.68, 0, 24, -3], [27.76, -40, 60, -9], [27.84, -150, 20, -16], [27.92, -290, 60, -10], [28.0, -430, 190, 5], [28.09, -492, 270, -4], [28.17, -486, 250, -2]].forEach(([t, x, y, r]) => P.set("#ct6", { x, y, rotation: r }, t)); jolt("s6-in", 27.68, 20); P.set("#ls6", { y: 0, scaleY: 0.985 }, 27.68).set("#ls6", { scaleY: 1.01 }, 27.76).set("#ls6", { scaleY: 1 }, 27.84);
    for (let i = 0; i <= 6; i++) P.set("#ls6t", { textContent: "RM" + rm(450000 - Math.round((6275 * i) / 6)) }, 27.68 + i * W12); punch("ls6t", 28.2);
    pose3("ll6", L6, "stand", 0); eyes("ll6", [0, 0, 0, 0.9], [24.26, 10, -9, 0], [25.4, 13, 0, 0], [27.7, 4, -13, 0], [28.1, 0, 0, 0]); mouth("ll6", [0, 0.4], [24.26, 1.2], [25.4, 0.7], [26.1, 1.1], [27.7, 1.7]); pose3("ll6", L6, "shrug", 24.26); pose3("ll6", L6, "stand", 25.4); pose3("ll6", L6, "up", 27.76); blink("ll6", 25.0, 26.7); hop("ll6", 28.1, 1, 24);

    // 7. the list: one crossed out, one kept, three added
    const L7 = ["stand", "point", "up"], write = (n, t, d) => { gsap.set("#li7" + n, { clipPath: "inset(-10% 100% -10% 0%)" }); const m = Math.round(d * 12); for (let i = 1; i <= m; i++) P.set("#li7" + n, { clipPath: `inset(-10% ${(100 - (100 * i) / m).toFixed(1)}% -10% 0%)` }, t + i * W12); };
    slap("h7a", 28.72, -2); slap("h7b", 29.24, 1.3); jolt("s7-in", 29.28, 14); draw("cr7", 28.95, 0.25); draw("tk7", 29.62, 0.2); [[2, 31.3, 1.1], [3, 33.9, 1.0], [4, 35.95, 0.6]].forEach((q) => write(...q)); draw("tk71", 33.2, 0.2); draw("tk72", 35.45, 0.2); draw("tk73", 36.86, 0.2);
    const pen = (t0, t1, y, w) => { for (let t = t0, i = 0; t < t1; t += W12, i++) P.set("#pn7", { opacity: 1, x: 208 + (w * (t - t0)) / (t1 - t0), y: y + (i % 2 ? 14 : 0), rotation: 32 }, t); P.set("#pn7", { opacity: 0 }, t1); };
    gsap.set("#pn7", { opacity: 0 }); pen(31.3, 32.5, 0, 600); pen(33.9, 35.0, 96, 660); pen(35.95, 36.6, 192, 460);
    ["as7", "pg7", "pc7"].forEach((s) => gsap.set($(s), { opacity: 0 })); slap("as7", 31.72, -3); draw("as7x", 32.72, 0.2); punch("as7b", 32.95); swap(["as7", "as7x"], 33.86); slap("pg7", 34.0, 3); wob("pg7", 35.2, [6, -5, 3, 3], "50% 0"); swap(["pg7"], 35.94); big("pc7", 36.0); for (let n = 0; n < 6; n++) { gsap.set("#cn7" + n, { opacity: 0 }); const t = 36.2 + n * 0.14; [-330, -200, -60, 40].forEach((y, i) => P.set("#cn7" + n, { opacity: i < 3 ? 1 : 0, y, rotation: i * 50 }, t + i * W12)); }
    pose3("ll7", L7, "stand", 0); eyes("ll7", [0, 0, -13, 0], [28.95, 6, -13, 0.8], [29.62, 6, -13, 0], [30.2, 0, 0, 0], [31.3, 8, -13, 0], [31.8, 13, 0, 0], [33.2, 8, -13, 0], [34.1, 13, 0, 0], [35.4, 8, -13, 0], [36.1, 13, 6, 0], [36.95, 0, 0, 0]); mouth("ll7", [0, 0.6], [28.95, 0.3], [29.62, 1.5], [30.3, 1.0], [31.0, 0.6], [32.95, 1.4], [33.8, 0.6], [35.2, 1.2], [36.2, 1.5]); pose3("ll7", L7, "up", 29.62); pose3("ll7", L7, "point", 31.0); pose3("ll7", L7, "up", 36.95); hop("ll7", 29.62, 1, 26); hop("ll7", 36.95, 1, 30); blink("ll7", 30.6, 33.6, 35.7);

    // 8. the eight pages that are left spell LANDLORD
    const L8 = ["stand", "up", "point"]; slap("c8a", 37.55, -2); for (let n = 0; n < 8; n++) { drop("pg8" + n, 37.42 + n * 0.02, 160, 0); const t = 37.84 + n * 0.075; [0.5, 0.05].forEach((k, i) => P.set("#pg8" + n, { scaleX: k, transformOrigin: "50% 0" }, t + i * W12)); P.set(`#pg8${n}-n, #pg8${n}-rm`, { opacity: 0 }, t + 2 * W12).set(`#pg8${n}-l`, { opacity: 1 }, t + 2 * W12); [0.6, 1.1, 1].forEach((k, i) => P.set("#pg8" + n, { scaleX: k }, t + (2 + i) * W12)); [39.0, 40.0].forEach((u) => P.set("#pg8" + n, { y: -20 }, u + n * 0.05).set("#pg8" + n, { y: 0 }, u + n * 0.05 + 2 * W12)); } jolt("s8-in", 38.6, 18); slap("n8a", 38.85, -1);
    pose3("ll8", L8, "stand", 0); pose3("ll8", L8, "point", 37.7); pose3("ll8", L8, "up", 39.9); gsap.set("#ll8", { x: 0 }); eyes("ll8", [0, 0, 0, 0.3], [37.7, 4, -13, 0], [38.8, 0, 0, 0], [39.9, 0, -8, 0]); say("ll8", 37.55, 40.5, 0.5, 1.4); blink("ll8", 39.2); hop("ll8", 39.95, 2, 30);
    gsap.set("#hn8", { y: 900 }); P.to("#hn8", { y: 0, duration: 0.34, ease: "back.out(1.3)" }, 37.7); [38.3, 38.9, 39.5, 40.1].forEach((t) => P.set("#hn8", { y: -60 }, t).set("#hn8", { y: 0 }, t + 2 * W12));
