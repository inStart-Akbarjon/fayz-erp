const Sale = require('../../models/clientModel/sale');
const ClientPayment = require('../../models/clientModel/clientPayment');

exports.getClientAgreementSummary = async (req, res) => {
  try {
    const { agreementId } = req.params;
    // Все продажи по договоренности
    const sales = await Sale.find({ clientAgreementId: agreementId });
    // Все оплаты по договоренности
    const payments = await ClientPayment.find({ clientAgreementId: agreementId });

    const totalAmount = sales.reduce((sum, sale) => sum + (sale.salePriceTJS * sale.quantity), 0);
    const paid = payments.reduce((sum, p) => sum + (p.totalPaidTJS || 0), 0);
    const remainingDebt = totalAmount - paid;

    res.json({
      agreementId,
      totalAmount: +totalAmount.toFixed(2),
      paid: +paid.toFixed(2),
      remainingDebt: +remainingDebt.toFixed(2),
      sales,
      payments
    });
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при получении сводки по договоренности', error: error.message });
  }
}; 