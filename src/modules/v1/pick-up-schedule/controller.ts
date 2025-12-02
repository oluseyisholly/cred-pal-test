/** @format */

import { Request, Response, NextFunction } from "express"
import { catchError, success } from "../../common/utils"
import PickUpScheduleService from "./service"
import { composeFilter, createScheduleItems } from "./helper"
import db from "../../../database/postgres/models"
import { ScheduleStatus } from "../../../enums"
import { IPickUpSchedule, IPickUpScheduleItem } from "../../../types"
import { generateSimpleCode } from "../../common/utils/helpers"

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
        const { items, ...rest } = req.body

        const schedule = await new PickUpScheduleService({})
            .create({
                ...rest,
                userId: "5fb9ad7f-ff20-40bc-b995-f9c65ab86d48", //req.user?.id,

                pickUpCode: generateSimpleCode(8),
            } as IPickUpSchedule)
            .catch(e => {
                console.log(e)
                throw catchError("Error processing request")
            })

        await createScheduleItems(
            items as Partial<IPickUpScheduleItem>[],
            schedule
        )

        await t.commit()

        return res
            .status(200)
            .json(success("Pickup schedule created successfully", req.body))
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

export const assignPickUpSchedule = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { id } = req.params
    try {
        const service = new PickUpScheduleService({ id })
        const updatedSchedule = await service.update({
            ...req.body,
            status: ScheduleStatus.Ongoing,
        })

        return res
            .status(200)
            .json(
                success(
                    "Pickup schedule assigned successfully",
                    updatedSchedule
                )
            )
    } catch (error) {
        next(error)
    }
}

export const completePickUpSchedule = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { id } = req.params
    try {
        const service = new PickUpScheduleService({ id })
        const updatedSchedule = await service.update({
            status: ScheduleStatus.Completed,
        })

        //credit wallets of user here for items picked up

        return res
            .status(200)
            .json(
                success(
                    "Pickup schedule completed successfully",
                    updatedSchedule
                )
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
export const getPickUpSchedules = async (
    req: Request,
    res: Response,
    next: NextFunction,
    status: ScheduleStatus,
    userId?: string,
    driverId?: string
) => {
    const { next: nextPage = "", prev = "", limit = 10 } = req.query

    console.log("Filters:", req.query)

    try {
        let schedules = await new PickUpScheduleService({}).findAll(
            {
                ...composeFilter(req),
                ...(status && { status }),
                ...(driverId && { driverId }),
                ...(userId && { userId }),
            },
            Number(limit),
            nextPage as string,
            prev as string,
            undefined,
            [
                {
                    model: db.User,
                    as: "user",
                    attributes: ["firstName", "lastName"],
                    required: false,
                },
                {
                    model: db.PickUpScheduleItem,
                    as: "pickUpScheduleItems",
                    attributes: ["creditPerItem", "item", "quantity"],
                    required: false,
                },
            ]
        )

        return res
            .status(200)
            .json(success("Pickup schedules fetched successfully", schedules))
    } catch (error) {
        next(error)
    }
}

export const getAllPickUpSchedules = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const status = req.query.status as ScheduleStatus | undefined
    return getPickUpSchedules(req, res, next, status!)
}
export const getDriverPickUpSchedules = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const status = req.query.status as ScheduleStatus | undefined

    return getPickUpSchedules(req, res, next, status!, undefined, req.user.id)
}

export const getUserPickUpSchedules = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const status = req.query.status as ScheduleStatus | undefined

    return getPickUpSchedules(req, res, next, status!, req.user.id)
}
