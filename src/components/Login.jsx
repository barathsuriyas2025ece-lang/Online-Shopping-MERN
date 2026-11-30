
import { useState } from 'react';
import './Login.css';
import { useNavigate } from 'react-router-dom';

const Login = () => {

    const [password, setPassword] = useState("");
    const [email, setEmail] = useState("");

    const navigate = useNavigate();

    const check = () => {

        if (email !== "" && password.length >= 8) {

            alert("Login Successfully");
            navigate('/welcome');

        }
        else {
            alert("Please enter a valid email and password is minimum 8 characters");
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
                <form className="auth-form" onSubmit={(event) => { event.preventDefault(); check(); }}>
                    <div className="auth-grid">
                        <label>Name<input type="text" placeholder="Full name" /></label>
                        <label>Age<input type="number" placeholder="Age" /></label>
                        <label>Address<input type="text" placeholder="Address" /></label>
                        <label>Mobile<input type="tel" placeholder="Phone number" /></label>
                        <label>Email address<input type="email" value={email} placeholder="you@example.com" onChange={(e) => setEmail(e.target.value)} /></label>
                        <label>Password<input type="password" value={password} placeholder="Minimum 8 characters" onChange={(e) => setPassword(e.target.value)} /></label>
                    </div>
                    <button className='but' type="submit">Create account</button>
                </form>
                <p className="auth-switch">Already have an account? <button type="button" onClick={() => navigate('/')}>Sign in</button></p>
            </section>
        </main>
    );
};

export default Login;
