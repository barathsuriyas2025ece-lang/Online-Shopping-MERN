import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import ProductCard from './ProductCard';

const CurrentPath = () => {
    const location = useLocation();
    return <span data-testid="path">{location.pathname}</span>;
};

describe('ProductCard', () => {
    it('opens the product detail page when clicked and keeps add-to-cart separate', () => {
        const onAddToCart = vi.fn();
        render(
            <MemoryRouter initialEntries={['/shop']}>
                <ProductCard
                    id="product-123"
                    image="https://example.com/product.jpg"
                    name="Test product"
                    description="A product description"
                    price={100}
                    rating={4.5}
                    discountPercent={15}
                    stock={2}
                    onAddToCart={onAddToCart}
                />
                <CurrentPath />
            </MemoryRouter>
        );

        fireEvent.click(screen.getByRole('link', { name: /Test product/ }));
        expect(screen.getByTestId('path')).toHaveTextContent('/products/product-123');
        expect(screen.getByText('₹85')).toBeInTheDocument();
        expect(screen.getByText('15% off')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Add to Cart' }));
        expect(onAddToCart).toHaveBeenCalledOnce();
        expect(screen.getByTestId('path')).toHaveTextContent('/products/product-123');
    });
});
