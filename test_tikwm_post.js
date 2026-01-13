const axios = require('axios');

const url = 'https://www.tiktok.com/@tiktok/video/7315541866386967841';

(async () => {
    try {
        console.log('Testing TikWM API (POST) with URL:', url);
        const response = await axios.post('https://www.tikwm.com/api/',
            new URLSearchParams({ url: url }),
            {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
                }
            }
        );
        console.log('Status:', response.status);
        console.log('Data:', JSON.stringify(response.data, null, 2));
    } catch (error) {
        console.error('Error:', error.message);
    }
})();
