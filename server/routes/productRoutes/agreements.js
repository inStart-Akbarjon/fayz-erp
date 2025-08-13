const express = require('express');
const router = express.Router();
const agreementController = require('../../controllers/ProductController/agreementController');
const agreementSummaryController = require('../../controllers/productController/agreementSummaryController');

router.post('/', agreementController.createAgreement);
router.get('/', agreementController.getAgreements);
router.get('/summary', agreementSummaryController.getAllAgreementsSummary);
router.get('/summary/:supplierId', agreementSummaryController.getSupplierAgreementsSummary);
router.get('/:id', agreementController.getAgreementById);

module.exports = router;
