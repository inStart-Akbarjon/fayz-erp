const ProductStock = require('../../models/productModel/productStock');
const Sale = require('../../models/clientModel/sale');
const AgreementPayment = require('../../models/productModel/agreementPayment');
const ClientPayment = require('../../models/clientModel/clientPayment');
const Supplier = require('../../models/productModel/supplier');
const Client = require('../../models/clientModel/client');
const Agreement = require('../../models/productModel/agreement');

// Комплексный финансово-аналитический отчет
const getComprehensiveReport = async (req, res) => {
  try {
    const { 
      from, 
      to, 
      supplierId, 
      agreementId, 
      productUniqueKey, 
      clientId,
      category 
    } = req.query;

    // Базовые фильтры для дат
    const dateFilter = {};
    if (from || to) {
      dateFilter.createdAt = {};
      if (from) dateFilter.createdAt.$gte = new Date(from);
      if (to) dateFilter.createdAt.$lte = new Date(to);
    }

    // Фильтры для товаров
    const stockFilter = { ...dateFilter };
    if (supplierId) stockFilter.supplierId = supplierId;
    if (agreementId) stockFilter.agreementId = agreementId;
    if (productUniqueKey) stockFilter.productUniqueKey = productUniqueKey;
    if (category) stockFilter.category = category;

    // Фильтры для продаж
    const saleFilter = { ...dateFilter };
    if (productUniqueKey) saleFilter.productUniqueKey = productUniqueKey;
    if (clientId) saleFilter.clientId = clientId;

    // 1. АНАЛИЗ ТОВАРНЫХ ОСТАТКОВ
    const stockAnalysis = await ProductStock.aggregate([
      { $match: stockFilter },
      {
        $lookup: {
          from: 'suppliers',
          localField: 'supplierId',
          foreignField: '_id',
          as: 'supplier'
        }
      },
      {
        $lookup: {
          from: 'agreements',
          localField: 'agreementId',
          foreignField: '_id',
          as: 'agreement'
        }
      },
      {
        $group: {
          _id: {
            productUniqueKey: '$productUniqueKey',
            category: '$category',
            supplierId: '$supplierId',
            agreementId: '$agreementId',
            currency: '$currency'
          },
          productName: { $first: '$productName' },
          supplierName: { $first: { $arrayElemAt: ['$supplier.name', 0] } },
          agreementNumber: { $first: { $arrayElemAt: ['$agreement.agreementNumber', 0] } },
          totalRemaining: { $sum: '$remaining' },
          totalValue: { $sum: { $multiply: ['$remaining', '$priceForTon'] } },
          currency: { $first: '$currency' },
          avgPricePerTon: { $avg: '$priceForTon' },
          unit: { $first: '$unit' },
          status: { $first: '$status' }
        }
      }
    ]);

    // 2. АНАЛИЗ ПРОДАЖ
    const salesAnalysis = await Sale.aggregate([
      { $match: saleFilter },
      {
        $lookup: {
          from: 'clients',
          localField: 'clientId',
          foreignField: '_id',
          as: 'client'
        }
      },
      {
        $group: {
          _id: {
            productUniqueKey: '$productUniqueKey',
            clientId: '$clientId',
            currency: '$currency'
          },
          productName: { $first: '$productName' },
          clientName: { $first: { $arrayElemAt: ['$client.name', 0] } },
          clientType: { $first: { $arrayElemAt: ['$client.clientType', 0] } },
          totalSold: { $sum: '$quantity' },
          totalRevenue: { $sum: '$totalPrice' },
          totalCost: { $sum: '$costPrice' },
          totalProfit: { $sum: { $subtract: ['$totalPrice', '$costPrice'] } },
          currency: { $first: '$currency' },
          avgSalePrice: { $avg: '$pricePerTon' },
          salesCount: { $sum: 1 }
        }
      }
    ]);

    // 3. АНАЛИЗ ПЛАТЕЖЕЙ ПОСТАВЩИКАМ
    const supplierPayments = await AgreementPayment.aggregate([
      { $match: dateFilter },
      {
        $lookup: {
          from: 'agreements',
          localField: 'agreementId',
          foreignField: '_id',
          as: 'agreement'
        }
      },
      {
        $lookup: {
          from: 'suppliers',
          localField: 'supplierId',
          foreignField: '_id',
          as: 'supplier'
        }
      },
      {
        $group: {
          _id: {
            supplierId: '$supplierId',
            agreementId: '$agreementId'
          },
          supplierName: { $first: { $arrayElemAt: ['$supplier.name', 0] } },
          agreementNumber: { $first: { $arrayElemAt: ['$agreement.agreementNumber', 0] } },
          totalPaid: { $sum: '$amount' },
          totalOwed: { $sum: '$amount' }, // Здесь нужно будет вычесть уже оплаченное
          currency: { $first: '$currency' },
          paymentCount: { $sum: 1 }
        }
      }
    ]);

    // 4. АНАЛИЗ ПЛАТЕЖЕЙ КЛИЕНТОВ
    const clientPayments = await ClientPayment.aggregate([
      { $match: dateFilter },
      {
        $lookup: {
          from: 'clients',
          localField: 'clientId',
          foreignField: '_id',
          as: 'client'
        }
      },
      {
        $group: {
          _id: {
            clientId: '$clientId'
          },
          clientName: { $first: { $arrayElemAt: ['$client.name', 0] } },
          clientType: { $first: { $arrayElemAt: ['$client.clientType', 0] } },
          totalReceived: { $sum: '$amount' },
          totalOwed: { $sum: '$amount' }, // Здесь нужно будет вычесть уже оплаченное
          currency: { $first: '$currency' },
          paymentCount: { $sum: 1 }
        }
      }
    ]);

    // 5. РАСЧЕТ ДОЛГОВ И ЗАДОЛЖЕННОСТЕЙ
    // Долги поставщикам (сумма договоров - оплаченное)
    const supplierDebts = await Agreement.aggregate([
      { $match: supplierId ? { supplierId } : {} },
      {
        $lookup: {
          from: 'suppliers',
          localField: 'supplierId',
          foreignField: '_id',
          as: 'supplier'
        }
      },
      {
        $lookup: {
          from: 'agreementpayments',
          localField: '_id',
          foreignField: 'agreementId',
          as: 'payments'
        }
      },
      {
        $addFields: {
          totalPaid: {
            $sum: '$payments.amount'
          }
        }
      },
      {
        $group: {
          _id: {
            supplierId: '$supplierId',
            agreementId: '_id'
          },
          supplierName: { $first: { $arrayElemAt: ['$supplier.name', 0] } },
          agreementNumber: { $first: '$agreementNumber' },
          totalAgreementValue: { $sum: '$totalAmount' },
          totalPaid: { $sum: '$totalPaid' },
          remainingDebt: { $sum: { $subtract: ['$totalAmount', '$totalPaid'] } }
        }
      }
    ]);

    // Задолженности клиентов (сумма продаж - оплаченное)
    const clientDebts = await Sale.aggregate([
      { $match: saleFilter },
      {
        $lookup: {
          from: 'clients',
          localField: 'clientId',
          foreignField: '_id',
          as: 'client'
        }
      },
      {
        $lookup: {
          from: 'clientpayments',
          localField: 'clientId',
          foreignField: 'clientId',
          as: 'payments'
        }
      },
      {
        $group: {
          _id: {
            clientId: '$clientId'
          },
          clientName: { $first: { $arrayElemAt: ['$client.name', 0] } },
          clientType: { $first: { $arrayElemAt: ['$client.clientType', 0] } },
          totalSales: { $sum: '$totalPrice' },
          totalPaid: { $sum: { $sum: '$payments.amount' } },
          remainingDebt: { $sum: { $subtract: ['$totalPrice', { $sum: '$payments.amount' }] } }
        }
      }
    ]);

    // 6. СВОДНАЯ СТАТИСТИКА С ВАЛЮТАМИ
    const stockByCurrency = {};
    const salesByCurrency = {};
    const supplierDebtsByCurrency = {};
    const clientDebtsByCurrency = {};
    const supplierPaymentsByCurrency = {};
    const clientPaymentsByCurrency = {};

    // Группировка товарных остатков по валютам
    stockAnalysis.forEach(item => {
      const currency = item.currency || 'TJS';
      if (!stockByCurrency[currency]) stockByCurrency[currency] = 0;
      stockByCurrency[currency] += item.totalValue || 0;
    });

    // Группировка продаж по валютам
    salesAnalysis.forEach(item => {
      const currency = item.currency || 'TJS';
      if (!salesByCurrency[currency]) {
        salesByCurrency[currency] = { revenue: 0, profit: 0, sold: 0 };
      }
      salesByCurrency[currency].revenue += item.totalRevenue || 0;
      salesByCurrency[currency].profit += item.totalProfit || 0;
      salesByCurrency[currency].sold += item.totalSold || 0;
    });

    // Группировка долгов поставщиков по валютам
    supplierDebts.forEach(item => {
      const currency = item.currency || 'TJS';
      if (!supplierDebtsByCurrency[currency]) supplierDebtsByCurrency[currency] = 0;
      supplierDebtsByCurrency[currency] += item.remainingDebt || 0;
    });

    // Группировка долгов клиентов по валютам
    clientDebts.forEach(item => {
      const currency = item.currency || 'TJS';
      if (!clientDebtsByCurrency[currency]) clientDebtsByCurrency[currency] = 0;
      clientDebtsByCurrency[currency] += item.remainingDebt || 0;
    });

    // Группировка платежей поставщиков по валютам
    supplierPayments.forEach(item => {
      const currency = item.currency || 'TJS';
      if (!supplierPaymentsByCurrency[currency]) supplierPaymentsByCurrency[currency] = 0;
      supplierPaymentsByCurrency[currency] += item.totalPaid || 0;
    });

    // Группировка платежей клиентов по валютам
    clientPayments.forEach(item => {
      const currency = item.currency || 'TJS';
      if (!clientPaymentsByCurrency[currency]) clientPaymentsByCurrency[currency] = 0;
      clientPaymentsByCurrency[currency] += item.totalReceived || 0;
    });

    const summary = {
      // Товарные остатки
      totalStockItems: stockAnalysis.length,
      totalStockQuantity: stockAnalysis.reduce((sum, item) => sum + (item.totalRemaining || 0), 0),
      stockByCurrency: Object.entries(stockByCurrency).map(([currency, amount]) => ({
        currency,
        amount,
        formatted: `${Number(amount).toLocaleString()} ${currency}`
      })),
      
      // Продажи
      totalSales: Object.values(salesByCurrency).reduce((sum, item) => sum + item.sold, 0),
      salesByCurrency: Object.entries(salesByCurrency).map(([currency, data]) => ({
        currency,
        revenue: data.revenue,
        profit: data.profit,
        sold: data.sold,
        revenueFormatted: `${Number(data.revenue).toLocaleString()} ${currency}`,
        profitFormatted: `${Number(data.profit).toLocaleString()} ${currency}`
      })),
      
      // Долги
      supplierDebtsByCurrency: Object.entries(supplierDebtsByCurrency).map(([currency, amount]) => ({
        currency,
        amount,
        formatted: `${Number(amount).toLocaleString()} ${currency}`
      })),
      clientDebtsByCurrency: Object.entries(clientDebtsByCurrency).map(([currency, amount]) => ({
        currency,
        amount,
        formatted: `${Number(amount).toLocaleString()} ${currency}`
      })),
      
      // Платежи
      supplierPaymentsByCurrency: Object.entries(supplierPaymentsByCurrency).map(([currency, amount]) => ({
        currency,
        amount,
        formatted: `${Number(amount).toLocaleString()} ${currency}`
      })),
      clientPaymentsByCurrency: Object.entries(clientPaymentsByCurrency).map(([currency, amount]) => ({
        currency,
        amount,
        formatted: `${Number(amount).toLocaleString()} ${currency}`
      }))
    };

    // 7. АНАЛИЗ ПО КАТЕГОРИЯМ
    const categoryAnalysis = await ProductStock.aggregate([
      { $match: stockFilter },
      {
        $lookup: {
          from: 'sales',
          localField: 'productUniqueKey',
          foreignField: 'productUniqueKey',
          as: 'sales'
        }
      },
      {
        $group: {
          _id: '$category',
          stockValue: { $sum: { $multiply: ['$remaining', '$priceForTon'] } },
          stockQuantity: { $sum: '$remaining' },
          soldQuantity: { $sum: { $sum: '$sales.quantity' } },
          soldRevenue: { $sum: { $sum: '$sales.totalPrice' } },
          soldProfit: { $sum: { $sum: { $subtract: ['$sales.totalPrice', '$sales.costPrice'] } } }
        }
      }
    ]);

    // 8. АНАЛИЗ ПО ПОСТАВЩИКАМ
    const supplierAnalysis = await ProductStock.aggregate([
      { $match: stockFilter },
      {
        $lookup: {
          from: 'suppliers',
          localField: 'supplierId',
          foreignField: '_id',
          as: 'supplier'
        }
      },
      {
        $lookup: {
          from: 'sales',
          localField: 'productUniqueKey',
          foreignField: 'productUniqueKey',
          as: 'sales'
        }
      },
      {
        $group: {
          _id: '$supplierId',
          supplierName: { $first: { $arrayElemAt: ['$supplier.name', 0] } },
          stockValue: { $sum: { $multiply: ['$remaining', '$priceForTon'] } },
          stockQuantity: { $sum: '$remaining' },
          soldQuantity: { $sum: { $sum: '$sales.quantity' } },
          soldRevenue: { $sum: { $sum: '$sales.totalPrice' } },
          soldProfit: { $sum: { $sum: { $subtract: ['$sales.totalPrice', '$sales.costPrice'] } } }
        }
      }
    ]);

    res.json({
      summary,
      stockAnalysis,
      salesAnalysis,
      supplierPayments,
      clientPayments,
      supplierDebts,
      clientDebts,
      categoryAnalysis,
      supplierAnalysis
    });

  } catch (error) {
    console.error('Ошибка при получении комплексного отчета:', error);
    res.status(500).json({ message: 'Ошибка при получении комплексного отчета' });
  }
};

