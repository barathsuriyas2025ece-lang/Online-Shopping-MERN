const test = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcryptjs');
const User = require('../modules/user');
const { createAdminUser } = require('../controllers/authController');

const createResponse = () => ({
    statusCode: 200,
    status(code) {
        this.statusCode = code;
        return this;
    },
    json(body) {
        this.body = body;
        return this;
    }
});

test('creates a protected administrator with a hashed password and normalized email', async () => {
    const originalCreate = User.create;

    try {
        User.create = async (data) => {
            assert.equal(data.role, 'admin');
            assert.equal(data.email, 'taylor@example.com');
            assert.equal(await bcrypt.compare('SecureAdmin2026', data.passwordHash), true);
            return { id: 'admin-1', ...data };
        };
        const response = createResponse();
        await createAdminUser({
            body: {
                name: 'Taylor Admin',
                age: 32,
                address: 'New York',
                mobile: '+1 555 123 4567',
                email: ' Taylor@Example.com ',
                password: 'SecureAdmin2026',
                role: 'customer'
            }
        }, response);

        assert.equal(response.statusCode, 201);
        assert.equal(response.body.user.role, 'admin');
        assert.equal(response.body.user.email, 'taylor@example.com');
        assert.equal(Object.hasOwn(response.body.user, 'passwordHash'), false);
    } finally {
        User.create = originalCreate;
    }
});

test('rejects weak admin passwords before writing an account', async () => {
    const originalCreate = User.create;
    let createCalled = false;

    try {
        User.create = async () => {
            createCalled = true;
        };
        const response = createResponse();
        await createAdminUser({
            body: {
                name: 'Taylor Admin',
                age: 32,
                address: 'New York',
                mobile: '+1 555 123 4567',
                email: 'taylor@example.com',
                password: 'weak'
            }
        }, response);

        assert.equal(response.statusCode, 400);
        assert.match(response.body.message, /12 to 128 characters/);
        assert.equal(createCalled, false);
    } finally {
        User.create = originalCreate;
    }
});
