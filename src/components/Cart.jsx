import { useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import { formatPrice } from '../utils/pricing';
import './Cart.css';

const Cart = ({ cartItems, setCartItems }) => {
    const navigate = useNavigate();

    const itemCount = cartItems.reduce((total, item) => total + item.quantity, 0);
    const subtotal = cartItems.reduce((total, item) => total + item.price * item.quantity, 0);

    const updateQuantity = (productId, change) => {
        setCartItems((currentItems) =>
            currentItems
                .map((item) => item.id === productId
                    ? {
                        ...item,
                        quantity: change > 0
                            ? Math.min(item.quantity + change, item.stock ?? Number.MAX_SAFE_INTEGER)
                            : item.quantity + change
                    }
                    : item)
                .filter((item) => item.quantity > 0)
        );
    };

    const removeItem = (productId) => {
        setCartItems((currentItems) => currentItems.filter((item) => item.id !== productId));
    };

    return (
        <div className="cart-page">
            <Navbar cartCount={itemCount} />

            <main className="cart-content">
                <div className="cart-heading">
                    <div>
                        <p className="cart-eyebrow">Your basket</p>
                        <h1>Shopping Cart</h1>
                    </div>
                    <button type="button" className="continue-shopping" onClick={() => navigate('/shop')}>
                        Continue Shopping
                    </button>
                </div>

                {cartItems.length === 0 ? (
                    <section className="empty-cart">
                        <div className="empty-cart-icon">🛒</div>
                        <h2>Your cart is empty</h2>
                        <p>Add some products and they will appear here.</p>
                        <button type="button" onClick={() => navigate('/shop')}>
                            Start Shopping
                        </button>
                    </section>
                ) : (
                    <div className="cart-layout">
                        <section className="cart-items" aria-label="Cart items">
                            {cartItems.map((item) => (
                                <article className="cart-item" key={item.id}>
                                    <img src={item.image} alt={item.name} />
                                    <div className="cart-item-details">
                                        <span>{item.category}</span>
                                        <h2>{item.name}</h2>
                                        <strong>
                                            {item.originalPrice > item.price && <del>{formatPrice(item.originalPrice)} </del>}
                                            {formatPrice(item.price)}
                                        </strong>
                                        <button type="button" className="remove-item" onClick={() => removeItem(item.id)}>
                                            Remove
                                        </button>
                                    </div>
                                    <div className="quantity-control" aria-label={`Quantity for ${item.name}`}>
                                        <button type="button" onClick={() => updateQuantity(item.id, -1)} aria-label="Decrease quantity">−</button>
                                        <span>{item.quantity}</span>
                                        <button type="button" onClick={() => updateQuantity(item.id, 1)} aria-label="Increase quantity">+</button>
                                    </div>
                                </article>
                            ))}
                        </section>

                        <aside className="order-summary">
                            <h2>Order Summary</h2>
                            <div className="summary-row">
                                <span>Items ({itemCount})</span>
                                <strong>{formatPrice(subtotal)}</strong>
                            </div>
                            <div className="summary-row">
                                <span>Delivery</span>
                                <strong>{subtotal >= 999 ? 'Free' : '₹99'}</strong>
                            </div>
                            <div className="summary-total">
                                <span>Total</span>
                                <strong>{formatPrice(subtotal + (subtotal >= 999 ? 0 : 99))}</strong>
                            </div>
                            <button type="button" className="checkout-button" onClick={() => navigate('/checkout')}>
                                Proceed to Checkout
                            </button>
                        </aside>
                    </div>
                )}
            </main>
        </div>
    );
};

export default Cart;
