const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
puppeteer.use(StealthPlugin());

const url = 'https://www.tiktok.com/@tiktok/video/7315541866386967841';

(async () => {
    let browser;
    try {
        console.log('Launching stealth browser for SSSTik...');
        browser = await puppeteer.launch({
            headless: "new",
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        const page = await browser.newPage();

        console.log('Navigating to ssstik.io...');
        await page.goto('https://ssstik.io/en', { waitUntil: 'networkidle2' });

        console.log('Typing URL...');
        await page.type('#main_page_text', url);

        console.log('Clicking submit...');
        await page.click('#submit');

        console.log('Waiting for result...');
        try {
            await page.waitForSelector('.result_overlay', { timeout: 10000 });
        } catch (e) {
            console.log('Result overlay not found, checking for error or other selector...');
        }

        // Extract download link
        const downloadLink = await page.evaluate(() => {
            const link = document.querySelector('.result_overlay_buttons > a');
            return link ? link.href : null;
        });

        console.log('Download Link:', downloadLink);

        // Screenshot for debug
        await page.screenshot({ path: 'ssstik_debug.png' });

    } catch (error) {
        console.error('Error:', error);
    } finally {
        if (browser) await browser.close();
    }
})();
