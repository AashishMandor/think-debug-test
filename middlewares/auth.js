// middlewares/auth.js

import jwt from 'jsonwebtoken';
import User from '../model/User.js';  // ← सही path: models (plural)

export const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, no token provided',
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const currentUser = await User.findById(decoded.id).select('-password');

    if (!currentUser) {
      return res.status(401).json({
        success: false,
        message: 'User not found',
      });
    }

    req.user = currentUser;
    next();  

  } catch (error) {
    console.error('JWT Verify Error:', error.message);

    return res.status(401).json({
      success: false,
      message: 'Not authorized, invalid token',
    });
  }
};

export const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();  
  }

  return res.status(403).json({
    success: false,
    message: 'Access denied: Admin only',
  });
};