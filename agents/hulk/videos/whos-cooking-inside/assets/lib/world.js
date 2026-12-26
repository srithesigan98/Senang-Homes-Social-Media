// Painted-film kit: every scene is one painting with a depth map. A small shader moves the camera through it, bends the leaves,
// billows the clouds and moves the characters by soft hand-placed warps (on twelves, like drawn animation). Light, rain, petals and lettering go on top.
// tools/build.py joins kit.js + scenes.js + kit-end.js into assets/lib/world.js. Everything is a function of time, and the last frame runs into the first.
(() => {
  const W = 1080, H = 1920, Q = window.CUES, TAU = Math.PI * 2, F = Q.film;
  const at = (v, i = 0) => Q[v][i][1] - 0.02, fin = (v) => Q[v][Q[v].length - 1][2];
  const cv = document.getElementById("cv"), main = cv.getContext("2d");
  const LID = {"cook02": [510.0, 838.3, 79.2, 46.7], "cook04": [233.3, 1180.8, 110.8, 82.5], "cook05": [350.0, 975.0, 363.3, 170.8], "cook06": [616.7, 965.8, 225.8, 379.2], "cook08": [479.2, 1135.0, 102.5, 75.0], "cook09": [575.8, 1079.2, 67.5, 67.5]};  // where each blink picture sits
  let g = main;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, mod = (a, b) => ((a % b) + b) % b;
  const E = { lin: (x) => x, out: (x) => 1 - (1 - x) ** 3, in: (x) => x ** 3, io: (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2), sine: (x) => 0.5 - Math.cos(Math.PI * x) / 2, back: (x) => 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2 };
  const pr = (t, a, d, e = E.io) => e(clamp((t - a) / d)), on2 = (t) => Math.floor(t * 12 + 1e-6) / 12;
  const bump = (t, a, d) => { const x = (t - a) / d; return x <= 0 || x >= 1 ? 0 : Math.sin(Math.PI * x); };
  const hash = (n) => { let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
  const loop = (t, hz, ph = 0) => Math.sin(TAU * (Math.max(1, Math.round(hz * F)) * t / F + ph)); // a sine that closes over the film
  const IMG = {}, mk = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });

  // ---------- the painting shader ----------
  const VS = `#version 300 es
  in vec2 a; out vec2 uv; void main(){ uv = vec2(a.x*.5+.5, .5-a.y*.5); gl_Position = vec4(a,0.,1.); }`;
  const FS = `#version 300 es
  precision highp float; in vec2 uv; out vec4 o;
  uniform sampler2D A, M, V, K; uniform vec2 cam, par, wdir; uniform float zoom, zp, focus, T, FL, wind, drift, wipe, von, seed, dark; uniform vec4 vr, w1[8], w2[8], w3[8]; uniform int nw; uniform vec3 tint;
  const vec2 S = vec2(1080.,1920.);
  float h1(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
  float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
  float lp(float hz,float ph){ return sin(6.2831853*(max(1.,floor(hz*FL+.5))*T/FL)+ph); }
  void main(){
    vec2 s = uv*S, p = cam + (s-S*.5)/zoom, q = p; float al = 1., wet = 0.;
    if (wipe < 1.) { float n = vn(s*.006+seed)*.6 + vn(s*.021+seed)*.28 + vn(s*.07)*.12, m = dot(uv-.5,wdir)+.5; m = m*.72 + n*.5; float th = wipe*1.45-.12; al = smoothstep(th+.05, th-.05, m); wet = smoothstep(th-.2, th, m); if (al <= .002) { o = vec4(0.); return; } }
    for (int i=0;i<4;i++){ float d = texture(M,q/S).r - focus; q = p + par*d - (p-cam)*zp*d; }
    for (int i=0;i<8;i++){ if (i>=nw) break; vec4 a=w1[i], b=w2[i], c=w3[i]; float f = smoothstep(1., c.w, length((q-a.xy)/a.zw)); if (f<=0.) continue;
      vec2 r = q - b.xy*f - c.xy; float an = -b.z*f; r = mat2(cos(an),sin(an),-sin(an),cos(an))*r; r /= mix(vec2(1.), vec2(b.w,c.z), f); q = c.xy + r; }
    vec4 m = texture(M,q/S); vec2 k = texture(K,q/S).rg; float fo = m.g*(1.-k.g)*wind;
    if (fo>.01) { float gu = .75+.45*lp(.17,q.x*.0021), am = fo*gu*(3.5+7.*m.r);
      q += am*vec2(lp(.42,q.x*.0085+q.y*.0045)+.45*lp(1.03,q.x*.023-q.y*.014), .32*lp(.55,q.x*.012+1.7)); }
    if (m.b>.01) q += m.b*vec2(drift+4.*lp(.11,q.y*.009), 3.5*lp(.13,q.x*.011+q.y*.004));
    if (k.r>.01) q += k.r*vec2(3.2*lp(.9,q.y*.085)+2.*lp(1.4,-q.y*.17+q.x*.01), 1.6*lp(.7,q.x*.03));
    vec2 u = q/S; vec3 c = texture(A,u).rgb;
    if (von>0.) { vec2 e=(u-vr.xy)/vr.zw; if (all(greaterThan(e,vec2(0.)))&&all(lessThan(e,vec2(1.)))) { vec2 f=smoothstep(vec2(0.),vec2(.12),e)*smoothstep(vec2(0.),vec2(.12),1.-e); c = mix(c, texture(V,e).rgb, von*f.x*f.y); } }
    c = mix(c, c*c*(3.-2.*c), .16)*tint; c *= 1.-dark; vec2 v = uv-.5; c *= 1.-.34*dot(v,v);
    if (wipe<1.) c = mix(c, vec3(.985,.955,.88), wet*.75);
    o = vec4(c*al, al);
  }`;
  let gl = null, U = {}, GC = null; const TEX = {};
  function initGL() {
    GC = mk(W, H); gl = GC.getContext("webgl2", { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false }); if (!gl) throw new Error("no webgl2");
    const sh = (ty, src) => { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); gl.useProgram(p);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    for (const n of ["A", "M", "V", "K", "cam", "par", "wdir", "zoom", "zp", "focus", "T", "FL", "wind", "drift", "wipe", "von", "seed", "dark", "vr", "w1", "w2", "w3", "nw", "tint"]) U[n] = gl.getUniformLocation(p, n);
    ["A", "M", "V", "K"].forEach((n, i) => gl.uniform1i(U[n], i)); gl.viewport(0, 0, W, H);
  }
  function tex(name, src) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); for (const [k, v] of [["WRAP_S", "CLAMP_TO_EDGE"], ["WRAP_T", "CLAMP_TO_EDGE"], ["MIN_FILTER", "LINEAR"], ["MAG_FILTER", "LINEAR"]]) gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_" + k], gl[v]); TEX[name] = t; }
  // hand-drawn helper masks: red = water, green = "do not let the wind move this". Shapes are ellipses [x,y,rx,ry] or polygons [[x,y],...] in painting pixels.
  function helper(s) { const c = mk(270, 480), x = c.getContext("2d"); x.fillStyle = "#000"; x.fillRect(0, 0, 270, 480); x.globalCompositeOperation = "lighter"; x.filter = "blur(5px)"; x.scale(.25, .25);
    const draw = (l, col) => { x.fillStyle = col; for (const p of l || []) { x.beginPath(); if (Array.isArray(p[0])) p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); else x.ellipse(p[0], p[1], p[2], p[3], 0, 0, TAU); x.fill(); } }; draw(s.water, "#f00"); draw(s.still, "#0f0"); return c; }

  // ---------- the camera ----------
  // s.cam = {c:[[x,y],[x,y]], z:[a,b], p:[[x,y],[x,y]], zp:[a,b], e:"sine"}; painting pixels are screen pixels at zoom 1
  let V = null;
  function view(s, t) {
    const m = s.cam || {}, k = E[m.e || "sine"](clamp((t - s.at) / (s.end - s.at))), z = lerp(...(m.z || [1.08, 1.14]), k), c = m.c || [[540, 960], [540, 960]], p = m.p || [[-16, 0], [16, 0]], zp = lerp(...(m.zp || [0, .05]), k);
    const px = lerp(p[0][0], p[1][0], k), py = lerp(p[0][1], p[1][1], k), sway = m.hand === 0 ? 0 : 1, mx = 540 / z + 6, my = 960 / z + 6;
    let cx = lerp(c[0][0], c[1][0], k) + sway * 3 * loop(t, .13), cy = lerp(c[0][1], c[1][1], k) + sway * 3 * loop(t, .17, .3); const j = s.jolt ? s.jolt.reduce((a, q) => a + (t > q && t < q + .5 ? Math.sin((t - q) * 62) * 9 * Math.exp(-(t - q) * 9) : 0), 0) : 0; cy += j;
    V = { cx: clamp(cx, mx, W - mx), cy: clamp(cy, my, H - my), z, px, py, zp, f: m.f ?? .35, k }; return V;
  }
  const S = (x, y, d = .35) => { const v = V, dd = d - v.f, a = x - v.cx, b = y - v.cy, m = 1 - v.zp * dd; return [540 + v.z * (a - v.px * dd) / m, 960 + v.z * (b - v.py * dd) / m]; }; // painting -> screen
  function paint(s, t, wipe) {
    const v = view(s, t), T2 = on2(t), wp = (s.warp ? s.warp(T2, t) : []).slice(0, 8), one = new Float32Array(32), two = new Float32Array(32), three = new Float32Array(32);
    wp.forEach((w, i) => { const { x, y, rx, ry = rx, dx = 0, dy = 0, r = 0, sx = 1, sy = 1, px = x, py = y + ry * .7, hard = .35 } = w; one.set([x, y, rx, ry], i * 4); two.set([dx, dy, r, sx], i * 4); three.set([px, py, sy, hard], i * 4); });
    const va = s.vary ? s.vary.find((q) => q.on(T2, t)) : null;
    [["A", s.img], ["M", s.img + ".m"], ["V", va ? va.img : s.img], ["K", s.id + ".k"]].forEach(([, n], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, TEX[n]); });
    gl.uniform2f(U.cam, v.cx, v.cy); gl.uniform2f(U.par, v.px, v.py); gl.uniform1f(U.zoom, v.z); gl.uniform1f(U.zp, v.zp); gl.uniform1f(U.focus, v.f); gl.uniform1f(U.T, t); gl.uniform1f(U.FL, F); gl.uniform1f(U.wind, s.wind ?? 1); gl.uniform1f(U.drift, (s.sky ?? 5) * (t - (s.loop ? F : s.at)) * (s.loop || s.at ? 1 : 1));
    gl.uniform1f(U.wipe, wipe); const wd = s.dir || [.7, .7]; gl.uniform2f(U.wdir, wd[0], wd[1]); gl.uniform1f(U.seed, s.at * 7.3); gl.uniform1f(U.dark, s.dark ? s.dark(t) : 0); gl.uniform1f(U.von, va ? 1 : 0); if (va) gl.uniform4f(U.vr, va.r[0] / W, va.r[1] / H, va.r[2] / W, va.r[3] / H);
    gl.uniform4fv(U.w1, one); gl.uniform4fv(U.w2, two); gl.uniform4fv(U.w3, three); gl.uniform1i(U.nw, wp.length); gl.uniform3fv(U.tint, s.tint || [1.03, 1, .96]);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish(); main.drawImage(GC, 0, 0);
  }

  // ---------- small moves for the characters ----------
  const breath = (t, x, y, rx, ry, a = .012, hz = .34, ph = 0) => ({ x, y, rx, ry, sy: 1 + a * loop(t, hz, ph), sx: 1 - a * .4 * loop(t, hz, ph) });
  const nod = (t, x, y, r, a = .03, hz = .5, ph = 0) => ({ x, y, rx: r, r: a * loop(t, hz, ph) });
  const blinkAt = (t, l) => l.some((a) => t >= a && t < a + .17);

  // ---------- light and weather ----------
  const soft = (r, col) => { const k = "s" + r + col; if (IMG[k]) return IMG[k]; const c = mk(r * 2, r * 2), x = c.getContext("2d"), a = x.createRadialGradient(r, r, 0, r, r, r); a.addColorStop(0, `rgba(${col},1)`); a.addColorStop(.4, `rgba(${col},.42)`); a.addColorStop(1, `rgba(${col},0)`); x.fillStyle = a; x.fillRect(0, 0, r * 2, r * 2); return (IMG[k] = c); };
  const blob = (x, y, r, col, a) => { const b = soft(64, col); g.globalAlpha *= a; g.drawImage(b, x - r, y - r, r * 2, r * 2); g.globalAlpha /= a || 1; };
  const lit = (f) => { g.save(); g.globalCompositeOperation = "screen"; f(); g.restore(); };
  function glow(t, x, y, r, a = .5, col = "255,196,110", d = .35) { const [sx, sy] = S(x, y, d), k = .86 + .09 * loop(t, .9) + .05 * loop(t, 2.3, .4); lit(() => blob(sx, sy, r * V.z, col, a * k)); }
  function rays(t, x, y, ang, n = 5, len = 1700, a = .16, col = "255,240,200", spread = .5) { lit(() => { const [sx, sy] = S(x, y, 0); g.translate(sx, sy); g.filter = "blur(14px)"; for (let i = 0; i < n; i++) { const an = ang + (i / (n - 1) - .5) * spread + .012 * loop(t, .08, i * .2), w = 34 + 60 * hash(i + 5), al = a * (.6 + .4 * loop(t, .12 + .05 * hash(i), hash(i + 9))); g.save(); g.rotate(an); const gr = g.createLinearGradient(0, 0, len, 0); gr.addColorStop(0, `rgba(${col},${al})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.beginPath(); g.moveTo(0, -w * .3); g.lineTo(len, -w * 1.6); g.lineTo(len, w * 1.6); g.lineTo(0, w * .3); g.fill(); g.restore(); } }); }
  function motes(t, n = 26, box = [0, 300, 1080, 1500], col = "255,236,190", a = .7, sz = 7) { lit(() => { for (let i = 0; i < n; i++) { const k = mod(hash(i * 7 + 1) + Math.max(1, Math.round(F / (9 + 8 * hash(i)))) * t / F, 1), x = lerp(box[0], box[2], hash(i * 3 + 2)) + 60 * loop(t, .07 + .08 * hash(i + 3), hash(i)), y = lerp(box[3], box[1], k); blob(x, y, sz * (.6 + 1.3 * hash(i + 11)), col, a * Math.sin(Math.PI * k) * (.55 + .45 * loop(t, .3 + .4 * hash(i + 4), hash(i + 6)))); } }); }
  function flies(t, n = 16, box = [60, 900, 1020, 1700], col = "214,255,120") { lit(() => { for (let i = 0; i < n; i++) { const x = lerp(box[0], box[2], hash(i * 5 + 1)) + 90 * loop(t, .06 + .05 * hash(i), hash(i + 2)), y = lerp(box[1], box[3], hash(i * 5 + 2)) + 60 * loop(t, .05 + .06 * hash(i + 7), hash(i + 3)), k = Math.max(0, loop(t, .22 + .2 * hash(i + 8), hash(i + 4))) ** 2; if (k > .02) { blob(x, y, 30, col, .75 * k); blob(x, y, 8, "255,255,220", k); } } }); }
  // leaves or petals that cross with the wind; o = {n, cols, vx, box, sz}
  function leaves(t, o = {}) { const { n = 12, cols = ["#e98aa8", "#f4b6c6", "#d9668b"], sz = 15, a = .95, dir = 1, y0 = 200, y1 = 1800, slow = 1 } = o; for (let i = 0; i < n; i++) { const tr = 4.5 + 4 * hash(i * 9 + 1), k = mod(hash(i * 9 + 2) + Math.max(1, Math.round(F / (tr * slow))) * t / F, 1), x = dir > 0 ? lerp(-60, 1160, k) : lerp(1160, -60, k), y = lerp(y0, y1, hash(i * 9 + 3)) + 170 * k + 46 * Math.sin(k * 15 + i * 2), r = k * 16 * (hash(i + 6) - .5) + i, sc = sz * (.65 + .9 * hash(i * 9 + 4)); g.save(); g.translate(x, y); g.rotate(r); g.scale(1, .32 + .68 * Math.abs(Math.cos(k * 19 + i))); g.globalAlpha *= a; g.fillStyle = cols[i % cols.length]; g.beginPath(); g.moveTo(-sc, 0); g.quadraticCurveTo(0, -sc * .85, sc, 0); g.quadraticCurveTo(0, sc * .6, -sc, 0); g.fill(); g.strokeStyle = "rgba(60,30,20,.28)"; g.lineWidth = 1.4; g.stroke(); g.restore(); } }
  function rain(t, n = 130, a = .42, sl = .16) { g.save(); g.strokeStyle = `rgba(232,242,248,${a})`; g.lineCap = "round"; for (let i = 0; i < n; i++) { const sp = .42 + .3 * hash(i * 3 + 1), k = mod(hash(i * 3 + 2) + Math.round(F / sp) * t / F, 1), l = 46 + 70 * hash(i * 3 + 3), x = lerp(-100, 1300, hash(i * 3 + 4)) - k * 1920 * sl, y = lerp(-140, 2020, k); g.lineWidth = 1.4 + 1.9 * hash(i + 8); g.beginPath(); g.moveTo(x, y); g.lineTo(x - l * sl, y + l); g.stroke(); } g.restore(); }
  function plips(t, box, n = 18, d = .6) { g.save(); g.strokeStyle = "rgba(240,248,250,.8)"; for (let i = 0; i < n; i++) { const c = .55 + .4 * hash(i + 2), k0 = hash(i * 3) + Math.round(F / c) * t / F, k = mod(k0, 1), id = Math.floor(k0) * 31 + i * 7, [x, y] = S(lerp(box[0], box[2], hash(id)), lerp(box[1], box[3], hash(id + 1)), d), r = 34 * E.out(k) * V.z; g.globalAlpha = .7 * (1 - k); g.lineWidth = 2.4; g.beginPath(); g.ellipse(x, y, r, r * .3, 0, 0, TAU); g.stroke(); } g.restore(); }
  function steam(t, x, y, o = {}) { const { n = 7, h = 330, w = 60, col = "255,250,240", a = .34, d = .4, r = 60, sp = 3 } = o; lit(() => { for (let i = 0; i < n; i++) { const k = mod(i / n + Math.round(F / sp) * t / F, 1), [sx, sy] = S(x + w * Math.sin(k * 5 + i) * k, y - h * k, d); blob(sx, sy, r * (.35 + 1.1 * k) * V.z, col, a * Math.sin(Math.PI * Math.min(1, k * 1.15)) * (1 - k * .5)); } }); }
  function birds(t, t0, x, y, n = 5, vx = 90, sz = 15, col = "rgba(40,44,60,.8)") { g.save(); g.strokeStyle = col; g.lineCap = "round"; g.lineWidth = sz * .2; const q = on2(t); for (let i = 0; i < n; i++) { const [px, py] = S(x + (q - t0) * vx - (i % 2 ? 1 : -1) * Math.ceil(i / 2) * sz * 2.6 - i * 6, y + Math.ceil(i / 2) * sz * 1.5 - (q - t0) * 10, 0), f = Math.sin(q * 13 + i * 1.3) * sz * .55; g.beginPath(); g.moveTo(px - sz, py - f); g.quadraticCurveTo(px - sz * .4, py - sz * .28, px, py); g.quadraticCurveTo(px + sz * .4, py - sz * .28, px + sz, py - f); g.stroke(); } g.restore(); }
  function flutter(t, x, y, o = {}) { const { col = "#f7d774", sz = 17, r = 90, seed = 0, d = .5 } = o, q = on2(t), [sx, sy] = S(x + r * loop(q, .21, seed) + r * .4 * loop(q, .5, seed + .3), y + r * .6 * loop(q, .27, seed + .1), d), f = .25 + .75 * Math.abs(Math.sin(q * 15 + seed * 9)); g.save(); g.translate(sx, sy); g.rotate(.3 * loop(q, .3, seed)); g.fillStyle = col; g.strokeStyle = "rgba(50,30,20,.75)"; g.lineWidth = 2; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * sz * .55 * f, -sz * .35, sz * .6 * f, sz * .7, s * .5, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.ellipse(s * sz * .42 * f, sz * .45, sz * .4 * f, sz * .5, -s * .4, 0, TAU); g.fill(); g.stroke(); } g.beginPath(); g.moveTo(0, -sz * .7); g.lineTo(0, sz * .7); g.stroke(); g.restore(); }
  function sparkle(t, box, n = 14, col = "255,255,240", d = .5) { lit(() => { for (let i = 0; i < n; i++) { const [x, y] = S(lerp(box[0], box[2], hash(i * 4 + 1)), lerp(box[1], box[3], hash(i * 4 + 2)), d), k = Math.max(0, loop(t, .35 + .4 * hash(i), hash(i + 3))) ** 3; blob(x, y, 16, col, k); } }); }

  // a cut-out that is part of the picture; x, y in painting pixels
  const spr = (n, x, y, o = {}) => { const im = IMG[n], { s = 1, r = 0, d = .5, sh = 0 } = o, [sx, sy] = S(x, y, d), k = s * V.z / 1.2; if (sh) { g.save(); g.globalAlpha *= .4; g.fillStyle = "#1a120c"; g.beginPath(); g.ellipse(sx - im.width * k * .3, sy + im.height * k * .42, im.width * k * .5, im.height * k * .2, -.12, 0, TAU); g.fill(); g.restore(); } g.save(); g.translate(sx, sy); g.rotate(r); g.drawImage(im, -im.width * k / 2, -im.height * k / 2, im.width * k, im.height * k); g.restore(); };

  // ---------- lettering ----------
  const font = (px, f = "Mali", w = 700) => `${w} ${px}px ${f}`;
  function ink(str, x, y, px, o = {}) { const { col = "#fffaf0", edge = "#33200f", ew = .2, f = "Mali", w = 700, al = "center", sh = 1 } = o; g.font = font(px, f, w); g.textAlign = al; g.textBaseline = "alphabetic"; g.lineJoin = "round"; g.save(); if (sh) { g.shadowColor = "rgba(24,12,4,.5)"; g.shadowBlur = 20; g.shadowOffsetY = 7; } if (ew) { g.strokeStyle = edge; g.lineWidth = px * ew; g.strokeText(str, x, y); } g.restore(); g.fillStyle = col; g.fillText(str, x, y); }
  // the hook: big storybook lettering in the open sky, already there on frame 0
  function title(t, lines, o = {}) { const { y = 400, px = 118, lh = 1.12, out = 1e9, back = F - .55, x = 540, col } = o; const k = t < back ? 1 - pr(t, out, .45) : pr(t, back, .45, E.out); if (k <= 0) return; g.save(); g.globalAlpha *= k; lines.forEach((l, i) => { const yy = y + i * px * lh + 5 * loop(t, .16, i * .12) - 26 * (1 - k); ink(l, x, yy, px, { col: Array.isArray(col) ? col[i] : col }); }); g.restore(); }
  // a word on a cream brush stroke; it is brushed on, then written
  function label(t, str, x, y, a, b, o = {}) { const { px = 64, col = "#3a2413", bg = "255,248,228", r = -.02, sub = "", spx = 40 } = o, k = pr(t, a, .34, E.out), q = pr(t, b - .28, .28, E.in); if (k <= 0 || q >= 1) return; g.save(); g.globalAlpha *= 1 - q; g.translate(x, y); g.rotate(r); g.font = font(px); const tw = g.measureText(str).width; g.font = font(spx, "Mali", 600); const w = Math.max(tw, sub ? g.measureText(sub).width : 0) + px * 1.1, h = px * 1.5 + (sub ? spx * 1.25 : 0), x0 = -w / 2;
    g.save(); g.beginPath(); g.rect(x0 - 40, -h, (w + 80) * k, h * 2); g.clip(); const sd = Math.round(x + y); g.shadowColor = "rgba(24,12,4,.35)"; g.shadowBlur = 16; g.shadowOffsetY = 6; g.fillStyle = `rgba(${bg},.96)`; g.beginPath(); const N = 16, e = (i, s) => (hash(sd + i * 3 + s) - .5); for (let i = 0; i <= N; i++) g.lineTo(x0 + w * i / N, -h / 2 + 9 * e(i, 1)); for (let i = 1; i < 7; i++) g.lineTo(x0 + w + 26 * hash(sd + i * 5) * (i % 2 ? 1 : .2), -h / 2 + h * i / 7); for (let i = N; i >= 0; i--) g.lineTo(x0 + w * i / N, h / 2 + 9 * e(i, 2)); for (let i = 6; i > 0; i--) g.lineTo(x0 - 22 * hash(sd + i * 7) * (i % 2 ? 1 : .25), -h / 2 + h * i / 7); g.closePath(); g.fill(); g.restore();
    const n = Math.round(str.length * pr(t, a + .1, Math.min(.5, str.length * .035), E.lin)); g.font = font(px); g.textAlign = "left"; g.textBaseline = "alphabetic"; g.fillStyle = col; const by = sub ? -h / 2 + px * 1.08 : px * .36; g.fillText(str.slice(0, n), -tw / 2, by); if (sub) { g.globalAlpha *= pr(t, a + .35, .3); g.font = font(spx, "Mali", 600); g.textAlign = "center"; g.fillStyle = "#7a4a22"; g.fillText(sub, 0, by + spx * 1.25); } g.restore(); }
  // ink written on a sheet that is part of the painting: the frame follows the camera. o = {x,y,r,d,sk}
  function onSheet(x, y, r, d, f, sk = 0) { const [sx, sy] = S(x, y, d), m = V.z / (1 - V.zp * (d - V.f)); g.save(); g.translate(sx, sy); g.rotate(r); g.transform(1, 0, sk, 1, 0, 0); g.scale(m, m); g.globalCompositeOperation = "multiply"; f(); g.restore(); }
  function write(t, str, x, y, px, a, d = .5, o = {}) { const { col = "#3b2618", f = "KiwiMaru", w = 500, al = "left" } = o, n = Math.round(str.length * pr(t, a, d, E.lin)); if (!n) return; g.font = font(px, f, w); g.textAlign = "left"; g.textBaseline = "alphabetic"; g.fillStyle = col; const tw = al === "center" ? g.measureText(str).width / 2 : 0; g.fillText(str.slice(0, n), x - tw, y); }
  function stroke(t, pts, a, d, lw = 8, col = "#c0392b") { const k = pr(t, a, d, E.io); if (k <= 0) return; let L = 0; const sg = pts.slice(1).map((p, i) => { const l = Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]); L += l; return l; }); let left = L * k; g.save(); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(...pts[0]); for (let i = 0; i < sg.length && left > 0; i++) { const q = Math.min(1, left / sg[i]); g.lineTo(lerp(pts[i][0], pts[i + 1][0], q), lerp(pts[i][1], pts[i + 1][1], q)); left -= sg[i]; } g.stroke(); g.restore(); }
  const ring = (x, y, rx, ry = rx, a0 = -1.9, turns = 1.06) => Array.from({ length: 41 }, (_, i) => { const a = a0 + TAU * turns * i / 40; return [x + rx * (1 + .03 * Math.sin(i * .5)) * Math.cos(a), y + ry * (1 + .02 * i / 40) * Math.sin(a)]; });
  // ---------- who's cooking in your house? ----------
  const TT = ["Who's cooking", "in your house?"], blink = (img, r, l) => [{ img: img + ".b", r, on: (t) => blinkAt(t, l) }];
  const gate = (t) => [{ x: 508, y: 985, rx: 88, ry: 130, r: .03 * loop(t, .9), dx: 3 * loop(t, .9, .2), px: 508, py: 1090 }, { x: 640, y: 1035, rx: 80, ry: 50, dy: -5 * Math.max(0, loop(t, .9, .25)), px: 640, py: 1060 }, { x: 804, y: 1130, rx: 170, ry: 190, r: .03 * loop(t, .27), px: 804, py: 1290 }, breath(t, 780, 1560, 330, 420, .01)];
  const night = (t) => { glow(t, 580, 920, 420, .42, "255,170,80", .15); steam(t, 655, 1010, { n: 6, h: 190, w: 26, r: 34, a: .4, d: .15, col: "255,226,180", sp: 2.4 }); steam(t, 600, 770, { n: 5, h: 260, w: 60, r: 46, a: .16, d: .15, col: "255,220,190", sp: 3.6 }); flies(t, 13, [60, 1180, 1000, 1700]); sparkle(t, [40, 60, 860, 400], 16, "235,240,255", 0); };
  const letter = (t, a, x0, y0, x1, y1, w = 74) => { if (t < a) return; const k = clamp((t - a) / 1.1), e = k * k, x = x0 + (x1 - x0) * k + 26 * Math.sin(k * 7) * (1 - k), y = y0 + (y1 - y0) * e, r = .5 * Math.sin(k * 8) * (1 - k) - .12, h = w * (.62 - .2 * k), c = Math.cos(r), n = Math.sin(r);
    const q = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([u, v]) => S(x + u * c - v * n + v * .3, y + u * n + v * c, .3)), m = S(x, y + h * .08, .3); g.save(); g.lineJoin = "round"; g.beginPath(); q.forEach((p, i) => g[i ? "lineTo" : "moveTo"](...p)); g.closePath(); g.fillStyle = "#f6f1e2"; g.fill(); g.lineWidth = 3.4; g.strokeStyle = "#2a2018"; g.stroke(); g.lineWidth = 2.2; g.beginPath(); g.moveTo(...q[0]); g.lineTo(...m); g.lineTo(...q[1]); g.stroke(); g.restore(); };
  const SC = [
    { v: "vo01", img: "cook01", tint: [1.06, 1.04, 1.02], cam: { c: [[560, 1095], [570, 1110]], z: [1.2, 1.32], p: [[-16, 0], [16, 0]], zp: [0, .07] }, still: [[790, 1400, 260, 520], [[-20, 1210], [1100, 1210], [1100, 1830], [-20, 1830]]], sky: 3, warp: gate, over: (t) => { night(t); title(t, TT, { y: 390, px: 118, out: at("vo02") - .5 }); } },
    { v: "vo02", img: "cook02", cam: { c: [[540, 960], [552, 1015]], z: [1.08, 1.32], p: [[-16, 0], [16, 0]], zp: [0, .08] }, wind: 0, tint: [1.08, 1.06, 1.02], still: [[590, 1010, 230, 200], [580, 1330, 230, 180]], vary: blink("cook02", LID.cook02, [at("vo02", 1), at("vo02", 8)]),
      warp: (t) => { const h = at("vo02", 5) + .1, k = pr(t, h - .35, .28) * -.18 + pr(t, h - .06, .1) * .62 - pr(t, h + .35, .5) * .44, w = (x, y, i, a = .07) => ({ x, y, rx: 46, ry: 100, r: a * loop(t, 1.1, i * .23), dy: -8 * Math.max(0, loop(t, 1.1, i * .23)), px: x, py: y + 130 });
        return [{ x: 430, y: 885, rx: 130, ry: 200, r: .5 * k, dy: 60 * k, px: 447, py: 1040 }, { x: 563, y: 872, rx: 95, ry: 110, r: .03 * loop(t, .6), dy: 10 * bump(t, h - .05, .25), px: 563, py: 960 }, w(228, 1085, 0), w(417, 1130, 2, .1), w(724, 1095, 3, .1), w(893, 1065, 4), { x: 540, y: 1500, rx: 2400, ry: 2400, dy: 12 * bump(t, h, .16), px: 540, py: 1500 }]; },
      over: (t) => { rays(t, 1010, 560, 2.7, 5, 1500, .2, "255,244,190", .4); motes(t, 34, [80, 400, 1000, 1500]); label(t, "Lelong", 540, 400, at("vo02", 9), at("vo03") - .35, { px: 100, sub: "a house auction", spx: 48 }); } },
    { v: "vo03", img: "cook03", cam: { c: [[545, 1050], [500, 1168]], z: [1.12, 1.33], p: [[-20, 0], [20, 0]], zp: [0, .07], e: "io" }, still: [[790, 1560, 300, 220], [520, 1140, 90, 220]], wind: 1.2,
      warp: (t) => [{ x: 520, y: 960, rx: 90, ry: 60, dy: -8 * Math.max(0, loop(t, .7)), px: 520, py: 1000 }, { x: 545, y: 1110, rx: 60, ry: 70, r: .08 * loop(t, .55), px: 560, py: 1060 }],
      over: (t) => { rays(t, 1000, 100, 2.4, 5, 1800, .16, "255,214,130", .5); letter(t, at("vo03", 3), 500, 960, 380, 1640); letter(t, at("vo03", 6) - .3, 545, 950, 620, 1760, 80); leaves(t, 9); motes(t, 16, [100, 900, 900, 1600]); label(t, "The bank sold it", 540, 400, at("vo03", 9) - .1, at("vo04") - .35, { px: 80 }); } },
    { v: "vo04", img: "cook04", cam: { c: [[530, 1136], [572, 1172]], z: [1.27, 1.39], p: [[-22, 0], [22, 0]], zp: [0, .07] }, sky: 1, still: [[300, 1400, 200, 330], [560, 960, 130, 260]], vary: blink("cook04", LID.cook04, [at("vo04", 2), at("vo04", 9), at("vo04", 13)]),
      warp: (t) => [{ x: 285, y: 1215, rx: 95, ry: 105, r: .03 * loop(t, .35) - .05 * bump(t, at("vo04", 11), 1.4), px: 285, py: 1300 }, ...[[683, 1080, 60], [755, 1035, 45], [830, 1050, 65], [925, 1020, 65]].map(([x, y, r], i) => ({ x, y, rx: r, ry: 120, r: .07 * loop(t, .42, i * .17) + .03 * loop(t, .9, i * .3), px: x, py: y - 100 })), { x: 300, y: 1610, rx: 180, ry: 220, r: .006 * loop(t, .3), px: 300, py: 1750 }],
      over: (t) => { rays(t, 200, -60, 1.2, 5, 1900, .13); leaves(t, 7); flutter(t, 700, 1500, { seed: .6, r: 110 }); label(t, "Sold as it is", 540, 400, at("vo04", 2) - .1, at("vo04", 11) - .25, { px: 86 }); label(t, "Even the people?", 540, 400, at("vo04", 12) - .1, at("vo05") - .35, { px: 78 }); } },
    { v: "vo05", img: "cook05", cam: { c: [[540, 1100], [535, 1150]], z: [1.2, 1.36], p: [[-14, 0], [14, 0]], zp: [0, .06] }, tint: [1.1, 1.07, 1.02], wind: 0, still: [[400, 1250, 260, 420], [690, 1240, 160, 280], [530, 1230, 100, 110]], vary: blink("cook05", LID.cook05, [at("vo05", 1), at("vo05", 4), at("vo05", 8)]),
      warp: (t) => { const n = pr(t, at("vo05", 3), .5); return [{ x: 385, y: 1000, rx: 135, ry: 150, r: .03 * n + .014 * loop(t, .35), px: 380, py: 1120 }, { x: 687, y: 1100, rx: 115, ry: 125, r: .05 * n + .02 * loop(t, .42, .3), px: 690, py: 1190 }, { x: 529, y: 640, rx: 150, ry: 130, r: .035 * loop(t, .25), px: 529, py: 200 }, breath(t, 370, 1230, 130, 120, .012)]; },
      over: (t) => { glow(t, 530, 690, 520, .34, "255,214,120", .08); steam(t, 532, 1150, { n: 5, h: 210, w: 20, r: 30, a: .32, d: .3, col: "255,244,214", sp: 2.8 }); motes(t, 22, [200, 600, 900, 1300]); label(t, "Empty? Not promised", 540, 410, at("vo05", 4) - .1, at("vo06") - .3, { px: 70 }); } },
    { v: "vo06", img: "cook06", cam: { c: [[565, 1172], [560, 1232]], z: [1.33, 1.46], p: [[-16, 0], [16, 0]], zp: [0, .05] }, sky: 1, still: [[440, 1200, 220, 460], [680, 1330, 100, 260], [840, 1250, 150, 420]], vary: blink("cook06", LID.cook06, [at("vo06", 3), at("vo06", 6), at("vo06", 8)]),
      warp: (t) => { const o = pr(t, at("vo06", 4), .7); return [{ x: 505, y: 1290, rx: 130, ry: 130, dx: 12 * o, dy: -7 * o + 3 * loop(t, .5), px: 470, py: 1300 }, { x: 445, y: 960, rx: 130, ry: 140, r: .035 * bump(t, at("vo06", 7), 1.1) + .012 * loop(t, .3), px: 420, py: 1060 }, { x: 685, y: 1110, rx: 80, ry: 90, r: -.05 * bump(t, at("vo06", 6), 1.2) + .015 * loop(t, .4, .2), px: 690, py: 1180 }, { x: 835, y: 1000, rx: 85, ry: 105, r: -.03 * bump(t, at("vo06", 8), 1.2), px: 850, py: 1080 }, { x: 830, y: 1310, rx: 70, ry: 75, r: .04 * loop(t, .5, .4), px: 830, py: 1370 }]; },
      over: (t) => { glow(t, 880, 960, 420, .26, "255,226,140", .06); flies(t, 16, [60, 800, 1000, 1750]); label(t, "Knock. Talk.", 540, 400, at("vo06", 5) - .1, at("vo07") - .3, { px: 88 }); } },
    { v: "vo07", img: "cook07", cam: { c: [[540, 990], [540, 905]], z: [1.2, 1.32], p: [[-10, 0], [10, 0]], zp: [0, .09] }, sky: 1, still: [[540, 1500, 130, 320]],
      warp: (t) => [...[[170, 378, 62, 46], [312, 450, 52, 36], [352, 702, 46, 42], [728, 575, 58, 62], [880, 495, 62, 52], [755, 832, 46, 42]].map(([x, y, a, b], i) => ({ x, y, rx: a, ry: b, sy: 1 + .22 * loop(t, 3.1, i * .27), dy: 9 * loop(t, .6, i * .2), px: x, py: y })), { x: 545, y: 1300, rx: 95, ry: 100, r: .02 * loop(t, 1.1), dy: -5 * Math.abs(loop(t, 1.1)), px: 545, py: 1560 }, { x: 600, y: 1590, rx: 46, ry: 60, r: .1 * loop(t, 1.1), px: 610, py: 1540 }, { x: 500, y: 1680, rx: 44, ry: 80, dx: 7 * loop(t, 1.1), dy: -6 * Math.max(0, loop(t, 1.1)) }, { x: 285, y: 1700, rx: 60, ry: 60, sy: 1 + .12 * loop(t, 2.4), px: 285, py: 1790 }, { x: 870, y: 1790, rx: 60, ry: 55, sy: 1 + .12 * loop(t, 2.6, .4), px: 870, py: 1860 }],
      over: (t) => { const k = Math.max(0, t - (at("vo07", 8) - .15)), a = 9.75 / 12 * 6.283 + .02 * t + 5.2 * k * k / (.5 + k), c = S(538, 645, 0), hand = (r, l, w) => { const e = S(538 + Math.sin(r) * l, 645 - Math.cos(r) * l, 0); g.save(); g.lineCap = "round"; g.lineWidth = w; g.strokeStyle = "#221c22"; g.beginPath(); g.moveTo(...c); g.lineTo(...e); g.stroke(); g.restore(); };
        hand(a, 17, 6); hand(a * 12, 26, 4); rays(t, 1000, 60, 2.3, 5, 1900, .13); rain(t, 26, .28); label(t, "Then a court", 540, 400, at("vo07", 5) - .1, at("vo07", 9) - .1, { px: 88 }); label(t, "Months.", 540, 400, at("vo07", 10) + .05, at("vo08") - .3, { px: 96 }); } },
    { v: "vo08", img: "cook08", cam: { c: [[555, 1112], [600, 1160]], z: [1.26, 1.44], p: [[-24, 0], [24, 0]], zp: [0, .08] }, sky: 1, still: [[560, 1430, 260, 400]], vary: blink("cook08", LID.cook08, [at("vo08", 4), at("vo08", 9), at("vo08", 14) - .1]),
      warp: (t) => { const h = pr(t, at("vo08", 14), .5) - pr(t, at("vo09") - .3, .3); return [{ x: 540, y: 1165, rx: 105, ry: 115, r: .09 * h + .015 * loop(t, .35), px: 555, py: 1240 }, { x: 565, y: 1330, rx: 150, ry: 150, sy: 1 + .012 * loop(t, .38), px: 565, py: 1440 }, { x: 728, y: 552, rx: 26, ry: 34, r: .35 * loop(t, .55), px: 728, py: 580 }, { x: 672, y: 568, rx: 24, ry: 24, r: -.25 * bump(t, at("vo08", 16), 1), px: 690, py: 580 }]; },
      over: (t) => { const l = pr(t, at("vo08", 12), .8), w = pr(t, at("vo08", 15), .8); glow(t, 238, 1130, 330, .2 + .42 * l, "255,206,110", .06); glow(t, 860, 1140, 360, .26 + .46 * l, "255,190,90", .08); steam(t, 850, 1170, { n: 6, h: 330, w: 34, r: 34, a: .1 + .36 * w, d: .3, col: "255,236,200", sp: 2.3 }); motes(t, 12, [150, 1000, 950, 1500]); label(t, "7 pm. Look. Listen.", 540, 420, at("vo08", 6) - .1, at("vo09") - .3, { px: 76 }); } },
    { v: "vo09", img: "cook09", cam: { c: [[490, 1062], [445, 1088]], z: [1.2, 1.34], p: [[4, 0], [-4, 0]], zp: [0, .02] }, still: [[720, 1400, 260, 360]], vary: blink("cook09", LID.cook09, [at("vo09", 2), at("vo09", 6), at("vo09", 8) + .1]),
      warp: (t) => [{ x: 650, y: 1090, rx: 135, ry: 145, r: -.045 * pr(t, at("vo09", 6), 1.1) + .012 * loop(t, .33), px: 690, py: 1200 }, { x: 780, y: 1330, rx: 190, ry: 170, sy: 1 + .012 * loop(t, .33), px: 780, py: 1480 }, { x: 625, y: 620, rx: 80, ry: 330, dx: 9 * loop(t, .28), px: 625, py: 420 }],
      over: (t) => { rays(t, 980, 420, 2.5, 5, 1700, .22, "255,232,170", .5); leaves(t, 4); motes(t, 34, [120, 700, 900, 1600]);
        [[1170, "2"], [1092, "3"], [1010, "5"], [940, "7"], [872, "9"]].forEach(([y, n], i) => { const a = at("vo09", 1) + .02 + i * .3, k = pr(t, a, .28); if (k <= 0) return; const sl = (1130 - y) * .0009, A = S(188, y - 30 * sl, .45), B = S(188 + 62 * k, y + 32 * sl, .45), N = S(262, y + 34 * sl + 11, .45); g.save(); g.strokeStyle = "#2c1a12"; g.lineCap = "round"; g.lineWidth = 5; g.beginPath(); g.moveTo(...A); g.lineTo(...B); g.stroke(); g.restore(); if (k > .9) write(t, n, ...N, 42, a + .24, .06, { col: "#2c1a12" }); });
        label(t, "Somebody's home", 540, 400, at("vo09", 7) - .1, at("vo10") - .3, { px: 80 }); } },
    { v: "vo10", from: F - 1.3, img: "cook01", loop: 1, tint: [1.06, 1.04, 1.02], cam: { c: [[560, 1090], [560, 1095]], z: [1.24, 1.2], p: [[-22, 0], [-16, 0]], zp: [.03, 0], e: "out" }, still: [[790, 1400, 260, 520], [[-20, 1210], [1100, 1210], [1100, 1830], [-20, 1830]]], sky: 3, warp: gate, over: (t) => { night(t); title(t, TT, { y: 390, px: 118, out: 0 }); } },
  ];

  // ---------- the film: each scene bleeds in like wet watercolour ----------
  const DUR = 0.62;
  const byLine = SC.map((s, i) => ({ ...s, id: "s" + i }));
  byLine.forEach((s, i) => { s.at = i ? (typeof s.from === "number" ? s.from : at(s.v, 0) - .3) : 0; }); byLine.forEach((s, i) => { s.end = i + 1 < byLine.length ? byLine[i + 1].at + DUR : F; });
  function draw(t) {
    g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.filter = "none";
    let i = byLine.length - 1; while (i > 0 && t < byLine[i].at) i--;
    const one = (s, k) => { paint(s, t, k); if (s.over) { g.save(); g.globalAlpha = k >= 1 ? 1 : clamp(k * 2 - .8); s.over(t, V.k); g.restore(); } };
    const k = i ? clamp((t - byLine[i].at) / DUR) : 1; if (k < 1) one(byLine[i - 1], 1); one(byLine[i], k < 1 ? E.sine(k) : 1);
    if (typeof OVER === "function") OVER(t);
    g.globalAlpha = .5; g.globalCompositeOperation = "soft-light"; g.drawImage(IMG["grain" + mod(Math.floor(t * 8 + 1e-6), 3)], 0, 0, W, H); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
  }
  const ready = (async () => {
    const load = (n, u) => new Promise((ok, no) => { const im = new Image(); im.onload = () => { IMG[n] = im; ok(); }; im.onerror = () => no(new Error("missing " + u)); im.src = u; });
    const pics = [...new Set(byLine.map((s) => s.img))], vars = [...new Set(byLine.flatMap((s) => (s.vary || []).map((v) => v.img)))];
    await Promise.all([...[["Mali", "Mali", "700"], ["Mali6", "Mali", "600"], ["KiwiMaru", "KiwiMaru", "500"]].map(async ([f, n, w]) => document.fonts.add(await new FontFace(n, `url(assets/fonts/${f}.woff2)`, { weight: w }).load())),
      ...pics.flatMap((n) => [load(n, `assets/img/${n}.webp`), load(n + ".m", `assets/img/${n}.m.png`)]), ...[...vars, ...(typeof SPRITES === "undefined" ? [] : SPRITES)].map((n) => load(n, `assets/img/${n}.webp`))]);
    for (let q = 0; q < 3; q++) { const c = mk(540, 960), x = c.getContext("2d"), d = x.createImageData(540, 960); for (let i = 0; i < 540 * 960; i++) { const v = 128 + (hash(i * 3 + q * 7919 + 1) + hash(i * 5 + q * 104729 + 2) - 1) * 62; d.data.set([v, v, v, 255], i * 4); } x.putImageData(d, 0, 0); IMG["grain" + q] = c; }
    initGL(); for (const n of [...pics, ...pics.map((p) => p + ".m"), ...vars]) { tex(n, IMG[n]); } for (const s of byLine) tex(s.id + ".k", helper(s));
    const o = { _t: 0, get t() { return this._t; }, set t(x) { this._t = x; draw(x); } }; window.__draw = draw; draw(0);
    if (!window.gsap) return;
    const tl = gsap.timeline({ paused: true }); tl.to(o, { t: F, duration: F, ease: "none" }, 0);
    window.__timelines = window.__timelines || {}; window.__timelines.world = tl;
  })();
  window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {}; window.__hf.buildReady.world = ready; window.__ready = ready;
})();
