const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env.local') });
require('dotenv').config();
const { geminiAxios, baseURL, apiKey, googleApiKey } = require('../config/geminiConfig');
require('dotenv').config();

const GEMINI_API_PATH = process.env.GEMINI_API_PATH || '/v1/ask';

async function ask(req, res, next) {
  try {
    const { prompt } = req.body;
    if (!prompt || typeof prompt !== 'string') {
      return res.status(400).json({ error: 'Missing or invalid `prompt` in request body' });
    }

    // If no API keys are set or baseURL is placeholder, return a demo response so the app is usable locally.
    if ((!apiKey && !googleApiKey) || baseURL.includes('example.com')) {
      const demo = {
        answer: `Demo response: I received your prompt: "${prompt}"\n\n(Enable GEMINI_API_KEY and GEMINI_BASE_URL in backend/.env to call the real API.)`,
        data: { demo: true, prompt }
      };
      return res.json({ ok: true, answer: demo.answer, data: demo.data });
    }

    // Log which auth method will be used (do not print keys)
    if (googleApiKey) console.log('[geminiController] Using Google API key (X-goog-api-key) and baseURL:', baseURL);
    else if (apiKey) console.log('[geminiController] Using Bearer API key (Authorization) and baseURL:', baseURL);
    else console.log('[geminiController] No API key detected; this should have been handled earlier.');

    // Build payload depending on provider. If a Google Generative Language API key is present
    // we send the `generateContent` shape: { contents: [{ parts: [{ text }] }] }
    let payload;
    if (googleApiKey) {
      payload = {
        contents: [
          {
            parts: [
              { text: prompt }
            ]
          }
        ]
      };
    } else {
      // Default generic provider payload (modify to match your provider)
      payload = { prompt };
    }

    console.log('[geminiController] Sending request to', baseURL + GEMINI_API_PATH);
    const response = await geminiAxios.post(GEMINI_API_PATH, payload);

    // Normalize common Gemini-like response shapes into a simple text answer when possible.
    const respData = response && response.data ? response.data : null;
    let answer = null;

    // Heuristics to extract a human-readable answer from common response shapes
    if (respData) {
      // 1) Google Generative Language format: { candidates: [{ content: { parts: [{ text }] } }] }
      if (Array.isArray(respData.candidates) && respData.candidates.length > 0) {
        const candidate = respData.candidates[0];
        if (candidate.content && Array.isArray(candidate.content.parts) && candidate.content.parts.length > 0) {
          const textParts = candidate.content.parts.filter(p => p.text).map(p => p.text);
          if (textParts.length > 0) answer = textParts.join('\n');
        }
      }
      
      // 2) If provider returns { answer: '...' }
      else if (typeof respData.answer === 'string') answer = respData.answer;

      // 3) If provider returns { output: { text: '...' } }
      else if (respData.output && typeof respData.output.text === 'string') answer = respData.output.text;

      // 4) If provider returns { choices: [ { text: '...' }, ... ] }
      else if (Array.isArray(respData.choices) && respData.choices.length && typeof respData.choices[0].text === 'string') {
        answer = respData.choices.map(c => c.text).join('\n\n');
      }

      // 5) Fallback: if there's a top-level string field named 'result' or 'text'
      else if (typeof respData.result === 'string') answer = respData.result;
      else if (typeof respData.text === 'string') answer = respData.text;
    }

    return res.json({
      ok: true,
      answer: answer, // may be null if we couldn't normalize
      data: respData
    });
  } catch (err) {
    // If Gemini returned a response, include some info (but avoid leaking secrets)
    if (err.response) {
      const { status, data } = err.response;
      console.error('[geminiController] External API error', status, data);
      return res.status(status || 500).json({
        ok: false,
        error: data || 'Unexpected error from Gemini API'
      });
    }
    console.error('[geminiController] Request failed:', err && err.message ? err.message : err);
    next(err);
  }
}

module.exports = {
  ask
};
