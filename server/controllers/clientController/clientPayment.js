const ClientPayment = require('../../models/clientModel/clientPayment');
const Sale = require('../../models/clientModel/sale');
const mongoose = require('mongoose');

exports.addClientPayment = async (req, res) => {
  try {
    const {
      clientId,
      clientAgreementId,
      paymentDate,
      totalPaidTJS,
      sales: salesToPay // [{ saleId, paidAmountTJS, exchangeRateAtPayment }]
    } = req.body;

    let remainingDebtTJS;

    if (!Array.isArray(salesToPay) || salesToPay.length === 0) {
      return res.status(400).json({ message: 'Должен быть указан хотя бы один saleId для оплаты' });
    }

    // Проверка: нельзя оплатить больше, чем текущий долг по договоренности
    // 1. Получить все продажи по договоренности
    const allSales = await Sale.find({ clientAgreementId });
    // 2. Получить все оплаты по договоренности
    const allPayments = await ClientPayment.find({ clientAgreementId });
    // 3. Сумма продаж
    const totalAmount = allSales.reduce((sum, sale) => sum + (sale.salePriceTJS * sale.quantity), 0);
    // 4. Сумма оплат
    const paid = allPayments.reduce((sum, p) => sum + (p.totalPaidTJS || 0), 0);
    // 5. Остаток долга
    const currentDebt = +(totalAmount - paid).toFixed(2);
    if (parseFloat(totalPaidTJS) > currentDebt) {
      return res.status(400).json({ message: `Сумма оплаты (${totalPaidTJS}) превышает текущий долг по договоренности (${currentDebt})` });
    }

    // Для каждой продажи проверяем, сколько осталось долга
    for (const saleInfo of salesToPay) {
      if (!mongoose.Types.ObjectId.isValid(saleInfo.saleId)) {
        return res.status(400).json({ message: `Неверный формат saleId: ${saleInfo.saleId}` });
      }
      // if (saleInfo.paidAmountTJS <= 0) {
      //   return res.status(400).json({ message: `paidAmountTJS должен быть больше нуля` });
      // }
      if (saleInfo.paidAmountTJS > totalPaidTJS) {
        return res.status(400).json({ message: `paidAmountTJS (${saleInfo.paidAmountTJS}) превышает totalPaidTJS (${totalPaidTJS})` });
      }
      
      const sale = await Sale.findById(saleInfo.saleId);
      if (!sale) {
        return res.status(404).json({ message: `Продажа не найдена: ${saleInfo.saleId}` });
      }
      
      // Собираем все предыдущие оплаты по этой продаже
      const payments = await ClientPayment.find({ 'sales.saleId': sale._id });
      const alreadyPaidTJS = payments
      .flatMap(p => p.sales)
      .filter(s => s.saleId.toString() === sale._id.toString())
      .reduce((sum, s) => sum + s.paidAmountTJS, 0);
      
      // Общий долг по этой продаже
      const totalSaleTJS = sale.salePriceTJS;
      remainingDebtTJS = totalSaleTJS - alreadyPaidTJS;
      
      if (saleInfo.paidAmountTJS > remainingDebtTJS) {
        return res.status(400).json({
          message: `Платёж ${saleInfo.paidAmountTJS} превышает оставшийся долг ${remainingDebtTJS.toFixed(2)} по продаже ${sale._id}`
        });
      }
    }

    let totalExchangeProfitOrLoss = 0;
    let detailedSales = [];
    
    detailedSales = await Promise.all(salesToPay.map(async saleInfo => {
      const sale = await Sale.findById(saleInfo.saleId);
      const { requiredBuyBack, salePriceTJS, saleExchangeRate } = sale;
      const paidTJS = saleInfo.paidAmountTJS;
      const paidRate = saleInfo.exchangeRateAtPayment;
      
      // доля оплаты от всей продажи (по TJS)
      const portion = paidTJS / salePriceTJS;
      
      // сколько TJS мы изначально закладывали на эту часть buy‑back
      const oldCoveredTJS = requiredBuyBack * saleExchangeRate * portion;
      
      // сколько TJS нам нужно на выкуп этой части при текущем курсе
      const newCoveredTJS = requiredBuyBack * paidRate * portion;
      
      // курсовой эффект: отрицательное = убыток
      const exchangeProfitOrLoss = +(oldCoveredTJS - newCoveredTJS).toFixed(2);
      
      totalExchangeProfitOrLoss += exchangeProfitOrLoss;
      
      return {
        saleId: sale._id,
        paidAmountTJS: paidTJS,
        exchangeRateAtPayment: paidRate,
        portion: +portion.toFixed(4),
        oldCoveredTJS: +oldCoveredTJS.toFixed(2),
        newCoveredTJS: +newCoveredTJS.toFixed(2),
        exchangeProfitOrLoss
      };
    }));

    const payment = await ClientPayment.create({
      clientId,
      clientAgreementId,
      paymentDate,
      totalPaidTJS,
      remainingDebtTJS,
      exchangeProfitOrLoss: +totalExchangeProfitOrLoss.toFixed(2),
      sales: detailedSales
    });

    res.status(201).json(payment);
  } catch (error) {
    console.error('❌ Ошибка при добавлении оплаты клиента:', error);
    res.status(500).json({ message: 'Ошибка при добавлении оплаты клиента', error: error.message });
  }
};

exports.updateClientPayment = async (req, res) => {
  try {
    const payment = await ClientPayment.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!payment) return res.status(404).json({ message: 'Оплата не найдена' });
    res.json(payment);
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при обновлении оплаты', error });
  }
};

exports.deleteClientPayment = async (req, res) => {
  try {
    const payment = await ClientPayment.findByIdAndDelete(req.params.id);
    if (!payment) return res.status(404).json({ message: 'Оплата не найдена' });
    res.json({ message: 'Оплата удалена' });
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при удалении оплаты', error });
  }
};


