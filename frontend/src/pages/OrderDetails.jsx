import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchOrderById, updateOrderStatus } from '../services/orderService';

function OrderDetails() {
    const { id } = useParams();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [updatingStatus, setUpdatingStatus] = useState(false);

    useEffect(() => {
        const load = async () => {
            try {
                const res = await fetchOrderById(id);
                if (res.success && res.order) {
                    setOrder(res.order);
                } else {
                    setError('Unable to load order.');
                }
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to fetch order details.');
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            load();
        }
    }, [id]);

    const handleStatusAdvance = async (newStatus) => {
        setUpdatingStatus(true);
        try {
            const res = await updateOrderStatus(order._id, newStatus);
            if (res.success && res.order) {
                setOrder(res.order);
            }
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to update order status');
        } finally {
            setUpdatingStatus(false);
        }
    };

    if (loading) {
        return (
            <div className="main-content">
                <div className="state-container loading-container">
                    <div className="spinner spinner-dark"></div>
                    <p className="state-message">Loading order details...</p>
                </div>
            </div>
        );
    }

    if (error || !order) {
        return (
            <div className="main-content">
                <div className="state-container error-container">
                    <div className="error-icon">⚠️</div>
                    <p className="state-message error-message">{error || 'Order not found'}</p>
                    <Link to="/orders" className="btn-primary btn-retry">
                        Back to Orders
                    </Link>
                </div>
            </div>
        );
    }

    const steps = ['PLACED', 'CONFIRMED', 'SHIPPED', 'DELIVERED'];
    const currentStepIndex = steps.indexOf(order.status);

    const dateFormatted = new Date(order.createdAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });

    return (
        <div className="main-content order-details-page-container">
            <div className="order-details-container">
                <div className="order-details-header">
                    <div>
                        <Link to="/orders" className="back-link">
                            ← Back to Orders
                        </Link>
                        <h1>Order #{order._id}</h1>
                        <p className="order-details-subtitle">Placed on {dateFormatted}</p>
                    </div>

                    <div className="order-badges-top">
                        <span className={`status-badge status-${(order.status || '').toLowerCase().replace('_', '-')}`}>
                            {order.status}
                        </span>
                        <span className={`status-badge status-${(order.paymentStatus || '').toLowerCase()}`}>
                            {order.paymentStatus}
                        </span>
                    </div>
                </div>

                <div className="order-tracker-card">
                    <h3 className="tracker-title">Order Status Tracker</h3>
                    <div className="tracker-steps">
                        {steps.map((step, idx) => {
                            const isCompleted = currentStepIndex >= idx;
                            const isCurrent = currentStepIndex === idx;

                            return (
                                <div
                                    key={step}
                                    className={`tracker-step ${isCompleted ? 'step-completed' : ''} ${isCurrent ? 'step-current' : ''}`}
                                >
                                    <div className="step-circle">{isCompleted ? '✓' : idx + 1}</div>
                                    <span className="step-label">{step}</span>
                                </div>
                            );
                        })}
                    </div>

                    <div className="tracker-controls">
                        <span className="controls-label">Admin/Test Status Control:</span>
                        <div className="controls-buttons">
                            {steps.map((st) => (
                                <button
                                    key={st}
                                    type="button"
                                    className={`btn-step-advance ${order.status === st ? 'active' : ''}`}
                                    disabled={updatingStatus || order.status === st}
                                    onClick={() => handleStatusAdvance(st)}
                                >
                                    Set {st}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="order-details-grid">

                    <div className="order-details-card">
                        <h2>Order Items ({order.items?.length || 0})</h2>
                        <div className="order-details-items-list">
                            {order.items?.map((item) => {
                                const lineTotal = Number(item.price || 0) * Number(item.quantity || 1);
                                return (
                                    <div key={item._id || item.product} className="details-item-row">
                                        {item.image && (
                                            <img
                                                src={item.image}
                                                alt={item.name}
                                                className="details-item-thumb"
                                                onError={(e) => { e.target.style.display = 'none'; }}
                                            />
                                        )}
                                        <div className="details-item-meta">
                                            <span className="details-item-name">{item.name}</span>
                                            <span className="details-item-unit">
                                                ₹{Number(item.price || 0).toLocaleString('en-IN')} × {item.quantity}
                                            </span>
                                        </div>
                                        <span className="details-item-total">
                                            ₹{lineTotal.toLocaleString('en-IN')}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="summary-divider"></div>

                        <div className="summary-row summary-total-row">
                            <span className="total-label">Total Paid:</span>
                            <span className="total-value">₹{Number(order.totalAmount || 0).toLocaleString('en-IN')}</span>
                        </div>
                    </div>

                    <div className="order-details-sidebar">
                        <div className="order-details-card">
                            <h2>Delivery Details</h2>
                            {order.shippingAddress ? (
                                <div className="shipping-box">
                                    <p className="shipping-recipient">
                                        <strong>{order.shippingAddress.fullName}</strong>
                                    </p>
                                    <p className="shipping-phone">📞 {order.shippingAddress.phone}</p>
                                    <p className="shipping-street">{order.shippingAddress.addressLine1}</p>
                                    <p className="shipping-city">
                                        {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}
                                    </p>
                                </div>
                            ) : (
                                <p className="text-muted">No shipping address recorded.</p>
                            )}
                        </div>

                        <div className="order-details-card">
                            <h2>Payment Information</h2>
                            <div className="payment-info-list">
                                <div className="payment-row">
                                    <span className="payment-label">Status:</span>
                                    <span className="status-badge status-paid">{order.paymentStatus}</span>
                                </div>
                                <div className="payment-row">
                                    <span className="payment-label">Method:</span>
                                    <span>Razorpay Test Gateway</span>
                                </div>
                                {order.razorpayOrderId && (
                                    <div className="payment-row">
                                        <span className="payment-label">Razorpay Order:</span>
                                        <span className="font-mono">{order.razorpayOrderId}</span>
                                    </div>
                                )}
                                {order.razorpayPaymentId && (
                                    <div className="payment-row">
                                        <span className="payment-label">Payment ID:</span>
                                        <span className="font-mono">{order.razorpayPaymentId}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default OrderDetails;
