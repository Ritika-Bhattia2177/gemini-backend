function errorHandler(err, req, res, next) {
  console.error(err && err.stack ? err.stack : err);
  res.status(500).json({ ok: false, error: 'Internal server error' });
}

module.exports = { errorHandler };
