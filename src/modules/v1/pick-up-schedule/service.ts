/** @format */

import {  IPickUpSchedule } from "../../../types"
import db from "../../../database/postgres/models"
import BaseRepository from "../../common/repositories/BaseRepository"


class PickUpSchedule extends BaseRepository<IPickUpSchedule> {
    constructor(params: Partial<IPickUpSchedule>) {
        super(db.PickUpSchedule, params)
    }
}

export default PickUpSchedule
E