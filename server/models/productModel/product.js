const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String },
  description: { type: String },
  unit: { type: String, required: true }, // шт, м, кг
  country: { type: String },
  color: { type: String },
  thickness: { type: Number },
  surface: { type: String },
  width: { type: Number },
  length: { type: Number },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Product', productSchema);
