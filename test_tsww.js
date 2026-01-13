const tiktok = require('tiktok-scraper-without-watermark');

const url = 'https://www.tiktok.com/@tiktok/video/7315541866386967841';

(async () => {
    try {
        console.log('Testing tiktok-scraper-without-watermark with URL:', url);
        const result = await tiktok.tiktokdownload(url);
        console.log('Result:', JSON.stringify(result, null, 2));
    } catch (error) {
        console.error('Error:', error);
    }
})();
