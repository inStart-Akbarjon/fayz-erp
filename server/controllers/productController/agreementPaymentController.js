const AgreementPayment = require('../../models/productModel/agreementPayment');
const Agreement = require('../../models/productModel/agreement');
const ProductStock = require('../../models/productModel/productStock');

// Создание оплаты по договоренности
exports.createAgreementPayment = async (req, res) => {
  try {
    const { agreementId, amount, currency, exchangeRate, paymentDate, note } = req.body;

    // Проверяем обязательные поля
    if (!agreementId || !amount || !currency) {
      return res.status(400).json({ message: 'Отсутствуют обязательные поля' });
    }

    // Проверка договора
    const agreement = await Agreement.findById(agreementId);
    if (!agreement) {
      return res.status(404).json({ message: 'Договорённость не найдена' });
    }

    // Получаем информацию о текущем долге для этой валюты
    const stocks = await ProductStock.find({ agreementId });
    const payments = await AgreementPayment.find({ agreementId, currency });

    // Рассчитываем общую сумму по валюте из товаров
    let totalAmountForCurrency = 0;
    stocks.forEach(stock => {
      if (stock.currency === currency) {
        totalAmountForCurrency += parseFloat(stock.price || 0) * parseFloat(stock.quantity || 0);
      }
    });

    // Рассчитываем уже оплаченную сумму по этой валюте
    const totalPaidForCurrency = payments.reduce((sum, payment) => {
      return sum + parseFloat(payment.amount || 0);
    }, 0);

    // Рассчитываем текущий долг по этой валюте
    const currentDebtForCurrency = totalAmountForCurrency - totalPaidForCurrency;

    // Проверяем, что сумма оплаты не превышает долг
    if (parseFloat(amount) > currentDebtForCurrency) {
      return res.status(400).json({ 
        message: `Сумма оплаты (${amount} ${currency}) превышает долг по договору (${currentDebtForCurrency.toFixed(2)} ${currency})` 
      });
    }

    // Создаем запись об оплате
    const payment = await AgreementPayment.create({
      agreementId,
      amount: parseFloat(amount),
      currency,
      exchangeRate: parseFloat(exchangeRate) || 1,
      paymentDate: paymentDate || new Date(),
      note
    });

    // Обновляем данные о долге в договоренности
    // Вначале получаем все оплаты для всех валют
    const allPayments = await AgreementPayment.find({ agreementId });

    // Рассчитываем оплаченные суммы по каждой валюте
    const paidAmountByCurrency = {};
    allPayments.forEach(pay => {
      if (!paidAmountByCurrency[pay.currency]) {
        paidAmountByCurrency[pay.currency] = 0;
      }
      paidAmountByCurrency[pay.currency] += parseFloat(pay.amount || 0);
    });

    // Рассчитываем общие суммы по каждой валюте
    const totalAmountByCurrency = {};
    stocks.forEach(stock => {
      const stockCurrency = stock.currency;
      if (!totalAmountByCurrency[stockCurrency]) {
        totalAmountByCurrency[stockCurrency] = 0;
      }
      totalAmountByCurrency[stockCurrency] += parseFloat(stock.price || 0) * parseFloat(stock.quantity || 0);
    });

    // Рассчитываем оставшийся долг по каждой валюте
    const remainingDebtByCurrency = {};
    Object.keys(totalAmountByCurrency).forEach(cur => {
      const total = totalAmountByCurrency[cur] || 0;
      const paid = paidAmountByCurrency[cur] || 0;
      remainingDebtByCurrency[cur] = total - paid;
    });

    // Обновляем договоренность
    agreement.totalAmount = totalAmountByCurrency;
    agreement.paidAmount = paidAmountByCurrency;
    agreement.remainingDebt = remainingDebtByCurrency;

    // Для совместимости с фронтендом также обновляем ByСurrency поля
    agreement.totalAmountByCurrency = totalAmountByCurrency;
    agreement.paidAmountByCurrency = paidAmountByCurrency;
    agreement.remainingDebtByCurrency = remainingDebtByCurrency;

    await agreement.save();

    res.status(201).json(payment);
  } catch (error) {
    console.error('Ошибка при добавлении оплаты:', error);
    res.status(500).json({ message: 'Ошибка при добавлении оплаты', error: error.toString() });
  }
};

// Получение всех оплат по договоренности
exports.getPaymentsByAgreement = async (req, res) => {
  try {
    const { agreementId } = req.params;

    if (!agreementId) {
      return res.status(400).json({ message: 'Требуется ID договоренности' });
    }

    const payments = await AgreementPayment.find({ agreementId })
      .sort({ paymentDate: -1 });

    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при получении оплат', error });
  }
};

