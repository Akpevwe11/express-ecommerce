const express = require('express');
const productController = require('../controllers/product.controller');
const { protect, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { validateObjectId } = require('../middleware/validateObjectId');
const {
  createProductSchema,
  updateProductSchema,
} = require('../validators/product.validators');

const router = express.Router();

router.get('/', productController.list);
router.get('/:id', validateObjectId('id'), productController.getById);
router.post(
  '/',
  protect,
  authorize('admin'),
  validate(createProductSchema),
  productController.create
);
router.patch(
  '/:id',
  protect,
  authorize('admin'),
  validate(updateProductSchema),
  productController.update
);
router.delete(
  '/:id',
  protect,
  authorize('admin'),
  validateObjectId('id'),
  productController.remove
);

module.exports = router;
