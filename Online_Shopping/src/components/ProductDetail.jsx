import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Navbar from './Navbar';
import { apiRequest } from '../api';
import { formatPrice, getDiscountedPrice } from '../utils/pricing';
import './ProductDetail.css';

const ProductDetail = ({ cartItems, setCartItems }) => {
    const { id } = useParams();
    const [productRequest, setProductRequest] = useState({ id: null, product: null, error: '' });
    const [reviewRequest, setReviewRequest] = useState({
        id: null,
        data: { items: [], averageRating: 0, reviewCount: 0 },
        error: ''
    });
    const [addedProductId, setAddedProductId] = useState(null);
    const [reviewRating, setReviewRating] = useState('5');
    const [reviewComment, setReviewComment] = useState('');
    const [reviewSubmitting, setReviewSubmitting] = useState(false);
    const [reviewError, setReviewError] = useState('');
    const [reviewNotice, setReviewNotice] = useState('');

    useEffect(() => {
        let active = true;
        apiRequest(`/products/${id}`)
            .then((result) => {
                if (active) setProductRequest({ id, product: result, error: '' });
            })
            .catch((requestError) => {
                if (active) setProductRequest({ id, product: null, error: requestError.message });
            });
        return () => { active = false; };
    }, [id]);

    useEffect(() => {
        let active = true;
        apiRequest(`/products/${id}/reviews`)
            .then((data) => {
                if (active) setReviewRequest({ id, data, error: '' });
            })
            .catch((requestError) => {
                if (active) {
                    setReviewRequest({
                        id,
                        data: { items: [], averageRating: 0, reviewCount: 0 },
                        error: requestError.message
                    });
                }
            });
        return () => { active = false; };
    }, [id]);

    const loading = productRequest.id !== id;
    const product = loading ? null : productRequest.product;
    const error = loading ? '' : productRequest.error;
    const reviewsLoading = reviewRequest.id !== id;
    const reviewData = reviewsLoading
        ? { items: [], averageRating: 0, reviewCount: 0 }
        : reviewRequest.data;
    const reviewsError = reviewsLoading ? '' : reviewRequest.error;

    const addToCart = () => {
        setCartItems((currentItems) => {
            const existing = currentItems.find((item) => item.id === product.id);
            if (existing) {
                return currentItems.map((item) =>
                    item.id === product.id
                        ? {
                            ...item,
                            originalPrice: product.price,
                            price: getDiscountedPrice(product),
                            discountPercent: product.discountPercent || 0,
                            quantity: Math.min(item.quantity + 1, product.stock)
                        }
                        : item
                );
            }
            return [...currentItems, {
                ...product,
                originalPrice: product.price,
                price: getDiscountedPrice(product),
                quantity: 1
            }];
        });
        setAddedProductId(product.id);
    };

    const submitReview = async (event) => {
        event.preventDefault();
        setReviewError('');
        setReviewNotice('');
        if (!reviewComment.trim()) {
            setReviewError('Write a comment before submitting your review.');
            return;
        }

        setReviewSubmitting(true);
        try {
            const result = await apiRequest(`/products/${id}/reviews`, {
                method: 'POST',
                body: { rating: Number(reviewRating), comment: reviewComment.trim() }
            });
            setReviewRequest((current) => ({
                id,
                error: '',
                data: {
                    items: [result.review, ...current.data.items],
                    averageRating: result.averageRating,
                    reviewCount: result.reviewCount
                }
            }));
            setReviewComment('');
            setReviewNotice('Thanks for sharing your review.');
        } catch (requestError) {
            setReviewError(requestError.message);
        } finally {
            setReviewSubmitting(false);
        }
    };

    const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);

    return (
        <div className="product-detail-page">
            <Navbar cartCount={cartCount} />
            <main className="product-detail-main">
                <Link className="product-detail-back" to="/shop">← Back to products</Link>
                {loading && <p role="status">Loading product...</p>}
                {!loading && error && (
                    <section className="product-detail-message" role="alert">
                        <h1>Product unavailable</h1>
                        <p>{error}</p>
                    </section>
                )}
                {!loading && product && (
                    <article className="product-detail">
                        <div className="product-detail-image-wrap">
                            <img className="product-detail-image" src={product.image} alt={product.name} />
                        </div>
                        <div className="product-detail-info">
                            <p className="product-detail-category">{product.category}</p>
                            <h1>{product.name}</h1>
                            <p className="product-detail-rating">
                                {reviewData.reviewCount > 0
                                    ? `⭐ ${reviewData.averageRating.toFixed(1)}/5 · ${reviewData.reviewCount} customer review${reviewData.reviewCount === 1 ? '' : 's'}`
                                    : `⭐ ${product.rating}/5 · No customer reviews yet`}
                            </p>
                            {product.discountPercent > 0 && <span className="product-detail-offer">{product.discountPercent}% off</span>}
                            <p className="product-detail-price">
                                {product.discountPercent > 0 && <span className="product-detail-original-price">{formatPrice(product.price)}</span>}
                                {formatPrice(getDiscountedPrice(product))}
                            </p>
                            <p className="product-detail-stock">
                                {product.stock > 0 ? `${product.stock} in stock` : 'Currently out of stock'}
                            </p>
                            <section className="product-detail-description">
                                <h2>About this product</h2>
                                <p>{product.description || 'Product details will be added soon.'}</p>
                            </section>
                            <button
                                className="product-detail-add"
                                type="button"
                                disabled={product.stock < 1}
                                onClick={addToCart}
                            >
                                {addedProductId === product.id ? 'Added to cart ✓' : 'Add to cart'}
                            </button>
                        </div>
                    </article>
                )}
                {!loading && product && (
                    <section className="product-reviews" aria-labelledby="product-reviews-title">
                        <div className="product-reviews-heading">
                            <div>
                                <span className="product-reviews-eyebrow">CUSTOMER FEEDBACK</span>
                                <h2 id="product-reviews-title">Ratings &amp; reviews</h2>
                            </div>
                            <div className="product-reviews-summary">
                                <strong>{reviewData.reviewCount ? `★ ${reviewData.averageRating.toFixed(1)}/5` : 'No ratings yet'}</strong>
                                <span>{reviewData.reviewCount} review{reviewData.reviewCount === 1 ? '' : 's'}</span>
                            </div>
                        </div>

                        <form className="product-review-form" onSubmit={submitReview}>
                            <h3>Share your experience</h3>
                            <label htmlFor="review-rating">Your rating</label>
                            <select
                                id="review-rating"
                                value={reviewRating}
                                onChange={(event) => setReviewRating(event.target.value)}
                            >
                                <option value="5">5 stars — Excellent</option>
                                <option value="4">4 stars — Very good</option>
                                <option value="3">3 stars — Good</option>
                                <option value="2">2 stars — Fair</option>
                                <option value="1">1 star — Poor</option>
                            </select>
                            <label htmlFor="review-comment">Your comment</label>
                            <textarea
                                id="review-comment"
                                value={reviewComment}
                                onChange={(event) => setReviewComment(event.target.value)}
                                placeholder="What did you think about this product?"
                                maxLength={1000}
                                rows={4}
                                required
                            />
                            {reviewError && <p className="product-review-error" role="alert">{reviewError}</p>}
                            {reviewsError && <p className="product-review-error" role="alert">Could not load reviews: {reviewsError}</p>}
                            {reviewNotice && <p className="product-review-notice" role="status">{reviewNotice}</p>}
                            <button type="submit" disabled={reviewSubmitting}>
                                {reviewSubmitting ? 'Submitting…' : 'Post review'}
                            </button>
                        </form>

                        <div className="product-review-list" aria-live="polite">
                            {reviewsLoading && <p role="status">Loading reviews...</p>}
                            {!reviewsLoading && reviewData.items.length === 0 && !reviewsError && (
                                <p className="product-review-empty">No customer reviews yet. Be the first to share your thoughts.</p>
                            )}
                            {reviewData.items.map((review) => (
                                <article className="product-review" key={review.id}>
                                    <div className="product-review-meta">
                                        <strong>{review.userName}</strong>
                                        <span>★ {review.rating}/5</span>
                                        <time dateTime={review.createdAt}>
                                            {new Date(review.createdAt).toLocaleDateString()}
                                        </time>
                                    </div>
                                    <p>{review.comment}</p>
                                </article>
                            ))}
                        </div>
                    </section>
                )}
            </main>
        </div>
    );
};

export default ProductDetail;
