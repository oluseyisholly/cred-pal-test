/** @format */

import { IPickUpAddress } from "../../../types"
import db from "../../../database/postgres/models"
import BaseRepository from "../../common/repositories/BaseRepository"

class PickUpAddressService extends BaseRepository<IPickUpAddress> {
    constructor(params: Partial<IPickUpAddress>) {
        super(db.PickUpAddress, params)
    }
}

export default PickUpAddressService
