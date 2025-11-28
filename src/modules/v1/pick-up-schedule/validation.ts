/** @format */

import { z } from "zod"
import { BottleTypes, ScheduleStatus } from "../../../enums"

export const createSchema = z.object({
    userId: z.string().uuid(),
    adminId: z.string().uuid().optional(),

    pickUpDate: z.string().refine(
        (val) => !Number.isNaN(Date.parse(val)),
        { message: "Invalid date format" }
    ),
    pickUpTime: z.string(), // "14:30"

    address: z.string().min(3, "Address is too short"),

    status: z.nativeEnum(ScheduleStatus).optional(),

    items: z
        .array(
            z.object({
                item: z.nativeEnum(BottleTypes).optional(), // use BottleTypes?
                quantity: z.number().int().positive(),
                costPerItem: z.number().positive(),
                description: z.string().optional(),
            })
        )
        .min(1, "At least one item is required"),
})
