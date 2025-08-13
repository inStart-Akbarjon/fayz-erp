const express = require("express")
const router = express.Router()
const controller = require("../../controllers/exchangeRateController/exchangeRateController")

router.post("/", controller.addOrUpdateExchangeRate)
router.get("/", controller.getExchangeRateByDate) // ?date=2025-07-18
router.get("/all", controller.getAllExchangeRates)
router.delete("/:id", controller.deleteExchangeRate)

module.exports = router
