const mongoose = require('mongoose');

const supportReplySchema = new mongoose.Schema({
    sender: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['user', 'support', 'system'],
        default: 'user'
    },
    message: {
        type: String,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, { _id: true });

const supportTicketSchema = new mongoose.Schema({
    ticketId: {
        type: String,
        required: true,
        unique: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true
    },
    category: {
        type: String,
        enum: ['Order Issue', 'Freshness & Quality', 'Delivery Tracking', 'Billing & Refund', 'Farmer Question', 'General Help'],
        default: 'General Help'
    },
    orderId: {
        type: String,
        default: ''
    },
    subject: {
        type: String,
        required: true,
        trim: true
    },
    message: {
        type: String,
        required: true,
        trim: true
    },
    status: {
        type: String,
        enum: ['Open', 'In Progress', 'Resolved'],
        default: 'Open'
    },
    priority: {
        type: String,
        enum: ['Low', 'Normal', 'High', 'Urgent'],
        default: 'Normal'
    },
    replies: [supportReplySchema]
}, {
    timestamps: true
});

const SupportTicketModel = mongoose.model('SupportTicket', supportTicketSchema);

module.exports = SupportTicketModel;

