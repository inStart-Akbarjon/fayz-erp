import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Tabs,
  TabsContent,
} from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import moment from "moment";
import { useParams } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Layout } from "@/layout/Layout";
import axios from "@/api/axiosInstance";
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { ArrowUpDown, Boxes, MoreHorizontal, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  IconCircleCheckFilled,
  IconCircleX,
  IconBox,
  IconArrowRight,
  IconFolder,
  IconArrowLeft,
  IconLock,
  IconFileReport,
  IconTrendingUp,
  IconPlus,
  IconRefresh,
  IconCoin,
  IconFilePlus,
  IconFilter2,
  IconFilter2Dollar,
  IconTrash,
  IconUser,
  IconCubePlus,
  IconDentalBroken,
  IconBolt,
  IconCancel,
  IconMoodSad,
  IconMoneybag,
} from "@tabler/icons-react"
import AddAgreementModal from "./AddAgreementModal";
import AgreementPaymentModal from "./AgreementPaymentModal";
import { toast } from "sonner";
import SupplierReport from "./SupplierReport";

function formatDate(date) {
  if (!date) return "-";
  const formatted = moment(date).isValid()
    ? moment(date).format("DD-MM-YYYY")
    : "-";
  return formatted;
}

// Функция для суммирования по валютам
function sumByCurrency(agreements, key) {
  const result = {};
  agreements.forEach(ag => {
    const obj = ag[key] || {};
    Object.entries(obj).forEach(([currency, amount]) => {
      result[currency] = (result[currency] || 0) + Number(amount);
    });
  });
  return result;
}

