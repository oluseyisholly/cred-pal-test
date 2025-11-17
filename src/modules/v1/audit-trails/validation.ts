/** @format */

import { z } from "zod"

export const fetchSchema = z
    .object({
        next: z.string().optional(),
        prev: z.string().optional(),
        limit: z.string().optional(),
        state: z.string().optional(),
        lga: z.string().optional(),
        facility: z.string().optional(),
        userId: z.string().optional(),
        search: z.string().optional(),
        fromDate: z.string().optional(),
        toDate: z.string().optional(),
    })
    .strict()
