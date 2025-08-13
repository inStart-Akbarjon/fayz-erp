const ProductStock = require('../../models/productModel/productStock');
const Product = require('../../models/productModel/product');
const Agreement = require('../../models/productModel/agreement');
const Sale = require('../../models/clientModel/sale');
const AgreementPayment = require('../../models/productModel/agreementPayment');

// 📊 Общий отчет по складу
exports.getWarehouseSummary = async (req, res) => {
  try {
    const { from, to, category, supplierId } = req.query;
    
    let filter = {};
    if (from || to) {
      filter.createdAt = {};
      if (from) filter.createdAt.$gte = new Date(from);
      if (to) filter.createdAt.$lte = new Date(to);
    }
    if (category) filter.category = category;
    if (supplierId) {
      const agreements = await Agreement.find({ supplierId });
      filter.agreementId = { $in: agreements.map(ag => ag._id) };
    }

    // Общая статистика склада
    const stockSummary = await ProductStock.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          totalProducts: { $sum: 1 },
          totalQuantity: { $sum: '$remaining' },
          totalValueTJS: { $sum: { $multiply: ['$remaining', '$price'] } },
          totalValueUSD: { $sum: { $multiply: ['$remaining', { $divide: ['$price', '$exchangeRate'] }] } },
          blockedQuantity: { $sum: { $cond: [{ $eq: ['$status', 'blocked'] }, '$remaining', 0] } },
          activeQuantity: { $sum: { $cond: [{ $eq: ['$status', 'active'] }, '$remaining', 0] } }
        }
      }
    ]);

    // Статистика по категориям
    const categoryStats = await ProductStock.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$category',
          totalQuantity: { $sum: '$remaining' },
          totalValueTJS: { $sum: { $multiply: ['$remaining', '$price'] } },
          productCount: { $sum: 1 },
          avgPrice: { $avg: '$price' }
        }
      },
      { $sort: { totalValueTJS: -1 } }
    ]);

    // Статистика по поставщикам
    const supplierStats = await ProductStock.aggregate([
      { $match: filter },
      {
        $lookup: {
          from: 'agreements',
          localField: 'agreementId',
          foreignField: '_id',
          as: 'agreement'
        }
      },
      { $unwind: '$agreement' },
      {
        $lookup: {
          from: 'suppliers',
          localField: 'agreement.supplierId',
          foreignField: '_id',
          as: 'supplier'
        }
      },
      { $unwind: '$supplier' },
      {
        $group: {
          _id: '$supplier._id',
          supplierName: { $first: '$supplier.name' },
          totalQuantity: { $sum: '$remaining' },
          totalValueTJS: { $sum: { $multiply: ['$remaining', '$price'] } },
          productCount: { $sum: 1 }
        }
      },
      { $sort: { totalValueTJS: -1 } }
    ]);

    // Товары с низким остатком (менее 10% от начального количества)
    const lowStockItems = await ProductStock.aggregate([
      { $match: { ...filter, remaining: { $gt: 0 } } },
      {
        $addFields: {
          stockPercentage: { $multiply: [{ $divide: ['$remaining', '$quantity'] }, 100] }
        }
      },
      { $match: { stockPercentage: { $lt: 10 } } },
      {
        $lookup: {
          from: 'agreements',
          localField: 'agreementId',
          foreignField: '_id',
          as: 'agreement'
        }
      },
      { $unwind: '$agreement' },
      {
        $lookup: {
          from: 'suppliers',
          localField: 'agreement.supplierId',
          foreignField: '_id',
          as: 'supplier'
        }
      },
      { $unwind: '$supplier' },
      {
        $project: {
          productUniqueKey: 1,
          category: 1,
          remaining: 1,
          quantity: 1,
          stockPercentage: 1,
          price: 1,
          supplierName: '$supplier.name',
          agreementNumber: '$agreement.agreementNumber'
        }
      },
      { $sort: { stockPercentage: 1 } }
    ]);

    res.json({
      summary: stockSummary[0] || {
        totalProducts: 0,
        totalQuantity: 0,
        totalValueTJS: 0,
        totalValueUSD: 0,
        blockedQuantity: 0,
        activeQuantity: 0
      },
      categoryStats,
      supplierStats,
      lowStockItems
    });
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при формировании отчета по складу', error });
  }
};

