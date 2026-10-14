import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const DEFAULT_IMAGE = "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=600&q=80";

function CartItem({ item }) {
    const { updateQuantity, removeFromCart, isItemLoading } = useCart();
    const product = item?.product;
    const [imgSrc, setImgSrc] = useState(product?.image || DEFAULT_IMAGE);
    const [actionError, setActionError] = useState('');

    if (!product) return null;

    const productId = product._id;
    const currentQty = item.quantity;
    const maxStock = product.stock || 0;
    const isLoading = isItemLoading(productId);
    const itemTotal = (Number(product.price) || 0) * currentQty;

    const handleDecrease = async () => {
        if (currentQty <= 1 || isLoading) return;
        setActionError('');
        try {
            await updateQuantity(productId, currentQty - 1);
        } catch (err) {
            setActionError(err.message || 'Failed to update quantity');
            setTimeout(() => setActionError(''), 3000);
        }
    };

    const handleIncrease = async () => {
        if (currentQty >= maxStock || isLoading) return;
        setActionError('');
        try {
            await updateQuantity(productId, currentQty + 1);
        } catch (err) {
            setActionError(err.message || 'Cannot add more. Stock limit reached.');
            setTimeout(() => setActionError(''), 3000);
        }
    };

    const handleRemove = async () => {
        if (isLoading) return;
        setActionError('');
        try {
            await removeFromCart(productId);
        } catch (err) {
            setActionError(err.message || 'Failed to remove product');
            setTimeout(() => setActionError(''), 3000);
        }
    };

    return (
        <div className={`cart-item-card ${isLoading ? 'cart-item-loading' : ''}`}>
            <div className="cart-item-image-wrapper">
                <img
                    src={imgSrc}
                    alt={product.name}
                    className="cart-item-image"
                    onError={() => setImgSrc(DEFAULT_IMAGE)}
                />
            </div>

            <div className="cart-item-details">
                <div className="cart-item-header">
                    <div>
                        <span className="cart-item-category">{product.category}</span>
                        <h3 className="cart-item-name">
                            <Link to={`/products/${productId}`}>{product.name}</Link>
                        </h3>
                    </div>
                    <div className="cart-item-price-unit">
                        ₹{Number(product.price).toLocaleString('en-IN')}
                    </div>
                </div>

                <div className="cart-item-stock-status">
                    {maxStock <= 0 ? (
                        <span className="stock-badge stock-empty">Out of stock</span>
                    ) : maxStock <= 5 ? (
                        <span className="stock-badge stock-low">Only {maxStock} left in stock</span>
                    ) : (
                        <span className="stock-badge stock-available">In stock ({maxStock} available)</span>
                    )}
                </div>

                {actionError && (
                    <div className="cart-item-error-toast">
                        {actionError}
                    </div>
                )}

                <div className="cart-item-actions">
                    <div className="cart-quantity-group">
                        <button
                            type="button"
                            className="cart-qty-btn cart-qty-minus"
                            onClick={handleDecrease}
                            disabled={currentQty <= 1 || isLoading}
                            title="Decrease quantity"
                            aria-label="Decrease quantity"
                        >
                            −
                        </button>
                        <span className="cart-qty-display">{currentQty}</span>
                        <button
                            type="button"
                            className="cart-qty-btn cart-qty-plus"
                            onClick={handleIncrease}
                            disabled={currentQty >= maxStock || isLoading}
                            title="Increase quantity"
                            aria-label="Increase quantity"
                        >
                            +
                        </button>
                    </div>

                    <div className="cart-item-subtotal">
                        <span className="cart-subtotal-label">Total:</span>
                        <span className="cart-subtotal-amount">
                            ₹{itemTotal.toLocaleString('en-IN')}
                        </span>
                    </div>

                    <button
                        type="button"
                        className="btn-cart-remove"
                        onClick={handleRemove}
                        disabled={isLoading}
                    >
                        {isLoading ? 'Updating...' : 'Remove'}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default CartItem;
