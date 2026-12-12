const SupportTicketModel = require('../models/support.model');

// Predefined Farm-Fresh Knowledge Base FAQs
const FAQS = [
    {
        id: 'faq-1',
        category: 'Delivery Tracking',
        question: 'How quickly does the produce reach me after harvest?',
        answer: 'Our growers harvest fresh crops at dawn (5:00 AM - 7:30 AM). Produce is checked, chilled in eco-crates, and dispatched directly to your doorstep within 12 to 24 hours of cutting from the soil.'
    },
    {
        id: 'faq-2',
        category: 'Organic Standards',
        question: 'Are the vegetables 100% certified organic?',
        answer: 'Yes! All farms listed under our "100% Organic" label undergo rigorous soil, groundwater, and residue testing. They utilize natural compost, vermiculture, and zero synthetic pesticides or artificial ripening chemicals.'
    },
    {
        id: 'faq-3',
        category: 'Billing & Refund',
        question: 'What if an item arrives bruised or doesn\'t meet quality expectations?',
        answer: 'We provide a 100% Freshness Guarantee. Simply submit a quick photo ticket or contact support within 24 hours of delivery, and we will issue an instant refund or free replacement harvest basket with no questions asked.'
    },
    {
        id: 'faq-4',
        category: 'Farmer Partnership',
        question: 'How much of my payment goes directly to the farmer?',
        answer: 'By removing wholesale mandi commission agents and predatory middlemen, up to 88% of your order value goes directly into the farmer\'s bank account, supporting rural farming livelihoods.'
    },
    {
        id: 'faq-5',
        category: 'Order Issue',
        question: 'Can I change my delivery address or instructions after ordering?',
        answer: 'Yes! As long as the order is in "Order Placed" or "Confirmed" status, our support team or rider can adjust your delivery instructions. Chat with our live support bot or call 1800-FARM-FRESH.'
    }
];

function generateTicketId() {
    const randomDigits = Math.floor(10000 + Math.random() * 90000);
    return `TKT-${randomDigits}`;
}

// Get support FAQs
async function getFAQs(req, res) {
    res.status(200).json({
        message: "Support FAQs retrieved",
        faqs: FAQS
    });
}

// Create support ticket
async function createTicket(req, res) {
    try {
        const { name, email, subject, category, message, orderId, priority } = req.body;

        if (!name || !email || !subject || !message) {
            return res.status(400).json({ message: "Name, email, subject, and message are required" });
        }

        const ticketId = generateTicketId();

        const initialReplies = [
            {
                sender: name,
                role: 'user',
                message: message.trim(),
                createdAt: new Date()
            },
            {
                sender: 'FarmFresh Support Bot',
                role: 'system',
                message: `Hello ${name}! Thank you for contacting Farm-Fresh-Connect Care. Your inquiry regarding "${category || 'General Support'}" has been logged under Ticket #${ticketId}. A fresh care specialist has been alerted and will follow up promptly.`,
                createdAt: new Date(Date.now() + 1000)
            }
        ];

        const ticket = await SupportTicketModel.create({
            ticketId,
            user: req.user?._id || null,
            name: name.trim(),
            email: email.trim().toLowerCase(),
            category: category || 'General Help',
            orderId: orderId || '',
            subject: subject.trim(),
            message: message.trim(),
            priority: priority || 'Normal',
            status: 'Open',
            replies: initialReplies
        });

        res.status(201).json({
            message: "Support ticket created successfully",
            ticketId: ticket.ticketId,
            ticket
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to create support ticket", error: error.message });
    }
}

// Get tickets for user
async function getMyTickets(req, res) {
    try {
        const query = {};
        if (req.user) {
            query.$or = [{ user: req.user._id }, { email: req.user.email }];
        } else if (req.query.email) {
            query.email = req.query.email.toLowerCase();
        } else {
            return res.status(200).json({ count: 0, tickets: [] });
        }

        const tickets = await SupportTicketModel.find(query).sort({ createdAt: -1 });

        res.status(200).json({
            message: "Tickets retrieved successfully",
            count: tickets.length,
            tickets
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to retrieve tickets", error: error.message });
    }
}

// Get single ticket by ticketId
async function getTicketById(req, res) {
    try {
        const { ticketId } = req.params;
        const ticket = await SupportTicketModel.findOne({ ticketId });

        if (!ticket) {
            return res.status(404).json({ message: "Ticket not found" });
        }

        res.status(200).json({
            message: "Ticket details retrieved",
            ticket
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to retrieve ticket", error: error.message });
    }
}

// Add reply to ticket
async function addReply(req, res) {
    try {
        const { ticketId } = req.params;
        const { message, senderName } = req.body;

        if (!message || !message.trim()) {
            return res.status(400).json({ message: "Reply message cannot be empty" });
        }

        const ticket = await SupportTicketModel.findOne({ ticketId });
        if (!ticket) {
            return res.status(404).json({ message: "Ticket not found" });
        }

        const sender = senderName || req.user?.fullname || 'Customer';

        ticket.replies.push({
            sender,
            role: req.user ? 'user' : 'user',
            message: message.trim(),
            createdAt: new Date()
        });

        // Simulate agent auto-acknowledgment if user replies
        setTimeout(async () => {
            try {
                const refreshed = await SupportTicketModel.findOne({ ticketId });
                if (refreshed && refreshed.status === 'Open') {
                    refreshed.replies.push({
                        sender: 'Support Specialist Ananya',
                        role: 'support',
                        message: `Thank you for the update! We are coordinating with our field operations team to resolve this swiftly.`,
                        createdAt: new Date()
                    });
                    await refreshed.save();
                }
            } catch (err) {
                console.error("Agent simulated reply error:", err.message);
            }
        }, 1500);

        await ticket.save();

        res.status(200).json({
            message: "Reply sent successfully",
            ticket
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to add reply", error: error.message });
    }
}

module.exports = {
    getFAQs,
    createTicket,
    getMyTickets,
    getTicketById,
    addReply
};

