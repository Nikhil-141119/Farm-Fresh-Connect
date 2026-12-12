const ReviewModel = require('../models/review.model');
const VegetableModel = require('../models/vegetable.model');

// Get all reviews for a specific produce item
async function getVegetableReviews(req, res) {
    try {
        const { vegetableId } = req.params;

        const reviews = await ReviewModel.find({ vegetable: vegetableId })
            .populate('user', 'fullname')
            .sort({ createdAt: -1 });

        const count = reviews.length;
        let avgRating = 0;
        const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

        if (count > 0) {
            const sum = reviews.reduce((acc, r) => {
                const rounded = Math.round(r.rating);
                if (distribution[rounded] !== undefined) {
                    distribution[rounded]++;
                }
                return acc + r.rating;
            }, 0);
            avgRating = Number((sum / count).toFixed(1));
        }

        res.status(200).json({
            message: "Reviews retrieved successfully",
            count,
            avgRating,
            distribution,
            reviews
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to retrieve reviews", error: error.message });
    }
}

// Add or update a review (Consumer only)
async function createReview(req, res) {
    try {
        const { vegetableId } = req.params;
        const { rating, comment } = req.body;

        if (!rating || Number(rating) < 1 || Number(rating) > 5) {
            return res.status(400).json({ message: "Rating must be between 1 and 5 stars" });
        }

        if (!comment || !comment.trim()) {
            return res.status(400).json({ message: "Review comment cannot be empty" });
        }

        const vegetable = await VegetableModel.findById(vegetableId);
        if (!vegetable) {
            return res.status(404).json({ message: "Vegetable produce not found" });
        }

        // Upsert review for this user and vegetable
        const review = await ReviewModel.findOneAndUpdate(
            { vegetable: vegetableId, user: req.user._id },
            {
                rating: Number(rating),
                comment: comment.trim(),
                userName: req.user.fullname || 'Verified Customer',
                verifiedPurchase: true
            },
            { new: true, upsert: true, runValidators: true }
        );

        res.status(201).json({
            message: "Review submitted successfully",
            review
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to submit review", error: error.message });
    }
}

// Get recent featured reviews for Homepage showcase
async function getFeaturedReviews(req, res) {
    try {
        const reviews = await ReviewModel.find({ rating: { $gte: 4 } })
            .populate('vegetable', 'name image category')
            .populate('user', 'fullname')
            .sort({ createdAt: -1 })
            .limit(6);

        res.status(200).json({
            message: "Featured reviews retrieved",
            reviews
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to retrieve featured reviews", error: error.message });
    }
}

module.exports = {
    getVegetableReviews,
    createReview,
    getFeaturedReviews
};

