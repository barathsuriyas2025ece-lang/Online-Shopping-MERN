
import { useState } from 'react';
import './Login.css';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api';
import { useAuth } from '../auth/authContext';

const Login = () => {
    const [password, setPassword] = useState("");
    const [email, setEmail] = useState("");
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const navigate = useNavigate();
    const { login } = useAuth();

    const register = async (event) => {
        event.preventDefault();
        setError('');
        setIsSubmitting(true);

        const formData = new FormData(event.currentTarget);
        try {
            const result = await apiRequest('/auth/register', {
                method: 'POST',
                body: {
                    name: formData.get('name'),
                    age: Number(formData.get('age')),
                    address: formData.get('address'),
                    mobile: formData.get('mobile'),
                    email,
                    password
                }
            });
            login(result);
            navigate('/welcome');
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <main className="auth-page">
            <section className="auth-card auth-card-wide">
                <button className="auth-brand" type="button" onClick={() => navigate('/welcome')}>
                    <span>O</span> Online Shopping
                </button>
                <div className="auth-heading">
                    <p>Create account</p>
                    <h1>Join Shopora today</h1>
                </div>
                <form className="auth-form" onSubmit={register}>
                    <div className="auth-grid">
                        <label>Name<input name="name" type="text" required placeholder="Full name" /></label>
                        <label>Age<input name="age" type="number" min="1" max="120" required placeholder="Age" /></label>
                        <label>Address<input name="address" type="text" required placeholder="Address" /></label>
                        <label>Mobile<input name="mobile" type="tel" required pattern="[+()0-9 -]{7,20}" placeholder="Phone number" /></label>
                        <label>Email address<input name="email" type="email" required value={email} placeholder="you@example.com" onChange={(e) => setEmail(e.target.value)} /></label>
                        <label>Password<input name="password" type="password" required minLength="8" pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{8,}" title="Use at least 8 characters with uppercase, lowercase, and a number" value={password} placeholder="Strong password" onChange={(e) => setPassword(e.target.value)} /></label>
                    </div>
                    {error && <p className="auth-error" role="alert">{error}</p>}
                    <button className="but" type="submit" disabled={isSubmitting}>
                        {isSubmitting ? 'Creating account...' : 'Create account'}
                    </button>
                </form>
                <p className="auth-switch">Already have an account? <button type="button" onClick={() => navigate('/')}>Sign in</button></p>
            </section>
        </main>
    );
};

export default Login;
