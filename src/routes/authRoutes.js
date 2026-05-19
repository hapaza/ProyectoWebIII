import express from 'express';
import { register, login, forgotPassword, resetPassword, soloLectura } from '../controllers/authController.js';
import { loginLimiter, registerLimiter } from '../middleware/rateLimiter.js';
import { verifyToken } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', registerLimiter, register);
router.post('/login', loginLimiter, login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/solo-lectura', soloLectura);
router.get('/verify', verifyToken, (req, res) => res.json({ valid: true, user: req.user }));

export default router;