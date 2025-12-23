/** @format */

import { Request, Response, NextFunction } from "express"
import { catchError, success } from "../../common/utils"
import PickUpAddressService from "./service"
import CreditTransactionService from "./service"
import { ICreditTransaction } from "../../../types"
import { CreditTransactionStatus, CreditTransactionType } from "../../../enums"
import db from "../../../database/postgres/models"
import UserService from "../users/service"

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
    const userId = req.user.id

    return getCreditTransactions(req, res, next, userId)
}

export const transact = async (
    userId: string,
    amount: number,
    type: CreditTransactionType,
    status: CreditTransactionStatus,
    reason: string,
    pickUpId?: string
) => {
    const t = await db.sequelize.transaction()

    try {
        let pickUp = null
        if (pickUpId) {
            pickUp = await new CreditTransactionService({
                pickUpId,
            }).findOne()
        }

        if (pickUp) {
            throw catchError("Transaction for this pickup already exists")
        }

        //register transaction
        await new CreditTransactionService({})
            .create(
                {
                    userId,
                    reason,
                    amount,
                    type,
                    status,
                    pickUpId: pickUpId || null,
                } as ICreditTransaction,
                t
            )
            .catch(e => {
                console.log(e)
                throw catchError("Error processing request")
            })

        //fetch user wallet
        const user = await new UserService({ id: userId }).findOne()

        if (!user) throw catchError("User not found")

        let newBalance: number

        if (type === CreditTransactionType.Earned) {
            newBalance = Number(user.creditBalance) + Number(amount)
        } else {
            if (Number(user.creditBalance) < Number(amount)) {
                throw catchError("Insufficient balance")
            }
            newBalance = Number(user.creditBalance) - Number(amount)
        }

        //update user wallet
        await new UserService({ id: userId }).update(
            { creditBalance: newBalance },
            t
        )

        await t.commit()
    } catch (e: any) {
        console.log(e)
        await t.rollback()

        throw catchError(e.message || "Error processing request")
    }

    return amount
}

export const getAllCreditTransactions = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    return getCreditTransactions(req, res, next)
}

export const getBalance = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const userId = req.user.id

        const user = await new UserService({ id: userId }).findOne()

        if (!user) throw catchError("User not found")

        return res.status(200).json(
            success("User balance fetched successfully", {
                balance: user.creditBalance,
            })
        )
    } catch (error) {
        next(error)
    }
}
