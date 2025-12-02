/** @format */

import { Request } from "express"
import { Op } from "sequelize"
import { IPickUpSchedule, IPickUpScheduleItem } from "../../../types"
import PickUpScheduleItemService from "../pick-up-schedule-item/service"
import { catchError } from "../../common/utils"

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
    schedule: IPickUpSchedule
) {
    const creditPerItem = 10

    // Attach scheduleId to each item
    const _items: Partial<IPickUpScheduleItem>[] = items.map(item => ({
        ...item,
        scheduleId: schedule.id,
        creditPerItem,
    }))

    try {
        // Bulk insert — MUCH faster and ideal since duplicates are not expected
        await new PickUpScheduleItemService({}).bulkCreate(
            _items as IPickUpScheduleItem[]
        )
    } catch (e) {
        console.error(e)
        throw catchError("Error creating schedule items", 500)
    }

    return _items
}
