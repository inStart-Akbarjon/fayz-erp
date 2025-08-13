// models/BonusRate.js
const mongoose = require('mongoose');

const bonusRateSchema = new mongoose.Schema({
  category: { type: String, required: true },
  bonusPerUnit: { type: Number, required: true }, // сколько бонуса за единицу
});

module.exports = mongoose.model('BonusRate', bonusRateSchema);