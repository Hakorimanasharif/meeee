const express = require('express');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

// Customers page
router.get('/customers', requireAuth, (req, res) => {
    res.render('customers', {
        currentPage: 'customers',
        user: req.user,
        title: 'Customers'
    });
});

module.exports = router;
