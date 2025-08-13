const mongoose = require('mongoose');

const productCategorySchema = new mongoose.Schema({
  category: { type: String, required: true },
  categorySymbol: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ProductCategory', productCategorySchema);
