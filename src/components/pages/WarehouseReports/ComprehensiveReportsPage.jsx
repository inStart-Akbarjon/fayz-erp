import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import axios from 'axios';
import { toast } from 'sonner';
import { Layout } from '@/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area, CartesianGrid, XAxis, YAxis, ResponsiveContainer } from 'recharts';
import { 
  IconPackage, 
  IconMoneybag, 
  IconTrendingUp, 
  IconTarget, 
  IconAlertTriangle,
  IconBuildingWarehouse,
  IconUsers,
  IconFileText,
  IconCalendar,
  IconFilter,
  IconDownload,
  IconRefresh
} from '@tabler/icons-react';
import { formatCurrency, CurrencyDisplay } from '@/utils/currencyUtils';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82ca9d', '#ffc658'];

export default function ComprehensiveReportsPage() {
  const [activeTab, setActiveTab] = useState('overview');
  const [range, setRange] = useState({ from: null, to: null });
  const [category, setCategory] = useState('all');
  const [supplierId, setSupplierId] = useState('all');
  const [agreementId, setAgreementId] = useState('all');
  const [productUniqueKey, setProductUniqueKey] = useState('');
  const [clientId, setClientId] = useState('all');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState({});
  const [suppliers, setSuppliers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [agreements, setAgreements] = useState([]);
  const [clients, setClients] = useState([]);

  // Загрузка справочников
  useEffect(() => {
    const fetchReferences = async () => {
      try {
        const [suppliersRes, categoriesRes, clientsRes] = await Promise.all([
          axios.get('/api/suppliers'),
          axios.get('/api/product-categories'),
          axios.get('/api/clients')
        ]);
        setSuppliers(suppliersRes.data);
        setCategories(Array.isArray(categoriesRes.data) ? categoriesRes.data : []);
        setClients(clientsRes.data);
      } catch (error) {
        toast.error('Ошибка загрузки справочников');
      }
    };
    fetchReferences();
  }, []);

  // Загрузка договоров при выборе поставщика
  useEffect(() => {
    if (supplierId && supplierId !== 'all') {
      const fetchAgreements = async () => {
        try {
          const response = await axios.get(`/api/suppliers/${supplierId}/agreements`);
          setAgreements(response.data);
        } catch (error) {
          console.error('Ошибка загрузки договоров:', error);
        }
      };
      fetchAgreements();
    } else {
      setAgreements([]);
    }
  }, [supplierId]);

  // Загрузка данных отчета
  const fetchReportData = async () => {
    setLoading(true);
    try {
      let url = '/api/warehouse-reports/comprehensive';
      const params = new URLSearchParams();
      
      if (range.from) params.append('from', range.from.toISOString());
      if (range.to) params.append('to', range.to.toISOString());
      if (category && category !== 'all') params.append('category', category);
      if (supplierId && supplierId !== 'all') params.append('supplierId', supplierId);
      if (agreementId && agreementId !== 'all') params.append('agreementId', agreementId);
      if (productUniqueKey) params.append('productUniqueKey', productUniqueKey);
      if (clientId && clientId !== 'all') params.append('clientId', clientId);
      
      if (params.toString()) url += `?${params.toString()}`;
      
      const response = await axios.get(url);
      setData(response.data);
      toast.success('Комплексный отчет загружен успешно');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Ошибка загрузки отчета');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData();
  }, [activeTab, range, category, supplierId, agreementId, productUniqueKey, clientId]);

  // Компонент общего обзора
  const OverviewReport = () => (
    <div className="space-y-6">
      {/* Карточки с ключевыми метриками */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Стоимость склада</CardTitle>
            <IconBuildingWarehouse className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              <CurrencyDisplay amounts={data.summary?.stockByCurrency || []} />
            </div>
            <p className="text-xs text-muted-foreground">
              {data.summary?.totalStockItems || 0} товаров
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Общая выручка</CardTitle>
            <IconMoneybag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              <CurrencyDisplay amounts={data.summary?.salesByCurrency?.map(item => ({
                currency: item.currency,
                amount: item.revenue,
                formatted: item.revenueFormatted
              })) || []} />
            </div>
            <p className="text-xs text-muted-foreground">
              {data.summary?.totalSales || 0} продаж
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Долги поставщикам</CardTitle>
            <IconAlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              <CurrencyDisplay amounts={data.summary?.supplierDebtsByCurrency || []} />
            </div>
            <p className="text-xs text-muted-foreground">
              К оплате
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Задолженности клиентов</CardTitle>
            <IconUsers className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              <CurrencyDisplay amounts={data.summary?.clientDebtsByCurrency || []} />
            </div>
            <p className="text-xs text-muted-foreground">
              К получению
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Графики */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Анализ по категориям */}
        <Card>
          <CardHeader>
            <CardTitle>Анализ по категориям</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{
              stockValue: {
                label: "Стоимость остатков",
                color: "#8884d8"
              },
              soldRevenue: {
                label: "Выручка от продаж",
                color: "#00C49F"
              }
            }}>
              <BarChart data={data.categoryAnalysis || []} height={300}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="_id" />
                <YAxis />
                <ChartTooltip />
                <Bar dataKey="stockValue" fill="#8884d8" name="Остатки" />
                <Bar dataKey="soldRevenue" fill="#00C49F" name="Продажи" />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Анализ по поставщикам */}
        <Card>
          <CardHeader>
            <CardTitle>Анализ по поставщикам</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{
              stockValue: {
                label: "Стоимость остатков",
                color: "#FFBB28"
              },
              soldRevenue: {
                label: "Выручка от продаж",
                color: "#FF8042"
              }
            }}>
              <BarChart data={data.supplierAnalysis || []} height={300}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="supplierName" />
                <YAxis />
                <ChartTooltip />
                <Bar dataKey="stockValue" fill="#FFBB28" name="Остатки" />
                <Bar dataKey="soldRevenue" fill="#FF8042" name="Продажи" />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Таблицы детализации */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Товарные остатки */}
        <Card>
          <CardHeader>
            <CardTitle>Товарные остатки</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                                  <TableRow>
                    <TableHead>Продукт</TableHead>
                    <TableHead>Категория</TableHead>
                    <TableHead>Остаток</TableHead>
                    <TableHead>Стоимость</TableHead>
                    <TableHead>Валюта</TableHead>
                    <TableHead>Поставщик</TableHead>
                  </TableRow>
              </TableHeader>
              <TableBody>
                {(data.stockAnalysis || []).slice(0, 10).map((item, index) => (
                  <TableRow key={index}>
                    <TableCell>{item.productName}</TableCell>
                    <TableCell>{item._id.category}</TableCell>
                    <TableCell>{item.totalRemaining} {item.unit}</TableCell>
                    <TableCell>{Number(item.totalValue).toLocaleString()}</TableCell>
                    <TableCell>{item.currency || 'TJS'}</TableCell>
                    <TableCell>{item.supplierName}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Анализ продаж */}
        <Card>
          <CardHeader>
            <CardTitle>Анализ продаж</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                                  <TableRow>
                    <TableHead>Продукт</TableHead>
                    <TableHead>Клиент</TableHead>
                    <TableHead>Продано</TableHead>
                    <TableHead>Выручка</TableHead>
                    <TableHead>Прибыль</TableHead>
                    <TableHead>Валюта</TableHead>
                  </TableRow>
              </TableHeader>
              <TableBody>
                {(data.salesAnalysis || []).slice(0, 10).map((item, index) => (
                  <TableRow key={index}>
                    <TableCell>{item.productName}</TableCell>
                    <TableCell>{item.clientName}</TableCell>
                    <TableCell>{item.totalSold}</TableCell>
                    <TableCell>{Number(item.totalRevenue).toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge variant={item.totalProfit > 0 ? "default" : "destructive"}>
                        {Number(item.totalProfit).toLocaleString()}
                      </Badge>
                    </TableCell>
                    <TableCell>{item.currency || 'TJS'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  // Компонент анализа долгов
  const DebtsReport = () => (
    <div className="space-y-6">
      {/* Карточки с долгами */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-red-600">Долги поставщикам</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600 mb-4">
              <CurrencyDisplay amounts={data.summary?.supplierDebtsByCurrency || []} />
            </div>
            <Table>
              <TableHeader>
                                  <TableRow>
                    <TableHead>Поставщик</TableHead>
                    <TableHead>Договор</TableHead>
                    <TableHead>Долг</TableHead>
                    <TableHead>Валюта</TableHead>
                  </TableRow>
              </TableHeader>
              <TableBody>
                {(data.supplierDebts || []).map((debt, index) => (
                  <TableRow key={index}>
                    <TableCell>{debt.supplierName}</TableCell>
                    <TableCell>{debt.agreementNumber}</TableCell>
                    <TableCell className="text-red-600">
                      {Number(debt.remainingDebt).toLocaleString()}
                    </TableCell>
                    <TableCell>{debt.currency || 'TJS'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-green-600">Задолженности клиентов</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600 mb-4">
              <CurrencyDisplay amounts={data.summary?.clientDebtsByCurrency || []} />
            </div>
            <Table>
              <TableHeader>
                                  <TableRow>
                    <TableHead>Клиент</TableHead>
                    <TableHead>Тип</TableHead>
                    <TableHead>Задолженность</TableHead>
                    <TableHead>Валюта</TableHead>
                  </TableRow>
              </TableHeader>
              <TableBody>
                {(data.clientDebts || []).map((debt, index) => (
                  <TableRow key={index}>
                    <TableCell>{debt.clientName}</TableCell>
                    <TableCell>
                      <Badge variant={debt.clientType === 'dealer' ? "default" : "secondary"}>
                        {debt.clientType}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-green-600">
                      {Number(debt.remainingDebt).toLocaleString()}
                    </TableCell>
                    <TableCell>{debt.currency || 'TJS'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* График соотношения долгов */}
      <Card>
        <CardHeader>
          <CardTitle>Соотношение долгов и задолженностей</CardTitle>
        </CardHeader>
        <CardContent>
          <ChartContainer config={{
            value: {
              label: "Сумма",
              color: "#8884d8"
            }
          }}>
            <PieChart height={300}>
                              <Pie
                  data={[
                    ...(data.summary?.supplierDebtsByCurrency || []).map(item => ({
                      name: `Долги поставщикам (${item.currency})`,
                      value: item.amount,
                      color: '#ff6b6b'
                    })),
                    ...(data.summary?.clientDebtsByCurrency || []).map(item => ({
                      name: `Задолженности клиентов (${item.currency})`,
                      value: item.amount,
                      color: '#51cf66'
                    }))
                  ]}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {[
                    ...(data.summary?.supplierDebtsByCurrency || []).map(item => ({
                      name: `Долги поставщикам (${item.currency})`,
                      value: item.amount,
                      color: '#ff6b6b'
                    })),
                    ...(data.summary?.clientDebtsByCurrency || []).map(item => ({
                      name: `Задолженности клиентов (${item.currency})`,
                      value: item.amount,
                      color: '#51cf66'
                    }))
                  ].map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              <ChartTooltip />
            </PieChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );

  // Компонент анализа платежей
  const PaymentsReport = () => (
    <div className="space-y-6">
      {/* Карточки с платежами */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Платежи поставщикам</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-4">
              <CurrencyDisplay amounts={data.summary?.supplierPaymentsByCurrency || []} />
            </div>
            <Table>
              <TableHeader>
                                  <TableRow>
                    <TableHead>Поставщик</TableHead>
                    <TableHead>Договор</TableHead>
                    <TableHead>Оплачено</TableHead>
                    <TableHead>Валюта</TableHead>
                  </TableRow>
              </TableHeader>
              <TableBody>
                {(data.supplierPayments || []).map((payment, index) => (
                  <TableRow key={index}>
                    <TableCell>{payment.supplierName}</TableCell>
                    <TableCell>{payment.agreementNumber}</TableCell>
                    <TableCell>{Number(payment.totalPaid).toLocaleString()}</TableCell>
                    <TableCell>{payment.currency || 'TJS'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Платежи клиентов</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-4">
              <CurrencyDisplay amounts={data.summary?.clientPaymentsByCurrency || []} />
            </div>
            <Table>
              <TableHeader>
                                  <TableRow>
                    <TableHead>Клиент</TableHead>
                    <TableHead>Тип</TableHead>
                    <TableHead>Получено</TableHead>
                    <TableHead>Валюта</TableHead>
                  </TableRow>
              </TableHeader>
              <TableBody>
                {(data.clientPayments || []).map((payment, index) => (
                  <TableRow key={index}>
                    <TableCell>{payment.clientName}</TableCell>
                    <TableCell>
                      <Badge variant={payment.clientType === 'dealer' ? "default" : "secondary"}>
                        {payment.clientType}
                      </Badge>
                    </TableCell>
                    <TableCell>{Number(payment.totalReceived).toLocaleString()}</TableCell>
                    <TableCell>{payment.currency || 'TJS'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* График движения денежных средств */}
      <Card>
        <CardHeader>
          <CardTitle>Движение денежных средств</CardTitle>
        </CardHeader>
        <CardContent>
          <ChartContainer config={{
            supplierPayments: {
              label: "Платежи поставщикам",
              color: "#ff6b6b"
            },
            clientPayments: {
              label: "Платежи клиентов",
              color: "#51cf66"
            }
          }}>
            <AreaChart data={[
              {
                period: 'Платежи',
                supplierPayments: (data.summary?.supplierPaymentsByCurrency || []).reduce((sum, item) => sum + item.amount, 0),
                clientPayments: (data.summary?.clientPaymentsByCurrency || []).reduce((sum, item) => sum + item.amount, 0)
              }
            ]} height={300}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="period" />
              <YAxis />
              <ChartTooltip />
              <Area type="monotone" dataKey="supplierPayments" stackId="1" stroke="#ff6b6b" fill="#ff6b6b" />
              <Area type="monotone" dataKey="clientPayments" stackId="1" stroke="#51cf66" fill="#51cf66" />
            </AreaChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );

  const safeCategories = Array.isArray(categories) ? categories : [];

  return (
    <Layout title="Комплексный финансово-аналитический отчет">
      <div className="p-6 max-w-7xl mx-auto">
        {/* Фильтры */}
        <div className="mb-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Комплексный анализ</h2>
            <div className="flex gap-2">
              <Button onClick={fetchReportData} disabled={loading}>
                <IconRefresh className="h-4 w-4 mr-2" />
                Обновить
              </Button>
              <Button variant="outline">
                <IconDownload className="h-4 w-4 mr-2" />
                Экспорт
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex items-center space-x-2">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-[280px] justify-start text-left font-normal">
                    <IconCalendar className="mr-2 h-4 w-4" />
                    {range.from ? (
                      range.to ? (
                        <>
                          {format(range.from, "LLL dd, y", { locale: ru })} -{" "}
                          {format(range.to, "LLL dd, y", { locale: ru })}
                        </>
                      ) : (
                        format(range.from, "LLL dd, y", { locale: ru })
                      )
                    ) : (
                      "Выберите период"
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="range"
                    selected={range}
                    onSelect={setRange}
                    numberOfMonths={2}
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="flex-1">
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Все категории" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Все категории</SelectItem>
                  {safeCategories.map((cat) => (
                    <SelectItem key={cat._id} value={cat.name}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex-1">
              <Select value={supplierId} onValueChange={setSupplierId}>
                <SelectTrigger>
                  <SelectValue placeholder="Все поставщики" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Все поставщики</SelectItem>
                  {(suppliers || []).map((supplier) => (
                    <SelectItem key={supplier._id} value={supplier._id}>
                      {supplier.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex-1">
              <Select value={agreementId} onValueChange={setAgreementId}>
                <SelectTrigger>
                  <SelectValue placeholder="Все договоры" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Все договоры</SelectItem>
                  {(agreements || []).map((agreement) => (
                    <SelectItem key={agreement._id} value={agreement._id}>
                      {agreement.agreementNumber}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex-1">
              <Select value={clientId} onValueChange={setClientId}>
                <SelectTrigger>
                  <SelectValue placeholder="Все клиенты" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Все клиенты</SelectItem>
                  {(clients || []).map((client) => (
                    <SelectItem key={client._id} value={client._id}>
                      {client.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex-1">
              <Label htmlFor="productKey">Ключ продукта</Label>
              <Input
                id="productKey"
                value={productUniqueKey}
                onChange={(e) => setProductUniqueKey(e.target.value)}
                placeholder="Введите ключ продукта"
              />
            </div>
          </div>
        </div>

        {/* Табы с отчетами */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Общий обзор</TabsTrigger>
            <TabsTrigger value="debts">Долги и задолженности</TabsTrigger>
            <TabsTrigger value="payments">Платежи</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <OverviewReport />
          </TabsContent>

          <TabsContent value="debts" className="space-y-4">
            <DebtsReport />
          </TabsContent>

          <TabsContent value="payments" className="space-y-4">
            <PaymentsReport />
          </TabsContent>
        </Tabs>

        {loading && (
          <div className="flex items-center justify-center p-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        )}
      </div>
    </Layout>
  );
}