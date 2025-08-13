import React, { useEffect, useState, useCallback } from "react";
import { Layout } from "../layout/Layout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Toaster, toast } from "sonner";
import SuppliersTable from "../components/pages/Suppliers/SuppliersTable";
import SuppliersForm from "../components/pages/Suppliers/SuppliersForm";
import { Badge } from "@/components/ui/badge";
import axios from "@/api/axiosInstance";
import {
  IconCircleCheckFilled,
  IconTrendingUp,
  IconCubePlus,
  IconFolder,
  IconFilter2
} from "@tabler/icons-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { IconRefresh, IconUserPlus } from "@tabler/icons-react";
import LoadingSpinner from "../components/common/LoadingSpinner";

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [financialSummary, setFinancialSummary] = useState(null);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editSupplier, setEditSupplier] = useState(null);

  const fetchSuppliers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get("/api/suppliers");
      toast.success("Поставщики успешно загружены");
      setSuppliers(res.data); 
    } catch (e) {
      setError("Ошибка при загрузке поставщиков");
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch financial summary for all suppliers
  const fetchFinancialSummary = useCallback(() => {
    setLoadingSummary(true);
    axios.get('/api/agreements/summary')
      .then(response => {
        // setFinancialSummary(response.data);
      })
      .catch(error => {
        console.error('Error fetching financial summary:', error);
        toast.error('Не удалось загрузить финансовую сводку');
      })
      .finally(() => setLoadingSummary(false));
  }, []);

  useEffect(() => {
    fetchSuppliers();
    fetchFinancialSummary();
  }, [fetchSuppliers, fetchFinancialSummary]);

  const handleSupplierAdded = (data, serverMessage) => {
    setSuppliers((prev) => [data, ...prev]);
    toast.success(serverMessage || "Поставщик добавлен");
    setModalOpen(false);
    setEditSupplier(null);
  };

  const handleEdit = (supplier) => {
    setEditSupplier(supplier);
    setModalOpen(true);
  };

  const handleAddClick = () => {
    setEditSupplier(null);
    setModalOpen(true);
  };

  const handleRefresh = () => {
    fetchSuppliers();
  };

  
  return (
    <Layout title="Поставщики">
      <Toaster />
      <div className="flex flex-col gap-8 p-4">
              {/* Financial Summary */}
              {financialSummary && (
                <Card className="mb-6 overflow-hidden border shadow-sm">
                  <CardHeader className="p-5 pb-3 border-b">
                    <CardTitle className="text-xl flex items-center gap-2">
                      <IconFolder className="h-5 w-5 text-primary" />
                      Финансовая сводка по поставщикам
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-5 pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                      {/* Total Amount Card */}
                      <div className="rounded-lg border dark:border-border/50 overflow-hidden bg-card transition-all hover:shadow-md">
                        <div className="p-4 flex items-start justify-between">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <div className="bg-blue-500/15 dark:bg-blue-500/10 rounded-full p-1.5">
                                <IconCubePlus className="h-4 w-4 text-blue-500" />
                              </div>
                              <span className="text-sm font-medium">Общая сумма закупок</span>
                            </div>
                            <div className="space-y-2 mt-3">
                              {financialSummary.totalAmount && 
                                Object.entries(financialSummary.totalAmount).map(([currency, amount]) => (
                                  <div key={`total-${currency}`} className="flex items-center gap-1.5">
                                    <Badge variant="secondary" className="h-6 px-2 font-normal text-xs">
                                      {currency}
                                    </Badge>
                                    <span className="font-medium">
                                      {new Intl.NumberFormat('ru-RU', {
                                        style: 'currency',
                                        currency: currency,
                                        minimumFractionDigits: 2
                                      }).format(amount)}
                                    </span>
                                  </div>
                                ))
                              }
                            </div>
                          </div>
                          <div className="bg-blue-500/15 dark:bg-blue-500/10 rounded-lg p-2 h-9">
                            <span className="text-blue-500 text-sm font-semibold">100%</span>
                          </div>
                        </div>
                      </div>

                      {/* Paid Amount Card */}
                      <div className="rounded-lg border dark:border-border/50 overflow-hidden bg-card transition-all hover:shadow-md">
                        <div className="p-4 flex items-start justify-between">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <div className="bg-green-500/15 dark:bg-green-500/10 rounded-full p-1.5">
                                <IconCircleCheckFilled className="h-4 w-4 text-green-500" />
                              </div>
                              <span className="text-sm font-medium">Оплачено поставщикам</span>
                            </div>
                            <div className="space-y-2 mt-3">
                              {financialSummary.paidAmount && financialSummary.totalAmount &&
                                Object.entries(financialSummary.paidAmount).map(([currency, amount]) => {
                                  const total = financialSummary.totalAmount[currency] || 0;
                                  return (
                                    <div key={`paid-${currency}`} className="flex items-center gap-1.5">
                                      <Badge variant="secondary" className="h-6 px-2 font-normal text-xs">
                                        {currency}
                                      </Badge>
                                      <span className="font-medium text-green-600">
                                        {new Intl.NumberFormat('ru-RU', {
                                          style: 'currency',
                                          currency: currency,
                                          minimumFractionDigits: 2
                                        }).format(amount)}
                                      </span>
                                    </div>
                                  );
                                })
                              }
                            </div>
                          </div>
                          <div className="bg-green-500/15 dark:bg-green-500/10 rounded-lg p-2 h-9">
                            {(() => {
                              let avgPercentage = 0;
                              let totalCurrencies = 0;

                              if (financialSummary.paidAmount && financialSummary.totalAmount) {
                                Object.entries(financialSummary.paidAmount).forEach(([currency, amount]) => {
                                  const total = financialSummary.totalAmount[currency] || 0;
                                  if (total > 0) {
                                    avgPercentage += (amount / total) * 100;
                                    totalCurrencies++;
                                  }
                                });
                              }

                              const finalPercentage = totalCurrencies > 0 ? Math.floor(avgPercentage / totalCurrencies) : 0;
                              return (
                                <span className="text-green-500 text-sm font-semibold">{finalPercentage}%</span>
                              );
                            })()} 
                          </div>
                        </div>
                      </div>

                      {/* Remaining Debt Card */}
                      <div className="rounded-lg border dark:border-border/50 overflow-hidden bg-card transition-all hover:shadow-md">
                        <div className="p-4 flex items-start justify-between">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <div className="bg-amber-500/15 dark:bg-amber-500/10 rounded-full p-1.5">
                                <IconTrendingUp className="h-4 w-4 text-amber-500" />
                              </div>
                              <span className="text-sm font-medium">Остаток долга</span>
                            </div>
                            <div className="space-y-2 mt-3">
                              {financialSummary.remainingDebt && financialSummary.totalAmount &&
                                Object.entries(financialSummary.remainingDebt).map(([currency, amount]) => {
                                  const total = financialSummary.totalAmount[currency] || 0;
                                  return (
                                    <div key={`debt-${currency}`} className="flex items-center gap-1.5">
                                      <Badge variant="secondary" className="h-6 px-2 font-normal text-xs">
                                        {currency}
                                      </Badge>
                                      <span className={`font-medium ${parseFloat(amount) > 0 ? 'text-red-600' : 'text-green-600'}`}>
                                        {new Intl.NumberFormat('ru-RU', {
                                          style: 'currency',
                                          currency: currency,
                                          minimumFractionDigits: 2
                                        }).format(amount)}
                                      </span>
                                    </div>
                                  );
                                })
                              }
                            </div>
                          </div>
                          <div className="bg-amber-500/15 dark:bg-amber-500/10 rounded-lg p-2 h-9">
                            {(() => {
                              let avgPercentage = 0;
                              let totalCurrencies = 0;

                              if (financialSummary.remainingDebt && financialSummary.totalAmount) {
                                Object.entries(financialSummary.remainingDebt).forEach(([currency, amount]) => {
                                  const total = financialSummary.totalAmount[currency] || 0;
                                  if (total > 0) {
                                    avgPercentage += (amount / total) * 100;
                                    totalCurrencies++;
                                  }
                                });
                              }

                              const finalPercentage = totalCurrencies > 0 ? Math.floor(avgPercentage / totalCurrencies) : 0;
                              return (
                                <span className="text-amber-500 text-sm font-semibold">{finalPercentage}%</span>
                              );
                            })()} 
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Suppliers Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Поставщики</CardTitle>
            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
              <div className="flex flex-row gap-3">
                <Button variant="outline" onClick={handleRefresh}>
                  <IconRefresh className="h-4 w-4" />
                </Button>
                <Button variant="outline" className="cursor-pointer">
                  <IconFilter2 className="h-4 w-4" />
                </Button>
                <Button onClick={handleAddClick}>
                  <IconUserPlus className="h-4 w-4" />
                    Добавить
                </Button>
              </div>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{editSupplier ? "Редактировать поставщика" : "Добавить поставщика"}</DialogTitle>
                </DialogHeader>
                <SuppliersForm
                  onSupplierAdded={handleSupplierAdded}
                  initialData={editSupplier}
                  onCancel={() => setModalOpen(false)}
                />
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            <SuppliersTable
              suppliers={suppliers}
              loading={loading}
              error={error}
              onEdit={handleEdit}
            />
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
} 