const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../server');
const Review = require('../modules/review');
const User = require('../modules/user');

test('returns 404 JSON for unknown API routes', async () => {
    const response = await request(app).get('/api/does-not-exist');
    assert.equal(response.status, 404);
    assert.equal(response.body.message, 'API route not found');
});

test('allows the production storefront origin through CORS', async () => {
    const response = await request(app)
        .options('/api/auth/login')
        .set('Origin', 'https://online-shopping-mern-beta.vercel.app')
        .set('Access-Control-Request-Method', 'POST');

    assert.equal(response.status, 204);
    assert.equal(response.headers['access-control-allow-origin'], 'https://online-shopping-mern-beta.vercel.app');
});

test('requires authentication for product writes', async () => {
    const response = await request(app)
        .post('/api/products')
        .send({ name: 'Test', category: 'Test', price: 1, rating: 1, image: 'test', stock: 1 });
    assert.equal(response.status, 401);
});

test('requires authentication to post a product review', async () => {
    const response = await request(app)
        .post('/api/products/507f1f77bcf86cd799439011/reviews')
        .send({ rating: 5, comment: 'Great product' });
    assert.equal(response.status, 401);
});

test('validates product review ratings and comments', async () => {
    const review = new Review({
        product: '507f1f77bcf86cd799439011',
        user: '507f1f77bcf86cd799439012',
        userName: 'Customer',
        rating: 6,
        comment: ''
    });

    await assert.rejects(review.validate(), (error) => {
        assert.ok(error.errors.rating);
        assert.ok(error.errors.comment);
        return true;
    });
});

test('requires authentication for order history', async () => {
    const response = await request(app).get('/api/orders/mine');
    assert.equal(response.status, 401);
});

test('requires authentication for admin sales analytics', async () => {
    const response = await request(app).get('/api/orders/admin/analytics');
    assert.equal(response.status, 401);
});

test('requires authentication to create administrator accounts', async () => {
    const response = await request(app)
        .post('/api/auth/admin/users')
        .send({ name: 'New Admin', email: 'admin@example.com', password: 'SecurePassword2026' });
    assert.equal(response.status, 401);
});

test('prevents customers from accessing administrator account management', async () => {
    const originalFindById = User.findById;
    const secret = process.env.JWT_SECRET || 'test-only-jwt-secret';
    process.env.JWT_SECRET = secret;
    const token = jwt.sign({ sub: '507f1f77bcf86cd799439012' }, secret);

    try {
        User.findById = async () => ({
            _id: '507f1f77bcf86cd799439012',
            role: 'customer'
        });
        const response = await request(app)
            .post('/api/auth/admin/users')
            .set('Authorization', `Bearer ${token}`)
            .send({ name: 'New Admin', email: 'admin@example.com', password: 'SecurePassword2026' });
        assert.equal(response.status, 403);
    } finally {
        User.findById = originalFindById;
    }
});
