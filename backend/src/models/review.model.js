const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
    vegetable: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Vegetable',
        required: [true, 'Vegetable reference is required']
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'User reference is required']
    },
    userName: {
        type: String,
        required: true,
        default: 'Verified Shopper'
    },
    rating: {
        type: Number,
        required: [true, 'Rating is required'],
        min: 1,
        max: 5
    },
    comment: {
        type: String,
        required: [true, 'Review comment is required'],
        trim: true,
        maxlength: 1000
    },
    verifiedPurchase: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Index to prevent duplicate reviews by the same user on the same produce item
reviewSchema.index({ vegetable: 1, user: 1 }, { unique: true });

const ReviewModel = mongoose.model('Review', reviewSchema);

module.exports = ReviewModel;

