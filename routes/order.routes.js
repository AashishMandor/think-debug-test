// routes/order.routes.js

import express from 'express';
import {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
} from '../controller/order.controller.js';
import { protect, adminOnly } from '../middlewares/auth.js';
import { body } from 'express-validator';

const router = express.Router();

// Validation for creating order
const orderValidation = [
  body('items')
    .isArray({ min: 1 })
    .withMessage('Items must be a non-empty array'),
  body('items.*.product')
    .isMongoId()
    .withMessage('Invalid product ID'),
  body('items.*.quantity')
    .isInt({ min: 1 })
    .withMessage('Quantity must be at least 1'),
  body('couponCode')
    .optional()
    .isString()
    .trim(),
];

// Routes
router
  .route('/')
  .post(protect, orderValidation, createOrder)       
  .get(protect, adminOnly, getAllOrders);            

router
  .route('/myorders')
  .get(protect, getMyOrders);                        

router
  .route('/:id')
  .get(protect, getOrderById)                    
  .patch(protect, adminOnly, updateOrderStatus);     
export default router;