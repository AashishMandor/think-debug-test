import PDFDocument from 'pdfkit';
import Order from '../model/Order.js';

export const generateSalesReportPDF = async (period = 'daily') => {
  const doc = new PDFDocument();
  let startDate = new Date();
  if (period === 'daily') startDate.setDate(startDate.getDate() - 1);
  else if (period === 'weekly') startDate.setDate(startDate.getDate() - 7);
  else if (period === 'monthly') startDate.setMonth(startDate.getMonth() - 1);

  const orders = await Order.find({ createdAt: { $gte: startDate } }).populate('items.product');

  doc.text(`Sales Report - ${period}`, { align: 'center' });
  let totalRevenue = 0;
  orders.forEach(order => {
    doc.text(`Order ID: ${order._id} - Total: ${order.totalAmount}`);
    totalRevenue += order.totalAmount;
  });
  doc.text(`Total Revenue: ${totalRevenue}`);

  return doc; // Pipe to response in controller
};