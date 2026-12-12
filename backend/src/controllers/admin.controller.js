const UserModel = require('../models/user.model');
const farmerModel = require('../models/farmer.model');
const OrderModel = require('../models/order.model');
const VegetableModel = require('../models/vegetable.model');
const ReviewModel = require('../models/review.model');
const SupportModel = require('../models/support.model');
const bcrypt = require('bcryptjs');

// ─── DASHBOARD ─────────────────────────────────────────────────────────────────

async function getDashboardStats(req, res) {
    try {
        const [
            totalUsers,
            totalFarmers,
            totalOrders,
            totalProduce,
            totalReviews,
            openTickets,
            bannedUsers,
            recentOrders,
            revenueAgg,
            ordersByStatus
        ] = await Promise.all([
            UserModel.countDocuments({ role: 'user' }),
            farmerModel.countDocuments(),
            OrderModel.countDocuments(),
            VegetableModel.countDocuments(),
            ReviewModel.countDocuments(),
            SupportModel.countDocuments({ status: { $in: ['open', 'in-progress'] } }),
            UserModel.countDocuments({ isBanned: true }),
            OrderModel.find().sort({ createdAt: -1 }).limit(5)
                .populate('user', 'fullname email')
                .lean(),
            OrderModel.aggregate([
                { $match: { status: { $in: ['delivered', 'completed'] } } },
                { $group: { _id: null, total: { $sum: '$totalAmount' } } }
            ]),
            OrderModel.aggregate([
                { $group: { _id: '$status', count: { $sum: 1 } } }
            ])
        ]);

        const totalRevenue = revenueAgg.length > 0 ? revenueAgg[0].total : 0;

        res.json({
            stats: {
                totalUsers,
                totalFarmers,
                totalOrders,
                totalProduce,
                totalReviews,
                openTickets,
                bannedUsers,
                totalRevenue
            },
            recentOrders,
            ordersByStatus
        });
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch dashboard stats', error: err.message });
    }
}

// ─── USERS ──────────────────────────────────────────────────────────────────────

async function getAllUsers(req, res) {
    try {
        const { page = 1, limit = 20, search = '', status } = req.query;
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const query = { role: { $ne: 'admin' } };
        if (search) {
            query.$or = [
                { fullname: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }
        if (status === 'banned') query.isBanned = true;
        if (status === 'active') query.isBanned = false;

        const [users, total] = await Promise.all([
            UserModel.find(query).select('-password').sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)).lean(),
            UserModel.countDocuments(query)
        ]);

        res.json({ users, total, page: parseInt(page), pages: Math.ceil(total / limit) });
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch users', error: err.message });
    }
}

async function getUserById(req, res) {
    try {
        const user = await UserModel.findById(req.params.id).select('-password').lean();
        if (!user) return res.status(404).json({ message: 'User not found' });

        const [orderCount, reviewCount] = await Promise.all([
            OrderModel.countDocuments({ user: req.params.id }),
            ReviewModel.countDocuments({ user: req.params.id })
        ]);

        res.json({ user, orderCount, reviewCount });
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch user', error: err.message });
    }
}

async function updateUserStatus(req, res) {
    try {
        const { isBanned, banReason } = req.body;
        const user = await UserModel.findByIdAndUpdate(
            req.params.id,
            { isBanned: !!isBanned, banReason: banReason || '' },
            { new: true }
        ).select('-password');
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json({ message: isBanned ? 'User banned successfully' : 'User unbanned successfully', user });
    } catch (err) {
        res.status(500).json({ message: 'Failed to update user status', error: err.message });
    }
}

async function deleteUser(req, res) {
    try {
        const user = await UserModel.findByIdAndDelete(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });
        // Clean up related data
        await Promise.all([
            OrderModel.deleteMany({ user: req.params.id }),
            ReviewModel.deleteMany({ user: req.params.id })
        ]);
        res.json({ message: 'User and all related data deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Failed to delete user', error: err.message });
    }
}

// ─── FARMERS ────────────────────────────────────────────────────────────────────

async function getAllFarmers(req, res) {
    try {
        const { page = 1, limit = 20, search = '', verified } = req.query;
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const query = {};
        if (search) {
            query.$or = [
                { farmName: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { fullname: { $regex: search, $options: 'i' } }
            ];
        }
        if (verified === 'true') query.isVerified = true;
        if (verified === 'false') query.isVerified = false;

        const [farmers, total] = await Promise.all([
            farmerModel.find(query).select('-password').sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)).lean(),
            farmerModel.countDocuments(query)
        ]);

        // Add produce count for each farmer
        const farmerIds = farmers.map(f => f._id);
        const produceCounts = await VegetableModel.aggregate([
            { $match: { farmer: { $in: farmerIds } } },
            { $group: { _id: '$farmer', count: { $sum: 1 } } }
        ]);
        const countMap = {};
        produceCounts.forEach(p => { countMap[p._id.toString()] = p.count; });

        const farmersWithCount = farmers.map(f => ({
            ...f,
            produceCount: countMap[f._id.toString()] || 0
        }));

        res.json({ farmers: farmersWithCount, total, page: parseInt(page), pages: Math.ceil(total / limit) });
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch farmers', error: err.message });
    }
}

