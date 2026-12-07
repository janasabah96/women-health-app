const { chromium } = require('playwright');
const [dir, times] = [process.argv[2], process.argv[3].split(',').map(Number)];
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  pg.on('console', m => console.log('console', m.text())); pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto('file://' + dir + '/index.html'); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(500);
  for (const t of times) { await pg.evaluate(t => render(t), t); await pg.screenshot({ path: `${dir}/prev_${t}.jpg`, type: 'jpeg', quality: 80 }); }
  await b.close();
})();
