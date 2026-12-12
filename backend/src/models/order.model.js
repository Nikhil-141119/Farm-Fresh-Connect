const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
    vegetable: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Vegetable',
        required: true
    },
    name: {
        type: String,
        required: true
    },
    image: {
        type: String
    },
    price: {
        type: Number,
        required: true
    },
    unit: {
        type: String,
        default: 'kg'
    },
    quantity: {
        type: Number,
        required: true,
        min: 1
    },
    farmer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Farmer',
        required: true
    }
});

const trackingEventSchema = new mongoose.Schema({
    stage: {
        type: String,
        required: true
    },
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        default: ''
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
}, { _id: false });

const orderSchema = new mongoose.Schema({
    invoiceNumber: {
        type: String,
        unique: true,
        sparse: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    items: [orderItemSchema],
    subtotal: {
        type: Number,
        default: 0
    },
    deliveryFee: {
        type: Number,
        default: 0
    },
    discount: {
        type: Number,
        default: 0
    },
    totalAmount: {
        type: Number,
        required: true,
        min: 0
    },
    shippingAddress: {
        fullName: { type: String, required: true },
        phone: { type: String, required: true },
        street: { type: String, required: true },
        city: { type: String, required: true },
        state: { type: String, required: true },
        pincode: { type: String, required: true }
    },
    paymentMethod: {
        type: String,
        enum: ['COD', 'Online', 'UPI'],
        default: 'COD'
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'completed', 'failed'],
        default: 'pending'
    },
    orderStatus: {
        type: String,
        enum: ['placed', 'confirmed', 'harvesting', 'out_for_delivery', 'delivered', 'cancelled'],
        default: 'placed'
    },
    trackingInfo: {
        riderName: { type: String, default: 'Vikram Singh' },
        riderPhone: { type: String, default: '+91 98765 43210' },
        riderVehicle: { type: String, default: 'Fresh-Transit EV (DL 04 AB 8912)' },
        estimatedDeliveryMinutes: { type: Number, default: 35 },
        currentStage: { type: String, default: 'placed' },
        events: [trackingEventSchema]
    },
    notes: {
        type: String,
        default: ''
    }
}, {
    timestamps: true
});

const OrderModel = mongoose.model('Order', orderSchema);

module.exports = OrderModel;