async function updateFarmerVerification(req, res) {
    try {
        const { isVerified } = req.body;
        const farmer = await farmerModel.findByIdAndUpdate(
            req.params.id,
            { isVerified: !!isVerified },
            { new: true }
        ).select('-password');
        if (!farmer) return res.status(404).json({ message: 'Farmer not found' });
        res.json({ message: isVerified ? 'Farmer verified' : 'Farmer unverified', farmer });
    } catch (err) {
        res.status(500).json({ message: 'Failed to update farmer verification', error: err.message });
    }
}

async function deleteFarmer(req, res) {
    try {
        const farmer = await farmerModel.findByIdAndDelete(req.params.id);
        if (!farmer) return res.status(404).json({ message: 'Farmer not found' });
        // Delete all produce by this farmer
        const produceIds = await VegetableModel.find({ farmer: req.params.id }).select('_id').lean();
        await VegetableModel.deleteMany({ farmer: req.params.id });
        // Optionally, delete reviews of those produce items
        if (produceIds.length > 0) {
            await ReviewModel.deleteMany({ vegetable: { $in: produceIds.map(p => p._id) } });
        }
        res.json({ message: 'Farmer and all their produce deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Failed to delete farmer', error: err.message });
    }
}

// ─── ORDERS ─────────────────────────────────────────────────────────────────────

async function getAllOrders(req, res) {
    try {
        const { page = 1, limit = 20, status, search = '' } = req.query;
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const query = {};
        if (status && status !== 'all') query.status = status;

        const [orders, total] = await Promise.all([
            OrderModel.find(query)
                .populate('user', 'fullname email')
                .populate('items.vegetable', 'name price')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit))
                .lean(),
            OrderModel.countDocuments(query)
        ]);

        res.json({ orders, total, page: parseInt(page), pages: Math.ceil(total / limit) });
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch orders', error: err.message });
    }
}

async function updateAnyOrderStatus(req, res) {
    try {
        const { status } = req.body;
        const validStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'out-for-delivery', 'delivered', 'cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: 'Invalid status value' });
        }
        const order = await OrderModel.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        ).populate('user', 'fullname email');
        if (!order) return res.status(404).json({ message: 'Order not found' });
        res.json({ message: 'Order status updated', order });
    } catch (err) {
        res.status(500).json({ message: 'Failed to update order status', error: err.message });
    }
}

// ─── PRODUCE ────────────────────────────────────────────────────────────────────

async function getAllProduce(req, res) {
    try {
        const { page = 1, limit = 20, search = '', category } = req.query;
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const query = {};
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { category: { $regex: search, $options: 'i' } }
            ];
        }
        if (category && category !== 'all') query.category = category;

        const [produce, total] = await Promise.all([
            VegetableModel.find(query)
                .populate('farmer', 'farmName email')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit))
                .lean(),
            VegetableModel.countDocuments(query)
        ]);

        res.json({ produce, total, page: parseInt(page), pages: Math.ceil(total / limit) });
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch produce', error: err.message });
    }
}

async function deleteProduce(req, res) {
    try {
        const produce = await VegetableModel.findByIdAndDelete(req.params.id);
        if (!produce) return res.status(404).json({ message: 'Produce not found' });
        await ReviewModel.deleteMany({ vegetable: req.params.id });
        res.json({ message: 'Produce listing deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Failed to delete produce', error: err.message });
    }
}

// ─── REVIEWS ────────────────────────────────────────────────────────────────────

async function getAllReviews(req, res) {
    try {
        const { page = 1, limit = 20, minRating, maxRating } = req.query;
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const query = {};
        if (minRating) query.rating = { ...query.rating, $gte: parseInt(minRating) };
        if (maxRating) query.rating = { ...query.rating, $lte: parseInt(maxRating) };

        const [reviews, total] = await Promise.all([
            ReviewModel.find(query)
                .populate('user', 'fullname email')
                .populate('vegetable', 'name')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit))
                .lean(),
            ReviewModel.countDocuments(query)
        ]);

        res.json({ reviews, total, page: parseInt(page), pages: Math.ceil(total / limit) });
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch reviews', error: err.message });
    }
}

async function deleteReview(req, res) {
    try {
        const review = await ReviewModel.findByIdAndDelete(req.params.id);
        if (!review) return res.status(404).json({ message: 'Review not found' });
        res.json({ message: 'Review deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Failed to delete review', error: err.message });
    }
}

