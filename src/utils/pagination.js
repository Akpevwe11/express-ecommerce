const MAX_LIMIT = 100;

function parsePagination(query = {}) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(MAX_LIMIT, Math.max(1, Number(query.limit) || 20));
  const skip = (page - 1) * limit;

  let sort = { createdAt: -1 };
  if (typeof query.sort === 'string' && query.sort.trim()) {
    const field = query.sort.startsWith('-') ? query.sort.slice(1) : query.sort;
    const direction = query.sort.startsWith('-') ? -1 : 1;
    if (field) {
      sort = { [field]: direction };
    }
  }

  return { page, limit, skip, sort };
}

function buildMeta({ page, limit, total }) {
  return {
    page,
    limit,
    total,
    pages: Math.ceil(total / limit) || 0,
  };
}

module.exports = { parsePagination, buildMeta, MAX_LIMIT };
