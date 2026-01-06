/** @format */

import { Request, Response, NextFunction } from "express"
import { catchError, emptyPagination, success } from "../../common/utils"
import PickUpDateService from "./service"
import { composeFilter, createPickUpTimesForDate } from "./helper"
import db from "../../../database/postgres/models"
import { IPickUpDate, timeRange } from "../../../types"
import { Op } from "sequelize"
import { startOfDay } from "date-fns"
import PickUpTimeService from "../pick-up-time/service"

/**
 * Create a new PickUp Date
 */
export const createPickUpDate = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const t = await db.sequelize.transaction()

    try {
        const { date, items, districtId } = req.body

        let existingDate = await new PickUpDateService({ date }).findOne()

        if (!existingDate) {
            existingDate = await new PickUpDateService({})
                .create({ date } as IPickUpDate, t)
                .catch(e => {
                    console.log(e)
                    throw catchError("Error processing request")
                })
        }
        await createPickUpTimesForDate(
            items as timeRange[],
            existingDate,
            districtId,
            t
        )

        await t.commit()

        return res
            .status(200)
            .json(success("Pickup Date created successfully", req.body))
    } catch (error) {
        await t.rollback()

        next(error)
    }
}

/**
 * Get a single PickUp Date
 */
export const getPickUpDate = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { id } = req.params
    try {
        const service = new PickUpDateService({ id })
        const date = await service.findOne()

        if (!date) throw catchError("Pickup Date not found", 404)

        return res
            .status(200)
            .json(success("Pickup Date fetched successfully", Date))
    } catch (error) {
        next(error)
    }
}

/**
 * Get all PickUp Dates (with optional filters)
 */
export const getAllPickUpDates = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { next: nextPage = "", prev = "", limit = 10 } = req.query

    const today = startOfDay(new Date())

    try {
        let Dates = await new PickUpDateService({}).findAll(
            {
                ...composeFilter(req),
                date: {
                    [Op.gte]: today, // 👈 only dates today and after
                },
            },
            Number(limit),
            nextPage as string,
            prev as string,
            undefined,
            [
                {
                    model: db.PickUpTime,
                    as: "pickUpTimes",
                    attributes: [
                        "time",
                        "isAvailable",
                        "latestTime",
                        "districtId",
                    ],
                    required: false,
                },
            ]
        )

        return res
            .status(200)
            .json(success("Pickup Dates fetched successfully", Dates))
    } catch (error) {
        next(error)
    }
}

export const getAllPickUpTimeByPickUpDateId = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { next: nextPage = "", prev = "", limit = 10 } = req.query

    try {
        const date = await new PickUpDateService({
            date: req.params.pickupDate,
        }).findOne()
        // const date = await service.findOne()

        let times

        if (date) {
            times = await new PickUpTimeService({}).findAll(
                {
                    ...composeFilter(req),
                    pickupDateId: date.id,
                },
                Number(limit),
                nextPage as string,
                prev as string,
                undefined
            )
        }

        return res
            .status(200)
            .json(
                success(
                    "Pickup Dates fetched successfully",
                    times || emptyPagination
                )
            )
    } catch (error) {
        next(error)
    }
}
