
import './Welcome.css';
import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/authContext';
import RotatingPageBanner from './RotatingPageBanner';

const categories = [
    { name: 'Fashion', icon: '✳', note: 'Everyday essentials', tone: 'fashion' },
    { name: 'Electronics', icon: '⌁', note: 'Smart picks, made simple', tone: 'electronics' },
    { name: 'Accessories', icon: '◉', note: 'The finishing touches', tone: 'accessories' },
    { name: 'Footwear', icon: '↗', note: 'Find your next step', tone: 'footwear' }
];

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
                    <span className="logo-mark">O</span>
                    <span className="logo-name">Online<span>Shopping</span></span>
                </button>

                <div className="navlinks">
                    <Link to="/welcome">Home</Link>
                    <a href="#categories">Categories</a>
                    <a href="#benefits">Why us</a>
                    {!isAuthenticated ? (
                        <>
                            <button className="signin" onClick={() => navigation('/')}>Sign in</button>
                            <button className="login" onClick={() => navigation('/login')}>Log in</button>
                        </>
                    ) : (
                        <button className="login" onClick={() => navigation('/account')}>My account</button>
                    )}
                </div>
            </nav>

            <RotatingPageBanner page="welcome" />

            <section className="hero">
                <div className="hero-content">
                    <p className="hero-eyebrow"><span aria-hidden="true">✦</span> THE GOOD FINDS EDIT</p>
                    <h1>Little things.<br /><span>Big</span> style.</h1>
                    <p className="hero-description">
                        Discover everyday favourites across fashion, tech and more.
                        Thoughtfully picked, easy to love, and just a click away.
                    </p>
                    <div className="hero-actions">
                        <button className="shop-btn" onClick={() => shop()}>
                            Explore the collection <span aria-hidden="true">↗</span>
                        </button>
                        <a className="hero-text-link" href="#categories">Browse categories <span aria-hidden="true">↓</span></a>
                    </div>
                    <div className="hero-proof">
                        <div className="proof-avatars" aria-hidden="true"><span>J</span><span>M</span><span>A</span></div>
                        <p><strong>Loved by everyday explorers</strong><br />Find something that feels like you.</p>
                    </div>
                </div>

                <div className="hero-visual">
                    <div className="hero-image">
                        <img
                            src="https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1100&q=85"
                            alt="A timeless denim jacket from the latest collection"
                        />
                    </div>
                    <div className="hero-sticker" aria-hidden="true"><span>GOOD<br />FINDS</span><b>✳</b></div>
                    <div className="hero-note">
                        <span className="hero-note-icon" aria-hidden="true">✦</span>
                        <span><strong>Made for your everyday</strong><small>New favourites are waiting</small></span>
                    </div>
                </div>
            </section>

            <section id="categories" className="categories">
                <div className="section-heading">
                    <div>
                        <p className="section-kicker">A LITTLE BIT OF EVERYTHING</p>
                        <h2>Find your kind of good.</h2>
                    </div>
                    <button className="section-link" onClick={() => shop()}>Shop all <span aria-hidden="true">↗</span></button>
                </div>
                <div className="category-container">
                    {categories.map((category, index) => (
                        <button
                            className={`category category-${category.tone}`}
                            key={category.name}
                            onClick={() => shop(category.name)}
                            type="button"
                            style={{ '--category-index': index }}
                        >
                            <span className="category-icon" aria-hidden="true">{category.icon}</span>
                            <span className="category-copy">
                                <strong>{category.name}</strong>
                                <small>{category.note}</small>
                            </span>
                            <span className="category-arrow" aria-hidden="true">↗</span>
                        </button>
                    ))}
                </div>
            </section>

            <section id="benefits" className="products">
                <div className="benefit-intro">
                    <p className="section-kicker">THE ONLINE SHOP DIFFERENCE</p>
                    <h2>Good shopping<br />should feel <em>easy.</em></h2>
                    <p>From the first click to the doorstep, we keep the little details feeling just right.</p>
                </div>
                <div className="product-container">
                    <div className="product-card">
                        <span className="benefit-icon" aria-hidden="true">↗</span>
                        <span className="benefit-number">01</span>
                        <h3>On its way</h3>
                        <p>Quick, reliable delivery to bring your new favourite home.</p>
                    </div>
                    <div className="product-card">
                        <span className="benefit-icon" aria-hidden="true">✳</span>
                        <span className="benefit-number">02</span>
                        <h3>Picked with care</h3>
                        <p>Quality finds chosen to fit beautifully into everyday life.</p>
                    </div>
                    <div className="product-card">
                        <span className="benefit-icon" aria-hidden="true">♡</span>
                        <span className="benefit-number">03</span>
                        <h3>Good value</h3>
                        <p>Feel-good prices, with offers that make sense.</p>
                    </div>
                </div>
            </section>

            <footer className="footer">
                <div className="footer-brand"><span className="logo-mark">O</span><strong>Online<span>Shopping</span></strong></div>
                <p>Good finds for wherever life takes you.</p>
                <button onClick={() => shop()}>Find your next favourite <span aria-hidden="true">↗</span></button>
                <small>© {new Date().getFullYear()} Online Shopping. Made for everyday.</small>
            </footer>

        </div>
    );
};

export default Welcome;
