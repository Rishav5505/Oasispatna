const ActivityLog = require('../models/ActivityLog');

const ACTIONS = { POST: 'add', PUT: 'change', PATCH: 'change', DELETE: 'delete' };
const WHO = ['admin', 'staff', 'teacher'];
const SKIP = ['auth', 'chat', 'notifications', 'push', 'ai-buddy']; // personal or noisy, not records

// Runs after the answer is sent, so it can never slow down or break a request
module.exports = (req, res, next) => {
  const action = ACTIONS[req.method];
  if (action) {
    const path = req.originalUrl.split('?')[0].replace(/^\/api\//, '');
    const area = path.split('/')[0];
    res.on('finish', () => {
      if (res.statusCode >= 400 || !req.user || !WHO.includes(req.user.role) || SKIP.includes(area)) return;
      ActivityLog.create({ userId: req.user.id, role: req.user.role, area, action, path: path.slice(0, 200) })
        .catch(err => console.error('Activity log error:', err.message));
    });
  }
  next();
};
