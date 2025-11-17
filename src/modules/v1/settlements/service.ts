/** @format */

import { ISettlement } from "../../../types"
import db from "../../../database/postgres/models"
import BaseRepository from "../../common/repositories/BaseRepository"

class SettlementService extends BaseRepository<ISettlement> {
    constructor(params: Partial<ISettlement>) {
        super(db.Settlement, params)
    }

}

export default SettlementService
