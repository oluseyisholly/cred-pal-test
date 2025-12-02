/** @format */

import { z } from "zod"
import { BottleTypes, ScheduleStatus1 } from "../../../enums"

export const createSchema = z.object({
    // userId: z.string().uuid(),

    pickUpDate: z.string().refine(val => !Number.isNaN(Date.parse(val)), {
        message: "Invalid date format",
    }),
    pickUpTime: z.string(), // "14:30"

    address: z.string().min(3, "Address is too short"),

    // status: z.nativeEnum(ScheduleStatus).optional(),

    items: z
        .array(
            z.object({
                item: z.nativeEnum(BottleTypes).optional(), // use BottleTypes?
                quantity: z.number().int().positive(),
            })
        )
        .min(1, "At least one item is required"),
})

export const assignPickUpScheduleSchema = z.object({
    driverId: z.string().uuid({
        message: "driverId must be a valid UUID",
    }),
})

export const GetPickUpSchedulequery = z.object({
    status: z.nativeEnum(ScheduleStatus1).optional(),
})
