const mongoose = require('mongoose');

const clientAgreementSchema = new mongoose.Schema({
  clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
  agreementNumber: { type: String, required: false },
  agreementDate: { type: Date, required: true },
  note: { type: String },
  status: { type: String, enum: ['active', 'closed'], default: 'active' },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('ClientAgreement', clientAgreementSchema);
