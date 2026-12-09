const express = require('express');
const {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct
} = require('../controllers/productController');
const { getProductReviews, createProductReview } = require('../controllers/reviewController');
const { authenticate, authorizeAdmin } = require('../middleware/auth');

const productRouter = express.Router();

productRouter.get('/', getProducts);
productRouter.get('/:id/reviews', getProductReviews);
productRouter.post('/:id/reviews', authenticate, createProductReview);
productRouter.get('/:id', getProductById);
productRouter.post('/', authenticate, authorizeAdmin, createProduct);
productRouter.put('/:id', authenticate, authorizeAdmin, updateProduct);
productRouter.delete('/:id', authenticate, authorizeAdmin, deleteProduct);

module.exports = productRouter;
