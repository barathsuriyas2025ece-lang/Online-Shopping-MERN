export const getDiscountedPrice = ({ price, discountPercent = 0 }) => {
    const discount = Number(discountPercent) || 0;
    return Math.round(price * (100 - discount)) / 100;
};

export const formatPrice = (price) => `₹${Number(price).toLocaleString('en-IN', {
    maximumFractionDigits: 2
})}`;
