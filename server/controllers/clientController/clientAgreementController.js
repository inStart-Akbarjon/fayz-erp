const ClientAgreement = require('../../models/clientModel/clientAgreement');

exports.createClientAgreement = async (req, res) => {
  try {
    const agreement = await ClientAgreement.create(req.body);
    res.status(201).json(agreement);
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при создании договорённости клиента', error });
  }
};

exports.getClientAgreements = async (req, res) => {
  try {
    const filter = {};
    if (req.query.clientId) {
      filter.clientId = req.query.clientId;
    }
    const agreements = await ClientAgreement.find(filter).sort({ agreementDate: -1 });
    res.json(agreements);
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при получении договорённостей клиента', error });
  }
};

exports.updateClientAgreement = async (req, res) => {
  try {
    const agreement = await ClientAgreement.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!agreement) return res.status(404).json({ message: 'Договорённость не найдена' });
    res.json(agreement);
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при обновлении договорённости', error });
  }
};

exports.deleteClientAgreement = async (req, res) => {
  try {
    const agreement = await ClientAgreement.findByIdAndDelete(req.params.id);
    if (!agreement) return res.status(404).json({ message: 'Договорённость не найдена' });
    res.json({ message: 'Договорённость удалена' });
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при удалении договорённости', error });
  }
};
