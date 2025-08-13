const mongoose = require('mongoose');

const saleSchema = new mongoose.Schema({
  productStockId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ProductStock',
    required: true
  },
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client',
    required: true
  },
  clientAgreementId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ClientAgreement',
    required: true
  },
  quantity: { type: Number, required: true },
  unit: { type: String, required: true },

  salePriceTJS: { type: Number, required: true },
  saleExchangeRate: { type: Number, required: true },
  currency: {
    type: String,
    enum: ['USD', 'RUB', 'TJS'],
    required: true
  },
  category: { type: String, required: true },
  productUniqueKey: { type: String, required: true },
  salePricePerCurrency: { type: Number },
  costPricePerCurrency: { type: Number },
  revenuePerCurrency: { type: Number },
  revenueTJS: { type: Number },
  requiredBuyBack: { type: Number },
  createdAt: { type: Date, default: Date.now },
  description: { type: String, required: false},
  tileQuantity: { type: Number, required: false },
  
  // Дополнительные поля для аналитики
  profitMargin: { type: Number, default: 0 }, // Маржа прибыли в процентах
  costOfGoodsSold: { type: Number, default: 0 }, // Себестоимость проданных товаров
  grossProfit: { type: Number, default: 0 }, // Валовая прибыль
  netProfit: { type: Number, default: 0 }, // Чистая прибыль
  discountAmount: { type: Number, default: 0 }, // Сумма скидки
  discountPercentage: { type: Number, default: 0 }, // Процент скидки
  paymentMethod: { type: String, enum: ['cash', 'card', 'transfer', 'credit'], default: 'cash' },
  paymentStatus: { type: String, enum: ['paid', 'partial', 'pending'], default: 'paid' },
  salesChannel: { type: String, enum: ['direct', 'online', 'wholesale', 'retail'], default: 'direct' },
  salesPerson: { type: String, default: '' }, // Продавец
  notes: { type: String, default: '' }, // Примечания
  
  // Дополнительные поля для финансового анализа
  taxAmount: { type: Number, default: 0 }, // Сумма налогов
  taxRate: { type: Number, default: 0 }, // Ставка налога
  shippingCost: { type: Number, default: 0 }, // Стоимость доставки
  handlingCost: { type: Number, default: 0 }, // Стоимость обработки
  commissionAmount: { type: Number, default: 0 }, // Сумма комиссии
  commissionRate: { type: Number, default: 0 }, // Ставка комиссии
  
  // Поля для аналитики продаж
  customerSatisfaction: { type: Number, default: 0 }, // Удовлетворенность клиента
  returnReason: { type: String, default: '' }, // Причина возврата
  warrantyPeriod: { type: Number, default: 0 }, // Период гарантии
  repeatPurchase: { type: Boolean, default: false }, // Повторная покупка
  customerLifetimeValue: { type: Number, default: 0 }, // Пожизненная ценность клиента
  
  // Поля для маркетинга
  campaignId: { type: String, default: '' }, // ID маркетинговой кампании
  referralSource: { type: String, default: '' }, // Источник привлечения
  customerSegment: { type: String, default: '' }, // Сегмент клиента
  purchaseFrequency: { type: Number, default: 0 }, // Частота покупок
  averageOrderValue: { type: Number, default: 0 }, // Средний чек
});

module.exports = mongoose.model('Sale', saleSchema);
