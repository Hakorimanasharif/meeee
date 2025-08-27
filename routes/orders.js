const express = require('express');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

// Orders list page
router.get('/orders-list', requireAuth, (req, res) => {
    res.render('orders/orders-list', {
        currentPage: 'orders',
        user: req.user,
        title: 'Orders List'
    });
});

module.exports = router;
