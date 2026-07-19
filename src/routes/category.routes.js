const express = require('express');
const categoryController = require('../controllers/category.controller');
const { protect, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { validateObjectId } = require('../middleware/validateObjectId');
const {
  createCategorySchema,
  updateCategorySchema,
} = require('../validators/category.validators');

const router = express.Router();

router.get('/', categoryController.list);
router.get('/:id', validateObjectId('id'), categoryController.getById);
router.post(
  '/',
  protect,
  authorize('admin'),
  validate(createCategorySchema),
  categoryController.create
);
router.patch(
  '/:id',
  protect,
  authorize('admin'),
  validate(updateCategorySchema),
  categoryController.update
);
router.delete(
  '/:id',
  protect,
  authorize('admin'),
  validateObjectId('id'),
  categoryController.remove
);

module.exports = router;
