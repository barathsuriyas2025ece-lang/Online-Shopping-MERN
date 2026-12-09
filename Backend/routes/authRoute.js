const express = require('express');
const { register, login, me, updateMe, changePassword } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

const authRouter = express.Router();

authRouter.post('/register', register);
authRouter.post('/login', login);
authRouter.get('/me', authenticate, me);
authRouter.patch('/me', authenticate, updateMe);
authRouter.post('/change-password', authenticate, changePassword);

module.exports = authRouter;
