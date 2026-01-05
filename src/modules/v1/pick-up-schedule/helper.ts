/** @format */

import { Request } from "express"
import { Op, Transaction } from "sequelize"
import { IPickUpSchedule, IPickUpScheduleItem } from "../../../types"
import PickUpScheduleItemService from "../pick-up-schedule-item/service"
import { catchError } from "../../common/utils"
import db from "../../../database/postgres/models"
import { endOfDay, startOfDay } from "date-fns"

export async function createScheduleItems(
    items: Partial<IPickUpScheduleItem>[],
    schedule: IPickUpSchedule,
    t: Transaction
) {
    const creditPerItem = 50

    // Attach scheduleId to each item
    const _items: Partial<IPickUpScheduleItem>[] = items.map(item => ({
        ...item,
        scheduleId: schedule.id,
        creditPerItem,
    }))

    try {
        // Bulk insert — MUCH faster and ideal since duplicates are not expected
        await new PickUpScheduleItemService({}).bulkCreate(
            _items as IPickUpScheduleItem[],
            t
        )
    } catch (e) {
        console.error(e)
        throw catchError("Error creating schedule items", 500)
    }

    return _items
}

export const includeStatement = [
    {
        model: db.User,
        as: "user",
        attributes: ["firstName", "lastName"],
    },
    {
        model: db.Driver,
        as: "driver",
        attributes: ["firstName", "lastName"],
    },
    {
        model: db.PickUpScheduleItem,
        as: "pickUpScheduleItems",
        separate: true,
        attributes: [
            "creditPerItem",
            "item",
            "quantity",
            [
                db.sequelize.literal(
                    `"zold_pickup_schedule_items"."quantity" * "zold_pickup_schedule_items"."creditPerItem"`
                ),
                "totalCredit",
            ],
        ],
    },
]

export const groupStatement = {
    include: [
        [
            db.sequelize.literal(`(
                    SELECT SUM("quantity" * "creditPerItem")
                    FROM "zold_pickup_schedule_items"
                    WHERE "zold_pickup_schedule_items"."scheduleId" = "zold_pickup_schedules"."id"
                )`),
            "grandTotalCredit",
        ],
    ],
}

export const getRangeQueries = (range: string) => {
    switch (range) {
        case "day": {
            return {
                current: "current_day",
                previous: "previous_day",
            }
        }

        case "week": {
            return {
                current: "current_week",
                previous: "previous_week",
            }
        }

        case "month": {
            return {
                current: "current_month",
                previous: "previous_month",
            }
        }

        case "year": {
            return {
                current: "current_year",
                previous: "previous_year",
            }
        }

        default: {
            return {}
        }
    }
}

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
