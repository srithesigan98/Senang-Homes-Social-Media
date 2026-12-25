/* Camera path + timing for "Court in the sky". Shared by the 3D renderer (tools/film.html) and the text overlays (compositions/words.html).
   Metres; x east, y up, z south; origin in the middle of the Beverly plot. Time in film seconds. */
(function (g) {
  const F = { fps: 30, dur: 33 };
  // --- the building: 8 podium levels and 45 above, the court deck is level 52 of 53
  F.POD = 8; F.PH = 4.2; F.TH = 3.35; F.TOP = 51; F.DK = F.POD * F.PH + (F.TOP - F.POD) * F.TH;       // deck height
  const TA = -10 * Math.PI / 180, TC = [-1, 3]; F.TA = TA; F.TC = TC;
  F.loc = (u, v, y) => [TC[0] + u * Math.cos(TA) - v * Math.sin(TA), y, -(TC[1] + u * Math.sin(TA) + v * Math.cos(TA))];   // u along the slab, v towards the back
  F.CU = -13.2; F.CV = -6.6; F.CL = 17; F.CW = 9;                                                          // court centre and size on the deck
  const C = F.loc(F.CU, F.CV, F.DK);
  // --- camera keys: t, target x,y,z, view bearing (degrees from north), camera height angle, distance, vertical fov. The camera always orbits its target.
  const HOOK = [C[0] + .6, F.DK + 4.7, C[2] - .3, 78, 12.5, 45, 42], V = [0, 0, 0, .35, .05, -.55, 0];                 // the opening frame, and where the film ends; V: drift at the loop point
  const off = (k, s) => [k, ...HOOK.map((h, i) => h + V[i] * s)], I = F.loc(.2, -18.5, F.DK - 2);
  const A = [off(-2, -2), off(0, 0), off(2.25, 2.25),
    [3.9, -6, 92, 0, 50, 7, 545, 40], [4.8, -6, 72, 0, 46, 13, 510, 39],
    [6.3, -2, 4, -4, 28, 33, 262, 38], [8.6, 2, 4, -6, 22, 36, 250, 38],
    [10.2, 66, 0, -96, 25, 46, 520, 40], [11.5, 190, 0, -112, 25, 54, 660, 41], [13.0, 290, 0, -122, 25, 56, 740, 41],
    [14.7, 0, 104, 0, 40, 3, 500, 34], [17.4, 0, 122, 0, 33, 4, 430, 34],
    [18.9, C[0] + 2.5, F.DK + 1, C[2] - 1.5, 26, 27, 56, 38], [20.3, C[0] + 11, F.DK + .5, C[2] - .5, 14, 28, 68, 38], [21.6, I[0] + 1, I[1] + .6, I[2], 7, 36, 50, 37], [23.0, I[0] + 1.6, I[1] + .6, I[2], 0, 35, 48, 37],
    [24.7, 0, 130, 0, -13, -.5, 575, 31], [28.0, 0, 130, 0, 1, 0, 560, 31], [30.3, 0, 131, 0, 14, 1, 540, 32],
    off(32.4, -.6), off(33, 0), off(35, 2)];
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
  F.G = 2.1;                                                                        // how fast the top floor falls away at the end
  F.HIT = 17.35;                                                                    // the deck clicks in under the court
  F.build = t => t < 24 ? cl(t, 13.75, F.HIT + .1) : 1 - cl(t, 30.75, 32.35);
  F.crown = t => t < 24 ? cl(t, F.HIT, F.HIT + .95) : 1 - cl(t, 30.6, 31.0);
  F.deck = t => t < 24 ? 1 - cl(t, F.HIT - .75, F.HIT) ** .6 : Math.max(0, t - 30.85) ** 2 * F.G;   // 0 in place, 1 dropped away
  F.jolt = t => t < F.HIT ? 0 : .34 * Math.exp(-(t - F.HIT) * 5) * Math.sin((t - F.HIT) * 21);
  F.LOST = 2.15; F.LAND = 4.7; F.fallOn = t => t >= F.LOST && t < 14.4; F.rally = t => t < F.LOST || (t > 17.6 && t < 21.0) || t > 30.7;     // the ball that goes over the edge
  F.plot = t => t < 31 ? cl(t, F.LAND, F.LAND + .8) : 1 - cl(t, 31.0, 31.9);
  F.mall = t => cl(t, 9.1, 9.9) * (1 - cl(t, 13.2, 13.9)); F.way1 = t => t < 14 ? cl(t, 9.05, 10.1) : 0; F.way2 = t => t < 14 ? cl(t, 10.9, 12.5) : 0;
  F.drawer = t => cl(t, 20.8, 21.45) * (1 - cl(t, 23.0, 23.6));
  // --- the rally: one hit every 1.1 s, 30 hits in the film, so the last one runs into the first
  F.P = 1.1; F.HITS = 30; F.T0 = .28; const lat = k => 2.3 * Math.sin(k * 2.399 * ((k % 30) ? 1 : 1)) , LAT = [...Array(30)].map((_, k) => lat(k)); F.lat = k => LAT[((k % 30) + 30) % 30];
  F.ball = t => { const q = (t - F.T0) / F.P, k = Math.floor(q), s = q - k, side = k % 2 === 0 || k % 2 === -0 ? -1 : 1, u0 = side * 6.9, u1 = -side * 6.9, b = .7, ub = u0 + (u1 - u0) * .84;
    const v = F.lat(k) + (F.lat(k + 1) - F.lat(k)) * s, u = s < b ? u0 + (ub - u0) * s / b : ub + (u1 - ub) * (s - b) / (1 - b), h = s < b ? 1.15 * (1 - s / b) + 4 * 2.5 * (s / b) * (1 - s / b) : 1.15 * (s - b) / (1 - b) + 4 * .55 * (s - b) / (1 - b) * (1 - (s - b) / (1 - b)); return [u, v, h + .22]; };
  { const G = 60, q = F.LOST, top = 1.0, v0 = Math.sqrt(2 * G * top), b0 = [F.CU - 6.9 + 13.8 * .16, F.CV + F.lat(1) + (F.lat(2) - F.lat(1)) * .7], h0 = F.DK + .235, T1 = (v0 + Math.sqrt(v0 * v0 + 2 * G * (h0 - 2))) / G; F.LAND = q + T1;   // off the near end, 52 storeys down, three bounces on the plot
    F.fall = t => { const s = t - q, e = 1 - Math.exp(-s * 2.1), u = b0[0] - 8.6 * e, v = b0[1] + 1.5 * e; let y; if (s < T1) y = h0 + v0 * s - G / 2 * s * s; else { let r = s - T1, h = 26; y = 0; for (let i = 0; i < 4; i++) { const d = 2 * Math.sqrt(2 * h / G); if (r < d) { y = 4 * h * (r / d) * (1 - r / d); break; } r -= d; h *= .22; } } const p = F.loc(u, v, y); return p; }; }
  F.player = (t, i) => { const q = (t - F.T0) / F.P - i, k = Math.floor(q / 2), s = (q / 2 - k) * F.P * 2, n = 2 * k + i, m = cl(s, .3, 1.7), v = F.lat(n) + (F.lat(n + 2) - F.lat(n)) * m;       // i 0: near end, hits the even balls
    const sw = s < .35 ? 1 - cl(s, 0, .35) * .75 : s > 1.75 ? -1 + 2 * cl(s, 1.75 + .27, 2.2) - 0 : .25 - 1.25 * cl(s, .7, 1.75); return { v, sw, hop: .16 * Math.abs(Math.sin(m * Math.PI * 3)) * (m > 0 && m < 1 ? 1 : 0) }; };
  // world -> 1080x1920 screen px; null when behind the camera
  F.project = (t, w) => { const c = F.cam(t), sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nor = a => { const l = Math.hypot(...a); return a.map(v => v / l); }, cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const f = nor(sub(c.t, c.p)), r = nor(cr(f, [0, 1, 0])), u = cr(r, f), d = sub(w, c.p), z = dot(d, f); if (z < 1) return null; const k = 960 / Math.tan(c.fov * Math.PI / 360) / z; return { x: 540 + dot(d, r) * k, y: 960 - dot(d, u) * k, z }; };
  // --- places the overlays point at
  F.PLACE = { court: F.loc(F.CU, F.CV, F.DK), plot: [0, 1, 0], mall: [120, 26, -190], mrt: [423, 8, -178], pool: F.loc(1.5, -8.8, F.DK), ice: F.loc(.2, -19, F.DK - 1.2) };
  g.FILM = F;
})(typeof window !== 'undefined' ? window : globalThis);
