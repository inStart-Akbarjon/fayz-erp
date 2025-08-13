const ProductCategory = require('../../models/productModel/productCategory');
const { validationResult } = require('express-validator');

const getProductCategories = async (req, res) => {
  try {
    const productCategories = await ProductCategory.find();
    res.status(200).json(productCategories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createProductCategory = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  const { category, categorySymbol } = req.body;
  const productCategory = new ProductCategory({ category, categorySymbol });
  await productCategory.save();
  res.status(201).json(productCategory);
};

module.exports = { getProductCategories, createProductCategory };