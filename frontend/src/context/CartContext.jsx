import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { fetchCart, addToCart as apiAddToCart, updateCartQuantity as apiUpdateQuantity, removeFromCart as apiRemoveFromCart } from '../services/cartService';

const CartContext = createContext(null);

export const CartProvider = ({ children, user }) => {
    const [cartItems, setCartItems] = useState([]);
    const [cartLoading, setCartLoading] = useState(false);
    const [cartError, setCartError] = useState(null);
    const [actionLoadingMap, setActionLoadingMap] = useState({});

    const refreshCart = useCallback(async () => {
        setCartLoading(true);
        setCartError(null);
        try {
            const data = await fetchCart();
            setCartItems(data.cart || []);
        } catch (err) {
            if (err.response?.status === 401) {
                setCartItems([]);
            } else {
                setCartError('Unable to load your cart.');
            }
        } finally {
            setCartLoading(false);
        }
    }, []);

    useEffect(() => {
        if (user) {
            refreshCart();
        } else {
            setCartItems([]);
            setCartError(null);
        }
    }, [user, refreshCart]);

    const setItemLoading = (productId, isLoading) => {
        setActionLoadingMap((prev) => ({
            ...prev,
            [productId]: isLoading
        }));
    };

    const addToCart = async (productId) => {
        setItemLoading(productId, true);
        try {
            const data = await apiAddToCart(productId);
            setCartItems(data.cart || []);
            return { success: true, message: data.message };
        } catch (err) {
            const message = err.response?.data?.message || 'Failed to add item to cart.';
            throw new Error(message);
        } finally {
            setItemLoading(productId, false);
        }
    };

    const updateQuantity = async (productId, quantity) => {
        setItemLoading(productId, true);
        try {
            const data = await apiUpdateQuantity(productId, quantity);
            setCartItems(data.cart || []);
            return { success: true, message: data.message };
        } catch (err) {
            const message = err.response?.data?.message || 'Failed to update quantity.';
            throw new Error(message);
        } finally {
            setItemLoading(productId, false);
        }
    };

    const removeFromCart = async (productId) => {
        setItemLoading(productId, true);
        try {
            const data = await apiRemoveFromCart(productId);
            setCartItems(data.cart || []);
            return { success: true, message: data.message };
        } catch (err) {
            const message = err.response?.data?.message || 'Failed to remove item from cart.';
            throw new Error(message);
        } finally {
            setItemLoading(productId, false);
        }
    };

    const cartCount = useMemo(() => {
        return cartItems.reduce((total, item) => total + (Number(item.quantity) || 0), 0);
    }, [cartItems]);

    const subtotal = useMemo(() => {
        return cartItems.reduce((total, item) => {
            const price = Number(item.product?.price) || 0;
            const quantity = Number(item.quantity) || 0;
            return total + price * quantity;
        }, 0);
    }, [cartItems]);

    const isInCart = useCallback((productId) => {
        return cartItems.some((item) => (item.product?._id || item.product) === productId);
    }, [cartItems]);

    const getItemQuantity = useCallback((productId) => {
        const found = cartItems.find((item) => (item.product?._id || item.product) === productId);
        return found ? found.quantity : 0;
    }, [cartItems]);

    const isItemLoading = useCallback((productId) => {
        return Boolean(actionLoadingMap[productId]);
    }, [actionLoadingMap]);

    const clearCart = useCallback(() => {
        setCartItems([]);
    }, []);

    const value = {
        cartItems,
        cartLoading,
        cartError,
        cartCount,
        subtotal,
        refreshCart,
        addToCart,
        updateQuantity,
        removeFromCart,
        isInCart,
        getItemQuantity,
        isItemLoading,
        clearCart
    };

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};
