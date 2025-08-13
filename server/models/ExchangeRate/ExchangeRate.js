
const mongoose = require("mongoose")

const exchangeRateSchema = new mongoose.Schema({
  date: { type: String, required: true, unique: true }, // YYYY-MM-DD
  USD: { type: Number, required: false },
  RUB: { type: Number, required: false },
  EUR: { type: Number, required: false },
  UZS: { type: Number, required: false },
})

module.exports = mongoose.model("ExchangeRate", exchangeRateSchema)
