const { exec } = require('child_process');
const path = require('path');

const url = 'https://www.tiktok.com/@tiktok/video/7315541866386967841';
const output = 'test_audio.mp3';
const ytdlpPath = path.join(__dirname, 'yt-dlp.exe');

console.log('Testing yt-dlp...');
exec(`${ytdlpPath} -x --audio-format mp3 -o "${output}" ${url}`, (error, stdout, stderr) => {
    if (error) {
        console.error(`Error: ${error.message}`);
        return;
    }
    if (stderr) {
        console.error(`Stderr: ${stderr}`);
    }
    console.log(`Stdout: ${stdout}`);
});
