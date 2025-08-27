const express = require('express');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

// Analytics page
router.get('/analytics', requireAuth, (req, res) => {
    res.render('analytics', {
        currentPage: 'analytics',
        user: req.user,
        title: 'Analytics'
    });
});

module.exports = router;
