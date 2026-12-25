import * as THREE from './three.module.js';
// Clean white architect's model of the real streets around TRX, with the Beverly tower in graphite and bronze. Footprints: Overture Maps / © OpenStreetMap contributors.
// Each film frame is the average of N renders with a moved sun, sky light, lens and shutter: soft shadows, ambient shade, lens blur, motion blur.
const F = window.FILM, W = 1080, H = 1920;
const C = { sky: '#e8edf1', top: '#fcfcfb', hi: '#f6f6f4', lo: '#dde1e3', ground: '#d3d9db', park: '#d3ddd0', water: '#bfd3dc', r1: '#e8ebec', r2: '#f9f9f8', tree: '#bfcdb8',
  graphite: '#3f444a', bronze: '#8d6c4c', teal: '#1e7f93', kitchen: '#3fa3ad', surround: '#e9f1ef', pool: '#2c7586', ball: '#f6d21f', wood: '#c4b29a', salt: '#efb9a2' };
export async function make(canvas, geo) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  R.setPixelRatio(1); R.setSize(W, H, false); R.autoClear = false; R.shadowMap.enabled = true; R.shadowMap.type = THREE.BasicShadowMap; R.outputColorSpace = THREE.LinearSRGBColorSpace;
  const S = new THREE.Scene(); S.background = new THREE.Color(C.sky); S.fog = new THREE.Fog(C.sky, 1100, 3700);
  const L = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
  const add = (m, cast = true) => { m.castShadow = cast; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); S.add(m); return m; };
  // --- white buildings, all in one mesh
  const bag = () => ({ pos: [], nor: [], col: [] }), city = bag(), mallB = bag();
  const cT = new THREE.Color(C.top), cH = new THREE.Color(C.hi), cL = new THREE.Color(C.lo);
  const v3 = (B, x, y, z, n, c) => { B.pos.push(x, y, z); B.nor.push(...n); B.col.push(c.r, c.g, c.b); };
  const ccw = poly => { const p = poly.map(q => new THREE.Vector2(q[0], q[1])); if (THREE.ShapeUtils.isClockWise(p)) p.reverse(); return p; };
  const ring = (B, lo, y0, hi, y1, c0 = cL, c1 = cH) => { for (let i = 0; i < lo.length; i++) { const k = (i + 1) % lo.length, a = lo[i], b = lo[k], c = hi[k], d = hi[i], l = Math.hypot(b.x - a.x, b.y - a.y) || 1, n = [(b.y - a.y) / l, 0, (b.x - a.x) / l];
    for (const [q, y, w] of [[a, y0, c0], [b, y0, c0], [c, y1, c1], [a, y0, c0], [c, y1, c1], [d, y1, c1]]) v3(B, q.x, y, -q.y, n, w); } };
  const cap = (B, p, y) => { for (const f of THREE.ShapeUtils.triangulateShape(p, [])) for (const k of f) v3(B, p[k].x, y, -p[k].y, [0, 1, 0], cT); };
  const solid = (poly, h, y0 = 0, B = city) => { const p = ccw(poly); ring(B, p, y0, p, y0 + h); cap(B, p, y0 + h); };
  const loft = (poly, steps, B = city) => { const p = ccw(poly), c = p.reduce((a, q) => [a[0] + q.x / p.length, a[1] + q.y / p.length], [0, 0]), at = s => p.map(q => new THREE.Vector2(c[0] + (q.x - c[0]) * s, c[1] + (q.y - c[1]) * s));
    for (let i = 0; i < steps.length - 1; i++) ring(B, at(steps[i][1]), steps[i][0], at(steps[i + 1][1]), steps[i + 1][0], i ? cH : cL); const e = steps[steps.length - 1]; cap(B, at(e[1]), e[0]); };
  const disc = (cx, cy, r, n = 18) => [...Array(n)].map((_, i) => [cx + Math.cos(i / n * 6.2832) * r, cy + Math.sin(i / n * 6.2832) * r]);
  for (const [p, h, n, y0] of geo.b) solid(p, h, y0 || 0, n === 'The Exchange TRX' ? mallB : city);
  { // landmarks by hand: heights as published, shapes simplified
    const X = [[294, 104], [266, 159], [212, 132], [243, 70], [291, 94]]; loft(X, [[0, 1], [330, .97], [398, 1.0]]); loft(X, [[398, .9], [453.6, .96]]);          // The Exchange 106
    loft([[-1768, 59], [-1767, 108], [-1736, 124], [-1725, 117], [-1726, 80]], [[0, 1.12], [230, 1], [450, .8], [505, .5]]); loft(disc(-1745, 96, 6, 10), [[505, 1], [679, .12]]);   // Merdeka 118
    const K = [-1402, 1342]; loft(disc(...K, 60), [[0, 1.6], [45, .5]]); loft(disc(...K, 8), [[0, 1.2], [300, .8]]); loft(disc(...K, 20), [[292, .42], [312, 1], [330, 1], [345, .5]]); loft(disc(...K, 3), [[345, 1], [421, .25]]);   // Menara KL
    for (const [cx, cy] of [[-550, 1870], [-481, 1932]]) { const st = (r, n = 16) => [...Array(n)].map((_, i) => { const a = i / n * Math.PI * 2, q = i % 2 ? r : r * .9; return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; });
      for (const [y, h, r] of [[0, 255, 23], [255, 45, 21], [300, 40, 18], [340, 28, 14], [368, 14, 9], [382, 26, 4], [408, 44, 1.4]]) solid(st(r), h, y); }
    const a = [-550, 1870], b = [-481, 1932], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d), n = [-d[1] / l * 3, d[0] / l * 3]; solid([[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]], 9, 168); }
  const lines = (m, h = 3.6, k = .1) => { m.onBeforeCompile = s => { // carved floor lines on the walls
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying float vUp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp=position; vUp=normal.y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying float vUp;').replace('#include <color_fragment>', `#include <color_fragment>\nif(vUp<.5){float q=fract(vWp.y/${h.toFixed(2)});diffuseColor.rgb*=1.-${k.toFixed(2)}*smoothstep(.70,.76,q)*step(2.,vWp.y);}`); }; return m; };
  const mesh = (B, m) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(B.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(B.nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(B.col, 3)); return add(new THREE.Mesh(g, m)); };
  mesh(city, lines(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })));
  const mMall = lines(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 6); mesh(mallB, mMall);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(14000, 14000), L(C.ground)); ground.rotation.x = -Math.PI / 2; add(ground, false);
  const area = (polys, m, y) => { for (const p of polys) { const s = new THREE.ShapeGeometry(new THREE.Shape(p.map(q => new THREE.Vector2(...q)))); s.rotateX(-Math.PI / 2); const o = new THREE.Mesh(s, m); o.position.y = y; add(o, false); } };
  area(geo.g, L(C.park), .35); area(geo.w, L(C.water), .5);
  const ribbonG = (ls, w, y) => { const P = [], I = []; for (const l of ls) for (let i = 0; i < l.length - 1; i++) { const [a, b] = [l[i], l[i + 1]], dx = b[0] - a[0], dy = b[1] - a[1], D = Math.hypot(dx, dy) || 1, nx = -dy / D * w / 2, ny = dx / D * w / 2, ex = dx / D * w * .22, ey = dy / D * w * .22, k = P.length / 3;
    P.push(a[0] + nx - ex, y, -(a[1] + ny - ey), a[0] - nx - ex, y, -(a[1] - ny - ey), b[0] - nx + ex, y, -(b[1] - ny + ey), b[0] + nx + ex, y, -(b[1] + ny + ey)); I.push(k, k + 1, k + 2, k, k + 2, k + 3); }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setIndex(I); q.computeVertexNormals(); return q; };
  const ribbon = (ls, w, m, y) => add(new THREE.Mesh(ribbonG(ls, w, y), m), false);
  const by = re => geo.r.filter(r => re.test(r[1])).map(r => r[0]);
  ribbon(by(/service/), 5, L(C.r1), .55); ribbon(by(/resid|uncl/), 6.5, L(C.r1), .65); ribbon(by(/terti|second/), 11, L(C.r2), .8); ribbon(by(/prim|trunk|motor/), 17, L(C.r2), 1);
  { const T = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), L(C.tree), geo.t.length), M = new THREE.Matrix4(); geo.t.forEach(([x, y, r], i) => { M.makeScale(r, r * 1.12, r); M.setPosition(x, r * 1.25, -y); T.setMatrixAt(i, M); }); T.frustumCulled = false; add(T); }
  // --- bronze and graphite
  const envS = new THREE.Scene(); envS.background = new THREE.Color('#8f959a'); const panel = (c, i, w, h, p) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); envS.add(m); };
  panel('#fff4e2', 9, 8, 5, [-6, 5, 7]); panel('#ffffff', 3.4, 14, 14, [0, 9, 0]); panel('#d7e6f0', 1.8, 10, 6, [8, 3, -3]); panel('#40464c', 1, 20, 20, [0, -7, 0]);
  const env = new THREE.PMREMGenerator(R).fromScene(envS, .035).texture;
  const metal = (c, r = .4, m = .7, e = 1) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, envMap: env, envMapIntensity: e });
  const mBz = metal(C.bronze, .46, .6, .95), mBzFlat = metal('#a87a4a', .7, .15, .5), mDk = metal('#33373c', .55, .35, .7), mWh = L('#fbfbfa'), mLn = L('#ffffff'), mPl = new THREE.MeshStandardMaterial({ color: C.pool, roughness: .2, metalness: .05, envMap: env, envMapIntensity: .55 });
  // graphite walls with a frosted window grid; some windows warm
  const mGr = new THREE.MeshStandardMaterial({ color: C.graphite, roughness: .5, metalness: .35, envMap: env, envMapIntensity: .75, side: THREE.DoubleSide });
  mGr.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 wl; varying vec3 vWl;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWl=wl;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWl; float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}')
      .replace('#include <color_fragment>', '#include <color_fragment>\nif(vWl.z>=0.){float bx=vWl.x/3.4,q=fract(bx);float w=smoothstep(.12,.16,q)*(1.-smoothstep(.84,.88,q))*smoothstep(.45,.5,vWl.y)*(1.-smoothstep(2.35,2.4,vWl.y));float h=hs(vec2(floor(bx)+.5,floor(vWl.z+.5)*1.7));vec3 g=mix(vec3(.17,.215,.25),vec3(.27,.32,.355),h);g=mix(g,vec3(.98,.76,.48)*1.1,step(.88,h));diffuseColor.rgb=mix(diffuseColor.rgb,g,w*.9);}'); };
  const wall = (poly, h, lv) => { const p = ccw(poly), P = [], N = [], Q = []; let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b.x - a.x, b.y - a.y) || 1, n = [(b.y - a.y) / l, 0, (b.x - a.x) / l]; for (const [q, y, d] of [[a, 0, s], [b, 0, s + l], [b, h, s + l], [a, 0, s], [b, h, s + l], [a, h, s]]) { P.push(q.x, y, -q.y); N.push(...n); Q.push(d, y, lv); } s += l; }
    for (const f of THREE.ShapeUtils.triangulateShape(p, [])) for (const k of f) { P.push(p[k].x, h, -p[k].y); N.push(0, 1, 0); Q.push(0, 0, -1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('wl', new THREE.Float32BufferAttribute(Q, 3)); return g; };
  const slab = (poly, h) => { const s = new THREE.ExtrudeGeometry(new THREE.Shape(poly.map(q => new THREE.Vector2(...q))), { depth: h, bevelEnabled: false }); s.rotateX(-Math.PI / 2); return s; };
  const inset = (p, d) => { const c = p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length], [0, 0]); return p.map(q => { const l = Math.hypot(q[0] - c[0], q[1] - c[1]); return [c[0] + (q[0] - c[0]) * (1 - d / l), c[1] + (q[1] - c[1]) * (1 - d / l)]; }); };
  const lit = m => { m.castShadow = m.receiveShadow = true; return m; };
  // the tower stands in its own frame: u along the slab, v towards the back (north), y up
  const T = new THREE.Group(); T.position.set(F.TC[0], 0, -F.TC[1]); T.rotation.y = F.TA; S.add(T);
  const U = 23, VF = -12.5, VB = 12.5, RW = 2.6, RD = 6.5;                                              // half length, front, back, half width and depth of the recess
  const plan = (o, wave, ph) => { const p = [], e = (u0, u1, v, sg) => { const n = 9; for (let i = 0; i <= n; i++) { const u = u0 + (u1 - u0) * i / n; p.push([u, v + sg * (o + wave * (.5 + .5 * Math.sin(u * .42 + ph)))]); } };
    e(-U - o, -RW + o * .2, VF, -1); p.push([-RW + o * .2, VF + RD], [RW - o * .2, VF + RD]); e(RW - o * .2, U + o, VF, -1); e(U + o, RW - o * .2, VB, 1); p.push([RW - o * .2, VB - RD], [-RW + o * .2, VB - RD]); e(-RW + o * .2, -U - o, VB, 1); return p; };
  const floors = [], pod = inset(geo.site, 11), podIn = inset(geo.site, 13.5);
  for (let i = 0; i < F.POD; i++) { const g = new THREE.Group(); g.add(lit(new THREE.Mesh(wall(podIn, F.PH - .7, i), mGr)), lit(new THREE.Mesh(slab(pod, .75), mBz))); g.children[1].position.y = F.PH - .75; S.add(g); floors.push({ m: g, y: i * F.PH, k: i }); }
  const body = plan(0, 0, 0);
  for (let i = 0; i < F.TOP - F.POD; i++) { const g = new THREE.Group(), y = F.POD * F.PH + i * F.TH; g.add(lit(new THREE.Mesh(wall(body, F.TH - .5, i + 20), mGr)), lit(new THREE.Mesh(slab(plan(.55, 1.5, i * .42), .42), mBz))); g.children[1].position.y = F.TH - .46; T.add(g); floors.push({ m: g, y, k: F.POD + i }); }
  { const top = floors[F.POD - 1].m, dk = new THREE.Mesh(slab(inset(geo.site, 12), .3), L('#f1efe9')); dk.position.y = F.PH; dk.receiveShadow = true; top.add(dk); // podium garden
    const w = inset(geo.site, 14), tt = []; w.forEach((a, i) => { const b = w[(i + 1) % w.length], D = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = 4; s < D - 2; s += 6.5) tt.push([a[0] + (b[0] - a[0]) * s / D, a[1] + (b[1] - a[1]) * s / D, 1.5 + (s % 3) * .3]); });
    const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), L('#8fa585'), tt.length), q = new THREE.Matrix4(); tt.forEach(([x, y, r], i) => { q.makeScale(r, r * 1.15, r); q.setPosition(x, F.PH + .3 + r, -y); im.setMatrixAt(i, q); }); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; top.add(im); }
  const N = F.TOP;
  const box = (w, h, d, m, u, y, v, p) => { const b = lit(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m)); b.position.set(u, y + h / 2, -v); p.add(b); return b; };
  const cyl = (r, h, m, u, y, v, p, n = 20, r2 = r) => { const b = lit(new THREE.Mesh(new THREE.CylinderGeometry(r2, r, h, n), m)); b.position.set(u, y + h / 2, -v); p.add(b); return b; };
  // --- little model people
  const person = (m, p, sc = 1.25) => { const g = new THREE.Group(), b = new THREE.Group(); g.add(b); g.scale.setScalar(sc); for (const s of [-1, 1]) { const l = lit(new THREE.Mesh(new THREE.CapsuleGeometry(.09, .62, 3, 8), m)); l.position.set(0, .42, s * .14); l.rotation.x = s * -.12; b.add(l); }
    const t = lit(new THREE.Mesh(new THREE.CapsuleGeometry(.2, .42, 4, 10), m)); t.position.y = 1.12; const h = lit(new THREE.Mesh(new THREE.SphereGeometry(.155, 14, 10), m)); h.position.y = 1.66; b.add(t, h);
    const arm = s => { const a = new THREE.Group(); a.position.set(0, 1.36, s * .24); const c = lit(new THREE.Mesh(new THREE.CapsuleGeometry(.062, .52, 3, 8), m)); c.position.y = -.3; a.add(c); b.add(a); return a; }; g.userData = { b, l: arm(-1), r: arm(1) }; p.add(g); return g; };
  // --- the court: always there
  const court = new THREE.Group(); T.add(court); { const g = new THREE.Group(); g.position.set(F.CU, 0, -F.CV); court.add(g); const w = (a, b, d, h, m, u, v, y) => box(a, h, d, m, u, y, v, g);
    w(F.CL, 0, F.CW, .5, L(C.surround), 0, 0, -.32); w(13.4, 0, 6.1, .04, L(C.teal), 0, 0, .18); w(4.26, 0, 6.1, .02, L(C.kitchen), 0, 0, .22);
    for (const v of [-3.05, 3.05]) w(13.4 + .14, 0, .14, .02, mLn, 0, v, .24); for (const u of [-6.7, -2.13, 2.13, 6.7]) w(.14, 0, 6.1, .02, mLn, u, 0, .24); for (const s of [-1, 1]) w(4.57, 0, .14, .02, mLn, s * 4.41, 0, .24);
    w(.05, 0, 6.5, .78, new THREE.MeshLambertMaterial({ color: '#30353a', transparent: true, opacity: .42 }), 0, 0, .3).castShadow = false; w(.1, 0, 6.5, .12, mLn, 0, 0, 1.06); for (const v of [-3.3, 3.3]) cyl(.07, 1.05, mDk, 0, .18, v, g, 10);
    const pad = mm => { const p = new THREE.Group(), h = lit(new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .2, 8), mDk)), d = lit(new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .04, 18), mm)); d.rotation.z = Math.PI / 2; d.position.y = -.28; d.scale.z = 1; h.position.y = -.08; p.add(h, d); p.position.y = -.62; return p; };
    g.userData.P = [0, 1].map(i => { const p = person(i ? L('#f7f7f5') : L('#3c4147'), g, 1.3); p.userData.r.add(pad(i ? mBz : L('#e2603f'))); p.rotation.y = i ? Math.PI : 0; return p; });
    const ball = lit(new THREE.Mesh(new THREE.SphereGeometry(.2, 20, 14), new THREE.MeshLambertMaterial({ color: C.ball, emissive: C.ball, emissiveIntensity: .25 }))); g.add(ball); g.userData.ball = ball; court.userData = g.userData; }
  // --- the rest of level 52: slides up with the last floors and clicks in around the court
  const deck = new THREE.Group(); T.add(deck); { const d = plan(.7, .5, 1.2), cu0 = F.CU - F.CL / 2, cu1 = F.CU + F.CL / 2, sh = new THREE.Shape(d.map(q => new THREE.Vector2(...q))); const m = lit(new THREE.Mesh(slab(plan(.7, .5, 1.2), .5), mBz)); m.position.y = -.85; deck.add(m);
    box(46, .5, 14.6, L('#ece7dd'), 0, -.36, 5.2, deck); box(27, .5, 10.4, L('#ece7dd'), 9.4, -.36, -7, deck); box(1, .5, 10.4, L('#ece7dd'), -22.5, -.36, -7, deck);                      // paving around the court
    box(25.4, .5, 5.4, mWh, 9.6, -.1, -8.8, deck); box(24.6, .5, 4.6, mPl, 9.6, -.02, -8.8, deck);                                                                                                 // the pool
    for (let i = 0; i < 5; i++) { const u = 1 + i * 4.6; box(1, .35, 2.2, mWh, u, .14, -3.4, deck); const b = box(1, .14, 1.0, mWh, u, .55, -2.2, deck); b.rotation.x = .75; }
    for (const [a, b, u, v] of [[47.6, .1, 0, -13.3], [47.6, .1, 0, 13.2]]) { box(a, .1, b, mBz, u, 1.15, v, deck); for (let i = 0; i <= 16; i++) box(.08, 1.05, .08, mBz, -23.7 + i * 47.4 / 16, .1, v, deck); } for (const u of [-23.7, 23.7]) { box(.1, .1, 26.5, mBz, u, 1.15, 0, deck); }
    const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), L('#7f9a78'), 14), q = new THREE.Matrix4(); for (let i = 0; i < 14; i++) { const r = .75 + (i * 7 % 5) * .09; q.makeScale(r, r * 1.1, r); q.setPosition(-21.8 + i * (i < 6 ? 2.5 : 3.2) - (i < 6 ? 0 : 4), .2 + r, i < 6 ? 0 : -11.8); im.setMatrixAt(i, q); } im.castShadow = im.receiveShadow = true; deck.add(im);
    const s1 = person(L('#f7f7f5'), deck); s1.position.set(5.6, -.35, 3.1); s1.rotation.z = Math.PI / 2 * .0; }
  // --- the crown: glass pavilion under a thin roof, and the sloping fin
  const crown = new THREE.Group(); T.add(crown); { const gl = new THREE.MeshStandardMaterial({ color: '#cfe0e8', roughness: .1, metalness: .1, envMap: env, envMapIntensity: 1, transparent: true, opacity: .42 }); box(22, 5.4, 7, gl, 9, .15, 7, crown).castShadow = false; box(7, 5.4, 6, mGr0(), 6, .15, 7.4, crown);
    for (let i = 0; i < 8; i++) for (const v of [2.4, 11.4]) box(.32, 5.9, .32, mWh, -2.4 + i * 3.3, .15, v, crown); box(30, .55, 12.4, mWh, 9.2, 6.05, 6.6, crown); box(30.1, .16, 12.5, mBz, 9.2, 5.92, 6.6, crown); box(9, 1.7, 6, mWh, 8, 6.6, 7, crown);
    const f = new THREE.Shape([[0, 0], [1.2, 0], [1.2, 6], [9.4, 6.4], [0, 13.4]].map(q => new THREE.Vector2(...q))), g = lit(new THREE.Mesh(new THREE.ExtrudeGeometry(f, { depth: .5, bevelEnabled: false }), mWh)); g.position.set(-6.6, .1, -2.2); crown.add(g); }
  function mGr0() { return metal('#5a6066', .5, .3, .7); }
  // --- the drawer: a floor of the model slides out like a tray (which level it is on is not published, so it carries no number)
  const tray = new THREE.Group(); T.add(tray); { const wd = L(C.wood), y = 0; box(24, .3, 10, wd, 0, y, 0, tray); box(24, .9, .3, mBz, 0, y, -5, tray); for (const u of [-12, 12]) box(.3, 1.4, 10, mWh, u, y, 0, tray);
    box(8.2, .8, 6.4, mWh, -6.6, .3, .2, tray); box(7.4, .1, 5.6, mPl, -6.6, 1.05, .2, tray);                                                                                                     // hot bath
    cyl(2.1, 1.35, mWh, 1.2, .3, -1.2, tray, 30); cyl(1.85, .1, L('#bfe6ef'), 1.2, 1.6, -1.2, tray, 30); const ic = L('#ffffff'); for (let i = 0; i < 11; i++) { const a = i * 2.4, r = .75 + (i % 4) * .27, b = box(.42, .36, .42, ic, 1.2 + Math.cos(a) * r, 1.55, -1.2 + Math.sin(a) * r, tray); b.rotation.set(i, i * 1.7, i * .6); }
    const p = person(L('#3c4147'), tray, 1.35); p.position.set(1.2, -.05, 1.2); p.userData.l.rotation.set(-2.5, 0, 0); p.userData.r.rotation.set(2.5, 0, 0); tray.userData.p = p;                       // whoever lost
    box(4.2, 2.6, 4.6, L('#a47a4f'), 8.7, .3, 2, tray); for (let i = 0; i < 6; i++) box(4.3, .1, 4.7, L('#80593a'), 8.7, .55 + i * .4, 2, tray); box(1.2, 1.9, .1, L('#ffd49a', { emissive: '#ffb45e', emissiveIntensity: .7 }), 8.7, .4, -.36, tray); box(4, 1.6, 2, L(C.salt), 8.7, .3, -2.9, tray); }
  // --- plot, plumb line, ways
  const plot = new THREE.Group(); S.add(plot); { const o = add(new THREE.Mesh(ribbonG([[...geo.site, geo.site[0]]], 2.2, 1.5), mBzFlat), false); S.remove(o); const s = new THREE.ShapeGeometry(new THREE.Shape(geo.site.map(q => new THREE.Vector2(...q)))); s.rotateX(-Math.PI / 2); const f = new THREE.Mesh(s, L('#dfcbb0')); f.position.y = 1.2; f.receiveShadow = true; plot.add(f); o.matrixAutoUpdate = true; plot.userData = { o, f }; S.add(o); }
  const dash = [], drop = lit(new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshLambertMaterial({ color: C.ball, emissive: C.ball, emissiveIntensity: .25 }))); S.add(drop);
  { const D = []; for (let t = F.LOST; t < F.LAND; t += 1 / 240) D.push([t, ...F.fall(t)]); let y = F.DK - 6; for (const [t, x, h, z] of D) if (h < y) { const b = lit(new THREE.Mesh(new THREE.CylinderGeometry(.4, .4, 3, 8), mBzFlat)); b.position.set(x, h, z); S.add(b); dash.push({ b, t }); y -= 6.2; } }
  const way = pts => { const o = []; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], D = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(D / 4)); for (let j = 0; j < n; j++) o.push([[a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n], [a[0] + (b[0] - a[0]) * (j + 1) / n, a[1] + (b[1] - a[1]) * (j + 1) / n]]); } const m = new THREE.Mesh(ribbonG(o, 6.5, 2.6), new THREE.MeshLambertMaterial({ color: '#b87a3c', emissive: '#b87a3c', emissiveIntensity: .22 })); m.receiveShadow = true; m.frustumCulled = false; S.add(m); return { m, n: o.length }; };
  const w1 = way(geo.ways[0]), w2 = way(geo.ways[1]), pin = p => { const m = lit(new THREE.Mesh(new THREE.CylinderGeometry(12, 12, 5, 32), mBzFlat)); m.position.set(p[0], 3, -p[1]); S.add(m); return m; }, p1 = pin(geo.ways[0].at(-1)), p2 = pin(geo.ways[1].at(-1));
  // --- light
  S.add(new THREE.AmbientLight('#f6f9ff', .72));
  const lamp = (c, i) => { const l = new THREE.DirectionalLight(c, i); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -.0012; l.shadow.normalBias = 1.0; S.add(l, l.target); return l; };
  const sun = lamp('#fff3e0', 2.75), sky = lamp('#eef4fb', 2.0), sunDir = new THREE.Vector3(-.50, .62, .60).normalize();
  const cam = new THREE.PerspectiveCamera(30, W / H, 2, 7000);
  // --- accumulate
  const opt = { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }, rt = new THREE.WebGLRenderTarget(W, H, opt), acc = new THREE.WebGLRenderTarget(W, H, { ...opt, type: THREE.FloatType, depthBuffer: false });
  const qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; qs.add(quad);
  const vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const mAdd = new THREE.ShaderMaterial({ uniforms: { a: { value: rt.texture }, k: { value: 1 } }, vertexShader: vs, fragmentShader: 'uniform sampler2D a;uniform float k;varying vec2 u;void main(){gl_FragColor=vec4(min(texture2D(a,u).rgb,vec3(6.))*k,1.);}', blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, depthWrite: false });
  const mOut = new THREE.ShaderMaterial({ uniforms: { a: { value: acc.texture } }, vertexShader: vs, depthTest: false, depthWrite: false, fragmentShader: `uniform sampler2D a;varying vec2 u;
    vec3 tone(vec3 x){x*=1.06;vec3 l=min(x,.62);vec3 h=max(x-.62,0.);return l+.38*(1.-exp(-h/.38));}
    void main(){vec3 c=tone(texture2D(a,u).rgb);float g=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(g),c,1.06);vec2 q=(u-vec2(.5,.52))*vec2(.8,1.);c*=1.-.08*smoothstep(.30,.72,length(q));gl_FragColor=vec4(pow(max(c,0.),vec3(1./2.2)),1.);}` });
  const pass = (m, to) => { quad.material = m; R.setRenderTarget(to); R.render(qs, qc); };
  const rad = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  const q0 = new THREE.Vector3(), rt3 = new THREE.Vector3(), up3 = new THREE.Vector3(), white = new THREE.Color('#ffffff'), warm = new THREE.Color('#ecd0a6');
  function pose(t) {
    const p = F.build(t) * (N + 5); for (const f of floors) { const s = Math.max(0, Math.min(1, (p - f.k) / 5)), e = 1 - Math.pow(1 - s, 3); f.m.visible = s > .002; f.m.position.y = f.y - (1 - e) * 15; }
    const d = F.deck(t), c = F.crown(t), j = F.jolt(t); deck.visible = t < 24 ? d < .995 && t > 16 : F.DK - d * 34 > 6; deck.position.y = F.DK - d * 34; crown.visible = c > .004; crown.scale.y = Math.max(.001, c); crown.position.y = F.DK;
    court.position.y = F.DK + j; const K = court.userData, b = F.ball(t); K.ball.position.set(b[0], b[2], -b[1]); K.ball.visible = F.rally(t); const lk = F.ease(t, 2.35, 2.9) * (t < 17 ? 1 : 0), away = t > 21.0 && t < 30.6; K.P.forEach((o, i) => { const q = F.player(t, i), sd = i ? 1 : -1; o.visible = !(away && i === 0); o.position.set(sd * 7.35 - (i ? 5.2 : .75) * lk, .2 + q.hop * (F.rally(t) ? 1 : 0), -((q.v - (i ? .45 : -.45)) * (1 - lk) + (i ? 1.2 : -1.1) * lk)); if (!F.rally(t)) q.sw = q.sw * (1 - lk) - .5 * lk; o.userData.r.rotation.set(0, 0, q.sw * 1.25 + .15); o.userData.l.rotation.set(0, 0, -.35 - q.sw * .3); o.userData.b.rotation.z = -.09 - .06 * q.sw + (i ? -.05 : .36) * lk; });
    const w = F.drawer(t); tray.visible = w > .003; tray.position.set(-1, F.DK - F.TH - .55, -(-7.2 - 11.4 * w)); tray.userData.p.position.y = -.05 + .06 * Math.sin(t * 38) * (w > .9 ? 1 : 0);
    const k = F.plot(t); plot.visible = plot.userData.o.visible = k > .005; for (const o of [plot, plot.userData.o]) { o.scale.set(k, 1, k); const q = t < 20 ? F.fall(9) : [0, 0, 0]; o.position.set(q[0] * (1 - k), 0, q[2] * (1 - k)); }
    const fo = F.fallOn(t); drop.visible = fo; if (fo) { const q = F.fall(t), c0 = F.cam(t).p, D = Math.hypot(q[0] - c0[0], q[1] - c0[1], q[2] - c0[2]), r = Math.max(.2, Math.min(2.6, D * .0052)); drop.position.set(q[0], q[1] + r * F.ease(t, F.LAND - .4, F.LAND) + (q[1] < 1 ? 1.2 : 0), q[2]); drop.scale.setScalar(r); }
    dash.forEach(o => { o.b.visible = t > o.t + .05 && t < 14.4; o.b.scale.x = o.b.scale.z = F.ease(F.cam(t).L, 60, 420) * .75 + .25; o.b.scale.y = Math.max(.01, 1 - F.ease(t, 13.7, 14.3)); });
    const y1 = F.way1(t), y2 = F.way2(t); w1.m.visible = y1 > 0; w2.m.visible = y2 > 0; w1.m.geometry.setDrawRange(0, Math.round(y1 * w1.n) * 6); w2.m.geometry.setDrawRange(0, Math.round(y2 * w2.n) * 6); p1.visible = y1 > .97; p2.visible = y2 > .97; mMall.color.copy(white).lerp(warm, F.mall(t));
  }
  return { render(t, n = 16, o = {}) {
    R.setRenderTarget(acc); R.setClearColor(0, 1); R.clear();
    const sh = .5 / F.fps;
    for (let i = 0; i < n; i++) {
      const j = i + 1, tt = Math.max(0, t + (rad(j, 7) - .5) * sh); pose(tt);
      const c = F.cam(tt); cam.fov = c.fov; cam.position.set(...c.p); q0.set(...c.t); cam.lookAt(q0); cam.updateMatrixWorld();
      const dist = cam.position.distanceTo(q0), A = (o.lens ?? Math.min(1.9, dist * .0024)), a = 2 * Math.PI * rad(j, 2), r = A * Math.sqrt(rad(j, 3));
      rt3.setFromMatrixColumn(cam.matrixWorld, 0); up3.setFromMatrixColumn(cam.matrixWorld, 1); const dx = Math.cos(a) * r, dy = Math.sin(a) * r;
      cam.position.addScaledVector(rt3, dx).addScaledVector(up3, dy); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
      const th = 2 * Math.tan(cam.fov * Math.PI / 360) * dist, e = cam.projectionMatrix.elements; // shear so the focus plane stays put; plus sub-pixel jitter
      e[8] += -dx / (th * W / H) * 2 + (rad(j, 5) - .5) * 2 / W * 1.1; e[9] += -dy / th * 2 + (rad(j, 11) - .5) * 2 / H * 1.1; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
      const fw = Math.hypot(c.t[0] - c.p[0], c.t[2] - c.p[2]) || 1, reach = Math.min(1100, Math.max(150, dist * .8)), cx = c.p[0] + (c.t[0] - c.p[0]) / fw * Math.min(fw, 1e4), cz = c.p[2] + (c.t[2] - c.p[2]) / fw * Math.min(fw, 1e4), cy = dist < 200 ? F.DK * Math.max(0, Math.min(1, (200 - dist) / 60)) * (c.t[1] > 60 ? 1 : 0) : 0;
      const a1 = 2 * Math.PI * rad(j, 3), r1 = .055 * Math.sqrt(rad(j, 2)); const sd = sunDir.clone().add(new THREE.Vector3(Math.cos(a1) * r1, Math.sin(a1) * r1 * .6, -Math.sin(a1) * r1)).normalize();
      const a2 = 2 * Math.PI * rad(j, 2) + 1, r2 = Math.sqrt(rad(j, 3) * .92), kd = new THREE.Vector3(Math.cos(a2) * r2, Math.sqrt(1 - r2 * r2), Math.sin(a2) * r2);
      for (const [l, d] of [[sun, sd], [sky, kd]]) { l.target.position.set(cx, cy, cz); l.position.set(cx, cy, cz).addScaledVector(d, 2600); l.target.updateMatrixWorld(); l.updateMatrixWorld(); const s = l.shadow.camera; s.left = s.bottom = -reach * 1.25; s.right = s.top = reach * 1.25; s.near = 600; s.far = 4400; l.shadow.normalBias = Math.max(.04, reach / 900); s.updateProjectionMatrix(); }
      R.setRenderTarget(rt); R.clear(); R.render(S, cam); mAdd.uniforms.k.value = 1 / n; pass(mAdd, acc);
    }
    pass(mOut, null); R.getContext().finish(); } };
}
