// models/clientAccount.js
const mongoose = require("mongoose");

const clientAccountSchema = new mongoose.Schema({
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Client", // связываем с клиентом
    required: true,
  },
  balanceTJS: {
    type: Number,
    default: 0, // текущий баланс (сумма долгов + предоплат)
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("ClientAccount", clientAccountSchema);
