const express = require('express');
const router = express.Router();
const supplierController = require('../../controllers/ProductController/supplierController');
const Supplier = require('../../models/productModel/supplier');

router.post('/', supplierController.createSupplier);
router.get('/', supplierController.getSuppliers);
router.get('/:id', async (req, res) => {
  try {
    const supplier = await Supplier.findById(req.params.id);
    if (!supplier) return res.status(404).json({ message: 'Поставщик не найден' });
    res.json(supplier);
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при получении поставщика', error });
  }
});

module.exports = router;