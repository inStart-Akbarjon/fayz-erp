import React, { useEffect, useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import axios from "@/api/axiosInstance";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { ArrowUpDown, CreditCard, Plus, MoreHorizontal, Edit } from "lucide-react";
import { format } from "date-fns";
import { flexRender, getCoreRowModel, getSortedRowModel, useReactTable } from "@tanstack/react-table";
import { Layout } from "@/layout/Layout";
import AddProductToClientAgreementModal from "./AddProductToClientAgreementModal";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { IconLock, IconTrash } from "@tabler/icons-react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";

function ConfirmDialog({ open, title, description, onConfirm, onCancel, confirmText = "Подтвердить", cancelText = "Отмена" }) {
  return (
    <AlertDialog open={open} onOpenChange={v => { if (!v) onCancel(); }}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{cancelText}</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>{confirmText}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default function ClientAgreementProducts() {
  const { clientId, agreementId } = useParams();
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [sorting, setSorting] = useState([]);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editSale, setEditSale] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, action: null, sale: null });

  const fetchSales = () => {
    setLoading(true);
    setError(null);
    axios.get(`/api/sales?clientAgreementId=${agreementId}`)
      .then(res => setSales(res.data))
      .catch(e => setError(e.response?.data?.message || e.message || "Ошибка загрузки"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!agreementId) return;
    fetchSales();
  }, [agreementId]);

  const handleAdded = () => {
    fetchSales();
    setAddModalOpen(false);
    toast.success("Продукт успешно добавлен в договоренность");
  };

  const handleEdit = (sale) => {
    setEditSale(sale);
    setEditModalOpen(true);
  };
  const handleDelete = (sale) => {
    setConfirm({ open: true, action: "delete", sale });
  };
  const handleBlock = (sale) => {
    if (sale.status === "blocked") {
      setConfirm({ open: true, action: "activate", sale });
    } else {
      setConfirm({ open: true, action: "block", sale });
    }
  };
  const doConfirm = async () => {
    const { action, sale } = confirm;
    if (!sale) return;
    try {
      if (action === "delete") {
        await axios.delete(`/api/sales/${sale._id}`);
        toast.success("Продажа удалена");
      } else if (action === "block") {
        await axios.put(`/api/sales/${sale._id}`, { status: "blocked" });
        toast.success("Продажа заблокирована");
      } else if (action === "activate") {
        await axios.put(`/api/sales/${sale._id}`, { status: "active" });
        toast.success("Продажа активирована");
      }
      fetchSales();
    } catch (e) {
      toast.error(e.response?.data?.message || e.message || "Ошибка");
    } finally {
      setConfirm({ open: false, action: null, sale: null });
    }
  };

  const columns = useMemo(() => [
    {
      accessorKey: "category",
      header: "Категория",
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: row.original.productStockId?.category?.color }} />
            {row.original.category || "-"}
          </div>
        );
      },
    },
    {
      accessorKey: "productUniqueKey",
      header: "Продукт",
      cell: ({ row }) =>{
        return (
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: row.original.productStockId?.category?.color }} />
            {row.original.productUniqueKey || "-"}
          </div>
        );
      },
    },
    {
      accessorKey: "quantity",
      header: "Кол-во",
      cell: ({ row }) => (
        <span>{row.original.quantity} {row.original.unit}</span>
      ),
    },
    {
      accessorKey: "tileQuantity",
      header: "Кол-во в кв",
      cell: ({ row }) => (
        <span>{row.original.tileQuantity || 0} кв</span>
      ),
    },
    {
      accessorKey: "salePriceTJS",
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>Цена (TJS)<ArrowUpDown className="ml-2 h-4 w-4" /></Button>
      ),
      cell: ({ row }) => {
        return (
          <div className="flex items-center px-5">
            <span>{row.original.salePriceTJS}</span>
          </div>
        );
      },
    },
    {
      id: "sum",
      header: "Сумма (TJS)",
      cell: ({ row }) => (row.original.salePriceTJS * row.original.quantity).toFixed(2),
    },
    {
      accessorKey: "saleExchangeRate",
      header: "Курс",
      cell: ({ row }) => row.original.saleExchangeRate,
    },
    {
      accessorKey: "createdAt",
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>Дата<ArrowUpDown className="ml-2 h-4 w-4" /></Button>
      ),
      cell: ({ row }) => row.original.createdAt ? format(new Date(row.original.createdAt), 'dd.MM.yyyy') : '-',
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="h-8 w-8 p-0 cursor-pointer">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => handleEdit(row.original)}>
              <Edit className="mr-2 h-4 w-4" /> Изменить
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleDelete(row.original)}>
              <IconTrash className="mr-2 h-4 w-4 text-red-500" /> Удалить
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ], []);

  const table = useReactTable({
    data: sales,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    state: { sorting },
    onSortingChange: setSorting,
  });

  return (
    <Layout title="Продукты по договоренности">
      <div className="p-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Продукты по договоренности</CardTitle>
            <Button variant="default" onClick={() => setAddModalOpen(true)}>
              <Plus className="w-4 h-4 mr-1" /> Добавить продукт
            </Button>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border mt-2">
              <Table>
                <TableHeader>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow key={headerGroup.id}>
                      {headerGroup.headers.map((header) => (
                        <TableHead key={header.id}>
                          {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                        </TableHead>
                      ))}
                    </TableRow>
                  ))}
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow><TableCell colSpan={columns.length}><Skeleton className="h-8 w-full rounded" /></TableCell></TableRow>
                  ) : error ? (
                    <TableRow><TableCell colSpan={columns.length}><Alert variant="destructive"><AlertTitle>Ошибка</AlertTitle><AlertDescription>{error}</AlertDescription></Alert></TableCell></TableRow>
                  ) : table.getRowModel().rows?.length ? (
                    table.getRowModel().rows.map((row) => (
                      <TableRow key={row.id}>
                        {row.getVisibleCells().map((cell) => (
                          <TableCell key={cell.id}>
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={columns.length + 1} className="text-center">Нет продуктов</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
        <AddProductToClientAgreementModal
          open={addModalOpen}
          onClose={() => setAddModalOpen(false)}
          agreementId={agreementId}
          clientId={clientId}
          onAdded={handleAdded}
        />
        {editSale && (
          <AddProductToClientAgreementModal
            open={editModalOpen}
            onClose={() => { setEditModalOpen(false); setEditSale(null); }}
            agreementId={agreementId}
            clientId={clientId}
            onAdded={fetchSales}
            initialData={editSale}
          />
        )}
        <ConfirmDialog
          open={confirm.open}
          title={confirm.action === "delete" ? "Удалить продажу?" : confirm.action === "activate" ? "Активировать продажу?" : "Заблокировать продажу?"}
          description={confirm.action === "delete" ? "Вы уверены, что хотите удалить эту продажу? Это действие необратимо." : confirm.action === "activate" ? "Вы уверены, что хотите активировать эту продажу?" : "Вы уверены, что хотите заблокировать эту продажу?"}
          onConfirm={doConfirm}
          onCancel={() => setConfirm({ open: false, action: null, sale: null })}
          confirmText={confirm.action === "delete" ? "Удалить" : confirm.action === "activate" ? "Активировать" : "Блокировать"}
        />
      </div>
    </Layout>
  );
} 