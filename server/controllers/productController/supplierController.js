const Supplier = require('../../models/productModel/supplier');

// ✅ Добавить нового поставщика
exports.createSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.create(req.body);
    res.status(201).json(supplier);
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при создании поставщика', error });
  }
};

// ✅ Получить список поставщиков
exports.getSuppliers = async (req, res) => {
  try {
    const suppliers = await Supplier.find().sort({ createdAt: -1 });
    res.json(suppliers);
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при получении поставщиков', error });
  }
};
