const axios = require('axios');

const url = 'https://www.tiktok.com/@tiktok/video/7315541866386967841';

(async () => {
    try {
        console.log('Testing TikWM API with URL:', url);
        const response = await axios.get(`https://www.tikwm.com/api/?url=${encodeURIComponent(url)}`);
        console.log('Status:', response.status);
        console.log('Data:', JSON.stringify(response.data, null, 2));
    } catch (error) {
        console.error('Error:', error.message);
    }
})();
