import * as THREE from './three.module.js';
// Real footprints (Overture/OSM), metres, origin = 204 Jalan Ampang area; x east, z south.
export function build(geo,st){
  const scene=new THREE.Scene(); scene.background=new THREE.Color(st.sky); scene.fog=new THREE.Fog(st.sky,st.fog[0],st.fog[1]);
  const pos=[],col=[],idx=[]; const cTop=new THREE.Color(st.top),cHi=new THREE.Color(st.hi),cLo=new THREE.Color(st.lo);
  const push=(x,y,z,c)=>{pos.push(x,y,z);col.push(c.r,c.g,c.b);return pos.length/3-1};
  const solid=(poly,h,top=cTop,hi=cHi,lo=cLo,y0=0)=>{
    let p=poly.map(q=>new THREE.Vector2(q[0],q[1])); if(THREE.ShapeUtils.isClockWise(p))p.reverse();
    for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];const c1=lo.clone().lerp(hi,Math.min(1,h/60));
      const q=[push(a.x,y0,-a.y,lo),push(b.x,y0,-b.y,lo),push(b.x,y0+h,-b.y,c1),push(a.x,y0+h,-a.y,c1)];idx.push(q[0],q[1],q[2],q[0],q[2],q[3]);}
    const o=p.map(v=>push(v.x,y0+h,-v.y,top)); for(const f of THREE.ShapeUtils.triangulateShape(p,[]))idx.push(o[f[0]],o[f[1]],o[f[2]]);
  };
  const site=(q)=>q[0]>28&&q[0]<92&&q[1]>-22&&q[1]<118;
  for(const [p,h,n] of geo.b){ if(/Berkembar Petronas/.test(n)||site(p[0]))continue; solid(p,h); }
  // Petronas Twin Towers: stepped, tapered, from their real positions
  for(const [cx,cy] of [[-1484,-323],[-1415,-261]]){const ring=(r,n=16)=>[...Array(n)].map((_,i)=>{const a=i/n*Math.PI*2,rr=i%2?r:r*.9;return[cx+Math.cos(a)*rr,cy+Math.sin(a)*rr]});
    for(const [y,h,r] of [[0,255,23],[255,45,21],[300,40,18],[340,28,14],[368,14,9],[382,26,4],[408,44,1.4]])solid(ring(r),h,cTop,cHi,cLo.clone().lerp(cHi,.6),y);}
  const bg=new THREE.BufferGeometry(); bg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); bg.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); bg.setIndex(idx);
  const flat=bg.toNonIndexed(); flat.computeVertexNormals();
  const city=new THREE.Mesh(flat,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:0})); city.castShadow=city.receiveShadow=true; scene.add(city);
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(12000,12000),new THREE.MeshStandardMaterial({color:st.ground,roughness:1})); ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; scene.add(ground);
  const area=(polys,c,y)=>{const g=polys.map(p=>new THREE.ShapeGeometry(new THREE.Shape(p.map(q=>new THREE.Vector2(...q)))));const m=new THREE.MeshStandardMaterial({color:c,roughness:1});for(const s of g){s.rotateX(-Math.PI/2);const o=new THREE.Mesh(s,m);o.position.y=y;o.receiveShadow=true;scene.add(o)}};
  area(geo.g,st.park,.3); area(geo.w,st.water,.5);
  const ribbon=(ls,w,c,y,emi=0)=>{const P=[],I=[];for(const l of ls)for(let i=0;i<l.length-1;i++){const[a,b]=[l[i],l[i+1]],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,nx=-dy/L*w/2,ny=dx/L*w/2,ex=dx/L*w*.25,ey=dy/L*w*.25,k=P.length/3;
      P.push(a[0]+nx-ex,y,-(a[1]+ny-ey),a[0]-nx-ex,y,-(a[1]-ny-ey),b[0]-nx+ex,y,-(b[1]-ny+ey),b[0]+nx+ex,y,-(b[1]+ny+ey));I.push(k,k+1,k+2,k,k+2,k+3)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
    const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:c,roughness:.6,metalness:emi?.3:0,emissive:c,emissiveIntensity:emi,side:THREE.DoubleSide}));m.receiveShadow=true;scene.add(m);return m};
  const by=(re)=>geo.r.filter(r=>re.test(r[1])).map(r=>r[0]);
  ribbon(by(/resid|uncl/),6,st.r1,.6); ribbon(by(/terti|second/),11,st.r2,.8); ribbon(by(/prim|trunk|motor/),17,st.r2,1);
  ribbon(geo.r.filter(r=>/^Jalan Ampang$/.test(r[2])).map(r=>r[0]),st.gw,st.gold,1.6,st.goldE);
  // The Ashbourne: two simplified 41-storey towers (indicative) at no. 204
  const gm=new THREE.MeshStandardMaterial({color:st.gold,roughness:.5,metalness:.15,emissive:st.gold,emissiveIntensity:st.goldE*1.1});
  const bx=(w,h,d,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),gm);m.position.set(x,y+h/2,z);m.castShadow=m.receiveShadow=true;scene.add(m)};
  bx(58,20,112,60,0,-48); for(const z of [-22,-76])for(let i=0;i<41;i++)bx(i%1?0:36,2.7,20,60,20+i*3.35,z);
  const hemi=new THREE.HemisphereLight(st.h1,st.h2,st.hI); scene.add(hemi);
  const sun=new THREE.DirectionalLight(st.sun,st.sI); sun.position.set(...st.sp); sun.target.position.set(-500,0,120); scene.add(sun,sun.target);
  sun.castShadow=true; sun.shadow.mapSize.set(4096,4096); Object.assign(sun.shadow.camera,{left:-1500,right:1300,top:1300,bottom:-1300,near:50,far:5000}); sun.shadow.bias=-.0006; sun.shadow.normalBias=1.5; sun.shadow.radius=4;
  return scene;
}
export const MODEL={sky:'#efe7d8',fog:[1500,4200],top:'#fffdf8',hi:'#f6efe2',lo:'#d9ccb6',ground:'#e9dfcd',park:'#d5d3b8',water:'#cfd8d6',r1:'#f7f1e6',r2:'#fbf7ef',gold:'#d0a968',goldE:.16,gw:12,h1:'#fff8ec',h2:'#c9b592',hI:1.05,sun:'#ffdca8',sI:4.2,sp:[700,900,1500]};
export const DOC={sky:'#0b1613',fog:[1500,4600],top:'#27423a',hi:'#20372f',lo:'#101f1a',ground:'#0f1d19',park:'#16352b',water:'#122a33',r1:'#2c473f',r2:'#53695f',gold:'#d9ab5e',goldE:.42,gw:7,h1:'#bcd6cb',h2:'#0a1210',hI:2.2,sun:'#dfe9e2',sI:2.6,sp:[900,1300,900]};
