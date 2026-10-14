import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { addToWishlist, removeFromWishlist } from '../services/wishlistService';
import { useCart } from '../context/CartContext';

const DEFAULT_IMAGE = "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=600&q=80";

function ProductCard({ product, isInitiallyWishlisted = false, onWishlistChange }) {
    const navigate = useNavigate();
    const { addToCart, isInCart, getItemQuantity, isItemLoading } = useCart();
    const [imgSrc, setImgSrc] = useState(product?.image || DEFAULT_IMAGE);
    const [isWishlisted, setIsWishlisted] = useState(isInitiallyWishlisted);
    const [saving, setSaving] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    if (!product) return null;

    const isOutOfStock = product.stock <= 0;
    const inCart = isInCart(product._id);
    const cartQty = getItemQuantity(product._id);
    const isCartLoading = isItemLoading(product._id);

    const handleWishlistClick = async (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (saving) return;

        setSaving(true);
        setErrorMessage('');

        try {
            if (isWishlisted) {
                await removeFromWishlist(product._id);
                setIsWishlisted(false);
                if (onWishlistChange) onWishlistChange(product._id, false);
            } else {
                await addToWishlist(product._id);
                setIsWishlisted(true);
                if (onWishlistChange) onWishlistChange(product._id, true);
            }
        } catch (err) {
            if (err.response?.status === 401) {
                setErrorMessage('Please login to save to wishlist');
                setTimeout(() => navigate('/login'), 1500);
            } else if (err.response?.status === 409) {
                setIsWishlisted(true);
            } else {
                setErrorMessage('Unable to save product. Please try again.');
                setTimeout(() => setErrorMessage(''), 3000);
            }
        } finally {
            setSaving(false);
        }
    };

    const handleAddToCartClick = async (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (isOutOfStock || isCartLoading) return;
        setErrorMessage('');

        try {
            await addToCart(product._id);
        } catch (err) {
            const msg = err.message || 'Unable to add to cart';
            if (msg.toLowerCase().includes('unauthorized') || msg.toLowerCase().includes('token')) {
                setErrorMessage('Please login to add to cart');
                setTimeout(() => navigate('/login'), 1500);
            } else {
                setErrorMessage(msg);
                setTimeout(() => setErrorMessage(''), 3000);
            }
        }
    };

    return (
        <div className="product-card">
            <div className="product-image-container">
                <img
                    src={imgSrc}
                    alt={product.name}
                    className="product-image"
                    loading="lazy"
                    onError={() => setImgSrc(DEFAULT_IMAGE)}
                />
                <span className="product-category-tag">{product.category}</span>
                {isOutOfStock && <span className="product-out-tag">Out of Stock</span>}

                <button
                    type="button"
                    className={`product-heart-btn ${isWishlisted ? 'active' : ''}`}
                    onClick={handleWishlistClick}
                    disabled={saving}
                    title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
                    aria-label="Wishlist toggle"
                >
                    {isWishlisted ? '♥' : '♡'}
                </button>
            </div>

            <div className="product-content">
                <h3 className="product-title" title={product.name}>
                    {product.name}
                </h3>

                <div className="product-meta">
                    <span className="product-price">₹{Number(product.price).toLocaleString('en-IN')}</span>
                    <span className={`product-stock ${isOutOfStock ? 'stock-empty' : product.stock < 5 ? 'stock-low' : 'stock-available'}`}>
                        {isOutOfStock ? 'Out of stock' : `${product.stock} units left`}
                    </span>
                </div>

                {errorMessage && (
                    <div className="product-card-error">
                        {errorMessage}
                    </div>
                )}

                <div className="product-card-actions">
                    <button
                        type="button"
                        className={`btn-primary btn-add-card-cart ${inCart ? 'btn-in-cart' : ''}`}
                        onClick={handleAddToCartClick}
                        disabled={isOutOfStock || isCartLoading}
                    >
                        {isCartLoading ? (
                            'Adding...'
                        ) : isOutOfStock ? (
                            'Out of Stock'
                        ) : inCart ? (
                            `Add Another (${cartQty})`
                        ) : (
                            'Add to Cart'
                        )}
                    </button>

                    <Link
                        to={`/products/${product._id}`}
                        className="btn-view-details"
                    >
                        View Details
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default ProductCard;
