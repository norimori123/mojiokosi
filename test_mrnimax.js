const tiktok = require('@mrnimax/tiktok_downloader');

const url = 'https://www.tiktok.com/@tiktok/video/7315541866386967841';

(async () => {
    try {
        console.log('Testing @mrnimax/tiktok_downloader with URL:', url);
        const result = await tiktok(url);
        console.log('Result:', JSON.stringify(result, null, 2));
    } catch (error) {
        console.error('Error:', error);
    }
})();
