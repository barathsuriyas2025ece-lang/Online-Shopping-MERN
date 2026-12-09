
import './Welcome.css';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/authContext';
import RotatingPageBanner from './RotatingPageBanner';


const Welcome = () => {

    
    const navigation = useNavigate();
    const { isAuthenticated } = useAuth();
    const shop = (category = '') => {
        navigation(category ? `/shop?category=${category}` : '/shop');
    };

    return (
        <div className="welcome">

            <nav className="navbar">
                <button className="logo" type="button" onClick={() => navigation('/welcome')}>
                    <span>O</span> Online Shopping
                </button>

                <div className="navlinks">
                    <a href="/welcome">Home</a>
                    <a href="#categories">Categories</a>
                    <a href="#products">Products</a>
                    {!isAuthenticated ? (
                        <>
                            <button className="signin" onClick={() => navigation('/')}>Sign In</button>
                            <button className="login" onClick={() => navigation('/login')}>Login</button>
                        </>
                    ) : (
                        <>
                            <button className="signin" onClick={() => navigation('/orders')}>My Orders</button>
                            <button className="login" onClick={() => navigation('/account')}>Account</button>
                        </>
                    )}
                </div>
            </nav>

            <RotatingPageBanner page="welcome" />

            <section className="hero">
                <div className="hero-content">
                    <p className="hero-eyebrow">Curated essentials · Trusted quality</p>
                    <h1>Welcome to Online Shopping!</h1>
                    <h2>Your Shopping, Your Style.</h2>

                    <p>
                        Discover amazing products, explore new
                        collections and enjoy the best shopping
                        experience at affordable prices.
                    </p>

                    <button className="shop-btn" onClick={() => shop()}>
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
                    <button className="category" onClick={() => shop('Fashion')} type="button">
                        👕
                        <h3>Fashion</h3>
                    </button>

                    <button className="category" onClick={() => shop('Electronics')} type="button">
                        📱
                        <h3>Electronics</h3>
                    </button>

                    <button className="category" onClick={() => shop('Accessories')} type="button">
                        ⌚
                        <h3>Accessories</h3>
                    </button>

                    <button className="category" onClick={() => shop('Footwear')} type="button">
                        👟
                        <h3>Footwear</h3>
                    </button>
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
