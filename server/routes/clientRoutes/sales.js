const express = require('express');
const router = express.Router();
const saleController = require('../../controllers/clientController/saleController');

// Продажи
router.post('/', saleController.createSale);
router.get('/', saleController.getSales);
router.put('/:id', saleController.updateSale);
router.delete('/:id', saleController.deleteSale);


// Отчёты
router.get('/buyback', saleController.getBuyBackReport);


module.exports = router;
