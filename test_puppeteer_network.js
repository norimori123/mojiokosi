const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
puppeteer.use(StealthPlugin());

const url = 'https://www.tiktok.com/@tiktok/video/7315541866386967841';

(async () => {
    let browser;
    try {
        console.log('Launching stealth browser for Network Interception...');
        browser = await puppeteer.launch({
            headless: "new",
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        const page = await browser.newPage();

        // Intercept network requests
        let videoUrl = null;
        await page.setRequestInterception(true);

        page.on('request', request => {
            request.continue();
        });

        page.on('response', response => {
            const url = response.url();
            // Check for video files
            if (url.includes('.mp4') || (response.headers()['content-type'] && response.headers()['content-type'].includes('video'))) {
                console.log('Found video URL:', url);
                if (!videoUrl && !url.includes('login')) { // Avoid login background video
                    videoUrl = url;
                }
            }
        });

        console.log('Navigating to TikTok...');
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
        await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });

        console.log('Final Video URL:', videoUrl);

    } catch (error) {
        console.error('Error:', error);
    } finally {
        if (browser) await browser.close();
    }
})();
