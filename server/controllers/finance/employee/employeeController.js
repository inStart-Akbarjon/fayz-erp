const Employee = require('../../../models/Finance/Employee/Employee');
const EmployeeDebt = require('../../../models/Finance/Employee/EmployeeDebt');

// Создать сотрудника
exports.createEmployee = async (req, res) => {
    try {
        const { name, phone, position, salaryTJS, hireDate } = req.body;
        const employee = new Employee({ name, phone, position, salaryTJS, hireDate });
        await employee.save();
        res.status(201).json(employee);
    } catch (error) {
        res.status(500).json({ message: 'Ошибка при создании сотрудника', error: error.message });
    }
};

// Получить всех сотрудников
exports.getEmployees = async (req, res) => {
    try {
        const employees = await Employee.find();
        res.json(employees);
    } catch (error) {
        res.status(500).json({ message: 'Ошибка при получении списка сотрудников', error: error.message });
    }
};

// Получить сотрудника по ID
exports.getEmployeeById = async (req, res) => {
    try {
        const employee = await Employee.findById(req.params.id);
        if (!employee) return res.status(404).json({ message: 'Сотрудник не найден' });
        res.json(employee);
    } catch (error) {
        res.status(500).json({ message: 'Ошибка при получении сотрудника', error: error.message });
    }
};

// Обновить данные сотрудника
exports.updateEmployee = async (req, res) => {
    try {
        const employee = await Employee.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!employee) return res.status(404).json({ message: 'Сотрудник не найден' });
        res.json(employee);
    } catch (error) {
        res.status(500).json({ message: 'Ошибка при обновлении сотрудника', error: error.message });
    }
};

// Удалить сотрудника
exports.deleteEmployee = async (req, res) => {
    try {
        const employee = await Employee.findByIdAndDelete(req.params.id);
        if (!employee) return res.status(404).json({ message: 'Сотрудник не найден' });
        res.json({ message: 'Сотрудник удалён' });
    } catch (error) {
        res.status(500).json({ message: 'Ошибка при удалении сотрудника', error: error.message });
    }
};

// Получить сотрудников с суммой долгов
exports.getEmployeesWithDebts = async (req, res) => {
    try {
        const employees = await Employee.find();

        // Для каждого сотрудника считаем сумму долгов
        const result = await Promise.all(employees.map(async (employee) => {
            const debts = await EmployeeDebt.find({ employeeId: employee._id });
            const totalDebt = debts.reduce((sum, d) => sum + (d.isPaid ? 0 : d.amountTJS), 0);

            return {
                ...employee.toObject(),
                totalDebt,
                debts
            };
        }));

        res.json(result);
    } catch (error) {
        res.status(500).json({ message: 'Ошибка при получении сотрудников с долгами', error: error.message });
    }
};
