import express from 'express';
import dotenv from 'dotenv';
import morgan from 'morgan';
import cors from 'cors';
import { Server } from 'socket.io';
import http from 'http';
import connectDB from './config/db.js';
import { swaggerUi, spec } from './config/swagger.js';
import orderRoutes from './routes/order.routes.js';
import productRoutes from './routes/product.routes.js';
import categoryRoutes from './routes/category.routes.js';
import authRoutes from './routes/auth.routes.js';

import './scheduler/stockAudit.js'; 

dotenv.config();
connectDB();

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// Pass io to req in controllers
app.use((req, res, next) => {
  req.io = io;
  next();
});
app.use('/api/auth', authRoutes); 
app.use('/api/orders', orderRoutes);
app.use("/api/categories", categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api-docs', swaggerUi.serve);
app.get('/api-docs', swaggerUi.setup(spec));


const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));