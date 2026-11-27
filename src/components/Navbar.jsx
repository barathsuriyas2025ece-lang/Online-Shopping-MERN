
import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Navbar.css';

const Navbar = () => {

    const navigate = useNavigate();

    return (
        <nav className="shop-navbar">

            <h2 className="shop-logo">
                Online Shopping
            </h2>

            <div className="shop-navlinks">

                <a href="/">Home</a>
                <a href="#categories">Categories</a>
                <a href="#products">Products</a>

                <button onClick={() => navigate('/signin')}>
                    Sign In
                </button>

                <button onClick={() => navigate('/login')}>
                    Login
                </button>

                <button onClick={() => navigate('/cart')}>
                    🛒 Cart
                </button>

            </div>

        </nav>
    );
};

export default Navbar;
