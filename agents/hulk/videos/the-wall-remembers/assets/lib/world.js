// Painted-film kit: every scene is one painting with a depth map. A small shader moves the camera through it, bends the leaves,
// billows the clouds and moves the characters by soft hand-placed warps (on twelves, like drawn animation). Light, rain, petals and lettering go on top.
// tools/build.py joins kit.js + scenes.js + kit-end.js into assets/lib/world.js. Everything is a function of time, and the last frame runs into the first.
(() => {
  const W = 1080, H = 1920, Q = window.CUES, TAU = Math.PI * 2, F = Q.film;
  const at = (v, i = 0) => Q[v][i][1] - 0.02, fin = (v) => Q[v][Q[v].length - 1][2];
  const cv = document.getElementById("cv"), main = cv.getContext("2d");
  const LID = {"flood06": [340.0, 784.2, 471.7, 120.0], "flood01b": [585.8, 954.2, 93.3, 93.3], "flood05b": [584.2, 984.2, 56.7, 56.7]};  // where each blink picture sits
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
  // ---------- the wall remembers ----------
  const TT = ["The wall", "remembers"], blink = (img, r, l) => [{ img: img + ".b", r, on: (t) => blinkAt(t, l) }];
  const bob = (t, x, y, r, i, a = 1) => ({ x, y, rx: r, ry: r * .8, dy: 9 * a * loop(t, .42, i * .21), r: .05 * a * loop(t, .3, i * .37), px: x, py: y + r * .4 });
  const inside = (poly, d, f) => { g.save(); g.beginPath(); poly.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](...S(x, y, d))); g.closePath(); g.clip(); f(); g.restore(); };
  const PANE = [[663, 345], [1040, 345], [1040, 890], [780, 880], [720, 860], [663, 900]];
  const room = (wh) => ({ img: "flood01b", wind: 0, still: [[640, 1330, 420, 480]], vary: blink("flood01b", LID.flood01b, wh),
    warp: (t) => [{ x: 690, y: 985, rx: 170, ry: 180, r: .022 * loop(t, .33), px: 720, py: 1130 }, { x: 460, y: 1120, rx: 130, ry: 110, dx: -14 * Math.max(0, loop(t, .7)), dy: 4 * loop(t, .7), px: 560, py: 1200 }, { x: 555, y: 1430, rx: 60, ry: 90, r: .05 * loop(t, .5), px: 580, py: 1330 }, breath(t, 850, 1330, 200, 280, .012), { x: 880, y: 700, rx: 230, ry: 230, r: .035 * loop(t, .45, .4), px: 910, py: 1000, hard: 0 }] });
  const SC = [
    { v: "vo01", ...room([1.5, 3.2]), cam: { c: [[560, 1000], [545, 1035]], z: [1.1, 1.25], p: [[14, 0], [-14, 0]], zp: [0, .06] }, over: (t) => { inside(PANE, .8, () => rain(t, 60, .5)); title(t, TT, { y: 400, px: 132, out: at("vo02") - .5 }); } },
    { v: "vo02", img: "flood02", cam: { c: [[540, 985], [545, 1085]], z: [1.1, 1.26], p: [[-28, 0], [28, 0]], zp: [0, .08] }, sky: 1.4, water: [[[200, 1640], [1080, 1640], [1080, 1920], [0, 1920], [0, 1760]]], still: [[400, 1340, 300, 230]],
      warp: (t) => [{ x: 212, y: 985, rx: 62, ry: 70, r: .1 * Math.max(0, loop(t, .5)), px: 212, py: 1050 }, { x: 905, y: 1030, rx: 40, ry: 60, r: .2 * loop(t, .7), px: 890, py: 1080 }],
      over: (t) => { rays(t, 960, -60, 2.2, 5, 1900, .16); sparkle(t, [240, 760, 900, 1450], 16, "255,250,220"); flutter(t, 900, 1330, { seed: .3, r: 110 }); label(t, "Fresh paint", 540, 400, at("vo02", 0) + .05, at("vo02", 2) - .1, { px: 88 }); label(t, "New gate", 540, 400, at("vo02", 2), at("vo02", 4) - .1, { px: 88 }); label(t, "So pretty!", 540, 400, at("vo02", 4) + .1, at("vo03") - .35, { px: 88 }); } },
    { v: "vo03", ...room([at("vo03", 6)]), dir: [0, 1], cam: { c: [[520, 960], [420, 1120]], z: [1.22, 1.38], p: [[10, 0], [-10, 0]], zp: [0, .04], e: "out" }, over: (t) => {
        inside(PANE, .8, () => rain(t, 60, .5)); const a = at("vo03", 5), b = at("vo03", 9);
        onSheet(8, 1138, -.128, .2, () => stroke(t, [[0, 0], [200, 4], [400, -3], [590, 2]], a, .7, 13, "rgba(206,42,32,.92)"));
        onSheet(150, 1120, -.02, .2, () => { stroke(t, [[0, 560], [3, 300], [0, 60]], b, .5, 11, "rgba(206,42,32,.92)"); stroke(t, [[-34, 104], [0, 54], [36, 102]], b + .45, .2, 11, "rgba(206,42,32,.92)"); });
        label(t, "Water came to here", 540, 400, at("vo03", 9) - .1, at("vo04") - .3, { px: 72 }); } },
    { v: "vo04", img: "flood04", dir: [0, -1], cam: { c: [[540, 1290], [540, 806]], z: [1.32, 1.2], p: [[-10, 0], [10, 0]], zp: [0, .03], e: "out" }, wind: 0, still: [[560, 1330, 160, 260]],
      warp: (t) => [{ x: 550, y: 1200, rx: 130, ry: 130, r: .05 * loop(t, .45), dy: -14 * pr(t, at("vo04", 4), .4), px: 550, py: 1300 }, { x: 440, y: 1400, rx: 50, ry: 90, r: .22 * loop(t, .8), px: 470, py: 1470 }, { x: 745, y: 520, rx: 130, ry: 160, r: .12 * loop(t, .28), px: 830, py: 700 }, { x: 830, y: 1100, rx: 120, ry: 300, dx: 10 * loop(t, .5), px: 830, py: 700 }],
      over: (t) => { motes(t, 30, [100, 500, 1000, 1500]); label(t, "Why so high?", 330, 640, at("vo04", 4), at("vo05") - .3, { px: 74 }); } },
    { v: "vo05", img: "flood05b", cam: { c: [[525, 958], [545, 1002]], z: [1.09, 1.24], p: [[-20, 0], [20, 0]], zp: [0, .07] }, wind: 1.2, still: [[840, 1300, 240, 330], [420, 1290, 200, 130]], vary: blink("flood05b", LID.flood05b, [at("vo05", 3), at("vo05", 9)]),
      warp: (t) => [{ x: 640, y: 975, rx: 130, ry: 140, r: .03 * loop(t, .36), px: 680, py: 1060 }, { x: 660, y: 1190, rx: 45, ry: 100, r: .05 * loop(t, .55), px: 655, py: 1090 }, { x: 480, y: 1255, rx: 65, ry: 65, r: -.16 * bump(t, at("vo05", 6), 1.1) + .04 * loop(t, .6), px: 450, py: 1290 }, { x: 278, y: 1311, rx: 75, ry: 60, r: .24 * loop(t, .8), px: 340, py: 1325 }, breath(t, 860, 1150, 200, 200, .01)],
      over: (t) => { rain(t, 60, .26); plips(t, [60, 1720, 1040, 1880], 12, .7); label(t, "A little wall?", 540, 400, at("vo05", 7) - .1, at("vo06") - .3, { px: 84 }); } },
    { v: "vo06", img: "flood06", cam: { c: [[540, 1085], [545, 1105]], z: [1.1, 1.26], p: [[-20, 0], [20, 0]], zp: [0, .06] }, still: [[400, 1250, 330, 620], [850, 1250, 190, 480]], vary: blink("flood06", LID.flood06, [at("vo06", 1), at("vo06", 7), at("vo06", 10)]),
      warp: (t) => [{ x: 367, y: 830, rx: 190, ry: 190, r: .035 * loop(t, .5), px: 380, py: 960 }, { x: 640, y: 960, rx: 130, ry: 100, dy: -12 * Math.max(0, loop(t, .85)), r: -.06 * loop(t, .85), px: 560, py: 960 }, { x: 790, y: 880, rx: 130, ry: 160, r: -.03 * loop(t, .37, .3), px: 800, py: 1000 }, { x: 990, y: 960, rx: 90, ry: 180, r: .03 * loop(t, .4), px: 990, py: 700 }, breath(t, 400, 1180, 230, 260, .01)],
      over: (t) => { rays(t, 540, 120, 1.6, 5, 1700, .14, "255,240,180", .6); flutter(t, 220, 1190, { seed: .7, r: 130 }); leaves(t, 6); label(t, "Ask the auntie", 540, 400, at("vo06", 2) - .1, at("vo06", 11) - .35, { px: 80 }); } },
    { v: "vo06", from: at("vo06", 11) - .1, img: "flood07", cam: { c: [[545, 1040], [500, 1135]], z: [1.08, 1.28], p: [[-20, 0], [20, 0]], zp: [0, .08] }, sky: .6, water: [[[600, 960], [740, 960], [1000, 1290], [1080, 1390], [1080, 1920], [0, 1920], [0, 1310], [480, 1010]]], still: [[380, 1750, 170, 120], [585, 1610, 150, 130], [555, 1465, 110, 90], [480, 1365, 95, 40], [555, 1285, 85, 35], [540, 1225, 75, 32]],
      warp: (t) => [bob(t, 380, 1750, 190, 0), bob(t, 585, 1600, 160, 1), bob(t, 555, 1465, 120, 2), bob(t, 480, 1365, 105, 3, .8), bob(t, 555, 1285, 90, 4, .6), bob(t, 540, 1225, 70, 5, .5)],
      over: (t) => { glow(t, 556, 188, 260, .3, "210,225,255", .06); flies(t, 8, [80, 1000, 1000, 1600]); sparkle(t, [200, 1300, 900, 1850], 18, "200,225,255"); label(t, "Bye, slippers", 540, 400, at("vo06", 13), at("vo07") - .3, { px: 84 }); } },
    { v: "vo07", img: "flood08", dir: [0, 1], cam: { c: [[540, 1000], [560, 1150]], z: [1.08, 1.29], p: [[-14, 0], [14, 0]], zp: [0, .06], e: "io" }, wind: 1.5, water: [[[390, 1480], [780, 1480], [900, 1900], [180, 1900]]], still: [[560, 1440, 150, 130], [915, 1265, 90, 90]],
      warp: (t) => { const j = Math.max(0, Math.sin((t - at("vo07", 8)) * 9)) * bump(t, at("vo07", 8) - .05, .5); return [{ x: 915, y: 1265, rx: 90, ry: 95, dy: -46 * j, sy: 1 + .04 * loop(t, 1.1), px: 915, py: 1320 }, { x: 560, y: 1440, rx: 190, ry: 150, dy: 9 * loop(t, .5), r: .04 * loop(t, .36), px: 560, py: 1440 }]; },
      over: (t) => { rain(t, 110, .36); plips(t, [380, 1520, 800, 1880], 16, .8); label(t, "One blocked drain", 540, 400, at("vo07", 6) - .1, at("vo07", 10) - .15, { px: 74 }); label(t, "One hour of rain", 540, 400, at("vo07", 10) - .05, at("vo08") - .3, { px: 78 }); } },
    { v: "vo08", img: "flood02", cam: { c: [[545, 1040], [540, 960]], z: [1.2, 1.09], p: [[20, 0], [-20, 0]], zp: [.05, 0] }, sky: 1.4, water: [[[200, 1640], [1080, 1640], [1080, 1920], [0, 1920], [0, 1760]]], still: [[400, 1340, 300, 230]],
      warp: (t) => [{ x: 212, y: 985, rx: 62, ry: 70, r: .1 * Math.max(0, loop(t, .5)), px: 212, py: 1050 }, { x: 905, y: 1030, rx: 40, ry: 60, r: .2 * loop(t, .7), px: 890, py: 1080 }],
      over: (t) => { rays(t, 960, -60, 2.2, 5, 1900, .18); birds(t, at("vo08") - .2, 200, 560, 5, 90, 12); label(t, "Once in the sun", 540, 400, at("vo08", 3) - .1, at("vo08", 7) - .3, { px: 80 }); } },
    { v: "vo08", from: at("vo08", 7) - .12, img: "flood09", cam: { c: [[580, 980], [640, 1080]], z: [1.1, 1.26], p: [[-22, 0], [22, 0]], zp: [0, .07] }, wind: 1.4, water: [[[0, 1420], [560, 1420], [560, 1920], [0, 1920]], [[850, 1420], [1080, 1420], [1080, 1920], [850, 1920]]], still: [[705, 1330, 130, 420], [740, 860, 260, 150]],
      warp: (t) => [{ x: 745, y: 860, rx: 280, ry: 170, r: .02 * loop(t, .5), px: 745, py: 1000 }, { x: 745, y: 1200, rx: 50, ry: 130, r: .04 * loop(t, .6), px: 740, py: 1070 }, breath(t, 700, 1290, 130, 200, .01)],
      over: (t) => { glow(t, 660, 1010, 320, .28, "255,190,90", .1); rain(t, 110, .36); plips(t, [40, 1440, 1040, 1860], 22, .9); label(t, "Once in the rain", 540, 400, at("vo08", 8), at("vo09") - .3, { px: 80 }); } },
    { v: "vo09", img: "flood10b", cam: { c: [[540, 905], [525, 1105]], z: [1.07, 1.22], p: [[-14, 0], [14, 0]], zp: [0, .05], e: "io" }, wind: .7, still: [[540, 1100, 460, 560], [540, 1600, 620, 420]],
      warp: (t) => { const wr = Math.max(bump(t, at("vo09", 1), 1.6), bump(t, at("vo09", 6), 1.6)); return [{ x: 535, y: 620, rx: 210, ry: 230, r: .016 * loop(t, .3), px: 535, py: 830 }, { x: 350, y: 1360, rx: 130, ry: 110, dx: 9 * wr * loop(t, 2.6), dy: 6 * wr * loop(t, 3.4, .3), px: 350, py: 1360 }, { x: 645, y: 1000, rx: 50, ry: 160, r: .03 * loop(t, .4), px: 645, py: 850 }, breath(t, 100, 1385, 100, 60, .05, .3), breath(t, 540, 1080, 260, 240, .008)]; },
      over: (t) => { inside([[0, 0], [470, 0], [470, 340], [365, 420], [350, 700], [395, 800], [0, 865]], .8, () => rain(t, 60, .45)); inside([[632, 0], [1080, 0], [1080, 890], [765, 800], [715, 600], [700, 420], [632, 345]], .8, () => rain(t, 60, .45));
        glow(t, 1060, 1180, 380, .34, "255,206,110", .06); steam(t, 945, 1290, { n: 4, h: 150, w: 16, r: 20, a: .3, d: .3, col: "240,240,230", sp: 2.8 });
        onSheet(262, 1618, -.332, .3, () => { write(t, "Has it ever", 0, 0, 86, at("vo09", 6) - .25, .7, { f: "Mali", w: 600, col: "#2b3a63" }); write(t, "flooded?", 44, 108, 86, at("vo09", 8), .6, { f: "Mali", w: 600, col: "#2b3a63" }); }, .42); } },
    { v: "vo10", from: F - 1.3, loop: 1, ...room([]), cam: { c: [[560, 992], [560, 1000]], z: [1.14, 1.1], p: [[20, 0], [14, 0]], zp: [.03, 0], e: "out" }, over: (t) => { inside(PANE, .8, () => rain(t, 60, .5)); title(t, TT, { y: 400, px: 132, out: 0 }); } },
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
