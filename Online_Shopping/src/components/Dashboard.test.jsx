import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { apiRequest } from '../api';
import { PRODUCT_CATALOG_UPDATED_STORAGE_KEY } from '../utils/productCatalogEvents';
import Dashboard from './Dashboard';

vi.mock('../api', () => ({
    apiRequest: vi.fn()
}));

vi.mock('../components/Navbar', () => ({ default: () => null }));
vi.mock('../components/Sidebar', () => ({ default: () => null }));
vi.mock('../components/ProductCard', () => ({
    default: ({ id }) => <div data-testid="product-card" data-product-id={id} />
}));

afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.clearAllMocks();
});

describe('Dashboard promotional banner', () => {
    it('reloads the product catalogue after an admin change is broadcast across tabs', async () => {
        apiRequest
            .mockResolvedValueOnce([{
                id: 'existing',
                name: 'Existing item',
                category: 'Fashion',
                image: '/existing.jpg'
            }])
            .mockResolvedValueOnce([{
                id: 'new',
                name: 'New item',
                category: 'Fashion',
                image: '/new.jpg'
            }]);
        render(
            <MemoryRouter initialEntries={['/shop']}>
                <Dashboard cartItems={[]} setCartItems={vi.fn()} />
            </MemoryRouter>
        );

        expect(await screen.findByTestId('product-card')).toHaveAttribute('data-product-id', 'existing');
        expect(apiRequest).toHaveBeenNthCalledWith(1, '/products', { cache: 'no-store' });

        act(() => {
            window.dispatchEvent(new StorageEvent('storage', { key: PRODUCT_CATALOG_UPDATED_STORAGE_KEY }));
        });

        await waitFor(() => {
            expect(screen.getByTestId('product-card')).toHaveAttribute('data-product-id', 'new');
        });
        expect(document.querySelector('[data-product-id="existing"]')).not.toBeInTheDocument();
        expect(apiRequest).toHaveBeenNthCalledWith(2, '/products', { cache: 'no-store' });
    });

    it('inserts category-specific banners between product groups and rotates them every five seconds', async () => {
        vi.useFakeTimers();
        apiRequest.mockResolvedValue(Array.from({ length: 9 }, (_value, index) => ({
            id: `electronics-${index}`,
            name: `Device ${index}`,
            category: 'Electronics',
            price: 1299,
            discountPercent: 0,
            offer: false,
            image: `/device-${index}.jpg`
        })));
        render(
            <MemoryRouter initialEntries={['/shop?category=Electronics']}>
                <Dashboard cartItems={[]} setCartItems={vi.fn()} />
            </MemoryRouter>
        );

        await act(async () => {
            await Promise.resolve();
        });

        expect(screen.getAllByTestId('product-card')).toHaveLength(9);
        const bannersBeforeRotation = screen.getAllByRole('complementary', { name: 'Electronics shopping highlight' });
        expect(bannersBeforeRotation).toHaveLength(2);
        const bannerCopiesBeforeRotation = bannersBeforeRotation.map((banner) => banner.textContent);
        const bannerImagesBeforeRotation = bannersBeforeRotation.map(
            (banner) => banner.querySelector('img').getAttribute('src')
        );
        expect(bannerCopiesBeforeRotation[0]).not.toBe(bannerCopiesBeforeRotation[1]);
        expect(bannerImagesBeforeRotation[0]).not.toBe(bannerImagesBeforeRotation[1]);

        await act(async () => {
            await vi.advanceTimersByTimeAsync(4999);
        });
        expect(
            screen.getAllByRole('complementary', { name: 'Electronics shopping highlight' })
                .map((banner) => banner.textContent)
        ).toEqual(bannerCopiesBeforeRotation);

        await act(async () => {
            await vi.advanceTimersByTimeAsync(1);
        });
        const bannersAfterRotation = screen.getAllByRole('complementary', { name: 'Electronics shopping highlight' });
        const bannerCopiesAfterRotation = bannersAfterRotation.map((banner) => banner.textContent);
        const bannerImagesAfterRotation = bannersAfterRotation.map(
            (banner) => banner.querySelector('img').getAttribute('src')
        );
        expect(bannerCopiesAfterRotation[0]).not.toBe(bannerCopiesBeforeRotation[0]);
        expect(bannerCopiesAfterRotation[1]).not.toBe(bannerCopiesBeforeRotation[1]);
        expect(bannerCopiesAfterRotation[0]).not.toBe(bannerCopiesAfterRotation[1]);
        expect(bannerImagesAfterRotation[0]).not.toBe(bannerImagesAfterRotation[1]);
        expect(bannerImagesAfterRotation).not.toEqual(bannerImagesBeforeRotation);
    });

    it('shows product imagery for banners in the offers category', async () => {
        vi.useFakeTimers();
        vi.spyOn(Math, 'random').mockReturnValue(0);
        apiRequest.mockResolvedValue(Array.from({ length: 5 }, (_value, index) => ({
            id: `offer-${index}`,
            name: `Offer ${index}`,
            category: 'Fashion',
            price: 1299,
            discountPercent: (index + 1) * 5,
            offer: true,
            image: '/offer.jpg'
        })));
        render(
            <MemoryRouter initialEntries={['/shop?category=Offers']}>
                <Dashboard cartItems={[]} setCartItems={vi.fn()} />
            </MemoryRouter>
        );

        await act(async () => {
            await Promise.resolve();
        });

        const banners = screen.getAllByRole('complementary', { name: 'Offers shopping highlight' });
        expect(banners).toHaveLength(1);
        expect(banners[0].querySelector('img')).not.toBeNull();
    });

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
