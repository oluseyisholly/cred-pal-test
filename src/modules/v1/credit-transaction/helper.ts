/** @format */

import { endOfDay, startOfDay } from "date-fns"
import db from "../../../database/postgres/models"
import { Op } from "sequelize"
import { Request } from "express"

export const includeStatement = [
    {
        model: db.User,
        as: "user",
        attributes: ["firstName", "lastName"],
    },
]

export const composeFilter = (req: Request) => {
    const { search, fromDate, toDate } = req.query

    let filterConditions = {}

    if (search) {
        filterConditions = {
            ...filterConditions,
            [Op.or]: [
                {
                    "$user.firstName$": {
                        [Op.iLike]: `%${search}%`,
                    },
                },
                {
                    "$user.lastName$": {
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
                    startOfDay(new Date(fromDate as string)),
                    endOfDay(new Date(toDate as string)),
                ],
            },
        }
    }

    return filterConditions
}
