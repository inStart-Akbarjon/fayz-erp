import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import axios from "@/api/axiosInstance";
import { toast } from "sonner";

export default function ClientForm({ open, onClose, onAdded, initialData }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [clientType, setClientType] = useState("regular");
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    if (open && initialData) {
      setName(initialData.name || "");
      setPhone(initialData.phone || "");
      setClientType(initialData.clientType || "regular");
    } else if (open) {
      setName("");
      setPhone("");
      setClientType("regular");
    }
  }, [open, initialData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (initialData && initialData._id) {
        await axios.put(`/api/clients/${initialData._id}`, { name, phone, clientType });
      } else {
        await axios.post("/api/clients", { name, phone, clientType });
      }
      setName("");
      setPhone("");
      setClientType("regular");
      onAdded && onAdded();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || (initialData ? "Ошибка изменения клиента" : "Ошибка добавления клиента"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{initialData ? "Изменить клиента" : "Добавить клиента"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input placeholder="Имя клиента" value={name} onChange={e => setName(e.target.value)} required />
          <Input placeholder="Телефон" value={phone} onChange={e => setPhone(e.target.value)} />
          <Select value={clientType} onValueChange={setClientType}>
            <SelectTrigger>
              <SelectValue placeholder="Тип клиента" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="regular">Обычный</SelectItem>
              <SelectItem value="dealer">Получающий бонус</SelectItem>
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