const express = require('express');
const cartController = require('../controllers/cart.controller');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { validateObjectId } = require('../middleware/validateObjectId');
const {
  upsertCartItemSchema,
  updateCartItemSchema,
} = require('../validators/cart.validators');

const router = express.Router();

router.use(protect);

router.get('/', cartController.getCart);
router.post('/items', validate(upsertCartItemSchema), cartController.upsertItem);
router.patch(
  '/items/:productId',
  validate(updateCartItemSchema),
  cartController.updateItem
);
router.delete(
  '/items/:productId',
  validateObjectId('productId'),
  cartController.removeItem
);
router.delete('/', cartController.clear);

module.exports = router;
