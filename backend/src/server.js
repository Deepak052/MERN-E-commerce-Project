import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import connectDB from './config/db.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import { seedSuperadmin } from './seed/seedSuperadmin.js';
import compression from 'compression';
import cookieParser from 'cookie-parser';

// Route Imports
import authRoutes from './routes/authRoutes.js';
import adminUserRoutes from './routes/adminUserRoutes.js';
import productRoutes from './routes/productRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import couponRoutes from './routes/couponRoutes.js';
import bannerRoutes from './routes/bannerRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import storeSettingsRoutes from './routes/storeSettingsRoutes.js';
import layoutRoutes from './routes/layoutRoutes.js';
import brandRoutes from './routes/brandRoutes.js';
import attributeRoutes from './routes/attributeRoutes.js';
import warehouseRoutes from './routes/warehouseRoutes.js';
import userRoutes from './routes/userRoutes.js';
import superadminRoutes from './routes/superadminRoutes.js';
import { handleRazorpayWebhook } from './controllers/orderController.js';
import './config/redis.js';
import './config/kafka.js';

const app = express();
app.use(compression());
app.use(cookieParser());
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Dynamic CORS configuration: allows localhost dev ports + env ALLOWED_ORIGINS / CLIENT_URL / PARTNER_URL
const defaultOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175',
  'http://localhost:5176',
];
const envOrigins = [
  ...(process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : []),
  process.env.CLIENT_URL,
  process.env.PARTNER_URL,
  process.env.FRONTEND_URL,
]
  .filter(Boolean)
  .map((o) => o.trim().replace(/\/+$/, ''));
const allowedOrigins = Array.from(new Set([...defaultOrigins, ...envOrigins]));

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin) || origin.endsWith('.netlify.app')) {
        callback(null, true);
      } else {
        callback(new Error(`Blocked by CORS policy: ${origin}`));
      }
    },
    credentials: true,
  })
);

app.use(
  express.json({
    limit: '10mb',
    verify: (req, res, buf) => {
      if (req.originalUrl && req.originalUrl.includes('/webhooks')) {
        req.rawBody = buf.toString();
      }
    },
  })
);
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use('/uploads', express.static(path.join(__dirname, '/uploads')));

// Health checks
app.get('/', (req, res) => res.json({ status: 'ok', service: 'ShopSphere API', timestamp: new Date() }));
app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date() }));
app.get('/api/v1/health', (req, res) => res.json({ status: 'ok', timestamp: new Date() }));

// Webhook receiver (Idempotent background processing)
app.post('/api/v1/webhooks/razorpay', handleRazorpayWebhook);

// Version 1 Routes (Flat, No Tenant Layers)
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/admin-users', adminUserRoutes);
app.use('/api/v1/products', productRoutes);
app.use('/api/v1/categories', categoryRoutes);
app.use('/api/v1/orders', orderRoutes);
app.use('/api/v1/coupons', couponRoutes);
app.use('/api/v1/banners', bannerRoutes);
app.use('/api/v1/cart', cartRoutes);
app.use('/api/v1/store-settings', storeSettingsRoutes);
app.use('/api/v1/brands', brandRoutes);
app.use('/api/v1/attributes', attributeRoutes);
app.use('/api/v1/warehouses', warehouseRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/superadmin', superadminRoutes);
app.use('/api/layout', layoutRoutes);

// Error Middlewares
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
const startServer = async () => {
  await connectDB();
  await seedSuperadmin();
  app.listen(PORT, '0.0.0.0', () => console.log(`Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`));
};

startServer();
