
import { useNavigate } from 'react-router-dom';
import './Navbar.css';

const Navbar = ({ cartCount = 0 }) => {

    const navigate = useNavigate();

    return (
        <nav className="shop-navbar">

            <h2 className="shop-logo">
                Online Shopping
            </h2>

            <div className="shop-navlinks">

                <a href="/welcome">Home</a>
                <a href="/shop">Categories</a>
                <a href="/shop#products">Products</a>

                    <button onClick={() => navigate('/')}>
                    Sign In
                </button>

                <button onClick={() => navigate('/login')}>
                    Login
                </button>

                <button onClick={() => navigate('/cart')}>
                    🛒 Cart ({cartCount})
                </button>

            </div>

        </nav>
    );
};

export default Navbar;
