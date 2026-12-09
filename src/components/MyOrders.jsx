import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import { apiRequest } from '../api';
import './Checkout.css';

const MyOrders = () => {
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        apiRequest('/orders/mine')
            .then(setOrders)
            .catch((requestError) => setError(requestError.message))
            .finally(() => setLoading(false));
    }, []);

    const cancelOrder = async (orderId) => {
        setError('');
        try {
            const updated = await apiRequest(`/orders/${orderId}/cancel`, { method: 'PATCH' });
            setOrders((current) => current.map((order) => order.id === orderId ? updated : order));
        } catch (requestError) {
            setError(requestError.message);
        }
    };

    return (
        <div className="checkout-page">
            <Navbar cartCount={0} />
            <main className="checkout-content">
                <button type="button" className="back-to-cart" onClick={() => navigate('/shop')}>← Back to shop</button>
                <h1>My Orders</h1>
                {loading && <p role="status">Loading orders...</p>}
                {error && <p role="alert">{error}</p>}
                {!loading && !error && orders.length === 0 && <p>You have not placed any orders yet.</p>}
                {orders.map((order) => (
                    <article key={order.id} className="checkout-form" style={{ marginBottom: '18px' }}>
                        <h2>Order #{order.id.slice(-8).toUpperCase()}</h2>
                        <p>Status: <strong>{order.status}</strong></p>
                        <p>Payment: <strong>{order.paymentStatus}</strong></p>
                        <p>Delivery: {order.address.street}, {order.address.city} - {order.address.pincode}</p>
                        {order.items.map((item) => (
                            <p key={item.product}>{item.name} × {item.quantity}</p>
                        ))}
                        <strong>Total: ₹{order.total}</strong>
                        {['placed', 'confirmed'].includes(order.status) && (
                            <button type="button" className="place-order-button" onClick={() => cancelOrder(order.id)}>
                                Cancel order
                            </button>
                        )}
                    </article>
                ))}
            </main>
        </div>
    );
};

export default MyOrders;
