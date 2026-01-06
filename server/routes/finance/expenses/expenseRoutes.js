const express = require("express");
const router = express.Router();
const expenseController = require("../../../controllers/finance/expenses/expenseController");

// POST /api/expenses - создать расход
router.post("/", expenseController.createExpense);

// GET /api/expenses - получить все расходы
router.get("/", expenseController.getExpenses);

// GET /api/expenses/:id - получить расход по id
router.get("/:id", expenseController.getExpenseById);

// PUT /api/expenses/:id - обновить расход
router.put("/:id", expenseController.updateExpense);

// DELETE /api/expenses/:id - удалить расход
router.delete("/:id", expenseController.deleteExpense);

// Отчёт: общая сумма расходов
router.get("/reports/total", expenseController.getTotalExpenses);

// Отчёт: расходы по категориям
router.get("/reports/categories", expenseController.getExpensesByCategory);

// Отчёт: расходы по датам
router.get("/reports/dates", expenseController.getExpensesByDate);


module.exports = router;
