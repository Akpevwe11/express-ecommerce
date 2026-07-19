const { Product } = require('../models/Product');
const { Category } = require('../models/Category');
const { AppError } = require('../utils/AppError');
const { slugify } = require('../utils/slugify');
const { parsePagination, buildMeta } = require('../utils/pagination');

async function list(query, { includeInactive = false } = {}) {
  const { page, limit, skip, sort } = parsePagination(query);
  const filter = {};

  if (!includeInactive) {
    filter.isActive = true;
  } else if (query.isActive !== undefined) {
    filter.isActive = query.isActive === 'true';
  }

  if (query.category) {
    filter.category = query.category;
  }

  if (query.q) {
    filter.$text = { $search: query.q };
  }

  const [items, total] = await Promise.all([
    Product.find(filter).populate('category', 'name slug').sort(sort).skip(skip).limit(limit),
    Product.countDocuments(filter),
  ]);

  return { items, meta: buildMeta({ page, limit, total }) };
}

async function getById(id) {
  const product = await Product.findById(id).populate('category', 'name slug');
  if (!product) {
    throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
  }
  return product;
}

async function create(data) {
  const category = await Category.findById(data.category);
  if (!category || !category.isActive) {
    throw new AppError('Category not found', 404, 'CATEGORY_NOT_FOUND');
  }

  const slug = data.slug || slugify(data.name);
  return Product.create({ ...data, slug });
}

async function update(id, data) {
  const product = await Product.findById(id);
  if (!product) {
    throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
  }

  if (data.category) {
    const category = await Category.findById(data.category);
    if (!category || !category.isActive) {
      throw new AppError('Category not found', 404, 'CATEGORY_NOT_FOUND');
    }
  }

  if (data.name && !data.slug) {
    data.slug = slugify(data.name);
  }

  Object.assign(product, data);
  await product.save();
  return product.populate('category', 'name slug');
}

async function softDelete(id) {
  const product = await Product.findByIdAndUpdate(
    id,
    { isActive: false },
    { new: true }
  );
  if (!product) {
    throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
  }
  return product;
}

module.exports = { list, getById, create, update, softDelete };
