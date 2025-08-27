const express = require('express');
const { requireAuth } = require('../middleware/auth');
const Product = require('../models/Product');
const Shop = require('../models/Shop');
const router = express.Router();

// Client-side admin panel main page
router.get('/admin/client-side', requireAuth, async (req, res) => {
    try {
        // Get products and shops for the admin panel
        const products = await Product.find({ active: true })
            .populate('category shop')
            .sort({ createdAt: -1 })
            .limit(10);

        const shops = await Shop.find({ active: true })
            .populate('owner', 'firstName lastName email')
            .sort({ createdAt: -1 })
            .limit(10);

        // Calculate statistics
        const totalProducts = await Product.countDocuments({ active: true });
        const totalShops = await Shop.countDocuments({ active: true });
        const activeShops = await Shop.countDocuments({ active: true });
        const inactiveShops = await Shop.countDocuments({ active: false });

        res.render('admin/client-side', {
            currentPage: 'admin',
            user: req.user,
            title: 'Client-Side Admin Panel',
            products,
            shops,
            stats: {
                totalProducts,
                totalShops,
                activeShops,
                inactiveShops
            }
        });
    } catch (error) {
        console.error('Admin panel error:', error);
        res.status(500).render('error', { message: 'Error loading admin panel' });
    }
});

// Get all products for admin panel
router.get('/admin/products', requireAuth, async (req, res) => {
    try {
        const products = await Product.find({ active: true })
            .populate('category shop')
            .sort({ createdAt: -1 });

        res.render('products/all-products', {
            currentPage: 'admin-products',
            user: req.user,
            title: 'Admin - All Products',
            products
        });
    } catch (error) {
        console.error('Admin products error:', error);
        res.status(500).render('error', { message: 'Error loading products' });
    }
});

// Get all shops for admin panel
router.get('/admin/shops', requireAuth, async (req, res) => {
    try {
        const shops = await Shop.find({ active: true })
            .populate('owner', 'firstName lastName email')
            .sort({ createdAt: -1 });

        // Calculate statistics for each shop
        const shopsWithStats = await Promise.all(
            shops.map(async (shop) => {
                const productCount = await Product.countDocuments({ 
                    shop: shop._id, 
                    active: true 
                });

                return {
                    ...shop.toObject(),
                    productCount,
                    orderCount: 0, // Placeholder - implement actual order count
                    revenue: 0, // Placeholder - implement actual revenue calculation
                    averageRating: 4.5 + (Math.random() * 0.5) // Random rating for demo
                };
            })
        );

        res.render('shops/all-shops', {
            currentPage: 'admin-shops',
            user: req.user,
            title: 'Admin - All Shops',
            shops: shopsWithStats,
            stats: {
                totalShops: shops.length,
                activeShops: shops.length,
                inactiveShops: 0,
                averageRating: 4.7
            }
        });
    } catch (error) {
        console.error('Admin shops error:', error);
        res.status(500).render('error', { message: 'Error loading shops' });
    }
});

module.exports = router;
