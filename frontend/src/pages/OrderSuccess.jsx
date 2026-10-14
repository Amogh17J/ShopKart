import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchOrderById } from '../services/orderService';

function OrderSuccess() {
    const { id } = useParams();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const loadOrder = async () => {
            try {
                const res = await fetchOrderById(id);
                if (res.success && res.order) {
                    setOrder(res.order);
                } else {
                    setError('Unable to load order details.');
                }
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to load order confirmation.');
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            loadOrder();
        }
    }, [id]);

    if (loading) {
        return (
            <div className="main-content">
                <div className="state-container loading-container">
                    <div className="spinner spinner-dark"></div>
                    <p className="state-message">Loading confirmation...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="main-content order-success-container">
            <div className="order-success-card">
                <div className="success-icon-wrapper">
                    <div className="success-check-badge">✓</div>
                </div>

                <h1 className="success-title">Order Placed Successfully!</h1>
                <p className="success-subtitle">
                    Thank you for your purchase. Your payment has been verified and your order is confirmed.
                </p>

                {error ? (
                    <div className="alert alert-warning">
                        <span>Notice: Order reference #{id} was created, but details could not be loaded ({error}).</span>
                    </div>
                ) : order ? (
                    <div className="success-order-summary">
                        <div className="summary-info-grid">
                            <div className="info-item">
                                <span className="info-label">Order ID:</span>
                                <span className="info-value order-id-value">{order._id}</span>
                            </div>
                            <div className="info-item">
                                <span className="info-label">Total Amount:</span>
                                <span className="info-value total-highlight">₹{Number(order.totalAmount || 0).toLocaleString('en-IN')}</span>
                            </div>
                            <div className="info-item">
                                <span className="info-label">Order Status:</span>
                                <span className="status-badge status-placed">{order.status || 'PLACED'}</span>
                            </div>
                            <div className="info-item">
                                <span className="info-label">Payment Status:</span>
                                <span className="status-badge status-paid">{order.paymentStatus || 'PAID'}</span>
                            </div>
                            {order.razorpayPaymentId && (
                                <div className="info-item">
                                    <span className="info-label">Payment ID:</span>
                                    <span className="info-value font-mono">{order.razorpayPaymentId}</span>
                                </div>
                            )}
                        </div>

                        {order.shippingAddress && (
                            <div className="success-shipping-info">
                                <h3>Delivery Address</h3>
                                <p className="shipping-text">
                                    <strong>{order.shippingAddress.fullName}</strong> ({order.shippingAddress.phone})
                                    <br />
                                    {order.shippingAddress.addressLine1}, {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}
                                </p>
                            </div>
                        )}

                        <div className="success-items-list">
                            <h3>Items Ordered ({order.items?.length || 0})</h3>
                            {order.items?.map((item) => (
                                <div key={item._id || item.product} className="success-item-row">
                                    <div className="success-item-name-qty">
                                        <span className="success-item-name">{item.name}</span>
                                        <span className="success-item-qty">Qty: {item.quantity}</span>
                                    </div>
                                    <span className="success-item-price">
                                        ₹{(Number(item.price || 0) * Number(item.quantity || 1)).toLocaleString('en-IN')}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : null}

                <div className="success-actions">
                    <Link to="/orders" className="btn-primary btn-view-orders">
                        View My Orders
                    </Link>
                    <Link to="/products" className="btn-secondary btn-continue-shopping-alt">
                        Continue Shopping
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default OrderSuccess;
