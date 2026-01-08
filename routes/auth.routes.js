import express from 'express';
import { protect, adminOnly } from '../middlewares/auth.js';

import { body } from 'express-validator';
import { register, login, getMe, updateProfile } from '../controller/auth.controller.js';

const router = express.Router();

// Validation chains
const registerValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
];

const loginValidation = [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').exists().withMessage('Password is required'),
];

// Routes
router.post('/register', registerValidation, register);
router.post('/login', loginValidation, login);
router.get('/me', protect, getMe);                    // Get current user
router.put('/profile', protect, updateProfile);      // Update name/email

export default router;