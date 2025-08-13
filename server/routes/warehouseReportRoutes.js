const express = require('express');
const router = express.Router();
const warehouseReportController = require('../controllers/productController/warehouseReportController');
const advancedReportController = require('../controllers/productController/advancedReportController');
const comprehensiveReportController = require('../controllers/productController/comprehensiveReportController');

// 📊 Общий отчет по складу
router.get('/summary', warehouseReportController.getWarehouseSummary);

// 📦 Отчет по конкретному продукту
router.get('/product', warehouseReportController.getProductReport);

// 🏭 Отчет по поставщику с детализацией
router.get('/supplier', warehouseReportController.getSupplierWarehouseReport);

// 📈 Отчет движения товаров
router.get('/movement', warehouseReportController.getInventoryMovement);

// 🔥 Расширенные отчеты
// 📊 Отчет по оборачиваемости товаров
router.get('/turnover', advancedReportController.getTurnoverReport);

// 📈 Отчет по прибыльности
router.get('/profitability', advancedReportController.getProfitabilityReport);

// 📊 Отчет по эффективности склада
router.get('/efficiency', advancedReportController.getWarehouseEfficiencyReport);

// 📈 Отчет по трендам продаж
router.get('/trends', advancedReportController.getSalesTrendsReport);

// 🔥 Комплексные финансово-аналитические отчеты
// 📊 Комплексный финансово-аналитический отчет
router.get('/comprehensive', comprehensiveReportController.getComprehensiveReport);

// 📦 Детальный отчет по продукту
router.get('/product-detail', comprehensiveReportController.getProductDetailReport);

// 🏭 Детальный отчет по поставщику
router.get('/supplier-detail', comprehensiveReportController.getSupplierDetailReport);

// 👥 Детальный отчет по клиенту
router.get('/client-detail', comprehensiveReportController.getClientDetailReport);

module.exports = router;