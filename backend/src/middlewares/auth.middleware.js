const farmerModel = require('../models/farmer.model');
const userModel = require('../models/user.model');
const jwt = require('jsonwebtoken');

function extractToken(req) {
    if (req.cookies && req.cookies.token) {
        return req.cookies.token;
    }
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
        return req.headers.authorization.split(' ')[1];
    }
    return null;
}

async function authFarmerMiddleware(req, res, next) {
    const token = extractToken(req);
    if (!token) {
        return res.status(401).json({
            message: 'Authentication required. Please login as a farmer.'
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const farmer = await farmerModel.findById(decoded.id).select('-password');

        if (!farmer) {
            return res.status(401).json({ message: 'Farmer account not found or token invalid' });
        }

        req.farmer = farmer;
        req.userRole = 'farmer';
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Invalid or expired token', error: error.message });
    }
}

async function authUserMiddleware(req, res, next) {
    const token = extractToken(req);
    if (!token) {
        return res.status(401).json({
            message: 'Authentication required. Please login as a customer.'
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await userModel.findById(decoded.id).select('-password');

        if (!user) {
            return res.status(401).json({ message: 'User account not found or token invalid' });
        }

        if (user.isBanned) {
            return res.status(403).json({ message: 'Account is suspended. Please contact support.' });
        }

        req.user = user;
        req.userRole = user.role || 'user';
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Invalid or expired token', error: error.message });
    }
}

async function authAnyMiddleware(req, res, next) {
    const token = extractToken(req);
    if (!token) {
        return res.status(401).json({
            message: 'Authentication required. Please login first.'
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Try farmer first, then user
        let account = await farmerModel.findById(decoded.id).select('-password');
        if (account) {
            req.farmer = account;
            req.account = account;
            req.userRole = 'farmer';
            return next();
        }

        account = await userModel.findById(decoded.id).select('-password');
        if (account) {
            req.user = account;
            req.account = account;
            req.userRole = 'user';
            return next();
        }

        return res.status(401).json({ message: 'Account not found' });
    } catch (error) {
        return res.status(401).json({ message: 'Invalid or expired token', error: error.message });
    }
}

async function optionalAuthMiddleware(req, res, next) {
    const token = extractToken(req);
    if (!token) {
        return next();
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const farmer = await farmerModel.findById(decoded.id).select('-password');
        if (farmer) {
            req.farmer = farmer;
            req.userRole = 'farmer';
            return next();
        }
        const user = await userModel.findById(decoded.id).select('-password');
        if (user) {
            req.user = user;
            req.userRole = 'user';
            return next();
        }
    } catch (e) {
        // Silently continue for optional auth
    }
    next();
}

async function authAdminMiddleware(req, res, next) {
    const token = extractToken(req);
    if (!token) {
        return res.status(401).json({
            message: 'Admin authentication required.'
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await userModel.findById(decoded.id).select('-password');

        if (!user || user.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied. Admin privileges required.' });
        }

        req.user = user;
        req.userRole = 'admin';
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Invalid or expired token', error: error.message });
    }
}

module.exports = {
    authFarmerMiddleware,
    authUserMiddleware,
    authAnyMiddleware,
    optionalAuthMiddleware,
    authAdminMiddleware
};