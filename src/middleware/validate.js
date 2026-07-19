function validate(schema) {
  return (req, res, next) => {
    const parsed = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    if (!parsed.success) {
      return next(parsed.error);
    }

    const { body, params, query } = parsed.data;
    if (body !== undefined) req.body = body;
    if (params !== undefined) req.params = params;
    if (query !== undefined) req.query = query;

    return next();
  };
}

module.exports = { validate };
