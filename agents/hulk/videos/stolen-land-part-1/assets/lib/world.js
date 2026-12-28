// Painted-film kit, second version (closer to old cinema animation): every scene is one painting with a depth map. A small shader moves the camera through it, bends the leaves,
// billows the clouds and moves the characters by soft hand-placed warps (on twelves, like drawn animation). Light, rain, petals and lettering go on top.
// tools/build.py joins kit.js + scenes.js + kit-end.js into assets/lib/world.js. Everything is a function of time, and the last frame runs into the first.
(() => {
  const W = 1080, H = 1920, Q = window.CUES, TAU = Math.PI * 2, F = Q.film;
  const at = (v, i = 0) => Q[v][i][1] - 0.02, fin = (v) => Q[v][Q[v].length - 1][2];
  const cv = document.getElementById("cv"), main = cv.getContext("2d");
  const LID = {}
, POSE = {}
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
  // ---------- the stolen land, part 1 ----------
  const TT = ["She never sold", "her land"];
  const sway = (t, a = 1) => a * loop(t, .28);
  const w1 = (t) => { const f = 15 * loop(t, .16); return [{ x: 551, y: 885, rx: 380, ry: 340, dy: f, r: .012 * loop(t, .12, .2), hard: .78, px: 551, py: 885 }, { x: 548, y: 1470, rx: 170, ry: 330, r: .014 * sway(t), px: 548, py: 1740 }, { x: 398, y: 1190, rx: 90, ry: 130, r: .06 * loop(t, .45), px: 450, py: 1290 }, { x: 690, y: 1190, rx: 90, ry: 130, r: -.06 * loop(t, .45, .2), px: 645, py: 1290 }]; };
  const o1 = (t) => { crumbs(t, 551, 1080, 14); motes(t, 14, [80, 900, 1000, 1750]); };
  // crumbs of soil that keep falling from the roots
  function crumbs(t, x, y, n) { g.save(); g.fillStyle = "#6b4426"; g.strokeStyle = "rgba(40,22,12,.8)"; g.lineWidth = 2; for (let i = 0; i < n; i++) { const k = mod(hash(i * 5 + 1) + Math.max(1, Math.round(F / (2.2 + 1.6 * hash(i)))) * on2(t) / F, 1), [sx, sy] = S(x + 420 * (hash(i + 40) - .5), y + 560 * k * k, .4), r = (4 + 6 * hash(i + 9)) * V.z; g.globalAlpha = Math.min(1, 5 * k) * Math.min(1, 6 * (1 - k)); g.beginPath(); g.ellipse(sx, sy, r, r * .8, i, 0, TAU); g.fill(); g.stroke(); } g.restore(); }
  // the forged signature: a scribble that ends where the pen is painted; the hand follows it
  const SIG = Array.from({ length: 61 }, (_, i) => { const u = i / 60, a = i < 14 ? 36 : [15, 10, 24, 9, 13, 20][Math.floor(i / 8) % 6], e = Math.min(1, 7 * (1 - u)); return [566 - 104 * (1 - u) + 9 * Math.sin(i * .8) * e, 1532 - 22 * (1 - u) + a * Math.cos(i * .8 + .4) * e]; });
  const sigK = (t) => pr(t, at("vo04", 2) - .12, 1.55, E.lin);
  // the eyes in the dark: they blink one after the other, and shine when they look at you
  const EYES = [[363, 1403, 390, 1408, .7], [498, 1409, 525, 1410, .62], [652, 1418, 675, 1422, .6], [713, 1391, 738, 1388, .6]];
  function eyes(t, w) { EYES.forEach(([x, y, u, v, d], i) => { const c = mod(t * .55 + i * .23, 1) < .07; [[x, y], [u, v]].forEach(([a, b]) => { const [sx, sy] = S(a, b, d); if (c) { g.fillStyle = "#07090c"; g.beginPath(); g.ellipse(sx, sy, 10 * V.z, 9 * V.z, 0, 0, TAU); g.fill(); } else if (w > .02) lit(() => blob(sx, sy, 34 * V.z, "255,244,190", .75 * w)); }); }); }
  const SC = [
    { v: "vo01", img: "m_land01", cam: { c: [[545, 950], [548, 985]], z: [1.05, 1.17], p: [[-14, 0], [14, 0]], zp: [0, .05] }, still: [[551, 960, 330, 230], [548, 1500, 160, 330]], sky: 7, water: [[[0, 1580], [170, 1580], [170, 1920], [0, 1920]], [[930, 1580], [1080, 1580], [1080, 1920], [930, 1920]]],
      warp: w1, over: (t) => { o1(t); title(t, TT, { y: 352, px: 118, out: at("vo02") - .7 }); } },
    { v: "vo02", img: "m_land02", cam: { c: [[560, 860], [640, 1080]], z: [1.07, 1.32], p: [[-7, 0], [7, 0]], zp: [0, .025] }, still: [[790, 1280, 260, 520], [1000, 1560, 160, 260]], sky: 0, water: [[[0, 1160], [560, 1160], [560, 1310], [0, 1310]]],
      warp: (t) => { const n = bump(t, at("vo02", 9) - .15, .55); return [{ x: 760, y: 1010, rx: 150, ry: 160, r: -.045 * n + .012 * sway(t), px: 770, py: 1130 }, { x: 640, y: 1360, rx: 130, ry: 130, dy: -14 * n + 3 * sway(t), px: 700, py: 1420 }, { x: 1060, y: 1500, rx: 60, ry: 90, r: .16 * loop(t, .55), px: 1040, py: 1570 }, { x: 390, y: 1185, rx: 110, ry: 80, dy: 5 * loop(t, .3), r: .02 * loop(t, .25), px: 390, py: 1230 }]; },
      over: (t) => { rays(t, 1000, 60, 2.2, 5, 1800, .12, "255,248,214", .5); motes(t, 22, [60, 900, 1020, 1800]); sparkle(t, [20, 1180, 520, 1300], 12); flutter(t, 250, 1500, { seed: .2 }); birds(t, at("vo02") - .3, 260, 900, 3, 46, 15, "rgba(50,60,80,.75)"); label(t, "Penang, by the sea", 540, 420, at("vo02", 1), at("vo02", 5) - .1, { px: 92 }); label(t, "On paper, hers", 540, 420, at("vo02", 5) + .02, at("vo03") - .35, { px: 100 }); } },
    { v: "vo03", img: "m_land03", cam: { c: [[560, 1300], [540, 960]], z: [1.42, 1.08], p: [[6, 0], [-6, 0]], zp: [.025, 0], e: "io", w: () => [at("vo03") + .1, at("vo03", 4) + .2] }, still: [[540, 1300, 270, 620], [160, 1300, 160, 420], [960, 1300, 120, 420]], sky: 7,
      warp: (t) => { const h = bump(t, at("vo03", 6) - .1, .3) + bump(t, at("vo03", 6) + .28, .3); return [{ x: 540, y: 800, rx: 250, ry: 160, r: .016 * sway(t), dy: 5 * sway(t), px: 540, py: 940 }, { x: 692, y: 1470, rx: 80, ry: 150, r: .09 * loop(t, .5), px: 688, py: 1370 }, { x: 372, y: 1540, rx: 110, ry: 180, r: -.03 * loop(t, .4, .2), px: 390, py: 1390 }, { x: 944, y: 960, rx: 100, ry: 90, dy: -20 * h, r: -.06 * h, px: 950, py: 1030 }, { x: 540, y: 1650, rx: 180, ry: 160, dx: 7 * loop(t, .5, .1), px: 540, py: 1500 }]; },
      over: (t) => { glow(t, 692, 1480, 260, .5, "255,206,120", .7); motes(t, 14, [80, 1200, 1000, 1800], "255,220,160"); label(t, "The same name", 540, 420, at("vo03", 4) - .1, at("vo04") - .35, { px: 100, sub: "not the same woman", spx: 60 }); } },
    { v: "vo04", img: "m_land04", cam: { c: [[520, 1300], [560, 905]], z: [1.6, 1.12], p: [[12, 0], [-12, 0]], zp: [.06, .01], e: "io", w: () => [at("vo04", 5) - .1, at("vo04", 9)] }, wind: 0, sky: 0,
      warp: (t) => { const q = on2(t), k = sigK(t), n = Math.round(60 * k), dx = SIG[n][0] - 566, dy = SIG[n][1] - 1532, h = bump(t, at("vo04", 12) - .1, .5) - bump(t, at("vo04", 14) - .1, .5); return [{ x: 770, y: 1425, rx: 440, ry: 320, dx: k < 1 ? dx : 0, dy: k < 1 ? dy * .6 : 0, px: 770, py: 1425, hard: .58 }, { x: 532, y: 655, rx: 130, ry: 150, r: .05 * Math.sin(TAU * .7 * q) + .05 * h, px: 532, py: 770 }, { x: 532, y: 1000, rx: 230, ry: 330, sy: 1 + .008 * loop(t, .34), px: 532, py: 1330 }]; },
      over: (t) => { glow(t, 190, 1130, 330, .42, "255,238,160", .7); glow(t, 770, 335, 190, .22, "220,236,255", .1); motes(t, 12, [60, 1000, 700, 1500], "255,240,180");
        g.save(); g.globalCompositeOperation = "multiply"; const o = S(222, 1532, .72), m = V.z; g.translate(o[0], o[1]); g.rotate(-.27); g.scale(m, m); g.font = font(27); g.fillStyle = "rgba(70,52,40,.85)"; g.textAlign = "left"; g.fillText("Transfer of land", 0, 0); g.restore();
        g.save(); g.globalCompositeOperation = "multiply"; g.strokeStyle = "#1b2a5e"; g.lineWidth = 4.2 * V.z; g.lineCap = g.lineJoin = "round"; g.beginPath(); const N = Math.round(60 * sigK(t)); for (let i = 0; i <= N; i++) { const [x, y] = S(SIG[i][0], SIG[i][1], .72); i ? g.lineTo(x, y) : g.moveTo(x, y); } if (N) g.stroke(); g.restore();
        label(t, "A forged signature", 540, 420, at("vo04", 2), at("vo04", 6), { px: 90 }); label(t, "The buyer didn't know", 540, 420, at("vo04", 10), at("vo05") - .35, { px: 80 }); } },
    { v: "vo05", img: "m_land05", cam: { c: [[560, 1180], [690, 1270]], z: [1.46, 1.66], p: [[-14, 0], [14, 0]], zp: [0, .06] }, wind: 0, sky: 0,
      warp: (t) => { const q = on2(t), a = t > at("vo05", 3) - .1 && t < at("vo05", 8) ? 1 : 0, b = bump(t, at("vo05", 11) - .1, .6); return [{ x: 400, y: 1190, rx: 200, ry: 190, dx: a * 7 * Math.sin(TAU * 2.6 * q) + 34 * b, dy: a * 5 * Math.sin(TAU * 1.9 * q) - 26 * b, px: 330, py: 1230 }, { x: 392, y: 1010, rx: 130, ry: 130, r: .02 * loop(t, .4) + .05 * b, px: 370, py: 1110 }, { x: 980, y: 1450, rx: 120, ry: 110, dy: 16 * loop(t, .3), r: .10 * loop(t, .22), px: 980, py: 1450 }, { x: 1040, y: 1270, rx: 90, ry: 80, dy: 14 * loop(t, .26, .3), r: .12 * loop(t, .3), px: 1040, py: 1270 }]; },
      over: (t) => { rays(t, 330, 420, 1.0, 5, 1400, .16, "255,240,196", .5); motes(t, 24, [200, 500, 1000, 1500], "255,240,200");
        onSheet(752, 1215, -.10, .62, () => { write(t, "Owner", -146, -96, 40, at("vo05") - .3, .02, { col: "#7a6a52" }); write(t, "her name", -146, -26, 60, at("vo05") - .3, .02, { col: "#3b2e2a" }); stroke(t, [[-156, -42], [-70, -50], [20, -40], [122, -48]], at("vo05", 11) - .1, .4, 9, "#a8322b"); write(t, "the buyer", -146, 50, 56, at("vo05", 3), .9, { col: "#1f3a6b" }); }, -.10);
        label(t, "The land register", 540, 420, at("vo05") + .05, at("vo06") - .35, { px: 92 }); } },
    { v: "vo06", img: "m_land06", cam: { c: [[545, 838], [545, 806]], z: [1.15, 1.2], p: [[-4, 0], [4, 0]], zp: [0, .01] }, wind: .4, sky: 6,
      warp: (t) => { const k = .075 * (hold(t, at("vo06", 5) - .1, at("vo06", 10), .7) - hold(t, at("vo06", 10) + .1, 99, .8)) + .010 * loop(t, .3), d = 292 * k; return [{ x: 549, y: 640, rx: 380, ry: 150, r: -k, px: 549, py: 640, hard: .8 }, { x: 262, y: 1290, rx: 260, ry: 560, dy: d, dx: 4 * loop(t, .35), px: 262, py: 700, hard: .74 }, { x: 838, y: 1290, rx: 260, ry: 560, dy: -d, dx: 4 * loop(t, .35, .4), px: 838, py: 700, hard: .74 }, { x: 260, y: 1115, rx: 110, ry: 110, r: .05 * bump(t, at("vo06", 9) - .1, .7) + .01 * loop(t, .4), px: 265, py: 1200 }, { x: 838, y: 1150, rx: 100, ry: 100, r: -.05 * bump(t, at("vo06", 14) - .1, .6), px: 838, py: 1230 }]; },
      over: (t) => { rays(t, 330, 760, 1.35, 4, 1300, .11, "255,244,196", .5); rays(t, 770, 760, 1.75, 4, 1300, .11, "255,244,196", .5); motes(t, 24, [120, 700, 960, 1650], "255,240,190"); label(t, "Who keeps the land?", 540, 420, at("vo06", 1) - .1, at("vo06", 5) - .02, { px: 88 }); label(t, "The owner", 540, 420, at("vo06", 5) + .06, at("vo06", 10) - .05, { px: 100, sub: "who was robbed?", spx: 58 }); label(t, "The buyer", 540, 420, at("vo06", 10) + .03, at("vo07") - .35, { px: 100, sub: "who paid?", spx: 58 }); } },
    { v: "vo07", img: "m_land07", cam: { c: [[545, 1230], [545, 770]], z: [1.44, 1.24], p: [[0, 20], [0, -20]], zp: [.04, .02], e: "io", w: () => [at("vo07", 8), at("vo07", 15) + .2] }, wind: 0, still: [[545, 1000, 420, 700]], sky: 6,
      warp: (t) => { const a = bump(t, at("vo07", 4) - .1, .8), b = bump(t, at("vo07", 9) - .1, .7); return [{ x: 547, y: 1475, rx: 70, ry: 60, r: -.05 * a + .04 * b + .01 * loop(t, .3), dy: 5 * a - 9 * b, px: 547, py: 1530 }, { x: 547, y: 1640, rx: 90, ry: 190, r: .010 * loop(t, .28), px: 547, py: 1800 }, { x: 547, y: 345, rx: 60, ry: 50, r: .05 * bump(t, at("vo07", 16) - .2, .7), px: 547, py: 390 }]; },
      over: (t) => { glow(t, 547, 270, 330, .20, "255,250,226", .1); motes(t, 22, [120, 500, 980, 1750], "255,244,214"); const e = at("vo07", 10) + .1; label(t, "1995: the buyer", 540, 520, at("vo07", 0), e, { px: 88 }); label(t, "1997: the owner", 540, 660, at("vo07", 5), e, { px: 88, col: "#ffe9a8" }); label(t, "The highest court", 540, 700, at("vo07", 11), at("vo08") - .35, { px: 88 }); } },
    { v: "vo08", img: "m_land08", cam: { c: [[545, 935], [505, 1230]], z: [1.05, 1.44], p: [[-6, 0], [6, 0]], zp: [0, .02], e: "io", w: () => [at("vo08", 5), at("vo08", 10) + .3] }, wind: 1, still: [[345, 1350, 190, 460], [545, 1170, 90, 110], [540, 1180, 420, 380], [230, 1690, 130, 180]], sky: 7,
      warp: (t) => { const q = on2(t), l = bump(t, at("vo08", 10) - .12, .22), a = at("vo08", 10) + .1, j = t > a && t < a + .8 ? Math.sin((t - a) * 34) * Math.exp(-(t - a) * 6) : 0; return [{ x: 545, y: 1150, rx: 85, ry: 105, dy: -10 * l, r: .07 * j, px: 545, py: 1080 }, { x: 350, y: 1040, rx: 100, ry: 110, r: .05 * pr(t, at("vo08", 11), .8, E.sine) + .012 * loop(t, .3), px: 345, py: 1120 }, { x: 345, y: 1250, rx: 150, ry: 170, sy: 1 + .008 * loop(t, .33), px: 345, py: 1400 }, { x: 232, y: 1590, rx: 70, ry: 75, r: .05 * Math.sin(TAU * .35 * q), px: 232, py: 1650 }, { x: 240, y: 1785, rx: 60, ry: 40, r: .12 * loop(t, .6), px: 200, py: 1790 }]; },
      over: (t) => { sparkle(t, [450, 1000, 850, 1130], 9, "255,250,220", .1); leaves(t, { n: 6, cols: ["#e98aa8", "#f4b6c6"], sz: 13, y0: 500, y1: 1500, slow: 1.2 }); motes(t, 16, [80, 900, 1000, 1800], "255,232,190"); birds(t, at("vo08") - .3, 250, 200, 4, 46, 14, "rgba(40,50,80,.75)"); label(t, "2000: the answer", 540, 420, at("vo08", 1), at("vo08", 8) - .05, { px: 92 }); label(t, "The buyer keeps it", 540, 420, at("vo08", 8) + .02, at("vo09") - .35, { px: 92 }); } },
    { v: "vo09", img: "m_land09", cam: { c: [[545, 900], [545, 1120]], z: [1.05, 1.27], p: [[-5, 0], [5, 0]], zp: [0, .015] }, wind: .6, still: [[545, 1500, 400, 340]], sky: 8, tint: [.98, 1, 1.05],
      warp: (t) => { const h = (a, k) => .035 * bump(t, at("vo09", a) - .1, .6) * k; return [{ x: 357, y: 1385, rx: 110, ry: 95, r: .02 * loop(t, .33) + h(4, 1), px: 357, py: 1450 }, { x: 505, y: 1395, rx: 95, ry: 85, r: .02 * loop(t, .29, .3) - h(5, 1), px: 505, py: 1450 }, { x: 655, y: 1405, rx: 70, ry: 70, r: .02 * loop(t, .37, .5) + h(6, 1), px: 655, py: 1450 }, { x: 755, y: 1375, rx: 110, ry: 95, r: .02 * loop(t, .31, .7) - h(8, 1), px: 755, py: 1450 }, { x: 600, y: 1070, rx: 90, ry: 90, r: .06 * bump(t, at("vo09", 5), .5), px: 600, py: 1130 }, { x: 815, y: 560, rx: 80, ry: 90, r: .03 * loop(t, .3), px: 815, py: 620 }]; },
      over: (t) => { glow(t, 330, 815, 220, .42, "255,226,120", .4); glow(t, 780, 890, 220, .42, "255,226,120", .4); glow(t, 530, 205, 260, .24, "220,236,255", .02); eyes(t, hold(t, at("vo09", 9) - .1, 99, .25)); motes(t, 12, [80, 900, 1000, 1700], "190,210,255"); label(t, "Nine years", 540, 420, at("vo09", 1), at("vo10") - .35, { px: 110, sub: "2000 to 2010", spx: 62 }); } },
    { v: "vo10", img: "m_land10", cam: { c: [[545, 900], [548, 1010]], z: [1.05, 1.36], p: [[-6, 0], [6, 0]], zp: [0, .025] }, wind: .8, still: [[555, 1300, 180, 380]], sky: 9, dark: (t) => .34 * (1 - pr(t, at("vo10", 2), 1.6, E.sine)),
      warp: (t) => { const a = pr(t, at("vo10", 3) - .2, .8, E.sine), w = .012 * Math.sin(TAU * .5 * on2(t)); return [{ x: 548, y: 1190, rx: 200, ry: 230, dy: 10 * (1 - a), r: w, px: 548, py: 1330 }, { x: 555, y: 1030, rx: 70, ry: 70, r: -.07 * bump(t, at("vo10", 8) - .2, 1.2) + .012 * loop(t, .3), px: 555, py: 1070 }]; },
      over: (t) => { const k = pr(t, at("vo10", 3) - .3, 1.3, E.sine); glow(t, 551, 1080, 520, .12 + .30 * k, "255,240,190", .05); g.save(); g.globalAlpha *= k; rays(t, 551, 960, 1.57, 7, 1500, .16, "255,244,206", 1.5); g.restore(); motes(t, 26, [250, 800, 850, 1700], "255,244,200"); birds(t, at("vo10", 1), 380, 270, 5, 60, 15, "rgba(244,248,255,.9)"); label(t, "The same court", 540, 420, at("vo10", 5) - .1, at("vo10", 8) - .02, { px: 96 }); label(t, "Part two", 540, 400, at("vo10", 8) + .05, F - 1.1, { px: 124, sub: "follow senanghomes", spx: 64 }); } },
    { v: "vo10", from: F - 1.3, img: "m_land01", loop: 1, cam: { c: [[545, 945], [545, 950]], z: [1.035, 1.05], p: [[-18, 0], [-14, 0]], zp: [0, 0] }, still: [[551, 960, 330, 230], [548, 1500, 160, 330]], sky: 7, water: [[[0, 1580], [170, 1580], [170, 1920], [0, 1920]], [[930, 1580], [1080, 1580], [1080, 1920], [930, 1920]]],
      warp: w1, over: (t) => { o1(t); title(t, TT, { y: 352, px: 118, out: 0 }); } },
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
