const express = require('express');
const router = express.Router();
const { ask } = require('../controllers/geminiController');

// POST /api/ask
router.post('/ask', ask);

// Simple health endpoint to indicate whether the backend has API keys configured.
router.get('/health', (req, res) => {
	// controller can be used here directly to avoid circular imports.
	const { geminiAxios } = require('../config/geminiConfig');
	const { baseURL, apiKey, googleApiKey } = require('../config/geminiConfig');
	const demo = (!apiKey && !googleApiKey) || baseURL.includes('example.com');
	res.json({ ok: true, demo, baseURL: demo ? null : baseURL, provider: googleApiKey ? 'google' : (apiKey ? 'bearer' : 'none') });
});

module.exports = router;
