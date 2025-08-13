import React, { useState, useEffect } from 'react';
import { Layout } from '@/layout/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { IconBuildingWarehouse, IconPackage, IconTrendingUp, IconAlertTriangle, IconMoneybag, IconUsers } from '@tabler/icons-react';
import axios from '@/api/axiosInstance';
import { toast } from 'react-toastify';
import { format } from 'date-fns';
import { formatCurrency, CurrencyDisplay } from '@/utils/currencyUtils';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export default function WarehouseReportsPage() {
  const [activeTab, setActiveTab] = useState('summary');
  const [range, setRange] = useState({ from: null, to: null });
  const [category, setCategory] = useState('all');
  const [supplierId, setSupplierId] = useState('all');
  const [productUniqueKey, setProductUniqueKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState({});
  const [suppliers, setSuppliers] = useState([]);
  const [categories, setCategories] = useState([]);

  // Загрузка справочников
  useEffect(() => {
    const fetchReferences = async () => {
      try {
        const [suppliersRes, categoriesRes] = await Promise.all([
          axios.get('/api/suppliers'),
          axios.get('/api/product-categories')
        ]);
        setSuppliers(suppliersRes.data);
        setCategories(categoriesRes.data);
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
      if (productUniqueKey) params.append('productUniqueKey', productUniqueKey);
      
      if (params.toString()) url += `?${params.toString()}`;
      
      const response = await axios.get(url);
      setData(response.data);
      console.log(response.data);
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
  }, [activeTab, range, category, supplierId, productUniqueKey]);

  // Компонент общего отчета по складу
  const SummaryReport = () => (
    <div className="space-y-6">
      {/* Карточки с общей статистикой */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Всего товаров</CardTitle>
            <IconPackage className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.summary?.totalProducts || 0}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Общее количество</CardTitle>
            <IconBuildingWarehouse className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.summary?.totalQuantity || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Стоимость склада (TJS)</CardTitle>
            <IconMoneybag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Number((data.summary?.totalValueTJS || 0)).toLocaleString()} {data.summary?.currency}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Заблокировано</CardTitle>
            <IconAlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.summary?.blockedQuantity || 0}</div>
          </CardContent>
        </Card>
      </div>

      {/* Графики */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Статистика по категориям */}
        <Card>
          <CardHeader>
            <CardTitle>Распределение по категориям</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{
              totalValueTJS: {
                label: "Стоимость (TJS)",
                color: "#8884d8"
              }
            }}>
              <BarChart data={data.categoryStats || []} height={300}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="_id" />
                <YAxis />
                <ChartTooltip>
                  <ChartTooltipContent />
                </ChartTooltip>
                <Bar dataKey="totalValueTJS" fill="#8884d8" />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Статистика по поставщикам */}
        <Card>
          <CardHeader>
            <CardTitle>Товары по поставщикам</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{
              totalValueTJS: {
                label: "Стоимость (TJS)",
                color: "#8884d8"
              }
            }}>
              <PieChart height={300}>
                <Pie
                  data={data.supplierStats || []}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="totalValueTJS"
                >
                  {(data.supplierStats || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <ChartTooltip />
              </PieChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Товары с низким остатком */}
      <Card>
        <CardHeader>
          <CardTitle>Товары с низким остатком</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Продукт</TableHead>
                <TableHead>Категория</TableHead>
                <TableHead>Остаток</TableHead>
                <TableHead>Процент</TableHead>
                <TableHead>Поставщик</TableHead>
                <TableHead>Договор</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(data.lowStockItems || []).map((item, index) => (
                <TableRow key={index}>
                  <TableCell>{item.productUniqueKey}</TableCell>
                  <TableCell>{item.category}</TableCell>
                  <TableCell>{item.remaining} {item.unit}</TableCell>
                  <TableCell>
                    <Badge variant={item.stockPercentage < 5 ? "destructive" : "secondary"}>
                      {item.stockPercentage.toFixed(1)}%
                    </Badge>
                  </TableCell>
                  <TableCell>{item.supplierName}</TableCell>
                  <TableCell>{item.agreementNumber}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );

  // Компонент отчета по продукту
  const ProductReport = () => (
    <div className="space-y-6">
      <div className="flex gap-4 items-end">
        <div className="flex-1">
          <Label htmlFor="productKey">Ключ продукта</Label>
          <Input
            id="productKey"
            value={productUniqueKey}
            onChange={(e) => setProductUniqueKey(e.target.value)}
            placeholder="Введите ключ продукта"
          />
        </div>
        <Button onClick={fetchReportData} disabled={!productUniqueKey}>
          Загрузить
        </Button>
      </div>

      {data.productInfo && (
        <>
          {/* Информация о продукте */}
          <Card>
            <CardHeader>
              <CardTitle>Информация о продукте</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <Label className="text-sm text-muted-foreground">Ключ</Label>
                  <div className="font-medium">{data.productInfo.productUniqueKey}</div>
                </div>
                <div>
                  <Label className="text-sm text-muted-foreground">Категория</Label>
                  <div className="font-medium">{data.productInfo.category}</div>
                </div>
                <div>
                  <Label className="text-sm text-muted-foreground">Единица</Label>
                  <div className="font-medium">{data.productInfo.unit}</div>
                </div>
                <div>
                  <Label className="text-sm text-muted-foreground">Цена</Label>
                  <div className="font-medium">{data.productInfo.price} {data.productInfo.currency}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Статистика продаж */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Всего продано</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{data.salesStats?.totalSold || 0} {data.productInfo.unit}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Выручка (TJS)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {Number(data.salesStats?.totalRevenueTJS || 0).toLocaleString()}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Количество продаж</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{data.salesStats?.totalSales || 0}</div>
              </CardContent>
            </Card>
          </div>

          {/* График продаж по дням */}
          <Card>
            <CardHeader>
              <CardTitle>Продажи по дням</CardTitle>
            </CardHeader>
            <CardContent>
                          <ChartContainer config={{
              soldQuantity: {
                label: "Продано",
                color: "#8884d8"
              }
            }}>
              <LineChart data={data.dailyMovement || []} height={300}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="_id" />
                <YAxis />
                <ChartTooltip />
                <Line type="monotone" dataKey="soldQuantity" stroke="#8884d8" />
              </LineChart>
            </ChartContainer>
            </CardContent>
          </Card>

          {/* Продажи по клиентам */}
          <Card>
            <CardHeader>
              <CardTitle>Продажи по клиентам</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Клиент</TableHead>
                    <TableHead>Продано</TableHead>
                    <TableHead>Выручка (TJS)</TableHead>
                    <TableHead>Количество продаж</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(data.clientStats || []).map((client, index) => (
                    <TableRow key={index}>
                      <TableCell>{client.clientName}</TableCell>
                      <TableCell>{client.totalSold}</TableCell>
                      <TableCell>{Number(client.totalRevenueTJS).toLocaleString()}</TableCell>
                      <TableCell>{client.salesCount}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );

  // Компонент отчета по поставщику
  const SupplierReport = () => (
    <div className="space-y-6">
      <div className="flex gap-4 items-end">
        <div className="flex-1">
          <Label htmlFor="supplier">Поставщик</Label>
          <Select value={supplierId} onValueChange={setSupplierId}>
            <SelectTrigger>
              <SelectValue placeholder="Выберите поставщика" />
            </SelectTrigger>
            <SelectContent>
              {suppliers.map((supplier) => (
                <SelectItem key={supplier._id} value={supplier._id}>
                  {supplier.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button onClick={fetchReportData} disabled={!supplierId}>
          Загрузить
        </Button>
      </div>

      {data.agreements && (
        <>
          {/* Статистика по договорам */}
          <Card>
            <CardHeader>
              <CardTitle>Товары по договорам</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Договор</TableHead>
                    <TableHead>Дата</TableHead>
                    <TableHead>Количество</TableHead>
                    <TableHead>Стоимость (TJS)</TableHead>
                    <TableHead>Товаров</TableHead>
                    <TableHead>Категории</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(data.agreements || []).map((agreement, index) => (
                    <TableRow key={index}>
                      <TableCell>{agreement.agreementNumber}</TableCell>
                      <TableCell>{format(new Date(agreement.agreementDate), 'dd.MM.yyyy')}</TableCell>
                      <TableCell>{agreement.totalQuantity}</TableCell>
                      <TableCell>{Number(agreement.totalValueTJS).toLocaleString()}</TableCell>
                      <TableCell>{agreement.productCount}</TableCell>
                      <TableCell>{agreement.categories.join(', ')}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Статистика по категориям */}
          <Card>
            <CardHeader>
              <CardTitle>Распределение по категориям</CardTitle>
            </CardHeader>
            <CardContent>
                          <ChartContainer config={{
              totalValueTJS: {
                label: "Стоимость (TJS)",
                color: "#00C49F"
              }
            }}>
              <BarChart data={data.categoryStats || []} height={300}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="_id" />
                <YAxis />
                <ChartTooltip />
                <Bar dataKey="totalValueTJS" fill="#00C49F" />
              </BarChart>
            </ChartContainer>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );

  // Компонент отчета движения товаров
  const MovementReport = () => (
    <div className="space-y-6">
      {/* График движения товаров */}
      <Card>
        <CardHeader>
          <CardTitle>Движение товаров по дням</CardTitle>
        </CardHeader>
        <CardContent>
                      <ChartContainer config={{
              receipts: {
                label: "Поступления",
                color: "#00C49F"
              },
              sales: {
                label: "Продажи",
                color: "#FF8042"
              },
              netMovement: {
                label: "Чистое движение",
                color: "#8884D8"
              }
            }}>
              <LineChart data={data.movement || []} height={400}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <ChartTooltip />
                <Line type="monotone" dataKey="receipts" stroke="#00C49F" name="Поступления" />
                <Line type="monotone" dataKey="sales" stroke="#FF8042" name="Продажи" />
                <Line type="monotone" dataKey="netMovement" stroke="#8884D8" name="Чистое движение" />
              </LineChart>
            </ChartContainer>
        </CardContent>
      </Card>

      {/* Сводка */}
      {data.summary && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Всего поступлений</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{data.summary.totalReceipts || 0}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Всего продаж</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{data.summary.totalSales || 0}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Стоимость поступлений</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {Number(data.summary.totalReceiptsValue || 0).toLocaleString()}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Выручка от продаж</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {Number(data.summary.totalSalesValue || 0).toLocaleString()}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );

  return (
    <Layout title="Отчеты склада">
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
              <Label htmlFor="category">Категория</Label>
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
              <Label htmlFor="supplier">Поставщик</Label>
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
          </div>
        </div>

        {/* Табы с отчетами */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="summary">Общий отчет</TabsTrigger>
            <TabsTrigger value="product">По продукту</TabsTrigger>
            <TabsTrigger value="supplier">По поставщику</TabsTrigger>
            <TabsTrigger value="movement">Движение товаров</TabsTrigger>
          </TabsList>

          <TabsContent value="summary" className="space-y-4">
            <SummaryReport />
          </TabsContent>

          <TabsContent value="product" className="space-y-4">
            <ProductReport />
          </TabsContent>

          <TabsContent value="supplier" className="space-y-4">
            <SupplierReport />
          </TabsContent>

          <TabsContent value="movement" className="space-y-4">
            <MovementReport />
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