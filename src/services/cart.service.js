const { Cart } = require('../models/Cart');
const { Product } = require('../models/Product');
const { AppError } = require('../utils/AppError');

async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ user: userId }).populate(
    'items.product',
    'name slug priceCents stock images isActive'
  );
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
    cart = await cart.populate('items.product', 'name slug priceCents stock images isActive');
  }
  return cart;
}

async function getCart(userId) {
  return getOrCreateCart(userId);
}

async function upsertItem(userId, { productId, quantity }) {
  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
  }
  if (product.stock < quantity) {
    throw new AppError('Insufficient stock', 409, 'INSUFFICIENT_STOCK');
  }

  const cart = await getOrCreateCart(userId);
  const existing = cart.items.find((item) => String(item.product._id || item.product) === productId);

  if (existing) {
    existing.quantity = quantity;
  } else {
    cart.items.push({ product: productId, quantity });
  }

  await cart.save();
  return cart.populate('items.product', 'name slug priceCents stock images isActive');
}

async function updateItem(userId, productId, quantity) {
  return upsertItem(userId, { productId, quantity });
}

async function removeItem(userId, productId) {
  const cart = await getOrCreateCart(userId);
  cart.items = cart.items.filter(
    (item) => String(item.product._id || item.product) !== productId
  );
  await cart.save();
  return cart.populate('items.product', 'name slug priceCents stock images isActive');
}

async function clearCart(userId) {
  const cart = await getOrCreateCart(userId);
  cart.items = [];
  await cart.save();
  return cart;
}

module.exports = { getCart, upsertItem, updateItem, removeItem, clearCart };
