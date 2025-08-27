const express = require('express');
const { requireAuth } = require('../middleware/auth');
const Shop = require('../models/Shop');
const Product = require('../models/Product');
const Order = require('../models/Order');
const router = express.Router();
const Category = require('../models/Category'); // Import Category model

router.get('/shops', requireAuth, async (req, res) => {
    try {
        const shops = await Shop.find({ active: true })
            .populate('owner', 'firstName lastName email')
            .sort({ createdAt: -1 });

        // Calculate statistics
        const totalShops = await Shop.countDocuments({ active: true });
        const activeShops = await Shop.countDocuments({ active: true });
        const inactiveShops = await Shop.countDocuments({ active: false });
        
        // Get product counts, order counts, and revenue for each shop
        const shopsWithStats = await Promise.all(
            shops.map(async (shop) => {
                // Calculate product count for this shop
                const productCount = await Product.countDocuments({ 
                    shop: shop._id, 
                    active: true 
                });

                // Calculate order count and revenue for this shop
                // This requires finding orders that contain products from this shop
                const productsFromShop = await Product.find({ shop: shop._id }).select('_id');
                const productIds = productsFromShop.map(p => p._id);
                
                const orders = await Order.find({
                    'items.product': { $in: productIds },
                    status: { $ne: 'cancelled' }
                });
                
                const orderCount = orders.length;
                
                // Calculate revenue from orders for this shop
                let revenue = 0;
                orders.forEach(order => {
                    order.items.forEach(item => {
                        if (productIds.includes(item.product.toString())) {
                            revenue += item.price * item.quantity;
                        }
                    });
                });

                // Calculate average rating (placeholder for now)
                const averageRating = 4.5 + (Math.random() * 0.5); // Random between 4.5-5.0
                
                return {
                    ...shop.toObject(),
                    productCount,
                    orderCount,
                    revenue: Math.round(revenue),
                    averageRating: averageRating.toFixed(1)
                };
            })
        );

        res.render('shops/all-shops', {
            currentPage: 'shops',
            user: req.user,
            title: 'All Shops',
            shops: shopsWithStats,
            stats: {
                totalShops,
                activeShops,
                inactiveShops,
                averageRating: 4.7 // Placeholder - implement actual rating calculation
            }
        });
    } catch (error) {
        console.error('Shops list error:', error);
        res.status(500).render('error', { message: 'Error loading shops' });
    }
});

// Add Shop page
router.get('/add-shop', requireAuth, async (req, res) => {
    try {
        const categories = await Category.find(); // Fetch categories from the database
        const countries = [
            { code: 'us', name: 'United States' },
            { code: 'uk', name: 'United Kingdom' },
            { code: 'ca', name: 'Canada' },
            { code: 'au', name: 'Australia' },
            { code: 'de', name: 'Germany' },
            { code: 'fr', name: 'France' },
            { code: 'it', name: 'Italy' },
            { code: 'es', name: 'Spain' },
            { code: 'jp', name: 'Japan' },
            { code: 'cn', name: 'China' },
            { code: 'in', name: 'India' },
            { code: 'br', name: 'Brazil' },
            { code: 'ru', name: 'Russia' },
            { code: 'mx', name: 'Mexico' },
            { code: 'za', name: 'South Africa' }

        ];

        res.render('shops/add-shop', {
            currentPage: 'shops',
            user: req.user,
            title: 'Add New Shop',
            categories, // Pass categories to the template
            countries // Pass countries to the template
        });
    } catch (error) {
        console.error('Error loading add shop page:', error);
        res.status(500).render('error', { message: 'Error loading add shop page' });
    }
});

// Add Shop (POST)
router.post('/add-shop', requireAuth, async (req, res) => {
    try {
        const { name, description, street, city, state, zipCode, country, email, phone } = req.body;
        
        const newShop = new Shop({
            name,
            description,
            owner: req.user._id,
            address: { street, city, state, zipCode, country },
            contact: { email, phone }
        });

        await newShop.save();
        res.redirect('/shops');
    } catch (error) {
        console.error('Add shop error:', error);
        res.status(500).render('error', { message: 'Error adding shop' });
    }
});

// Edit Shop page
router.get('/edit-shop/:id', requireAuth, async (req, res) => {
    try {
        const shop = await Shop.findById(req.params.id);
        if (!shop) {
            return res.status(404).render('error', { message: 'Shop not found' });
        }

        res.render('shops/edit-shop', {
            currentPage: 'shops',
            user: req.user,
            title: 'Edit Shop',
            shop
        });
    } catch (error) {
        console.error('Edit shop error:', error);
        res.status(500).render('error', { message: 'Error loading edit shop page' });
    }
});

// Edit Shop (POST)
router.post('/edit-shop/:id', requireAuth, async (req, res) => {
    try {
        const { name, description, street, city, state, zipCode, country, email, phone } = req.body;
        
        await Shop.findByIdAndUpdate(req.params.id, {
            name,
            description,
            address: { street, city, state, zipCode, country },
            contact: { email, phone }
        });

        res.redirect('/shops');
    } catch (error) {
        console.error('Update shop error:', error);
        res.status(500).render('error', { message: 'Error updating shop' });
    }
});

// Delete Shop
router.get('/delete-shop/:id', requireAuth, async (req, res) => {
    try {
        await Shop.findByIdAndUpdate(req.params.id, { active: false });
        res.redirect('/shops');
    } catch (error) {
        console.error('Delete shop error:', error);
        res.status(500).render('error', { message: 'Error deleting shop' });
    }
});

module.exports = router;
