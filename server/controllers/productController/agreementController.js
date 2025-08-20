const Agreement = require("../../models/productModel/agreement")
const ProductStock = require("../../models/productModel/productStock")
const AgreementPayment = require("../../models/productModel/agreementPayment")

// Создание договорённости
exports.createAgreement = async (req, res) => {
  try {
    // Initialize empty maps for currency calculations if not provided
    if (!req.body.totalAmount) req.body.totalAmount = {}
    if (!req.body.paidAmount) req.body.paidAmount = {}
    if (!req.body.remainingDebt) req.body.remainingDebt = {}

    // If there are product stocks associated with this agreement, calculate totals by currency
    if (req.body.stocks && Array.isArray(req.body.stocks)) {
      const totalAmountByCurrency = req.body.stocks.reduce((acc, stock) => {
        const price = parseFloat(stock.price ?? 0)
        const quantity = parseFloat(stock.quantity ?? 0)
        const currency = stock.currency

        if (!acc[currency]) {
          acc[currency] = 0
        }
        acc[currency] += price * quantity
        return acc
      }, {})

      // Set totalAmount map and remainingDebt map (initially same as totalAmount)
      req.body.totalAmount = totalAmountByCurrency
      req.body.remainingDebt = { ...totalAmountByCurrency }
    }

    const agreement = await Agreement.create(req.body)
    res.status(201).json(agreement)
  } catch (error) {
    res
      .status(500)
      .json({ message: "Ошибка при создании договорённости", error })
  }
}

// Получение договорённостей (можно по поставщику)

// Get a single agreement by ID
exports.getAgreementById = async (req, res) => {
  try {
    const { id } = req.params
    const agreement = await Agreement.findById(id)

    if (!agreement) {
      return res.status(404).json({ message: "Agreement not found" })
    }

    // Get associated products and payments
    const stocks = await ProductStock.find({ agreementId: agreement._id })
    const payments = await AgreementPayment.find({ agreementId: agreement._id })

    // Calculate totals by currency
    const totalAmountByCurrency = stocks.reduce((acc, stock) => {
      const priceForTon = parseFloat(stock.priceForTon ?? 0)
      const weight = parseFloat(stock.weight ?? 0)
      const currency = stock.currency

      if (!acc[currency]) {
        acc[currency] = 0
      }
      acc[currency] += priceForTon * (weight / 1000)
      return acc
    }, {})

    // Calculate payments by currency
    const paidAmountByCurrency = payments.reduce((acc, payment) => {
      const amount = parseFloat(payment.amount ?? 0)
      const currency = payment.currency

      if (!acc[currency]) {
        acc[currency] = 0
      }
      acc[currency] += amount
      return acc
    }, {})

    // Calculate remaining debt by currency
    const remainingDebtByCurrency = {}
    Object.keys(totalAmountByCurrency).forEach((currency) => {
      const total = totalAmountByCurrency[currency] || 0
      const paid = paidAmountByCurrency[currency] || 0
      remainingDebtByCurrency[currency] = total - paid
    })

    // Calculate total sum across all currencies for API backwards compatibility
    const totalAmount = Object.values(totalAmountByCurrency).reduce(
      (sum, val) => sum + val,
      0
    )
    const paidAmount = Object.values(paidAmountByCurrency).reduce(
      (sum, val) => sum + val,
      0
    )
    const remainingDebt = totalAmount - paidAmount

    const result = {
      ...agreement.toObject(),
      totalAmount,
      paidAmount,
      remainingDebt,
      totalAmountByCurrency,
      paidAmountByCurrency,
      remainingDebtByCurrency,
    }

    res.json(result)
  } catch (error) {
    res.status(500).json({ message: "Error fetching agreement", error })
  }
}

