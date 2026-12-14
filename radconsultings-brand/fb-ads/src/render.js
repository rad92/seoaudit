// Usage: node render.js sr  -> PNGs in ../ads/<lang>/
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const lang = process.argv[2] || 'sr';
(async () => {
  const outDir = path.join(__dirname, '..', 'ads', lang); fs.mkdirSync(outDir, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 2000 }, deviceScaleFactor: 1 });
  await p.goto('file://' + path.join(__dirname, `ads-${lang}.html`), { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  for (const el of await p.$$('.ad')) {
    const id = await el.getAttribute('id');
    const name = id.replace('-f45', '-feed-1080x1350').replace('-f916', '-story-1080x1920');
    await el.screenshot({ path: path.join(outDir, `${lang}-${name}.png`) });
  }
  await b.close(); console.log(fs.readdirSync(outDir).join('\n'));
})();
