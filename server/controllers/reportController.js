const Sale = require('../models/clientModel/sale');
const Client = require('../models/clientModel/client');
const ClientAgreement = require('../models/clientModel/clientAgreement');
const ProductStock = require('../models/productModel/productStock');

const Agreement = require('../models/productModel/agreement');
const AgreementPayment = require('../models/productModel/agreementPayment');

// Отчёт продаж по клиентам и договорам
exports.getSalesReportByClient = async (req, res) => {
  try {
    const sales = await Sale.aggregate([
      {
        $group: {
          _id: {
            clientId: '$clientId',
            clientAgreementId: '$clientAgreementId'
          },
          totalQuantity: { $sum: '$quantity' },
          totalRevenueTJS: { $sum: '$revenueTJS' },
          totalProfitTJS: { $sum: '$revenueTJS' } 
        }
      }
    ]);

    const results = await Promise.all(sales.map(async (item) => {
      const client = await Client.findById(item._id.clientId).select('name phone type');
      const agreement = await ClientAgreement.findById(item._id.clientAgreementId).select('agreementDate description');
      return {
        client,
        agreement,
        totalQuantity: item.totalQuantity,
        totalRevenueTJS: item.totalRevenueTJS.toFixed(2),
        totalProfitTJS: item.totalProfitTJS.toFixed(2),
      };
    }));

    res.json(results);
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при формировании отчёта по продажам клиентов', error });
  }
};

// Общий финансовый отчёт
exports.getFinancialSummary = async (req, res) => {
  try {
    const salesSummary = await Sale.aggregate([
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: { $multiply: ['$salePriceTJS', '$quantity'] } },
          totalProfit: { $sum: '$revenueTJS' }
        }
      }
    ]);

    const stockSummary = await ProductStock.aggregate([
      {
        $group: {
          _id: null,
          totalStockValueTJS: { $sum: { $multiply: ['$remaining', '$priceTJS'] } }
        }
      }
    ]);

    const agreements = await Agreement.find();
    let totalDebt = 0;

    for (const agreement of agreements) {
      const stocks = await ProductStock.find({ agreementId: agreement._id });
      const payments = await AgreementPayment.find({ agreementId: agreement._id });

      const totalAmount = stocks.reduce((sum, s) => sum + (s.priceTJS * s.quantity), 0);
      const paidAmount = payments.reduce((sum, p) => sum + (p.amount), 0);

      totalDebt += (totalAmount - paidAmount);
    }

    res.json({
      totalRevenue: salesSummary[0]?.totalRevenue.toFixed(2) || '0.00',
      totalProfit: salesSummary[0]?.totalProfit.toFixed(2) || '0.00',
      totalStockValueTJS: stockSummary[0]?.totalStockValueTJS.toFixed(2) || '0.00',
      totalDebt: totalDebt.toFixed(2),
    });
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при формировании финансового отчёта', error });
  }
};

exports.getSalesReport = async (req, res) => {
  try {
    const { from, to, clientId, clientAgreementId, currency } = req.query;

    const filter = {};
    if (from || to) {
      filter.createdAt = {};
      if (from) filter.createdAt.$gte = new Date(from);
      if (to) filter.createdAt.$lte = new Date(to);
    }
    if (clientId) filter.clientId = clientId;
    if (clientAgreementId) filter.clientAgreementId = clientAgreementId;
    if (currency) filter.currency = currency;

    const sales = await Sale.find(filter)
      .populate('clientId', 'name')
      .populate('clientAgreementId', 'agreementNumber agreementDate')
      .populate('productStockId', 'productId');

    let totalSalesTJS = 0;
    let totalRevenueTJS = 0;
    let totalBuyBack = 0;

    for (const sale of sales) {
      totalSalesTJS += sale.salePriceTJS * sale.quantity;
      totalRevenueTJS += sale.revenueTJS;
      totalBuyBack += sale.requiredBuyBack;
    }

    res.json({
      totalSalesTJS: totalSalesTJS.toFixed(2),
      totalRevenueTJS: totalRevenueTJS.toFixed(2),
      totalBuyBack: totalBuyBack.toFixed(2),
      sales
    });
  } catch (error) {
    console.error('Ошибка при получении отчёта по продажам:', error);
    res.status(500).json({ message: 'Ошибка при получении отчёта по продажам', error });
  }
};

const ClientPayment = require('../models/clientModel/clientPayment');

exports.getClientPaymentsReport = async (req, res) => {
  try {
    const { from, to, clientId, clientAgreementId } = req.query;

    const filter = {};
    if (from || to) {
      filter.paymentDate = {};
      if (from) filter.paymentDate.$gte = new Date(from);
      if (to) filter.paymentDate.$lte = new Date(to);
    }
    if (clientId) filter.clientId = clientId;
    if (clientAgreementId) filter.clientAgreementId = clientAgreementId;

    const payments = await ClientPayment.find(filter)
      .populate('clientId', 'name')
      .populate('clientAgreementId', 'agreementNumber agreementDate')
      .sort({ paymentDate: -1 });

    let totalPaidTJS = 0;
    let totalExchangeResult = 0;

    for (const p of payments) {
      totalPaidTJS += p.totalPaidTJS || 0;
      totalExchangeResult += p.exchangeProfitOrLoss || 0;
    }

    res.json({
      totalPaidTJS: totalPaidTJS.toFixed(2),
      totalExchangeProfitOrLoss: totalExchangeResult.toFixed(2),
      payments
    });
  } catch (error) {
    console.error('Ошибка при получении отчёта по оплатам:', error);
    res.status(500).json({ message: 'Ошибка при получении отчёта по оплатам', error });
  }
};

