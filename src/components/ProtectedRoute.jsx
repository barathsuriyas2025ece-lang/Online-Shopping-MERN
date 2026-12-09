import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/authContext';

const ProtectedRoute = ({ children, requireAuth = true, requireAdmin = false }) => {
    const { isAuthenticated, loading, user } = useAuth();
    const location = useLocation();

    if (loading) return <p role="status">Loading session...</p>;
    if (requireAuth && !isAuthenticated) {
        return <Navigate to="/" replace state={{ from: location.pathname }} />;
    }
    if (requireAdmin && user?.role !== 'admin') {
        return <Navigate to="/welcome" replace />;
    }
    return children;
};

export default ProtectedRoute;
