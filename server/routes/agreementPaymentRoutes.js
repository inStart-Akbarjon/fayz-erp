const express = require('express');
const router = express.Router();
const agreementPaymentController = require('../controllers/productController/agreementPaymentController');

// Routes for agreement payments
router.post('/', agreementPaymentController.createAgreementPayment);
router.get('/agreement/:agreementId', agreementPaymentController.getPaymentsByAgreement);
router.get('/debt/:agreementId', agreementPaymentController.getDebtByAgreement);
router.delete('/:id', agreementPaymentController.deletePayment);

module.exports = router;
