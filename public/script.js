document.addEventListener('DOMContentLoaded', () => {
    const transcribeBtn = document.getElementById('transcribe-btn');
    const fileInput = document.getElementById('file-upload');
    const openaiKeyInput = document.getElementById('openai-key');
    const falApiKeyInput = document.getElementById('fal-key');
    const resultCard = document.getElementById('result-card');
    const transcriptionText = document.getElementById('transcription-text');
    const btnText = transcribeBtn.querySelector('.btn-text');
    const loader = transcribeBtn.querySelector('.loader');
    const settingsToggle = document.getElementById('settings-toggle');
    const settingsContent = document.getElementById('settings-content');
    const copyBtn = document.getElementById('copy-btn');

    // Load saved keys
    const savedOpenAIKey = localStorage.getItem('openai_key');
    const savedFalAPIKey = localStorage.getItem('fal_key');

    if (savedOpenAIKey) openaiKeyInput.value = savedOpenAIKey;
    if (savedFalAPIKey) falApiKeyInput.value = savedFalAPIKey;

    // Toggle Settings
    settingsToggle.addEventListener('click', () => {
        settingsContent.classList.toggle('open');
    });

    // Transcribe
    transcribeBtn.addEventListener('click', async () => {
        const openaiKey = openaiKeyInput.value.trim();
        const falApiKey = falApiKeyInput.value.trim();

        // Common Validation
        if (!openaiKey && !falApiKey) {
            alert('OpenAI API Key または Fal.ai API Key のいずれかを入力してください。');
            return;
        }

        if (fileInput.files.length === 0) {
            alert('動画または音声ファイルを選択してください。');
            return;
        }

        // Save keys
        if (openaiKey) localStorage.setItem('openai_key', openaiKey);
        if (falApiKey) localStorage.setItem('fal_key', falApiKey);


        // File Mode Logic
        const endpoint = '/api/transcribe-file';
        const formData = new FormData();
        formData.append('file', fileInput.files[0]);
        formData.append('openaiKey', openaiKey);
        formData.append('falApiKey', falApiKey);

        // Reset UI
        resultCard.classList.add('hidden');
        transcriptionText.value = '';
        transcribeBtn.disabled = true;
        btnText.textContent = '処理中...';
        loader.classList.remove('hidden');

        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'エラーが発生しました');
            }

            transcriptionText.value = data.text;
            resultCard.classList.remove('hidden');

            // Smooth scroll to result
            resultCard.scrollIntoView({ behavior: 'smooth', block: 'start' });

        } catch (error) {
            console.error(error);
            alert(`エラー: ${error.message}`);
        } finally {
            transcribeBtn.disabled = false;
            btnText.textContent = '文字起こしを開始';
            loader.classList.add('hidden');
        }
    });

    // Copy to Clipboard
    copyBtn.addEventListener('click', () => {
        transcriptionText.select();
        document.execCommand('copy'); // Fallback for older browsers

        // Modern API
        if (navigator.clipboard) {
            navigator.clipboard.writeText(transcriptionText.value).then(() => {
                const originalIcon = copyBtn.innerHTML;
                copyBtn.innerHTML = '<span style="font-size: 0.8rem">コピー完了!</span>';
                setTimeout(() => {
                    copyBtn.innerHTML = originalIcon;
                }, 2000);
            });
        }
    });
});
