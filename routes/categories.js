const express = require('express');
const mongoose = require('mongoose');
const { requireAuth } = require('../middleware/auth');
const Category = require('../models/Category');
const router = express.Router();

console.log('Category routes loaded'); // Log when routes are loaded

// Category List Page
router.get('/category-list', requireAuth, async (req, res) => {
    try {
        const categories = await Category.find();
        // Get product counts for each category
        const categoriesWithCounts = await Promise.all(
            categories.map(async (category) => {
                const productCount = await mongoose.model('Product').countDocuments({ 
                    category: category._id,
                    active: true 
                });
                return {
                    ...category.toObject(),
                    products: { length: productCount }
                };
            })
        );
        
res.render('category-list', { 
            currentPage: 'categories', // Add this line
            user: req.user,
            title: 'Category List',
            categories: categoriesWithCounts
        });
    } catch (error) {
        console.error('Category list error:', error);
        res.status(500).render('error', { message: 'Error loading category list' });
    }
});

// Add Category Page
router.get('/add-category', requireAuth, (req, res) => {
    res.render('add-category', { 
        currentPage: 'categories',
        user: req.user,
        title: 'Add Category',
        error: null // Add error variable with null value
    });
});

// Add Category (POST)
router.post('/add-category', requireAuth, async (req, res) => {
    try {
        const { name, description, status } = req.body;
        const newCategory = new Category({ 
            name, 
            description: description || '',
            status: status || 'active'
        });
        await newCategory.validate(); // Validate the category before saving
        await newCategory.save();
        res.redirect('/category-list');
    } catch (error) {
        console.error('Add category error:', error);
        res.status(500).render('add-category', { 
            error: 'Error adding category: ' + error.message,
            currentPage: 'categories',
            user: req.user,
            title: 'Add Category'
        });
    }
});

// Edit Category Page
router.get('/edit-category/:id', requireAuth, async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) {
            return res.status(404).render('error', { message: 'Category not found' });
        }
        res.render('edit-category', { 
            currentPage: 'categories', // Add this line
            user: req.user,
            title: 'Edit Category',
            category
        });
    } catch (error) {
        console.error('Edit category error:', error);
        res.status(500).render('error', { message: 'Error loading edit category page' });
    }
});

// Edit Category (POST)
router.post('/edit-category/:id', requireAuth, async (req, res) => {
    try {
        const { name, description, status } = req.body;
        await Category.findByIdAndUpdate(req.params.id, { 
            name, 
            description: description || '',
            status: status || 'active'
        });
        res.redirect('/category-list');
    } catch (error) {
        console.error('Update category error:', error);
        res.status(500).render('error', { message: 'Error updating category' });
    }
});

// Delete Category
router.get('/delete-category/:id', requireAuth, async (req, res) => {
    try {
        await Category.findByIdAndUpdate(req.params.id, { active: false });
        res.redirect('/category-list');
    } catch (error) {
        console.error('Delete category error:', error);
        res.status(500).render('error', { message: 'Error deleting category' });
    }
});

module.exports = router;
