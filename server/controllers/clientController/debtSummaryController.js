const Sale = require("../../models/clientModel/sale");
const ClientPayment = require("../../models/clientModel/clientPayment");

exports.getClientsDebtSummary = async (req, res) => {
  try {
    // Получаем все продажи и группируем их по clientId
    const sales = await Sale.find();

    // Словарь клиента → сумма всех продаж
    const clientSalesMap = {};
    for (const sale of sales) {
      const clientId = sale.clientId.toString();
      if (!clientSalesMap[clientId]) {
        clientSalesMap[clientId] = 0;
      }
      clientSalesMap[clientId] += sale.revenueTJS; // или можно sale.salePriceTJS * sale.quantity
    }

    // Получаем все оплаты и группируем по clientId
    const payments = await ClientPayment.find();

    // Словарь клиента → сумма всех оплат
    const clientPaymentsMap = {};
    for (const payment of payments) {
      const clientId = payment.clientId.toString();
      if (!clientPaymentsMap[clientId]) {
        clientPaymentsMap[clientId] = 0;
      }
      clientPaymentsMap[clientId] += payment.totalPaidTJS;
    }

    // Собираем список клиентов с суммой продажи, оплаты и долга
    const result = [];

    const allClientIds = new Set([
      ...Object.keys(clientSalesMap),
      ...Object.keys(clientPaymentsMap),
    ]);

    for (const clientId of allClientIds) {
      const totalSales = clientSalesMap[clientId] || 0;
      const totalPayments = clientPaymentsMap[clientId] || 0;
      const totalDebt = totalSales - totalPayments;

      result.push({
        clientId,
        totalSales,
        totalPayments,
        totalDebt,
      });
    }

    res.json(result);
  } catch (err) {
    console.error("Ошибка при подсчёте долгов клиентов:", err);
    res.status(500).json({ error: "Ошибка при подсчёте долгов клиентов" });
  }
};
