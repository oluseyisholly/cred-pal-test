/** @format */

import {  IPickUpScheduleItem } from "../../../types"
import db from "../../../database/postgres/models"
import BaseRepository from "../../common/repositories/BaseRepository"

class PickUpScheduleItemService extends BaseRepository<IPickUpScheduleItem> {
    constructor(params: Partial<IPickUpScheduleItem>) {
        super(db.PickUpScheduleItem, params)
    }
}

export default PickUpScheduleItemService
