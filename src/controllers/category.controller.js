const categoryService = require('../services/category.service');
const { asyncHandler } = require('../utils/asyncHandler');

const list = asyncHandler(async (req, res) => {
  const { items, meta } = await categoryService.list(req.query);
  res.status(200).json({ success: true, data: items, meta });
});

const getById = asyncHandler(async (req, res) => {
  const category = await categoryService.getById(req.params.id);
  res.status(200).json({ success: true, data: category });
});

const create = asyncHandler(async (req, res) => {
  const category = await categoryService.create(req.body);
  res.status(201).json({ success: true, data: category });
});

const update = asyncHandler(async (req, res) => {
  const category = await categoryService.update(req.params.id, req.body);
  res.status(200).json({ success: true, data: category });
});

const remove = asyncHandler(async (req, res) => {
  await categoryService.softDelete(req.params.id);
  res.status(204).send();
});

module.exports = { list, getById, create, update, remove };
