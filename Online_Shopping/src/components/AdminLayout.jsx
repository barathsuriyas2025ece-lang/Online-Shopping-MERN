import { NavLink, Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import './AdminLayout.css';

const AdminLayout = () => (
    <div className="admin-shell">
        <Navbar cartCount={0} />
        <main className="admin-workspace">
            <header className="admin-workspace-heading">
                <p>Store management</p>
                <h1>Administration</h1>
                <span>Manage your catalogue, orders, and sales performance.</span>
            </header>
            <nav className="admin-tabs" aria-label="Admin sections">
                <NavLink to="/admin/analytics">Sales analytics</NavLink>
                <NavLink to="/admin/products">Products</NavLink>
                <NavLink to="/admin/orders">Orders</NavLink>
                <NavLink to="/admin/users">Administrators</NavLink>
            </nav>
            <Outlet />
        </main>
    </div>
);

export default AdminLayout;
