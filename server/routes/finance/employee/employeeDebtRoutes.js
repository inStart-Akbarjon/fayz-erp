const express = require('express');
const router = express.Router();
const employeeDebtController = require('../../../controllers/finance/employee/employeeDebtController');

// Создать долг
router.post('/', employeeDebtController.createDebt);

// Получить все долги
router.get('/', employeeDebtController.getDebts);

// Получить долги по сотруднику
router.get('/employee/:employeeId', employeeDebtController.getDebtsByEmployee);

// Обновить долг
router.put('/:id', employeeDebtController.updateDebt);

// Удалить долг
router.delete('/:id', employeeDebtController.deleteDebt);

module.exports = router;
