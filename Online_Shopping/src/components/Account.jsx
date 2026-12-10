import { useState } from 'react';
import Navbar from './Navbar';
import { apiRequest } from '../api';
import { useAuth } from '../auth/authContext';
import './Checkout.css';

const Account = () => {
    const { login, user } = useAuth();
    const [profile, setProfile] = useState(() => user || {});
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const saveProfile = async (event) => {
        event.preventDefault();
        setError('');
        setMessage('');
        try {
            const result = await apiRequest('/auth/me', {
                method: 'PATCH',
                body: {
                    name: profile.name,
                    age: Number(profile.age),
                    address: profile.address,
                    mobile: profile.mobile
                }
            });
            login({ token: localStorage.getItem('auth-token'), user: result.user });
            setMessage('Profile updated successfully.');
        } catch (requestError) {
            setError(requestError.message);
        }
    };

    const savePassword = async (event) => {
        event.preventDefault();
        setError('');
        setMessage('');
        try {
            const result = await apiRequest('/auth/change-password', {
                method: 'POST',
                body: { currentPassword, newPassword }
            });
            setCurrentPassword('');
            setNewPassword('');
            setMessage(result.message);
        } catch (requestError) {
            setError(requestError.message);
        }
    };

    return (
        <div className="checkout-page">
            <Navbar cartCount={0} />
            <main className="checkout-content">
                <h1>My Account</h1>
                {message && <p role="status">{message}</p>}
                {error && <p role="alert" className="payment-error">{error}</p>}
                <form className="checkout-form" onSubmit={saveProfile}>
                    <h2>Profile Details</h2>
                    <div className="checkout-grid">
                        <label>Name<input value={profile.name || ''} onChange={(event) => setProfile({ ...profile, name: event.target.value })} required /></label>
                        <label>Age<input type="number" min="1" max="120" value={profile.age || ''} onChange={(event) => setProfile({ ...profile, age: event.target.value })} required /></label>
                        <label>Email address<input value={profile.email || ''} readOnly /></label>
                        <label>Mobile<input value={profile.mobile || ''} onChange={(event) => setProfile({ ...profile, mobile: event.target.value })} required /></label>
                        <label className="full-width">Address<input value={profile.address || ''} onChange={(event) => setProfile({ ...profile, address: event.target.value })} required /></label>
                    </div>
                    <button type="submit" className="place-order-button">Save profile</button>
                </form>
                <form className="checkout-form" onSubmit={savePassword}>
                    <h2>Change Password</h2>
                    <div className="checkout-grid">
                        <label>Current password<input type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required /></label>
                        <label>New password<input type="password" minLength="8" pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{8,}" title="Use uppercase, lowercase, and a number" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required /></label>
                    </div>
                    <button type="submit" className="place-order-button">Change password</button>
                </form>
            </main>
        </div>
    );
};

export default Account;
