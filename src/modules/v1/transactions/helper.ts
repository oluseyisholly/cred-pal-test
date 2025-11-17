/** @format */

import { endOfDay, startOfDay } from "date-fns"
import { Request } from "express"
import { Op } from "sequelize"
import { randomBytes } from "node:crypto";

export const composeFilter = (req: Request) => {
    const { search, plotId, fromDate, toDate, investorId, subDistrictId, trxStatus } =
        req.query

    let filterConditions = {}

    if (search) {
        filterConditions = {
            ...filterConditions,
            [Op.or]: [
                { trxId: { [Op.iLike]: `%${search}%` } },
                { trxStatus: { [Op.iLike]: `%${search}%` } },
                { "$investor.firstName$": { [Op.iLike]: `%${search}%` } },
                { "$investor.lastName$": { [Op.iLike]: `%${search}%` } },
                { "$subDistrict.district$": { [Op.iLike]: `%${search}%` } },
            ],
        }
    }

    if (plotId) {
        filterConditions = { ...filterConditions, plotId: { [Op.eq]: plotId } }
    }
    if (investorId) {
        filterConditions = {
            ...filterConditions,
            investorId: { [Op.eq]: investorId },
        }
    }
    if (subDistrictId) {
        filterConditions = {
            ...filterConditions,
            subDistrictId: { [Op.eq]: subDistrictId },
        }
    }

    // if (offerId) {
    //     filterConditions = {
    //         ...filterConditions,
    //         offerId: { [Op.eq]: offerId },
    //     }
    // }

     if (trxStatus) {
        filterConditions = {
            ...filterConditions,
            trxStatus: { [Op.eq]: trxStatus },
        }
    }

    
    if (fromDate && toDate) {
        filterConditions = {
            ...filterConditions,
            createdAt: {
                [Op.between]: [
                    startOfDay(new Date(fromDate as string)),
                    endOfDay(new Date(toDate as string)),
                ],
            },
        }
    }

    if (investorId) filterConditions = { ...filterConditions, investorId }
    if (req.user?.id) filterConditions = { ...filterConditions, investorId: req.user.id }

    return filterConditions
}

export const generateRerence = (): string => {
    return `LLH-${randomBytes(8).toString('hex')}`
}
