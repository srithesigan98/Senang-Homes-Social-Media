// Painted-film kit, second version (closer to old cinema animation): every scene is one painting with a depth map. A small shader moves the camera through it, bends the leaves,
// billows the clouds and moves the characters by soft hand-placed warps (on twelves, like drawn animation). Light, rain, petals and lettering go on top.
// tools/build.py joins kit.js + scenes.js + kit-end.js into assets/lib/world.js. Everything is a function of time, and the last frame runs into the first.
(() => {
  const W = 1080, H = 1920, Q = window.CUES, TAU = Math.PI * 2, F = Q.film;
  const at = (v, i = 0) => Q[v][i][1] - 0.02, fin = (v) => Q[v][Q[v].length - 1][2];
  const cv = document.getElementById("cv"), main = cv.getContext("2d");
  const LID = {}, POSE = {}
;  // where the blink and pose drawings sit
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
  uniform sampler2D A, M, V, K, V2; uniform vec2 cam, par, wdir; uniform float sat, zoom, zp, focus, T, FL, wind, drift, wipe, von, von2, seed, dark; uniform vec4 vr, vr2, w1[8], w2[8], w3[8]; uniform int nw; uniform vec3 tint;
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
    if (von2>0.) { vec2 e=(u-vr2.xy)/vr2.zw; if (all(greaterThan(e,vec2(0.)))&&all(lessThan(e,vec2(1.)))) { vec2 f=smoothstep(vec2(0.),vec2(.12),e)*smoothstep(vec2(0.),vec2(.12),1.-e); c = mix(c, texture(V2,e).rgb, von2*f.x*f.y); } }
    c = mix(c, c*c*(3.-2.*c), .12)*tint; c = mix(vec3(dot(c,vec3(.3,.59,.11))), c, sat); c = vec3(.030,.030,.042)+c*vec3(.955,.950,.925); c *= 1.-dark; vec2 v = uv-.5; c *= 1.-.26*dot(v,v);
    if (wipe<1.) c = mix(c, vec3(.985,.955,.88), wet*.75);
    o = vec4(c*al, al);
  }`;
  let gl = null, U = {}, GC = null; const TEX = {};
  function initGL() {
    GC = mk(W, H); gl = GC.getContext("webgl2", { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false }); if (!gl) throw new Error("no webgl2");
    const sh = (ty, src) => { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); gl.useProgram(p);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    for (const n of ["A", "M", "V", "K", "cam", "par", "wdir", "zoom", "zp", "focus", "T", "FL", "wind", "drift", "wipe", "von", "von2", "V2", "seed", "dark", "vr", "vr2", "w1", "w2", "w3", "nw", "tint", "sat"]) U[n] = gl.getUniformLocation(p, n);
    ["A", "M", "V", "K", "V2"].forEach((n, i) => gl.uniform1i(U[n], i)); gl.viewport(0, 0, W, H);
  }
  function tex(name, src) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); for (const [k, v] of [["WRAP_S", "CLAMP_TO_EDGE"], ["WRAP_T", "CLAMP_TO_EDGE"], ["MIN_FILTER", "LINEAR"], ["MAG_FILTER", "LINEAR"]]) gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_" + k], gl[v]); TEX[name] = t; }
  // hand-drawn helper masks: red = water, green = "do not let the wind move this". Shapes are ellipses [x,y,rx,ry] or polygons [[x,y],...] in painting pixels.
  function helper(s) { const c = mk(270, 480), x = c.getContext("2d"); x.fillStyle = "#000"; x.fillRect(0, 0, 270, 480); x.globalCompositeOperation = "lighter"; x.filter = "blur(5px)"; x.scale(.25, .25);
    const draw = (l, col) => { x.fillStyle = col; for (const p of l || []) { x.beginPath(); if (Array.isArray(p[0])) p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); else x.ellipse(p[0], p[1], p[2], p[3], 0, 0, TAU); x.fill(); } }; draw(s.water, "#f00"); draw(s.still, "#0f0"); return c; }

  // ---------- the camera ----------
  // s.cam = {c:[[x,y],[x,y]], z:[a,b], p:[[x,y],[x,y]], zp:[a,b], e:"sine", w: () => [from, to] when the move does not fill the scene}; painting pixels are screen pixels at zoom 1
  let V = null;
  function view(s, t) {
    const m = s.cam || {}, k = E[m.e || "sine"](m.w ? clamp((t - m.w()[0]) / (m.w()[1] - m.w()[0])) : clamp((t - s.at) / (s.end - s.at))), z = lerp(...(m.z || [1.08, 1.14]), k), c = m.c || [[540, 960], [540, 960]], p = m.p || [[-16, 0], [16, 0]], zp = lerp(...(m.zp || [0, .05]), k);
    const px = lerp(p[0][0], p[1][0], k), py = lerp(p[0][1], p[1][1], k), sway = m.hand === 0 ? 0 : 1, mx = 540 / z + 6, my = 960 / z + 6;
    let cx = lerp(c[0][0], c[1][0], k) + sway * 3 * loop(t, .13), cy = lerp(c[0][1], c[1][1], k) + sway * 3 * loop(t, .17, .3); const j = s.jolt ? s.jolt.reduce((a, q) => a + (t > q && t < q + .5 ? Math.sin((t - q) * 62) * 9 * Math.exp(-(t - q) * 9) : 0), 0) : 0; cy += j; const wv = Math.floor(t * 8 + 1e-6); cx += .9 * (hash(wv * 3 + 1) - .5); cy += 1.3 * (hash(wv * 3 + 2) - .5);
    V = { cx: clamp(cx, mx, W - mx), cy: clamp(cy, my, H - my), z, px, py, zp, f: m.f ?? .35, k }; return V;
  }
  const S = (x, y, d = .35) => { const v = V, dd = d - v.f, a = x - v.cx, b = y - v.cy, m = 1 - v.zp * dd; return [540 + v.z * (a - v.px * dd) / m, 960 + v.z * (b - v.py * dd) / m]; }; // painting -> screen
  function paint(s, t, wipe) {
    const v = view(s, t), T2 = on2(t), wp = (s.warp ? s.warp(T2, t) : []).slice(0, 8), one = new Float32Array(32), two = new Float32Array(32), three = new Float32Array(32);
    wp.forEach((w, i) => { const { x, y, rx, ry = rx, dx = 0, dy = 0, r = 0, sx = 1, sy = 1, px = x, py = y + ry * .7, hard = .35 } = w; one.set([x, y, rx, ry], i * 4); two.set([dx, dy, r, sx], i * 4); three.set([px, py, sy, hard], i * 4); });
    const va = s.vary ? s.vary.find((q) => !q.ch && q.on(T2, t)) : null, vb = s.vary ? s.vary.find((q) => q.ch && q.on(T2, t)) : null;
    [["A", s.img], ["M", s.img + ".m"], ["V", va ? va.img : s.img], ["K", s.id + ".k"], ["V2", vb ? vb.img : s.img]].forEach(([, n], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, TEX[n]); });
    gl.uniform2f(U.cam, v.cx, v.cy); gl.uniform2f(U.par, v.px, v.py); gl.uniform1f(U.zoom, v.z); gl.uniform1f(U.zp, v.zp); gl.uniform1f(U.focus, v.f); gl.uniform1f(U.T, t); gl.uniform1f(U.FL, F); gl.uniform1f(U.wind, s.wind ?? 1); gl.uniform1f(U.drift, (s.sky ?? 5) * (t - (s.loop ? F : s.at)) * (s.loop || s.at ? 1 : 1));
    gl.uniform1f(U.wipe, wipe); const wd = s.dir || [.7, .7]; gl.uniform2f(U.wdir, wd[0], wd[1]); gl.uniform1f(U.seed, s.at * 7.3); gl.uniform1f(U.dark, s.dark ? s.dark(t) : 0); gl.uniform1f(U.von, va ? 1 : 0); if (va) gl.uniform4f(U.vr, va.r[0] / W, va.r[1] / H, va.r[2] / W, va.r[3] / H); gl.uniform1f(U.von2, vb ? 1 : 0); if (vb) gl.uniform4f(U.vr2, vb.r[0] / W, vb.r[1] / H, vb.r[2] / W, vb.r[3] / H);
    gl.uniform4fv(U.w1, one); gl.uniform4fv(U.w2, two); gl.uniform4fv(U.w3, three); gl.uniform1i(U.nw, wp.length); gl.uniform3fv(U.tint, s.tint || [1.02, 1, .97]); gl.uniform1f(U.sat, s.sat ?? 1.04);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish(); main.drawImage(GC, 0, 0);
  }

  // ---------- small moves for the characters ----------
  const breath = (t, x, y, rx, ry, a = .012, hz = .34, ph = 0) => ({ x, y, rx, ry, sy: 1 + a * loop(t, hz, ph), sx: 1 - a * .4 * loop(t, hz, ph) });
  const nod = (t, x, y, r, a = .03, hz = .5, ph = 0) => ({ x, y, rx: r, r: a * loop(t, hz, ph) });
  const blinkAt = (t, l) => l.some((a) => t >= a && t < a + .17);

  // two key drawings and the drawings between them, shown on twos: f(t) = 0 is the painting itself, 1 the other pose
  const blink = (n, ts) => (LID[n] ? [{ img: n + ".b", r: LID[n], on: (q) => blinkAt(q, ts) }] : []);
  const pose = (n, f, k = "p", ch = 0) => { const P = POSE[n + "." + k]; return !P ? [] : Array.from({ length: P.n }, (_, i) => ({ img: `${n}.${k}${i + 1}`, r: P.r, ch, on: (q) => Math.round(clamp(f(q)) * P.n) === i + 1 })); };
  const hold = (t, a, b, d = .42) => Math.min(pr(t, a, d, E.sine), 1 - pr(t, b, d, E.sine)), beat2 = (t, a, b, hz) => (t < a || t > b ? 0 : .5 - .5 * Math.cos(TAU * hz * (t - a)));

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

  // the wind, drawn as a few long thin strokes that run and curl; o = {n, y0, y1, a, sz, col}
  function gust(t, a, b, o = {}) { const { n = 7, y0 = 300, y1 = 1500, al = .55, w = 4, dir = 1, col = "255,255,255", curl = .35 } = o; if (t < a || t > b + 1.4) return; g.save(); g.lineCap = "round"; for (let i = 0; i < n; i++) { const t0 = a + (b - a) * (i / n) * .9 + .2 * hash(i + 3), k = (t - t0) / (1.15 + .5 * hash(i + 8)); if (k <= 0 || k >= 1) continue; const y = lerp(y0, y1, hash(i * 5 + 2)), len = 420 + 380 * hash(i + 12), N = 26, h = lerp(-len, 1080 + len * .4, E.sine(k)); g.lineWidth = w * (.6 + .8 * hash(i + 5)); let px, py; for (let q = 0; q <= N; q++) { const u = q / N, x = h + len * u, yy = y + 46 * Math.sin((x / 1080) * 4.4 + i * 1.9) * (1 - .4 * u) - 30 * u; const X = dir > 0 ? x : 1080 - x, aa = al * Math.sin(Math.PI * Math.min(1, u * 1.02)) * Math.sin(Math.PI * k) ** .6; if (q) { g.strokeStyle = `rgba(${col},${aa.toFixed(3)})`; g.beginPath(); g.moveTo(px, py); g.lineTo(X, yy); g.stroke(); } px = X; py = yy; }
      if (hash(i + 31) < curl) { g.strokeStyle = `rgba(${col},${(al * .8 * Math.sin(Math.PI * k)).toFixed(3)})`; g.beginPath(); for (let q = 0; q < 22; q++) { const an = -.4 - q * .32, r = 42 * (1 - q / 26); const X = px + dir * (r * Math.cos(an + 1.9)), Y = py - 40 + r * Math.sin(an + 1.9); q ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); } } g.restore(); }
  function bubbles(t, x, y, n = 14, h = 900, d = .6) { g.save(); for (let i = 0; i < n; i++) { const k = mod(hash(i * 5 + 1) + Math.max(1, Math.round(F / (2.6 + 2 * hash(i)))) * t / F, 1), [sx, sy] = S(x + 60 * (hash(i + 4) - .5) + 26 * Math.sin(k * 14 + i), y - h * k, d), r = (4 + 11 * hash(i + 9)) * (.6 + .6 * k) * V.z; g.globalAlpha = .75 * Math.sin(Math.PI * Math.min(1, k * 1.2 + .06)); g.lineWidth = 2; g.strokeStyle = "rgba(235,252,255,.95)"; g.fillStyle = "rgba(210,245,250,.22)"; g.beginPath(); g.arc(sx, sy, r, 0, TAU); g.fill(); g.stroke(); g.fillStyle = "rgba(255,255,255,.9)"; g.beginPath(); g.arc(sx - r * .35, sy - r * .35, r * .2, 0, TAU); g.fill(); } g.restore(); }
  // sunlight that comes through waves and wanders over the ground
  function ripples(t, y0 = 900, y1 = 1920, a = .16, col = "225,255,240") { lit(() => { g.lineWidth = 5; g.lineCap = "round"; for (let i = 0; i < 26; i++) { const y = lerp(y0, y1, hash(i * 3 + 1)), sc = .35 + .9 * (y - y0) / (y1 - y0), x = lerp(-80, 1160, hash(i * 3 + 2)) + 50 * loop(t, .11, hash(i)), k = .5 + .5 * loop(t, .3 + .2 * hash(i + 2), hash(i + 5)); g.strokeStyle = `rgba(${col},${(a * k).toFixed(3)})`; g.beginPath(); for (let q = 0; q <= 10; q++) { const u = q / 10, X = x + (u - .5) * 300 * sc, Y = y + 20 * sc * Math.sin(u * 7 + i + TAU * Math.round(.2 * F) * t / F); q ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); } }); }

  // ---------- lettering: like the titles of an old film, thin and quiet ----------
  const font = (px, f = "KiwiMaru", w = 500) => `${w} ${px}px ${f}`;
  function ink(str, x, y, px, o = {}) { const { col = "#fffdf4", edge = "rgba(38,30,34,.92)", ew = .13, f = "KiwiMaru", w = 500, al = "center" } = o; g.font = font(px, f, w); g.textAlign = al; g.textBaseline = "alphabetic"; g.lineJoin = "round"; g.save(); g.shadowColor = "rgba(20,18,30,.55)"; g.shadowBlur = px * .3; g.shadowOffsetY = px * .05; if (ew) { g.strokeStyle = edge; g.lineWidth = px * ew; g.strokeText(str, x, y); } g.restore(); g.fillStyle = col; g.fillText(str, x, y); }
  // the hook, in the open sky, already there on frame 0
  function title(t, lines, o = {}) { const { y = 400, px = 118, lh = 1.16, out = 1e9, back = F - .6, x = 540 } = o; const k = t < back ? 1 - pr(t, out, .6, E.sine) : pr(t, back, .5, E.sine); if (k <= 0) return; g.save(); g.globalAlpha *= k; lines.forEach((l, i) => ink(l, x, y + i * px * lh, px)); g.restore(); }
  // a line of lettering that appears letter by letter, soft, and goes again
  function label(t, str, x, y, a, b, o = {}) { const { px = 80, sub = "", spx = 50, col = "#fffdf4", scol = "#fff3cf" } = o, q = 1 - pr(t, b - .35, .35, E.sine); if (t < a || q <= 0) return;
    const row = (s, yy, p, a0, c) => { g.font = font(p); let X = x - g.measureText(s).width / 2; const st = Math.min(.045, .7 / s.length); [...s].forEach((ch, i) => { const k = pr(t, a0 + i * st, .28, E.sine), w = g.measureText(s.slice(0, i + 1)).width; if (k > 0) { g.save(); g.globalAlpha *= k * q; const x0 = x - g.measureText(s).width / 2 + g.measureText(s.slice(0, i)).width; ink(ch, x0, yy + 10 * (1 - k), p, { al: "left", col: c }); g.restore(); g.font = font(p); } }); };
    row(str, y, px, a, col); if (sub) row(sub, y + px * .42 + spx, spx, a + .35, scol); }
  // ink written on a sheet that is part of the painting: the frame follows the camera. o = {x,y,r,d,sk}
  function onSheet(x, y, r, d, f, sk = 0) { const [sx, sy] = S(x, y, d), m = V.z / (1 - V.zp * (d - V.f)); g.save(); g.translate(sx, sy); g.rotate(r); g.transform(1, 0, sk, 1, 0, 0); g.scale(m, m); g.globalCompositeOperation = "multiply"; f(); g.restore(); }
  function write(t, str, x, y, px, a, d = .5, o = {}) { const { col = "#3b2e2a", f = "KiwiMaru", w = 500, al = "left" } = o, n = Math.round(str.length * pr(t, a, d, E.lin)); if (!n) return; g.font = font(px, f, w); g.textAlign = "left"; g.textBaseline = "alphabetic"; g.fillStyle = col; const tw = al === "center" ? g.measureText(str).width / 2 : 0; g.fillText(str.slice(0, n), x - tw, y); }
  function stroke(t, pts, a, d, lw = 8, col = "#c0392b") { const k = pr(t, a, d, E.io); if (k <= 0) return; let L = 0; const sg = pts.slice(1).map((p, i) => { const l = Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]); L += l; return l; }); let left = L * k; g.save(); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(...pts[0]); for (let i = 0; i < sg.length && left > 0; i++) { const q = Math.min(1, left / sg[i]); g.lineTo(lerp(pts[i][0], pts[i + 1][0], q), lerp(pts[i][1], pts[i + 1][1], q)); left -= sg[i]; } g.stroke(); g.restore(); }
  const ring = (x, y, rx, ry = rx, a0 = -1.9, turns = 1.06) => Array.from({ length: 41 }, (_, i) => { const a = a0 + TAU * turns * i / 40; return [x + rx * (1 + .03 * Math.sin(i * .5)) * Math.cos(a), y + ry * (1 + .02 * i / 40) * Math.sin(a)]; });
  // ---------- he sold his land ----------
  const TT = ["He sold his land", "to go to Mecca"];
  const BRZ = "rgba(40,50,60,.75)";
  const MAN = [[905, 1520, 190, 420]];
  const o1 = (t) => { motes(t, 18, [80, 900, 1000, 1750]); };
  const w1 = (t) => [{ x: 905, y: 1480, rx: 170, ry: 380, r: .006 * loop(t, .28), sy: 1 + .005 * loop(t, .28, .2), px: 890, py: 1830 }, { x: 880, y: 1235, rx: 90, ry: 90, r: -.045 * (.5 + .5 * loop(t, .16)), px: 885, py: 1300 }, { x: 810, y: 1590, rx: 70, ry: 90, r: .05 * loop(t, .5), px: 815, py: 1480 }];
  const SPRITES = ["m_hand08", "m_cuff08"];
  // the hand with the coin is a layer of its own: it turns and reaches from the sleeve, and the sleeve lies on top of it
  function hand8(t, k) { const [px, py] = S(986 / 1.2, 1355 / 1.2, .63), z = V.z / 1.2, put = (n) => g.drawImage(IMG[n], 477 - 986, 1142 - 1355); g.save(); g.translate(px, py); g.scale(z, z); g.save(); g.rotate(.121 * k + .004 * loop(t, .4)); g.scale(1 + .147 * k, 1); put("m_hand08"); g.restore(); put("m_cuff08"); g.restore(); }
  const SC = [
    { v: "vo01", img: "m_land01", cam: { c: [[540, 960], [600, 1080]], z: [1.09, 1.24], p: [[-20, 0], [16, 0]], zp: [0, .06] }, still: MAN, sky: 8,
      warp: w1, over: (t) => { o1(t); birds(t, 0, 300, 700, 5, 46, 13, BRZ); title(t, TT, { y: 372, px: 112, out: at("vo02") - .75 }); } },
    { v: "vo02", img: "m_land02", cam: { c: [[640, 1120], [500, 1040]], z: [1.24, 1.05], p: [[16, 0], [-16, 0]], zp: [.06, 0], e: "io" }, sky: 6, still: [[620, 1130, 420, 420], [330, 1290, 170, 260]], water: [[[0, 1560], [1080, 1500], [1080, 1920], [0, 1920]]],
      warp: (t) => { const d = bump(t, at("vo02") + .1, 1.1) + bump(t, at("vo02", 5), 1.1) + bump(t, at("vo02", 10) + .2, 1.1), n = bump(t, at("vo02", 12) - .1, .45) + bump(t, at("vo02", 13) + .25, .45), w = loop(t, .55), e = bump(t, at("vo02", 11), .22) + bump(t, at("vo02", 11) + .3, .22);
        return [{ x: 440, y: 1400, rx: 130, ry: 150, r: .10 * d, dy: 14 * d, px: 420, py: 1300 }, { x: 380, y: 1130, rx: 90, ry: 90, r: .035 * d, dy: 8 * d, px: 380, py: 1200 }, { x: 565, y: 1050, rx: 190, ry: 190, r: -.05 * n + .012 * loop(t, .4), dy: 14 * n, px: 720, py: 1010 }, { x: 535, y: 1125, rx: 70, ry: 50, dx: 5 * loop(t, 1.3), px: 535, py: 1125 }, { x: 470, y: 962, rx: 60, ry: 50, r: -.35 * e, px: 505, py: 960 }, { x: 975, y: 1230, rx: 70, ry: 130, r: .16 * w, px: 965, py: 1110 }, { x: 680, y: 838, rx: 70, ry: 70, dy: -10 * Math.max(0, loop(t, .7)), r: .05 * loop(t, .7), px: 690, py: 880 }]; },
      over: (t) => { sparkle(t, [40, 1500, 1040, 1900], 22); motes(t, 12, [80, 700, 1000, 1700]); label(t, "Savings account no. 1", 540, 420, at("vo02", 4) - .1, at("vo02", 10) - .15, { px: 88 }); label(t, "No. 2", 540, 420, at("vo02", 10) - .1, at("vo03") - .35, { px: 120 }); } },
    { v: "vo03", img: "m_land03", cam: { c: [[560, 960], [500, 1120]], z: [1.05, 1.3], p: [[-14, 0], [14, 0]], zp: [0, .06] }, sky: 4, still: [[330, 1330, 330, 560], [900, 1250, 330, 600], [540, 900, 60, 800]],
      warp: (t) => { const q = on2(t), a = hold(t, at("vo03", 5) - .3, at("vo04") - .2, .4), w = a * Math.sin(TAU * 2.4 * q), v = a * Math.sin(TAU * 1.1 * q + 1), g = pr(t, at("vo03", 10) - .25, .55, E.out);
        return [{ x: 385, y: 1360, rx: 95, ry: 80, dx: 9 * w + 16 * a * clamp((t - at("vo03", 5)) / 1.4), dy: 4 * v, px: 330, py: 1370 }, { x: 290, y: 900, rx: 170, ry: 190, r: .035 * a + .008 * loop(t, .3), dy: 10 * a, px: 270, py: 1040 }, { x: 270, y: 1180, rx: 230, ry: 230, sy: 1 + .008 * loop(t, .3), px: 270, py: 1390 }, { x: 710, y: 1225, rx: 150, ry: 110, dx: -26 * g, dy: -8 * g + 3 * loop(t, .6), px: 850, py: 1250 }, { x: 930, y: 800, rx: 170, ry: 190, r: -.03 * g + .008 * loop(t, .33, .4), px: 960, py: 930 }]; },
      over: (t) => { rays(t, 200, 160, 1.0, 5, 1700, .12, "255,248,214", .5); motes(t, 20, [80, 500, 1000, 1500]); } },
    { v: "vo04", img: "m_land04", cam: { c: [[560, 1060], [540, 930]], z: [1.24, 1.05], p: [[14, 4], [-14, -4]], zp: [.06, 0] }, sky: 9, water: [[[0, 930], [1080, 930], [1080, 1330], [0, 1330]]], still: [[540, 1650, 700, 330]],
      warp: (t) => { const k = clamp((t - at("vo04") + .4) / 3.6), h = (x, y, px, py, r, ph, hz = 1.05) => ({ x, y, rx: r, ry: r, r: .20 * loop(t, hz, ph), px, py, hard: .45 });
        return [{ x: 610, y: 880, rx: 520, ry: 200, dx: 34 - 74 * k, dy: 4 * loop(t, .45), r: .006 * loop(t, .35), px: 610, py: 960, hard: .62 }, h(105, 1215, 125, 1330, 105, 0), h(238, 1230, 200, 1320, 80, .35, 1.2), h(395, 1205, 420, 1330, 105, .6), h(690, 1300, 715, 1420, 105, .15, 1.2), h(955, 1175, 990, 1300, 105, .45), h(1060, 1260, 1075, 1340, 70, .8, 1.2), h(556, 1290, 540, 1360, 60, .25, 1.35)]; },
      over: (t) => { const s0 = S(570 + 34 - 74 * clamp((t - at("vo04") + .4) / 3.6), 690, .05); lit(() => { for (let i = 0; i < 9; i++) { const q = mod(i / 9 + t / 2.6, 1); blob(s0[0] + 190 * q, s0[1] - 120 * q, (26 + 70 * q) * V.z, "235,235,238", .30 * Math.sin(Math.PI * q)); } }); birds(t, at("vo04") - .5, 120, 620, 4, 70, 17, "rgba(90,105,120,.85)"); sparkle(t, [60, 980, 1020, 1180], 14); } },
    { v: "vo05", img: "m_land05", cam: { c: [[540, 828], [505, 775]], z: [1.17, 1.28], p: [[-10, 0], [10, 0]], zp: [0, .04] }, sky: 3, still: [[190, 1000, 330, 420], [760, 900, 500, 900]],
      warp: (t) => { const j = loop(t, 1.5), nod = (i) => .035 * loop(t, .42 + .07 * i, i) + .04 * bump(t, at("vo05", 6) + .12 * i, .9);
        return [{ x: 610, y: 1310, rx: 120, ry: 115, r: .05 * j, dy: 5 * loop(t, 1.5, .25), px: 580, py: 1400 }, { x: 470, y: 1160, rx: 130, ry: 130, r: .025 * loop(t, .5) + .03, px: 440, py: 1290 }, { x: 188, y: 770, rx: 90, ry: 110, r: nod(0), px: 188, py: 860 }, { x: 366, y: 740, rx: 90, ry: 110, r: nod(1), px: 366, py: 835 }, { x: 665, y: 790, rx: 85, ry: 110, r: -nod(2), px: 665, py: 885 }, { x: 838, y: 850, rx: 95, ry: 115, r: -nod(3), px: 850, py: 945 }, { x: 430, y: 1450, rx: 230, ry: 260, sy: 1 + .008 * loop(t, .5), px: 430, py: 1740 }, { x: 1030, y: 1230, rx: 110, ry: 230, r: .03 * loop(t, .5, .3), px: 1060, py: 1450 }]; },
      over: (t) => { rays(t, 80, 200, .7, 5, 1700, .12, "255,232,180", .6); motes(t, 24, [80, 600, 1000, 1800]); label(t, "Haji", 540, 420, at("vo05", 5) - .05, at("vo06") - .35, { px: 130, sub: "he who has made the haj", spx: 54 }); } },
    { v: "vo06", img: "m_land06", cam: { c: [[335, 1040], [540, 985]], z: [1.72, 1.05], p: [[-12, 0], [14, 0]], zp: [.05, 0], e: "io", w: () => [at("vo06", 5) - .1, at("vo06", 9) + .5] }, sky: 3, tint: [.98, 1, 1.04], still: [[290, 1250, 170, 620], [540, 1370, 540, 280]],
      warp: (t) => { const n = pr(t, at("vo06", 9) + .1, .9, E.sine), st = pr(t, at("vo06") - .5, 2.4, E.out), k = t - at("vo06");
        return [{ x: 300, y: 830, rx: 130, ry: 130, r: .012 * loop(t, .28) + .07 * n, dy: 8 * n, px: 315, py: 915 }, { x: 290, y: 1090, rx: 210, ry: 260, sy: 1 + .008 * loop(t, .3) - .012 * n, px: 290, py: 1300 }, { x: 390, y: 1330, rx: 70, ry: 120, r: .02 * loop(t, .3, .2), px: 370, py: 1220 }, { x: 850, y: 965, rx: 300, ry: 130, dx: 30 - 13 * k, dy: 2.5 * loop(t, 1.1), px: 850, py: 1020, hard: .6 }, { x: 712, y: 945, rx: 70, ry: 60, r: .06 * loop(t, .8), px: 745, py: 940 }]; },
      over: (t) => { lit(() => { for (let i = 0; i < 7; i++) { const x = 1080 * mod(hash(i + 3) + .5 * t / 52.25 * (1 + i % 2), 1.3) - 160, y = 860 + 70 * (i % 3); const [sx, sy] = S(x, y, .05); g.save(); g.translate(sx, sy); g.scale(2.6, .55); blob(0, 0, 210 * V.z, "236,242,246", .26); g.restore(); } }); } },
    { v: "vo07", img: "m_land07", cam: { c: [[580, 900], [500, 1130]], z: [1.05, 1.32], p: [[-16, 0], [16, 0]], zp: [0, .07] }, sky: 0,
      warp: (t) => { const q = on2(t), type = t < at("vo07", 14) || t > at("vo07", 15) + .3 ? 1 : 0, a = type * Math.sin(TAU * 4.1 * q), b2 = type * Math.sin(TAU * 3.3 * q + 1.2), c = (t - at("vo07") + .3) % 1.9, car = 26 * (c < 1.6 ? .5 - c / 1.6 : -.5 + (c - 1.6) / .3), stop = pr(t, at("vo07", 7) - .1, .5, E.sine) * (1 - pr(t, at("vo07", 10), .6, E.sine));
        return [{ x: 735, y: 1355, rx: 70, ry: 50, dy: 7 * a, px: 650, py: 1380 }, { x: 660, y: 1395, rx: 85, ry: 60, dy: 8 * b2, dx: 3 * a, px: 560, py: 1420 }, { x: 905, y: 1318, rx: 110, ry: 60, dx: car, hard: .5 }, { x: 395, y: 925, rx: 170, ry: 170, r: .012 * loop(t, .3) - .05 * stop, dy: 5 * (1 - stop) + 2 * b2 * .4, px: 370, py: 1080 }, { x: 330, y: 1250, rx: 250, ry: 280, sy: 1 + .008 * loop(t, .32), px: 330, py: 1500 }]; },
      over: (t) => { glow(t, 880, 1130, 330, .42, "255,226,150", .7); glow(t, 812, 560, 150, .34, "210,226,255", .05); lit(() => { const [sx, sy] = S(700, 1380, .75); blob(sx, sy, 330 * V.z, "255,220,150", .14); }); motes(t, 16, [500, 1000, 1050, 1500], "255,226,160", .55, 6); label(t, "1959", 540, 470, at("vo07", 9) - .1, at("vo08") - .35, { px: 150 }); } },
    { v: "vo08", img: "m_land08", cam: { c: [[425, 790], [545, 838]], z: [1.36, 1.15], p: [[10, 0], [-10, 0]], zp: [.03, 0], e: "io" }, sky: 6, still: [[800, 1100, 420, 900], [360, 1390, 90, 230], [200, 1570, 150, 140]],
      warp: (t) => { const lk = pr(t, at("vo08", 7) - .1, .7, E.sine); return [{ x: 860, y: 560, rx: 250, ry: 300, r: -.035 * lk + .006 * loop(t, .3), px: 960, py: 800 }, { x: 165, y: 850, rx: 60, ry: 50, r: .10 * loop(t, .45), px: 200, py: 850 }]; },
      over: (t) => { const D = [at("vo08", 3), at("vo08", 6)], q = on2(t), k = Math.max(...D.map((d) => Math.min(pr(q, d - .42, .38, E.sine), 1 - pr(q, d + .12, .34, E.sine))));
        for (const d of D) { const u = (t - d) / .17, s = bump(t, d + .13, .5); if (u > 0 && u < 1) { const [x, y] = S(386, lerp(1196, 1262, u * u), .69); g.save(); g.beginPath(); g.rect(0, 0, W, S(0, 1230, .69)[1]); g.clip(); g.translate(x, y); g.scale(.45 + .55 * Math.abs(Math.cos(u * 4)), 1); g.fillStyle = "#c7a24e"; g.strokeStyle = "#2f2416"; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 22 * V.z, 0, TAU); g.fill(); g.stroke(); g.restore(); } if (s) glow(t, 360, 1225, 110, .45 * s, "255,232,150", .69); }
        hand8(t, k); motes(t, 14, [60, 500, 600, 1500]); label(t, "Save a little", 540, 420, at("vo08") - .1, at("vo08", 7) - .1, { px: 108 }); label(t, "Keep the land", 540, 420, at("vo08", 7) - .05, at("vo09") - .35, { px: 114 }); } },
    { v: "vo09", img: "m_land09", cam: { c: [[620, 1000], [500, 1035]], z: [1.07, 1.14], p: [[-18, 0], [18, 0]], zp: [0, .07] }, sky: 0,
      warp: (t) => { const q = on2(t), g = pr(q, at("vo09", 1), .5, E.sine), pass = bump(q, at("vo09", 2) - .2, 1.6), nod = bump(q, at("vo09", 11) - .1, 1.1) + bump(q, at("vo09") + .5, .9);
        return [{ x: 580, y: 1175, rx: 150, ry: 90, dx: 16 * pass, dy: 7 * loop(t, .45) - 5 * pass, px: 580, py: 1175 }, { x: 270, y: 800, rx: 170, ry: 180, r: .05 * nod + .008 * loop(t, .3), px: 262, py: 960 }, { x: 830, y: 985, rx: 170, ry: 180, r: -.045 * nod + .008 * loop(t, .27, 1), px: 850, py: 1150 }, { x: 458, y: 870, rx: 90, ry: 110, r: .035 * loop(t, .33, 2), px: 458, py: 965 }, { x: 565, y: 805, rx: 85, ry: 110, r: .03 * loop(t, .29, 4), px: 565, py: 900 }, { x: 995, y: 845, rx: 100, ry: 120, r: .035 * loop(t, .31, 3), px: 995, py: 950 }, { x: 235, y: 1180, rx: 200, ry: 260, sy: 1 + .007 * loop(t, .3), px: 235, py: 1330 }]; },
      over: (t) => { rays(t, 120, 180, .8, 6, 1700, .12, "255,244,206", .7); motes(t, 22, [80, 500, 1000, 1600]); label(t, "1963", 540, 452, at("vo09", 3) - .1, at("vo09", 11) - .2, { px: 150 }); label(t, "Tabung Haji", 540, 420, at("vo09", 11) - .05, at("vo10") - .35, { px: 116, sub: "the pilgrims' savings fund", spx: 54 }); } },
    { v: "vo10", img: "m_land10", cam: { c: [[545, 985], [540, 905]], z: [1.2, 1.05], p: [[9, 0], [-9, 0]], zp: [.04, 0], e: "io" }, sky: 2, still: [[427, 1000, 170, 190], [900, 900, 400, 320]],
      warp: (t) => { const q = on2(t), st = TAU * .85 * q, b = Math.abs(Math.sin(st)), sw = Math.sin(st), g = Math.abs(Math.sin(st * 1.5 + .6)), look = pr(t, at("vo10", 9), .8, E.sine);
        return [{ x: 420, y: 1230, rx: 210, ry: 420, dy: -9 * b, r: .010 * sw, px: 420, py: 1680 }, { x: 655, y: 1400, rx: 170, ry: 330, dy: -15 * g, r: .022 * Math.sin(st * 1.5), px: 655, py: 1700 }, { x: 427, y: 990, rx: 110, ry: 130, r: .035 * look + .010 * loop(t, .3), px: 427, py: 1075 }, { x: 775, y: 1200, rx: 130, ry: 120, r: .10 * loop(t, .9) + .04 * loop(t, 1.7), dy: 6 * loop(t, .7), px: 765, py: 1360 }, { x: 310, y: 1290, rx: 60, ry: 170, r: .06 * sw, px: 330, py: 1120 }, { x: 660, y: 1320, rx: 120, ry: 110, r: -.05 * look + .025 * loop(t, .8), px: 660, py: 1430 }, { x: 830, y: 1075, rx: 80, ry: 70, r: .06 * Math.max(0, loop(t, .25)), px: 800, py: 1050 }]; },
      over: (t) => { birds(t, at("vo10") + .6, 200, 520, 4, 60, 13, BRZ); motes(t, 24, [80, 700, 1000, 1800]); label(t, "Slow to buy", 540, 420, at("vo10") - .1, at("vo10", 5) - .05, { px: 104 }); label(t, "Quick to sell", 540, 420, at("vo10", 5), at("vo10", 9) - .15, { px: 104 }); label(t, "What will you", 540, 400, at("vo10", 13) - .1, at("vo11") - .3, { px: 100, sub: "come home to?", spx: 88, scol: "#fffdf4" }); label(t, "Selamat Hari Raya", 540, 400, at("vo11") - .05, F - 1.05, { px: 100, sub: "Aidiladha", spx: 92, scol: "#fff3cf" }); } },
    { v: "vo11", from: F - 1.0, img: "m_land01", loop: 1, cam: { c: [[535, 955], [540, 960]], z: [1.08, 1.09], p: [[-24, 0], [-20, 0]], zp: [0, 0] }, still: MAN, sky: 8,
      warp: w1, over: (t) => { o1(t); birds(t, F, 300, 700, 5, 46, 13, BRZ); title(t, TT, { y: 372, px: 112, out: 0 }); } },
  ];

  // ---------- the film: cuts and soft dissolves, as in an old film; wash: 1 bleeds in like wet paint ----------
  const DUR = 0.42;
  const byLine = SC.map((s, i) => ({ ...s, id: "s" + i }));
  byLine.forEach((s, i) => { s.at = i ? (typeof s.from === "number" ? s.from : at(s.v, 0) - .3) : 0; }); byLine.forEach((s, i) => { s.end = i + 1 < byLine.length ? byLine[i + 1].at + DUR : F; });
  function draw(t) {
    g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.filter = "none";
    let i = byLine.length - 1; while (i > 0 && t < byLine[i].at) i--;
    const one = (s, k) => { g.globalAlpha = s.wash ? 1 : k; paint(s, t, s.wash ? k : 1); g.globalAlpha = 1; if (s.over) { g.save(); g.globalAlpha = k; s.over(t, V.k); g.restore(); } };
    const k = i ? clamp((t - byLine[i].at) / DUR) : 1; if (k < 1) one(byLine[i - 1], 1); one(byLine[i], k < 1 ? E.sine(k) : 1);
    if (typeof OVER === "function") OVER(t);
    g.globalAlpha = .5; g.globalCompositeOperation = "soft-light"; g.drawImage(IMG["grain" + mod(Math.floor(t * 8 + 1e-6), 3)], 0, 0, W, H); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
  }
  const ready = (async () => {
    const load = (n, u) => new Promise((ok, no) => { const im = new Image(); im.onload = () => { IMG[n] = im; ok(); }; im.onerror = () => no(new Error("missing " + u)); im.src = u; });
    const pics = [...new Set(byLine.map((s) => s.img))], vars = [...new Set(byLine.flatMap((s) => (s.vary || []).map((v) => v.img)))];
    await Promise.all([...[["KiwiMaru", "KiwiMaru", "500"]].map(async ([f, n, w]) => document.fonts.add(await new FontFace(n, `url(assets/fonts/${f}.woff2)`, { weight: w }).load())),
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
