// routes/reports.js
const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');

router.get('/sales-by-client', reportController.getSalesReportByClient);
router.get('/financial-summary', reportController.getFinancialSummary);
router.get('/client-payments', reportController.getClientPaymentsReport);
router.get('/sales', reportController.getSalesReport);

module.exports = router;
