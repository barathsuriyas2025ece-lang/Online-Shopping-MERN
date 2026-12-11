const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const User = require('../modules/user');

const googleAuthClient = new OAuth2Client();
const invalidGoogleTokenPrefixes = [
    'Wrong number of segments in token:',
    "Can't parse token envelope:",
    "Can't parse token payload:",
    'No pem found for envelope:',
    'Invalid token signature:',
    'No issue time in token:',
    'No expiration time in token:',
    'iat field using invalid format',
    'exp field using invalid format',
    'Expiration time too far in future:',
    'Token used too early,',
    'Token used too late,',
    'Invalid issuer, expected one of',
    'Wrong recipient, payload audience != requiredAudience'
];

const isInvalidGoogleTokenError = (error) => error instanceof Error &&
    invalidGoogleTokenPrefixes.some((prefix) => error.message.startsWith(prefix));

const createToken = (user) => jwt.sign(
    { sub: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
);

const getUserDetails = ({ name, age, address, mobile, email, id, role }) => ({
    id,
    name,
    age,
    address,
    mobile,
    email,
    role
});

exports.register = async (req, res) => {
    const { name, age, address, mobile, email, password } = req.body;
    const mobileDigits = typeof mobile === 'string' ? mobile.replace(/\D/g, '') : '';
    if (
        typeof name !== 'string' || !name.trim() ||
        !Number.isInteger(Number(age)) || Number(age) < 1 || Number(age) > 120 ||
        typeof address !== 'string' || !address.trim() ||
        typeof mobile !== 'string' || !/^[+()\d\s-]{7,20}$/.test(mobile.trim()) || mobileDigits.length < 7 ||
        typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
        typeof password !== 'string' || password.length < 8 ||
        !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)
    ) {
        return res.status(400).json({ message: 'Enter valid profile details and a strong password with uppercase, lowercase, and number characters' });
    }

    try {
        const user = await User.create({
            name,
            age: Number(age),
            address,
            mobile,
            email,
            passwordHash: await bcrypt.hash(password, 12)
        });

        res.status(201).json({
            token: createToken(user),
            user: getUserDetails(user)
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: 'An account with this email already exists' });
        }
        throw error;
    }
};

exports.getAdminUsers = async (_req, res) => {
    const users = await User.find({ role: 'admin' })
        .select('name email createdAt')
        .sort({ createdAt: -1 });
    res.status(200).json({ users });
};

exports.createAdminUser = async (req, res) => {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
        return res.status(400).json({ message: 'Administrator details are required' });
    }

    const { name, age, address, mobile, email, password } = req.body;
    const mobileDigits = typeof mobile === 'string' ? mobile.replace(/\D/g, '') : '';
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

    if (
        typeof name !== 'string' || !name.trim() || name.trim().length > 100 ||
        !Number.isInteger(Number(age)) || Number(age) < 1 || Number(age) > 120 ||
        typeof address !== 'string' || !address.trim() || address.trim().length > 200 ||
        typeof mobile !== 'string' || !/^[+()\d\s-]{7,20}$/.test(mobile.trim()) || mobileDigits.length < 7 ||
        normalizedEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
        return res.status(400).json({ message: 'Enter valid name, age, address, mobile, and email details' });
    }
    if (
        typeof password !== 'string' || password.length < 12 || password.length > 128 ||
        !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)
    ) {
        return res.status(400).json({ message: 'Admin password must be 12 to 128 characters with uppercase, lowercase, and number characters' });
    }

    try {
        const user = await User.create({
            name: name.trim(),
            age: Number(age),
            address: address.trim(),
            mobile: mobile.trim(),
            email: normalizedEmail,
            passwordHash: await bcrypt.hash(password, 12),
            role: 'admin'
        });
        res.status(201).json({ user: getUserDetails(user) });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: 'An account with this email already exists' });
        }
        throw error;
    }
};

exports.login = async (req, res) => {
    const { email, password } = req.body;
    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
    if (!user || !user.passwordHash || !(await bcrypt.compare(password, user.passwordHash))) {
        return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.status(200).json({
        token: createToken(user),
        user: getUserDetails(user)
    });
};

exports.googleLogin = async (req, res) => {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const { credential } = req.body || {};
    if (!clientId) {
        return res.status(503).json({ message: 'Google sign-in is not configured' });
    }
    if (typeof credential !== 'string' || !credential.trim()) {
        return res.status(400).json({ message: 'A Google credential is required' });
    }

    let payload;
    try {
        const ticket = await googleAuthClient.verifyIdToken({
            idToken: credential,
            audience: clientId
        });
        payload = ticket.getPayload();
    } catch (error) {
        if (isInvalidGoogleTokenError(error)) {
            return res.status(401).json({ message: 'Google sign-in credential is invalid or expired' });
        }
        throw error;
    }

    if (
        !payload ||
        typeof payload.sub !== 'string' ||
        typeof payload.email !== 'string' ||
        payload.email_verified !== true
    ) {
        return res.status(401).json({ message: 'A verified Google account is required' });
    }

    const email = payload.email.trim().toLowerCase();
    let user = await User.findOne({ googleId: payload.sub }).select('+googleId');
    if (!user) {
        user = await User.findOne({ email }).select('+googleId');
        if (user) {
            if (user.googleId && user.googleId !== payload.sub) {
                return res.status(409).json({ message: 'This email is already linked to another Google account' });
            }
            user.googleId = payload.sub;
            await user.save();
        } else {
            try {
                user = await User.create({
                    name: typeof payload.name === 'string' && payload.name.trim()
                        ? payload.name.trim()
                        : email.split('@')[0],
                    email,
                    googleId: payload.sub
                });
            } catch (error) {
                if (error.code === 11000) {
                    return res.status(409).json({ message: 'An account with this email already exists' });
                }
                throw error;
            }
        }
    }

    res.status(200).json({
        token: createToken(user),
        user: getUserDetails(user)
    });
};

exports.me = async (req, res) => {
    res.status(200).json({ user: getUserDetails(req.user) });
};

exports.updateMe = async (req, res) => {
    const { name, age, address, mobile } = req.body;
    const mobileDigits = typeof mobile === 'string' ? mobile.replace(/\D/g, '') : '';
    if (
        typeof name !== 'string' || !name.trim() ||
        !Number.isInteger(Number(age)) || Number(age) < 1 || Number(age) > 120 ||
        typeof address !== 'string' || !address.trim() ||
        typeof mobile !== 'string' || !/^[+()\d\s-]{7,20}$/.test(mobile.trim()) || mobileDigits.length < 7
    ) {
        return res.status(400).json({ message: 'Enter valid profile details' });
    }

    req.user.name = name.trim();
    req.user.age = Number(age);
    req.user.address = address.trim();
    req.user.mobile = mobile.trim();
    await req.user.save();
    res.status(200).json({ user: getUserDetails(req.user) });
};

exports.changePassword = async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    if (typeof currentPassword !== 'string' || typeof newPassword !== 'string') {
        return res.status(400).json({ message: 'Current and new passwords are required' });
    }
    if (newPassword.length < 8 || !/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
        return res.status(400).json({ message: 'The new password must contain 8+ characters with uppercase, lowercase, and numbers' });
    }

    const user = await User.findById(req.user._id).select('+passwordHash');
    if (!user.passwordHash) {
        return res.status(409).json({ message: 'This account uses Google sign-in and has no password to change' });
    }
    if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
        return res.status(401).json({ message: 'The current password is incorrect' });
    }
    user.passwordHash = await bcrypt.hash(newPassword, 12);
    await user.save();
    res.status(200).json({ message: 'Password changed successfully' });
};
