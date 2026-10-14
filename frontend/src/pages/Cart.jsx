import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import CartItem from '../components/CartItem';

function Cart({ user }) {
    const navigate = useNavigate();
    const { cartItems, cartLoading, cartError, cartCount, subtotal, refreshCart } = useCart();

    const handleCheckout = () => {
        navigate('/checkout');
    };

    if (!user && !cartLoading && cartItems.length === 0) {
        return (
            <div className="main-content">
                <div className="state-container empty-container cart-empty-box">
                    <div className="empty-icon">🔒</div>
                    <h2 className="state-message empty-title">Please login to view your cart</h2>
                    <p className="empty-subtext">Sign in to see the items you have saved in your shopping cart.</p>
                    <Link to="/login" className="btn-primary btn-browse-products">
                        Login Now
                    </Link>
                </div>
            </div>
        );
    }

    if (cartLoading) {
        return (
            <div className="main-content">
                <div className="state-container loading-container">
                    <div className="spinner spinner-dark"></div>
                    <p className="state-message">Loading your cart...</p>
                </div>
            </div>
        );
    }

    if (cartError) {
        return (
            <div className="main-content">
                <div className="state-container error-container">
                    <div className="error-icon">⚠️</div>
                    <p className="state-message error-message">{cartError}</p>
                    <button
                        type="button"
                        className="btn-primary btn-retry"
                        onClick={refreshCart}
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    if (cartItems.length === 0) {
        return (
            <div className="main-content">
                <div className="state-container empty-container cart-empty-box">
                    <div className="empty-icon">🛒</div>
                    <h2 className="state-message empty-title">Your cart is empty 🛒</h2>
                    <p className="empty-subtext">Looks like you haven't added anything yet.</p>
                    <Link to="/products" className="btn-primary btn-browse-products">
                        Browse Products
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="main-content cart-page-container">
            <div className="cart-container">
                <div className="cart-header">
                    <div>
                        <h1>My Cart</h1>
                        <p className="cart-header-subtitle">
                            {cartItems.length} {cartItems.length === 1 ? 'product' : 'products'} ({cartCount} {cartCount === 1 ? 'unit' : 'units'})
                        </p>
                    </div>
                    <Link to="/products" className="btn-continue-shopping">
                        ← Continue Shopping
                    </Link>
                </div>

                <div className="cart-layout">
                    <div className="cart-items-list">
                        {cartItems.map((item) => (
                            <CartItem
                                key={item.product?._id || item._id}
                                item={item}
                            />
                        ))}
                    </div>

                    <div className="cart-summary-wrapper">
                        <div className="cart-summary-card">
                            <h2 className="summary-title">Order Summary</h2>

                            <div className="summary-row">
                                <span className="summary-label">Distinct Products:</span>
                                <span className="summary-value">{cartItems.length}</span>
                            </div>

                            <div className="summary-row">
                                <span className="summary-label">Total Units:</span>
                                <span className="summary-value">{cartCount}</span>
                            </div>

                            <div className="summary-row">
                                <span className="summary-label">Subtotal:</span>
                                <span className="summary-value">₹{subtotal.toLocaleString('en-IN')}</span>
                            </div>

                            <div className="summary-row">
                                <span className="summary-label">Delivery:</span>
                                <span className="summary-value summary-free">FREE</span>
                            </div>

                            <div className="summary-divider"></div>

                            <div className="summary-row summary-total-row">
                                <span className="total-label">Total Amount:</span>
                                <span className="total-value">₹{subtotal.toLocaleString('en-IN')}</span>
                            </div>

                            <button
                                type="button"
                                className="btn-primary btn-checkout"
                                onClick={handleCheckout}
                            >
                                Proceed to Checkout
                            </button>

                            <div className="summary-perks">
                                <div className="summary-perk-item">
                                    <span>🔒 Secure SSL Encrypted Checkout</span>
                                </div>
                                <div className="summary-perk-item">
                                    <span>🚚 Free standard shipping across India</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Cart;
