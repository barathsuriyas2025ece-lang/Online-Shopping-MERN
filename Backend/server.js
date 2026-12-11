require('dotenv').config();

const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const cors = require('cors');
const connectDB = require('./db');
const seedProducts = require('./seedProducts');
const workRouter = require('./routes/workRoute');
const productRouter = require('./routes/productRoute');
const orderRouter = require('./routes/orderRoute');
const authRouter = require('./routes/authRoute');

const app = express();
const port = process.env.PORT || 3001;

app.disable('x-powered-by');
app.use(helmet());
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .concat('https://online-shopping-mern-beta.vercel.app');
app.use(cors({
    origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
        callback(Object.assign(new Error('Origin is not allowed by CORS'), { status: 403 }));
    }
}));
app.use(express.json({ limit: '32kb' }));
app.use('/api/auth', rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { message: 'Too many authentication attempts. Try again later.' }
}));
app.get('/health', (_req, res) => {
    const connected = mongoose.connection.readyState === 1;
    res.status(connected ? 200 : 503).json({
        status: connected ? 'ok' : 'unavailable',
        database: connected ? 'connected' : 'disconnected'
    });
});
app.use('/work', workRouter);
app.use('/api/auth', authRouter);
app.use('/api/products', productRouter);
app.use('/api/orders', orderRouter);
app.use((_req, res) => {
    res.status(404).json({ message: 'API route not found' });
});
app.use((error, _req, res, next) => {
    if (res.headersSent) return next(error);

    console.error('API request failed:', error);
    const status = error.status >= 400 && error.status < 500
        ? error.status
        : error.name === 'ValidationError' || error.name === 'CastError'
            ? 400
            : 500;
    res.status(status).json({
        message: status === 500 ? 'Internal server error' : error.message
    });
});

const startServer = async () => {
    try {
        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET is not defined');
        }
        await connectDB();
        await seedProducts();
        app.listen(port, () => {
            console.log(`Server is running at http://localhost:${port}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error.message);
        process.exit(1);
    }
};

if (require.main === module) {
    startServer();
}

const shutdown = async (signal) => {
    console.log(`${signal} received. Closing server and database.`);
    await mongoose.disconnect();
    process.exit(0);
};

process.once('SIGINT', () => shutdown('SIGINT'));
process.once('SIGTERM', () => shutdown('SIGTERM'));

module.exports = app;