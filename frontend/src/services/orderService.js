import api from './api';

export const createPaymentOrder = async (shippingAddress) => {
    const response = await api.post('/orders/create-payment-order', {
        shippingAddress
    });
    return response.data;
};

export const verifyPayment = async (paymentData) => {
    const response = await api.post('/orders/verify-payment', paymentData);
    return response.data;
};

export const fetchOrders = async () => {
    const response = await api.get('/orders');
    return response.data;
};

export const fetchOrderById = async (orderId) => {
    const response = await api.get(`/orders/${orderId}`);
    return response.data;
};

export const updateOrderStatus = async (orderId, status) => {
    const response = await api.patch(`/orders/${orderId}/status`, { status });
    return response.data;
};

export const getTestSignature = async (razorpay_order_id, razorpay_payment_id) => {
    const response = await api.post('/orders/test-signature', {
        razorpay_order_id,
        razorpay_payment_id
    });
    return response.data;
};