// Детальный отчет по продукту
const getProductDetailReport = async (req, res) => {
  try {
    const { productUniqueKey, from, to } = req.query;

    if (!productUniqueKey) {
      return res.status(400).json({ message: 'Необходимо указать productUniqueKey' });
    }

    const dateFilter = {};
    if (from || to) {
      dateFilter.createdAt = {};
      if (from) dateFilter.createdAt.$gte = new Date(from);
      if (to) dateFilter.createdAt.$lte = new Date(to);
    }

    // Информация о продукте
    const productInfo = await ProductStock.findOne({ productUniqueKey }).populate('supplierId agreementId');

    // История движения товара
    const stockHistory = await ProductStock.find({ 
      productUniqueKey, 
      ...dateFilter 
    }).sort({ createdAt: -1 });

    // История продаж
    const salesHistory = await Sale.find({ 
      productUniqueKey, 
      ...dateFilter 
    }).populate('clientId').sort({ createdAt: -1 });

    // Расчеты
    const totalStock = stockHistory.reduce((sum, item) => sum + item.remaining, 0);
    const totalSold = salesHistory.reduce((sum, item) => sum + item.quantity, 0);
    const totalRevenue = salesHistory.reduce((sum, item) => sum + item.totalPrice, 0);
    const totalCost = salesHistory.reduce((sum, item) => sum + item.costPrice, 0);
    const totalProfit = totalRevenue - totalCost;

    res.json({
      productInfo,
      stockHistory,
      salesHistory,
      summary: {
        totalStock,
        totalSold,
        totalRevenue,
        totalCost,
        totalProfit,
        profitMargin: totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0
      }
    });

  } catch (error) {
    console.error('Ошибка при получении детального отчета по продукту:', error);
    res.status(500).json({ message: 'Ошибка при получении детального отчета по продукту' });
  }
};

