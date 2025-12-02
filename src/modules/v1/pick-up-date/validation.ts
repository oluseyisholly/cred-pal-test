/** @format */

import { z } from "zod"

export const createSchema = z.object({
    date: z
        .string()
        .refine(val => !Number.isNaN(Date.parse(val)), {
            message: "Invalid date format. Must be a valid ISO date string.",
        })
        .refine(
            val => {
                const d = new Date(val)
                const today = new Date()
                today.setHours(0, 0, 0, 0)
                return d >= today
            },
            {
                message: "Date cannot be in the past.",
            }
        ),

    items: z
        .array(
            z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, {
                message: "Time must be in HH:mm (24-hour) format.",
            })
        )
        .nonempty("At least one pickup time is required.")
        .refine(
            arr => new Set(arr).size === arr.length,
            "Duplicate pickup times are not allowed."
        ),
})
