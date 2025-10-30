const path = require('path');
const express = require('express');
const cors = require('cors');
// Load .env.local first, then fallback to .env
require('dotenv').config({ path: path.join(__dirname, '.env.local') });
require('dotenv').config();

const geminiRoutes = require('./routes/geminiRoutes');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// API routes
app.use('/api', geminiRoutes);

// Serve frontend static files (optional) — useful for quick local testing
const frontendPath = path.join(__dirname, '..', 'frontend');
app.use(express.static(frontendPath));

// Fallback to index.html for SPA-like behavior
app.get('*', (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

// Error handler
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
