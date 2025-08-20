// controllers/clientPrepaymentController.js
const ClientAccount = require("../../../models/Finance/Prepayment/ClientAccount");
const ClientPrepayment = require("../../../models/Finance/Prepayment/ClientPrepayment");

// Создать предоплату
exports.createPrepayment = async (req, res) => {
  try {
    const { accountId, amountTJS, description } = req.body;

    const prepayment = new ClientPrepayment({ accountId, amountTJS, description });
    await prepayment.save();

    // обновляем баланс лицевого счёта
    await ClientAccount.findByIdAndUpdate(accountId, {
      $inc: { balanceTJS: amountTJS },
    });

    res.status(201).json(prepayment);
  } catch (err) {
    res.status(500).json({ error: "Ошибка при создании предоплаты" });
  }
};

// Получить все предоплаты по счёту
exports.getPrepaymentsByAccount = async (req, res) => {
  try {
    const { accountId } = req.params;
    const prepayments = await ClientPrepayment.find({ accountId }).sort({ createdAt: -1 });
    res.json(prepayments);
  } catch (err) {
    res.status(500).json({ error: "Ошибка при получении предоплат" });
  }
};

// Обновить предоплату
exports.updatePrepayment = async (req, res) => {
  try {
    const { id } = req.params;
    const { amountTJS, description } = req.body;

    const oldPrepayment = await ClientPrepayment.findById(id);
    if (!oldPrepayment) return res.status(404).json({ error: "Предоплата не найдена" });

    // корректируем баланс (убираем старую сумму и добавляем новую)
    const diff = amountTJS - oldPrepayment.amountTJS;
    await ClientAccount.findByIdAndUpdate(oldPrepayment.accountId, {
      $inc: { balanceTJS: diff },
    });

    oldPrepayment.amountTJS = amountTJS;
    oldPrepayment.description = description;
    await oldPrepayment.save();

    res.json(oldPrepayment);
  } catch (err) {
    res.status(500).json({ error: "Ошибка при обновлении предоплаты" });
  }
};

// Удалить предоплату
exports.deletePrepayment = async (req, res) => {
  try {
    const { id } = req.params;

    const prepayment = await ClientPrepayment.findByIdAndDelete(id);
    if (!prepayment) return res.status(404).json({ error: "Предоплата не найдена" });

    // корректируем баланс
    await ClientAccount.findByIdAndUpdate(prepayment.accountId, {
      $inc: { balanceTJS: -prepayment.amountTJS },
    });

    res.json({ message: "Предоплата удалена" });
  } catch (err) {
    res.status(500).json({ error: "Ошибка при удалении предоплаты" });
  }
};