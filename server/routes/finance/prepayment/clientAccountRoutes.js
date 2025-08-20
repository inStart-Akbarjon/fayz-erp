// routes/clientAccountRoutes.js
const express = require("express");
const router = express.Router();
const accountController = require("../../../controllers/finance/prepayment/clientAccountController");

router.post("/", accountController.createAccount);
router.get("/", accountController.getAccounts);
router.get("/:id", accountController.getAccountById);
router.delete("/:id", accountController.deleteAccount);

module.exports = router;
