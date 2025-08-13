const mongoose = require('mongoose');

const agreementSchema = new mongoose.Schema({
  supplierId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Supplier',
    required: true,
  },
  agreementNumber: { type: String, required: true },
  agreementDate: { type: Date, required: true },

  // currency: { type: String, enum: ['USD', 'RUB', 'TJS'], required: true }, // удалено
  exchangeRate: { type: Number, required: false },

  // Теперь суммы по каждой валюте
  totalAmount: { type: Map, of: Number, default: {} },      // { USD: 1000, RUB: 50000 }
  paidAmount: { type: Map, of: Number, default: {} },       // { USD: 200, RUB: 10000 }
  remainingDebt: { type: Map, of: Number, default: {} },    // { USD: 800, RUB: 40000 }

  status: { type: String, enum: ['active', 'inactive'], default: 'active' },

  note: { type: String },
});

module.exports = mongoose.model('Agreement', agreementSchema);
