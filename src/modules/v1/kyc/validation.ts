/** @format */

import { z } from "zod"

export const createSchema = z.object({
    status: z.enum(['pending', 'approved', 'declined']).optional(),
    bvn: z.string().optional(),
    nin: z.string().optional(),
    photo: z.string().optional(),
    documents: z.array(z.object({ url: z.string(), type: z.enum(["international-passport", "proof-of-address", "photo"]), name: z.string().optional() })).optional(),
    nextofKin: z.object({ address: z.string(), relationship: z.string(), name: z.string().optional() }).optional(),
    employer: z.object({ address: z.string(), name: z.string(), email: z.string(), phoneNumber: z.string().optional() }).optional(),
})