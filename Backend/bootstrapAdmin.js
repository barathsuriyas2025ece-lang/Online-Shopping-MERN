require('dotenv').config();
const bcrypt = require('bcryptjs');
const connectDB = require('./db');
const User = require('./modules/user');

const bootstrapAdmin = async () => {
    const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = process.env;
    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
        throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD are required');
    }
    if (ADMIN_PASSWORD.length < 12) {
        throw new Error('ADMIN_PASSWORD must be at least 12 characters');
    }

    await connectDB();
    const email = ADMIN_EMAIL.trim().toLowerCase();
    let admin = await User.findOne({ email }).select('+passwordHash');
    if (!admin) {
        admin = await User.create({
            name: ADMIN_NAME || 'Administrator',
            age: 30,
            address: 'Administrator',
            mobile: '0000000000',
            email,
            passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 12),
            role: 'admin'
        });
        console.log(`Created admin account: ${email}`);
    } else {
        admin.role = 'admin';
        await admin.save();
        console.log(`Admin role ensured for: ${email}`);
    }
};

bootstrapAdmin()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error.message);
        process.exit(1);
    });
