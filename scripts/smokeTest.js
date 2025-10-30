// Simple smoke test for the backend API. Run this while the server is running locally.
// Usage: npm run smoke   (or node scripts/smokeTest.js)
const axios = require('axios');

async function run() {
  try {
    const resp = await axios.post('http://localhost:3000/api/ask', { prompt: 'Say hello from the smoke test.' }, { timeout: 10_000 });
    console.log('status:', resp.status);
    console.log('body:', JSON.stringify(resp.data, null, 2));
  } catch (err) {
    if (err.response) {
      console.error('Smoke test failed with response:', err.response.status, err.response.data);
    } else {
      console.error('Smoke test failed:', err.message || err);
    }
    process.exit(1);
  }
}

run();
