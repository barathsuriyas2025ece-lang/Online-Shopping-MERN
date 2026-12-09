import { act, cleanup, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { apiRequest } from '../api';
import Dashboard from './Dashboard';

vi.mock('../api', () => ({
    apiRequest: vi.fn()
}));

vi.mock('../components/Navbar', () => ({ default: () => null }));
vi.mock('../components/Sidebar', () => ({ default: () => null }));
vi.mock('../components/ProductCard', () => ({ default: () => null }));

afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.clearAllMocks();
});

describe('Dashboard promotional banner', () => {
    it('changes its message and featured offer every ten seconds', async () => {
        vi.useFakeTimers();
        apiRequest.mockResolvedValue([
            {
                id: 'speaker',
                name: 'Bluetooth Speaker',
                category: 'Electronics',
                price: 3499,
                discountPercent: 20,
                offer: true,
                image: '/speaker.jpg'
            },
            {
                id: 'jacket',
                name: 'Denim Jacket',
                category: 'Fashion',
                price: 2499,
                discountPercent: 15,
                offer: true,
                image: '/jacket.jpg'
            }
        ]);
        render(
            <MemoryRouter initialEntries={['/shop']}>
                <Dashboard cartItems={[]} setCartItems={vi.fn()} />
            </MemoryRouter>
        );

        await act(async () => {
            await Promise.resolve();
        });

        expect(screen.getByText('Save on finds you will love')).toBeInTheDocument();
        expect(screen.getAllByText('Bluetooth Speaker')).toHaveLength(2);

        await act(async () => {
            await vi.advanceTimersByTimeAsync(9999);
        });
        expect(screen.getByText('Save on finds you will love')).toBeInTheDocument();

        await act(async () => {
            await vi.advanceTimersByTimeAsync(1);
        });

        expect(screen.getByText('Everything you need, all in one place')).toBeInTheDocument();
        expect(screen.getAllByText('Denim Jacket')).toHaveLength(2);
    });
});
