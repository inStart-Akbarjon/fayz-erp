// Утилиты для работы с валютами в отчетах

// Список поддерживаемых валют
export const SUPPORTED_CURRENCIES = ['TJS', 'USD', 'RUB', 'EUR', 'KZT', 'UZS'];

// Символы валют
export const CURRENCY_SYMBOLS = {
  TJS: '₸',
  USD: '$',
  RUB: '₽',
  EUR: '€',
  KZT: '₸',
  UZS: 'сум'
};

// Форматирование суммы с валютой
export const formatCurrency = (amount, currency = 'TJS') => {
  if (amount === null || amount === undefined) return '0';
  
  const symbol = CURRENCY_SYMBOLS[currency] || currency;
  const formattedAmount = Number(amount).toLocaleString('ru-RU', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  });
  
  return `${formattedAmount} ${symbol}`;
};

// Группировка сумм по валютам
export const groupByCurrency = (items, amountField = 'amount', currencyField = 'currency') => {
  const grouped = {};
  
  items.forEach(item => {
    const currency = item[currencyField] || 'TJS';
    const amount = Number(item[amountField]) || 0;
    
    if (!grouped[currency]) {
      grouped[currency] = 0;
    }
    grouped[currency] += amount;
  });
  
  return grouped;
};

// Создание объекта с суммами по валютам
export const createCurrencySummary = (items, amountField = 'amount', currencyField = 'currency') => {
  const grouped = groupByCurrency(items, amountField, currencyField);
  
  return Object.entries(grouped).map(([currency, amount]) => ({
    currency,
    amount,
    formatted: formatCurrency(amount, currency)
  }));
};

// Получение общей суммы в основной валюте (TJS)
export const getTotalInMainCurrency = (currencySummary, exchangeRates = {}) => {
  let total = 0;
  
  currencySummary.forEach(({ currency, amount }) => {
    if (currency === 'TJS') {
      total += amount;
    } else {
      const rate = exchangeRates[currency] || 1;
      total += amount * rate;
    }
  });
  
  return total;
};

// Форматирование таблицы с валютами
export const formatCurrencyTable = (data, amountFields = ['amount'], currencyField = 'currency') => {
  return data.map(item => {
    const formatted = { ...item };
    
    amountFields.forEach(field => {
      if (item[field] !== undefined) {
        const currency = item[currencyField] || 'TJS';
        formatted[`${field}Formatted`] = formatCurrency(item[field], currency);
      }
    });
    
    return formatted;
  });
};

// Создание компонента для отображения сумм по валютам
export const CurrencyDisplay = ({ amounts, className = '' }) => {
  if (!amounts || amounts.length === 0) {
    return <span className={className}>0 TJS</span>;
  }
  
  return (
    <div className={className}>
      {amounts.map(({ currency, amount, formatted }, index) => (
        <div key={currency} className="flex items-center gap-1">
          <span className="font-medium">{formatted}</span>
          {index < amounts.length - 1 && <span className="text-muted-foreground">+</span>}
        </div>
      ))}
    </div>
  );
};

// Создание компонента для отображения одной суммы с валютой
export const SingleCurrencyDisplay = ({ amount, currency = 'TJS', className = '' }) => {
  return (
    <span className={className}>
      {formatCurrency(amount, currency)}
    </span>
  );
};

// Утилита для агрегации данных с валютами в MongoDB
export const createCurrencyAggregation = (amountField, currencyField = 'currency') => {
  return [
    {
      $group: {
        _id: `$${currencyField}`,
        totalAmount: { $sum: `$${amountField}` },
        count: { $sum: 1 }
      }
    },
    {
      $project: {
        currency: '$_id',
        amount: '$totalAmount',
        count: 1,
        formatted: {
          $concat: [
            { $toString: { $round: ['$totalAmount', 2] } },
            ' ',
            { $ifNull: ['$_id', 'TJS'] }
          ]
        }
      }
    },
    {
      $sort: { currency: 1 }
    }
  ];
};

// Форматирование для графиков с валютами
export const formatChartDataWithCurrencies = (data, amountField, currencyField = 'currency') => {
  const grouped = groupByCurrency(data, amountField, currencyField);
  
  return Object.entries(grouped).map(([currency, amount]) => ({
    currency,
    amount,
    formatted: formatCurrency(amount, currency),
    color: getCurrencyColor(currency)
  }));
};

// Цвета для валют в графиках
export const getCurrencyColor = (currency) => {
  const colors = {
    TJS: '#0088FE',
    USD: '#00C49F',
    RUB: '#FFBB28',
    EUR: '#FF8042',
    KZT: '#8884D8',
    UZS: '#82ca9d'
  };
  
  return colors[currency] || '#8884D8';
};

// Валидация валюты
export const isValidCurrency = (currency) => {
  return SUPPORTED_CURRENCIES.includes(currency);
};

// Конвертация валют (базовая реализация)
export const convertCurrency = (amount, fromCurrency, toCurrency, exchangeRates = {}) => {
  if (fromCurrency === toCurrency) return amount;
  
  // Если нет курса обмена, возвращаем исходную сумму
  if (!exchangeRates[fromCurrency] && !exchangeRates[toCurrency]) {
    return amount;
  }
  
  // Конвертируем через основную валюту (TJS)
  let amountInTJS = amount;
  
  if (fromCurrency !== 'TJS') {
    const rate = exchangeRates[fromCurrency];
    if (rate) {
      amountInTJS = amount * rate;
    }
  }
  
  if (toCurrency === 'TJS') {
    return amountInTJS;
  }
  
  const targetRate = exchangeRates[toCurrency];
  if (targetRate) {
    return amountInTJS / targetRate;
  }
  
  return amount;
};