/** @format */

import { z } from "zod"

export const fetchSchema = z.object({
    plotId: z.string({ required_error: "adminId is required" }),
    investorId: z.string({ required_error: "investorId is required" }),
})
