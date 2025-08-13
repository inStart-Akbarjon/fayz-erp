import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import axios from "@/api/axiosInstance";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";

const STATUSES = ["active", "inactive"];

export default function AddAgreementModal({ open, onClose, supplierId, onAdded }) {
  const [form, setForm] = useState({
    agreementNumber: "",
    agreementDate: undefined,
    status: "active",
    note: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleDateChange = (date) => {
    setForm((prev) => ({ ...prev, agreementDate: date }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    if (!form.agreementDate) {
      setError("Выберите дату договора");
      setLoading(false);
      return;
    }
    try {
      await axios.post("/api/agreements", {
        agreementNumber: form.agreementNumber,
        agreementDate: form.agreementDate instanceof Date ? form.agreementDate.toISOString() : form.agreementDate,
        status: form.status,
        note: form.note,
        supplierId,
      });
      if (onAdded) onAdded();
      onClose();
      setForm({
        agreementNumber: "",
        agreementDate: undefined,
        status: "active",
        note: "",
      });
    } catch (e) {
      setError(e.response?.data?.message || e.message || "Ошибка добавления");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Добавить договорённость</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <Label>Номер договора</Label>
            <Input className="mt-2" name="agreementNumber" value={form.agreementNumber} onChange={handleChange} required />
          </div>
          <div>
            <Label>Дата договора</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={form.agreementDate ? "outline" : "secondary"}
                  className={"w-full justify-start text-left font-normal mt-2" + (form.agreementDate ? "" : " text-muted-foreground")}
                  type="button"
                >
                  {form.agreementDate ? format(form.agreementDate, "dd.MM.yyyy") : "Выберите дату"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={form.agreementDate}
                  onSelect={handleDateChange}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
          <div>
            <Label>Статус</Label>
            <Select value={form.status} onValueChange={(v) => setForm(f => ({...f, status: v}))}>
              <SelectTrigger className="mt-2 w-full">
                <SelectValue placeholder="Выберите статус" />
              </SelectTrigger>
              <SelectContent>
                {STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>{status === "active" ? "Активно" : "Блокировано"}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {/* <div>
            <Label>Курс</Label>
            <Input className="mt-2" placeholder="Необязательно" name="exchangeRate" type="number" step="0.0001" value={form.exchangeRate} onChange={handleChange} />
          </div>           */}
          <div>
            <Label>Заметка</Label>
            <Textarea className="mt-2" placeholder="Необязательно" name="note" value={form.note} onChange={handleChange} />
          </div>
          {error && <div className="text-red-500 text-sm">{error}</div>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>Отмена</Button>
            <Button type="submit" disabled={loading}>{loading ? "Добавление..." : "Добавить"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
} 