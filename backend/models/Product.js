const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  price: { type: Number, required: true },
  description: { type: String, default: '' },
  image: { type: String, default: '' }, // base64 or URL
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Product', productSchema);
