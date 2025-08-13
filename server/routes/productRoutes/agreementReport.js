const express = require('express');
const router = express.Router();
const agreementReportController = require('../../controllers/ProductController/agreementReportController');

router.get('/summary', agreementReportController.getAgreementSummary);

module.exports = router;