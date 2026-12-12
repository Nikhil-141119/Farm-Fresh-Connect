#!/usr/bin/env node
/**
 * Admin Seeder — creates the first admin account in MongoDB
 * Run from the /backend directory: node src/seed-admin.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const UserModel = require('./models/user.model');

const ADMIN_EMAIL = 'admin@farmfresh.local';
const ADMIN_PASSWORD = 'Admin@FFC2024';
const ADMIN_NAME = 'FFC Admin';

async function seedAdmin() {
    console.log('🌱 Farm-Fresh-Connect — Admin Seeder');
    console.log('─────────────────────────────────────');

    if (!process.env.MONGODB_URI) {
        console.error('❌ MONGODB_URI not found in .env file');
        process.exit(1);
    }

    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Check if admin already exists
        const existing = await UserModel.findOne({ email: ADMIN_EMAIL });
        if (existing) {
            if (existing.role === 'admin') {
                console.log('ℹ️  Admin account already exists:', ADMIN_EMAIL);
                console.log('   Password is unchanged.');
            } else {
                // Promote existing user to admin
                existing.role = 'admin';
                await existing.save();
                console.log('✅ Existing user promoted to admin:', ADMIN_EMAIL);
            }
        } else {
            const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);
            const admin = await UserModel.create({
                fullname: ADMIN_NAME,
                email: ADMIN_EMAIL,
                password: hashedPassword,
                role: 'admin'
            });
            console.log('✅ Admin account created successfully!');
            console.log('   ID     :', admin._id.toString());
            console.log('   Name   :', ADMIN_NAME);
            console.log('   Email  :', ADMIN_EMAIL);
            console.log('   Password:', ADMIN_PASSWORD);
        }

        console.log('─────────────────────────────────────');
        console.log('🔐 Login at: http://localhost:5173/admin');
        console.log('   Use the email/password above.');
    } catch (err) {
        console.error('❌ Seeder failed:', err.message);
    } finally {
        await mongoose.connection.close();
        console.log('📡 MongoDB connection closed.');
        process.exit(0);
    }
}

seedAdmin();

