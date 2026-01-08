import express from 'express';
import {
  getProductsWithCategory,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
} from '../controller/product.controller.js';
import { protect, adminOnly } from '../middlewares/auth.js';

const router = express.Router();

// Public routes
router.get('/', getProductsWithCategory);         // All products with category
router.get('/:id', getProductById);                // Single product

// Protected Admin routes
router.post('/', protect, adminOnly, createProduct);
router.put('/:id', protect, adminOnly, updateProduct);
router.delete('/:id', protect, adminOnly, deleteProduct);

export default router;