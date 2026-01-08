import mongoose from 'mongoose';

const couponSchema = new mongoose.Schema({
  code: { type: String, unique: true, required: true },
  discountPercent: { type: Number, required: true },
  validUntil: Date
});

export default mongoose.model('Coupon', couponSchema);


