import React, { useEffect, useState } from "react";
import axios from "@/api/axiosInstance";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import AddEditDebtModal from "./AddEditDebtModal";
import { toast } from "sonner";

export default function EmployeeDebts({ employee, onClose }) {
  const [debts, setDebts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editDebt, setEditDebt] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const fetchDebts = () => {
    setLoading(true);
    axios
      .get(`/api/employee-debts/employee/${employee._id}`)
      .then(res => setDebts(res.data))
      .catch(err => toast.error(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDebts();
  }, [employee]);

  const handleDelete = (id) => {
    if (!confirm("Удалить долг?")) return;
    axios
      .delete(`/api/employee-debts/${id}`)
      .then(() => {
        toast.success("Долг удален");
        fetchDebts();
      })
      .catch(err => toast.error(err.message));
  };

  return (
    <div className="mt-4 p-4 border rounded-lg bg-card">
      <h3 className="text-lg font-semibold mb-3">Долги: {employee.name}</h3>
      <Button onClick={() => { setEditDebt(null); setModalOpen(true); }} className="mb-3">Добавить долг</Button>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Сумма (TJS)</TableHead>
            <TableHead>Описание</TableHead>
            <TableHead>Оплачен</TableHead>
            <TableHead>Действия</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {debts.map(debt => (
            <TableRow key={debt._id}>
              <TableCell>{debt.amountTJS}</TableCell>
              <TableCell>{debt.description}</TableCell>
              <TableCell>{debt.isPaid ? "Да" : "Нет"}</TableCell>
              <TableCell>
                <Button onClick={() => { setEditDebt(debt); setModalOpen(true); }}>Редактировать</Button>
                <Button onClick={() => handleDelete(debt._id)} variant="destructive" className="ml-2">Удалить</Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {modalOpen && (
        <AddEditDebtModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          employee={employee}
          debt={editDebt}
          onSaved={fetchDebts}
        />
      )}

      <Button onClick={onClose} className="mt-3">Закрыть</Button>
    </div>
  );
}
