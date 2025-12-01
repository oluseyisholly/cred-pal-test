/** @format */

import {  IPickUpTime } from "../../../types"
import db from "../../../database/postgres/models"
import BaseRepository from "../../common/repositories/BaseRepository"


class PickUpTimeService extends BaseRepository<IPickUpTime> {
    constructor(params: Partial<IPickUpTime>) {
        super(db.PickUpTime, params)
    }
}

export default PickUpTimeService
