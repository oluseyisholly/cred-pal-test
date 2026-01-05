/** @format */

import { z } from "zod"
import { BottleTypes, ScheduleStatus1 } from "../../../enums"

export const createSchema = z.object({
    // userId: z.string().uuid(),

    pickUpDate: z.string().refine(val => !Number.isNaN(Date.parse(val)), {
        message: "Invalid date format",
    }),
    pickUpTime: z.string(), // "14:30"

    latestPickUpTime: z.string(), // "14:30"


    address: z.string().min(3, "Address is too short"),

    // status: z.nativeEnum(ScheduleStatus).optional(),

    latitude: z
        .number({
            required_error: "Latitude is required",
            invalid_type_error: "Latitude must be a number",
        })
        .min(-90, "Latitude must be between -90 and 90")
        .max(90, "Latitude must be between -90 and 90"),

    longitude: z
        .number({
            required_error: "Longitude is required",
            invalid_type_error: "Longitude must be a number",
        })
        .min(-180, "Longitude must be between -180 and 180")
        .max(180, "Longitude must be between -180 and 180"),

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
