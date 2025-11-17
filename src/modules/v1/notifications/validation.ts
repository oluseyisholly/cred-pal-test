/** @format */

import { z } from "zod"

export const readSchema = z.object({
    markAll: z.boolean().optional(),
    id: z.string().optional(),
}).strict()