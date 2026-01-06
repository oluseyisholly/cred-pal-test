/** @format */

import { IDistrict } from "../../../types"
import db from "../../../database/postgres/models"
import BaseRepository from "../../common/repositories/BaseRepository"
import { WhereOptions } from "sequelize"

class DistrictService extends BaseRepository<IDistrict> {
    constructor(params: WhereOptions<Partial<IDistrict>>) {
        super(db.District, params)
    }
}

export default DistrictService
