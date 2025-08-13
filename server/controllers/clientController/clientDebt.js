const Sale = require('../../models/clientModel/sale');
const ClientPayment = require('../../models/clientModel/clientPayment');

exports.getClientDebts = async (req, res) => {
  try {
    const { clientId } = req.params;

    // Все продажи клиента
    const sales = await Sale.find({ clientId });

    // Все оплаты клиента
    const payments = await ClientPayment.find({ clientId });

    // Группируем оплаты по saleId
    const paidMap = {};
    for (const pay of payments) {
      for (const s of pay.sales) {
        if (!paidMap[s.saleId]) paidMap[s.saleId] = 0;
        paidMap[s.saleId] += s.paidAmountTJS;
      }
    }

    // Считаем долги по каждой продаже
    const debts = sales.map(sale => {
      // Если цена за всю партию — не умножаем
      const totalAmount = sale.salePriceTJS;
    
      // Если цена за единицу — умножаем
      // const totalAmount = sale.salePriceTJS * sale.quantity;
    
      const paid = paidMap[sale._id] || 0;
      const debt = +(totalAmount - paid).toFixed(2);
    
      return {
        saleId: sale._id,
        clientId: sale.clientId,
        clientAgreementId: sale.clientAgreementId,
        totalAmountTJS: +totalAmount.toFixed(2),
        paidTJS: paid.toFixed(2),
        remainingDebtTJS: debt.toFixed(2),
        currency: sale.currency,
        saleExchangeRate: sale.saleExchangeRate,
        createdAt: sale.createdAt,
      };
    });

    res.json(debts);
  } catch (error) {
    console.error('Ошибка при расчёте долгов клиента:', error);
    res.status(500).json({ message: 'Ошибка при расчёте долгов клиента', error });
  }
};

exports.getClientDebtsByAgreement = async (req, res) => {
  try {
    const clientId = req.params.clientId;

    const sales = await Sale.find({ clientId }).populate('clientAgreementId');
    const payments = await ClientPayment.find({ clientId });   

    const paidMap = {};
    for (const payment of payments) {
      for (const s of payment.sales) {
        if (!paidMap[s.saleId]) paidMap[s.saleId] = 0;
        paidMap[s.saleId] += s.paidAmountTJS;
      }
    }

    // Группируем по договорам
    const agreementDebts = {};

    sales.forEach(sale => {
      // Если нет clientAgreementId, пропускаем
      if (!sale.clientAgreementId || !sale.clientAgreementId._id) return;
      const totalAmount = sale.salePriceTJS * sale.quantity;
      const paid = paidMap[sale._id] || 0;
      const remainingDebt = totalAmount - paid;
      const agreementId = sale.clientAgreementId._id.toString();

      if (!agreementDebts[agreementId]) {
        agreementDebts[agreementId] = {
          agreement: {
            _id: sale.clientAgreementId._id,
            agreementNumber: sale.clientAgreementId.agreementNumber,
            agreementDate: sale.clientAgreementId.agreementDate,
            note: sale.clientAgreementId.note,
            status: sale.clientAgreementId.status,
          },
          totalAmount: 0,
          paid: 0,
          remainingDebt: 0,
          currency: sale.currency,
        };
      }

      agreementDebts[agreementId].totalAmount += totalAmount;
      agreementDebts[agreementId].paid += paid;
      agreementDebts[agreementId].remainingDebt += remainingDebt;
    });

    // Форматируем
    for (const key in agreementDebts) {
      agreementDebts[key].totalAmount = agreementDebts[key].totalAmount.toFixed(2);
      agreementDebts[key].paid = agreementDebts[key].paid.toFixed(2);
      agreementDebts[key].remainingDebt = agreementDebts[key].remainingDebt.toFixed(2);
    }

    res.json({ clientId, agreementDebts });
  } catch (error) {
    console.error('Ошибка при получении долгов клиента по договорам:', error);
    res.status(500).json({ message: 'Ошибка при получении долгов клиента по договорам', error });
  }
};