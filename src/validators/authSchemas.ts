import { z } from "zod"

export const registerSchema = z.object({
  body: z.object({
    firstName: z.string().min(2).max(50),
    lastName: z.string().min(2).max(50),
    email: z.string().email(),
    password: z.string().min(8).max(128),
  }),
})

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(8).max(128),
  }),
})

export type RegisterInput = z.infer<typeof registerSchema>["body"]
export type LoginInput = z.infer<typeof loginSchema>["body"]
