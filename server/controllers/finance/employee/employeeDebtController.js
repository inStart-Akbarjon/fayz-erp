const EmployeeDebt = require('../../../models/Finance/Employee/EmployeeDebt');

// Создать долг сотруднику
exports.createDebt = async (req, res) => {
    try {
        const { employeeId, amountTJS, description } = req.body;
        const debt = new EmployeeDebt({ employeeId, amountTJS, description });
        await debt.save();
        res.status(201).json(debt);
    } catch (error) {
        res.status(500).json({ message: 'Ошибка при создании долга', error: error.message });
    }
};

// Получить все долги (с сотрудниками)
exports.getDebts = async (req, res) => {
    try {
        const debts = await EmployeeDebt.find().populate('employeeId', 'name position phone');
        res.json(debts);
    } catch (error) {
        res.status(500).json({ message: 'Ошибка при получении долгов', error: error.message });
    }
};

// Получить долги по сотруднику
exports.getDebtsByEmployee = async (req, res) => {
    try {
        const debts = await EmployeeDebt.find({ employeeId: req.params.employeeId });
        res.json(debts);
    } catch (error) {
        res.status(500).json({ message: 'Ошибка при получении долгов сотрудника', error: error.message });
    }
};

// Обновить долг
exports.updateDebt = async (req, res) => {
    try {
        const debt = await EmployeeDebt.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!debt) return res.status(404).json({ message: 'Долг не найден' });
        res.json(debt);
    } catch (error) {
        res.status(500).json({ message: 'Ошибка при обновлении долга', error: error.message });
    }
};

// Удалить долг
exports.deleteDebt = async (req, res) => {
    try {
        const debt = await EmployeeDebt.findByIdAndDelete(req.params.id);
        if (!debt) return res.status(404).json({ message: 'Долг не найден' });
        res.json({ message: 'Долг удалён' });
    } catch (error) {
        res.status(500).json({ message: 'Ошибка при удалении долга', error: error.message });
    }
};
