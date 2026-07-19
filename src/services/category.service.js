const { Category } = require('../models/Category');
const { AppError } = require('../utils/AppError');
const { slugify } = require('../utils/slugify');
const { parsePagination, buildMeta } = require('../utils/pagination');

async function list(query) {
  const { page, limit, skip, sort } = parsePagination(query);
  const filter = {};
  if (query.isActive !== undefined) {
    filter.isActive = query.isActive === 'true';
  } else {
    filter.isActive = true;
  }

  const [items, total] = await Promise.all([
    Category.find(filter).sort(sort).skip(skip).limit(limit),
    Category.countDocuments(filter),
  ]);

  return { items, meta: buildMeta({ page, limit, total }) };
}

async function getById(id) {
  const category = await Category.findById(id);
  if (!category) {
    throw new AppError('Category not found', 404, 'CATEGORY_NOT_FOUND');
  }
  return category;
}

async function create(data) {
  const slug = data.slug || slugify(data.name);
  return Category.create({ ...data, slug });
}

async function update(id, data) {
  const category = await Category.findById(id);
  if (!category) {
    throw new AppError('Category not found', 404, 'CATEGORY_NOT_FOUND');
  }

  if (data.name && !data.slug) {
    data.slug = slugify(data.name);
  }

  Object.assign(category, data);
  await category.save();
  return category;
}

async function softDelete(id) {
  const category = await Category.findByIdAndUpdate(
    id,
    { isActive: false },
    { new: true }
  );
  if (!category) {
    throw new AppError('Category not found', 404, 'CATEGORY_NOT_FOUND');
  }
  return category;
}

module.exports = { list, getById, create, update, softDelete };
