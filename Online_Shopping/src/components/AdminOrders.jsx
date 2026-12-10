import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import './AdminOrders.css';

const statuses = ['placed', 'confirmed', 'shipped', 'delivered', 'cancelled'];

const AdminOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updatingOrderId, setUpdatingOrderId] = useState(null);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    useEffect(() => {
        let active = true;
        apiRequest('/orders/admin/all?limit=100')
            .then((result) => {
                if (active) setOrders(result.items);
            })
            .catch((requestError) => {
                if (active) setError(requestError.message);
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => { active = false; };
    }, []);

    const updateStatus = async (orderId, status) => {
        setError('');
        setMessage('');
        setUpdatingOrderId(orderId);
        try {
            const updated = await apiRequest(`/orders/admin/${orderId}/status`, {
                method: 'PATCH',
                body: { status }
            });
            setOrders((current) => current.map((order) => order.id === orderId ? updated : order));
            setMessage(`Order status changed to ${status}.`);
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setUpdatingOrderId(null);
        }
    };

    return (
        <section className="admin-section admin-orders-page">
            <div className="admin-section-heading">
                <div>
                    <h2>Order management</h2>
                    <p>Review customer orders and update their fulfilment status.</p>
                </div>
                <span className="admin-orders-count">{orders.length} recent</span>
            </div>
            {message && <p className="admin-message" role="status">{message}</p>}
            {error && <p className="admin-error" role="alert">{error}</p>}
            {loading && <p role="status">Loading orders...</p>}
            <div className="admin-order-list">
                {orders.map((order) => (
                    <article className="admin-order-card" key={order.id}>
                        <div className="admin-order-heading">
                            <div>
                                <strong>Order #{order.id.slice(-8).toUpperCase()}</strong>
                                <span>{new Date(order.createdAt).toLocaleString()}</span>
                            </div>
                            <label>
                                Status
                                <select
                                    value={order.status}
                                    disabled={updatingOrderId === order.id}
                                    onChange={(event) => updateStatus(order.id, event.target.value)}
                                >
                                    {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
                                </select>
                            </label>
                        </div>
                        <div className="admin-order-details">
                            <p><strong>Customer:</strong> {order.customer?.name} · {order.customer?.email} · {order.customer?.phone}</p>
                            <p><strong>Delivery:</strong> {order.address?.street}, {order.address?.city} {order.address?.pincode}</p>
                            <p><strong>Items:</strong> {order.items.map((item) => `${item.name} × ${item.quantity}`).join(', ')}</p>
                            <p><strong>Payment:</strong> {order.paymentMethod} · {order.paymentStatus}</p>
                            <p className="admin-order-total"><strong>Total:</strong> ₹{order.total}</p>
                        </div>
                    </article>
                ))}
                {!loading && orders.length === 0 && <p className="admin-orders-empty">No orders yet.</p>}
            </div>
        </section>
    );
};

export default AdminOrders;
