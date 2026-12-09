import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './RotatingPageBanner.css';

const bannersByPage = {
    welcome: [
        { eyebrow: 'SHOP THE COLLECTION', title: 'Find your next favourite', description: 'Explore new arrivals across fashion, electronics, accessories, and footwear.', action: 'Explore products', to: '/shop' },
        { eyebrow: 'SELECTED PRODUCTS', title: 'Discover offers made for you', description: 'Browse eligible deals and see the discount before you add an item to your cart.', action: 'View current offers', to: '/shop?category=Offers' },
        { eyebrow: 'EASY EVERYDAY SHOPPING', title: 'Good finds, all in one place', description: 'Shop the categories you love and enjoy a simple, secure checkout.', action: 'Start shopping', to: '/shop' }
    ],
    product: [
        { eyebrow: 'A LITTLE EXTRA VALUE', title: 'Check the current offer', description: 'Eligible discounts are shown with the product price and applied automatically at checkout.', action: 'Browse offers', to: '/shop?category=Offers' },
        { eyebrow: 'MAKE IT YOURS', title: 'Your favourites, ready to shop', description: 'Add this find to your cart and review your order total before placing your order.', action: 'Explore more', to: '/shop' }
    ],
    cart: [
        { eyebrow: 'SMART SAVINGS', title: 'Your eligible discounts are included', description: 'Offer prices are reflected in your cart and confirmed when your order is placed.', action: 'Find more offers', to: '/shop?category=Offers' },
        { eyebrow: 'DELIVERY BENEFIT', title: 'Free delivery on orders over ₹999', description: 'Your delivery charge is calculated automatically from your cart subtotal.', action: 'Continue shopping', to: '/shop' }
    ],
    checkout: [
        { eyebrow: 'SECURE CHECKOUT', title: 'Review your final order total', description: 'Product prices, eligible discounts, and delivery are verified by the store before your order is saved.', action: 'Back to cart', to: '/cart' },
        { eyebrow: 'DELIVERY BENEFIT', title: 'Free delivery on orders over ₹999', description: 'The delivery charge is calculated automatically from your discounted subtotal.', action: 'Browse offers', to: '/shop?category=Offers' }
    ],
    orders: [
        { eyebrow: 'ORDER UPDATES', title: 'Keep an eye on your deliveries', description: 'Your latest order status and item details are available in your order history.', action: 'Continue shopping', to: '/shop' },
        { eyebrow: 'READY FOR ANOTHER FIND?', title: 'Discover this week’s selected offers', description: 'Shop eligible discounted items and see the savings before checkout.', action: 'Shop offers', to: '/shop?category=Offers' }
    ],
    account: [
        { eyebrow: 'YOUR SHOPPING PROFILE', title: 'Keep your details up to date', description: 'Current contact details help make account management and order updates easier.', action: 'Browse offers', to: '/shop?category=Offers' },
        { eyebrow: 'SHOP WITH CONFIDENCE', title: 'Your account stays in your control', description: 'Manage your profile and password from your account settings.', action: 'Visit the shop', to: '/shop' }
    ],
    adminProducts: [
        { eyebrow: 'CATALOGUE MANAGEMENT', title: 'Keep product offers up to date', description: 'Set a product discount in the catalogue to show the sale price throughout the shop.', action: 'View sales analytics', to: '/admin/analytics' },
        { eyebrow: 'INVENTORY OPERATIONS', title: 'Well-stocked products stay visible', description: 'Update prices, descriptions, images, offers, and stock from product management.', action: 'Manage orders', to: '/admin/orders' }
    ],
    adminOrders: [
        { eyebrow: 'FULFILMENT OVERVIEW', title: 'Keep order statuses current', description: 'Update each order as it moves through confirmation, shipping, and delivery.', action: 'View sales analytics', to: '/admin/analytics' },
        { eyebrow: 'CUSTOMER SERVICE', title: 'Order details in one place', description: 'Review customer, delivery, item, and payment details as you manage orders.', action: 'Manage products', to: '/admin/products' }
    ],
    adminAnalytics: [
        { eyebrow: 'STORE PERFORMANCE', title: 'Follow sales across your catalogue', description: 'Explore product, category, and monthly sales in the analytics dashboard.', action: 'Manage products', to: '/admin/products' },
        { eyebrow: 'DATA-LED MERCHANDISING', title: 'Spot your best-performing products', description: 'Use category and product sales trends to guide your next catalogue updates.', action: 'Manage orders', to: '/admin/orders' }
    ],
    default: [
        { eyebrow: 'ONLINE SHOPPING', title: 'Discover products and selected offers', description: 'Browse the catalogue and find your next favourite.', action: 'Explore products', to: '/shop' },
        { eyebrow: 'SHOP SMARTER', title: 'See current offers across the store', description: 'Eligible discounts are shown on products and applied automatically.', action: 'View offers', to: '/shop?category=Offers' }
    ]
};

const RotatingPageBanner = ({ page = 'default' }) => {
    const banners = bannersByPage[page] || bannersByPage.default;
    const [activeIndex, setActiveIndex] = useState(0);

    useEffect(() => {
        const timer = window.setInterval(() => {
            setActiveIndex((current) => (current + 1) % banners.length);
        }, 10000);
        return () => window.clearInterval(timer);
    }, [banners.length]);

    const banner = banners[activeIndex];

    return (
        <aside className={`page-promo-banner page-promo-${page}`} aria-live="off">
            <div className="page-promo-copy" key={`${page}-${activeIndex}`}>
                <span>{banner.eyebrow}</span>
                <strong>{banner.title}</strong>
                <p>{banner.description}</p>
            </div>
            <Link to={banner.to}>{banner.action}<span aria-hidden="true"> →</span></Link>
        </aside>
    );
};

export default RotatingPageBanner;
