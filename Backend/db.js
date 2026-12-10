const mongoose = require('mongoose');

const connectDB = async () => {
    if (!process.env.MONGO_URL) {
        throw new Error('MONGO_URL is not defined');
    }

    await mongoose.connect(process.env.MONGO_URL);
    console.log(`MongoDB connected successfully (${mongoose.connection.name})`);
};

module.exports = connectDB;