const { chromium } = require('playwright'); const { spawn } = require('child_process');
const dir = process.argv[2];
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await pg.goto('file://' + dir + '/index.html'); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(500);
  const ff = spawn('ffmpeg', ['-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p', dir + '/silent.mp4'], { stdio: ['pipe','inherit','inherit'] });
  for (let f = 0; f < 1200; f++) {
    await pg.evaluate(t => render(t), f / 30);
    const buf = await pg.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log('done');
})();
