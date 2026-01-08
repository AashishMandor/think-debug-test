import cron from 'node-cron';
// import Product from '../model/Product.js';
cron.schedule('0 0 * * *', async () => { // Daily 
  console.log('Running stock audit...');
  const lowStock = await Product.find({ stock: { $lt: 10 } });
  console.log('Low stock products:', lowStock);
});