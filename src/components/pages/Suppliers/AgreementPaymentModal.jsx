import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import axios from "@/api/axiosInstance";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";

export default function AgreementPaymentModal({ open, onClose, supplierId, onAdded }) {
  const [agreements, setAgreements] = useState([]);
  const [selectedAgreement, setSelectedAgreement] = useState(null);
  const [form, setForm] = useState({
    agreementId: "",
    amount: "",
    currency: "USD",
    exchangeRate: "1",
    paymentDate: new Date(),
    note: "",
  });
  const [loading, setLoading] = useState(false);
  const [availableCurrencies, setAvailableCurrencies] = useState([]);
  const [debtByCurrency, setDebtByCurrency] = useState({});

  useEffect(() => {
    if (!supplierId || !open) return;
    fetchAgreements();
  }, [supplierId, open]);

  const fetchAgreements = async () => {
    try {
      const res = await axios.get(`/api/agreements?supplierId=${supplierId}`);

      // Фильтруем только те договоренности, где есть долг хотя бы в одной валюте
      const filteredAgreements = Array.isArray(res.data) 
        ? res.data.filter(a => {
            if (a.remainingDebtByCurrency) {
              return Object.values(a.remainingDebtByCurrency).some(debt => debt > 0);
            }
            return a.remainingDebt > 0;
          })
        : [];

      console.log('Договоренности с долгом:', filteredAgreements);
      setAgreements(filteredAgreements);
    } catch (error) {
      console.error('Ошибка при загрузке договоренностей:', error);
      toast.error("Ошибка при загрузке договоренностей");
      setAgreements([]);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleDateChange = (date) => {
    setForm((prev) => ({ ...prev, paymentDate: date }));
  };

  const handleAgreementChange = (id) => {
    const selected = agreements.find(a => a._id === id);
    setSelectedAgreement(selected);

    // Определить доступные валюты с долгом
    const availableCurrencies = [];
    const debtByCurrency = {};

    if (selected?.remainingDebtByCurrency) {
      // Для каждой валюты проверяем, есть ли долг
      Object.entries(selected.remainingDebtByCurrency).forEach(([currency, debt]) => {
        const debtValue = parseFloat(debt);
        if (debtValue > 0) {
          availableCurrencies.push(currency);
          debtByCurrency[currency] = debtValue;
        }
      });
    } else if (selected?.remainingDebt > 0) {
      // Обратная совместимость со старым форматом
      const currency = selected.currency || "USD";
      availableCurrencies.push(currency);
      debtByCurrency[currency] = selected.remainingDebt;
    }

    setAvailableCurrencies(availableCurrencies);
    setDebtByCurrency(debtByCurrency);

    // Выбираем первую доступную валюту с долгом
    const defaultCurrency = availableCurrencies.length > 0 ? availableCurrencies[0] : "USD";

    setForm(f => ({
      ...f,
      agreementId: id,
      currency: defaultCurrency,
      exchangeRate: selected?.exchangeRate || "1",
      amount: "", // Сбрасываем сумму при смене договоренности
    }));
  };

  const formatCurrency = (amount, currency = "USD") => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2
    }).format(amount);
  };

  const handleCurrencyChange = (currency) => {
    setForm(prev => ({
      ...prev,
      currency,
      amount: "", // Сбрасываем сумму при смене валюты
    }));
  };

  const validatePayment = () => {
    if (!form.agreementId) {
      toast.error("Выберите договоренность");
      return false;
    }

    if (!form.amount || parseFloat(form.amount) <= 0) {
      toast.error("Введите корректную сумму оплаты");
      return false;
    }

    // Проверяем, что выбрана валюта с долгом
    if (!availableCurrencies.includes(form.currency)) {
      toast.error(`В валюте ${form.currency} нет долга для оплаты`);
      return false;
    }

    // Проверяем, что сумма не превышает долг для выбранной валюты
    const currentDebt = debtByCurrency[form.currency] || 0;
    if (parseFloat(form.amount) > currentDebt) {
      toast.error(`Сумма оплаты (${formatCurrency(form.amount, form.currency)}) превышает долг (${formatCurrency(currentDebt, form.currency)})`);
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validatePayment()) {
      return;
    }

    setLoading(true);
    try {
      console.log('Отправка платежа:', {
        agreementId: form.agreementId,
        amount: parseFloat(form.amount),
        currency: form.currency,
        exchangeRate: parseFloat(form.exchangeRate) || 1,
        paymentDate: form.paymentDate instanceof Date ? form.paymentDate.toISOString() : form.paymentDate,
        note: form.note
      });

      const response = await axios.post("/api/agreement-payments", {
        agreementId: form.agreementId,
        amount: parseFloat(form.amount),
        currency: form.currency,
        exchangeRate: parseFloat(form.exchangeRate) || 1,
        paymentDate: form.paymentDate instanceof Date ? form.paymentDate.toISOString() : form.paymentDate,
        note: form.note
      });

      console.log('Ответ от сервера:', response.data);
      toast.success("Оплата успешно добавлена");
      if (onAdded) onAdded();
      setTimeout(() => {
        onClose();
        resetForm();
      }, 200); 
    } catch (e) {
      console.error('Ошибка при добавлении оплаты:', e);
      console.error('Детали ошибки:', e.response?.data);
      toast.error(e.response?.data?.message || e.message || "Ошибка оплаты");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setForm({
      agreementId: "",
      amount: "",
      currency: "USD",
      exchangeRate: "1",
      paymentDate: new Date(),
      note: "",
    });
    setSelectedAgreement(null);
    setAvailableCurrencies([]);
    setDebtByCurrency({});
  };

  // Отображение информации о долге для выбранной договоренности
  const renderDebtInfo = () => {
    if (!selectedAgreement) return null;

    return (
      <div className="mt-4 mb-2">
        <div className="text-sm font-medium mb-1">Информация о долге:</div>
        {selectedAgreement.remainingDebtByCurrency ? (
          <div className="space-y-1">
            {Object.entries(selectedAgreement.remainingDebtByCurrency)
              .filter(([_, debt]) => parseFloat(debt) > 0)
              .map(([currency, debt]) => (
                <div key={currency} className="flex justify-between items-center">
                  <Badge variant="outline">{currency}</Badge>
                  <span className="text-red-600 font-medium">
                    {formatCurrency(debt, currency)}
                  </span>
                </div>
              ))}
          </div>
        ) : (
          <div className="flex justify-between items-center">
            <Badge variant="outline">{selectedAgreement.currency || "USD"}</Badge>
            <span className="text-red-600 font-medium">
              {formatCurrency(selectedAgreement.remainingDebt, selectedAgreement.currency || "USD")}
            </span>
          </div>
        )}
      </div>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Оплата по договорённости</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <Label>Договорённость</Label>
            <Select value={form.agreementId} onValueChange={handleAgreementChange}>
              <SelectTrigger className="mt-2 w-full">
                <SelectValue placeholder="Выберите договорённость" />
              </SelectTrigger>
              <SelectContent>
                {agreements.map((a) => (
                  <SelectItem key={a._id} value={a._id}>
                    {a.agreementNumber}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {renderDebtInfo()}

          {selectedAgreement && (
            <>
              <div>
                <Label>Валюта</Label>
                <Select value={form.currency} onValueChange={handleCurrencyChange}>
                  <SelectTrigger className="mt-2 w-full">
                    <SelectValue placeholder="Выберите валюту" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableCurrencies.map((currency) => (
                      <SelectItem key={currency} value={currency}>
                        {currency} — {formatCurrency(debtByCurrency[currency] || 0, currency)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {availableCurrencies.length === 0 && (
                  <Alert className="mt-2">
                    <AlertDescription>
                      Нет доступных валют с долгом для оплаты
                    </AlertDescription>
                  </Alert>
                )}
              </div>

              <div>
                <Label>
                  Сумма {form.currency && `(макс. ${formatCurrency(debtByCurrency[form.currency] || 0, form.currency)})`}
                </Label>
                <Input 
                  className="mt-2" 
                  name="amount" 
                  type="number" 
                  step="0.01" 
                  value={form.amount} 
                  onChange={handleChange} 
                  max={debtByCurrency[form.currency] || 0}
                  required 
                />
              </div>

              <div>
                <Label>Курс</Label>
                <Input 
                  className="mt-2" 
                  name="exchangeRate" 
                  type="number" 
                  step="0.0001" 
                  value={form.exchangeRate} 
                  onChange={handleChange} 
                  required 
                />
              </div>

              <div>
                <Label>Дата оплаты</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={form.paymentDate ? "outline" : "secondary"}
                      className={"w-full justify-start text-left font-normal mt-2" + (form.paymentDate ? "" : " text-muted-foreground")}
                      type="button"
                    >
                      {form.paymentDate ? format(form.paymentDate, "dd.MM.yyyy") : "Выберите дату"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={form.paymentDate}
                      onSelect={handleDateChange}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div>
                <Label>Заметка</Label>
                <Textarea 
                  className="mt-2" 
                  name="note" 
                  value={form.note} 
                  onChange={handleChange} 
                  placeholder="Необязательно" 
                />
              </div>
            </>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>Отмена</Button>
            <Button 
              type="submit" 
              disabled={loading || !selectedAgreement || availableCurrencies.length === 0}
            >
              {loading ? "Оплата..." : "Оплатить"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
} 