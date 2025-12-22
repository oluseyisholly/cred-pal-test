/** @format */

import { Request, Response, NextFunction } from "express"
import { success } from "../../common/utils"
import PickUpAddressService from "./service"

export const getAllPickUpAddresss = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { next: nextPage = "", prev = "", limit = 10 } = req.query

    const userId = req.user.id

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
