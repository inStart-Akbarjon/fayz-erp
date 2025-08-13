import React, { useEffect, useState, useMemo, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Plus, Users, ArrowRight, ArrowUpDown } from "lucide-react";
import ClientForm from "./ClientForm";
import { useNavigate } from "react-router-dom";
import axios from "@/api/axiosInstance";
import { toast } from "sonner";
import { flexRender, getCoreRowModel, getSortedRowModel, useReactTable } from "@tanstack/react-table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Layout } from "@/layout/Layout";
import { IconArrowRight, IconMoneybag, IconUser, IconUserPlus } from "@tabler/icons-react";
import { Truck } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal } from "lucide-react";
import { IconTrendingUp, IconLock, IconTrash } from "@tabler/icons-react";
import { Edit } from "lucide-react";
import { Input } from "@/components/ui/input";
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

const CLIENT_TYPE_LABELS = {
  regular: "Обычный",
  dealer: "Получающий бонус"
};

export default function ClientsPage() {
  const [clients, setClients] = useState([]);
  const [totalAmounts, setTotalAmounts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [filterType, setFilterType] = useState("");
  const [sorting, setSorting] = useState([]);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editClient, setEditClient] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, action: null, client: null });

  const fetchClients = useCallback(() => {
    setLoading(true);
    setError(null);
    axios.get("/api/clients")
      .then(res => {
        setClients(res.data.clients)
        setTotalAmounts(res.data.total)        
      }
      )
      .catch(e => setError(e.response?.data?.message || e.message || "Ошибка загрузки"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  const handleAdded = () => {
    fetchClients();
    toast.success("Клиент успешно добавлен");
  };

  const handleEdit = (client) => {
    setEditClient(client);
    setEditModalOpen(true);
  };
  const handleDelete = (client) => {
    setConfirm({ open: true, action: "delete", client });
  };
  const handleBlock = (client) => {
    if (client.status === "blocked") {
      setConfirm({ open: true, action: "activate", client });
    } else {
      setConfirm({ open: true, action: "block", client });
    }
  };
  const doConfirm = async () => {
    const { action, client } = confirm;
    if (!client) return;
    try {
      if (action === "delete") {
        await axios.delete(`/api/clients/${client._id}`);
        toast.success("Клиент удалён");
      } else if (action === "block") {
        await axios.put(`/api/clients/${client._id}`, { status: "blocked" });
        toast.success("Клиент заблокирован");
      } else if (action === "activate") {
        await axios.put(`/api/clients/${client._id}`, { status: "active" });
        toast.success("Клиент активирован");
      }
      fetchClients();
    } catch (e) {
      toast.error(e.response?.data?.message || e.message || "Ошибка");
    } finally {
      setConfirm({ open: false, action: null, client: null });
    }
  };

  const filteredClients = useMemo(() => {
    let result = clients;
    if (filterType) {
      result = result.filter(c => c.clientType === filterType);
    }
    if (search.trim()) {
      const s = search.trim().toLowerCase();
      result = result.filter(c =>
        (c.name && c.name.toLowerCase().includes(s)) ||
        (c.phone && c.phone.toLowerCase().includes(s))
      );
    }
    return result;
  }, [clients, filterType, search]);

  const columns = useMemo(() => [
    {
      accessorKey: "name",
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>Имя<ArrowUpDown className="ml-2 h-4 w-4" /></Button>
      ),
      cell: ({ row }) => (
        <div className="flex items-center gap-2 ml-3">
          <Avatar>
              <AvatarFallback>{row.original.name[0]}</AvatarFallback>
          </Avatar>
          <span>{row.getValue("name")}</span>
        </div>
      ),
    },
    {
      accessorKey: "phone",
      header: "Телефон",
      cell: ({ row }) => row.getValue("phone") || "-",
    },
    {
      accessorKey: "clientType",
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>Тип<ArrowUpDown className="ml-2 h-4 w-4" /></Button>
      ),
      cell: ({ row }) => (
        <Badge variant={row.original.clientType === "dealer" ? "secondary" : "outline"}>
          {CLIENT_TYPE_LABELS[row.original.clientType]}
        </Badge>
      ),
    },
    // {
    //   accessorKey: "totalSalesAmount",
    //   header: "Покупки (TJS)",
    //   cell: ({ row }) => row.original.totalSalesAmount?.toFixed(0) || "0.00",
    // },
    // {
    //   accessorKey: "totalPaymentsAmount",
    //   header: "Оплаты (TJS)",
    //   cell: ({ row }) => row.original.totalPaymentsAmount?.toFixed(0) || "0.00",
    // },
    {
      accessorKey: "totalDebt",
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>Долг (TJS)<ArrowUpDown className="h-4 w-4" /></Button>
      ),
      cell: ({ row }) => {
        const debt = row.original.totalDebt;
        return <span className={debt > 0 ? "text-red-600 font-semibold" : ""}>
          {debt?.toFixed(0) || "0.00"}
        </span>;
      }
    },
    {
      id: "agreements",
      header: "Поставки",
      cell: ({ row }) => (
        <Button variant="outline" className="cursor-pointer" size="sm" onClick={() => navigate(`/clients/${row.original._id}/agreements`)}>
          <Truck className="h-4 w-4" /><IconArrowRight className="h-4 w-4 ml-2" />
        </Button>
      ),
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
  ], [navigate]);

  const table = useReactTable({
    data: filteredClients,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    state: { sorting },
    onSortingChange: setSorting,
  });

  return (
    <Layout>
    <div className="p-4">
      {/* Итоги по всем договорам */}
                      <div className=" mb-6 rounded-xl overflow-hidden border dark:border-border/60 bg-card shadow-sm">
                        <div>

                    </div>
                        <div className="p-5 pt-4">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                            {/* Total Amount Card */}
                            <div className="rounded-lg border dark:border-border/50 overflow-hidden bg-card transition-all">
                              <div className="p-4 flex items-start justify-between">
                                <div>
                                  <div className="flex items-center gap-2 mb-1">
                                    <div className="bg-blue-500/15 dark:bg-blue-500/10 rounded-full p-1.5">
                                      <IconMoneybag className="h-4 w-4 text-blue-500" />
                                    </div>
                                    <span className="text-sm font-medium">Общая сумма</span>
                                  </div>
                                  <div className="space-y-2 mt-3">
                                      <div  className="flex items-center gap-1.5">
                                        <Badge variant="secondary" className="h-6 p-6 font-normal text-lg">
                                          {totalAmounts.totalSales} c.
                                        </Badge>
                                      </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                            {/* Paid Amount Card */}
                            <div className="rounded-lg border dark:border-border/50 overflow-hidden bg-card transition-all">
                              <div className="p-4 flex items-start justify-between">
                                <div>
                                  <div className="flex items-center gap-2 mb-1">
                                  <div className="bg-green-500/15 dark:bg-green-500/10 rounded-full p-1.5">
                                    <IconMoneybag className="h-4 w-4 text-green-500" />
                                  </div>
                                    <span className="text-sm font-medium">Оплачено</span>
                                  </div>
                                  <div className="space-y-2 mt-3">
                                      <div  className="flex items-center gap-1.5">
                                        <Badge variant="secondary" className="h-6 p-6 font-normal text-lg">
                                          {totalAmounts.totalPayments} с.
                                        </Badge>
                                      </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                            {/* Remaining Debt Card */}
                            <div className="rounded-lg border dark:border-border/50 overflow-hidden bg-card transition-all">
                              <div className="p-4 flex items-start justify-between">
                                <div>
                                  <div className="flex items-center gap-2 mb-1">
                                  <div className="bg-red-500/15 dark:bg-red-500/10 rounded-full p-1.5">
                                    <IconMoneybag className="h-4 w-4 text-red-500" />
                                  </div>
                                    <span className="text-sm font-medium">Остаток долга</span>
                                  </div>
                                  <div className="space-y-2 mt-3">
                                      <div  className="flex items-center gap-1.5">
                                        <Badge variant="secondary" className="h-6 p-6 font-normal text-lg">
                                          {totalAmounts.totalDebt} с.
                                        </Badge>
                                      </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Input
              placeholder="Поиск"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-64"
            />
          </CardTitle>
          <div className="flex gap-2">
            <Button variant={filterType === "" ? "default" : "outline"} onClick={() => setFilterType("")}>Все</Button>
            <Button variant={filterType === "regular" ? "default" : "outline"} onClick={() => setFilterType("regular")}>Обычные</Button>
            <Button variant={filterType === "dealer" ? "default" : "outline"} onClick={() => setFilterType("dealer")}>С бонусом</Button>
            <Button variant="outline" className="cursor-pointer" onClick={() => setAddModalOpen(true)}>
              <IconUserPlus className="w-4 h-4 mr-1" /> Добавить
            </Button>
          </div>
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
                    <TableCell colSpan={columns.length} className="text-center">Нет клиентов</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      <ClientForm open={addModalOpen} onClose={() => setAddModalOpen(false)} onAdded={handleAdded} />
      {editClient && (
        <ClientForm
          open={editModalOpen}
          onClose={() => { setEditModalOpen(false); setEditClient(null); }}
          onAdded={fetchClients}
          initialData={editClient}
        />
      )}
      <ConfirmDialog
        open={confirm.open}
        title={confirm.action === "delete" ? "Удалить клиента?" : confirm.action === "activate" ? "Активировать клиента?" : "Заблокировать клиента?"}
        description={confirm.action === "delete" ? "Вы уверены, что хотите удалить этого клиента? Это действие необратимо." : confirm.action === "activate" ? "Вы уверены, что хотите активировать этого клиента?" : "Вы уверены, что хотите заблокировать этого клиента?"}
        onConfirm={doConfirm}
        onCancel={() => setConfirm({ open: false, action: null, client: null })}
        confirmText={confirm.action === "delete" ? "Удалить" : confirm.action === "activate" ? "Активировать" : "Блокировать"}
      />
    </div>
    </Layout>
  );
} 