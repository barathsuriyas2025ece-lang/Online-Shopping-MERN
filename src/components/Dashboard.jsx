
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import SystemBanner from '../components/SystemBanner';
import ProductCard from '../components/ProductCard';
import { apiRequest } from '../api';
import { getDiscountedPrice } from '../utils/pricing';
import { Link } from 'react-router-dom';

import './Dashboard.css';

const bannersByCategory = {
    All: [
        { eyebrow: 'CURATED DEALS · LIMITED-TIME SAVINGS', title: 'Save on finds you will love', description: 'Explore genuine discounts across the store. Eligible offers are applied automatically at checkout.' },
        { eyebrow: 'EVERYDAY ESSENTIALS', title: 'Everything you need, all in one place', description: 'Browse fashion, electronics, accessories, and footwear from one easy-to-shop catalogue.' },
        { eyebrow: 'DISCOVER YOUR NEXT FAVOURITE', title: 'Great finds for every part of your day', description: 'Explore clear product details, current deals, and convenient secure checkout.' }
    ],
    Fashion: [
        { eyebrow: 'FASHION · NEW SEASON PICKS', title: 'Make everyday style your own', description: 'Explore versatile clothing for workdays, weekends, and everything in between.' },
        { eyebrow: 'WARDROBE FAVOURITES', title: 'Find a look that feels like you', description: 'Discover easy-to-style pieces and selected fashion offers.' },
        { eyebrow: 'STYLE, MADE SIMPLE', title: 'Refresh your everyday rotation', description: 'Browse clothing with clear product details and prices up front.' }
    ],
    Electronics: [
        { eyebrow: 'ELECTRONICS · SMARTER EVERYDAY', title: 'Technology that fits your day', description: 'Find useful devices and accessories for your home, work, and entertainment.' },
        { eyebrow: 'UPGRADE YOUR SETUP', title: 'Discover your next useful upgrade', description: 'Browse selected electronics with clear details and offers shown upfront.' },
        { eyebrow: 'MADE FOR HOW YOU LIVE', title: 'Practical tech, easy to compare', description: 'Explore everyday electronics and find the right fit for you.' }
    ],
    Accessories: [
        { eyebrow: 'ACCESSORIES · THE FINISHING TOUCH', title: 'Small details. Personal style.', description: 'Discover practical and polished accessories for everyday plans and special moments.' },
        { eyebrow: 'EVERYDAY EXTRAS', title: 'Make your essentials work harder', description: 'Browse bags, jewellery, and useful extras picked to complement your routine.' },
        { eyebrow: 'YOUR STYLE, YOUR DETAILS', title: 'Find the piece that completes it', description: 'Shop considered accessories with clear pricing and current savings.' }
    ],
    Footwear: [
        { eyebrow: 'FOOTWEAR · READY FOR EVERY DAY', title: 'A comfortable step in the right direction', description: 'Explore casual and formal footwear for commutes, weekends, and celebrations.' },
        { eyebrow: 'FIND YOUR NEXT PAIR', title: 'Comfort and style, side by side', description: 'Browse versatile footwear and discover selected offers across the range.' },
        { eyebrow: 'MADE TO MOVE WITH YOU', title: 'The right pair for your plans', description: 'Compare styles for everyday wear and find a pair that fits your day.' }
    ],
    Offers: [
        { eyebrow: 'SELECTED OFFERS · NO CODE NEEDED', title: 'Real savings, clearly displayed', description: 'Discover eligible deals and see discounted prices applied automatically at checkout.' },
        { eyebrow: 'SHOP SMARTER', title: 'Your next great find may be on offer', description: 'Explore selected products with savings shown before you add them to your cart.' },
        { eyebrow: 'A LITTLE EXTRA VALUE', title: 'Good products. Better prices.', description: 'Compare current offers across fashion, electronics, accessories, and footwear.' }
    ]
};

