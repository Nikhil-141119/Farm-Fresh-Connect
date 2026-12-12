const WishlistModel = require('../models/wishlist.model');
const VegetableModel = require('../models/vegetable.model');

// Get user's wishlist
async function getWishlist(req, res) {
    try {
        let wishlist = await WishlistModel.findOne({ user: req.user._id })
            .populate({
                path: 'vegetables',
                populate: {
                    path: 'farmer',
                    select: 'fullname farmName location phone'
                }
            });

        if (!wishlist) {
            wishlist = await WishlistModel.create({ user: req.user._id, vegetables: [] });
        }

        res.status(200).json({
            message: "Wishlist retrieved successfully",
            count: wishlist.vegetables.length,
            items: wishlist.vegetables
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to retrieve wishlist", error: error.message });
    }
}

// Toggle item in wishlist (Add if absent, Remove if present)
async function toggleWishlist(req, res) {
    try {
        const { vegetableId } = req.body;
        if (!vegetableId) {
            return res.status(400).json({ message: "Produce ID (vegetableId) is required" });
        }

        let wishlist = await WishlistModel.findOne({ user: req.user._id });
        if (!wishlist) {
            wishlist = await WishlistModel.create({ user: req.user._id, vegetables: [] });
        }

        const stringIds = wishlist.vegetables.map(v => v.toString());
        const index = stringIds.indexOf(vegetableId.toString());

        let inWishlist = false;
        if (index > -1) {
            wishlist.vegetables.splice(index, 1);
            inWishlist = false;
        } else {
            wishlist.vegetables.push(vegetableId);
            inWishlist = true;
        }

        await wishlist.save();

        res.status(200).json({
            message: inWishlist ? "Added to wishlist" : "Removed from wishlist",
            inWishlist,
            count: wishlist.vegetables.length,
            vegetableId
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to toggle wishlist", error: error.message });
    }
}

// Remove item from wishlist
async function removeFromWishlist(req, res) {
    try {
        const { id } = req.params;
        let wishlist = await WishlistModel.findOne({ user: req.user._id });
        if (!wishlist) {
            return res.status(200).json({ message: "Wishlist is already empty", count: 0, items: [] });
        }

        wishlist.vegetables = wishlist.vegetables.filter(v => v.toString() !== id);
        await wishlist.save();

        res.status(200).json({
            message: "Item removed from wishlist",
            count: wishlist.vegetables.length
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to remove item", error: error.message });
    }
}

module.exports = {
    getWishlist,
    toggleWishlist,
    removeFromWishlist
};

