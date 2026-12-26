// Painted-film kit: every scene is one painting with a depth map. A small shader moves the camera through it, bends the leaves,
// billows the clouds and moves the characters by soft hand-placed warps (on twelves, like drawn animation). Light, rain, petals and lettering go on top.
// tools/build.py joins kit.js + scenes.js + kit-end.js into assets/lib/world.js. Everything is a function of time, and the last frame runs into the first.
(() => {
  const W = 1080, H = 1920, Q = window.CUES, TAU = Math.PI * 2, F = Q.film;
  const at = (v, i = 0) => Q[v][i][1] - 0.02, fin = (v) => Q[v][Q[v].length - 1][2];
  const cv = document.getElementById("cv"), main = cv.getContext("2d");
  const LID = {"gran04": [834.2, 1098.3, 110.8, 80.8], "gran08": [447.5, 1010.0, 52.5, 51.7]};  // where each blink picture sits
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
  // ---------- grandma's house ----------
  const SPRITES = ["gran02_mango"];
  const TT = ["We can't sell", "Grandma's house"], blink = (img, r, l) => [{ img: img + ".b", r, on: (t) => blinkAt(t, l) }];
  const petals = (t) => leaves(t, { n: 8, cols: ["#f3b7c4", "#fbe3dc", "#e88fa6"], sz: 13 });
  const girl = (t) => [breath(t, 457, 1680, 120, 190, .014), { x: 459, y: 1530, rx: 80, r: .05 * loop(t, .3, .1), px: 459, py: 1590 }, { x: 457, y: 1730, rx: 90, ry: 70, dx: 6 * loop(t, .55), px: 457, py: 1650 }];
  const SC = [
    { v: "vo01", img: "gran01", cam: { c: [[540, 960], [525, 1000]], z: [1.05, 1.17], p: [[-14, 0], [14, 0]], zp: [0, .07] }, still: [[457, 1660, 90, 170]], warp: girl, over: (t) => { birds(t, 0, 60, 640, 5, 70); petals(t); title(t, TT, { y: 400, px: 112, out: at("vo02") - .5 }); } },
    { v: "vo02", img: "gran02", cam: { c: [[520, 860], [560, 1180]], z: [1.18, 1.3], p: [[-18, 0], [18, 0]] }, still: [[528, 700, 120, 260]], tint: [1.27, 1.21, 1.13],
      warp: (t) => { const s = at("vo02"), w = Math.sin((t - s) * Math.PI * 2); return [{ x: 530, y: 850, rx: 70, ry: 110, r: .17 * w, px: 528, py: 770, hard: .5 }, { x: 417, y: 1330, rx: 330, ry: 320, r: .035 * Math.sin((t - s) * Math.PI), px: 400, py: 1590, hard: .6 }, { x: 188, y: 840, rx: 130, ry: 290, dx: 16 * loop(t, .33), r: .03 * loop(t, .45), px: 188, py: 580 }, { x: 830, y: 880, rx: 150, ry: 320, dx: -18 * loop(t, .37, .2), r: .035 * loop(t, .45, .3), px: 850, py: 590 }]; },
      over: (t) => { rays(t, 960, 640, 2.2, 4, 1500, .2, "255,236,190", .34); motes(t, 34, [120, 700, 900, 1750]); const k = pr(t, at("vo02", 7) - .15, 1.1, E.out), y = lerp(1470, 1690, k) - 30 * Math.abs(Math.sin(k * 9)) * (1 - k); if (k > 0) spr("gran02_mango", lerp(1010, 880, k), y, { r: -7 * k, d: .7, sh: 1 }); } },
    { v: "vo03", img: "gran03", dir: [0, 1], cam: { c: [[540, 930], [600, 1010]], z: [1.06, 1.72], p: [[-12, 0], [12, 0]], zp: [0, .05], e: "io" }, tint: [1.14, 1.1, 1.05], still: [[545, 1130, 400, 460]],
      warp: (t) => { const k = bump(t, at("vo03", 2), 1.2); return [{ x: 900, y: 1330, rx: 260, ry: 230, dx: -10 * k + 4 * loop(t, .4), dy: 8 * k, r: .04 * k + .012 * loop(t, .4), px: 1060, py: 1500 }, { x: 180, y: 1720, rx: 240, ry: 230, dy: 7 * loop(t, .35), px: 200, py: 1800 }]; },
      over: (t) => { rays(t, 900, -80, 2.2, 4, 1700, .2, "255,238,190", .4); motes(t, 40, [100, 200, 980, 1500]); onSheet(704, 980, .49, .5, () => write(t, "TITLE", 0, 0, 41, at("vo03", 2) - .2, .5, { al: "center" })); label(t, "Owner: Grandma", 540, 400, at("vo03", 7) - .05, at("vo04") - .35, { px: 84 }); } },
    { v: "vo04", img: "gran04", cam: { c: [[545, 1045], [560, 1112]], z: [1.05, 1.2], p: [[-14, 0], [14, 0]], zp: [0, .06] }, tint: [1.12, 1.08, 1.04], still: [[545, 1300, 540, 420]], wind: .7, vary: blink("gran04", LID.gran04, [at("vo04", 2), at("vo04", 8)]),
      warp: (t) => { const a = at("vo04", 1), n = at("vo04", 5), nod = (d) => 13 * bump(t, a + d, .42) + 8 * bump(t, a + d + .45, .36), sad = pr(t, n, .5); return [{ x: 210, y: 1030, rx: 170, ry: 170, dy: nod(0), r: .02 * loop(t, .3) + .05 * sad, px: 190, py: 1130 }, { x: 400, y: 920, rx: 150, ry: 150, dy: nod(.12), r: -.05 * sad, px: 395, py: 1030 }, { x: 690, y: 900, rx: 150, ry: 150, dy: nod(.22) + 9 * sad, px: 690, py: 1010 }, { x: 850, y: 940, rx: 120, ry: 130, dy: nod(.3), r: .03 * sad, px: 860, py: 1030 }, { x: 940, y: 1130, rx: 150, ry: 170, r: .05 * Math.sin((t - n) * 9) * bump(t, n, 1.3) + .015 * loop(t, .4), px: 950, py: 1230 }]; },
      over: (t) => { glow(t, 555, 430, 430, .3, "255,214,130"); motes(t, 14, [250, 500, 850, 1200]); steam(t, 555, 1100, { n: 4, h: 160, w: 30, r: 34, a: .16, d: .6 }); label(t, "Nobody can sign for her", 540, 400, at("vo04", 5) - .05, at("vo05") - .35, { px: 72 }); } },
    { v: "vo05", img: "gran05", cam: { c: [[545, 1085], [580, 1082]], z: [1.08, 1.4], p: [[-20, 0], [20, 0]], zp: [0, .05] }, tint: [1.04, 1.02, .98], still: [[370, 1250, 200, 520], [830, 1150, 190, 380], [790, 1500, 130, 330], [605, 1085, 90, 90]],
      warp: (t) => { const g1 = pr(t, at("vo05", 5) - .3, .7); return [{ x: 605, y: 1090, rx: 170, ry: 120, dx: -12 * g1 + 4 * loop(t, .5), dy: -8 * bump(t, at("vo05", 5) - .3, .8), px: 605, py: 1090 }, { x: 385, y: 890, rx: 180, ry: 180, r: .05 * bump(t, at("vo05", 10), .9) + .012 * loop(t, .35), px: 370, py: 1010 }, { x: 815, y: 915, rx: 150, ry: 150, r: -.05 * bump(t, at("vo05", 7), .7), dy: 5 * loop(t, .3), px: 850, py: 1010 }, { x: 330, y: 1650, rx: 220, ry: 200, dx: 8 * loop(t, .45), px: 330, py: 1450 }, { x: 795, y: 1560, rx: 130, ry: 120, dx: 9 * loop(t, .6, .2), px: 795, py: 1470 }, { x: 795, y: 1270, rx: 130, ry: 130, dy: -16 * bump(t, at("vo05", 8), .5), r: .03 * loop(t, .4), px: 795, py: 1360 }]; },
      over: (t) => { rays(t, 120, 380, .8, 6, 1800, .24, "255,240,196", .55); motes(t, 34, [150, 500, 1000, 1750]); label(t, "A paper that says", 540, 380, at("vo05", 5) - .05, at("vo06") - .35, { px: 72, sub: "who may act for her", spx: 52 }); } },
    { v: "vo06", img: "gran06", dir: [0, 1], cam: { c: [[545, 1000], [500, 1112]], z: [1.08, 1.24], p: [[-10, 0], [10, 0]], zp: [0, .04], e: "io" }, tint: [1.08, 1.05, 1], still: [[850, 1400, 300, 330]],
      warp: (t) => { const a = at("vo06", 4), k = pr(t, a, 1.1), w = k > 0 && k < 1 ? 1 : 0; return [{ x: 820, y: 1370, rx: 340, ry: 300, dx: -64 * (1 - k) + 7 * w * Math.sin(on2(t) * 31), dy: 30 * (1 - k) + 6 * w * Math.sin(on2(t) * 37), hard: .55, px: 820, py: 1370 }]; },
      over: (t) => { const a = at("vo06", 4), sheet = (f) => onSheet(285, 1567, -.431, .5, () => { g.transform(1, 0, .432, .902, 0, 0); f(); }); sheet(() => { write(t, "Grandma", 0, -78, 62, at("vo06") - 2, .1); g.fillStyle = "rgba(59,38,24,.3)"; g.fillRect(-6, -62, 330, 3); g.fillRect(-6, 18, 330, 3); });
        sheet(() => stroke(t, [[-8, -96], [120, -104], [262, -98]], a - .35, .3, 8, "rgba(176,42,34,.85)")); sheet(() => write(t, "Mother", 24, 4, 66, a, 1.1)); rays(t, 60, 160, .8, 5, 1700, .18, "255,238,190", .5); motes(t, 30, [100, 300, 1000, 1500]); label(t, "A new name", 540, 400, at("vo06", 7) - .15, at("vo07") - .35, { px: 80, sub: "on the title", spx: 52 }); } },
    { v: "vo07", img: "gran07", cam: { c: [[540, 1190], [560, 1120]], z: [1.12, 1.42], p: [[-16, 0], [16, 0]], zp: [0, .09] }, tint: [1.2, 1.15, 1.06], still: [[410, 1300, 160, 460], [650, 1350, 170, 420]], wind: 1.2,
      warp: (t) => { const o = 1 - pr(t, at("vo07"), 1.1, E.out); return [{ x: 420, y: 960, rx: 130, ry: 130, r: .05 * bump(t, at("vo07", 8), 1) + .014 * loop(t, .35), px: 410, py: 1050 }, { x: 660, y: 1100, rx: 130, ry: 130, r: -.07 * bump(t, at("vo07", 8) + .2, 1) + .015 * loop(t, .4, .3), px: 660, py: 1180 }, { x: 655, y: 1500, rx: 160, ry: 160, dx: 12 * loop(t, .6), px: 655, py: 1380 }, { x: 235, y: 900, rx: 150, ry: 420, dx: 20 * loop(t, .4) + 30 * o, px: 235, py: 560 }, { x: 890, y: 1000, rx: 170, ry: 460, dx: -22 * loop(t, .37, .2) - 30 * o, px: 850, py: 560 }, { x: 470, y: 1230, rx: 70, r: .08 * loop(t, 1), px: 470, py: 1180 }]; },
      over: (t) => { const o = pr(t, at("vo07") - .1, 1.2); glow(t, 590, 900, 760, .5 * o, "255,246,206", .1); rays(t, 590, 640, 1.57, 7, 1500, .3 * o, "255,246,206", 1.3); motes(t, 44, [200, 600, 950, 1800]); leaves(t, { n: 7, cols: ["#e7f3b0", "#fbe3dc", "#cfe58f"], sz: 14 }); label(t, "Sell it. Or keep it.", 540, 400, at("vo07", 7) - .1, at("vo08") - .35, { px: 78 }); } },
    { v: "vo08", img: "gran08", cam: { c: [[545, 1000], [600, 1075]], z: [1.05, 1.42], p: [[18, 0], [-18, 0]], zp: [0, .06] }, still: [[410, 1300, 150, 440], [650, 1300, 150, 400], [850, 1350, 150, 440]], vary: blink("gran08", LID.gran08, [at("vo08", 2), at("vo08", 9)]),
      warp: (t) => [{ x: 455, y: 1030, rx: 140, ry: 150, dy: 9 * bump(t, at("vo08", 5), .5), r: .05 * bump(t, at("vo08", 5), .9) + .014 * loop(t, .35), px: 430, py: 1140 }, { x: 645, y: 990, rx: 130, ry: 140, r: .06 * bump(t, at("vo08", 10), .9) - .014 * loop(t, .3), px: 645, py: 1090 }, { x: 850, y: 1050, rx: 150, ry: 180, r: .03 * loop(t, .35, .3), px: 850, py: 1190 }, { x: 640, y: 1255, rx: 170, ry: 90, dy: 6 * loop(t, .5), px: 640, py: 1255 }, { x: 360, y: 1100, rx: 70, ry: 150, r: .07 * loop(t, .6), px: 400, py: 1000 }, { x: 410, y: 1500, rx: 150, ry: 150, dx: 10 * loop(t, .55), px: 410, py: 1380 }, { x: 605, y: 1750, rx: 110, ry: 60, sy: 1 + .05 * loop(t, .45), px: 605, py: 1785 }],
      over: (t) => { rays(t, 120, -80, 1.0, 5, 1900, .15, "255,232,170", .5); motes(t, 16, [100, 800, 1000, 1700]); label(t, "Whose name, today?", 540, 400, at("vo08", 5) - .1, at("vo09") - .35, { px: 80 }); } },
    { v: "vo09", img: "gran09", cam: { c: [[520, 1000], [590, 1090]], z: [1.05, 1.46], p: [[-18, 0], [18, 0]], zp: [0, .06] }, tint: [1.1, 1.07, 1.04], still: [[610, 1350, 260, 480]], wind: .8,
      warp: (t) => { const L = bump(t, at("vo09", 3), 1.1) + bump(t, at("vo09", 10), 1.9), j = L * Math.sin(on2(t) * TAU * 3.2); return [{ x: 620, y: 1060, rx: 210, ry: 220, dy: -7 * j, r: -.045 * L + .016 * loop(t, .33), px: 640, py: 1190 }, { x: 610, y: 1330, rx: 230, ry: 230, dy: -5 * j, sy: 1 + .012 * loop(t, .45), px: 610, py: 1480 }, { x: 440, y: 1700, rx: 100, ry: 90, r: .09 * loop(t, .9), px: 440, py: 1640 }]; },
      over: (t) => { glow(t, 275, 1735, 330, .42 + .06 * loop(t, 1.1), "255,206,110"); flies(t, 16, [40, 850, 760, 1500]); label(t, "Call her tonight", 540, 400, at("vo09", 7) - .1, at("vo10") - .2, { px: 84 }); } },
    { v: "vo10", from: F - 1.3, img: "gran01", loop: 1, cam: { c: [[540, 940], [540, 960]], z: [1.1, 1.05], p: [[-20, 0], [-14, 0]], zp: [.03, 0], e: "out" }, still: [[457, 1660, 90, 170]], warp: girl, over: (t) => { petals(t); title(t, TT, { y: 400, px: 112, out: 0 }); } },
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
