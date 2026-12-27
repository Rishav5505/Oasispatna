const express = require('express');
const Notification = require('../models/Notification');
const auth = require('../middleware/auth');
const roleAuth = require('../middleware/roleAuth');
const { notifyUser } = require('../utils/notify');

const sendSMS = require('../utils/sendSMS');
const { rateLimit } = require('../utils/rateLimit');

const router = express.Router();
const testAlertLimiter = rateLimit({ name: 'alert-test', windowMs: 60 * 60 * 1000, max: 5, keyFn: (req) => req.user.id });

// WhatsApp / SMS alert status, and a test message to a chosen number (admin)
router.get('/alerts/status', auth, roleAuth('admin'), (req, res) => {
    res.json({ configured: sendSMS.isConfigured(), channel: sendSMS.channel(), template: sendSMS.hasTemplate() });
});
router.post('/alerts/test', auth, roleAuth('admin'), testAlertLimiter, async (req, res) => {
    if (!sendSMS.isConfigured()) return res.status(503).json({ message: 'Twilio is not set up on the server yet' });
    if (!/^\+?[\d\s-]{10,16}$/.test(String(req.body.phone || ''))) return res.status(400).json({ message: 'Enter a valid mobile number' });
    const r = await sendSMS(req.body.phone, 'Oasis JEE Classes: this is a test alert. Absence, fee and result alerts will arrive here.');
    if (!r.ok) return res.status(502).json({ message: r.error || 'The message could not be sent' });
    res.json({ message: 'Test message sent' });
});

// Get all notifications for the authenticated user
router.get('/', auth, async (req, res) => {
    try {
        const notifications = await Notification.find({ recipient: req.user.id })
            .sort({ createdAt: -1 })
            .limit(50);
        res.json(notifications);
    } catch (err) {
        console.error('Error fetching notifications:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Create Notification (staff only — students/parents must not be able to message arbitrary users)
router.post('/', auth, roleAuth('admin', 'teacher', 'staff'), async (req, res) => {
    try {
        const { recipient, title, message, type } = req.body;
        if (!recipient || !title || !message) return res.status(400).json({ message: 'recipient, title and message are required' });
        const notification = await notifyUser(req.io, recipient, { title, message, type });
        if (!notification) return res.status(400).json({ message: 'Could not create notification' });
        res.status(201).json(notification);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Mark a notification as read
router.patch('/:id/read', auth, async (req, res) => {
    try {
        const notification = await Notification.findOneAndUpdate(
            { _id: req.params.id, recipient: req.user.id },
            { read: true },
            { new: true }
        );
        if (!notification) {
            return res.status(404).json({ message: 'Notification not found' });
        }
        res.json(notification);
    } catch (err) {
        console.error('Error updating notification:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Mark all as read
router.patch('/read-all', auth, async (req, res) => {
    try {
        await Notification.updateMany(
            { recipient: req.user.id, read: false },
            { read: true }
        );
        res.json({ message: 'All notifications marked as read' });
    } catch (err) {
        console.error('Error updating notifications:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
