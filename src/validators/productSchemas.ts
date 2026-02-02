import { z } from "zod"

export const productCreateSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(120),
    description: z.string().max(500).optional(),
    price: z.number().min(0),
    currency: z.string().length(3),
    inStock: z.boolean().optional(),
  }),
})

export const productUpdateSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(120).optional(),
    description: z.string().max(500).optional(),
    price: z.number().min(0).optional(),
    currency: z.string().length(3).optional(),
    inStock: z.boolean().optional(),
  }),
})

export const productListSchema = z.object({
  query: z.object({
    page: z.string().optional(),
    limit: z.string().optional(),
    q: z.string().optional(),
  }),
})

export const objectIdParamSchema = z.object({
  params: z.object({
    id: z.string(),
  }),
})

export type ProductCreateInput = z.infer<typeof productCreateSchema>["body"]
export type ProductUpdateInput = z.infer<typeof productUpdateSchema>["body"]
