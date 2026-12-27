// Express handler wrapper: one place for async errors. Throw fail(404, 'Not found') to answer with that status.
const fail = (status, message) => Object.assign(new Error(message), { status });

const wrap = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (err) {
    if (res.headersSent) return;
    if (err.status) return res.status(err.status).json({ message: err.message });
    if (err.name === 'ValidationError' || err.name === 'CastError') return res.status(400).json({ message: err.message });
    console.error(`${req.method} ${req.originalUrl.split('?')[0]} error:`, err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { wrap, fail };
