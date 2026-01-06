const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const reportsRouter = require('./routes/reports');
const saleRoutes = require('./routes/clientRoutes/sales');
const productRoutes = require('./routes/productRoutes/products');
const supplierRoutes = require('./routes/productRoutes/suppliers');
const agreementRoutes = require('./routes/productRoutes/agreements');
const productStockRoutes = require('./routes/productRoutes/productStocks');
const agreementReportRoutes = require('./routes/productRoutes/agreementReport');
const agreementPaymentRoutes = require('./routes/agreementPaymentRoutes');
const clientRoutes = require('./routes/clientRoutes/client');
const clientAgreementRoutes = require('./routes/clientRoutes/clientAgreement');
const clientPaymentRoutes = require('./routes/clientRoutes/clientPayment');
const clientDebtRoutes = require('./routes/clientRoutes/clientDebt');
const productCategoryRoutes = require('./routes/productRoutes/productCategries');
const exchangeRateRoutes = require('./routes/exchangeRateRoutes/exchangeRate');
const warehouseReportRoutes = require('./routes/warehouseReportRoutes');
const bonusRoutes = require("./routes/clientRoutes/bonus");
const bonusRateRoutes = require('./routes/clientRoutes/bonusRate');
const employeeRoutes = require('./routes/finance/employee/employeeRoutes');
const employeeDebtRoutes = require('./routes/finance/employee/employeeDebtRoutes')
const expenseRoutes = require("./routes/finance/expenses/expenseRoutes");
const clientAccountRoutes = require("./routes/finance/prepayment/clientAccountRoutes");
const clientPrepaymentRoutes = require("./routes/finance/prepayment/clientPrepaymentRoutes");



dotenv.config();
connectDB();

const app = express();

app.use(express.json());
app.use(
  cors({
    origin: [
      'https://skirt-dumb-plays-librarian.trycloudflare.com',
      'http://localhost:3000',
      'http://localhost:5173',
      'http://localhost:5174',
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
)
app.use('/api/sales', saleRoutes);
app.use("/api/bonus", bonusRoutes);
app.use('/api/reports', reportsRouter);
app.use('/api/products', productRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/agreements', agreementRoutes);
app.use('/api/bonus-rate', bonusRateRoutes);
app.use('/api/productStocks', productStockRoutes);
app.use('/api/agreement-report', agreementReportRoutes);
app.use('/api/agreement-payments', agreementPaymentRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/client-agreements', clientAgreementRoutes);
app.use('/api/client-payments', clientPaymentRoutes);
app.use('/api/client-debts', clientDebtRoutes);
app.use('/api/product-categories', productCategoryRoutes);
app.use('/api/exchange-rates', exchangeRateRoutes);
app.use('/api/warehouse-reports', warehouseReportRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/employee-debts', employeeDebtRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/client-accounts", clientAccountRoutes);
app.use("/api/client-prepayments", clientPrepaymentRoutes);

app.get('/api/ping', (req, res) => {
  res.json({ message: 'API is working!' });
});

const PORT = process.env.PORT || 8081;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
