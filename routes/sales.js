const express = require('express');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

// Orders page
router.get('/orders', requireAuth, (req, res) => {
    res.render('sales/orders', {
        currentPage: 'sales',
        user: req.user,
        title: 'Orders'
    });
});

// Transactions page
router.get('/transactions', requireAuth, (req, res) => {
    res.render('sales/transactions', {
        currentPage: 'sales',
        user: req.user,
        title: 'Transactions'
    });
});

// Flash Sales page
router.get('/flash-sales', requireAuth, (req, res) => {
    res.render('sales/flash-sales', {
        currentPage: 'sales',
        user: req.user,
        title: 'Flash Sales'
    });
});

// Coupons page
router.get('/coupons', requireAuth, (req, res) => {
    res.render('sales/coupons', {
        currentPage: 'sales',
        user: req.user,
        title: 'Coupons'
    });
});

// Pages page
router.get('/pages', requireAuth, (req, res) => {
    res.render('sales/pages', {
        currentPage: 'sales',
        user: req.user,
        title: 'Pages'
    });
});

module.exports = router;
