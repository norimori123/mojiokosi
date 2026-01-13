const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
puppeteer.use(StealthPlugin());

const url = 'https://www.tiktok.com/@tiktok/video/7315541866386967841';

(async () => {
    let browser;
    try {
        console.log('Launching stealth browser for MusicalDown...');
        browser = await puppeteer.launch({
            headless: "new",
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        const page = await browser.newPage();

        console.log('Navigating to musicaldown.com...');
        await page.goto('https://musicaldown.com/en', { waitUntil: 'networkidle2' });

        console.log('Typing URL...');
        await page.type('#link_url', url);

        console.log('Clicking submit...');
        await page.click('button[type="submit"]');

        console.log('Waiting for result...');
        await page.waitForSelector('a.btn.btn-primary.mb-2', { timeout: 20000 });

        // Extract download link (MP3)
        const downloadLink = await page.evaluate(() => {
            // Find the link that says "Download MP3" or similar, or just the first download button
            // Usually there are multiple buttons.
            const links = Array.from(document.querySelectorAll('a.btn'));
            const mp3Link = links.find(l => l.innerText.includes('MP3'));
            return mp3Link ? mp3Link.href : links[0].href;
        });

        console.log('Download Link:', downloadLink);

    } catch (error) {
        console.error('Error:', error);
    } finally {
        if (browser) await browser.close();
    }
})();
