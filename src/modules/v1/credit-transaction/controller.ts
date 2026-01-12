/** @format */

import { Request, Response, NextFunction } from "express"
import {
    catchError,
    generateRequestId,
    getDateRange,
    success,
} from "../../common/utils"
import PickUpAddressService from "./service"
import CreditTransactionService from "./service"
import { ICreditTransaction } from "../../../types"
import { CreditTransactionStatus, CreditTransactionType } from "../../../enums"
import UserService from "../users/service"
import { Transaction, WhereOptions } from "sequelize"
import db from "../../../database/postgres/models"
import { UploadedFile } from "express-fileupload"
import { composeFilter, includeStatement } from "./helper"
import { getRangeQueries } from "../pick-up-schedule/helper"
import RevolutService from "../../common/thirdParty/revolut"
import CounterPartyService from "../counterparty/service"
import { configs } from "../../common/utils/config"

const { ZOLD_ACCOUNT_ID, REVOLUT_CURRENCY } = configs

export const getCreditTransactions = async (
    req: Request,
    res: Response,
    next: NextFunction,
    userId?: string
) => {
    const { next: nextPage = "", prev = "", limit = 10, status } = req.query

    try {
        const filters: WhereOptions<Partial<ICreditTransaction>> = {
            ...composeFilter(req),
            ...(userId && { userId }),
            ...(status && { status: String(status) }),
        }

        let Addresss = await new PickUpAddressService({}).findAll(
            filters,
            Number(limit),
            nextPage as string,
            prev as string,
            undefined,
            includeStatement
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

export const creditPercentageDifference = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { range } = req.query // current_day | current_week | current_month

        const rangeQueries = getRangeQueries(range as string)

        const currentDateFilter = getDateRange(rangeQueries.current as string)
        const previousDateFilter = getDateRange(rangeQueries.previous as string)

        let currentTotal = await new CreditTransactionService({
            ...currentDateFilter,
            type: CreditTransactionType.Credit,
        }).sum("amount")

        let previousTotal = await new CreditTransactionService({
            ...previousDateFilter,
            type: CreditTransactionType.Credit,
        }).sum("amount")

        const percentageChange =
            ((currentTotal - previousTotal) / previousTotal) * 100

        return res.status(200).json(
            success("successful", {
                percentageChange,
            })
        )
    } catch (error) {
        next(error)
    }
}

export const finalizePayout = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const t = await db.sequelize.transaction()

    try {
        const creditTransactionId = req.params.id

        if (!req.files || !req.files.document) {
            return res.status(400).json({
                status: false,
                message: "No file uploaded",
            })
        }

        const file = Array.isArray(req.files.document)
            ? req.files.document[0]
            : (req.files.document as UploadedFile)

        // Upload to Cloudinary
        const CloudinaryService = (
            await import("../../common/thirdParty/cloudinary")
        ).CloudinaryService
        const url = await CloudinaryService.uploadImage(
            file.tempFilePath,
            "User-documents"
        )

        const exisitingTransaction = await new CreditTransactionService({
            id: creditTransactionId,
        }).findOne()

        if (!exisitingTransaction) {
            throw catchError("Credit transaction not found", 404)
        }

        const newBalance = await transact(
            exisitingTransaction.userId,
            exisitingTransaction.amount,
            exisitingTransaction.type as CreditTransactionType,
            exisitingTransaction.status as CreditTransactionStatus,
            null,
            t,
            exisitingTransaction.pickUpId,
            creditTransactionId
        )

        await new CreditTransactionService({ id: creditTransactionId }).update(
            {
                status: CreditTransactionStatus.Success,
                documentUrl: url,
            },
            t
        )

        await updateUserWallet(
            exisitingTransaction.userId as string,
            newBalance,
            t
        )

        await t.commit()

        return res.status(201).json({
            status: true,
            message: "Document uploaded successfully",
            data: { url },
        })
    } catch (error) {
        await t.rollback()
        next(error)
    }
}

export const getCreditTransaction = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { id } = req.params
    try {
        const service = new CreditTransactionService({ id })
        const transaction = await service.findOne(includeStatement as any)

        if (!transaction) throw catchError("transaction not found", 404)

        return res
            .status(200)
            .json(success("Pickup schedule fetched successfully", transaction))
    } catch (error) {
        next(error)
    }
}

export const transact = async (
    userId: string,
    amount: number,
    type: CreditTransactionType,
    status: CreditTransactionStatus,
    details: string | null,
    t: Transaction,
    pickUpId?: string,
    transactionId?: string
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

        //find transaction by id if provided
        if (!transactionId) {
            //register transaction
            await new CreditTransactionService({})
                .create(
                    {
                        userId,
                        details,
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
        }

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
        const userId = req.user.id as string

        const { amount, details } = req.body

        const service = new CounterPartyService({ userId })
        const counterParty = await service.findOne()

        if (!counterParty) {
            throw catchError("No Virtual Account.", 404)
        }

        const payload = {
            request_id: generateRequestId(),
            account_id: ZOLD_ACCOUNT_ID,
            receiver: {
                counterparty_id: counterParty.counterPartyId,
                account_id: counterParty.accountId,
            },
            amount,
            currency: REVOLUT_CURRENCY,
            charge_bearer: "shared",
            reference: details,
        }

        const [newBalance] = await Promise.all([
            transact(
                userId as string,
                amount,
                CreditTransactionType.Debit,
                CreditTransactionStatus.Success,
                details,
                t
            ),
            RevolutService.transfer(payload),
        ])

        await updateUserWallet(userId, newBalance, t)

        await t.commit()

        return res.status(200).json(
            success("Payout initiated successfully", {
                data: {
                    iban: counterParty.iban,
                    accountNumber: counterParty.accountNo,
                    accountId: counterParty.accountId,
                    counterPartyId: counterParty.counterPartyId,
                    bic: counterParty.bic,
                },
                amount,
                details,
            })
        )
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

export const totalBalance = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { range } = req.query // current_day | current_week | current_month

        const dateFilter = getDateRange(range as string)


        const rangeQueries = getRangeQueries(range as string)

        const currentDateFilter = getDateRange(rangeQueries.current as string)
        const previousDateFilter = getDateRange(rangeQueries.previous as string)

        const [currentTotal, previousTotal] = await Promise.all([
            new CreditTransactionService({
                ...currentDateFilter,
                type: CreditTransactionType.Credit,
            }).sum("amount"),
            new CreditTransactionService({
                ...previousDateFilter,
                type: CreditTransactionType.Credit,
            }).sum("amount"),
        ])

        const total = await new UserService({ ...dateFilter }).sum(
            "creditBalance"
        )

         const percentageChange =
            ((currentTotal - previousTotal) / previousTotal) * 100

        return res.status(200).json(
            success("Total balance of all users fetched successfully", {
                totalBalance: total,
                percentageChange
            })
        )

        
    } catch (error) {
        next(error)
    }
}
