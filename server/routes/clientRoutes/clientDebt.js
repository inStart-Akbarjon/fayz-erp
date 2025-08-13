const express = require('express');
const router = express.Router();
const debtController = require('../../controllers/clientController/clientDebt');
const debtSummaryController = require("../../controllers/clientController/debtSummaryController");


router.get("/clients/debts-summary", debtSummaryController.getClientsDebtSummary);
router.get('/:clientId/debt', debtController.getClientDebts);
router.get('/:clientId/debt-by-agreement', debtController.getClientDebtsByAgreement);


module.exports = router;  