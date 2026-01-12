/** @format */

import { Request } from "express"
import { Transaction } from "sequelize"
import PickUpTimeService from "../pick-up-time/service"
import { catchError } from "../../common/utils"
import { IPickUpDate, IPickUpTime, timeRange } from "../../../types"

export const composeFilter = (req: Request) => {
    let filterConditions = {}

    let districtId = req.user?.district?.id || ("" as string)

    if (districtId) {
        filterConditions = {
            ...filterConditions,
            "$pickUpTimes.districtId$": districtId,
        }
    }

    return filterConditions
}

export async function createPickUpTimesForDate(
    items: timeRange[],
    existingDate: IPickUpDate,
    districtId: string,
    t: Transaction
) {
    // Attach pickupDateId to each item

    const _items: Partial<IPickUpTime>[] = items.map(
        ({ time, latestTime }) => ({
            time,
            latestTime,
            pickupDateId: existingDate?.id,
            districtId,
        })
    )

    // Sequential insertion with duplicate checking
    for (const item of _items) {
        // Check if the time already exists

        const existing = await new PickUpTimeService(item).findOne()

        if (existing) {
            throw catchError(`Duplicate pickup time found: ${item.time}`, 400)
        }

        // Insert the new pickup time
        try {
            await new PickUpTimeService({}).create(
                {
                    ...item,
                } as IPickUpTime,
                t
            )
        } catch (e) {
            console.error(e)
            throw catchError("Error processing request", 500)
        }
    }

    return _items
}
