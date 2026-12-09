import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../api';
import { AuthContext } from './authContext';

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('auth-token')));

    useEffect(() => {
        const token = localStorage.getItem('auth-token');
        if (!token) {
            return;
        }
        apiRequest('/auth/me')
            .then((result) => setUser(result.user))
            .catch(() => {
                localStorage.removeItem('auth-token');
                setUser(null);
            })
            .finally(() => setLoading(false));
    }, []);

    const login = (result) => {
        localStorage.setItem('auth-token', result.token);
        setUser(result.user);
    };

    const logout = () => {
        localStorage.removeItem('auth-token');
        setUser(null);
    };

    const value = useMemo(() => ({
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        logout
    }), [user, loading]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
