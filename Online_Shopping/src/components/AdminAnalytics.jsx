import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import './AdminAnalytics.css';

const currency = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
});

const formatShare = (amount, total) => (total ? ((amount / total) * 100).toFixed(1) : '0.0');
const formatCount = (count, singular) => `${count} ${count === 1 ? singular : `${singular}s`}`;

const reportingPeriods = [
    { value: 'day', label: 'Today' },
    { value: 'month', label: 'This month' },
    { value: 'year', label: 'This year' }
];
const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

const metricIcons = {
    sales: (
        <>
            <path d="M4 17 9 12l3.5 3.5L20 7" />
            <path d="M14 7h6v6" />
        </>
    ),
    orders: (
        <>
            <rect x="5" y="3.5" width="14" height="17" rx="2" />
            <path d="M9 8h6M9 12h6M9 16h3" />
        </>
    ),
    average: (
        <>
            <circle cx="12" cy="12" r="8.5" />
            <path d="M15.5 9.5c-.6-.8-1.6-1.2-2.8-1.2-1.5 0-2.5.7-2.5 1.8 0 2.8 5.6 1.1 5.6 4.2 0 1.2-1.1 2-2.8 2-1.2 0-2.3-.4-3-1.2M12 6.5v11" />
        </>
    ),
    units: (
        <>
            <path d="m12 3 8 4.2v9.6L12 21l-8-4.2V7.2L12 3Z" />
            <path d="m4.5 7.5 7.5 4 7.5-4M12 12v8.5" />
        </>
    )
};

const MetricIcon = ({ type }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {metricIcons[type]}
    </svg>
);

const PeriodComparison = ({ comparison, current, period }) => {
    if (comparison.changePercent === null) {
        const hasNewActivity = comparison.previous === 0 && current > 0;
        return (
            <div className="analytics-stat-change">
                <span className="analytics-change-pill analytics-change-neutral">
                    {hasNewActivity ? 'NEW' : '—'}
                </span>
                <span>{hasNewActivity ? 'New this period' : 'No prior activity'} · vs previous {period}</span>
            </div>
        );
    }

    const change = Number(comparison.changePercent.toFixed(1));
    const direction = change > 0 ? 'positive' : change < 0 ? 'negative' : 'neutral';
    const formattedChange = `${change > 0 ? '+' : ''}${change.toFixed(1)}%`;

    return (
        <div className="analytics-stat-change">
            <span className={`analytics-change-pill analytics-change-${direction}`}>{formattedChange}</span>
            <span>vs previous {period}</span>
        </div>
    );
};

