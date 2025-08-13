import React, { useState, useRef, useEffect as useReactEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import axios from "@/api/axiosInstance";
import { toast } from "sonner";

export default function AddExchangeRateModal({ open, onClose, onAdded }) {
  const [form, setForm] = useState({
    date: undefined,
    USD: undefined,
    RUB: undefined,
    EUR: undefined,
    UZS: undefined, 
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleDateChange = (date) => {
    setForm((prev) => ({ ...prev, date }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    if (!form.date || !form.USD) {
      toast.error("Все поля обязательны");
      setLoading(false);
      return;
    }
    try {
      await axios.post("/api/exchange-rates", {
        date: form.date instanceof Date ? form.date.toISOString().slice(0, 10) : form.date,
        USD: Number(form.USD),
        RUB: Number(form.RUB) || undefined,
        EUR: Number(form.EUR) || undefined,
        UZS: Number(form.UZS) || undefined,
      });
      toast.success("Курс валюты успешно добавлен");
      if (onAdded) onAdded();
      onClose();
      setForm({ date: undefined, USD: undefined, RUB: undefined, EUR: undefined, UZS: undefined });
    } catch (e) {
      toast.error(e.response?.data?.message || e.message || "Ошибка добавления курса");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Добавить курс валют</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <Label>Дата</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={form.date ? "outline" : "secondary"}
                  className={"w-full justify-start text-left font-normal mt-2" + (form.date ? "" : " text-muted-foreground")}
                  type="button"
                >
                  {form.date ? format(form.date, "dd.MM.yyyy") : "Выберите дату"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={form.date}
                  onSelect={handleDateChange}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
          <div>
            <Label>USD</Label>
            <Input className="mt-2" name="USD" type="number" step="0.0001" value={form.USD} onChange={handleChange} required />
          </div>
          <div>
            <Label>RUB</Label>
            <Input className="mt-2" name="RUB" type="number" step="0.0001" placeholder="Необязательно" value={form.RUB} onChange={handleChange} />
          </div>
          <div>
            <Label>EUR</Label>
            <Input className="mt-2" name="EUR" type="number" step="0.0001" placeholder="Необязательно" value={form.EUR} onChange={handleChange} />
          </div>
          <div>
            <Label>UZS</Label>
            <Input className="mt-2" name="UZS" type="number" step="0.0001" placeholder="Необязательно" value={form.UZS} onChange={handleChange} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>Отмена</Button>
            <Button type="submit" disabled={loading}>{loading ? "Добавление..." : "Добавить"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
} 