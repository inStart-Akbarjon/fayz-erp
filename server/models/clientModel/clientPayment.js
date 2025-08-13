const mongoose = require('mongoose');

const clientPaymentSchema = new mongoose.Schema({
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client',
    required: true,
  },
  clientAgreementId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ClientAgreement',
    required: true,
  },
  paymentDate: {
    type: Date,
    default: Date.now,
  },
  totalPaidTJS: {
    type: Number,
    required: true,
  },
  exchangeProfitOrLoss: {
    type: Number, // 💰 положительный — прибыль, отрицательный — убыток
    default: 0,
  },
  remainingDebtTJS: {
    type: Number,
    default: 0,
  },
  sales: [
    {
      saleId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Sale',
        required: true,
      },
      paidAmountTJS: {
        type: Number,
        required: false,
      },
      exchangeRateAtPayment: {
        type: Number,
        required: true,
      },
      paidAmountInCurrency: Number,
      requiredBuyBack: Number,
      exchangeProfitOrLoss: Number,
    },
  ],
});

module.exports = mongoose.model('ClientPayment', clientPaymentSchema);
