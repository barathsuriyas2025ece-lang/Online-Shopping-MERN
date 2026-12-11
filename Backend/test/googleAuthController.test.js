const test = require('node:test');
const assert = require('node:assert/strict');
const { OAuth2Client } = require('google-auth-library');
const User = require('../modules/user');
const { googleLogin, login } = require('../controllers/authController');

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

const createQuery = (result) => ({
    select() {
        return Promise.resolve(result);
    }
});

const createPayload = (overrides = {}) => ({
    sub: 'google-subject-123',
    email: 'google.user@example.com',
    email_verified: true,
    name: 'Google User',
    ...overrides
});

test('allows a Google-only user without a password or completed profile fields', async () => {
    const user = new User({
        name: 'Google User',
        email: 'google.user@example.com',
        googleId: 'google-subject-123'
    });

    await assert.doesNotReject(user.validate());
});

test('creates a passwordless customer from a verified Google account', async () => {
    const originalVerifyIdToken = OAuth2Client.prototype.verifyIdToken;
    const originalFindOne = User.findOne;
    const originalCreate = User.create;
    const originalGoogleClientId = process.env.GOOGLE_CLIENT_ID;
    const originalJwtSecret = process.env.JWT_SECRET;
    let createdUser;

    try {
        process.env.GOOGLE_CLIENT_ID = 'google-client-id';
        process.env.JWT_SECRET = 'test-jwt-secret';
        OAuth2Client.prototype.verifyIdToken = async ({ idToken, audience }) => {
            assert.equal(idToken, 'verified-google-token');
            assert.equal(audience, 'google-client-id');
            return { getPayload: () => createPayload() };
        };
        User.findOne = () => createQuery(null);
        User.create = async (data) => {
            createdUser = { id: 'google-user-1', role: 'customer', ...data };
            return createdUser;
        };

        const response = createResponse();
        await googleLogin({ body: { credential: 'verified-google-token' } }, response);

        assert.equal(response.statusCode, 200);
        assert.equal(createdUser.name, 'Google User');
        assert.equal(createdUser.email, 'google.user@example.com');
        assert.equal(createdUser.googleId, 'google-subject-123');
        assert.equal(Object.hasOwn(createdUser, 'passwordHash'), false);
        assert.equal(response.body.user.id, 'google-user-1');
        assert.equal(Object.hasOwn(response.body.user, 'passwordHash'), false);
        assert.ok(response.body.token);
    } finally {
        OAuth2Client.prototype.verifyIdToken = originalVerifyIdToken;
        User.findOne = originalFindOne;
        User.create = originalCreate;
        if (originalGoogleClientId === undefined) delete process.env.GOOGLE_CLIENT_ID;
        else process.env.GOOGLE_CLIENT_ID = originalGoogleClientId;
        if (originalJwtSecret === undefined) delete process.env.JWT_SECRET;
        else process.env.JWT_SECRET = originalJwtSecret;
    }
});

test('returns invalid credentials for a passwordless Google account', async () => {
    const originalFindOne = User.findOne;

    try {
        User.findOne = () => createQuery({ passwordHash: undefined });
        const response = createResponse();

        await login({
            body: { email: 'google.user@example.com', password: 'unused-password' }
        }, response);

        assert.equal(response.statusCode, 401);
        assert.equal(response.body.message, 'Invalid email or password');
    } finally {
        User.findOne = originalFindOne;
    }
});

test('links a verified Google identity to an existing account with the same email', async () => {
    const originalVerifyIdToken = OAuth2Client.prototype.verifyIdToken;
    const originalFindOne = User.findOne;
    const originalCreate = User.create;
    const originalGoogleClientId = process.env.GOOGLE_CLIENT_ID;
    const originalJwtSecret = process.env.JWT_SECRET;
    const existingUser = {
        id: 'existing-user',
        name: 'Existing User',
        email: 'google.user@example.com',
        role: 'customer',
        async save() {}
    };
    let lookup = 0;

    try {
        process.env.GOOGLE_CLIENT_ID = 'google-client-id';
        process.env.JWT_SECRET = 'test-jwt-secret';
        OAuth2Client.prototype.verifyIdToken = async () => ({
            getPayload: () => createPayload({ email: 'GOOGLE.USER@example.com' })
        });
        User.findOne = () => createQuery(lookup++ === 0 ? null : existingUser);
        User.create = async () => {
            assert.fail('Existing account should be linked, not recreated');
        };

        const response = createResponse();
        await googleLogin({ body: { credential: 'verified-google-token' } }, response);

        assert.equal(response.statusCode, 200);
        assert.equal(existingUser.googleId, 'google-subject-123');
        assert.equal(response.body.user.id, 'existing-user');
    } finally {
        OAuth2Client.prototype.verifyIdToken = originalVerifyIdToken;
        User.findOne = originalFindOne;
        User.create = originalCreate;
        if (originalGoogleClientId === undefined) delete process.env.GOOGLE_CLIENT_ID;
        else process.env.GOOGLE_CLIENT_ID = originalGoogleClientId;
        if (originalJwtSecret === undefined) delete process.env.JWT_SECRET;
        else process.env.JWT_SECRET = originalJwtSecret;
    }
});

test('rejects unverified Google email addresses', async () => {
    const originalVerifyIdToken = OAuth2Client.prototype.verifyIdToken;
    const originalFindOne = User.findOne;
    const originalGoogleClientId = process.env.GOOGLE_CLIENT_ID;

    try {
        process.env.GOOGLE_CLIENT_ID = 'google-client-id';
        OAuth2Client.prototype.verifyIdToken = async () => ({
            getPayload: () => createPayload({ email_verified: false })
        });
        User.findOne = () => {
            assert.fail('Unverified Google email must not look up or link an account');
        };

        const response = createResponse();
        await googleLogin({ body: { credential: 'unverified-google-token' } }, response);

        assert.equal(response.statusCode, 401);
        assert.equal(response.body.message, 'A verified Google account is required');
    } finally {
        OAuth2Client.prototype.verifyIdToken = originalVerifyIdToken;
        User.findOne = originalFindOne;
        if (originalGoogleClientId === undefined) delete process.env.GOOGLE_CLIENT_ID;
        else process.env.GOOGLE_CLIENT_ID = originalGoogleClientId;
    }
});

test('rejects invalid Google ID tokens without exposing token details', async () => {
    const originalVerifyIdToken = OAuth2Client.prototype.verifyIdToken;
    const originalGoogleClientId = process.env.GOOGLE_CLIENT_ID;

    try {
        process.env.GOOGLE_CLIENT_ID = 'google-client-id';
        OAuth2Client.prototype.verifyIdToken = async () => {
            throw new Error('Invalid token signature: private-token-data');
        };

        const response = createResponse();
        await googleLogin({ body: { credential: 'invalid-google-token' } }, response);

        assert.equal(response.statusCode, 401);
        assert.equal(response.body.message, 'Google sign-in credential is invalid or expired');
        assert.equal(JSON.stringify(response.body).includes('private-token-data'), false);
    } finally {
        OAuth2Client.prototype.verifyIdToken = originalVerifyIdToken;
        if (originalGoogleClientId === undefined) delete process.env.GOOGLE_CLIENT_ID;
        else process.env.GOOGLE_CLIENT_ID = originalGoogleClientId;
    }
});
