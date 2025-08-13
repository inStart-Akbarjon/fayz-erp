import React, { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const initialState = {
  name: "",
  country: "",
  phone: "",
  companyNumber: "",
  address: "",
  contactPerson: "",
};

function validate(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = "Имя обязательно";
  if (form.phone && !/^\+?[0-9\-\s()]{7,}$/.test(form.phone)) errors.phone = "Некорректный телефон";
  if (form.companyNumber && !/^\d{5,}$/.test(form.companyNumber)) errors.companyNumber = "ИНН/Рег. номер должен быть числом";
  return errors;
}

export default function SuppliersForm({ onSupplierAdded, initialData, onCancel }) {
  const [form, setForm] = useState(initialState);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) setForm({ ...initialState, ...initialData });
    else setForm(initialState);
    setErrors({});
  }, [initialData]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const v = validate(form);
    setErrors(v);
    if (Object.keys(v).length > 0) return;
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8081/api/suppliers" + (initialData?._id ? `/${initialData._id}` : ""), {
        method: initialData?._id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Ошибка");
        return;
      }
      toast.success(data.message || "Поставщик успешно сохранен");
      onSupplierAdded(data, data.message);
    } catch (e) {
      toast.error(e.response?.data?.message || e.message || "Ошибка при сохранении поставщика");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit} autoComplete="off">
      <div className="grid grid-cols-1 md:grid-cols-1 gap-4 mt-4">
        <div>
          <Label htmlFor="name">Имя *</Label>
          <Input className="mt-2" id="name" name="name" value={form.name} onChange={handleChange} disabled={loading} aria-invalid={!!errors.name} />
          {errors.name && <div className="text-destructive text-xs mt-1">{errors.name}</div>}
        </div>
        <div>
          <Label htmlFor="contactPerson">Контактное лицо</Label>
          <Input className="mt-2" id="contactPerson" name="contactPerson" value={form.contactPerson} onChange={handleChange} disabled={loading} />
        </div>
        <div>
          <Label htmlFor="country">Страна</Label>
          <Input className="mt-2" id="country" name="country" value={form.country} onChange={handleChange} disabled={loading} />
        </div>
        <div>
          <Label htmlFor="phone">Телефон</Label>
          <Input className="mt-2" id="phone" name="phone" value={form.phone} onChange={handleChange} disabled={loading} aria-invalid={!!errors.phone} />
          {errors.phone && <div className="text-destructive text-xs mt-1">{errors.phone}</div>}
        </div>
        <div>
          <Label htmlFor="companyNumber">ИНН/Рег. номер</Label>
          <Input className="mt-2" id="companyNumber" name="companyNumber" value={form.companyNumber} onChange={handleChange} disabled={loading} aria-invalid={!!errors.companyNumber} />
          {errors.companyNumber && <div className="text-destructive text-xs mt-1">{errors.companyNumber}</div>}
        </div>
        <div>
          <Label htmlFor="address">Адрес</Label>
          <Input className="mt-2" id="address" name="address" value={form.address} onChange={handleChange} disabled={loading} />
        </div>
      </div>
      <div className="flex gap-2 justify-end">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>
            Отмена
          </Button>
        )}
        <Button type="submit" disabled={loading} className="w-full md:w-auto">
          {loading ? (initialData ? "Сохранение..." : "Добавление...") : (initialData ? "Сохранить" : "Добавить")}
        </Button>
      </div>
    </form>
  );
} 