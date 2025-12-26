/** @format */

import { Request } from "express"
import { Op, Transaction } from "sequelize"
import { IPickUpSchedule, IPickUpScheduleItem } from "../../../types"
import PickUpScheduleItemService from "../pick-up-schedule-item/service"
import { catchError } from "../../common/utils"
import db from "../../../database/postgres/models"

export const composeFilter = (req: Request) => {
    const { firstName, lastName, email, city, country } = req.query
    const filter = []

    if (firstName) filter.push({ [Op.iLike]: `%${String(firstName)}%` })
    if (lastName) filter.push({ [Op.iLike]: `%${String(lastName)}%` })
    if (email) filter.push({ [Op.iLike]: `%${String(email)}%` })
    if (city) filter.push({ [Op.iLike]: `%${String(city)}%` })
    if (country) filter.push({ [Op.iLike]: `%${String(country)}%` })

    return filter
}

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
        required: false,
    },
    {
        model: db.Driver,
        as: "driver",
        attributes: ["firstName", "lastName"],
        required: false,
    },
    {
        model: db.PickUpScheduleItem,
        as: "pickUpScheduleItems",
        attributes: [
            "creditPerItem",
            "item",
            "quantity",
            [
                db.sequelize.literal(
                    `"pickUpScheduleItems"."quantity" * "pickUpScheduleItems"."creditPerItem"`
                ),
                "totalCredit",
            ],
        ],
        required: false,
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