export default function SupplierAgreementsPage({ supplierId: propSupplierId }) {
  const params = useParams();
  const supplierId = propSupplierId || params.supplierId;
  const [agreements, setAgreements] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [supplierName, setSupplierName] = useState("");
  const [sorting, setSorting] = useState([]);
  const navigate = useNavigate();
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  const fetchAgreements = () => {
    setLoading(true);
    setError(null);
    axios.get(`/api/agreements?supplierId=${supplierId}`)
      .then(res => {
        setAgreements(res.data);
        toast.success("Договорённости успешно загружены");
      })
      .catch(e => {
        toast.error(e.response?.data?.message || e.message || "Ошибка загрузки");
        setAgreements([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!supplierId) return;
    fetchAgreements();
    // Получить имя поставщика (опционально)
    axios.get(`/api/suppliers`)
      .then(res => {
        const list = res.data;
        const found = Array.isArray(list) ? list.find(s => s._id === supplierId) : null;
        setSupplierName(found?.name || "");
      });
  }, [supplierId]);

  const openProducts = (agreement) => {
    navigate(`/agreements/${agreement._id}/products`);
  };

  const openSupplierReport = () => setReportOpen(true);

  const totalAmountByCurrency = useMemo(() => sumByCurrency(agreements, "totalAmountByCurrency"), [agreements]);
  const paidAmountByCurrency = useMemo(() => sumByCurrency(agreements, "paidAmountByCurrency"), [agreements]);
  const remainingDebtByCurrency = useMemo(() => sumByCurrency(agreements, "remainingDebtByCurrency"), [agreements]);

  const columns = useMemo(() => [
    {
      accessorKey: "agreementNumber",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Номер
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="flex items-center gap-2 ml-3">
          <IconFolder className="w-4 h-4 mr-2 fill-primary rounded-full bg-primary/16 w-6 h-6 p-1" />
          {row.getValue("agreementNumber") || "-"}
        </div>
      ),
    },
    // {
    //   accessorKey: "exchangeRate",
    //   header: "Курс",
    //   cell: ({ row }) => row.getValue("exchangeRate") || "-",
    // },
    {
      accessorKey: "totalAmount",
      header: "Сумма",
      cell: ({ row }) => {
        // First check for new format with currency-specific breakdowns
        if (row.original.totalAmountByCurrency) {
          return (
            <div className="flex flex-col gap-1">
              {Object.entries(row.original.totalAmountByCurrency).map(([currency, amount]) => (
                <div key={currency} className="whitespace-nowrap">
                  <span className="font-medium">{currency}</span>:{' '}
                  <span>
                    {new Intl.NumberFormat('ru-RU', {
                      style: 'currency',
                      currency: currency,
                      minimumFractionDigits: 2
                    }).format(amount)}
                  </span>
                </div>
              ))}
            </div>
          );
        }

        // Fall back to legacy format
        const val = row.original.totalAmount;
        if (!val) return "-";
        if (typeof val === "object" && val !== null) {
          return (
            <div className="flex flex-col gap-1">
              {Object.entries(val).map(([cur, v]) => (
                <div key={cur} className="whitespace-nowrap">
                  <span className="font-medium">{cur}</span>:{' '}
                  <span>
                    {new Intl.NumberFormat('ru-RU', {
                      style: 'currency',
                      currency: cur,
                      minimumFractionDigits: 2
                    }).format(v)}
                  </span>
                </div>
              ))}
            </div>
          );
        }
        return <span>{val}</span>;
      }
    },
    {
      accessorKey: "paidAmount",
      header: "Оплачено",
      cell: ({ row }) => {
        // First check for new format with currency-specific breakdowns
        if (row.original.paidAmountByCurrency) {
          return (
            <div className="flex flex-col gap-1">
              {Object.entries(row.original.paidAmountByCurrency).map(([currency, amount]) => (
                <div key={currency} className="whitespace-nowrap">
                  <span className="font-medium">{currency}</span>:{' '}
                  <span>
                    {new Intl.NumberFormat('ru-RU', {
                      style: 'currency',
                      currency: currency,
                      minimumFractionDigits: 2
                    }).format(amount)}
                  </span>
                </div>
              ))}
            </div>
          );
        }

        // Fall back to legacy format
        const val = row.original.paidAmount;
        if (!val) return "-";
        if (typeof val === "object" && val !== null) {
          return (
            <div className="flex flex-col gap-1">
              {Object.entries(val).map(([cur, v]) => (
                <div key={cur} className="whitespace-nowrap">
                  <span className="font-medium">{cur}</span>:{' '}
                  <span>
                    {new Intl.NumberFormat('ru-RU', {
                      style: 'currency',
                      currency: cur,
                      minimumFractionDigits: 2
                    }).format(v)}
                  </span>
                </div>
              ))}
            </div>
          );
        }
        return <span>{val}</span>;
      }
    },
    {
      accessorKey: "remainingDebt",
      header: "Долг",
      cell: ({ row }) => {
        // First check for new format with currency-specific breakdowns
        if (row.original.remainingDebtByCurrency) {
          return (
            <div className="flex flex-col gap-1">
              {Object.entries(row.original.remainingDebtByCurrency).map(([currency, amount]) => (
                <div key={currency} className="whitespace-nowrap">
                  <span className="font-medium">{currency}</span>:{' '}
                  <span className="text-red-600">
                    {new Intl.NumberFormat('ru-RU', {
                      style: 'currency',
                      currency: currency,
                      minimumFractionDigits: 2
                    }).format(amount)}
                  </span>
                </div>
              ))}
            </div>
          );
        }

        // Fall back to legacy format
        const val = row.original.remainingDebt;
        if (!val) return "-";
        if (typeof val === "object" && val !== null) {
          return (
            <div className="flex flex-col gap-1">
              {Object.entries(val).map(([cur, v]) => (
                <div key={cur} className="whitespace-nowrap">
                  <span className="font-medium">{cur}</span>:{' '}
                  <span className="text-red-600">
                    {new Intl.NumberFormat('ru-RU', {
                      style: 'currency',
                      currency: cur,
                      minimumFractionDigits: 2
                    }).format(v)}
                  </span>
                </div>
              ))}
            </div>
          );
        }
        return <span>{val}</span>;
      }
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
             Не активно
           </Badge>
        )}
        </div>
      ),
    },
    {
      accessorKey: "agreementDate",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Дата
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => formatDate(row.getValue("agreementDate")),
    },
    {
      id: "products",
      header: "Продукты",
      cell: ({ row }) => (
        <Button variant="outline" className="hover:bg-transparent hover:text-primary cursor-pointer" onClick={() => openProducts(row.original)}>
          <IconBox className="h-4 w-4" /> 
          <IconArrowRight className="h-4 w-4 ml-2" />
        </Button>
      ),
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="h-8 w-8 p-0">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={openSupplierReport}>
              <IconFileReport className="mr-2 h-4 w-4" /> Отчет по поставщику
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onEdit(row.original)}>
              <IconTrendingUp className="mr-2 h-4 w-4" /> Отчет по договору
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onEdit(row.original)}>
              <Edit className="mr-2 h-4 w-4" /> Изменить
            </DropdownMenuItem>
            <DropdownMenuItem  onClick={() => onBlock(row.original)}>
              <IconLock className="mr-2 h-4 w-4 text-yellow-500" /> Блокировать
            </DropdownMenuItem>
            <DropdownMenuItem  onClick={() => onDelete(row.original)}>
              <IconTrash className="mr-2 h-4 w-4 text-red-500" /> Удалить
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ], [navigate]);

  const table = useReactTable({
    data: agreements,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    state: { sorting },
    onSortingChange: setSorting,
  });

  const onBlock = (agreement) => {
    console.log(agreement);
  };

  const onEdit = (agreement) => {
    console.log(agreement);
  };

  const onDelete = (agreement) => {
    console.log(agreement);
  };

  const onRefresh = () => {
    fetchAgreements();
  };

  return (
    <Layout title={`Поставки: ${supplierName}`}> 
      <div className="p-4">
        <Card>
            <div className="flex items-center justify-between ml-4 gap-2">
              <Button
                variant="outline"
                className="w-fit"
                onClick={() => {
                  if (typeof window !== "undefined") {
                    window.location.href = "/suppliers";
                  }
                }}
              >
                <IconArrowLeft className="fill-primary" />
                Назад
              </Button>
              <div className="flex gap-3 px-5">
                <Button variant="outline" className="cursor-pointer" onClick={onRefresh}>
                  <IconRefresh className="h-4 w-4" />
                </Button>
                <Button variant="outline" className="cursor-pointer">
                  <IconFilter2 className="h-4 w-4" />
                </Button>
                <Button variant="default" className="cursor-pointer" onClick={() => setAddModalOpen(true)}>
                  <IconFilePlus className="h-4 w-4" />
                </Button>
                <Button variant="outline" onClick={() => setPaymentModalOpen(true)}>
                  <IconCoin className="h-4 w-4" />
                  Оплатить
                </Button>
              </div>
            </div>
          <CardContent>
            <Tabs defaultValue="agreements" className="w-full">
              <TabsContent value="agreements">
                {/* Итоги по всем договорам */}
                <div className=" mb-6 rounded-xl overflow-hidden border dark:border-border/60 bg-card shadow-sm">
                  <div className="p-5 bg-gradient-to-r from-primary/5 via-primary/10 to-transparent border-b dark:border-border/50">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="bg-primary/15 rounded-full p-2.5 dark:bg-primary/10">
                          <IconUser className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold tracking-tight">{"Поставки: " + supplierName}</h3>
                          <div className="text-sm text-muted-foreground flex items-center gap-2">
                            <span className="inline-flex items-center gap-1">
                              <span>Дата:</span>
                              {new Date().toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                            </span>
                          </div>
                        </div>
                      </div>
                      <Badge variant={'outline'} className="px-3 py-1.5 rounded-lg self-start sm:self-auto">
                        <span className={`mr-1.5 w-2 h-2 rounded-full inline-block bg-green-500`}></span>
                        Активен
                      </Badge>
                    </div>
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
                              {Object.entries(totalAmountByCurrency).map(([currency, amount]) => (
                                <div key={`total-${currency}`} className="flex items-center gap-1.5">
                                  <Badge variant="secondary" className="h-6 px-2 font-normal text-xs">
                                    {currency}
                                  </Badge>
                                  <span>{new Intl.NumberFormat('ru-RU', { style: 'currency', currency, minimumFractionDigits: 2 }).format(amount)}</span>
                                </div>
                              ))}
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
                              {Object.entries(paidAmountByCurrency).map(([currency, amount]) => (
                                <div key={`paid-${currency}`} className="flex items-center gap-1.5">
                                  <Badge variant="secondary" className="h-6 px-2 font-normal text-xs">
                                    {currency}
                                  </Badge>
                                  <span className="text-green-600">{new Intl.NumberFormat('ru-RU', { style: 'currency', currency, minimumFractionDigits: 2 }).format(amount)}</span>
                                </div>
                              ))}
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
                              {Object.entries(remainingDebtByCurrency).map(([currency, amount]) => (
                                <div key={`debt-${currency}`} className="flex items-center gap-1.5">
                                  <Badge variant="secondary" className="h-6 px-2 font-normal text-xs">
                                    {currency}
                                  </Badge>
                                  <span className={parseFloat(amount) > 0 ? 'text-red-600' : 'text-green-600'}>
                                    {new Intl.NumberFormat('ru-RU', { style: 'currency', currency, minimumFractionDigits: 2 }).format(amount)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="rounded-md border mt-2">
                  <Table>
                    <TableHeader>
                      {table.getHeaderGroups().map((headerGroup) => (
                        <TableRow key={headerGroup.id}>
                          {headerGroup.headers.map((header) => (
                            <TableHead key={header.id}>
                              {header.isPlaceholder
                                ? null
                                : flexRender(header.column.columnDef.header, header.getContext())}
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
                          <TableCell colSpan={columns.length} className="text-center">Нет договоренностей</TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </TabsContent>
              {/* <TabsContent value="payments">Платежи поставщика (скоро)</TabsContent> */}
            </Tabs>
          </CardContent>
        </Card>
        <AddAgreementModal
          open={addModalOpen}
          onClose={() => setAddModalOpen(false)}
          supplierId={supplierId}
          onAdded={fetchAgreements}
        />
        <AgreementPaymentModal
          open={paymentModalOpen}
          onClose={() => setPaymentModalOpen(false)}
          supplierId={supplierId}
          onAdded={fetchAgreements}
        />
      </div>
    </Layout>
  );
} 