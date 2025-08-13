import React, { useState, useEffect, useMemo } from 'react'
import { useParams } from 'react-router-dom'
import { Layout } from '@/layout/Layout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import axios from '@/api/axiosInstance'
import { Calendar } from "@/components/ui/calendar";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts" 
import { toast } from 'react-toastify'
import { Badge } from "@/components/ui/badge";
import { IconMoneybag } from "@tabler/icons-react";
import { format } from "date-fns";
import { Label } from "@/components/ui/label";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

// Суммирует значения по валютам для массива agreements
function sumByCurrency(agreements, key) {
  const result = {};
  if (!agreements || !Array.isArray(agreements)) return result;
  agreements.forEach(ag => {
    const obj = ag[key] || {};
    Object.entries(obj).forEach(([currency, amount]) => {
      result[currency] = (result[currency] || 0) + Number(amount);
    });
  });
  return result;
}

export default function SupplierReport() {
    const { supplierId } = useParams()
    const [supplierName, setSupplierName] = useState('')
    const [range, setRange] = useState({ from: null, to: null });
    const [summary, setSummary] = useState({ totalDebt: {}, totalPaid: {}, totalAmount: {} })
    const [payments, setPayments] = useState([])
    const [categories, setCategories] = useState([])
    const [loading, setLoading] = useState(true);
    const [agreements, setAgreements] = useState([]);
    const [error, setError] = useState(null);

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

    const totalAmountByCurrency = useMemo(() => sumByCurrency(agreements, "totalAmountByCurrency"), [agreements]);
    const paidAmountByCurrency = useMemo(() => sumByCurrency(agreements, "paidAmountByCurrency"), [agreements]);
    const remainingDebtByCurrency = useMemo(() => sumByCurrency(agreements, "remainingDebtByCurrency"), [agreements]);

    // Получить имя поставщика
    useEffect(() => {
      fetchAgreements();
        if (!supplierId) return
        axios.get(`/api/suppliers/${supplierId}`).then(res => setSupplierName(res.data?.name || ''))
    }, [supplierId])

    // Получить сводку по долгам/оплатам
    useEffect(() => {
        if (!supplierId) return
        axios.get(`/api/agreements/summary/${supplierId}`).then(res => {
            setSummary({
                totalAmount: res.data.totalAmount || {},
                totalPaid: res.data.paidAmount || {},
                totalDebt: res.data.remainingDebt || {},
            })
        })
    }, [supplierId])

    // Получить все договоры, оплаты и продажи
    useEffect(() => {
        if (!supplierId) return;
        setLoading(true);
        let agreements = [];
        let allPayments = [];
        let allSales = [];
        let allStocks = [];
        // 1. Получить все договоры поставщика
        axios.get(`/api/agreements?supplierId=${supplierId}`)
          .then(async res => {
            agreements = res.data || [];
            // 2. Получить оплаты по каждому договору
            const paymentsArr = await Promise.all(
              agreements.map(ag => axios.get(`/api/agreement-payments/agreement/${ag._id}`).then(r => r.data.map(p => ({...p, agreement: ag}))))
            );
            allPayments = paymentsArr.flat();
            // 3. Получить склады по каждому договору
            const stocksArr = await Promise.all(
              agreements.map(ag => axios.get(`/api/productStocks?agreementId=${ag._id}`).then(r => r.data))
            );
            allStocks = stocksArr.flat();
            // 4. Получить продажи по каждому складу
            const salesArr = await Promise.all(
              allStocks.map(stock => axios.get(`/api/sales?productStockId=${stock._id}${range.from ? `&from=${range.from.toISOString()}` : ''}${range.to ? `&to=${range.to.toISOString()}` : ''}`).then(r => r.data.map(sale => ({...sale, stock}))))
            );
            allSales = salesArr.flat();
            // 5. Агрегировать оплаты по периоду
            let filteredPayments = allPayments;
            if (range.from || range.to) {
              filteredPayments = allPayments.filter(p => {
                const date = new Date(p.paymentDate);
                if (range.from && date < new Date(range.from)) return false;
                if (range.to && date > new Date(range.to)) return false;
                return true;
              });
            }
            setPayments(filteredPayments);
            // 6. Агрегировать продажи по категориям
            const catMap = {};
            allSales.forEach(sale => {
              const cat = sale.stock.category || "-";
              if (!catMap[cat]) catMap[cat] = { category: cat, sold: 0, revenue: 0, unit: sale.unit};
              catMap[cat].sold += sale.quantity;
              catMap[cat].revenue += sale.revenueTJS;
              catMap[cat].unit = sale.unit;
            });
            setCategories(Object.values(catMap));
          })
          .finally(() => setLoading(false));
    }, [supplierId, range]);

    // Для сравнения с предыдущим периодом
    const [prevCategories, setPrevCategories] = useState([]);
    useEffect(() => {
      if (!supplierId || !range.from || !range.to) return;
      // Вычислить предыдущий период
      const fromPrev = new Date(range.from);
      const toPrev = new Date(range.to);
      const diff = toPrev.getTime() - fromPrev.getTime();
      const prevFrom = new Date(fromPrev.getTime() - diff - 24*60*60*1000); // минус 1 день
      const prevTo = new Date(fromPrev.getTime() - 24*60*60*1000);
      let agreements = [];
      let allStocks = [];
      let allSales = [];
      axios.get(`/api/agreements?supplierId=${supplierId}`)
        .then(async res => {
          agreements = res.data || [];
          const stocksArr = await Promise.all(
            agreements.map(ag => axios.get(`/api/productStocks?agreementId=${ag._id}`).then(r => r.data))
          );
          allStocks = stocksArr.flat();
          const salesArr = await Promise.all(
            allStocks.map(stock => axios.get(`/api/sales?productStockId=${stock._id}&from=${prevFrom.toISOString()}&to=${prevTo.toISOString()}`).then(r => r.data.map(sale => ({...sale, stock}))))
          );
          allSales = salesArr.flat();
          const catMap = {};
          allSales.forEach(sale => {
            const cat = sale.stock.category || "-";
            if (!catMap[cat]) catMap[cat] = { category: cat, sold: 0, revenue: 0};
            catMap[cat].sold += sale.quantity;
            catMap[cat].revenue += sale.salePriceTJS * sale.quantity;
          });
          setPrevCategories(Object.values(catMap));
        });
    }, [supplierId, range]);

    return (
        <Layout title={`Отчет по поставщику ${supplierName}`}>
            <div className="p-4 max-w-7xl">
                <div className="flex flex-col md:flex-row md:items-end gap-4">
                    <div className="flex px-5 flex-1 items-center max-w-[200px]">
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant={range ? "outline" : "secondary"}
                              className={"w-full justify-start text-left font-normal mt-2" + (range ? "" : " text-muted-foreground")}
                              type="button"
                            >
                              { "Выберите период"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0">
                           <Calendar mode="range" selected={range} onSelect={setRange} className="rounded-md border shadow-sm" />
                          </PopoverContent>
                        </Popover>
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
                {/* График продаж по категориям */}
                <div className='flex justify-between px-5 mt-5'>
                <div className="mb-8 px-5 py-5 rounded-lg border dark:border-border/50 overflow-hidden bg-card transition-all">
                  <h3 className="font-semibold mb-3 flex justify-center">График продаж по категориям</h3>
                  <ChartContainer
                    className="w-[500px] h-[300px]"
                    config={{
                      revenue: {
                        label: "Выручка",
                        color: "var(--chart-1)"
                      }
                    }}
                  >
                    <BarChart data={categories}>
                      <CartesianGrid vertical={false} />
                      <XAxis dataKey="category" />
                      {/* <YAxis /> */}
                      <ChartTooltip
                        content={
                          <ChartTooltipContent
                            nameKey="category"
                            valueFormatter={(val) => `${val.toLocaleString()} сом`}
                          />
                        }
                      />
                      <Bar dataKey="revenue" fill="var(--chart-1)" radius={5}/>
                    </BarChart>
                  </ChartContainer>
                </div>
                {/* Сравнение с предыдущим периодом */}
                <div className="mb-8 px-5 py-5 rounded-lg border dark:border-border/50 overflow-hidden bg-card transition-all">
                  <h3 className="font-semibold mb-3 flex justify-center">Сравнение с предыдущим периодом</h3>
                  <ChartContainer
                    className="w-[500px] h-[300px]"
                    config={{
                      current: { label: "Текущий период", color: "var(--chart-1)" },
                      prev: { label: "Предыдущий период", color: "var(--chart-2)" },
                    }}
                  >
                    <BarChart accessibilityLayer data={categories.map(cat => {
                      const prev = prevCategories.find(c => c.category === cat.category)
                      return {
                        category: cat.category,
                        current: cat.revenue,
                        prev: prev?.revenue || 0
                      }
                    })}>
                      <CartesianGrid vertical={false} />
                      <XAxis dataKey="category" />
                      {/* <YAxis /> */}
                      <ChartTooltip
                        content={
                          <ChartTooltipContent
                            nameKey="category"
                            valueFormatter={(val) => `${val.toLocaleString()}`}
                          />
                        }
                      />
                      <Bar dataKey="current" fill="var(--chart-1)" radius={5}/>
                      <Bar dataKey="prev" fill="var(--chart-2)" radius={5}/>
                    </BarChart>
                  </ChartContainer>
                </div>
                </div>
                <div className="flex flex-col md:flex-row gap-6">
                    <div className="flex-1">
                        <h3 className="font-semibold mb-2">Продажи по категориям</h3>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Категория</TableHead>
                                    <TableHead>Продано</TableHead>
                                    <TableHead>Ед. измерения</TableHead>
                                    <TableHead>Выручка</TableHead>
                                    <TableHead>Валюта</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {categories.map((c, i) => (
                                    <TableRow key={i}>
                                        <TableCell>{c.category}</TableCell>
                                        <TableCell>{c.sold}</TableCell>
                                        <TableCell>{c.unit}</TableCell>
                                        <TableCell>{(c.revenue).toFixed(2)}</TableCell>
                                        <TableCell>TJS</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                    <div className="w-full md:w-80 flex-shrink-0">
                        <h3 className="font-semibold mb-2">Список оплат</h3>
                        <div className="flex flex-col gap-3">
                            {payments.length === 0 && (
                                <div className="text-muted-foreground">Нет оплат за выбранный период</div>
                            )}
                            {payments.map((p, i) => (
                                <Card key={i} className="p-3 flex flex-col gap-1">
                                    <div className="text-xs text-muted-foreground">
                                        {new Date(p.paymentDate).toLocaleDateString()}
                                    </div>
                                    <div className="font-semibold">
                                        {p.amount} {p.currency}
                                    </div>
                                    <div className="text-xs">Договор: {p.agreement?.agreementNumber || '-'}</div>
                                    {p.note && <div className="text-xs text-muted-foreground">{p.note}</div>}
                                </Card>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    )
}