// 📦 Отчет по конкретному продукту
exports.getProductReport = async (req, res) => {
  try {
    const { productUniqueKey, from, to } = req.query;
    
    if (!productUniqueKey) {
      return res.status(400).json({ message: 'Необходимо указать productUniqueKey' });
    }

    // Найти все партии продукта
    const stocks = await ProductStock.find({ productUniqueKey })
      .populate({
        path: 'agreementId',
        populate: { path: 'supplierId', select: 'name' }
      });

    // Найти все продажи продукта
    let saleFilter = { productUniqueKey };
    if (from || to) {
      saleFilter.createdAt = {};
      if (from) saleFilter.createdAt.$gte = new Date(from);
      if (to) saleFilter.createdAt.$lte = new Date(to);
    }

    const sales = await Sale.find(saleFilter)
      .populate('clientId', 'name')
      .populate('clientAgreementId', 'agreementNumber')
      .sort({ createdAt: -1 });

    // Статистика продаж
    const salesStats = await Sale.aggregate([
      { $match: saleFilter },
      {
        $group: {
          _id: null,
          totalSold: { $sum: '$quantity' },
          totalRevenueTJS: { $sum: '$revenueTJS' },
          avgPriceTJS: { $avg: '$salePriceTJS' },
          totalSales: { $sum: 1 }
        }
      }
    ]);

    // Статистика по клиентам
    const clientStats = await Sale.aggregate([
      { $match: saleFilter },
      {
        $group: {
          _id: '$clientId',
          totalSold: { $sum: '$quantity' },
          totalRevenueTJS: { $sum: '$revenueTJS' },
          salesCount: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'clients',
          localField: '_id',
          foreignField: '_id',
          as: 'client'
        }
      },
      { $unwind: '$client' },
      {
        $project: {
          clientName: '$client.name',
          totalSold: 1,
          totalRevenueTJS: 1,
          salesCount: 1
        }
      },
      { $sort: { totalRevenueTJS: -1 } }
    ]);

    // Движение товара по дням
    const dailyMovement = await Sale.aggregate([
      { $match: saleFilter },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          soldQuantity: { $sum: '$quantity' },
          revenueTJS: { $sum: '$revenueTJS' },
          salesCount: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      productInfo: stocks[0] || {},
      stocks,
      sales,
      salesStats: salesStats[0] || {
        totalSold: 0,
        totalRevenueTJS: 0,
        avgPriceTJS: 0,
        totalSales: 0
      },
      clientStats,
      dailyMovement
    });
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при формировании отчета по продукту', error });
  }
};

// 🏭 Отчет по поставщику с детализацией
exports.getSupplierWarehouseReport = async (req, res) => {
  try {
    const { supplierId, from, to, category } = req.query;
    
    if (!supplierId) {
      return res.status(400).json({ message: 'Необходимо указать supplierId' });
    }

    // Найти все договоры поставщика
    const agreements = await Agreement.find({ supplierId });
    const agreementIds = agreements.map(ag => ag._id);

    let stockFilter = { agreementId: { $in: agreementIds } };
    if (from || to) {
      stockFilter.createdAt = {};
      if (from) stockFilter.createdAt.$gte = new Date(from);
      if (to) stockFilter.createdAt.$lte = new Date(to);
    }
    if (category) stockFilter.category = category;

    // Складские остатки по договорам
    const stocksByAgreement = await ProductStock.aggregate([
      { $match: stockFilter },
      {
        $group: {
          _id: '$agreementId',
          totalQuantity: { $sum: '$remaining' },
          totalValueTJS: { $sum: { $multiply: ['$remaining', '$price'] } },
          productCount: { $sum: 1 },
          categories: { $addToSet: '$category' }
        }
      },
      {
        $lookup: {
          from: 'agreements',
          localField: '_id',
          foreignField: '_id',
          as: 'agreement'
        }
      },
      { $unwind: '$agreement' },
      {
        $project: {
          agreementNumber: '$agreement.agreementNumber',
          agreementDate: '$agreement.agreementDate',
          totalQuantity: 1,
          totalValueTJS: 1,
          productCount: 1,
          categories: 1
        }
      },
      { $sort: { agreementDate: -1 } }
    ]);

    // Статистика по категориям
    const categoryStats = await ProductStock.aggregate([
      { $match: stockFilter },
      {
        $group: {
          _id: '$category',
          totalQuantity: { $sum: '$remaining' },
          totalValueTJS: { $sum: { $multiply: ['$remaining', '$price'] } },
          productCount: { $sum: 1 },
          avgPrice: { $avg: '$price' }
        }
      },
      { $sort: { totalValueTJS: -1 } }
    ]);

    // Продажи товаров поставщика
    const stockIds = await ProductStock.find(stockFilter).select('_id');
    const stockIdArray = stockIds.map(s => s._id);

    let saleFilter = { productStockId: { $in: stockIdArray } };
    if (from || to) {
      saleFilter.createdAt = {};
      if (from) saleFilter.createdAt.$gte = new Date(from);
      if (to) saleFilter.createdAt.$lte = new Date(to);
    }

    const salesStats = await Sale.aggregate([
      { $match: saleFilter },
      {
        $group: {
          _id: null,
          totalSold: { $sum: '$quantity' },
          totalRevenueTJS: { $sum: '$revenueTJS' },
          totalSales: { $sum: 1 }
        }
      }
    ]);

    // Товары с низким остатком
    const lowStockItems = await ProductStock.aggregate([
      { $match: { ...stockFilter, remaining: { $gt: 0 } } },
      {
        $addFields: {
          stockPercentage: { $multiply: [{ $divide: ['$remaining', '$quantity'] }, 100] }
        }
      },
      { $match: { stockPercentage: { $lt: 20 } } },
      {
        $project: {
          productUniqueKey: 1,
          category: 1,
          remaining: 1,
          quantity: 1,
          stockPercentage: 1,
          price: 1,
          agreementId: 1
        }
      },
      { $sort: { stockPercentage: 1 } }
    ]);

    res.json({
      agreements: stocksByAgreement,
      categoryStats,
      salesStats: salesStats[0] || {
        totalSold: 0,
        totalRevenueTJS: 0,
        totalSales: 0
      },
      lowStockItems
    });
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при формировании отчета по поставщику', error });
  }
};

