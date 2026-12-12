const mongoose = require('mongoose');

const wishlistSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    vegetables: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Vegetable'
    }]
}, {
    timestamps: true
});

const WishlistModel = mongoose.model('Wishlist', wishlistSchema);

module.exports = WishlistModel;

