const Expense = require("../../../models/Finance/Expenses/Expense");

// Создать расход
exports.createExpense = async (req, res) => {
  try {
    const { category, amount, description, date } = req.body;

    const expense = new Expense({
      category,
      amount,
      description,
      date,
      createdBy: req.user ? req.user._id : null, // если есть авторизация
    });

    await expense.save();
    res.status(201).json(expense);
  } catch (error) {
    res.status(500).json({ message: "Ошибка при создании расхода", error });
  }
};

// Получить все расходы
exports.getExpenses = async (req, res) => {
  try {
    const expenses = await Expense.find().sort({ date: -1 });
    res.json(expenses);
  } catch (error) {
    res.status(500).json({ message: "Ошибка при получении расходов", error });
  }
};

// Получить один расход
exports.getExpenseById = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) return res.status(404).json({ message: "Расход не найден" });
    res.json(expense);
  } catch (error) {
    res.status(500).json({ message: "Ошибка при получении расхода", error });
  }
};

// Обновить расход
exports.updateExpense = async (req, res) => {
  try {
    const { category, amount, description, date } = req.body;

    const expense = await Expense.findByIdAndUpdate(
      req.params.id,
      { category, amount, description, date },
      { new: true }
    );

    if (!expense) return res.status(404).json({ message: "Расход не найден" });

    res.json(expense);
  } catch (error) {
    res.status(500).json({ message: "Ошибка при обновлении расхода", error });
  }
};

// Удалить расход
exports.deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findByIdAndDelete(req.params.id);
    if (!expense) return res.status(404).json({ message: "Расход не найден" });
    res.json({ message: "Расход удалён" });
  } catch (error) {
    res.status(500).json({ message: "Ошибка при удалении расхода", error });
  }
};

// Получить общую сумму расходов
// Хелпер: получить фильтр по дате
const getDateFilter = (query) => {
  const { startDate, endDate } = query;
  let filter = {};

  if (startDate && endDate) {
    filter.date = {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    };
  } else if (startDate) {
    filter.date = { $gte: new Date(startDate) };
  } else if (endDate) {
    filter.date = { $lte: new Date(endDate) };
  }

  return filter;
};

// Общая сумма расходов с фильтром по датам
exports.getTotalExpenses = async (req, res) => {
  try {
    const dateFilter = getDateFilter(req.query);

    const result = await Expense.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" }
        }
      }
    ]);

    const total = result.length > 0 ? result[0].total : 0;
    res.json({ total });
  } catch (error) {
    res.status(500).json({ message: "Ошибка при получении общей суммы расходов", error });
  }
};

// Расходы по категориям с фильтром
exports.getExpensesByCategory = async (req, res) => {
  try {
    const dateFilter = getDateFilter(req.query);

    const result = await Expense.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: "$category",
          total: { $sum: "$amount" },
          count: { $sum: 1 }
        }
      },
      { $sort: { total: -1 } }
    ]);

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: "Ошибка при получении расходов по категориям", error });
  }
};

// Расходы по датам с фильтром
exports.getExpensesByDate = async (req, res) => {
  try {
    const dateFilter = getDateFilter(req.query);

    const result = await Expense.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
          total: { $sum: "$amount" },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: "Ошибка при получении расходов по датам", error });
  }
};
