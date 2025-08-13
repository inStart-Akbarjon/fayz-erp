const express = require('express');
const router = express.Router();
const clientAgreementController = require('../../controllers/clientController/clientAgreementController');
const { getClientAgreementSummary } = require('../../controllers/clientController/clientAgreementSummary');

// Договорённости клиентов
router.post('/', clientAgreementController.createClientAgreement);
router.get('/', clientAgreementController.getClientAgreements);
router.get('/:agreementId/summary', getClientAgreementSummary);
router.put('/:id', clientAgreementController.updateClientAgreement);
router.delete('/:id', clientAgreementController.deleteClientAgreement);

module.exports = router;