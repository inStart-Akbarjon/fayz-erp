import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { toast } from "sonner";
import axios from "@/api/axiosInstance";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";

export default function ClientAgreementForm({ open, onClose, onAdded, clientId, initialData }) {
  const [agreementNumber, setAgreementNumber] = useState("");
  const [agreementDate, setAgreementDate] = useState("");
  const [status, setStatus] = useState("active");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    if (open && initialData) {
      setAgreementNumber(initialData.agreementNumber || "");
      setAgreementDate(initialData.agreementDate ? new Date(initialData.agreementDate) : "");
      setStatus(initialData.status || "active");
      setNote(initialData.note || "");
    } else if (open) {
      setAgreementNumber("");
      setAgreementDate("");
      setStatus("active");
      setNote("");
    }
  }, [open, initialData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (initialData && initialData._id) {
        await axios.put(`/api/client-agreements/${initialData._id}`, {
          clientId,
          agreementNumber,
          agreementDate,
          status,
          note
        });
      } else {
        await axios.post("/api/client-agreements", {
          clientId,
          agreementNumber,
          agreementDate,
          status,
          note
        });
      }
      setAgreementNumber("");
      setAgreementDate("");
      setStatus("active");
      setNote("");
      onAdded && onAdded();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || (initialData ? "Ошибка изменения договорённости" : "Ошибка добавления договорённости"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{initialData ? "Изменить договорённость" : "Добавить договорённость"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input placeholder="Номер договорённости" value={agreementNumber} onChange={e => setAgreementNumber(e.target.value)} required />
          <Input placeholder="Заметка" value={note} onChange={e => setNote(e.target.value)} />
          <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={agreementDate ? "outline" : "secondary"}
                  className={"w-full justify-start text-left font-normal" + (agreementDate ? "" : " text-muted-foreground")}
                  type="button"
                >
                  {agreementDate ? format(agreementDate, "dd.MM.yyyy") : "Выберите дату"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={agreementDate}
                  onSelect={setAgreementDate}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Статус" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Активен</SelectItem>
              <SelectItem value="closed">Закрыт</SelectItem>
            </SelectContent>
          </Select>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>Отмена</Button>
            <Button type="submit" disabled={loading}>{initialData ? "Сохранить" : "Добавить"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
} 