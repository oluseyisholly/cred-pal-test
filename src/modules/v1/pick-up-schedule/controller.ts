/** @format */

import { Request, Response, NextFunction } from "express"
import { catchError, success } from "../../common/utils"
import PickUpScheduleService from "./service"
import { composeFilter } from "./helper"
import db from "../../../database/postgres/models"

/**
 * Create a new PickUp Schedule
 */
export const createPickUpSchedule = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const t = await db.sequelize.transaction()

    try {
        const service = new PickUpScheduleService({})

        console.log("Request Body:", req.body)
        const schedule = await service.create({
            ...req.body,
            userId: req.user?.id,
            status: "pending", // default status
        })

        await t.commit()

        return res
            .status(200)
            .json(success("Pickup schedule created successfully", schedule))
    } catch (error) {
        await t.rollback()

        next(error)
    }
}

/**
 * Update an existing PickUp Schedule
 */
export const updatePickUpSchedule = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { id } = req.params
    try {
        const service = new PickUpScheduleService({ id })
        const updatedSchedule = await service.update({
            ...req.body,
        })

        return res
            .status(200)
            .json(
                success("Pickup schedule updated successfully", updatedSchedule)
            )
    } catch (error) {
        next(error)
    }
}

/**
 * Delete a PickUp Schedule
 */
export const deletePickUpSchedule = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { id } = req.params
    try {
        const service = new PickUpScheduleService({ id })
        await service.delete()

        return res
            .status(200)
            .json(success("Pickup schedule deleted successfully", null))
    } catch (error) {
        next(error)
    }
}

/**
 * Get a single PickUp Schedule
 */
export const getPickUpSchedule = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { id } = req.params
    try {
        const service = new PickUpScheduleService({ id })
        const schedule = await service.findOne()

        if (!schedule) throw catchError("Pickup schedule not found", 404)

        return res
            .status(200)
            .json(success("Pickup schedule fetched successfully", schedule))
    } catch (error) {
        next(error)
    }
}

/**
 * Get all PickUp Schedules (with optional filters)
 */
export const getAllPickUpSchedules = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { next: nextPage = "", prev = "", limit = 10 } = req.query

    console.log("Filters:", req.query)

    try {
        let schedules = await new PickUpScheduleService({}).findAll(
            {
                ...composeFilter(req),
            },
            Number(limit),
            nextPage as string,
            prev as string,
            undefined
        )

        return res
            .status(200)
            .json(success("Pickup schedules fetched successfully", schedules))
    } catch (error) {
        next(error)
    }
}
