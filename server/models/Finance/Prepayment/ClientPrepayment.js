// models/clientPrepayment.js
const mongoose = require("mongoose");

const clientPrepaymentSchema = new mongoose.Schema({
  accountId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "ClientAccount",
    required: true,
  },
  amountTJS: {
    type: Number,
    required: true,
  },
  description: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("ClientPrepayment", clientPrepaymentSchema);
