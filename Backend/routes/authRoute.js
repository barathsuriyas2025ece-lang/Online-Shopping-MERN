const express = require('express');
const {
    register,
    login,
    googleLogin,
    me,
    updateMe,
    changePassword,
    getAdminUsers,
    createAdminUser
} = require('../controllers/authController');
const { authenticate, authorizeAdmin } = require('../middleware/auth');

const authRouter = express.Router();

authRouter.post('/register', register);
authRouter.post('/login', login);
authRouter.post('/google', googleLogin);
authRouter.get('/admin/users', authenticate, authorizeAdmin, getAdminUsers);
authRouter.post('/admin/users', authenticate, authorizeAdmin, createAdminUser);
authRouter.get('/me', authenticate, me);
authRouter.patch('/me', authenticate, updateMe);
authRouter.post('/change-password', authenticate, changePassword);

module.exports = authRouter;
