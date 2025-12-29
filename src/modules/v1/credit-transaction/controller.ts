/** @format */

import { Request, Response, NextFunction } from "express"
import { catchError, success } from "../../common/utils"
import PickUpAddressService from "./service"
import CreditTransactionService from "./service"
import { ICreditTransaction } from "../../../types"
import { CreditTransactionStatus, CreditTransactionType } from "../../../enums"
import UserService from "../users/service"
import { Transaction } from "sequelize"
import db from "../../../database/postgres/models"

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
    t: Transaction,
    pickUpId?: string
) => {
    let newBalance: number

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

        if (type === CreditTransactionType.Credit) {
            newBalance = Number(user.creditBalance) + Number(amount)
        } else {
            if (Number(user.creditBalance) < Number(amount)) {
                throw catchError("Insufficient balance")
            }
            newBalance = Number(user.creditBalance) - Number(amount)
        }

        //update user wallet
        updateUserWallet(userId, newBalance, t)
    } catch (e: any) {
        throw catchError(e.message || "Error processing request")
    }

    return newBalance
}

export const updateUserWallet = async (
    userId: string,
    newBalance: number,
    t: Transaction
) => {
    //update user wallet
    try {
        await new UserService({ id: userId }).update(
            { creditBalance: newBalance },
            t
        )
    } catch (e) {
        throw catchError("Error updating user wallet")
    }
    return newBalance
}

export const initiatePayout = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const t = await db.sequelize.transaction()

    try {
        const userId = req.user.id

        const { amount, reason } = req.body;

        await transact(
            userId as string,
            amount,
            CreditTransactionType.Debit,
            CreditTransactionStatus.Pending,
            reason,
            t
        )

        await updateUserWallet(userId as string, Number(amount), t)

        await t.commit()

        return res
            .status(200)
            .json(success("Payout initiated successfully", { amount }))

    } catch (error) {
        await t.rollback()
        next(error)
    }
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
