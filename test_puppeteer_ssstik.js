const puppeteer = require('puppeteer');

const url = 'https://www.tiktok.com/@tiktok/video/7315541866386967841';

(async () => {
    let browser;
    try {
        console.log('Launching browser for SSSTik...');
        browser = await puppeteer.launch({
            headless: "new",
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        const page = await browser.newPage();

        console.log('Navigating to ssstik.io...');
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
        await page.goto('https://ssstik.io/en', { waitUntil: 'networkidle2' });

        console.log('Typing URL...');
        await page.type('#main_page_text', url);

        console.log('Clicking submit...');
        await page.click('#submit');

        console.log('Waiting for result...');
        await page.waitForSelector('.result_overlay', { timeout: 15000 });

        // Extract download link
        const downloadLink = await page.evaluate(() => {
            const link = document.querySelector('.result_overlay_buttons > a');
            return link ? link.href : null;
        });

        console.log('Download Link:', downloadLink);

    } catch (error) {
        console.error('Error:', error);
    } finally {
        if (browser) await browser.close();
    }
})();
