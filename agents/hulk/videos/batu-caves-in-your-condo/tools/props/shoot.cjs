// Photographs every SVG in a folder as a transparent PNG. Usage: node shoot.cjs <folder> <fonts folder>
const { chromium } = require("playwright"); const fs = require("fs"), path = require("path");
(async () => { const d = process.argv[2], f = fs.readFileSync(path.join(process.argv[3], "Anton.woff2")).toString("base64"); const b = await chromium.launch(); const list = fs.readdirSync(d).filter((x) => x.endsWith(".svg"));
  await Promise.all([0, 1, 2, 3].map(async (k) => { const p = await b.newPage(); for (const n of list.filter((_, i) => i % 4 === k)) { const s = fs.readFileSync(path.join(d, n), "utf8"); const [, w, h] = s.match(/width="(\d+)" height="(\d+)"/);
    await p.setViewportSize({ width: +w, height: Math.min(+h, 5000) }); await p.setContent(`<style>@font-face{font-family:Anton;src:url(data:font/woff2;base64,${f})}*{margin:0}svg{display:block}</style>${s}`); await p.evaluate(() => document.fonts.load("20px Anton").then(() => document.fonts.ready)); await p.screenshot({ path: path.join(d, n.replace(".svg", ".png")), omitBackground: true }); } }));
  await b.close(); console.log(list.length, "shot"); })();
