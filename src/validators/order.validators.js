const { z } = require('zod');

const objectId = z.string().regex(/^[a-fA-F0-9]{24}$/, 'Invalid ObjectId');

const shippingAddressSchema = z.object({
  fullName: z.string().min(1),
  line1: z.string().min(1),
  line2: z.string().optional(),
  city: z.string().min(1),
  state: z.string().min(1),
  postalCode: z.string().min(1),
  country: z.string().min(1),
});

const createOrderSchema = z.object({
  body: z.object({
    shippingAddress: shippingAddressSchema,
    shippingCents: z.number().int().min(0).optional(),
  }),
});

const updateOrderStatusSchema = z.object({
  params: z.object({ id: objectId }),
  body: z.object({
    status: z.enum(['pending', 'paid', 'shipped', 'delivered', 'cancelled']),
  }),
});

module.exports = { createOrderSchema, updateOrderStatusSchema };
