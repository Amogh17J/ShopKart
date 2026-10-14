import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { fetchOrders, updateOrderStatus } from '../services/orderService';

function Orders({ user }) {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [updatingStatusId, setUpdatingStatusId] = useState(null);

    const loadOrders = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const data = await fetchOrders();
            setOrders(data.orders || []);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load your orders.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (user) {
            loadOrders();
        } else {
            setLoading(false);
        }
    }, [user, loadOrders]);

    const handleStatusChange = async (orderId, newStatus) => {
        setUpdatingStatusId(orderId);
        try {
            const res = await updateOrderStatus(orderId, newStatus);
            if (res.success && res.order) {
                setOrders((prev) =>
                    prev.map((ord) => (ord._id === orderId ? { ...ord, status: res.order.status } : ord))
                );
            }
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to update order status');
        } finally {
            setUpdatingStatusId(null);
        }
    };

    if (!user) {
        return (
            <div className="main-content">
                <div className="state-container empty-container cart-empty-box">
                    <div className="empty-icon">🔒</div>
                    <h2 className="state-message empty-title">Authentication Required</h2>
                    <p className="empty-subtext">Please sign in to view your order history.</p>
                    <Link to="/login" className="btn-primary btn-browse-products">
                        Login Now
                    </Link>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="main-content">
                <div className="state-container loading-container">
                    <div className="spinner spinner-dark"></div>
                    <p className="state-message">Loading your orders...</p>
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
                    <button type="button" className="btn-primary btn-retry" onClick={loadOrders}>
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    if (orders.length === 0) {
        return (
            <div className="main-content">
                <div className="state-container empty-container orders-empty-box">
                    <div className="empty-icon">📦</div>
                    <h2 className="state-message empty-title">You have not placed any orders yet.</h2>
                    <p className="empty-subtext">When you make a purchase, your orders will appear here.</p>
                    <Link to="/products" className="btn-primary btn-browse-products">
                        Start Shopping
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="main-content orders-page-container">
            <div className="orders-container">
                <div className="orders-header">
                    <div>
                        <h1>My Orders</h1>
                        <p className="orders-subtitle">
                            You have placed {orders.length} {orders.length === 1 ? 'order' : 'orders'}
                        </p>
                    </div>
                    <Link to="/products" className="btn-continue-shopping">
                        ← Continue Shopping
                    </Link>
                </div>

                <div className="orders-list">
                    {orders.map((order) => {
                        const dateFormatted = new Date(order.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                        });

                        const statusClass = (order.status || 'PENDING_PAYMENT').toLowerCase().replace('_', '-');

                        return (
                            <div key={order._id} className="order-card">
                                <div className="order-card-header">
                                    <div className="order-meta">
                                        <span className="order-id-label">Order #{order._id}</span>
                                        <span className="order-date">{dateFormatted}</span>
                                    </div>
                                    <div className="order-badges">
                                        <span className={`status-badge status-${statusClass}`}>
                                            {order.status}
                                        </span>
                                        <span className={`status-badge status-${(order.paymentStatus || 'PENDING').toLowerCase()}`}>
                                            Payment: {order.paymentStatus}
                                        </span>
                                    </div>
                                </div>

                                <div className="order-card-items">
                                    {order.items?.map((item) => (
                                        <div key={item._id || item.product} className="order-item-row">
                                            {item.image && (
                                                <img
                                                    src={item.image}
                                                    alt={item.name}
                                                    className="order-item-img"
                                                    onError={(e) => { e.target.style.display = 'none'; }}
                                                />
                                            )}
                                            <div className="order-item-info">
                                                <span className="order-item-name">{item.name}</span>
                                                <span className="order-item-sub">
                                                    Quantity: {item.quantity} × ₹{Number(item.price || 0).toLocaleString('en-IN')}
                                                </span>
                                            </div>
                                            <span className="order-item-price">
                                                ₹{(Number(item.price || 0) * Number(item.quantity || 1)).toLocaleString('en-IN')}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                <div className="order-card-footer">
                                    <div className="order-total-block">
                                        <span className="order-total-label">Total:</span>
                                        <span className="order-total-val">
                                            ₹{Number(order.totalAmount || 0).toLocaleString('en-IN')}
                                        </span>
                                    </div>

                                    <div className="order-status-progression">
                                        <label htmlFor={`status-select-${order._id}`} className="progression-label">
                                            Update Status (Bonus):
                                        </label>
                                        <select
                                            id={`status-select-${order._id}`}
                                            className="status-dropdown"
                                            value={order.status}
                                            disabled={updatingStatusId === order._id}
                                            onChange={(e) => handleStatusChange(order._id, e.target.value)}
                                        >
                                            <option value="PLACED">PLACED</option>
                                            <option value="CONFIRMED">CONFIRMED</option>
                                            <option value="SHIPPED">SHIPPED</option>
                                            <option value="DELIVERED">DELIVERED</option>
                                        </select>
                                    </div>

                                    <div className="order-card-actions">
                                        <Link to={`/orders/${order._id}`} className="btn-secondary btn-view-details">
                                            View Details →
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

export default Orders;
