/** @format */

import { Request, Response, NextFunction } from "express"
import { success } from "../../common/utils"
import WalletService from "./service"


export const get = async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.user
    try {
        if (req.admin?.isAdmin) throw new Error("Admins do not have wallets");
        let wallet = await new WalletService({ user: id }).findOne()

        return res
            .status(200)
            .json(success("Investor created successfully", wallet))
    } catch (error) {
        next(error)
    }
}

export const getApplicationBookBalance = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const totalBalance = await new WalletService({}).getTotalBalance()
        return res.status(200).json(
            success("Total application book balance fetched successfully", {
                totalBalance,
            })
        )
    } catch (error) {
        next(error)
    }
}