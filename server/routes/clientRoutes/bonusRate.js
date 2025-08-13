const express = require('express');
const router = express.Router();
const { addBonusRate, getBonusRates, updateBonusRate, deleteBonusRate } = require('../../controllers/clientController/bonusRateController');

router.post('/', addBonusRate);
router.get('/', getBonusRates);
router.put('/:id', updateBonusRate)
router.delete('/:id', deleteBonusRate)


module.exports = router;
