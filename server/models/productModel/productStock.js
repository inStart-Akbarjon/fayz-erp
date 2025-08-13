const { useUniqueId } = require('@dnd-kit/utilities')
const mongoose = require('mongoose')

const productStockSchema = new mongoose.Schema({
    // Общие характеристики
    agreementId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Agreement',
        required: true,
    },
    category: { type: String, required: true },
    productUniqueKey: { type: String, unique: true, required: true },

    // Количественные характеристики
    quantity: { type: Number, required: true },
    remaining: { type: Number, required: true },
    unit: { type: String, required: true },

    // Денежные характеристики
    price: { type: Number, required: true },
    currency: { type: String, enum: ['USD', 'RUB', 'TJS'], required: true },
    exchangeRate: { type: Number, required: false },

    // Характеристики рулона
    width: { type: Number },
    thickness: { type: Number },
    color: { type: String, required: false },
    weight: { type: Number },
    description: { type: String },
    createdAt: { type: Date, default: Date.now },
    status: { type: String, enum: ['active', 'blocked'], default: 'active' },
    priceForTon: { type: Number, required: false },
    surface: { type: String, required: false },

    // Дополнительные поля для отчетов
    minStockLevel: { type: Number, default: 0 }, // Минимальный уровень остатка
    maxStockLevel: { type: Number, default: 0 }, // Максимальный уровень остатка
    reorderPoint: { type: Number, default: 0 }, // Точка перезаказа
    shelfLife: { type: Number, default: 0 }, // Срок годности в днях
    location: { type: String, default: '' }, // Место хранения на складе
    lastInventoryDate: { type: Date }, // Дата последней инвентаризации
    lastMovementDate: { type: Date }, // Дата последнего движения
    turnoverRate: { type: Number, default: 0 }, // Коэффициент оборачиваемости
    daysInStock: { type: Number, default: 0 }, // Дней на складе

    // Дополнительные поля для финансового анализа
    averageCost: { type: Number, default: 0 }, // Средняя себестоимость
    marketValue: { type: Number, default: 0 }, // Рыночная стоимость
    depreciationRate: { type: Number, default: 0 }, // Норма амортизации
    insuranceValue: { type: Number, default: 0 }, // Страховая стоимость
    customsValue: { type: Number, default: 0 }, // Таможенная стоимость

    // Поля для аналитики
    demandForecast: { type: Number, default: 0 }, // Прогноз спроса
    seasonalFactor: { type: Number, default: 1 }, // Сезонный коэффициент
    priceVolatility: { type: Number, default: 0 }, // Волатильность цены
    supplierRating: { type: Number, default: 0 }, // Рейтинг поставщика
    qualityScore: { type: Number, default: 0 }, // Оценка качества

    // Поля для логистики
    leadTime: { type: Number, default: 0 }, // Время поставки (дни)
    safetyStock: { type: Number, default: 0 }, // Страховой запас
    economicOrderQuantity: { type: Number, default: 0 }, // Экономичный размер заказа
    carryingCost: { type: Number, default: 0 }, // Стоимость хранения
    orderingCost: { type: Number, default: 0 }, // Стоимость заказа
})

const ProductStock = mongoose.model('ProductStock', productStockSchema)
module.exports = ProductStock
