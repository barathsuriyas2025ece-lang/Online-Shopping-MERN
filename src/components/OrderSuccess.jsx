import { useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import './Checkout.css';

const OrderSuccess = () => {
    const navigate = useNavigate();

    return (
        <div className="checkout-page">
            <Navbar cartCount={0} />
            <main className="checkout-empty">
                <div className="empty-cart-icon">✅</div>
                <h1>Order placed successfully!</h1>
                <p>Thank you for your purchase. Your order is confirmed.</p>
                <button type="button" onClick={() => navigate('/shop')}>Continue Shopping</button>
            </main>
        </div>
    );
};

export default OrderSuccess;
