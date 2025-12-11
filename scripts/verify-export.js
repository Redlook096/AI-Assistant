const fs = require('fs');
const puppeteer = require('puppeteer');
const pixelmatch = require('pixelmatch');
const PNG = require('pngjs').PNG;

(async () => {
    try {
        const liveUrl = process.argv[2] || 'http://localhost:5000'; // Default to dev server
        // User needs to point this to the exported file path
        const exportPath = process.argv[3] || 'file://' + __dirname + '/../export/index.html';

        console.log(`Verifying export...`);
        console.log(`Live: ${liveUrl}`);
        console.log(`Export: ${exportPath}`);

        const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--disable-web-security'] });
        const page = await browser.newPage();
        await page.setViewport({ width: 1366, height: 768 });

        // 1. Snapshot Live
        console.log('Snapshotting Live...');
        await page.goto(liveUrl, { waitUntil: 'networkidle0' });
        await page.waitForTimeout(1000); // Settle
        const livePngBuffer = await page.screenshot({ fullPage: true });

        // 2. Snapshot Export
        console.log('Snapshotting Export...');
        await page.goto(exportPath, { waitUntil: 'networkidle0' });
        await page.waitForTimeout(1000); // Settle
        const exportPngBuffer = await page.screenshot({ fullPage: true });

        await browser.close();

        // 3. Compare
        const img1 = PNG.sync.read(livePngBuffer);
        const img2 = PNG.sync.read(exportPngBuffer);
        const { width, height } = img1;
        const diff = new PNG({ width, height });

        const numDiffPixels = pixelmatch(img1.data, img2.data, diff.data, width, height, { threshold: 0.1 });
        const totalPixels = width * height;
        const diffPercent = (numDiffPixels / totalPixels) * 100;

        console.log(`Diff Pixels: ${numDiffPixels} / ${totalPixels} (${diffPercent.toFixed(2)}%)`);

        fs.writeFileSync('verify-diff.png', PNG.sync.write(diff));

        if (diffPercent > 0.5) {
            console.error('FAILURE: Pixel difference > 0.5%');
            process.exit(1);
        } else {
            console.log('SUCCESS: Export matches live preview.');
            process.exit(0);
        }

    } catch (e) {
        console.error("Verification failed:", e);
        process.exit(1);
    }
})();
