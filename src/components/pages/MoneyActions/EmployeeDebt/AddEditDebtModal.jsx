import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import axios from "@/api/axiosInstance";

export default function AddEditDebtDialog({ open, onClose, employee, debt, onSaved }) {
  const [amountTJS, setAmountTJS] = useState(debt?.amountTJS || '');
  const [description, setDescription] = useState(debt?.description || '');
  const [isPaid, setIsPaid] = useState(debt?.isPaid || false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (debt) {
      setAmountTJS(debt.amountTJS);
      setDescription(debt.description);
      setIsPaid(debt.isPaid);
    } else {
      setAmountTJS('');
      setDescription('');
      setIsPaid(false);
    }
  }, [debt]);

  const handleSave = () => {
    if (!amountTJS) return toast.error("Введите сумму");

    setLoading(true);
    const payload = { amountTJS, description, isPaid, employeeId: employee._id };
    const request = debt
      ? axios.put(`/api/employee-debts/${debt._id}`, payload)
      : axios.post('/api/employee-debts', payload);

    request
      .then(() => {
        toast.success("Долг сохранен");
        onSaved();
        onClose();
      })
      .catch(err => toast.error(err.message))
      .finally(() => setLoading(false));
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{debt ? "Редактировать долг" : "Добавить долг"}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-3 mt-2">
          <Input type="number" placeholder="Сумма TJS" value={amountTJS} onChange={e => setAmountTJS(e.target.value)} />
          <Input type="text" placeholder="Описание" value={description} onChange={e => setDescription(e.target.value)} />
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={isPaid} onChange={e => setIsPaid(e.target.checked)} />
            Оплачен
          </label>
        </div>
        <DialogFooter className="mt-4 flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Отмена</Button>
          <Button onClick={handleSave} disabled={loading}>{debt ? "Сохранить" : "Добавить"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
