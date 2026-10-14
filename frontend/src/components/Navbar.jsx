import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import api from '../services/api';
import { useCart } from '../context/CartContext';

const Navbar = ({ user, setUser, wishlistCount = 0 }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const { cartCount } = useCart();

    const handleLogout = async () => {
        try {
            await api.post('/customers/logout');
        } catch (err) {
            console.error('Logout error:', err);
        } finally {
            localStorage.removeItem('shopkart_token');
            if (setUser) setUser(null);
            navigate('/login');
        }
    };

    return (
        <nav className="navbar">
            <Link to="/products" className="nav-brand">
                <svg viewBox="0 0 24 24">
                    <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z"/>
                </svg>
                ShopKart
            </Link>

            <div className="nav-right">
                <Link 
                    to="/products" 
                    className={`nav-link ${location.pathname.startsWith('/products') ? 'active' : ''}`}
                >
                    Products
                </Link>

                <Link 
                    to="/wishlist" 
                    className={`nav-link nav-wishlist-link ${location.pathname === '/wishlist' ? 'active' : ''}`}
                >
                    <span className="nav-wishlist-text">
                        Wishlist {typeof wishlistCount === 'number' && wishlistCount > 0 ? `(${wishlistCount})` : ''}
                    </span>
                    {typeof wishlistCount === 'number' && wishlistCount > 0 && (
                        <span className="wishlist-nav-badge">{wishlistCount}</span>
                    )}
                </Link>

                <Link 
                    to="/cart" 
                    className={`nav-link nav-cart-link ${location.pathname === '/cart' ? 'active' : ''}`}
                >
                    <span className="nav-cart-text">
                        Cart {cartCount > 0 ? `(${cartCount})` : ''}
                    </span>
                    {cartCount > 0 && (
                        <span className="cart-nav-badge">{cartCount}</span>
                    )}
                </Link>

                {user ? (
                    <>
                        <Link 
                            to="/orders" 
                            className={`nav-link nav-orders-link ${location.pathname.startsWith('/orders') ? 'active' : ''}`}
                        >
                            Orders
                        </Link>
                        <span className="user-badge">
                            👤 {user.fullName || user.email}
                        </span>
                        <Link 
                            to="/home" 
                            className={`nav-link ${location.pathname === '/home' ? 'active' : ''}`}
                        >
                            Profile
                        </Link>
                        <button onClick={handleLogout} className="btn-logout">
                            Logout
                        </button>
                    </>
                ) : (
                    <>
                        <Link 
                            to="/login" 
                            className={`nav-link ${location.pathname === '/login' ? 'active' : ''}`}
                        >
                            Login
                        </Link>
                        <Link 
                            to="/register" 
                            className={`nav-link ${location.pathname === '/register' ? 'active' : ''}`}
                        >
                            Register
                        </Link>
                    </>
                )}
            </div>
        </nav>
    );
};

export default Navbar;