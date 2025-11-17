/** @format */

import { Request, Response, NextFunction } from "express"
import { TransactionService } from "./service"
import { catchError, success } from "../../common/utils"
import { composeFilter } from "./helper"
import db from "../../../database/postgres/models"
import UserService from "../users/service"
import AdminService from "../admins/service"
import { endOfWeek, startOfWeek } from "date-fns"
import { Op } from "sequelize"
import JsonToCsvUtility from "../../common/utils/json.csv"

export const fetch = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { limit = 20, next: nextPage, prev: prevPage } = req.query
    try {
        const transactions = await new TransactionService({}).findAll(
            {
                ...composeFilter(req),
            },
            Number(limit),
            String(nextPage),
            String(prevPage),
            undefined,
            [
                {
                    model: db.User,
                    as: "user",
                    required: false,
                    attributes: ["id", "firstName", "lastName"],
                },
            ]
        )

        return res
            .status(200)
            .json(success("Transactions fetched successfully", transactions))
    } catch (error) {
        next(error)
    }
}

export const getAllByuserId = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    req.query.userId = req?.params?.id ? req.params.id : ""

    return await fetch(req, res, next)
}

export const fetchCsv = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const transactions = await new TransactionService({
            ...composeFilter(req),
        }).getAll({
            attributes: [
                "id",
                "trxId",
                "amount",
                "trxStatus",
                "paymentStatus",
                "paymentMethod",
                "createdAt",
                "hasFullyPaid",
            ],
            include: [
                {
                    model: db.User,
                    as: "user",
                    required: false,
                    attributes: ["id", "firstName", "lastName"],
                },
            ],
        })

        return JsonToCsvUtility.sendCsvBinaryResponse(
            transactions,
            "transactions.csv",
            res
        )

        // return res
        //     .status(200)
        //     .json(success("Transactions fetched successfully", transactions))
    } catch (error) {
        next(error)
    }
}

export const get = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const transactions = await new TransactionService({
            id: String(req.params.id),
        }).findOne([
            {
                model: db.User,
                as: "user",
                attributes: ["id", "firstName", "lastName"],
            },
        ])

        return res
            .status(200)
            .json(success("Transactions fetched successfully", transactions))
    } catch (error) {
        next(error)
    }
}

export const dashboard = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const {
        fromDate = startOfWeek(new Date()),
        toDate = endOfWeek(new Date()),
    } = req.query
    try {
        const [
            subDistricts,
            users,
            transactions,
            agents,
            plotSoldGraph,
            transactionGraph,
        ] = await Promise.all([
            new UserService({}).findAll({}),
            new UserService({}).countDocuments(),
            new TransactionService({}).getTotalAmount(),
            new AdminService({}).countDocuments(), // verify if admin are agents
            new UserService({}).findAll({              
            }),
            new TransactionService({}).findAll({
                createdAt: {
                    [Op.between]: [
                        new Date(fromDate as string),
                        new Date(toDate as string),
                    ],
                },
            }),
        ])

        const totalPlotSold = 0

        return res.status(200).json(
            success("Dashboard data fetched successfully", {
                plotSold: totalPlotSold,
                subDistricts,
                users,
                transactions,
                agents,
                plotSoldGraph: plotSoldGraph.edges,
                transactionGraph: transactionGraph.edges,
            })
        )
    } catch (error) {
        next(error)
    }
}

export const updateTransactionStatus = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { paymentStatus, id } = req.body
        if (!id) throw catchError("Id must be provided")

        const Transaction = await new TransactionService({ id }).findOne()

        if (!Transaction) throw catchError("Transaction not found!")

        const updatedTransaction = await new TransactionService({ id }).update({
            paymentStatus,
        })
        return res
            .status(200)
            .json(
                success(
                    "Transaction paymentStatus updated successfully",
                    updatedTransaction
                )
            )
    } catch (error) {
        next(error)
    }
}
