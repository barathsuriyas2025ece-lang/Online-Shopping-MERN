const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    idempotencyKey: {
        type: String,
        trim: true,
        index: true,
        sparse: true,
        unique: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    customer: {
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, trim: true, lowercase: true },
        phone: { type: String, required: true, trim: true }
    },
    address: {
        street: { type: String, required: true, trim: true },
        city: { type: String, required: true, trim: true },
        pincode: { type: String, required: true, match: /^[0-9]{6}$/ }
    },
    items: [{
        _id: false,
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        name: { type: String, required: true },
        category: { type: String, trim: true },
        discountPercent: { type: Number, min: 0, max: 90, default: 0 },
        price: { type: Number, required: true, min: 0 },
        quantity: { type: Number, required: true, min: 1 }
    }],
    paymentMethod: {
        type: String,
        enum: ['cod', 'upi'],
        required: true
    },
    upiId: {
        type: String,
        trim: true
    },
    subtotal: { type: Number, required: true, min: 0 },
    status: {
        type: String,
        enum: ['placed', 'confirmed', 'shipped', 'delivered', 'cancelled'],
        default: 'placed'
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'paid', 'failed', 'refunded'],
        default: 'pending'
    },
    delivery: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 }
}, {
    timestamps: true,
    toJSON: {
        transform(_document, result) {
            result.id = result._id.toString();
            delete result._id;
            delete result.__v;
            return result;
        }
    }
});
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Order', orderSchema);
