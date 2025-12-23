/** @format */

import { Request, Response, NextFunction } from "express"
import { success } from "../../common/utils"
import PickUpAddressService from "./service"

export const getCreditTransactions = async (
    req: Request,
    res: Response,
    next: NextFunction,
    userId?: string 
) => {
    const { next: nextPage = "", prev = "", limit = 10 } = req.query

    // const userId = req.user.id

    try {
        let Addresss = await new PickUpAddressService({}).findAll(
            {
                ...(userId && { userId }),
            },
            Number(limit),
            nextPage as string,
            prev as string,
            undefined
        )

        return res
            .status(200)
            .json(success("Pickup Addresss fetched successfully", Addresss))
    } catch (error) {
        next(error)
    }
}

export const getUsersCreditTransactions = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const userId = req.params.id

    return getCreditTransactions(req, res, next, userId)
}

export const getAllCreditTransactions = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    return getCreditTransactions(req, res, next)
}
