const { z } = require('zod');

const objectId = z.string().regex(/^[a-fA-F0-9]{24}$/, 'Invalid ObjectId');

const createProductSchema = z.object({
  body: z.object({
    name: z.string().min(1).max(200),
    slug: z.string().min(1).max(220).optional(),
    description: z.string().max(5000).optional(),
    priceCents: z.number().int().min(0),
    stock: z.number().int().min(0).optional(),
    images: z.array(z.string().url()).optional(),
    category: objectId,
    isActive: z.boolean().optional(),
  }),
});

const updateProductSchema = z.object({
  params: z.object({ id: objectId }),
  body: z
    .object({
      name: z.string().min(1).max(200).optional(),
      slug: z.string().min(1).max(220).optional(),
      description: z.string().max(5000).optional(),
      priceCents: z.number().int().min(0).optional(),
      stock: z.number().int().min(0).optional(),
      images: z.array(z.string().url()).optional(),
      category: objectId.optional(),
      isActive: z.boolean().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field is required',
    }),
});

module.exports = { createProductSchema, updateProductSchema };
