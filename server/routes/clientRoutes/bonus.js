// routes/bonusRoutes.js
const express = require("express");
const router = express.Router();
const { getUnpaidBonuses, payBonus } = require("../../controllers/clientController/bonusController");

router.get("/unpaid", getUnpaidBonuses);
router.post("/pay", payBonus);

module.exports = router;
