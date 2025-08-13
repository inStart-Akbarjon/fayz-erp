const Sale = require('../../models/clientModel/sale');
const ProductStock = require('../../models/productModel/productStock');

exports.createSale = async (req, res) => {
  try {
    const {
      productStockId,
      clientId,
      clientAgreementId,
      quantity,
      unit,
      salePriceTJS,
      saleExchangeRate,
    } = req.body;

    // Проверяем партию товара
    const productStock = await ProductStock.findById(productStockId);
    if (!productStock) {
      return res.status(404).json({ message: 'Партия товара не найдена' });
    }

    if (quantity > productStock.remaining) {
      return res.status(400).json({ message: `Недостаточно товара на складе. Остаток: ${productStock.remaining} ${productStock.unit}` });
    }

    // Проверяем клиента
    if (!clientId) {
      return res.status(400).json({ message: 'Не указан clientId' });
    }

    // Проверяем договорённость клиента
    if (!clientAgreementId) {
      return res.status(400).json({ message: 'Не указан clientAgreementId' });
    }

    const costPrice = productStock.price; // цена закупки за 1 ед. в валюте
    const currency = productStock.currency;
    
    const salePricePerCurrency = +(salePriceTJS / saleExchangeRate).toFixed(2); // цена продажи за 1 ед. в валюте
    const revenuePerCurrency = +((salePricePerCurrency - costPrice) * quantity).toFixed(2); // прибыль в валюте за всё количество
    const revenueTJS = +(revenuePerCurrency * saleExchangeRate).toFixed(2); // прибыль в TJS за всё количество
    const requiredBuyBack = +(costPrice * quantity).toFixed(2);

    const sale = await Sale.create({
      productStockId,
      clientId,
      clientAgreementId,
      quantity,
      unit,
      salePriceTJS,
      saleExchangeRate,
      currency,
      salePricePerCurrency,
      costPricePerCurrency: costPrice,
      revenuePerCurrency,
      revenueTJS,
      requiredBuyBack,
      category: req.body.category,
      productUniqueKey: req.body.productUniqueKey
    });

    // уменьшить остаток
    productStock.remaining -= quantity;
    await productStock.save();

    res.status(201).json(sale);
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при фиксации продажи', error });
  }
};


exports.getBuyBackReport = async (req, res) => {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({ message: 'Укажите параметр date (в формате YYYY-MM-DD)' });
    }

    const start = new Date(date);
    const end = new Date(date);
    end.setDate(end.getDate() + 1); // конец дня

    const sales = await Sale.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lt: end }
        }
      },
      {
        $group: {
          _id: '$currency',
          totalBuyBack: { $sum: '$requiredBuyBack' },
          totalRevenueTJS: { $sum: '$revenueTJS' }
        }
      }
    ]);

    const summary = {};
    let totalRevenueTJS = 0;

    sales.forEach((sale) => {
      summary[sale._id] = +sale.totalBuyBack.toFixed(2);
      totalRevenueTJS += +sale.totalRevenueTJS.toFixed(2);
    });

    res.json({
      date,
      buyBackSummary: summary,
      revenueTJS: +totalRevenueTJS.toFixed(2)
    });

  } catch (error) {
    res.status(500).json({ message: 'Ошибка при генерации отчёта', error });
  }
};

exports.getSales = async (req, res) => {
  try {
    const filter = {};
    
    if (req.query.productStockId) {
      filter.productStockId = req.query.productStockId;
    }

    if (req.query.clientAgreementId) {
      filter.clientAgreementId = req.query.clientAgreementId;
    }

    if (req.query.from && req.query.to) {
      filter.createdAt = {
        $gte: new Date(req.query.from),
        $lte: new Date(req.query.to),
      };
    }

    const sales = await Sale.find(filter)
      .populate('productStockId', 'productId price currency')
      .populate('clientId', 'name')
      .sort({ createdAt: -1 });

    res.json(sales);
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при получении продаж', error });
  }
};

exports.updateSale = async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id);
    if (!sale) return res.status(404).json({ message: 'Продажа не найдена' });
    const productStock = await ProductStock.findById(sale.productStockId);
    if (!productStock) return res.status(404).json({ message: 'Партия товара не найдена' });
    const oldQuantity = sale.quantity;
    const newQuantity = req.body.quantity;
    // Вернуть остаток к исходному состоянию
    productStock.remaining += oldQuantity;
    // Проверить, что хватает товара для новой продажи
    if (newQuantity > productStock.remaining) {
      return res.status(400).json({ message: `Недостаточно товара на складе. Остаток: ${productStock.remaining} ${productStock.unit}` });
    }
    // Списать новый остаток
    productStock.remaining -= newQuantity;
    await productStock.save();
    // Обновить продажу
    const updatedSale = await Sale.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedSale);
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при обновлении продажи', error });
  }
};

exports.deleteSale = async (req, res) => {
  try {
    const sale = await Sale.findByIdAndDelete(req.params.id);
    if (!sale) return res.status(404).json({ message: 'Продажа не найдена' });
    const productStock = await ProductStock.findById(sale.productStockId);
    if (productStock) {
      productStock.remaining += sale.quantity;
      await productStock.save();
    }
    res.json({ message: 'Продажа удалена' });
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при удалении продажи', error });
  }
};