exports.updateAgreementDebt = async (agreementId, amount, currency) => {
  try {
    const agreement = await Agreement.findById(agreementId)
    if (!agreement) return false

    // Get current debt information
    const stocks = await ProductStock.find({ agreementId })
    const payments = await AgreementPayment.find({ agreementId })

    // Calculate totals by currency
    const totalAmountByCurrency = stocks.reduce((acc, stock) => {
      const price = parseFloat(stock.price ?? 0)
      const quantity = parseFloat(stock.quantity ?? 0)
      const stockCurrency = stock.currency

      if (!acc[stockCurrency]) {
        acc[stockCurrency] = 0
      }
      acc[stockCurrency] += price * quantity
      return acc
    }, {})

    // Calculate payments by currency (including the new payment)
    const paidAmountByCurrency = payments.reduce((acc, payment) => {
      const paymentAmount = parseFloat(payment.amount ?? 0)
      const paymentCurrency = payment.currency

      if (!acc[paymentCurrency]) {
        acc[paymentCurrency] = 0
      }
      acc[paymentCurrency] += paymentAmount
      return acc
    }, {})

    // Add the new payment amount to the calculation
    if (!paidAmountByCurrency[currency]) {
      paidAmountByCurrency[currency] = 0
    }
    paidAmountByCurrency[currency] += parseFloat(amount)

    // Calculate remaining debt by currency
    const remainingDebtByCurrency = {}
    Object.keys(totalAmountByCurrency).forEach((curr) => {
      const total = totalAmountByCurrency[curr] || 0
      const paid = paidAmountByCurrency[curr] || 0
      remainingDebtByCurrency[curr] = total - paid
    })

    // Update the agreement with new debt information
    await Agreement.findByIdAndUpdate(agreementId, {
      totalAmount: totalAmountByCurrency,
      paidAmount: paidAmountByCurrency,
      remainingDebt: remainingDebtByCurrency,
    })

    return true
  } catch (error) {
    console.error("Error updating agreement debt:", error)
    return false
  }
}

exports.getAgreements = async (req, res) => {
  try {
    const filter = {}
    if (req.query.supplierId) {
      filter.supplierId = req.query.supplierId
    }

    const agreements = await Agreement.find(filter).sort({ agreementDate: -1 })

    const results = await Promise.all(
      agreements.map(async (agreement) => {
        const stocks = await ProductStock.find({
          agreementId: agreement._id,
        }).populate("agreementId", "agreementNumber agreementDate")

        const payments = await AgreementPayment.find({
          agreementId: agreement._id,
        })

        // Calculate totals by currency
        const totalAmountByCurrency = stocks.reduce((acc, stock) => {
          const priceForTon = parseFloat(stock.priceForTon ?? 0)
          const weight = parseFloat(stock.weight ?? 0)
          const currency = stock.currency

          if (!acc[currency]) {
            acc[currency] = 0
          }
          acc[currency] += priceForTon * (weight / 1000)
          return acc
        }, {})

        // Calculate payments by currency
        const paidAmountByCurrency = payments.reduce((acc, payment) => {
          const amount = parseFloat(payment.amount ?? 0)
          const currency = payment.currency

          if (!acc[currency]) {
            acc[currency] = 0
          }
          acc[currency] += amount
          return acc
        }, {})

        // Calculate remaining debt by currency
        const remainingDebtByCurrency = {}
        Object.keys(totalAmountByCurrency).forEach((currency) => {
          const total = totalAmountByCurrency[currency] || 0
          const paid = paidAmountByCurrency[currency] || 0
          remainingDebtByCurrency[currency] = total - paid
        })

        // Calculate total sum across all currencies for API backwards compatibility
        const totalAmount = Object.values(totalAmountByCurrency).reduce(
          (sum, val) => sum + val,
          0
        )
        const paidAmount = Object.values(paidAmountByCurrency).reduce(
          (sum, val) => sum + val,
          0
        )
        const remainingDebt = totalAmount - paidAmount

        return {
          ...agreement.toObject(),
          totalAmount: totalAmount,
          paidAmount: paidAmount,
          remainingDebt: remainingDebt,
          // Add the currency-specific breakdowns
          totalAmountByCurrency,
          paidAmountByCurrency,
          remainingDebtByCurrency,
        }
      })
    )

    res.json(results)
  } catch (error) {
    res
      .status(500)
      .json({ message: "Ошибка при получении договорённостей", error })
  }
}