// Детальный отчет по поставщику
const getSupplierDetailReport = async (req, res) => {
  try {
    const { supplierId, from, to } = req.query;

    if (!supplierId) {
      return res.status(400).json({ message: 'Необходимо указать supplierId' });
    }

    const dateFilter = {};
    if (from || to) {
      dateFilter.createdAt = {};
      if (from) dateFilter.createdAt.$gte = new Date(from);
      if (to) dateFilter.createdAt.$lte = new Date(to);
    }

    // Информация о поставщике
    const supplier = await Supplier.findById(supplierId);

    // Товары поставщика
    const supplierProducts = await ProductStock.find({ 
      supplierId, 
      ...dateFilter 
    }).populate('agreementId');

    // Договоры поставщика
    const agreements = await Agreement.find({ supplierId }).populate('supplierId');

    // Платежи поставщику
    const payments = await AgreementPayment.find({ 
      supplierId, 
      ...dateFilter 
    }).populate('agreementId');

    // Продажи товаров поставщика
    const productKeys = supplierProducts.map(p => p.productUniqueKey);
    const sales = await Sale.find({ 
      productUniqueKey: { $in: productKeys },
      ...dateFilter 
    }).populate('clientId');

    // Расчеты
    const totalStockValue = supplierProducts.reduce((sum, item) => sum + (item.remaining * item.priceForTon), 0);
    const totalAgreementValue = agreements.reduce((sum, item) => sum + item.totalAmount, 0);
    const totalPaid = payments.reduce((sum, item) => sum + item.amount, 0);
    const totalSold = sales.reduce((sum, item) => sum + item.quantity, 0);
    const totalRevenue = sales.reduce((sum, item) => sum + item.totalPrice, 0);

    res.json({
      supplier,
      supplierProducts,
      agreements,
      payments,
      sales,
      summary: {
        totalStockValue,
        totalAgreementValue,
        totalPaid,
        remainingDebt: totalAgreementValue - totalPaid,
        totalSold,
        totalRevenue
      }
    });

  } catch (error) {
    console.error('Ошибка при получении детального отчета по поставщику:', error);
    res.status(500).json({ message: 'Ошибка при получении детального отчета по поставщику' });
  }
};

