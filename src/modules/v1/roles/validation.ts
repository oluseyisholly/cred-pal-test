/** @format */

import { z } from "zod"

export const roleIdSchema = z.object({
    id: z
        .string({ required_error: "id is required" })
        .min(1, "id cannot be empty"),
})

export const roleSchema = z
    .object({
        name: z
            .string({ required_error: "name is required" })
            .min(1, "name cannot be empty"),
        description: z.string({ required_error: "name is required" }),
        permission: z.array(z.any()),
    })
    .strict()

export const getRolesSchema = z
    .object({
        next: z.string().optional(),
        prev: z.string().optional(),
        limit: z.string().optional(),
        search: z.string().optional(),
    })
    .strict()
