const mongoose = require('mongoose');
const Product = require('../modules/product');
const Review = require('../modules/review');

const addReviewSummaries = async (products) => {
    if (products.length === 0) return [];

    const summaries = await Review.aggregate([
        { $match: { product: { $in: products.map((product) => product._id) } } },
        {
            $group: {
                _id: '$product',
                averageRating: { $avg: '$rating' },
                reviewCount: { $sum: 1 }
            }
        }
    ]);
    const summariesByProduct = new Map(
        summaries.map((summary) => [summary._id.toString(), summary])
    );

    return products.map((product) => {
        const result = product.toJSON();
        const summary = summariesByProduct.get(result.id);
        return {
            ...result,
            rating: summary ? Number(summary.averageRating.toFixed(1)) : result.rating,
            reviewCount: summary?.reviewCount || 0
        };
    });
};

const normalizeOffer = (body, isCreate = false) => {
    const hasOffer = Object.hasOwn(body, 'offer');
    const hasDiscount = Object.hasOwn(body, 'discountPercent');
    if (!isCreate && !hasOffer && !hasDiscount) return { updates: body };

    const discountPercent = Number(body.discountPercent || 0);
    if (!Number.isInteger(discountPercent) || discountPercent < 0 || discountPercent > 90) {
        return { error: 'Discount must be a whole number between 0 and 90' };
    }
    if (body.offer === true && (!hasDiscount || discountPercent === 0)) {
        return { error: 'Enter a discount percentage for offer products' };
    }
    if (body.offer !== true && discountPercent > 0) {
        return { error: 'Turn on the offer to apply a discount' };
    }
    return { updates: { ...body, discountPercent } };
};

exports.getProducts = async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.offer === 'true') filter.offer = true;
    if (req.query.offer === 'false') filter.offer = false;
    if (req.query.search) filter.name = { $regex: req.query.search.trim(), $options: 'i' };

    const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 100, 1), 100);
    const [products, total] = await Promise.all([
        Product.find(filter).sort({ name: 1 }).skip((page - 1) * limit).limit(limit),
        Product.countDocuments(filter)
    ]);
    const items = await addReviewSummaries(products);
    if (req.query.page || req.query.limit) {
        return res.status(200).json({
            items,
            page,
            limit,
            total,
            pages: Math.ceil(total / limit)
        });
    }
    res.status(200).json(items);
};

exports.getProductById = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: 'Invalid product ID' });
    }

    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    const [productWithRating] = await addReviewSummaries([product]);
    res.status(200).json(productWithRating);
};

exports.createProduct = async (req, res) => {
    const normalized = normalizeOffer(req.body, true);
    if (normalized.error) return res.status(400).json({ message: normalized.error });
    const product = await Product.create(normalized.updates);
    res.status(201).json(product);
};

exports.updateProduct = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: 'Invalid product ID' });
    }

    const normalized = normalizeOffer(req.body);
    if (normalized.error) return res.status(400).json({ message: normalized.error });
    const product = await Product.findByIdAndUpdate(req.params.id, normalized.updates, {
        new: true,
        runValidators: true
    });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.status(200).json(product);
};

exports.deleteProduct = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: 'Invalid product ID' });
    }

    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    await Review.deleteMany({ product: product._id });
    res.status(200).json({ message: 'Product deleted successfully' });
};
