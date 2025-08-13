const express = require('express');
const router = express.Router();
const clientController = require('../../controllers/clientController/clientController');

// Клиенты
router.post('/', clientController.createClient);
router.get('/', clientController.getClients);
router.put('/:id', clientController.updateClient);
router.delete('/:id', clientController.deleteClient);
router.get('/debt-summary', clientController.getClientsDebtSummary);

module.exports = router;