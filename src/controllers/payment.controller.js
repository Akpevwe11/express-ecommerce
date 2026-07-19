const paymentService = require('../services/payment.service');
const { asyncHandler } = require('../utils/asyncHandler');

const getByOrder = asyncHandler(async (req, res) => {
  const payment = await paymentService.getByOrderId(req.params.orderId, {
    userId: req.user._id,
    isAdmin: req.user.role === 'admin',
  });
  res.status(200).json({ success: true, data: payment });
});

const confirmStub = asyncHandler(async (req, res) => {
  const result = await paymentService.confirmStubPayment(
    req.params.orderId,
    req.user._id
  );
  res.status(200).json({ success: true, data: result });
});

module.exports = { getByOrder, confirmStub };
