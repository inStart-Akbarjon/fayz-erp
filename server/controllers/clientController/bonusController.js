// controllers/bonusController.js
const Sale = require("../../models/clientModel/sale");
const BonusRate = require("../../models/clientModel/bonusRate");
const BonusPayment = require("../../models/clientModel/bonusPayment");

exports.getUnpaidBonuses = async (req, res) => {
  try {
    const bonusRates = await BonusRate.find();
    const result = [];

    for (const rate of bonusRates) {
      const { category, bonusPerUnit } = rate;

      // Найдём последние выплаты бонусов по каждой категории и клиенту
      const lastPayments = await BonusPayment.aggregate([
        { $match: { category } },
        {
          $group: {
            _id: "$clientId",
            lastPaidAt: { $max: "$paidAt" }
          }
        }
      ]);

      const clientToLastDate = {};
      lastPayments.forEach(lp => {
        clientToLastDate[lp._id.toString()] = lp.lastPaidAt;
      });

      // Найдём все продажи по этой категории
      const sales = await Sale.find({ category }).populate("clientId");

      // Группируем по клиенту
      const bonusesByClient = {};

      for (const sale of sales) {
        const clientId = sale.clientId._id.toString();
        const lastPaid = clientToLastDate[clientId] || new Date(0); // если не было выплат

        if (sale.createdAt > lastPaid) {
          if (!bonusesByClient[clientId]) {
            bonusesByClient[clientId] = {
              clientId,
              clientName: sale.clientId.name,
              category,
              quantity: 0,
              bonusPerUnit,
              sumOfBonus: 0,
            };
          }

          bonusesByClient[clientId].quantity += sale.quantity;
        }
      }

      // Добавляем суммы бонусов
      Object.values(bonusesByClient).forEach((bonus) => {
        bonus.sumOfBonus = bonus.quantity * bonus.bonusPerUnit;
        result.push(bonus);
      });
    }

    res.json(result);
  } catch (err) {
    console.error("Error calculating bonuses:", err);
    res.status(500).json({ error: "Ошибка при подсчёте бонусов" });
  }
};

exports.payBonus = async (req, res) => {
  try {
    const { clientId, category, quantityPaidFor, bonusPerUnit } = req.body;

    const totalBonusAmount = quantityPaidFor * bonusPerUnit;

    const payment = await BonusPayment.create({
      clientId,
      category,
      quantityPaidFor,
      bonusPerUnit,
      totalBonusAmount,
    });

    res.status(201).json(payment);
  } catch (err) {
    console.error("Ошибка при выплате бонуса:", err);
    res.status(500).json({ error: "Ошибка при выплате бонуса" });
  }
};
