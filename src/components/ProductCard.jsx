
import { useState } from 'react';
import './ProductCard.css';

const ProductCard = ({ image, name, price, rating, onAddToCart }) => {
    const [added, setAdded] = useState(false);

    return (

        <div className="product-card">

            <img src={image} alt={name} />

            <h3>{name}</h3>

            <p className="rating">
                ⭐ {rating}/5
            </p>

            <h2>₹{price}</h2>

            <button className="add-cart" onClick={() => {
                onAddToCart();
                setAdded(true);
            }}>
                {added ? 'Added ✓' : 'Add to Cart'}
            </button>

        </div>

    );
};

export default ProductCard;
