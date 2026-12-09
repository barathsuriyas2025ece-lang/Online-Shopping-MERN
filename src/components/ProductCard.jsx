
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatPrice, getDiscountedPrice } from '../utils/pricing';
import './ProductCard.css';

const ProductCard = (props) => {
    const {
        id,
        image,
        name,
        description,
        price,
        rating,
        reviewCount = 0,
        discountPercent: rawDiscountPercent = 0,
        stock = 0,
        onAddToCart
    } = props;
    const discountPercent = Number(rawDiscountPercent) || 0;
    const [added, setAdded] = useState(false);

    return (
        <article className="product-card">
            <Link className="product-card-content" to={`/products/${id}`}>
                <img src={image} alt={name} />
                <h3>{name}</h3>
                <p className="product-card-description">{description || 'View product details.'}</p>
                <p className="rating">
                    ⭐ {rating}/5{reviewCount > 0 && ` · ${reviewCount} review${reviewCount === 1 ? '' : 's'}`}
                </p>
                <h2 className="product-card-price">
                    {discountPercent > 0 && <span className="product-card-original-price">{formatPrice(price)}</span>}
                    {formatPrice(getDiscountedPrice({ price, discountPercent }))}
                    {discountPercent > 0 && <span className="product-card-discount">{discountPercent}% off</span>}
                </h2>
                <p className="product-stock">{stock > 0 ? `${stock} in stock` : 'Out of stock'}</p>
            </Link>
            <button className="add-cart" disabled={stock < 1} onClick={() => {
                onAddToCart();
                setAdded(true);
            }}>
                {added ? 'Added ✓' : 'Add to Cart'}
            </button>
        </article>
    );
};

export default ProductCard;
