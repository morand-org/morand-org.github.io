const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(); const dir = process.env.AD_TMP || path.join(require('os').tmpdir(), 'antidepresseurs-guide');
  for (const [f, land] of [['guide_a', false], ['tableau', true], ['guide_b', false]]) {
    const p = await b.newPage();
    await p.goto('file://' + path.join(dir, f + '.html')); await p.waitForTimeout(300);
    await p.pdf({ path: path.join(dir, f + '.pdf'), format: 'Letter', landscape: land, printBackground: true, preferCSSPageSize: true });
    await p.close();
  }
  await b.close();
})();
