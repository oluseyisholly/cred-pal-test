/** @format */

import { Request, Response, NextFunction } from "express"
import { catchError, getDateRange, success } from "../../common/utils"
import PickUpScheduleService from "./service"
import {
    composeFilter,
    createScheduleItems,
    getRangeQueries,
    groupStatement,
    includeStatement,
} from "./helper"
import db from "../../../database/postgres/models"
import {
    CreditTransactionStatus,
    CreditTransactionType,
    PickUpProgressStatus,
    ScheduleStatus,
} from "../../../enums"
import { IPickUpSchedule, IPickUpScheduleItem } from "../../../types"
import { generateSimpleCode } from "../../common/utils/helpers"
import PickUpScheduleItemService from "../pick-up-schedule-item/service"
import PickUpAddressService from "../pickUpAddress/service"
import { transact, updateUserWallet } from "../credit-transaction/controller"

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

        const userId = req.user?.id as string

        const existingAddress = await new PickUpAddressService({
            userId,
            latitude: req.body.latitude,
            longitude: req.body.longitude,
            addressLine: req.body.address,
        }).findOne()

        const schedule = await new PickUpScheduleService({})
            .create(
                {
                    ...rest,
                    userId,
                    pickUpCode: generateSimpleCode(8),
                } as IPickUpSchedule,
                t
            )
            .catch(e => {
                console.log(e)
                throw catchError("Error processing request")
            })

        await createScheduleItems(
            items as Partial<IPickUpScheduleItem>[],
            schedule,
            t
        )

        if (!existingAddress) {
            await new PickUpAddressService({}).create({
                userId,
                latitude: req.body.latitude,
                longitude: req.body.longitude,
                addressLine: req.body.address,
            })
        }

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
            status: ScheduleStatus.Request,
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

export const acceptPickUpSchedule = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { id } = req.params

    const { id: driverId } = req.user

    const pickUp = await new PickUpScheduleService({ id }).findOne()

    if (
        !pickUp ||
        pickUp.driverId !== driverId ||
        pickUp.status !== ScheduleStatus.Request
    ) {
        throw catchError("invalid request", 422)
    }
    try {
        const service = new PickUpScheduleService({ id })
        const updatedSchedule = await service.update({
            status: ScheduleStatus.Ongoing,
        })

        return res
            .status(200)
            .json(
                success(
                    "Pickup schedule accepted successfully",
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

    const t = await db.sequelize.transaction()

    try {
        const pickUp = (await new PickUpScheduleService({ id }).findOne(
            includeStatement as any,
            undefined,
            groupStatement as any
        )) as IPickUpSchedule & { grandTotalCredit: number }

        if (!pickUp || pickUp.status !== ScheduleStatus.Ongoing) {
            throw catchError("invalid request", 422)
        }

        const service = new PickUpScheduleService({ id })
        const updatedSchedule = await service.update(
            {
                status: ScheduleStatus.Completed,
                altStatus: PickUpProgressStatus.successful,
            },
            t
        )

        //credit wallets of user here for items picked up
        const newBalance = await transact(
            pickUp.userId,
            Number((pickUp as any).dataValues.grandTotalCredit),
            CreditTransactionType.Credit,
            CreditTransactionStatus.Success,
            `Credits for pick up code ${pickUp.pickUpCode}`,
            t,
            pickUp.id
        )

        await updateUserWallet(pickUp.userId, newBalance, t)

        await t.commit()

        return res
            .status(200)
            .json(
                success(
                    "Pickup schedule completed successfully",
                    updatedSchedule
                )
            )
    } catch (error) {
        console.log(error)
        await t.rollback()
        next(error)
    }
}

export const arrivePickUpSchedule = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { id } = req.params

    try {
        const pickUp = await new PickUpScheduleService({ id }).findOne()

        if (!pickUp || pickUp.altStatus !== PickUpProgressStatus.accepted) {
            throw catchError("invalid request", 422)
        }

        const service = new PickUpScheduleService({ id })
        const updatedSchedule = await service.update({
            altStatus: PickUpProgressStatus.driver_arrived,
        })

        return res
            .status(200)
            .json(
                success("Pickup schedule updated successfully", updatedSchedule)
            )
    } catch (error) {
        console.log(error)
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
        const schedule = await service.findOne(
            includeStatement as any,
            undefined,
            groupStatement as any
        )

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

    const { range } = req.query // current_day | current_week | current_month

    const dateFilter = getDateRange(range as string)

    try {
        let schedules = await new PickUpScheduleService({}).findAll(
            {
                ...composeFilter(req),
                ...(status && { status }),
                ...(driverId && { driverId }),
                ...(userId && { userId }),
                ...dateFilter,
            },
            Number(limit),
            nextPage as string,
            prev as string,
            undefined,
            includeStatement as any,
            groupStatement as any
        )

        return res
            .status(200)
            .json(success("Pickup schedules fetched successfully", schedules))
    } catch (error) {
        next(error)
    }
}

export const pickUpPercentageDifference = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { range } = req.query // current_day | current_week | current_month

        const rangeQueries = getRangeQueries(range as string)

        const currentDateFilter = getDateRange(rangeQueries.current as string)
        const previousDateFilter = getDateRange(rangeQueries.previous as string)

        let currentTotal = await new PickUpScheduleService({}).count({
            ...currentDateFilter,
        })

        let previousTotal = await new PickUpScheduleService({}).count({
            ...previousDateFilter,
        })

        const percentageChange =
            ((currentTotal - previousTotal) / previousTotal) * 100

        return res.status(200).json(
            success("Pickup schedules counted successfully", {
                percentageChange,
            })
        )
    } catch (error) {
        next(error)
    }
}

