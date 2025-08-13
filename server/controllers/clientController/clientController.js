const Client = require('../../models/clientModel/client');
const Sale = require('../../models/clientModel/sale');
const ClientPayment = require('../../models/clientModel/clientPayment');

exports.createClient = async (req, res) => {
  try {
    const client = await Client.create(req.body);
    res.status(201).json(client);
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при создании клиента', error });
  }
};

exports.getClients = async (req, res) => {
  try {
    const clients = await Client.find();

    const sales = await Sale.aggregate([
      {
        $group: {
          _id: "$clientId",
          totalSalesAmount: { $sum: { $multiply: ["$quantity", "$salePriceTJS"] } }
        }
      }
    ]);

    const payments = await ClientPayment.aggregate([
      {
        $group: {
          _id: "$clientId",
          totalPaymentsAmount: { $sum: "$totalPaidTJS" }
        }
      }
    ]);

    const salesMap = Object.fromEntries(sales.map(s => [s._id.toString(), s.totalSalesAmount]));
    const paymentsMap = Object.fromEntries(payments.map(p => [p._id.toString(), p.totalPaymentsAmount]));

    let totalSales = 0;
    let totalPayments = 0;

    const clientList = clients.map(client => {
      const id = client._id.toString();
      const totalSalesAmount = salesMap[id] || 0;
      const totalPaymentsAmount = paymentsMap[id] || 0;
      const totalDebt = totalSalesAmount - totalPaymentsAmount;

      totalSales += totalSalesAmount;
      totalPayments += totalPaymentsAmount;

      return {
        _id: client._id,
        name: client.name,
        phone: client.phone,
        clientType: client.clientType,
        totalSalesAmount,
        totalPaymentsAmount,
        totalDebt
      };
    });

    const total = {
      totalSales,
      totalPayments,
      totalDebt: totalSales - totalPayments
    };

    res.json({
      clients: clientList,
      total
    });
  } catch (err) {
    console.error("Ошибка при подсчёте долгов:", err);
    res.status(500).json({ message: "Ошибка сервера" });
  }
};

exports.getClientsDebtSummary = async (req, res) => {
  try {
    const clients = await Client.find();

    const sales = await Sale.aggregate([
      {
        $group: {
          _id: "$clientId",
          totalSalesAmount: { $sum: { $multiply: ["$quantity", "$salePriceTJS"] } }
        }
      }
    ]);

    const payments = await ClientPayment.aggregate([
      {
        $group: {
          _id: "$clientId",
          totalPaymentsAmount: { $sum: "$totalPaidTJS" }
        }
      }
    ]);

    const salesMap = Object.fromEntries(sales.map(s => [s._id.toString(), s.totalSalesAmount]));
    const paymentsMap = Object.fromEntries(payments.map(p => [p._id.toString(), p.totalPaymentsAmount]));

    let totalSales = 0;
    let totalPayments = 0;

    const clientList = clients.map(client => {
      const id = client._id.toString();
      const totalSalesAmount = salesMap[id] || 0;
      const totalPaymentsAmount = paymentsMap[id] || 0;
      const totalDebt = totalSalesAmount - totalPaymentsAmount;

      totalSales += totalSalesAmount;
      totalPayments += totalPaymentsAmount;

      return {
        _id: client._id,
        name: client.name,
        totalSalesAmount,
        totalPaymentsAmount,
        totalDebt
      };
    });

    const total = {
      totalSales,
      totalPayments,
      totalDebt: totalSales - totalPayments
    };

    res.json({
      clients: clientList,
      total
    });
  } catch (err) {
    console.error("Ошибка при подсчёте долгов:", err);
    res.status(500).json({ message: "Ошибка сервера" });
  }
};

exports.updateClient = async (req, res) => {
  try {
    const client = await Client.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!client) return res.status(404).json({ message: 'Клиент не найден' });
    res.json(client);
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при обновлении клиента', error });
  }
};

exports.deleteClient = async (req, res) => {
  try {
    const client = await Client.findByIdAndDelete(req.params.id);
    if (!client) return res.status(404).json({ message: 'Клиент не найден' });
    res.json({ message: 'Клиент удалён' });
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при удалении клиента', error });
  }
};
