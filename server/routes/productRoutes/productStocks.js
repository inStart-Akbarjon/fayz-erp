const express = require('express');
const router = express.Router();
const productStockController = require('../../controllers/productController/productStockController');

router.post('/', productStockController.createProductStock);
router.get('/', productStockController.getProductStocks);
router.get('/remaining', productStockController.getStockRemaining);

module.exports = router;
