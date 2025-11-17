/** @format */

import { endOfDay, startOfDay } from "date-fns"
import { Request } from "express"
import { Op, UUIDV4 } from "sequelize"

export const composeFilter = (req: Request) => {
    const { search, fromDate, toDate, adminId } = req.query

    let filterConditions = {}

    if (search) {
        filterConditions = {
            ...filterConditions,
            [Op.or]: [
                {
                    activity: {
                        [Op.iLike]: `%${search}%`,
                    },
                },
                {
                    "$admin.firstName$": {
                        [Op.iLike]: `%${search}%`,
                    },
                },
                {
                    "$admin.lastName$": {
                        [Op.iLike]: `%${search}%`,
                    },
                },
                {
                    "$admin.email$": {
                        [Op.iLike]: `%${search}%`,
                    },
                },
            ],
        }
    }

    if (fromDate && toDate) {
        filterConditions = {
            ...filterConditions,
            createdAt: {
                [Op.between]: [
                    startOfDay(new Date(fromDate as string)) ,
                    endOfDay(new Date(toDate as string)) ,
                ],
            },
        }
    }

    if (adminId) filterConditions = { ...filterConditions, adminId }

    return filterConditions
}

export const generateRerence = (): string => {
    return `LLH-${UUIDV4()}`
}
