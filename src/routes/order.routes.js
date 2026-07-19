const express = require('express');
const rateLimit = require('express-rate-limit');
const orderController = require('../controllers/order.controller');
const { protect, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { validateObjectId } = require('../middleware/validateObjectId');
const {
  createOrderSchema,
  updateOrderStatusSchema,
} = require('../validators/order.validators');
const { env } = require('../config/env');

const router = express.Router();

const checkoutLimiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  max: env.authRateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
});

router.use(protect);

router.post('/', checkoutLimiter, validate(createOrderSchema), orderController.create);
router.get('/me', orderController.listMine);
router.get('/', authorize('admin'), orderController.listAll);
router.get('/:id', validateObjectId('id'), orderController.getById);
router.patch(
  '/:id/status',
  authorize('admin'),
  validate(updateOrderStatusSchema),
  orderController.updateStatus
);

module.exports = router;
