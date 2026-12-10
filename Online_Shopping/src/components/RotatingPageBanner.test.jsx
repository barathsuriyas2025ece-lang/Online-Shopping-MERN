import { act, cleanup, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import RotatingPageBanner from './RotatingPageBanner';
import SystemBanner from './SystemBanner';

afterEach(() => {
    cleanup();
    vi.useRealTimers();
});

describe('RotatingPageBanner', () => {
    it('shows page-specific banners and rotates every ten seconds', async () => {
        vi.useFakeTimers();
        const { rerender } = render(
            <MemoryRouter>
                <RotatingPageBanner page="cart" />
            </MemoryRouter>
        );

        expect(screen.getByText('Your eligible discounts are included')).toBeInTheDocument();
        await act(async () => {
            await vi.advanceTimersByTimeAsync(10000);
        });
        expect(screen.getByText('Free delivery on orders over ₹999')).toBeInTheDocument();

        rerender(
            <MemoryRouter>
                <RotatingPageBanner key="checkout" page="checkout" />
            </MemoryRouter>
        );
        expect(screen.getByText('Review your final order total')).toBeInTheDocument();
    });
});

describe('SystemBanner', () => {
    it('shows a category-specific message and advances every ten seconds', async () => {
        vi.useFakeTimers();
        const { container } = render(<SystemBanner category="Fashion" />);

        expect(screen.getByText('Discover fresh, feel-good styles for every day.')).toBeInTheDocument();
        expect(container.firstChild).toHaveClass('system-banner-fashion');

        await act(async () => {
            await vi.advanceTimersByTimeAsync(10000);
        });

        expect(screen.getByText('Explore new looks for work, weekends, and special plans.')).toBeInTheDocument();
    });
});
