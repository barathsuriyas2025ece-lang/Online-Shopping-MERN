const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        trim: true,
        default: ''
    },
    category: {
        type: String,
        required: true,
        trim: true
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    rating: {
        type: Number,
        required: true,
        min: 0,
        max: 5
    },
    image: {
        type: String,
        required: true,
        trim: true
    },
    offer: {
        type: Boolean,
        default: false
    },
    discountPercent: {
        type: Number,
        min: 0,
        max: 90,
        default: 0
    },
    stock: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    }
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
productSchema.index({ category: 1, offer: 1, name: 1 });

module.exports = mongoose.model('Product', productSchema);
