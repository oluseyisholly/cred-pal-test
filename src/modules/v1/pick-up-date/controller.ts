/** @format */

import { Request, Response, NextFunction } from "express"
import { catchError, success } from "../../common/utils"
import PickUpDateService from "./service"
import { composeFilter, createPickUpTimesForDate } from "./helper"
import db from "../../../database/postgres/models"
import { IPickUpTime } from "../../../types"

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
        const { date, items } = req.body

        let existingDate = await new PickUpDateService({ date }).findOne()

        if (!existingDate) {
            existingDate = await new PickUpDateService({})
                .create({ date })
                .catch(e => {
                    console.log(e)
                    throw catchError("Error processing request")
                })
        }
        await createPickUpTimesForDate(items as IPickUpTime[], existingDate)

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
 * Update an existing PickUp Date
 */
export const updatePickUpDate = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { id } = req.params
    try {
        const service = new PickUpDateService({ id })
        const updatedDate = await service.update({
            ...req.body,
        })

        return res
            .status(200)
            .json(success("Pickup Date updated successfully", updatedDate))
    } catch (error) {
        next(error)
    }
}

/**
 * Delete a PickUp Date
 */
export const deletePickUpDate = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { id } = req.params
    try {
        const service = new PickUpDateService({ id })
        await service.delete()

        return res
            .status(200)
            .json(success("Pickup Date deleted successfully", null))
    } catch (error) {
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

    console.log("Filters:", req.query)

    try {
        let Dates = await new PickUpDateService({}).findAll(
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
            .json(success("Pickup Dates fetched successfully", Dates))
    } catch (error) {
        next(error)
    }
}
