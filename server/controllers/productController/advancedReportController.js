const ProductStock = require('../../models/productModel/productStock');
const Sale = require('../../models/clientModel/sale');
const Client = require('../../models/clientModel/client');
const Agreement = require('../../models/productModel/agreement');
const AgreementPayment = require('../../models/productModel/agreementPayment');

// 📊 Отчет по оборачиваемости товаров
exports.getTurnoverReport = async (req, res) => {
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

    // Получить все товары на складе
    const stocks = await ProductStock.find(filter);
    
    // Получить продажи для расчета оборачиваемости
    const stockIds = stocks.map(s => s._id);
    const sales = await Sale.find({ productStockId: { $in: stockIds } });

    // Рассчитать оборачиваемость для каждого товара
    const turnoverData = stocks.map(stock => {
      const stockSales = sales.filter(sale => sale.productStockId.toString() === stock._id.toString());
      const totalSold = stockSales.reduce((sum, sale) => sum + sale.quantity, 0);
      const avgStock = (stock.quantity + stock.remaining) / 2;
      const turnoverRate = avgStock > 0 ? totalSold / avgStock : 0;
      const daysInStock = stock.createdAt ? Math.floor((Date.now() - new Date(stock.createdAt)) / (1000 * 60 * 60 * 24)) : 0;
      
      return {
        productUniqueKey: stock.productUniqueKey,
        category: stock.category,
        initialQuantity: stock.quantity,
        remaining: stock.remaining,
        totalSold: totalSold,
        avgStock: avgStock,
        turnoverRate: turnoverRate,
        daysInStock: daysInStock,
        stockValue: stock.remaining * stock.price,
        supplierName: stock.supplierName || 'Неизвестно',
        currency: stock.currency
      };
    });

    // Сгруппировать по категориям
    const categoryTurnover = turnoverData.reduce((acc, item) => {
      if (!acc[item.category]) {
        acc[item.category] = {
          category: item.category,
          totalItems: 0,
          totalSold: 0,
          totalValue: 0,
          avgTurnoverRate: 0,
          avgDaysInStock: 0
        };
      }
      acc[item.category].totalItems++;
      acc[item.category].totalSold += item.totalSold;
      acc[item.category].totalValue += item.stockValue;
      acc[item.category].avgTurnoverRate += item.turnoverRate;
      acc[item.category].avgDaysInStock += item.daysInStock;
      acc[item.category].currency = item.currency;
      return acc;
    }, {});

    // Рассчитать средние значения
    Object.values(categoryTurnover).forEach(cat => {
      cat.avgTurnoverRate = cat.totalItems > 0 ? cat.avgTurnoverRate / cat.totalItems : 0;
      cat.avgDaysInStock = cat.totalItems > 0 ? cat.avgDaysInStock / cat.totalItems : 0;
    });

    res.json({
      turnoverData: turnoverData.sort((a, b) => b.turnoverRate - a.turnoverRate),
      categoryTurnover: Object.values(categoryTurnover).sort((a, b) => b.avgTurnoverRate - a.avgTurnoverRate),
      summary: {
        totalItems: stocks.length,
        totalValueByCurrency: stocks.reduce((acc, s) => {
          const val = s.remaining * s.price;
          const currency = s.currency || 'UNKNOWN';
          if (!acc[currency]) acc[currency] = 0;
          acc[currency] += val;
          return acc;
        }, {}),
        avgTurnoverRate: turnoverData.length > 0 ? turnoverData.reduce((sum, item) => sum + item.turnoverRate, 0) / turnoverData.length : 0,
        avgDaysInStock: turnoverData.length > 0 ? turnoverData.reduce((sum, item) => sum + item.daysInStock, 0) / turnoverData.length : 0
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при формировании отчета по оборачиваемости', error });
  }
};

// 📈 Отчет по прибыльности
exports.getProfitabilityReport = async (req, res) => {
  try {
    const { from, to, category, clientId, supplierId } = req.query;
    
    let filter = {};
    if (from || to) {
      filter.createdAt = {};
      if (from) filter.createdAt.$gte = new Date(from);
      if (to) filter.createdAt.$lte = new Date(to);
    }
    if (category) filter.category = category;
    if (clientId) filter.clientId = clientId;

    const sales = await Sale.find(filter)
      .populate('clientId', 'name clientType')
      .populate('productStockId', 'category supplierName');

    // Рассчитать прибыльность для каждой продажи
    const profitabilityData = sales.map(sale => {
      const costPrice = sale.costPricePerCurrency * sale.quantity;
      const salePrice = sale.salePricePerCurrency * sale.quantity;
      const grossProfit = salePrice - costPrice;
      const profitMargin = salePrice > 0 ? (grossProfit / salePrice) * 100 : 0;
      
      return {
        saleId: sale._id,
        date: sale.createdAt,
        productUniqueKey: sale.productUniqueKey,
        category: sale.category,
        clientName: sale.clientId?.name || 'Неизвестно',
        clientType: sale.clientId?.clientType || 'regular',
        quantity: sale.quantity,
        costPrice: costPrice,
        salePrice: salePrice,
        grossProfit: grossProfit,
        profitMargin: profitMargin,
        revenueTJS: sale.revenueTJS,
        currency: sale.currency
      };
    });

    // Сгруппировать по категориям
    const categoryProfitability = profitabilityData.reduce((acc, item) => {
      if (!acc[item.category]) {
        acc[item.category] = {
          category: item.category,
          totalSales: 0,
          totalRevenue: 0,
          totalCost: 0,
          totalProfit: 0,
          avgProfitMargin: 0,
          salesCount: 0
        };
      }
      acc[item.category].totalSales += item.salePrice;
      acc[item.category].totalRevenue += item.revenueTJS;
      acc[item.category].totalCost += item.costPrice;
      acc[item.category].totalProfit += item.grossProfit;
      acc[item.category].salesCount++;
      return acc;
    }, {});

    // Рассчитать средние значения
    Object.values(categoryProfitability).forEach(cat => {
      cat.avgProfitMargin = cat.totalSales > 0 ? (cat.totalProfit / cat.totalSales) * 100 : 0;
    });

    // Сгруппировать по клиентам
    const clientProfitability = profitabilityData.reduce((acc, item) => {
      if (!acc[item.clientName]) {
        acc[item.clientName] = {
          clientName: item.clientName,
          clientType: item.clientType,
          totalSales: 0,
          totalRevenue: 0,
          totalProfit: 0,
          avgProfitMargin: 0,
          salesCount: 0
        };
      }
      acc[item.clientName].totalSales += item.salePrice;
      acc[item.clientName].totalRevenue += item.revenueTJS;
      acc[item.clientName].totalProfit += item.grossProfit;
      acc[item.clientName].salesCount++;
      return acc;
    }, {});

    // Рассчитать средние значения для клиентов
    Object.values(clientProfitability).forEach(client => {
      client.avgProfitMargin = client.totalSales > 0 ? (client.totalProfit / client.totalSales) * 100 : 0;
    });

    const totalRevenueTJS = sales.reduce((sum, s) =>
      sum + s.revenueTJS
    , 0);
    
    const totalProfitTJS = sales.reduce((sum, s) =>
      sum + s.salePriceTJS * s.quantity
    , 0);

    res.json({
      profitabilityData: profitabilityData.sort((a, b) => new Date(b.date) - new Date(a.date)),
      categoryProfitability: Object.values(categoryProfitability).sort((a, b) => b.totalProfit - a.totalProfit),
      clientProfitability: Object.values(clientProfitability).sort((a, b) => b.totalProfit - a.totalProfit),
      summary: {
        totalSales:   profitabilityData.length,
        totalRevenue: totalRevenueTJS.toFixed(2),
        totalProfit:   totalProfitTJS.toFixed(2),
        avgProfitMargin: profitabilityData.reduce((sum, item) => sum + item.profitMargin, 0) / profitabilityData.length
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при формировании отчета по прибыльности', error });
  }
};

// 📊 Отчет по эффективности склада
exports.getWarehouseEfficiencyReport = async (req, res) => {
  try {
    const { from, to } = req.query;
    
    let filter = {};
    if (from || to) {
      filter.createdAt = {};
      if (from) filter.createdAt.$gte = new Date(from);
      if (to) filter.createdAt.$lte = new Date(to);
    }

    // Получить все товары на складе
    const stocks = await ProductStock.find(filter);
    
    // Получить продажи
    const stockIds = stocks.map(s => s._id);
    const sales = await Sale.find({ productStockId: { $in: stockIds } });

    // Рассчитать метрики эффективности
    const efficiencyMetrics = {
      totalStockItems: stocks.length,
      totalStockValue: stocks.reduce((sum, s) => sum + (s.remaining * s.price), 0),
      activeStockItems: stocks.filter(s => s.status === 'active').length,
      blockedStockItems: stocks.filter(s => s.status === 'blocked').length,
      lowStockItems: stocks.filter(s => {
        const percentage = (s.remaining / s.quantity) * 100;
        return percentage < 10;
      }).length,
      overStockItems: stocks.filter(s => {
        const percentage = (s.remaining / s.quantity) * 100;
        return percentage > 80;
      }).length,
      totalSales: sales.length,
      totalSalesValue: sales.reduce((sum, s) => sum + s.revenueTJS, 0),
      avgDaysInStock: stocks.reduce((sum, s) => {
        const days = s.createdAt ? Math.floor((Date.now() - new Date(s.createdAt)) / (1000 * 60 * 60 * 24)) : 0;
        return sum + days;
      }, 0) / stocks.length
    };

    // Анализ по категориям
    const categoryAnalysis = stocks.reduce((acc, stock) => {
      if (!acc[stock.category]) {
        acc[stock.category] = {
          category: stock.category,
          totalItems: 0,
          totalValue: 0,
          activeItems: 0,
          blockedItems: 0,
          lowStockItems: 0,
          overStockItems: 0
        };
      }
      
      acc[stock.category].totalItems++;
      acc[stock.category].totalValue += stock.remaining * stock.price;
      if (stock.status === 'active') acc[stock.category].activeItems++;
      if (stock.status === 'blocked') acc[stock.category].blockedItems++;
      
      const percentage = (stock.remaining / stock.quantity) * 100;
      if (percentage < 10) acc[stock.category].lowStockItems++;
      if (percentage > 80) acc[stock.category].overStockItems++;
      
      return acc;
    }, {});

    // Анализ по поставщикам
    const supplierAnalysis = stocks.reduce((acc, stock) => {
      const supplierName = stock.supplierName || 'Неизвестно';
      if (!acc[supplierName]) {
        acc[supplierName] = {
          supplierName: supplierName,
          totalItems: 0,
          totalValue: 0,
          activeItems: 0,
          blockedItems: 0
        };
      }
      
      acc[supplierName].totalItems++;
      acc[supplierName].totalValue += stock.remaining * stock.price;
      if (stock.status === 'active') acc[supplierName].activeItems++;
      if (stock.status === 'blocked') acc[supplierName].blockedItems++;
      
      return acc;
    }, {});

    res.json({
      efficiencyMetrics,
      categoryAnalysis: Object.values(categoryAnalysis).sort((a, b) => b.totalValue - a.totalValue),
      supplierAnalysis: Object.values(supplierAnalysis).sort((a, b) => b.totalValue - a.totalValue),
      recommendations: {
        lowStock: stocks.filter(s => (s.remaining / s.quantity) * 100 < 10).map(s => ({
          product: s.productUniqueKey,
          category: s.category,
          remaining: s.remaining,
          percentage: ((s.remaining / s.quantity) * 100).toFixed(1)
        })),
        overStock: stocks.filter(s => (s.remaining / s.quantity) * 100 > 80).map(s => ({
          product: s.productUniqueKey,
          category: s.category,
          remaining: s.remaining,
          percentage: ((s.remaining / s.quantity) * 100).toFixed(1)
        })),
        blockedItems: stocks.filter(s => s.status === 'blocked').map(s => ({
          product: s.productUniqueKey,
          category: s.category,
          remaining: s.remaining,
          value: s.remaining * s.price
        }))
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при формировании отчета по эффективности склада', error });
  }
};

// 📈 Отчет по трендам продаж
exports.getSalesTrendsReport = async (req, res) => {
  try {
    const { from, to, category, clientId } = req.query;
    
    let filter = {};
    if (from || to) {
      filter.createdAt = {};
      if (from) filter.createdAt.$gte = new Date(from);
      if (to) filter.createdAt.$lte = new Date(to);
    }
    if (category) filter.category = category;
    if (clientId) filter.clientId = clientId;

    const sales = await Sale.find(filter)
      .populate('clientId', 'name clientType')
      .sort({ createdAt: 1 });

    // Группировка по дням
    const dailyTrends = sales.reduce((acc, sale) => {
      const date = sale.createdAt.toISOString().split('T')[0];
      if (!acc[date]) {
        acc[date] = {
          date: date,
          totalSales: 0,
          totalRevenue: 0,
          totalQuantity: 0,
          salesCount: 0,
          avgOrderValue: 0
        };
      }
      
      acc[date].totalSales += sale.salePriceTJS * sale.quantity;
      acc[date].totalRevenue += sale.revenueTJS;
      acc[date].totalQuantity += sale.quantity;
      acc[date].salesCount++;
      
      return acc;
    }, {});

    // Рассчитать средний чек
    Object.values(dailyTrends).forEach(day => {
      day.avgOrderValue = day.salesCount > 0 ? day.totalSales / day.salesCount : 0;
    });

    // Группировка по неделям
    const weeklyTrends = sales.reduce((acc, sale) => {
      const date = new Date(sale.createdAt);
      const weekStart = new Date(date);
      weekStart.setDate(date.getDate() - date.getDay());
      const weekKey = weekStart.toISOString().split('T')[0];
      
      if (!acc[weekKey]) {
        acc[weekKey] = {
          weekStart: weekKey,
          totalSales: 0,
          totalRevenue: 0,
          totalQuantity: 0,
          salesCount: 0,
          avgOrderValue: 0
        };
      }
      
      acc[weekKey].totalSales += sale.salePriceTJS * sale.quantity;
      acc[weekKey].totalRevenue += sale.revenueTJS;
      acc[weekKey].totalQuantity += sale.quantity;
      acc[weekKey].salesCount++;
      
      return acc;
    }, {});

    // Рассчитать средний чек для недель
    Object.values(weeklyTrends).forEach(week => {
      week.avgOrderValue = week.salesCount > 0 ? week.totalSales / week.salesCount : 0;
    });

    // Группировка по месяцам
    const monthlyTrends = sales.reduce((acc, sale) => {
      const date = new Date(sale.createdAt);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      if (!acc[monthKey]) {
        acc[monthKey] = {
          month: monthKey,
          totalSales: 0,
          totalRevenue: 0,
          totalQuantity: 0,
          salesCount: 0,
          avgOrderValue: 0
        };
      }
      
      acc[monthKey].totalSales += sale.salePriceTJS * sale.quantity;
      acc[monthKey].totalRevenue += sale.revenueTJS;
      acc[monthKey].totalQuantity += sale.quantity;
      acc[monthKey].salesCount++;
      
      return acc;
    }, {});

    // Рассчитать средний чек для месяцев
    Object.values(monthlyTrends).forEach(month => {
      month.avgOrderValue = month.salesCount > 0 ? month.totalSales / month.salesCount : 0;
    });

    // Анализ по клиентам
    const clientTrends = sales.reduce((acc, sale) => {
      const clientName = sale.clientId?.name || 'Неизвестно';
      if (!acc[clientName]) {
        acc[clientName] = {
          clientName: clientName,
          clientType: sale.clientId?.clientType || 'regular',
          totalSales: 0,
          totalRevenue: 0,
          totalQuantity: 0,
          salesCount: 0,
          avgOrderValue: 0
        };
      }
      
      acc[clientName].totalSales += sale.salePriceTJS * sale.quantity;
      acc[clientName].totalRevenue += sale.revenueTJS;
      acc[clientName].totalQuantity += sale.quantity;
      acc[clientName].salesCount++;
      
      return acc;
    }, {});

    // Рассчитать средний чек для клиентов
    Object.values(clientTrends).forEach(client => {
      client.avgOrderValue = client.salesCount > 0 ? client.totalSales / client.salesCount : 0;
    });

    res.json({
      dailyTrends: Object.values(dailyTrends).sort((a, b) => a.date.localeCompare(b.date)),
      weeklyTrends: Object.values(weeklyTrends).sort((a, b) => a.weekStart.localeCompare(b.weekStart)),
      monthlyTrends: Object.values(monthlyTrends).sort((a, b) => a.month.localeCompare(b.month)),
      clientTrends: Object.values(clientTrends).sort((a, b) => b.totalSales - a.totalSales),
      summary: {
        totalSales: sales.length,
        totalRevenue: sales.reduce((sum, s) => sum + s.revenueTJS, 0),
        totalQuantity: sales.reduce((sum, s) => sum + s.quantity, 0),
        avgOrderValue: sales.reduce((sum, s) => sum + (s.salePriceTJS * s.quantity), 0) / sales.length,
        uniqueClients: new Set(sales.map(s => s.clientId?._id)).size
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при формировании отчета по трендам продаж', error });
  }
};