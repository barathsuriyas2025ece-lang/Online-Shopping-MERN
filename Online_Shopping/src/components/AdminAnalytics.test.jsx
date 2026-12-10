import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiRequest } from '../api';
import AdminAnalytics from './AdminAnalytics';

vi.mock('../api', () => ({
    apiRequest: vi.fn()
}));

afterEach(() => {
    cleanup();
    vi.clearAllMocks();
});

const createAnalytics = (period, label) => ({
    period,
    timeZone: 'UTC',
    summary: {
        sales: 2400,
        orders: 2,
        averageOrderValue: 1200,
        unitsSold: 3,
        paidOrders: 1,
        pendingPayments: 1,
        cancelledOrders: 1
    },
    comparisons: {
        sales: { previous: 2000, changePercent: 20 },
        orders: { previous: 1, changePercent: 100 },
        averageOrderValue: { previous: 1000, changePercent: 20 },
        unitsSold: { previous: 2, changePercent: 50 }
    },
    categories: [{ category: 'Fashion', sales: 1800, units: 2, orders: 1 }],
    products: [{ productId: 'product-1', name: 'Jacket', category: 'Fashion', sales: 1200, units: 1, orders: 1 }],
    timeline: [{ key: label, label, sales: 2400, orders: 2 }]
});

describe('AdminAnalytics reporting periods', () => {
    it('loads the selected calendar period and requests a new range on change', async () => {
        apiRequest
            .mockResolvedValueOnce(createAnalytics('month', '1'))
            .mockResolvedValueOnce(createAnalytics('day', '09'));

        render(<AdminAnalytics />);

        expect(await screen.findByText('Sales trend · This month')).toBeInTheDocument();
        expect(screen.getAllByText('+20.0%')).toHaveLength(2);
        expect(screen.getByText('75.0% of sales · 2 units · 1 order')).toBeInTheDocument();
        expect(screen.getByText('50.0% of sales · Fashion · 1 unit · 1 order')).toBeInTheDocument();
        const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
        expect(apiRequest).toHaveBeenNthCalledWith(
            1,
            `/orders/admin/analytics?period=month&timeZone=${encodeURIComponent(timeZone)}`
        );

        fireEvent.click(screen.getByRole('button', { name: 'Today' }));

        expect(await screen.findByText('Sales trend · Today')).toBeInTheDocument();
        await waitFor(() => expect(apiRequest).toHaveBeenNthCalledWith(
            2,
            `/orders/admin/analytics?period=day&timeZone=${encodeURIComponent(timeZone)}`
        ));
    });

    it('labels current sales as new when the previous period has no baseline', async () => {
        const analytics = createAnalytics('month', '1');
        analytics.comparisons.sales = { previous: 0, changePercent: null };
        apiRequest.mockResolvedValueOnce(analytics);

        render(<AdminAnalytics />);

        expect(await screen.findByText('NEW')).toBeInTheDocument();
    });
});
