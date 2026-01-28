const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const { requireAdmin } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure upload dir exists
const uploadDir = path.join(__dirname, '..', 'uploads', 'products');
try { fs.mkdirSync(uploadDir, { recursive: true }); } catch (e) {}

// Multer storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) { cb(null, uploadDir); },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname) || '';
    const name = Date.now() + '-' + Math.random().toString(36).slice(2,8) + ext;
    cb(null, name);
  }
});

// File filter
function imageFilter(req, file, cb){
  const ok = ['image/jpeg','image/png','image/webp'].indexOf(file.mimetype) !== -1;
  if (ok) cb(null, true); else cb(new Error('Only jpg/png/webp images are allowed'));
}

const upload = multer({ storage: storage, fileFilter: imageFilter, limits: { fileSize: 5 * 1024 * 1024 } });

// GET /api/products - public
router.get('/', async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    return res.json(products);
  } catch (err) {
    console.error('GET /api/products error', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/products - admin only (accepts multipart/form-data or JSON)
router.post('/', requireAdmin, upload.single('image'), async (req, res) => {
  try {
    // If multipart/form-data, multer populates req.file and req.body
    const body = req.body || {};
    const name = body.name;
    const price = body.price;
    const description = body.description || '';

    if (!name || price === undefined || price === null) {
      return res.status(400).json({ message: 'Name and price are required' });
    }

    let imagePath = '';
    if (req.file && req.file.filename) {
      // store a web-accessible path
      imagePath = '/uploads/products/' + req.file.filename;
    } else if (body.image) {
      // fallback: client sent base64 or URL in JSON body
      imagePath = body.image;
    }

    const p = new Product({ name: String(name).trim(), price: Number(price), description: description || '', image: imagePath });
    await p.save();
    return res.status(201).json(p);
  } catch (err) {
    console.error('POST /api/products error', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/products/:id - admin only
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const id = req.params.id;
    const deleted = await Product.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'Product not found' });
    return res.json({ message: 'Deleted', id: deleted._id });
  } catch (err) {
    console.error('DELETE /api/products/:id error', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
