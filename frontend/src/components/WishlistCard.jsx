import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const DEFAULT_IMAGE = "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=600&q=80";

function WishlistCard({ product, onRemove, removing }) {
    const [imgSrc, setImgSrc] = useState(product?.image || DEFAULT_IMAGE);

    if (!product) return null;

    const isOutOfStock = product.stock <= 0;

    return (
        <div className="product-card wishlist-card">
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

                <div className="wishlist-card-actions">
                    <Link
                        to={`/products/${product._id}`}
                        className="btn-view-details"
                    >
                        View Details
                    </Link>

                    <button
                        type="button"
                        className="btn-remove-wishlist"
                        onClick={() => onRemove(product._id)}
                        disabled={removing}
                        title="Remove from Wishlist"
                        aria-label="Remove from Wishlist"
                    >
                        {removing ? "Removing..." : "Remove ♥"}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default WishlistCard;
