/** @format */

import { NextFunction, Request, Response } from "express"
import SettlementService from "./service"
import { AlatSettlement } from "../../../types"
import db from "../../../database/postgres/models"
import { Transaction } from "sequelize"
import { creditWallet } from "../wallets/helper"
import InvestorService from "../users/service"
import { catchError } from "../../common/utils"
import { createNotification } from "../notifications/controller"

export const create = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const body = req.body as AlatSettlement
    try {
        const investor = await new InvestorService({
            email: body.Data.StaticAccountResponse.Email,
        }).findOne(undefined)
        if (!investor) throw catchError("Invalid Account", 404)
        const trans = await db.sequelize.transaction({
            autocommit: false,
            isolationLevel: Transaction.ISOLATION_LEVELS.SERIALIZABLE,
            type: Transaction.TYPES.EXCLUSIVE,
        })
        await new SettlementService({}).create(
            {
                accountNumber: body.Data.StaticAccountResponse.AccountNumber,
                amount: body.Data.Amount,
                meta: req.body,
            },
            trans
        )
        const { transaction } = await creditWallet({
            txId: body.Data.Id,
            userId: String(investor.id),
            session: trans,
            amount: Number(body.Data.Amount),
            transactionMeta: body.Data.StaticAccountResponse,
        })
        createNotification({
            message: `${body.Data.Amount} deposited`,
            investor: String(investor.id),
            action: "Payment made",
            actionId: String(transaction?.id),
            actionTye: "transaction",
        })
        await trans.commit()

        // use pg boss to process payment

        return res.status(200).json({ message: "Processed" })
    } catch (error) {
        next(error)
    }
}
