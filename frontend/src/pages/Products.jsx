import React, { useState, useEffect } from 'react';
import ProductCard from '../components/ProductCard';
import SearchBar from '../components/SearchBar';
import { fetchProducts } from '../services/productService';
import { fetchWishlist } from '../services/wishlistService';

function Products({ user, onWishlistCountChange }) {
    const [products, setProducts] = useState([]);
    const [wishlistIds, setWishlistIds] = useState(new Set());
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [selectedSort, setSelectedSort] = useState('');

    useEffect(() => {
        let isMounted = true;
        const loadUserWishlist = async () => {
            try {
                const data = await fetchWishlist();
                if (isMounted && data.wishlist) {
                    const ids = new Set(data.wishlist.map(item => item._id));
                    setWishlistIds(ids);
                    if (onWishlistCountChange) {
                        onWishlistCountChange(ids.size);
                    }
                }
            } catch {
            }
        };

        loadUserWishlist();

        return () => {
            isMounted = false;
        };
    }, [user, onWishlistCountChange]);

    const loadProducts = async (search, category, sort) => {
        setLoading(true);
        setError(null);
        try {
            const params = {};
            if (search && search.trim()) {
                params.search = search.trim();
            }
            if (category && category.trim()) {
                params.category = category.trim();
            }
            if (sort && sort.trim()) {
                params.sort = sort.trim();
            }

            const data = await fetchProducts(params);
            setProducts(data.products || []);
        } catch (err) {
            console.error('Failed to load products:', err);
            setError('Something went wrong while loading products.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const handler = setTimeout(() => {
            loadProducts(searchTerm, selectedCategory, selectedSort);
        }, 300);

        return () => {
            clearTimeout(handler);
        };
    }, [searchTerm, selectedCategory, selectedSort]);

    const handleResetFilters = () => {
        setSearchTerm('');
        setSelectedCategory('');
        setSelectedSort('');
    };

    const handleWishlistChange = (productId, isAdded) => {
        setWishlistIds(prev => {
            const next = new Set(prev);
            if (isAdded) {
                next.add(productId);
            } else {
                next.delete(productId);
            }
            if (onWishlistCountChange) {
                onWishlistCountChange(next.size);
            }
            return next;
        });
    };

    return (
        <div className="main-content products-page-container">
            <div className="products-container">
                <div className="catalog-header">
                    <div className="catalog-header-text">
                        <h2>Explore ShopKart Catalog</h2>
                        <p>Browse our curated range of electronics, fashion, books, and home essentials.</p>
                    </div>
                </div>

                <SearchBar
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                    selectedCategory={selectedCategory}
                    onCategoryChange={setSelectedCategory}
                    selectedSort={selectedSort}
                    onSortChange={setSelectedSort}
                    onResetFilters={handleResetFilters}
                />

                {loading ? (
                    <div className="state-container loading-container">
                        <div className="spinner spinner-dark"></div>
                        <p className="state-message">Loading products...</p>
                    </div>
                ) : error ? (
                    <div className="state-container error-container">
                        <div className="error-icon">⚠️</div>
                        <p className="state-message error-message">{error}</p>
                        <button
                            type="button"
                            className="btn-primary btn-retry"
                            onClick={() => loadProducts(searchTerm, selectedCategory, selectedSort)}
                        >
                            Try Again
                        </button>
                    </div>
                ) : products.length === 0 ? (
                    <div className="state-container empty-container">
                        <div className="empty-icon">📦</div>
                        <p className="state-message empty-message">No products found.</p>
                        <p className="empty-subtext">Try changing your search keywords or clearing your category filters.</p>
                        {(searchTerm || selectedCategory || selectedSort) && (
                            <button
                                type="button"
                                className="btn-primary btn-reset"
                                onClick={handleResetFilters}
                            >
                                Clear All Filters
                            </button>
                        )}
                    </div>
                ) : (
                    <>
                        <div className="products-results-info">
                            <span>Showing <strong>{products.length}</strong> {products.length === 1 ? 'product' : 'products'}</span>
                            {selectedCategory && (
                                <span className="active-filter-badge">
                                    Category: {selectedCategory}
                                </span>
                            )}
                        </div>

                        <div className="product-grid">
                            {products.map((product) => (
                                <ProductCard
                                    key={product._id}
                                    product={product}
                                    isInitiallyWishlisted={wishlistIds.has(product._id)}
                                    onWishlistChange={handleWishlistChange}
                                />
                            ))}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

export default Products;
