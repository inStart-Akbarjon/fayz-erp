const express = require('express');
const router = express.Router();
const employeeController = require('../../../controllers/finance/employee/employeeController');

// Создать сотрудника
router.post('/', employeeController.createEmployee);

// Получить список сотрудников
router.get('/', employeeController.getEmployees);

// Получить сотрудника по ID
router.get('/:id', employeeController.getEmployeeById);

// Обновить данные сотрудника
router.put('/:id', employeeController.updateEmployee);

// Удалить сотрудника
router.delete('/:id', employeeController.deleteEmployee);

// Новый роут: сотрудники с долгами
router.get('/with-debts/all', employeeController.getEmployeesWithDebts);

module.exports = router;
