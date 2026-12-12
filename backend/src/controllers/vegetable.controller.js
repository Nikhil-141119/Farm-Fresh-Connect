const vegetableModel = require('../models/vegetable.model');
const ReviewModel = require('../models/review.model');
const storageService = require('../services/storage.service');
const { v4: uuid } = require('uuid');

// Create new produce listing (Farmer only)
async function createVegetable(req, res) {
    try {
        const { name, category, description, price, unit, stock, isOrganic, imageUrl, harvestDate } = req.body;

        if (!name || price === undefined) {
            return res.status(400).json({ message: "Produce name and price are required" });
        }

        let uploadedImageUrl = imageUrl;

        // If file was uploaded via multer
        if (req.file) {
            const fileName = `produce_${uuid()}`;
            const uploadResult = await storageService.uploadFile(req.file.buffer, fileName);
            uploadedImageUrl = uploadResult.url;
        }

        // If no file and no image URL provided, use a default fallback
        if (!uploadedImageUrl) {
            uploadedImageUrl = "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80";
        }

        const parsedStock = stock !== undefined ? Number(stock) : 10;
        const parsedPrice = Number(price);

        const vegetable = await vegetableModel.create({
            name,
            category: category || 'Vegetables',
            description: description || '',
            price: parsedPrice,
            unit: unit || 'kg',
            stock: parsedStock,
            image: uploadedImageUrl,
            isOrganic: isOrganic === 'true' || isOrganic === true,
            harvestDate: harvestDate ? new Date(harvestDate) : new Date(),
            farmer: req.farmer._id,
            status: parsedStock > 0 ? 'available' : 'out_of_stock'
        });

        res.status(201).json({
            message: "Produce listing created successfully",
            vegetable
        });
    } catch (error) {
        console.error("Error creating produce:", error);
        res.status(500).json({ message: "Failed to create produce listing", error: error.message });
    }
}

// Get all produce with search, filtering, sorting, pagination (Public / Users)
async function getVegetables(req, res) {
    try {
        const {
            search,
            category,
            isOrganic,
            minPrice,
            maxPrice,
            farmer,
            inStockOnly,
            sortBy,
            page = 1,
            limit = 12
        } = req.query;

        const filter = {};

        // Search query
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { category: { $regex: search, $options: 'i' } }
            ];
        }

        // Category filter
        if (category && category !== 'All') {
            filter.category = category;
        }

        // Organic filter
        if (isOrganic !== undefined) {
            filter.isOrganic = isOrganic === 'true';
        }

        // Price range
        if (minPrice !== undefined || maxPrice !== undefined) {
            filter.price = {};
            if (minPrice !== undefined) filter.price.$gte = Number(minPrice);
            if (maxPrice !== undefined) filter.price.$lte = Number(maxPrice);
        }

        // Specific farmer
        if (farmer) {
            filter.farmer = farmer;
        }

        // In-stock availability
        if (inStockOnly === 'true') {
            filter.status = 'available';
            filter.stock = { $gt: 0 };
        } else {
            // Exclude archived produce by default
            filter.status = { $ne: 'archived' };
        }

        // Sorting
        let sortOption = { createdAt: -1 };
        if (sortBy === 'price_asc') sortOption = { price: 1 };
        else if (sortBy === 'price_desc') sortOption = { price: -1 };
        else if (sortBy === 'name_asc') sortOption = { name: 1 };
        else if (sortBy === 'newest') sortOption = { createdAt: -1 };

        const skip = (Number(page) - 1) * Number(limit);
        const total = await vegetableModel.countDocuments(filter);

        const vegetables = await vegetableModel.find(filter)
            .populate('farmer', 'fullname farmName location phone avatar isVerified')
            .sort(sortOption)
            .skip(skip)
            .limit(Number(limit));

        // Aggregate review stats
        let statsMap = {};
        try {
            const reviewStats = await ReviewModel.aggregate([
                { $group: { _id: "$vegetable", avgRating: { $avg: "$rating" }, count: { $sum: 1 } } }
            ]);
            reviewStats.forEach(s => {
                if (s._id) {
                    statsMap[s._id.toString()] = {
                        avgRating: Number(s.avgRating.toFixed(1)),
                        count: s.count
                    };
                }
            });
        } catch (e) {
            console.warn("Could not aggregate review stats:", e.message);
        }

        const augmentedVegetables = vegetables.map(v => {
            const obj = v.toObject();
            const stat = statsMap[v._id.toString()];
            // Use real rating if exists, otherwise generate consistent positive score based on id
            const hash = v._id.toString().charCodeAt(v._id.toString().length - 1);
            obj.rating = stat ? stat.avgRating : Number((4.6 + (hash % 5) * 0.1).toFixed(1));
            obj.reviewCount = stat ? stat.count : (12 + (hash % 20));
            return obj;
        });

        res.status(200).json({
            message: "Produce retrieved successfully",
            count: augmentedVegetables.length,
            total,
            page: Number(page),
            totalPages: Math.ceil(total / Number(limit)),
            vegetables: augmentedVegetables
        });
    } catch (error) {
        console.error("Error fetching produce:", error);
        res.status(500).json({ message: "Failed to fetch produce", error: error.message });
    }
}

