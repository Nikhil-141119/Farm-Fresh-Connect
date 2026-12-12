require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/db/db');

const PORT = process.env.PORT || 3000;

// Connect to MongoDB Database
connectDB();

const server = app.listen(PORT, () => {
    console.log(` Farm-Fresh-Connect Backend Server Started`);
    console.log(` Listening on http://localhost:${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
    console.error('Unhandled Promise Rejection:', err);
});