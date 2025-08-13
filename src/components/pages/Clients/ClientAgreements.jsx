import React, { useEffect, useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "@/api/axiosInstance";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { ArrowRight, Plus, ArrowUpDown, CreditCard, MoreHorizontal, Edit } from "lucide-react";
import { format } from "date-fns";
import ClientAgreementForm from "./ClientAgreementForm";
import { Layout } from "@/layout/Layout";
import { flexRender, getCoreRowModel, getSortedRowModel, useReactTable } from "@tanstack/react-table";
import ClientAgreementPaymentModal from "./ClientAgreementPaymentModal";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  IconFolder,
  IconLock,
  IconTrendingUp,
  IconTrash,
  IconBrandProducthunt,
  IconStethoscope,
  IconPills,
  IconPackage,
  IconBox,
  IconCircleCheckFilled,
  IconCircleX,
  IconFilePlus,
  IconLockOpen,
} from "@tabler/icons-react"
import { toast } from "react-toastify";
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

export default function ClientAgreements() {
  const { clientId } = useParams();
  const [agreements, setAgreements] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [sorting, setSorting] = useState([]);
  const [payModalOpen, setPayModalOpen] = useState(false);
  const navigate = useNavigate();
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editAgreement, setEditAgreement] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, action: null, agreement: null });

  useEffect(() => {
    if (!clientId) return;
    fetchAgreements();
    // eslint-disable-next-line
  }, [clientId]);

  const fetchAgreements = () => {
    setLoading(true);
    setError(null);
    axios.get(`/api/client-agreements?clientId=${clientId}`)
      .then(res => setAgreements(res.data))
      .catch(e => setError(e.response?.data?.message || e.message || "Ошибка загрузки"))
      .finally(() => setLoading(false));
  };

  const handleAdded = () => {
    fetchAgreements();
    setAddModalOpen(false);
  };

  const handleEdit = (agreement) => {
    setEditAgreement(agreement);
    setEditModalOpen(true);
  };
  const handleDelete = (agreement) => {
    setConfirm({ open: true, action: "delete", agreement });
  };
  const handleBlock = (agreement) => {
    if (agreement.status === "closed") {
      setConfirm({ open: true, action: "activate", agreement });
    } else {
      setConfirm({ open: true, action: "block", agreement });
    }
  };
  const doConfirm = async () => {
    const { action, agreement } = confirm;
    if (!agreement) return;
    try {
      if (action === "delete") {
        await axios.delete(`/api/client-agreements/${agreement._id}`);
        toast.success("Договорённость удалена");
      } else if (action === "block") {
        await axios.put(`/api/client-agreements/${agreement._id}`, { status: "closed" });
        toast.success("Договорённость заблокирована");
      } else if (action === "activate") {
        await axios.put(`/api/client-agreements/${agreement._id}`, { status: "active" });
        toast.success("Договорённость активирована");
      }
      fetchAgreements();
    } catch (e) {
      toast.error(e.response?.data?.message || e.message || "Ошибка");
    } finally {
      setConfirm({ open: false, action: null, agreement: null });
    }
  };

  const columns = useMemo(() => [
    {
      accessorKey: "agreementNumber",
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>Номер<ArrowUpDown className="ml-2 h-4 w-4" /></Button>
      ),
      cell: ({ row }) => (
        <div className="flex items-center gap-2 ml-2"><IconFolder className="w-4 h-4 mr-2 fill-primary rounded-full bg-primary/16 w-6 h-6 p-1" />{row.getValue("agreementNumber") || '-'}</div>
      ),
    },
    {
      accessorKey: "agreementDate",
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>Дата<ArrowUpDown className="ml-2 h-4 w-4" /></Button>
      ),
      cell: ({ row }) => row.getValue("agreementDate") ? format(new Date(row.getValue("agreementDate")), 'dd.MM.yyyy') : '-',
    },
    {
      accessorKey: "status",
      header: "Статус",
      cell: ({ row }) => (
        <div>
          {row.original.status === "active" ? (
            <Badge variant="outline" className="text-muted-foreground px-1.5">
             <IconCircleCheckFilled className="w-4 h-4 mr-2 text-green-500 dark:text-green-400" />
              Активно
           </Badge>
          ) : (
            <Badge variant="outline" className="text-muted-foreground px-1.5">
             <IconCircleX className="w-4 h-4 mr-2 text-red-500 dark:text-red-400" />
             Не активен
           </Badge>
        )}
        </div>
      ),
    },
    {
      id: "products",
      header: "Продукты",
      cell: ({ row }) => (
        <Button variant="outline" className="p-0 cursor-pointer" size="sm" onClick={() => navigate(`/clients/${clientId}/agreements/${row.original._id}/products`)}>
          Продукты <ArrowRight className="w-4 h-4 ml-1" />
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
            <DropdownMenuItem onClick={() => handleBlock(row.original)}>
              {row.original.status === "closed" ? <IconLockOpen className="mr-2 h-4 w-4 text-green-500" /> : <IconLock className="mr-2 h-4 w-4 text-yellow-500" />}
              {row.original.status === "closed" ? "Активировать" : "Блокировать"}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleDelete(row.original)}>
              <IconTrash className="mr-2 h-4 w-4 text-red-500" /> Удалить
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ], [navigate, clientId]);

  const table = useReactTable({
    data: agreements,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    state: { sorting },
    onSortingChange: setSorting,
  });

  return (
    <Layout title="Договорённости клиента">
      <div className="p-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Договорённости клиента</CardTitle>
            <div className="flex gap-2">
              <Button variant="default" className="cursor-pointer" onClick={() => setAddModalOpen(true)}>
                <IconFilePlus className="w-4 h-4"/> 
              </Button>
              <Button variant="outline" className="cursor-pointer" onClick={() => setPayModalOpen(true)}>
                <CreditCard className="w-4 h-4 mr-1" /> Оплатить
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
                      <TableCell colSpan={columns.length} className="text-center">Нет договорённостей</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
        <ClientAgreementForm open={addModalOpen} onClose={() => setAddModalOpen(false)} onAdded={handleAdded} clientId={clientId} />
        {editAgreement && (
          <ClientAgreementForm
            open={editModalOpen}
            onClose={() => { setEditModalOpen(false); setEditAgreement(null); }}
            onAdded={fetchAgreements}
            clientId={clientId}
            initialData={editAgreement}
          />
        )}
        <ClientAgreementPaymentModal
          open={payModalOpen}
          onClose={() => setPayModalOpen(false)}
          agreements={agreements}
          onAdded={handleAdded}
        />
        <ConfirmDialog
          open={confirm.open}
          title={confirm.action === "delete" ? "Удалить договорённость?" : confirm.action === "activate" ? "Активировать договорённость?" : "Заблокировать договорённость?"}
          description={confirm.action === "delete" ? "Вы уверены, что хотите удалить эту договорённость? Это действие необратимо." : confirm.action === "activate" ? "Вы уверены, что хотите активировать эту договорённость?" : "Вы уверены, что хотите заблокировать эту договорённость?"}
          onConfirm={doConfirm}
          onCancel={() => setConfirm({ open: false, action: null, agreement: null })}
          confirmText={confirm.action === "delete" ? "Удалить" : confirm.action === "activate" ? "Активировать" : "Блокировать"}
        />
      </div>
    </Layout>
  );
} 