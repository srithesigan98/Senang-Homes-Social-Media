/* Camera path + timing for "The Address". Shared by the 3D renderer (tools/film.html) and the text overlays (index.html).
   Metres; x east, y up, z south; origin on Jalan Ampang by the Thai embassy block. Time in film seconds. */
(function (g) {
  const F = { fps: 30, dur: 27.5, cutIn: 15.4, cutOut: 23.1 };
  // t, camera x,y,z, target x,y,z, vertical fov
  const HOOK = [1300, 385, 66, -700, 236, 190, 26];   // the opening frame, and where the film ends
  const V = [-15.2, -2.0, 0.43];                       // drift at the loop point, so last frame -> first frame is one move
  const off = (k, s) => [k, HOOK[0] + V[0] * s, HOOK[1] + V[1] * s, HOOK[2] + V[2] * s, HOOK[3] + V[0] * s, HOOK[4], HOOK[5], HOOK[6]];
  const A = [off(-2, -2), off(0, 0), off(2.05, 2.05),
    [3.6, 1010, 236, 214, 470, 14, 30, 41],
    [6.1, 640, 216, 204, 120, 14, 22, 41],
    [8.7, 330, 322, 336, -900, 262, 268, 35],
    [10.6, 292, 324, 372, -900, 262, 264, 34],
    [12.7, 190, 296, 505, -212, 84, 180, 35.5],
    [15.8, 128, 250, 500, -212, 96, 180, 34.5], [17.5, 96, 226, 498, -212, 102, 180, 34]];
  const B = [off(F.cutOut - 2, F.cutOut - 2 - F.dur), off(F.dur, 0), off(F.dur + 2, 2)];
  // position + heading + pitch + focus distance, each a monotone cubic, then smoothed over 0.6 s: no overshoot, no wobble
  const polar = k => { const d = [k[4] - k[1], k[5] - k[2], k[6] - k[3]], L = Math.hypot(...d); return [k[0], k[1], k[2], k[3], Math.atan2(d[2], -d[0]), Math.asin(d[1] / L), Math.log(L), k[7]]; };
  function mono(K, c) {
    const n = K.length, x = K.map(k => k[0]), y = K.map(k => k[c]), d = [], m = []; for (let i = 0; i < n - 1; i++) d[i] = (y[i + 1] - y[i]) / (x[i + 1] - x[i]);
    m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) { if (d[i - 1] * d[i] <= 0) m[i] = 0; else { const h0 = x[i] - x[i - 1], h1 = x[i + 1] - x[i], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]); } }
    return t => { let i = 0; while (i < n - 2 && t > x[i + 1]) i++; const h = x[i + 1] - x[i], s = Math.max(0, Math.min(1, (t - x[i]) / h)), s2 = s * s, s3 = s2 * s;
      return (2 * s3 - 3 * s2 + 1) * y[i] + (s3 - 2 * s2 + s) * h * m[i] + (-2 * s3 + 3 * s2) * y[i + 1] + (s3 - s2) * h * m[i + 1]; };
  }
  const G = [...Array(25)].map((_, i) => (i - 12) / 12 * 0.62), W = G.map(u => Math.exp(-u * u / (2 * .24 * .24))), WS = W.reduce((a, b) => a + b, 0);
  const track = K => { const P = K.map(polar), f = [1, 2, 3, 4, 5, 6, 7].map(c => mono(P, c)); return t => f.map(g => G.reduce((a, u, i) => a + g(t + u) * W[i], 0) / WS); };
  const SA = track(A), SB = track(B);
  F.cam = t => { const [x, y, z, h, e, l, fov] = (t < F.cutIn + 0.5 ? SA : SB)(t), L = Math.exp(l); return { p: [x, y, z], t: [x - Math.cos(e) * Math.cos(h) * L, y + Math.sin(e) * L, z + Math.cos(e) * Math.sin(h) * L], fov, h, e }; };
  const cl = (t, a, b) => { const s = Math.max(0, Math.min(1, (t - a) / (b - a))); return s * s * (3 - 2 * s); };
  F.ease = cl;
  F.build = t => t < 5 ? 1 - cl(t, 2.15, 3.15) : t < 20 ? cl(t, 11.6, 14.0) : 1;   // gold towers: 0 none, 1 complete
  F.plot = t => t < 20 ? cl(t, 10.9, 11.7) : 1;
  F.green = t => t < 20 ? cl(t, 8.1, 9.1) * (1 - 0.55 * cl(t, 11, 13)) : 0;
  // world -> 1080x1920 screen px; null when behind the camera
  F.project = (t, w) => { const c = F.cam(t), sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nor = a => { const l = Math.hypot(...a); return a.map(v => v / l); }, cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const f = nor(sub(c.t, c.p)), r = nor(cr(f, [0, 1, 0])), u = cr(r, f), d = sub(w, c.p), z = dot(d, f); if (z < 1) return null; const k = 960 / Math.tan(c.fov * Math.PI / 360) / z; return { x: 540 + dot(d, r) * k, y: 960 - dot(d, u) * k, z }; };
  g.FILM = F;
})(typeof window !== 'undefined' ? window : globalThis);
