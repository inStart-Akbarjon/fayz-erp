const Agreement = require('../../models/productModel/agreement');

/**
 * Get summary totals for all agreements
 */
exports.getAllAgreementsSummary = async (req, res) => {
  try {
    // Fetch all agreements
    const agreements = await Agreement.find({});

    // Initialize summary objects for different currencies
    const totalAmount = {};
    const paidAmount = {};
    const remainingDebt = {};

    // Process each agreement
    agreements.forEach(agreement => {
      // Handle totalAmount
      if (agreement.totalAmountByCurrency) {
        // Use the ByCurrency field if available (new format)
        Object.entries(agreement.totalAmountByCurrency).forEach(([currency, amount]) => {
          if (!totalAmount[currency]) totalAmount[currency] = 0;
          totalAmount[currency] += parseFloat(amount || 0);
        });
      } else if (agreement.totalAmount && typeof agreement.totalAmount === 'object') {
        // Legacy format
        Object.entries(agreement.totalAmount).forEach(([currency, amount]) => {
          if (!totalAmount[currency]) totalAmount[currency] = 0;
          totalAmount[currency] += parseFloat(amount || 0);
        });
      }

      // Handle paidAmount
      if (agreement.paidAmountByCurrency) {
        // Use the ByCurrency field if available (new format)
        Object.entries(agreement.paidAmountByCurrency).forEach(([currency, amount]) => {
          if (!paidAmount[currency]) paidAmount[currency] = 0;
          paidAmount[currency] += parseFloat(amount || 0);
        });
      } else if (agreement.paidAmount && typeof agreement.paidAmount === 'object') {
        // Legacy format
        Object.entries(agreement.paidAmount).forEach(([currency, amount]) => {
          if (!paidAmount[currency]) paidAmount[currency] = 0;
          paidAmount[currency] += parseFloat(amount || 0);
        });
      }

      // Handle remainingDebt
      if (agreement.remainingDebtByCurrency) {
        // Use the ByCurrency field if available (new format)
        Object.entries(agreement.remainingDebtByCurrency).forEach(([currency, amount]) => {
          if (!remainingDebt[currency]) remainingDebt[currency] = 0;
          remainingDebt[currency] += parseFloat(amount || 0);
        });
      } else if (agreement.remainingDebt && typeof agreement.remainingDebt === 'object') {
        // Legacy format
        Object.entries(agreement.remainingDebt).forEach(([currency, amount]) => {
          if (!remainingDebt[currency]) remainingDebt[currency] = 0;
          remainingDebt[currency] += parseFloat(amount || 0);
        });
      }
    });

    // Return the consolidated data
    res.status(200).json({
      totalAmount: mapToObj(totalAmount),
      paidAmount: mapToObj(paidAmount),
      remainingDebt: mapToObj(remainingDebt),
      count: agreements.length
    });
  } catch (error) {
    console.error('Error fetching agreement summary:', error);
    res.status(500).json({ message: 'Ошибка при получении сводки по договорам', error: error.toString() });
  }
};

/**
 * Get summary totals for a specific supplier
 */
exports.getSupplierAgreementsSummary = async (req, res) => {
  try {
    const { supplierId } = req.params;

    if (!supplierId) {
      return res.status(400).json({ message: 'Идентификатор поставщика не указан' });
    }

    // Fetch agreements for this supplier
    const agreements = await Agreement.find({ supplierId });

    // Initialize summary objects for different currencies
    const totalAmount = {};
    const paidAmount = {};
    const remainingDebt = {};

    // Process each agreement
    agreements.forEach(agreement => {
      // Handle totalAmount
      if (agreement.totalAmountByCurrency) {
        // Use the ByCurrency field if available (new format)
        Object.entries(agreement.totalAmountByCurrency).forEach(([currency, amount]) => {
          if (!totalAmount[currency]) totalAmount[currency] = 0;
          totalAmount[currency] += parseFloat(amount || 0);
        });
      } else if (agreement.totalAmount && typeof agreement.totalAmount === 'object') {
        // Legacy format
        Object.entries(agreement.totalAmount).forEach(([currency, amount]) => {
          if (!totalAmount[currency]) totalAmount[currency] = 0;
          totalAmount[currency] += parseFloat(amount || 0);
        });
      }

      // Handle paidAmount
      if (agreement.paidAmountByCurrency) {
        // Use the ByCurrency field if available (new format)
        Object.entries(agreement.paidAmountByCurrency).forEach(([currency, amount]) => {
          if (!paidAmount[currency]) paidAmount[currency] = 0;
          paidAmount[currency] += parseFloat(amount || 0);
        });
      } else if (agreement.paidAmount && typeof agreement.paidAmount === 'object') {
        // Legacy format
        Object.entries(agreement.paidAmount).forEach(([currency, amount]) => {
          if (!paidAmount[currency]) paidAmount[currency] = 0;
          paidAmount[currency] += parseFloat(amount || 0);
        });
      }

      // Handle remainingDebt
      if (agreement.remainingDebtByCurrency) {
        // Use the ByCurrency field if available (new format)
        Object.entries(agreement.remainingDebtByCurrency).forEach(([currency, amount]) => {
          if (!remainingDebt[currency]) remainingDebt[currency] = 0;
          remainingDebt[currency] += parseFloat(amount || 0);
        });
      } else if (agreement.remainingDebt && typeof agreement.remainingDebt === 'object') {
        // Legacy format
        Object.entries(agreement.remainingDebt).forEach(([currency, amount]) => {
          if (!remainingDebt[currency]) remainingDebt[currency] = 0;
          remainingDebt[currency] += parseFloat(amount || 0);
        });
      }
    });

    // Return the consolidated data
    res.status(200).json({
      supplierId,
      totalAmount: mapToObj(totalAmount),
      paidAmount: mapToObj(paidAmount),
      remainingDebt: mapToObj(remainingDebt),
      count: agreements.length
    });
  } catch (error) {
    console.error('Error fetching supplier agreement summary:', error);
    res.status(500).json({ message: 'Ошибка при получении сводки по договорам поставщика', error: error.toString() });
  }
};

function mapToObj(map) {
  if (!map) return {};
  // Native Map
  if (map instanceof Map) {
    return Object.fromEntries(map.entries());
  }
  // Mongoose Map (has get/set/entries)
  if (typeof map.get === 'function' && typeof map.set === 'function' && typeof map.entries === 'function') {
    return Object.fromEntries(Array.from(map.entries()));
  }
  if (typeof map === 'object' && !(map instanceof Array)) {
    return { ...map };
  }
  return {};
}
