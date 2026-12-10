require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./db');

const migrateStock = async () => {
    await connectDB();
    const result = await mongoose.connection.collection('products').updateMany(
        { $or: [{ stock: { $exists: false } }, { stock: { $lte: 0 } }] },
        { $set: { stock: 25 } }
    );
    console.log(`Restocked ${result.modifiedCount} existing products`);
};

migrateStock()
    .then(() => mongoose.disconnect())
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error.message);
        process.exit(1);
    });
