const Agreement = require('../../models/productModel/agreement');
const AgreementPayment = require('../../models/productModel/agreementPayment');
const ProductStock = require('../../models/productModel/productStock');

exports.getAgreementSummary = async (req, res) => {
  try {
    const agreements = await Agreement.find();
    const payments = await AgreementPayment.find();
    const productStocks = await ProductStock.find();

    const summary = {}; // USD, RUB, etc.

    agreements.forEach(agreement => {
      const { currency, _id } = agreement;

      const relatedStocks = productStocks.filter(p => p.agreementId.toString() === _id.toString());
      const relatedPayments = payments.filter(p => p.agreementId.toString() === _id.toString());

      const totalAmount = relatedStocks.reduce((sum, stock) => sum + stock.price * stock.quantity, 0);
      const paidAmount = relatedPayments.reduce((sum, p) => sum + p.amount, 0);
      const remaining = totalAmount - paidAmount;

      if (!summary[currency]) {
        summary[currency] = { total: 0, paid: 0, remaining: 0 };
      }

      summary[currency].total += totalAmount;
      summary[currency].paid += paidAmount;
      summary[currency].remaining += remaining;
    });

    // Округление значений до 2 знаков
    for (let key in summary) {
      summary[key].total = +summary[key].total.toFixed(2);
      summary[key].paid = +summary[key].paid.toFixed(2);
      summary[key].remaining = +summary[key].remaining.toFixed(2);
    }

    res.json({ summary });
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при получении сводки по договорам', error });
  }
};