const AdminAnalytics = () => {
    const [analytics, setAnalytics] = useState(null);
    const [error, setError] = useState('');
    const [loadedPeriod, setLoadedPeriod] = useState(null);
    const [period, setPeriod] = useState('month');

    useEffect(() => {
        let active = true;
        const query = new URLSearchParams({ period, timeZone });
        apiRequest(`/orders/admin/analytics?${query}`)
            .then((result) => {
                if (active) {
                    setAnalytics(result);
                    setLoadedPeriod(period);
                }
            })
            .catch((requestError) => {
                if (active) setError(requestError.message);
            });
        return () => { active = false; };
    }, [period]);

    if (error) return <p className="admin-error" role="alert">{error}</p>;
    if (loadedPeriod !== period || !analytics) return <p role="status">Loading sales analytics...</p>;

    const { summary, comparisons, categories, products, timeline } = analytics;
    const highestPeriodSales = Math.max(...timeline.map((bucket) => bucket.sales), 0);
    const periodLabel = reportingPeriods.find((option) => option.value === period)?.label;
    const peakInterval = timeline.reduce(
        (peak, bucket) => bucket.sales > peak.sales ? bucket : peak,
        timeline[0]
    );

    return (
        <div className="admin-analytics">
            <section className="analytics-period-panel" aria-label="Sales reporting period">
                <div className="analytics-period-copy">
                    <span className="analytics-kicker"><span /> STORE INSIGHTS</span>
                    <h2>Sales performance</h2>
                    <p>Choose a calendar period to see its sales, orders, and product breakdown.</p>
                    <span className="analytics-timezone">Reporting in {analytics.timeZone}</span>
                </div>
                <div className="analytics-period-control">
                    <span>REPORTING PERIOD</span>
                    <div className="analytics-period-options">
                        {reportingPeriods.map((option) => (
                            <button
                                key={option.value}
                                type="button"
                                aria-pressed={period === option.value}
                                onClick={() => {
                                    if (period !== option.value) {
                                        setError('');
                                        setPeriod(option.value);
                                    }
                                }}
                            >
                                {option.label}
                            </button>
                        ))}
                    </div>
                </div>
            </section>

            <section className="analytics-summary-grid" aria-label="Sales summary">
                <article className="analytics-stat analytics-stat-primary">
                    <div className="analytics-stat-heading">
                        <span>Product sales <small>{periodLabel}</small></span>
                        <span className="analytics-stat-icon analytics-icon-sales"><MetricIcon type="sales" /></span>
                    </div>
                    <strong>{currency.format(summary.sales)}</strong>
                    <PeriodComparison comparison={comparisons.sales} current={summary.sales} period={period} />
                    <small className="analytics-stat-note">Excludes cancelled orders and delivery fees</small>
                </article>
                <article className="analytics-stat">
                    <div className="analytics-stat-heading">
                        <span>Active orders <small>{periodLabel}</small></span>
                        <span className="analytics-stat-icon analytics-icon-orders"><MetricIcon type="orders" /></span>
                    </div>
                    <strong>{summary.orders}</strong>
                    <PeriodComparison comparison={comparisons.orders} current={summary.orders} period={period} />
                    <small className="analytics-stat-note">{summary.cancelledOrders} cancelled in this period</small>
                </article>
                <article className="analytics-stat">
                    <div className="analytics-stat-heading">
                        <span>Average order value <small>{periodLabel}</small></span>
                        <span className="analytics-stat-icon analytics-icon-average"><MetricIcon type="average" /></span>
                    </div>
                    <strong>{currency.format(summary.averageOrderValue)}</strong>
                    <PeriodComparison
                        comparison={comparisons.averageOrderValue}
                        current={summary.averageOrderValue}
                        period={period}
                    />
                    <small className="analytics-stat-note">Based on non-cancelled orders</small>
                </article>
                <article className="analytics-stat">
                    <div className="analytics-stat-heading">
                        <span>Units sold <small>{periodLabel}</small></span>
                        <span className="analytics-stat-icon analytics-icon-units"><MetricIcon type="units" /></span>
                    </div>
                    <strong>{summary.unitsSold}</strong>
                    <PeriodComparison comparison={comparisons.unitsSold} current={summary.unitsSold} period={period} />
                    <small className="analytics-stat-note">{summary.paidOrders} paid · {summary.pendingPayments} pending</small>
                </article>
            </section>

            <section className="analytics-panel">
                <div className="analytics-panel-heading">
                    <div>
                        <span className="analytics-section-kicker">REVENUE MOVEMENT</span>
                        <h2>Sales trend · {periodLabel}</h2>
                        <p>Product sales and order count for each interval</p>
                    </div>
                </div>
                {summary.orders > 0 && peakInterval && (
                    <div className="analytics-chart-highlight">
                        <span>Peak interval</span>
                        <strong>{peakInterval.label}</strong>
                        <span>{currency.format(peakInterval.sales)} · {peakInterval.orders} orders</span>
                    </div>
                )}
                {summary.orders === 0 ? (
                    <div className="analytics-chart-empty">
                        <span className="analytics-empty-icon"><MetricIcon type="sales" /></span>
                        <strong>No sales recorded {periodLabel.toLowerCase()}</strong>
                        <span>Sales activity will appear here when an order is placed.</span>
                    </div>
                ) : (
                    <div className="analytics-chart-scroll">
                        <div
                            className="analytics-month-chart"
                            role="list"
                            aria-label={`Sales trend for ${periodLabel}`}
                            style={{
                                minWidth: `${Math.max(timeline.length * 40, 100)}px`,
                                gridTemplateColumns: `repeat(${timeline.length}, minmax(0, 1fr))`
                            }}
                        >
                            {timeline.map((bucket) => (
                                <div
                                    className="analytics-month-column"
                                    key={bucket.key}
                                    role="listitem"
                                    aria-label={`${bucket.label}: ${currency.format(bucket.sales)}, ${bucket.orders} orders`}
                                >
                                    <span className="analytics-month-value">
                                        {timeline.length <= 12
                                            ? bucket.sales ? currency.format(bucket.sales) : '—'
                                            : ''}
                                    </span>
                                    <div className="analytics-month-track">
                                        <div
                                            className="analytics-month-bar"
                                            style={{ height: `${highestPeriodSales ? Math.max((bucket.sales / highestPeriodSales) * 100, bucket.sales ? 5 : 0) : 0}%` }}
                                            title={`${currency.format(bucket.sales)} · ${bucket.orders} orders`}
                                        />
                                    </div>
                                    <span className="analytics-month-label">{bucket.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </section>

            <div className="analytics-breakdown-grid">
                <section className="analytics-panel">
                    <div className="analytics-panel-heading">
                        <div>
                            <span className="analytics-section-kicker">WHERE SALES COME FROM</span>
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
                                            style={{ width: `${summary.sales ? (category.sales / summary.sales) * 100 : 0}%` }}
                                        />
                                    </div>
                                    <small>
                                        {`${formatShare(category.sales, summary.sales)}% of sales · ${formatCount(category.units, 'unit')} · ${formatCount(category.orders, 'order')}`}
                                    </small>
                                </article>
                            ))}
                        </div>
                    )}
                </section>

                <section className="analytics-panel">
                    <div className="analytics-panel-heading">
                        <div>
                            <span className="analytics-section-kicker">BEST PERFORMERS</span>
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
                                            style={{ width: `${summary.sales ? (product.sales / summary.sales) * 100 : 0}%` }}
                                        />
                                    </div>
                                    <small>
                                        {`${formatShare(product.sales, summary.sales)}% of sales · ${product.category} · ${formatCount(product.units, 'unit')} · ${formatCount(product.orders, 'order')}`}
                                    </small>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </div>
            <p className="analytics-footnote">
                Sales use the product prices captured when each order was placed. Pending-payment orders are included; cancelled orders are excluded. Reporting uses {analytics.timeZone}.
            </p>
        </div>
    );
};

export default AdminAnalytics;
