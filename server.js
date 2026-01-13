const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const os = require('os');
const OpenAI = require('openai');
const multer = require('multer');
require('dotenv').config();

const app = express();
const port = 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// Setup multer for file uploads
const upload = multer({
    dest: os.tmpdir(),
    limits: { fileSize: 500 * 1024 * 1024 } // 500MB limit
});

// RapidAPI Configuration (TikTok Download) - REMOVED

// Reusable function for transcription
async function transcribeMediaFile(filePath, keys, options = {}) {
    const { openAIKeyToUse, falAPIKeyToUse } = keys;
    let transcriptionText = '';

    if (falAPIKeyToUse) {
        console.log('Transcribing with Fal.ai Whisper API...');
        const { fal } = require("@fal-ai/client");
        fal.config({
            credentials: falAPIKeyToUse,
        });

        // Upload file to Fal.ai storage
        console.log('Reading file for upload...');
        const fileData = fs.readFileSync(filePath);
        console.log('File read, size:', fileData.length);

        // Determine MIME type
        let mimeType = options.mimeType;
        if (!mimeType) {
            const ext = path.extname(filePath).toLowerCase().replace('.', '');
            mimeType = ext === 'mp4' ? 'video/mp4' : (ext === 'mp3' ? 'audio/mpeg' : 'application/octet-stream');
        }

        const blob = new Blob([fileData], { type: mimeType });
        console.log(`Blob created, size: ${blob.size}, type: ${mimeType}`);

        console.log('Uploading to Fal.ai storage...');
        const uploadUrl = await fal.storage.upload(blob);
        console.log('Uploaded to Fal.ai, URL:', uploadUrl);

        console.log('Submitting to fal-ai/whisper...');
        try {
            const result = await fal.subscribe("fal-ai/whisper", {
                input: {
                    audio_url: uploadUrl, // Try audio_url which is common for audio models
                    url: uploadUrl,       // Keep url just in case
                    task: "transcribe",
                    language: "ja",
                    prompt: "はい、そうです。よろしくお願いします。"
                },
                logs: true,
                onQueueUpdate: (update) => {
                    if (update.status === "IN_PROGRESS") {
                        update.logs.map((log) => log.message).forEach(console.log);
                    }
                },
            });

            console.log('Fal.ai result received. Structure:', JSON.stringify(result, null, 2));
            if (result && result.text) {
                transcriptionText = result.text;
            } else if (result && result.data && result.data.text) {
                transcriptionText = result.data.text;
            } else {
                console.log('result.text is missing! dumping full result to client.');
                transcriptionText = JSON.stringify(result, null, 2);
            }
        } catch (falError) {
            console.error('Fal.ai specific error:', JSON.stringify(falError, null, 2));
            if (falError.body) {
                console.error('Fal.ai error body:', falError.body);
            }
            throw falError;
        }

    } else if (openAIKeyToUse) {
        console.log('Transcribing with OpenAI Whisper API...');
        const openai = new OpenAI({ apiKey: openAIKeyToUse });
        const transcription = await openai.audio.transcriptions.create({
            file: fs.createReadStream(filePath),
            model: "whisper-1",
            language: "ja"
        });
        transcriptionText = transcription.text;
    } else {
        throw new Error('No valid API keys provided for transcription.');
    }

    return transcriptionText;
}

app.post('/api/transcribe-file', upload.single('file'), async (req, res) => {
    console.log('Request received (File Upload)');
    const { openaiKey, falApiKey } = req.body;

    // Note: req.body fields come as strings in multipart/form-data
    const openAIKeyToUse = openaiKey || process.env.OPENAI_API_KEY;
    const falAPIKeyToUse = falApiKey || process.env.FAL_KEY;

    if (!req.file) {
        return res.status(400).json({ error: 'File is required' });
    }

    if (!openAIKeyToUse && !falAPIKeyToUse) {
        // Cleanup uploaded file before error
        try { fs.unlinkSync(req.file.path); } catch (e) { }
        return res.status(400).json({ error: 'Either OpenAI API Key or Fal.ai API Key is required.' });
    }

    try {
        const mimeType = req.file.mimetype || 'application/octet-stream';
        const text = await transcribeMediaFile(req.file.path, { openAIKeyToUse, falAPIKeyToUse }, { mimeType });
        res.json({ text });
    } catch (error) {
        console.error('Error:', error.message);
        res.status(500).json({ error: error.message || 'Processing failed.' });
    } finally {
        if (req.file && fs.existsSync(req.file.path)) {
            try { fs.unlinkSync(req.file.path); } catch (e) { }
        }
    }
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
