// controllers/clientAccountController.js
const ClientAccount = require("../../../models/Finance/Prepayment/ClientAccount");

// Создать лицевой счёт
exports.createAccount = async (req, res) => {
  try {
    const { clientId } = req.body;

    const account = new ClientAccount({ clientId });
    await account.save();

    res.status(201).json(account);
  } catch (err) {
    res.status(500).json({ error: "Ошибка при создании лицевого счёта" });
  }
};

// Получить все счета
exports.getAccounts = async (req, res) => {
  try {
    const accounts = await ClientAccount.find().populate("clientId");
    res.json(accounts);
  } catch (err) {
    res.status(500).json({ error: "Ошибка при получении счетов" });
  }
};

// Получить счёт по ID
exports.getAccountById = async (req, res) => {
  try {
    const account = await ClientAccount.findById(req.params.id).populate("clientId");
    if (!account) return res.status(404).json({ error: "Счёт не найден" });
    res.json(account);
  } catch (err) {
    res.status(500).json({ error: "Ошибка при получении счёта" });
  }
};

// Удалить счёт
exports.deleteAccount = async (req, res) => {
  try {
    const account = await ClientAccount.findByIdAndDelete(req.params.id);
    if (!account) return res.status(404).json({ error: "Счёт не найден" });
    res.json({ message: "Счёт удалён" });
  } catch (err) {
    res.status(500).json({ error: "Ошибка при удалении счёта" });
  }
};
