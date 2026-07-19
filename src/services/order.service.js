const { env } = require('../config/env');
const { Cart } = require('../models/Cart');
const { Order } = require('../models/Order');
const { Product } = require('../models/Product');
const { Payment } = require('../models/Payment');
const { AppError } = require('../utils/AppError');
const { parsePagination, buildMeta } = require('../utils/pagination');

const ALLOWED_TRANSITIONS = {
  pending: ['paid', 'cancelled'],
  paid: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

async function createFromCart(userId, { shippingAddress, shippingCents = 0 }) {
  const cart = await Cart.findOne({ user: userId });
  if (!cart || cart.items.length === 0) {
    throw new AppError('Cart is empty', 400, 'CART_EMPTY');
  }

  const orderItems = [];
  let subtotalCents = 0;
  const stockUpdates = [];

  for (const item of cart.items) {
    const product = await Product.findById(item.product);
    if (!product || !product.isActive) {
      throw new AppError('Product unavailable', 404, 'PRODUCT_NOT_FOUND');
    }
    if (product.stock < item.quantity) {
      throw new AppError(
        `Insufficient stock for ${product.name}`,
        409,
        'INSUFFICIENT_STOCK'
      );
    }

    stockUpdates.push({ product, quantity: item.quantity });
    subtotalCents += product.priceCents * item.quantity;
    orderItems.push({
      product: product._id,
      name: product.name,
      priceCents: product.priceCents,
      quantity: item.quantity,
    });
  }

  for (const { product, quantity } of stockUpdates) {
    const updated = await Product.findOneAndUpdate(
      { _id: product._id, stock: { $gte: quantity } },
      { $inc: { stock: -quantity } },
      { new: true }
    );
    if (!updated) {
      throw new AppError(
        `Insufficient stock for ${product.name}`,
        409,
        'INSUFFICIENT_STOCK'
      );
    }
  }

  const totalCents = subtotalCents + shippingCents;
  const order = await Order.create({
    user: userId,
    items: orderItems,
    shippingAddress,
    subtotalCents,
    shippingCents,
    totalCents,
    currency: env.currency,
    status: 'pending',
  });

  await Payment.create({
    order: order._id,
    amountCents: totalCents,
    currency: env.currency,
    provider: 'stub',
    status: 'pending',
  });

  cart.items = [];
  await cart.save();

  return order;
}

async function listMine(userId, query) {
  const { page, limit, skip, sort } = parsePagination(query);
  const filter = { user: userId };
  const [items, total] = await Promise.all([
    Order.find(filter).sort(sort).skip(skip).limit(limit),
    Order.countDocuments(filter),
  ]);
  return { items, meta: buildMeta({ page, limit, total }) };
}

async function listAll(query) {
  const { page, limit, skip, sort } = parsePagination(query);
  const filter = {};
  if (query.status) filter.status = query.status;

  const [items, total] = await Promise.all([
    Order.find(filter).populate('user', 'name email').sort(sort).skip(skip).limit(limit),
    Order.countDocuments(filter),
  ]);
  return { items, meta: buildMeta({ page, limit, total }) };
}

async function getById(id, { userId, isAdmin = false } = {}) {
  const order = await Order.findById(id).populate('user', 'name email');
  if (!order) {
    throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
  }
  if (!isAdmin && String(order.user._id || order.user) !== String(userId)) {
    throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
  }
  return order;
}

async function updateStatus(id, status) {
  const order = await Order.findById(id);
  if (!order) {
    throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
  }

  const allowed = ALLOWED_TRANSITIONS[order.status] || [];
  if (!allowed.includes(status)) {
    throw new AppError(
      `Cannot transition from ${order.status} to ${status}`,
      409,
      'INVALID_STATUS_TRANSITION'
    );
  }

  order.status = status;
  await order.save();

  if (status === 'paid') {
    await Payment.findOneAndUpdate(
      { order: order._id },
      { status: 'succeeded', providerRef: `stub_${Date.now()}` }
    );
  }

  if (status === 'cancelled') {
    await Payment.findOneAndUpdate({ order: order._id }, { status: 'failed' });
  }

  return order;
}

module.exports = { createFromCart, listMine, listAll, getById, updateStatus };
