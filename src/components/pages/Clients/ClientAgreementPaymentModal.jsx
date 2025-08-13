import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import axios from "@/api/axiosInstance";
import { toast } from "sonner";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";

export default function ClientAgreementPaymentModal({ open, onClose, agreements, onAdded }) {
  const [selectedAgreementId, setSelectedAgreementId] = useState("");
  const [summary, setSummary] = useState(null);
  const [amount, setAmount] = useState("");
  const [paymentDate, setPaymentDate] = useState(new Date());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!open) return;
    setSelectedAgreementId("");
    setSummary(null);
    setAmount("");
    setPaymentDate(new Date());
    setError(null);
  }, [open]);

  useEffect(() => {
    if (!selectedAgreementId) {
      setSummary(null);
      return;
    }
    setLoading(true);
    setError(null);
    axios.get(`/api/client-agreements/${selectedAgreementId}/summary`)
      .then(res => setSummary(res.data))
      .catch(e => setError(e.response?.data?.message || e.message || "Ошибка загрузки сводки"))
      .finally(() => setLoading(false));
  }, [selectedAgreementId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedAgreementId) return;
    setLoading(true);
    setError(null);
    try {
      await axios.post("/api/client-payments", {
        clientAgreementId: selectedAgreementId,
        clientId: agreements.find(a => a._id === selectedAgreementId)?.clientId,
        paymentDate: format(paymentDate, "yyyy-MM-dd"),
        totalPaidTJS: parseFloat(amount),
        sales: summary.sales.map(sale => ({ saleId: sale._id, paidAmountTJS: 0, exchangeRateAtPayment: 1 })), // можно доработать
      });
      toast.success("Оплата успешно добавлена");
      onAdded && onAdded();
      onClose();
    } catch (e) {
      toast.error(e.response?.data?.message || e.message || "Ошибка оплаты");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="mb-2">Оплата по договоренности</DialogTitle>
        </DialogHeader>
        {/* {error && <Alert variant="destructive"><AlertTitle>Ошибка</AlertTitle><AlertDescription>{error}</AlertDescription></Alert>} */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select value={selectedAgreementId} onValueChange={setSelectedAgreementId} required>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Выберите договоренность" />
            </SelectTrigger>
            <SelectContent>
              {agreements.map(ag => (
                <SelectItem key={ag._id} value={ag._id}>
                  {ag.agreementNumber} — {ag.agreementDate ? format(new Date(ag.agreementDate), 'dd.MM.yyyy') : ''}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {summary && (
            <div className="rounded border rounded-md p-2 text-xs space-y-1">
              <div className="flex justify-between border-b border-border pb-1">Сумма продуктов: <b>{summary.totalAmount} TJS</b></div>
              <div className="flex justify-between border-b border-border pb-1">Оплачено: <b>{summary.paid} TJS</b></div>
              <div className="flex justify-between">Долг: <b className={parseFloat(summary.remainingDebt) > 0 ? 'text-red-600' : 'text-green-600'}>{summary.remainingDebt} TJS</b></div>
            </div>
          )}
          <Input type="number" step="0.01" min="0" placeholder="Сумма оплаты (TJS)" value={amount} onChange={e => setAmount(e.target.value)} required />
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={paymentDate ? "outline" : "secondary"}
                  className={"w-full justify-start text-left font-normal" + (paymentDate ? "" : " text-muted-foreground")}
                  type="button"
                >
                  {paymentDate ? format(paymentDate, "dd.MM.yyyy") : "Выберите дату"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={paymentDate}
                  onSelect={setPaymentDate}
                  initialFocus
                />
              </PopoverContent>
            </Popover>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>Отмена</Button>
            <Button type="submit" disabled={loading || !selectedAgreementId || !amount}>Оплатить</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
} 