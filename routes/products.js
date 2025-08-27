const express = require('express');
const { requireAuth } = require('../middleware/auth');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Shop = require('../models/Shop');
const multer = require('multer');
const router = express.Router();

// Configure multer storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'public/uploads/'); // Specify the upload directory
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname); // Append timestamp to the filename
    }
});

// Initialize multer
const upload = multer({ storage: storage });

// Products main page
router.get('/create-product', requireAuth, async (req, res) => {
    try {
        const categories = await Category.find({ active: true }).sort({ name: 1 });
        const shops = await Shop.find({ active: true }).sort({ name: 1 });
        
        res.render('products/create-product', {
            currentPage: 'products',
            user: req.user,
            title: 'Create Product',
            categories,
            shops,
            success: req.query.success
        });
    } catch (error) {
        console.error('Error fetching data for product creation:', error);
        res.status(500).render('error', { 
            message: 'Error loading product creation form',
            error: {}
        });
    }
});

// Handle product creation
router.post('/add', requireAuth, upload.single('image'), async (req, res) => {
    try {
        const { name, description, price, category, shop, stock, featured, active } = req.body;
        
        const product = new Product({
            name,
            description,
            price: parseFloat(price),
            category,
            shop,
            stock: parseInt(stock),
            featured: featured === 'on',
            active: active === 'on'
        });

        await product.save().catch(error => {
            console.error('Error saving product:', error);
            return res.status(500).render('error', { 
                message: 'Error creating product',
                error: error
            });
        });
        res.redirect('/products/create-product?success=Product created successfully');
    } catch (error) {
        console.error('Error creating product:', error);
        res.status(500).render('error', { 
            message: 'Error creating product',
            error: {}
        });
    }
});

// Brands page
router.get('/brands', requireAuth, (req, res) => {
    res.render('products/brands', {
        currentPage: 'products',
        user: req.user,
        title: 'Brands'
    });
});

// Attributes page
router.get('/attributes', requireAuth, (req, res) => {
    res.render('products/attributes', {
        currentPage: 'products',
        user: req.user,
        title: 'Attributes'
    });
});

// Attribute Sets page
router.get('/attribute-sets', requireAuth, (req, res) => {
    res.render('products/attribute-sets', {
        currentPage: 'products',
        user: req.user,
        title: 'Attribute Sets'
    });
});

// Variations page
router.get('/variations', requireAuth, (req, res) => {
    res.render('products/variations', {
        currentPage: 'products',
        user: req.user,
        title: 'Variations'
    });
});

// Options page
router.get('/options', requireAuth, (req, res) => {
    res.render('products/options', {
        currentPage: 'products',
        user: req.user,
        title: 'Options'
    });
});

// Tags page
router.get('/tags', requireAuth, (req, res) => {
    res.render('products/tags', {
        currentPage: 'products',
        user: req.user,
        title: 'Tags'
    });
});

router.get('/', requireAuth, async (req, res) => {
    try {
        const products = await Product.find({ active: true }).populate('category shop');
        res.render('products/all-products', {
            currentPage: 'products',
            user: req.user,
            title: 'All Products',
            products
        });
    } catch (error) {
        console.error('Error fetching products:', error);
        res.status(500).render('error', { 
            message: 'Error loading products',
            error: {}
        });
    }
});

// Reviews page
router.get('/reviews', requireAuth, (req, res) => {
    res.render('products/reviews', {
        currentPage: 'products',
        user: req.user,
        title: 'Reviews'
    });
});

module.exports = router;
