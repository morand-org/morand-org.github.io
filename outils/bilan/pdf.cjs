const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(); const dir = process.env.BIL_TMP || path.join(require('os').tmpdir(), 'bilan-guide');
  const p = await b.newPage();
  await p.goto('file://' + path.join(dir, 'guide.html')); await p.waitForTimeout(300);
  await p.pdf({ path: path.join(dir, 'guide.pdf'), format: 'Letter', printBackground: true, preferCSSPageSize: true });
  await b.close();
})();
