const express = require('express');
const router = express.Router();
const clientPaymentController = require('../../controllers/clientController/clientPayment');

router.post('/', clientPaymentController.addClientPayment);
router.put('/:id', clientPaymentController.updateClientPayment);
router.delete('/:id', clientPaymentController.deleteClientPayment);

module.exports = router;