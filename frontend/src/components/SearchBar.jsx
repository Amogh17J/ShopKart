import React from 'react';

function SearchBar({
    searchTerm,
    onSearchChange,
    selectedCategory,
    onCategoryChange,
    selectedSort,
    onSortChange,
    onResetFilters
}) {
    const categories = [
        { label: 'All Categories', value: '' },
        { label: 'Electronics', value: 'Electronics' },
        { label: 'Fashion', value: 'Fashion' },
        { label: 'Books', value: 'Books' },
        { label: 'Home', value: 'Home' }
    ];

    const sortOptions = [
        { label: 'Default Sorting', value: '' },
        { label: 'Price: Low to High', value: 'price_asc' },
        { label: 'Price: High to Low', value: 'price_desc' }
    ];

    const hasActiveFilters = Boolean(searchTerm || selectedCategory || selectedSort);

    return (
        <div className="filter-bar">

            <div className="search-input-wrapper">
                <span className="search-icon">🔍</span>
                <input
                    type="text"
                    className="search-input"
                    placeholder="Search products..."
                    value={searchTerm}
                    onChange={(e) => onSearchChange(e.target.value)}
                    id="search-products-input"
                />
                {searchTerm && (
                    <button
                        type="button"
                        className="clear-search-btn"
                        onClick={() => onSearchChange('')}
                        title="Clear search"
                    >
                        ×
                    </button>
                )}
            </div>

            <div className="filter-controls-group">

                <div className="select-wrapper">
                    <label htmlFor="category-select" className="filter-label">Category:</label>
                    <select
                        id="category-select"
                        className="filter-select"
                        value={selectedCategory}
                        onChange={(e) => onCategoryChange(e.target.value)}
                    >
                        {categories.map((cat) => (
                            <option key={cat.value || 'all'} value={cat.value}>
                                {cat.label}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="select-wrapper">
                    <label htmlFor="sort-select" className="filter-label">Sort By:</label>
                    <select
                        id="sort-select"
                        className="filter-select"
                        value={selectedSort}
                        onChange={(e) => onSortChange(e.target.value)}
                    >
                        {sortOptions.map((opt) => (
                            <option key={opt.value || 'default'} value={opt.value}>
                                {opt.label}
                            </option>
                        ))}
                    </select>
                </div>

                {hasActiveFilters && (
                    <button
                        type="button"
                        className="btn-reset-filter"
                        onClick={onResetFilters}
                    >
                        Reset Filters
                    </button>
                )}
            </div>
        </div>
    );
}

export default SearchBar;