// ─── SUPPORT TICKETS ─────────────────────────────────────────────────────────────

async function getAllSupportTickets(req, res) {
    try {
        const { page = 1, limit = 20, status } = req.query;
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const query = {};
        if (status && status !== 'all') query.status = status;

        const [tickets, total] = await Promise.all([
            SupportModel.find(query)
                .populate('user', 'fullname email')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit))
                .lean(),
            SupportModel.countDocuments(query)
        ]);

        res.json({ tickets, total, page: parseInt(page), pages: Math.ceil(total / limit) });
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch support tickets', error: err.message });
    }
}

async function updateTicketStatus(req, res) {
    try {
        const { status } = req.body;
        const validStatuses = ['open', 'in-progress', 'resolved', 'closed'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }
        const ticket = await SupportModel.findByIdAndUpdate(
            req.params.ticketId,
            { status },
            { new: true }
        ).populate('user', 'fullname email');
        if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
        res.json({ message: 'Ticket status updated', ticket });
    } catch (err) {
        res.status(500).json({ message: 'Failed to update ticket status', error: err.message });
    }
}

async function addAdminReply(req, res) {
    try {
        const { message } = req.body;
        if (!message || !message.trim()) {
            return res.status(400).json({ message: 'Reply message is required' });
        }

        const ticket = await SupportModel.findByIdAndUpdate(
            req.params.ticketId,
            {
                $push: {
                    replies: {
                        sender: 'admin',
                        senderName: req.user.fullname || 'Admin',
                        message: message.trim(),
                        createdAt: new Date()
                    }
                },
                status: 'in-progress'
            },
            { new: true }
        ).populate('user', 'fullname email');

        if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
        res.json({ message: 'Reply added successfully', ticket });
    } catch (err) {
        res.status(500).json({ message: 'Failed to add reply', error: err.message });
    }
}

// ─── REVENUE ANALYTICS ──────────────────────────────────────────────────────────

async function getPlatformRevenue(req, res) {
    try {
        const { range = 'monthly' } = req.query;

        let groupFormat;
        if (range === 'daily') {
            groupFormat = { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } };
        } else if (range === 'weekly') {
            groupFormat = { $dateToString: { format: '%Y-W%V', date: '$createdAt' } };
        } else {
            groupFormat = { $dateToString: { format: '%Y-%m', date: '$createdAt' } };
        }

        const revenueByPeriod = await OrderModel.aggregate([
            { $match: { status: { $in: ['delivered', 'completed', 'confirmed', 'shipped', 'out-for-delivery'] } } },
            {
                $group: {
                    _id: groupFormat,
                    revenue: { $sum: '$totalAmount' },
                    orderCount: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } },
            { $limit: range === 'daily' ? 30 : 12 }
        ]);

        const topProduce = await OrderModel.aggregate([
            { $unwind: '$items' },
            {
                $group: {
                    _id: '$items.vegetable',
                    totalSold: { $sum: '$items.quantity' },
                    revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }
                }
            },
            { $sort: { totalSold: -1 } },
            { $limit: 5 },
            {
                $lookup: {
                    from: 'vegetables',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'produce'
                }
            },
            { $unwind: '$produce' },
            {
                $project: {
                    name: '$produce.name',
                    totalSold: 1,
                    revenue: 1
                }
            }
        ]);

        res.json({ revenueByPeriod, topProduce });
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch revenue data', error: err.message });
    }
}

// ─── CREATE ADMIN (Super-admin only) ────────────────────────────────────────────

async function createAdminUser(req, res) {
    try {
        const { fullname, email, password } = req.body;
        if (!fullname || !email || !password) {
            return res.status(400).json({ message: 'fullname, email, and password are required' });
        }
        const existing = await UserModel.findOne({ email });
        if (existing) return res.status(400).json({ message: 'An account with this email already exists' });

        const hashedPassword = await bcrypt.hash(password, 12);
        const adminUser = await UserModel.create({
            fullname,
            email,
            password: hashedPassword,
            role: 'admin'
        });

        res.status(201).json({
            message: 'Admin user created successfully',
            user: { _id: adminUser._id, fullname: adminUser.fullname, email: adminUser.email, role: adminUser.role }
        });
    } catch (err) {
        res.status(500).json({ message: 'Failed to create admin user', error: err.message });
    }
}

module.exports = {
    getDashboardStats,
    getAllUsers,
    getUserById,
    updateUserStatus,
    deleteUser,
    getAllFarmers,
    updateFarmerVerification,
    deleteFarmer,
    getAllOrders,
    updateAnyOrderStatus,
    getAllProduce,
    deleteProduce,
    getAllReviews,
    deleteReview,
    getAllSupportTickets,
    updateTicketStatus,
    addAdminReply,
    getPlatformRevenue,
    createAdminUser
};

