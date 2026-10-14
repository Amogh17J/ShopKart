import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import WishlistCard from '../components/WishlistCard';
import { fetchWishlist, removeFromWishlist } from '../services/wishlistService';

function Wishlist({ onWishlistCountChange }) {
    const [wishlistItems, setWishlistItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [removingId, setRemovingId] = useState(null);
    const navigate = useNavigate();

    const loadWishlist = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await fetchWishlist();
            const items = data.wishlist || [];
            setWishlistItems(items);
            if (onWishlistCountChange) onWishlistCountChange(items.length);
        } catch (err) {
            console.error('Failed to load wishlist:', err);
            if (err.response?.status === 401) {
                navigate('/login');
                return;
            }
            setError('Unable to load wishlist.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let isMounted = true;

        const init = async () => {
            try {
                const data = await fetchWishlist();
                if (isMounted) {
                    const items = data.wishlist || [];
                    setWishlistItems(items);
                    if (onWishlistCountChange) onWishlistCountChange(items.length);
                }
            } catch (err) {
                if (isMounted) {
                    if (err.response?.status === 401) {
                        navigate('/login');
                        return;
                    }
                    setError('Unable to load wishlist.');
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        init();

        return () => {
            isMounted = false;
        };
    }, [navigate, onWishlistCountChange]);

    const handleRemove = async (productId) => {
        if (removingId) return;
        setRemovingId(productId);
        try {
            await removeFromWishlist(productId);
            setWishlistItems((prevItems) => {
                const updated = prevItems.filter((item) => item._id !== productId);
                if (onWishlistCountChange) onWishlistCountChange(updated.length);
                return updated;
            });
        } catch (err) {
            console.error('Failed to remove from wishlist:', err);
            alert('Failed to remove product from wishlist. Please try again.');
        } finally {
            setRemovingId(null);
        }
    };

    if (loading) {
        return (
            <div className="main-content">
                <div className="state-container loading-container">
                    <div className="spinner spinner-dark"></div>
                    <p className="state-message">Loading your wishlist...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="main-content">
                <div className="state-container error-container">
                    <div className="error-icon">⚠️</div>
                    <p className="state-message error-message">{error}</p>
                    <button
                        type="button"
                        className="btn-primary btn-retry"
                        onClick={loadWishlist}
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    if (wishlistItems.length === 0) {
        return (
            <div className="main-content">
                <div className="state-container empty-container wishlist-empty-box">
                    <div className="empty-icon heart-empty-icon">❤️</div>
                    <h2 className="state-message empty-title">Your wishlist is empty ❤️</h2>
                    <p className="empty-subtext">Save products you love and find them here later.</p>
                    <Link to="/products" className="btn-primary btn-browse-products">
                        Browse Products
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="main-content wishlist-page-container">
            <div className="wishlist-container">
                <div className="wishlist-header">
                    <div className="wishlist-header-content">
                        <h1>My Wishlist</h1>
                        <p>
                            {wishlistItems.length} {wishlistItems.length === 1 ? 'product' : 'products'} saved
                        </p>
                    </div>
                    <Link to="/products" className="btn-continue-shopping">
                        ← Continue Shopping
                    </Link>
                </div>

                <div className="product-grid wishlist-grid">
                    {wishlistItems.map((product) => (
                        <WishlistCard
                            key={product._id}
                            product={product}
                            onRemove={handleRemove}
                            removing={removingId === product._id}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}

export default Wishlist;
