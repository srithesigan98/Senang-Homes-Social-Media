import * as THREE from './three.module.js';
// White-and-brass scale model of the real streets around The Ashbourne. Footprints: Overture Maps / © OpenStreetMap contributors.
// Each film frame is the average of N renders with a moved sun, sky light, lens and shutter: soft shadows, ambient shade, lens blur, motion blur.
const F = window.FILM, W = 1080, H = 1920;
const C = { sky: '#efe7d8', top: '#fbf7ef', hi: '#f8f4ec', lo: '#ebe4d6', ground: '#e9e1d2', park: '#d9d6bd', park2: '#a9b48a', water: '#cdd8d8', r1: '#f3ecdf', r2: '#f8f3e9', gold: '#cba869', tree: '#d3d2b8', tree2: '#7f9468' };
export async function make(canvas, geo) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  R.setPixelRatio(1); R.setSize(W, H, false); R.autoClear = false; R.shadowMap.enabled = true; R.shadowMap.type = THREE.BasicShadowMap; R.outputColorSpace = THREE.LinearSRGBColorSpace;
  const S = new THREE.Scene(); S.background = new THREE.Color(C.sky); S.fog = new THREE.Fog(C.sky, 1500, 4300);
  // --- white buildings
  const pos = [], nor = [], col = [];
  const cT = new THREE.Color(C.top), cH = new THREE.Color(C.hi), cL = new THREE.Color(C.lo);
  const v3 = (x, y, z, n, c) => { pos.push(x, y, z); nor.push(...n); col.push(c.r, c.g, c.b); };
  const solid = (poly, h, y0 = 0) => {
    const p = poly.map(q => new THREE.Vector2(q[0], q[1])); if (THREE.ShapeUtils.isClockWise(p)) p.reverse();
    for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], L = Math.hypot(b.x - a.x, b.y - a.y) || 1, n = [(b.y - a.y) / L, 0, (b.x - a.x) / L];
      for (const [q, y, c] of [[a, y0, cL], [b, y0, cL], [b, y0 + h, cH], [a, y0, cL], [b, y0 + h, cH], [a, y0 + h, cH]]) v3(q.x, y, -q.y, n, c); }
    for (const f of THREE.ShapeUtils.triangulateShape(p, [])) for (const k of f) v3(p[k].x, y0 + h, -p[k].y, [0, 1, 0], cT);
  };
  for (const [p, h, n] of geo.b) if (!/Berkembar Petronas/.test(n)) solid(p, h);
  for (const [cx, cy] of [[-1484, -323], [-1415, -261]]) { const ring = (r, n = 16) => [...Array(n)].map((_, i) => { const a = i / n * Math.PI * 2, q = i % 2 ? r : r * .9; return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; });
    for (const [y, h, r] of [[0, 255, 23], [255, 45, 21], [300, 40, 18], [340, 28, 14], [368, 14, 9], [382, 26, 4], [408, 44, 1.4]]) solid(ring(r), h, y); }
  { const a = [-1484, -323], b = [-1415, -261], d = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(...d), n = [-d[1] / L * 3, d[0] / L * 3]; solid([[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]], 9, 168); } // skybridge
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const mCity = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  mCity.onBeforeCompile = s => { // carved floor lines on the walls
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying float vUp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp=position; vUp=normal.y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying float vUp;').replace('#include <color_fragment>', '#include <color_fragment>\nif(vUp<.5){float q=fract(vWp.y/3.6);diffuseColor.rgb*=1.-.12*smoothstep(.70,.76,q)*step(2.,vWp.y);}'); };
  const add = (m, cast = true) => { m.castShadow = cast; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); S.add(m); return m; };
  add(new THREE.Mesh(g, mCity));
  const L = c => new THREE.MeshLambertMaterial({ color: c });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(14000, 14000), L(C.ground)); ground.rotation.x = -Math.PI / 2; add(ground, false);
  const area = (polys, m, y) => { for (const p of polys) { const s = new THREE.ShapeGeometry(new THREE.Shape(p.map(q => new THREE.Vector2(...q)))); s.rotateX(-Math.PI / 2); const o = new THREE.Mesh(s, m); o.position.y = y; add(o, false); } };
  const mPark = L(C.park); area(geo.g, mPark, .35); area(geo.w, L(C.water), .5);
  const ribbon = (ls, w, m, y) => { const P = [], I = []; for (const l of ls) for (let i = 0; i < l.length - 1; i++) { const [a, b] = [l[i], l[i + 1]], dx = b[0] - a[0], dy = b[1] - a[1], D = Math.hypot(dx, dy) || 1, nx = -dy / D * w / 2, ny = dx / D * w / 2, ex = dx / D * w * .22, ey = dy / D * w * .22, k = P.length / 3;
    P.push(a[0] + nx - ex, y, -(a[1] + ny - ey), a[0] - nx - ex, y, -(a[1] - ny - ey), b[0] - nx + ex, y, -(b[1] - ny + ey), b[0] + nx + ex, y, -(b[1] + ny + ey)); I.push(k, k + 1, k + 2, k, k + 2, k + 3); }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setIndex(I); q.computeVertexNormals(); return add(new THREE.Mesh(q, m), false); };
  const by = re => geo.r.filter(r => re.test(r[1]) && r[2] !== 'Jalan Ampang').map(r => r[0]);
  ribbon(by(/resid|uncl/), 6, L(C.r1), .6); ribbon(by(/terti|second/), 11, L(C.r2), .8); ribbon(by(/prim|trunk|motor/), 17, L(C.r2), 1);
  // --- brass
  const envS = new THREE.Scene(); envS.background = new THREE.Color('#8b8272'); const panel = (c, i, w, h, p) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); envS.add(m); };
  panel('#fff6e6', 9, 8, 5, [6, 5, 7]); panel('#ffffff', 3.2, 14, 14, [0, 9, 0]); panel('#cfe0ea', 1.6, 10, 6, [-8, 3, -3]); panel('#4a3a22', 1, 20, 20, [0, -7, 0]);
  const env = new THREE.PMREMGenerator(R).fromScene(envS, .035).texture;
  const brass = () => new THREE.MeshStandardMaterial({ color: C.gold, roughness: .36, metalness: .74, envMap: env, envMapIntensity: 1.05 });
  const mRoad = brass(); mRoad.color.set('#a98847'); mRoad.roughness = .62; mRoad.metalness = .35; mRoad.envMapIntensity = .5; ribbon(geo.r.filter(r => r[2] === 'Jalan Ampang' && r[0].every(q => q[1] > -330 && q[1] < 160)).map(r => r[0]), 10, mRoad, 1.7);
  const mG = brass(), mCore = new THREE.MeshStandardMaterial({ color: '#7d6236', roughness: .5, metalness: .6, envMap: env, envMapIntensity: .7 });
  const inset = (p, d) => { const c = p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length], [0, 0]); return p.map(q => { const L = Math.hypot(q[0] - c[0], q[1] - c[1]); return [c[0] + (q[0] - c[0]) * (1 - d / L), c[1] + (q[1] - c[1]) * (1 - d / L)]; }); };
  const slab = (poly, h) => { const s = new THREE.ExtrudeGeometry(new THREE.Shape(poly.map(q => new THREE.Vector2(...q))), { depth: h, bevelEnabled: false }); s.rotateX(-Math.PI / 2); return s; };
  const rr = (cx, cy, w, h, r, k = 5) => { const o = []; for (const [sx, sy, a0] of [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]]) for (let i = 0; i <= k; i++) { const a = (a0 + 90 * i / k) * Math.PI / 180; o.push([cx + sx * (w / 2 - r) + Math.cos(a) * r, cy + sy * (h / 2 - r) + Math.sin(a) * r]); } return o; };
  const floors = [], cores = [];
  const lvl = (poly, y, h, k) => { const m = new THREE.Mesh(slab(poly, h), mG); m.castShadow = m.receiveShadow = true; S.add(m); floors.push({ m, y, k }); };
  const core = (poly, y0, y1, k0, k1) => { const m = new THREE.Mesh(slab(poly, 1), mCore); m.castShadow = m.receiveShadow = true; S.add(m); cores.push({ m, y0, y1, k0, k1 }); };
  const PH = 3.1, TH = 3.55, NP = 6, NT = 35, pod = inset(geo.site, 16);
  for (let i = 0; i < NP; i++) lvl(pod, i * PH, 2.1, i); core(inset(geo.site, 19), 0, NP * PH - 1.4, 0, NP);
  for (const [cx, cy] of [[-207, -133], [-213, -222]]) { const T = rr(cx, cy, 50, 25, 6), y0 = NP * PH; for (let i = 0; i < NT; i++) lvl(T, y0 + i * TH, 2.35, NP + i); core(rr(cx, cy, 46.5, 21.5, 5), y0, y0 + NT * TH, NP, NP + NT); lvl(rr(cx, cy, 34, 15, 4), y0 + NT * TH, 6, NP + NT); }
  { // garden deck on the podium roof, rides up with the top podium slab
    const top = floors[NP - 1].m, dk = new THREE.Mesh(slab(inset(geo.site, 18), .5), L('#f3ecdd')), gr = new THREE.Mesh(slab(inset(geo.site, 24), .4), L('#cfd2b0')); dk.position.y = 2.1; gr.position.y = 2.7; dk.receiveShadow = gr.receiveShadow = true; top.add(dk, gr);
    const w = inset(geo.site, 23), tt = []; w.forEach((a, i) => { const b = w[(i + 1) % w.length], D = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = 6; s < D - 3; s += 11) tt.push([a[0] + (b[0] - a[0]) * s / D, a[1] + (b[1] - a[1]) * s / D, 2.5 + (s % 3) * .35]); }); for (let x = -224; x <= -194; x += 10) tt.push([x, -176, 3], [x + 4, -182, 2.6]);
    const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), L('#8d9f72'), tt.length), q = new THREE.Matrix4(); tt.forEach(([x, y, r], i) => { q.makeScale(r, r * 1.1, r); q.setPosition(x, 2.8 + r * 1.1, -y); im.setMatrixAt(i, q); }); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; top.add(im); }
  const N = NP + NT + 1, plot = ribbon([[...geo.site, geo.site[0]]], 2.6, mG, 1.2);
  // --- trees
  const tg = new THREE.IcosahedronGeometry(1, 1), mTree = L(C.tree), T = new THREE.InstancedMesh(tg, mTree, geo.t.length), M = new THREE.Matrix4(); geo.t.forEach(([x, y, r], i) => { M.makeScale(r, r * 1.12, r); M.setPosition(x, r * 1.25, -y); T.setMatrixAt(i, M); }); T.frustumCulled = false; add(T);
  // --- light
  S.add(new THREE.AmbientLight('#fff8ee', .62));
  const lamp = (c, i) => { const l = new THREE.DirectionalLight(c, i); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -.0012; l.shadow.normalBias = 1.2; S.add(l, l.target); return l; };
  const sun = lamp('#ffebcf', 2.9), sky = lamp('#f3f5f8', 2.0), sunDir = new THREE.Vector3(.40, .60, .70).normalize();
  const cam = new THREE.PerspectiveCamera(30, W / H, 4, 7000);
  // --- accumulate
  const opt = { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }, rt = new THREE.WebGLRenderTarget(W, H, opt), acc = new THREE.WebGLRenderTarget(W, H, { ...opt, type: THREE.FloatType, depthBuffer: false });
  const qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; qs.add(quad);
  const vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const mAdd = new THREE.ShaderMaterial({ uniforms: { a: { value: rt.texture }, k: { value: 1 } }, vertexShader: vs, fragmentShader: 'uniform sampler2D a;uniform float k;varying vec2 u;void main(){gl_FragColor=vec4(min(texture2D(a,u).rgb,vec3(6.))*k,1.);}', blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, depthWrite: false });
  const mOut = new THREE.ShaderMaterial({ uniforms: { a: { value: acc.texture } }, vertexShader: vs, depthTest: false, depthWrite: false, fragmentShader: `uniform sampler2D a;varying vec2 u;
    vec3 tone(vec3 x){x*=1.1;vec3 l=min(x,.62);vec3 h=max(x-.62,0.);return l+.38*(1.-exp(-h/.38));}
    void main(){vec3 c=tone(texture2D(a,u).rgb);float g=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(g),c,1.0);vec2 q=(u-vec2(.5,.52))*vec2(.8,1.);c*=1.-.11*smoothstep(.28,.72,length(q));gl_FragColor=vec4(pow(max(c,0.),vec3(1./2.2)),1.);}` });
  const pass = (m, to) => { quad.material = m; R.setRenderTarget(to); R.render(qs, qc); };
  const rad = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  const q0 = new THREE.Vector3(), rt3 = new THREE.Vector3(), up3 = new THREE.Vector3();
  function pose(t) {
    const p = F.build(t) * (N + 5); for (const f of floors) { const s = Math.max(0, Math.min(1, (p - f.k) / 5)), e = 1 - Math.pow(1 - s, 3); f.m.visible = s > .002; f.m.position.y = f.y - (1 - e) * 16; f.m.scale.set(1, 1, 1); }
    for (const c of cores) { const top = Math.max(0, Math.min(1, (p - 2 - c.k0) / (c.k1 - c.k0))); c.m.visible = top > .002; c.m.position.y = c.y0; c.m.scale.y = Math.max(.001, (c.y1 - c.y0) * top); }
    plot.visible = F.plot(t) > .01; plot.scale.set(1, 1, 1); const k = F.green(t); mPark.color.set(C.park).lerp(new THREE.Color(C.park2), k); mTree.color.set(C.tree).lerp(new THREE.Color(C.tree2), k);
  }
  return { render(t, n = 16, o = {}) {
    R.setRenderTarget(acc); R.setClearColor(0, 1); R.clear();
    const c0 = F.cam(t), focus = o.focus ?? null, sh = .5 / F.fps;
    for (let i = 0; i < n; i++) {
      const j = i + 1, tt = Math.max(0, t + (rad(j, 7) - .5) * sh); pose(tt);
      const c = F.cam(tt); cam.fov = c.fov; cam.position.set(...c.p); q0.set(...c.t); cam.lookAt(q0); cam.updateMatrixWorld();
      const dist = focus ? Math.hypot(...focus.map((v, k) => v - c.p[k])) : cam.position.distanceTo(q0); const A = (o.lens ?? Math.min(2.2, dist * .0021)), a = 2 * Math.PI * rad(j, 2), r = A * Math.sqrt(rad(j, 3));
      rt3.setFromMatrixColumn(cam.matrixWorld, 0); up3.setFromMatrixColumn(cam.matrixWorld, 1); const dx = Math.cos(a) * r, dy = Math.sin(a) * r;
      cam.position.addScaledVector(rt3, dx).addScaledVector(up3, dy); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
      const th = 2 * Math.tan(cam.fov * Math.PI / 360) * dist, e = cam.projectionMatrix.elements; // shear so the focus plane stays put; plus sub-pixel jitter
      e[8] += -dx / (th * W / H) * 2 + (rad(j, 5) - .5) * 2 / W * 1.1; e[9] += -dy / th * 2 + (rad(j, 11) - .5) * 2 / H * 1.1; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
      const fw = Math.hypot(c.t[0] - c.p[0], c.t[2] - c.p[2]) || 1, reach = Math.min(1150, Math.max(420, dist * .62)), cx = c.p[0] + (c.t[0] - c.p[0]) / fw * reach * .95, cz = c.p[2] + (c.t[2] - c.p[2]) / fw * reach * .95;
      const a1 = 2 * Math.PI * rad(j, 3), r1 = .055 * Math.sqrt(rad(j, 2)); const sd = sunDir.clone().add(new THREE.Vector3(Math.cos(a1) * r1, Math.sin(a1) * r1 * .6, -Math.sin(a1) * r1)).normalize();
      const a2 = 2 * Math.PI * rad(j, 2) + 1, r2 = Math.sqrt(rad(j, 3) * .92), kd = new THREE.Vector3(Math.cos(a2) * r2, Math.sqrt(1 - r2 * r2), Math.sin(a2) * r2);
      for (const [l, d] of [[sun, sd], [sky, kd]]) { l.target.position.set(cx, 0, cz); l.position.set(cx, 0, cz).addScaledVector(d, 2600); l.target.updateMatrixWorld(); l.updateMatrixWorld(); const s = l.shadow.camera; s.left = s.bottom = -reach * 1.25; s.right = s.top = reach * 1.25; s.near = 600; s.far = 4400; s.updateProjectionMatrix(); }
      R.setRenderTarget(rt); R.clear(); R.render(S, cam); mAdd.uniforms.k.value = 1 / n; pass(mAdd, acc);
    }
    pass(mOut, null); R.getContext().finish(); } };
}
