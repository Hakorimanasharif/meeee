// Simple test to check if the shops route works without database
const express = require('express');
const router = express.Router();

// Test route without database dependency
router.get('/test-add-shop', (req, res) => {
    try {
        const testCategories = [
            { _id: '1', name: 'Electronics' },
            { _id: '2', name: 'Fashion' },
            { _id: '3', name: 'Home & Kitchen' }
        ];
        
        const testCountries = [
            { code: 'us', name: 'United States' },
            { code: 'uk', name: 'United Kingdom' },
            { code: 'ca', name: 'Canada' }
        ];

        res.render('shops/add-shop', {
            currentPage: 'shops',
            user: { firstName: 'Test', lastName: 'User' },
            title: 'Add New Shop',
            categories: testCategories,
            countries: testCountries
        });
    } catch (error) {
        console.error('Test route error:', error);
        res.status(500).send('Test route error: ' + error.message);
    }
});

module.exports = router;
