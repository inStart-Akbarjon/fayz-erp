// models/BonusPayment.js
const mongoose = require('mongoose');

const bonusPaymentSchema = new mongoose.Schema({
  clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
  category: { type: String, required: true },
  quantityPaidFor: { type: Number, required: true },
  bonusPerUnit: { type: Number, required: true },
  totalBonusAmount: { type: Number, required: true },
  paidAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('BonusPayment', bonusPaymentSchema);
