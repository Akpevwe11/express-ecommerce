const productService = require('../services/product.service');
const { asyncHandler } = require('../utils/asyncHandler');

const list = asyncHandler(async (req, res) => {
  const includeInactive = req.user?.role === 'admin';
  const { items, meta } = await productService.list(req.query, { includeInactive });
  res.status(200).json({ success: true, data: items, meta });
});

const getById = asyncHandler(async (req, res) => {
  const product = await productService.getById(req.params.id);
  res.status(200).json({ success: true, data: product });
});

const create = asyncHandler(async (req, res) => {
  const product = await productService.create(req.body);
  res.status(201).json({ success: true, data: product });
});

const update = asyncHandler(async (req, res) => {
  const product = await productService.update(req.params.id, req.body);
  res.status(200).json({ success: true, data: product });
});

const remove = asyncHandler(async (req, res) => {
  await productService.softDelete(req.params.id);
  res.status(204).send();
});

module.exports = { list, getById, create, update, remove };
