const mongoose = require('mongoose');

const supplierSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  country: {
    type: String,
    required: false
  },
  phone: {
    type: String,
    required: false
  },
  companyNumber: {
    type: String, // ИНН или регистрационный номер
    required: false
  },
  address: {
    type: String,
    required: false
  },
  contactPerson: {
    type: String,
    required: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Supplier', supplierSchema);
