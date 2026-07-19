const express = require('express');
const paymentController = require('../controllers/payment.controller');
const { protect } = require('../middleware/auth');
const { validateObjectId } = require('../middleware/validateObjectId');

const router = express.Router();

router.use(protect);

router.get(
  '/orders/:orderId',
  validateObjectId('orderId'),
  paymentController.getByOrder
);
router.post(
  '/orders/:orderId/confirm',
  validateObjectId('orderId'),
  paymentController.confirmStub
);

module.exports = router;
