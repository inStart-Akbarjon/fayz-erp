import React, { useEffect, useState } from "react";
import axios from "@/api/axiosInstance";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import AddEditEmployeeModal from "./AddEditEmployeeModal";
import EmployeeDebts from "./EmployeeDebts";
import { toast } from "sonner";
import { Layout } from "@/layout/Layout";

export default function EmployeeList() {
  const [employees, setEmployees] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editEmployee, setEditEmployee] = useState(null);
  const [activeDebtsEmployeeId, setActiveDebtsEmployeeId] = useState(null);

  const fetchEmployees = () => {
    axios.get("/api/employees")
      .then(res => setEmployees(res.data))
      .catch(err => toast.error(err.message));
  };

  useEffect(() => fetchEmployees(), []);

  const handleDelete = (id) => {
    if (!confirm("Удалить сотрудника?")) return;
    axios.delete(`/api/employees/${id}`)
      .then(() => {
        toast.success("Сотрудник удален");
        fetchEmployees();
      })
      .catch(err => toast.error(err.message));
  };

  const toggleDebts = (id) => {
    setActiveDebtsEmployeeId(prev => prev === id ? null : id);
  };

  return (
    <Layout>
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Сотрудники</h2>
      <Button onClick={() => { setEditEmployee(null); setModalOpen(true); }} className="mb-3">Добавить сотрудника</Button>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Имя</TableHead>
            <TableHead>Телефон</TableHead>
            <TableHead>Должность</TableHead>
            <TableHead>Зарплата (TJS)</TableHead>
            <TableHead>Статус</TableHead>
            <TableHead>Действия</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {employees.map(emp => (
            <React.Fragment key={emp._id}>
              <TableRow>
                <TableCell>{emp.name}</TableCell>
                <TableCell>{emp.phone}</TableCell>
                <TableCell>{emp.position}</TableCell>
                <TableCell>{emp.salaryTJS}</TableCell>
                <TableCell>{emp.isActive ? "Активен" : "Не активен"}</TableCell>
                <TableCell className="flex gap-2">
                  <Button className="cursor-pointer" variant="outline" onClick={() => toggleDebts(emp._id)}>
                    {activeDebtsEmployeeId === emp._id ? "Скрыть долги" : "Долги"}
                  </Button>
                  <Button className="cursor-pointer" variant="outline" onClick={() => { setEditEmployee(emp); setModalOpen(true); }}>Редактировать</Button>
                  <Button className="cursor-pointer" variant="secondary" onClick={() => handleDelete(emp._id)}>Удалить</Button>
                </TableCell>
              </TableRow>

              {/* Отображаем долги прямо под сотрудником */}
              {activeDebtsEmployeeId === emp._id && (
                <TableRow>
                  <TableCell colSpan={6}>
                    <EmployeeDebts employee={emp} onClose={() => setActiveDebtsEmployeeId(null)} />
                  </TableCell>
                </TableRow>
              )}
            </React.Fragment>
          ))}
        </TableBody>
      </Table>

      {modalOpen && (
        <AddEditEmployeeModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          employee={editEmployee}
          onSaved={fetchEmployees}
        />
      )}
    </div>
    </Layout>
  );
}
