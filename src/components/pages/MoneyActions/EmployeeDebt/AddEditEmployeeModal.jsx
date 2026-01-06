import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import axios from "@/api/axiosInstance";

export default function AddEditEmployeeDialog({ open, onClose, employee, onSaved }) {
  const [name, setName] = useState(employee?.name || "");
  const [phone, setPhone] = useState(employee?.phone || "");
  const [position, setPosition] = useState(employee?.position || "");
  const [salaryTJS, setSalaryTJS] = useState(employee?.salaryTJS || 0);
  const [isActive, setIsActive] = useState(employee?.isActive ?? true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (employee) {
      setName(employee.name);
      setPhone(employee.phone);
      setPosition(employee.position);
      setSalaryTJS(employee.salaryTJS);
      setIsActive(employee.isActive);
    } else {
      setName("");
      setPhone("");
      setPosition("");
      setSalaryTJS(0);
      setIsActive(true);
    }
  }, [employee]);

  const handleSave = () => {
    if (!name) return toast.error("Имя обязательно");

    setLoading(true);
    const payload = { name, phone, position, salaryTJS, isActive };
    const request = employee
      ? axios.put(`/api/employees/${employee._id}`, payload)
      : axios.post("/api/employees", payload);

    request
      .then(() => {
        toast.success("Сотрудник сохранен");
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
          <DialogTitle>{employee ? "Редактировать сотрудника" : "Добавить сотрудника"}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-3 mt-2">
          <Input placeholder="Имя" value={name} onChange={e => setName(e.target.value)} />
          <Input placeholder="Телефон" value={phone} onChange={e => setPhone(e.target.value)} />
          <Input placeholder="Должность" value={position} onChange={e => setPosition(e.target.value)} />
          <Input type="number" placeholder="Зарплата TJS" value={salaryTJS} onChange={e => setSalaryTJS(e.target.value)} />
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={isActive} onChange={e => setIsActive(e.target.checked)} />
            Активен
          </label>
        </div>
        <DialogFooter className="mt-4 flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Отмена</Button>
          <Button onClick={handleSave} disabled={loading}>{employee ? "Сохранить" : "Добавить"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
