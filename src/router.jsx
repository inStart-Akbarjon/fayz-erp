import React from "react";
import { Routes, Route } from "react-router-dom";
import MainPage from "./pages/MainPage";
import Suppliers from "./pages/Suppliers";
import SupplierAgreements from "./components/pages/Suppliers/SupplierAgreements";
import AgreementProducts from "./components/pages/Suppliers/AgreementProducts";
import ClientsPage from "./components/pages/Clients/ClientsPage";
import ClientAgreements from "./components/pages/Clients/ClientAgreements";
import ClientAgreementProducts from "./components/pages/Clients/ClientAgreementProducts";
import SupplierReport from "./components/pages/Suppliers/SupplierReport";
import WarehouseReportsPage from "./components/pages/WarehouseReports/WarehouseReportsPage";
import AdvancedReportsPage from "./components/pages/WarehouseReports/AdvancedReportsPage";
import ComprehensiveReportsPage from "./components/pages/WarehouseReports/ComprehensiveReportsPage";
import BonusRateTable from "./components/pages/Clients/Bonus/BonusRateTable";
import AllProductValueTable from "./components/pages/Suppliers/AllProductValueTable";
import AllProductsValueTable from "./components/pages/Clients/AllProductsValueTable";
import MoneyActionsLayout from './components/pages/MoneyActions/MoneyActionsLayout'
import EmployeeList from "./components/pages/MoneyActions/EmployeeDebt/EmployeeList";

// import Clients from "./pages/Clients";
export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<MainPage />} />
      {/* <Route path="/clients" element={<Clients />} /> */}
      <Route path="/clients" element={<ClientsPage />} />
      <Route path="/clients/:clientId/agreements" element={<ClientAgreements />} />
      <Route path="/clients/:clientId/agreements/:agreementId/products" element={<ClientAgreementProducts />} />
      <Route path="/suppliers" element={<Suppliers />} />
      <Route path="/suppliers/:supplierId/agreements" element={<SupplierAgreements />} />
      <Route path="/agreements/:agreementId/products" element={<AgreementProducts />} />
      <Route path="/suppliers/:supplierId/report" element={<SupplierReport />} />
      <Route path="/all-product-value-table" element={<AllProductValueTable />} />
      <Route path="/all-products-value-table" element={<AllProductsValueTable />} />
      <Route path="/warehouse-reports" element={<WarehouseReportsPage />} />
      <Route path="/advanced-reports" element={<AdvancedReportsPage />} />
      <Route path="/comprehensive-reports" element={<ComprehensiveReportsPage />} />
      <Route path="/bonus-rate" element={<BonusRateTable />} />
      <Route path="/money-actions" element={<MoneyActionsLayout />} />
      <Route path="/money-actions/debts" element={<EmployeeList />} />
    </Routes>
  );
}