// 📈 Отчет движения товаров
exports.getInventoryMovement = async (req, res) => {
  try {
    const { from, to, category, supplierId } = req.query;
    
    let filter = {};
    if (from || to) {
      filter.createdAt = {};
      if (from) filter.createdAt.$gte = new Date(from);
      if (to) filter.createdAt.$lte = new Date(to);
    }
    if (category) filter.category = category;
    if (supplierId) {
      const agreements = await Agreement.find({ supplierId });
      filter.agreementId = { $in: agreements.map(ag => ag._id) };
    }

    // Поступления на склад
    const receipts = await ProductStock.aggregate([
      { $match: filter },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          totalQuantity: { $sum: '$quantity' },
          totalValueTJS: { $sum: { $multiply: ['$quantity', '$price'] } },
          productCount: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Продажи
    const stockIds = await ProductStock.find(filter).select('_id');
    const stockIdArray = stockIds.map(s => s._id);

    let saleFilter = { productStockId: { $in: stockIdArray } };
    if (from || to) {
      saleFilter.createdAt = {};
      if (from) saleFilter.createdAt.$gte = new Date(from);
      if (to) saleFilter.createdAt.$lte = new Date(to);
    }

    const sales = await Sale.aggregate([
      { $match: saleFilter },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          totalSold: { $sum: '$quantity' },
          totalRevenueTJS: { $sum: '$revenueTJS' },
          salesCount: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Объединить данные по дням
    const movementMap = new Map();
    
    receipts.forEach(item => {
      movementMap.set(item._id, {
        date: item._id,
        receipts: item.totalQuantity,
        receiptsValue: item.totalValueTJS,
        sales: 0,
        salesValue: 0,
        netMovement: item.totalQuantity
      });
    });

    sales.forEach(item => {
      if (movementMap.has(item._id)) {
        const existing = movementMap.get(item._id);
        existing.sales = item.totalSold;
        existing.salesValue = item.totalRevenueTJS;
        existing.netMovement = existing.receipts - item.totalSold;
      } else {
        movementMap.set(item._id, {
          date: item._id,
          receipts: 0,
          receiptsValue: 0,
          sales: item.totalSold,
          salesValue: item.totalRevenueTJS,
          netMovement: -item.totalSold
        });
      }
    });

    const movement = Array.from(movementMap.values()).sort((a, b) => a.date.localeCompare(b.date));

    res.json({
      movement,
      summary: {
        totalReceipts: receipts.reduce((sum, r) => sum + r.totalQuantity, 0),
        totalSales: sales.reduce((sum, s) => sum + s.totalSold, 0),
        totalReceiptsValue: receipts.reduce((sum, r) => sum + r.totalValueTJS, 0),
        totalSalesValue: sales.reduce((sum, s) => sum + s.totalRevenueTJS, 0)
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при формировании отчета движения товаров', error });
  }
};