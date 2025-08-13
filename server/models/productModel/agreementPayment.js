// models/agreementPayment.js
const mongoose = require('mongoose');

const agreementPaymentSchema = new mongoose.Schema({
  agreementId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Agreement',
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    enum: ['USD', 'RUB', 'TJS'],
    required: true
  },
  exchangeRate: {
    type: Number,
    required: true
  },
  paymentDate: {
    type: Date,
    default: Date.now
  },
  note: { type: String }
});

module.exports = mongoose.model('AgreementPayment', agreementPaymentSchema);
