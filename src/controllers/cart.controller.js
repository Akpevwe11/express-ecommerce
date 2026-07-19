const cartService = require('../services/cart.service');
const { asyncHandler } = require('../utils/asyncHandler');

const getCart = asyncHandler(async (req, res) => {
  const cart = await cartService.getCart(req.user._id);
  res.status(200).json({ success: true, data: cart });
});

const upsertItem = asyncHandler(async (req, res) => {
  const cart = await cartService.upsertItem(req.user._id, req.body);
  res.status(200).json({ success: true, data: cart });
});

const updateItem = asyncHandler(async (req, res) => {
  const cart = await cartService.updateItem(
    req.user._id,
    req.params.productId,
    req.body.quantity
  );
  res.status(200).json({ success: true, data: cart });
});

const removeItem = asyncHandler(async (req, res) => {
  const cart = await cartService.removeItem(req.user._id, req.params.productId);
  res.status(200).json({ success: true, data: cart });
});

const clear = asyncHandler(async (req, res) => {
  const cart = await cartService.clearCart(req.user._id);
  res.status(200).json({ success: true, data: cart });
});

module.exports = { getCart, upsertItem, updateItem, removeItem, clear };
