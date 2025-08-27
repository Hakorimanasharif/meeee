const express = require('express');
const User = require('../models/User');
const { redirectIfAuthenticated } = require('../middleware/auth');
const router = express.Router();

// Render login page
router.get('/login', redirectIfAuthenticated, (req, res) => {
    res.render('login');
});

// Render signup page
router.get('/signup', redirectIfAuthenticated, (req, res) => {
    res.render('signup');
});

// Render forgot password page
router.get('/forgot-password', redirectIfAuthenticated, (req, res) => {
    res.render('forgot-password');
});

// Handle signup
router.post('/signup', async (req, res) => {
    const { firstName, lastName, email, phone, password, confirmPassword } = req.body;
    
    try {
        // Check if passwords match
        if (password !== confirmPassword) {
            return res.status(400).send('Passwords do not match');
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).send('User already exists with this email');
        }

        const newUser = new User({ firstName, lastName, email, phone, password });
        await newUser.save();
        res.redirect('/login');
    } catch (error) {
        console.error(error);
        res.status(500).send('Error creating user');
    }
});

// Handle login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });
        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).render('login', { error: 'Invalid credentials' });
        }
        
        req.session.userId = user._id;
        console.log('Session set for user:', req.session); // Debugging log
        res.redirect('/dashboard');
    } catch (error) {
        console.error(error);
        res.status(500).render('login', { error: 'Error logging in' });
    }
});

// Handle logout
router.get('/logout', (req, res) => {
    req.session.destroy(err => {
        if (err) {
            return res.status(500).send('Error logging out');
        }
        res.redirect('/login');
    });
});

module.exports = router;
