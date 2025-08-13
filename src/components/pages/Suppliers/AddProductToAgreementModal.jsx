import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import axios from "@/api/axiosInstance";
import { toast } from "sonner";

const CURRENCIES = ["USD", "RUB", "TJS"];
const STATUSES = ["active", "blocked"];

const CATEGORY_FIELDS = {
  "Лист": ["thickness", "price", "width", "weight", "quantity", "unit", "priceForTon", "remaining", "description", "status", "color", "productUniqueKey", "currency", "exchangeRate"],
  "Дерево": ["quantity", "unit", "price", "remaining", "description", "status", "color", "productUniqueKey", "currency", "exchangeRate"],
  "Герметик": ["width", "thickness", "weight", "quantity", "unit", "price", "remaining", "description", "status", "color", "productUniqueKey", "currency", "exchangeRate"],
  "Крепёж": ["unit", "weight", "quantity", "unit", "price", "remaining", "description", "status", "color", "productUniqueKey", "currency", "exchangeRate"],
  "Арматура": ["width", "thickness", "weight", "quantity", "unit", "priceForTon", "remaining", "description", "status", "color", "productUniqueKey", "currency", "exchangeRate"],
};

export default function AddProductToAgreementModal({ open, onClose, agreementId, onAdded }) {
  const [form, setForm] = useState({
    productUniqueKey: "",
    category: "",
    color: "",
    quantity: "",
    unit: "",
    price: "",
    currency: "USD",
    exchangeRate: "",
    remaining: "",
    width: "",
    length: "",
    thickness: "",
    weight: "",
    description: "",
    status: "active",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [categories, setCategories] = useState([]);
  const [categoriesSymbol, setCategoriesSymbol] = useState([]);
  useEffect(() => {
    axios.get("api/product-categories").then((res) => {
      setCategories(res.data.map((category) => category.category));
      setCategoriesSymbol(res.data.map((category) => category.categorySymbol));
      toast.success("Категории успешно загружены");
    }).catch((e) => {
      toast.error(e.response?.data?.message || e.message || "Ошибка загрузки категорий");
    });
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await axios.post("api/productStocks", {
        ...form,
        agreementId,
        productUniqueKey: String(form.productUniqueKey),
        quantity: Number(form.quantity),
        price: Number(form.price),
        exchangeRate: form.exchangeRate ? Number(form.exchangeRate) : undefined,
        remaining: Number(form.remaining),
        width: form.width ? Number(form.width) : undefined,
        length: form.length ? Number(form.length) : undefined,
        thickness: form.thickness ? Number(form.thickness) : undefined,
        weight: form.weight ? Number(form.weight) : undefined,
      });
      toast.success("Продукт успешно добавлен");
      if (onAdded) onAdded();
      onClose();
    } catch (e) {
      setError(e.response?.data?.message || e.message || "Ошибка добавления");
      toast.error(e.response?.data?.message || e.message || "Ошибка добавления");
    } finally {
      setLoading(false);
      resetForm();
    }
  };

  const resetForm = () => {
    setForm({
      category: "",
      productUniqueKey: "",
      quantity: "",
      unit: "",
      price: "",
      currency: "USD",
      exchangeRate: "",
      remaining: "",
      length: "",
      thickness: "",
      weight: "",
      description: "",
      status: "active",
      color: "",
      width: "",
      priceForTon: "",
      surface: ""
    });
  };

  const selectedFields = CATEGORY_FIELDS[form.category] || [];

  // Автоматический расчет для категории 'Лист'
  useEffect(() => {
    if (form.category === "Лист") {
      let thickness = "";
      let price = "";
      if (form.weight && form.quantity && form.width) {
        const q = Number(form.quantity);
        const w = Number(form.weight);
        const width = Number(form.width);
        if (q && w && width) {
          thickness = (w / (q * width * 7.85));
        }
      }
      if (form.priceForTon && form.weight && form.quantity) {
        const priceForTon = Number(form.priceForTon);
        const w = Number(form.weight);
        const q = Number(form.quantity);
        if (priceForTon && w && q) {
          price = ((priceForTon * (w / 1000)) / q);
        }
      }
      setForm(f => ({
        ...f,
        thickness: thickness,
        price: price
      }));
    }
  }, [form.category, form.weight, form.quantity, form.width, form.priceForTon]);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>Добавить продукт в договорённость</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3 mt-4 grid grid-cols-3 gap-3">
          <div>
            <Label>Категория</Label>
            <Select value={form.category} onValueChange={(v) => setForm(f => ({...f, category: v}))}>
              <SelectTrigger className="mt-2 w-full">
                <SelectValue placeholder="Выберите категорию" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>{category}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {selectedFields.includes("color") && (
          <div>
            <Label>Цвет</Label>
            <Input className="mt-2" name="color" value={form.color} onChange={handleChange} />
          </div>
          )}
          {selectedFields.includes("productUniqueKey") && (
          <div>
            <Label>Уникальный ключ</Label>
            <Input className="mt-2" name="productUniqueKey" value={form.productUniqueKey} onChange={handleChange} required />
          </div>
          )}
          {selectedFields.includes("currency") && (
          <div>
            <Label>Валюта</Label>
            <Select value={form.currency} onValueChange={(v) => setForm(f => ({...f, currency: v}))}>
              <SelectTrigger className="mt-2 w-full">
                <SelectValue placeholder="Выберите валюту" />
              </SelectTrigger>
              <SelectContent>
                {CURRENCIES.map((cur) => (
                  <SelectItem key={cur} value={cur}>{cur}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          )}
          {selectedFields.includes("quantity") && (
          <div>
            <Label>Коли-во/Длина</Label>
            <Input className="mt-2" name="quantity" type="number" step="0.01" value={form.quantity} onChange={handleChange} required />
          </div>
          )}
          {selectedFields.includes("width") && (
          <div>
            <Label>Ширина</Label>
            <Input className="mt-2" name="width" type="number" step="0.01" value={form.width} onChange={handleChange} placeholder="Необязательно" />
          </div>
          )}
          {selectedFields.includes("unit") && (
          <div>
            <Label>Ед. измерения</Label>
            <Input className="mt-2" name="unit" value={form.unit} onChange={handleChange} required />
          </div>
          )}
          {selectedFields.includes("weight") && (
          <div>
            <Label>Вес</Label>
            <Input className="mt-2" name="weight" value={form.weight} onChange={handleChange} required />
          </div>
          )}
          {selectedFields.includes("price") && (
          <div>
            <Label>Цена</Label>
            <Input className="mt-2" name="price" value={form.price} onChange={handleChange} required />
          </div>
          )}
          {selectedFields.includes("priceForTon") && (
          <div>
            <Label>Цена за тонну</Label>
            <Input className="mt-2" name="priceForTon" value={form.priceForTon} onChange={handleChange} required />
          </div>
          )}
            {selectedFields.includes("length") && (
            <div>
              <Label>Длина</Label>
              <Input className="mt-2" name="length" type="number" step="0.01" value={form.length} onChange={handleChange} placeholder="Необязательно" readOnly />
            </div>
          )}
          {selectedFields.includes("remaining") && (
          <div>
            <Label>Остаток</Label>
            <Input className="mt-2" name="remaining" type="number" step="0.01" value={form.remaining} onChange={handleChange} required />
          </div>
          )}
          {selectedFields.includes("thickness") && (
            <div>
              <Label>Толщина</Label>
              <Input className="mt-2" name="thickness" type="number" step="0.01" value={form.thickness} onChange={handleChange} placeholder="Необязательно" readOnly />
            </div>
          )}  
          {selectedFields.includes("description") && (
          <div>
            <Label>Описание</Label>
            <Input className="mt-2" name="description" value={form.description} onChange={handleChange} placeholder="Необязательно" />
          </div>
          )}
          {selectedFields.includes("status") && (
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
          )}
          <div className="col-span-3 flex justify-end">
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => { resetForm(); onClose(); }} disabled={loading}>Отмена</Button>
              <Button type="submit" disabled={loading}>{loading ? "Добавление..." : "Добавить"}</Button>
            </DialogFooter>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
} 