
import { useLocation, useNavigate } from 'react-router-dom';
import './Navbar.css';
import { useAuth } from '../auth/authContext';
import RotatingPageBanner from './RotatingPageBanner';

const Navbar = ({ cartCount = 0 }) => {
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const { isAuthenticated, logout, user } = useAuth();
    const bannerPage = pathname.startsWith('/admin/')
        ? `admin${pathname.slice('/admin'.length).replace('/', '').replace(/^./, (letter) => letter.toUpperCase())}`
        : pathname.startsWith('/products/')
            ? 'product'
            : pathname === '/cart'
                ? 'cart'
                : pathname === '/checkout'
                    ? 'checkout'
                    : pathname === '/orders'
                        ? 'orders'
                        : pathname === '/account'
                            ? 'account'
                            : ['/', '/shop', '/shopping', '/dashboard'].includes(pathname)
                                ? null
                                : 'default';

    return (
        <>
            <nav className="shop-navbar">
                <h2 className="shop-logo">Online Shopping</h2>
                <div className="shop-navlinks">
                    <a href="/welcome">Home</a>
                    <a href="/shop">Categories</a>
                    <a href="/shop#products">Products</a>

                    {!isAuthenticated ? (
                        <>
                            <button onClick={() => navigate('/')}>Sign In</button>
                            <button onClick={() => navigate('/login')}>Login</button>
                        </>
                    ) : (
                        <>
                            <button type="button" onClick={() => navigate('/orders')}>My Orders</button>
                            <button type="button" onClick={() => navigate('/account')}>Account</button>
                            {user?.role === 'admin' && <button type="button" onClick={() => navigate('/admin/analytics')}>Admin</button>}
                            <button type="button" onClick={() => { logout(); navigate('/'); }}>Logout</button>
                        </>
                    )}

                    <button onClick={() => navigate('/cart')}>🛒 Cart ({cartCount})</button>
                </div>
            </nav>
            {bannerPage && <RotatingPageBanner key={pathname} page={bannerPage} />}
        </>
    );
};

export default Navbar;
