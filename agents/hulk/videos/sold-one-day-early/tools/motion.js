    // Motion for the comic page. Times are film seconds, taken from the voice (tools/lines.tsv, assets/vo/*.words.json).
    const tl = gsap.timeline({ paused: true });
    const F = 1 / 30, $ = (s) => "#" + s;
    const COL = { p1: [0, 0], p2: [1, 0], p3: [2, 0], p4: [2, 1], p5: [1, 1], p6: [0, 1], p7: [0, 2], p8: [1, 2], p9: [2, 2], p10: [2, 3], p11: [1, 3], p12: [0, 3] };
    const at = (p) => ({ x: -1080 * COL[p][0], y: -1920 * COL[p][1], scale: 1 });
    // panels are only painted while the camera can see them
    const show = { p1: [[0, 1.86], [22.8, 99]], p2: [[1.4, 4.86]], p3: [[4.4, 6.5]], p4: [[6.05, 8.46]], p5: [[8.1, 11.62]], p6: [[11.2, 13.95]], p7: [[13.55, 15.7]], p8: [[15.3, 17.2]], p9: [[17.0, 18.75]], p10: [[18.35, 20.6]], p11: [[20.2, 24]], p12: [[22.8, 24]] };
    for (const [p, w] of Object.entries(show)) {
      gsap.set($(p), { opacity: w[0][0] === 0 ? 1 : 0 });
      w.forEach(([a, b]) => { if (a > 0) tl.set($(p), { opacity: 1 }, a); if (b < 90) tl.set($(p), { opacity: 0 }, b); });
      if (p !== "p1" && p !== "p11" && p !== "p12") tl.set($(p), { opacity: 1 }, 22.8);
    }
    const cam = "#cam", go = (p, t, d = 0.3, ease = "expo.inOut") => tl.to(cam, { ...at(p), duration: d, ease }, t);
    const hide = (...s) => s.forEach((q) => gsap.set($(q), { opacity: 0 }));
    // a slam: four drawn poses, on twos, like stamped ink
    const slam = (s, t, r = 0, o = "50% 50%") => { gsap.set($(s), { opacity: 0, transformOrigin: o });
      [[2.1, r - 7], [0.9, r + 3], [1.07, r - 1], [1, r]].forEach(([sc, ro], i) => tl.set($(s), { opacity: 1, scale: sc, rotation: ro, transformOrigin: o }, t + i * 2 * F)); };
    const pop = (s, t, o = "50% 100%") => { gsap.set($(s), { opacity: 0, scale: 0.3, transformOrigin: o }); tl.set($(s), { opacity: 1 }, t); tl.to($(s), { scale: 1, duration: 0.36, ease: "back.out(2.2)" }, t); };
    const jolt = (t, a = 16) => [[-a, a * 0.6], [a * 0.8, -a * 0.5], [-a * 0.4, a * 0.2], [0, 0]].forEach(([x, y], i) => tl.set("#shake", { x, y }, t + i * 2 * F));
    // a take: squash, swap the face, stretch, settle
    const take = (who, from, to, t) => { const h = $(who + "-head"), so = "350 640"; gsap.set($(`${who}-${to}`), { opacity: 0 });
      tl.to(h, { scaleY: 0.88, scaleX: 1.06, svgOrigin: so, duration: 0.1, ease: "power2.in" }, t - 0.1);
      tl.set($(`${who}-${from}`), { opacity: 0 }, t); tl.set($(`${who}-${to}`), { opacity: 1 }, t);
      tl.to(h, { scaleY: 1.07, scaleX: 0.97, svgOrigin: so, duration: 0.1, ease: "power2.out" }, t).to(h, { scaleY: 1, scaleX: 1, svgOrigin: so, duration: 0.3, ease: "elastic.out(1,0.45)" }, t + 0.1); };
    const nod = (who, t, list, so = "350 640") => list.forEach(([dt, r]) => tl.to($(who + "-head"), { rotation: r, svgOrigin: so, duration: 0.16, ease: "power2.inOut" }, t + dt));
    const spin = (p, t, d, o, dir = 1) => tl.to($(p + "-rays"), { rotation: dir * d * 5, svgOrigin: o, duration: d, ease: `steps(${Math.round(d * 12)})` }, t);
    gsap.set("#a8-worry-pup", { y: -26, x: -6 });
    const blink = (g, t) => { tl.set($(g + "-eyes"), { scaleY: 0.08, svgOrigin: "350 340" }, t); tl.set($(g + "-eyes"), { scaleY: 1, svgOrigin: "350 340" }, t + 3 * F); };
    const draw = (s, t, d, len, ease = "none") => { gsap.set($(s), { strokeDasharray: len, strokeDashoffset: len }); tl.to($(s), { strokeDashoffset: 0, duration: d, ease }, t); };

    // 1 hook
    spin("p1", 0, 1.8, "540 900");
    for (let i = 0; i < 9; i++) tl.set("#a1-head", { rotation: [2.5, -2.5, 2, -2, 1.5, -1.5, 1, -1, 0][i], svgOrigin: "350 640" }, 0.13 + i * 0.1);
    for (let i = 0; i < 8; i++) { tl.set("#a1-al", { y: i % 2 ? 0 : -14 }, 0.16 + i * 0.12); tl.set("#a1-ar", { y: i % 2 ? -14 : 0 }, 0.16 + i * 0.12); }
    [[1.12, -3], [0.97, 1.5], [1.03, -0.5], [1, 0]].forEach(([s, r], i) => tl.set("#t1b", { scale: s, rotation: r, transformOrigin: "50% 50%" }, 0.66 + i * 2 * F));
    slam("price1", 1.06, -5); jolt(1.12, 20);
    tl.to("#a1-sweat", { y: 26, duration: 0.5, ease: "power1.in" }, 0.5).to("#a1-sweat", { y: 0, duration: 0.01 }, 3);
    // 2 same condo, same profit
    go("p2", 1.48); [["a2", 0], ["b2", 0.12]].forEach(([w, d]) => { tl.fromTo($(w), { y: 420 }, { y: 0, duration: 0.42, ease: "back.out(1.5)" }, 1.76 + d); take(w, "smug", "happy", 3.6 + d * 0.7); });
    [["a2", 0], ["b2", 0.07]].forEach(([w, d]) => nod(w, 3.9 + d, [[0, 4], [0.18, -4], [0.36, 3], [0.54, 0]]));
    [[1.14, 2], [0.97, -1], [1, 0]].forEach(([s, r], i) => tl.set("#t2", { scale: s, rotation: r, transformOrigin: "50% 50%" }, 2.4 + i * 2 * F));
    // the two sellers catch each other's eye in the pause
    tl.to("#a2-smug-pup", { x: 14, duration: 0.1 }, 2.72).to("#b2-smug-pup", { x: -34, duration: 0.1 }, 2.92);
    tl.to("#a2-head", { rotation: 7, svgOrigin: "350 640", duration: 0.2, ease: "power2.out" }, 2.72).to("#b2-head", { rotation: -7, svgOrigin: "350 640", duration: 0.2, ease: "power2.out" }, 2.94);
    [0, 0.2].forEach((d) => { tl.to("#a2-smug-brow", { y: -22, duration: 0.08 }, 3.04 + d).to("#a2-smug-brow", { y: 0, duration: 0.08 }, 3.12 + d); });
    tl.to("#a2-head", { rotation: 0, svgOrigin: "350 640", duration: 0.12 }, 3.42).to("#b2-head", { rotation: 0, svgOrigin: "350 640", duration: 0.12 }, 3.48);
    slam("profit", 3.56, -3); jolt(3.62, 12);
    for (let i = 0; i < 8; i++) { gsap.set($("n" + i), { opacity: 0 }); tl.set($("n" + i), { opacity: 1 }, 3.58); tl.fromTo($("n" + i), { x: (470 - [150, 300, 470, 640, 820, 930, 210, 870][i]) * 0.8, y: -120, rotation: -90 + i * 25, scale: 0.4 }, { x: 0, y: 40 + (i % 3) * 30, rotation: (i % 2 ? 1 : -1) * 24, scale: 1, duration: 0.9 + (i % 3) * 0.12, ease: "power3.out" }, 3.58 + i * 0.02); }
    // 3 a day later
    go("p3", 4.5, 0.28); spin("p3", 4.5, 1.9, "700 900", -1); nod("b3", 4.86, [[0, -3], [0.2, 3], [0.42, 0]]);
    tl.to("#cal3-10", { rotation: -10, svgOrigin: "126 446", duration: 0.12, ease: "power2.in" }, 5.28).to("#cal3-10", { x: -330, y: 900, rotation: -80, duration: 0.5, ease: "power2.in" }, 5.4);
    slam("t3", 5.55, -5); take("b3", "happy", "smug", 5.7); [0, 0.14].forEach((d) => { tl.to("#b3-smug-brow", { y: -20, duration: 0.07 }, 5.86 + d * 1.4).to("#b3-smug-brow", { y: 0, duration: 0.07 }, 5.93 + d * 1.4); });
    // 4 the split, then WHY
    go("p4", 6.16, 0.26, "power3.inOut"); spin("p4", 6.1, 2.1, "330 560"); hide("tag4a"); take("a4", "happy", "shock", 6.98); slam("tag4b", 6.62, 0, "80% 100%"); slam("tag4a", 6.98, 3);
    take("b4", "smug", "happy", 7.12); for (let i = 0; i < 6; i++) tl.set("#a4-head", { rotation: i % 2 ? -2 : 2, svgOrigin: "350 640" }, 7.34 + i * 0.09); tl.set("#a4-head", { rotation: 0, svgOrigin: "350 640" }, 7.9);
    gsap.set("#flood", { opacity: 0, transformOrigin: "50% 50%" });
    [[0.35, -20], [1.12, 6], [0.96, -3], [1, -2]].forEach(([s, r], i) => tl.set("#flood", { opacity: 1, scale: s, rotation: r }, 7.74 + i * 2 * F)); jolt(7.78, 18);
    tl.to("#flood", { scale: 5.2, rotation: 12, duration: 0.3, ease: "power3.in" }, 8.1).to("#why", { opacity: 0, duration: 0.1 }, 8.2);
    tl.set(cam, at("p5"), 8.4).set("#flood", { opacity: 0 }, 8.42);
    // 5 year five: 15%
    spin("p5", 8.3, 3.3, "420 1000"); [[1.5, -6], [0.94, 2], [1.03, -1], [1, 0]].forEach(([s, r], i) => tl.set("#t5", { scale: s, rotation: r, transformOrigin: "50% 50%" }, 8.44 + i * 2 * F));
    blink("a5-worry", 8.9); tl.to("#a5-worry-pup", { x: 26, y: -22, duration: 0.12 }, 9.1);
    tl.fromTo("#ta5", { x: 620 }, { x: 0, duration: 0.42, ease: "power3.out" }, 9.12); hide("g5a", "g5b"); slam("pct5", 9.72, 4); jolt(9.78, 18);
    tl.set(["#g5a", "#g5b"], { opacity: 1 }, 9.72).set(["#m5-8", "#m5-6"], { opacity: 0 }, 9.72);
    tl.to("#ta5", { x: -26, duration: 0.1, ease: "power2.out" }, 9.62).to("#ta5", { x: 660, y: -60, duration: 0.7, ease: "power2.in" }, 10.0);
    take("a5", "worry", "cry", 9.86); gsap.set(["#a5-al", "#a5-ar"], { y: 760 }); tl.to("#a5-al", { y: 0, duration: 0.3, ease: "back.out(1.6)" }, 9.86).to("#a5-ar", { y: 0, duration: 0.3, ease: "back.out(1.6)" }, 9.94);
    for (let i = 0; i < 10; i++) { tl.to("#a5-al", { rotation: i % 2 ? -5 : 5, svgOrigin: "160 1960", duration: 0.12 }, 10.2 + i * 0.12); tl.to("#a5-ar", { rotation: i % 2 ? 4 : -6, svgOrigin: "650 1960", duration: 0.12 }, 10.26 + i * 0.12); }
    pop("bill5", 10.3, "0% 100%");
    // 6 year six: nothing
    go("p6", 11.28, 0.28); spin("p6", 11.2, 2.8, "420 1000", -1); [[1.4, 5], [0.95, -2], [1, 0]].forEach(([s, r], i) => tl.set("#t6", { scale: s, rotation: r, transformOrigin: "50% 50%" }, 11.88 + i * 2 * F));
    tl.fromTo("#ta6", { x: 620 }, { x: 40, duration: 0.5, ease: "power3.out" }, 12.0).to("#ta6", { x: 90, duration: 0.14, ease: "power2.in" }, 12.62).to("#ta6", { x: -10, duration: 0.12, ease: "power3.in" }, 12.78);
    slam("bonk", 12.9, -6); jolt(12.94, 20); tl.to("#ta6", { x: 700, rotation: 16, duration: 0.4, ease: "power2.out" }, 12.94).to("#bonk", { opacity: 0, duration: 0.01 }, 13.5);
    slam("pct6", 13.14, 4); take("b6", "smug", "happy", 13.1); pop("bill6", 13.22, "0% 100%"); tl.to("#b6-smug-pup", { x: 14, duration: 0.1 }, 12.2);
    // 7 which day?
    go("p7", 13.62, 0.28, "power3.inOut"); spin("p7", 13.6, 2.0, "500 1100"); pop("th7a", 13.98, "90% 100%"); pop("th7b", 14.36, "10% 100%");
    tl.set("#a7-worry-pup", { x: -28, y: -24 }, 14.0).set("#a7-worry-pup", { x: 28, y: -24 }, 14.4).set("#a7-worry-pup", { x: -28, y: -24 }, 14.78).set("#a7-worry-pup", { x: 28, y: -24 }, 15.04);
    nod("a7", 14.0, [[0, -5], [0.38, 5], [0.76, -5], [1.02, 5]]); for (let i = 0; i < 8; i++) tl.set("#q7", { y: i % 2 ? -10 : 0, rotation: i % 2 ? 0.6 : 0, svgOrigin: "540 1200" }, 13.9 + i * 0.17);
    // 8 not the keys
    go("p8", 15.36, 0.28); spin("p8", 15.3, 1.9, "500 760", -1); tl.fromTo("#hand8", { y: -900 }, { y: 0, duration: 0.4, ease: "back.out(1.2)" }, 15.46);
    [[0, 9], [0.26, -8], [0.52, 6], [0.78, -4], [1.04, 2]].forEach(([d, r]) => tl.to("#swing8", { rotation: r, svgOrigin: "500 372", duration: 0.26, ease: "sine.inOut" }, 15.62 + d));
    [0, 0.14, 0.28, 0.42, 0.56].forEach((d, i) => tl.to("#a8-head", { rotation: i === 4 ? 0 : i % 2 ? 6 : -6, svgOrigin: "350 640", duration: 0.13 }, 16.56 + d)); blink("a8-worry", 16.1); slam("x8", 16.62, 0); jolt(16.68, 22); slam("no8", 16.82, -4);
    // 9 the day you sign
    tl.set(cam, at("p9"), 17.14); spin("p9", 17.1, 1.6, "460 700"); tl.fromTo("#spa", { y: 1200, rotation: 12, svgOrigin: "480 740" }, { y: 0, rotation: 0, duration: 0.34, ease: "power4.out" }, 17.14);
    draw("sig9", 17.66, 0.56, 1300); tl.fromTo("#pen9", { x: 620, y: 520 }, { x: 0, y: 0, duration: 0.24, ease: "power3.out" }, 17.4);
    tl.to("#pen9", { keyframes: [{ x: 74, y: -110 }, { x: 70, y: 10 }, { x: 156, y: -56 }, { x: 214, y: -56 }, { x: 264, y: -116 }, { x: 284, y: -16 }, { x: 364, y: -56 }, { x: 424, y: -46 }, { x: 508, y: -56 }], duration: 0.56, ease: "none" }, 17.66).to("#pen9", { x: 760, y: 420, duration: 0.24, ease: "power2.in" }, 18.24);
    draw("ring9", 18.0, 0.22, 1300, "power1.inOut"); slam("ok9", 18.16, -6); jolt(18.22, 12);
    // 10 the building years count
    go("p10", 18.44, 0.26, "power3.inOut"); [1, 2, 3, 4].forEach((n) => { const t = [0, 18.72, 19.0, 19.28, 19.56][n]; gsap.set($("fl" + n), { opacity: 0 }); tl.set($("fl" + n), { opacity: 1 }, t); tl.fromTo($("fl" + n), { y: -260 }, { y: 0, duration: 0.2, ease: "bounce.out" }, t); });
    tl.fromTo("#jib", { rotation: -4, svgOrigin: "800 470" }, { rotation: 4, svgOrigin: "800 470", duration: 1.5, ease: "steps(14)" }, 18.6); slam("t10", 19.02, -2); jolt(19.6, 12);
    // 11 check the date, comment TAX
    go("p11", 20.26, 0.28); spin("p11", 20.2, 3, "500 1000"); tl.fromTo("#cal11w", { y: 1000 }, { y: 0, duration: 0.4, ease: "back.out(1.4)" }, 20.5); draw("ring11", 21.1, 0.24, 900, "power1.inOut");
    take("a11", "worry", "happy", 21.2); pop("cta", 20.86, "40% 100%"); nod("a11", 21.9, [[0, 4], [0.2, -3], [0.42, 3], [0.64, 0]]);
    // Because... pull back to the whole page, dive into panel 1: the last frame is frame 0's framing
    tl.to(cam, { x: 135, y: 0, scale: 0.25, duration: 0.46, ease: "power3.inOut" }, 22.92).to(cam, { ...at("p1"), duration: 0.42, ease: "power3.inOut" }, 23.48);
