import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import './AdminAnalytics.css';

const currency = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
});

const monthLabel = (month) => new Date(`${month}-01T00:00:00`).toLocaleDateString('en-IN', {
    month: 'short',
    year: '2-digit'
});

const AdminAnalytics = () => {
    const [analytics, setAnalytics] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;
        apiRequest('/orders/admin/analytics')
            .then((result) => {
                if (active) setAnalytics(result);
            })
            .catch((requestError) => {
                if (active) setError(requestError.message);
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => { active = false; };
    }, []);

    if (loading) return <p role="status">Loading sales analytics...</p>;
    if (error) return <p className="admin-error" role="alert">{error}</p>;
    if (!analytics) return null;

    const { summary, categories, products, monthlySales } = analytics;
    const highestCategorySales = Math.max(...categories.map((category) => category.sales), 0);
    const highestProductSales = Math.max(...products.map((product) => product.sales), 0);
    const highestMonthSales = Math.max(...monthlySales.map((month) => month.sales), 0);

    return (
        <div className="admin-analytics">
            <section className="analytics-summary-grid" aria-label="Sales summary">
                <article className="analytics-stat analytics-stat-primary">
                    <span>Net product sales</span>
                    <strong>{currency.format(summary.sales)}</strong>
                    <small>Excludes cancelled orders and delivery fees</small>
                </article>
                <article className="analytics-stat">
                    <span>Active orders</span>
                    <strong>{summary.orders}</strong>
                    <small>{summary.cancelledOrders} cancelled orders</small>
                </article>
                <article className="analytics-stat">
                    <span>Average order value</span>
                    <strong>{currency.format(summary.averageOrderValue)}</strong>
                    <small>Based on non-cancelled orders</small>
                </article>
                <article className="analytics-stat">
                    <span>Units sold</span>
                    <strong>{summary.unitsSold}</strong>
                    <small>{summary.paidOrders} paid · {summary.pendingPayments} pending</small>
                </article>
            </section>

            <section className="analytics-panel">
                <div className="analytics-panel-heading">
                    <div>
                        <h2>Sales over time</h2>
                        <p>Monthly product sales for the last six months</p>
                    </div>
                </div>
                <div className="analytics-month-chart">
                    {monthlySales.map((month) => (
                        <div className="analytics-month-column" key={month.month}>
                            <span className="analytics-month-value">
                                {month.sales ? currency.format(month.sales) : '—'}
                            </span>
                            <div className="analytics-month-track">
                                <div
                                    className="analytics-month-bar"
                                    style={{ height: `${highestMonthSales ? Math.max((month.sales / highestMonthSales) * 100, month.sales ? 5 : 0) : 0}%` }}
                                    title={`${currency.format(month.sales)} · ${month.orders} orders`}
                                />
                            </div>
                            <span className="analytics-month-label">{monthLabel(month.month)}</span>
                        </div>
                    ))}
                </div>
            </section>

            <div className="analytics-breakdown-grid">
                <section className="analytics-panel">
                    <div className="analytics-panel-heading">
                        <div>
                            <h2>Sales by category</h2>
                            <p>Category share of non-cancelled product sales</p>
                        </div>
                    </div>
                    {categories.length === 0 ? (
                        <p className="analytics-empty">Sales data will appear when orders are placed.</p>
                    ) : (
                        <div className="analytics-ranking-list">
                            {categories.map((category) => (
                                <article className="analytics-ranking-row" key={category.category}>
                                    <div className="analytics-ranking-heading">
                                        <strong>{category.category}</strong>
                                        <span>{currency.format(category.sales)}</span>
                                    </div>
                                    <div className="analytics-progress-track">
                                        <div
                                            className="analytics-progress-bar"
                                            style={{ width: `${highestCategorySales ? (category.sales / highestCategorySales) * 100 : 0}%` }}
                                        />
                                    </div>
                                    <small>{category.units} units · {category.orders} orders</small>
                                </article>
                            ))}
                        </div>
                    )}
                </section>

                <section className="analytics-panel">
                    <div className="analytics-panel-heading">
                        <div>
                            <h2>Top products</h2>
                            <p>Best-performing products by sales</p>
                        </div>
                    </div>
                    {products.length === 0 ? (
                        <p className="analytics-empty">Product performance will appear when orders are placed.</p>
                    ) : (
                        <div className="analytics-ranking-list">
                            {products.map((product, index) => (
                                <article className="analytics-ranking-row" key={product.productId}>
                                    <div className="analytics-ranking-heading">
                                        <strong><span className="analytics-rank">{index + 1}</span>{product.name}</strong>
                                        <span>{currency.format(product.sales)}</span>
                                    </div>
                                    <div className="analytics-progress-track">
                                        <div
                                            className="analytics-progress-bar analytics-product-bar"
                                            style={{ width: `${highestProductSales ? (product.sales / highestProductSales) * 100 : 0}%` }}
                                        />
                                    </div>
                                    <small>{product.category} · {product.units} units · {product.orders} orders</small>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </div>
            <p className="analytics-footnote">
                Sales use the product prices captured when each order was placed. Pending-payment orders are included in sales; cancelled orders are excluded.
            </p>
        </div>
    );
};

export default AdminAnalytics;
