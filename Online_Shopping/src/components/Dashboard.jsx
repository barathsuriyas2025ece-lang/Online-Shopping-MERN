
import { Fragment, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import SystemBanner from '../components/SystemBanner';
import ProductCard from '../components/ProductCard';
import { apiRequest } from '../api';
import { getDiscountedPrice } from '../utils/pricing';
import {
    PRODUCT_CATALOG_UPDATED_EVENT,
    PRODUCT_CATALOG_UPDATED_STORAGE_KEY
} from '../utils/productCatalogEvents';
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

const productGridBannersByCategory = {
    All: [
        { eyebrow: 'EVERYDAY PICKS', title: 'Little upgrades for your everyday', description: 'Explore useful finds across the store and discover something that fits your routine.', action: 'Shop fashion', to: '/shop?category=Fashion', theme: 'violet' },
        { eyebrow: 'MORE TO DISCOVER', title: 'Good finds across every category', description: 'Compare styles, useful tech, accessories, and footwear in one place.', action: 'Browse offers', to: '/shop?category=Offers', theme: 'teal' }
    ],
    Fashion: [
        { eyebrow: 'STYLE NOTES', title: 'Build a look that feels like you', description: 'Explore versatile pieces for workdays, weekends, and everything in between.', action: 'Explore offers', to: '/shop?category=Offers', theme: 'rose' },
        { eyebrow: 'MADE FOR YOUR ROTATION', title: 'Easy pieces, more ways to wear', description: 'Find everyday styles that work across plans and seasons.', action: 'See all products', to: '/shop', theme: 'violet' }
    ],
    Electronics: [
        { eyebrow: 'SMARTER EVERYDAY', title: 'Useful tech for the way you live', description: 'Discover practical devices and accessories for home, work, and downtime.', action: 'Explore accessories', to: '/shop?category=Accessories', theme: 'teal' },
        { eyebrow: 'UPGRADE YOUR SETUP', title: 'Make room for a better routine', description: 'Compare everyday electronics and find the features that matter to you.', action: 'Browse offers', to: '/shop?category=Offers', theme: 'violet' }
    ],
    Accessories: [
        { eyebrow: 'THE FINISHING TOUCH', title: 'Small details, personal style', description: 'Discover practical extras to complement your everyday essentials.', action: 'Explore fashion', to: '/shop?category=Fashion', theme: 'rose' },
        { eyebrow: 'EVERYDAY EXTRAS', title: 'Find a useful favourite', description: 'Browse bags, jewellery, and accessories for plans big and small.', action: 'Browse offers', to: '/shop?category=Offers', theme: 'amber' }
    ],
    Footwear: [
        { eyebrow: 'READY FOR EVERY DAY', title: 'Find your next comfortable pair', description: 'Explore footwear for commutes, weekends, and special plans.', action: 'Explore fashion', to: '/shop?category=Fashion', theme: 'teal' },
        { eyebrow: 'MADE TO MOVE WITH YOU', title: 'The right pair for your plans', description: 'Compare everyday and occasion-ready styles in the footwear collection.', action: 'Browse offers', to: '/shop?category=Offers', theme: 'violet' }
    ],
    Offers: [
        { eyebrow: 'SELECTED SAVINGS', title: 'Offers worth a closer look', description: 'Eligible discounts are shown clearly before you add a product to your cart.', action: 'Browse all products', to: '/shop', theme: 'teal' },
        { eyebrow: 'GOOD FINDS, BETTER PRICES', title: 'See the saving before checkout', description: 'Explore current offers across the store with discounted prices shown upfront.', action: 'Shop fashion', to: '/shop?category=Fashion', theme: 'amber' }
    ]
};

const seededShuffle = (items, seed) => {
    let value = Math.floor(seed * 0x100000000) >>> 0;
    if (!value) value = 1;
    const shuffled = [...items];
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
        value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
        const swapIndex = Math.floor((value / 0x100000000) * (index + 1));
        [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
    }
    return shuffled;
};

const selectDistinctBanners = (banners, count, seed, previousIds) => {
    const shuffled = seededShuffle(banners, seed);
    const previous = new Set(previousIds);
    return [
        ...shuffled.filter((banner) => !previous.has(banner.id)),
        ...shuffled.filter((banner) => previous.has(banner.id))
    ].slice(0, count);
};

const assignDistinctBannerImages = (banners, imageProducts, seed, previousImageUrls) => {
    const uniqueImages = [...new Map(imageProducts.map((product) => [product.image, product])).values()];
    const previous = new Set(previousImageUrls);
    const shuffledImages = seededShuffle(uniqueImages, (seed + 0.61803398875) % 1);
    const preferredImages = [
        ...shuffledImages.filter((product) => !previous.has(product.image)),
        ...shuffledImages.filter((product) => previous.has(product.image))
    ];
    const assignments = Array(banners.length).fill(null);
    const usedImages = new Set();

    banners.forEach((banner, index) => {
        const matchingProduct = banner.productId && imageProducts.find((product) => product.id === banner.productId);
        if (matchingProduct && !usedImages.has(matchingProduct.image)) {
            assignments[index] = matchingProduct;
            usedImages.add(matchingProduct.image);
        }
    });

    banners.forEach((_banner, index) => {
        if (assignments[index]) return;
        const imageProduct = preferredImages.find((product) => !usedImages.has(product.image));
        if (imageProduct) {
            assignments[index] = imageProduct;
            usedImages.add(imageProduct.image);
        }
    });

    return assignments;
};

const ProductGridBanner = ({ banner, category, imageProduct }) => (
    <aside
        className={`product-grid-banner${imageProduct ? ' has-image' : ''}`}
        data-theme={banner.theme}
        aria-label={`${category} shopping highlight`}
        aria-live="off"
    >
        <div className="product-grid-banner-copy">
            <span>{banner.eyebrow}</span>
            <strong>{banner.title}</strong>
            <p>{banner.description}</p>
        </div>
        {imageProduct && (
            <span className="product-grid-banner-image">
                <img src={imageProduct.image} alt={imageProduct.name} />
            </span>
        )}
        <Link to={banner.to}>
            {banner.action}<span aria-hidden="true"> →</span>
        </Link>
    </aside>
);

const Dashboard = ({ cartItems, setCartItems }) => {

    const [searchParams, setSearchParams] = useSearchParams();
    const activeCategory = searchParams.get('category') || 'All';
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [offerRotationIndex, setOfferRotationIndex] = useState(0);
    const [gridBannerRotation, setGridBannerRotation] = useState(() => ({
        category: activeCategory,
        seed: Math.random(),
        previousBannerIds: [],
        previousImageUrls: []
    }));

    useEffect(() => {
        let active = true;
        let latestRequest = 0;
        const loadProducts = () => {
            const requestId = ++latestRequest;
            apiRequest('/products', { cache: 'no-store' })
                .then((result) => {
                    if (active && requestId === latestRequest) {
                        setProducts(result);
                        setError('');
                    }
                })
                .catch((requestError) => {
                    if (active && requestId === latestRequest) setError(requestError.message);
                })
                .finally(() => {
                    if (active && requestId === latestRequest) setLoading(false);
                });
        };
        const handleStorage = (event) => {
            if (event.key === PRODUCT_CATALOG_UPDATED_STORAGE_KEY) loadProducts();
        };
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') loadProducts();
        };

        window.addEventListener(PRODUCT_CATALOG_UPDATED_EVENT, loadProducts);
        window.addEventListener('storage', handleStorage);
        window.addEventListener('focus', loadProducts);
        document.addEventListener('visibilitychange', handleVisibilityChange);
        loadProducts();

        return () => {
            active = false;
            window.removeEventListener(PRODUCT_CATALOG_UPDATED_EVENT, loadProducts);
            window.removeEventListener('storage', handleStorage);
            window.removeEventListener('focus', loadProducts);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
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
    const matchingOffer = useMemo(
        () => activeCategory === 'Offers'
            ? filteredProducts
                .filter((product) => product.offer && product.discountPercent > 0)
                .sort((first, second) => second.discountPercent - first.discountPercent)[0]
            : null,
        [activeCategory, filteredProducts]
    );
    const categoryGridBanners = productGridBannersByCategory[activeCategory] || productGridBannersByCategory.All;
    const genericGridBanners = useMemo(
        () => categoryGridBanners.map((banner, index) => ({
            ...banner,
            id: `${activeCategory}-campaign-${index}`
        })),
        [activeCategory, categoryGridBanners]
    );
    const featuredOfferBanner = useMemo(
        () => matchingOffer
            ? {
                id: `featured-offer-${matchingOffer.id}`,
                eyebrow: `FEATURED SAVING · ${matchingOffer.discountPercent}% OFF`,
                title: `${matchingOffer.name} is on offer`,
                description: `Save ${matchingOffer.discountPercent}% on this item. The discounted price is shown before checkout.`,
                action: 'View this product',
                to: `/products/${matchingOffer.id}`,
                productId: matchingOffer.id,
                theme: 'teal'
            }
            : null,
        [matchingOffer]
    );
    const productGridBanners = useMemo(
        () => filteredProducts
            .filter((product) => product.id !== matchingOffer?.id)
            .map((product, index) => ({
                id: `product-${product.id}`,
                eyebrow: product.offer && product.discountPercent > 0
                    ? `${product.discountPercent}% OFF · SELECTED OFFER`
                    : `${activeCategory === 'All' ? 'STORE' : activeCategory.toUpperCase()} PICK`,
                title: product.name,
                description: product.offer && product.discountPercent > 0
                    ? `Save ${product.discountPercent}% on this product. The discounted price is shown before checkout.`
                    : product.description || 'Explore this product and see its details in the shop.',
                action: product.offer && product.discountPercent > 0 ? 'View offer' : 'View product',
                to: `/products/${product.id}`,
                productId: product.id,
                theme: ['violet', 'teal', 'rose', 'amber'][index % 4]
            })),
        [activeCategory, filteredProducts, matchingOffer]
    );
    const gridBanners = useMemo(
        () => [
            ...genericGridBanners,
            ...(featuredOfferBanner ? [featuredOfferBanner] : []),
            ...productGridBanners
        ],
        [featuredOfferBanner, genericGridBanners, productGridBanners]
    );
    const bannerSlotCount = Math.max(0, Math.floor((filteredProducts.length - 1) / 4));
    const currentGridBannerRotation = useMemo(
        () => gridBannerRotation.category === activeCategory
            ? gridBannerRotation
            : { category: activeCategory, seed: 0, previousBannerIds: [], previousImageUrls: [] },
        [activeCategory, gridBannerRotation]
    );
    const selectedGridBanners = useMemo(
        () => selectDistinctBanners(
            gridBanners,
            bannerSlotCount,
            currentGridBannerRotation.seed,
            currentGridBannerRotation.previousBannerIds
        ),
        [bannerSlotCount, currentGridBannerRotation, gridBanners]
    );
    const imageProducts = useMemo(
        () => filteredProducts.filter((product) => typeof product.image === 'string' && product.image.trim()),
        [filteredProducts]
    );
    const selectedBannerImages = useMemo(
        () => assignDistinctBannerImages(
            selectedGridBanners,
            imageProducts,
            currentGridBannerRotation.seed,
            currentGridBannerRotation.previousImageUrls
        ),
        [currentGridBannerRotation, imageProducts, selectedGridBanners]
    );

    useEffect(() => {
        if (bannerSlotCount === 0) return undefined;
        const timer = window.setInterval(() => {
            setGridBannerRotation({
                category: activeCategory,
                seed: Math.random(),
                previousBannerIds: selectedGridBanners.map((banner) => banner.id),
                previousImageUrls: selectedBannerImages
                    .filter(Boolean)
                    .map((product) => product.image)
            });
        }, 5000);
        return () => window.clearInterval(timer);
    }, [activeCategory, bannerSlotCount, currentGridBannerRotation, selectedGridBanners, selectedBannerImages]);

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

                            {!loading && !error && filteredProducts.map((product, index) => (
                                <Fragment key={product.id}>
                                    <ProductCard
                                        id={product.id}
                                        name={product.name}
                                        description={product.description}
                                        price={product.price}
                                        rating={product.rating}
                                        discountPercent={product.discountPercent}
                                        image={product.image}
                                        stock={product.stock}
                                        onAddToCart={() => addToCart(product)}
                                    />
                                    {(index + 1) % 4 === 0 && index < filteredProducts.length - 1 && (
                                        <ProductGridBanner
                                            key={`grid-banner-${Math.floor((index + 1) / 4) - 1}-${currentGridBannerRotation.seed}`}
                                            banner={selectedGridBanners[Math.floor((index + 1) / 4) - 1]}
                                            category={activeCategory}
                                            imageProduct={selectedBannerImages[Math.floor((index + 1) / 4) - 1]}
                                        />
                                    )}
                                </Fragment>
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
