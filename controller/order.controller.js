// controllers/order.controller.js

import Order from '../model/Order.js';
import Coupon from '../model/Coupon.js';
import { validationResult } from 'express-validator';

// Create new order
export const createOrder = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { items, couponCode } = req.body;

  if (!items || items.length === 0) {
    return res.status(400).json({ success: false, message: 'Order must contain at least one item' });
  }

  let total = 0;
  let discount = 0;
  let appliedCoupon = null;

  try {
    // Validate products, calculate total, update stock
    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) {
        return res.status(404).json({ success: false, message: `Product not found: ${item.product}` });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name}. Available: ${product.stock}`,
        });
      }

      // Calculate total
      total += product.price * item.quantity;

      // Deduct stock
      product.stock -= item.quantity;
      await product.save();

      // Emit low stock alert if below threshold
      if (product.stock < 10) {
        req.io.emit('lowStock', {
          productId: product._id,
          name: product.name,
          stock: product.stock,
        });
      }
    }

    // Apply coupon if provided
    if (couponCode) {
      const coupon = await Coupon.findOne({
        code: couponCode.toUpperCase(),
        isActive: true,
        validUntil: { $gt: new Date() },
      });

      if (coupon) {
        discount = (total * coupon.discountPercent) / 100;
        appliedCoupon = coupon._id;

        // Optional: Increment usage count
        coupon.usedCount += 1;
        await coupon.save();
      } else {
        return res.status(400).json({ success: false, message: 'Invalid or expired coupon' });
      }
    }

    // Create order
    const order = await Order.create({
      user: req.user._id,
      items: items.map((item) => ({
        product: item.product,
        quantity: item.quantity,
        price: (Product.findById(item.product)).price, 
      })),
      totalAmount: total - discount,
      discountAmount: discount,
      couponApplied: appliedCoupon,
      status: 'pending', 
    });

    // Populate for response
    const populatedOrder = await Order.findById(order._id)
      .populate('items.product', 'name image price')
      .populate('user', 'name email')
      .populate('couponApplied', 'code discountPercent');

    // Emit real-time order notification to admin dashboard
    req.io.emit('newOrder', {
      orderId: populatedOrder._id,
      total: populatedOrder.totalAmount,
      user: populatedOrder.user.name,
      status: populatedOrder.status,
    });

    res.status(201).json({
      success: true,
      order: populatedOrder,
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ success: false, message: 'Server error while creating order' });
  }
};

// Get logged-in user's orders
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate('items.product', 'name image')
      .populate('couponApplied', 'code');

    res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get single order (user or admin)
export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('items.product', 'name image price')
      .populate('user', 'name email')
      .populate('couponApplied', 'code discountPercent');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Allow user to see their own order, or admin to see any
    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Admin: Get all orders with filters
export const getAllOrders = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    let query = {};
    if (status) query.status = status;

    const orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate('user', 'name email')
      .populate('items.product', 'name');

    const total = await Order.countDocuments(query);

    res.json({
      success: true,
      count: orders.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      orders,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Admin: Update order status
export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('user', 'name');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Emit real-time update
    req.io.emit('orderStatusUpdate', {
      orderId: order._id,
      status: order.status,
      userId: order.user._id,
    });

    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};