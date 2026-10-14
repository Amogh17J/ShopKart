import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { fetchProductById } from '../services/productService';
import { fetchWishlist, addToWishlist, removeFromWishlist } from '../services/wishlistService';
import { useCart } from '../context/CartContext';

const DEFAULT_IMAGE = "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=600&q=80";

function ProductDetails({ onWishlistCountChange }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const { addToCart, updateQuantity, getItemQuantity, isItemLoading } = useCart();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [cartNotification, setCartNotification] = useState('');
    const [cartError, setCartError] = useState('');
    const [imgSrc, setImgSrc] = useState('');
    const [isWishlisted, setIsWishlisted] = useState(false);
    const [wishlistSaving, setWishlistSaving] = useState(false);
    const [wishlistError, setWishlistError] = useState('');

    useEffect(() => {
        let isMounted = true;

        const loadProduct = async () => {
            setLoading(true);
            setError(null);
            try {
                const data = await fetchProductById(id);
                if (isMounted) {
                    const prod = data.product || data;
                    setProduct(prod);
                    setImgSrc(prod.image || DEFAULT_IMAGE);
                }

                try {
                    const wishData = await fetchWishlist();
                    if (isMounted && wishData.wishlist) {
                        const isInWishlist = wishData.wishlist.some(item => (item._id || item) === id);
                        setIsWishlisted(isInWishlist);
                    }
                } catch {
                }
            } catch (err) {
                console.error('Failed to fetch product details:', err);
                if (isMounted) {
                    if (err.response?.status === 404) {
                        setError('Product not found.');
                    } else if (err.response?.status === 400) {
                        setError('Invalid product ID.');
                    } else {
                        setError('Something went wrong while loading product details.');
                    }
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        if (id) {
            loadProduct();
        }

        return () => {
            isMounted = false;
        };
    }, [id]);

    const handleWishlistToggle = async () => {
        if (wishlistSaving) return;
        setWishlistSaving(true);
        setWishlistError('');

        try {
            if (isWishlisted) {
                await removeFromWishlist(id);
                setIsWishlisted(false);
                if (onWishlistCountChange) {
                    const wishData = await fetchWishlist().catch(() => null);
                    if (wishData) onWishlistCountChange(wishData.count);
                }
            } else {
                await addToWishlist(id);
                setIsWishlisted(true);
                if (onWishlistCountChange) {
                    const wishData = await fetchWishlist().catch(() => null);
                    if (wishData) onWishlistCountChange(wishData.count);
                }
            }
        } catch (err) {
            console.error('Failed to toggle wishlist:', err);
            if (err.response?.status === 401) {
                setWishlistError('Please login to save to wishlist');
                setTimeout(() => navigate('/login'), 1500);
            } else if (err.response?.status === 409) {
                setIsWishlisted(true);
            } else {
                setWishlistError('Unable to update wishlist. Please try again.');
                setTimeout(() => setWishlistError(''), 3000);
            }
        } finally {
            setWishlistSaving(false);
        }
    };

    const handleAddToCart = async () => {
        if (isOutOfStock || isItemLoading(id)) return;
        setCartError('');
        setCartNotification('');

        try {
            const currentInCart = getItemQuantity(id);
            const targetQty = currentInCart > 0 ? currentInCart + quantity : quantity;
            
            if (currentInCart === 0) {
                await addToCart(id);
                if (targetQty > 1) {
                    await updateQuantity(id, targetQty);
                }
            } else {
                await updateQuantity(id, targetQty);
            }

            setCartNotification(`🛒 ${product.name} (x${quantity}) added to cart!`);
            setTimeout(() => {
                setCartNotification('');
            }, 3500);
        } catch (err) {
            const msg = err.message || 'Unable to add to cart';
            if (msg.toLowerCase().includes('unauthorized') || msg.toLowerCase().includes('token')) {
                setCartError('Please login to add to cart');
                setTimeout(() => navigate('/login'), 1500);
            } else {
                setCartError(msg);
                setTimeout(() => setCartError(''), 3500);
            }
        }
    };

    if (loading) {
        return (
            <div className="main-content">
                <div className="state-container loading-container">
                    <div className="spinner spinner-dark"></div>
                    <p className="state-message">Loading product details...</p>
                </div>
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="main-content">
                <div className="state-container error-container">
                    <div className="error-icon">⚠️</div>
                    <p className="state-message error-message">{error || 'Product not found.'}</p>
                    <Link to="/products" className="btn-primary" style={{ maxWidth: '200px', marginTop: '1rem' }}>
                        ← Back to Products
                    </Link>
                </div>
            </div>
        );
    }

    const isOutOfStock = product.stock <= 0;
    const maxQty = Math.min(product.stock, 10);

    return (
        <div className="main-content product-details-wrapper">
            <div className="product-details-container">
                <div className="details-nav-breadcrumb">
                    <Link to="/products" className="btn-back">
                        ← Back to Products
                    </Link>
                    <span className="breadcrumb-separator">/</span>
                    <span className="breadcrumb-category">{product.category}</span>
                    <span className="breadcrumb-separator">/</span>
                    <span className="breadcrumb-current">{product.name}</span>
                </div>

                {cartNotification && (
                    <div className="alert alert-success cart-toast">
                        <span>{cartNotification}</span>
                        <Link to="/cart" style={{ marginLeft: '1rem', color: '#10b981', fontWeight: 600, textDecoration: 'underline' }}>
                            View Cart →
                        </Link>
                    </div>
                )}

                {cartError && (
                    <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>
                        <span>⚠️ {cartError}</span>
                    </div>
                )}

                <div className="product-details-card">
                    <div className="details-image-section">
                        <img
                            src={imgSrc || DEFAULT_IMAGE}
                            alt={product.name}
                            className="details-image"
                            onError={() => setImgSrc(DEFAULT_IMAGE)}
                        />
                        <span className="details-category-pill">{product.category}</span>
                    </div>

                    <div className="details-info-section">
                        <span className="details-category-sub">{product.category}</span>
                        <h1 className="details-title">{product.name}</h1>

                        <div className="details-price-row">
                            <span className="details-price">₹{Number(product.price).toLocaleString('en-IN')}</span>
                            <span className={`details-stock-badge ${isOutOfStock ? 'stock-empty' : product.stock < 5 ? 'stock-low' : 'stock-available'}`}>
                                {isOutOfStock ? 'Out of stock' : `${product.stock} units left in stock`}
                            </span>
                        </div>

                        <div className="details-divider"></div>

                        <div className="details-description-block">
                            <h4>Description</h4>
                            <p className="details-description">{product.description}</p>
                        </div>

                        <div className="details-divider"></div>

                        <div className="details-actions">
                            {!isOutOfStock && (
                                <div className="quantity-selector">
                                    <label htmlFor="quantity-input">Quantity:</label>
                                    <div className="quantity-controls">
                                        <button
                                            type="button"
                                            className="qty-btn"
                                            onClick={() => setQuantity(q => Math.max(1, q - 1))}
                                            disabled={quantity <= 1 || isItemLoading(id)}
                                        >
                                            -
                                        </button>
                                        <input
                                            id="quantity-input"
                                            type="number"
                                            className="qty-input"
                                            value={quantity}
                                            onChange={(e) => {
                                                const val = parseInt(e.target.value, 10);
                                                if (!isNaN(val)) {
                                                    setQuantity(Math.max(1, Math.min(val, maxQty)));
                                                }
                                            }}
                                            min="1"
                                            max={maxQty}
                                            disabled={isItemLoading(id)}
                                        />
                                        <button
                                            type="button"
                                            className="qty-btn"
                                            onClick={() => setQuantity(q => Math.min(maxQty, q + 1))}
                                            disabled={quantity >= maxQty || isItemLoading(id)}
                                        >
                                            +
                                        </button>
                                    </div>
                                </div>
                            )}

                            <button
                                type="button"
                                className="btn-primary btn-add-cart"
                                onClick={handleAddToCart}
                                disabled={isOutOfStock || isItemLoading(id)}
                            >
                                <span className="cart-icon">🛒</span>
                                {isItemLoading(id) ? 'Adding...' : isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
                            </button>

                            <button
                                type="button"
                                className={`btn-wishlist-action ${isWishlisted ? 'wishlisted' : ''}`}
                                style={{ padding: '0.85rem 1.25rem', fontSize: '1rem', minWidth: '160px' }}
                                onClick={handleWishlistToggle}
                                disabled={wishlistSaving}
                            >
                                {wishlistSaving ? '⏳ Saving...' : isWishlisted ? '♥ In Wishlist' : '♡ Add to Wishlist'}
                            </button>
                        </div>

                        {wishlistError && (
                            <div className="product-card-error" style={{ marginTop: '0.5rem' }}>
                                {wishlistError}
                            </div>
                        )}

                        <div className="details-perks">
                            <div className="perk-item">
                                <span className="perk-icon">🚚</span>
                                <div>
                                    <strong>Fast Delivery</strong>
                                    <p>Ships within 24–48 hours</p>
                                </div>
                            </div>
                            <div className="perk-item">
                                <span className="perk-icon">🛡️</span>
                                <div>
                                    <strong>100% Genuine</strong>
                                    <p>Verified ShopKart quality guarantee</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ProductDetails;
