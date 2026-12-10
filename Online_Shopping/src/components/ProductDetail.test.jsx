import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { apiRequest } from '../api';
import ProductDetail from './ProductDetail';

vi.mock('../api', () => ({
    apiRequest: vi.fn()
}));

vi.mock('./Navbar', () => ({ default: () => null }));

afterEach(() => {
    cleanup();
    vi.clearAllMocks();
});

describe('ProductDetail reviews', () => {
    it('posts a rating and comment and displays the saved review', async () => {
        const review = {
            id: 'review-1',
            userName: 'Alex Customer',
            rating: 4,
            comment: 'Comfortable and well made.',
            createdAt: '2026-12-09T00:00:00.000Z'
        };
        apiRequest.mockImplementation((path, options = {}) => {
            if (path === '/products/1') {
                return Promise.resolve({
                    id: '1',
                    name: 'Everyday Backpack',
                    category: 'Accessories',
                    description: 'A practical daily backpack.',
                    price: 1800,
                    rating: 4.5,
                    image: '/backpack.jpg',
                    stock: 5
                });
            }
            if (path === '/products/1/reviews' && !options.method) {
                return Promise.resolve({ items: [], averageRating: 0, reviewCount: 0 });
            }
            if (path === '/products/1/reviews' && options.method === 'POST') {
                return Promise.resolve({ review, averageRating: 4, reviewCount: 1 });
            }
            return Promise.reject(new Error(`Unexpected API request: ${path}`));
        });

        render(
            <MemoryRouter initialEntries={['/products/1']}>
                <Routes>
                    <Route
                        path="/products/:id"
                        element={<ProductDetail cartItems={[]} setCartItems={vi.fn()} />}
                    />
                </Routes>
            </MemoryRouter>
        );

        expect(await screen.findByText('No customer reviews yet. Be the first to share your thoughts.')).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText('Your rating'), { target: { value: '4' } });
        fireEvent.change(screen.getByLabelText('Your comment'), {
            target: { value: review.comment }
        });
        fireEvent.click(screen.getByRole('button', { name: 'Post review' }));

        expect(await screen.findByText(review.comment)).toBeInTheDocument();
        expect(screen.getByText('Alex Customer')).toBeInTheDocument();
        expect(screen.getByText('★ 4.0/5')).toBeInTheDocument();
        expect(apiRequest).toHaveBeenCalledWith('/products/1/reviews', {
            method: 'POST',
            body: { rating: 4, comment: review.comment }
        });
    });
});
