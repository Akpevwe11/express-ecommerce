const { Payment } = require('../models/Payment');
const { Order } = require('../models/Order');
const { AppError } = require('../utils/AppError');

async function getByOrderId(orderId, { userId, isAdmin = false } = {}) {
  const order = await Order.findById(orderId);
  if (!order) {
    throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
  }

  if (!isAdmin && String(order.user) !== String(userId)) {
    throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
  }

  const payment = await Payment.findOne({ order: orderId });
  if (!payment) {
    throw new AppError('Payment not found', 404, 'PAYMENT_NOT_FOUND');
  }

  return payment;
}

/** Stub checkout: marks payment succeeded and order paid */
async function confirmStubPayment(orderId, userId) {
  const order = await Order.findById(orderId);
  if (!order) {
    throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
  }
  if (String(order.user) !== String(userId)) {
    throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
  }
  if (order.status !== 'pending') {
    throw new AppError('Order is not awaiting payment', 409, 'INVALID_ORDER_STATE');
  }

  const payment = await Payment.findOne({ order: orderId });
  if (!payment) {
    throw new AppError('Payment not found', 404, 'PAYMENT_NOT_FOUND');
  }

  payment.status = 'succeeded';
  payment.providerRef = `stub_${Date.now()}`;
  await payment.save();

  order.status = 'paid';
  await order.save();

  return { order, payment };
}

module.exports = { getByOrderId, confirmStubPayment };
