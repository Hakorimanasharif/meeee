const express = require('express');
const { requireAuth } = require('../middleware/auth');
const User = require('../models/User');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Order = require('../models/Order');
const Shop = require('../models/Shop'); // Assuming a Shop model exists

const router = express.Router();

// Dashboard route - protected
router.get('/dashboard', requireAuth, async (req, res) => {
    try {
        console.log('Dashboard route accessed by user:', req.user ? req.user.email : 'No user');
        
        // Get statistics from database
        const totalUsers = await User.countDocuments();
        console.log('Total users:', totalUsers);
        
        const totalProducts = await Product.countDocuments({ active: true });
        console.log('Total products:', totalProducts);
        
        const totalCategories = await Category.countDocuments({ active: true });
        console.log('Total categories:', totalCategories);
        
        const totalShops = await Shop.countDocuments();
        console.log('Total shops:', totalShops);
        
        // Get today's orders
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        const ordersToday = await Order.countDocuments({
            createdAt: { $gte: today, $lt: tomorrow }
        });
        console.log('Orders today:', ordersToday);

        // Get total revenue
        let totalRevenue = 0;
        try {
            const revenueResult = await Order.aggregate([
                { $match: { paymentStatus: 'completed' } },
                { $group: { _id: null, total: { $sum: '$totalAmount' } } }
            ]);
            totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;
            console.log('Total revenue:', totalRevenue);
        } catch (error) {
            console.error('Revenue aggregation error:', error);
            totalRevenue = 0; // Default to 0 if aggregation fails
        }

        // Get recent orders for the dashboard table
        const recentOrders = await Order.find()
            .populate('customer', 'firstName lastName email')
            .sort({ createdAt: -1 })
            .limit(5);
        console.log('Recent orders count:', recentOrders.length);

        // Get recent user registrations
        const recentUserRegistrations = await User.find()
            .sort({ createdAt: -1 })
            .limit(4);
        console.log('Recent user registrations count:', recentUserRegistrations.length);

        // Combine recent activities
        const recentActivities = [
            ...recentOrders.map(order => ({
                type: 'order',
                content: `New order placed by ${order.customer.firstName} ${order.customer.lastName}: Order #${order.orderNumber}`,
                createdAt: order.createdAt
            })),
            ...recentUserRegistrations.map(user => ({
                type: 'registration',
                content: `New user registered: ${user.firstName} ${user.lastName}`,
                createdAt: user.createdAt
            }))
        ].sort((a, b) => b.createdAt - a.createdAt).slice(0, 4); // Sort and limit to 4

        // Get active shops
        const activeShops = await Shop.find({ active: true })
            .limit(4)
            .exec();
        console.log('Active shops count:', activeShops.length);

        // Format shop data for the dashboard
        const shopData = activeShops.map(shop => ({
            name: shop.name,
            category: shop.category || 'General',
            productCount: 0, // Products field doesn't exist in Shop schema
            orderCount: 0, // Orders field doesn't exist in Shop schema
            rating: shop.rating || 4.5
        }));

        console.log('Rendering dashboard with data...');
        res.render('dashboard', {
            currentPage: 'dashboard',
            user: req.user,
            title: 'Dashboard | Welcome User',
            stats: {
                totalUsers,
                ordersToday,
                revenue: totalRevenue,
                totalProducts,
                totalCategories,
                totalShops,
                growth: '+18.2%'
            },
            recentOrders,
            recentActivities,
            shops: shopData // Pass real shop data to the template
        });
    } catch (error) {
        console.error('Dashboard error details:', error);
        console.error('Error stack:', error.stack);
        res.status(500).render('error', { 
            message: 'Error loading dashboard: ' + error.message 
        });
    }
});

// Home route - show client homepage
router.get('/', (req, res) => {
    res.redirect('/home');
});

module.exports = router;
