const mongoose = require('mongoose');
const Product = require('../modules/product');
const Review = require('../modules/review');

const getReviewSummary = async (productId) => {
    const [summary] = await Review.aggregate([
        { $match: { product: new mongoose.Types.ObjectId(productId) } },
        {
            $group: {
                _id: null,
                averageRating: { $avg: '$rating' },
                reviewCount: { $sum: 1 }
            }
        }
    ]);

    return {
        averageRating: summary ? Number(summary.averageRating.toFixed(1)) : 0,
        reviewCount: summary?.reviewCount || 0
    };
};

const validateProductId = (id, res) => {
    if (mongoose.isValidObjectId(id)) return true;
    res.status(400).json({ message: 'Invalid product ID' });
    return false;
};

exports.getProductReviews = async (req, res) => {
    if (!validateProductId(req.params.id, res)) return;
    if (!await Product.exists({ _id: req.params.id })) {
        return res.status(404).json({ message: 'Product not found' });
    }

    const [items, summary] = await Promise.all([
        Review.find({ product: req.params.id }).sort({ createdAt: -1 }).limit(100),
        getReviewSummary(req.params.id)
    ]);

    res.status(200).json({ items, ...summary });
};

exports.createProductReview = async (req, res) => {
    if (!validateProductId(req.params.id, res)) return;
    if (req.user.role !== 'customer') {
        return res.status(403).json({ message: 'Only customer accounts can submit reviews' });
    }

    const rating = Number(req.body?.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        return res.status(400).json({ message: 'Rating must be a whole number from 1 to 5' });
    }

    const comment = typeof req.body?.comment === 'string' ? req.body.comment.trim() : '';
    if (!comment || comment.length > 1000) {
        return res.status(400).json({ message: 'Comment must be between 1 and 1000 characters' });
    }

    if (!await Product.exists({ _id: req.params.id })) {
        return res.status(404).json({ message: 'Product not found' });
    }

    const review = await Review.create({
        product: req.params.id,
        user: req.user._id,
        userName: req.user.name,
        rating,
        comment
    });
    const summary = await getReviewSummary(req.params.id);
    res.status(201).json({ review, ...summary });
};
