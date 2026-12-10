import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import './AdminUsers.css';

const emptyAdmin = {
    name: '',
    age: '30',
    address: '',
    mobile: '',
    email: '',
    password: ''
};

const AdminUsers = () => {
    const [admins, setAdmins] = useState([]);
    const [form, setForm] = useState(emptyAdmin);
    const [loading, setLoading] = useState(true);
    const [listFailed, setListFailed] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    useEffect(() => {
        let active = true;
        apiRequest('/auth/admin/users')
            .then(({ users }) => {
                if (active) setAdmins(users);
            })
            .catch((requestError) => {
                if (active) {
                    setError(requestError.message);
                    setListFailed(true);
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => { active = false; };
    }, []);

    const updateForm = (field) => (event) => {
        setForm((current) => ({ ...current, [field]: event.target.value }));
    };

    const createAdmin = async (event) => {
        event.preventDefault();
        setError('');
        setMessage('');
        setSaving(true);

        try {
            const { user } = await apiRequest('/auth/admin/users', {
                method: 'POST',
                body: {
                    ...form,
                    name: form.name.trim(),
                    age: Number(form.age),
                    address: form.address.trim(),
                    mobile: form.mobile.trim(),
                    email: form.email.trim().toLowerCase()
                }
            });
            setAdmins((current) => [user, ...current]);
            setForm(emptyAdmin);
            setMessage(`Administrator account created for ${user.email}.`);
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="admin-users">
            {message && <p className="admin-users-message" role="status">{message}</p>}
            {error && <p className="admin-users-error" role="alert">{error}</p>}

            <header className="admin-users-hero">
                <span className="admin-users-hero-mark" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                        <circle cx="9" cy="7" r="4" />
                        <path d="M19 8v6m3-3h-6" />
                    </svg>
                </span>
                <div className="admin-users-hero-copy">
                    <span>TEAM &amp; ACCESS</span>
                    <h2>Build your admin team</h2>
                    <p>Give trusted teammates the tools to manage products, orders, and store performance.</p>
                </div>
                <div className="admin-users-hero-count">
                    <strong>{loading ? '--' : admins.length}</strong>
                    <span>administrator{admins.length === 1 ? '' : 's'}</span>
                </div>
            </header>

            <section className="admin-users-panel">
                <div className="admin-users-heading">
                    <div>
                        <span className="admin-users-kicker">NEW ACCOUNT</span>
                        <h2>Create an administrator</h2>
                        <p>Set up a secure sign-in for a new member of your team.</p>
                    </div>
                    <span className="admin-users-secure-badge">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <rect x="4" y="10" width="16" height="11" rx="2" />
                            <path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2" />
                        </svg>
                        Secure setup
                    </span>
                </div>

                <form className="admin-users-form" onSubmit={createAdmin}>
                    <label>
                        Full name
                        <input value={form.name} onChange={updateForm('name')} maxLength="100" required />
                    </label>
                    <label>
                        Email
                        <input type="email" value={form.email} onChange={updateForm('email')} required />
                    </label>
                    <label>
                        Age
                        <input
                            type="number"
                            value={form.age}
                            onChange={updateForm('age')}
                            min="1"
                            max="120"
                            step="1"
                            required
                        />
                    </label>
                    <label>
                        Mobile
                        <input
                            type="tel"
                            value={form.mobile}
                            onChange={updateForm('mobile')}
                            pattern="[+()0-9 -]{7,20}"
                            title="Enter a phone number with at least 7 digits."
                            required
                        />
                    </label>
                    <label className="admin-users-wide">
                        Address
                        <input value={form.address} onChange={updateForm('address')} maxLength="200" required />
                    </label>
                    <label className="admin-users-wide">
                        Temporary password
                        <input
                            type="password"
                            value={form.password}
                            onChange={updateForm('password')}
                            minLength="12"
                            maxLength="128"
                            autoComplete="new-password"
                            required
                        />
                        <small>12 to 128 characters, including uppercase, lowercase, and a number.</small>
                    </label>
                    <div className="admin-users-form-actions">
                        <button className="admin-users-submit" type="submit" disabled={saving}>
                            {!saving && (
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                                    <path d="M12 5v14M5 12h14" />
                                </svg>
                            )}
                            {saving ? 'Creating account...' : 'Create administrator'}
                        </button>
                    </div>
                </form>
            </section>

            <section className="admin-users-panel">
                <div className="admin-users-heading">
                    <div>
                        <span className="admin-users-kicker">TEAM DIRECTORY</span>
                        <h2>Administrator accounts</h2>
                        <p>People with access to your store dashboard.</p>
                    </div>
                    <span className="admin-users-count">{loading ? '--' : admins.length} total</span>
                </div>
                {loading ? (
                    <p role="status">Loading administrator accounts...</p>
                ) : listFailed ? null : admins.length ? (
                    <ul className="admin-users-list">
                        {admins.map((admin) => (
                            <li key={admin.id}>
                                <span className="admin-users-avatar" aria-hidden="true">
                                    {admin.name.trim().charAt(0).toUpperCase()}
                                </span>
                                <span className="admin-users-identity">
                                    <strong>{admin.name}</strong>
                                    <span>{admin.email}</span>
                                </span>
                                <span className="admin-users-role">Administrator</span>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="admin-users-empty">No administrator accounts were found.</p>
                )}
            </section>
        </div>
    );
};

export default AdminUsers;
