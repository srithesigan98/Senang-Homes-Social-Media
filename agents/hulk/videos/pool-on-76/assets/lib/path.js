/* Camera path + timing for "This pool is 76 metres long". Shared by the 3D renderer (tools/film.html) and the text overlays (compositions/words.html).
   Metres; x along the pool, y up, z towards the viewer (the open side). Time in film seconds. The model is indicative: nothing here is the developer's drawing. */
(function (g) {
  const F = { fps: 30, dur: 33.3 };
  // --- the building: 8 podium levels and 67 above; the pool deck is level 76, with two more on top
  F.POD = 8; F.PH = 4.2; F.TH = 3.3; F.TOP = 75; F.DK = F.POD * F.PH + (F.TOP - F.POD) * F.TH; F.LV = 5;     // DK: height of the pool deck; LV: height of the levels above it
  const D = F.DK; F.P0 = -38; F.P1 = 38; F.PZ = 7.2; F.PW = 8.4; F.OZ = 28.6; F.OW = 25;                      // the pool: its two ends, its middle line, its width; the Olympic pool beside it
  // --- camera keys: t, target x,y,z, view bearing (90 looks along the pool), camera height angle, distance, vertical fov. The camera always orbits its target.
  const HOOK = [-14, D, 8.6, 85, 20.5, 52.3, 46], V = [1.1, 0, 0, -.5, .1, -.35, 0], off = (k, s) => [k, ...HOOK.map((h, i) => h + V[i] * s)];
  const A = [off(-2, -2), off(0, 0), off(1.9, 1.9),
    [2.85, -8, D - 22, 6, 52, 9, 200, 42], [3.6, 0, D - 68, 0, 42, 5, 575, 40], [4.05, 0, D - 72, 0, 40, 5, 615, 40], [4.75, 1, D - 34, 6, 60, 24, 370, 40],
    [5.7, 3, D, 13, 83, 52, 150, 40], [7.7, 11, D, 19, 87, 54, 154, 40], [9.8, 15, D, 19, 88.5, 52, 138, 40], [11.4, 21, D, 17, 87, 49, 124, 40],
    [12.7, 0, 200, 0, 30, 3, 660, 36], [15.1, 0, 203, 0, 22, 4, 610, 36],
    [16.6, -25, D + 1.4, -5, 52, 27, 50, 40], [17.6, -25, D + 1.8, -5, 47, 26, 47, 40], [18.9, -24, D + 16.4, -5, 41, 23, 47, 40], [19.8, -24, D + 16.8, -5, 37, 22, 47, 40], [21.0, -23, D + 32, -5, 32, 15, 50, 40], [21.7, -23, D + 35, -5, 30, 6, 56, 42],
    [23.2, 0, 209, 0, -14, .5, 780, 32], [25.8, 0, 210, 0, -4, 0, 760, 32], [28.9, 0, 206, 0, 12, 1, 730, 32],
    [30.6, -20, D - 6, 7, 62, 15, 120, 42], off(32.0, -1.3), off(33.3, 0), off(35.3, 2)];
  const polar = k => [k[0], k[1], k[2], k[3], k[4] * Math.PI / 180, k[5] * Math.PI / 180, Math.log(k[6]), k[7]];
  function mono(K, c) {
    const n = K.length, x = K.map(k => k[0]), y = K.map(k => k[c]), d = [], m = []; for (let i = 0; i < n - 1; i++) d[i] = (y[i + 1] - y[i]) / (x[i + 1] - x[i]);
    m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) { if (d[i - 1] * d[i] <= 0) m[i] = 0; else { const h0 = x[i] - x[i - 1], h1 = x[i + 1] - x[i], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]); } }
    return t => { let i = 0; while (i < n - 2 && t > x[i + 1]) i++; const h = x[i + 1] - x[i], s = Math.max(0, Math.min(1, (t - x[i]) / h)), s2 = s * s, s3 = s2 * s;
      return (2 * s3 - 3 * s2 + 1) * y[i] + (s3 - 2 * s2 + s) * h * m[i] + (-2 * s3 + 3 * s2) * y[i + 1] + (s3 - s2) * h * m[i + 1]; };
  }
  const G = [...Array(25)].map((_, i) => (i - 12) / 12 * .62), W = G.map(u => Math.exp(-u * u / (2 * .24 * .24))), WS = W.reduce((a, b) => a + b, 0);
  const PK = A.map(polar), f7 = [1, 2, 3, 4, 5, 6, 7].map(c => mono(PK, c)), S = t => f7.map(q => G.reduce((a, u, i) => a + q(t + u) * W[i], 0) / WS);
  F.cam = t => { const [x, y, z, b, e, l, fov] = S(t), L = Math.exp(l); return { p: [x - Math.sin(b) * Math.cos(e) * L, y + Math.sin(e) * L, z + Math.cos(b) * Math.cos(e) * L], t: [x, y, z], fov, b, e, L }; };
  const cl = (t, a, b) => { const s = Math.max(0, Math.min(1, (t - a) / (b - a))); return s * s * (3 - 2 * s); }; F.ease = cl;
  // --- what happens when
  F.HIT = 15.09;                                                                     // the towers reach the pool
  F.build = t => t < 24 ? cl(t, 12.15, F.HIT + .1) : 1 - cl(t, 30.0, 31.2);
  F.jolt = t => t < F.HIT ? 0 : .34 * Math.exp(-(t - F.HIT) * 5) * Math.sin((t - F.HIT) * 21);
  F.oly = t => t < 9 ? 1 - cl(t, 6.45, 7.62) ** .8 : cl(t, 11.45, 12.3) ** 2;       // the Olympic pool: 0 beside ours, 1 far below
  F.open = t => cl(t, 15.75, 16.75) * (1 - cl(t, 21.9, 22.8));                       // the top three levels come apart
  F.line = t => t < 5 ? cl(t, .35, 1.75) * (1 - cl(t, 2.5, 2.9)) : cl(t, 4.75, 5.6) * (1 - cl(t, 11.6, 12.0));   // 76 m
  F.l50 = t => cl(t, 8.2, 8.95) * (1 - cl(t, 11.5, 11.8)); F.l26 = t => cl(t, 10.05, 10.85) * (1 - cl(t, 11.5, 11.8));
  F.drop = t => cl(t, 2.35, 3.45) * (1 - cl(t, 4.3, 4.8)); F.back = t => cl(t, 29.7, 31.1) * (1 - cl(t, 32.2, 32.6));
  F.crane = t => cl(t, 24.0, 25.0) * (1 - cl(t, 29.6, 30.4));
  // --- the swimmer: one length in the film; the dive at the end lands on frame 0
  F.U0 = -34.4; F.SP = 4.7; F.WALL = 9.75; F.DIVE = F.dur - .56;
  F.swim = t => { const u = F.U0 + F.SP * t; return u < F.P1 - 1 ? { u, s: 1 } : null; };
  F.rival = t => t < 6.3 || t > 12.3 ? null : t < F.WALL ? { u: 11.3 - F.SP * (F.WALL - t), s: 1 } : { u: 11.3 - .7 * cl(t, F.WALL, F.WALL + .35), s: 0 };
  F.dive = t => { if (t < 28) return null; const k = Math.max(0, (t - F.DIVE) / (F.dur - F.DIVE)); return { k, u: F.P0 - .9 + (F.U0 - F.P0 + .9) * k, y: .75 * (1 - k) + 4 * 1.15 * k * (1 - k), a: k <= 0 ? 0 : -(.55 + 1.35 * Math.min(1, k * 1.05)) }; };
  // world -> 1080x1920 screen px; null when behind the camera
  F.project = (t, w) => { if (typeof w === 'function') w = w(t); const c = F.cam(t), sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nor = a => { const l = Math.hypot(...a); return a.map(v => v / l); }, cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const f = nor(sub(c.t, c.p)), r = nor(cr(f, [0, 1, 0])), u = cr(r, f), d = sub(w, c.p), z = dot(d, f); if (z < 1) return null; const k = 960 / Math.tan(c.fov * Math.PI / 360) / z; return { x: 540 + dot(d, r) * k, y: 960 - dot(d, u) * k, z }; };
  // --- places the overlays point at
  F.PLACE = { m76: t => [F.P0 + 76 * Math.max(.02, F.line(t)) / (t < 5 ? 1 : 2), F.DK + .4, 2.1], deck: () => [-30, F.DK - 1, 13.4], o50: () => [-13, F.DK + .5, 13.9], o26: () => [25, F.DK + .5, 13.9],
    onsen: () => [-25, F.DK + 1, -3.5], gym: t => [-23, F.DK + F.LV + 10 * F.open(t) + 1.5, -3.5], top: t => [-24, F.DK + 2 * F.LV + 20 * F.open(t) + 1.6, -4.5], roof: () => [0, F.DK + 14, 0], back: () => [-6, F.DK + .5, 2.1] };
  g.FILM = F;
})(typeof window !== 'undefined' ? window : globalThis);
