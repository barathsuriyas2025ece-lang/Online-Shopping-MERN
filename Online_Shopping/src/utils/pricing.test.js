import { describe, expect, it } from 'vitest';
import { formatPrice, getDiscountedPrice } from './pricing';

describe('product pricing', () => {
    it('applies discounts and rounds to paise', () => {
        expect(getDiscountedPrice({ price: 999, discountPercent: 15 })).toBe(849.15);
    });

    it('keeps prices unchanged without a discount and formats INR', () => {
        expect(getDiscountedPrice({ price: 999 })).toBe(999);
        expect(formatPrice(849.15)).toBe('₹849.15');
    });
});
