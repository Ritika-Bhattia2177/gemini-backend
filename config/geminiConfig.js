const axios = require('axios');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env.local') });
require('dotenv').config(); // fallback to .env if .env.local doesn't exist

const baseURL = process.env.GEMINI_BASE_URL || 'https://api.gemini.example.com';
const apiKey = process.env.GEMINI_API_KEY || '';
// Optional Google Generative Language API key (uses X-goog-api-key header)
const googleApiKey = process.env.GOOGLE_API_KEY || '';

// Create an axios instance configured for the Gemini API.
// Update headers or interceptors here if you need streaming, special auth, etc.
const geminiAxios = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
    // If a Google API key is provided, include it as X-goog-api-key.
    ...(googleApiKey ? { 'X-goog-api-key': googleApiKey } : {}),
    // Otherwise, fall back to Bearer Authorization when apiKey is present.
    ...(!googleApiKey && apiKey ? { Authorization: `Bearer ${apiKey}` } : {})
  },
  timeout: 60_000
});

module.exports = {
  geminiAxios,
  baseURL,
  apiKey,
  googleApiKey
};
