/** @format */

import { Request, Response, NextFunction } from "express"
import { catchError, success } from "../../common/utils"
import PickUpTimeService from "./service"
import { composeFilter } from "./helper"

/**
 * Create a new PickUp Time
 */
export const createPickUpTime = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {}

/**
 * UpTime an existing PickUp Time
 */

/**
 * Delete a PickUp Time
 */
export const deletePickUpTime = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { id } = req.params
    try {
        const service = new PickUpTimeService({ id })
        await service.delete()

        return res
            .status(200)
            .json(success("Pickup Time deleted successfully", null))
    } catch (error) {
        next(error)
    }
}

/**
 * Get a single PickUp Time
 */
export const getPickUpTime = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { id } = req.params
    try {
        const service = new PickUpTimeService({ id })
        const time = await service.findOne()

        if (!time) throw catchError("Pickup Time not found", 404)

        return res
            .status(200)
            .json(success("Pickup Time fetched successfully", time))
    } catch (error) {
        next(error)
    }
}

/**
 * Get all PickUp Times (with optional filters)
 */
export const getAllPickUpTimes = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { next: nextPage = "", prev = "", limit = 10 } = req.query

    // console.log("Filters:", req.query)

    try {
        let Times = await new PickUpTimeService({}).findAll(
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
            .json(success("Pickup Times fetched successfully", Times))
    } catch (error) {
        next(error)
    }
}