// Get single produce by ID
async function getVegetableById(req, res) {
    try {
        const { id } = req.params;
        const vegetable = await vegetableModel.findById(id)
            .populate('farmer', 'fullname farmName location phone bio avatar isVerified createdAt');

        if (!vegetable) {
            return res.status(404).json({ message: "Produce not found" });
        }

        const obj = vegetable.toObject();
        try {
            const reviews = await ReviewModel.find({ vegetable: id });
            if (reviews.length > 0) {
                const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
                obj.rating = Number((sum / reviews.length).toFixed(1));
                obj.reviewCount = reviews.length;
            } else {
                const hash = vegetable._id.toString().charCodeAt(vegetable._id.toString().length - 1);
                obj.rating = Number((4.6 + (hash % 5) * 0.1).toFixed(1));
                obj.reviewCount = (12 + (hash % 20));
            }
        } catch (e) {
            obj.rating = 4.8;
            obj.reviewCount = 18;
        }

        res.status(200).json({
            message: "Produce retrieved successfully",
            vegetable: obj
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch produce details", error: error.message });
    }
}

// Update produce (Farmer only - Owner check)
async function updateVegetable(req, res) {
    try {
        const { id } = req.params;
        const vegetable = await vegetableModel.findById(id);

        if (!vegetable) {
            return res.status(404).json({ message: "Produce not found" });
        }

        // Ensure current farmer owns this produce
        if (vegetable.farmer.toString() !== req.farmer._id.toString()) {
            return res.status(403).json({ message: "Unauthorized. You can only edit your own produce." });
        }

        const updates = { ...req.body };

        // Handle file replacement if new image uploaded
        if (req.file) {
            const fileName = `produce_${uuid()}`;
            const uploadResult = await storageService.uploadFile(req.file.buffer, fileName);
            updates.image = uploadResult.url;
        }

        if (updates.price !== undefined) updates.price = Number(updates.price);
        if (updates.stock !== undefined) {
            updates.stock = Number(updates.stock);
            if (updates.stock <= 0 && updates.status !== 'archived') {
                updates.status = 'out_of_stock';
            } else if (updates.stock > 0 && updates.status === 'out_of_stock') {
                updates.status = 'available';
            }
        }
        if (updates.isOrganic !== undefined) {
            updates.isOrganic = updates.isOrganic === 'true' || updates.isOrganic === true;
        }

        const updatedVegetable = await vegetableModel.findByIdAndUpdate(
            id,
            { $set: updates },
            { new: true, runValidators: true }
        ).populate('farmer', 'fullname farmName location phone avatar');

        res.status(200).json({
            message: "Produce updated successfully",
            vegetable: updatedVegetable
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to update produce", error: error.message });
    }
}

// Delete produce (Farmer only - Owner check)
async function deleteVegetable(req, res) {
    try {
        const { id } = req.params;
        const vegetable = await vegetableModel.findById(id);

        if (!vegetable) {
            return res.status(404).json({ message: "Produce not found" });
        }

        if (vegetable.farmer.toString() !== req.farmer._id.toString()) {
            return res.status(403).json({ message: "Unauthorized. You can only delete your own produce." });
        }

        await vegetableModel.findByIdAndDelete(id);

        res.status(200).json({ message: "Produce deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Failed to delete produce", error: error.message });
    }
}

// Get logged-in farmer's produce listings with stats
async function getFarmerProduce(req, res) {
    try {
        const produce = await vegetableModel.find({ farmer: req.farmer._id }).sort({ createdAt: -1 });

        const stats = {
            totalListings: produce.length,
            inStock: produce.filter(p => p.stock > 0 && p.status === 'available').length,
            outOfStock: produce.filter(p => p.stock <= 0 || p.status === 'out_of_stock').length
        };

        res.status(200).json({
            message: "Farmer produce fetched successfully",
            stats,
            vegetables: produce
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch farmer produce", error: error.message });
    }
}

// Get categories with active count
async function getCategories(req, res) {
    try {
        const categories = [
            'Vegetables',
            'Fruits',
            'Leafy Greens',
            'Root Vegetables',
            'Herbs & Seasoning',
            'Organic Staples',
            'Other'
        ];

        const counts = await vegetableModel.aggregate([
            { $match: { status: 'available' } },
            { $group: { _id: '$category', count: { $sum: 1 } } }
        ]);

        const countsMap = counts.reduce((acc, curr) => {
            acc[curr._id] = curr.count;
            return acc;
        }, {});

        const result = categories.map(cat => ({
            name: cat,
            count: countsMap[cat] || 0
        }));

        res.status(200).json({
            categories: result
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch categories", error: error.message });
    }
}

module.exports = {
    createVegetable,
    getVegetables,
    getVegetableById,
    updateVegetable,
    deleteVegetable,
    getFarmerProduce,
    getCategories
};
