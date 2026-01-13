const puppeteer = require('puppeteer');

const url = 'https://www.tiktok.com/@tiktok/video/7315541866386967841';

(async () => {
    try {
        console.log('Launching browser...');
        const browser = await puppeteer.launch({
            headless: "new",
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        const page = await browser.newPage();

        console.log('Navigating to:', url);
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
        await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });

        console.log('Page loaded. Extracting video URL...');

        // Try to find video src
        const videoSrc = await page.evaluate(() => {
            const video = document.querySelector('video');
            return video ? video.src : null;
        });

        console.log('Video SRC:', videoSrc);

        await browser.close();
    } catch (error) {
        console.error('Error:', error);
    }
})();
