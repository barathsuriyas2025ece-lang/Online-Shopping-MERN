
import { useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import SystemBanner from '../components/SystemBanner';
import ProductCard from '../components/ProductCard';
import { products } from '../data/products';

import './Dashboard.css';

const Dashboard = ({ cartItems, setCartItems }) => {

    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const activeCategory = searchParams.get('category') || 'All';

    const filteredProducts = useMemo(() => {
        if (activeCategory === 'All') return products;
        if (activeCategory === 'Offers') return products.filter((product) => product.offer);
        return products.filter((product) => product.category === activeCategory);
    }, [activeCategory]);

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
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            }

            return [...currentItems, { ...product, quantity: 1 }];
        });
    };

    const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);

    return (
        <div className="shop-dashboard">

            <Navbar cartCount={cartCount} />

            <div className="shop-layout">

                <Sidebar activeCategory={activeCategory} onCategoryChange={changeCategory} />

                <main className="shop-main">

                    <SystemBanner />

                    <h1>{activeCategory === 'All' ? 'Welcome to Online Shopping!' : `${activeCategory} Products`}</h1>

                    <p>
                        Discover your favourite products
                        at the best prices.
                    </p>

                    
                    <div className="auth-buttons">

                        <button onClick={() => navigate('/')}>
                            Sign In
                        </button>

                        <button onClick={() => navigate('/login')}>
                            Login
                        </button>

                    </div>

                    <section id="products">

                        <h2>{activeCategory === 'All' ? 'Popular Products' : activeCategory}</h2>
                        <p>{filteredProducts.length} product{filteredProducts.length === 1 ? '' : 's'} found</p>

                        <div className="product-container">

                            {filteredProducts.map((product) => (
                                <ProductCard
                                    key={product.id}
                                    name={product.name}
                                    price={product.price}
                                    rating={product.rating}
                                    image={product.image}
                                    onAddToCart={() => addToCart(product)}
                                />
                            ))}

                        </div>

                    </section>

                </main>

            </div>

        </div>
    );
};

export default Dashboard;
