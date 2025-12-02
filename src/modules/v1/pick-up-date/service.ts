/** @format */

import { IPickUpDate } from "../../../types"
import db from "../../../database/postgres/models"
import BaseRepository from "../../common/repositories/BaseRepository"

class PickUpDate extends BaseRepository<IPickUpDate> {
    constructor(params: Partial<IPickUpDate>) {
        super(db.PickUpDate, params)
    }
}

export default PickUpDate
