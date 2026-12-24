const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
(async()=>{const root=__dirname,page0=process.argv[2],jobs=JSON.parse(fs.readFileSync(process.argv[3]));
const mt={'.html':'text/html','.js':'text/javascript','.glb':'model/gltf-binary','.jpg':'image/jpeg','.png':'image/png','.woff2':'font/woff2'};
const s=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()==='error'&&console.log('C',m.text()));
await p.goto(`http://localhost:${s.address().port}/${page0}`);await p.waitForFunction('window.ready');
for(const j of jobs){const u=await p.evaluate(o=>window.shoot(o),j);fs.writeFileSync(path.join(root,'out',j.name+'.png'),Buffer.from(u.split(',')[1],'base64'))}
await b.close();s.close()})();
