
import React from 'react';
import './Welcome.css';
import { useNavigate } from 'react-router-dom';


const Welcome = () => {

    const navigation = useNavigate();

    return (
        <div className="welcome">

            <nav className="navbar">
                <h2 className="logo"></h2>

                <div className="navlinks">
                    <a href="/">Home</a>
                    <a href="#categories">Categories</a>
                    <a href="#products">Products</a>
                    <button className = 'signin' onClick={()=>navigation('/signin')}>Sign In</button>
                    <button className='login' onClick={()=>navigation('/login')}>Login</button>
                </div>
            </nav>

            <section className="hero">
                <div className="hero-content">
                    <h1>Welcome to Online Shopping!</h1>
                    <h2>Your Shopping, Your Style.</h2>

                    <p>
                        Discover amazing products, explore new
                        collections and enjoy the best shopping
                        experience at affordable prices.
                    </p>

                    <button className="shop-btn">
                        Shop Now →
                    </button>
                </div>

                <div className="hero-image">
                    🛍️
                </div>
            </section>

            <section id="categories" className="categories">
                <h1>Explore Categories</h1>

                <div className="category-container">
                    <div className="category">
                        👕
                        <h3>Fashion</h3>
                    </div>

                    <div className="category">
                        📱
                        <h3>Electronics</h3>
                    </div>

                    <div className="category">
                        ⌚
                        <h3>Accessories</h3>
                    </div>

                    <div className="category">
                        👟
                        <h3>Footwear</h3>
                    </div>
                </div>
            </section>

            <section id="products" className="products">
                <h1>Why Shop With Us?</h1>

                <div className="product-container">

                    <div className="product-card">
                        <h2>🚚</h2>
                        <h3>Fast Delivery</h3>
                        <p>Get your products delivered quickly.</p>
                    </div>

                    <div className="product-card">
                        <h2>💎</h2>
                        <h3>Best Quality</h3>
                        <p>Enjoy premium quality products.</p>
                    </div>

                    <div className="product-card">
                        <h2>💰</h2>
                        <h3>Best Prices</h3>
                        <p>Shop more and save more.</p>
                    </div>

                </div>
            </section>

            <footer className="footer">
                <h2>Online Shopping</h2>
                <p>Happy Shopping!</p>
            </footer>

        </div>
    );
};

export default Welcome;
