const BonusRate = require("../../models/clientModel/bonusRate");

exports.addBonusRate = async (req, res) => {
  try {
    const { category, bonusPerUnit } = req.body;

    if (!category || bonusPerUnit == null) {
      return res.status(400).json({ message: 'Категория и ставка бонуса обязательны' });
    }

    const existing = await BonusRate.findOne({ category });

    if (existing) {
      return res.status(409).json({ message: 'Бонус для этой категории уже существует' });
    }

    const bonusRate = new BonusRate({ category, bonusPerUnit });
    await bonusRate.save();

    res.status(201).json(bonusRate);
  } catch (err) {
    res.status(500).json({ message: 'Ошибка при добавлении ставки бонуса', error: err.message });
  }
};

// Получить все ставки бонуса
exports.getBonusRates = async (req, res) => {
  try {
    const bonusRates = await BonusRate.find();
    res.json(bonusRates);
  } catch (err) {
    res.status(500).json({ message: 'Ошибка при получении ставок бонуса', error: err.message });
  }
};

exports.updateBonusRate = async (req, res) => {
  const { id } = req.params
  const { category, bonusPerUnit } = req.body
  const updated = await BonusRate.findByIdAndUpdate(id, { category, bonusPerUnit }, { new: true })
  res.json(updated)
}

exports.deleteBonusRate = async (req, res) => {
  const { id } = req.params
  await BonusRate.findByIdAndDelete(id)
  res.json({ message: "Удалено" })
}
