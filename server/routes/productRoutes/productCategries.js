const express = require('express');
const { getProductCategories, createProductCategory } = require('../../controllers/productController/productCategoryController');
const router = express.Router();

router.get('/', getProductCategories);
router.post('/', createProductCategory);

module.exports = router;
  