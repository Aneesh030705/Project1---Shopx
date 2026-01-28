const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
dotenv.config();

const app = express();

// Middlewares
app.use(cors());
// Increase body size limits to allow base64 images or large form bodies
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve uploaded files
const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);

// Products routes
const productRoutes = require('./routes/products');
app.use('/api/products', productRoutes);

// Simple health check
app.get('/', (req, res) => res.json({ ok: true, message: 'E‑Commerce backend running' }));

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) console.warn('MONGODB_URI not set in environment. Connection will fail without it.');

const PORT = process.env.PORT || 5000;

async function start(){
  try{
    if (MONGODB_URI){
      await mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });
      console.log('Connected to MongoDB');
    }
    app.listen(PORT, () => console.log('Server listening on port', PORT));
  } catch(err){
    console.error('Failed to start server', err);
    process.exit(1);
  }
}

start();

/*
Notes:
- Admin role enforcement is implemented in middleware/auth.js via `requireAdmin`.
  That middleware should be attached to any admin-only routes on the server.

- This backend replaces frontend-only authentication. The frontend must send the
  received JWT in the `Authorization: Bearer <token>` header for protected requests.
*/
