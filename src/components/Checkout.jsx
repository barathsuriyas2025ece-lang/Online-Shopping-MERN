import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import { apiRequest } from '../api';
import './Checkout.css';
import { useAuth } from '../auth/authContext';
import { formatPrice } from '../utils/pricing';

const Checkout = ({ cartItems, setCartItems }) => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [paymentMethod, setPaymentMethod] = useState('cod');
    const [upiId, setUpiId] = useState('');
    const [paymentError, setPaymentError] = useState('');
    const [orderError, setOrderError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const itemCount = cartItems.reduce((total, item) => total + item.quantity, 0);
    const subtotal = cartItems.reduce((total, item) => total + item.price * item.quantity, 0);
    const delivery = subtotal >= 999 ? 0 : 99;
    const total = subtotal + delivery;

    const placeOrder = async (event) => {
        event.preventDefault();

        if (paymentMethod === 'upi') {
            const upiPattern = /^[a-zA-Z0-9._-]{2,}@[a-zA-Z][a-zA-Z0-9.-]{1,}$/;
            if (!upiPattern.test(upiId.trim())) {
                setPaymentError('Enter a valid UPI ID, for example name@oksbi');
                return;
            }
        }

        setPaymentError('');
        setOrderError('');
        setIsSubmitting(true);

        const formData = new FormData(event.currentTarget);
        const order = {
            customer: {
                name: formData.get('name'),
                email: formData.get('email'),
                phone: formData.get('phone')
            },
            address: {
                street: formData.get('address'),
                city: formData.get('city'),
                pincode: formData.get('pincode')
            },
            paymentMethod,
            ...(paymentMethod === 'upi' ? { upiId: upiId.trim() } : {}),
            items: cartItems.map((item) => ({
                productId: item.id,
                quantity: item.quantity
            }))
        };

        try {
            const createdOrder = await apiRequest('/orders', {
                method: 'POST',
                body: order,
                headers: {
                    'Idempotency-Key': crypto.randomUUID()
                }
            });
            setCartItems([]);
            navigate('/order-success', { state: { orderId: createdOrder.id } });
        } catch (requestError) {
            setOrderError(requestError.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (cartItems.length === 0) {
        return (
            <div className="checkout-page">
                <Navbar cartCount={0} />
                <main className="checkout-empty">
                    <h1>Your cart is empty</h1>
                    <p>Add a product before proceeding to checkout.</p>
                    <button type="button" onClick={() => navigate('/shop')}>Return to Shop</button>
                </main>
            </div>
        );
    }

    return (
        <div className="checkout-page">
            <Navbar cartCount={itemCount} />
            <main className="checkout-content">
                <button type="button" className="back-to-cart" onClick={() => navigate('/cart')}>
                    ← Back to Cart
                </button>
                <h1>Checkout</h1>

                <div className="checkout-layout">
                    <form className="checkout-form" onSubmit={placeOrder}>
                        {orderError && <p className="payment-error" role="alert">{orderError}</p>}
                        <section>
                            <h2>Contact Information</h2>
                            <div className="checkout-grid">
                                <label>Full name<input name="name" type="text" required defaultValue={user?.name || ''} placeholder="Enter your name" /></label>
                                <label>Email address<input name="email" type="email" required defaultValue={user?.email || ''} placeholder="you@example.com" /></label>
                                <label>Phone number<input name="phone" type="tel" required defaultValue={user?.mobile || ''} placeholder="+91 98765 43210" /></label>
                            </div>
                        </section>

                        <section>
                            <h2>Delivery Address</h2>
                            <div className="checkout-grid">
                                <label className="full-width">Street address<input name="address" type="text" required placeholder="House number and street" /></label>
                                <label>City<input name="city" type="text" required placeholder="City" /></label>
                                <label>PIN code<input name="pincode" type="text" required pattern="[0-9]{6}" placeholder="6-digit PIN code" /></label>
                            </div>
                        </section>

                        <section>
                            <h2>Payment Method</h2>
                            <label className={`payment-option ${paymentMethod === 'cod' ? 'selected' : ''}`}>
                                <input
                                    type="radio"
                                    name="payment"
                                    value="cod"
                                    checked={paymentMethod === 'cod'}
                                    onChange={() => {
                                        setPaymentMethod('cod');
                                        setPaymentError('');
                                    }}
                                />
                                <span>
                                    <strong>Cash on Delivery</strong>
                                    <small>Pay when your order arrives</small>
                                </span>
                            </label>
                            <label className={`payment-option ${paymentMethod === 'upi' ? 'selected' : ''}`}>
                                <input
                                    type="radio"
                                    name="payment"
                                    value="upi"
                                    checked={paymentMethod === 'upi'}
                                    onChange={() => setPaymentMethod('upi')}
                                />
                                <span>
                                    <strong>UPI Payment</strong>
                                    <small>Pay instantly using your UPI app or ID</small>
                                </span>
                            </label>
                            {paymentMethod === 'upi' && (
                                <div className="upi-details">
                                    <label>
                                        UPI ID
                                        <input
                                            type="text"
                                            value={upiId}
                                            onChange={(event) => {
                                                setUpiId(event.target.value);
                                                setPaymentError('');
                                            }}
                                            placeholder="yourname@upi"
                                            autoComplete="off"
                                            required
                                        />
                                    </label>
                                    <p>Confirm the ₹{total} payment while placing this demo order.</p>
                                    {paymentError && <p className="payment-error" role="alert">{paymentError}</p>}
                                </div>
                            )}
                        </section>

                        <button type="submit" className="place-order-button" disabled={isSubmitting}>
                            {isSubmitting ? 'Placing order...' : paymentMethod === 'upi' ? `Pay ₹${total} & Place Order` : `Place Order • ₹${total}`}
                        </button>
                    </form>

                    <aside className="checkout-summary">
                        <h2>Order Summary</h2>
                        {cartItems.map((item) => (
                            <div className="checkout-item" key={item.id}>
                                <img src={item.image} alt={item.name} />
                                <div>
                                    <strong>{item.name}</strong>
                                    <span>Qty: {item.quantity}</span>
                                </div>
                                <strong>{formatPrice(item.price * item.quantity)}</strong>
                            </div>
                        ))}
                        <div className="summary-row"><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
                        <div className="summary-row"><span>Delivery</span><strong>{delivery === 0 ? 'Free' : `₹${delivery}`}</strong></div>
                        <div className="summary-total"><span>Total</span><strong>{formatPrice(total)}</strong></div>
                    </aside>
                </div>
            </main>
        </div>
    );
};

export default Checkout;
