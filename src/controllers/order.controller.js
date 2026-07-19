const orderService = require('../services/order.service');
const { asyncHandler } = require('../utils/asyncHandler');

const create = asyncHandler(async (req, res) => {
  const order = await orderService.createFromCart(req.user._id, req.body);
  res.status(201).json({ success: true, data: order });
});

const listMine = asyncHandler(async (req, res) => {
  const { items, meta } = await orderService.listMine(req.user._id, req.query);
  res.status(200).json({ success: true, data: items, meta });
});

const listAll = asyncHandler(async (req, res) => {
  const { items, meta } = await orderService.listAll(req.query);
  res.status(200).json({ success: true, data: items, meta });
});

const getById = asyncHandler(async (req, res) => {
  const order = await orderService.getById(req.params.id, {
    userId: req.user._id,
    isAdmin: req.user.role === 'admin',
  });
  res.status(200).json({ success: true, data: order });
});

const updateStatus = asyncHandler(async (req, res) => {
  const order = await orderService.updateStatus(req.params.id, req.body.status);
  res.status(200).json({ success: true, data: order });
});

module.exports = { create, listMine, listAll, getById, updateStatus };
