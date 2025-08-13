const ProductStock = require('../../models/productModel/productStock');
const Agreement = require('../../models/productModel/agreement');

exports.createProductStock = async (req, res) => {
  try {
    const {
      agreementId,
      quantity,
      unit,
      price,
      currency,
      exchangeRate,
      status,
      productUniqueKey,
      category,
      color,
      width,
      thickness,
      weight,
      description,
      priceForTon,
      surface
    } = req.body;

    const productStock = await ProductStock.create({
      agreementId,
      quantity,
      unit,
      price,
      currency,
      exchangeRate,
      remaining: quantity,
      status,
      productUniqueKey,
      category,
      color,
      width,
      thickness,
      weight,
      description,
      priceForTon,
      surface
    });

    // После добавления продукта пересчитать totalAmount и remainingDebt по каждой валюте
    if (agreementId) {
      const products = await ProductStock.find({ agreementId });
      const totalAmount = {};
      for (const p of products) {
        if (!totalAmount[p.currency]) totalAmount[p.currency] = 0;
        totalAmount[p.currency] += Number(p.price) * Number(p.quantity);
      }
      const agreement = await Agreement.findById(agreementId);
      if (agreement) {
        agreement.totalAmount = totalAmount;
        // paidAmount теперь Map, приводим к объекту
        const paidAmount = agreement.paidAmount ? Object.fromEntries(agreement.paidAmount) : {};
        const remainingDebt = {};
        for (const cur of Object.keys(totalAmount)) {
          remainingDebt[cur] = totalAmount[cur] - (paidAmount[cur] || 0);
        }
        agreement.remainingDebt = remainingDebt;
        await agreement.save();
      }
    }

    res.status(201).json(productStock);
  } catch (error) {
    console.error('❌ Ошибка при добавлении партии товара:', error); // лог в консоль
    res.status(500).json({
      message: 'Ошибка при добавлении партии товара',
      error: error.message || 'Неизвестная ошибка',
    });
  }
};
exports.getProductStocks = async (req, res) => {
  try {
    const filter = {};
    if (req.query.agreementId) {
      filter.agreementId = req.query.agreementId;
    }
    const stocks = await ProductStock.find(filter)
      .sort({ createdAt: -1 });
    res.json(stocks);
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при получении партий товаров', error });
  }
};

exports.getStockRemaining = async (req, res) => {
  try {
    const { productStockId } = req.query;
    if (!productStockId) return res.status(400).json({ message: "productStockId is required" });
    const stock = await ProductStock.findById(productStockId);
    if (!stock) return res.status(404).json({ message: "Product stock not found" });
    res.json({ productStockId, remaining: stock.remaining, unit: stock.unit });
  } catch (error) {
    res.status(500).json({ message: "Ошибка при получении остатка", error });
  }
};