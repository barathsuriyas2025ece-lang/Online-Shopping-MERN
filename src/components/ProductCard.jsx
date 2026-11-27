
import React from 'react';
import './ProductCard.css';

const ProductCard = ({ image, name, price, rating }) => {

    return (

        <div className="product-card">

            <img src={image} alt={name} />

            <h3>{name}</h3>

            <p className="rating">
                ⭐ {rating}/5
            </p>

            <h2>₹{price}</h2>

            <button className="add-cart">
                Add to Cart
            </button>

        </div>

    );
};

export default ProductCard;
