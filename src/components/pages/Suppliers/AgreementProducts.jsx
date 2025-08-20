import React, { useEffect, useState, useMemo } from "react"
import axios from "@/api/axiosInstance"
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import { ArrowUpDown, MoreHorizontal, Edit } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { useParams } from "react-router-dom"
import { Layout } from "@/layout/Layout"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  IconCircleCheckFilled,
  IconCircleX,
  IconTrendingUp,
  IconLock,
  IconArrowRight,
  IconUsers,
  IconCubePlus,
  IconRefresh,
  IconFolder,
  IconFilter2,
  IconFilter2Dollar,
  IconTrash,
  IconMoneybag,
} from "@tabler/icons-react"
import "../../../index.css"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import AddProductToAgreementModal from "./AddProductToAgreementModal"
import { toast } from "sonner"
import { format } from "date-fns"

export default function AgreementProducts({ agreementId: propAgreementId }) {
  const params = useParams()
  const agreementId = propAgreementId || params.agreementId
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [sorting, setSorting] = useState([])
  const [addModalOpen, setAddModalOpen] = useState(false)
  const [exchangeRates, setExchangeRates] = useState([])

  useEffect(() => {
    const today = format(new Date(), "yyyy-MM-dd")
    axios
      .get(`/api/exchange-rates?date=${today}`)
      .then((res) => {
        console.log("res.data", res.data)
        if (!res.data) setExchangeRates([])
        else if (Array.isArray(res.data)) setExchangeRates(res.data)
        else setExchangeRates([res.data])
      })
      .catch(() => setExchangeRates([]))
  }, [])

  const fetchProducts = () => {
    setLoading(true)
    setError(null)
    axios
      .get(`/api/productStocks?agreementId=${agreementId}`)
      .then((res) => {
        setProducts(res.data)
        toast.success("Продукты успешно загружены")
      })
      .catch((e) => {
        toast.error(e.response?.data?.message || e.message || "Ошибка загрузки")
        setError(
          e.response?.data?.message || e.message || "Ошибка загрузки продуктов"
        )
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    if (!agreementId) return
    fetchProducts()
  }, [agreementId])

  const today = format(new Date(), "yyyy-MM-dd")

  const columns = useMemo(
    () => [
      {
        accessorKey: "category",
        header: ({ column }) => (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Категория
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        ),
        cell: ({ row }) => (
          <div className="flex items-center gap-2 ml-3">
            <div
              className="w-3 h-3 border-1 border-gray-300 rounded-full"
              style={{ backgroundColor: `var(${row.original.color})` }}
            />
            <span>{row.getValue("category")}</span>
          </div>
        ),
      },
      {
        accessorKey: "productUniqueKey",
        header: "Код",
        cell: ({ row }) =>
          (
            <div className="flex items-center gap-1">
              <span>{row.original.productUniqueKey}</span>
            </div>
          ) || "-",
      },
      {
        accessorKey: "quantity",
        header: "Кол-во",
        cell: ({ row }) =>
          (
            <div className="flex items-center gap-1">
              <span>{row.original.quantity}</span>
              <span>{row.original.unit}</span>
            </div>
          ) || "-",
      },
      {
        accessorKey: "price",
        header: "Цена",
        cell: ({ row }) =>
          (
            <div className="flex items-center gap-1">
              <span>{row.original.price}</span>
              <span>
                {row.original.currency === "USD"
                  ? "$"
                  : row.original.currency === "RUB"
                    ? "₽"
                    : "сом"}
              </span>
            </div>
          ) || "-",
      },
      {
        accessorKey: "sum",
        header: "Сумма",
        cell: ({ row }) =>
          (
            <div className="flex items-center gap-1">
              <span>
                {row.original.weight * (row.original.priceForTon / 1000)}
              </span>
              <span>
                {row.original.currency === "USD"
                  ? "$"
                  : row.original.currency === "RUB"
                    ? "₽"
                    : "сом"}
              </span>
            </div>
          ) || "-",
      },
      {
        accessorKey: "currency",
        header: "Валюта",
        cell: ({ row }) => row.getValue("currency") || "-",
      },
      {
        accessorKey: "remaining",
        header: "Остаток",
        cell: ({ row }) =>
          (
            <div className="flex items-center gap-1">
              <span>{row.original.remaining}</span>
              <span>{row.original.unit}</span>
            </div>
          ) || "-",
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
        accessorKey: "amountInTJS",
        header: "Сумма в TJS",
        cell: ({ row }) => {
          const { price, quantity, currency } = row.original
          const rateObj = exchangeRates.find((r) => r.date === today)
          const rate = rateObj ? rateObj[currency] : null
          console.log(
            "today:",
            today,
            "rateObj:",
            rateObj,
            "currency:",
            currency,
            "rate:",
            rate,
            "price:",
            price,
            "quantity:",
            quantity
          )
          if (!rate) return "-"
          return (Number(price) * Number(rate)).toFixed(2) + " с"
        },
      },
      {
        id: "clients",
        header: "Клиенты",
        cell: ({ row }) => (
          <Button
            variant="outline"
            className="hover:bg-transparent hover:text-primary cursor-pointer"
            onClick={() => openProducts(row.original)}
          >
            <IconUsers className="h-4 w-4" />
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
              <DropdownMenuItem onClick={() => onEdit(row.original)}>
                <IconTrendingUp className="mr-2 h-4 w-4" /> Отчет по продукту
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit(row.original)}>
                <Edit className="mr-2 h-4 w-4" /> Изменить
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onBlock(row.original)}>
                <IconLock className="mr-2 h-4 w-4 text-yellow-500" />{" "}
                Блокировать
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDelete(row.original)}>
                <IconTrash className="mr-2 h-4 w-4 text-red-500" /> Удалить
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      },
    ],
    [exchangeRates, today]
  )

  const table = useReactTable({
    data: products,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    state: { sorting },
    onSortingChange: setSorting,
  })

  const onRefresh = () => {
    fetchProducts()
  }

  // Fetch the agreement details to show currency totals
  const [agreement, setAgreement] = useState(null)

  useEffect(() => {
    if (agreementId) {
      axios
        .get(`/api/agreements/${agreementId}`)
        .then((res) => {
          setAgreement(res.data)
        })
        .catch((error) => {
          console.error("Error fetching agreement:", error)
        })
    }
  }, [agreementId])

  // Format currency values
  const formatCurrency = (amount, currency = "USD") => {
    return new Intl.NumberFormat("ru-RU", {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 2,
    }).format(amount)
  }

  return (
    <Layout title="Продукты по договоренности">
      <div className="p-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Продукты по договоренности</CardTitle>
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="cursor-pointer"
                onClick={onRefresh}
              >
                <IconRefresh className="h-4 w-4" />
              </Button>
              <Button variant="outline" className="cursor-pointer">
                <IconFilter2 className="h-4 w-4" />
              </Button>
              <Button variant="outline" className="cursor-pointer">
                <IconFilter2Dollar className="h-4 w-4" />
              </Button>
              <Button variant="default" onClick={() => setAddModalOpen(true)}>
                <IconCubePlus className="w-4 h-4" /> Добавить
              </Button>
            </div>
          </CardHeader>

          {/* Agreement summary with currency totals */}
          {agreement && (
            <div className="mx-6 mb-6 rounded-xl overflow-hidden border dark:border-border/60 bg-card shadow-sm">
              {/* Agreement header with number and date */}
              <div className="p-5 bg-gradient-to-r from-primary/5 via-primary/10 to-transparent border-b dark:border-border/50">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="bg-primary/15 rounded-full p-2.5 dark:bg-primary/10">
                      <IconFolder className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold tracking-tight">
                        {agreement.agreementNumber || "Договор"}
                      </h3>
                      <div className="text-sm text-muted-foreground flex items-center gap-2">
                        <span className="inline-flex items-center gap-1">
                          <span>Дата:</span>
                          {new Date(agreement.agreementDate).toLocaleDateString(
                            "ru-RU",
                            {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                            }
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                  <Badge
                    variant={
                      agreement.status === "active" ? "outline" : "secondary"
                    }
                    className="px-3 py-1.5 rounded-lg self-start sm:self-auto"
                  >
                    <span
                      className={`mr-1.5 w-2 h-2 rounded-full inline-block ${agreement.status === "active" ? "bg-green-500" : "bg-red-500"}`}
                    ></span>
                    {agreement.status === "active" ? "Активен" : "Не активен"}
                  </Badge>
                </div>
              </div>

              {/* Financial summary */}
              <div className="p-5 pt-4">
                <h4 className="text-sm font-medium text-muted-foreground mb-4">
                  Финансовая сводка
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {/* Total Amount Card */}
                  <div className="rounded-lg border dark:border-border/50 overflow-hidden bg-card transition-all">
                    <div className="p-4 flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <div className="bg-blue-500/15 dark:bg-blue-500/10 rounded-full p-1.5">
                            <IconMoneybag className="h-4 w-4 text-blue-500" />
                          </div>
                          <span className="text-sm font-medium">
                            Общая сумма
                          </span>
                        </div>
                        <div className="space-y-2 mt-3">
                          {agreement.totalAmountByCurrency &&
                            Object.entries(agreement.totalAmountByCurrency).map(
                              ([currency, amount]) => (
                                <div
                                  key={`total-${currency}`}
                                  className="flex items-center gap-1.5"
                                >
                                  <Badge
                                    variant="secondary"
                                    className="h-6 px-2 font-normal text-xs"
                                  >
                                    {currency}
                                  </Badge>
                                  <span className="font-medium">
                                    {formatCurrency(amount, currency)}
                                  </span>
                                </div>
                              )
                            )}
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
                          {agreement.paidAmountByCurrency &&
                            agreement.totalAmountByCurrency &&
                            Object.entries(agreement.paidAmountByCurrency).map(
                              ([currency, amount]) => {
                                const total =
                                  agreement.totalAmountByCurrency[currency] || 0
                                const percentage =
                                  total > 0
                                    ? Math.floor((amount / total) * 100)
                                    : 0
                                return (
                                  <div
                                    key={`paid-${currency}`}
                                    className="flex items-center gap-1.5"
                                  >
                                    <Badge
                                      variant="secondary"
                                      className="h-6 px-2 font-normal text-xs"
                                    >
                                      {currency}
                                    </Badge>
                                    <span className="font-medium text-green-600">
                                      {formatCurrency(amount, currency)}
                                    </span>
                                  </div>
                                )
                              }
                            )}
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
                          <span className="text-sm font-medium">
                            Остаток долга
                          </span>
                        </div>
                        <div className="space-y-2 mt-3">
                          {agreement.remainingDebtByCurrency &&
                            agreement.totalAmountByCurrency &&
                            Object.entries(
                              agreement.remainingDebtByCurrency
                            ).map(([currency, amount]) => {
                              return (
                                <div
                                  key={`debt-${currency}`}
                                  className="flex items-center gap-1.5"
                                >
                                  <Badge
                                    variant="secondary"
                                    className="h-6 px-2 font-normal text-xs"
                                  >
                                    {currency}
                                  </Badge>
                                  <span
                                    className={`font-medium ${parseFloat(amount) > 0 ? "text-red-600" : "text-green-600"}`}
                                  >
                                    {formatCurrency(amount, currency)}
                                  </span>
                                </div>
                              )
                            })}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          <CardContent>
            <div className="rounded-md border mt-2">
              <Table>
                <TableHeader>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow key={headerGroup.id}>
                      {headerGroup.headers.map((header) => (
                        <TableHead key={header.id}>
                          {header.isPlaceholder
                            ? null
                            : flexRender(
                                header.column.columnDef.header,
                                header.getContext()
                              )}
                        </TableHead>
                      ))}
                    </TableRow>
                  ))}
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={columns.length}>
                        <Skeleton className="h-8 w-full rounded" />
                      </TableCell>
                    </TableRow>
                  ) : error ? (
                    <TableRow>
                      <TableCell colSpan={columns.length}>
                        <Alert variant="destructive">
                          <AlertTitle>Ошибка</AlertTitle>
                          <AlertDescription>{error}</AlertDescription>
                        </Alert>
                      </TableCell>
                    </TableRow>
                  ) : table.getRowModel().rows?.length ? (
                    table.getRowModel().rows.map((row) => (
                      <TableRow key={row.id}>
                        {row.getVisibleCells().map((cell) => (
                          <TableCell key={cell.id}>
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext()
                            )}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={columns.length}
                        className="text-center"
                      >
                        Нет продуктов
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
        <AddProductToAgreementModal
          open={addModalOpen}
          onClose={() => setAddModalOpen(false)}
          agreementId={agreementId}
          onAdded={fetchProducts}
        />
      </div>
    </Layout>
  )
}
