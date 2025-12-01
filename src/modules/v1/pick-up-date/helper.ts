/** @format */

import { Request } from "express"
import { Op } from "sequelize"
import PickUpTimeService from "../pick-up-time/service"
import { catchError } from "../../common/utils"
import { IPickUpTime } from "../../../types"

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

export async function createPickUpTimesForDate(
    items: IPickUpTime[],
    existingDate: any
) {
    // Attach pickupDateId to each item
    const _items: IPickUpTime[] = items.map(item => ({
        ...item,
        pickupDateId: existingDate?.id,
    }))

    // Sequential insertion with duplicate checking
    for (const item of _items) {
        // Check if the time already exists
        const existing = await new PickUpTimeService({
            time: item.time,
            pickupDateId: existingDate?.id,
        }).findOne()

        if (existing) {
            throw catchError(`Duplicate pickup time found: ${item.time}`, 400)
        }

        // Insert the new pickup time
        try {
            await new PickUpTimeService({}).create(item)
        } catch (e) {
            console.error(e)
            throw catchError("Error processing request", 500)
        }
    }

    return _items
}
