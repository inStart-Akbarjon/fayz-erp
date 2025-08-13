import React, { useState, useEffect } from 'react';
import { Layout } from '@/layout/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import { IconTrendingUp, IconTrendingDown, IconPackage, IconMoneybag, IconAlertTriangle, IconChartBar, IconTarget } from '@tabler/icons-react';
import axios from '@/api/axiosInstance';
import { toast } from 'react-toastify';
import { format } from 'date-fns';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

export default function AdvancedReportsPage() {
  const [activeTab, setActiveTab] = useState('turnover');
  const [range, setRange] = useState({ from: null, to: null });
  const [category, setCategory] = useState('all');
  const [supplierId, setSupplierId] = useState('all');
  const [clientId, setClientId] = useState('all');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState({});
  const [suppliers, setSuppliers] = useState([]);
  const [categories, setCategories] = useState([]);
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
        setCategories(categoriesRes.data);
        setClients(clientsRes.data.clients);
      } catch (error) {
        toast.error('Ошибка загрузки справочников');
      }
    };
    fetchReferences();
  }, []);

  // Загрузка данных отчета
  const fetchReportData = async () => {
    setLoading(true);
    try {
      let url = `/api/warehouse-reports/${activeTab}`;
      const params = new URLSearchParams();
      
      if (range.from) params.append('from', range.from.toISOString());
      if (range.to) params.append('to', range.to.toISOString());
      if (category && category !== 'all') params.append('category', category);
      if (supplierId && supplierId !== 'all') params.append('supplierId', supplierId);
      if (clientId && clientId !== 'all') params.append('clientId', clientId);
      
      if (params.toString()) url += `?${params.toString()}`;
      
      const response = await axios.get(url);
      setData(response.data);
      toast.success('Отчет загружен успешно');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Ошибка загрузки отчета');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab) {
      fetchReportData();
    }
  }, [activeTab, range, category, supplierId, clientId]);

  // Компонент отчета по оборачиваемости
  const TurnoverReport = () => (
    <div className="space-y-6">
      {/* Карточки с метриками */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Всего товаров</CardTitle>
            <IconPackage className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.summary?.totalItems || 0}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Стоимость склада</CardTitle>
            <IconMoneybag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
          <div className="space-y-1">
            {data.summary?.totalValueByCurrency
              ? Object.entries(data.summary.totalValueByCurrency).map(([cur, val]) => (
                  <div key={cur} className="flex items-baseline gap-1">
                    <Badge variant="secondary" className="h-6 px-2 text-xs">{cur}</Badge>
                    <span className="text-2xl font-bold">{val.toLocaleString()}</span>
                  </div>
                ))
              : <div className="text-2xl font-bold">0</div>
            }
          </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Средняя оборачиваемость</CardTitle>
            <IconTrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {(data.summary?.avgTurnoverRate || 0).toFixed(2)}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Средние дни на складе</CardTitle>
            <IconTarget className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Math.round(data.summary?.avgDaysInStock || 0)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* График оборачиваемости по категориям */}
      <Card>
        <CardHeader>
          <CardTitle>Оборачиваемость по категориям</CardTitle>
        </CardHeader>
        <CardContent>
          <ChartContainer config={{
            avgTurnoverRate: {
              label: "Оборачиваемость",
              color: "#8884d8"
            }
          }}>
            <BarChart data={data.categoryTurnover || []} height={300}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="category" />
              <YAxis />
              <ChartTooltip />
              <Bar dataKey="avgTurnoverRate" fill="#8884d8" name="Оборачиваемость" />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Таблица товаров с оборачиваемостью */}
      <Card>
        <CardHeader>
          <CardTitle>Товары по оборачиваемости</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Продукт</TableHead>
                <TableHead>Категория</TableHead>
                <TableHead>Остаток</TableHead>
                <TableHead>Продано</TableHead>
                <TableHead>Оборачиваемость</TableHead>
                <TableHead>Дней на складе</TableHead>
                <TableHead>Стоимость</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(data.turnoverData || []).slice(0, 20).map((item, index) => (
                <TableRow key={index}>
                  <TableCell>{item.productUniqueKey}</TableCell>
                  <TableCell>{item.category}</TableCell>
                  <TableCell>{item.remaining}</TableCell>
                  <TableCell>{item.totalSold} {item.unit}</TableCell>
                  <TableCell>
                    <Badge variant={item.turnoverRate > 1 ? "default" : "secondary"}>
                      {item.turnoverRate.toFixed(2)}
                    </Badge>
                  </TableCell>
                  <TableCell>{item.daysInStock}</TableCell>
                  <TableCell>{Number(item.stockValue).toLocaleString()} {item.currency}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );

  // Компонент отчета по прибыльности
  const ProfitabilityReport = () => (
    <div className="space-y-6">
      {/* Карточки с метриками */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Всего продаж</CardTitle>
            <IconPackage className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.summary?.totalSales || 0}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Общая выручка</CardTitle>
            <IconMoneybag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Number(data.summary?.totalRevenue || 0).toLocaleString()}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Общая прибыль</CardTitle>
            <IconTrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Number(data.summary?.totalProfit || 0).toLocaleString()}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Средняя маржа</CardTitle>
            <IconTarget className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {(data.summary?.avgProfitMargin || 0).toFixed(1)}%
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Графики прибыльности */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Прибыльность по категориям</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{
              totalProfit: {
                label: "Прибыль",
                color: "#00C49F"
              }
            }}>
              <BarChart data={data.categoryProfitability || []} height={300}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" />
                <YAxis />
                <ChartTooltip />
                <Bar dataKey="totalProfit" fill="#00C49F" name="Прибыль" />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Прибыльность по клиентам</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{
              totalProfit: {
                label: "Прибыль",
                color: "#FFBB28"
              }
            }}>
              <BarChart data={data.clientProfitability || []} height={300}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="clientName" />
                <YAxis />
                <ChartTooltip />
                <Bar dataKey="totalProfit" fill="#FFBB28" name="Прибыль" />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Таблица прибыльности */}
      <Card>
        <CardHeader>
          <CardTitle>Детализация прибыльности</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Дата</TableHead>
                <TableHead>Продукт</TableHead>
                <TableHead>Клиент</TableHead>
                <TableHead>Количество</TableHead>
                <TableHead>Себестоимость</TableHead>
                <TableHead>Цена продажи</TableHead>
                <TableHead>Прибыль</TableHead>
                <TableHead>Маржа</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(data.profitabilityData || []).slice(0, 20).map((item, index) => (
                <TableRow key={index}>
                  <TableCell>{format(new Date(item.date), 'dd.MM.yyyy')}</TableCell>
                  <TableCell>{item.productUniqueKey}</TableCell>
                  <TableCell>{item.clientName}</TableCell>
                  <TableCell>{item.quantity}</TableCell>
                  <TableCell>{Number(item.costPrice).toLocaleString()}</TableCell>
                  <TableCell>{Number(item.salePrice).toLocaleString()}</TableCell>
                  <TableCell>
                    <Badge variant={item.grossProfit > 0 ? "default" : "destructive"}>
                      {Number(item.grossProfit).toLocaleString()}
                    </Badge>
                  </TableCell>
                  <TableCell>{item.profitMargin.toFixed(1)}%</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );

  // Компонент отчета по эффективности склада
  const EfficiencyReport = () => (
    <div className="space-y-6">
      {/* Карточки с метриками эффективности */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Всего товаров</CardTitle>
            <IconPackage className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.efficiencyMetrics?.totalStockItems || 0}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Активные товары</CardTitle>
            <IconTrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.efficiencyMetrics?.activeStockItems || 0}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Низкий остаток</CardTitle>
            <IconAlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.efficiencyMetrics?.lowStockItems || 0}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Переизбыток</CardTitle>
            <IconTrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.efficiencyMetrics?.overStockItems || 0}</div>
          </CardContent>
        </Card>
      </div>

      {/* Рекомендации */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-red-600">Требуют пополнения</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {(data.recommendations?.lowStock || []).slice(0, 5).map((item, index) => (
                <div key={index} className="flex justify-between items-center p-2 bg-red-50 rounded">
                  <div>
                    <div className="font-medium">{item.product}</div>
                    <div className="text-sm text-gray-600">{item.category}</div>
                  </div>
                  <Badge variant="destructive">{item.percentage}%</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-yellow-600">Переизбыток</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {(data.recommendations?.overStock || []).slice(0, 5).map((item, index) => (
                <div key={index} className="flex justify-between items-center p-2 bg-yellow-50 rounded">
                  <div>
                    <div className="font-medium">{item.product}</div>
                    <div className="text-sm text-gray-600">{item.category}</div>
                  </div>
                  <Badge variant="secondary">{item.percentage}%</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-gray-600">Заблокированные</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {(data.recommendations?.blockedItems || []).slice(0, 5).map((item, index) => (
                <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                  <div>
                    <div className="font-medium">{item.product}</div>
                    <div className="text-sm text-gray-600">{item.category}</div>
                  </div>
                  <div className="text-sm">{Number(item.value).toLocaleString()}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Анализ по категориям */}
      <Card>
        <CardHeader>
          <CardTitle>Анализ по категориям</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Категория</TableHead>
                <TableHead>Товаров</TableHead>
                <TableHead>Стоимость</TableHead>
                <TableHead>Активных</TableHead>
                <TableHead>Заблокированных</TableHead>
                <TableHead>Низкий остаток</TableHead>
                <TableHead>Переизбыток</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(data.categoryAnalysis || []).map((item, index) => (
                <TableRow key={index}>
                  <TableCell>{item.category}</TableCell>
                  <TableCell>{item.totalItems}</TableCell>
                  <TableCell>{Number(item.totalValue).toLocaleString()}</TableCell>
                  <TableCell>
                    <Badge variant="default">{item.activeItems}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{item.blockedItems}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="destructive">{item.lowStockItems}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{item.overStockItems}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );

  // Компонент отчета по трендам продаж
  const TrendsReport = () => (
    <div className="space-y-6">
      {/* Карточки с метриками */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Всего продаж</CardTitle>
            <IconPackage className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.summary?.totalSales || 0}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Общая выручка</CardTitle>
            <IconMoneybag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Number(data.summary?.totalRevenue || 0).toLocaleString()}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Средний чек</CardTitle>
            <IconTrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Number(data.summary?.avgOrderValue || 0).toLocaleString()}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Уникальных клиентов</CardTitle>
            <IconTarget className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.summary?.uniqueClients || 0}</div>
          </CardContent>
        </Card>
      </div>

      {/* Графики трендов */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Продажи по дням</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{
              totalSales: {
                label: "Продажи",
                color: "#8884d8"
              }
            }}>
              <AreaChart data={data.dailyTrends || []} height={300}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <ChartTooltip />
                <Area type="monotone" dataKey="totalSales" stroke="#8884d8" fill="#8884d8" />
              </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Выручка по неделям</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{
              totalRevenue: {
                label: "Выручка",
                color: "#00C49F"
              }
            }}>
              <LineChart data={data.weeklyTrends || []} height={300}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="weekStart" />
                <YAxis />
                <ChartTooltip />
                <Line type="monotone" dataKey="totalRevenue" stroke="#00C49F" />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Топ клиентов */}
      <Card>
        <CardHeader>
          <CardTitle>Топ клиентов по продажам</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Клиент</TableHead>
                <TableHead>Тип</TableHead>
                <TableHead>Продажи</TableHead>
                <TableHead>Выручка</TableHead>
                <TableHead>Количество</TableHead>
                <TableHead>Средний чек</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(data.clientTrends || []).slice(0, 10).map((client, index) => (
                <TableRow key={index}>
                  <TableCell>{client.clientName}</TableCell>
                  <TableCell>
                    <Badge variant={client.clientType === 'dealer' ? "default" : "secondary"}>
                      {client.clientType}
                    </Badge>
                  </TableCell>
                  <TableCell>{Number(client.totalSales).toLocaleString()}</TableCell>
                  <TableCell>{Number(client.totalRevenue).toLocaleString()}</TableCell>
                  <TableCell>{client.salesCount}</TableCell>
                  <TableCell>{Number(client.avgOrderValue).toLocaleString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <Layout title="Расширенные отчеты склада">
      <div className="p-6 max-w-7xl">
        {/* Фильтры */}
        <div className="mb-6 space-y-4">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex items-center space-x-2">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-[280px] justify-start text-left font-normal">
                    {range.from ? (
                      range.to ? (
                        <>
                          {format(range.from, "dd.MM.yyyy")} - {format(range.to, "dd.MM.yyyy")}
                        </>
                      ) : (
                        format(range.from, "dd.MM.yyyy")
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
                  {categories.map((cat) => (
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
                  {suppliers.map((supplier) => (
                    <SelectItem key={supplier._id} value={supplier._id}>
                      {supplier.name}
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
                  {clients.map((client) => (
                    <SelectItem key={client._id} value={client._id}>
                      {client.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Табы с отчетами */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="turnover">Оборачиваемость</TabsTrigger>
            <TabsTrigger value="profitability">Прибыльность</TabsTrigger>
            <TabsTrigger value="efficiency">Эффективность</TabsTrigger>
            <TabsTrigger value="trends">Тренды продаж</TabsTrigger>
          </TabsList>

          <TabsContent value="turnover" className="space-y-4">
            <TurnoverReport />
          </TabsContent>

          <TabsContent value="profitability" className="space-y-4">
            <ProfitabilityReport />
          </TabsContent>

          <TabsContent value="efficiency" className="space-y-4">
            <EfficiencyReport />
          </TabsContent>

          <TabsContent value="trends" className="space-y-4">
            <TrendsReport />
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