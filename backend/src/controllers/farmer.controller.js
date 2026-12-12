const farmerModel = require('../models/farmer.model');
const vegetableModel = require('../models/vegetable.model');

// List farmers with their location and active listings count (Public)
async function getFarmers(req, res) {
    try {
        const { search, city, state } = req.query;
        const filter = {};

        if (search) {
            filter.$or = [
                { fullname: { $regex: search, $options: 'i' } },
                { farmName: { $regex: search, $options: 'i' } },
                { 'location.city': { $regex: search, $options: 'i' } },
                { 'location.state': { $regex: search, $options: 'i' } }
            ];
        }

        if (city) filter['location.city'] = { $regex: city, $options: 'i' };
        if (state) filter['location.state'] = { $regex: state, $options: 'i' };

        const farmers = await farmerModel.find(filter)
            .select('-password')
            .sort({ createdAt: -1 });

        // Augment each farmer with active produce count
        const farmersWithStats = await Promise.all(
            farmers.map(async (farmer) => {
                const produceCount = await vegetableModel.countDocuments({
                    farmer: farmer._id,
                    status: 'available'
                });
                return {
                    ...farmer.toObject(),
                    activeProduceCount: produceCount
                };
            })
        );

        res.status(200).json({
            message: "Farmers retrieved successfully",
            count: farmersWithStats.length,
            farmers: farmersWithStats
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to retrieve farmers", error: error.message });
    }
}

// Get single farmer profile with their available produce
async function getFarmerById(req, res) {
    try {
        const { id } = req.params;
        const farmer = await farmerModel.findById(id).select('-password');

        if (!farmer) {
            return res.status(404).json({ message: "Farmer not found" });
        }

        const produce = await vegetableModel.find({
            farmer: farmer._id,
            status: 'available'
        }).sort({ createdAt: -1 });

        res.status(200).json({
            message: "Farmer profile retrieved successfully",
            farmer,
            produce
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to retrieve farmer profile", error: error.message });
    }
}

module.exports = {
    getFarmers,
    getFarmerById
};
