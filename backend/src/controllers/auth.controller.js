const userModel = require('../models/user.model');
const farmerModel = require('../models/farmer.model');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const COOKIE_OPTIONS = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
};

function generateToken(id, role) {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

// ---------------- USER AUTH ----------------

async function registerUser(req, res) {
    try {
        const { fullname, email, password, phone, address } = req.body;

        if (!fullname || !email || !password) {
            return res.status(400).json({ message: "Fullname, email, and password are required" });
        }

        const isUserAlreadyExist = await userModel.findOne({ email: email.toLowerCase() });
        if (isUserAlreadyExist) {
            return res.status(400).json({ message: "An account with this email already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await userModel.create({
            fullname,
            email: email.toLowerCase(),
            password: hashedPassword,
            phone: phone || '',
            address: address || {}
        });

        const token = generateToken(user._id, 'user');
        res.cookie("token", token, COOKIE_OPTIONS);

        return res.status(201).json({
            message: "User registered successfully",
            token,
            role: "user",
            user: {
                _id: user._id,
                fullname: user.fullname,
                email: user.email,
                phone: user.phone,
                address: user.address,
                role: "user"
            }
        });
    } catch (error) {
        return res.status(500).json({ message: "Registration failed", error: error.message });
    }
}

async function loginUser(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required" });
        }

        const user = await userModel.findOne({ email: email.toLowerCase() });
        if (!user) {
            return res.status(400).json({ message: "Invalid email or password" });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(400).json({ message: "Invalid email or password" });
        }

        if (user.isBanned) {
            return res.status(403).json({
                message: `Your account has been suspended: ${user.banReason || 'Contact support for assistance'}`
            });
        }

        const token = generateToken(user._id, 'user');
        res.cookie("token", token, COOKIE_OPTIONS);

        return res.status(200).json({
            message: "User logged in successfully",
            token,
            role: user.role || "user",
            user: {
                _id: user._id,
                fullname: user.fullname,
                email: user.email,
                phone: user.phone,
                address: user.address,
                role: user.role || "user"
            }
        });
    } catch (error) {
        return res.status(500).json({ message: "Login failed", error: error.message });
    }
}

function logoutUser(req, res) {
    res.clearCookie("token", COOKIE_OPTIONS);
    return res.status(200).json({ message: "Logged out successfully" });
}

// ---------------- FARMER AUTH ----------------

async function registerFarmer(req, res) {
    try {
        const { fullname, email, password, farmName, phone, location, bio } = req.body;

        if (!fullname || !email || !password) {
            return res.status(400).json({ message: "Fullname, email, and password are required" });
        }

        const isFarmerAlreadyExist = await farmerModel.findOne({ email: email.toLowerCase() });
        if (isFarmerAlreadyExist) {
            return res.status(400).json({ message: "A farmer account with this email already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const farmer = await farmerModel.create({
            fullname,
            email: email.toLowerCase(),
            password: hashedPassword,
            farmName: farmName || `${fullname}'s Farm`,
            phone: phone || '',
            location: location || {},
            bio: bio || ''
        });

        const token = generateToken(farmer._id, 'farmer');
        res.cookie("token", token, COOKIE_OPTIONS);

        return res.status(201).json({
            message: "Farmer registered successfully",
            token,
            role: "farmer",
            farmer: {
                _id: farmer._id,
                fullname: farmer.fullname,
                email: farmer.email,
                farmName: farmer.farmName,
                phone: farmer.phone,
                location: farmer.location,
                bio: farmer.bio,
                role: "farmer"
            }
        });
    } catch (error) {
        return res.status(500).json({ message: "Farmer registration failed", error: error.message });
    }
}

async function loginFarmer(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required" });
        }

        const farmer = await farmerModel.findOne({ email: email.toLowerCase() });
        if (!farmer) {
            return res.status(400).json({ message: "Invalid email or password" });
        }

        const isPasswordValid = await bcrypt.compare(password, farmer.password);
        if (!isPasswordValid) {
            return res.status(400).json({ message: "Invalid email or password" });
        }

        const token = generateToken(farmer._id, 'farmer');
        res.cookie("token", token, COOKIE_OPTIONS);

        return res.status(200).json({
            message: "Farmer logged in successfully",
            token,
            role: "farmer",
            farmer: {
                _id: farmer._id,
                fullname: farmer.fullname,
                email: farmer.email,
                farmName: farmer.farmName,
                phone: farmer.phone,
                location: farmer.location,
                bio: farmer.bio,
                role: "farmer"
            }
        });
    } catch (error) {
        return res.status(500).json({ message: "Login failed", error: error.message });
    }
}

function logoutFarmer(req, res) {
    res.clearCookie("token", COOKIE_OPTIONS);
    return res.status(200).json({ message: "Logged out successfully" });
}

// ---------------- CURRENT SESSION / PROFILE ----------------

async function getMe(req, res) {
    try {
        if (req.userRole === 'farmer' && req.farmer) {
            return res.status(200).json({
                role: 'farmer',
                account: req.farmer
            });
        }
        if (req.userRole === 'user' && req.user) {
            return res.status(200).json({
                role: req.user.role || 'user',
                account: req.user
            });
        }
        return res.status(401).json({ message: "Not authenticated" });
    } catch (error) {
        return res.status(500).json({ message: "Failed to retrieve profile", error: error.message });
    }
}

async function updateProfile(req, res) {
    try {
        const updates = req.body;
        delete updates.password; // Do not allow password update via profile endpoint
        delete updates.email;    // Maintain email integrity

        if (req.userRole === 'farmer') {
            const updated = await farmerModel.findByIdAndUpdate(
                req.farmer._id,
                { $set: updates },
                { new: true, runValidators: true }
            ).select('-password');

            return res.status(200).json({
                message: "Profile updated successfully",
                role: "farmer",
                account: updated
            });
        } else if (req.userRole === 'user') {
            const updated = await userModel.findByIdAndUpdate(
                req.user._id,
                { $set: updates },
                { new: true, runValidators: true }
            ).select('-password');

            return res.status(200).json({
                message: "Profile updated successfully",
                role: "user",
                account: updated
            });
        }

        return res.status(400).json({ message: "Invalid role for profile update" });
    } catch (error) {
        return res.status(500).json({ message: "Failed to update profile", error: error.message });
    }
}

module.exports = {
    registerUser,
    loginUser,
    logoutUser,
    registerFarmer,
    loginFarmer,
    logoutFarmer,
    getMe,
    updateProfile
};