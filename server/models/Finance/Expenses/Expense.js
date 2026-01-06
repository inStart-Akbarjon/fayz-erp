const mongoose = require("mongoose");

const expenseSchema = new mongoose.Schema({
  category: {
    type: String,
    required: true, // Категория расхода (например, "Транспорт", "Офис", "Зарплата")
  },
  amount: {
    type: Number,
    required: true, // Сумма расхода
  },
  description: {
    type: String,
    default: "", // Описание расхода
  },
  date: {
    type: Date,
    default: Date.now, // Когда был расход
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User", // кто добавил (если нужно отслеживать сотрудников)
    required: false,
  },
});

module.exports = mongoose.model("Expense", expenseSchema);
