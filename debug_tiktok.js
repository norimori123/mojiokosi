const { Downloader } = require('@tobyg74/tiktok-api-dl');

const url = 'https://www.tiktok.com/@tiktok/video/7315541866386967841'; // Example URL (official TikTok account)

(async () => {
    try {
        console.log('Testing Downloader with URL:', url);
        const result = await Downloader(url, { version: "v1" });
        console.log('Result Status:', result.status);
        console.log('Result:', JSON.stringify(result, null, 2));
    } catch (error) {
        console.error('Error:', error);
    }
})();
