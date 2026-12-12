const mongoose = require('mongoose');

const vegetableSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Produce name is required'],
        trim: true
    },
    category: {
        type: String,
        enum: ['Vegetables', 'Fruits', 'Leafy Greens', 'Root Vegetables', 'Herbs & Seasoning', 'Organic Staples', 'Other'],
        default: 'Vegetables'
    },
    description: {
        type: String,
        trim: true,
        default: ''
    },
    price: {
        type: Number,
        required: [true, 'Price is required'],
        min: [0, 'Price must be positive']
    },
    unit: {
        type: String,
        enum: ['kg', '500g', '250g', 'bunch', 'piece', 'dozen', 'box'],
        default: 'kg'
    },
    stock: {
        type: Number,
        required: [true, 'Stock quantity is required'],
        min: [0, 'Stock cannot be negative'],
        default: 10
    },
    image: {
        type: String,
        required: [true, 'Produce image is required']
    },
    isOrganic: {
        type: Boolean,
        default: true
    },
    harvestDate: {
        type: Date,
        default: Date.now
    },
    farmer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Farmer',
        required: true
    },
    status: {
        type: String,
        enum: ['available', 'out_of_stock', 'archived'],
        default: 'available'
    }
}, {
    timestamps: true
});

// Virtual or method to check availability
vegetableSchema.methods.updateStatusBasedOnStock = function() {
    if (this.stock <= 0 && this.status !== 'archived') {
        this.status = 'out_of_stock';
    } else if (this.stock > 0 && this.status === 'out_of_stock') {
        this.status = 'available';
    }
};

const VegetableModel = mongoose.model('Vegetable', vegetableSchema);

module.exports = VegetableModel;