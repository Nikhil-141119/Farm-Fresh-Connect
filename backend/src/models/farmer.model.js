const mongoose = require('mongoose');

const farmerSchema = new mongoose.Schema({
    fullname: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    farmName: {
        type: String,
        trim: true,
        default: ''
    },
    phone: {
        type: String,
        default: ''
    },
    location: {
        street: { type: String, default: '' },
        city: { type: String, default: '' },
        state: { type: String, default: '' },
        pincode: { type: String, default: '' }
    },
    bio: {
        type: String,
        default: ''
    },
    avatar: {
        type: String,
        default: ''
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    role: {
        type: String,
        default: 'farmer'
    }
}, {
    timestamps: true
});

const farmerModel = mongoose.model('Farmer', farmerSchema);

module.exports = farmerModel;