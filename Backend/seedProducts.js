const Product = require('./modules/product');
const catalogAdditions = require('./catalogAdditions');

const initialProducts = [
    { name: 'Premium T-Shirt', description: 'A soft cotton crew-neck tee with a comfortable everyday fit. Easy to pair with jeans, joggers, or shorts.', category: 'Fashion', price: 599, rating: 4.5, image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=640&q=80', offer: true, stock: 25 },
    { name: 'Smartphone', description: 'A modern smartphone for staying connected, browsing, capturing everyday moments, and managing your day.', category: 'Electronics', price: 14999, rating: 4.7, image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=640&q=80', offer: false, stock: 15 },
    { name: 'Smart Watch', description: 'A versatile smart watch for checking notifications and tracking daily activity from your wrist.', category: 'Accessories', price: 1999, rating: 4.3, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=640&q=80', offer: true, stock: 20 },
    { name: 'Running Shoes', description: 'Comfortable running shoes with a cushioned feel for daily training, walking, and active weekends.', category: 'Footwear', price: 1299, rating: 4.6, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=640&q=80', offer: false, stock: 30 },
    { name: 'Summer Dress', description: 'A light, easy-to-style summer dress designed for warm days and casual outings.', category: 'Fashion', price: 899, rating: 4.4, image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=640&q=80', offer: false, stock: 18 },
    { name: 'Wireless Headphones', description: 'Wireless over-ear headphones for enjoying music, podcasts, and calls without getting tangled in cables.', category: 'Electronics', price: 2499, rating: 4.8, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=640&q=80', offer: true, stock: 22 },
    { name: 'Leather Wallet', description: 'A compact leather wallet with room for everyday cards and cash, sized to slip easily into a pocket.', category: 'Accessories', price: 699, rating: 4.2, image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=640&q=80', offer: false, stock: 35 },
    { name: 'Sports Sneakers', description: 'Sporty sneakers with a versatile look for everyday wear, errands, and casual outings.', category: 'Footwear', price: 1799, rating: 4.5, image: 'https://images.unsplash.com/photo-1495555961986-6d4c1ecb7be3?auto=format&fit=crop&w=640&q=80', offer: true, stock: 28 },
    { name: 'Denim Jacket', description: 'A classic denim layer that pairs easily with tees and casual outfits for cool days and evenings.', category: 'Fashion', price: 2499, rating: 4.6, image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=640&q=80', offer: true, stock: 12 },
    { name: 'Casual Shirt', description: 'A versatile casual shirt with an easy-to-wear style for workdays, weekends, and going out.', category: 'Fashion', price: 1299, rating: 4.4, image: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=640&q=80', offer: false, stock: 20 },
    { name: 'Bluetooth Speaker', description: 'A portable Bluetooth speaker for bringing your playlists to a picnic, gathering, or room at home.', category: 'Electronics', price: 3499, rating: 4.6, image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=640&q=80', offer: true, stock: 18 },
    { name: 'Tablet', description: 'A versatile tablet for reading, streaming, browsing, and keeping everyday tasks close at hand.', category: 'Electronics', price: 21999, rating: 4.5, image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=640&q=80', offer: false, stock: 10 },
    { name: 'Sunglasses', description: 'Classic sunglasses that complete a casual look and help shade your eyes on bright days.', category: 'Accessories', price: 999, rating: 4.2, image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=640&q=80', offer: false, stock: 24 },
    { name: 'Travel Backpack', description: 'A roomy backpack for carrying everyday essentials on commutes, trips, and weekend adventures.', category: 'Accessories', price: 1899, rating: 4.7, image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=640&q=80', offer: true, stock: 16 },
    { name: 'Leather Handbag', description: 'An elegant everyday handbag with space for the essentials and a style that works day to night.', category: 'Accessories', price: 2299, rating: 4.5, image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=640&q=80', offer: false, stock: 14 },
    { name: 'Formal Shoes', description: 'Polished formal shoes for office outfits, celebrations, and other smart occasions.', category: 'Footwear', price: 2799, rating: 4.4, image: 'https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=640&q=80', offer: false, stock: 18 }
].map((product) => ({
    ...product,
    discountPercent: product.offer ? 20 : 0
}));
const catalogProducts = [...initialProducts, ...catalogAdditions];
const brokenImageIds = {
    'Leather Belt': 'photo-1624222247344-550fb8c664a5',
    'Printed Kurta': 'photo-1583391733956-6c78276477e3'
};

const seedProducts = async () => {
    if (await Product.estimatedDocumentCount() === 0) {
        await Product.insertMany(catalogProducts);
        console.log('Initial product catalogue added');
        return;
    }

    await Promise.all(catalogProducts.map(async ({ name, image, description, discountPercent }) => {
        const brokenImageId = brokenImageIds[name];
        if (brokenImageId) {
            await Product.updateOne(
                {
                    name,
                    image: `https://images.unsplash.com/${brokenImageId}?auto=format&fit=crop&w=640&q=80`
                },
                { $set: { image } }
            );
        }
        await Product.updateOne(
            { name, image: /^https?:\/\/placehold\.co\//i },
            { $set: { image } }
        );
        await Product.updateOne(
            { name, description: { $in: [null, ''] } },
            { $set: { description } }
        );
        if (discountPercent > 0) {
            await Product.updateOne(
                { name, offer: true, discountPercent: { $in: [null, 0] } },
                { $set: { discountPercent } }
            );
        }
    }));

    const existingProducts = await Product.find({
        name: { $in: catalogProducts.map(({ name }) => name) }
    }).select('name').lean();
    const existingNames = new Set(existingProducts.map(({ name }) => name));
    const missingProducts = catalogProducts.filter(({ name }) => !existingNames.has(name));
    if (missingProducts.length > 0) {
        await Product.insertMany(missingProducts);
        console.log(`Added ${missingProducts.length} catalogue products`);
    }
};

module.exports = seedProducts;
