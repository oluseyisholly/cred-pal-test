/** @format */

import { z } from "zod"

const hhmmRegex = /^([01]\d|2[0-3]):([0-5]\d)$/

// Helper: compare "HH:mm" strings safely
const toMinutes = (t: string) => {
    const [h, m] = t.split(":").map(Number)
    return h * 60 + m
}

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

    districtId: z
        .string({
            required_error: "districtId is required",
            invalid_type_error: "districtId must be a string",
        })
        .uuid("districtId must be a valid UUID"),

    items: z
        .array(
            z.object({
                time: z.string().regex(hhmmRegex, {
                    message: "time must be in HH:mm (24-hour) format.",
                }),
                latestTime: z.string().regex(hhmmRegex, {
                    message: "latestTime must be in HH:mm (24-hour) format.",
                }),
            })
        )
        .nonempty("At least one pickup time is required.")
        .superRefine((items, ctx) => {
            // 1) latestTime must be after time (latestTime <= time)
            items.forEach((it, index) => {
                if (toMinutes(it.latestTime) < toMinutes(it.time)) {
                    ctx.addIssue({
                        code: z.ZodIssueCode.custom,
                        path: [index, "latestTime"],
                        message: "latestTime must be after or equal to time.",
                    })
                }
            })

            // 2) No duplicate "time" values (adjust if you want a different uniqueness rule)
            const seen = new Set<string>()
            items.forEach((it, index) => {
                if (seen.has(it.time)) {
                    ctx.addIssue({
                        code: z.ZodIssueCode.custom,
                        path: [index, "time"],
                        message: "Duplicate pickup times are not allowed.",
                    })
                }
                seen.add(it.time)
            })
        }),
})
