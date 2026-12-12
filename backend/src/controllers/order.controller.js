const OrderModel = require('../models/order.model');
const VegetableModel = require('../models/vegetable.model');

// Helper to generate a professional invoice number
function generateInvoiceNumber() {
    const year = new Date().getFullYear();
    const randomHex = Math.floor(100000 + Math.random() * 900000);
    return `FFC-INV-${year}-${randomHex}`;
}

// Helper to generate default tracking events
function getStageEvents(stage, orderDate = new Date()) {
    const baseTime = new Date(orderDate).getTime();
    const events = [
        {
            stage: 'placed',
            title: 'Order Placed & Confirmed',
            description: 'Your order was received and sent directly to the local organic grower.',
            timestamp: new Date(baseTime)
        }
    ];

    if (stage === 'confirmed' || stage === 'harvesting' || stage === 'out_for_delivery' || stage === 'delivered') {
        events.push({
            stage: 'confirmed',
            title: 'Grower Accepted Order',
            description: 'Farmer has reserved fresh stock from today\'s plot.',
            timestamp: new Date(baseTime + 15 * 60 * 1000)
        });
    }

    if (stage === 'harvesting' || stage === 'out_for_delivery' || stage === 'delivered') {
        events.push({
            stage: 'harvesting',
            title: 'Field Harvesting & Eco-Packing',
            description: 'Produce picked fresh from fields, sanitised with ozone water, and packed in breathable jute/paper bags.',
            timestamp: new Date(baseTime + 45 * 60 * 1000)
        });
    }

    if (stage === 'out_for_delivery' || stage === 'delivered') {
        events.push({
            stage: 'out_for_delivery',
            title: 'Dispatched with Fresh-Transit Rider',
            description: 'Order picked up by our temperature-controlled delivery partner.',
            timestamp: new Date(baseTime + 90 * 60 * 1000)
        });
    }

    if (stage === 'delivered') {
        events.push({
            stage: 'delivered',
            title: 'Freshly Delivered to Doorstep',
            description: 'Crops delivered directly to your kitchen. Enjoy organic goodness!',
            timestamp: new Date(baseTime + 130 * 60 * 1000)
        });
    }

    if (stage === 'cancelled') {
        events.push({
            stage: 'cancelled',
            title: 'Order Cancelled',
            description: 'This harvest batch was cancelled and any holds were released.',
            timestamp: new Date()
        });
    }

    return events;
}

// Create a new order (Consumer only)
async function createOrder(req, res) {
    try {
        const { items, shippingAddress, paymentMethod, notes } = req.body;

        if (!items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ message: "Order must contain at least one item" });
        }

        if (!shippingAddress || !shippingAddress.fullName || !shippingAddress.phone || !shippingAddress.street || !shippingAddress.city) {
            return res.status(400).json({ message: "Complete shipping address is required" });
        }

        // Validate items and verify live stock & price from DB
        const processedItems = [];
        let subtotal = 0;

        for (const item of items) {
            const vegetableId = item.vegetable || item.vegetableId;
            const quantity = Number(item.quantity) || 1;

            const produce = await VegetableModel.findById(vegetableId);
            if (!produce) {
                return res.status(404).json({ message: `Produce with ID ${vegetableId} not found` });
            }

            if (produce.stock < quantity) {
                return res.status(400).json({
                    message: `Insufficient stock for ${produce.name}. Available: ${produce.stock}, requested: ${quantity}`
                });
            }

            const itemTotal = produce.price * quantity;
            subtotal += itemTotal;

            processedItems.push({
                vegetable: produce._id,
                name: produce.name,
                image: produce.image,
                price: produce.price,
                unit: produce.unit,
                quantity: quantity,
                farmer: produce.farmer
            });

            // Decrement stock
            produce.stock -= quantity;
            if (produce.stock <= 0) {
                produce.status = 'out_of_stock';
            }
            await produce.save();
        }

        // Delivery fee calculation: free if subtotal >= 300, else 35
        const deliveryFee = subtotal >= 300 ? 0 : 35;
        const totalAmount = subtotal + deliveryFee;

        const sanitizedShippingAddress = {
            fullName: String(shippingAddress.fullName || '').trim(),
            phone: String(shippingAddress.phone || '').trim(),
            street: String(shippingAddress.street || '').trim(),
            city: String(shippingAddress.city || '').trim(),
            state: String(shippingAddress.state || '').trim() || 'Local State',
            pincode: String(shippingAddress.pincode || '').trim() || '110001'
        };

        const invoiceNumber = generateInvoiceNumber();

        const order = await OrderModel.create({
            invoiceNumber,
            user: req.user._id,
            items: processedItems,
            subtotal,
            deliveryFee,
            discount: 0,
            totalAmount,
            shippingAddress: sanitizedShippingAddress,
            paymentMethod: paymentMethod || 'COD',
            paymentStatus: paymentMethod === 'COD' ? 'pending' : 'completed',
            orderStatus: 'placed',
            trackingInfo: {
                riderName: 'Vikram Singh',
                riderPhone: '+91 98765 43210',
                riderVehicle: 'Fresh-Transit EV (DL 04 AB 8912)',
                estimatedDeliveryMinutes: 35,
                currentStage: 'placed',
                events: getStageEvents('placed')
            },
            notes: notes || ''
        });

        res.status(201).json({
            message: "Order placed successfully",
            order
        });
    } catch (error) {
        console.error("Error creating order:", error);
        res.status(500).json({ message: "Failed to place order", error: error.message });
    }
}

