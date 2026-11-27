
import React from 'react';
import { useNavigate } from 'react-router-dom';

import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import SystemBanner from '../components/SystemBanner';
import ProductCard from '../components/ProductCard';

import './Dashboard.css';

const Dashboard = () => {

    const navigate = useNavigate();

    const products = [
        {
            id: 1,
            name: 'Premium T-Shirt',
            price: 599,
            rating: 4.5,
            image: 'https://placehold.co/300x220?text=T-Shirt'
        },
        {
            id: 2,
            name: 'Smartphone',
            price: 14999,
            rating: 4.7,
            image: 'https://placehold.co/300x220?text=Phone'
        },
        {
            id: 3,
            name: 'Smart Watch',
            price: 1999,
            rating: 4.3,
            image: 'https://placehold.co/300x220?text=Watch'
        },
        {
            id: 4,
            name: 'Running Shoes',
            price: 1299,
            rating: 4.6,
            image: 'https://placehold.co/300x220?text=Shoes'
        }
    ];

    return (
        <div className="shop-dashboard">

            <Navbar />

            <div className="shop-layout">

                <Sidebar />

                <main className="shop-main">

                    <SystemBanner />

                    <h1>Welcome to Online Shopping!</h1>

                    <p>
                        Discover your favourite products
                        at the best prices.
                    </p>

                    
                    <div className="auth-buttons">

                        <button onClick={() => navigate('/signin')}>
                            Sign In
                        </button>

                        <button onClick={() => navigate('/signup')}>
                            Sign Up
                        </button>

                    </div>

                    <section id="products">

                        <h2>Popular Products</h2>

                        <div className="product-container">

                            {products.map((product) => (
                                <ProductCard
                                    key={product.id}
                                    name={product.name}
                                    price={product.price}
                                    rating={product.rating}
                                    image={product.image}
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
