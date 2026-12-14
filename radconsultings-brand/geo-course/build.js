// Usage: node build.js en|sr  -> builds PDF from <lang>.html
const { chromium } = require('playwright');
const path = require('path'); const fs = require('fs'); const { execSync } = require('child_process');
const lang = process.argv[2] || 'en';
const names = { en: 'RadConsultings-GEO-AEO-Course-EN.pdf', sr: 'RadConsultings-GEO-AEO-Kurs-SR.pdf' };
const foot = { en: 'Get Cited by AI · The GEO/AEO Playbook', sr: 'Neka vas AI citira · GEO/AEO priručnik' };
const mark = fs.readFileSync(path.join(__dirname, '../logo/radconsultings-mark-color.svg'), 'utf8').replace(/width="256" height="256"/, 'width="12" height="12"');
const footer = `<div style="width:100%;font-family:Arial,sans-serif;font-size:7px;color:#5A6378;padding:0 15mm;display:flex;align-items:center;justify-content:space-between;">
 <span style="display:flex;align-items:center;gap:5px">${mark}<b style="color:#0B1222">RadConsultings</b>&nbsp;·&nbsp;${foot[lang]}</span>
 <span>© 2026 RadConsultings. ${lang==='sr'?'Sva prava zadržana.':'All rights reserved.'} · radconsultings.com · <span class="pageNumber"></span>/<span class="totalPages"></span></span></div>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file://' + path.join(__dirname, lang + '.html'), { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  const out = path.join(__dirname, names[lang]);
  // body (with footer) and cover (no footer) rendered separately, then merged
  await p.pdf({ path: '/tmp/claude-0/s/778461027772/scratchpad/body.pdf', format: 'A4', printBackground: true, preferCSSPageSize: true,
    displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: footer, pageRanges: '2-' });
  await p.pdf({ path: '/tmp/claude-0/s/778461027772/scratchpad/cover.pdf', format: 'A4', printBackground: true, preferCSSPageSize: true, pageRanges: '1' });
  await b.close();
  execSync(`python3 -c "
from pypdf import PdfWriter, PdfReader
w=PdfWriter()
for f in ['/tmp/claude-0/s/778461027772/scratchpad/cover.pdf','/tmp/claude-0/s/778461027772/scratchpad/body.pdf']:
    for pg in PdfReader(f).pages: w.add_page(pg)
w.add_metadata({'/Title':'${foot[lang]} | RadConsultings','/Author':'RadConsultings','/Subject':'GEO/AEO mini-course','/Copyright':'(c) 2026 RadConsultings. All rights reserved.'})
w.write('${out}')"`);
  console.log('built', out);
})();
