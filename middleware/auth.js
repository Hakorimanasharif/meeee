const User = require('../models/User');

const requireAuth = async (req, res, next) => {
    console.log('Session:', req.session); // Debugging log
    console.log('User ID:', req.session.userId); // Log the user ID
    if (!req.session.userId) {
        return res.redirect('/login');
    }
    
    try {
        const user = await User.findById(req.session.userId);
        if (!user) {
            return res.redirect('/login');
        }
        
        req.user = user;
        next();
    } catch (error) {
        console.error(error);
        res.redirect('/login');
    }
};

const redirectIfAuthenticated = (req, res, next) => {
    if (req.session.userId) {
        return res.redirect('/dashboard');
    }
    next();
};

module.exports = {
    requireAuth,
    redirectIfAuthenticated
};
