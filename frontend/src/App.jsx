import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Register from './pages/Register';
import Login from './pages/Login';
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetails from './pages/ProductDetails';
import Wishlist from './pages/Wishlist';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import OrderDetails from './pages/OrderDetails';
import OrderSuccess from './pages/OrderSuccess';
import { CartProvider } from './context/CartContext';
import api from './services/api';
import { fetchWishlist } from './services/wishlistService';

function App() {
  const [user, setUser] = useState(null);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [initialChecking, setInitialChecking] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await api.get('/customers/me');
        const data = response.data.customer || response.data.data || response.data;
        setUser(data);

        try {
          const wishRes = await fetchWishlist();
          setWishlistCount(wishRes.count || 0);
        } catch {
          setWishlistCount(0);
        }
      } catch {
        setUser(null);
        setWishlistCount(0);
      } finally {
        setInitialChecking(false);
      }
    };

    checkAuth();
  }, []);

  const handleSetUser = async (newUser) => {
    setUser(newUser);
    if (newUser) {
      try {
        const wishRes = await fetchWishlist();
        setWishlistCount(wishRes.count || 0);
      } catch {
        setWishlistCount(0);
      }
    } else {
      setWishlistCount(0);
    }
  };

  if (initialChecking) {
    return (
      <div className="main-content">
        <div className="loading-container">
          <div className="spinner spinner-dark"></div>
          <p>Initializing ShopKart...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <CartProvider user={user}>
        <Navbar user={user} setUser={handleSetUser} wishlistCount={wishlistCount} />
        <Routes>
          <Route path="/" element={<Navigate to="/products" replace />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login setUser={handleSetUser} />} />
          <Route path="/home" element={<Home setUser={handleSetUser} />} />
          <Route path="/products" element={<Products user={user} onWishlistCountChange={setWishlistCount} />} />
          <Route path="/products/:id" element={<ProductDetails onWishlistCountChange={setWishlistCount} />} />
          <Route path="/wishlist" element={<Wishlist onWishlistCountChange={setWishlistCount} />} />
          <Route path="/cart" element={<Cart user={user} />} />
          <Route path="/checkout" element={<Checkout user={user} />} />
          <Route path="/orders" element={<Orders user={user} />} />
          <Route path="/orders/:id" element={<OrderDetails user={user} />} />
          <Route path="/order-success/:id" element={<OrderSuccess />} />
          <Route path="*" element={<Navigate to="/products" replace />} />
        </Routes>
      </CartProvider>
    </Router>
  );
}

export default App;