// Удаление оплаты
exports.deletePayment = async (req, res) => {
  try {
    const { id } = req.params;

    // Находим оплату, чтобы получить ее данные перед удалением
    const payment = await AgreementPayment.findById(id);
    if (!payment) {
      return res.status(404).json({ message: 'Оплата не найдена' });
    }

    const { agreementId, amount, currency } = payment;

    // Удаляем оплату
    await AgreementPayment.findByIdAndDelete(id);

    // Обновляем информацию о долге в договоренности
    const agreement = await Agreement.findById(agreementId);
    if (agreement) {
      const stocks = await ProductStock.find({ agreementId });
      const allPayments = await AgreementPayment.find({ agreementId });

      // Рассчитываем оплаченные суммы по каждой валюте
      const paidAmountByCurrency = {};
      allPayments.forEach(pay => {
        if (!paidAmountByCurrency[pay.currency]) {
          paidAmountByCurrency[pay.currency] = 0;
        }
        paidAmountByCurrency[pay.currency] += parseFloat(pay.amount || 0);
      });

      // Рассчитываем общие суммы по каждой валюте
      const totalAmountByCurrency = {};
      stocks.forEach(stock => {
        const stockCurrency = stock.currency;
        if (!totalAmountByCurrency[stockCurrency]) {
          totalAmountByCurrency[stockCurrency] = 0;
        }
        totalAmountByCurrency[stockCurrency] += parseFloat(stock.price || 0) * parseFloat(stock.quantity || 0);
      });

      // Рассчитываем оставшийся долг по каждой валюте
      const remainingDebtByCurrency = {};
      Object.keys(totalAmountByCurrency).forEach(cur => {
        const total = totalAmountByCurrency[cur] || 0;
        const paid = paidAmountByCurrency[cur] || 0;
        remainingDebtByCurrency[cur] = total - paid;
      });

      // Обновляем договоренность
      agreement.totalAmount = totalAmountByCurrency;
      agreement.paidAmount = paidAmountByCurrency;
      agreement.remainingDebt = remainingDebtByCurrency;

      // Для совместимости с фронтендом также обновляем ByСurrency поля
      agreement.totalAmountByCurrency = totalAmountByCurrency;
      agreement.paidAmountByCurrency = paidAmountByCurrency;
      agreement.remainingDebtByCurrency = remainingDebtByCurrency;

      await agreement.save();
    }

    res.json({ message: 'Оплата успешно удалена' });
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при удалении оплаты', error });
  }
};

// Вывод долгов по договорённости
exports.getDebtByAgreement = async (req, res) => {
  try {
    const { agreementId } = req.params;

    // Получаем информацию о договоренности
    const agreement = await Agreement.findById(agreementId);
    if (!agreement) {
      return res.status(404).json({ message: 'Договоренность не найдена' });
    }

    // Получаем информацию о товарах и оплатах
    const stocks = await ProductStock.find({ agreementId });
    const payments = await AgreementPayment.find({ agreementId });

    // Рассчитываем суммы по каждой валюте
    const totalAmountByCurrency = {};
    stocks.forEach(stock => {
      const stockCurrency = stock.currency;
      if (!totalAmountByCurrency[stockCurrency]) {
        totalAmountByCurrency[stockCurrency] = 0;
      }
      totalAmountByCurrency[stockCurrency] += parseFloat(stock.price || 0) * parseFloat(stock.quantity || 0);
    });

    // Рассчитываем оплаченные суммы по каждой валюте
    const paidAmountByCurrency = {};
    payments.forEach(pay => {
      if (!paidAmountByCurrency[pay.currency]) {
        paidAmountByCurrency[pay.currency] = 0;
      }
      paidAmountByCurrency[pay.currency] += parseFloat(pay.amount || 0);
    });

    // Рассчитываем оставшийся долг по каждой валюте
    const remainingDebtByCurrency = {};
    Object.keys(totalAmountByCurrency).forEach(cur => {
      const total = totalAmountByCurrency[cur] || 0;
      const paid = paidAmountByCurrency[cur] || 0;
      remainingDebtByCurrency[cur] = total - paid;
    });

    res.json({
      agreementId,
      totalAmountByCurrency,
      paidAmountByCurrency,
      remainingDebtByCurrency,
    });
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при получении долга', error });
  }
};