// Get user's order history (Consumer only)
async function getMyOrders(req, res) {
    try {
        const orders = await OrderModel.find({ user: req.user._id })
            .populate('items.farmer', 'fullname farmName phone location')
            .sort({ createdAt: -1 });

        // Ensure legacy orders have invoiceNumber
        for (const order of orders) {
            if (!order.invoiceNumber) {
                order.invoiceNumber = generateInvoiceNumber();
                await order.save();
            }
        }

        res.status(200).json({
            message: "Orders retrieved successfully",
            count: orders.length,
            orders
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to retrieve orders", error: error.message });
    }
}

// Get orders involving farmer's produce (Farmer only)
async function getFarmerOrders(req, res) {
    try {
        const orders = await OrderModel.find({ 'items.farmer': req.farmer._id })
            .populate('user', 'fullname email phone')
            .sort({ createdAt: -1 });

        const filteredOrders = orders.map(order => {
            const farmerItems = order.items.filter(
                item => item.farmer.toString() === req.farmer._id.toString()
            );
            const farmerSubtotal = farmerItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);

            return {
                _id: order._id,
                invoiceNumber: order.invoiceNumber,
                user: order.user,
                items: farmerItems,
                farmerSubtotal,
                orderTotal: order.totalAmount,
                shippingAddress: order.shippingAddress,
                orderStatus: order.orderStatus,
                paymentStatus: order.paymentStatus,
                paymentMethod: order.paymentMethod,
                createdAt: order.createdAt
            };
        });

        res.status(200).json({
            message: "Farmer orders retrieved successfully",
            count: filteredOrders.length,
            orders: filteredOrders
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to retrieve farmer orders", error: error.message });
    }
}

// Get order details by ID
async function getOrderById(req, res) {
    try {
        const { id } = req.params;
        const order = await OrderModel.findById(id)
            .populate('user', 'fullname email phone')
            .populate('items.farmer', 'fullname farmName phone location');

        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }

        // Authorization check
        const isBuyer = req.user && order.user._id.toString() === req.user._id.toString();
        const isFarmerInvolved = req.farmer && order.items.some(
            item => item.farmer._id.toString() === req.farmer._id.toString()
        );

        if (!isBuyer && !isFarmerInvolved) {
            return res.status(403).json({ message: "Unauthorized to view this order" });
        }

        res.status(200).json({
            message: "Order details retrieved successfully",
            order
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to retrieve order", error: error.message });
    }
}

// Get invoice data for an order (Consumer or Farmer)
async function getOrderInvoice(req, res) {
    try {
        const { id } = req.params;
        const order = await OrderModel.findById(id)
            .populate('user', 'fullname email phone address')
            .populate('items.farmer', 'fullname farmName phone location');

        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }

        // Ensure invoiceNumber
        if (!order.invoiceNumber) {
            order.invoiceNumber = generateInvoiceNumber();
            await order.save();
        }

        const invoice = {
            invoiceNumber: order.invoiceNumber,
            orderId: order._id,
            orderDate: order.createdAt,
            invoiceDate: order.createdAt,
            customer: {
                name: order.shippingAddress.fullName || order.user.fullname,
                phone: order.shippingAddress.phone || order.user.phone,
                email: order.user?.email || 'customer@farmfresh.local',
                shippingAddress: order.shippingAddress
            },
            items: order.items.map(item => ({
                id: item.vegetable,
                name: item.name,
                farmerName: item.farmer?.farmName || item.farmer?.fullname || 'Local Organic Grower',
                quantity: item.quantity,
                unit: item.unit || 'kg',
                price: item.price,
                total: item.price * item.quantity
            })),
            billing: {
                subtotal: order.subtotal || order.items.reduce((sum, i) => sum + (i.price * i.quantity), 0),
                deliveryFee: order.deliveryFee || 0,
                taxRate: 0, // Fresh farm produce is 0% GST / Tax exempt
                taxAmount: 0,
                discount: order.discount || 0,
                grandTotal: order.totalAmount,
                paymentMethod: order.paymentMethod,
                paymentStatus: order.paymentStatus
            },
            company: {
                name: "FarmFresh Connect Ltd.",
                tagline: "Direct Harvest & Fair Trade Agricultural Network",
                regNo: "CIN: U01111DL2024PTC192834",
                address: "Kisan Kendra, Agro Hub Sector 18, New Delhi, India 110001",
                supportEmail: "billing@farmfreshconnect.org",
                supportPhone: "1800-FARM-FRESH"
            }
        };

        res.status(200).json({
            message: "Invoice retrieved successfully",
            invoice
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to retrieve invoice", error: error.message });
    }
}

// Get live order tracking information
async function getOrderTracking(req, res) {
    try {
        const { id } = req.params;
        const order = await OrderModel.findById(id)
            .populate('items.farmer', 'fullname farmName location phone');

        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }

        const stages = ['placed', 'confirmed', 'harvesting', 'out_for_delivery', 'delivered'];
        const stageIndex = stages.indexOf(order.orderStatus);

        // Generate events up to current stage
        const events = getStageEvents(order.orderStatus, order.createdAt);

        // Calculate progress percentage
        let progressPercent = 15;
        if (order.orderStatus === 'confirmed') progressPercent = 35;
        else if (order.orderStatus === 'harvesting') progressPercent = 65;
        else if (order.orderStatus === 'out_for_delivery') progressPercent = 88;
        else if (order.orderStatus === 'delivered') progressPercent = 100;
        else if (order.orderStatus === 'cancelled') progressPercent = 0;

        // Estimated minutes remaining based on current stage
        let minutesLeft = 0;
        if (order.orderStatus === 'placed') minutesLeft = 45;
        else if (order.orderStatus === 'confirmed') minutesLeft = 35;
        else if (order.orderStatus === 'harvesting') minutesLeft = 25;
        else if (order.orderStatus === 'out_for_delivery') minutesLeft = 12;
        else if (order.orderStatus === 'delivered') minutesLeft = 0;

        const primaryFarmer = order.items[0]?.farmer;
        const originName = primaryFarmer?.farmName || primaryFarmer?.fullname || 'Harvest Orchard';
        const originCity = primaryFarmer?.location?.city || 'Local Farm Belt';

        const tracking = {
            orderId: order._id,
            invoiceNumber: order.invoiceNumber,
            currentStatus: order.orderStatus,
            progressPercent,
            estimatedMinutesRemaining: minutesLeft,
            rider: {
                name: order.trackingInfo?.riderName || 'Vikram Singh',
                phone: order.trackingInfo?.riderPhone || '+91 98765 43210',
                vehicle: order.trackingInfo?.riderVehicle || 'Fresh-Transit EV (DL 04 AB 8912)',
                photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
                rating: 4.95
            },
            origin: {
                name: originName,
                address: `${originCity}, Organic Zone`
            },
            destination: {
                recipient: order.shippingAddress.fullName,
                address: `${order.shippingAddress.street}, ${order.shippingAddress.city}`,
                phone: order.shippingAddress.phone
            },
            itemsCount: order.items.reduce((s, i) => s + i.quantity, 0),
            events,
            placedAt: order.createdAt,
            updatedAt: order.updatedAt
        };

        res.status(200).json({
            message: "Live tracking retrieved",
            tracking
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to retrieve tracking", error: error.message });
    }
}

// Update order status (Farmer)
async function updateOrderStatus(req, res) {
    try {
        const { id } = req.params;
        const { orderStatus } = req.body;

        const validStatuses = ['placed', 'confirmed', 'harvesting', 'out_for_delivery', 'delivered', 'cancelled'];
        if (!validStatuses.includes(orderStatus)) {
            return res.status(400).json({
                message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
            });
        }

        const order = await OrderModel.findById(id);
        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }

        // Check if farmer is part of this order
        const isFarmerInvolved = order.items.some(
            item => item.farmer.toString() === req.farmer._id.toString()
        );

        if (!isFarmerInvolved) {
            return res.status(403).json({ message: "Unauthorized. You are not a seller in this order." });
        }

        // If cancelling, restore stock
        if (orderStatus === 'cancelled' && order.orderStatus !== 'cancelled') {
            for (const item of order.items) {
                const produce = await VegetableModel.findById(item.vegetable);
                if (produce) {
                    produce.stock += item.quantity;
                    if (produce.status === 'out_of_stock' && produce.stock > 0) {
                        produce.status = 'available';
                    }
                    await produce.save();
                }
            }
        }

        order.orderStatus = orderStatus;
        if (!order.trackingInfo) {
            order.trackingInfo = {};
        }
        order.trackingInfo.currentStage = orderStatus;
        order.trackingInfo.events = getStageEvents(orderStatus, order.createdAt);

        if (orderStatus === 'delivered' && order.paymentMethod === 'COD') {
            order.paymentStatus = 'completed';
        }
        await order.save();

        res.status(200).json({
            message: `Order status updated to ${orderStatus}`,
            order
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to update order status", error: error.message });
    }
}

module.exports = {
    createOrder,
    getMyOrders,
    getFarmerOrders,
    getOrderById,
    getOrderInvoice,
    getOrderTracking,
    updateOrderStatus
};
