/** @format */

import { NextFunction, Request, Response } from "express"
import AuditTrailService from "./service"
import { success } from "../../common/utils"
// import { queueDefinition } from "../../common/agenda/constant"
import { IAuditTrail } from "../../../types"
// import agenda from "../../common/agenda/config"
import JsonToCsvUtility from "../../common/utils/json.csv"
import { composeFilter } from "./helper"
import db from "../../../database/postgres/models"

export const recordAudit = async (params: Partial<IAuditTrail>) => {
    // await agenda.schedule("in 1 second", queueDefinition.AUDIT_TRAIL, params)
}

export const fetch = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { prev = "", next = "", limit = 10 } = req.query

        const audit = await new AuditTrailService({}).findAll(
            {
                ...composeFilter(req),
            },
            Number(limit),
            String(next),
            String(prev),
            [["createdAt", "DESC"]],
            [
                {
                    model: db.Admin,
                    as: "admin",
                    required: false,
                },
            ]
        )

        return res
            .status(200)
            .json(success("Audit trail retreived successfully", audit))
    } catch (error) {
        next(error)
    }
}

export const fetchCsv = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const trails = await new AuditTrailService({
            ...composeFilter(req),
        }).getAll({
            attributes: ["id", "activity", "createdAt"],
            include: [
                {
                    model: db.Admin,
                    as: "admin",
                    attributes: ["firstName", "lastName"],
                    required: false,
                },
            ],
        })

        return JsonToCsvUtility.sendCsvBinaryResponse(
            trails,
            "auditLogs.csv",
            res
        )
    } catch (error) {
        next(error)
    }
}