// Детальный отчет по клиенту
const getClientDetailReport = async (req, res) => {
  try {
    const { clientId, from, to } = req.query;

    if (!clientId) {
      return res.status(400).json({ message: 'Необходимо указать clientId' });
    }

    const dateFilter = {};
    if (from || to) {
      dateFilter.createdAt = {};
      if (from) dateFilter.createdAt.$gte = new Date(from);
      if (to) dateFilter.createdAt.$lte = new Date(to);
    }

    // Информация о клиенте
    const client = await Client.findById(clientId);

    // Продажи клиенту
    const sales = await Sale.find({ 
      clientId, 
      ...dateFilter 
    }).populate('productUniqueKey').sort({ createdAt: -1 });

    // Платежи клиента
    const payments = await ClientPayment.find({ 
      clientId, 
      ...dateFilter 
    }).sort({ createdAt: -1 });

    // Расчеты
    const totalPurchases = sales.reduce((sum, item) => sum + item.totalPrice, 0);
    const totalPaid = payments.reduce((sum, item) => sum + item.amount, 0);
    const totalProfit = sales.reduce((sum, item) => sum + (item.totalPrice - item.costPrice), 0);

    res.json({
      client,
      sales,
      payments,
      summary: {
        totalPurchases,
        totalPaid,
        remainingDebt: totalPurchases - totalPaid,
        totalProfit,
        profitMargin: totalPurchases > 0 ? (totalProfit / totalPurchases) * 100 : 0
      }
    });

  } catch (error) {
    console.error('Ошибка при получении детального отчета по клиенту:', error);
    res.status(500).json({ message: 'Ошибка при получении детального отчета по клиенту' });
  }
};

module.exports = {
  getComprehensiveReport,
  getProductDetailReport,
  getSupplierDetailReport,
  getClientDetailReport
};