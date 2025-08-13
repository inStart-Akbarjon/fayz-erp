import React, { useEffect, useState } from "react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import axios from "@/api/axiosInstance";
import { Layout } from "@/layout/Layout";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

export default function BonusRateTable() {
  const [bonusRates, setBonusRates] = useState([]) 
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState({ category: "", bonusPerUnit: "" })

  const fetchRates = async () => {
    const res = await axios.get("/api/bonus-rate");
    console.log("Ответ от /api/bonus-rate:", res.data);
    setBonusRates(res.data);
  };

  useEffect(() => {
    fetchRates()
  }, [])

  const handleSave = async () => {
    try {
      if (editId) {
        await axios.put(`/api/bonus-rate/${editId}`, form)
      } else {
        await axios.post("/api/bonus-rate", form)
      }
      setOpen(false)
      setForm({ category: "", bonusPerUnit: "" })
      setEditId(null)
      fetchRates()
    } catch (err) {
      console.error("Ошибка при сохранении:", err.response?.data?.message)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm("Удалить эту ставку бонуса?")) return
    await axios.delete(`/api/bonus-rate/${id}`)
    fetchRates()
  }

  const openEdit = (rate) => {
    setForm({ category: rate.category, bonusPerUnit: rate.bonusPerUnit })
    setEditId(rate._id)
    setOpen(true)
  }

  return (
    <Layout title="Договорённости клиента">
    <div className="space-y-4 px-10 py-10">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold">Ставки бонуса по категориям</h2>
        <Button onClick={() => { setOpen(true); setEditId(null); setForm({ category: "", bonusPerUnit: "" }) }}>
          Добавить
        </Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Категория</TableHead>
            <TableHead>Бонус за ед.</TableHead>
            <TableHead className="text-right">Действия</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
        {Array.isArray(bonusRates) && bonusRates.map(rate => (
          <TableRow key={rate._id}>
              <TableCell>{rate.category}</TableCell>
              <TableCell>{rate.bonusPerUnit}</TableCell>
              <TableCell className="text-right space-x-2">
                <Button size="sm" onClick={() => openEdit(rate)}>Редактировать</Button>
                <Button size="sm" variant="destructive" onClick={() => handleDelete(rate._id)}>Удалить</Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            {editId ? "Редактировать ставку" : "Добавить ставку бонуса"}
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label>Категория</Label>
              <Input
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                />
            </div>
            <div>
              <Label>Бонус за ед.</Label>
              <Input
                type="number"
                value={form.bonusPerUnit}
                onChange={(e) => setForm({ ...form, bonusPerUnit: e.target.value })}
                />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleSave}>Сохранить</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  </Layout>      
  )
}
