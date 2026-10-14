import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

function Home({ setUser }) {
    const [customer, setCustomer] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        let isMounted = true;

        const fetchProfile = async () => {
            try {
                const response = await api.get('/customers/me');
                const data = response.data.customer || response.data.data || response.data;
                if (isMounted) {
                    setCustomer(data);
                    if (setUser) setUser(data);
                }
            } catch {
                if (isMounted) {
                    if (setUser) setUser(null);
                    navigate('/login');
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchProfile();

        return () => {
            isMounted = false;
        };
    }, [navigate, setUser]);

    const handleLogout = async () => {
        try {
            await api.post('/customers/logout');
        } catch (err) {
            console.error('Logout error:', err);
        } finally {
            if (setUser) setUser(null);
            navigate('/login');
        }
    };

    if (loading) {
        return (
            <div className="main-content">
                <div className="loading-container">
                    <div className="spinner spinner-dark"></div>
                    <p>Loading customer profile...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="main-content">
            <div className="home-container">
                <div className="welcome-card">
                    <div>
                        <h1>Welcome, {customer?.fullName || 'Customer'}!</h1>
                        <p>Here is your ShopKart account overview</p>
                    </div>
                    <button
                        onClick={() => navigate('/products')}
                        className="btn-browse-catalog"
                    >
                        Browse Products 🛒
                    </button>
                </div>

                <div className="profile-card">
                    <div className="profile-header">
                        <h3>Customer Information</h3>
                        <span className="status-badge">● Active Account</span>
                    </div>

                    <div className="profile-grid">
                        <div className="profile-item">
                            <label>Full Name</label>
                            <p>{customer?.fullName || 'N/A'}</p>
                        </div>

                        <div className="profile-item">
                            <label>Email Address</label>
                            <p>{customer?.email || 'N/A'}</p>
                        </div>

                        <div className="profile-item">
                            <label>Phone Number</label>
                            <p>{customer?.phone || 'N/A'}</p>
                        </div>

                        <div className="profile-item">
                            <label>Customer ID</label>
                            <p>{customer?._id || 'N/A'}</p>
                        </div>
                    </div>

                    <div style={{ marginTop: '2rem', textAlign: 'right' }}>
                        <button onClick={handleLogout} className="btn-logout" style={{ padding: '0.6rem 1.25rem' }}>
                            Logout from ShopKart
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Home;