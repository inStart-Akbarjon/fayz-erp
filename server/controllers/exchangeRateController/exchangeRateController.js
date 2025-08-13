const ExchangeRate = require("../../models/ExchangeRate/ExchangeRate")

// Добавить или обновить курс на дату
exports.addOrUpdateExchangeRate = async (req, res) => {
  try {
    const { date, USD, RUB, EUR, UZS } = req.body

    if (!date || !USD) {
      return res.status(400).json({ message: "Все поля обязательны" })
    }

    // Жёсткая валидация: если курс на эту дату уже есть, не добавлять
    const existing = await ExchangeRate.findOne({ date });
    if (existing) {
      return res.status(400).json({ message: "Курс на эту дату уже существует. Невозможно добавить курс дважды в день." });
    }

    const rate = await ExchangeRate.create({ date, USD, RUB, EUR, UZS });

    res.status(200).json(rate)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// Получить курс по дате
exports.getExchangeRateByDate = async (req, res) => {
  try {
    const { date } = req.query

    if (!date) {
      return res.status(400).json({ message: "Дата обязательна" })
    }

    const rate = await ExchangeRate.findOne({ date });

    if (!rate) {
      return res.status(404).json({ message: "Курс на эту дату не найден" })
    }

    res.json(rate)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// Получить все курсы
exports.getAllExchangeRates = async (req, res) => {
  try {
    const rates = await ExchangeRate.find().sort({ date: -1 })
    res.json(rates)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// Удалить курс по ID
exports.deleteExchangeRate = async (req, res) => {
  try {
    const { id } = req.params

    const result = await ExchangeRate.findByIdAndDelete(id)

    if (!result) {
      return res.status(404).json({ message: "Курс не найден" })
    }

    res.json({ message: "Курс удалён" })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}
