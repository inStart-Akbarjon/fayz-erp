import React, { useEffect, useState, useMemo } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import axios from "@/api/axiosInstance";
import { toast } from "sonner";
import { format } from "date-fns";

export default function AddProductToClientAgreementModal({ open, onClose, agreementId, clientId, onAdded, initialData }) {
  const [products, setProducts] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [tileQuantity, setTileQuantity] = useState("");
  const [description, setDescription] = useState("");
  const [unit, setUnit] = useState("");
  const [priceTJS, setPriceTJS] = useState("");
  const [exchangeRate, setExchangeRate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [rateLoading, setRateLoading] = useState(false);
  const [category, setCategory] = useState("");
  const [productUniqueKey, setProductUniqueKey] = useState("");
  const [stockRemaining, setStockRemaining] = useState(null);
  const [stockUnit, setStockUnit] = useState("");
  // Для отображения исходных данных продукта
  const selectedProduct = useMemo(() => products.find(p => p._id === selectedProductId), [selectedProductId, products]);
  const costCurrency = selectedProduct ? selectedProduct.currency : "USD";

  // Получить курс валюты на сегодня
  useEffect(() => {
    if (!selectedProduct || !selectedProduct.currency || !open) return;
    setRateLoading(true);
    const today = format(new Date(), "yyyy-MM-dd");
    axios.get(`/api/exchange-rates?date=${today}`)
      .then(res => {
        const rate = res.data && res.data[selectedProduct.currency];
        setExchangeRate(rate ? String(rate) : "");
      })
      .catch(() => setExchangeRate(""))
      .finally(() => setRateLoading(false));
  }, [selectedProduct, open]);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    setError(null);
    axios.get("/api/productStocks")
      .then(res => setProducts(res.data))
      .catch(e => setError(e.response?.data?.message || e.message || "Ошибка загрузки продуктов склада"))
      .finally(() => setLoading(false));
  }, [open]);

  useEffect(() => {
    if (open && initialData) {
      setSelectedProductId(initialData.productStockId?._id || initialData.productStockId || "");
      setQuantity(initialData.quantity?.toString() || "");
      setDescription(initialData.description?.toString() || "");
      setTileQuantity(initialData.tileQuantity?.toString() || "");
      setUnit(initialData.unit || "");
      setPriceTJS(initialData.salePriceTJS?.toString() || "");
      setExchangeRate(initialData.saleExchangeRate?.toString() || "");
      setCategory(initialData.category || "");
      setProductUniqueKey(initialData.productUniqueKey || "");
    } else if (open) {
      setSelectedProductId("");
      setQuantity("");
      setUnit("");
      setPriceTJS("");
      setExchangeRate("");
      setCategory("");
      setProductUniqueKey("");
    }
  }, [open, initialData]);

  useEffect(() => {
    if (!selectedProductId) {
      setStockRemaining(null);
      setStockUnit("");
      return;
    }
    axios.get(`/api/productStocks/remaining?productStockId=${selectedProductId}`)
      .then(res => {
        setStockRemaining(res.data.remaining + (Number(quantity) || 0));
        setStockUnit(res.data.unit);
      })
      .catch(() => {
        setStockRemaining(null);
        setStockUnit("");
      });
  }, [selectedProductId]);

  useEffect(() => {
    if (!selectedProductId) return;
    const prod = products.find(p => p._id === selectedProductId);
    if (prod) {
      setUnit(prod.unit || "");
      setCategory(category);
      setProductUniqueKey(prod.productUniqueKey || "");
    }
  }, [selectedProductId, products]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      let resp;
      if (initialData && initialData._id) {
        resp = await axios.put(`/api/sales/${initialData._id}`, {
          productStockId: selectedProductId,
          clientId,
          clientAgreementId: agreementId,
          quantity: parseFloat(quantity) || 0,
          tileQuantity: parseFloat(tileQuantity) || 0,
          description: description || "Пусто",
          unit,
          salePriceTJS: parseFloat(priceTJS) || 0,
          saleExchangeRate: parseFloat(exchangeRate) || 1,
          currency: "TJS",
          category: category,
          productUniqueKey: selectedProduct.productUniqueKey,
        });
      } else {
        resp = await axios.post("/api/sales", {
        productStockId: selectedProductId,
        clientId,
        clientAgreementId: agreementId,
        quantity: parseFloat(quantity) || 0,
        tileQuantity: parseFloat(tileQuantity) || 0,
        description: description || "Пусто",
        unit,
        salePriceTJS: parseFloat(priceTJS) || 0,
        saleExchangeRate: parseFloat(exchangeRate) || 1,
        currency: "TJS",
          category: category,
          productUniqueKey: selectedProduct.productUniqueKey,
      });
      }
      const sale = resp.data;
      toast.success(
        `${initialData ? "Изменено" : "Продано"} по ${priceTJS} TJS (${sale.salePricePerCurrency} ${costCurrency}), выручка: ${sale.revenuePerCurrency} ${costCurrency} / ${sale.revenueTJS} TJS`
      );
      onAdded && onAdded();
      onClose();
    } catch (e) {
      setError(e.response?.data?.message || e.message || (initialData ? "Ошибка изменения продукта" : "Ошибка добавления продукта"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{initialData ? "Изменить продукт в договоренности" : "Добавить продукт в договоренность"}</DialogTitle>
        </DialogHeader>
        {error && <Alert variant="destructive"><AlertTitle>Ошибка</AlertTitle><AlertDescription>{error}</AlertDescription></Alert>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select value={selectedProductId} onValueChange={setSelectedProductId} required disabled={!!initialData}>
            <SelectTrigger>
              <SelectValue placeholder="Выберите продукт из склада" />
            </SelectTrigger>
            <SelectContent>
              {products.map(prod => (
                <SelectItem key={prod._id} value={prod._id}>
                  {prod.category} — {prod.productUniqueKey} ({prod.unit})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {selectedProduct && (
            <div className="text-sm text-muted-foreground space-y-1">
              <div>Исходная цена: <b>{(selectedProduct.price).toFixed(2)}</b> {selectedProduct.currency}</div>
              <div>Исходная цена: <b>{(selectedProduct.price * parseFloat(exchangeRate)).toFixed(2)}</b> TJS</div>
              <div>Валюта закупки: <b>{selectedProduct.currency}</b></div>
              {stockRemaining !== null && (
                <div>Остаток на складе: <b>{stockRemaining}</b> {stockUnit}</div>
              )}
            </div>
          )}
          <Input type="text" placeholder="Категория" value={category} onChange={e => setCategory(e.target.value)} required />
          <Input type="text" placeholder="Уникальный ключ" value={productUniqueKey} onChange={e => setProductUniqueKey(e.target.value)} required />
          <Input type="number" step="0.01" min="0" max={stockRemaining !== null ? stockRemaining : undefined} placeholder="Количество" value={quantity} onChange={e => setQuantity(e.target.value)} required />
          <Input type="number" step="0.01" min="0" placeholder="Количество в кв (для черепицы)" value={tileQuantity} onChange={e => setTileQuantity(e.target.value)} />
          <Input placeholder="Ед. изм." value={unit} onChange={e => setUnit(e.target.value)} required />
          <Input type="number" step="0.01" min="0" placeholder="Цена продажи (TJS)" value={priceTJS} onChange={e => setPriceTJS(e.target.value)} required />
          <Input type="text" placeholder="Описание" value={description} onChange={e => setDescription(e.target.value)} />
          <div className="text-sm text-muted-foreground">Валюта продажи: <b>TJS (сомони)</b></div>
          <Input type="number" step="0.0001" min="0" placeholder={`Курс продажи (TJS к ${costCurrency})`} value={exchangeRate} disabled required />
          {rateLoading && <div className="text-xs text-muted-foreground">Загрузка курса...</div>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>Отмена</Button>
            <Button type="submit" disabled={loading || !exchangeRate || (stockRemaining !== null && parseFloat(quantity) > stockRemaining)}>{initialData ? "Сохранить" : "Добавить"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
} 