export const countPickUpSchedules = async (
    req: Request,
    res: Response,
    next: NextFunction,
    driverId?: string,
    userId?: string
) => {
    try {
        const { range } = req.query // current_day | current_week | current_month

        const rangeQueries = getRangeQueries(range as string)

        const dateFilter = getDateRange(range as string)
        const currentDateFilter = getDateRange(rangeQueries.current as string)
        const previousDateFilter = getDateRange(rangeQueries.previous as string)

        const [currentTotal, previousTotal] = await Promise.all([
            new PickUpScheduleService({}).count({
                ...currentDateFilter,
            }),
            new PickUpScheduleService({}).count({
                ...previousDateFilter,
            }),
        ])

        let total = await new PickUpScheduleService({}).count({
            ...(driverId && { driverId }),
            ...(userId && { userId }),
            ...dateFilter,
            ...currentDateFilter,
        })

        const percentageChange =
            ((currentTotal - previousTotal) / previousTotal) * 100

        return res.status(200).json(
            success("Pickup schedules counted successfully", {
                total,
                percentageChange,
            })
        )
    } catch (error) {
        next(error)
    }
}

export const countAllPickUpSchedules = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    return countPickUpSchedules(req, res, next)
}

export const countUserPickUpSchedules = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    return countPickUpSchedules(req, res, next, undefined, req.user.id)
}

export const countDriverPickUpSchedules = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    return countPickUpSchedules(req, res, next, req.user.id, undefined)
}

export const getPickUpSchedulesItemsByPickUpscheduleId = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { next: nextPage = "", prev = "", limit = 10 } = req.query
    const { id } = req.params

    try {
        let scheduleItems = await new PickUpScheduleItemService({}).findAll(
            {
                ...composeFilter(req),
                ...(id && { scheduleId: id }),
            },
            Number(limit),
            nextPage as string,
            prev as string,
            undefined
        )

        return res
            .status(200)
            .json(
                success(
                    "Pickup schedule Items fetched successfully",
                    scheduleItems
                )
            )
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

export const getDriverPickUpSchedulesByDriverId = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const driverId = req.params.id as ScheduleStatus | undefined
    const status = req.query.status as ScheduleStatus | undefined

    return getPickUpSchedules(req, res, next, status!, undefined, driverId)
}

export const getUserPickUpSchedules = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const status = req.query.status as ScheduleStatus | undefined

    return getPickUpSchedules(req, res, next, status!, req.user.id)
}
