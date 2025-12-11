const fs = require('fs');
const puppeteer = require('puppeteer');

(async () => {
    try {
        const url = process.argv[2] || 'http://localhost:3000';
        const outHtml = 'export/index.html';
        console.log(`Starting export from ${url}...`);

        const browser = await puppeteer.launch({
            args: ['--no-sandbox'],
            headless: 'new'
        });
        const page = await browser.newPage();
        await page.setViewport({ width: 1366, height: 768 });

        await page.goto(url, { waitUntil: 'networkidle2' });

        // Wait for fonts and readiness
        await page.evaluate(async () => {
            if (document.fonts && document.fonts.ready) await document.fonts.ready;

            // Custom readiness flag if app sets it
            if (window.__exportReady) {
                await new Promise(r => {
                    const t = setInterval(() => { if (window.__exportReady === true) { clearInterval(t); r(); } }, 50);
                });
            }

            // Stabilize animations
            await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

            // Inline Computed Styles (Snippet A from requirements)
            (function inlineComputedStyles() {
                const isAnimatedOrDynamic = (el) => {
                    const style = getComputedStyle(el);
                    return !!(
                        style.animationName !== 'none' ||
                        style.transitionDuration !== '0s' ||
                        style.transform !== 'none' ||
                        el.getAttribute('data-dynamic') === '1' ||
                        el.hasAttribute('style')
                    );
                };
                const all = document.querySelectorAll('*');
                all.forEach(el => {
                    if (!isAnimatedOrDynamic(el)) return;
                    const cs = getComputedStyle(el);
                    let cssText = '';
                    for (let i = 0; i < cs.length; i++) {
                        const prop = cs[i];
                        cssText += `${prop}: ${cs.getPropertyValue(prop)}; `;
                    }
                    el.setAttribute('style', (el.getAttribute('style') || '') + cssText);
                });
            })();
        });

        const html = await page.content();

        if (!fs.existsSync('export')) fs.mkdirSync('export');
        fs.writeFileSync(outHtml, '<!-- exported snapshot -->\n' + html);

        await page.screenshot({ path: 'export/preview.png', fullPage: true });

        await browser.close();
        console.log('Export saved to', outHtml);

    } catch (e) {
        console.error("Export failed:", e);
        process.exit(1);
    }
})();
