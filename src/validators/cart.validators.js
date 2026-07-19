const { z } = require('zod');

const objectId = z.string().regex(/^[a-fA-F0-9]{24}$/, 'Invalid ObjectId');

const upsertCartItemSchema = z.object({
  body: z.object({
    productId: objectId,
    quantity: z.number().int().min(1).max(100),
  }),
});

const updateCartItemSchema = z.object({
  params: z.object({ productId: objectId }),
  body: z.object({
    quantity: z.number().int().min(1).max(100),
  }),
});

module.exports = { upsertCartItemSchema, updateCartItemSchema };
