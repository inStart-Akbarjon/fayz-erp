// routes/clientPrepaymentRoutes.js
const express = require("express");
const router = express.Router();
const prepaymentController = require("../../../controllers/finance/prepayment/clientPrepaymentController");

router.post("/", prepaymentController.createPrepayment);
router.get("/:accountId", prepaymentController.getPrepaymentsByAccount);
router.put("/:id", prepaymentController.updatePrepayment);
router.delete("/:id", prepaymentController.deletePrepayment);

module.exports = router;
