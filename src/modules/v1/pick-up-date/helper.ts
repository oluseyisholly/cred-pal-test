/** @format */

import { Request } from "express"
import { Op } from "sequelize"
import PickUpTimeService from "../pick-up-time/service"
import { catchError } from "../../common/utils"
import { IPickUpDate, IPickUpTime } from "../../../types"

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
    items: string[],
    existingDate: IPickUpDate
) {
    // Attach pickupDateId to each item

    console.log("items", items, existingDate.id)

    const _items: Partial<IPickUpTime>[] = items.map(time => ({
        time,
        pickupDateId: existingDate?.id,
    }))

    // Sequential insertion with duplicate checking
    for (const item of _items) {
        // Check if the time already exists
       
        const existing = await new PickUpTimeService(item).findOne()

        if (existing) {
            throw catchError(`Duplicate pickup time found: ${item.time}`, 400)
        }

        // Insert the new pickup time
        try {
            await new PickUpTimeService({}).create({
                ...item,
            } as IPickUpTime)
        } catch (e) {
            console.error(e)
            throw catchError("Error processing request", 500)
        }
    }

    return _items
}