const Dashboard = ({ cartItems, setCartItems }) => {

    const [searchParams, setSearchParams] = useSearchParams();
    const activeCategory = searchParams.get('category') || 'All';
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [offerRotationIndex, setOfferRotationIndex] = useState(0);

    useEffect(() => {
        apiRequest('/products')
            .then(setProducts)
            .catch((requestError) => setError(requestError.message))
            .finally(() => setLoading(false));
    }, []);

    const filteredProducts = useMemo(() => {
        let result = activeCategory === 'All'
            ? products
            : activeCategory === 'Offers'
                ? products.filter((product) => product.offer)
                : products.filter((product) => product.category === activeCategory);
        if (search.trim()) {
            const term = search.trim().toLowerCase();
            result = result.filter((product) =>
                product.name.toLowerCase().includes(term) ||
                product.category.toLowerCase().includes(term)
            );
        }
        return result;
    }, [activeCategory, products, search]);
    const offerProducts = useMemo(
        () => products
            .filter((product) => product.offer && product.discountPercent > 0)
            .sort((first, second) => second.discountPercent - first.discountPercent),
        [products]
    );
    useEffect(() => {
        const timer = window.setInterval(() => {
            setOfferRotationIndex((index) => index + 1);
        }, 10000);
        return () => window.clearInterval(timer);
    }, []);
    const featuredOffer = offerProducts.length
        ? offerProducts[offerRotationIndex % offerProducts.length]
        : null;
    const featuredOffers = offerProducts.length
        ? Array.from(
            { length: Math.min(3, offerProducts.length) },
            (_value, index) => offerProducts[(offerRotationIndex + index) % offerProducts.length]
        )
        : [];
    const categoryBanners = bannersByCategory[activeCategory] || bannersByCategory.All;
    const activeBanner = categoryBanners[offerRotationIndex % categoryBanners.length];

    useEffect(() => {
        const validCategories = ['All', 'Fashion', 'Electronics', 'Accessories', 'Footwear', 'Offers'];
        if (!validCategories.includes(activeCategory)) {
            setSearchParams({ category: 'All' });
        }
    }, [activeCategory, setSearchParams]);

    const changeCategory = (category) => {
        setSearchParams(category === 'All' ? {} : { category });
    };

    const addToCart = (product) => {
        setCartItems((currentItems) => {
            const existingItem = currentItems.find((item) => item.id === product.id);

            if (existingItem) {
                return currentItems.map((item) =>
                    item.id === product.id
                        ? {
                            ...item,
                            originalPrice: product.price,
                            price: getDiscountedPrice(product),
                            discountPercent: product.discountPercent || 0,
                            quantity: Math.min(item.quantity + 1, product.stock ?? Number.MAX_SAFE_INTEGER)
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
    };

    const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);

    return (
        <div className="shop-dashboard">

            <Navbar cartCount={cartCount} />

            <div className="shop-layout">

                <Sidebar activeCategory={activeCategory} onCategoryChange={changeCategory} />

                <main className="shop-main">

                    <SystemBanner category={activeCategory} />

                    <section className="shop-promotion" aria-label="Current offers" aria-live="off">
                        <div className="shop-promotion-copy" key={`${activeCategory}-${offerRotationIndex % categoryBanners.length}`}>
                            <span className="shop-promotion-eyebrow">{activeBanner.eyebrow}</span>
                            <h1>{activeBanner.title}</h1>
                            <p>{activeBanner.description}</p>
                            <button type="button" onClick={() => changeCategory(activeCategory === 'Offers' ? 'All' : 'Offers')}>
                                {activeCategory === 'Offers' ? 'Browse all products' : 'Shop all offers'} <span aria-hidden="true">→</span>
                            </button>
                            <div className="shop-promotion-trust">
                                <span>✓ No code needed</span>
                                <span>✓ Secure checkout</span>
                            </div>
                        </div>
                        {featuredOffer && (
                            <Link className="shop-promotion-feature" to={`/products/${featuredOffer.id}`} key={featuredOffer.id}>
                                <img src={featuredOffer.image} alt="" />
                                <span className="shop-promotion-discount">{featuredOffer.discountPercent}% OFF</span>
                                <span className="shop-promotion-feature-info">
                                    <strong>{featuredOffer.name}</strong>
                                    <span>
                                        {featuredOffer.discountPercent}% saving · {getDiscountedPrice(featuredOffer).toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 })}
                                    </span>
                                </span>
                                <span className="shop-promotion-arrow" aria-hidden="true">↗</span>
                            </Link>
                        )}
                    </section>

                    {featuredOffers.length > 0 && (
                        <section className="offer-spotlight" aria-label="Featured discounts">
                            <div className="offer-spotlight-heading">
                                <div>
                                    <span>HAND-PICKED SAVINGS</span>
                                    <h2>Offers worth a look</h2>
                                </div>
                                <button type="button" onClick={() => changeCategory('Offers')}>View all offers →</button>
                            </div>
                            <div className="offer-spotlight-grid">
                                {featuredOffers.map((product) => (
                                    <Link className="offer-tile" to={`/products/${product.id}`} key={`${product.id}-${offerRotationIndex}`}>
                                        <img src={product.image} alt="" />
                                        <span className="offer-tile-discount">{product.discountPercent}% OFF</span>
                                        <span className="offer-tile-content">
                                            <strong>{product.name}</strong>
                                            <span>{getDiscountedPrice(product).toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 })}</span>
                                        </span>
                                    </Link>
                                ))}
                            </div>
                        </section>
                    )}

                    <h1 className="shop-page-title">{activeCategory === 'All' ? 'Welcome to Online Shopping!' : `${activeCategory} Products`}</h1>

                    <p>
                        Discover your favourite products
                        at the best prices.
                    </p>

                    <label>
                        Search products
                        <input
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search name or category"
                        />
                    </label>

                    
                    <section id="products">

                        <h2>{activeCategory === 'All' ? 'Popular Products' : activeCategory}</h2>
                        {loading && <p>Loading products...</p>}
                        {error && <p role="alert">Could not load products: {error}</p>}
                        {!loading && !error && <p>{filteredProducts.length} product{filteredProducts.length === 1 ? '' : 's'} found</p>}

                        <div className="product-container">

                            {!loading && !error && filteredProducts.map((product) => (
                                <ProductCard
                                    id={product.id}
                                    key={product.id}
                                    name={product.name}
                                    description={product.description}
                                    price={product.price}
                                    rating={product.rating}
                                    discountPercent={product.discountPercent}
                                    image={product.image}
                                    stock={product.stock}
                                    onAddToCart={() => addToCart(product)}
                                />
                            ))}

                        </div>
                        {!loading && !error && filteredProducts.length === 0 && <p>No products found in this category.</p>}

                    </section>

                </main>

            </div>

        </div>
    );
};

export default Dashboard;
