const { fal } = require("@fal-ai/client");
console.log('Fal client loaded:', !!fal);
try {
    fal.config({ credentials: 'test' });
    console.log('Fal config success');
} catch (e) {
    console.error('Fal config error:', e);
}
