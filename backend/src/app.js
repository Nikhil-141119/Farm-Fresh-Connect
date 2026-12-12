const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');

// Routes
const authRoutes = require('./routes/auth.routes');
const vegetableRoutes = require('./routes/vegetable.routes');
const orderRoutes = require('./routes/order.routes');
const farmerRoutes = require('./routes/farmer.routes');
const reviewRoutes = require('./routes/review.routes');
const wishlistRoutes = require('./routes/wishlist.routes');
const supportRoutes = require('./routes/support.routes');
const adminRoutes = require('./routes/admin.routes');

const app = express();

// CORS configuration for React frontend
const allowedOrigins = [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:3000'
];

app.use(cors({
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.indexOf(origin) !== -1) {
            callback(null, true);
        } else {
            callback(null, true); // Allow all in development
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

app.use(cookieParser());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check & root route
app.get('/', (req, res) => {
    res.json({
        message: 'Farm-Fresh-Connect API is running smoothly',
        version: '1.2.0',
        documentation: {
            auth: '/api/auth',
            vegetables: '/api/vegetables',
            orders: '/api/orders',
            farmers: '/api/farmers',
            reviews: '/api/reviews',
            wishlist: '/api/wishlist',
            support: '/api/support',
            admin: '/api/admin'
        }
    });
});

app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Mount application routes
app.use('/api/auth', authRoutes);
app.use('/api/vegetables', vegetableRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/farmers', farmerRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/support', supportRoutes);
app.use('/api/admin', adminRoutes);

// 404 handler for undefined endpoints
app.use((req, res, next) => {
    res.status(404).json({
        error: 'Route not found',
        requestedUrl: req.originalUrl,
        method: req.method
    });
});

// Global centralized error handling middleware
app.use((err, req, res, next) => {
    console.error('Unhandled Server Error:', err);
    res.status(err.status || 500).json({
        message: err.message || 'Internal Server Error',
        error: process.env.NODE_ENV === 'production' ? {} : err.stack
    });
});

module.exports = app;
