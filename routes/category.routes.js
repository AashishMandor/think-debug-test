// routes/category.routes.js

import express from 'express';
import {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
  getCategoryByIdWithProducts,
} from '../controller/category.controller.js';
import { protect, adminOnly } from '../middlewares/auth.js';

const router = express.Router();

// Public routes
router.get('/', getCategories);                              // All categories (with product count)
router.get('/:id', getCategoryById);                          // Single category basic info
router.get('/:id/products', getCategoryByIdWithProducts);    // ←

// Admin-only routes
router.post('/', protect, adminOnly, createCategory);         // POST /api/categories
router.put('/:id', protect, adminOnly, updateCategory);       // PUT /api/categories/:id
router.delete('/:id', protect, adminOnly, deleteCategory);    // DELETE /api/categories/:id

export default router;